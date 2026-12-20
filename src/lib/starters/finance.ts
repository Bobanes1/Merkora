import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

export function buildFinanceSkill(now: number): Skill {
  const s1: Stage = {
    id: 'sf-st1',
    name: 'Stufe 1: Aktien, ETFs, Anleihen & Preisbildung',
    goal: 'Unternehmensanteile, Indexfonds, Anleihen, Inflation und den Spread im Orderbuch sicher durchblicken.',
    sheet: `# Börse Stufe 1 – Spickzettel

- **Aktie:** Anteil an *einem* Unternehmen (höheres Einzelrisiko); **ETF** bündelt hunderte Aktien (z. B. MSCI World) als geschütztes **Sondervermögen**
- **TER (Total Expense Ratio):** Jährliche Verwaltungsgebühr in % (gute Index-ETFs liegen oft bei 0,07–0,22 % pro Jahr)
- **Bid / Ask & Spread:** \`Bid\` = höchstes Kaufgebot; \`Ask\` = günstigstes Verkaufsangebot; \`Spread = Ask − Bid\` (auch relativ in % vergleichen!)
- **Anleihe (Bond):** Verbriefter Kredit gegen festen **Kupon** (Zins) und Rückzahlung zum Nennwert; **Zins-Wippe:** steigen Marktzinsen, fallen Kurse bestehender Anleihen
- **Realrendite:** Ungefähr \`Nominalrendite − Inflation\` — entscheidend für den echten Kaufkraft-Zuwachs!`,
    lessons: [
      {
        id: 'sf-l1',
        title: 'Aktien vs. ETFs einfach erklärt',
        goal: 'Einzelwerte, Indexfonds, Sondervermögen und ETF-Kosten (TER) sicher beurteilen.',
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
            {
              title: 'Sondervermögen & Replikation: Wie sicher liegt dein ETF?',
              text: 'Ein großer Vorteil regulierter ETFs ist der Status als **Sondervermögen**: Selbst wenn deine Depotbank oder der Fondsanbieter pleitegeht, gehört dein ETF-Anteil rechtlich getrennt weiterhin dir und fällt nicht in die Insolvenzmasse! Bei der **physischen Replikation** kauft der ETF tatsächlich die Aktien des Index; bei der **synthetischen Replikation** bildet er den Index über ein Tauschgeschäft (Swap) nach.',
              analogy: 'Wie dein persönliches Schließfach in einer Bank: Auch wenn die Bank schließt, bleibt der Inhalt dein Eigentum.',
              takeaway: 'Sondervermögen schützt vor Anbieter-Pleite — Marktschwankungen bleiben natürlich bestehen.',
              check: {
                type: 'tf',
                statement: 'Geht die Depotbank insolvent, verlierst du automatisch dein gesamtes ETF-Sondervermögen an die Gläubiger der Bank.',
                answer: false,
                why: 'Nein! ETFs und Aktien gelten als Sondervermögen und bleiben rechtlich dein Eigentum (übertragbar zu einer anderen Bank).',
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
                  { title: 'Welt-ETF', items: ['Breite Streuung über Länder', 'Geschütztes Sondervermögen', 'Niedrige Gebühren (ca. 0,2 % TER)'] },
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
          labs: [
            {
              type: 'formula',
              title: 'ETF-Jahreskostenrechner (TER)',
              expr: 'k * (g / 100)',
              vars: [
                { name: 'k', label: 'Depotwert', min: 1000, max: 100000, step: 1000, value: 20000, unit: 'CHF' },
                { name: 'g', label: 'TER-Gebühr', min: 0.05, max: 2.5, step: 0.05, value: 0.2, unit: '%' },
              ],
              result: { label: 'Laufende Kosten / Jahr', unit: 'CHF' },
              ask: 'Vergleiche 0,20 % TER eines Welt-ETFs mit 1,80 % eines teuren aktiven Bankfonds bei 50.000 CHF!',
            },
          ],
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
                'Einfache Nachbildung eines globalen Aktienkorbs als Sondervermögen',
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
            {
              type: 'cloze',
              prompt: 'Vervollständige die beiden ETF-Grundbegriffe.',
              text: 'Ein {{1}} ETF reinvestiert Dividenden automatisch, und durch den Status als {{2}} bleibt dein Fondsanteil bei einer Bank-Insolvenz geschützt.',
              gaps: [['thesaurierender', 'thesaurierend'], ['Sondervermögen']],
              distractors: ['ausschüttender', 'Kredit'],
              hints: ['Automatische Wiederanlage = thesaurierend; geschütztes Eigentum = Sondervermögen.'],
            },
          ],
        }),
      },
      {
        id: 'sf-l2',
        title: 'Orderbuch, Bid, Ask & Spread',
        goal: 'Ausrechnen, was eine sofortige Market-Order absolut und prozentual durch den Spread kostet.',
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
            {
              title: 'Relativer Spread in Prozent: Erst so wird es vergleichbar',
              text: 'Ein Spread von `0,50 €` klingt erstmal gleich — doch bei einer `500 €`-Aktie sind das winzige `0,1 %`, bei einer `10 €`-Aktie dagegen happige `5 %` Sofortverlust! Darum prüft man immer den **relativen Spread**: `(Ask − Bid) / Ask · 100 %`. Bei liquiden Welt-ETFs liegt er zur Hauptzeit meist unter `0,1 %`.',
              analogy: '5 € Liefergebühr fallen bei einem 500-€-Fahrrad kaum auf (1 %), bei einer 10-€-Pizza machen sie die Bestellung um 50 % teurer.',
              takeaway: 'Immer den prozentualen Spread prüfen — bei über `0,5 %` unbedingt Handelszeit oder Limit überdenken!',
              check: {
                type: 'choice',
                q: 'Welche Aktie hat den deutlich günstigeren **relativen** Spread?',
                options: [
                  'Aktie A: Kurs 10 €, Spread 0,40 € (4 %)',
                  'Aktie B: Kurs 200 €, Spread 0,40 € (0,2 %)',
                  'Beide sind prozentual exakt gleich teuer',
                ],
                correct: 1,
                why: 'Derselbe Betrag von `0,40 €` macht bei 200 € nur `0,2 %` aus — zwanzigmal günstiger als `4 %`!',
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
              'Relativer Spread: `0,25 / 50,15 · 100 ≈ 0,50 %`',
            ],
            answer: '`0,25 €` je Aktie (`0,5 %`) bzw. `10 €` gesamt.',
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
            {
              type: 'calc',
              problem: 'Eine Aktie hat Bid = `49,50 €` und Ask = `50,00 €`. Wie groß ist der **relative Spread** in Prozent (`(Ask − Bid) / Ask · 100`)?',
              answer: { type: 'number', value: '1', tolerance: 0.05 },
              hints: ['Spread ist `0,50 €`; teile `0,50` durch `50,00` und multipliziere mit `100`.'],
              steps: ['`(50,00 − 49,50) / 50,00 · 100 = 0,50 / 50 · 100 = 1 %`'],
            },
          ],
        }),
      },
      {
        id: 'sf-l1c',
        title: 'Anleihen, Zinsen & Inflation – Kaufkraft verstehen',
        goal: 'Funktionsweise von Anleihen, die Zins-Wippe und den Unterschied zwischen Nominal- und Realrendite verstehen.',
        set: makeSet('sf-l1c-set', now, {
          kind: 'general',
          topic: 'Anleihen, Zinsen & Kaufkraft',
          intro: 'Warum verliert unverzinstes Geld auf dem Girokonto still an Wert — und warum schwanken sogar „sichere“ Anleihekurse?',
          style: 'discovery',
          hook: {
            title: 'Erst schätzen: Der stille Dieb namens Inflation',
            text: 'Du lässt **10.000 €** genau **10 Jahre** lang zu `0 %` Zinsen auf dem Konto liegen, während die Preise jedes Jahr um `3 %` steigen (Inflation). Wie viel **heutige Kaufkraft** entspricht dein Geld nach 10 Jahren ungefähr noch?',
            analogy: 'Auf dem Kontoauszug steht weiter `10.000 €` — aber im Supermarkt bekommst du deutlich weniger Waren dafür.',
            check: {
              type: 'estimate',
              q: 'Verbleibende Kaufkraft von 10.000 € nach 10 Jahren bei 3 % Inflation:',
              min: 5000,
              max: 10000,
              step: 100,
              unit: '€',
              answer: 7440,
              tolerance: 500,
              why: '`10.000 / 1,03^10 ≈ 7.441 €` — über ein Viertel deiner Kaufkraft ist unsichtbar verdampft!',
            },
          },
          bites: [
            {
              title: 'Was ist eine Anleihe? Du wirst selbst zur Bank',
              text: 'Mit einer **Aktie** wirst du Miteigentümer einer Firma. Mit einer **Anleihe (Bond)** leihst du dagegen einem Staat oder Konzern Geld gegen einen festen jährlichen Zinssatz (den **Kupon**) und bekommst am Ende der Laufzeit den **Nennwert** (z. B. `1.000 €`) zurück. Je schlechter die **Bonität** (Zahlungsfähigkeit) des Schuldners, desto höhere Zinsen muss er als Risikoaufschlag bieten.',
              analogy: 'Wie ein offizieller Schuldschein, den du nicht bis zum Ende behalten musst, sondern jederzeit an der Börse weiterverkaufen kannst.',
              takeaway: 'Anleihen sind Kredite mit planbarem Kupon — meist ruhiger als Aktien, aber auch abhängig von Bonität & Zinsen.',
              check: {
                type: 'choice',
                q: 'Welche Rolle nimmst du ein, wenn du eine deutsche oder Schweizer Staatsanleihe kaufst?',
                options: [
                  'Du bist Kreditgeber und erhältst Zinszahlungen (Kupon)',
                  'Du wirst Miteigentümer eines börsennotierten Konzerns',
                  'Du übernimmst eine unbegrenzte Nachschusspflicht',
                ],
                correct: 0,
                why: 'Als Anleihekäufer leihst du dem Herausgeber Kapital gegen Zinsen und Rückzahlung am Laufzeitende.',
              },
            },
            {
              title: 'Die Zins-Wippe: Warum Anleihekurse bei steigenden Zinsen fallen',
              text: 'Anleihen schwanken während ihrer Laufzeit an der Börse — nach dem Gesetz der **Zins-Wippe**: Besitzt du eine alte Anleihe mit `2 %` Kupon und neue Anleihen bieten plötzlich `4 %`, will niemand deine alte 2-%-Anleihe zum vollen Preis kaufen. Ihr **Börsenkurs fällt** so lange, bis sie wieder attraktiv ist! Umgekehrt steigen alte Anleihekurse, wenn die Marktzinsen sinken.',
              analogy: 'Wenn ein Laden plötzlich bessere Gutscheine zum selben Preis ausgibt, werden alte Gutscheine nur mit Rabatt abgekauft.',
              pitfall: 'Je länger die Restlaufzeit einer Anleihe, desto heftiger schlägt die Zins-Wippe aus (Zinsänderungsrisiko)!',
              takeaway: 'Steigende Marktzinsen → fallende Anleihekurse; fallende Marktzinsen → steigende Anleihekurse.',
              check: {
                type: 'tf',
                statement: 'Steigen die allgemeinen Marktzinsen stark an, steigen die Börsenkurse alter, niedrig verzinster Langläufer-Anleihen automatisch mit.',
                answer: false,
                why: 'Genau umgekehrt! Alte niedrig verzinste Anleihen werden unattraktiver, deshalb **fallen** ihre Kurse.',
              },
            },
            {
              title: 'Inflation, Nominalrendite & Realrendite',
              text: '**Inflation** bedeutet, dass das allgemeine Preisniveau steigt und jeder Euro weniger kauft. Entscheidend fürs Vermögen ist deshalb nicht die **Nominalrendite** (die reine Prozentzahl auf dem Konto), sondern die **Realrendite** nach Abzug der Preissteigerung: grob `Nominalrendite − Inflation`. Bekommst du `2 %` Tagesgeldzins bei `3 %` Inflation, liegt deine Realrendite bei **`−1 %`**!',
              pitfall: 'Viele freuen sich über „sichere 2 % Zins“ und übersehen bei 3 % Inflation ihren schleichenden Kaufkraftverlust.',
              takeaway: 'Rechne Renditen immer **real** (`Nominal − Inflation`) — nur so wächst deine echte Kaufkraft.',
              check: {
                type: 'choice',
                q: 'Dein Sparkonto zahlt `1,5 %` Zinsen, die Inflation liegt bei `3,5 %`. Wie entwickelt sich deine reale Kaufkraft?',
                options: [
                  'Sie steigt real um +5,0 %',
                  'Sie sinkt real um rund −2,0 % pro Jahr',
                  'Sie bleibt exakt unverändert, weil du positive Zinsen erhältst',
                ],
                correct: 1,
                why: '`1,5 % − 3,5 % = −2,0 %` Realrendite — du kannst dir am Jahresende real weniger leisten.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Zins-Wippe: Marktzinsen und bestehende Anleihekurse bewegen sich entgegengesetzt.',
              diagram: {
                type: 'balance',
                title: 'Zins-Wippe bei Anleihen',
                left: { label: 'Marktzinsen', items: ['Leitzins steigt', 'Neue Bonds attraktiver'] },
                right: { label: 'Kurse alter Anleihen', items: ['Alte Kupons unattraktiv', 'Börsenkurs sinkt'] },
                fulcrum: 'Zins-Wippe',
                states: [
                  { name: 'Zinsen steigen', tilt: -10, note: 'Marktzinsen ziehen an → Kurse bestehender Anleihen fallen.' },
                  { name: 'Zinsen fallen', tilt: 10, note: 'Marktzinsen sinken → alte, höher verzinste Anleihen steigen im Kurs.' },
                ],
              },
            },
          ],
          example: {
            problem: 'Du legst `10.000 €` zu `5 %` Nominalrendite an, während die Inflation bei `2,5 %` liegt. Wie hoch ist die ungefähre Realrendite?',
            steps: [
              'Faustformel Realrendite: `Nominalrendite − Inflation`.',
              'Rechnung: `5,0 % − 2,5 % = +2,5 %` (exakt: `1,05 / 1,025 − 1 = +2,44 %`).',
              'Vergleich Girokonto (`0 %` Zins): `0 % − 2,5 % = −2,5 %` realer Kaufkraftverlust pro Jahr.',
            ],
            answer: 'Rund **`+2,5 %` Realrendite** — deine echte Kaufkraft wächst spürbar.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Kaufkraft-Rechner bei Inflation',
              expr: 'k / (1 + i / 100) ^ t',
              vars: [
                { name: 'k', label: 'Betrag heute', min: 1000, max: 50000, step: 1000, value: 10000, unit: '€' },
                { name: 'i', label: 'Inflation / Jahr', min: 0.5, max: 8, step: 0.5, value: 3, unit: '%' },
                { name: 't', label: 'Jahre', min: 1, max: 30, step: 1, value: 10, unit: 'J.' },
              ],
              plot: 't',
              result: { label: 'Reale Kaufkraft', unit: '€' },
              ask: 'Erhöhe die Inflation von 2 % auf 5 % und schau, wie schnell die Kaufkraft über 20 Jahre abschmilzt.',
            },
          ],
          tasks: [
            {
              type: 'calc',
              afterBite: 2,
              problem: 'Du erhältst `3,5 %` Tagesgeldzins bei `2,0 %` Inflation. Wie hoch ist deine ungefähre **Realrendite** in Prozent (`Nominal − Inflation`)?',
              answer: { type: 'number', value: '1.5', tolerance: 0.1 },
              hints: ['Ziehe die Inflation von der Nominalrendite ab.'],
              steps: ['`3,5 % − 2,0 % = 1,5 %`'],
            },
            {
              type: 'calc',
              problem: 'Eine Staatsanleihe hat einen Nennwert von `1.000 €` und einen festen jährlichen Kupon von `4 %`. Wie viel Euro Zinsen zahlt sie pro Jahr?',
              answer: { type: 'number', value: '40', tolerance: 0.1 },
              hints: ['Rechne `4 %` von `1.000 €`.'],
              steps: ['`1.000 € · 0,04 = 40 €`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die typischen Eigenschaften richtig zu: Aktie oder Staatsanleihe?',
              groups: ['Aktie (Eigenkapital)', 'Staatsanleihe (Fremdkapital / Kredit)'],
              items: [
                { text: 'Du wirst Miteigentümer eines Unternehmens', group: 0 },
                { text: 'Du leihst einem Staat Geld gegen festen Kupon', group: 1 },
                { text: 'Gewinnausschüttung (Dividende) kann stark schwanken oder ausfallen', group: 0 },
                { text: 'Kurs reagiert direkt über die Zins-Wippe auf Leitzinsänderungen', group: 1 },
              ],
              hints: ['Eigentümer = Aktie; Kreditgeber mit Kupon = Anleihe.'],
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den Denkfehler in dieser Aussage über Anleihen.',
              steps: [
                'Ich besitze eine alte 10-Jahres-Staatsanleihe mit nur 1 % festem Kupon.',
                'Die Zentralbank hebt die Zinsen stark an; neue Anleihen zahlen jetzt 4 % Zins.',
                'Deshalb steigt der Börsenkurs meiner alten 1-%-Anleihe sofort stark an.',
              ],
              errorIndex: 2,
              fixes: [
                'Es gilt die **Zins-Wippe**: Wenn neue Anleihen 4 % bieten, will niemand eine alte 1-%-Anleihe zum Vollpreis — ihr Börsenkurs **fällt**!',
                'Anleihen werden überhaupt nicht an der Börse gehandelt.',
                'Der alte Kupon erhöht sich automatisch ebenfalls auf 4 %.',
              ],
              correctFix: 0,
              hints: ['Würdest du heute 1.000 € für eine 1-%-Anleihe zahlen, wenn du daneben eine 4-%-Anleihe bekommst?'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Inflation, Zinsen und Anleihen stimmen?',
              options: [
                'Bei 0 % Zinsen und 3 % Inflation verliert Geld auf dem Konto real an Kaufkraft',
                'Langlaufende Anleihen schwanken bei Zinsänderungen stärker als kurzlaufende',
                'Schuldner mit schwächerer Bonität müssen in der Regel höhere Zinsen (Kupons) zahlen',
                'Nominalrendite und Realrendite sind bei hoher Inflation immer exakt gleich',
              ],
              correct: [0, 1, 2],
              hints: ['Bei hoher Inflation weichen Nominal- und Realrendite stark voneinander ab.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sf-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest: Aktien, ETFs, Anleihen & Spread',
      intro: 'Prüfe Aktien vs. ETFs, laufende Gebühren, Preisbildung im Orderbuch sowie Anleihen & Inflation.',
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
        {
          type: 'calc',
          problem: 'Ein Sparkonto bringt `2,0 %` Nominalzins bei `3,5 %` Inflation. Wie hoch ist die ungefähre **Realrendite** in Prozent (mit Vorzeichen)?',
          answer: { type: 'number', value: '-1.5', tolerance: 0.1 },
          hints: ['Rechne `Nominal − Inflation`.'],
          steps: ['`2,0 % − 3,5 % = −1,5 %`'],
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'sf-st2',
    name: 'Stufe 2: Ordertypen, Zinseszins & Kennzahlen',
    goal: 'Limit und Stop-Loss gezielt einsetzen, Zinseszins & Psychologie beherrschen sowie KGV, Dividende und TER lesen.',
    sheet: `# Börse Stufe 2 – Spickzettel

- **Limit-Kauf:** „Kaufe erst, wenn der Kurs ≤ meinem Wunschpreis ist“; **Stop-Loss:** automatische Verkaufs-Reißleine (wird bei Auslösung zur Market-Order → Gap-Risiko!)
- **72er-Regel:** Verdopplungszeit in Jahren ≈ \`72 / Rendite_in_%\`
- **Börsenpsychologie:** **Verlustaversion** (Verluste schmerzen ~2× so stark wie Gewinne freuen) & **FOMO** schlagen per Checkliste & Plan aus dem Feld
- **KGV (Kurs-Gewinn-Verhältnis):** \`Aktienkurs / Gewinn je Aktie\` — immer innerhalb derselben Branche vergleichen!
- **Dividendenrendite:** \`Dividende / Aktienkurs · 100 %\` — Vorsicht vor der **Dividenden-Falle** bei abgestürzten Kursen
- **TER & Tracking Difference:** Niedrige laufende Kosten schützen den Zinseszins über Jahrzehnte`,
    lessons: [
      {
        id: 'sf-l3',
        title: 'Market, Limit & Stop-Loss im Alltag',
        goal: 'In konkreten Marktsituationen den passenden Ordertyp wählen und das Gap-Risiko einschätzen.',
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
            {
              title: 'Stop-Loss vs. Stop-Limit & das Gap-Risiko über Nacht',
              text: 'Ein normaler **Stop-Loss** garantiert **keinen** exakten Verkaufspreis: Fällt eine Aktie nach schlechten Nachrichten über Nacht per Kurslücke (**Gap**) von `100 €` direkt auf `82 €`, wird dein Stop-Loss bei `90 €` als **Market-Order** zu `82 €` ausgeführt! Eine **Stop-Limit-Order** ergänzt eine Preisuntergrenze (z. B. `88 €`) — dann verkaufst du nie unter `88 €`, bleibst bei einem tieferen Gap aber auf der Aktie sitzen.',
              pitfall: 'Setze Stop-Losses bei sehr volatilen Werten nicht zu eng (sonst wirst du durch normale Tagesschwankungen ausgestoppt).',
              takeaway: 'Stop-Loss = sichere Ausführung (aber Gap-Risiko); Stop-Limit = sicherer Mindestpreis (aber Ausführungsrisiko).',
              check: {
                type: 'choice',
                q: 'Deine Aktie schließt abends bei `100 €`, du hast einen normalen **Stop-Loss bei `92 €`**. Über Nacht eröffnet sie wegen einer Gewinnwarnung bei `80 €`. Was passiert?',
                options: [
                  'Sie wird garantiert zu genau 92 € verkauft',
                  'Der Stop-Loss löst aus und verkauft zum nächsten verfügbaren Kurs (ca. 80 €)',
                  'Die Order verfällt automatisch spurlos',
                ],
                correct: 1,
                why: 'Bei Erreichen oder Unterschreiten der Stop-Marke wird der Stop-Loss zur unlimitierten Market-Order (~80 €).',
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
            {
              type: 'order',
              prompt: 'Bringe die Schritte einer sauberen, kontrollierten Einzelaktien-Order in die richtige Reihenfolge.',
              items: [
                'Haupt-Handelszeit und engen Spread im Orderbuch prüfen',
                'Maximalen Kaufpreis per Limit-Kauforder festlegen',
                'Ausführung der Kauforder im Depot abwarten',
                'Passenden Stop-Loss zur Verlustbegrenzung platzieren',
              ],
              hints: ['Erst Spread & Einstieg per Limit prüfen, erst nach dem Kauf folgt der Stop-Loss.'],
            },
          ],
        }),
      },
      {
        id: 'sf-l4',
        title: 'Zinseszins, Diversifikation & Psychologie',
        goal: 'Exponentielles Wachstum berechnen und psychologische Börsenfallen wie FOMO und Verlustaversion vermeiden.',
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
            {
              title: 'Verlustaversion & Dispositionseffekt: Unser Gehirn als Gegner',
              text: 'Psychologen (Kahneman & Tversky) zeigten: Die **Verlustaversion** sorgt dafür, dass uns ein Verlust von `500 €` etwa **doppelt so stark schmerzt**, wie uns ein Gewinn von `500 €` freut! Das führt oft zum **Dispositionseffekt**: Gute Gewinner-Aktien werden viel zu früh verkauft („sicher ist sicher“), während schwache Verlierer-Aktien endlos gehalten werden, um keinen Verlust eingestehen zu müssen.',
              analogy: 'Wie beim Gärtnern: Man reißt versehentlich die blühenden Blumen aus und gießt weiter das Unkraut.',
              takeaway: 'Feste Regeln (Sparplan, schriftliche Checkliste, selten ins Depot schauen) schlagen Bauchgefühl.',
              check: {
                type: 'choice',
                q: 'Was beschreibt der sogenannte **Dispositionseffekt** bei Privatanlegern?',
                options: [
                  'Gewinner werden zu früh verkauft, Verlierer aus Angst vor der Verlust-Realisierung zu lange gehalten',
                  'Man investiert immer nur in festverzinsliche Staatsanleihen',
                  'Man vergisst seinen Freistellungsauftrag bei der Bank',
                ],
                correct: 0,
                why: 'Aus Verlustaversion realisieren viele Anleger Gewinne vorschnell und sitzen Verlustpositionen endlos aus.',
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
            {
              type: 'estimate',
              prompt: 'Wie viele Jahre dauert die Verdopplung deines Kapitals nach der **72er-Regel** bei `8 %` Jahresrendite?',
              min: 2,
              max: 24,
              step: 1,
              unit: 'Jahre',
              answer: 9,
              tolerance: 1,
              hints: ['Teile `72` durch `8`.'],
              explain: '`72 / 8 = 9 Jahre` bis zur Verdopplung.',
            },
          ],
        }),
      },
      {
        id: 'sf-l2c',
        title: 'Kennzahlen lesen: KGV, Dividendenrendite & TER-Kosten',
        goal: 'Aktienbewertungen über KGV und Dividendenrendite richtig einordnen sowie ETF-Kosten (TER & Tracking Difference) vergleichen.',
        set: makeSet('sf-l2c-set', now, {
          kind: 'general',
          topic: 'Börsenkennzahlen: KGV, Dividende & TER',
          intro: 'Ist eine 20-€-Aktie billiger als eine 400-€-Aktie? Erst Kennzahlen verraten, was du für dein Geld wirklich bekommst.',
          style: 'discovery',
          hook: {
            title: 'Erst einschätzen: Welche Aktie ist günstiger?',
            text: 'Aktie A kostet an der Börse **25 €**, Aktie B kostet **250 €**. Welche der beiden Aktien ist allein anhand dieser Preise günstiger bewertet?',
            analogy: 'Eine Pizza in 100 winzige Stücke geschnitten kostet pro Stück weniger als eine halbe Pizza — ohne zu wissen, wie groß der Gewinn pro Stück ist, sagt der Einzelpreis nichts aus!',
            check: {
              type: 'choice',
              q: 'Was lässt sich allein aus dem Stückpreis (`25 €` vs. `250 €`) über die Bewertung sagen?',
              options: [
                'Gar nichts — erst der Vergleich zum Gewinn je Aktie (KGV) zeigt die Bewertung',
                'Aktie A ist garantiert 10× günstiger bewertet',
                'Aktie B ist immer eine bessere Firma',
              ],
              correct: 0,
              why: 'Der nackte Aktienkurs hängt nur davon ab, in wie viele Stücke das Unternehmen geteilt wurde — entscheidend ist das Verhältnis zum Gewinn!',
            },
          },
          bites: [
            {
              title: 'Das KGV (Kurs-Gewinn-Verhältnis) richtig lesen',
              text: 'Das **KGV** (englisch *P/E Ratio*) lautet `Aktienkurs / Gewinn je Aktie`. Kostet eine Aktie `120 €` und verdient `8 €` pro Jahr, ist das KGV `15` — du zahlst also das 15-Fache eines Jahresgewinns. Wichtig: Vergleiche KGVs immer innerhalb **derselben Branche**! Schnell wachsende Tech-Firmen haben oft ein höheres KGV (z. B. 25–35) als stabile Versorger oder Banken (z. B. 8–14).',
              analogy: 'Wie beim Kauf einer vermieteten Wohnung: Ein Kaufpreis vom 15-Fachen der Jahresmiete ist deutlich günstiger als das 40-Fache.',
              pitfall: 'Ein extrem niedriges KGV (z. B. `4`) ist kein automatisches Schnäppchen — manchmal erwartet der Markt schlicht einbrechende Zukunftsgewinne!',
              takeaway: 'KGV = `Kurs / Gewinn je Aktie` — immer im Branchen- und Wachstumsvergleich deuten.',
              check: {
                type: 'choice',
                q: 'Eine Aktie kostet `100 €` und erwirtschaftet `5 €` Gewinn je Aktie. Wie hoch ist ihr KGV?',
                options: ['5', '20', '50'],
                correct: 1,
                why: '`100 € / 5 € = 20` Jahresgewinne.',
              },
            },
            {
              title: 'Dividendenrendite & die Dividenden-Falle',
              text: 'Die **Dividendenrendite** misst die jährliche Gewinnausschüttung im Verhältnis zum Kurs: `Dividende / Aktienkurs · 100 %`. Achtung vor der **Dividenden-Falle**: Blinkt irgendwo eine traumhafte Dividendenrendite von `11 %`, ist die Firma oft gar nicht besonders spendabel — sondern ihr Kurs ist bereits halbiert worden und die nächste Dividende droht gestrichen zu werden! Zudem sinkt der Kurs am Ausschüttungstag (Ex-Tag) rechnerisch genau um die Dividende.',
              pitfall: 'Dividenden sind kein „geschenktes Gratis-Geld“ — sie werden direkt aus dem Unternehmensvermögen entnommen (Kurssprung nach unten am Ex-Tag).',
              takeaway: 'Lieber solide, nachhaltige Dividenden (2–4 %) aus stabilen Gewinnen als lockende 10-%-Krisenwerte.',
              check: {
                type: 'tf',
                statement: 'Eine außergewöhnlich hohe Dividendenrendite von über 10 % ist immer ein sicheres Zeichen für ein kerngesundes Unternehmen.',
                answer: false,
                why: 'Im Gegenteil! Oft steckt dahinter ein stark abgestürzter Aktienkurs — eine klassische Dividenden-Falle.',
              },
            },
            {
              title: 'TER & Tracking Difference bei ETFs',
              text: 'Bei ETFs zählt statt des KGVs einer Einzelfirma vor allem die Kosteneffizienz: Die **TER** zeigt die ausgewiesenen jährlichen Gebühren (z. B. `0,20 %`). Noch genauer ist die **Tracking Difference (TD)**: Sie misst, wie viel Rendite der ETF am Jahresende tatsächlich gegenüber seinem Index verloren (oder durch optimierte Besteuerung/Wertpapierleihe sogar gewonnen) hat.',
              analogy: 'TER ist der Preis auf dem Etikett; Tracking Difference ist das, was am Ende wirklich auf der Kassenquittung steht.',
              takeaway: 'Achte bei Welt-ETFs auf eine niedrige TER (`≤ 0,25 %`) und eine kleine, stabile Tracking Difference.',
              check: {
                type: 'choice',
                q: 'Was misst die **Tracking Difference** eines Index-ETFs?',
                options: [
                  'Die tatsächliche Renditeabweichung zwischen ETF und seinem Vergleichsindex',
                  'Die Anzahl der Mitarbeiter des Fondsanbieters',
                  'Den höchsten Tageskurs der letzten 10 Jahre',
                ],
                correct: 0,
                why: 'Die Tracking Difference zeigt die echte Gesamt-Abweichung zum Index inklusive aller realen Kosten und Erträge.',
              },
            },
          ],
          figures: [
            {
              caption: 'Drei beispielhafte Aktien im Kennzahlen-Vergleich: Ein niedriges KGV allein macht noch kein Schnäppchen.',
              diagram: {
                type: 'table',
                title: 'Kennzahlen im Praxis-Vergleich',
                headers: ['Typ', 'KGV', 'Dividende', 'Einordnung'],
                rows: [
                  ['Wachstums-Tech', '30', '0,5 %', 'Gewinn wird ins Wachstum reinvestiert'],
                  ['Solider Konsumwert', '16', '3,0 %', 'Ausgewogene Bewertung & stabile Ausschüttung'],
                  ['Krisen-Konzern', '6', '11,0 %', 'Warnsignal: mögliche Dividenden-Falle!'],
                ],
              },
            },
          ],
          example: {
            problem: 'Eine Aktie steht bei `120 €`, erzielt `8 €` Gewinn je Aktie und schüttet `3 €` Dividende aus. Berechne KGV und Dividendenrendite.',
            steps: [
              'KGV: `120 € / 8 € = 15`.',
              'Dividendenrendite: `(3 € / 120 €) · 100 % = 2,5 %`.',
              'Ausschüttungsquote: `3 € / 8 € = 37,5 %` des Gewinns — gesund und nachhaltig finanzierbar!',
            ],
            answer: '`KGV = 15`, `Dividendenrendite = 2,5 %`.',
          },
          labs: [
            {
              type: 'formula',
              title: 'KGV-Bewertungsrechner',
              expr: 'p / g',
              vars: [
                { name: 'p', label: 'Aktienkurs', min: 10, max: 400, step: 5, value: 120, unit: '€' },
                { name: 'g', label: 'Gewinn je Aktie', min: 1, max: 30, step: 0.5, value: 8, unit: '€' },
              ],
              result: { label: 'KGV (Jahresgewinne)', unit: '×' },
              ask: 'Teste, wie stark das KGV steigt, wenn der Kurs gleich bleibt, der Gewinn aber von 8 € auf 4 € einbricht!',
            },
          ],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              problem: 'Eine Aktie notiert bei `90 €` und erzielt `6 €` Gewinn je Aktie. Wie hoch ist das **KGV**?',
              answer: { type: 'number', value: '15', tolerance: 0.1 },
              hints: ['Teile den Aktienkurs durch den Gewinn je Aktie.'],
              steps: ['`90 / 6 = 15`'],
            },
            {
              type: 'calc',
              problem: 'Bei einem Aktienkurs von `80 €` zahlt das Unternehmen `2,40 €` Dividende. Wie hoch ist die **Dividendenrendite** in Prozent?',
              answer: { type: 'number', value: '3', tolerance: 0.1 },
              hints: ['Rechne `(2,40 / 80) * 100`.'],
              steps: ['`2,40 / 80 · 100 = 3 %`'],
            },
            {
              type: 'sheet',
              prompt: 'Berechne für diese zwei Unternehmen jeweils das KGV (`Kurs / Gewinn`) und die Dividendenrendite in % (`Dividende / Kurs * 100`).',
              rows: [
                ['Firma', 'Kurs (€)', 'Gewinn (€)', 'Dividende (€)', 'KGV', 'Div.-Rendite (%)'],
                ['Solida AG', '100', '5', '3', '', ''],
                ['Metro AG', '60', '4', '2.4', '', ''],
              ],
              expect: { E2: '20', F2: '3', E3: '15', F3: '4' },
              hints: ['Spalte E = `B / C`, Spalte F = `D / B * 100`.'],
              explain: 'Solida: KGV `20`, Dividende `3 %`; Metro: KGV `15`, Dividende `4 %`.',
            },
            {
              type: 'spotError',
              prompt: 'Welcher Denkfehler steckt in diesem Aktien-Vergleich?',
              steps: [
                'Aktie A kostet 20 € und macht 0,50 € Gewinn je Aktie (KGV = 40).',
                'Aktie B kostet 200 € und macht 16 € Gewinn je Aktie (KGV = 12,5).',
                'Weil 20 € viel weniger sind als 200 €, ist Aktie A eindeutig viel günstiger bewertet.',
              ],
              errorIndex: 2,
              fixes: [
                'Entscheidend ist das **KGV**, nicht der nackte Stückpreis: Bei Aktie B zahlst du nur 12,5 Jahresgewinne statt 40!',
                'Eine Aktie darf höchstens 100 € kosten.',
                'Gewinn je Aktie spielt für die Bewertung keine Rolle.',
              ],
              correctFix: 0,
              hints: ['Vergleiche, wie viele Jahresgewinne du bei A vs. B bezahlst!'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die Fragen der jeweils passenden Kennzahl zu.',
              groups: ['KGV', 'Dividendenrendite', 'TER / Tracking Difference'],
              items: [
                { text: 'Wie viele Jahresgewinne bezahle ich beim aktuellen Aktienkurs?', group: 0 },
                { text: 'Wie viel Prozent des Kurses fließen jährlich als Ausschüttung zurück?', group: 1 },
                { text: 'Wie viel kosten Verwaltung & Indexabweichung meines ETFs pro Jahr?', group: 2 },
                { text: 'Ist das Unternehmen im Vergleich zu Konkurrenten derselben Branche teuer?', group: 0 },
              ],
              hints: ['Gewinnverhältnis = KGV, Ausschüttung = Dividendenrendite, ETF-Kosten = TER/TD.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sf-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest: Ordertypen, Zinseszins & Kennzahlen',
      intro: 'Prüfe Limit/Stop-Loss, Zinseszins, Börsenpsychologie sowie KGV & Dividendenrendite.',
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
        {
          type: 'calc',
          problem: 'Eine Aktie kostet `144 €` und erwirtschaftet `9 €` Gewinn je Aktie. Wie hoch ist ihr **KGV**?',
          answer: { type: 'number', value: '16', tolerance: 0.1 },
          hints: ['Teile `144` durch `9`.'],
          steps: ['`144 / 9 = 16`'],
        },
      ],
    }),
  };

  const rebalancingFlowDiagram = {
    type: 'flow' as const,
    title: 'Jährliches Rebalancing in 4 Schritten',
    steps: ['Zielquote festlegen', 'Ist-Anteile prüfen', 'Abweichung berechnen', 'Per Sparrate ausgleichen'],
  };

  const s3: Stage = {
    id: 'sf-s3',
    name: 'Stufe 3: Portfolio-Praxis, Steuern & Strategie',
    goal: 'Einen langfristigen Sparplan und eine passende Asset-Allocation aufsetzen, Rebalancing anwenden sowie Gebühren-, Steuer- und Anleger-Fallen vermeiden.',
    sheet: `# Börse Stufe 3 – Spickzettel

- **ETF-Sparplan & Cost-Average-Effekt:** Automatisch monatlich investieren — bei tiefen Kursen kaufst du automatisch mehr Anteile, ohne Market-Timing-Stress
- **Rebalancing:** Einmal pro Jahr (oder ab > 5 Prozentpunkten Abweichung) zurück zur Zielquote — ideal steuerschonend per **Cashflow-Rebalancing** (Sparrate lenken)
- **Notgroschen zuerst:** **3–6 Monatsausgaben** jederzeit verfügbar auf Tagesgeld; Aktien-ETFs nur für Geld mit **≥ 10–15 Jahren** Horizont!
- **Asset-Allocation & Core-Satellite:** Verhältnis risikoarm (Tagesgeld/Anleihen) zu risikoreich (Welt-ETF) bestimmt dein Crash-Risiko; max. 10–20 % für Satellites
- **Kosten & Steuern:** Ausgabeaufschlag (\`3–5 %\`) & teure Kleinorders meiden; Freistellungsauftrag / Steuerstundung nutzen
- **Anleger-Fallen:** Kein **Home Bias**, kein **Overtrading** („Hin und her macht Taschen leer“), kein **Market Timing** und niemals auf „garantierte 30-%-Tipps“ hereinfallen!`,
    lessons: [
      {
        id: 'sf-l5',
        title: 'Sparplan, Cost-Average-Effekt & Rebalancing',
        goal: 'Einen automatisierten ETF-Sparplan verstehen, den Cost-Average-Effekt realistisch einordnen und Rebalancing berechnen.',
        set: makeSet('sf-l5-set', now, {
          kind: 'general',
          topic: 'Sparplan, Cost-Average & Rebalancing',
          intro: 'Wie bauen die meisten Privatanleger ganz ohne Börsen-Stress Vermögen auf? Mit Automatik statt Bauchgefühl.',
          style: 'discovery',
          hook: {
            title: 'Erst schätzen: Durchschnittspreis im Sparplan',
            text: 'Du steckst jeden Monat fest **200 €** in denselben ETF. Im 1. Monat steht er bei **100 €** (du bekommst 2 Anteile). Im 2. Monat fällt er auf **50 €** (du bekommst 4 Anteile). Du hast `400 €` für `6` Anteile gezahlt — wie hoch ist dein durchschnittlicher Kaufpreis pro Anteil?',
            analogy: 'Im Sonderangebot bekommst du fürs gleiche Budget automatisch doppelt so viele Stücke!',
            check: {
              type: 'estimate',
              q: 'Durchschnittlicher Kaufpreis (`400 € / 6 Anteile`, statt einfachem Kursmittel 75 €):',
              min: 50,
              max: 100,
              step: 0.5,
              unit: '€',
              answer: 66.7,
              tolerance: 3,
              why: '`400 € / 6 = 66,67 €` pro Anteil — deutlich günstiger als der einfache Kurs-Durchschnitt `75 €`!',
            },
          },
          bites: [
            {
              title: 'Automatisierter ETF-Sparplan: Disziplin auf Autopilot',
              text: 'Bei einem **ETF-Sparplan** bucht dein Broker jeden Monat automatisch einen festen Betrag (z. B. `100 €` oder `250 €`) ab und kauft Anteile — oft sogar kostenlos und auf Bruchteile genau. Der größte Nutzen ist psychologisch: Du investierst weiter, auch wenn die Nachrichten düster klingen, und grübelst nicht monatelang auf den „perfekten Einstiegstag“.',
              analogy: 'Wie Zähneputzen oder Miete per Dauerauftrag: Gute Gewohnheiten laufen ohne tägliche Willenskraft.',
              takeaway: 'Ein automatischer Sparplan macht dich unabhängig von Tageslaunen und Schlagzeilen.',
              check: {
                type: 'tf',
                statement: 'Für einen ETF-Sparplan braucht man zwingend mehrere zehntausend Euro Startkapital auf einmal.',
                answer: false,
                why: 'Nein! Viele Broker erlauben ETF-Sparpläne bereits ab `25 €` pro Monat inklusive Bruchstücken.',
              },
            },
            {
              title: 'Cost-Average-Effekt: Psychologischer Turbo, kein Zaubertrick',
              text: 'Durch gleiche monatliche Raten kaufst du bei niedrigen Kursen automatisch **mehr** Anteile und bei hohen Kursen **weniger** — das heißt **Cost-Average-Effekt** (Durchschnittskosteneffekt). Wichtige ehrliche Einordnung: Hast du bereits eine große Einmalsumme auf dem Konto, schneidet sofortiges Investieren historisch oft etwas besser ab (weil das Geld länger arbeitet). Für laufendes monatliches Gehalt und ruhige Nerven ist der Sparplan aber ideal!',
              pitfall: 'Der Cost-Average-Effekt schützt *nicht* vor Verlusten, wenn ein schlechter Einzeltitel dauerhaft Richtung Null fällt.',
              takeaway: 'Sparplan hilft gegen Timing-Angst und nutzt Kursschwankungen bei breiten Markt-ETFs gelassen aus.',
              check: {
                type: 'choice',
                q: 'Was passiert bei einer festen monatlichen Sparrate von `200 €`, wenn der Kurs deines Welt-ETFs vorübergehend um 20 % fällt?',
                options: [
                  'Du kaufst für dieselben 200 € automatisch mehr ETF-Anteile als vorher',
                  'Dein Sparplan wird von der Börse dauerhaft gesperrt',
                  'Du kaufst automatisch weniger Anteile',
                ],
                correct: 0,
                why: 'Bei tieferem Stückpreis reicht dein festes Budget für mehr Anteile — das senkt den durchschnittlichen Einstandspreis.',
              },
            },
            {
              title: 'Rebalancing in der Praxis: Cashflow- statt Verkaufs-Stress',
              text: 'Laufen Aktien jahrelang stark, wächst dein Aktienanteil schnell über deine geplante Zielquote hinaus (z. B. von `70 %` auf `82 %`) — dein Risiko steigt unbemerkt! Beim **Rebalancing** stellst du einmal pro Jahr die Zielquote wieder her. Besonders schlau bei kleinen und mittleren Depots ist **Cashflow-Rebalancing**: Du lenkst einfach neue Sparraten gezielt in den zurückgebliebenen Baustein, ganz ohne Anteile zu verkaufen und Steuern auszulösen!',
              analogy: 'Statt Wasser aus dem volleren Eimer abzuschöpfen, füllst du beim nächsten Nachgießen einfach den leereren Eimer auf.',
              takeaway: 'Einmal im Jahr (oder ab > 5 Prozentpunkten Abweichung) rebalancieren — bevorzugt über frisches Geld.',
              check: {
                type: 'choice',
                q: 'Welchen Vorteil hat **Cashflow-Rebalancing** gegenüber dem Verkauf von Gewinner-Anteilen?',
                options: [
                  'Es vermeidet unnötige Verkaufsgebühren und vorzeitige Steuern auf Gewinne',
                  'Es verdoppelt die jährliche Dividende sofort',
                  'Man muss sich keine Zielquote mehr überlegen',
                ],
                correct: 0,
                why: 'Indem du frische Sparraten in den untergewichteten Teil lenkst, stellst du die Balance steuer- und kostenschonend her.',
              },
            },
          ],
          figures: [
            {
              caption: 'Ein einfacher Jahresrhythmus hält dein Portfolio diszipliniert auf Kurs.',
              diagram: {
                type: 'cycle',
                title: 'Sparplan & Rebalancing im Jahresrhythmus',
                steps: [
                  'Monatlich automatisch besparen',
                  'Kursschwankungen gelassen laufen lassen',
                  'Einmal pro Jahr Gewichtung prüfen',
                  'Zielquote per Sparrate wiederherstellen',
                ],
              },
            },
          ],
          example: {
            problem: 'Zwei Monate lang fließen je `300 €` in deinen ETF: Monat 1 Kurs `100 €` (`3` Anteile), Monat 2 Kurs `60 €` (`5` Anteile). Berechne deinen Durchschnittspreis.',
            steps: [
              'Gesamt investiert: `300 € + 300 € = 600 €`.',
              'Erworbene Anteile: `3 + 5 = 8 Anteile`.',
              'Durchschnittlicher Einstandspreis: `600 € / 8 = 75 €` (unter dem einfachen Kursmittel `80 €`).',
            ],
            answer: '`8 Anteile` zum Schnitt von **`75 €`**.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Sparplan-Wachstumsrechner (näherungsweise)',
              expr: 'm * 12 * (((1 + r / 100) ^ t - 1) / (r / 100))',
              vars: [
                { name: 'm', label: 'Monatliche Sparrate', min: 50, max: 1000, step: 25, value: 200, unit: '€' },
                { name: 'r', label: 'Rendite / Jahr', min: 1, max: 10, step: 0.5, value: 7, unit: '%' },
                { name: 't', label: 'Laufzeit', min: 1, max: 35, step: 1, value: 20, unit: 'J.' },
              ],
              plot: 't',
              result: { label: 'Endvermögen (ca.)', unit: '€' },
              ask: 'Vergleiche 10 Jahre vs. 30 Jahre bei 200 € im Monat — achte auf den enormen Zinseszins-Anteil am Ende!',
            },
          ],
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              problem: 'Du investierst zwei Monate lang je `200 €` in einen ETF: Monat 1 zu `100 €` (2 Anteile) und Monat 2 zu `50 €` (4 Anteile). Wie viele Anteile besitzt du insgesamt?',
              answer: { type: 'number', value: '6', tolerance: 0 },
              hints: ['Addiere die Anteile aus beiden Monaten: `200/100 + 200/50`.'],
              steps: ['`2 + 4 = 6 Anteile`'],
            },
            {
              type: 'sheet',
              prompt: 'Dein `10.000 €`-Depot hat die Zielquote `70 %` Aktien / `30 %` Sicherheitsbaustein, steht nach einer Rally aber bei `8.000 €` Aktien und `2.000 €` Cash. Berechne Soll-Werte und Umschichtung!',
              rows: [
                ['Baustein', 'Ist (€)', 'Soll (€)', 'Umschichtung (€)'],
                ['Aktien-ETF (70 %)', '8000', '', ''],
                ['Sicherheit / Cash (30 %)', '2000', '', ''],
              ],
              expect: { C2: '7000', D2: '-1000', C3: '3000', D3: '1000' },
              hints: ['Soll Aktien = `70 %` von 10.000 (`7000`); Umschichtung = `Soll − Ist`.'],
              explain: 'Du schichtest `1.000 €` aus Aktien (`−1000`) in den Sicherheitsbaustein (`+1000`) um.',
            },
            {
              type: 'classify',
              prompt: 'Ordne die Aussagen richtig zu: Cashflow-Rebalancing oder Verkaufs-Rebalancing?',
              groups: ['Cashflow-Rebalancing (über Sparraten)', 'Verkaufs-Rebalancing (Anteile umschichten)'],
              items: [
                { text: 'Frische Sparraten gezielt in den untergewichteten Baustein lenken', group: 0 },
                { text: 'Vermeidet unnötige Verkaufssteuern beim Vermögensaufbau', group: 0 },
                { text: 'Nötig bei sehr großen Depots, wenn die Monatsrate Abweichungen nicht mehr ausgleicht', group: 1 },
                { text: 'Verkauft einen Teil des stark gestiegenen Bausteins', group: 1 },
              ],
              hints: ['Frisches Geld lenken = Cashflow; Anteile aktiv abbauen = Verkauf.'],
            },
            {
              type: 'spotError',
              prompt: 'Welcher Mythos über den Cost-Average-Effekt stimmt hier nicht?',
              steps: [
                'Ich richte einen monatlichen Sparplan auf einen weltweiten ETF ein.',
                'Bei schwankenden Kursen kaufe ich in günstigen Monaten automatisch mehr Anteile.',
                'Dadurch garantiert der Cost-Average-Effekt immer mehr Rendite als eine Einmalanlage und schließt jedes Verlustrisiko aus.',
              ],
              errorIndex: 2,
              fixes: [
                'Der Cost-Average-Effekt eliminiert **kein** Verlustrisiko — und bei einer vorhandenen Einmalsumme ist sofortiges Investieren statistisch oft sogar leicht im Vorteil.',
                'Ein Sparplan funktioniert nur bei Gold.',
                'Bei fallenden Kursen kauft ein Sparplan immer null Anteile.',
              ],
              correctFix: 0,
              hints: ['Kann ein Sparplan das allgemeine Marktrisiko komplett auf Null setzen?'],
            },
            makeLabelTask(
              'Beschrifte die 4 Schritte eines disziplinierten Rebalancings.',
              rebalancingFlowDiagram,
              [0, 1, 2, 3],
              ['Erst Zielquote kennen, dann Ist-Zustand prüfen, Abweichung berechnen und ausgleichen.'],
              'Ablauf: Zielquote festlegen → Ist-Anteile prüfen → Abweichung berechnen → Per Sparrate ausgleichen.',
            ),
          ],
        }),
      },
      {
        id: 'sf-l6',
        title: 'Notgroschen, Risikoprofil & Asset-Allocation',
        goal: 'Notgroschen bemessen, Anlagehorizonte sauber trennen und eine zum eigenen Nervenkostüm passende Asset-Allocation wählen.',
        set: makeSet('sf-l6-set', now, {
          kind: 'general',
          topic: 'Notgroschen & Asset-Allocation',
          intro: 'Bevor der erste Euro an die Börse geht, braucht dein Finanzhaus ein stabiles Fundament — sonst wankt es im ersten Sturm.',
          style: 'discovery',
          hook: {
            title: 'Erst einschätzen: Geld für die Kaution in 14 Monaten',
            text: 'In genau **14 Monaten** brauchst du sicher `5.000 €` für deinen Umzug und deine Mietkaution. Ist ein weltweiter Aktien-ETF dafür der richtige Parkplatz?',
            analogy: 'Wer kurz vor dem Start seiner Reise das Ticket-Geld auf ein Pferderennen setzt, steht bei Regen ohne Ticket da.',
            check: {
              type: 'choice',
              q: 'Wo parkst du Geld, das du garantiert in 14 Monaten brauchst?',
              options: [
                'Auf einem jederzeit verfügbaren Tagesgeldkonto / kurzlaufenden Festgeld',
                'Zu 100 % in einem volatilen Aktien-ETF',
                'In einer einzelnen Tech-Aktie',
              ],
              correct: 0,
              why: 'Aktien können innerhalb eines Jahres −30 % fallen! Kurzfristig benötigtes Geld gehört sicher auf Tagesgeld.',
            },
          },
          bites: [
            {
              title: 'Erst der Notgroschen, dann die Börse',
              text: 'Die eiserne Regel jeder soliden Geldanlage lautet: Zuerst baust du dir einen **Notgroschen** von **3 bis 6 Monatsausgaben** auf einem täglich verfügbaren Tagesgeldkonto auf (und tilgst teure Konsumschulden wie Dispo-Kredite!). In Aktien-ETFs fließt nur Geld, auf das du mindestens **10 bis 15 Jahre** sicher verzichten kannst — so zwingt dich keine kaputte Waschmaschine zum Verkauf mitten im Crash.',
              analogy: 'Wie ein Sicherheitsseil beim Klettern: Du steigst erst höher, wenn das Fundament sicher verankert ist.',
              takeaway: 'Notgroschen (3–6 Monatsausgaben) + langer Horizont (≥ 10–15 Jahre) schützen vor Zwangsverkäufen.',
              check: {
                type: 'tf',
                statement: 'Geld, das in zwei Jahren fest für ein Auto benötigt wird, sollte vollständig in Aktien-ETFs angelegt werden.',
                answer: false,
                why: 'Zwei Jahre sind viel zu kurz für Aktien — ein zwischenzeitlicher Crash könnte dein Budget empfindlich kürzen.',
              },
            },
            {
              title: 'Asset-Allocation: Der wichtigste Hebel für dein Risiko',
              text: 'Unter **Asset-Allocation** versteht man die Aufteilung deines Vermögens auf **risikoreiche** Bausteine (z. B. Welt-Aktien-ETFs für langfristige Rendite) und **risikoarme** Bausteine (z. B. Tagesgeld oder kurzlaufende sichere Staatsanleihen als Stabilitätsanker). Entscheidend für deine Quote (z. B. `80/20`, `60/40` oder `100/0`) ist dein **persönlicher Stresstest**: Rechne aus, wie viel Euro Buchverlust ein `−40 %`-Aktiencrash bedeutet — schläfst du damit noch ruhig?',
              pitfall: 'Viele überschätzen im ruhigen Aufschwung ihre Risikotoleranz — erst im echten Crash zeigt sich, ob `100 %` Aktien zu viel waren.',
              takeaway: 'Die Aufteilung zwischen Aktien und Sicherheitsbaustein steuert dein Risiko stärker als die Wahl einzelner Aktien.',
              check: {
                type: 'choice',
                q: 'Du hast `20.000 €` im Verhältnis `50 %` Aktien-ETF / `50 %` Tagesgeld angelegt. Der Aktienmarkt stürzt um `−40 %` ab. Um wie viel Prozent fällt dein **Gesamtvermögen** ungefähr?',
                options: ['−40 %', '−20 %', '−5 %'],
                correct: 1,
                why: 'Nur die Hälfte (`10.000 €`) steckt in Aktien und verliert `40 %` (`−4.000 €`) — auf `20.000 €` gesamt sind das genau `−20 %`!',
              },
            },
            {
              title: 'Core-Satellite-Strategie: Solides Fundament plus kleine Spielwiese',
              text: 'Du möchtest neben einem vernünftigen Welt-ETF trotzdem einzelne Lieblingsfirmen oder Branchen ausprobieren? Dann hilft die **Core-Satellite-Strategie**: **80–90 %** bilden den breiten, günstigen Kern (*Core*, z. B. Welt-ETF), und höchstens **10–20 %** dienen als klar abgegrenzte Satelliten (*Satellites*) für Einzelaktien oder Themen. So bleibt dein Vermögensaufbau stabil, auch wenn eine einzelne Wette nicht aufgeht.',
              analogy: 'Wie bei gesunder Ernährung: 85 % vollwertige Basis, maximal 15 % süße Experimente.',
              takeaway: 'Core (breiter Welt-ETF) sichert den Erfolg, kleine Satellites stillen den Entdeckerdrang ohne Klumpenrisiko.',
              check: {
                type: 'choice',
                q: 'Was bildet in der **Core-Satellite-Strategie** den großen Kern (Core) des Portfolios?',
                options: [
                  'Ein breit gestreuter, kostengünstiger Welt-Aktien-ETF',
                  'Eine einzige spekulative Nebenwert-Aktie',
                  'Kurzfristige Hebel-Zertifikate',
                ],
                correct: 0,
                why: 'Der Core (80–90 %) besteht aus einem breiten, günstigen Markt-ETF als stabilem Fundament.',
              },
            },
          ],
          figures: [
            {
              caption: 'Beispielhafte Vermögensaufteilung: 70 % Welt-ETF als Core, 20 % Sicherheitsbaustein, 10 % Satellites.',
              diagram: {
                type: 'pie',
                title: 'Beispielhafte Asset-Allocation (Core-Satellite)',
                unit: '%',
                slices: [
                  { label: 'Welt-ETF (Core)', value: 70 },
                  { label: 'Tagesgeld / Sichere Anleihen', value: 20 },
                  { label: 'Einzelaktien (Satellites)', value: 10 },
                ],
              },
            },
          ],
          example: {
            problem: 'Bei `20.000 €` Vermögen wählst du `75 %` Aktien-ETF (`15.000 €`) und `25 %` Tagesgeld (`5.000 €`). Wie stark trifft dich ein `−40 %`-Aktiencrash?',
            steps: [
              'Aktienverlust: `15.000 € · 0,40 = 6.000 €` Buchverlust (Aktien sinken auf `9.000 €`).',
              'Tagesgeld bleibt stabil bei `5.000 €`.',
              'Gesamtvermögen im Crash: `9.000 € + 5.000 € = 14.000 €` (entspricht `−30 %` statt `−40 %`).',
            ],
            answer: 'Temporärer Buchverlust `6.000 €` (`−30 %` gesamt) bei `5.000 €` sofort verfügbarer Reserve.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Crash-Stresstest für deine Aktienquote',
              expr: 'v * (q / 100) * (c / 100)',
              vars: [
                { name: 'v', label: 'Gesamtvermögen', min: 2000, max: 100000, step: 1000, value: 20000, unit: '€' },
                { name: 'q', label: 'Aktienquote', min: 10, max: 100, step: 5, value: 70, unit: '%' },
                { name: 'c', label: 'Aktien-Crash', min: 10, max: 60, step: 5, value: 40, unit: '%' },
              ],
              result: { label: 'Temporärer Buchverlust', unit: '€' },
              ask: 'Spiele verschiedene Aktienquoten q durch und prüfe, bei welchem Euro-Minus du im Ernstfall noch ruhig schläfst!',
            },
          ],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              problem: 'Deine monatlichen Fixkosten betragen `1.600 €`. Wie hoch ist ein solider Notgroschen in Höhe von **4 Monatsausgaben** in Euro?',
              answer: { type: 'number', value: '6400', tolerance: 1 },
              hints: ['Multipliziere `1600 * 4`.'],
              steps: ['`1.600 € · 4 = 6.400 €`'],
            },
            {
              type: 'calc',
              problem: 'Dein `25.000 €`-Depot besteht zu `60 %` aus Aktien (`15.000 €`) und zu `40 %` aus Tagesgeld. Der Aktienmarkt fällt um `30 %`. Wie hoch ist der temporäre Buchverlust in Euro?',
              answer: { type: 'number', value: '4500', tolerance: 1 },
              hints: ['Nur die `15.000 €` Aktien fallen um `30 %` (`15000 * 0,30`).'],
              steps: ['`15.000 € · 0,30 = 4.500 €`'],
            },
            {
              type: 'scenario',
              prompt: 'Du startest mit `12.000 €` Erspartem (monatliche Ausgaben `1.500 €`) und hast noch keinen Notgroschen. Plane deinen Aufbau in 2 Entscheidungen!',
              start: 's1',
              nodes: [
                {
                  id: 's1',
                  text: 'Auf deinem Girokonto liegen 12.000 €. Dein Notgroschen steht noch bei 0 €, und in 1 Jahr planst du sicher 2.000 € für eine Weiterbildung. Was tust du zuerst?',
                  choices: [
                    { text: 'Ich lege 6.000 € (4 Monatsausgaben) + 2.000 € für die Weiterbildung sicher aufs Tagesgeld und investiere die übrigen 4.000 € langfristig.', next: 's2_ok', score: 2, feedback: 'Lehrbuchmäßig! Notgroschen und kurzfristiges Ziel sind sicher getrennt vom Aktienrisiko.' },
                    { text: 'Ich stecke sofort alle 12.000 € in einen Aktien-ETF — im Notfall verkaufe ich halt schnell.', next: 's2_bad', score: 0, feedback: 'Gefährlich: Trifft der Notfall zusammen mit einem Börsencrash, musst du mit heftigem Verlust verkaufen!' },
                  ],
                },
                {
                  id: 's2_ok',
                  text: 'Jetzt möchtest du die 4.000 € langfristig (20 Jahre) anlegen und interessierst dich auch für eine Einzelaktie. Wie teilst du auf?',
                  choices: [
                    { text: 'Core-Satellite: 3.500 € in einen günstigen Welt-ETF und max. 500 € in die Einzelaktie.', next: 'e_top', score: 2, feedback: 'Hervorragend! Stabiler Core mit kleinem, kontrolliertem Satellite.' },
                    { text: 'Alles (4.000 €) in die eine Einzelaktie, weil sie letztes Jahr stark gestiegen ist.', next: 'e_mid', score: 0, feedback: 'Hohes Klumpenrisiko — besser auf einen breiten Welt-ETF als Kern setzen.' },
                  ],
                },
                {
                  id: 's2_bad',
                  text: 'Ein halbes Jahr später fällt die Börse um −25 % und dein Laptop sowie das Auto gehen gleichzeitig kaputt. Was lernst du?',
                  choices: [
                    { text: 'Künftig halte ich immer erst 3–6 Monatsausgaben auf Tagesgeld, bevor ich in Aktien investiere.', next: 'e_mid', score: 2, feedback: 'Wichtige Erkenntnis! Ein Notgroschen ist der beste Schutz gegen Zwangsverkäufe im Tief.' },
                    { text: 'Ich nehme einfach einen teuren 14-%-Dispokredit auf, um die Aktien zu halten.', next: 'e_low', score: 0, feedback: '14 % sichere Schuldzinsen fressen jede erwartete Aktienrendite auf!' },
                  ],
                },
                { id: 'e_top', text: 'Perfekte Finanzarchitektur! Notgroschen, Zeithorizont und Core-Satellite greifen sauber ineinander.', choices: [] },
                { id: 'e_mid', text: 'Gute Richtung — trenne kurzfristige Rücklagen stets klar vom langfristigen Aktien-Core.', choices: [] },
                { id: 'e_low', text: 'Merke: Erst teure Schulden meiden & Notgroschen füllen, erst danach langfristiges Kapital an die Börse bringen.', choices: [] },
              ],
              hints: ['Trenne Notgroschen & kurzfristige Ausgaben strikt vom langfristigen Welt-ETF.'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jedes Sparziel dem passenden Anlagebaustein zu.',
              groups: ['Tagesgeld / Geldmarkt (sicher & kurzfristig)', 'Welt-Aktien-ETF (Core · ≥ 10–15 J.)', 'Satellite (max. 10–20 % Spielwiese)'],
              items: [
                { text: 'Notgroschen für Waschmaschine & Nebenkosten-Nachzahlung', group: 0 },
                { text: 'Altersvorsorge über die nächsten 25 Jahre', group: 1 },
                { text: 'Urlaubsbudget für nächsten Sommer', group: 0 },
                { text: 'Einzelne Lieblings-Tech-Aktie zur Beimischung', group: 2 },
              ],
              hints: ['Kurzfristig/Notfall = Tagesgeld; langfristige Basis = Welt-ETF; Einzelideen = kleiner Satellite.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Planungsfehler bei dieser Vermögensaufteilung.',
              steps: [
                'Tim spart 15.000 € an, um in exakt 9 Monaten einen Gebrauchtwagen zu kaufen.',
                'Er sucht nach einer höheren Rendite als auf dem Tagesgeldkonto.',
                'Deshalb investiert er die kompletten 15.000 € in einen globalen Aktien-ETF.',
              ],
              errorIndex: 2,
              fixes: [
                '9 Monate sind viel zu kurz für Aktien — ein plötzlicher Markteinbruch kann das Autogeld genau zum Kaufzeitpunkt um 20–30 % schrumpfen!',
                'Ein Welt-ETF darf nur für Summen ab 100.000 € genutzt werden.',
                'Gebrauchtwagen lassen sich immer direkt mit ETF-Anteilen bezahlen.',
              ],
              correctFix: 0,
              hints: ['Welcher Mindest-Anlagehorizont gilt für Aktien-ETFs?'],
            },
          ],
        }),
      },
      {
        id: 'sf-l7',
        title: 'Gebühren, Steuern & typische Anleger-Fallen erkennen',
        goal: 'Versteckte Kostenfresser, Grundprinzipien der Kapitalbesteuerung und klassische Anleger-Fallen souverän umgehen.',
        set: makeSet('sf-l7-set', now, {
          kind: 'general',
          topic: 'Kosten, Steuern & Anleger-Fallen',
          intro: 'Du musst nicht den nächsten Geheimtipp finden — es reicht oft schon, die größten Rendite-Killer konsequent zu vermeiden!',
          style: 'classic',
          hook: {
            title: 'Erst schätzen: Wie viel fressen 2 % Gebühren in 25 Jahren?',
            text: 'Ein Portfolio erzielt **7 %** Brutto-Rendite pro Jahr. Ein teurer Fonds zieht davon jedes Jahr **2 %** Gebühren ab (bleiben `5 %`), während ein günstiger ETF fast voll mit `6,8 %` wächst. Schätze grob: Wie viel Prozent deines potenziellen **Gewinns** über 25 Jahre verlierst du durch die `2 %` Gebühren?',
            analogy: 'Gebühren wirken wie ein umgekehrter Zinseszins: Jeder heute abgezogene Euro fehlt dir die nächsten 25 Jahre lang beim Wachsen!',
            check: {
              type: 'estimate',
              q: 'Anteil des verlorenen Endgewinns über 25 Jahre durch 2 % statt 0,2 % Jahreskosten:',
              min: 5,
              max: 75,
              step: 5,
              unit: '%',
              answer: 40,
              tolerance: 10,
              why: 'Bei `10.000 €` wachsen `6,8 %` auf ~`51.800 €` (+41.800 € Gewinn), `5 %` nur auf ~`33.860 €` (+23.860 € Gewinn) — über **40 % deines Gewinns** gehen verloren!',
            },
          },
          bites: [
            {
              title: 'Kostenfresser: Ausgabeaufschlag, Ordergebühr & Overtrading',
              text: 'Drei Gebühren-Fallen schmälern Renditen massiv: 1) Klassische Bankfonds verlangen oft `3–5 %` **Ausgabeaufschlag** direkt beim Kauf. 2) Feste **Ordergebühren** (z. B. `10 €`) sind bei Mini-Käufen prozentual riesig (`10 €` auf `100 €` = `10 %` Sofortverlust!). 3) **Overtrading** („Hin und her macht Taschen leer“) frisst durch ständiges Kaufen und Verkaufen Spread, Gebühren und vorgezogene Steuern.',
              pitfall: 'Achte nicht nur auf „0 € Ordergebühr“ in der Werbung — prüfe immer auch Spread und laufende TER!',
              takeaway: 'Einmal günstig kaufen und langfristig liegen lassen („Buy & Hold“) schlägt hektisches Umschichten fast immer.',
              check: {
                type: 'choice',
                q: 'Du kaufst Aktien für `200 €` bei einem Broker mit `10 €` fester Ordergebühr. Wie hoch ist dein prozentualer Gebührenverlust direkt beim Kauf?',
                options: ['0,5 %', '2 %', '5 %'],
                correct: 2,
                why: '`10 € / 200 € · 100 = 5 %` — die Aktie muss erst deutlich steigen, bevor du überhaupt bei Null bist!',
              },
            },
            {
              title: 'Steuern auf Kapitalerträge: Freibetrag & Steuerstundung',
              text: 'Auf Kapitalerträge (Dividenden, Zinsen, realisierte Kursgewinne) fallen je nach Land Steuern an: In Deutschland greift die **Abgeltungsteuer** (~`26,375 %` inkl. Soli), aber bis zum jährlichen **Sparer-Pauschbetrag** (`1.000 €` pro Person) bleiben Erträge steuerfrei, wenn du bei deiner Bank einen **Freistellungsauftrag** einrichtest! (In der Schweiz sind private Kursgewinne meist steuerfrei, Dividenden und Zinsen werden als Einkommen versteuert.) Ein wichtiger Hebel überall: der **Steuerstundungseffekt** — wer langfristig hält statt dauernd umzuschichten, lässt unversteuerte Gewinne weiter per Zinseszins wachsen.',
              analogy: 'Steuerstundung wirkt wie ein kostenloser Kredit vom Finanzamt, der jahrzehntelang in deinem Depot mitarbeitet.',
              takeaway: 'Freistellungsauftrag/Steuerregeln deines Landes kennen und durch langfristiges Halten die Steuerstundung nutzen.',
              check: {
                type: 'tf',
                statement: 'Wer seinen ETF einmal pro Monat komplett verkauft und sofort wieder kauft, profitiert maximal vom Steuerstundungseffekt.',
                answer: false,
                why: 'Genau das Gegenteil! Jeder Verkauf mit Gewinn löst sofort Steuern (und Spread) aus und zerstört die Steuerstundung.',
              },
            },
            {
              title: 'Die 4 großen Anleger-Fallen: Home Bias, Market Timing, Herde & Gurus',
              text: 'Vier Fehler kosten Privatanleger am häufigsten viel Geld: **Home Bias** (fast nur Firmen aus dem eigenen Heimatland kaufen statt weltweit zu streuen), **Market Timing** (versuchen, Crashs perfekt vorauszusagen — wer über 20 Jahre nur die 10 besten Börsentage verpasst, halbiert oft seine Rendite!), **Herdenverhalten** (erst kaufen, wenn jeder Nachbar über einen Hype redet) und **Tipp-Gurus** („garantierte 20 % pro Monat ohne Risiko!“ = sicheres Warnsignal für Betrug).',
              pitfall: 'Hohe Renditeversprechen *ohne* Risiko gibt es an den Kapitalmärkten nicht — je sicherer ein „Geheimtipp“ klingt, desto größer die Gefahr.',
              takeaway: 'Weltweit streuen, dauerhaft investiert bleiben, Kosten drücken und „garantierte Traumrenditen“ sofort ignorieren.',
              check: {
                type: 'choice',
                q: 'Was bezeichnet der Begriff **Home Bias** bei der Geldanlage?',
                options: [
                  'Die übermäßige Konzentration des Depots auf Unternehmen aus dem eigenen Heimatland',
                  'Das Kaufen von Immobilien-ETFs im Ausland',
                  'Das automatische Einrichten eines Sparplans von zu Hause aus',
                ],
                correct: 0,
                why: 'Beim Home Bias gewichten Anleger heimische Aktien viel stärker als deren wahren Anteil an der Weltwirtschaft.',
              },
            },
          ],
          figures: [
            {
              caption: 'Typische Rendite-Killer im direkten Vergleich zu bewährten Langfrist-Gewohnheiten.',
              diagram: {
                type: 'compare',
                title: 'Rendite-Killer vs. Erfolgsfaktoren',
                columns: [
                  { title: 'Typische Rendite-Killer', items: ['Hohe Fondsgebühren & Ausgabeaufschlag', 'Overtrading & Market-Timing-Versuche', 'Home Bias & Hype-Herdenverhalten'] },
                  { title: 'Langfrist-Erfolgsfaktoren', items: ['Weltweite Streuung (niedrige TER)', 'Buy & Hold mit Steuerstundung', 'Automatisierter Sparplan & Ruhe im Crash'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Vergleiche einen Einzelkauf von `100 €` bei `10 €` Ordergebühr + `1 %` Spread mit einem kostenlosen Sparplan (`0 €` Gebühr, `0,1 %` Spread).',
            steps: [
              'Teurer Einzelkauf: `10 €` Gebühr + `1 €` Spread = `11 €` Sofortkosten (`11 %` Verlust am Tag 1!).',
              'Um wieder auf `100 €` zu kommen, müsste die Position von `89 €` um über `+12,3 %` steigen.',
              'Günstiger Sparplan: nur `0,10 €` Spread (`0,1 %`) — dein Kapital startet fast vollständig produktiv.',
            ],
            answer: 'Kleine Beträge niemals mit hohen Fixgebühren kaufen — nutze günstige Sparpläne oder größere Bündelungen.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Kostenquote beim Wertpapierkauf',
              expr: '(f / a) * 100',
              vars: [
                { name: 'f', label: 'Fixe Ordergebühr', min: 0, max: 25, step: 0.5, value: 10, unit: '€' },
                { name: 'a', label: 'Kaufbetrag', min: 100, max: 5000, step: 100, value: 200, unit: '€' },
              ],
              plot: 'a',
              result: { label: 'Sofort-Kostenquote', unit: '%' },
              ask: 'Schau in der Kurve, ab welchem Kaufbetrag eine 10-€-Ordergebühr endlich unter 1 % sinkt!',
            },
          ],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              problem: 'Du kaufst Aktien für `250 €` und zahlst `10 €` Ordergebühr. Wie viel Prozent deines Kaufbetrags gehen sofort für die Gebühr weg?',
              answer: { type: 'number', value: '4', tolerance: 0.05 },
              hints: ['Teile `10` durch `250` und multipliziere mit `100`.'],
              steps: ['`(10 / 250) · 100 = 4 %`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Aussage der passenden Anleger-Falle zu.',
              groups: ['Home Bias', 'Overtrading', 'Market Timing'],
              items: [
                { text: '„Ich kaufe nur bekannte Firmen aus meinem eigenen Land, alles andere kenne ich nicht“', group: 0 },
                { text: '„Ich schichte mein Depot jede Woche auf den neuesten Trend um“', group: 1 },
                { text: '„Ich warte mit dem Einstieg seit 3 Jahren, bis endlich der perfekte Crash kommt“', group: 2 },
                { text: '„Ich verkaufe vor jedem Wochenende alles und kaufe Montagmorgen neu“', group: 1 },
              ],
              hints: ['Heimat-Fokus = Home Bias; ständiges Handeln = Overtrading; perfektes Einstiegs-/Ausstiegstiming = Market Timing.'],
            },
            {
              type: 'multi',
              prompt: 'Welche Signale sind klare Warnzeichen für Rendite-Killer oder unseriöse Finanz-Angebote?',
              options: [
                '„Garantierte 25 % Rendite im Monat – komplett ohne Risiko!“',
                '5 % Ausgabeaufschlag plus 2,1 % laufende Jahresgebühr auf einen Standard-Aktienfonds',
                'Hoher Zeitdruck („Nur noch heute Plätze in unserer geheimen Trading-Gruppe!“)',
                'Ein transparenter Welt-ETF mit 0,20 % TER und öffentlich einsehbarem Basisinformationsblatt',
              ],
              correct: [0, 1, 2],
              hints: ['Transparente, günstige Index-ETFs sind das Gegenteil unseriöser Versprechen.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Denkfehler in dieser Strategie zur Depotpflege.',
              steps: [
                'Mein Welt-ETF ist im letzten Jahr um +15 % gestiegen.',
                'Ich möchte langfristig 20 Jahre lang Vermögen aufbauen.',
                'Trotzdem verkaufe ich jedes Jahr im Dezember alles und kaufe im Januar denselben ETF neu — das hat keinerlei finanzielle Nachteile.',
              ],
              errorIndex: 2,
              fixes: [
                'Unnötiges Verkaufen und Neukaufen kostet jedes Mal **Spread**, Ordergebühren und löst (über dem Freibetrag) vorzeitig **Steuern** aus — das zerstört den Steuerstundungseffekt!',
                'ETFs laufen automatisch immer am 31. Dezember ab.',
                'Im Januar sind alle Aktien immer doppelt so teuer.',
              ],
              correctFix: 0,
              hints: ['Was passiert bei jedem Verkauf mit Spread, Gebühren und realisierten Gewinnen?'],
            },
            {
              type: 'order',
              prompt: 'Bringe die 4 Bausteine einer soliden privaten Anlagestrategie in die sinnvollste Reihenfolge.',
              items: [
                'Teure Konsumschulden tilgen und Notgroschen (3–6 Monatsausgaben) sichern',
                'Anlagehorizont und persönliche Aktienquote (Asset-Allocation) festlegen',
                'Kostengünstigen Welt-ETF (niedrige TER, enges Orderbuch) & Freibetrag einrichten',
                'Monatlichen Sparplan laufen lassen und einmal pro Jahr ruhig rebalancieren',
              ],
              hints: ['Erst Sicherheit (Notgroschen), dann Strategie & Produktwahl, am Schluss die langfristige Routine.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sf-st3-test', now, {
      kind: 'general',
      topic: 'Stufentest: Portfolio-Praxis, Steuern & Strategie',
      intro: 'Abschluss-Check für Sparplan, Rebalancing, Notgroschen, Asset-Allocation, Gebühren und Anleger-Fallen.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Deine monatlichen Fixkosten betragen `1.800 €`. Wie groß ist ein Notgroschen von **3 Monatsausgaben** in Euro?',
          answer: { type: 'number', value: '5400', tolerance: 1 },
          hints: ['Rechne `3 * 1800`.'],
          steps: ['`3 · 1.800 € = 5.400 €`'],
        },
        {
          type: 'calc',
          problem: 'Bei einem Aktienkauf über `500 €` fallen `5 €` Ordergebühr an. Wie hoch ist die prozentuale **Sofort-Kostenquote**?',
          answer: { type: 'number', value: '1', tolerance: 0.05 },
          hints: ['`(5 / 500) * 100`'],
          steps: ['`5 / 500 · 100 = 1 %`'],
        },
        {
          type: 'classify',
          prompt: 'Ordne die Verhaltensweisen richtig ein: Solide Portfolio-Praxis oder typische Anleger-Falle?',
          groups: ['Solide Portfolio-Praxis', 'Typische Anleger-Falle'],
          items: [
            { text: 'Jährliches Cashflow-Rebalancing über neue Sparraten', group: 0 },
            { text: 'Fast das gesamte Depot in 3 heimische Aktien stecken (Home Bias)', group: 1 },
            { text: 'Notgroschen auf Tagesgeld vom langfristigen Aktien-Core trennen', group: 0 },
            { text: 'Wöchentlich wegen Schlagzeilen umschichten (Overtrading)', group: 1 },
          ],
          hints: ['Regeln, Streuung & Geduld = solide Praxis; Hektik & Heimat-Klumpen = Falle.'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige die beiden Grundprinzipien der Portfolio-Praxis.',
          text: 'Die übermäßige Konzentration auf Aktien aus dem eigenen Land heißt {{1}}; langfristiges Halten nutzt den {{2}}, weil Gewinne unversteuert weiterarbeiten.',
          gaps: [['Home Bias'], ['Steuerstundungseffekt', 'Zinseszins']],
          distractors: ['Stop-Loss', 'Ausgabeaufschlag'],
          hints: ['Englischer Begriff für Heimat-Verzerrung + steuerlicher Zinseszins-Vorteil.'],
        },
        {
          type: 'spotError',
          prompt: 'Welcher Denkfehler steckt in dieser Market-Timing-Überlegung?',
          steps: [
            'Ich möchte 20 Jahre lang für meinen Ruhestand sparen.',
            'Aktuell stehen die Börsenkurse hoch, deshalb halte ich 100 % Cash und warte auf den exakten Tiefpunkt des nächsten Crashs.',
            'So verpasse ich garantiert keine Rendite und erwische sicher den tiefsten Einstiegstag.',
          ],
          errorIndex: 2,
          fixes: [
            'Niemand erkennt den exakten Tiefpunkt zuverlässig im Voraus — jahrelanges Warten an der Seitenlinie kostet oft mehr Rendite (und Inflation) als zwischenzeitliche Rücksetzer!',
            'Börsenkurse können nach einem Hoch nie weiter steigen.',
            'Cash bringt immer automatisch mehr Rendite als Aktien.',
          ],
          correctFix: 0,
          hints: ['Was passiert, wenn der Markt erst noch 3 Jahre lang +40 % steigt, bevor ein −20 %-Rücksetzer kommt?'],
        },
      ],
    }),
    challenge: {
      id: 'ch-finance-diversify',
      tool: 'trading',
      title: 'Praxis-Mission: Crash-Resilienz (-25 % Stresstest)',
      goal: 'Stelle ein Depot aus mind. 3 Werten (inkl. ETF) zusammen und sichere einen Titel per Stop-Loss gegen einen −25 %-Crash.',
      instructions: 'Die Handels-Engine prüft Diversifikation und Stop-Loss-Auslösung automatisch im Crash-Test.',
      linkTab: 'trading',
    },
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
      approach: 'In 3 Stufen (9 Lektionen) begleitest du deinen Einstieg in den Merkora Börsen-Simulator: von Aktien, ETFs, Anleihen, Inflation und Orderbuch über Limit/Stop-Loss, Zinseszins und Kennzahlen (KGV, Dividende, TER) bis zu Sparplan, Rebalancing, Asset-Allocation, Steuern und Anleger-Psychologie.',
      duration: 'ca. 2–3 Stunden',
    },
    stages: [s1, s2, s3],
    createdAt: now,
    updatedAt: now,
  };
}
