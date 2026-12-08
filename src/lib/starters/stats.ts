import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeSet } from './common';

export function buildStatsSkill(now: number): Skill {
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
          hook: {
            title: 'Erst schätzen: Wie oft fällt ein Pasch?',
            text: 'Du wirfst **zwei faire Würfel** gleichzeitig. Wie hoch schätzt du die Chance (in %), dass beide dieselbe Augenzahl zeigen (also `1-1`, `2-2`, …, `6-6`)?',
            analogy: 'Egal, was der erste Würfel zeigt – entscheidend ist, wie oft der zweite genau dieselbe Zahl trifft.',
            check: {
              type: 'estimate',
              q: 'Wahrscheinlichkeit für einen Pasch bei zwei fairen Würfeln:',
              min: 1,
              max: 50,
              step: 0.5,
              unit: '%',
              answer: 16.7,
              tolerance: 3,
              why: '6 von 36 Paaren sind ein Pasch (`1/6 ≈ 16,7 %`)!',
            },
          },
          bites: [
            {
              title: 'Günstige geteilt durch Mögliche',
              text: 'Haben alle Ergebnisse die gleiche Chance (fairer Würfel), gilt: **Anzahl günstiger Fälle / Anzahl aller möglichen Fälle**. Bei 2 Würfeln gibt es $6 \\cdot 6 = 36$ Kombinationen.',
              analogy: 'Wie Lose in einer Lostrommel: Je mehr grüne Lose von insgesamt 36 drinstecken, desto höher ist die Trefferquote.',
              takeaway: 'Einzelne Würfe streuen wild — erst bei vielen Versuchen pendelt sich der Anteil beim wahren Wert ein.',
              check: {
                type: 'choice',
                q: 'Welche Augensumme erscheint beim Werfen mit **zwei** fairen Würfeln am häufigsten?',
                options: ['2', '7', '12'],
                correct: 1,
                why: 'Für die 7 gibt es 6 Kombinationen `(1+6, 2+5, 3+4, 4+3, 5+2, 6+1)`, für 2 und 12 jeweils nur eine.',
              },
            },
            {
              title: 'Kein Gedächtnis im Zufall (Spielerfehlschluss)',
              text: 'Fällt beim Münzwurf 5× hintereinander „Kopf“, bleibt die Chance beim 6. Wurf trotzdem exakt **50 %**. Ein fairer Würfel und eine faire Münze haben kein Gedächtnis — *das Gesetz der großen Zahlen* gleicht Quoten durch immer mehr neue Würfe aus, nicht durch „Nachholpflicht“!',
              pitfall: 'Nach fünfmal „Kopf“ zu glauben, „Zahl“ sei jetzt „überfällig“, nennt man **Gambler’s Fallacy**.',
              takeaway: 'Unabhängige Zufallsversuche starten bei jedem Wurf wieder bei Null.',
              check: {
                type: 'tf',
                statement: 'Nach fünf Sechsen hintereinander ist beim 6. Wurf mit demselben fairen Würfel eine „6“ unwahrscheinlicher als eine „1“.',
                answer: false,
                why: 'Jede Augenzahl hat weiterhin exakt die Wahrscheinlichkeit `1/6`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Anzahl Kombinationen pro Augensumme beim Wurf zweier fairer Würfel (insgesamt 36).',
              diagram: {
                type: 'bars',
                title: 'Kombinationen je Augensumme (2 Würfel)',
                unit: '×',
                bars: [
                  { label: 'Summe 2 / 12', value: 1 },
                  { label: 'Summe 4 / 10', value: 3 },
                  { label: 'Summe 6 / 8', value: 5 },
                  { label: 'Summe 7', value: 6 },
                ],
              },
            },
          ],
          example: {
            problem: 'Wie groß ist die Wahrscheinlichkeit, mit zwei Würfeln mindestens Augensumme 11 zu werfen?',
            steps: [
              'Alle passenden Paare zählen: `(5,6)`, `(6,5)`, `(6,6)` → 3 günstige Fälle.',
              'Durch alle 36 möglichen Paare teilen: `3 / 36 = 1 / 12`.',
            ],
            answer: '`1/12 ≈ 8,3 %`',
          },
          labs: [{ type: 'dice', dice: 2, ask: 'Wirf im Labor 100× zwei Würfel und schau auf die Verteilung der Augensummen.' }],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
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
            {
              type: 'estimate',
              prompt: 'Wie viel Prozent Chance hast du, bei **zwei** fairen Würfeln die Augensumme `7` zu werfen?',
              min: 0,
              max: 50,
              step: 0.5,
              unit: '%',
              answer: 16.7,
              tolerance: 2,
              hints: ['6 von 36 Fällen entsprechen `1/6` ≈ 16,7 %.'],
              explain: '6 günstige Paare geteilt durch 36 = 16,7 %.',
            },
            {
              type: 'spotError',
              prompt: 'Wo liegt der Denkfehler bei dieser Roulette-Überlegung?',
              steps: [
                'Die Kugel fiel viermal hintereinander auf Rot.',
                'Für Rot und Schwarz gibt es gleich viele rote und schwarze Felder.',
                'Deshalb steigt die Chance beim 5. Dreh für Schwarz stark an, um alles sofort auszugleichen.',
              ],
              errorIndex: 2,
              fixes: [
                'Jeder Dreh ist unabhängig — die Wahrscheinlichkeit bleibt genau wie vorher unverändert (kein „Ausgleichszwang“).',
                'Schwarz hat doppelt so viele Felder wie Rot.',
                'Man muss nach 4× Rot zwingend zwei Runden aussetzen.',
              ],
              correctFix: 0,
              hints: ['Erinnere dich an den Spielerfehlschluss (Gambler’s Fallacy).'],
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
          intro: 'Warum ein „zu 95 % genauer“ Test bei seltenen Ereignissen trotzdem oft Fehlalarm schlägt!',
          style: 'discovery',
          hook: {
            title: 'Erst schätzen: Wie oft stimmt ein positiver Test?',
            text: 'Nur **1 %** einer Gruppe trägt ein seltenes Merkmal. Ein Schnelltest erkennt Betroffene zu **95 %**, schlägt aber auch bei **8 %** der Gesunden fälschlich an. Dein Test ist positiv — wie hoch schätzt du die echte Wahrscheinlichkeit, dass das Merkmal wirklich vorliegt?',
            analogy: 'Von 1.000 Personen sind 10 wirklich betroffen (~10 Treffer) und 990 gesund (~79 Fehlalarme!).',
            check: {
              type: 'estimate',
              q: 'Echte Wahrscheinlichkeit bei positivem Test (Prävalenz 1 %, Sensitivität 95 %, Fehlalarm 8 %):',
              min: 1,
              max: 99,
              step: 1,
              unit: '%',
              answer: 11,
              tolerance: 5,
              why: 'Nur ca. **11 %** (`9,5 / (9,5 + 79,2)`)! Die vielen Fehlalarme der 99 % Gesunden überwiegen.',
            },
          },
          bites: [
            {
              title: 'Die Basisraten-Falle mit natürlichen Zahlen knacken',
              text: 'Statt verschachtelter Formelbrüche hilft die **1.000-Personen-Probe**: Rechne an 1.000 gedachten Personen exakt aus, wie viele in jedem Ast landen. Danach teilst du nur noch *echte Treffer* durch *alle Positiven*.',
              takeaway: 'Vergleiche immer echte Treffer (`Merkmal & Positiv`) mit *allen* Positiven im Baumdiagramm.',
              check: {
                type: 'tf',
                statement: 'Die Pfadwahrscheinlichkeit entlang von zwei Ästen berechnet man durch Addieren.',
                answer: false,
                why: 'Entlang eines Pfades wird **multipliziert**; erst verschiedene Zielpfade werden addiert.',
              },
            },
            {
              title: 'Vierfeldertafel & Baumdiagramm übersetzen',
              text: 'Jedes Baumdiagramm lässt sich direkt als 2×2-Tabelle (Vierfeldertafel) aufschreiben: Die Randsummen zeigen Gesamtanteile ($P(A)$, $P(B)$), die inneren Felder zeigen die gemeinsamen Schnittwahrscheinlichkeiten ($P(A \\cap B)$).',
              pitfall: 'Verwechsle $P(B \\mid A)$ (Test positiv, wenn krank) nie mit $P(A \\mid B)$ (krank, wenn Test positiv)!',
              takeaway: 'Die bedingte Wahrscheinlichkeit im Rückwärtsgang braucht beide Anteile — Basisrate zählt mit.',
              check: {
                type: 'choice',
                q: 'Welche Größe steht beim Baumdiagramm in der ersten Verzweigung?',
                options: ['Die Basisrate P(A)', 'Der Falsch-Positiv-Wert', 'Immer 50 %'],
                correct: 0,
                why: 'Die erste Ebene teilt die Grundgesamtheit nach der Basisrate $P(A)$ und $P(\\bar{A})$ auf.',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufteilung bei 1.000 Personen (Basisrate 2 %): Warum die zweite Gruppe mehr Fehlalarme erzeugt.',
              diagram: {
                type: 'decision',
                title: '1.000-Personen-Baum',
                question: 'Merkmal vorhanden (2 %)?',
                yes: '20 Pers. → ca. 19 positiv',
                no: '980 Pers. → ca. 78 Fehlalarme!',
              },
            },
          ],
          example: {
            problem: '30 % lernen intensiv ($P(L)=0{,}3$). Wer lernt, besteht zu 80 %; wer nicht lernt, zu 20 %. Wie hoch ist $P(\\text{Bestanden})$ insgesamt?',
            steps: [
              'Pfad 1 (gelernt & bestanden): `0,3 · 0,8 = 0,24` (24 %)',
              'Pfad 2 (nicht gelernt & bestanden): `0,7 · 0,2 = 0,14` (14 %)',
              'Beide günstigen Pfade addieren (2. Pfadregel): `0,24 + 0,14 = 0,38`',
            ],
            answer: '`P(Bestanden) = 0,38` (38 %)',
          },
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
            {
              type: 'sheet',
              prompt: 'Ergänze die fehlenden Werte dieser Vierfeldertafel (100 Personen insgesamt).',
              rows: [
                ['', 'Bestanden', 'Offen', 'Summe'],
                ['Gelernt', '24', '6', ''],
                ['Nicht gelernt', '14', '56', ''],
                ['Summe', '', '62', '100'],
              ],
              expect: { D2: '30', D3: '70', B4: '38' },
              hints: ['Zeilensummen sind jeweils die zwei Felder links zusammen; Spaltensumme B4 = 24 + 14.'],
              explain: '30 Gelernte (`24+6`), 70 Ungelernte (`14+56`), 38 Bestandene insgesamt (`24+14`).',
            },
            {
              type: 'multi',
              prompt: 'Was gilt für bedingte Wahrscheinlichkeiten nach Bayes?',
              options: [
                'Ist eine Krankheit sehr selten, sind viele positive Massentests Fehlalarme',
                'Pfadwahrscheinlichkeiten entlang eines Astes werden multipliziert',
                'Mehrere passende Endpfade werden addiert',
                'P(A | B) und P(B | A) sind immer exakt gleich groß',
              ],
              correct: [0, 1, 2],
              hints: ['Nur der vierte Satz verwechselt die Richtung der Bedingung.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Rechenfehler bei dieser Baumdiagramm-Rechnung.',
              steps: [
                'P(Gelernt) = 0,30 und P(Bestanden | Gelernt) = 0,80.',
                'Pfadwahrscheinlichkeit für „Gelernt und Bestanden“:',
                'Rechnung: 0,30 + 0,80 = 1,10',
              ],
              errorIndex: 2,
              fixes: [
                'Entlang eines Pfades muss **multipliziert** werden (`0,30 · 0,80 = 0,24`), Wahrscheinlichkeiten können ohnehin nie über 1 liegen!',
                'Man hätte `0,80 - 0,30 = 0,50` rechnen müssen.',
                'Gelernte haben automatisch `P = 1`.',
              ],
              correctFix: 0,
              hints: ['Woran siehst du sofort, dass `1,10` unmöglich stimmt?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('ss-st1-test', now, {
      kind: 'math',
      topic: 'Stufentest: Wahrscheinlichkeit & Bayes',
      intro: 'Teste Laplace-Wahrscheinlichkeiten, Pfadregeln und Gegenereignisse.',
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
          type: 'calc',
          problem: 'In einem Baumdiagramm führen zwei passende Endpfade zum Ziel: Pfad 1 hat Chance `0,15`, Pfad 2 hat Chance `0,25`. Wie groß ist die Gesamtwahrscheinlichkeit?',
          answer: { type: 'number', value: '0.4', tolerance: 0.001 },
          hints: ['Verschiedene Zielpfade werden addiert (2. Pfadregel).'],
          steps: ['`0,15 + 0,25 = 0,40`'],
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
        {
          type: 'spotError',
          prompt: 'Welcher Denkfehler steckt in dieser Test-Aussage?',
          steps: [
            'Eine Krankheit betrifft nur 0,5 % der Bevölkerung.',
            'Ein Test hat 98 % Trefferquote bei Kranken und 5 % Fehlalarme bei Gesunden.',
            'Darum bedeutet ein positives Ergebnis zu 98 %, dass man krank ist.',
          ],
          errorIndex: 2,
          fixes: [
            '98 % ist P(positiv | krank), nicht P(krank | positiv) – wegen der niedrigen Basisrate überwiegen die 5 % Fehlalarme bei 99,5 % Gesunden.',
            'Trefferquote und Basisrate werden einfach addiert.',
            'Ein Test mit 5 % Fehlalarm liefert gar keine positiven Ergebnisse.',
          ],
          correctFix: 0,
          hints: ['Vergleiche die beiden Richtungen der bedingten Wahrscheinlichkeit!'],
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'ss-st2',
    name: 'Stufe 2: Verteilungen verstehen',
    goal: 'Binomial- und Normalverteilung an konkreten Beispielen sicher anwenden.',
    sheet: `# Statistik Stufe 2 – Spickzettel

- **Binomialverteilung $B(n, p)$:** $n$ unabhängige Versuche mit gleicher Trefferchance $p$; Erwartungswert $\\mu = n \\cdot p$
- **Abweichung Binomial:** Standardabweichung $\\sigma = \\sqrt{n \\cdot p \\cdot (1 - p)}$
- **Normalverteilung (Glockenkurve):** Symmetrisch um Mittelwert $\\mu$, Breite durch Standardabweichung $\\sigma$
- **68-95-99,7-Regel:** Ca. **68 %** der Werte liegen im Bereich $[\\mu - \\sigma,\\; \\mu + \\sigma]$, ca. **95 %** innerhalb $\\pm 2\\sigma$`,
    lessons: [
      {
        id: 'ss-l3',
        title: 'Binomialverteilung B(n, p)',
        goal: 'Wann B(n, p) gilt, Trefferanzahlen vorhersagen und den Erwartungswert berechnen.',
        set: makeSet('ss-l3-set', now, {
          kind: 'math',
          topic: 'Binomialverteilung & Erwartungswert',
          intro: 'Wann darf man mit $B(n, p)$ rechnen? Probiere $n$ und $p$ im Labor direkt aus.',
          style: 'classic',
          bites: [
            {
              title: 'Bernoulli-Kette: Nur Ja oder Nein',
              text: 'Immer wenn ein Versuch genau 2 Ausgänge hat (Treffer/Niete), $n$-mal unabhängig wiederholt wird und $p$ gleich bleibt, gilt $\\mu = n \\cdot p$.',
              analogy: 'Wie $n$ Elfmeter hintereinander durch denselben Schützen (immer gleiche Trefferchance $p$).',
              takeaway: 'Erwartungswert einer Binomialverteilung: einfach $\\mu = n \\cdot p$.',
              check: {
                type: 'choice',
                q: 'Du rätst bei 20 Multiple-Choice-Fragen mit je 4 Antworten ($p = 0{,}25$). Wie viele Treffer erwartest du im Schnitt?',
                options: ['4', '5', '10'],
                correct: 1,
                why: '`20 · 0,25 = 5` Treffer im Durchschnitt.',
              },
            },
            {
              title: 'Wann ist es KEINE Binomialverteilung?',
              text: 'Ziehst du aus einer kleinen Urne Kugeln **ohne Zurücklegen**, ändert sich die Trefferwahrscheinlichkeit bei jedem Zug! Dann ist $p$ nicht mehr konstant — und du darfst streng genommen kein $B(n, p)$ anwenden.',
              pitfall: 'Vor dem Rechnen immer kurz prüfen: Bleibt `p` bei jedem der `n` Versuche wirklich gleich?',
              takeaway: 'Binomial = genau 2 Ausgänge + $n$ feste Versuche + **konstantes $p$**.',
              check: {
                type: 'tf',
                statement: 'Ziehen von 5 Losen **ohne Zurücklegen** aus nur 10 Losen erfüllt exakt die Bedingung konstantes $p$ der Binomialverteilung.',
                answer: false,
                why: 'Genau! Ohne Zurücklegen ändert sich nach jedem Zug das Verhältnis in der Urne stark.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wann darfst du die Binomialverteilung B(n, p) einsetzen?',
              diagram: {
                type: 'compare',
                title: 'Binomialverteilung prüfen',
                columns: [
                  { title: 'Passt (B(n,p))', items: ['Münze 50× werfen', 'Elfmeter mit fester Quote p', 'Ziehen MIT Zurücklegen'] },
                  { title: 'Passt NICHT', items: ['Mehr als 2 Ziel-Kategorien', 'Ziehen OHNE Zurücklegen (klein)', 'Unterschiedliche p je Zug'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Bei $n = 100$ Würfen mit $p = 0{,}2$: Erwartungswert $\\mu$ und Standardabweichung $\\sigma$ berechnen.',
            steps: [
              'Erwartungswert: $\\mu = n \\cdot p = 100 \\cdot 0{,}2 = 20$',
              'Varianz: $n \\cdot p \\cdot (1 - p) = 100 \\cdot 0{,}2 \\cdot 0{,}8 = 16$',
              'Standardabweichung: $\\sigma = \\sqrt{16} = 4$',
            ],
            answer: '`μ = 20`, `σ = 4` (typische Treffer liegen zwischen 16 und 24)',
          },
          labs: [{ type: 'binomial', n: 12, p: 0.4, ask: 'Beobachte im Labor, wie sich der Schwerpunkt verschiebt, wenn du p auf 0,7 erhöhst.' }],
          tasks: [
            {
              type: 'calc',
              problem: 'Eine Basketballspielerin trifft mit $p = 0{,}8$ bei $n = 25$ Freiwürfen. Berechne die erwartete Trefferzahl $\\mu$.',
              answer: { type: 'number', value: '20', tolerance: 0 },
              hints: ['Rechne `n * p`.'],
              steps: ['`25 · 0,8 = 20`'],
            },
            {
              type: 'classify',
              prompt: 'Welche Experimente lassen sich sauber als Binomialverteilung $B(n,p)$ modellieren?',
              groups: ['Binomialmodell passt', 'Passt nicht (kein konstantes p / >2 Ausgänge)'],
              items: [
                { text: '15× würfeln, wie oft eine „6“ fällt', group: 0 },
                { text: '3 Karten aus einem 12er-Blatt ohne Zurücklegen ziehen', group: 1 },
                { text: '10 Qualitäts-Checks mit je 2 % Ausschussrate', group: 0 },
                { text: 'Augensumme eines Würfels (1 bis 6 getrennt zählen)', group: 1 },
              ],
              hints: ['Nur Ja/Nein mit konstanter Wahrscheinlichkeit `p` ist binomial.'],
            },
            {
              type: 'estimate',
              prompt: 'Bei $n = 40$ Versuchen und $p = 0{,}5$: Wo liegt der Erwartungswert $\\mu$?',
              min: 0,
              max: 40,
              step: 1,
              unit: 'Treffer',
              answer: 20,
              tolerance: 1,
              hints: ['Die Hälfte von 40 Versuchen.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in dieser Binomial-Rechnung.',
              steps: [
                'Gegeben: n = 100 Versuche, Trefferchance p = 0,2.',
                'Erwartungswert μ = n · p = 20.',
                'Standardabweichung σ = n · p · (1 - p) = 16.',
              ],
              errorIndex: 2,
              fixes: [
                '`16` ist erst die Varianz $\\sigma^2$ — es fehlt noch die Wurzel: $\\sigma = \\sqrt{16} = 4$!',
                'Der Erwartungswert müsste `100 / 0,2` sein.',
                'Für die Standardabweichung muss man `(1 + p)` nehmen.',
              ],
              correctFix: 0,
              hints: ['Denke an den Unterschied zwischen Varianz und Standardabweichung (Wurzel!).'],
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
              analogy: 'Wie ein Scheinwerferkegel: $\\mu$ zeigt, wohin er strahlt; $\\sigma$ bestimmt, ob der Strahl schmal fokussiert oder breit gefächert ist.',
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
            {
              title: 'Symmetrie für Rand-Wahrscheinlichkeiten nutzen',
              text: 'Da exakt 50 % rechts von $\\mu$ liegen und ca. 68 % innerhalb $[\\mu - \\sigma, \\mu + \\sigma]$, liegt oberhalb von $\\mu + \\sigma$ genau noch die Hälfte der äußeren 32 %, also ca. **16 %**!',
              pitfall: 'Wenn 95 % *zwischen* $\\mu - 2\\sigma$ und $\\mu + 2\\sigma$ liegen, verteilen sich die übrigen 5 % auf **beide** Ränder (je ca. 2,5 % links und rechts).',
              takeaway: 'Symmetrie halbiert immer die Restfläche an den beiden Enden.',
              check: {
                type: 'choice',
                q: 'Etwa wie viel Prozent aller Werte sind größer als $\\mu + 2\\sigma$?',
                options: ['ca. 5 %', 'ca. 2,5 %', 'ca. 16 %'],
                correct: 1,
                why: 'Außerhalb $\\pm 2\\sigma$ liegen ca. 5 % gesamt — nur auf der rechten Seite also die Hälfte: `2,5 %`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Um den Mittelwert herum sinkt die Dichte glockenförmig symmetrisch ab.',
              diagram: {
                type: 'axes',
                title: 'Gauß-Glocke: Normalverteilung',
                x: 'Messwert (μ in der Mitte)',
                y: 'Häufigkeit',
                shape: 'umgekehrtes-u',
                marks: [
                  { at: 25, label: 'μ − σ' },
                  { at: 50, label: 'μ (50 %)' },
                  { at: 75, label: 'μ + σ' },
                ],
              },
            },
          ],
          example: {
            problem: 'IQ-Werte sind normalverteilt mit $\\mu = 100$ und $\\sigma = 15$. In welchem Bereich liegen die mittleren 95 %?',
            steps: [
              '95 %-Bereich = $[\\mu - 2\\sigma;\\; \\mu + 2\\sigma]$',
              'Untergrenze: `100 - 2 · 15 = 70`',
              'Obergrenze: `100 + 2 · 15 = 130`',
            ],
            answer: 'Rund 95 % aller Werte liegen zwischen **70 und 130**.',
          },
          labs: [{ type: 'normal', mu: 100, sigma: 15, a: 85, b: 115, ask: 'Verschiebe a und b im Normalverteilungs-Labor auf ±2σ (70 bis 130) und lies den Flächenanteil ab.' }],
          tasks: [
            {
              type: 'multi',
              prompt: 'Was gilt für eine symmetrische Normalverteilung mit $\\mu = 100$ und $\\sigma = 10$?',
              options: ['Genau 50 % der Werte sind ≥ 100', 'Zwischen 90 und 110 liegen ca. 68 %', 'Fast alle Werte (ca. 95 %) liegen zwischen 80 und 120', 'Mittelwert ist immer doppelt so groß wie σ'],
              correct: [0, 1, 2],
              hints: ['Denke an Symmetrie und die 68-95-99,7-Regel.'],
            },
            {
              type: 'calc',
              problem: 'Eine Abfüllanlage füllt mit $\\mu = 500\\text{ g}$ und $\\sigma = 4\\text{ g}$. Wie groß ist der obere Rand des 95 %-Intervalls ($\\mu + 2\\sigma$) in Gramm?',
              answer: { type: 'number', value: '508', tolerance: 0 },
              hints: ['Rechne `500 + 2 · 4`.'],
              steps: ['500 + 8 = 508 g'],
            },
            {
              type: 'estimate',
              prompt: 'Ungefähr wie viel Prozent der Werte liegen bei $\\mu = 100, \\sigma = 15$ **oberhalb** von `115` (also $> \\mu + \\sigma$)?',
              min: 0,
              max: 50,
              step: 0.5,
              unit: '%',
              answer: 16,
              tolerance: 2,
              hints: ['100 % − 68 % = 32 % außen; davon nur die rechte Hälfte.'],
            },
            {
              type: 'spotError',
              prompt: 'Wo liegt der Denkfehler beim Vergleichen zweier Glockenkurven?',
              steps: [
                'Kurve A hat μ = 50 und σ = 2.',
                'Kurve B hat μ = 50 und σ = 8.',
                'Kurve B ist höher und schmaler als Kurve A, weil σ größer ist.',
              ],
              errorIndex: 2,
              fixes: [
                'Ein größeres $\\sigma$ bedeutet stärkere Streuung — Kurve B ist deshalb **flacher und breiter**, Kurve A schmaler und höher!',
                'Bei unterschiedlichem $\\sigma$ haben beide Kurven einen anderen Mittelwert.',
                'Die Fläche unter Kurve B wird viermal größer als 1.',
              ],
              correctFix: 0,
              hints: ['Die Gesamtfläche unter jeder Normalverteilung muss immer 1 (= 100 %) bleiben.'],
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
          type: 'calc',
          problem: 'Bei einer Normalverteilung mit $\\mu = 60$ und $\\sigma = 5$: Wo liegt die Untergrenze von $\\mu - 2\\sigma$?',
          answer: { type: 'number', value: '50', tolerance: 0 },
          hints: ['`60 - 2 · 5`'],
          steps: ['`60 - 10 = 50`'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige die Merkregeln zu Verteilungen.',
          text: 'Bei einer Normalverteilung beschreibt {{1}} den Schwerpunkt und {{2}} die Streuung rund um die Mitte.',
          gaps: [['μ', 'Mittelwert'], ['σ', 'Standardabweichung']],
          distractors: ['n', 'Median'],
          hints: ['Griechische Buchstaben Mü und Sigma.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde die falsche Aussage zur 68-95-99,7-Regel.',
          steps: [
            'Etwa 68 % aller Daten liegen im Bereich μ ± 1σ.',
            'Etwa 95 % liegen im Bereich μ ± 2σ.',
            'Die übrigen 5 % liegen komplett auf der rechten Seite oberhalb von μ + 2σ.',
          ],
          errorIndex: 2,
          fixes: [
            'Die Glockenkurve ist symmetrisch: Je ca. **2,5 %** liegen links unter $\\mu - 2\\sigma$ und ca. **2,5 %** rechts über $\\mu + 2\\sigma$.',
            'Innerhalb $\\mu \\pm 1\\sigma$ liegen 95 %.',
            'Nur 50 % der Daten liegen unterhalb der Kurve.',
          ],
          correctFix: 0,
          hints: ['Denke an die linke und rechte Flanke der symmetrischen Kurve!'],
        },
      ],
    }),
  };

  return {
    id: 'starter-stats',
    starterVersion: STARTER_VERSION,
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
      duration: 'ca. 40 Minuten',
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
