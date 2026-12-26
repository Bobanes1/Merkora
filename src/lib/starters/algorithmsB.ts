/**
 * Flagship Offline Course: „Algorithmen, Datenstrukturen & Informatik-Fundament“ (`starter-algorithms`, domain `'java'`).
 * PART 2 (Stages 4–6 · 12 Deep Lessons · 3 Cheatsheets · 3 Handcrafted 5-Task Stage Tests · 3 Stage Projects).
 * Pure & Node-safe.
 */

import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildAlgorithmsStagesB(now = Date.now()): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask)
     ============================================================================ */

  const graphNetworkDiagram: Diagram = {
    type: 'network',
    title: 'Gewichtetes ÖPNV-Streckennetz (5 Stationen)',
    nodes: ['Hbf', 'Uni', 'Messe', 'Hafen', 'Park'],
    links: [
      { from: 'Hbf', to: 'Uni', label: '4 min' },
      { from: 'Hbf', to: 'Park', label: '2 min' },
      { from: 'Park', to: 'Uni', label: '1 min' },
      { from: 'Uni', to: 'Messe', label: '5 min' },
      { from: 'Park', to: 'Hafen', label: '6 min' },
      { from: 'Messe', to: 'Hafen', label: '3 min' },
    ],
  };

  const trieDiagram: Diagram = {
    type: 'hierarchy',
    title: 'Prefix-Tree (Trie) für „car“, „cat“ und „code“',
    root: 'Wurzel (leer)',
    children: [
      { label: 'c → a', children: ['r (Wort: car)', 't (Wort: cat)'] },
      { label: 'c → o', children: ['d → e (Wort: code)'] },
    ],
  };

  const algoDecisionDiagram: Diagram = {
    type: 'decision',
    title: 'Algorithmus-Entscheidungsbaum für Systemdesign',
    question: 'Brauchst du exakte Speicherung & Verdrängung in O(1)?',
    yes: {
      question: 'Soll der am längsten ungenutzte Eintrag weichen?',
      yes: 'LRU-Cache (HashMap + Doubly Linked List)',
      no: 'FIFO-Ringpuffer oder Hash-Map',
    },
    no: {
      question: 'Sind kontrollierte False Positives erlaubt?',
      yes: 'Bloom-Filter (Bit-Array + k Hashes)',
      no: 'Trie / B-Tree / Hash-Set',
    },
  };

  /* ============================================================================
     STUFE 4: GRAPHEN & KÜRZESTE WEGE
     ============================================================================ */

  const s4: Stage = {
    id: 'salg-st4',
    name: 'Stufe 4: Graphen & kürzeste Wege',
    goal: 'Graphen passend als Adjazenzliste oder Adjazenzmatrix modellieren, BFS/DFS samt Zyklenerkennung und topologischer Sortierung sicher beherrschen, kürzeste Wege mit Dijkstra, Bellman-Ford und A* berechnen sowie minimale Spannbäume über Kruskal, Prim und Union-Find konstruieren.',
    sheet: `# Algorithmen & Datenstrukturen Stufe 4 – Spickzettel

- **Graph-Grundlagen $G = (V, E)$:** Knotenmenge $V$ (*Vertices*) und Kantenmenge $E$ (*Edges*).
  - **Ungerichtet:** Kante $\\{u, v\\}$ gilt in beide Richtungen; max. $\\frac{|V|(|V|-1)}{2}$ Kanten (vollständiger Graph $K_n$).
  - **Gerichtet (Digraph):** Kante $(u, v)$ zeigt nur von $u$ nach $v$; ein **DAG** (*Directed Acyclic Graph*) ist gerichtet und zyklenfrei.
  - **Adjazenzliste vs. Adjazenzmatrix:**
    - **Adjazenzliste:** Speicher **$O(V + E)$**, alle Nachbarn von $v$ in **$O(\\deg(v))$** → Standard für dünne Praxis-Graphen (Straßennetze, Social Graphs).
    - **Adjazenzmatrix:** Speicher **$O(V^2)$**, Kantenabfrage \`mat[u][v]\` in **$O(1)$** → sinnvoll nur für sehr dichte oder kleine Graphen.
- **BFS & DFS ($O(V + E)$):**
  - **Breitensuche (BFS, FIFO-Queue):** Erkundet Knoten Schicht für Schicht → liefert garantiert den **kürzesten Pfad in ungewichteten Graphen**!
  - **Tiefensuche (DFS, Stack/Rekursion):** Taucht tief in Zweige ein → Basis für **Zyklenerkennung** und **Topologische Sortierung**.
  - **Zyklenerkennung im gerichteten Graphen (3-Farben-DFS):** Weiß (unbesucht), **Grau (aktuell auf dem Rekursions-Stack)**, Schwarz (fertig). Nur eine Kante auf einen **grauen** Knoten beweist einen Zyklus!
  - **Topologische Sortierung:** Nur auf **DAGs** möglich; **Kahn-Algorithmus** nutzt Eingangsgrade (\`inDegree === 0\`) in einer Queue ($O(V + E)$).
- **Kürzeste Wege in gewichteten Graphen:**
  - **Dijkstra (Min-Heap / Priority Queue):** Laufzeit **$O((V + E) \\log V)$**. Fixiert stets den Knoten mit kleinster bekannter Distanz. **Voraussetzung:** alle Kantengewichte $\\ge 0$!
  - **Bellman-Ford:** Relaxiert alle Kanten $|V| - 1$-mal → Laufzeit **$O(V \\cdot E)$**. Beherrscht **negative Kantengewichte** und erkennt **negative Zyklen** in Durchgang $|V|$!
  - **A*-Suche:** Priorisiert nach $f(n) = g(n) + h(n)$ (bisherige Kosten + Heuristik zum Ziel). Optimal, sobald $h(n)$ **zulässig** (*admissible*: überschätzt nie, $h(n) \\le h^*(n)$) ist.
- **Minimaler Spannbaum (MST) & Union-Find (DSU):**
  - **MST:** Verbindet alle $|V|$ Knoten eines zusammenhängenden ungerichteten Graphen mit exakt **$|V| - 1$ Kanten** zyklusfrei zu minimalen Gesamtkosten.
  - **Kruskal:** Sortiert Kanten aufsteigend und nimmt jede Kante, die keinen Zyklus schließt → **$O(E \\log E)$** dank **Union-Find**.
  - **Prim:** Wächst wie Dijkstra ab einem Startknoten über die jeweils billigste Grenzkante → **$O((V + E) \\log V)$**.
  - **Disjoint Set Union (Union-Find):** Mit **Path Compression** (\`find\`) und **Union by Rank/Size** laufen alle Operationen in praktisch konstantem **$O(\\alpha(n))$** amortisiert.`,
    lessons: [
      /* ---------- Lektion 13 ---------- */
      {
        id: 'salg-l13',
        title: 'Graphen modellieren — Adjazenzliste vs. Adjazenzmatrix, gerichtet & gewichtet',
        goal: 'Reale Netze präzise als Graph G=(V,E) modellieren, die Speicher- und Laufzeitunterschiede zwischen Adjazenzliste und Adjazenzmatrix begründen und Adjazenzlisten fehlerfrei in JavaScript aufbauen.',
        set: makeSet('salg-l13-set', now, {
          kind: 'java',
          topic: 'Graphen modellieren: Adjazenzliste vs. Adjazenzmatrix',
          intro: 'Straßenkarten, soziale Netzwerke, Paket-Abhängigkeiten und das Internet selbst: Fast jedes komplexe Beziehungsnetz ist mathematisch ein Graph $G = (V, E)$ — und die Wahl seiner Speicherform entscheidet über Megabytes oder Gigabytes!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Streckennetz für eine deutschlandweite ÖPNV-App speichern',
            role: 'Backend-Systemarchitekt:in',
            setting: 'Eure App verwaltet 50.000 Haltestellen, von denen jede im Schnitt nur 4 direkte Nachbarhaltestellen hat. Ein Junior-Entwickler legt eine 50.000×50.000-Adjazenzmatrix an — der Server stürzt sofort mit Out-of-Memory ab!',
            goal: 'Den Speicher-Flaschenhals rechnerisch entlarven und den Graphen sauber als schlanke Adjazenzliste modellieren.',
          },
          glossary: [
            { term: 'Graph G = (V, E)', def: 'Mathematische Struktur aus einer Knotenmenge V (Vertices) und einer Kantenmenge E (Edges), die Knotenpaare verbindet.' },
            { term: 'Adjazenzliste', def: 'Speichert zu jedem Knoten nur die Liste seiner tatsächlichen Nachbarn — Speicher O(V + E), ideal für dünne Graphen.' },
            { term: 'Adjazenzmatrix', def: 'Zweidimensionale |V|×|V|-Tabelle, die für jedes Knotenpaar (u, v) speichert, ob eine Kante (oder welches Gewicht) existiert — Speicher O(V²).' },
            { term: 'DAG (Directed Acyclic Graph)', def: 'Ein gerichteter Graph ohne Kreise — essenziell für Build-Pipelines, Git-Historien und Kurs-Voraussetzungen.' },
          ],
          hook: {
            title: 'Erst tippen: Wie viel RAM frisst eine 50.000×50.000-Matrix?',
            text: 'In einem ÖPNV-Netz mit `|V| = 50.000` Haltestellen hat jede Station durchschnittlich nur `4` direkte Verbindungen. Wie viele Einträge (Zellen) muss eine **Adjazenzmatrix** trotzdem im Speicher anlegen?',
            analogy: 'Das ist wie eine gigantische Entfernungstabelle zwischen allen 50.000 Haltestellen, in der 99,99 % der Felder leer bleiben!',
            check: {
              type: 'choice',
              q: 'Wie viele Zellen umfasst eine Adjazenzmatrix für $|V| = 50.000$ Knoten?',
              options: [
                '200.000 Zellen ($4 \\cdot |V|$)',
                '2.500.000.000 Zellen ($|V|^2 = 2{,}5$ Milliarden!)',
                '50.000 Zellen ($|V|$)',
              ],
              correct: 1,
              why: 'Eine Adjazenzmatrix hat immer $|V| \\times |V| = 50.000^2 = 2{,}5 \\cdot 10^9$ Zellen — selbst bei nur 1 Byte pro Zelle wären das 2,5 GB RAM fast nur für Nullen!',
            },
          },
          bites: [
            {
              title: 'Knoten, Kanten, Richtung & Gewichte: Das Vokabular der Graphen',
              text: 'Ein **Graph $G = (V, E)$** besteht aus **Knoten $V$** (z. B. Städte, Webseiten, Tasks) und **Kanten $E$** zwischen ihnen. Zwei Entscheidungen bestimmen die Modellierung: **(1) Gerichtet vs. Ungerichtet:** Freundschaft auf einer Plattform ist *ungerichtet* ($u - v$ gilt symmetrisch), „Folgt auf X/Instagram“ oder Einbahnstraßen sind *gerichtet* ($u \\to v$). **(2) Ungewichtet vs. Gewichtet:** Trägt jede Kante eine Zahl (Fahrzeit in Minuten, Kosten, Bandbreite), sprechen wir von einem **gewichteten Graphen**. Der **Grad $\\deg(v)$** zählt die Kanten an Knoten $v$ (bei gerichteten Graphen getrennt in **Eingangsgrad** `inDegree` und **Ausgangsgrad** `outDegree`).',
              analogy: 'Ein U-Bahn-Plan ist ein ungerichteter gewichteter Graph (Fahrminuten zwischen Stationen); ein Fluss-System oder ein Rezept-Ablauf ist ein gerichteter Graph.',
              takeaway: 'Kläre vor der ersten Codezeile immer zwei Fragen: (1) Sind Kanten gerichtet oder ungerichtet? (2) Haben sie Gewichte?',
              pitfall: 'In einem ungerichteten Graphen mit $|V|$ Knoten ohne Mehrfachkanten und Selbstschleifen gibt es höchstens $\\frac{|V|(|V|-1)}{2}$ Kanten — im gerichteten Graphen bis zu $|V|(|V|-1)$ (doppelt so viele)!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches reale Szenario muss zwingend als **gerichteter** Graph modelliert werden?',
                options: [
                  'Software-Paket A hängt von Paket B ab (Build-Reihenfolge)',
                  'Zwei Städte sind durch eine zweispurige Autobahn in beide Richtungen verbunden',
                  'Zwei Personen sind gegenseitig in einer Kontaktliste befreundet',
                ],
                correct: 0,
                why: 'Abhängigkeiten sind asymmetrisch: Dass A Paket B benötigt, bedeutet nicht, dass B von A abhängt — eine gerichtete Kante $B \\to A$ (bzw. $A \\to B$)!',
              },
            },
            {
              title: 'Adjazenzliste vs. Adjazenzmatrix: Der große Speicher- & Tempo-Vergleich',
              text: 'Für die Speicherung im Code gibt es zwei Klassiker: Die **Adjazenzmatrix** `mat[u][v]` beantwortet „Gibt es eine Kante von `u` nach `v`?“ in **$O(1)$** (ein einziger Array-Zugriff!), verschlingt aber immer **$O(V^2)$ Speicher** — und um *alle Nachbarn* von `u` zu finden, musst du die gesamte Zeile der Länge $|V|$ absuchen ($O(V)$). Die **Adjazenzliste** `adj[u] = [v1, v2, ...]` speichert dagegen nur echte Kanten → Speicher nur **$O(V + E)$**, und das Durchlaufen aller Nachbarn kostet nur **$O(\\deg(u))$**! Einziger Nachteil: Die direkte Frage „Ist `v` Nachbar von `u`?“ dauert in einer Liste $O(\\deg(u))$ (oder $O(1)$ im Mittel, wenn man ein `Set`/`Map` pro Knoten nutzt).',
              analogy: 'Die Adjazenzmatrix ist ein riesiger Sitzplan für 10.000 Gäste mit fast nur leeren Stühlen; die Adjazenzliste ist dein persönliches Adressbuch, das nur deine echten Kontakte enthält.',
              takeaway: 'Dünne Graphen ($|E| \\ll |V|^2$, fast alle Praxis-Graphen!) → **Adjazenzliste** ($O(V+E)$). Sehr dichte/kleine Graphen mit häufigen Kantenabfragen → **Adjazenzmatrix** ($O(V^2)$).',
              contrast: {
                myth: 'Eine Adjazenzmatrix ist immer schneller als eine Adjazenzliste, weil sie $O(1)$-Zugriff auf Kanten bietet.',
                reality: 'Für Traversierungen (BFS, DFS, Dijkstra) muss man alle Nachbarn eines Knotens durchlaufen: Mit einer Matrix kostet das $O(V^2)$ statt $O(V + E)$ — bei dünnen Graphen um Größenordnungen langsamer!',
                why: 'Die Matrix zwingt dich, auch alle nicht vorhandenen Kanten (`0` / `Infinity`) abzuklappern.',
              },
              figure: 1,
              check: {
                type: 'tf',
                statement: 'In einem Graphen mit $10.000$ Knoten und $25.000$ Kanten verbraucht eine Adjazenzliste deutlich weniger Speicher als eine Adjazenzmatrix.',
                answer: true,
                why: 'Richtig! Adjazenzliste: $O(V + E) \\approx 35.000$ Einträge; Adjazenzmatrix: $O(V^2) = 100.000.000$ Zellen!',
              },
            },
            {
              title: 'Sonderformen & Fallstricke: Unzusammenhängende Graphen, Zyklen & Kantenlisten',
              text: 'Ein häufiger Anfängerfehler ist anzunehmen, jeder Graph sei zusammenhängend wie ein Baum. In der Realität haben Graphen oft **mehrere Zusammenhangskomponenten** (z. B. isolierte Nutzer ohne Kontakte), **Zyklen** (Kreise, die naive Rekursionen in Endlosschleifen schicken!), **Selbstschleifen** ($u \\to u$) oder **negative Kantengewichte**. Eine dritte Speicherform neben Liste und Matrix ist die schlichte **Kantenliste** `[[u, v, w], ...]`: ideal, wenn Algorithmen wie **Kruskal** oder **Bellman-Ford** ohnehin einmal alle Kanten sortieren oder iterieren!',
              analogy: 'Ein Baum ist nur ein braver Sonderfall eines Graphen (zusammenhängend und zyklenfrei). Echte Graphen sind wie Städte mit Kreisverkehren, Inseln ohne Brücke und Einbahnstraßen!',
              takeaway: 'Vergiss niemals isolierte Knoten (`adj[v] = []`) und ein `visited`-Set gegen Zyklen; für reine Kanten-Algorithmen (Kruskal, Bellman-Ford) genügt oft die Kantenliste.',
              pitfall: 'Wenn du eine ungerichtete Kante `[u, v]` in eine Adjazenzliste einträgst, musst du **beide** Richtungen speichern (`adj[u].push(v)` UND `adj[v].push(u)`), sonst fehlt der Rückweg!',
              check: {
                type: 'gap',
                prompt: 'Ein Baum mit $n$ Knoten ist ein zusammenhängender, zyklenfreier ungerichteter Graph mit genau {{1}} Kanten.',
                answer: ['n - 1', 'n-1'],
                options: ['n - 1', 'n', 'n + 1', 'n * (n - 1) / 2'],
                why: 'Jeder Baum mit $n$ Knoten hat exakt $n - 1$ Kanten — eine Kante weniger trennt ihn, eine Kante mehr erzeugt sofort einen Zyklus!',
              },
            },
          ],
          figures: [
            {
              caption: 'Beispiel eines gewichteten ungerichteten Graphen: Jede Kante verbindet zwei Stationen mit ihrer Fahrzeit.',
              diagram: graphNetworkDiagram,
            },
            {
              caption: 'Adjazenzliste vs. Adjazenzmatrix: Speicherverbrauch und Operationskosten auf einen Blick.',
              diagram: {
                type: 'compare',
                title: 'Adjazenzliste vs. Adjazenzmatrix',
                columns: [
                  {
                    title: 'Adjazenzliste',
                    items: [
                      'Speicher: O(V + E)',
                      'Alle Nachbarn von v: O(deg(v))',
                      'Kante (u,v) prüfen: O(deg(u))',
                      'Kante hinzufügen: O(1)',
                      'Optimal für dünne Graphen (Standard!)',
                    ],
                  },
                  {
                    title: 'Adjazenzmatrix',
                    items: [
                      'Speicher: O(V²)',
                      'Alle Nachbarn von v: O(V)',
                      'Kante (u,v) prüfen: O(1)',
                      'Kante hinzufügen: O(1)',
                      'Sinnvoll für sehr dichte / kleine Graphen',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Gegeben sind $n = 4$ Knoten (`0..3`) und die ungerichteten Kanten `[[0, 1], [0, 2], [1, 2], [2, 3]]`. Stelle diesen Graphen sowohl als **Adjazenzliste** als auch als **Adjazenzmatrix** dar und vergleiche den Platzbedarf.',
            steps: [
              'Initialisiere für alle 4 Knoten leere Nachbarlisten: `adj = [[], [], [], []]`.',
              'Trage jede ungerichtete Kante `[u, v]` in **beide** Richtungen ein: `[0,1]` → `0↔1`, `[0,2]` → `0↔2`, `[1,2]` → `1↔2`, `[2,3]` → `2↔3`.',
              'Ergebnis Adjazenzliste: `0: [1, 2]`, `1: [0, 2]`, `2: [0, 1, 3]`, `3: [2]` (insgesamt $2|E| = 8$ Listeneinträge = Summe aller Knotengrade!).',
              'Ergebnis Adjazenzmatrix (4×4, symmetrisch um die Hauptdiagonale): Zeile 0 = `[0,1,1,0]`, Zeile 1 = `[1,0,1,0]`, Zeile 2 = `[1,1,0,1]`, Zeile 3 = `[0,0,1,0]` (16 Zellen, davon 8 Nullen).',
            ],
            answer: 'Adjazenzliste: `[[1, 2], [0, 2], [0, 1, 3], [2]]` (Summe der Grade = $2|E| = 8$, Handschlaglemma!).',
            checkpoint: {
              afterStep: 2,
              question: 'Warum beträgt die Summe der Längen aller Nachbarlisten in einem ungerichteten Graphen immer genau $2|E|$ (Handschlaglemma)?',
              options: [
                'Weil jede ungerichtete Kante `{u, v}` einmal bei `u` und einmal bei `v` eingetragen wird',
                'Weil jeder Knoten automatisch eine Selbstschleife besitzt',
                'Weil Arrays in JavaScript immer doppelt so lang sind',
              ],
              correct: 0,
              explain: 'Jede Kante hat zwei Endpunkte und erhöht den Grad beider Endknoten um 1 → $\\sum_{v \\in V} \\deg(v) = 2|E|$!',
            },
            whatIf: {
              question: 'Wie ändert sich die Adjazenzmatrix, wenn der Graph **gewichtet** und **gerichtet** wird?',
              answer: 'Die Matrix ist nicht mehr zwingend symmetrisch (`mat[u][v]` kann sich von `mat[v][u]` unterscheiden), und statt `0/1` speichert man das Kantengewicht `w` — bzw. `Infinity` (oder `null`), wenn keine direkte Kante existiert!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jedes Szenario der besser geeigneten Graph-Repräsentation zu.',
              groups: ['Adjazenzliste (O(V + E))', 'Adjazenzmatrix (O(V²))'],
              items: [
                { text: 'Straßennetz Deutschlands mit 2 Mio. Kreuzungen und ~3 Straßen pro Kreuzung', group: 0 },
                { text: 'Flugverbindungen zwischen 20 Großflughäfen, bei denen fast jeder jeden anfliegt, mit O(1)-Direktabfrage', group: 1 },
                { text: 'Soziales Netzwerk mit 10 Mio. Nutzern und durchschnittlich 150 Freunden', group: 0 },
                { text: 'Turnier-Tabelle „Hat Team i gegen Team j gewonnen?“ bei 16 Teams (Jeder gegen Jeden)', group: 1 },
                { text: 'Schnelles Durchlaufen aller Nachbarn pro Knoten bei BFS/DFS auf dünnem Netz', group: 0 },
              ],
              hints: ['Frag dich immer: Ist der Graph groß & dünn (→ Liste) oder klein & sehr dicht mit O(1)-Paarabfrage (→ Matrix)?'],
              explain: 'Bei Millionen Knoten sprengt $O(V^2)$ den RAM sofort; bei kleinen, fast vollständigen Graphen glänzt die Matrix durch $O(1)$-Kantenprüfung.',
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Wie viele Kanten besitzt ein vollständiger **ungerichteter** Graph $K_8$ mit $|V| = 8$ Knoten (jeder Knoten ist mit jedem anderen durch genau eine Kante verbunden, keine Selbstschleifen)?',
              answer: { type: 'number', value: '28', tolerance: 0 },
              hints: ['Nutze die Formel $\\frac{|V| \\cdot (|V| - 1)}{2}$ für $n = 8$.'],
              steps: ['$\\frac{8 \\cdot 7}{2} = \\frac{56}{2} = 28$ Kanten.'],
            },
            makeLabelTask(
              'Beschrifte die fehlenden Knoten im gewichteten ÖPNV-Streckennetz.',
              graphNetworkDiagram,
              [0, 1, 2, 4],
              ['Orientiere dich an den Fahrzeiten: Vom Hauptbahnhof (Hbf) gehen Kanten mit 4 min zur Uni und 2 min zum Park ab.'],
              'Jeder Knoten repräsentiert eine Station, jede beschriftete Verbindung ein Kantengewicht.',
            ),
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Diese Funktion soll eine Adjazenzliste für einen **ungerichteten** Graphen mit `n` Knoten (`0..n-1`) aufbauen — doch sie enthält einen klassischen Bug!',
              steps: [
                'function buildGraph(n, edges) {',
                '  const adj = Array.from({ length: n }, () => []);',
                '  for (const [u, v] of edges) {',
                '    adj[u].push(v);',
                '  }',
                '  return adj;',
                '}',
              ],
              errorIndex: 3,
              fixes: [
                'Für einen *ungerichteten* Graphen fehlt die Rückkante `adj[v].push(u);` — aktuell entsteht ein gerichteter Graph!',
                'Zeile 2 muss `new Array(n).fill([])` schreiben (das wäre sogar ein zusätzlicher Referenz-Bug!).',
                'Man muss `u` und `v` miteinander multiplizieren statt pushen.',
              ],
              correctFix: 0,
              hints: ['Wenn `[0, 1]` in `edges` steht, findet sich `0` nach der Schleife auch in `adj[1]`?'],
              explain: 'In einem ungerichteten Graphen gilt `{u, v}` symmetrisch: `adj[u].push(v)` UND `adj[v].push(u)`! (Und gut zu wissen: `Array(n).fill([])` wäre fatal, weil dann alle Zeilen dasselbe Array-Objekt teilen!)',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Ungerichtete Adjazenzliste aufbauen',
              task: 'Implementiere `buildAdjacencyList(n, edges)`: Gegeben sind `n` Knoten (`0..n-1`) und ungerichtete Kanten `edges` als Paare `[u, v]`. Gib die Adjazenzliste als Array von `n` Arrays zurück, wobei jede Nachbarliste **aufsteigend numerisch sortiert** ist.',
              starter: 'function buildAdjacencyList(n, edges) {\n  // Erzeuge n unabhängige Arrays, füge beide Richtungen hinzu und sortiere jede Liste numerisch\n  return [];\n}\n',
              tests: [
                { call: 'buildAdjacencyList(4, [[0, 2], [0, 1], [1, 3]])', expected: '[[1,2],[0,3],[0],[1]]' },
                { call: 'buildAdjacencyList(3, [[2, 0], [1, 0]])', expected: '[[1,2],[0],[0]]' },
                { call: 'buildAdjacencyList(2, [])', expected: '[[],[]]' },
              ],
              hints: [
                'Erzeuge die Liste sicher mit `Array.from({ length: n }, () => [])` (nicht `.fill([])`!).',
                'Füge für jedes `[u, v]` sowohl `adj[u].push(v)` als auch `adj[v].push(u)` hinzu und sortiere am Ende mit `.sort((a, b) => a - b)`.',
              ],
              solution: 'function buildAdjacencyList(n, edges) {\n  const adj = Array.from({ length: n }, () => []);\n  for (const [u, v] of edges) {\n    adj[u].push(v);\n    adj[v].push(u);\n  }\n  for (const list of adj) {\n    list.sort((a, b) => a - b);\n  }\n  return adj;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 14 ---------- */
      {
        id: 'salg-l14',
        title: 'BFS & DFS — Breitensuche, Tiefensuche, Zyklenerkennung & Topologische Sortierung',
        goal: 'BFS für kürzeste ungewichtete Pfade einsetzen, DFS mit 3-Farben-Markierung zur gerichteten Zyklenerkennung anwenden und DAGs mit dem Kahn-Algorithmus topologisch sortieren.',
        set: makeSet('salg-l14-set', now, {
          kind: 'java',
          topic: 'BFS, DFS, Zyklenerkennung & Topologische Sortierung',
          intro: 'Wie findet dein Navigationssystem die Route mit den wenigsten Umstiegen — und wie erkennt `npm` oder `maven` blitzschnell eine unmögliche zirkuläre Paket-Abhängigkeit? Mit zwei zeitlosen Klassikern in $O(V + E)$: BFS und DFS!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Zirkuläre Build-Abhängigkeit & kürzeste Hop-Route aufklären',
            role: 'Build- & Infrastruktur-Engineer',
            setting: 'Euer Monorepo bricht beim Kompilieren ab, weil ein Entwickler versehentlich eine versteckte Zyklus-Abhängigkeit eingebaut hat — und der einfache `visited`-Check eines Kollegen schlägt sogar bei völlig legalen Diamant-Abhängigkeiten Fehlalarm!',
            goal: 'BFS und DFS meistern, den 3-Farben-Zyklentrick durchschauen und eine saubere topologische Build-Reihenfolge berechnen.',
          },
          glossary: [
            { term: 'Breitensuche (BFS)', def: 'Graph-Traversierung mit FIFO-Queue, die Knoten in aufsteigender Kanten-Entfernung (Schicht für Schicht) besucht — Laufzeit O(V + E).' },
            { term: 'Tiefensuche (DFS)', def: 'Graph-Traversierung mit Stack oder Rekursion, die jedem Pfad erst bis zum Ende folgt, bevor sie zurückkehrt — Laufzeit O(V + E).' },
            { term: '3-Farben-Zyklenerkennung', def: 'DFS-Markierung im gerichteten Graphen: 0 = unbesucht (weiß), 1 = aktuell im Pfad (grau), 2 = vollständig abgearbeitet (schwarz).' },
            { term: 'Topologische Sortierung', def: 'Lineare Reihenfolge aller Knoten eines DAGs, sodass für jede gerichtete Kante u → v der Knoten u immer vor v erscheint.' },
          ],
          hook: {
            title: 'Erst tippen: Ist ein „Diamant“ im gerichteten Graphen ein Zyklus?',
            text: 'Modul `App` braucht `Auth` und `UI`. Sowohl `Auth` als auch `UI` brauchen das Basis-Modul `Core` (`App → Auth → Core` und `App → UI → Core`). Wenn DFS `Core` ein zweites Mal erreicht — ist das ein Zyklus?',
            analogy: 'Zwei verschiedene Wanderwege, die beide auf demselben Berggipfel enden, bilden noch lange keinen Rundweg!',
            check: {
              type: 'choice',
              q: 'Liegt bei `App → Auth → Core` und `App → UI → Core` ein gerichteter Zyklus vor?',
              options: [
                'Ja, weil `Core` zweimal besucht wird',
                'Nein — `Core` hat gar keine Kante zurück; es ist ein völlig legaler DAG!',
                'Nur wenn `Auth` vor `UI` steht',
              ],
              correct: 1,
              why: 'Ein Zyklus entsteht nur, wenn man zu einem Knoten zurückkehrt, der *noch aktiv auf dem aktuellen Rekursionspfad* liegt — `Core` war aber längst abgeschlossen!',
            },
          },
          bites: [
            {
              title: 'Breitensuche (BFS): Schicht für Schicht zum kürzesten ungewichteten Pfad',
              text: 'Die **Breitensuche (BFS)** startet am Startknoten `s` und nutzt eine **FIFO-Queue**: Zuerst alle Knoten mit Abstand `1` Kante, dann alle mit Abstand `2`, dann `3` usw. Genau diese Wellenfront-Ordnung gibt BFS seine berühmte Garantie: Sobald das Ziel `goal` zum ersten Mal entdeckt wird, ist der gefundene Weg garantiert der **kürzeste Pfad nach Kantenanzahl** (optimal für **ungewichtete** Graphen)! Laufzeit mit Adjazenzliste: **$O(V + E)$**, weil jeder Knoten höchstens einmal in die Queue kommt und jede Kante höchstens zweimal betrachtet wird.',
              analogy: 'Wie ein Stein, den du in einen Teich wirfst: Die konzentrische Welle erreicht zuerst alle Punkte in 1 m Abstand, dann 2 m, dann 3 m.',
              takeaway: 'BFS = FIFO-Queue + `visited`-Set beim *Einreihen* → findet den kürzesten ungewichteten Pfad in $O(V + E)$.',
              pitfall: 'Markiere Knoten als `visited`, sobald du sie in die Queue **einfügst** (nicht erst beim Herausnehmen!) — sonst landet derselbe Knoten zigfach in der Queue!',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Warum liefert **BFS** auf einem **gewichteten** Graphen (z. B. Kanten mit Kosten 1 und 100) *nicht* zwingend den billigsten Weg?',
                options: [
                  'Weil BFS nur die Anzahl der Kanten (Hops) minimiert und Kantengewichte komplett ignoriert',
                  'Weil BFS immer rückwärts läuft',
                  'Weil BFS keine Zyklen verträgt',
                ],
                correct: 0,
                why: 'Eine direkte Kante mit Gewicht `100` hat 1 Hop und wird von BFS vor einem 2-Hop-Pfad mit Gewicht `1 + 1 = 2` gefunden! Für Gewichte brauchst du Dijkstra.',
              },
            },
            {
              title: 'Tiefensuche (DFS) & 3-Farben-Zyklenerkennung im gerichteten Graphen',
              text: 'Die **Tiefensuche (DFS)** taucht per Rekursion oder explizitem **Stack** so tief wie möglich in einen Zweig ein, bevor sie umkehrt (*Backtracking*), ebenfalls in **$O(V + E)$**. Um im **gerichteten** Graphen Zyklen sauber von harmlosen Diamanten zu trennen, reichen `true/false` nicht — wir brauchen **3 Zustände**: `0` (**Weiß** = unbesucht), `1` (**Grau** = aktuell auf dem aktiven Rekursions-Stack) und `2` (**Schwarz** = vollständig fertig). Trifft DFS auf einen **grauen** Nachbarn, liegt garantiert eine **Rückwärtskante (Zyklus)** vor! Trifft sie auf einen **schwarzen** Nachbarn, ist das nur ein bereits geprüfter Querverweis (kein Zyklus).',
              analogy: 'Weiß = unbetretenes Zimmer, Grau = Zimmer auf deinem aktuellen Rückweg-Faden (betrittst du es erneut, läufst du im Kreis!), Schwarz = komplett abgesuchtes und abgeschlossenes Zimmer.',
              takeaway: 'Gerichteter Zyklus ⇔ DFS trifft auf einen **grauen** Knoten (im aktuellen Pfad); schwarze Knoten sind harmlos!',
              labIndex: 1,
              check: {
                type: 'tf',
                statement: 'Im gerichteten Graphen bedeutet jede Kante zu einem bereits irgendwann vorher besuchten Knoten automatisch einen Zyklus.',
                answer: false,
                why: 'Falsch! Im Diamant-DAG `0→1→3` und `0→2→3` ist `3` beim zweiten Treffen bereits **schwarz** (abgeschlossen), nicht **grau** (im aktuellen Pfad).',
              },
            },
            {
              title: 'Topologische Sortierung (Kahn-Algorithmus): Korrekte Reihenfolge in DAGs',
              text: 'Wie bringst du Module, Vorlesungen oder Build-Schritte in eine gültige Ausführungsreihenfolge, sodass jede Voraussetzung $u \\to v$ vor $v$ erledigt wird? Mit **Topologischer Sortierung**! Sie existiert genau dann, wenn der Graph ein **DAG** (zyklenfrei) ist. Der elegante **Kahn-Algorithmus** läuft in **$O(V + E)$**: (1) Berechne für jeden Knoten den **Eingangsgrad** `inDegree[v]`. (2) Lege alle Knoten mit `inDegree === 0` (keine offenen Voraussetzungen!) in eine Queue. (3) Nimm `u` aus der Queue, hänge es ans Ergebnis an und reduziere `inDegree[nb]` aller Nachbarn um 1 — erreicht ein Nachbar `0`, ab in die Queue! Bleiben am Ende Knoten übrig (`result.length < V`), enthielt der Graph garantiert einen **Zyklus**!',
              analogy: 'Erst alle Aufgaben ohne Vorbedingung erledigen (z. B. Socken anziehen), dadurch werden die nächsten Aufgaben freigeschaltet (Schuhe anziehen) — solange, bis alles fertig ist oder eine gegenseitige Blockade auffliegt!',
              takeaway: 'Kahn-Algorithmus: `inDegree === 0` in Queue → abarbeiten & Nachbarn dekrementieren → `result.length < V` entlarvt sofort einen Zyklus!',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Im Kahn-Algorithmus werden zu Beginn genau diejenigen Knoten in die Queue gelegt, deren Eingangsgrad (`inDegree`) gleich {{1}} ist.',
                answer: ['0'],
                options: ['0', '1', '-1', 'V'],
                why: '`inDegree === 0` bedeutet: Dieser Knoten hat keinerlei unerfüllte Voraussetzungen und kann sofort als Erstes ausgeführt werden.',
              },
            },
          ],
          figures: [
            {
              caption: 'Breitensuche (BFS) vs. Tiefensuche (DFS) im direkten Überblick.',
              diagram: {
                type: 'compare',
                title: 'BFS vs. DFS',
                columns: [
                  {
                    title: 'BFS (Breitensuche)',
                    items: [
                      'Datenstruktur: FIFO-Queue',
                      'Laufzeit: O(V + E)',
                      'Erkundet Schicht für Schicht',
                      'Garantiert kürzester ungewichteter Pfad',
                      'Speicher: bis O(V) (breiter Baum)',
                    ],
                  },
                  {
                    title: 'DFS (Tiefensuche)',
                    items: [
                      'Datenstruktur: Stack / Rekursion',
                      'Laufzeit: O(V + E)',
                      'Erkundet Zweig bis in die Tiefe',
                      'Ideal für Zyklen, Toposort, Komponenten',
                      'Speicher: O(Tiefe) bzw. O(V)',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Ein Build-DAG: `Core` hat Eingangsgrad 0 und muss vor `Auth` und `UI` gebaut werden; `App` kommt zuletzt.',
              diagram: {
                type: 'model',
                title: 'Build-DAG (Abhängigkeitsgraph)',
                nodes: ['Core (in=0)', 'Auth (in=1)', 'UI (in=1)', 'App (in=2)'],
                links: [
                  { from: 'Core (in=0)', to: 'Auth (in=1)', label: 'vor' },
                  { from: 'Core (in=0)', to: 'UI (in=1)', label: 'vor' },
                  { from: 'Auth (in=1)', to: 'App (in=2)', label: 'vor' },
                  { from: 'UI (in=1)', to: 'App (in=2)', label: 'vor' },
                ],
                highlight: 'Core (in=0)',
              },
            },
          ],
          example: {
            problem: 'Führe den **Kahn-Algorithmus** auf dem DAG mit 4 Modulen `Core → Auth`, `Core → UI`, `Auth → App`, `UI → App` aus.',
            steps: [
              'Berechne alle Eingangsgrade: `inDegree(Core) = 0`, `inDegree(Auth) = 1`, `inDegree(UI) = 1`, `inDegree(App) = 2`.',
              'Start-Queue enthält alle Knoten mit `inDegree === 0`: `queue = ["Core"]`.',
              'Entnehme `Core` → Ergebnis `["Core"]`. Verringere `inDegree(Auth)` auf `0` und `inDegree(UI)` auf `0` → `queue = ["Auth", "UI"]`.',
              'Entnehme `Auth` → Ergebnis `["Core", "Auth"]`, `inDegree(App)` sinkt von `2` auf `1` (noch nicht 0!).',
              'Entnehme `UI` → Ergebnis `["Core", "Auth", "UI"]`, `inDegree(App)` sinkt auf `0` → `queue = ["App"]`. Entnehme `App` → fertige topologische Ordnung `["Core", "Auth", "UI", "App"]`!',
            ],
            answer: 'Gültige topologische Sortierung: `Core → Auth → UI → App` (ebenso gültig: `Core → UI → Auth → App`).',
            checkpoint: {
              afterStep: 3,
              question: 'Warum kommt `App` nach dem Abarbeiten von `Auth` noch **nicht** in die Queue?',
              options: [
                'Weil `inDegree(App)` erst von `2` auf `1` gesunken ist — `UI` fehlt noch als Voraussetzung!',
                'Weil `App` einen Zyklus bildet',
                'Weil die Queue maximal 1 Element halten darf',
              ],
              correct: 0,
              explain: 'Erst wenn *alle* eingehenden Kanten abgearbeitet wurden (`inDegree === 0`), darf ein Knoten ausgeführt werden.',
            },
            whatIf: {
              question: 'Was passiert im Kahn-Algorithmus, wenn zusätzlich eine Rückkante `App → Core` eingefügt wird?',
              answer: '`inDegree(Core)` wird `1` — kein einziger Knoten hat mehr `inDegree === 0`! Die Queue startet leer, `result.length` bleibt `0 < 4`, und der Algorithmus meldet sofort zuverlässig: **Zyklus gefunden!**',
            },
          },
          labs: [
            {
              type: 'algo',
              algo: 'bfs',
              preset: 'campus',
              interactive: true,
              ask: 'Starte die **Breitensuche (BFS)** im Campus-Netz und beobachte, wie sich die Queue Schicht für Schicht füllt!',
            },
            {
              type: 'algo',
              algo: 'dfs',
              preset: 'campus',
              interactive: true,
              ask: 'Vergleiche direkt danach die **Tiefensuche (DFS)** auf demselben Graphen: Wie unterscheidet sich die Besuchsreihenfolge vom BFS?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'trace',
              afterBite: 0,
              level: 1,
              prompt: 'Verfolge die Breitensuche (BFS) ab Knoten `A` im Graphen `A: [B, C]`, `B: [D]`, `C: [D]`, `D: []` und sage Queue-Stand und besuchte Knoten voraus.',
              lang: 'javascript',
              code: `const q = ['A'];
const seen = new Set(['A']);
const order = [];
while (q.length > 0) {
  const u = q.shift();
  order.push(u);
  for (const nb of adj[u]) {
    if (!seen.has(nb)) { seen.add(nb); q.push(nb); }
  }
}`,
              steps: [
                { line: 1, vars: { q: '["A"]', order: '[]' }, note: 'Startknoten A in Queue & seen.' },
                { line: 5, vars: { u: 'A', q: '[]', order: '["A"]' }, note: 'A aus Queue geholt.' },
                { line: 8, vars: { u: 'A', q: '["B","C"]', order: '["A"]' }, note: 'Nachbarn B und C eingereiht.' },
                { line: 5, vars: { u: 'B', q: '["C"]', order: '["A","B"]' }, note: 'B aus Queue geholt (FIFO!).' },
                { line: 8, vars: { u: 'B', q: '["C","D"]', order: '["A","B"]' }, note: 'Nachbar D von B eingereiht & als seen markiert.' },
                { line: 5, vars: { u: 'C', q: '["D"]', order: '["A","B","C"]' }, note: 'C aus Queue geholt; D ist schon seen (nicht doppelt!).' },
                { line: 5, vars: { u: 'D', q: '[]', order: '["A","B","C","D"]' }, output: '["A","B","C","D"]', note: 'D besucht, Queue leer → fertig.' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'varValue', varName: 'q', expected: '["B","C"]', options: ['["B","C"]', '["C","B"]', '["A","B","C"]'] },
                { stepIndex: 5, ask: 'varValue', varName: 'q', expected: '["D"]', options: ['["D"]', '["D","D"]', '[]'] },
              ],
              hints: ['Weil `D` schon beim Einreihen durch `B` in `seen` landet, fügt `C` den Knoten `D` kein zweites Mal hinzu!'],
              explain: 'Durch das sofortige `seen.add(nb)` beim Einreihen steht `D` nur einmal in der Queue — und BFS besucht sauber Schicht für Schicht `A → B, C → D`.',
            },
            {
              type: 'connect',
              afterBite: 2,
              level: 1,
              prompt: 'Verbinde die 4 Build-Module mit den richtigen Abhängigkeits-Pfeilen (`vor`): `Basis` muss vor `Parser` und `Lexer` gebaut werden; beide müssen vor `Compiler` fertig sein.',
              nodes: [
                { id: 'basis', label: 'Basis', role: 'in=0' },
                { id: 'lexer', label: 'Lexer', role: 'in=1' },
                { id: 'parser', label: 'Parser', role: 'in=1' },
                { id: 'compiler', label: 'Compiler', role: 'in=2' },
              ],
              edgeKinds: [{ id: 'vor', label: 'muss vor', tone: 'primary' }],
              expected: [
                { from: 'basis', to: 'lexer', kind: 'vor' },
                { from: 'basis', to: 'parser', kind: 'vor' },
                { from: 'lexer', to: 'compiler', kind: 'vor' },
                { from: 'parser', to: 'compiler', kind: 'vor' },
              ],
              hints: ['`Basis` hat 2 ausgehende Pfeile (zu `Lexer` und `Parser`); `Compiler` hat 2 eingehende Pfeile.'],
              explain: 'So entsteht ein zyklenfreier DAG, den der Kahn-Algorithmus zu `Basis → Lexer → Parser → Compiler` (oder `Parser` vor `Lexer`) sortiert.',
            },
            {
              type: 'order',
              afterBite: 2,
              level: 2,
              prompt: 'Bringe die Schritte des **Kahn-Algorithmus** zur topologischen Sortierung in die richtige Reihenfolge.',
              items: [
                'Eingangsgrad (`inDegree`) für jeden Knoten im Graphen zählen',
                'Alle Knoten mit `inDegree === 0` in die FIFO-Queue einreihen',
                'Nächsten Knoten `u` aus der Queue entnehmen und an die Ergebnisliste anhängen',
                'Für jeden Nachbarn `v` von `u`: `inDegree[v]--` und bei `0` in die Queue legen',
                'Am Ende prüfen: Ist `result.length < V`, enthält der Graph einen Zyklus!',
              ],
              hints: ['Zuerst Eingangsgrade berechnen, dann Null-Knoten in die Queue, schrittweise abarbeiten und ganz am Ende die Länge prüfen.'],
              explain: 'Kahn erkennt nebenbei in $O(V+E)$ sicher, ob ein Graph überhaupt topologisch sortierbar (also ein DAG) ist.',
            },
            {
              type: 'breakCode',
              afterBite: 1,
              level: 2,
              prompt: 'Bug-Jäger: Diese gerichtete Zyklenerkennung nutzt nur ein einziges `visited`-Set (2 Farben statt 3!). Gib eine Kantenliste `[[u,v], ...]` eines **zyklenfreien** Graphen ein, bei dem die fehlerhafte Funktion fälschlich `true` (Zyklus!) meldet!',
              lang: 'javascript',
              buggyCode: `function hasDirectedCycle(edges) {
  const adj = new Map();
  for (const [u, v] of edges) {
    if (!adj.has(u)) adj.set(u, []);
    if (!adj.has(v)) adj.set(v, []);
    adj.get(u).push(v);
  }
  const visited = new Set();
  function dfs(u) {
    visited.add(u);
    for (const nb of adj.get(u) || []) {
      if (visited.has(nb)) return true;
      if (dfs(nb)) return true;
    }
    return false;
  }
  for (const node of adj.keys()) {
    if (!visited.has(node) && dfs(node)) return true;
  }
  return false;
}`,
              solutionCode: `function hasDirectedCycle(edges) {
  const adj = new Map();
  for (const [u, v] of edges) {
    if (!adj.has(u)) adj.set(u, []);
    if (!adj.has(v)) adj.set(v, []);
    adj.get(u).push(v);
  }
  const state = new Map(); // 0=unbesucht, 1=grau, 2=schwarz
  function dfs(u) {
    state.set(u, 1);
    for (const nb of adj.get(u) || []) {
      if (state.get(nb) === 1) return true;
      if (!state.get(nb) && dfs(nb)) return true;
    }
    state.set(u, 2);
    return false;
  }
  for (const node of adj.keys()) {
    if (!state.get(node) && dfs(node)) return true;
  }
  return false;
}`,
              callTemplate: 'hasDirectedCycle({{input}})',
              inputHint: 'Ein kleines Kanten-Array als Diamant-DAG, z. B. [[0,1],[0,2],[1,3],[2,3]]',
              exampleInput: '[[0,1],[0,2],[1,3],[2,3]]',
              hints: ['Baue einen Diamanten (`0→1`, `0→2`, `1→3`, `2→3`), in dem zwei Pfade auf denselben Zielknoten `3` treffen, ohne einen Kreis zu schließen!'],
              explain: 'Im Diamant-DAG `[[0,1],[0,2],[1,3],[2,3]]` ist Knoten `3` beim zweiten Treffen bereits **schwarz** (abgeschlossen), aber die 2-Farben-Funktion hält jedes Wiedersehen fälschlich für einen Zyklus!',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Kürzester ungewichteter Pfad per BFS',
              task: 'Implementiere `shortestUnweightedPath(adj, start, goal)`: Gegeben ist ein Graph als Objekt `adj` (z. B. `{ A: ["B", "C"], ... }`). Gib die **minimale Kantenanzahl** von `start` nach `goal` per BFS zurück — oder `-1`, falls `goal` nicht erreichbar ist (`start === goal` ergibt `0`).',
              starter: 'function shortestUnweightedPath(adj, start, goal) {\n  // Nutze eine Queue mit [knoten, distanz] und ein visited-Set\n  return -1;\n}\n',
              tests: [
                { call: 'shortestUnweightedPath({ A: ["B", "C"], B: ["A", "D"], C: ["A", "E"], D: ["B", "F"], E: ["C", "F"], F: ["D", "E"] }, "A", "F")', expected: '3' },
                { call: 'shortestUnweightedPath({ A: ["B"], B: ["A"], C: [] }, "A", "C")', expected: '-1' },
                { call: 'shortestUnweightedPath({ A: ["B"], B: [] }, "A", "A")', expected: '0' },
                { call: 'shortestUnweightedPath({ A: ["B", "C"], B: ["D"], C: ["D"], D: ["E"], E: [] }, "A", "E")', expected: '3' },
              ],
              hints: [
                'Prüfe direkt zu Beginn `if (start === goal) return 0;`.',
                'Starte mit `const queue = [[start, 0]]; const seen = new Set([start]);` und arbeite mit einem Laufindex `head` (oder `.shift()`) durch die Queue.',
              ],
              solution: 'function shortestUnweightedPath(adj, start, goal) {\n  if (start === goal) return 0;\n  const queue = [[start, 0]];\n  const seen = new Set([start]);\n  for (let head = 0; head < queue.length; head++) {\n    const [u, dist] = queue[head];\n    for (const nb of adj[u] || []) {\n      if (nb === goal) return dist + 1;\n      if (!seen.has(nb)) {\n        seen.add(nb);\n        queue.push([nb, dist + 1]);\n      }\n    }\n  }\n  return -1;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 15 ---------- */
      {
        id: 'salg-l15',
        title: 'Kürzeste Wege — Dijkstra mit Priority Queue, Bellman-Ford & A*-Heuristik',
        goal: 'Dijkstras Relaxationsprinzip und Nichtnegativitäts-Bedingung verstehen, negative Gewichte/Zyklen mit Bellman-Ford behandeln, A*-Heuristiken bewerten und Dijkstra in JavaScript umsetzen.',
        set: makeSet('salg-l15-set', now, {
          kind: 'java',
          topic: 'Dijkstra, Bellman-Ford & A*-Heuristik',
          intro: 'Von Google Maps über Internet-Routing (OSPF) bis zu Computerspiel-KI: Sobald Kanten unterschiedliche Kosten tragen, schlägt die Stunde von Dijkstra, Bellman-Ford und A*!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'E-Auto-Navigation mit Bergab-Rekuperation & Luftlinien-Turbo',
            role: 'Routing-Engine-Entwickler:in',
            setting: 'Euer Navi nutzt Dijkstra für normale Straßen — doch bei steilen Bergab-Strecken lädt ein E-Auto Akku nach (negative Energiekosten!), und auf einer Europakarte expandiert Dijkstra viel zu viele Knoten in die falsche Richtung.',
            goal: 'Für jedes Routen-Szenario den mathematisch korrekten Kürzeste-Wege-Algorithmus wählen und Dijkstra selbst programmieren.',
          },
          glossary: [
            { term: 'Kanten-Relaxation', def: 'Grundoperation aller Kürzeste-Wege-Algorithmen: Prüft, ob dist[u] + w(u,v) < dist[v], und aktualisiert ggf. dist[v].' },
            { term: 'Dijkstra-Algorithmus', def: 'Greedy-Algorithmus mit Min-Heap für kürzeste Wege ab einem Startknoten bei nichtnegativen Gewichten (w ≥ 0) in O((V + E) log V).' },
            { term: 'Bellman-Ford', def: 'Relaxiert alle Kanten |V|−1-mal in O(V·E); erlaubt negative Gewichte und entlarvt negative Zyklen im |V|-ten Durchlauf.' },
            { term: 'Zulässige Heuristik (A*)', def: 'Schätzfunktion h(n), die die wahren Restkosten zum Ziel niemals überschätzt (h(n) ≤ h*(n)) — garantiert Optimalität von A*.' },
          ],
          hook: {
            title: 'Erst tippen: Warum scheitert Dijkstra bei negativen Kanten?',
            text: 'Angenommen `A → B` kostet `+5`, `A → C` kostet `+2`, und von `B` gibt es eine Bergab-Rekuperationskante `B → C` mit Gewicht `-10`. Dijkstra fixiert zuerst `C` (Distanz `2 < 5`) als „endgültig optimal“. Stimmt das?',
            analogy: 'Wenn du bei einer Wanderung festlegst „die 2-km-Route ist unschlagbar“, ohne zu ahnen, dass hinter dem 5-km-Berg eine Zeitmaschine mit −10 km wartet, sperrst du die beste Abkürzung aus!',
            check: {
              type: 'choice',
              q: 'Was ist die tatsächliche kürzeste Distanz von `A` nach `C` im obigen Graphen?',
              options: [
                '`+2` (direkt `A → C`)',
                '`-5` über `A → B → C` (`5 + (-10) = -5`)!',
                '`+5` (über `B`)',
              ],
              correct: 1,
              why: 'Dijkstra vertraut darauf, dass zusätzliche Kanten einen Pfad niemals *billiger* machen können. Bei negativen Gewichten bricht genau diese Greedy-Invariante!',
            },
          },
          bites: [
            {
              title: 'Kanten-Relaxation & Dijkstra mit Priority Queue: O((V + E) log V)',
              text: 'Alle Kürzeste-Wege-Algorithmen teilen ein simples Herzstück — die **Relaxation** einer Kante $(u, v)$ mit Gewicht $w$: *„Ist der Umweg über `u` (`dist[u] + w`) kürzer als mein bisher bester Wert `dist[v]`? Dann verbessere `dist[v]`!“* **Dijkstra** initialisiert `dist[start] = 0`, alle anderen auf `∞`, und zieht in jeder Runde den **unbesuchten Knoten mit kleinster Distanz** aus einer **Priority Queue (Min-Heap)**. Weil alle Gewichte $w \\ge 0$ sind, kann kein späterer Umweg diesen Knoten je noch unterbieten — seine Distanz steht endgültig fest! Mit Binary Heap ergibt das **$O((V + E) \\log V)$**.',
              analogy: 'Wie Wasser, das durch Rohre unterschiedlicher Länge fließt: Die erste Welle, die eine Kreuzung erreicht, kam garantiert auf dem kürzesten Weg — solange kein Rohr Zeit zurückdreht!',
              takeaway: 'Dijkstra fixiert den jeweils nächsten Knoten per Min-Heap in $O((V + E) \\log V)$ — aber **nur** bei $w \\ge 0$!',
              pitfall: 'In JavaScript gibt es keinen eingebauten Min-Heap: Eine lineare Suche nach dem Minimum pro Schritt liefert $O(V^2)$ (ok für kleine/dichte Graphen), ein Binary Heap dagegen $O((V+E)\\log V)$!',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche Laufzeit erreicht **Dijkstra** mit Adjazenzliste und einem Binary Min-Heap?',
                options: ['$O(V + E)$', '$O((V + E) \\log V)$', '$O(V \\cdot E)$'],
                correct: 1,
                why: 'Jeder Knoten/Eintrag wird in $O(\\log V)$ aus dem Heap geholt und jede Kante stößt höchstens ein $O(\\log V)$-Update an → $O((V + E) \\log V)$.',
              },
            },
            {
              title: 'Bellman-Ford: Negative Gewichte & negative Zyklen erkennen',
              text: 'Sobald **negative Kantengewichte** auftreten (z. B. Arbitrage bei Wechselkursen oder Rekuperation), übernimmt **Bellman-Ford**. Die Idee ist verblüffend schlicht: Ein kürzester einfacher Pfad ohne Zyklen hat in einem Graphen mit $|V|$ Knoten höchstens **$|V| - 1$ Kanten**. Deshalb relaxiert Bellman-Ford einfach **alle $|E|$ Kanten genau $|V| - 1$-mal**! Laufzeit: **$O(V \\cdot E)$**. Und der Clou: Macht man einen **$|V|$-ten Prüfdurchgang** und *immer noch* lässt sich eine Kante verbessern, dann gibt es garantiert einen **negativen Zyklus** (man könnte endlos im Kreis fahren und unendlich Kosten sparen → kein kürzester Weg existiert!).',
              analogy: 'Statt zu raten, welcher Weg zuerst fertig ist, schickt Bellman-Ford einfach $|V|-1$ Wellen durch das gesamte Netz — danach muss jede echte Abkürzung angekommen sein.',
              takeaway: 'Bellman-Ford: $|V|-1$ Relaxations-Runden über alle Kanten in $O(V \\cdot E)$; Verbesserung in Runde $|V|$ beweist einen negativen Zyklus!',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'In einem Graphen mit $|V| = 10$ Knoten ohne negative Zyklen braucht Bellman-Ford genau {{1}} vollständige Durchläufe über alle Kanten.',
                answer: ['9'],
                options: ['9', '10', '11', '45'],
                why: 'Ein einfacher Pfad durch 10 Knoten hat maximal $|V| - 1 = 9$ Kanten — nach 9 Runden sind alle kürzesten Distanzen garantiert konvergiert.',
              },
            },
            {
              title: 'A*-Suche: Zielgerichtet mit f(n) = g(n) + h(n)',
              text: 'Dijkstra sucht blind in alle Himmelsrichtungen wie ein Kreis — wenn du von München nach Hamburg willst, erkundet Dijkstra zunächst auch Wege Richtung Rom! **A* (A-Star)** löst das Problem mit einer **Heuristik $h(n)$**, die die Restdistanz zum Ziel schätzt, und priorisiert Knoten in der Priority Queue nach **$f(n) = g(n) + h(n)$** (`g(n)` = echte Kosten ab Start, `h(n)` = geschätzte Restkosten zum Ziel). Entscheidend für die Korrektheit: $h(n)$ muss **zulässig** (*admissible*) sein, d. h. sie darf die wahren Restkosten **niemals überschätzen** ($h(n) \\le h^*(n)$, z. B. Luftlinie auf Straßenkarten oder Manhattan-Distanz auf Gittern). Dann findet A* **garantiert den optimalen Pfad** und spart oft über 90 % der Knoten!',
              analogy: 'Dijkstra sucht im Dunkeln mit einer Rundum-Laterne; A* nutzt zusätzlich einen Kompass, der in Richtung Ziel zeigt!',
              takeaway: 'A* = Dijkstra + Kompass: $f(n) = g(n) + h(n)$. Mit zulässiger Heuristik ($h(n) \\le h^*(n)$) bleibt A* 100 % optimal; mit $h(n) = 0$ ist A* identisch zu Dijkstra!',
              contrast: {
                myth: 'Je größer die Heuristik $h(n)$, desto besser findet A* immer den kürzesten Weg.',
                reality: 'Überschätzt $h(n)$ die wahren Restkosten (nicht zulässig!), wird A* zwar noch gieriger/schneller, kann aber den wahren kürzesten Weg verpassen!',
                why: 'Eine zu hohe Schätzung bestraft den optimalen Zweig so stark, dass A* vorher einen teureren Weg ins Ziel abschließt.',
              },
              check: {
                type: 'tf',
                statement: 'Die Luftlinie (euklidische Distanz) ist auf einer Straßenkarte eine **zulässige** Heuristik für A*, weil keine echte Straße kürzer als die direkte Luftlinie sein kann.',
                answer: true,
                why: 'Genau! Da die Luftlinie niemals größer als die tatsächliche Straßenlänge ist ($h(n) \\le h^*(n)$), garantiert A* damit immer den kürzesten Weg.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier wichtigsten Kürzeste-Wege-Algorithmen im direkten Entscheidungsvergleich.',
              diagram: {
                type: 'table',
                title: 'Kürzeste-Wege-Algorithmen im Vergleich',
                headers: ['Algorithmus', 'Kantengewichte', 'Laufzeit', 'Besonderheit'],
                rows: [
                  ['BFS', 'Alle gleich (1)', 'O(V + E)', 'FIFO-Queue, optimal ungewichtet'],
                  ['Dijkstra', 'Nichtnegativ (w ≥ 0)', 'O((V+E) log V)', 'Min-Heap, Standard für Netze'],
                  ['Bellman-Ford', 'Auch negativ!', 'O(V · E)', 'Erkennt negative Zyklen'],
                  ['A* (A-Star)', 'Nichtnegativ + h(n)', 'Zielabhängig', 'f(n)=g(n)+h(n), extrem zielgerichtet'],
                ],
              },
            },
            {
              caption: 'Der Kernzyklus von Dijkstra: Aus dem Min-Heap ziehen, fixieren, alle Nachbarn relaxieren.',
              diagram: {
                type: 'flow',
                title: 'Dijkstra-Ablauf pro Iteration',
                steps: [
                  'Start: dist[s] = 0, alle anderen = ∞',
                  'Min-Heap: Knoten u mit kleinster dist[u] ziehen',
                  'Veralteten Heap-Eintrag? Überspringen!',
                  'Nachbarn v relaxieren: dist[u]+w < dist[v]?',
                  'Falls ja: dist[v] aktualisieren & in Heap',
                ],
                highlight: 'Nachbarn v relaxieren: dist[u]+w < dist[v]?',
              },
            },
          ],
          example: {
            problem: 'Führe **Dijkstra** ab Knoten `0` auf dem gerichteten Graphen mit Kanten `0→1 (4)`, `0→2 (1)`, `2→1 (2)`, `1→3 (1)`, `2→3 (5)` durch, um die kürzeste Distanz zu Knoten `3` zu finden.',
            steps: [
              'Initialisierung: `dist = [0, ∞, ∞, ∞]`. Ziehe Knoten `0` (Distanz `0`).',
              'Relaxiere Kanten ab `0`: `0→1 (+4)` setzt `dist[1] = 4`; `0→2 (+1)` setzt `dist[2] = 1`. Unbesucht: `1 (4)`, `2 (1)`.',
              'Ziehe Minimum `2` (Distanz `1`). Relaxiere `2→1 (+2)`: `1 + 2 = 3 < 4` → verbessere `dist[1] = 3`! Relaxiere `2→3 (+5)`: `dist[3] = 6`.',
              'Ziehe Minimum `1` (Distanz `3`). Relaxiere `1→3 (+1)`: `3 + 1 = 4 < 6` → verbessere `dist[3] = 4`!',
              'Ziehe Minimum `3` (Distanz `4`) → Ziel erreicht! Kürzester Pfad: `0 → 2 → 1 → 3` mit Gesamtkosten `1 + 2 + 1 = 4`.',
            ],
            answer: 'Kürzeste Distanz `0 → 3`: **4** (über `0 → 2 → 1 → 3`), nicht 5 (direkt über `0 → 1 → 3`) und nicht 6 (`0 → 2 → 3`).',
            checkpoint: {
              afterStep: 2,
              question: 'Welcher Knoten wird nach `0` als Nächstes aus der Priority Queue gezogen — und warum?',
              options: [
                'Knoten `2`, weil seine vorläufige Distanz `1` kleiner als `dist[1] = 4` ist',
                'Knoten `1`, weil sein Index `1 < 2` ist',
                'Knoten `3`, weil er das Ziel ist',
              ],
              correct: 0,
              explain: 'Dijkstra wählt stets den unbesuchten Knoten mit der kleinsten aktuellen Distanz (`dist[2] = 1 < dist[1] = 4`), niemals nach Knotennummer!',
            },
            whatIf: {
              question: 'Was passiert, wenn du in einem modernen Heap-Dijkstra statt `decreaseKey` einfach ein neues Paar `[3, 1]` in den Heap legst (Lazy Deletion)?',
              answer: 'Das ist sogar die gängigste Praxis-Variante! Wenn später der veraltete Eintrag `[4, 1]` aus dem Heap auftaucht, prüft man einfach `if (d > dist[u]) continue;` und ignoriert ihn in $O(1)$!',
            },
          },
          labs: [
            {
              type: 'algo',
              algo: 'dijkstra',
              preset: 'campus',
              interactive: true,
              ask: 'Starte **Dijkstra** im gewichteten Campus-Netz: Beobachte, wie Kanten relaxiert werden und warum `A → C → B` kürzer sein kann als direkt `A → B`!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Gegeben ist ein gerichteter gewichteter Graph mit den Kanten `S→A (6)`, `S→B (2)`, `B→A (3)`, `A→Z (1)`, `B→Z (5)`. Wie groß ist die **kürzeste Distanz** von `S` nach `Z`?',
              answer: { type: 'number', value: '6', tolerance: 0 },
              hints: ['Vergleiche die drei Pfade `S→A→Z`, `S→B→Z` und `S→B→A→Z`!'],
              steps: ['`S→A→Z = 6+1 = 7`, `S→B→Z = 2+5 = 7`, aber `S→B→A→Z = 2+3+1 = 6`!'],
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 1,
              prompt: 'Ein Entwickler möchte Bellman-Ford auf einem Graphen mit `V` Knoten implementieren, um auch negative Zyklen zu erkennen. Finde den Fehler im Ablauf!',
              steps: [
                'Setze dist[start] = 0 und alle anderen dist[v] = Infinity.',
                'Wiederhole genau V - 1 mal: Relaxiere jede Kante (u, v, w) im Graphen.',
                'Wenn sich in Runde V - 1 noch mindestens eine Distanz geändert hat, melde „Negativer Zyklus!“.',
                'Gib andernfalls das Array dist als kürzeste Distanzen zurück.',
              ],
              errorIndex: 2,
              fixes: [
                'In Runde `V - 1` darf sich eine Distanz noch völlig regulär ändern (Pfad mit `V - 1` Kanten)! Erst eine Verbesserung in einer **zusätzlichen `V`-ten Runde** beweist einen negativen Zyklus!',
                'Man muss nur 1-mal über alle Kanten laufen.',
                'Man muss `dist[start] = Infinity` setzen.',
              ],
              correctFix: 0,
              hints: ['Wie viele Kanten kann der längste *gültige* einfache Pfad in einem Graphen mit `V` Knoten haben?'],
              explain: 'Ein legaler Pfad über alle `V` Knoten hat `V - 1` Kanten und konvergiert erst genau in Runde `V - 1`. Ein negativer Zyklus liegt nur vor, wenn Runde `V` noch verbessert!',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Vervollständige die Kernregeln der A*-Suche.',
              text: 'A* bewertet jeden Kandidatenknoten `n` mit der Gesamtschätzung `f(n) = g(n) + {{1}}`, wobei `g(n)` die exakten bisherigen Kosten ab dem Start sind. Damit A* garantiert den optimalen Pfad findet, muss die Heuristik {{2}} sein — sie darf die wahren Restkosten niemals {{3}}. Setzt man `h(n) = 0`, verhält sich A* exakt wie {{4}}.',
              gaps: [['h(n)'], ['zulässig', 'admissible'], ['überschätzen'], ['Dijkstra']],
              distractors: ['unterschätzen', 'Bellman-Ford', 'DFS'],
              hints: ['Denk an die Luftlinie: Sie ist nie länger als die echte Straße (überschätzt nie).'],
              explain: '`f(n) = g(n) + h(n)` mit zulässiger Heuristik (`h(n) ≤ h*(n)`) vereint die Optimalität von Dijkstra mit zielgerichteter Suche.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Welcher Kürzeste-Wege-Algorithmus passt am besten zu welchem Problem?',
              groups: ['BFS', 'Dijkstra', 'Bellman-Ford', 'A*'],
              items: [
                { text: 'Minimale Anzahl Klicks/Hops zwischen zwei Wikipedia-Artikeln (ungewichtet)', group: 0 },
                { text: 'Kürzeste Datenpaket-Route in einem Router-Netzwerk mit positiven Latenzen', group: 1 },
                { text: 'Währungs-Arbitrage (negative Log-Wechselkurse / negative Zyklen erkennen)', group: 2 },
                { text: 'Wegfindung für eine Spielfigur auf einer riesigen 2D-Karte mit Manhattan-Distanz zum Ziel', group: 3 },
                { text: 'Alle kürzesten Distanzen ab einem Depot in einem Straßennetz mit positiven Fahrzeiten', group: 1 },
              ],
              hints: ['Ungewichtet = BFS; w ≥ 0 = Dijkstra; w < 0 = Bellman-Ford; einzelnes Ziel + gute Heuristik = A*.'],
              explain: 'Die richtige Wahl spart enorm viel Rechenzeit — oder verhindert falsche Ergebnisse bei negativen Gewichten.',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Dijkstra für kürzeste Distanz',
              task: 'Implementiere `dijkstraDist(n, edges, start, target)`: Gegeben sind `n` Knoten (`0..n-1`) und **gerichtete** Kanten `[u, v, w]` mit nichtnegativen Gewichten `w >= 0`. Gib die kürzeste Distanz von `start` nach `target` zurück — oder `-1`, wenn `target` nicht erreichbar ist.',
              starter: 'function dijkstraDist(n, edges, start, target) {\n  // Baue Adjazenzliste auf, initialisiere dist mit Infinity, wähle jeweils den unbesuchten Knoten mit minimaler Distanz\n  return -1;\n}\n',
              tests: [
                { call: 'dijkstraDist(4, [[0,1,4],[0,2,1],[2,1,2],[1,3,1],[2,3,5]], 0, 3)', expected: '4' },
                { call: 'dijkstraDist(3, [[0,1,7],[1,2,3]], 0, 2)', expected: '10' },
                { call: 'dijkstraDist(3, [[0,1,2]], 0, 2)', expected: '-1' },
                { call: 'dijkstraDist(2, [[0,1,5]], 1, 1)', expected: '0' },
              ],
              hints: [
                'Baue `adj[u].push([v, w])`, lege `dist = Array(n).fill(Infinity)` mit `dist[start] = 0` und `visited = Array(n).fill(false)` an.',
                'Wähle in jeder Runde den unbesuchten Knoten `u` mit minimalem `dist[u]` (oder nutze einen Min-Heap), markiere ihn als besucht und relaxiere alle `[v, w]` von `adj[u]`.',
              ],
              solution: 'function dijkstraDist(n, edges, start, target) {\n  const adj = Array.from({ length: n }, () => []);\n  for (const [u, v, w] of edges) adj[u].push([v, w]);\n  const dist = Array(n).fill(Infinity);\n  const used = Array(n).fill(false);\n  dist[start] = 0;\n  for (let step = 0; step < n; step++) {\n    let u = -1;\n    for (let i = 0; i < n; i++) {\n      if (!used[i] && (u === -1 || dist[i] < dist[u])) u = i;\n    }\n    if (u === -1 || dist[u] === Infinity) break;\n    used[u] = true;\n    if (u === target) return dist[u];\n    for (const [v, w] of adj[u]) {\n      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;\n    }\n  }\n  return dist[target] === Infinity ? -1 : dist[target];\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 16 ---------- */
      {
        id: 'salg-l16',
        title: 'Spannbäume & Union-Find — Kruskal, Prim & Disjoint Set Union',
        goal: 'Minimale Spannbäume (MST) mit Kruskal und Prim konstruieren, den Unterschied zum Kürzeste-Wege-Baum erklären und Disjoint Set Union mit Path Compression & Union by Rank implementieren.',
        set: makeSet('salg-l16-set', now, {
          kind: 'java',
          topic: 'Minimale Spannbäume (Kruskal, Prim) & Union-Find',
          intro: 'Du willst 100 Städte mit Glasfaserkabeln verbinden, sodass jede Stadt erreichbar ist — zum absolut kleinsten Gesamtpreis. Dafür brauchst du keinen Dijkstra, sondern einen **Minimalen Spannbaum (MST)** und die Turbo-Datenstruktur **Union-Find**!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Glasfaser-Backbone zum Minimalpreis verlegen',
            role: 'Netzwerk-Planer:in',
            setting: 'Euer Telekom-Anbieter möchte 12 Rechenzentren über die günstigste Kombination aus Mietleitungen vollständig vernetzen. Ein Kollege schlägt vor, einfach den Kürzeste-Wege-Baum von Dijkstra ab Frankfurt zu nehmen — kostet das wirklich am wenigsten?',
            goal: 'MST-Struktur gegen Kürzeste-Wege-Bäume abgrenzen, Kruskal & Prim beherrschen und Union-Find mit Path Compression implementieren.',
          },
          glossary: [
            { term: 'Minimaler Spannbaum (MST)', def: 'Zyklenfreier Teilgraph, der alle |V| Knoten eines ungerichteten gewichteten Graphen mit genau |V|−1 Kanten zu minimalem Gesamtgewicht verbindet.' },
            { term: 'Kruskal-Algorithmus', def: 'Sortiert alle Kanten nach Gewicht und fügt jede Kante hinzu, die zwei bisher getrennte Komponenten verbindet (Union-Find) — O(E log E).' },
            { term: 'Prim-Algorithmus', def: 'Wächst ausgehend von einem Startknoten schrittweise über die billigste Kante an der Grenze des bisherigen Baums — O((V + E) log V).' },
            { term: 'Union-Find (DSU)', def: 'Disjoint Set Union: Verwaltet disjunkte Mengen mit find(x) und union(a, b) in nahezu konstantem O(α(n)) dank Path Compression & Union by Rank.' },
          ],
          hook: {
            title: 'Erst tippen: Ist der Dijkstra-Baum immer gleich dem Minimalen Spannbaum?',
            text: 'Betrachte ein Dreieck aus 3 Städten: `A–B` kostet `5`, `A–C` kostet `5`, und `B–C` kostet `6`. Vom Start `A` wählt Dijkstra für kürzeste Wege die beiden Kanten `A–B (5)` und `A–C (5)` (Summe `10`). Was passiert aber, wenn `B–C` nur `2` kostet?',
            analogy: 'Für die schnellste Fahrt ab der Hauptstadt (Dijkstra) zählen Einzelstrecken ab A; beim Kabelverlegen (MST) zählt allein die Summe aller Meter Kabel!',
            check: {
              type: 'choice',
              q: 'Bei `A–B = 5`, `A–C = 5`, `B–C = 2`: Welche Kanten wählt der **MST** — und wie hoch ist sein Gesamtgewicht?',
              options: [
                '`A–B (5)` und `A–C (5)` → Gesamtgewicht `10`',
                '`B–C (2)` und eine der `5`-er Kanten → Gesamtgewicht `7`!',
                'Alle drei Kanten → Gesamtgewicht `12`',
              ],
              correct: 1,
              why: 'Dijkstra ab `A` nimmt `A–B (5)` und `A–C (5)` (Gesamtkabel `10`), weil `A→B→C` `7 > 5` wäre — der **MST** spart mit `A–B (5)` + `B–C (2) = 7` ganze 30 % Kabel!',
            },
          },
          bites: [
            {
              title: 'Was ist ein Minimaler Spannbaum (MST) — und warum ist Greedy hier optimal?',
              text: 'Ein **Spannbaum** verbindet alle $|V|$ Knoten eines zusammenhängenden, ungerichteten Graphen ohne jeden Zyklus — er besitzt daher **immer genau $|V| - 1$ Kanten**. Ein **Minimaler Spannbaum (MST)** minimiert die *Summe* seiner Kantengewichte. Warum funktionieren hier überraschend simple Greedy-Algorithmen? Wegen der **Schnitteigenschaft (Cut Property)**: Teilt man die Knoten beliebig in zwei Gruppen $S$ und $V \\setminus S$, so gehört die **leichteste Kante über diesen Schnitt** garantiert zu einem MST! (Ein MST muss übrigens nicht eindeutig sein, wenn mehrere Kanten exakt dasselbe Gewicht haben — sein *Minimalgewicht* ist aber immer eindeutig.)',
              analogy: 'Wenn du zwei Inselgruppen mit möglichst wenig Brückenlänge verbinden willst, ist die kürzeste mögliche Brücke zwischen den beiden Gruppen immer eine sichere Wahl!',
              takeaway: 'Ein MST über $|V|$ Knoten hat immer genau $|V| - 1$ Kanten, keinen Zyklus und minimiert das Gesamtgewicht — nicht die Einzeldistanz ab einem Startknoten!',
              contrast: {
                myth: 'Der Kürzeste-Wege-Baum von Dijkstra ab Knoten A ist automatisch auch ein Minimaler Spannbaum.',
                reality: 'Nein! Dijkstra minimiert jede *Pfadsumme ab A* (`dist[u] + w`), während ein MST die *Gesamtsumme aller Baumkanten* (`∑ w`) minimiert.',
                why: 'Im Dreieck `A–B=5, A–C=5, B–C=2` wählt Dijkstra `5+5=10`, der MST aber `5+2=7`!',
              },
              check: {
                type: 'choice',
                q: 'Wie viele Kanten enthält jeder Minimale Spannbaum eines zusammenhängenden Graphen mit `|V| = 12` Knoten und `|E| = 40` Kanten?',
                options: ['Genau 11 Kanten', 'Genau 12 Kanten', 'Genau 40 Kanten'],
                correct: 0,
                why: 'Ein Spannbaum über $|V|$ Knoten ist ein Baum und hat daher unabhängig von $|E|$ immer exakt $|V| - 1 = 11$ Kanten!',
              },
            },
            {
              title: 'Kruskal vs. Prim: Zwei elegante Wege zum selben Minimalgewicht',
              text: 'Es gibt zwei berühmte MST-Algorithmen: **(1) Kruskal (kantenorientiert):** Sortiere alle Kanten aufsteigend nach Gewicht ($O(E \\log E)$). Gehe die Kanten durch und nimm eine Kante `(u, v)` genau dann auf, wenn `u` und `v` noch **nicht** in derselben Komponente liegen (sonst entstünde ein Zyklus!). Perfekt für **dünne Graphen** und Kantenlisten! **(2) Prim (knotenorientiert):** Starte an einem beliebigen Knoten und füge in jedem Schritt die **leichteste Kante** hinzu, die einen bereits besuchten Knoten mit einem noch unbesuchten verbindet (per Min-Heap in **$O((V + E) \\log V)$**). Prim sieht fast aus wie Dijkstra — nur steht im Heap statt `dist[u] + w` einfach nur das **Kantengewicht `w`** selbst!',
              analogy: 'Kruskal lässt überall im Land gleichzeitig kleine Insel-Netze über die billigsten Einzelkabel zusammenwachsen; Prim breitet ein einziges Netz wie einen Schneeball ab einer Startstadt aus.',
              takeaway: 'Kruskal = Kanten sortieren + Union-Find ($O(E \\log E)$); Prim = ab Startknoten wachsen per Min-Heap ($O((V+E)\\log V)$).',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Kruskal fügt eine Kante `(u, v)` genau dann in den Spannbaum ein, wenn `find(u) !== find(v)` gilt.',
                answer: true,
                why: 'Richtig! Nur wenn `u` und `v` noch zu verschiedenen Komponenten gehören, schließt die Kante keinen Zyklus — danach werden beide per `union(u, v)` vereint.',
              },
            },
            {
              title: 'Disjoint Set Union (Union-Find): Path Compression & Union by Rank',
              text: 'Wie prüft Kruskal in Blitzgeschwindigkeit, ob zwei Knoten schon verbunden sind? Mit **Union-Find (DSU)**! Jeder Knoten speichert in `parent[x]` seinen Elternknoten; eine Wurzel zeigt auf sich selbst (`parent[r] === r`). Naiv könnten diese Bäume zu $O(n)$-Ketten entarten — doch **zwei Einzeiler-Optimierungen** machen Union-Find legendär schnell: **(1) Path Compression** in `find(x)`: Während wir zur Wurzel klettern, hängen wir alle besuchten Knoten direkt an die Wurzel (`parent[x] = find(parent[x])`). **(2) Union by Rank (oder Size)**: Hänge beim `union` immer den *flacheren* (kleineren) Baum unter die Wurzel des *tieferen*! Kombiniert ergibt das **$O(\\alpha(n))$** amortisiert — wobei die inverse Ackermann-Funktion $\\alpha(n) \\le 4$ selbst für die Anzahl der Atome im Universum bleibt!',
              analogy: 'Path Compression ist wie das Überspringen von 5 Zwischenmanagern: Nach der ersten Anfrage kennt jeder Mitarbeiter direkt die Durchwahl der Chefin!',
              takeaway: 'Union-Find mit **Path Compression** + **Union by Rank** liefert `find` und `union` in praktisch konstantem **$O(\\alpha(n)) \\approx O(1)$**!',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'In `find(x)` sorgt die Zeile `parent[x] = find(parent[x])` dafür, dass besuchte Knoten direkt an die Wurzel gehängt werden. Diese Optimierung heißt {{1}}.',
                answer: ['Path Compression', 'Pfadkompression'],
                options: ['Path Compression', 'Bubble-Down', 'Memoization', 'Backtracking'],
                why: 'Path Compression flacht den Suchpfad beim Hochlaufen sofort ab, sodass künftige `find`-Aufrufe in nur 1 Schritt an der Wurzel landen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Kruskal vs. Prim: Wann wählt man welchen MST-Algorithmus?',
              diagram: {
                type: 'compare',
                title: 'Kruskal vs. Prim',
                columns: [
                  {
                    title: 'Kruskal',
                    items: [
                      'Sortiert alle Kanten nach Gewicht',
                      'Nutzt Union-Find gegen Zyklen',
                      'Laufzeit: O(E log E)',
                      'Baut zeitweise mehrere Teilbäume (Wald)',
                      'Top für dünne Graphen & Kantenlisten',
                    ],
                  },
                  {
                    title: 'Prim',
                    items: [
                      'Startet an einem beliebigen Knoten',
                      'Nutzt Min-Heap für leichteste Grenzkante',
                      'Laufzeit: O((V + E) log V)',
                      'Hält stets einen zusammenhängenden Baum',
                      'Top für dichte Graphen & Adjazenzlisten',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Union-Find nach Path Compression: Alle Knoten einer Komponente hängen flach direkt unter derselben Wurzel.',
              diagram: {
                type: 'hierarchy',
                title: 'Flacher Union-Find-Baum nach Path Compression',
                root: 'Wurzel 0 (rank = 1)',
                children: [
                  { label: 'Knoten 1 (direkt unter 0)' },
                  { label: 'Knoten 2 (direkt unter 0)' },
                  { label: 'Knoten 3 (direkt unter 0)' },
                ],
                highlight: 'Wurzel 0 (rank = 1)',
              },
            },
          ],
          example: {
            problem: 'Berechne mit **Kruskal** das MST-Gesamtgewicht für 5 Knoten (`0..4`) mit den ungerichteten Kanten `(0,1,2)`, `(0,2,3)`, `(1,2,1)`, `(1,3,4)`, `(2,3,5)`, `(2,4,6)`, `(3,4,2)`.',
            steps: [
              'Sortiere alle 7 Kanten aufsteigend nach Gewicht: `(1,2,1)`, `(0,1,2)`, `(3,4,2)`, `(0,2,3)`, `(1,3,4)`, `(2,3,5)`, `(2,4,6)`.',
              'Nimm `(1,2,1)` → Komponenten `{1,2}` (Summe = 1). Nimm `(0,1,2)` → `{0,1,2}` (Summe = 3). Nimm `(3,4,2)` → `{0,1,2}` und `{3,4}` (Summe = 5).',
              'Prüfe `(0,2,3)`: `find(0) === find(2)` (beide schon in `{0,1,2}`) → **Zyklus! Verwerfen!**',
              'Nimm `(1,3,4)`: verbindet `{0,1,2}` und `{3,4}` zu einer Gesamtkomponente `{0,1,2,3,4}` (Summe = `5 + 4 = 9`).',
              'Wir haben exakt `|V| - 1 = 4` Kanten gewählt → **Abbruch!** Die restlichen Kanten `(2,3,5)` und `(2,4,6)` werden gar nicht mehr benötigt.',
            ],
            answer: 'MST-Gesamtgewicht: **9** (Kanten `(1,2,1)`, `(0,1,2)`, `(3,4,2)`, `(1,3,4)`).',
            checkpoint: {
              afterStep: 2,
              question: 'Warum lehnt Kruskal die Kante `(0, 2, 3)` ab, obwohl sie leichter als `(1, 3, 4)` ist?',
              options: [
                'Weil `0` und `2` bereits über `0–1–2` verbunden sind — die Kante würde einen Zyklus schließen!',
                'Weil `3` eine ungerade Zahl ist',
                'Weil Kruskal nur Kanten mit Gewicht 1 oder 2 akzeptiert',
              ],
              correct: 0,
              explain: 'In Union-Find liefern `find(0)` und `find(2)` dieselbe Wurzel → die Kante wäre redundant und würde einen Kreis erzeugen.',
            },
            whatIf: {
              question: 'Woran erkennt Kruskal, dass der Eingabegraph gar nicht zusammenhängend ist (es also keinen Spannbaum gibt)?',
              answer: 'Wenn nach Durchlaufen *aller* Kanten weniger als `n - 1` Kanten in den Baum aufgenommen wurden, zerfällt der Graph in mehrere getrennte Komponenten (es entsteht ein minimaler Spannwald).',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              level: 1,
              prompt: 'Bringe die Schritte des **Kruskal-Algorithmus** in die korrekte Reihenfolge.',
              items: [
                'Alle Kanten des Graphen aufsteigend nach ihrem Gewicht sortieren',
                'Union-Find initialisieren: jeder der n Knoten bildet seine eigene 1-Element-Menge',
                'Für die nächste leichteste Kante (u, v): `find(u)` und `find(v)` vergleichen',
                'Falls `find(u) !== find(v)`: Kante zum MST hinzufügen und `union(u, v)` ausführen',
                'Sobald n − 1 Kanten aufgenommen wurden: MST ist vollständig, fertig!',
              ],
              hints: ['Zuerst sortieren & Union-Find vorbereiten, dann Kante für Kante auf Zyklus prüfen und nach n−1 Kanten stoppen.'],
              explain: 'Dank der Vorsortierung nach Gewicht garantiert die Schnitteigenschaft, dass jede zyklusfreie Kante optimal ist.',
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Ein zusammenhängender Graph mit 4 Knoten (`A, B, C, D`) hat die Kanten `A–B (4)`, `B–C (2)`, `C–D (3)`, `A–D (7)`, `A–C (5)`. Wie groß ist das **minimale Gesamtgewicht** seines Spannbaums (MST)?',
              answer: { type: 'number', value: '9', tolerance: 0 },
              hints: ['Wähle mit Kruskal die 3 leichtesten zyklusfreien Kanten: `2`, `3` und `4`.'],
              steps: ['Kanten `B–C (2)`, `C–D (3)` und `A–B (4)` verbinden alle 4 Knoten zyklusfrei: $2 + 3 + 4 = 9$.'],
            },
            {
              type: 'trace',
              afterBite: 2,
              level: 2,
              prompt: 'Verfolge `find(3)` mit **Path Compression** auf dem kettenförmigen Array `parent = [0, 0, 1, 2]` (also `3 → 2 → 1 → 0`).',
              lang: 'javascript',
              code: `const parent = [0, 0, 1, 2];
function find(x) {
  if (parent[x] !== x) {
    parent[x] = find(parent[x]);
  }
  return parent[x];
}
const root = find(3);`,
              steps: [
                { line: 2, vars: { x: 3, parent: '[0,0,1,2]' }, note: 'Aufruf find(3): parent[3] = 2 !== 3 → rekursiv find(2).' },
                { line: 2, vars: { x: 2, parent: '[0,0,1,2]' }, note: 'Aufruf find(2): parent[2] = 1 !== 2 → rekursiv find(1).' },
                { line: 2, vars: { x: 1, parent: '[0,0,1,2]' }, note: 'Aufruf find(1): parent[1] = 0 !== 1 → rekursiv find(0).' },
                { line: 6, vars: { x: 0, parent: '[0,0,1,2]' }, note: 'Basisfall: parent[0] === 0 → liefert Wurzel 0 zurück.' },
                { line: 4, vars: { x: 2, parent: '[0,0,0,2]' }, note: 'Rückkehr zu x=2: parent[2] wird direkt auf 0 gesetzt!' },
                { line: 4, vars: { x: 3, parent: '[0,0,0,0]' }, output: '0', note: 'Rückkehr zu x=3: parent[3] wird direkt auf 0 gesetzt → root = 0!' },
              ],
              checkpoints: [
                { stepIndex: 4, ask: 'varValue', varName: 'parent', expected: '[0,0,0,2]', options: ['[0,0,0,2]', '[0,0,1,2]', '[0,0,0,0]'] },
                { stepIndex: 5, ask: 'varValue', varName: 'parent', expected: '[0,0,0,0]', options: ['[0,0,0,0]', '[0,0,1,0]', '[0,1,2,0]'] },
              ],
              hints: ['Auf dem Rückweg der Rekursion wird jeder Knoten auf dem Pfad (`1`, `2`, `3`) direkt an die Wurzel `0` gehängt.'],
              explain: 'Nach einem einzigen `find(3)` ist die ganze Kette `[0,0,1,2]` flachgedrückt zu `[0,0,0,0]` — jeder spätere `find`-Aufruf braucht nur 1 Schritt!',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Welche Aussagen über Minimale Spannbäume (MST) und Union-Find treffen zu? (Wähle alle richtigen)',
              options: [
                'Ein MST für $|V|$ Knoten enthält stets genau $|V| - 1$ Kanten und keinen Zyklus.',
                'Kruskal nutzt Union-Find, um Zyklusbildungen in nahezu $O(1)$ amortisiert zu erkennen.',
                'Mit Path Compression und Union by Rank liegt die amortisierte Komplexität von Union-Find bei $O(\\alpha(n))$.',
                'Ein Minimaler Spannbaum enthält garantiert auch immer den kürzesten Pfad zwischen jedem beliebigen Knotenpaar.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Denke an das Dreieck `A–B=5, A–C=5, B–C=2`!'],
              explain: 'Im Dreieck `A–B=5, A–C=5, B–C=2` wählt der MST `A–B` und `B–C` (Pfad `A→C` hat Länge `7`), obwohl die direkte Kante `A–C` nur `5` kostet!',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Minimaler Spannbaum mit Kruskal & Union-Find',
              task: 'Implementiere `mstWeight(n, edges)`: Gegeben sind `n` Knoten (`0..n-1`) und ungerichtete Kanten `[u, v, w]`. Berechne das **Gesamtgewicht des Minimalen Spannbaums** mit Kruskal + Union-Find. Ist der Graph nicht zusammenhängend (weniger als `n - 1` Kanten für `n > 1`), gib `-1` zurück (`n <= 1` ergibt `0`).',
              starter: 'function mstWeight(n, edges) {\n  // Sortiere Kanten nach Gewicht, nutze find/union und summiere genau n - 1 zyklusfreie Kanten\n  return -1;\n}\n',
              tests: [
                { call: 'mstWeight(5, [[0,1,2],[0,2,3],[1,2,1],[1,3,4],[2,3,5],[2,4,6],[3,4,2]])', expected: '9' },
                { call: 'mstWeight(3, [[0,1,5],[1,2,3],[0,2,10]])', expected: '8' },
                { call: 'mstWeight(4, [[0,1,2],[2,3,3]])', expected: '-1' },
                { call: 'mstWeight(1, [])', expected: '0' },
              ],
              hints: [
                'Kopiere und sortiere die Kanten: `const sorted = [...edges].sort((a, b) => a[2] - b[2]);`.',
                'Lege `parent = Array.from({ length: n }, (_, i) => i)` und `rank = Array(n).fill(0)` an; zähle `used` und brich ab, sobald `used === n - 1`.',
              ],
              solution: 'function mstWeight(n, edges) {\n  if (n <= 1) return 0;\n  const parent = Array.from({ length: n }, (_, i) => i);\n  const rank = Array(n).fill(0);\n  function find(x) {\n    if (parent[x] !== x) parent[x] = find(parent[x]);\n    return parent[x];\n  }\n  function union(a, b) {\n    const ra = find(a), rb = find(b);\n    if (ra === rb) return false;\n    if (rank[ra] < rank[rb]) parent[ra] = rb;\n    else if (rank[ra] > rank[rb]) parent[rb] = ra;\n    else { parent[rb] = ra; rank[ra]++; }\n    return true;\n  }\n  const sorted = [...edges].sort((a, b) => a[2] - b[2]);\n  let total = 0, used = 0;\n  for (const [u, v, w] of sorted) {\n    if (union(u, v)) {\n      total += w;\n      used++;\n      if (used === n - 1) return total;\n    }\n  }\n  return -1;\n}',
            },
          ],
        }),
      },
    ],
    test: makeSet('salg-st4-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 4: Graphen & kürzeste Wege',
      intro: '5 kompakte Prüfungsaufgaben zu Graph-Repräsentation, BFS/DFS & Toposort, Dijkstra/Bellman-Ford/A* sowie MST & Union-Find!',
      tasks: [
        {
          type: 'calc',
          problem: 'Ein gerichteter gewichteter Graph hat die Kanten `0→1 (5)`, `0→2 (2)`, `2→1 (1)`, `1→3 (2)`, `2→3 (6)`. Wie groß ist die kürzeste Distanz von `0` nach `3`?',
          answer: { type: 'number', value: '5', tolerance: 0 },
          hints: ['Verfolge den Pfad `0 → 2 → 1 → 3`.'],
          steps: ['`0 → 2` (2) + `2 → 1` (1) + `1 → 3` (2) = `5` (kürzer als `0→1→3 = 7` und `0→2→3 = 8`).'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Aufgabe dem passenden Graph-Algorithmus zu.',
          groups: ['BFS', 'Dijkstra', 'Bellman-Ford', 'Kruskal + Union-Find'],
          items: [
            { text: 'Kürzester Weg nach Kantenanzahl in einem ungewichteten Labyrinth', group: 0 },
            { text: 'Schnellste Route im Straßennetz (nur positive Fahrzeiten)', group: 1 },
            { text: 'Kürzeste Wege mit negativen Kantengewichten & Zyklus-Prüfung', group: 2 },
            { text: 'Alle Standorte zyklusfrei mit minimalen Gesamtkabelkosten verbinden', group: 3 },
          ],
          hints: ['Unterscheide ungewichtete Hops, positive Gewichte, negative Gewichte und Minimalen Spannbaum.'],
        },
        {
          type: 'order',
          prompt: 'Bringe die Schritte der **3-Farben-DFS-Zyklenerkennung** beim Besuch eines Knotens `u` in die richtige Reihenfolge.',
          items: [
            'Markiere `u` als grau (`state[u] = 1`, aktuell im Rekursionspfad)',
            'Durchlaufe alle ausgehenden Nachbarn `nb` von `u`',
            'Ist `state[nb] === 1` (grau): Zyklus gefunden → sofort `true` zurückgeben!',
            'Ist `state[nb] === 0` (weiß): rekursiv `dfs(nb)` aufrufen',
            'Nach allen Nachbarn: Markiere `u` als schwarz (`state[u] = 2`, abgeschlossen)',
          ],
          hints: ['Erst grau färben, dann Nachbarn prüfen (grau = Zyklus, weiß = Rekursion), ganz zum Schluss schwarz färben.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den fachlichen Fehler in dieser Bewertung von Graph-Algorithmen!',
          steps: [
            'Adjazenzlisten benötigen O(V + E) Speicher und sind ideal für dünne Praxis-Graphen.',
            'Topologische Sortierung funktioniert ausschließlich auf gerichteten zyklenfreien Graphen (DAGs).',
            'Dijkstra liefert auch bei beliebigen negativen Kantengewichten stets den optimalen kürzesten Weg.',
            'A* bleibt optimal, solange die Heuristik h(n) die wahren Restkosten niemals überschätzt.',
          ],
          errorIndex: 2,
          fixes: [
            'Dijkstra setzt **nichtnegative** Kantengewichte ($w \\ge 0$) voraus — bei negativen Gewichten braucht man Bellman-Ford!',
            'Topologische Sortierung funktioniert auch bei beliebigen Zyklen.',
            'Adjazenzlisten brauchen immer $O(V^2)$ Speicher.',
          ],
          correctFix: 0,
          hints: ['Welcher Algorithmus bricht zusammen, sobald eine Kante ein negatives Gewicht besitzt?'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 4 sind korrekt? (Wähle alle richtigen)',
          options: [
            'Ein Minimaler Spannbaum über $n$ Knoten besitzt immer exakt $n - 1$ Kanten.',
            'Path Compression und Union by Rank senken die amortisierte Laufzeit von Union-Find auf $O(\\alpha(n))$.',
            'Im Kahn-Algorithmus beweist `result.length < V` am Ende eindeutig einen Zyklus im Graphen.',
            'Eine Adjazenzmatrix speichert einen Graphen mit $V$ Knoten stets in $O(V + E)$ Speicher.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Wie viele Zellen hat eine $|V| \\times |V|$-Matrix unabhängig von $|E|$?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 4: Graphen-Routing- & Netzwerk-Toolkit in JavaScript',
      brief: 'Kombiniere alle Kernkonzepte aus Stufe 4 in einem kompakten JavaScript-Modul für ein Logistik-Netzwerk: (1) Topologische Sortierung eines Liefer-DAGs mit Zyklus-Check, (2) Kürzeste-Wege-Berechnung per Dijkstra und (3) Minimaler Spannbaum für das Glasfaser-Netz via Kruskal + Union-Find!',
      steps: [
        'Schreibe `topoSort(n, deps)`: Erhält `n` Tasks (`0..n-1`) und gerichtete Abhängigkeiten `[u, v]` (`u` vor `v`). Gib eine gültige topologische Ordnung via Kahn-Algorithmus zurück — oder `[]`, falls ein Zyklus existiert.',
        'Schreibe `shortestRoute(n, edges, start, target)`: Berechne mit Dijkstra die minimale Distanz (oder `-1`, falls unerreichbar) für nichtnegative Kanten `[u, v, w]`.',
        'Schreibe `backboneCost(n, edges)`: Berechne per Kruskal + Union-Find (Path Compression & Union by Rank) die minimalen Gesamtvernetzungskosten aller `n` Standorte.',
        'Begründe in einem kurzen Kommentar, warum du für das Logistik-Netz eine Adjazenzliste statt einer Adjazenzmatrix wählst und wann Bellman-Ford statt Dijkstra nötig wäre.',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Korrekter Kahn-Algorithmus inkl. Zyklus-Erkennung (`out.length < n`)', points: 3 },
        { criterion: 'Korrekte Dijkstra-Implementierung für gewichtete gerichtete Graphen', points: 3 },
        { criterion: 'Sauberer Kruskal-Algorithmus mit Union-Find (Path Compression)', points: 3 },
        { criterion: 'Präzise Big-O-Begründung zu Adjazenzliste & negativen Kantengewichten', points: 1 },
      ],
      starter: '// 1) Topologische Sortierung (Kahn) — O(V + E)\nfunction topoSort(n, deps) {\n  // Dein Code hier\n}\n\n// 2) Kürzeste Distanz (Dijkstra, w >= 0)\nfunction shortestRoute(n, edges, start, target) {\n  // Dein Code hier\n}\n\n// 3) Minimaler Spannbaum (Kruskal + Union-Find) — O(E log E)\nfunction backboneCost(n, edges) {\n  // Dein Code hier\n}\n',
      solution:
        '// 1) Kahn-Algorithmus: O(V + E)\nfunction topoSort(n, deps) {\n  const adj = Array.from({ length: n }, () => []);\n  const indeg = Array(n).fill(0);\n  for (const [u, v] of deps) { adj[u].push(v); indeg[v]++; }\n  const q = [];\n  for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);\n  const out = [];\n  for (let h = 0; h < q.length; h++) {\n    const u = q[h];\n    out.push(u);\n    for (const v of adj[u]) if (--indeg[v] === 0) q.push(v);\n  }\n  return out.length === n ? out : [];\n}\n\n// 2) Dijkstra: Adjazenzliste O(V+E) Speicher (statt O(V²) Matrix bei dünnem Straßennetz).\n//    Bei negativen Kantengewichten (z. B. Rekuperation) wäre Bellman-Ford in O(V·E) nötig!\nfunction shortestRoute(n, edges, start, target) {\n  const adj = Array.from({ length: n }, () => []);\n  for (const [u, v, w] of edges) adj[u].push([v, w]);\n  const dist = Array(n).fill(Infinity), used = Array(n).fill(false);\n  dist[start] = 0;\n  for (let s = 0; s < n; s++) {\n    let u = -1;\n    for (let i = 0; i < n; i++) if (!used[i] && (u === -1 || dist[i] < dist[u])) u = i;\n    if (u === -1 || dist[u] === Infinity) break;\n    used[u] = true;\n    if (u === target) return dist[u];\n    for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;\n  }\n  return dist[target] === Infinity ? -1 : dist[target];\n}\n\n// 3) Kruskal + Union-Find (Path Compression & Union by Rank): O(E log E)\nfunction backboneCost(n, edges) {\n  if (n <= 1) return 0;\n  const parent = Array.from({ length: n }, (_, i) => i), rank = Array(n).fill(0);\n  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));\n  let total = 0, used = 0;\n  for (const [u, v, w] of [...edges].sort((a, b) => a[2] - b[2])) {\n    const ra = find(u), rb = find(v);\n    if (ra === rb) continue;\n    if (rank[ra] < rank[rb]) parent[ra] = rb;\n    else if (rank[ra] > rank[rb]) parent[rb] = ra;\n    else { parent[rb] = ra; rank[ra]++; }\n    total += w; used++;\n    if (used === n - 1) return total;\n  }\n  return -1;\n}',
    },
  };

  /* ============================================================================
     STUFE 5: DYNAMISCHE PROGRAMMIERUNG, GREEDY & BACKTRACKING
     ============================================================================ */

  const s5: Stage = {
    id: 'salg-st5',
    name: 'Stufe 5: Dynamische Programmierung, Greedy & Backtracking',
    goal: 'Exponentielle Rekursionen durch Dynamische Programmierung (Memoization & Tabulierung) drastisch beschleunigen, 2D-DP-Klassiker (0/1-Knapsack, LCS, Levenshtein) formulieren, Greedy-Korrektheit über Gegenbeispiele und Exchange-Argumente beurteilen sowie Backtracking und Branch-and-Bound mit frühem Pruning einsetzen.',
    sheet: `# Algorithmen & Datenstrukturen Stufe 5 – Spickzettel

- **Dynamische Programmierung (DP) — Die 2 Pflichtkriterien:**
  1. **Optimale Teilstruktur:** Die optimale Lösung des Gesamtproblems lässt sich aus optimalen Lösungen kleinerer Teilprobleme zusammensetzen.
  2. **Überlappende Teilprobleme:** Dieselben Teilprobleme werden rekursiv immer wieder berechnet (z. B. \`fib(3)\`) → **Caching statt Neuberechnung** senkt $O(2^n)$ oft auf $O(n)$ oder $O(n \\cdot W)$!
- **Top-Down (Memoization) vs. Bottom-Up (Tabulierung):**
  - **Memoization:** Rekursion + Cache (\`Map\` / Array); berechnet nur erreichbare Zustände, benötigt aber Call-Stack.
  - **Tabulierung:** Iterative Schleife vom Basisfall bis zum Ziel; kein Stack-Overflow-Risiko und erlaubt oft **Space Optimization** (z. B. nur letzte Zeile oder 2 Variablen in $O(1)$!).
- **DP-Klassiker auf einen Blick:**
  - **Münzwechsel (\`minCoins\`):** \`dp[a] = Math.min(dp[a], dp[a - c] + 1)\` → $O(\\text{amount} \\cdot |\\text{coins}|)$.
  - **0/1-Rucksack (Knapsack):** \`dp[i][w] = max(dp[i-1][w], val[i] + dp[i-1][w - wt[i]])\` → $O(n \\cdot W)$ (*pseudopolynomial*!). In 1D muss \`w\` **rückwärts** von \`W\` bis \`wt[i]\` laufen, damit jedes Objekt höchstens **einmal** genutzt wird!
  - **LCS (Längste gemeinsame Teilfolge):** Bei \`a[i-1] === b[j-1]\` gilt \`dp[i-1][j-1] + 1\`, sonst \`max(dp[i-1][j], dp[i][j-1])\` → $O(m \\cdot n)$.
  - **Levenshtein-Distanz (Edit-Distanz):** Minimalzahl aus Einfügen, Löschen und Ersetzen → $O(m \\cdot n)$.
- **Greedy-Algorithmen & Beweistechnik:**
  - Trifft in jedem Schritt die lokal beste Wahl **ohne Rücknahme**. Schnell ($O(n \\log n)$), aber nur korrekt, wenn **Greedy-Choice-Property** gilt (beweisbar per **Exchange Argument** / „Stays Ahead“).
  - **Optimal mit Greedy:** Intervallplanung (nach **frühestem Ende** sortieren!), Huffman-Codierung (Min-Heap), MST (Kruskal/Prim), Dijkstra ($w \\ge 0$), fraktionaler Rucksack.
  - **Greedy versagt bei:** 0/1-Rucksack, beliebigem Münzwechsel (z. B. Münzen \`[1, 3, 4]\` für Betrag \`6\`: Greedy \`4+1+1 = 3\`, Optimal \`3+3 = 2\`!).
- **Backtracking & Branch-and-Bound:**
  - **Backtracking-Schablone:** \`choose → explore (DFS) → unchoose\` (Zustand exakt zurückrollen!).
  - **Pruning (frühes Abschneiden):** Ungültige Äste sofort abbrechen (z. B. Spalten- & Diagonalen-Sets \`row - col\`, \`row + col\` bei N-Damen in $O(1)$).
  - **Branch-and-Bound:** Für Optimierungsprobleme — eine optimistische Schranke (**Bound**) kappt ganze Teilbäume, die das bisher beste Ergebnis nicht mehr übertreffen können.`,
    lessons: [
      /* ---------- Lektion 17 ---------- */
      {
        id: 'salg-l17',
        title: 'Dynamische Programmierung I — Überlappende Teilprobleme, Memoization & Tabulierung',
        goal: 'Überlappende Teilprobleme erkennen, Top-Down-Memoization gegen Bottom-Up-Tabulierung abwägen und 1D-DP-Probleme (Fibonacci, Treppensteigen, Münzwechsel) sicher implementieren.',
        set: makeSet('salg-l17-set', now, {
          kind: 'java',
          topic: 'Dynamische Programmierung I: Memoization & Tabulierung',
          intro: 'Dynamische Programmierung klingt einschüchternd — dabei steckt dahinter ein wunderbar klarer Trick: **„Vergiss nie ein Zwischenergebnis, das du mühsam ausgerechnet hast!“** Genau das schrumpft Jahrhunderte Rechenzeit auf Millisekunden.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Kassenautomat & Rekursions-Turbo vor dem Black Friday',
            role: 'Algorithm-Engineer',
            setting: 'Euer Ticket-Automat soll mit Sondermünzen `[1, 3, 4]` möglichst wenig Rückgeldmünzen ausgeben. Ein naiver Rekursions-Code friert ab Betrag `40` ein, und die schnelle Greedy-Notlösung gibt bei `6` Cent fälschlich 3 statt 2 Münzen heraus!',
            goal: 'Mit 1D-Dynamischer Programmierung sowohl blitzschnell als auch 100 % optimal rechnen.',
          },
          glossary: [
            { term: 'Überlappende Teilprobleme', def: 'Eigenschaft eines Problems, bei der ein naiver rekursiver Baum dieselben Teilaufgaben exponentiell oft neu berechnet.' },
            { term: 'Optimale Teilstruktur', def: 'Eine optimale Lösung des großen Problems setzt sich direkt aus optimalen Lösungen kleinerer Teilprobleme zusammen.' },
            { term: 'Memoization (Top-Down)', def: 'Rekursive Lösung mit Cache (Map/Array): Vor jeder Berechnung wird geprüft, ob das Ergebnis für diesen Zustand schon vorliegt.' },
            { term: 'Tabulierung (Bottom-Up)', def: 'Iterative Lösung, die eine DP-Tabelle ausgehend von den Basisfällen systematisch bis zum Zielzustand füllt.' },
          ],
          hook: {
            title: 'Erst tippen: Wie oft berechnet naives `fib(40)` allein `fib(5)` neu?',
            text: 'Bei der naiven Rekursion `fib(n) = fib(n - 1) + fib(n - 2)` wächst die Anzahl der Aufrufe exponentiell wie $O(2^n)$ (genauer $O(\\varphi^n)$). Wie viele **verschiedene** Teilprobleme `fib(0)` bis `fib(40)` gibt es in Wahrheit überhaupt?',
            analogy: 'Das ist, als würdest du für eine Einkaufsliste zehn Millionen Mal denselben Taschenrechner-Tipp `3 + 5` eintippen, statt dir einfach einmal `8` auf einen Zettel zu schreiben!',
            check: {
              type: 'choice',
              q: 'Wie viele eindeutige Teilprobleme `fib(k)` existieren für `n = 40` tatsächlich?',
              options: [
                'Nur 41 Stück (`fib(0)` bis `fib(40)`)!',
                'Über 100 Millionen verschiedene Teilprobleme',
                'Genau $40^2 = 1.600$ Teilprobleme',
              ],
              correct: 0,
              why: 'Es gibt nur `n + 1 = 41` verschiedene Argumente! Merkt man sich jedes Ergebnis einmal, stürzt die Laufzeit von über 300 Millionen Aufrufen ($O(2^n)$) auf **41 Schritte ($O(n)$)** ab!',
            },
          },
          bites: [
            {
              title: 'Die 2 Gesetze der Dynamischen Programmierung',
              text: 'Nicht jedes rekursive Problem profitiert von DP! **Merge Sort** zerlegt z. B. ein Array in linke und rechte Hälfte — beide Hälften sind völlig *verschieden* (keine Überlappung, also *Divide & Conquer*). **Dynamische Programmierung** zündet erst, wenn **zwei Bedingungen** zusammenkommen: **(1) Optimale Teilstruktur** (die beste Lösung für `n` baut auf besten Lösungen für `< n` auf, z. B. beim Treppensteigen mit 1 oder 2 Stufen: `ways(n) = ways(n-1) + ways(n-2)`) und **(2) Überlappende Teilprobleme** (derselbe Zustand taucht auf vielen Zweigen wieder auf). Merke: DP = „intelligente Vollsuche mit Gedächtnis“!',
              analogy: 'Divide & Conquer zerteilt eine Pizza in getrennte Stücke; DP erkennt, dass du auf einer Wanderkarte 50 verschiedene Pfade über dieselbe Bergstation führst — du berechnest den Weg ab der Bergstation genau einmal!',
              takeaway: 'DP greift bei **optimaler Teilstruktur + überlappenden Teilproblemen** und verwandelt exponentielle Mehrfacharbeit in polynomielle Laufzeit.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Warum verwendet **Merge Sort** *keine* Dynamische Programmierung, obwohl es rekursiv ist?',
                options: [
                  'Weil die linken und rechten Teil-Arrays disjunkt sind — es gibt keine überlappenden Teilprobleme',
                  'Weil Merge Sort keine Basisfälle hat',
                  'Weil Merge Sort nicht korrekt ist',
                ],
                correct: 0,
                why: 'Ohne überlappende Teilprobleme bringt ein Cache nichts — das unterscheidet klassisches Divide & Conquer sauber von DP!',
              },
            },
            {
              title: 'Top-Down (Memoization) vs. Bottom-Up (Tabulierung) & Space Optimization',
              text: 'Jedes DP-Problem lässt sich auf zwei Arten programmieren: **(1) Top-Down (Memoization):** Du schreibst die natürliche Rekursion und fügst einen Cache `memo[n]` hinzu. Vorteil: extrem intuitiv und berechnet *nur* wirklich erreichte Zustände! Nachteil: Rekursions-Overhead und Call-Stack-Limit. **(2) Bottom-Up (Tabulierung):** Du füllst ein Array `dp[0..n]` iterativ per `for`-Schleife vom Basisfall aufwärts. Vorteil: kein Stack-Overflow, bessere CPU-Cache-Lokalität — und oft **Space Optimization**! Braucht `dp[i]` nur `dp[i-1]` und `dp[i-2]` (wie bei Fibonacci oder Treppensteigen `climbStairs(n)`), reichen zwei Variablen `prev2, prev1` → Speicher schrumpft von **$O(n)$ auf $O(1)$**!',
              analogy: 'Memoization füllt ein Kreuzworträtsel gezielt ab der gesuchten Frage rückwärts; Tabulierung füllt die Tabelle sauber Zeile für Zeile von links nach rechts.',
              takeaway: 'Top-Down = Rekursion + Cache (nur nötige Zustände); Bottom-Up = Schleife + Tabelle (kein Stack-Risiko, oft $O(1)$-Speicheroptimierung!).',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Für `climbStairs(n)` (Anzahl Wege auf Stufe `n` mit 1 oder 2 Schritten) lässt sich der Zusatzspeicher bei Bottom-Up-DP von $O(n)$ auf $O(1)$ reduzieren.',
                answer: true,
                why: 'Genau! Da `dp[i] = dp[i - 1] + dp[i - 2]` immer nur die letzten beiden Werte benötigt, genügen zwei skalare Variablen in $O(1)$ Speicher!',
              },
            },
            {
              title: 'Das 4-Schritte-DP-Rezept am Klassiker Münzwechsel (`minCoins`)',
              text: 'So knackst du fast jede DP-Aufgabe systematisch: **(1) Zustand definieren:** `dp[a]` = minimale Anzahl Münzen für exakt den Betrag `a`. **(2) Basisfall:** `dp[0] = 0` (für 0 Cent braucht man 0 Münzen), alle anderen `dp[1..amount] = Infinity` (noch unmöglich). **(3) Übergang (Recurrence):** Probiere für jeden Betrag `a` jede passende Münze `c <= a`: `dp[a] = Math.min(dp[a], dp[a - c] + 1)`. **(4) Reihenfolge & Ergebnis:** `a` läuft von `1` bis `amount` (denn `a - c < a` ist schon fertig!); ist `dp[amount]` am Ende noch `Infinity`, gibt es keine Lösung (`-1`). Laufzeit: **$O(\\text{amount} \\cdot |\\text{coins}|)$**!',
              analogy: 'Um den kürzesten Weg zu 6 Cent zu finden, schaust du einfach nach, welche bereits optimal gelösten Vor-Beträge (`5`, `3` oder `2` Cent) eine einzige Münze entfernt liegen, und nimmst das Minimum + 1!',
              takeaway: 'DP-Rezept: (1) Zustand `dp[a]`, (2) Basisfall `dp[0]`, (3) Übergangsformel über kleinere Zustände, (4) Schleifenrichtung!',
              pitfall: 'Bei `minCoins` niemals mit `0` initialisieren! Wer `dp` mit `0` statt `Infinity` füllt, bekommt bei `Math.min(0, ...)` immer fälschlich `0` heraus.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'In `minCoins(coins, amount)` wird `dp[0]` auf `0` und alle übrigen Einträge `dp[1..amount]` zu Beginn auf {{1}} gesetzt, damit `Math.min` funktioniert.',
                answer: ['Infinity'],
                options: ['Infinity', '0', '-1', '1'],
                why: '`Infinity` (oder `amount + 1`) dient als neutrales Element für `Math.min` und markiert unerreichbare Beträge eindeutig!',
              },
            },
          ],
          figures: [
            {
              caption: 'Top-Down (Memoization) vs. Bottom-Up (Tabulierung) im direkten Architektur-Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Memoization vs. Tabulierung',
                columns: [
                  {
                    title: 'Top-Down (Memoization)',
                    items: [
                      'Rekursion + Cache (Map / Array)',
                      'Startet beim Zielproblem n',
                      'Berechnet nur erreichbare Zustände',
                      'Verbraucht Call-Stack (Stack-Limit!)',
                      'Oft schneller hinzuschreiben',
                    ],
                  },
                  {
                    title: 'Bottom-Up (Tabulierung)',
                    items: [
                      'Iterative Schleifen + DP-Array',
                      'Startet bei Basisfällen (0, 1, …)',
                      'Füllt alle Zustände systematisch',
                      'Kein Stack-Overflow, Cache-freundlich',
                      'Ermöglicht Space Optimization (O(1))',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Bottom-Up-Tabelle für `minCoins([1, 3, 4], 6)`: Greedy nimmt 4+1+1 (3), DP findet 3+3 (2)!',
              diagram: {
                type: 'table',
                title: 'DP-Tabelle für Münzen [1, 3, 4] bis Betrag 6',
                headers: ['Betrag a', '0', '1', '2', '3', '4', '5', '6'],
                rows: [
                  ['minCoins dp[a]', '0', '1', '2', '1', '1', '2', '2'],
                  ['Beste Wahl', '—', '1', '1+1', '3', '4', '4+1', '3+3'],
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne mit Bottom-Up-DP die minimale Münzanzahl `minCoins([1, 3, 4], 6)` und zeige Schritt für Schritt, wie `dp[6] = 2` entsteht.',
            steps: [
              'Initialisiere `dp = [0, ∞, ∞, ∞, ∞, ∞, ∞]`.',
              'Für `a = 1`: nur Münze `1` passt → `dp[1] = dp[0] + 1 = 1`. Für `a = 2`: nur Münze `1` passt → `dp[2] = dp[1] + 1 = 2`.',
              'Für `a = 3`: Münze `1` gäbe `dp[2]+1 = 3`, Münze `3` gibt `dp[0]+1 = 1` → `dp[3] = 1`.',
              'Für `a = 4`: Münze `4` gibt `dp[0]+1 = 1` → `dp[4] = 1`. Für `a = 5`: `min(dp[4]+1, dp[2]+1, dp[1]+1) = min(2, 3, 2) = 2`.',
              'Für `a = 6`: Münze `1` → `dp[5]+1 = 3`; Münze `3` → `dp[3]+1 = 2`; Münze `4` → `dp[2]+1 = 3`. Minimum ist **`dp[6] = 2`** (`3 + 3`)!',
            ],
            answer: '`dp[6] = 2` (zwei 3er-Münzen). Greedy hätte bei `6` zuerst `4` gewählt und dann `1 + 1` → 3 Münzen (suboptimal)!',
            checkpoint: {
              afterStep: 4,
              question: 'Welcher Vor-Zustand liefert bei `a = 6` die entscheidende Verbesserung auf `2` Münzen?',
              options: [
                '`dp[6 - 3] + 1 = dp[3] + 1 = 1 + 1 = 2` (Münze `3`)',
                '`dp[6 - 4] + 1 = dp[2] + 1 = 2 + 1 = 3` (Münze `4`)',
                '`dp[6 - 1] + 1 = dp[5] + 1 = 2 + 1 = 3` (Münze `1`)',
              ],
              correct: 0,
              explain: 'Erst der Vergleich *aller* zulässigen Münzen entdeckt, dass die kleinere Münze `3` über den optimalen Teilzustand `dp[3] = 1` gewinnt!',
            },
            whatIf: {
              question: 'Was ändert sich an der Zeit- und Speicherkomplexität für Betrag `A` und `k` Münzarten?',
              answer: 'Die äußere Schleife läuft `A`-mal, die innere `k`-mal → Zeit **$O(A \\cdot k)$** und Speicher **$O(A)$** für das Array `dp[0..A]`!',
            },
          },
          labs: [
            {
              type: 'function',
              expr: 'a*2^x',
              params: { a: 1 },
              min: 1,
              max: 14,
              ask: 'Beobachte im Funktionslabor die Explosion von $2^x$ bei naiver Rekursion: Wie steil wächst die Kurve schon zwischen `x = 8` und `x = 14`, während DP linear bei `x` bleibt?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Du steigst eine Treppe mit `n = 6` Stufen hinauf und darfst pro Schritt entweder **1** oder **2** Stufen nehmen (`dp[0] = 1`, `dp[1] = 1`, `dp[i] = dp[i-1] + dp[i-2]`). Wie viele verschiedene Wege gibt es auf Stufe `6`?',
              answer: { type: 'number', value: '13', tolerance: 0 },
              hints: ['Berechne schrittweise `dp[2] = 2`, `dp[3] = 3`, `dp[4] = 5`, `dp[5] = 8`, `dp[6] = ...`.'],
              steps: ['`dp = [1, 1, 2, 3, 5, 8, 13]` → genau **13** verschiedene Wege!'],
            },
            {
              type: 'trace',
              afterBite: 2,
              level: 1,
              prompt: 'Verfolge Bottom-Up-DP für `minCoins([1, 3, 4], 6)` und sage die Zwischenwerte im `dp`-Array voraus.',
              lang: 'javascript',
              code: `const coins = [1, 3, 4];
const dp = [0, 99, 99, 99, 99, 99, 99];
for (let a = 1; a <= 6; a++) {
  for (const c of coins) {
    if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
  }
}
const ans = dp[6];`,
              steps: [
                { line: 2, vars: { a: 0, 'dp[0]': 0 }, note: 'Basisfall dp[0] = 0, Rest = 99 (∞).' },
                { line: 5, vars: { a: 1, 'dp[1]': 1 }, note: 'a=1: nur c=1 passt → dp[1] = 1.' },
                { line: 5, vars: { a: 2, 'dp[2]': 2 }, note: 'a=2: nur c=1 passt → dp[2] = 2.' },
                { line: 5, vars: { a: 3, 'dp[3]': 1 }, note: 'a=3: c=3 schlägt c=1 → dp[3] = 1.' },
                { line: 5, vars: { a: 4, 'dp[4]': 1 }, note: 'a=4: c=4 liefert dp[0]+1 = 1.' },
                { line: 5, vars: { a: 5, 'dp[5]': 2 }, note: 'a=5: min(dp[4]+1, dp[2]+1, dp[1]+1) = 2.' },
                { line: 8, vars: { a: 6, 'dp[6]': 2, ans: 2 }, output: '2', note: 'a=6: c=3 gibt dp[3]+1 = 2 → ans = 2!' },
              ],
              checkpoints: [
                { stepIndex: 3, ask: 'varValue', varName: 'dp[3]', expected: '1', options: ['1', '2', '3'] },
                { stepIndex: 6, ask: 'varValue', varName: 'ans', expected: '2', options: ['2', '3', '4'] },
              ],
              hints: ['Bei `a = 3` passt die Münze `3` direkt (`dp[0] + 1 = 1`), und bei `a = 6` nutzt `c = 3` genau dieses `dp[3] = 1`!'],
              explain: 'Jeder Tabelleneintrag `dp[a]` stützt sich ausschließlich auf schon berechnete, kleinere Einträge `dp[a - c]`.',
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 2,
              prompt: 'Fülle die Schlüsselbegriffe zur Dynamischen Programmierung ein.',
              text: 'Dynamische Programmierung lohnt sich genau dann, wenn ein Problem sowohl optimale {{1}} als auch {{2}} Teilprobleme besitzt. Rekursives Cachen von oben nach unten nennt man {{3}}, während das iterative Füllen eines Arrays von unten nach oben {{4}} heißt.',
              gaps: [['Teilstruktur'], ['überlappende', 'ueberlappende'], ['Memoization'], ['Tabulierung']],
              distractors: ['Backtracking', 'Partitionierung', 'Hashing'],
              hints: ['Denk an die beiden Kriterien aus Bite 1 und die beiden Implementierungsstile aus Bite 2.'],
              explain: 'Optimale Teilstruktur + überlappende Teilprobleme sind das Erkennungsmerkmal von DP; Memoization (Top-Down) und Tabulierung (Bottom-Up) sind ihre beiden Formen.',
            },
            {
              type: 'breakCode',
              afterBite: 2,
              level: 2,
              prompt: 'Bug-Jäger: Diese „schlaue“ Münzwechsel-Funktion arbeitet gierig (Greedy) für das Münzsystem `[1, 3, 4]` — sie nimmt immer die größte noch passende Münze! Finde einen ganzzahligen Betrag `amount`, für den sie **zu viele** Münzen zurückgibt!',
              lang: 'javascript',
              buggyCode: `function minCoins134(amount) {
  const coins = [4, 3, 1];
  let rem = amount, count = 0;
  for (const c of coins) {
    while (rem >= c) { rem -= c; count++; }
  }
  return count;
}`,
              solutionCode: `function minCoins134(amount) {
  const coins = [1, 3, 4];
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }
  }
  return dp[amount];
}`,
              callTemplate: 'minCoins134({{input}})',
              inputHint: 'Eine kleine ganze Zahl, z. B. 6',
              exampleInput: '6',
              hints: ['Welcher kleine Betrag lässt sich mit zwei 3er-Münzen bilden, aber Greedy greift zuerst zur 4?'],
              explain: 'Bei `amount = 6` wählt Greedy `4 + 1 + 1` (3 Münzen), während DP die optimale Zerlegung `3 + 3` (2 Münzen) findet!',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Minimaler Münzwechsel mit Bottom-Up-DP',
              task: 'Implementiere `minCoins(coins, amount)`: Gegeben ist ein Array positiver Münzwerte `coins` (unbegrenzter Vorrat) und ein Zielbetrag `amount >= 0`. Gib die **minimale Anzahl Münzen** zurück — oder `-1`, falls der Betrag nicht exakt darstellbar ist.',
              starter: 'function minCoins(coins, amount) {\n  // Initialisiere dp[0..amount] mit Infinity, dp[0] = 0, und fülle die Tabelle iterativ\n  return -1;\n}\n',
              tests: [
                { call: 'minCoins([1, 3, 4], 6)', expected: '2' },
                { call: 'minCoins([1, 2, 5], 11)', expected: '3' },
                { call: 'minCoins([2], 3)', expected: '-1' },
                { call: 'minCoins([1, 5, 10], 0)', expected: '0' },
              ],
              hints: [
                'Lege `const dp = Array(amount + 1).fill(Infinity); dp[0] = 0;` an.',
                'Für `a = 1..amount` und jede Münze `c` mit `c <= a`: `dp[a] = Math.min(dp[a], dp[a - c] + 1)`. Am Ende `dp[amount] === Infinity ? -1 : dp[amount]`.',
              ],
              solution: 'function minCoins(coins, amount) {\n  const dp = Array(amount + 1).fill(Infinity);\n  dp[0] = 0;\n  for (let a = 1; a <= amount; a++) {\n    for (const c of coins) {\n      if (c <= a && dp[a - c] + 1 < dp[a]) {\n        dp[a] = dp[a - c] + 1;\n      }\n    }\n  }\n  return dp[amount] === Infinity ? -1 : dp[amount];\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 18 ---------- */
      {
        id: 'salg-l18',
        title: 'Dynamische Programmierung II — 0/1-Rucksack (Knapsack), LCS & Edit-Distanz (Levenshtein)',
        goal: 'Zweidimensionale DP-Zustände sicher aufstellen, den 0/1-Rucksack inkl. 1D-Rückwärtsschleife meistern sowie LCS (Diff) und Levenshtein-Edit-Distanz anwenden.',
        set: makeSet('salg-l18-set', now, {
          kind: 'java',
          topic: '2D-DP: 0/1-Knapsack, LCS & Levenshtein-Distanz',
          intro: 'Wie berechnet `git diff` deine Code-Änderungen? Wie korrigiert dein Smartphone Tippfehler? Und wie packt ein Cloud-Scheduler Container optimal auf einen Server? Alle drei beruhen auf den großen 2D-Klassikern der Dynamischen Programmierung!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Cloud-Container-Packer & Text-Diff-Engine entwickeln',
            role: 'Core-Systems-Engineer',
            setting: 'Euer Deploy-Tool soll (a) aus einer Liste von Jobs mit RAM-Bedarf und Priorität die wertvollste Kombination in einen Server mit begrenztem RAM packen (0/1-Knapsack) und (b) Konfigurations-Texte per LCS/Levenshtein vergleichen.',
            goal: 'Die 2D-Zustandsübergänge der drei wichtigsten DP-Klassiker durchschauen und den 0/1-Rucksack fehlerfrei implementieren.',
          },
          glossary: [
            { term: '0/1-Rucksack (Knapsack)', def: 'Jedes Objekt darf höchstens einmal gewählt (1) oder weggelassen (0) werden, um den Gesamtwert bei begrenzter Kapazität W zu maximieren.' },
            { term: 'Pseudopolynomial', def: 'Laufzeit wie O(n · W) ist polynomiell im Zahlenwert W, aber exponentiell in der Bit-Länge von W — daher ist 0/1-Knapsack NP-schwer!' },
            { term: 'LCS (Longest Common Subsequence)', def: 'Längste gemeinsame Teilfolge zweier Sequenzen (Reihenfolge bleibt erhalten, Zeichen müssen nicht direkt nebeneinander stehen).' },
            { term: 'Levenshtein-Distanz', def: 'Minimale Anzahl an Einzelzeichen-Operationen (Einfügen, Löschen, Ersetzen), um String A in String B umzuwandeln.' },
          ],
          hook: {
            title: 'Erst tippen: Reicht beim 0/1-Rucksack der höchste „Wert pro Kilogramm“?',
            text: 'Dein Rucksack fasst genau **10 kg**. Zur Auswahl stehen 3 unteilbare Gegenstände: **A** (`6 kg`, Wert `60` → 10 €/kg), **B** (`5 kg`, Wert `45` → 9 €/kg) und **C** (`5 kg`, Wert `45` → 9 €/kg). Greedy nimmt zuerst **A** (`10 €/kg`) — danach passt nichts mehr rein (Gesamtwert `60`). Geht es besser?',
            analogy: 'Beim Einpacken eines Koffers blockiert ein sperriger, scheinbar wertvoller Gegenstand manchmal genau den Platz, in den zwei perfekt passende Stücke gemeinsam gepasst hätten!',
            check: {
              type: 'choice',
              q: 'Welcher Gesamtwert ist im 10-kg-Rucksack tatsächlich maximal erreichbar?',
              options: [
                '`60` (nur A)',
                '`90` (B + C zusammen: 5 + 5 = 10 kg!)',
                '`105` (A + B)',
              ],
              correct: 1,
              why: 'Weil Objekte im **0/1-Rucksack** nicht zersägt werden dürfen, versagt die Greedy-Dichte! Nur DP prüft systematisch „nehmen vs. weglassen“ und findet `B + C = 90`!',
            },
          },
          bites: [
            {
              title: '0/1-Rucksack (Knapsack): „Nehmen vs. Weglassen“ & der 1D-Rückwärtstrick',
              text: 'Beim **0/1-Rucksack** definierst du den 2D-Zustand `dp[i][w]` = maximaler Wert mit den ersten `i` Gegenständen bei Restkapazität `w`. Für Gegenstand `i` (Gewicht `wt`, Wert `val`) gibt es genau **zwei Entscheidungen**: **(a) Weglassen:** `dp[i-1][w]`. **(b) Einpacken** (falls `wt <= w`): `val + dp[i-1][w - wt]`. Du nimmst einfach das `Math.max(...)`! Laufzeit: **$O(n \\cdot W)$**, Speicher in 2D: $O(n \\cdot W)$. Geniale Speicheroptimierung auf **$O(W)$** mit einem 1D-Array `dp[0..W]`: Lass `w` **rückwärts von `W` runter bis `wt`** laufen! Warum rückwärts? Weil `dp[w - wt]` dann noch garantiert aus der *vorherigen* Zeile `i - 1` stammt (jedes Objekt max. 1-mal!). Vorwärts würde dasselbe Objekt mehrfach einpacken (*Unbounded Knapsack*)!',
              analogy: 'Rückwärts über das Array zu laufen verhindert, dass du gerade erst eingepackte Goldbarren im selben Zug noch ein zweites Mal in den Rucksack kopierst!',
              takeaway: '0/1-Knapsack: `dp[i][w] = max(dp[i-1][w], val + dp[i-1][w-wt])` in $O(n \\cdot W)$ — im 1D-Array immer **rückwärts** über `w` iterieren!',
              pitfall: 'Achtung in Prüfungen: $O(n \\cdot W)$ sieht polynomiell aus, ist aber nur **pseudopolynomial**, weil $W$ als Zahl (nicht Bit-Länge $\\log_2 W$) eingeht! Für $W = 10^{12}$ ist die DP-Tabelle unbezahlbar groß.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was passiert beim 1D-Rucksack-Code `for (let w = wt; w <= cap; w++) dp[w] = Math.max(dp[w], dp[w - wt] + val);`, wenn `w` **aufsteigend** läuft?',
                options: [
                  'Dasselbe Objekt kann mehrfach verwendet werden (Unbounded Knapsack statt 0/1-Knapsack!)',
                  'Der Code wirft einen Syntaxfehler',
                  'Die Laufzeit verbessert sich auf $O(n)$',
                ],
                correct: 0,
                why: 'Bei aufsteigendem `w` enthält `dp[w - wt]` bereits das *aktualisierte* Ergebnis aus derselben Runde — das aktuelle Objekt wird also beliebig oft eingepackt!',
              },
            },
            {
              title: 'LCS (Längste gemeinsame Teilfolge): Das Herzstück von `git diff`',
              text: 'Gegeben zwei Strings `A` (Länge $m$) und `B` (Länge $n$), z. B. `"ABCBDAB"` und `"BDCAB"`: Gesucht ist die **längste gemeinsame Teilfolge** (*Subsequence* — die Zeichen müssen in gleicher Reihenfolge auftauchen, aber *nicht* direkt nebeneinander stehen, hier z. B. `"BCAB"`, Länge `4`). Der 2D-Zustand `dp[i][j]` speichert die LCS-Länge der Präfixe `A[0..i-1]` und `B[0..j-1]`: Stimmen die Endzeichen überein (`A[i-1] === B[j-1]`), verlängern wir diagonal: **`dp[i][j] = dp[i-1][j-1] + 1`**. Unterscheiden sie sich, nehmen wir das bessere der beiden gekürzten Präfixe: **`dp[i][j] = Math.max(dp[i-1][j], dp[i][j-1])`**! Laufzeit: **$O(m \\cdot n)$**.',
              analogy: 'Vergleiche zwei Versionen einer Datei Zeile für Zeile: Die Zeilen der LCS sind die unveränderten Zeilen — alles dazwischen zeigt `git diff` als rot (gelöscht) oder grün (hinzugefügt) an!',
              takeaway: 'LCS in $O(m \\cdot n)$: Match → `dp[i-1][j-1] + 1`; Mismatch → `max(dp[i-1][j], dp[i][j-1])`.',
              check: {
                type: 'gap',
                prompt: 'Wie lang ist die längste gemeinsame Teilfolge (LCS) von `"ACE"` und `"ABCDE"`? (Gemeinsam sind `A`, `C`, `E` → Länge {{1}}.)',
                answer: ['3'],
                options: ['2', '3', '4', '5'],
                why: 'Alle 3 Zeichen `A`, `C`, `E` erscheinen in genau dieser Reihenfolge in `"A-B-C-D-E"` (müssen nicht nebeneinander stehen!) → LCS-Länge `3`!',
              },
            },
            {
              title: 'Edit-Distanz (Levenshtein): Rechtschreibprüfung & Bioinformatik',
              text: 'Wie ähnlich sind `"KITTEN"` und `"SITTING"`? Die **Levenshtein-Distanz** zählt die minimale Anzahl aus **3 Operationen** — **Einfügen**, **Löschen** oder **Ersetzen** eines Zeichens — um String `A` in `B` umzuwandeln. Zustand `dp[i][j]` = minimale Kosten für `A[0..i-1] → B[0..j-1]`. Basisfälle: `dp[i][0] = i` (alle `i` Zeichen löschen) und `dp[0][j] = j` (alle `j` Zeichen einfügen). Übergang: Bei `A[i-1] === B[j-1]` kostet der Schritt **0** (`dp[i-1][j-1]`). Sonst **`1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])`** (Löschen, Einfügen, Ersetzen)! Laufzeit: **$O(m \\cdot n)$**.',
              analogy: 'Stell dir vor, du korrigierst ein falsch getipptes Wort Taste für Taste: Jeder Tastendruck (Backspace, neuer Buchstabe, Überschreiben) kostet 1 Punkt — Levenshtein findet den faulsten Korrekturweg!',
              takeaway: 'Levenshtein in $O(m \\cdot n)$: Gleichheit = `dp[i-1][j-1]`, sonst `1 + min(Löschen, Einfügen, Ersetzen)`.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Bei der Levenshtein-Distanz ist der Basisfall `dp[i][0] = i`, weil man `i` Löschungen braucht, um einen String der Länge `i` in den leeren String `""` umzuwandeln.',
                answer: true,
                why: 'Genau! Und spiegelbildlich gilt `dp[0][j] = j` (man muss `j` Zeichen einfügen, um aus `""` einen String der Länge `j` zu bauen).',
              },
            },
          ],
          figures: [
            {
              caption: '2D-DP-Tabelle für 0/1-Knapsack mit Objekten `(w=2, v=3)`, `(w=3, v=4)`, `(w=4, v=5)` und Kapazität `W = 5`.',
              diagram: {
                type: 'table',
                title: '0/1-Knapsack DP-Tabelle (Kapazität w = 0..5)',
                headers: ['Objekte \\ w', '0', '1', '2', '3', '4', '5'],
                rows: [
                  ['0 Objekte', '0', '0', '0', '0', '0', '0'],
                  ['+ (w=2, v=3)', '0', '0', '3', '3', '3', '3'],
                  ['+ (w=3, v=4)', '0', '0', '3', '4', '4', '7'],
                  ['+ (w=4, v=5)', '0', '0', '3', '4', '5', '7'],
                ],
              },
            },
            {
              caption: 'Die drei großen 2D-DP-Klassiker und ihre Zustandsübergänge im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: '0/1-Knapsack vs. LCS vs. Levenshtein',
                columns: [
                  {
                    title: '0/1-Knapsack',
                    items: [
                      'Zustand: dp[i][w] (Max-Wert)',
                      'Wahl: Weglassen vs. Einpacken',
                      'Laufzeit: O(n · W)',
                      '1D-Trick: w rückwärts!',
                    ],
                  },
                  {
                    title: 'LCS (Diff)',
                    items: [
                      'Zustand: dp[i][j] (Max-Länge)',
                      'Match: diag + 1',
                      'Sonst: max(oben, links)',
                      'Laufzeit: O(m · n)',
                    ],
                  },
                  {
                    title: 'Levenshtein',
                    items: [
                      'Zustand: dp[i][j] (Min-Kosten)',
                      'Match: diag + 0',
                      'Sonst: 1 + min(oben, links, diag)',
                      'Laufzeit: O(m · n)',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne den maximalen Wert im **0/1-Rucksack** mit Kapazität `W = 5` und den 3 Objekten: Objekt 1 `(wt=2, val=3)`, Objekt 2 `(wt=3, val=4)`, Objekt 3 `(wt=4, val=5)` — mittels speichereffizientem **1D-Array** `dp[0..5]`.',
            steps: [
              'Start mit leerem 1D-Array: `dp = [0, 0, 0, 0, 0, 0]` (Indizes `w = 0..5`).',
              'Objekt 1 `(wt=2, val=3)`, `w` rückwärts `5 → 2`: `dp[5]=3, dp[4]=3, dp[3]=3, dp[2]=3` → `dp = [0, 0, 3, 3, 3, 3]`.',
              'Objekt 2 `(wt=3, val=4)`, `w` rückwärts `5 → 3`: `dp[5] = max(3, dp[2]+4) = 7`; `dp[4] = max(3, dp[1]+4) = 4`; `dp[3] = max(3, dp[0]+4) = 4` → `dp = [0, 0, 3, 4, 4, 7]`.',
              'Objekt 3 `(wt=4, val=5)`, `w` rückwärts `5 → 4`: `dp[5] = max(7, dp[1]+5) = 7`; `dp[4] = max(4, dp[0]+5) = 5` → `dp = [0, 0, 3, 4, 5, 7]`.',
            ],
            answer: 'Maximaler Rucksackwert bei Kapazität `5`: **`dp[5] = 7`** (Objekt 1 + Objekt 2: Gewicht `2 + 3 = 5`, Wert `3 + 4 = 7`).',
            checkpoint: {
              afterStep: 2,
              question: 'Warum berechnen wir bei Objekt 2 zuerst `dp[5]` und erst danach `dp[3]`?',
              options: [
                'Damit `dp[5]` auf das *alte* `dp[2]` zugreift und Objekt 2 nicht versehentlich doppelt gezählt wird!',
                'Weil JavaScript-Arrays nur rückwärts gelesen werden können',
                'Um `dp[0]` zu löschen',
              ],
              correct: 0,
              explain: 'Bei einem größeren `W` (z. B. `W = 6` und `wt = 3`) würde eine Vorwärtsschleife erst `dp[3] = 4` setzen und dann bei `dp[6] = dp[3] + 4 = 8` Objekt 2 zweimal einpacken!',
            },
            whatIf: {
              question: 'Wie rekonstruiert man neben dem reinen Zahlenwert `7` auch die *konkrete Auswahl* der eingepackten Objekte?',
              answer: 'Mit der vollen 2D-Tabelle `dp[i][w]` läuft man von `(n, W)` rückwärts: Ist `dp[i][w] !== dp[i-1][w]`, wurde Objekt `i` eingepackt → notieren und `w -= wt[i]`, sonst einfach `i--`!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 2,
              level: 1,
              problem: 'Wie groß ist die **Levenshtein-Edit-Distanz** zwischen `"KITTEN"` und `"SITTING"` (minimale Anzahl an Einfügungen, Löschungen und Ersetzungen)?',
              answer: { type: 'number', value: '3', tolerance: 0 },
              hints: ['Vergleiche die beiden Wörter Zeichen für Zeichen: `K→S`, `E→I`, und am Ende `+G`!'],
              steps: ['1. `K` durch `S` ersetzen (`SITTEN`), 2. `E` durch `I` ersetzen (`SITTIN`), 3. `G` anhängen (`SITTING`) → genau **3** Operationen!'],
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 1,
              prompt: 'Diese 1D-Funktion soll den **0/1-Rucksack** lösen (jedes Objekt darf höchstens **1-mal** rein!), doch für `weights=[3], values=[5], cap=6` gibt sie fälschlich `10` statt `5` zurück. Finde den Bug!',
              steps: [
                'function knapsack01(weights, values, cap) {',
                '  const dp = Array(cap + 1).fill(0);',
                '  for (let i = 0; i < weights.length; i++) {',
                '    for (let w = weights[i]; w <= cap; w++) {',
                '      dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);',
                '    }',
                '  }',
                '  return dp[cap];',
              ],
              errorIndex: 3,
              fixes: [
                'Die innere Schleife muss **rückwärts** laufen (`for (let w = cap; w >= weights[i]; w--)`), sonst wird dasselbe Objekt mehrfach eingepackt!',
                'In Zeile 2 muss `dp` mit `Infinity` statt `0` initialisiert werden.',
                'In Zeile 5 muss `Math.min` statt `Math.max` stehen.',
              ],
              correctFix: 0,
              hints: ['Verfolge `w = 3` und dann `w = 6` in derselben Runde für `weights[0] = 3`!'],
              explain: 'In Zeile 4 liest `w = 6` den gerade frisch gesetzten Wert `dp[3] = 5` erneut und zählt Objekt `0` doppelt! Rückwärts (`cap → weights[i]`) löst das komplett.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jede Formel bzw. Anwendung dem passenden 2D-DP-Klassiker zu.',
              groups: ['0/1-Rucksack (Knapsack)', 'LCS (Teilfolge)', 'Levenshtein (Edit-Distanz)'],
              items: [
                { text: '`Math.max(dp[i-1][w], val[i] + dp[i-1][w - wt[i]])`', group: 0 },
                { text: 'Grundlage für `git diff` zum Erkennen unveränderter Codezeilen', group: 1 },
                { text: '`1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])` bei ungleichen Zeichen', group: 2 },
                { text: 'Rechtschreibkorrektur & „Meinten Sie …?“-Tippfehler-Ähnlichkeit', group: 2 },
                { text: 'Begrenztes Budget / Container-RAM maximal wertvoll auslasten (unteilbare Pakete)', group: 0 },
                { text: 'Match erhöht diagonal um +1; Mismatch übernimmt `max(oben, links)`', group: 1 },
              ],
              hints: ['Achte auf Max vs. Min und ob es um Kapazität `w` oder um zwei Zeichenketten `i, j` geht.'],
              explain: 'Alle drei nutzen dasselbe 2D-DP-Prinzip, unterscheiden sich aber klar in Zielgröße (Max-Wert, Max-Länge, Min-Edits) und Übergang.',
            },
            {
              type: 'estimate',
              afterBite: 1,
              level: 2,
              prompt: 'Zwei Quellcode-Dateien haben jeweils genau `200` Zeilen. Wie viele Tabellenzellen (`m · n`) füllt die klassische 2D-LCS-Tabelle ungefähr (ohne die Null-Randzeile/-spalte)?',
              min: 0,
              max: 100000,
              step: 2000,
              unit: 'Zellen',
              answer: 40000,
              tolerance: 4000,
              hints: ['Multipliziere $m \\cdot n = 200 \\cdot 200$.'],
              explain: '$200 \\cdot 200 = 40.000$ Zellen — in Bruchteilen einer Millisekunde berechenbar! (Mit 2 Zeilen Speicher sogar in nur $O(\\min(m, n))$ RAM.)',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: 0/1-Rucksack in O(n · W) Zeit & O(W) Speicher',
              task: 'Implementiere `knapsack01(weights, values, capacity)`: Gegeben sind gleich lange Arrays `weights` (Gewichte) und `values` (Werte) sowie die maximale `capacity`. Jedes Objekt darf höchstens **einmal** eingepackt werden. Gib den maximalen Gesamtwert zurück.',
              starter: 'function knapsack01(weights, values, capacity) {\n  // Nutze ein 1D-DP-Array der Länge capacity + 1 und iteriere w rückwärts!\n  return 0;\n}\n',
              tests: [
                { call: 'knapsack01([2, 3, 4], [3, 4, 5], 5)', expected: '7' },
                { call: 'knapsack01([1, 3, 4, 5], [1, 4, 5, 7], 7)', expected: '9' },
                { call: 'knapsack01([5, 6], [10, 12], 4)', expected: '0' },
                { call: 'knapsack01([6, 5, 5], [60, 45, 45], 10)', expected: '90' },
              ],
              hints: [
                'Lege `const dp = Array(capacity + 1).fill(0);` an.',
                'Für jedes Objekt `i`: `for (let w = capacity; w >= weights[i]; w--) dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);`.',
              ],
              solution: 'function knapsack01(weights, values, capacity) {\n  const dp = Array(capacity + 1).fill(0);\n  for (let i = 0; i < weights.length; i++) {\n    const wt = weights[i], val = values[i];\n    for (let w = capacity; w >= wt; w--) {\n      if (dp[w - wt] + val > dp[w]) dp[w] = dp[w - wt] + val;\n    }\n  }\n  return dp[capacity];\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 19 ---------- */
      {
        id: 'salg-l19',
        title: 'Greedy-Algorithmen & Korrektheitsbeweise — Intervallplanung, Huffman & Grenzen',
        goal: 'Die Greedy-Choice-Property per Exchange-Argument begründen, optimale Intervallplanung und Huffman-Codierung durchführen sowie sicher erkennen, wann Greedy versagt.',
        set: makeSet('salg-l19-set', now, {
          kind: 'java',
          topic: 'Greedy-Algorithmen, Huffman-Codierung & Korrektheitsbeweise',
          intro: 'Gierig sein ist im Alltag riskant — in der Informatik aber manchmal genial: Wenn ein **Greedy-Algorithmus** beweisbar optimal ist, schlägt er DP in Tempo und Einfachheit haushoch. Die Kunst ist zu beweisen, **wann** er hält, was er verspricht!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Konferenzraum-Planer & verlustfreie Kompression beweisen',
            role: 'Lead-Algorithmiker:in',
            setting: 'Drei Entwickler schlagen drei verschiedene Greedy-Regeln für die Raumbelegung vor: (1) frühester Start, (2) kürzeste Dauer, (3) frühestes Ende. Gleichzeitig sollt ihr Sensordaten mit Huffman-Codierung komprimieren.',
            goal: 'Falsche Greedy-Regeln durch knackige Gegenbeispiele widerlegen, die optimale Regel beweisen und Intervallplanung sauber coden.',
          },
          glossary: [
            { term: 'Greedy-Algorithmus', def: 'Trifft in jedem Schritt die lokal beste Entscheidung, ohne frühere Entscheidungen jemals rückgängig zu machen.' },
            { term: 'Exchange Argument', def: 'Standard-Beweistechnik für Greedy: Zeigt, dass man jede beliebige optimale Lösung schrittweise in die Greedy-Lösung umtauschen kann, ohne sie zu verschlechtern.' },
            { term: 'Huffman-Codierung', def: 'Verlustfreier präfixfreier Optimalcode: Häufige Zeichen erhalten kurze Bitfolgen, seltene längere — aufgebaut per Min-Heap in O(k log k).' },
            { term: 'Präfixfreier Code', def: 'Kein Codewort ist Anfang (Präfix) eines anderen Codeworts — dadurch ist jeder Bitstrom eindeutig ohne Trennzeichen decodierbar.' },
          ],
          hook: {
            title: 'Erst tippen: Welche Regel maximiert die Anzahl Termine in einem Raum?',
            text: 'Du hast einen Konferenzraum und dutzende Terminwünsche `[start, end]`. Du willst **möglichst viele** überschneidungsfreie Termine unterbringen. Welche Sortierregel ist *immer* optimal?',
            analogy: 'Je früher der Raum wieder frei wird, desto mehr Restzeit bleibt für alle nachfolgenden Termine übrig!',
            check: {
              type: 'choice',
              q: 'Nach welchem Kriterium musst du die Intervalle für garantiert maximale Termindichte sortieren?',
              options: [
                'Nach dem **frühesten Startzeitpunkt**',
                'Nach der **kürzesten Dauer**',
                'Nach dem **frühesten Endzeitpunkt**!',
              ],
              correct: 2,
              why: 'Frühester Start scheitert an einem ganztägigen Termin `[0, 24]`; kürzeste Dauer scheitert an einem kurzen Termin genau auf der Nahtstelle zweier längerer (`[0,5], [4,6], [5,10]`). Nur **frühestes Ende** ist beweisbar immer optimal!',
            },
          },
          bites: [
            {
              title: 'Wann ist Greedy erlaubt? Exchange Argument & Gegenbeispiele',
              text: 'Ein **Greedy-Algorithmus** ist verführerisch einfach, aber gefährlich: Ohne Beweis ist er bloß eine *Heuristik*! Um eine Greedy-Regel zu **widerlegen**, genügt ein einziges kleines **Gegenbeispiel** (wie `[0, 10], [1, 3], [4, 6]` gegen „frühester Start“). Um sie zu **beweisen**, nutzt man das **Exchange Argument (Austauschbeweis)**: Nimm eine beliebige optimale Lösung $O$ und zeige, dass man ihren ersten Schritt gefahrlos durch die Greedy-Wahl $g_1$ *austauschen* kann, ohne dass die Lösung schlechter oder ungültig wird! Wiederholt man das für jeden Schritt, ist die Greedy-Lösung garantiert genauso gut wie $O$.',
              analogy: 'Ein Gegenbeispiel ist wie ein einziger schwarzer Schwan, der „alle Schwäne sind weiß“ zerstört; das Exchange Argument zeigt dagegen mathematisch für alle Schwäne, warum dein Tausch niemals schadet.',
              takeaway: 'Eine Greedy-Idee braucht **immer** entweder ein **Gegenbeispiel** (widerlegt!) oder ein **Exchange Argument** (bewiesen optimal!).',
              check: {
                type: 'choice',
                q: 'Betrachte die drei Intervalle `[0, 5]`, `[4, 6]` (Dauer 2) und `[5, 10]`. Warum widerlegt dieses Beispiel die Greedy-Regel „kürzeste Dauer zuerst“?',
                options: [
                  '„Kürzeste Dauer“ wählt `[4, 6]` und blockiert beide anderen (Ergebnis: 1), obwohl `[0, 5]` und `[5, 10]` zusammen passen (Ergebnis: 2)!',
                  'Weil `[4, 6]` nicht sortierbar ist',
                  'Weil Dauer 2 immer unzulässig ist',
                ],
                correct: 0,
                why: 'Ein 3-Intervall-Gegenbeispiel genügt, um „kürzeste Dauer zuerst“ endgültig zu widerlegen!',
              },
            },
            {
              title: 'Intervallplanung (Activity Selection): Warum „frühestes Ende“ immer siegt',
              text: 'Der Beweis für **frühestes Ende** (Activity Selection) ist ein Paradebeispiel für das Exchange Argument: Sortiere alle Intervalle nach aufsteigendem `end` ($O(n \\log n)$) und wähle immer das nächste Intervall, dessen `start >= lastEnd` gilt ($O(n)$). Warum optimal? Sei $g_1$ das Intervall mit dem allerfrühesten Ende und $o_1$ das erste Intervall irgendeiner optimalen Lösung $O$. Da $g_1.\\text{end} \\le o_1.\\text{end}$, endet $g_1$ **mindestens genauso früh** wie $o_1$ — es kollidiert also garantiert nicht mit $o_2, o_3, \\dots$! Wir können $o_1$ durch $g_1$ ersetzen, behalten exakt gleich viele Termine und maximieren den freien Restzeitraum.',
              analogy: 'Wer den ersten Raum am frühesten wieder besenrein übergibt, lässt dem Nachfolger stets den größtmöglichen Spielraum!',
              takeaway: 'Intervallplanung = sortieren nach **aufsteigendem `end`** in $O(n \\log n)$, dann gierig jedes kompatible Intervall (`start >= lastEnd`) wählen!',
              check: {
                type: 'tf',
                statement: 'Die Gesamtlaufzeit der optimalen Intervallplanung wird durch das Sortieren nach Endzeitpunkt dominiert und beträgt $O(n \\log n)$.',
                answer: true,
                why: 'Genau! Sortieren dauert $O(n \\log n)$, der anschließende lineare Durchlauf zum Einsammeln kompatibler Intervalle nur $O(n)$ → gesamt $O(n \\log n)$.',
              },
            },
            {
              title: 'Huffman-Codierung & die harte Grenze zwischen Greedy und DP',
              text: 'Ein zweiter berühmter Greedy-Triumph ist die **Huffman-Codierung** (Basis in ZIP, DEFLATE, MP3, JPEG): Statt jedem Zeichen fest 8 Bits (ASCII) zu geben, bekommen **häufige Zeichen kurze Bitcodes** (z. B. `0` für `e`) und seltene Zeichen längere (z. B. `1101` für `q`). Der Algorithmus steckt alle Zeichen mit ihrer Häufigkeit in einen **Min-Heap**, zieht wiederholt die **zwei seltensten Knoten**, verschmilzt sie zu einem neuen Elternknoten (Summe der Häufigkeiten) und steckt diesen zurück — bis ein einziger **präfixfreier Codebaum** entsteht ($O(k \\log k)$)! Doch vergiss nie die Grenze: Sobald lokale Entscheidungen spätere Optionen strukturell zerschießen (wie **0/1-Rucksack** oder **Münzwechsel `[1,3,4]`**), scheitert Greedy — dort übernimmt **DP**!',
              analogy: 'Im Morse-Alphabet hat der häufigste Buchstabe `E` nur einen einzigen Punkt (`.`), während das seltene `Q` vier Signale (`--.-`) braucht — Huffman macht genau das mathematisch optimal!',
              takeaway: 'Huffman baut per Min-Heap von unten nach oben einen **präfixfreien** Optimalcode (alle Zeichen stehen nur in den **Blättern**!).',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Im Huffman-Codebaum stehen alle codierten Zeichen ausschließlich in den {{1}}, damit kein Codewort Präfix eines anderen sein kann.',
                answer: ['Blättern', 'Blaettern', 'Blattknoten'],
                options: ['Blättern', 'Wurzeln', 'inneren Knoten', 'Kanten'],
                why: 'Steht kein Zeichen auf dem Weg zu einem anderen Zeichen (also alle in den Blättern), ist der Code garantiert **präfixfrei** und ohne Trennzeichen decodierbar!',
              },
            },
          ],
          figures: [
            {
              caption: 'Huffman-Baum für Zeichenhäufigkeiten A:45, B:25, C:15, D:15 → A erhält nur 1 Bit (`0`), C & D je 3 Bits (`110`, `111`).',
              diagram: {
                type: 'hierarchy',
                title: 'Huffman-Codebaum (Links = 0, Rechts = 1)',
                root: 'Summe 100',
                children: [
                  { label: '0 → A (45) [Code: 0]' },
                  {
                    label: '1 → Summe 55',
                    children: ['0 → B (25) [10]', '1 → C(15)[110] / D(15)[111]'],
                  },
                ],
              },
            },
            {
              caption: 'Greedy vs. Dynamische Programmierung: Wann genügt die schnelle lokale Wahl, wann muss man alle Teilprobleme kombinieren?',
              diagram: {
                type: 'compare',
                title: 'Greedy vs. Dynamische Programmierung',
                columns: [
                  {
                    title: 'Greedy (lokal optimal)',
                    items: [
                      '1 Entscheidung pro Schritt, kein Zurück',
                      'Sehr schnell: oft O(n log n)',
                      'Braucht Greedy-Choice-Property',
                      'Top: Intervallplanung, Huffman, MST, Dijkstra',
                    ],
                  },
                  {
                    title: 'Dynamische Programmierung',
                    items: [
                      'Prüft alle Optionen & speichert Beste',
                      'Oft O(n·W) oder O(n²)',
                      'Braucht nur optimale Teilstruktur',
                      'Nötig für: 0/1-Knapsack, allg. Münzen, LCS',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne für die Häufigkeiten `A: 45`, `B: 25`, `C: 15`, `D: 15` (Summe 100 Zeichen) die **durchschnittliche Bitlänge pro Zeichen** mit Huffman-Codierung — und vergleiche mit fester 2-Bit-Codierung!',
            steps: [
              'Starte Min-Heap mit `[(C,15), (D,15), (B,25), (A,45)]`.',
              'Verschmelze die zwei kleinsten `(C,15)` und `(D,15)` zu neuem Knoten `(CD, 30)`. Heap: `[(B,25), (CD,30), (A,45)]`.',
              'Verschmelze `(B,25)` und `(CD,30)` zu `(BCD, 55)`. Heap: `[(A,45), (BCD,55)]`.',
              'Verschmelze `(A,45)` und `(BCD,55)` zur Wurzel `(100)`. Codes: `A = 0` (1 Bit), `B = 10` (2 Bits), `C = 110` (3 Bits), `D = 111` (3 Bits).',
              'Gesamtbits für 100 Zeichen: $45 \\cdot 1 + 25 \\cdot 2 + 15 \\cdot 3 + 15 \\cdot 3 = 45 + 50 + 45 + 45 = 185$ Bits → **1,85 Bits/Zeichen** (statt 2,00 Bits bei Festlänge: 7,5 % gespart!).',
            ],
            answer: 'Huffman braucht **1,85 Bits pro Zeichen** (gegenüber 2,00 Bits bei fester 2-Bit-Codierung) und ist beweisbar präfixfrei optimal.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum verschmilzt Huffman im ersten Schritt immer die beiden **seltensten** Zeichen (`C` und `D`) statt der häufigsten?',
              options: [
                'Weil die zuerst verschmolzenen Zeichen am tiefsten im Baum landen und somit die längsten Bitcodes bekommen — genau das soll die seltensten Zeichen treffen!',
                'Weil der Min-Heap nur Buchstaben am Ende des Alphabets mag',
                'Weil häufige Zeichen immer 3 Bits brauchen',
              ],
              correct: 0,
              explain: 'Jede Verschmelzung drückt die betroffenen Blätter um 1 Ebene tiefer (+1 Bit) — daher müssen die seltensten Zeichen ganz nach unten!',
            },
            whatIf: {
              question: 'Was passiert beim **Fraktionalen Rucksack** (man darf Goldstaub beliebig aufteilen) im Gegensatz zum **0/1-Rucksack**?',
              answer: 'Beim **Fraktionalen Rucksack** ist Greedy nach höchstem `Wert / Gewicht` plötzlich **100 % optimal** ($O(n \\log n)$), weil man am Ende einfach den exakten Restbruch einfüllen kann und kein Leerraum verloren geht!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Du möchtest aus einer Menge von Terminwünschen `[start, end]` die **maximale Anzahl** überschneidungsfreier Termine für einen Raum auswählen. Welches Greedy-Sortierkriterium garantiert immer die optimale Lösung?',
              answer: {
                type: 'choice',
                value: 'Aufsteigend nach dem Endzeitpunkt (frühestes Ende zuerst)',
                options: [
                  'Aufsteigend nach dem Startzeitpunkt (frühester Start zuerst)',
                  'Aufsteigend nach dem Endzeitpunkt (frühestes Ende zuerst)',
                  'Aufsteigend nach der Termindauer (kürzester Termin zuerst)',
                  'Absteigend nach dem Startzeitpunkt',
                ],
              },
              hints: ['Welcher Termin gibt den Raum am frühesten wieder frei?'],
              steps: ['Nach dem Exchange Argument ist nur „frühestes Ende zuerst“ für alle möglichen Intervallmengen garantiert optimal.'],
            },
            {
              type: 'order',
              afterBite: 2,
              level: 1,
              prompt: 'Bringe die Konstruktionsschritte der **Huffman-Codierung** in die richtige Reihenfolge.',
              items: [
                'Häufigkeit jedes Zeichens im Eingabetext zählen',
                'Für jedes Zeichen einen Blattknoten erstellen und alle Knoten in einen Min-Heap einfügen',
                'Die zwei Knoten mit den kleinsten Häufigkeiten aus dem Min-Heap entnehmen',
                'Beide zu einem neuen Elternknoten (Summe der Häufigkeiten) verbinden und zurück in den Heap legen',
                'Wiederholen bis genau 1 Wurzel übrig bleibt; linke Kanten mit 0 und rechte Kanten mit 1 beschriften',
              ],
              hints: ['Zuerst zählen & Heap bauen, dann immer die zwei kleinsten verschmelzen, bis der Baum komplett ist.'],
              explain: 'So landet das häufigste Zeichen nahe an der Wurzel (kurzer Code) und die seltensten ganz tief in den Blättern.',
            },
            {
              type: 'breakCode',
              afterBite: 0,
              level: 2,
              prompt: 'Bug-Jäger: Diese Intervallplanungs-Funktion sortiert fälschlich nach dem **Startzeitpunkt** statt nach dem **Endzeitpunkt**! Gib ein Intervall-Array `[[start, end], ...]` ein, bei dem sie weniger Termine findet als tatsächlich möglich!',
              lang: 'javascript',
              buggyCode: `function maxIntervals(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  let count = 0, lastEnd = -Infinity;
  for (const [s, e] of sorted) {
    if (s >= lastEnd) { count++; lastEnd = e; }
  }
  return count;
}`,
              solutionCode: `function maxIntervals(intervals) {
  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
  let count = 0, lastEnd = -Infinity;
  for (const [s, e] of sorted) {
    if (s >= lastEnd) { count++; lastEnd = e; }
  }
  return count;
}`,
              callTemplate: 'maxIntervals({{input}})',
              inputHint: 'Ein langes frühes Intervall + zwei kurze darin, z. B. [[0,10],[1,3],[4,6]]',
              exampleInput: '[[0,10],[1,3],[4,6]]',
              hints: ['Lass ein riesiges Intervall bei `0` starten (`[0, 10]`) und lege zwei kurze Termine (`[1, 3]` und `[4, 6]`) hinein!'],
              explain: 'Die fehlerhafte Funktion wählt das früh startende Monster-Intervall `[0, 10]` und gibt `1` zurück, während „frühestes Ende“ `[1, 3]` und `[4, 6]` kombiniert (`2`)!',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Bei welchen Problemen liefert ein klassischer **Greedy-Algorithmus** garantiert immer eine optimale Lösung? (Wähle alle richtigen)',
              options: [
                'Intervallplanung (maximale Anzahl überschneidungsfreier Termine, sortiert nach frühestem Ende)',
                'Huffman-Codierung (optimaler präfixfreier Code über Min-Heap)',
                'Fraktionaler Rucksack (teilbare Güter nach höchstem Wert/Gewicht)',
                '0/1-Rucksack mit unteilbaren Gegenständen (nach höchstem Wert/Gewicht)',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Denke an den 10-kg-Rucksack mit `(6 kg, 60)` vs. zweimal `(5 kg, 45)`!'],
              explain: 'Nur bei unteilbaren Objekten (0/1-Rucksack) scheitert Greedy — dort braucht man Dynamische Programmierung.',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Optimale Intervallplanung (Activity Selection)',
              task: 'Implementiere `maxNonOverlapping(intervals)`: Gegeben ist ein Array aus Terminen `[start, end]` (`start < end`). Zwei Termine überschneiden sich **nicht**, wenn der nächste bei `start >= lastEnd` beginnt. Gib die maximale Anzahl überschneidungsfreier Termine zurück.',
              starter: 'function maxNonOverlapping(intervals) {\n  // Sortiere eine Kopie nach frühestem Ende und zähle alle kompatiblen Intervalle\n  return 0;\n}\n',
              tests: [
                { call: 'maxNonOverlapping([[0, 10], [1, 3], [4, 6]])', expected: '2' },
                { call: 'maxNonOverlapping([[1, 2], [2, 3], [3, 4], [1, 3]])', expected: '3' },
                { call: 'maxNonOverlapping([[5, 7], [1, 4], [2, 6], [7, 9]])', expected: '3' },
                { call: 'maxNonOverlapping([])', expected: '0' },
              ],
              hints: [
                'Sortiere ohne das Eingabe-Array zu verändern: `const sorted = [...intervals].sort((a, b) => a[1] - b[1]);`.',
                'Merke dir `let lastEnd = -Infinity;` und erhöhe `count`, wann immer `start >= lastEnd`, und setze dann `lastEnd = end`.',
              ],
              solution: 'function maxNonOverlapping(intervals) {\n  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);\n  let count = 0;\n  let lastEnd = -Infinity;\n  for (const [start, end] of sorted) {\n    if (start >= lastEnd) {\n      count++;\n      lastEnd = end;\n    }\n  }\n  return count;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 20 ---------- */
      {
        id: 'salg-l20',
        title: 'Backtracking & Branch-and-Bound — N-Damen, Sudoku-Solver & Suchraum-Pruning',
        goal: 'Die Backtracking-Schablone (choose → explore → unchoose) fehlerfrei anwenden, exponentielle Suchbäume durch frühes Pruning drastisch beschneiden und Branch-and-Bound für Optimierungsprobleme nutzen.',
        set: makeSet('salg-l20-set', now, {
          kind: 'java',
          topic: 'Backtracking, Pruning & Branch-and-Bound',
          intro: 'Sudoku lösen, Schach-Damen platzieren, Dienstpläne unter hundert Nebenbedingungen erstellen: Wenn weder Greedy noch simple DP greifen, durchsucht **Backtracking** systematisch alle Kombinationen — und schneidet Sackgassen dank **Pruning** sofort ab!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Sudoku- & N-Damen-Solver von 10 Stunden auf 5 Millisekunden trimmen',
            role: 'Constraint-Solver-Entwickler:in',
            setting: 'Ein naiver Brute-Force-Ansatz probiert für das 8-Damen-Problem alle $64^8$ Felder aus — viel zu langsam! Und beim Versuch, Backtracking zu schreiben, vergisst ein Kollege das Zurückrollen des Zustands (`unchoose`).',
            goal: 'Die `choose → explore → unchoose`-Schablone meistern, O(1)-Konflikt-Pruning bauen und `countNQueens(n)` programmieren.',
          },
          glossary: [
            { term: 'Backtracking', def: 'Systematische Tiefensuche (DFS) über einen Entscheidungsbaum, die bei Regelverstößen sofort umkehrt und den Zustand exakt zurücksetzt.' },
            { term: 'Pruning (Beschneiden)', def: 'Frühes Abschneiden ungültiger oder aussichtsloser Teilbäume, bevor sie überhaupt ausgerechnet werden.' },
            { term: 'Unchoose (Rücknahme)', def: 'Zwingender Schritt nach der Rekursion im Backtracking: Macht die zuvor getroffene Wahl wieder rückgängig, damit der nächste Ast sauber startet.' },
            { term: 'Branch-and-Bound', def: 'Erweiterung von Backtracking für Optimierungsprobleme: Berechnet für jeden Teilbaum eine optimistische Schranke (Bound) und kappt Äste, die das aktuelle Optimum nicht schlagen können.' },
          ],
          hook: {
            title: 'Erst tippen: Wie viel kleiner wird der Suchraum bei 8-Damen durch Zeilen-Regel & Pruning?',
            text: 'Auf einem `8×8`-Schachbrett gibt es $\\binom{64}{8} \\approx 4{,}4$ **Milliarden** Möglichkeiten, 8 Damen irgendwie zu platzieren. Wenn du aber sofort festlegst „pro Zeile genau 1 Dame“ und jede belegte Spalte/Diagonale **sofort** abschneidest, wie viele Knoten besucht Backtracking etwa?',
            analogy: 'Wenn du beim Labyrinth-Suchen eine verschlossene Tür siehst, gehst du sofort zurück — du testest nicht erst noch 1 Million Schritte hinter der geschlossenen Tür!',
            check: {
              type: 'choice',
              q: 'Wie viele Suchknoten prüft Backtracking mit frühem Pruning beim 8-Damen-Problem ungefähr (für alle 92 Lösungen)?',
              options: [
                'Nur ca. **2.000 Knoten** (über 2 Millionen Mal weniger als 4,4 Milliarden!)',
                'Etwa 4 Milliarden Knoten',
                'Genau 8 Knoten',
              ],
              correct: 0,
              why: 'Durch frühes Pruning sterben fast alle ungültigen Zweige schon in Zeile 1–3 ab — aus Milliarden Kombinationen werden nur rund 2.000 Knoten (unter 1 Millisekunde)!',
            },
          },
          bites: [
            {
              title: 'Die universelle Backtracking-Schablone: choose → explore → unchoose',
              text: 'Fast jeder Backtracking-Algorithmus (Teilmengen, Permutationen, Sudoku, N-Damen) folgt exakt demselben 4-Zeilen-Muster auf einem impliziten **Entscheidungsbaum**: (1) **Basisfall:** Lösung vollständig? Speichern / Zählen und `return`! (2) **Kandidaten-Schleife:** Probiere jede mögliche nächste Entscheidung. (3) **Pruning:** Verletzt der Kandidat eine Regel? Sofort `continue`! (4) **Choose → Explore → Unchoose:** Markiere die Wahl (z. B. `path.push(x)`), rufe rekursiv `backtrack(next)` auf und **mache danach die Wahl exakt rückgängig** (`path.pop()`), damit der nächste Geschwister-Ast denselben sauberen Ausgangszustand vorfindet!',
              analogy: 'Wie beim Anprobieren von Outfits im Kleiderschrank: Du ziehst eine Jacke an (`choose`), schaust in den Spiegel (`explore`), und ziehst sie wieder aus (`unchoose`), bevor du die nächste Jacke probierst!',
              takeaway: 'Backtracking = DFS + Zustand teilen + zwingendes **Unchoose** (`push → recurse → pop`) nach jedem rekursiven Aufruf!',
              pitfall: 'Wenn du ein gemeinsames `path`-Array im Basisfall speicherst, musst du immer eine **Kopie** ablegen (`res.push([...path])`) — sonst zeigen am Ende alle gespeicherten Lösungen auf dasselbe leere Array `[]`!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum muss im Basisfall von Backtracking `res.push([...path])` statt `res.push(path)` geschrieben werden?',
                options: [
                  'Weil `path` per Referenz geteilt und beim Zurückrollen (`path.pop()`) später wieder geleert wird — ohne Kopie wären alle Einträge in `res` am Ende `[]`!',
                  'Weil `res.push(path)` in JavaScript verboten ist',
                  'Weil `[...path]` das Array automatisch sortiert',
                ],
                correct: 0,
                why: 'Eine der klassischsten JavaScript-Backtracking-Fallen überhaupt: `path` wird mutiert, daher im Basisfall immer eine flache Kopie `[...path]` sichern!',
              },
            },
            {
              title: 'N-Damen & Sudoku: O(1)-Konfliktprüfung durch clevere Index-Sets',
              text: 'Beim **N-Damen-Problem** darf keine Dame in derselben Zeile, Spalte oder Diagonale einer anderen stehen. Indem wir zeilenweise vorgehen (`row = 0..n-1`), ist die Zeilenregel automatisch erfüllt. Statt das ganze Brett in $O(n)$ abzusuchen, prüfen wir Konflikte in **$O(1)$** mit drei `Set`s: (1) `cols` speichert belegte Spalten `col`. (2) **Hauptdiagonale** (`↘`): Alle Felder auf derselben Hauptdiagonale teilen exakt dieselbe Differenz **`row - col`**! (3) **Nebendiagonale** (`↙`): Alle Felder auf derselben Nebendiagonale teilen exakt dieselbe Summe **`row + col`**! Bei **Sudoku** nutzt man dasselbe Prinzip mit `rows[r]`, `cols[c]` und `boxes[3*Math.floor(r/3) + Math.floor(c/3)]` (oder noch schneller: 9-Bit-Bitmasken!).',
              analogy: 'Statt nach jedem Schritt das gesamte Schachbrett abzulaufen, prüfst du einfach drei Schnell-Registerkarten (Spalte, ↘-Diagonale, ↙-Diagonale) in einem Blick!',
              takeaway: 'Auf jedem Schachbrett gilt: selbe Hauptdiagonale ⇔ `row - col` konstant; selbe Nebendiagonale ⇔ `row + col` konstant → **O(1)-Pruning**!',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Zwei Damen auf `(row=1, col=3)` und `(row=3, col=1)` greifen sich auf derselben Nebendiagonale (`↙`) an, weil für beide Felder `row + col` gleich {{1}} ist.',
                answer: ['4'],
                options: ['2', '3', '4', '-2'],
                why: '`1 + 3 = 4` und `3 + 1 = 4` — identische Summe `row + col` beweist sofort einen Diagonalen-Konflikt in $O(1)$!',
              },
            },
            {
              title: 'Branch-and-Bound: Intelligentes Abschneiden bei Optimierungsproblemen',
              text: 'Während reines Backtracking *zulässige* Lösungen sucht (Sudoku, N-Damen), löst **Branch-and-Bound** harte **Optimierungsprobleme** (z. B. 0/1-Rucksack mit riesigem $W$ oder Handlungsreisenden-Problem TSP). Die Idee ist genial: Du merkst dir die bisher beste gefundene Komplettlösung `best`. Bevor du in einen Teilbaum absteigst (*Branch*), berechnest du blitzschnell eine **optimistische Schranke (*Bound*)** — den theoretisch allerbesten Wert, der in diesem Teilbaum überhaupt noch erreichbar wäre (z. B. per fraktionalem Rucksack oder kleinster Restkante). Ist `bound <= best` (bei Maximierung), kann dieser ganze Teilbaum niemals gewinnen → **sofort abschneiden!**',
              analogy: 'Wenn du bei einer Auktion schon 500 € geboten hast und siehst, dass der gesamte Inhalt einer Kiste selbst im absolut besten Fall nur 420 € wert sein kann, öffnest du die Kiste gar nicht erst!',
              takeaway: 'Branch-and-Bound = Backtracking + **optimistische Schranke (Bound)**: Kann ein Teilbaum das bisherige `best` selbst im Best-Case nicht schlagen, wird er sofort gekappt!',
              check: {
                type: 'tf',
                statement: 'Bei einem Minimierungsproblem (z. B. kürzeste Rundreise TSP) darf Branch-and-Bound einen Teilbaum abschneiden, sobald seine **untere** Schranke (Minimal-Restkosten + bisherige Kosten) bereits $\\ge$ der besten bekannten Rundreise ist.',
                answer: true,
                why: 'Genau! Bei Minimierung schneidet eine *untere* Schranke $\\ge \\text{best}$ sicher ab; bei Maximierung eine *obere* Schranke $\\le \\text{best}$!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die universelle Backtracking-Schablone: Jeder Ast prüft früh, probiert aus und rollt sauber zurück.',
              diagram: {
                type: 'flow',
                title: 'Backtracking-Schablone (choose → explore → unchoose)',
                steps: [
                  'Basisfall? Lösung sichern & return',
                  'Nächsten Kandidaten wählen',
                  'Pruning: Regel verletzt? Überspringen!',
                  'Choose: Zustand setzen',
                  'Explore: Rekursiver Abstieg',
                  'Unchoose: Zustand exakt zurückrollen',
                ],
                highlight: 'Unchoose: Zustand exakt zurückrollen',
              },
            },
            {
              caption: 'Pruning im 4-Damen-Suchbaum: Zweige mit Spalten- oder Diagonalenkonflikt werden sofort abgeschnitten.',
              diagram: {
                type: 'hierarchy',
                title: '4-Damen Suchbaum (Start in Zeile 0)',
                root: 'Zeile 0: Dame auf Spalte 1 (r=0, c=1)',
                children: [
                  { label: 'Zeile 1, c=0..2: ✗ Konflikt (Pruning!)' },
                  {
                    label: 'Zeile 1, c=3: ✓ gültig',
                    children: ['Zeile 2, c=0: ✓ → Zeile 3, c=2: ★ Lösung!', 'Zeile 2, c=1..3: ✗ Pruning'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Finde mit Backtracking eine gültige Platzierung für **4 Damen** auf einem `4×4`-Schachbrett (zeilenweise `r = 0..3`).',
            steps: [
              'Starte in `r = 0` mit `c = 0`: In `r = 1` bleiben `c = 2` oder `c = 3`. Bei `(1, 2)` hat `r = 2` gar kein gültiges Feld mehr → **Backtrack!** Bei `(1, 3)` passt `(2, 1)`, aber `r = 3` hat kein Feld mehr → **Backtrack** bis `r = 0`!',
              'Wähle in `r = 0` nun `c = 1`: `cols={1}, diag1={-1}, diag2={1}`.',
              'In `r = 1` sind `c = 0, 1, 2` alle blockiert (Diagonalen/Spalte!) — nur **`c = 3`** ist frei → setze `(1, 3)` (`cols={1,3}, diag1={-1,-2}, diag2={1,4}`).',
              'In `r = 2` ist nur **`c = 0`** frei → setze `(2, 0)` (`cols={1,3,0}, diag1={-1,-2,2}, diag2={1,4,2}`).',
              'In `r = 3` ist **`c = 2`** frei (`3-2=1`, `3+2=5` beide unbenutzt!) → **Lösung 1 gefunden: Spalten `[1, 3, 0, 2]`!** (Spiegelbild `[2, 0, 3, 1]` ist Lösung 2.)',
            ],
            answer: 'Das 4-Damen-Problem besitzt genau **2 Lösungen**: `[1, 3, 0, 2]` und sein Spiegelbild `[2, 0, 3, 1]`.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum ist nach `(0, 1)` in Zeile `r = 1` das Feld `(1, 2)` verboten?',
              options: [
                'Weil `row - col` für `(0, 1)` und `(1, 2)` beide `-1` ergeben — sie liegen auf derselben Hauptdiagonale!',
                'Weil `1` und `2` ungerade bzw. gerade sind',
                'Weil `c = 2` in derselben Spalte wie `c = 1` liegt',
              ],
              correct: 0,
              explain: '`0 - 1 = -1` und `1 - 2 = -1`: Genau so fängt das `diag1`-Set den Diagonalen-Angriff in $O(1)$ ab!',
            },
            whatIf: {
              question: 'Warum gibt es für `n = 2` und `n = 3` überhaupt keine N-Damen-Lösung?',
              answer: 'Auf `2×2` und `3×3` blockiert bereits die erste Dame in Zeile 0 fast alle Felder der nächsten Zeile; spätestens in Zeile 2 sind alle Spalten oder Diagonalen besetzt → Backtracking erschöpft den winzigen Baum und gibt `0` zurück!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Bringe die 4 Phasen innerhalb einer Backtracking-Funktion in die korrekte Reihenfolge.',
              items: [
                'Basisfall prüfen: Falls Lösung vollständig, Kopie speichern/zählen und zurückkehren',
                'Kandidaten per Pruning prüfen: Regelverstöße sofort überspringen',
                'Choose & Explore: Wahl im Zustand markieren und rekursiv absteigen',
                'Unchoose: Markierung exakt wieder entfernen, bevor der nächste Kandidat getestet wird',
              ],
              hints: ['Erst Abbruch prüfen, dann filtern, dann auswählen & absteigen, ganz am Schluss aufräumen (unchoose).'],
              explain: 'Diese vier Phasen bilden das universelle Skelett von N-Damen, Sudoku, Permutationen und Branch-and-Bound.',
            },
            {
              type: 'trace',
              afterBite: 0,
              level: 1,
              prompt: 'Verfolge die Backtracking-Funktion `gen(i)` zum Erzeugen aller Teilmengen von `[1, 2]` und achte genau auf `push` und `pop`!',
              lang: 'javascript',
              code: `const nums = [1, 2], path = [], out = [];
function gen(i) {
  out.push(path.join(''));
  for (let k = i; k < nums.length; k++) {
    path.push(nums[k]);
    gen(k + 1);
    path.pop();
  }
}
gen(0);`,
              steps: [
                { line: 3, vars: { i: 0, path: '[]', out: '[""]' }, note: 'Start: leere Teilmenge "" gespeichert.' },
                { line: 5, vars: { i: 0, k: 0, path: '[1]', out: '[""]' }, note: 'Choose 1 → path = [1], rufe gen(1).' },
                { line: 3, vars: { i: 1, path: '[1]', out: '["","1"]' }, note: 'Speichere "1".' },
                { line: 5, vars: { i: 1, k: 1, path: '[1,2]', out: '["","1"]' }, note: 'Choose 2 → path = [1,2], rufe gen(2).' },
                { line: 3, vars: { i: 2, path: '[1,2]', out: '["","1","12"]' }, note: 'Speichere "12"; Schleife endet.' },
                { line: 7, vars: { i: 1, path: '[1]', out: '["","1","12"]' }, note: 'Unchoose 2 → path wieder [1], dann Unchoose 1 → [].' },
                { line: 3, vars: { i: 2, path: '[2]', out: '["","1","12","2"]' }, output: '["","1","12","2"]', note: 'Choose 2 ab k=1 → speichere "2", danach pop → fertig!' },
              ],
              checkpoints: [
                { stepIndex: 4, ask: 'varValue', varName: 'out', expected: '["","1","12"]', options: ['["","1","12"]', '["","1","2"]', '["1","12"]'] },
                { stepIndex: 5, ask: 'varValue', varName: 'path', expected: '[1]', options: ['[1]', '[1,2]', '[]'] },
              ],
              hints: ['Nach `gen(2)` nimmt `path.pop()` zunächst nur die `2` herunter — erst nach Rückkehr in `gen(0)` wird auch die `1` entfernt!'],
              explain: 'Genau durch `path.pop()` nach jedem `gen(k + 1)` entstehen sauber alle $2^2 = 4$ Teilmengen `"", "1", "12", "2"`.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Dieser N-Damen-Code findet für `n = 4` am Ende **0** statt **2** Lösungen — ein einziger, extrem typischer Backtracking-Fehler steckt drin. Finde die fehlerhafte Stelle!',
              steps: [
                'function place(r) {',
                '  if (r === n) { count++; return; }',
                '  for (let c = 0; c < n; c++) {',
                '    if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;',
                '    cols.add(c); d1.add(r - c); d2.add(r + c);',
                '    place(r + 1);',
                '  }',
                '}',
              ],
              errorIndex: 5,
              fixes: [
                'Direkt nach `place(r + 1);` fehlt der **Unchoose-Schritt** `cols.delete(c); d1.delete(r - c); d2.delete(r + c);` — sonst bleiben alle ausprobierten Spalten/Diagonalen für immer blockiert!',
                'In Zeile 4 muss `r * c` statt `r - c` stehen.',
                'In Zeile 2 muss `if (r === 0)` stehen.',
              ],
              correctFix: 0,
              hints: ['Was passiert mit den drei Sets `cols`, `d1`, `d2`, nachdem `place(r + 1)` aus einer Sackgasse zurückkehrt?'],
              explain: 'Ohne `.delete(...)` vergiften Sackgassen-Versuche dauerhaft die gemeinsamen Sets — das perfekte Beispiel, warum `unchoose` heilig ist!',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Wie viele gültige Lösungen besitzt das **4-Damen-Problem** auf einem `4×4`-Schachbrett (Spiegelungen zählen als eigene Lösungen)?',
              answer: { type: 'number', value: '2', tolerance: 0 },
              hints: ['Überlege aus dem Beispiel: Welche Spaltenkombinationen funktionieren für `r = 0..3`?'],
              steps: ['Es gibt exakt **2** Lösungen: `[1, 3, 0, 2]` und `[2, 0, 3, 1]`.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: N-Damen-Zähler mit O(1)-Diagonalen-Pruning',
              task: 'Implementiere `countNQueens(n)`: Zähle per Backtracking mit den drei Sets `cols`, `diag1` (`r - c`) und `diag2` (`r + c`), wie viele gültige Platzierungen von `n` Damen auf einem `n×n`-Brett existieren.',
              starter: 'function countNQueens(n) {\n  // Nutze Backtracking mit cols, diag1 (r - c) und diag2 (r + c) — vergiss unchoose nicht!\n  return 0;\n}\n',
              tests: [
                { call: 'countNQueens(1)', expected: '1' },
                { call: 'countNQueens(3)', expected: '0' },
                { call: 'countNQueens(4)', expected: '2' },
                { call: 'countNQueens(5)', expected: '10' },
              ],
              hints: [
                'Lege `const cols = new Set(), d1 = new Set(), d2 = new Set(); let count = 0;` an.',
                'In `dfs(r)`: Bei `r === n` erhöhe `count` und `return`. Sonst teste `c = 0..n-1`: prüfe Konflikte, `add`, `dfs(r + 1)`, und `delete`!',
              ],
              solution: 'function countNQueens(n) {\n  const cols = new Set(), d1 = new Set(), d2 = new Set();\n  let count = 0;\n  function dfs(r) {\n    if (r === n) { count++; return; }\n    for (let c = 0; c < n; c++) {\n      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;\n      cols.add(c); d1.add(r - c); d2.add(r + c);\n      dfs(r + 1);\n      cols.delete(c); d1.delete(r - c); d2.delete(r + c);\n    }\n  }\n  dfs(0);\n  return count;\n}',
            },
          ],
        }),
      },
    ],
    test: makeSet('salg-st5-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 5: DP, Greedy & Backtracking',
      intro: '5 kompakte Prüfungsaufgaben zu Memoization/Tabulierung, 0/1-Knapsack/LCS/Levenshtein, Greedy-Korrektheit sowie Backtracking & Branch-and-Bound!',
      tasks: [
        {
          type: 'calc',
          problem: 'Gegeben sind die Münzen `[1, 3, 4]` (unbegrenzter Vorrat). Wie viele Münzen braucht eine **optimale DP-Lösung** mindestens für den Betrag `10`?',
          answer: { type: 'number', value: '3', tolerance: 0 },
          hints: ['Vergleiche `4 + 4 + 1 + 1` (4 Münzen) mit `4 + 3 + 3`!'],
          steps: ['`4 + 3 + 3 = 10` braucht nur **3** Münzen (Greedy hätte `4 + 4 + 1 + 1 = 4` Münzen gewählt!).'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Problem der jeweils passenden Lösungsstrategie zu.',
          groups: ['Dynamische Programmierung', 'Greedy-Algorithmus', 'Backtracking / Branch-and-Bound'],
          items: [
            { text: '0/1-Rucksack mit unteilbaren Objekten & kleinem ganzzahligen W', group: 0 },
            { text: 'Maximale Anzahl überschneidungsfreier Konferenz-Termine (frühestes Ende)', group: 1 },
            { text: 'Alle gültigen Sudoku- oder N-Damen-Belegungen mit frühem Pruning finden', group: 2 },
            { text: 'Minimale Edit-Distanz (Levenshtein) zwischen zwei Wörtern', group: 0 },
            { text: 'Präfixfreie optimale Bit-Codierung (Huffman-Baum)', group: 1 },
          ],
          hints: ['Prüfe, ob lokale Wahl optimal ist (Greedy), sich Teilprobleme in Tabellen überlappen (DP) oder ein Constraint-Suchbaum durchkämmt wird (Backtracking).'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den fachlichen Irrtum in dieser Zusammenfassung zu Stufe 5!',
          steps: [
            'Optimale Teilstruktur und überlappende Teilprobleme sind die beiden Kernkriterien für Dynamische Programmierung.',
            'Beim 1D-0/1-Rucksack muss die Gewichtsschleife rückwärts von W bis wt laufen, damit jedes Objekt höchstens einmal gewählt wird.',
            'Die Laufzeit O(n · W) des 0/1-Rucksacks beweist, dass 0/1-Rucksack in P liegt und für beliebig große 64-Bit-Gewichte W immer blitzschnell ist.',
            'Bei der Huffman-Codierung stehen alle Zeichen ausschließlich in den Blättern, wodurch der Code garantiert präfixfrei ist.',
          ],
          errorIndex: 2,
          fixes: [
            '$O(n \\cdot W)$ ist nur **pseudopolynomial**, weil $W$ als Zahlenwert eingeht (exponentiell in der Bit-Länge $\\log_2 W$) — 0/1-Rucksack bleibt NP-schwer!',
            'Huffman-Zeichen stehen immer in inneren Knoten.',
            'Beim 1D-0/1-Rucksack muss `w` vorwärts laufen.',
          ],
          correctFix: 0,
          hints: ['Was bedeutet der Begriff **pseudopolynomial** bei $O(n \\cdot W)$?'],
        },
        {
          type: 'order',
          prompt: 'Bringe die 4 Schritte des allgemeinen DP-Entwurfs in die sinnvollste Reihenfolge.',
          items: [
            'Zustand `dp[...]` eindeutig in Worten definieren',
            'Basisfälle (z. B. `dp[0] = 0`) festlegen',
            'Übergangsformel (Recurrence) aus kleineren Teilzuständen aufstellen',
            'Berechnungsreihenfolge (Top-Down mit Memo oder Bottom-Up-Schleifen) & ggf. Speicheroptimierung umsetzen',
          ],
          hints: ['Ohne klare Zustandsdefinition kann man weder Basisfälle noch Übergangsformel sauber aufstellen!'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 5 stimmen? (Wähle alle richtigen)',
          options: [
            'Beim N-Damen-Problem teilen alle Felder derselben Hauptdiagonale denselben Wert `row - col`.',
            'Ein einziges Gegenbeispiel genügt, um eine fehlerhafte Greedy-Regel zu widerlegen.',
            'Branch-and-Bound kappt Teilbäume, deren optimistische Schranke die bisher beste Lösung nicht mehr verbessern kann.',
            'In einem Backtracking-Algorithmus ist das Zurückrollen (`unchoose`) optional und hat keinen Einfluss auf die Korrektheit.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Was passiert im N-Damen-Code, wenn du `cols.delete(c)` weglässt?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 5: Optimierungs- & Diff-Toolkit in JavaScript',
      brief: 'Kombiniere Dynamische Programmierung, Greedy und Backtracking in einem sauberen JavaScript-Toolkit mit drei praxisnahen Funktionen!',
      steps: [
        'Schreibe `lcsLength(a, b)`: Berechne per Bottom-Up-DP die Länge der längsten gemeinsamen Teilfolge zweier Strings in $O(m \\cdot n)$.',
        'Schreibe `minMeetingRoomsRemoved(intervals)`: Berechne per Greedy (sortieren nach Endzeitpunkt!), wie viele Termine mindestens gestrichen werden müssen, damit der Rest überschneidungsfrei ist (`intervals.length - maxNonOverlapping`).',
        'Schreibe `combinationSum(nums, target)`: Finde per Backtracking (`choose → explore → unchoose`) alle eindeutigen Kombinationen positiver Zahlen aus `nums` (jede Zahl beliebig oft nutzbar), die genau `target` ergeben, mit frühem Pruning bei `sum > target`.',
        'Begründe in einem kurzen Kommentar, warum du für Aufgabe 1 DP, für Aufgabe 2 Greedy und für Aufgabe 3 Backtracking gewählt hast.',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Korrekte 2D-DP-Implementierung von lcsLength(a, b) in O(m·n)', points: 3 },
        { criterion: 'Korrekte Greedy-Intervallplanung in minMeetingRoomsRemoved', points: 3 },
        { criterion: 'Sauberes Backtracking mit Pruning, Copy ([...path]) und Unchoose (path.pop())', points: 3 },
        { criterion: 'Treffende Abgrenzung zwischen DP, Greedy und Backtracking im Kommentar', points: 1 },
      ],
      starter: '// 1) Längste gemeinsame Teilfolge (2D-DP) — O(m * n)\nfunction lcsLength(a, b) {\n  // Dein Code hier\n}\n\n// 2) Minimal zu entfernende überlappende Intervalle (Greedy) — O(n log n)\nfunction minMeetingRoomsRemoved(intervals) {\n  // Dein Code hier\n}\n\n// 3) Alle Kombinationen mit Summe === target (Backtracking + Pruning)\nfunction combinationSum(nums, target) {\n  // Dein Code hier\n}\n',
      solution:
        '// 1) DP für LCS: Überlappende Präfix-Teilprobleme → O(m * n)\nfunction lcsLength(a, b) {\n  const m = a.length, n = b.length;\n  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));\n  for (let i = 1; i <= m; i++) {\n    for (let j = 1; j <= n; j++) {\n      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);\n    }\n  }\n  return dp[m][n];\n}\n\n// 2) Greedy nach frühestem Ende (Exchange Argument beweisbar optimal!) → O(n log n)\nfunction minMeetingRoomsRemoved(intervals) {\n  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);\n  let keep = 0, lastEnd = -Infinity;\n  for (const [s, e] of sorted) {\n    if (s >= lastEnd) { keep++; lastEnd = e; }\n  }\n  return intervals.length - keep;\n}\n\n// 3) Backtracking: Alle konkreten Lösungen aufzählen, mit frühem Pruning bei rem < 0\nfunction combinationSum(nums, target) {\n  const sorted = [...nums].sort((a, b) => a - b);\n  const res = [], path = [];\n  function dfs(start, rem) {\n    if (rem === 0) { res.push([...path]); return; }\n    for (let i = start; i < sorted.length; i++) {\n      if (sorted[i] > rem) break; // Pruning dank Sortierung!\n      path.push(sorted[i]);\n      dfs(i, rem - sorted[i]);\n      path.pop(); // Unchoose!\n    }\n  }\n  dfs(0, target);\n  return res;\n}',
    },
  };

  /* ============================================================================
     STUFE 6: STRINGS, AUTOMATEN, NP-VOLLSTÄNDIGKEIT & SYSTEMDESIGN
     ============================================================================ */

  const s6: Stage = {
    id: 'salg-st6',
    name: 'Stufe 6: Strings, Automaten, NP-Vollständigkeit & Systemdesign',
    goal: 'Effiziente String-Suche über Tries, KMP und Rolling Hash (Rabin-Karp) umsetzen, Endliche Automaten (DEA/NEA) gegen ReDoS-Fallen in regulären Ausdrücken abgrenzen, P vs. NP samt Reduktionen und Approximationen sicher einordnen sowie Produktions-Bausteine wie LRU-Cache, Bloom-Filter und Rate-Limiter auswählen und bauen.',
    sheet: `# Algorithmen & Datenstrukturen Stufe 6 – Spickzettel

- **String-Algorithmen & Tries:**
  - **Trie (Prefix-Tree):** Speichert Wörter zeichenweise als Baum → \`insert\`, \`search\`, \`startsWith\` in **$O(m)$** (Wortlänge $m$, unabhängig von der Gesamtzahl $N$ der Wörter!). Ideal für Autocomplete & IP-Routing.
  - **KMP (Knuth-Morris-Pratt):** Berechnet einmal die **Prefix-Funktion (\`lps\`)** des Suchmusters in $O(m)$ (längster echter Präfix, der zugleich Suffix ist). Bei Mismatch springt das Muster ohne Text-Rückschritt weiter → garantiert **$O(n + m)$**!
  - **Rolling Hash (Rabin-Karp):** Aktualisiert den Fenster-Hash beim Weiterschieben in **$O(1)$** → Durchschnitt **$O(n + m)$** (Top für Multi-Pattern-Suche & Plagiatserkennung; Hash-Treffer immer per Direktvergleich gegen Kollisionen verifizieren!).
- **Reguläre Ausdrücke & Endliche Automaten:**
  - **DEA (DFA):** Endliche Zustandsmenge $Q$, eindeutiger Übergang $\\delta(q, a)$ → prüft Eingabe der Länge $n$ garantiert in **$O(n)$ Zeit und $O(1)$ Speicher**!
  - **NEA (NFA):** Erlaubt mehrere Folgezustände und $\\varepsilon$-Übergänge; durch **Potenzmengenkonstruktion** stets in einen äquivalenten DEA überführbar (beide erkennen exakt die **regulären Sprachen**).
  - **Grenze regulärer Sprachen:** Beliebig tief verschachtelte Klammern oder $a^n b^n$ können *nicht* von einem DEA erkannt werden (kein Stack!).
  - **Catastrophic Backtracking (ReDoS):** Verschachtelte Quantoren wie \`(a+)+b\` treiben Backtracking-Engines (JS, Python, Java) bei Mismatch in **$O(2^n)$** → eindeutige Muster oder Automaten-Engines (RE2 / Rust \`regex\`) einsetzen!
- **Berechenbarkeit & P vs. NP:**
  - **Halteproblem (Turing):** Es existiert kein Algorithmus, der für jedes beliebige Programm entscheidet, ob es terminiert (**unentscheidbar**!).
  - **P:** Entscheidungsprobleme, die in Polynomialzeit ($O(n^k)$) **lösbar** sind.
  - **NP:** Probleme, deren Lösungskandidat (**Zertifikat**) in Polynomialzeit **verifizierbar** ist ($P \\subseteq NP$).
  - **NP-vollständig (SAT, 3-SAT, TSP-Entscheidung, Clique, 0/1-Rucksack):** In NP **und** NP-schwer. Beweis der NP-Schwere von $B$: Reduziere ein *bekanntes* NP-vollständiges Problem $A$ in Polynomialzeit auf $B$ (**$A \\le_p B$**)!
  - **Praxis-Strategien bei NP-Härte:** Approximationsalgorithmen (z. B. 2-Approximation für metrisches TSP via MST), Heuristiken, Branch-and-Bound, FPT & SAT/ILP-Solver.
- **Praxis-Architektur & Systemdesign:**
  - **LRU-Cache:** **HashMap** (Schlüssel → Knoten) + **Doubly Linked List** (Zugriffsreihenfolge) → \`get\` und \`put\` samt Verdrängung in strengem **$O(1)$**!
  - **Bloom-Filter:** Bit-Array + $k$ Hash-Funktionen → winziger RAM, **0 % False Negatives** („definitiv nicht drin!“), aber kleine kontrollierte **False-Positive-Rate**; Standard-Bloom-Filter erlaubt kein Löschen.
  - **Rate-Limiter:** **Token Bucket** (konstante Auffüllrate + Burst-Kapazität, $O(1)$ Speicher) vs. **Sliding Window Log** (exakt, aber $O(n)$ Speicher pro Nutzer).`,
    lessons: [
      /* ---------- Lektion 21 ---------- */
      {
        id: 'salg-l21',
        title: 'String-Algorithmen & Tries — Prefix-Tree (Autocomplete), KMP & Rolling Hash',
        goal: 'Tries für O(m)-Autocomplete entwerfen, die KMP-Prefixfunktion (LPS) konstruieren und tracen sowie Rolling Hash (Rabin-Karp) von KMP und naiver Suche abgrenzen.',
        set: makeSet('salg-l21-set', now, {
          kind: 'java',
          topic: 'String-Algorithmen: Trie, KMP & Rabin-Karp',
          intro: 'Du tippst drei Buchstaben ins Suchfeld und sofort erscheinen passende Vorschläge aus 10 Millionen Einträgen — oder du suchst ein Genmuster in 3 Milliarden DNA-Basen. Naive Schleifen ($O(n \\cdot m)$) gehen dabei in die Knie; **Trie**, **KMP** und **Rabin-Karp** liefern lineare Bestzeiten!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Blitzschnelles Autocomplete & Volltext-Mustersuche bauen',
            role: 'Search-Engine-Entwickler:in',
            setting: 'Euer Produkt-Suchfeld durchsucht aktuell alle 500.000 Produktnamen per `.startsWith()` bei jedem Tastendruck — die Latenz liegt bei 300 ms! Und die Log-Suche nach repetitiven Mustern wie `"aaaaab"` bremst das Monitoring aus.',
            goal: 'Tries, die KMP-Prefixfunktion und Rolling Hashes durchschauen und `buildLps(pattern)` fehlerfrei coden.',
          },
          glossary: [
            { term: 'Trie (Prefix-Tree)', def: 'Baumstruktur für Strings, bei der gemeinsame Präfixe denselben Pfad teilen — Suche und Präfix-Abfrage in O(m) (Wortlänge m).' },
            { term: 'KMP-Prefixfunktion (LPS)', def: 'Longest Proper Prefix which is also Suffix: Speichert für jedes Präfix des Musters, wie weit man bei einem Mismatch klug zurückspringen kann.' },
            { term: 'Rolling Hash (Rabin-Karp)', def: 'Polynomieller Fenster-Hash, der beim Verschieben um 1 Zeichen in O(1) aktualisiert wird (linkes Zeichen abziehen, rechtes addieren).' },
            { term: 'Spurious Hit (Scheintreffer)', def: 'Eine Hash-Kollision bei Rabin-Karp: Zwei verschiedene Teilstrings liefern denselben Hash — daher ist immer ein echter Zeichenvergleich nötig!' },
          ],
          hook: {
            title: 'Erst tippen: Wie viele Schritte braucht ein Trie für `"algorithm"` in 10 Millionen Wörtern?',
            text: 'In einem **Trie** sind 10.000.000 Wörter gespeichert. Du möchtest prüfen, ob das 9 Buchstaben lange Wort `"algorithm"` (oder ein Wort mit diesem Präfix) enthalten ist. Wovon hängt die Suchzeit im Trie ab?',
            analogy: 'Wie bei einem Daumenregister-Wörterbuch, bei dem jeder Buchstabe direkt eine Schublade für den nächsten Buchstaben öffnet — egal ob Millionen andere Wörter im Schrank liegen!',
            check: {
              type: 'choice',
              q: 'Wie viele Knotenschritte durchläuft der Trie bei der Suche nach `"algorithm"` (Länge $m = 9$) in einem Wörterbuch mit $N = 10.000.000$ Einträgen?',
              options: [
                'Genau 9 Schritte ($O(m)$, völlig unabhängig von $N$!)',
                'Etwa 10.000.000 Schritte ($O(N)$)',
                'Etwa $9 \\cdot 10.000.000$ Schritte ($O(N \\cdot m)$)',
              ],
              correct: 0,
              why: 'Ein Trie folgt pro Zeichen genau einem Kind-Zeiger (`node = node.children[ch]`) → strikt $O(m)$, egal wie viele Millionen andere Wörter im Baum stehen!',
            },
          },
          bites: [
            {
              title: 'Trie (Prefix-Tree): O(m)-Suche & Autocomplete ohne Vollscan',
              text: 'Ein **Trie** (von *re**trie**val*) speichert Strings Zeichen für Zeichen entlang der Kanten eines Baums. Wörter mit gemeinsamem Anfang wie `"car"`, `"cat"` und `"code"` teilen denselben Präfix-Pfad (`c → a` bzw. `c → o`); ein Boolesches Flag `isEnd` markiert komplette Wörter. Vorteil gegenüber einer Hash-Tabelle: Eine Hash-Map findet nur *exakte* Wörter (`"car"`), kann aber nicht blitzschnell **alle Wörter mit Präfix `"ca"`** finden! Im Trie gehst du in **$O(m)$** zum Präfix-Knoten und sammelst nur noch dessen Teilbaum ein — das Geheimnis hinter Autocomplete, Rechtschreibprüfung und IP-Routing-Tabellen!',
              analogy: 'Ein Stammbaum der Wortanfänge: Wer nach allem sucht, was mit „ca“ beginnt, läuft zwei Schritte in den Zweig `c → a` und sieht sofort nur noch `car` und `cat`!',
              takeaway: 'Trie liefert `insert`, `search` und `startsWith` in **$O(m)$** (Wortlänge $m$) — unschlagbar für Präfix-Abfragen und Autocomplete.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was kann ein **Trie** prinzipiell besser als eine gewöhnliche **Hash-Tabelle**?',
                options: [
                  'Alle gespeicherten Wörter mit einem gemeinsamen Präfix (`startsWith`) effizient finden und lexikografisch ausgeben',
                  'Zufällige Zahlen in $O(1)$ ohne Speicherbedarf sortieren',
                  'Garantiert immer weniger RAM verbrauchen als ein einzelnes Array',
                ],
                correct: 0,
                why: 'Hash-Funktionen zerstören die Präfix-Ähnlichkeit komplett (`hash("ca")` hat nichts mit `hash("cat")` zu tun); ein Trie bewahrt genau diese Präfix-Struktur!',
              },
            },
            {
              title: 'KMP (Knuth-Morris-Pratt): Nie wieder im Text zurücklaufen — O(n + m)',
              text: 'Die naive Textsuche verschiebt das Muster (Länge $m$) im Text (Länge $n$) bei jedem Mismatch nur um 1 Stelle weiter — bei `"aaaa...aaab"` in `"aaaa...aaaa"` kostet das **$O(n \\cdot m)$**! **KMP** eliminiert jedes Zurückspringen im Text durch eine kluge Vorberechnung des Musters: die **Prefix-Tabelle `lps`** (*Longest Proper Prefix which is also Suffix*). Für jede Position `i` speichert `lps[i]` die Länge des längsten **echten** Präfixes von `pattern[0..i]`, der gleichzeitig Suffix ist (z. B. für `"ABABA"` ist `lps = [0, 0, 1, 2, 3]`, weil `"ABA"` sowohl Anfang als auch Ende ist!). Scheitert der Vergleich im Text, springt nur der Muster-Index auf `lps[j - 1]` zurück — der Text-Index `i` läuft **streng vorwärts** → garantiert **$O(n + m)$** im Worst-Case!',
              analogy: 'Wenn du beim Lesen von „ABABAC“ an der 6. Stelle stolperst, weißt du sofort, dass die letzten drei Zeichen schon wieder „ABA“ waren — du fängst also nicht bei 0, sondern direkt bei Position 3 weiter an!',
              takeaway: 'KMP vorberechnet `lps` in $O(m)$ und durchläuft den Text strikt vorwärts → garantierte Worst-Case-Laufzeit **$O(n + m)$**!',
              pitfall: 'In `lps[i]` zählen nur **echte** Präfixe (also kürzer als der Teilstring selbst) — sonst wäre immer der ganze Teilstring sein eigener Präfix und Suffix (`lps[0]` ist daher immer `0`)!',
              check: {
                type: 'gap',
                prompt: 'Für das Muster `"ABAB"` gilt `lps = [0, 0, 1, {{1}}]`, weil der längste echte Präfix-Suffix von `"ABAB"` genau `"AB"` ist.',
                answer: ['2'],
                options: ['0', '1', '2', '4'],
                why: 'In `"ABAB"` stimmt der 2-Zeichen-Anfang `"AB"` mit dem 2-Zeichen-Ende `"AB"` überein → `lps[3] = 2`!',
              },
            },
            {
              title: 'Rolling Hash (Rabin-Karp): O(1)-Fenster-Update & Multi-Pattern-Suche',
              text: '**Rabin-Karp** geht einen genialen mathematischen Weg: Statt Zeichen für Zeichen zu vergleichen, rechnet es jedes $m$-Zeichen-Fenster als Zahl (Hash) modulo einer Primzahl $q$ aus, z. B. $H = (c_0 \\cdot b^{m-1} + c_1 \\cdot b^{m-2} + \\dots + c_{m-1}) \\bmod q$. Schiebt das Fenster um 1 Zeichen nach rechts, muss der Hash **nicht** neu über alle $m$ Zeichen berechnet werden! Dank **Rolling Hash** ziehst du links $c_{\\text{alt}} \\cdot b^{m-1}$ ab, multiplizierst mit Basis $b$ und addierst rechts $c_{\\text{neu}}$ — alles in **$O(1)$**! Nur wenn der Fenster-Hash zum Muster-Hash passt, prüfst du direkt die Zeichen (um **Hash-Kollisionen / Spurious Hits** auszuschließen). Großer Trumpf: Du kannst damit gleichzeitig nach **tausenden Mustern** suchen (z. B. Plagiatserkennung)!',
              analogy: 'Wie ein digitales Förderband mit 5 Ziffern (`12345` → `23456`): Statt die neue Zahl komplett abzulesen, ziehst du `10000` ab, mal 10, plus `6` — fertig in einem Rechenschritt!',
              takeaway: 'Rolling Hash aktualisiert den Fenster-Hash in $O(1)$ → Ø $O(n + m)$, ideal für Multi-Pattern-Suche — bei Hash-Match aber **immer** Zeichen direkt verifizieren!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Wenn bei Rabin-Karp der Rolling Hash des Textfensters mit dem Hash des Suchmusters übereinstimmt, ist das Muster ohne weiteren Zeichenvergleich garantiert gefunden.',
                answer: false,
                why: 'Falsch! Wegen Modulo-Rechnung können zwei verschiedene Strings denselben Hash liefern (Hash-Kollision / *Spurious Hit*) — ein exakter Vergleich bei Treffer ist Pflicht!',
              },
            },
          ],
          figures: [
            {
              caption: 'Ein Prefix-Tree (Trie) für „car“, „cat“ und „code“: Gemeinsame Wortanfänge teilen denselben Pfad.',
              diagram: trieDiagram,
            },
            {
              caption: 'Naive Suche vs. KMP vs. Rabin-Karp vs. Trie im Praxis-Vergleich.',
              diagram: {
                type: 'compare',
                title: 'String-Algorithmen im Vergleich',
                columns: [
                  {
                    title: 'KMP (Single Pattern)',
                    items: [
                      'Garantiert O(n + m) Worst-Case',
                      'Kein Zurückspringen im Text',
                      'Nutzt LPS-Prefixtabelle O(m)',
                      'Top für Worst-Case-Sicherheit',
                    ],
                  },
                  {
                    title: 'Rabin-Karp (Rolling Hash)',
                    items: [
                      'Ø O(n + m), Worst-Case O(n · m)',
                      'Fenster-Hash-Update in O(1)',
                      'Hash-Match immer verifizieren!',
                      'Top für Multi-Pattern & Plagiate',
                    ],
                  },
                  {
                    title: 'Trie (Prefix-Tree)',
                    items: [
                      'Suche & Präfix in O(m)',
                      'Unabhängig von Wortzahl N',
                      'Höherer RAM durch Kind-Maps',
                      'Top für Autocomplete & Lexika',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne Schritt für Schritt die **KMP-Prefixfunktion `lps`** für das Muster `pattern = "AABAAAB"` (Länge 7).',
            steps: [
              'Start: `lps = [0, 0, 0, 0, 0, 0, 0]`, `len = 0`, `i = 1`.',
              '`i = 1` (`A` === `pattern[0] = A`): `len` wird `1`, `lps[1] = 1`. `i = 2` (`B` !== `A`): `len` fällt auf `lps[0] = 0`, `B !== A` → `lps[2] = 0`.',
              '`i = 3` (`A` === `pattern[0]`): `len = 1`, `lps[3] = 1`. `i = 4` (`A` === `pattern[1]`): `len = 2`, `lps[4] = 2`.',
              '`i = 5` (`A` !== `pattern[2] = B`!): Jetzt der KMP-Rücksprung! `len` springt von `2` auf `lps[1] = 1`. Erneut prüfen: `pattern[5] = A === pattern[1] = A`! Treffer → `len` wird `2`, `lps[5] = 2`!',
              '`i = 6` (`B` === `pattern[2] = B`): `len` wird `3`, `lps[6] = 3` → fertiges Array **`[0, 1, 0, 1, 2, 2, 3]`**!',
            ],
            answer: '`lps("AABAAAB") = [0, 1, 0, 1, 2, 2, 3]` — berechnet in streng linearen $O(m)$ Schritten.',
            checkpoint: {
              afterStep: 3,
              question: 'Warum springt `len` bei `i = 5` (`"AABAAA"`) nicht sofort auf `0`, sondern zuerst auf `lps[len - 1] = lps[1] = 1`?',
              options: [
                'Weil der kürzere Präfix `"A"` (Länge 1) noch immer auf das nächste `"A"` passen kann — und tatsächlich ergibt `"AA"` dann `lps[5] = 2`!',
                'Weil `len` niemals kleiner als 1 werden darf',
                'Weil `B` an Index 5 steht',
              ],
              correct: 0,
              explain: 'Würde man bei Mismatch sofort auf `0` zurücksetzen, bekäme man für `"AABAAA"` fälschlich `lps[5] = 1` statt des echten längsten Präfix-Suffix `"AA"` (Länge 2)!',
            },
            whatIf: {
              question: 'Warum bleibt die `while`-Rücksprungschleife in `buildLps` insgesamt in $O(m)$ statt $O(m^2)$?',
              answer: 'Amortisierte Analyse! In jedem `for`-Schritt steigt `len` höchstens um `+1` (also maximal $m$ Erhöhungen insgesamt). Jeder `while`-Rücksprung verringert `len` um mindestens `1`, und `len` fällt nie unter `0` — also kann die `while`-Schleife über die ganze Laufzeit höchstens $m$-mal feuern → streng **$O(m)$**!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            makeLabelTask(
              'Beschrifte die fehlenden Knoten im Prefix-Tree (Trie) für „car“, „cat“ und „code“.',
              trieDiagram,
              [0, 1, 2, 5],
              ['Alle drei Wörter starten mit `c`; `car` und `cat` teilen den Präfix `c → a`, `code` zweigt nach `c → o` ab.'],
              'Im Trie speichern Kanten bzw. Knoten die einzelnen Zeichen; nur Wortenden tragen eine Wort-Markierung (`isEnd`).',
            ),
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Wie groß ist der letzte Wert `lps[4]` der KMP-Prefixfunktion für das 5-Zeichen-Muster `"ABABA"` (Länge des längsten echten Präfixes, der zugleich Suffix ist)?',
              answer: { type: 'number', value: '3', tolerance: 0 },
              hints: ['Welcher Anfang von `"ABABA"` (kürzer als 5 Zeichen!) stimmt exakt mit dem Ende überein?'],
              steps: ['Der 3-Zeichen-Präfix `"ABA"` ist identisch zum 3-Zeichen-Suffix `"ABA"` → `lps[4] = 3`!'],
            },
            {
              type: 'trace',
              afterBite: 1,
              level: 2,
              prompt: 'Verfolge die Berechnung der KMP-Prefixfunktion `lps` für das Muster `"ABAB"` Schritt für Schritt.',
              lang: 'javascript',
              code: `const p = 'ABAB';
const lps = [0, 0, 0, 0];
let len = 0;
for (let i = 1; i < p.length; i++) {
  while (len > 0 && p[i] !== p[len]) len = lps[len - 1];
  if (p[i] === p[len]) len++;
  lps[i] = len;
}`,
              steps: [
                { line: 3, vars: { i: 0, len: 0, lps: '[0,0,0,0]' }, note: 'Start mit len = 0 und lps[0] = 0.' },
                { line: 6, vars: { i: 1, len: 0, lps: '[0,0,0,0]' }, note: 'i=1 (B !== A): len bleibt 0, lps[1] = 0.' },
                { line: 6, vars: { i: 2, len: 1, lps: '[0,0,1,0]' }, note: 'i=2 (A === p[0]): len steigt auf 1, lps[2] = 1.' },
                { line: 7, vars: { i: 3, len: 2, lps: '[0,0,1,2]' }, output: '[0,0,1,2]', note: 'i=3 (B === p[1]): len steigt auf 2, lps[3] = 2 → fertig!' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'varValue', varName: 'lps', expected: '[0,0,1,0]', options: ['[0,0,1,0]', '[0,1,1,0]', '[0,0,0,0]'] },
                { stepIndex: 3, ask: 'varValue', varName: 'len', expected: '2', options: ['1', '2', '3'] },
              ],
              hints: ['Bei `i = 2` matcht `p[2] = "A"` mit `p[0] = "A"`; bei `i = 3` matcht `p[3] = "B"` mit `p[1] = "B"`.'],
              explain: 'So liefert `buildLps("ABAB")` in nur 3 Schleifendurchläufen `[0, 0, 1, 2]`.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jede Anforderung dem optimalen String-Algorithmus bzw. der optimalen Datenstruktur zu.',
              groups: ['Trie (Prefix-Tree)', 'KMP', 'Rabin-Karp (Rolling Hash)'],
              items: [
                { text: 'Suchfeld-Autocomplete über 1 Mio. Wörter nach Eingabe von 3 Buchstaben', group: 0 },
                { text: 'Garantierte O(n + m) Worst-Case-Suche eines Musters ohne Hash-Kollisionsrisiko', group: 1 },
                { text: 'Plagiatserkennung: Tausende gleich lange Text-Fingerprints gleichzeitig abgleichen', group: 2 },
                { text: 'IP-Routing-Tabelle (Longest Prefix Match in O(Bitlänge))', group: 0 },
                { text: 'Suche in extrem repetitiven DNA-Sequenzen (`"AAAA...B"`) ohne O(n·m)-Einbruch', group: 1 },
              ],
              hints: ['Präfix-Sammlung = Trie; Worst-Case-Einzelmuster = KMP; Multi-Pattern / Fingerprints = Rabin-Karp.'],
              explain: 'Jedes der drei Verfahren löst eine andere Klasse realer Text- und Suchprobleme optimal.',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: KMP-Prefixfunktion `buildLps(pattern)`',
              task: 'Implementiere `buildLps(pattern)`: Berechne das KMP-Prefix-Array `lps` (gleiche Länge wie `pattern`) in $O(m)$, wobei `lps[i]` die Länge des längsten echten Präfixes von `pattern.slice(0, i + 1)` ist, der gleichzeitig Suffix ist.',
              starter: 'function buildLps(pattern) {\n  // Nutze len und die Rücksprung-Schleife while (len > 0 && pattern[i] !== pattern[len])\n  return [];\n}\n',
              tests: [
                { call: 'buildLps("ABABA")', expected: '[0,0,1,2,3]' },
                { call: 'buildLps("AABAAAB")', expected: '[0,1,0,1,2,2,3]' },
                { call: 'buildLps("ABCD")', expected: '[0,0,0,0]' },
                { call: 'buildLps("AAAA")', expected: '[0,1,2,3]' },
              ],
              hints: [
                'Starte mit `const lps = Array(pattern.length).fill(0); let len = 0;`.',
                'In `for (let i = 1; i < pattern.length; i++)`: erst `while (len > 0 && pattern[i] !== pattern[len]) len = lps[len - 1];`, dann `if (pattern[i] === pattern[len]) len++;`, schließlich `lps[i] = len;`.',
              ],
              solution: 'function buildLps(pattern) {\n  const lps = Array(pattern.length).fill(0);\n  let len = 0;\n  for (let i = 1; i < pattern.length; i++) {\n    while (len > 0 && pattern[i] !== pattern[len]) {\n      len = lps[len - 1];\n    }\n    if (pattern[i] === pattern[len]) {\n      len++;\n    }\n    lps[i] = len;\n  }\n  return lps;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 22 ---------- */
      {
        id: 'salg-l22',
        title: 'Reguläre Ausdrücke & Endliche Automaten — DEA/NEA & Catastrophic Backtracking',
        goal: 'Deterministische und nichtdeterministische endliche Automaten (DEA/NEA) modellieren, die Grenzen regulärer Sprachen erklären, ReDoS-Angriffe durch Catastrophic Backtracking entschärfen und einen DEA in JavaScript programmieren.',
        set: makeSet('salg-l22-set', now, {
          kind: 'java',
          topic: 'Endliche Automaten (DEA/NEA) & Regex-Fallen (ReDoS)',
          intro: 'Ein einzelner 10-Zeichen-Regex hat 2019 weltweit Cloudflare-Server lahmgelegt! Wie kann eine harmlose Textprüfung 100 % CPU fressen — und wie garantieren echte **Endliche Automaten (DEA)** blitzschnelles $O(n)$?',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'ReDoS-Ausfall im API-Validator aufspüren & beheben',
            role: 'Security- & Compiler-Engineer',
            setting: 'Ein Angreifer sendet einen 32 Zeichen langen String `"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!"` an euer Login-Formular — und euer Node.js-Server friert komplett ein! Schuld ist ein einziger verschachtelter Regex.',
            goal: 'Endliche Automaten (DEA/NEA) meistern, Catastrophic Backtracking entlarven und einen garantierten O(n)-DEA schreiben.',
          },
          glossary: [
            { term: 'DEA (Deterministischer Endlicher Automat)', def: 'Zustandsmaschine (Q, Σ, δ, q0, F) mit genau einem eindeutigen Folgezustand pro Zustand und Eingabezeichen — läuft stets in O(n) Zeit und O(1) Speicher.' },
            { term: 'NEA (Nichtdeterministischer Endlicher Automat)', def: 'Erlaubt mehrere mögliche Folgezustände und ε-Übergänge; erkennt exakt dieselben regulären Sprachen wie ein DEA (Potenzmengenkonstruktion).' },
            { term: 'Reguläre Sprache', def: 'Menge aller Wörter, die von einem DEA/NEA bzw. einem echten regulären Ausdruck erkannt werden kann — ohne unbegrenztes Zählen/Stack!' },
            { term: 'Catastrophic Backtracking (ReDoS)', def: 'Exponentieller Laufzeiteinbruch O(2ⁿ) in Backtracking-Regex-Engines bei mehrdeutigen verschachtelten Quantoren wie (a+)+b.' },
          ],
          hook: {
            title: 'Erst tippen: Wie lange braucht `/^(a+)+b$/` für 30 mal `a` plus `!`?',
            text: 'In JavaScript, Python und Java arbeiten Standard-Regex-Engines per **Backtracking**. Wenn du `/^(a+)+b$/` gegen `"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!"` (30-mal `a`, am Ende `!` statt `b`) prüfst — wie viele Zerlegungen probiert die Engine etwa durch, bevor sie „kein Match“ meldet?',
            analogy: 'Wie ein Schlüsselbund, bei dem du 30 Perlen auf $2^{29}$ verschiedene Arten in Tüten aufteilst, nur um jedes Mal festzustellen, dass ganz am Ende das `b` fehlt!',
            check: {
              type: 'choice',
              q: 'Wie viele Backtracking-Pfade testet `/^(a+)+b$/` auf 30-mal `a` + `!` ungefähr?',
              options: [
                'Nur 30 Schritte ($O(n)$)',
                'Über **500 Millionen** Pfade ($\\approx 2^{29}$, exponentiell!)',
                'Genau 900 Schritte ($O(n^2)$)',
              ],
              correct: 1,
              why: 'Weil `(a+)+` eine Folge aus $n$ `a`s auf $2^{n-1}$ verschiedene Arten gruppieren kann, explodiert Backtracking beim fehlenden `b` auf **$O(2^n)$** — ein klassischer **ReDoS** (*Regular Expression Denial of Service*)!',
            },
          },
          bites: [
            {
              title: 'Deterministische Endliche Automaten (DEA): Garantiert O(n) Zeit & O(1) Speicher',
              text: 'Ein **DEA (DFA)** ist das schlichteste, zuverlässigste Rechenmodell der Informatik: Er hat eine **endliche Menge von Zuständen $Q$**, einen **Startzustand $q_0$**, eine Menge **akzeptierender Endzustände $F$** und eine eindeutige **Übergangsfunktion $\\delta(q, c)$**. Er liest die Eingabe genau einmal Zeichen für Zeichen von links nach rechts und wechselt pro Zeichen in $O(1)$ den Zustand — fertig! Laufzeit: **streng $O(n)$**, Speicher: **$O(1)$** (merkt sich immer nur den *einen* aktuellen Zustand!). Deshalb sind DEAs das Fundament von Lexern (Tokenizer in Compilern), Netzwerk-Protokollen und Hardware-Steuerungen.',
              analogy: 'Wie ein Fahrkartenautomat oder ein Drehkreuz: Er kennt nur wenige feste Zustände („gesperrt“, „Münze drin“, „offen“) und weiß bei jeder Taste eindeutig, wohin er schaltet.',
              takeaway: 'Ein DEA liest jedes Zeichen genau einmal mit eindeutigem Übergang → **garantiertes $O(n)$**, niemals Backtracking!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie viel Zusatzspeicher braucht ein DEA beim Prüfen einer 10 Gigabyte langen Textdatei?',
                options: [
                  '$O(1)$ — er speichert jederzeit nur seinen einen aktuellen Zustand!',
                  '$O(n)$ — er muss die gesamten 10 GB im RAM puffern',
                  '$O(\\log n)$ — für einen Binärbaum',
                ],
                correct: 0,
                why: 'Genau das macht endliche Automaten so radikal effizient für Streaming, Lexer und Router: Der Zustand ist eine einzige kleine Zahl in $O(1)$!',
              },
            },
            {
              title: 'NEA, Potenzmengenkonstruktion & die Grenze regulärer Sprachen',
              text: 'Ein **NEA (NFA)** lockert die Regeln: Pro Zeichen darf es **mehrere** (oder null) Übergänge sowie spontane **$\\varepsilon$-Übergänge** (ohne Zeichen zu lesen) geben; ein Wort wird akzeptiert, wenn *mindestens ein* Pfad in einem Endzustand landet. Überraschung der theoretischen Informatik: **NEAs sind nicht mächtiger als DEAs!** Per **Potenzmengenkonstruktion** (jeder DEA-Zustand entspricht der *Menge* aktuell aktiver NEA-Zustände) lässt sich jeder NEA in einen äquivalenten DEA verwandeln — allerdings kann die Zustandszahl im Worst-Case auf $2^{|Q|}$ wachsen. Und was können **weder DEA noch NEA**? Unbegrenzt zählen! Die Sprache $a^n b^n$ oder **beliebig tief verschachtelte Klammern** `((()))` ist **nicht regulär** (Pumping-Lemma), weil ein Automat mit nur $|Q|$ Zuständen keinen unbegrenzten Stack besitzt!',
              analogy: 'Ein Automat mit 10 Zuständen kann nicht bis 1.000.000 zählen, ob genauso viele öffnende wie schließende Klammern da waren — dafür brauchst du einen Kellerautomaten (Stack / Parser)!',
              takeaway: 'DEA und NEA erkennen exakt dieselben **regulären Sprachen**; beliebig tief verschachtelte Klammern oder HTML-Tags sind *nicht* regulär (brauchen einen Stack/Parser!).',
              check: {
                type: 'tf',
                statement: 'Mit einem rein regulären Ausdruck (entspricht DEA/NEA ohne Erweiterungen) kann man prüfen, ob beliebig tief verschachtelte Klammern `(((())))` korrekt balanciert sind.',
                answer: false,
                why: 'Falsch! Beliebig tiefe Verschachtelung erfordert unbegrenztes Zählen (Kellerautomat / Stack, kontextfreie Grammatik) — ein endlicher Automat hat nur endlich viele Zustände!',
              },
            },
            {
              title: 'Regex-Fallen & Catastrophic Backtracking (ReDoS) entschärfen',
              text: 'Warum können reale Regexes in JavaScript, Python oder Java plötzlich einfrieren, obwohl ein DEA immer $O(n)$ läuft? Weil diese Sprachen **Backtracking-Engines** verwenden (um Features wie Backreferences `\\1` zu unterstützen)! Sobald ein Muster **überlappende, mehrdeutige Wiederholungen** enthält — klassisch `(a+)+`, `(a|aa)+` oder `([a-z]+)*$` — probiert Backtracking bei einem Mismatch exponentiell viele Aufteilungen ($O(2^n)$). Die Gegenmittel: **(1)** Verschachtelte Quantoren vereinfachen (`(a+)+b` → schlicht `a+b`!). **(2)** Alternativen disjunkt halten (keine überlappenden Zeichenklassen!). **(3)** Für unkontrollierte Nutzereingaben **lineare Automaten-Engines** wie Googles **RE2** oder Rusts **`regex`**-Crate (Thompson-NFA-Simulation in garantiert **$O(n \\cdot m)$**) einsetzen!',
              analogy: 'Thompson-NFA-Simulation (RE2) verfolgt alle aktiven Zustände *parallel* in einer kleinen Zustandsmenge statt sie einzeln im Kreis durchzuprobieren — damit ist ReDoS mathematisch unmöglich!',
              takeaway: 'Niemals verschachtelte oder überlappende Quantoren wie `(a+)+` auf Nutzereingaben loslassen — vereinfachen oder RE2/Automaten-Engine nutzen!',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'gap',
                prompt: 'Wenn ein regulärer Ausdruck mit verschachtelten Quantoren wie `(a+)+b` eine Backtracking-Engine auf eine exponentielle Laufzeit $O(2^n)$ zwingt, nennt man diese Sicherheitslücke {{1}}.',
                answer: ['ReDoS', 'Catastrophic Backtracking'],
                options: ['ReDoS', 'SQL-Injection', 'Buffer Overflow', 'Path Compression'],
                why: '**ReDoS** (*Regular Expression Denial of Service*) entsteht durch Catastrophic Backtracking — eine einzige bösartige Eingabe legt den gesamten Thread lahm!',
              },
            },
          ],
          figures: [
            {
              caption: 'DEA für alle Wörter über {a, b}, die auf „ab“ enden: Start q0, nach „a“ in q1, nach „ab“ im Endzustand q2.',
              diagram: {
                type: 'model',
                title: 'DEA für Endung „ab“ (q2 = akzeptierend)',
                nodes: ['q0 (Start)', 'q1 (endet auf a)', 'q2 (OK: endet auf ab)'],
                links: [
                  { from: 'q0 (Start)', to: 'q1 (endet auf a)', label: 'a' },
                  { from: 'q1 (endet auf a)', to: 'q2 (OK: endet auf ab)', label: 'b' },
                  { from: 'q2 (OK: endet auf ab)', to: 'q1 (endet auf a)', label: 'a' },
                  { from: 'q2 (OK: endet auf ab)', to: 'q0 (Start)', label: 'b' },
                ],
                highlight: 'q2 (OK: endet auf ab)',
              },
            },
            {
              caption: 'Automaten-Engine (DEA / Thompson-NFA wie RE2) vs. klassische Backtracking-Engine (JS / Python / Java).',
              diagram: {
                type: 'compare',
                title: 'Thompson-NFA / DEA vs. Backtracking-Regex',
                columns: [
                  {
                    title: 'DEA / Thompson-NFA (RE2, Rust)',
                    items: [
                      'Garantiert O(n) bzw. O(n · m)',
                      'Immun gegen ReDoS!',
                      'Verfolgt Zustandsmenge parallel',
                      'Keine Backreferences (\\1)',
                    ],
                  },
                  {
                    title: 'Backtracking-Engine (JS, Py, Java)',
                    items: [
                      'Worst-Case O(2ⁿ) bei (a+)+!',
                      'Anfällig für ReDoS-Angriffe',
                      'Unterstützt Lookarounds & \\1',
                      'Muster müssen eindeutig bleiben',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Simuliere den DEA für „Wort über `{a, b}` endet auf `ab`“ (Zustände `q0` Start, `q1` letztes Zeichen `a`, `q2` Endzustand `ab`) für die Eingabe `"aabab"`.',
            steps: [
              'Start im Zustand `q0`.',
              'Zeichen 1 = `a`: `δ(q0, a) = q1`. Zeichen 2 = `a`: `δ(q1, a) = q1` (bleibt in `q1`, weil das letzte Zeichen immer noch `a` ist!).',
              'Zeichen 3 = `b`: `δ(q1, b) = q2` (aktuell endet `"aab"` auf `ab`!).',
              'Zeichen 4 = `a`: `δ(q2, a) = q1` (Endzustand verlassen, neues letztes Zeichen ist `a`).',
              'Zeichen 5 = `b`: `δ(q1, b) = q2` → Eingabe zu Ende und wir stehen im akzeptierenden Zustand **`q2`** → **Akzeptiert (`true`)**!',
            ],
            answer: 'Zustandsfolge `q0 → q1 → q1 → q2 → q1 → q2` → akzeptiert (`true`) nach exakt 5 Schritten ($O(n)$)!',
            checkpoint: {
              afterStep: 1,
              question: 'Warum bleibt der Automat in Zustand `q1`, wenn ein zweites `a` gelesen wird (`δ(q1, a) = q1`), statt nach `q0` zurückzufallen?',
              options: [
                'Weil das Wort (z. B. `"aa"`) immer noch mit `a` endet — kommt als Nächstes ein `b`, ergibt `"aab"` sofort das gültige Ende `"ab"`!',
                'Weil `q0` keine `b`-Kante hat',
                'Weil DEAs nie in `q0` zurückkehren dürfen',
              ],
              correct: 0,
              explain: 'Würde `δ(q1, a)` nach `q0` gehen, würde der Automat `"aab"` fälschlich ablehnen! Der Zustand codiert stets das längste passende Präfix von `"ab"`.',
            },
            whatIf: {
              question: 'Was passiert mit der Eingabe `"ababa"`?',
              answer: 'Nach `"abab"` steht der Automat in `q2`, das letzte `a` wechselt in `q1` (nicht akzeptierend!) → **Abgelehnt (`false`)**!',
            },
          },
          labs: [
            {
              type: 'regex',
              pattern: '^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$',
              flags: 'gmi',
              sample: 'ada@merkora.de\nmax.mustermann@uni-berlin.de\nfalsch@@test\nohne-tld@localhost',
              ask: 'Teste den E-Mail-Regex im RegEx-Labor: Warum gibt es hier keine verschachtelten Quantoren — und welche Zeilen werden exakt gematcht?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'connect',
              afterBite: 0,
              level: 1,
              prompt: 'Verdrahte die 4 Zustandswechsel (ohne Selbstschleifen) des DEA für „Wort über {a, b} endet auf `ab`“!',
              nodes: [
                { id: 'q0', label: 'q0 (Start)', role: 'Start' },
                { id: 'q1', label: 'q1 (Ende: a)', role: 'Zwischen' },
                { id: 'q2', label: 'q2 (Ende: ab)', role: 'Akzeptiert' },
              ],
              edgeKinds: [
                { id: 'a', label: 'liest a', tone: 'primary' },
                { id: 'b', label: 'liest b', tone: 'accent' },
              ],
              expected: [
                { from: 'q0', to: 'q1', kind: 'a' },
                { from: 'q1', to: 'q2', kind: 'b' },
                { from: 'q2', to: 'q1', kind: 'a' },
                { from: 'q2', to: 'q0', kind: 'b' },
              ],
              hints: ['Jedes `a` führt in `q1` (auch von `q2`!); ein `b` aus `q1` führt ins Ziel `q2`, ein `b` aus `q2` wirft zurück nach `q0`!'],
              explain: 'Zusammen mit den beiden Selbstschleifen `q0 --b--> q0` und `q1 --a--> q1` ist die Übergangstabelle des DEA vollständig deterministisch.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 1,
              prompt: 'Ein Entwickler prüft Benutzernamen (Buchstaben + abschließende Ziffer) per Regex in Node.js — eine der Zeilen öffnet eine gefährliche **ReDoS-Lücke**! Finde sie und wähle den Fix.',
              steps: [
                'const input = req.body.username;',
                'if (typeof input !== "string") return false;',
                'const re = /^([a-z]+)+[0-9]$/;',
                'return re.test(input);',
              ],
              errorIndex: 2,
              fixes: [
                'Der verschachtelte Quantor `([a-z]+)+` verursacht Catastrophic Backtracking ($O(2^n)$) bei fehlender Ziffer → einfach zu `/^[a-z]+[0-9]$/` vereinfachen!',
                'Zeile 4 muss `input.test(re)` schreiben.',
                'Man darf `$` am Ende eines Regex nie verwenden.',
              ],
              correctFix: 0,
              hints: ['Suche nach einem Quantor `+` oder `*` direkt *innerhalb* einer Gruppe mit einem weiteren `+` oder `*`!'],
              explain: '`([a-z]+)+` beschreibt exakt dieselbe Sprache wie `[a-z]+`, treibt Backtracking-Engines bei `"aaaaaaaaaaaaaaaaaaaaaaaaaa!"` aber in $O(2^n)$!',
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 2,
              prompt: 'Vervollständige die Grundlagen zu Endlichen Automaten und regulären Sprachen.',
              text: 'Ein {{1}} besitzt für jeden Zustand und jedes Eingabezeichen genau einen eindeutigen Folgezustand und läuft daher garantiert in $O(n)$ Zeit und $O(1)$ Speicher. Jeder {{2}} lässt sich per Potenzmengenkonstruktion in einen gleichwertigen DEA umwandeln. Beide erkennen genau die {{3}} Sprachen — beliebig tief verschachtelte Klammern dagegen erfordern einen {{4}}.',
              gaps: [['DEA', 'DFA'], ['NEA', 'NFA'], ['regulären', 'regulaeren'], ['Stack', 'Kellerautomaten']],
              distractors: ['Min-Heap', 'Trie', 'NP-vollständigen'],
              hints: ['Denk an die Abkürzungen für deterministische vs. nichtdeterministische Automaten und was für beliebig tiefe Klammern fehlt.'],
              explain: 'DEA und NEA sind ausdrucksgleich (reguläre Sprachen); für verschachtelte Strukturen (kontextfreie Sprachen) braucht man einen Stack.',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Welche Aussagen über Automaten und reguläre Ausdrücke treffen zu? (Wähle alle richtigen)',
              options: [
                'Ein DEA verarbeitet eine Eingabe der Länge $n$ garantiert in $O(n)$ Zeit und $O(1)$ Zusatzspeicher.',
                'Die Sprache $a^n b^n$ (genauso viele `a`s wie `b`s für beliebiges $n$) ist *nicht* regulär und kann von keinem DEA erkannt werden.',
                'Verschachtelte Quantoren wie `(a+)+b` können in Backtracking-Regex-Engines zu exponentieller Laufzeit (ReDoS) führen.',
                'NEAs können streng mehr Sprachen erkennen als DEAs (inkl. beliebig tief verschachteltem HTML).',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Was beweist die Potenzmengenkonstruktion über die Ausdrucksstärke von NEA vs. DEA?'],
              explain: 'NEAs sind *nicht* mächtiger als DEAs — jeder NEA lässt sich in einen äquivalenten DEA überführen! Beide erkennen nur reguläre Sprachen.',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Deterministischer Endlicher Automat (DEA) in O(n)',
              task: 'Implementiere `runDfaEndsWithAb(str)` ohne `endsWith` und ohne RegExp — als echten **DEA** mit Zuständen `0` (Start), `1` (letztes Zeichen `a`) und `2` (akzeptierend: endet auf `ab`) über dem Alphabet `{a, b}` (andere Zeichen werfen zurück nach `0`). Gib `true` zurück, wenn der Automat im Zustand `2` endet, sonst `false`.',
              starter: 'function runDfaEndsWithAb(str) {\n  // Verfolge state (0, 1 oder 2) Zeichen für Zeichen in einer Schleife\n  return false;\n}\n',
              tests: [
                { call: 'runDfaEndsWithAb("ab")', expected: 'true' },
                { call: 'runDfaEndsWithAb("aaabab")', expected: 'true' },
                { call: 'runDfaEndsWithAb("abba")', expected: 'false' },
                { call: 'runDfaEndsWithAb("a")', expected: 'false' },
                { call: 'runDfaEndsWithAb("xab")', expected: 'true' },
              ],
              hints: [
                'Initialisiere `let state = 0;` und durchlaufe `for (const ch of str)`.',
                'Übergänge: Ist `ch === "a"`, wechselt jeder Zustand (`0`, `1`, `2`) in `1`! Ist `ch === "b"`, wechselt `1` in `2` und `0`/`2` in `0`! Andere Zeichen setzen `state = 0`.',
              ],
              solution: 'function runDfaEndsWithAb(str) {\n  let state = 0;\n  for (const ch of str) {\n    if (ch === "a") {\n      state = 1;\n    } else if (ch === "b") {\n      state = state === 1 ? 2 : 0;\n    } else {\n      state = 0;\n    }\n  }\n  return state === 2;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 23 ---------- */
      {
        id: 'salg-l23',
        title: 'Berechenbarkeit & Komplexitätsklassen — P vs. NP, Reduktionen & Approximationen',
        goal: 'Unentscheidbare Probleme (Halteproblem) von P und NP abgrenzen, NP-Vollständigkeit und Polynomialzeit-Reduktionen korrekt anwenden und praxistaugliche Approximations- und Solver-Strategien wählen.',
        set: makeSet('salg-l23-set', now, {
          kind: 'java',
          topic: 'Berechenbarkeit, P vs. NP, Reduktionen & Approximationen',
          intro: 'Manche Probleme sind nicht „nur noch nicht schnell gelöst“ — sie sind **mathematisch unlösbar** (Halteproblem) oder gehören zur berühmtesten Millionen-Dollar-Frage der Informatik: **P vs. NP**!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Realitätscheck für ein 500-Stopps-Routenoptimierungs-Angebot',
            role: 'Principal-Algorithmiker:in',
            setting: 'Euer Vertrieb verspricht einem Logistik-Kunden, jede Nacht die **garantiert absolut kürzeste** LKW-Rundreise über 500 Kunden (TSP) in unter 50 Millisekunden exakt zu berechnen! Du musst der Geschäftsführung klar erklären, was möglich ist — und was nicht.',
            goal: 'P, NP, NP-vollständig und unentscheidbar glasklar trennen, Reduktionsrichtungen beherrschen und realistische Approximationen vorschlagen.',
          },
          glossary: [
            { term: 'Halteproblem', def: 'Von Alan Turing 1936 bewiesen unentscheidbares Problem: Es gibt keinen allgemeinen Algorithmus, der für jedes Programm entscheidet, ob es jemals anhält.' },
            { term: 'Klasse P', def: 'Alle Entscheidungsprobleme, die von einem deterministischen Algorithmus in Polynomialzeit O(n^k) gelöst werden können.' },
            { term: 'Klasse NP', def: 'Alle Entscheidungsprobleme, für die eine gegebene Lösung (Zertifikat) in Polynomialzeit verifiziert werden kann (nicht: „nicht-polynomiell“!).' },
            { term: 'NP-vollständig (NPC)', def: 'Probleme in NP, die zugleich NP-schwer sind: Jedes Problem in NP lässt sich in Polynomialzeit auf sie reduzieren (z. B. SAT, 3-SAT, TSP-Entscheidung).' },
          ],
          hook: {
            title: 'Erst tippen: Wofür steht das „NP“ in „P vs. NP“ eigentlich?',
            text: 'Eines der hartnäckigsten Missverständnisse in der Informatik — selbst unter Entwickler:innen! Wofür steht die Abkürzung **NP** korrekt?',
            analogy: 'Ein kniffliges Sudoku selbst zu lösen ist schwer — aber wenn dir jemand ein ausgefülltes Sudoku hinlegt, prüfst du in Sekunden, ob es stimmt! Genau diese schnelle *Prüfbarkeit* definiert NP.',
            check: {
              type: 'choice',
              q: 'Was bedeutet **NP** in der Komplexitätstheorie wirklich?',
              options: [
                '„Nicht-polynomiell“ (alle Probleme, die exponentiell lange dauern)',
                '„Nichtdeterministisch polynomiell“ — Lösungen sind in Polynomialzeit **verifizierbar** (und $P \\subseteq NP$!)',
                '„Nur Primzahlen“',
              ],
              correct: 1,
              why: 'NP heißt **nicht** „nicht-polynomiell“! Im Gegenteil: Jedes schnelle Problem aus **P** (z. B. Sortieren) liegt auch in **NP** ($P \\subseteq NP$)!',
            },
          },
          bites: [
            {
              title: 'Grenzen der Berechenbarkeit: Das Halteproblem (Alan Turing, 1936)',
              text: 'Bevor wir fragen, wie *schnell* ein Computer etwas lösen kann, fragen wir: Gibt es Probleme, die **kein Algorithmus der Welt jemals lösen kann** — selbst mit unendlicher Rechenzeit? Ja! Das berühmteste Beispiel ist Alan Turings **Halteproblem**: Schreibe eine Funktion `halts(prog, input)`, die für *jedes* Programm `prog` sicher `true` (hält an) oder `false` (Endlosschleife) liefert. Der geniale **Widerspruchsbeweis**: Angenommen `halts` existiere. Dann baue das fiese Paradox-Programm `paradox(p)`: *„Wenn `halts(p, p)` `true` sagt, geh in eine Endlosschleife; sonst halte sofort an!“* Was passiert bei `paradox(paradox)`? Hält es an → laut `halts` muss es endlos laufen! Läuft es endlos → laut `halts` muss es anhalten! **Widerspruch!** Also kann `halts` niemals existieren — das Halteproblem ist **unentscheidbar**!',
              analogy: 'Wie der Satz „Dieser Satz ist falsch“: Egal ob du ihn für wahr oder falsch hältst, sofort entsteht ein logischer Widerspruch — genau so zerstört `paradox(paradox)` jeden universellen Endlosschleifen-Detektor!',
              takeaway: 'Ein perfekter allgemeiner Endlosschleifen-Detektor (Halteproblem) ist **mathematisch unmöglich** — deshalb können Compiler/Linter Endlosschleifen nur konservativ annähern!',
              check: {
                type: 'choice',
                q: 'Warum beweist das Halteproblem eine prinzipielle Grenze aller Programmiersprachen (nicht nur langsamer Hardware)?',
                options: [
                  'Weil ein perfekter allgemeiner Terminierungs-Prüfer zu einem logischen Widerspruch führt — egal wie schnell der Computer ist',
                  'Weil heutige CPUs noch zu wenige Kerne haben',
                  'Weil JavaScript keine Schleifen zählen kann',
                ],
                correct: 0,
                why: 'Unentscheidbarkeit ist keine Hardware-Frage, sondern eine logische Unmöglichkeit für jedes Turing-vollständige System!',
              },
            },
            {
              title: 'P vs. NP, NP-Vollständigkeit & die richtige Richtung der Reduktion',
              text: '**P** enthält alle Probleme, die wir in Polynomialzeit $O(n^k)$ *lösen* können (Sortieren, BFS, Dijkstra, MST). **NP** enthält alle Probleme, deren vorgeschlagene Lösung (**Zertifikat**) wir in Polynomialzeit *prüfen* können (z. B. prüfen, ob eine Belegung eine SAT-Formel wahr macht, oder ob eine gegebene TSP-Tour kürzer als `K` km ist!). Klar gilt $P \\subseteq NP$ — ob $P = NP$ gilt, ist das berühmteste offene Millennium-Problem (1 Mio. $ Preisgeld; fast alle Forscher glauben $P \\neq NP$). Die „Endgegner“ in NP sind die **NP-vollständigen** Probleme (**SAT** — Satz von Cook-Levin, **3-SAT**, **TSP-Entscheidung**, **Clique**, **0/1-Rucksack**): Um zu beweisen, dass ein neues Problem $B$ **NP-schwer** ist, reduzierst du ein **bekanntes** NP-vollständiges Problem $A$ in Polynomialzeit auf $B$ (**$A \\le_p B$**): *„Könnte ich $B$ schnell lösen, könnte ich damit auch das berüchtigte $A$ schnell lösen — also ist $B$ mindestens so schwer wie $A$!“*',
              analogy: 'Wenn du zeigst: „Wer Problem B lösen kann, kann damit sofort 3-SAT knacken“ ($\\text{3-SAT} \\le_p B$), dann ist Problem B bewiesenermaßen mindestens so hart wie 3-SAT!',
              takeaway: 'Beweis der NP-Schwere von $B$: Reduziere **bekanntes NPC-Problem $A$ → neues Problem $B$** ($A \\le_p B$) — niemals andersherum!',
              pitfall: 'Verwechsle niemals die Reduktionsrichtung! Wenn du dein neues Problem $B$ auf SAT reduzierst ($B \\le_p \\text{SAT}$), beweist das nur, dass $B$ *höchstens* so schwer wie SAT ist (also in NP liegt) — nicht, dass $B$ NP-schwer ist!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du willst beweisen, dass ein neues Entscheidungsproblem $X$ **NP-schwer** ist. In welche Richtung musst du eine Polynomialzeit-Reduktion konstruieren?',
                options: [
                  'Von einem **bekannten NP-vollständigen Problem** (z. B. 3-SAT) auf $X$: $\\text{3-SAT} \\le_p X$',
                  'Von $X$ auf 3-SAT: $X \\le_p \\text{3-SAT}$',
                  'Von $X$ auf Merge Sort: $X \\le_p \\text{Sort}$',
                ],
                correct: 0,
                why: '$\\text{3-SAT} \\le_p X$ zeigt: Ein schneller Löser für $X$ würde automatisch auch 3-SAT schnell lösen → also ist $X$ mindestens so schwer wie 3-SAT (NP-schwer)!',
              },
            },
            {
              title: 'Praxis-Waffen gegen NP-Härte: Approximation, Heuristiken & Solver',
              text: 'Ein Problem ist NP-vollständig — werfen wir also das Handtuch? Keineswegs! In der Praxis gibt es **vier starke Auswege**: **(1) Approximationsalgorithmen** mit mathematischer Gütegarantie: Für das **metrische TSP** (Dreiecksungleichung gilt, z. B. echte Straßenkarten!) baut man in $O(E \\log E)$ einfach einen **Minimalen Spannbaum (MST)** und läuft ihn per Pre-Order ab — das ist **garantiert höchstens 2-mal so lang** wie die weltbeste Optimalroute (2-Approximation; Christofides schafft sogar 1,5)! **(2) Heuristiken & Metaheuristiken** (2-Opt, Simulated Annealing, Genetische Algorithmen): liefern bei 500 Stopps in Millisekunden Routen innerhalb von 1–2 % des Optimums. **(3) Parametrisierte Algorithmen (FPT) / Branch-and-Bound:** schnell, wenn ein Parameter $k$ klein bleibt. **(4) Moderne SAT-/ILP-Solver** (z. B. Z3, Gurobi): knacken dank klugem Pruning oft Millionen Variablen in Sekunden!',
              analogy: 'Statt 10 Milliarden Jahre auf die 100,00 %-Optimalroute zu warten, fährst du mit einer in 20 ms berechneten 99 %-Route sofort los — und sparst Geld und Zeit!',
              takeaway: 'NP-schwer heißt nicht „aufgeben“, sondern: auf **Approximation (mit Faktor-Garantie)**, **Heuristiken**, **FPT** oder **SAT/ILP-Solver** umsteigen!',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Über einen Minimalen Spannbaum (MST) und Pre-Order-Durchlauf lässt sich für das metrische TSP in Polynomialzeit eine garantierte {{1}}-Approximation berechnen (höchstens doppelt so lang wie das Optimum).',
                answer: ['2'],
                options: ['2', '10', '0.5', 'n'],
                why: 'Da $\\text{MST} \\le \\text{OPT}$ gilt und das doppelte Ablaufen des MST die Länge $2 \\cdot \\text{MST}$ hat, verkürzt direktes Abkürzen (Dreiecksungleichung) die Tour auf $\\le 2 \\cdot \\text{OPT}$!',
              },
            },
          ],
          figures: [
            {
              caption: 'Komplexitätsklassen (unter der Annahme P ≠ NP): NP-vollständig ist exakt die Schnittmenge aus NP und NP-schwer!',
              diagram: {
                type: 'venn',
                title: 'NP, NP-schwer & NP-vollständig (Schnittmenge!)',
                sets: [
                  {
                    label: 'NP (polynomiell verifizierbar)',
                    items: ['P ⊆ NP (Sortieren, BFS, Dijkstra, MST)', 'NP-intermediär (vermutlich Faktorisierung)'],
                  },
                  {
                    label: 'NP-schwer (mind. so schwer wie NP)',
                    items: ['TSP-Optimierung (kürzeste Tour)', 'Halteproblem (sogar unentscheidbar!)'],
                  },
                ],
                shared: ['NP-vollständig (NPC): SAT, 3-SAT, Clique, TSP-Entscheidung, 0/1-Knapsack'],
              },
            },
            {
              caption: 'Vier bewährte Praxis-Strategien für den Umgang mit NP-harten Problemen im Engineering.',
              diagram: {
                type: 'table',
                title: 'Praxis-Strategien gegen NP-Härte',
                headers: ['Strategie', 'Garantie', 'Typisches Beispiel'],
                rows: [
                  ['Approximation', 'Feste Güte (z. B. ≤ 2 · OPT)', 'Metrisches TSP via MST / Christofides'],
                  ['Heuristik', 'Keine Garantie, sehr schnell', '2-Opt-Routenverbesserung, Greedy'],
                  ['Branch-and-Bound', 'Exakt, oft schnell durch Pruning', 'Kleine/mittlere Optimierungsprobleme'],
                  ['SAT / ILP-Solver', 'Exakt für echte Instanzen', 'Paketmanager, Stundenpläne, Z3'],
                ],
              },
            },
          ],
          example: {
            problem: 'Beweise anschaulich, warum der **MST-Pre-Order-Algorithmus** für das metrische TSP (Städte in der Ebene, Dreiecksungleichung $d(A, C) \\le d(A, B) + d(B, C)$) eine garantierte **2-Approximation** ist!',
            steps: [
              'Entfernst du aus der *wahren optimalen* TSP-Rundreise $\\text{OPT}$ eine einzige Kante, entsteht ein einfacher Pfad durch alle Städte — also ein gültiger Spannbaum! Daher gilt zwingend: $\\text{Gewicht(MST)} \\le \\text{OPT}$.',
              'Berechne in $O(E \\log E)$ den Minimalen Spannbaum (MST) per Kruskal oder Prim.',
              'Verdopple gedanklich jede MST-Kante (Hin- und Rückweg per DFS-Pre-Order): Dieser geschlossene Rundweg besucht alle Städte und hat die exakte Länge $2 \\cdot \\text{Gewicht(MST)} \\le 2 \\cdot \\text{OPT}$.',
              'Überspringe bereits besuchte Städte direkt zum nächsten unbesuchten Pre-Order-Knoten (*Shortcutting*): Wegen der **Dreiecksungleichung** wird der Weg dabei niemals länger, sondern nur kürzer!',
              'Ergebnis: Eine gültige TSP-Rundreise in Polynomialzeit mit garantierter Länge $\\le 2 \\cdot \\text{OPT}$!',
            ],
            answer: 'Garantierte **2-Approximation** in Polynomialzeit: $\\text{Tour} \\le 2 \\cdot \\text{MST} \\le 2 \\cdot \\text{OPT}$!',
            checkpoint: {
              afterStep: 0,
              question: 'Warum ist das Gewicht des Minimalen Spannbaums (MST) garantiert **kleiner oder gleich** der kürzesten TSP-Rundreise $\\text{OPT}$?',
              options: [
                'Weil jede TSP-Rundreise minus 1 Kante ein Spannbaum ist — und der MST per Definition der *leichteste* aller Spannbäume ist!',
                'Weil ein MST immer doppelt so viele Kanten hat wie eine Rundreise',
                'Weil TSP negative Kanten benutzt',
              ],
              correct: 0,
              explain: 'Dieser 1-Satz-Beweis ($\text{OPT} - 1\text{ Kante} = \text{Spannbaum} \ge \text{MST}$) ist einer der elegantesten Beweise der Algorithmik!',
            },
            whatIf: {
              question: 'Gilt diese 2-Approximation auch für ein **allgemeines** (nicht-metrisches) TSP ohne Dreiecksungleichung?',
              answer: 'Nein! Ohne Dreiecksungleichung kann das Abkürzen über eine direkte Kante beliebig viel teurer sein — tatsächlich ist bewiesen, dass allgemeines TSP nicht einmal auf irgendeinen konstanten Faktor approximierbar ist (sofern $P \\neq NP$)!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jedes Problem seiner korrekten Komplexitäts- bzw. Berechenbarkeitsklasse zu.',
              groups: ['In P (polynomiell lösbar)', 'NP-vollständig (NPC)', 'Unentscheidbar'],
              items: [
                { text: 'Kürzeste Wege mit Dijkstra bei w ≥ 0', group: 0 },
                { text: '3-SAT (Erfüllbarkeit einer booleschen KNF-Formel mit 3 Literalen pro Klausel)', group: 1 },
                { text: 'Halteproblem (entscheiden, ob beliebiges Programm terminiert)', group: 2 },
                { text: 'Minimaler Spannbaum (Kruskal / Prim)', group: 0 },
                { text: 'TSP-Entscheidungsproblem (Existiert Rundreise mit Länge ≤ K?)', group: 1 },
                { text: 'Prüfen, ob ein Graph 2-färbbar (bipartit) ist per BFS', group: 0 },
              ],
              hints: ['BFS/Dijkstra/MST sind schnell in P; 3-SAT & TSP-Entscheidung sind klassische NPC-Probleme; das Halteproblem ist unentscheidbar!'],
              explain: 'Achtung bei Graph-Färbung: 2-Färbung liegt in **P** (einfaches BFS!), aber schon **3-Färbung** ist **NP-vollständig**!',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Du möchtest mathematisch beweisen, dass ein neues Entscheidungsproblem `Q` **NP-vollständig** ist. Welche zwei Nachweise sind dafür genau erforderlich?',
              answer: {
                type: 'choice',
                value: '(1) Q liegt in NP UND (2) ein bekanntes NPC-Problem A lässt sich in Polynomialzeit auf Q reduzieren (A ≤p Q)',
                options: [
                  '(1) Q liegt in NP UND (2) ein bekanntes NPC-Problem A lässt sich in Polynomialzeit auf Q reduzieren (A ≤p Q)',
                  '(1) Q liegt in P UND (2) Q lässt sich auf 3-SAT reduzieren (Q ≤p 3-SAT)',
                  'Es genügt zu zeigen, dass der eigene Brute-Force-Code für Q exponentiell läuft',
                  'Es genügt zu zeigen, dass Q nicht unentscheidbar ist',
                ],
              },
              hints: ['NP-vollständig = in NP + NP-schwer (Reduktion *vom* bekannten NPC-Problem *zum* neuen Problem!).'],
              steps: ['1. Zertifikat in Polynomialzeit prüfbar ($Q \\in NP$). 2. Reduktion $A \\le_p Q$ von einem bekannten NPC-Problem $A$ beweist NP-Schwere.'],
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Exponentielle Mauer bei NP-vollständigen Problemen: Ein naiver 3-SAT-Löser prüft alle $2^n$ Belegungen. Dein Server schafft maximal **1.000.000 Belegungen** pro Anfrage. Stelle die Variablenzahl `n` gerade so hoch ein, dass das Budget eingehalten wird (`≤ 1.000.000`)!',
              expr: '2^n',
              vars: [{ name: 'n', label: 'Variablen n', min: 5, max: 30, step: 1, init: 25 }],
              result: { label: 'Belegungen', unit: 'Tests' },
              plot: { xVar: 'n', min: 5, max: 25 },
              goal: { kind: 'below', value: 1000000, claim: 'Bei 2^n ist schon ab n = 20 die Millionen-Grenze überschritten!' },
              predictFirst: {
                q: 'Was passiert mit $2^n$, wenn nur **eine einzige** Variable hinzukommt (`n` → `n + 1`)?',
                options: [
                  'Die Anzahl der Belegungen verdoppelt sich sofort!',
                  'Es kommt genau 1 Belegung hinzu',
                  'Die Anzahl wächst um 10 %',
                ],
                correct: 0,
                },
              hints: ['$2^{19} = 524.288 \\le 1.000.000$, aber $2^{20} = 1.048.576 > 1.000.000$!'],
              explain: 'Schon bei winzigen `n = 20` sprengt $2^n$ eine Million Prüfungen — und bei `n = 60` reichen nicht einmal alle Computer der Erde!',
            },
            {
              type: 'estimate',
              afterBite: 1,
              level: 2,
              prompt: 'Wie viele Wahrheitsbelegungen ($2^{20}$) muss eine naive Vollsuche für eine SAT-Formel mit nur `n = 20` booleschen Variablen insgesamt durchprobieren?',
              min: 0,
              max: 2000000,
              step: 50000,
              unit: 'Belegungen',
              answer: 1048576,
              tolerance: 100000,
              hints: ['Nutze die Faustregel $2^{10} = 1.024 \\approx 10^3$, also $2^{20} = (2^{10})^2 \\approx 10^6$!'],
              explain: 'Exakt $2^{20} = 1.048.576$ — merke dir die goldene Informatik-Faustregel $2^{10} \\approx 10^3$, $2^{20} \\approx 10^6$, $2^{30} \\approx 10^9$!',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Berechenbarkeit und Komplexitätsklassen sind korrekt? (Wähle alle richtigen)',
              options: [
                'Jedes Problem in P liegt automatisch auch in NP ($P \\subseteq NP$).',
                'Wenn irgendein einziges NP-vollständiges Problem (z. B. 3-SAT) in Polynomialzeit gelöst würde, dann gälte sofort $P = NP$.',
                'Das Halteproblem ist unentscheidbar: Kein Algorithmus kann für alle Programme zuverlässig entscheiden, ob sie terminieren.',
                'Für das metrische TSP (Dreiecksungleichung) liefert der MST-Pre-Order-Algorithmus eine garantierte 2-Approximation in Polynomialzeit.',
              ],
              correct: [0, 1, 2, 3],
              hints: ['Prüfe alle vier Aussagen sorgfältig — stimmt tatsächlich jede einzelne?'],
              explain: 'Alle vier Aussagen sind zentrale Eckpfeiler der Theoretischen Informatik!',
            },
          ],
        }),
      },

      /* ---------- Lektion 24 ---------- */
      {
        id: 'salg-l24',
        title: 'Praxis-Architektur & Algorithmus-Auswahl — LRU-Cache, Bloom-Filter & Rate-Limiter',
        goal: 'Einen echten O(1)-LRU-Cache (HashMap + Doubly Linked List) entwerfen und coden, Bloom-Filter samt False-Positive-Tradeoff einsetzen, Rate-Limiter vergleichen und Systemdesign-Probleme mit der Entscheidungsmatrix lösen.',
        set: makeSet('salg-l24-set', now, {
          kind: 'java',
          topic: 'Systemdesign: LRU-Cache, Bloom-Filter, Rate-Limiter & Matrix',
          intro: 'Finale! In echten High-Traffic-Systemen (Redis, Chrome, Datenbanken, API-Gateways) kombiniert man die Bausteine aus diesem gesamten Kurs zu genialen Hybrid-Strukturen: **LRU-Cache**, **Bloom-Filter** und **Rate-Limiter**!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'High-Traffic-API-Gateway für 100.000 Requests/Sekunde entwerfen',
            role: 'Staff-Systems-Architekt:in',
            setting: 'Euer API-Gateway kämpft mit drei echten Produktionsproblemen: (1) Datenbank-Überlastung durch wiederholte Abfragen, (2) Millionen sinnlose Lookups nach nicht existierenden Nutzer-IDs, (3) Bots, die 5.000 Requests/Sekunde abfeuern.',
            goal: 'LRU-Cache, Bloom-Filter und Token-Bucket-Rate-Limiter passgenau kombinieren und einen O(1)-LRU-Cache selbst implementieren!',
          },
          glossary: [
            { term: 'LRU-Cache (Least Recently Used)', def: 'Cache fester Kapazität, der bei Überlauf den am längsten nicht genutzten Eintrag verdrängt — get & put in strengem O(1) über HashMap + doppelt verkettete Liste.' },
            { term: 'Bloom-Filter', def: 'Speichersparsame probabilistische Datenstruktur (Bit-Array + k Hashes): 0 % False Negatives, aber kleine kontrollierte False-Positive-Rate.' },
            { term: 'Token Bucket', def: 'Rate-Limiter-Algorithmus: Ein Eimer füllt sich konstant mit Tokens; jeder Request kostet 1 Token — erlaubt kontrollierte Bursts bei O(1) Speicher.' },
            { term: 'Time-Space-Accuracy-Tradeoff', def: 'Zentrale Architekturentscheidung: Durch kontrollierte Unschärfe (z. B. Bloom-Filter) oder Zusatzspeicher (Cache) gewinnt man Größenordnungen an Tempo.' },
          ],
          hook: {
            title: 'Erst tippen: Warum reicht für einen O(1)-LRU-Cache eine HashMap allein nicht aus?',
            text: 'Eine **HashMap** findet jeden Cache-Eintrag blitzschnell in **$O(1)$**. Warum brauchst du für einen echten **LRU-Cache** trotzdem zusätzlich eine **doppelt verkettete Liste**?',
            analogy: 'Ein Adressbuch (HashMap) findet jede Person sofort — aber es verrät dir nicht, wen du zuletzt angerufen hast! Dafür brauchst du zusätzlich eine schnell umsortierbare Reihenfolge-Liste.',
            check: {
              type: 'choice',
              q: 'Welche Aufgabe übernimmt die **doppelt verkettete Liste** im LRU-Cache, die eine reine HashMap nicht in $O(1)$ kann?',
              options: [
                'Sie hält die Zugriffsreihenfolge fest und erlaubt das Vorziehen eines Knotens (`moveToFront`) sowie das Löschen des ältesten Endes (`evictTail`) in **$O(1)$**!',
                'Sie verschlüsselt die Schlüssel per SHA-256',
                'Sie sortiert alle Werte alphabetisch',
              ],
              correct: 0,
              why: 'HashMap liefert den Knoten-Zeiger in $O(1)$; die doppelt verkettete Liste hängt genau diesen Knoten dank `prev`/`next`-Zeigern in $O(1)$ nach vorn und wirft das `tail`-Ende in $O(1)$ hinaus!',
            },
          },
          bites: [
            {
              title: 'LRU-Cache in strengem O(1): HashMap + Doubly Linked List',
              text: 'Ein **LRU-Cache** (*Least Recently Used*) speichert maximal `capacity` Einträge. Bei `get(key)` markiert er den Eintrag als **zuletzt genutzt** (MRU); bei `put(key, val)` auf vollem Cache verdrängt er den **am längsten ungenutzten** Eintrag (LRU). Die geniale Architektur kombiniert zwei Datenstrukturen aus Stufe 1 & 2: **(1) HashMap** `key → ListNode` für $O(1)$-Zugriff. **(2) Doppelt verkettete Liste** mit `head` (MRU) und `tail` (LRU) — denn nur mit `prev`- UND `next`-Zeiger kann man einen Knoten mitten aus der Liste in **$O(1)$** aushängen und nach vorn setzen! Bonus-Praxiswissen: JavaScripts eingebaute **`Map`** bewahrt exakt die Einfügereihenfolge (intern Hash-Tabelle + verkettete Liste!), sodass `delete(k) + set(k, v)` und `map.keys().next().value` ebenfalls einen echten **$O(1)$-LRU-Cache** bauen!',
              analogy: 'Ein kleiner Schreibtisch-Aktenstapel (Doubly Linked List) plus ein Schnellregister (HashMap): Greifst du eine Akte, zieht das Register sie sofort heraus und legt sie ganz oben drauf — ist der Stapel voll, fliegt die unterste Akte raus!',
              takeaway: 'LRU-Cache = **HashMap** ($O(1)$-Lookup) + **Doubly Linked List** ($O(1)$-Umhängen & Evict) → alle Operationen in strengem **$O(1)$**!',
              pitfall: 'Beim Verdrängen (`evict`) des ältesten Knotens musst du ihn aus **beiden** Strukturen entfernen (Liste UND HashMap!) — vergisst du `map.delete(oldNode.key)`, entsteht ein Memory Leak mit Geister-Treffern!',
              check: {
                type: 'choice',
                q: 'Warum genügt im klassischen Pointer-LRU-Cache eine *einfach* verkettete Liste (nur `next`, ohne `prev`) **nicht** für strenges $O(1)$?',
                options: [
                  'Um einen Knoten mitten aus der Liste auszuhängen, braucht man seinen Vorgänger `prev` — ohne `prev`-Zeiger müsste man $O(n)$ von vorn suchen!',
                  'Weil einfach verkettete Listen keine Zahlen speichern können',
                  'Weil `head` sonst nicht existiert',
                ],
                correct: 0,
                why: 'Genau der `prev`-Zeiger der *doppelt* verketteten Liste macht das Aushängen eines beliebigen Knotens in $O(1)$ möglich!',
              },
            },
            {
              title: 'Bloom-Filter: 100 % sicher bei „Nein“ — auf wenigen Megabytes!',
              text: 'Stell dir vor, Chrome will prüfen, ob eine URL auf einer Liste von 10 Millionen Phishing-Seiten steht — oder Cassandra/RocksDB will teure Festplatten-Reads für nicht existierende Schlüssel sparen. Alle 10 Mio. URLs als Hash-Set zu speichern kostet Gigabytes. Ein **Bloom-Filter** löst das mit einem kompakten **Bit-Array** (z. B. 10 Bits pro Element ≈ 12 MB!) und **$k$ unabhängigen Hash-Funktionen**: Beim Einfügen setzt man alle $k$ Hash-Positionen auf `1`. Beim Abfragen prüft man genau diese $k$ Bits: Ist **mindestens ein Bit `0`**, ist das Element **garantiert zu 100 % NICHT enthalten** (**0 % False Negatives!**). Sind alle $k$ Bits `1`, ist es *wahrscheinlich* enthalten (kleine **False-Positive-Rate**, z. B. 1 % — dann prüft man sicherheitshalber die echte Datenbank!).',
              analogy: 'Wie ein Türsteher mit einer winzigen Checkliste aus Merkmalen: Fehlt ein Merkmal, stehst du garantiert *nicht* auf der VIP-Liste; passen alle Merkmale, schaut er kurz im großen Buch nach!',
              takeaway: 'Bloom-Filter: **„Nein“ = 100 % sicher** (nie False Negatives); **„Ja“ = vielleicht** (kleine False-Positive-Rate). Standard-Bloom-Filter erlaubt **kein Löschen**!',
              pitfall: 'Warum darf man im Standard-Bloom-Filter kein Bit beim Löschen auf `0` setzen? Weil dasselbe Bit durch andere Elemente gesetzt worden sein könnte — sonst erzeugt man plötzlich **False Negatives**! (Zum Löschen braucht man einen *Counting Bloom Filter*.)',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Ein korrekt implementierter Bloom-Filter kann niemals ein **False Negative** liefern (ein eingefügtes Element fälschlich als „nicht vorhanden“ melden).',
                answer: true,
                why: 'Richtig! Alle $k$ gesetzten Bits bleiben dauerhaft `1` — daher ist ein „Nein“ (mindestens eine `0`) zu 100 % verlässlich!',
              },
            },
            {
              title: 'Rate-Limiter (Token Bucket) & die große Algorithmus-Entscheidungsmatrix',
              text: 'Um APIs vor Überlastung und Bots zu schützen, nutzt fast jedes Gateway einen **Rate-Limiter**: Der **Token Bucket** gibt jedem Nutzer einen Eimer mit maximal `B` Tokens (Burst-Puffer), der sich mit konstanter Rate `r` Tokens/Sekunde auffüllt. Jeder Request verbraucht 1 Token — ist der Eimer leer, kommt `HTTP 429 Too Many Requests`! Speicher: nur **$O(1)$** pro Nutzer (`tokens`, `lastRefill`), und er erlaubt kurze legitime Lastspitzen (*Bursts*)! Im Gegensatz dazu speichert ein **Sliding Window Log** jeden einzelnen Request-Zeitstempel (exakt, aber $O(k)$ RAM). Und zum Abschluss deines Kurses: Jede gute Systemdesign-Entscheidung folgt einem klaren **Entscheidungsbaum** aus Datenstruktur, Zugriffsmuster, Skalierung und Genauigkeitsbedarf!',
              analogy: 'Token Bucket ist wie ein Parkschein-Guthaben, das jede Minute um 1 Marke wächst (max. 10 Marken auf Vorrat): Du kannst kurz 10 Anfragen am Stück senden, im Schnitt aber nie schneller als die Nachfüllrate!',
              takeaway: 'Gutes Engineering heißt nicht „alle Formeln auswendig“, sondern: **Zugriffsmuster erkennen → passende Struktur & Big-O-Garantie wählen → Tradeoffs bewusst begründen!**',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Ein **Token-Bucket-Rate-Limiter** benötigt pro Nutzer nur ${{1}}$ Speicher (Anzahl Tokens + letzter Zeitstempel) und erlaubt kontrollierte Lastspitzen (Bursts).',
                answer: ['O(1)'],
                options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
                why: 'Statt jeden Request-Zeitstempel zu protokollieren, berechnet der Token Bucket das Nachfüllen einfach aus `now - lastRefill` in $O(1)$ Zeit und $O(1)$ Speicher!',
              },
            },
          ],
          figures: [
            {
              caption: 'Bloom-Filter Bit-Array (8 Bits, k=2 Hashes): Nach Einfügen von „cat“ (Bits 1, 5) und „dog“ (Bits 3, 5) ergibt „fox“ (Bits 1, 6) wegen Bit 6 = 0 sicher „Nein!“.',
              diagram: {
                type: 'memory',
                title: 'Bloom-Filter Bit-Array (k = 2 Hash-Funktionen)',
                cells: [
                  { id: 'b0', index: '0', value: '0' },
                  { id: 'b1', index: '1', value: '1', note: 'cat', highlight: true },
                  { id: 'b2', index: '2', value: '0' },
                  { id: 'b3', index: '3', value: '1', note: 'dog', highlight: true },
                  { id: 'b4', index: '4', value: '0' },
                  { id: 'b5', index: '5', value: '1', note: 'cat+dog', highlight: true },
                  { id: 'b6', index: '6', value: '0', note: 'fox→0!' },
                  { id: 'b7', index: '7', value: '0' },
                ],
                pointers: [{ label: 'fox h2', to: 6 }],
              },
            },
            {
              caption: 'Entscheidungsbaum für zentrale Systemdesign-Bausteine: Cache, probabilistischer Filter oder exakte Suchstruktur.',
              diagram: algoDecisionDiagram,
            },
          ],
          example: {
            problem: 'Verfolge einen **LRU-Cache mit Kapazität `2`** für die Operationsfolge: `put(1, 10)`, `put(2, 20)`, `get(1)`, `put(3, 30)`, `get(2)`, `get(3)`.',
            steps: [
              '`put(1, 10)`: Cache-Liste (LRU → MRU): `[1:10]`. `put(2, 20)`: Liste `[1:10, 2:20]` (voll, Größe 2!).',
              '`get(1)`: Treffer (`10`)! Schlüssel `1` wird als **MRU** ans Ende/an die Spitze verschoben → Liste jetzt `[2:20, 1:10]` (`2` ist nun der älteste!).',
              '`put(3, 30)`: Kapazität voll → der älteste Eintrag **`2`** wird aus Liste UND HashMap verdrängt! Neuer Zustand: `[1:10, 3:30]`.',
              '`get(2)`: Fehlschlag → gibt **`-1`** zurück!',
              '`get(3)`: Treffer → gibt **`30`** zurück (Liste wird `[1:10, 3:30]`)!',
            ],
            answer: 'Ausgaben der drei `get`-Aufrufe: **`[10, -1, 30]`** — jede einzelne Operation lief in strengem **$O(1)$**!',
            checkpoint: {
              afterStep: 2,
              question: 'Warum wird bei `put(3, 30)` Schlüssel `2` statt Schlüssel `1` verdrängt, obwohl `1` früher eingefügt wurde?',
              options: [
                'Weil `get(1)` Schlüssel `1` frisch genutzt und damit wieder auf MRU hochgestuft hat — somit war `2` der am längsten ungenutzte Eintrag (LRU)!',
                'Weil `2` eine gerade Zahl ist',
                'Weil LRU immer den größten Schlüssel löscht',
              ],
              correct: 0,
              explain: 'Genau das unterscheidet **LRU** (*Least Recently Used* — Nutzung zählt!) von **FIFO** (nur Einfügezeit zählt)!',
            },
            whatIf: {
              question: 'Was passiert bei `put(1, 99)`, wenn Schlüssel `1` bereits im Cache steht?',
              answer: 'Kein neuer Slot nötig und kein Evict! Der Wert von `1` wird auf `99` aktualisiert und `1` wird auf **MRU** hochgestuft — in $O(1)$!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            makeLabelTask(
              'Beschrifte die fehlenden Knoten im Systemdesign-Entscheidungsbaum.',
              algoDecisionDiagram,
              [2, 3, 5, 6],
              ['Achte auf die zwei Fragen: „ältesten Eintrag verdrängen“ führt zum LRU-Cache; „False Positives erlaubt“ führt zum Bloom-Filter!'],
              'Die Kombination aus Zugriffsmuster, Speicherbudget und Fehlertoleranz führt treffsicher zur optimalen Datenstruktur.',
            ),
            {
              type: 'spotError',
              afterBite: 0,
              level: 1,
              prompt: 'In dieser `evict`-Hilfsfunktion eines Pointer-basierten LRU-Caches steckt ein subtiler Produktions-Bug, der zu Memory Leaks und veralteten Cache-Treffern führt. Finde den Fehler!',
              steps: [
                'function evictOldest() {',
                '  const oldest = tail.prev;',
                '  oldest.prev.next = tail;',
                '  tail.prev = oldest.prev;',
                '  size--;',
                '}',
              ],
              errorIndex: 4,
              fixes: [
                'Es fehlt `map.delete(oldest.key);`! Ohne das Löschen aus der HashMap bleibt `oldest` über `map.get(oldest.key)` weiter erreichbar und belegt dauerhaft RAM!',
                'In Zeile 3 muss `head.next = tail;` stehen.',
                'Man darf `size--` nie ausführen.',
              ],
              correctFix: 0,
              hints: ['Welche der beiden Datenstrukturen des LRU-Caches wurde beim Verdrängen komplett vergessen?'],
              explain: 'In Hybrid-Datenstrukturen (HashMap + Doubly Linked List) müssen Mutationen beide Strukturen stets synchron halten!',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jedes reale Produktionsproblem dem optimalen Architektur-Baustein zu.',
              groups: ['LRU-Cache', 'Bloom-Filter', 'Token Bucket (Rate-Limiter)', 'Trie'],
              items: [
                { text: 'Heiß gefragte Datenbank-Antworten im begrenzten RAM puffern und alte Einträge in O(1) verdrängen', group: 0 },
                { text: 'Vor teuren Disk-Reads mit winzigem RAM zu 100 % sicher erkennen, dass ein Key gar nicht existiert', group: 1 },
                { text: 'API-Clients auf 100 Requests/Sekunde begrenzen, aber kurze Bursts zulassen (O(1) Speicher)', group: 2 },
                { text: 'Sofortiges Autocomplete für Produkt-Suchbegriffe in O(Eingabelänge)', group: 3 },
                { text: 'Browser-Prüfung gegen Millionen bösartige URLs auf einem Handy mit minimalem Speicher', group: 1 },
              ],
              hints: ['Caching = LRU; „definitiv nicht da“ mit Mini-RAM = Bloom-Filter; Traffic-Drosselung = Token Bucket; Präfix-Suche = Trie.'],
              explain: 'In echten Systemen wie API-Gateways oder Datenbanken arbeiten genau diese vier Bausteine oft Hand in Hand!',
            },
            {
              type: 'multi',
              afterBite: 1,
              level: 2,
              prompt: 'Welche Aussagen über **Bloom-Filter** treffen zu? (Wähle alle richtigen)',
              options: [
                'Meldet der Bloom-Filter „nicht enthalten“, stimmt das zu 100 % (keine False Negatives).',
                'Meldet der Bloom-Filter „enthalten“, kann es sich mit kleiner Wahrscheinlichkeit um ein False Positive handeln.',
                'Im Standard-Bloom-Filter können einzelne Elemente nicht einfach durch Zurücksetzen der Bits auf `0` gelöscht werden.',
                'Ein Bloom-Filter speichert alle eingefügten Original-Strings vollständig im Klartext ab.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Warum verbraucht ein Bloom-Filter nur wenige Bits pro Element statt ganzer Strings?'],
              explain: 'Ein Bloom-Filter speichert niemals die Originaldaten, sondern nur gesetzte Bits — genau deshalb ist er so winzig, erlaubt aber auch kein direktes Auslesen oder Löschen!',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code (Kurs-Finale!): O(1)-LRU-Cache simulieren',
              task: 'Implementiere `simulateLru(capacity, ops)`: Führe eine Liste von Operationen `["put", key, value]` und `["get", key]` auf einem **O(1)-LRU-Cache** der Größe `capacity` aus und gib ein Array aller `get`-Rückgabewerte (`value` oder `-1` bei Cache-Miss) zurück! (Tipp: JavaScripts `Map` kombiniert Hash-Tabelle + Einfügereihenfolge — `delete` + `set` aktualisiert auf MRU in $O(1)$, und `map.keys().next().value` liefert den ältesten LRU-Key in $O(1)$!)',
              starter: 'function simulateLru(capacity, ops) {\n  // Nutze eine Map (O(1) get/set/delete + Reihenfolge) für put und get und sammle alle get-Ergebnisse\n  return [];\n}\n',
              tests: [
                { call: 'simulateLru(2, [["put",1,10],["put",2,20],["get",1],["put",3,30],["get",2],["get",3]])', expected: '[10,-1,30]' },
                { call: 'simulateLru(2, [["put",1,1],["put",2,2],["put",1,9],["put",3,3],["get",1],["get",2]])', expected: '[9,-1]' },
                { call: 'simulateLru(1, [["put",5,50],["put",6,60],["get",5],["get",6]])', expected: '[-1,60]' },
                { call: 'simulateLru(2, [["get",99],["put",1,42],["get",1]])', expected: '[-1,42]' },
              ],
              hints: [
                'Bei `get(key)`: Falls `!cache.has(key)` pushe `-1`; sonst merke `val = cache.get(key)`, rufe `cache.delete(key); cache.set(key, val);` auf und pushe `val`!',
                'Bei `put(key, val)`: Falls `cache.has(key)` zuerst `cache.delete(key)`. Dann `cache.set(key, val)`. Falls `cache.size > capacity`: `cache.delete(cache.keys().next().value)`!',
              ],
              solution: 'function simulateLru(capacity, ops) {\n  const cache = new Map();\n  const out = [];\n  for (const op of ops) {\n    if (op[0] === "get") {\n      const key = op[1];\n      if (!cache.has(key)) {\n        out.push(-1);\n      } else {\n        const val = cache.get(key);\n        cache.delete(key);\n        cache.set(key, val);\n        out.push(val);\n      }\n    } else if (op[0] === "put") {\n      const key = op[1], val = op[2];\n      if (cache.has(key)) cache.delete(key);\n      cache.set(key, val);\n      if (cache.size > capacity) {\n        cache.delete(cache.keys().next().value);\n      }\n    }\n  }\n  return out;\n}',
            },
          ],
        }),
      },
    ],
    test: makeSet('salg-st6-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 6: Strings, Automaten, NP & Systemdesign',
      intro: '5 abschließende Prüfungsaufgaben zu Trie/KMP/Rabin-Karp, DEA/ReDoS, P vs. NP & Reduktionen sowie LRU-Cache, Bloom-Filter & Rate-Limiter!',
      tasks: [
        {
          type: 'calc',
          problem: 'Wie groß ist der letzte Eintrag `lps[5]` der KMP-Prefixfunktion für das 6-Zeichen-Muster `"ABCABC"`?',
          answer: { type: 'number', value: '3', tolerance: 0 },
          hints: ['Welcher echte Präfix von `"ABCABC"` stimmt mit dem Suffix überein?'],
          steps: ['`"ABC"` ist sowohl 3-Zeichen-Präfix als auch 3-Zeichen-Suffix von `"ABCABC"` → `lps[5] = 3`!'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Konzept seiner passenden Domäne aus Stufe 6 zu.',
          groups: ['String-Algorithmen', 'Automaten & Regex', 'Komplexitätstheorie', 'Systemdesign'],
          items: [
            { text: 'Rolling Hash (Rabin-Karp) mit O(1)-Fenster-Update', group: 0 },
            { text: 'Catastrophic Backtracking (ReDoS) bei `(a+)+b`', group: 1 },
            { text: 'Polynomialzeit-Reduktion `3-SAT ≤p B` für NP-Schwere', group: 2 },
            { text: 'LRU-Cache aus HashMap + Doubly Linked List in O(1)', group: 3 },
            { text: 'Bloom-Filter: 0 % False Negatives auf minimalem RAM', group: 3 },
          ],
          hints: ['Ordne Strings, Automaten/Regex, P/NP-Theorie und Praxis-Bausteine sauber zu.'],
        },
        {
          type: 'order',
          prompt: 'Bringe die Schritte bei einem `get(key)`-Treffer in einem Pointer-basierten **O(1)-LRU-Cache** in die richtige Reihenfolge.',
          items: [
            'Knoten-Referenz `node` per `map.get(key)` in O(1) nachschlagen',
            'Knoten `node` mithilfe von `node.prev` und `node.next` in O(1) aus der Liste aushängen',
            'Knoten `node` als neuesten Eintrag (MRU) direkt an den Listenkopf `head` einhängen',
            'Den gespeicherten Wert `node.val` zurückgeben',
          ],
          hints: ['Erst finden, dann aus der alten Position lösen, vorn wieder einhängen und Wert zurückgeben.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den gravierenden fachlichen Fehler in dieser Abschluss-Zusammenfassung!',
          steps: [
            'Ein Trie beantwortet Präfix-Abfragen (Autocomplete) in O(m) abhängig von der Wortlänge m, nicht von der Wörterbuchgröße N.',
            'Ein DEA prüft Eingaben der Länge n garantiert in O(n) Zeit und O(1) Speicher ohne Backtracking.',
            'NP steht für „nicht-polynomiell“, weshalb keines der schnellen Probleme aus P in NP liegen kann.',
            'Ein Standard-Bloom-Filter erzeugt niemals False Negatives, kann aber mit kleiner Wahrscheinlichkeit False Positives liefern.',
          ],
          errorIndex: 2,
          fixes: [
            'NP steht für **nichtdeterministisch polynomiell** (polynomiell verifizierbar) — und es gilt stets **$P \\subseteq NP$**!',
            'Ein DEA braucht immer $O(2^n)$ Zeit.',
            'Ein Bloom-Filter erzeugt niemals False Positives.',
          ],
          correctFix: 0,
          hints: ['Wofür steht die Abkürzung **NP** wirklich — und wie liegen P und NP zueinander?'],
        },
        {
          type: 'multi',
          prompt: 'Welche Abschluss-Aussagen aus Stufe 6 sind korrekt? (Wähle alle richtigen)',
          options: [
            'KMP erreicht durch die Prefix-Tabelle `lps` garantierte $O(n + m)$ Worst-Case-Laufzeit bei der Mustersuche.',
            'Beliebig tief verschachtelte Klammern sind keine reguläre Sprache und lassen sich nicht durch einen reinen DEA erkennen.',
            'Das Halteproblem ist unentscheidbar — es existiert kein allgemeiner Endlosschleifen-Detektor.',
            'Ein Token-Bucket-Rate-Limiter braucht $O(1)$ Speicher pro Nutzer und erlaubt kontrollierte Bursts.',
          ],
          correct: [0, 1, 2, 3],
          hints: ['Prüfe jede der vier Aussagen auf Herz und Nieren!'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 6: Architektur-Blueprint für eine globale Such- & Logistik-API',
      brief: 'Du bist leitende:r Systemarchitekt:in für eine neue E-Commerce- & Lieferplattform mit 5 Mio. Produkten und 50.000 Requests/Sekunde. Entwirf einen präzisen, begründeten Architektur-Blueprint für vier kritische Subsysteme!',
      steps: [
        '**Suchfeld-Autocomplete & Eingabe-Validierung:** Erkläre den Einsatz eines **Tries** ($O(m)$) für Produkt-Vorschläge und zeige, wie du Nutzereingaben gegen **ReDoS / Catastrophic Backtracking** (sichere Regexes oder RE2/DEA) absicherst.',
        '**Caching & Miss-Abwehr:** Kombiniere einen **O(1)-LRU-Cache** (HashMap + Doubly Linked List) mit einem vorgeschalteten **Bloom-Filter**, um Datenbank-Hits auf nicht existierende Produkt-IDs abzufangen (erkläre den False-Positive-Umgang!).',
        '**Traffic-Schutz:** Begründe die Wahl eines **Token-Bucket-Rate-Limiters** ($O(1)$ Speicher + Bursts) gegenüber einem Sliding Window Log.',
        '**Liefer-Routenplanung (NP-Härte):** Ein Kunde verlangt die garantiert kürzeste Rundreise über 300 Pakete (TSP) in 100 ms. Erkläre verständlich, warum das Problem **NP-schwer** ist, und schlage eine konkrete Praxis-Architektur (**MST-2-Approximation + 2-Opt-Heuristik**) vor!',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Sauberer Einsatz von Trie (O(m)) und ReDoS-Schutz (DEA/RE2, keine verschachtelten Quantoren)', points: 3 },
        { criterion: 'Korrektes Zusammenspiel von O(1)-LRU-Cache und Bloom-Filter (0 % False Negatives, DB-Check bei Positive)', points: 3 },
        { criterion: 'Begründete Wahl des Token-Bucket-Rate-Limiters (O(1) Speicher & Burst-Toleranz)', points: 2 },
        { criterion: 'Fundierte Einordnung der NP-Härte von TSP inkl. praxistauglicher Approximations-/Heuristik-Lösung', points: 2 },
      ],
      starter: '1. Autocomplete (Trie) & ReDoS-sichere Validierung:\n...\n\n2. LRU-Cache (O(1)) + Bloom-Filter gegen Cache-Penetration:\n...\n\n3. Rate-Limiting (Token Bucket vs. Sliding Window Log):\n...\n\n4. 300-Stopps-Routenplanung (NP-Härte & Praxis-Strategie):\n...',
      solution:
        '1. Autocomplete & ReDoS-Schutz: Alle 5 Mio. Produkttitel werden in einem Trie (Prefix-Tree) indiziert, sodass jede Präfix-Abfrage in O(m) (Eingabelänge) unabhängig von der Kataloggröße läuft; Top-k-Vorschläge können direkt an Knoten gecacht werden. Eingabe-Validatoren vermeiden verschachtelte/überlappende Quantoren wie `(a+)+` und nutzen nach Möglichkeit eine lineare Automaten-Engine (RE2 / DEA in garantiert O(n)), sodass ReDoS-Angriffe ausgeschlossen sind.\n2. LRU-Cache + Bloom-Filter: Häufig abgefragte Produktdetails liegen im O(1)-LRU-Cache (HashMap für O(1)-Zugriff + doppelt verkettete Liste für O(1)-MRU-Update und Tail-Eviction). Davor steht ein speichersparsamer Bloom-Filter (Bit-Array + k Hashes) über alle existierenden Produkt-IDs: Meldet er „Nein“, ist das zu 100 % sicher (0 % False Negatives) und die Anfrage wird sofort mit 404 abgewiesen, ohne die DB zu belasten; nur bei „Ja“ (inkl. seltener False Positives) wird im LRU-Cache bzw. der DB nachgeschlagen.\n3. Rate-Limiter: Pro API-Key verwaltet ein Token Bucket nur zwei Werte (`tokens`, `lastRefill`) in O(1) Speicher, füllt konstant mit Rate `r` bis zur Burst-Grenze `B` auf und lehnt Überschreitungen mit HTTP 429 ab — im Gegensatz zum Sliding Window Log, das alle Request-Zeitstempel in O(k) speichern müsste.\n4. Routenplanung (TSP): Die exakte Bestimmung der kürzesten Rundreise über 300 Stopps ist NP-schwer (exponentieller Suchraum, kein Polynomialzeit-Algorithmus bekannt). Statt einer unbezahlbaren exakten Suche nutzt das System eine schnelle Pipeline: Erst liefert ein MST-basierter Algorithmus (2-Approximation bzw. Christofides 1,5-Approximation auf Straßenmetrik) in Millisekunden eine gütegarantierte Starttour, die anschließend durch lokale Heuristiken (z. B. 2-Opt / 3-Opt) innerhalb des 100-ms-Budgets auf nahe ans Optimum poliert wird.',
    },
  };

  return [s4, s5, s6];
}
