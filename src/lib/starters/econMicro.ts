import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeSet } from './common';

export function buildEconMicroSkill(now: number): Skill {
  /* ==========================================================================
     STUFE 1: ANGEBOT, NACHFRAGE & PREISBILDUNG
     ========================================================================== */
  const s1: Stage = {
    id: 'seco-st1',
    name: 'Stufe 1: Angebot, Nachfrage & Preisbildung',
    goal: 'Knappheit, Opportunitätskosten, Marktgleichgewicht, Renten und Preiselastizität rechnerisch und intuitiv meistern.',
    sheet: `# VWL Stufe 1 – Spickzettel

- **Knappheit & Opportunitätskosten:** Weil Zeit, Geld und Rohstoffe begrenzt sind, hat jede Entscheidung Kosten in Höhe der **besten entgangenen Alternative** (Opportunitätskosten). **Versunkene Kosten (Sunk Costs)** sind bereits ausgegeben und spielen für rationale Zukunftsentscheidungen keine Rolle.
- **Ökonomisches Prinzip:** **Maximalprinzip** = mit *gegebenen Mitteln* das Maximum herausholen; **Minimalprinzip** = ein *festes Ziel* mit minimalem Einsatz erreichen. (Ein „Maximum mit Minimum“-Prinzip existiert logisch nicht!)
- **Marktgleichgewicht ($Q^*, P^*$):** Schnittpunkt $P_D(Q^*) = P_S(Q^*)$. Über $P^*$ entsteht ein **Angebotsüberschuss**, unter $P^*$ ein **Nachfrageüberschuss**.
- **Konsumenten- & Produzentenrente:** $\\text{KR} = \\frac{1}{2}(P_{\\max} - P^*)\\cdot Q^*$, $\\text{PR} = \\frac{1}{2}(P^* - P_{\\min})\\cdot Q^*$. Im freien Wettbewerb ist die Gesamtwohlfahrt maximal.
- **Bewegung vs. Verschiebung:** Eine Änderung des *eigenen Preises* bewegt **auf** der Kurve; Einkommen, Trends, Substitute/Komplemente oder Rohstoffkosten **verschieben** die gesamte Kurve.
- **Preiselastizität der Nachfrage:** $\\varepsilon = \\frac{\\%\\Delta Q}{\\%\\Delta P}$. Unelastisch ($|\\varepsilon| < 1$, z. B. Insulin, Benzin kurzfristig) → Preiserhöhung **steigert** den Umsatz; elastisch ($|\\varepsilon| > 1$, z. B. Kinotickets, Urlaubsflüge) → Preiserhöhung **senkt** den Umsatz.`,
    lessons: [
      /* ----------------------------------------------------------------------
         LEKTION 1: Knappheit, Opportunitätskosten & das ökonomische Prinzip
         ---------------------------------------------------------------------- */
      {
        id: 'seco-l1',
        title: 'Knappheit, Opportunitätskosten & das ökonomische Prinzip',
        goal: 'Opportunitätskosten und Sunk Costs unterscheiden, die Transformationskurve lesen und Maximal- von Minimalprinzip trennen.',
        set: makeSet('seco-l1-set', now, {
          kind: 'general',
          topic: 'Knappheit, Opportunitätskosten & ökonomisches Prinzip',
          intro: '„There is no such thing as a free lunch“ — warum jeder Euro und jede freie Stunde heimliche Kosten hat und wie Ökonomen am Rand entscheiden.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Das kostenlose Ticket, das 180 € kostet',
            role: 'Wirtschafts-Coach',
            setting: 'Dein Freund bekommt ein „gratis“ Konzertticket für Samstagabend — müsste dafür aber eine gut bezahlte Messe-Schicht absagen.',
            goal: 'Rechne echte ökonomische Kosten statt reiner Kassenbons aus und triff rationale Entscheidungen ohne Sunk-Cost-Falle.',
          },
          glossary: [
            { term: 'Knappheit', def: 'Grundproblem der VWL: unbegrenzte menschliche Bedürfnisse treffen auf begrenzte Ressourcen (Zeit, Arbeit, Kapital, Boden).' },
            { term: 'Opportunitätskosten', def: 'Wert der besten nicht gewählten Alternative, auf die man durch eine Entscheidung verzichtet.' },
            { term: 'Transformationskurve (PPF)', def: 'Kurve aller maximal möglichen Güterkombinationen einer Volkswirtschaft bei vollem Ressourceneinsatz.' },
            { term: 'Sunk Costs', def: 'Bereits unwiderruflich angefallene Kosten, die künftige Entscheidungen rational nicht mehr beeinflussen sollten.' },
          ],
          hook: {
            title: 'Erst einschätzen: Ist ein gewonnenes Ticket wirklich kostenlos?',
            text: 'Du gewinnst ein Festival-Ticket (Verkaufswert 0 €, nicht übertragbar). Um hinzugehen, sagst du einen Samstag-Job ab, der dir 140 € eingebracht hätte, und gibst 30 € für die Zugfahrt aus.',
            analogy: 'Zeit ist die knappste Währung der Welt — jede Stunde kannst du nur einmal ausgeben.',
            check: {
              type: 'choice',
              q: 'Wie hoch sind die gesamten ökonomischen Kosten deines Festivalbesuchs?',
              options: [
                '30 € (nur die Zugfahrt)',
                '170 € (30 € Zugfahrt plus 140 € entgangener Lohn)',
                '0 €, weil das Ticket gewonnen war',
              ],
              correct: 1,
              why: 'Ökonomische Kosten = direkte Ausgaben (30 €) + Opportunitätskosten der besten Alternative (140 € entgangener Lohn) = 170 €.',
            },
          },
          bites: [
            {
              title: 'Knappheit, Opportunitätskosten & die Transformationskurve',
              text: 'Da Zeit, Geld und Produktionsfaktoren **knapp** sind, bedeutet jede Wahl zugleich einen Verzicht. Der Wert der **besten entgangenen Alternative** heißt **Opportunitätskosten**. Auf volkswirtschaftlicher Ebene zeigt die **Transformationskurve (PPF)**, welche Kombinationen zweier Güter maximal produzierbar sind: Jeder Punkt *auf* der Kurve ist effizient — mehr von Gut X kostet zwingend weniger von Gut Y.',
              analogy: 'Wie ein 24-Stunden-Tag vor der Prüfung: Jede Stunde mehr für Statistik ist eine Stunde weniger für VWL oder Schlaf.',
              takeaway: 'Nichts ist ökonomisch gratis: Entscheidend ist immer der Wert der besten Alternative, auf die du verzichtest.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was zeigt ein Punkt, der deutlich *unterhalb* (innerhalb) der Transformationskurve liegt?',
                options: [
                  'Ineffizienz: Ressourcen liegen brach, es könnte mehr von beiden Gütern produziert werden',
                  'Einen unerreichbaren Zustand jenseits aller Kapazitäten',
                  'Die einzig mögliche Produktionsmenge einer Volkswirtschaft',
                ],
                correct: 0,
                why: 'Punkte innerhalb der PPF nutzen Arbeit oder Maschinen nicht voll aus — erst Punkte auf der Kurve sind produktionseffizient.',
              },
            },
            {
              title: 'Das ökonomische Prinzip: Maximal- vs. Minimalprinzip',
              text: 'Wegen der Knappheit streben Haushalte und Firmen nach Effizienz. Das **Maximalprinzip** hält den *Einsatz fest* und maximiert das Ergebnis (z. B. mit genau 50 € Budget möglichst viele gesunde Lebensmittel einkaufen). Das **Minimalprinzip** hält das *Ziel fest* und minimiert den Einsatz (z. B. die Strecke Zürich–München mit möglichst wenig Geld erreichen). Beides gleichzeitig — „maximaler Ertrag bei minimalem Aufwand“ — ist ein beliebter Werbespruch, aber mathematisch unmöglich!',
              contrast: {
                myth: '„Ökonomisch handeln heißt, das maximale Ergebnis mit minimalem Einsatz zu erreichen.“',
                reality: 'Eine Seite muss fest vorgegeben sein: entweder fester Einsatz (Maximalprinzip) oder festes Ziel (Minimalprinzip).',
                why: 'Bei minimalem Einsatz (0 €) wäre das Ergebnis ebenfalls 0 — man kann nicht zwei gegenläufige Größen gleichzeitig optimieren.',
              },
              takeaway: 'Fester Input → Maximalprinzip · Festes Ziel → Minimalprinzip.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Wer sich ein festes Lernziel setzt (bestimmte Note erreichen) und dafür möglichst wenig Zeit aufwenden will, handelt nach dem Minimalprinzip.',
                answer: true,
                why: 'Richtig! Das Ziel ist fixiert, der Mitteleinsatz (Zeit) wird minimiert → Minimalprinzip.',
              },
            },
            {
              title: 'Marginalanalyse & die Sunk-Cost-Falle',
              text: 'Kluge Ökonomen denken **am Rand (marginal)**: Lohnt sich *eine zusätzliche* Stunde Lernen, *ein weiterer* Kaffee oder *eine zusätzliche* Maschine? Die Regel lautet: Handle genau solange, wie der **Grenznutzen** mindestens so groß ist wie die **Grenzkosten**. Vergangene, nicht rückholbare Ausgaben (**Sunk Costs**) dürfen dabei keine Rolle spielen — sie sind so oder so weg.',
              pitfall: 'Wer ein schlechtes Buch zu Ende liest oder ein gescheitertes Projekt weiterfinanziert, „weil man schon so viel hineingesteckt hat“, tappt in die Sunk-Cost-Falle.',
              takeaway: 'Blicke immer nach vorn: Grenznutzen vs. Grenzkosten zählen, Sunk Costs werden ignoriert.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Du hast 80 € für ein nicht erstattbares Open-Air-Konzert bezahlt. Am Konzerttag tobt ein eisiger Sturm und du hättest viel mehr Freude auf dem warmen Sofa. Was rät die ökonomische Rationalität?',
                options: [
                  'Die 80 € sind Sunk Costs — bleibe zu Hause, da die künftigen Kosten (Frieren) den Genuss übersteigen',
                  'Geh unbedingt hin, sonst sind die 80 € verschwendet',
                  'Kaufe noch ein zweites Ticket, um den Durchschnittspreis zu senken',
                ],
                correct: 0,
                why: 'Die 80 € sind unabhängig von deiner Entscheidung weg. Wer trotzdem im Sturm friert, verliert Geld UND Wohlbefinden.',
              },
            },
          ],
          figures: [
            {
              caption: 'Lineare Transformationskurve (PPF): Jede zusätzliche Einheit E-Autos kostet 2 Einheiten Fahrräder an Opportunitätskosten.',
              diagram: {
                type: 'plot',
                title: 'Transformationskurve (PPF)',
                x: { label: 'E-Autos (Tsd.)', min: 0, max: 55 },
                y: { label: 'Fahrräder (Tsd.)', min: 0, max: 110 },
                functions: [{ label: 'PPF: y = 100 - 2x', expr: '100 - 2*x' }],
                points: [
                  { x: 20, label: 'Punkt A (20 | 60)' },
                  { x: 40, label: 'Punkt B (40 | 20)' },
                ],
              },
            },
            {
              caption: 'Die zwei Varianten des ökonomischen Prinzips — eine Größe bleibt immer fixiert.',
              diagram: {
                type: 'compare',
                title: 'Minimalprinzip vs. Maximalprinzip',
                columns: [
                  { title: 'Minimalprinzip', items: ['Ziel ist fest vorgegeben', 'Einsatz wird minimiert', 'Beispiel: 500 km mit wenigstem Sprit'] },
                  { title: 'Maximalprinzip', items: ['Einsatz ist fest vorgegeben', 'Ergebnis wird maximiert', 'Beispiel: Mit 40 L Tank maximal weit'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Eine Grafikdesignerin verdient 35 €/Stunde. Sie überlegt, ihr Büro in 4 Stunden selbst zu streichen statt einen Maler für 100 € Festpreis zu beauftragen (Farbe kostet in beiden Fällen gleich viel). Wie hoch ist ihr Netto-Verlust bei Eigenleistung?',
            steps: [
              'Opportunitätskosten der 4 Stunden Eigenarbeit: `4 h · 35 €/h = 140 €` entgangenes Honorar.',
              'Kosten des Malers: `100 €`.',
              'Vergleich: `140 € − 100 € = 40 €` Netto-Verlust, wenn sie selbst streicht statt Aufträge anzunehmen.',
            ],
            answer: 'Eigenleistung kostet sie per Saldo `40 €` mehr als der Maler — Arbeitsteilung lohnt sich!',
            whatIf: {
              question: 'Ab welchem eigenen Stundenlohn lohnt sich das Selbststreichen finanziell?',
              answer: 'Erst wenn ihr Stundenlohn unter `100 € / 4 h = 25 €/h` liegt (oder wenn sie am Wochenende ohnehin keine Aufträge hätte und das Streichen ihr Spaß macht).',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Opportunitätskosten-Rechner: Selbst machen vs. beauftragen',
              expr: 's * h - e',
              vars: [
                { name: 's', label: 'Dein Stundenlohn', min: 10, max: 120, step: 5, value: 40, unit: '€/h' },
                { name: 'h', label: 'Zeitaufwand selbst', min: 1, max: 10, step: 0.5, value: 4, unit: 'h' },
                { name: 'e', label: 'Preis Dienstleister', min: 20, max: 500, step: 10, value: 110, unit: '€' },
              ],
              result: { label: 'Nachteil (+) / Ersparnis (−) bei Eigenarbeit', unit: '€' },
              ask: 'Positive Werte zeigen, wie viel dich Selbstmachen per Saldo teurer kommt als ein Profi. Teste verschiedene Stundenlöhne!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Alltagssituation dem passenden Prinzip zu.',
              groups: ['Maximalprinzip', 'Minimalprinzip', 'Kein ökonomisches Prinzip'],
              items: [
                { text: 'Mit genau 60 € Wocheneinkauf möglichst vielseitige Mahlzeiten kochen', group: 0 },
                { text: 'Ein genau festgelegtes Smartphone-Modell beim günstigsten seriösen Shop kaufen', group: 1 },
                { text: '„Maximalen Luxus bei minimalem Preis von 0 € herausholen“', group: 2 },
                { text: 'In genau 90 Minuten Prüfungszeit möglichst viele Punkte sammeln', group: 0 },
                { text: 'Eine fixe Lieferung von 200 Paketen mit der kürzesten Route zustellen', group: 1 },
              ],
              hints: ['Ist das Budget/die Zeit fix → Maximalprinzip. Ist das Ergebnis/Ziel fix → Minimalprinzip.'],
            },
            {
              type: 'calc',
              problem: 'Eine Studentin fährt für 3 Tage auf ein Musikfestival. Das Ticket kostet `168 €`. Dafür sagt sie einen Nebenjob über `24 Stunden` zu `18 €/Stunde` ab. Wie hoch sind die gesamten ökonomischen Kosten des Festivals in Euro?',
              answer: { type: 'number', value: '600', tolerance: 0.5 },
              hints: ['Berechne zuerst den entgangenen Lohn (`24 · 18`) und addiere den Ticketpreis (`168`).'],
              steps: ['Entgangener Lohn (Opportunitätskosten): `24 · 18 € = 432 €`', 'Direkte Kosten: `168 €`', 'Gesamte ökonomische Kosten: `432 € + 168 € = 600 €`'],
            },
            {
              type: 'calc',
              problem: 'Auf einer linearen Transformationskurve kann eine Manufaktur pro Tag maximal `120 Brote` oder `60 Torten` backen. Wie hoch sind die Opportunitätskosten für `1 zusätzliche Torte` (gemessen in Broten)?',
              answer: { type: 'number', value: '2', tolerance: 0.05 },
              hints: ['Teile die maximal mögliche Brotmenge durch die maximal mögliche Tortenmenge.'],
              steps: ['`120 Brote / 60 Torten = 2 Brote pro Torte`'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den ökonomischen Denkfehler in diesem Gedankengang.',
              steps: [
                'Tim hat sich für 18 € eine Kinokarte gekauft und sitzt bereits im Saal.',
                'Nach 20 Minuten merkt er, dass ihn der Film furchtbar langweilt, während seine Freunde nebenan einen tollen Spieleabend feiern.',
                'Er bleibt trotzdem sitzen und sagt: „Wenn ich jetzt gehe, habe ich die 18 € umsonst bezahlt!“',
              ],
              errorIndex: 2,
              fixes: [
                'Die 18 € sind bereits ausgegebene **Sunk Costs** — sie sind weg, egal ob Tim bleibt oder geht. Bleiben kostet ihn zusätzlich zwei verlorene Stunden Lebenszeit.',
                'Die 18 € sind Opportunitätskosten, die erst beim Verlassen des Saals entstehen.',
                'Tim hätte nach dem Minimalprinzip noch Popcorn dazukaufen müssen.',
              ],
              correctFix: 0,
              hints: ['Bekommt Tim die 18 € zurück, wenn er den langweiligen Film zu Ende schaut?'],
            },
            {
              type: 'scenario',
              prompt: 'Entscheide rational am Samstag: Nutze Opportunitätskosten, Marginalanalyse und ignoriere Sunk Costs!',
              start: 's1',
              meters: [
                { id: 'budget', label: 'Finanzen', init: 100, min: 0, max: 300, unit: '€' },
                { id: 'nutzen', label: 'Lern- & Lebensnutzen', init: 50, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Samstagmorgen: Du hast vor Wochen ein nicht erstattbares 40-€-Workshop-Ticket („Excel-Basics“) gekauft — beherrschst das Thema inzwischen aber komplett. Gleichzeitig bietet dir ein Café eine 5-Stunden-Schicht für 100 € an.',
                  choices: [
                    {
                      text: '40 € als Sunk Costs abschreiben und die 100-€-Schicht annehmen',
                      next: 's2',
                      score: 2,
                      feedback: 'Stark! Die 40 € sind unwiderruflich weg. Die Schicht bringt +100 € statt gelangweiltem Absitzen.',
                      effects: { budget: 100, nutzen: 15 },
                    },
                    {
                      text: 'Trotzdem zum Excel-Basics-Workshop gehen, damit die 40 € nicht „verloren“ sind',
                      next: 's2',
                      score: 0,
                      feedback: 'Klassische Sunk-Cost-Falle! Du hast die 40 € nicht gerettet und zusätzlich 100 € Opportunitätskosten in Kauf genommen.',
                      effects: { nutzen: -15 },
                    },
                  ],
                },
                {
                  id: 's2',
                  text: 'Nachmittags lernst du für VWL. Nach 4 Stunden merkst du: Eine 5. Stunde brächte dir kaum noch zusätzliche Punkte (geringer Grenznutzen), aber massiven Stress (hohe Grenzkosten).',
                  choices: [
                    {
                      text: 'Marginalanalyse anwenden: Aufhören, da Grenzkosten > Grenznutzen, und erholen',
                      next: 's3',
                      score: 2,
                      feedback: 'Genau richtig! Rationale Entscheider prüfen immer den Nutzen der *nächsten* Einheit, nicht der bisherigen.',
                      effects: { nutzen: 20 },
                    },
                    {
                      text: 'Trotz Erschöpfung noch 3 Stunden durchziehen, weil mehr Aufwand immer besser ist',
                      next: 's3',
                      score: 0,
                      feedback: 'Abnehmender Grenznutzen! Wenn Grenzkosten den Grenznutzen übersteigen, sinkt dein Gesamtnutzen.',
                      effects: { nutzen: -15 },
                    },
                  ],
                },
                {
                  id: 's3',
                  text: 'Abends willst du mit genau 30 € Budget ein gemütliches Abendessen für Freunde kochen. Welche Strategie entspricht dem Maximalprinzip?',
                  choices: [
                    {
                      text: 'Mit den festen 30 € saisonale Zutaten clever kombinieren, um das bestmögliche Menü zu zaubern',
                      score: 2,
                      feedback: 'Perfekt! Fester Mitteleinsatz (30 €) → maximales Ergebnis = Maximalprinzip!',
                      effects: { budget: -30, nutzen: 15 },
                    },
                    {
                      text: 'Gar kein Geld ausgeben und hoffen, trotzdem ein 4-Gänge-Menü zu servieren',
                      score: 0,
                      feedback: 'Maximum mit Minimum existiert ökonomisch nicht — ohne Einsatz entsteht kein Menü.',
                      effects: { nutzen: -10 },
                    },
                  ],
                },
              ],
              hints: ['Frage bei jeder Entscheidung: Was ist schon vergangen (Sunk Cost) und was bringt die nächste Einheit (Marginalanalyse)?'],
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 2: Nachfrage, Angebot & Marktgleichgewicht
         ---------------------------------------------------------------------- */
      {
        id: 'seco-l2',
        title: 'Nachfrage, Angebot & Marktgleichgewicht',
        goal: 'Marktgleichgewicht algebraisch und grafisch bestimmen, Renten berechnen und Schocks sicher in Kurvenverschiebungen übersetzen.',
        set: makeSet('seco-l2-set', now, {
          kind: 'general',
          topic: 'Nachfrage, Angebot & Marktgleichgewicht',
          intro: 'Niemand in Berlin, Wien oder Zürich plant zentral, wie viele Tonnen Kaffeebohnen heute geröstet werden — und trotzdem sind die Regale voll. Das Geheimnis heißt Preismechanismus.',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: 'Gleichgewichts-Analyse auf dem Specialty-Kaffeemarkt',
            role: 'Marktökonom/in',
            setting: 'Eine kleine Rösterei-Region erlebt gleichzeitig einen Boom bei Siebträgermaschinen und eine Hitzewelle im Anbauland.',
            goal: 'Bestimme Gleichgewichtspreis, Renten und die neuen Marktkräfte im interaktiven Markt-Labor.',
          },
          glossary: [
            { term: 'Prohibitivpreis', def: 'Höchstpreis auf der Nachfragekurve (bei Q = 0), ab dem niemand mehr das Gut kauft.' },
            { term: 'Markträumung', def: 'Zustand im Gleichgewicht P*: Jeder, der zum Marktpreis kaufen oder verkaufen will, findet einen Partner.' },
            { term: 'Konsumentenrente (KR)', def: 'Gesamte Ersparnis aller Käufer zwischen ihrer Zahlungsbereitschaft und dem tatsächlich gezahlten Preis P*.' },
            { term: 'Produzentenrente (PR)', def: 'Gesamter Überschuss aller Verkäufer zwischen Marktpreis P* und ihren minimalen Grenzkosten.' },
          ],
          hook: {
            title: 'Erst einschätzen: Warum steigen Preise bei Knappheit?',
            text: 'Ein überraschender Kälteeinbruch zerstört ein Drittel der Ernte. Beim bisherigen Preis wollen plötzlich viel mehr Menschen Kaffee kaufen, als vorrätig ist.',
            check: {
              type: 'choice',
              q: 'Welche Aufgabe übernimmt ein steigender Marktpreis in dieser Situation?',
              options: [
                'Er signalisiert Knappheit, bremst die Nachfrage und schafft Anreize für zusätzliches Angebot',
                'Er vernichtet automatisch alle verbliebenen Kaffeebohnen',
                'Er verschiebt die Nachfragekurve nach rechts',
              ],
              correct: 0,
              why: 'Preise erfüllen Signal-, Lenkungs- und Ausgleichsfunktionen: Höhere Preise führen zu einem neuen Gleichgewicht ohne Warteschlangen.',
            },
          },
          bites: [
            {
              title: 'Nachfrage- und Angebotskurve im Koordinatensystem',
              text: 'Die **Nachfragekurve** $P_D(Q) = a - b \\cdot Q$ fällt: Bei sinkendem Preis kaufen Haushalte mehr (Gesetz der Nachfrage). Die **Angebotskurve** $P_S(Q) = c + d \\cdot Q$ steigt: Erst bei höheren Preisen lohnen sich teurere Produktionsmethoden (Gesetz des Angebots). Im Schnittpunkt $P_D(Q^*) = P_S(Q^*)$ liegt das **Marktgleichgewicht** $(Q^*, P^*)$.',
              analogy: 'Wie ein Auktionssaal: Käufer bieten absteigend nach Zahlungsbereitschaft, Verkäufer liefern aufsteigend nach Kosten — in der Mitte treffen sie sich.',
              takeaway: 'Gleichsetzen $P_D(Q) = P_S(Q)$ liefert die exakte Gleichgewichtsmenge $Q^*$ und den Preis $P^*$.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Liegt der Marktpreis über dem Gleichgewichtspreis P*, übersteigt die angebotene Menge die nachgefragte Menge (Angebotsüberschuss).',
                answer: true,
                why: 'Genau! Zu einem hohen Preis wollen viele Anbieter verkaufen, aber nur wenige Käufer zugreifen — es bleiben Bestände liegen.',
              },
            },
            {
              title: 'Markträumung, Konsumenten- & Produzentenrente im Labor',
              text: 'Käufer, die bereit gewesen wären 100 € zu zahlen, aber nur 60 € bezahlen, sparen 40 €. Summiert über alle gekauften Einheiten ergibt das die **Konsumentenrente (KR)** — grafisch das Dreieck *unter* der Nachfragekurve und *über* $P^*$. Analog bildet das Dreieck *über* der Angebotskurve und *unter* $P^*$ die **Produzentenrente (PR)**. Zusammen bilden sie die **Gesamtwohlfahrt**.',
              takeaway: 'Ohne Marktversagen maximiert das freie Marktgleichgewicht die Summe aus KR und PR.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Wo liegt die Konsumentenrente (KR) im Preis-Mengen-Diagramm?',
                options: [
                  'Zwischen der Nachfragekurve und der horizontalen Linie des Marktpreises P*',
                  'Unterhalb der Angebotskurve bis zur Mengenachse',
                  'Rechts vom Schnittpunkt Q* zwischen beiden Kurven',
                ],
                correct: 0,
                why: 'Jeder Käufer links von Q* hat eine höhere Zahlungsbereitschaft als P* — die Fläche dazwischen ist die Konsumentenrente.',
              },
            },
            {
              title: 'Bewegung entlang der Kurve vs. Kurvenverschiebung',
              text: 'Ändert sich ausschließlich der **Preis des betrachteten Gutes**, wandern wir **entlang** der bestehenden Kurve. Verändert sich dagegen eine äußere Determinante (**ceteris paribus** verletzt) — etwa Einkommen, Preise von **Substituten** (Tee statt Kaffee) oder **Komplementen** (Siebträger + Kaffee), Technologie oder Rohstoffkosten — **verschiebt** sich die ganze Kurve nach rechts (Zunahme) oder links (Abnahme).',
              contrast: {
                myth: '„Weil die Preise für E-Scooter gefallen sind, hat sich die Nachfragekurve nach rechts verschoben.“',
                reality: 'Ein sinkender Eigenpreis führt nur zu einer höheren nachgefragten Menge *auf* derselben Kurve — die Nachfragekurve selbst bleibt an Ort und Stelle!',
                why: 'Nur Faktoren *außerhalb* des eigenen Preises (z. B. teurere ÖPNV-Tickets oder höheres Einkommen) verschieben die Nachfragekurve.',
              },
              takeaway: 'Eigenpreis → Bewegung auf der Kurve · Externer Faktor → Verschiebung der ganzen Kurve.',
              check: {
                type: 'choice',
                q: 'Die Preise für Tee (ein Substitut zu Kaffee) verdoppeln sich plötzlich. Was passiert auf dem Kaffeemarkt?',
                options: [
                  'Die Nachfragekurve nach Kaffee verschiebt sich nach rechts (P* und Q* steigen)',
                  'Die Angebotskurve von Kaffee verschiebt sich nach links',
                  'Es gibt nur eine Bewegung entlang der Kaffeenachfragekurve',
                ],
                correct: 0,
                why: 'Wenn das Substitut Tee teurer wird, weichen mehr Konsumenten bei jedem Kaffeepreis auf Kaffee aus → Nachfrageverschiebung nach rechts.',
              },
            },
          ],
          figures: [
            {
              caption: 'Nachfrage P_D = 120 − 1,5·Q und Angebot P_S = 20 + Q schneiden sich exakt bei Q* = 40 und P* = 60 €.',
              diagram: {
                type: 'plot',
                title: 'Kaffeemarkt im Gleichgewicht',
                x: { label: 'Menge Q (Tsd. kg)', min: 0, max: 85 },
                y: { label: 'Preis P (€/kg)', min: 0, max: 130 },
                functions: [
                  { label: 'Nachfrage P_D', expr: '120 - 1.5*x' },
                  { label: 'Angebot P_S', expr: '20 + x' },
                ],
                points: [{ x: 40, label: 'GG (40 | 60 €)' }],
              },
            },
          ],
          example: {
            problem: 'Auf einem Markt für Spezialitätenkaffee gilt `P_D = 120 − 1,5 · Q` und `P_S = 20 + Q`. Berechne `Q*`, `P*`, Konsumentenrente `KR` und Produzentenrente `PR`.',
            steps: [
              'Gleichsetzen: `120 − 1,5 · Q = 20 + Q`',
              'Nach `Q` auflösen: `100 = 2,5 · Q` → `Q* = 40`',
              'Preis berechnen: `P* = 20 + 40 = 60 €` (Kontrolle: `120 − 1,5 · 40 = 60 €`)',
              'Konsumentenrente: `KR = 0,5 · (120 − 60) · 40 = 1.200 €`',
              'Produzentenrente: `PR = 0,5 · (60 − 20) · 40 = 800 €`',
            ],
            answer: '`Q* = 40`, `P* = 60 €`, `KR = 1.200 €`, `PR = 800 €` (Gesamtwohlfahrt `2.000 €`).',
            whatIf: {
              question: 'Was passiert, wenn die Röstereien eine neue Technologie erhalten und `P_S = 10 + Q` sinkt?',
              answer: 'Gleichsetzen `120 − 1,5 · Q = 10 + Q` → `110 = 2,5 · Q` → `Q* = 44`, `P* = 54 €`. Der Preis sinkt, die gehandelte Menge steigt!',
            },
          },
          labs: [
            {
              type: 'market',
              preset: 'equilibrium',
              mode: 'supply_demand',
              ask: 'Erhöhe im Markt-Labor zuerst die Nachfrage (+15) und simuliere danach einen negativen Angebotsschock — beobachte P*, Q*, KR und PR!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes Ereignis auf dem E-Scooter-Markt korrekt zu.',
              groups: ['Bewegung auf der Kurve', 'Nachfrageverschiebung', 'Angebotsverschiebung'],
              items: [
                { text: 'Batteriezellen werden durch Massenfertigung 35 % günstiger', group: 2 },
                { text: 'Händler senken im Herbst den Scooter-Preis von 500 € auf 420 €', group: 0 },
                { text: 'Die Stadt verdoppelt die Preise für Monatskarten im Bus', group: 1 },
                { text: 'Ein Chip-Engpass verteuert die Scooter-Steuergeräte stark', group: 2 },
                { text: 'Durch eine Hitzewelle wollen deutlich mehr Pendler draußen fahren', group: 1 },
              ],
              hints: ['Eigener Preis = Bewegung; Produktionskosten = Angebot; Substitute/Vorlieben = Nachfrage.'],
            },
            {
              type: 'calc',
              problem: 'Auf einem Markt für Bluetooth-Kopfhörer gilt `P_D = 90 − 2 · Q` und `P_S = 10 + 2 · Q`. Berechne die Gleichgewichtsmenge `Q*`.',
              answer: { type: 'number', value: '20', tolerance: 0.1 },
              hints: ['Setze `90 − 2Q = 10 + 2Q` und löse nach `Q` auf.'],
              steps: ['`90 − 2Q = 10 + 2Q`', '`80 = 4Q`', '`Q* = 20`'],
            },
            {
              type: 'calc',
              problem: 'Wie hoch ist im selben Kopfhörer-Markt (`P_D = 90 − 2 · Q`, `Q* = 20`) der Gleichgewichtspreis `P*` in Euro?',
              answer: { type: 'number', value: '50', tolerance: 0.1 },
              hints: ['Setze `Q* = 20` in `90 − 2 · Q` ein.'],
              steps: ['`P* = 90 − 2 · 20 = 50 €`', 'Kontrolle in `P_S`: `10 + 2 · 20 = 50 €`'],
            },
            {
              type: 'calc',
              problem: 'Berechne im selben Markt (`P_D = 90 − 2 · Q`, `P* = 50 €`, `Q* = 20`) die Konsumentenrente `KR` in Euro.',
              answer: { type: 'number', value: '400', tolerance: 1 },
              hints: ['Dreiecksfläche: `0,5 · (Prohibitivpreis − P*) · Q*` = `0,5 · (90 − 50) · 20`.'],
              steps: ['Prohibitivpreis (bei `Q = 0`): `90 €`', '`KR = 0,5 · (90 − 50) · 20 = 0,5 · 40 · 20 = 400 €`'],
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den Fehler in dieser Wirtschafts-Kolumne zum Stahlmarkt.',
              steps: [
                'Wegen drastisch gestiegener Strompreise drosseln europäische Stahlwerke ihre Produktion.',
                'Der Stahlpreis steigt infolgedessen von 600 € auf 850 € pro Tonne, und Autobauer kaufen weniger Tonnen.',
                'Daran sieht man, dass sich die Nachfragekurve nach Stahl nach links verschoben hat.',
              ],
              errorIndex: 2,
              fixes: [
                'Die höheren Stromkosten haben die **Angebotskurve** nach links verschoben; die geringere Kaufmenge ist nur eine Bewegung **entlang** der unveränderten Nachfragekurve.',
                'Stromkosten betreffen ausschließlich die Nachfrage der Endkunden.',
                'Höhere Preise bedeuten immer eine Rechtsverschiebung der Angebotskurve.',
              ],
              correctFix: 0,
              hints: ['Welche Marktseite wird von höheren Produktions- und Energiekosten direkt getroffen?'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 3: Preiselastizität
         ---------------------------------------------------------------------- */
      {
        id: 'seco-l3',
        title: 'Preiselastizität: Warum Benzin- & Insulinpreise anders reagieren als Kinotickets',
        goal: 'Preiselastizität der Nachfrage berechnen, Determinanten einordnen und den Zusammenhang zwischen Elastizität und Gesamtumsatz beherrschen.',
        set: makeSet('seco-l3-set', now, {
          kind: 'general',
          topic: 'Preiselastizität & Umsatzmaximierung',
          intro: 'Wenn ein Kino den Preis um 20 % anhebt, bleiben viele Säle leer. Steigt der Benzinpreis um 20 %, fahren fast alle weiter zur Arbeit. Der Schlüssel heißt Preiselastizität.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Preisstrategie für Freizeitpark & Pendler-Verkehr',
            role: 'Pricing-Analyst/in',
            setting: 'Ein Freizeitpark will seinen Eintritt erhöhen, um mehr Umsatz zu machen — doch droht ein massiver Besuchereinbruch?',
            goal: 'Berechne Preiselastizitäten und finde den exakt umsatzmaximalen Preis!',
          },
          glossary: [
            { term: 'Preiselastizität ε', def: 'Verhältnis der prozentualen Mengenänderung zur prozentualen Preisänderung: ε = (%ΔQ) / (%ΔP).' },
            { term: 'Unelastische Nachfrage', def: '|ε| < 1: Die Menge reagiert prozentual schwächer als der Preis (z. B. Insulin, Benzin kurzfristig).' },
            { term: 'Elastische Nachfrage', def: '|ε| > 1: Die Menge reagiert prozentual stärker als der Preis (z. B. Kinotickets, Urlaubsflüge).' },
            { term: 'Kreuzpreiselastizität', def: 'Misst, wie stark die Nachfrage nach Gut A auf eine Preisänderung von Gut B reagiert (> 0 Substitute, < 0 Komplemente).' },
          ],
          hook: {
            title: 'Erst einschätzen: Steigert ein höherer Preis immer den Umsatz?',
            text: 'Ein Café erhöht den Cappuccino von 4 € auf 5 € (+25 %). Weil direkt nebenan drei weitere Cafés sind, halbiert sich die Zahl der verkauften Tassen (−50 %).',
            check: {
              type: 'choice',
              q: 'Was passiert mit dem Tagesumsatz des Cafés?',
              options: [
                'Der Umsatz steigt, weil jede Tasse 1 € mehr bringt',
                'Der Umsatz sinkt deutlich, weil der Mengenverlust (−50 %) den Preisgewinn (+25 %) überwiegt',
                'Der Umsatz bleibt exakt gleich',
              ],
              correct: 1,
              why: 'Bei elastischer Nachfrage (|ε| = 50 % / 25 % = 2,0 > 1) lässt eine Preiserhöhung den Umsatz sinken!',
            },
          },
          bites: [
            {
              title: 'Was misst die Preiselastizität ε?',
              text: 'Die **Preiselastizität der Nachfrage** misst, um wie viel Prozent sich die nachgefragte Menge ändert, wenn der Preis um 1 % steigt: $\\varepsilon = \\frac{\\%\\Delta Q}{\\%\\Delta P}$. Da Nachfragekurven fallen, ist $\\varepsilon$ fast immer negativ — oft vergleicht man daher den Betrag $|\\varepsilon|$: Ist $|\\varepsilon| < 1$, heißt die Nachfrage **unelastisch** (steile Kurve); ist $|\\varepsilon| > 1$, heißt sie **elastisch** (flache Kurve); bei $|\\varepsilon| = 1$ **einheitselastisch**.',
              analogy: 'Wie ein Gummiband vs. ein Drahtseil: Elastische Nachfrage dehnt sich bei Preisänderungen stark, unelastische kaum.',
              takeaway: 'Elastizität vergleicht *Prozentänderungen*, nicht absolute Euro- oder Stückzahlen — deshalb ist sie unabhängig von Einheiten!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Der Preis steigt um +10 % und die gekaufte Menge sinkt um −3 %. Wie ist diese Nachfrage zu klassifizieren?',
                options: [
                  'Unelastisch (|ε| = 0,3 < 1)',
                  'Elastisch (|ε| = 3,3 > 1)',
                  'Einheitselastisch (|ε| = 1)',
                ],
                correct: 0,
                why: '|ε| = 3 % / 10 % = 0,3 < 1 → die Menge reagiert deutlich schwächer als der Preis.',
              },
            },
            {
              title: 'Vier Gründe: Warum Insulin ≠ Kinoticket',
              text: 'Wie elastisch ein Gut ist, hängt von vier klaren Faktoren ab: (1) **Verfügbarkeit von Substituten** (viele Alternativen → elastisch; keine Alternative wie Insulin → unelastisch), (2) **Lebensnotwendigkeit vs. Luxus**, (3) **Anteil am Einkommen** (Salz kostet Centbeträge → unelastisch; Neuwagen → elastisch) und (4) **Zeithorizont** (Benzin ist *kurzfristig* unelastisch, *langfristig* können Pendler auf Bahn oder E-Auto umsteigen → elastischer!).',
              takeaway: 'Mehr Substitute und längerer Zeithorizont machen die Nachfrage elastischer.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die Nachfrage nach Kraftstoff ist über einen Zeitraum von fünf Jahren deutlich elastischer als innerhalb einer einzelnen Woche.',
                answer: true,
                why: 'Genau! Kurzfristig müssen Pendler tanken; über Jahre wechseln sie Auto, Wohnort oder Verkehrsmittel.',
              },
            },
            {
              title: 'Elastizität & Gesamtumsatz: Der goldene Kipppunkt |ε| = 1',
              text: 'Der **Gesamtumsatz** ist $U = P \\cdot Q$. Erhöhst du den Preis, kämpfen zwei Effekte: Jedes verkaufte Stück bringt mehr ein (**Preiseffekt**), aber du verkaufst weniger Stücke (**Mengeneffekt**). Bei **unelastischer** Nachfrage ($|\\varepsilon| < 1$) gewinnt der Preiseffekt → Umsatz **steigt**. Bei **elastischer** Nachfrage ($|\\varepsilon| > 1$) gewinnt der Mengeneffekt → Umsatz **sinkt**. Genau am Punkt $|\\varepsilon| = 1$ erreicht der Umsatz sein **Maximum**!',
              pitfall: 'Auf einer *linearen* Nachfragekurve ist die Steigung zwar überall gleich, aber die Elastizität ändert sich in jedem Punkt: oben elastisch, in der Mitte |ε| = 1, unten unelastisch!',
              takeaway: 'Unelastisch → Preis hoch steigert Umsatz · Elastisch → Preis runter steigert Umsatz · Maximum bei |ε| = 1.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Ein Unternehmen verkauft aktuell im elastischen Bereich seiner Nachfragekurve (|ε| = 1,8). Wie steigert es seinen Umsatz?',
                options: [
                  'Durch eine moderate Preissenkung',
                  'Durch eine kräftige Preiserhöhung',
                  'Gar nicht, der Umsatz ist bei |ε| = 1,8 bereits maximal',
                ],
                correct: 0,
                why: 'Bei |ε| > 1 wächst die Absatzmenge prozentual stärker, als der Preis sinkt — der Umsatz steigt.',
              },
            },
          ],
          figures: [
            {
              caption: 'Vergleich im Punkt (20 | 50 €): Die steile Kurve reagiert kaum auf Preisänderungen (unelastisch), die flache Kurve stark (elastisch).',
              diagram: {
                type: 'plot',
                title: 'Steile vs. flache Nachfragekurve',
                x: { label: 'Menge Q', min: 0, max: 80 },
                y: { label: 'Preis P (€)', min: 0, max: 105 },
                functions: [
                  { label: 'Unelastisch (steil)', expr: '100 - 2.5*x' },
                  { label: 'Elastisch (flach)', expr: '60 - 0.5*x' },
                ],
                points: [{ x: 20, label: 'Startpunkt (20 | 50 €)' }],
              },
            },
            {
              caption: 'Typische Merkmale unelastischer und elastischer Nachfrage im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Unelastische vs. Elastische Nachfrage',
                columns: [
                  { title: 'Unelastisch (|ε| < 1)', items: ['Kaum Substitute (Insulin, Strom)', 'Lebensnotwendig / kleiner Budgetanteil', 'Preiserhöhung steigert Umsatz'] },
                  { title: 'Elastisch (|ε| > 1)', items: ['Viele Substitute (Kino, Flugreise)', 'Entbehrlich / großer Budgetanteil', 'Preiserhöhung senkt Umsatz'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Kino hebt den Ticketpreis von `10 €` auf `12 €` an (`+20 %`). Die wöchentliche Besucherzahl sinkt von `1.000` auf `700` (`−30 %`). Berechne die Preiselastizität `ε` und vergleiche den Umsatz vorher und nachher.',
            steps: [
              'Prozentuale Preisänderung: `(12 − 10) / 10 = +20 %`',
              'Prozentuale Mengenänderung: `(700 − 1.000) / 1.000 = −30 %`',
              'Preiselastizität: `ε = −30 % / +20 % = −1,5` (`|ε| = 1,5 > 1` → elastisch)',
              'Umsatz vorher: `10 € · 1.000 = 10.000 €`; Umsatz nachher: `12 € · 700 = 8.400 €` (−1.600 €)',
            ],
            answer: '`ε = −1,5` (elastisch). Wegen `|ε| > 1` sinkt der Umsatz durch die Preiserhöhung um `1.600 €`.',
            whatIf: {
              question: 'Was wäre bei einem lebenswichtigen Medikament passiert, wenn die Menge nur um `−4 %` gesunken wäre?',
              answer: 'Dann wäre `ε = −4 % / +20 % = −0,2` (unelastisch), und der Umsatz wäre von `10.000 €` auf `12 € · 960 = 11.520 €` gestiegen.',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Umsatzkurve bei linearer Nachfrage Q(p) = 100 − 2p',
              expr: 'p * (100 - 2 * p)',
              vars: [{ name: 'p', label: 'Preis p', min: 5, max: 45, step: 1, value: 15, unit: '€' }],
              result: { label: 'Gesamtumsatz U(p)', unit: '€' },
              plot: 'p',
              ask: 'Bewege den Preis p von 5 € bis 45 €: Wo erreicht der Umsatz sein Maximum (genau dort gilt |ε| = 1)?',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes Gut seiner typischen kurzfristigen Preiselastizität zu.',
              groups: ['Typisch unelastisch (|ε| < 1)', 'Typisch elastisch (|ε| > 1)'],
              items: [
                { text: 'Insulin für Diabetiker', group: 0 },
                { text: 'Kinotickets am Samstagabend', group: 1 },
                { text: 'Haushaltsstrom in der nächsten Woche', group: 0 },
                { text: 'Eine einzelne Cola-Marke im Supermarktregal', group: 1 },
                { text: 'Benzin für Berufspendler auf dem Land (kurzfristig)', group: 0 },
                { text: 'Pauschal-Urlaubsflüge im Sommer', group: 1 },
              ],
              hints: ['Frag dich: Kann ich kurzfristig leicht verzichten oder auf eine andere Marke/Alternative umsteigen?'],
            },
            {
              type: 'calc',
              problem: 'Ein Musik-Streaming-Dienst erhöht seinen Monatspreis um `+10 %`, die Abonnentenzahl geht um `−4 %` zurück. Berechne den Betrag der Preiselastizität `|ε|`.',
              answer: { type: 'number', value: '0.4', tolerance: 0.02 },
              hints: ['Teile die prozentuale Mengenänderung (`4`) durch die prozentuale Preisänderung (`10`).'],
              steps: ['`|ε| = |−4 % / +10 %| = 0,4` (unelastisch)'],
            },
            {
              type: 'calc',
              problem: 'Ein Freizeitpark erhöht den Eintritt von `40 €` auf `50 €` (`+25 %`). Die tägliche Besucherzahl sinkt von `2.000` auf `1.200` (`−40 %`). Berechne den Betrag der Preiselastizität `|ε|`.',
              answer: { type: 'number', value: '1.6', tolerance: 0.05 },
              hints: ['Rechne `40 % / 25 %`.'],
              steps: ['`%ΔP = (50 − 40) / 40 = +25 %`', '`%ΔQ = (1.200 − 2.000) / 2.000 = −40 %`', '`|ε| = 40 / 25 = 1,6` (elastisch)'],
            },
            {
              type: 'tune',
              prompt: 'Finde den umsatzmaximalen Ticketpreis p für die Nachfragefunktion Q(p) = 120 − 3·p! Der Umsatz lautet U(p) = p · (120 − 3·p).',
              expr: 'p * (120 - 3 * p)',
              vars: [{ name: 'p', label: 'Ticketpreis p', min: 5, max: 38, step: 1, init: 10, unit: '€' }],
              result: { label: 'Gesamtumsatz U(p)', unit: '€' },
              plot: { xVar: 'p' },
              goal: { kind: 'above', value: 1180, claim: 'Erreiche mindestens 1.180 € Umsatz (Maximum bei |ε| = 1)!' },
              predictFirst: {
                q: 'Du startest bei p = 10 € (Umsatz = 900 €, unelastischer Bereich). Was passiert zunächst, wenn du p erhöhst?',
                options: [
                  'Der Umsatz steigt zuerst an bis zum Maximum und fällt danach wieder',
                  'Der Umsatz fällt ab dem ersten Euro sofort',
                  'Der Umsatz steigt unendlich weit, je höher p wird',
                ],
                correct: 0,
              },
              hints: ['Bewege den Regler Richtung Mitte der Preisspanne (Prohibitivpreis ist 40 € → die Hälfte ist 20 €!).'],
              explain: 'Bei `p = 20 €` gilt `Q = 60`, `|ε| = 1` und der Umsatz erreicht sein Maximum von `20 · 60 = 1.200 €`.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in der Preiskalkulation dieser Bäckerei.',
              steps: [
                'Die Bäckerei schätzt die Preiselastizität ihrer Croissants auf |ε| = 2,0 (stark elastisch wegen vieler Wettbewerber).',
                'Sie erhöht den Croissant-Preis um 10 %, sodass die verkaufte Menge um 20 % einbricht.',
                'Der Inhaber freut sich: „Da die Nachfrage elastisch ist, bringt mir eine Preiserhöhung von 10 % garantiert mehr Umsatz!“',
              ],
              errorIndex: 2,
              fixes: [
                'Bei elastischer Nachfrage (`|ε| = 2,0 > 1`) überwiegt der Mengenrückgang (−20 %) die Preiserhöhung (+10 %) — der Umsatz **sinkt** um rund 12 %!',
                'Bei `|ε| = 2,0` darf der Preis nicht geändert werden, weil die Menge konstant bleibt.',
                'Umsatz hängt in der VWL nie von der verkauften Menge ab.',
              ],
              correctFix: 0,
              hints: ['Rechne als Probe mit 1,10 × 0,80 = 0,88 (−12 % Umsatz)!'],
            },
          ],
        }),
      },
    ],
    test: makeSet('seco-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest 1: Angebot, Nachfrage & Preisbildung',
      intro: 'Zeige, dass du Knappheit, Marktgleichgewicht, Kurvenverschiebungen und Preiselastizität sicher beherrschst.',
      tasks: [
        {
          type: 'calc',
          problem: 'Du verzichtest für einen Tagesausflug (Bahnticket `45 €`) auf eine 6-Stunden-Schicht zu `20 €/Stunde`. Wie hoch sind deine gesamten ökonomischen Kosten in Euro?',
          answer: { type: 'number', value: '165', tolerance: 0.5 },
          hints: ['Addiere direkte Kosten (`45 €`) und Opportunitätskosten (`6 · 20 €`).'],
          steps: ['`45 € + 120 € = 165 €`'],
        },
        {
          type: 'calc',
          problem: 'Gegeben sind `P_D = 150 − 3 · Q` und `P_S = 30 + 2 · Q`. Berechne die Gleichgewichtsmenge `Q*`.',
          answer: { type: 'number', value: '24', tolerance: 0.1 },
          hints: ['Löse `150 − 3Q = 30 + 2Q` nach `Q` auf.'],
          steps: ['`120 = 5Q` → `Q* = 24`'],
        },
        {
          type: 'classify',
          prompt: 'Ordne die vier Aussagen den richtigen mikroökonomischen Begriffen zu.',
          groups: ['Opportunitätskosten / Sunk Costs', 'Kurvenverschiebung', 'Elastizität'],
          items: [
            { text: 'Bereits bezahltes, nicht erstattbares Ticket spielt für Zukunftsentscheidungen keine Rolle', group: 0 },
            { text: 'Sinkende Halbleiterpreise drücken die Angebotskurve für Laptops nach rechts', group: 1 },
            { text: 'Bei |ε| = 0,3 steigert eine Preiserhöhung den Gesamtumsatz', group: 2 },
            { text: 'Steigende Einkommen erhöhen die Nachfrage nach Fernreisen bei jedem Preis', group: 1 },
          ],
          hints: ['Ordne nach Grundbegriff: Verzicht/vergangene Kosten, äußerer Marktschock oder Prozentreaktion.'],
        },
        {
          type: 'calc',
          problem: 'Ein Energieversorger hebt den Preis um `+15 %`, der Verbrauch fällt kurzfristig um `−3 %`. Berechne den Betrag der Preiselastizität `|ε|`.',
          answer: { type: 'number', value: '0.2', tolerance: 0.02 },
          hints: ['Rechne `3 % / 15 %`.'],
          steps: ['`|ε| = 3 / 15 = 0,2` (stark unelastisch)'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Stufe 1 sind uneingeschränkt richtig?',
          options: [
            'Ein Marktpreis unterhalb von P* erzeugt einen Nachfrageüberschuss',
            'Im Umsatzmaximum einer linearen Nachfragekurve gilt |ε| = 1',
            'Eine Änderung des Eigenpreises verschiebt stets die gesamte Nachfragekurve',
            'Die Konsumentenrente ist das Dreieck zwischen Nachfragekurve und Marktpreis P*',
          ],
          correct: [0, 1, 3],
          hints: ['Eine Änderung des eigenen Preises erzeugt nur eine Bewegung *auf* derselben Kurve.'],
        },
      ],
    }),
    project: {
      title: 'Praxis-Projekt Stufe 1: Marktanalyse & Preisstrategie für ein lokales Produkt',
      brief: 'Wähle ein konkretes Alltagsprodukt deiner Region (z. B. Specialty-Kaffee, Boulderhallen-Eintritt oder E-Bike-Verleih) und erstelle eine 3-teilige mikroökonomische Kurzanalyse.',
      steps: [
        'Stelle eine plausible lineare Nachfrage- und Angebotsgleichung auf und berechne Gleichgewichtspreis P*, Menge Q* und Konsumentenrente KR.',
        'Analysiere zwei reale Schocks (1 Nachfrage-, 1 Angebotsschock) und erkläre jeweils sauber, warum sich die Kurve verschiebt statt nur auf ihr zu wandern.',
        'Schätze die Preiselastizität |ε| anhand der 4 Determinanten (Substitute, Notwendigkeit, Budgetanteil, Zeithorizont) ein und leite eine konkrete Preisempfehlung für den Umsatz ab.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Gleichgewicht (P*, Q*) und Konsumentenrente rechnerisch korrekt bestimmt', points: 4 },
        { criterion: 'Nachfrage- und Angebotsschock eindeutig von Eigenpreisbewegungen abgegrenzt', points: 3 },
        { criterion: 'Elastizität schlüssig begründet und korrekt mit der Umsatzwirkung verknüpft', points: 3 },
      ],
      solution: `**Mikroökonomische Kurzanalyse: Boulderhallen-Tageskarte**

1. **Gleichgewicht & Renten:**
   - Nachfrage: \`P_D = 30 − 0,1 · Q\` | Angebot: \`P_S = 6 + 0,05 · Q\` (Q = Tagesgäste).
   - Gleichsetzen: \`30 − 0,1Q = 6 + 0,05Q\` → \`24 = 0,15Q\` → **Q* = 160 Gäste**, **P* = 14 €**.
   - Konsumentenrente: \`KR = 0,5 · (30 − 14) · 160 = 1.280 €\` pro Tag.

2. **Zwei reale Schocks:**
   - *Nachfrageschock (rechts):* Eine neue Uni-Sportkooperation bringt hunderte Studierende → Nachfragekurve verschiebt sich nach rechts → P* und Q* steigen.
   - *Angebotsschock (links):* Stark steigende Heiz- und Hallenstromkosten erhöhen die Grenzkosten → Angebotskurve wandert nach links/oben → P* steigt, Q* sinkt (Gäste bewegen sich auf ihrer bestehenden Nachfragekurve).

3. **Elastizität & Preisstrategie:**
   - Freizeit-Sport hat viele Substitute (Fitnessstudio, Laufen, andere Hallen) und ist nicht lebensnotwendig → Nachfrage ist **elastisch** (\`|ε| > 1\`, etwa 1,4–1,8).
   - *Empfehlung:* Eine pauschale Preiserhöhung würde den Umsatz eher senken. Besser: Preisdifferenzierung (günstigere Vormittags-Tarife für preissensible Studierende, regulärer Preis zur unelastischeren Stoßzeit ab 18 Uhr).`,
    },
  };

  /* ==========================================================================
     STUFE 2: STAATSEINGRIFFE, MARKTFORMEN & MARKTVERSAGEN
     ========================================================================== */
  const s2: Stage = {
    id: 'seco-st2',
    name: 'Stufe 2: Staatseingriffe, Marktformen & Marktversagen',
    goal: 'Steuern, Subventionen, Preisdeckel, Mindestlöhne, Monopole und Spieltheorie (Gefangenendilemma) präzise modellieren.',
    sheet: `# VWL Stufe 2 – Spickzettel

- **Mengensteuer & Steuerkeil:** $P_K - P_V = t$. Gehandelte Menge sinkt von $Q^*$ auf $Q_t$. Steuereinnahmen $T = t \\cdot Q_t$ sind ein Transfer, kein Verlust — der echte **Wohlfahrtsverlust (Deadweight Loss)** ist das Harberger-Dreieck $\\text{DWL} = \\frac{1}{2} \\cdot t \\cdot (Q^* - Q_t)$.
- **Steuerinzidenz:** Unabhängig vom gesetzlichen Steuerschuldner trägt immer die **unelastischere** Marktseite den größeren Teil der Steuerlast.
- **Bindender Höchstpreis ($P_{\\max} < P^*$):** Erzeugt **Nachfrageüberschuss (Mangel)**, Wartelisten, Qualitätsrückgang und DWL (Beispiel: starrer Mietdeckel). Über $P^*$ ist er **nicht bindend**.
- **Bindender Mindestpreis ($P_{\\min} > P^*$):** Erzeugt im Standardmodell **Angebotsüberschuss** und DWL (Beispiel: Agrar-Mindestpreise; am Arbeitsmarkt bei Monopson-Macht der Arbeitgeber nuancierter!).
- **Monopol vs. Wettbewerb:** Im Wettbewerb gilt $P = \\text{MC}$; ein Monopolist maximiert Gewinn bei $\\text{MR} = \\text{MC}$ (Cournot-Punkt) mit **kleinerer Menge** und **höherem Preis** ($P_M > \\text{MC}$) → Monopol-Wohlfahrtsverlust.
- **Spieltheorie & Gefangenendilemma:** Im **Nash-Gleichgewicht** hat kein Spieler einen Anreiz, einseitig abzuweichen — im Gefangenendilemma ist es individuell rational (dominante Strategie), aber kollektiv schlechter als Kooperation. Deshalb zerfallen Kartelle oft von innen!`,
    lessons: [
      /* ----------------------------------------------------------------------
         LEKTION 4: Steuern, Subventionen & Wohlfahrtsverlust (Deadweight Loss)
         ---------------------------------------------------------------------- */
      {
        id: 'seco-l4',
        title: 'Steuern, Subventionen & Wohlfahrtsverlust (Deadweight Loss)',
        goal: 'Steuerkeil, Steuerinzidenz, Steuereinnahmen und Deadweight Loss exakt berechnen sowie Subventionen ökonomisch bewerten.',
        set: makeSet('seco-l4-set', now, {
          kind: 'general',
          topic: 'Steuern, Subventionen & Deadweight Loss',
          intro: 'Eine Steuer nimmt Käufern und Verkäufern mehr weg, als der Staat einnimmt. Wo verschwindet die Differenz — und wer zahlt am Ende wirklich?',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Steuer-Forensik im Haushaltsausschuss',
            role: 'Finanzwissenschaftler/in',
            setting: 'Das Finanzministerium prüft eine neue Mengensteuer von 20 € pro Einheit und verspricht „null Belastung für Verbraucher“.',
            goal: 'Überprüfe im Markt-Labor, wer die Steuer wirklich trägt und wie groß der Wohlfahrtsverlust ausfällt.',
          },
          glossary: [
            { term: 'Steuerkeil', def: 'Differenz zwischen Käuferpreis P_K und Verkäuferpreis P_V exakt in Höhe der Mengensteuer t.' },
            { term: 'Steuerinzidenz', def: 'Wirtschaftliche Aufteilung der Steuerlast zwischen Käufern und Verkäufern (bestimmt durch Elastizitäten).' },
            { term: 'Wohlfahrtsverlust (DWL)', def: 'Deadweight Loss (Zusatzlast): Verlorene KR + PR durch Tauschgeschäfte, die wegen der Steuer unterbleiben.' },
            { term: 'Subvention', def: 'Staatlicher Zuschuss pro Einheit (negative Steuer): Verkäufer erhalten mehr, als Käufer zahlen.' },
          ],
          hook: {
            title: 'Erst einschätzen: Gesetzlicher Zahler = wirtschaftlicher Träger?',
            text: 'Der Staat führt eine Zuckersteuer von 0,40 € pro Liter Limonade ein. Im Gesetz steht: „Die Steuer ist ausschließlich von den Getränkeherstellern zu entrichten.“',
            check: {
              type: 'choice',
              q: 'Tragen die Hersteller deshalb garantiert 100 % der Steuerlast?',
              options: [
                'Ja, der Gesetzestext legt die wirtschaftliche Belastung endgültig fest',
                'Nein — über höhere Regalpreise wälzen sie einen Teil auf die Käufer ab; entscheidend sind die Elastizitäten',
                'Nein — die Kunden zahlen gesetzlich immer 100 %',
              ],
              correct: 1,
              why: 'Die Steuerinzidenz hängt nicht davon ab, wer überweist, sondern wer schlechter ausweichen kann (unelastischere Marktseite).',
            },
          },
          bites: [
            {
              title: 'Mengensteuer & Steuerkeil im Markt-Labor',
              text: 'Eine **Mengensteuer** $t$ pro verkaufter Einheit schiebt einen **Steuerkeil** zwischen den Bruttopreis der Käufer ($P_K$) und den Nettoerlös der Verkäufer ($P_V$): $P_K - P_V = t$. Grafisch verschiebt sich die Angebotskurve um $t$ nach oben. Die gehandelte Menge schrumpft von $Q^*$ auf $Q_t$, der Staat erzielt **Steuereinnahmen** $T = t \\cdot Q_t$.',
              analogy: 'Wie eine Mautschranke zwischen zwei Städten: Weniger Pendler fahren hinüber, der Brutto-Weg wird teurer, und beim Händler bleibt netto weniger hängen.',
              takeaway: 'Eine Mengensteuer hebt P_K, senkt P_V und verringert die gehandelte Menge Q_t.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Auf einem Markt mit P* = 50 € wird eine Mengensteuer von t = 12 € eingeführt. Welche Kombination aus Käuferpreis P_K und Verkäuferpreis P_V ist plausibel?',
                options: [
                  'P_K = 57 € und P_V = 45 € (Differenz = 12 €)',
                  'P_K = 62 € und P_V = 62 €',
                  'P_K = 50 € und P_V = 50 €',
                ],
                correct: 0,
                why: 'Zwischen Käuferpreis und Verkäuferpreis muss exakt der Steuerkeil t = 12 € liegen: 57 € − 45 € = 12 €.',
              },
            },
            {
              title: 'Steuerinzidenz & das Wohlfahrtsverlust-Dreieck (DWL)',
              text: 'Wer den größeren Anteil des Steuerkeils schultert (**Steuerinzidenz**), entscheidet die relative Elastizität: Die **unelastischere** Marktseite trägt mehr Last. Noch wichtiger: Durch die verdrängten Tauschgeschäfte $(Q^* - Q_t)$ entsteht ein reiner **Wohlfahrtsverlust (Deadweight Loss, DWL)** — das Dreieck zwischen Nachfrage, Angebot und $Q_t$: $\\text{DWL} = \\frac{1}{2} \\cdot t \\cdot (Q^* - Q_t)$. Steuereinnahmen $T$ sind dagegen *kein* DWL, sondern ein Transfer an den Staat!',
              figure: 0,
              takeaway: 'DWL wächst quadratisch mit der Steuer t — eine Verdopplung der Steuer vervierfacht den Wohlfahrtsverlust!',
              check: {
                type: 'tf',
                statement: 'Die Steuereinnahmen des Staates gehören vollständig zum Wohlfahrtsverlust (Deadweight Loss).',
                answer: false,
                why: 'Falsch! Steuereinnahmen fließen an die Allgemeinheit (Transfer). Nur die verlorene Rente der *nicht mehr stattfindenden* Käufe ist DWL.',
              },
            },
            {
              title: 'Subventionen: Der umgekehrte Keil',
              text: 'Eine **Subvention** $s$ pro Einheit ist eine *negative Steuer*: Verkäufer erhalten $P_V = P_K + s$, die gehandelte Menge steigt *über* $Q^*$ hinaus auf $Q_s$. Doch Achtung: Auf einem ansonsten funktionierenden Markt kosten die zusätzlichen Einheiten in der Herstellung mehr, als Käufer dafür zu zahlen bereit sind — der Steuerzahler zahlt mehr, als KR und PR zusammen gewinnen! Auch Subventionen erzeugen dann einen **DWL** (Ausnahme: sie fördern echte positive Externalitäten wie Impfungen oder Grundlagenforschung).',
              contrast: {
                myth: '„Subventionen vergrößern immer den gesellschaftlichen Wohlstand, weil mehr produziert wird.“',
                reality: 'Ohne Marktversagen führen Subventionen zu Überproduktion: Einheiten werden hergestellt, deren Kosten den Nutzen übersteigen → DWL!',
                why: 'Effizient sind nur Tauschgeschäfte, bei denen die Zahlungsbereitschaft mindestens den Grenzkosten entspricht.',
              },
              takeaway: 'Steuern drosseln unter Q*, Subventionen blähen über Q* — ohne Externalität entsteht in beiden Fällen DWL.',
              check: {
                type: 'choice',
                q: 'Wann kann eine staatliche Subvention die gesellschaftliche Wohlfahrt ausnahmsweise *erhöhen*?',
                options: [
                  'Wenn das Gut starke positive Externalitäten erzeugt (z. B. Impfungen oder klimafreundliche Forschung)',
                  'Immer, sobald der Preis unter Null fällt',
                  'Nie, weil Subventionen keine Wirkung auf die Menge haben',
                ],
                correct: 0,
                why: 'Bei positiven Externalitäten produziert der freie Markt zu wenig — eine gezielte Subvention kann diese Lücke schließen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Mengensteuer t = 20 € auf P_D = 100 − Q und P_S = 20 + Q: Q sinkt von 40 auf 30, P_K steigt auf 70 €, P_V sinkt auf 50 €, DWL = 100 €.',
              diagram: {
                type: 'plot',
                title: 'Steuerkeil & Angebotsverschiebung (t = 20 €)',
                x: { label: 'Menge Q', min: 0, max: 65 },
                y: { label: 'Preis P (€)', min: 0, max: 110 },
                functions: [
                  { label: 'Nachfrage P_D', expr: '100 - x' },
                  { label: 'Angebot P_S', expr: '20 + x' },
                  { label: 'Angebot + Steuer (t=20)', expr: '40 + x' },
                ],
                points: [
                  { x: 40, label: 'Freies GG (40 | 60 €)' },
                  { x: 30, label: 'Mit Steuer (30 | 70 €)' },
                ],
              },
            },
          ],
          example: {
            problem: 'Auf einem Markt gilt `P_D = 100 − Q` und `P_S = 20 + Q`. Der Staat erhebt eine Mengensteuer von `t = 20 €`. Berechne `Q*`, `Q_t`, `P_K`, `P_V`, Steuereinnahmen `T` und Wohlfahrtsverlust `DWL`.',
            steps: [
              'Freies Gleichgewicht: `100 − Q = 20 + Q` → `Q* = 40`, `P* = 60 €`.',
              'Mit Steuer (`P_S + t = 40 + Q`): `100 − Q = 40 + Q` → `60 = 2 · Q` → `Q_t = 30`.',
              'Preise: Käuferpreis `P_K = 100 − 30 = 70 €`, Verkäuferpreis `P_V = 70 − 20 = 50 €` (beide Seiten tragen je 10 €, da beide Kurven gleich steil sind).',
              'Steuereinnahmen: `T = 20 € · 30 = 600 €`.',
              'Wohlfahrtsverlust: `DWL = 0,5 · t · (Q* − Q_t) = 0,5 · 20 € · (40 − 30) = 100 €`.',
            ],
            answer: '`Q_t = 30`, `P_K = 70 €`, `P_V = 50 €`, `T = 600 €`, `DWL = 100 €`.',
            whatIf: {
              question: 'Was passiert mit dem DWL, wenn die Steuer auf `t = 40 €` verdoppelt wird?',
              answer: 'Dann sinkt `Q_t` auf `20` (`ΔQ = 20`) und `DWL = 0,5 · 40 · 20 = 400 €` — der Wohlfahrtsverlust **vervierfacht** sich!',
            },
          },
          labs: [
            {
              type: 'market',
              preset: 'tax',
              mode: 'supply_demand',
              ask: 'Verdopple die Mengensteuer im Labor und vergleiche, wie stark Steuereinnahmen und Wohlfahrtsverlust (DWL) wachsen!',
            },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'In einem Markt gilt `P_D = 120 − Q` und `P_S = 20 + Q` (freies Gleichgewicht `Q* = 50`). Nun wird eine Mengensteuer von `t = 20 €` eingeführt (`P_S + t = 40 + Q`). Berechne die neue gehandelte Menge `Q_t`.',
              answer: { type: 'number', value: '40', tolerance: 0.1 },
              hints: ['Setze `120 − Q = 40 + Q` und löse nach `Q` auf.'],
              steps: ['`120 − Q = 40 + Q`', '`80 = 2Q`', '`Q_t = 40`'],
            },
            {
              type: 'calc',
              problem: 'Im selben Markt sinkt die Menge durch die Mengensteuer `t = 20 €` von `Q* = 50` auf `Q_t = 40`. Berechne den Wohlfahrtsverlust `DWL = 0,5 · t · (Q* − Q_t)` in Euro.',
              answer: { type: 'number', value: '100', tolerance: 0.5 },
              hints: ['Rechne `0,5 · 20 · (50 − 40)`.'],
              steps: ['`ΔQ = 50 − 40 = 10`', '`DWL = 0,5 · 20 € · 10 = 100 €`'],
            },
            {
              type: 'calc',
              problem: 'Wie hoch sind im selben Markt (`t = 20 €`, `Q_t = 40`) die gesamten Steuereinnahmen `T` des Staates in Euro?',
              answer: { type: 'number', value: '800', tolerance: 0.5 },
              hints: ['Multipliziere Steuersatz `t` mit der tatsächlich gehandelten Menge `Q_t`.'],
              steps: ['`T = 20 € · 40 = 800 €`'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Denkfehler in diesem Wahlkampf-Versprechen.',
              steps: [
                'Die Regierung beschließt eine neue Kerosin- und Ticketabgabe von 30 € pro Kurzstreckenflug.',
                'Im Gesetz wird festgelegt, dass ausschließlich die Fluggesellschaften die Abgabe abführen müssen.',
                'Deshalb verspricht der Minister: „Für Passagiere wird kein einziger Flug teurer — 100 % zahlen allein die Airlines!“',
              ],
              errorIndex: 2,
              fixes: [
                'Wer eine Steuer wirtschaftlich trägt (Steuerinzidenz), hängt von den Elastizitäten ab — gerade Geschäftsreisende mit unelastischer Nachfrage tragen einen großen Teil über höhere Ticketpreise.',
                'Wenn Airlines die Steuer abführen, sinken Ticketpreise automatisch um 30 €.',
                'Steuern wirken sich nur dann auf Preise aus, wenn sie auf dem Kassenbon stehen.',
              ],
              correctFix: 0,
              hints: ['Unterscheide zwischen gesetzlichem Steuerschuldner und wirtschaftlicher Steuerinzidenz!'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Steuern, Subventionen und Wohlfahrt treffen zu?',
              options: [
                'Je unelastischer die Nachfrage im Vergleich zum Angebot, desto größer der Steueranteil der Käufer',
                'Eine Verdopplung einer Mengensteuer vervierfacht in linearen Märkten den Wohlfahrtsverlust (DWL)',
                'Steuereinnahmen zählen 1:1 als vernichtete Wohlfahrt (DWL)',
                'Subventionen können ohne positive Externalitäten ebenfalls einen Wohlfahrtsverlust verursachen',
              ],
              correct: [0, 1, 3],
              hints: ['Steuereinnahmen sind ein Transfer an den Staat — nur verdrängte (oder ineffizient aufgeblähte) Mengen erzeugen DWL.'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 5: Höchst- & Mindestpreise
         ---------------------------------------------------------------------- */
      {
        id: 'seco-l5',
        title: 'Höchst- & Mindestpreise: Mietpreisbremse & Mindestlohn im Modell',
        goal: 'Bindende von nicht-bindenden Preiskontrollen unterscheiden, Mangel- und Überschussmengen berechnen und politische Alternativen abwägen.',
        set: makeSet('seco-l5-set', now, {
          kind: 'general',
          topic: 'Höchstpreise, Mindestpreise & Arbeitsmarkt',
          intro: 'Mieten sind zu hoch, Löhne zu niedrig — warum nicht einfach per Gesetz die „richtigen“ Preise festlegen? Das Marktmodell zeigt die Chancen und die versteckten Nebenwirkungen.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Wohnungsnot & Lohnuntergrenze in der DACH-Großstadt',
            role: 'Stadtökonom/in',
            setting: 'In einer wachsenden Stadt explodieren die Mieten. Der Stadtrat debattiert einen starren Mietdeckel versus Wohngeld & Neubau-Offensive.',
            goal: 'Quantifiziere Nachfrage- und Angebotsüberschüsse im Labor und entwickle eine nachhaltige Empfehlung.',
          },
          glossary: [
            { term: 'Bindender Höchstpreis', def: 'Gesetzliche Preisobergrenze unterhalb des Gleichgewichtspreises P* → erzeugt Nachfrageüberschuss (Mangel).' },
            { term: 'Bindender Mindestpreis', def: 'Gesetzliche Preisuntergrenze oberhalb des Gleichgewichtspreises P* → erzeugt Angebotsüberschuss.' },
            { term: 'Monopson', def: 'Marktform mit nur einem (oder sehr marktmächtigem) Nachfrager — etwa dem einzigen großen Arbeitgeber einer Region.' },
          ],
          hook: {
            title: 'Erst einschätzen: Was passiert nach einem starren Mietdeckel?',
            text: 'Die durchschnittliche Marktmiete für 2-Zimmer-Wohnungen liegt bei 1.200 €. Die Stadt deckelt alle Mieten dauerhaft auf 750 €.',
            check: {
              type: 'choice',
              q: 'Wie reagieren Wohnungssuchende und Vermieter/Bauherren auf diesen Deckel?',
              options: [
                'Mehr Menschen suchen, aber weniger Vermieter bieten an oder bauen neu → akuter Wohnungsmangel',
                'Das Angebot an Neubauwohnungen verdoppelt sich sofort',
                'Jeder Wohnungssuchende erhält garantiert innerhalb einer Woche eine Wohnung für 750 €',
              ],
              correct: 0,
              why: 'Ein bindender Höchstpreis (< P*) vergrößert die nachgefragte Menge und schrumpft die angebotene Menge → Nachfrageüberschuss.',
            },
          },
          bites: [
            {
              title: 'Bindende Höchstpreise: Warum Mietdeckel Schlangen erzeugen',
              text: 'Ein **Höchstpreis** (Preisdeckel) ist nur **bindend**, wenn er *unter* dem freien Gleichgewichtspreis $P^*$ liegt ($P_{\\max} < P^*$). Dann wollen deutlich mehr Menschen kaufen ($Q_D$) als Anbieter liefern ($Q_S$). Es entsteht ein dauerhafter **Nachfrageüberschuss (Mangel)** $Q_D - Q_S$. Die knappe Ware wird nun nicht mehr über den Preis, sondern über Wartelisten, Beziehungen, Schwarzmarkt-Abstandszahlungen oder sinkende Qualität (unterlassene Sanierungen) verteilt — und es entsteht ein **Wohlfahrtsverlust (DWL)**.',
              analogy: 'Wie ein beliebtes Konzert mit 100 Plätzen, dessen Tickets für 5 € verkauft werden: Es gibt nicht mehr Plätze, nur endlos lange Schlangen und Schwarzhandel.',
              takeaway: 'Ein Preisdeckel unter P* senkt zwar den Preis für Glückliche, schafft aber Mangel und bremst Neubau.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Auf einem Markt beträgt der Gleichgewichtspreis 80 €. Der Staat setzt einen gesetzlichen Höchstpreis von 100 €. Was passiert?',
                options: [
                  'Nichts — der Höchstpreis liegt über P* und ist daher nicht bindend',
                  'Es entsteht sofort ein starker Nachfrageüberschuss',
                  'Der Marktpreis springt automatisch auf 100 €',
                ],
                correct: 0,
                why: 'Ein Höchstpreis von 100 € erlaubt den freien Preis von 80 € weiterhin — er bindet nicht!',
              },
            },
            {
              title: 'Mindestpreise & der Mindestlohn — Lehrbuch vs. Realität',
              text: 'Ein **bindender Mindestpreis** liegt *über* dem Gleichgewichtspreis ($P_{\\min} > P^*$) und erzeugt im Wettbewerbsmodell einen **Angebotsüberschuss** $Q_S - Q_D$ (berühmtes Beispiel: EU-Agrar-Mindestpreise mit „Butterbergen“). Auf dem **Arbeitsmarkt** entspricht ein bindender **Mindestlohn** diesem Modell: Zu einem Lohn über dem Wettbewerbslohn sinkt die Arbeitsnachfrage, während mehr Menschen arbeiten wollen. **Wichtige moderne Nuance:** Besitzt ein Arbeitgeber lokale Nachfragemacht (**Monopson**), drückt er Löhne künstlich unter das Wettbewerbsniveau — ein moderater Mindestlohn kann dann Löhne anheben, *ohne* Jobs zu vernichten!',
              pitfall: 'Weder „jeder Mindestlohn kostet massiv Jobs“ noch „ein Mindestlohn von 40 €/h hat null Nebenwirkungen“ stimmt — es kommt auf Höhe und Marktstruktur an!',
              takeaway: 'Über P* erzeugt ein Mindestpreis im Wettbewerbsmodell Überschuss — bei Monopson-Macht kann ein moderater Mindestlohn sogar effizienter sein.',
              check: {
                type: 'tf',
                statement: 'Ein gesetzlicher Mindestpreis unterhalb des freien Gleichgewichtspreises P* ist nicht bindend und erzeugt keinen Angebotsüberschuss.',
                answer: true,
                why: 'Stimmt! Wenn der Marktpreis ohnehin bei 20 € liegt, greift ein Mindestpreis von 12 € überhaupt nicht ein.',
              },
            },
            {
              title: 'Vergleich & gezielte Politik-Alternativen',
              text: 'Preiskontrollen behandeln das *Symptom* (hoher Preis), zerstören aber das *Preissignal* für Knappheit. Ökonomen bevorzugen oft zielgenauere Werkzeuge: Gegen hohe Mieten helfen **Angebotsausweitung** (Bauland, schnellere Genehmigungen, sozialer Wohnungsbau) plus **Wohngeld** für Haushalte mit kleinem Einkommen — so bleibt der Neubau-Anreiz intakt und Bedürftige werden direkt entlastet.',
              takeaway: 'Subjektförderung (Wohngeld) + mehr Angebot schlägt starre Preisdeckel meist deutlich.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum befürworten viele Ökonomen Wohngeld + mehr Neubau eher als einen dauerhaften starren Mietdeckel?',
                options: [
                  'Weil bedürftige Haushalte gezielt entlastet werden, ohne die Investitionsanreize für neuen Wohnraum zu zerstören',
                  'Weil Wohngeld den Wohnungsbedarf auf null senkt',
                  'Weil Neubauten nichts kosten',
                ],
                correct: 0,
                why: 'Die Kombination adressiert sowohl die soziale Härte (Wohngeld) als auch die eigentliche Ursache der Knappheit (zu wenig Angebot).',
              },
            },
          ],
          figures: [
            {
              caption: 'Systematischer Vergleich von bindendem Höchstpreis und bindendem Mindestpreis im Wettbewerbsmarkt.',
              diagram: {
                type: 'compare',
                title: 'Höchstpreis vs. Mindestpreis',
                columns: [
                  { title: 'Bindender Höchstpreis (< P*)', items: ['Beispiel: Starrer Mietdeckel', 'Folge: Nachfrageüberschuss (Mangel)', 'Nebenwirkung: Wartelisten & weniger Neubau'] },
                  { title: 'Bindender Mindestpreis (> P*)', items: ['Beispiel: Agrar-Mindestpreis / hoher Mindestlohn', 'Folge: Angebotsüberschuss', 'Nebenwirkung: Unverkaufte Mengen / Jobrisiko'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Auf einem städtischen Mietmarkt gilt `P_D = 100 − Q` und `P_S = 10 + 0,8 · Q` (`Q* = 50`, `P* = 50`). Es wird ein bindender Mietdeckel bei `P_max = 34` verhängt. Berechne die nachgefragte Menge `Q_D`, die angebotene Menge `Q_S` und den Wohnungsmangel.',
            steps: [
              'Nachgefragte Menge bei `P = 34`: `34 = 100 − Q_D` → `Q_D = 66` Wohnungen.',
              'Angebotene Menge bei `P = 34`: `34 = 10 + 0,8 · Q_S` → `24 = 0,8 · Q_S` → `Q_S = 30` Wohnungen.',
              'Wohnungsmangel (Nachfrageüberschuss): `Q_D − Q_S = 66 − 30 = 36` unversorgte Haushalte.',
            ],
            answer: 'Gehandelt werden nur noch `30` Wohnungen (statt `50`), es fehlen `36` Wohnungen!',
            whatIf: {
              question: 'Was würde bei einem Höchstpreis von `P_max = 60` passieren?',
              answer: 'Da `60 > P* = 50`, wäre der Deckel **nicht bindend** — der Markt bliebe unverändert bei `P* = 50` und `Q* = 50`.',
            },
          },
          labs: [
            {
              type: 'market',
              preset: 'rent_cap',
              mode: 'supply_demand',
              ask: 'Senke im Labor den Preisdeckel (Miete) weiter ab und prüfe danach das Preset „Mindestpreis / -lohn“ — vergleiche Mangel, Überschuss und DWL!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Maßnahme (Markt mit Gleichgewichtspreis P* = 50 €) richtig ein.',
              groups: ['Bindender Höchstpreis', 'Bindender Mindestpreis', 'Nicht-bindende Grenze'],
              items: [
                { text: 'Gesetzlicher Höchstpreis von 35 €', group: 0 },
                { text: 'Gesetzlicher Mindestpreis von 65 €', group: 1 },
                { text: 'Gesetzlicher Höchstpreis von 70 €', group: 2 },
                { text: 'Gesetzlicher Mindestpreis von 40 €', group: 2 },
                { text: 'Starrer Mietdeckel 30 % unter Marktmiete', group: 0 },
                { text: 'Staatliche Milch-Preisgarantie 25 % über Marktpreis', group: 1 },
              ],
              hints: ['Höchstpreis bindet nur UNTER P*, Mindestpreis nur ÜBER P*!'],
            },
            {
              type: 'calc',
              problem: 'Auf einem Markt gilt `P_D = 100 − Q` und `P_S = 20 + Q` (`P* = 60`, `Q* = 40`). Ein bindender Höchstpreis von `P_max = 40` wird eingeführt. Wie groß ist der entstehende Nachfrageüberschuss `Q_D − Q_S`?',
              answer: { type: 'number', value: '40', tolerance: 0.2 },
              hints: ['Berechne `Q_D = 100 − 40` und `Q_S = 40 − 20`, dann bilde die Differenz `Q_D − Q_S`.'],
              steps: ['`Q_D = 100 − 40 = 60`', '`Q_S = 40 − 20 = 20`', 'Nachfrageüberschuss: `60 − 20 = 40`'],
            },
            {
              type: 'calc',
              problem: 'Auf einem Wettbewerbs-Arbeitsmarkt gilt Arbeitsnachfrage `W_D = 30 − 0,5 · L` und Arbeitsangebot `W_S = 6 + 0,5 · L` (`W* = 18 €`). Ein Mindestlohn von `W_min = 22 €` wird gesetzt. Wie groß ist der Angebotsüberschuss `L_S − L_D`?',
              answer: { type: 'number', value: '16', tolerance: 0.2 },
              hints: ['Setze `22 = 30 − 0,5 · L_D` und `22 = 6 + 0,5 · L_S` und subtrahiere `L_S − L_D`.'],
              steps: ['`0,5 · L_D = 8` → `L_D = 16`', '`0,5 · L_S = 16` → `L_S = 32`', 'Angebotsüberschuss: `32 − 16 = 16`'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in dieser Analyse zu einem gesetzlichen Mindestpreis.',
              steps: [
                'Der freie Gleichgewichtspreis für regionalen Bio-Honig liegt bei 12 € pro Glas.',
                'Der Verband setzt einen gesetzlichen Mindestpreis von 8 € pro Glas durch.',
                'Dadurch entstehen sofort riesige unverkäufliche Honigberge (Angebotsüberschuss) und ein Wohlfahrtsverlust.',
              ],
              errorIndex: 2,
              fixes: [
                'Ein Mindestpreis von 8 € liegt **unter** dem Gleichgewichtspreis von 12 € — er ist **nicht bindend** und löst keinerlei Überschuss aus.',
                'Mindestpreise erzeugen grundsätzlich Nachfrageüberschüsse.',
                'Ein Mindestpreis von 8 € zwingt alle Imker, den Preis auf 8 € zu senken.',
              ],
              correctFix: 0,
              hints: ['Vergleiche 8 € mit dem freien Gleichgewichtspreis von 12 €!'],
            },
            {
              type: 'scenario',
              prompt: 'Steuere die Wohnungspolitik einer wachsenden Stadt durch 3 Entscheidungen — halte Wohnraumangebot, soziale Entlastung und Stadthaushalt im Blick!',
              start: 'w1',
              meters: [
                { id: 'wohnraum', label: 'Wohnraum-Angebot', init: 45, min: 0, max: 100, unit: 'Pkt' },
                { id: 'entlastung', label: 'Soziale Entlastung', init: 40, min: 0, max: 100, unit: 'Pkt' },
                { id: 'haushalt', label: 'Haushalts-Solidität', init: 65, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 'w1',
                  text: 'Die Mieten sind in drei Jahren um 25 % gestiegen, weil 40.000 Menschen zugezogen sind, aber kaum gebaut wurde. Welche Hauptmaßnahme schlägst du vor?',
                  choices: [
                    {
                      text: 'Gezieltes Wohngeld für Geringverdiener + schnelle Baugenehmigungen & Nachverdichtung',
                      next: 'w2',
                      score: 2,
                      feedback: 'Stark! Du hilfst Bedürftigen direkt und verschiebst gleichzeitig die Angebotskurve nach rechts.',
                      effects: { wohnraum: 25, entlastung: 25, haushalt: -10 },
                    },
                    {
                      text: 'Dauerhaften starren Mietdeckel 35 % unter Marktmiete für alle Bestands- und Neubauten',
                      next: 'w2',
                      score: 0,
                      feedback: 'Kurzfristig günstig für Bestandsmieter — aber Bauprojekte werden gestoppt und der Mangel verschärft sich dramatisch.',
                      effects: { wohnraum: -25, entlastung: 10 },
                    },
                  ],
                },
                {
                  id: 'w2',
                  text: 'Ein kommunales Grundstück am Bahnhof wird frei. Zwei Konzepte liegen vor.',
                  choices: [
                    {
                      text: 'Aufstockung & gemischtes Quartier mit 40 % gefördertem Wohnraum und klaren Baufristen',
                      next: 'w3',
                      score: 2,
                      feedback: 'Effiziente Angebotsausweitung — vergrößert Q_S dauerhaft und dämpft den Mietdruck marktverträglich.',
                      effects: { wohnraum: 20, entlastung: 20, haushalt: -5 },
                    },
                    {
                      text: 'Grundstück unbebaut lassen, um „Spekulation“ komplett zu verhindern',
                      next: 'w3',
                      score: 0,
                      feedback: 'Verknappt das Angebot zusätzlich und treibt die Gleichgewichtsmiete im Rest der Stadt weiter hoch.',
                      effects: { wohnraum: -15, entlastung: -10 },
                    },
                  ],
                },
                {
                  id: 'w3',
                  text: 'Zusätzlich diskutiert die Stadt eine regionale Lohnuntergrenze in einer Branche mit starker Arbeitgeber-Nachfragemacht (Monopson).',
                  choices: [
                    {
                      text: 'Moderaten, wissenschaftlich evaluierten Mindestlohn einführen (ca. 50–60 % des Medianlohns)',
                      score: 2,
                      feedback: 'Ökonomisch klug! Bei Arbeitgeber-Marktmacht stärkt ein moderater Mindestlohn Einkommen ohne große Jobverluste.',
                      effects: { entlastung: 15, haushalt: 5 },
                    },
                    {
                      text: 'Mindestlohn sofort auf 120 % des regionalen Durchschnittslohns verdoppeln',
                      score: 0,
                      feedback: 'Weit über dem Produktivitätsniveau entsteht ein massiver Angebotsüberschuss (Jobverlust & Schwarzarbeit).',
                      effects: { entlastung: -15, haushalt: -20 },
                    },
                  ],
                },
              ],
              hints: ['Bekämpfe Knappheit immer über mehr Angebot + gezielte Hilfe statt starrer Preisverbote!'],
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 6: Wettbewerb, Monopol, Oligopol & Spieltheorie
         ---------------------------------------------------------------------- */
      {
        id: 'seco-l6',
        title: 'Wettbewerb, Monopol, Oligopol & Spieltheorie (Gefangenendilemma, Kartelle)',
        goal: 'Marktformen vergleichen, den Monopol-Cournot-Punkt berechnen und strategische Entscheidungen im Gefangenendilemma analysieren.',
        set: makeSet('seco-l6-set', now, {
          kind: 'general',
          topic: 'Marktformen, Monopol & Spieltheorie',
          intro: 'Warum sind Flugtickets auf Konkurrenzstrecken billig, während ein einziger Flughafen-Anbieter Mondpreise verlangt? Und weshalb verraten sich Kartellpartner fast immer gegenseitig?',
          style: 'discovery',
          format: 'deepdive',
          mission: {
            title: 'Kartell- & Monopolprüfung bei der Wettbewerbsbehörde',
            role: 'Chefökonom/in der Kartellbehörde',
            setting: 'Zwei große Mobilfunkanbieter erwägen eine geheime Preisabsprache, während ein Software-Monopolist seine Preise anzieht.',
            goal: 'Berechne die Monopol-Verknappung und durchschaue die Spieltheorie hinter Kartellen und Kronzeugenprogrammen.',
          },
          glossary: [
            { term: 'Grenzerlös (MR)', def: 'Zusätzlicher Erlös durch den Verkauf einer weiteren Einheit; liegt im Monopol unter dem Preis P(Q).' },
            { term: 'Cournot-Punkt', def: 'Gewinnmaximale Preis-Mengen-Kombination (Q_M, P_M) eines Monopolisten bei MR = MC.' },
            { term: 'Dominante Strategie', def: 'Strategie, die für einen Spieler immer die beste Wahl ist — egal, was der Gegenspieler tut.' },
            { term: 'Nash-Gleichgewicht', def: 'Strategiekombination, bei der kein Spieler durch einseitiges Abweichen seinen Gewinn verbessern kann.' },
          ],
          hook: {
            title: 'Erst einschätzen: Warum zerfallen Preis-Kartelle so oft?',
            text: 'Zwei rivalisierende Tankstellenketten verabreden heimlich, Benzin teuer zu verkaufen (je +10 Mio. € Gewinn). Doch wer heimlich 2 Cent billiger anbietet, schnappt dem anderen fast alle Kunden weg (+14 Mio. €).',
            check: {
              type: 'choice',
              q: 'Was ist aus Sicht jeder einzelnen Kette kurzfristig am lukrativsten, wenn die Absprache rechtlich nicht einklagbar ist?',
              options: [
                'Die Absprache heimlich brechen und unterbieten — egal was der Konkurrent tut',
                'Immer brav teuer bleiben, weil man dem Rivalen blind vertraut',
                'Den Preis noch weiter verdoppeln',
              ],
              correct: 0,
              why: 'Genau das ist das Gefangenendilemma: Unterbieten ist für beide die dominante Strategie, obwohl Kooperation zusammen besser wäre!',
            },
          },
          bites: [
            {
              title: 'Wettbewerb, Oligopol & Monopol: Wer hat Preismacht?',
              text: 'Im **vollkommenen Wettbewerb (Polypol)** gibt es viele kleine Anbieter — jeder ist Preisnehmer und produziert bis $P = \\text{MC}$ (maximale Wohlfahrt). Im **Monopol** bedient ein einziger Anbieter den ganzen Markt: Um mehr zu verkaufen, muss er den Preis für *alle* Einheiten senken, weshalb sein **Grenzerlös (MR)** unter dem Preis liegt. Gewinnmaximum gilt bei $\\text{MR} = \\text{MC}$ (**Cournot-Punkt**): Der Monopolist verknappt die Menge ($Q_M < Q_W$) und verlangt einen höheren Preis ($P_M > \\text{MC}$) → es entsteht ein **Monopol-Wohlfahrtsverlust**!',
              figure: 0,
              takeaway: 'Wettbewerb: P = MC (effizient) · Monopol: MR = MC mit P > MC (kleinere Menge, höherer Preis, DWL).',
              check: {
                type: 'choice',
                q: 'Nach welcher Regel bestimmt ein Monopolist seine gewinnmaximale Absatzmenge Q_M?',
                options: [
                  'Grenzerlös = Grenzkosten (MR = MC)',
                  'Preis = 0',
                  'Gesamtumsatz = Gesamtkosten',
                ],
                correct: 0,
                why: 'Solange eine zusätzliche Einheit mehr Erlös bringt als sie kostet (MR > MC), steigt der Gewinn — genau bei MR = MC ist er maximal.',
              },
            },
            {
              title: 'Oligopol & Spieltheorie: Das Gefangenendilemma',
              text: 'Im **Oligopol** teilen sich wenige große Firmen den Markt (z. B. Mobilfunk, Flugzeughersteller) — jede Entscheidung beeinflusst die Rivalen. Die **Spieltheorie** modelliert das als Auszahlungsmatrix. Im klassischen **Gefangenendilemma** ist **Unterbieten** für beide Firmen die **dominante Strategie**: Egal ob der Rivale kooperiert oder unterbietet, man selbst steht mit Unterbieten besser da. So landen beide im **Nash-Gleichgewicht** (beide unterbieten: je 5 Mio. €) — obwohl beidseitige Kooperation je 10 Mio. € gebracht hätte!',
              analogy: 'Wie zwei Fußballfans im Stadion: Steht nur einer auf, sieht er besser — also stehen am Ende alle und niemand sieht mehr als im Sitzen.',
              takeaway: 'Ein Nash-Gleichgewicht ist stabil (niemand will allein abweichen), aber nicht automatisch das beste Gesamtergebnis!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im Gefangenendilemma führt individuelles rationales Eigeninteresse beider Spieler zum kollektiv schlechteren Ergebnis im Vergleich zur Kooperation.',
                answer: true,
                why: 'Genau das ist die Pointe des Gefangenendilemmas — für Verbraucher ist das Scheitern von Preiskartellen allerdings ein Segen!',
              },
            },
            {
              title: 'Wettbewerbspolitik: Wie Kartellämter Monopole & Kartelle bändigen',
              text: 'Illegale **Kartelle** (Preis-, Mengen- oder Gebietsabsprachen) schaden Verbrauchern wie ein Monopol. Kartellbehörden (**Bundeskartellamt** in DE, **WEKO** in CH, **BWB** in AT) nutzen geschickt die Spieltheorie: Mit **Kronzeugenprogrammen** bleibt das erste Kartellmitglied, das auspackt, straffrei, während die anderen Millionenbußen zahlen — das verschärft das Gefangenendilemma massiv und sprengt Kartelle von innen! Bei **natürlichen Monopolen** (z. B. Strom- oder Schienennetze mit extrem hohen Fixkosten) setzt der Staat statt Zerschlagung auf **Netzregulierung**.',
              takeaway: 'Kronzeugenprogramme nutzen das Gefangenendilemma gezielt gegen Kartelle; natürliche Monopole werden reguliert.',
              check: {
                type: 'choice',
                q: 'Warum gibt es in einer Stadt meist nur *ein* physisches Wasserleitungsnetz (natürliches Monopol)?',
                options: [
                  'Weil extrem hohe Fixkosten ein einzelnes Netz viel günstiger machen als fünf parallele Leitungen',
                  'Weil Wasser kein knappes Gut ist',
                  'Weil Verbraucher nur Wasser von Monopolisten trinken dürfen',
                ],
                correct: 0,
                why: 'Bei stark sinkenden Durchschnittskosten (Subadditivität) ist ein einziges Netz volkswirtschaftlich am günstigsten — daher reguliert der Staat die Netzentgelte.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei zentralen Marktformen im direkten Vergleich von Anbieterzahl, Preisbildung und Wohlfahrt.',
              diagram: {
                type: 'compare',
                title: 'Polypol vs. Oligopol vs. Monopol',
                columns: [
                  { title: 'Wettbewerb (Polypol)', items: ['Viele kleine Anbieter', 'Preisnehmer: P = MC', 'Maximale Wohlfahrt (kein DWL)'] },
                  { title: 'Oligopol', items: ['Wenige große Firmen', 'Strategische Interaktion', 'Preiskampf oder Kartellgefahr'] },
                  { title: 'Monopol', items: ['Ein alleiniger Anbieter', 'Preissetzer: MR = MC, P > MC', 'Mengenverknappung & DWL'] },
                ],
              },
            },
            {
              caption: 'Gefangenendilemma zweier Oligopolisten: Beide unterbieten (unten rechts) ist das stabile Nash-Gleichgewicht.',
              diagram: {
                type: 'matrix',
                title: 'Gefangenendilemma (Gewinne in Mio. €)',
                x: 'Firma B: Kooperieren → Unterbieten',
                y: 'Firma A: Unterbieten → Kooperieren',
                cells: [
                  'Beide kooperieren: A +10 | B +10',
                  'A koop., B unterb.: A +2 | B +14',
                  'A unterb., B koop.: A +14 | B +2',
                  'Beide unterb. (Nash): A +5 | B +5',
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Patent-Monopolist steht vor der Nachfrage `P(Q) = 100 − 2 · Q` (Grenzerlös doppelt so steil: `MR(Q) = 100 − 4 · Q`) und hat konstante Grenzkosten `MC = 20 €`. Vergleiche Monopol- und Wettbewerbslösung.',
            steps: [
              'Monopolmenge (`MR = MC`): `100 − 4 · Q = 20` → `80 = 4 · Q` → `Q_M = 20`.',
              'Monopolpreis (in `P(Q)` einsetzen!): `P_M = 100 − 2 · 20 = 60 €`.',
              'Wettbewerbsvergleich (`P = MC`): `100 − 2 · Q = 20` → `Q_W = 40`, `P_W = 20 €`.',
              'Monopol-Wohlfahrtsverlust: `DWL = 0,5 · (60 − 20) · (40 − 20) = 400 €`.',
            ],
            answer: 'Im Monopol halbiert sich die Menge (`20` statt `40`), der Preis verdreifacht sich (`60 €` statt `20 €`) und es entsteht `400 €` DWL.',
            whatIf: {
              question: 'Was passiert, sobald das Patent nach 20 Jahren ausläuft und Generika-Hersteller eintreten?',
              answer: 'Der Wettbewerb drückt den Preis Richtung `MC = 20 €`, die versorgte Menge steigt Richtung `40` und der Monopol-DWL verschwindet!',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Monopol-Gewinnrechner für P(Q) = 100 − 2Q und MC = 20 €',
              expr: '(100 - 2 * q) * q - 20 * q',
              vars: [{ name: 'q', label: 'Absatzmenge Q', min: 0, max: 45, step: 1, value: 10, unit: 'Stk' }],
              result: { label: 'Monopolgewinn π(Q)', unit: '€' },
              plot: 'q',
              ask: 'Suche die Menge Q, bei der der Monopolgewinn maximal ist — vergleiche sie mit der Wettbewerbsmenge Q = 40!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jedes reale Marktbeispiel der passendsten Marktform zu.',
              groups: ['Vollkommener Wettbewerb', 'Oligopol', 'Monopol'],
              items: [
                { text: 'Weltmarkt für standardisierten Weizen', group: 0 },
                { text: 'Regionales Strom-Verteilnetz einer Stadt', group: 2 },
                { text: 'Große Verkehrsflugzeuge (Airbus & Boeing)', group: 1 },
                { text: 'Patentgeschütztes Medikament ohne Alternative', group: 2 },
                { text: 'Mobilfunknetze eines Landes (3–4 Netzbetreiber)', group: 1 },
                { text: 'Hunderte kleine Wochenmarkt-Gemüsestände mit identischen Äpfeln', group: 0 },
              ],
              hints: ['1 Anbieter = Monopol; wenige große Rivalen = Oligopol; sehr viele austauschbare Anbieter = Wettbewerb.'],
            },
            {
              type: 'calc',
              problem: 'Ein Monopolist hat die Preis-Absatz-Funktion `P(Q) = 80 − Q`, den Grenzerlös `MR(Q) = 80 − 2 · Q` und konstante Grenzkosten `MC = 20 €`. Berechne die gewinnmaximale Monopolmenge `Q_M`.',
              answer: { type: 'number', value: '30', tolerance: 0.1 },
              hints: ['Setze `MR = MC`, also `80 − 2Q = 20`.'],
              steps: ['`80 − 2Q = 20`', '`60 = 2Q`', '`Q_M = 30`'],
            },
            {
              type: 'calc',
              problem: 'Welchen Monopolpreis `P_M` setzt derselbe Monopolist (`P(Q) = 80 − Q`, `Q_M = 30`) in Euro?',
              answer: { type: 'number', value: '50', tolerance: 0.1 },
              hints: ['Setze `Q_M = 30` in die Preis-Absatz-Funktion `P(Q) = 80 − Q` ein (nicht in MR!).'],
              steps: ['`P_M = 80 − 30 = 50 €`'],
            },
            {
              type: 'spotError',
              prompt: 'Entdecke den Denkfehler in dieser Aussage zur Spieltheorie.',
              steps: [
                'Zwei konkurrierende Baumärkte befinden sich in einem klassischen Gefangenendilemma rund um Rabattaktionen.',
                'Für beide ist es eine dominante Strategie, Rabatte anzubieten, sodass beide Rabatte geben (Nash-Gleichgewicht).',
                'Da dies ein Nash-Gleichgewicht ist, erzielen beide Baumärkte dabei automatisch den höchstmöglichen gemeinsamen Gewinn.',
              ],
              errorIndex: 2,
              fixes: [
                'Ein Nash-Gleichgewicht bedeutet nur, dass *einseitiges* Abweichen nicht lohnt — im Gefangenendilemma liegt der gemeinsame Gewinn deutlich **unter** dem bei Kooperation!',
                'Ein Nash-Gleichgewicht existiert im Gefangenendilemma gar nicht.',
                'Dominante Strategien sind in der Spieltheorie immer illegal.',
              ],
              correctFix: 0,
              hints: ['Vergleiche im Matrix-Diagramm (+5 | +5) im Nash-Gleichgewicht mit (+10 | +10) bei Kooperation!'],
            },
            {
              type: 'scenario',
              prompt: 'Du bist Vorstand von Mobilfunk-Anbieter A in einem Duopol. Navigiere rechtssicher und strategisch klug durch Preiskampf und Kartellversuch!',
              start: 'g1',
              meters: [
                { id: 'gewinn', label: 'Nachhaltiger Wert', init: 50, min: 0, max: 100, unit: 'Pkt' },
                { id: 'compliance', label: 'Rechtssicherheit', init: 80, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 'g1',
                  text: 'Der CEO deines einzigen großen Rivalen B ruft dich privat an und schlägt vor: „Lass uns beide den 5G-Tarif heimlich bei 59 € einfrieren — dann verdienen wir beide je 10 Mio. € statt 5 Mio. €!“',
                  choices: [
                    {
                      text: 'Sofort ablehnen, Gespräch dokumentieren und über eigene Qualität & Netzabdeckung konkurrieren',
                      next: 'g2',
                      score: 2,
                      feedback: 'Klug & legal! Preisabsprachen sind schwere Kartellverstöße mit Millionenbußen — und wegen des Gefangenendilemmas zudem extrem instabil.',
                      effects: { gewinn: 15, compliance: 20 },
                    },
                    {
                      text: 'Heimlich zustimmen, um die 10 Mio. € Kartellrendite einzustreichen',
                      next: 'g2',
                      score: 0,
                      feedback: 'Hochriskant! Nicht nur illegal — Rivale B hat sofort einen Anreiz, dich zu unterbieten oder als Kronzeuge straffrei auszupacken.',
                      effects: { gewinn: -15, compliance: -50 },
                    },
                  ],
                },
                {
                  id: 'g2',
                  text: 'In einem Teilmarkt senkt Rivale B die Preise aggressiv. Ein reiner Preis-Unterbietungskrieg würde beide Margen zerstören.',
                  choices: [
                    {
                      text: 'Produkt differenzieren (besserer Service, Kombi-Pakete, schnellere Glasfaser), statt blind jeden Cent zu unterbieten',
                      next: 'g3',
                      score: 2,
                      feedback: 'Top-Oligopolstrategie! Produktdifferenzierung mildert reinen Preiswettbewerb legal und schafft echten Kundennutzen.',
                      effects: { gewinn: 20, compliance: 5 },
                    },
                    {
                      text: 'Unter den eigenen Grenzkosten verkaufen, bis beide Firmen tief in den roten Zahlen stecken',
                      next: 'g3',
                      score: 0,
                      feedback: 'Ruinöser Preiskampf unter Grenzkosten vernichtet Kapital und kann sogar als missbräuchlicher Verdrängungspreis geahndet werden.',
                      effects: { gewinn: -20, compliance: -10 },
                    },
                  ],
                },
                {
                  id: 'g3',
                  text: 'Später erfährst du bei einer Firmenübernahme, dass eine Tochterfirma früher tatsächlich an einem illegalen Kabel-Kartell beteiligt war.',
                  choices: [
                    {
                      text: 'Sofort interne Aufklärung starten und das Kronzeugenprogramm der Kartellbehörde nutzen',
                      score: 2,
                      feedback: 'Spieltheoretisch & juristisch optimal: Wer zuerst kooperiert, entgeht hohen Bußgeldern und beendet den Schaden sofort.',
                      effects: { gewinn: 10, compliance: 20 },
                    },
                    {
                      text: 'Akten schreddern und hoffen, dass kein anderer Kartellpartner auspackt',
                      score: 0,
                      feedback: 'Verheerend! Im Kronzeugen-Gefangenendilemma packt fast immer ein anderer zuerst aus — dann drohen Maximalstrafen.',
                      effects: { gewinn: -25, compliance: -40 },
                    },
                  ],
                },
              ],
              hints: ['Kartellabsprachen sind illegal und spieltheoretisch instabil; legale Differenzierung & Kronzeugen-Compliance gewinnen langfristig.'],
            },
          ],
          bossIndex: 4,
        }),
      },
    ],
    test: makeSet('seco-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest 2: Staatseingriffe, Marktformen & Spieltheorie',
      intro: 'Prüfe dein Können zu Steuern, DWL, Preisdeckeln, Mindestpreisen, Monopolen und Gefangenendilemma.',
      tasks: [
        {
          type: 'calc',
          problem: 'Durch eine Mengensteuer von `t = 16 €` sinkt die gehandelte Menge eines Marktes von `80` auf `65` Stück (`ΔQ = 15`). Berechne den Wohlfahrtsverlust `DWL` in Euro.',
          answer: { type: 'number', value: '120', tolerance: 0.5 },
          hints: ['Nutze `DWL = 0,5 · t · ΔQ`.'],
          steps: ['`DWL = 0,5 · 16 € · 15 = 120 €`'],
        },
        {
          type: 'calc',
          problem: 'Ein Monopolist hat `P(Q) = 120 − 2 · Q`, `MR(Q) = 120 − 4 · Q` und konstante Grenzkosten `MC = 40 €`. Berechne die gewinnmaximale Monopolmenge `Q_M`.',
          answer: { type: 'number', value: '20', tolerance: 0.1 },
          hints: ['Setze `MR = MC`, also `120 − 4Q = 40`.'],
          steps: ['`80 = 4Q` → `Q_M = 20`'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Aussage dem passenden Eingriff oder Konzept zu.',
          groups: ['Mengensteuer', 'Preiskontrolle (Deckel/Mindestpreis)', 'Monopol & Spieltheorie'],
          items: [
            { text: 'Die unelastischere Marktseite trägt den größeren Anteil der Last', group: 0 },
            { text: 'Bindender Höchstpreis unter P* erzeugt dauerhaften Nachfrageüberschuss', group: 1 },
            { text: 'Im Gefangenendilemma ist das Nash-Gleichgewicht kollektiv ineffizient', group: 2 },
            { text: 'Preis liegt im Gewinnmaximum über den Grenzkosten (P > MC)', group: 2 },
            { text: 'Liegt ein Mindestpreis unter P*, bleibt er wirkungslos', group: 1 },
          ],
          hints: ['Steuerinzidenz = Steuer; Mangel/Wirkungslosigkeit = Preiskontrolle; P > MC / Nash = Monopol & Spieltheorie.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den ökonomischen Fehler in diesem Gutachten zur Mietpreisbremse.',
          steps: [
            'Auf dem städtischen Mietmarkt liegt das freie Gleichgewicht bei 18 €/m².',
            'Die Stadt verhängt einen starren Höchstpreis von 11 €/m² für alle Wohnungen.',
            'Dadurch entsteht ein Angebotsüberschuss, sodass Vermieter auf vielen leeren Wohnungen sitzen bleiben.',
          ],
          errorIndex: 2,
          fixes: [
            'Ein Höchstpreis *unter* dem Gleichgewicht erzeugt keinen Angebots-, sondern einen **Nachfrageüberschuss** (Mangel und lange Wartelisten).',
            'Bei 11 €/m² ist der Höchstpreis nicht bindend.',
            'Höchstpreise erhöhen die Produzentenrente aller Vermieter.',
          ],
          correctFix: 0,
          hints: ['Wollen bei niedrigerem Preis mehr Menschen mieten oder mehr Vermieter bauen?'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Marktformen und Staatseingriffen sind korrekt?',
          options: [
            'Kronzeugenprogramme nutzen die Instabilität des Gefangenendilemmas gegen Kartelle',
            'Bei einer Subvention ohne positive Externalität kann ebenfalls ein DWL entstehen',
            'Im vollkommenen Wettbewerb gilt im Optimum P = MC',
            'Ein Monopolist produziert immer mehr Einheiten als ein Wettbewerbsmarkt',
          ],
          correct: [0, 1, 2],
          hints: ['Ein Monopolist verknappt die Menge gegenüber dem Wettbewerb, um den Preis hochzuhalten!'],
        },
      ],
    }),
    project: {
      title: 'Praxis-Projekt Stufe 2: Wirtschaftspolitisches Gutachten (Steuer, Mietmarkt & Wettbewerb)',
      brief: 'Verfasse ein kurzes, faktenbasiertes Politik-Memo für einen fiktiven Wirtschaftsminister zu drei aktuellen Eingriffen.',
      steps: [
        'Steuerpolitik: Erkläre anhand einer Mengensteuer auf Flugbenzin, wer die Last wahrscheinlich stärker trägt (Steuerinzidenz) und warum ein klassischer DWL entsteht.',
        'Wohnungsmarkt: Vergleiche einen starren Mietdeckel mit einem Paket aus Wohngeld + beschleunigtem Neubau hinsichtlich Mangel, Verteilung und Neubauanreiz.',
        'Wettbewerbspolitik: Begründe anhand von Monopolpreisbildung (MR = MC) und Gefangenendilemma, warum Kartellverbot und Kronzeugenregelung Verbraucher schützen.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Steuerinzidenz und DWL korrekt aus Elastizitäten und verdrängten Mengen erklärt', points: 3 },
        { criterion: 'Mietdeckel vs. Wohngeld + Neubau fundiert mit Markteffekten verglichen', points: 4 },
        { criterion: 'Monopol-Verknappung und spieltheoretische Kartellbekämpfung präzise dargestellt', points: 3 },
      ],
      solution: `**Wirtschaftspolitisches Kurz-Gutachten**

1. **Mengensteuer auf Flugkraftstoff:**
   - Ein Steuerkeil \`P_K − P_V = t\` hebt die Ticketpreise und drückt die Nettoerlöse der Airlines.
   - *Inzidenz:* Geschäftsreisende (kurzfristig unelastisch) tragen einen hohen Teil der Steuer; preissensible Privatreisende (elastisch) weichen eher auf Bahn/andere Ziele aus.
   - *Wohlfahrt:* Zwar entsteht im reinen Privatmarkt ein DWL (\`0,5 · t · ΔQ\`), doch wenn die Steuer externe CO₂-Schäden einpreist, kann die gesellschaftliche Gesamtwohlfahrt netto steigen.

2. **Mietdeckel vs. Wohngeld + Neubau:**
   - Ein bindender Mietdeckel (\`P_max < P*\`) erzeugt Nachfrageüberschuss, Warteschlangen, Sanierungsstau und bremst privaten Neubau.
   - *Besseres Paket:* Einkommensabhängiges Wohngeld entlastet Haushalte mit kleinem Budget gezielt, während beschleunigte Genehmigungen und kommunaler Wohnungsbau die Angebotskurve nach rechts verschieben und Mieten nachhaltig dämpfen.

3. **Wettbewerb & Kartellaufsicht:**
   - Ohne Wettbewerb setzen Monopolisten und Kartelle \`MR = MC\` mit \`P > MC\` → geringere Versorgung und Wohlfahrtsverlust.
   - Da Kartelle im Kern ein Gefangenendilemma sind, destabilisieren **Kronzeugenprogramme** (Straffreiheit für den ersten Hinweisgeber) Preisabsprachen wirksam und halten Märkte wettbewerblich.`,
    },
  };

  /* ==========================================================================
     STUFE 3: EXTERNALITÄTEN & MAKROÖKONOMIE
     ========================================================================== */
  const s3: Stage = {
    id: 'seco-st3',
    name: 'Stufe 3: Externalitäten & Makroökonomie',
    goal: 'Externalitäten, CO₂-Bepreisung, öffentliche Güter, BIP, Konjunkturzyklen, Arbeitslosigkeit und Produktivität sicher analysieren.',
    sheet: `# VWL Stufe 3 – Spickzettel

- **Externalitäten:** Kosten oder Nutzen, die unbeteiligte Dritte ohne Bezahlung treffen. Bei **negativen Externalitäten** (CO₂, Lärm) gilt $\\text{MSC} > \\text{MPC}$ → der freie Markt produziert **zu viel**. **Internalisierung** über **Pigou-Steuer** ($t^* = \\text{MEC}$) oder **Emissionshandel (Cap & Trade)**.
- **4 Güterarten (Ausschließbarkeit × Rivalität):**
  - *Privatgut* (Ja / Ja): Brötchen, Smartphone.
  - *Klubgut* (Ja / Nein): Streaming-Abo, Mautstraße.
  - *Allmendegut* (Nein / Ja): Fischgründe, Atmosphäre → **Tragik der Allmende** (Übernutzung).
  - *Öffentliches Gut* (Nein / Nein): Deich, Leuchtturm → **Trittbrettfahrer-Problem** (Unterversorgung).
- **BIP-Verwendungsrechnung:** $Y = C + I + G + (X - M)$ (ohne Vorleistungen, ohne unbezahlte Hausarbeit, ohne Gebrauchtkäufe). **Reales BIP** bereinigt um Preisänderungen; 2 Quartale Rückgang in Folge = technische **Rezession**.
- **Konjunkturzyklus:** Aufschwung → Boom → Abschwung → Rezession.
- **Arbeitsmarkt:** $\\text{ALQ} = \\frac{\\text{Arbeitslose}}{\\text{Erwerbstätige} + \\text{Arbeitslose}} \\cdot 100$. Drei Hauptarten: **friktionell** (Jobwechsel), **konjunkturell** (Rezession), **strukturell** (Qualifikations-/Branchen-Mismatch).
- **Arbeitsproduktivität:** $\\frac{\\text{Reales BIP}}{\\text{Arbeitsstunden}}$ — langfristiger Haupttreiber steigender Reallöhne und Lebensstandards.`,
    lessons: [
      /* ----------------------------------------------------------------------
         LEKTION 7: Externalitäten, CO₂-Preis & Öffentliche Güter
         ---------------------------------------------------------------------- */
      {
        id: 'seco-l7',
        title: 'Externalitäten, CO₂-Preis & Öffentliche Güter (Tragik der Allmende, Trittbrettfahrer)',
        goal: 'Externalitäten rechnerisch internalisieren, CO₂-Steuer und Emissionshandel vergleichen und alle vier Güterarten sicher klassifizieren.',
        set: makeSet('seco-l7-set', now, {
          kind: 'general',
          topic: 'Externalitäten, CO₂-Preis & Öffentliche Güter',
          intro: 'Warum sind Weltmeere überfischt, warum baut keine Privatfirma freiwillig einen Küstendeich — und wie korrigiert ein CO₂-Preis ein Marktversagen?',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Marktversagen-Check für Umwelt & Infrastruktur',
            role: 'Umwelt- & Finanzökonom/in',
            setting: 'Eine Küstenregion kämpft gleichzeitig mit hohen Industrie-Emissionen, überfischten Beständen und der Finanzierung eines neuen Hochwasser-Deichs.',
            goal: 'Ordne jedes Problem der richtigen Kategorie von Marktversagen zu und wähle das effektivste Gegenmittel.',
          },
          glossary: [
            { term: 'Externalität', def: 'Unkompensierte Nebenwirkung wirtschaftlicher Aktivität auf unbeteiligte Dritte (negativ: Abgase; positiv: Impfung).' },
            { term: 'Pigou-Steuer', def: 'Steuer exakt in Höhe der externen Grenzkosten (MEC), um private auf soziale Kosten anzuheben (Internalisierung).' },
            { term: 'Tragik der Allmende', def: 'Übernutzung frei zugänglicher, aber rivaler Ressourcen (z. B. Fischgründe, CO₂-Budget der Atmosphäre).' },
            { term: 'Trittbrettfahrer', def: 'Person, die ein nicht-ausschließbares öffentliches Gut nutzt, ohne zu dessen Finanzierung beizutragen.' },
          ],
          hook: {
            title: 'Erst einschätzen: Warum versagt hier der freie Markt?',
            text: 'Eine Zementfabrik stößt pro Tonne Zement kostenlos CO₂ aus, das weltweit 15 € Klimaschäden verursacht. In der privaten Kalkulation der Fabrik tauchen diese 15 € nirgends auf.',
            check: {
              type: 'choice',
              q: 'Was passiert auf einem völlig unregulierten Markt mit dieser Zementmenge?',
              options: [
                'Es wird gesellschaftlich *zu viel* Zement produziert, weil der Marktpreis die Klimaschäden ignoriert',
                'Es wird gesellschaftlich zu wenig Zement produziert',
                'Der Markt findet automatisch das klimafreundlichste Optimum',
              ],
              correct: 0,
              why: 'Liegen soziale Grenzkosten (MSC) über den privaten Grenzkosten (MPC), erzeugt der freie Markt eine zu hohe Menge.',
            },
          },
          bites: [
            {
              title: 'Negative & positive Externalitäten: Privat ≠ Sozial',
              text: 'Eine **Externalität** entsteht, wenn Produktion oder Konsum unbeteiligte Dritte trifft, ohne dass dafür bezahlt wird. Bei einer **negativen Externalität** (Abgase, Fluglärm) übersteigen die **sozialen Grenzkosten** ($\\text{MSC} = \\text{MPC} + \\text{MEC}$) die privaten Kosten — der freie Markt produziert **zu viel**. Bei einer **positiven Externalität** (Impfungen schützt auch Mitmenschen, Grundlagenforschung, Bienenhaltung) übersteigt der soziale Nutzen den privaten — der freie Markt produziert **zu wenig**.',
              analogy: 'Wenn dein Nachbar nachts laut trommelt, hat er den Spaß, aber du zahlst die Kosten durch Schlafmangel — ein klassischer externer Effekt.',
              takeaway: 'Negative Externalität → Überproduktion · Positive Externalität → Unterproduktion.',
              check: {
                type: 'tf',
                statement: 'Impfungen gegen ansteckende Krankheiten erzeugen eine positive Externalität, weil sie neben dem Geimpften auch die Ansteckungsgefahr für andere senken.',
                answer: true,
                why: 'Stimmt! Deshalb subventioniert oder organisiert der Staat Impfungen, um gesellschaftliche Unterversorgung zu vermeiden.',
              },
            },
            {
              title: 'Internalisierung: CO₂-Steuer (Pigou) vs. Emissionshandel (Cap & Trade)',
              text: 'Um negative Externalitäten zu **internalisieren**, gibt es zwei marktwirtschaftliche Hauptwege: Eine **Pigou-Steuer** (z. B. CO₂-Steuer) setzt einen festen *Preis* pro Tonne in Höhe der externen Schäden ($t^* = \\text{MEC}$), sodass die Menge sinkt. Ein **Emissionshandel (Cap & Trade, z. B. EU-ETS)** setzt dagegen eine feste *Höchstmenge (Cap)* an Zertifikaten — der Preis bildet sich am Markt. Beide Lenkungsinstrumente sparen CO₂ genau dort ein, wo Vermeidung am günstigsten ist!',
              figure: 0,
              labIndex: 0,
              takeaway: 'Pigou-Steuer fixiert den Preis (Menge schwankt) · Cap & Trade fixiert die Menge (Preis schwankt).',
              check: {
                type: 'choice',
                q: 'Welchen Vorteil hat ein Emissionshandelssystem (Cap & Trade) gegenüber einer festen CO₂-Steuer?',
                options: [
                  'Die maximale Gesamtmenge der Emissionen (das Cap) wird verbindlich garantiert',
                  'Der CO₂-Preis bleibt gesetzlich für immer bei 0 €',
                  'Unternehmen müssen keine Zertifikate mehr abgeben',
                ],
                correct: 0,
                why: 'Cap & Trade steuert direkt die Emissionsmenge — sinkt das Cap jedes Jahr, sinken die Gesamtemissionen garantiert.',
              },
            },
            {
              title: 'Die 4 Güterarten: Öffentliche Güter & Tragik der Allmende',
              text: 'Ökonomen sortieren Güter nach zwei Fragen: **Ausschließbarkeit** (kann man Nichtzahler aussperren?) und **Rivalität** (bleibt für andere weniger übrig, wenn ich konsumiere?). **Öffentliche Güter** (Deich, Leuchtturm, Landesverteidigung) sind *weder ausschließbar noch rival* — wegen des **Trittbrettfahrer-Problems** zahlt kaum jemand freiwillig, sodass der Staat sie über Steuern bereitstellt. **Allmendegüter** (Weltmeere, Gemeinweide, Atmosphäre) sind *nicht ausschließbar, aber rival*: Jeder fängt so viel Fisch wie möglich, bevor es andere tun → **Tragik der Allmende** (Übernutzung ohne klare Eigentumsrechte oder Quoten)!',
              figure: 1,
              takeaway: 'Öffentliche Güter leiden unter Trittbrettfahrern (Unterversorgung) · Allmendegüter unter Übernutzung (Tragik der Allmende).',
              check: {
                type: 'choice',
                q: 'Warum zählt ein freier Fischbestand im internationalen Meer als Allmendegut und nicht als öffentliches Gut?',
                options: [
                  'Weil er zwar nicht ausschließbar, aber im Konsum rival ist — jeder gefangene Fisch fehlt den anderen Fischern',
                  'Weil Fische im Supermarkt kostenlos sind',
                  'Weil man jedes einzelne Schiff ohne Vertrag ausschließen kann',
                ],
                correct: 0,
                why: 'Rivalität + fehlende Ausschließbarkeit = Allmendegut → ohne Fangquoten droht die Tragik der Allmende.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die beiden großen marktbasierten Klimaschutz-Instrumente im Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Pigou-Steuer vs. Emissionshandel (Cap & Trade)',
                columns: [
                  { title: 'Pigou-Steuer (CO₂-Preis)', items: ['Fixiert Preis pro Tonne CO₂', 'Planungssicherheit für Firmen', 'Menge hängt von Reaktion ab'] },
                  { title: 'Cap & Trade (z. B. EU-ETS)', items: ['Fixiert maximale Gesamtmenge', 'Klimaziel mengenmäßig garantiert', 'Zertifikatspreis schwankt am Markt'] },
                ],
              },
            },
            {
              caption: 'Die klassische 2×2-Gütermatrix nach Ausschließbarkeit und Rivalität im Konsum.',
              diagram: {
                type: 'matrix',
                title: 'Die 4 ökonomischen Güterarten',
                x: 'Rivalität im Konsum: Nein → Ja',
                y: 'Ausschließbarkeit: Nein → Ja',
                cells: [
                  'Klubgut (Streaming, Mautstraße)',
                  'Privatgut (Brötchen, Laptop)',
                  'Öffentliches Gut (Deich, Leuchtturm)',
                  'Allmendegut (Fischgründe, Atmosphäre)',
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Zementmarkt hat Nachfrage `P_D = 110 − Q` und private Grenzkosten `MPC = 20 + Q`. Jede Tonne verursacht `15 €` externe CO₂-Schäden (`MSC = 35 + Q`). Vergleiche das private Gleichgewicht mit dem sozialen Optimum.',
            steps: [
              'Privates Marktgleichgewicht (`P_D = MPC`): `110 − Q = 20 + Q` → `90 = 2 · Q` → `Q_priv = 45`, `P_priv = 65 €`.',
              'Soziales Optimum (`P_D = MSC`): `110 − Q = 35 + Q` → `75 = 2 · Q` → `Q_opt = 37,5`, `P_opt = 72,5 €`.',
              'Korrektur: Eine Pigou-Steuer von `t* = 15 €` hebt `MPC` genau auf `MSC` und senkt die Produktion auf das sozial optimale Maß `37,5`!',
            ],
            answer: 'Der freie Markt produziert `7,5` Tonnen zu viel; eine Pigou-Steuer von `15 €` stellt das soziale Optimum her.',
            whatIf: {
              question: 'Was passiert mit den Einnahmen der CO₂-Steuer, um Haushalte sozial gerecht zu entlasten?',
              answer: 'Sie können als Pro-Kopf-**Klimageld** zurückgezahlt werden: Wer sparsam lebt, bekommt netto sogar mehr zurück, während der Preis-Lenkungsanreiz voll erhalten bleibt!',
            },
          },
          labs: [
            {
              type: 'market',
              preset: 'tax',
              mode: 'supply_demand',
              ask: 'Stell dir vor, jede Einheit verursacht externe Umweltschäden von 20 €. Aktiviere eine Pigou-Steuer von t = 20 € im Markt-Labor und prüfe den Rückgang der schädlichen Menge Q!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes Beispiel der passenden Güterart zu.',
              groups: ['Privatgut', 'Klubgut', 'Allmendegut', 'Öffentliches Gut'],
              items: [
                { text: 'Ein frisches Croissant beim Bäcker', group: 0 },
                { text: 'Verschlüsseltes Pay-TV- / Streaming-Abo', group: 1 },
                { text: 'Hochwasser-Deich zum Schutz einer ganzen Stadt', group: 3 },
                { text: 'Fischbestände im offenen internationalen Meer', group: 2 },
                { text: 'Aufnahmefähigkeit der Erdatmosphäre für CO₂', group: 2 },
                { text: 'Öffentliche Straßenbeleuchtung bei Nacht', group: 3 },
              ],
              hints: ['Frag dich immer zweimal: (1) Kann ich Nichtzahler ausschließen? (2) Nimmt mein Konsum anderen etwas weg?'],
            },
            {
              type: 'calc',
              problem: 'Auf einem Strommarkt gilt `P_D = 130 − Q` und private Grenzkosten `MPC = 30 + Q`. Durch externe CO₂-Schäden von `20 €/MWh` liegen die sozialen Grenzkosten bei `MSC = 50 + Q`. Berechne die sozial optimale Menge `Q_opt`.',
              answer: { type: 'number', value: '40', tolerance: 0.1 },
              hints: ['Setze `P_D = MSC`, also `130 − Q = 50 + Q`.'],
              steps: ['`130 − Q = 50 + Q`', '`80 = 2Q`', '`Q_opt = 40` (statt `50` im unregulierten Markt)'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den ökonomischen Denkfehler in dieser Talkshow-Aussage.',
              steps: [
                'Die Erdatmosphäre ist frei zugänglich — niemand kann andere Länder davon ausschließen, CO₂ auszustoßen.',
                'Außerdem ist das CO₂-Restbudget stark begrenzt: Jede Tonne, die ein Land emittiert, verbraucht globalen Klimaspielraum.',
                'Weil niemand ausgeschlossen werden kann, handelt es sich um ein reines öffentliches Gut ohne Rivalität, sodass freiwillige Spenden das Problem vollständig lösen.',
              ],
              errorIndex: 2,
              fixes: [
                'Gerade weil das CO₂-Budget begrenzt (rival) und frei zugänglich ist, handelt es sich um ein **Allmendegut** — ohne verbindlichen CO₂-Preis oder Caps droht die **Tragik der Allmende**.',
                'Ein öffentliches Gut wird von privaten Firmen immer im Überfluss produziert.',
                'Die Erdatmosphäre ist ein typisches Privatgut.',
              ],
              correctFix: 0,
              hints: ['Nicht ausschließbar + rival = welche Güterart?'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den Merksatz zu Marktversagen und Umweltpolitik.',
              text: 'Bei öffentlichen Gütern verleitet fehlende Ausschließbarkeit zum Verhalten als {{1}}, während eine {{2}} negative Externalitäten über den Preis internalisiert.',
              gaps: [['Trittbrettfahrer'], ['Pigou-Steuer', 'CO₂-Steuer', 'CO2-Steuer']],
              distractors: ['Monopolist', 'Subvention'],
              hints: ['Nutzen ohne zu zahlen = Trittbrettfahrer; Umweltsteuer benannt nach Arthur Pigou.'],
            },
            {
              type: 'scenario',
              prompt: 'Löse drei reale Marktversagen einer Küstenregion: Klimaschutz, Überfischung und Hochwasser-Deich!',
              start: 'e1',
              meters: [
                { id: 'klima', label: 'Umwelt & Schutz', init: 40, min: 0, max: 100, unit: 'Pkt' },
                { id: 'akzeptanz', label: 'Akzeptanz & Fairness', init: 55, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 'e1',
                  text: 'Die Industrie und der Verkehr stoßen deutlich zu viel CO₂ aus. Welches Instrument setzt du ein?',
                  choices: [
                    {
                      text: 'Steigender CO₂-Preis (oder Cap & Trade) kombiniert mit einer Pro-Kopf-Rückzahlung (Klimageld)',
                      next: 'e2',
                      score: 2,
                      feedback: 'Lehrbuchreif! Du internalisierst die externe Kostenwirkung kosteneffizient und schützt Haushalte mit kleinem Budget.',
                      effects: { klima: 25, akzeptanz: 20 },
                    },
                    {
                      text: 'Nur freiwillige Appelle an die Vernunft ohne jeden Preis oder Grenzwert',
                      next: 'e2',
                      score: 0,
                      feedback: 'Wegen des Allmende-Dilemmas schaden sich Firmen, die allein teuer vermeiden — die Emissionen bleiben hoch.',
                      effects: { klima: -15, akzeptanz: -5 },
                    },
                  ],
                },
                {
                  id: 'e2',
                  text: 'Der regionale Fischbestand bricht ein, weil alle Fangflotten unbegrenzt fischen (Tragik der Allmende).',
                  choices: [
                    {
                      text: 'Wissenschaftlich festgelegte, handelbare Fangquoten mit strenger Kontrolle einführen',
                      next: 'e3',
                      score: 2,
                      feedback: 'Stark! Du wandelst den freien Zugang in regulierte Nutzungsrechte um — der Bestand erholt sich dauerhaft.',
                      effects: { klima: 20, akzeptanz: 10 },
                    },
                    {
                      text: 'Treibstoff für Fischerboote subventionieren, damit sie noch weiter hinausfahren können',
                      next: 'e3',
                      score: 0,
                      feedback: 'Subventionen verschärfen die Überfischung noch weiter und zerstören langfristig die Lebensgrundlage aller Fischer.',
                      effects: { klima: -20, akzeptanz: -15 },
                    },
                  ],
                },
                {
                  id: 'e3',
                  text: 'Ein neuer Küstendeich schützt 50.000 Einwohner (öffentliches Gut). Wie finanzierst du ihn sicher?',
                  choices: [
                    {
                      text: 'Über allgemeine Steuern/Abgaben der Gemeinschaft finanzieren, um Trittbrettfahren zu verhindern',
                      score: 2,
                      feedback: 'Exakt! Öffentliche Güter (nicht ausschließbar, nicht rival) brauchen kollektive Finanzierung statt freiwilliger Hutsammlung.',
                      effects: { klima: 20, akzeptanz: 15 },
                    },
                    {
                      text: 'Auf freiwillige Spenden warten und nur die Häuser von Spendern vor der Flut schützen',
                      score: 0,
                      feedback: 'Ein Deich schützt entweder alle oder keinen — wegen Trittbrettfahrern kommt nicht genug Geld zusammen.',
                      effects: { klima: -20, akzeptanz: -15 },
                    },
                  ],
                },
              ],
              hints: ['Externalitäten → einpreisen; Allmende → Quoten/Rechte; Öffentliches Gut → kollektive Steuerfinanzierung.'],
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 8: BIP, Wirtschaftswachstum, Konjunkturzyklen & Grenzen des BIP
         ---------------------------------------------------------------------- */
      {
        id: 'seco-l8',
        title: 'BIP, Wirtschaftswachstum, Konjunkturzyklen & Grenzen des BIP',
        goal: 'Das BIP über die Verwendungsrechnung ermitteln, reales von nominalem Wachstum trennen, Konjunkturphasen benennen und Grenzen des BIP kritisch bewerten.',
        set: makeSet('seco-l8-set', now, {
          kind: 'general',
          topic: 'BIP, Wachstum & Konjunkturzyklen',
          intro: 'Jedes Quartal starren Börsen und Regierungen auf eine einzige Zahl: das Bruttoinlandsprodukt. Wie wird es genau berechnet — und was übersieht es völlig?',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Konjunktur-Check fürs Wirtschaftsministerium',
            role: 'Makroökonom/in',
            setting: 'Das nominale BIP wächst um +5,5 %, doch die Preise sind stark gestiegen und die Aufträge brechen ein.',
            goal: 'Berechne Verwendungs-BIP und reales Wachstum, ordne die Konjunkturphase ein und zeige die blinden Flecken des BIP.',
          },
          glossary: [
            { term: 'BIP (Bruttoinlandsprodukt)', def: 'Gesamtwert aller innerhalb eines Landes in einer Periode neu produzierten Endgüter und Dienstleistungen.' },
            { term: 'Reales BIP', def: 'Preisbereinigtes BIP — misst echtes Mengenwachstum ohne Verzerrung durch Inflation.' },
            { term: 'Technische Rezession', def: 'Schrumpfen des realen BIP in zwei aufeinanderfolgenden Quartalen.' },
            { term: 'Verwendungsrechnung', def: 'BIP-Formel Y = C + I + G + (X − M) aus Konsum, Investitionen, Staatsausgaben und Nettoexporten.' },
          ],
          hook: {
            title: 'Erst einschätzen: Doppelzählung beim Brötchen?',
            text: 'Ein Bauer verkauft Weizen für 0,20 € an die Mühle, die Mühle Mehl für 0,50 € an den Bäcker, und der Bäcker verkauft das fertige Brot für 3,00 € an dich.',
            check: {
              type: 'choice',
              q: 'Wie viel steuert dieses Brot insgesamt zum BIP bei?',
              options: [
                '3,00 € (nur der Wert des Endprodukts bzw. die Summe der Wertschöpfungen)',
                '3,70 € (Summe aus 0,20 + 0,50 + 3,00)',
                '0,50 € (nur die Verarbeitung in der Mühle)',
              ],
              correct: 0,
              why: 'Vorleistungen (Weizen, Mehl) stecken bereits im Endpreis von 3,00 € — sonst würden sie doppelt gezählt!',
            },
          },
          bites: [
            {
              title: 'Wie das BIP berechnet wird — und Nominal vs. Real',
              text: 'Das **Bruttoinlandsprodukt (BIP)** misst alle *im Inland* neu erzeugten **Endgüter und Dienstleistungen** eines Jahres. Über die **Verwendungsrechnung** gilt die berühmte Makro-Gleichung: $Y = C + I + G + (X - M)$ (**C** = privater Konsum, **I** = Investitionen, **G** = Staatsausgaben für Güter/Dienste, **X − M** = Nettoexporte). Steigen nur die Preise, bläht sich das **nominale BIP** auf — erst das preisbereinigte **reale BIP** zeigt echtes Mengenwachstum!',
              analogy: 'Wie die Kassen-Einnahmen einer Eisdiele: Wenn eine Kugel plötzlich doppelt so viel kostet, verdoppelt sich der Umsatz (nominal), obwohl keine einzige Kugel mehr verkauft wurde (real = 0 %).',
              takeaway: 'Y = C + I + G + (X − M) · Echtes Wachstum misst nur das *reale* BIP (ohne Vorleistungen und ohne Inflation).',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Die Exporte (X) eines Landes betragen 400 Mrd. €, die Importe (M) 450 Mrd. €. Wie groß ist der Außenbeitrag (X − M)?',
                options: [
                  '−50 Mrd. € (Handelsbilanzdefizit)',
                  '+850 Mrd. €',
                  '+50 Mrd. € (Exportüberschuss)',
                ],
                correct: 0,
                why: 'X − M = 400 − 450 = −50 Mrd. €: Importe werden abgezogen, weil sie im Ausland produziert wurden, aber in C, I oder G enthalten sind.',
              },
            },
            {
              title: 'Konjunkturzyklen: Aufschwung, Boom, Abschwung & Rezession',
              text: 'Volkswirtschaften wachsen nie wie auf Schienen, sondern schwanken in **Konjunkturzyklen** um ihren langfristigen Wachstumstrend: Im **Aufschwung** steigen Aufträge und Beschäftigung; im **Boom (Hochkonjunktur)** laufen Fabriken am Anschlag und Löhne sowie Preise ziehen an; im **Abschwung** kühlt die Nachfrage ab; in der **Rezession** (Faustregel: mindestens zwei Quartale in Folge negatives reales BIP-Wachstum) steigt die Arbeitslosigkeit und Investitionen brechen ein.',
              figure: 0,
              takeaway: 'Konjunktur = kurzfristige Schwankung der Auslastung · Trendwachstum = langfristiger Ausbau von Produktivität und Kapazität.',
              check: {
                type: 'tf',
                statement: 'Schrumpft das reale BIP in zwei aufeinanderfolgenden Quartalen, spricht man in der Makroökonomie von einer technischen Rezession.',
                answer: true,
                why: 'Genau! Das ist die international gebräuchliche Faustregel für eine technische Rezession.',
              },
            },
            {
              title: 'Grenzen des BIP: Warum BIP ≠ Lebensqualität',
              text: 'Das BIP misst **Marktproduktion**, nicht menschliches Glück! Es **ignoriert** unbezahlte Familien- und Ehrenamtsarbeit, Freizeit, Einkommensverteilung, Gesundheit und die Zerstörung natürlicher Lebensgrundlagen. Paradoxerweise lassen Autounfälle, Ölkatastrophen oder Staus das BIP sogar *steigen*, weil Abschleppdienste, Werkstätten und Benzinverkäufe bezahlt werden! Deshalb ergänzen Ökonomen das BIP um Indikatoren wie **HDI** (Bildung, Lebenserwartung, Einkommen) oder **Gini-Koeffizient** (Verteilung).',
              contrast: {
                myth: '„Steigt das BIP, geht es automatisch allen Menschen im Land besser.“',
                reality: 'Das BIP blendet Verteilung, unbezahlte Care-Arbeit, Freizeit und Umweltschäden aus — und zählt selbst Unfall-Reparaturen positiv!',
                why: 'Das BIP ist ein starker Produktions-Tacho, aber kein vollständiges Wohlfahrtsmaß.',
              },
              takeaway: 'BIP misst bezahlte Wertschöpfung — für echten Wohlstand braucht es ergänzende Maße für Umwelt, Freizeit & Verteilung.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum steigt das BIP, wenn zwei Eltern ihre Kinder in eine bezahlte Kita geben, sinkt aber (relativ), wenn ein Elternteil die Kinder unbezahlt zu Hause betreut?',
                options: [
                  'Weil das BIP nur über Märkte bezahlte Leistungen erfasst und unbezahlte Haus- und Care-Arbeit ausblendet',
                  'Weil Kinderbetreuung zu Hause volkswirtschaftlich wertlos ist',
                  'Weil Kitas als Exporte gezählt werden',
                ],
                correct: 0,
                why: 'Das BIP erfasst nur Markttransaktionen und staatliche Dienste — unbezahlte Arbeit bleibt unsichtbar.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier typischen Phasen eines Konjunkturzyklus rund um den langfristigen Wachstumstrend.',
              diagram: {
                type: 'cycle',
                title: 'Konjunkturzyklus',
                steps: [
                  'Aufschwung (Aufträge steigen)',
                  'Boom (Vollbeschäftigung & Preisdruck)',
                  'Abschwung (Nachfrage kühlt ab)',
                  'Rezession (BIP schrumpft, AL steigt)',
                ],
              },
            },
            {
              caption: 'Stärken und blinde Flecken des BIP im direkten Überblick.',
              diagram: {
                type: 'compare',
                title: 'Was das BIP misst vs. was es übersieht',
                columns: [
                  { title: 'Im BIP enthalten', items: ['Bezahlte Endgüter & Dienste', 'Ausrüstungen & Neubauten (I)', 'Staatsleistungen & Nettoexporte'] },
                  { title: 'Vom BIP ausgeblendet', items: ['Unbezahlte Care- & Hausarbeit', 'Umweltschäden & Ressourcenabbau', 'Freizeit & Einkommensverteilung'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Für eine Volkswirtschaft gelten (in Mrd. €): privater Konsum `C = 1.800`, Investitionen `I = 600`, Staatsausgaben `G = 700`, Exporte `X = 1.200`, Importe `M = 1.100`. Berechne das BIP `Y` und schätze das reale Wachstum, wenn `Y` nominal um `+6 %` bei `+4 %` Inflation steigt.',
            steps: [
              'Außenbeitrag (Nettoexporte): `X − M = 1.200 − 1.100 = +100 Mrd. €`.',
              'Verwendungs-BIP: `Y = 1.800 + 600 + 700 + 100 = 3.200 Mrd. €`.',
              'Reales Wachstum (Näherung): `Nominales Wachstum − Inflation = 6 % − 4 % = +2 %`.',
            ],
            answer: '`BIP = 3.200 Mrd. €`, reales Wachstum `≈ +2 %`.',
            whatIf: {
              question: 'Zählt der private Verkauf eines 5 Jahre alten Gebrauchtwagens für 12.000 € zum diesjährigen BIP?',
              answer: 'Nein! Der Wagen wurde bereits vor 5 Jahren als Neuwagen im BIP erfasst — ein bloßer Besitzerwechsel erzeugt keine neue Produktion (nur eine eventuelle Händler-Provision zählt).',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'BIP-Verwendungsrechner Y = C + I + G + NX',
              expr: 'c + i + g + nx',
              vars: [
                { name: 'c', label: 'Konsum C', min: 100, max: 2000, step: 50, value: 1200, unit: 'Mrd €' },
                { name: 'i', label: 'Investitionen I', min: 50, max: 1000, step: 25, value: 400, unit: 'Mrd €' },
                { name: 'g', label: 'Staat G', min: 50, max: 1000, step: 25, value: 450, unit: 'Mrd €' },
                { name: 'nx', label: 'Nettoexporte (X−M)', min: -300, max: 400, step: 25, value: 50, unit: 'Mrd €' },
              ],
              result: { label: 'Bruttoinlandsprodukt Y', unit: 'Mrd €' },
              ask: 'Beobachte, wie ein Handelsbilanzdefizit (negative Nettoexporte X − M < 0) das inländische BIP rechnerisch drückt!',
            },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Berechne das BIP (in Mrd. €) nach der Verwendungsrechnung: `C = 500`, `I = 200`, `G = 250`, `X = 350`, `M = 300`.',
              answer: { type: 'number', value: '1000', tolerance: 0.5 },
              hints: ['Nutze `Y = C + I + G + (X − M)`.'],
              steps: ['`X − M = 350 − 300 = 50`', '`Y = 500 + 200 + 250 + 50 = 1.000 Mrd. €`'],
            },
            {
              type: 'calc',
              problem: 'Das nominale BIP wächst um `+5,5 %`, während das Preisniveau (BIP-Deflator) um `+3,5 %` steigt. Wie hoch ist das näherungsweise **reale BIP-Wachstum** in Prozent?',
              answer: { type: 'number', value: '2', tolerance: 0.1 },
              hints: ['Subtrahiere die Preissteigerung (`3,5 %`) vom nominalen Wachstum (`5,5 %`).'],
              steps: ['`Reales Wachstum ≈ 5,5 % − 3,5 % = 2,0 %`'],
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Transaktion richtig zu: Zählt direkt zum diesjährigen BIP oder nicht?',
              groups: ['Zählt zum diesjährigen BIP', 'Zählt NICHT zum diesjährigen BIP'],
              items: [
                { text: 'Kauf eines im Inland neu gebauten Elektroautos', group: 0 },
                { text: 'Privatverkauf eines 4 Jahre alten Gebrauchtwagens', group: 1 },
                { text: 'Unbezahlte Pflege von Großeltern innerhalb der Familie', group: 1 },
                { text: 'Staatlicher Neubau einer Eisenbahnbrücke', group: 0 },
                { text: 'Mehl, das eine Großbäckerei als Vorleistung für verkauftes Brot kauft', group: 1 },
                { text: 'Bezahlter Haarschnitt im lokalen Friseursalon', group: 0 },
              ],
              hints: ['Nur neu im Inland produzierte *Endgüter* über Markt/Staat zählen — keine Gebrauchtwaren, Vorleistungen oder unbezahlte Hausarbeit!'],
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den berühmten Fehlschluss („Broken-Window-Fallacy“) in diesem Kommentar.',
              steps: [
                'Ein heftiger Hagelsturm beschädigt tausende Dächer und Windschutzscheiben in der Region.',
                'Dachdecker und Autowerkstätten arbeiten monatelang auf Hochtouren, wodurch das regionale BIP um +0,6 % steigt.',
                'Der Kommentator jubelt: „Der Sturm war ein Segen — weil das BIP gestiegen ist, ist die Gesellschaft jetzt wohlhabender als vor dem Sturm!“',
              ],
              errorIndex: 2,
              fixes: [
                'Das BIP misst nur laufende Reparatur-Umsätze, aber **nicht** den zerstörten Vermögensbestand — ohne Sturm hätten Arbeit und Geld für *neue* Werte genutzt werden können!',
                'Reparaturen werden im BIP niemals mitgezählt.',
                'Hagelstürme lösen automatisch eine Deflation aus.',
              ],
              correctFix: 0,
              hints: ['Vergleiche die Produktionsleistung (Stromgröße) mit dem zerstörten Volksvermögen (Bestandsgröße)!'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu BIP und Konjunkturzyklen sind korrekt?',
              options: [
                'Im Boom sind Produktionskapazitäten hoch ausgelastet und der Inflationsdruck steigt oft',
                'Vorleistungen werden beim BIP nicht separat addiert, um Doppelzählungen zu vermeiden',
                'Zwei aufeinanderfolgende Quartale mit schrumpfendem realen BIP gelten als technische Rezession',
                'Ein steigendes nominales BIP beweist immer, dass real mehr Güter produziert wurden',
              ],
              correct: [0, 1, 2],
              hints: ['Das nominale BIP kann auch allein durch Inflation steigen, selbst wenn die reale Produktion stagniert!'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 9: Arbeitsmarkt, Arbeitslosigkeit & Produktivität
         ---------------------------------------------------------------------- */
      {
        id: 'seco-l9',
        title: 'Arbeitsmarkt, Arbeitslosigkeit (friktionell, konjunkturell, strukturell) & Produktivität',
        goal: 'Arbeitslosenquote und Arbeitsproduktivität berechnen, die drei Arten der Arbeitslosigkeit unterscheiden und gezielte Maßnahmen zuordnen.',
        set: makeSet('seco-l9-set', now, {
          kind: 'general',
          topic: 'Arbeitsmarkt, Arbeitslosigkeit & Produktivität',
          intro: 'Arbeitslosigkeit ist nicht gleich Arbeitslosigkeit: Ein Jobwechsel nach dem Studium verlangt ganz andere Politik als der Wegfall einer ganzen Industrie.',
          style: 'classic',
          format: 'sprint',
          mission: {
            title: 'Arbeitsmarkt-Diagnose für den Wirtschaftsrat',
            role: 'Arbeitsmarktökonom/in',
            setting: 'In einer Region suchen Firmen händeringend Elektriker, während gleichzeitig tausende ehemalige Kohle- und Druckereimitarbeiter ohne Job sind.',
            goal: 'Berechne Arbeitslosenquote und Produktivität und erkenne, welche Art von Arbeitslosigkeit vorliegt.',
          },
          glossary: [
            { term: 'Arbeitslosenquote (ALQ)', def: 'Anteil der Arbeitslosen an allen Erwerbspersonen: AL / (Erwerbstätige + Arbeitslose) × 100.' },
            { term: 'Friktionelle Arbeitslosigkeit', def: 'Kurzfristige Such- und Übergangsarbeitslosigkeit beim Wechsel zwischen zwei Jobs.' },
            { term: 'Strukturelle Arbeitslosigkeit', def: 'Längerfristiges Missverhältnis (Mismatch) zwischen gesuchten und vorhandenen Qualifikationen oder Regionen.' },
            { term: 'Arbeitsproduktivität', def: 'Wertschöpfung (reales BIP) pro Erwerbstätigem oder pro geleisteter Arbeitsstunde.' },
          ],
          hook: {
            title: 'Erst einschätzen: Ist 0 % Arbeitslosigkeit realistisch?',
            text: 'In einem boomenden Land kündigt eine Softwareentwicklerin im Mai und fängt im Juli nach 4 Wochen Jobsuche eine bessere Stelle an.',
            check: {
              type: 'choice',
              q: 'Ist diese Art von vorübergehender Sucharbeitslosigkeit ein Zeichen einer schweren Krise?',
              options: [
                'Nein — friktionelle Sucharbeitslosigkeit gehört zu einem dynamischen Arbeitsmarkt dazu',
                'Ja — in einer gesunden Wirtschaft liegt die Quote immer bei exakt 0,0 %',
                'Ja — das ist eine typische konjunkturelle Depression',
              ],
              correct: 0,
              why: 'Menschen wechseln Jobs, ziehen um oder starten nach dem Studium — 2–3 % friktionelle Arbeitslosigkeit sind normal (Vollbeschäftigung).',
            },
          },
          bites: [
            {
              title: 'Arbeitslosenquote berechnen: Wer gehört in den Nenner?',
              text: 'Zur Berechnung der **Arbeitslosenquote (ALQ)** teilt man die Zahl der **Arbeitslosen (AL)** durch alle **Erwerbspersonen** (= Erwerbstätige + Arbeitslose): $\\text{ALQ} = \\frac{\\text{AL}}{\\text{ET} + \\text{AL}} \\cdot 100$. **Wichtig:** Kinder, Rentner und Vollzeit-Studierende zählen *nicht* zu den Erwerbspersonen — und auch entmutigte Jobsuchende (**Stille Reserve**) tauchen in der offiziellen Quote nicht auf!',
              pitfall: 'Teile niemals durch die Gesamtbevölkerung! Im Nenner stehen nur Erwerbstätige + Arbeitslose.',
              takeaway: 'ALQ = Arbeitslose / (Erwerbstätige + Arbeitslose) × 100 — die Stille Reserve bleibt unsichtbar.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'In einer Stadt leben 100.000 Einwohner: 45.000 sind erwerbstätig, 5.000 sind arbeitslos, 50.000 sind Kinder oder Rentner. Wie hoch ist die Arbeitslosenquote?',
                options: [
                  '10 % (5.000 geteilt durch 50.000 Erwerbspersonen)',
                  '5 % (5.000 geteilt durch 100.000 Einwohner)',
                  '11,1 % (5.000 geteilt durch 45.000)',
                ],
                correct: 0,
                why: 'Erwerbspersonen = 45.000 + 5.000 = 50.000 → ALQ = 5.000 / 50.000 = 10 %.',
              },
            },
            {
              title: 'Friktionell, konjunkturell oder strukturell? Die 3 Hauptarten',
              text: 'Ökonomen unterscheiden drei Kernformen der Arbeitslosigkeit (plus **saisonale** Schwankungen im Bau/Tourismus): (1) **Friktionell** = kurze Übergangszeit beim Jobwechsel → Hilfe: schnelle Jobvermittlung. (2) **Konjunkturell** = zu geringe Gesamtnachfrage in einer Rezession → Hilfe: Konjunktur-/Geldpolitik, Kurzarbeitergeld. (3) **Strukturell** = dauerhaftes **Mismatch** durch Strukturwandel (z. B. Digitalisierung, Kohleausstieg, Fachkräftemangel in anderen Branchen) → Hilfe: **Weiterbildung, Umschulung & Mobilität**!',
              figure: 0,
              takeaway: 'Konjunkturpakete helfen gegen konjunkturelle, aber NICHT gegen strukturelle Arbeitslosigkeit — dort braucht es Weiterbildung!',
              check: {
                type: 'choice',
                q: 'Tausende Setzer aus der Zeitungsdruck-Branche verlieren ihre Jobs, während gleichzeitig 50.000 IT- und Pflegekräfte fehlen. Welche Form der Arbeitslosigkeit liegt vor?',
                options: [
                  'Strukturelle Arbeitslosigkeit (Qualifikations-Mismatch)',
                  'Saisonale Arbeitslosigkeit',
                  'Rein friktionelle Arbeitslosigkeit',
                ],
                correct: 0,
                why: 'Offene Stellen existieren, aber die Qualifikationen passen nicht zusammen → typische strukturelle Arbeitslosigkeit.',
              },
            },
            {
              title: 'Arbeitsproduktivität: Der wahre Motor für hohe Reallöhne',
              text: 'Warum verdient ein Ingenieur oder Bäcker heute real ein Vielfaches von 1950 — bei kürzerer Wochenarbeitszeit? Die Antwort heißt **Arbeitsproduktivität**: $\\text{Produktivität} = \\frac{\\text{Reales BIP}}{\\text{Geleistete Arbeitsstunden}}$. Durch bessere Maschinen (**Realkapital**), Bildung (**Humankapital**) und Innovation/Software erzeugt jede Arbeitsstunde mehr Wert. Langfristig gilt: **Reallöhne können nachhaltig nur so stark steigen wie die Produktivität**!',
              analogy: 'Mit einem modernen Bagger hebt eine Fachkraft in einer Stunde mehr Erde aus als 30 Arbeiter mit Schaufeln — genau dieser Mehrwert finanziert höhere Löhne.',
              takeaway: 'Humankapital + Kapitalausstattung + Innovation → höhere Produktivität → nachhaltig steigende Reallöhne.',
              check: {
                type: 'tf',
                statement: 'Steigt die Arbeitsproduktivität pro Stunde dank neuer Technologie und besserer Ausbildung, erweitert sich der Spielraum für höhere Reallöhne ohne Inflation.',
                answer: true,
                why: 'Genau! Produktivitätswachstum vergrößert den realen Kuchen, der verteilt werden kann.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei Hauptarten der Arbeitslosigkeit nach Ursache, Dauer und wirksamster Therapie.',
              diagram: {
                type: 'compare',
                title: 'Ursachen & Therapien der Arbeitslosigkeit',
                columns: [
                  { title: 'Friktionell', items: ['Jobwechsel / Studienabschluss', 'Kurzfristig (Wochen)', 'Therapie: Bessere Jobbörsen'] },
                  { title: 'Konjunkturell', items: ['Rezession / Auftragsmangel', 'Mittelfristig (Quartale)', 'Therapie: Kurzarbeit & Zins/Fiskal'] },
                  { title: 'Strukturell', items: ['Branchenwandel / Mismatch', 'Langfristig (Jahre)', 'Therapie: Umschulung & Bildung'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Land hat `45 Mio.` Erwerbstätige und `2,5 Mio.` Arbeitslose. Es produziert ein reales BIP von `3.600 Mrd. €` in `60 Mrd.` Arbeitsstunden. Berechne die Arbeitslosenquote und die Stundenproduktivität.',
            steps: [
              'Erwerbspersonen: `45 + 2,5 = 47,5 Mio.`',
              'Arbeitslosenquote: `2,5 / 47,5 · 100 ≈ 5,26 %`',
              'Arbeitsproduktivität pro Stunde: `3.600 Mrd. € / 60 Mrd. h = 60 €/Stunde`',
            ],
            answer: 'Arbeitslosenquote `≈ 5,26 %`, Arbeitsproduktivität `60 €/h`.',
            whatIf: {
              question: 'Was passiert mit der gemessenen Arbeitslosenquote, wenn 0,5 Mio. Langzeitarbeitslose frustriert die Jobsuche aufgeben (Stille Reserve)?',
              answer: 'Die offizielle Quote *sinkt* scheinbar auf `2,0 / 47,0 ≈ 4,26 %`, obwohl kein einziger neuer Job entstanden ist — ein wichtiger Grund, immer auch die Erwerbstätigenquote anzuschauen!',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Arbeitslosenquote-Rechner: AL / (ET + AL) × 100',
              expr: 'a / (e + a) * 100',
              vars: [
                { name: 'e', label: 'Erwerbstätige (Mio.)', min: 1, max: 60, step: 0.5, value: 45, unit: 'Mio' },
                { name: 'a', label: 'Arbeitslose (Mio.)', min: 0.1, max: 10, step: 0.1, value: 2.5, unit: 'Mio' },
              ],
              result: { label: 'Arbeitslosenquote (ALQ)', unit: '%' },
              ask: 'Teste, wie sich die Arbeitslosenquote bei gleichbleibender Arbeitslosenzahl verändert, wenn mehr Menschen in den Arbeitsmarkt eintreten (ET steigt)!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jeden Fall der passenden Art der Arbeitslosigkeit zu.',
              groups: ['Friktionell', 'Konjunkturell', 'Strukturell'],
              items: [
                { text: 'Absolventin sucht nach dem Bachelor 5 Wochen lang ihre erste Stelle', group: 0 },
                { text: 'Maschinenbauer entlässt in einer globalen Rezession 300 Beschäftigte wegen Auftragsflaute', group: 1 },
                { text: 'Bergleute verlieren nach dem endgültigen Kohleausstieg dauerhaft ihren Beruf in der Region', group: 2 },
                { text: 'Koch zieht in eine andere Stadt und überbrückt 3 Wochen bis zum neuen Vertrag', group: 0 },
                { text: 'Reisebüro-Fachkräfte werden dauerhaft durch Online-Buchungsportale verdrängt', group: 2 },
                { text: 'Autozulieferer fährt während eines allgemeinen Wirtschaftseinbruchs Schichten herunter', group: 1 },
              ],
              hints: ['Kurzer Übergang = friktionell; Wirtschaftskrise/Auftragsflaute = konjunkturell; dauerhafter Branchen-/Technikwandel = strukturell.'],
            },
            {
              type: 'calc',
              problem: 'In einer Region gibt es `380.000` Erwerbstätige und `20.000` registrierte Arbeitslose. Berechne die Arbeitslosenquote in Prozent.',
              answer: { type: 'number', value: '5', tolerance: 0.05 },
              hints: ['Erwerbspersonen = `380.000 + 20.000 = 400.000`. Rechne `20.000 / 400.000 · 100`.'],
              steps: ['Erwerbspersonen: `400.000`', '`ALQ = 20.000 / 400.000 · 100 = 5 %`'],
            },
            {
              type: 'calc',
              problem: 'Eine Volkswirtschaft erzielt ein reales BIP von `480 Mrd. €` bei insgesamt `8 Mrd.` geleisteten Arbeitsstunden. Wie hoch ist die Arbeitsproduktivität in Euro pro Stunde?',
              answer: { type: 'number', value: '60', tolerance: 0.1 },
              hints: ['Teile das reale BIP (`480`) durch die geleisteten Arbeitsstunden (`8`).'],
              steps: ['`480 Mrd. € / 8 Mrd. h = 60 €/Stunde`'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in dieser arbeitsmarktpolitischen Aussage.',
              steps: [
                'Die Arbeitslosenquote eines Landes fällt auf historische 2,4 %, fast ausschließlich wegen kurzer Jobwechselzeiten.',
                'Unternehmen melden gleichzeitig hunderttausende unbesetzte Stellen.',
                'Ein Redner warnt: „Erst bei exakt 0,0 % Arbeitslosigkeit herrscht Vollbeschäftigung — wir stecken noch tief in einer Arbeitsmarktkrise!“',
              ],
              errorIndex: 2,
              fixes: [
                'In einer dynamischen Wirtschaft gibt es immer 2–3 % **friktionelle Sucharbeitslosigkeit** — bereits bei ca. 2–3 % sprechen Ökonomen von faktischer **Vollbeschäftigung**.',
                'Vollbeschäftigung liegt erst ab 10 % Arbeitslosigkeit vor.',
                'Unbesetzte Stellen beweisen immer eine schwere Rezession.',
              ],
              correctFix: 0,
              hints: ['Was bedeutet Vollbeschäftigung angesichts normaler Jobwechsel (friktionelle Arbeitslosigkeit)?'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die beiden Schlüsselbegriffe zum Arbeitsmarkt.',
              text: 'Im Nenner der Arbeitslosenquote steht die Zahl der {{1}}, und langfristig steigende Reallöhne hängen vor allem vom Wachstum der {{2}} ab.',
              gaps: [['Erwerbspersonen'], ['Arbeitsproduktivität', 'Produktivität']],
              distractors: ['Gesamtbevölkerung', 'Inflation'],
              hints: ['Erwerbstätige + Arbeitslose = Erwerbspersonen; reales BIP pro Stunde = Arbeitsproduktivität.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('seco-st3-test', now, {
      kind: 'general',
      topic: 'Stufentest 3: Externalitäten, BIP & Arbeitsmarkt',
      intro: 'Beweise dein Verständnis von Umweltökonomie, Güterarten, BIP-Rechnung, Konjunktur und Arbeitsmarkt.',
      tasks: [
        {
          type: 'calc',
          problem: 'Berechne das BIP (in Mrd. €): `C = 900`, `I = 350`, `G = 400`, `X = 550`, `M = 600`.',
          answer: { type: 'number', value: '1600', tolerance: 0.5 },
          hints: ['`Y = C + I + G + (X − M)`. Beachte das negative Vorzeichen von `550 − 600 = −50`!'],
          steps: ['`Y = 900 + 350 + 400 + (550 − 600) = 1.600 Mrd. €`'],
        },
        {
          type: 'calc',
          problem: 'In einer Volkswirtschaft gibt es `19 Mio.` Erwerbstätige und `1 Mio.` Arbeitslose. Wie hoch ist die Arbeitslosenquote in Prozent?',
          answer: { type: 'number', value: '5', tolerance: 0.05 },
          hints: ['`1 / (19 + 1) · 100`.'],
          steps: ['`1 / 20 · 100 = 5 %`'],
        },
        {
          type: 'classify',
          prompt: 'Ordne die vier Begriffe der richtigen Kategorie zu.',
          groups: ['Externalität / Güterart', 'BIP & Konjunktur', 'Arbeitsmarkt'],
          items: [
            { text: 'Tragik der Allmende bei nicht ausschließbaren, rivalen Fischgründen', group: 0 },
            { text: 'Zwei Quartale reales BIP-Minus in Folge (technische Rezession)', group: 1 },
            { text: 'Qualifikations-Mismatch nach tiefgreifendem Strukturwandel', group: 2 },
            { text: 'Pigou-Steuer hebt private auf soziale Grenzkosten an', group: 0 },
          ],
          hints: ['Ordne sauber nach Umwelt/Gütern, BIP/Konjunktur und Arbeitslosigkeit.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Rechen- oder Denkfehler in dieser BIP-Berechnung.',
          steps: [
            'Ein Bäcker kauft Mehl für 1.000 € von der Mühle und backt daraus Brote, die er für 4.000 € an Kunden verkauft.',
            'Ein Haushalt kauft sich ein neues Fahrrad aus inländischer Produktion für 1.500 €.',
            'Der gesamte BIP-Beitrag beider Vorgänge beträgt daher 1.000 € + 4.000 € + 1.500 € = 6.500 €.',
          ],
          errorIndex: 2,
          fixes: [
            'Das Mehl (1.000 €) ist eine **Vorleistung**, die schon im Brotpreis von 4.000 € steckt — der korrekte BIP-Beitrag ist `4.000 € + 1.500 € = 5.500 €`.',
            'Fahrräder zählen nie zum BIP.',
            'Nur das Mehl zählt zum BIP, nicht das fertige Brot.',
          ],
          correctFix: 0,
          hints: ['Vermeide Doppelzählung von Vorleistungen!'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Stufe 3 sind richtig?',
          options: [
            'Emissionshandel (Cap & Trade) garantiert eine feste Obergrenze der Gesamtemissionen',
            'Öffentliche Güter sind weder ausschließbar noch rival im Konsum',
            'Strukturelle Arbeitslosigkeit bekämpft man nachhaltig vor allem mit Bildung, Umschulung & Mobilität',
            'Unbezahlte Kindererziehung und Ehrenamt sind vollständig im offiziellen BIP enthalten',
          ],
          correct: [0, 1, 2],
          hints: ['Unbezahlte Arbeit außerhalb des Marktes taucht im BIP gerade *nicht* auf!'],
        },
      ],
    }),
    project: {
      title: 'Praxis-Projekt Stufe 3: Makro- & Nachhaltigkeits-Briefing',
      brief: 'Erstelle ein kompaktes 3-Punkte-Briefing für eine mittelgroße europäische Volkswirtschaft in einer Umbruchphase.',
      steps: [
        'BIP & Konjunktur: Erstelle ein realistisches Zahlenbeispiel für Y = C + I + G + (X − M), berechne das reale Wachstum bei 3 % Inflation und nenne 3 Dinge, die das BIP dabei ausblendet.',
        'Umwelt & Externalitäten: Vergleiche für den Verkehrssektor eine CO₂-Steuer mit einem Emissionshandelssystem (Cap & Trade) und schlage eine faire Rückverteilung vor.',
        'Arbeitsmarkt & Produktivität: Diagnostiziere den Unterschied zwischen konjunktureller und struktureller Arbeitslosigkeit und nenne 2 Hebel für höhere Arbeitsproduktivität.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'BIP-Verwendungsrechnung korrekt und Grenzen des BIP präzise benannt', points: 3 },
        { criterion: 'Internalisierung (CO₂-Steuer vs. Cap & Trade) klar gegenübergestellt', points: 3 },
        { criterion: 'Arbeitslosigkeitsarten sauber getrennt und Produktivitätshebel fundiert begründet', points: 4 },
      ],
      solution: `**Makro- & Nachhaltigkeits-Briefing**

1. **BIP & Grenzen (Zahlenbeispiel in Mrd. €):**
   - \`C = 1.400\`, \`I = 500\`, \`G = 550\`, \`X = 950\`, \`M = 900\` → \`Y = 2.500 Mrd. €\`.
   - Wächst das nominale BIP um \`+4,8 %\` bei \`3,0 %\` Inflation, beträgt das reale Wachstum nur ca. \`+1,8 %\`.
   - *Ausgeblendet:* unbezahlte Care-Arbeit, Freizeitgewinn, Einkommensverteilung und Umweltschäden.

2. **CO₂-Bepreisung im Verkehr:**
   - *CO₂-Steuer:* Fester Preis pro Tonne gibt Haushalten und Speditionen klare Kalkulationsbasis, lässt aber die genaue Emissionsmenge offen.
   - *Cap & Trade (z. B. EU-ETS 2):* Garantiert verbindlich sinkende Gesamtemissionen über das Cap, der Zertifikatspreis kann aber schwanken.
   - *Sozialer Ausgleich:* Rückzahlung der Einnahmen als Pro-Kopf-Klimageld schützt geringe Einkommen, ohne den Sparanreiz zu verwässern.

3. **Arbeitsmarkt & Produktivität:**
   - *Konjunkturelle AL* (Rezession) → Kurzarbeitergeld und antizyklische Nachfragestabilisierung.
   - *Strukturelle AL* (Branchenwandel) → gezielte Umschulungsprogramme, digitale Weiterbildung und schnellere Anerkennung von Abschlüssen.
   - *Produktivitätshebel:* Investitionen in digitale Infrastruktur/KI-Tools (Realkapital) und berufliche Weiterbildung (Humankapital) sichern langfristiges Reallohnwachstum.`,
    },
  };

  /* ==========================================================================
     STUFE 4: GELD, INFLATION, ZENTRALBANKEN & WELTHANDEL
     ========================================================================== */
  const s4: Stage = {
    id: 'seco-st4',
    name: 'Stufe 4: Geld, Inflation, Zentralbanken & Welthandel',
    goal: 'Inflation und Realzins berechnen, Geld- und Fiskalpolitik von EZB, SNB und Staat steuern sowie komparative Kostenvorteile, Zölle und Wechselkurse meistern.',
    sheet: `# VWL Stufe 4 – Spickzettel

- **Geld & Inflation:** Geld dient als **Tauschmittel**, **Recheneinheit** und **Wertaufbewahrungsmittel**. **Inflation** = Anstieg des Preisniveaus (Warenkorb VPI / HVPI / LIK). **Disinflation** = sinkende Inflationsrate (Preise steigen noch, nur langsamer!). **Deflation** = fallendes Preisniveau (< 0 %, Risiko der Kaufzurückhaltung).
- **Fisher-Gleichung (Realzins):** $r \\approx i - \\pi$ (Nominalzins minus Inflation). Kaufkraft nach $n$ Jahren: $K_{\\text{real}} = K \\cdot \\left(\\frac{1 + i}{1 + \\pi}\\right)^n$.
- **Geldpolitik (EZB / SNB):** Unabhängige Zentralbanken steuern über den **Leitzins**. *Restriktiv* (Leitzins ↑) → teurere Kredite → Nachfrage ↓ → Inflation sinkt (mit 6–18 Monaten Verzögerung). *Expansiv* (Leitzins ↓) stützt in der Rezession.
- **Fiskalpolitik (Staat):** Steuern & Staatsausgaben; wirkt antizyklisch über **automatische Stabilisatoren** (progressive Steuern, Arbeitslosengeld) und Konjunkturprogramme. **Keynesianischer Multiplikator:** $k = \\frac{1}{1 - c}$.
- **Welthandel (David Ricardo):** Entscheidend für Handelsgewinne ist der **komparative Kostenvorteil** (geringere *Opportunitätskosten*), nicht der absolute Vorteil!
- **Zölle & Wechselkurse:** Importzölle heben Inlandspreise und verursachen DWL. Eine **Aufwertung** der eigenen Währung verbilligt Importe (dämpft Inflation), macht aber Exporte im Ausland teurer; eine **Abwertung** wirkt umgekehrt.`,
    lessons: [
      /* ----------------------------------------------------------------------
         LEKTION 10: Geld, Inflation, Deflation & Kaufkraft
         ---------------------------------------------------------------------- */
      {
        id: 'seco-l10',
        title: 'Geld, Inflation, Deflation & Kaufkraft (Warenkorb, Real- vs. Nominalzins)',
        goal: 'Warenkorb-Inflation, Kaufkraftverlust und Realzins berechnen sowie Inflation, Disinflation und Deflation klar trennen.',
        set: makeSet('seco-l10-set', now, {
          kind: 'general',
          topic: 'Geld, Inflation, Deflation & Kaufkraft',
          intro: '10.000 € unter der Matratze bleiben 10.000 € — aber nach zwanzig Jahren bei 4 % Inflation kaufst du dafür weniger als die Hälfte. Zeit, Geldillusion ein für alle Mal zu durchschauen!',
          style: 'discovery',
          format: 'deepdive',
          mission: {
            title: 'Kaufkraft-Check über 20 Jahre',
            role: 'Inflations-Analyst/in',
            setting: 'Eine junge Familie wundert sich: Das Sparkonto wirft 3 % Zinsen ab, doch im Supermarkt wird der Einkaufskorb gefühlt jedes Jahr kleiner.',
            goal: 'Berechne Warenkorb-Inflation, Realzins und langfristigen Kaufkraftverlust mit dem interaktiven Formel-Labor.',
          },
          glossary: [
            { term: 'Verbraucherpreisindex (VPI)', def: 'Preisindex eines repräsentativen Warenkorbs (DE/AT: VPI/HVPI, CH: LIK) zur Messung der Inflation.' },
            { term: 'Disinflation', def: 'Rückgang der Inflationsrate (z. B. von 7 % auf 2 %) — die Preise steigen weiterhin, nur langsamer.' },
            { term: 'Deflation', def: 'Anhaltender Rückgang des allgemeinen Preisniveaus (Inflationsrate < 0 %) mit Gefahr der Abwärtsspirale.' },
            { term: 'Realzins', def: 'Kaufkraftbereinigter Zins nach der Fisher-Näherung: r ≈ Nominalzins i − Inflation π.' },
          ],
          hook: {
            title: 'Erst einschätzen: Wer gewinnt heimlich bei unerwarteter Inflation?',
            text: 'Anna hat vor fünf Jahren einen Immobilienkredit über 300.000 € zu 1,5 % Festzins aufgenommen. Plötzlich springt die Inflation für mehrere Jahre auf 6 % — und Annas Gehalt steigt mit.',
            check: {
              type: 'choice',
              q: 'Wie wirkt unerwartet hohe Inflation auf Annas reale Schuldenlast?',
              options: [
                'Ihre reale Schuldenlast schrumpft — Schuldner mit Festzins gehören zu den Gewinnern unerwarteter Inflation',
                'Ihre reale Schuldenlast verdoppelt sich sofort',
                'Inflation hat keinerlei Auswirkung auf Kredite',
              ],
              correct: 0,
              why: 'Die geschuldeten 300.000 € verlieren real an Kaufkraft, während Einkommen mitsteigen — Gläubiger und Bargeld-Sparer verlieren dagegen real!',
            },
          },
          bites: [
            {
              title: 'Wofür Geld da ist — und wie der Warenkorb Inflation misst',
              text: 'Geld erfüllt drei Kernfunktionen: **Tauschmittel** (ersetzt umständlichen Tauschhandel), **Recheneinheit** (einheitlicher Preismaßstab) und **Wertaufbewahrungsmittel** (Kaufkraft in die Zukunft retten). Genau diese dritte Funktion frisst die **Inflation** an: Statistische Ämter berechnen monatlich die Kosten eines repräsentativen **Warenkorbs** (Miete, Energie, Lebensmittel, Freizeit) als **Verbraucherpreisindex** (VPI/HVPI in DE/AT, LIK in CH): $\\pi = \\frac{\\text{VPI}_{\\text{neu}} - \\text{VPI}_{\\text{alt}}}{\\text{VPI}_{\\text{alt}}} \\cdot 100$.',
              analogy: 'Wie eine Waage, die jedes Jahr heimlich 50 Gramm weniger anzeigt — wer nicht nachrechnet, merkt den Schwund erst Jahre später.',
              takeaway: 'Inflation = anhaltender Anstieg des allgemeinen Preisniveaus (gemessen am Warenkorb VPI/LIK).',
              check: {
                type: 'choice',
                q: 'Welche der drei Geldfunktionen wird durch sehr hohe Inflation am stärksten beschädigt?',
                options: [
                  'Wertaufbewahrungsmittel (Erspartes verliert rasant an Kaufkraft)',
                  'Recheneinheit im internationalen Sport',
                  'Die physische Haltbarkeit von Münzmetall',
                ],
                correct: 0,
                why: 'Bei hoher Inflation taugt Geld nicht mehr zum Sparen — Menschen flüchten sofort in Sachwerte oder stabilere Währungen.',
              },
            },
            {
              title: 'Inflation, Disinflation & warum Deflation so gefährlich ist',
              text: 'Achtung vor der häufigsten Sprachfalle: Sinkt die Inflation von 8 % auf 2 %, heißt das **Disinflation** — die Preise fallen *nicht*, sie steigen nur langsamer! Erst bei einer Inflationsrate unter 0 % herrscht **Deflation** (fallende Preise). Warum peilt die **EZB** rund **2 %** (und die **SNB** **0–2 %**) an statt 0 %? Weil eine **Deflationsspirale** brandgefährlich ist: Erwarten alle sinkende Preise, verschieben sie Käufe und Investitionen → Umsätze brechen ein → Löhne sinken, Arbeitslosigkeit steigt und reale Schuldenlasten explodieren!',
              figure: 0,
              contrast: {
                myth: '„Disinflation bedeutet, dass alles im Supermarkt wieder so billig wird wie vor der Krise.“',
                reality: 'Disinflation heißt nur geringeres Steigungstempo (z. B. +2 % statt +8 %). Das höhere Preisniveau bleibt bestehen!',
                why: 'Nur bei *Deflation* (negativer Inflationsrate) sinkt das durchschnittliche Preisniveau tatsächlich.',
              },
              takeaway: 'Disinflation = langsamerer Preisanstieg · Deflation = sinkende Preise (Abwärtsspirale-Gefahr!).',
              check: {
                type: 'tf',
                statement: 'Erwarten Haushalte und Firmen dauerhaft fallende Preise (Deflation), verschieben sie oft größere Käufe und Investitionen — das kann eine Rezession verschärfen.',
                answer: true,
                why: 'Genau deshalb halten Zentralbanken mit ca. 2 % Zielinflation einen Sicherheitsabstand zur Deflation!',
              },
            },
            {
              title: 'Realzins, Fisher-Gleichung & Geldillusion',
              text: 'Wer nur auf den gedruckten Zinssatz (**Nominalzins** $i$) schaut, unterliegt der **Geldillusion**. Für deinen echten Wohlstand zählt allein der **Realzins** $r$ nach der **Fisher-Gleichung**: $r \\approx i - \\pi$ (exakt: $r = \\frac{1 + i}{1 + \\pi} - 1$). Bei `2 %` Zins und `5 %` Inflation liegt dein Realzins bei etwa `−3 %` — dein Kontostand wächst zwar auf dem Papier, aber deine reale Kaufkraft schrumpft Jahr für Jahr!',
              takeaway: 'Realzins ≈ Nominalzins − Inflation: Nur bei positivem Realzins wächst deine echte Kaufkraft!',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Wo wächst deine reale Kaufkraft stärker: Konto A mit 6 % Zins bei 7 % Inflation, oder Konto B mit 2 % Zins bei 0,5 % Inflation?',
                options: [
                  'Konto B (Realzins ca. +1,5 % vs. −1,0 % bei Konto A)',
                  'Konto A, weil 6 % immer mehr ist als 2 %',
                  'Beide sind real exakt gleich gut',
                ],
                correct: 0,
                why: 'Konto A verliert real ca. −1 % pro Jahr; Konto B gewinnt real ca. +1,5 % pro Jahr!',
              },
            },
          ],
          figures: [
            {
              caption: 'Kaufkraft von 10.000 € Bargeld über 20 Jahre: Bei 2 % Zielinflation bleiben ~6.730 €, bei 6 % Inflation nur noch ~3.118 €!',
              diagram: {
                type: 'plot',
                title: 'Kaufkraftverfall von 10.000 € über 20 Jahre',
                x: { label: 'Jahre', min: 0, max: 20 },
                y: { label: 'Reale Kaufkraft (€)', min: 2000, max: 10500 },
                functions: [
                  { label: '2 % Inflation (EZB-Ziel)', expr: '10000 / (1.02)^x' },
                  { label: '6 % hohe Inflation', expr: '10000 / (1.06)^x' },
                ],
                points: [
                  { x: 10, label: 'Nach 10 J.: 8.203 € vs. 5.584 €' },
                  { x: 20, label: 'Nach 20 J.: 6.730 € vs. 3.118 €' },
                ],
              },
            },
          ],
          example: {
            problem: 'Der Warenkorb einer Volkswirtschaft steigt innerhalb eines Jahres von `250 €` auf `265 €`. Dein Sparkonto zahlt `2,5 %` Nominalzins. Berechne Inflationsrate `π` und Realzins `r`.',
            steps: [
              'Inflationsrate: `π = (265 − 250) / 250 · 100 = 15 / 250 · 100 = +6,0 %`.',
              'Realzins (Fisher-Näherung): `r ≈ i − π = 2,5 % − 6,0 % = −3,5 %`.',
              'Exakter Realzins: `(1,025 / 1,06) − 1 ≈ −3,3 %`.',
            ],
            answer: 'Inflation `+6,0 %`, Realzins ca. `−3,5 %` — deutlicher Kaufkraftverlust trotz positiver Zinsen.',
            whatIf: {
              question: 'Wie hoch müsste der Nominalzins mindestens sein, um bei 6 % Inflation real keinen Verlust (vor Steuern) zu machen?',
              answer: 'Mindestens `6,0 %` Nominalzins → dann gilt `Realzins ≈ 6 % − 6 % = 0 %`.',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Reale Kaufkraft nach n Jahren (mit Zins & Inflation)',
              expr: 'k * ((1 + i / 100) / (1 + p / 100)) ^ n',
              vars: [
                { name: 'k', label: 'Startkapital', min: 1000, max: 100000, step: 1000, value: 10000, unit: '€' },
                { name: 'i', label: 'Nominalzins i', min: 0, max: 10, step: 0.5, value: 2.5, unit: '%' },
                { name: 'p', label: 'Inflation π', min: 0, max: 10, step: 0.5, value: 4.5, unit: '%' },
                { name: 'n', label: 'Laufzeit n', min: 1, max: 30, step: 1, value: 10, unit: 'Jahre' },
              ],
              result: { label: 'Reale Kaufkraft heute', unit: '€' },
              plot: 'n',
              ask: 'Vergleiche 0 % Zins bei 5 % Inflation mit 6 % Rendite bei 2 % Inflation über 20 Jahre — der Zinseszins wirkt in beide Richtungen!',
            },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Ein repräsentativer Warenkorb kostet im Basisjahr `400 €` und ein Jahr später `416 €`. Wie hoch ist die jährliche Inflationsrate in Prozent?',
              answer: { type: 'number', value: '4', tolerance: 0.05 },
              hints: ['Rechne `(416 − 400) / 400 · 100`.'],
              steps: ['`16 / 400 · 100 = 4 %`'],
            },
            {
              type: 'calc',
              problem: 'Du erhältst `3,5 %` Nominalzins auf Festgeld, während die Inflation `5,0 %` beträgt. Berechne deinen näherungsweisen Realzins (`i − π`) in Prozent (mit Vorzeichen).',
              answer: { type: 'number', value: '-1.5', tolerance: 0.1 },
              hints: ['Rechne `3,5 − 5,0`.'],
              steps: ['`r ≈ 3,5 % − 5,0 % = −1,5 %`'],
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Preisentwicklung korrekt zu: Inflation, Disinflation oder Deflation?',
              groups: ['Inflation', 'Disinflation', 'Deflation'],
              items: [
                { text: 'Verbraucherpreise steigen das dritte Jahr in Folge um +4,5 %', group: 0 },
                { text: 'Die Teuerungsrate fällt von +8,2 % im Vorjahr auf +2,4 %', group: 1 },
                { text: 'Das allgemeine Preisniveau sinkt um −1,8 % gegenüber dem Vorjahr', group: 2 },
                { text: 'Die Inflation bremst sich von +5 % auf +1,9 % ab (Preise steigen noch leicht)', group: 1 },
                { text: 'Haushalte warten mit Autokäufen, weil die Preise quartalsweise um −2 % fallen', group: 2 },
                { text: 'Ein Energieschock treibt den Verbraucherpreisindex um +7 % nach oben', group: 0 },
              ],
              hints: ['Preise steigen = Inflation; Steigungsrate sinkt (bleibt aber > 0 %) = Disinflation; Rate < 0 % = Deflation.'],
            },
            {
              type: 'tune',
              prompt: 'Stelle im Fisher-Simulator Nominalzins i und Inflation π so ein, dass dein Realzins r = i − π mindestens +2,0 % erreicht!',
              expr: 'i - p',
              vars: [
                { name: 'i', label: 'Nominalzins i', min: 0, max: 10, step: 0.5, init: 2, unit: '%' },
                { name: 'p', label: 'Inflation π', min: 0, max: 10, step: 0.5, init: 5, unit: '%' },
              ],
              result: { label: 'Realzins r', unit: '%' },
              goal: { kind: 'above', value: 2, claim: 'Erreiche einen positiven Realzins von mindestens +2,0 %!' },
              predictFirst: {
                q: 'Zu Beginn liegt i = 2 % und π = 5 % (Realzins −3 %). Was verbessert deinen Realzins?',
                options: [
                  'Ein höherer Nominalzins i und/oder eine niedrigere Inflationsrate π',
                  'Eine noch höhere Inflationsrate π',
                  'Nominalzins i auf 0 % senken',
                ],
                correct: 0,
              },
              hints: ['Hebe i an oder senke π, bis die Differenz i − π mindestens 2,0 ergibt (z. B. i = 5 %, π = 2 %).'],
              explain: 'Sobald der Nominalzins mindestens 2 Prozentpunkte über der Inflation liegt, wächst deine reale Kaufkraft um ≥ 2 % pro Jahr.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den klassischen Irrtum in diesem Alltagsgespräch.',
              steps: [
                'Die Inflationsrate lag letztes Jahr bei hohen 7,5 %.',
                'In diesem Jahr ist sie deutlich auf 2,1 % gefallen.',
                'Ein Bekannter sagt erleichtert: „Endlich! Bei 2,1 % Inflation müssen die Supermarktpreise jetzt wieder unter das Niveau von vor zwei Jahren sinken.“',
              ],
              errorIndex: 2,
              fixes: [
                '2,1 % Inflation bedeutet **Disinflation** (langsameres Steigen), keine Deflation — die Preise steigen im Schnitt weitere 2,1 % *auf* das bereits höhere Niveau!',
                'Bei 2,1 % Inflation fallen alle Preise um 2,1 % pro Monat.',
                'Supermarktpreise werden im Verbraucherpreisindex nicht erfasst.',
              ],
              correctFix: 0,
              hints: ['Unterscheide zwischen einer sinkenden *Rate* (Disinflation) und sinkenden *Preisen* (Deflation)!'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 11: Geldpolitik & Fiskalpolitik
         ---------------------------------------------------------------------- */
      {
        id: 'seco-l11',
        title: 'Geldpolitik & Fiskalpolitik: Wie EZB, SNB & Staat Krisen steuern',
        goal: 'Den geldpolitischen Transmissionsmechanismus erklären, Geld- von Fiskalpolitik abgrenzen, den Multiplikator berechnen und Zielkonflikte in Krisen steuern.',
        set: makeSet('seco-l11-set', now, {
          kind: 'general',
          topic: 'Geldpolitik (EZB/SNB) & Fiskalpolitik',
          intro: 'Wenn Inflation aus dem Ruder läuft oder eine Rezession droht, sitzen zwei mächtige Spieler am Steuer: die unabhängige Zentralbank mit dem Zinshebel und der Staat mit dem Haushalt.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Krisen-Cockpit: Zinswende, Konjunkturpaket & Stagflation',
            role: 'Mitglied im Makro-Krisenstab',
            setting: 'Energiepreise schießen hoch, die Inflation klettert auf 6,5 %, während gleichzeitig die Bau- und Industrienachfrage schwächelt.',
            goal: 'Steuere Geld- und Fiskalpolitik durch drei Krisenphasen und halte Inflation, Wachstum, Jobs und Schulden im Gleichgewicht.',
          },
          glossary: [
            { term: 'Geldpolitik', def: 'Steuerung von Leitzinsen und Geldmenge durch die unabhängige Zentralbank (EZB im Euroraum, SNB in der Schweiz).' },
            { term: 'Fiskalpolitik', def: 'Steuerung der Konjunktur durch Staatshaushalt (Staatsausgaben, Investitionen und Steuern).' },
            { term: 'Automatische Stabilisatoren', def: 'Mechanismen wie progressive Steuern und Arbeitslosengeld, die Konjunkturschwankungen ohne neue Gesetze dämpfen.' },
            { term: 'Keynesianischer Multiplikator', def: 'Verstärkungsfaktor k = 1 / (1 − c), mit dem zusätzliche Staatsausgaben die Gesamtnachfrage anheben.' },
          ],
          hook: {
            title: 'Erst einschätzen: Warum ist die Zentralbank politisch unabhängig?',
            text: 'Kurz vor einer Wahl möchte die Regierung gern die Wirtschaft künstlich anheizen und fordert sofortige 0-%-Zinsen — obwohl die Inflation schon bei 6 % steht.',
            check: {
              type: 'choice',
              q: 'Warum sind EZB und SNB gesetzlich unabhängig von Regierungsweisungen?',
              options: [
                'Damit Preisstabilität langfristig gesichert bleibt und keine kurzfristigen Wahlgeschenke die Inflation anheizen',
                'Damit Zentralbanken beliebige Steuergesetze beschließen können',
                'Weil Zinsen keinen Einfluss auf die Inflation haben',
              ],
              correct: 0,
              why: 'Historisch führten politisch gesteuerte Notenbanken oft zu hoher Inflation — Unabhängigkeit schafft Vertrauen in stabiles Geld!',
            },
          },
          bites: [
            {
              title: 'Geldpolitik: Der Transmissionsmechanismus von EZB & SNB',
              text: 'Die **Zentralbank** (**EZB** in DE/AT, **SNB** in CH) lenkt die Wirtschaft primär über den **Leitzins**. Bei zu hoher Inflation betreibt sie **restriktive Geldpolitik** (Leitzins ↑): Bankkredite, Hypotheken und Firmenfinanzierungen werden teurer, Sparen lohnt sich wieder mehr → Investitionen und Konsum kühlen ab → der Preisdruck sinkt (mit **6–18 Monaten Zeitverzögerung**!). In einer Rezession wirkt **expansive Geldpolitik** (Leitzins ↓) genau umgekehrt. Die SNB achtet zusätzlich auf den Franken-Wechselkurs.',
              figure: 0,
              takeaway: 'Leitzins ↑ bremst Inflation (aber auch Wachstum) · Leitzins ↓ stützt Konjunktur (aber birgt Inflationsrisiko).',
              check: {
                type: 'choice',
                q: 'Die EZB senkt den Leitzins spürbar von 4,0 % auf 2,5 %. Welche Art der Geldpolitik ist das?',
                options: [
                  'Expansive Geldpolitik zur Stützung von Krediten, Investitionen und Konjunktur',
                  'Restriktive Geldpolitik zum Bremsen eines Booms',
                  'Fiskalpolitik des Finanzministeriums',
                ],
                correct: 0,
                why: 'Sinkende Leitzinsen verbilligen Kredite und regen Nachfrage an → expansive Geldpolitik.',
              },
            },
            {
              title: 'Fiskalpolitik, automatische Stabilisatoren & Multiplikator',
              text: 'Die **Fiskalpolitik** liegt bei Parlament und Regierung: In der Rezession wirkt **expansive Fiskalpolitik** (mehr öffentliche Investitionen, niedrigere Steuern) **antizyklisch** gegen den Abschwung; im Boom spart der Staat idealerweise Rücklagen an. Schon ohne Parlamentsbeschluss wirken **automatische Stabilisatoren** (in der Krise sinken progressive Steuereinnahmen automatisch, während Arbeitslosengeld den Konsum stützt). Zusätzliche Staatsausgaben $\\Delta G$ wirken über den **Keynesianischen Multiplikator** $k = \\frac{1}{1 - c}$ (mit marginaler Konsumquote $c$) mehrfach auf Einkommen und Konsum!',
              figure: 1,
              labIndex: 0,
              takeaway: 'Antizyklische Fiskalpolitik stützt in der Rezession und spart im Boom; der Multiplikator k = 1/(1−c) verstärkt Impulse.',
              check: {
                type: 'tf',
                statement: 'Arbeitslosengeld und ein progressiver Einkommensteuertarif zählen zu den automatischen Stabilisatoren, weil sie Konjunkturschwankungen ganz ohne neues Gesetz abfedern.',
                answer: true,
                why: 'Genau! In der Krise fließen automatisch mehr Transfers und weniger Steuern ab — das stabilisiert die Kaufkraft sofort.',
              },
            },
            {
              title: 'Stagflation, Time Lags & Zielkonflikte',
              text: 'Die härteste Bewährungsprobe der Makroökonomie ist die **Stagflation** — gleichzeitige **Stagnation** (schwaches Wachstum) und **hohe Inflation**, meist ausgelöst durch einen negativen Angebotsschock (z. B. Öl- oder Gaspreiskrise). Hier gerät die Geldpolitik in ein echtes Dilemma: Zinserhöhungen bekämpfen zwar die Inflation, würgen aber das Wachstum weiter ab; Zinssenkungen stützen zwar Jobs, heizen aber die Inflation weiter an! Zudem erschweren **Time Lags** (Verzögerungen) und hohe Staatsschulden (Gefahr von **Crowding-out**) punktgenaues Steuern.',
              pitfall: 'Wenn der Staat in einer Hochinflationsphase ungezielt Geld per Gießkanne verteilt, arbeitet die Fiskalpolitik direkt *gegen* die Zinsbremse der Zentralbank!',
              takeaway: 'Geld- und Fiskalpolitik müssen abgestimmt handeln — bei Stagflation helfen vor allem angebotsseitige Entlastungen und verankerte Inflationserwartungen.',
              check: {
                type: 'choice',
                q: 'Warum ist eine Stagflation für die Zentralbank besonders schwer zu steuern?',
                options: [
                  'Weil ein Zinsinstrument gleichzeitig zwei gegensätzliche Probleme (hohe Inflation und schwaches Wachstum) nicht ohne Zielkonflikt lösen kann',
                  'Weil es bei Stagflation weder Inflation noch Arbeitslosigkeit gibt',
                  'Weil Zentralbanken in der Stagflation keinen Leitzins mehr festlegen dürfen',
                ],
                correct: 0,
                why: 'Zinsen hoch dämpft Inflation, schadet aber dem Wachstum; Zinsen runter hilft dem Wachstum, facht aber Inflation an.',
              },
            },
          ],
          figures: [
            {
              caption: 'Der geldpolitische Transmissionsmechanismus bei einer restriktiven Leitzinserhöhung.',
              diagram: {
                type: 'flow',
                title: 'Transmissionsmechanismus der Zentralbank',
                steps: [
                  'EZB / SNB hebt Leitzins an',
                  'Kredit- & Bauzinsen steigen',
                  'Investitionen & Konsum sinken',
                  'Gesamtnachfrage kühlt ab',
                  'Inflation sinkt (6–18 Mon.)',
                ],
              },
            },
            {
              caption: 'Geldpolitik und Fiskalpolitik im direkten Vergleich von Akteur, Hebel und Tempo.',
              diagram: {
                type: 'compare',
                title: 'Geldpolitik vs. Fiskalpolitik',
                columns: [
                  { title: 'Geldpolitik (EZB / SNB)', items: ['Unabhängige Zentralbank', 'Leitzins & Geldmenge', 'Schneller Beschluss, 6–18 Mon. Wirkung'] },
                  { title: 'Fiskalpolitik (Staat)', items: ['Parlament & Regierung', 'Steuern & Staatsausgaben', 'Längere Debatte, direkte Zielsteuerung'] },
                ],
              },
            },
          ],
          example: {
            problem: 'In einer geschlossenen Modell-Volkswirtschaft geben Haushalte von jedem zusätzlichen Euro `75 Cent` aus (`c = 0,75`). Der Staat startet ein Schienen-Investitionsprogramm über `ΔG = 10 Mrd. €`. Berechne Multiplikator `k` und theoretischen Gesamtimpuls `ΔY`.',
            steps: [
              'Keynesianischer Multiplikator: `k = 1 / (1 − c) = 1 / (1 − 0,75) = 1 / 0,25 = 4`.',
              'Theoretischer Nachfrage-Impuls: `ΔY = k · ΔG = 4 · 10 Mrd. € = 40 Mrd. €`.',
              'Realitäts-Check: Durch Steuern und Importe (Sickerverluste) liegt der reale Multiplikator in Europa meist eher bei `0,8 bis 1,8`.',
            ],
            answer: 'Modell-Multiplikator `k = 4`, theoretischer Impuls `40 Mrd. €`.',
            whatIf: {
              question: 'Was passiert mit dem Multiplikator, wenn Haushalte aus Angst mehr sparen (`c` sinkt von `0,75` auf `0,50`)?',
              answer: 'Dann fällt der Multiplikator auf `1 / (1 − 0,50) = 2` — der Konjunkturimpuls halbiert sich!',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Keynesianischer Multiplikator: ΔY = ΔG · 1 / (1 − c)',
              expr: 'g / (1 - c)',
              vars: [
                { name: 'g', label: 'Staatsimpuls ΔG', min: 1, max: 100, step: 1, value: 20, unit: 'Mrd €' },
                { name: 'c', label: 'Konsumquote c', min: 0.1, max: 0.85, step: 0.05, value: 0.6, unit: '' },
              ],
              result: { label: 'Gesamtnachfrage-Impuls ΔY', unit: 'Mrd €' },
              plot: 'c',
              ask: 'Beobachte die Kurve: Je höher die Konsumquote c (je weniger gespart wird), desto steiler wächst der Multiplikator!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede wirtschaftspolitische Maßnahme der richtigen Kategorie zu.',
              groups: ['Expansive Geldpolitik', 'Restriktive Geldpolitik', 'Expansive Fiskalpolitik'],
              items: [
                { text: 'Die EZB senkt den Leitzins um 0,75 Prozentpunkte', group: 0 },
                { text: 'Die SNB erhöht den Leitzins, um steigende Inflation einzudämmen', group: 1 },
                { text: 'Das Parlament beschließt ein 30-Mrd.-€-Programm für Brücken und Stromnetze', group: 2 },
                { text: 'Die Zentralbank zieht über den Verkauf von Anleihen Liquidität aus dem Markt', group: 1 },
                { text: 'Die Regierung senkt in der Rezession befristet die Einkommen- und Mehrwertsteuer', group: 2 },
                { text: 'Die Zentralbank vergibt langfristige Niedrigzinskredite an Geschäftsbanken', group: 0 },
              ],
              hints: ['Zentralbank + Zinsen/Geldmenge = Geldpolitik; Regierung + Steuern/Ausgaben = Fiskalpolitik.'],
            },
            {
              type: 'calc',
              problem: 'Die marginale Konsumquote einer geschlossenen Volkswirtschaft liegt bei `c = 0,6`. Berechne den einfachen Keynesianischen Multiplikator `k = 1 / (1 − c)`.',
              answer: { type: 'number', value: '2.5', tolerance: 0.05 },
              hints: ['Rechne `1 / (1 − 0,6) = 1 / 0,4`.'],
              steps: ['`1 − 0,6 = 0,4`', '`k = 1 / 0,4 = 2,5`'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Geld- und Fiskalpolitik sind zutreffend?',
              options: [
                'Leitzinsänderungen wirken typischerweise erst mit 6–18 Monaten Zeitverzögerung voll auf die Inflation',
                'Automatische Stabilisatoren dämpfen Rezessionen, ohne dass erst ein neues Gesetz verabschiedet werden muss',
                'Ungezielte staatliche Konsum-Schecks während hoher Inflation können der Zinsbremse der Zentralbank entgegenwirken',
                'Die Europäische Zentralbank (EZB) legt jährlich die Einkommensteuersätze in Deutschland und Österreich fest',
              ],
              correct: [0, 1, 2],
              hints: ['Steuersätze gehören zur Fiskalpolitik der nationalen Parlamente, niemals zur Zentralbank!'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den makroökonomischen Fehler in dieser Krisenempfehlung.',
              steps: [
                'Die Volkswirtschaft stürzt nach einem Nachfrageeinbruch in eine tiefe Rezession mit stark steigender Arbeitslosigkeit.',
                'Die Inflation liegt nahe 0,5 %, die Fabriken sind kaum ausgelastet.',
                'Ein Berater fordert: „Der Staat muss jetzt sofort die Steuern drastisch erhöhen und alle Infrastruktur-Investitionen stoppen, um die Konjunktur anzukurbeln!“',
              ],
              errorIndex: 2,
              fixes: [
                'Das wäre **prozyklische** Sparpolitik, die die Nachfrage noch weiter abwürgt — in einer tiefen Nachfragerezession wirkt **antizyklische** (expansive) Fiskalpolitik stabilisierend.',
                'Steuererhöhungen erhöhen automatisch die private Konsumquote.',
                'In einer Rezession sollte zusätzlich der Leitzins auf 10 % angehoben werden.',
              ],
              correctFix: 0,
              hints: ['Unterscheide antizyklische (stabilisierende) von prozyklischer (krisenverschärfender) Politik!'],
            },
            {
              type: 'scenario',
              prompt: 'Krisen-Cockpit: Steuere Geld- und Fiskalpolitik durch Energieschock, Rezessionsgefahr und Boom — achte auf alle 4 Makro-Indikatoren!',
              start: 'm1',
              meters: [
                { id: 'inflation', label: 'Inflation', init: 6.5, min: 0, max: 12, unit: '%' },
                { id: 'wachstum', label: 'Reales BIP', init: 0.5, min: -4, max: 5, unit: '%' },
                { id: 'jobs', label: 'Arbeitsmarkt', init: 65, min: 0, max: 100, unit: 'Pkt' },
                { id: 'schulden', label: 'Haushalts-Stabilität', init: 60, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 'm1',
                  text: 'Phase 1 (Inflationsschock): Die Inflation springt auf 6,5 %, weil Energie knapp ist und die Nachfrage noch überhitzt läuft. Wie steuern Zentralbank und Staat abgestimmt?',
                  choices: [
                    {
                      text: 'Zentralbank hebt Leitzins entschlossen an; Staat entlastet nur bedürftige Haushalte gezielt (keine Gießkanne)',
                      next: 'm2',
                      score: 2,
                      feedback: 'Perfektes Policy-Mix! Die Zinswende verankert Inflationserwartungen, und gezielte Hilfe heizt die Preise nicht weiter an.',
                      effects: { inflation: -2.5, wachstum: -0.5, jobs: -5, schulden: -5 },
                    },
                    {
                      text: 'Leitzins auf 0 % belassen und gleichzeitig allen Bürgern pauschal 2.000 € Konsumgutscheine auszahlen',
                      next: 'm2',
                      score: 0,
                      feedback: 'Öl ins Feuer! Billiges Geld plus Gießkannen-Nachfrage treiben die Inflation Richtung 9 % und belasten den Staatshaushalt schwer.',
                      effects: { inflation: 2.5, wachstum: 0.5, schulden: -25 },
                    },
                  ],
                },
                {
                  id: 'm2',
                  text: 'Phase 2 (Abkühlung): 15 Monate später ist die Inflation deutlich gesunken, aber die höheren Zinsen bremsen Bau und Industrie — eine Rezession droht.',
                  choices: [
                    {
                      text: 'Zentralbank leitet behutsame Zinssenkungen ein; Staat lässt automatische Stabilisatoren wirken und zieht sinnvolle Netzinvestitionen vor',
                      next: 'm3',
                      score: 2,
                      feedback: 'Saubere weiche Landung (Soft Landing)! Du stabilisierst Jobs und Produktivität, ohne die Inflation neu anzuheizen.',
                      effects: { inflation: -1.5, wachstum: 1.5, jobs: 15, schulden: -5 },
                    },
                    {
                      text: 'Leitzins noch weiter erhöhen und mitten in der Krise alle Investitionen einfrieren (prozyklisch)',
                      next: 'm3',
                      score: 0,
                      feedback: 'Overkill! Die Wirtschaft rutscht tief ins Minus, Arbeitslosigkeit steigt und Steuereinnahmen brechen erst recht ein.',
                      effects: { inflation: -2.0, wachstum: -2.5, jobs: -25, schulden: -10 },
                    },
                  ],
                },
                {
                  id: 'm3',
                  text: 'Phase 3 (Aufschwung & Boom): Die Wirtschaft brummt wieder bei +2,8 % Wachstum, Vollbeschäftigung ist fast erreicht und die Steuereinnahmen sprudeln.',
                  choices: [
                    {
                      text: 'Antizyklisch handeln: Schulden abbauen, Rücklagen bilden und in Bildung/Produktivität statt Konsumgeschenke investieren',
                      score: 2,
                      feedback: 'Meisterhaft! Wer im Boom Puffer aufbaut, hat in der nächsten Krise wieder volle fiskalische Handlungsfähigkeit.',
                      effects: { inflation: -0.3, wachstum: 0.4, jobs: 10, schulden: 25 },
                    },
                    {
                      text: 'Auf dem Gipfel des Booms ein riesiges schuldenfinanziertes Konsumpaket schnüren',
                      score: 0,
                      feedback: 'Prozyklische Überhitzung! Bei vollen Auftragsbüchern erzeugt zusätzliches Geld kaum mehr Produktion, sondern nur neue Inflation.',
                      effects: { inflation: 2.0, schulden: -20 },
                    },
                  ],
                },
              ],
              hints: ['Denke antizyklisch: Bei Inflation bremsen, in der Rezession gezielt stützen, im Boom Rücklagen aufbauen!'],
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 12: Welthandel, Ricardo, Zölle & Wechselkurse
         ---------------------------------------------------------------------- */
      {
        id: 'seco-l12',
        title: 'Welthandel, Komparative Kostenvorteile (Ricardo), Zölle & Wechselkurse',
        goal: 'Komparative Kostenvorteile nach Ricardo berechnen, Wohlfahrtseffekte von Zöllen bewerten und Wechselkursänderungen für Exporte & Importe deuten.',
        set: makeSet('seco-l12-set', now, {
          kind: 'general',
          topic: 'Welthandel, Ricardo, Zölle & Wechselkurse',
          intro: 'Warum handelt die Schweiz mit Maschinen gegen Südfrüchte — und warum lohnt sich Handel selbst dann, wenn ein Land in *jeder* einzelnen Branche produktiver ist als sein Partner?',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'VWL-Finale: Handelskonflikt, Zölle & Wechselkurs-Schock',
            role: 'Chefökonom/in im Handelsministerium',
            setting: 'Ein großer Handelspartner droht mit Strafzöllen von 25 %, gleichzeitig wertet die eigene Währung kräftig auf.',
            goal: 'Rechne komparative Kostenvorteile aus, entlarve Zoll-Mythen und steuere dein Land klug durch das große Finale!',
          },
          glossary: [
            { term: 'Komparativer Kostenvorteil', def: 'Fähigkeit eines Landes, ein Gut zu geringeren *Opportunitätskosten* herzustellen als ein anderes (David Ricardo).' },
            { term: 'Importzoll', def: 'Steuer auf ausländische Waren — hebt Inlandspreise, schützt lokale Anbieter, erzeugt aber Wohlfahrtsverlust (DWL).' },
            { term: 'Aufwertung', def: 'Die eigene Währung kauft mehr ausländische Währung → Importe billiger, Exporte im Ausland teurer.' },
            { term: 'Abwertung', def: 'Die eigene Währung verliert an Wert → Exporte international wettbewerbsfähiger, aber Importe teurer.' },
          ],
          hook: {
            title: 'Erst einschätzen: Sollte die beste Chirurgin ihre Praxis selbst putzen?',
            text: 'Eine Spitzen-Chirurgin operiert brillant (300 €/h) — und könnte die Praxis tatsächlich auch doppelt so schnell putzen wie ein Reinigungsprofi (25 €/h).',
            check: {
              type: 'choice',
              q: 'Sollte sie trotz ihres absoluten Vorteils beim Putzen selbst zum Wischmopp greifen?',
              options: [
                'Nein! Ihre Opportunitätskosten beim Putzen (300 €/h) sind riesig — Spezialisierung macht beide wohlhabender',
                'Ja, weil sie absolut schneller putzt als jeder andere',
                'Nur wenn sie dafür auf Operationen verzichtet',
              ],
              correct: 0,
              why: 'Exakt das ist David Ricardos geniale Idee des komparativen Kostenvorteils — übertragen auf ganze Länder!',
            },
          },
          bites: [
            {
              title: 'David Ricardo: Absoluter vs. komparativer Kostenvorteil',
              text: 'Ein Land hat einen **absoluten Vorteil**, wenn es ein Gut mit weniger Aufwand produziert. Für Handelsgewinne zählt aber allein der **komparative Kostenvorteil**: Welches Land hat die **niedrigeren Opportunitätskosten**? Selbst wenn Nordland sowohl Software als auch Wein effizienter herstellt als Südland, lohnt sich Spezialisierung: Nordland produziert Software (niedrigere Opportunitätskosten), Südland Wein — und durch Tausch verfügen am Ende **beide Länder über mehr Güter** als in Autarkie!',
              figure: 0,
              takeaway: 'Handel ist kein Nullsummenspiel: Spezialisierung nach geringeren Opportunitätskosten vergrößert den Gesamtkuchen für alle.',
              check: {
                type: 'tf',
                statement: 'Selbst wenn Land A bei allen Gütern absolut produktiver ist als Land B, können beide Länder durch Spezialisierung gemäß komparativer Kostenvorteile profitieren.',
                answer: true,
                why: 'Genau das bewies David Ricardo 1817 — solange sich die Opportunitätskosten-Verhältnisse unterscheiden, gewinnen beide!',
              },
            },
            {
              title: 'Zölle & Protektionismus: Wer gewinnt, wer zahlt drauf?',
              text: 'Ein **Importzoll** wirkt wie eine Mengensteuer auf ausländische Produkte: Der Inlandspreis steigt über den Weltmarktpreis. Kurzfristig profitieren geschützte Inlandsproduzenten und der Staat (Zolleinnahmen) — doch **inländische Verbraucher und weiterverarbeitende Betriebe verlieren deutlich mehr**, es entsteht ein doppelter **Wohlfahrtsverlust (DWL)**, und fast immer folgen **Vergeltungszölle** gegen eigene Exporte! Sinnvoll sind enge Ausnahmen allenfalls bei kritischer Sicherheit (z. B. Schlüssel-Halbleiter, Energie-Resilienz) oder zum Ausgleich von CO₂-Dumping (CBAM).',
              figure: 1,
              labIndex: 0,
              takeaway: 'Zölle verteuern Waren für Verbraucher und Vorprodukte für Firmen — und provozieren Vergeltungszölle.',
              check: {
                type: 'choice',
                q: 'Wer trägt die Hauptkosten eines hohen Importzolls auf ausländischen Stahl?',
                options: [
                  'Die inländischen Käufer und stahlverarbeitenden Unternehmen (höhere Preise & Wohlfahrtsverlust)',
                  'Ausschließlich ausländische Regierungen ohne jeden Preis-Effekt im Inland',
                  'Niemand, da Zölle Preise immer senken',
                ],
                correct: 0,
                why: 'Ein Zoll hebt den Inlandspreis: Verbraucher und nachgelagerte Branchen (Auto-, Maschinenbau) zahlen deutlich mehr.',
              },
            },
            {
              title: 'Wechselkurse: Aufwertung vs. Abwertung einfach durchblicken',
              text: 'Ein **Wechselkurs** ist der Preis einer Währung in einer anderen (z. B. `1 € = 1,10 USD` oder `1 CHF = 1,05 €`). Steigt der Wert der eigenen Währung (**Aufwertung**, z. B. `1 €` kauft plötzlich `1,25 USD`), werden **Importe** (Energie, Elektronik, Auslandsurlaub) **günstiger** — das bremst die Inflation! Gleichzeitig werden eigene **Exporte** für ausländische Kunden **teurer**. Bei einer **Abwertung** gilt das genaue Gegenteil: Exporte boomen, aber Importe und Inflation steigen.',
              analogy: 'Wie ein Umrechnungskurs für deine Ferienkasse: Starker Euro/Franken = günstiger Urlaub im Ausland, aber teurere Ferien für ausländische Touristen bei dir.',
              takeaway: 'Aufwertung → Importe billiger (weniger Inflation), Exporte teurer · Abwertung → Exporte billiger, Importe teurer.',
              check: {
                type: 'choice',
                q: 'Der Schweizer Franken wertet gegenüber dem Euro deutlich auf. Was spürt ein Schweizer Export-Uhrenhersteller im Euroraum?',
                options: [
                  'Seine Uhren werden in Euro gerechnet teurer, was den Absatz im Euroraum erschwert',
                  'Seine Uhren werden im Euroraum automatisch billiger',
                  'Importierte Bauteile aus Deutschland werden für ihn doppelt so teuer',
                ],
                correct: 0,
                why: 'Aufwertung der Heimatwährung verteuert Exporte in Fremdwährung, verbilligt aber importierte Vorleistungen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Ricardos 2-Länder-Beispiel: Nordland ist überall absolut besser, aber Südland hat den komparativen Vorteil bei Wein (1 < 2).',
              diagram: {
                type: 'table',
                title: 'Komparative Kostenvorteile (Output pro Tag)',
                headers: ['Land', 'Software', 'Wein', 'Opp.-Kosten 1 Wein', 'Spezialisierung'],
                rows: [
                  ['Nordland', '10 Einh.', '5 Einh.', '2,0 Software', 'Software (0,5 Wein/SW)'],
                  ['Südland', '4 Einh.', '4 Einh.', '1,0 Software', 'Wein (1,0 SW/Wein)'],
                ],
              },
            },
            {
              caption: 'Freihandel und Schutzzölle im ökonomischen Abwägungsvergleich.',
              diagram: {
                type: 'compare',
                title: 'Freihandel vs. Schutzzoll',
                columns: [
                  { title: 'Freihandel', items: ['Spezialisierung & tiefere Preise', 'Größere Vielfalt & Effizienz', 'Risiko: Lieferketten-Abhängigkeit'] },
                  { title: 'Schutzzoll (Protektionismus)', items: ['Schützt kurzfristig lokale Branche', 'Verbraucher & Firmen zahlen drauf', 'DWL & Gefahr von Handelskrieg'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Nordland erzeugt pro Tag `10` Software oder `5` Wein; Südland `4` Software oder `4` Wein. Zeige die komparativen Vorteile und ein für beide vorteilhaftes Tauschverhältnis.',
            steps: [
              'Opportunitätskosten für `1 Wein`: Nordland verzichtet auf `10 / 5 = 2 Software`; Südland verzichtet auf `4 / 4 = 1 Software` → **Südland** hat den komparativen Vorteil bei **Wein**.',
              'Opportunitätskosten für `1 Software`: Nordland verzichtet auf `5 / 10 = 0,5 Wein`; Südland auf `4 / 4 = 1 Wein` → **Nordland** hat den komparativen Vorteil bei **Software**.',
              'Jeder Tauschpreis zwischen `1` und `2` Software je Wein (z. B. `1 Wein = 1,5 Software`) macht **beide** besser: Nordland zahlt nur `1,5` statt `2` Software pro Wein, Südland erhält `1,5` statt `1` Software!',
            ],
            answer: 'Nordland exportiert Software, Südland exportiert Wein; bei `1 Wein = 1,5 Software` gewinnen beide Länder.',
            whatIf: {
              question: 'Was gilt, wenn sich der Euro von `1,00 $/€` auf `1,15 $/€` aufwertet?',
              answer: 'Ein US-Laptop für `1.000 $` kostet in Europa statt `1.000 €` nur noch `1.000 / 1,15 ≈ 870 €` (Import billiger), während ein `50.000 €`-Auto in den USA von `50.000 $` auf `57.500 $` steigt (Export teurer).',
            },
          },
          labs: [
            {
              type: 'market',
              preset: 'tax',
              mode: 'supply_demand',
              ask: 'Ein Importzoll wirkt wie ein Steuerkeil auf ausländische Güter: Erhöhe im Markt-Labor den Keil t und beobachte Käuferpreis, Handelsmenge und Wohlfahrtsverlust (DWL)!',
            },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Land A kann an einem Tag `12 Maschinen` oder `6 Tonnen Käse` produzieren; Land B `4 Maschinen` oder `4 Tonnen Käse`. Wie hoch sind die Opportunitätskosten für `1 Tonne Käse` in Land A (gemessen in Maschinen)?',
              answer: { type: 'number', value: '2', tolerance: 0.05 },
              hints: ['Teile die mögliche Maschinenmenge (`12`) durch die mögliche Käsemenge (`6`).'],
              steps: ['`12 Maschinen / 6 t Käse = 2 Maschinen pro Tonne Käse` (in Land B nur `1` Maschine → Land B hat den komparativen Vorteil bei Käse!)'],
            },
            {
              type: 'calc',
              problem: 'Ein europäischer Maschinenbauer verkauft eine Anlage für fest `100.000 €` in die USA. Der Wechselkurs steigt durch eine Euro-Aufwertung von `1,00 $/€` auf `1,20 $/€`. Wie viel US-Dollar muss der US-Kunde nun bezahlen?',
              answer: { type: 'number', value: '120000', tolerance: 50 },
              hints: ['Multipliziere `100.000 €` mit dem neuen Kurs `1,20 $/€`.'],
              steps: ['`100.000 € · 1,20 $/€ = 120.000 $` (+20 % teurer in USD!)'],
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den Fehler in dieser Kritik am internationalen Handel.',
              steps: [
                'Land A besitzt modernere Fabriken und kann sowohl Computerchips als auch Kleidung in weniger Arbeitsstunden herstellen als Land B.',
                'In Land A sind die Opportunitätskosten für Kleidung allerdings deutlich höher als in Land B, weil die Ingenieure stattdessen extrem wertvolle Chips bauen könnten.',
                'Fazit des Kritikers: „Da Land A in beiden Branchen absolut besser ist, kann Handel zwischen Land A und Land B keinen Wohlstandsgewinn bringen.“',
              ],
              errorIndex: 2,
              fixes: [
                'Nicht der absolute, sondern der **komparative Kostenvorteil** (niedrigere Opportunitätskosten) entscheidet — wenn Land A Chips und Land B Kleidung exportiert, profitieren **beide**!',
                'Handel lohnt sich nur, wenn beide Länder exakt dieselben Opportunitätskosten haben.',
                'Land A sollte alle Fabriken schließen und gar nichts mehr produzieren.',
              ],
              correctFix: 0,
              hints: ['Erinnere dich an das Chirurgin-Beispiel und David Ricardo!'],
            },
            {
              type: 'multi',
              prompt: 'Welche Folgen hat eine deutliche **Aufwertung** der eigenen Währung (z. B. starker Franken oder starker Euro)?',
              options: [
                'Importierte Rohstoffe und Elektronik werden in Heimatwährung günstiger',
                'Der Inflationsdruck durch Importpreise lässt tendenziell nach',
                'Urlaubsreisen im Ausland werden für heimische Touristen günstiger',
                'Eigene Exportprodukte werden für ausländische Kunden billiger',
              ],
              correct: [0, 1, 2],
              hints: ['Eine stärkere eigene Währung macht Exporte für das Ausland *teurer*, nicht billiger!'],
            },
            {
              type: 'scenario',
              prompt: 'VWL-Finale: Als Handelsminister/in steuerst du eine exportstarke Volkswirtschaft durch Zollkonflikt, Lieferketten-Risiko und Währungsaufwertung!',
              start: 't1',
              meters: [
                { id: 'wohlstand', label: 'Volkswohlstand', init: 60, min: 0, max: 100, unit: 'Pkt' },
                { id: 'preise', label: 'Preisstabilität', init: 65, min: 0, max: 100, unit: 'Pkt' },
                { id: 'export', label: 'Export- & Resilienz', init: 60, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 't1',
                  text: 'Ein großes Nachbarland belegt deine Solarmodule mit Strafzöllen. Eine Lobby fordert im Gegenzug pauschale 40-%-Zölle auf *alle* Importe aus aller Welt.',
                  choices: [
                    {
                      text: 'Keine pauschalen Weltzölle — stattdessen gezielte Verhandlungen über Handelsabkommen und neue Exportmärkte erschließen',
                      next: 't2',
                      score: 2,
                      feedback: 'Volkswirtschaftlich stark! Pauschale Zölle würden vor allem deine eigenen Verbraucher und Zulieferer treffen und DWL erzeugen.',
                      effects: { wohlstand: 15, preise: 10, export: 15 },
                    },
                    {
                      text: 'Sofort 40 % Zoll auf sämtliche weltweiten Importe (inkl. Rohstoffe und Vorprodukte) verhängen',
                      next: 't2',
                      score: 0,
                      feedback: 'Eigentor! Die Preise im Inland schießen hoch, deine eigene Industrie verliert wegen teurer Vorprodukte an Wettbewerbsfähigkeit und Vergeltungszölle folgen.',
                      effects: { wohlstand: -25, preise: -25, export: -20 },
                    },
                  ],
                },
                {
                  id: 't2',
                  text: 'Bei einem sicherheitskritischen Rohstoff (seltene Erden) hängt deine gesamte Industrie zu 95 % von einem einzigen Lieferland ab.',
                  choices: [
                    {
                      text: 'Lieferketten breit diversifizieren (De-Risking), Recycling fördern und strategische Reserven aufbauen',
                      next: 't3',
                      score: 2,
                      feedback: 'Kluger Mittelweg! Du bewahrst die Effizienzgewinne des Handels (Ricardo), senkst aber gezielt Klumpenrisiken.',
                      effects: { wohlstand: 10, export: 20 },
                    },
                    {
                      text: 'Alle Grenzen komplett schließen und 100 % Autarkie bei sämtlichen Alltagsprodukten erzwingen',
                      next: 't3',
                      score: 0,
                      feedback: 'Autarkie vernichtet riesige Spezialisierungsgewinne — Lebensstandard und Produktivität brechen massiv ein.',
                      effects: { wohlstand: -25, preise: -15, export: -15 },
                    },
                  ],
                },
                {
                  id: 't3',
                  text: 'Deine stabile Wirtschaft zieht Kapital an — die eigene Währung wertet um 15 % auf. Importe werden günstiger, doch Exporteure klagen über Preisdruck.',
                  choices: [
                    {
                      text: 'Günstigere Importe für Innovation & Effizienz nutzen, in Qualität/Produktivität investieren statt künstlichen Abwertungswettlauf starten',
                      score: 2,
                      feedback: 'Weltklasse-Abschluss! Genau so behaupten sich Starkwährungsländer wie die Schweiz erfolgreich auf dem Weltmarkt: über Produktivität und Spitzenqualität!',
                      effects: { wohlstand: 15, preise: 15, export: 15 },
                    },
                    {
                      text: 'Massiv Geld drucken, um die eigene Währung künstlich abzuwerten — egal ob die Inflation auf 10 % explodiert',
                      score: 0,
                      feedback: 'Gefährlicher Irrweg! Künstliche Abwertung importiert hohe Inflation und untergräbt das Vertrauen in deine Währung.',
                      effects: { wohlstand: -15, preise: -30, export: -5 },
                    },
                  ],
                },
              ],
              hints: ['Nutze komparative Vorteile, vermeide breite Zoll-Eskalation und stärke Produktivität statt Inflation!'],
            },
          ],
          bossIndex: 4,
        }),
      },
    ],
    test: makeSet('seco-st4-test', now, {
      kind: 'general',
      topic: 'Stufentest 4: Geld, Inflation, Zentralbanken & Welthandel',
      intro: 'Abschluss-Prüfung zu Warenkorb-Inflation, Realzins, EZB/SNB-Geldpolitik, Fiskalpolitik, Ricardo und Wechselkursen.',
      tasks: [
        {
          type: 'calc',
          problem: 'Ein Warenkorb kostet im Basisjahr `500 €` und im Folgejahr `525 €`. Wie hoch ist die Inflationsrate in Prozent?',
          answer: { type: 'number', value: '5', tolerance: 0.05 },
          hints: ['Rechne `(525 − 500) / 500 · 100`.'],
          steps: ['`25 / 500 · 100 = 5 %`'],
        },
        {
          type: 'calc',
          problem: 'Bei einer marginalen Konsumquote von `c = 0,8` investiert der Staat `10 Mrd. €`. Wie hoch ist der einfache Keynesianische Multiplikator `k = 1 / (1 − c)`?',
          answer: { type: 'number', value: '5', tolerance: 0.05 },
          hints: ['Rechne `1 / (1 − 0,8) = 1 / 0,2`.'],
          steps: ['`k = 1 / 0,2 = 5`'],
        },
        {
          type: 'calc',
          problem: 'Ein Produkt kostet in Europa `200 €`. Durch eine Euro-Abwertung fällt der Kurs von `1,20 $/€` auf `1,05 $/€`. Wie viel US-Dollar kostet das Produkt jetzt in den USA?',
          answer: { type: 'number', value: '210', tolerance: 0.5 },
          hints: ['Multipliziere `200 €` mit dem neuen Kurs `1,05 $/€`.'],
          steps: ['`200 € · 1,05 $/€ = 210 $` (vorher `240 $` → Export wurde billiger!)'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Aussage dem richtigen makroökonomischen Themenfeld zu.',
          groups: ['Inflation & Realzins', 'Geld- & Fiskalpolitik', 'Welthandel & Wechselkurs'],
          items: [
            { text: 'Bei 2 % Zins und 6 % Inflation beträgt der Realzins etwa −4 %', group: 0 },
            { text: 'EZB/SNB dämpft überhitzte Nachfrage durch höhere Leitzinsen', group: 1 },
            { text: 'Spezialisierung nach geringeren Opportunitätskosten (Ricardo)', group: 2 },
            { text: 'Aufwertung der eigenen Währung verbilligt Importe und bremst Inflation', group: 2 },
            { text: 'Automatische Stabilisatoren stützen Einkommen in der Rezession', group: 1 },
          ],
          hints: ['Trenne sauber zwischen Preisniveau/Kaufkraft, Zentralbank/Staat und Außenwirtschaft.'],
        },
        {
          type: 'order',
          prompt: 'Bringe die Schritte des geldpolitischen Transmissionsmechanismus bei einer Leitzinserhöhung in die kausale Reihenfolge.',
          items: [
            'Zentralbank (EZB/SNB) hebt den Leitzins an',
            'Geschäftsbanken erhöhen Zinsen für Unternehmens- und Baukredite',
            'Unternehmen verschieben Investitionen und Haushalte konsumieren vorsichtiger',
            'Gesamtwirtschaftliche Nachfrage kühlt sich ab',
            'Preisdruck und Inflationsrate gehen zeitverzögert zurück',
          ],
          hints: ['Starte bei der Zentralbank-Entscheidung und ende bei der sinkenden Inflationsrate.'],
        },
      ],
    }),
    project: {
      title: 'Abschluss-Projekt Stufe 4: Makroökonomisches Länder-Gutachten',
      brief: 'Erstelle eine fundierte 3-teilige Gesamtdiagnose für eine offene DACH-Volkswirtschaft (z. B. Deutschland, Österreich oder die Schweiz) mit konkreten Zahlen und Handlungsempfehlungen.',
      steps: [
        'Inflation & Kaufkraft: Berechne anhand eines eigenen Zins- und Inflationsbeispiels den Realzins und erkläre den Unterschied zwischen Disinflation und Deflation.',
        'Policy-Mix (Geld- & Fiskalpolitik): Skizziere für ein konkretes Szenario (z. B. Stagflation oder Nachfragerezession), wie Zentralbank (EZB/SNB) und Finanzministerium abgestimmt handeln sollten.',
        'Außenwirtschaft: Zeige an einem eigenen 2-Länder-Beispiel den komparativen Kostenvorteil nach Ricardo und bewerte die Folgen eines Importzolls sowie einer Währungsaufwertung.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Realzins korrekt berechnet und Disinflation vs. Deflation sauber abgegrenzt', points: 3 },
        { criterion: 'Geld- und Fiskalpolitik widerspruchsfrei (antizyklisch/abgestimmt) kombiniert', points: 4 },
        { criterion: 'Ricardo-Vorteil rechnerisch belegt und Zoll-/Wechselkurswirkung korrekt abgeleitet', points: 3 },
      ],
      solution: `**Makroökonomisches Länder-Gutachten (Offene DACH-Volkswirtschaft)**

1. **Inflation, Disinflation & Realzins:**
   - *Beispiel:* Nominalzins \`i = 2,5 %\`, Inflation \`π = 4,0 %\` → Realzins \`r ≈ −1,5 %\` (Kaufkraftverlust trotz positiver Zinsen).
   - *Abgrenzung:* Sinkt die Inflation im Folgejahr auf \`1,8 %\`, liegt **Disinflation** vor (Preise steigen noch leicht); erst unter \`0 %\` herrscht **Deflation** mit Risiko einer Kaufzurückhaltungs-Spirale.

2. **Abgestimmter Policy-Mix in einer Nachfragerezession (bei 1,5 % Inflation):**
   - *Geldpolitik (EZB/SNB):* Schrittweise Leitzinssenkung verbilligt Unternehmens- und Baukredite und belebt Investitionen nach 6–18 Monaten.
   - *Fiskalpolitik (Staat):* Automatische Stabilisatoren (Kurzarbeit/Arbeitslosengeld) voll wirken lassen und ohnehin geplante Zukunfts-Investitionen (Stromnetze, Schiene, Bildung) antizyklisch vorziehen — finanziert über Rücklagen aus Boomjahren.

3. **Außenwirtschaft (Ricardo, Zölle & Aufwertung):**
   - *Ricardo-Beispiel:* Land A baut \`8\` Turbinen oder \`4\` Tonnen Käse (1 Käse = 2 Turbinen); Land B \`3\` Turbinen oder \`3\` Tonnen Käse (1 Käse = 1 Turbine). Spezialisierung (A: Turbinen, B: Käse) bei Tauschkurs \`1 Käse = 1,5 Turbinen\` steigert den Wohlstand beider Länder.
   - *Zölle & Wechselkurs:* Pauschale Importzölle verteuern Vorprodukte und erzeugen DWL. Eine Währungsaufwertung verbilligt Importe (hilft gegen Inflation), zwingt Exporteure aber zu hoher Produktivität und Spezialisierung auf Qualitätsprodukte.`,
    },
  };

  return {
    id: 'starter-econ-micro',
    starterVersion: STARTER_VERSION,
    topic: 'Volkswirtschaft & Märkte verstehen (VWL)',
    title: 'Volkswirtschaft & Märkte verstehen (VWL)',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 3,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Wirtschaft, Buchhaltung & Alltagsrecht (DACH)', why: 'Doppelte Buchführung, Bilanz-Waage und DACH-Vertragsrecht praxisnah vertiefen' },
      { title: 'Börse & Finanzen verstehen', why: 'Makroökonomie direkt auf ETFs, Anleihen, Zinsen und Depotaufbau anwenden' },
    ],
    plan: {
      approach:
        'In 4 klaren Stufen (12 Lektionen) meisterst du die gesamte Volkswirtschaftslehre — von Knappheit, Opportunitätskosten, Angebot & Nachfrage und Preiselastizität über Steuern, DWL, Mietdeckel, Mindestlohn, Monopole und Spieltheorie bis zu Externalitäten, CO₂-Preis, BIP, Konjunktur, Arbeitsmarkt, Inflation, EZB/SNB-Geldpolitik, Fiskalpolitik, Ricardo-Welthandel und Wechselkursen.',
      duration: 'ca. 4–5 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
