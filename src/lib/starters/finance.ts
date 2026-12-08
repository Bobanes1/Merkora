import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeSet } from './common';

export function buildFinanceSkill(now: number): Skill {
  const s1: Stage = {
    id: 'sf-st1',
    name: 'Stufe 1: Aktien, ETFs & Preisbildung',
    goal: 'Unternehmensanteile, Indexfonds, laufende Kosten und den Spread im Orderbuch verstehen.',
    sheet: `# Börse Stufe 1 – Spickzettel

- **Aktie:** Anteil an *einem* Unternehmen (höheres Einzelrisiko)
- **ETF (Exchange Traded Fund):** Börsengehandelter Indexfonds, der hunderte Aktien in einem Index (z. B. MSCI World) bündelt → starke Risikostreuung
- **TER (Total Expense Ratio):** Jährliche Verwaltungsgebühr in % (gute Index-ETFs liegen oft bei 0,07–0,22 % pro Jahr)
- **Bid / Ask:** \`Bid\` = höchstes Kaufgebot; \`Ask\` = günstigstes Verkaufsangebot
- **Spread:** Abstand zwischen Ask und Bid — bei liquiden ETFs & Standardwerten winzig`,
    lessons: [
      {
        id: 'sf-l1',
        title: 'Aktien vs. ETFs einfach erklärt',
        goal: 'Einzelwerte, Indexfonds und ETF-Kosten (TER) sicher beurteilen.',
        set: makeSet('sf-l1-set', now, {
          kind: 'general',
          topic: 'Aktien & ETFs',
          intro: 'Warum stecken viele Einsteiger den Großteil in einen Welt-ETF statt alles in nur eine Firma?',
          style: 'classic',
          hook: {
            title: 'Erst einschätzen: Ein Boot oder eine Flotte?',
            text: 'Stell dir vor, ein bekannter Konzern meldet überraschend Insolvenz an (-95 %). Wo trifft dich derselbe Verlust von 1 Firma deutlich weniger hart?',
            check: {
              type: 'choice',
              q: 'Was schützt dein Erspartes besser vor einem einzelnen Firmen-Crash?',
              options: ['Alles in die beliebteste Top-Aktie', 'Ein breit gestreuter Welt-ETF über ~1.400 Firmen'],
              correct: 1,
              why: 'Bei 1.400 Firmen macht eine einzelne Pleite weniger als 0,1 % des Depots aus.',
            },
          },
          bites: [
            {
              title: 'Einzelnes Boot oder ganze Flotte?',
              text: 'Eine **Einzelaktie** kann sich verdreifachen – aber bei einer Krise auch stark abstürzen. Ein **ETF** (*Exchange Traded Fund*, also ein börsengehandelter Indexfonds, z. B. auf den Welt-Index MSCI World) verteilt dein Geld automatisch auf über 1.400 Konzerne aus vielen Branchen und Ländern.',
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
            {
              title: 'Laufende Kosten (TER) & Ertragsverwendung',
              text: 'Die jährliche **TER** (Total Expense Ratio, z. B. `0,20 %`) wird stillschweigend täglich vom Fondswert abgezogen. **Thesaurierende** ETFs legen Dividenden direkt wieder an (Zinseszins); **ausschüttende** überweisen sie regelmäßig aufs Konto.',
              pitfall: '1,5 % Gebühr pro Jahr klingt klein, frisst über 25 Jahre aber zehntausende Euro Rendite weg.',
              takeaway: 'Auf niedrige TER (< 0,3 %) und breite Streuung achten.',
              check: {
                type: 'tf',
                statement: 'Ein thesaurierender ETF legt ausgeschüttete Unternehmensgewinne automatisch wieder neu in den Fonds an.',
                answer: true,
                why: 'Stimmt! Genau dadurch wirkt der Zinseszins ohne weiteres Zutun.',
              },
            },
          ],
          figures: [
            {
              caption: 'Chancen, Risiko und Zeitaufwand im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Einzelaktie vs. Welt-ETF',
                columns: [
                  { title: 'Einzelaktie', items: ['Hohes Einzelrisiko', 'Bilanz & News selbst verfolgen', 'Kann den Markt stark schlagen'] },
                  { title: 'Welt-ETF', items: ['Breite Streuung über Länder', 'Wenig Zeitaufwand', 'Niedrige Gebühren (ca. 0,2 % TER)'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Du vergleichst auf 10.000 CHF Anlage einen Index-ETF (`0,2 %` TER) mit einem teuren Fonds (`1,7 %` TER). Wie groß ist die Kosten-Ersparnis allein im ersten Jahr?',
            steps: [
              'Kosten ETF: `10.000 · 0,002 = 20 CHF`',
              'Kosten aktiver Fonds: `10.000 · 0,017 = 170 CHF`',
              'Differenz: `170 − 20 = 150 CHF` pro Jahr',
            ],
            answer: '`150 CHF` Ersparnis bereits im ersten Jahr — mit wachsendem Depot noch viel mehr.',
          },
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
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
            {
              type: 'calc',
              problem: 'Du hältst `20.000 CHF` in einem ETF mit einer TER von `0,20 %` (`0,002`). Wie hoch sind die jährlichen Produktkosten in CHF?',
              answer: { type: 'number', value: '40', tolerance: 0.1 },
              hints: ['Multipliziere `20000 * 0.002`.'],
              steps: ['`20.000 · 0,002 = 40 CHF`'],
            },
            {
              type: 'multi',
              prompt: 'Welche Vorteile bietet ein breit gestreuter Welt-ETF fürs Langfrist-Depot?',
              options: [
                'Schutz vor dem Totalverlust einer einzelnen Pleite-Firma',
                'Meist sehr niedrige laufende Gebühren (TER)',
                'Garantierte tägliche positive Kurse ohne je einen Rückgang',
                'Einfache Nachbildung eines globalen Aktienkorbs',
              ],
              correct: [0, 1, 3],
              hints: ['Aktien-ETFs schwanken im Kurs mit der Weltwirtschaft – Verlust-Ausschluss gibt es nicht.'],
            },
            {
              type: 'spotError',
              prompt: 'Welcher Denkfehler steckt in dieser Depot-Idee?',
              steps: [
                'Ich kaufe 5 verschiedene Tech-Aktien aus derselben US-Branche.',
                'Damit habe ich fünf verschiedene Firmennamen im Depot.',
                'Also bin ich komplett unabhängig von einer Krise im Tech-Sektor diversifiziert.',
              ],
              errorIndex: 2,
              fixes: [
                'Fünf Firmen aus derselben Branche fallen im Sektor-Crash fast gleichzeitig – echte Diversifikation mischt Branchen & Regionen.',
                'Man darf höchstens zwei Aktien besitzen.',
                'US-Aktien schwanken nie.',
              ],
              correctFix: 0,
              hints: ['Was passiert mit fünf Banken oder fünf Chip-Herstellern in derselben Branchenkrise?'],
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
          style: 'discovery',
          hook: {
            title: 'Erst schätzen: Sofort kaufen & sofort wieder verkaufen',
            text: 'Eine Nebenwert-Aktie steht im Orderbuch bei **Bid = 98,00 CHF** (höchstes Kaufgebot) und **Ask = 100,00 CHF** (günstigstes Verkaufsangebot). Du kaufst 10 Stück sofort („Market“) und verkaufst sie 1 Sekunde später wieder „Market“ — wie hoch ist dein Sofort-Verlust durch den Spread?',
            analogy: 'Wie Geld wechseln in der Wechselstube: Der Ankaufskurs ist immer etwas schlechter als der Verkaufskurs.',
            check: {
              type: 'estimate',
              q: 'Verlust bei 10 Stück durch den Spread (`100 − 98` pro Stück):',
              min: 0,
              max: 100,
              step: 1,
              unit: 'CHF',
              answer: 20,
              tolerance: 1,
              why: 'Du zahlst `10 × 100 = 1.000 CHF`, bekommst beim Sofortverkauf aber nur `10 × 98 = 980 CHF` → **20 CHF Spread-Kosten**!',
            },
          },
          bites: [
            {
              title: 'Warum Kauf- und Verkaufskurs nie exakt gleich sind',
              text: 'Der höchste Käuferpreis heißt **Bid** (Geld), der niedrigste Verkäuferpreis heißt **Ask** (Brief). Der Abstand `Ask − Bid` ist der **Spread**.',
              takeaway: 'Wer sofort (Market) kauft, zahlt den **Ask**-Kurs; wer sofort verkauft, bekommt den **Bid**-Kurs.',
              check: {
                type: 'tf',
                statement: 'Je mehr Menschen eine Aktie aktiv handeln (hohe Liquidität), desto kleiner ist normalerweise der Spread.',
                answer: true,
              },
            },
            {
              title: 'Vorsicht vor dünnem Orderbuch außerhalb der Hauptzeiten',
              text: 'Wenn die Heimatbörse geschlossen hat (z. B. US-Aktien morgens in Europa oder kleine Nebenwerte spätabends), stehen oft nur wenige Händler im Orderbuch — dann weitet sich der Spread deutlich aus.',
              pitfall: 'In solchen Randzeiten eine Market-Order abzusenden, kostet oft unnötig mehrere Prozent Spread!',
              takeaway: 'Wenn möglich während der Haupt-Handelszeiten handeln und Limit setzen.',
              check: {
                type: 'choice',
                q: 'Zu welchem Kurs wird eine **Market-Kauforder** sofort ausgeführt?',
                options: ['Zum Bid-Kurs', 'Zum Ask-Kurs', 'Exakt zum Vortagesschluss'],
                correct: 1,
                why: 'Als Käufer triffst du auf das günstigste offene Verkaufsangebot – den Ask-Kurs.',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufbau eines Orderbuchs: Käufer (Bid) stehen links tiefer, Verkäufer (Ask) rechts höher.',
              diagram: {
                type: 'compare',
                title: 'Blick ins Orderbuch',
                columns: [
                  { title: 'Bid (Käufer bieten)', items: ['99,80 CHF (bestes Gebot)', '99,60 CHF (tiefer)', '→ Market-Verkauf trifft hier'] },
                  { title: 'Ask (Verkäufer fordern)', items: ['100,10 CHF (günstigstes Angebot)', '100,40 CHF (teurer)', '→ Market-Kauf zahlt hier'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Bid steht bei `49,90 €`, Ask bei `50,15 €`. Wie viel kostet der Spread bei `40` Aktien?',
            steps: [
              'Spread je Aktie: `50,15 − 49,90 = 0,25 €`',
              'Auf 40 Stück hochrechnen: `40 · 0,25 € = 10 €`',
            ],
            answer: '`0,25 €` je Aktie bzw. `10 €` gesamt.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Spread-Kostenrechner',
              expr: '(a - b) * n',
              vars: [
                { name: 'a', label: 'Ask-Kurs (€)', min: 50, max: 150, step: 0.1, value: 100.2, unit: '€' },
                { name: 'b', label: 'Bid-Kurs (€)', min: 50, max: 150, step: 0.1, value: 99.8, unit: '€' },
                { name: 'n', label: 'Stückzahl', min: 1, max: 100, step: 1, value: 25, unit: 'Stk' },
              ],
              result: { label: 'Spread-Kosten', unit: '€' },
              ask: 'Teste, wie stark die Spread-Kosten bei größerem Abstand zwischen Ask und Bid ansteigen.',
            },
          ],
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
            {
              type: 'sheet',
              prompt: 'Berechne für diese Orderbuch-Werte den Spread pro Aktie und die gesamten Spread-Kosten.',
              rows: [
                ['Größe', 'Wert'],
                ['Ask-Kurs', '52,40'],
                ['Bid-Kurs', '51,90'],
                ['Spread pro Aktie', ''],
                ['Stückzahl', '20'],
                ['Spread-Kosten gesamt', ''],
              ],
              expect: { B4: '0.5', B6: '10' },
              hints: ['Zeile 4 = Ask − Bid (`52,40 - 51,90`), Zeile 6 = `B4 * B5`.'],
              explain: 'Spread = `0,50`, mal 20 Stück = `10` Geldeinheiten.',
            },
            {
              type: 'spotError',
              prompt: 'Welcher Denkfehler passiert beim Preisvergleich?',
              steps: [
                'Aktie X hat einen Bid-Kurs von 40,00 € und Ask von 41,20 €.',
                'Ich gebe sofort eine unlimitierte Market-Kauforder auf.',
                'Weil der Bid-Kurs 40,00 € ist, zahle ich pro Aktie sicher genau 40,00 €.',
              ],
              errorIndex: 2,
              fixes: [
                'Bei einer Kauforder zählt der **Ask-Kurs** (41,20 €) — Käufer zahlen die Verkaufsangebote!',
                'Der Spread ist hier `0 €`.',
                'Eine Market-Order halbiert den Bid-Kurs.',
              ],
              correctFix: 0,
              hints: ['Zu wessen Angebot musst du als *Käufer* greifen, um sofort bedient zu werden?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sf-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest: Aktien, ETFs & Spread',
      intro: 'Prüfe Aktien vs. ETFs, laufende Gebühren und Preisbildung.',
      labs: [],
      tasks: [
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu ETFs & Börsenpreisen treffen zu?',
          options: ['Ein ETF streut Kapital auf viele Firmen', 'Der Spread ist Ask minus Bid', 'Market-Orders garantieren immer den gestrigen Schlusskurs', 'Aktienkurse entstehen durch Angebot und Nachfrage'],
          correct: [0, 1, 3],
          hints: ['Market-Orders nutzen den aktuellen Kurs ohne Preisgarantie.'],
        },
        {
          type: 'calc',
          problem: 'Bid = `74,50 €`, Ask = `75,00 €`. Wie groß ist der Spread bei `30` Stück insgesamt in €?',
          answer: { type: 'number', value: '15', tolerance: 0.1 },
          hints: ['`(75,00 - 74,50) * 30`'],
          steps: ['`0,50 € · 30 = 15 €`'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige die Grundlagen.',
          text: 'Die jährlichen Kosten eines ETFs heißen {{1}}, und bei einem sofortigen Market-Kauf zahlt man stets den höheren {{2}}-Kurs.',
          gaps: [['TER'], ['Ask']],
          distractors: ['Bid', 'Stop'],
          hints: ['Total Expense Ratio und Briefkurs.'],
        },
        {
          type: 'spotError',
          prompt: 'Was stimmt an dieser Erklärung zur Risikostreuung nicht?',
          steps: [
            'Ein einzelner Konzern kann bei Bilanzproblemen 70 % einbrechen.',
            'Ein Welt-ETF enthält über tausend Firmen weltweit.',
            'Darum garantiert ein Welt-ETF jederzeit mindestens 8 % Gewinn pro Jahr ohne Kursschwankungen.',
          ],
          errorIndex: 2,
          fixes: [
            'Auch ein Welt-ETF schwankt in Gesamtkrisen – Streuung senkt das *Einzelrisiko*, beseitigt aber keine Marktschwankungen.',
            'Ein Welt-ETF enthält immer genau eine Aktie.',
            'ETFs können gar keine Dividenden erhalten.',
          ],
          correctFix: 0,
          hints: ['Unterscheide Einzelunternehmensrisiko von allgemeinem Marktrisiko.'],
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
- **72er-Regel:** Verdopplungszeit in Jahren ≈ \`72 / Zinssatz_in_%\`
- **Klumpenrisiko vermeiden:** Keine einzelne Position zu groß werden lassen; Branchen mischen`,
    lessons: [
      {
        id: 'sf-l3',
        title: 'Market, Limit & Stop-Loss im Alltag',
        goal: 'In konkreten Marktsituationen den passenden Ordertyp wählen.',
        set: makeSet('sf-l3-set', now, {
          kind: 'general',
          topic: 'Ordertypen meistern',
          intro: 'Probiere deine Entscheidung im mehrstufigen Szenario aus und teste es danach im Börsen-Simulator!',
          style: 'classic',
          bites: [
            {
              title: 'Drei Befehle, drei Zwecke',
              text: '**Market** = sofort rein/raus (Preis egal). **Limit** = Disziplin beim Maximal- bzw. Mindestpreis. **Stop-Loss** = automatischer Sicherheitsgurt nach unten.',
              analogy: 'Limit = „Ich kaufe die Jacke nur, wenn sie unter 80 € kostet.“ Stop-Loss = „Notfall-Reißleine bei Bergtour“.',
              takeaway: 'Ein Stop-Loss schützt vor bösen Überraschungen, wenn man gerade nicht auf den Chart schaut.',
              check: {
                type: 'choice',
                q: 'Du besitzt Aktien bei `120 €` (+20 % Gewinn) und willst mindestens um `108 €` automatisch verkaufen, falls sie abstürzen. Was setzt du?',
                options: ['Limit-Kauf @ 108 €', 'Stop-Loss Verkauf @ 108 €', 'Market-Kauf'],
                correct: 1,
                why: 'Ein Stop-Loss löst eine Verkaufsorder aus, sobald der Kurs unter `108 €` rutscht.',
              },
            },
            {
              title: 'Warum Limits bei hektischen Kursen schützen',
              text: 'Bei starken Kursbewegungen springt der Kurs manchmal in Sekunden um 3–5 %. Mit einer **Limit-Kauforder** legst du deine feste Obergrenze fest – so bekommst du die Aktie niemals teurer als gewollt.',
              pitfall: 'Verwechsle Limit-Kauf unter dem Kurs (günstig einsammeln) nicht mit Stop-Loss-Verkauf unter dem Kurs (Verlust begrenzen)!',
              takeaway: 'Limit-Orders kontrollieren den **Preis**, Market-Orders kontrollieren nur das **Timing (sofort)**.',
              check: {
                type: 'tf',
                statement: 'Eine Limit-Kauforder bei 95 € wird sofort ausgeführt, wenn der aktuelle Ask-Kurs bei 102 € steht.',
                answer: false,
                why: 'Nein! Sie wartet geduldig im Orderbuch, bis der Kurs auf 95 € oder tiefer fällt.',
              },
            },
          ],
          figures: [
            {
              caption: 'Welcher Ordertyp passt zu deinem Vorhaben?',
              diagram: {
                type: 'decision',
                title: 'Ordertyp auswählen',
                question: 'Willst du die Position absichern / Verlust deckeln?',
                yes: 'Stop-Loss unterhalb des Kurses',
                no: { question: 'Ist dir der maximale Preis wichtiger als „sofort“?', yes: 'Limit-Order setzen', no: 'Market-Order (bei engem Spread)' },
              },
            },
          ],
          example: {
            problem: 'Ein ETF kostet aktuell `102 €`, schwankt aber stark. Du willst max. `100 €` pro Anteil zahlen und später bei `-15 %` automatisch aussteigen.',
            steps: [
              'Einstieg: `Limit-Kauf @ 100 €` anlegen (du zahlst höchstens 100 €).',
              'Nach Ausführung: `Stop-Loss @ 85 €` platzieren (Absicherung ab −15 %).',
            ],
            answer: 'Klarer Preisrahmen beim Einstieg + Sicherheitsnetz danach.',
          },
          labs: [],
          tasks: [
            {
              type: 'scenario',
              prompt: 'Quartalszahlen stehen heute Abend an — die Aktie könnte ±12 % springen. Spiele beide Entscheidungen sauber durch!',
              start: 'start',
              nodes: [
                {
                  id: 'start',
                  text: 'Die Tech-Aktie steht bei 200 USD. Nach Börsenschluss kommen wichtige Zahlen. Du überlegst deinen Einstieg.',
                  choices: [
                    { text: 'Ich setze eine Limit-Kauf-Order deutlich tiefer (182 USD) für den Fall eines kurzen Rücksetzers.', next: 'after_entry_ok', score: 2, feedback: 'Sehr diszipliniert! So jagst du keinem Spike hinterher.' },
                    { text: 'Ich stecke 100 % meines Bargelds per Market-Order sofort rein, egal zu welchem Preis.', next: 'after_entry_bad', score: 0, feedback: 'Riskant: Hohes Klumpenrisiko genau vor ungewissen Zahlen.' },
                  ],
                },
                {
                  id: 'after_entry_ok',
                  text: 'Am nächsten Tag fällt die Aktie kurz auf 182 USD (dein Limit greift!) und steigt danach auf 215 USD. Wie sicherst du den Gewinn?',
                  choices: [
                    { text: 'Ich setze einen Stop-Loss bei 195 USD, damit mindestens +13 USD Gewinn abgesichert sind.', next: 'end_ok', score: 2, feedback: 'Stark! Du lässt den Gewinn laufen und sicherst gleichzeitig nach unten ab.' },
                    { text: 'Ich lösche jede Absicherung und schaue erst in einem Jahr wieder nach.', next: 'end_mixed', score: 1, feedback: 'Langfristig zwar möglich, aber bei volatilen Einzelaktien riskierst du unnötige Rückschläge.' },
                  ],
                },
                {
                  id: 'after_entry_bad',
                  text: 'Nach Börsenschluss fällt die Aktie tatsächlich auf 176 USD (−12 %). Wie reagierst du?',
                  choices: [
                    { text: 'Ich halte inne, analysiere meine Positionsgröße und lerne, künftig Teilkäufe mit Limits zu nutzen.', next: 'end_mixed', score: 1, feedback: 'Wichtige Lektion: Fehler analysieren statt blind handeln.' },
                    { text: 'Ich verkaufe panisch alles und jage direkt der nächsten Hype-Aktie hinterher.', next: 'end_bad', score: 0, feedback: 'FOMO-Spirale! Ohne Plan verliert man Gebühren und Nerven.' },
                  ],
                },
                { id: 'end_ok', text: 'Vorbildliches Risikomanagement! Genau diesen Ablauf kannst du im Börsen-Simulator live üben.', choices: [] },
                { id: 'end_mixed', text: 'Solide Erkenntnis – im Simulator kannst du Limit-Orders und Stop-Loss ohne echtes Risiko weiter trainieren.', choices: [] },
                { id: 'end_bad', text: 'Teures Lehrgeld: Impulsive All-in-Trades ohne Preislimit sind die häufigste Anfängerfalle.', choices: [] },
              ],
              hints: ['Wähle in beiden Schritten diszipliniertes Risikomanagement.'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Situation dem passenden Ordertyp zu.',
              groups: ['Limit-Order', 'Stop-Loss', 'Market-Order'],
              items: [
                { text: 'Sofort einen hochliquiden Welt-ETF zur Hauptzeit kaufen', group: 2 },
                { text: 'Bestenfalls erst einsteigen, wenn der Kurs um 5 % fällt', group: 0 },
                { text: 'Bestehende Position gegen Absturz absichern', group: 1 },
                { text: 'Strenger Maximalpreis beim Kauf eines Nebenwerts', group: 0 },
              ],
              hints: ['Maximalpreis beim Kauf = Limit; Notbremse nach unten = Stop-Loss.'],
            },
            {
              type: 'calc',
              problem: 'Du kaufst Aktien zu `150 CHF` und akzeptierst maximal `10 %` Verlust. Bei welchem Kurs setzt du deinen Stop-Loss in CHF?',
              answer: { type: 'number', value: '135', tolerance: 0.5 },
              hints: ['10 % von 150 CHF abziehen (`150 * 0,9`).'],
              steps: ['`150 − 15 = 135 CHF`'],
            },
            {
              type: 'spotError',
              prompt: 'Welcher Fehler passiert bei diesem Order-Auftrag?',
              steps: [
                'Aktie steht bei 100 €.',
                'Ich habe eine Position und möchte gegen einen Crash unter 90 € absichern.',
                'Dazu lege ich eine Limit-Kauf-Order bei 90 € an.',
              ],
              errorIndex: 2,
              fixes: [
                'Eine Limit-Kauf-Order kauft bei 90 € *dazu*, statt zu verkaufen — zur Absicherung braucht es eine **Stop-Loss-Verkaufsorder**!',
                'Ein Stop-Loss muss über dem Kurs liegen.',
                'Bei 100 € sind 90 € gar nicht erlaubt.',
              ],
              correctFix: 0,
              hints: ['Willst du bei 90 € mehr Aktien kaufen oder deine bestehenden verkaufen?'],
            },
          ],
        }),
      },
      {
        id: 'sf-l4',
        title: 'Zinseszins, Diversifikation & Psychologie',
        goal: 'Exponentielles Wachstum verstehen und typische Börsenfallen vermeiden.',
        set: makeSet('sf-l4-set', now, {
          kind: 'general',
          topic: 'Zinseszins & Börsenpsychologie',
          intro: 'Auch Profis schlagen selten den Index — aber Zeit + Disziplin schlagen fast immer Impulsivität.',
          style: 'classic',
          bites: [
            {
              title: 'Der Schneeball-Effekt & die 72er-Regel',
              text: 'Rendite auf frühere Gewinne sorgt dafür, dass Kapital langfristig **exponentiell** wächst statt linear. Mit der **72er-Regel** schätzt du im Kopf, wie viele Jahre es zur Verdopplung braucht: `72 / Rendite in %` (bei 8 % also ca. `72 / 8 = 9 Jahre`).',
              analogy: 'Wie ein Schneeball den Hang hinunter: Anfangs rollt kaum Schnee dazu, nach der halben Strecke wächst er mit jeder Umdrehung rasant.',
              takeaway: 'FOMO (Gier nach steilen Anstiegen) und Panikverkauf im Tief kosten am meisten Rendite.',
              check: {
                type: 'tf',
                statement: 'Wenn man nach -30 % Crash panisch verkauft und die Erholung verpasst, zementiert man Buchverluste zu echten Verlusten.',
                answer: true,
              },
            },
            {
              title: 'Rebalancing: Ruhig gegen den Strom handeln',
              text: 'Startest du mit `80 % Aktien / 20 % Cash` und Aktien steigen stark auf 90 % Anteil, verkaufst du beim **Rebalancing** einen kleinen Teil teuer und füllst den Sicherheitsbaustein auf. Im Crash passiert es umgekehrt – du kaufst günstig nach.',
              pitfall: 'Ohne festen Plan kaufen die meisten Menschen erst nach Verdopplung euphorisch („FOMO“) und verkaufen im Tief.',
              takeaway: 'Feste Zielgewichtung & Checkliste nehmen Emotionen aus dem Depot.',
              check: {
                type: 'choice',
                q: 'Wie lange dauert es nach der **72er-Regel** grob, bis sich Geld bei `6 %` jährlicher Rendite verdoppelt?',
                options: ['ca. 6 Jahre', 'ca. 12 Jahre', 'ca. 18 Jahre'],
                correct: 1,
                why: '`72 / 6 = 12 Jahre`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Zinseszins über die Zeit: Späte Jahre bringen die größten absoluten Zuwächse.',
              diagram: {
                type: 'axes',
                title: 'Exponentielles Wachstum vs. Zeit',
                x: 'Anlagedauer (Jahre)',
                y: 'Depotwert',
                shape: 'steigend',
                marks: [
                  { at: 30, label: 'Anlaufphase' },
                  { at: 75, label: 'Schneeball-Effekt' },
                ],
              },
            },
          ],
          example: {
            problem: 'Startkapital `5.000 CHF`, `7 %` pro Jahr über 30 Jahre anlegen vs. nur unter dem Kopfkissen liegen lassen.',
            steps: [
              'Ohne Rendite: `5.000 CHF` (verliert durch Inflation sogar Kaufkraft).',
              'Mit `7 %` pro Jahr (`5.000 · 1,07^30`): Verdopplung ca. alle 10 Jahre → ~3× verdoppelt.',
              'Endwert: ca. `38.061 CHF` (über 7,6× des Einsatzes).',
            ],
            answer: 'Zeit im Markt schlägt das perfekte Timing.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Zinseszins-Labor',
              expr: 'k * (1 + r / 100) ^ t',
              vars: [
                { name: 'k', label: 'Startkapital', min: 1000, max: 20000, step: 500, value: 5000, unit: 'CHF' },
                { name: 'r', label: 'Rendite / Jahr', min: 1, max: 12, step: 0.5, value: 7, unit: '%' },
                { name: 't', label: 'Jahre', min: 1, max: 35, step: 1, value: 20, unit: 'J.' },
              ],
              plot: 't',
              result: { label: 'Endwert', unit: 'CHF' },
              ask: 'Beobachte in der Kurve, wie die Krümmung ab Jahr 15 immer steiler ansteigt.',
            },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Du startest mit `10.000 CHF` und machst 2 Jahre lang jeweils `10 %` Gewinn pro Jahr (mit Zinseszins). Wie hoch ist dein Depot nach 2 Jahren?',
              answer: { type: 'number', value: '12100', tolerance: 1 },
              hints: ['Jahr 1: 11.000 CHF. Im 2. Jahr gibt es 10 % auf 11.000 CHF!'],
              steps: ['10.000 · 1,1 · 1,1 = 12.100 CHF'],
            },
            {
              type: 'sheet',
              prompt: 'Berechne das Wachstum von `1.000 CHF` bei `10 %` Rendite pro Jahr mit Zinseszins.',
              rows: [
                ['Jahr', 'Wert (CHF)'],
                ['Start', '1000'],
                ['Nach Jahr 1', ''],
                ['Nach Jahr 2', ''],
              ],
              expect: { B3: '1100', B4: '1210' },
              hints: ['Nutze die Vorjahreszelle `B2*1,1` und `B3*1,1` oder die Zahlenwerte.'],
              explain: 'Jahr 1 = `1.100`, Jahr 2 = `1.100 · 1,1 = 1.210` (10 CHF mehr als linear!).',
            },
            {
              type: 'order',
              prompt: 'Bringe die Schritte für einen besonnenen Trade-Ablauf in die richtige Reihenfolge.',
              items: ['Anlageidee & Branche prüfen', 'Positionsgröße (z. B. max. 15 %) festlegen', 'Einstieg & Stop-Loss bestimmen', 'Kurzen Grund im Trade-Journal notieren'],
              hints: ['Erst Analyse & Risiko, am Ende Ausführung & Journal.'],
            },
            {
              type: 'spotError',
              prompt: 'Welcher Rechenfehler steckt in dieser 3-Jahres-Zinseszins-Schätzung?',
              steps: [
                'Startkapital: 10.000 € bei 10 % Gewinn jedes Jahr.',
                'Ohne Zinseszins wären es pro Jahr +1.000 €, nach 3 Jahren 13.000 €.',
                'Mit Zinseszins bleibt der Zuwachs jedes Jahr bei genau 1.000 €, also ebenfalls exakt 13.000 €.',
              ],
              errorIndex: 2,
              fixes: [
                'Mit Zinseszins verzinsen sich frühere Gewinne mit: `10.000 · 1,1³ = 13.310 €` (+310 € extra)!',
                '10 % von 10.000 € sind 100 €.',
                'Zinseszins gilt erst ab dem 10. Jahr.',
              ],
              correctFix: 0,
              hints: ['Rechne 10 % auf die jeweils gewachsene Vorjahressumme!'],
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
        {
          type: 'calc',
          problem: 'Wie viele Jahre dauert die Verdopplung nach der 72er-Regel ungefähr bei `9 %` Rendite pro Jahr?',
          answer: { type: 'number', value: '8', tolerance: 0.5 },
          hints: ['Teile `72` durch `9`.'],
          steps: ['`72 / 9 = 8 Jahre`'],
        },
        {
          type: 'cloze',
          prompt: 'Ordne die beiden Sicherheits-Mechanismen zu.',
          text: 'Mit einer {{1}}-Kauforder begrenzt du den Einstiegspreis nach oben; mit einem {{2}} sicherst du eine offene Position nach unten ab.',
          gaps: [['Limit'], ['Stop-Loss']],
          distractors: ['Market', 'TER'],
          hints: ['Preisgrenze beim Einstieg vs. Reißleine nach unten.'],
        },
        {
          type: 'spotError',
          prompt: 'Welcher psychologische Fehler führt hier zu Verlusten?',
          steps: [
            'Mein Welt-ETF verliert in einer Krise vorübergehend 25 %.',
            'Ich verkaufe sofort im Panik-Tief alles zu Market-Kursen.',
            'Damit habe ich mein Geld vor jedem künftigen Verlust gerettet und verpasse garantiert nichts.',
          ],
          errorIndex: 2,
          fixes: [
            'Durch den Panikverkauf wird der Buchverlust endgültig und man verpasst oft genau die stärksten Erholungstage.',
            'Ein ETF kann sich nach Krisen nie wieder erholen.',
            'Market-Orders verkaufen ohnehin nur zu Gewinnpreisen.',
          ],
          correctFix: 0,
          hints: ['Wann macht man aus einem vorübergehenden Kursrückgang einen echten Verlust?'],
        },
      ],
    }),
  };

  return {
    id: 'starter-finance',
    starterVersion: STARTER_VERSION,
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
      approach: 'Perfekte Begleitung zum Merkora Börsen-Simulator: Du lernst Aktien, ETFs, Spread, Limit/Stop-Loss, Zinseszins und Börsenpsychologie mit Formellaboren und Szenarien.',
      duration: 'ca. 35 Minuten',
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
