import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

export function buildStatsSkill(now: number): Skill {
  const s1: Stage = {
    id: 'ss-st1',
    name: 'Stufe 1: Wahrscheinlichkeit, Bayes & Kennzahlen',
    goal: 'Zufallsexperimente berechnen, bedingte Wahrscheinlichkeiten durchblicken sowie Mittelwert, Median und Streuung sicher einordnen.',
    sheet: `# Statistik Stufe 1 – Spickzettel

- **Laplace-Regel:** $P(A) = \\frac{\\text{günstige Ergebnisse}}{\\text{mögliche Ergebnisse}}$
- **Gegenereignis:** $P(\\bar{A}) = 1 - P(A)$ — ideal für „mindestens eins“
- **Pfadregeln (Baumdiagramm):** Entlang eines Pfades **multiplizieren**, mehrere passende Pfade **addieren**
- **Satz von Bayes:** Basisrate ($P(A)$) nie vergessen — bei seltenen Ereignissen erzeugen selbst gute Tests viele Fehlalarme!
- **Lagemaße:** **Mittelwert** ($\\bar{x}$ = Summe geteilt durch Anzahl) ist ausreißerempfindlich; **Median** (mittlerer Wert der sortierten Liste) bleibt robust
- **Streumaße:** **Spannweite** = Max − Min; **Varianz** = mittlere quadrierte Abweichung vom Mittelwert; **Standardabweichung** = Wurzel aus der Varianz`,
    lessons: [
      {
        id: 'ss-l1',
        title: 'Laplace & Gesetz der großen Zahlen',
        goal: 'Wahrscheinlichkeiten sauber zählen, Gegenereignisse nutzen und im Würfel-Labor überprüfen.',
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
              text: 'Haben alle Ergebnisse die gleiche Chance (fairer Würfel), gilt die **Laplace-Regel**: **Anzahl günstiger Fälle / Anzahl aller möglichen Fälle**. Bei 2 Würfeln gibt es $6 \\cdot 6 = 36$ Kombinationen.',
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
            {
              title: 'Der Gegenereignis-Trick für „mindestens eins“',
              text: 'Manchmal ist es mühsam, alle günstigen Fälle direkt zu zählen — etwa „bei drei Münzwürfen fällt **mindestens einmal** Kopf“. Dann hilft das **Gegenereignis** (genau das Gegenteil: „kein einziges Mal Kopf“, also dreimal Zahl): Du ziehst seine Chance einfach von `1` (also `100 %`) ab.',
              analogy: 'Statt alle anwesenden Gäste im Saal einzeln durchzuzählen, zählst du die wenigen leeren Stühle und ziehst sie von der Gesamtzahl ab.',
              takeaway: 'Bei „mindestens eins“ fast immer über `1 − P(kein einziges Mal)` rechnen.',
              check: {
                type: 'choice',
                q: 'Was ist das exakte Gegenereignis zu „Bei drei Würfen fällt **mindestens eine** Sechs“?',
                options: ['Es fällt genau eine Sechs', 'Es fällt keine einzige Sechs', 'Es fallen drei Sechsen'],
                correct: 1,
                why: 'Das Gegenteil von „mindestens eine“ (1, 2 oder 3) ist exakt „null Sechsen“.',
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
            {
              type: 'classify',
              prompt: 'Ordne die Situationen richtig zu: Unabhängiger Zufall oder abhängiges Ereignis?',
              groups: ['Unabhängig (kein Gedächtnis)', 'Abhängig (Vorzug verändert Chance)'],
              items: [
                { text: 'Münze 6× hintereinander werfen', group: 0 },
                { text: 'Zwei Asse aus einem Kartenspiel ohne Zurücklegen ziehen', group: 1 },
                { text: 'Zwei verschiedene faire Würfel werfen', group: 0 },
                { text: 'Lose aus einer kleinen Trommel ohne Zurücklegen ziehen', group: 1 },
              ],
              hints: ['Ändert sich der Vorrat nach dem ersten Zug, sind die Schritte abhängig.'],
            },
          ],
        }),
      },
      {
        id: 'ss-l2',
        title: 'Baumdiagramm & Satz von Bayes',
        goal: 'Bedingte Wahrscheinlichkeiten, Sensitivität, Spezifität und Test-Trefferquoten intuitiv berechnen.',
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
            {
              title: 'Sensitivität, Spezifität & Falsch-Positiv-Rate',
              text: 'Bei Tests tauchen immer zwei Kennzahlen auf: Die **Sensitivität** misst, wie viel Prozent der *echten* Fälle der Test korrekt erkennt. Die **Spezifität** misst, wie viel Prozent der *Unbetroffenen* der Test sauber als negativ einstuft — der Rest (`100 % − Spezifität`) ist die **Falsch-Positiv-Rate** (Fehlalarme).',
              analogy: 'Wie ein Rauchmelder: Hohe Sensitivität = erkennt echtes Feuer zuverlässig; hohe Spezifität = bleibt beim Toasten ruhig.',
              takeaway: 'Falsch-Positiv-Rate = `1 − Spezifität`; selbst 5 % Fehlalarm sind bei 990 Gesunden fast 50 Fehlalarme.',
              check: {
                type: 'choice',
                q: 'Ein Test hat eine Spezifität von **92 %**. Wie hoch ist seine Falsch-Positiv-Rate bei Gesunden?',
                options: ['92 %', '8 %', '4 %'],
                correct: 1,
                why: '`100 % − 92 % = 8 %` der Gesunden erhalten fälschlich ein positives Ergebnis.',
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
            {
              type: 'order',
              prompt: 'Bringe die 4 Schritte der 1.000-Personen-Methode für Bayes in die richtige Reihenfolge.',
              items: [
                '1.000 Personen nach der Basisrate in Betroffene und Unbetroffene aufteilen',
                'Für beide Gruppen die positiven Testergebnisse berechnen (Treffer und Fehlalarme)',
                'Alle positiven Testergebnisse (echte Treffer + Fehlalarme) zusammenzählen',
                'Echte Treffer durch alle positiven Tests teilen',
              ],
              hints: ['Erst die Grundgesamtheit aufteilen, am Schluss den Bruch Echte / Alle Positiven bilden.'],
            },
          ],
        }),
      },
      {
        id: 'ss-l1c',
        title: 'Lage- & Streumaße: Mittelwert, Median, Varianz & Standardabweichung',
        goal: 'Datenreihen mit Mittelwert, Median, Spannweite, Varianz und Standardabweichung sauber beschreiben.',
        set: makeSet('ss-l1c-set', now, {
          kind: 'math',
          topic: 'Lage- & Streumaße in Datenreihen',
          intro: 'Ein einziger Durchschnitt kann täuschen — lerne, wann der Median ehrlicher ist und wie du Streuung exakt misst.',
          style: 'discovery',
          hook: {
            title: 'Erst schätzen: Was macht ein Milliardär im Café?',
            text: 'In einem kleinen Team verdienen 4 Personen je **3.000 €** im Monat, die Geschäftsführerin **38.000 €**. Wie hoch ist der rechnerische **Mittelwert** aller 5 Gehälter?',
            analogy: 'Kommt ein einziger Superreicher in ein vollbesetztes Café, ist plötzlich jeder Gast „im Durchschnitt“ Millionär — obwohl sich für niemanden etwas geändert hat!',
            check: {
              type: 'estimate',
              q: 'Rechnerischer Mittelwert der 5 Gehälter (`3.000, 3.000, 3.000, 3.000, 38.000 €`):',
              min: 3000,
              max: 20000,
              step: 500,
              unit: '€',
              answer: 10000,
              tolerance: 500,
              why: 'Summe `50.000 € / 5 = 10.000 €` — obwohl 4 von 5 Personen nur `3.000 €` verdienen! Der **Median** zeigt hier ehrlich `3.000 €`.',
            },
          },
          bites: [
            {
              title: 'Mittelwert (x-quer) vs. Median – Ausreißer entlarven',
              text: 'Der **arithmetische Mittelwert** ($\\bar{x}$, gesprochen „x-quer“) ist die Summe aller Werte geteilt durch ihre Anzahl. Der **Median** ist schlicht der mittlere Wert, wenn du alle Daten der Größe nach sortierst (bei gerader Anzahl der Schnitt der beiden mittleren Werte). Der **Modus** ist der am häufigsten vorkommende Wert.',
              analogy: 'Der Mittelwert ist der Balancepunkt auf einer Wippe (ein schweres Gewicht weit außen zieht ihn stark weg); der Median ist einfach die Person genau in der Mitte der Schlange.',
              pitfall: 'Vergiss beim Median niemals, die Werte **zuerst der Größe nach zu sortieren**!',
              takeaway: 'Bei schiefen Daten mit Ausreißern (Gehälter, Immobilienpreise) ist der **Median** deutlich aussagekräftiger als der Mittelwert.',
              check: {
                type: 'choice',
                q: 'Welches Lagemaß bleibt nahezu unverändert, wenn in einer Gehaltsliste ein einzelner Extremwert von `500.000 €` dazukommt?',
                options: ['Der Mittelwert (x-quer)', 'Der Median', 'Beide steigen genau gleich stark'],
                correct: 1,
                why: 'Der Median schaut nur auf die Position in der Mitte — ein einzelner Ausreißer am Rand verschiebt ihn kaum.',
              },
            },
            {
              title: 'Spannweite & Quartile: Wie breit streuen die Daten?',
              text: 'Zwei Schulklassen können beide den Notenschnitt `2,5` haben — doch in Klasse A schreiben alle Zweien und Dreien, in Klasse B gibt es nur Einsen und Fünfen! Um diese Breite zu messen, nutzt man **Streumaße**: Die **Spannweite** ist `Maximum − Minimum`. Robuster ist der **Interquartilsabstand** (Abstand zwischen dem 25-%-Wert und dem 75-%-Wert), also die Breite der mittleren 50 %.',
              analogy: 'Spannweite = Abstand vom kleinsten zum größten Menschen im Raum; Interquartilsabstand = Spannbreite der mittleren Hälfte ohne die Extreme.',
              takeaway: 'Ein Lagemaß allein reicht nie — gib immer auch ein Streumaß an.',
              check: {
                type: 'tf',
                statement: 'Zwei Datensätze mit identischem Mittelwert haben automatisch auch dieselbe Spannweite.',
                answer: false,
                why: 'Nein! `[4, 5, 6]` und `[0, 5, 10]` haben beide den Mittelwert `5`, aber völlig verschiedene Spannweiten (`2` vs. `10`).',
              },
            },
            {
              title: 'Varianz & Standardabweichung Schritt für Schritt',
              text: 'Um die typische Abweichung jedes einzelnen Werts vom Mittelwert $\\bar{x}$ zu messen, reicht einfaches Addieren der Abstände nicht — Plus- und Minus-Abweichungen heben sich exakt zu `0` auf! Darum **quadriert** man jeden Abstand und mittelt diese Quadrate: Das ergibt die **Varianz**. Zieht man zum Schluss wieder die **Wurzel** aus der Varianz, erhält man die **Standardabweichung** — sie hat wieder die ursprüngliche Einheit (z. B. Euro oder Zentimeter).',
              pitfall: 'Die Varianz hat immer eine quadrierte Einheit (z. B. $\\text{cm}^2$ oder $\\text{€}^2$) — erst nach dem Wurzelziehen entsteht die direkt lesbare Standardabweichung.',
              takeaway: 'Abstand zum Mittelwert → quadrieren → mitteln (**Varianz**) → Wurzel ziehen (**Standardabweichung**).',
              check: {
                type: 'choice',
                q: 'Warum werden die Abweichungen vom Mittelwert bei der Berechnung der Varianz zuerst quadriert?',
                options: [
                  'Damit sich positive und negative Abweichungen nicht gegenseitig zu Null aufheben',
                  'Damit der Mittelwert doppelt so groß wird',
                  'Weil negative Zahlen keinen Median haben',
                ],
                correct: 0,
                why: 'Ohne Quadrieren ergibt die Summe aller Abweichungen `(Wert − Mittelwert)` immer genau `0`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Gehaltsbeispiel (4× 3.000 € und 1× 38.000 €): Ein Ausreißer zieht den Mittelwert stark hoch, während der Median robust bleibt.',
              diagram: {
                type: 'bars',
                title: 'Mittelwert vs. Median bei einem Ausreißer',
                unit: '€',
                bars: [
                  { label: 'Median (Mitte)', value: 3000 },
                  { label: 'Modus (häufigster)', value: 3000 },
                  { label: 'Mittelwert (x-quer)', value: 10000 },
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne Mittelwert, Varianz (Gesamtheit) und Standardabweichung für die 4 Messwerte `[2, 2, 6, 6]`.',
            steps: [
              'Mittelwert: `(2 + 2 + 6 + 6) / 4 = 16 / 4 = 4`.',
              'Abweichungen vom Mittelwert `4`: `-2, -2, +2, +2`.',
              'Quadrierte Abweichungen: `4, 4, 4, 4` → Durchschnitt (Varianz) = `(4+4+4+4) / 4 = 4`.',
              'Standardabweichung = Wurzel aus der Varianz: $\\sqrt{4} = 2$.',
            ],
            answer: 'Mittelwert = `4`, Varianz = `4`, Standardabweichung = `2`.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Ausreißer-Labor: Wie stark kippt der Mittelwert?',
              expr: '(4 * a + b) / 5',
              vars: [
                { name: 'a', label: 'Normales Gehalt (4×)', min: 2000, max: 6000, step: 250, value: 3000, unit: '€' },
                { name: 'b', label: '1 Spitzengehalt', min: 3000, max: 50000, step: 1000, value: 38000, unit: '€' },
              ],
              plot: 'b',
              result: { label: 'Mittelwert (Median bleibt a)', unit: '€' },
              ask: 'Ziehe das einzelne Spitzengehalt b hoch und beobachte, wie weit der Mittelwert vom Median a wegläuft.',
            },
          ],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              problem: 'Bestimme den **Median** dieser unsortierten Datenreihe: `12, 3, 9, 45, 7`.',
              answer: { type: 'number', value: '9', tolerance: 0 },
              hints: ['Sortiere die fünf Zahlen zuerst aufsteigend und lies die mittlere (3.) Zahl ab.'],
              steps: ['Sortiert: `3, 7, 9, 12, 45` → der mittlere Wert ist `9`.'],
            },
            {
              type: 'sheet',
              prompt: 'Berechne für die Datenreihe `[2, 2, 6, 6]` den Mittelwert, die Varianz (Durchschnitt der 4 quadrierten Abweichungen) und die Standardabweichung.',
              rows: [
                ['Kennzahl', 'Wert'],
                ['Summe der 4 Werte (2+2+6+6)', '16'],
                ['Mittelwert (Summe / 4)', ''],
                ['Summe der quadrierten Abweichungen (4+4+4+4)', '16'],
                ['Varianz (Quadratsumme / 4)', ''],
                ['Standardabweichung (Wurzel aus Varianz)', ''],
              ],
              expect: { B3: '4', B5: '4', B6: '2' },
              hints: ['Mittelwert = `16/4`, Varianz = `16/4`, Standardabweichung = `sqrt(4)`.'],
              explain: 'Mittelwert = `4`, Varianz = `4`, Standardabweichung = `2`.',
            },
            {
              type: 'classify',
              prompt: 'Ordne die statistischen Kennzahlen richtig ein: Lagemaß (Mitte) oder Streumaß (Breite)?',
              groups: ['Lagemaß (wo liegt die Mitte?)', 'Streumaß (wie breit streuen die Daten?)'],
              items: [
                { text: 'Arithmetischer Mittelwert', group: 0 },
                { text: 'Median', group: 0 },
                { text: 'Spannweite (Max − Min)', group: 1 },
                { text: 'Varianz', group: 1 },
                { text: 'Standardabweichung', group: 1 },
              ],
              hints: ['Lagemaße zeigen das Zentrum, Streumaße zeigen die Abweichungen rund um das Zentrum.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Rechenfehler bei dieser Streuungs-Überlegung für die Werte `[3, 7]`.',
              steps: [
                'Der Mittelwert von 3 und 7 ist (3 + 7) / 2 = 5.',
                'Die Abweichungen vom Mittelwert sind 3 − 5 = −2 und 7 − 5 = +2.',
                'Der Durchschnitt der Abweichungen ist (−2 + 2) / 2 = 0 — also streuen die Daten überhaupt nicht.',
              ],
              errorIndex: 2,
              fixes: [
                'Ohne Quadrieren heben sich `−2` und `+2` immer zu `0` auf! Mit Quadrieren gilt: Varianz = `(4 + 4)/2 = 4`, Standardabweichung = `2`.',
                'Der Mittelwert von 3 und 7 ist `4`.',
                'Man darf bei zwei Zahlen keinen Mittelwert bilden.',
              ],
              correctFix: 0,
              hints: ['Warum braucht die Varianz quadrierte Abweichungen?'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Lage- und Streumaßen treffen zu?',
              options: [
                'Die Standardabweichung ist die Quadratwurzel aus der Varianz',
                'Ein einzelner extremer Ausreißer verzerrt den Mittelwert viel stärker als den Median',
                'Wenn alle Messwerte exakt gleich sind, beträgt die Standardabweichung 0',
                'Die Spannweite berücksichtigt automatisch jeden einzelnen Wert in der Mitte der Liste',
              ],
              correct: [0, 1, 2],
              hints: ['Die Spannweite nutzt nur Minimum und Maximum, nicht die Werte dazwischen.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('ss-st1-test', now, {
      kind: 'math',
      topic: 'Stufentest: Wahrscheinlichkeit, Bayes & Kennzahlen',
      intro: 'Teste Laplace-Wahrscheinlichkeiten, Pfadregeln, Bayes sowie Lage- und Streumaße.',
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
        {
          type: 'calc',
          problem: 'Eine Datenreihe hat die Varianz `25`. Wie groß ist die zugehörige **Standardabweichung**?',
          answer: { type: 'number', value: '5', tolerance: 0 },
          hints: ['Ziehe die Quadratwurzel aus der Varianz.'],
          steps: ['$\\sqrt{25} = 5$'],
        },
      ],
    }),
  };

  const normalStepsDiagram = {
    type: 'flow' as const,
    title: '68-95-Regel um den Mittelwert μ = 100 (σ = 15)',
    steps: ['μ − 2σ (70)', 'μ − σ (85)', 'μ (100 · Mitte)', 'μ + σ (115)', 'μ + 2σ (130)'],
    highlight: 'μ (100 · Mitte)',
  };

  const s2: Stage = {
    id: 'ss-st2',
    name: 'Stufe 2: Verteilungen, z-Werte & Quantile',
    goal: 'Binomial- und Normalverteilung sicher anwenden sowie Werte über Erwartungswert, z-Standardisierung und Quantile vergleichen.',
    sheet: `# Statistik Stufe 2 – Spickzettel

- **Binomialverteilung $B(n, p)$:** $n$ unabhängige Versuche mit gleicher Trefferchance $p$; Erwartungswert $\\mu = n \\cdot p$
- **Streuung Binomial:** Varianz $\\sigma^2 = n \\cdot p \\cdot (1 - p)$, Standardabweichung $\\sigma = \\sqrt{n \\cdot p \\cdot (1 - p)}$
- **Normalverteilung (Glockenkurve):** Symmetrisch um Mittelwert $\\mu$, Breite durch Standardabweichung $\\sigma$
- **68-95-99,7-Regel:** Ca. **68 %** innerhalb $\\mu \\pm 1\\sigma$, ca. **95 %** innerhalb $\\mu \\pm 2\\sigma$, ca. **99,7 %** innerhalb $\\mu \\pm 3\\sigma$
- **Allgemeiner Erwartungswert:** $E(X)$ = Summe aus jedem Ausgang mal seiner Wahrscheinlichkeit
- **z-Standardisierung:** $z = \\frac{x - \\mu}{\\sigma}$ — misst, wie viele Standardabweichungen ein Wert $x$ über oder unter dem Schnitt liegt
- **Quantile / Perzentile:** Das $q$-Quantil (z. B. 90. Perzentil) teilt die Daten so, dass $q\\,\\%$ kleiner oder gleich diesem Wert sind`,
    lessons: [
      {
        id: 'ss-l3',
        title: 'Binomialverteilung B(n, p)',
        goal: 'Wann B(n, p) gilt, Trefferanzahlen vorhersagen sowie Erwartungswert und Standardabweichung berechnen.',
        set: makeSet('ss-l3-set', now, {
          kind: 'math',
          topic: 'Binomialverteilung & Erwartungswert',
          intro: 'Wann darf man mit $B(n, p)$ rechnen? Probiere $n$ und $p$ im Labor direkt aus.',
          style: 'classic',
          bites: [
            {
              title: 'Bernoulli-Kette: Nur Ja oder Nein',
              text: 'Immer wenn ein Versuch genau 2 Ausgänge hat (Treffer/Niete), $n$-mal unabhängig wiederholt wird und die Trefferwahrscheinlichkeit $p$ immer gleich bleibt, spricht man von einer **Binomialverteilung** $B(n, p)$. Den erwarteten Durchschnittswert (Erwartungswert $\\mu$, gesprochen „Mü“) berechnest du mit $\\mu = n \\cdot p$.',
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
            {
              title: 'Streuung der Binomialverteilung: Varianz & Sigma',
              text: 'In der Praxis landest du selten exakt beim Erwartungswert $\\mu$. Wie stark die Trefferzahl typischerweise schwankt, beschreibt die **Standardabweichung** $\\sigma$ (gesprochen „Sigma“): Zuerst berechnest du die Varianz $\\sigma^2 = n \\cdot p \\cdot (1 - p)$ und ziehst dann die Wurzel: $\\sigma = \\sqrt{n \\cdot p \\cdot (1 - p)}$.',
              analogy: 'Bei 100 Münzwürfen liegt der Schnitt bei 50 Köpfen, aber die typische Schwankungsbreite $\\sigma = \\sqrt{100 \\cdot 0{,}5 \\cdot 0{,}5} = 5$ zeigt: 45 bis 55 Köpfe sind völlig normal.',
              pitfall: 'Vergiss niemals das Wurzelziehen am Ende — sonst hast du nur die Varianz statt $\\sigma$!',
              takeaway: 'Typische Streuung bei $B(n, p)$: $\\sigma = \\sqrt{n \\cdot p \\cdot (1 - p)}$.',
              check: {
                type: 'choice',
                q: 'Für eine Binomialverteilung gilt $n = 100$ und $p = 0{,}5$. Wie groß ist die Standardabweichung $\\sigma = \\sqrt{n \\cdot p \\cdot (1 - p)}$?',
                options: ['25', '5', '50'],
                correct: 1,
                why: 'Varianz = `100 · 0,5 · 0,5 = 25`, daraus die Wurzel: $\\sigma = \\sqrt{25} = 5$.',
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
            {
              type: 'calc',
              problem: 'Eine faire Münze ($p = 0{,}5$) wird $n = 64$ Mal geworfen. Berechne die Standardabweichung $\\sigma = \\sqrt{n \\cdot p \\cdot (1 - p)}$.',
              answer: { type: 'number', value: '4', tolerance: 0 },
              hints: ['Erst Varianz `64 · 0,5 · 0,5 = 16` berechnen, dann die Wurzel ziehen.'],
              steps: ['Varianz = `64 · 0,25 = 16` → $\\sigma = \\sqrt{16} = 4$'],
            },
          ],
        }),
      },
      {
        id: 'ss-l4',
        title: 'Normalverteilung & 68-95-Regel',
        goal: 'Die Glockenkurve, ihre Symmetrie und Standardabweichungen im Alltag interpretieren.',
        set: makeSet('ss-l4-set', now, {
          kind: 'math',
          topic: 'Glockenkurve & Streuung',
          intro: 'Körpergrößen, IQ-Werte oder Messfehler folgen oft der berühmten Gauß-Kurve.',
          style: 'classic',
          bites: [
            {
              title: 'Was sagt $\\sigma$ (Sigma) aus?',
              text: 'Der Mittelwert $\\mu$ (Mü) legt die Mitte der Glockenkurve fest, die Standardabweichung $\\sigma$ (Sigma) ihre Breite: Im Bereich $[\\mu - \\sigma, \\mu + \\sigma]$ liegen etwa **68 %**, innerhalb $\\pm 2\\sigma$ bereits etwa **95 %** und innerhalb $\\pm 3\\sigma$ sogar **99,7 %** aller Daten.',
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
            {
              title: 'Warum die Glockenkurve überall in der Natur auftaucht',
              text: 'Selbst wenn einzelne Einflüsse gar nicht glockenförmig sind (z. B. einzelne Würfelwürfe), ergibt die **Summe vieler unabhängiger kleiner Zufallseinflüsse** fast immer eine Normalverteilung! Das nennt die Statistik den **zentralen Grenzwertsatz** — darum sind Körpergrößen, Blutdruckwerte oder Messfehler so oft glockenförmig.',
              analogy: 'Wie beim Galtonbrett: Eine Kugel prallt dutzende Male zufällig nach links oder rechts — ganz unten sammeln sich die meisten Kugeln genau in der Mitte.',
              takeaway: 'Viele kleine, unabhängige Zufallseinflüsse summieren sich zur Normalverteilung.',
              check: {
                type: 'tf',
                statement: 'Nach dem zentralen Grenzwertsatz entsteht eine Glockenkurve nur dann, wenn schon jeder einzelne kleine Zufallsschritt normalverteilt ist.',
                answer: false,
                why: 'Genau das Gegenteil ist das Faszinierende: Selbst die Summe vieler einfacher Würfel- oder Münzwürfe nähert sich der Glockenkurve an!',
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
            makeLabelTask(
              'Beschrifte die vier Grenzen links und rechts vom Mittelwert ($\\mu = 100$, $\\sigma = 15$).',
              normalStepsDiagram,
              [0, 1, 3, 4],
              ['In der Mitte liegt μ = 100; pro Schritt nach links/rechts ändert sich der Wert um ein σ = 15.'],
              'Die Grenzen stehen bei 70 (μ−2σ), 85 (μ−σ), 115 (μ+σ) und 130 (μ+2σ).',
            ),
          ],
        }),
      },
      {
        id: 'ss-l2c',
        title: 'Erwartungswert, z-Standardisierung & Quantile',
        goal: 'Gewichtete Erwartungswerte berechnen, Ergebnisse per z-Wert fair vergleichen und Quantile lesen.',
        set: makeSet('ss-l2c-set', now, {
          kind: 'math',
          topic: 'Erwartungswert, z-Werte & Quantile',
          intro: 'Sind 75 Punkte in einer schweren Mathe-Klausur besser als 80 Punkte in einer leichten Physik-Klausur? Mit dem z-Wert vergleichst du Äpfel und Birnen fair.',
          style: 'discovery',
          hook: {
            title: 'Erst einschätzen: Welche Klausur war relativ stärker?',
            text: 'In **Mathe** erzielst du **75 Punkte** (Klassenschnitt 60, typische Streuung 10). In **Physik** erzielst du **80 Punkte** (Klassenschnitt 75, typische Streuung 10). Wo warst du im Vergleich zum Rest der Klasse weiter vorn?',
            analogy: '1,85 m Körpergröße ist unter Kindern riesig, in einer Profi-Basketballmannschaft eher unterdurchschnittlich — der Kontext (Schnitt und Streuung) zählt!',
            check: {
              type: 'choice',
              q: 'In welcher Klausur liegst du weiter über dem jeweiligen Klassendurchschnitt?',
              options: [
                'In Mathe (+15 Punkte bzw. +1,5 Streuungseinheiten über dem Schnitt)',
                'In Physik (weil 80 größer als 75 ist)',
                'Beide Leistungen sind relativ exakt gleich',
              ],
              correct: 0,
              why: 'In Mathe liegst du `1,5` Standardabweichungen über dem Schnitt, in Physik nur `0,5`!',
            },
          },
          bites: [
            {
              title: 'Erwartungswert bei Spielen & Entscheidungen',
              text: 'Der **Erwartungswert** (kurz $E(X)$) verallgemeinert den Durchschnitt auf beliebige Zufallsereignisse: Du multiplizierst **jeden möglichen Ausgang mit seiner Wahrscheinlichkeit** und addierst alle Ergebnisse. Bei einem Glücksspiel nennt man ein Spiel „fair“, wenn der erwartete Nettogewinn exakt `0 €` beträgt.',
              analogy: 'Wie der langfristige Durchschnittsgewinn pro Runde, wenn du dasselbe Spiel zehntausendmal spielst.',
              pitfall: 'Der Erwartungswert muss selbst gar kein mögliches Einzelergebnis sein — bei einem Würfel ist `3,5` der Erwartungswert, obwohl keine Seite `3,5` zeigt.',
              takeaway: 'Erwartungswert = Summe aus `(Wert · Wahrscheinlichkeit)` über alle Ausgänge.',
              check: {
                type: 'choice',
                q: 'Bei einem Los gewinnst du zu 10 % `50 €` und zu 90 % `0 €`. Wie hoch ist der Erwartungswert der Auszahlung?',
                options: ['5 €', '10 €', '25 €'],
                correct: 0,
                why: '`0,10 · 50 € + 0,90 · 0 € = 5 €`. Kostet das Los mehr als 5 €, verlierst du auf Dauer!',
              },
            },
            {
              title: 'z-Standardisierung: Eine einheitliche Messlatte',
              text: 'Um Werte aus verschiedenen Skalen (z. B. Punkte, Zeiten, Körpergrößen) direkt vergleichbar zu machen, berechnet man den **z-Wert**: $z = \\frac{x - \\mu}{\\sigma}$. Dabei ist $x$ der eigene Messwert, $\\mu$ (Mü) der Mittelwert und $\\sigma$ (Sigma) die Standardabweichung der Gruppe. Ein Wert von $z = 0$ liegt genau im Schnitt; $z = +2$ bedeutet „zwei Standardabweichungen darüber“.',
              analogy: 'Wie eine universelle Währungsumrechnung: Alle Skalen werden auf „Mitte = 0, Schrittweite = 1 Standardabweichung“ umgerechnet.',
              pitfall: 'Achte auf die Reihenfolge im Zähler: immer **Messwert minus Mittelwert** ($x - \\mu$), sonst dreht sich das Vorzeichen um!',
              takeaway: '$z = (x - \\mu) / \\sigma$ zeigt auf einen Blick, wie ungewöhnlich ein Messwert ist.',
              check: {
                type: 'tf',
                statement: 'Ein negativer z-Wert (z. B. z = −1,2) bedeutet, dass der Messwert unterhalb des Gruppendurchschnitts μ liegt.',
                answer: true,
                why: 'Stimmt! Ist $x < \\mu$, wird der Zähler $x - \\mu$ negativ — der Wert liegt unter dem Schnitt.',
              },
            },
            {
              title: 'Quantile & Perzentile: Position in der Rangliste',
              text: 'Ein **Quantil** (in Prozent oft **Perzentil** genannt) gibt eine Schwelle in einer sortierten Verteilung an: Liegt ein Baby beim Gewicht auf dem **80. Perzentil** (0,80-Quantil), sind 80 % der Gleichaltrigen leichter oder gleich schwer und 20 % schwerer. Bekannte Spezialfälle sind der **Median** (50-%-Quantil) sowie das untere und obere **Quartil** (25 % und 75 %).',
              analogy: 'Wie bei einem Wettlauf mit 100 Teilnehmenden: Das 90. Perzentil ist die Zeit, die besser ist als 90 % des Feldes.',
              takeaway: 'Perzentile übersetzen abstrakte Werte in leicht verständliche Ranglisten-Anteile.',
              check: {
                type: 'choice',
                q: 'Welchem Perzentil entspricht der **Median** jeder Datenreihe?',
                options: ['Dem 25. Perzentil', 'Dem 50. Perzentil', 'Dem 95. Perzentil'],
                correct: 1,
                why: 'Genau 50 % der Daten liegen unterhalb (oder gleich) und 50 % oberhalb des Medians.',
              },
            },
          ],
          figures: [
            {
              caption: 'Auf der standardisierten z-Skala liegt der Mittelwert immer bei 0 und jede Einheit entspricht einer Standardabweichung σ.',
              diagram: {
                type: 'numberline',
                title: 'Standardisierte z-Skala',
                min: -3,
                max: 3,
                unit: 'z',
                marks: [
                  { value: -2, label: 'z = −2 (2,5 %)' },
                  { value: -1, label: 'z = −1 (16 %)' },
                  { value: 0, label: 'z = 0 (Median/μ)' },
                  { value: 1, label: 'z = +1 (84 %)' },
                  { value: 2, label: 'z = +2 (97,5 %)' },
                ],
                ranges: [{ from: -1, to: 1, label: 'mittlere 68 %' }],
              },
            },
          ],
          example: {
            problem: 'Vergleiche Mathe (`x = 75`, `μ = 60`, `σ = 10`) mit Physik (`x = 80`, `μ = 75`, `σ = 10`) per z-Wert.',
            steps: [
              'Mathe: $z_{\\text{Mathe}} = (75 - 60) / 10 = +1{,}5$',
              'Physik: $z_{\\text{Physik}} = (80 - 75) / 10 = +0{,}5$',
              'Vergleich: `+1,5 > +0,5` — Mathe liegt deutlich weiter über dem jeweiligen Klassenschnitt.',
            ],
            answer: 'Mathe (`z = +1,5`) ist relativ klar stärker als Physik (`z = +0,5`).',
          },
          labs: [
            {
              type: 'formula',
              title: 'z-Wert-Rechner',
              expr: '(x - m) / s',
              vars: [
                { name: 'x', label: 'Messwert x', min: 40, max: 160, step: 1, value: 115, unit: 'Pkt' },
                { name: 'm', label: 'Mittelwert μ', min: 50, max: 150, step: 1, value: 100, unit: 'Pkt' },
                { name: 's', label: 'Standardabw. σ', min: 1, max: 30, step: 1, value: 15, unit: 'Pkt' },
              ],
              result: { label: 'z-Wert', unit: 'σ' },
              ask: 'Stelle x = 130, μ = 100, σ = 15 ein und prüfe, ab welchem x du z = +2 erreichst.',
            },
          ],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              problem: 'Bei einem Glücksrad gewinnst du mit `25 %` Chance `20 €` und mit `75 %` Chance `0 €`. Wie hoch ist der Erwartungswert in Euro?',
              answer: { type: 'number', value: '5', tolerance: 0.01 },
              hints: ['Rechne `0,25 · 20 + 0,75 · 0`.'],
              steps: ['`0,25 · 20 + 0,75 · 0 = 5 €`'],
            },
            {
              type: 'calc',
              problem: 'Ein IQ-Test hat Mittelwert $\\mu = 100$ und Standardabweichung $\\sigma = 15$. Welchen **z-Wert** hat ein Ergebnis von $x = 130$?',
              answer: { type: 'number', value: '2', tolerance: 0.01 },
              hints: ['Nutze `z = (x - μ) / σ`.'],
              steps: ['`(130 - 100) / 15 = 30 / 15 = 2`'],
            },
            {
              type: 'sheet',
              prompt: 'Berechne für dieses Spiel den Beitrag jeder Zeile (`Gewinn * Chance`) und den gesamten Erwartungswert.',
              rows: [
                ['Ausgang', 'Gewinn (€)', 'Chance', 'Beitrag (€)'],
                ['Hauptpreis', '40', '0.1', ''],
                ['Kleingewinn', '10', '0.3', ''],
                ['Niete', '0', '0.6', ''],
                ['Erwartungswert', '', '', ''],
              ],
              expect: { D2: '4', D3: '3', D4: '0', D5: '7' },
              hints: ['Jeder Beitrag ist `B * C`, die letzte Zelle D5 ist die Summe `D2 + D3 + D4`.'],
              explain: '`4 + 3 + 0 = 7 €` erwartete Auszahlung pro Spiel.',
            },
            {
              type: 'classify',
              prompt: 'Ordne diese Kennwerte ihrer Position relativ zum Durchschnitt zu.',
              groups: ['Unterdurchschnittlich (z < 0)', 'Genau in der Mitte (z = 0)', 'Überdurchschnittlich (z > 0)'],
              items: [
                { text: 'z = −1,5', group: 0 },
                { text: '50. Perzentil (bei symmetrischer Kurve)', group: 1 },
                { text: '84. Perzentil (ca. μ + 1σ)', group: 2 },
                { text: 'Messwert exakt gleich μ', group: 1 },
                { text: '10. Perzentil', group: 0 },
                { text: 'z = +2,1', group: 2 },
              ],
              hints: ['Unter 50 % bzw. negatives z = unterdurchschnittlich; über 50 % bzw. positives z = überdurchschnittlich.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Vorzeichenfehler in dieser z-Wert-Rechnung.',
              steps: [
                'Mittelwert μ = 50 Punkte, Standardabweichung σ = 10 Punkte.',
                'Lina erreicht x = 65 Punkte (also deutlich über dem Durchschnitt).',
                'Rechnung: z = (50 − 65) / 10 = −1,5.',
              ],
              errorIndex: 2,
              fixes: [
                'Im Zähler steht immer `(x − μ)` statt `(μ − x)`: `(65 − 50) / 10 = +1,5`!',
                'Man muss durch `μ = 50` teilen statt durch `σ = 10`.',
                'z-Werte dürfen niemals Dezimalstellen haben.',
              ],
              correctFix: 0,
              hints: ['Kann ein Wert *über* dem Durchschnitt einen negativen z-Wert haben?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('ss-st2-test', now, {
      kind: 'math',
      topic: 'Stufentest: Verteilungen, z-Werte & Quantile',
      intro: 'Kombiniere Binomialverteilung, Normalverteilung, Erwartungswert und z-Standardisierung.',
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
        {
          type: 'calc',
          problem: 'Ein Test hat $\\mu = 80$ und $\\sigma = 8$. Berechne den z-Wert für $x = 68$.',
          answer: { type: 'number', value: '-1.5', tolerance: 0.01 },
          hints: ['Rechne `(68 - 80) / 8`.'],
          steps: ['`-12 / 8 = -1,5`'],
        },
      ],
    }),
  };

  const hypTestFlowDiagram = {
    type: 'flow' as const,
    title: 'Ablauf eines Hypothesentests',
    steps: ['H0, H1 & α festlegen', 'Stichprobe erheben', 'p-Wert berechnen', 'Mit α vergleichen'],
  };

  const s3: Stage = {
    id: 'ss-s3',
    name: 'Stufe 3: Schließende Statistik, Tests & Trugschlüsse',
    goal: 'Von Stichproben sicher auf die Grundgesamtheit schließen, Hypothesentests mit p-Wert deuten und Statistik-Fallen entlarven.',
    sheet: `# Statistik Stufe 3 – Spickzettel

- **Stichprobe vs. Grundgesamtheit:** Repräsentative Zufallsauswahl schlägt eine riesige, aber verzerrte Umfrage (Selection Bias!)
- **Standardfehler:** $SE = \\frac{\\sigma}{\\sqrt{n}}$ — um den Fehler zu **halbieren**, braucht man die **4-fache** Stichprobengröße!
- **95-%-Konfidenzintervall:** Schätzwert $\\pm 1{,}96 \\cdot SE$ (grob $\\pm 2 \\cdot SE$) — zeigt die Schätzgenauigkeit, nicht die Streuung einzelner Personen
- **Hypothesentest:** $H_0$ (kein Effekt / Unschuldsvermutung) vs. $H_1$ (Effekt); ist **$p < \\alpha$** (meist $0{,}05$), wird $H_0$ verworfen
- **Fehlerarten:** **Fehler 1. Art ($\\alpha$)** = Fehlalarm (wahres $H_0$ verworfen); **Fehler 2. Art ($\\beta$)** = echten Effekt übersehen (falsches $H_0$ behalten)
- **Korrelation ($r \\in [-1, +1]$) ≠ Kausalität:** Achte stets auf **Confounder** (Störfaktoren), **Survivorship Bias**, abgeschnittene Achsen und **relative vs. absolute** Risiken!`,
    lessons: [
      {
        id: 'ss-l5',
        title: 'Stichproben, Konfidenzintervalle & Fehlerbalken',
        goal: 'Standardfehler berechnen, Konfidenzintervalle korrekt deuten und Stichprobenfehler vermeiden.',
        set: makeSet('ss-l5-set', now, {
          kind: 'math',
          topic: 'Stichproben & Konfidenzintervalle',
          intro: 'Wie kann eine Umfrage unter nur 1.000 Menschen ein ganzes Land recht genau abbilden — und wo liegen die Grenzen?',
          style: 'discovery',
          hook: {
            title: 'Erst einschätzen: Wahlumfrage mit Fehlerbalken',
            text: 'Eine zufällige Wahlumfrage unter 1.000 Befragten zeigt **42 %** für Partei A mit einer Fehlerspanne von **±3 Prozentpunkten** (95-%-Konfidenzintervall: `39 %` bis `45 %`). Ist ein echtes Wahlergebnis von `44 %` damit völlig normal oder ein Beweis für einen Umfrage-Fehler?',
            analogy: 'Wie ein Fischernetz mit einer gewissen Breite: Der wahre Wert kann überall im Netz liegen, nicht nur exakt in der Mitte.',
            check: {
              type: 'choice',
              q: 'Wie ordnest du ein wahres Ergebnis von `44 %` bei einem Intervall von `39 % – 45 %` ein?',
              options: [
                'Völlig im erwarteten Rahmen — 44 % liegt klar innerhalb des 95-%-Intervalls',
                'Ein schwerer Fehler, weil die Mitte genau 42 % war',
                'Unmöglich, weil nur 1.000 Personen befragt wurden',
              ],
              correct: 0,
              why: 'Alles zwischen 39 % und 45 % ist mit der Stichprobe von 42 % ± 3 % bestens vereinbar.',
            },
          },
          bites: [
            {
              title: 'Grundgesamtheit, Stichprobe & Selection Bias',
              text: 'Die **Grundgesamtheit** umfasst alle Personen oder Objekte, über die du eine Aussage treffen willst (z. B. alle Wahlberechtigten). Weil man fast nie alle befragen kann, zieht man eine **Stichprobe**. Entscheidend ist die **Zufallsauswahl**: Befragst du nur Freiwillige in einem Fan-Forum, entsteht ein **Selection Bias** (Auswahlverzerrung) — selbst 100.000 verzerrte Antworten sind schlechter als 1.000 sauber zufällig gezogene!',
              analogy: 'Beim Abschmecken einer Suppe reicht ein kleiner Löffel — aber nur, wenn du vorher gut umgerührt hast!',
              takeaway: 'Qualität (Zufallsauswahl) schlägt schiere Datenmenge.',
              check: {
                type: 'tf',
                statement: 'Eine Online-Abstimmung mit 50.000 freiwilligen Klicks ist automatisch repräsentativer als eine echte Zufallsstichprobe mit 1.000 Personen.',
                answer: false,
                why: 'Nein! Ohne Zufallsauswahl verzerrt der Selection Bias das Ergebnis massiv — mehr Teilnehmer vergrößern dort nur die verzerrte Menge.',
              },
            },
            {
              title: 'Standardfehler: Warum 4× mehr Daten den Fehler halbieren',
              text: 'Der Mittelwert jeder Stichprobe schwankt leicht um den wahren Wert. Diese Unsicherheit misst der **Standardfehler** ($SE = \\frac{\\sigma}{\\sqrt{n}}$, wobei $\\sigma$ die Standardabweichung der Daten und $n$ die Stichprobengröße ist). Weil die **Wurzel aus $n$** im Nenner steht, halbiert sich der Standardfehler nicht bei doppelter, sondern erst bei **vierfacher** Stichprobengröße ($\\sqrt{4} = 2$)!',
              pitfall: 'Ab einer gewissen Größe (z. B. 1.000–2.000 Befragte) wird jede weitere Präzisionssteigerung extrem teuer.',
              takeaway: 'Standardfehler $SE = \\sigma / \\sqrt{n}$ — vierfaches $n$ halbiert den Fehler.',
              check: {
                type: 'choice',
                q: 'Du möchtest den Standardfehler $SE = \\frac{\\sigma}{\\sqrt{n}}$ einer Studie halbieren. Wie musst du die Stichprobengröße $n$ verändern?',
                options: ['Verdoppeln (2×)', 'Vervierfachen (4×)', 'Verzehnfachen (10×)'],
                correct: 1,
                why: 'Da $\\sqrt{4} = 2$ im Nenner steht, halbiert erst das vierfache $n$ den Standardfehler.',
              },
            },
            {
              title: '95-%-Konfidenzintervall & Fehlerbalken richtig lesen',
              text: 'Um den Schätzwert herum legt man das **95-%-Konfidenzintervall** (Vertrauensbereich): grob **Schätzwert ± 2 · Standardfehler** (exakt $\\pm 1{,}96 \\cdot SE$). Es bedeutet: Wiederholt man das Stichprobenverfahren sehr oft, überdeckt das berechnete Intervall in etwa 95 % der Fälle den unbekannten wahren Wert. Wichtig: Es beschreibt die Genauigkeit des *Mittelwerts*, nicht die Streuung aller einzelnen Personen!',
              analogy: 'Wie beim Ringewerfen auf einen festen Pfosten: 95 von 100 Würfen (Intervallen) landen rund um den Pfosten (den wahren Wert).',
              pitfall: 'Ein schmales Konfidenzintervall heißt nicht, dass 95 % der Einzelpersonen dort liegen — sondern nur, dass der *Durchschnitt* genau geschätzt ist.',
              takeaway: '95-%-KI ≈ `Schätzwert ± 2 · SE`; je größer $n$, desto schmaler der Fehlerbalken.',
              check: {
                type: 'choice',
                q: 'Was passiert mit der Breite eines 95-%-Konfidenzintervalls, wenn die Stichprobengröße $n$ stark wächst?',
                options: [
                  'Es wird schmaler, weil die Schätzung genauer wird',
                  'Es wird breiter, weil mehr Personen mehr Platz brauchen',
                  'Es bleibt immer exakt gleich breit',
                ],
                correct: 0,
                why: 'Mit größerem $n$ sinkt der Standardfehler $SE = \\sigma / \\sqrt{n}$, also schrumpft das Konfidenzintervall.',
              },
            },
          ],
          figures: [
            {
              caption: '95-%-Konfidenzintervall einer Wahlumfrage: Schätzwert 42 % mit Fehlerbalken ±3 Prozentpunkte.',
              diagram: {
                type: 'numberline',
                title: '95-%-Konfidenzintervall (Umfrage 42 % ± 3 %)',
                min: 34,
                max: 50,
                unit: '%',
                marks: [
                  { value: 39, label: 'Untergrenze 39 %' },
                  { value: 42, label: 'Schätzwert 42 %' },
                  { value: 45, label: 'Obergrenze 45 %' },
                ],
                ranges: [{ from: 39, to: 45, label: '95-%-Vertrauensbereich' }],
              },
            },
          ],
          example: {
            problem: 'Bei $n = 100$ Reaktionsmessungen erhältst du einen Schnitt von `50 ms` bei $\\sigma = 10\\text{ ms}$. Berechne Standardfehler und grobes 95-%-Konfidenzintervall.',
            steps: [
              'Standardfehler: $SE = \\sigma / \\sqrt{n} = 10 / \\sqrt{100} = 10 / 10 = 1\\text{ ms}$.',
              'Halbe Breite (grob `2 · SE`): `2 · 1 ms = 2 ms`.',
              'Intervall: `[50 − 2 ; 50 + 2] = [48 ms ; 52 ms]`.',
            ],
            answer: '`SE = 1 ms`, 95-%-Konfidenzintervall ≈ **`[48 ms ; 52 ms]`**.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Standardfehler-Labor: Wirkung der Stichprobengröße',
              expr: 's / sqrt(n)',
              vars: [
                { name: 's', label: 'Streuung σ', min: 2, max: 40, step: 2, value: 20, unit: '' },
                { name: 'n', label: 'Stichprobe n', min: 4, max: 400, step: 4, value: 100, unit: 'Pers.' },
              ],
              plot: 'n',
              result: { label: 'Standardfehler SE', unit: '' },
              ask: 'Beobachte in der Kurve, wie der Fehler erst rasch fällt und danach bei großen n immer flacher wird.',
            },
          ],
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              problem: 'Gegeben sind $\\sigma = 20$ und Stichprobengröße $n = 100$. Wie groß ist der Standardfehler $SE = \\frac{\\sigma}{\\sqrt{n}}$?',
              answer: { type: 'number', value: '2', tolerance: 0.01 },
              hints: ['$\\sqrt{100} = 10$, danach `20 / 10`.'],
              steps: ['`20 / 10 = 2`'],
            },
            {
              type: 'calc',
              problem: 'Dein gemessener Mittelwert beträgt `60`, der Standardfehler ist `SE = 1,5`. Wie lautet die Obergrenze des groben 95-%-Konfidenzintervalls (`Mittelwert + 2 · SE`)?',
              answer: { type: 'number', value: '63', tolerance: 0.05 },
              hints: ['Rechne `60 + 2 · 1,5`.'],
              steps: ['`60 + 3 = 63`'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Stichproben und Konfidenzintervallen sind richtig?',
              options: [
                'Eine kleine Zufallsstichprobe ist oft zuverlässiger als eine riesige, aber verzerrte Online-Umfrage',
                'Je größer die Stichprobe n, desto kleiner wird der Standardfehler',
                'Das 95-%-Konfidenzintervall wird durch größere Streuung σ breiter',
                'Ein 95-%-Konfidenzintervall für den Mittelwert enthält immer 95 % aller Einzelpersonen',
              ],
              correct: [0, 1, 2],
              hints: ['Das Konfidenzintervall misst die Präzision des *Mittelwerts*, nicht die Spanne aller Individuen.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Denkfehler bei dieser Studienplanung.',
              steps: [
                'Unsere Umfrage mit n = 250 Personen hat einen Standardfehler von 4 %.',
                'Für den finalen Bericht wollen wir den Fehler genau halbieren (auf 2 %).',
                'Deshalb verdoppeln wir einfach die Teilnehmerzahl auf n = 500 Personen.',
              ],
              errorIndex: 2,
              fixes: [
                'Wegen $\\sqrt{n}$ im Nenner halbiert erst die **vierfache** Stichprobe (`n = 1.000`) den Standardfehler!',
                'Man müsste die Stichprobe halbieren (`n = 125`).',
                'Die Stichprobengröße hat keinen Einfluss auf den Standardfehler.',
              ],
              correctFix: 0,
              hints: ['Prüfe $\\sqrt{2}$ vs. $\\sqrt{4}$ im Nenner von $SE = \\sigma / \\sqrt{n}$!'],
            },
            {
              type: 'estimate',
              prompt: 'Mit welchem Faktor musst du die Stichprobengröße $n$ multiplizieren, um den Standardfehler genau zu **dritteln**?',
              min: 1,
              max: 16,
              step: 1,
              unit: '×',
              answer: 9,
              tolerance: 0,
              hints: ['Welche Zahl hat die Quadratwurzel `3`?'],
              explain: 'Da $\\sqrt{9} = 3$, braucht man die 9-fache Stichprobengröße, um den Fehler zu dritteln.',
            },
          ],
        }),
      },
      {
        id: 'ss-l6',
        title: 'Hypothesentests, p-Wert & Fehler 1./2. Art',
        goal: 'Nullhypothese, Signifikanzniveau α, p-Wert und die beiden Entscheidungsfehler souverän anwenden.',
        set: makeSet('ss-l6-set', now, {
          kind: 'math',
          topic: 'Hypothesentests & p-Wert',
          intro: 'Wann ist ein Ergebnis wirklich ein echter Effekt — und wann nur glücklicher Zufall? Hypothesentests liefern klare Spielregeln.',
          style: 'classic',
          hook: {
            title: 'Erst einschätzen: Zufall oder gezinkte Münze?',
            text: 'Du wirfst eine Münze **10×** und bekommst **8× Kopf**. Bei einer völlig fairen Münze passiert ein mindestens so extremes Ergebnis (8, 9 oder 10× Kopf bzw. Zahl) immerhin noch in gut **11 %** aller Versuche. Reicht das bei einer strengen 5-%-Grenze aus, um Betrug zu beweisen?',
            analogy: 'Wie vor Gericht: Ein leiser Verdacht reicht nicht für eine Verurteilung — die Beweislast liegt gegen die Unschuldsvermutung.',
            check: {
              type: 'choice',
              q: 'Was ist bei 11 % Zufallswahrscheinlichkeit und einer strengen 5-%-Grenze die korrekte Entscheidung?',
              options: [
                'Kein ausreichender Beweis gegen eine faire Münze — wir verwerfen die Fairness noch nicht',
                'Die Münze ist zu 100 % gezinkt',
                'Die Münze ist garantiert zu 89 % fair',
              ],
              correct: 0,
              why: '`11 % > 5 %`: Ein solches Ergebnis tritt allein durch Zufall noch zu oft auf, um Betrug sicher zu belegen.',
            },
          },
          bites: [
            {
              title: 'Nullhypothese (H0) & Gegenhypothese (H1)',
              text: 'Jeder statistische Test startet mit zwei gegensätzlichen Aussagen: Die **Nullhypothese** ($H_0$) behauptet „kein Unterschied / kein Effekt / Münze ist fair“ (wie die Unschuldsvermutung vor Gericht). Die **Alternativhypothese** ($H_1$) ist deine Forschungsbehauptung („das Medikament wirkt / die Münze ist gezinkt“). Daten werden immer daraufhin geprüft, ob sie stark genug *gegen* $H_0$ sprechen.',
              analogy: 'Vor Gericht gilt $H_0$ („unschuldig“), bis stichhaltige Beweise sie jenseits vernünftiger Zweifel widerlegen.',
              takeaway: 'Ein Test prüft immer, ob die Daten unter der Annahme von $H_0$ zu unwahrscheinlich sind.',
              check: {
                type: 'choice',
                q: 'Du willst testen, ob ein neues Lernverfahren bessere Klausurnoten bringt. Was ist die **Nullhypothese** ($H_0$)?',
                options: [
                  'Das neue Verfahren bringt keinen Unterschied gegenüber dem alten',
                  'Das neue Verfahren ist doppelt so gut',
                  'Alle Studierenden bestehen garantiert',
                ],
                correct: 0,
                why: '$H_0$ formuliert stets den Ausgangszustand „kein Effekt / kein Unterschied“.',
              },
            },
            {
              title: 'Der p-Wert & das Signifikanzniveau α (Alpha)',
              text: 'Der **p-Wert** beantwortet exakt eine Frage: *Wie wahrscheinlich wäre ein mindestens so extremes Messergebnis rein durch Zufall, **wenn $H_0$ wahr wäre**?* Vor dem Versuch legst du eine strenge Grenze fest — das **Signifikanzniveau** $\\alpha$ (griechisch „Alpha“, häufig $\\alpha = 0{,}05 = 5\\,\\%$). Gilt **$p < \\alpha$**, nennt man das Ergebnis *statistisch signifikant* und verwirft $H_0$.',
              pitfall: 'Der häufigste Fehler weltweit: $p = 0{,}03$ bedeutet **NICHT**, dass $H_0$ nur zu 3 % wahr ist — sondern nur, dass die *Daten* unter $H_0$ selten (3 %) wären!',
              takeaway: 'Faustregel: Ist $p < \\alpha$, verwerfen wir $H_0$; ist $p \\ge \\alpha$, reicht die Beweislage nicht aus.',
              check: {
                type: 'tf',
                statement: 'Bei einem festgelegten Signifikanzniveau von α = 0,05 führt ein p-Wert von p = 0,02 zum Verwerfen der Nullhypothese H0.',
                answer: true,
                why: 'Genau! Da `0,02 < 0,05`, ist das Ergebnis unter $H_0$ zu unwahrscheinlich und gilt als signifikant.',
              },
            },
            {
              title: 'Fehler 1. Art (α) & Fehler 2. Art (β) unterscheiden',
              text: 'Weil Stichproben Zufall enthalten, sind zwei Fehlentscheidungen möglich: Beim **Fehler 1. Art** (Fehlalarm / Falsch-Positiv) verwirft man eine eigentlich *wahre* Nullhypothese $H_0$ — dieses Risiko begrenzt man direkt durch $\\alpha$ (Alpha). Beim **Fehler 2. Art** (verpasster Effekt / Falsch-Negativ) übersieht man einen echten Effekt und behält ein falsches $H_0$ bei — dieses Risiko heißt $\\beta$ (Beta).',
              analogy: 'Wie ein Feuermelder: Fehler 1. Art = Fehlalarm beim Toasten (kein Feuer); Fehler 2. Art = Melder bleibt stumm trotz echtem Brand!',
              takeaway: 'Fehler 1. Art (α) = falscher Alarm; Fehler 2. Art (β) = echten Effekt verschlafen.',
              check: {
                type: 'choice',
                q: 'Ein wirksames neues Medikament fällt in einer zu kleinen Studie durch, sodass man fälschlich glaubt, es wirke nicht. Welcher Fehler liegt vor?',
                options: [
                  'Fehler 1. Art (Fehlalarm / α)',
                  'Fehler 2. Art (echten Effekt übersehen / β)',
                  'Gar kein statistischer Fehler',
                ],
                correct: 1,
                why: 'Es gab einen echten Effekt ($H_0$ war falsch), aber der Test hat ihn übersehen → **Fehler 2. Art** ($\\beta$).',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 2×2-Entscheidungstabelle beim Hypothesentest: Zwei Treffer und zwei mögliche Fehlertypen.',
              diagram: {
                type: 'matrix',
                title: 'Entscheidungsmatrix im Hypothesentest',
                x: 'Realität: H0 wahr  ↔  H0 falsch',
                y: 'Test: H0 behalten  ↕  H0 verwerfen',
                cells: [
                  'Richtig (kein Fehlalarm)',
                  'Fehler 2. Art (β: übersehen)',
                  'Fehler 1. Art (α: Fehlalarm)',
                  'Richtig (Power 1 − β)',
                ],
              },
            },
          ],
          example: {
            problem: 'Ein A/B-Test einer App prüft bei Signifikanzniveau $\\alpha = 0{,}05$, ob ein neuer Button mehr Klicks bringt. Auswertung ergibt $p = 0{,}018$. Wie lautet das Urteil?',
            steps: [
              'Nullhypothese $H_0$: Neuer und alter Button haben dieselbe Klickrate.',
              'Vergleich: $p = 0{,}018 < \\alpha = 0{,}05$.',
              'Entscheidung: $H_0$ wird auf dem 5-%-Niveau verworfen — der Unterschied ist statistisch signifikant.',
            ],
            answer: 'Signifikanter Unterschied ($p < \\alpha$); gleichzeitig prüft man in der Praxis, ob der Zuwachs auch *wirtschaftlich* groß genug ist.',
          },
          labs: [{ type: 'coin', p: 0.5, ask: 'Wirf im Münzlabor mehrfach Serien von 10 Würfen und beobachte, wie oft eine faire Münze 8 oder mehr gleiche Seiten liefert!' }],
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne die Alltagsbeispiele dem **Fehler 1. Art** (Fehlalarm) oder **Fehler 2. Art** (übersehen) zu.',
              groups: ['Fehler 1. Art (α · Fehlalarm)', 'Fehler 2. Art (β · echten Effekt übersehen)'],
              items: [
                { text: 'Eine unschuldige Person wird vor Gericht verurteilt', group: 0 },
                { text: 'Ein Rauchmelder schlägt beim normalen Duschen Alarm', group: 0 },
                { text: 'Ein echtes Feuer wird vom defekten Melder nicht erkannt', group: 1 },
                { text: 'Eine wirklich hilfreiche Therapie wird als wirkungslos verworfen', group: 1 },
              ],
              hints: ['Wurde fälschlich Alarm geschlagen (1. Art) oder etwas Echtes übersehen (2. Art)?'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Entscheidungsregel beim Hypothesentest.',
              text: 'Ist der berechnete {{1}} kleiner als das vorab gewählte Signifikanzniveau {{2}}, wird die Nullhypothese verworfen.',
              gaps: [['p-Wert', 'p'], ['α', 'Alpha']],
              distractors: ['Median', 'β'],
              hints: ['Vergleiche den p-Wert mit dem griechischen Buchstaben Alpha.'],
            },
            {
              type: 'order',
              prompt: 'Bringe die 4 Schritte eines sauberen Hypothesentests in die richtige Reihenfolge.',
              items: [
                'Nullhypothese H0, Gegenhypothese H1 und Signifikanzniveau α festlegen',
                'Stichprobendaten sauber und ohne Verzerrung erheben',
                'Teststatistik und p-Wert berechnen',
                'p-Wert mit α vergleichen und Testentscheidung dokumentieren',
              ],
              hints: ['Das Signifikanzniveau α wird immer *vor* der Datenauswertung festgelegt!'],
            },
            {
              type: 'spotError',
              prompt: 'Entlarve das klassische Missverständnis rund um den p-Wert.',
              steps: [
                'Ein Forschungsteam testet eine Diät gegen H0 („kein Effekt“) mit α = 0,05.',
                'Die Auswertung liefert p = 0,03.',
                'Fazit im Bericht: „Die Wahrscheinlichkeit, dass die Diät wirkungslos ist, beträgt exakt 3 %.“',
              ],
              errorIndex: 2,
              fixes: [
                '`p = 0,03` bedeutet nur: *Falls* die Diät wirkungslos wäre ($H_0$), entstünden solch extreme Daten in 3 % der Versuche — es ist nicht die Wahrscheinlichkeit von $H_0$!',
                'Ein p-Wert von 0,03 ist größer als α = 0,05.',
                'Man muss den p-Wert zuerst mit 100 multiplizieren und durch n teilen.',
              ],
              correctFix: 0,
              hints: ['Der p-Wert sagt etwas über P(Daten | H0), nicht über P(H0 | Daten)!'],
            },
            makeLabelTask(
              'Beschrifte die 4 Schritte im Ablauf eines Hypothesentests.',
              hypTestFlowDiagram,
              [0, 1, 2, 3],
              ['Erst Hypothesen & α definieren, dann Daten sammeln, p-Wert berechnen und vergleichen.'],
              'Reihenfolge: H0, H1 & α festlegen → Stichprobe erheben → p-Wert berechnen → Mit α vergleichen.',
            ),
          ],
        }),
      },
      {
        id: 'ss-l7',
        title: 'Korrelation vs. Kausalität & Statistik-Fallen im Alltag',
        goal: 'Scheinkorrelationen, Survivorship Bias, Achsen-Tricks und Prozent-Fallen in Medien & Studien sofort durchschauen.',
        set: makeSet('ss-l7-set', now, {
          kind: 'math',
          topic: 'Korrelation, Kausalität & Statistik-Fallen',
          intro: '„Eisessen führt zu Badeunfällen!“ — Warum Zahlen selten lügen, aber Schlagzeilen sie ständig verdrehen.',
          style: 'discovery',
          hook: {
            title: 'Erst einschätzen: Warum steigen Eisverkauf & Badeunfälle gemeinsam?',
            text: 'Daten über 12 Monate zeigen einen extrem starken statistischen Gleichlauf zwischen **Eisverkäufen** und **Badeunfällen** (`r = +0,92`). Würde ein Eis-Verbot die Badeunfälle stoppen?',
            analogy: 'Auch die Zahl der Feuerwehrleute am Brandort korreliert stark mit dem Schaden — trotzdem verursachen Feuerwehrleute keine Brände!',
            check: {
              type: 'choice',
              q: 'Was erklärt den starken Gleichlauf zwischen Eisverkäufen und Badeunfällen?',
              options: [
                'Ein gemeinsamer dritter Faktor (Sommerhitze) treibt beides gleichzeitig hoch',
                'Speiseeis löst direkt Badeunfälle aus',
                'Ein Korrelationswert von +0,92 beweist immer Ursache und Wirkung',
              ],
              correct: 0,
              why: 'Sommerhitze ist ein klassischer **Störfaktor (Confounder)** — Eis und Badeunfälle haben eine *Scheinkorrelation*.',
            },
          },
          bites: [
            {
              title: 'Korrelation (r) misst Gleichlauf – nicht Ursache',
              text: 'Der **Korrelationskoeffizient** $r$ liegt immer zwischen `−1` und `+1`: Nahe `+1` steigen zwei Größen gemeinsam; nahe `−1` fällt die eine stark, wenn die andere steigt; nahe `0` gibt es keinen linearen Gleichlauf. Entscheidend ist aber: **Korrelation beweist keine Kausalität!** Oft steuert ein versteckter dritter Faktor — ein **Confounder** (Störfaktor wie Sommerhitze oder Alter) — beide Größen zugleich.',
              pitfall: 'Ein stark negatives $r = -0{,}85$ heißt NICHT „kein Zusammenhang“, sondern ein sehr starker *gegenläufiger* Zusammenhang!',
              takeaway: 'Bei jedem Gleichlauf sofort fragen: Welcher verborgene dritte Faktor könnte beides antreiben?',
              check: {
                type: 'choice',
                q: 'Zwischen Heizkosten und Außentemperatur misst man einen Korrelationskoeffizienten von `r = −0,88`. Was bedeutet das?',
                options: [
                  'Es besteht fast gar kein Zusammenhang',
                  'Es besteht ein starker gegenläufiger Zusammenhang (kälter → höhere Heizkosten)',
                  'Die Messung muss fehlerhaft sein, weil r nicht negativ sein darf',
                ],
                correct: 1,
                why: 'Werte nahe `−1` zeigen einen starken negativen (gegenläufigen) linearen Zusammenhang.',
              },
            },
            {
              title: 'Survivorship Bias & abgeschnittene Diagramm-Achsen',
              text: 'Zwei der häufigsten Denk- und Grafik-Tricks im Alltag: Beim **Survivorship Bias** (Überlebensirrtum) schaut man nur auf sichtbare „Überlebende“ (z. B. erfolgreiche Studienabbrecher oder alte haltbare Häuser) und übersieht die Tausenden Gescheiterten, über die niemand berichtet. Bei **abgeschnittenen y-Achsen** startet ein Balkendiagramm z. B. erst bei `95 %` statt bei `0 %`, sodass ein winziger Unterschied von `2 %` optisch riesig aussieht.',
              analogy: 'Im 2. Weltkrieg wollte man Flugzeuge dort panzern, wo die zurückgekehrten Maschinen die meisten Einschusslöcher hatten — der Statistiker Abraham Wald erkannte: Gepanzert werden müssen die Stellen *ohne* Löcher, denn Flugzeuge mit Treffern dort kehrten gar nicht erst zurück!',
              takeaway: 'Immer fragen: Welche Fälle fehlen im Bild — und startet die Balken-Achse wirklich bei Null?',
              check: {
                type: 'tf',
                statement: 'Wer nur erfolgreiche Börsen-Fonds der letzten 10 Jahre analysiert und inzwischen geschlossene Verlust-Fonds ignoriert, tappt in den Survivorship Bias.',
                answer: true,
                why: 'Exakt! Die gescheiterten Fonds sind unsichtbar geworden und lassen den Schnitt künstlich glänzen.',
              },
            },
            {
              title: 'Relative vs. absolute Risiken & Simpson-Paradoxon',
              text: '„Risiko steigt um +100 %!“ klingt dramatisch — doch steigt ein seltenes Risiko von `0,01 %` auf `0,02 %`, wächst es **relativ** um `+100 %`, **absolut** aber nur um winzige `+0,01 Prozentpunkte` (1 Fall mehr pro 10.000 Personen)! Ähnlich verblüffend ist das **Simpson-Paradoxon**: Ein Trend kann in jeder einzelnen Untergruppe positiv sein, sich aber im Gesamtdurchschnitt umkehren, wenn die Gruppen sehr unterschiedlich groß sind.',
              pitfall: 'Verlasse dich nie allein auf relative Prozent-Schlagzeilen („+50 % Risiko!“) — verlange immer die **absoluten Grundzahlen**!',
              takeaway: 'Absolute Zahlen entzaubern reißerische Prozent-Schlagzeilen in Sekunden.',
              check: {
                type: 'choice',
                q: 'Die Fehlerquote einer Maschine steigt von `1 %` auf `2 %`. Wie hoch ist der Anstieg **absolut** vs. **relativ**?',
                options: [
                  'Absolut +1 Prozentpunkt, relativ +100 %',
                  'Absolut +100 %, relativ +1 Prozentpunkt',
                  'Beide Werte sind genau +2 %',
                ],
                correct: 0,
                why: 'Differenz `2 % − 1 % = +1 Prozentpunkt` (absolut); eine Verdopplung von 1 auf 2 entspricht `+100 %` (relativ).',
              },
            },
          ],
          figures: [
            {
              caption: 'Ein gemeinsamer Störfaktor (Confounder) erzeugt eine Scheinkorrelation zwischen zwei unabhängigen Größen.',
              diagram: {
                type: 'model',
                title: 'Confounder erzeugt Scheinkorrelation',
                nodes: ['Sommerhitze (Confounder)', 'Eisverkauf', 'Badeunfälle'],
                links: [
                  { from: 'Sommerhitze (Confounder)', to: 'Eisverkauf', label: 'treibt an' },
                  { from: 'Sommerhitze (Confounder)', to: 'Badeunfälle', label: 'treibt an' },
                  { from: 'Eisverkauf', to: 'Badeunfälle', label: 'Scheinkorrelation', dashed: true, both: true },
                ],
                highlight: 'Sommerhitze (Confounder)',
              },
            },
          ],
          example: {
            problem: 'Eine Schlagzeile warnt: „+50 % mehr Beschwerden im letzten Monat!“ Die Rohdaten zeigen einen Anstieg von `0,2 %` auf `0,3 %` aller Bestellungen.',
            steps: [
              'Absoluter Anstieg: `0,3 % − 0,2 % = +0,1 Prozentpunkte` (1 Fall mehr je 1.000 Bestellungen).',
              'Relativer Anstieg: `(0,3 − 0,2) / 0,2 · 100 % = +50 %`.',
              'Einordnung: Rechnerisch stimmen beide Zahlen — erst die absolute Zahl zeigt, wie klein der Effekt wirklich ist.',
            ],
            answer: 'Relativ `+50 %`, aber absolut nur **`+0,1 Prozentpunkte`**.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Schlagzeilen-Check: Relativer Anstieg (%)',
              expr: '((b - a) / a) * 100',
              vars: [
                { name: 'a', label: 'Ausgangsrisiko (%)', min: 0.1, max: 20, step: 0.1, value: 0.2, unit: '%' },
                { name: 'b', label: 'Neues Risiko (%)', min: 0.1, max: 25, step: 0.1, value: 0.3, unit: '%' },
              ],
              result: { label: 'Relativer Anstieg', unit: '%' },
              ask: 'Teste winzige Ausgangsrisiken (z. B. a = 0,1 % → b = 0,2 %) und sieh, wie leicht „+100 %“ entstehen!',
            },
          ],
          tasks: [
            {
              type: 'scenario',
              prompt: 'Du bist Daten-Detektivin in einem Meeting: Ein Marketing-Team präsentiert beeindruckende Zahlen. Prüfe sie in zwei Schritten kritisch!',
              start: 'pitch',
              nodes: [
                {
                  id: 'pitch',
                  text: 'Auf der Folie ragt der Balken der neuen App (97,2 % Zufriedenheit) dreimal so hoch auf wie der alte Wert (96,4 %). Die y-Achse beginnt erst bei 96,0 %.',
                  choices: [
                    { text: 'Ich weise auf die abgeschnittene y-Achse hin: Der echte Abstand beträgt nur 0,8 Prozentpunkte.', next: 'step2_good', score: 2, feedback: 'Adlerauge! Abgeschnittene Balkenachsen übertreiben winzige Unterschiede optisch extrem.' },
                    { text: 'Ich klatsche begeistert, weil sich die Zufriedenheit laut Balken verdreifacht hat.', next: 'step2_bad', score: 0, feedback: 'Reingefallen: 97,2 % ist nicht das Dreifache von 96,4 %!' },
                  ],
                },
                {
                  id: 'step2_good',
                  text: 'Nächste Folie: „Kunden mit unserer App-Push-Funktion kaufen doppelt so oft — also macht die Push-Funktion jeden Kunden zum Stammkunden!“ Was fragst du?',
                  choices: [
                    { text: '„Aktivieren vielleicht einfach bestehende Fans die Push-Nachrichten häufiger (Confounder / Auswahlverzerrung)?“', next: 'end_top', score: 2, feedback: 'Volltreffer! Korrelation zeigt noch keine Ursache — hier braucht es ein randomisiertes A/B-Experiment.' },
                    { text: '„Perfekt, dann schicken wir sofort allen Nutzern 10 Push-Nachrichten am Tag!“', next: 'end_mid', score: 0, feedback: 'Riskant: Ohne Kausalitätsnachweis verärgert man damit womöglich Gelegenheitsnutzer.' },
                  ],
                },
                {
                  id: 'step2_bad',
                  text: 'Das Team behauptet weiter: „Kunden mit Push-Benachrichtigungen kaufen doppelt so oft — Push erzeugt direkt doppelten Umsatz!“ Wie reagierst du?',
                  choices: [
                    { text: 'Ich bremse und schlage erst einen zufälligen A/B-Test vor, um echte Kausalität zu prüfen.', next: 'end_mid', score: 2, feedback: 'Stark gerettet! Nur zufällige Zuteilung trennt Ursache von bloßer Korrelation.' },
                    { text: 'Ich stimme sofort zu und veranlasse einen weltweiten Rollout ohne Test.', next: 'end_low', score: 0, feedback: 'Zweimal hintereinander von Statistik-Fallen täuschen lassen.' },
                  ],
                },
                { id: 'end_top', text: 'Exzellente Datenkompetenz! Du erkennst sowohl visuelle Achsen-Tricks als auch Scheinkorrelationen sofort.', choices: [] },
                { id: 'end_mid', text: 'Guter Ansatz — mit dem Check auf Nullpunkt-Achsen und Confounder sitzt die Statistik-Kritik sicher.', choices: [] },
                { id: 'end_low', text: 'Tipp: Bei jeder Grafik erst auf die Achsen-Skala schauen und bei jedem „führt zu“ nach einem dritten Faktor fragen.', choices: [] },
              ],
              hints: ['Achte auf die y-Achse und trenne Gleichlauf (Korrelation) von Ursache (Kausalität).'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Schlagzeile der passenden Statistik-Falle zu.',
              groups: ['Scheinkorrelation / Confounder', 'Survivorship Bias', 'Relatives vs. absolutes Risiko'],
              items: [
                { text: '„Städte mit mehr Störchen haben höhere Geburtenraten“', group: 0 },
                { text: '„Alle erfolgreichen Gründer in diesem Buch haben ihr Studium abgebrochen“', group: 1 },
                { text: '„Verdopplung des Risikos (+100 %)“ — bei einem Anstieg von 0,01 % auf 0,02 %', group: 2 },
                { text: '„Alte Autos wurden viel solider gebaut — man sieht sie heute noch fahren!“', group: 1 },
              ],
              hints: ['Dritter Faktor = Confounder; unsichtbare Gescheiterte = Survivorship Bias; Prozente ohne Grundzahl = Risiko-Falle.'],
            },
            {
              type: 'calc',
              problem: 'Eine seltene Nebenwirkung steigt von `0,4 %` auf `0,6 %`. Wie groß ist der **relative** Anstieg in Prozent (`(0,6 − 0,4) / 0,4 · 100`)?',
              answer: { type: 'number', value: '50', tolerance: 0.1 },
              hints: ['Differenz `0,2` geteilt durch den Ausgangswert `0,4`, dann mal 100.'],
              steps: ['`(0,6 − 0,4) / 0,4 · 100 = 0,2 / 0,4 · 100 = 50 %`'],
            },
            {
              type: 'spotError',
              prompt: 'Welcher Denkfehler steckt in dieser Interpretation eines Korrelationswerts?',
              steps: [
                'Wir messen zwischen täglicher Lernzeit und der Anzahl gemachter Fehler r = −0,85.',
                'Der Wert liegt sehr nahe bei −1.',
                'Weil r negativ ist, gibt es praktisch gar keinen Zusammenhang zwischen Lernzeit und Fehlern.',
              ],
              errorIndex: 2,
              fixes: [
                'Ein Wert nahe `−1` steht für einen **sehr starken gegenläufigen** Zusammenhang (mehr Lernzeit → deutlich weniger Fehler); „kein Zusammenhang“ wäre `r ≈ 0`!',
                'Ein Korrelationskoeffizient darf höchstens `−0,5` sein.',
                'Negatives `r` bedeutet, man muss die Daten quadrieren.',
              ],
              correctFix: 0,
              hints: ['Welcher Wert von r bedeutet „kein linearer Zusammenhang“?'],
            },
            {
              type: 'multi',
              prompt: 'Woran erkennst du seriöse statt irreführende Statistik-Berichte?',
              options: [
                'Es werden sowohl relative als auch absolute Zahlen bzw. Grundraten genannt',
                'Balkendiagramme starten sauber bei der Nulllinie',
                'Stichprobengröße, Auswahlverfahren und Unsicherheit (Fehlerbalken) sind transparent angegeben',
                'Jede hohe Korrelation wird sofort als bewiesene Ursache-Wirkungs-Beziehung verkauft',
              ],
              correct: [0, 1, 2],
              hints: ['Korrelation allein beweist niemals Kausalität.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('ss-st3-test', now, {
      kind: 'math',
      topic: 'Stufentest: Schließende Statistik & Trugschlüsse',
      intro: 'Prüfe Standardfehler, Konfidenzintervalle, Hypothesentests, p-Wert und Statistik-Fallen.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Eine Stichprobe von $n = 36$ Messungen hat eine Standardabweichung von $\\sigma = 12$. Berechne den Standardfehler $SE = \\frac{\\sigma}{\\sqrt{n}}$.',
          answer: { type: 'number', value: '2', tolerance: 0.01 },
          hints: ['$\\sqrt{36} = 6$, dann `12 / 6`.'],
          steps: ['`12 / 6 = 2`'],
        },
        {
          type: 'classify',
          prompt: 'Ordne die Aussagen richtig ein: Fehler 1. Art oder Fehler 2. Art?',
          groups: ['Fehler 1. Art (α · Fehlalarm)', 'Fehler 2. Art (β · Effekt übersehen)'],
          items: [
            { text: 'Eine eigentlich wahre Nullhypothese H0 wird fälschlich verworfen', group: 0 },
            { text: 'Ein tatsächlich vorhandener Effekt wird im Test nicht erkannt', group: 1 },
            { text: 'Das Risiko wird vorab direkt über das Signifikanzniveau α begrenzt', group: 0 },
          ],
          hints: ['1. Art = Falsch-Positiv (α), 2. Art = Falsch-Negativ (β).'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige die Grundregeln der schließenden Statistik.',
          text: 'Um den Standardfehler zu halbieren, muss die Stichprobengröße {{1}} werden; im Hypothesentest verwirft man H0, sobald der {{2}} kleiner als α ist.',
          gaps: [['vervierfacht', '4x', 'vierfach'], ['p-Wert', 'p']],
          distractors: ['verdoppelt', 'Median'],
          hints: ['Denke an √4 = 2 und die Entscheidungsregel p < α.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehlschluss in dieser Alltags-Statistik.',
          steps: [
            'In Monaten mit vielen Sonnenbränden werden besonders viele Klimaanlagen verkauft.',
            'Beide Zahlenreihen haben einen Korrelationskoeffizienten von r = +0,91.',
            'Also verursachen Klimaanlagen nachweislich Sonnenbrand.',
          ],
          errorIndex: 2,
          fixes: [
            'Hier wirkt **Sommerhitze / starke Sonne** als gemeinsamer Confounder (Störfaktor) auf beides — Korrelation beweist keine Kausalität!',
            'Ein Wert von `r = +0,91` bedeutet gar keinen Gleichlauf.',
            'Klimaanlagen gibt es nur im Winter.',
          ],
          correctFix: 0,
          hints: ['Welcher gemeinsame dritte Faktor treibt sowohl Sonnenbrand als auch Klimaanlagen-Käufe an?'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zur schließenden Statistik treffen zu?',
          options: [
            'Der p-Wert gibt an, wie wahrscheinlich so extreme Daten unter der Annahme von H0 wären',
            'Bei abgeschnittener y-Achse wirken kleine Unterschiede in Balkendiagrammen künstlich riesig',
            'Der Survivorship Bias entsteht, wenn gescheiterte Fälle in den Daten fehlen',
            'Eine größere Stichprobe macht das 95-%-Konfidenzintervall immer breiter',
          ],
          correct: [0, 1, 2],
          hints: ['Mehr Daten machen die Schätzung präziser — das Intervall wird schmaler, nicht breiter.'],
        },
      ],
    }),
    challenge: {
      id: 'ch-math-binom',
      tool: 'math',
      title: 'Praxis-Mission: Binomialverteilung & 2σ-Intervall berechnen',
      goal: 'Bestimme für n = 20, p = 0,4 den Erwartungswert μ = n·p, Standardabweichung σ und die 2σ-Obergrenze (≈ 95-%-Grenze).',
      instructions: 'Deine Eingaben werden direkt mathematisch gegen n=20, p=0,4 geprüft.',
      linkTab: 'calc',
    },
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
      approach: 'In 3 aufeinander aufbauenden Stufen (9 Lektionen) meisterst du Laplace, Bayes, Lage- & Streumaße, Binomial- und Normalverteilung, z-Werte, Konfidenzintervalle, Hypothesentests sowie Korrelation vs. Kausalität – visuell unterstützt durch interaktive Würfel-, Baum-, Bayes-, Binomial-, Normalverteilungs- und Formel-Labore.',
      duration: 'ca. 2–3 Stunden',
    },
    stages: [s1, s2, s3],
    createdAt: now,
    updatedAt: now,
  };
}
