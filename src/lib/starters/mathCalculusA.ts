/**
 * Flagship Offline Course: „Höhere Mathematik: Analysis & Lineare Algebra“ (`starter-math-calculus`, domain `'math'`).
 * PART 1 (Stages 1–3 · 12 Deep Lessons · 3 Cheatsheets · 3 Handcrafted 5-Task Stage Tests · 3 Stage Projects).
 * Pure & Node-safe.
 */

import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildMathCalculusStagesA(now = Date.now()): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask)
     ============================================================================ */

  const gapDecisionDiagram: Diagram = {
    type: 'decision',
    title: 'Definitionslücke x₀ klassifizieren',
    question: 'Zähler bei x₀ ebenfalls 0?',
    yes: {
      question: 'Faktor (x − x₀) vollständig kürzbar?',
      yes: 'Hebbare Lücke (Loch)',
      no: 'Polstelle (Senkrechte Asymptote)',
    },
    no: 'Polstelle (Zahl / 0 → ±∞)',
  };

  const optWorkflowDiagram: Diagram = {
    type: 'flow',
    title: '5-Schritte-Fahrplan für Extremwertprobleme',
    steps: [
      '1. Zielfunktion aufstellen',
      '2. Nebenbedingung umformen',
      '3. Einsetzen (nur 1 Variable)',
      '4. f\'(x) = 0 & f\'\'(x) prüfen',
      '5. Randwerte des Intervalls testen',
    ],
  };

  /* ============================================================================
     STUFE 1: FUNKTIONEN, FOLGEN & GRENZWERTE
     ============================================================================ */

  const s1: Stage = {
    id: 'smat-st1',
    name: 'Stufe 1: Funktionen, Folgen & Grenzwerte',
    goal: 'Funktionsfamilien und Transformationen sicher beherrschen, Folgen, Reihen und die Eulersche Zahl e verstehen, Grenzwerte und Stetigkeit präzise prüfen sowie den Weg von der Sekante zur Tangente durchdringen.',
    sheet: `# Höhere Mathematik Stufe 1 – Spickzettel

- **Funktions-Transformationen von $f(x)$:**
  - $g(x) = a \\cdot f(b(x - d)) + c$
  - **$d$ (innen, Minus!):** Verschiebung um $d$ nach **rechts** ($f(x - 2)$ schiebt nach rechts, $f(x + 2)$ nach links!).
  - **$c$ (außen):** Verschiebung um $c$ nach **oben/unten**.
  - **$a$ (außen):** Vertikale Streckung ($|a| > 1$), Stauchung ($0 < |a| < 1$) oder Spiegelung an der $x$-Achse ($a < 0$).
  - **$b$ (innen):** Horizontale Stauchung um Faktor $1/|b|$ (z. B. $\\sin(2x)$ schwingt doppelt so schnell).
- **Wichtige Funktionsfamilien:**
  - **Polynome:** $p(x) = a_n x^n + \\dots + a_0$ — ganzrationale Funktionen, für große $|x|$ dominiert der höchste Grad $a_n x^n$.
  - **Exponential & Logarithmus:** $e^x$ und $\\ln(x)$ sind Umkehrfunktionen: $\\ln(e^x) = x$ und $e^{\\ln(x)} = x$ (für $x > 0$).
  - **Trigonometrie:** $\\sin(x)$ (punktsymmetrisch, $\\sin(0)=0$), $\\cos(x)$ (achsensymmetrisch, $\\cos(0)=1$), Periode $2\\pi$.
- **Folgen, Reihen & Eulersche Zahl $e$:**
  - **Arithmetische Folge:** konstanter Zuwachs $d$: $a_n = a_0 + n\\cdot d$, Summe $\\sum_{k=1}^n k = \\frac{n(n+1)}{2}$.
  - **Geometrische Folge & Reihe:** konstanter Faktor $q$: $a_n = a_0 \\cdot q^n$. Für $|q| < 1$ konvergiert die unendliche Reihe:
    $$\\sum_{k=0}^{\\infty} a_0 \\cdot q^k = \\frac{a_0}{1 - q}$$
  - **Nullfolgen-Kriterium:** Wenn $\\sum a_k$ konvergiert, muss $a_k \\to 0$ gelten — aber Achtung: die **harmonische Reihe** $\\sum \\frac{1}{n}$ divergiert trotzdem!
  - **Eulersche Zahl:** $e = \\lim_{n \\to \\infty} \\left(1 + \\frac{1}{n}\\right)^n \\approx 2{,}71828$.
- **Grenzwerte & Stetigkeit:**
  - Eine Funktion $f$ ist **stetig** bei $x_0$, wenn $\\lim_{x \\to x_0^-} f(x) = \\lim_{x \\to x_0^+} f(x) = f(x_0)$.
  - **Hebbare Lücke:** Typ $\\frac{0}{0}$, Linearfaktor $(x - x_0)$ lässt sich kürzen.
  - **Polstelle (senkrechte Asymptote):** Nenner $0$, Zähler $\\neq 0$ → Funktionswerte schießen gegen $+\\infty$ oder $-\\infty$.
  - **Waagerechte Asymptote ($x \\to \\pm\\infty$):** Bei gebrochen-rationalen Funktionen zählt das Verhältnis der höchsten $x$-Potenzen.
- **Sekante, Tangente & Differenzenquotient:**
  - **Mittlere Änderungsrate (Sekante):** $\\frac{\\Delta y}{\\Delta x} = \\frac{f(x_0 + h) - f(x_0)}{h}$
  - **Momentane Änderungsrate (Tangente / Ableitung):** $f'(x_0) = \\lim_{h \\to 0} \\frac{f(x_0 + h) - f(x_0)}{h}$
  - **Differenzierbarkeit $\\Rightarrow$ Stetigkeit** (aber Knicke wie $|x|$ bei $x = 0$ sind stetig, jedoch nicht differenzierbar!).`,
    lessons: [
      /* ---------- Lektion 1 ---------- */
      {
        id: 'smat-l1',
        title: 'Funktionen & Transformationen',
        goal: 'Polynome, Exponential-, Logarithmus- und trigonometrische Funktionen sicher unterscheiden sowie Verschiebungen, Streckungen und Spiegelungen direkt aus dem Term ablesen.',
        set: makeSet('smat-l1-set', now, {
          kind: 'math',
          topic: 'Funktionsfamilien & Transformationen',
          intro: 'Bevor wir ableiten oder integrieren, lernen wir die Sprache der Analysis: Wie man an einer Formel sofort die Kurvenform erkennt — und Kurven präzise verschiebt, streckt und spiegelt.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Flugbahn-Kalibrierung im Windkanal',
            role: 'Simulations-Ingenieur:in',
            setting: 'Für einen neuen Drohnen-Autopiloten musst du aus Sensordaten die passende Kurvenform wählen und ihre Parameter so verschieben und strecken, dass die Drohne exakt durch jeden Wegpunkt fliegt.',
            goal: 'Die vier großen Funktionsfamilien charakterisieren und jeden Transformationsparameter in $a\\cdot f(b(x - d)) + c$ fehlerfrei steuern.',
          },
          glossary: [
            { term: 'Funktion f(x)', def: 'Eindeutige Zuordnung: Jede Eingabe x aus dem Definitionsbereich erhält genau einen Ausgabewert y = f(x).' },
            { term: 'Polynom', def: 'Ganzrationale Funktion aus Potenzen mit natürlichen Exponenten, z. B. $p(x) = 2x^3 - 5x + 1$. Der höchste Exponent heißt Grad.' },
            { term: 'Umkehrfunktion', def: 'Macht die Wirkung von f rückgängig: Aus $y = e^x$ wird $x = \\ln(y)$. Graphisch eine Spiegelung an der Winkelhalbierenden $y = x$.' },
            { term: 'Parameter a, b, c, d', def: 'Stellschrauben in $a\\cdot f(b(x - d)) + c$: $a$ streckt vertikal, $b$ staucht horizontal, $d$ verschiebt waagerecht, $c$ verschiebt senkrecht.' },
          ],
          hook: {
            title: 'Erst tippen: Wohin wandert die Parabel bei $(x - 3)^2$?',
            text: 'Wir starten mit der Normalparabel $f(x) = x^2$, deren tiefster Punkt (Scheitel) im Ursprung $(0\\mid 0)$ liegt. Jetzt ersetzen wir $x$ durch $(x - 3)$ und erhalten $g(x) = (x - 3)^2$. Wohin bewegt sich der Scheitelpunkt?',
            analogy: 'Wenn deine Uhr 3 Stunden nachgeht, musst du erst bis 15 Uhr warten, bis sie 12 Uhr anzeigt — das Ereignis passiert später (weiter rechts auf der Zeitachse).',
            check: {
              type: 'choice',
              q: 'Wo liegt der neue Scheitelpunkt von $g(x) = (x - 3)^2$?',
              options: ['Bei $(-3 \\mid 0)$ — nach links verschoben', 'Bei $(+3 \\mid 0)$ — nach rechts verschoben', 'Bei $(0 \\mid -3)$ — nach unten verschoben'],
              correct: 1,
              why: 'Der Ausdruck $(x - 3)^2$ wird erst für $x = +3$ gleich null! Deshalb liegt der Scheitel bei $(3\\mid 0)$, also 3 Einheiten nach rechts.',
            },
          },
          bites: [
            {
              title: 'Vier Funktionsfamilien — vier Grundcharaktere der Natur',
              text: 'Fast alle Modelle in Physik, Technik und Wirtschaft stammen aus **vier Basis-Familien**: (1) **Polynome** ($x^2, x^3, \\dots$) beschreiben sanfte Bögen, Wurfparabeln und Kostenkurven; ihr höchster Exponent (der *Grad*) bestimmt das Verhalten für sehr große $|x|$. (2) **Exponentialfunktionen** ($a \\cdot e^{kx}$, mit $e \\approx 2{,}718$) modellieren Wachstum und Zerfall, bei dem der Zuwachs proportional zum aktuellen Bestand ist. (3) **Logarithmen** ($\\ln(x)$, nur für $x > 0$ definiert!) sind die exakte **Umkehrung** der Exponentialfunktion und wachsen extrem langsam — ideal für Dezibel, pH-Wert oder Erdbebenstärken. (4) **Trigonometrische Funktionen** ($\\sin(x), \\cos(x)$) wiederholen sich periodisch alle $2\\pi$ und beschreiben Wellen, Wechselstrom und Kreisbewegungen.',
              analogy: 'Polynome sind das universelle Baukasten-Werkzeug, $e^x$ ist der Schneeball-Effekt, $\\ln(x)$ die Lupe für riesige Größenordnungen und $\\sin/\\cos$ das schwingende Pendel.',
              takeaway: 'Jede Funktionsfamilie hat einen unverwechselbaren Fingerabdruck: Polynome dominieren über ihren höchsten Grad, $e^x$ wächst schneller als jedes Polynom, $\\ln(x)$ invertiert $e^x$, und $\\sin/\\cos$ schwingen periodisch.',
              pitfall: '$\\ln(x)$ ist im Reellen **nur für strikt positive Zahlen $x > 0$** definiert — $\\ln(0)$ und $\\ln(-2)$ existieren nicht!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Funktion wächst für sehr große $x \\to \\infty$ am schnellsten?',
                options: ['$f(x) = x^{100}$', '$g(x) = e^{0{,}1 x}$', '$h(x) = 1000 \\cdot \\ln(x)$'],
                correct: 1,
                why: 'Jede Exponentialfunktion $e^{kx}$ mit $k > 0$ überholt langfristig jedes noch so hohe Polynom $x^n$!',
              },
            },
            {
              title: 'Außen vs. Innen: Verschieben ohne Vorzeichen-Falle',
              text: 'Stell dir eine Funktion $f(x)$ wie eine Maschine vor: Du fütterst sie mit einem Input $x$ (innen) und bekommst einen Output $y$ (außen). Veränderst du den Output **außen**, reagiert der Graph **direkt**: $f(x) + c$ hebt die ganze Kurve um $c$ nach oben (bei $c < 0$ nach unten). Veränderst du dagegen den Input **innen**, reagiert der Graph scheinbar **umgekehrt**: In $f(x - d)$ musst du $x$ um $d$ *größer* wählen, damit die Maschine wieder denselben Input sieht — der Graph verschiebt sich also um $d$ nach **rechts**! Bei $f(x + 2) = f(x - (-2))$ wandert er folglich um $2$ nach **links**.',
              analogy: 'Außen (+c) verschiebt das Ergebnis direkt auf der Höhenskala; innen (x − d) verstellt die Startuhr, sodass alles um d später (rechts) eintritt.',
              takeaway: 'Außen wirkt intuitiv ($+c$ = nach oben), innen wirkt entgegengesetzt ($x - d$ = um $d$ nach rechts).',
              contrast: {
                myth: 'In $g(x) = (x - 4)^2$ steht ein Minus, also rutscht die Parabel 4 Schritte nach links ins Negative.',
                reality: 'Setze $x = 4$ ein: $g(4) = (4 - 4)^2 = 0$. Der tiefste Punkt liegt bei $+4$, also **4 Schritte nach rechts**!',
                why: 'Die Kontrollprobe „Welches $x$ macht die Klammer zu $0$?“ verhindert jeden Vorzeichenfehler sofort.',
              },
              figure: 0,
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Der Graph von $g(x) = e^{x + 2} - 3$ entsteht aus $f(x) = e^x$ durch Verschiebung um 2 nach links und 3 nach unten.',
                answer: true,
                why: 'Richtig! Innen $+2$ bedeutet $-(-2)$, also 2 nach links; außen $-3$ zieht alle $y$-Werte um 3 nach unten.',
              },
            },
            {
              title: 'Strecken, Stauchen & Spiegeln: Die Rolle von a und b',
              text: 'Die vollständige Transformationsformel lautet $g(x) = a \\cdot f(b(x - d)) + c$. Der äußere Faktor **$a$** multipliziert jeden $y$-Wert: Für $|a| > 1$ wird die Kurve senkrecht **gestreckt** (steiler), für $0 < |a| < 1$ **gestaucht** (flacher), und bei **$a < 0$** zusätzlich an der **$x$-Achse gespiegelt**. Der innere Faktor **$b$** beschleunigt die Eingabe $x$: In $\\sin(2x)$ durchläuft die Welle alle Werte doppelt so schnell — die Kurve wird waagerecht mit dem Faktor $\\frac{1}{2}$ **gestaucht** (Periode halbiert sich von $2\\pi$ auf $\\pi$). Ist $b < 0$ (wie bei $f(-x)$), wird der Graph an der **$y$-Achse gespiegelt**.',
              analogy: '$a$ ist der Lautstärkeregler (höhere Ausschläge), $b$ ist der Geschwindigkeitsregler auf dem Videoplayer (2× Tempo staucht die Dauer auf die Hälfte).',
              takeaway: 'In $a \\cdot f(b(x - d)) + c$ skaliert $a$ vertikal (außen), während $b$ horizontal mit Faktor $1/|b|$ staucht/streckt (innen).',
              labIndex: 1,
              check: {
                type: 'gap',
                prompt: 'Ersetzt man $\\sin(x)$ durch $3 \\cdot \\sin(2x)$, verdreifacht sich die Amplitude und die Periodenlänge {{1}} sich.',
                answer: ['halbiert', 'teilt sich durch 2'],
                options: ['halbiert', 'verdoppelt', 'verdreifacht', 'bleibt gleich'],
                why: 'Der innere Faktor $b = 2$ lässt das Argument doppelt so schnell laufen, sodass eine volle Schwingung schon nach $\\frac{2\\pi}{2} = \\pi$ fertig ist.',
              },
            },
          ],
          figures: [
            {
              caption: 'Normalparabel f(x) = x² (blau) vs. transformierte Parabel g(x) = 2(x − 1)² − 2 (gestreckt um 2, um 1 nach rechts und 2 nach unten verschoben).',
              diagram: {
                type: 'plot',
                title: 'Transformation: x² → 2(x − 1)² − 2',
                x: { label: 'x', min: -3, max: 4 },
                y: { label: 'y', min: -3, max: 8 },
                functions: [
                  { label: 'f(x) = x²', expr: 'x^2' },
                  { label: 'g(x) = 2(x-1)² - 2', expr: '2*(x-1)^2 - 2' },
                ],
                points: [
                  { x: 0, label: 'S₀(0|0)' },
                  { x: 1, label: 'S₁(1|-2)' },
                ],
              },
            },
            {
              caption: 'Die drei zentralen Funktionsgruppen der Analysis auf einen Blick.',
              diagram: {
                type: 'compare',
                title: 'Funktionsfamilien im Überblick',
                columns: [
                  { title: 'Polynome', items: ['Form: aₙxⁿ + … + a₀', 'Überall stetig & glatt', 'Höchster Grad dominiert'] },
                  { title: 'Exp & Log', items: ['eˣ > 0, wächst rasant', 'ln(x) nur für x > 0', 'Spiegelbild an y = x'] },
                  { title: 'Trigonometrie', items: ['sin(x), cos(x) ∈ [−1, 1]', 'Periodisch (2π)', 'Wellen & Kreisbewegung'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Beschreibe alle Transformationen von $f(x) = x^2$ zu $g(x) = -0{,}5(x + 2)^2 + 3$ und gib den Scheitelpunkt sowie den Wertebereich an.',
            steps: [
              'Lies den inneren Term $(x + 2) = (x - (-2))$ ab: Verschiebung um **2 Einheiten nach links** ($d = -2$).',
              'Lies den äußeren Faktor $a = -0{,}5$ ab: Spiegelung an der $x$-Achse (Minus → nach unten geöffnet) und vertikale Stauchung um Faktor $0{,}5$ (breiter).',
              'Lies die äußere Konstante $c = +3$ ab: Verschiebung um **3 Einheiten nach oben**.',
              'Daraus folgt direkt der Scheitelpunkt $S(d \\mid c) = (-2 \\mid 3)$. Da die Parabel nach unten geöffnet ist, gilt als Wertebereich $W = (-\\infty, 3]$.',
            ],
            answer: 'Scheitelpunkt $S(-2\\mid 3)$, nach unten geöffnet, gestaucht um $0{,}5$, Wertebereich $(-\\infty, 3]$.',
            checkpoint: {
              afterStep: 1,
              question: 'Woran erkennt man sofort, dass $g(x)$ nach unten statt nach oben geöffnet ist?',
              options: ['Am negativen Vorfaktor a = −0,5', 'Am Pluszeichen in (x + 2)', 'An der Konstanten +3'],
              correct: 0,
              explain: 'Ein negatives $a$ spiegelt alle $y$-Werte an der $x$-Achse und kehrt die Öffnung der Parabel um.',
            },
            whatIf: {
              question: 'Was passiert mit dem Scheitelpunkt, wenn wir die $+3$ streichen ($c = 0$)?',
              answer: 'Der Scheitelpunkt rutscht senkrecht auf die $x$-Achse zu $S(-2 \\mid 0)$ — die Parabel berührt die $x$-Achse nun genau dort.',
            },
          },
          labs: [
            {
              type: 'function',
              expr: 'a * (x - b)^2 + c',
              params: { a: 1, b: 0, c: 0 },
              min: -5,
              max: 5,
              ask: 'Bewege die Regler für a (Streckung/Spiegelung), b (Verschiebung rechts/links) und c (oben/unten) und beobachte den Scheitelpunkt bei (b | c)!',
            },
            {
              type: 'geo',
              mode: 'transform',
              ask: 'Erkunde im Geometrie-Labor, wie Verschiebungen, Skalierungen und Spiegelungen Koordinaten transformieren.',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Berechne den Funktionswert der transformierten Parabel $g(x) = 2(x - 3)^2 - 5$ an der Stelle $x = 5$.',
              answer: { type: 'number', value: '3', tolerance: 0 },
              hints: ['Rechne zuerst die Klammer $(5 - 3)^2$ aus, multipliziere mit $2$ und ziehe $5$ ab.'],
              steps: ['$g(5) = 2 \\cdot (5 - 3)^2 - 5 = 2 \\cdot 2^2 - 5 = 2 \\cdot 4 - 5 = 8 - 5 = 3$.'],
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Kalibriere die Flugbahn-Parabel $f(x) = a(x - d)^2 - 1$: Stelle Streckfaktor $a$ und Rechtsverschiebung $d$ so ein, dass die Kurve am Wegpunkt $x = 4$ exakt die Höhe $y = 7$ erreicht!',
              expr: 'a * (4 - d)^2 - 1',
              vars: [
                { name: 'a', label: 'Streckfaktor a', min: 0.5, max: 4, step: 0.5, init: 1 },
                { name: 'd', label: 'Verschiebung d', min: 0, max: 4, step: 0.5, init: 0 },
              ],
              result: { label: 'Höhe f(4)', unit: 'm' },
              plot: { xVar: 'd', min: 0, max: 4 },
              goal: { kind: 'target', value: 7, tolerance: 0.15, claim: 'Triff an x = 4 genau die Höhe y = 7 (±0,15)!' },
              predictFirst: {
                q: 'Wenn du $d$ von $0$ auf $4$ erhöhst, was passiert mit $(4 - d)^2$?',
                options: ['Es wird kleiner und erreicht bei d = 4 genau 0', 'Es wird immer größer', 'Es bleibt konstant 16'],
                correct: 0,
              },
              hints: ['Für $y = 7$ muss $a(4 - d)^2 = 8$ gelten — probiere z. B. $d = 2$ (also $(4 - 2)^2 = 4$) und $a = 2$!'],
              explain: 'Bei $a = 2$ und $d = 2$ gilt $f(4) = 2 \\cdot (4 - 2)^2 - 1 = 2 \\cdot 4 - 1 = 7$. (Auch $a = 0{,}5, d = 0$ trifft exakt $7$!)',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jede Funktionsvorschrift (ausgehend von $f(x)$) der passenden geometrischen Transformation zu.',
              groups: ['Verschiebung', 'Streckung / Stauchung', 'Spiegelung'],
              items: [
                { text: '$f(x - 4)$', group: 0 },
                { text: '$3 \\cdot f(x)$', group: 1 },
                { text: '$-f(x)$', group: 2 },
                { text: '$f(x) + 5$', group: 0 },
                { text: '$f(2x)$', group: 1 },
                { text: '$f(-x)$', group: 2 },
              ],
              hints: ['Addition/Subtraktion verschiebt; Multiplikation mit positivem Faktor streckt/staucht; ein Minus spiegelt.'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Finde den klassischen Transformations-Fehler bei der Herleitung des Scheitelpunkts von $g(x) = -3(x - 2)^2 + 4$.',
              steps: [
                'Ausgangsfunktion ist die Normalparabel $f(x) = x^2$ mit Scheitel $(0\\mid 0)$.',
                'Wegen $(x - 2)$ verschiebt sich die Parabel um 2 Einheiten nach links auf $x = -2$.',
                'Der Faktor $-3$ spiegelt die Parabel an der $x$-Achse und streckt sie vertikal um Faktor 3.',
                'Die $+4$ verschiebt die Kurve um 4 Einheiten nach oben.',
              ],
              errorIndex: 1,
              fixes: [
                'Wegen $(x - 2)$ verschiebt sich die Parabel um 2 Einheiten nach **rechts** auf $x = +2$ (Probe: $2 - 2 = 0$).',
                'Der Faktor $-3$ verschiebt die Parabel um 3 Einheiten nach unten.',
                'Die $+4$ verschiebt die Parabel um 4 Einheiten nach rechts.',
              ],
              correctFix: 0,
              hints: ['Setze $x = -2$ und $x = +2$ in $(x - 2)^2$ ein: Wo entsteht null?'],
              explain: 'Innen wirkt die Verschiebung umgekehrt zum Vorzeichen: $(x - 2)$ schiebt den Scheitel auf $+2$, also $S(2\\mid 4)$.',
            },
            {
              type: 'connect',
              level: 3,
              prompt: 'Boss-Check: Verbinde jede Grundfunktion mit ihrer charakteristischen Haupteigenschaft!',
              nodes: [
                { id: 'ex', label: 'eˣ', role: 'Funktion' },
                { id: 'lnx', label: 'ln(x)', role: 'Funktion' },
                { id: 'sinx', label: 'sin(x)', role: 'Funktion' },
                { id: 'x3', label: 'x³', role: 'Funktion' },
                { id: 'prop_pos', label: 'Streng positiv & wächst schneller als jedes Polynom', role: 'Eigenschaft' },
                { id: 'prop_inv', label: 'Nur für x > 0 definiert; Umkehrfunktion von eˣ', role: 'Eigenschaft' },
                { id: 'prop_per', label: '2π-periodisch mit Wertebereich [−1, 1]', role: 'Eigenschaft' },
                { id: 'prop_poly', label: 'Punktsymmetrisches Polynom 3. Grades', role: 'Eigenschaft' },
              ],
              edgeKinds: [{ id: 'hat', label: 'hat Eigenschaft', tone: 'teal' }],
              expected: [
                { from: 'ex', to: 'prop_pos', kind: 'hat' },
                { from: 'lnx', to: 'prop_inv', kind: 'hat' },
                { from: 'sinx', to: 'prop_per', kind: 'hat' },
                { from: 'x3', to: 'prop_poly', kind: 'hat' },
              ],
              hints: ['Welche Funktion ist nur für $x > 0$ erlaubt? Welche wiederholt sich alle $2\\pi$?'],
              explain: 'Jede der vier Funktionsfamilien hat eindeutige Strukturmerkmale — sie bilden das Vokabular für die gesamte Analysis.',
            },
          ],
        }),
      },

      /* ---------- Lektion 2 ---------- */
      {
        id: 'smat-l2',
        title: 'Folgen, Reihen & Konvergenz',
        goal: 'Arithmetische und geometrische Reihen berechnen, den Grenzwertbegriff für n → ∞ intuitiv und formal erfassen sowie die Eulersche Zahl e aus stetiger Verzinsung herleiten.',
        set: makeSet('smat-l2-set', now, {
          kind: 'math',
          topic: 'Folgen, Reihen, Konvergenz & die Zahl e',
          intro: 'Kann die Summe unendlich vieler positiver Zahlen endlich bleiben? Und wie entsteht die magische Zahl $e \\approx 2{,}71828$ aus einem ganz normalen Sparkonto?',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Das Geheimnis unendlicher Summen & der Zahl e',
            role: 'Finanz- & Risiko-Mathematiker:in',
            setting: 'Eine Bank wirbt mit „stetiger Verzinsung jede Sekunde“ statt einmal jährlich — verdoppelt sich das Kapital dadurch endlos, oder stößt es an eine mathematische Mauer?',
            goal: 'Folgen-Grenzwerte bestimmen, geometrische Reihen summieren und die Konvergenz gegen die Eulersche Zahl $e$ verstehen.',
          },
          glossary: [
            { term: 'Folge (aₙ)', def: 'Unendliche geordnete Zahlenliste $a_1, a_2, a_3, \\dots$ — formal eine Funktion auf den natürlichen Zahlen $\\mathbb{N}$.' },
            { term: 'Konvergenz / Grenzwert', def: 'Eine Folge konvergiert gegen $g$ ($\\lim_{n\\to\\infty} a_n = g$), wenn ihre Glieder ab einem Index beliebig nah an $g$ bleiben.' },
            { term: 'Reihe (∑ aₖ)', def: 'Die fortlaufende Summe der Glieder einer Folge: $S_n = a_0 + a_1 + \\dots + a_n$. Sie konvergiert, wenn die Partialsummen $S_n$ einen Grenzwert haben.' },
            { term: 'Eulersche Zahl e', def: 'Irrationale Fundamentalkonstante $e = \\lim_{n\\to\\infty}(1 + 1/n)^n \\approx 2{,}71828\\dots$' },
          ],
          hook: {
            title: 'Erst tippen: Wie weit kommst du mit 1 + 1/2 + 1/4 + 1/8 + …?',
            text: 'Ein Frosch steht 2 Meter vor einem Teich. Im 1. Sprung springt er `1 m`, im 2. Sprung `0,5 m`, im 3. `0,25 m` — immer genau die Hälfte der vorherigen Strecke, unendlich oft. Überquert er je die `2 m`-Marke?',
            analogy: 'Wenn du ein 2-Meter-Brot erst halbieren, dann die Hälfte halbieren und immer so weiter machst, passen alle unendlich vielen Stücke trotzdem genau in das eine Brot!',
            check: {
              type: 'choice',
              q: 'Welchen Gesamtwert erreicht die unendliche Summe $1 + \\frac{1}{2} + \\frac{1}{4} + \\frac{1}{8} + \\dots$?',
              options: ['Sie wächst über alle Grenzen (∞)', 'Sie nähert sich exakt 2 an', 'Sie bleibt unter 1,5 stecken'],
              correct: 1,
              why: 'Nach jedem Sprung fehlt genau so viel bis $2$, wie der letzte Sprung lang war — die Summe konvergiert exakt gegen $2$!',
            },
          },
          bites: [
            {
              title: 'Folgen & Grenzwert-Intuition: Beliebig nah dran',
              text: 'Eine **Folge** $(a_n)$ nummeriert Zahlen der Reihe nach durch: Zum Beispiel $a_n = 1 + \\frac{1}{n}$ liefert $2;\\; 1{,}5;\\; 1{,}333;\\; 1{,}01;\\; 1{,}0001;\\; \\dots$. Du siehst sofort: Je größer der Laufindex **$n$** wird, desto enger schmiegt sich $a_n$ an die Zahl **$1$** an — selbst wenn $a_n$ die $1$ nie exakt erreicht! Mathematisch schreiben wir $\\lim_{n \\to \\infty} a_n = 1$ (gesprochen: *„Limes von $a_n$ für $n$ gegen unendlich ist $1$“*). Formal heißt **Konvergenz**: Für jede noch so winzige Toleranz $\\varepsilon > 0$ (z. B. $0{,}00001$) gibt es einen Index $N$, ab dem **alle** folgenden Glieder im Schlauch $(g - \\varepsilon,\\; g + \\varepsilon)$ bleiben. Gibt es keinen solchen Grenzwert (wie bei $a_n = n^2$ oder $(-1)^n$), heißt die Folge **divergent**.',
              analogy: 'Wie ein Landeanflug im Nebel: Egal wie schmal du den Zielkorridor um die Landebahn machst, ab einem gewissen Punkt bleibt das Flugzeug dauerhaft darin.',
              takeaway: 'Konvergenz bedeutet nicht „erreicht den Wert irgendwann“, sondern „bleibt ab einem Index dauerhaft in jeder beliebig engen Umgebung um den Grenzwert“.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Gegen welchen Grenzwert konvergiert die Folge $a_n = \\frac{4n - 1}{2n + 5}$ für $n \\to \\infty$?',
                options: ['$-\\frac{1}{5}$', '$2$', '$4$'],
                correct: 1,
                why: 'Kürze Zähler und Nenner durch $n$: $\\frac{4 - 1/n}{2 + 5/n} \\to \\frac{4 - 0}{2 + 0} = 2$.',
              },
            },
            {
              title: 'Arithmetische & Geometrische Reihen: Wann bleibt Unendliches endlich?',
              text: 'Addiert man die Glieder einer Folge, entsteht eine **Reihe**. Bei einer **arithmetischen Folge** wächst jedes Glied um dieselbe Differenz $d$ ($a_n = a_0 + nd$); die Summe der ersten $n$ natürlichen Zahlen ist die berühmte Gauß-Formel $\\sum_{k=1}^n k = \\frac{n(n+1)}{2}$. Bei einer **geometrischen Folge** wird jedes Glied mit demselben Faktor $q$ multipliziert ($a_k = a_0 \\cdot q^k$). Ist $|q| < 1$, schrumpfen die Summanden so rasant, dass selbst die **unendliche geometrische Reihe** einen exakten endlichen Wert hat: $\\sum_{k=0}^{\\infty} a_0 \\cdot q^k = \\frac{a_0}{1 - q}$ (hier ist $a_0$ der Startwert bei $k=0$ und $q$ der Faktor).',
              analogy: 'Eine arithmetische Folge geht gleichmäßige Treppenstufen hinauf; eine geometrische Folge mit $|q| < 1$ halbiert oder schrumpft jeden Schritt wie ein abklingendes Echo.',
              takeaway: 'Die geometrische Reihe $\\sum_{k=0}^{\\infty} a_0 q^k$ konvergiert genau dann, wenn $|q| < 1$ — und ihre Summe ist schlicht $\\frac{a_0}{1 - q}$.',
              contrast: {
                myth: 'Sobald die einzelnen Summanden gegen 0 gehen ($a_n \\to 0$), muss die unendliche Summe $\\sum a_n$ immer endlich sein.',
                reality: 'Falsch! Die **harmonische Reihe** $1 + \\frac{1}{2} + \\frac{1}{3} + \\frac{1}{4} + \\dots$ hat zwar Nullfolge $\\frac{1}{n} \\to 0$, wächst aber unbegrenzt gegen $+\\infty$!',
                why: '$a_n \\to 0$ ist nur eine *notwendige*, aber keine *hinreichende* Bedingung für Reihenkonvergenz — die Glieder müssen **schnell genug** klein werden.',
              },
              labIndex: 1,
              check: {
                type: 'tf',
                statement: 'Die unendliche geometrische Reihe $\\sum_{k=0}^{\\infty} 3 \\cdot (1{,}1)^k$ konvergiert gegen einen endlichen Wert.',
                answer: false,
                why: 'Da $|q| = 1{,}1 \\ge 1$, werden die Summanden immer größer statt kleiner — die Reihe divergiert gegen $\\infty$!',
              },
            },
            {
              title: 'Die Eulersche Zahl e: Der Grenzwert der stetigen Verzinsung',
              text: 'Stell dir vor, du legst `1 €` zu unglaublichen `100 %` Jahreszins an. Bei 1 Ausschüttung am Jahresende hast du $(1 + 1)^1 = 2\\,\\text{€}$. Schüttet die Bank halbjährlich je `50 %` aus, bringt der Zinseszins $(1 + \\frac{1}{2})^2 = 2{,}25\\,\\text{€}$. Bei monatlicher Ausschüttung sind es $(1 + \\frac{1}{12})^{12} \\approx 2{,}613\\,\\text{€}$, bei täglicher $(1 + \\frac{1}{365})^{365} \\approx 2{,}7146\\,\\text{€}$. Selbst wenn die Bank **unendlich oft pro Sekunde** verzinst ($n \\to \\infty$), explodiert das Kapital nicht, sondern prallt exakt gegen die **Eulersche Zahl**: $e = \\lim_{n \\to \\infty} \\left(1 + \\frac{1}{n}\\right)^n \\approx 2{,}71828\\dots$!',
              analogy: 'Mehr Zinstermine bringen zwar immer wieder kleine Zinseszinsen, aber jeder einzelne Zinsabschnitt wird gleichzeitig winziger — beides balanciert sich exakt bei $e$ aus.',
              takeaway: 'Die Eulersche Zahl $e = \\lim_{n\\to\\infty}(1 + 1/n)^n \\approx 2{,}71828$ ist die natürliche Obergrenze stetigen Wachstums.',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'estimate',
                q: 'Schätze den Wert von $(1 + 1/1000)^{1000} \\approx e$:',
                min: 1.5,
                max: 4.5,
                step: 0.05,
                unit: '',
                answer: 2.72,
                tolerance: 0.15,
                why: '$(1 + 1/1000)^{1000} \\approx 2{,}7169$, bereits extrem nah an $e \\approx 2{,}71828$!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Folge aₙ = 1 + 1/n nähert sich für wachsendes n immer enger dem Grenzwert g = 1 an.',
              diagram: {
                type: 'plot',
                title: 'Konvergenz von aₙ = 1 + 1/n gegen g = 1',
                x: { label: 'n', min: 1, max: 15 },
                y: { label: 'aₙ', min: 0.5, max: 2.2 },
                functions: [
                  { label: 'aₙ = 1 + 1/n', expr: '1 + 1/x' },
                  { label: 'Grenzwert g = 1', expr: '1' },
                ],
                points: [
                  { x: 1, label: 'a₁ = 2' },
                  { x: 10, label: 'a₁₀ = 1,1' },
                ],
              },
            },
            {
              caption: 'Stetige Verzinsung: Wie (1 + 1/n)ⁿ mit wachsendem n gegen die Eulersche Zahl e konvergiert.',
              diagram: {
                type: 'table',
                title: 'Annäherung an die Eulersche Zahl e',
                headers: ['Zinsintervalle n', 'Formel (1 + 1/n)ⁿ', 'Wert'],
                rows: [
                  ['1 (jährlich)', '(1 + 1)¹', '2,0000'],
                  ['4 (quartalsweise)', '(1 + 1/4)⁴', '2,4414'],
                  ['12 (monatlich)', '(1 + 1/12)¹²', '2,6130'],
                  ['365 (täglich)', '(1 + 1/365)³⁶⁵', '2,7146'],
                  ['n → ∞ (stetig)', 'lim (1 + 1/n)ⁿ', 'e ≈ 2,7183'],
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Gummiball fällt aus `4 m` Höhe auf den Boden und springt nach jedem Aufprall wieder auf `75 %` ($q = 0{,}75$) seiner vorherigen Höhe zurück. Welche **Gesamtstrecke** legt der Ball theoretisch zurück (Fall- und Steigwege)?',
            steps: [
              'Fallwege: Zuerst `4 m`, dann `4 · 0,75 = 3 m`, dann `4 · 0,75² = 2,25 m`, … Das ist eine geometrische Reihe mit $a_0 = 4$ und $q = 0{,}75$.',
              'Summe aller Fallwege: $S_{\\text{fall}} = \\frac{4}{1 - 0{,}75} = \\frac{4}{0{,}25} = 16\\,\\text{m}$.',
              'Steigwege: Jeder Sprung außer dem allerersten Fall kommt einmal nach oben vor → $S_{\\text{steig}} = S_{\\text{fall}} - 4 = 12\\,\\text{m}$.',
              'Gesamtstrecke: $16\\,\\text{m} + 12\\,\\text{m} = 28\\,\\text{m}$ — obwohl der Ball unendlich oft aufprallt!',
            ],
            answer: 'Exakt `28 m` Gesamtstrecke.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum dürfen wir hier die Formel $\\frac{a_0}{1 - q}$ anwenden?',
              options: ['Weil |q| = 0,75 < 1 gilt', 'Weil a₀ > 1 gilt', 'Weil der Ball aus genau 4 m fällt'],
              correct: 0,
              explain: 'Nur für $|q| < 1$ konvergiert die unendliche geometrische Reihe gegen $\\frac{a_0}{1 - q}$.',
            },
            whatIf: {
              question: 'Was ändert sich, wenn der Ball statt `75 %` nur `50 %` ($q = 0{,}5$) seiner Höhe erreicht?',
              answer: 'Die Fallwege summieren sich nur noch auf $\\frac{4}{1 - 0{,}5} = 8\\,\\text{m}$, plus `4 m` Steigwege = `12 m` insgesamt.',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Eulersche Zahl e = lim (1 + 1/n)ⁿ',
              expr: '(1 + 1 / n)^n',
              vars: [{ name: 'n', label: 'Zinsperioden n', min: 1, max: 200, step: 1, value: 12, unit: '' }],
              plot: 'n',
              result: { label: 'Kapitalfaktor', unit: '' },
              ask: 'Schiebe n schrittweise nach oben und beobachte, wie die Kurve flach gegen e ≈ 2,718 abknickt!',
            },
            {
              type: 'formula',
              title: 'Geometrische Reihe S = a / (1 − q)',
              expr: 'a / (1 - q)',
              vars: [
                { name: 'a', label: 'Startwert a₀', min: 1, max: 10, step: 1, value: 4, unit: '' },
                { name: 'q', label: 'Faktor q', min: 0.05, max: 0.95, step: 0.05, value: 0.5, unit: '' },
              ],
              plot: 'q',
              result: { label: 'Reihensumme S', unit: '' },
              ask: 'Beobachte, wie die Summe explodiert, sobald q nahe an 1 heranrückt!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Berechne den genauen Wert der unendlichen geometrischen Reihe $\\sum_{k=0}^{\\infty} 6 \\cdot (0{,}5)^k$.',
              answer: { type: 'number', value: '12', tolerance: 0.01 },
              hints: ['Nutze $\\frac{a_0}{1 - q}$ mit $a_0 = 6$ und $q = 0{,}5$.'],
              steps: ['$S = \\frac{6}{1 - 0{,}5} = \\frac{6}{0{,}5} = 12$.'],
            },
            {
              type: 'estimate',
              afterBite: 2,
              level: 1,
              prompt: 'Positioniere den Regler möglichst genau auf dem Wert der **Eulerschen Zahl $e = \\lim_{n\\to\\infty}(1 + 1/n)^n$**.',
              min: 1,
              max: 5,
              step: 0.05,
              unit: '',
              answer: 2.72,
              tolerance: 0.15,
              hints: ['Sie liegt zwischen $2{,}5$ und $3$, etwas näher an $2{,}7$.'],
              explain: 'Die Eulersche Zahl beträgt $e \\approx 2{,}71828\\dots$ — eine der wichtigsten Konstanten der gesamten Mathematik.',
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Entwirf eine konvergente geometrische Reihe $\\sum_{k=0}^{\\infty} a \\cdot q^k = \\frac{a}{1 - q}$, deren Gesamtsumme genau **20** beträgt!',
              expr: 'a / (1 - q)',
              vars: [
                { name: 'a', label: 'Startwert a', min: 1, max: 10, step: 1, init: 2 },
                { name: 'q', label: 'Faktor q', min: 0.1, max: 0.9, step: 0.05, init: 0.2 },
              ],
              result: { label: 'Reihensumme S', unit: '' },
              plot: { xVar: 'q', min: 0.1, max: 0.9 },
              goal: { kind: 'target', value: 20, tolerance: 0.5, claim: 'Triff die Reihensumme S = 20 (±0,5)!' },
              predictFirst: {
                q: 'Wenn $q$ größer wird (näher an 1), was passiert mit der Reihensumme $\\frac{a}{1 - q}$?',
                options: ['Sie wächst stark an, weil der Nenner (1 − q) sehr klein wird', 'Sie wird kleiner', 'Sie bleibt gleich'],
                correct: 0,
              },
              hints: ['Probier z. B. $a = 4$ und $q = 0{,}8$ (denn $4 / 0{,}2 = 20$) oder $a = 5$ und $q = 0{,}75$!'],
              explain: 'Für $a = 4, q = 0{,}8$ gilt $\\frac{4}{1 - 0{,}8} = \\frac{4}{0{,}2} = 20$ (ebenso für $a = 5, q = 0{,}75$ oder $a = 2, q = 0{,}9$).',
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 2,
              prompt: 'Vervollständige die Kernaussagen zu Folgen und Reihen.',
              text: 'Die geometrische Reihe konvergiert genau dann, wenn {{1}} gilt. Obwohl die Glieder $1/n$ gegen Null gehen, {{2}} die harmonische Reihe $\\sum 1/n$.',
              gaps: [
                ['|q| < 1', '|q|<1'],
                ['divergiert', 'wächst unbegrenzt'],
              ],
              distractors: ['|q| > 1', 'konvergiert'],
              hints: ['Betrag des Faktors $q$ muss echt kleiner 1 sein; die harmonische Reihe ist das berühmteste Gegenbeispiel zum Nullfolgen-Trugschluss.'],
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Folgen, Grenzwerte und Reihen sind mathematisch **wahr**?',
              options: [
                'Die Folge $a_n = \\frac{3n^2 + 7}{n^2 - 4n}$ konvergiert für $n \\to \\infty$ gegen $3$.',
                'Jede konvergente Reihe $\\sum a_n$ besitzt zwangsläufig eine Nullfolge ($\\lim_{n\\to\\infty} a_n = 0$).',
                'Wenn $\\lim_{n\\to\\infty} a_n = 0$ gilt, konvergiert die Reihe $\\sum a_n$ garantiert.',
                'Die Folge $b_n = (-1)^n$ ist beschränkt, aber divergent.',
              ],
              correct: [0, 1, 3],
              hints: ['Denke an die harmonische Reihe $\\sum 1/n$: Widerlegt sie eine der Aussagen?'],
              explain: 'Aussage 3 ist falsch (Gegenbeispiel harmonische Reihe). Aussagen 1, 2 und 4 sind klassische Fundamentaleigenschaften.',
            },
          ],
        }),
      },

      /* ---------- Lektion 3 ---------- */
      {
        id: 'smat-l3',
        title: 'Grenzwerte von Funktionen & Stetigkeit',
        goal: 'Links- und rechtsseitige Grenzwerte bestimmen, Stetigkeit prüfen sowie hebbare Definitionslücken, Polstellen und Asymptoten sicher voneinander abgrenzen.',
        set: makeSet('smat-l3-set', now, {
          kind: 'math',
          topic: 'Funktionsgrenzwerte, Stetigkeit & Asymptoten',
          intro: 'Was passiert mit einer Funktion genau an den Stellen, an denen man eigentlich gar nicht durch 0 teilen darf? Grenzwerte geben die Antwort — sie schauen unendlich nah an den Abgrund heran.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Spurensuche an verbotenen x-Werten',
            role: 'Analysis-Detektiv:in',
            setting: 'In einem Strömungsmodell liefert die Formel an drei Stellen „Division durch 0“. Du musst klären, wo nur ein harmloses Loch im Graphen steckt (hebbar) und wo echte Unendlichkeiten (Polstellen) explodieren!',
            goal: 'Funktionsgrenzwerte sauber berechnen, Stetigkeit testen und alle Typen von Definitionslücken und Asymptoten klassifizieren.',
          },
          glossary: [
            { term: 'Stetigkeit bei x₀', def: 'Anschaulich: „Ohne den Stift abzusetzen zeichenbar“. Formal: $\\lim_{x\\to x_0^-} f(x) = \\lim_{x\\to x_0^+} f(x) = f(x_0)$.' },
            { term: 'Hebbare Lücke', def: 'Definitionslücke, bei der Zähler und Nenner 0 werden und der gemeinsame Faktor $(x - x_0)$ gekürzt werden kann — es bleibt nur ein fehlender Punkt.' },
            { term: 'Polstelle', def: 'Definitionslücke mit Nenner $= 0$ und Zähler $\\neq 0$: Der Graph schießt gegen $+\\infty$ oder $-\\infty$ (senkrechte Asymptote).' },
            { term: 'Asymptote', def: 'Eine Gerade (senkrecht, waagerecht oder schräg), an die sich der Funktionsgraph beliebig eng anschmiegt.' },
          ],
          hook: {
            title: 'Erst tippen: Was passiert bei $f(x) = \\frac{x^2 - 4}{x - 2}$ ganz nah bei $x = 2$?',
            text: 'Setzt man $x = 2$ direkt ein, entsteht der verbotene Ausdruck $\\frac{0}{0}$. Doch was ergibt $f(x)$ für $x = 1{,}999$ und $x = 2{,}001$?',
            analogy: 'Wie eine perfekt glatte Straße, aus der ein einziges mikroskopisches Sandkorn fehlt: Von links und rechts rollst du exakt auf dieselbe Höhe zu!',
            check: {
              type: 'choice',
              q: 'Gegen welchen Wert strebt $\\frac{x^2 - 4}{x - 2}$, wenn $x$ immer näher an $2$ heranrückt?',
              options: ['Gegen $\\infty$', 'Gegen $4$', 'Gegen $0$'],
              correct: 1,
              why: 'Mit der 3. binomischen Formel gilt für $x \\neq 2$: $\\frac{(x - 2)(x + 2)}{x - 2} = x + 2 \\to 2 + 2 = 4$!',
            },
          },
          bites: [
            {
              title: 'Linksseitig, rechtsseitig & die 3 Bedingungen für Stetigkeit',
              text: 'Ein **Funktionsgrenzwert** $\\lim_{x \\to x_0} f(x) = L$ schaut *nicht* auf den Punkt $x_0$ selbst, sondern fragt: Kommen die $y$-Werte von **links** ($x \\to x_0^-$) und von **rechts** ($x \\to x_0^+$) auf dieselbe Höhe $L$ zu? Nur wenn links- und rechtsseitiger Grenzwert **übereinstimmen**, existiert der Grenzwert! Für **Stetigkeit** bei $x_0$ braucht es genau drei Dinge: (1) $f(x_0)$ ist definiert, (2) der Grenzwert $\\lim_{x\\to x_0} f(x)$ existiert, und (3) beide sind gleich: $\\lim_{x\\to x_0} f(x) = f(x_0)$. Fehlt einer dieser Bausteine, liegt eine **Unstetigkeitsstelle** vor (Loch, Sprung oder Pol).',
              analogy: 'Zwei Straßenbautrupps bauen eine Brücke von links und rechts auf denselben Pfeiler zu: Stetigkeit heißt, beide Fahrbahnen treffen sich auf derselben Höhe UND der Mittelstein ist eingebaut.',
              takeaway: 'Stetigkeit bei $x_0$ verlangt drei Treffer zugleich: linksseitiger Grenzwert $=$ rechtsseitiger Grenzwert $=$ Funktionswert $f(x_0)$.',
              check: {
                type: 'tf',
                statement: 'Wenn linksseitiger und rechtsseitiger Grenzwert bei $x_0$ existieren, aber unterschiedlich sind (Sprungstelle), dann existiert $\\lim_{x\\to x_0} f(x)$ trotzdem.',
                answer: false,
                why: 'Falsch! Für die Existenz des zweiseitigen Grenzwerts müssen links- und rechtsseitiger Grenzwert exakt übereinstimmen.',
              },
            },
            {
              title: 'Hebbare Lücke vs. Polstelle: Der 0/0-Detektivtest',
              text: 'Wird der Nenner einer gebrochen-rationalen Funktion bei $x_0$ gleich $0$, gibt es genau zwei Fälle: **Fall 1 (Hebbare Lücke):** Der Zähler wird ebenfalls $0$ ($\\frac{0}{0}$), und nach dem Ausklammern lässt sich der Störfaktor $(x - x_0)$ **vollständig kürzen** (wie bei $\\frac{x^2 - 4}{x - 2} = x + 2$ für $x \\neq 2$). Der Graph hat nur ein winziges Loch, das man durch $f(2) := 4$ „beheben“ kann. **Fall 2 (Polstelle):** Nach dem Kürzen bleibt im Nenner eine Nullstelle, während der Zähler $\\neq 0$ ist (z. B. $\\frac{1}{x - 2}$). Dann explodiert der Bruch gegen $+\\infty$ oder $-\\infty$ — eine **senkrechte Asymptote**! Bei ungerader Nenner-Potenz wie $\\frac{1}{x-2}$ gibt es einen **Vorzeichenwechsel** (VZW: $-\\infty$ links, $+\\infty$ rechts); bei gerader Potenz wie $\\frac{1}{(x-2)^2}$ schießen beide Seiten nach $+\\infty$ (ohne VZW).',
              analogy: 'Eine hebbare Lücke ist ein fehlender Pflasterstein (leicht flickbar); eine Polstelle ist eine unendlich tiefe Schlucht, die keine Brücke überspannen kann.',
              takeaway: 'Erst faktorisieren und kürzen! Bleibt $(x - x_0)$ im Nenner übrig, entsteht eine Polstelle; fällt er komplett weg, war es nur eine hebbare Lücke.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Art von Definitionslücke hat $f(x) = \\frac{1}{(x - 3)^2}$ bei $x_0 = 3$?',
                options: ['Hebbare Lücke', 'Polstelle mit Vorzeichenwechsel', 'Polstelle ohne Vorzeichenwechsel'],
                correct: 2,
                why: 'Da $(x - 3)^2$ im Nenner gerade ist und immer positiv bleibt, strebt $f(x)$ von links UND rechts gegen $+\\infty$ — also ohne Vorzeichenwechsel.',
              },
            },
            {
              title: 'Verhalten im Unendlichen & waagerechte Asymptoten',
              text: 'Was macht eine gebrochen-rationale Funktion $f(x) = \\frac{p(x)}{q(x)}$, wenn $x \\to +\\infty$ oder $x \\to -\\infty$ wandert? Teile Zähler und Nenner durch die **höchste Nenner-Potenz** — alle Terme wie $\\frac{5}{x}$ oder $\\frac{1}{x^2}$ verschwinden gegen $0$! Daraus entsteht die goldene **Grad-Regel**: (1) **Zählergrad $<$ Nennergrad:** waagerechte Asymptote $y = 0$. (2) **Zählergrad $=$ Nennergrad:** waagerechte Asymptote ist der **Quotient der Leitkoeffizienten** (z. B. $\\frac{6x^2 + 5x}{2x^2 - 1} \\to \\frac{6}{2} = 3$). (3) **Zählergrad $>$ Nennergrad:** keine waagerechte Asymptote (für Differenz $1$ entsteht eine schräge Asymptote per Polynomdivision).',
              analogy: 'Aus dem Flugzeug betrachtet verschwinden alle kleinen Hügel — nur das Verhältnis der zwei größten Gebirgszüge (höchste Potenzen) bestimmt die Flughöhe am Horizont.',
              takeaway: 'Für $x \\to \\pm\\infty$ entscheiden bei Brüchen aus Polynomen allein die höchsten $x$-Potenzen über die waagerechte Asymptote.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'gap',
                prompt: 'Für $x \\to \\infty$ besitzt die Funktion $f(x) = \\frac{8x^3 - 2x}{4x^3 + 9}$ die waagerechte Asymptote $y = {{1}}$.',
                answer: ['2'],
                options: ['0', '2', '4', '8'],
                why: 'Zähler und Nenner haben beide Grad 3 — das Verhältnis der Leitkoeffizienten ist $\\frac{8}{4} = 2$.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Hyperbel f(x) = 1/(x − 2) + 1 mit Polstelle bei x = 2 und waagerechter Asymptote y = 1.',
              diagram: {
                type: 'plot',
                title: 'Polstelle (x = 2) & waagerechte Asymptote (y = 1)',
                x: { label: 'x', min: -2, max: 6 },
                y: { label: 'y', min: -4, max: 6 },
                functions: [
                  { label: 'f(x) = 1/(x-2) + 1', expr: '1/(x-2) + 1' },
                  { label: 'Asymptote y = 1', expr: '1' },
                ],
                points: [{ x: 2, label: 'Pol x = 2' }],
              },
            },
            {
              caption: 'Entscheidungsbaum: So klassifizierst du jede Definitionslücke sicher.',
              diagram: gapDecisionDiagram,
            },
          ],
          example: {
            problem: 'Untersuche $f(x) = \\frac{x^2 - 1}{x^2 - 3x + 2}$ auf Definitionslücken (Typ & Grenzwert) sowie waagerechte Asymptoten.',
            steps: [
              'Faktorisiere Zähler und Nenner: $f(x) = \\frac{(x - 1)(x + 1)}{(x - 1)(x - 2)}$.',
              'Definitionslücken sind die Nenner-Nullstellen $x_1 = 1$ und $x_2 = 2$.',
              'Bei $x_1 = 1$ kürzt sich $(x - 1)$ komplett heraus: Für $x \\neq 1$ gilt $f(x) = \\frac{x + 1}{x - 2}$. Also liegt bei $x_1 = 1$ eine **hebbare Lücke** mit $\\lim_{x\\to 1} f(x) = \\frac{1 + 1}{1 - 2} = -2$.',
              'Bei $x_2 = 2$ bleibt im gekürzten Term der Nenner $0$ und Zähler $3 \\neq 0$: **Polstelle mit Vorzeichenwechsel** (senkrechte Asymptote $x = 2$).',
              'Für $x \\to \\pm\\infty$ sind Zähler- und Nennergrad beide gleich ($x^2 / x^2$): **waagerechte Asymptote $y = 1$**.',
            ],
            answer: 'Hebbare Lücke bei $(1 \\mid -2)$, Polstelle bei $x = 2$, waagerechte Asymptote $y = 1$.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum darf man $(x - 1)$ kürzen, wenn man den Grenzwert $\\lim_{x\\to 1} f(x)$ berechnet?',
              options: [
                'Weil beim Grenzwert nur x-Werte nahe bei 1 (mit x ≠ 1) betrachtet werden',
                'Weil man in der Mathematik immer durch 0 teilen darf',
                'Weil (x − 1) niemals 0 wird',
              ],
              correct: 0,
              explain: 'Für jedes $x \\neq 1$ ist $x - 1 \\neq 0$, das Kürzen ist also legal — und der Grenzwert hängt nur von der Umgebung um $1$ ab.',
            },
            whatIf: {
              question: 'Was ändert sich, wenn im Nenner $(x - 1)^2(x - 2)$ stünde?',
              answer: 'Nach einmaligem Kürzen von $(x - 1)$ bliebe immer noch ein $(x - 1)$ im Nenner übrig — aus der hebbaren Lücke würde eine Polstelle!',
            },
          },
          labs: [
            {
              type: 'function',
              expr: 'a / (x - b) + c',
              params: { a: 1, b: 2, c: 1 },
              min: -4,
              max: 8,
              ask: 'Verschiebe b (Lage der senkrechten Polstelle) und c (Höhe der waagerechten Asymptote) und beobachte die beiden Zweige der Hyperbel!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Berechne den Grenzwert an der hebbaren Lücke: $\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$.',
              answer: { type: 'number', value: '6', tolerance: 0 },
              hints: ['Zerlege den Zähler mit der 3. binomischen Formel: $x^2 - 9 = (x - 3)(x + 3)$.'],
              steps: ['$\\frac{(x - 3)(x + 3)}{x - 3} = x + 3 \\xrightarrow{x \\to 3} 3 + 3 = 6$.'],
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 1,
              problem: 'Bestimme die waagerechte Asymptote ($\\lim_{x \\to \\infty} f(x)$) von $f(x) = \\frac{6x^2 + 5x - 1}{2x^2 - 7}$.',
              answer: { type: 'number', value: '3', tolerance: 0 },
              hints: ['Zähler- und Nennergrad sind beide 2 — teile die Leitkoeffizienten durcheinander!'],
              steps: ['$\\lim_{x\\to\\infty} \\frac{6 + 5/x - 1/x^2}{2 - 7/x^2} = \\frac{6}{2} = 3$.'],
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Ordne jede Funktion an der angegebenen Stelle $x_0$ der passenden Art von Unstetigkeit zu.',
              groups: ['Hebbare Lücke', 'Polstelle mit VZW', 'Polstelle ohne VZW'],
              items: [
                { text: '$f(x) = \\frac{x^2 - 1}{x - 1}$ bei $x_0 = 1$', group: 0 },
                { text: '$g(x) = \\frac{1}{x - 4}$ bei $x_0 = 4$', group: 1 },
                { text: '$h(x) = \\frac{5}{(x + 2)^2}$ bei $x_0 = -2$', group: 2 },
                { text: '$k(x) = \\frac{2x - 6}{x - 3}$ bei $x_0 = 3$', group: 0 },
              ],
              hints: ['Lässt sich $(x - x_0)$ wegkürzen? Wenn nicht: ungerader Exponent = mit VZW, gerader Exponent = ohne VZW.'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Ein Student berechnet $\\lim_{x \\to 2} \\frac{x + 2}{x - 2}$. Welcher Schritt enthält den gravierenden Denkfehler?',
              steps: [
                'Schritt 1: Prüfe den Nenner an $x = 2$: $2 - 2 = 0$ (Definitionslücke).',
                'Schritt 2: Prüfe den Zähler an $x = 2$: $2 + 2 = 4 \\neq 0$.',
                'Schritt 3: Da man $x$ im Zähler und Nenner kürzen kann, gilt $\\frac{x + 2}{x - 2} = \\frac{2}{-2} = -1$.',
                'Schritt 4: Der Grenzwert wäre demnach $-1$.',
              ],
              errorIndex: 2,
              fixes: [
                'Aus Summen und Differenzen darf man nicht kürzen! Da Zähler $4 \\neq 0$ und Nenner $0$, liegt eine **Polstelle** vor ($\\pm\\infty$, kein endlicher Grenzwert).',
                'Man hätte auch die $2$ wegkürzen müssen, dann käme $1$ heraus.',
                'Im Schritt 2 ist $2 + 2$ eigentlich $0$.',
              ],
              correctFix: 0,
              hints: ['„Aus Differenzen und Summen kürzen nur die …“ — und was bedeutet $\\frac{4}{0}$?'],
              explain: 'Bei Zähler $4 \\neq 0$ und Nenner $0$ explodiert der Bruch gegen $-\\infty$ (links) bzw. $+\\infty$ (rechts) — eine klare Polstelle.',
            },
            makeLabelTask(
              'Boss-Check: Beschrifte den Entscheidungsbaum zur Klassifikation von Definitionslücken.',
              gapDecisionDiagram,
              [0, 1, 2, 3, 4],
              ['Prüfe zuerst, ob der Zähler auch 0 wird (0/0-Fall), und dann, ob (x − x₀) komplett kürzbar ist.'],
              'Die 2-Fragen-Kaskade trennt sicher zwischen hebbarer Lücke und Polstelle.',
            ),
          ],
        }),
      },

      /* ---------- Lektion 4 ---------- */
      {
        id: 'smat-l4',
        title: 'Sekante, Tangente & Differenzenquotient',
        goal: 'Mittlere und momentane Änderungsrate klar unterscheiden, die Ableitung als Grenzwert des Differenzenquotienten (h-Methode) herleiten und Differenzierbarkeit von Stetigkeit abgrenzen.',
        set: makeSet('smat-l4-set', now, {
          kind: 'math',
          topic: 'Sekante, Tangente & Differenzenquotient',
          intro: 'Du fährst 120 km in genau 2 Stunden — dein Schnitt liegt bei 60 km/h. Doch was zeigte der Tacho exakt um 14:17:00 Uhr? Genau diese Frage hat die Differenzialrechnung erfunden!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Vom Durchschnitts-Tempo zur Blitzer-Messung',
            role: 'Physik- & Verkehrsanalytiker:in',
            setting: 'Aus einem Weg-Zeit-Protokoll $s(t)$ sollst du nachweisen, ob ein Fahrzeug zu einem exakten Zeitpunkt $t_0$ das Tempolimit überschritten hat — allein über den Grenzwert immer kürzerer Messintervalle $h \\to 0$.',
            goal: 'Sekantensteigung (Differenzenquotient) berechnen, den Grenzübergang $h \\to 0$ zur Tangente ausführen und Knickstellen als nicht differenzierbar erkennen.',
          },
          glossary: [
            { term: 'Sekante', def: 'Gerade durch **zwei** verschiedene Punkte eines Graphen; ihre Steigung ist die mittlere Änderungsrate.' },
            { term: 'Tangente', def: 'Gerade, die den Graphen in **einem** Punkt $P(x_0 \\mid f(x_0))$ optimal berührt; ihre Steigung ist $f\'(x_0)$.' },
            { term: 'Differenzenquotient', def: 'Mittlere Änderungsrate im Intervall $[x_0, x_0 + h]$: $\\frac{\\Delta y}{\\Delta x} = \\frac{f(x_0 + h) - f(x_0)}{h}$.' },
            { term: 'Differenzialquotient f\'(x₀)', def: 'Grenzwert des Differenzenquotienten für $h \\to 0$: die exakte momentane Änderungsrate bzw. Ableitung an $x_0$.' },
          ],
          hook: {
            title: 'Erst tippen: Wie misst ein Blitzer Tempo in 0 Sekunden?',
            text: 'Geschwindigkeit ist $\\frac{\\text{Strecke}}{\\text{Zeit}}$. Wenn man an genau **einem** Zeitpunkt misst, sind verstrichene Strecke und Zeit eigentlich beide `0` — und $\\frac{0}{0}$ ist verboten! Wie löst die Mathematik dieses Paradoxon?',
            analogy: 'Wie bei einer Zeitlupenkamera: Du misst die Strecke über ein immer winzigeres Zeitfenster ($1\\,\\text{s} \\to 0{,}1\\,\\text{s} \\to 0{,}001\\,\\text{s}$) und schaust, bei welchem exakten Wert sich das Verhältnis einpendelt.',
            check: {
              type: 'choice',
              q: 'Wie definiert man die momentane Geschwindigkeit zum exakten Zeitpunkt $t_0$?',
              options: [
                'Man teilt einfach den aktuellen Weg $s(t_0)$ durch $t_0$',
                'Man bildet den Grenzwert der Durchschnittsgeschwindigkeit für ein Messintervall $h \\to 0$',
                'Man misst immer über genau 1 Stunde',
              ],
              correct: 1,
              why: 'Durch den Grenzwert $\\lim_{h \\to 0} \\frac{s(t_0 + h) - s(t_0)}{h}$ verschwindet das $\\frac{0}{0}$-Problem und liefert die exakte Momentanrate!',
            },
          },
          bites: [
            {
              title: 'Sekante & Differenzenquotient: Die mittlere Änderungsrate',
              text: 'Verbindest du zwei Punkte $P(x_0 \\mid f(x_0))$ und $Q(x_0 + h \\mid f(x_0 + h))$ auf einer Kurve durch eine gerade Linie, entsteht eine **Sekante** (lat. *secare* = schneiden). Ihre Steigung berechnest du mit dem klassischen Steigungsdreieck „Höhenunterschied geteilt durch Breitenunterschied“: $$\\frac{\\Delta y}{\\Delta x} = \\frac{f(x_0 + h) - f(x_0)}{h}$$ Dabei steht das griechische **$\\Delta$ (Delta)** immer für eine *Differenz* und **$h$** für den waagerechten Abstand der beiden Punkte. In Anwendungen ist dieser **Differenzenquotient** die **mittlere Änderungsrate** — etwa die Durchschnittsgeschwindigkeit in $\\text{m/s}$ oder das mittlere Wachstum pro Jahr.',
              analogy: 'Wenn du in 2 Stunden 800 Höhenmeter auf einen Berg steigst, ist dein Differenzenquotient 400 Höhenmeter pro Stunde — egal ob es zwischendurch flache Wiesen und steile Leitern gab.',
              takeaway: 'Der Differenzenquotient $\\frac{f(x_0 + h) - f(x_0)}{h}$ misst die Steigung der Sekante — also die durchschnittliche Änderung über das Intervall der Breite $h$.',
              figure: 0,
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Für $f(x) = x^2$ gilt $f(1) = 1$ und $f(4) = 16$. Wie groß ist die mittlere Änderungsrate im Intervall $[1, 4]$?',
                options: ['$3$', '$5$', '$15$'],
                correct: 1,
                why: '$\\frac{f(4) - f(1)}{4 - 1} = \\frac{16 - 1}{3} = \\frac{15}{3} = 5$.',
              },
            },
            {
              title: 'Von der Sekante zur Tangente: Der Grenzübergang h → 0',
              text: 'Jetzt schieben wir den zweiten Punkt $Q$ auf der Kurve immer näher an $P$ heran — die Schrittweite **$h$** schrumpft gegen **$0$**. Die Sekante dreht sich dabei immer ruhiger in eine eindeutige Grenzlage: die **Tangente** (lat. *tangere* = berühren). Ihre Steigung ist der **Differenzialquotient** (die **Ableitung** $f\'(x_0)$): $$f\'(x_0) = \\lim_{h \\to 0} \\frac{f(x_0 + h) - f(x_0)}{h}$$ Schau dir das Wunder bei $f(x) = x^2$ an: $\\frac{(x_0 + h)^2 - x_0^2}{h} = \\frac{x_0^2 + 2x_0 h + h^2 - x_0^2}{h} = \\frac{h(2x_0 + h)}{h} = 2x_0 + h$. Erst **nach dem Kürzen von $h$** lassen wir $h \\to 0$ laufen und erhalten exakt **$f\'(x_0) = 2x_0$**!',
              analogy: 'Wenn du extrem tief in eine glatte Kurve hineinzoomst, sieht jeder winzige Ausschnitt irgendwann aus wie eine gerade Linie — genau das ist die Tangente.',
              takeaway: 'Die Ableitung $f\'(x_0)$ ist der Grenzwert der Sekantensteigung für $h \\to 0$ und gibt die exakte Steigung der Tangente im Punkt $x_0$ an.',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'gap',
                prompt: 'Im Punkt $x_0 = 3$ hat die Parabel $f(x) = x^2$ die exakte Tangentensteigung $f\'(3) = {{1}}$.',
                answer: ['6'],
                options: ['3', '6', '9', '12'],
                why: 'Mit $f\'(x_0) = 2x_0$ ergibt sich $f\'(3) = 2 \\cdot 3 = 6$.',
              },
            },
            {
              title: 'Wann existiert keine Tangente? Stetigkeit vs. Differenzierbarkeit',
              text: 'Existiert der Grenzwert $f\'(x_0)$ — und zwar mit **demselben** Ergebnis für $h \\to 0^+$ (von rechts) und $h \\to 0^-$ (von links) —, heißt $f$ an der Stelle $x_0$ **differenzierbar**. Jede differenzierbare Funktion ist dort automatisch **stetig** (ohne glatte Verbindung kann es keine Tangente geben). Aber die Umkehrung gilt **nicht**! Das Paradebeispiel ist die Betragsfunktion **$f(x) = |x|$** im Ursprung $x_0 = 0$: Sie ist lückenlos stetig, hat aber einen scharfen **Knick**. Von links beträgt die Steigung stets $-1$, von rechts stets $+1$ — eine eindeutige Tangente gibt es dort nicht!',
              analogy: 'Ein glatter Straßenbogen ist überall differenzierbar; eine spitze Dachfirst-Kante ist zwar lückenlos (stetig), aber man kann oben kein Brett eindeutig als Tangente anlegen.',
              takeaway: 'Differenzierbarkeit ist strenger als Stetigkeit: Jede differenzierbare Funktion ist stetig, doch scharfe Knicke (wie $|x|$ bei $0$) sind stetig ohne Ableitung.',
              contrast: {
                myth: 'Wenn man eine Funktion ohne Absetzen zeichnen kann (stetig), kann man sie auch an jedem Punkt ableiten.',
                reality: 'Nein! Sobald die Kurve einen Knick (z. B. $|x|$ bei $x = 0$) oder eine senkrechte Tangente (z. B. $\\sqrt[3]{x}$ bei $x = 0$) besitzt, existiert keine endliche Ableitung.',
                why: 'Differenzierbarkeit bedeutet nicht nur „zusammenhängend“, sondern „lokal glatt“ (links- und rechtsseitige Steigung gleich).',
              },
              check: {
                type: 'tf',
                statement: 'Die Funktion $f(x) = |x|$ ist an der Stelle $x = 0$ sowohl stetig als auch differenzierbar.',
                answer: false,
                why: 'Sie ist zwar stetig bei $x = 0$, aber wegen des Knicks (Steigung links $-1$, rechts $+1$) dort **nicht** differenzierbar.',
              },
            },
          ],
          figures: [
            {
              caption: 'Interaktive Visualisierung: Tangente, Steigungsdreieck Δy/Δx und waagerechter Hochpunkt (klicke die Zustände Steigend / Gipfel / Fallend durch!).',
              diagram: {
                type: 'preset',
                preset: 'ableitung',
                title: 'Ableitung als Tangentensteigung',
              },
            },
            {
              caption: 'Die Parabel f(x) = x² und ihre Tangente t(x) = 2x − 1 im Punkt P(1|1) mit Steigung f\'(1) = 2.',
              diagram: {
                type: 'plot',
                title: 'f(x) = x² und Tangente an x₀ = 1',
                x: { label: 'x', min: -1, max: 3 },
                y: { label: 'y', min: -2, max: 6 },
                functions: [
                  { label: 'f(x) = x²', expr: 'x^2' },
                  { label: 'Tangente 2x − 1', expr: '2*x - 1' },
                ],
                points: [{ x: 1, label: 'P(1|1), m = 2' }],
              },
            },
          ],
          example: {
            problem: 'Bestimme für $f(x) = x^2 + 2x$ die Tangentensteigung an $x_0 = 1$ mit der $h$-Methode und stelle die Tangentengleichung auf.',
            steps: [
              'Differenzenquotient aufstellen: $\\frac{f(1 + h) - f(1)}{h} = \\frac{((1 + h)^2 + 2(1 + h)) - (1 + 2)}{h}$.',
              'Zähler ausmultiplizieren: $\\frac{(1 + 2h + h^2 + 2 + 2h) - 3}{h} = \\frac{4h + h^2}{h}$.',
              '$h$ ausklammern und für $h \\neq 0$ kürzen: $\\frac{h(4 + h)}{h} = 4 + h$.',
              'Grenzwert bilden: $f\'(1) = \\lim_{h \\to 0} (4 + h) = 4$.',
              'Tangentengleichung $t(x) = f\'(x_0)(x - x_0) + f(x_0)$: mit $f(1) = 3$ folgt $t(x) = 4(x - 1) + 3 = 4x - 1$.',
            ],
            answer: 'Tangentensteigung $f\'(1) = 4$, Tangente $t(x) = 4x - 1$.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum darf man im Term $\\frac{4h + h^2}{h}$ erst nach dem Ausklammern von $h$ gegen $0$ gehen lassen?',
              options: [
                'Vorher stünde 0/0 da — erst nach dem Kürzen von h ist das Einsetzen von h = 0 erlaubt',
                'Weil 4h sonst verschwindet',
                'Weil h immer mindestens 1 sein muss',
              ],
              correct: 0,
              explain: 'Das Herausfaktorisieren und Kürzen von $h$ behebt die hebbare $\\frac{0}{0}$-Lücke des Differenzenquotienten!',
            },
            whatIf: {
              question: 'Wie lautet die Tangentensteigung an der Stelle $x_0 = -1$?',
              answer: 'Allgemein gilt $f\'(x_0) = 2x_0 + 2$, also $f\'(-1) = 0$ — genau dort liegt der waagerechte Scheitelpunkt der Parabel!',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'h-Methode live: Differenzenquotient von f(x) = x²',
              expr: '((x0 + h)^2 - x0^2) / h',
              vars: [
                { name: 'x0', label: 'Stelle x₀', min: -3, max: 4, step: 0.5, value: 2, unit: '' },
                { name: 'h', label: 'Schrittweite h', min: 0.01, max: 2, step: 0.01, value: 1, unit: '' },
              ],
              plot: 'h',
              result: { label: 'Sekantensteigung', unit: '' },
              ask: 'Verkleinere h Richtung 0,01 und beobachte, wie die Sekantensteigung exakt gegen 2·x₀ wandert!',
            },
            {
              type: 'geo',
              mode: 'triangle',
              ask: 'Untersuche im Geometrie-Labor das Steigungsdreieck aus horizontaler Kathete Δx und vertikaler Kathete Δy.',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Ein Stein fällt gemäß $s(t) = 5t^2$ (Strecke in Metern, Zeit in Sekunden). Berechne seine **Durchschnittsgeschwindigkeit** (in m/s) im Zeitintervall $[1,\\; 3]$.',
              answer: { type: 'number', value: '20', tolerance: 0 },
              hints: ['Berechne $s(3) = 5 \\cdot 9$ und $s(1) = 5 \\cdot 1$ und teile die Differenz durch $3 - 1 = 2$.'],
              steps: ['$\\frac{s(3) - s(1)}{3 - 1} = \\frac{45 - 5}{2} = \\frac{40}{2} = 20\\,\\text{m/s}$.'],
            },
            {
              type: 'hotspot',
              afterBite: 0,
              level: 1,
              prompt: 'Klicke in der Ableitungs-Grafik das **Steigungsdreieck $\\Delta y / \\Delta x$** an, aus dem im Grenzwert $\\Delta x \\to 0$ die Ableitung entsteht.',
              diagram: {
                type: 'preset',
                preset: 'ableitung',
                title: 'Ableitung als Tangentensteigung',
              },
              targetId: 'steigung',
              hints: ['Suche das farbige Dreieck mit den Beschriftungen Δx und Δy direkt unter der Tangente.'],
              explain: 'Das Steigungsdreieck visualisiert den Differenzenquotienten $\\Delta y / \\Delta x$; schrumpft es auf null, bleibt die reine Tangentensteigung $f\'(x_0)$ übrig.',
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Lass die Sekante zur Tangente schrumpfen! Für $f(x) = x^2$ an $x_0 = 3$ beträgt die exakte Tangentensteigung $6$. Verkleinere die Schrittweite $h$, bis der Differenzenquotient $\\frac{(3 + h)^2 - 9}{h}$ unter **6,2** fällt!',
              expr: '((3 + h)^2 - 9) / h',
              vars: [{ name: 'h', label: 'Intervallbreite h', min: 0.05, max: 2, step: 0.05, init: 1.5 }],
              result: { label: 'Sekantensteigung', unit: '' },
              plot: { xVar: 'h', min: 0.05, max: 2 },
              goal: { kind: 'below', value: 6.2, claim: 'Drücke die Sekantensteigung unter 6,2 (Grenzwert = 6)!' },
              predictFirst: {
                q: 'Auf welchen einfachen Ausdruck vereinfacht sich $\\frac{(3 + h)^2 - 9}{h}$ nach dem Kürzen von $h$?',
                options: ['6 + h', '3 + h', '9 + 6h'],
                correct: 0,
              },
              hints: ['Wähle $h < 0{,}2$, z. B. $h = 0{,}1$ — dann liegt die Sekantensteigung bei $6{,}1$.'],
              explain: 'Da $\\frac{(3+h)^2 - 9}{h} = 6 + h$, gilt für jedes $h < 0{,}2$ ein Wert unter $6{,}2$ — im Grenzwert $h \\to 0$ exakt $6$.',
            },
            {
              type: 'order',
              afterBite: 1,
              level: 2,
              prompt: 'Bringe die 4 Schritte der $h$-Methode zur Berechnung von $f\'(x_0)$ für $f(x) = x^2$ in die logische Reihenfolge.',
              items: [
                'Differenzenquotient aufstellen: ((x₀ + h)² − x₀²) / h',
                'Zähler binomisch ausmultiplizieren und x₀² wegheben: (2x₀h + h²) / h',
                'h ausklammern und für h ≠ 0 kürzen: 2x₀ + h',
                'Grenzwert h → 0 bilden: f\'(x₀) = 2x₀',
              ],
              hints: ['Erst aufstellen, dann ausmultiplizieren, dann $h$ kürzen und ganz zum Schluss $h \\to 0$ setzen!'],
            },
            {
              type: 'calc',
              level: 3,
              problem: 'Boss-Check: Welche Aussage beschreibt den Zusammenhang zwischen **Stetigkeit** und **Differenzierbarkeit** an einer Stelle $x_0$ korrekt?',
              answer: {
                type: 'choice',
                value: 'Differenzierbarkeit garantiert Stetigkeit, aber Stetigkeit allein garantiert keine Differenzierbarkeit (z. B. Knick bei |x|).',
                options: [
                  'Differenzierbarkeit garantiert Stetigkeit, aber Stetigkeit allein garantiert keine Differenzierbarkeit (z. B. Knick bei |x|).',
                  'Stetigkeit und Differenzierbarkeit bedeuten immer exakt dasselbe.',
                  'Stetigkeit garantiert Differenzierbarkeit, aber nicht umgekehrt.',
                  'Eine Funktion kann an einer Sprungstelle differenzierbar sein.',
                ],
              },
              hints: ['Denke an die Betragsfunktion $f(x) = |x|$ im Punkt $x = 0$: Ist sie stetig? Hat sie dort eine eindeutige Tangente?'],
              steps: [
                'Existiert $f\'(x_0)$, muss $f(x) - f(x_0) \\to 0$ gehen, also ist $f$ automatisch stetig.',
                'Umgekehrt ist $|x|$ bei $0$ stetig, hat aber links Steigung $-1$ und rechts $+1$ → nicht differenzierbar.',
              ],
            },
          ],
        }),
      },
    ],
    test: makeSet('smat-st1-test', now, {
      kind: 'math',
      topic: 'Stufentest Stufe 1: Funktionen, Folgen & Grenzwerte',
      intro: '5 kompakte Prüfungsaufgaben zu Transformationen, geometrischen Reihen, Grenzwerten, Definitionslücken und dem Differenzenquotienten!',
      tasks: [
        {
          type: 'calc',
          problem: 'Die Normalparabel $f(x) = x^2$ wird um $3$ nach rechts verschoben, um Faktor $2$ vertikal gestreckt und um $4$ nach unten verschoben: $g(x) = 2(x - 3)^2 - 4$. Berechne $g(1)$.',
          answer: { type: 'number', value: '4', tolerance: 0 },
          hints: ['Setze $x = 1$ in $2(x - 3)^2 - 4$ ein: $(-2)^2 = 4$.'],
          steps: ['$g(1) = 2 \\cdot (1 - 3)^2 - 4 = 2 \\cdot 4 - 4 = 4$.'],
        },
        {
          type: 'calc',
          problem: 'Berechne den exakten Wert der unendlichen geometrischen Reihe $\\sum_{k=0}^{\\infty} 9 \\cdot \\left(\\frac{1}{4}\\right)^k$.',
          answer: { type: 'number', value: '12', tolerance: 0.01 },
          hints: ['Wende $\\frac{a_0}{1 - q}$ mit $a_0 = 9$ und $q = 0{,}25$ an.'],
          steps: ['$\\frac{9}{1 - 0{,}25} = \\frac{9}{0{,}75} = 12$.'],
        },
        {
          type: 'calc',
          problem: 'Bestimme den Grenzwert an der hebbaren Lücke: $\\lim_{x \\to 4} \\frac{x^2 - 16}{x - 4}$.',
          answer: { type: 'number', value: '8', tolerance: 0 },
          hints: ['Kürze $(x - 4)$ nach der 3. binomischen Formel.'],
          steps: ['$\\frac{(x - 4)(x + 4)}{x - 4} = x + 4 \\xrightarrow{x \\to 4} 8$.'],
        },
        {
          type: 'calc',
          problem: 'Für $f(x) = x^2 + 3x$ berechne die mittlere Änderungsrate (Differenzenquotient) auf dem Intervall $[0,\\; 2]$.',
          answer: { type: 'number', value: '5', tolerance: 0 },
          hints: ['Berechne $\\frac{f(2) - f(0)}{2 - 0}$ mit $f(2) = 4 + 6 = 10$ und $f(0) = 0$.'],
          steps: ['$\\frac{10 - 0}{2 - 0} = 5$.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 1 sind mathematisch **richtig**?',
          options: [
            'Die Funktion $f(x) = \\frac{10x^2 - 3}{5x^2 + 1}$ hat für $x \\to \\infty$ die waagerechte Asymptote $y = 2$.',
            'Die Eulersche Zahl ist der Grenzwert $e = \\lim_{n\\to\\infty}(1 + 1/n)^n \\approx 2{,}71828$.',
            'Jede differenzierbare Funktion ist an derselben Stelle auch stetig.',
            'Die harmonische Reihe $\\sum_{n=1}^{\\infty} \\frac{1}{n}$ konvergiert gegen $e$.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Konvergiert oder divergiert die harmonische Reihe?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 1: Analyse eines Temperatur- & Abkühlungsmodells',
      brief: 'Ein Industrie-Ofen kühlt nach dem Abschalten nach dem Modell $T(t) = 20 + 180 \\cdot e^{-0{,}2 t}$ ab ($t \\ge 0$ in Minuten, $T$ in °C). Parallel prüfst du eine Kalibrierungs-Korrekturfunktion $K(x) = \\frac{x^2 - 4}{x - 2}$. Erstelle eine vollständige mathematische Kurzanalyse!',
      steps: [
        'Deute alle Transformationen in $T(t) = 20 + 180 \\cdot e^{-0{,}2 t}$ ausgehend von $e^t$ (Starttemperatur $T(0)$, Faktor $180$, negatives Vorzeichen im Exponenten, Verschiebung $+20$).',
        'Bestimme den Langzeit-Grenzwert $\\lim_{t \\to \\infty} T(t)$ und interpretiere ihn physikalisch als waagerechte Asymptote.',
        'Berechne die mittlere Abkühlungsrate (Differenzenquotient in °C/min) in den ersten 5 Minuten $[0,\\; 5]$ (nutze $e^{-1} \\approx 0{,}368$) und erkläre qualitativ, warum die momentane Abkühlungsrate bei $t = 0$ betragsmäßig noch größer ist.',
        'Klassifiziere die Definitionslücke von $K(x) = \\frac{x^2 - 4}{x - 2}$ bei $x = 2$ und gib an, wie $K(2)$ definiert werden muss, damit $K$ überall stetig wird.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Deutung aller Parameter & Transformationen in T(t) inkl. Startwert T(0) = 200 °C', points: 3 },
        { criterion: 'Korrekter Grenzwert lim T(t) = 20 °C mit physikalischer Deutung (Raumtemperatur / Asymptote)', points: 2 },
        { criterion: 'Korrekter Differenzenquotient auf [0, 5] (≈ −22,75 °C/min) und schlüssiger Vergleich zur Momentanrate', points: 3 },
        { criterion: 'Korrekte Klassifikation als hebbare Lücke mit stetiger Ergänzung K(2) = 4', points: 2 },
      ],
      starter: '1. Transformationen & Startwert T(0):\n...\n\n2. Langzeit-Grenzwert (t → ∞):\n...\n\n3. Mittlere Abkühlungsrate auf [0, 5] vs. Momentanrate bei t = 0:\n...\n\n4. Stetigkeitsprüfung für K(x) bei x = 2:\n...',
      solution:
        '1. Transformationen: Ausgehend von e^t spiegelt das Minus im Exponenten an der y-Achse (Zerfall statt Wachstum), der Faktor 0,2 streckt horizontal um Faktor 5 (langsamerer Zerfall), der äußere Faktor 180 streckt vertikal (Temperaturdifferenz zur Umgebung) und +20 verschiebt alles um 20 °C nach oben. Starttemperatur: T(0) = 20 + 180·1 = 200 °C.\n2. Grenzwert: Für t → ∞ gilt e^(-0,2t) → 0, also lim T(t) = 20 °C (waagerechte Asymptote y = 20 = Umgebungstemperatur).\n3. Differenzenquotient: T(5) = 20 + 180·e^(-1) ≈ 20 + 66,24 = 86,24 °C. Mittlere Rate: (86,24 − 200) / (5 − 0) ≈ −22,75 °C/min. Da die Exponentialkurve anfangs am steilsten abfällt und dann immer flacher wird, ist die momentane Tangentensteigung bei t = 0 (exakt −36 °C/min) deutlich steiler als der 5-Minuten-Schnitt.\n4. Korrekturfunktion K(x): Bei x = 2 entsteht 0/0. Durch Faktorisieren K(x) = (x−2)(x+2)/(x−2) = x + 2 (für x ≠ 2) zeigt sich eine hebbare Lücke mit lim_{x→2} K(x) = 4. Setzt man K(2) := 4, wird K überall stetig.',
    },
  };

  /* ============================================================================
     STUFE 2: DIFFERENZIALRECHNUNG & KURVENDISKUSSION
     ============================================================================ */

  const s2: Stage = {
    id: 'smat-st2',
    name: 'Stufe 2: Differenzialrechnung & Kurvendiskussion',
    goal: 'Alle Ableitungsregeln (Potenz-, Produkt-, Quotienten-, Kettenregel & spezielle Funktionen) sowie L’Hôpital fehlerfrei anwenden, Kurven vollständig diskutieren und reale Extremwertprobleme optimieren.',
    sheet: `# Höhere Mathematik Stufe 2 – Spickzettel

- **Basis-Ableitungsregeln:**
  - **Konstantenregel:** $(c)' = 0$
  - **Potenzregel:** $(x^n)' = n \\cdot x^{n-1}$ (gilt für alle $n \\in \\mathbb{R}$, auch Brüche & negative Exponenten!)
  - **Faktor- & Summenregel:** $(c \\cdot f)' = c \\cdot f'$, $\\;(f \\pm g)' = f' \\pm g'$
  - **Produktregel:** $(u \\cdot v)' = u' \\cdot v + u \\cdot v'$ (niemals nur $u' \\cdot v'$!)
  - **Quotientenregel:** $\\left(\\frac{u}{v}\\right)' = \\frac{u' \\cdot v - u \\cdot v'}{v^2}$ (*„NAZ minus ZAN durch Nenner zum Quadrat“*)
- **Kettenregel & Spezielle Ableitungen:**
  - **Kettenregel:** $(f(g(x)))' = f'(g(x)) \\cdot g'(x)$ (*„äußere Ableitung mal innere Ableitung“*)
  - $(e^x)' = e^x \\quad\\Rightarrow\\quad (e^{g(x)})' = e^{g(x)} \\cdot g'(x)$
  - $(\\ln x)' = \\frac{1}{x} \\quad\\Rightarrow\\quad (\\ln(g(x)))' = \\frac{g'(x)}{g(x)}$
  - $(\\sin x)' = \\cos x$, $\\;(\\cos x)' = -\\sin x$, $\\;(\\tan x)' = \\frac{1}{\\cos^2 x}$
- **Regel von L’Hôpital:**
  - **Nur** bei unbestimmten Ausdrücken $\\frac{0}{0}$ oder $\\frac{\\pm\\infty}{\\pm\\infty}$ erlaubt!
  - $\\lim_{x\\to x_0} \\frac{f(x)}{g(x)} = \\lim_{x\\to x_0} \\frac{f'(x)}{g'(x)}$ (Zähler und Nenner **getrennt** ableiten — keine Quotientenregel!).
- **Kurvendiskussion — das 3-Ebenen-System ($f, f', f''$):**
  - **Monotonie:** $f'(x) > 0 \\Rightarrow$ streng monoton steigend; $f'(x) < 0 \\Rightarrow$ streng monoton fallend.
  - **Extremstellen:** Notwendig: $f'(x_0) = 0$. Hinreichend: $f''(x_0) < 0 \\Rightarrow$ **Hochpunkt**; $f''(x_0) > 0 \\Rightarrow$ **Tiefpunkt** (alternativ Vorzeichenwechsel von $f'$!).
  - **Krümmung:** $f''(x) > 0 \\Rightarrow$ **Linkskrümmung** (konvex, „Smiley“); $f''(x) < 0 \\Rightarrow$ **Rechtskrümmung** (konkav).
  - **Wendepunkt:** Notwendig: $f''(x_W) = 0$. Hinreichend: $f'''(x_W) \\neq 0$ (bzw. VZW von $f''$). Gilt zusätzlich $f'(x_W) = 0$, liegt ein **Sattelpunkt** vor.
- **Extremwertprobleme (5 Schritte):**
  1. Zielfunktion aufstellen → 2. Nebenbedingung nach einer Variablen auflösen → 3. Einsetzen → 4. $f'(x) = 0$ & $f''(x)$ prüfen → 5. **Randwerte** des zulässigen Intervalls vergleichen!`,
    lessons: [
      /* ---------- Lektion 5 ---------- */
      {
        id: 'smat-l5',
        title: 'Ableitungsregeln sicher beherrschen',
        goal: 'Potenz-, Faktor-, Summen-, Produkt- und Quotientenregel zügig, fehlerfrei und strategisch geschickt auf Polynome, Produkte und Brüche anwenden.',
        set: makeSet('smat-l5-set', now, {
          kind: 'math',
          topic: 'Potenz-, Produkt- & Quotientenregel',
          intro: 'Niemand möchte jedes Mal die mühsame h-Methode durchrechnen. Mit fünf präzisen Handwerksregeln leitest du selbst komplexe Terme in Sekunden ab!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Werkzeugkasten für die Differenzial-Werkstatt',
            role: 'Angewandte:r Mathematiker:in',
            setting: 'In einem Modell für Produktionskosten, Energieflüsse und Signalverhältnisse tauchen Polynome, Produkte und Brüche auf — du brauchst jederzeit die exakte Änderungsrate.',
            goal: 'Alle fünf Grundregeln sicher unterscheiden, die Produktregel-Falle vermeiden und Quotienten fehlerfrei ableiten.',
          },
          glossary: [
            { term: 'Potenzregel', def: 'Für jede reelle Hochzahl $n$: $(x^n)\' = n \\cdot x^{n-1}$ — Exponent nach vorn ziehen und um 1 vermindern.' },
            { term: 'Linearität der Ableitung', def: 'Konstante Faktoren bleiben stehen, Summen und Differenzen werden gliedweise abgeleitet: $(a f + b g)\' = a f\' + b g\'$.' },
            { term: 'Produktregel', def: 'Bei Produkten zweier Funktionen $u(x) \\cdot v(x)$: $(u \\cdot v)\' = u\'v + uv\'$.' },
            { term: 'Quotientenregel', def: 'Bei Brüchen $\\frac{u(x)}{v(x)}$: $\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}$.' },
          ],
          hook: {
            title: 'Erst tippen: Ist die Ableitung von $x^2 \\cdot x^3$ gleich $2x \\cdot 3x^2$?',
            text: 'Wir wissen $x^2 \\cdot x^3 = x^5$, und dessen Ableitung ist nach der Potenzregel $5x^4$. Was passiert, wenn man naiv jeden Faktor einzeln ableitet und multipliziert: $(x^2)\' \\cdot (x^3)\' = 2x \\cdot 3x^2$?',
            analogy: 'Wenn ein Rechteck gleichzeitig länger UND breiter wird, wächst die Fläche um zwei Streifen (Längenänderung × Breite PLUS Länge × Breitenänderung) — nicht nur um die winzige Ecke!',
            check: {
              type: 'choice',
              q: 'Was liefert der naive Versuch $(x^2)\' \\cdot (x^3)\' = 2x \\cdot 3x^2$ im Vergleich zur echten Ableitung $5x^4$?',
              options: [
                'Er liefert $6x^3 \\neq 5x^4$ — man darf Produkte NICHT einfach faktorweise ableiten!',
                'Er liefert exakt $5x^4$ — faktorweises Ableiten klappt immer',
                'Er liefert $5x^5$',
              ],
              correct: 0,
              why: 'Genau deshalb brauchen wir die Produktregel: $u\'v + uv\' = 2x \\cdot x^3 + x^2 \\cdot 3x^2 = 2x^4 + 3x^4 = 5x^4$!',
            },
          },
          bites: [
            {
              title: 'Potenz-, Faktor- & Summenregel: Das schnelle Fundament',
              text: 'Die **Potenzregel** ist dein Arbeitspferd: Ziehe den Exponenten **$n$** nach vorn und verringere ihn um $1$: **$(x^n)\' = n \\cdot x^{n-1}$**. Das Beste daran: Sie funktioniert nicht nur für $x^3 \\to 3x^2$, sondern genauso für **Wurzeln** ($\\sqrt{x} = x^{1/2} \\to \\frac{1}{2}x^{-1/2} = \\frac{1}{2\\sqrt{x}}$) und **Kehrwerte** ($\\frac{1}{x} = x^{-1} \\to -x^{-2} = -\\frac{1}{x^2}$)! Zusammen mit der **Faktorregel** (konstante Vorfaktoren bleiben kleben: $(5x^3)\' = 15x^2$), der **Konstantenregel** (allein stehende Konstanten haben Steigung $0$) und der **Summenregel** (Summanden getrennt ableiten) knackst du jedes Polynom im Kopf.',
              analogy: 'Ein konstanter Vorfaktor skaliert jede Steigung wie ein Hebel; eine addierte Konstante hebt nur die gesamte Landschaft hoch, ändert aber nirgends die Steilheit der Straße.',
              takeaway: 'Schreibe Wurzeln und Brüche mit $x$ im Nenner erst als Potenz $x^n$ um — dann erledigt $(x^n)\' = n x^{n-1}$ fast alles im Handumdrehen.',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Wie lautet die Ableitung von $f(x) = \\frac{3}{x^2} = 3x^{-2}$?',
                options: ['$-6x^{-3} = -\\frac{6}{x^3}$', '$-6x^{-1} = -\\frac{6}{x}$', '$6x^{-3} = \\frac{6}{x^3}$'],
                correct: 0,
                why: 'Exponent $-2$ nach vorn ($3 \\cdot (-2) = -6$) und Exponent um $1$ senken ($-2 - 1 = -3$) → $-6x^{-3}$.',
              },
            },
            {
              title: 'Die Produktregel: Zwei Faktoren, zwei Änderungsbeiträge',
              text: 'Stell dir ein Rechteck mit zeitabhängiger Breite $u(x)$ und Höhe $v(x)$ vor. Seine Fläche ist $A(x) = u(x) \\cdot v(x)$. Wächst $x$ um ein winziges Stück, dehnt sich sowohl die Breite (Streifen $u\' \\cdot v$) als auch die Höhe (Streifen $u \\cdot v\'$). Zusammen ergibt das die **Produktregel**: $$(u \\cdot v)\' = u\' \\cdot v + u \\cdot v\'$$ Merksatz: *„Erster abgeleitet mal zweiter unverändert PLUS erster unverändert mal zweiter abgeleitet.“* Sie ist zwingend nötig, sobald **beide** Faktoren ein $x$ enthalten (z. B. $x^2 \\cdot e^x$ oder $x \\cdot \\sin(x)$ mit $(\\sin(x))\' = \\cos(x)$) — nicht jedoch bei einem reinen Zahlenfaktor wie $7 \\cdot e^x$!',
              analogy: 'Wie bei einer Team-Wachstumsrate: Dein Umsatz (Preis × Stückzahl) ändert sich durch Preisänderung bei alter Stückzahl PLUS alten Preis bei Stückzahländerung.',
              takeaway: 'Enthalten beide Faktoren eines Produkts die Variable $x$, gilt immer $(u \\cdot v)\' = u\'v + uv\'$ — niemals $u\' \\cdot v\'$.',
              contrast: {
                myth: 'Bei $f(x) = x^2 \\cdot e^x$ leite ich einfach beide Teile ab und multipliziere: $f\'(x) = 2x \\cdot e^x$.',
                reality: 'Falsch! Mit Produktregel gilt $u = x^2, u\' = 2x, v = e^x, v\' = e^x$, also $f\'(x) = 2x\\cdot e^x + x^2\\cdot e^x = (2x + x^2)e^x$.',
                why: 'Der zweite Summand $x^2 e^x$ geht beim naiven Ableiten komplett verloren.',
              },
              labIndex: 1,
              check: {
                type: 'tf',
                statement: 'Für $f(x) = x \\cdot \\sin(x)$ lautet die Ableitung $f\'(x) = \\sin(x) + x \\cdot \\cos(x)$.',
                answer: true,
                why: 'Richtig! $u = x \\Rightarrow u\' = 1$, $v = \\sin(x) \\Rightarrow v\' = \\cos(x)$, also $1 \\cdot \\sin(x) + x \\cdot \\cos(x)$.',
              },
            },
            {
              title: 'Die Quotientenregel: Minuszeichen & Quadrat im Nenner',
              text: 'Steht $x$ sowohl im Zähler $u(x)$ als auch im Nenner $v(x)$, greift die **Quotientenregel**: $$\\left(\\frac{u}{v}\\right)\' = \\frac{u\' \\cdot v - u \\cdot v\'}{v^2}$$ Achte besonders auf die **Reihenfolge beim Minuszeichen**! Vertauschst du $u\'v$ und $uv\'$, dreht sich das gesamte Vorzeichen um. Die bewährte Eselsbrücke lautet **„NAZ minus ZAN durch Nenner zum Quadrat“** (Nenner mal Ableitung Zähler $-$ Zähler mal Ableitung Nenner, geteilt durch $v^2$). Tipp für Profis: Ist der Zähler nur eine Konstante (z. B. $\\frac{5}{x^3}$), spare Zeit und schreibe lieber $5x^{-3}$ statt die Quotientenregel anzuwerfen!',
              analogy: 'Ein größerer Zähler macht einen Bruch größer (+ $u\'v$), ein größerer Nenner macht ihn kleiner (− $uv\'$) — daher das Minus vor dem zweiten Term!',
              takeaway: 'Quotientenregel: $\\frac{u\'v - uv\'}{v^2}$ — zuerst Zähler ableiten, dann Minus, und im Nenner immer $v^2$ (meist nicht ausmultiplizieren!).',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'In der Quotientenregel $\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{{{1}}}$ wird der Nenner stets quadriert.',
                answer: ['v^2', 'v²'],
                options: ['v', 'v^2', 'v\'', 'u^2'],
                why: 'Im Nenner steht immer das Quadrat des ursprünglichen Nenners $v(x)$, also $v^2$ (ohne ihn abzuleiten!).',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 5 zentralen Ableitungsregeln im kompakten Überblick.',
              diagram: {
                type: 'table',
                title: 'Basis-Ableitungsregeln auf einen Blick',
                headers: ['Regel', 'Formel', 'Beispiel'],
                rows: [
                  ['Potenzregel', '(xⁿ)\' = n·xⁿ⁻¹', '(x⁴)\' = 4x³'],
                  ['Faktorregel', '(c·f)\' = c·f\'', '(5x³)\' = 15x²'],
                  ['Summenregel', '(f + g)\' = f\' + g\'', '(x² + 3x)\' = 2x + 3'],
                  ['Produktregel', '(u·v)\' = u\'v + uv\'', '(x·eˣ)\' = (1 + x)eˣ'],
                  ['Quotientenregel', '(u/v)\' = (u\'v − uv\') / v²', '(x/(x+1))\' = 1/(x+1)²'],
                ],
              },
            },
            {
              caption: 'f(x) = x³ − 3x (blau) und ihre Ableitung f\'(x) = 3x² − 3 (rot): Wo f ein Extremum hat, schneidet f\' die x-Achse!',
              diagram: {
                type: 'plot',
                title: 'Funktion f(x) = x³ − 3x und Ableitung f\'(x) = 3x² − 3',
                x: { label: 'x', min: -2.5, max: 2.5 },
                y: { label: 'y', min: -4, max: 6 },
                functions: [
                  { label: 'f(x) = x³ − 3x', expr: 'x^3 - 3*x' },
                  { label: 'f\'(x) = 3x² − 3', expr: '3*x^2 - 3' },
                ],
                points: [
                  { x: -1, label: 'f\'(-1) = 0' },
                  { x: 1, label: 'f\'(1) = 0' },
                ],
              },
            },
          ],
          example: {
            problem: 'Leite $f(x) = \\frac{x^2 + 1}{x - 2}$ mit der Quotientenregel ab und vereinfache den Zähler vollständig.',
            steps: [
              'Identifiziere Zähler und Nenner samt ihren Ableitungen: $u = x^2 + 1 \\Rightarrow u\' = 2x$ und $v = x - 2 \\Rightarrow v\' = 1$.',
              'Setze in $\\frac{u\'v - uv\'}{v^2}$ ein: $f\'(x) = \\frac{2x(x - 2) - (x^2 + 1) \\cdot 1}{(x - 2)^2}$.',
              'Multipliziere den Zähler sauber aus (Achtung Minus-Klammer!): $2x^2 - 4x - x^2 - 1 = x^2 - 4x - 1$.',
              'Lasse den Nenner $(x - 2)^2$ faktorisiert stehen — so bleiben Nullstellen und Vorzeichen sofort sichtbar!',
            ],
            answer: '$f\'(x) = \\frac{x^2 - 4x - 1}{(x - 2)^2}$',
            checkpoint: {
              afterStep: 2,
              question: 'Warum steht im Zähler am Ende $-1$ und nicht $+1$?',
              options: [
                'Weil das Minus der Quotientenregel auf die gesamte Klammer (x² + 1) wirkt',
                'Weil die Ableitung von 1 gleich −1 ist',
                'Weil der Nenner x − 2 negativ ist',
              ],
              correct: 0,
              explain: 'Setze $u$ und $v$ nach dem Minuszeichen **immer** in Klammern: $-(x^2 + 1) = -x^2 - 1$.',
            },
            whatIf: {
              question: 'Welche Regel bräuchtest du stattdessen für $g(x) = \\frac{x^2 + 1}{5}$?',
              answer: 'Nur Faktor- und Summenregel! Da der Nenner eine Konstante ($5$) ist, gilt $g(x) = \\frac{1}{5}x^2 + \\frac{1}{5} \\Rightarrow g\'(x) = \\frac{2}{5}x$.',
            },
          },
          labs: [
            {
              type: 'function',
              expr: '3*a*x^2 + 2*b*x + c',
              params: { a: 1, b: 0, c: -3 },
              min: -3,
              max: 3,
              ask: 'Dies ist die Ableitung f\'(x) von a·x³ + b·x² + c·x. Verändere c und beobachte, wann die Nullstellen von f\' verschwinden!',
            },
            {
              type: 'formula',
              title: 'Produktregel-Check: f\'(t) = (2t + t²)·eᵗ für f(t) = t²·eᵗ',
              expr: '(2*t + t^2) * exp(t)',
              vars: [{ name: 't', label: 'Stelle t', min: -3, max: 2, step: 0.1, value: 0, unit: '' }],
              plot: 't',
              result: { label: 'Steigung f\'(t)', unit: '' },
              ask: 'Finde am Graphen die beiden Stellen t, an denen die Ableitung f\'(t) genau 0 ist (t = 0 und t = −2)!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Leite das Polynom $f(x) = 4x^3 - 5x^2 + 7x - 9$ ab. Gib den Term $f\'(x)$ ein (z. B. `12*x^2 - 10*x + 7`).',
              answer: { type: 'expr', value: '12*x^2 - 10*x + 7' },
              hints: ['Wende auf jeden Summanden die Potenz- und Faktorregel an; die Konstante $-9$ fällt weg.'],
              steps: ['$(4x^3)\' = 12x^2$, $(-5x^2)\' = -10x$, $(7x)\' = 7$, $(-9)\' = 0$ → $f\'(x) = 12x^2 - 10x + 7$.'],
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Berechne mit der Produktregel den Wert $f\'(2)$ für $f(x) = x^2 \\cdot (3x - 1)$.',
              answer: { type: 'number', value: '32', tolerance: 0 },
              hints: ['$u = x^2, u\' = 2x$ und $v = 3x - 1, v\' = 3$. Setze danach $x = 2$ ein.'],
              steps: ['$f\'(x) = 2x(3x - 1) + x^2 \\cdot 3 = 6x^2 - 2x + 3x^2 = 9x^2 - 2x$.', '$f\'(2) = 9 \\cdot 4 - 4 = 32$.'],
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'In dieser Ableitung von $f(x) = x^3 \\cdot \\cos(x)$ hat sich ein typischer Fehler eingeschlichen. Wo liegt er?',
              steps: [
                'Schritt 1: Zerlege das Produkt in $u(x) = x^3$ und $v(x) = \\cos(x)$.',
                'Schritt 2: Bilde die Einzelableitungen $u\'(x) = 3x^2$ und $v\'(x) = -\\sin(x)$.',
                'Schritt 3: Multipliziere die beiden Ableitungen: $f\'(x) = 3x^2 \\cdot (-\\sin(x)) = -3x^2 \\sin(x)$.',
              ],
              errorIndex: 2,
              fixes: [
                'Produktregel anwenden: $f\'(x) = u\'v + uv\' = 3x^2 \\cos(x) - x^3 \\sin(x)$!',
                'Die Ableitung von $\\cos(x)$ ist $+\\sin(x)$, nicht $-\\sin(x)$.',
                'Die Ableitung von $x^3$ ist $3x^3$.',
              ],
              correctFix: 0,
              hints: ['Wurde hier $u\'v + uv\'$ oder fälschlich $u\' \\cdot v\'$ gerechnet?'],
              explain: 'Bei einem Produkt zweier Funktionen mit $x$ gilt stets $(u \\cdot v)\' = u\'v + uv\'$.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jede Funktion der **effizientesten** Ableitungsregel zu.',
              groups: ['Potenz-/Summenregel (reicht!)', 'Produktregel', 'Quotientenregel'],
              items: [
                { text: '$f(x) = 5x^4 - \\frac{2}{x}$', group: 0 },
                { text: '$g(x) = x^2 \\cdot \\ln(x)$', group: 1 },
                { text: '$h(x) = \\frac{x + 3}{x^2 + 1}$', group: 2 },
                { text: '$k(x) = \\frac{x^3}{7}$', group: 0 },
                { text: '$m(x) = e^x \\cdot \\sin(x)$', group: 1 },
              ],
              hints: ['Konstanten im Nenner (wie $/7$) brauchen keine Quotientenregel; Produkte zweier $x$-Terme brauchen die Produktregel.'],
            },
            {
              type: 'calc',
              level: 3,
              problem: 'Boss-Check (Quotientenregel): Bestimme für $f(x) = \\frac{2x}{x + 1}$ die exakte Ableitung $f\'(1)$ an der Stelle $x = 1$.',
              answer: { type: 'number', value: '0.5', tolerance: 0.005 },
              hints: ['$u = 2x \\Rightarrow u\' = 2$, $v = x + 1 \\Rightarrow v\' = 1$. Berechne $\\frac{u\'v - uv\'}{v^2}$ bei $x = 1$.'],
              steps: ['$f\'(x) = \\frac{2(x + 1) - 2x \\cdot 1}{(x + 1)^2} = \\frac{2}{(x + 1)^2}$.', '$f\'(1) = \\frac{2}{(1 + 1)^2} = \\frac{2}{4} = 0{,}5$.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 6 ---------- */
      {
        id: 'smat-l6',
        title: 'Kettenregel & Spezielle Ableitungen',
        goal: 'Verschachtelte Funktionen wie e^(g(x)), ln(g(x)) und sin(g(x)) mit der Kettenregel zerlegen und unbestimmte Grenzwerte (0/0, ∞/∞) mit der Regel von L’Hôpital auflösen.',
        set: makeSet('smat-l6-set', now, {
          kind: 'math',
          topic: 'Kettenregel, e^g(x), ln(g(x)) & L’Hôpital',
          intro: 'In der Realität stecken Funktionen fast immer ineinander — wie Zwiebelschalen: $e^{-0{,}5x^2}$, $\\sin(3x)$ oder $\\ln(x^2 + 1)$. Die Kettenregel schält sie Schicht für Schicht!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Zwiebelschalen-Code & 0/0-Grenzwert-Knacker',
            role: 'Signal- & Wachstums-Analytiker:in',
            setting: 'Bei der Analyse gedämpfter Schwingungen und schneller $0/0$-Grenzwerte tauchen verschachtelte Funktionen auf. Vergisst du den inneren Faktor, liegen sämtliche Geschwindigkeiten daneben!',
            goal: 'Innere und äußere Funktion sicher trennen, $e^{g(x)}$, $\\ln(g(x))$ und $\\sin(g(x))$ im Schlaf ableiten und L’Hôpital nur dort anwenden, wo er erlaubt ist.',
          },
          glossary: [
            { term: 'Verkettung f(g(x))', def: 'Hintereinanderausführung zweier Funktionen: Zuerst wirkt die innere Funktion $u = g(x)$, darauf dann die äußere Funktion $f(u)$.' },
            { term: 'Kettenregel', def: '$(f(g(x)))\' = f\'(g(x)) \\cdot g\'(x)$ — äußere Ableitung (mit unverändertem Inneren!) multipliziert mit der inneren Ableitung.' },
            { term: 'Logarithmische Ableitung', def: 'Für $f(x) = \\ln(g(x))$ gilt kompakt $f\'(x) = \\frac{g\'(x)}{g(x)}$ („innere Ableitung durch innere Funktion“).' },
            { term: 'Regel von L’Hôpital', def: 'Löst Grenzwerte vom Typ $\\frac{0}{0}$ oder $\\frac{\\infty}{\\infty}$ durch getrenntes Ableiten von Zähler und Nenner: $\\lim \\frac{f}{g} = \\lim \\frac{f\'}{g\'}$.' },
          ],
          hook: {
            title: 'Erst tippen: Wie hängt die Übersetzung eines Fahrrads mit der Kettenregel zusammen?',
            text: 'Wenn sich die Pedale drehen, dreht sich das Kettenblatt 3-mal schneller als deine Füße, und das Hinterrad 2-mal schneller als das Kettenblatt. Wie viel schneller dreht sich das Hinterrad im Vergleich zu deinen Füßen?',
            analogy: 'Änderungsraten in einer Kette von Zahnrädern werden **multipliziert**: $\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}$!',
            check: {
              type: 'choice',
              q: 'Wenn $y$ sich 3-mal so schnell ändert wie $u$, und $u$ sich 2-mal so schnell ändert wie $x$: Wie schnell ändert sich $y$ bezüglich $x$?',
              options: ['$3 + 2 = 5$-mal so schnell', '$3 \\cdot 2 = 6$-mal so schnell', '$3 / 2 = 1{,}5$-mal so schnell'],
              correct: 1,
              why: 'Hintereinandergeschaltete Änderungsraten multiplizieren sich — genau das ist die **Kettenregel** $f\'(g(x)) \\cdot g\'(x)$!',
            },
          },
          bites: [
            {
              title: 'Äußere mal innere Ableitung: Die Kettenregel meistern',
              text: 'In einer verketteten Funktion wie $h(x) = (3x + 1)^5$ arbeitest du wie beim Auspacken eines Pakets: **Innen** steckt $g(x) = 3x + 1$, **außen** die Hülle $f(u) = u^5$. Die **Kettenregel** lautet: $$h\'(x) = f\'(g(x)) \\cdot g\'(x)$$ Leite also zuerst die **äußere Hülle** ab — aber lass das Innere dabei **völlig unangetastet** ($5(3x + 1)^4$)! Danach multiplizierst du mit der **inneren Ableitung** ($g\'(x) = 3$). Ergebnis: $5(3x + 1)^4 \\cdot 3 = 15(3x + 1)^4$. In Leibniz-Schreibweise $\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}$ sieht man sofort, warum die beiden Faktoren multipliziert werden.',
              analogy: 'Wie bei einer russischen Matrjoschka: Erst öffnest du die äußere Figur (die innere bleibt noch ganz), dann multiplizierst du mit dem Effekt der inneren Figur.',
              takeaway: 'Kettenregel = äußere Ableitung (Inneres unverändert lassen!) $\\times$ innere Ableitung $g\'(x)$.',
              pitfall: 'Vergiss niemals das **Nachdifferenzieren** ($\\cdot g\'(x)$) — bei $(2x)^3$ ist die Ableitung $3(2x)^2 \\cdot 2 = 24x^2$, nicht nur $3(2x)^2$!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie lautet die korrekte Ableitung von $f(x) = (5x - 2)^3$?',
                options: ['$3(5x - 2)^2$', '$15(5x - 2)^2$', '$3(5)^2$'],
                correct: 1,
                why: 'Äußere Ableitung $3(5x - 2)^2$ mal innere Ableitung $5$ ergibt $15(5x - 2)^2$.',
              },
            },
            {
              title: 'Die drei Super-Schablonen: e^(g(x)), ln(g(x)) und sin(g(x))',
              text: 'Fast alle Klausur- und Uni-Aufgaben kombinieren die Kettenregel mit diesen drei Spezialfunktionen: (1) **Exponentialfunktion:** Da $(e^u)\' = e^u$ bleibt sie sich selbst treu, multipliziert sich aber mit der inneren Ableitung: **$(e^{g(x)})\' = e^{g(x)} \\cdot g\'(x)$** (z. B. $(e^{-2x})\' = -2e^{-2x}$). (2) **Natürlicher Logarithmus:** Da $(\\ln u)\' = \\frac{1}{u}$, entsteht die elegante Bruch-Schablone **$(\\ln(g(x)))\' = \\frac{g\'(x)}{g(x)}$** (z. B. $(\\ln(x^2 + 1))\' = \\frac{2x}{x^2 + 1}$). (3) **Sinus & Cosinus:** **$\\sin(g(x))\' = \\cos(g(x)) \\cdot g\'(x)$** und **$\\cos(g(x))\' = -\\sin(g(x)) \\cdot g\'(x)$** (Frequenz-Faktor wandert nach vorn!).',
              analogy: 'Bei $e^{kx}$ bleibt der Körper $e^{kx}$ unsterblich und spuckt nur die Steigung $k$ nach vorn; bei $\\ln(g(x))$ teilt man die Änderungsrate $g\'$ durch den Bestand $g$ (relative Wachstumsrate!).',
              takeaway: '$(e^{g})\' = g\' \\cdot e^{g}$, $\\;(\\ln g)\' = \\frac{g\'}{g}$, $\\;(\\sin g)\' = g\' \\cdot \\cos g$ — diese drei Schablonen sparen 80 % Rechenzeit.',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'gap',
                prompt: 'Nach der Kettenregel lautet die Ableitung von $f(x) = e^{4x}$ genau $f\'(x) = {{1}} \\cdot e^{4x}$.',
                answer: ['4'],
                options: ['1', '4', '4x', '1/4'],
                why: 'Die innere Funktion ist $g(x) = 4x$, ihre Ableitung $g\'(x) = 4$ zieht nach vorn.',
              },
            },
            {
              title: 'Regel von L’Hôpital: Der Turbo-Hebel für 0/0 und ∞/∞',
              text: 'Stehst du vor einem kniffligen Grenzwert wie $\\lim_{x \\to 0} \\frac{\\sin(x)}{x}$ oder $\\lim_{x \\to 0} \\frac{e^{3x} - 1}{x}$, versagt das einfache Ausklammern — beides liefert den unbestimmten Ausdruck **$\\frac{0}{0}$**. Hier hilft die **Regel von L’Hôpital**: Wenn Zähler und Nenner **beide gegen $0$** oder **beide gegen $\\pm\\infty$** gehen, darfst du Zähler und Nenner **getrennt ableiten** (Achtung: KEINE Quotientenregel!) und erneut den Grenzwert bilden: $$\\lim_{x\\to x_0} \\frac{f(x)}{g(x)} \\overset{\\text{L’H}}{=} \\lim_{x\\to x_0} \\frac{f\'(x)}{g\'(x)}$$ Beispiel: $\\lim_{x\\to 0} \\frac{\\sin(x)}{x} = \\lim_{x\\to 0} \\frac{\\cos(x)}{1} = 1$!',
              analogy: 'Wenn zwei Läufer gleichzeitig bei 0 starten, entscheidet im allerersten Augenblick das Verhältnis ihrer Startgeschwindigkeiten ($f\'/g\'$), wer wie weit vorn liegt.',
              takeaway: 'L’Hôpital ist **ausschließlich** bei $\\frac{0}{0}$ oder $\\frac{\\pm\\infty}{\\pm\\infty}$ erlaubt — prüfe diese Voraussetzung vor jedem einzelnen Schritt!',
              contrast: {
                myth: 'Man kann L’Hôpital auf jeden beliebigen Bruch-Grenzwert anwenden, um ihn zu vereinfachen.',
                reality: 'Falsch und extrem gefährlich! Bei $\\lim_{x\\to 1} \\frac{x^2 + 1}{x + 1}$ ist der wahre Wert $\\frac{2}{2} = 1$. Blindes L’Hôpital-Ableiten liefert fälschlich $\\frac{2x}{1} \\to 2$!',
                why: 'Weil bei $x = 1$ gar kein $\\frac{0}{0}$ vorliegt, ist L’Hôpital nicht anwendbar — direktes Einsetzen war sofort richtig.',
              },
              labIndex: 1,
              check: {
                type: 'tf',
                statement: 'Auf den Grenzwert $\\lim_{x \\to 0} \\frac{e^x + 1}{x + 2}$ darf man die Regel von L’Hôpital anwenden.',
                answer: false,
                why: 'Bei $x = 0$ ergibt sich $\\frac{1 + 1}{0 + 2} = \\frac{2}{2} = 1$ — kein $\\frac{0}{0}$ und kein $\\frac{\\infty}{\\infty}$, also ist L’Hôpital verboten!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Kettenregel als 4-stufiger Signalfluss von x über u = g(x) zu f\'(g(x)) · g\'(x).',
              diagram: {
                type: 'flow',
                title: 'Kettenregel-Workflow',
                steps: [
                  'Eingabe x',
                  'Innen: u = g(x) & g\'(x)',
                  'Außen: f\'(u) bilden',
                  'Produkt: f\'(g(x)) · g\'(x)',
                ],
              },
            },
            {
              caption: 'Exponentialfunktion e^(0,5x) und ihre Ableitung 0,5·e^(0,5x) sowie ln(x) und 1/x.',
              diagram: {
                type: 'plot',
                title: 'Spezielle Ableitungen: e^(0,5x) und ln(x)',
                x: { label: 'x', min: 0.2, max: 4 },
                y: { label: 'y', min: -1.5, max: 5 },
                functions: [
                  { label: 'e^(0,5x)', expr: 'exp(0.5*x)' },
                  { label: '0,5·e^(0,5x)', expr: '0.5*exp(0.5*x)' },
                  { label: 'ln(x)', expr: 'ln(x)' },
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne mit der Regel von L’Hôpital und der Kettenregel den Grenzwert $\\lim_{x \\to 0} \\frac{e^{3x} - 1 - 3x}{x^2}$.',
            steps: [
              'Voraussetzung prüfen ($x = 0$): Zähler $e^0 - 1 - 0 = 0$, Nenner $0^2 = 0$ → Typ $\\frac{0}{0}$! L’Hôpital ist erlaubt.',
              '1. L’Hôpital-Schritt (Zähler & Nenner getrennt ableiten, Kettenregel für $e^{3x}$): $\\lim_{x\\to 0} \\frac{3e^{3x} - 3}{2x}$.',
              'Erneut prüfen ($x = 0$): Zähler $3\\cdot 1 - 3 = 0$, Nenner $0$ → wieder Typ $\\frac{0}{0}$! Zweiter L’Hôpital-Schritt erlaubt.',
              '2. L’Hôpital-Schritt: $\\lim_{x\\to 0} \\frac{9e^{3x}}{2} = \\frac{9 \\cdot 1}{2} = 4{,}5$.',
            ],
            answer: '$\\frac{9}{2} = 4{,}5$',
            checkpoint: {
              afterStep: 2,
              question: 'Warum durften wir L’Hôpital ein zweites Mal anwenden?',
              options: [
                'Weil der neue Bruch bei x = 0 erneut die unbestimmte Form 0/0 besitzt',
                'Weil man L’Hôpital immer genau zweimal anwendet',
                'Weil der Nenner 2x konstant ist',
              ],
              correct: 0,
              explain: 'Solange nach einem Schritt wieder $\\frac{0}{0}$ oder $\\frac{\\infty}{\\infty}$ entsteht, darf L’Hôpital wiederholt werden — sobald der Ausdruck bestimmt ist, muss man sofort aufhören!',
            },
            whatIf: {
              question: 'Was käme heraus, wenn wir im Zähler $e^{2x} - 1 - 2x$ hätten?',
              answer: 'Zweimaliges Ableiten zieht zweimal den Faktor $2$ heraus: $\\frac{4e^{2x}}{2} \\to 2$.',
            },
          },
          labs: [
            {
              type: 'function',
              expr: 'a * exp(b * x)',
              params: { a: 1, b: 0.5 },
              min: -3,
              max: 4,
              ask: 'Verändere den inneren Faktor b in a·e^(b·x): Bei negativem b kippt Wachstum in exponentiellen Zerfall um, und b skaliert direkt die Steigung!',
            },
            {
              type: 'formula',
              title: 'Kettenregel an Schwingungen: d/dt sin(k·t) = k·cos(k·t)',
              expr: 'k * cos(k * t)',
              vars: [
                { name: 'k', label: 'Kreisfrequenz k', min: 0.5, max: 5, step: 0.5, value: 2, unit: 'rad/s' },
                { name: 't', label: 'Zeit t', min: 0, max: 3.14, step: 0.1, value: 0, unit: 's' },
              ],
              plot: 't',
              result: { label: 'Geschwindigkeit v(t)', unit: 'm/s' },
              ask: 'Beobachte bei t = 0: Verdoppelst du die Frequenz k, verdoppelt sich sofort die maximale Geschwindigkeit v(0) = k!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Leite $f(x) = (2x - 1)^4$ mit der Kettenregel ab und berechne $f\'(1)$.',
              answer: { type: 'number', value: '8', tolerance: 0 },
              hints: ['$f\'(x) = 4(2x - 1)^3 \\cdot 2$. Setze $x = 1$ ein!'],
              steps: ['$f\'(x) = 8(2x - 1)^3 \\Rightarrow f\'(1) = 8 \\cdot (2 - 1)^3 = 8$.'],
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Nutze die Logarithmus-Schablone $(\\ln(g(x)))\' = \\frac{g\'(x)}{g(x)}$ für $f(x) = \\ln(3x^2 + 1)$ und berechne $f\'(1)$.',
              answer: { type: 'number', value: '1.5', tolerance: 0.005 },
              hints: ['Innere Funktion $g(x) = 3x^2 + 1$, innere Ableitung $g\'(x) = 6x$. Setze $x = 1$ ein.'],
              steps: ['$f\'(x) = \\frac{6x}{3x^2 + 1} \\Rightarrow f\'(1) = \\frac{6}{3 + 1} = \\frac{6}{4} = 1{,}5$.'],
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Schwingungs-Designer:in! Ein Kolben bewegt sich nach $s(t) = A \\cdot \\sin(w \\cdot t)$. Nach der Kettenregel beträgt seine Maximalgeschwindigkeit $v_{\\max} = s\'(0) = A \\cdot w$. Stelle Amplitude $A$ und Frequenz $w$ so ein, dass $v_{\\max}$ exakt **12 m/s** trifft!',
              expr: 'A * w',
              vars: [
                { name: 'A', label: 'Amplitude A', min: 1, max: 5, step: 0.5, init: 1 },
                { name: 'w', label: 'Kreisfrequenz w', min: 1, max: 6, step: 0.5, init: 1 },
              ],
              result: { label: 'Maximalgeschwindigkeit v_max', unit: 'm/s' },
              plot: { xVar: 'w', min: 1, max: 6 },
              goal: { kind: 'target', value: 12, tolerance: 0.2, claim: 'Erreiche exakt v_max = 12 m/s (±0,2)!' },
              predictFirst: {
                q: 'Woher stammt der Faktor $w$ in $s\'(t) = A \\cdot w \\cdot \\cos(w \\cdot t)$?',
                options: [
                  'Als innere Ableitung von g(t) = w·t aus der Kettenregel',
                  'Aus der Produktregel',
                  'Aus der Konstantenregel',
                ],
                correct: 0,
              },
              hints: ['Probiere z. B. $A = 3$ und $w = 4$ (oder $A = 2$ und $w = 6$).'],
              explain: 'Die Kettenregel zieht die Kreisfrequenz $w$ als innere Ableitung nach vorn: $3 \\cdot 4 = 12\\,\\text{m/s}$.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Finde den fatalen Fehler bei dieser Anwendung der Regel von L’Hôpital auf $\\lim_{x \\to 2} \\frac{x^2 + 4}{x + 2}$.',
              steps: [
                'Schritt 1: Es liegt ein Bruch-Grenzwert für $x \\to 2$ vor.',
                'Schritt 2: Wende sofort L’Hôpital an und leite Zähler und Nenner getrennt ab: $\\lim_{x \\to 2} \\frac{2x}{1}$.',
                'Schritt 3: Setze $x = 2$ ein und erhalte als Ergebnis $4$.',
              ],
              errorIndex: 1,
              fixes: [
                'Voraussetzung verletzt! Bei $x = 2$ ist der Bruch $\\frac{8}{4} = 2$ (kein $\\frac{0}{0}$ oder $\\frac{\\infty}{\\infty}$) — L’Hôpital ist verboten, direktes Einsetzen liefert $2$!',
                'Man hätte in Schritt 2 die Quotientenregel anwenden müssen.',
                'Die Ableitung von $x^2 + 4$ ist $2x + 4$.',
              ],
              correctFix: 0,
              hints: ['Setze $x = 2$ zuerst direkt in $\\frac{x^2 + 4}{x + 2}$ ein — entsteht überhaupt $\\frac{0}{0}$?'],
              explain: 'L’Hôpital ohne vorherige $\\frac{0}{0}$- bzw. $\\frac{\\infty}{\\infty}$-Prüfung liefert fast immer falsche Zahlen!',
            },
            {
              type: 'calc',
              level: 3,
              problem: 'Boss-Check (L’Hôpital + Kettenregel): Berechne den exakten Grenzwert $\\lim_{x \\to 0} \\frac{e^{4x} - 1}{2x}$.',
              answer: { type: 'number', value: '2', tolerance: 0.005 },
              hints: ['Prüfe $\\frac{0}{0}$ bei $x = 0$, leite dann Zähler ($4e^{4x}$) und Nenner ($2$) getrennt ab.'],
              steps: ['Bei $x = 0$: $\\frac{1 - 1}{0} = \\frac{0}{0}$ → L’Hôpital erlaubt.', '$\\lim_{x\\to 0} \\frac{4e^{4x}}{2} = \\frac{4 \\cdot 1}{2} = 2$.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 7 ---------- */
      {
        id: 'smat-l7',
        title: 'Kurvendiskussion komplett',
        goal: 'Monotonieverhalten über f\', Extremstellen mit notwendiger und hinreichender Bedingung sowie Krümmung und Wendepunkte über f\'\' und f\'\'\' lückenlos analysieren.',
        set: makeSet('smat-l7-set', now, {
          kind: 'math',
          topic: 'Monotonie, Extrema, Krümmung & Wendepunkte',
          intro: 'Wie eine Röntgenaufnahme enthüllen $f$, $f\'$ und $f\'\'$ gemeinsam jeden Gipfel, jedes Tal, jede Linkskurve und jeden Wendepunkt einer Funktion — ganz ohne sie vorher zu zeichnen!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Achterbahn-Streckenprofil am Reißbrett prüfen',
            role: 'Achterbahn-Konstrukteur:in',
            setting: 'Bevor der erste Stahlträger gegossen wird, musst du für das Höhenprofil $h(x)$ jeden Gipfel (Hochpunkt), jedes Tal (Tiefpunkt) und jeden steilsten Sturzflug (Wendepunkt) exakt berechnen.',
            goal: 'Den Dreiklang aus $f$ (Höhe), $f\'$ (Steigung) und $f\'\'$ (Krümmung) sicher beherrschen und notwendige von hinreichenden Kriterien sauber trennen.',
          },
          glossary: [
            { term: 'Monotonie', def: 'Steig- oder Fallverhalten von $f$: $f\'(x) > 0 \\Rightarrow$ streng monoton steigend; $f\'(x) < 0 \\Rightarrow$ streng monoton fallend.' },
            { term: 'Notwendige vs. hinreichende Bedingung', def: '$f\'(x_0) = 0$ ist notwendig für Extrema (Gipfel/Tal/Sattel); erst $f\'\'(x_0) \\neq 0$ (oder VZW von $f\'$) beweist hinreichend, ob wirklich ein Extremum vorliegt.' },
            { term: 'Krümmung (f\'\')', def: 'Änderung der Steigung: $f\'\'(x) > 0$ = Linkskrümmung (konvex, „Smiley“); $f\'\'(x) < 0$ = Rechtskrümmung (konkav, „traurig“).' },
            { term: 'Wendepunkt / Sattelpunkt', def: 'Stelle, an der die Krümmung ihr Vorzeichen wechselt ($f\'\' = 0, f\'\'\' \\neq 0$) — hier ist die Steigung lokal maximal/minimal. Gilt zusätzlich $f\' = 0$, heißt er Sattelpunkt.' },
          ],
          hook: {
            title: 'Erst tippen: Reicht $f\'(x_0) = 0$ allein schon für einen Hoch- oder Tiefpunkt?',
            text: 'Betrachte die kubische Funktion $f(x) = x^3$ am Ursprung $x_0 = 0$. Ihre Ableitung ist $f\'(x) = 3x^2$, also gilt exakt **$f\'(0) = 0$** (waagerechte Tangente!). Liegt bei $x = 0$ ein Hoch- oder Tiefpunkt?',
            analogy: 'Wie ein Bergwanderweg mit einer kurzen flachen Rast-Terrasse, nach der es in derselben Richtung weiter bergauf geht — kein Gipfel und kein Tal!',
            check: {
              type: 'choice',
              q: 'Was liegt bei $f(x) = x^3$ am Punkt $(0 \\mid 0)$ vor?',
              options: ['Ein Hochpunkt', 'Ein Tiefpunkt', 'Ein Sattelpunkt (Terrassenpunkt) — weder Hoch- noch Tiefpunkt!'],
              correct: 2,
              why: 'Links von $0$ steigt $x^3$ ($f\' > 0$) und rechts von $0$ steigt $x^3$ weiter ($f\' > 0$) — kein Vorzeichenwechsel von $f\'$, also ein Sattelpunkt!',
            },
          },
          bites: [
            {
              title: 'Monotonie & Extremstellen: Notwendig vs. Hinreichend',
              text: 'Die erste Ableitung **$f\'(x)$** ist der Steigungsmesser: Ist $f\'(x) > 0$, geht die Kurve bergauf (**streng monoton steigend**); ist $f\'(x) < 0$, geht es bergab (**streng monoton fallend**). An jedem Gipfel (Hochpunkt) oder Tal (Tiefpunkt) im Inneren muss die Tangente kurz waagerecht liegen: **$f\'(x_0) = 0$** (**notwendige Bedingung**). Doch wie $x^3$ zeigt, könnte es auch ein Sattelpunkt sein! Deshalb prüfen wir die **hinreichende Bedingung** über $f\'\'(x_0)$: Ist **$f\'\'(x_0) < 0$**, kippt die Steigung von $+$ nach $-$ → **Hochpunkt**! Ist **$f\'\'(x_0) > 0$**, kippt sie von $-$ nach $+$ → **Tiefpunkt**! (Ist $f\'\'(x_0) = 0$, prüft man direkt den **Vorzeichenwechsel (VZW)** von $f\'$.)',
              analogy: 'Notwendig ($f\' = 0$) bedeutet: „Ohne Ticket kommst du nicht ins Stadion.“ Hinreichend ($f\'\' < 0$) bedeutet: „Das Ticket ist auch noch für Block A (Hochpunkt) gültig!“',
              takeaway: 'Extremstellen-Check: Erst $f\'(x_0) = 0$ lösen (Kandidaten), dann mit $f\'\'(x_0) < 0$ (Hochpunkt) oder $f\'\'(x_0) > 0$ (Tiefpunkt) absichern!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'An der Stelle $x_0 = 2$ gilt $f\'(2) = 0$ und $f\'\'(2) = +6$. Was befindet sich bei $x_0 = 2$?',
                options: ['Ein Hochpunkt', 'Ein Tiefpunkt', 'Ein Wendepunkt'],
                correct: 1,
                why: '$f\'(2) = 0$ (waagerecht) und $f\'\'(2) > 0$ (Linkskrümmung / Smiley-Schale nach oben offen) → sicherer **Tiefpunkt**!',
              },
            },
            {
              title: 'Krümmung & Wendepunkte: Wo die Kurve am steilsten ist',
              text: 'Die zweite Ableitung **$f\'\'(x)$** misst, wie schnell sich die Steigung ändert — also wie du am Lenkrad drehst, wenn du die Kurve von links nach rechts abfährst! Bei **$f\'\'(x) > 0$** nimmt die Steigung zu: Du lenkst nach **links** (**Linkskrümmung / konvex**, wie ein lächelnder Smiley). Bei **$f\'\'(x) < 0$** nimmt die Steigung ab: Du lenkst nach **rechts** (**Rechtskrümmung / konkav**). Genau an der Stelle, an der du beim Übergang von einer Rechts- in eine Linkskurve das Lenkrad kurz **geradeaus** stellst, liegt ein **Wendepunkt**! Notwendig: **$f\'\'(x_W) = 0$**; hinreichend: **$f\'\'\'(x_W) \\neq 0$** (oder VZW von $f\'\'$). Und noch ein Aha-Fakt: Am Wendepunkt hat die Steigung $f\'(x)$ ein Extremum — dort ist die Kurve lokal **am steilsten**!',
              analogy: 'Auf einer S-Kurve ist der Wendepunkt der exakte Moment des Umgreifens am Lenkrad — gleichzeitig ist dort das Gefälle der Straße am extremsten.',
              takeaway: 'Wendepunkt = Krümmungswechsel ($f\'\' = 0$ und $f\'\'\' \\neq 0$) = Extremstelle der ersten Ableitung $f\'$ (steilste Stelle!).',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'An jedem Wendepunkt einer Funktion muss die erste Ableitung $f\'(x_W)$ gleich $0$ sein.',
                answer: false,
                why: 'Falsch! An einem Wendepunkt ist $f\'\'(x_W) = 0$; $f\'(x_W)$ ist dort meistens ungleich $0$ (nämlich lokal maximal oder minimal). Nur beim Spezialfall *Sattelpunkt* ist auch $f\'(x_W) = 0$.',
              },
            },
            {
              title: 'Die komplette Kurvendiskussion: NEW-Regel als Gedächtnisanker',
              text: 'Damit du in keiner Prüfung einen Punkt vergisst, verbindet die **NEW-Regel** die drei Graphen $f$, $f\'$ und $f\'\'$ wie ein vertikales Schaltbrett: Eine **N**ullstelle von $f\'$ gehört zu einem **E**xtremum von $f$; eine **E**xtremstelle von $f\'$ (also Nullstelle von $f\'\'$) gehört zu einem **W**endepunkt von $f$! Eine vollständige Kurvendiskussion arbeitet stets sauber von grob nach fein: (1) Definitionsbereich, (2) Symmetrie & Randverhalten ($x \\to \\pm\\infty$), (3) Achsenschnittpunkte ($y$-Achse & Nullstellen), (4) Extrempunkte & Monotonie ($f\', f\'\'$), (5) Wendepunkte & Krümmung ($f\'\', f\'\'\'$).',
              analogy: 'Wie beim Erstellen einer Landkarte: Erst Grenzen und Himmelsrichtungen, dann Flüsse (Nullstellen), dann Berggipfel & Täler (Extrema), schließlich die steilsten Pässe (Wendepunkte).',
              takeaway: 'NEW-Regel: $f$ (Extremum → Wendepunkt) entspricht bei $f\'$ (Nullstelle → Extremum) und bei $f\'\'$ (Vorzeichen → Nullstelle).',
              check: {
                type: 'gap',
                prompt: 'Nach der NEW-Regel entspricht ein Wendepunkt von $f$ immer einer {{1}} der ersten Ableitung $f\'$.',
                answer: ['Extremstelle', 'Extremum', 'Hoch- oder Tiefpunkt'],
                options: ['Nullstelle', 'Extremstelle', 'Polstelle', 'Asymptote'],
                why: 'Da $f\'\' = (f\')\' = 0$ mit Vorzeichenwechsel gilt, besitzt $f\'$ genau an der Wendestelle von $f$ ein lokales Extremum!',
              },
            },
          ],
          figures: [
            {
              caption: 'Interaktive Ableitungs-Ansicht: Beobachte das Vorzeichen von f\'(x) links, direkt im Hochpunkt und rechts davon.',
              diagram: {
                type: 'preset',
                preset: 'ableitung',
                highlight: 'extremum',
                title: 'Monotonie & Hochpunkt (f\' = 0)',
              },
            },
            {
              caption: 'Dreiklang f(x) = x³ − 3x, f\'(x) = 3x² − 3 und f\'\'(x) = 6x: Hochpunkt (−1|2), Wendepunkt (0|0), Tiefpunkt (1|−2).',
              diagram: {
                type: 'plot',
                title: 'Kurvendiskussion: f, f\' und f\'\' für x³ − 3x',
                x: { label: 'x', min: -2.2, max: 2.2 },
                y: { label: 'y', min: -6, max: 6 },
                functions: [
                  { label: 'f(x) = x³ − 3x', expr: 'x^3 - 3*x' },
                  { label: 'f\'(x) = 3x² − 3', expr: '3*x^2 - 3' },
                  { label: 'f\'\'(x) = 6x', expr: '6*x' },
                ],
                points: [
                  { x: -1, label: 'HP(-1|2)' },
                  { x: 0, label: 'WP(0|0)' },
                  { x: 1, label: 'TP(1|-2)' },
                ],
              },
            },
          ],
          example: {
            problem: 'Bestimme für $f(x) = x^3 - 3x^2 + 2$ alle Extrem- und Wendepunkte (inkl. $y$-Koordinaten!).',
            steps: [
              'Ableitungen bilden: $f\'(x) = 3x^2 - 6x$, $\\;f\'\'(x) = 6x - 6$, $\\;f\'\'\'(x) = 6$.',
              'Extremstellen-Kandidaten ($f\'(x) = 0$): $3x(x - 2) = 0 \\Rightarrow x_1 = 0$ und $x_2 = 2$.',
              'Hinreichend prüfen mit $f\'\'$: $f\'\'(0) = -6 < 0 \\Rightarrow$ **Hochpunkt** bei $x = 0$, $y = f(0) = 2 \\Rightarrow HP(0\\mid 2)$. Und $f\'\'(2) = +6 > 0 \\Rightarrow$ **Tiefpunkt** bei $x = 2$, $y = f(2) = 8 - 12 + 2 = -2 \\Rightarrow TP(2\\mid -2)$.',
              'Wendepunkt ($f\'\'(x) = 0$): $6x - 6 = 0 \\Rightarrow x_W = 1$. Da $f\'\'\'(1) = 6 \\neq 0$, ist es sicher ein Wendepunkt! $y_W = f(1) = 1 - 3 + 2 = 0 \\Rightarrow WP(1\\mid 0)$.',
            ],
            answer: '$HP(0\\mid 2)$, $TP(2\\mid -2)$, $WP(1\\mid 0)$ (und die Wendetangente hat dort die steilste negative Steigung $f\'(1) = -3$).',
            checkpoint: {
              afterStep: 2,
              question: 'In welche Funktion setzt du $x_1 = 0$ und $x_2 = 2$ ein, um die $y$-Koordinaten von Hoch- und Tiefpunkt zu berechnen?',
              options: ['In die Ausgangsfunktion f(x)', 'In die erste Ableitung f\'(x)', 'In die zweite Ableitung f\'\'(x)'],
              correct: 0,
              explain: 'Die Punkte liegen auf dem Graphen von $f$ — also immer zurück in die Originalfunktion $f(x)$ einsetzen!',
            },
            whatIf: {
              question: 'Wo ist $f(x) = x^3 - 3x^2 + 2$ linksgekrümmt?',
              answer: 'Genau dort, wo $f\'\'(x) = 6x - 6 > 0$ gilt, also für alle $x > 1$ (rechts vom Wendepunkt!).',
            },
          },
          labs: [
            {
              type: 'function',
              expr: 'a*x^3 + b*x + c',
              params: { a: 1, b: -3, c: 0 },
              min: -3,
              max: 3,
              ask: 'Bewege b von −3 auf 0 und +3: Bei b = 0 verschmelzen Hoch- und Tiefpunkt zu einem Sattelpunkt, und für b > 0 gibt es gar keine Extrema mehr!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              level: 1,
              prompt: 'Bringe die 5 Schritte einer systematischen Kurvendiskussion in die bewährte Reihenfolge.',
              items: [
                'Definitionsbereich festlegen',
                'Symmetrie & Verhalten für x → ±∞ prüfen',
                'Nullstellen & y-Achsenabschnitt berechnen',
                'Extrempunkte & Monotonie über f\' und f\'\' bestimmen',
                'Wendepunkte & Krümmung über f\'\' und f\'\'\' bestimmen',
              ],
              hints: ['Von globalen Eigenschaften (Definitionsbereich, Rand, Nullstellen) zu den Ableitungen ($f\'$, dann $f\'\'$).'],
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Ordne jede Ableitungs-Kombination an der Stelle $x_0$ dem richtigen Kurvenmerkmal zu.',
              groups: ['Hochpunkt', 'Tiefpunkt', 'Wendepunkt (mit f\' ≠ 0)', 'Sattelpunkt'],
              items: [
                { text: '$f\'(x_0) = 0$ und $f\'\'(x_0) = -4$', group: 0 },
                { text: '$f\'(x_0) = 0$ und $f\'\'(x_0) = +5$', group: 1 },
                { text: '$f\'(x_0) = -3$, $f\'\'(x_0) = 0$, $f\'\'\'(x_0) = 6$', group: 2 },
                { text: '$f\'(x_0) = 0$, $f\'\'(x_0) = 0$, $f\'\'\'(x_0) = 6$', group: 3 },
              ],
              hints: ['Hochpunkt: $f\'\' < 0$; Tiefpunkt: $f\'\' > 0$; Sattelpunkt = Wendepunkt mit zusätzlicher waagerechter Tangente ($f\' = 0$).'],
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Bestimme die $x$-Koordinate des **Wendepunkts** von $f(x) = x^3 - 6x^2 + 9x + 1$.',
              answer: { type: 'number', value: '2', tolerance: 0 },
              hints: ['Bilde $f\'(x) = 3x^2 - 12x + 9$ und $f\'\'(x) = 6x - 12$, dann setze $f\'\'(x) = 0$.'],
              steps: ['$f\'\'(x) = 6x - 12 = 0 \\Rightarrow x = 2$. Kontrolle: $f\'\'\'(2) = 6 \\neq 0$ → sicherer Wendepunkt!'],
            },
            {
              type: 'connect',
              afterBite: 2,
              level: 2,
              prompt: 'Verbinde jede mathematische Bedingung mit ihrer geometrischen Bedeutung für den Graphen von $f$.',
              nodes: [
                { id: 'c1', label: 'f\'(x) > 0', role: 'Bedingung' },
                { id: 'c2', label: 'f\'\'(x) > 0', role: 'Bedingung' },
                { id: 'c3', label: 'f\'(x₀) = 0 & f\'\'(x₀) < 0', role: 'Bedingung' },
                { id: 'c4', label: 'f\'\'(x₀) = 0 & f\'\'\'(x₀) ≠ 0', role: 'Bedingung' },
                { id: 'g1', label: 'Streng monoton steigend', role: 'Bedeutung' },
                { id: 'g2', label: 'Linkskrümmung (konvex)', role: 'Bedeutung' },
                { id: 'g3', label: 'Lokaler Hochpunkt', role: 'Bedeutung' },
                { id: 'g4', label: 'Wendepunkt (Krümmungswechsel)', role: 'Bedeutung' },
              ],
              edgeKinds: [{ id: 'bedeutet', label: 'bedeutet', tone: 'blue' }],
              expected: [
                { from: 'c1', to: 'g1', kind: 'bedeutet' },
                { from: 'c2', to: 'g2', kind: 'bedeutet' },
                { from: 'c3', to: 'g3', kind: 'bedeutet' },
                { from: 'c4', to: 'g4', kind: 'bedeutet' },
              ],
              hints: ['Erste Ableitung = Steigung/Monotonie; zweite Ableitung = Krümmung!'],
            },
            {
              type: 'hotspot',
              level: 3,
              prompt: 'Boss-Check: Klicke in der interaktiven Ableitungs-Grafik genau das Merkmal an, das den **Hochpunkt mit waagerechter Tangente ($f\' = 0$)** markiert!',
              diagram: {
                type: 'preset',
                preset: 'ableitung',
                title: 'Ableitung als Tangentensteigung',
              },
              targetId: 'extremum',
              hints: ['Schau am höchsten Punkt der Kurve nach dem Label für f\' = 0.'],
              explain: 'Im Hochpunkt verläuft die Tangente waagerecht ($f\'(x_0) = 0$) und die Kurve ist rechtsgekrümmt ($f\'\'(x_0) < 0$).',
            },
          ],
        }),
      },

      /* ---------- Lektion 8 ---------- */
      {
        id: 'smat-l8',
        title: 'Extremwertprobleme & Optimierung',
        goal: 'Praxisprobleme systematisch mit Zielfunktion und Nebenbedingung in eine 1-Variablen-Funktion übersetzen, Maxima/Minima per Ableitung finden und Randwerte zuverlässig prüfen.',
        set: makeSet('smat-l8-set', now, {
          kind: 'math',
          topic: 'Extremwertprobleme, Zielfunktion & Randwerte',
          intro: 'Maximaler Gewinn, minimaler Blechverbrauch bei einer Getränkedose oder kürzester Weg über ein Gelände: Extremwertaufgaben sind die Königsdisziplin der Differenzialrechnung!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Verpackung & Produktion am Optimum',
            role: 'Optimierungs-Ingenieur:in',
            setting: 'Ein Logistik-Startup will aus quadratischen Kartonbögen Schachteln mit größtmöglichem Volumen falten und zugleich den gewinnmaximalen Ausstoß seiner Linie berechnen.',
            goal: 'Den 5-Schritte-Optimierungs-Fahrplan beherrschen, Nebenbedingungen eliminieren und niemals die Randwertprüfung vergessen.',
          },
          glossary: [
            { term: 'Zielfunktion', def: 'Die Größe, die maximiert oder minimiert werden soll (z. B. Fläche $A$, Volumen $V$, Gewinn $G$ oder Kosten $K$).' },
            { term: 'Nebenbedingung', def: 'Die feste Einschränkung aus der Aufgabe (z. B. feste Zaunlänge $2x + y = 60$ oder festes Volumen $V = 1\\,\\text{L}$), die zwei Variablen verkoppelt.' },
            { term: 'Definitionsintervall', def: 'Der sachlich sinnvolle Wertebereich der Variablen (z. B. Längen $x > 0$ und $12 - 2x > 0 \\Rightarrow x \\in (0, 6)$).' },
            { term: 'Randextrema', def: 'Globale Maxima oder Minima, die nicht im Inneren ($f\' = 0$), sondern an den Intervallgrenzen $a$ oder $b$ auftreten!' },
          ],
          hook: {
            title: 'Erst tippen: Welches Rechteck mit 40 m Umfang hat die größte Fläche?',
            text: 'Du hast genau `40 m` Zaun für ein freistehendes Rechteck-Gehege (Breite $x$, Länge $y$, also $2x + 2y = 40$). Ein schmaler Streifen `1 m × 19 m` hat nur `19 m²` Fläche. Welche Form holt das Maximum heraus?',
            analogy: 'Je ausgewogener die Seiten sind, desto weniger Zaun „verschwendest“ du für langgestreckte Ränder.',
            check: {
              type: 'choice',
              q: 'Welche Abmessungen liefern bei `40 m` Umfang die maximale Rechteckfläche?',
              options: ['$10\\,\\text{m} \\times 10\\,\\text{m}$ (Quadrat: $100\\,\\text{m}^2$)', '$15\\,\\text{m} \\times 5\\,\\text{m}$ ($75\\,\\text{m}^2$)', '$18\\,\\text{m} \\times 2\\,\\text{m}$ ($36\\,\\text{m}^2$)'],
              correct: 0,
              why: 'Mit $y = 20 - x$ ist $A(x) = x(20 - x) = 20x - x^2 \\Rightarrow A\'(x) = 20 - 2x = 0 \\Rightarrow x = 10, y = 10, A = 100\\,\\text{m}^2$!',
            },
          },
          bites: [
            {
              title: 'Zielfunktion + Nebenbedingung: Von zwei Variablen zu einer',
              text: 'Das Schwierigste an Extremwertaufgaben ist fast nie das Ableiten — sondern das **Übersetzen von Text in Formeln**! Folge immer den ersten drei Schritten: (1) **Zielfunktion** aufstellen: Was soll maximal oder minimal werden? Meist hängt sie noch von *zwei* Variablen ab, z. B. Rechteckfläche $A(x, y) = x \\cdot y$. (2) **Nebenbedingung** suchen: Welche Zahl ist fest vorgegeben? Etwa ein Zaun an einer Hauswand: $2x + y = 60$. (3) **Auflösen & einsetzen**: Forme die Nebenbedingung nach einer Variable um ($y = 60 - 2x$) und setze sie in die Zielfunktion ein: **$A(x) = x(60 - 2x) = 60x - 2x^2$**. Jetzt hast du eine ganz normale 1-Variablen-Funktion!',
              analogy: 'Die Nebenbedingung ist das Seil, das zwei Stellräder koppelt: Sobald du Rad $x$ drehst, bewegt sich Rad $y$ zwangsläufig mit.',
              takeaway: 'Jede Extremwertaufgabe schrumpft durch „Nebenbedingung umformen & in die Zielfunktion einsetzen“ auf eine normale Kurvendiskussion in einer Variable.',
              figure: 0,
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Zwei positive Zahlen $x, y$ haben die Summe $x + y = 24$, und ihr Produkt $P = x \\cdot y$ soll maximal werden. Wie lautet die Zielfunktion in nur einer Variable $x$?',
                options: ['$P(x) = x \\cdot (24 - x)$', '$P(x) = x + (24 - x)$', '$P(x) = 24x^2$'],
                correct: 0,
                why: 'Aus der Nebenbedingung $y = 24 - x$ entsteht durch Einsetzen in $P = x \\cdot y$ sofort $P(x) = x(24 - x) = 24x - x^2$.',
              },
            },
            {
              title: 'Optimum berechnen & in BWL, Verpackung & Physik anwenden',
              text: 'Sobald die Zielfunktion $Z(x)$ steht, greift die gewohnte Maschinerie: **$Z\'(x) = 0$** liefert den Kandidaten, **$Z\'\'(x) < 0$** bestätigt ein Maximum (bzw. **$Z\'\'(x) > 0$** ein Minimum). Diese Logik löst sofort drei Klassiker: (1) **Verpackung:** Aus einem $12\\times 12$-Karton werden Ecken der Größe $h$ ausgeschnitten → $V(h) = h(12 - 2h)^2$. (2) **Wirtschaft (Gewinnmaximum):** Gewinn $G(x) = E(x) - K(x)$ (Erlös minus Kosten). Die Bedingung $G\'(x) = 0$ bedeutet **$E\'(x) = K\'(x)$** (*Grenzerlös = Grenzkosten*!). (3) **Kürzester Weg / Abstand:** Statt den Abstand $d(x) = \\sqrt{\\Delta x^2 + \\Delta y^2}$ mit lästiger Wurzel abzuleiten, minimiert man einfach das **Abstandsquadrat** $D(x) = \\Delta x^2 + \\Delta y^2$ — es hat exakt dasselbe Minimum!',
              analogy: 'Beim Gewinnmaximum produzierst du genau so lange ein weiteres Stück, bis das letzte Stück genauso viel kostet ($K\'$), wie es einbringt ($E\'$).',
              takeaway: 'Gewinnmaximum heißt $E\'(x) = K\'(x)$; bei kürzesten Abständen minimiert man ohne Wurzel einfach das Abstandsquadrat $d(x)^2$.',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'gap',
                prompt: 'Im ökonomischen Gewinnmaximum ($G\'(x) = 0$) ist der Grenzerlös $E\'(x)$ exakt gleich den {{1}} $K\'(x)$.',
                answer: ['Grenzkosten'],
                options: ['Fixkosten', 'Grenzkosten', 'Gesamtkosten', 'Stückkosten'],
                why: 'Aus $G(x) = E(x) - K(x)$ folgt $G\'(x) = E\'(x) - K\'(x) = 0 \\iff E\'(x) = K\'(x)$.',
              },
            },
            {
              title: 'Die vergessene Randwertprüfung: Lokal vs. Global!',
              text: 'Ein lokaler Hochpunkt mit $f\'(x_0) = 0$ ist **nicht automatisch** der höchste Wert im gesamten erlaubten Intervall $[a, b]$! Stell dir eine Bergtour zwischen Kilometer `0` und Kilometer `10` vor: Bei Kilometer `3` gibt es einen kleinen Hügel (lokaler Hochpunkt auf 400 m), doch ab Kilometer `6` steigt der Weg steil bis zum Ziel bei Kilometer `10` auf `900 m` Höhe an! Dort gilt $f\'(10) > 0 \\neq 0$ — trotzdem liegt bei $x = 10$ das **globale Maximum**! Deshalb gehört zu jeder Extremwertaufgabe zwingend **Schritt 5**: Berechne die Funktionswerte an den **Intervallrändern** $f(a)$ und $f(b)$ und vergleiche sie mit allen inneren Extrema.',
              analogy: 'Ein lokaler Gipfel ist nur der höchste Punkt seiner direkten Nachbarschaft — ob der höchste Punkt am Rand der Landkarte liegt, verrät erst der Randvergleich!',
              takeaway: 'Auf einem abgeschlossenen Intervall $[a, b]$ vergleiche für das globale Optimum **immer** alle inneren Extrema ($f\' = 0$) mit beiden Randwerten $f(a)$ und $f(b)$.',
              contrast: {
                myth: 'Sobald ich $f\'(x_0) = 0$ und $f\'\'(x_0) < 0$ gezeigt habe, habe ich garantiert das globale Maximum gefunden.',
                reality: 'Nein! Wenn die Funktion zum Intervallrand $a$ oder $b$ wieder höher ansteigt (z. B. bei $x^3 - 3x$ auf $[-2, 3]$), schlägt der Randwert $f(3) = 18$ den lokalen Hochpunkt $f(-1) = 2$ haushoch!',
                why: 'Die Bedingung $f\' = 0$ findet nur **lokale** Extrema im Inneren, niemals an den Rändern des Definitionsintervalls.',
              },
              check: {
                type: 'tf',
                statement: 'Für $f(x) = x^3 - 3x$ auf dem Intervall $[-2,\\; 3]$ liegt das globale Maximum beim lokalen Hochpunkt $x = -1$ ($f(-1) = 2$).',
                answer: false,
                why: 'Falsch! Am rechten Rand gilt $f(3) = 27 - 9 = 18$, was viel größer ist als der lokale Hochpunkt $2$!',
              },
            },
          ],
          figures: [
            {
              caption: 'Der universelle 5-Schritte-Fahrplan für jede Extremwertaufgabe.',
              diagram: optWorkflowDiagram,
            },
            {
              caption: 'Rechteckfläche A(x) = x(20 − x) bei 40 m Umfang: globales Maximum genau am Scheitel x = 10 mit A = 100 m².',
              diagram: {
                type: 'plot',
                title: 'Flächenoptimierung A(x) = x · (20 − x)',
                x: { label: 'Breite x (m)', min: 0, max: 20 },
                y: { label: 'Fläche A (m²)', min: 0, max: 115 },
                functions: [{ label: 'A(x) = 20x − x²', expr: 'x*(20 - x)' }],
                points: [{ x: 10, label: 'Max (10|100)' }],
              },
            },
          ],
          example: {
            problem: 'Aus einem quadratischen Karton ($12\\,\\text{cm} \\times 12\\,\\text{cm}$) werden an allen 4 Ecken Quadrate der Seitenlänge $h$ ausgeschnitten und die Ränder zu einer offenen Box hochgeklappt. Für welches $h$ wird das Volumen maximal?',
            steps: [
              'Zielfunktion & Nebenbedingung: Die Grundfläche hat die Seitenlänge $(12 - 2h)$, die Höhe ist $h$. Also $V(h) = h \\cdot (12 - 2h)^2 = 4h^3 - 48h^2 + 144h$.',
              'Definitionsintervall bestimmen: Es muss $h > 0$ und $12 - 2h > 0$ gelten, also $h \\in [0,\\; 6]$.',
              'Ableiten und nullsetzen: $V\'(h) = 12h^2 - 96h + 144 = 12(h^2 - 8h + 12) = 12(h - 2)(h - 6) = 0 \\Rightarrow h_1 = 2,\\; h_2 = 6$.',
              'Hinreichende Prüfung: $V\'\'(h) = 24h - 96$. Bei $h_1 = 2$: $V\'\'(2) = -48 < 0 \\Rightarrow$ **lokales Maximum** mit $V(2) = 2 \\cdot 8^2 = 128\\,\\text{cm}^3$.',
              'Randwerte prüfen: $V(0) = 0$ und $V(6) = 0$ → $h = 2\\,\\text{cm}$ liefert das eindeutige **globale Maximum** $V_{\\max} = 128\\,\\text{cm}^3$!',
            ],
            answer: 'Einschnitt $h = 2\\,\\text{cm}$, maximales Volumen $V_{\\max} = 128\\,\\text{cm}^3$.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum scheidet die Lösung $h_2 = 6\\,\\text{cm}$ sofort als Maximum aus?',
              options: [
                'Bei h = 6 bleibt vom 12-cm-Karton gar kein Boden mehr übrig (V(6) = 0)',
                'Weil 6 eine gerade Zahl ist',
                'Weil V\'(6) nicht 0 ist',
              ],
              correct: 0,
              explain: 'Bei $h = 6$ ist $12 - 2h = 0$ — der Karton wird komplett zerschnitten ($V = 0$, ein Randminimum)!',
            },
            whatIf: {
              question: 'Wie lautet das optimale $h$ allgemein für einen quadratischen Karton der Seitenlänge $a$?',
              answer: 'Immer genau ein Sechstel der Seitenlänge: $h = \\frac{a}{6}$ (bei $a = 12$ also $12 / 6 = 2$)!',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Karton-Box-Volumen V(h) = h · (12 − 2h)²',
              expr: 'h * (12 - 2*h)^2',
              vars: [{ name: 'h', label: 'Eck-Ausschnitt h', min: 0, max: 6, step: 0.1, value: 1, unit: 'cm' }],
              plot: 'h',
              result: { label: 'Volumen V', unit: 'cm³' },
              ask: 'Ziehe den Regler h langsam von 0 auf 6 und lies am Gipfel der Kurve das maximale Volumen bei h = 2 cm ab!',
            },
            {
              type: 'geo',
              mode: 'triangle',
              ask: 'Erkunde geometrische Nebenbedingungen (z. B. feste Seiten- oder Umfangsverhältnisse) direkt im Dreieck-Labor.',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Du grenzt ein rechteckiges Beet direkt an eine lange Hauswand ab (die Wand ersetzt eine Seite $y$). Du hast `60 m` Zaun für die anderen drei Seiten ($2x + y = 60$). Berechne die **maximale Fläche** (in m²).',
              answer: { type: 'number', value: '450', tolerance: 0.1 },
              hints: ['Nebenbedingung: $y = 60 - 2x$. Zielfunktion: $A(x) = x(60 - 2x) = 60x - 2x^2$. Setze $A\'(x) = 0$!'],
              steps: ['$A\'(x) = 60 - 4x = 0 \\Rightarrow x = 15\\,\\text{m}$, $y = 30\\,\\text{m}$.', '$A_{\\max} = 15 \\cdot 30 = 450\\,\\text{m}^2$.'],
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Verpackungs-Mission: Finde am Regler die optimale Einschnitthöhe $h$ für die offene Box aus einem `12×12 cm`-Karton mit $V(h) = h \\cdot (12 - 2h)^2$, sodass das Volumen über **126 cm³** steigt!',
              expr: 'h * (12 - 2*h)^2',
              vars: [{ name: 'h', label: 'Höhe h', min: 0.2, max: 5.8, step: 0.2, init: 0.6 }],
              result: { label: 'Box-Volumen V', unit: 'cm³' },
              plot: { xVar: 'h', min: 0, max: 6 },
              goal: { kind: 'above', value: 126, claim: 'Bringe das Volumen V über 126 cm³ (Maximum = 128 cm³)!' },
              predictFirst: {
                q: 'Was passiert mit dem Volumen, wenn du $h$ sehr nah an $6\\,\\text{cm}$ wählst?',
                options: ['Es schrumpft fast auf 0, weil die Bodenbreite (12 − 2h) verschwindet', 'Es wird maximal', 'Es bleibt bei 100 cm³'],
                correct: 0,
              },
              hints: ['Der Gipfel liegt genau bei $h = \\frac{12}{6} = 2\\,\\text{cm}$!'],
              explain: 'Bei $h = 2\\,\\text{cm}$ erreicht die Box ihr globales Maximum $V(2) = 2 \\cdot 8^2 = 128\\,\\text{cm}^3 > 126\\,\\text{cm}^3$.',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Gewinnmaximum: Ein Produkt verkauft sich fest zu `50 €` pro Stück ($E(x) = 50x$). Die Gesamtkosten betragen $K(x) = 0{,}5x^2 + 10x + 100$. Bei welcher Stückzahl $x$ ist der Gewinn $G(x) = E(x) - K(x)$ maximal?',
              answer: { type: 'number', value: '40', tolerance: 0 },
              hints: ['Bilde $G(x) = -0{,}5x^2 + 40x - 100$ (oder setze direkt $E\'(x) = K\'(x)$, also $50 = x + 10$).'],
              steps: ['$G\'(x) = -x + 40 = 0 \\Rightarrow x = 40$ Stück (und $G\'\'(40) = -1 < 0 \\Rightarrow$ Maximum!).'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Gesucht ist das **globale Maximum** von $f(x) = x^3 - 12x$ auf dem abgeschlossenen Intervall $[0,\\; 5]$. Welcher Schritt übersieht den entscheidenden Punkt?',
              steps: [
                'Schritt 1: Ableitung bilden: $f\'(x) = 3x^2 - 12 = 0 \\Rightarrow x = 2$ (da $x = -2$ außerhalb von $[0, 5]$ liegt).',
                'Schritt 2: Zweite Ableitung prüfen: $f\'\'(2) = 6 \\cdot 2 = 12 > 0 \\Rightarrow$ Tiefpunkt bei $x = 2$ mit $f(2) = -16$.',
                'Schritt 3: Da es im Intervall $(0, 5)$ keine Stelle mit $f\'(x) = 0$ und $f\'\'(x) < 0$ gibt, besitzt $f$ auf $[0, 5]$ kein Maximum!',
              ],
              errorIndex: 2,
              fixes: [
                'Randwerte prüfen! Eine stetige Funktion auf $[0, 5]$ hat immer ein globales Maximum — hier am rechten Rand $f(5) = 125 - 60 = 65$!',
                'Man muss auch $x = -2$ als Lösung auf $[0, 5]$ zulassen.',
                'In Schritt 2 ist $f\'\'(2) = -12 < 0$, also liegt bei $x = 2$ ein Hochpunkt.',
              ],
              correctFix: 0,
              hints: ['Wie groß ist $f(x)$ an den beiden Intervallrändern $x = 0$ und $x = 5$?'],
              explain: 'Auf einem abgeschlossenen Intervall $[a, b]$ nimmt jede stetige Funktion ihr globales Maximum an — wenn nicht innen, dann an einem Rand (hier $f(5) = 65$)!',
            },
            makeLabelTask(
              'Boss-Check: Beschrifte den 5-Schritte-Fahrplan für Extremwertprobleme vollständig.',
              optWorkflowDiagram,
              [0, 1, 2, 3, 4],
              ['Starte mit Zielfunktion und Nebenbedingung, eliminiere die zweite Variable, leite ab und prüfe am Ende die Randwerte!'],
              'Mit diesen 5 festen Schritten löst du jede Optimierungsaufgabe strukturiert und ohne Randwert-Lücke.',
            ),
          ],
        }),
      },
    ],
    test: makeSet('smat-st2-test', now, {
      kind: 'math',
      topic: 'Stufentest Stufe 2: Differenzialrechnung & Kurvendiskussion',
      intro: '5 kompakte Prüfungsaufgaben zu Ableitungsregeln, Kettenregel, L’Hôpital, Kurvendiskussion und Optimierung!',
      tasks: [
        {
          type: 'calc',
          problem: 'Leite $f(x) = (3x - 2)^3$ mit der Kettenregel ab und berechne $f\'(1)$.',
          answer: { type: 'number', value: '9', tolerance: 0 },
          hints: ['$f\'(x) = 3(3x - 2)^2 \\cdot 3 = 9(3x - 2)^2$. Setze $x = 1$ ein!'],
          steps: ['$f\'(1) = 9 \\cdot (3 - 2)^2 = 9 \\cdot 1 = 9$.'],
        },
        {
          type: 'calc',
          problem: 'Berechne mit der Regel von L’Hôpital: $\\lim_{x \\to 0} \\frac{\\sin(6x)}{2x}$.',
          answer: { type: 'number', value: '3', tolerance: 0.01 },
          hints: ['Typ $\\frac{0}{0}$: Zähler und Nenner getrennt ableiten (Kettenregel im Zähler!).'],
          steps: ['$\\lim_{x\\to 0} \\frac{6\\cos(6x)}{2} = \\frac{6 \\cdot 1}{2} = 3$.'],
        },
        {
          type: 'calc',
          problem: 'Bestimme die $x$-Koordinate des **Wendepunkts** von $f(x) = x^3 - 9x^2 + 15x + 4$.',
          answer: { type: 'number', value: '3', tolerance: 0 },
          hints: ['Bilde $f\'\'(x) = 6x - 18$ und löse $f\'\'(x) = 0$.'],
          steps: ['$f\'(x) = 3x^2 - 18x + 15$, $f\'\'(x) = 6x - 18 = 0 \\Rightarrow x = 3$ ($f\'\'\'(3) = 6 \\neq 0$).'],
        },
        {
          type: 'calc',
          problem: 'Zwei positive Zahlen haben die Summe $x + y = 20$. Wie groß ist ihr maximal mögliches Produkt $P = x \\cdot y$?',
          answer: { type: 'number', value: '100', tolerance: 0 },
          hints: ['$P(x) = x(20 - x) = 20x - x^2 \\Rightarrow P\'(x) = 20 - 2x = 0$.'],
          steps: ['$x = 10, y = 10 \\Rightarrow P_{\\max} = 10 \\cdot 10 = 100$.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 2 sind mathematisch **wahr**?',
          options: [
            'Die Ableitung von $\\ln(x^2 + 5)$ lautet $\\frac{2x}{x^2 + 5}$.',
            'Gilt $f\'(x_0) = 0$ und $f\'\'(x_0) > 0$, liegt bei $x_0$ ein lokaler Tiefpunkt vor.',
            'Auf einem abgeschlossenen Intervall $[a, b]$ muss man neben $f\' = 0$ stets die Randwerte $f(a)$ und $f(b)$ prüfen.',
            'Bei der Produktregel gilt $(u \\cdot v)\' = u\' \\cdot v\'$.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Wie lautet die echte Produktregel?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 2: Kurvendiskussion & Gewinnoptimierung einer Drohnen-Fertigung',
      brief: 'Ein Hersteller fertigt täglich $x \\in [0,\\; 10]$ Spezial-Drohnen (in Tausend Stück). Die Gesamtkosten folgen dem kubischen Modell $K(x) = x^3 - 9x^2 + 30x + 20$, der Verkaufspreis pro Einheit beträgt fest `30` (Erlös $E(x) = 30x$). Führe eine vollständige Differenzial- und Optimierungsanalyse durch!',
      steps: [
        'Bilde $K\'(x)$ (Grenzkosten) und $K\'\'(x)$ und bestimme die **Kostenkehre** (Wendepunkt von $K$, an dem die Grenzkosten minimal sind).',
        'Stelle die Gewinnfunktion $G(x) = E(x) - K(x)$ auf und bilde $G\'(x)$ sowie $G\'\'(x)$.',
        'Berechne alle kritischen Stellen ($G\'(x) = 0$), prüfe sie mit $G\'\'(x)$ auf Hoch- bzw. Tiefpunkt und bestimme die maximale Tagesproduktion im Inneren.',
        'Führe die vollständige **Randwertprüfung** bei $x = 0$ und $x = 10$ durch und gib die global gewinnmaximale Stückzahl sowie den zugehörigen Maximalgewinn an.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Ableitungen K\'(x), K\'\'(x) und Bestimmung der Kostenkehre (Wendepunkt x = 3)', points: 2 },
        { criterion: 'Saubere Aufstellung von G(x) = −x³ + 9x² − 20 sowie G\'(x) und G\'\'(x)', points: 2 },
        { criterion: 'Korrekte Extremstellen-Analyse (x = 0 TP, x = 6 HP mit G(6) = 88)', points: 4 },
        { criterion: 'Vollständige Randwertprüfung (G(0) = −20, G(10) = −120) mit globalem Fazit', points: 2 },
      ],
      starter: '1. Grenzkosten K\'(x), K\'\'(x) & Kostenkehre (Wendepunkt):\n...\n\n2. Gewinnfunktion G(x) = E(x) − K(x) & Ableitungen:\n...\n\n3. Kritische Stellen (G\' = 0) & hinreichende Prüfung (G\'\'):\n...\n\n4. Randwertprüfung auf [0, 10] & globales Gewinnmaximum:\n...',
      solution:
        '1. Kostenanalyse: K\'(x) = 3x² − 18x + 30, K\'\'(x) = 6x − 18. Wendepunkt (Kostenkehre): K\'\'(x) = 0 ⇒ x = 3 (K\'\'\'(3) = 6 ≠ 0). Bei x = 3 sind die Grenzkosten minimal (K\'(3) = 3); links davon degressiver, rechts davon progressiver Kostenanstieg.\n2. Gewinnfunktion: G(x) = 30x − (x³ − 9x² + 30x + 20) = −x³ + 9x² − 20. Ableitungen: G\'(x) = −3x² + 18x = −3x(x − 6), G\'\'(x) = −6x + 18.\n3. Extrema: G\'(x) = 0 liefert x₁ = 0 und x₂ = 6. Prüfung: G\'\'(0) = +18 > 0 (lokales Minimum bei x = 0, G(0) = −20); G\'\'(6) = −18 < 0 ⇒ lokaler Hochpunkt bei x = 6 mit G(6) = −216 + 324 − 20 = 88.\n4. Randwertprüfung auf [0, 10]: G(0) = −20 (Verlust = Fixkosten), G(10) = −1000 + 900 − 20 = −120 (starker Verlust durch Überlast-Kosten). Fazit: Das globale Gewinnmaximum liegt eindeutig bei x = 6 (6.000 Drohnen) mit einem Gewinn von 88 Geldeinheiten.',
    },
  };

  /* ============================================================================
     STUFE 3: INTEGRALRECHNUNG & ANWENDUNGEN
     ============================================================================ */

  const s3: Stage = {
    id: 'smat-st3',
    name: 'Stufe 3: Integralrechnung & Anwendungen',
    goal: 'Stammfunktionen und den Hauptsatz der Differenzial- und Integralrechnung souverän anwenden, Flächen, Mittelwerte und Rotationskörper berechnen, Substitution & partielle Integration (LIATE) beherrschen sowie uneigentliche Integrale und Taylor-Polynome einsetzen.',
    sheet: `# Höhere Mathematik Stufe 3 – Spickzettel

- **Stammfunktionen & Hauptsatz (HDI):**
  - $F(x)$ heißt **Stammfunktion** von $f(x)$, wenn $F'(x) = f(x)$ gilt.
  - **Unbestimmtes Integral:** $\\int f(x)\\,dx = F(x) + C$ (Integrationskonstante $C \\in \\mathbb{R}$ nicht vergessen!).
  - **Wichtige Stammfunktionen:**
    - $\\int x^n\\,dx = \\frac{1}{n + 1} x^{n+1} + C$ (für $n \\neq -1$)
    - $\\int \\frac{1}{x}\\,dx = \\ln|x| + C$, $\\;\\int e^x\\,dx = e^x + C$, $\\;\\int \\sin x\\,dx = -\\cos x + C$, $\\;\\int \\cos x\\,dx = \\sin x + C$
  - **Hauptsatz der Differenzial- und Integralrechnung:**
    $$\\int_a^b f(x)\\,dx = \\Big[F(x)\\Big]_a^b = F(b) - F(a)$$
  - **Orientierte Fläche:** Flächen oberhalb der $x$-Achse zählen **positiv**, unterhalb **negativ**!
- **Geometrische Fläche, Mittelwert & Rotationskörper:**
  - **Geometrische Fläche mit $x$-Achse:** Erst **Nullstellen** im Intervall bestimmen, stückweise integrieren und **Beträge addieren**!
  - **Fläche zwischen $f$ und $g$:** Schnittpunkte $a, b$ bestimmen, dann $A = \\int_a^b |f(x) - g(x)|\\,dx$.
  - **Mittelwert einer Funktion auf $[a, b]$:** $\\bar{y} = \\frac{1}{b - a} \\int_a^b f(x)\\,dx$.
  - **Rotationsvolumen um die $x$-Achse:** $V = \\pi \\int_a^b \\big(f(x)\\big)^2\\,dx$ (erst **quadrieren**, dann integrieren!).
- **Integrationstechniken:**
  - **Substitutionsregel** (Umkehrung der Kettenregel): Setze $u = g(x)$, also $du = g'(x)\\,dx \\Rightarrow dx = \\frac{du}{g'(x)}$. Beim bestimmten Integral Grenzen mit transformieren: $\\int_a^b f(g(x))g'(x)\\,dx = \\int_{g(a)}^{g(b)} f(u)\\,du$.
  - **Partielle Integration** (Umkehrung der Produktregel):
    $$\\int u \\cdot v'\\,dx = u \\cdot v - \\int u' \\cdot v\\,dx$$
  - **LIATE-Merkregel für die Wahl von $u$** (was abgeleitet wird): **L**ogarithmus → **I**nverse Trig → **A**lgebraisch ($x^n$) → **T**rigonometrie → **E**xponential ($e^x$).
- **Uneigentliche Integrale & Taylor-Approximation:**
  - **Uneigentliches Integral:** $\\int_a^{\\infty} f(x)\\,dx = \\lim_{B \\to \\infty} \\int_a^B f(x)\\,dx$.
  - **p-Kriterium auf $[1, \\infty)$:** $\\int_1^{\\infty} \\frac{1}{x^p}\\,dx$ konvergiert genau für **$p > 1$** (für $p = 1$: $\\ln B \\to \\infty$, divergiert!).
  - **Taylor-Polynom $n$-ten Grades um $x_0$:**
    $$T_n(x) = \\sum_{k=0}^{n} \\frac{f^{(k)}(x_0)}{k!} (x - x_0)^k$$
  - **Standard-Reihen um $x_0 = 0$:** $e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\dots$, $\\;\\sin x = x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\dots$, $\\;\\cos x = 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\dots$.`,
    lessons: [
      /* ---------- Lektion 9 ---------- */
      {
        id: 'smat-l9',
        title: 'Stammfunktionen & Hauptsatz der Differenzial- und Integralrechnung',
        goal: 'Das Integral als Grenzwert von Rechtecksummen begreifen, Stammfunktionen sicher bilden, den Hauptsatz F(b) − F(a) fehlerfrei anwenden und die orientierte Flächenbilanz verstehen.',
        set: makeSet('smat-l9-set', now, {
          kind: 'math',
          topic: 'Stammfunktionen, Hauptsatz & orientierte Fläche',
          intro: 'Ableiten zerlegt einen Weg in momentane Geschwindigkeiten — Integrieren baut aus allen momentanen Geschwindigkeiten den gesamten zurückgelegten Weg wieder zusammen!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Vom Durchfluss-Sensor zum Gesamtwasserstand',
            role: 'Hydrologie- & Daten-Analyst:in',
            setting: 'Ein Staudamm-Sensor zeichnet sekündlich die Zufluss- und Abflussrate $f(t)$ in $\\text{m}^3/\\text{s}$ auf — positiv bei Regen, negativ beim Ablassen. Du sollst daraus die exakte Netto-Änderung des Wasservolumens berechnen!',
            goal: 'Rechtecksummen mit dem Hauptsatz verbinden, Stammfunktionen sauber bilden und das Vorzeichen der orientierten Fläche im Griff behalten.',
          },
          glossary: [
            { term: 'Stammfunktion F(x)', def: 'Jede Funktion, deren Ableitung wieder $f(x)$ ergibt: $F\'(x) = f(x)$. Sie ist bis auf eine additive Konstante $+ C$ eindeutig.' },
            { term: 'Unbestimmtes Integral', def: 'Die gesamte Familie aller Stammfunktionen $\\int f(x)\\,dx = F(x) + C$ ohne Integrationsgrenzen.' },
            { term: 'Bestimmtes Integral', def: 'Eine konkrete Zahl $\\int_a^b f(x)\\,dx = F(b) - F(a)$ — die orientierte Flächenbilanz zwischen $a$ und $b$.' },
            { term: 'Orientierte Fläche', def: 'Flächenbilanz mit Vorzeichen: Anteile über der $x$-Achse zählen $+$, Anteile unter der $x$-Achse zählen $-$.' },
          ],
          hook: {
            title: 'Erst tippen: Wie viel Strecke legst du zurück, wenn dein Tempo wächst?',
            text: 'Ein Auto beschleunigt gleichmäßig: Seine Geschwindigkeit steigt linear gemäß $v(t) = 2t$ (in $\\text{m/s}$). Nach $t = 4\\,\\text{s}$ fährt es `8 m/s`. Im $v$-$t$-Diagramm bildet die Kurve von $0$ bis $4$ ein rechtwinkliges Dreieck! Wie groß ist seine Fläche (= zurückgelegte Strecke)?',
            analogy: 'Bei konstanter Geschwindigkeit ist Strecke = Rechteckfläche ($v \\cdot t$). Bei veränderlicher Geschwindigkeit ist Strecke die **Fläche unter der Geschwindigkeitskurve**!',
            check: {
              type: 'choice',
              q: 'Welche Strecke (Dreiecksfläche $\\frac{1}{2} \\cdot \\text{Breite} \\cdot \\text{Höhe}$) legt das Auto in den ersten `4 Sekunden` zurück?',
              options: ['$8\\,\\text{m}$', '$16\\,\\text{m}$', '$32\\,\\text{m}$'],
              correct: 1,
              why: 'Dreiecksfläche $= \\frac{1}{2} \\cdot 4 \\cdot 8 = 16\\,\\text{m}$ — und schau auf die Stammfunktion von $2t$: $F(t) = t^2 \\Rightarrow F(4) - F(0) = 16$!',
            },
          },
          bites: [
            {
              title: 'Von Rechtecksummen zur exakten Kurvenfläche (Riemann-Idee)',
              text: 'Wie misst man die Fläche unter einer krummen Kurve $f(x)$ zwischen zwei Grenzen **$a$** und **$b$**? Man schneidet die Fläche in viele schmale **Rechteckstreifen** der Breite $\\Delta x$ und Höhe $f(x_i)$ und summiert ihre Flächen: $\\sum f(x_i) \\cdot \\Delta x$. Bei nur 4 groben Streifen bleiben deutliche Stufenfehler. Macht man die Streifen jedoch unendlich schmal ($\\Delta x \\to 0$, Anzahl $n \\to \\infty$), schmiegt sich die Summe lückenlos an die Kurve an! Aus dem griechischen Summenzeichen $\\Sigma$ wird das langgezogene **Integralzeichen $\\int$** (ein stilisiertes „S“ für *Summa*), und aus $\\Delta x$ wird das winzige **$dx$**: $$\\int_a^b f(x)\\,dx$$',
              analogy: 'Wie ein digitales Foto: Mit 4 groben Pixeln wirkt ein Kreis treppig, mit unendlich feinen Pixeln entsteht die exakt glatte Fläche.',
              takeaway: 'Ein Integral $\\int_a^b f(x)\\,dx$ ist das kontinuierliche Aufsummieren unendlich vieler schmaler Streifen $f(x) \\cdot dx$ von $a$ bis $b$.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wofür steht das kleine Symbol $dx$ am Ende eines Integrals $\\int_a^b f(x)\\,dx$?',
                options: [
                  'Es zeigt die Integrationsvariable $x$ an und steht für die unendlich schmale Streifenbreite $\\Delta x \\to 0$',
                  'Es bedeutet, dass man das Ergebnis noch durch $x$ teilen muss',
                  'Es ist reine Dekoration ohne Bedeutung',
                ],
                correct: 0,
                why: '$f(x)$ ist die Streifenhöhe, $dx$ die infinitesimale Breite — und bei mehreren Variablen legt $dx$ eindeutig fest, nach welcher Variable integriert wird!',
              },
            },
            {
              title: 'Stammfunktionen & das Wunder des Hauptsatzes (HDI)',
              text: 'Statt mühsam unendliche Rechtecksummen auszurechnen, schenkt uns der **Hauptsatz der Differenzial- und Integralrechnung (HDI)** die genialste Abkürzung der Mathematik: **Integrieren ist exakt die Umkehrung des Ableitens!** Such dir irgendeine **Stammfunktion $F(x)$** mit **$F\'(x) = f(x)$** — etwa für $x^n$ (mit $n \\neq -1$) die Potenzregel rückwärts: **$F(x) = \\frac{1}{n+1}x^{n+1}$** (Probe durch Ableiten: $\\frac{n+1}{n+1} x^n = x^n$!). Beim **unbestimmten Integral** schreibst du $\\int f(x)\\,dx = F(x) + C$, weil jede Konstante $C$ beim Ableiten wegfällt. Beim **bestimmten Integral** kürzt sich $C$ automatisch weg: $$\\int_a^b f(x)\\,dx = \\Big[F(x)\\Big]_a^b = F(b) - F(a)$$',
              analogy: 'Statt jeden einzelnen Schritt deiner Bergwanderung (Steigung pro Meter) aufzuaddieren, schaust du einfach auf deinen Höhenmesser am Ziel $F(b)$ und ziehst die Starthöhe $F(a)$ ab!',
              takeaway: 'Hauptsatz: $\\int_a^b f(x)\\,dx = F(b) - F(a)$ mit $F\' = f$. Vergiss beim unbestimmten Integral nie $+ C$ — und mach immer die Ableitungsprobe!',
              pitfall: 'Für $n = -1$, also $\\int \\frac{1}{x}\\,dx$, funktioniert $\\frac{x^{n+1}}{n+1}$ nicht (Division durch 0!) — hier lautet die Stammfunktion **$\\ln|x| + C$**!',
              labIndex: 0,
              check: {
                type: 'gap',
                prompt: 'Eine Stammfunktion zu $f(x) = 4x^3$ lautet $F(x) = {{1}}$ (ohne Konstante $C$).',
                answer: ['x^4', 'x⁴'],
                options: ['x^4', '4x^4', '12x^2', 'x^3'],
                why: 'Exponent um 1 erhöhen ($3 \\to 4$) und durch den neuen Exponenten teilen: $\\frac{4}{4}x^4 = x^4$. Ableitungsprobe: $(x^4)\' = 4x^3$!',
              },
            },
            {
              title: 'Orientierte Fläche: Warum ein Integral 0 oder negativ sein kann',
              text: 'Ein bestimmtes Integral misst **nicht** automatisch die geometrische Fläche, sondern die **orientierte Flächenbilanz**! Liegt der Graph $f(x)$ über der $x$-Achse ($f(x) > 0$), sind die Streifenhöhen positiv → **Plus-Fläche**. Liegt der Graph unter der $x$-Achse ($f(x) < 0$), sind die Streifenhöhen negativ → **Minus-Fläche**! Beim Staudamm ist das sogar erwünscht: `+50 m³` Zufluss und `−50 m³` Abfluss ergeben netto `0 m³` Veränderung! Deshalb ergibt $\\int_{-2}^{2} x\\,dx = 0$, obwohl links und rechts je ein Dreieck der Fläche `2` liegt — beide heben sich exakt auf!',
              analogy: 'Wie dein Kontostand: `100 €` Einzahlung und `100 €` Abbuchung ergeben als Integral (Kontobilanz) `0 €`, obwohl `200 €` Gesamtumsatz bewegt wurden.',
              takeaway: 'Das bestimmte Integral liefert die **Netto-Bilanz** (orientierte Fläche: $+$ über der Achse, $-$ darunter) — erst Beträge liefern die geometrische Gesamtfläche.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Für jede stetige Funktion $f$ gilt: Wenn $\\int_a^b f(x)\\,dx = 0$ ist, muss $f(x)$ überall auf $[a, b]$ gleich $0$ sein.',
                answer: false,
                why: 'Falsch! Zum Beispiel gilt $\\int_{-1}^{1} x\\,dx = 0$ oder $\\int_0^{2\\pi} \\sin(x)\\,dx = 0$, weil positive und negative Teilflächen gleich groß sind!',
              },
            },
          ],
          figures: [
            {
              caption: 'Interaktive Integral-Ansicht: Schalte zwischen 4 Rechtecken, 12 Rechtecken und dem exakten Integral F(b) − F(a) um!',
              diagram: {
                type: 'preset',
                preset: 'integral',
                title: 'Integral als orientierte Fläche',
              },
            },
            {
              caption: 'Orientierte Fläche von f(x) = x auf [−2, 2]: Die negative Fläche (−2) links und die positive Fläche (+2) rechts heben sich zu 0 auf.',
              diagram: {
                type: 'plot',
                title: 'Orientierte Fläche: ∫₋₂² x dx = −2 + 2 = 0',
                x: { label: 'x', min: -2.5, max: 2.5 },
                y: { label: 'f(x)', min: -2.5, max: 2.5 },
                functions: [
                  { label: 'f(x) = x', expr: 'x' },
                  { label: 'x-Achse (y = 0)', expr: '0' },
                ],
                points: [{ x: 0, label: 'Vorzeichenwechsel x = 0' }],
              },
            },
          ],
          example: {
            problem: 'Berechne das bestimmte Integral $\\int_1^3 (3x^2 - 4x + 2)\\,dx$ mit dem Hauptsatz.',
            steps: [
              'Bilde gliedweise eine Stammfunktion $F(x)$: $\\int 3x^2\\,dx = x^3$, $\\int (-4x)\\,dx = -2x^2$, $\\int 2\\,dx = 2x \\Rightarrow F(x) = x^3 - 2x^2 + 2x$.',
              'Ableitungsprobe im Kopf: $F\'(x) = 3x^2 - 4x + 2$ ✓ — stimmt exakt!',
              'Obere Grenze $b = 3$ einsetzen: $F(3) = 3^3 - 2 \\cdot 3^2 + 2 \\cdot 3 = 27 - 18 + 6 = 15$.',
              'Untere Grenze $a = 1$ einsetzen: $F(1) = 1^3 - 2 \\cdot 1^2 + 2 \\cdot 1 = 1 - 2 + 2 = 1$.',
              'Hauptsatz $F(3) - F(1) = 15 - 1 = 14$.',
            ],
            answer: '$\\int_1^3 (3x^2 - 4x + 2)\\,dx = 14$',
            checkpoint: {
              afterStep: 2,
              question: 'Warum brauchen wir beim bestimmten Integral die Integrationskonstante $+ C$ nicht mitzuschleppen?',
              options: [
                'Weil in (F(b) + C) − (F(a) + C) die Konstante C sich immer zu 0 weghebt',
                'Weil C beim bestimmten Integral immer 1 ist',
                'Weil Polynome keine Konstante C besitzen',
              ],
              correct: 0,
              explain: '$C - C = 0$ — deshalb reicht jede beliebige Stammfunktion (am einfachsten mit $C = 0$)!',
            },
            whatIf: {
              question: 'Was passiert mit dem Integralwert, wenn wir obere und untere Grenze vertauschen ($\\int_3^1$ statt $\\int_1^3$)?',
              answer: 'Das Vorzeichen dreht sich exakt um: $F(1) - F(3) = 1 - 15 = -14$! Allgemein: $\\int_b^a f = -\\int_a^b f$.',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Hauptsatz live: ∫ₐᵇ x² dx = (b³ − a³) / 3',
              expr: '(b^3 - a^3) / 3',
              vars: [
                { name: 'a', label: 'Untergrenze a', min: -3, max: 3, step: 0.5, value: 0, unit: '' },
                { name: 'b', label: 'Obergrenze b', min: -3, max: 4, step: 0.5, value: 3, unit: '' },
              ],
              plot: 'b',
              result: { label: 'Integralwert', unit: '' },
              ask: 'Stelle a = 0, b = 3 ein (ergibt 9) und vertausche dann a = 3, b = 0: Beobachte den Vorzeichenwechsel auf −9!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Berechne mit dem Hauptsatz das bestimmte Integral $\\int_0^3 3x^2\\,dx$.',
              answer: { type: 'number', value: '27', tolerance: 0 },
              hints: ['Eine Stammfunktion zu $3x^2$ ist $F(x) = x^3$. Berechne $F(3) - F(0)$!'],
              steps: ['$\\int_0^3 3x^2\\,dx = [x^3]_0^3 = 3^3 - 0^3 = 27$.'],
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 1,
              problem: 'Berechne die orientierte Fläche $\\int_{-2}^{2} x^3\\,dx$.',
              answer: { type: 'number', value: '0', tolerance: 0 },
              hints: ['Nutze $F(x) = \\frac{1}{4}x^4$ (oder die Punktsymmetrie von $x^3$ auf einem symmetrischen Intervall!).'],
              steps: ['$F(2) - F(-2) = \\frac{16}{4} - \\frac{16}{4} = 4 - 4 = 0$.'],
            },
            {
              type: 'hotspot',
              afterBite: 2,
              level: 2,
              prompt: 'Klicke in der interaktiven Integral-Grafik auf den Hinweis zur **orientierten Fläche** (Vorzeichenregel über/unter der $x$-Achse)!',
              diagram: {
                type: 'preset',
                preset: 'integral',
                title: 'Integral als orientierte Fläche',
              },
              targetId: 'vorzeichen',
              hints: ['Schau am unteren Rand der Grafik auf die Formel-Kapsel mit dem Hinweis „+ über Achse“.'],
              explain: 'Das Integral summiert Flächen mit Vorzeichen — erst durch Aufspalten an Nullstellen erhält man den reinen geometrischen Flächeninhalt.',
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 2,
              prompt: 'Vervollständige die Kernaussagen zu Stammfunktion und Hauptsatz.',
              text: 'Beim unbestimmten Integral $\\int f(x)\\,dx = F(x) + C$ darf die {{1}} nicht fehlen; die Stammfunktion von $\\frac{1}{x}$ lautet {{2}} $+ C$.',
              gaps: [
                ['Integrationskonstante', 'Konstante C', 'Konstante'],
                ['ln|x|', 'ln(|x|)', 'ln(x)'],
              ],
              distractors: ['Steigung', 'x^0'],
              hints: ['Konstanten fallen beim Ableiten weg; welche Funktion abgeleitet ergibt $\\frac{1}{x}$?'],
            },
            {
              type: 'spotError',
              level: 3,
              prompt: 'Boss-Check: Bei der Berechnung von $\\int_{-1}^{2} (2x - 1)\\,dx$ steckt ein klassischer Vorzeichenfehler. Finde ihn!',
              steps: [
                'Schritt 1: Stammfunktion bestimmen: $F(x) = x^2 - x$.',
                'Schritt 2: Obere Grenze einsetzen: $F(2) = 2^2 - 2 = 2$.',
                'Schritt 3: Untere Grenze einsetzen: $F(-1) = (-1)^2 - (-1) = 1 - 1 = 0$.',
                'Schritt 4: Differenz bilden: $F(2) - F(-1) = 2 - 0 = 2$.',
              ],
              errorIndex: 2,
              fixes: [
                'Minus mal Minus ergibt Plus! $F(-1) = (-1)^2 - (-1) = 1 + 1 = 2$, daher ist das Integral $F(2) - F(-1) = 2 - 2 = 0$!',
                'Die Stammfunktion von $2x - 1$ ist $2x^2 - x$.',
                'Man muss in Schritt 4 $F(-1) - F(2)$ statt $F(2) - F(-1)$ rechnen.',
              ],
              correctFix: 0,
              hints: ['Prüfe in Schritt 3 das Vorzeichen von $-(-1)$ ganz genau!'],
              explain: 'Ein Klassiker in Klausuren: $(-1)^2 - (-1) = 1 + 1 = 2$. Damit ist $\\int_{-1}^2 (2x - 1)\\,dx = 2 - 2 = 0$!',
            },
          ],
        }),
      },

      /* ---------- Lektion 10 ---------- */
      {
        id: 'smat-l10',
        title: 'Fläche zwischen Kurven, Mittelwert & Rotationskörper',
        goal: 'Geometrische Flächen mit Nullstellen-Zerlegung und zwischen zwei Graphen sauber berechnen, Funktionsmittelwerte bestimmen und 3D-Rotationsvolumina über π∫f(x)² dx herleiten.',
        set: makeSet('smat-l10-set', now, {
          kind: 'math',
          topic: 'Flächen zwischen Kurven, Mittelwert & Rotationskörper',
          intro: 'Aus einer 2D-Kurve wird eine exakte 3D-Vase, ein Weinglas oder ein Raketentank — und wir lernen, warum beim Flächenberechnen jede einzelne Nullstelle zählt!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Geometrie- & 3D-Volumen-Werkstatt',
            role: 'CAD- & Konstruktions-Ingenieur:in',
            setting: 'Für einen neuen Parabol-Behälter musst du Querschnittsfläche, mittlere Wandhöhe und das exakte Füllvolumen als Rotationskörper um die $x$-Achse berechnen.',
            goal: 'Flächen zwischen zwei Kurven ohne Auslöschungsfehler bestimmen, den kontinuierlichen Mittelwert berechnen und $\\pi \\int f(x)^2\\,dx$ fehlerfrei anwenden.',
          },
          glossary: [
            { term: 'Geometrische Fläche', def: 'Stets positive Gesamtfläche zwischen Graph und $x$-Achse: an allen Nullstellen aufteilen und Beträge $|\\int|$ addieren.' },
            { term: 'Differenzfunktion d(x)', def: 'Abstand zweier Kurven $d(x) = f(x) - g(x)$ — integriert zwischen zwei Schnittpunkten liefert $|\\int_a^b (f(x) - g(x))\\,dx|$ die eingeschlossene Fläche.' },
            { term: 'Funktionsmittelwert', def: 'Die konstante Höhe $\\bar{y} = \\frac{1}{b - a} \\int_a^b f(x)\\,dx$, deren Rechteck auf $[a, b]$ exakt dieselbe Fläche wie $f$ hat.' },
            { term: 'Rotationsvolumen', def: 'Volumen des 3D-Körpers bei Drehung von $f(x)$ um die $x$-Achse: $V = \\pi \\int_a^b (f(x))^2\\,dx$ (Summe dünner Kreisscheiben!).' },
          ],
          hook: {
            title: 'Erst tippen: Wie entsteht aus einem 2D-Funktionsgraphen ein 3D-Volumen?',
            text: 'Lässt du die Kurve $y = f(x)$ um die $x$-Achse rotieren, beschreibt jeder schmale Streifen der Breite $dx$ eine dünne **Kreisscheibe** mit Radius $r = f(x)$. Welche Volumenformel hat eine solche Kreisscheibe?',
            analogy: 'Wie eine Salami, die in hauchdünne runde Scheiben geschnitten ist: Jede Scheibe hat Grundfläche $\\pi r^2$ mal Dicke $dx$!',
            check: {
              type: 'choice',
              q: 'Welches Volumen hat eine einzelne hauchdünne Rotationsscheibe an der Stelle $x$ mit Radius $r = f(x)$ und Dicke $dx$?',
              options: ['$\\pi \\cdot (f(x))^2 \\cdot dx$', '$2\\pi \\cdot f(x) \\cdot dx$', '$\\pi \\cdot f(x) \\cdot dx$'],
              correct: 0,
              why: 'Die Kreisfläche einer Scheibe ist $\\pi r^2 = \\pi (f(x))^2$, multipliziert mit der Scheibendicke $dx$ — aufsummiert ergibt sich $V = \\pi \\int_a^b f(x)^2\\,dx$!',
            },
          },
          bites: [
            {
              title: 'Nullstellen-Check & Fläche zwischen zwei Kurven',
              text: 'Willst du die echte **geometrische Fläche** zwischen $f(x)$ und der $x$-Achse auf $[a, b]$ berechnen, darfst du niemals blind von $a$ bis $b$ durchintegrieren — positive und negative Flächen würden sich sonst gegenseitig auffressen! Die eiserne Regel lautet: **(1) Nullstellen** von $f$ innerhalb $(a, b)$ suchen, **(2) Teilintervalle** getrennt integrieren, **(3) Beträge addieren**: $A = |\\int_a^{x_1} f| + |\\int_{x_1}^b f|$. Genau dasselbe Prinzip gilt für die **Fläche zwischen zwei Kurven $f$ und $g$**: Suche zuerst alle **Schnittpunkte** ($f(x) = g(x)$) und integriere zwischen benachbarten Schnittpunkten die Differenz **$A = \\int_{x_1}^{x_2} |f(x) - g(x)|\\,dx$** (obere Kurve minus untere Kurve)!',
              analogy: 'Wenn zwei Zäune eine Wiese einschließen, ist die Breite an jeder Stelle $x$ einfach „oberer Zaun minus unterer Zaun“ — egal ob beide Zäune über oder unter der $x$-Achse verlaufen!',
              takeaway: 'Nie über Null- oder Schnittstellen hinweg integrieren! Erst $f(x) = 0$ bzw. $f(x) = g(x)$ lösen, dann teilintervallweise Beträge addieren.',
              figure: 0,
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Die Funktion $f(x) = x$ schneidet die $x$-Achse bei $x = 0$. Wie groß ist der **geometrische Flächeninhalt** zwischen $f(x) = x$ und der $x$-Achse auf $[-2,\\; 2]$?',
                options: ['$0$', '$2$', '$4$'],
                correct: 2,
                why: 'Auf $[-2, 0]$ ist $|\\int_{-2}^0 x\\,dx| = |-2| = 2$; auf $[0, 2]$ ist $|\\int_0^2 x\\,dx| = 2$. Zusammen $2 + 2 = 4$ (nicht $0$)!',
              },
            },
            {
              title: 'Mittelwert einer kontinuierlichen Funktion',
              text: 'Den Durchschnitt von 5 Messwerten kennst du: Summe geteilt durch 5. Aber wie bildet man den **Mittelwert einer stetigen Kurve** $f(x)$ (z. B. der Tagestemperatur über 24 Stunden) mit unendlich vielen Punkten? Statt der Summe nehmen wir das **Integral**, und statt der Anzahl teilen wir durch die **Intervallbreite $(b - a)$**: $$\\bar{y} = \\frac{1}{b - a} \\int_a^b f(x)\\,dx$$ Geometrisch gesprochen: Stell dir die Fläche unter $f(x)$ wie flüssiges Wasser in einem Aquarium von $a$ bis $b$ vor. Lässt du das Wasser sich glatt einpendeln, ist der entstehende ebene Wasserspiegel exakt die mittlere Höhe $\\bar{y}$!',
              analogy: 'Wellen im Aquarium glätten sich zu einem waagerechten Wasserspiegel derselben Gesamtfläche: $\\text{Höhe } \\bar{y} \\times \\text{Breite } (b - a) = \\text{Fläche } \\int_a^b f(x)\\,dx$.',
              takeaway: 'Funktionsmittelwert = Integral geteilt durch Intervalllänge: $\\bar{y} = \\frac{1}{b - a} \\int_a^b f(x)\\,dx$.',
              check: {
                type: 'gap',
                prompt: 'Wenn $\\int_1^5 f(x)\\,dx = 20$ gilt, beträgt der Mittelwert $\\bar{y}$ von $f$ auf dem Intervall $[1,\\; 5]$ genau {{1}}.',
                answer: ['5'],
                options: ['4', '5', '10', '20'],
                why: 'Die Intervallbreite ist $5 - 1 = 4$, also $\\bar{y} = \\frac{20}{4} = 5$.',
              },
            },
            {
              title: 'Rotationskörper um die x-Achse: Die Scheibenformel π∫f(x)² dx',
              text: 'Dreht sich der Graph von $f(x)$ im Intervall $[a, b]$ einmal rund um die $x$-Achse, entsteht ein symmetrischer 3D-Körper (Zylinder, Kegel, Kugel, Sektkelch). Da jede infinitesimale Scheibe das Volumen $\\pi \\cdot (f(x))^2 \\cdot dx$ besitzt, liefert das Integral sofort das exakte **Rotationsvolumen**: $$V = \\pi \\int_a^b \\big(f(x)\\big)^2\\,dx$$ Ein geniales Beispiel: Rotiere die Gerade $f(x) = \\frac{r}{h} x$ auf $[0, h]$ → $V = \\pi \\int_0^h \\frac{r^2}{h^2} x^2\\,dx = \\pi \\frac{r^2}{h^2} \\left[\\frac{x^3}{3}\\right]_0^h = \\frac{1}{3} \\pi r^2 h$ — du hast soeben die klassische **Kegelvolumen-Formel** aus dem Nichts bewiesen!',
              analogy: 'Erst quadrierst du jeden einzelnen Radius ($r^2$), damit jede Scheibe ihre Kreisfläche hat — danach addiert das Integral alle Scheiben zum 3D-Körper.',
              takeaway: 'Rotationsvolumen um die $x$-Achse: $V = \\pi \\int_a^b (f(x))^2\\,dx$ — das Quadrat steht **im** Integral, niemals außerhalb!',
              contrast: {
                myth: 'Ich berechne einfach erst die Fläche $A = \\int_a^b f(x)\\,dx$ und quadriere am Ende: $V = \\pi \\cdot A^2$.',
                reality: 'Falsch! $\\left(\\int f(x)\\,dx\\right)^2$ ist fast immer ein völlig anderer Wert als $\\int (f(x))^2\\,dx$. Du musst **erst** $f(x)$ quadrieren und **dann** integrieren!',
                why: 'Für $f(x) = x$ auf $[0, 1]$ ist $\\int_0^1 x^2\\,dx = \\frac{1}{3}$, aber $(\\int_0^1 x\\,dx)^2 = (\\frac{1}{2})^2 = \\frac{1}{4} \\neq \\frac{1}{3}$!',
              },
              figure: 1,
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Beim Rotationsvolumen von $f(x) = \\sqrt{x}$ auf $[0,\\; 4]$ fällt durch das Quadrieren $(f(x))^2 = x$ die Wurzel komplett weg!',
                answer: true,
                why: 'Genau! $V = \\pi \\int_0^4 (\\sqrt{x})^2\\,dx = \\pi \\int_0^4 x\\,dx = \\pi [\\frac{1}{2}x^2]_0^4 = 8\\pi$.',
              },
            },
          ],
          figures: [
            {
              caption: 'Eingeschlossene Fläche zwischen f(x) = x (oben) und g(x) = x² (unten) zwischen ihren Schnittpunkten (0|0) und (1|1).',
              diagram: {
                type: 'plot',
                title: 'Fläche zwischen f(x) = x und g(x) = x²',
                x: { label: 'x', min: -0.2, max: 1.4 },
                y: { label: 'y', min: -0.1, max: 1.5 },
                functions: [
                  { label: 'f(x) = x', expr: 'x' },
                  { label: 'g(x) = x²', expr: 'x^2' },
                ],
                points: [
                  { x: 0, label: 'S₁(0|0)' },
                  { x: 1, label: 'S₂(1|1)' },
                ],
              },
            },
            {
              caption: 'Die drei wichtigsten Integral-Anwendungen im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Drei Anwendungen des bestimmten Integrals',
                columns: [
                  { title: 'Geometrische Fläche', items: ['Null-/Schnittstellen suchen', 'Teilintervalle einzeln', 'Beträge |∫| addieren'] },
                  { title: 'Mittelwert', items: ['Formel: (1/(b−a)) · ∫ f(x) dx', 'Glättet Kurve auf Rechteck', 'Gleiche Einheit wie f(x)'] },
                  { title: 'Rotationsvolumen', items: ['Formel: π · ∫ (f(x))² dx', 'Summe dünner Kreisscheiben', 'Erst quadrieren, dann ∫!'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne die eingeschlossene Fläche zwischen $f(x) = 4 - x^2$ und $g(x) = x + 2$.',
            steps: [
              'Schnittpunkte bestimmen ($f(x) = g(x)$): $4 - x^2 = x + 2 \\iff x^2 + x - 2 = 0 \\iff (x + 2)(x - 1) = 0 \\Rightarrow x_1 = -2,\\; x_2 = 1$.',
              'Differenzfunktion aufstellen: $d(x) = f(x) - g(x) = (4 - x^2) - (x + 2) = -x^2 - x + 2$. (Probe bei $x = 0$: $d(0) = +2 > 0$, also liegt $f$ oben.)',
              'Stammfunktion bilden: $D(x) = -\\frac{1}{3}x^3 - \\frac{1}{2}x^2 + 2x$.',
              'Hauptsatz anwenden: $D(1) = -\\frac{1}{3} - \\frac{1}{2} + 2 = \\frac{7}{6}$; $D(-2) = \\frac{8}{3} - 2 - 4 = -\\frac{10}{3} = -\\frac{20}{6}$.',
              'Fläche: $A = D(1) - D(-2) = \\frac{7}{6} - \\left(-\\frac{20}{6}\\right) = \\frac{27}{6} = 4{,}5$.',
            ],
            answer: 'Eingeschlossene Fläche $A = \\frac{9}{2} = 4{,}5$ Flächeneinheiten.',
            checkpoint: {
              afterStep: 0,
              question: 'Warum müssen wir zuerst $f(x) = g(x)$ lösen, bevor wir das Integral ansetzen?',
              options: [
                'Die Schnittpunkte liefern genau die Integrationsgrenzen a und b der eingeschlossenen Fläche',
                'Man braucht die Schnittpunkte als Exponenten',
                'Ohne Schnittpunkte darf man Polynome nicht integrieren',
              ],
              correct: 0,
              explain: 'Die beiden Schnittpunkte $x_1 = -2$ und $x_2 = 1$ begrenzen die eingeschlossene Fläche links und rechts.',
            },
            whatIf: {
              question: 'Was wäre passiert, wenn wir statt $f - g$ umgekehrt $g - f$ integriert hätten?',
              answer: 'Es käme exakt $-4{,}5$ heraus — der Betrag $|{-4{,}5}| = 4{,}5$ bleibt identisch! Nur bei mehreren Teilflächen dazwischen muss man pro Teilintervall den Betrag nehmen.',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Rotationskegel V = (1/3) · π · r² · h',
              expr: 'pi * r^2 * h / 3',
              vars: [
                { name: 'r', label: 'Radius r', min: 1, max: 6, step: 0.5, value: 3, unit: 'cm' },
                { name: 'h', label: 'Höhe h', min: 1, max: 10, step: 0.5, value: 6, unit: 'cm' },
              ],
              plot: 'r',
              result: { label: 'Kegelvolumen V', unit: 'cm³' },
              ask: 'Beobachte den parabolischen Anstieg über r: Verdoppelst du den Radius r, vervierfacht sich das Rotationsvolumen (wegen r² im Integral)!',
            },
            {
              type: 'function',
              expr: 'a*x - b*x^2',
              params: { a: 2, b: 1 },
              min: -0.5,
              max: 2.5,
              ask: 'Verändere a und b in f(x) = a·x − b·x² und finde die beiden Nullstellen x = 0 und x = a/b, die den Parabelbogen einschließen!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Berechne die eingeschlossene Fläche zwischen $f(x) = x$ und $g(x) = x^2$ auf dem Intervall $[0,\\; 1]$ (als Bruch oder Dezimalzahl).',
              answer: { type: 'fraction', value: '1/6', tolerance: 0.002 },
              hints: ['Integriere $\\int_0^1 (x - x^2)\\,dx = \\left[\\frac{1}{2}x^2 - \\frac{1}{3}x^3\\right]_0^1$.'],
              steps: ['$\\frac{1}{2} - \\frac{1}{3} = \\frac{3 - 2}{6} = \\frac{1}{6} \\approx 0{,}167$.'],
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Bestimme den **Mittelwert** $\\bar{y}$ der Funktion $f(x) = 3x^2$ auf dem Intervall $[0,\\; 2]$.',
              answer: { type: 'number', value: '4', tolerance: 0.01 },
              hints: ['Berechne zuerst $\\int_0^2 3x^2\\,dx = [x^3]_0^2 = 8$ und teile dann durch die Intervalllänge $2 - 0 = 2$.'],
              steps: ['$\\bar{y} = \\frac{1}{2 - 0} \\int_0^2 3x^2\\,dx = \\frac{1}{2} \\cdot 8 = 4$.'],
            },
            {
              type: 'tune',
              afterBite: 2,
              level: 2,
              prompt: 'Designe einen konischen Trichter als Rotationskörper ($V = \\frac{1}{3}\\pi r^2 h$): Stelle Radius $r$ und Höhe $h$ so ein, dass das Füllvolumen im Zielbereich **100 cm³ (±5 cm³)** liegt!',
              expr: 'pi * r^2 * h / 3',
              vars: [
                { name: 'r', label: 'Radius r', min: 1, max: 6, step: 0.5, init: 2 },
                { name: 'h', label: 'Höhe h', min: 2, max: 12, step: 1, init: 4 },
              ],
              result: { label: 'Rotationsvolumen V', unit: 'cm³' },
              plot: { xVar: 'r', min: 1, max: 6 },
              goal: { kind: 'target', value: 100, tolerance: 5, claim: 'Triff das Volumen V = 100 ± 5 cm³!' },
              predictFirst: {
                q: 'Welcher Parameter beeinflusst das Rotationsvolumen stärker: eine Verdopplung von $r$ oder eine Verdopplung von $h$?',
                options: [
                  'Verdopplung von r (vervierfacht V wegen r² im Integral)',
                  'Verdopplung von h (vervierfacht V)',
                  'Beide haben genau denselben linearen Effekt',
                ],
                correct: 0,
              },
              hints: ['Probiere z. B. $r = 3{,}5\\,\\text{cm}$ und $h = 8\\,\\text{cm}$ ($V \\approx 102{,}6\\,\\text{cm}^3$) oder $r = 4\\,\\text{cm}, h = 6\\,\\text{cm}$ ($V \\approx 100{,}5\\,\\text{cm}^3$)!'],
              explain: 'Bei $r = 4, h = 6$ ergibt $V = \\frac{1}{3}\\pi \\cdot 16 \\cdot 6 = 32\\pi \\approx 100{,}53\\,\\text{cm}^3$ — Volltreffer!',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Jemand berechnet das Rotationsvolumen von $f(x) = x$ auf $[0,\\; 2]$ um die $x$-Achse. Wo liegt der klassische Fehler?',
              steps: [
                'Schritt 1: Identifiziere das Intervall $[0,\\; 2]$ und den Radius $r(x) = f(x) = x$.',
                'Schritt 2: Berechne zuerst das normale Integral $\\int_0^2 x\\,dx = [\\frac{1}{2}x^2]_0^2 = 2$.',
                'Schritt 3: Quadriere das Ergebnis erst am Ende und multipliziere mit $\\pi$: $V = \\pi \\cdot 2^2 = 4\\pi$.',
              ],
              errorIndex: 2,
              fixes: [
                'Erst $f(x)$ **im Integral** quadrieren, dann integrieren: $V = \\pi \\int_0^2 x^2\\,dx = \\pi [\\frac{1}{3}x^3]_0^2 = \\frac{8}{3}\\pi$!',
                'Man darf bei Rotationskörpern kein $\\pi$ multiplizieren.',
                'In Schritt 2 ist $\\int_0^2 x\\,dx = 4$.',
              ],
              correctFix: 0,
              hints: ['Steht das Quadrat in $\\pi \\int (f(x))^2\\,dx$ vor oder nach dem Integrieren?'],
              explain: 'Das Quadrat gehört **innen** an den Integranden $f(x)^2$ — das echte Kegelvolumen hier ist $\\frac{1}{3}\\pi \\cdot 2^2 \\cdot 2 = \\frac{8}{3}\\pi$, nicht $4\\pi$!',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Regeln gelten für die Berechnung der **geometrischen Gesamtfläche** zwischen $f(x)$ und der $x$-Achse auf $[a, b]$?',
              options: [
                'Man bestimmt zuerst alle Nullstellen von $f$ im offenen Intervall $(a, b)$.',
                'Man zerlegt $[a, b]$ an den Nullstellen in Teilintervalle und integriert jedes einzeln.',
                'Man setzt um jedes Teilintegral Betragsstriche und addiert die Beträge.',
                'Man kann immer direkt $|\\int_a^b f(x)\\,dx|$ rechnen, ohne die Nullstellen zu kennen.',
              ],
              correct: [0, 1, 2],
              hints: ['Was liefert $|\\int_{-2}^2 x\\,dx|$ im Vergleich zur echten Fläche $4$?'],
              explain: 'Betragsstriche um das Gesamtintegral retten nicht vor Auslöschung innen ($|-2 + 2| = 0 \\neq 4$) — Beträge gehören um jedes Teilintervall!',
            },
          ],
        }),
      },

      /* ---------- Lektion 11 ---------- */
      {
        id: 'smat-l11',
        title: 'Integrationstechniken: Substitution & Partielle Integration',
        goal: 'Verkettete Integrale mit der Substitutionsregel vereinfachen sowie Produkte mit der partiellen Integration und der LIATE-Merkregel zielstrebig lösen.',
        set: makeSet('smat-l11-set', now, {
          kind: 'math',
          topic: 'Substitutionsregel & Partielle Integration (LIATE)',
          intro: 'Was tun, wenn das Integral kein Standard-Tabelleneintrag mehr ist — wie $\\int 2x e^{x^2}\\,dx$ oder $\\int x \\cdot e^x\\,dx$? Jetzt schalten wir die beiden großen Profi-Techniken frei!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Code-Knacker für schwierige Integrale',
            role: 'Analysis-Strateg:in',
            setting: 'Vor dir liegen verschachtelte Integrale aus Statistik, Physik und Signalverarbeitung. Du musst auf einen Blick erkennen: Reicht direktes Integrieren, zündet die Substitution oder löst LIATE das Produkt?',
            goal: 'Substitutions-Workflow (inkl. Grenzen-Umrechnung!) und partielle Integration mit der LIATE-Regel fehlerfrei beherrschen.',
          },
          glossary: [
            { term: 'Substitutionsregel', def: 'Umkehrung der Kettenregel: Ersetzt einen komplizierten inneren Ausdruck durch eine neue Variable $u = g(x)$ samt $dx = \\frac{du}{g\'(x)}$.' },
            { term: 'Partielle Integration', def: 'Umkehrung der Produktregel: $\\int u \\cdot v\'\\,dx = u \\cdot v - \\int u\' \\cdot v\\,dx$ — verschiebt das Ableiten auf den einfacheren Faktor.' },
            { term: 'LIATE-Regel', def: 'Bewährte Prioritätsliste für die Wahl von $u$ (zum Ableiten): **L**ogarithmus, **I**nverse Trig, **A**lgebraisch ($x^n$), **T**rig, **E**xponential.' },
            { term: 'Grenzen-Transformation', def: 'Bei bestimmten Integralen mit Substitution werden $a, b$ sofort zu $u(a), u(b)$ umgerechnet — dann spart man sich die Rücksubstitution!' },
          ],
          hook: {
            title: 'Erst tippen: Welche Ableitungsregel wird durch die Substitution rückgängig gemacht?',
            text: 'Betrachte das Integral $\\int 2x \\cdot e^{x^2}\\,dx$. Fällt dir auf, dass der vordere Faktor **$2x$** exakt die Ableitung des Exponenten **$x^2$** ist? Welche Ableitungsregel erzeugt genau solche Strukturen?',
            analogy: 'Wenn du ein Geschenk wieder einpackst, machst du die Auspack-Schritte exakt rückwärts: Kettenregel rückwärts = Substitution; Produktregel rückwärts = Partielle Integration!',
            check: {
              type: 'choice',
              q: 'Welche Ableitungsregel ist das exakte Gegenstück zur Substitutionsregel?',
              options: ['Die Kettenregel', 'Die Produktregel', 'Die Summenregel'],
              correct: 0,
              why: 'Da $(e^{x^2})\' = 2x \\cdot e^{x^2}$ per Kettenregel gilt, kehrt die Substitution $u = x^2$ genau diesen Schritt um!',
            },
          },
          bites: [
            {
              title: 'Substitutionsregel: Innere Struktur durch u ersetzen',
              text: 'Immer wenn im Integranden eine **verschachtelte Funktion** $f(g(x))$ steckt — und idealerweise die Ableitung $g\'(x)$ (bis auf einen Zahlenfaktor) gleich mit dabeisteht — zündet die **Substitutionsregel**: (1) Setze **$u = g(x)$**. (2) Bilde das Differenzial **$\\frac{du}{dx} = g\'(x) \\iff dx = \\frac{du}{g\'(x)}$**. (3) Setze $u$ und $dx$ ein — das lästige $x$ kürzt sich magisch heraus! Beispiel: $\\int 2x \\cdot e^{x^2}\\,dx$ mit $u = x^2 \\Rightarrow dx = \\frac{du}{2x}$ wird zu $\\int 2x \\cdot e^u \\cdot \\frac{du}{2x} = \\int e^u\\,du = e^u + C = e^{x^2} + C$. Bei **bestimmten Integralen** rechne direkt die Grenzen $u(a)$ und $u(b)$ um — dann musst du am Ende **nicht** einmal rücksubstituieren!',
              analogy: 'Wie ein Währungstausch vor dem Einkaufen: Erst alles inklusive Preisschildern (Grenzen) sauber in Euro ($u$) umrechnen, dann einfach rechnen.',
              takeaway: 'Substitution = Kettenregel rückwärts: $u = g(x)$, $dx = \\frac{du}{g\'(x)}$, und bei bestimmten Integralen sofort die Grenzen auf $u(a)$ und $u(b)$ anpassen!',
              pitfall: 'Der Klassiker bei bestimmten Integralen: Wenn du zu $u$ wechselst, dürfen niemals die alten $x$-Grenzen $a, b$ einfach am $u$-Integral kleben bleiben!',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Für $\\int_0^3 (2x + 1)^4\\,dx$ wählst du die Substitution $u = 2x + 1$. Wie lauten die **neuen Grenzen** für $u$?',
                options: ['Von $u = 0$ bis $u = 3$', 'Von $u = 1$ bis $u = 7$', 'Von $u = 2$ bis $u = 6$'],
                correct: 1,
                why: 'Untere Grenze: $u(0) = 2\\cdot 0 + 1 = 1$. Obere Grenze: $u(3) = 2\\cdot 3 + 1 = 7$.',
              },
            },
            {
              title: 'Partielle Integration: Die Produktregel im Rückwärtsgang',
              text: 'Steht vor dir ein Produkt wie $\\int x \\cdot e^x\\,dx$ oder $\\int x \\cdot \\cos(x)\\,dx$, bei dem die Substitution nicht kürzt, hilft die **partielle Integration**. Sie entsteht durch bloßes Umstellen der Produktregel $(u\\cdot v)\' = u\'v + uv\'$: $$\\int u \\cdot v\'\\,dx = u \\cdot v - \\int u\' \\cdot v\\,dx$$ Der Trick: Du wählst **einen** Faktor als **$u$** (den du ableitest → er soll einfacher werden!) und den anderen als **$v\'$** (den du leicht integrieren kannst). Bei $\\int x \\cdot e^x\\,dx$ wählen wir $u = x$ (wird beim Ableiten zu $u\' = 1$!) und $v\' = e^x$ (bleibt beim Integrieren $v = e^x$). Schon verschwindet das $x$: $x \\cdot e^x - \\int 1 \\cdot e^x\\,dx = x e^x - e^x + C = (x - 1)e^x + C$!',
              analogy: 'Wie ein Tauschgeschäft: Du gibst dem unangenehmen Faktor $x$ die Ableitung (damit er verschwindet) und dem geduldigen Faktor $e^x$ das Integral (der es mühelos wegsteckt).',
              takeaway: 'Partielle Integration: $\\int u\\cdot v\'\\,dx = u\\cdot v - \\int u\'\\cdot v\\,dx$ — Ziel ist es, dass das neue Integral $\\int u\'\\cdot v\\,dx$ deutlich leichter wird!',
              check: {
                type: 'tf',
                statement: 'Würde man bei $\\int x \\cdot e^x\\,dx$ umgekehrt $u = e^x$ und $v\' = x$ wählen, würde das Restintegral komplizierter ($\\frac{1}{2}x^2 e^x$) statt einfacher.',
                answer: true,
                why: 'Genau! Dann wächst der Grad von $x$ auf $x^2$ — die richtige Rollenverteilung zwischen $u$ und $v\'$ entscheidet über Erfolg oder Sackgasse!',
              },
            },
            {
              title: 'Die LIATE-Merkregel: Immer sofort das richtige u wählen',
              text: 'Woher weißt du in 2 Sekunden, welcher Faktor $u$ (zum Ableiten) und welcher $v\'$ (zum Integrieren) sein soll? Folge der weltberühmten **LIATE-Prioritätsliste** von oben nach unten — wer weiter **oben** steht, wird **$u$**: (1) **L**ogarithmisch ($\\ln x$), (2) **I**nvers-trigonometrisch ($\\arctan x, \\arcsin x$), (3) **A**lgebraisch / Polynom ($x, x^2$), (4) **T**rigonometrisch ($\\sin x, \\cos x$), (5) **E**xponential ($e^x$). Warum? $\\ln x$ ist schwer zu integrieren, aber seine Ableitung $\\frac{1}{x}$ ist genial einfach! $e^x$ hingegen lässt sich endlos leicht integrieren. Selbst $\\int \\ln(x)\\,dx$ knackst du mit dem „unsichtbare-1-Trick“: $u = \\ln(x),\\; v\' = 1 \\Rightarrow x\\ln(x) - x + C$!',
              analogy: 'LIATE ist wie eine VIP-Gästeliste für die Ableitung: Logarithmen und Polynome gehen zuerst ins Ableitungs-Zimmer, $e^x$ bleibt zuverlässig beim Integrieren.',
              takeaway: 'LIATE (Log → InvTrig → Alg → Trig → Exp): Was in LIATE weiter vorn steht, wird $u$ (abgeleitet); der Partner wird $v\'$ (integriert).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Nach der LIATE-Regel: Welchen Faktor wählst du bei $\\int x^2 \\cdot \\ln(x)\\,dx$ als $u$ (zum Ableiten)?',
                options: ['$u = \\ln(x)$ (Logarithmisch schlägt Algebraisch!)', '$u = x^2$ (Algebraisch schlägt Logarithmisch)', 'Beide gleichzeitig'],
                correct: 0,
                why: 'In **L**I**A**TE steht **L**ogarithmus ganz oben vor **A**lgebraisch! Mit $u = \\ln(x)$ wird $u\' = 1/x$ und kürzt sich wunderbar mit $v = \\frac{1}{3}x^3$!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die LIATE-Hierarchie zur optimalen Wahl von u bei der partiellen Integration.',
              diagram: {
                type: 'hierarchy',
                title: 'LIATE-Priorität für u(x) (wird abgeleitet)',
                root: 'Welcher Faktor wird u?',
                children: [
                  { label: '1. L — Logarithmus (ln x)', children: ['2. I — Invers-Trig (arctan x)'] },
                  { label: '3. A — Algebraisch (x, x²)', children: ['4. T — Trig (sin, cos)', '5. E — Exponential (eˣ)'] },
                ],
              },
            },
            {
              caption: 'Der 4-stufige Substitutions-Workflow für bestimmte Integrale.',
              diagram: {
                type: 'flow',
                title: 'Substitutions-Workflow',
                steps: [
                  '1. u = g(x) wählen',
                  '2. dx = du / g\'(x) umstellen',
                  '3. Grenzen u(a), u(b) anpassen',
                  '4. Einfaches u-Integral lösen',
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne das bestimmte Integral $\\int_1^e \\ln(x)\\,dx$ mithilfe der partiellen Integration.',
            steps: [
              'Schreibe den Trick-Faktor $1$ dazu: $\\int_1^e 1 \\cdot \\ln(x)\\,dx$.',
              'Nach LIATE: $u = \\ln(x) \\Rightarrow u\' = \\frac{1}{x}$ und $v\' = 1 \\Rightarrow v = x$.',
              'Partielle Integration anwenden: $\\Big[x \\cdot \\ln(x)\\Big]_1^e - \\int_1^e \\frac{1}{x} \\cdot x\\,dx = \\Big[x \\ln(x)\\Big]_1^e - \\int_1^e 1\\,dx$.',
              'Auswerten: $(e \\cdot \\ln(e) - 1 \\cdot \\ln(1)) - (e - 1) = (e \\cdot 1 - 0) - e + 1 = 1$!',
            ],
            answer: '$\\int_1^e \\ln(x)\\,dx = 1$ — eine erstaunlich saubere ganze Zahl!',
            checkpoint: {
              afterStep: 1,
              question: 'Warum schreiben wir $\\ln(x)$ als $1 \\cdot \\ln(x)$ um?',
              options: [
                'Um die Produktform u · v\' für die partielle Integration herzustellen, bei der ln(x) abgeleitet wird',
                'Weil ln(x) sonst nicht definiert ist',
                'Um die Integrationsgrenzen zu verdoppeln',
              ],
              correct: 0,
              explain: 'Der unsichtbare Faktor $1$ dient als $v\'$, sodass $u = \\ln(x)$ abgeleitet werden darf und zu $\\frac{1}{x}$ wird!',
            },
            whatIf: {
              question: 'Wie lautet die unbestimmte Stammfunktion $\\int \\ln(x)\\,dx$ allgemein?',
              answer: '$x \\cdot \\ln(x) - x + C$ — eine der nützlichsten Formeln der gesamten Analysis!',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Substitution geprüft: ∫₀ᵇ 2x · e^(x²) dx = e^(b²) − 1',
              expr: 'exp(b^2) - 1',
              vars: [{ name: 'b', label: 'Obergrenze b', min: 0, max: 2, step: 0.1, value: 1, unit: '' }],
              plot: 'b',
              result: { label: 'Integralwert', unit: '' },
              ask: 'Beobachte, wie schnell das Integral über b wächst: Bei b = 1 ergibt es e − 1 ≈ 1,72, bei b = 2 bereits e⁴ − 1 ≈ 53,6!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Berechne per linearer Substitution ($u = 2x + 1$): $\\int_0^2 4(2x + 1)^3\\,dx$.',
              answer: { type: 'number', value: '312', tolerance: 0.1 },
              hints: ['Mit $u = 2x + 1$ ist $dx = \\frac{du}{2}$, und die Grenzen werden zu $u(0) = 1$ und $u(2) = 5$: $\\int_1^5 2u^3\\,du$.'],
              steps: ['$\\int_1^5 2u^3\\,du = \\left[\\frac{1}{2}u^4\\right]_1^5 = \\frac{625 - 1}{2} = \\frac{624}{2} = 312$.'],
            },
            {
              type: 'order',
              afterBite: 2,
              level: 1,
              prompt: 'Ordne die 5 Funktionsklassen der **LIATE-Merkregel** von höchster Priorität für $u(x)$ (oben) bis niedrigster (unten).',
              items: [
                'Logarithmisch (ln x)',
                'Invers-trigonometrisch (arctan x)',
                'Algebraisch / Polynom (x, x²)',
                'Trigonometrisch (sin x, cos x)',
                'Exponential (eˣ)',
              ],
              hints: ['Buchstabe für Buchstabe: L – I – A – T – E!'],
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jedes Integral der **optimalen Integrationstechnik** zu.',
              groups: ['Direkt / Potenzregel', 'Substitutionsregel', 'Partielle Integration'],
              items: [
                { text: '$\\int (5x^3 - 2x)\\,dx$', group: 0 },
                { text: '$\\int 2x \\cdot e^{x^2}\\,dx$', group: 1 },
                { text: '$\\int x \\cdot \\cos(x)\\,dx$', group: 2 },
                { text: '$\\int \\frac{2x}{x^2 + 1}\\,dx$', group: 1 },
                { text: '$\\int x^2 \\cdot \\ln(x)\\,dx$', group: 2 },
              ],
              hints: ['Steckt die innere Ableitung im Integranden → Substitution; Produkt aus zwei verschiedenen LIATE-Typen → Partielle Integration.'],
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Berechne mit partieller Integration das bestimmte Integral $\\int_0^1 x \\cdot e^x\\,dx$.',
              answer: { type: 'number', value: '1', tolerance: 0.01 },
              hints: ['Wähle $u = x, v\' = e^x$. Stammfunktion ist $(x - 1)e^x$. Werte von $0$ bis $1$ aus!'],
              steps: ['$\\Big[(x - 1)e^x\\Big]_0^1 = (1 - 1)e^1 - (0 - 1)e^0 = 0 - (-1) = 1$.'],
            },
            {
              type: 'spotError',
              level: 3,
              prompt: 'Boss-Check: Bei der Substitution von $\\int_0^1 2x \\cdot e^{x^2}\\,dx$ entsteht ein typischer Klausurfehler. Welcher Schritt ist falsch?',
              steps: [
                'Schritt 1: Wähle $u = x^2$, also $du = 2x\\,dx$.',
                'Schritt 2: Ersetze im Integranden: $\\int_0^1 e^u\\,du$ — die Grenzen $0$ und $1$ wurden dabei nicht auf $u$ umgerechnet, was hier zufällig noch passt ($0^2=0, 1^2=1$).',
                'Schritt 3: Nun dasselbe für $\\int_0^2 2x \\cdot e^{x^2}\\,dx$: Man setzt blind $\\int_0^2 e^u\\,du = [e^u]_0^2 = e^2 - 1$.',
              ],
              errorIndex: 2,
              fixes: [
                'Bei $x = 2$ lautet die neue Obergrenze $u(2) = 2^2 = 4$ (nicht $2$!), also $\\int_0^4 e^u\\,du = e^4 - 1$!',
                'In Schritt 1 muss $du = x^2\\,dx$ stehen.',
                'Die Stammfunktion von $e^u$ ist $u \\cdot e^u$.',
              ],
              correctFix: 0,
              hints: ['Welchen Wert hat $u = x^2$, wenn $x = 2$ ist?'],
              explain: 'Wer die Grenzen beim Substituieren nicht auf $u(a)$ und $u(b)$ anpasst, setzt $x$-Werte in eine $u$-Funktion ein — ein sehr häufiger Fehler!',
            },
          ],
        }),
      },

      /* ---------- Lektion 12 ---------- */
      {
        id: 'smat-l12',
        title: 'Uneigentliche Integrale & Taylor-Approximation',
        goal: 'Uneigentliche Integrale bis ∞ über Grenzwerte berechnen und auf Konvergenz prüfen (p-Kriterium) sowie komplizierte Funktionen lokal durch Taylor-Polynome annähern.',
        set: makeSet('smat-l12-set', now, {
          kind: 'math',
          topic: 'Uneigentliche Integrale & Taylor-Polynome',
          intro: 'Kann eine unendlich lange Fläche endlich bleiben — und wie berechnet dein Taschenrechner in Mikrosekunden $\\sin(0{,}3)$ oder $e^{0{,}5}$ nur mit Plus und Mal? Willkommen im Finale der Analysis!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Unendliche Flächen & der Taschenrechner-Motor',
            role: 'Numerik- & Analysis-Architekt:in',
            setting: 'Auf einem stromsparenden Mikrochip gibt es keine eingebauten $\\sin$- oder $e^x$-Befehle — nur Addition und Multiplikation. Mit Taylor-Polynomen baust du präzise Näherungen und analysierst zugleich Zerfalls-Integrale bis $t \\to \\infty$.',
            goal: 'Uneigentliche Integrale sauber per $\\lim_{B\\to\\infty}$ auswerten, $1/x$ von $1/x^2$ trennen und Taylor-Polynome samt Fehlerverhalten beherrschen.',
          },
          glossary: [
            { term: 'Uneigentliches Integral', def: 'Integral mit unendlicher Grenze ($\\infty$) oder Polstelle am Rand — definiert als Grenzwert $\\lim_{B\\to\\infty} \\int_a^B f(x)\\,dx$.' },
            { term: 'p-Kriterium', def: 'Das Integral $\\int_1^{\\infty} x^{-p}\\,dx$ konvergiert genau für $p > 1$ (Wert $\\frac{1}{p - 1}$) und divergiert für $p \\le 1$.' },
            { term: 'Taylor-Polynom Tₙ(x)', def: 'Das Polynom $n$-ten Grades, das im Entwicklungspunkt $x_0$ denselben Wert und dieselben ersten $n$ Ableitungen wie $f(x)$ besitzt.' },
            { term: 'Fakultät (k!)', def: 'Produkt $1 \\cdot 2 \\cdot \\dots \\cdot k$ (mit $0! = 1$, $2! = 2$, $3! = 6$, $4! = 24$) — normiert die $k$-te Ableitung im Taylor-Glied.' },
          ],
          hook: {
            title: 'Erst tippen: Ist die Fläche unter $f(x) = \\frac{1}{x^2}$ von $1$ bis $\\infty$ endlich?',
            text: 'Der Graph von $f(x) = \\frac{1}{x^2}$ berührt rechts niemals die $x$-Achse — der Flächenstreifen ist also **unendlich lang**! Hat er unendliche Fläche, oder eine verblüffend einfache endliche Zahl?',
            analogy: 'Wie bei der geometrischen Reihe: Wenn die Kurve **schnell genug** gegen $0$ abfällt, passt unendliche Länge in eine endliche Farbmenge!',
            check: {
              type: 'choice',
              q: 'Welchen exakten Wert hat die unendlich lange Fläche $\\int_1^{\\infty} \\frac{1}{x^2}\\,dx$?',
              options: ['Exakt $1$', 'Unendlich ($\\infty$)', 'Exakt $\\pi$'],
              correct: 0,
              why: '$\\lim_{B\\to\\infty} [-\\frac{1}{x}]_1^B = \\lim_{B\\to\\infty} (-\\frac{1}{B} + 1) = 0 + 1 = 1$! Dagegen divergiert $\\int_1^{\\infty} \\frac{1}{x}\\,dx = \\lim \\ln(B) = \\infty$!',
            },
          },
          bites: [
            {
              title: 'Uneigentliche Integrale: Rechnen bis ∞ über den Limes',
              text: 'Da $\\infty$ keine gewöhnliche Zahl ist, darfst du sie nicht einfach in $F(x)$ einsetzen! Stattdessen ersetzt du $\\infty$ durch eine bewegliche Obergrenze **$B$**, berechnest das gewöhnliche Integral und bildest anschließend den Grenzwert: $$\\int_a^{\\infty} f(x)\\,dx = \\lim_{B \\to \\infty} \\int_a^B f(x)\\,dx$$ Existiert ein endlicher Grenzwert, heißt das Integral **konvergent**, sonst **divergent**. Die berühmte Grenzlinie ist das **$p$-Kriterium** für $\\int_1^{\\infty} \\frac{1}{x^p}\\,dx$: Für **$p > 1$** (wie $1/x^2, 1/x^3$) konvergiert es gegen $\\frac{1}{p - 1}$; für **$p \\le 1$** (wie $1/x$ oder $1/\\sqrt{x}$) fällt die Kurve zu langsam ab und die Fläche wächst gegen $+\\infty$! Exponentialfunktionen $e^{-kx}$ ($k > 0$) fallen noch viel schneller ab und liefern stets endliche Integrale (z. B. $\\int_0^{\\infty} e^{-x}\\,dx = 1$).',
              analogy: 'Ob du eine unendlich lange Straße mit einem Eimer Farbe streichen kannst, hängt allein davon ab, ob die Straße schnell genug schmaler wird ($1/x^2$ ja, $1/x$ nein!).',
              takeaway: 'Uneigentliches Integral = Grenze durch $B$ ersetzen, integrieren, $\\lim_{B\\to\\infty}$ bilden. Auf $[1, \\infty)$ konvergiert $x^{-p}$ genau für $p > 1$!',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welches dieser uneigentlichen Integrale **konvergiert** gegen eine endliche Zahl?',
                options: ['$\\int_1^{\\infty} \\frac{1}{\\sqrt{x}}\\,dx$ ($p = 0{,}5$)', '$\\int_1^{\\infty} \\frac{1}{x}\\,dx$ ($p = 1$)', '$\\int_1^{\\infty} \\frac{1}{x^3}\\,dx$ ($p = 3$)'],
                correct: 2,
                why: 'Nur bei $p = 3 > 1$ konvergiert das Integral (Wert $\\frac{1}{3 - 1} = 0{,}5$); für $p = 0{,}5$ und $p = 1$ divergiert es!',
              },
            },
            {
              title: 'Taylor-Approximation: Jede glatte Kurve als Polynom nachbauen',
              text: 'Polynome sind die Lieblinge jedes Computers, weil man sie nur mit Addition und Multiplikation ausrechnen kann. Wie ahmt man eine komplizierte Funktion $f(x)$ (wie $\\sin x$ oder $e^x$) nahe einer Stelle **$x_0$** optimal durch ein Polynom nach? Die Tangente $T_1(x) = f(x_0) + f\'(x_0)(x - x_0)$ passt Wert und Steigung an. Fügt man auch die Krümmung $f\'\'$, die dritte Ableitung $f\'\'\'$ usw. hinzu, entsteht das **Taylor-Polynom $n$-ten Grades**: $$T_n(x) = f(x_0) + f\'(x_0)(x - x_0) + \\frac{f\'\'(x_0)}{2!}(x - x_0)^2 + \\dots + \\frac{f^{(n)}(x_0)}{n!}(x - x_0)^n$$ Warum durch die **Fakultät $k!$** teilen? Weil beim $k$-fachen Ableiten von $(x - x_0)^k$ genau der Faktor $k!$ nach vorn fällt — durch das Teilen stimmt die $k$-te Ableitung von $T_n$ exakt mit $f^{(k)}(x_0)$ überein!',
              analogy: 'Die Tangente (Grad 1) trifft nur Position und Richtung; Grad 2 passt zusätzlich die Kurvenkrümmung an; Grad 3, 4, 5 … schmiegen das Polynom immer weiter an die Originalkurve an!',
              takeaway: 'Das Taylor-Polynom $T_n(x) = \\sum_{k=0}^n \\frac{f^{(k)}(x_0)}{k!}(x - x_0)^k$ kopiert lokal Wert, Steigung, Krümmung und alle höheren Ableitungen bis Grad $n$.',
              figure: 1,
              labIndex: 1,
              check: {
                type: 'gap',
                prompt: 'Im quadratischen Glied des Taylor-Polynoms um $x_0 = 0$ teilt man $f\'\'(0) \\cdot x^2$ durch $2! = {{1}}$, im kubischen Glied durch $3! = 6$.',
                answer: ['2'],
                options: ['1', '2', '3', '6'],
                why: '$2! = 1 \\cdot 2 = 2$, und $3! = 1 \\cdot 2 \\cdot 3 = 6$ (damit $(x^3/6)\'\'\' = 1$ bleibt).',
              },
            },
            {
              title: 'Die 4 wichtigsten Taylor-Reihen um x₀ = 0 & das Restglied',
              text: 'Vier Entwicklungen um $x_0 = 0$ (auch **Maclaurin-Reihen**) begegnen dir im gesamten Studium immer wieder: (1) **$e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\dots$** (alle Ableitungen sind $1$ bei $x=0$!), (2) **$\\sin(x) = x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\dots$** (nur ungerade Potenzen — weil Sinus punktsymmetrisch ist!), (3) **$\\cos(x) = 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\dots$** (nur gerade Potenzen — achsensymmetrisch!), (4) **$\\frac{1}{1 - x} = 1 + x + x^2 + x^3 + \\dots$** für $|x| < 1$ (unsere alte Bekannte, die geometrische Reihe aus Lektion 2!). Wichtig für die Praxis: Je näher $x$ an $x_0$ liegt und je höher der Grad $n$, desto winziger wird der Näherungsfehler (das **Restglied**).',
              analogy: 'Für kleine Winkel in der Physik ersetzt man $\\sin(x)$ oft einfach durch $x$ — das ist nichts anderes als das Taylor-Polynom 1. Grades!',
              takeaway: 'Aus $e^x$, $\\sin x$, $\\cos x$ und $\\frac{1}{1-x}$ um $x_0 = 0$ lassen sich fast alle lokalen Näherungen und schwierige Grenzwerte sofort ablesen!',
              check: {
                type: 'tf',
                statement: 'Im Taylor-Polynom von $\\cos(x)$ um $x_0 = 0$ treten nur gerade Potenzen ($1, x^2, x^4, \\dots$) auf.',
                answer: true,
                why: 'Richtig! Weil $\\cos(x)$ achsensymmetrisch ist, sind alle ungeraden Ableitungen bei $x = 0$ (wie $-\\sin(0) = 0$) exakt null.',
              },
            },
          ],
          figures: [
            {
              caption: 'Vergleich auf [1, 6]: 1/x² fällt schnell genug ab (endliche Fläche = 1 bis ∞), während 1/x zu langsam sinkt (divergiert!).',
              diagram: {
                type: 'plot',
                title: 'Konvergenz (1/x²) vs. Divergenz (1/x) für x → ∞',
                x: { label: 'x', min: 1, max: 6 },
                y: { label: 'y', min: 0, max: 1.1 },
                functions: [
                  { label: '1/x (divergent)', expr: '1/x' },
                  { label: '1/x² (konvergent = 1)', expr: '1/x^2' },
                ],
                points: [{ x: 1, label: 'Start x = 1' }],
              },
            },
            {
              caption: 'sin(x) (blau) und sein Taylor-Polynom 3. Grades T₃(x) = x − x³/6 (rot): Zwischen −1 und +1 sind beide optisch kaum unterscheidbar!',
              diagram: {
                type: 'plot',
                title: 'Taylor-Approximation: sin(x) vs. x − x³/6',
                x: { label: 'x', min: -2.5, max: 2.5 },
                y: { label: 'y', min: -1.5, max: 1.5 },
                functions: [
                  { label: 'sin(x)', expr: 'sin(x)' },
                  { label: 'T₃(x) = x − x³/6', expr: 'x - x^3/6' },
                ],
                points: [{ x: 0, label: 'Entwicklungspunkt x₀ = 0' }],
              },
            },
          ],
          example: {
            problem: 'Berechne das uneigentliche Integral $\\int_0^{\\infty} 2 e^{-2x}\\,dx$ und stelle außerdem das Taylor-Polynom 2. Grades $T_2(x)$ von $f(x) = \\sqrt{1 + x}$ um $x_0 = 0$ auf.',
            steps: [
              'Uneigentliches Integral: $\\lim_{B\\to\\infty} \\int_0^B 2e^{-2x}\\,dx = \\lim_{B\\to\\infty} \\Big[-e^{-2x}\\Big]_0^B = \\lim_{B\\to\\infty} (-e^{-2B} - (-e^0)) = 0 + 1 = 1$.',
              'Taylor $T_2(x)$ für $f(x) = (1 + x)^{1/2}$ bei $x_0 = 0$: $f(0) = 1$.',
              'Ableitungen bilden: $f\'(x) = \\frac{1}{2}(1 + x)^{-1/2} \\Rightarrow f\'(0) = \\frac{1}{2}$; $\\;f\'\'(x) = -\\frac{1}{4}(1 + x)^{-3/2} \\Rightarrow f\'\'(0) = -\\frac{1}{4}$.',
              'In die Taylor-Formel einsetzen: $T_2(x) = 1 + \\frac{1}{2}x + \\frac{-1/4}{2!} x^2 = 1 + \\frac{1}{2}x - \\frac{1}{8}x^2$.',
            ],
            answer: 'Integral $= 1$; Taylor-Polynom $T_2(x) = 1 + 0{,}5x - 0{,}125x^2$ (z. B. $\\sqrt{1{,}2} \\approx 1 + 0{,}1 - 0{,}005 = 1{,}095$, exakt $1{,}095445$!).',
            checkpoint: {
              afterStep: 0,
              question: 'Welchen Wert nimmt $-e^{-2B}$ an, wenn $B \\to +\\infty$ läuft?',
              options: ['0', '−∞', '−1'],
              correct: 0,
              explain: 'Da der Exponent $-2B \\to -\\infty$ geht, schrumpft $e^{-2B} = \\frac{1}{e^{2B}}$ blitzschnell gegen $0$!',
            },
            whatIf: {
              question: 'Wie genau ist $T_2(x) = 1 + 0{,}5x - 0{,}125x^2$ weit weg bei $x = 3$ ($\\sqrt{4} = 2$)?',
              answer: '$T_2(3) = 1 + 1{,}5 - 1{,}125 = 1{,}375$ (Fehler $0{,}625$!). Taylor-Polynome sind **lokale** Näherungen — nah an $x_0$ superpräzise, weit weg weichen sie ab.',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Uneigentliches Integral ∫₁ᴮ x⁻ᵖ dx = (1 − B¹⁻ᵖ) / (p − 1)',
              expr: '(1 - B^(1 - p)) / (p - 1)',
              vars: [
                { name: 'p', label: 'Exponent p (> 1)', min: 1.2, max: 4, step: 0.2, value: 2, unit: '' },
                { name: 'B', label: 'Obergrenze B', min: 2, max: 100, step: 2, value: 10, unit: '' },
              ],
              plot: 'B',
              result: { label: 'Teilfläche bis B', unit: '' },
              ask: 'Erhöhe B für p = 2 auf 100 und beobachte, wie die Kurve flach gegen den Grenzwert 1/(2−1) = 1 konvergiert!',
            },
            {
              type: 'formula',
              title: 'Taylor-Fehler |eˣ − T₃(x)| für eˣ um x₀ = 0',
              expr: 'abs(exp(x) - (1 + x + x^2/2 + x^3/6))',
              vars: [{ name: 'x', label: 'Stelle x', min: -2, max: 2, step: 0.1, value: 0.5, unit: '' }],
              plot: 'x',
              result: { label: 'Absoluter Fehler', unit: '' },
              ask: 'Sieh am Graphen, wie winzig der Fehler zwischen −0,5 und +0,5 bleibt und erst für |x| > 1 stark ansteigt!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Berechne das uneigentliche Integral $\\int_1^{\\infty} \\frac{2}{x^3}\\,dx$.',
              answer: { type: 'number', value: '1', tolerance: 0.01 },
              hints: ['Stammfunktion zu $2x^{-3}$ ist $-x^{-2} = -\\frac{1}{x^2}$. Bilde $\\lim_{B\\to\\infty} [-\\frac{1}{x^2}]_1^B$!'],
              steps: ['$\\lim_{B\\to\\infty} \\left(-\\frac{1}{B^2} - (-1)\\right) = 0 + 1 = 1$.'],
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 2,
              problem: 'Berechne das uneigentliche Integral einer Exponentialverteilung: $\\int_0^{\\infty} 3e^{-3x}\\,dx$.',
              answer: { type: 'number', value: '1', tolerance: 0.01 },
              hints: ['Stammfunktion zu $3e^{-3x}$ ist $-e^{-3x}$. Prüfe $\\lim_{B\\to\\infty} (-e^{-3B} - (-e^0))$!'],
              steps: ['$\\lim_{B\\to\\infty} (-e^{-3B} + 1) = 0 + 1 = 1$.'],
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Taylor-Toleranz-Test! Dein Mikrochip nähert $\\sin(x)$ durch $T_3(x) = x - \\frac{x^3}{6}$ an. Finde per Regler den positiven Abstand $x$, bei dem der absolute Fehler $|\\sin(x) - (x - x^3/6)|$ genau die Toleranzschwelle **0,01 (±0,004)** erreicht!',
              expr: 'abs(sin(x) - (x - x^3 / 6))',
              vars: [{ name: 'x', label: 'Winkel x (rad)', min: 0, max: 2, step: 0.05, init: 0.2 }],
              result: { label: 'Taylor-Fehler', unit: '' },
              plot: { xVar: 'x', min: 0, max: 2 },
              goal: { kind: 'target', value: 0.01, tolerance: 0.004, claim: 'Finde die Toleranzgrenze Fehler = 0,01 (±0,004)!' },
              predictFirst: {
                q: 'Wie verhält sich der Fehler von $T_3(x)$ für $\\sin(x)$, wenn $x$ sich weiter von $0$ entfernt?',
                options: ['Er wächst sehr rasch (ungefähr wie x⁵ / 120)', 'Er bleibt konstant 0', 'Er wird immer kleiner'],
                correct: 0,
              },
              hints: ['Das nächste weggelassene Glied ist $\\frac{x^5}{5!} = \\frac{x^5}{120} \\approx 0{,}01 \\Rightarrow x^5 \\approx 1{,}2 \\Rightarrow x \\approx 1{,}05$!'],
              explain: 'Bei $x = 1{,}05\\,\\text{rad}$ (rund 60°!) beträgt der Fehler erst `0,0104` — bis fast 60° liefert das einfache Polynom $x - x^3/6$ eine beeindruckende Genauigkeit!',
            },
            {
              type: 'estimate',
              afterBite: 2,
              level: 2,
              prompt: 'Schätze bzw. berechne den Wert des Taylor-Polynoms 2. Grades $T_2(x) = 1 + x + \\frac{x^2}{2}$ für $e^x$ an der Stelle $x = 1$:',
              min: 1,
              max: 4,
              step: 0.1,
              unit: '',
              answer: 2.5,
              tolerance: 0.15,
              hints: ['Setze $x = 1$ in $1 + x + \\frac{x^2}{2}$ ein: $1 + 1 + 0{,}5$.'],
              explain: '$T_2(1) = 1 + 1 + 0{,}5 = 2{,}5$ — schon das 2.-Grad-Polynom kommt $e \\approx 2{,}718$ erstaunlich nahe!',
            },
            {
              type: 'connect',
              level: 3,
              prompt: 'Boss-Check: Verbinde jede Grundfunktion mit ihrer berühmten Taylor-Entwicklung um $x_0 = 0$!',
              nodes: [
                { id: 'f_exp', label: 'eˣ', role: 'Funktion' },
                { id: 'f_sin', label: 'sin(x)', role: 'Funktion' },
                { id: 'f_cos', label: 'cos(x)', role: 'Funktion' },
                { id: 'f_geo', label: '1 / (1 − x)', role: 'Funktion' },
                { id: 't_exp', label: '1 + x + x²/2! + x³/3! + …', role: 'Taylor-Reihe' },
                { id: 't_sin', label: 'x − x³/3! + x⁵/5! − …', role: 'Taylor-Reihe' },
                { id: 't_cos', label: '1 − x²/2! + x⁴/4! − …', role: 'Taylor-Reihe' },
                { id: 't_geo', label: '1 + x + x² + x³ + … (|x| < 1)', role: 'Taylor-Reihe' },
              ],
              edgeKinds: [{ id: 'reihe', label: 'hat Taylor-Reihe', tone: 'violet' }],
              expected: [
                { from: 'f_exp', to: 't_exp', kind: 'reihe' },
                { from: 'f_sin', to: 't_sin', kind: 'reihe' },
                { from: 'f_cos', to: 't_cos', kind: 'reihe' },
                { from: 'f_geo', to: 't_geo', kind: 'reihe' },
              ],
              hints: ['Sinus hat nur ungerade Potenzen, Cosinus nur gerade, $e^x$ alle mit $1/k!$, und $\\frac{1}{1-x}$ ist die geometrische Reihe!'],
            },
          ],
        }),
      },
    ],
    test: makeSet('smat-st3-test', now, {
      kind: 'math',
      topic: 'Stufentest Stufe 3: Integralrechnung & Anwendungen',
      intro: '5 kompakte Prüfungsaufgaben zu Hauptsatz, Flächen & Mittelwert, Rotationskörpern, Substitution/LIATE sowie uneigentlichen Integralen & Taylor!',
      tasks: [
        {
          type: 'calc',
          problem: 'Berechne mit dem Hauptsatz: $\\int_1^3 (2x + 1)\\,dx$.',
          answer: { type: 'number', value: '10', tolerance: 0 },
          hints: ['Stammfunktion $F(x) = x^2 + x$. Berechne $F(3) - F(1)$.'],
          steps: ['$F(3) - F(1) = (9 + 3) - (1 + 1) = 12 - 2 = 10$.'],
        },
        {
          type: 'calc',
          problem: 'Bestimme den **Mittelwert** von $f(x) = 4x^3$ auf dem Intervall $[0,\\; 2]$.',
          answer: { type: 'number', value: '8', tolerance: 0.01 },
          hints: ['$\\int_0^2 4x^3\\,dx = [x^4]_0^2 = 16$; teile dann durch die Intervalllänge $2 - 0 = 2$.'],
          steps: ['$\\bar{y} = \\frac{1}{2} \\cdot 16 = 8$.'],
        },
        {
          type: 'calc',
          problem: 'Berechne das uneigentliche Integral $\\int_1^{\\infty} \\frac{3}{x^4}\\,dx$.',
          answer: { type: 'number', value: '1', tolerance: 0.01 },
          hints: ['Stammfunktion zu $3x^{-4}$ ist $-x^{-3} = -\\frac{1}{x^3}$. Bilde $\\lim_{B\\to\\infty} [-x^{-3}]_1^B$.'],
          steps: ['$\\lim_{B\\to\\infty} (-B^{-3} + 1) = 1$.'],
        },
        {
          type: 'calc',
          problem: 'Berechne mit dem Taylor-Polynom 3. Grades $T_3(x) = 1 + x + \\frac{x^2}{2} + \\frac{x^3}{6}$ von $e^x$ den Näherungswert $T_3(1)$ für $e^1$ (als Bruch oder Dezimalzahl).',
          answer: { type: 'fraction', value: '8/3', tolerance: 0.01 },
          hints: ['Setze $x = 1$ ein: $1 + 1 + \\frac{1}{2} + \\frac{1}{6} = \\frac{16}{6} = \\frac{8}{3}$.'],
          steps: ['$T_3(1) = 1 + 1 + 0{,}5 + \\frac{1}{6} = \\frac{6 + 6 + 3 + 1}{6} = \\frac{16}{6} = \\frac{8}{3} \\approx 2{,}667$.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 3 sind mathematisch **richtig**?',
          options: [
            'Das Rotationsvolumen um die $x$-Achse beträgt $V = \\pi \\int_a^b (f(x))^2\\,dx$.',
            'Nach der LIATE-Regel wählt man bei $\\int x \\cdot \\ln(x)\\,dx$ den Faktor $u = \\ln(x)$ zum Ableiten.',
            'Das uneigentliche Integral $\\int_1^{\\infty} \\frac{1}{x^2}\\,dx$ konvergiert gegen $1$, während $\\int_1^{\\infty} \\frac{1}{x}\\,dx$ divergiert.',
            'Bei der Substitution im bestimmten Integral dürfen die alten $x$-Grenzen immer unverändert am neuen $u$-Integral bleiben.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Müssen die Grenzen auf $u(a)$ und $u(b)$ umgerechnet werden?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 3: Strömungsbilanz, Parabol-Tank & Embedded-Taylor-Approximation',
      brief: 'Du betreust ein technisches Analysesystem mit drei zusammenhängenden Aufgaben aus der Integralrechnung: (1) Strömungsbilanz einer Pumpe mit Durchflussrate $q(t) = t^2 - 4$ auf $[0,\\; 3]$, (2) Füllvolumen eines Parabol-Tanks aus Rotation von $f(x) = \\sqrt{2x}$ auf $[0,\\; 4]$ um die $x$-Achse und (3) Echtzeit-Näherung von $e^{-0{,}5x}$ per Taylor-Polynom 2. Grades um $x_0 = 0$ sowie Gesamtdosis $\\int_0^{\\infty} e^{-0{,}5x}\\,dx$.',
      steps: [
        'Berechne für $q(t) = t^2 - 4$ auf $[0,\\; 3]$ sowohl die **Netto-Bilanz** (orientiertes Integral $\\int_0^3 q(t)\\,dt$) als auch das **gesamte bewegte Volumen** (geometrische Fläche mit Nullstellen-Zerlegung bei $t = 2$!).',
        'Berechne das exakte **Rotationsvolumen** $V = \\pi \\int_0^4 (\\sqrt{2x})^2\\,dx$ des Parabol-Tanks (exakt mit $\\pi$ und gerundet).',
        'Bestimme das uneigentliche Integral $\\int_0^{\\infty} e^{-0{,}5x}\\,dx$ sauber per Grenzwert $\\lim_{B\\to\\infty}$.',
        'Stelle das Taylor-Polynom 2. Grades $T_2(x)$ von $h(x) = e^{-0{,}5x}$ um $x_0 = 0$ auf und berechne damit den Näherungswert für $e^{-0{,}1}$ (also $x = 0{,}2$).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Netto-Bilanz (−3) sowie saubere Nullstellen-Zerlegung bei t = 2 für die Gesamtfläche (23/3 ≈ 7,67)', points: 3 },
        { criterion: 'Korrektes Rotationsvolumen V = 16π ≈ 50,27', points: 2 },
        { criterion: 'Sauber hergeleitetes uneigentliches Integral lim_{B→∞} = 2', points: 2 },
        { criterion: 'Korrektes Taylor-Polynom T₂(x) = 1 − 0,5x + 0,125x² und Näherung T₂(0,2) = 0,905', points: 3 },
      ],
      starter: '1. Netto-Bilanz vs. gesamtes bewegtes Volumen für q(t) = t² − 4 auf [0, 3]:\n...\n\n2. Rotationsvolumen von f(x) = √(2x) auf [0, 4]:\n...\n\n3. Uneigentliches Integral ∫₀^∞ e^(−0,5x) dx:\n...\n\n4. Taylor-Polynom T₂(x) für e^(−0,5x) um x₀ = 0 & Wert bei x = 0,2:\n...',
      solution:
        '1. Strömungsbilanz: Stammfunktion Q(t) = (1/3)t³ − 4t. Netto-Bilanz: Q(3) − Q(0) = (9 − 12) − 0 = −3 (es floss netto mehr ab als zu). Nullstelle im Intervall: t² − 4 = 0 ⇒ t = 2. Teilflächen: |Q(2) − Q(0)| = |8/3 − 8| = 16/3 und |Q(3) − Q(2)| = |−3 − (−16/3)| = 7/3. Gesamtes bewegtes Volumen: 16/3 + 7/3 = 23/3 ≈ 7,67.\n2. Rotationsvolumen: V = π ∫₀⁴ (√(2x))² dx = π ∫₀⁴ 2x dx = π [x²]₀⁴ = 16π ≈ 50,27 Volumeneinheiten.\n3. Uneigentliches Integral: lim_{B→∞} ∫₀ᴮ e^(−0,5x) dx = lim_{B→∞} [−2e^(−0,5x)]₀ᴮ = lim_{B→∞} (−2e^(−0,5B) + 2) = 0 + 2 = 2.\n4. Taylor-Polynom um x₀ = 0: h(0) = 1, h\'(x) = −0,5e^(−0,5x) ⇒ h\'(0) = −0,5, h\'\'(x) = 0,25e^(−0,5x) ⇒ h\'\'(0) = 0,25. Damit T₂(x) = 1 − 0,5x + (0,25 / 2!)x² = 1 − 0,5x + 0,125x². Bei x = 0,2: T₂(0,2) = 1 − 0,1 + 0,125·0,04 = 0,905 (exakt e^(−0,1) ≈ 0,90484 — Fehler < 0,0002!).',
    },
  };

  return [s1, s2, s3];
}
