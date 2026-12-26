import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeSet } from './common';

export function buildAccountingSkill(now: number): Skill {
  /* ==========================================================================
     STUFE 1: UNTERNEHMEN, RECHTSFORMEN & BILANZ-FUNDAMENT
     ========================================================================== */
  const s1: Stage = {
    id: 'sacc-st1',
    name: 'Stufe 1: Unternehmen, Rechtsformen & Bilanz-Fundament',
    goal: 'Wertschöpfung, Rechtsformen im DACH-Raum, die Bilanzwaage (Aktiva = Passiva) und alle vier Bilanzveränderungen sicher beherrschen.',
    sheet: `# Buchhaltung & BWL Stufe 1 – Spickzettel

- **Wertschöpfung:** \`Wertschöpfung = Umsatz − Vorleistungen\` (Rohstoffe, Fremdleistungen, Energie) — der echte Mehrwert, den das Unternehmen selbst schafft.
- **Rechtsformen im DACH-Raum:**
  - **Einzelunternehmen:** Schneller Start ohne Mindestkapital, aber **unbeschränkte Haftung** mit dem gesamten Privatvermögen.
  - **GmbH:** Haftung auf das Gesellschaftsvermögen begrenzt; Mindeststammkapital: **DE 25.000 €**, **AT 10.000 €** (GmbH/FlexCo), **CH 20.000 CHF**.
  - **AG:** Kapitalgesellschaft für große Finanzierung & Börsengang; Grundkapital: **DE 50.000 €**, **AT 70.000 €**, **CH 100.000 CHF**.
- **Bilanz-Grundgleichung:** \`Aktiva (Mittelverwendung) = Passiva (Mittelherkunft)\` → \`Anlagevermögen + Umlaufvermögen = Eigenkapital + Fremdkapital\`.
- **Eigenkapital & EK-Quote:** \`Eigenkapital = Aktiva − Fremdkapital\` · \`Eigenkapitalquote = (Eigenkapital / Bilanzsumme) · 100 %\`.
- **Die 4 Bilanzveränderungen (erfolgsneutral):**
  1. **Aktivtausch:** Ein Aktivposten steigt, ein anderer sinkt → Bilanzsumme **unverändert**.
  2. **Passivtausch:** Ein Passivposten steigt, ein anderer sinkt → Bilanzsumme **unverändert**.
  3. **Bilanzverlängerung (Aktiv-Passiv-Mehrung):** Beide Seiten steigen → Bilanzsumme **wächst**.
  4. **Bilanzverkürzung (Aktiv-Passiv-Minderung):** Beide Seiten sinken → Bilanzsumme **schrumpft**.`,
    lessons: [
      /* ----------------------------------------------------------------------
         LEKTION 1: Unternehmen, Wertschöpfung & Rechtsformen (DACH)
         ---------------------------------------------------------------------- */
      {
        id: 'sacc-l1',
        title: 'Wie ein Unternehmen funktioniert: Wertschöpfung, Geschäftsmodell & Rechtsformen',
        goal: 'Wertschöpfung berechnen, Geschäftsmodelle strukturieren und Einzelunternehmen, GmbH sowie AG im DACH-Raum sicher vergleichen.',
        set: makeSet('sacc-l1-set', now, {
          kind: 'general',
          topic: 'Unternehmen, Wertschöpfung & Rechtsformen',
          intro: 'Jedes Unternehmen verwandelt eingekaufte Vorleistungen in Produkte oder Services, die Kunden mehr wert sind. Welche Rechtsform schützt dabei dein Privatvermögen?',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Gründung der Bergstrom Bikes',
            role: 'Mitgründer/in & Kaufmännische Leitung',
            setting: 'Zwei Ingenieurinnen entwickeln leichte Stadt-E-Bikes und wollen im DACH-Raum starten — samt Lieferantenkrediten und eigener Montagehalle.',
            goal: 'Berechne die Wertschöpfung des Geschäftsmodells und wähle eine Rechtsform, die das private Haftungsrisiko sauber begrenzt.',
          },
          glossary: [
            { term: 'Wertschöpfung', def: 'Differenz zwischen erzieltem Umsatz und eingekauften Vorleistungen (Material, Energie, Fremddienste).' },
            { term: 'Stammkapital', def: 'Mindesteinlage der Gesellschafter bei Gründung einer GmbH (DE 25.000 €, AT 10.000 €, CH 20.000 CHF).' },
            { term: 'Haftungsbeschränkung', def: 'Bei Kapitalgesellschaften (GmbH, AG) haftet grundsätzlich nur das Firmenvermögen, nicht das Privatvermögen.' },
          ],
          hook: {
            title: 'Erst einschätzen: Privathaus im Feuer?',
            text: 'Ein selbstständiger Fahrrad-Händler kauft als **Einzelunternehmer** 100 E-Bikes auf Kredit. Ein unerwarteter Rückruf reißt ein tiefes Loch in die Kasse und er kann den Lieferanten nicht mehr bezahlen. Worauf dürfen Gläubiger zugreifen?',
            analogy: 'Beim Einzelunternehmen gibt es keine dicke Brandmauer zwischen Firmenkasse und privatem Geldbeutel.',
            check: {
              type: 'choice',
              q: 'Womit haftet ein Einzelunternehmer für Geschäftsschulden?',
              options: [
                'Nur mit dem Geld auf dem Geschäftskonto',
                'Unbeschränkt mit dem gesamten Geschäfts- und Privatvermögen',
                'Maximal bis 25.000 €',
              ],
              correct: 1,
              why: 'Einzelunternehmen haben keine eigene Rechtspersönlichkeit — im Ernstfall haftet auch das Privatvermögen.',
            },
          },
          bites: [
            {
              title: 'Wertschöpfung & Geschäftsmodell: Wovon eine Firma wirklich lebt',
              text: 'Ein Unternehmen kauft **Vorleistungen** ein (Rahmen, Akkus, Strom, Logistik) und veredelt sie durch Arbeit, Wissen und Organisation zu einem fertigen Angebot. Die **Wertschöpfung** ist genau der selbst erzeugte Mehrwert: `Wertschöpfung = Umsatz − Vorleistungen`. Aus ihr werden Löhne, Zinsen, Steuern und der Unternehmensgewinn bezahlt. Das **Geschäftsmodell** beschreibt dabei vier Kernfragen: *Wer sind die Kunden? Welches Problem lösen wir? Wie verdienen wir Geld (Verkauf, Abo, Lizenz)? Welche Ressourcen brauchen wir?*',
              analogy: 'Eine Bäckerei kauft Mehl und Strom (Vorleistungen) und erschafft durch Backkunst das Brot (Wertschöpfung).',
              takeaway: 'Nicht der bloße Umsatz zählt, sondern die Wertschöpfung (`Umsatz − Vorleistungen`).',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Ein E-Bike-Montagebetrieb erzielt `500.000 €` Umsatz und kauft Teile sowie Strom für `310.000 €` ein. Wie hoch ist die Wertschöpfung?',
                options: ['`190.000 €`', '`310.000 €`', '`810.000 €`'],
                correct: 0,
                why: '`Wertschöpfung = Umsatz − Vorleistungen = 500.000 € − 310.000 € = 190.000 €`.',
              },
            },
            {
              title: 'Rechtsformen im DACH-Raum: Einzelunternehmen, GmbH & AG',
              text: 'Die Wahl der **Rechtsform** regelt Haftung, Kapitalbedarf, Mitsprache und Buchführungspflicht. Beim **Einzelunternehmen** startest du unbürokratisch ohne Mindestkapital, haftest aber unbeschränkt privat. Die **GmbH** (Gesellschaft mit beschränkter Haftung) ist eine eigene juristische Person: Gläubiger können nur auf das Firmenvermögen zugreifen. Mindeststammkapital: **DE 25.000 €** (Alternative: UG ab 1 € mit Ansparpflicht), **AT 10.000 €** (GmbH/FlexCo), **CH 20.000 CHF**. Die **AG** (Aktiengesellschaft) erleichtert große Kapitalaufnahmen über Aktien (Grundkapital: **DE 50.000 €**, **AT 70.000 €**, **CH 100.000 CHF**).',
              figure: 1,
              takeaway: 'Einzelunternehmen = schnell, volle Privathaftung · GmbH/AG = Kapitalgesellschaften mit Haftungsbegrenzung.',
              check: {
                type: 'tf',
                statement: 'Eine GmbH ist eine eigene juristische Person, weshalb bei regulärer Geschäftsführung grundsätzlich nur das Gesellschaftsvermögen haftet.',
                answer: true,
                why: 'Genau das ist der Kern der Kapitalgesellschaft (Ausnahme: persönliche Bürgschaften oder grobe Pflichtverletzungen).',
              },
            },
            {
              title: 'Personen- vs. Kapitalgesellschaft & wann sich der Wechsel lohnt',
              text: 'Neben Einzelunternehmen gibt es **Personengesellschaften** wie GbR/OHG (DE), OG (AT) oder Kollektivgesellschaft (CH): mehrere Gründer arbeiten zusammen, haften aber ebenfalls persönlich. Sobald hohe Lieferantenkredite, Produkthaftung, Investoren oder mehrere Angestellte dazukommen, lohnt der Schritt in eine **Kapitalgesellschaft** (GmbH oder AG). Dafür gelten strengere Regeln: Eintragung ins Handelsregister, **doppelte Buchführung** und Veröffentlichung des Jahresabschlusses.',
              contrast: {
                myth: '„Die 25.000 € Stammkapital einer GmbH sind eine Gebühr ans Finanzamt und sofort weg.“',
                reality: 'Das Stammkapital bleibt auf dem Geschäftskonto der GmbH und darf sofort für Maschinen, Waren oder Löhne genutzt werden — es ist Start-Eigenkapital, keine Steuer!',
                why: 'Mit der Einzahlung wächst das Bankguthaben (Aktiva) genauso wie das Eigenkapital (Passiva).',
              },
              takeaway: 'Stammkapital ist kein verlorenes Geld, sondern das arbeitende Start-Eigenkapital der Gesellschaft.',
              check: {
                type: 'choice',
                q: 'Was passiert mit den `25.000 €` Stammkapital nach der Gründung einer deutschen GmbH?',
                options: [
                  'Sie verbleiben im Unternehmen und können für betriebliche Ausgaben wie Maschinen oder Waren genutzt werden',
                  'Sie werden dauerhaft vom Notar eingefroren und dürfen nie bewegt werden',
                  'Sie gehen als einmalige Gründungssteuer an das Finanzamt',
                ],
                correct: 0,
                why: 'Das Stammkapital ist das Startkapital der GmbH — es arbeitet im Unternehmen weiter.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wertschöpfungskette: Aus Vorleistungen entsteht durch eigene Leistung marktfähiger Kundennutzen.',
              diagram: {
                type: 'flow',
                title: 'Wertschöpfung im Unternehmen',
                steps: [
                  'Vorleistungen (Material, Strom)',
                  'Produktion & Service',
                  'Absatz (Umsatz)',
                  'Wertschöpfung (Löhne, Zins, Gewinn)',
                ],
                highlight: 'Wertschöpfung (Löhne, Zins, Gewinn)',
              },
            },
            {
              caption: 'Die drei wichtigsten Rechtsformen im DACH-Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Rechtsformen im DACH-Raum',
                columns: [
                  {
                    title: 'Einzelunternehmen',
                    items: ['Kein Mindestkapital', 'Volle Privathaftung', 'Einfache Gründung'],
                  },
                  {
                    title: 'GmbH',
                    items: ['DE 25k € / AT 10k € / CH 20k CHF', 'Haftung aufs Firmenvermögen', 'Doppelte Buchführung Pflicht'],
                  },
                  {
                    title: 'AG',
                    items: ['DE 50k € / AT 70k € / CH 100k CHF', 'Anteile leicht handelbar', 'Börsengang möglich'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Bergstrom Bikes verkauft im ersten Jahr 400 E-Bikes zu je `1.500 €` netto. Eingekaufte Komponenten, Montage-Fremdleistungen und Strom kosten zusammen `380.000 €`. Wie hoch sind Umsatz und Wertschöpfung?',
            steps: [
              'Umsatz: `400 · 1.500 € = 600.000 €`',
              'Vorleistungen abziehen: `600.000 € − 380.000 € = 220.000 €`',
              'Aus diesen `220.000 €` Wertschöpfung bezahlt das Unternehmen Löhne, Mieten, Zinsen, Steuern und behält den Rest als Gewinn.',
            ],
            answer: 'Umsatz `600.000 €`, Wertschöpfung `220.000 €`.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Wertschöpfungs- & Quotenrechner',
              expr: 'u - v',
              vars: [
                { name: 'u', label: 'Jahresumsatz', min: 100000, max: 2000000, step: 50000, value: 600000, unit: '€' },
                { name: 'v', label: 'Vorleistungen', min: 50000, max: 1500000, step: 50000, value: 380000, unit: '€' },
              ],
              result: { label: 'Wertschöpfung', unit: '€' },
              ask: 'Vergleiche eine reine Handelsfirma (hohe Vorleistungen) mit einem Software-Unternehmen (niedrige Vorleistungen) bei gleichem Umsatz!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Eigenschaft der passenden Rechtsform zu.',
              groups: ['Einzelunternehmen', 'GmbH', 'AG'],
              items: [
                { text: 'Unbeschränkte Haftung mit dem Privatvermögen ohne Mindestkapital', group: 0 },
                { text: 'Stammkapital 25.000 € (DE), 10.000 € (AT) bzw. 20.000 CHF (CH)', group: 1 },
                { text: 'Börsengang und einfacher Handel von Aktien möglich', group: 2 },
                { text: 'Häufigste Kapitalgesellschaft für den DACH-Mittelstand', group: 1 },
                { text: 'Grundkapital 50.000 € (DE), 70.000 € (AT) bzw. 100.000 CHF (CH)', group: 2 },
              ],
              hints: ['Mindestkapital & Börsenfähigkeit trennen GmbH und AG klar vom Einzelunternehmen.'],
            },
            {
              type: 'calc',
              problem: 'Ein Möbelhersteller erzielt `840.000 €` Umsatz und bezieht Holz, Beschläge, Energie und Spedition (Vorleistungen) für `520.000 €`. Berechne die **Wertschöpfung** in Euro.',
              answer: { type: 'number', value: '320000', tolerance: 1 },
              hints: ['`Wertschöpfung = Umsatz − Vorleistungen`'],
              steps: ['`840.000 € − 520.000 € = 320.000 €`'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen treffen auf eine **GmbH** im DACH-Raum zu?',
              options: [
                'Sie ist eine eigene juristische Person mit Haftungsbegrenzung auf das Gesellschaftsvermögen',
                'Das eingezahlte Stammkapital darf im Betrieb für Investitionen und laufende Kosten eingesetzt werden',
                'Sie ist von jeder Buchführungspflicht befreit',
                'Sie muss ins Handelsregister eingetragen werden',
              ],
              correct: [0, 1, 3],
              hints: ['Kapitalgesellschaften sind stets zur doppelten Buchführung verpflichtet.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den gravierenden Irrtum in diesem Gründer-Gespräch.',
              steps: [
                'Wir gründen unsere neue Montagefirma als GmbH mit 25.000 € Stammkapital.',
                'Die 25.000 € zahlen wir auf das neue Geschäftskonto ein.',
                'Schade nur, dass die 25.000 € damit ans Finanzamt verloren sind und wir zusätzlich neues Geld für Werkzeug besorgen müssen.',
              ],
              errorIndex: 2,
              fixes: [
                'Das Stammkapital gehört weiterhin der GmbH und steht sofort als betriebliches Kapital (z. B. für Werkzeug oder Waren) zur Verfügung.',
                'Bei einer GmbH muss gar kein Kapital eingezahlt werden.',
                'Stammkapital wird immer bar beim Bürgermeister hinterlegt.',
              ],
              correctFix: 0,
              hints: ['Wem gehört das Geld auf dem Geschäftskonto der GmbH?'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die beiden Grundprinzipien eines Unternehmens.',
              text: 'Die {{1}} ergibt sich als Umsatz minus Vorleistungen; wer sein Privatvermögen vor Geschäftsschulden schützen will, wählt statt eines Einzelunternehmens eine {{2}} wie GmbH oder AG.',
              gaps: [['Wertschöpfung'], ['Kapitalgesellschaft']],
              distractors: ['Bilanzsumme', 'Vorleistung'],
              hints: ['Eigener Mehrwert = Wertschöpfung; GmbH & AG sind Kapitalgesellschaften.'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 2: Die Bilanzwaage (Aktiva = Passiva)
         ---------------------------------------------------------------------- */
      {
        id: 'sacc-l2',
        title: 'Die Bilanzwaage: Aktiva (Vermögen) = Passiva (Eigen- & Fremdkapital)',
        goal: 'Aufbau der Bilanz lesen, Anlage- und Umlaufvermögen unterscheiden, Eigenkapital als Residualgröße berechnen und die Bilanzwaage im Labor testen.',
        set: makeSet('sacc-l2-set', now, {
          kind: 'general',
          topic: 'Bilanzwaage: Aktiva & Passiva',
          intro: 'Eine Bilanz ist kein Geheimdokument, sondern eine präzise Momentaufnahme am Stichtag: Links steht, was dem Unternehmen gehört — rechts, wer es bezahlt hat.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Eröffnungsbilanz der Bergstrom Bikes GmbH',
            role: 'Kaufmännische/r Leiter/in',
            setting: 'Die Bank verlangt vor der Kreditzusage eine saubere Aufstellung von Vermögen, Schulden und Eigenkapitalquote.',
            goal: 'Ordne alle Posten in die Bilanzwaage ein, berechne Eigenkapital und Eigenkapitalquote und prüfe das Gleichgewicht im Labor.',
          },
          glossary: [
            { term: 'Aktiva', def: 'Linke Seite der Bilanz: Mittelverwendung (gesamtes Vermögen = Anlage- + Umlaufvermögen).' },
            { term: 'Passiva', def: 'Rechte Seite der Bilanz: Mittelherkunft (Finanzierung = Eigenkapital + Fremdkapital).' },
            { term: 'Eigenkapitalquote', def: 'Anteil des Eigenkapitals an der Bilanzsumme: `(Eigenkapital / Bilanzsumme) · 100 %`.' },
          ],
          hook: {
            title: 'Warum eine Bilanz niemals schief hängen darf',
            text: 'Bergstrom Bikes besitzt Maschinen, Waren und Bankguthaben im Wert von insgesamt `200.000 €`. Bankdarlehen und Lieferantenrechnungen betragen zusammen `120.000 €`. Wie groß muss das Eigenkapital auf der Passivseite zwingend sein?',
            check: {
              type: 'choice',
              q: 'Wie hoch ist das Eigenkapital bei `200.000 €` Vermögen und `120.000 €` Schulden?',
              options: ['`80.000 €`', '`120.000 €`', '`320.000 €`'],
              correct: 0,
              why: '`Eigenkapital = Aktiva − Fremdkapital = 200.000 € − 120.000 € = 80.000 €`. Beide Seiten ergeben exakt `200.000 €`.',
            },
          },
          bites: [
            {
              title: 'Aktiva = Passiva: Zwei Perspektiven auf dasselbe Kapital',
              text: 'Die **Bilanz** ist eine Stichtags-Momentaufnahme (z. B. am 31.12.). Links stehen die **Aktiva** (**Mittelverwendung**): Worin steckt das Geld? Rechts stehen die **Passiva** (**Mittelherkunft**): Woher kam das Geld? Weil jeder Euro Vermögen irgendwoher finanziert sein muss, gilt ausnahmslos die **Bilanzwaage**: `Summe Aktiva = Summe Passiva (= Bilanzsumme)`.',
              analogy: 'Kaufst du ein Haus für 500.000 € mit 150.000 € Erspartem und 350.000 € Hypothek, stehen links 500.000 € Haus und rechts 150.000 € Eigenkapital + 350.000 € Kredit.',
              takeaway: 'Aktiva zeigen *wohin* das Geld geflossen ist, Passiva *woher* es stammt — beide Summen sind stets exakt gleich.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Die Summe aller Aktiva ist in einer korrekt aufgestellten Bilanz immer exakt gleich groß wie die Summe aller Passiva.',
                answer: true,
                why: 'Aktiva und Passiva betrachten dasselbe Kapital aus zwei Blickwinkeln (Verwendung vs. Herkunft).',
              },
            },
            {
              title: 'Aktivseite: Anlagevermögen vs. Umlaufvermögen',
              text: 'Auf der Aktivseite werden Posten nach ihrer **Liquidierbarkeit** (wie schnell sie zu Geld werden) geordnet. Oben steht das **Anlagevermögen** — Vermögenswerte, die dem Betrieb *dauerhaft* dienen (Grundstücke, Maschinen, Fuhrpark, Patente). Darunter steht das **Umlaufvermögen**, das sich im Tagesgeschäft laufend umschlägt: **Waren/Vorräte**, offene Kundenrechnungen (**Forderungen**) und ganz unten **Bank & Kasse** (liquide Mittel).',
              takeaway: 'Anlagevermögen bleibt langfristig im Betrieb; Umlaufvermögen fließt im Geschäftszyklus rasch durch.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welcher Posten gehört zum **Anlagevermögen**?',
                options: [
                  'Eine CNC-Fräsmaschine mit 8 Jahren Nutzungsdauer',
                  'Handelswaren, die nächste Woche verkauft werden',
                  'Offene Kundenrechnungen (Forderungen)',
                ],
                correct: 0,
                why: 'Die Maschine dient dem Betrieb dauerhaft → Anlagevermögen. Waren und Forderungen sind Umlaufvermögen.',
              },
            },
            {
              title: 'Passivseite: Eigenkapital, Fremdkapital & Eigenkapitalquote',
              text: 'Rechts auf der Passivseite wird nach **Fristigkeit** sortiert: Ganz oben steht das **Eigenkapital** (Mittel der Eigentümer plus einbehaltene Gewinne) — es haftet für Verluste und bleibt unbefristet im Unternehmen. Darunter steht das **Fremdkapital** (Schulden): langfristige **Darlehen**, **Rückstellungen** und kurzfristige **Lieferanten-Verbindlichkeiten**. Die **Eigenkapitalquote** `(Eigenkapital / Bilanzsumme) · 100 %` misst den finanziellen Risikopuffer (im Mittelstand gelten `> 30 %` oft als solide).',
              contrast: {
                myth: '„100.000 € Eigenkapital bedeutet, dass 100.000 € bar auf dem Bankkonto liegen.“',
                reality: 'Eigenkapital ist eine **Passivgröße** (Herkunft). Das Geld kann längst in Maschinen, Lager oder Forderungen stecken — echtes Cash siehst du nur links bei Bank & Kasse!',
                why: 'Mittelherkunft (Passiva) und Mittelverwendung (Aktiva) sind zwei verschiedene Seiten der Bilanz.',
              },
              takeaway: 'Eigenkapital ist der Verlustpuffer der Eigentümer — aber kein Bankkonto!',
              check: {
                type: 'choice',
                q: 'Ein Unternehmen hat `300.000 €` Bilanzsumme und `90.000 €` Eigenkapital. Wie hoch ist die Eigenkapitalquote?',
                options: ['`30 %`', '`70 %`', '`33,3 %`'],
                correct: 0,
                why: '`90.000 / 300.000 · 100 = 30 %`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Bilanzwaage: Aktiva (Mittelverwendung) und Passiva (Mittelherkunft) halten sich stets exakt im Gleichgewicht.',
              diagram: {
                type: 'balance',
                title: 'Bilanzwaage der Bergstrom Bikes GmbH',
                fulcrum: 'Aktiva = Passiva',
                left: {
                  label: 'AKTIVA (100.000 €)',
                  items: ['Maschinen 50.000 €', 'Waren 15.000 €', 'Forderungen 5.000 €', 'Bank & Kasse 30.000 €'],
                  weight: 50,
                },
                right: {
                  label: 'PASSIVA (100.000 €)',
                  items: ['Eigenkapital 60.000 €', 'Darlehen 30.000 €', 'Verbindlichkeiten 10.000 €'],
                  weight: 50,
                },
              },
            },
          ],
          example: {
            problem: 'Bergstrom Bikes weist `Maschinen 120.000 €`, `Waren 45.000 €`, `Bank 35.000 €`, `Darlehen 90.000 €` und `Verbindlichkeiten 30.000 €` aus. Berechne Bilanzsumme, Eigenkapital und Eigenkapitalquote.',
            steps: [
              'Aktiva (Bilanzsumme): `120.000 + 45.000 + 35.000 = 200.000 €`',
              'Fremdkapital: `90.000 + 30.000 = 120.000 €`',
              'Eigenkapital: `200.000 − 120.000 = 80.000 €`',
              'Eigenkapitalquote: `(80.000 / 200.000) · 100 = 40 %`',
            ],
            answer: 'Bilanzsumme `200.000 €`, Eigenkapital `80.000 €`, Eigenkapitalquote `40 %`.',
          },
          labs: [
            {
              type: 'ledger',
              preset: 'balance',
              mode: 'balance',
              ask: 'Erkunde die Eröffnungsbilanz im Bilanz-Labor: Vergleiche die Summe aus Anlage- & Umlaufvermögen mit Eigen- & Fremdkapital und prüfe, wie die Waage bei einer Buchung im Gleichgewicht bleibt.',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jeden Bilanzposten dem richtigen Bilanzbereich zu.',
              groups: ['Anlagevermögen (Aktiva)', 'Umlaufvermögen (Aktiva)', 'Eigenkapital (Passiva)', 'Fremdkapital (Passiva)'],
              items: [
                { text: 'Lieferwagen des Betriebs', group: 0 },
                { text: 'Guthaben auf dem Geschäftskonto (Bank)', group: 1 },
                { text: 'Stammkapital der Gesellschafter', group: 2 },
                { text: 'Offene Lieferantenrechnungen (Verbindlichkeiten)', group: 3 },
                { text: 'Rohstoffe und Handelswaren im Lager', group: 1 },
                { text: 'Langfristiger Bankkredit (Darlehen)', group: 3 },
              ],
              hints: ['Dauerhaft genutzt = Anlagevermögen; kurzfristig im Umsatzprozess = Umlaufvermögen; Eigentümer = EK; Schulden = FK.'],
            },
            {
              type: 'calc',
              problem: 'Die Summe aller Aktiva beträgt `320.000 €`. Auf der Passivseite stehen ein Bankdarlehen über `140.000 €` und Lieferanten-Verbindlichkeiten über `52.000 €`. Wie hoch ist das **Eigenkapital** in Euro?',
              answer: { type: 'number', value: '128000', tolerance: 1 },
              hints: ['Ziehe das gesamte Fremdkapital von den Aktiva ab.'],
              steps: ['`Fremdkapital = 140.000 + 52.000 = 192.000 €`', '`Eigenkapital = 320.000 − 192.000 = 128.000 €`'],
            },
            {
              type: 'calc',
              problem: 'Wie hoch ist im selben Unternehmen (`128.000 €` Eigenkapital, `320.000 €` Bilanzsumme) die **Eigenkapitalquote** in Prozent?',
              answer: { type: 'number', value: '40', tolerance: 0.1 },
              hints: ['Rechne `(128.000 / 320.000) * 100`.'],
              steps: ['`128.000 / 320.000 · 100 = 40 %`'],
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den typischen Bilanz-Irrtum in diesem Gründer-Meeting.',
              steps: [
                'Unsere Bilanz zeigt ein Eigenkapital von 150.000 € bei 300.000 € Bilanzsumme.',
                'Damit beträgt unsere solide Eigenkapitalquote 50 %.',
                'Folglich können wir morgen problemlos eine neue Maschine für 140.000 € direkt bar aus dem Eigenkapital überweisen.',
              ],
              errorIndex: 2,
              fixes: [
                'Ob 140.000 € sofort bezahlt werden können, zeigt nur der Aktivposten **Bank/Kasse** — Eigenkapital steht rechts als Mittelherkunft und kann längst in Anlagen oder Lager gebunden sein.',
                'Eigenkapital darf niemals für Maschinen verwendet werden.',
                'Bei 50 % Eigenkapitalquote darf man keine Kredite aufnehmen.',
              ],
              correctFix: 0,
              hints: ['Auf welcher Bilanzseite stehen tatsächlich verfügbare Zahlungsmittel?'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die beiden Grundbegriffe der Bilanz.',
              text: 'Die Aktivseite zeigt die {{1}} (Vermögen), während die Passivseite die {{2}} aus Eigen- und Fremdkapital abbildet.',
              gaps: [['Mittelverwendung'], ['Mittelherkunft']],
              distractors: ['Wertschöpfung', 'Abschreibung'],
              hints: ['Wohin fließt das Geld? = Verwendung; Woher kommt es? = Herkunft.'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 3: Die 4 Bilanzveränderungen
         ---------------------------------------------------------------------- */
      {
        id: 'sacc-l3',
        title: 'Die 4 Bilanzveränderungen: Aktivtausch, Passivtausch, Bilanzverlängerung & -verkürzung',
        goal: 'Jeden erfolgsneutralen Geschäftsfall exakt einer der vier Bilanzveränderungen zuordnen und seine Wirkung auf Bilanzsumme und Eigenkapitalquote berechnen.',
        set: makeSet('sacc-l3-set', now, {
          kind: 'general',
          topic: 'Die 4 Bilanzveränderungen',
          intro: 'Jeder Einkauf, jede Überweisung und jede Kredittilgung verändert mindestens zwei Bilanzposten — doch nur zwei der vier Fälle ändern die Bilanzsumme!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Bilanz-Simulation im laufenden Monat',
            role: 'Bilanzbuchhalter/in',
            setting: 'Bergstrom Bikes kauft Maschinen, ordert Waren auf Rechnung, schuldet einen Lieferantenkredit um und tilgt ein Darlehen.',
            goal: 'Bestimme für jeden Vorgang die Bilanzveränderung und prüfe, wie sich Bilanzsumme und Eigenkapitalquote verschieben.',
          },
          glossary: [
            { term: 'Aktivtausch', def: 'Ein Aktivposten steigt, ein anderer Aktivposten sinkt um denselben Betrag (Bilanzsumme unverändert).' },
            { term: 'Passivtausch', def: 'Ein Passivposten steigt, ein anderer Passivposten sinkt um denselben Betrag (Bilanzsumme unverändert).' },
            { term: 'Bilanzverlängerung', def: 'Aktiv-Passiv-Mehrung: Ein Aktiv- und ein Passivposten steigen gleichzeitig → Bilanzsumme steigt.' },
            { term: 'Bilanzverkürzung', def: 'Aktiv-Passiv-Minderung: Ein Aktiv- und ein Passivposten sinken gleichzeitig → Bilanzsumme sinkt.' },
          ],
          hook: {
            title: 'Macht ein Maschinenkauf die Firma „größer“?',
            text: 'Du kaufst eine neue Montagestation für `20.000 €` und bezahlst sofort per Banküberweisung. Wächst dadurch die Bilanzsumme deines Unternehmens?',
            check: {
              type: 'choice',
              q: 'Wie ändert sich die Bilanzsumme beim Kauf einer Maschine (`20.000 €`) gegen sofortige Banküberweisung?',
              options: [
                'Sie bleibt exakt gleich (Aktivtausch: Maschinen +, Bank −)',
                'Sie steigt um `20.000 €`',
                'Sie sinkt um `20.000 €`',
              ],
              correct: 0,
              why: 'Auf der Aktivseite steigt `Maschinen` um +20.000 € und `Bank` sinkt um −20.000 € → reiner Aktivtausch!',
            },
          },
          bites: [
            {
              title: 'Aktivtausch & Passivtausch: Die Bilanzsumme bewegt sich keinen Millimeter',
              text: 'Beim **Aktivtausch** findet die Veränderung ausschließlich *links* statt: etwa beim Kauf einer Maschine per Bank (`Maschinen +`, `Bank −`), bei einer Barabhebung (`Kasse +`, `Bank −`) oder wenn ein Kunde eine offene Rechnung bezahlt (`Bank +`, `Forderungen −`). Beim **Passivtausch** passiert alles *rechts*: etwa wenn eine fällige Lieferantenschuld durch ein Bankdarlehen abgelöst wird (`Darlehen +`, `Verbindlichkeiten −`). In beiden Fällen bleibt die **Bilanzsumme konstant**.',
              takeaway: 'Tausch auf *einer* Seite (Aktiv- oder Passivtausch) lässt die Bilanzsumme unverändert.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Ein Kunde überweist eine offene Rechnung über `4.000 €` auf dein Geschäftskonto. Welche Bilanzveränderung liegt vor?',
                options: ['Aktivtausch (`Bank +`, `Forderungen −`)', 'Bilanzverlängerung', 'Passivtausch'],
                correct: 0,
                why: 'Beide Konten stehen auf der Aktivseite: Bank steigt, Forderungen sinken → Aktivtausch.',
              },
            },
            {
              title: 'Bilanzverlängerung & Bilanzverkürzung: Wenn beide Seiten atmen',
              text: 'Sind **beide Bilanzseiten** beteiligt, ändert sich die Bilanzsumme. Bei einer **Bilanzverlängerung** (**Aktiv-Passiv-Mehrung**) steigen beide Seiten: z. B. Wareneinkauf auf Ziel (`Waren +`, `Verbindlichkeiten +`) oder Aufnahme eines Bankkredits (`Bank +`, `Darlehen +`). Bei einer **Bilanzverkürzung** (**Aktiv-Passiv-Minderung**) sinken beide Seiten: z. B. Bezahlung einer offenen Lieferantenrechnung per Bank (`Bank −`, `Verbindlichkeiten −`) oder Tilgung eines Darlehens (`Bank −`, `Darlehen −`).',
              labIndex: 0,
              takeaway: 'Beide Seiten steigen = Bilanzverlängerung · Beide Seiten sinken = Bilanzverkürzung.',
              check: {
                type: 'tf',
                statement: 'Wenn ein Unternehmen einen Bankkredit per Überweisung tilgt (`Bank −`, `Darlehen −`), sinkt die Bilanzsumme (Bilanzverkürzung).',
                answer: true,
                why: 'Richtig! Links sinkt die Bank, rechts sinkt das Darlehen → Aktiv-Passiv-Minderung.',
              },
            },
            {
              title: 'Der heimliche Effekt auf die Eigenkapitalquote',
              text: 'Spannende Praxis-Konsequenz: Nimmt ein Betrieb ein Darlehen auf (**Bilanzverlängerung** mit Fremdkapital), bleibt das Eigenkapital in Euro zwar gleich — doch die Bilanzsumme im Nenner wächst, sodass die **Eigenkapitalquote sinkt**! Umgekehrt lässt eine **Bilanzverkürzung** durch Kredittilgung die **Eigenkapitalquote steigen**, obwohl kein neuer Gewinn erzielt wurde.',
              analogy: 'Wie ein Apfelkuchen: Wenn du ohne neuen Teig mehr Sahne dazustellst, sinkt der prozentuale Teiganteil am Gesamtgewicht.',
              takeaway: 'Fremdfinanzierte Bilanzverlängerung senkt die EK-Quote; Schuldenabbau (Verkürzung) hebt sie an.',
              check: {
                type: 'choice',
                q: 'Eine Firma mit `100.000 €` EK und `200.000 €` Bilanzsumme (EK-Quote `50 %`) tilgt `40.000 €` Darlehen per Bank. Was passiert mit der EK-Quote?',
                options: [
                  'Sie steigt auf `62,5 %` (`100.000 / 160.000`)',
                  'Sie bleibt exakt bei `50 %`',
                  'Sie sinkt auf `40 %`',
                ],
                correct: 0,
                why: 'Die Bilanzsumme schrumpft auf `160.000 €`, das EK bleibt `100.000 €` → `100.000 / 160.000 = 62,5 %`!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier erfolgsneutralen Bilanzveränderungen im kompakten Überblick.',
              diagram: {
                type: 'table',
                title: 'Die 4 Bilanzveränderungen',
                headers: ['Typ', 'Aktiva', 'Passiva', 'Bilanzsumme'],
                rows: [
                  ['Aktivtausch', '+ / −', 'unverändert', 'bleibt gleich'],
                  ['Passivtausch', 'unverändert', '+ / −', 'bleibt gleich'],
                  ['Bilanzverlängerung', '+', '+', 'steigt'],
                  ['Bilanzverkürzung', '−', '−', 'sinkt'],
                ],
              },
            },
          ],
          example: {
            problem: 'Start-Bilanzsumme: `200.000 €`. Nacheinander passieren: (1) Maschinenkauf `30.000 €` per Bank, (2) Wareneinkauf auf Ziel `25.000 €`, (3) Umwandlung Verbindlichkeit in Darlehen `15.000 €`, (4) Tilgung Darlehen `20.000 €` per Bank. Wie hoch ist die neue Bilanzsumme?',
            steps: [
              '(1) Maschinenkauf per Bank → Aktivtausch (`±0 €`, Summe `200.000 €`)',
              '(2) Wareneinkauf auf Ziel → Bilanzverlängerung (`+25.000 €`, Summe `225.000 €`)',
              '(3) Verbindlichkeit in Darlehen → Passivtausch (`±0 €`, Summe `225.000 €`)',
              '(4) Darlehenstilgung per Bank → Bilanzverkürzung (`−20.000 €`, Summe `205.000 €`)',
            ],
            answer: 'Neue Bilanzsumme = `205.000 €`.',
          },
          labs: [
            {
              type: 'ledger',
              preset: 'balance',
              mode: 'balance',
              ask: 'Teste im Labor nacheinander: (1) Barabhebung `Kasse an Bank 1.000 €` (Aktivtausch), (2) `Waren an Verbindlichkeiten 3.000 €` (Bilanzverlängerung) und (3) `Verbindlichkeiten an Bank 2.000 €` (Bilanzverkürzung)!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jeden Geschäftsfall der passenden Bilanzveränderung zu.',
              groups: ['Aktivtausch', 'Passivtausch', 'Bilanzverlängerung', 'Bilanzverkürzung'],
              items: [
                { text: 'Abhebung von 2.000 € vom Bankkonto in die Barkasse', group: 0 },
                { text: 'Kauf von Handelswaren auf Rechnung (30 Tage Zahlungsziel)', group: 2 },
                { text: 'Überweisung einer offenen Lieferantenrechnung vom Bankkonto', group: 3 },
                { text: 'Umwandlung einer Lieferanten-Verbindlichkeit in ein Bankdarlehen', group: 1 },
                { text: 'Kunde begleicht eine offene Forderung per Überweisung', group: 0 },
              ],
              hints: ['Prüfe immer: Welche zwei Posten sind betroffen — links, rechts oder beide Seiten?'],
            },
            {
              type: 'calc',
              problem: 'Die Bilanzsumme startet bei `180.000 €`. Es folgen: (1) Barabhebung Bank → Kasse `5.000 €`, (2) Wareneinkauf auf Ziel `40.000 €`, (3) Bezahlung einer Lieferantenrechnung per Bank `15.000 €`. Wie hoch ist die **neue Bilanzsumme** in Euro?',
              answer: { type: 'number', value: '205000', tolerance: 1 },
              hints: ['(1) Aktivtausch `±0`, (2) Verlängerung `+40.000`, (3) Verkürzung `−15.000`.'],
              steps: ['`180.000 + 0 + 40.000 − 15.000 = 205.000 €`'],
            },
            {
              type: 'calc',
              problem: 'Ein Betrieb hat `100.000 €` Eigenkapital und `200.000 €` Bilanzsumme. Nun nimmt er ein neues Bankdarlehen über `50.000 €` auf (Gutschrift auf Bankkonto). Wie hoch ist danach die **neue Eigenkapitalquote** in Prozent?',
              answer: { type: 'number', value: '40', tolerance: 0.1 },
              hints: ['Die Bilanzsumme steigt auf `250.000 €`, das Eigenkapital bleibt `100.000 €`.'],
              steps: ['Neue Bilanzsumme = `200.000 + 50.000 = 250.000 €`', 'EK-Quote = `(100.000 / 250.000) · 100 = 40 %`'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in dieser Auswertung eines Maschinenkaufs.',
              steps: [
                'Das Unternehmen kauft eine neue Verpackungsmaschine für 45.000 €.',
                'Der Rechnungsbetrag wird sofort vollständig vom Geschäftskonto überwiesen.',
                'Dadurch steigt unser Anlagevermögen um 45.000 €, weshalb eine Bilanzverlängerung vorliegt und unsere Bilanzsumme um 45.000 € wächst.',
              ],
              errorIndex: 2,
              fixes: [
                'Da gleichzeitig das Bankguthaben (ebenfalls Aktiva) um 45.000 € sinkt, liegt ein **Aktivtausch** vor — die Bilanzsumme bleibt unverändert.',
                'Maschinen gehören nicht auf die Aktivseite.',
                'Bei einer Banküberweisung liegt immer ein Passivtausch vor.',
              ],
              correctFix: 0,
              hints: ['Was passiert im selben Moment mit dem Bankkonto auf der Aktivseite?'],
            },
            {
              type: 'multi',
              prompt: 'Welche Geschäftsfälle verändern die **Bilanzsumme**?',
              options: [
                'Wareneinkauf auf Rechnung beim Lieferanten',
                'Tilgung eines Bankdarlehens per Überweisung',
                'Kauf eines Lieferwagens gegen sofortige Überweisung',
                'Aufnahme eines neuen langfristigen Kredits (Auszahlung aufs Geschäftskonto)',
              ],
              correct: [0, 1, 3],
              hints: ['Nur Aktiv-Passiv-Mehrungen und -Minderungen verändern die Bilanzsumme; ein Aktivtausch nicht.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sacc-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest 1: Rechtsformen, Bilanzwaage & Bilanzveränderungen',
      intro: 'Zeige im Stufentest, dass Wertschöpfung, DACH-Rechtsformen, Bilanz-Gleichung und die vier Bilanzveränderungen sitzen.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Ein Betrieb weist `400.000 €` Aktiva und `260.000 €` Fremdkapital aus. Wie hoch ist die **Eigenkapitalquote** in Prozent?',
          answer: { type: 'number', value: '35', tolerance: 0.1 },
          hints: ['Erst `EK = 400.000 − 260.000 = 140.000 €`, dann `(140.000 / 400.000) · 100`.'],
          steps: ['`EK = 140.000 €`', '`140.000 / 400.000 · 100 = 35 %`'],
        },
        {
          type: 'calc',
          problem: 'Ein Handwerksbetrieb erzielt `600.000 €` Umsatz und verbraucht Vorleistungen von `390.000 €`. Wie hoch ist die **Wertschöpfung** in Euro?',
          answer: { type: 'number', value: '210000', tolerance: 1 },
          hints: ['`Wertschöpfung = Umsatz − Vorleistungen`.'],
          steps: ['`600.000 − 390.000 = 210.000 €`'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jeden Geschäftsfall dem richtigen Bilanzänderungstyp zu.',
          groups: ['Aktivtausch', 'Passivtausch', 'Bilanzverlängerung', 'Bilanzverkürzung'],
          items: [
            { text: 'Kauf einer Maschine per Banküberweisung', group: 0 },
            { text: 'Aufnahme eines Bankdarlehens auf das Geschäftskonto', group: 2 },
            { text: 'Umschuldung einer Lieferantenrechnung in ein Darlehen', group: 1 },
            { text: 'Rückzahlung eines Kredits vom Bankkonto', group: 3 },
          ],
          hints: ['Nur Aktiva = Aktivtausch; nur Passiva = Passivtausch; beide + = Verlängerung; beide − = Verkürzung.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Denkfehler zur Haftung bei Rechtsformen.',
          steps: [
            'Lukas startet als Einzelunternehmer einen Online-Shop ohne Mindestkapital.',
            'Er eröffnet ein separates Geschäftskonto bei seiner Bank.',
            'Durch das getrennte Geschäftskonto haftet er im Insolvenzfall niemals mit seinem privaten Ersparten.',
          ],
          errorIndex: 2,
          fixes: [
            'Ein separates Konto ändert nichts an der Rechtsform: Ein Einzelunternehmer haftet stets unbeschränkt auch mit seinem Privatvermögen. Haftungsbegrenzung erfordert z. B. eine GmbH.',
            'Einzelunternehmer dürfen kein Bankkonto eröffnen.',
            'Nur eine AG darf Online-Shops betreiben.',
          ],
          correctFix: 0,
          hints: ['Schützt ein eigenes Bankkonto beim Einzelunternehmen vor Privathaftung?'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige die Bilanz-Grundregel.',
          text: 'In der Bilanz stehen links die {{1}} (Mittelverwendung) und rechts die {{2}} (Mittelherkunft); beide Seiten ergeben stets dieselbe Bilanzsumme.',
          gaps: [['Aktiva'], ['Passiva']],
          distractors: ['Umsätze', 'Vorleistungen'],
          hints: ['Links = Vermögen (Aktiva), rechts = Kapital (Passiva).'],
        },
      ],
    }),
    project: {
      title: 'Mini-Projekt Stufe 1: Gründungs- & Eröffnungsbilanz-Konzept',
      brief: 'Erstelle für eine fiktive kleine DACH-Gründung (z. B. Kaffeerösterei, Fahrradwerkstatt oder Web-Studio) ein kompaktes Gründungs-Memo mit Rechtsformwahl, Eröffnungsbilanz und 3 simulierten Geschäftsfällen.',
      steps: [
        'Begründe die Rechtsformwahl (Einzelunternehmen vs. GmbH) anhand von Haftungsrisiko und Mindestkapital (DE, AT oder CH).',
        'Stelle eine ausgeglichene Eröffnungsbilanz (mind. 3 Aktivposten, Eigenkapital + 1 Fremdkapitalposten) auf und berechne die Eigenkapitalquote.',
        'Simuliere 3 unterschiedliche Geschäftsfälle (z. B. Aktivtausch, Bilanzverlängerung, Bilanzverkürzung) und zeige die neue Bilanzsumme.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Rechtsformwahl schlüssig mit Haftung & DACH-Mindestkapital begründet', points: 3 },
        { criterion: 'Eröffnungsbilanz vollständig ausgeglichen (Aktiva = Passiva) inkl. korrekter EK-Quote', points: 4 },
        { criterion: 'Alle 3 Geschäftsfälle korrekt klassifiziert und Bilanzsumme fehlerfrei fortgeschrieben', points: 3 },
      ],
      solution: `**Gründungs-Memo: Nordlicht Kaffeerösterei GmbH (DE)**

1. **Rechtsformwahl:** GmbH (\`25.000 €\` Stammkapital), da teure Röstmaschinen auf Kredit finanziert werden und Produkthaftung besteht — das Privatvermögen der Gründer bleibt geschützt.
2. **Eröffnungsbilanz (Bilanzsumme 100.000 €):**
   - *Aktiva:* Röstmaschine \`45.000 €\` (AV), Rohkaffee-Lager \`15.000 €\` (UV), Bank \`40.000 €\` (UV) → Summe **100.000 €**.
   - *Passiva:* Eigenkapital \`40.000 €\`, Bankdarlehen \`50.000 €\`, Verbindlichkeiten \`10.000 €\` → Summe **100.000 €**.
   - *Eigenkapitalquote:* \`40.000 / 100.000 · 100 = 40 %\`.
3. **3 Geschäftsfälle:**
   - Barabhebung \`2.000 €\` für die Ladenkasse → **Aktivtausch** (Bilanzsumme bleibt \`100.000 €\`).
   - Einkauf Rohkaffee auf Ziel \`12.000 €\` → **Bilanzverlängerung** (Bilanzsumme steigt auf \`112.000 €\`).
   - Begleichung alter Lieferantenrechnung \`10.000 €\` per Bank → **Bilanzverkürzung** (Bilanzsumme sinkt auf \`102.000 €\`).`,
    },
  };

  /* ==========================================================================
     STUFE 2: DOPPELTE BUCHFÜHRUNG & GUV SICHER BEHERRSCHEN
     ========================================================================== */
  const s2: Stage = {
    id: 'sacc-st2',
    name: 'Stufe 2: Doppelte Buchführung & GuV sicher beherrschen',
    goal: 'Bestands- und Erfolgskonten mit „Soll an Haben“ sicher buchen, die Gewinn- und Verlustrechnung (GuV) aufstellen sowie Abschreibungen und Rückstellungen durchblicken.',
    sheet: `# Buchhaltung & BWL Stufe 2 – Spickzettel

- **Buchungssatz-Standard:** Immer **\`Soll-Konto an Haben-Konto · Betrag\`** — die Soll-Summe entspricht stets der Haben-Summe.
- **Die 4 Kontenregeln:**
  - **Aktivkonto** (Bank, Maschinen, Forderungen, Waren): Mehrung im **Soll**, Minderung im **Haben**.
  - **Passivkonto** (Eigenkapital, Darlehen, Verbindlichkeiten): Mehrung im **Haben**, Minderung im **Soll**.
  - **Aufwandskonto** (Material, Personal, Miete, AfA): Mehrung im **Soll** (mindert EK).
  - **Ertragskonto** (Umsatz, Zinserträge): Mehrung im **Haben** (mehrt EK).
- **GuV (CH: Erfolgsrechnung):** \`Jahresüberschuss (Gewinn) = Erträge − Aufwendungen\`; schließt am Jahresende in das **Eigenkapital** ab.
- **Abschreibung (AfA):**
  - *Linear:* \`Anschaffungskosten / Nutzungsdauer\` pro Jahr.
  - *Geometrisch-degressiv:* Fester Prozentsatz vom jeweiligen **Restbuchwert**.
  - *Buchung:* \`Abschreibung an Maschinen\` → senkt **Gewinn**, aber **nicht den Cashbestand**!
- **Rückstellungen:** Ungewisse Verpflichtungen (Höhe oder Fälligkeit unsicher, z. B. Garantie, Prozesskosten) — werden als Aufwand im Verursachungsjahr gebildet.`,
    lessons: [
      /* ----------------------------------------------------------------------
         LEKTION 4: Bestandskonten & Buchungssatz „Soll an Haben“
         ---------------------------------------------------------------------- */
      {
        id: 'sacc-l4',
        title: 'Bestandskonten & Buchungssatz „Soll an Haben“',
        goal: 'T-Konten führen, Aktiv- und Passivkonten unterscheiden, sichere Buchungssätze bilden und Soll-Haben-Dreher sofort aufdecken.',
        set: makeSet('sacc-l4-set', now, {
          kind: 'general',
          topic: 'Bestandskonten & Soll an Haben',
          intro: 'Niemand schreibt nach jedem Kaffee-Einkauf eine komplett neue Bilanz. Stattdessen löst die Buchhaltung die Bilanz am Jahresanfang in einzelne T-Konten auf!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Buchungsjournal der Bergstrom Bikes GmbH',
            role: 'Buchhalter/in',
            setting: 'Im ersten Quartal laufen dutzende Einkäufe, Überweisungen und Kredittilgungen ein — das System verlangt fehlerfreie Buchungssätze.',
            goal: 'Beherrsche die 4 Schritte zum Buchungssatz, buche im Labor auf den T-Konten und korrigiere verdrehte Buchungen.',
          },
          glossary: [
            { term: 'T-Konto', def: 'Zweiseitiges Konto in T-Form mit Soll (links) und Haben (rechts) zur laufenden Erfassung eines Bilanzpostens.' },
            { term: 'Buchungssatz', def: 'Eindeutige Buchungsanweisung in der Form „Soll-Konto an Haben-Konto · Betrag“.' },
            { term: 'Schlussbestand (Saldo)', def: 'Endwert eines Bestandskontos am Periodenende (`Anfangsbestand + Zugänge − Abgänge`).' },
          ],
          hook: {
            title: 'Warum dein privater Kontoauszug „falschherum“ wirkt',
            text: 'Wenn auf deinem privaten Konto Gehalt eingeht, schreibt die Bank „**Haben**“. In der Firmenbuchhaltung buchst du eine Bank-Einzahlung auf dem Konto *Bank* jedoch im **Soll**! Woran liegt dieser scheinbare Widerspruch?',
            check: {
              type: 'choice',
              q: 'Warum steht ein Geldeingang auf dem Firmenkonto „Bank“ im Soll?',
              options: [
                'Weil „Bank“ im Unternehmen ein Aktivkonto ist (steht in der Bilanz links → Zugänge im Soll); der Bankauszug zeigt dagegen die Sicht der Bank, für die dein Guthaben eine Schuld (Passivkonto) ist',
                'Weil Firmenkonten immer im Minus geführt werden',
                'Weil Soll und Haben jedes Jahr wechseln',
              ],
              correct: 0,
              why: 'Perfekt durchschaut! Sobald man den Perspektivwechsel (Firma vs. Bank) kennt, verschwindet die häufigste Buchhaltungs-Verwirrung für immer.',
            },
          },
          bites: [
            {
              title: 'Vom Bilanzposten zum T-Konto: Warum links Soll und rechts Haben heißt',
              text: 'Die Wörter **Soll** (links) und **Haben** (rechts) bedeuten in der Buchführung heute keine moralische Schuld, sondern schlicht *linke Seite* und *rechte Seite* eines **T-Kontos**. Jeder Bilanzposten bekommt ein eigenes Bestandskonto: Aktivposten werden zu **Aktivkonten**, Passivposten zu **Passivkonten**. Der Anfangsbestand steht jeweils auf derselben Seite wie in der Bilanz — bei Aktivkonten im **Soll**, bei Passivkonten im **Haben**.',
              figure: 0,
              takeaway: 'Soll = links, Haben = rechts · Anfangsbestand folgt der Bilanzseite.',
              check: {
                type: 'tf',
                statement: 'Auf einem Passivkonto wie „Darlehen“ oder „Verbindlichkeiten“ steht der Anfangsbestand auf der Haben-Seite (rechts).',
                answer: true,
                why: 'Genau! Passiva stehen in der Bilanz rechts → Anfangsbestand und Zugänge stehen im Haben.',
              },
            },
            {
              title: 'Zugänge, Abgänge & Schlussbestand berechnen',
              text: 'Die Regel für Bewegungen ist spiegelbildlich und 100 % systematisch: Auf einem **Aktivkonto** (Bank, Kasse, Maschinen, Forderungen, Waren) stehen **Zugänge im Soll** und **Abgänge im Haben**. Auf einem **Passivkonto** (Eigenkapital, Darlehen, Verbindlichkeiten) stehen **Zugänge im Haben** und **Abgänge im Soll**. Der **Schlussbestand** (Saldo) beträgt immer `Anfangsbestand + Summe Zugänge − Summe Abgänge`.',
              takeaway: 'Aktivkonto: + Soll / − Haben · Passivkonto: + Haben / − Soll.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Du tilgst `5.000 €` eines Bankdarlehens per Überweisung. Auf welcher Seite wird das Konto **Darlehen** gebucht?',
                options: [
                  'Im Soll (weil das Passivkonto Darlehen abnimmt)',
                  'Im Haben (weil Geld abfließt)',
                  'Gar nicht, nur auf dem Bankkonto',
                ],
                correct: 0,
                why: 'Darlehen ist ein Passivkonto und wird kleiner → Minderung im Soll; gleichzeitig sinkt Bank im Haben (`Darlehen an Bank 5.000 €`).',
              },
            },
            {
              title: 'Die 4 Schritte zum fehlerfreien Buchungssatz',
              text: 'Mit dieser 4-Schritte-Routine gelingt dir jeder Buchungssatz ohne Raten: **(1)** Welche Konten sind betroffen? **(2)** Sind es Aktiv- oder Passivkonten? **(3)** Nimmt jedes Konto zu oder ab? **(4)** Trage das Soll-Konto zuerst ein und bilde **`Soll an Haben · Betrag`**. Beispiel Wareneinkauf auf Rechnung über `3.000 €`: `Waren` (Aktiv + → Soll) an `Verbindlichkeiten` (Passiv + → Haben) `3.000 €`.',
              analogy: 'Wie eine Checkliste im Cockpit: Vier kurze Fragen verhindern jeden Soll-Haben-Dreher.',
              takeaway: 'Immer erst Soll-Konto, dann „an“, dann Haben-Konto — niemals ohne Gleichgewicht!',
              check: {
                type: 'choice',
                q: 'Du kaufst Handelswaren für `3.000 €` auf Rechnung (Zahlungsziel 30 Tage). Wie lautet der korrekte Buchungssatz?',
                options: [
                  'Waren an Verbindlichkeiten 3.000 €',
                  'Verbindlichkeiten an Waren 3.000 €',
                  'Waren an Bank 3.000 €',
                ],
                correct: 0,
                why: 'Waren (Aktivkonto) steigen im Soll; Verbindlichkeiten (Passivkonto) steigen im Haben.',
              },
            },
          ],
          figures: [
            {
              caption: 'Spiegelbildliche Logik von Aktiv- und Passivkonten.',
              diagram: {
                type: 'table',
                title: 'Bestandskonten: Soll vs. Haben',
                headers: ['Kontenart', 'Anfangsbestand', 'Zugänge (+)', 'Abgänge (−)'],
                rows: [
                  ['Aktivkonto (z. B. Bank, Waren)', 'Soll (links)', 'Soll (links)', 'Haben (rechts)'],
                  ['Passivkonto (z. B. Darlehen, Verb.)', 'Haben (rechts)', 'Haben (rechts)', 'Soll (links)'],
                ],
              },
            },
          ],
          example: {
            problem: 'Bergstrom Bikes begleicht eine offene Lieferantenrechnung über `6.000 €` per Banküberweisung. Bilde den Buchungssatz in 4 Schritten.',
            steps: [
              '1. Betroffene Konten: `Verbindlichkeiten` und `Bank`.',
              '2. Kontenarten: `Verbindlichkeiten` = Passivkonto, `Bank` = Aktivkonto.',
              '3. Richtung: `Verbindlichkeiten` sinken (Passiv − → **Soll**), `Bank` sinkt (Aktiv − → **Haben**).',
              '4. Buchungssatz (`Soll an Haben`): **`Verbindlichkeiten an Bank 6.000 €`**.',
            ],
            answer: '`Verbindlichkeiten an Bank 6.000 €` (Bilanzverkürzung).',
          },
          labs: [
            {
              type: 'ledger',
              preset: 'booking',
              mode: 'booking',
              entry: 'Waren an Verbindlichkeiten 3000',
              ask: 'Buche im Labor Fall 4 (Wareneinkauf auf Ziel `Waren an Verbindlichkeiten 3.000 €`) und Fall 6 (Barabhebung `Kasse an Bank 1.000 €`) und verfolge die Einträge direkt in den T-Konten!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Bringe die 4 Schritte zum Bilden eines korrekten Buchungssatzes in die richtige Reihenfolge.',
              items: [
                'Betroffene Konten aus dem Geschäftsfall identifizieren',
                'Kontenart bestimmen (Aktivkonto oder Passivkonto)',
                'Prüfen, welches Konto zu- bzw. abnimmt und damit Soll/Haben ableiten',
                'Buchungssatz in der Form „Soll-Konto an Haben-Konto · Betrag“ notieren',
              ],
              hints: ['Erst Konten finden, dann Kontenart & Richtung prüfen, zuletzt den Satz notieren.'],
            },
            {
              type: 'classify',
              prompt: 'Wird das genannte Konto jeweils im **Soll** oder im **Haben** bebucht?',
              groups: ['Im Soll (links)', 'Im Haben (rechts)'],
              items: [
                { text: 'Bankguthaben steigt durch Kundenzahlung (Aktiv +)', group: 0 },
                { text: 'Neues Darlehen wird aufgenommen (Passiv +)', group: 1 },
                { text: 'Offene Lieferantenrechnung wird bezahlt (Passiv −)', group: 0 },
                { text: 'Bargeld wird aus der Kasse entnommen (Aktiv −)', group: 1 },
                { text: 'Maschine wird neu angeschafft (Aktiv +)', group: 0 },
              ],
              hints: ['Aktiv + / Passiv − = Soll · Passiv + / Aktiv − = Haben.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Soll-Haben-Fehler bei dieser Darlehenstilgung über 10.000 €.',
              steps: [
                'Das Unternehmen tilgt 10.000 € seines Bankdarlehens per Überweisung vom Geschäftskonto.',
                'Sowohl das Passivkonto Darlehen als auch das Aktivkonto Bank nehmen um 10.000 € ab.',
                'Der Buchhalter erfasst den Buchungssatz: „Bank an Darlehen 10.000 €“.',
              ],
              errorIndex: 2,
              fixes: [
                'Soll und Haben sind vertauscht! Ein sinkendes Passivkonto (`Darlehen`) steht im Soll, das sinkende Aktivkonto (`Bank`) im Haben → **`Darlehen an Bank 10.000 €`**.',
                'Eine Darlehenstilgung muss als `Eigenkapital an Kasse` gebucht werden.',
                'Tilgungen werden gar nicht in der Buchhaltung erfasst.',
              ],
              correctFix: 0,
              hints: ['Was passiert mit dem Bankkonto, wenn du `Bank` ins Soll schreibst? Es würde wachsen!'],
            },
            {
              type: 'calc',
              problem: 'Das Aktivkonto **Bank** startet mit `18.000 €` Anfangsbestand. Im Monat gibt es Soll-Zugänge von `14.500 €` und `6.500 €` sowie Haben-Abgänge von `9.000 €` und `4.000 €`. Wie hoch ist der **Schlussbestand** in Euro?',
              answer: { type: 'number', value: '26000', tolerance: 1 },
              hints: ['`Schlussbestand = Anfangsbestand + Zugänge − Abgänge`.'],
              steps: ['Zugänge: `14.500 + 6.500 = 21.000 €`', 'Abgänge: `9.000 + 4.000 = 13.000 €`', 'Schlussbestand: `18.000 + 21.000 − 13.000 = 26.000 €`'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Buchungslogik der Bestandskonten.',
              text: 'Auf einem {{1}} stehen Anfangsbestand und Zugänge im Soll; jeder Buchungssatz wird immer in der Reihenfolge {{2}} formuliert.',
              gaps: [['Aktivkonto'], ['Soll an Haben']],
              distractors: ['Passivkonto', 'Haben an Soll'],
              hints: ['Links in der Bilanz = Aktivkonto; links an rechts = Soll an Haben.'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 5: Erfolgskonten & GuV (Aufwand vs. Ertrag)
         ---------------------------------------------------------------------- */
      {
        id: 'sacc-l5',
        title: 'Erfolgskonten & Gewinn- und Verlustrechnung (GuV): Aufwand vs. Ertrag',
        goal: 'Aufwand- und Ertragskonten sicher buchen, erfolgswirksame von erfolgsneutralen Vorgängen trennen und eine Mini-GuV im Spreadsheet abschließen.',
        set: makeSet('sacc-l5-set', now, {
          kind: 'general',
          topic: 'Erfolgskonten & GuV',
          intro: 'Gehälter zahlen, Waren verkaufen, Miete überweisen: Diese Vorgänge verändern das Eigenkapital — und landen deshalb in der Gewinn- und Verlustrechnung (GuV).',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Erster Jahresabschluss der Bergstrom Bikes GmbH',
            role: 'Junior-Controller/in',
            setting: 'Das erste Geschäftsjahr endet am 31. Dezember. Die Gesellschafter wollen wissen: Haben wir Gewinn gemacht — und wie hoch ist das neue Eigenkapital?',
            goal: 'Trenne erfolgswirksame Buchungen sauber, schließe die Mini-GuV im Tabellenblatt ab und prüfe eine fehlerhafte Umsatzbuchung.',
          },
          glossary: [
            { term: 'Aufwand', def: 'Werteverzehr einer Periode (z. B. Material, Personal, Miete, AfA) — mindert den Gewinn und das Eigenkapital.' },
            { term: 'Ertrag', def: 'Wertezuwachs einer Periode (z. B. Umsatzerlöse, Zinserträge) — steigert den Gewinn und das Eigenkapital.' },
            { term: 'GuV (Erfolgsrechnung)', def: 'Sammelkonto aller Aufwendungen und Erträge eines Geschäftsjahres zur Ermittlung von Gewinn oder Verlust.' },
          ],
          hook: {
            title: 'Wann zählt ein Verkauf als Gewinn?',
            text: 'Am 20. Dezember liefert Bergstrom Bikes fünf E-Bikes für `8.000 €` an ein Hotel aus — mit 30 Tagen Zahlungsziel (der Kunde überweist erst im Januar). In welchem Jahr entsteht der Umsatzertrag?',
            check: {
              type: 'choice',
              q: 'Wann wird der Umsatz aus dieser Dezember-Lieferung in der GuV verbucht?',
              options: [
                'Bereits im Dezember bei Lieferung/Rechnungsstellung (`Forderungen an Umsatz`)',
                'Erst im Januar, sobald das Geld auf der Bank eingeht',
                'Je zur Hälfte im Dezember und im Januar',
              ],
              correct: 0,
              why: 'Nach dem Realisationsprinzip zählt der Zeitpunkt der Leistungserbringung (Lieferung), nicht erst der Zahlungseingang!',
            },
          },
          bites: [
            {
              title: 'Erfolgskonten als Unterkonten des Eigenkapitals',
              text: 'Würde man jeden einzelnen Verkauf und jede Lohnzahlung direkt auf das Konto *Eigenkapital* buchen, wäre es am Jahresende völlig unübersichtlich. Deshalb lagert die Buchhaltung alle gewinnwirksamen Vorgänge auf **Erfolgskonten** aus: **Aufwandskonten** (Materialaufwand, Personalaufwand, Miete, Abschreibung) sammeln Wertverzehr, **Ertragskonten** (Umsatz, Zinserträge) sammeln Wertzuwächse. Da Aufwand das Eigenkapital *mindert*, werden **Aufwendungen im Soll** gebucht; da Ertrag das Eigenkapital *mehrt*, werden **Erträge im Haben** gebucht.',
              takeaway: 'Aufwand bucht man im **Soll** (wie EK-Minderung), Ertrag im **Haben** (wie EK-Mehrung).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Die Monatsgehälter von `3.500 €` werden vom Geschäftskonto überwiesen. Wie lautet der Buchungssatz?',
                options: [
                  'Personalaufwand an Bank 3.500 €',
                  'Bank an Personalaufwand 3.500 €',
                  'Verbindlichkeiten an Bank 3.500 €',
                ],
                correct: 0,
                why: 'Personalaufwand steigt im Soll, Bank sinkt im Haben → `Personalaufwand an Bank 3.500 €`.',
              },
            },
            {
              title: 'Erfolgswirksam vs. erfolgsneutral & Realisationsprinzip',
              text: 'Ein Vorgang ist **erfolgswirksam**, sobald mindestens ein Aufwands- oder Ertragskonto beteiligt ist — nur dann verändert sich der Gewinn! Ein Verkauf auf Rechnung (`Forderungen an Umsatz`) erhöht den Gewinn **sofort** (Realisationsprinzip). Zahlt der Kunde später (`Bank an Forderungen`), ist das dagegen ein **erfolgsneutraler Aktivtausch** — der Gewinn wurde ja schon bei Lieferung gebucht! Auch ein reiner Krediteingang (`Bank an Darlehen`) ist erfolgsneutral.',
              labIndex: 0,
              takeaway: 'Kreditaufnahme & Kundenzahlung auf offene Rechnung sind *kein* Gewinn — nur Erträge minus Aufwendungen zählen!',
              check: {
                type: 'tf',
                statement: 'Wenn ein Kunde eine bereits verbuchte offene Rechnung überweist (`Bank an Forderungen`), steigt der Gewinn in der GuV noch einmal um diesen Betrag.',
                answer: false,
                why: 'Nein! Der Ertrag wurde bereits bei Rechnungsstellung (`Forderungen an Umsatz`) erfasst. Die spätere Zahlung ist ein erfolgsneutraler Aktivtausch.',
              },
            },
            {
              title: 'Die GuV schließt die Brücke zur Bilanz',
              text: 'Am Geschäftsjahresende werden alle Aufwands- und Ertragskonten über das **GuV-Konto** (Schweiz: **Erfolgsrechnung**) abgeschlossen: `Jahresüberschuss = Summe Erträge − Summe Aufwendungen`. Sind die Erträge größer, entsteht ein **Gewinn** — er wird ins **Eigenkapital** übertragen und lässt es wachsen. Übersteigen die Aufwendungen die Erträge, entsteht ein **Jahresfehlbetrag (Verlust)**, der das Eigenkapital schmälert.',
              analogy: 'Die Bilanz ist das Foto deines Kontostands am 31.12. — die GuV ist das Video, das erklärt, was dazwischen passiert ist.',
              takeaway: 'Gewinn = Erträge − Aufwendungen → erhöht am Jahresende das Eigenkapital in der Bilanz.',
              check: {
                type: 'choice',
                q: 'Eine GmbH hat `250.000 €` Erträge, `210.000 €` Aufwendungen und `60.000 €` Start-Eigenkapital. Wie hoch ist das Eigenkapital nach Gewinnverbuchung?',
                options: ['`100.000 €`', '`40.000 €`', '`310.000 €`'],
                correct: 0,
                why: 'Gewinn = `250.000 − 210.000 = 40.000 €`; neues Eigenkapital = `60.000 + 40.000 = 100.000 €`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Abschlussweg am Jahresende: Alle Erfolgskonten münden über die GuV in das Eigenkapital.',
              diagram: {
                type: 'flow',
                title: 'Von den Erfolgskonten in die Bilanz',
                steps: [
                  'Aufwand (Soll) & Ertrag (Haben)',
                  'GuV-Konto (Ertrag − Aufwand)',
                  'Jahresüberschuss / Verlust',
                  'Eigenkapital in der Schlussbilanz',
                ],
                highlight: 'GuV-Konto (Ertrag − Aufwand)',
              },
            },
          ],
          example: {
            problem: 'Jahreszahlen einer Werkstatt: Umsatzerlöse `180.000 €`, sonstige Erträge `10.000 €`, Materialaufwand `75.000 €`, Personalaufwand `65.000 €`, Miete & AfA `20.000 €`. Start-Eigenkapital: `50.000 €`. Berechne Gewinn und Schluss-Eigenkapital.',
            steps: [
              'Summe Erträge: `180.000 + 10.000 = 190.000 €`',
              'Summe Aufwendungen: `75.000 + 65.000 + 20.000 = 160.000 €`',
              'Jahresüberschuss (Gewinn): `190.000 − 160.000 = 30.000 €`',
              'Neues Eigenkapital: `50.000 + 30.000 = 80.000 €`',
            ],
            answer: 'Gewinn `30.000 €`, neues Eigenkapital `80.000 €`.',
          },
          labs: [
            {
              type: 'ledger',
              preset: 'pnl',
              mode: 'pnl',
              entry: 'Forderungen an Umsatz 4000',
              ask: 'Buche im Labor Fall 2 (Warenverkauf auf Ziel `4.000 €`), Fall 3 (Kundenzahlung `4.000 €`) und Fall 5 (Gehälter `3.500 €`) — beobachte, wann der Gewinn und wann der Cashbestand reagiert!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jeden Vorgang richtig ein: Aufwand, Ertrag oder erfolgsneutral?',
              groups: ['Aufwand (Gewinn −)', 'Ertrag (Gewinn +)', 'Erfolgsneutral (Gewinn ±0)'],
              items: [
                { text: 'Monatliche Löhne und Gehälter werden überwiesen', group: 0 },
                { text: 'E-Bikes werden auf Rechnung an Kunden geliefert', group: 1 },
                { text: 'Ein Bankkredit über 50.000 € wird aufs Konto ausgezahlt', group: 2 },
                { text: 'Kunde überweist eine bereits fakturierte offene Rechnung', group: 2 },
                { text: 'Werkstattmiete für den laufenden Monat wird gezahlt', group: 0 },
              ],
              hints: ['Kreditaufnahme und Forderungseinzug berühren nur Bestandskonten → erfolgsneutral.'],
            },
            {
              type: 'sheet',
              prompt: 'Erstelle die Mini-GuV der Bergstrom Bikes GmbH im Tabellenblatt: Berechne in `B4` die Summe der Erträge, in `B8` die Summe der Aufwendungen und in `B9` den Jahresüberschuss (Formeln mit `=` oder Werte).',
              rows: [
                ['Position (in €)', 'Betrag'],
                ['Umsatzerlöse', '240000'],
                ['Sonstige Erträge', '10000'],
                ['Summe Erträge', ''],
                ['Materialaufwand', '110000'],
                ['Personal- & Mietaufwand', '85000'],
                ['Abschreibungen', '15000'],
                ['Summe Aufwendungen', ''],
                ['Jahresüberschuss (Gewinn)', ''],
              ],
              expect: {
                B4: '=SUMME(B2:B3)',
                B8: '=SUMME(B5:B7)',
                B9: '=B4-B8',
              },
              hints: ['`B4`: `=SUMME(B2:B3)`, `B8`: `=SUMME(B5:B7)`, `B9`: `=B4-B8`.'],
              explain: 'Erträge `250.000 €` minus Aufwendungen `210.000 €` ergibt `40.000 €` Jahresüberschuss.',
            },
            {
              type: 'calc',
              problem: 'Eine Rösterei erzielt `185.000 €` Umsatz. Ihre Aufwendungen betragen `72.000 €` Material, `64.000 €` Personal und `19.000 €` Miete & Sonstiges. Wie hoch ist der **Gewinn** in Euro?',
              answer: { type: 'number', value: '30000', tolerance: 1 },
              hints: ['Summiere alle Aufwendungen (`72k + 64k + 19k`) und ziehe sie vom Umsatz ab.'],
              steps: ['Summe Aufwendungen = `155.000 €`', 'Gewinn = `185.000 − 155.000 = 30.000 €`'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Buchungsfehler beim Warenverkauf auf Ziel über 4.000 €.',
              steps: [
                'Das Unternehmen liefert Waren im Wert von 4.000 € auf Rechnung an einen Kunden.',
                'Forderungen (Aktivkonto) und Umsatz (Ertragskonto) erhöhen sich jeweils um 4.000 €.',
                'Der Auszubildende bucht: „Umsatz an Forderungen 4.000 €“.',
              ],
              errorIndex: 2,
              fixes: [
                'Soll und Haben sind vertauscht: Forderungen (Aktiv +) gehören ins **Soll**, Umsatz (Ertrag +) ins **Haben** → **`Forderungen an Umsatz 4.000 €`**.',
                'Der richtige Buchungssatz lautet `Bank an Kasse 4.000 €`.',
                'Verkäufe auf Rechnung werden nie gebucht.',
              ],
              correctFix: 0,
              hints: ['Auf welcher Seite nehmen Aktivkonten und Ertragskonten jeweils zu?'],
            },
            {
              type: 'multi',
              prompt: 'Welche Buchungssätze sind **erfolgswirksam** (verändern also den Gewinn in der GuV)?',
              options: [
                'Personalaufwand an Bank 4.200 €',
                'Forderungen an Umsatz 7.500 €',
                'Waren an Verbindlichkeiten 3.000 €',
                'Abschreibung an Maschinen 2.000 €',
              ],
              correct: [0, 1, 3],
              hints: ['Sobald ein Aufwands- oder Ertragskonto vorkommt, ist der Vorgang erfolgswirksam.'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 6: Abschreibungen (linear/degressiv) & Rückstellungen
         ---------------------------------------------------------------------- */
      {
        id: 'sacc-l6',
        title: 'Abschreibungen (linear/degressiv) & Rückstellungen: Warum Abschreibung Gewinn senkt, aber Cash schont',
        goal: 'Lineare und degressive Abschreibungen berechnen, Abschreibungspläne im Spreadsheet erstellen und Rückstellungen sauber von Verbindlichkeiten abgrenzen.',
        set: makeSet('sacc-l6-set', now, {
          kind: 'general',
          topic: 'Abschreibungen (AfA) & Rückstellungen',
          intro: 'Eine Maschine hält acht Jahre, doch das Geld fließt am Tag 1 ab. Abschreibungen und Rückstellungen sorgen dafür, dass Aufwendungen im richtigen Jahr landen — ohne das Bankkonto zu verfälschen.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Jahresabschluss-Prüfung: AfA & Rückstellungen',
            role: 'Wirtschaftsprüfungs-Assistent/in',
            setting: 'Ein Gründer wundert sich, warum die Abschreibung seinen Gewinn drückt, obwohl auf dem Bankkonto kein Cent abgebucht wurde — und hat zudem drohende Garantiekosten vergessen.',
            goal: 'Berechne lineare und degressive AfA, fülle den Abschreibungsplan im Spreadsheet und kläre die Cash-Falle auf.',
          },
          glossary: [
            { term: 'Lineare Abschreibung', def: 'Gleichbleibender jährlicher Abschreibungsbetrag: `Anschaffungskosten / Nutzungsdauer`.' },
            { term: 'Degressive Abschreibung', def: 'Fester Prozentsatz vom jeweiligen Restbuchwert → hohe Abschreibung am Anfang, fallende Beträge später.' },
            { term: 'Rückstellung', def: 'Passivposten für dem Grunde nach wahrscheinliche, aber in Höhe oder Zeitpunkt noch ungewisse Schulden (z. B. Garantien, Steuern, Prozesse).' },
          ],
          hook: {
            title: 'Die 50.000-€-Maschine im Jahr 1',
            text: 'Du kaufst am 1. Januar eine Produktionsanlage für `50.000 €` (Nutzungsdauer 5 Jahre) per Banküberweisung. Wenn du die gesamten `50.000 €` sofort im Jahr 1 als Aufwand verbuchen würdest, wäre dein Ergebnis in Jahr 1 künstlich schlecht und in den Jahren 2–5 künstlich zu hoch. Wie löst die Buchhaltung das?',
            check: {
              type: 'choice',
              q: 'Wie verteilt die Buchhaltung den Kaufpreis einer mehrjährig nutzbaren Maschine korrekt?',
              options: [
                'Beim Kauf erfolgsneutral aktivieren (`Maschinen an Bank`), dann jedes Jahr einen Teil planmäßig abschreiben (`Abschreibung an Maschinen`)',
                'Sofort im Kaufjahr komplett als Materialaufwand abziehen',
                'Gar nicht als Aufwand verbuchen, weil es ein Vermögenswert ist',
              ],
              correct: 0,
              why: 'Durch Aktivierung und planmäßige Abschreibung trägt jedes Nutzungsjahr seinen fairen Anteil am Wertverlust.',
            },
          },
          bites: [
            {
              title: 'Lineare vs. geometrisch-degressive Abschreibung',
              text: 'Bei der **linearen Abschreibung** (Standardfall) teilst du die Anschaffungskosten gleichmäßig durch die Nutzungsdauer: `AfA/Jahr = Anschaffungskosten / Nutzungsdauer` (z. B. `60.000 € / 5 Jahre = 12.000 €/Jahr`). Bei der **geometrisch-degressiven Abschreibung** wendest du jedes Jahr denselben Prozentsatz auf den **verbleibenden Restbuchwert** an (z. B. `20 %` von `50.000 €` = `10.000 €` in Jahr 1; im Jahr 2 dann `20 %` von `40.000 €` = `8.000 €`). Das bildet starken Anfangswertverlust (z. B. bei Fahrzeugen oder IT) realistischer ab.',
              figure: 0,
              takeaway: 'Linear = immer gleicher Eurobetrag · Degressiv = gleicher Prozentsatz vom sinkenden Restbuchwert.',
              check: {
                type: 'choice',
                q: 'Eine Maschine für `40.000 €` wird linear über `8 Jahre` abgeschrieben. Wie hoch ist die jährliche AfA?',
                options: ['`5.000 €`', '`8.000 €`', '`4.000 €`'],
                correct: 0,
                why: '`40.000 € / 8 Jahre = 5.000 €` pro Jahr.',
              },
            },
            {
              title: 'Warum Abschreibungen Gewinn senken, aber Cash schonen',
              text: 'Der Buchungssatz **`Abschreibung an Maschinen`** berührt ein Aufwandskonto (Soll) und ein Anlagekonto (Haben) — **weder Bank noch Kasse kommen darin vor!** Das Geld floss bereits beim damaligen Kauf ab. Die Abschreibung senkt also den ausgewiesenen **Gewinn** (und reduziert damit sogar die Gewinnsteuern → *Tax Shield*), lässt aber den **Cashbestand** unangetastet.',
              contrast: {
                myth: '„10.000 € Abschreibung bedeuten, dass am Jahresende 10.000 € vom Firmenkonto abgehen.“',
                reality: 'Es fließt kein einziger Cent ab! Im Gegenteil: Weil der steuerliche Gewinn um 10.000 € sinkt, spart das Unternehmen reale Steuerzahlungen und behält mehr Cash auf dem Konto.',
                why: 'Abschreibungen sind ein klassischer **nicht zahlungswirksamer Aufwand**.',
              },
              labIndex: 0,
              takeaway: 'AfA senkt den Buchgewinn, spart Steuern und zieht keinen Euro vom Bankkonto ab.',
              check: {
                type: 'tf',
                statement: 'Die Buchung `Abschreibung an Maschinen 2.000 €` reduziert zwar den Gewinn um 2.000 €, verändert aber den Bestand auf Bank und Kasse nicht.',
                answer: true,
                why: 'Exakt! Genau deshalb wird die Abschreibung bei der Cashflow-Berechnung später wieder zum Gewinn addiert.',
              },
            },
            {
              title: 'Rückstellungen vs. Verbindlichkeiten: Vorsorge für ungewisse Lasten',
              text: 'Während eine **Verbindlichkeit** nach Grund, Höhe und Fälligkeit *feststeht* (z. B. eine eingegangene Lieferantenrechnung über exakt `4.820 €`), bildet das Unternehmen eine **Rückstellung**, wenn eine Verpflichtung aus diesem Geschäftsjahr *wahrscheinlich* ist, ihre **genaue Höhe oder Fälligkeit aber noch unsicher** ist (z. B. Gewährleistungs-/Garantiefälle, drohende Prozesskosten, ausstehende Steuerbescheide). Auch die Bildung einer Rückstellung (`Aufwand an Rückstellungen`) mindert sofort den Gewinn, ohne dass bereits Geld abfließt!',
              analogy: 'Verbindlichkeit = konkrete Rechnung im Briefkasten · Rückstellung = realistisches Sparschwein für wahrscheinliche Garantiefälle.',
              takeaway: 'Rückstellungen gehören zum Fremdkapital und bilden ungewisse Verpflichtungen periodengerecht ab.',
              check: {
                type: 'choice',
                q: 'Wofür bildet ein Unternehmen eine **Rückstellung** (und keine normale Verbindlichkeit)?',
                options: [
                  'Für absehbare Garantiekosten aus den Verkäufen dieses Jahres, deren exakter Betrag noch nicht feststeht',
                  'Für eine vorliegende Stromrechnung über exakt 1.240,50 €',
                  'Für den Kauf neuer Waren im nächsten Monat',
                ],
                correct: 0,
                why: 'Garantiekosten sind dem Grunde nach wahrscheinlich, aber in Höhe und Zeitpunkt noch ungewiss → Rückstellung!',
              },
            },
          ],
          figures: [
            {
              caption: 'Lineare vs. degressive Abschreibung sowie Rückstellung vs. Verbindlichkeit im Überblick.',
              diagram: {
                type: 'compare',
                title: 'AfA-Methoden & Rückstellungen',
                columns: [
                  {
                    title: 'Lineare AfA',
                    items: ['AK / Nutzungsdauer', 'Konstanter Betrag pro Jahr', 'Einfach & weit verbreitet'],
                  },
                  {
                    title: 'Degressive AfA',
                    items: ['% vom Restbuchwert', 'Hoher Aufwand am Anfang', 'Später sinkende Beträge'],
                  },
                  {
                    title: 'Rückstellung',
                    items: ['Fremdkapital (Passiva)', 'Höhe/Termin noch ungewiss', 'Aufwand ohne sofortigen Cash-Abfluss'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Eine Fräsmaschine kostet `60.000 €` netto (Nutzungsdauer `5 Jahre`). Vergleiche die Abschreibung der ersten beiden Jahre bei (a) linearer AfA und (b) `30 %` geometrisch-degressiver AfA.',
            steps: [
              '(a) Linear: Jedes Jahr `60.000 / 5 = 12.000 €`. Restbuchwert nach Jahr 1: `48.000 €`, nach Jahr 2: `36.000 €`.',
              '(b) Degressiv (`30 %`): Jahr 1 = `60.000 · 0,30 = 18.000 €` → Restbuchwert Ende Jahr 1 = `42.000 €`.',
              'Jahr 2 (degressiv): `42.000 · 0,30 = 12.600 €` → Restbuchwert Ende Jahr 2 = `29.400 €`.',
            ],
            answer: 'Linear: `12.000 €` / `12.000 €` · Degressiv: `18.000 €` / `12.600 €`.',
          },
          labs: [
            {
              type: 'ledger',
              preset: 'booking',
              mode: 'booking',
              entry: 'Abschreibung an Maschinen 2000',
              ask: 'Buche im Labor Fall 1 (`Abschreibung an Maschinen 2.000 €`) und prüfe danach sofort die Anzeige für Gewinn vs. Cash-Veränderung!',
            },
          ],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              problem: 'Eine Werkstatt kauft eine Anlage für `72.000 €` netto und schreibt sie **linear** über `6 Jahre` ab. Wie hoch ist die jährliche **Abschreibung** in Euro?',
              answer: { type: 'number', value: '12000', tolerance: 1 },
              hints: ['Teile die Anschaffungskosten `72.000 €` durch `6`.'],
              steps: ['`72.000 € / 6 Jahre = 12.000 €/Jahr`'],
            },
            {
              type: 'calc',
              problem: 'Ein Lieferfahrzeug für `50.000 €` wird **geometrisch-degressiv** mit `20 %` pro Jahr abgeschrieben. Wie hoch ist die Abschreibung im **2. Jahr** in Euro?',
              answer: { type: 'number', value: '8000', tolerance: 1 },
              hints: ['Berechne erst den Restbuchwert nach Jahr 1 (`50.000 − 20 % = 40.000 €`), dann davon wieder `20 %`.'],
              steps: ['Jahr 1 AfA: `50.000 · 0,20 = 10.000 €` → Restbuchwert `40.000 €`', 'Jahr 2 AfA: `40.000 · 0,20 = 8.000 €`'],
            },
            {
              type: 'sheet',
              prompt: 'Vervollständige den linearen Abschreibungsplan (`60.000 €` Maschine, `15.000 €` AfA/Jahr): Berechne den Restbuchwert Ende Jahr 1–3 (`D2`, `D3`, `D4`), die Start-Buchwerte (`B3`, `B4`) und die Summe der AfA in `C5`.',
              rows: [
                ['Jahr', 'Start-Buchwert (€)', 'AfA (€)', 'Restbuchwert (€)'],
                ['Jahr 1', '60000', '15000', ''],
                ['Jahr 2', '', '15000', ''],
                ['Jahr 3', '', '15000', ''],
                ['Summe AfA (J1–J3)', '-', '', '-'],
              ],
              expect: {
                D2: '=B2-C2',
                B3: '=D2',
                D3: '=B3-C3',
                B4: '=D3',
                D4: '=B4-C4',
                C5: '=SUMME(C2:C4)',
              },
              hints: ['`D2`: `=B2-C2`, `B3`: `=D2`, `D3`: `=B3-C3`, `B4`: `=D3`, `D4`: `=B4-C4`, `C5`: `=SUMME(C2:C4)`.'],
              explain: 'Die Restbuchwerte sinken von `45.000 €` über `30.000 €` auf `15.000 €`; die kumulierte AfA nach 3 Jahren beträgt `45.000 €`.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jeden Sachverhalt richtig zu: Abschreibung, Rückstellung oder Verbindlichkeit?',
              groups: ['Abschreibung (AfA)', 'Rückstellung', 'Verbindlichkeit'],
              items: [
                { text: 'Planmäßiger Wertverlust einer Fräsmaschine über 8 Jahre', group: 0 },
                { text: 'Geschätzte Garantiekosten für bereits verkaufte E-Bikes', group: 1 },
                { text: 'Eingegangene Lieferantenrechnung über exakt 8.450 €', group: 2 },
                { text: 'Ungewisse Nachzahlung aus einem laufenden Gerichtsprozess', group: 1 },
                { text: 'Fest vereinbartes Bankdarlehen mit festem Tilgungsplan', group: 2 },
              ],
              hints: ['Anlagen-Wertverlust = AfA; unsichere künftige Schuld = Rückstellung; exakte feststehende Schuld = Verbindlichkeit.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Denkfehler in dieser Aussage über Abschreibungen.',
              steps: [
                'Unsere neue Maschine kostete 40.000 € und wird über 4 Jahre linear abgeschrieben.',
                'Im Jahresabschluss buchen wir 10.000 € als „Abschreibung an Maschinen“.',
                'Dadurch verlieren wir am 31. Dezember weitere 10.000 € Bargeld vom Geschäftskonto, weshalb wir die Maschine lieber gar nicht abschreiben sollten.',
              ],
              errorIndex: 2,
              fixes: [
                'Die Abschreibung verursacht **keinen** neuen Cash-Abfluss (das Geld floss schon beim Kauf ab) — sie mindert nur den Buchgewinn und spart sogar Steuern!',
                'Maschinen werden immer über genau 100 Jahre abgeschrieben.',
                'Abschreibungen erhöhen das Bankguthaben direkt um 10.000 €.',
              ],
              correctFix: 0,
              hints: ['Kommt das Konto Bank im Buchungssatz `Abschreibung an Maschinen` überhaupt vor?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sacc-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest 2: Buchungssätze, GuV, AfA & Rückstellungen',
      intro: 'Prüfe deine Buchungs-Sicherheit bei Bestands- und Erfolgskonten, GuV-Abschluss, Abschreibungen und Rückstellungen.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Eine Druckmaschine für `90.000 €` wird linear über `5 Jahre` abgeschrieben. Wie hoch ist die jährliche **Abschreibung** in Euro?',
          answer: { type: 'number', value: '18000', tolerance: 1 },
          hints: ['`90.000 / 5`.'],
          steps: ['`90.000 € / 5 = 18.000 €` pro Jahr'],
        },
        {
          type: 'calc',
          problem: 'In der GuV stehen `310.000 €` Umsatzerlöse gegenüber `145.000 €` Materialaufwand, `95.000 €` Personalaufwand und `20.000 €` Abschreibungen. Berechne den **Jahresüberschuss** in Euro.',
          answer: { type: 'number', value: '50000', tolerance: 1 },
          hints: ['Ziehe alle drei Aufwandsposten (`260.000 €`) vom Umsatz ab.'],
          steps: ['`310.000 − (145.000 + 95.000 + 20.000) = 50.000 €`'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Konto der richtigen Kontenart zu.',
          groups: ['Aktivkonto', 'Passivkonto', 'Aufwandskonto', 'Ertragskonto'],
          items: [
            { text: 'Forderungen aus Lieferungen', group: 0 },
            { text: 'Garantierückstellungen', group: 1 },
            { text: 'Personalaufwand', group: 2 },
            { text: 'Umsatzerlöse', group: 3 },
            { text: 'Abschreibungen auf Sachanlagen', group: 2 },
          ],
          hints: ['Vermögen = Aktiv; Schulden/Rückstellungen = Passiv; Wertverzehr = Aufwand; Erlöse = Ertrag.'],
        },
        {
          type: 'spotError',
          prompt: 'Welcher Fehler steckt in diesem Buchungssatz für bezahlte Geschäftsraummiete (`2.400 €` per Bank)?',
          steps: [
            'Die monatliche Miete für die Werkhalle beträgt 2.400 €.',
            'Der Betrag wird per Dauerauftrag vom Geschäftskonto abgebucht.',
            'Gebucht wird: „Bank an Mietaufwand 2.400 €“.',
          ],
          errorIndex: 2,
          fixes: [
            'Soll und Haben sind vertauscht: Mietaufwand (Aufwand +) gehört ins **Soll**, Bank (Aktiv −) ins **Haben** → **`Mietaufwand an Bank 2.400 €`**.',
            'Miete muss als `Maschinen an Bank` gebucht werden.',
            'Miete ist ein Ertragskonto.',
          ],
          correctFix: 0,
          hints: ['Wo nimmt ein Aufwandskonto zu, wo nimmt Bank ab?'],
        },
        {
          type: 'order',
          prompt: 'Bringe die Schritte der doppelten Buchführung bis zum Jahresabschluss in die richtige Reihenfolge.',
          items: [
            'Eröffnungsbilanz in Bestands-T-Konten auflösen',
            'Laufende Geschäftsfälle nach „Soll an Haben“ buchen',
            'Jahresabschluss-Buchungen (Abschreibungen & Rückstellungen) erfassen',
            'Aufwands- und Ertragskonten in der GuV abschließen und Gewinn ins Eigenkapital übertragen',
            'Schlussbilanz aufstellen und Gleichgewicht (Aktiva = Passiva) prüfen',
          ],
          hints: ['Von der Eröffnungsbilanz über laufende & Abschlussbuchungen zur GuV und schließlich zur Schlussbilanz.'],
        },
      ],
    }),
    project: {
      title: 'Mini-Projekt Stufe 2: Jahresabschluss einer kleinen Werkstatt',
      brief: 'Buche 5 realistische Geschäftsfälle einer Fahrradwerkstatt im Buchungssatz-Format, stelle daraus die GuV auf und erkläre den Unterschied zwischen Gewinn und Bank-Veränderung.',
      steps: [
        'Formuliere die 5 Buchungssätze („Soll an Haben“): (1) Verkauf auf Rechnung `12.000 €`, (2) Materialverbrauch `4.000 €` per Bank, (3) Gehälter `3.500 €` per Bank, (4) Maschinen-AfA `1.500 €`, (5) Bildung Garantierückstellung `500 €`.',
        'Erstelle aus den Erfolgskonten eine übersichtliche GuV und berechne den Jahresüberschuss.',
        'Vergleiche den berechneten Gewinn mit der tatsächlichen Bank-Veränderung und erkläre die Differenz in 3 Sätzen.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Alle 5 Buchungssätze fachlich und in Soll-an-Haben-Form korrekt', points: 4 },
        { criterion: 'GuV korrekt aufgestellt und Jahresüberschuss fehlerfrei berechnet', points: 3 },
        { criterion: 'Unterschied zwischen Gewinn und Bank-Veränderung präzise erklärt (Forderung, AfA, Rückstellung)', points: 3 },
      ],
      solution: `**Jahresabschluss-Praxis: 5 Buchungen, GuV & Cash-Vergleich**

1. **Buchungssätze:**
   - (1) \`Forderungen an Umsatz 12.000 €\`
   - (2) \`Materialaufwand an Bank 4.000 €\`
   - (3) \`Personalaufwand an Bank 3.500 €\`
   - (4) \`Abschreibung an Maschinen 1.500 €\`
   - (5) \`Garantieaufwand an Rückstellungen 500 €\`
2. **GuV:**
   - Erträge: \`12.000 €\`
   - Aufwendungen: \`4.000 + 3.500 + 1.500 + 500 = 9.500 €\`
   - **Gewinn (Jahresüberschuss): \`2.500 €\`**
3. **Gewinn vs. Bank-Veränderung:**
   - Bank-Veränderung: \`−4.000 − 3.500 = −7.500 €\`.
   - Obwohl die Werkstatt \`+2.500 €\` Gewinn erzielt hat, sank der Kontostand um \`7.500 €\` (Differenz \`10.000 €\`): Die \`12.000 €\` Umsatz stehen noch als unbezahlte Forderung aus (\`−12.000 €\` Cash), während AfA (\`1.500 €\`) und Rückstellung (\`500 €\`) zwar den Gewinn minderten, aber noch keinen Cent Cash kosteten (\`+2.000 €\` gegenüber Gewinn).`,
    },
  };

  /* ==========================================================================
     STUFE 3: KOSTENRECHNUNG, KALKULATION & CASHFLOW
     ========================================================================== */
  const s3: Stage = {
    id: 'sacc-st3',
    name: 'Stufe 3: Kostenrechnung, Kalkulation & Cashflow',
    goal: 'Break-Even-Point berechnen, Preise mit Marge, Aufschlag und DACH-Mehrwertsteuer fehlerfrei kalkulieren und Cashflow-Fallen rechtzeitig steuern.',
    sheet: `# Buchhaltung & BWL Stufe 3 – Spickzettel

- **Fixkosten vs. variable Kosten:** **Fixkosten** ($K_{fix}$, z. B. Miete, Grundgehälter) fallen unabhängig von der Stückzahl an; **variable Kosten** ($k_v$, z. B. Material, Verpackung) wachsen mit jedem verkauften Stück.
- **Deckungsbeitrag & Break-Even:**
  - \`Stückdeckungsbeitrag: db = p − k_v\`
  - \`Break-Even-Menge (Gewinnschwelle): x_BE = K_fix / db\`
  - \`Gewinn: G(x) = x · (p − k_v) − K_fix\`
- **Aufschlag vs. Marge (Handelsspanne):**
  - \`Aufschlag = (Gewinn / Einkaufspreis) · 100 %\` (Basis = EK!)
  - \`Marge / Handelsspanne = (Gewinn / Netto-Verkaufspreis) · 100 %\` (Basis = VK!) → \`50 %\` Aufschlag entsprechen nur \`33,33 %\` Marge!
- **Mehrwertsteuer im DACH-Raum (durchlaufender Posten):**
  - **DE:** \`19 %\` (ermäßigt \`7 %\`) · **AT:** \`20 %\` (\`10 %\`) · **CH:** \`8,1 %\` (\`2,6 %\`).
  - *Brutto → Netto:* Immer durch \`(1 + MwSt-Satz)\` teilen (z. B. \`Brutto / 1,19\` in DE), niemals einfach 19 % vom Brutto abziehen!
  - *Zahllast:* \`Umsatzsteuer (aus Verkäufen) − Vorsteuer (aus Einkäufen)\`.
- **Cashflow:** \`Operativer CF ≈ Gewinn + AfA + ΔRückstellungen − ΔForderungen − ΔVorräte + ΔVerbindlichkeiten\` · \`Free Cashflow = Operativer CF − Investitionen (CapEx)\`.`,
    lessons: [
      /* ----------------------------------------------------------------------
         LEKTION 7: Fixkosten, variable Kosten, Deckungsbeitrag & Break-Even
         ---------------------------------------------------------------------- */
      {
        id: 'sacc-l7',
        title: 'Fixkosten, variable Kosten, Deckungsbeitrag & Break-Even-Point',
        goal: 'Kosten sauber trennen, Stückdeckungsbeitrag und Gewinnschwelle (Break-Even) berechnen und Gewinnhebel per Regler-Mission austarieren.',
        set: makeSet('sacc-l7-set', now, {
          kind: 'general',
          topic: 'Kostenrechnung, Deckungsbeitrag & Break-Even',
          intro: 'Ab dem wievielten verkauften Stück schreibst du endlich schwarze Zahlen? Die Deckungsbeitragsrechnung gibt die glasklare Antwort.',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: 'Gewinnschwelle für das neue Helm-Zubehör',
            role: 'Produktmanager/in',
            setting: 'Bergstrom Bikes plant einen smarten Fahrradhelm (`80 €` Verkaufspreis, `30 €` variable Herstellkosten, `24.000 €` monatliche Fixkosten).',
            goal: 'Bestimme die Break-Even-Menge und finde im Regler-Simulator eine Preis-Mengen-Kombination mit mindestens `10.000 €` Monatsgewinn.',
          },
          glossary: [
            { term: 'Fixkosten (K_fix)', def: 'Kosten, die kurzfristig unabhängig von der produzierten Menge anfallen (z. B. Hallenmiete, Versicherungen).' },
            { term: 'Stückdeckungsbeitrag (db)', def: 'Beitrag jedes verkauften Stücks zur Deckung der Fixkosten: `db = Verkaufspreis p − variable Stückkosten k_v`.' },
            { term: 'Break-Even-Point', def: 'Gewinnschwelle: Exakte Absatzmenge, ab der Erlöse = Gesamtkosten (`Gewinn = 0`) gilt: `x_BE = K_fix / db`.' },
          ],
          hook: {
            title: 'Wann fängt das Geldverdienen an?',
            text: 'Ein Foodtruck zahlt `1.200 €` Standmiete für ein Festival-Wochenende (Fixkosten). Jeder Burger kostet `4 €` an Zutaten und wird für `10 €` verkauft — also bleiben `6 €` pro Burger übrig. Wie viele Burger müssen verkauft werden, bis die Miete exakt bezahlt ist?',
            check: {
              type: 'choice',
              q: 'Bei wie vielen Burgern erreicht der Foodtruck die Gewinnschwelle (Break-Even)?',
              options: ['`200` Burger', '`120` Burger', '`300` Burger'],
              correct: 0,
              why: 'Pro Burger bleiben `10 − 4 = 6 €` Deckungsbeitrag übrig → `1.200 € / 6 € = 200 Burger`!',
            },
          },
          bites: [
            {
              title: 'Fixkosten vs. variable Kosten: Was wächst mit jedem Stück?',
              text: 'In der Kostenrechnung trennen wir Kosten nach ihrem Verhalten bei Mengenänderungen. **Fixkosten** ($K_{fix}$) fallen auch dann an, wenn kein einziges Produkt verkauft wird — etwa Miete, Grundgehälter, Versicherungen oder lineare Abschreibungen. **Variable Kosten** ($k_v$ pro Stück) entstehen erst mit der Produktion: Rohstoffe, Verpackung, Versandporto oder Stückprovisionen. Die **Gesamtkostenfunktion** lautet daher linear: `K(x) = K_fix + k_v · x`.',
              analogy: 'Beim Auto sind Kfz-Steuer und Versicherung fix; Sprit und Reifenabrieb sind variabel pro Kilometer.',
              takeaway: 'Fixkosten bleiben konstant; variable Kosten steigen proportional zur Absatzmenge.',
              check: {
                type: 'tf',
                statement: 'Die monatliche Hallenmiete ist typischerweise ein Fixkostenblock, während das Rohmaterial pro gefertigtem Produkt zu den variablen Kosten zählt.',
                answer: true,
                why: 'Genau! Miete fällt unabhängig von der Stückzahl an, Material wächst Stück für Stück mit.',
              },
            },
            {
              title: 'Stückdeckungsbeitrag: Was wirklich zum Decken der Fixkosten bleibt',
              text: 'Ein häufiger Anfängerfehler ist zu glauben, dass der gesamte Verkaufspreis die Fixkosten bezahlt. Falsch! Zuerst müssen von jedem verkauften Stück seine eigenen variablen Kosten abgezogen werden. Erst die Differenz — der **Stückdeckungsbeitrag** `db = p − k_v` — steht zur Deckung der Fixkosten und danach für den Gewinn bereit. Multipliziert mit der Menge `x` ergibt sich der Gesamtdeckungsbeitrag `DB = x · db` und der Gewinn `G(x) = x · (p − k_v) − K_fix`.',
              figure: 0,
              takeaway: '`db = p − k_v` ist der echte Motor des Unternehmens — ohne positiven `db` vergrößert mehr Umsatz nur den Verlust!',
              check: {
                type: 'choice',
                q: 'Ein Produkt kostet `80 €` netto im Verkauf und verursacht `30 €` variable Kosten pro Stück. Wie hoch ist der Stückdeckungsbeitrag `db`?',
                options: ['`50 €`', '`80 €`', '`110 €`'],
                correct: 0,
                why: '`db = 80 € − 30 € = 50 €` pro verkauftem Stück.',
              },
            },
            {
              title: 'Break-Even-Point (Gewinnschwelle) & Zielgewinn berechnen',
              text: 'Am **Break-Even-Point** gilt `Erlös = Gesamtkosten`, also `Gewinn = 0`: `x · (p − k_v) = K_fix`. Nach `x` aufgelöst ergibt sich die wichtigste Formel der BWL-Kalkulation: **`x_BE = K_fix / (p − k_v) = K_fix / db`**. Willst du zusätzlich einen festen **Zielgewinn** `G_ziel` erreichen, addierst du ihn einfach oben im Zähler dazu: `x_ziel = (K_fix + G_ziel) / db`.',
              labIndex: 0,
              takeaway: 'Break-Even = `Fixkosten / Stückdeckungsbeitrag` — ab Stück `x_BE + 1` wird jedes `db` zu reinem Gewinn!',
              check: {
                type: 'choice',
                q: 'Die monatlichen Fixkosten betragen `24.000 €`, der Stückdeckungsbeitrag `db = 50 €`. Wo liegt die Break-Even-Menge?',
                options: ['`480` Stück', '`300` Stück', '`800` Stück'],
                correct: 0,
                why: '`24.000 € / 50 € = 480` Stück — ab Stück 481 macht die Firma Gewinn!',
              },
            },
          ],
          figures: [
            {
              caption: 'Break-Even-Diagramm: Bei 480 Stück schneidet die Erlöskurve (80·x) die Gesamtkosten (24.000 + 30·x) bei 38.400 €.',
              diagram: {
                type: 'plot',
                title: 'Break-Even-Analyse: Erlös vs. Gesamtkosten',
                x: { label: 'Menge x (Stück)', min: 0, max: 800 },
                y: { label: 'Euro (€)', min: 0, max: 65000 },
                functions: [
                  { label: 'Erlös E(x) = 80·x', expr: '80*x' },
                  { label: 'Kosten K(x) = 24000 + 30·x', expr: '24000 + 30*x' },
                ],
                points: [{ x: 480, label: 'Break-Even (480 | 38.400 €)' }],
              },
            },
          ],
          example: {
            problem: 'Für den smarten Fahrradhelm gelten `p = 80 €`, `k_v = 30 €` und `K_fix = 24.000 €`. Berechne (a) die Break-Even-Menge und (b) die nötige Menge für `6.000 €` Monatsgewinn.',
            steps: [
              'Stückdeckungsbeitrag: `db = 80 € − 30 € = 50 €`',
              '(a) Break-Even-Menge: `x_BE = 24.000 / 50 = 480` Stück (Break-Even-Umsatz: `480 · 80 € = 38.400 €`)',
              '(b) Zielgewinn-Menge: `x_ziel = (24.000 + 6.000) / 50 = 30.000 / 50 = 600` Stück',
            ],
            answer: 'Break-Even bei `480` Stück; `6.000 €` Gewinn ab `600` Stück.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Deckungsbeitrags- & Gewinn-Simulator',
              expr: 'x * (p - kv) - kf',
              vars: [
                { name: 'x', label: 'Absatzmenge', min: 0, max: 1000, step: 20, value: 480, unit: 'Stk' },
                { name: 'p', label: 'Verkaufspreis', min: 40, max: 150, step: 5, value: 80, unit: '€' },
                { name: 'kv', label: 'Variable Kosten', min: 10, max: 80, step: 5, value: 30, unit: '€' },
                { name: 'kf', label: 'Fixkosten', min: 5000, max: 50000, step: 1000, value: 24000, unit: '€' },
              ],
              result: { label: 'Operativer Gewinn', unit: '€' },
              ask: 'Teste, wie viel stärker eine Preiserhöhung um +10 % wirkt als eine Mengensteigerung um +10 %!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Kostenart richtig ein: Fixkosten oder variable Kosten?',
              groups: ['Fixkosten (mengenunabhängig)', 'Variable Kosten (mengenabhängig)'],
              items: [
                { text: 'Monatliche Miete der Produktionshalle', group: 0 },
                { text: 'Verpackungskartons pro versendetem Produkt', group: 1 },
                { text: 'Gehalt der Geschäftsführung', group: 0 },
                { text: 'Rohstoffe und Akkus je produziertem E-Bike', group: 1 },
                { text: 'Gebäude- und Haftpflichtversicherung', group: 0 },
              ],
              hints: ['Fällt die Position auch bei 0 verkauften Stück an? Dann ist sie fix.'],
            },
            {
              type: 'calc',
              problem: 'Ein Produkt wird für `95 €` netto verkauft; die variablen Stückkosten liegen bei `55 €`. Berechne den **Stückdeckungsbeitrag** in Euro.',
              answer: { type: 'number', value: '40', tolerance: 0.1 },
              hints: ['`db = p − k_v`.'],
              steps: ['`db = 95 € − 55 € = 40 €`'],
            },
            {
              type: 'calc',
              problem: 'Die monatlichen Fixkosten betragen `36.000 €`, der Stückdeckungsbeitrag liegt bei `40 €`. Wie viele Stück müssen bis zum **Break-Even-Point** verkauft werden?',
              answer: { type: 'number', value: '900', tolerance: 1 },
              hints: ['Teile die Fixkosten durch den Stückdeckungsbeitrag (`36.000 / 40`).'],
              steps: ['`x_BE = 36.000 / 40 = 900` Stück'],
            },
            {
              type: 'tune',
              prompt: 'Steuere Preis `p`, variable Kosten `kv`, Absatzmenge `x` und Fixkosten `kf` so, dass das Produkt mindestens `+10.000 €` Monatsgewinn erwirtschaftet!',
              expr: 'x * (p - kv) - kf',
              vars: [
                { name: 'p', label: 'Verkaufspreis p', min: 40, max: 120, step: 5, init: 60, unit: '€' },
                { name: 'kv', label: 'Variable Kosten kv', min: 20, max: 60, step: 5, init: 40, unit: '€' },
                { name: 'x', label: 'Absatzmenge x', min: 100, max: 1000, step: 50, init: 400, unit: 'Stk' },
                { name: 'kf', label: 'Fixkosten kf', min: 10000, max: 30000, step: 2000, init: 20000, unit: '€' },
              ],
              result: { label: 'Monatsgewinn', unit: '€' },
              plot: { xVar: 'x', min: 100, max: 1000 },
              goal: { kind: 'above', value: 10000, claim: 'Mindestens +10.000 € Monatsgewinn erreichen' },
              predictFirst: {
                q: 'Welcher Hebel steigert den Gewinn pro zusätzlichem Stück am direktesten, ohne mehr Ware zu produzieren?',
                options: [
                  'Ein höherer Stückdeckungsbeitrag (höherer Preis p oder niedrigere variable Kosten kv)',
                  'Höhere Fixkosten',
                  'Verkauf unterhalb der variablen Stückkosten',
                ],
                correct: 0,
              },
              hints: ['Beim Start (`db = 20 €`, `x = 400`) entsteht ein Verlust von `−12.000 €`. Erhöhe `p` oder `x` bzw. senke `kv` / `kf`!'],
              explain: 'Sobald `x · (p − kv) ≥ kf + 10.000 €` gilt (z. B. `p = 80 €`, `kv = 30 €`, `x = 600`, `kf = 20.000 €`), ist das Gewinnziel erreicht.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den klassischen Rechenfehler in dieser Break-Even-Kalkulation.',
              steps: [
                'Unsere monatlichen Fixkosten liegen bei 20.000 €.',
                'Jeder verkaufte Rucksack bringt 100 € Preis bei 60 € variablen Einkaufs- und Versandkosten.',
                'Also brauchen wir für den Break-Even genau 20.000 € / 100 € = 200 Rucksäcke.',
              ],
              errorIndex: 2,
              fixes: [
                'Es darf nicht durch den Verkaufspreis (`100 €`), sondern nur durch den **Stückdeckungsbeitrag** (`100 − 60 = 40 €`) geteilt werden → richtig sind `20.000 / 40 = 500` Rucksäcke!',
                'Fixkosten müssen mit den variablen Kosten multipliziert werden.',
                'Bei 60 € variablen Kosten ist kein Break-Even möglich.',
              ],
              correctFix: 0,
              hints: ['Wie viel Euro bleiben nach Abzug der 60 € variablen Kosten pro Rucksack wirklich übrig?'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 8: Preiskalkulation, Marge vs. Aufschlag & Mehrwertsteuer
         ---------------------------------------------------------------------- */
      {
        id: 'sacc-l8',
        title: 'Preiskalkulation, Marge vs. Aufschlag & Mehrwertsteuer (DE 19 % / AT 20 % / CH 8,1 %)',
        goal: 'Handelskalkulation im Spreadsheet erstellen, Marge und Aufschlag sicher trennen und Brutto/Netto sowie Umsatzsteuer-Zahllast im DACH-Raum exakt rechnen.',
        set: makeSet('sacc-l8-set', now, {
          kind: 'general',
          topic: 'Preiskalkulation, Marge & Mehrwertsteuer',
          intro: '„50 % Aufschlag drauf und bei 20 % Rabatt habe ich noch 30 % Marge“ — genau an solchen Rechenfehlern scheitern tausende Händler. Zeit für glasklare Kalkulation!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Preisliste für DE, AT & CH kalkulieren',
            role: 'Einkaufs- & Pricing-Manager/in',
            setting: 'Bergstrom Bikes vertreibt Zubehör in Deutschland (`19 %` MwSt), Österreich (`20 %`) und der Schweiz (`8,1 %`). Eine fehlerhafte Kalkulation hat die Marge verhagelt.',
            goal: 'Baue die komplette Handelskalkulation im Tabellenblatt, berechne die USt-Zahllast und decke die Brutto-Netto-Falle auf.',
          },
          glossary: [
            { term: 'Kalkulationsaufschlag', def: 'Prozentualer Aufschlag auf den **Einkaufspreis/Selbstkosten**: `(VK_netto − EK) / EK · 100 %`.' },
            { term: 'Handelsspanne (Marge)', def: 'Prozentualer Gewinnanteil am **Netto-Verkaufspreis**: `(VK_netto − EK) / VK_netto · 100 %`.' },
            { term: 'USt-Zahllast', def: 'Betrag, den ein Unternehmen ans Finanzamt abführt: `vereinnahmte Umsatzsteuer − bezahlte Vorsteuer`.' },
          ],
          hook: {
            title: 'Die 100-€-Falle: Aufschlag vs. Marge',
            text: 'Du kaufst einen Fahrradcomputer für `60 €` netto ein und schlägst **50 % Aufschlag** drauf → Netto-Verkaufspreis `90 €` (`30 €` Rohgewinn). Wie hoch ist deine **Marge (Handelsspanne)** bezogen auf den Verkaufspreis?',
            check: {
              type: 'choice',
              q: 'Wie hoch ist die Handelsspanne (Marge) bei `60 €` Einkauf und `90 €` Netto-Verkauf?',
              options: ['`33,33 %` (`30 / 90`)', '`50 %` (`30 / 60`)', '`66,67 %`'],
              correct: 0,
              why: 'Die Marge teilt immer durch den **Verkaufspreis** (`30 / 90 = 33,33 %`)! `50 %` ist der Aufschlag auf den Einkaufspreis.',
            },
          },
          bites: [
            {
              title: 'Aufschlag vs. Marge: Nie wieder die Basis verwechseln!',
              text: 'Die häufigste Verwechslung im Handel: Der **Aufschlag (Markup)** bezieht den Rohgewinn auf den **Einkaufspreis** (`(VK − EK) / EK`), während die **Marge (Handelsspanne)** denselben Eurobetrag auf den **Netto-Verkaufspreis** bezieht (`(VK − EK) / VK`). Da der Verkaufspreis größer ist als der Einkaufspreis, ist die Marge *immer kleiner* als der Aufschlag: Aus `100 %` Aufschlag (Preis verdoppelt) werden exakt `50 %` Marge; aus `50 %` Aufschlag nur `33,33 %` Marge!',
              contrast: {
                myth: '„Ich habe 50 % aufgeschlagen — wenn ich im Sale 40 % Rabatt gebe, mache ich immer noch 10 % Gewinn!“',
                reality: 'Bei `60 €` EK + `50 %` = `90 €` VK führen `40 %` Rabatt auf `90 €` zu einem Verkaufspreis von **`54 €`** — du machst **`6 €` Verlust pro Stück**!',
                why: 'Aufschlag bezieht sich auf den kleineren Einkaufspreis, Rabatt auf den größeren Verkaufspreis.',
              },
              takeaway: 'Aufschlag misst vom Einkauf nach oben; Marge & Rabatt messen vom Verkaufspreis nach unten!',
              check: {
                type: 'choice',
                q: 'Ein Händler verdoppelt seinen Einkaufspreis (`50 €` EK → `100 €` Netto-VK, also `100 %` Aufschlag). Wie hoch ist seine Marge?',
                options: ['`50 %`', '`100 %`', '`200 %`'],
                correct: 0,
                why: 'Rohgewinn `50 €` geteilt durch Verkaufspreis `100 €` = `50 %` Marge.',
              },
            },
            {
              title: 'Die Handelskalkulation Schritt für Schritt',
              text: 'Eine saubere Vorwärtskalkulation führt in klaren Stufen vom Einkauf zum Ladenpreis: **(1) Bezugspreis** (Einkauf + Bezugskosten) + **(2) Handlungskostenzuschlag** (Miete, Personal, Verwaltung) = **(3) Selbstkosten**. Darauf kommt der **(4) Gewinnzuschlag** = **(5) Netto-Verkaufspreis**. Ganz am Ende addierst du die jeweilige **(6) Mehrwertsteuer** → **Brutto-Verkaufspreis** (Endkundenpreis).',
              labIndex: 0,
              takeaway: 'Bezugspreis → + Handlungskosten = Selbstkosten → + Gewinn = Netto-VK → + MwSt = Brutto-VK.',
              check: {
                type: 'tf',
                statement: 'Die Mehrwertsteuer wird erst ganz am Ende auf den fertigen Netto-Verkaufspreis aufgeschlagen und ist kein eigener Gewinn des Händlers.',
                answer: true,
                why: 'Stimmt! Unternehmen kalkulieren intern immer netto; die Mehrwertsteuer gehört dem Staat.',
              },
            },
            {
              title: 'Mehrwertsteuer im DACH-Raum & die Brutto-Netto-Falle',
              text: 'Die **Mehrwertsteuer (Umsatzsteuer)** ist für regelbesteuerte Unternehmen ein **durchlaufender Posten**: Aus Verkäufen vereinnahmst du *Umsatzsteuer*, auf eigene Einkäufe zahlst du *Vorsteuer* — ans Finanzamt überweist du nur die Differenz (**`Zahllast = Umsatzsteuer − Vorsteuer`**). Die Normalsätze im DACH-Raum: **DE `19 %`** (ermäßigt `7 %`), **AT `20 %`** (`10 %`), **CH `8,1 %`** (`2,6 %`). Achtung bei der Rückrechnung von Brutto auf Netto: **`Netto = Brutto / (1 + Satz)`** — bei `119 €` brutto in DE teilst du durch `1,19` (= `100 €` netto), ziehst aber *niemals* `19 %` von `119 €` ab!',
              figure: 0,
              takeaway: 'Brutto → Netto immer durch `1,19` (DE), `1,20` (AT) bzw. `1,081` (CH) teilen!',
              check: {
                type: 'choice',
                q: 'Ein Produkt kostet in Österreich `120 €` **brutto** (inkl. `20 %` USt). Wie hoch ist der Netto-Betrag?',
                options: ['`100 €` (`120 / 1,20`)', '`96 €` (`120 · 0,80`)', '`104 €`'],
                correct: 0,
                why: '`120 €` entsprechen `120 %` → `120 / 1,20 = 100 €` netto + `20 €` USt = `120 €` brutto!',
              },
            },
          ],
          figures: [
            {
              caption: 'Umsatzsteuersätze und Rückrechnungsfaktoren im DACH-Raum.',
              diagram: {
                type: 'table',
                title: 'Mehrwertsteuer im DACH-Raum',
                headers: ['Land', 'Normalsatz', 'Ermäßigt', 'Brutto → Netto'],
                rows: [
                  ['Deutschland (DE)', '19 %', '7 %', 'Brutto / 1,19'],
                  ['Österreich (AT)', '20 %', '10 %', 'Brutto / 1,20'],
                  ['Schweiz (CH)', '8,1 %', '2,6 %', 'Brutto / 1,081'],
                ],
              },
            },
          ],
          example: {
            problem: 'Bezugspreis `80 €`, Handlungskosten `25 %`, Gewinnaufschlag `20 %`, deutsche MwSt `19 %`. Berechne Selbstkosten, Netto-VK und Brutto-VK.',
            steps: [
              'Handlungskosten: `80 € · 0,25 = 20 €` → Selbstkosten = `80 + 20 = 100 €`',
              'Gewinnaufschlag: `100 € · 0,20 = 20 €` → Netto-Verkaufspreis = `100 + 20 = 120 €`',
              'Umsatzsteuer (19 %): `120 € · 0,19 = 22,80 €`',
              'Brutto-Verkaufspreis: `120 + 22,80 = 142,80 €`',
            ],
            answer: 'Selbstkosten `100 €`, Netto-VK `120 €`, Brutto-VK `142,80 €`.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Brutto-Verkaufspreis-Rechner (DE/AT/CH)',
              expr: 'ek * (1 + a / 100) * (1 + ust / 100)',
              vars: [
                { name: 'ek', label: 'Selbstkosten (netto)', min: 10, max: 500, step: 10, value: 100, unit: '€' },
                { name: 'a', label: 'Gewinnaufschlag', min: 5, max: 150, step: 5, value: 20, unit: '%' },
                { name: 'ust', label: 'MwSt-Satz (DACH)', min: 2, max: 25, step: 0.1, value: 19, unit: '%' },
              ],
              result: { label: 'Brutto-Ladenpreis', unit: '€' },
              ask: 'Vergleiche den Bruttopreis derselben Ware (`100 €` Selbstkosten, `20 %` Gewinn) in CH (`8,1 %`), DE (`19 %`) und AT (`20 %`)!',
            },
          ],
          tasks: [
            {
              type: 'calc',
              afterBite: 2,
              problem: 'Ein Endkunde in Deutschland zahlt `238 €` **brutto** (inklusive `19 %` Mehrwertsteuer). Wie hoch ist der **Netto-Verkaufspreis** in Euro?',
              answer: { type: 'number', value: '200', tolerance: 0.1 },
              hints: ['Teile durch `1,19` (nicht `19 %` abziehen!).'],
              steps: ['`238 € / 1,19 = 200 €` netto (darin enthalten: `38 €` MwSt)'],
            },
            {
              type: 'calc',
              problem: 'Im Quartal vereinnahmt ein Unternehmen `9.500 €` Umsatzsteuer aus Kundenrechnungen und zahlt `3.800 €` Vorsteuer auf eigene Lieferantenrechnungen. Wie hoch ist die **USt-Zahllast** ans Finanzamt in Euro?',
              answer: { type: 'number', value: '5700', tolerance: 1 },
              hints: ['`Zahllast = Umsatzsteuer − Vorsteuer`.'],
              steps: ['`9.500 € − 3.800 € = 5.700 €`'],
            },
            {
              type: 'sheet',
              prompt: 'Erstelle die Handelskalkulation (DE `19 %` MwSt) im Tabellenblatt: Berechne Handlungskosten (`B3`), Selbstkosten (`B4`), Gewinn (`B5`), Netto-VK (`B6`), MwSt (`B7`) und Brutto-VK (`B8`).',
              rows: [
                ['Kalkulationsschritt', 'Wert (€)'],
                ['Bezugspreis (Einkauf)', '80'],
                ['Handlungskosten (25 % auf Bezugspreis)', ''],
                ['Selbstkosten', ''],
                ['Gewinnaufschlag (20 % auf Selbstkosten)', ''],
                ['Netto-Verkaufspreis', ''],
                ['Umsatzsteuer (19 % DE)', ''],
                ['Brutto-Verkaufspreis', ''],
              ],
              expect: {
                B3: '=B2*0.25',
                B4: '=B2+B3',
                B5: '=B4*0.2',
                B6: '=B4+B5',
                B7: '=B6*0.19',
                B8: '=B6+B7',
              },
              hints: ['`B3`: `=B2*0,25`, `B4`: `=B2+B3`, `B5`: `=B4*0,2`, `B6`: `=B4+B5`, `B7`: `=B6*0,19`, `B8`: `=B6+B7`.'],
              explain: 'Selbstkosten `100 €`, Netto-VK `120 €`, MwSt `22,80 €`, Brutto-VK `142,80 €`.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den Rechenfehler beim Herausschälen der österreichischen Mehrwertsteuer (`20 %`).',
              steps: [
                'Auf der Kassenquittung aus Wien steht ein Endpreis von 240 € brutto inklusive 20 % USt.',
                'Für die Buchhaltung brauche ich den enthaltenen Umsatzsteuerbetrag und den Netto-Erlös.',
                'Ich rechne einfach 20 % von 240 € = 48 € Umsatzsteuer und erhalte 192 € Netto.',
              ],
              errorIndex: 2,
              fixes: [
                'Falscher Grundwert! `240 €` sind `120 %`, nicht `100 %`. Richtig ist `Netto = 240 / 1,20 = 200 €` und `USt = 40 €`!',
                'In Österreich gibt es keine Mehrwertsteuer.',
                'Man muss `240 €` mit `1,20` multiplizieren.',
              ],
              correctFix: 0,
              hints: ['Rechne die Probe: Sind `192 € + 20 %` wieder `240 €`? (`192 · 1,20 = 230,40 €`!)'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Aussage dem richtigen Begriff zu.',
              groups: ['Aufschlag', 'Marge (Handelsspanne)', 'Vorsteuer', 'Umsatzsteuer'],
              items: [
                { text: 'Prozentualer Zuschlag bezogen auf den Einkaufspreis', group: 0 },
                { text: 'Rohgewinn geteilt durch den Netto-Verkaufspreis', group: 1 },
                { text: 'MwSt auf Eingangsrechnungen, die vom Finanzamt erstattet/verrechnet wird', group: 2 },
                { text: 'MwSt auf Ausgangsrechnungen an Kunden, die ans Finanzamt abzuführen ist', group: 3 },
              ],
              hints: ['EK-Basis = Aufschlag; VK-Basis = Marge; Einkauf-MwSt = Vorsteuer; Verkauf-MwSt = Umsatzsteuer.'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 9: Cashflow vs. Gewinn
         ---------------------------------------------------------------------- */
      {
        id: 'sacc-l9',
        title: 'Cashflow vs. Gewinn: Warum profitable Firmen trotzdem pleitegehen können',
        goal: 'Indirekten operativen Cashflow und Free Cashflow im Spreadsheet berechnen, Zahlungsflüsse nach Bereichen ordnen und eine akute Liquiditätskrise im Szenario meistern.',
        set: makeSet('sacc-l9-set', now, {
          kind: 'general',
          topic: 'Cashflow, Free Cashflow & Liquiditätssteuerung',
          intro: '„Umsatz ist Eitelkeit, Gewinn ist Vernunft, Cash ist Realität.“ Viele stark wachsende Firmen gehen nicht an Verlusten pleite, sondern an leerem Bankkonto!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Wachstumsfalle bei Bergstrom Bikes',
            role: 'CFO / Finanzleitung',
            setting: 'Bergstrom Bikes verdoppelt den Umsatz und feiert einen Rekordgewinn — doch 60-Tage-Zahlungsziele der Großkunden und ein prall volles Lager leeren das Konto dramatisch.',
            goal: 'Rechne den Gewinn im Spreadsheet in Operativen und Free Cashflow um und rette im Szenario die Zahlungsfähigkeit!',
          },
          glossary: [
            { term: 'Operativer Cashflow', def: 'Echter Zahlungsmittelüberschuss aus dem laufenden Tagesgeschäft (Kern-Innenfinanzierung).' },
            { term: 'Free Cashflow (FCF)', def: 'Frei verfügbarer Geldzufluss nach notwendigen Investitionen: `Operativer Cashflow − Investitionen (CapEx)`.' },
            { term: 'Working-Capital-Falle', def: 'Wenn schnell steigende Kundenforderungen und Lagerbestände mehr Bargeld binden, als der Gewinn hereinspült.' },
          ],
          hook: {
            title: 'Rekordgewinn — und trotzdem droht die Insolvenz?',
            text: 'Ein Großhändler kauft Ware für `100.000 €` gegen sofortige Vorkasse ein und verkauft sie sofort mit `30.000 €` Gewinn für `130.000 €` weiter — gewährt dem Kunden aber **90 Tage Zahlungsziel**. Wie stehen Gewinn und Bankkonto nach diesem Monat da?',
            check: {
              type: 'choice',
              q: 'Was zeigen GuV (Gewinn) und Bankkonto am Monatsende?',
              options: [
                'Gewinn `+30.000 €`, aber Bankkonto `−100.000 €` (akute Liquiditätslücke!)',
                'Gewinn `+30.000 €` und Bankkonto `+30.000 €`',
                'Gewinn `−100.000 €` und Bankkonto `+130.000 €`',
              ],
              correct: 0,
              why: 'Der Gewinn steht auf dem Papier, doch das Geld für die Vorfinanzierung fehlt sofort auf der Bank!',
            },
          },
          bites: [
            {
              title: 'Warum Gewinn ≠ Cash: Die drei größten Treiber',
              text: 'Zwischen dem Buchgewinn in der GuV und dem echten Geldfluss (**Cashflow**) klaffen oft zehntausende Euro Differenz. Die drei Hauptgründe: **(1) Nicht zahlungswirksame Aufwendungen** wie Abschreibungen und Rückstellungen drücken den Gewinn, kosten aber keinen Euro Cash. **(2) Zahlungsziele & Lageraufbau** (steigende Forderungen und Vorräte) fressen Cash, ohne den Gewinn zu mindern. **(3) Investitionen & Kredittilgungen** ziehen viel Geld vom Konto ab, erscheinen aber gar nicht (oder nur über Jahre verteilt) in der GuV!',
              analogy: 'Gewinn ist dein Punktestand auf der Anzeigetafel — Cash ist der Sauerstoff, ohne den der Spieler sofort umkippt.',
              takeaway: 'Ein Unternehmen geht nicht an einem Jahresverlust sofort pleite, sondern in dem Moment, in dem fällige Rechnungen nicht mehr bezahlt werden können.',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Steigen die offenen Kundenforderungen innerhalb eines Jahres stark an, bindet das Liquidität und verschlechtert den operativen Cashflow.',
                answer: true,
                why: 'Genau! Offene Forderungen sind bereits als Gewinn gebucht, aber noch nicht als Geld auf dem Konto.',
              },
            },
            {
              title: 'Der indirekte Operative Cashflow: Vom Gewinn zum echten Geldfluss',
              text: 'In der Praxis leitet man den **Operativen Cashflow** meist *indirekt* vom Jahresüberschuss ab: Man korrigiert alle nicht-zahlungswirksamen Posten und das Umlaufvermögen: **`Operativer CF = Jahresüberschuss + Abschreibungen + ΔRückstellungen − ΔForderungen − ΔVorräte + ΔVerbindlichkeiten`**. Merkregel: Steigendes Umlaufvermögen (Forderungen/Lager) **kostet Cash (−)**; steigende Lieferantenschulden (später zahlen) **schonen Cash (+)**.',
              figure: 0,
              takeaway: 'AfA addieren (+), Forderungs- & Lageraufbau abziehen (−), Lieferantenkredite addieren (+).',
              check: {
                type: 'choice',
                q: 'Gewinn `40.000 €`, Abschreibungen `+15.000 €`, Anstieg der Forderungen `−25.000 €`. Wie hoch ist der Operative Cashflow?',
                options: ['`30.000 €`', '`50.000 €`', '`80.000 €`'],
                correct: 0,
                why: '`40.000 + 15.000 − 25.000 = 30.000 €`.',
              },
            },
            {
              title: 'Die 3 Cashflow-Bereiche & der Free Cashflow (FCF)',
              text: 'Eine vollständige Kapitalflussrechnung trennt drei Geldströme: **(1) Operativer Cashflow** (Tagesgeschäft — sollte dauerhaft positiv sein!), **(2) Investitions-Cashflow** (Kauf/Verkauf von Maschinen, Software, Gebäuden — bei wachsenden Firmen meist negativ) und **(3) Finanzierungs-Cashflow** (Kreditaufnahme, Tilgung, Eigenkapitaleinlagen, Dividenden). Zieht man vom Operativen Cashflow die Investitionen (CapEx) ab, erhält man den **Free Cashflow (`FCF = Operativer CF − CapEx`)** — das wirklich frei verfügbare Geld für Schuldentilgung, Rücklagen oder Ausschüttungen.',
              takeaway: 'Free Cashflow = Operativer Cashflow minus Investitionen — die härteste Wahrheitszahl jeder Firma.',
              check: {
                type: 'choice',
                q: 'Operativer Cashflow `+90.000 €`, Kauf einer neuen Maschine `−55.000 €`. Wie hoch ist der Free Cashflow?',
                options: ['`+35.000 €`', '`+145.000 €`', '`−55.000 €`'],
                correct: 0,
                why: '`FCF = 90.000 − 55.000 = +35.000 €`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Brücke vom Buchgewinn über den Operativen Cashflow bis zum Free Cashflow.',
              diagram: {
                type: 'flow',
                title: 'Vom Gewinn zum Free Cashflow',
                steps: [
                  'Jahresüberschuss (GuV)',
                  '+ AfA / Rückstellungen',
                  '− ΔForderungen / Vorräte',
                  'Operativer Cashflow',
                  '− Investitionen → Free Cashflow',
                ],
                highlight: 'Operativer Cashflow',
              },
            },
          ],
          example: {
            problem: 'Jahresüberschuss `40.000 €`, Abschreibungen `15.000 €`, Forderungen steigen um `45.000 €`, Lager steigt um `25.000 €`. Berechne den Operativen Cashflow.',
            steps: [
              'Start: Jahresüberschuss `+40.000 €`',
              'Nicht zahlungswirksame AfA zurückaddieren: `+15.000 €` (Zwischensumme `55.000 €`)',
              'Mittelbindung durch Forderungs- & Lageranstieg abziehen: `−45.000 € − 25.000 € = −70.000 €`',
              'Operativer Cashflow: `55.000 − 70.000 = −15.000 €` (trotz `+40.000 €` Gewinn!)',
            ],
            answer: 'Operativer Cashflow = `−15.000 €` — klassische Wachstums-Liquiditätsfalle.',
          },
          labs: [
            {
              type: 'ledger',
              preset: 'pnl',
              mode: 'pnl',
              entry: 'Forderungen an Umsatz 4000',
              ask: 'Buche im Labor einen Verkauf auf Ziel (`Forderungen an Umsatz 4.000 €`) und eine Abschreibung (`Abschreibung an Maschinen 2.000 €`): Sieh live, wie Gewinn und Cash in völlig verschiedene Richtungen laufen!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jeden Geldfluss dem richtigen Cashflow-Bereich zu.',
              groups: ['Operativer Cashflow', 'Investitions-Cashflow', 'Finanzierungs-Cashflow'],
              items: [
                { text: 'Zahlungseingänge aus Kundenrechnungen', group: 0 },
                { text: 'Kauf einer neuen CNC-Fräsmaschine für 80.000 €', group: 1 },
                { text: 'Aufnahme eines langfristigen Bankdarlehens', group: 2 },
                { text: 'Überweisung der monatlichen Löhne und Gehälter', group: 0 },
                { text: 'Ausschüttung einer Dividende an die Gesellschafter', group: 2 },
                { text: 'Verkauf eines nicht mehr benötigten Firmenfahrzeugs', group: 1 },
              ],
              hints: ['Tagesgeschäft = Operativ; Anlagevermögen kaufen/verkaufen = Investition; Kredite/EK/Dividende = Finanzierung.'],
            },
            {
              type: 'calc',
              problem: 'Berechne den indirekten **Operativen Cashflow** in Euro: Jahresüberschuss `50.000 €`, Abschreibungen `+18.000 €`, Forderungsanstieg `−35.000 €`, Vorratsanstieg `−12.000 €`, Anstieg der Lieferanten-Verbindlichkeiten `+9.000 €`.',
              answer: { type: 'number', value: '30000', tolerance: 1 },
              hints: ['`50.000 + 18.000 − 35.000 − 12.000 + 9.000`.'],
              steps: ['`50.000 + 18.000 = 68.000 €`', '`68.000 − 35.000 − 12.000 + 9.000 = 30.000 €`'],
            },
            {
              type: 'sheet',
              prompt: 'Berechne in der Kapitalflussrechnung den Operativen Cashflow (`B6`) und den Free Cashflow (`B8`). Negative Abflüsse stehen bereits mit Minuszeichen in der Tabelle — addiere mit `SUMME` bzw. `+`.',
              rows: [
                ['Cashflow-Komponente', 'Betrag (€)'],
                ['Jahresüberschuss (Gewinn)', '65000'],
                ['+ Abschreibungen (nicht zahlungswirksam)', '20000'],
                ['− Zunahme Forderungen (offene Kunden)', '-30000'],
                ['+ Zunahme Lieferanten-Verbindlichkeiten', '10000'],
                ['Operativer Cashflow', ''],
                ['− Investitionen in Maschinen (CapEx)', '-45000'],
                ['Free Cashflow (FCF)', ''],
              ],
              expect: {
                B6: '=SUMME(B2:B5)',
                B8: '=B6+B7',
              },
              hints: ['`B6`: `=SUMME(B2:B5)`, `B8`: `=B6+B7`.'],
              explain: 'Operativer Cashflow = `65.000 + 20.000 − 30.000 + 10.000 = 65.000 €`; Free Cashflow = `65.000 − 45.000 = 20.000 €`.',
            },
            {
              type: 'scenario',
              prompt: 'Krisen-Simulation: Bergstrom Bikes wächst rasant (+80 % Umsatz, +55.000 € Buchgewinn), doch auf dem Bankkonto liegen nur noch 18.000 € — in 14 Tagen sind 40.000 € Löhne & Lieferanten fällig. Steuere das Unternehmen durch drei Entscheidungen!',
              start: 'start',
              meters: [
                { id: 'cash', label: 'Liquidität', init: 18, min: -20, max: 120, unit: 'k€' },
                { id: 'vertrauen', label: 'Partner-Vertrauen', init: 70, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'start',
                  text: 'Offene Kundenforderungen betragen 75.000 € (viele zahlen erst nach 60 Tagen). In zwei Wochen werden 40.000 € fällig. Was ist dein erster Schritt?',
                  choices: [
                    {
                      text: 'Sofortiges Forderungsmanagement: 2 % Skonto für Blitz-Überweisung binnen 5 Tagen anbieten + Mahnlauf starten',
                      next: 'lager',
                      score: 2,
                      feedback: 'Stark! 2 % Skonto kosten minimal Marge, spülen aber sofort +38.000 € Cash aufs Konto.',
                      effects: { cash: 38, vertrauen: 5 },
                    },
                    {
                      text: 'Löhne und Lieferanten einfach unangekündigt zwei Monate später bezahlen',
                      next: 'lager',
                      score: 0,
                      feedback: 'Riskant! Das zerstört sofort Vertrauen, Lieferketten stoppen und droht rechtlich mit Insolvenzverschleppung.',
                      effects: { cash: 0, vertrauen: -35 },
                    },
                    {
                      text: 'Einen teuren, ungesicherten Schnellkredit ohne Ursachen-Analyse aufnehmen',
                      next: 'lager',
                      score: 1,
                      feedback: 'Bringt kurzfristig Luft (+25 k€), löst aber das strukturelle Zahlungsziel-Problem noch nicht.',
                      effects: { cash: 25, vertrauen: -5 },
                    },
                  ],
                },
                {
                  id: 'lager',
                  text: 'Nächster Engpass: Im Lager liegen Rahmen und Akkus für 90.000 € (Reichweite 5 Monate), während eine neue 35.000-€-Maschine bestellt werden soll.',
                  choices: [
                    {
                      text: 'Lager-Reichweite abbauen (Bestellstopp für Überbestände) und die neue Maschine langfristig über Leasing/Investitionskredit finanzieren',
                      next: 'kunden',
                      score: 2,
                      feedback: 'Goldene Regel erfüllt! Du setzt Cash aus dem Lager frei und finanzierst langfristige Anlagen nicht aus dem Tageskonto.',
                      effects: { cash: 24, vertrauen: 10 },
                    },
                    {
                      text: 'Die 35.000-€-Maschine sofort komplett bar vom laufenden Konto bezahlen',
                      next: 'kunden',
                      score: 0,
                      feedback: 'Fristenkongruenz verletzt! Dein Tageskonto stürzt tief ins Minus.',
                      effects: { cash: -35, vertrauen: -15 },
                    },
                  ],
                },
                {
                  id: 'kunden',
                  text: 'Ein Großkunde bietet einen Riesenauftrag über 120.000 € an — besteht aber auf 90 Tagen Zahlungsziel ohne Anzahlung. Wie verhandelst du?',
                  choices: [
                    {
                      text: 'Auftrag nur mit 30 % Anzahlung bei Bestellung und 14-Tage-Restzahlung nach Lieferung annehmen',
                      score: 2,
                      feedback: 'Perfektes Working-Capital-Management! Wachstum finanziert sich jetzt selbst statt das Konto leerzusaugen.',
                      effects: { cash: 30, vertrauen: 10 },
                    },
                    {
                      text: 'Blind zusagen — Hauptsache der Umsatz in der GuV steigt weiter',
                      score: 0,
                      feedback: 'Wachstumsfalle! Ohne Vorfinanzierung droht trotz Rekordumsatz die Zahlungsunfähigkeit.',
                      effects: { cash: -25, vertrauen: -10 },
                    },
                  ],
                },
              ],
              hints: ['Schütze die kurzfristige Liquidität: Forderungen beschleunigen, Lager abbauen, Anlagen langfristig finanzieren, Anzahlungen vereinbaren.'],
              explain: 'Profitables Wachstum braucht aktives Cash-Management: kurze Zahlungsziele, Anzahlungen, schlankes Lager und fristenkongruente Finanzierung.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den gefährlichen Denkfehler in diesem Geschäftsbericht-Fazit.',
              steps: [
                'Unser Unternehmen hat den Jahresüberschuss in diesem Jahr auf 95.000 € verdoppelt.',
                'Gleichzeitig sind unsere offenen Kundenforderungen um 140.000 € und unser Lagerbestand um 60.000 € gestiegen.',
                'Da wir 95.000 € Gewinn erwirtschaftet haben, ist unsere Zahlungsfähigkeit automatisch absolut sicher.',
              ],
              errorIndex: 2,
              fixes: [
                'Forderungs- und Lageraufbau binden zusammen `200.000 €` Cash — trotz `95.000 €` Gewinn ist der operative Cashflow stark negativ und die Zahlungsfähigkeit ernsthaft gefährdet!',
                'Hohe Forderungen zählen direkt als Bargeld.',
                'Lagerbestände erhöhen immer den Cashflow.',
              ],
              correctFix: 0,
              hints: ['Vergleiche den Gewinn (`+95.000 €`) mit dem gebundenen Kapital (`−140.000 € − 60.000 €`).'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sacc-st3-test', now, {
      kind: 'general',
      topic: 'Stufentest 3: Break-Even, Kalkulation, MwSt & Cashflow',
      intro: 'Zeige deine Sicherheit bei Deckungsbeitrag, Break-Even, Marge vs. Aufschlag, DACH-Mehrwertsteuer und Operativem Cashflow.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Fixkosten `42.000 €`, Verkaufspreis `110 €`, variable Stückkosten `50 €`. Wie hoch ist die **Break-Even-Menge** in Stück?',
          answer: { type: 'number', value: '700', tolerance: 1 },
          hints: ['`db = 110 − 50 = 60 €`; `x_BE = 42.000 / 60`.'],
          steps: ['`db = 60 €`', '`x_BE = 42.000 / 60 = 700` Stück'],
        },
        {
          type: 'calc',
          problem: 'Ein Produkt kostet in Österreich `360 €` **brutto** (inklusive `20 %` USt). Wie hoch ist der **Netto-Betrag** in Euro?',
          answer: { type: 'number', value: '300', tolerance: 0.1 },
          hints: ['Teile durch `1,20`.'],
          steps: ['`360 € / 1,20 = 300 €` netto'],
        },
        {
          type: 'calc',
          problem: 'Jahresüberschuss `40.000 €`, Abschreibungen `+15.000 €`, Forderungsanstieg `−25.000 €`. Wie hoch ist der **Operative Cashflow** in Euro?',
          answer: { type: 'number', value: '30000', tolerance: 1 },
          hints: ['`40.000 + 15.000 − 25.000`.'],
          steps: ['`40.000 + 15.000 − 25.000 = 30.000 €`'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Position der passenden Kategorie zu.',
          groups: ['Fixkosten', 'Variable Kosten', 'Zahlungsunwirksamer Aufwand'],
          items: [
            { text: 'Büromiete und Grundversicherung', group: 0 },
            { text: 'Rohmaterial pro hergestellter Einheit', group: 1 },
            { text: 'Planmäßige Abschreibung auf Maschinen', group: 2 },
            { text: 'Bildung einer Garantierückstellung', group: 2 },
            { text: 'Versandporto je Paket an Endkunden', group: 1 },
          ],
          hints: ['AfA und Rückstellungen ziehen keinen Cash ab; Material und Porto steigen mit jeder Einheit.'],
        },
        {
          type: 'spotError',
          prompt: 'Entlarve die Verwechslung von Aufschlag und Marge.',
          steps: [
            'Ich kaufe Kopfhörer für 50 € netto ein und verkaufe sie für 75 € netto.',
            'Mein Rohgewinn beträgt 25 € pro Stück — das entspricht 50 % Kalkulationsaufschlag auf den Einkauf.',
            'Damit liegt meine Handelsspanne (Marge) ebenfalls bei exakt 50 %.',
          ],
          errorIndex: 2,
          fixes: [
            'Die Handelsspanne (Marge) bezieht sich auf den Verkaufspreis (`25 / 75 = 33,33 %`), nicht auf den Einkaufspreis (`25 / 50 = 50 %`).',
            'Der Rohgewinn beträgt hier 75 €.',
            'Marge und Aufschlag sind in der BWL immer identisch.',
          ],
          correctFix: 0,
          hints: ['Teile den Rohgewinn (`25 €`) durch den Netto-Verkaufspreis (`75 €`)!'],
        },
      ],
    }),
    project: {
      title: 'Mini-Projekt Stufe 3: Produkt-Kalkulation & Liquiditätsplan',
      brief: 'Kalkuliere ein konkretes Produkt (z. B. ein Zubehör-Bundle oder eine Dienstleistung) vollständig durch: vom Break-Even über den DACH-Bruttopreis bis zur Cashflow-Planung.',
      steps: [
        'Lege Einkaufspreis/variable Kosten, monatliche Fixkosten und Netto-Verkaufspreis fest; berechne Stückdeckungsbeitrag, Aufschlag, Marge und Break-Even-Menge.',
        'Berechne die Brutto-Endkundenpreise für DE (`19 %`), AT (`20 %`) und CH (`8,1 %`) sowie die USt-Zahllast für einen Beispielmonat.',
        'Nenne 3 konkrete Maßnahmen, wie du bei starkem Absatzwachstum den Operativen Cashflow positiv hältst.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Deckungsbeitrag, Break-Even, Aufschlag und Marge konsistent und fehlerfrei berechnet', points: 4 },
        { criterion: 'DACH-Bruttopreise und USt-Zahllast korrekt ermittelt', points: 3 },
        { criterion: 'Mindestens 3 wirksame Cashflow-/Working-Capital-Maßnahmen praxisnah begründet', points: 3 },
      ],
      solution: `**Produkt-Kalkulation & Cash-Plan: Smartes Fahrradlicht-Set**

1. **Break-Even, Aufschlag & Marge:**
   - Variable Kosten \`k_v = 30 €\`, Netto-VK \`p = 75 €\`, monatliche Fixkosten \`K_fix = 13.500 €\`.
   - Stückdeckungsbeitrag \`db = 75 − 30 = 45 €\` → **Break-Even-Menge = \`13.500 / 45 = 300 Stück/Monat\`**.
   - Aufschlag auf \`k_v\`: \`45 / 30 = 150 %\` · Marge auf Netto-VK: \`45 / 75 = 60 %\`.
2. **DACH-Bruttopreise & USt-Zahllast:**
   - DE (\`19 %\`): \`75 · 1,19 = 89,25 €\` · AT (\`20 %\`): \`75 · 1,20 = 90,00 €\` · CH (\`8,1 %\`): \`75 · 1,081 = 81,08 CHF\` (bei 1:1).
   - Bei 400 Stück in DE: Umsatzsteuer \`400 · 14,25 € = 5.700 €\`, Vorsteuer auf Einkäufe (\`400 · 30 · 0,19\`) = \`2.280 €\` → **Zahllast \`3.420 €\`**.
3. **3 Cashflow-Schutzmaßnahmen:**
   - (a) Vorkasse/Online-Sofortzahlung bzw. max. 14 Tage Zahlungsziel im B2B; (b) 30 % Anzahlung bei Großbestellungen; (c) schlanke Sicherheitsbestände statt Überlagerung und langfristige Finanzierung von Werkzeugen.`,
    },
  };

  /* ==========================================================================
     STUFE 4: KENNZAHLEN, JAHRESABSCHLUSS & UNTERNEHMENSANALYSE
     ========================================================================== */
  const s4: Stage = {
    id: 'sacc-st4',
    name: 'Stufe 4: Kennzahlen, Jahresabschluss & Unternehmensanalyse',
    goal: 'Rentabilität (ROE, ROI, EBIT-Marge), Liquiditätsgrade, Working Capital, Goldene Bilanzregel und echte Jahresabschlüsse souverän analysieren.',
    sheet: `# Buchhaltung & BWL Stufe 4 – Spickzettel

- **Operative Profitabilität:**
  - **EBIT:** Gewinn vor Zinsen und Steuern (*Earnings Before Interest and Taxes*).
  - **EBIT-Marge:** \`(EBIT / Umsatz) · 100 %\` — zeigt die operative Ertragskraft je Euro Umsatz.
- **Kapitalrenditen & Verschuldung:**
  - **Eigenkapitalrendite (ROE):** \`(Jahresüberschuss / Eigenkapital) · 100 %\`.
  - **Gesamtkapitalrendite (ROA/ROI):** \`((Gewinn + Fremdkapitalzinsen) / Gesamtkapital) · 100 %\` (oder operativ \`EBIT / Gesamtkapital\`).
  - **Verschuldungsgrad:** \`(Fremdkapital / Eigenkapital) · 100 %\`.
  - **Leverage-Effekt:** Fremdkapital hebt die ROE nur solange, wie die Gesamtkapitalrendite **über** dem Fremdkapitalzins liegt — sonst wirkt der Hebel nach unten!
- **Liquidität & Fristenkongruenz:**
  - **Liquidität 1. Grades:** \`(Liquide Mittel / kurzfr. FK) · 100 %\` (Richtwert oft \`≥ 20 %\`).
  - **Liquidität 2. Grades:** \`((Liquide Mittel + kurzfr. Forderungen) / kurzfr. FK) · 100 %\` (Ziel \`≥ 100 %\`).
  - **Liquidität 3. Grades:** \`(Umlaufvermögen / kurzfr. FK) · 100 %\` (Ziel \`120–200 %\`).
  - **Working Capital:** \`Umlaufvermögen − kurzfristiges Fremdkapital\` (sollte positiv sein!).
  - **Goldene Bilanzregel:** Langfristiges Anlagevermögen muss durch langfristiges Kapital (\`EK + langfristiges FK\`) gedeckt sein (**Anlagendeckungsgrad II ≥ 100 %**).`,
    lessons: [
      /* ----------------------------------------------------------------------
         LEKTION 10: Rentabilität & Kennzahlen (ROE, ROI, EBIT-Marge, Leverage)
         ---------------------------------------------------------------------- */
      {
        id: 'sacc-l10',
        title: 'Rentabilität & Kennzahlen: Eigenkapitalrendite (ROE), ROI, EBIT-Marge & Verschuldungsgrad',
        goal: 'EBIT-Marge, ROE, ROI und Verschuldungsgrad im Spreadsheet auswerten und den Leverage-Effekt samt Risiko sicher einschätzen.',
        set: makeSet('sacc-l10-set', now, {
          kind: 'general',
          topic: 'Rentabilität, EBIT-Marge, ROE & Leverage',
          intro: 'Sind 100.000 € Gewinn viel oder wenig? Erst im Verhältnis zu Umsatz und eingesetztem Kapital erkennst du, wie stark ein Unternehmen wirklich arbeitet!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Rentabilitäts-Check vor der Investorenrunde',
            role: 'Finanzanalyst/in',
            setting: 'Zwei potenzielle Beteiligungen werben mit „100.000 € Gewinn“ — doch eine braucht dafür 2 Mio. € Kapital, die andere nur 500.000 €.',
            goal: 'Berechne EBIT-Marge, ROE, ROI und Verschuldungsgrad im Dashboard und durchschaue die Leverage-Falle.',
          },
          glossary: [
            { term: 'EBIT-Marge', def: 'Operativer Gewinn vor Zinsen und Steuern im Verhältnis zum Umsatz: `(EBIT / Umsatz) · 100 %`.' },
            { term: 'ROE (Eigenkapitalrendite)', def: 'Verzinsung des Kapitals der Eigentümer: `(Jahresüberschuss / Eigenkapital) · 100 %`.' },
            { term: 'Leverage-Effekt', def: 'Hebelwirkung von Fremdkapital auf die Eigenkapitalrendite — positiv bei `GK-Rendite > Kreditzins`, gefährlich negativ darunter.' },
          ],
          hook: {
            title: 'Wer arbeitet effizienter?',
            text: 'Firma A macht `100.000 €` Gewinn mit `2.000.000 €` Eigenkapital (`5 %` Rendite). Firma B macht `80.000 €` Gewinn mit `400.000 €` Eigenkapital (`20 %` Rendite). Welche Firma verzinst das Geld ihrer Eigentümer viermal so stark?',
            check: {
              type: 'choice',
              q: 'Welche Kennzahl deckt diesen riesigen Effizienz-Unterschied sofort auf?',
              options: [
                'Die Eigenkapitalrendite (ROE = Gewinn / Eigenkapital)',
                'Die reine Bilanzsumme in Euro',
                'Die Anzahl der Mitarbeiter',
              ],
              correct: 0,
              why: 'Absolute Eurobeträge täuschen — erst relative Renditekennzahlen machen Firmen vergleichbar!',
            },
          },
          bites: [
            {
              title: 'EBIT & EBIT-Marge: Wie profitabel ist das Kerngeschäft?',
              text: 'Um Unternehmen unabhängig von ihrer Finanzierung und nationalen Steuersätzen zu vergleichen, nutzt man das **EBIT** (*Earnings Before Interest and Taxes*, also den operativen Gewinn vor Zinsen und Steuern). Die **EBIT-Marge** = `(EBIT / Umsatz) · 100 %` zeigt, wie viele Cent pro Euro Umsatz nach allen operativen Kosten hängen bleiben. Im Lebensmitteleinzelhandel sind `2–4 %` normal, im Maschinenbau `8–12 %`, bei Software oft `> 20 %`.',
              takeaway: 'EBIT-Marge misst die operative Ertragskraft — immer innerhalb derselben Branche vergleichen!',
              check: {
                type: 'choice',
                q: 'Ein Unternehmen erzielt `500.000 €` Umsatz und `75.000 €` EBIT. Wie hoch ist die EBIT-Marge?',
                options: ['`15 %`', '`7,5 %`', '`25 %`'],
                correct: 0,
                why: '`75.000 / 500.000 · 100 = 15 %`.',
              },
            },
            {
              title: 'Eigenkapitalrendite (ROE) vs. Gesamtkapitalrendite (ROI/ROA)',
              text: 'Die **Eigenkapitalrendite (ROE)** = `(Jahresüberschuss / Eigenkapital) · 100 %` zeigt Eigentümern, wie stark sich ihr investiertes Risiko verzinst. Sie allein kann jedoch blenden, wenn eine Firma kaum Eigenkapital hat! Deshalb prüft man immer parallel die **Gesamtkapitalrendite (ROA/ROI)** = `(EBIT / Gesamtkapital) · 100 %` (bzw. `(Gewinn + Zinsen) / Gesamtkapital`): Sie zeigt, wie produktiv das *gesamte* arbeitende Kapital unabhängig von der Verschuldung ist.',
              figure: 0,
              labIndex: 0,
              takeaway: 'ROE zeigt die Rendite der Eigentümer; ROI/ROA zeigt die echte Leistungsfähigkeit des Gesamtunternehmens.',
              check: {
                type: 'tf',
                statement: 'Eine sehr hohe Eigenkapitalrendite (ROE) kann auch schlicht durch extrem niedriges Eigenkapital und sehr hohe Verschuldung zustande kommen.',
                answer: true,
                why: 'Genau! Deshalb prüft man ROE immer gemeinsam mit Eigenkapitalquote und Verschuldungsgrad.',
              },
            },
            {
              title: 'Verschuldungsgrad & der zweischneidige Leverage-Effekt',
              text: 'Der **Verschuldungsgrad** = `(Fremdkapital / Eigenkapital) · 100 %` zeigt das Verhältnis von Schulden zu Eigenkapital (bei `100 %` ist FK = EK, bei `200 %` ist FK doppelt so hoch wie EK). Durch den **Leverage-Effekt** (Hebelwirkung) erhöht günstiges Fremdkapital die Eigenkapitalrendite, **solange** die Gesamtkapitalrendite *größer* ist als der Fremdkapitalzins (z. B. `12 %` ROI vs. `5 %` Kreditzins). Doch Vorsicht: Bricht in einer Krise der ROI unter den Kreditzins ein (z. B. `2 %` ROI vs. `6 %` Zins), dreht sich der Hebel brutal um und frisst das Eigenkapital rasend schnell auf!',
              contrast: {
                myth: '„Mehr Kredit hebt die Eigenkapitalrendite immer automatisch an.“',
                reality: 'Nur solange die Projektrendite höher ist als der Kreditzins! Fällt die Rendite darunter, verstärkt Verschuldung den Verlust massiv (negativer Leverage).',
                why: 'Zinsen müssen auch in schlechten Jahren pünktlich bezahlt werden.',
              },
              takeaway: 'Leverage ist ein Verstärker — er multipliziert im Boom Gewinne und in der Krise Verluste!',
              check: {
                type: 'choice',
                q: 'Wann wirkt der Leverage-Effekt **positiv** auf die Eigenkapitalrendite?',
                options: [
                  'Wenn die Gesamtkapitalrendite (ROI) höher ist als der Fremdkapitalzinssatz',
                  'Wenn der Fremdkapitalzinssatz höher ist als die Gesamtkapitalrendite',
                  'Immer, völlig unabhängig vom Zinssatz',
                ],
                correct: 0,
                why: 'Nur wenn das geliehene Geld im Betrieb mehr erwirtschaftet, als es an Zinsen kostet, bleibt ein Überschuss für die Eigentümer.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier wichtigsten Rentabilitäts- und Strukturkennzahlen auf einen Blick.',
              diagram: {
                type: 'compare',
                title: 'Rentabilitäts- & Verschuldungs-Kompass',
                columns: [
                  { title: 'EBIT-Marge', items: ['EBIT / Umsatz', 'Operative Ertragskraft', 'Branchenabhängig'] },
                  { title: 'ROE & ROI', items: ['ROE = Gewinn / EK', 'ROI = EBIT / GK', 'Kapital-Effizienz'] },
                  { title: 'Verschuldungsgrad', items: ['FK / EK · 100 %', 'Hebel = Leverage', 'Risiko bei Zins > ROI'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Unternehmensdaten: Umsatz `800.000 €`, EBIT `120.000 €`, Jahresüberschuss `72.000 €`, Eigenkapital `400.000 €`, Fremdkapital `600.000 €` (Gesamtkapital `1.000.000 €`). Berechne EBIT-Marge, ROE, ROI (operativ) und Verschuldungsgrad.',
            steps: [
              'EBIT-Marge: `(120.000 / 800.000) · 100 = 15 %`',
              'ROE: `(72.000 / 400.000) · 100 = 18 %`',
              'ROI (operativ): `(120.000 / 1.000.000) · 100 = 12 %`',
              'Verschuldungsgrad: `(600.000 / 400.000) · 100 = 150 %`',
            ],
            answer: 'EBIT-Marge `15 %`, ROE `18 %`, ROI `12 %`, Verschuldungsgrad `150 %`.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Leverage-Simulator (ROE-Formel)',
              expr: 'roi + (roi - z) * (fk / ek)',
              vars: [
                { name: 'roi', label: 'Gesamtkapitalrendite', min: 0, max: 25, step: 1, value: 12, unit: '%' },
                { name: 'z', label: 'Kreditzins', min: 1, max: 12, step: 0.5, value: 5, unit: '%' },
                { name: 'fk', label: 'Fremdkapital', min: 0, max: 1000, step: 50, value: 600, unit: 'k€' },
                { name: 'ek', label: 'Eigenkapital', min: 100, max: 1000, step: 50, value: 400, unit: 'k€' },
              ],
              result: { label: 'Eigenkapitalrendite (vor Steuern)', unit: '%' },
              ask: 'Senke im Simulator die Gesamtkapitalrendite von 12 % auf 3 % bei 6 % Kreditzins — sieh live, wie der negative Leverage die ROE ins Minus zieht!',
            },
          ],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              problem: 'Ein Maschinenbauer erzielt `500.000 €` Umsatz und ein EBIT von `75.000 €`. Wie hoch ist die **EBIT-Marge** in Prozent?',
              answer: { type: 'number', value: '15', tolerance: 0.1 },
              hints: ['`(75.000 / 500.000) · 100`.'],
              steps: ['`75.000 / 500.000 · 100 = 15 %`'],
            },
            {
              type: 'calc',
              problem: 'Eine GmbH erwirtschaftet `45.000 €` Jahresüberschuss bei `300.000 €` Eigenkapital. Berechne die **Eigenkapitalrendite (ROE)** in Prozent.',
              answer: { type: 'number', value: '15', tolerance: 0.1 },
              hints: ['`(45.000 / 300.000) · 100`.'],
              steps: ['`45.000 / 300.000 · 100 = 15 %`'],
            },
            {
              type: 'calc',
              problem: 'Die Bilanz zeigt `360.000 €` Fremdkapital und `240.000 €` Eigenkapital. Wie hoch ist der **Verschuldungsgrad** in Prozent?',
              answer: { type: 'number', value: '150', tolerance: 0.5 },
              hints: ['`Verschuldungsgrad = (Fremdkapital / Eigenkapital) · 100`.'],
              steps: ['`360.000 / 240.000 · 100 = 150 %`'],
            },
            {
              type: 'sheet',
              prompt: 'Berechne im Kennzahlen-Cockpit die EBIT-Marge (`B7`), die Eigenkapitalrendite ROE (`B8`), die Eigenkapitalquote (`B9`) und den operativen ROI (`B10`) jeweils in Prozent.',
              rows: [
                ['Kennzahl / Basisgröße', 'Wert'],
                ['Umsatzerlöse (€)', '800000'],
                ['EBIT (€)', '120000'],
                ['Jahresüberschuss (€)', '72000'],
                ['Eigenkapital (€)', '400000'],
                ['Gesamtkapital (€)', '1000000'],
                ['EBIT-Marge (%)', ''],
                ['Eigenkapitalrendite ROE (%)', ''],
                ['Eigenkapitalquote (%)', ''],
                ['Operativer ROI (%)', ''],
              ],
              expect: {
                B7: '=(B3/B2)*100',
                B8: '=(B4/B5)*100',
                B9: '=(B5/B6)*100',
                B10: '=(B3/B6)*100',
              },
              hints: ['`B7`: `=(B3/B2)*100`, `B8`: `=(B4/B5)*100`, `B9`: `=(B5/B6)*100`, `B10`: `=(B3/B6)*100`.'],
              explain: 'EBIT-Marge `15 %`, ROE `18 %`, EK-Quote `40 %`, operativer ROI `12 %`.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den gefährlichen Fehler in dieser Finanzierungs-Empfehlung.',
              steps: [
                'Unser geplantes Projekt bringt voraussichtlich 4 % Gesamtkapitalrendite pro Jahr.',
                'Die Bank bietet uns dafür einen Kredit zu 7 % Jahreszins an.',
                'Durch den Leverage-Effekt sollten wir möglichst viel von diesem 7-%-Kredit aufnehmen, um unsere Eigenkapitalrendite zu steigern.',
              ],
              errorIndex: 2,
              fixes: [
                'Negativer Leverage! Da der Kreditzins (`7 %`) über der Gesamtkapitalrendite (`4 %`) liegt, verliert jeder geliehene Euro `3 %` pro Jahr und zieht die Eigenkapitalrendite massiv nach unten.',
                'Ein Kreditzins von 7 % ist immer günstiger als Eigenkapital.',
                'Der Leverage-Effekt funktioniert nur bei 0 % Rendite.',
              ],
              correctFix: 0,
              hints: ['Vergleiche die Projektrendite (`4 %`) mit dem Kreditzins (`7 %`)!'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 11: Liquidität (1./2./3. Grades), Working Capital & Goldene Bilanzregel
         ---------------------------------------------------------------------- */
      {
        id: 'sacc-l11',
        title: 'Liquidität (1./2./3. Grades), Working Capital & Goldene Bilanzregel',
        goal: 'Alle drei Liquiditätsgrade und das Working Capital berechnen, Finanzierungsmaßnahmen gezielt zuordnen und Verstöße gegen die Goldene Bilanzregel aufspüren.',
        set: makeSet('sacc-l11-set', now, {
          kind: 'general',
          topic: 'Liquiditätsgrade, Working Capital & Fristenkongruenz',
          intro: 'Rentabilität sichert die Zukunft, Liquidität sichert das Überleben morgen früh. Drei klare Kennzahlen zeigen sofort, wie belastbar die Zahlungsfähigkeit ist.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Kredit-Stresstest bei der Hausbank',
            role: 'Firmenkunden-Analyst/in',
            setting: 'Ein mittelständischer Händler beantragt eine Kreditlinie. Seine Gewinne sind ordentlich — doch die kurzfristigen Schulden sind in den letzten 12 Monaten explodiert.',
            goal: 'Berechne Liquidität 1. und 2. Grades sowie das Working Capital und entlarve einen Verstoß gegen die Goldene Bilanzregel!',
          },
          glossary: [
            { term: 'Liquidität 2. Grades', def: '`((Liquide Mittel + kurzfr. Forderungen) / kurzfr. FK) · 100 %` — Richtwert `≥ 100 %`.' },
            { term: 'Working Capital', def: 'Netto-Umlaufvermögen: `Umlaufvermögen − kurzfristiges Fremdkapital` (sollte positiv sein).' },
            { term: 'Goldene Bilanzregel', def: 'Fristenkongruenz: Langfristiges Anlagevermögen soll durch langfristiges Kapital (EK + langfristiges FK) finanziert sein.' },
          ],
          hook: {
            title: 'Eine neue Halle über den Dispo bezahlen?',
            text: 'Ein Unternehmer baut eine Lagerhalle für `400.000 €` (Nutzungsdauer 25 Jahre) und finanziert sie komplett über den kurzfristigen Kontokorrentkredit (Dispo, jederzeit kündbar). Warum schlagen alle Bank-Alarmglocken an?',
            check: {
              type: 'choice',
              q: 'Welches Finanzierungsprinzip wird hier massiv verletzt?',
              options: [
                'Die Goldene Bilanzregel (Fristenkongruenz): Langfristige Anlagen müssen langfristig finanziert werden',
                'Das Realisationsprinzip der GuV',
                'Das Mindeststammkapital der GmbH',
              ],
              correct: 0,
              why: 'Kündigt die Bank den kurzfristigen Kredit, lässt sich eine Lagerhalle nicht über Nacht verkaufen → akute Insolvenzgefahr!',
            },
          },
          bites: [
            {
              title: 'Liquidität 1., 2. und 3. Grades: Wie gut sind kurzfristige Schulden gedeckt?',
              text: 'Die drei **Liquiditätsgrade** setzen immer schnell verfügbare Vermögenswerte ins Verhältnis zum **kurzfristigen Fremdkapital** (Verbindlichkeiten, kurzfristige Kredite). **Liquidität 1. Grades (Barliquidität):** `(Liquide Mittel / kurzfr. FK) · 100 %` (Richtwert oft `≥ 20 %`). **Liquidität 2. Grades (Quick Ratio):** `((Liquide Mittel + kurzfr. Forderungen) / kurzfr. FK) · 100 %` — sollte **`≥ 100 %`** liegen, damit alle kurzfristigen Rechnungen ohne Lager-Notverkauf bezahlbar sind! **Liquidität 3. Grades (Current Ratio):** `(Umlaufvermögen / kurzfr. FK) · 100 %` (Richtwert oft `120–200 %`).',
              figure: 0,
              labIndex: 0,
              takeaway: 'Liquidität 2. Grades ≥ 100 % ist der wichtigste Schnelltest für sichere Zahlungsfähigkeit.',
              check: {
                type: 'choice',
                q: 'Liquide Mittel `45.000 €`, kurzfristige Forderungen `135.000 €`, kurzfristiges Fremdkapital `150.000 €`. Wie hoch ist die Liquidität 2. Grades?',
                options: ['`120 %`', '`30 %`', '`90 %`'],
                correct: 0,
                why: '`(45.000 + 135.000) / 150.000 · 100 = 180.000 / 150.000 · 100 = 120 %`.',
              },
            },
            {
              title: 'Working Capital: Der absolute Liquiditätspuffer in Euro',
              text: 'Während Liquidität 3. Grades ein Prozentsatz ist, drückt das **Working Capital** denselben Zusammenhang als greifbaren Euro-Betrag aus: **`Working Capital = Umlaufvermögen − kurzfristiges Fremdkapital`**. Ist das Working Capital **positiv**, reicht das Umlaufvermögen aus, um alle kurzfristigen Schulden zu begleichen, und ein Teil des Umlaufvermögens ist solide langfristig finanziert. Ein **negatives Working Capital** ist (außer bei speziellen Cash-Modellen wie Supermärkten) ein klares Warnsignal!',
              takeaway: 'Positives Working Capital bedeutet: Umlaufvermögen übersteigt das kurzfristige Fremdkapital.',
              check: {
                type: 'tf',
                statement: 'Ist das Working Capital positiv, liegt die Liquidität 3. Grades zwingend über 100 %.',
                answer: true,
                why: 'Mathematisch identisch: `UV − kurzfr. FK > 0` bedeutet genau `UV / kurzfr. FK > 1` (= über `100 %`).',
              },
            },
            {
              title: 'Goldene Bilanzregel & Anlagendeckungsgrad (Fristenkongruenz)',
              text: 'Die **Goldene Bilanzregel** verlangt **Fristenkongruenz**: Was lange im Unternehmen gebunden bleibt (**Anlagevermögen**), muss auch durch langfristig verfügbares Kapital finanziert werden! Der **Anlagendeckungsgrad II** misst genau das: `((Eigenkapital + langfristiges FK) / Anlagevermögen) · 100 %` und sollte **mindestens `100 %`** betragen. Liegt er darunter, wurde Anlagevermögen mit kurzfristigen Schulden finanziert — ein klassischer Insolvenz-Auslöser.',
              analogy: 'Niemand finanziert ein 25-Jahre-Haus über die Kreditkarten-Abrechnung des nächsten Monats.',
              takeaway: 'Anlagendeckungsgrad II ≥ 100 % schützt vor plötzlicher Refinanzierungs-Klemme!',
              check: {
                type: 'choice',
                q: 'Anlagevermögen `300.000 €`, Eigenkapital `150.000 €`, langfristiges Darlehen `180.000 €`. Ist die Goldene Bilanzregel (Anlagendeckungsgrad II ≥ 100 %) erfüllt?',
                options: [
                  'Ja — langfristiges Kapital beträgt `330.000 €` (`110 %` Deckung)',
                  'Nein — es fehlen `150.000 €`',
                  'Lässt sich ohne Umsatz nicht prüfen',
                ],
                correct: 0,
                why: '`(150.000 + 180.000) / 300.000 · 100 = 110 % ≥ 100 %` → solide langfristig finanziert!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die fünf wichtigsten Liquiditäts- und Stabilitätskennzahlen mit Richtwerten.',
              diagram: {
                type: 'table',
                title: 'Liquidität & Goldene Bilanzregel',
                headers: ['Kennzahl', 'Formel', 'Praxis-Richtwert'],
                rows: [
                  ['Liquidität 1. Grades', 'Liquide Mittel / kurzfr. FK', '≥ 20 %'],
                  ['Liquidität 2. Grades', '(Cash + Ford.) / kurzfr. FK', '≥ 100 %'],
                  ['Liquidität 3. Grades', 'Umlaufvermögen / kurzfr. FK', '120–200 %'],
                  ['Working Capital', 'Umlaufvermögen − kurzfr. FK', '> 0 €'],
                  ['Anlagendeckung II', '(EK + langfr. FK) / AV', '≥ 100 %'],
                ],
              },
            },
          ],
          example: {
            problem: 'Bilanzdaten: Anlagevermögen `250.000 €`, Vorräte `80.000 €`, Forderungen `135.000 €`, Bank/Kasse `45.000 €`, Eigenkapital `160.000 €`, langfristiges Darlehen `200.000 €`, kurzfristiges FK `150.000 €`. Prüfe Liquidität 1./2. Grades, Working Capital und Anlagendeckung II.',
            steps: [
              'Liquidität 1. Grades: `(45.000 / 150.000) · 100 = 30 %` (gut, `≥ 20 %`)',
              'Liquidität 2. Grades: `((45.000 + 135.000) / 150.000) · 100 = 120 %` (solide, `≥ 100 %`)',
              'Umlaufvermögen: `80.000 + 135.000 + 45.000 = 260.000 €` → Working Capital = `260.000 − 150.000 = +110.000 €`',
              'Anlagendeckung II: `((160.000 + 200.000) / 250.000) · 100 = 144 %` (Goldene Bilanzregel klar erfüllt!)',
            ],
            answer: 'L1 `30 %`, L2 `120 %`, Working Capital `+110.000 €`, Anlagendeckung II `144 %`.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Liquidität-2.-Grades-Rechner',
              expr: '((bar + fd) / kfk) * 100',
              vars: [
                { name: 'bar', label: 'Liquide Mittel', min: 5, max: 200, step: 5, value: 45, unit: 'k€' },
                { name: 'fd', label: 'Kurzfr. Forderungen', min: 10, max: 300, step: 5, value: 135, unit: 'k€' },
                { name: 'kfk', label: 'Kurzfr. Fremdkapital', min: 20, max: 400, step: 10, value: 150, unit: 'k€' },
              ],
              result: { label: 'Liquidität 2. Grades', unit: '%' },
              ask: 'Erhöhe das kurzfristige Fremdkapital auf 220 k€ — unter welcher Schwelle fällt die Liquidität 2. Grades in den kritischen Bereich (< 100 %)?',
            },
          ],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              problem: 'Liquide Mittel (Bank & Kasse) betragen `45.000 €`, das kurzfristige Fremdkapital liegt bei `150.000 €`. Berechne die **Liquidität 1. Grades** in Prozent.',
              answer: { type: 'number', value: '30', tolerance: 0.1 },
              hints: ['`(45.000 / 150.000) · 100`.'],
              steps: ['`45.000 / 150.000 · 100 = 30 %`'],
            },
            {
              type: 'calc',
              problem: 'Zusätzlich zu den `45.000 €` liquiden Mitteln bestehen `135.000 €` kurzfristige Forderungen (kurzfristiges FK weiterhin `150.000 €`). Wie hoch ist die **Liquidität 2. Grades** in Prozent?',
              answer: { type: 'number', value: '120', tolerance: 0.1 },
              hints: ['`((45.000 + 135.000) / 150.000) · 100`.'],
              steps: ['`180.000 / 150.000 · 100 = 120 %`'],
            },
            {
              type: 'calc',
              problem: 'Das gesamte Umlaufvermögen beträgt `260.000 €`, das kurzfristige Fremdkapital `150.000 €`. Wie hoch ist das **Working Capital** in Euro?',
              answer: { type: 'number', value: '110000', tolerance: 1 },
              hints: ['`Working Capital = Umlaufvermögen − kurzfristiges Fremdkapital`.'],
              steps: ['`260.000 − 150.000 = 110.000 €`'],
            },
            {
              type: 'classify',
              prompt: 'Welches Ziel verbessert jede Finanzierungsmaßnahme am direktesten?',
              groups: ['Verbessert Liquidität 1. Grades', 'Verbessert Anlagendeckung II & Working Capital', 'Verschlechtert Liquidität & Fristenkongruenz'],
              items: [
                { text: 'Offene Kundenforderungen schneller eintreiben (Skonto/Mahnwesen)', group: 0 },
                { text: 'Kurzfristigen Kontokorrentkredit in ein 7-jähriges Darlehen umschulden', group: 1 },
                { text: 'Neue Produktionshalle komplett über kurzfristigen Dispo finanzieren', group: 2 },
                { text: 'Neue Eigenkapitaleinlage der Gesellschafter aufs Geschäftskonto', group: 1 },
              ],
              hints: ['Forderung → Bank stärkt Barliquidität; Umschuldung kurz → lang entlastet kurzfristiges FK; Anlage per Dispo verletzt Fristenkongruenz.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den gravierenden Finanzierungsfehler in dieser Bilanzstruktur.',
              steps: [
                'Das Unternehmen kauft Grundstücke und Maschinen (Anlagevermögen) für 500.000 €.',
                'Eigenkapital (150.000 €) und langfristiges Darlehen (200.000 €) liefern zusammen 350.000 € langfristiges Kapital.',
                'Die fehlenden 150.000 € decken wir einfach dauerhaft über kurzfristige Lieferantenkredite — das erfüllt die Goldene Bilanzregel problemlos.',
              ],
              errorIndex: 2,
              fixes: [
                'Klarer Verstoß gegen die **Goldene Bilanzregel**! Der Anlagendeckungsgrad II liegt nur bei `350.000 / 500.000 = 70 %` — 150.000 € Anlagevermögen sind riskant kurzfristig finanziert.',
                'Lieferantenkredite zählen immer zum Eigenkapital.',
                'Anlagevermögen darf gar nicht mit Krediten finanziert werden.',
              ],
              correctFix: 0,
              hints: ['Prüfe `(150.000 + 200.000) / 500.000` — liegt das über oder unter `100 %`?'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 12: Jahresabschluss in der Praxis lesen & Unternehmen bewerten
         ---------------------------------------------------------------------- */
      {
        id: 'sacc-l12',
        title: 'Jahresabschluss in der Praxis lesen & ein echtes Unternehmen bewerten',
        goal: 'Bestandteile des DACH-Jahresabschlusses kennen, mit der 5-Ebenen-Checkliste Red Flags aufdecken, Kennzahlen im Spreadsheet prüfen und im Analyse-Finale entscheiden.',
        set: makeSet('sacc-l12-set', now, {
          kind: 'general',
          topic: 'Jahresabschluss-Analyse & Unternehmensbewertung',
          intro: 'Jetzt fügst du alle Puzzleteile aus Bilanz, GuV, Cashflow und Kennzahlen zusammen: In fünf Minuten erkennst du, ob ein Unternehmen kerngesund ist — oder gefährliche Red Flags versteckt.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Finale: Investment- & Kredit-Komitee',
            role: 'Chef-Analyst/in',
            setting: 'Auf deinem Tisch liegen zwei reale Mittelstands-Abschlüsse: „Nordlicht Bikes GmbH“ fürs Spreadsheet-Audit und „AlpenSolar GmbH“ für das große Entscheidungs-Finale.',
            goal: 'Führe die komplette 5-Ebenen-Prüfung durch, decke versteckte Red Flags auf und triff eine fundierte Entscheidung!',
          },
          glossary: [
            { term: 'Anhang & Lagebericht', def: 'Pflicht-Ergänzungen bei Kapitalgesellschaften: erklären Bewertungsmethoden, Risiken und Zukunftsausblick.' },
            { term: 'Cash-Conversion', def: 'Verhältnis von Operativem oder Free Cashflow zum Gewinn — zeigt, wie viel Buchgewinn wirklich als Cash ankommt.' },
            { term: 'Red Flag', def: 'Kritisches Warnsignal im Abschluss (z. B. stark steigende Forderungen bei stagnierendem Cashflow oder sinkende EK-Quote).' },
          ],
          hook: {
            title: 'Wo schauen Profis im Geschäftsbericht ZUERST hin?',
            text: 'Eine Firma meldet stolz `+25 % Umsatzwachstum` in der Pressemitteilung. Welche zwei Prüfungen entlarven sofort, ob dieses Wachstum wirklich gesund und nachhaltig ist?',
            check: {
              type: 'choice',
              q: 'Was prüfen erfahrene Analysten direkt neben dem Umsatzwachstum?',
              options: [
                'EBIT-Marge und Operativer/Free Cashflow (kommt der Gewinn auch wirklich als Geld an?)',
                'Nur die Schriftart des Geschäftsberichts und das Logo',
                'Ausschließlich die Höhe der Bilanzsumme ohne Blick auf Schulden',
              ],
              correct: 0,
              why: 'Umsatz ohne Marge und ohne Cashflow ist wertlos — oft sogar gefährlich!',
            },
          },
          bites: [
            {
              title: 'Was gehört zum Jahresabschluss im DACH-Raum?',
              text: 'Ein vollständiger Jahresabschluss einer Kapitalgesellschaft (DE: HGB, AT: UGB, CH: OR) besteht aus **Bilanz** (Stichtags-Vermögen & Kapital) und **GuV / Erfolgsrechnung** (Gewinn der Periode). Bei GmbH und AG kommen der **Anhang** (Erläuterung von Abschreibungsmethoden, Rückstellungen, Haftungsverhältnissen) sowie ab mittlerer Größe der **Lagebericht** (Chancen, Risiken, Ausblick) und oft eine **Kapitalflussrechnung** hinzu. Große Abschlüsse werden zudem von einem unabhängigen Wirtschaftsprüfer testiert.',
              takeaway: 'Zahlen allein reichen nicht — erst Bilanz + GuV + Cashflow + Anhang ergeben das ganze Bild.',
              check: {
                type: 'tf',
                statement: 'Im Anhang eines GmbH-Jahresabschlusses finden Analysten wichtige Hinweise zu Bewertungsmethoden, Rückstellungen und sonstigen finanziellen Verpflichtungen.',
                answer: true,
                why: 'Genau! Viele Risiken (z. B. Leasingverpflichtungen oder Rechtsstreitigkeiten) stehen erst im Anhang.',
              },
            },
            {
              title: 'Der 5-Minuten-Check: 5 Ebenen der Unternehmensanalyse',
              text: 'Profis prüfen jeden Abschluss strukturiert in fünf Stufen: **(1) Wachstum & Geschäftsmodell** (wächst der Umsatz organisch?), **(2) Profitabilität** (EBIT-Marge, ROE, ROI stabil oder steigend?), **(3) Cashflow-Qualität** (ist der Operative Cashflow ≥ Gewinn und der Free Cashflow positiv?), **(4) Bilanzstabilität** (EK-Quote, Verschuldungsgrad, Anlagendeckung II ≥ 100 %?) und **(5) Kurzfristige Liquidität** (Liquidität 2. Grades ≥ 100 %, Working Capital > 0?).',
              figure: 0,
              labIndex: 0,
              takeaway: 'Wachstum → Marge → Cashflow → Stabilität → Liquidität: Diese 5 Ebenen decken jeden Schwachpunkt auf.',
              check: {
                type: 'choice',
                q: 'Welche Kombination beschreibt ein kerngesundes Unternehmen am treffendsten?',
                options: [
                  'Stabile EBIT-Marge, hoher Free Cashflow, EK-Quote `40 %`, Liquidität 2. Grades `125 %`',
                  'Hoher Buchgewinn, stark negativer Operativer Cashflow, EK-Quote `6 %`, Liquidität 2. Grades `55 %`',
                  'Umsatz halbiert, aber hohe kurzfristige Schulden',
                ],
                correct: 0,
                why: 'Profitabilität, echter Geldzufluss, solider Kapitalpuffer und sichere Zahlungsfähigkeit greifen hier perfekt ineinander.',
              },
            },
            {
              title: 'Red Flags: Woran du geschönte oder wacklige Abschlüsse erkennst',
              text: 'Vier klassische **Red Flags** in der Praxis: **(1) Forderungen wachsen viel schneller als der Umsatz** (Kunden zahlen nicht mehr oder Umsätze wurden aggressiv vorgezogen). **(2) Dauerhaft positiver Buchgewinn bei negativem Operativem Cashflow** (Gewinn existiert nur auf dem Papier). **(3) Anlagevermögen wird zunehmend über kurzfristige Schulden finanziert** (Verstoß gegen die Goldene Bilanzregel). **(4) Ständiges Auflösen von Rückstellungen oder Einmalverkäufe von Gebäuden**, um den operativen Gewinn künstlich positiv zu halten.',
              contrast: {
                myth: '„Solange unten in der GuV ein positiver Jahresüberschuss steht, ist das Unternehmen sicher.“',
                reality: 'Ein Jahresüberschuss kann durch Einmaleffekte, lange Abschreibungsdauern oder unbezahlte Forderungen geschönt sein — erst Cashflow, Anhang und Liquidität zeigen die ganze Wahrheit.',
                why: 'Buchgewinn hat Gestaltungsspielräume; Bargeld auf dem Konto lügt nicht.',
              },
              takeaway: 'Prüfe immer: Passt der Cashflow zum Gewinn — und wachsen Forderungen schneller als der Umsatz?',
              check: {
                type: 'choice',
                q: 'Der Umsatz einer Firma steigt um `+8 %`, die offenen Kundenforderungen schießen jedoch um `+65 %` in die Höhe. Was signalisiert das?',
                options: [
                  'Eine klare Red Flag: Kunden zahlen deutlich langsamer oder Forderungsausfälle drohen',
                  'Ein besonders hoher Bargeldzufluss',
                  'Eine automatische Steigerung der Eigenkapitalquote',
                ],
                correct: 0,
                why: 'Wachsen Forderungen massiv schneller als der Umsatz, stimmt etwas bei Zahlungsmoral oder Umsatzqualität nicht.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 5 Prüfebenen für eine professionelle, strukturierte Jahresabschluss-Analyse.',
              diagram: {
                type: 'layers',
                title: '5-Ebenen-Check im Jahresabschluss',
                layers: [
                  { label: '1. Wachstum & Geschäftsmodell', note: 'Umsatztrend & Wertschöpfung' },
                  { label: '2. Profitabilität', note: 'EBIT-Marge, ROE & ROI' },
                  { label: '3. Cashflow-Qualität', note: 'Operativer CF & Free Cashflow' },
                  { label: '4. Bilanzstabilität', note: 'EK-Quote & Goldene Bilanzregel' },
                  { label: '5. Liquidität & Red Flags', note: 'L2 ≥ 100 %, Forderungen & Anhang' },
                ],
              },
            },
          ],
          example: {
            problem: 'Kurzcheck „Nordlicht Bikes GmbH“: Umsatz `1.000.000 €`, EBIT `140.000 €`, Operativer Cashflow `150.000 €`, Investitionen (CapEx) `60.000 €`, Liquide Mittel + Forderungen `240.000 €`, kurzfr. Verbindlichkeiten `200.000 €`. Wie lautet dein Urteil?',
            steps: [
              'EBIT-Marge: `(140.000 / 1.000.000) · 100 = 14 %` (stark fürs verarbeitende Gewerbe)',
              'Free Cashflow: `150.000 − 60.000 = +90.000 €` (Operativer CF sogar höher als EBIT → hohe Cash-Qualität!)',
              'Liquidität 2. Grades: `(240.000 / 200.000) · 100 = 120 %` (klar über `100 %`)',
            ],
            answer: 'Kerngesundes Profil: Starke Marge (`14 %`), `+90.000 €` Free Cashflow und solide Liquidität (`120 %`).',
          },
          labs: [
            {
              type: 'formula',
              title: 'Cash-Conversion-Prüfer (FCF / Gewinn)',
              expr: '(fcf / gew) * 100',
              vars: [
                { name: 'fcf', label: 'Free Cashflow', min: -50, max: 250, step: 10, value: 90, unit: 'k€' },
                { name: 'gew', label: 'Jahresüberschuss', min: 10, max: 250, step: 10, value: 100, unit: 'k€' },
              ],
              result: { label: 'FCF-Conversion', unit: '%' },
              ask: 'Ab ~70–80 % FCF-Conversion gilt ein Gewinn als sehr cash-stark. Vergleiche `90 k€` FCF vs. `−20 k€` FCF bei `100 k€` Gewinn!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die 5 Ebenen einer strukturierten Jahresabschluss-Analyse in die logische Reihenfolge vom Geschäftsmodell bis zur Risiko-Detailprüfung.',
              items: [
                'Geschäftsmodell, Wertschöpfung und Umsatzentwicklung verstehen',
                'Profitabilität prüfen (EBIT-Marge, ROE, ROI)',
                'Cashflow-Qualität verifizieren (Operativer CF & Free Cashflow)',
                'Bilanzstabilität testen (EK-Quote, Verschuldungsgrad, Goldene Bilanzregel)',
                'Kurzfristige Liquidität (L2, Working Capital) und Anhang auf Red Flags prüfen',
              ],
              hints: ['Vom Geschäftsmodell über Ertragskraft und Cashflow hin zu Bilanzstruktur und Liquiditäts-/Anhang-Check.'],
            },
            {
              type: 'sheet',
              prompt: 'Führe das Kennzahlen-Audit der „Nordlicht Bikes GmbH“ im Spreadsheet durch: Berechne EBIT-Marge in % (`B8`), Free Cashflow in € (`B9`) und Liquidität 2. Grades in % (`B10`).',
              rows: [
                ['Kennzahl (Nordlicht Bikes GmbH)', 'Wert'],
                ['Umsatzerlöse (€)', '1000000'],
                ['EBIT (€)', '140000'],
                ['Operativer Cashflow (€)', '150000'],
                ['Investitionen / CapEx (€)', '60000'],
                ['Liquide Mittel + Forderungen (€)', '240000'],
                ['Kurzfristige Verbindlichkeiten (€)', '200000'],
                ['EBIT-Marge (%)', ''],
                ['Free Cashflow (€)', ''],
                ['Liquidität 2. Grades (%)', ''],
              ],
              expect: {
                B8: '=(B3/B2)*100',
                B9: '=B4-B5',
                B10: '=(B6/B7)*100',
              },
              hints: ['`B8`: `=(B3/B2)*100`, `B9`: `=B4-B5`, `B10`: `=(B6/B7)*100`.'],
              explain: 'EBIT-Marge `14 %`, Free Cashflow `+90.000 €`, Liquidität 2. Grades `120 %` — ein rundum gesundes Ergebnis.',
            },
            {
              type: 'multi',
              prompt: 'Welche Befunde in einem Jahresabschluss sind ernsthafte **Red Flags**?',
              options: [
                'Offene Kundenforderungen steigen dreimal so schnell wie der Umsatz',
                'Trotz steigendem Buchgewinn ist der Operative Cashflow drei Jahre in Folge negativ',
                'Das Anlagevermögen wird zu 125 % durch Eigenkapital und langfristige Darlehen gedeckt',
                'Der Jahresüberschuss ist nur positiv, weil ein Firmengebäude einmalig verkauft wurde',
              ],
              correct: [0, 1, 3],
              hints: ['Eine Anlagendeckung von `125 %` ist ein Stärkesignal, keine Red Flag!'],
            },
            {
              type: 'spotError',
              prompt: 'Finde die gefährliche Lücke in dieser Kaufempfehlung für eine Beteiligung.',
              steps: [
                'Die Zielgesellschaft weist eine beeindruckende Eigenkapitalrendite (ROE) von 32 % aus.',
                'Ihr Umsatz ist im letzten Jahr um 22 % gewachsen.',
                'Damit sind alle wichtigen Zahlen geprüft — wir können ohne Blick auf Verschuldungsgrad, Cashflow und Anhang sofort unterschreiben.',
              ],
              errorIndex: 2,
              fixes: [
                'Ohne Prüfung von **Verschuldungsgrad** (extrem wenig EK bläht ROE auf), **Cashflow** (echter Geldfluss?) und **Anhang** (versteckte Risiken/Fristenkongruenz) ist eine Kaufentscheidung fahrlässig.',
                'Eine ROE von 32 % ist gesetzlich verboten.',
                'Umsatzwachstum spielt bei einer Bewertung keine Rolle.',
              ],
              correctFix: 0,
              hints: ['Was kann eine hohe ROE künstlich aufblähen, und was versteckt sich gern im Cashflow und Anhang?'],
            },
            {
              type: 'scenario',
              prompt: 'Analyse-Finale: Als Analyst/in prüfst du den Jahresabschluss der „AlpenSolar GmbH“ für einen 500.000-€-Wachstumskredit. Triff drei fundierte Prüfentscheidungen!',
              start: 'bilanz',
              meters: [
                { id: 'sicherheit', label: 'Analyse-Qualität', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'risiko', label: 'Restrisiko', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'bilanz',
                  text: 'Die GuV der AlpenSolar GmbH glänzt: +30 % Umsatz, +180.000 € Gewinn. Doch beim Blick in die Kapitalflussrechnung siehst du: Operativer Cashflow −90.000 € und Forderungen +260.000 €. Wie gehst du vor?',
                  choices: [
                    {
                      text: 'Tiefenprüfung anfordern: Altersstruktur der offenen Forderungen und Storno-/Rücksendequoten im Anhang prüfen',
                      next: 'deckung',
                      score: 2,
                      feedback: 'Volltreffer! Die Prüfung zeigt: Ein Großkunde in Schieflage schuldet 180.000 € — dringend wertberichtigen!',
                      effects: { sicherheit: 20, risiko: -20 },
                    },
                    {
                      text: 'Den negativen Cashflow ignorieren, da der Gewinn von +180.000 € groß genug ist',
                      next: 'deckung',
                      score: 0,
                      feedback: 'Kritischer Fehler! Unbezahlte Forderungen eines insolventen Großkunden können den gesamten Jahresgewinn vernichten.',
                      effects: { sicherheit: -20, risiko: 25 },
                    },
                  ],
                },
                {
                  id: 'deckung',
                  text: 'Zweiter Befund: Anlagevermögen `800.000 €`, Eigenkapital `250.000 €`, langfristige Kredite `350.000 €` (Anlagendeckung II = `75 %`), kurzfristiger Kontokorrent `320.000 €` (Liquidität 2. Grades = `78 %`). Was schlägst du vor?',
                  choices: [
                    {
                      text: 'Kredit nur genehmigen, wenn ein Teil zur Umschuldung des kurzfristigen Dispos dient (Fristenkongruenz & L2 ≥ 100 % wiederherstellen)',
                      next: 'urteil',
                      score: 2,
                      feedback: 'Professionell! Die Umschuldung schließt die Fristenlücke und senkt zudem die teuren Dispozinsen.',
                      effects: { sicherheit: 15, risiko: -15 },
                    },
                    {
                      text: 'Einen weiteren kurzfristigen 6-Monats-Kredit für neue Produktionsmaschinen vergeben',
                      next: 'urteil',
                      score: 0,
                      feedback: 'Verschärft den Verstoß gegen die Goldene Bilanzregel drastisch!',
                      effects: { sicherheit: -15, risiko: 20 },
                    },
                  ],
                },
                {
                  id: 'urteil',
                  text: 'Abschluss-Votum fürs Kredit-Komitee: Das Kerngeschäft (EBIT-Marge `11 %` nach Forderungskorrektur) ist solide, aber Working Capital und Fristenstruktur brauchen klare Leitplanken. Wie lautet dein finales Votum?',
                  choices: [
                    {
                      text: 'Bedingte Zusage mit Covenants: Forderungs-Absicherung, Umschuldung auf langfristiges Darlehen & vierteljährliches Cashflow-Reporting',
                      score: 2,
                      feedback: 'Meisterhaft! Du verbindest unternehmerisches Wachstum mit hartem Risikomanagement — wie ein echter Profi-Analyst.',
                      effects: { sicherheit: 15, risiko: -15 },
                    },
                    {
                      text: 'Blanko-Zusage ohne Auflagen, allein auf Basis des ausgewiesenen Vorjahresgewinns',
                      score: 0,
                      feedback: 'Unverantwortlich — ohne Auflagen droht bei der nächsten Zahlungsstockung der Ausfall.',
                      effects: { sicherheit: -15, risiko: 20 },
                    },
                  ],
                },
              ],
              hints: ['Prüfe immer Cashflow vs. Gewinn, fordere Fristenkongruenz (Anlagendeckung II ≥ 100 %) und sichere Risiken über klare Auflagen ab.'],
              explain: 'Gute Unternehmensanalyse verlässt sich nie auf eine einzelne Schönwetter-Zahl, sondern verknüpft GuV, Cashflow, Bilanzstruktur und Anhang.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sacc-st4-test', now, {
      kind: 'general',
      topic: 'Stufentest 4: Kennzahlen, Liquidität & Jahresabschluss-Analyse',
      intro: 'Das große Abschluss-Examen: Zeige, dass du Rentabilität, Liquiditätsgrade, Working Capital, Goldene Bilanzregel und Red Flags souverän beherrschst.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Ein Unternehmen erzielt `600.000 €` Umsatz und `90.000 €` EBIT. Berechne die **EBIT-Marge** in Prozent.',
          answer: { type: 'number', value: '15', tolerance: 0.1 },
          hints: ['`(90.000 / 600.000) · 100`.'],
          steps: ['`90.000 / 600.000 · 100 = 15 %`'],
        },
        {
          type: 'calc',
          problem: 'Liquide Mittel `60.000 €`, kurzfristige Forderungen `120.000 €`, kurzfristiges Fremdkapital `150.000 €`. Berechne die **Liquidität 2. Grades** in Prozent.',
          answer: { type: 'number', value: '120', tolerance: 0.1 },
          hints: ['`((60.000 + 120.000) / 150.000) · 100`.'],
          steps: ['`180.000 / 150.000 · 100 = 120 %`'],
        },
        {
          type: 'calc',
          problem: 'Umlaufvermögen `280.000 €`, kurzfristiges Fremdkapital `190.000 €`. Wie hoch ist das **Working Capital** in Euro?',
          answer: { type: 'number', value: '90000', tolerance: 1 },
          hints: ['`280.000 − 190.000`.'],
          steps: ['`280.000 − 190.000 = 90.000 €`'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Kennzahl der passenden Analysekategorie zu.',
          groups: ['Rentabilität', 'Liquidität', 'Finanzierungsstabilität'],
          items: [
            { text: 'Eigenkapitalrendite (ROE) und EBIT-Marge', group: 0 },
            { text: 'Liquidität 2. Grades und Working Capital', group: 1 },
            { text: 'Eigenkapitalquote und Verschuldungsgrad', group: 2 },
            { text: 'Anlagendeckungsgrad II (Goldene Bilanzregel)', group: 2 },
            { text: 'Gesamtkapitalrendite (ROI)', group: 0 },
          ],
          hints: ['Ertrag im Verhältnis zu Umsatz/Kapital = Rentabilität; Zahlungsfähigkeit = Liquidität; Kapitalstruktur & Fristen = Stabilität.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehlschluss in dieser Jahresabschluss-Bewertung.',
          steps: [
            'Eine Firma steigert ihren Jahresüberschuss durch den einmaligen Verkauf ihres Bürogebäudes um 150.000 €.',
            'Ihr Operativer Cashflow liegt bei −40.000 € und die Liquidität 2. Grades ist auf 72 % gefallen.',
            'Weil der Jahresüberschuss gestiegen ist, verbessert sich die operative Ertragskraft und die Firma braucht keinerlei Maßnahmen.',
          ],
          errorIndex: 2,
          fixes: [
            'Der Gewinn stammt aus einem **Einmaleffekt** (Gebäudeverkauf), während negativer Operativer Cashflow und Liquidität 2. Grades unter `100 %` ernste operative und Liquiditätsprobleme anzeigen!',
            'Ein Gebäudeverkauf ist immer Teil des laufenden Kerngeschäfts.',
            'Eine Liquidität 2. Grades von 72 % ist ideal.',
          ],
          correctFix: 0,
          hints: ['Kann man dasselbe Bürogebäude jedes Jahr wieder verkaufen?'],
        },
      ],
    }),
    project: {
      title: 'Abschluss-Projekt Stufe 4: 1-Seiten-Jahresabschluss-Check',
      brief: 'Erstelle eine strukturierte 1-Seiten-Unternehmensanalyse für einen realen Geschäftsbericht (z. B. ein börsennotiertes DACH-Unternehmen deiner Wahl oder eine fiktive GmbH) nach dem 5-Ebenen-Framework.',
      steps: [
        'Trage die 8 Basiswerte zusammen: Umsatz, EBIT, Jahresüberschuss, Operativer Cashflow, Investitionen (CapEx), Eigenkapital, Bilanzsumme sowie kurzfristige Aktiva/Passiva.',
        'Berechne mindestens 6 Kennzahlen: EBIT-Marge, ROE, EK-Quote, Free Cashflow, Liquidität 2. Grades und Working Capital.',
        'Formuliere ein klares 5-Sätze-Fazit mit den 2 größten Stärken, 2 möglichen Risiken/Red Flags und deiner Gesamtbewertung.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Alle 8 Basisdaten sauber aus Bilanz, GuV und Cashflow-Rechnung zusammengetragen', points: 3 },
        { criterion: 'Mindestens 6 Kennzahlen formelgerecht und rechnerisch fehlerfrei ermittelt', points: 4 },
        { criterion: 'Schlüssiges Management-Fazit mit Stärken, Red Flags und fundiertem Gesamturteil', points: 3 },
      ],
      solution: `**1-Seiten-Jahresabschluss-Check: Muster-GmbH (Mittelstand DACH)**

1. **Basiswerte (in T€):** Umsatz \`2.000\`, EBIT \`260\`, Jahresüberschuss \`170\`, Operativer CF \`240\`, CapEx \`110\`, Eigenkapital \`720\`, Bilanzsumme \`1.800\`, Anlagevermögen \`900\`, langfristiges FK \`480\`, Umlaufvermögen \`900\` (davon Cash+Ford. \`660\`), kurzfr. FK \`600\`.
2. **Kennzahlen:**
   - *EBIT-Marge:* \`260 / 2.000 = 13,0 %\`
   - *ROE:* \`170 / 720 = 23,6 %\`
   - *EK-Quote:* \`720 / 1.800 = 40,0 %\`
   - *Free Cashflow:* \`240 − 110 = +130 T€\` (Cash-Conversion \`76,5 %\`)
   - *Liquidität 2. Grades:* \`660 / 600 = 110,0 %\` · *Working Capital:* \`900 − 600 = +300 T€\`
   - *Anlagendeckung II:* \`(720 + 480) / 900 = 133,3 %\`
3. **Fazit:** Sehr solide operative Marge (\`13 %\`) und hohe Cash-Qualität (\`+130 T€\` Free Cashflow) bei robuster Kapitalstruktur (\`40 %\` EK-Quote, Goldene Bilanzregel klar erfüllt). Als Risiken sind Vorratsbestand (\`240 T€\`) und Kundenkonzentration im Anhang laufend zu beobachten — insgesamt klar investierbares, kerngesundes Profil.`,
    },
  };

  return {
    id: 'starter-accounting',
    starterVersion: STARTER_VERSION,
    topic: 'Buchhaltung, Bilanz & BWL-Grundlagen',
    title: 'Buchhaltung, Bilanz & BWL-Grundlagen',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 3,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Wirtschaft, Buchhaltung & Alltagsrecht (DACH)', why: 'VWL-Märkte, Steuerinzidenz und DACH-Alltagsrecht vertiefen' },
      { title: 'Börse & Finanzen verstehen', why: 'Unternehmenskennzahlen direkt für Aktien, ETFs & Depots anwenden' },
    ],
    plan: {
      approach:
        'In 4 ultrapraktischen Stufen (12 Lektionen) meisterst du BWL, Bilanz und doppelte Buchführung komplett offline: von Wertschöpfung, DACH-Rechtsformen, Bilanzwaage und den 4 Bilanzveränderungen über „Soll an Haben“, GuV, Abschreibungen und Rückstellungen bis zu Break-Even, Marge vs. Aufschlag, DACH-MwSt, Cashflow, Rentabilitäts- & Liquiditätskennzahlen und echter Jahresabschluss-Analyse.',
      duration: 'ca. 4–5 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
