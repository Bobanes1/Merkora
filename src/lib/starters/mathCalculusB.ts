import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildMathCalculusStagesB(now = Date.now()): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask)
     ============================================================================ */

  const planeFormsDiagram: Diagram = {
    type: 'compare',
    title: 'Die drei Darstellungsformen einer Ebene im R³',
    columns: [
      {
        title: 'Parameterform',
        items: ['E: x = p + r·u + s·v', 'Stützvektor + 2 Spannvektoren', 'Ideal zum Punkte erzeugen'],
      },
      {
        title: 'Normalenform',
        items: ['E: (x − p) · n = 0', 'Stützvektor + Normalenvektor n', 'n = u × v steht senkrecht'],
      },
      {
        title: 'Koordinatenform',
        items: ['E: n₁x + n₂y + n₃z = d', 'Normalenvektor direkt ablesbar', 'Ideal für Punktprobe & HNF'],
      },
    ],
  };

  const invertibleEquivDiagram: Diagram = {
    type: 'concept',
    title: 'Äquivalenzen bei einer invertierbaren n×n-Matrix A',
    center: 'det(A) ≠ 0 (regulär)',
    branches: [
      'Inverse Matrix A⁻¹ existiert eindeutig',
      'Voller Rang: rang(A) = n',
      'A·x = b ist für jedes b eindeutig lösbar',
      'Kern(A) = {0} (nur Nullvektor)',
      '0 ist kein Eigenwert von A',
      'Spalten sind linear unabhängig',
    ],
  };

  const dampingDecisionDiagram: Diagram = {
    type: 'decision',
    title: 'Dämpfungsfälle von y″ + γ·y′ + ω₀²·y = 0 (Δ = γ² − 4ω₀²)',
    question: 'Ist Δ = γ² − 4ω₀² < 0?',
    yes: 'Schwingfall (komplexe Wurzeln, gedämpfte Oszillation)',
    no: {
      question: 'Ist Δ = 0 (genau γ = 2ω₀)?',
      yes: 'Aperiodischer Grenzfall (schnellstes Abklingen)',
      no: 'Kriechfall (Δ > 0, zwei reelle Exponentialterme)',
    },
  };

  /* ============================================================================
     STUFE 4: VEKTOREN & ANALYTISCHE GEOMETRIE
     ============================================================================ */

  const s4: Stage = {
    id: 'smat-st4',
    name: 'Stufe 4: Vektoren & Analytische Geometrie',
    goal: 'Vektoren im 2D- und 3D-Raum sicher konstruieren, Winkel und Projektionen über das Skalarprodukt bestimmen, Flächen und Volumina mit dem Kreuz- und Spatprodukt berechnen sowie Geraden, Ebenen und Abstände im Raum beherrschen.',
    sheet: `# Höhere Mathematik Stufe 4 – Spickzettel: Vektoren & Analytische Geometrie

- **Orts- vs. Verbindungsvektor:** Der Ortsvektor $\\vec{OA} = \\begin{pmatrix}a_1\\\\a_2\\\\a_3\\end{pmatrix}$ startet im Ursprung $O$. Der Verbindungsvektor von $A$ nach $B$ lautet stets **Spitze minus Fuß**: $\\vec{AB} = \\vec{B} - \\vec{A}$.
- **Betrag & Einheitsvektor:** Länge im $\\mathbb{R}^3$: $|\\vec{v}| = \\sqrt{v_1^2 + v_2^2 + v_3^2}$. Einheitsvektor (Länge 1): $\\vec{e}_v = \\frac{\\vec{v}}{|\\vec{v}|}$ für $\\vec{v} \\neq \\vec{0}$.
- **Lineare Unabhängigkeit:** Vektoren $\\vec{v}_1, \\dots, \\vec{v}_k$ sind linear unabhängig, wenn $\\lambda_1 \\vec{v}_1 + \\dots + \\lambda_k \\vec{v}_k = \\vec{0}$ nur die triviale Lösung $\\lambda_1 = \\dots = \\lambda_k = 0$ besitzt. Zwei Vektoren sind linear abhängig $\\iff$ sie sind **kollinear** (parallel); drei im $\\mathbb{R}^3$ $\\iff$ sie sind **komplanar** (in einer Ebene).
- **Skalarprodukt & Winkel:** $\\vec{a} \\cdot \\vec{b} = a_1 b_1 + a_2 b_2 + a_3 b_3 = |\\vec{a}|\\,|\\vec{b}|\\cos(\\varphi)$.
  - $\\vec{a} \\cdot \\vec{b} = 0 \\iff \\vec{a} \\perp \\vec{b}$ (**Orthogonalität**).
  - $\\vec{a} \\cdot \\vec{b} > 0$: spitzer Winkel ($< 90^\\circ$); $\\vec{a} \\cdot \\vec{b} < 0$: stumpfer Winkel ($> 90^\\circ$).
  - Orthogonale Projektion von $\\vec{a}$ auf $\\vec{b}$: $\\vec{a}_{\\vec{b}} = \\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{b}|^2}\\,\\vec{b}$.
- **Kreuzprodukt (nur im $\\mathbb{R}^3$):** $\\vec{a} \\times \\vec{b} = \\begin{pmatrix}a_2 b_3 - a_3 b_2 \\\\ a_3 b_1 - a_1 b_3 \\\\ a_1 b_2 - a_2 b_1\\end{pmatrix}$ steht senkrecht auf $\\vec{a}$ und $\\vec{b}$ (Rechte-Hand-Regel) und ist antikommutativ ($\\vec{b}\\times\\vec{a} = -(\\vec{a}\\times\\vec{b})$).
  - Parallelogrammfläche: $A_{\\square} = |\\vec{a} \\times \\vec{b}| = |\\vec{a}|\\,|\\vec{b}|\\sin(\\varphi)$, Dreiecksfläche: $A_{\\triangle} = \\frac{1}{2}|\\vec{a} \\times \\vec{b}|$.
  - Spatvolumen: $V_{\\text{Spat}} = |(\\vec{a} \\times \\vec{b}) \\cdot \\vec{c}|$, Tetraedervolumen: $V_{\\text{Tet}} = \\frac{1}{6}|(\\vec{a} \\times \\vec{b}) \\cdot \\vec{c}|$.
- **Geraden & Ebenen im $\\mathbb{R}^3$:**
  - Gerade: $g: \\vec{x} = \\vec{p} + t\\,\\vec{u}$ ($t \\in \\mathbb{R}$). Lage zweier Geraden: identisch, echt parallel, schneidend oder **windschief**.
  - Ebene in Koordinatenform: $E: n_1 x + n_2 y + n_3 z = d$ mit Normalenvektor $\\vec{n} = \\begin{pmatrix}n_1\\\\n_2\\\\n_3\\end{pmatrix}$.
  - **Hessesche Normalform (HNF) für Punkt-Ebene-Abstand:** $d(Q, E) = \\frac{|n_1 q_1 + n_2 q_2 + n_3 q_3 - d|}{\\sqrt{n_1^2 + n_2^2 + n_3^2}}$.`,
    lessons: [
      /* ---------- Lektion 13 ---------- */
      {
        id: 'smat-l13',
        title: 'Vektoren in 2D & 3D: Betrag, Einheitsvektor & lineare Unabhängigkeit',
        goal: 'Orts- und Verbindungsvektoren geometrisch sicher deuten, Längen normieren und Linearkombinationen auf lineare Unabhängigkeit prüfen.',
        set: makeSet('smat-l13-set', now, {
          kind: 'math',
          topic: 'Vektoren im R² & R³, Betrag & lineare Unabhängigkeit',
          intro: 'Ein Vektor ist kein fester Punkt, sondern eine gerichtete Verschiebung im Raum: Wie weit gehst du nach rechts, nach vorn und nach oben?',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: '3D-Navigationsvektoren für einen autonomen Liefer-Quadrokopter',
            role: 'Robotik-Mathematiker:in',
            setting: 'Ein autonomer Quadrokopter startet auf dem Dach $A(1\\mid 2\\mid 3)$ und soll einen Landeplatz $B(4\\mid 6\\mid 3)$ anfliegen. Seine Schubdüsen brauchen Richtung (Einheitsvektor) und Distanz getrennt.',
            goal: 'Flugvektoren exakt aufstellen, auf Länge 1 normieren und prüfen, ob drei Schubrichtungen den ganzen 3D-Raum aufspannen.',
          },
          glossary: [
            { term: 'Ortsvektor', def: 'Vektor vom Koordinatenursprung O(0|0|0) zu einem Punkt P — seine Einträge sind die Koordinaten von P.' },
            { term: 'Verbindungsvektor', def: 'Verschiebung von Punkt A zu Punkt B, berechnet als „Spitze minus Fuß“: B − A.' },
            { term: 'Einheitsvektor', def: 'Ein Vektor der Länge 1, erhalten durch Division eines Vektors durch seinen Betrag |v|.' },
            { term: 'Lineare Unabhängigkeit', def: 'Keiner der Vektoren lässt sich als Linearkombination (gewichtete Summe) der anderen darstellen.' },
          ],
          hook: {
            title: 'Erst schätzen: Wie lang ist der Flugweg?',
            text: 'Eine Drohne fliegt vom Punkt $A(1\\mid 2\\mid 0)$ geradlinig zum Punkt $B(4\\mid 6\\mid 0)$ (alle Angaben in Metern). Sie bewegt sich also $3\\,\\text{m}$ in $x$-Richtung und $4\\,\\text{m}$ in $y$-Richtung. Wie lang ist die direkte Luftlinie?',
            analogy: 'Denk an ein rechtwinkliges Dreieck auf dem Boden: Die beiden Achsenschritte sind die Katheten, der Pfeil ist die Hypotenuse.',
            check: {
              type: 'estimate',
              q: 'Länge des Verbindungsvektors von $A(1\\mid 2\\mid 0)$ nach $B(4\\mid 6\\mid 0)$:',
              min: 1,
              max: 12,
              step: 0.5,
              unit: 'm',
              answer: 5,
              tolerance: 0.5,
              why: 'Der Verbindungsvektor ist $\\vec{AB} = \\begin{pmatrix}3\\\\4\\\\0\\end{pmatrix}$, seine Länge nach Pythagoras ist $\\sqrt{3^2 + 4^2} = \\sqrt{25} = 5\\,\\text{m}$.',
            },
          },
          bites: [
            {
              title: 'Ortsvektor vs. Verbindungsvektor: „Spitze minus Fuß“',
              text: 'Geometrisch beschreibt ein **Vektor** $\\vec{v} = \\begin{pmatrix}v_1\\\\v_2\\\\v_3\\end{pmatrix}$ eine **Verschiebung** (Richtung + Länge) – derselbe Pfeil darf überall im Raum angesetzt werden! Nur ein **Ortsvektor** $\\vec{OA}$ ist am Ursprung $O(0\\mid 0\\mid 0)$ festgenagelt. Willst du von Punkt $A$ nach Punkt $B$ fliegen, rechnest du **Spitze minus Fuß**: $\\vec{AB} = \\vec{OB} - \\vec{OA} = \\begin{pmatrix}b_1 - a_1 \\\\ b_2 - a_2 \\\\ b_3 - a_3\\end{pmatrix}$. Geometrisch: Erst von $A$ zurück zum Ursprung ($-\\vec{OA}$), dann vom Ursprung nach $B$ ($+\\vec{OB}$).',
              analogy: 'Ortsvektoren sind Hausadressen ab dem Stadtzentrum; Verbindungsvektoren sind Navigationsanweisungen („300 m Ost, 400 m Nord“) von deiner aktuellen Position zum Ziel.',
              takeaway: 'Ein Vektor kennt Richtung und Länge, keinen festen Startpunkt – der Weg von $A$ nach $B$ ist stets $\\vec{AB} = \\vec{B} - \\vec{A}$.',
              pitfall: 'Der Klassiker in Prüfungen: $\\vec{A} - \\vec{B}$ liefert den **Gegenvektor** $\\vec{BA}$, der exakt in die falsche Richtung zeigt!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Gegeben sind $A(2\\mid -1\\mid 5)$ und $B(5\\mid 3\\mid 1)$. Wie lautet der Verbindungsvektor $\\vec{AB}$?',
                options: [
                  '$\\begin{pmatrix}3\\\\4\\\\-4\\end{pmatrix}$',
                  '$\\begin{pmatrix}-3\\\\-4\\\\4\\end{pmatrix}$',
                  '$\\begin{pmatrix}7\\\\2\\\\6\\end{pmatrix}$',
                ],
                correct: 0,
                why: 'Spitze minus Fuß: $\\vec{B} - \\vec{A} = \\begin{pmatrix}5-2\\\\3-(-1)\\\\1-5\\end{pmatrix} = \\begin{pmatrix}3\\\\4\\\\-4\\end{pmatrix}$.',
              },
            },
            {
              title: 'Betrag & Einheitsvektor: Richtung von Länge trennen',
              text: 'Die Länge (Euklidische Norm) eines Vektors folgt im 2D- und 3D-Raum direkt aus dem zweimal angewandten Satz des Pythagoras: $|\\vec{v}| = \\sqrt{v_1^2 + v_2^2 + v_3^2}$. Oft braucht man nur die **reine Richtung** (z. B. für Geschwindigkeit, Lichtstrahlen oder Normalen): Dazu teilt man $\\vec{v}$ durch seine eigene Länge $|\\vec{v}|$ und erhält den **Einheitsvektor** $\\vec{e}_v = \\frac{1}{|\\vec{v}|}\\vec{v}$ mit $|\\vec{e}_v| = 1$. Willst du danach exakt $7\\,\\text{m}$ in diese Richtung gehen, multiplizierst du einfach $7 \\cdot \\vec{e}_v$.',
              analogy: 'Normieren ist wie ein Kompass: Er zeigt dir exakt die Himmelsrichtung (Schrittweite 1), bevor du entscheidest, wie viele Kilometer du gehst.',
              takeaway: 'Normieren heißt teilen durch den eigenen Betrag: $\\vec{e}_v = \\vec{v} / |\\vec{v}|$ hat garantiert Länge 1.',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welchen Betrag hat der 3D-Vektor $\\vec{v} = \\begin{pmatrix}2\\\\-3\\\\6\\end{pmatrix}$?',
                options: ['7', '11', '$\\sqrt{11}$'],
                correct: 0,
                why: '$|\\vec{v}| = \\sqrt{2^2 + (-3)^2 + 6^2} = \\sqrt{4 + 9 + 36} = \\sqrt{49} = 7$.',
              },
            },
            {
              title: 'Linearkombinationen & lineare Unabhängigkeit',
              text: 'Mit einer **Linearkombination** $\\lambda_1 \\vec{v}_1 + \\lambda_2 \\vec{v}_2 + \\dots + \\lambda_k \\vec{v}_k$ erreichst du alle Punkte, zu denen du gelangen kannst, indem du Schritte entlang der gegebenen Vektoren beliebig skalierst und aneinanderhängst. Die Vektoren heißen **linear unabhängig**, wenn keiner von ihnen „überflüssig“ ist (d. h. keiner lässt sich aus den anderen zusammenbauen). Formal: Die Gleichung $\\lambda_1 \\vec{v}_1 + \\dots + \\lambda_k \\vec{v}_k = \\vec{0}$ hat **nur die triviale Lösung** $\\lambda_1 = \\dots = \\lambda_k = 0$. Geometrisch im $\\mathbb{R}^3$: Zwei Vektoren sind linear abhängig, wenn sie parallel (**kollinear**) sind; drei Vektoren sind linear abhängig, wenn sie in einer gemeinsamen Ebene liegen (**komplanar**).',
              analogy: 'Drei Schubdüsen einer Drohne sind nur dann linear unabhängig, wenn sie nicht alle in derselben Ebene liegen – sonst könnte die Drohne niemals abheben!',
              takeaway: 'Linear unabhängig bedeutet: Jeder neue Vektor erschließt eine wirklich neue Dimension, die vorher unerreichbar war.',
              contrast: {
                myth: 'Wenn zwei Vektoren nicht parallel sind, sind drei beliebige Vektoren zusammen automatisch auch linear unabhängig.',
                reality: 'Falsch! Zwei nicht-parallele Vektoren spannen eine Ebene auf. Liegt der dritte Vektor genau in dieser Ebene (z. B. $\\vec{v}_3 = \\vec{v}_1 + \\vec{v}_2$), ist das Trio linear abhängig!',
                why: 'Lineare Unabhängigkeit ist immer eine Eigenschaft der gesamten Menge, nicht nur von einzelnen Paaren.',
              },
              labIndex: 1,
              check: {
                type: 'tf',
                statement: 'Die drei Vektoren $\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$, $\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$ und $\\begin{pmatrix}2\\\\3\\\\0\\end{pmatrix}$ sind im $\\mathbb{R}^3$ linear unabhängig.',
                answer: false,
                why: 'Sie sind linear abhängig (komplanar in der $xy$-Ebene), denn $2\\vec{e}_1 + 3\\vec{e}_2 - 1\\vec{v}_3 = \\vec{0}$.',
              },
            },
          ],
          figures: [
            {
              caption: 'Ortsvektor und Verbindungsvektor erfüllen unterschiedliche geometrische Rollen.',
              diagram: {
                type: 'compare',
                title: 'Ortsvektor vs. Verbindungsvektor',
                columns: [
                  {
                    title: 'Ortsvektor OA',
                    items: ['Startet fest im Ursprung O(0|0|0)', 'Einträge = Koordinaten des Punktes A', 'Beschreibt eine Position im Raum'],
                  },
                  {
                    title: 'Verbindungsvektor AB',
                    items: ['Startet bei A und endet bei B', 'Berechnung: B − A (Spitze minus Fuß)', 'Beschreibt eine Verschiebung (frei verschiebbar)'],
                  },
                ],
              },
            },
            {
              caption: 'Normierungs-Workflow: Vom beliebigen Vektor zum Zielvektor gewünschter Länge L.',
              diagram: {
                type: 'flow',
                title: 'Vom Vektor zum skalierten Richtungsvektor',
                steps: [
                  'Verbindungsvektor v = B − A bilden',
                  'Betrag |v| = √(v₁² + v₂² + v₃²) berechnen',
                  'Normieren: e = v / |v| (Länge 1)',
                  'Mit Wunschdistanz L skalieren: L · e',
                ],
              },
            },
          ],
          example: {
            problem: 'Eine Drohne steht bei $A(1\\mid 2\\mid 3)$ und soll genau $10\\,\\text{m}$ in Richtung $B(1\\mid 5\\mid 7)$ fliegen. Bestimme den Zielpunkt $Z$.',
            steps: [
              'Verbindungsvektor (Spitze minus Fuß): $\\vec{AB} = \\begin{pmatrix}1-1\\\\5-2\\\\7-3\\end{pmatrix} = \\begin{pmatrix}0\\\\3\\\\4\\end{pmatrix}$.',
              'Betrag berechnen: $|\\vec{AB}| = \\sqrt{0^2 + 3^2 + 4^2} = \\sqrt{25} = 5$.',
              'Einheitsvektor bilden: $\\vec{e} = \\frac{1}{5}\\begin{pmatrix}0\\\\3\\\\4\\end{pmatrix} = \\begin{pmatrix}0\\\\0{,}6\\\\0{,}8\\end{pmatrix}$.',
              'Zielpunkt $Z$: $\\vec{OZ} = \\vec{OA} + 10\\cdot\\vec{e} = \\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix} + \\begin{pmatrix}0\\\\6\\\\8\\end{pmatrix} = \\begin{pmatrix}1\\\\8\\\\11\\end{pmatrix}$.',
            ],
            answer: '$Z(1\\mid 8\\mid 11)$',
            checkpoint: {
              afterStep: 1,
              question: 'Warum reicht es nicht, einfach $\\vec{OA} + 10\\cdot\\vec{AB}$ zu rechnen?',
              options: [
                'Weil $\\vec{AB}$ bereits Länge 5 hat — $10\\cdot\\vec{AB}$ würde 50 m statt 10 m weit fliegen!',
                'Weil man Vektoren niemals mit Zahlen multiplizieren darf',
                'Weil $\\vec{OA}$ keine $z$-Komponente hat',
              ],
              correct: 0,
              explain: 'Erst durch Teilen durch $|\\vec{AB}| = 5$ wird die Schrittweite auf 1 normiert; dann erzeugt $10\\cdot\\vec{e}$ exakt 10 m.',
            },
            whatIf: {
              question: 'Was ändert sich, wenn die Drohne $10\\,\\text{m}$ genau in die entgegengesetzte Richtung fliegen soll?',
              answer: 'Du subtrahierst $10\\cdot\\vec{e}$ statt zu addieren: $\\vec{OZ}_{\\text{rück}} = \\vec{OA} - 10\\cdot\\vec{e} = (1\\mid -4\\mid -5)$.',
            },
          },
          labs: [
            {
              type: 'geo',
              mode: 'vector',
              params: { vx: 3, vy: 4 },
              ask: 'Verändere die Vektorkomponenten im Geometrie-Labor und beobachte, wie sich Betrag und Richtungswinkel live ändern!',
            },
            {
              type: 'formula',
              title: 'Betrag eines 3D-Vektors |v|',
              expr: 'sqrt(a^2 + b^2 + c^2)',
              vars: [
                { name: 'a', label: 'Komponente v₁', min: -10, max: 10, step: 1, value: 2, unit: '' },
                { name: 'b', label: 'Komponente v₂', min: -10, max: 10, step: 1, value: -3, unit: '' },
                { name: 'c', label: 'Komponente v₃', min: -10, max: 10, step: 1, value: 6, unit: '' },
              ],
              result: { label: 'Betrag |v|', unit: 'LE' },
              ask: 'Suche weitere ganzzahlige 3D-Vektoren mit ganzzahligem Betrag (pythagoreische Quadrupel wie (1,2,2) oder (2,3,6))!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Berechne den Betrag $|\\vec{AB}|$ des Verbindungsvektors von $A(1\\mid -2\\mid 4)$ nach $B(5\\mid 1\\mid 4)$.',
              answer: { type: 'number', value: '5', tolerance: 0.01 },
              hints: ['Bilde zuerst $\\vec{AB} = \\vec{B} - \\vec{A}$.', 'Berechne dann $\\sqrt{v_1^2 + v_2^2 + v_3^2}$.'],
              steps: [
                '$\\vec{AB} = \\begin{pmatrix}5-1\\\\1-(-2)\\\\4-4\\end{pmatrix} = \\begin{pmatrix}4\\\\3\\\\0\\end{pmatrix}$.',
                '$|\\vec{AB}| = \\sqrt{4^2 + 3^2 + 0^2} = \\sqrt{25} = 5$.',
              ],
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Kalibriere die Schubkomponente $z$ des 3D-Vektors $\\vec{v} = (3, 4, z)^T$ so, dass die Gesamtlänge $|\\vec{v}| = \\sqrt{3^2 + 4^2 + z^2}$ exakt **13** beträgt!',
              expr: 'sqrt(3^2 + 4^2 + z^2)',
              vars: [{ name: 'z', label: 'Vertikalkomponente z', min: 0, max: 15, step: 1, init: 2, unit: 'm' }],
              result: { label: 'Betrag |v|', unit: 'm' },
              plot: { xVar: 'z', min: 0, max: 15 },
              goal: { kind: 'target', value: 13, tolerance: 0.05, claim: 'Triff exakt |v| = 13 m!' },
              predictFirst: {
                q: 'Es gilt $3^2 + 4^2 = 25$ und $13^2 = 169$. Wie groß muss $z^2$ sein?',
                options: ['144 (also z = 12)', '100 (also z = 10)', '64 (also z = 8)'],
                correct: 0,
              },
              hints: ['Löse $25 + z^2 = 169 \\implies z^2 = 144$.'],
              explain: 'Bei $z = 12$ entsteht das klassische 3D-Quadrupel $(3, 4, 12)$ mit Betrag $\\sqrt{9 + 16 + 144} = \\sqrt{169} = 13$.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jede Vektorgruppe korrekt ein: linear unabhängig oder linear abhängig?',
              groups: ['Linear unabhängig', 'Linear abhängig'],
              items: [
                { text: '$(1, 0)^T$ und $(0, 1)^T$ im $\\mathbb{R}^2$', group: 0 },
                { text: '$(2, -4)^T$ und $(-1, 2)^T$ im $\\mathbb{R}^2$', group: 1 },
                { text: '$(1, 0, 0)^T$, $(0, 1, 0)^T$, $(1, 1, 0)^T$ im $\\mathbb{R}^3$', group: 1 },
                { text: '$(1, 0, 0)^T$, $(1, 1, 0)^T$, $(1, 1, 1)^T$ im $\\mathbb{R}^3$', group: 0 },
                { text: 'Beliebige 4 Vektoren im $\\mathbb{R}^3$', group: 1 },
              ],
              hints: ['Im $\\mathbb{R}^3$ können höchstens 3 Vektoren linear unabhängig sein; kollineare Paare sind Vielfache voneinander.'],
              explain: 'Vielfache sind kollinear, drei Vektoren mit $z=0$ liegen in einer Ebene, und 4 Vektoren im 3D-Raum sind stets linear abhängig.',
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Ein Student möchte den Einheitsvektor von $A(2\\mid 1\\mid 0)$ in Richtung $B(5\\mid 5\\mid 0)$ bestimmen. Wo passiert der Fehler?',
              steps: [
                'Schritt 1: Verbindungsvektor aufstellen: $\\vec{AB} = \\vec{A} - \\vec{B} = (-3, -4, 0)^T$.',
                'Schritt 2: Betrag berechnen: $|\\vec{AB}| = \\sqrt{(-3)^2 + (-4)^2 + 0^2} = 5$.',
                'Schritt 3: Durch den Betrag teilen: $\\vec{e} = \\frac{1}{5}(-3, -4, 0)^T = (-0{,}6, -0{,}8, 0)^T$.',
              ],
              errorIndex: 0,
              fixes: [
                'Es muss Spitze minus Fuß gerechnet werden: $\\vec{AB} = \\vec{B} - \\vec{A} = (3, 4, 0)^T$ statt $\\vec{A} - \\vec{B}$.',
                'Der Betrag von $(-3, -4, 0)^T$ ist $-5$ statt $5$.',
                'Ein Einheitsvektor darf keine Dezimalzahlen enthalten.',
              ],
              correctFix: 0,
              hints: ['Prüfe die Reihenfolge der Subtraktion für einen Pfeil von $A$ nach $B$.'],
              explain: '$\\vec{A} - \\vec{B}$ ergibt den Vektor $\\vec{BA}$ (von $B$ nach $A$), also exakt die Gegenrichtung!',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Vektoren und lineare Unabhängigkeit im $\\mathbb{R}^3$ sind immer wahr?',
              options: [
                'Enthält eine Menge von Vektoren den Nullvektor $\\vec{0}$, ist sie automatisch linear abhängig.',
                'Für jeden Vektor $\\vec{v} \\neq \\vec{0}$ hat $\\vec{v} / |\\vec{v}|$ exakt die Länge 1.',
                'Höchstens drei Vektoren im $\\mathbb{R}^3$ können linear unabhängig sein.',
                'Die Summe zweier Einheitsvektoren ist immer wieder ein Einheitsvektor.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4 mit $\\vec{e}_1 + \\vec{e}_1 = 2\\vec{e}_1$ (Länge 2) oder $\\vec{e}_1 + \\vec{e}_2$ (Länge $\\sqrt{2}$)!'],
              explain: 'Der Nullvektor erlaubt sofort eine nicht-triviale Kombination ($1\\cdot\\vec{0} = \\vec{0}$), Normierung erzeugt Länge 1, und im $\\mathbb{R}^3$ gibt es maximal 3 unabhängige Richtungen.',
            },
          ],
        }),
      },

      /* ---------- Lektion 14 ---------- */
      {
        id: 'smat-l14',
        title: 'Skalarprodukt, Winkel & orthogonale Projektion',
        goal: 'Das Skalarprodukt als Maß für Richtungsübereinstimmung nutzen, Orthogonalität testen, Winkel berechnen und Lotfußpunkte bestimmen.',
        set: makeSet('smat-l14-set', now, {
          kind: 'math',
          topic: 'Skalarprodukt, Winkel & Projektion',
          intro: 'Zwei Vektoren gehen hinein — eine einzige Zahl kommt heraus. Warum diese eine Zahl über Winkel, Rechtwinkligkeit und Schattenwurf entscheidet!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Solarpanel-Ausrichtung & Schattenprojektion auf einem Satelliten',
            role: 'Raumfahrt-Ingenieur:in',
            setting: 'Ein Satellit richtet seine Solarpaneele zur Sonne aus. Die nutzbare Strahlungsleistung hängt direkt vom Kosinus des Winkels zwischen Sonnenstrahl und Panel-Normalenvektor ab.',
            goal: 'Winkel über das Skalarprodukt blitzschnell berechnen, Orthogonalität exakt prüfen und Vektoren sauber in Parallel- und Lotanteil zerlegen.',
          },
          glossary: [
            { term: 'Skalarprodukt', def: 'Komponentenweise Multiplikation und Summation: a·b = a₁b₁ + a₂b₂ + a₃b₃ — liefert einen Skalar (Zahl).' },
            { term: 'Orthogonalität', def: 'Zwei Vektoren stehen im 90°-Winkel senkrecht aufeinander; Kriterium: a·b = 0.' },
            { term: 'Orthogonale Projektion', def: 'Der „Schatten“ von Vektor a senkrecht auf die Richtung von Vektor b.' },
            { term: 'Lotfußpunkt', def: 'Der Punkt auf einer Geraden oder Ebene, der einem gegebenen Punkt am nächsten liegt (senkrechte Verbindung).' },
          ],
          hook: {
            title: 'Erst tippen: Wann leistet eine Zugkraft null Arbeit?',
            text: 'Du ziehst einen schweren Schlitten horizontal nach rechts ($\\vec{s}$), während jemand exakt senkrecht von oben auf den Schlitten drückt ($\\vec{F} \\perp \\vec{s}$). Wie viel mechanische Arbeit $W = \\vec{F} \\cdot \\vec{s}$ trägt die senkrechte Kraft zur Vorwärtsbewegung bei?',
            analogy: 'Nur der Anteil einer Kraft, der entlang der Bewegungsrichtung zieht, bewegt den Schlitten vorwärts.',
            check: {
              type: 'choice',
              q: 'Welchen Wert hat das Skalarprodukt $\\vec{F} \\cdot \\vec{s}$, wenn $\\vec{F}$ und $\\vec{s}$ im $90^\\circ$-Winkel aufeinander stehen?',
              options: ['0', '$|\\vec{F}| \\cdot |\\vec{s}|$', '$-1$'],
              correct: 0,
              why: 'Wegen $\\cos(90^\\circ) = 0$ gilt $\\vec{F} \\cdot \\vec{s} = |\\vec{F}|\\,|\\vec{s}|\\cos(90^\\circ) = 0$.',
            },
          },
          bites: [
            {
              title: 'Geometrie vor Formel: Was das Skalarprodukt wirklich misst',
              text: 'Stell dir vor, du leuchtest senkrecht von oben auf Vektor $\\vec{a}$, sodass er einen Schatten auf die Gerade von $\\vec{b}$ wirft. Das **Skalarprodukt** $\\vec{a} \\cdot \\vec{b}$ ist genau *(Schattenlänge mit Vorzeichen) mal Länge von $\\vec{b}$*: $\\vec{a} \\cdot \\vec{b} = |\\vec{a}|\\,|\\vec{b}|\\cos(\\varphi)$. Das Wunder der Linearen Algebra: In kartesischen Koordinaten brauchst du weder Winkel noch Kosinus, sondern multiplizierst einfach komponentenweise: $\\vec{a} \\cdot \\vec{b} = a_1 b_1 + a_2 b_2 + a_3 b_3$. Schon das **Vorzeichen** verrät den Winkeltyp: positiv ($\\varphi < 90^\\circ$, spitz), null ($\\varphi = 90^\\circ$, orthogonal), negativ ($\\varphi > 90^\\circ$, stumpf).',
              analogy: 'Wie Rückenwind beim Radfahren: Skalarprodukt > 0 schiebt dich an, = 0 ist reiner Seitenwind, < 0 ist Gegenwind.',
              takeaway: '$\\vec{a}\\cdot\\vec{b} = a_1 b_1 + a_2 b_2 + a_3 b_3 = |\\vec{a}|\\,|\\vec{b}|\\cos(\\varphi)$ — eine Zahl, die Richtungsübereinstimmung misst.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Für zwei Vektoren $\\vec{a}, \\vec{b} \\neq \\vec{0}$ gilt $\\vec{a} \\cdot \\vec{b} = -12$. Was weißt du sofort über ihren Zwischenwinkel $\\varphi$?',
                options: [
                  'Der Winkel ist stumpf ($90^\\circ < \\varphi \\le 180^\\circ$)',
                  'Der Winkel ist spitz ($0^\\circ \\le \\varphi < 90^\\circ$)',
                  'Die Vektoren stehen senkrecht aufeinander',
                ],
                correct: 0,
                why: 'Da Beträge immer positiv sind, macht nur $\\cos(\\varphi) < 0$ das Skalarprodukt negativ — das gilt für stumpfe Winkel über $90^\\circ$.',
              },
            },
            {
              title: 'Orthogonalität & Cosinusformel für beliebige Winkel',
              text: 'Stellst du die geometrische Formel nach $\\cos(\\varphi)$ um, erhältst du die **Winkelformel**: $\\cos(\\varphi) = \\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{a}|\\,|\\vec{b}|}$. Besonders kraftvoll ist der Spezialfall $\\varphi = 90^\\circ$: Weil $\\cos(90^\\circ) = 0$ ist, gilt für zwei von $\\vec{0}$ verschiedene Vektoren genau dann **Orthogonalität** ($\\vec{a} \\perp \\vec{b}$), wenn $\\vec{a} \\cdot \\vec{b} = 0$. Außerdem liefert $\\vec{a} \\cdot \\vec{a} = |\\vec{a}|^2$ sofort das Quadrat der Länge!',
              analogy: 'Das Skalarprodukt ist der perfekte rechte Winkel aus der Hosentasche — ganz ohne Geodreieck im 3D-Raum.',
              takeaway: 'Prüfe $90^\\circ$ immer über $\\vec{a}\\cdot\\vec{b} = 0$; berechne allgemeine Winkel über $\\cos(\\varphi) = \\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}|\\,|\\vec{b}|}$.',
              pitfall: 'Für den Winkel zwischen zwei **Geraden** (ohne Pfeilrichtung) nimmt man den Betrag $|\\vec{u}\\cdot\\vec{v}|$ im Zähler, damit man stets den kleineren Schnittwinkel $\\varphi \\in [0^\\circ, 90^\\circ]$ erhält!',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Die Vektoren $\\vec{a} = (2, -1, 3)^T$ und $\\vec{b} = (1, 5, 1)^T$ stehen senkrecht aufeinander.',
                answer: true,
                why: '$\\vec{a}\\cdot\\vec{b} = 2\\cdot 1 + (-1)\\cdot 5 + 3\\cdot 1 = 2 - 5 + 3 = 0 \\implies \\vec{a} \\perp \\vec{b}$.',
              },
            },
            {
              title: 'Orthogonale Projektion & Lotfußpunkt',
              text: 'Um einen Vektor $\\vec{a}$ in einen Anteil **parallel** zu $\\vec{b}$ und einen Anteil **senkrecht** zu $\\vec{b}$ zu zerlegen, projizieren wir $\\vec{a}$ auf $\\vec{b}$: Die **orthogonale Projektion** lautet $\\vec{a}_{\\vec{b}} = \\frac{\\vec{a} \\cdot \\vec{b}}{\\vec{b} \\cdot \\vec{b}}\\,\\vec{b} = \\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{b}|^2}\\,\\vec{b}$. Warum steht im Nenner $|\\vec{b}|^2$ statt $|\\vec{b}|$? Ein Faktor $|\\vec{b}|$ normiert im Skalarprodukt, der zweite macht $\\vec{b}$ selbst zum Einheitsvektor! Der verbleibende **Lotvektor** $\\vec{a}_{\\perp} = \\vec{a} - \\vec{a}_{\\vec{b}}$ steht garantiert senkrecht auf $\\vec{b}$. Genau so findest du den **Lotfußpunkt** $F$ eines Punktes $P$ auf eine Gerade $g: \\vec{x} = \\vec{p} + t\\vec{u}$: $F$ liegt bei $t^* = \\frac{(\\vec{P}-\\vec{p})\\cdot\\vec{u}}{|\\vec{u}|^2}$.',
              analogy: 'Wie ein Kran, der eine schräge Last in zwei Komponenten zerlegt: die Komponente entlang der Schiene und die senkrechte Stützkraft.',
              takeaway: 'Projektion: $\\vec{a}_{\\vec{b}} = \\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{b}|^2}\\vec{b}$ — das Quadrat $|\\vec{b}|^2$ im Nenner macht das Ergebnis unabhängig von der Länge von $\\vec{b}$.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was passiert mit dem Projektionsvektor $\\vec{a}_{\\vec{b}} = \\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{b}|^2}\\vec{b}$, wenn du $\\vec{b}$ durch $2\\vec{b}$ ersetzt?',
                options: [
                  'Er bleibt exakt gleich (nur die Richtung von $\\vec{b}$ zählt!)',
                  'Er wird doppelt so lang',
                  'Er halbiert sich',
                ],
                correct: 0,
                why: 'Im Zähler tritt der Faktor $2$ zweimal auf ($2$ im Skalarprodukt und $2$ vor $\\vec{b}$), im Nenner als $2^2 = 4$ — alles kürzt sich weg!',
              },
            },
          ],
          figures: [
            {
              caption: 'Das Vorzeichen des Skalarprodukts klassifiziert den Zwischenwinkel sofort ohne Taschenrechner.',
              diagram: {
                type: 'decision',
                title: 'Winkelklassifikation über das Skalarprodukt a · b',
                question: 'Ist a · b = 0?',
                yes: 'Rechter Winkel (90°, orthogonal)',
                no: {
                  question: 'Ist a · b > 0?',
                  yes: 'Spitzer Winkel (0° ≤ φ < 90°)',
                  no: 'Stumpfer Winkel (90° < φ ≤ 180°)',
                },
              },
            },
            {
              caption: 'Zerlegung eines Kraftvektors in Parallelanteil (Projektion) und Senkrechtanteil (Lotvektor).',
              diagram: {
                type: 'forces',
                title: 'Orthogonale Zerlegung einer schrägen Kraft F',
                subject: 'Körper',
                vectors: [
                  { dir: 'up-right', label: 'Kraft F', note: 'ursprünglicher Vektor', size: 'l' },
                  { dir: 'right', label: 'Projektion F_∥', note: '(F·e)·e in Fahrtrichtung', size: 'm' },
                  { dir: 'up', label: 'Lotanteil F_⊥', note: 'F − F_∥ (senkrecht)', size: 'm' },
                ],
              },
            },
          ],
          example: {
            problem: 'Projiziere $\\vec{a} = \\begin{pmatrix}4\\\\2\\\\0\\end{pmatrix}$ orthogonal auf $\\vec{b} = \\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$ und bestimme den Lotanteil $\\vec{a}_\\perp$.',
            steps: [
              'Skalarprodukt: $\\vec{a} \\cdot \\vec{b} = 4\\cdot 1 + 2\\cdot 1 + 0\\cdot 0 = 6$.',
              'Quadratischer Betrag von $\\vec{b}$: $|\\vec{b}|^2 = 1^2 + 1^2 + 0^2 = 2$.',
              'Projektionsvektor: $\\vec{a}_{\\vec{b}} = \\frac{6}{2}\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix} = 3\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix} = \\begin{pmatrix}3\\\\3\\\\0\\end{pmatrix}$.',
              'Lotanteil: $\\vec{a}_\\perp = \\vec{a} - \\vec{a}_{\\vec{b}} = \\begin{pmatrix}4-3\\\\2-3\\\\0\\end{pmatrix} = \\begin{pmatrix}1\\\\-1\\\\0\\end{pmatrix}$. Kontrolle: $\\vec{a}_\\perp \\cdot \\vec{b} = 1\\cdot 1 + (-1)\\cdot 1 = 0$ ✓.',
            ],
            answer: '$\\vec{a}_{\\vec{b}} = (3, 3, 0)^T$, Lotanteil $\\vec{a}_\\perp = (1, -1, 0)^T$.',
            checkpoint: {
              afterStep: 3,
              question: 'Woran merkst du am Ende sofort, ob deine Projektion rechnerisch fehlerfrei war?',
              options: [
                'Der Restvektor $\\vec{a}_\\perp$ muss mit $\\vec{b}$ das Skalarprodukt 0 ergeben',
                '$\\vec{a}_{\\vec{b}}$ muss immer länger als $\\vec{a}$ sein',
                'Alle Komponenten müssen positiv sein',
              ],
              correct: 0,
              explain: 'Die Orthogonalitätsprobe $\\vec{a}_\\perp \\cdot \\vec{b} = 0$ entlarvt jeden Rechenfehler in Sekunden.',
            },
            whatIf: {
              question: 'Wie groß ist der Abstand des Punktes $A(4\\mid 2\\mid 0)$ zur Ursprungsgeraden in Richtung $\\vec{b} = (1, 1, 0)^T$?',
              answer: 'Genau die Länge des Lotanteils: $|\\vec{a}_\\perp| = \\sqrt{1^2 + (-1)^2} = \\sqrt{2} \\approx 1{,}41$.',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Kosinus des Zwischenwinkels cos(φ)',
              expr: '(ax*bx + ay*by) / (sqrt(ax^2 + ay^2) * sqrt(bx^2 + by^2))',
              vars: [
                { name: 'ax', label: 'a_x', min: -5, max: 5, step: 1, value: 3, unit: '' },
                { name: 'ay', label: 'a_y', min: -5, max: 5, step: 1, value: 1, unit: '' },
                { name: 'bx', label: 'b_x', min: -5, max: 5, step: 1, value: -1, unit: '' },
                { name: 'by', label: 'b_y', min: -5, max: 5, step: 1, value: 3, unit: '' },
              ],
              result: { label: 'cos(φ)', unit: '' },
              ask: 'Suche Zahlenpaare, bei denen cos(φ) = 0 (90°), cos(φ) = 1 (0°, parallel) oder cos(φ) = −1 (180°, antiparallel) wird!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Berechne das Skalarprodukt $\\vec{a} \\cdot \\vec{b}$ für $\\vec{a} = \\begin{pmatrix}3\\\\-2\\\\5\\end{pmatrix}$ und $\\vec{b} = \\begin{pmatrix}4\\\\1\\\\-2\\end{pmatrix}$.',
              answer: { type: 'number', value: '0', tolerance: 0 },
              hints: ['Multipliziere komponentenweise und addiere: $a_1 b_1 + a_2 b_2 + a_3 b_3$.'],
              steps: ['$3\\cdot 4 + (-2)\\cdot 1 + 5\\cdot(-2) = 12 - 2 - 10 = 0$ (die Vektoren sind orthogonal!).'],
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Zwei Tragstreben haben die Richtungen $\\vec{a} = (2, -4, 1)^T$ und $\\vec{b} = (3, t, 6)^T$. Stelle den Parameter $t$ so ein, dass beide Streben exakt **orthogonal** zueinander stehen ($\\vec{a}\\cdot\\vec{b} = 0$)!',
              expr: '2*3 + (-4)*t + 1*6',
              vars: [{ name: 't', label: 'Parameter t', min: -5, max: 8, step: 0.5, init: 0 }],
              result: { label: 'Skalarprodukt a · b', unit: '' },
              plot: { xVar: 't', min: -5, max: 8 },
              goal: { kind: 'target', value: 0, tolerance: 0.05, claim: 'Triff exakt a · b = 0!' },
              predictFirst: {
                q: 'Die Gleichung lautet $6 - 4t + 6 = 0$, also $12 - 4t = 0$. Welcher Wert von $t$ löst sie?',
                options: ['t = 3', 't = -3', 't = 1,5'],
                correct: 0,
              },
              hints: ['Löse $12 - 4t = 0$.'],
              explain: 'Bei $t = 3$ gilt $\\vec{a}\\cdot\\vec{b} = 6 - 12 + 6 = 0$, sodass die Streben exakt einen $90^\\circ$-Winkel bilden.',
            },
            {
              type: 'estimate',
              afterBite: 1,
              level: 2,
              prompt: 'Schätze den Winkel $\\varphi$ (in Grad) zwischen $\\vec{a} = (1, 0)^T$ und $\\vec{b} = (1, 1)^T$!',
              min: 0,
              max: 180,
              step: 5,
              unit: '°',
              answer: 45,
              tolerance: 5,
              hints: ['$\\cos(\\varphi) = \\frac{1}{1 \\cdot \\sqrt{2}} = \\frac{\\sqrt{2}}{2}$. Welcher Winkel hat diesen Kosinus?'],
              explain: '$(1, 1)^T$ ist die exakte Winkelhalbierende des ersten Quadranten: $\\varphi = 45^\\circ$.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Bei der orthogonalen Projektion von $\\vec{a} = (6, 0)^T$ auf $\\vec{b} = (2, 0)^T$ ist ein Fehler passiert. Finde ihn!',
              steps: [
                'Schritt 1: Skalarprodukt berechnen: $\\vec{a} \\cdot \\vec{b} = 6 \\cdot 2 + 0 \\cdot 0 = 12$.',
                'Schritt 2: Betrag von $\\vec{b}$ bestimmen: $|\\vec{b}| = \\sqrt{2^2 + 0^2} = 2$.',
                'Schritt 3: Projektion bilden: $\\vec{a}_{\\vec{b}} = \\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{b}|}\\vec{b} = \\frac{12}{2}\\begin{pmatrix}2\\\\0\\end{pmatrix} = \\begin{pmatrix}12\\\\0\\end{pmatrix}$.',
              ],
              errorIndex: 2,
              fixes: [
                'Im Nenner der Projektionsformel steht $|\\vec{b}|^2 = 4$, nicht $|\\vec{b}| = 2$! Richtig ist $\\frac{12}{4}(2,0)^T = (6,0)^T$.',
                'Das Skalarprodukt von $(6,0)^T$ und $(2,0)^T$ ist $8$.',
                'Parallele Vektoren lassen sich nicht aufeinander projizieren.',
              ],
              correctFix: 0,
              hints: ['Der Schatten von $(6,0)^T$ auf die $x$-Achse kann unmöglich doppelt so lang sein wie $(6,0)^T$ selbst!'],
              explain: 'Ohne das Quadrat $|\\vec{b}|^2$ im Nenner wird der Vektor $\\vec{b}$ nicht normiert und die Projektion falsch skaliert.',
            },
            {
              type: 'cloze',
              level: 3,
              prompt: 'Boss-Check: Ergänze die Schlüsselbegriffe rund um Skalarprodukt, Winkel und Lotfußpunkt.',
              text: 'Stehen zwei Vektoren $\\vec{a}, \\vec{b} \\neq \\vec{0}$ senkrecht aufeinander, so ist ihr Skalarprodukt gleich {{1}}. Ist $\\vec{a}\\cdot\\vec{b} < 0$, schließen sie einen {{2}} Winkel ein. Die kürzeste Verbindung von einem Punkt zu einer Geraden trifft diese stets im {{3}}.',
              gaps: [['0', 'null'], ['stumpfen', 'stumpf'], ['Lotfußpunkt', 'rechten Winkel']],
              distractors: ['1', 'spitzen', 'Schwerpunkt'],
              hints: ['Denke an $\\cos(90^\\circ)$, das Vorzeichen von $\\cos(\\varphi)$ für $\\varphi > 90^\\circ$ und das Lot.'],
              explain: 'Null bedeutet Orthogonalität, negativ bedeutet stumpfer Winkel ($>90^\\circ$), und der nächste Punkt auf einer Geraden ist der Lotfußpunkt.',
            },
          ],
        }),
      },

      /* ---------- Lektion 15 ---------- */
      {
        id: 'smat-l15',
        title: 'Kreuzprodukt, Flächen & Volumen (Spatprodukt)',
        goal: 'Normalenvektoren im R³ sicher per Kreuzprodukt konstruieren und Parallelogramm-, Dreiecks-, Spat- sowie Tetraedergrößen berechnen.',
        set: makeSet('smat-l15-set', now, {
          kind: 'math',
          topic: 'Kreuzprodukt, Flächeninhalt & Spatprodukt',
          intro: 'Das Skalarprodukt liefert eine Zahl — das Kreuzprodukt im 3D-Raum baut aus zwei Vektoren einen brandneuen Vektor, der auf beiden senkrecht steht und dessen Länge eine Fläche misst!',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: '3D-Computergrafik: Beleuchtung & Volumen eines Kristall-Meshes',
            role: 'Graphics-Engine-Entwickler:in',
            setting: 'Eine 3D-Engine rendert ein dreieckiges Dach-Polygon und berechnet das Volumen einer schrägen Baugrube. Für den Lichteinfall braucht jedes Dreieck seinen exakten Flächen-Normalenvektor.',
            goal: 'Kreuzprodukt fehlerfrei berechnen, Rechte-Hand-Orientierung beherrschen und Flächen sowie Spat-/Tetraedervolumina bestimmen.',
          },
          glossary: [
            { term: 'Kreuzprodukt (Vektorprodukt)', def: 'Nur im R³ definiert: liefert einen Vektor a × b, der senkrecht auf a und b steht.' },
            { term: 'Antikommutativität', def: 'Vertauscht man die Reihenfolge, dreht sich das Vorzeichen um: b × a = −(a × b).' },
            { term: 'Spatprodukt', def: 'Kombination (a × b) · c; sein Betrag ergibt das Volumen des von a, b, c aufgespannten Spats (Parallelepipeds).' },
            { term: 'Rechte-Hand-Regel', def: 'Daumen = a, Zeigefinger = b → der abgespreizte Mittelfinger zeigt in Richtung a × b.' },
          ],
          hook: {
            title: 'Erst tippen: Wie groß ist die Fläche, wenn beide Vektoren parallel sind?',
            text: 'Zwei Vektoren $\\vec{a}$ und $\\vec{b}$ spannen ein Parallelogramm auf. Du klappst $\\vec{b}$ immer weiter zu $\\vec{a}$ hin, bis beide parallel liegen ($\\varphi = 0^\\circ$). Was passiert mit dem Kreuzprodukt $\\vec{a} \\times \\vec{b}$?',
            analogy: 'Ein plattgedrückter Bilderrahmen hat keinen Flächeninhalt mehr.',
            check: {
              type: 'choice',
              q: 'Was gilt für das Kreuzprodukt $\\vec{a} \\times \\vec{b}$ zweier kollinearer (paralleler) Vektoren?',
              options: [
                'Es ergibt den Nullvektor $\\vec{0}$ (Fläche = 0)',
                'Es ergibt den Einheitsvektor $(1,1,1)^T$',
                'Es ist gleich dem Skalarprodukt $\\vec{a}\\cdot\\vec{b}$',
              ],
              correct: 0,
              why: 'Da $|\\vec{a}\\times\\vec{b}| = |\\vec{a}|\\,|\\vec{b}|\\sin(0^\\circ) = 0$ ist, wird das Kreuzprodukt paralleler Vektoren stets der Nullvektor $\\vec{0}$.',
            },
          },
          bites: [
            {
              title: 'Geometrie & Rechenschema des Kreuzprodukts im R³',
              text: 'Das **Kreuzprodukt** $\\vec{n} = \\vec{a} \\times \\vec{b}$ existiert in dieser Form nur im **dreidimensionalen Raum** $\\mathbb{R}^3$. Seine Richtung steht senkrecht auf der von $\\vec{a}$ und $\\vec{b}$ aufgespannten Ebene (bestimmt durch die **Rechte-Hand-Regel**: Daumen $= \\vec{a}$, Zeigefinger $= \\vec{b}$, Mittelfinger $= \\vec{a}\\times\\vec{b}$). Seine Länge ist exakt die Fläche des aufgespannten Parallelogramms: $|\\vec{a}\\times\\vec{b}| = |\\vec{a}|\\,|\\vec{b}|\\sin(\\varphi)$. Komponentenformel: $\\begin{pmatrix}a_1\\\\a_2\\\\a_3\\end{pmatrix} \\times \\begin{pmatrix}b_1\\\\b_2\\\\b_3\\end{pmatrix} = \\begin{pmatrix}a_2 b_3 - a_3 b_2 \\\\ a_3 b_1 - a_1 b_3 \\\\ a_1 b_2 - a_2 b_1\\end{pmatrix}$. Merke: In jeder Zeile fehlt genau der eigene Index!',
              analogy: 'Wie ein Korkenzieher oder eine Schraube: Dreh von $\\vec{a}$ nach $\\vec{b}$, und die Schraube wandert in Richtung $\\vec{a}\\times\\vec{b}$ — drehst du andersherum ($\\vec{b}\\times\\vec{a}$), bewegt sie sich entgegengesetzt!',
              takeaway: '$\\vec{a}\\times\\vec{b}$ steht senkrecht auf $\\vec{a}$ und $\\vec{b}$; kontrolliere dein Ergebnis IMMER kurz durch $\\vec{n}\\cdot\\vec{a} = 0$ und $\\vec{n}\\cdot\\vec{b} = 0$!',
              pitfall: 'In der mittleren ($y$-)Komponente lautet die Reihenfolge $a_3 b_1 - a_1 b_3$ (zyklisch: 2-3, 3-1, 1-2) — ein vergessenes Minuszeichen hier zerstört die Orthogonalität!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was ergibt das Kreuzprodukt der Standard-Basisvektoren $\\vec{e}_1 \\times \\vec{e}_2 = (1,0,0)^T \\times (0,1,0)^T$?',
                options: ['$(0, 0, 1)^T = \\vec{e}_3$', '$(0, 0, -1)^T = -\\vec{e}_3$', '$(1, 1, 0)^T$'],
                correct: 0,
                why: 'Im Rechtssystem gilt zyklisch $\\vec{e}_1 \\times \\vec{e}_2 = \\vec{e}_3$ (und umgekehrt $\\vec{e}_2 \\times \\vec{e}_1 = -\\vec{e}_3$).',
              },
            },
            {
              title: 'Parallelogramm- & Dreiecksfläche aus dem Betrag',
              text: 'Weil $|\\vec{a} \\times \\vec{b}| = |\\vec{a}| \\cdot (|\\vec{b}| \\sin\\varphi) = \\text{Grundseite} \\cdot \\text{Höhe}$ ist, liefert der Betrag des Kreuzprodukts unmittelbar die **Parallelogrammfläche**: $A_{\\square} = |\\vec{a} \\times \\vec{b}|$. Da jedes Dreieck $ABC$ genau die Hälfte des von $\\vec{AB}$ und $\\vec{AC}$ aufgespannten Parallelogramms ist, folgt sofort die **Dreiecksfläche im Raum**: $A_{\\triangle} = \\frac{1}{2}|\\vec{AB} \\times \\vec{AC}|$ — ganz ohne mühsames Höhenberechnen!',
              analogy: 'Schneidest du ein Parallelogramm entlang seiner Diagonale durch, entstehen zwei deckungsgleiche Dreiecke — daher der Faktor $\\frac{1}{2}$.',
              takeaway: 'Parallelogramm: $|\\vec{a}\\times\\vec{b}|$ · Dreieck: $\\frac{1}{2}|\\vec{AB}\\times\\vec{AC}|$ (immer von einem gemeinsamen Eckpunkt $A$ aus!).',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Die Kanten eines Dreiecks ab $A$ sind $\\vec{AB} = (4, 0, 0)^T$ und $\\vec{AC} = (0, 3, 0)^T$. Wie groß ist der Flächeninhalt des Dreiecks?',
                options: ['6 FE', '12 FE', '7 FE'],
                correct: 0,
                why: '$\\vec{AB}\\times\\vec{AC} = (0,0,12)^T$ mit Betrag $12$ (Parallelogramm). Das Dreieck ist die Hälfte: $\\frac{1}{2}\\cdot 12 = 6\\,\\text{FE}$.',
              },
            },
            {
              title: 'Spatprodukt, Volumen & Komplanaritätstest',
              text: 'Spannen drei Vektoren $\\vec{a}, \\vec{b}, \\vec{c}$ einen schiefen Quader (**Spat / Parallelepiped**) auf, ist dessen Volumen gleich *Grundfläche mal Höhe*. Die Grundfläche ist $|\\vec{a} \\times \\vec{b}|$, und die Projektion von $\\vec{c}$ auf den Normalenvektor liefert genau die Höhe! Zusammen ergibt das das **Spatprodukt**: $V_{\\text{Spat}} = |(\\vec{a} \\times \\vec{b}) \\cdot \\vec{c}|$. Für eine dreiseitige Pyramide (**Tetraeder**) mit Kanten $\\vec{a}, \\vec{b}, \\vec{c}$ gilt der Faktor $\\frac{1}{6}$: $V_{\\text{Tet}} = \\frac{1}{6}|(\\vec{a} \\times \\vec{b}) \\cdot \\vec{c}|$. Genialer Nebeneffekt: Ist das Spatprodukt gleich **0**, hat der Körper kein Volumen — die drei Vektoren liegen in einer Ebene (**komplanar / linear abhängig**)!',
              analogy: 'Wie ein Stapel verschobener Spielkarten: Grundfläche $|\\vec{a}\\times\\vec{b}|$ mal senkrechte Stapelhöhe bleibt das exakte Volumen.',
              takeaway: 'Spatvolumen = $|(\\vec{a}\\times\\vec{b})\\cdot\\vec{c}|$, Tetraeder = $\\frac{1}{6}$ davon; Wert $0$ beweist lineare Abhängigkeit im $\\mathbb{R}^3$.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Ist das Spatprodukt $(\\vec{a} \\times \\vec{b}) \\cdot \\vec{c} = 0$, so sind die drei Vektoren $\\vec{a}, \\vec{b}, \\vec{c}$ im $\\mathbb{R}^3$ linear abhängig (komplanar).',
                answer: true,
                why: 'Genau! Volumen $0$ bedeutet, dass alle drei Vektoren in einer gemeinsamen Ebene liegen und keinen 3D-Körper aufspannen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Skalarprodukt und Kreuzprodukt im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Skalarprodukt vs. Kreuzprodukt',
                columns: [
                  {
                    title: 'Skalarprodukt a · b',
                    items: ['Ergebnis: Zahl (Skalar)', 'In jedem Rⁿ definiert', 'Kommutativ: a·b = b·a', 'Null bei Orthogonalität (90°)'],
                  },
                  {
                    title: 'Kreuzprodukt a × b',
                    items: ['Ergebnis: Vektor (senkrecht)', 'Nur im R³ definiert', 'Antikommutativ: b×a = −(a×b)', 'Nullvektor bei Parallelität (0°/180°)'],
                  },
                ],
              },
            },
            {
              caption: 'Rechen-Pipeline vom Vektortrio zum Spat- und Tetraedervolumen.',
              diagram: {
                type: 'flow',
                title: 'Spatprodukt-Pipeline im R³',
                steps: [
                  'Normalenvektor n = a × b bilden',
                  'Skalarprodukt n · c berechnen',
                  'Betrag |n · c| = Spatvolumen',
                  'Durch 6 teilen → Tetraedervolumen',
                ],
              },
            },
          ],
          example: {
            problem: 'Gegeben sind $\\vec{a} = \\begin{pmatrix}2\\\\0\\\\0\\end{pmatrix}$, $\\vec{b} = \\begin{pmatrix}1\\\\3\\\\0\\end{pmatrix}$ und $\\vec{c} = \\begin{pmatrix}0\\\\2\\\\4\\end{pmatrix}$. Berechne die Parallelogrammfläche aus $\\vec{a}, \\vec{b}$ sowie das Volumen des Spats und des zugehörigen Tetraeders.',
            steps: [
              'Kreuzprodukt: $\\vec{a} \\times \\vec{b} = \\begin{pmatrix}0\\cdot 0 - 0\\cdot 3 \\\\ 0\\cdot 1 - 2\\cdot 0 \\\\ 2\\cdot 3 - 0\\cdot 1\\end{pmatrix} = \\begin{pmatrix}0\\\\0\\\\6\\end{pmatrix}$.',
              'Kontrolle: $(0,0,6)\\cdot(2,0,0) = 0$ und $(0,0,6)\\cdot(1,3,0) = 0$ ✓. Parallelogrammfläche: $A_{\\square} = |(0,0,6)^T| = 6\\,\\text{FE}$.',
              'Spatprodukt: $(\\vec{a} \\times \\vec{b}) \\cdot \\vec{c} = 0\\cdot 0 + 0\\cdot 2 + 6\\cdot 4 = 24 \\implies V_{\\text{Spat}} = 24\\,\\text{VE}$.',
              'Tetraedervolumen: $V_{\\text{Tet}} = \\frac{1}{6} \\cdot 24 = 4\\,\\text{VE}$.',
            ],
            answer: '$A_{\\square} = 6\\,\\text{FE}$, $V_{\\text{Spat}} = 24\\,\\text{VE}$, $V_{\\text{Tet}} = 4\\,\\text{VE}$.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum hat die Verschiebung der $x$- und $y$-Komponente von $\\vec{c} = (0, 2, 4)^T$ keinen Einfluss auf das Spatvolumen?',
              options: [
                'Weil $\\vec{a}\\times\\vec{b} = (0,0,6)^T$ rein in $z$-Richtung zeigt — nur die senkrechte Höhe $c_z = 4$ zählt!',
                'Weil man beim Spatprodukt immer nur die letzte Komponente abliest',
                'Weil $\\vec{c}$ kein Ortsvektor ist',
              ],
              correct: 0,
              explain: 'Eine Scherung parallel zur Grundfläche verändert das Volumen nicht (Prinzip von Cavalieri) — nur die Höhe senkrecht zur Grundfläche zählt.',
            },
            whatIf: {
              question: 'Was ändert sich beim Spatprodukt, wenn du $\\vec{a}$ und $\\vec{b}$ vertauschst?',
              answer: '$(\\vec{b}\\times\\vec{a})\\cdot\\vec{c} = -24$, aber durch die Betragsstriche bleibt das geometrische Volumen unverändert $V_{\\text{Spat}} = |-24| = 24$.',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Parallelogrammfläche A = a · b · sin(φ)',
              expr: 'a * b * sin(w * pi / 180)',
              vars: [
                { name: 'a', label: 'Länge |a|', min: 1, max: 10, step: 0.5, value: 4, unit: 'LE' },
                { name: 'b', label: 'Länge |b|', min: 1, max: 10, step: 0.5, value: 3, unit: 'LE' },
                { name: 'w', label: 'Winkel φ', min: 0, max: 180, step: 5, value: 90, unit: '°' },
              ],
              result: { label: 'Fläche |a × b|', unit: 'FE' },
              plot: 'w',
              ask: 'Bewege den Winkel φ von 0° über 90° bis 180°: Wo wird die Fläche maximal, wo bricht sie auf 0 zusammen?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Berechne den Flächeninhalt des von $\\vec{a} = \\begin{pmatrix}3\\\\0\\\\0\\end{pmatrix}$ und $\\vec{b} = \\begin{pmatrix}1\\\\4\\\\0\\end{pmatrix}$ aufgespannten **Parallelogramms** $|\\vec{a} \\times \\vec{b}|$.',
              answer: { type: 'number', value: '12', tolerance: 0.01 },
              hints: ['Bilde zuerst $\\vec{a} \\times \\vec{b} = (0, 0, 3\\cdot 4 - 0\\cdot 1)^T$.'],
              steps: ['$\\vec{a}\\times\\vec{b} = (0, 0, 12)^T$, Betrag $= 12$.'],
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Es gilt $\\vec{a} \\times \\vec{b} = \\begin{pmatrix}2\\\\-5\\\\3\\end{pmatrix}$. Wie lautet $\\vec{b} \\times \\vec{a}$?',
              answer: {
                type: 'choice',
                value: '(-2, 5, -3)^T',
                options: ['(-2, 5, -3)^T', '(2, -5, 3)^T', '(3, -5, 2)^T', '(0, 0, 0)^T'],
              },
              hints: ['Das Kreuzprodukt ist antikommutativ: Vertauschen dreht alle Vorzeichen um.'],
              steps: ['$\\vec{b} \\times \\vec{a} = -(\\vec{a} \\times \\vec{b}) = (-2, 5, -3)^T$.'],
            },
            {
              type: 'order',
              afterBite: 2,
              level: 2,
              prompt: 'Bringe die Schritte zur Berechnung des Volumens eines Tetraeders mit den Eckpunkten $A, B, C, D$ in die richtige Reihenfolge.',
              items: [
                'Die drei von A ausgehenden Kantenvektoren AB, AC und AD bilden',
                'Das Kreuzprodukt n = AB × AC als Flächennormalenvektor berechnen',
                'Das Skalarprodukt n · AD bilden und den Betrag nehmen (Spatvolumen)',
                'Das Spatvolumen durch 6 teilen, um das Tetraedervolumen zu erhalten',
              ],
              hints: ['Immer zuerst die Kanten ab einem gemeinsamen Eckpunkt aufstellen, am Schluss durch 6 teilen.'],
              explain: 'Ohne gemeinsame Ecke $A$ (Spitze minus Fuß) würdest du Ortsvektoren statt echter Kanten verrechnen!',
            },
            {
              type: 'connect',
              level: 2,
              prompt: 'Verbinde jede geometrische Größe mit ihrer exakten Vektorformel.',
              nodes: [
                { id: 'para', label: 'Parallelogrammfläche', role: 'Größe' },
                { id: 'tri', label: 'Dreiecksfläche', role: 'Größe' },
                { id: 'spat', label: 'Spatvolumen', role: 'Größe' },
                { id: 'tet', label: 'Tetraedervolumen', role: 'Größe' },
                { id: 'f_para', label: '|a × b|', role: 'Formel' },
                { id: 'f_tri', label: '½ · |a × b|', role: 'Formel' },
                { id: 'f_spat', label: '|(a × b) · c|', role: 'Formel' },
                { id: 'f_tet', label: '⅙ · |(a × b) · c|', role: 'Formel' },
              ],
              edgeKinds: [{ id: 'eq', label: 'Formel' }],
              expected: [
                { from: 'para', to: 'f_para', kind: 'eq' },
                { from: 'tri', to: 'f_tri', kind: 'eq' },
                { from: 'spat', to: 'f_spat', kind: 'eq' },
                { from: 'tet', to: 'f_tet', kind: 'eq' },
              ],
              hints: ['Dreieck = halbes Parallelogramm; Tetraeder = Sechstel des Spats (Grundfläche ½ × Höhe × ⅓).'],
              explain: 'Die Faktoren $1$, $\\frac{1}{2}$, $1$ und $\\frac{1}{6}$ gehören zum Grundwerkzeug der 3D-Geometrie.',
            },
            {
              type: 'spotError',
              level: 3,
              prompt: 'Boss-Check: Finde den Rechenfehler bei der Berechnung von $\\vec{a} \\times \\vec{b}$ für $\\vec{a} = (1, 2, 3)^T$ und $\\vec{b} = (4, 5, 6)^T$.',
              steps: [
                'Schritt 1: $x$-Komponente: $a_2 b_3 - a_3 b_2 = 2\\cdot 6 - 3\\cdot 5 = 12 - 15 = -3$.',
                'Schritt 2: $y$-Komponente: $a_1 b_3 - a_3 b_1 = 1\\cdot 6 - 3\\cdot 4 = 6 - 12 = -6$.',
                'Schritt 3: $z$-Komponente: $a_1 b_2 - a_2 b_1 = 1\\cdot 5 - 2\\cdot 4 = 5 - 8 = -3$.',
              ],
              errorIndex: 1,
              fixes: [
                'In der $y$-Komponente ist die Reihenfolge zyklisch $a_3 b_1 - a_1 b_3 = 3\\cdot 4 - 1\\cdot 6 = +6$ (nicht $-6$)!',
                'In der $x$-Komponente muss man addieren statt subtrahieren.',
                'Die $z$-Komponente ist $+3$ statt $-3$.',
              ],
              correctFix: 0,
              hints: ['Mache die Orthogonalitätsprobe: $(-3, -6, -3) \\cdot (1, 2, 3) = -3 - 12 - 9 = -24 \\neq 0$!'],
              explain: 'Mit dem richtigen $y$-Eintrag $+6$ lautet das Ergebnis $(-3, 6, -3)^T$, und die Probe $(-3, 6, -3)\\cdot(1,2,3) = -3 + 12 - 9 = 0$ stimmt sofort!',
            },
          ],
        }),
      },

      /* ---------- Lektion 16 ---------- */
      {
        id: 'smat-l16',
        title: 'Geraden & Ebenen im Raum: Formen, Lagebeziehungen & HNF',
        goal: 'Geraden und Ebenen in Parameter-, Normalen- und Koordinatenform umwandeln, Lagebeziehungen sicher klassifizieren und Abstände mit der Hesseschen Normalform berechnen.',
        set: makeSet('smat-l16-set', now, {
          kind: 'math',
          topic: 'Geraden, Ebenen & Hessesche Normalform (HNF)',
          intro: 'Im 2D-Raum schneiden sich zwei nicht-parallele Geraden immer — im 3D-Raum können sie aneinander vorbeifliegen (windschief). Hier meisterst du die volle 3D-Raumgeometrie.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Kollisionsprüfung im 3D-Luftraum & Dachabstand',
            role: 'Flugsicherungs-Analyst:in',
            setting: 'Zwei Flugrouten im 3D-Raum und eine schräge Gebirgshang-Ebene müssen auf Schnittpunkte, Windschiefe und exakte Mindestabstände geprüft werden.',
            goal: 'Zwischen allen drei Ebenenformen wechseln, Lagebeziehungen ohne Rechenumwege klären und Punkt-Ebene-Abstände per HNF in Sekunden bestimmen.',
          },
          glossary: [
            { term: 'Windschief', def: 'Zwei Geraden im R³, die weder parallel sind noch einen gemeinsamen Schnittpunkt besitzen.' },
            { term: 'Koordinatenform', def: 'E: n₁x + n₂y + n₃z = d — Normalenvektor n = (n₁, n₂, n₃)^T steht direkt vor den Variablen.' },
            { term: 'Hessesche Normalform (HNF)', def: 'Durch |n| normierte Koordinatenform, mit der man den Abstand eines Punktes Q zur Ebene direkt abliest.' },
            { term: 'Spurpunkte', def: 'Schnittpunkte einer Geraden oder Ebene mit den Koordinatenachsen (zwei Koordinaten = 0 setzen).' },
          ],
          hook: {
            title: 'Erst tippen: Wie viele Lagebeziehungen haben zwei Geraden im 3D-Raum?',
            text: 'Auf einem flachen Blatt Papier können zwei Geraden nur identisch, parallel oder schneidend sein. Im dreidimensionalen Raum kommt ein vierter Fall hinzu: Stell dir eine Autobahn und eine Brücke darüber vor!',
            analogy: 'Autobahn und Brücke laufen in verschiedene Richtungen und treffen sich trotzdem nie — genau das heißt „windschief“.',
            check: {
              type: 'choice',
              q: 'Was charakterisiert zwei **windschiefe** Geraden im $\\mathbb{R}^3$?',
              options: [
                'Ihre Richtungsvektoren sind linear unabhängig (nicht parallel), UND sie haben keinen Schnittpunkt',
                'Ihre Richtungsvektoren sind parallel und sie haben keinen Schnittpunkt',
                'Sie schneiden sich exakt im rechten Winkel',
              ],
              correct: 0,
              why: 'Parallel + kein Schnittpunkt heißt *echt parallel*. Nicht parallel + kein Schnittpunkt heißt *windschief* — möglich erst ab 3 Dimensionen!',
            },
          },
          bites: [
            {
              title: 'Geraden im R³ & ihre vier Lagebeziehungen',
              text: 'Eine Gerade im Raum startet an einem **Stützpunkt** $\\vec{p}$ und läuft beliebig weit entlang eines **Richtungsvektors** $\\vec{u} \\neq \\vec{0}$: $g: \\vec{x} = \\vec{p} + t\\,\\vec{u}$ ($t \\in \\mathbb{R}$). Um die Lage zweier Geraden $g$ und $h$ systematisch zu bestimmen, prüfst du **immer zuerst die Richtungsvektoren** $\\vec{u}$ und $\\vec{v}$: (1) Sind sie kollinear ($\\vec{u} = k\\cdot\\vec{v}$)? Dann genügt eine **Punktprobe** (liegt $\\vec{p}$ auf $h$?): Ja $\\implies$ **identisch**, Nein $\\implies$ **echt parallel**. (2) Sind sie *nicht* kollinear? Dann setzt du $g = h$: Gibt es eine eindeutige Lösung $(t, s)$ $\\implies$ **schneidend**, gibt es einen Widerspruch $\\implies$ **windschief**.',
              analogy: 'Erst schauen, ob zwei Züge auf parallelen Gleisen fahren; nur wenn die Richtungen verschieden sind, prüfst du, ob es eine Kreuzung gibt oder eine Brücke darüberführt.',
              takeaway: 'Lage zweier Geraden immer in 2 Stufen: (1) Kollinearität der Richtungsvektoren prüfen, (2) Punktprobe oder Gleichsetzen.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Die Richtungsvektoren von $g$ und $h$ sind $(1, 2, -1)^T$ und $(-2, -4, 2)^T$. Welche beiden Fälle kommen jetzt noch infrage?',
                options: ['Identisch oder echt parallel', 'Schneidend oder windschief', 'Nur windschief'],
                correct: 0,
                why: 'Da $(-2, -4, 2)^T = -2\\cdot(1, 2, -1)^T$ kollinear ist, können die Geraden nur identisch oder echt parallel sein.',
              },
            },
            {
              title: 'Die drei Ebenenformen sicher ineinander umwandeln',
              text: 'Eine Ebene im $\\mathbb{R}^3$ lässt sich auf drei Arten beschreiben: (1) **Parameterform** $E: \\vec{x} = \\vec{p} + r\\vec{u} + s\\vec{v}$ (zwei linear unabhängige Spannvektoren), (2) **Normalenform** $E: (\\vec{x} - \\vec{p}) \\cdot \\vec{n} = 0$ (jeder Verbindungsvektor in $E$ steht senkrecht auf $\\vec{n}$), (3) **Koordinatenform** $E: n_1 x + n_2 y + n_3 z = d$ mit $d = \\vec{p}\\cdot\\vec{n}$. Der Königsweg von Parameter- zu Koordinatenform: Bilde $\\vec{n} = \\vec{u} \\times \\vec{v}$ und setze den Stützpunkt $\\vec{p}$ ein, um $d = \\vec{p}\\cdot\\vec{n}$ zu erhalten! Umgekehrt liefert die Koordinatenform sofort den Normalenvektor $\\vec{n}$ für Schnittwinkel und Abstände.',
              analogy: 'Die Parameterform ist wie ein Bauplan mit zwei Schienen; die Koordinatenform ist ein Blitz-Detektor, mit dem du für jeden Punkt $(x, y, z)$ in 3 Sekunden prüfst, ob er auf der Ebene liegt.',
              takeaway: 'Von Parameter- zur Koordinatenform in 2 Schritten: $\\vec{n} = \\vec{u}\\times\\vec{v}$, dann $d = \\vec{p}\\cdot\\vec{n}$.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welchen Normalenvektor liest du direkt aus der Ebene $E: 3x - 2y + 5z = 11$ ab?',
                options: ['$\\vec{n} = (3, -2, 5)^T$', '$\\vec{n} = (3, 2, 5)^T$', '$\\vec{n} = (3, -2, 11)^T$'],
                correct: 0,
                why: 'Die Koeffizienten vor $x, y, z$ (inklusive Vorzeichen!) sind direkt die Einträge von $\\vec{n}$.',
              },
            },
            {
              title: 'Abstand Punkt–Ebene mit der Hesseschen Normalform (HNF)',
              text: 'Wie weit ist ein Punkt $Q(q_1\\mid q_2\\mid q_3)$ senkrecht von der Ebene $E: n_1 x + n_2 y + n_3 z = d$ entfernt? Geometrisch projizieren wir den Vektor $\\vec{PQ}$ auf den **normierten** Normalenvektor $\\vec{n}_0 = \\frac{\\vec{n}}{|\\vec{n}|}$! Da $\\vec{p}\\cdot\\vec{n} = d$ gilt, vereinfacht sich $(\\vec{q}-\\vec{p})\\cdot\\vec{n}_0$ zur berühmten **Hesseschen Normalform (HNF)**: $d(Q, E) = \\frac{|n_1 q_1 + n_2 q_2 + n_3 q_3 - d|}{\\sqrt{n_1^2 + n_2^2 + n_3^2}}$. Wichtig: Bringe $d$ immer auf die linke Seite ($- d$) und vergiss das Teilen durch $|\\vec{n}|$ nicht!',
              analogy: 'Ohne das Teilen durch $|\\vec{n}|$ würdest du in einer verzerrten Skala messen — erst durch $|\\vec{n}|$ wird das Lineal auf echte Meter geeicht.',
              takeaway: 'HNF: Punkt in $n_1 x + n_2 y + n_3 z - d$ einsetzen, Betrag nehmen, durch $|\\vec{n}|$ teilen — fertig ist der exakte Abstand!',
              pitfall: 'Vergiss niemals das $- d$ im Zähler und das Normieren durch $|\\vec{n}|$! Bei $2x + y - 2z = 6$ steht im Zähler $|2q_1 + q_2 - 2q_3 - 6|$ und im Nenner $\\sqrt{4+1+4} = 3$.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Wie groß ist der Abstand des Ursprungs $O(0\\mid 0\\mid 0)$ zur Ebene $E: 2x + y - 2z = 9$?',
                options: ['3 LE', '9 LE', '4,5 LE'],
                correct: 0,
                why: '$d(O, E) = \\frac{|0 + 0 - 0 - 9|}{\\sqrt{2^2 + 1^2 + (-2)^2}} = \\frac{9}{3} = 3\\,\\text{LE}$.',
              },
            },
          ],
          figures: [
            {
              caption: 'Entscheidungsbaum für die Lagebeziehung zweier Geraden im dreidimensionalen Raum.',
              diagram: {
                type: 'decision',
                title: 'Lagebeziehung zweier Geraden g und h im R³',
                question: 'Sind die Richtungsvektoren u und v kollinear?',
                yes: {
                  question: 'Liegt der Stützpunkt von g auf h?',
                  yes: 'Identisch (g = h)',
                  no: 'Echt parallel (g ∥ h)',
                },
                no: {
                  question: 'Hat g = h eine eindeutige Lösung (t, s)?',
                  yes: 'Schneidend (1 Schnittpunkt)',
                  no: 'Windschief (kein Schnittpunkt)',
                },
              },
            },
            {
              caption: 'Die drei Darstellungsformen einer Ebene und wofür jede besonders stark ist.',
              diagram: planeFormsDiagram,
            },
          ],
          example: {
            problem: 'Wandle $E: \\vec{x} = \\begin{pmatrix}1\\\\0\\\\2\\end{pmatrix} + r\\begin{pmatrix}1\\\\2\\\\0\\end{pmatrix} + s\\begin{pmatrix}0\\\\1\\\\1\\end{pmatrix}$ in die Koordinatenform um und berechne den Abstand von $Q(3\\mid 1\\mid 5)$ zu $E$.',
            steps: [
              'Normalenvektor via Kreuzprodukt: $\\vec{n} = \\begin{pmatrix}1\\\\2\\\\0\\end{pmatrix} \\times \\begin{pmatrix}0\\\\1\\\\1\\end{pmatrix} = \\begin{pmatrix}2\\cdot 1 - 0\\cdot 1 \\\\ 0\\cdot 0 - 1\\cdot 1 \\\\ 1\\cdot 1 - 2\\cdot 0\\end{pmatrix} = \\begin{pmatrix}2\\\\-1\\\\1\\end{pmatrix}$.',
              'Konstante $d = \\vec{p}\\cdot\\vec{n} = 1\\cdot 2 + 0\\cdot(-1) + 2\\cdot 1 = 4$. Koordinatenform: $E: 2x - y + z = 4$.',
              'Betrag des Normalenvektors: $|\\vec{n}| = \\sqrt{2^2 + (-1)^2 + 1^2} = \\sqrt{6}$.',
              'HNF anwenden: $d(Q, E) = \\frac{|2\\cdot 3 - 1 + 5 - 4|}{\\sqrt{6}} = \\frac{|6|}{\\sqrt{6}} = \\sqrt{6} \\approx 2{,}45\\,\\text{LE}$.',
            ],
            answer: '$E: 2x - y + z = 4$, Abstand $d(Q, E) = \\sqrt{6} \\approx 2{,}45\\,\\text{LE}$.',
            checkpoint: {
              afterStep: 1,
              question: 'Wie überprüfst du in 2 Sekunden, ob $E: 2x - y + z = 4$ stimmt?',
              options: [
                'Setze Stützpunkt $P(1\\mid 0\\mid 2)$ ein ($2 - 0 + 2 = 4$) und prüfe $\\vec{n}\\cdot\\vec{u}=0, \\vec{n}\\cdot\\vec{v}=0$',
                'Multipliziere alle Zahlen mit 4',
                'Prüfe, ob $(0\\mid 0\\mid 0)$ auf $E$ liegt',
              ],
              correct: 0,
              explain: 'Stützpunkt erfüllt die Gleichung und beide Spannvektoren stehen senkrecht auf $\\vec{n}$ — damit ist die Ebene 100 % verifiziert.',
            },
            whatIf: {
              question: 'Welchen Abstand hat eine zu $E$ parallele Ebene $E_2: 2x - y + z = 10$ von $E$?',
              answer: 'Da beide denselben Normalenvektor besitzen, ist ihr Abstand einfach $\\frac{|10 - 4|}{\\sqrt{6}} = \\frac{6}{\\sqrt{6}} = \\sqrt{6}$.',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'HNF-Abstand zu E: 2x + y − 2z = 6',
              expr: 'abs(2*x + y - 2*z - 6) / 3',
              vars: [
                { name: 'x', label: 'Punkt x', min: -6, max: 6, step: 1, value: 3, unit: '' },
                { name: 'y', label: 'Punkt y', min: -6, max: 6, step: 1, value: 3, unit: '' },
                { name: 'z', label: 'Punkt z', min: -6, max: 6, step: 1, value: 0, unit: '' },
              ],
              result: { label: 'Abstand d(Q, E)', unit: 'LE' },
              ask: 'Finde Punkte (x, y, z), die direkt AUF der Ebene liegen (Abstand = 0), und Punkte mit genau 2 LE Abstand!',
            },
          ],
          bossIndex: 4,
          tasks: [
            makeLabelTask(
              'Ordne die fehlenden Begriffe in der Übersicht der drei Ebenenformen richtig zu.',
              planeFormsDiagram,
              [0, 4, 8],
              ['Überlege, welche Form zwei Spannvektoren hat, welche (x−p)·n=0 nutzt und welche n₁x+n₂y+n₃z=d schreibt.'],
              'Parameterform nutzt Stütz- und Spannvektoren, Normalenform nutzt das Skalarprodukt mit n, und die Koordinatenform macht Punktproben und HNF sofort ablesbar.',
            ),
            {
              type: 'calc',
              afterBite: 2,
              level: 2,
              problem: 'Berechne mit der Hesseschen Normalform den Abstand des Punktes $Q(4\\mid 2\\mid -1)$ zur Ebene $E: 2x + 2y - z = 1$.',
              answer: { type: 'number', value: '4', tolerance: 0.01 },
              hints: ['Normalenvektor $\\vec{n} = (2, 2, -1)^T$ hat die Länge $\\sqrt{4+4+1} = 3$.', 'Setze $Q$ in $|2x + 2y - z - 1| / 3$ ein.'],
              steps: [
                '$|\\vec{n}| = \\sqrt{2^2 + 2^2 + (-1)^2} = \\sqrt{9} = 3$.',
                'Zähler: $|2\\cdot 4 + 2\\cdot 2 - (-1) - 1| = |8 + 4 + 1 - 1| = 12$.',
                '$d(Q, E) = 12 / 3 = 4$.',
              ],
            },
            {
              type: 'tune',
              afterBite: 2,
              level: 2,
              prompt: 'Lande die Drohne exakt auf der schrägen Dachfläche $E: 2x + 2y + z = 9$! Stelle die Höhe $z$ bei fester Position $(x=2, y=2)$ so ein, dass der HNF-Abstand $\\frac{|2\\cdot 2 + 2\\cdot 2 + z - 9|}{3}$ unter **0,05** sinkt.',
              expr: 'abs(2*2 + 2*2 + z - 9) / 3',
              vars: [{ name: 'z', label: 'Flughöhe z', min: -3, max: 6, step: 0.5, init: 5, unit: 'm' }],
              result: { label: 'Abstand d(Q, E)', unit: 'm' },
              plot: { xVar: 'z', min: -3, max: 6 },
              goal: { kind: 'below', value: 0.05, claim: 'Senke den Abstand auf 0 (Landung auf E)!' },
              predictFirst: {
                q: 'Für $(2, 2, z)$ ergibt $2\\cdot 2 + 2\\cdot 2 + z = 9$, also $8 + z = 9$. Welche Höhe $z$ trifft die Ebene?',
                options: ['z = 1', 'z = 4', 'z = -1'],
                correct: 0,
              },
              hints: ['Löse $8 + z - 9 = 0$.'],
              explain: 'Bei $z = 1$ erfüllt $Q(2\\mid 2\\mid 1)$ die Ebenengleichung exakt: Abstand $= 0$.',
            },
            {
              type: 'classify',
              afterBite: 0,
              level: 2,
              prompt: 'Ordne jede Beschreibung der korrekten Lagebeziehung zwischen einer Geraden $g$ und einer Ebene $E$ (mit Normalenvektor $\\vec{n}$) zu.',
              groups: ['Gerade schneidet Ebene', 'Gerade echt parallel zu Ebene', 'Gerade liegt in Ebene'],
              items: [
                { text: 'Richtungsvektor $\\vec{u} \\cdot \\vec{n} \\neq 0$', group: 0 },
                { text: '$\\vec{u} \\cdot \\vec{n} = 0$ und Stützpunkt $P \\notin E$', group: 1 },
                { text: '$\\vec{u} \\cdot \\vec{n} = 0$ und Stützpunkt $P \\in E$', group: 2 },
                { text: 'Einsetzen von $g$ in $E$ führt zu $0\\cdot t = 5$ (Widerspruch)', group: 1 },
                { text: 'Einsetzen von $g$ in $E$ führt zu $0\\cdot t = 0$ (allgemeingültig)', group: 2 },
              ],
              hints: ['Steht der Richtungsvektor $\\vec{u}$ senkrecht auf dem Normalenvektor $\\vec{n}$, verläuft die Gerade parallel zur Ebene!'],
              explain: 'Achtung: $\\vec{u}\\cdot\\vec{n}=0$ bedeutet Gerade **parallel** zur Ebene (da $\\vec{n}$ senkrecht auf $E$ steht!).',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Geraden, Ebenen und Abstände im $\\mathbb{R}^3$ treffen zu?',
              options: [
                'Die Ebene $x + 2y + 3z = 0$ geht durch den Koordinatenursprung $O(0\\mid 0\\mid 0)$.',
                'Wenn der Richtungsvektor $\\vec{u}$ einer Geraden senkrecht auf dem Normalenvektor $\\vec{n}$ einer Ebene steht, ist die Gerade parallel zur Ebene oder liegt in ihr.',
                'Zwei Ebenen mit kollinearen Normalenvektoren sind parallel oder identisch.',
                'Bei zwei windschiefen Geraden sind ihre Richtungsvektoren stets parallel.',
              ],
              correct: [0, 1, 2],
              hints: ['Windschiefe Geraden haben gerade *nicht*-parallele Richtungsvektoren!'],
              explain: '$d=0$ heißt Ursprungsebene, $\\vec{u}\\perp\\vec{n}$ heißt parallel/enthalten, und kollineare Normalenvektoren liefern parallele oder identische Ebenen.',
            },
          ],
        }),
      },
    ],
    test: makeSet('smat-st4-test', now, {
      kind: 'math',
      topic: 'Stufentest 4: Vektoren & Analytische Geometrie',
      intro: 'Beweise deine Raumgeometrie-Sicherheit in fünf abwechslungsreichen Aufgaben zu Vektoren, Skalar-/Kreuzprodukt, Ebenen und HNF.',
      tasks: [
        {
          type: 'calc',
          level: 1,
          problem: 'Gegeben sind $A(1\\mid 4\\mid -2)$ und $B(3\\mid 2\\mid -1)$. Berechne den Betrag $|\\vec{AB}|$.',
          answer: { type: 'number', value: '3', tolerance: 0.01 },
          hints: ['$\\vec{AB} = \\vec{B} - \\vec{A} = (2, -2, 1)^T$.'],
          steps: ['$|\\vec{AB}| = \\sqrt{2^2 + (-2)^2 + 1^2} = \\sqrt{9} = 3$.'],
        },
        {
          type: 'calc',
          level: 2,
          problem: 'Berechne den Flächeninhalt des Dreiecks $ABC$ mit $\\vec{AB} = (6, 0, 0)^T$ und $\\vec{AC} = (2, 5, 0)^T$.',
          answer: { type: 'number', value: '15', tolerance: 0.01 },
          hints: ['Nutze $A_\\triangle = \\frac{1}{2}|\\vec{AB} \\times \\vec{AC}|$.'],
          steps: ['$\\vec{AB}\\times\\vec{AC} = (0, 0, 30)^T \\implies A_\\triangle = \\frac{1}{2}\\cdot 30 = 15$.'],
        },
        {
          type: 'spotError',
          level: 2,
          prompt: 'Finde den Fehler in dieser HNF-Abstandsberechnung von $Q(1\\mid 2\\mid 2)$ zu $E: 3x + 4z = 21$.',
          steps: [
            'Schritt 1: Normalenvektor ablesen: $\\vec{n} = (3, 0, 4)^T$.',
            'Schritt 2: Betrag berechnen: $|\\vec{n}| = \\sqrt{3^2 + 0^2 + 4^2} = 5$.',
            'Schritt 3: Einsetzen: $d(Q, E) = \\frac{|3\\cdot 1 + 4\\cdot 2 + 21|}{5} = \\frac{32}{5} = 6{,}4$.',
          ],
          errorIndex: 2,
          fixes: [
            'Die Konstante $d = 21$ muss subtrahiert werden: $\\frac{|3 + 8 - 21|}{5} = \\frac{|-10|}{5} = 2$.',
            'Der Normalenvektor lautet $(3, 4, 0)^T$.',
            'Man muss durch $25$ statt durch $5$ teilen.',
          ],
          correctFix: 0,
          hints: ['Aus $n_1 x + n_2 y + n_3 z = d$ wird $n_1 x + n_2 y + n_3 z - d = 0$!'],
        },
        {
          type: 'connect',
          level: 2,
          prompt: 'Verbinde jedes algebraische Kriterium mit seiner geometrischen Bedeutung im $\\mathbb{R}^3$.',
          nodes: [
            { id: 'c1', label: 'a · b = 0', role: 'Kriterium' },
            { id: 'c2', label: 'a × b = 0', role: 'Kriterium' },
            { id: 'c3', label: '(a × b) · c = 0', role: 'Kriterium' },
            { id: 'c4', label: 'u · n = 0 (Gerade & Ebene)', role: 'Kriterium' },
            { id: 'g1', label: 'Orthogonalität (90°)', role: 'Bedeutung' },
            { id: 'g2', label: 'Kollinearität (parallel)', role: 'Bedeutung' },
            { id: 'g3', label: 'Komplanarität (eine Ebene)', role: 'Bedeutung' },
            { id: 'g4', label: 'Gerade parallel zu / in Ebene', role: 'Bedeutung' },
          ],
          edgeKinds: [{ id: 'means', label: 'bedeutet' }],
          expected: [
            { from: 'c1', to: 'g1', kind: 'means' },
            { from: 'c2', to: 'g2', kind: 'means' },
            { from: 'c3', to: 'g3', kind: 'means' },
            { from: 'c4', to: 'g4', kind: 'means' },
          ],
          hints: ['Skalarprodukt 0 = 90°; Kreuzprodukt 0 = parallel; Spatprodukt 0 = kein Volumen.'],
        },
        {
          type: 'multi',
          level: 3,
          prompt: 'Welche Aussagen aus Stufe 4 sind korrekt? (Wähle alle richtigen)',
          options: [
            'Der Verbindungsvektor von $A$ nach $B$ lautet $\\vec{AB} = \\vec{B} - \\vec{A}$.',
            'Das Kreuzprodukt zweier Vektoren ist antikommutativ: $\\vec{b}\\times\\vec{a} = -(\\vec{a}\\times\\vec{b})$.',
            'Im $\\mathbb{R}^3$ können zwei nicht-parallele Geraden windschief sein.',
            'Die Projektion von $\\vec{a}$ auf $\\vec{b}$ verdoppelt sich, wenn man $\\vec{b}$ verdoppelt.',
          ],
          correct: [0, 1, 2],
          hints: ['Die Projektion hängt nur von der Richtung von $\\vec{b}$ ab, nicht von seiner Länge!'],
        },
      ],
    }),
    project: {
      title: 'Praxisprojekt Stufe 4: 3D-Drohnenflugbahn & Sicherheitsabstand zu einem Solardach',
      brief: 'Ein schräges Solardach wird durch die drei Eckpunkte $A(0\\mid 0\\mid 4)$, $B(6\\mid 0\\mid 4)$ und $C(0\\mid 4\\mid 7)$ begrenzt. Eine Inspektionsdrohne fliegt auf der Geraden $g: \\vec{x} = (2\\mid 2\\mid 10)^T + t\\cdot(1\\mid 0\\mid 0)^T$. Erstelle ein vollständiges Geometrie-Gutachten mit Dachfläche, Ebenengleichung und Sicherheitsabstand.',
      steps: [
        'Bilde die Kantenvektoren $\\vec{AB}$ und $\\vec{AC}$ und bestimme die Fläche des dreieckigen Dachabschnitts $ABC$ mittels Kreuzprodukt.',
        'Stelle aus dem Normalenvektor $\\vec{n} = \\vec{AB} \\times \\vec{AC}$ (gekürzt auf kleinste ganze Zahlen) die Koordinatenform der Dachebene $E$ auf.',
        'Prüfe die Lagebeziehung zwischen der Flugbahn $g$ und der Dachebene $E$ über $\\vec{u}\\cdot\\vec{n}$.',
        'Berechne mit der Hesseschen Normalform den exakten Mindestabstand der Drohne zum Dach und bewerte, ob die Sicherheitsvorgabe von mindestens $3\\,\\text{m}$ eingehalten wird.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Kantenvektoren AB, AC, Kreuzprodukt & Dreiecksfläche (15 m²)', points: 3 },
        { criterion: 'Korrekte Koordinatenform der Dachebene E: 3y − 4z = −16 (bzw. −3y + 4z = 16)', points: 3 },
        { criterion: 'Nachweis, dass die Flugbahn echt parallel zur Dachebene verläuft (u · n = 0)', points: 2 },
        { criterion: 'Korrekte HNF-Abstandsberechnung (3,6 m ≥ 3 m → sicher)', points: 2 },
      ],
      solution: `1. **Kantenvektoren & Dreiecksfläche:**
   - $\\vec{AB} = (6, 0, 0)^T$, $\\vec{AC} = (0, 4, 3)^T$.
   - Kreuzprodukt: $\\vec{AB} \\times \\vec{AC} = (0\\cdot 3 - 0\\cdot 4,\\; 0\\cdot 0 - 6\\cdot 3,\\; 6\\cdot 4 - 0\\cdot 0)^T = (0, -18, 24)^T$.
   - Betrag: $\\sqrt{0^2 + (-18)^2 + 24^2} = \\sqrt{324 + 576} = \\sqrt{900} = 30$.
   - Dreiecksfläche: $A_{\\triangle} = \\frac{1}{2} \\cdot 30 = 15\\,\\text{m}^2$.

2. **Koordinatenform der Dachebene $E$:**
   - Gekürzter Normalenvektor: $\\vec{n} = \\frac{1}{6}(0, -18, 24)^T = (0, -3, 4)^T$ (Betrag $|\\vec{n}| = 5$).
   - Stützpunkt $A(0\\mid 0\\mid 4)$ einsetzen: $d = 0\\cdot 0 - 3\\cdot 0 + 4\\cdot 4 = 16$.
   - Koordinatenform: $E: -3y + 4z = 16$.

3. **Lagebeziehung von Flugbahn $g$ und Ebene $E$:**
   - Richtungsvektor $\\vec{u} = (1, 0, 0)^T$: $\\vec{u} \\cdot \\vec{n} = 1\\cdot 0 + 0\\cdot(-3) + 0\\cdot 4 = 0$.
   - Stützpunkt $P(2\\mid 2\\mid 10)$ testen: $-3(2) + 4(10) = 34 \\neq 16$.
   - Die Flugbahn verläuft **echt parallel** zur Dachebene $E$ (konstanter Abstand entlang der gesamten Strecke!).

4. **Mindestabstand via HNF:**
   - $d(P, E) = \\frac{|-3\\cdot 2 + 4\\cdot 10 - 16|}{\\sqrt{0^2 + (-3)^2 + 4^2}} = \\frac{|34 - 16|}{5} = \\frac{18}{5} = 3{,}6\\,\\text{m}$.
   - Ergebnis: Da $3{,}6\\,\\text{m} \\ge 3\\,\\text{m}$, wird der Sicherheitsabstand auf der gesamten Flugbahn eingehalten.`,
    },
  };

  /* ============================================================================
     STUFE 5: MATRIZEN, LGS & DETERMINANTEN
     ============================================================================ */

  const s5: Stage = {
    id: 'smat-st5',
    name: 'Stufe 5: Matrizen, LGS & Determinanten',
    goal: 'Matrizen geometrisch als lineare Abbildungen verstehen, lineare Gleichungssysteme per Gauß-Elimination und Rang analysieren, Determinanten und Inverse berechnen sowie Eigenwerte, Eigenvektoren und Diagonalisierung anwenden.',
    sheet: `# Höhere Mathematik Stufe 5 – Spickzettel: Matrizen, LGS & Determinanten

- **Matrizen als lineare Abbildungen:** Die Spalten einer Matrix $A$ sind genau die **Bilder der Standard-Basisvektoren** ($A\\vec{e}_1, A\\vec{e}_2, \\dots$).
  - Matrixprodukt $C = A\\cdot B$: Nur definiert, wenn Spaltenzahl$(A) = $ Zeilenzahl$(B)$ („Zeile mal Spalte“). **Nicht kommutativ:** Im Allgemeinen $AB \\neq BA$!
  - Komposition von rechts nach links: $B(A\\vec{x}) = (BA)\\vec{x}$ — erst $A$, dann $B$.
  - Wichtige $2\\times 2$-Abbildungen: Drehung $R_\\theta = \\begin{pmatrix}\\cos\\theta & -\\sin\\theta\\\\\\sin\\theta & \\cos\\theta\\end{pmatrix}$, Skalierung $\\begin{pmatrix}s_x & 0\\\\0 & s_y\\end{pmatrix}$, Scherung $\\begin{pmatrix}1 & k\\\\0 & 1\\end{pmatrix}$.
- **Gauß-Elimination & Rang:** Erlaubte elementare Zeilenumformungen (verändern die Lösungsmenge nicht): (1) Zeilen tauschen, (2) Zeile mit $c \\neq 0$ multiplizieren, (3) Vielfaches einer Zeile zu einer anderen addieren.
  - **Rang** $\\operatorname{rang}(A)$ = Anzahl der Nicht-Nullzeilen (Pivot-Elemente) in Zeilenstufenform.
  - **Lösbarkeitskriterium (Rouché–Capelli):**
    - $\\operatorname{rang}(A) < \\operatorname{rang}(A\\mid b)$: **keine Lösung** (Widerspruchszeile $[0 \\dots 0 \\mid c \\neq 0]$).
    - $\\operatorname{rang}(A) = \\operatorname{rang}(A\\mid b) = n$: **eindeutige Lösung**.
    - $\\operatorname{rang}(A) = \\operatorname{rang}(A\\mid b) < n$: **unendlich viele Lösungen** mit $n - \\operatorname{rang}(A)$ freien Parametern.
  - **Dimensionssatz (Rangsatz):** $\\dim(\\operatorname{Kern}(A)) + \\dim(\\operatorname{Bild}(A)) = n$ (Spaltenzahl).
- **Determinanten & Inverse:**
  - $2\\times 2$: $\\det\\begin{pmatrix}a & b\\\\c & d\\end{pmatrix} = ad - bc$. Geometrisch: $|\\det(A)|$ ist der **Flächen-/Volumen-Skalierungsfaktor**, das Vorzeichen gibt die Orientierung an ($<0$: Spiegelung).
  - $3\\times 3$: **Regel von Sarrus** oder **Laplace-Entwicklung** (bevorzugt nach einer Zeile/Spalte mit vielen Nullen!).
  - Rechenregeln: $\\det(AB) = \\det(A)\\det(B)$, $\\det(A^T) = \\det(A)$, $\\det(A^{-1}) = \\frac{1}{\\det(A)}$, $\\det(kA) = k^n \\det(A)$ ($n\\times n$-Matrix!).
  - $2\\times 2$-Inverse (für $ad - bc \\neq 0$): $A^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix}d & -b\\\\-c & a\\end{pmatrix}$.
- **Eigenwerte, Eigenvektoren & Diagonalisierung:**
  - Eigenwertgleichung: $A\\vec{v} = \\lambda\\vec{v}$ mit $\\vec{v} \\neq \\vec{0}$ (Richtung bleibt unter $A$ unverändert, nur Skalierung um $\\lambda$).
  - **Charakteristisches Polynom:** $p(\\lambda) = \\det(A - \\lambda I) = 0$. Kontrolle für $n\\times n$: $\\sum \\lambda_i = \\operatorname{Spur}(A)$ und $\\prod \\lambda_i = \\det(A)$.
  - **Diagonalisierung:** $A = P D P^{-1}$ (falls $n$ linear unabhängige Eigenvektoren existieren) $\\implies A^k = P D^k P^{-1}$.
  - **Markov-Ketten & PageRank:** Spaltenstochastische Matrizen (Spaltensumme $= 1$) besitzen stets den Eigenwert $\\lambda = 1$; der zugehörige Eigenvektor ist die stationäre Verteilung.`,
    lessons: [
      /* ---------- Lektion 17 ---------- */
      {
        id: 'smat-l17',
        title: 'Matrizen als lineare Abbildungen: Drehung, Spiegelung, Scherung & Komposition',
        goal: 'Matrizen geometrisch als Transformationen des Raums lesen, Matrixprodukte sicher ausführen und Nicht-Kommutativität anschaulich begründen.',
        set: makeSet('smat-l17-set', now, {
          kind: 'math',
          topic: 'Matrizen als lineare Abbildungen',
          intro: 'Eine Matrix ist keine tote Zahlentabelle, sondern eine geometrische Maschine: Ihre Spalten verraten dir auf einen Blick, wohin das Koordinatengitter wandert!',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: '2D-Transformations-Pipeline für eine CAD- & Spiele-Engine',
            role: 'Grafik-Mathematiker:in',
            setting: 'In einer 2D-Engine sollen Bauteile gedreht, skaliert, geschert und gespiegelt werden. Ein Bug vertauscht zwei Matrix-Multiplikationen — plötzlich landen Objekte spiegelverkehrt im falschen Quadranten.',
            goal: 'Jede 2×2-Matrix sofort geometrisch deuten, Matrix-Vektor- und Matrix-Matrix-Produkte sauber berechnen und die Reihenfolge bei Kompositionen beherrschen.',
          },
          glossary: [
            { term: 'Lineare Abbildung', def: 'Transformation f, die Addition und Skalierung erhält: f(u+v)=f(u)+f(v) und f(c·v)=c·f(v). Der Ursprung bleibt stets fest!' },
            { term: 'Spalten-Sicht', def: 'Die j-te Spalte der Matrix A ist exakt das Bild des j-ten Standard-Basisvektors e_j.' },
            { term: 'Scherung', def: 'Flächentreue Verschiebung parallel zu einer Achse — aus einem Rechteck wird ein schräges Parallelogramm.' },
            { term: 'Nicht-Kommutativität', def: 'Bei Matrizen gilt im Allgemeinen AB ≠ BA — die Reihenfolge der Transformationen zählt!' },
          ],
          hook: {
            title: 'Erst tippen: Wohin wandern e₁ und e₂ bei dieser Matrix?',
            text: 'Betrachte die Matrix $A = \\begin{pmatrix}0 & -1\\\\1 & 0\\end{pmatrix}$. Sie bildet den Basisvektor $\\vec{e}_1 = (1,0)^T$ auf die 1. Spalte $(0,1)^T$ ab und $\\vec{e}_2 = (0,1)^T$ auf die 2. Spalte $(-1,0)^T$. Welche geometrische Bewegung steckt dahinter?',
            analogy: 'Stell dir das Zeigerpaar einer Uhr vor: 3 Uhr wandert auf 12 Uhr, und 12 Uhr wandert auf 9 Uhr.',
            check: {
              type: 'choice',
              q: 'Welche geometrische Abbildung beschreibt $A = \\begin{pmatrix}0 & -1\\\\1 & 0\\end{pmatrix}$?',
              options: [
                'Drehung um $+90^\\circ$ gegen den Uhrzeigersinn',
                'Spiegelung an der $x$-Achse',
                'Streckung um den Faktor 2',
              ],
              correct: 0,
              why: 'Ost $(1,0)^T \\to$ Nord $(0,1)^T$ und Nord $(0,1)^T \\to$ West $(-1,0)^T$: exakt eine $90^\\circ$-Drehung gegen den Uhrzeigersinn ($R_{90^\\circ}$)!',
            },
          },
          bites: [
            {
              title: 'Die Spalten-Sicht: Eine Matrix bewegt das ganze Koordinatengitter',
              text: 'Der Schlüssel zu echter Intuition in der Linearen Algebra ist die **Spalten-Sicht**: Wenn du eine Matrix $A = \\begin{pmatrix}a & b\\\\c & d\\end{pmatrix}$ mit einem Vektor $\\vec{x} = \\begin{pmatrix}x\\\\y\\end{pmatrix}$ multiplizierst, bildest du einfach eine **Linearkombination der Spalten**: $A\\vec{x} = x\\begin{pmatrix}a\\\\c\\end{pmatrix} + y\\begin{pmatrix}b\\\\d\\end{pmatrix} = \\begin{pmatrix}ax + by\\\\cx + dy\\end{pmatrix}$. Da eine lineare Abbildung den Ursprung festlässt und parallele, gleichmäßig geteilte Gitterlinien gerade und parallel hält, weißt du alles über $A$, sobald du weißt, wo $\\vec{e}_1 = (1,0)^T$ (= 1. Spalte) und $\\vec{e}_2 = (0,1)^T$ (= 2. Spalte) landen!',
              analogy: 'Eine Matrix ist wie ein Gummituch-Gitter, das am Ursprung festgenagelt ist: Ziehst du die beiden Grundpfeile $\\vec{e}_1$ und $\\vec{e}_2$ an neue Orte, folgt jeder Punkt automatisch mit.',
              takeaway: 'Die Spalten von $A$ sind die Bilder der Basisvektoren $\\vec{e}_1, \\vec{e}_2, \\dots$ — so liest du jede Matrix direkt geometrisch.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Eine lineare Abbildung $A$ bildet $(1,0)^T$ auf $(2,0)^T$ und $(0,1)^T$ auf $(0,-1)^T$ ab. Wie lautet die Matrix $A$?',
                options: [
                  '$\\begin{pmatrix}2 & 0\\\\0 & -1\\end{pmatrix}$',
                  '$\\begin{pmatrix}2 & -1\\\\0 & 0\\end{pmatrix}$',
                  '$\\begin{pmatrix}0 & 2\\\\-1 & 0\\end{pmatrix}$',
                ],
                correct: 0,
                why: '1. Spalte $= A\\vec{e}_1 = (2,0)^T$, 2. Spalte $= A\\vec{e}_2 = (0,-1)^T$. Das ist eine Streckung in $x$ um 2 kombiniert mit Spiegelung an der $x$-Achse.',
              },
            },
            {
              title: 'Der Baukasten: Drehung, Spiegelung, Skalierung & Scherung',
              text: 'Vier Grundmatrizen bauen fast jede 2D-Geometrie: (1) **Skalierung** $\\begin{pmatrix}s_x & 0\\\\0 & s_y\\end{pmatrix}$ dehnt/staucht entlang der Achsen. (2) **Spiegelung** an der $x$-Achse $\\begin{pmatrix}1 & 0\\\\0 & -1\\end{pmatrix}$ (oder an $y=x$: $\\begin{pmatrix}0 & 1\\\\1 & 0\\end{pmatrix}$) klappt die Orientierung um. (3) **Scherung** $\\begin{pmatrix}1 & k\\\\0 & 1\\end{pmatrix}$ hält die $x$-Achse fest und kippt die $y$-Achse seitlich weg (Rechteck $\\to$ Parallelogramm gleicher Fläche!). (4) **Drehung** um Winkel $\\theta$ gegen den Uhrzeigersinn: $R_\\theta = \\begin{pmatrix}\\cos\\theta & -\\sin\\theta\\\\\\sin\\theta & \\cos\\theta\\end{pmatrix}$.',
              analogy: 'Wie vier Werkzeuge in einem Grafikprogramm: Zoomen (Skalieren), Klappen (Spiegeln), Schrägstellen (Scheren) und Rotieren (Drehen).',
              takeaway: 'Teste jede 2×2-Matrix im Kopf an $\\vec{e}_1$ (1. Spalte) und $\\vec{e}_2$ (2. Spalte), um ihren Typ sofort zu erkennen.',
              figure: 0,
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Welche Matrix beschreibt eine horizontale **Scherung** (die $x$-Achse bleibt fix, $(0,1)^T$ wandert nach $(2,1)^T$)?',
                options: [
                  '$\\begin{pmatrix}1 & 2\\\\0 & 1\\end{pmatrix}$',
                  '$\\begin{pmatrix}2 & 0\\\\0 & 1\\end{pmatrix}$',
                  '$\\begin{pmatrix}1 & 0\\\\2 & 1\\end{pmatrix}$',
                ],
                correct: 0,
                why: '1. Spalte $(1,0)^T$ bleibt unverändert, 2. Spalte wandert auf $(2,1)^T$.',
              },
            },
            {
              title: 'Matrix-Multiplikation als Hintereinanderausführung (Komposition)',
              text: 'Wendest du erst Abbildung $A$ auf $\\vec{x}$ an und danach Abbildung $B$ auf das Ergebnis $A\\vec{x}$, erhältst du $B(A\\vec{x}) = (B\\cdot A)\\vec{x}$. Deshalb liest man Matrixprodukte **von rechts nach links**: Erst $A$, dann $B$! Rechnerisch gilt das **Falk-Schema (Zeile mal Spalte)**: Der Eintrag $(AB)_{ij}$ ist das Skalarprodukt aus der $i$-ten Zeile von $A$ und der $j$-ten Spalte von $B$. Das Produkt $A \\cdot B$ existiert nur, wenn Spaltenzahl$(A) = $ Zeilenzahl$(B)$ („Innenzahlen müssen gleich sein“). Entscheidend: **Matrix-Multiplikation ist NICHT kommutativ** ($AB \\neq BA$)! Erst um $90^\\circ$ drehen und dann an der $x$-Achse spiegeln liefert ein anderes Bild als erst spiegeln und dann drehen.',
              analogy: 'Erst Socken anziehen, dann Schuhe — das funktioniert. Erst Schuhe, dann Socken ergibt ein völlig anderes Ergebnis ($AB \\neq BA$)!',
              takeaway: '$(BA)\\vec{x}$ bedeutet: zuerst $A$, danach $B$. Immer Zeile mal Spalte rechnen und niemals Faktoren blind vertauschen!',
              pitfall: 'Auch bei quadratischen Matrizen kann $A \\cdot B = 0$ sein, obwohl weder $A$ noch $B$ die Nullmatrix ist (Nullteiler)!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Für zwei $2\\times 2$-Matrizen $A$ und $B$ gilt immer $A \\cdot B = B \\cdot A$.',
                answer: false,
                why: 'Falsch! Matrixmultiplikation ist im Allgemeinen nicht kommutativ — die Reihenfolge der Transformationen entscheidet.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier wichtigsten 2×2-Transformationsmatrizen im direkten Überblick.',
              diagram: {
                type: 'table',
                title: 'Elementare 2×2-Transformationsmatrizen',
                headers: ['Abbildung', 'Matrix A', 'Bild von e₁', 'Bild von e₂'],
                rows: [
                  ['Skalierung', '[[s_x, 0], [0, s_y]]', '(s_x, 0)', '(0, s_y)'],
                  ['Spiegelung x-Achse', '[[1, 0], [0, -1]]', '(1, 0)', '(0, -1)'],
                  ['Scherung (horiz.)', '[[1, k], [0, 1]]', '(1, 0)', '(k, 1)'],
                  ['Drehung um θ', '[[cos θ, -sin θ], [sin θ, cos θ]]', '(cos θ, sin θ)', '(-sin θ, cos θ)'],
                ],
              },
            },
            {
              caption: 'Komposition linearer Abbildungen: Das Matrixprodukt BA liest sich von rechts nach links.',
              diagram: {
                type: 'flow',
                title: 'Hintereinanderausführung (B · A) · x',
                steps: [
                  'Eingangsvektor x',
                  '1. Abbildung A anwenden → A·x',
                  '2. Abbildung B anwenden → B·(A·x)',
                  'Zusammengefasst: (B·A) · x',
                ],
              },
            },
          ],
          example: {
            problem: 'Gegeben sind $A = \\begin{pmatrix}1 & 2\\\\0 & 1\\end{pmatrix}$ (Scherung) und $B = \\begin{pmatrix}0 & -1\\\\1 & 0\\end{pmatrix}$ ($90^\\circ$-Drehung). Berechne $B\\cdot A$ und $A\\cdot B$ und vergleiche beide.',
            steps: [
              '$B \\cdot A$ (erst scheren, dann drehen): $\\begin{pmatrix}0 & -1\\\\1 & 0\\end{pmatrix}\\begin{pmatrix}1 & 2\\\\0 & 1\\end{pmatrix} = \\begin{pmatrix}0\\cdot 1 + (-1)\\cdot 0 & 0\\cdot 2 + (-1)\\cdot 1 \\\\ 1\\cdot 1 + 0\\cdot 0 & 1\\cdot 2 + 0\\cdot 1\\end{pmatrix} = \\begin{pmatrix}0 & -1\\\\1 & 2\\end{pmatrix}$.',
              '$A \\cdot B$ (erst drehen, dann scheren): $\\begin{pmatrix}1 & 2\\\\0 & 1\\end{pmatrix}\\begin{pmatrix}0 & -1\\\\1 & 0\\end{pmatrix} = \\begin{pmatrix}1\\cdot 0 + 2\\cdot 1 & 1\\cdot(-1) + 2\\cdot 0 \\\\ 0\\cdot 0 + 1\\cdot 1 & 0\\cdot(-1) + 1\\cdot 0\\end{pmatrix} = \\begin{pmatrix}2 & -1\\\\1 & 0\\end{pmatrix}$.',
              'Vergleich: $BA = \\begin{pmatrix}0 & -1\\\\1 & 2\\end{pmatrix} \\neq \\begin{pmatrix}2 & -1\\\\1 & 0\\end{pmatrix} = AB$.',
            ],
            answer: '$BA = \\begin{pmatrix}0 & -1\\\\1 & 2\\end{pmatrix} \\neq AB = \\begin{pmatrix}2 & -1\\\\1 & 0\\end{pmatrix}$.',
            checkpoint: {
              afterStep: 0,
              question: 'Welches Produkt wendest du an, wenn ein Vektor $\\vec{x}$ ZUERST geschert ($A$) und DANACH gedreht ($B$) werden soll?',
              options: ['$B \\cdot A$', '$A \\cdot B$', 'Beide sind identisch'],
              correct: 0,
              explain: 'Da $\\vec{x}$ rechts steht, trifft $A$ zuerst auf $\\vec{x}$: $B(A\\vec{x}) = (BA)\\vec{x}$.',
            },
            whatIf: {
              question: 'Gibt es überhaupt Transformationen, die kommutieren ($AB = BA$)?',
              answer: 'Ja! Zum Beispiel zwei 2D-Drehungen $R_\\alpha R_\\beta = R_{\\alpha+\\beta} = R_\\beta R_\\alpha$ oder zwei reine Diagonal-Skalierungen kommutieren immer.',
            },
          },
          labs: [
            {
              type: 'vectors',
              matrix: [[1, 1], [0, 1]],
              ask: 'Teste im 2D-Matrix-Labor verschiedene Matrizen: Scherung [[1,1],[0,1]], Drehung [[0,-1],[1,0]] und Spiegelung [[1,0],[0,-1]] — verfolge die beiden farbigen Basisvektoren!',
            },
            {
              type: 'geo',
              mode: 'transform',
              ask: 'Probiere im Geometrie-Labor lineare Transformationen an einer Figur aus und beobachte, wie Flächen und Winkel reagieren!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Berechne die erste Komponente ($y_1$) des Matrix-Vektor-Produkts $\\begin{pmatrix}2 & -3\\\\4 & 1\\end{pmatrix}\\begin{pmatrix}5\\\\2\\end{pmatrix}$.',
              answer: { type: 'number', value: '4', tolerance: 0 },
              hints: ['1. Zeile mal Spaltenvektor: $2\\cdot 5 + (-3)\\cdot 2$.'],
              steps: ['$y_1 = 2\\cdot 5 + (-3)\\cdot 2 = 10 - 6 = 4$ (gesamter Vektor: $(4, 22)^T$).'],
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Ordne jede $2\\times 2$-Matrix ihrem geometrischen Transformationstyp zu.',
              groups: ['Skalierung', 'Spiegelung', 'Scherung', 'Drehung'],
              items: [
                { text: '$\\begin{pmatrix}3 & 0\\\\0 & 0{,}5\\end{pmatrix}$', group: 0 },
                { text: '$\\begin{pmatrix}0 & 1\\\\1 & 0\\end{pmatrix}$', group: 1 },
                { text: '$\\begin{pmatrix}1 & -2\\\\0 & 1\\end{pmatrix}$', group: 2 },
                { text: '$\\begin{pmatrix}0 & -1\\\\1 & 0\\end{pmatrix}$', group: 3 },
                { text: '$\\begin{pmatrix}-1 & 0\\\\0 & 1\\end{pmatrix}$', group: 1 },
              ],
              hints: ['Diagonal mit positiven Einträgen = Skalierung; negative Determinante (Orientierungsumkehr) = Spiegelung; 1en auf Diagonale + ein Eintrag daneben = Scherung.'],
              explain: 'Jede Matrix verrät ihre Geometrie sofort über die Bilder von $\\vec{e}_1$ (1. Spalte) und $\\vec{e}_2$ (2. Spalte).',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Ein Entwickler will eine $2\\times 3$-Matrix $A$ mit einer $2\\times 3$-Matrix $B$ multiplizieren und rechnet komponentenweise. Wo liegt der Denkfehler?',
              steps: [
                'Schritt 1: Gegeben sind zwei Matrizen $A, B \\in \\mathbb{R}^{2\\times 3}$.',
                'Schritt 2: Da beide dieselbe Form $2\\times 3$ haben, ist das Matrixprodukt $A\\cdot B$ definiert.',
                'Schritt 3: Man multipliziert einfach $c_{ij} = a_{ij} \\cdot b_{ij}$ eintragweise.',
              ],
              errorIndex: 1,
              fixes: [
                'Für das Matrixprodukt $A\\cdot B$ muss Spaltenzahl$(A)$ gleich Zeilenzahl$(B)$ sein ($3 \\neq 2$); außerdem wird Zeile mal Spalte gerechnet (nicht eintragweise)!',
                'Matrixprodukte existieren nur für $2\\times 2$-Matrizen.',
                'Man muss die Einträge stattdessen addieren.',
              ],
              correctFix: 0,
              hints: ['Prüfe die Dimensionsregel $(m\\times n) \\cdot (n\\times p) = (m\\times p)$!'],
              explain: 'Nur Addition ist eintragweise bei gleicher Größe; beim Matrixprodukt $A\\cdot B$ muss $A$ so viele Spalten haben wie $B$ Zeilen (etwa $A\\cdot B^T$).',
            },
            {
              type: 'connect',
              level: 2,
              prompt: 'Verbinde jede Dimensions-Kombination mit der resultierenden Dimension (oder „nicht definiert“).',
              nodes: [
                { id: 'd1', label: '(2×3) · (3×4)', role: 'Produkt' },
                { id: 'd2', label: '(3×2) · (2×1)', role: 'Produkt' },
                { id: 'd3', label: '(4×4) · (4×4)', role: 'Produkt' },
                { id: 'd4', label: '(2×3) · (2×3)', role: 'Produkt' },
                { id: 'r1', label: '2×4-Matrix', role: 'Ergebnis' },
                { id: 'r2', label: '3×1-Vektor', role: 'Ergebnis' },
                { id: 'r3', label: '4×4-Matrix', role: 'Ergebnis' },
                { id: 'r4', label: 'Nicht definiert', role: 'Ergebnis' },
              ],
              edgeKinds: [{ id: 'res', label: 'ergibt' }],
              expected: [
                { from: 'd1', to: 'r1', kind: 'res' },
                { from: 'd2', to: 'r2', kind: 'res' },
                { from: 'd3', to: 'r3', kind: 'res' },
                { from: 'd4', to: 'r4', kind: 'res' },
              ],
              hints: ['Innenzahlen müssen übereinstimmen; die Außenzahlen liefern die neue Größe!'],
              explain: 'Merkregel $(m\\times n)\\cdot(n\\times p) \\to (m\\times p)$ spart endlose Indexfehler.',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Matrizen und lineare Abbildungen sind immer wahr?',
              options: [
                'Jede lineare Abbildung bildet den Nullvektor $\\vec{0}$ wieder auf den Nullvektor $\\vec{0}$ ab.',
                'Matrixmultiplikation ist assoziativ: $(AB)C = A(BC)$.',
                'Die $j$-te Spalte einer Matrix $A$ ist das Bild des $j$-ten Standard-Basisvektors $\\vec{e}_j$.',
                'Eine Verschiebung $f(\\vec{x}) = \\vec{x} + (3, 0)^T$ ist eine lineare Abbildung im $\\mathbb{R}^2$.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe $f(\\vec{0})$ für die Verschiebung — bleibt der Ursprung fest?'],
              explain: 'Eine reine Verschiebung ist *affin*, nicht linear, da $f(\\vec{0}) = (3,0)^T \\neq \\vec{0}$! (In der 3D-Grafik löst man das über homogene $4\\times 4$-Matrizen.)',
            },
          ],
        }),
      },

      /* ---------- Lektion 18 ---------- */
      {
        id: 'smat-l18',
        title: 'Gauß-Elimination, Rang, Kern & Bild',
        goal: 'Lineare Gleichungssysteme per Gauß-Algorithmus in Zeilenstufenform bringen, alle drei Lösungsfälle am Rang erkennen und Kern sowie Bild über den Dimensionssatz verknüpfen.',
        set: makeSet('smat-l18-set', now, {
          kind: 'math',
          topic: 'Gauß-Elimination, Rang, Kern & Bild',
          intro: 'Ob Statik-Brücke, Stromkreis oder KI-Gewichte: Überall verbergen sich lineare Gleichungssysteme $A\\vec{x} = \\vec{b}$. Mit Gauß und dem Rang siehst du sofort, ob es 1, ∞ oder 0 Lösungen gibt.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Netzwerkfluss-Analyse: Überbestimmt, unterbestimmt oder eindeutig?',
            role: 'System-Ingenieur:in',
            setting: 'In einem städtischen Verkehrs- und Wasserleitungsnetz müssen unbekannte Flussraten $x_1, x_2, x_3$ aus Knoten-Gleichungen bestimmt werden — doch manche Sensoren liefern redundante oder widersprüchliche Daten.',
            goal: 'Das LGS systematisch auf Zeilenstufenform reduzieren, Rang(A) mit Rang(A|b) vergleichen und Kern- sowie Bilddimension sicher berechnen.',
          },
          glossary: [
            { term: 'Zeilenstufenform (ZSF)', def: 'Treppenstruktur einer Matrix: Unter jedem führenden Pivot-Element stehen nur noch Nullen.' },
            { term: 'Rang einer Matrix', def: 'Anzahl der linear unabhängigen Zeilen (bzw. Spalten) = Anzahl der Pivot-Stufen in der ZSF.' },
            { term: 'Kern (Nullraum) Kern(A)', def: 'Menge aller Vektoren x, die von A auf den Nullvektor 0 abgebildet werden: A·x = 0.' },
            { term: 'Bild (Spaltenraum) Bild(A)', def: 'Menge aller erreichbaren Zielvektoren y = A·x; seine Dimension ist exakt rang(A).' },
          ],
          hook: {
            title: 'Erst tippen: Was passiert, wenn im Gauß-Verfahren die Zeile [0  0  0 | 5] auftaucht?',
            text: 'Du formst ein Gleichungssystem in drei Variablen $x, y, z$ sauber mit erlaubten Zeilenoperationen um und erhältst in der letzten Zeile `[0  0  0 | 5]`, also $0\\cdot x + 0\\cdot y + 0\\cdot z = 5$. Was folgt daraus?',
            analogy: 'Wenn aus deinen Annahmen die Aussage „0 = 5“ folgt, waren die Gleichungen von Anfang an unvereinbar.',
            check: {
              type: 'choice',
              q: 'Was bedeutet die Zeile `[0  0  0 | 5]` in der Zeilenstufenform eines LGS?',
              options: [
                'Widerspruch — das Gleichungssystem hat **keine Lösung** ($\\mathbb{L} = \\emptyset$)',
                'Es gibt unendlich viele Lösungen mit $z = 5$',
                'Man muss die Zeile einfach streichen und weiterrechnen',
              ],
              correct: 0,
              why: 'Die Gleichung $0 = 5$ ist niemals erfüllbar: Die Ebenen schneiden sich in keinem gemeinsamen Punkt, die Lösungsmenge ist leer!',
            },
          },
          bites: [
            {
              title: 'Gauß-Elimination: Systematisch zur Zeilenstufenform',
              text: 'Statt wild Gleichungen ineinander einzusetzen, schreibst du die Koeffizienten als erweiterte Matrix $(A \\mid \\vec{b})$ und erzeugst mit drei **äquivalenztreuen Zeilenoperationen** eine Treppe aus Nullen (Zeilenstufenform): (1) Zwei Zeilen vertauschen, (2) eine Zeile mit einer Zahl $c \\neq 0$ multiplizieren, (3) ein Vielfaches einer Zeile zu einer anderen Zeile addieren. Spalte für Spalte wählst du ein **Pivot-Element** $\\neq 0$ und eliminierst alle Einträge darunter auf $0$. Am Schluss liest du die Unbekannten von unten nach oben per **Rückwärtseinsetzen** ab (oder führst Gauß-Jordan bis zur Einheitsmatrix weiter).',
              analogy: 'Wie ein Treppenhaus, das du von oben nach unten freiräumst, um dann Stufe für Stufe von unten nach oben jede Variable mühelos einzusammeln.',
              takeaway: 'Nur die drei elementaren Zeilenoperationen lassen die Lösungsmenge unverändert — niemals mit $0$ multiplizieren oder Konstanten zu Zeilen addieren!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Operation an einer erweiterten Matrix $(A \\mid \\vec{b})$ ist beim Gauß-Verfahren **NICHT** erlaubt?',
                options: [
                  'Zu jedem Eintrag der 2. Zeile die Zahl $+1$ addieren',
                  'Die 1. und 3. Zeile miteinander vertauschen',
                  'Das $(-3)$-Fache der 1. Zeile zur 2. Zeile addieren',
                ],
                correct: 0,
                why: 'Eine Konstante $+1$ zu Koeffizienten zu addieren verändert die Gleichung grundlegend; erlaubt sind nur Zeilentausch, Skalierung ($c\\neq 0$) und Zeilenaddition.',
              },
            },
            {
              title: 'Rang & die drei Lösungsfälle (Satz von Rouché–Capelli)',
              text: 'Die Anzahl der Nicht-Nullzeilen (Pivot-Stufen) in der Zeilenstufenform heißt **Rang** der Matrix, geschrieben $\\operatorname{rang}(A)$. Geometrisch zählt der Rang, wie viele wirklich *unabhängige* Gleichungen du hast. Vergleiche $\\operatorname{rang}(A)$ mit $\\operatorname{rang}(A\\mid b)$ und der Anzahl der Unbekannten $n$: (1) **Keine Lösung**, falls $\\operatorname{rang}(A) < \\operatorname{rang}(A\\mid b)$ (eine Widerspruchszeile $[0\\dots 0\\mid c\\neq 0]$). (2) **Eindeutige Lösung**, falls $\\operatorname{rang}(A) = \\operatorname{rang}(A\\mid b) = n$. (3) **Unendlich viele Lösungen**, falls $\\operatorname{rang}(A) = \\operatorname{rang}(A\\mid b) = r < n$ — dann gibt es exakt **$n - r$ freie Parameter**!',
              analogy: 'Im 3D-Raum schneiden sich 3 Ebenen entweder in genau einem Punkt (Rang 3), in einer ganzen Schnittgeraden (Rang 2, 1 freier Parameter) oder gar nicht (Widerspruch).',
              takeaway: 'Ein Blick auf $\\operatorname{rang}(A)$, $\\operatorname{rang}(A\\mid b)$ und $n$ klärt sofort: 0, 1 oder $\\infty$ Lösungen (mit $n - r$ Freiheitsgraden).',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Ein LGS mit $n = 4$ Unbekannten hat nach Gauß $\\operatorname{rang}(A) = \\operatorname{rang}(A\\mid b) = 2$. Wie sieht die Lösungsmenge aus?',
                options: [
                  'Unendlich viele Lösungen mit $4 - 2 = 2$ freien Parametern (eine 2D-Ebene im $\\mathbb{R}^4$)',
                  'Genau eine eindeutige Lösung',
                  'Keine Lösung',
                ],
                correct: 0,
                why: 'Lösbar wegen $\\operatorname{rang}(A) = \\operatorname{rang}(A\\mid b)$, und es bleiben $n - r = 4 - 2 = 2$ frei wählbare Parameter.',
              },
            },
            {
              title: 'Kern, Bild & der Dimensionssatz (Rangsatz)',
              text: 'Jede $m\\times n$-Matrix $A$ bildet den Eingangsraum $\\mathbb{R}^n$ in den Zielraum $\\mathbb{R}^m$ ab. Zwei Unterräume beschreiben sie komplett: Das **Bild** $\\operatorname{Bild}(A) = \\{A\\vec{x} : \\vec{x}\\in\\mathbb{R}^n\\}$ sind alle überhaupt erreichbaren Ausgaben; seine Dimension ist exakt der **Rang**: $\\dim(\\operatorname{Bild}(A)) = \\operatorname{rang}(A)$. Der **Kern** (Nullraum) $\\operatorname{Kern}(A) = \\{\\vec{x}\\in\\mathbb{R}^n : A\\vec{x} = \\vec{0}\\}$ sind alle Eingaben, die zu $\\vec{0}$ „zerquetscht“ werden! Der fundamentale **Dimensionssatz (Rangsatz)** besagt: $\\dim(\\operatorname{Kern}(A)) + \\dim(\\operatorname{Bild}(A)) = n$. Jede Dimension, die im Bild verloren geht, landet exakt im Kern!',
              analogy: 'Wie eine Kamera, die den 3D-Raum ($n=3$) auf ein 2D-Foto ($\\dim(\\text{Bild})=2$) projiziert: Genau 1 Dimension (die Tiefe entlang des Lichtstrahls) geht verloren — das ist der 1D-Kern!',
              takeaway: 'Dimensionssatz: $\\dim(\\operatorname{Kern}(A)) + \\operatorname{rang}(A) = n$ (Spaltenzahl). Ist $\\operatorname{Kern}(A) = \\{\\vec{0}\\}$, ist die Abbildung injektiv.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Eine $3\\times 5$-Matrix $A$ hat den Rang $3$. Welche Dimension hat ihr Kern $\\operatorname{Kern}(A)$?',
                options: ['2', '0', '3'],
                correct: 0,
                why: 'Dimensionssatz mit Spaltenzahl $n = 5$: $\\dim(\\operatorname{Kern}(A)) = n - \\operatorname{rang}(A) = 5 - 3 = 2$.',
              },
            },
          ],
          figures: [
            {
              caption: 'Der strukturierte Ablauf des Gauß-Eliminationsverfahrens.',
              diagram: {
                type: 'flow',
                title: 'Gauß-Elimination Schritt für Schritt',
                steps: [
                  'Erweiterte Matrix (A | b) aufschreiben',
                  'Pivot-Element ≠ 0 wählen (ggf. Zeilen tauschen)',
                  'Alle Einträge unter dem Pivot auf 0 eliminieren',
                  'Zeilenstufenform & Rang ablesen',
                  'Rückwärtseinsetzen → Lösungsmenge L',
                ],
              },
            },
            {
              caption: 'Die drei möglichen Lösungsfälle eines linearen Gleichungssystems im Überblick.',
              diagram: {
                type: 'compare',
                title: 'Lösbarkeit von A · x = b (n Unbekannte)',
                columns: [
                  {
                    title: 'Eindeutige Lösung',
                    items: ['rang(A) = rang(A|b) = n', 'Keine Nullzeile, kein Widerspruch', 'Kern(A) = {0} (injektiv)'],
                  },
                  {
                    title: 'Unendlich viele Lösungen',
                    items: ['rang(A) = rang(A|b) = r < n', 'n − r freie Parameter', 'dim(Kern(A)) = n − r > 0'],
                  },
                  {
                    title: 'Keine Lösung',
                    items: ['rang(A) < rang(A|b)', 'Widerspruchszeile [0 … 0 | c ≠ 0]', 'b liegt nicht in Bild(A)'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Löse das lineare Gleichungssystem und bestimme $\\operatorname{rang}(A)$ sowie $\\dim(\\operatorname{Kern}(A))$:\n$x + 2y + z = 4$, $2x + 4y + 3z = 9$, $-x - 2y + 2z = -1$.',
            steps: [
              'Erweiterte Matrix: $\\left(\\begin{array}{ccc|c}1 & 2 & 1 & 4\\\\2 & 4 & 3 & 9\\\\-1 & -2 & 2 & -1\\end{array}\\right)$.',
              'Eliminiere Spalte 1: $Z_2 \\leftarrow Z_2 - 2Z_1$ und $Z_3 \\leftarrow Z_3 + Z_1$ liefert $\\left(\\begin{array}{ccc|c}1 & 2 & 1 & 4\\\\0 & 0 & 1 & 1\\\\0 & 0 & 3 & 3\\end{array}\\right)$.',
              'Eliminiere unter dem 2. Pivot ($z$-Spalte): $Z_3 \\leftarrow Z_3 - 3Z_2$ liefert $\\left(\\begin{array}{ccc|c}1 & 2 & 1 & 4\\\\0 & 0 & 1 & 1\\\\0 & 0 & 0 & 0\\end{array}\\right)$.',
              'Ablesen: $\\operatorname{rang}(A) = \\operatorname{rang}(A\\mid b) = 2 < 3 \\implies$ 1 freier Parameter ($y = t \\in \\mathbb{R}$), $\\dim(\\operatorname{Kern}(A)) = 3 - 2 = 1$. Aus $Z_2$: $z = 1$; aus $Z_1$: $x = 4 - 2t - 1 = 3 - 2t$.',
            ],
            answer: '$\\vec{x} = \\begin{pmatrix}3\\\\0\\\\1\\end{pmatrix} + t\\begin{pmatrix}-2\\\\1\\\\0\\end{pmatrix}$ ($t\\in\\mathbb{R}$); $\\operatorname{rang}(A) = 2$, $\\dim(\\operatorname{Kern}(A)) = 1$.',
            checkpoint: {
              afterStep: 2,
              question: 'Was wäre passiert, wenn in Zeile 3 statt `[0  0  3 | 3]` am Anfang `[0  0  3 | 5]` gestanden hätte?',
              options: [
                '$Z_3 - 3Z_2$ ergäbe `[0  0  0 | 2]` — Widerspruch, das LGS hätte keine Lösung!',
                'Es gäbe dann genau eine eindeutige Lösung',
                '$z$ wäre dann gleich $5/3$',
              ],
              correct: 0,
              explain: 'Dann wäre $\\operatorname{rang}(A) = 2 < 3 = \\operatorname{rang}(A\\mid b)$ und die Lösungsmenge leer.',
            },
            whatIf: {
              question: 'Was ist der Basisvektor des Kerns $\\operatorname{Kern}(A)$ in diesem Beispiel?',
              answer: 'Genau der Richtungsvektor der Lösungsgeraden: $(-2, 1, 0)^T$! Denn jede allgemeine Lösung ist Partikulärlösung + Kernvektor.',
            },
          },
          labs: [
            {
              type: 'vectors',
              matrix: [[1, 2], [2, 4]],
              ask: 'Diese Matrix hat Rang 1 (2. Spalte = 2 · 1. Spalte): Sieh im Labor, wie die gesamte 2D-Ebene auf eine 1D-Gerade (das Bild!) kollabiert. Welche Richtung wird auf (0,0) abgebildet (der Kern)?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne die Phasen der Gauß-Elimination für ein $3\\times 3$-LGS in die logische Reihenfolge.',
              items: [
                'Koeffizienten und rechte Seite als erweiterte Matrix (A | b) notieren',
                'Erstes Pivot-Element wählen und alle Einträge darunter in Spalte 1 auf 0 bringen',
                'Zweites Pivot-Element wählen und Spalte 2 darunter auf 0 eliminieren',
                'Rang(A) mit Rang(A | b) auf Lösbarkeit und freie Parameter prüfen',
                'Variablen von der untersten Gleichung nach oben durch Rückwärtseinsetzen bestimmen',
              ],
              hints: ['Vom Aufstellen über Spalte 1, Spalte 2 zur Stufenform-Diagnose und schließlich zum Rückwärtseinsetzen.'],
              explain: 'Diese feste Reihenfolge verhindert, dass bereits erzeugte Nullen später wieder zerstört werden.',
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 1,
              problem: 'Eine $4\\times 6$-Matrix $A$ hat nach Gauß-Elimination exakt $3$ Pivot-Zeilen (Nicht-Nullzeilen). Wie groß ist $\\dim(\\operatorname{Kern}(A))$ nach dem Dimensionssatz?',
              answer: { type: 'number', value: '3', tolerance: 0 },
              hints: ['Dimensionssatz: $\\dim(\\operatorname{Kern}(A)) + \\operatorname{rang}(A) = n$ (Anzahl der Spalten = 6).'],
              steps: ['$\\operatorname{rang}(A) = 3$, Spaltenzahl $n = 6 \\implies \\dim(\\operatorname{Kern}(A)) = 6 - 3 = 3$.'],
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Ordne jede Zeilenstufenform (3 Unbekannte $x, y, z$) dem korrekten Lösungsfall zu.',
              groups: ['Eindeutige Lösung', 'Unendlich viele Lösungen', 'Keine Lösung'],
              items: [
                { text: '3 Pivot-Zeilen in $A$, kein Widerspruch', group: 0 },
                { text: 'Letzte Zeile lautet `[0  0  0 | 0]`, darüber 2 Pivots', group: 1 },
                { text: 'Letzte Zeile lautet `[0  0  0 | -4]`', group: 2 },
                { text: 'Nur 1 Pivot-Zeile, zwei reine Nullzeilen `[0  0  0 | 0]`', group: 1 },
                { text: 'Zweite Zeile `[0  0  0 | 1]`, dritte Zeile `[0  0  0 | 0]`', group: 2 },
              ],
              hints: ['Sobald auch nur eine Zeile `[0  0  0 | c ≠ 0]` erscheint, ist das System sofort unlösbar!'],
              explain: 'Widerspruchszeile schlägt alles → keine Lösung; ohne Widerspruch entscheidet allein der Vergleich $\\operatorname{rang}(A)$ vs. $n$.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Beim Lösen eines LGS wurde eine unzulässige Umformung durchgeführt. Finde den Fehler!',
              steps: [
                'Schritt 1: Ausgangsmatrix: $Z_1 = [1, 2 \\mid 5]$, $Z_2 = [2, 4 \\mid 10]$.',
                'Schritt 2: $Z_2 \\leftarrow Z_2 - 2 Z_1$ liefert die Nullzeile $Z_2 = [0, 0 \\mid 0]$.',
                'Schritt 3: Da die zweite Zeile nur Nullen enthält, wird $Z_1$ mit $0$ multipliziert, um eine einfache Null-Gleichung zu erhalten.',
              ],
              errorIndex: 2,
              fixes: [
                'Eine Zeile darf beim Gauß-Verfahren niemals mit $0$ multipliziert werden — sonst löscht man Informationen und verfälscht die Lösungsmenge!',
                'Bei $Z_2 - 2Z_1$ entsteht ein Widerspruch.',
                'Eine Nullzeile bedeutet immer, dass das System keine Lösung hat.',
              ],
              correctFix: 0,
              hints: ['Welche Zahl $c$ ist bei der Zeilen-Skalierung $Z_i \\leftarrow c \\cdot Z_i$ ausdrücklich verboten?'],
              explain: 'Nur Multiplikation mit $c \\neq 0$ ist umkehrbar (äquivalent); Multiplikation mit $0$ vernichtet die Gleichung $x + 2y = 5$!',
            },
            {
              type: 'cloze',
              level: 3,
              prompt: 'Boss-Check: Ergänze den Dimensionssatz und das Lösbarkeitskriterium für ein lineares System $A\\vec{x} = \\vec{b}$ mit $A \\in \\mathbb{R}^{m\\times n}$.',
              text: 'Die Dimension des Bildes $\\operatorname{Bild}(A)$ entspricht genau dem {{1}} der Matrix $A$. Nach dem Dimensionssatz gilt stets $\\dim(\\operatorname{Kern}(A)) + \\operatorname{rang}(A) = {{2}}$. Ein homogenes System $A\\vec{x} = \\vec{0}$ ist immer lösbar, weil mindestens der {{3}} eine Lösung ist.',
              gaps: [['Rang', 'rang(A)'], ['n', 'Spaltenzahl'], ['Nullvektor', '0']],
              distractors: ['m', 'Determinante', 'Einheitsvektor'],
              hints: ['Spaltenzahl $n$ (Dimension des Eingangsraums), nicht Zeilenzahl $m$! Und prüfe $A\\cdot\\vec{0}$.'],
              explain: '$\\dim(\\operatorname{Bild}(A)) = \\operatorname{rang}(A)$, die Summe mit $\\dim(\\operatorname{Kern}(A))$ ist die Spaltenzahl $n$, und $A\\cdot\\vec{0}=\\vec{0}$ gilt immer.',
            },
          ],
        }),
      },

      /* ---------- Lektion 19 ---------- */
      {
        id: 'smat-l19',
        title: 'Determinanten & Invertierbarkeit (Sarrus, Laplace & Inverse Matrix)',
        goal: 'Determinanten geometrisch als Flächen-/Volumenfaktor deuten, 2×2- und 3×3-Determinanten per Sarrus und Laplace berechnen und reguläre Matrizen invertieren.',
        set: makeSet('smat-l19-set', now, {
          kind: 'math',
          topic: 'Determinanten, Sarrus, Laplace & Inverse Matrix',
          intro: 'Eine einzige Zahl entscheidet, ob sich eine lineare Transformation wieder rückgängig machen lässt oder den Raum unwiderruflich plattdrückt: die Determinante!',
          style: 'discovery',
          format: 'deepdive',
          mission: {
            title: 'Rücktransformation in der Robotik: Wann ist eine Bewegung umkehrbar?',
            role: 'Steuerungs-Mathematiker:in',
            setting: 'Ein Roboterarm rechnet Gelenkwinkel über eine Matrix $A$ in Greifer-Koordinaten um. Um zurückzurechnen ($A^{-1}$), darf die Matrix niemals „singulär“ werden ($\\det(A) = 0$).',
            goal: 'Determinanten blitzschnell mit Sarrus und Laplace bestimmen, Skalierungsregeln fehlerfrei anwenden und die Inverse Matrix berechnen.',
          },
          glossary: [
            { term: 'Determinante det(A)', def: 'Vorzeichenbehafteter Flächen- (2D) bzw. Volumenfaktor (3D) der linearen Abbildung A.' },
            { term: 'Regulär / Invertierbar', def: 'Quadratische Matrix mit det(A) ≠ 0 — sie besitzt eine eindeutige Umkehrmatrix A⁻¹ mit A·A⁻¹ = I.' },
            { term: 'Singulär', def: 'Quadratische Matrix mit det(A) = 0 — sie kollabiert mindestens eine Dimension und ist NICHT invertierbar.' },
            { term: 'Laplace-Entwicklung', def: 'Rekursive Berechnung beliebiger n×n-Determinanten nach einer Zeile/Spalte mit Schachbrett-Vorzeichen (−1)^(i+j).' },
          ],
          hook: {
            title: 'Erst schätzen: Um welchen Faktor wächst das Volumen eines Würfels bei 2 · A?',
            text: 'Eine $3\\times 3$-Matrix $A$ hat die Determinante $\\det(A) = 5$ (sie verfünffacht also jedes 3D-Volumen). Jetzt multiplizierst du jeden einzelnen Eintrag von $A$ mit $2$, bildest also $2\\cdot A$. Wie groß ist $\\det(2A)$?',
            analogy: 'Wenn du Länge, Breite UND Höhe eines Würfels jeweils verdoppelst, wie oft passt der alte Würfel in den neuen?',
            check: {
              type: 'choice',
              q: 'Eine $3\\times 3$-Matrix $A$ hat $\\det(A) = 5$. Wie groß ist $\\det(2A)$?',
              options: ['$2^3 \\cdot 5 = 40$', '$2 \\cdot 5 = 10$', '$2^2 \\cdot 5 = 20$'],
              correct: 0,
              why: 'In 3 Dimensionen streckt der Faktor $2$ alle 3 Achsen zugleich: $\\det(kA) = k^n \\det(A) = 2^3 \\cdot 5 = 40$!',
            },
          },
          bites: [
            {
              title: 'Geometrische Bedeutung: Flächen- & Volumenfaktor + Orientierung',
              text: 'Zeichne das Einheitsquadrat (Fläche $1$) im $\\mathbb{R}^2$ und wende eine $2\\times 2$-Matrix $A = \\begin{pmatrix}a & b\\\\c & d\\end{pmatrix}$ an. Es entsteht ein Parallelogramm — und sein Flächeninhalt ist exakt $|\\det(A)| = |ad - bc|$! Im $\\mathbb{R}^3$ gibt $|\\det(A)|$ exakt das Volumen des verzerrten Einheitswürfels (Spat!) an. Was bedeutet das **Vorzeichen**? Ist $\\det(A) > 0$, bleibt die Orientierung erhalten (z. B. Drehung); ist $\\det(A) < 0$, wurde der Raum „auf links gekrempelt“ (Spiegelung). Und ist **$\\det(A) = 0$**, kollabiert die Fläche bzw. das Volumen auf **Null** — Informationen gehen unwiderruflich verloren, es gibt **keine Inverse $A^{-1}$**!',
              analogy: 'Wenn eine 3D-Skulptur zu einem platten 2D-Schatten ($\det = 0$) zerdrückt wird, kannst du aus dem Schatten nie wieder eindeutig die 3D-Tiefe rekonstruieren.',
              takeaway: '$|\\det(A)|$ ist der Volumenfaktor; $\\det(A) \\neq 0 \\iff A$ ist invertierbar (kein Dimensionsverlust).',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Die $2\\times 2$-Matrix $A$ hat $\\det(A) = -3$. Was passiert mit einem Dreieck der Fläche $4\\,\\text{cm}^2$ unter $A$?',
                options: [
                  'Seine Fläche verdreifacht sich auf $12\\,\\text{cm}^2$ und seine Orientierung wird umgekehrt (Spiegelung)',
                  'Seine Fläche wird negativ ($-12\\,\\text{cm}^2$)',
                  'Es wird auf die Fläche $0$ zusammengedrückt',
                ],
                correct: 0,
                why: 'Der Betrag $|\\det(A)| = 3$ skaliert jede Fläche ($3\\cdot 4 = 12$); das Minuszeichen zeigt lediglich Orientierungsumkehr an.',
              },
            },
            {
              title: '3×3-Determinanten: Sarrus, Laplace & wichtige Rechenregeln',
              text: 'Für $3\\times 3$-Matrizen gibt es zwei Klassiker: (1) **Regel von Sarrus** (NUR für $3\\times 3$!): Schreibe die ersten beiden Spalten rechts daneben, addiere die 3 Hauptdiagonal-Produkte und subtrahiere die 3 Nebendiagonal-Produkte. (2) **Laplace-Entwicklung** (für jedes $n\\times n$!): Entwickle nach der Zeile oder Spalte mit den **meisten Nullen** — mit dem Schachbrett-Vorzeichen $(-1)^{i+j}$ mal der kleineren Unterdeterminante! Besonders elegant bei **Dreiecksmatrizen**: Die Determinante ist einfach das Produkt der Hauptdiagonale! Unverzichtbare Regeln: $\\det(AB) = \\det(A)\\det(B)$, $\\det(A^T) = \\det(A)$, $\\det(A^{-1}) = 1/\\det(A)$ und $\\det(kA) = k^n \\det(A)$.',
              analogy: 'Laplace nach einer Zeile mit zwei Nullen zu entwickeln ist wie eine Abkürzung über die Autobahn — statt 6 Sarrus-Produkten rechnest du nur eine einzige 2×2-Determinante!',
              takeaway: 'Sarrus gilt NUR für $3\\times 3$; bei vielen Nullen oder $n \\ge 4$ immer Laplace oder Gauß auf Dreiecksform nutzen.',
              contrast: {
                myth: 'Die Determinante ist linear: $\\det(A + B) = \\det(A) + \\det(B)$ und $\\det(2A) = 2\\det(A)$.',
                reality: 'Falsch! Im Allgemeinen gilt $\\det(A + B) \\neq \\det(A) + \\det(B)$ (z. B. $\\det(I + I) = 2^n \\neq 1 + 1$), und $\\det(kA) = k^n\\det(A)$ skaliert mit der $n$-ten Potenz!',
                why: 'Multiplikativität gilt nur für Produkte: $\\det(AB) = \\det(A)\\det(B)$.',
              },
              figure: 1,
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Wie groß ist die Determinante der oberen Dreiecksmatrix $\\begin{pmatrix}2 & 7 & -4\\\\0 & -3 & 9\\\\0 & 0 & 5\\end{pmatrix}$?',
                options: ['$-30$', '$4$', '$0$'],
                correct: 0,
                why: 'Bei jeder Dreiecksmatrix ist $\\det(A)$ das Produkt der Hauptdiagonale: $2 \\cdot (-3) \\cdot 5 = -30$.',
              },
            },
            {
              title: 'Invertierbarkeit & Berechnung der Inversen Matrix A⁻¹',
              text: 'Die **Inverse Matrix** $A^{-1}$ macht die Abbildung $A$ exakt rückgängig: $A \\cdot A^{-1} = A^{-1} \\cdot A = I$ (Einheitsmatrix). Sie existiert genau dann, wenn $\\det(A) \\neq 0$ (äquivalent: voller Rang $n$, $\\operatorname{Kern}(A) = \\{\\vec{0}\\}$, alle Spalten linear unabhängig). Für jede reguläre **$2\\times 2$-Matrix** gibt es die goldene Direktformel: $A^{-1} = \\frac{1}{ad - bc}\\begin{pmatrix}d & -b\\\\-c & a\\end{pmatrix}$ (Hauptdiagonale tauschen, Nebendiagonale Vorzeichen wechseln, durch Determinante teilen!). Für $3\\times 3$ und größer nutzt man den **Gauß-Jordan-Algorithmus**: Forme $(A \\mid I)$ so lange um, bis links die Einheitsmatrix steht — rechts erscheint $(I \\mid A^{-1})$!',
              analogy: 'Die Inverse $A^{-1}$ ist die perfekte Rückspultaste: Wenn $A$ einen Raum um $30^\\circ$ dreht und verdoppelt, dreht $A^{-1}$ um $-30^\\circ$ zurück und halbiert.',
              takeaway: '$2\\times 2$-Inverse: Hauptdiagonale tauschen, Nebendiagonale negieren, durch $ad-bc$ teilen. Für Produkte gilt die Socken-Schuhe-Regel: $(AB)^{-1} = B^{-1}A^{-1}$!',
              pitfall: 'Die Inverse eines Produkts kehrt die Reihenfolge um: $(AB)^{-1} = B^{-1}A^{-1}$ (nicht $A^{-1}B^{-1}$)!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie lautet die Inverse der Matrix $A = \\begin{pmatrix}4 & 7\\\\1 & 2\\end{pmatrix}$?',
                options: [
                  '$\\begin{pmatrix}2 & -7\\\\-1 & 4\\end{pmatrix}$',
                  '$\\begin{pmatrix}4 & -7\\\\-1 & 2\\end{pmatrix}$',
                  '$\\begin{pmatrix}2 & 7\\\\1 & 4\\end{pmatrix}$',
                ],
                correct: 0,
                why: '$\\det(A) = 4\\cdot 2 - 7\\cdot 1 = 1$. Hauptdiagonale tauschen ($2, 4$), Nebendiagonale negieren ($-7, -1$). Probe: $A\\cdot A^{-1} = I$ ✓.',
              },
            },
          ],
          figures: [
            {
              caption: 'Das Netz der großen Äquivalenzen für eine reguläre (invertierbare) n×n-Matrix.',
              diagram: invertibleEquivDiagram,
            },
            {
              caption: 'Die wichtigsten Determinanten-Rechenregeln für n×n-Matrizen auf einen Blick.',
              diagram: {
                type: 'table',
                title: 'Determinanten-Rechenregeln (A, B ∈ R^(n×n))',
                headers: ['Ausdruck', 'Formel', 'Achtung / Merke'],
                rows: [
                  ['det(A · B)', 'det(A) · det(B)', 'Multiplikativität'],
                  ['det(k · A)', 'kⁿ · det(A)', 'Potenz n = Dimension!'],
                  ['det(Aᵀ)', 'det(A)', 'Transponieren ändert nichts'],
                  ['det(A⁻¹)', '1 / det(A)', 'Nur für det(A) ≠ 0'],
                  ['Zeilentausch', '−det(A)', 'Vorzeichenwechsel!'],
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne $\\det(A)$ für $A = \\begin{pmatrix}2 & 0 & 3\\\\1 & 4 & 0\\\\-1 & 2 & 5\\end{pmatrix}$ per Laplace-Entwicklung nach der 1. Zeile und prüfe, ob $A$ invertierbar ist.',
            steps: [
              'Schachbrett-Vorzeichen der 1. Zeile: $+, -, +$. Die Null in Position $(1,2)$ spart eine gesamte Unterdeterminante!',
              '$\\det(A) = +2\\cdot\\det\\begin{pmatrix}4 & 0\\\\2 & 5\\end{pmatrix} - 0 + 3\\cdot\\det\\begin{pmatrix}1 & 4\\\\-1 & 2\\end{pmatrix}$.',
              'Unterdeterminanten berechnen: $\\det\\begin{pmatrix}4 & 0\\\\2 & 5\\end{pmatrix} = 20 - 0 = 20$ und $\\det\\begin{pmatrix}1 & 4\\\\-1 & 2\\end{pmatrix} = 2 - (-4) = 6$.',
              'Zusammenfassen: $\\det(A) = 2\\cdot 20 + 3\\cdot 6 = 40 + 18 = 58 \\neq 0 \\implies A$ ist **invertierbar** (und $\\det(A^{-1}) = 1/58$).',
            ],
            answer: '$\\det(A) = 58 \\neq 0 \\implies$ regulär (invertierbar).',
            checkpoint: {
              afterStep: 0,
              question: 'Warum haben wir nach der 1. Zeile (oder 2. Spalte) entwickelt statt nach der 3. Zeile?',
              options: [
                'Weil in der 1. Zeile eine $0$ steht — das streicht sofort eine komplette $2\\times 2$-Unterdeterminante!',
                'Weil Laplace nur nach der 1. Zeile erlaubt ist',
                'Weil die 3. Zeile negative Zahlen enthält',
              ],
              correct: 0,
              explain: 'Laplace funktioniert nach jeder beliebigen Zeile oder Spalte — wähle immer die mit den meisten Nullen!',
            },
            whatIf: {
              question: 'Was passiert mit $\\det(A) = 58$, wenn du Zeile 1 und Zeile 2 miteinander vertauschst?',
              answer: 'Jeder Zeilentausch wechselt das Vorzeichen der Determinante: Die neue Determinante beträgt $-58$.',
            },
          },
          labs: [
            {
              type: 'vectors',
              matrix: [[2, 1], [1, 2]],
              ask: 'Schau dir die Fläche des verzerrten Einheitsquadrats an: Sie beträgt genau |det(A)| = |2·2 − 1·1| = 3! Was passiert, wenn du [[2, 1], [4, 2]] eingibst?',
            },
            {
              type: 'formula',
              title: '2×2-Determinante ad − bc',
              expr: 'a*d - b*c',
              vars: [
                { name: 'a', label: 'a (oben links)', min: -5, max: 5, step: 1, value: 2, unit: '' },
                { name: 'b', label: 'b (oben rechts)', min: -5, max: 5, step: 1, value: 1, unit: '' },
                { name: 'c', label: 'c (unten links)', min: -5, max: 5, step: 1, value: 1, unit: '' },
                { name: 'd', label: 'd (unten rechts)', min: -5, max: 5, step: 1, value: 2, unit: '' },
              ],
              result: { label: 'det(A)', unit: '' },
              ask: 'Experimentiere: Wann wird det(A) = 0 (singulär), wann negativ (Spiegelung)?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Berechne die $3\\times 3$-Determinante $\\det\\begin{pmatrix}3 & 0 & 2\\\\0 & 5 & 0\\\\1 & 4 & 4\\end{pmatrix}$ (Tipp: Laplace nach der 2. Zeile!).',
              answer: { type: 'number', value: '50', tolerance: 0 },
              hints: ['Die 2. Zeile hat zwei Nullen! Position $(2,2)$ hat Vorzeichen $(-1)^{2+2} = +1$.'],
              steps: [
                'Entwicklung nach Zeile 2: $+5 \\cdot \\det\\begin{pmatrix}3 & 2\\\\1 & 4\\end{pmatrix} = 5 \\cdot (12 - 2) = 5 \\cdot 10 = 50$.',
              ],
            },
            {
              type: 'tune',
              afterBite: 0,
              level: 2,
              prompt: 'Finde die Singularität! Für welchen Wert des Parameters $k$ wird die Matrix $A = \\begin{pmatrix}3 & k\\\\2 & 4\\end{pmatrix}$ **nicht invertierbar** ($\\det(A) = 3\\cdot 4 - 2k = 0$)?',
              expr: '3*4 - 2*k',
              vars: [{ name: 'k', label: 'Parameter k', min: 0, max: 10, step: 0.5, init: 2 }],
              result: { label: 'det(A)', unit: '' },
              plot: { xVar: 'k', min: 0, max: 10 },
              goal: { kind: 'target', value: 0, tolerance: 0.05, claim: 'Triff det(A) = 0 (singuläre Matrix)!' },
              predictFirst: {
                q: 'Die Bedingung lautet $12 - 2k = 0$. Bei welchem $k$ werden die Spalten linear abhängig?',
                options: ['k = 6', 'k = 4', 'k = 3'],
                correct: 0,
              },
              hints: ['Löse $12 - 2k = 0$.'],
              explain: 'Bei $k = 6$ ist die 2. Spalte $(6, 4)^T$ genau das Doppelte der 1. Spalte $(3, 2)^T$ → $\\det(A) = 0$, nicht invertierbar!',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Für zwei $2\\times 2$-Matrizen gelten $\\det(A) = 4$ und $\\det(B) = -3$. Berechne $\\det(2\\cdot A\\cdot B^{-1})$ (als Bruch oder Dezimalzahl).',
              answer: { type: 'fraction', value: '-16/3', tolerance: 0.01 },
              hints: ['Nutze $\\det(2AB^{-1}) = 2^2 \\cdot \\det(A) \\cdot \\frac{1}{\\det(B)}$ (da $n = 2$!).'],
              steps: ['$2^2 \\cdot 4 \\cdot \\frac{1}{-3} = 4 \\cdot 4 / (-3) = -16/3 \\approx -5{,}33$.'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Jemand möchte die Inverse der Matrix $A = \\begin{pmatrix}3 & 2\\\\1 & 2\\end{pmatrix}$ bestimmen. Wo passiert der Fehler?',
              steps: [
                'Schritt 1: Determinante berechnen: $\\det(A) = 3\\cdot 2 - 2\\cdot 1 = 4 \\neq 0$.',
                'Schritt 2: Einträge umordnen: $A^{-1} = \\frac{1}{4}\\begin{pmatrix}2 & 2\\\\1 & 3\\end{pmatrix}$.',
                'Schritt 3: Ausmultiplizieren liefert $A^{-1} = \\begin{pmatrix}0{,}5 & 0{,}5\\\\0{,}25 & 0{,}75\\end{pmatrix}$.',
              ],
              errorIndex: 1,
              fixes: [
                'Auf der Nebendiagonale müssen die Vorzeichen negiert werden: $\\frac{1}{4}\\begin{pmatrix}2 & -2\\\\-1 & 3\\end{pmatrix}$!',
                'Die Determinante beträgt $8$ statt $4$.',
                'Die Hauptdiagonale darf nicht vertauscht werden.',
              ],
              correctFix: 0,
              hints: ['Mache die Probe $A \\cdot A^{-1}$: Der Eintrag oben rechts wäre $3\\cdot 0{,}5 + 2\\cdot 0{,}75 = 3 \\neq 0$!'],
              explain: 'In der $2\\times 2$-Inversenformel werden Hauptdiagonale getauscht UND Nebendiagonale mit Minuszeichen versehen.',
            },
            makeLabelTask(
              'Boss-Check: Vervollständige das Äquivalenz-Netz für invertierbare n×n-Matrizen (det(A) ≠ 0).',
              invertibleEquivDiagram,
              [1, 2, 4, 6],
              ['Welche Eigenschaften gelten alle gleichzeitig genau dann, wenn det(A) ≠ 0 ist?'],
              'Alle sechs Aussagen sind logisch vollkommen äquivalent — prüfst du eine, kennst du sofort alle anderen!',
            ),
          ],
        }),
      },

      /* ---------- Lektion 20 ---------- */
      {
        id: 'smat-l20',
        title: 'Eigenwerte, Eigenvektoren, Diagonalisierung & Markov-Ketten',
        goal: 'Eigenwerte über das charakteristische Polynom bestimmen, Eigenvektoren berechnen, Matrizen diagonalisieren und die Idee hinter Markov-Ketten und PageRank verstehen.',
        set: makeSet('smat-l20-set', now, {
          kind: 'math',
          topic: 'Eigenwerte, Eigenvektoren & Diagonalisierung',
          intro: 'Die meisten Vektoren werden von einer Matrix wild verdreht. Nur ganz besondere Richtungen bleiben stur auf ihrer eigenen Achse und werden bloß gestreckt — die Eigenvektoren!',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Langzeit-Prognose einer Web- & Verkehrs-Markov-Kette (PageRank-Intuition)',
            role: 'Data-Science-Mathematiker:in',
            setting: 'Täglich wechseln Nutzer zwischen zwei Apps nach einer festen Übergangsmatrix $M$. Statt $M^{100}$ mühsam hundertmal zu multiplizieren, knackst du das Langzeitverhalten in einem Schritt über Eigenwerte und Diagonalisierung!',
            goal: 'Charakteristisches Polynom aufstellen, Eigenräume lösen, $A^k = P D^k P^{-1}$ anwenden und die stationäre Verteilung beim Eigenwert $\\lambda = 1$ finden.',
          },
          glossary: [
            { term: 'Eigenvektor & Eigenwert', def: 'Vektor v ≠ 0 mit A·v = λ·v — die Richtung von v bleibt unter A unverändert, nur die Länge skaliert um λ.' },
            { term: 'Charakteristisches Polynom', def: 'p(λ) = det(A − λI); seine Nullstellen sind exakt die Eigenwerte von A.' },
            { term: 'Spur (Trace)', def: 'Summe der Hauptdiagonaleinträge einer Matrix — immer gleich der Summe aller Eigenwerte!' },
            { term: 'Diagonalisierung', def: 'Zerlegung A = P D P⁻¹ in eine Diagonalmatrix D (Eigenwerte) und Basiswechselmatrix P (Eigenvektoren).' },
          ],
          hook: {
            title: 'Erst tippen: Welche Richtungen bleiben bei einer Achsenskalierung unverändert?',
            text: 'Die Matrix $A = \\begin{pmatrix}3 & 0\\\\0 & -2\\end{pmatrix}$ streckt die $x$-Achse um Faktor $3$ und spiegelt/verdoppelt die $y$-Achse um Faktor $-2$. Ein schräger Vektor $(1, 1)^T$ wandert nach $(3, -2)^T$ und ändert seine Richtung. Welche Vektoren behalten exakt ihre Gerade?',
            analogy: 'Wie die Rotationsachse eines Kreisels: Alles drumherum wirbelt herum, aber die Achse selbst bleibt auf ihrer Linie!',
            check: {
              type: 'choice',
              q: 'Was sind die beiden Eigenwerte der Diagonalmatrix $A = \\begin{pmatrix}3 & 0\\\\0 & -2\\end{pmatrix}$?',
              options: ['$\\lambda_1 = 3$ und $\\lambda_2 = -2$', '$\\lambda_1 = 0$ und $\\lambda_2 = 1$', '$\\lambda_1 = 6$ und $\\lambda_2 = -6$'],
              correct: 0,
              why: '$A\\vec{e}_1 = 3\\vec{e}_1$ und $A\\vec{e}_2 = -2\\vec{e}_2$ — bei Diagonal- und Dreiecksmatrizen stehen die Eigenwerte direkt auf der Hauptdiagonale!',
            },
          },
          bites: [
            {
              title: 'Intuition & Charakteristisches Polynom det(A − λI) = 0',
              text: 'Gesucht sind alle von $\\vec{0}$ verschiedenen Vektoren $\\vec{v}$, die von $A$ nur skaliert werden: $A\\vec{v} = \\lambda\\vec{v}$. Bringst du alles auf eine Seite, erhältst du $(A - \\lambda I)\\vec{v} = \\vec{0}$. Damit es eine **nicht-triviale Lösung** $\\vec{v} \\neq \\vec{0}$ gibt, muss die Matrix $A - \\lambda I$ einen nicht-trivialen Kern haben — also singulär sein! Das liefert die magische Gleichung: **$\\det(A - \\lambda I) = 0$** (das **charakteristische Polynom**). Für jede $2\\times 2$-Matrix gilt die blitzschnelle Kurzform: $\\lambda^2 - \\operatorname{Spur}(A)\\cdot\\lambda + \\det(A) = 0$. Perfekte Selbstkontrolle: **Summe der Eigenwerte = Spur(A)**, **Produkt der Eigenwerte = det(A)**!',
              analogy: 'Wir drehen am Regler $\\lambda$ genau so lange, bis die modifizierte Matrix $(A - \\lambda I)$ singulär wird und eine ganze Richtung (den Eigenraum) auf $\\vec{0}$ drückt.',
              takeaway: 'Eigenwerte sind die Nullstellen von $\\det(A - \\lambda I) = 0$; prüfe immer $\\sum \\lambda_i = \\operatorname{Spur}(A)$ und $\\prod \\lambda_i = \\det(A)$!',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Die $2\\times 2$-Matrix $A$ hat $\\operatorname{Spur}(A) = 7$ und $\\det(A) = 10$. Wie lauten ihre beiden Eigenwerte?',
                options: ['$\\lambda_1 = 2$ und $\\lambda_2 = 5$', '$\\lambda_1 = 3$ und $\\lambda_2 = 4$', '$\\lambda_1 = 1$ und $\\lambda_2 = 10$'],
                correct: 0,
                why: '$2 + 5 = 7 = \\operatorname{Spur}(A)$ und $2 \\cdot 5 = 10 = \\det(A)$ (bzw. $\\lambda^2 - 7\\lambda + 10 = (\\lambda-2)(\\lambda-5) = 0$).',
              },
            },
            {
              title: 'Eigenvektoren, Hauptachsen & Diagonalisierung A = P D P⁻¹',
              text: 'Für jeden gefundenen Eigenwert $\\lambda_i$ löst du das homogene LGS $(A - \\lambda_i I)\\vec{v} = \\vec{0}$, um die zugehörigen **Eigenvektoren** $\\vec{v}_i \\neq \\vec{0}$ zu erhalten (jedes Vielfache $c\\cdot\\vec{v}_i$ mit $c\\neq 0$ ist wieder ein Eigenvektor!). Findest du $n$ linear unabhängige Eigenvektoren (garantiert bei $n$ verschiedenen Eigenwerten oder bei jeder **symmetrischen Matrix** $A = A^T$, deren Eigenvektoren sogar orthogonal — die **Hauptachsen**! — sind), packst du sie als Spalten in $P = (\\vec{v}_1 \\dots \\vec{v}_n)$ und die Eigenwerte in $D = \\operatorname{diag}(\\lambda_1, \\dots, \\lambda_n)$. Dann gilt **$A = P D P^{-1}$** — und Potenzen werden kinderleicht: **$A^k = P D^k P^{-1}$**!',
              analogy: 'Diagonalisierung heißt: Dreh deine Brille genau auf die Eigenachsen von $A$ ($P^{-1}$), dort streckt $A$ nur noch trivial jede Achse ($D^k$), und dreh am Ende zurück ($P$).',
              takeaway: 'In der Eigenbasis wird jede komplizierte Matrix zur simplen Diagonalmatrix $D$, sodass $A^{100} = P D^{100} P^{-1}$ sofort berechenbar wird.',
              figure: 1,
              labIndex: 1,
              check: {
                type: 'tf',
                statement: 'Der Nullvektor $\\vec{0}$ ist immer ein Eigenvektor jeder Matrix $A$, weil $A\\cdot\\vec{0} = \\lambda\\cdot\\vec{0}$ gilt.',
                answer: false,
                why: 'Falsch! Per Definition muss ein Eigenvektor $\\vec{v} \\neq \\vec{0}$ sein — sonst wäre jede beliebige Zahl $\\lambda$ ein Eigenwert jeder Matrix!',
              },
            },
            {
              title: 'Anwendung: Markov-Ketten & Google PageRank',
              text: 'In einer **Markov-Kette** beschreibt eine Spalte der Übergangsmatrix $M$, mit welchen Wahrscheinlichkeiten ein System vom Zustand $j$ in alle anderen Zustände wechselt (alle Einträge $\\ge 0$, jede Spaltensumme $= 1$). Nach $k$ Zeitschritten lautet die Verteilung $\\vec{p}_k = M^k \\vec{p}_0$. Das Großartige (Satz von Perron–Frobenius): Jede solche Matrix hat automatisch den **Eigenwert $\\lambda = 1$** (alle anderen Eigenwerte haben $|\\lambda| \\le 1$)! Der zugehörige normierte Eigenvektor $M\\vec{\\pi} = 1\\cdot\\vec{\\pi}$ ist das **stationäre Gleichgewicht**, das sich langfristig einstellt — unabhängig vom Startzustand! Genau so berechnet **Google PageRank** die Wichtigkeit jeder Webseite als den $\\lambda = 1$-Eigenvektor der riesigen Link-Übergangsmatrix des Internets.',
              analogy: 'Wie ein Zufallssurfer, der ewig zufällig auf Links klickt: Langfristig verbringt er auf jeder Seite genau den Anteil an Zeit, der im $\\lambda = 1$-Eigenvektor steht.',
              takeaway: 'Die stationäre Verteilung einer Markov-Kette (und von PageRank) ist schlicht der normierte Eigenvektor zum Eigenwert $\\lambda = 1$ ($M\\vec{\\pi} = \\vec{\\pi}$).',
              check: {
                type: 'choice',
                q: 'Welche Eigenschaft erfüllt der stationäre Zustandsvektor $\\vec{\\pi}$ einer Markov-Übergangsmatrix $M$?',
                options: [
                  '$M\\vec{\\pi} = \\vec{\\pi}$ (Eigenvektor zum Eigenwert $\\lambda = 1$, Summe der Einträge $= 1$)',
                  '$M\\vec{\\pi} = \\vec{0}$ (er liegt im Kern von $M$)',
                  '$M\\vec{\\pi} = -\\vec{\\pi}$',
                ],
                correct: 0,
                why: 'Stationär heißt unverändert im nächsten Zeitschritt: $M\\vec{\\pi} = 1\\cdot\\vec{\\pi}$.',
              },
            },
          ],
          figures: [
            {
              caption: 'Charakteristisches Polynom p(λ) = λ² − 5λ + 6: Die Nullstellen λ₁ = 2 und λ₂ = 3 sind exakt die Eigenwerte.',
              diagram: {
                type: 'plot',
                title: 'Charakteristisches Polynom p(λ) = λ² − 5λ + 6',
                x: { label: 'λ', min: 0, max: 5 },
                y: { label: 'p(λ)', min: -2, max: 6 },
                functions: [{ label: 'p(λ) = λ² − 5λ + 6', expr: 'x^2 - 5*x + 6' }],
                points: [
                  { x: 2, label: 'λ₁ = 2' },
                  { x: 3, label: 'λ₂ = 3' },
                ],
              },
            },
            {
              caption: 'Der vollständige Workflow von der Matrix A bis zur Diagonalisierung P D P⁻¹.',
              diagram: {
                type: 'flow',
                title: 'Workflow: Eigenwerte & Diagonalisierung',
                steps: [
                  'Charakt. Polynom det(A − λI) = 0 lösen',
                  'Kontrolle: Σλ = Spur(A), Πλ = det(A)',
                  'Je λᵢ lösen: (A − λᵢI)·v = 0 → Eigenvektoren',
                  'P = (v₁ … vₙ) und D = diag(λ₁ … λₙ) bauen',
                  'Potenzieren leicht gemacht: Aᵏ = P · Dᵏ · P⁻¹',
                ],
              },
            },
          ],
          example: {
            problem: 'Bestimme Eigenwerte, Eigenvektoren und die Diagonalisierung $A = P D P^{-1}$ für $A = \\begin{pmatrix}4 & 1\\\\2 & 3\\end{pmatrix}$.',
            steps: [
              'Charakteristisches Polynom: $\\operatorname{Spur}(A) = 4 + 3 = 7$, $\\det(A) = 12 - 2 = 10 \\implies \\lambda^2 - 7\\lambda + 10 = (\\lambda - 5)(\\lambda - 2) = 0$. Eigenwerte: $\\lambda_1 = 5$, $\\lambda_2 = 2$.',
              'Eigenvektor zu $\\lambda_1 = 5$: $(A - 5I)\\vec{v} = \\begin{pmatrix}-1 & 1\\\\2 & -2\\end{pmatrix}\\vec{v} = \\vec{0} \\implies v_1 = v_2 \\implies \\vec{v}_1 = \\begin{pmatrix}1\\\\1\\end{pmatrix}$.',
              'Eigenvektor zu $\\lambda_2 = 2$: $(A - 2I)\\vec{v} = \\begin{pmatrix}2 & 1\\\\2 & 1\\end{pmatrix}\\vec{v} = \\vec{0} \\implies 2v_1 + v_2 = 0 \\implies \\vec{v}_2 = \\begin{pmatrix}1\\\\-2\\end{pmatrix}$.',
              'Diagonalisierung: $P = \\begin{pmatrix}1 & 1\\\\1 & -2\\end{pmatrix}$, $D = \\begin{pmatrix}5 & 0\\\\0 & 2\\end{pmatrix}$, $P^{-1} = \\frac{1}{-3}\\begin{pmatrix}-2 & -1\\\\-1 & 1\\end{pmatrix} = \\frac{1}{3}\\begin{pmatrix}2 & 1\\\\1 & -1\\end{pmatrix}$.',
            ],
            answer: '$\\lambda_1 = 5$ mit $\\vec{v}_1 = (1,1)^T$; $\\lambda_2 = 2$ mit $\\vec{v}_2 = (1,-2)^T$; $A = P D P^{-1}$.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum sind die beiden Zeilen von $A - 5I = \\begin{pmatrix}-1 & 1\\\\2 & -2\\end{pmatrix}$ automatisch Vielfache voneinander?',
              options: [
                'Weil wir $\\lambda = 5$ genau so gewählt haben, dass $\\det(A - 5I) = 0$ gilt (die Matrix ist singulär!)',
                'Das ist reiner Zufall bei diesen Zahlen',
                'Weil $A$ symmetrisch ist',
              ],
              correct: 0,
              explain: 'Hätten die Zeilen keine lineare Abhängigkeit, gäbe es nur $\\vec{v} = \\vec{0}$ — das ist der beste eingebaute Rechenfehler-Test bei Eigenvektoren!',
            },
            whatIf: {
              question: 'Was ist $A^4 \\cdot \\begin{pmatrix}1\\\\1\\end{pmatrix}$ ohne eine einzige Matrixmultiplikation?',
              answer: 'Da $(1,1)^T$ Eigenvektor zu $\\lambda_1 = 5$ ist, gilt einfach $A^4 \\vec{v}_1 = 5^4 \\vec{v}_1 = 625\\begin{pmatrix}1\\\\1\\end{pmatrix}$!',
            },
          },
          labs: [
            {
              type: 'vectors',
              matrix: [[3, 1], [0, 2]],
              ask: 'Suche im 2D-Matrix-Labor Richtungen, die bei [[3,1],[0,2]] genau auf ihrer ursprünglichen Geraden bleiben (Eigenwerte 3 und 2)!',
            },
            {
              type: 'function',
              expr: 'x^2 - a*x + b',
              params: { a: 5, b: 6 },
              min: -2,
              max: 6,
              ask: 'Das charakteristische Polynom p(λ) = λ² − a·λ + b (a = Spur, b = det): Wann hat es 2 reelle, 1 doppelten oder gar keine reellen Eigenwerte?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Die Matrix $A = \\begin{pmatrix}6 & 2\\\\0 & -1\\end{pmatrix}$ besitzt einen positiven und einen negativen Eigenwert. Wie lautet der **größere** Eigenwert $\\lambda_1$?',
              answer: { type: 'number', value: '6', tolerance: 0 },
              hints: ['$A$ ist eine obere Dreiecksmatrix — die Eigenwerte stehen direkt auf der Hauptdiagonale!'],
              steps: ['$\\det(A - \\lambda I) = (6 - \\lambda)(-1 - \\lambda) = 0 \\implies \\lambda_1 = 6, \\lambda_2 = -1$.'],
            },
            {
              type: 'tune',
              afterBite: 0,
              level: 2,
              prompt: 'Finde eine Nullstelle (Eigenwert $\\lambda > 2{,}5$) des charakteristischen Polynoms $p(\\lambda) = \\lambda^2 - 5\\lambda + 6 = 0$ der Matrix $A = \\begin{pmatrix}3 & 1\\\\0 & 2\\end{pmatrix}$!',
              expr: 'L^2 - 5*L + 6',
              vars: [{ name: 'L', label: 'Eigenwert λ', min: 2.5, max: 5, step: 0.1, init: 4.5 }],
              result: { label: 'p(λ) = det(A − λI)', unit: '' },
              plot: { xVar: 'L', min: 2.5, max: 5 },
              goal: { kind: 'target', value: 0, tolerance: 0.05, claim: 'Triff p(λ) = 0!' },
              predictFirst: {
                q: 'Die Gleichung $\\lambda^2 - 5\\lambda + 6 = (\\lambda - 2)(\\lambda - 3) = 0$ hat zwei Wurzeln. Welche liegt über $2{,}5$?',
                options: ['λ = 3', 'λ = 4', 'λ = 5'],
                correct: 0,
              },
              hints: ['Setze $\\lambda = 3$ ein: $9 - 15 + 6 = 0$.'],
              explain: 'Bei $\\lambda = 3$ verschwindet $\\det(A - \\lambda I)$ — genau dort entsteht ein nicht-trivialer Eigenraum.',
            },
            {
              type: 'order',
              afterBite: 1,
              level: 2,
              prompt: 'Bringe die Schritte zur Berechnung von $A^{10}$ mittels Diagonalisierung in die richtige Reihenfolge.',
              items: [
                'Charakteristisches Polynom det(A − λI) = 0 nach den Eigenwerten λᵢ auflösen',
                'Für jedes λᵢ das homogene System (A − λᵢI)·v = 0 nach Eigenvektoren vᵢ lösen',
                'Eigenvektoren als Spalten in P und Eigenwerte in die Diagonalmatrix D schreiben',
                'Die Inverse P⁻¹ bestimmen und D¹⁰ einfach eintragweise (λᵢ¹⁰) berechnen',
                'Das Produkt A¹⁰ = P · D¹⁰ · P⁻¹ ausmultiplizieren',
              ],
              hints: ['Erst Eigenwerte, dann Eigenvektoren, dann P und D aufbauen, dann potenzieren.'],
              explain: 'Der Clou: $D^{10}$ braucht nur skalare Potenzen $\\lambda_i^{10}$ statt zehn kompletter Matrixmultiplikationen.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Ein Student berechnet die Eigenwerte von $A = \\begin{pmatrix}2 & 1\\\\3 & 4\\end{pmatrix}$. Wo steckt der Fehler?',
              steps: [
                'Schritt 1: Ansatz $\\det(A - \\lambda I) = 0$.',
                'Schritt 2: Matrix $A - \\lambda I = \\begin{pmatrix}2 - \\lambda & 1 - \\lambda\\\\3 - \\lambda & 4 - \\lambda\\end{pmatrix}$ aufstellen.',
                'Schritt 3: Determinante ausmultiplizieren und nach $\\lambda$ auflösen.',
              ],
              errorIndex: 1,
              fixes: [
                '$\\lambda I$ hat nur auf der **Hauptdiagonale** Einträge $\\lambda$: richtig ist $\\begin{pmatrix}2 - \\lambda & 1\\\\3 & 4 - \\lambda\\end{pmatrix}$!',
                'Man muss $+\\lambda$ statt $-\\lambda$ rechnen.',
                'Man darf nur von der ersten Spalte $\\lambda$ abziehen.',
              ],
              correctFix: 0,
              hints: ['Wie sieht die Einheitsmatrix $I = \\begin{pmatrix}1 & 0\\\\0 & 1\\end{pmatrix}$ multipliziert mit $\\lambda$ aus?'],
              explain: 'Da $I$ abseits der Hauptdiagonale Nullen hat, wird $\\lambda$ ausschließlich von den Diagonaleinträgen subtrahiert.',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Eigenwerte, symmetrische Matrizen und Markov-Ketten sind wahr?',
              options: [
                'Die Summe aller Eigenwerte einer Matrix entspricht stets ihrer Spur (Hauptdiagonalsumme).',
                'Eine quadratische Matrix ist genau dann singulär ($\\det(A)=0$), wenn $\\lambda = 0$ ein Eigenwert von $A$ ist.',
                'Jede spaltenstochastische Markov-Übergangsmatrix besitzt den Eigenwert $\\lambda = 1$ (stationäre Verteilung).',
                'Jede reelle $2\\times 2$-Matrix besitzt mindestens einen reellen Eigenwert.',
              ],
              correct: [0, 1, 2],
              hints: ['Denk bei Aussage 4 an eine $90^\\circ$-Drehung $\\begin{pmatrix}0 & -1\\\\1 & 0\\end{pmatrix}$: Gibt es eine reelle Richtung, die nach $90^\\circ$ Drehung noch auf sich selbst zeigt?'],
              explain: 'Die $90^\\circ$-Drehung hat das charakteristische Polynom $\\lambda^2 + 1 = 0$ und damit nur komplexe Eigenwerte $\\pm i$ — keine reellen!',
            },
          ],
        }),
      },
    ],
    test: makeSet('smat-st5-test', now, {
      kind: 'math',
      topic: 'Stufentest 5: Matrizen, LGS & Determinanten',
      intro: 'Zeige deine Sicherheit in der Linearen Algebra mit fünf Aufgaben zu Transformationen, Gauß/Rang, Determinanten und Eigenwerten.',
      tasks: [
        {
          type: 'calc',
          level: 1,
          problem: 'Berechne die Determinante der Matrix $A = \\begin{pmatrix}5 & 3\\\\2 & 4\\end{pmatrix}$.',
          answer: { type: 'number', value: '14', tolerance: 0 },
          hints: ['$\\det(A) = a\\cdot d - b\\cdot c$.'],
          steps: ['$5\\cdot 4 - 3\\cdot 2 = 20 - 6 = 14$.'],
        },
        {
          type: 'calc',
          level: 2,
          problem: 'Eine $3\\times 5$-Matrix $A$ hat $\\operatorname{rang}(A) = 2$. Wie groß ist $\\dim(\\operatorname{Kern}(A))$?',
          answer: { type: 'number', value: '3', tolerance: 0 },
          hints: ['Dimensionssatz: $\\dim(\\operatorname{Kern}(A)) + \\operatorname{rang}(A) = n$ (Spaltenzahl = 5).'],
          steps: ['$5 - 2 = 3$.'],
        },
        {
          type: 'tune',
          level: 2,
          prompt: 'Die Matrix $A = \\begin{pmatrix}a & 2\\\\3 & 6\\end{pmatrix}$ soll **singulär** ($\\det(A) = 0$) werden. Stelle $a$ passend ein!',
          expr: 'a*6 - 2*3',
          vars: [{ name: 'a', label: 'Eintrag a', min: -3, max: 5, step: 0.5, init: 4 }],
          result: { label: 'det(A)', unit: '' },
          plot: { xVar: 'a', min: -3, max: 5 },
          goal: { kind: 'target', value: 0, tolerance: 0.05, claim: 'Triff det(A) = 0!' },
          hints: ['Löse $6a - 6 = 0$.'],
          explain: 'Bei $a = 1$ ist die zweite Spalte genau das Doppelte der ersten Spalte → $\\det(A) = 0$.',
        },
        {
          type: 'spotError',
          level: 2,
          prompt: 'Finde den Fehler in dieser Rechnung zur Determinante einer skalierten $3\\times 3$-Matrix.',
          steps: [
            'Schritt 1: Gegeben ist eine $3\\times 3$-Matrix $A$ mit $\\det(A) = 4$.',
            'Schritt 2: Gesucht ist $\\det(3A)$.',
            'Schritt 3: Wegen $\\det(3A) = 3\\cdot\\det(A)$ ergibt sich $3\\cdot 4 = 12$.',
          ],
          errorIndex: 2,
          fixes: [
            'Bei einer $3\\times 3$-Matrix gilt $\\det(3A) = 3^3 \\cdot \\det(A) = 27 \\cdot 4 = 108$!',
            'Die Determinante ändert sich durch Multiplikation mit $3$ gar nicht.',
            'Es gilt $\\det(3A) = 3^2 \\cdot 4 = 36$.',
          ],
          correctFix: 0,
          hints: ['Der Faktor $3$ wird aus jeder der 3 Zeilen einmal herausgezogen: $3\\cdot 3\\cdot 3 = 3^3$.'],
        },
        {
          type: 'multi',
          level: 3,
          prompt: 'Welche Aussagen aus Stufe 5 sind wahr? (Wähle alle richtigen)',
          options: [
            'Wenn $\\det(A) \\neq 0$, ist $A\\vec{x} = \\vec{b}$ für jedes $\\vec{b}$ eindeutig lösbar.',
            'Die Eigenwerte einer Matrix mit Spur $8$ und Determinante $15$ sind $3$ und $5$.',
            'Für zwei invertierbare Matrizen gilt $(AB)^{-1} = B^{-1}A^{-1}$.',
            'Bei Matrizen gilt immer $A \\cdot B = B \\cdot A$.',
          ],
          correct: [0, 1, 2],
          hints: ['Matrixmultiplikation ist im Allgemeinen nicht kommutativ!'],
        },
      ],
    }),
    project: {
      title: 'Praxisprojekt Stufe 5: Markov-Mobilitätsmodell — Eigenwerte & Langzeit-Gleichgewicht',
      brief: 'Ein Bike-Sharing-System verbindet zwei Stadtzonen (Zentrum $Z$ und Campus $C$). Pro Stunde bleiben 80 % der Räder im Zentrum und 20 % fahren zum Campus; vom Campus fahren 30 % ins Zentrum und 70 % bleiben dort. Die Übergangsmatrix lautet $M = \\begin{pmatrix}0{,}8 & 0{,}3\\\\0{,}2 & 0{,}7\\end{pmatrix}$. Analysiere das System vollständig über Determinante, Eigenwerte, Diagonalisierung und stationäre Verteilung.',
      steps: [
        'Prüfe die Spaltensummen von $M$ (stochastische Matrix) und berechne $\\det(M)$ sowie $\\operatorname{Spur}(M)$: Ist $M$ invertierbar?',
        'Bestimme beide Eigenwerte $\\lambda_1, \\lambda_2$ von $M$ über das charakteristische Polynom $\\lambda^2 - \\operatorname{Spur}(M)\\lambda + \\det(M) = 0$.',
        'Berechne den Eigenvektor $\\vec{v}_1$ zu $\\lambda_1 = 1$ und normiere ihn so, dass die Summe seiner Einträge $1$ ergibt (stationäre Verteilung $\\vec{\\pi}$).',
        'Berechne den Eigenvektor $\\vec{v}_2$ zu $\\lambda_2 = 0{,}5$ und erkläre anhand von $M^k = P D^k P^{-1}$, warum jeder beliebige Startzustand exponentiell schnell gegen $\\vec{\\pi}$ konvergiert.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Spaltensummen = 1, Spur = 1,5, det(M) = 0,5 ≠ 0 (invertierbar)', points: 2 },
        { criterion: 'Korrekte Eigenwerte λ₁ = 1 und λ₂ = 0,5', points: 3 },
        { criterion: 'Korrekte stationäre Verteilung π = (0,6; 0,4)^T (60 % Zentrum, 40 % Campus)', points: 3 },
        { criterion: 'Eigenvektor v₂ = (1, −1)^T und saubere Begründung mit 0,5^k → 0 für k → ∞', points: 2 },
      ],
      solution: `1. **Stochastische Struktur & Determinante:**
   - Spaltensummen: $0{,}8 + 0{,}2 = 1$ und $0{,}3 + 0{,}7 = 1$ ✓.
   - $\\operatorname{Spur}(M) = 0{,}8 + 0{,}7 = 1{,}5$; $\\det(M) = 0{,}8\\cdot 0{,}7 - 0{,}3\\cdot 0{,}2 = 0{,}56 - 0{,}06 = 0{,}5 \\neq 0 \\implies M$ ist invertierbar.

2. **Eigenwerte:**
   - Charakteristisches Polynom: $\\lambda^2 - 1{,}5\\lambda + 0{,}5 = (\\lambda - 1)(\\lambda - 0{,}5) = 0$.
   - Eigenwerte: $\\lambda_1 = 1$ und $\\lambda_2 = 0{,}5$. Kontrolle: $1 + 0{,}5 = 1{,}5$ ✓ und $1 \\cdot 0{,}5 = 0{,}5$ ✓.

3. **Stationäre Verteilung ($\\lambda_1 = 1$):**
   - $(M - I)\\vec{v} = \\begin{pmatrix}-0{,}2 & 0{,}3\\\\0{,}2 & -0{,}3\\end{pmatrix}\\vec{v} = \\vec{0} \\implies 2v_1 = 3v_2 \\implies \\vec{v}_1 = \\begin{pmatrix}3\\\\2\\end{pmatrix}$.
   - Auf Summe $1$ normiert: $\\vec{\\pi} = \\frac{1}{5}\\begin{pmatrix}3\\\\2\\end{pmatrix} = \\begin{pmatrix}0{,}6\\\\0{,}4\\end{pmatrix}$ — langfristig stehen **60 %** der Räder im Zentrum und **40 %** am Campus.

4. **Zweiter Eigenvektor & Konvergenz:**
   - $(M - 0{,}5I)\\vec{v} = \\begin{pmatrix}0{,}3 & 0{,}3\\\\0{,}2 & 0{,}2\\end{pmatrix}\\vec{v} = \\vec{0} \\implies \\vec{v}_2 = \\begin{pmatrix}1\\\\-1\\end{pmatrix}$.
   - In der Eigenbasis gilt $M^k(c_1\\vec{\\pi} + c_2\\vec{v}_2) = c_1\\cdot 1^k\\vec{\\pi} + c_2\\cdot (0{,}5)^k\\vec{v}_2$. Da $(0{,}5)^k \\to 0$ für $k\\to\\infty$ (die Abweichung halbiert sich jede Stunde!), strebt jede Startverteilung gegen $\\vec{\\pi}$.`,
    },
  };

  /* ============================================================================
     STUFE 6: MEHRDIMENSIONALE ANALYSIS & DIFFERENZIALGLEICHUNGEN
     ============================================================================ */

  const s6: Stage = {
    id: 'smat-st6',
    name: 'Stufe 6: Mehrdimensionale Analysis & Differenzialgleichungen',
    goal: 'Funktionen mehrerer Variablen mit partiellen Ableitungen, Gradient und Hesse-Matrix analysieren und optimieren sowie gewöhnliche Differenzialgleichungen 1. und 2. Ordnung lösen und physikalisch deuten.',
    sheet: `# Höhere Mathematik Stufe 6 – Spickzettel: Mehrdimensionale Analysis & DGL

- **Partielle Ableitungen & Gradient:**
  - Bei $f_x = \\frac{\\partial f}{\\partial x}$ wird $y$ wie eine **Konstante** behandelt; bei $f_y = \\frac{\\partial f}{\\partial y}$ bleibt $x$ fest.
  - **Gradient:** $\\nabla f(x, y) = \\begin{pmatrix}f_x(x,y)\\\\f_y(x,y)\\end{pmatrix}$ zeigt stets in Richtung des **steilsten Anstiegs**, steht **senkrecht auf den Höhenlinien** $f(x,y) = c$, und sein Betrag $|\\nabla f|$ ist die maximale Steigung.
  - **Richtungsableitung** entlang eines Einheitsvektors $\\vec{u}$ ($|\\vec{u}| = 1$): $D_{\\vec{u}} f = \\nabla f \\cdot \\vec{u}$.
  - **Tangentialebene** im Punkt $(x_0, y_0)$: $z = f(x_0, y_0) + f_x(x_0, y_0)(x - x_0) + f_y(x_0, y_0)(y - y_0)$.
- **Optimierung in mehreren Variablen:**
  - **Notwendige Bedingung:** Stationärer Punkt $\\nabla f(x_0, y_0) = \\vec{0}$ (alle partiellen Ableitungen gleich $0$).
  - **Hesse-Matrix** (symmetrisch nach Satz von Schwarz: $f_{xy} = f_{yx}$): $H_f = \\begin{pmatrix}f_{xx} & f_{xy}\\\\f_{xy} & f_{yy}\\end{pmatrix}$, Determinante $D = f_{xx} f_{yy} - (f_{xy})^2$.
    - $D > 0$ und $f_{xx} > 0$: **lokales Minimum** (positiv definit).
    - $D > 0$ und $f_{xx} < 0$: **lokales Maximum** (negativ definit).
    - $D < 0$: **Sattelpunkt** (indefinit — in einer Richtung hoch, in der anderen runter!).
    - $D = 0$: keine Aussage über $H_f$ möglich.
  - **Lagrange-Multiplikatoren** (Nebenbedingung $g(x,y) = 0$): $\\nabla f = \\lambda \\nabla g$ (Höhenlinien von $f$ und $g$ berühren sich tangential!).
  - **Gradient Descent:** $\\vec{x}_{k+1} = \\vec{x}_k - \\eta \\nabla f(\\vec{x}_k)$ wandert schrittweise entgegen dem Gradienten ins Tal.
- **Gewöhnliche Differenzialgleichungen 1. Ordnung (DGL I):**
  - **Trennung der Variablen** ($y' = f(x)\\cdot g(y)$): $\\int \\frac{1}{g(y)}\\,dy = \\int f(x)\\,dx$.
  - **Exponentielles Wachstum / Zerfall:** $y' = k\\cdot y \\implies y(t) = y_0 e^{kt}$; Halbwertszeit (bei $y' = -ky$): $T_{1/2} = \\frac{\\ln 2}{k}$.
  - **Logistisches Wachstum** (Kapazität $K$): $y' = r\\cdot y\\cdot\\left(1 - \\frac{y}{K}\\right)$ mit S-Kurve $y(t) = \\frac{K}{1 + C e^{-rt}}$; maximales Wachstum bei $y = \\frac{K}{2}$ (Wendepunkt).
- **Lineare DGL 2. Ordnung & Schwingungen (DGL II):**
  - Homogene DGL mit konstanten Koeffizienten: $y'' + \\gamma y' + \\omega_0^2 y = 0$.
  - **Charakteristische Gleichung** (Ansatz $y = e^{\\lambda t}$): $\\lambda^2 + \\gamma \\lambda + \\omega_0^2 = 0$ mit Diskriminante $\\Delta = \\gamma^2 - 4\\omega_0^2$:
    - $\\gamma = 0$: **Ungedämpfte harmonische Schwingung** $y(t) = A\\cos(\\omega_0 t) + B\\sin(\\omega_0 t)$, Eigenfrequenz $\\omega_0 = \\sqrt{k/m}$.
    - $\\Delta < 0$ ($0 < \\gamma < 2\\omega_0$): **Schwingfall** (gedämpfte Oszillation mit Einhüllender $e^{-\\frac{\\gamma}{2}t}$).
    - $\\Delta = 0$ ($\\gamma = 2\\omega_0$): **Aperiodischer Grenzfall** $(c_1 + c_2 t)e^{-\\omega_0 t}$ (schnellstes Einschwingen ohne Überschwingen).
    - $\\Delta > 0$ ($\\gamma > 2\\omega_0$): **Kriechfall** $c_1 e^{\\lambda_1 t} + c_2 e^{\\lambda_2 t}$.`,
    lessons: [
      /* ---------- Lektion 21 ---------- */
      {
        id: 'smat-l21',
        title: 'Partielle Ableitungen, Gradient & Tangentialebene',
        goal: 'Höhenlandschaften über Höhenlinien und partielle Ableitungen lesen, den Gradienten geometrisch als Richtung des steilsten Anstiegs nutzen und Tangentialebenen aufstellen.',
        set: makeSet('smat-l21-set', now, {
          kind: 'math',
          topic: 'Partielle Ableitungen, Gradient & Tangentialebene',
          intro: 'In der echten Welt hängt fast nichts nur von einer einzigen Zahl ab — Temperatur, Gewinn und KI-Verlust sind ganze Gebirgslandschaften $f(x, y)$. Der Gradient ist dein Kompass bergauf!',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Wärmekarte & Bergwander-Kompass auf einer 2D-Höhenlandschaft',
            role: 'Geodäsie- & KI-Mathematiker:in',
            setting: 'Eine Wetterdrohne misst ein 2D-Temperaturfeld $T(x, y)$ über einem Gebirgstal. Sie soll sofort berechnen, in welche Richtung es am steilsten bergauf geht und wie die lokale Tangentialebene am Messpunkt liegt.',
            goal: 'Partielle Ableitungen fehlerfrei bilden, den Gradienten $\\nabla f$ samt Richtungsableitung berechnen und Tangentialebenen als lineare Näherung aufstellen.',
          },
          glossary: [
            { term: 'Partielle Ableitung', def: 'Ableitung nach einer einzigen Variable (z. B. x), während alle anderen Variablen (y, z) wie feste Konstanten behandelt werden.' },
            { term: 'Gradient ∇f', def: 'Vektor aus allen partiellen Ableitungen (f_x, f_y)^T — zeigt stets in Richtung des steilsten Anstiegs.' },
            { term: 'Höhenlinie (Niveaulinie)', def: 'Kurve aller Punkte (x, y) mit gleichem Funktionswert f(x, y) = c; der Gradient steht stets senkrecht auf ihr.' },
            { term: 'Tangentialebene', def: 'Die flache Ebene, die sich der gekrümmten Fläche z = f(x, y) im Berührpunkt optimal anschmiegt (2D-Linearisierung).' },
          ],
          hook: {
            title: 'Erst tippen: In welchem Winkel steht der steilste Anstieg zur Höhenlinie?',
            text: 'Du stehst auf einem Berghang mit einer Wanderkarte voller Höhenlinien ($500\\,\\text{m}$, $520\\,\\text{m}$, $540\\,\\text{m}$). Wenn du genau *auf* einer Höhenlinie gehst, bleibt deine Höhe konstant (Steigung $0$). In welchem Winkel zur Höhenlinie musst du loslaufen, um **so steil wie möglich bergauf** zu klettern?',
            analogy: 'Je direkter du quer über die Höhenlinien schneidest, desto schneller gewinnst du Höhe pro Schritt.',
            check: {
              type: 'choice',
              q: 'Wie liegt der Gradient $\\nabla f$ (Richtung des steilsten Anstiegs) immer relativ zur Höhenlinie durch diesen Punkt?',
              options: [
                'Exakt senkrecht ($90^\\circ$) zur Höhenlinie',
                'Exakt parallel ($0^\\circ$) zur Höhenlinie',
                'Immer genau im $45^\\circ$-Winkel',
              ],
              correct: 0,
              why: 'Entlang der Höhenlinie ist die Richtungsableitung $\\nabla f \\cdot \\vec{t} = 0$, also stehen Gradient $\\nabla f$ und Tangentenvektor $\\vec{t}$ der Höhenlinie exakt im $90^\\circ$-Winkel!',
            },
          },
          bites: [
            {
              title: 'Partielle Ableitungen: Eine Achse bewegen, die andere einfrieren',
              text: 'Stell dir die Fläche $z = f(x, y)$ als Gebirge vor. Um die Steigung exakt in Ost-Richtung ($x$) zu messen, schneidest du das Gebirge bei festem $y = y_0$ auf und leitest wie gewohnt nach $x$ ab — das ist die **partielle Ableitung** $f_x = \\frac{\\partial f}{\\partial x}$. Genauso hältst du für $f_y = \\frac{\\partial f}{\\partial y}$ die Variable $x$ wie eine ganz normale Zahl fest! Beispiel: Für $f(x, y) = x^3 y + 5y^2$ gilt $f_x = 3x^2 y + 0 = 3x^2 y$ (der reine $y$-Term $5y^2$ ist bezüglich $x$ konstant und fällt weg!), während $f_y = x^3 + 10y$ ergibt.',
              analogy: 'Wie ein Mischpult mit zwei Reglern: Um die Wirkung von Regler $x$ isoliert zu hören, hältst du Regler $y$ komplett still.',
              takeaway: 'Bei $\\frac{\\partial f}{\\partial x}$ wird jedes $y$ wie eine Konstante (z. B. die Zahl $7$) behandelt — reine $y$-Summanden fallen sofort weg!',
              pitfall: 'Der häufigste Rechenfehler: Bei $\\frac{\\partial}{\\partial x}(x^2 + y^3)$ versehentlich $2x + 3y^2$ schreiben! Richtig ist $2x$ (denn $y^3$ hängt nicht von $x$ ab).',
              check: {
                type: 'choice',
                q: 'Wie lautet die partielle Ableitung $f_x(x, y)$ von $f(x, y) = 4x^2 y^3 + 7y - 5$?',
                options: ['$8x y^3$', '$8x y^3 + 7$', '$12x^2 y^2 + 7$'],
                correct: 0,
                why: '$y^3$ ist beim Ableiten nach $x$ ein konstanter Faktor, $7y$ und $-5$ sind konstante Summanden und werden $0$: $f_x = 8x y^3$.',
              },
            },
            {
              title: 'Der Gradient ∇f & die Richtungsableitung',
              text: 'Packst du beide partiellen Ableitungen in einen Spaltenvektor, entsteht der **Gradient**: $\\nabla f(x, y) = \\begin{pmatrix}f_x(x,y)\\\\f_y(x,y)\\end{pmatrix}$. Geometrisch ist $\\nabla f$ der ultimative Kompass: (1) Er zeigt in Richtung des **steilsten Anstiegs**, (2) $-\\nabla f$ zeigt in Richtung des **steilsten Abstiegs**, (3) seine Länge $|\\nabla f|$ ist exakt die **maximale Steigung**, und (4) er steht **senkrecht auf der Höhenlinie**. Willst du die Steigung in eine beliebige Richtung $\\vec{u}$ (Wichtig: **Einheitsvektor** $|\\vec{u}| = 1$!) wissen, liefert das Skalarprodukt die **Richtungsableitung**: $D_{\\vec{u}} f = \\nabla f \\cdot \\vec{u} = |\\nabla f|\\cos(\\varphi)$!',
              analogy: 'Weil $D_{\\vec{u}} f = |\\nabla f|\\cos(\\varphi)$ ist, wird der Anstieg genau für $\\varphi = 0^\\circ$ (Richtung $\\nabla f$) maximal, für $90^\\circ$ (Höhenlinie) null und für $180^\\circ$ ($-\\nabla f$) maximal negativ.',
              takeaway: 'Die Richtungsableitung ist einfach das Skalarprodukt $D_{\\vec{u}} f = \\nabla f \\cdot \\vec{u}$ mit einem **normierten** Richtungsvektor $|\\vec{u}| = 1$.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Am Punkt $P$ gilt $\\nabla f(P) = \\begin{pmatrix}3\\\\4\\end{pmatrix}$. Wie groß ist die **maximal mögliche** Steigung (Richtungsableitung) an diesem Punkt?',
                options: ['5', '7', '12'],
                correct: 0,
                why: 'Die maximale Steigung ist genau der Betrag des Gradienten: $|\\nabla f(P)| = \\sqrt{3^2 + 4^2} = 5$.',
              },
            },
            {
              title: 'Tangentialebene: Lokale Linearisierung in 2D',
              text: 'In 1D schmiegt sich im Punkt $x_0$ die **Tangente** $y = f(x_0) + f\'(x_0)(x - x_0)$ an die Kurve an. Im 2D-Gebirge ersetzt die **Tangentialebene** die Tangente: $z = f(x_0, y_0) + f_x(x_0, y_0)(x - x_0) + f_y(x_0, y_0)(y - y_0) = f(\\vec{x}_0) + \\nabla f(\\vec{x}_0) \\cdot (\\vec{x} - \\vec{x}_0)$. Sie erlaubt blitzschnelle Näherungen für kleine Änderungen $\\Delta x, \\Delta y$ (Fehlerfortpflanzung in der Physik & Technik!): $\\Delta f \\approx f_x \\Delta x + f_y \\Delta y$.',
              analogy: 'Zoomst du auf eine gekrümmte Erdkugel nah genug heran, wirkt deine Umgebung flach wie eine Ebene — genau das ist die Tangentialebene!',
              takeaway: 'Tangentialebene = Höhe am Punkt + $f_x\\cdot(x-x_0) + f_y\\cdot(y-y_0)$ — die exakte 2D-Verallgemeinerung der Tangente.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Für $f(x, y) = x^2 + y^2$ im Punkt $(0, 0)$ ist die Tangentialebene die horizontale Ebene $z = 0$.',
                answer: true,
                why: '$f(0,0) = 0$, $f_x(0,0) = 0$, $f_y(0,0) = 0 \\implies z = 0 + 0\\cdot x + 0\\cdot y = 0$ (Boden der Paraboloid-Schüssel).',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier geometrischen Superkräfte des Gradienten ∇f auf einen Blick.',
              diagram: {
                type: 'concept',
                title: 'Geometrische Bedeutung des Gradienten ∇f(x, y)',
                center: '∇f = (f_x, f_y)ᵀ',
                branches: [
                  'Richtung des steilsten Anstiegs',
                  '−∇f = Richtung des steilsten Abstiegs',
                  'Steht senkrecht (90°) auf Höhenlinien',
                  'Länge |∇f| = maximale Steigung',
                  '∇f = 0 an Gipfeln, Tälern & Sätteln',
                ],
              },
            },
            {
              caption: 'Direkte Analogie zwischen 1D-Tangente und 2D-Tangentialebene.',
              diagram: {
                type: 'compare',
                title: 'Linearisierung: 1D-Tangente vs. 2D-Tangentialebene',
                columns: [
                  {
                    title: '1D: Tangente an f(x)',
                    items: ['Steigung: Ableitung f′(x₀)', 'y = f(x₀) + f′(x₀)·(x − x₀)', 'Horizontal bei f′(x₀) = 0'],
                  },
                  {
                    title: '2D: Tangentialebene an f(x, y)',
                    items: ['Steigungen: Gradient ∇f = (f_x, f_y)ᵀ', 'z = f(x₀,y₀) + f_x·(x−x₀) + f_y·(y−y₀)', 'Horizontal bei ∇f(x₀,y₀) = (0, 0)ᵀ'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Gegeben ist $f(x, y) = x^2 y + 3y$. Bestimme den Gradienten $\\nabla f(2, 1)$, die maximale Steigung in $(2, 1)$ und die Gleichung der Tangentialebene im Punkt $(2, 1)$.',
            steps: [
              'Partielle Ableitungen: $f_x(x, y) = 2xy$ und $f_y(x, y) = x^2 + 3$.',
              'Auswerten in $(2, 1)$: $f(2, 1) = 4\\cdot 1 + 3 = 7$, $f_x(2, 1) = 2\\cdot 2\\cdot 1 = 4$, $f_y(2, 1) = 2^2 + 3 = 7$.',
              'Gradient & maximale Steigung: $\\nabla f(2, 1) = \\begin{pmatrix}4\\\\7\\end{pmatrix}$, maximale Steigung $|\\nabla f(2, 1)| = \\sqrt{4^2 + 7^2} = \\sqrt{65} \\approx 8{,}06$.',
              'Tangentialebene: $z = 7 + 4(x - 2) + 7(y - 1) = 4x + 7y - 8$.',
            ],
            answer: '$\\nabla f(2,1) = (4, 7)^T$, $|\\nabla f| = \\sqrt{65}$, Tangentialebene $z = 4x + 7y - 8$.',
            checkpoint: {
              afterStep: 3,
              question: 'Welchen Wert liefert die Tangentialebene $z = 4x + 7y - 8$ im Berührpunkt $(2, 1)$ selbst?',
              options: ['$z = 4(2) + 7(1) - 8 = 7 = f(2, 1)$ (exakte Übereinstimmung!)', '$z = 0$', '$z = 11$'],
              correct: 0,
              explain: 'Die Tangentialebene muss die Fläche im Entwicklungspunkt $(2, 1, 7)$ exakt berühren — perfekte Schnellkontrolle!',
            },
            whatIf: {
              question: 'Wie näherst du mit dieser Tangentialebene den Wert $f(2{,}1;\\; 0{,}9)$ ohne Taschenrechner?',
              answer: 'Mit $\\Delta x = +0{,}1$ und $\\Delta y = -0{,}1$: $f(2{,}1;\\; 0{,}9) \\approx 7 + 4(0{,}1) + 7(-0{,}1) = 7 + 0{,}4 - 0{,}7 = 6{,}7$ (exakt: $6{,}669$!).',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Richtungsableitung für f(x, y) = x² + y² in Richtung Winkel w',
              expr: '2*x*cos(w*pi/180) + 2*y*sin(w*pi/180)',
              vars: [
                { name: 'x', label: 'Punkt x', min: -3, max: 3, step: 0.5, value: 1.5, unit: '' },
                { name: 'y', label: 'Punkt y', min: -3, max: 3, step: 0.5, value: 2, unit: '' },
                { name: 'w', label: 'Laufrichtung w', min: 0, max: 360, step: 5, value: 55, unit: '°' },
              ],
              result: { label: 'Steigung D_u f', unit: '' },
              plot: 'w',
              ask: 'Drehe den Richtungswinkel w einmal rundum (0°–360°): Wo liegt die maximale Steigung (+|∇f|), wo die Höhenlinie (0) und wo der steilste Abstieg (−|∇f|)?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Gegeben ist $f(x, y) = 3x^2 y - 2y^3 + 5x$. Berechne den Wert der partiellen Ableitung $f_x(2, 3)$.',
              answer: { type: 'number', value: '41', tolerance: 0 },
              hints: ['Leite nach $x$ ab ($y$ konstant!): $f_x(x,y) = 6xy + 5$.', 'Setze $x = 2$ und $y = 3$ ein.'],
              steps: ['$f_x(x, y) = 6xy + 0 + 5$.', '$f_x(2, 3) = 6 \\cdot 2 \\cdot 3 + 5 = 36 + 5 = 41$.'],
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Am Punkt $P$ zeigt der Gradient $\\nabla f(P) = (3, 4)^T$. Finde den Laufrichtungs-Winkel $w$ (in Grad), sodass deine Richtungsableitung $D_{\\vec{u}} f = 3\\cos(w) + 4\\sin(w)$ **über 4,95** steigt (nahe dem Maximum $|\\nabla f| = 5$)!',
              expr: '3*cos(w*pi/180) + 4*sin(w*pi/180)',
              vars: [{ name: 'w', label: 'Richtungswinkel w', min: 0, max: 180, step: 2, init: 10, unit: '°' }],
              result: { label: 'Richtungsableitung D_u f', unit: '' },
              plot: { xVar: 'w', min: 0, max: 180 },
              goal: { kind: 'above', value: 4.95, claim: 'Erreiche eine Steigung über 4,95 (Maximum = 5)!' },
              predictFirst: {
                q: 'Für $\\nabla f = (3, 4)^T$ ist $y > x > 0$. In welchem Winkelbereich liegt die Richtung des steilsten Anstiegs?',
                options: ['Zwischen 45° und 60° (exakt arctan(4/3) ≈ 53°)', 'Genau bei 0°', 'Zwischen 120° und 150°'],
                correct: 0,
              },
              hints: ['Probiere Winkel nahe $53^\\circ$ ($\\tan w = 4/3$).'],
              explain: 'Bei $w = 54^\\circ$ beträgt $D_{\\vec{u}} f \\approx 4{,}999$ — exakt in Richtung des Gradienten $\\nabla f = (3, 4)^T$!',
            },
            {
              type: 'estimate',
              afterBite: 1,
              level: 2,
              prompt: 'Am Punkt $P$ gilt $\\nabla f(P) = (6, -8)^T$. Wie groß ist die maximale Steigung $|\\nabla f(P)|$ in diesem Punkt?',
              min: 0,
              max: 20,
              step: 0.5,
              unit: '',
              answer: 10,
              tolerance: 0.5,
              hints: ['Betrag eines 2D-Vektors: $\\sqrt{6^2 + (-8)^2}$.'],
              explain: '$|\\nabla f(P)| = \\sqrt{36 + 64} = \\sqrt{100} = 10$.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Ein Student berechnet den Gradienten von $f(x, y) = x^2 y + y^3 + 4$. In welchem Schritt steckt der Fehler?',
              steps: [
                'Schritt 1: Partielle Ableitung nach $x$: $f_x(x, y) = 2xy + 3y^2$.',
                'Schritt 2: Partielle Ableitung nach $y$: $f_y(x, y) = x^2 + 3y^2$.',
                'Schritt 3: Beide Einträge in den Gradientenvektor $\\nabla f = (f_x, f_y)^T$ schreiben.',
              ],
              errorIndex: 0,
              fixes: [
                'In Schritt 1 hängt $y^3$ nicht von $x$ ab und fällt beim Ableiten nach $x$ weg: richtig ist $f_x(x, y) = 2xy$!',
                'In Schritt 2 muss $x^2$ wegfallen.',
                'Die Konstante $+4$ darf nicht wegfallen.',
              ],
              correctFix: 0,
              hints: ['Prüfe, was mit $y^3$ passiert, wenn $y$ festgehalten wird!'],
              explain: 'Beim partiellen Ableiten nach $x$ ist $y^3$ eine reine Konstante — ihre Ableitung nach $x$ ist $0$.',
            },
            {
              type: 'cloze',
              level: 3,
              prompt: 'Boss-Check: Ergänze die geometrischen Hauptsätze zum Gradienten und zur Tangentialebene.',
              text: 'Der Gradient $\\nabla f(x_0, y_0)$ zeigt stets in Richtung des {{1}} Anstiegs und steht {{2}} auf der Höhenlinie durch $(x_0, y_0)$. Für einen Einheitsvektor $\\vec{u}$ berechnet sich die Richtungsableitung als {{3}} $\\nabla f \\cdot \\vec{u}$.',
              gaps: [['steilsten', 'maximalen'], ['senkrecht', 'orthogonal'], ['Skalarprodukt']],
              distractors: ['flachsten', 'parallel', 'Kreuzprodukt'],
              hints: ['Denk an die Bergwanderkarte und die Formel $D_{\\vec{u}} f = \\nabla f \\cdot \\vec{u}$.'],
              explain: 'Steilster Anstieg, $90^\\circ$ zur Höhenlinie und Richtungsableitung per Skalarprodukt sind die drei Säulen des Gradienten.',
            },
          ],
        }),
      },

      /* ---------- Lektion 22 ---------- */
      {
        id: 'smat-l22',
        title: 'Optimierung in mehreren Variablen: Hesse-Matrix, Sattelpunkte, Lagrange & Gradient Descent',
        goal: 'Stationäre Punkte über die Hesse-Matrix sicher in Minima, Maxima und Sattelpunkte klassifizieren, Nebenbedingungen mit Lagrange lösen und Gradient Descent anwenden.',
        set: makeSet('smat-l22-set', now, {
          kind: 'math',
          topic: 'Hesse-Matrix, Sattelpunkte, Lagrange & Gradient Descent',
          intro: 'In 2D reicht $\\nabla f = \\vec{0}$ noch lange nicht für ein Extremum: Auf einem Gebirgspass (Sattelpunkt) ist es lokal völlig flach — doch nach vorn geht es bergauf und zur Seite bergab!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Verlustlandschaft & Budget-Optimierung im Maschinenlernen',
            role: 'Optimierungs-Spezialist:in',
            setting: 'Beim Training eines Modells bleibt der Algorithmus an einem stationären Punkt stecken — ist es ein echtes Minimum oder ein heimtückischer Sattelpunkt? Gleichzeitig soll eine Produktionsfunktion unter festem Budget maximiert werden.',
            goal: 'Hesse-Determinante $D = f_{xx}f_{yy} - f_{xy}^2$ auswerten, Sattelpunkte entlarven, Lagrange-Multiplikatoren ansetzen und Gradient Descent steuern.',
          },
          glossary: [
            { term: 'Hesse-Matrix H_f', def: 'Symmetrische Matrix aller zweiten partiellen Ableitungen: [[f_xx, f_xy], [f_xy, f_yy]] — beschreibt die 2D-Krümmung.' },
            { term: 'Sattelpunkt', def: 'Stationärer Punkt (∇f = 0), in dem die Fläche in eine Richtung nach oben und in eine andere nach unten gekrümmt ist (D < 0).' },
            { term: 'Lagrange-Multiplikator λ', def: 'Hilfsvariable bei Optimierung unter Nebenbedingung g(x,y) = 0; Bedingung: ∇f = λ·∇g.' },
            { term: 'Gradient Descent', def: 'Iteratives Abstiegsverfahren x_{k+1} = x_k − η·∇f(x_k), das schrittweise ins Tal wandert.' },
          ],
          hook: {
            title: 'Erst tippen: Was ist der Punkt (0, 0) bei der Sattelfläche f(x, y) = x² − y²?',
            text: 'Betrachte die Funktion $f(x, y) = x^2 - y^2$ (wie ein Pringles-Chip oder Pferdesattel). Im Ursprung $(0, 0)$ ist der Gradient $\\nabla f(0, 0) = (2x, -2y)^T = (0, 0)^T$. Entlang der $x$-Achse ($y=0$) gilt $f(x, 0) = +x^2$ (Minimum!), entlang der $y$-Achse ($x=0$) gilt $f(0, y) = -y^2$ (Maximum!). Was liegt bei $(0, 0)$ vor?',
            analogy: 'Wie auf einem Gebirgspass zwischen zwei Gipfeln: In Richtung der Gipfel geht es bergauf, ins Tal links und rechts geht es steil bergab!',
            check: {
              type: 'choice',
              q: 'Welcher Punkttyp liegt bei $f(x, y) = x^2 - y^2$ im Ursprung $(0, 0)$ vor?',
              options: ['Ein Sattelpunkt (weder Minimum noch Maximum)', 'Ein lokales Minimum', 'Ein lokales Maximum'],
              correct: 0,
              why: 'In jeder noch so kleinen Umgebung von $(0,0)$ gibt es positive ($x$-Achse) und negative ($y$-Achse) Funktionswerte → klassischer Sattelpunkt!',
            },
          },
          bites: [
            {
              title: 'Hesse-Matrix & Determinanten-Kriterium: Tal, Gipfel oder Sattel?',
              text: 'Für ein lokales Extremum im Inneren gilt notwendig $\\nabla f(x_0, y_0) = \\vec{0}$ (stationärer Punkt). Um die Krümmung in **alle** Richtungen zugleich zu prüfen, bildet man die **Hesse-Matrix** $H_f = \\begin{pmatrix}f_{xx} & f_{xy}\\\\f_{yx} & f_{yy}\\end{pmatrix}$ (nach dem **Satz von Schwarz** ist bei glatten Funktionen stets $f_{xy} = f_{yx}$, also $H_f$ symmetrisch!). Ihre Determinante $D = \\det(H_f) = f_{xx} f_{yy} - (f_{xy})^2$ ist das Produkt der beiden Hauptkrümmungen (Eigenwerte von $H_f$!). Daraus folgt sofort: (1) **$D > 0$ und $f_{xx} > 0$**: beide Hauptkrümmungen positiv $\\implies$ **lokales Minimum** (Schüssel). (2) **$D > 0$ und $f_{xx} < 0$**: beide negativ $\\implies$ **lokales Maximum** (Kuppel). (3) **$D < 0$**: entgegengesetzte Vorzeichen $\\implies$ **Sattelpunkt**! (4) **$D = 0$**: Kriterium unentscheidbar.',
              analogy: 'Denk an die beiden Eigenwerte von $H_f$ als zwei Parabeln quer zueinander: Beide hoch ($D>0, f_{xx}>0$) = Tal; beide runter ($D>0, f_{xx}<0$) = Gipfel; eine hoch, eine runter ($D<0$) = Sattel!',
              takeaway: 'Erst $\\nabla f = \\vec{0}$ lösen, dann $D = f_{xx}f_{yy} - f_{xy}^2$ prüfen: $D < 0$ heißt sofort Sattelpunkt, $D > 0$ heißt Extremum (Vorzeichen von $f_{xx}$ entscheidet Min/Max).',
              figure: 0,
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'An einem stationären Punkt gilt $f_{xx} = 2$, $f_{yy} = 3$ und $f_{xy} = 4$. Welcher Punkttyp liegt vor?',
                options: [
                  'Ein Sattelpunkt (denn $D = 2\\cdot 3 - 4^2 = -10 < 0$)',
                  'Ein lokales Minimum (weil $f_{xx} > 0$ und $f_{yy} > 0$)',
                  'Ein lokales Maximum',
                ],
                correct: 0,
                why: 'Achtung Klassikerfalle! Obwohl $f_{xx} > 0$ und $f_{yy} > 0$ sind, macht die starke Mischkrümmung $f_{xy} = 4$ die Determinante $D = 6 - 16 = -10 < 0$ → Sattelpunkt!',
              },
            },
            {
              title: 'Optimierung unter Nebenbedingung: Lagrange-Multiplikatoren',
              text: 'Oft darfst du dich nicht frei im ganzen $\\mathbb{R}^2$ bewegen, sondern musst auf einer festen Kurve $g(x, y) = 0$ bleiben (z. B. festes Budget oder gegebener Umfang). Stell dir vor, du wanderst auf einem schmalen Pfad $g(x,y) = 0$ durch das Gebirge $f(x,y)$: Solange dein Pfad die Höhenlinien von $f$ **schneidet**, geht es vor oder zurück noch höher! Erst dort, wo dein Pfad eine Höhenlinie von $f$ genau **tangential berührt**, erreichst du das Extremum — und genau dann zeigen die beiden senkrechten Gradienten in dieselbe Richtung: **$\\nabla f(x, y) = \\lambda \\nabla g(x, y)$**! Zusammen mit $g(x, y) = 0$ ergibt das die **Lagrange-Funktion** $\\mathcal{L}(x, y, \\lambda) = f(x, y) - \\lambda g(x, y)$ mit $\\nabla \\mathcal{L} = \\vec{0}$.',
              analogy: 'Wie ein Bergwanderer auf einer gesicherten Höhenstraße: Am höchsten Punkt der Straße schmiegt sie sich perfekt an eine Höhenlinie an — ihre Normalenvektoren $\\nabla f$ und $\\nabla g$ sind parallel!',
              takeaway: 'Lagrange-Kernidee: Am Optimum unter $g(x,y)=0$ sind $\\nabla f$ und $\\nabla g$ parallel ($\\nabla f = \\lambda \\nabla g$).',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was besagt die Lagrange-Bedingung $\\nabla f(x, y) = \\lambda \\nabla g(x, y)$ geometrisch?',
                options: [
                  'Die Höhenlinie von $f$ und die Nebenbedingungskurve $g = 0$ berühren sich tangential (parallele Gradienten)',
                  'Die beiden Gradienten stehen im $90^\\circ$-Winkel aufeinander',
                  'Die Nebenbedingung $g(x, y)$ muss überall gleich $1$ sein',
                ],
                correct: 0,
                why: 'Da jeder Gradient senkrecht auf seiner Kurve steht, bedeuten parallele Gradienten parallele Tangenten — also tangentiales Berühren!',
              },
            },
            {
              title: 'Gradient Descent: Optimierung, wenn Gleichungen zu groß werden',
              text: 'Bei einem neuronalen Netz mit Millionen Parametern lässt sich $\\nabla f(\\vec{x}) = \\vec{0}$ nicht mehr analytisch per Hand lösen. Stattdessen nutzt man **Gradient Descent (Gradientenabstieg)**: Starte an einem Punkt $\\vec{x}_0$ und gehe immer einen kleinen Schritt in Richtung des **steilsten Abstiegs** ($-\\nabla f$): $\\vec{x}_{k+1} = \\vec{x}_k - \\eta \\cdot \\nabla f(\\vec{x}_k)$. Die **Lernrate** $\\eta > 0$ entscheidet über Erfolg oder Scheitern: Ist $\\eta$ zu klein, kriecht das Verfahren endlos langsam; ist $\\eta$ zu groß, springt es wild über das Tal hinaus und divergiert!',
              analogy: 'Wie im dichten Nebel vom Berg absteigen: Du fühlst mit den Füßen, wo es am steilsten bergab geht ($-\\nabla f$), und machst einen wohldosierten Schritt $\\eta$ in diese Richtung.',
              takeaway: 'Gradient Descent: $\\vec{x}_{\\text{neu}} = \\vec{x}_{\\text{alt}} - \\eta\\nabla f(\\vec{x}_{\\text{alt}})$ — das Minuszeichen führt bergab ins Minimum!',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Um ein Minimum von $f$ zu finden, geht Gradient Descent in Richtung $+\\nabla f$ (mit Pluszeichen).',
                answer: false,
                why: 'Falsch! $+\\nabla f$ zeigt bergauf (Maximum-Suche = Gradient Ascent); für ein Minimum braucht man zwingend $-\\nabla f$!',
              },
            },
          ],
          figures: [
            {
              caption: 'Entscheidungsbaum für die Klassifikation stationärer Punkte (∇f = 0) mittels Hesse-Matrix.',
              diagram: {
                type: 'decision',
                title: 'Klassifikation über Hesse-Determinante D = f_xx·f_yy − f_xy²',
                question: 'Ist D > 0?',
                yes: {
                  question: 'Ist f_xx > 0?',
                  yes: 'Lokales Minimum (Schüssel)',
                  no: 'Lokales Maximum (Kuppel)',
                },
                no: {
                  question: 'Ist D < 0?',
                  yes: 'Sattelpunkt (Pass)',
                  no: 'D = 0: keine Aussage möglich',
                },
              },
            },
            {
              caption: 'Freie Optimierung vs. Optimierung mit Nebenbedingung (Lagrange) im Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Freie Optimierung vs. Lagrange-Multiplikatoren',
                columns: [
                  {
                    title: 'Ohne Nebenbedingung',
                    items: ['Bedingung: ∇f(x, y) = 0', 'Krümmungstest via Hesse-Matrix H_f', 'Numerisch: Gradient Descent x − η∇f'],
                  },
                  {
                    title: 'Mit Nebenbedingung g(x, y) = 0',
                    items: ['L(x, y, λ) = f(x, y) − λ·g(x, y)', 'Bedingung: ∇f = λ·∇g und g = 0', 'Geometrisch: Höhenlinien berühren sich'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Bestimme alle stationären Punkte von $f(x, y) = x^2 - 4x + y^2 + 2y + 7$ und klassifiziere sie mit der Hesse-Matrix. Führe außerdem einen Gradient-Descent-Schritt ab $(0, 0)$ mit $\\eta = 0{,}25$ aus.',
            steps: [
              'Gradient nullsetzen: $f_x = 2x - 4 = 0 \\implies x = 2$; $f_y = 2y + 2 = 0 \\implies y = -1$. Einziger stationärer Punkt: $P(2\\mid -1)$.',
              'Hesse-Matrix bilden: $f_{xx} = 2$, $f_{yy} = 2$, $f_{xy} = 0 \\implies H_f = \\begin{pmatrix}2 & 0\\\\0 & 2\\end{pmatrix}$.',
              'Klassifikation: $D = 2\\cdot 2 - 0^2 = 4 > 0$ und $f_{xx} = 2 > 0 \\implies$ **lokales (und globales) Minimum** mit $f(2, -1) = 4 - 8 + 1 - 2 + 7 = 2$.',
              'Gradient Descent ab $(0, 0)$: $\\nabla f(0, 0) = (-4, 2)^T \\implies \\vec{x}_1 = \\begin{pmatrix}0\\\\0\\end{pmatrix} - 0{,}25\\begin{pmatrix}-4\\\\2\\end{pmatrix} = \\begin{pmatrix}1\\\\-0{,}5\\end{pmatrix}$ — exakt auf halbem Weg ins Minimum $(2, -1)$!',
            ],
            answer: 'Minimum bei $(2\\mid -1)$ mit Wert $2$; erster Abstiegsschritt führt nach $(1\\mid -0{,}5)$.',
            checkpoint: {
              afterStep: 3,
              question: 'Was passiert bei exakt $\\eta = 0{,}5$ in diesem Beispiel?',
              options: [
                'Du landest in einem einzigen Schritt exakt im Minimum $(2, -1)$!',
                'Das Verfahren divergiert sofort ins Unendliche',
                'Du bleibst in $(0, 0)$ stehen',
              ],
              correct: 0,
              explain: '$(0,0) - 0{,}5(-4, 2) = (2, -1)$ — weil die Krümmung in beide Richtungen $L = 2$ beträgt, ist $\\eta = 1/L = 0{,}5$ der perfekte Sprung!',
            },
            whatIf: {
              question: 'Wie ändert sich der Typ von $(2\\mid -1)$, wenn in der Funktion $-y^2$ statt $+y^2$ stünde ($f_{yy} = -2$)?',
              answer: 'Dann wäre $D = 2\\cdot(-2) - 0 = -4 < 0$ — aus dem Minimum würde sofort ein **Sattelpunkt**!',
            },
          },
          labs: [
            {
              type: 'function',
              expr: 'a*x^2 - b*x + c',
              params: { a: 1, b: 4, c: 5 },
              min: -2,
              max: 6,
              ask: 'Querschnitt einer 2D-Fläche: Verändere Krümmung a von positiv (Tal) über 0 auf negativ (Gipfel) und beobachte die Lage des Scheitelpunkts!',
            },
            {
              type: 'formula',
              title: 'Hesse-Determinante D = f_xx · f_yy − (f_xy)²',
              expr: 'hxx*hyy - hxy^2',
              vars: [
                { name: 'hxx', label: 'f_xx', min: -5, max: 5, step: 1, value: 2, unit: '' },
                { name: 'hyy', label: 'f_yy', min: -5, max: 5, step: 1, value: 3, unit: '' },
                { name: 'hxy', label: 'f_xy', min: -5, max: 5, step: 1, value: 1, unit: '' },
              ],
              result: { label: 'Hesse-Det D', unit: '' },
              ask: 'Erhöhe die gemischte Ableitung f_xy bei festem f_xx = 2, f_yy = 3: Ab wann kippt D unter 0 (Sattelpunkt!)?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'An einem stationären Punkt gilt $f_{xx} = 4$, $f_{yy} = 5$ und $f_{xy} = 3$. Berechne die Hesse-Determinante $D = f_{xx} f_{yy} - (f_{xy})^2$.',
              answer: { type: 'number', value: '11', tolerance: 0 },
              hints: ['Multipliziere $4 \\cdot 5$ und subtrahiere $3^2$.'],
              steps: ['$D = 4\\cdot 5 - 3^2 = 20 - 9 = 11$ ($D > 0$ und $f_{xx} > 0 \\implies$ lokales Minimum).'],
            },
            {
              type: 'classify',
              afterBite: 0,
              level: 2,
              prompt: 'Klassifiziere jeden stationären Punkt ($\\nabla f = \\vec{0}$) anhand seiner Hesse-Matrix-Einträge.',
              groups: ['Lokales Minimum', 'Lokales Maximum', 'Sattelpunkt', 'Keine Aussage (D = 0)'],
              items: [
                { text: '$f_{xx} = 3, f_{yy} = 4, f_{xy} = 2$ ($D = 8$)', group: 0 },
                { text: '$f_{xx} = -2, f_{yy} = -5, f_{xy} = 1$ ($D = 9$)', group: 1 },
                { text: '$f_{xx} = 2, f_{yy} = -3, f_{xy} = 0$ ($D = -6$)', group: 2 },
                { text: '$f_{xx} = 1, f_{yy} = 1, f_{xy} = 2$ ($D = -3$)', group: 2 },
                { text: '$f_{xx} = 4, f_{yy} = 1, f_{xy} = 2$ ($D = 0$)', group: 3 },
              ],
              hints: ['Prüfe immer zuerst das Vorzeichen von $D = f_{xx}f_{yy} - f_{xy}^2$; nur bei $D > 0$ schaust du auf $f_{xx}$!'],
              explain: 'Selbst wenn $f_{xx} > 0$ und $f_{yy} > 0$ sind, kann eine große Mischableitung $f_{xy}$ die Determinante negativ machen → Sattelpunkt!',
            },
            {
              type: 'tune',
              afterBite: 2,
              level: 2,
              prompt: 'Steuere wie Gradient Descent ins Tal! Minimiere die Verlustfunktion $f(x, y) = (x - 3)^2 + 2(y - 1)^2$ unter den Zielwert **0,25**!',
              expr: '(x - 3)^2 + 2*(y - 1)^2',
              vars: [
                { name: 'x', label: 'Parameter x', min: 0, max: 6, step: 0.5, init: 0.5 },
                { name: 'y', label: 'Parameter y', min: -2, max: 4, step: 0.5, init: 3.5 },
              ],
              result: { label: 'Verlust f(x, y)', unit: '' },
              plot: { xVar: 'x', min: 0, max: 6 },
              goal: { kind: 'below', value: 0.25, claim: 'Drücke f(x, y) unter 0,25 (globales Minimum = 0)!' },
              predictFirst: {
                q: 'Wo verschwindet der Gradient $\\nabla f = (2(x-3),\\; 4(y-1))^T$?',
                options: ['Bei (x = 3, y = 1)', 'Bei (x = 0, y = 0)', 'Bei (x = 1, y = 3)'],
                correct: 0,
              },
              hints: ['Beide Quadrate werden bei $x = 3$ und $y = 1$ gleichzeitig $0$.'],
              explain: 'Bei $(3, 1)$ ist $f(3, 1) = 0$ das eindeutige globale Minimum ($H_f = \\operatorname{diag}(2, 4)$, $D = 8 > 0$).',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Eine Studentin analysiert den stationären Punkt $(0, 0)$ von $f(x, y) = x^2 + 4xy + y^2$. Finde den Denkfehler!',
              steps: [
                'Schritt 1: Gradient prüfen: $f_x = 2x + 4y = 0$, $f_y = 4x + 2y = 0 \\implies (0, 0)$ ist stationärer Punkt.',
                'Schritt 2: Zweite Ableitungen berechnen: $f_{xx} = 2 > 0$, $f_{yy} = 2 > 0$, $f_{xy} = 4$.',
                'Schritt 3: Da sowohl $f_{xx} > 0$ als auch $f_{yy} > 0$ gelten, liegt bei $(0, 0)$ sicher ein lokales Minimum vor.',
              ],
              errorIndex: 2,
              fixes: [
                'Man muss die volle Hesse-Determinante prüfen: $D = 2\\cdot 2 - 4^2 = -12 < 0 \\implies (0,0)$ ist ein **Sattelpunkt** (entlang $y = -x$ gilt $f(x,-x) = -2x^2 < 0$)!',
                'Der Gradient verschwindet bei $(0,0)$ gar nicht.',
                '$f_{xy}$ ist $2$ statt $4$.',
              ],
              correctFix: 0,
              hints: ['Teste den Funktionswert auf der Diagonalen $y = -x$: $f(1, -1) = 1 - 4 + 1 = -2 < 0$!'],
              explain: 'Positive Krümmung entlang der Koordinatenachsen reicht in 2D nicht — schräge Richtungen ($f_{xy}$) können trotzdem bergab führen!',
            },
            {
              type: 'connect',
              level: 3,
              prompt: 'Boss-Check: Verbinde jedes Optimierungskonzept mit seiner exakten mathematischen Bedingung.',
              nodes: [
                { id: 'o1', label: 'Stationärer Punkt', role: 'Konzept' },
                { id: 'o2', label: 'Lokales Minimum (2D)', role: 'Konzept' },
                { id: 'o3', label: 'Sattelpunkt (2D)', role: 'Konzept' },
                { id: 'o4', label: 'Lagrange-Optimum', role: 'Konzept' },
                { id: 'o5', label: 'Gradient Descent', role: 'Konzept' },
                { id: 'b1', label: '∇f = 0', role: 'Bedingung' },
                { id: 'b2', label: 'D > 0 und f_xx > 0', role: 'Bedingung' },
                { id: 'b3', label: 'D < 0', role: 'Bedingung' },
                { id: 'b4', label: '∇f = λ · ∇g und g = 0', role: 'Bedingung' },
                { id: 'b5', label: 'x_neu = x − η · ∇f(x)', role: 'Bedingung' },
              ],
              edgeKinds: [{ id: 'cond', label: 'Formel' }],
              expected: [
                { from: 'o1', to: 'b1', kind: 'cond' },
                { from: 'o2', to: 'b2', kind: 'cond' },
                { from: 'o3', to: 'b3', kind: 'cond' },
                { from: 'o4', to: 'b4', kind: 'cond' },
                { from: 'o5', to: 'b5', kind: 'cond' },
              ],
              hints: ['Ordne jede Gleichung sauber ihrer Optimierungsmethode zu.'],
              explain: 'Diese fünf Gleichungen bilden das Herzstück der gesamten modernen Optimierung von VWL bis Deep Learning.',
            },
          ],
        }),
      },

      /* ---------- Lektion 23 ---------- */
      {
        id: 'smat-l23',
        title: 'Gewöhnliche Differenzialgleichungen I: Trennung der Variablen & Wachstumsmodelle',
        goal: 'Differenzialgleichungen als Gesetze der Veränderung deuten, separable DGL per Trennung der Variablen samt Anfangswertproblem lösen und exponentielles von logistischem Wachstum unterscheiden.',
        set: makeSet('smat-l23-set', now, {
          kind: 'math',
          topic: 'DGL 1. Ordnung: Trennung der Variablen & Wachstum',
          intro: 'Naturgesetze beschreiben selten direkt den Zustand $y(t)$, sondern fast immer seine **Änderungsrate** $y\'(t)$: Wie schnell zerfällt ein Isotop, wie schnell wächst eine Population? Genau das sind Differenzialgleichungen!',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: 'Bioreaktor- & Radiokarbon-Prognose mit DGL 1. Ordnung',
            role: 'Bio- & Physik-Modellierer:in',
            setting: 'In einem Labor beobachtest du zwei Prozesse: den radioaktiven Zerfall einer Probe ($y\' = -ky$) und das begrenzte Wachstum einer Bakterienkultur im Nährtank mit Kapazitätsgrenze $K$.',
            goal: 'Separable DGL sauber integrieren, Anfangsbedingungen fehlerfrei einsetzen und die Halbwertszeit sowie den Wendepunkt beim logistischen Wachstum berechnen.',
          },
          glossary: [
            { term: 'Differenzialgleichung (DGL)', def: 'Gleichung, in der eine unbekannte Funktion y(t) gemeinsam mit ihren Ableitungen y′, y″, … vorkommt.' },
            { term: 'Trennung der Variablen', def: 'Lösungsverfahren für y′ = f(x)·g(y): Alle y-Terme mit dy auf links, alle x-Terme mit dx auf rechts, dann beidseitig integrieren.' },
            { term: 'Anfangswertproblem (AWP)', def: 'DGL plus Startbedingung y(t₀) = y₀ — legt die Integrationskonstante C eindeutig fest.' },
            { term: 'Logistisches Wachstum', def: 'y′ = r·y·(1 − y/K): Anfangs fast exponentiell, bremst Richtung Kapazitätsgrenze K ab (S-Kurve).' },
          ],
          hook: {
            title: 'Erst schätzen: Wann wächst eine logistische Population am allerschnellsten?',
            text: 'Eine Bakterienkultur wächst in einer Petrischale mit Platz für maximal $K = 1.000$ Millionen Zellen nach der logistischen DGL $y\' = r \\cdot y \\cdot (1 - y/K)$. Wann ist die momentane Wachstumsgeschwindigkeit $y\'$ **am größten**?',
            analogy: 'Am Anfang gibt es zu wenige Zellen zum Teilen; kurz vor 1.000 Millionen fehlt der Platz — in der Mitte herrscht das perfekte Gleichgewicht!',
            check: {
              type: 'estimate',
              q: 'Bei welcher Populationsgröße $y$ (in Mio., bei $K = 1.000$) ist die Wachstumsrate $y\'$ maximal?',
              min: 50,
              max: 950,
              step: 50,
              unit: 'Mio.',
              answer: 500,
              tolerance: 50,
              why: 'Die Parabel $y(1 - y/K)$ hat ihr Maximum exakt in der Mitte ihrer Nullstellen $0$ und $K$ — also bei $y = K/2 = 500$ Mio. (dem Wendepunkt der S-Kurve)!',
            },
          },
          bites: [
            {
              title: 'Was ist eine DGL? Von der Änderungsrate zur Funktion',
              text: 'In einer gewöhnlichen Gleichung suchst du eine *Zahl* $x$. In einer **Differenzialgleichung (DGL)** suchst du eine komplette **Funktion** $y(t)$, die eine Beziehung zwischen aktuellem Bestand und Änderungsrate erfüllt — etwa das universelle Gesetz „Die Änderungsrate ist proportional zum aktuellen Bestand“: $y\'(t) = k \\cdot y(t)$. Die allgemeine Lösung ist immer eine ganze **Funktionenschar** $y(t) = A \\cdot e^{kt}$ mit freier Konstante $A \\in \\mathbb{R}$. Erst ein **Anfangswert** $y(0) = y_0$ pickt aus unendlich vielen Kurven genau eine eindeutige Lösungskurve heraus (**Anfangswertproblem, AWP**).',
              analogy: 'Die DGL ist wie ein Richtungsfeld aus tausenden kleinen Strömungspfeilen im Fluss; der Anfangswert $y(0) = y_0$ legt fest, wo du dein Papierboot ins Wasser setzt!',
              takeaway: 'Eine DGL 1. Ordnung besitzt eine 1-parametrige Lösungsschar; der Anfangswert $y(t_0) = y_0$ macht die Lösung eindeutig.',
              check: {
                type: 'choice',
                q: 'Welche Funktion löst das Anfangswertproblem $y\'(t) = -0{,}5\\,y(t)$ mit $y(0) = 12$?',
                options: ['$y(t) = 12\\,e^{-0{,}5t}$', '$y(t) = e^{-0{,}5t} + 12$', '$y(t) = -6t + 12$'],
                correct: 0,
                why: 'Ableiten bestätigt sofort: $y\'(t) = 12\\cdot(-0{,}5)e^{-0{,}5t} = -0{,}5\\,y(t)$ und $y(0) = 12\\cdot 1 = 12$ ✓.',
              },
            },
            {
              title: 'Trennung der Variablen: Das Arbeitspferd für DGL 1. Ordnung',
              text: 'Lässt sich eine DGL als Produkt $y\' = \\frac{dy}{dx} = f(x) \\cdot g(y)$ schreiben (**separabel**), löst du sie in 4 klaren Schritten: (1) Schreibe $y\' = \\frac{dy}{dx}$, (2) sortiere alles mit $y$ nach links und alles mit $x$ nach rechts: $\\frac{1}{g(y)}\\,dy = f(x)\\,dx$ (Sonderfall: konstante Gleichgewichtslösungen $g(y) = 0$ nicht vergessen!), (3) integriere beide Seiten mit **einer** Integrationskonstante $+C$: $\\int \\frac{1}{g(y)}\\,dy = \\int f(x)\\,dx + C$, (4) löse nach $y(x)$ auf und bestimme $C$ über den Anfangswert. Wichtig beim Exponentiieren von $\\ln|y| = kx + C$: Es entsteht ein **multiplikativer** Faktor $A = \\pm e^C$ in $y = A e^{kx}$, NICHT $+ C$!',
              analogy: 'Wie Wäsche sortieren: Alle $y$-Socken in den linken Korb, alle $x$-T-Shirts in den rechten Korb — danach kannst du beide Seiten unabhängig integrieren.',
              takeaway: 'Bei $\\ln|y| = kx + C$ wird $+C$ durch $e^{(\\dots)}$ zu einem **Vorfaktor** $A = e^C$: $y(x) = A e^{kx}$, niemals $e^{kx} + C$!',
              pitfall: 'Einer der häufigsten Klausurfehler überhaupt: aus $\\ln|y| = 2x + C$ fälschlich $y = e^{2x} + C$ zu machen statt $y = e^{2x + C} = A\\cdot e^{2x}$!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Bei der Trennung der Variablen von $y\' = 3y$ erhältst du $\\ln|y| = 3x + C$. Wie lautet die korrekte Auflösung nach $y(x)$?',
                options: ['$y(x) = A \\cdot e^{3x}$ (mit $A = \\pm e^C$)', '$y(x) = e^{3x} + C$', '$y(x) = 3x \\cdot e^C$'],
                correct: 0,
                why: 'Potenzgesetz: $e^{3x + C} = e^C \\cdot e^{3x} = A \\cdot e^{3x}$.',
              },
            },
            {
              title: 'Radioaktiver Zerfall, Halbwertszeit & Logistisches Wachstum',
              text: 'Beim **radioaktiven Zerfall** $N\'(t) = -k\\,N(t)$ ($k > 0$) gilt $N(t) = N_0 e^{-kt}$. Die **Halbwertszeit** $T_{1/2}$ ist die Zeit, bis genau die Hälfte übrig ist ($N(T_{1/2}) = \\frac{1}{2}N_0$): $e^{-k T_{1/2}} = \\frac{1}{2} \\implies T_{1/2} = \\frac{\\ln 2}{k} \\approx \\frac{0{,}693}{k}$ — völlig unabhängig von der Startmenge $N_0$! Realistische Populationen stoßen dagegen an eine **Kapazitätsgrenze $K$** (**logistisches Wachstum**): $y\' = r\\cdot y\\cdot\\left(1 - \\frac{y}{K}\\right)$. Für kleines $y \\ll K$ ist der Bremsfaktor $(1 - y/K) \\approx 1$ (fast exponentiell), nahe $K$ bremst das Wachstum gegen $0$ ab, und genau bei **$y = K/2$** erreicht die S-Kurve ihren Wendepunkt mit maximaler Wachstumsgeschwindigkeit!',
              analogy: 'Exponentielles Wachstum ist ein Auto mit durchgetretenem Gaspedal ohne Tempolimit; logistisches Wachstum hat einen sanften Tempomat, der sich an die Kapazitätsgrenze $K$ anschmiegt.',
              takeaway: 'Halbwertszeit $T_{1/2} = \\frac{\\ln 2}{k}$ (unabhängig von $N_0$); beim logistischen Wachstum liegt das maximale Tempo immer bei der halben Kapazität $K/2$.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Die Halbwertszeit eines radioaktiven Stoffes halbiert sich, wenn man mit der doppelten Startmenge $2 N_0$ beginnt.',
                answer: false,
                why: 'Falsch! In $N_0 e^{-k T_{1/2}} = \\frac{1}{2} N_0$ kürzt sich $N_0$ komplett weg — die Halbwertszeit $T_{1/2} = \\frac{\\ln 2}{k}$ ist eine reine Materialkonstante!',
              },
            },
          ],
          figures: [
            {
              caption: 'Ungebremstes exponentielles Wachstum vs. begrenztes logistisches Wachstum (Kapazität K = 10).',
              diagram: {
                type: 'plot',
                title: 'Exponentielles vs. Logistisches Wachstum (K = 10)',
                x: { label: 'Zeit t', min: 0, max: 8 },
                y: { label: 'Bestand y(t)', min: 0, max: 12 },
                functions: [
                  { label: 'Exponentiell: e^(0.3t)', expr: 'exp(0.3*x)' },
                  { label: 'Logistisch: 10/(1+9e^(-0.8t))', expr: '10 / (1 + 9 * exp(-0.8*x))' },
                ],
                points: [{ x: 2.75, label: 'Wendepunkt (y = K/2 = 5)' }],
              },
            },
            {
              caption: 'Fünf-Schritte-Rezept für separable Differenzialgleichungen 1. Ordnung.',
              diagram: {
                type: 'flow',
                title: 'Trennung der Variablen (y′ = f(x) · g(y))',
                steps: [
                  'y′ als dy/dx schreiben & Gleichgewichte g(y)=0 prüfen',
                  'Variablen trennen: (1/g(y)) dy = f(x) dx',
                  'Beide Seiten integrieren (+ Konstante C)',
                  'Nach y(x) auflösen (allgemeine Lösung)',
                  'Anfangswert y(x₀) = y₀ einsetzen → eindeutige Lösung',
                ],
              },
            },
          ],
          example: {
            problem: 'Löse das Anfangswertproblem $y\' = 2x \\cdot y$ mit $y(0) = 5$ mittels Trennung der Variablen.',
            steps: [
              'Schreibe $\\frac{dy}{dx} = 2x \\cdot y$ und trenne die Variablen (für $y \\neq 0$): $\\frac{1}{y}\\,dy = 2x\\,dx$.',
              'Beidseitig integrieren: $\\int \\frac{1}{y}\\,dy = \\int 2x\\,dx \\implies \\ln|y| = x^2 + C$.',
              'Exponentiieren: $|y| = e^{x^2 + C} = e^C \\cdot e^{x^2} \\implies y(x) = A \\cdot e^{x^2}$ ($A \\in \\mathbb{R}$; deckt auch $y \\equiv 0$ mit $A=0$ ab).',
              'Anfangswert $y(0) = 5$ einsetzen: $5 = A \\cdot e^{0^2} = A \\implies y(x) = 5\\,e^{x^2}$. Probe: $y\'(x) = 5\\cdot 2x e^{x^2} = 2x\\,y(x)$ ✓!',
            ],
            answer: '$y(x) = 5\\,e^{x^2}$',
            checkpoint: {
              afterStep: 3,
              question: 'Wie kannst du bei jeder DGL in 5 Sekunden zu 100 % prüfen, ob deine gefundene Lösung richtig ist?',
              options: [
                'Leite dein $y(x)$ ab, setze es direkt in die Original-DGL ein und prüfe zusätzlich den Anfangswert $y(x_0) = y_0$',
                'Integriere die Lösung noch einmal',
                'Prüfe nur, ob $y(0) = 5$ gilt',
              ],
              correct: 0,
              explain: 'Die Einsetzprobe (Ableiten + DGL + Anfangswert) ist der unschlagbare Vorteil bei Differenzialgleichungen!',
            },
            whatIf: {
              question: 'Was ändert sich, wenn die DGL $y\' = -2x \\cdot y$ mit $y(0) = 5$ lautet?',
              answer: 'Du erhältst $y(x) = 5\\,e^{-x^2}$ — exakt die berühmte Gaußsche Glockenkurve!',
            },
          },
          labs: [
            {
              type: 'function',
              expr: 'a / (1 + b * exp(-c * x))',
              params: { a: 10, b: 9, c: 0.8 },
              min: 0,
              max: 10,
              ask: 'Logistische S-Kurve: Verändere Kapazität a, Startfaktor b und Rate c — prüfe, wo die Kurve am steilsten ansteigt (immer exakt bei a/2)!',
            },
            {
              type: 'formula',
              title: 'Radioaktiver Zerfall N(t) = N · e^(−k·t)',
              expr: 'N * exp(-k * t)',
              vars: [
                { name: 'N', label: 'Startmenge N₀', min: 10, max: 200, step: 10, value: 100, unit: 'g' },
                { name: 'k', label: 'Zerfallskonstante k', min: 0.05, max: 1, step: 0.05, value: 0.2, unit: '1/h' },
                { name: 't', label: 'Zeit t', min: 0, max: 20, step: 0.5, value: 3.5, unit: 'h' },
              ],
              result: { label: 'Restmenge N(t)', unit: 'g' },
              plot: 't',
              ask: 'Setze k = 0,2 und suche die Zeit t, bei der N(t) von 100 g auf 50 g fällt — vergleiche mit ln(2)/0,2 ≈ 3,47 h!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne die Schritte zur Lösung des Anfangswertproblems $y\' = 3x^2 y$, $y(0) = 2$ per Trennung der Variablen.',
              items: [
                'Umschreiben als dy/dx = 3x² · y',
                'Variablen trennen: (1/y) dy = 3x² dx',
                'Beide Seiten integrieren: ln|y| = x³ + C',
                'Exponentiieren zur allgemeinen Lösung: y(x) = A · e^(x³)',
                'Anfangswert y(0) = 2 einsetzen → A = 2, also y(x) = 2 · e^(x³)',
              ],
              hints: ['Vom Umschreiben über Trennen, Integrieren und Exponentiieren zum Einsetzen des Anfangswerts.'],
              explain: 'In dieser Reihenfolge sitzt jede separable DGL zuverlässig und fehlerfrei.',
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 2,
              problem: 'Ein radioaktives Isotop zerfällt mit der Zerfallskonstanten $k = 0{,}1386\\,\\text{Tag}^{-1}$ ($\\ln 2 \\approx 0{,}693$). Berechne seine Halbwertszeit $T_{1/2} = \\frac{\\ln 2}{k}$ in Tagen.',
              answer: { type: 'number', value: '5', tolerance: 0.05 },
              hints: ['Teile $0{,}693$ durch $0{,}1386$.'],
              steps: ['$T_{1/2} = \\frac{\\ln 2}{k} \\approx \\frac{0{,}693}{0{,}1386} = 5\\,\\text{Tage}$.'],
            },
            {
              type: 'tune',
              afterBite: 2,
              level: 2,
              prompt: 'Kalibriere die Zerfallskonstante $k$ im Modell $N(t) = 100\\,e^{-k\\cdot t}$ so, dass nach genau $t = 5$ Stunden exakt **25 g** (zwei Halbwertszeiten!) übrig sind!',
              expr: '100 * exp(-k * 5)',
              vars: [{ name: 'k', label: 'Zerfallskonstante k', min: 0.05, max: 0.6, step: 0.01, init: 0.1, unit: '1/h' }],
              result: { label: 'Restmenge N(5)', unit: 'g' },
              plot: { xVar: 'k', min: 0.05, max: 0.6 },
              goal: { kind: 'target', value: 25, tolerance: 1.5, claim: 'Triff N(5) ≈ 25 g!' },
              predictFirst: {
                q: 'Von 100 g auf 25 g sind exakt zwei Halbwertszeiten in 5 h, also $T_{1/2} = 2{,}5\\,\\text{h}$. Wie groß ist $k = \\frac{\\ln 2}{2{,}5} \\approx \\frac{0{,}693}{2{,}5}$?',
                options: ['ca. 0,28', 'ca. 0,10', 'ca. 0,55'],
                correct: 0,
              },
              hints: ['$k = \\ln(4) / 5 \\approx 1{,}386 / 5 \\approx 0{,}28$.'],
              explain: 'Bei $k = 0{,}28$ gilt $100\\,e^{-0{,}28\\cdot 5} = 100\\,e^{-1{,}4} \\approx 24{,}7\\,\\text{g}$ (exakt $k = \\ln(4)/5 \\approx 0{,}277$).',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Beim Lösen von $y\' = 2y$ mit $y(0) = 3$ entsteht ein klassischer Algebra-Fehler. Finde ihn!',
              steps: [
                'Schritt 1: Trennung der Variablen: $\\frac{1}{y}\\,dy = 2\\,dx$.',
                'Schritt 2: Integrieren: $\\ln|y| = 2x + C$.',
                'Schritt 3: Nach $y$ auflösen: $y(x) = e^{2x} + C$.',
                'Schritt 4: Mit $y(0) = 3$ folgt $3 = 1 + C \\implies C = 2$, also $y(x) = e^{2x} + 2$.',
              ],
              errorIndex: 2,
              fixes: [
                '$e^{2x + C} = e^C \\cdot e^{2x} = A\\cdot e^{2x}$ (multiplikativ!), nicht $e^{2x} + C$! Mit $y(0)=3$ ergibt sich $y(x) = 3\\,e^{2x}$.',
                'In Schritt 2 lautet das Integral von $2\\,dx$ gleich $x^2$.',
                'Man darf $\\frac{1}{y}$ nicht integrieren.',
              ],
              correctFix: 0,
              hints: ['Mache die Einsetzprobe für $y(x) = e^{2x} + 2$: $y\'(x) = 2e^{2x} \\neq 2(e^{2x} + 2)$!'],
              explain: 'Beim Anwenden der Exponentialfunktion auf eine Summe entsteht immer ein Produkt: $e^{a+b} = e^a \\cdot e^b$.',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über das logistische Wachstum $y\' = r\\cdot y\\cdot(1 - y/K)$ (mit $r, K > 0$) sind richtig?',
              options: [
                'Die konstanten Funktionen $y \\equiv 0$ und $y \\equiv K$ sind Gleichgewichtslösungen ($y\' = 0$).',
                'Die momentane Wachstumsrate $y\'$ ist am größten, wenn der Bestand genau $y = K/2$ erreicht.',
                'Startet man mit $y_0 > K$ (Überbevölkerung), ist $y\' < 0$ und der Bestand sinkt auf $K$ ab.',
                'Der Bestand wächst für $t \\to \\infty$ über alle Grenzen hinaus ins Unendliche.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe das Vorzeichen von $(1 - y/K)$ für $y = 0$, $y = K$ und $y > K$!'],
              explain: 'Das logistische Modell konvergiert für jeden Startwert $y_0 > 0$ stabil gegen die Kapazitätsgrenze $K$.',
            },
          ],
        }),
      },

      /* ---------- Lektion 24 ---------- */
      {
        id: 'smat-l24',
        title: 'Differenzialgleichungen II, Schwingungen & Gesamt-Synthese',
        goal: 'Lineare DGL 2. Ordnung über die charakteristische Gleichung lösen, harmonische und gedämpfte Schwingungsfälle unterscheiden und Analysis sowie Lineare Algebra als Einheit verbinden.',
        set: makeSet('smat-l24-set', now, {
          kind: 'math',
          topic: 'DGL 2. Ordnung, Schwingungen & Gesamt-Synthese',
          intro: 'Vom Auto-Stoßdämpfer bis zur Gitarrensaite und zum elektrischen Schwingkreis: Überall regiert dieselbe lineare DGL 2. Ordnung $y\'\' + \\gamma y\' + \\omega_0^2 y = 0$ — und ihr Lösungs-Trick ist derselbe wie bei Eigenwerten!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Finale: Stoßdämpfer-Abstimmung & die große Brücke aus Analysis & Linearer Algebra',
            role: 'Chef-Mathematiker:in',
            setting: 'Ein Fahrwerks-Team stimmt einen Stoßdämpfer ($m y\'\' + c y\' + k y = 0$) ab: Zu wenig Dämpfung schaukelt gefährlich nach, zu viel macht das Fahrwerk träge. Du berechnest den perfekten aperiodischen Grenzfall — und verknüpfst alle 6 Stufen dieses Kurses!',
            goal: 'Charakteristische Gleichungen lösen, alle drei Dämpfungsfälle beherrschen und die tiefen Querverbindungen zwischen Analysis, Linearer Algebra und DGL verankern.',
          },
          glossary: [
            { term: 'Harmonische Schwingung', def: 'Ungedämpfte DGL y″ + ω₀²·y = 0 mit Lösung A·cos(ω₀t) + B·sin(ω₀t) und Kreisfrequenz ω₀ = √(k/m).' },
            { term: 'Charakteristische Gleichung', def: 'Algebraische Gleichung λ² + γλ + ω₀² = 0 aus dem Exponentialansatz y = e^(λt).' },
            { term: 'Aperiodischer Grenzfall', def: 'Kritische Dämpfung γ = 2ω₀ (Δ = 0): schnellste Rückkehr in die Ruhelage ohne Überschwingen.' },
            { term: 'Superpositionsprinzip', def: 'Bei linearen homogenen DGL ist jede Linearkombination c₁y₁ + c₂y₂ zweier Lösungen wieder eine Lösung (Vektorraum!).' },
          ],
          hook: {
            title: 'Erst tippen: Wie soll ein idealer Auto-Stoßdämpfer nach einem Schlagloch reagieren?',
            text: 'Ein Auto fährt über eine Bodenwelle. Im **Schwingfall** (zu schwache Dämpfung) wippt die Karosserie fünfmal auf und ab. Im **Kriechfall** (zu zähe Dämpfung) schleicht sie nur extrem langsam zurück. Welcher mathematische Grenzfall schluckt den Stoß **am allerschnellsten ohne Nachwippen**?',
            analogy: 'Wie eine gedämpfte Türklinke oder ein perfekt abgestimmter Türschließer: zügig zu, kein einziges Nachschlagen!',
            check: {
              type: 'choice',
              q: 'Welcher Dämpfungsfall bringt das System am schnellsten ohne Überschwingen in die Ruhelage zurück?',
              options: [
                'Der aperiodische Grenzfall ($\\Delta = \\gamma^2 - 4\\omega_0^2 = 0$, also $\\gamma = 2\\omega_0$)',
                'Der ungedämpfte Fall ($\\gamma = 0$)',
                'Ein extremer Kriechfall ($\\gamma \\gg 2\\omega_0$)',
              ],
              correct: 0,
              why: 'Exakt bei $\\gamma = 2\\omega_0$ (kritische Dämpfung) klingt die Auslenkung am schnellsten ab, ohne über die Nulllage hinauszuschwingen!',
            },
          },
          bites: [
            {
              title: 'Harmonische Schwingung & der Exponentialansatz y = e^(λt)',
              text: 'Hängst du eine Masse $m$ an eine Feder mit Federkonstante $k$, zieht die Rückstellkraft $-k y$ sie stets zur Ruhelage zurück. Nach Newton ($m y\'\' = -k y$) entsteht die Grundgleichung der **harmonischen Schwingung**: $y\'\' + \\omega_0^2 y = 0$ mit der **Eigenkreisfrequenz** $\\omega_0 = \\sqrt{k/m}$ (und Periodendauer $T = \\frac{2\\pi}{\\omega_0}$). Weil Ableiten von $e^{\\lambda t}$ nur Faktoren $\\lambda$ nach vorn zieht, verwandelt der **Exponentialansatz $y(t) = e^{\\lambda t}$** jede lineare DGL 2. Ordnung $y\'\' + \\gamma y\' + \\omega_0^2 y = 0$ in eine gewöhnliche quadratische Gleichung — die **charakteristische Gleichung**: **$\\lambda^2 + \\gamma\\lambda + \\omega_0^2 = 0$**! Für $\\gamma = 0$ ergibt $\\lambda^2 = -\\omega_0^2$ die komplexen Wurzeln $\\lambda = \\pm i\\omega_0$, und über die **Eulersche Formel** ($e^{i\\omega_0 t} = \\cos(\\omega_0 t) + i\\sin(\\omega_0 t)$) entsteht die reelle Schwingung $y(t) = A\\cos(\\omega_0 t) + B\\sin(\\omega_0 t)$!',
              analogy: 'Der Ansatz $y = e^{\\lambda t}$ ist ein Übersetzer, der schwierige Differenzialrechnung sofort in Schul-Quadratgleichungen (Mitternachtsformel!) verwandelt.',
              takeaway: 'Ansatz $y = e^{\\lambda t}$ macht aus $y\'\' + \\gamma y\' + \\omega_0^2 y = 0$ sofort $\\lambda^2 + \\gamma\\lambda + \\omega_0^2 = 0$.',
              figure: 0,
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Ein Federpendel mit $m = 2\\,\\text{kg}$ und Federkonstante $k = 18\\,\\text{N/m}$ schwingt ungedämpft ($2y\'\' + 18y = 0$). Wie groß ist seine Eigenkreisfrequenz $\\omega_0 = \\sqrt{k/m}$?',
                options: ['$\\omega_0 = 3\\,\\text{rad/s}$', '$\\omega_0 = 9\\,\\text{rad/s}$', '$\\omega_0 = 6\\,\\text{rad/s}$'],
                correct: 0,
                why: '$y\'\' + 9y = 0 \\implies \\omega_0^2 = 9 \\implies \\omega_0 = \\sqrt{18/2} = 3\\,\\text{rad/s}$.',
              },
            },
            {
              title: 'Die drei Dämpfungsfälle aus der Diskriminante Δ = γ² − 4ω₀²',
              text: 'Die Mitternachtsformel für $\\lambda^2 + \\gamma\\lambda + \\omega_0^2 = 0$ liefert $\\lambda_{1,2} = \\frac{-\\gamma \\pm \\sqrt{\\gamma^2 - 4\\omega_0^2}}{2}$. Allein das Vorzeichen der **Diskriminante $\\Delta = \\gamma^2 - 4\\omega_0^2$** entscheidet über die gesamte Physik des Systems: (1) **$\\Delta < 0$ ($0 < \\gamma < 2\\omega_0$, Schwingfall)**: konjugiert komplexe Wurzeln $\\lambda = -\\delta \\pm i\\omega_d$ (mit $\\delta = \\gamma/2$) $\\implies$ gedämpfte Schwingung $y(t) = e^{-\\delta t}(A\\cos(\\omega_d t) + B\\sin(\\omega_d t))$ — die Amplitude schrumpft unter der Einhüllenden $e^{-\\delta t}$. (2) **$\\Delta = 0$ ($\\gamma = 2\\omega_0$, Aperiodischer Grenzfall)**: doppelte reelle Wurzel $\\lambda = -\\omega_0 \\implies y(t) = (c_1 + c_2 t)e^{-\\omega_0 t}$. (3) **$\\Delta > 0$ ($\\gamma > 2\\omega_0$, Kriechfall)**: zwei verschiedene negative reelle Wurzeln $\\lambda_1, \\lambda_2 < 0 \\implies y(t) = c_1 e^{\\lambda_1 t} + c_2 e^{\\lambda_2 t}$ (zähes Abklingen ohne Oszillation).',
              analogy: 'Drei Arten, ein Pendel in Flüssigkeit anzustoßen: in Luft schwingt es lange nach (Schwingfall), in Motoröl kehrt es perfekt gedämpft zurück (Grenzfall), in kaltem Honig schleicht es zäh zurück (Kriechfall).',
              takeaway: '$\\Delta < 0$ = Schwingfall · $\\Delta = 0$ = aperiodischer Grenzfall · $\\Delta > 0$ = Kriechfall.',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Die DGL lautet $y\'\' + 6y\' + 9y = 0$. Welcher Dämpfungsfall liegt vor?',
                options: [
                  'Aperiodischer Grenzfall ($\\Delta = 6^2 - 4\\cdot 9 = 0$, doppelte Wurzel $\\lambda = -3$)',
                  'Schwingfall ($\\Delta < 0$)',
                  'Kriechfall ($\\Delta > 0$)',
                ],
                correct: 0,
                why: '$\\lambda^2 + 6\\lambda + 9 = (\\lambda + 3)^2 = 0$ hat die doppelte Wurzel $\\lambda = -3$ → aperiodischer Grenzfall mit Lösung $(c_1 + c_2 t)e^{-3t}$!',
              },
            },
            {
              title: 'Gesamt-Synthese: Warum Analysis, Lineare Algebra & DGL EINE Theorie sind',
              text: 'Zum krönenden Abschluss siehst du jetzt das große Ganze aller 6 Stufen: Die Lösungsmenge jeder homogenen linearen DGL 2. Ordnung ist ein **2-dimensionaler Vektorraum** (**Superpositionsprinzip**: jede Linearkombination $c_1 y_1 + c_2 y_2$ zweier linear unabhängiger Basislösungen löst die DGL!). Und noch tiefer: Schreibt man $y\'\' + \\gamma y\' + \\omega_0^2 y = 0$ als 2D-System erster Ordnung für $\\vec{u} = \\begin{pmatrix}y\\\\y\'\\end{pmatrix}$, entsteht $\\vec{u}\' = A\\vec{u}$ mit $A = \\begin{pmatrix}0 & 1\\\\-\\omega_0^2 & -\\gamma\\end{pmatrix}$ — und das charakteristische Polynom $\\det(A - \\lambda I) = \\lambda^2 + \\gamma\\lambda + \\omega_0^2 = 0$ ist **exakt die Eigenwertgleichung aus Stufe 5**! Ableitungen sind lineare Operatoren, $e^{\\lambda t}$ sind ihre Eigenfunktionen, der Gradient verknüpft Analysis mit Vektorgeometrie, und die Hesse-Matrix nutzt Determinanten und Eigenwerte für die mehrdimensionale Optimierung!',
              analogy: 'Analysis, Vektorgeometrie, Matrizen und Differenzialgleichungen sind keine vier getrennten Inseln — sie sind vier Seiten desselben Diamanten!',
              takeaway: 'Die charakteristischen Wurzeln einer linearen DGL sind exakt die **Eigenwerte** ihrer Systemmatrix — Analysis und Lineare Algebra verschmelzen zu einer Einheit.',
              check: {
                type: 'tf',
                statement: 'Die Lösungen einer homogenen linearen DGL 2. Ordnung bilden einen 2-dimensionalen Vektorraum (Superpositionsprinzip: $c_1 y_1 + c_2 y_2$ ist stets wieder eine Lösung).',
                answer: true,
                why: 'Genau! Deswegen brauchen wir für eine eindeutige Lösung genau **zwei** Anfangsbedingungen: Startort $y(0)$ und Startgeschwindigkeit $y\'(0)$!',
              },
            },
          ],
          figures: [
            {
              caption: 'Ungedämpfte Schwingung cos(2t) im Vergleich zur gedämpften Schwingung e^(−0.25t)·cos(2t).',
              diagram: {
                type: 'plot',
                title: 'Ungedämpfte vs. gedämpfte Schwingung',
                x: { label: 'Zeit t', min: 0, max: 10 },
                y: { label: 'Auslenkung y(t)', min: -1.2, max: 1.2 },
                functions: [
                  { label: 'Ungedämpft: cos(2t)', expr: 'cos(2*x)' },
                  { label: 'Gedämpft: e^(-0.25t)·cos(2t)', expr: 'exp(-0.25*x)*cos(2*x)' },
                ],
                points: [{ x: 0, label: 'Startauslenkung y(0)=1' }],
              },
            },
            {
              caption: 'Entscheidungsbaum für alle drei Dämpfungsfälle einer linearen DGL 2. Ordnung.',
              diagram: dampingDecisionDiagram,
            },
          ],
          example: {
            problem: 'Löse das Anfangswertproblem $y\'\' + 5y\' + 6y = 0$ mit $y(0) = 4$ und $y\'(0) = -9$ und benenne den Dämpfungsfall.',
            steps: [
              'Charakteristische Gleichung aus $y = e^{\\lambda t}$: $\\lambda^2 + 5\\lambda + 6 = (\\lambda + 2)(\\lambda + 3) = 0$.',
              'Wurzeln & Fall: $\\lambda_1 = -2$, $\\lambda_2 = -3$ (reell und verschieden, $\\Delta = 25 - 24 = 1 > 0$) $\\implies$ **Kriechfall**.',
              'Allgemeine Lösung (Superposition): $y(t) = c_1 e^{-2t} + c_2 e^{-3t}$, Ableitung $y\'(t) = -2c_1 e^{-2t} - 3c_2 e^{-3t}$.',
              'LGS aus Anfangswerten ($t = 0$): $c_1 + c_2 = 4$ und $-2c_1 - 3c_2 = -9$. Aus $2\\cdot(1)+(2)$ folgt $-c_2 = -1 \\implies c_2 = 1$, $c_1 = 3$.',
            ],
            answer: '$y(t) = 3\\,e^{-2t} + e^{-3t}$ (Kriechfall).',
            checkpoint: {
              afterStep: 3,
              question: 'Warum braucht man bei einer DGL 2. Ordnung ein $2\\times 2$-LGS aus $y(0)$ UND $y\'(0)$?',
              options: [
                'Weil der Lösungsraum 2-dimensional ist (2 freie Konstanten $c_1, c_2$) — physikalisch braucht eine Bewegung Startort UND Startgeschwindigkeit',
                'Weil jede DGL genau zwei Variablen $x$ und $y$ hat',
                'Weil $e^{-2t}$ zwei Nullstellen besitzt',
              ],
              correct: 0,
              explain: 'Die Ordnung einer linearen DGL entspricht exakt der Dimension ihres Lösungsvektorraums und der Anzahl nötiger Anfangsbedingungen!',
            },
            whatIf: {
              question: 'Was würde passieren, wenn eine Wurzel positiv wäre (z. B. $\\lambda_1 = +2$)?',
              answer: 'Dann wüchse $e^{+2t} \\to \\infty$ explosionsartig an — das System wäre **instabil** (Aufschaukeln)! Für Stabilität müssen die Realteile aller Wurzeln negativ sein.',
            },
          },
          labs: [
            {
              type: 'function',
              expr: 'exp(-a * x) * cos(b * x)',
              params: { a: 0.3, b: 3 },
              min: 0,
              max: 12,
              ask: 'Gedämpfte Schwingung: Setze Dämpfung a = 0 (ungedämpft), dann a = 0,2 und a = 0,8 — beobachte, wie rasch die Einhüllende e^(−a·t) die Schwingung zähmt!',
            },
            {
              type: 'physics',
              tab: 'waves',
              ask: 'Erkunde im Wellen-Labor harmonische Schwingungen, Frequenz, Periodendauer und Überlagerung (Superposition)!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Eine Masse $m = 4\\,\\text{kg}$ hängt an einer Feder mit $k = 64\\,\\text{N/m}$ ($4y\'\' + 64y = 0$). Berechne die Eigenkreisfrequenz $\\omega_0 = \\sqrt{k/m}$ (in $\\text{rad/s}$).',
              answer: { type: 'number', value: '4', tolerance: 0.01 },
              hints: ['Teile $k$ durch $m$ und ziehe die Wurzel.'],
              steps: ['$\\omega_0 = \\sqrt{64 / 4} = \\sqrt{16} = 4\\,\\text{rad/s}$.'],
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Ordne jede DGL 2. Ordnung anhand ihrer Diskriminante $\\Delta = \\gamma^2 - 4\\omega_0^2$ dem richtigen Schwingungstyp zu.',
              groups: ['Ungedämpfte Schwingung', 'Schwingfall (gedämpft)', 'Aperiodischer Grenzfall', 'Kriechfall'],
              items: [
                { text: '$y\'\' + 16y = 0$', group: 0 },
                { text: '$y\'\' + 2y\' + 5y = 0$ ($\\Delta = -16$)', group: 1 },
                { text: '$y\'\' + 8y\' + 16y = 0$ ($\\Delta = 0$)', group: 2 },
                { text: '$y\'\' + 10y\' + 9y = 0$ ($\\Delta = 64$)', group: 3 },
                { text: '$y\'\' + 4y\' + 4y = 0$ ($\\Delta = 0$)', group: 2 },
              ],
              hints: ['$\\gamma = 0$: ungedämpft; $\\Delta < 0$: Schwingfall; $\\Delta = 0$: Grenzfall; $\\Delta > 0$: Kriechfall.'],
              explain: 'Die Diskriminante $\\Delta = \\gamma^2 - 4\\omega_0^2$ klassifiziert das gesamte Langzeitverhalten in einem einzigen Schritt.',
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Stoßdämpfer-Abstimmung! Ein Fahrwerk hat Eigenfrequenz $\\omega_0 = 3$ ($y\'\' + g\\,y\' + 9y = 0$). Stelle die Dämpfung $g$ genau auf den **aperiodischen Grenzfall** ein ($\\Delta = g^2 - 4\\cdot 9 = 0$)!',
              expr: 'g^2 - 4*3^2',
              vars: [{ name: 'g', label: 'Dämpfung γ', min: 0, max: 12, step: 0.5, init: 2 }],
              result: { label: 'Diskriminante Δ', unit: '' },
              plot: { xVar: 'g', min: 0, max: 12 },
              goal: { kind: 'target', value: 0, tolerance: 0.1, claim: 'Triff exakt Δ = 0 (kritische Dämpfung)!' },
              predictFirst: {
                q: 'Für $\\omega_0 = 3$ lautet die Grenzfall-Bedingung $\\gamma = 2\\omega_0$. Welcher Wert von $\\gamma$ trifft $\\Delta = 0$?',
                options: ['γ = 6', 'γ = 3', 'γ = 9'],
                correct: 0,
              },
              hints: ['Löse $g^2 - 36 = 0$ für $g > 0$.'],
              explain: 'Bei $\\gamma = 6$ gilt $\\Delta = 36 - 36 = 0$: Der Stoßdämpfer beruhigt das Rad so schnell wie physikalisch möglich ohne Nachwippen!',
            },
            makeLabelTask(
              'Beschrifte die fehlenden Knoten im Entscheidungsbaum der drei Dämpfungsfälle.',
              dampingDecisionDiagram,
              [1, 3, 4],
              ['Δ < 0 erzeugt komplexe Wurzeln (Schwingen), Δ = 0 den Grenzfall, Δ > 0 reelle Wurzeln (Kriechen).'],
              'Jeder Zweig entspricht direkt der Art der Nullstellen der charakteristischen Gleichung λ² + γλ + ω₀² = 0.',
            ),
            {
              type: 'connect',
              level: 3,
              prompt: 'Finale Gesamt-Synthese: Verbinde jedes Konzept aus Analysis, Linearer Algebra & DGL mit seinem exakten Partner!',
              nodes: [
                { id: 's1', label: 'Eigenwerte det(A − λI) = 0', role: 'Brücke' },
                { id: 's2', label: 'Gradient ∇f', role: 'Brücke' },
                { id: 's3', label: 'Hesse-Determinante D < 0', role: 'Brücke' },
                { id: 's4', label: 'Kreuzprodukt u × v', role: 'Brücke' },
                { id: 's5', label: 'Trennung der Variablen', role: 'Brücke' },
                { id: 't1', label: 'Charakt. Wurzeln linearer DGL', role: 'Anwendung' },
                { id: 't2', label: 'Steilster Anstieg & ⊥ Höhenlinie', role: 'Anwendung' },
                { id: 't3', label: 'Sattelpunkt in 2D-Optimierung', role: 'Anwendung' },
                { id: 't4', label: 'Normalenvektor einer Ebene im R³', role: 'Anwendung' },
                { id: 't5', label: 'Separable DGL 1. Ordnung', role: 'Anwendung' },
              ],
              edgeKinds: [{ id: 'link', label: 'verknüpft mit' }],
              expected: [
                { from: 's1', to: 't1', kind: 'link' },
                { from: 's2', to: 't2', kind: 'link' },
                { from: 's3', to: 't3', kind: 'link' },
                { from: 's4', to: 't4', kind: 'link' },
                { from: 's5', to: 't5', kind: 'link' },
              ],
              hints: ['Denk an die Querverbindungen zwischen Stufe 4, Stufe 5 und Stufe 6!'],
              explain: 'Glückwunsch! Du verbindest Geometrie im R³, Lineare Algebra, mehrdimensionale Analysis und Differenzialgleichungen zu einem einzigen Werkzeugkasten.',
            },
          ],
        }),
      },
    ],
    test: makeSet('smat-st6-test', now, {
      kind: 'math',
      topic: 'Stufentest 6: Mehrdimensionale Analysis & Differenzialgleichungen',
      intro: 'Abschlussprüfung zu Gradient, Hesse-Matrix, Lagrange, Wachstums-DGL und gedämpften Schwingungen.',
      tasks: [
        {
          type: 'calc',
          level: 1,
          problem: 'Gegeben ist $f(x, y) = 2x^3 y + 4y^2$. Berechne $f_y(1, 3)$.',
          answer: { type: 'number', value: '26', tolerance: 0 },
          hints: ['$f_y(x, y) = 2x^3 + 8y$. Setze $x = 1, y = 3$ ein.'],
          steps: ['$f_y(1, 3) = 2(1)^3 + 8(3) = 2 + 24 = 26$.'],
        },
        {
          type: 'classify',
          level: 2,
          prompt: 'Ordne jede Beschreibung dem passenden mathematischen Werkzeug aus Stufe 6 zu.',
          groups: ['Hesse-Matrix', 'Lagrange-Multiplikator', 'Trennung d. Var.', 'Charakt. Gleichung (DGL II)'],
          items: [
            { text: 'Stationären Punkt auf Minimum, Maximum oder Sattelpunkt prüfen', group: 0 },
            { text: 'Funktion $f(x, y)$ unter Nebenbedingung $g(x, y) = 0$ optimieren', group: 1 },
            { text: 'Separable DGL 1. Ordnung $y\' = x \\cdot y^2$ lösen', group: 2 },
            { text: 'Dämpfungsfall von $y\'\' + 4y\' + 13y = 0$ bestimmen', group: 3 },
          ],
          hints: ['2. Ableitungen → Hesse; Nebenbedingung → Lagrange; DGL 1. Ord. → Trennung; DGL 2. Ord. → charakt. Gleichung.'],
        },
        {
          type: 'tune',
          level: 2,
          prompt: 'Finde den stationären Punkt des 1D-Querschnitts $f(x) = x^2 - 8x + 20$ — senke $f(x)$ unter **4,2** (Minimum liegt bei $4$)!',
          expr: 'x^2 - 8*x + 20',
          vars: [{ name: 'x', label: 'Variable x', min: 0, max: 8, step: 0.5, init: 1 }],
          result: { label: 'f(x)', unit: '' },
          plot: { xVar: 'x', min: 0, max: 8 },
          goal: { kind: 'below', value: 4.2, claim: 'Triff das Minimum bei f(4) = 4!' },
          hints: ['$f\'(x) = 2x - 8 = 0 \\implies x = 4$.'],
          explain: 'Bei $x = 4$ ist $f(4) = 16 - 32 + 20 = 4$ das globale Minimum.',
        },
        {
          type: 'spotError',
          level: 2,
          prompt: 'Finde den Fehler in der Lösung des gedämpften Schwingungssystems $y\'\' + 2y\' + 10y = 0$.',
          steps: [
            'Schritt 1: Charakteristische Gleichung aufstellen: $\\lambda^2 + 2\\lambda + 10 = 0$.',
            'Schritt 2: Diskriminante berechnen: $\\Delta = 2^2 - 4\\cdot 10 = 4 - 40 = -36 < 0$.',
            'Schritt 3: Da $\\Delta < 0$ ist, liegt der Kriechfall vor und die Funktion schwingt niemals um null.',
          ],
          errorIndex: 2,
          fixes: [
            'Negative Diskriminante $\\Delta < 0$ bedeutet konjugiert komplexe Wurzeln ($\\lambda = -1 \\pm 3i$) und damit den **Schwingfall** (gedämpfte Oszillation), NICHT den Kriechfall!',
            'Die Diskriminante beträgt $+36$.',
            'Die charakteristische Gleichung hat gar keinen linearen Term.',
          ],
          correctFix: 0,
          hints: ['Was bedeuten komplexe Wurzeln $\\lambda = -\\delta \\pm i\\omega_d$ über die Eulersche Formel?'],
        },
        {
          type: 'multi',
          level: 3,
          prompt: 'Welche Aussagen aus Stufe 6 sind korrekt? (Wähle alle richtigen)',
          options: [
            'Der Gradient $\\nabla f$ steht stets senkrecht auf den Höhenlinien von $f$.',
            'Bei der logistischen DGL $y\' = r y(1 - y/K)$ ist das Wachstum bei $y = K/2$ maximal.',
            'Im aperiodischen Grenzfall gilt $\\gamma = 2\\omega_0$ ($\\Delta = 0$).',
            'Wenn $f_{xx} > 0$ und $f_{yy} > 0$ gelten, kann niemals ein Sattelpunkt vorliegen.',
          ],
          correct: [0, 1, 2],
          hints: ['Denk bei Aussage 4 an die Mischableitung $f_{xy}$ in $D = f_{xx}f_{yy} - f_{xy}^2$!'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 6: Energie-Landschaft & gedämpftes Feder-Masse-System',
      brief: 'Kombiniere mehrdimensionale Analysis und Differenzialgleichungen in einer geschlossenen Modellierungsstudie: (A) Analysiere das 2D-Potential $V(x, y) = x^2 - 2x + 2y^2 - 8y + 12$ vollständig (Gradient, Minimum, Hesse-Matrix, Tangentialebene am Startpunkt $(0, 0)$). (B) Löse für einen mechanischen Dämpfer die DGL $y\'\' + 4y\' + 4y = 0$ mit $y(0) = 2$ und $y\'(0) = 0$.',
      steps: [
        'Berechne den Gradienten $\\nabla V(x, y)$, bestimme den stationären Punkt (Gleichgewichtslage) und beweise mit der Hesse-Matrix $H_V$, dass es sich um ein striktes Minimum handelt.',
        'Stelle die Tangentialebene an $V(x, y)$ im Startpunkt $(0, 0)$ auf und gib die Richtung des steilsten Abstiegs ($-\\nabla V(0, 0)$) an.',
        'Stelle die charakteristische Gleichung von $y\'\' + 4y\' + 4y = 0$ auf, bestimme Diskriminante und Dämpfungsfall sowie die allgemeine Lösung.',
        'Bestimme mit $y(0) = 2$ und $y\'(0) = 0$ die eindeutige Lösung $y(t)$ und prüfe sie durch direktes Einsetzen in die DGL.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekter Gradient ∇V = (2x − 2, 4y − 8)^T, Minimum bei (1|2) mit V(1,2) = 3 und Hesse-Nachweis (D = 8 > 0, V_xx = 2 > 0)', points: 3 },
        { criterion: 'Korrekte Tangentialebene in (0,0): z = 12 − 2x − 8y und steilster Abstieg −∇V(0,0) = (2, 8)^T', points: 2 },
        { criterion: 'Erkennen des aperiodischen Grenzfalls (Δ = 0, λ = −2) und korrekter Ansatz y(t) = (c₁ + c₂t)e^(−2t)', points: 3 },
        { criterion: 'Korrekte Lösung y(t) = (2 + 4t)e^(−2t) samt Ableitungs- und Einsetzprobe', points: 2 },
      ],
      solution: `**Teil A — 2D-Potential $V(x, y) = x^2 - 2x + 2y^2 - 8y + 12$:**
1. **Gradient & stationärer Punkt:**
   - $V_x = 2x - 2 = 0 \\implies x = 1$; $V_y = 4y - 8 = 0 \\implies y = 2$.
   - Einziger stationärer Punkt: $P(1\\mid 2)$ mit $V(1, 2) = 1 - 2 + 8 - 16 + 12 = 3$.
   - Hesse-Matrix: $H_V = \\begin{pmatrix}2 & 0\\\\0 & 4\\end{pmatrix}$, $D = 2\\cdot 4 - 0^2 = 8 > 0$ und $V_{xx} = 2 > 0 \\implies$ **striktes lokales (und globales) Minimum**.
2. **Tangentialebene & steilster Abstieg in $(0, 0)$:**
   - $V(0, 0) = 12$, $\\nabla V(0, 0) = (-2, -8)^T$.
   - Tangentialebene: $z = 12 - 2x - 8y$.
   - Steilster Abstieg: $-\\nabla V(0, 0) = (2, 8)^T$ (zeigt grob Richtung Minimum $(1, 2)$!).

**Teil B — Gedämpfter Oszillator $y\'\' + 4y\' + 4y = 0$, $y(0) = 2$, $y\'(0) = 0$:**
3. **Charakteristische Gleichung & Fall:**
   - $\\lambda^2 + 4\\lambda + 4 = (\\lambda + 2)^2 = 0 \\implies \\Delta = 16 - 16 = 0$, doppelte Wurzel $\\lambda = -2$.
   - Es liegt der **aperiodische Grenzfall** vor; allgemeine Lösung: $y(t) = (c_1 + c_2 t)\\,e^{-2t}$.
4. **Anfangswertproblem & Probe:**
   - $y(0) = c_1 = 2$.
   - Ableitung (Produktregel): $y\'(t) = c_2 e^{-2t} - 2(c_1 + c_2 t)e^{-2t} = (c_2 - 2c_1 - 2c_2 t)e^{-2t}$.
   - $y\'(0) = c_2 - 2(2) = 0 \\implies c_2 = 4$.
   - **Eindeutige Lösung:** $y(t) = (2 + 4t)\\,e^{-2t}$.
   - **Probe:** $y\'(t) = -8t\\,e^{-2t}$, $y\'\'(t) = (-8 + 16t)\\,e^{-2t} \\implies y\'\' + 4y\' + 4y = (-8 + 16t - 32t + 8 + 16t)\\,e^{-2t} = 0$ ✓!`,
    },
  };

  return [s4, s5, s6];
}
