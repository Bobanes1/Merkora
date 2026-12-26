import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeSet } from './common';

export function buildLawDachSkill(now: number): Skill {
  /* ==========================================================================
     STUFE 1: RECHTSSYSTEM, GUTACHTENSTIL & VERTRAGSSCHLUSS
     ========================================================================== */
  const s1: Stage = {
    id: 'slaw-st1',
    name: 'Stufe 1: Rechtssystem, Gutachtenstil & Vertragsschluss',
    goal: 'Privatrecht von Öffentlichem Recht trennen, DACH-Gesetzbücher (BGB, OR/ZGB, ABGB) sicher einordnen, Fälle im Gutachtenstil prüfen und Vertragsschlüsse samt Geschäftsfähigkeit durchblicken.',
    sheet: `# Alltagsrecht & Vertragsrecht (DACH) · Stufe 1 – Spickzettel

> **Hinweis zur Orientierung:** Dieser Kurs vermittelt kompaktes Grundlagenwissen für Alltag & Ausbildung im DACH-Raum (DE · CH · AT). Er ersetzt im konkreten Streitfall keine individuelle Rechtsberatung.

- **Privatrecht vs. Öffentliches Recht:** Im **Privatrecht** stehen sich Bürger oder Unternehmen auf **Augenhöhe** (Gleichordnung) gegenüber — z. B. Kauf-, Miet- oder Arbeitsvertrag. Im **Öffentlichen Recht** handelt der Staat hoheitlich (**Über-/Unterordnung**) — z. B. Steuerbescheid, Bußgeld, Polizei, Strafrecht.
- **Zivilgesetzbücher im DACH-Raum:**
  - **Deutschland (DE):** **BGB** (Bürgerliches Gesetzbuch, zitiert mit \`§\`)
  - **Schweiz (CH):** **ZGB** (Personen-, Familien-, Erb-, Sachenrecht) & **OR** (Obligationenrecht: Verträge, Haftung, Arbeit, Miete — zitiert mit \`Art.\`)
  - **Österreich (AT):** **ABGB** (Allgemeines bürgerliches Gesetzbuch, zitiert mit \`§\`, ergänzt durch Spezialgesetze wie KSchG, FAGG, MRG)
- **Zwingendes vs. Dispositives Recht:** *Dispositives Recht* gilt nur, wenn nichts anderes vereinbart wurde. *Zwingendes Recht* (z. B. Verbraucherschutz, Formvorschriften) kann man **nicht** einfach per Vertrag wegkürzen!
- **Gutachtenstil (O-D-S-E):** **1. Obersatz** (offene Hypothese: *Wer will Was von Wem Woraus?*) → **2. Definition** (abstrakte Regel) → **3. Subsumtion** (konkrete Fakten unter die Regel prüfen) → **4. Ergebnis** (klare Antwort).
- **Vertragsschluss & Preisschild:** Ein Vertrag entsteht durch **Antrag** und **Annahme**. Schaufenster, Kataloge und Online-Shops sind in **DE & AT** regelmäßig nur eine unverbindliche **invitatio ad offerendum** (in der **CH** wertet Art. 7 Abs. 3 OR die Auslage mit Preis im Schaufenster im Zweifel als Antrag — im Webshop schließen AGB dies meist aus!).
- **Geschäftsfähigkeit / Handlungsfähigkeit:** Unter 18 gelten strenge Schutzgrenzen (**DE:** 0–6 geschäftsunfähig, 7–17 beschränkt + Taschengeldparagraph \`§ 110 BGB\`; **AT:** unmündig 7–13, mündig 14–17 \`§ 170 ABGB\`; **CH:** Urteilsfähigkeit + Volljährigkeit ab 18 \`Art. 13/19 ZGB\`).`,
    lessons: [
      /* ----------------------------------------------------------------------
         LEKTION 1: Privatrecht vs. Öffentliches Recht & Rechtsquellen im DACH-Raum
         ---------------------------------------------------------------------- */
      {
        id: 'slaw-l1',
        title: 'Privatrecht vs. Öffentliches Recht & Rechtsquellen im DACH-Raum',
        goal: 'Privatrecht und Öffentliches Recht sauber trennen, BGB, OR/ZGB und ABGB richtig verorten und zwingendes von dispositivem Recht unterscheiden.',
        set: makeSet('slaw-l1-set', now, {
          kind: 'law',
          topic: 'Privatrecht, Öffentliches Recht & DACH-Rechtsquellen',
          intro: 'Mietvertrag, Strafzettel, Online-Kauf, Steuerbescheid: Jeden Tag bewegst du dich in unterschiedlichen Rechtsgebieten. In dieser Lektion lernst du die Landkarte des DACH-Rechts — als Orientierungskurs für deinen Alltag (keine individuelle Rechtsberatung).',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: 'Die Rechts-Landkarte für DE, CH & AT',
            role: 'Rechts-Lotse im DACH-Alltag',
            setting: 'In deinem Postfach liegen gleichzeitig eine Stromrechnung, ein Parkbußgeld, eine Online-Shop-Bestellung und ein neuer Mietvertrag.',
            goal: 'Ordne jeden Vorgang dem richtigen Rechtsgebiet, dem passenden Gesetzbuch und der richtigen Rangstufe zu.',
          },
          glossary: [
            { term: 'Privatrecht (Zivilrecht)', def: 'Regelt Rechtsbeziehungen zwischen rechtlich gleichgestellten Privatpersonen und Unternehmen (z. B. Verträge, Haftung).' },
            { term: 'Öffentliches Recht', def: 'Regelt das Verhältnis zwischen hoheitlichem Staat und Bürger (z. B. Verwaltungs-, Steuer-, Verfassungs- und Strafrecht).' },
            { term: 'Dispositives Recht', def: 'Gesetzliche Standardregeln, die Vertragsparteien einvernehmlich abändern dürfen (Gegenteil: zwingendes Recht).' },
          ],
          hook: {
            title: 'Erst sortieren: Wer steht dir gegenüber?',
            text: 'Am selben Morgen bekommst du (A) ein Bußgeld von der Stadt wegen Falschparkens und (B) eine Mahnung deines Fitnessstudios wegen eines offenen Monatsbeitrags. Gehören beide Fälle ins selbe Rechtsgebiet?',
            analogy: 'Wie der Unterschied zwischen einer roten Karte vom Schiedsrichter (Hoheitsgewalt) und einer Absprache unter Mitspielern (Augenhöhe).',
            check: {
              type: 'choice',
              q: 'Wie ordnest du Bußgeld (A) und Fitnessstudio-Mahnung (B) richtig zu?',
              options: [
                'A = Öffentliches Recht (Staat handelt hoheitlich), B = Privatrecht (Vertrag auf Augenhöhe)',
                'Beide gehören ins Privatrecht, weil beide Geld fordern',
                'Beide gehören ins Strafrecht, weil eine Mahnung droht',
              ],
              correct: 0,
              why: 'Die Stadt setzt als Behörde einseitig öffentliches Recht durch; das Fitnessstudio stützt sich auf einen freiwillig geschlossenen privatrechtlichen Vertrag.',
            },
          },
          bites: [
            {
              title: 'Privatrecht vs. Öffentliches Recht: Gleichordnung oder Hoheitsgewalt?',
              text: 'Die wichtigste Weiche im Recht lautet: **Privatrecht** oder **Öffentliches Recht**? Im **Privatrecht** (Zivilrecht) begegnen sich Menschen und Firmen auf **Augenhöhe** — niemand kann dem anderen einseitig Pflichten aufdrücken; es gilt **Privatautonomie** (Vertragsfreiheit). Im **Öffentlichen Recht** tritt der Staat mit **Hoheitsgewalt** auf (Über-/Unterordnung): Steuerbescheid, Baugenehmigung, Führerscheinentzug und auch das **Strafrecht** (Staatsanwaltschaft gegen Beschuldigte).',
              analogy: 'Privatrecht = Handschlag am runden Tisch. Öffentliches Recht = Behördenbescheid mit Stempel.',
              figure: 0,
              takeaway: 'Prüffrage: Handelt der Staat hoheitlich? Ja = Öffentliches Recht · Nein (Augenhöhe) = Privatrecht.',
              check: {
                type: 'tf',
                statement: 'Das Strafrecht gehört systematisch zum Öffentlichen Recht, weil allein der Staat Strafen verhängt und verfolgt.',
                answer: true,
                why: 'Genau: Im Strafrecht klagt nicht der Geschädigte privat auf Gefängnis, sondern der Staat (Staatsanwaltschaft) setzt das staatliche Strafmonopol durch.',
              },
            },
            {
              title: 'Die großen Zivilgesetzbücher im DACH-Raum: BGB, OR/ZGB & ABGB',
              text: 'Alle drei DACH-Länder teilen eine gemeinsame Rechtstradition, haben aber eigene Gesetzbücher: In **Deutschland** regelt das **BGB** (Bürgerliches Gesetzbuch, Paragraphen \`§\`) Kauf, Miete, Arbeit und Haftung. In der **Schweiz** teilt sich das Privatrecht auf **ZGB** (Zivilgesetzbuch: Personen-, Familien-, Erb-, Sachenrecht) und **OR** (Obligationenrecht: Verträge, Haftung, Miete, Arbeit — zitiert mit Artikeln \`Art.\`). In **Österreich** bildet das **ABGB** (Allgemeines bürgerliches Gesetzbuch, \`§\`) das Fundament, ergänzt durch wichtige Sondergesetze wie KSchG (Konsumentenschutz), FAGG (Fernabsatz) und MRG (Mietrecht). Zudem gilt in DE & AT direktes **EU-Recht** (z. B. DSGVO), während die Schweiz als Nicht-EU-Staat eigene Gesetze erlässt.',
              figure: 1,
              takeaway: 'DE = BGB (§) · CH = ZGB & OR (Art.) · AT = ABGB (§) + Sondergesetze (KSchG/FAGG/MRG).',
              check: {
                type: 'choice',
                q: 'Wo findest du im Schweizer Recht die Regeln zu Kaufvertrag, Mietvertrag und Arbeitsvertrag?',
                options: [
                  'Im Obligationenrecht (OR), zitiert mit „Art.“',
                  'Im deutschen BGB, weil es für den gesamten DACH-Raum gilt',
                  'Im österreichischen ABGB',
                ],
                correct: 0,
                why: 'In der Schweiz regelt das OR (5. Teil des ZGB) das gesamte Vertrags- und Haftungsrecht und nutzt „Art.“ statt „§“.',
              },
            },
            {
              title: 'Normenhierarchie, zwingendes Recht & Aufbau einer Rechtsnorm',
              text: 'Gesetze stehen nicht wahllos nebeneinander, sondern in einer **Normenhierarchie**: Ganz oben steht die **Verfassung** (DE: Grundgesetz GG · CH: Bundesverfassung BV · AT: B-VG; für DE/AT zusätzlich Anwendungsvorrang des EU-Rechts), darunter **Parlamentsgesetze** (BGB, OR, ABGB), darunter **Verordnungen** und ganz unten individuelle **Verträge**. Wichtig: **Dispositives Recht** darfst du im Vertrag abändern (z. B. Zahlungsziel); **zwingendes Recht** (z. B. Arbeitnehmer- oder Verbraucherschutz) bricht jede widersprechende Vertragsklausel! Und fast jede Norm folgt der Wenn-Dann-Logik: **Tatbestand** (Voraussetzungen) → **Rechtsfolge** (Ergebnis).',
              contrast: {
                myth: '„Unterschrieben ist unterschrieben — was im Vertrag steht, gilt immer, egal was das Gesetz sagt!“',
                reality: 'Verträge dürfen nur *dispositives* Recht ändern. Verstößt eine Klausel gegen **zwingendes Recht** (z. B. pauschaler Gewährleistungsausschluss eines Händlers gegenüber Verbrauchern), ist die Klausel unwirksam!',
                why: 'Zwingendes Recht schützt die typischerweise schwächere Vertragspartei (Verbraucher, Mieter, Arbeitnehmer).',
              },
              takeaway: 'Höheres & zwingendes Recht schlägt Vertragsklauseln — und jede Norm besteht aus Tatbestand (Wenn) + Rechtsfolge (Dann).',
              check: {
                type: 'choice',
                q: 'Ein Unternehmer schreibt in seinen Vertrag mit einem Verbraucher eine Klausel, die gegen eine **zwingende** gesetzliche Schutzvorschrift verstößt. Was gilt?',
                options: [
                  'Die Klausel ist unwirksam; stattdessen greift das zwingende Gesetz',
                  'Der Vertrag schlägt immer das Gesetz, solange beide unterschrieben haben',
                  'Das gesamte Gesetz wird dadurch aufgehoben',
                ],
                correct: 0,
                why: 'Zwingendes Recht kann nicht zum Nachteil der geschützten Partei abbedungen werden.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die zwei großen Säulen jeder DACH-Rechtsordnung: Privatrecht (Augenhöhe) vs. Öffentliches Recht (Hoheitsgewalt).',
              diagram: {
                type: 'compare',
                title: 'Privatrecht vs. Öffentliches Recht',
                columns: [
                  {
                    title: 'Privatrecht (Zivilrecht)',
                    items: [
                      'Prinzip: Gleichordnung (Augenhöhe)',
                      'Bürger ↔ Bürger oder Unternehmen',
                      'Beispiele: Kauf, Miete, Arbeit, Haftung',
                      'Instrument: Vertrag & Klage',
                    ],
                  },
                  {
                    title: 'Öffentliches Recht',
                    items: [
                      'Prinzip: Über- & Unterordnung',
                      'Staat (hoheitlich) ↔ Bürger',
                      'Beispiele: Steuer, Polizei, Bauamt, Strafrecht',
                      'Instrument: Gesetz, Bescheid, Bußgeld',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Die drei zentralen Zivilgesetzbücher im DACH-Raum im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'DACH-Zivilrecht: BGB · OR/ZGB · ABGB',
                columns: [
                  { title: 'Deutschland (DE)', items: ['BGB (§-Zitierweise)', 'EU-Recht direkt wirksam', 'Spezial: KSchG, HGB, UrhG'] },
                  { title: 'Schweiz (CH)', items: ['ZGB & OR (Art.-Zitierweise)', 'Kein EU-Mitglied (eigenes DSG/OR)', 'Klares, prägnantes Gesetzesdeutsch'] },
                  { title: 'Österreich (AT)', items: ['ABGB (§-Zitierweise)', 'EU-Recht direkt wirksam', 'Spezial: KSchG, FAGG, MRG, AngG'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Analysiere diese drei Alltagssituationen: (1) Ein Berliner Mieter streitet mit seiner Vermieterin über die Kaution. (2) Eine Zürcherin ficht einen Steuerbescheid an. (3) Ein Wiener kauft online Kopfhörer bei einem Händler. Welches Rechtsgebiet und welche Hauptgesetze greifen?',
            steps: [
              '(1) Mieter ↔ Vermieterin stehen auf Augenhöhe → **Privatrecht (DE)**, Hauptgesetz: **BGB** (§§ 535 ff., § 551 BGB).',
              '(2) Bürgerin ↔ Finanzbehörde im Hoheitsverhältnis → **Öffentliches Recht (CH)** (Steuerrecht / Verwaltungsverfahrensrecht, kein OR!).',
              '(3) Verbraucher ↔ Händler im Online-Shop → **Privatrecht (AT)**, Hauptgesetze: **ABGB** sowie Sondergesetze **KSchG** & **FAGG** (EU-geprägtes Verbraucherrecht).',
            ],
            answer: '(1) Privatrecht DE (BGB), (2) Öffentliches Recht CH (Steuerrecht), (3) Privatrecht AT (ABGB / KSchG / FAGG).',
            whatIf: {
              question: 'Was ändert sich, wenn die Stadt selbst als Mieterin ein Bürogebäude von einer Privatfirma anmietet?',
              answer: 'Dann tritt die Stadt ausnahmsweise **nicht hoheitlich**, sondern wie eine Privatperson am Markt auf — es gilt ganz normales **Privatrecht** (Mietrecht)!',
            },
          },
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jeden Alltagsfall dem richtigen Rechtsgebiet zu: Privatrecht oder Öffentliches Recht?',
              groups: ['Privatrecht (Augenhöhe)', 'Öffentliches Recht (Hoheitsgewalt)'],
              items: [
                { text: 'Kauf eines gebrauchten Fahrrads über ein Kleinanzeigen-Portal', group: 0 },
                { text: 'Einkommensteuerbescheid des Finanzamts', group: 1 },
                { text: 'Streit über eine verspätete Gehaltszahlung im Arbeitsverhältnis', group: 0 },
                { text: 'Bußgeldbescheid wegen 25 km/h zu schnellem Fahren', group: 1 },
                { text: 'Strafverfahren der Staatsanwaltschaft wegen Betrugs', group: 1 },
                { text: 'Schadensersatzforderung nach einem versehentlich umgeworfenen Laptop', group: 0 },
              ],
              hints: ['Frag dich bei jedem Punkt: Tritt der Staat hoheitlich mit Bescheid/Strafe auf, oder geht es um Ansprüche unter Gleichgeordneten?'],
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Rechtsquelle bzw. Besonderheit dem passenden DACH-Land zu.',
              groups: ['Deutschland (DE)', 'Schweiz (CH)', 'Österreich (AT)'],
              items: [
                { text: 'Bürgerliches Gesetzbuch (BGB), zitiert mit „§“', group: 0 },
                { text: 'Obligationenrecht (OR) & ZGB, zitiert mit „Art.“', group: 1 },
                { text: 'Allgemeines bürgerliches Gesetzbuch (ABGB) + FAGG & MRG', group: 2 },
                { text: 'Eigenständiges revidiertes Datenschutzgesetz (DSG) statt direkter EU-DSGVO', group: 1 },
                { text: 'Grundgesetz (GG) als Verfassung + direkt geltendes EU-Recht', group: 0 },
                { text: 'Bundes-Verfassungsgesetz (B-VG) + Konsumentenschutzgesetz (KSchG)', group: 2 },
              ],
              hints: ['DE = BGB/GG; CH = ZGB/OR/Art./kein EU-Mitglied; AT = ABGB/B-VG/KSchG/FAGG/MRG.'],
            },
            {
              type: 'order',
              prompt: 'Bringe diese Rechtsquellen von der höchsten Rangstufe (oben) bis zur konkretesten Ebene (unten) in die richtige Normenhierarchie.',
              items: [
                'Verfassung (GG / BV / B-VG)',
                'Parlamentsgesetz (z. B. BGB, OR, ABGB)',
                'Rechtsverordnung der Verwaltung',
                'Individueller Vertrag zwischen zwei Privatpersonen',
              ],
              hints: ['Die Verfassung steht ganz oben, der individuelle Vertrag muss sich den zwingenden Gesetzen darüber unterordnen.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den juristischen Grundfehler in dieser Alltags-Argumentation.',
              steps: [
                'Jonas hat seinen Handyvertrag in der Schweiz abgeschlossen, bezahlt aber zwei Monatsrechnungen nicht.',
                'Der Mobilfunkanbieter schickt eine Mahnung aus dem privatrechtlichen Vertrag (OR).',
                'Jonas’ Freund behauptet: „Weil du deine Rechnung nicht gezahlt hast, kann der Anbieter dich direkt vor dem Zivilgericht zu 6 Monaten Haft nach dem BGB verurteilen lassen!“',
              ],
              errorIndex: 2,
              fixes: [
                'Gleich dreifach falsch: In der Schweiz gilt das **OR** (nicht das deutsche BGB), und Zivilgerichte im Privatrecht sprechen **keine Freiheitsstrafen** aus — Strafen gehören ins Öffentliche Recht (Strafrecht).',
                'In der Schweiz gilt für Handyverträge automatisch das deutsche BGB.',
                'Mobilfunkanbieter dürfen bei Zahlungsverzug selbst Haftstrafen verhängen.',
              ],
              correctFix: 0,
              hints: ['Welches Land liegt vor — und darf ein privates Unternehmen bzw. Zivilgericht Freiheitsstrafen verhängen?'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu zwingendem Recht, dispositivem Recht und dem Aufbau einer Rechtsnorm stimmen?',
              options: [
                'Zwingendes Recht kann durch einen Vertrag nicht zum Nachteil der geschützten Partei abbedungen werden',
                'Dispositives Recht greift als Auffangregel, wenn die Parteien im Vertrag nichts Abweichendes vereinbaren',
                'Eine klassische Rechtsnorm besteht aus Tatbestand („Wenn…“) und Rechtsfolge („Dann…“)',
                'Ein unterschriebener Privatvertrag steht in der Normenhierarchie immer über der Verfassung',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4 anhand der Normenhierarchie!'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 2: Juristisch denken: Obersatz, Definition, Subsumtion, Ergebnis
         ---------------------------------------------------------------------- */
      {
        id: 'slaw-l2',
        title: 'Juristisch denken: Obersatz, Definition, Subsumtion, Ergebnis',
        goal: 'Jeden Rechtsfall strukturiert mit der 4-W-Frage und dem Gutachtenstil (O-D-S-E) prüfen und Sachverhaltsfakten treffsicher unter Tatbestandsmerkmale subsumieren.',
        set: makeSet('slaw-l2-set', now, {
          kind: 'law',
          topic: 'Gutachtenstil & Subsumtion (O-D-S-E)',
          intro: 'Gute juristische Antworten basieren nicht auf Bauchgefühl, sondern auf einer glasklaren Prüfmethode. Mit dem **Gutachtenstil** zerlegst du jeden Alltags- oder Prüfungsfall in vier logische Schritte.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Prüfbaum-Training: Vom Bauchgefühl zur Beweiskette',
            role: 'Junior-Fallprüfer/in',
            setting: 'Ein Streitfall liegt als kurzer Sachverhalt vor — mit relevanten Fakten und gezielten Ablenkern.',
            goal: 'Beherrsche Obersatz, Definition, Subsumtion und Ergebnis so sicher, dass du im Subsumtions-Labor den gesamten Prüfbaum knackst.',
          },
          glossary: [
            { term: 'Anspruchsgrundlage', def: 'Die konkrete Rechtsnorm, die bei erfülltem Tatbestand das gewünschte Recht gewährt (z. B. Schadensersatz, Nacherfüllung).' },
            { term: 'Gutachtenstil', def: 'Offene, ergebnisorientierte Prüfmethode in 4 Schritten: Obersatz → Definition → Subsumtion → Ergebnis.' },
            { term: 'Subsumtion', def: 'Das prüfende Abgleichen konkreter Tatsachen aus dem Sachverhalt mit der abstrakten juristischen Definition.' },
          ],
          hook: {
            title: 'Warum Bauchgefühl im Recht trügt',
            text: 'Zwei Personen lesen denselben Streitfall. Person A schreibt: *„Klar muss der Laden das Geld zurückgeben, das wäre sonst voll unfair!“* Person B schreibt: *„K könnte gegen V einen Anspruch auf Rückzahlung aus § … haben. Dazu müsste ein wirksamer Rücktritt vorliegen…“* Warum überzeugt Person B vor Gericht und in Prüfungen?',
            check: {
              type: 'choice',
              q: 'Was macht Person Bs Einstieg juristisch so viel stärker?',
              options: [
                'Sie formuliert eine offene Prüffrage (Obersatz) mit konkreter Anspruchsgrundlage, statt das Ergebnis voreilig zu behaupten',
                'Sie benutzt möglichst viele komplizierte Fremdwörter',
                'Sie verzichtet komplett auf den Sachverhalt',
              ],
              correct: 0,
              why: 'Im Gutachtenstil stellst du zuerst eine überprüfbare Hypothese auf und arbeitest dann Schritt für Schritt alle gesetzlichen Voraussetzungen ab.',
            },
          },
          bites: [
            {
              title: 'Die Startfrage vor jedem Fall: Wer will Was von Wem Woraus?',
              text: 'Bevor du auch nur einen Satz schreibst, stellst du die goldene **4-W-Frage**: **Wer** (Anspruchsteller, z. B. Käuferin) **will Was** (konkretes Ziel, z. B. 500 € Rückzahlung oder Reparatur) **von Wem** (Anspruchsgegner, z. B. Händler) **Woraus** (konkrete Anspruchsgrundlage im Gesetz, z. B. \`§§ 437, 439 BGB\` oder \`Art. 41 OR\`)? Aus dieser 4-W-Frage entsteht direkt dein **Obersatz** im Konjunktiv (*„könnte … haben“*).',
              analogy: 'Wie ein Navi: Ohne Start, Ziel und Route fährst du im Kreis.',
              takeaway: 'Jede Falllösung startet mit: Wer will Was von Wem Woraus?',
              check: {
                type: 'choice',
                q: 'Welcher Satz beantwortet die 4-W-Frage („Wer will Was von Wem Woraus?“) vollständig als Obersatz?',
                options: [
                  '„Jonas könnte gegen den Sporthändler ein Rücktrittsrecht beim Online-Kauf aus §§ 11, 18 FAGG haben.“',
                  '„Der Sporthändler verhält sich kundenunfreundlich.“',
                  '„Fernabsatzverträge sind Verträge über das Internet.“',
                ],
                correct: 0,
                why: 'Hier sind Wer (Jonas), Was (Rücktrittsrecht), von Wem (Sporthändler) und Woraus (§§ 11, 18 FAGG) sauber im Konjunktiv vereint.',
              },
            },
            {
              title: 'Die 4 Schritte des Gutachtenstils (O-D-S-E) vs. Urteilsstil',
              text: 'Der **Gutachtenstil** führt die Leserin ergebnisoffen zur Lösung: **1. Obersatz** (*„… könnte … haben.“*), **2. Definition** (*„Ein X liegt vor, wenn…“*), **3. Subsumtion** (*„Hier liegt im konkreten Fall … vor, weshalb…“*), **4. Ergebnis** (*„Folglich liegt X vor / nicht vor.“*). Im Gegensatz dazu steht der **Urteilsstil**, den Richter in Urteilen verwenden: Er nennt das **Ergebnis zuerst** und begründet danach mit *„denn / weil“* (*„K hat einen Anspruch, weil…“*). In Prüfungen und Gutachten gehört nur der ergebnisoffene Gutachtenstil an die strittigen Punkte!',
              figure: 0,
              takeaway: 'Gutachtenstil: erst prüfen, dann urteilen (O → D → S → E). Urteilsstil: Ergebnis vorweg („… weil …“).',
              check: {
                type: 'tf',
                statement: 'Im Gutachtenstil beginnt man mit dem feststehenden Ergebnis („A muss zahlen, weil…“) und sucht erst danach die Definition.',
                answer: false,
                why: 'Genau umgekehrt! Ergebnis zuerst ist der Urteilsstil. Der Gutachtenstil startet mit einer offenen Hypothese (Obersatz) im Konjunktiv.',
              },
            },
            {
              title: 'Die Kunst der Subsumtion: Fakten zuordnen & Ablenker aussortieren',
              text: 'Das Herzstück jeder juristischen Prüfung ist die **Subsumtion** — der Abgleich zwischen der abstrakten **Definition** und den konkreten **Sachverhaltsfakten**. Prüfe jedes Tatbestandsmerkmal einzeln: Welche Tatsache belegt dieses Merkmal? Und welche Details im Sachverhalt (z. B. *„in einem recycelten Karton“* oder *„trug rote Schuhe“*) sind rechtlich völlig **irrelevant**? Sobald ein einziges zwingendes Merkmal scheitert (oder ein Ausschlussgrund greift), biegt der Prüfbaum **rot ab** — der Anspruch scheitert!',
              labIndex: 0,
              takeaway: 'Prüfe Merkmal für Merkmal: Passt der konkrete Fakt unter die Definition? Kippt ein Merkmal, kippt der Anspruch!',
              check: {
                type: 'choice',
                q: 'Eine Anspruchsgrundlage hat drei zwingende Voraussetzungen (1, 2 und 3). Voraussetzungen 1 und 2 sind erfüllt, Voraussetzung 3 ist eindeutig **nicht** erfüllt. Wie lautet das Gesamtergebnis?',
                options: [
                  'Der Anspruch besteht nicht — alle zwingenden Voraussetzungen müssen gemeinsam erfüllt sein',
                  'Der Anspruch besteht zu zwei Dritteln',
                  'Voraussetzung 3 darf ignoriert werden, wenn 1 und 2 besonders klar sind',
                ],
                correct: 0,
                why: 'Tatbestandsmerkmale wirken wie eine Reihenschaltung (UND-Verknüpfung): Fällt eine zwingende Voraussetzung aus, greift die Rechtsfolge nicht.',
              },
            },
          ],
          figures: [
            {
              caption: 'Der juristische Gutachtenstil führt in vier klaren Stufen von der offenen Frage zum belastbaren Ergebnis.',
              diagram: {
                type: 'flow',
                title: 'Der Gutachtenstil (O-D-S-E)',
                steps: [
                  '1. Obersatz (Hypothese: Wer will Was von Wem Woraus?)',
                  '2. Definition (Abstrakte Erklärung des Merkmals)',
                  '3. Subsumtion (Konkreten Sachverhalt abgleichen)',
                  '4. Ergebnis (Klares Fazit: erfüllt / nicht erfüllt)',
                ],
                highlight: '3. Subsumtion (Konkreten Sachverhalt abgleichen)',
              },
            },
          ],
          example: {
            problem: 'Kurzgutachten: Mieterin Lara zahlt ihre Miete erst am 12. des Monats, obwohl laut Vertrag der 3. Werktag vereinbart ist. Prüfe im Gutachtenstil, ob die Miete am 10. des Monats bereits fällig war.',
            steps: [
              '1. Obersatz: Die Mietzahlung könnte am 10. des Monats bereits fällig gewesen sein.',
              '2. Definition: Fälligkeit liegt vor, wenn der Zeitpunkt eingetreten ist, ab dem der Gläubiger die Leistung verlangen darf.',
              '3. Subsumtion: Hier haben Vermieter und Lara vertraglich den 3. Werktag des Monats als Zahlungszeitpunkt vereinbart. Am 10. des Monats ist der 3. Werktag bereits verstrichen.',
              '4. Ergebnis: Folglich war die Mietzahlung am 10. des Monats bereits fällig.',
            ],
            answer: 'Ja — die Miete war am 10. des Monats bereits fällig.',
            whatIf: {
              question: 'Wie würde derselbe Punkt im **Urteilsstil** klingen?',
              answer: '„Die Miete war am 10. des Monats bereits fällig, **weil** der vertraglich vereinbarte 3. Werktag zu diesem Zeitpunkt schon verstrichen war.“',
            },
          },
          labs: [
            {
              type: 'subsumption',
              area: 'AT',
              norm: '§§ 11, 18 FAGG',
              ask: 'Trainiere echtes Subsumieren am Fall „Gravierte Skibrille“ (AT/EU): Ziehe jeden relevanten Sachverhalts-Chip in das passende Tatbestandsmerkmal, ignoriere den Ablenker und beobachte, wo der Prüfbaum rot abbiegt!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die 4 Schritte des juristischen Gutachtenstils in die exakte Reihenfolge.',
              items: [
                'Obersatz (Hypothese im Konjunktiv: Wer will Was von Wem Woraus?)',
                'Definition (Abstrakte Erklärung des Tatbestandsmerkmals)',
                'Subsumtion (Abgleich der konkreten Sachverhaltsfakten mit der Definition)',
                'Ergebnis (Klare Beantwortung des Obersatzes)',
              ],
              hints: ['Merksatz: O-D-S-E!'],
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 2,
              prompt: 'Seziere dieses Kurzgutachten: Markiere Obersatz, Definition, Subsumtion und Ergebnis mit den passenden Farben.',
              sourceTitle: 'Kurzgutachten: Rückgabe einer personalisierten Tasse',
              tags: [
                { id: 'obersatz', label: 'Obersatz' },
                { id: 'definition', label: 'Definition' },
                { id: 'subsumtion', label: 'Subsumtion' },
                { id: 'ergebnis', label: 'Ergebnis' },
              ],
              markup:
                '[[Tom könnte den Online-Kauf der Fototasse wirksam widerrufen haben.|obersatz|Offene Hypothese im Konjunktiv.]] [[Ein Widerruf ist jedoch ausgeschlossen, wenn die Ware eindeutig auf persönliche Bedürfnisse zugeschnitten wurde.|definition|Abstrakte gesetzliche Ausnahme.]] [[Hier ließ Tom sein eigenes Familienfoto fest auf die Keramiktasse drucken, sodass der Händler sie nicht anderweitig verkaufen kann.|subsumtion|Konkreter Sachverhalt unter die Regel eingeordnet.]] [[Folglich ist das Widerrufsrecht ausgeschlossen und der Widerruf unwirksam.|ergebnis|Eindeutiges Fazit.]]',
              hints: ['Achte auf Signalwörter: „könnte“ = Obersatz, „ist ausgeschlossen, wenn“ = Definition, „Hier…“ = Subsumtion, „Folglich…“ = Ergebnis.'],
              explain: 'Jeder Satz erfüllt genau eine Funktion der O-D-S-E-Kette — so bleibt juristisches Argumentieren jederzeit nachprüfbar.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den gravierenden Methoden-Fehler in diesem Prüfungs-Kurzgutachten.',
              steps: [
                'Obersatz: Käufer K könnte gegen Händler V einen Anspruch auf kostenlose Reparatur aus §§ 437 Nr. 1, 439 BGB haben.',
                'Definition: Dazu müsste ein Sachmangel vorliegen. Ein Sachmangel besteht, wenn die Ist-Beschaffenheit von der vereinbarten Soll-Beschaffenheit abweicht.',
                'Ergebnis: V muss das Gerät also sofort reparieren, weil das im Fall ja offensichtlich kaputt ist — Details aus dem Sachverhalt müssen nicht genannt werden.',
              ],
              errorIndex: 2,
              fixes: [
                'Die **Subsumtion** fehlt komplett! Erst der konkrete Abgleich („Hier wurde 80 km Reichweite vereinbart, der Akku schafft aber nur 12 km“) trägt das Ergebnis.',
                'Im Gutachtenstil darf man niemals Paragraphen nennen.',
                'Die Definition steht immer ganz am Ende nach dem Ergebnis.',
              ],
              correctFix: 0,
              hints: ['Welcher der vier O-D-S-E-Schritte wurde übersprungen?'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jeden Beispielsatz dem richtigen Baustein des Gutachtenstils zu.',
              groups: ['Obersatz', 'Definition', 'Subsumtion', 'Ergebnis'],
              items: [
                { text: '„M könnte gegen L einen Anspruch auf 300 € Schadensersatz aus § 823 Abs. 1 BGB haben.“', group: 0 },
                { text: '„Ein Schaden ist jede unfreiwillige Vermögenseinbuße.“', group: 1 },
                { text: '„Da M 300 € für das neue Fahrradrad aufwenden muss, ist ihr Vermögen unfreiwillig gemindert.“', group: 2 },
                { text: '„Mithin liegt ein ersatzfähiger Schaden vor.“', group: 3 },
              ],
              hints: ['Konjunktiv = Obersatz · Allgemeingültige Regel = Definition · Konkreter Fall = Subsumtion · Fazit = Ergebnis.'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Grundregeln des Gutachtenstils.',
              text: 'Jede Fallprüfung startet mit der 4-W-Frage: Wer will Was von Wem {{1}}? Der Obersatz steht im {{2}}, damit das Ergebnis nicht vorweggenommen wird.',
              gaps: [['Woraus', 'woraus'], ['Konjunktiv', 'konjunktiv']],
              distractors: ['Warum', 'Imperativ'],
              hints: ['Denk an die Anspruchsgrundlage („Woraus?“) und an „könnte“ (Möglichkeitsform).'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 3: Wie ein Vertrag entsteht: Antrag, Annahme, Invitatio & Geschäftsfähigkeit
         ---------------------------------------------------------------------- */
      {
        id: 'slaw-l3',
        title: 'Wie ein Vertrag entsteht: Antrag, Annahme, Preisschild & Geschäftsfähigkeit',
        goal: 'Vertragsschluss über Antrag und Annahme prüfen, die Preisschild-Falle (DE/AT vs. CH) auflösen und die Altersgrenzen der Geschäftsfähigkeit sicher anwenden.',
        set: makeSet('slaw-l3-set', now, {
          kind: 'law',
          topic: 'Vertragsschluss, Invitatio ad offerendum & Geschäftsfähigkeit',
          intro: 'Ein falscher Preis am Regal, ein mündliches „Abgemacht!“ auf dem Flohmarkt oder ein 15-Jähriger, der ein teures Smartphone kauft: Wann entsteht tatsächlich ein verbindlicher Vertrag?',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Streit an der Elektronik-Kasse',
            role: 'Streitschlichter/in im Alltag',
            setting: 'In einem Elektronikmarkt ist eine Konsole falsch mit 59 € statt 599 € ausgezeichnet — und kurz darauf möchte ein 15-Jähriger einen Ratenvertrag unterschreiben.',
            goal: 'Kläre beide Fälle rechtssicher nach DACH-Vertragsrecht!',
          },
          glossary: [
            { term: 'Willenserklärung', def: 'Private Äußerung, die gezielt auf eine Rechtsfolge gerichtet ist (z. B. Kaufen, Mieten, Kündigen).' },
            { term: 'Invitatio ad offerendum', def: 'Unverbindliche Einladung an Kunden, selbst ein Vertragsangebot abzugeben (Regelfall bei Preisschild/Webshop in DE & AT).' },
            { term: 'Taschengeldparagraph (§ 110 BGB)', def: 'Macht Verträge von 7- bis 17-Jährigen in DE wirksam, wenn sie vollständig aus eigenen freien Mitteln (z. B. Taschengeld) bezahlt werden.' },
          ],
          sketch: {
            parties: [
              { id: 'K', name: 'Kundin Nora', role: 'Verbraucherin' },
              { id: 'H', name: 'ElektroMarkt', role: 'Ladeninhaber' },
              { id: 'J', name: 'Tim (15 J.)', role: 'Minderjähriger' },
            ],
            links: [
              { from: 'H', to: 'K', label: '1. Preisschild 59 € (invitatio DE/AT)', kind: 'sonstiges' },
              { from: 'K', to: 'H', label: '2. Aufs Band legen (Antrag)', kind: 'vertrag' },
              { from: 'H', to: 'K', label: '3. Kasse scannt / lehnt ab', kind: 'vertrag' },
              { from: 'J', to: 'H', label: 'Ratenkauf ohne Eltern? (unwirksam!)', kind: 'anspruch' },
            ],
            question: 'Hat Nora Anspruch auf die Konsole für 59 € — und ist Tims Ratenkauf ohne Einwilligung der Eltern wirksam?',
          },
          hook: {
            title: 'Das 59-€-Preisschild am Regal',
            text: 'In einem deutschen Elektronikmarkt klebt an einer neuen Spielekonsole versehentlich das Schild „59 €“ statt „599 €“. An der Kasse bemerkt die Kassiererin den Fehler und lehnt den Verkauf zu 59 € ab. Darf sie das?',
            check: {
              type: 'choice',
              q: 'Muss der Markt in Deutschland die Konsole für die ausgezeichneten 59 € verkaufen?',
              options: [
                'Nein — das Preisschild im Laden ist nur eine unverbindliche Einladung (invitatio ad offerendum); erst an der Kasse entsteht der Vertrag',
                'Ja — jedes gedruckte Preisschild ist in Deutschland sofort ein bindender Kaufvertrag',
                'Nur wenn die Kundin ein Foto vom Preisschild macht',
              ],
              correct: 0,
              why: 'In DE (und AT) gibt erst die Kundin an der Kasse den bindenden Antrag ab; der Händler kann diesen ablehnen und den richtigen Preis nennen.',
            },
          },
          bites: [
            {
              title: 'Antrag, Annahme & der überraschende DACH-Unterschied beim Preisschild',
              text: 'Ein Vertrag entsteht durch **zwei übereinstimmende Willenserklärungen**: **Antrag** (Angebot) und **Annahme** (DE: \`§§ 145 ff. BGB\` · CH: \`Art. 1 ff. OR\` · AT: \`§§ 861 ff. ABGB\`). In **Deutschland & Österreich** sind Schaufenster, Supermarktregale, Prospekte und Webshops rechtlich bloß eine unverbindliche **invitatio ad offerendum** (Einladung zum Angebot). Erst du machst an der Kasse oder per Klick auf „Bestellen“ den Antrag; der Händler nimmt an (oder lehnt bei Preisfehler ab). **Achtung Schweiz:** \`Art. 7 Abs. 3 OR\` dreht es für echte **Auslagen mit Preisangabe** im Schaufenster/Regal um — sie gelten in der Schweiz im Zweifel **doch als verbindlicher Antrag** (im Online-Shop schließen AGB dies allerdings meist aus)!',
              figure: 0,
              takeaway: 'Vertrag = Antrag + Annahme · Preisschild = invitatio in DE/AT, aber im Zweifel Antrag in CH (Art. 7 Abs. 3 OR)!',
              check: {
                type: 'choice',
                q: 'Wann kommt beim Einkauf im Supermarkt in Deutschland rechtlich der Kaufvertrag zustande?',
                options: [
                  'An der Kasse durch Auflegen der Ware (Antrag des Kunden) und Einscannen/Preisansage (Annahme des Marktes)',
                  'Sobald man die Ware im Gang in den Einkaufswagen legt',
                  'Bereits beim Lesen des wöchentlichen Werbeprospekts',
                ],
                correct: 0,
                why: 'Regal und Prospekt sind nur invitatio ad offerendum; Angebot und Annahme fallen erst an der Kasse zusammen.',
              },
            },
            {
              title: 'Formfreiheit — auch mündliche Verträge binden!',
              text: 'Ein hartnäckiger Irrtum im Alltag: Viele glauben, ein Vertrag gelte erst „auf Papier mit Unterschrift“. Falsch! Im gesamten DACH-Raum gilt der Grundsatz der **Formfreiheit** — selbst ein mündliches *„Deal!“*, ein Handschlag oder stillschweigendes Verhalten (z. B. Einsteigen in die Straßenbahn = Beförderungsvertrag) bindet voll! Nur wenn das Gesetz ausdrücklich eine **Formvorschrift** anordnet, ist Papier oder Notar Pflicht — z. B. **Immobilienkauf** (notarielle Beurkundung in DE/CH), **Bürgschaft** (Schriftform) oder in DE die **Kündigung von Arbeits- und Wohnraummietverträgen** (Papier-Schriftform!).',
              contrast: {
                myth: '„Solange ich nichts unterschrieben habe, gibt es keinen gültigen Vertrag.“',
                reality: 'Dank **Formfreiheit** sind mündliche und konkludente Verträge (Brötchenkauf, Flohmarkt, Handwerker-Absprache) voll wirksam — Schriftform ist nur aus Beweisgründen ratsam oder bei gesetzlicher Sonderpflicht nötig!',
                why: 'Der Alltag wäre völlig gelähmt, wenn jeder Kaffee oder Busfahrschein einen schriftlichen Vertrag bräuchte.',
              },
              takeaway: 'Grundsatz: Formfreiheit (mündlich gilt!) · Ausnahme: Gesetzliche Formpflicht (z. B. Immobilie, Bürgschaft, DE-Kündigung).',
              check: {
                type: 'tf',
                statement: 'Ein mündlich per Handschlag geschlossener Kaufvertrag über ein gebrauchtes Fahrrad für 250 € ist im DACH-Raum grundsätzlich rechtlich wirksam.',
                answer: true,
                why: 'Für bewegliche Sachen gilt Formfreiheit — eine schriftliche Quittung ist zwar für den Beweis sinnvoll, aber keine Wirksamkeitsvoraussetzung.',
              },
            },
            {
              title: 'Geschäftsfähigkeit & Minderjährigenschutz im DACH-Raum',
              text: 'Nicht jeder darf allein voll wirksame Verträge schließen — das Recht schützt Minderjährige vor Überschuldung: In **DE** sind Kinder **0–6 Jahre geschäftsunfähig** (\`§ 104 BGB\`, Vertrag nichtig), **7–17 Jahre beschränkt geschäftsfähig** (\`§ 106 BGB\`: Verträge ohne Einwilligung der Eltern sind *schwebend unwirksam*, außer sie sind **lediglich rechtlich vorteilhaft** wie eine Schenkung oder voll aus dem eigenen **Taschengeld** bezahlt, \`§ 110 BGB\` — **nie** Ratenkäufe!). In **AT** dürfen unmündige Minderjährige (7–13) nur alterstypische Kleingeschäfte schließen (\`§ 170 ABGB\`), mündige (14–17) zusätzlich über eigenes Einkommen verfügen, solange ihr Lebensunterhalt nicht gefährdet wird. In der **CH** braucht volle Handlungsfähigkeit **Volljährigkeit (18) + Urteilsfähigkeit** (\`Art. 13 ZGB\`); urteilsfähige Minderjährige können über freies Taschengeld/Erwerb verfügen (\`Art. 19/323 ZGB\`), nicht aber ohne Eltern Schulden/Abos eingehen.',
              takeaway: 'Minderjährige (7–17): Taschengeld-Barkauf ok — Ratenverträge, Abos & Schulden ohne Eltern unwirksam!',
              check: {
                type: 'choice',
                q: 'Der 15-jährige Tim unterschreibt in Deutschland ohne Wissen seiner Eltern einen 24-Monats-Handyvertrag (35 €/Monat). Die Eltern lehnen ab. Ist der Vertrag wirksam?',
                options: [
                  'Nein — ein Raten-/Abo-Vertrag ist nicht vom Taschengeldparagraphen (§ 110 BGB) gedeckt und wird ohne Genehmigung der Eltern endgültig unwirksam',
                  'Ja — ab 14 Jahren darf man beliebige Laufzeitverträge unterschreiben',
                  'Ja — weil Tim genug Taschengeld für den ersten Monat dabei hatte',
                ],
                correct: 0,
                why: '§ 110 BGB gilt nur, wenn die gesamte Leistung sofort vollständig bewirkt wird — wiederkehrende Zahlungspflichten (Abos/Raten) sind nie erfasst!',
              },
            },
          ],
          figures: [
            {
              caption: 'Entscheidungsbaum: Wann führt eine Preisauszeichnung oder Bestellung zum wirksamen Vertrag?',
              diagram: {
                type: 'decision',
                title: 'Vertragsschluss-Check (DE/AT)',
                question: 'Liegen Antrag & übereinstimmende Annahme vor?',
                yes: {
                  question: 'Sind beide Parteien geschäftsfähig & Form gewahrt?',
                  yes: 'Vertrag ist wirksam!',
                  no: 'Unwirksam / schwebend unwirksam',
                },
                no: 'Kein Vertrag (z. B. nur invitatio)',
              },
            },
          ],
          example: {
            problem: 'Die 16-jährige Mia kauft in München (a) von ihrem Taschengeld bar ein Buch für 18 € und schließt (b) am selben Tag ohne Zustimmung ihrer Eltern ein 12-Monats-Streaming-Abo für 12 €/Monat ab. Beurteile beide Geschäfte nach dem BGB.',
            steps: [
              'Mia ist 16 Jahre alt und damit nach `§ 106 BGB` **beschränkt geschäftsfähig**.',
              '(a) Buch für 18 € bar: Kein rein rechtlicher Vorteil (Zahlungspflicht), aber Mia bezahlt den vollen Preis sofort aus frei verfügbarem Taschengeld → **wirksam nach `§ 110 BGB`** (Taschengeldparagraph).',
              '(b) 12-Monats-Abo: Begründet laufende künftige Zahlungspflichten; die Leistung ist nicht vollständig sofort bewirkt → `§ 110 BGB` greift **nicht**. Der Vertrag ist **schwebend unwirksam** (`§ 108 BGB`) und fällt weg, wenn die Eltern nicht genehmigen.',
            ],
            answer: '(a) Buchkauf ist wirksam (§ 110 BGB); (b) Abo ist ohne Genehmigung der Eltern unwirksam.',
          },
          labs: [],
          tasks: [
            {
              type: 'spotError',
              afterBite: 0,
              prompt: 'Finde den Rechtsfehler in dieser Beschwerde an der Kasse eines deutschen Bekleidungsgeschäfts.',
              steps: [
                'An einer Winterjacke im Laden in Hamburg hängt versehentlich das Schild „29 €“ statt „290 €“.',
                'Kunde Jan bringt die Jacke zur Kasse; die Verkäuferin erkennt den Auszeichnungsfehler und nennt den korrekten Preis von 290 €.',
                'Jan besteht auf 29 € und argumentiert: „Durch das Preisschild am Ständer haben Sie mir ein bindendes Angebot gemacht — durch mein Mitnehmen zur Kasse ist der Vertrag über 29 € bereits perfekt!“',
              ],
              errorIndex: 2,
              fixes: [
                'In Deutschland (wie in AT) ist das Preisschild am Ständer nur eine unverbindliche **invitatio ad offerendum** — erst Jans Vorlage an der Kasse ist der Antrag, den die Verkäuferin ablehnen darf!',
                'Ein Kaufvertrag im Laden entsteht erst, wenn man das Geschäft verlässt.',
                'Bekleidungsgeschäfte müssen bei jedem Druckfehler den zehnfach günstigeren Preis akzeptieren.',
              ],
              correctFix: 0,
              hints: ['Wer gibt im deutschen Einzelhandel rechtlich den Antrag ab, und wer nimmt an?'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Alltagshandlung (DE/AT) richtig ein: Invitatio (unverbindlich), Bindender Antrag oder Annahme?',
              groups: ['Invitatio (unverbindlich)', 'Bindender Antrag', 'Wirksame Annahme'],
              items: [
                { text: 'Bunte Angebots-Seite im gedruckten Supermarkt-Prospekt', group: 0 },
                { text: 'Kundin klickt im Webshop auf „Zahlungspflichtig bestellen“', group: 1 },
                { text: 'Flohmarkt-Verkäuferin sagt: „Okay, für 30 € gehört das Rad dir!“', group: 2 },
                { text: 'Produktliste mit Preisen in einem Online-Shop', group: 0 },
                { text: 'Händler sendet ausdrückliche Auftragsbestätigung und verschickt die Ware', group: 2 },
                { text: 'Kunde legt Brot aufs Kassenband und sagt: „Das hätte ich gern.“', group: 1 },
              ],
              hints: ['Werbung/Katalog = Invitatio · Konkreter Bestellwille = Antrag · „Ja“/Bestätigung/Versand = Annahme.'],
            },
            {
              type: 'order',
              prompt: 'Bringe die Schritte eines Online-Vertragsschlusses (DE/AT) in die korrekte juristische Reihenfolge.',
              items: [
                'Webshop zeigt Produkt und Preis (invitatio ad offerendum)',
                'Kundin sendet Bestellung ab (bindender Antrag)',
                'Automatische Eingangsbestätigung (meist noch keine Annahme, nur Zugangsbeleg)',
                'Ausdrückliche Auftragsbestätigung oder Versand der Ware (Annahme → Vertrag wirksam)',
              ],
              hints: ['Die automatische Eingangsbestätigung kommt vor der eigentlichen Annahme!'],
            },
            {
              type: 'scenario',
              prompt: 'Minderjährigen-Check: Du berätst Eltern und ihren 15-jährigen Sohn Lukas (DE) in zwei Vertragssituationen. Entscheide rechtssicher!',
              start: 'm1',
              meters: [
                { id: 'recht', label: 'Rechtssicherheit', init: 50, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 'm1',
                  text: 'Lukas (15) kauft mit seinem monatlichen Taschengeld im Sportladen bar einen Fußball für 25 €. Die Eltern fragen, ob sie das Geschäft für nichtig erklären können, weil sie nicht gefragt wurden.',
                  choices: [
                    {
                      text: 'Erklären: Der Barkauf aus frei verfügbarem Taschengeld ist nach § 110 BGB bereits voll wirksam — nur Kulanz des Ladens könnte noch helfen.',
                      next: 'm2',
                      score: 2,
                      feedback: 'Korrekt! Vollständig aus eigenen freien Mitteln bezahlte Barkäufe fallen unter den Taschengeldparagraphen.',
                      effects: { recht: 25 },
                    },
                    {
                      text: 'Behaupten: Kinder unter 18 dürfen überhaupt nichts allein kaufen — der Laden muss den Ball zwingend zurücknehmen.',
                      next: 'm2',
                      score: 0,
                      feedback: 'Das stimmt nicht: Zwischen 7 und 17 Jahren greift § 110 BGB für vollständig bezahlte Taschengeldkäufe.',
                      effects: { recht: -15 },
                    },
                  ],
                },
                {
                  id: 'm2',
                  text: 'Am nächsten Tag flattert eine Rechnung über 480 € ins Haus: Lukas hat ohne Erlaubnis ein Jahres-Abo für eine Gaming-Plattform abgeschlossen. Wie reagieren die Eltern richtig?',
                  choices: [
                    {
                      text: 'Dem Anbieter schriftlich mitteilen, dass Lukas minderjährig ist und die Genehmigung nach § 108 BGB ausdrücklich verweigert wird.',
                      score: 2,
                      feedback: 'Perfekt! Laufzeit-Abos sind nicht von § 110 BGB gedeckt — ohne Genehmigung der Eltern ist der Vertrag endgültig unwirksam.',
                      effects: { recht: 25 },
                    },
                    {
                      text: 'Die 480 € zähneknirschend überweisen, weil Lukas online auf „Bestellen“ geklickt hat.',
                      score: 0,
                      feedback: 'Unnötig gezahlt! Minderjährige können sich ohne elterliche Zustimmung nicht wirksam in Dauerschuldverhältnisse binden.',
                      effects: { recht: -20 },
                    },
                  ],
                },
              ],
              hints: ['Unterscheide sofortigen Barkauf (§ 110 BGB) von laufenden Zahlungspflichten/Abos (§ 108 BGB)!'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Formfreiheit und Vertragsschluss im DACH-Raum treffen zu?',
              options: [
                'Mündliche Verträge sind im Grundsatz genauso wirksam wie schriftliche Verträge',
                'In der Schweiz gilt eine echte Auslage mit Preisangabe im Schaufenster nach Art. 7 Abs. 3 OR im Zweifel als verbindlicher Antrag',
                'Ein Immobilienkaufvertrag braucht in DE und CH eine notarielle Beurkundung',
                'Ein 5-jähriges Kind kann in Deutschland allein wirksame Kaufverträge schließen',
              ],
              correct: [0, 1, 2],
              hints: ['Kinder unter 7 Jahren sind in DE geschäftsunfähig (§ 104 BGB)!'],
            },
          ],
        }),
      },
    ],
    test: makeSet('slaw-st1-test', now, {
      kind: 'law',
      topic: 'Stufentest 1: Rechtssystem, Gutachtenstil & Vertragsschluss',
      intro: 'Prüfe dein Fundament aus Stufe 1: Privatrecht vs. Öffentliches Recht, DACH-Rechtsquellen, Gutachtenstil (O-D-S-E), Preisschild-Falle und Geschäftsfähigkeit.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne die vier Beispiele dem richtigen Bereich zu: Privatrecht (DE/CH/AT) oder Öffentliches Recht?',
          groups: ['Privatrecht', 'Öffentliches Recht'],
          items: [
            { text: 'Abschluss eines Mietvertrags über eine Wohnung (BGB / OR / ABGB)', group: 0 },
            { text: 'Polizeilicher Platzverweis und Bußgeldbescheid', group: 1 },
            { text: 'Reparaturanspruch gegen einen Online-Händler', group: 0 },
            { text: 'Ablehnung eines Bauantrags durch die Gemeinde', group: 1 },
          ],
          hints: ['Augenhöhe = Privatrecht · Hoheitlicher Staat = Öffentliches Recht.'],
        },
        {
          type: 'order',
          prompt: 'Bringe die 4 Bausteine des Gutachtenstils in die korrekte Reihenfolge.',
          items: [
            'Obersatz (Hypothese im Konjunktiv)',
            'Definition (Abstrakte Rechtsregel)',
            'Subsumtion (Anwendung auf die konkreten Fakten)',
            'Ergebnis (Klare Antwort auf den Obersatz)',
          ],
          hints: ['O-D-S-E!'],
        },
        {
          type: 'annotate',
          mode: 'mark',
          prompt: 'Markiere in diesem Kurzgutachten Obersatz, Definition, Subsumtion und Ergebnis.',
          sourceTitle: 'Kurzgutachten: Handy-Abo eines 15-Jährigen',
          tags: [
            { id: 'obersatz', label: 'Obersatz' },
            { id: 'definition', label: 'Definition' },
            { id: 'subsumtion', label: 'Subsumtion' },
            { id: 'ergebnis', label: 'Ergebnis' },
          ],
          markup:
            '[[Der Mobilfunkanbieter könnte gegen den 15-jährigen Ben einen Anspruch auf Zahlung aus dem Vertrag haben.|obersatz|Offene Hypothese.]] [[Verträge beschränkt Geschäftsfähiger sind ohne Einwilligung der Eltern unwirksam, wenn sie nicht rein rechtlich vorteilhaft sind.|definition|Rechtsregel (§§ 106–108 BGB).]] [[Hier begründet das 24-Monats-Abo monatliche Zahlungspflichten und die Eltern lehnen eine Genehmigung ausdrücklich ab.|subsumtion|Sachverhaltsabgleich.]] [[Folglich ist der Vertrag unwirksam und es besteht kein Zahlungsanspruch.|ergebnis|Fazit.]]',
          hints: ['Nutze die typischen Signalwörter: „könnte“, „sind … wenn“, „Hier…“, „Folglich…“.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Irrtum in dieser Aussage zum Vertragsschluss.',
          steps: [
            'Zwei Freunde vereinbaren beim Kaffee per Handschlag den Verkauf eines gebrauchten Monitors für 120 €.',
            'Beide sind volljährig und voll geschäftsfähig.',
            'Am Abend schreibt der Verkäufer: „Weil wir keinen schriftlichen Vertrag unterschrieben haben, gilt unsere Abmachung rechtlich nicht!“',
          ],
          errorIndex: 2,
          fixes: [
            'Im DACH-Vertragsrecht gilt **Formfreiheit**: Auch mündliche Kaufverträge über bewegliche Sachen sind voll wirksam (Schriftform hilft nur beim Beweis).',
            'Kaufverträge über Elektronik brauchen immer einen Notar.',
            'Ein Vertrag gilt erst ab einem Kaufpreis von 500 €.',
          ],
          correctFix: 0,
          hints: ['Braucht der Kauf eines Monitors Schriftform?'],
        },
        {
          type: 'cloze',
          prompt: 'Fülle die beiden Lücken zum DACH-Vertragsrecht.',
          text: 'Ein Preisschild im Schaufenster ist in Deutschland und Österreich regelmäßig nur eine unverbindliche {{1}}; in der Schweiz wird das Vertragsrecht im {{2}} (OR) geregelt.',
          gaps: [['invitatio ad offerendum', 'Invitatio ad offerendum', 'Invitatio', 'invitatio'], ['Obligationenrecht', 'obligationenrecht']],
          distractors: ['Annahme', 'Strafgesetzbuch'],
          hints: ['Lateinischer Fachbegriff für „Einladung zum Angebot“ + Name des Schweizer Vertragsgesetzes.'],
        },
      ],
    }),
    project: {
      title: 'Mini-Projekt 1: Dein erstes Alltags-Kurzgutachten',
      brief: 'Wende Rechtssystem-Wissen, Vertragsschluss und Gutachtenstil (O-D-S-E) auf zwei typische Alltagsfälle an.',
      steps: [
        'Fall A (Preisschild): Im Schaufenster eines deutschen Elektronikladens steht ein Kopfhörer versehentlich für 19 € statt 190 €. Formuliere in 4 klaren Sätzen (O-D-S-E), ob die Kundin Anspruch auf Übergabe zu 19 € hat — und ergänze 1 Satz zum Unterschied in der Schweiz (Art. 7 Abs. 3 OR).',
        'Fall B (Minderjähriger): Ein 14-Jähriger kauft ohne Wissen seiner Eltern ein Fitness-Abo (24 Monate) und gleichzeitig bar vom Taschengeld ein Paar Sportschuhe (45 €). Prüfe beide Verträge kurz.',
        'Rechtsquellen-Hinweis: Benenne für beide Fälle das zuständige Rechtsgebiet und die wichtigsten Gesetzesstellen.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Fall A sauber im Gutachtenstil (Obersatz, Definition, Subsumtion, Ergebnis) gelöst', points: 4 },
        { criterion: 'DACH-Unterschied (DE/AT invitatio vs. CH Art. 7 Abs. 3 OR) präzise benannt', points: 2 },
        { criterion: 'Fall B: Taschengeld-Barkauf (§ 110 BGB) vs. unwirksames Laufzeit-Abo (§ 108 BGB) klar getrennt', points: 4 },
      ],
      solution: `**Alltags-Kurzgutachten (Stufe 1)**

**Fall A: Falsches Preisschild (Privatrecht, §§ 433, 145 ff. BGB)**
- **Obersatz:** Die Kundin könnte gegen den Ladeninhaber einen Anspruch auf Übergabe des Kopfhörers für 19 € aus § 433 Abs. 1 BGB haben.
- **Definition:** Dies setzt einen wirksamen Kaufvertrag durch zwei übereinstimmende Willenserklärungen (Antrag und Annahme) voraus; Auslagen im Schaufenster sind in DE/AT regelmäßig bloß eine unverbindliche *invitatio ad offerendum*.
- **Subsumtion:** Das Preisschild „19 €“ war noch kein bindender Antrag des Händlers. Erst das Kaufbegehren der Kundin an der Kasse stellt den Antrag dar, den der Händler wegen des Preisirrtums ablehnt.
- **Ergebnis:** Folglich kam kein Kaufvertrag über 19 € zustande; der Anspruch besteht nicht.
- *DACH-Unterschied (CH):* In der Schweiz gilt nach **Art. 7 Abs. 3 OR** die Auslage von Waren mit Preisangabe im Schaufenster im Zweifel als verbindlicher Antrag (der Händler müsste ggf. wegen wesentlichen Erklärungsirrtums nach Art. 23/24 OR anfechten).

**Fall B: Minderjähriger (14 Jahre, §§ 106–110 BGB)**
- **Sportschuhe (45 € bar):** Als 14-Jähriger ist er beschränkt geschäftsfähig (§ 106 BGB). Da er den vollen Kaufpreis sofort aus frei verfügbarem Taschengeld zahlt, ist der Kauf nach **§ 110 BGB** voll wirksam.
- **Fitness-Abo (24 Monate):** Laufende künftige Zahlungspflichten fallen **nicht** unter § 110 BGB. Ohne Einwilligung bzw. Genehmigung der Eltern (§ 108 BGB) ist der Vertrag unwirksam.`,
    },
  };

  /* ==========================================================================
     STUFE 2: KAUFRECHT, ONLINE-SHOPPING & VERTRÄGE ANFECHTEN
     ========================================================================== */
  const s2: Stage = {
    id: 'slaw-st2',
    name: 'Stufe 2: Kaufrecht, Online-Shopping & Verträge anfechten',
    goal: 'Gewährleistung von Garantie sauber trennen, Mängelrechte durchsetzen, Online-Widerruf (DE/AT vs. CH) und AGB-Fallen durchschauen sowie Irrtum, Täuschung und Verzug sicher prüfen.',
    sheet: `# Alltagsrecht & Vertragsrecht (DACH) · Stufe 2 – Spickzettel

- **Gewährleistung vs. Garantie:**
  - **Gewährleistung** = **gesetzliches** Recht gegen den **Verkäufer/Händler** (Grundsatz **2 Jahre** bei Neuware in DE \`§ 438 BGB\`, AT \`§ 933 ABGB/VGG\`, CH \`Art. 210 OR\`).
  - **Garantie** = **freiwilliges** Zusatzversprechen (meist vom **Hersteller**) zu eigenen Bedingungen — verdrängt niemals die gesetzliche Gewährleistung!
- **Beweislast & Rügepflicht (DACH-Unterschied!):**
  - **DE (\`§ 477 BGB\`) & AT (\`§ 11 VGG\`):** Im Verbrauchsgüterkauf wird **12 Monate** lang vermutet, dass ein aufgetretener Mangel schon bei Übergabe bestand!
  - **CH (\`Art. 201 OR\`):** Keine automatische EU-Beweislastumkehr — dafür gilt eine **Prüf- und sofortige Rügepflicht** nach Entdeckung des Mangels!
- **Mängelrechte-Stufen (DE/AT):** Erst **Nacherfüllung** (Reparatur oder Ersatzlieferung + angemessene Frist) → erst wenn diese scheitert: **Rücktritt**, **Minderung** oder **Schadenersatz**. (In **CH**: Wahlrecht Wandelung/Minderung oder Ersatzlieferung, oft vertraglich auf Nachbesserung beschränkt.)
- **Online-Widerruf (14 Tage):** Gesetzlich in **DE (\`§§ 312g, 355 BGB\`)** & **AT (\`§§ 11, 18 FAGG\`)** ab Lieferung (Ausnahmen: Maßanfertigung/Gravur, verderbliche Ware, entsiegelte Hygieneartikel). **Schweiz:** **Kein** allgemeines gesetzliches Online-Widerrufsrecht im OR (nur Haustürgeschäfte \`Art. 40a OR\`) — Rückgabe hängt von den Shop-AGB ab!
- **Anfechtung & Verzug:** **Erklärungsirrtum** (Zahlendreher) und **arglistige Täuschung** (Unfallwagen als „unfallfrei“) erlauben Anfechtung; bloße Kaufreue (**Motivirrtum**) nie! Bei **Verzug** in der Regel zuerst **Mahnung / angemessene Nachfrist** setzen, bevor Rücktritt oder Schadenersatz statt Leistung greift.`,
    lessons: [
      /* ----------------------------------------------------------------------
         LEKTION 4: Kaufvertrag & Gewährleistung vs. Garantie
         ---------------------------------------------------------------------- */
      {
        id: 'slaw-l4',
        title: 'Kaufvertrag & Gewährleistung vs. Garantie: Mangel, Nacherfüllung & Rücktritt',
        goal: 'Gesetzliche Gewährleistung und freiwillige Garantie trennen, Beweislastumkehr und Mängelrechte-Stufen anwenden und Kaufmängel sauber subsumieren.',
        set: makeSet('slaw-l4-set', now, {
          kind: 'law',
          topic: 'Kaufrecht, Gewährleistung, Garantie & Mängelrechte',
          intro: 'Dein neues E-Bike streikt nach fünf Monaten — und der Händler verweist dich achselzuckend an den Hersteller. Wer das Kaufrecht kennt, lässt sich nie wieder abwimmeln.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Akku-Defekt nach 5 Monaten: Deine Rechte als Käufer/in',
            role: 'Verbraucherrechts-Profi',
            setting: 'Ein gewerblicher Händler lehnt die Reparatur eines defekten E-Bikes ab und beruft sich auf einen AGB-Ausschluss und eine abgelaufene Herstellergarantie.',
            goal: 'Trenne Gewährleistung von Garantie, löse den Fall im Subsumtions-Labor und berechne eine faire Kaufpreisminderung.',
          },
          glossary: [
            { term: 'Sachmangel', def: 'Abweichung der tatsächlichen Ist-Beschaffenheit von der vereinbarten oder üblichen Soll-Beschaffenheit bei Übergabe.' },
            { term: 'Nacherfüllung', def: 'Vorrangige erste Stufe der Mängelrechte (DE/AT): kostenlose Reparatur (Nachbesserung) oder Ersatzlieferung.' },
            { term: 'Beweislastumkehr (§ 477 BGB / § 11 VGG)', def: 'Gesetzliche Vermutung (12 Monate im B2C-Kauf DE/AT), dass ein Mangel bereits bei Übergabe angelegt war.' },
          ],
          sketch: {
            parties: [
              { id: 'K', name: 'Hannah (Käuferin)', role: 'Verbraucherin' },
              { id: 'H', name: 'BikeShop GmbH', role: 'Gewerblicher Händler' },
              { id: 'HR', name: 'AkkuTech AG', role: 'Hersteller' },
            ],
            links: [
              { from: 'K', to: 'H', label: 'Kaufvertrag (§ 433 BGB)', kind: 'vertrag' },
              { from: 'K', to: 'H', label: 'Gesetzl. Gewährleistung (2 J., Vorrang!)', kind: 'anspruch' },
              { from: 'HR', to: 'K', label: 'Freiwillige Herstellergarantie (optional)', kind: 'sonstiges' },
            ],
            question: 'Gegen wen richtet sich die gesetzliche Gewährleistung — und darf der Händler sie per AGB gegenüber Hannah ausschließen?',
          },
          hook: {
            title: 'Die beliebteste Händler-Ausrede',
            text: 'Acht Monate nach dem Kauf geht dein Kopfhörer kaputt. Im Laden sagt der Verkäufer: *„Tut uns leid, die 6-monatige Herstellergarantie ist abgelaufen — wenden Sie sich direkt an den Hersteller!“* Hat der Verkäufer recht?',
            check: {
              type: 'choice',
              q: 'Musst du dich tatsächlich mit dem Hersteller herumschlagen?',
              options: [
                'Nein — dein gesetzlicher Gewährleistungsanspruch (2 Jahre!) richtet sich direkt gegen den **Verkäufer**, unabhängig von jeder Herstellergarantie',
                'Ja — nach 6 Monaten haftet nur noch der Hersteller',
                'Ja — Garantie und Gewährleistung sind juristisch exakt dasselbe',
              ],
              correct: 0,
              why: 'Die freiwillige Garantie des Herstellers berührt deine 2-jährige gesetzliche Gewährleistung gegen den Händler niemals!',
            },
          },
          bites: [
            {
              title: 'Gewährleistung vs. Garantie: Pflicht gegen Kür',
              text: 'Im Alltag werden beide Wörter ständig verwechselt — juristisch liegen Welten dazwischen: **Gewährleistung** (Mängelhaftung) ist dein **gesetzliches Recht gegen den Verkäufer** (Grundsatz **2 Jahre** ab Übergabe bei Neuware in DE \`§ 438 BGB\`, AT \`§ 933 ABGB / VGG\`, CH \`Art. 210 OR\`). Sie schützt vor Mängeln, die bei Übergabe bereits angelegt waren. **Garantie** ist dagegen ein **freiwilliges Zusatzversprechen** (oft vom Hersteller) mit frei definierbaren Bedingungen (z. B. „5 Jahre auf den Rahmen“). Wichtig: Eine kurze Garantie **verkürzt niemals** die 2-jährige Gewährleistung!',
              figure: 0,
              takeaway: 'Gewährleistung = gesetzlich gegen den Händler (2 Jahre) · Garantie = freiwilliges Extra (meist Hersteller).',
              check: {
                type: 'tf',
                statement: 'Läuft eine 12-monatige Herstellergarantie ab, bleiben die 24 Monate gesetzliche Gewährleistung gegenüber dem gewerblichen Händler in DE/AT/CH trotzdem bestehen.',
                answer: true,
                why: 'Beide Ansprüche stehen unabhängig nebeneinander — die Garantie kann gesetzliche Rechte nur erweitern, nie einschränken.',
              },
            },
            {
              title: 'Sachmangel, Beweislastumkehr & der wichtige Schweiz-Unterschied',
              text: 'Gewährleistung greift, wenn ein **Sachmangel** bereits bei **Gefahrübergang** (Übergabe) angelegt war (\`§ 434, 446 BGB\`). Im Verbrauchsgüterkauf (**B2C**) helfen **DE (\`§ 477 BGB\`)** und **AT (\`§ 11 VGG\`)** enorm: Zeigt sich der Mangel innerhalb der ersten **12 Monate**, wird gesetzlich vermutet, dass er schon beim Kauf vorlag — der Händler müsste das Gegenteil beweisen! Zudem darf ein gewerblicher Händler gegenüber Verbrauchern die Gewährleistung nicht pauschal per AGB ausschließen (\`§ 476 BGB\` / \`§ 9 KSchG\`; bei Privatverkäufen C2C geht ein Ausschluss dagegen, außer bei Arglist). **Achtung Schweiz:** Das Schweizer \`OR\` kennt **keine** 12-monatige EU-Beweislastumkehr — dafür aber eine **Prüf- und sofortige Rügepflicht** (\`Art. 201 OR\`): Entdeckte Mängel müssen sofort gemeldet werden, sonst gilt die Ware als genehmigt!',
              contrast: {
                myth: '„Bei Gebrauchtware vom gewerblichen Händler gilt immer: gekauft wie gesehen — keine Gewährleistung!“',
                reality: 'Gegenüber Verbrauchern kann ein gewerblicher Händler in DE/AT die Gewährleistung auch bei Gebrauchtware **nicht** komplett per AGB ausschließen (höchstens wirksam auf 1 Jahr verkürzen — und in DE nur mit ausdrücklicher gesonderter Vereinbarung!).',
                why: 'Der Schutz vor pauschalen AGB-Ausschlüssen (§ 476 BGB) soll verhindern, dass Profihändler Risiken einseitig auf Privatkunden abwälzen.',
              },
              takeaway: 'DE & AT (B2C): 12 Monate Beweislastumkehr & kein pauschaler AGB-Ausschluss · CH: Sofort rügen (Art. 201 OR)!',
              check: {
                type: 'choice',
                q: 'Wie lange gilt beim Verbrauchsgüterkauf in Deutschland (§ 477 BGB) und Österreich (§ 11 VGG) die Beweislastumkehr zugunsten des Käufers?',
                options: ['12 Monate ab Übergabe', '14 Tage ab Übergabe', '5 Jahre ab Übergabe'],
                correct: 0,
                why: 'Seit der EU-Warenkaufrichtlinie (2022) wurde die Frist in DE und AT von 6 auf volle 12 Monate verdoppelt!',
              },
            },
            {
              title: 'Die Mängelrechte-Treppe: Erst Nacherfüllung, dann Rücktritt oder Minderung',
              text: 'Ist die Ware mangelhaft, darfst du in **DE & AT** nicht sofort dein Geld zurückverlangen — der Händler bekommt eine **zweite Chance** (**Vorrang der Nacherfüllung**, \`§ 439 BGB\` / \`§ 12 VGG\`): Du wählst grundsätzlich zwischen kostenloser **Reparatur** oder **Neulieferung** (Händler trägt auch Versand-/Transportkosten!) und setzt eine angemessene Frist (z. B. 14 Tage). Erst wenn die Nacherfüllung scheitert (in DE i. d. R. nach 2 erfolglosen Versuchen), verweigert wird oder unzumutbar ist, steigst du auf Stufe 2: **Rücktritt** (Ware zurück, Geld zurück), **Minderung** (Ware behalten, Kaufpreis anteilig senken) oder **Schadenersatz**.',
              labIndex: 0,
              takeaway: 'DE/AT-Reihenfolge: 1. Nacherfüllung mit Frist verlangen → 2. erst bei Scheitern Rücktritt, Minderung oder Schadenersatz!',
              check: {
                type: 'choice',
                q: 'Dein neuer Monitor aus einem deutschen Webshop hat einen defekten Anschluss. Was musst du rechtlich zuerst verlangen?',
                options: [
                  'Nacherfüllung (kostenlose Reparatur oder Ersatzlieferung) unter angemessener Fristsetzung',
                  'Sofort den doppelten Kaufpreis als Strafe',
                  'Sofort eine Reparatur bei einer beliebigen Drittwerkstatt auf eigene Faust',
                ],
                correct: 0,
                why: 'Wer ohne Fristsetzung selbst reparieren lässt („Selbstvornahme“), bleibt in DE oft auf den Kosten sitzen — erst Nacherfüllung ermöglichen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Gesetzliche Gewährleistung (Pflicht des Händlers) vs. freiwillige Garantie (Zusatzversprechen).',
              diagram: {
                type: 'compare',
                title: 'Gewährleistung vs. Garantie',
                columns: [
                  {
                    title: 'Gesetzliche Gewährleistung',
                    items: [
                      'Grundlage: Gesetz (BGB / ABGB / OR)',
                      'Gegner: Immer der Verkäufer/Händler',
                      'Dauer: 2 Jahre (Neuware)',
                      'B2C DE/AT: 12 Mon. Beweislastumkehr',
                    ],
                  },
                  {
                    title: 'Freiwillige Garantie',
                    items: [
                      'Grundlage: Freiwilliges Versprechen',
                      'Geber: Meist Hersteller (oder Händler)',
                      'Dauer & Umfang: Frei festlegbar',
                      'Schränkt Gewährleistung nie ein!',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Hannah kauft beim gewerblichen Händler V ein gebrauchtes E-Bike (1.450 €) mit vereinbarten „80 km Reichweite“. Nach 12 km schaltet der Akku ab (korrodierte Zelle vor Versand). V lehnt ab und verweist auf seine AGB („keine Gewährleistung für Gebrauchtware“). Hat Hannah Anspruch auf Nacherfüllung (§§ 437 Nr. 1, 434, 439 BGB)?',
            steps: [
              '1. Wirksamer Kaufvertrag (§ 433 BGB): Ja, Verbrauchsgüterkauf zwischen Hannah (Verbraucherin) und V (Unternehmer).',
              '2. Sachmangel (§ 434 BGB): Ja, 12 km statt vereinbarter 80 km Reichweite ist eine klare Beschaffenheitsabweichung.',
              '3. Bei Gefahrübergang (§ 446 BGB): Ja, die Zelle war schon vor Versand korrodiert (zudem greift die 12-Monats-Vermutung nach § 477 BGB).',
              '4. Kein wirksamer Ausschluss: Nach `§ 476 Abs. 1 BGB` ist ein pauschaler Gewährleistungsausschluss durch gewerbliche Händler gegenüber Verbrauchern **unwirksam**.',
            ],
            answer: 'Ja — Hannah hat Anspruch auf kostenlose Nacherfüllung (Reparatur oder Ersatzakku).',
          },
          labs: [
            {
              type: 'subsumption',
              area: 'DE',
              norm: '§§ 437 Nr. 1, 434, 439 BGB',
              ask: 'Prüfe Hannahs E-Bike-Fall jetzt Schritt für Schritt im Subsumtions-Labor (DE · BGB): Ordne die 4 entscheidenden Sachverhalts-Chips zu und lass den irrelevanten Fakt draußen!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jedes Merkmal richtig zu: Gesetzliche Gewährleistung oder Freiwillige Garantie?',
              groups: ['Gesetzliche Gewährleistung', 'Freiwillige Garantie'],
              items: [
                { text: 'Besteht automatisch per Gesetz für 2 Jahre bei Neuware', group: 0 },
                { text: 'Anspruchsgegner ist zwingend der Verkäufer/Händler', group: 0 },
                { text: 'Kann vom Hersteller freiwillig an Bedingungen (z. B. Registrierung) geknüpft werden', group: 1 },
                { text: 'Bietet im B2C-Kauf (DE/AT) 12 Monate Beweislastumkehr', group: 0 },
                { text: 'Kann z. B. 10 Jahre Durchrostungsschutz als Marketing-Extra versprechen', group: 1 },
              ],
              hints: ['Gesetzlich + Händler = Gewährleistung · Freiwillig + meist Hersteller = Garantie.'],
            },
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Bringe die Schritte zur Durchsetzung von Mängelrechten bei einem defekten Gerät (DE/AT) in die rechtlich richtige Reihenfolge.',
              items: [
                'Mangel dokumentieren und dem Händler unverzüglich melden',
                'Nacherfüllung (Reparatur oder Neulieferung) mit angemessener Frist verlangen',
                'Frist läuft fruchtlos ab oder Nachbesserung scheitert erneut',
                'Rücktritt (Geld zurück) oder Kaufpreisminderung erklären',
              ],
              hints: ['Vorrang der Nacherfüllung: erst Chance zur Heilung geben, dann Stufe 2!'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Rechtsfehler in dieser Antwort eines deutschen Elektronik-Händlers.',
              steps: [
                'Kundin Sara meldet 5 Monate nach dem Kauf eines neuen Laptops einen defekten Ladeanschluss.',
                'Sie verlangt schriftlich kostenlose Reparatur im Rahmen der gesetzlichen Gewährleistung.',
                'Der Händler lehnt ab: „Ohne Ihr Gutachten, dass der Fehler schon am Kauftag bestand, reparieren wir nichts — wenden Sie sich an den Hersteller!“',
              ],
              errorIndex: 2,
              fixes: [
                'Doppelt falsch: Innerhalb von **12 Monaten** gilt im Verbrauchsgüterkauf die **Beweislastumkehr (§ 477 BGB)** — und Ansprechpartner für Gewährleistung ist immer der **Händler**, nicht der Hersteller!',
                'Die Beweislastumkehr gilt nur in den ersten 14 Tagen.',
                'Bei Laptops gibt es überhaupt keine gesetzliche Gewährleistung.',
              ],
              correctFix: 0,
              hints: ['Wer muss in den ersten 12 Monaten beweisen, und wer ist Vertragspartner?'],
            },
            {
              type: 'scenario',
              prompt: 'Reklamation im Alltag: Deine 7 Monate alte Espressomaschine (DE, gewerblicher Händler) heizt plötzlich nicht mehr. Handle rechtssicher!',
              start: 'k1',
              meters: [
                { id: 'erfolg', label: 'Durchsetzungs-Chance', init: 50, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 'k1',
                  text: 'Der Verkäufer am Telefon sagt: „Schicken Sie das Gerät an den Hersteller, wir sind raus.“ Wie reagierst du?',
                  choices: [
                    {
                      text: 'Schriftlich (E-Mail) beim Händler Nacherfüllung (§ 439 BGB) verlangen, auf die 12-Monats-Beweislastumkehr hinweisen und eine 14-Tage-Frist setzen.',
                      next: 'k2',
                      score: 2,
                      feedback: 'Stark! Schriftlich + Fristsetzung + klarer Verweis auf Gewährleistung gegen den Händler sichert alle Folgerechte.',
                      effects: { erfolg: 25 },
                    },
                    {
                      text: 'Die Maschine sofort ohne Rücksprache von einem privaten Techniker für 180 € reparieren lassen und dem Händler später die Rechnung schicken.',
                      next: 'k2',
                      score: 0,
                      feedback: 'Riskante Selbstvornahme! Ohne dem Händler erst die Chance zur Nacherfüllung zu geben, verlierst du oft den Kostenerstattungsanspruch.',
                      effects: { erfolg: -20 },
                    },
                  ],
                },
                {
                  id: 'k2',
                  text: 'Der Händler ignoriert auch deine 14-tägige Frist vollständig. Was ist jetzt rechtlich sauber möglich?',
                  choices: [
                    {
                      text: 'Schriftlich den Rücktritt vom Kaufvertrag (§§ 437 Nr. 2, 323 BGB) erklären und Erstattung des vollen Kaufpreises Zug um Zug gegen Rückgabe fordern.',
                      score: 2,
                      feedback: 'Perfekt! Nach fruchtlosem Fristablauf ist der Weg zu Rücktritt, Minderung oder Schadenersatz frei.',
                      effects: { erfolg: 25 },
                    },
                    {
                      text: 'Aufgeben — gegen einen schweigenden Händler kann man nichts machen.',
                      score: 0,
                      feedback: 'Mit sauberer Fristsetzung und Rücktrittserklärung hast du einen klaren, durchsetzbaren Rückzahlungsanspruch!',
                      effects: { erfolg: -20 },
                    },
                  ],
                },
              ],
              hints: ['Immer erst Nacherfüllung beim Händler mit Frist — erst danach Rücktritt!'],
            },
            {
              type: 'calc',
              problem: 'Ein Laptop kostet `1.200 €`. Wegen eines nicht behebbaren Gehäuseschadens einigen sich Käufer und Händler auf eine **Kaufpreisminderung von 15 %**. Wie viel Euro muss der Händler zurückerstatten?',
              answer: { type: 'number', value: '180', tolerance: 0.5 },
              hints: ['Berechne `15 %` von `1.200 €`: `1.200 · 0,15`.'],
              steps: ['`Minderungsbetrag = 1.200 € · 0,15 = 180 €`', 'Neuer geminderter Preis: `1.200 € − 180 € = 1.020 €`.'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 5: Online-Shopping, Widerrufsrecht (EU/DE/AT vs. CH!) & AGB-Fallen
         ---------------------------------------------------------------------- */
      {
        id: 'slaw-l5',
        title: 'Online-Shopping, Widerrufsrecht (DE/AT vs. CH!) & AGB-Fallen',
        goal: 'Das 14-tägige Online-Widerrufsrecht samt Ausnahmen sicher von der Schweizer Rechtslage trennen und unwirksame AGB-Fallen sofort entlarven.',
        set: makeSet('slaw-l5-set', now, {
          kind: 'law',
          topic: 'Online-Shopping, Widerrufsrecht & AGB-Kontrolle',
          intro: 'Ein Klick zu viel im Webshop, ein falsch bestelltes Kleidungsstück oder ein verstecktes Abo im Kleingedruckten: Gerade beim Online-Shopping unterscheiden sich EU-Recht (DE/AT) und Schweizer Recht drastisch!',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Webshop-Check: Widerruf, Ausnahmen & AGB-Fallen',
            role: 'Digital-Verbraucherschützer/in',
            setting: 'Drei Online-Bestellungen sorgen für Ärger: eine gravierte Uhr (DE), ein Fehlkauf in einem Schweizer Shop (CH) und ein verstecktes Jahres-Abo in den AGB.',
            goal: 'Trenn sichere Rücktrittsrechte von gesetzlichen Ausnahmen und erkenne unwirksame Klauseln auf den ersten Blick.',
          },
          glossary: [
            { term: 'Fernabsatzvertrag', def: 'B2C-Vertrag zwischen Unternehmer und Verbraucher, geschlossen ausschließlich über Fernkommunikation (Webshop, App, Telefon).' },
            { term: 'Widerrufsrecht (DE/AT)', def: 'Gesetzliches 14-tägiges Recht von Verbrauchern, einen Online-Kauf ohne Begründung rückgängig zu machen (§ 312g BGB / § 11 FAGG).' },
            { term: 'AGB (Allgemeine Geschäftsbedingungen)', def: 'Vorformulierte Standard-Vertragsbedingungen für eine Vielzahl von Verträgen — unterliegen strenger gerichtlicher Inhaltskontrolle.' },
          ],
          hook: {
            title: 'Online-Kauf in Zürich vs. Wien',
            text: 'Lukas in Wien und Marc in Zürich bestellen beide bei einem inländischen Webshop standardmäßige Kopfhörer — und merken nach 5 Tagen, dass ihnen die Farbe nicht gefällt. Die AGB enthalten kein freiwilliges Rückgaberecht. Haben beide ein gesetzliches 14-Tage-Widerrufsrecht?',
            check: {
              type: 'choice',
              q: 'Wer hat ein **gesetzliches** 14-tägiges Online-Widerrufsrecht ohne Begründung?',
              options: [
                'Nur Lukas in Österreich (wie auch in Deutschland) — die Schweiz kennt kein allgemeines gesetzliches Online-Widerrufsrecht!',
                'Beide gleichermaßen',
                'Keiner von beiden — online gilt immer „gekauft ist gekauft“',
              ],
              correct: 0,
              why: 'In DE (§ 312g BGB) und AT (§ 11 FAGG) garantiert EU-Recht 14 Tage Widerruf; in der Schweiz (OR) gibt es im Online-Handel nur freiwillige Kulanz/AGB-Rückgaberechte!',
            },
          },
          bites: [
            {
              title: '14-Tage-Widerruf: DE & AT gesetzlich — Schweiz nur per Kulanz!',
              text: 'Weil man Ware online vor dem Kauf nicht anfassen kann, schützt das EU-Recht Verbraucher in **Deutschland (\`§§ 312g, 355 BGB\`)** und **Österreich (\`§§ 11 ff. FAGG\`)** mit einem **14-tägigen Widerrufsrecht** ab Erhalt der Ware — **ohne Angabe von Gründen**! Wichtig: Der Widerruf muss **eindeutig erklärt** werden (E-Mail / Widerrufsformular; kommentarloses Zurückschicken reicht rechtlich oft nicht!). Informiert der Shop gar nicht über das Widerrufsrecht, verlängert sich die Frist sogar um **12 Monate**! **Ganz anders in der Schweiz:** Das \`OR\` gewährt ein Widerrufsrecht nur bei **Haustürgeschäften** (\`Art. 40a OR\`, ab 100 CHF) und Konsumkrediten — **nicht** beim regulären Online-Shopping! Rücksendungen in CH funktionieren nur, wenn der Shop sie freiwillig in seinen AGB einräumt.',
              figure: 0,
              takeaway: 'DE & AT: 14 Tage gesetzlich (B2C online, nicht im Laden!) · CH: kein gesetzliches Online-Widerrufsrecht!',
              check: {
                type: 'tf',
                statement: 'Im stationären Ladengeschäft (vor Ort an der Kasse) haben Verbraucher in Deutschland und Österreich ebenfalls automatisch ein 14-tägiges gesetzliches Umtauschrecht bei Nichtgefallen.',
                answer: false,
                why: 'Häufigster Alltags-Mythos! Das 14-tägige Widerrufsrecht gilt im Online-/Fernabsatz — im Ladengeschäft ist jeder Umtausch wegen Nichtgefallens reine freiwillige Kulanz.',
              },
            },
            {
              title: 'Ausnahmen vom Widerruf, Wertersatz & die Button-Lösung',
              text: 'Selbst in **DE & AT** ist das Online-Widerrufsrecht bei bestimmten Waren **gesetzlich ausgeschlossen** (\`§ 312g Abs. 2 BGB\` / \`§ 18 FAGG\`): **maßgefertigte/personalisierte Waren** (z. B. Ring mit Gravur, Brille mit Sehstärke), **schnell verderbliche Waren** (frische Lebensmittel), **entsiegelte Hygiene-/Gesundheitsartikel** (z. B. geöffnete In-Ear-Hygiene-Siegel), **entsiegelte Software/Datenträger** sowie **Termingeschäfte** (Konzerttickets, Hotelbuchungen zu festem Datum). Und Achtung: Zu Hause darfst du die Ware nur so prüfen wie im Laden (z. B. Mantel kurz anprobieren) — wer sie eine Woche trägt, muss **Wertersatz** leisten! Außerdem schützt die **Button-Lösung** (\`§ 312j BGB\` / \`§ 8 FAGG\`): Ein kostenpflichtiger Online-Vertrag entsteht nur bei eindeutig beschriftetem Bestell-Button (*„Zahlungspflichtig bestellen“*).',
              takeaway: 'Kein Widerruf bei Maßanfertigung, Verderblichem, entsiegelter Hygiene & datierten Tickets — und Kostenpflicht muss klar auf dem Button stehen!',
              check: {
                type: 'choice',
                q: 'Welche Online-Bestellung in DE/AT kannst du innerhalb von 14 Tagen **wirksam widerrufen**?',
                options: [
                  'Ein Standard-Wintermantel von der Stange, den du zu Hause 5 Minuten vor dem Spiegel anprobiert hast',
                  'Ein Paar maßgeschneiderte Einlagen mit deinem Fußabdruck',
                  'Ein Konzertticket für ein festes Datum am kommenden Samstag',
                ],
                correct: 0,
                why: 'Normales Anprobieren wie im Laden ist erlaubt; Maßanfertigungen und fest datierte Freizeit-Tickets sind gesetzlich vom Widerruf ausgeschlossen.',
              },
            },
            {
              title: 'AGB-Kontrolle: Wann Kleingedrucktes im Müll landet',
              text: 'Fast niemand liest 30 Seiten **AGB** — genau deshalb schützt dich das Gesetz vor unfairen Klauseln (DE: \`§§ 305–309 BGB\`, AT: \`§§ 864a, 879 Abs. 3 ABGB\`, CH: **Ungewöhnlichkeitsregel** & \`Art. 8 UWG\`): (1) **Überraschende Klauseln**, mit denen kein normaler Kunde rechnet (z. B. ein verstecktes 24-Monats-Abo bei einer „Gratis-Probe“), werden gar nicht erst Vertragsbestandteil! (2) Klauseln, die Kunden **unangemessen benachteiligen** (z. B. „Gewährleistung ausgeschlossen“, „Rückerstattung nur als Gutschein statt Geld“ oder „stillschweigende Verlängerung um 2 Jahre“ bei DE-Verbraucherverträgen — dort nach \`§ 309 Nr. 9 BGB\` nach Erstlaufzeit nur noch monatlich kündbar!), sind **unwirksam**!',
              contrast: {
                myth: '„Ich habe das Häkchen bei ‚AGB akzeptiert‘ gesetzt — jetzt gilt jede noch so unfaire Klausel!“',
                reality: 'Überraschende oder unangemessen benachteiligende AGB-Klauseln sind trotz Häkchen **unwirksam** — an ihre Stelle tritt das faire Gesetz.',
                why: 'AGB sind einseitig vorformuliert; Gerichte kontrollieren sie streng, um Missbrauch im Massengeschäft zu verhindern.',
              },
              takeaway: 'AGB-Dreiklang: Überraschend? Intransparent? Unangemessen benachteiligend? → Klausel unwirksam!',
              check: {
                type: 'choice',
                q: 'In den AGB eines deutschen Webshops steht versteckt auf Seite 14: „Bei Ausübung des Widerrufsrechts erstatten wir den Kaufpreis ausschließlich als Shop-Gutschein.“ Gilt das?',
                options: [
                  'Nein — das verstößt gegen zwingendes Widerrufsrecht und ist unwirksam; der Händler muss mit demselben Zahlungsmittel Geld erstatten',
                  'Ja — weil die Kundin die AGB beim Checkout angeklickt hat',
                  'Ja — Gutscheine sind rechtlich immer gleichwertig zu Bargeld',
                ],
                correct: 0,
                why: 'Nach § 357 Abs. 3 BGB (und § 14 FAGG) muss der Händler dasselbe Zahlungsmittel wie bei der Zahlung nutzen — ein erzwungener Gutschein ist unzulässig!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die wichtigsten Unterschiede beim Online-Shopping zwischen Deutschland, Österreich und der Schweiz.',
              diagram: {
                type: 'table',
                title: 'Online-Shopping & Widerruf im DACH-Vergleich',
                headers: ['Thema', 'Deutschland (DE)', 'Österreich (AT)', 'Schweiz (CH)'],
                rows: [
                  ['Online-Widerruf (B2C)', '14 Tage (§ 312g BGB)', '14 Tage (§ 11 FAGG)', 'Kein gesetzl. Recht! (AGB)'],
                  ['Ausnahme Gravur / Ticket', 'Kein Widerruf', 'Kein Widerruf', 'Ohnehin kein gesetzl. Recht'],
                  ['Button-Lösung', 'Pflicht (§ 312j BGB)', 'Pflicht (§ 8 FAGG)', 'Transparente Preisangabe (UWG)'],
                  ['AGB-Schutz', '§§ 305–309 BGB', '§§ 864a, 879 ABGB', 'Ungewöhnlichkeit & Art. 8 UWG'],
                ],
              },
            },
          ],
          example: {
            problem: 'Nadia (Graz) klickt auf einer Website auf den Button „Jetzt testen“ ohne deutlichen Preishinweis. Drei Wochen später erhält sie eine Rechnung über 299 € für ein Jahresabo, versteckt in Ziffer 18 der AGB. Muss sie zahlen?',
            steps: [
              '1. Button-Lösung (§ 8 FAGG / § 312j BGB): Ein Button „Jetzt testen“ weist nicht eindeutig auf eine Zahlungspflicht hin — schon deshalb kam kein wirksamer kostenpflichtiger Vertrag zustande!',
              '2. Überraschende AGB-Klausel (§ 864a ABGB / § 305c BGB): Ein verstecktes 299-€-Abo in Ziffer 18 der AGB bei einem „Test“-Angebot ist objektiv ungewöhnlich und wird nicht Vertragsbestandteil.',
              '3. Praktische Folge: Nadia widerspricht der Forderung schriftlich unter Hinweis auf fehlenden Vertragsschluss (Button-Lösung) und zahlt nicht.',
            ],
            answer: 'Nein — wegen Verstoßes gegen die Button-Lösung und überraschender AGB-Klausel besteht keine Zahlungspflicht.',
          },
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Online-Kauf in DE/AT (B2C): Bei welchen Bestellungen gilt das 14-tägige Widerrufsrecht — und welche sind gesetzlich ausgeschlossen?',
              groups: ['14 Tage Widerruf möglich', 'Gesetzlich vom Widerruf ausgeschlossen'],
              items: [
                { text: 'Standard-Bluetooth-Box ab Lager, kurz ausprobiert', group: 0 },
                { text: 'Ehering mit eingraviertem Namen und Hochzeitsdatum', group: 1 },
                { text: 'Frischer Obstkorb mit verderblichen Beeren', group: 1 },
                { text: 'Sneaker in Seriengröße, 2 Minuten auf Teppich anprobiert', group: 0 },
                { text: 'Flug- oder Konzertticket für einen festen Veranstaltungstag', group: 1 },
                { text: 'Hygienisch versiegelte Kontaktlinsen nach Aufbrechen des Siegels', group: 1 },
              ],
              hints: ['Maßanfertigung, verderbliche Ware, gebrochenes Hygienesiegel und fest datierte Events sind ausgeschlossen!'],
            },
            {
              type: 'spotError',
              afterBite: 0,
              prompt: 'Finde den Rechtsfehler in dieser Beschwerde eines Schweizer Online-Kunden.',
              steps: [
                'Fabian wohnt in Bern und bestellt in einem kleinen Schweizer Webshop ein Standard-Brettspiel.',
                'In den AGB des Schweizer Shops steht klar: „Rückgaben wegen Nichtgefallens sind ausgeschlossen.“',
                'Nach 6 Tagen schreibt Fabian: „Nach dem gesetzlichen 14-tägigen Online-Widerrufsrecht im Schweizer OR müssen Sie das Spiel zurücknehmen!“',
              ],
              errorIndex: 2,
              fixes: [
                'Das Schweizer **OR** kennt **kein allgemeines gesetzliches Online-Widerrufsrecht** (anders als DE/AT)! Rückgaben bei Schweizer Shops hängen von freiwilligen AGB ab.',
                'In der Schweiz beträgt die gesetzliche Online-Widerrufsfrist sogar 60 Tage.',
                'Brettspiele sind weltweit vom Umtausch ausgeschlossen.',
              ],
              correctFix: 0,
              hints: ['Gilt das EU-Online-Widerrufsrecht (14 Tage) automatisch in der Schweiz?'],
            },
            {
              type: 'scenario',
              prompt: 'Online-Shopping-Praxis (DE): Zwei heikle Situationen — triff die rechtlich klügste Wahl!',
              start: 'o1',
              meters: [
                { id: 'geld', label: 'Dein Konto-Schutz', init: 50, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 'o1',
                  text: 'Du hast online eine Jacke bestellt (DE), sie passt nicht. Du willst am 10. Tag widerrufen. Wie gehst du vor?',
                  choices: [
                    {
                      text: 'Vor Ablauf der 14 Tage ausdrücklich per E-Mail/Formular den Widerruf erklären und die Jacke ungetragen mit Versandnachweis zurücksenden.',
                      next: 'o2',
                      score: 2,
                      feedback: 'Perfekt! Eindeutige Widerrufserklärung + Beleg schützen dich vor Streit über Frist und Zugang.',
                      effects: { geld: 25 },
                    },
                    {
                      text: 'Die Jacke zuerst noch eine Woche beim Skiurlaub tragen und sie nach 18 Tagen kommentarlos zurückschicken.',
                      next: 'o2',
                      score: 0,
                      feedback: 'Doppelt schiefgegangen: Frist verpasst (14 Tage!) und durch Nutzung über das Prüfen hinaus droht Wertersatz.',
                      effects: { geld: -20 },
                    },
                  ],
                },
                {
                  id: 'o2',
                  text: 'Plötzlich schickt dir eine fremde Website eine 180-€-Rechnung, weil du neulich auf einen Button „Gratis-Check starten“ geklickt hast — der Preis stand winzig im Kleingedruckten.',
                  choices: [
                    {
                      text: 'Ruhe bewahren, einmalig schriftlich widersprechen (Verstoß gegen Button-Lösung § 312j BGB & überraschende Klausel) und nichts überweisen.',
                      score: 2,
                      feedback: 'Genau richtig! Ohne klaren Zahlungs-Button („Zahlungspflichtig bestellen“) ist kein wirksamer Kostenvertrag entstanden.',
                      effects: { geld: 25 },
                    },
                    {
                      text: 'Aus Angst vor Mahnungen sofort 180 € überweisen.',
                      score: 0,
                      feedback: 'Fallen-Abzocker setzen genau auf Angst! Ein Verstoß gegen die Button-Lösung macht die Forderung unwirksam.',
                      effects: { geld: -25 },
                    },
                  ],
                },
              ],
              hints: ['Denk an ausdrückliche Widerrufserklärung binnen 14 Tagen und an die Button-Lösung!'],
            },
            {
              type: 'multi',
              prompt: 'Welche Klauseln in Verbraucher-AGB (DE/AT) sind regelmäßig **unwirksam**?',
              options: [
                '„Erstattung nach Widerruf erfolgt ausschließlich als Shop-Gutschein.“',
                '„Jegliche gesetzliche Gewährleistung für Neuware wird ausgeschlossen.“',
                'Ein verstecktes 299-€-Jahresabo mitten in den AGB eines „Gratis-Tests“',
                '„Die Rücksendekosten bei Widerruf trägt der Käufer“ (sofern vorab transparent informiert)',
              ],
              correct: [0, 1, 2],
              hints: ['Rücksendekosten darf ein Händler bei vorheriger Information tatsächlich dem Käufer auferlegen!'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den wichtigsten DACH-Unterschied beim Online-Widerruf.',
              text: 'In Deutschland und Österreich gilt beim Online-Kauf eine gesetzliche Widerrufsfrist von {{1}} Tagen ab Lieferung; das Schweizer {{2}} kennt hingegen kein allgemeines gesetzliches Online-Widerrufsrecht.',
              gaps: [['14', 'vierzehn'], ['OR', 'Obligationenrecht']],
              distractors: ['30', 'StGB'],
              hints: ['Zwei Wochen = 14 Tage · Schweizer Vertragsgesetz = OR.'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 6: Irrtum, Täuschung, Verzug & Schadenersatz — wenn etwas schiefgeht
         ---------------------------------------------------------------------- */
      {
        id: 'slaw-l6',
        title: 'Irrtum, Täuschung, Verzug & Schadenersatz — wenn etwas schiefgeht',
        goal: 'Erklärungsirrtum, Motivirrtum und arglistige Täuschung sicher unterscheiden und Liefer- oder Zahlungsverzug samt Nachfrist und Verzugszinsen korrekt abwickeln.',
        set: makeSet('slaw-l6-set', now, {
          kind: 'law',
          topic: 'Anfechtung (Irrtum & Täuschung), Verzug & Schadenersatz',
          intro: 'Ein Tippfehler beim Preis, ein verschwiegener Unfallschaden am Gebrauchtwagen oder ein Handwerker, der einfach nicht liefert: Wann darfst du einen Vertrag anfechten — und wann brauchst du erst eine Nachfrist?',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Krisen-Management für schiefgelaufene Verträge',
            role: 'Vertrags-Problemlöser/in',
            setting: 'Ein Gebrauchtwagen entpuppt sich als vertuschter Unfallwagen, und ein Möbelhaus liefert deine bezahlte Couch seit 6 Wochen nicht.',
            goal: 'Wähle das richtige Rechtsinstrument (Anfechtung vs. Rücktritt), halte die Frist-Reihenfolge ein und berechne Verzugszinsen.',
          },
          glossary: [
            { term: 'Anfechtung', def: 'Rechtsmittel, mit dem ein wirksamer Vertrag wegen Irrtums, Täuschung oder Drohung rückwirkend beseitigt wird.' },
            { term: 'Arglistige Täuschung', def: 'Bewusstes Vorspiegeln falscher oder Verschweigen wesentlicher Tatsachen, um den anderen zum Vertragsschluss zu bewegen.' },
            { term: 'Verzug', def: 'Schuldhafte Verzögerung einer fälligen Leistung (Lieferung oder Zahlung), meist nach Mahnung oder festem Kalendertermin.' },
          ],
          sketch: {
            parties: [
              { id: 'K', name: 'Käufer Paul', role: 'Privatkäufer' },
              { id: 'V', name: 'Verkäufer M', role: 'Gebrauchtwagen-Verkäufer' },
            ],
            links: [
              { from: 'K', to: 'V', label: '1. Kaufvertrag („unfallfrei“)', kind: 'vertrag' },
              { from: 'V', to: 'K', label: '2. Verschwiegener Rahmenschaden (Täuschung)', kind: 'sonstiges' },
              { from: 'K', to: 'V', label: '3. Anfechtung → Vertrag nichtig!', kind: 'sonstiges' },
              { from: 'K', to: 'V', label: '4. Rückzahlung Kaufpreis', kind: 'anspruch' },
            ],
            question: 'Kann Paul trotz „Ausschluss der Gewährleistung“ den Kaufpreis zurückverlangen?',
          },
          hook: {
            title: 'Tippfehler vs. Kaufreue',
            text: 'Fall 1: Ein Händler bestätigt versehentlich einen Fernseher für **199 €** statt **1.990 €** (Zahlendreher). Fall 2: Eine Käuferin kauft ein Kleid für eine Feier, die zwei Tage später abgesagt wird. Wer darf seinen Vertrag wegen Irrtums anfechten?',
            check: {
              type: 'choice',
              q: 'Welche Person hat ein gesetzliches Anfechtungsrecht wegen Irrtums?',
              options: [
                'Nur Fall 1 (Erklärungsirrtum beim Preis) — Fall 2 ist ein unbeachtlicher Motivirrtum',
                'Nur Fall 2, weil die Feier ausfällt',
                'Beide können jederzeit wegen Irrtums anfechten',
              ],
              correct: 0,
              why: 'Wer sich beim Erklären vertippt, unterliegt einem beachtlichen Erklärungsirrtum; ein geplatzter persönlicher Grund („Kaufreue“) ist ein unbeachtlicher Motivirrtum!',
            },
          },
          bites: [
            {
              title: 'Irrtumsanfechtung: Vertippt ja — bloß anders überlegt nein!',
              text: 'Ein bereits geschlossener Vertrag gilt grundsätzlich (*pacta sunt servanda*). Eine **Anfechtung wegen Irrtums** gelingt nur bei engen Fehlern bei der Erklärung selbst — etwa **Erklärungsirrtum** (Vertippen/Versprechen: *„199 € statt 1.990 €“*) oder **Inhaltsirrtum** (DE: \`§ 119 BGB\` unverzüglich; CH: \`Art. 23–24 OR\` wesentlicher Irrtum binnen 1 Jahr; AT: \`§ 871 ABGB\`, wenn der Irrtum vom anderen veranlasst, ihm offenbar war oder rechtzeitig aufgeklärt wurde). Ein bloßer **Motivirrtum** (z. B. *„Ich dachte, der Kurs steigt“* oder *„Die Hochzeit fällt aus“*) berechtigt **nie** zur Anfechtung! Und Vorsicht: Wer wegen eigenen Irrtums anficht, muss der Gegenseite meist den **Vertrauensschaden** (z. B. nutzlose Fahrtkosten) ersetzen (\`§ 122 BGB\` / \`Art. 26 OR\`).',
              figure: 0,
              takeaway: 'Tippfehler (Erklärungsirrtum) = anfechtbar (ggf. Vertrauensschaden) · Kaufreue (Motivirrtum) = nie anfechtbar!',
              check: {
                type: 'tf',
                statement: 'Wer wegen eigenen Tippfehlers (Erklärungsirrtum) einen Vertrag anficht, muss der gutgläubigen Gegenseite unter Umständen entstandene Vertrauensschäden (z. B. Versandkosten) ersetzen.',
                answer: true,
                why: 'Genau: § 122 BGB (und Art. 26 OR) schützen das Vertrauen der Gegenseite, die den Fehler nicht kannte.',
              },
            },
            {
              title: 'Arglistige Täuschung & Drohung: Der schärfste Hebel',
              text: 'Wirst du bewusst belogen — etwa beim Gebrauchtwagenkauf (*„garantiert unfallfrei“*, obwohl ein schwerer Rahmenschaden bekannt war) — greift die **Anfechtung wegen arglistiger Täuschung** (DE: \`§ 123 BGB\`, 1 Jahr ab Entdeckung; CH: \`Art. 28 OR\`, 1 Jahr; AT: \`§ 870 ABGB\`, 30 Jahre!). Der große Vorteil: **Selbst ein vertraglicher Gewährleistungsausschluss im Privatkauf schützt Betrüger niemals!** Durch die Anfechtung wird der Vertrag rückwirkend nichtig — du gibst das Auto zurück und bekommst den vollen Kaufpreis (plus ggf. Schadenersatz) wieder.',
              contrast: {
                myth: '„Im Privat-Kaufvertrag stand ‚gekauft wie gesehen unter Ausschluss jeglicher Gewährleistung‘ — da kann man selbst bei einem verschwiegenen Unfallschaden nichts machen!“',
                reality: 'Bei **arglistiger Täuschung** ist ein Gewährleistungsausschluss wertlos (§ 444 BGB / Art. 199 OR) — und die Anfechtung (§ 123 BGB / Art. 28 OR / § 870 ABGB) beseitigt den gesamten Vertrag!',
                why: 'Das Recht schützt niemals bewusste Täuschung.',
              },
              takeaway: 'Arglistige Täuschung durchbricht jeden Gewährleistungsausschluss und macht den Vertrag rückwirkend nichtig!',
              check: {
                type: 'choice',
                q: 'Privatverkäufer V verschweigt beim Autoverkauf bewusst einen schweren Unfallschaden, obwohl Käufer K direkt danach fragt. Der Vertrag schließt Gewährleistung aus. Was gilt?',
                options: [
                  'K kann den Vertrag wegen arglistiger Täuschung anfechten und den Kaufpreis zurückfordern — der Ausschluss schützt V nicht',
                  'V ist durch den Gewährleistungsausschluss vollständig geschützt',
                  'K hat nur 14 Tage Zeit, danach ist nichts mehr möglich',
                ],
                correct: 0,
                why: 'Arglistige Täuschung lässt jeden Gewährleistungsausschluss ins Leere laufen; die Anfechtungsfrist beginnt erst ab Entdeckung der Täuschung!',
              },
            },
            {
              title: 'Liefer- & Zahlungsverzug: Mahnung, Nachfrist & Verzugszinsen',
              text: 'Kommt die Ware nicht oder zahlt ein Kunde nicht, liegt eine **Leistungsstörung (Verzug)** vor (DE: \`§§ 286, 323 BGB\`; CH: \`Art. 102, 107 OR\`; AT: \`§§ 918, 1334 ABGB\`). Der typische Weg bei **Lieferverzug**: **1. Fälligkeit** abwarten → **2. Mahnung & angemessene Nachfrist** setzen (z. B. 10–14 Tage schriftlich; bei festem Kalendertermin wie *„Lieferung am 15. Mai“* tritt Verzug oft schon ohne Mahnung ein!) → **3. Fruchtloser Ablauf** → **4. Rücktritt** (Geld zurück) und/oder **Schadenersatz**. Bei **Zahlungsverzug** schuldet der Säumige **Verzugszinsen** (in DE bei Verbrauchern **5 Prozentpunkte über Basiszinssatz**, B2B 9 Prozentpunkte; in CH standardmäßig **5 % p.a.** nach \`Art. 104 OR\`; in AT **4 % p.a.** privat nach \`§ 1000 ABGB\`, 9,2 % über Basiszinssatz im B2B!).',
              takeaway: 'Bei Verzug fast immer erst eine klare, schriftliche Nachfrist setzen — dann erst Rücktritt oder Schadenersatz!',
              check: {
                type: 'choice',
                q: 'Ein Möbelhaus nennt keinen festen Liefertag, liefert dein bezahltes Sofa aber auch nach 6 Wochen nicht. Was ist der rechtlich richtige erste Schritt vor dem Rücktritt?',
                options: [
                  'Schriftliche Mahnung mit konkreter, angemessener Nachfrist (z. B. 14 Tage) setzen',
                  'Ohne jede Nachricht sofort woanders ein teureres Sofa kaufen und die Differenz einklagen',
                  'Die Polizei rufen, weil Lieferverzug automatisch eine Straftat ist',
                ],
                correct: 0,
                why: 'Vor Rücktritt oder Schadenersatz statt Leistung verlangt das Gesetz (DE § 323 BGB / CH Art. 107 OR / AT § 918 ABGB) im Regelfall eine angemessene Nachfrist!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei wichtigsten Wege, einen Vertrag wieder loszuwerden — klar voneinander abgegrenzt.',
              diagram: {
                type: 'compare',
                title: 'Widerruf · Anfechtung · Rücktritt',
                columns: [
                  { title: 'Widerruf (DE/AT)', items: ['Grund: Keiner nötig!', 'Wann: Online-Kauf (B2C)', 'Frist: 14 Tage ab Lieferung'] },
                  { title: 'Anfechtung', items: ['Grund: Irrtum / Täuschung / Drohung', 'Folge: Vertrag von Anfang an nichtig', 'Täuschung: 1 J. ab Entdeckung (DE/CH)'] },
                  { title: 'Rücktritt', items: ['Grund: Mangel / Lieferverzug', 'Vorher: Meist Nachfrist setzen!', 'Folge: Rückabwicklung (Ware ↔ Geld)'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Webshop zahlt dir nach wirksamem Rücktritt eine fällige Erstattung von `2.000 €` trotz Mahnung 6 Monate lang nicht zurück. Der anwendbare Verzugszinssatz liegt bei `8 % p.a.` Wie hoch sind die Verzugszinsen für 6 Monate (0,5 Jahre)?',
            steps: [
              'Jahreszins berechnen: `2.000 € · 0,08 = 160 €` pro Jahr.',
              'Anteil für 6 Monate (= `6 / 12 = 0,5` Jahre): `160 € · 0,5 = 80 €`.',
              'Gesamtforderung inkl. Verzugszinsen: `2.000 € + 80 € = 2.080 €`.',
            ],
            answer: 'Die Verzugszinsen betragen `80 €` (Gesamtbetrag `2.080 €`).',
          },
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jeden Fall der passenden juristischen Lösung zu: Anfechtung (Irrtum/Täuschung), Unbeachtlicher Motivirrtum oder Rücktritt nach Verzug?',
              groups: ['Anfechtung (Irrtum / Täuschung)', 'Unbeachtlicher Motivirrtum (pech gehabt)', 'Rücktritt nach Nachfrist (Verzug)'],
              items: [
                { text: 'Verkäufer verschweigt beim Privat-Autokauf wissentlich einen schweren Unfallschaden', group: 0 },
                { text: 'Du kaufst im Laden ein Abendkleid, aber die Party wird am nächsten Tag abgesagt', group: 1 },
                { text: 'Online-Händler vertippt sich bei der Auftragsbestätigung: 149 € statt 1.490 €', group: 0 },
                { text: 'Möbelhaus liefert trotz Fälligkeit und abgelaufener 14-Tage-Nachfrist nicht', group: 2 },
                { text: 'Du kaufst Aktien in der Hoffnung auf schnelle Gewinne, doch der Kurs fällt', group: 1 },
              ],
              hints: ['Betrug/Tippfehler = Anfechtung · Geplatzter persönlicher Wunsch = Motivirrtum · Nichtlieferung trotz Frist = Rücktritt.'],
            },
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Bringe die Schritte bei einem normalen Lieferverzug (ohne festen Fixtermin) in die rechtlich richtige Reihenfolge.',
              items: [
                'Fälligkeit der Lieferung ist eingetreten, Ware kommt nicht',
                'Käufer setzt schriftlich eine angemessene Nachfrist (z. B. 14 Tage)',
                'Nachfrist verstreicht fruchtlos ohne Lieferung',
                'Käufer erklärt Rücktritt vom Vertrag und fordert gezahltes Geld zurück',
              ],
              hints: ['Ohne abgelaufene Nachfrist ist der Rücktritt im Regelfall noch verfrüht!'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler im Vorgehen dieses Käufers bei einer verspäteten Lieferung.',
              steps: [
                'Timo bestellt online ein Sofa mit unverbindlicher Angabe „Lieferzeit ca. 3 Wochen“.',
                'Nach 3 Wochen und 2 Tagen ist das Sofa noch nicht da.',
                'Ohne dem Händler eine Nachricht oder Nachfrist zu schicken, kauft Timo sofort ein 400 € teureres Sofa woanders und verlangt vom ersten Händler 400 € Schadenersatz.',
              ],
              errorIndex: 2,
              fixes: [
                'Ohne vorherige **angemessene Nachfrist** (und deren fruchtlosen Ablauf) darf Timo im Normalfall weder zurücktreten noch einfach die 400 € Mehrkosten als Schadenersatz verlangen!',
                'Bei Möbeln gibt es überhaupt keine Lieferpflicht.',
                'Timo hätte mindestens 2 Jahre warten müssen.',
              ],
              correctFix: 0,
              hints: ['Was verlangt § 323 / § 281 BGB (bzw. Art. 107 OR / § 918 ABGB) vor dem Deckungskauf?'],
            },
            {
              type: 'calc',
              problem: 'Eine fällige Rechnung über `2.400 €` wird in der Schweiz (gesetzlicher Verzugszins `5 % p.a.` nach Art. 104 OR) genau **6 Monate** (0,5 Jahre) zu spät bezahlt. Wie viel Verzugszins (in CHF/€) fällt an?',
              answer: { type: 'number', value: '60', tolerance: 0.5 },
              hints: ['Rechne `2.400 · 0,05 · 0,5`.'],
              steps: ['Jahreszins: `2.400 · 0,05 = 120`', 'Für 6 Monate (`0,5` Jahre): `120 · 0,5 = 60`'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Anfechtung, Täuschung und Verzug sind richtig?',
              options: [
                'Arglistige Täuschung durchbricht auch einen vereinbarten Gewährleistungsausschluss im Privatkauf',
                'Ein bloßer Motivirrtum („Ich habe es mir anders überlegt“) berechtigt nicht zur Anfechtung',
                'Ist ein fixer Kalendertag zur Zahlung vereinbart, gerät der Schuldner bei Überschreiten oft schon ohne extra Mahnung in Verzug',
                'Wer arglistig getäuscht wurde, muss dem Betrüger einen Vertrauensschaden zahlen',
              ],
              correct: [0, 1, 2],
              hints: ['Vertrauensschaden gilt nur bei eigenem Irrtum — niemals zu Gunsten eines Betrügers!'],
            },
          ],
        }),
      },
    ],
    test: makeSet('slaw-st2-test', now, {
      kind: 'law',
      topic: 'Stufentest 2: Kaufrecht, Online-Shopping, AGB & Anfechtung',
      intro: 'Teste deine Praxis-Sicherheit in Stufe 2: Gewährleistung vs. Garantie, Online-Widerruf (DE/AT vs. CH), AGB-Fallen, Anfechtung und Lieferverzug.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne die Aussagen richtig zu: Gewährleistung (DE/AT B2C), Online-Widerruf (DE/AT) oder Schweizer Besonderheit (OR)?',
          groups: ['Gewährleistung (DE/AT B2C)', 'Online-Widerruf (DE/AT)', 'Schweizer Besonderheit (OR)'],
          items: [
            { text: '12 Monate Beweislastumkehr bei Sachmängeln', group: 0 },
            { text: 'Kein allgemeines gesetzliches Widerrufsrecht im Online-Handel', group: 2 },
            { text: '14 Tage Rückgabe ohne Grund — außer Maßanfertigung/Gravur', group: 1 },
            { text: 'Sofortige Prüf- und Rügepflicht nach Entdeckung eines Mangels (Art. 201 OR)', group: 2 },
            { text: 'Vorrang der kostenlosen Nacherfüllung gegen den Verkäufer', group: 0 },
          ],
          hints: ['12 Mon. & Nacherfüllung = Gewährleistung DE/AT · 14 Tage = Widerruf DE/AT · Kein Online-Widerruf & Rügepflicht = CH OR.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Rechtsfehler in dieser Behauptung beim Gebrauchtwagenkauf.',
          steps: [
            'Privatperson A verkauft Privatperson B ein Auto und schreibt in den Vertrag: „Unter Ausschluss jeglicher Gewährleistung.“',
            'A verschweigt bewusst, dass das Auto erst letzte Woche einen schweren Totalschaden hatte, der notdürftig überlackiert wurde.',
            'Als B es bemerkt, lacht A: „Der Gewährleistungsausschluss im Privatkauf schützt mich zu 100 % — du kannst nichts tun!“',
          ],
          errorIndex: 2,
          fixes: [
            'Falsch! Bei **arglistiger Täuschung** ist der Ausschluss unwirksam — B kann den Vertrag anfechten (§ 123 BGB / Art. 28 OR / § 870 ABGB) und sein Geld zurückfordern!',
            'Gewährleistungsausschlüsse sind im Privatkauf generell verboten.',
            'B darf das Auto behalten und muss trotzdem nichts zahlen.',
          ],
          correctFix: 0,
          hints: ['Schützt ein Gewährleistungsausschluss vor bewusster Täuschung?'],
        },
        {
          type: 'order',
          prompt: 'Bringe die korrekte Eskalation bei einem defekten Smartphone (DE/AT, 4 Monate alt, gewerblicher Händler) in die richtige Reihenfolge.',
          items: [
            'Mangel beim Händler anzeigen (12-Monats-Beweislastumkehr greift)',
            'Nacherfüllung (Reparatur oder Ersatzgerät) mit 14-Tage-Frist verlangen',
            'Nach 2 erfolglosen Reparaturversuchen ist Nacherfüllung fehlgeschlagen',
            'Rücktritt erklären und vollen Kaufpreis gegen Rückgabe zurückfordern',
          ],
          hints: ['Erst melden → Nacherfüllung mit Frist → Scheitern abwarten → Rücktritt!'],
        },
        {
          type: 'calc',
          problem: 'Ein Sofa für `1.500 €` hat einen dauerhaften, aber kleinen Stoff-Webfehler. Käufer und Händler einigen sich auf **12 % Kaufpreisminderung**. Wie viel Euro erhält der Käufer erstattet?',
          answer: { type: 'number', value: '180', tolerance: 0.5 },
          hints: ['Rechne `1.500 · 0,12`.'],
          steps: ['`1.500 € · 0,12 = 180 €`'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Online-Shopping und AGB-Recht stimmen?',
          options: [
            'Überraschende versteckte Kosten-Abos in AGB werden nicht Vertragsbestandteil',
            'Die Button-Lösung (DE/AT) verlangt eine eindeutige Kennzeichnung der Zahlungspflicht',
            'Im Ladengeschäft vor Ort gibt es kein allgemeines 14-tägiges gesetzliches Rückgaberecht wegen Nichtgefallens',
            'Eine freiwillige 6-Monats-Garantie verkürzt die gesetzliche 2-Jahres-Gewährleistung automatisch auf 6 Monate',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Kann eine Garantie die gesetzliche Gewährleistung je verkürzen?'],
        },
      ],
    }),
    project: {
      title: 'Mini-Projekt 2: Reklamations- & Anfechtungs-Briefkasten',
      brief: 'Erstelle zwei praxistaugliche, rechtssichere Musterschreiben für typische Kauf- und Online-Streitfälle.',
      steps: [
        'Musterschreiben A (Gewährleistung): Deine 6 Monate alte Waschmaschine (gewerblicher Händler in DE/AT) pumpt nicht mehr ab. Formuliere eine kurze, professionelle E-Mail mit Nacherfüllungsverlangen, Hinweis auf Gewährleistung & Beweislastumkehr sowie konkreter 14-Tage-Frist.',
        'Kurzprüfung B (Online-Falle & Schweiz): Ein Online-Shop in Österreich lehnt deinen Widerruf einer ungetragenen Standard-Jacke (Tag 9) ab und bietet nur einen Gutschein an. Nenne 2 klare rechtliche Gegenargumente — und notiere in 1 Satz, warum das Ergebnis bei einem reinen Schweizer Shop anders aussehen kann.',
        'Checkliste: Füge 3 Beweissicherungs-Tipps hinzu (z. B. Fotos, Fristdatum, Versandbeleg).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Musterschreiben A enthält Mangelbeschreibung, Nacherfüllung gegen Händler, Beweislastumkehr und klare Frist', points: 4 },
        { criterion: 'Kurzprüfung B nennt 14-Tage-Widerruf, Unzulässigkeit des Gutschein-Zwangs und den CH-Unterschied (OR)', points: 4 },
        { criterion: 'Beweissicherungs-Tipps konkret und alltagstauglich', points: 2 },
      ],
      solution: `**Reklamations- & Widerrufs-Vorlagen (Stufe 2)**

**1. Musterschreiben Gewährleistung (Nacherfüllung):**
> *Betreff: Mängelanzeige & Aufforderung zur Nacherfüllung – Bestellung Nr. [XXX]*
> Sehr geehrte Damen und Herren,
> am [Datum] habe ich bei Ihnen die Waschmaschine [Modell] gekauft. Seit dem [Datum] pumpt das Gerät kein Wasser mehr ab. Ich mache hiermit meine gesetzlichen **Gewährleistungsrechte** geltend (§§ 437, 439 BGB / §§ 922 ff. ABGB, VGG) und fordere Sie zur kostenlosen **Nacherfüllung** (Reparatur oder Neulieferung) auf. Da der Mangel innerhalb der ersten 12 Monate aufgetreten ist, greift die gesetzliche **Beweislastumkehr**. Bitte teilen Sie mir bis zum **[Datum in 14 Tagen]** das weitere Vorgehen mit; andernfalls behalte ich mir den Rücktritt vor.

**2. Kurzprüfung Online-Widerruf (AT/DE vs. CH):**
- Bei einer ungetragenen Standard-Jacke greift am 9. Tag das **14-tägige gesetzliche Widerrufsrecht** (§ 11 FAGG / § 312g BGB).
- Ein **Gutschein-Zwang** ist unzulässig: Der Händler muss den vollen Kaufpreis über dasselbe Zahlungsmittel erstatten (§ 14 FAGG / § 357 Abs. 3 BGB).
- *Schweiz-Hinweis:* Bei einem Schweizer Webshop existiert kein allgemeines gesetzliches Online-Widerrufsrecht im OR — hier entscheiden die freiwilligen AGB des Shops.

**3. Beweissicherung (3 Tipps):**
- Defekt mit Datum fotografieren/filmen · Kommunikation immer schriftlich (E-Mail) mit konkretem Kalenderdatum als Frist · Einlieferungsbeleg/Sendungsnummer der Rücksendung aufbewahren.`,
    },
  };

  /* ==========================================================================
     STUFE 3: WOHNEN & ARBEITEN IM ALLTAG
     ========================================================================== */
  const s3: Stage = {
    id: 'slaw-st3',
    name: 'Stufe 3: Wohnen & Arbeiten im Alltag',
    goal: 'Mietverträge, Kaution, Nebenkosten, Mietminderung und Kündigungsschutz sowie Arbeitsverträge, Probezeit, Überstunden, Urlaub und Kündigungsfristen im DACH-Raum sicher beherrschen.',
    sheet: `# Alltagsrecht & Vertragsrecht (DACH) · Stufe 3 – Spickzettel

- **Mietkaution (DACH):**
  - **DE (\`§ 551 BGB\`):** Max. **3 Nettokaltmieten** (ohne Nebenkosten!), zahlbar in **3 gleichen Monatsraten**, insolvenzfest getrennt anzulegen.
  - **CH (\`Art. 257e OR\`):** Max. **3 Bruttomonatsmieten** auf einem **Sperrkonto auf Namen des Mieters**.
  - **AT (\`§ 16b MRG\`):** Üblich **3 Bruttomonatsmieten** (rechtlich bis 6 BMM bei besonderem Sicherungsinteresse), getrennt und fruchtbringend anzulegen.
- **Nebenkosten & Schönheitsreparaturen:**
  - **DE:** Nur vereinbarte laufende Betriebskosten (keine Reparaturen/Verwaltung!), Abrechnung muss binnen **12 Monaten** nach Periodenende eingehen (\`§ 556 Abs. 3 BGB\`). Starre Renovierungsfristen („alle 3 Jahre streichen“) sind unwirksam!
  - **CH:** Nebenkosten müssen im Vertrag **ausdrücklich ausgeschieden** sein (\`Art. 257a OR\`), sonst sind sie im Mietzins inbegriffen. Normale Abnutzung trägt der Vermieter (Lebensdauertabelle!).
- **Mängel & Mietminderung:** Mangel **immer sofort schriftlich melden** + angemessene Frist setzen! In **DE (\`§ 536 BGB\`)** und **AT (\`§ 1096 ABGB\`)** mindert sich die Miete kraft Gesetzes — in der Praxis wegen Kündigungsrisiko bei Fehleinschätzung besser **unter Vorbehalt zahlen** oder Quote prüfen lassen! In **CH (\`Art. 259d/259g OR\`)**: Herabsetzung verlangen oder Miete nach Fristsetzung amtlich **hinterlegen**.
- **Wohnungs-Kündigung:** **DE:** Schriftform auf Papier; Vermieter braucht berechtigtes Interesse (z. B. Eigenbedarf, \`§ 573 BGB\`). **CH:** Vermieterkündigung zwingend auf **amtlich genehmigtem Formular** (\`Art. 266l OR\`), sonst nichtig! **AT:** Starker Kündigungsschutz im Vollanwendungsbereich des MRG (\`§ 30 MRG\`).
- **Arbeitsrecht (DACH-Eckdaten):**
  - **Max. Probezeit:** **AT** 1 Mon. (täglich lösbar) · **CH** 3 Mon. (7 Tage Frist, \`Art. 335b OR\`) · **DE** 6 Mon. (2 Wo. Frist, \`§ 622 BGB\`).
  - **Mindesturlaub (5-Tage-Woche):** **DE** 20 Tage · **CH** 20 Tage (u20: 25 Tage) · **AT** **25 Tage (5 Wochen!)**.
  - **Kündigung:** **DE** zwingend **Papier + Unterschrift** (\`§ 623 BGB\`) & **3-Wochen-Frist** für Kündigungsschutzklage (\`§ 4 KSchG\`) · **CH** **Sperrfristen** bei Krankheit/Unfall/Schwangerschaft (\`Art. 336c OR\`)!`,
    lessons: [
      /* ----------------------------------------------------------------------
         LEKTION 7: Mietvertrag, Kaution, Nebenkosten & Schönheitsreparaturen
         ---------------------------------------------------------------------- */
      {
        id: 'slaw-l7',
        title: 'Mietvertrag, Kaution, Nebenkosten & Schönheitsreparaturen (DACH)',
        goal: 'Mietkautionen korrekt berechnen, umlagefähige Betriebskosten von unzulässigen Reparaturposten trennen und unwirksame Renovierungsklauseln durchschauen.',
        set: makeSet('slaw-l7-set', now, {
          kind: 'law',
          topic: 'Mietvertrag, Kaution, Nebenkosten & Schönheitsreparaturen',
          intro: 'Wohnen ist meist der größte monatliche Fixkostenblock — und nirgendwo stecken so viele kostspielige Missverständnisse wie bei Kaution, Nebenkostenabrechnung und Auszugsrenovierung.',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: 'Wohnungs-Check vor Ein- und Auszug',
            role: 'Mieter-Berater/in',
            setting: 'Ein Vermieter verlangt 4 Monatsmieten Kaution auf einmal, setzt eine Dachreparatur auf die Nebenkostenabrechnung und fordert beim Auszug komplettes Neulackieren.',
            goal: 'Prüfe Kautions-Deckel, Nebenkosten-Posten und Schönheitsreparaturen für DE, CH und AT.',
          },
          glossary: [
            { term: 'Nettokaltmiete', def: 'Reine Grundmiete für die Wohnung ohne Heiz- und Betriebskostenvorauszahlungen (Berechnungsbasis der DE-Kaution).' },
            { term: 'Betriebskosten (Nebenkosten)', def: 'Laufende, regelmäßig wiederkehrende Kosten des Hausbetriebs (Wasser, Heizung, Müll, Hauswart) — keine Instandhaltung!' },
            { term: 'Schönheitsreparaturen', def: 'Tapezieren, Anstreichen von Wänden/Decken und Heizkörpern zur Beseitigung normaler Wohngespuren (streng reguliert in DE).' },
          ],
          hook: {
            title: 'Kautions-Falle bei der Schlüsselübergabe',
            text: 'Deine neue Wohnung in Deutschland kostet **900 € Kaltmiete** plus **250 € Nebenkosten** (= 1.150 € Warmmiete). Der Vermieter verlangt vor Schlüsselübergabe **3.450 € Kaution** (3 × Warmmiete) in einer Summe. Ist das zulässig?',
            check: {
              type: 'choice',
              q: 'Wie viel Kaution darf der Vermieter in Deutschland (§ 551 BGB) höchstens verlangen?',
              options: [
                'Höchstens 2.700 € (3 × Nettokaltmiete!) — und du darfst sie gesetzlich in 3 Monatsraten zahlen',
                '3.450 € (3 × Warmmiete) sofort auf einmal',
                'Es gibt in Deutschland überhaupt keine Obergrenze für Mietkautionen',
              ],
              correct: 0,
              why: '§ 551 BGB deckelt die Kaution strikt auf 3 Nettokaltmieten (ohne Nebenkosten) und gibt Mietern zwingend das Recht zur 3-Raten-Zahlung!',
            },
          },
          bites: [
            {
              title: 'Mietkaution im DACH-Vergleich: Höhe, Raten & Schutz vor Pleite',
              text: 'Die **Mietkaution** sichert den Vermieter gegen offene Mieten oder echte Schäden — darf aber nicht uferlos sein: In **Deutschland (\`§ 551 BGB\`)** liegt das Maximum bei **3 Nettokaltmieten** (Nebenkosten zählen nicht mit!), zahlbar in **3 gleichen Monatsraten** ab Mietbeginn. Der Vermieter muss das Geld getrennt von seinem Vermögen insolvenzfest anlegen. In der **Schweiz (\`Art. 257e OR\`)** liegt die Grenze bei **3 Bruttomonatsmieten** — und das Geld muss zwingend auf ein **Bank-Sperrkonto auf den Namen des Mieters** eingezahlt werden! In **Österreich (\`§ 16b MRG\`)** sind meist **3 Bruttomonatsmieten** üblich (bis 6 BMM nur bei besonderem Sicherungsinteresse), ebenfalls getrennt und verzinslich anzulegen.',
              figure: 0,
              takeaway: 'DE: max. 3 Kaltmieten (3 Raten) · CH: max. 3 Bruttomieten auf Mieter-Sperrkonto · AT: meist 3 BMM getrennt angelegt.',
              check: {
                type: 'choice',
                q: 'Wo muss eine Wohnungs-Mietkaution in der Schweiz nach Art. 257e OR zwingend hinterlegt werden?',
                options: [
                  'Auf einem Bank-Sperrkonto (Mietzinsdepot), das auf den Namen des Mieters lautet',
                  'Bar im privaten Tresor des Vermieters ohne Quittung',
                  'Auf dem normalen Privatkonto des Vermieters zusammen mit dessen Gehalt',
                ],
                correct: 0,
                why: 'Art. 257e OR schützt dein Geld vor einer Insolvenz des Vermieters — Auszahlung erfolgt nur mit Zustimmung beider Parteien oder Urteil.',
              },
            },
            {
              title: 'Nebenkostenabrechnung: Was erlaubt ist — und die 12-Monats-Frist!',
              text: 'In **Deutschland** dürfen nur **vertraglich vereinbarte, laufende Betriebskosten** (BetrKV: Heizung, Wasser, Müllabfuhr, Grundsteuer, Hausreinigung, Gebäudeversicherung) umgelegt werden. **Verboten** in der Nebenkostenabrechnung sind **Reparaturen / Instandhaltung** (z. B. defektes Dach, neue Heizungspumpe) und **Verwaltungs-/Bankkosten**! Außerdem gilt eine harte **Ausschlussfrist (\`§ 556 Abs. 3 BGB\`)**: Die Abrechnung muss spätestens **12 Monate** nach Ende des Abrechnungsjahres bei dir eingehen — sonst verfällt eine Nachforderung des Vermieters (dein Guthaben bleibt aber erhalten!). In der **Schweiz (\`Art. 257a OR\`)** gilt eine glasklare Regel: Nebenkosten darf der Vermieter nur verlangen, wenn sie im Mietvertrag **ausdrücklich einzeln aufgeführt** sind — alles andere gilt als im Mietzins inbegriffen!',
              contrast: {
                myth: '„Die Nebenkostenabrechnung kommt 18 Monate zu spät — bezahlen muss ich die Nachzahlung trotzdem!“',
                reality: 'In **Deutschland** schließt § 556 Abs. 3 BGB verspätete Nachforderungen nach Ablauf von **12 Monaten** grundsätzlich aus (außer der Vermieter hat die Verspätung nachweislich nicht zu vertreten).',
                why: 'Mieter sollen zeitnah Planungssicherheit über ihre Wohnkosten haben.',
              },
              takeaway: 'Reparaturen & Verwaltung gehören nie in die Betriebskosten · DE: 12-Monats-Frist · CH: nur ausdrücklich genannte Posten!',
              check: {
                type: 'tf',
                statement: 'Die Kosten für den Austausch einer kaputten Heizungsanlage (Instandhaltung) dürfen in Deutschland regulär als laufende Betriebskosten auf die Mieter umgelegt werden.',
                answer: false,
                why: 'Instandhaltung und Reparaturen sind reine Vermietersache — nur laufende Betriebskosten (z. B. Heizungswartung, Brennstoff) sind umlagefähig!',
              },
            },
            {
              title: 'Schönheitsreparaturen & normale Abnutzung beim Auszug',
              text: 'Ein Dauerbrenner bei der Wohnungsübergabe: Musst du beim Auszug alles frisch streichen? In **Deutschland** hat der Bundesgerichtshof (BGH) zahlreiche Standardklauseln gekippt: **Starre Fristenpläne** (*„Küche alle 3 Jahre, Wohnzimmer alle 5 Jahre streichen“*) oder pauschale Endrenovierungspflichten sind nach \`§ 307 BGB\` **unwirksam** — ebenso, wenn du die Wohnung **unrenoviert** ohne angemessenen Ausgleich übernommen hast! Ist die Klausel unwirksam, musst du beim Auszug gar nicht streichen (nur besenrein übergeben; extreme knallbunte Wände allerdings neutralisieren). In der **Schweiz** und in **Österreich** ist es noch klarer: **Normale Abnutzung** (z. B. leichte Schatten hinter Bildern, abgelaufener Parkett) ist komplett durch die Miete abgegolten! Nur echte **Schäden** (Brandloch, zerkratzte Tür) muss der Mieter ersetzen — in CH berechnet nach der offiziellen **paritätischen Lebensdauertabelle** (Zeitwert statt Neuwert!).',
              takeaway: 'Normale Abnutzung zahlt die Miete · Starre Renovierungsfristen (DE) sind unwirksam · CH: Zeitwert nach Lebensdauertabelle!',
              check: {
                type: 'choice',
                q: 'Du hast eine Wohnung in Deutschland **unrenoviert** (ohne Renovierungs-Geld/Ausgleich) bezogen. Im Mietvertrag steht trotzdem: „Der Mieter trägt alle Schönheitsreparaturen.“ Was gilt beim Auszug?',
                options: [
                  'Die Klausel ist nach BGH-Rechtsprechung regelmäßig unwirksam — du musst die Wohnung nicht komplett neu streichen',
                  'Du musst die Wohnung besser renovieren, als du sie je bekommen hast',
                  'Der Vermieter darf automatisch die gesamte Kaution einbehalten',
                ],
                correct: 0,
                why: 'Mieter dürfen per Formularvertrag nicht verpflichtet werden, Gebrauchsspuren der Vormieter zu beseitigen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Zentrale Eckdaten des Wohnraummietrechts im DACH-Vergleich.',
              diagram: {
                type: 'table',
                title: 'Mietrecht-Grundlagen: DE · CH · AT',
                headers: ['Bereich', 'Deutschland (BGB)', 'Schweiz (OR)', 'Österreich (ABGB/MRG)'],
                rows: [
                  ['Max. Kaution', '3 Nettokaltmieten (3 Raten)', '3 Bruttomieten (Sperrkonto)', 'Üblich 3 BMM (bis 6 BMM)'],
                  ['Nebenkosten', 'BetrKV + 12-Monats-Frist', 'Nur ausdrücklich ausgeschiedene!', '§ 21 MRG (Betriebskostenkatalog)'],
                  ['Normale Abnutzung', 'Durch Miete abgegolten', 'Durch Miete (Lebensdauertabelle)', 'Durch Miete abgegolten (§ 1109)'],
                  ['Starre Mal-Fristen', 'Unwirksam (BGH / § 307)', 'Unzulässig (Zeitwert-Prinzip)', 'Unzulässig (OGH-Klauselkontrolle)'],
                ],
              },
            },
          ],
          example: {
            problem: 'Nebenkosten-Check (DE): Eine Abrechnung über 2024 listet auf: Heizung `840 €`, Wasser/Müll `460 €`, Dachreparatur nach Sturm `500 €`, Hausverwaltung `200 €`. Die Mieterin hat `1.440 €` (12 × 120 €) vorausgezahlt. Wie hoch ist ihr echtes Guthaben?',
            steps: [
              '1. Unzulässige Posten streichen: **Dachreparatur (`500 €`)** = Instandhaltung (nicht umlagefähig!), **Hausverwaltung (`200 €`)** = Verwaltungskosten (nicht umlagefähig!).',
              '2. Zulässige Betriebskosten summieren: `840 € + 460 € = 1.300 €`.',
              '3. Mit Vorauszahlungen vergleichen: `1.440 € (gezahlt) − 1.300 € (zulässig) = 140 € Guthaben` (statt angeblicher `560 €` Nachzahlung!).',
            ],
            answer: 'Die Mieterin hat `140 €` Guthaben statt einer Nachzahlung!',
          },
          labs: [],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              problem: 'Eine Wohnung in Deutschland kostet `950 €` Nettokaltmiete und `220 €` Nebenkosten (= `1.170 €` Warmmiete). Wie hoch ist die **gesetzlich maximal zulässige Mietkaution** (§ 551 BGB) in Euro?',
              answer: { type: 'number', value: '2850', tolerance: 1 },
              hints: ['Rechne `3 · Nettokaltmiete` — die `220 €` Nebenkosten zählen in DE nicht mit!'],
              steps: ['`Max. Kaution = 3 · 950 € = 2.850 €` (zahlbar in 3 Monatsraten zu je `950 €`).'],
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Betriebskosten-Check (DE): Welche Posten dürfen auf die Nebenkostenabrechnung — und welche muss der Vermieter selbst tragen?',
              groups: ['Umlagefähige Betriebskosten', 'Nicht umlagefähig (Vermietersache)'],
              items: [
                { text: 'Müllabfuhr und Straßenreinigung', group: 0 },
                { text: 'Reparatur eines defekten Aufzugsmotors', group: 1 },
                { text: 'Hausverwaltungsgebühren und Kontoführungsgebühren', group: 1 },
                { text: 'Heizkosten und Warmwasserversorgung', group: 0 },
                { text: 'Gebäudeversicherung und Grundsteuer', group: 0 },
                { text: 'Erneuerung der kompletten Haustür nach 30 Jahren', group: 1 },
              ],
              hints: ['Laufend wiederkehrend = Betriebskosten · Einmalige Reparatur / Verwaltung = Vermietersache!'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Rechtsfehler in dieser Nebenkosten-Forderung (DE).',
              steps: [
                'Der Abrechnungszeitraum für Miras Wohnung endete am 31. Dezember 2024.',
                'Mira hat das ganze Jahr 2024 pünktlich ihre monatlichen Betriebskostenvorauszahlungen geleistet.',
                'Erst am 15. März 2026 (nach über 14 Monaten, ohne fremdverschuldete Verzögerung) schickt der Vermieter die Abrechnung für 2024 und fordert 390 € Nachzahlung binnen 7 Tagen.',
              ],
              errorIndex: 2,
              fixes: [
                'Die **12-Monats-Ausschlussfrist (§ 556 Abs. 3 BGB)** lief bereits am 31.12.2025 ab — die verspätete Nachforderung über 390 € ist ausgeschlossen!',
                'Vermieter haben in Deutschland 10 Jahre Zeit für die Nebenkostenabrechnung.',
                'Mira muss zahlen, weil sie 2024 Vorauszahlungen geleistet hat.',
              ],
              correctFix: 0,
              hints: ['Bis wann hätte die Abrechnung für 2024 spätestens eingehen müssen?'],
            },
            {
              type: 'sheet',
              prompt: 'Prüfe diese Betriebskostenabrechnung (DE): Berechne in B5 die Summe der **zulässigen** Betriebskosten (nur Heizung, Wasser, Müll — ohne die 400 € Reparatur!) und in B7 das Guthaben (Vorauszahlung minus zulässige Kosten).',
              rows: [
                ['Posten (Abrechnung 2025)', 'Betrag (€)'],
                ['Heizung & Warmwasser (umlagefähig)', '780'],
                ['Wasser & Abwasser (umlagefähig)', '320'],
                ['Müllabfuhr (umlagefähig)', '180'],
                ['Zulässige Betriebskosten gesamt', ''],
                ['Geleistete Vorauszahlungen (12 × 125 €)', '1500'],
                ['Guthaben der Mieterin', ''],
              ],
              expect: {
                B5: '=B2+B3+B4',
                B7: '=B6-B5',
              },
              hints: ['`B5 = =B2+B3+B4`, `B7 = =B6-B5`.'],
              explain: 'Die zulässigen Betriebskosten betragen `1.280 €`; bei `1.500 €` Vorauszahlung ergibt sich ein Guthaben von `220 €`!',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Mietkaution, Nebenkosten und Auszug im DACH-Raum stimmen?',
              options: [
                'In der Schweiz müssen Nebenkosten ausdrücklich im Mietvertrag aufgeführt sein, sonst gelten sie als im Mietzins inbegriffen (Art. 257a OR)',
                'Starre Renovierungsfristen („alle 3 Jahre streichen“) sind in deutschen Formularmietverträgen unwirksam',
                'Normale Abnutzung der Wohnung ist im gesamten DACH-Raum durch die monatliche Miete abgegolten',
                'In Deutschland darf der Vermieter die Kaution auf seinem privaten Girokonto mit seinem Privatgeld mischen',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Wie muss eine Kaution insolvenzfest angelegt werden?'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 8: Mängel in der Wohnung, Mietminderung & Kündigungsschutz
         ---------------------------------------------------------------------- */
      {
        id: 'slaw-l8',
        title: 'Mängel in der Wohnung, Mietminderung & Kündigungsschutz',
        goal: 'Bei Wohnungsmängeln rechtssicher vorgehen, Mietminderung ohne Kündigungsrisiko berechnen und die DACH-Regeln zum Kündigungsschutz (inkl. CH-Formularpflicht!) sicher anwenden.',
        set: makeSet('slaw-l8-set', now, {
          kind: 'law',
          topic: 'Wohnungsmängel, Mietminderung & Kündigungsschutz',
          intro: 'Die Heizung fällt im Januar aus, Schimmel breitet sich aus oder plötzlich liegt eine Eigenbedarfskündigung im Briefkasten: So wahrst du deine Mieterrechte, ohne in gefährliche Form- oder Zahlungsfallen zu tappen.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Heizungsausfall im Januar & Kündigungs-Check',
            role: 'Mieter-Schutzprofi',
            setting: 'Bei −5 °C bleibt die Heizung kalt — und nach deiner Beschwerde flattert eine unformelle E-Mail-Kündigung ins Haus.',
            goal: 'Gehe beim Wohnungsmangel taktisch klug vor, prüfe die CH-OR-Prüfbaum-Logik im Subsumtions-Labor und entlarve unwirksame Kündigungen.',
          },
          glossary: [
            { term: 'Mängelanzeige', def: 'Unverzügliche (am besten schriftliche) Mitteilung eines Wohnungsmangels an den Vermieter — Pflichtvoraussetzung für viele Rechte.' },
            { term: 'Mietminderung / Mietzinsherabsetzung', def: 'Proportionale Reduzierung der Miete wegen erheblicher Einschränkung der Wohnungsnutzung (DE § 536 BGB · CH Art. 259d OR · AT § 1096 ABGB).' },
            { term: 'Amtliches Kündigungsformular (CH)', def: 'Kantonales Pflichtformular für Vermieterkündigungen in der Schweiz (Art. 266l OR) — ohne Formular ist die Kündigung nichtig!' },
          ],
          hook: {
            title: 'Die größte Gefahr bei der Mietminderung',
            text: 'Dein Badezimmer-Fenster klemmt leicht — du ziehst einfach auf eigene Faust **60 % der Monatsmiete** ab, ohne vorher dem Vermieter Bescheid zu sagen. Was riskierst du damit?',
            check: {
              type: 'choice',
              q: 'Was ist die gefährlichste Folge einer eigenmächtig viel zu hoch angesetzten Mietminderung?',
              options: [
                'Du gerätst in Zahlungsverzug — ab 2 Monatsmieten Rückstand droht sogar eine fristlose Kündigung!',
                'Gar nichts — Mieter dürfen die Minderungsquote frei schätzen',
                'Der Vermieter muss die Wohnung sofort kostenlos renovieren',
              ],
              correct: 0,
              why: 'Wer sich bei der Quote verschätzt, bleibt im Rückstand! Sicherer Weg: Mangel schriftlich melden und Miete bis zur Klärung „unter Vorbehalt“ zahlen (oder in CH amtlich hinterlegen).',
            },
          },
          bites: [
            {
              title: 'Wohnungsmangel? Immer zuerst schriftlich melden & dokumentieren!',
              text: 'Ein **Mietmangel** liegt vor, wenn die Wohnung erheblich vom vertragsgemäßen Zustand abweicht — z. B. **Heizungsausfall im Winter**, **Warmwasser-Ausfall**, **baubedingter Schimmel** oder **massive Baulärm-Belastung**. Deine wichtigste Pflicht in ganz DACH: **Sofortige Mängelanzeige** (DE: \`§ 536c BGB\`, CH: \`Art. 257g OR\`, AT: \`§ 1097 ABGB\`) — immer schriftlich (E-Mail / Einschreiben) mit Fotos, Datum und **angemessener Beseitigungsfrist** (bei Heizungsausfall im Winter reichen 2–3 Tage!). Wer einen Schaden verschweigt (z. B. tropfendes Rohr), verliert nicht nur Rechte, sondern haftet ggf. selbst für Folgeschäden!',
              figure: 0,
              takeaway: 'Kein Recht ohne Anzeige: Mangel dokumentieren → sofort schriftlich melden → klare Frist setzen!',
              check: {
                type: 'tf',
                statement: 'Wer einen erheblichen Rohrschaden in der Mietwohnung wochenlang nicht meldet, verliert in DE und CH nicht nur Minderungsrechte, sondern kann selbst schadenersatzpflichtig werden.',
                answer: true,
                why: 'Die Anzeigepflicht (§ 536c BGB / Art. 257g OR) schützt die Bausubstanz — Schweigen verletzt deine mietvertragliche Obhutspflicht.',
              },
            },
            {
              title: 'Mietminderung (DE/AT) vs. Hinterlegung & Herabsetzung (CH OR)',
              text: 'Ist der Mangel angezeigt und erheblich, schuldest du weniger Miete: In **DE (\`§ 536 BGB\`)** und **AT (\`§ 1096 ABGB\`)** tritt die **Mietminderung** (auf Basis der Bruttowarmmiete!) kraft Gesetzes ein — wegen des Kündigungsrisikos bei Fehleinschätzung empfiehlt sich im Zweifel die Zahlung **„unter Vorbehalt“** (spätere Rückforderung nach Prüfung). In der **Schweiz** bietet das \`OR\` zwei starke Hebel: Du verlangst schriftlich eine **Mietzinsherabsetzung (\`Art. 259d OR\`)** — und wenn der Vermieter trotz schriftlicher Frist untätig bleibt, darfst du künftige Mieten bei der kantonalen Stelle **amtlich hinterlegen (\`Art. 259g OR\`)**, statt einfach gar nicht zu zahlen! Wichtig für jede OR-Anspruchsprüfung (wie auch bei Haftung nach \`Art. 41 OR\`): Alle Tatbestandsmerkmale sauber Schritt für Schritt prüfen.',
              labIndex: 0,
              takeaway: 'DE/AT: Quote fachkundig prüfen oder unter Vorbehalt zahlen · CH: Herabsetzung (Art. 259d OR) & amtliche Hinterlegung (Art. 259g OR)!',
              check: {
                type: 'choice',
                q: 'In der Schweiz ignoriert der Vermieter trotz schriftlicher Nachfrist einen schweren Wohnungsmangel. Wie setzt der Mieter nach Art. 259g OR wirksam Druck auf, ohne in Zahlungsverzug zu geraten?',
                options: [
                  'Er droht die Hinterlegung schriftlich an und zahlt den Mietzins fristgerecht bei der kantonalen Hinterlegungsstelle ein',
                  'Er behält das Geld einfach stillschweigend auf seinem eigenen Girokonto',
                  'Er tauscht die Haustürschlösser aus',
                ],
                correct: 0,
                why: 'Die amtliche Hinterlegung nach Art. 259g OR gilt als rechtzeitige Zahlung (kein Verzug!) — der Vermieter kommt erst an das Geld, wenn der Mangel behoben ist.',
              },
            },
            {
              title: 'Kündigung & Kündigungsschutz im DACH-Dreieck',
              text: 'Wohnen ist existentiell — deshalb gelten strenge Schutzregeln: **Deutschland:** Kündigungen brauchen zwingend **Papier-Schriftform** (\`§ 568 BGB\`, keine E-Mail!). Mieter kündigen mit **3 Monaten** Frist; Vermieter brauchen ein **berechtigtes Interesse** (z. B. konkreter **Eigenbedarf**, \`§ 573 BGB\`), und ihre Frist verlängert sich nach 5/8 Jahren auf **6 bzw. 9 Monate**! **Schweiz:** Zwar gibt es keinen starren Grundzwang wie in DE, aber eine **Vermieterkündigung ist zwingend nichtig**, wenn sie nicht auf dem **amtlich genehmigten Formular** erfolgt (\`Art. 266l OR\`)! Gegen missbräuchliche Kündigungen (z. B. Rachekündigung nach Mängelrüge!) kannst du binnen **30 Tagen** die Schlichtungsbehörde anrufen (\`Art. 271a, 273 OR\`). **Österreich:** Im Vollanwendungsbereich des **MRG** (v. a. Altbau/geförderter Wohnbau) darf der Vermieter nur **gerichtlich** aus wichtigen gesetzlichen Gründen kündigen (\`§ 30 MRG\`)!',
              contrast: {
                myth: '„Eine Wohnungskündigung per WhatsApp oder E-Mail gilt doch heute genauso wie auf Papier!“',
                reality: 'In **DE (§ 568 BGB)** ist eine Wohnungskündigung per E-Mail oder WhatsApp **unwirksam** (Papier + Originalunterschrift Pflicht!) — und in der **CH (Art. 266l OR)** ist eine Vermieterkündigung ohne **amtliches Formular** sogar komplett **nichtig**!',
                why: 'Formvorschriften schützen vor übereilten Kündigungen und stellen Belehrungen über Mieterrechte sicher.',
              },
              takeaway: 'DE: Papier + Grund (Eigenbedarf) · CH: Amtliches Formular (sonst nichtig!) + 30-Tage-Schlichtung · AT: Starker MRG-Kündigungsschutz!',
              check: {
                type: 'choice',
                q: 'Ein Schweizer Vermieter kündigt seiner Mieterin den Wohnungsmietvertrag per formlosem Einschreiben ohne kantonales Formular. Wie ist die Rechtslage nach Art. 266l OR?',
                options: [
                  'Die Kündigung ist zwingend nichtig (unwirksam) — das amtliche Formular ist Pflicht!',
                  'Die Kündigung gilt, weil es ein Einschreiben war',
                  'Die Mieterin muss innerhalb von 3 Tagen ausziehen',
                ],
                correct: 0,
                why: 'Art. 266l Abs. 2 OR verlangt zwingend das vom Kanton genehmigte Formular — sonst entfaltet die Kündigung keinerlei Wirkung!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die rechtssichere 4-Schritte-Kette bei erheblichen Wohnungsmängeln.',
              diagram: {
                type: 'flow',
                title: 'Richtig handeln bei Wohnungsmängeln',
                steps: [
                  '1. Mangel mit Fotos & Protokoll dokumentieren',
                  '2. Schriftliche Mängelanzeige + angemessene Frist',
                  '3. Zahlung unter Vorbehalt (DE/AT) / Hinterlegung (CH)',
                  '4. Minderung, Behebung oder Schlichtungsstelle',
                ],
                highlight: '2. Schriftliche Mängelanzeige + angemessene Frist',
              },
            },
          ],
          example: {
            problem: 'Bei einer deutschen Wohnung mit `1.100 €` Bruttowarmmiete fällt im Dezember wegen eines Defekts der Heizungsanlage die Wärmeversorgung teilweise aus (nur noch 16 °C). Eine Fachberatung bestätigt eine angemessene Mietminderungsquote von `20 %` für einen vollen Monat. Wie viel Miete spart der Mieter und wie viel zahlt er?',
            steps: [
              '1. Grundlage in DE ist die **Bruttowarmmiete** (`1.100 €`).',
              '2. Minderungsbetrag berechnen: `1.100 € · 0,20 = 220 €`.',
              '3. Reduzierte Monatsmiete: `1.100 € − 220 € = 880 €` (Tipp: erst nach schriftlicher Mängelanzeige!).',
            ],
            answer: 'Ersparnis `220 €`, geminderte Miete `880 €`.',
          },
          labs: [
            {
              type: 'subsumption',
              area: 'CH',
              norm: 'Art. 41 Abs. 1 OR',
              ask: 'Trainiere im Subsumtions-Labor die präzise Schweizer OR-Prüfbaum-Logik am Musterfall (Art. 41 Abs. 1 OR) — genau nach derselben sauberen Merkmal-für-Merkmal-Methode prüfst du auch Ansprüche im Schweizer Mietrecht (Art. 259d/259e OR)!',
            },
          ],
          tasks: [
            {
              type: 'scenario',
              afterBite: 0,
              prompt: 'Notfall im Januar (DE): Bei −5 °C Außentemperatur fällt die Heizung in deiner Wohnung komplett aus. Handle rechtssicher!',
              start: 'w1',
              meters: [
                { id: 'schutz', label: 'Rechtssicherheit', init: 50, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 'w1',
                  text: 'Die Wohnung kühlt auf 13 °C ab. Was ist dein allererster Schritt?',
                  choices: [
                    {
                      text: 'Raumtemperatur mit Datum/Uhrzeit dokumentieren, Vermieter sofort telefonisch + schriftlich (E-Mail) informieren und kurze Frist (24–48 Std.) zur Behebung setzen.',
                      next: 'w2',
                      score: 2,
                      feedback: 'Vorbildlich! Sofortige Mängelanzeige, Dokumentation und angemessen kurze Notfall-Frist sichern alle Rechte.',
                      effects: { schutz: 25 },
                    },
                    {
                      text: 'Nichts sagen und am 1. Februar einfach gar keine Miete mehr überweisen.',
                      next: 'w2',
                      score: 0,
                      feedback: 'Gefährlich! Ohne Mängelanzeige (§ 536c BGB) verlierst du Minderungsrechte und riskierst Zahlungsverzug.',
                      effects: { schutz: -20 },
                    },
                  ],
                },
                {
                  id: 'w2',
                  text: 'Der Vermieter repariert nach 10 Tagen. Du willst für die 10 kalten Tage eine Mietminderung geltend machen, bist dir aber über die exakte Prozentzahl unsicher. Wie gehst du klug vor?',
                  choices: [
                    {
                      text: 'Die Miete zunächst mit ausdrücklichem Hinweis „Zahlung unter Vorbehalt wegen Heizungsausfalls“ überweisen und die faire Quote mit Mieterverein/Beratung exakt festlegen.',
                      score: 2,
                      feedback: 'Sicherste Taktik im Alltag! So vermeidest du jedes Kündigungsrisiko wegen Fehlschätzung und behältst deinen Rückforderungsanspruch.',
                      effects: { schutz: 25 },
                    },
                    {
                      text: 'Zur Strafe pauschal die nächsten drei Monatsmieten komplett einbehalten.',
                      score: 0,
                      feedback: 'Fataler Fehler: Zwei Monatsmieten unberechtigter Rückstand erlauben dem Vermieter die fristlose Kündigung!',
                      effects: { schutz: -25 },
                    },
                  ],
                },
              ],
              hints: ['Dokumentieren + sofort melden + kein Zahlungsverzug durch überzogene Kürzung!'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde den Formfehler in dieser Wohnungs-Kündigung in der Schweiz.',
              steps: [
                'Mieterin Nina wohnt seit 3 Jahren in einer Mietwohnung in Zürich.',
                'Ihr Vermieter möchte die Wohnung kündigen und schickt ihr fristgerecht eine höfliche, unterschriebene E-Mail (als PDF-Anhang) mit Begründung.',
                'Der Vermieter meint: „Weil das PDF unterschrieben und 3 Monate vor dem Termin angekommen ist, ist die Kündigung nach Schweizer OR voll wirksam.“',
              ],
              errorIndex: 2,
              fixes: [
                'Falsch! Nach **Art. 266l OR** muss eine Vermieterkündigung in der Schweiz zwingend auf dem **amtlich genehmigten kantonalen Formular** erfolgen — ohne dieses Formular ist sie **nichtig**!',
                'In der Schweiz dürfen Vermieter überhaupt nie kündigen.',
                'Per E-Mail-PDF reicht eine Kündigung nur, wenn man zwei Zeugen nennt.',
              ],
              correctFix: 0,
              hints: ['Welches zwingende Form-Dokument schreibt Art. 266l OR für Vermieterkündigungen vor?'],
            },
            {
              type: 'calc',
              problem: 'Deine Bruttowarmmiete beträgt `1.200 €`. Wegen massiven Baulärms im Haus wird einvernehmlich eine **Mietminderung von 15 %** für einen vollen Monat vereinbart. Wie viel Euro zahlst du in diesem Monat noch?',
              answer: { type: 'number', value: '1020', tolerance: 1 },
              hints: ['Ziehe `15 %` (= `180 €`) von `1.200 €` ab: `1.200 · 0,85`.'],
              steps: ['Minderung: `1.200 € · 0,15 = 180 €`', 'Verbleibende Miete: `1.200 € − 180 € = 1.020 €`'],
            },
            {
              type: 'order',
              prompt: 'Bringe die Schritte bei einem plötzlich auftretenden Schimmelschaden (bauliche Ursache) in die richtige Reihenfolge.',
              items: [
                'Schimmelbefall mit Fotos, Datum und Messwerten (Lüftungs-/Heizprotokoll) sichern',
                'Mangel sofort schriftlich dem Vermieter anzeigen und angemessene Beseitigungsfrist setzen',
                'Miete bis zur Klärung unter Vorbehalt zahlen (DE/AT) bzw. amtliche Hinterlegung androhen (CH)',
                'Mietminderung / Behebung durchsetzen oder Schlichtungsstelle / Fachberatung einschalten',
              ],
              hints: ['Erst Beweise sichern, dann schriftlich anzeigen + Frist, dann Zahlungsstrategie, dann Durchsetzung!'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Kündigungs- oder Mängelregel dem richtigen DACH-Land zu.',
              groups: ['Deutschland (BGB)', 'Schweiz (OR)', 'Österreich (MRG/ABGB)'],
              items: [
                { text: 'Vermieterkündigung zwingend auf amtlich genehmigtem Formular (Art. 266l OR)', group: 1 },
                { text: 'Gerichtliche Kündigung nur aus wichtigen Gründen im Vollanwendungsbereich (§ 30 MRG)', group: 2 },
                { text: 'Vermieter braucht berechtigtes Interesse (z. B. Eigenbedarf, § 573 BGB) + Papierform', group: 0 },
                { text: 'Amtliche Hinterlegung des Mietzinses nach Fristsetzung (Art. 259g OR)', group: 1 },
                { text: 'Vermieter-Kündigungsfrist steigt nach 5 bzw. 8 Jahren auf 6 bzw. 9 Monate', group: 0 },
              ],
              hints: ['Amtliches Formular & Hinterlegung = CH · § 30 MRG = AT · Eigenbedarf & 3/6/9 Mon. = DE.'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 9: Arbeitsrecht: Arbeitsvertrag, Probezeit, Überstunden, Urlaub & Kündigung
         ---------------------------------------------------------------------- */
      {
        id: 'slaw-l9',
        title: 'Arbeitsrecht: Arbeitsvertrag, Probezeit, Überstunden, Urlaub & Kündigung',
        goal: 'Arbeitsverträge auf unfaire Überstunden- und Wettbewerbsklauseln prüfen, DACH-Unterschiede bei Probezeit, Urlaub und Sperrfristen kennen und bei Kündigung keine Frist verpassen.',
        set: makeSet('slaw-l9-set', now, {
          kind: 'law',
          topic: 'Arbeitsrecht im DACH-Raum (Vertrag, Urlaub & Kündigung)',
          intro: '40 Stunden pro Woche, 12 Monate im Jahr: Dein Arbeitsvertrag bestimmt deinen Alltag wie kaum ein anderes Dokument. Diese Regeln zu Probezeit, Überstunden, Urlaub und Kündigung schützen dich ab Tag 1.',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Arbeitsvertrag-Check & Kündigungs-Notfall',
            role: 'Berufseinsteiger/in mit Durchblick',
            setting: 'Vor dir liegt ein neuer Arbeitsvertrag mit pauschaler Überstundenklausel — und eine Kollegin erhält überraschend eine Kündigung per E-Mail.',
            goal: 'Entlarve heikle Vertragsklauseln im Fall-Studio, verhandle souverän und wende die DACH-Kündigungsregeln exakt an.',
          },
          glossary: [
            { term: 'Probezeit', def: 'Anfangsphase mit verkürzter Kündigungsfrist (Max.: AT 1 Mon., CH 3 Mon., DE 6 Mon.).' },
            { term: 'Kündigungsschutzklage (DE)', def: 'Klage beim Arbeitsgericht gegen eine Arbeitgeberkündigung — zwingend binnen **3 Wochen** ab Zugang (§ 4 KSchG)!' },
            { term: 'Sperrfrist (CH, Art. 336c OR)', def: 'Gesetzlicher Zeitraum (z. B. Krankheit, Unfall, Schwangerschaft), in dem eine Arbeitgeberkündigung nichtig ist.' },
          ],
          hook: {
            title: '„Alle Überstunden sind abgegolten!“',
            text: 'In deinem deutschen Arbeitsvertrag (3.700 € Brutto) steht: *„Sämtliche anfallenden Überstunden sind vollständig mit dem Monatsgehalt abgegolten.“* Ist so eine grenzenlose Klausel wirksam?',
            check: {
              type: 'choice',
              q: 'Gilt eine pauschale „Alle Überstunden sind abgegolten“-Klausel in Deutschland für Normalverdiener?',
              options: [
                'Nein — sie ist mangels Transparenz unwirksam (§ 307 BGB); nur eine klar begrenzte Stundenzahl (oder Spitzenverdiener-Ausnahmen) ist zulässig',
                'Ja — unterschrieben gilt ohne jedes Limit',
                'Überstunden sind in Deutschland generell verboten',
              ],
              correct: 0,
              why: 'Nach Rechtsprechung des Bundesarbeitsgerichts (BAG) muss der Arbeitnehmer bei Vertragsschluss klar erkennen können, wie viele Stunden maximal abgegolten sind!',
            },
          },
          bites: [
            {
              title: 'Probezeit & Mindesturlaub: Starke Unterschiede zwischen DE, CH & AT',
              text: 'Drei Länder, drei deutlich verschiedene Spielregeln: Bei der **Probezeit** gilt als Obergrenze in **Österreich** nur **1 Monat** (jederzeit fristlos lösbar, \`§ 19 AngG\`), in der **Schweiz** standardmäßig 1 Monat und vertraglich höchstens **3 Monate** (7 Tage Frist, \`Art. 335b OR\`), in **Deutschland** bis zu **6 Monate** (2 Wochen Frist, \`§ 622 Abs. 3 BGB\`). Beim gesetzlichen **Mindesturlaub** (5-Tage-Woche) liegt **Österreich** mit **25 Arbeitstagen (5 Wochen!)** vorn; **Deutschland** garantiert **20 Tage** (4 Wochen, BUrlG — tariflich oft 28–30), die **Schweiz** **20 Tage** (bis 20 Jahre: **25 Tage**, \`Art. 329a OR\`).',
              figure: 0,
              takeaway: 'Probezeit-Max: AT 1 Mon. · CH 3 Mon. · DE 6 Mon. | Mindesturlaub: AT 5 Wo. · DE/CH 4 Wo. (CH u20: 5 Wo.).',
              check: {
                type: 'choice',
                q: 'In welchem DACH-Land beträgt der gesetzliche Mindesturlaub bei einer 5-Tage-Woche für alle Erwachsenen 25 Arbeitstage (5 Wochen)?',
                options: ['Österreich (AT)', 'Deutschland (DE)', 'Schweiz (CH)'],
                correct: 0,
                why: 'Österreichs Urlaubsgesetz (UrlG) gewährt 5 Wochen (25 Arbeitstage bei 5-Tage-Woche) — nach 25 Dienstjahren sogar 6 Wochen!',
              },
            },
            {
              title: 'Überstunden, All-in-Verträge, Zeugnis & Wettbewerbsverbot',
              text: 'Prüfe im Vertrag immer drei versteckte Stellen: (1) **Überstunden:** In DE sind pauschale *„Alle Überstunden abgegolten“*-Klauseln bei Normalgehalt unwirksam (\`§ 307 BGB\`); in **AT** brauchen **All-in-Verträge** zwingend ein klar ausgewiesenes Grundgehalt plus Deckungsprüfung; in der **CH** wird zwischen vertraglichen **Überstunden** (\`Art. 321c OR\`) und gesetzlicher **Überzeit** (Überschreitung der Höchstarbeitszeit — zwingend +25 % Zuschlag oder Freizeit!) getrennt. (2) **Arbeitszeugnis:** Überall in DACH hast du Anspruch auf ein **wahres und wohlwollendes** Zeugnis! (3) **Nachvertragliches Wettbewerbsverbot:** In DE nur wirksam gegen **Karenzentschädigung** (mind. 50 % des letzten Gehalts, \`§ 74 HGB\`); in CH nur bei Einblick in Kundenkreis/Geheimnisse und angemessener Begrenzung (\`Art. 340 OR\`).',
              labIndex: 0,
              takeaway: 'Unbegrenzte Überstunden-Pauschalen & unbezahlte Wettbewerbsverbote (DE) nie ungeprüft schlucken!',
              check: {
                type: 'tf',
                statement: 'In Deutschland ist ein nachvertragliches Wettbewerbsverbot für Arbeitnehmer auch ohne jede finanzielle Entschädigung (Karenzentschädigung) verbindlich.',
                answer: false,
                why: 'Nach § 74 Abs. 2 HGB ist ein Wettbewerbsverbot ohne mindestens 50 % Karenzentschädigung unverbindlich!',
              },
            },
            {
              title: 'Kündigung, Papierform, 3-Wochen-Frist & Schweizer Sperrfristen',
              text: 'Bei einer Kündigung zählt jede Stunde: In **Deutschland** ist jede Kündigung (und jeder Aufhebungsvertrag!) nur auf **Papier mit eigenhändiger Unterschrift** wirksam (\`§ 623 BGB\` — E-Mail/WhatsApp = nichtig!). Im Betrieb mit >10 Vollzeit-Mitarbeitern und nach 6 Monaten greift das **KSchG** (Kündigung braucht sozialen Grund) — **Achtung:** Gegen eine unwirksame Kündigung hast du **nur 3 Wochen** ab Zugang Zeit für die **Kündigungsschutzklage (\`§ 4 KSchG\`)**, sonst wird selbst eine rechtswidrige Kündigung wirksam! In der **Schweiz** herrscht Kündigungsfreiheit, aber **strenge Sperrfristen (\`Art. 336c OR\`)**: Eine Arbeitgeberkündigung während Krankheit, Unfall, Militärdienst oder Schwangerschaft ist **nichtig**! Und Vorsicht beim **Aufhebungsvertrag** (DE): Er löst häufig eine **12-wöchige Sperrzeit** beim Arbeitslosengeld aus.',
              contrast: {
                myth: '„Solange ich krankgeschrieben bin, darf mich mein Arbeitgeber in Deutschland nicht kündigen.“',
                reality: 'In **Deutschland** hindert eine Krankschreibung den Zugang einer Kündigung **nicht** automatisch — anders als in der **Schweiz**, wo \`Art. 336c OR\` echte zeitliche Sperrfristen bei Krankheit garantiert!',
                why: 'Genau deshalb ist es im DACH-Raum so wichtig, die Regeln des eigenen Landes genau zu kennen.',
              },
              takeaway: 'DE: Papier (§ 623 BGB) & 3 Wochen Frist (§ 4 KSchG) · CH: Sperrfrist bei Krankheit (Art. 336c OR) · Aufhebungsvertrag nie überstürzt unterschreiben!',
              check: {
                type: 'choice',
                q: 'Dein Chef in Deutschland kündigt dir per WhatsApp-Nachricht. Ist diese Kündigung wirksam?',
                options: [
                  'Nein — nach § 623 BGB ist zwingend Papierform mit eigenhändiger Unterschrift erforderlich',
                  'Ja — wenn zwei blaue Häkchen erscheinen',
                  'Ja — sobald du die Nachricht gelesen hast',
                ],
                correct: 0,
                why: '§ 623 BGB schließt die elektronische Form (E-Mail, SMS, WhatsApp) für Arbeitsvertrags-Kündigungen ausdrücklich aus!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die wichtigsten Arbeitsrechts-Regeln für Deutschland, die Schweiz und Österreich auf einen Blick.',
              diagram: {
                type: 'table',
                title: 'Arbeitsrecht im DACH-Überblick',
                headers: ['Regel', 'Deutschland (DE)', 'Schweiz (CH)', 'Österreich (AT)'],
                rows: [
                  ['Max. Probezeit', '6 Monate (2 Wo. Frist)', '3 Monate (7 Tage Frist)', '1 Monat (täglich lösbar)'],
                  ['Mindesturlaub (5 T.)', '20 Tage (4 Wochen)', '20 Tage (u20: 25 Tage)', '25 Tage (5 Wochen!)'],
                  ['Form Kündigung', 'Papier + Unterschrift (§ 623)', 'Formfrei (oft schriftl.)', 'Formfrei (oft schriftl.)'],
                  ['Schutz-Besonderheit', 'KSchG (>10 MA) & 3-Wo-Frist', 'Sperrfristen (Art. 336c OR)', 'Motiv-/Sozialwidrigkeit'],
                ],
              },
            },
          ],
          example: {
            problem: 'Mira arbeitet mit `24 Tagen` vereinbartem Jahresurlaub und verlässt ihren Betrieb nach genau `5 vollen Monaten` (Austritt Ende Mai). Wie viele Urlaubstage stehen ihr anteilig zu (Zwölftel-Prinzip)?',
            steps: [
              '1. Urlaubsanspruch pro vollem Monat: `24 Tage / 12 Monate = 2 Tage pro Monat`.',
              '2. Für `5 volle Monate`: `5 · 2 Tage = 10 Urlaubstage`.',
              '3. Nicht genommene Urlaubstage müssen bei Austritt regelmäßig finanziell abgegolten werden!',
            ],
            answer: 'Mira hat Anspruch auf `10 Urlaubstage` (bzw. deren Auszahlung, falls sie nicht mehr genommen werden können).',
          },
          labs: [
            {
              type: 'case',
              domain: 'contract',
              ask: 'Trainiere im Vertrags- & Klausel-Studio das Aufspüren riskanter Vertragsklauseln — genau denselben geschulten Blick brauchst du vor der Unterschrift unter jedem Arbeitsvertrag!',
            },
          ],
          tasks: [
            {
              type: 'scenario',
              afterBite: 1,
              prompt: 'Job-Praxis (DE): Du prüfst erst deinen Vertragsentwurf und reagierst später auf eine überraschende Kündigung. Entscheide klug!',
              start: 'j1',
              meters: [
                { id: 'recht', label: 'Arbeitsrechts-Schutz', init: 50, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 'j1',
                  text: 'Im neuen Arbeitsvertrag (3.800 € Brutto) steht: „Alle Überstunden sind mit dem Gehalt abgegolten.“ Wie gehst du vor der Unterschrift vor?',
                  choices: [
                    {
                      text: 'Freundlich nachfragen und eine transparente Regelung vereinbaren (Ausgleich in Freizeit/Geld oder klar begrenztes Kontingent).',
                      next: 'j2',
                      score: 2,
                      feedback: 'Klug & professionell! Klare Absprachen vor Start verhindern Frust im Alltag.',
                      effects: { recht: 25 },
                    },
                    {
                      text: 'Stillschweigend hinnehmen und glauben, dass man nun unbezahlt 60 Stunden pro Woche arbeiten muss.',
                      next: 'j2',
                      score: 0,
                      feedback: 'Unnötige Sorge: Pauschalklauseln sind bei Normalgehalt meist unwirksam — aber vorab sauber regeln ist viel besser!',
                      effects: { recht: -15 },
                    },
                  ],
                },
                {
                  id: 'j2',
                  text: 'Ein Jahr später legt dir der Vorgesetzte plötzlich einen Aufhebungsvertrag vor und sagt: „Unterschreib am besten sofort heute Mittag!“ Wie reagierst du?',
                  choices: [
                    {
                      text: 'Mindestens 2–3 Tage Bedenkzeit erbitten, Sperrzeit beim Arbeitslosengeld (12 Wochen!) und Abfindung/Zeugnis in Ruhe prüfen lassen.',
                      score: 2,
                      feedback: 'Goldrichtig! Niemals unter Zeitdruck einen Aufhebungsvertrag unterschreiben.',
                      effects: { recht: 25 },
                    },
                    {
                      text: 'Sofort ungelesen unterschreiben, um keinen Ärger zu machen.',
                      score: 0,
                      feedback: 'Riskant: Du gibst deinen Kündigungsschutz auf und riskierst 12 Wochen Sperrzeit beim Arbeitslosengeld!',
                      effects: { recht: -25 },
                    },
                  ],
                },
              ],
              hints: ['Klare Absprachen vor Start — und bei Aufhebungsverträgen immer Bedenkzeit nehmen!'],
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede arbeitsrechtliche Regel dem passenden DACH-Land zu.',
              groups: ['Deutschland (DE)', 'Schweiz (CH)', 'Österreich (AT)'],
              items: [
                { text: 'Gesetzlicher Mindesturlaub von 5 Wochen (25 Arbeitstage bei 5-Tage-Woche)', group: 2 },
                { text: 'Kündigung während Krankheitssperrfrist ist nichtig (Art. 336c OR)', group: 1 },
                { text: 'Zwingende Papier-Schriftform für Kündigungen (§ 623 BGB)', group: 0 },
                { text: 'Probezeit maximal 1 Monat, währenddessen jederzeit lösbar (§ 19 AngG)', group: 2 },
                { text: '3-Wochen-Frist für Kündigungsschutzklage (§ 4 KSchG)', group: 0 },
              ],
              hints: ['5 Wo. Urlaub & 1 Mon. Probezeit = AT · Art. 336c Sperrfrist = CH · § 623 & 3 Wochen = DE.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den folgenschweren Fehler nach Erhalt einer schriftlichen Kündigung in Deutschland.',
              steps: [
                'Kevin arbeitet seit 4 Jahren in einem deutschen Betrieb mit 45 Mitarbeitern und erhält am 2. Mai eine Kündigung auf Papier mit Originalunterschrift.',
                'Er hält die Kündigung für sozial ungerechtfertigt und will dagegen vorgehen.',
                'Weil er erst einmal abschalten möchte, wartet Kevin 6 Wochen ab, bevor er sich beim Arbeitsgericht meldet und Kündigungsschutzklage erhebt.',
              ],
              errorIndex: 2,
              fixes: [
                'Viel zu spät! Nach **§ 4 KSchG** gilt eine strikte **3-Wochen-Frist** ab Zugang der Kündigung — danach gilt selbst eine fehlerhafte Kündigung als wirksam!',
                'Die Klagefrist im Arbeitsrecht beträgt 6 Monate.',
                'Nach 4 Jahren Betriebszugehörigkeit braucht man keine Frist zu beachten.',
              ],
              correctFix: 0,
              hints: ['Wie viele Wochen bleiben nach § 4 KSchG ab Zugang der Kündigung?'],
            },
            {
              type: 'calc',
              problem: 'Du hast `30 Tage` Jahresurlaub vereinbart und scheidest nach genau `4 vollen Monaten` (Ende April) aus dem Unternehmen aus. Wie viele Urlaubstage stehen dir anteilig (`4/12`) zu?',
              answer: { type: 'number', value: '10', tolerance: 0.1 },
              hints: ['Rechne `30 · (4 / 12)` = `30 / 3`.'],
              steps: ['`Anteiliger Urlaub = 30 · (4 / 12) = 10 Tage`'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die beiden wichtigsten Kündigungs-Schutzregeln für Deutschland.',
              text: 'Jede Kündigung eines Arbeitsvertrags bedarf in Deutschland zwingend der {{1}} auf Papier (§ 623 BGB); gegen eine unwirksame Kündigung muss binnen {{2}} Wochen Kündigungsschutzklage erhoben werden.',
              gaps: [['Schriftform', 'schriftform'], ['3', 'drei']],
              distractors: ['Textform', '12'],
              hints: ['Papier + Unterschrift = Schriftform · § 4 KSchG = 3 Wochen!'],
            },
          ],
        }),
      },
    ],
    test: makeSet('slaw-st3-test', now, {
      kind: 'law',
      topic: 'Stufentest 3: Mietrecht & Arbeitsrecht im DACH-Raum',
      intro: 'Beweise dein Alltags-Können in Wohnen & Arbeiten: Kaution, Nebenkosten, Mietminderung, Kündigungsform, Probezeit und Urlaub.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Eine Wohnung in Deutschland kostet `800 €` Nettokaltmiete plus `180 €` Nebenkosten. Wie hoch ist die maximal zulässige Mietkaution (§ 551 BGB) in Euro?',
          answer: { type: 'number', value: '2400', tolerance: 1 },
          hints: ['In DE zählen nur `3 × Nettokaltmiete` (`3 · 800 €`).'],
          steps: ['`Max. Kaution = 3 · 800 € = 2.400 €`'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Schutzregel dem richtigen Bereich zu: Mietrecht oder Arbeitsrecht?',
          groups: ['Mietrecht (Wohnen)', 'Arbeitsrecht (Job)'],
          items: [
            { text: '12-Monats-Ausschlussfrist für Nebenkosten-Nachforderungen (DE § 556 Abs. 3 BGB)', group: 0 },
            { text: '3-Wochen-Frist für Kündigungsschutzklage (DE § 4 KSchG)', group: 1 },
            { text: 'Amtliches Formular für Vermieterkündigung Pflicht (CH Art. 266l OR)', group: 0 },
            { text: 'Sperrfrist gegen Arbeitgeberkündigung bei Krankheit (CH Art. 336c OR)', group: 1 },
            { text: 'Mindesturlaub von 25 Tagen in Österreich (UrlG)', group: 1 },
          ],
          hints: ['Nebenkosten/Vermieter = Mietrecht · KSchG/Urlaub/Arbeitgeber = Arbeitsrecht.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den juristischen Fehler in dieser Kündigung.',
          steps: [
            'Arbeitnehmerin Lea arbeitet seit 2 Jahren in einem deutschen Unternehmen.',
            'Ihr Arbeitgeber möchte das Arbeitsverhältnis ordentlich zum Quartalsende beenden.',
            'Die Personalabteilung schickt Lea die Kündigung als freundlich formulierte E-Mail ohne Papierbrief und erwartet, dass Lea das Büro räumt.',
          ],
          errorIndex: 2,
          fixes: [
            'Eine E-Mail-Kündigung im Arbeitsrecht ist nach **§ 623 BGB nichtig** — es gilt zwingend Papierform mit eigenhändiger Unterschrift!',
            'Eine E-Mail-Kündigung gilt, wenn sie von der Personalabteilung kommt.',
            'Arbeitsverträge können in Deutschland überhaupt nicht gekündigt werden.',
          ],
          correctFix: 0,
          hints: ['Welche Form schreibt § 623 BGB zwingend vor?'],
        },
        {
          type: 'order',
          prompt: 'Bringe die Schritte bei einem schweren Heizungsausfall in der Mietwohnung im Winter in die sinnvollste Reihenfolge.',
          items: [
            'Mangel (Temperaturen, Datum) dokumentieren',
            'Vermieter sofort schriftlich informieren und kurze Frist zur Behebung setzen',
            'Miete zunächst unter Vorbehalt zahlen (DE/AT) bzw. amtliche Hinterlegung androhen (CH)',
            'Angemessene Mietminderung / Erstattung sachlich abrechnen',
          ],
          hints: ['Dokumentieren → Schriftlich anzeigen → Zahlung absichern → Minderung durchsetzen.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Miet- und Arbeitsrecht im DACH-Raum sind richtig?',
          options: [
            'In Österreich beträgt die Probezeit im Arbeitsvertrag höchstens 1 Monat',
            'Instandhaltungskosten (z. B. Dachreparatur) sind in Deutschland keine umlagefähigen Betriebskosten',
            'Ein Aufhebungsvertrag kann in Deutschland eine 12-wöchige Sperrzeit beim Arbeitslosengeld auslösen',
            'In der Schweiz darf der Vermieter die Mietkaution frei auf sein privates Girokonto legen',
          ],
          correct: [0, 1, 2],
          hints: ['Art. 257e OR verlangt in der Schweiz zwingend ein Bank-Sperrkonto auf Namen des Mieters!'],
        },
      ],
    }),
    project: {
      title: 'Mini-Projekt 3: Vertrags-Check für Wohnung & Job',
      brief: 'Prüfe zwei fiktive Alltags-Vertragsentwürfe (Miete & Arbeit) auf unzulässige oder riskante Klauseln und schreibe einen knappen Prüfbericht.',
      steps: [
        'Mietvertrag-Check: Ein Entwurf (DE) enthält (a) 4 Kaltmieten Kaution auf einmal, (b) eine starre Klausel „Küche alle 3 Jahre streichen“ und (c) Dachreparaturen in den Betriebskosten. Begründe kurz, warum alle 3 Punkte angreifbar sind.',
        'Arbeitsvertrag-Check: Ein Entwurf enthält (a) 9 Monate Probezeit, (b) „Alle Überstunden sind mit dem Grundgehalt von 3.500 € abgegolten“ und (c) ein 12-monatiges Wettbewerbsverbot ohne Entschädigung. Prüfe alle 3 Punkte.',
        'DACH-Notiz: Ergänze 2 Sätze, was sich bei Umzug in die Schweiz (Kaution/Sperrfrist) oder nach Österreich (Urlaub/Probezeit) ändert.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Alle 3 Mietvertrags-Mängel (Kautionsdeckel § 551, starre Fristen § 307, Reparaturen) korrekt erkannt', points: 4 },
        { criterion: 'Alle 3 Arbeitsvertrags-Mängel (Probezeit-Max, Überstunden-Transparenz, Karenzentschädigung) treffend geprüft', points: 4 },
        { criterion: 'DACH-Besonderheiten (CH/AT) korrekt ergänzt', points: 2 },
      ],
      solution: `**Vertrags-Prüfbericht: Wohnen & Arbeiten (Stufe 3)**

**1. Mietvertrag-Check (DE):**
- *4 Kaltmieten Kaution sofort:* Unzulässig! **§ 551 BGB** begrenzt die Kaution zwingend auf **max. 3 Nettokaltmieten**, zahlbar in **3 Monatsraten**.
- *Starre Klausel „alle 3 Jahre streichen“:* Nach ständiger BGH-Rechtsprechung wegen unangemessener Benachteiligung (**§ 307 BGB**) **unwirksam** (muss sich am tatsächlichen Renovierungsbedarf orientieren).
- *Dachreparaturen in Betriebskosten:* Unzulässig — Instandhaltung/Reparaturen sind reine Vermietersache und keine umlagefähigen laufenden Betriebskosten.

**2. Arbeitsvertrag-Check (DE):**
- *9 Monate Probezeit:* Unzulässig — gesetzliche Obergrenze für verkürzte Probezeitkündigung sind **6 Monate (§ 622 Abs. 3 BGB)**.
- *„Alle Überstunden abgegolten“ bei 3.500 € Brutto:* Intransparent und unwirksam (**§ 307 BGB**) — konkrete Stundenbegrenzung oder Freizeitausgleich/Vergütung vereinbaren!
- *Unbezahltes Wettbewerbsverbot:* Nach **§ 74 Abs. 2 HGB** ohne mindestens **50 % Karenzentschädigung** unverbindlich — besser vor Unterschrift komplett streichen lassen.

**3. DACH-Besonderheiten:**
- *Schweiz:* Kaution max. 3 Bruttomieten zwingend auf **Mieter-Sperrkonto** (Art. 257e OR); im Job max. **3 Monate Probezeit** und starke **Sperrfristen bei Krankheit** (Art. 336c OR).
- *Österreich:* Im Job max. **1 Monat Probezeit** (§ 19 AngG) und **5 Wochen (25 Tage) gesetzlicher Mindesturlaub** (UrlG).`,
    },
  };

  /* ==========================================================================
     STUFE 4: HAFTUNG, DIGITALES RECHT & FALLLÖSUNG
     ========================================================================== */
  const s4: Stage = {
    id: 'slaw-st4',
    name: 'Stufe 4: Haftung, Digitales Recht & Falllösung',
    goal: 'Deliktshaftung, Mitverschulden und Privathaftpflicht durchblicken, Datenschutz (DSGVO/CH-DSG), Urheberrecht & Recht am eigenen Bild sicher einhalten und komplette Alltagsfälle souverän im Gutachtenstil lösen.',
    sheet: `# Alltagsrecht & Vertragsrecht (DACH) · Stufe 4 – Spickzettel

- **Deliktshaftung (Unerlaubte Handlung — z. B. Fahrradunfall):**
  - **DE (\`§ 823 Abs. 1 BGB\`):** Verletzung absoluter Rechtsgüter (Leben, Körper, Gesundheit, Eigentum) + Kausalität + Rechtswidrigkeit + Verschulden + Schaden.
  - **CH (\`Art. 41 Abs. 1 OR\`):** Merksatz **S-W-K-V** = **S**chaden, **W**iderrechtlichkeit, **K**ausalzusammenhang, **V**erschulden!
  - **AT (\`§§ 1295 ff. ABGB\`):** Schaden, Kausalität, Rechtswidrigkeit, Verschulden.
  - **Mitverschulden** kürzt den Anspruch anteilig (\`§ 254 BGB\` / \`Art. 44 OR\` / \`§ 1304 ABGB\`). **Gefährdungshaftung** (z. B. Kfz-Halter, Tierhalter) greift sogar **ohne Verschulden**!
- **Privathaftpflicht & Unfall-Regel:** Schützt vor unbegrenzter persönlicher Haftung (deckt Fahrlässigkeit, **nie Vorsatz**!) und wehrt unberechtigte Ansprüche ab. Am Unfallort: Helfen, Daten tauschen, Fotos machen — **kein voreiliges Schuldanerkenntnis unterschreiben**, Versicherung sofort melden!
- **Datenschutz (EU-DSGVO für DE/AT vs. rev. CH-DSG):** Personenbezogene Daten (Name, E-Mail, IP, Foto) brauchen Rechtsgrundlage (Vertrag, aktives **Opt-in**, berechtigtes Interesse) & Transparenz. Zentrale Rechte überall: **Auskunft, Berichtigung, Löschung**.
- **Urheberrecht & Recht am eigenen Bild:** Fotos, Texte, Musik, Code sind **automatisch ab Schöpfung** geschützt (**kein © nötig!**). Zitate brauchen eigene Auseinandersetzung + Quelle; \`CC-BY\` braucht Namensnennung + Lizenz. Fotos erkennbarer Personen nur mit **Einwilligung** (DE \`§§ 22–23 KUG\`, AT \`§ 78 UrhG\`, CH \`Art. 28 ZGB\`; enge Ausnahme: bloßes Beiwerk / öffentliche Versammlung).
- **Meister-Strategie Falllösung:** 1. Fallskizze (Wer will Was von Wem Woraus?) → 2. Rechtsordnung DE/CH/AT → 3. Anspruchsgrundlage & Gegenrechte → 4. O-D-S-E (relevante Fakten subsumieren!) → 5. Konkrete Frist & Handlungsschritt.`,
    lessons: [
      /* ----------------------------------------------------------------------
         LEKTION 10: Unerlaubte Handlung & Haftung im Alltag
         ---------------------------------------------------------------------- */
      {
        id: 'slaw-l10',
        title: 'Unerlaubte Handlung & Haftung im Alltag (Fahrradunfall & Privathaftpflicht)',
        goal: 'Die Voraussetzungen der Deliktshaftung (BGB / OR / ABGB) sicher prüfen, Mitverschulden und Gefährdungshaftung unterscheiden und nach einem Unfall rechtssicher handeln.',
        set: makeSet('slaw-l10-set', now, {
          kind: 'law',
          topic: 'Unerlaubte Handlung, Verschulden & Privathaftpflicht',
          intro: 'Eine Sekunde Unachtsamkeit auf dem Fahrrad, ein Sturz, ein gebrochener Arm und ein kaputter Laptop: Selbst ohne Vertrag kann ein einziger Moment Schadensersatzforderungen in riesiger Höhe auslösen.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Fahrradunfall auf dem Radweg: Wer zahlt was?',
            role: 'Haftungs-Lotse',
            setting: 'Auf dem Weg zur Uni kollidierst du beim Abbiegen mit einem Fußgänger, der gleichzeitig ohne zu schauen aufs Handy blickend den Radweg betritt.',
            goal: 'Prüfe die Haftungsvoraussetzungen, berechne die Mitverschuldens-Quote und vermeide die teuerste Falle direkt am Unfallort.',
          },
          glossary: [
            { term: 'Deliktshaftung (Unerlaubte Handlung)', def: 'Gesetzliche Schadensersatzpflicht außerhalb von Verträgen bei schuldhafter Verletzung fremder Rechtsgüter (§ 823 BGB / Art. 41 OR / § 1295 ABGB).' },
            { term: 'Fahrlässigkeit', def: 'Außerachtlassen der im Verkehr erforderlichen Sorgfalt (im Gegensatz zu bewusstem Vorsatz).' },
            { term: 'Gefährdungshaftung', def: 'Strenge Haftung allein wegen einer erlaubten Gefahrenquelle — ganz ohne eigenes Verschulden (z. B. Auto-Halter, Hundehalter).' },
          ],
          sketch: {
            parties: [
              { id: 'F', name: 'Clara (Radfahrerin)', role: 'Schädigerin' },
              { id: 'G', name: 'Jan (Fußgänger)', role: 'Geschädigter' },
              { id: 'P', name: 'Privathaftpflicht', role: 'Versicherer' },
            ],
            links: [
              { from: 'F', to: 'G', label: '1. Kollision / Körper- & Sachschaden', kind: 'sonstiges' },
              { from: 'G', to: 'F', label: '2. Schadensersatz (§ 823 BGB / Art. 41 OR)', kind: 'anspruch' },
              { from: 'P', to: 'F', label: '3. Deckung & Abwehr unberechtigter Ansprüche', kind: 'vertrag' },
            ],
            question: 'Muss Clara den gesamten Schaden ersetzen — oder mindert Jans Mitverschulden den Anspruch, und was übernimmt die Privathaftpflicht?',
          },
          hook: {
            title: 'Am Unfallort: Sofort unterschreiben?',
            text: 'Du fährst mit dem Fahrrad versehentlich gegen ein parkendes Auto — der Kratzer sieht teuer aus. Der aufgebrachte Fahrer hält dir einen Zettel hin: *„Ich bin zu 100 % schuld und bezahle alle Reparaturkosten!“* Solltest du sofort unterschreiben?',
            check: {
              type: 'choice',
              q: 'Wie verhältst du dich am Unfallort rechtlich richtig?',
              options: [
                'Kein voreiliges Schuldanerkenntnis unterschreiben — Personalien austauschen, Fotos machen und den Vorfall sofort der Privathaftpflicht melden!',
                'Sofort alles unterschreiben, damit das Gespräch schnell vorbei ist',
                'Einfach schnell wegfahren, weil es nur ein Fahrrad war',
              ],
              correct: 0,
              why: 'Ein voreiliges Schuldanerkenntnis kann deinen Versicherungsschutz gefährden und übergeht ein mögliches Mitverschulden — Fotos & Personalien reichen völlig!',
            },
          },
          bites: [
            {
              title: 'Wann du auch ohne Vertrag haftest: Deliktsrecht in DE, CH & AT',
              text: 'Haftung entsteht nicht nur aus Verträgen, sondern auch aus **unerlaubter Handlung (Delikt)**: In **Deutschland (\`§ 823 Abs. 1 BGB\`)** haftet, wer vorsätzlich oder fahrlässig ein absolutes Rechtsgut (Leben, Körper, Gesundheit, Freiheit, **Eigentum**) widerrechtlich verletzt und dadurch kausal einen Schaden verursacht. In der **Schweiz (\`Art. 41 Abs. 1 OR\`)** prüfst du kompakt **S-W-K-V**: **Schaden**, **Widerrechtlichkeit**, **Kausalzusammenhang**, **Verschulden**. In **Österreich (\`§§ 1295 ff. ABGB\`)** gelten dieselben vier Grundpfeiler! Wichtig: Die Haftung für selbst verschuldete Schäden ist im Grundsatz **der Höhe nach unbegrenzt** — bei schweren Personenschäden kann das schnell in die Millionen gehen.',
              figure: 0,
              takeaway: 'Delikts-Grundformel (DE/CH/AT): Schaden + Rechtswidrigkeit + Kausalität + Verschulden = Schadensersatz (unbegrenzt!).',
              check: {
                type: 'choice',
                q: 'Welche vier Kernvoraussetzungen verlangt Art. 41 Abs. 1 OR (und sinngemäß § 823 BGB / § 1295 ABGB) für deliktischen Schadensersatz?',
                options: [
                  'Schaden, Widerrechtlichkeit, Kausalzusammenhang und Verschulden (S-W-K-V)',
                  'Kaufvertrag, Kassenbon, Garantie und Mahnung',
                  'Nur ein Schaden — Verschulden spielt im Deliktsrecht nie eine Rolle',
                ],
                correct: 0,
                why: 'Das S-W-K-V-Schema fasst die klassische Verschuldenshaftung im DACH-Raum perfekt zusammen!',
              },
            },
            {
              title: 'Verschulden, Mitverschulden & Gefährdungshaftung ohne Schuld',
              text: '**Verschulden** hat zwei Stufen: **Vorsatz** (wissentlich und willentlich) und **Fahrlässigkeit** (leicht bis grob unachtsam — z. B. aufs Handy geschaut statt auf den Weg). Trägt auch der Geschädigte selbst zur Entstehung bei (z. B. Fußgänger tritt blind ohne zu schauen auf den Radweg), greift **Mitverschulden** (DE \`§ 254 BGB\`, CH \`Art. 44 OR\`, AT \`§ 1304 ABGB\`): Der Schadensersatz wird anteilig **gequotelt**! Und eine wichtige Ausnahme von der Verschuldenshaftung ist die **Gefährdungshaftung**: Wer eine typische Gefahrenquelle betreibt — z. B. ein **Kraftfahrzeug** (DE StVG, CH SVG, AT EKHG) oder ein **Luxustier/Hund** — haftet oft schon allein wegen der Betriebsgefahr, **selbst ohne eigenes Verschulden**!',
              takeaway: 'Mitverschulden kürzt die Quote · Gefährdungshaftung (Auto, Hund) greift sogar ohne eigenes Verschulden!',
              check: {
                type: 'tf',
                statement: 'Bei der Gefährdungshaftung (z. B. Betriebsgefahr eines Autos als Halter) kann eine Haftung auch dann bestehen, wenn dem Fahrer gar kein persönliches Verschulden vorzuwerfen ist.',
                answer: true,
                why: 'Genau das ist der Kern der Gefährdungshaftung: Wer eine erlaubte Gefahrenquelle (Kfz) im Verkehr hält, trägt das Grundrisiko auch ohne Schuld!',
              },
            },
            {
              title: 'Privathaftpflicht: Dein Schutzschild — und seine Grenzen',
              text: 'Weil ein einziger fahrlässiger Moment (Fahrradunfall, vergessener Wasserhahn, Ski-Kollision) existenzbedrohende Kosten auslösen kann, zählt die **Privathaftpflichtversicherung** (oft unter 70–90 € im Jahr) zu den wichtigsten freiwilligen Policen im gesamten DACH-Raum! Sie erfüllt **zwei Aufgaben**: (1) Sie bezahlt **berechtigte** Schadensersatzforderungen und (2) sie prüft und **wehrt überzogene oder unberechtigte Forderungen ab** („passiver Rechtsschutz“). **Zwei klare Grenzen:** **Vorsätzlich** herbeigeführte Schäden zahlt keine Haftpflicht — und Unfälle mit dem eigenen Auto laufen separat über die gesetzliche **Kfz-Haftpflicht**!',
              contrast: {
                myth: '„Wenn ich aus Versehen einen Schaden anrichte, zahlt die Privathaftpflicht nur, wenn ich vorher vor Gericht verloren habe — und bei Absicht hilft sie auch.“',
                reality: 'Die Privathaftpflicht reguliert fahrlässige Schäden außergerichtlich und wehrt unberechtigte Ansprüche sogar notfalls vor Gericht für dich ab — **Vorsatz** ist aber **immer ausgeschlossen**!',
                why: 'Versicherungen sichern unabsichtliche Missgeschicke ab, keine bewussten Schädigungen.',
              },
              takeaway: 'Privathaftpflicht = zahlt berechtigte Fahrlässigkeitsschäden + wehrt unberechtigte ab (nie bei Vorsatz!).',
              check: {
                type: 'choice',
                q: 'Welche dieser Situationen ist typischerweise **nicht** durch eine normale Privathaftpflichtversicherung gedeckt?',
                options: [
                  'Du wirfst im Streit wütend und absichtlich das Smartphone deines Nachbarn auf den Boden (Vorsatz)',
                  'Du stößt beim Einparken mit dem Fahrrad versehentlich gegen ein fremdes Auto (Fahrlässigkeit)',
                  'Du verschüttest aus Unachtsamkeit Kaffee über den Laptop eines Bekannten (Fahrlässigkeit)',
                ],
                correct: 0,
                why: 'Vorsätzliche Schädigungen sind in jeder Haftpflichtversicherung zwingend ausgeschlossen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 5 Prüfschritte bei einem Alltags-Haftungsfall (Unerlaubte Handlung).',
              diagram: {
                type: 'flow',
                title: 'Prüfschema Deliktshaftung',
                steps: [
                  '1. Rechtsgutsverletzung / Schaden',
                  '2. Kausalität (Handlung → Schaden)',
                  '3. Rechtswidrigkeit (kein Notwehr-/Notstandsgrund)',
                  '4. Verschulden (Vorsatz oder Fahrlässigkeit)',
                  '5. Ersatzumfang (ggf. Kürzung wegen Mitverschulden)',
                ],
                highlight: '4. Verschulden (Vorsatz oder Fahrlässigkeit)',
              },
            },
          ],
          example: {
            problem: 'Radfahrerin Clara übersieht beim Abbiegen Fußgänger Jan (Schaden: `2.400 €`). Weil Jan ohne zu schauen bei Rot auf den Radweg lief, wird sein **Mitverschulden** mit `25 %` bewertet. Wie viel Euro muss Clara (bzw. ihre Privathaftpflicht) erstatten?',
            steps: [
              '1. Grundanspruch (Delikt): Schaden, Rechtswidrigkeit, Kausalität und Fahrlässigkeit liegen vor.',
              '2. Kürzung wegen Mitverschulden (`§ 254 BGB` / `Art. 44 OR` / `§ 1304 ABGB`): Jan trägt `25 %` selbst (`2.400 € · 0,25 = 600 €`).',
              '3. Claras Haftungsanteil (`75 %`): `2.400 € − 600 € = 1.800 €`.',
            ],
            answer: 'Clara (bzw. ihre Privathaftpflicht) muss `1.800 €` erstatten.',
          },
          labs: [],
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe die Schritte nach einem fahrlässigen Fahrradunfall mit Sachschaden in die rechtlich sinnvollste Reihenfolge.',
              items: [
                'Anhalten, Unfallstelle sichern und ggf. Erste Hilfe leisten',
                'Personalien austauschen und Unfallstelle / Schäden sachlich fotografieren (kein vorschnelles Schuldanerkenntnis!)',
                'Schadenfall unverzüglich der eigenen Privathaftpflichtversicherung melden',
                'Versicherung prüft Haftung, Mitverschulden und reguliert berechtigte Ansprüche',
              ],
              hints: ['Erst Hilfe/Sicherung, dann Beweise & Daten ohne Schuldanerkenntnis, dann Versicherung melden, dann Regulierung!'],
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jeden Fall der passenden Haftungsform zu: Vorsatz, Fahrlässigkeit oder Gefährdungshaftung (ohne Verschulden)?',
              groups: ['Vorsatz (bewusst)', 'Fahrlässigkeit (unachtsam)', 'Gefährdungshaftung (ohne Verschulden)'],
              items: [
                { text: 'Jemand zerkratzt aus Ärger absichtlich den Lack eines fremden Autos', group: 0 },
                { text: 'Radfahrer blickt kurz aufs Handy und streift einen parkenden Spiegel', group: 1 },
                { text: 'Plötzlicher, unvorhersehbarer Reifenplatzer am korrekt gewarteten Auto verursacht Leitplankenschaden (Kfz-Halter)', group: 2 },
                { text: 'Ein sonst braver Hund reißt sich erschrocken los und bringt einen Jogger zu Fall (Tierhalter)', group: 2 },
                { text: 'Mieter vergisst beim Kochen die Pfanne — Rauchschaden in der Mietküche', group: 1 },
              ],
              hints: ['Absicht = Vorsatz · Unachtsamkeit = Fahrlässigkeit · Betriebs-/Tiergefahr trotz Sorgfalt = Gefährdungshaftung.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den riskanten Fehler im Verhalten nach diesem kleinen Fahrradunfall.',
              steps: [
                'Lukas streift beim Vorbeifahren mit dem Fahrradlenker ein geparktes Auto — ein leichter Kratzer entsteht.',
                'Lukas hält sofort an, wartet auf den Halter und tauscht korrekt Namen und Kontaktdaten aus.',
                'Auf Drängen des Halters unterschreibt Lukas noch auf dem Parkplatz ein Papier „Ich zahle jeden Werkstattbetrag bedingungslos“ und sagt seiner Privathaftpflicht 4 Monate lang nichts davon.',
              ],
              errorIndex: 2,
              fixes: [
                'Zwei schwere Fehler: Kein vorschnelles **Schuldanerkenntnis** unterschreiben und den Schaden **unverzüglich** der Privathaftpflicht melden, damit der Versicherungsschutz nicht gefährdet wird!',
                'Lukas hätte gar nicht anhalten dürfen.',
                'Man muss Schäden immer bar vor Ort bezahlen.',
              ],
              correctFix: 0,
              hints: ['Was darfst du am Unfallort nicht voreilig unterschreiben — und wen musst du sofort informieren?'],
            },
            {
              type: 'calc',
              problem: 'Nach einem Skiunfall beträgt der Gesamtschaden `3.200 €`. Da der Geschädigte selbst deutlich zu schnell fuhr, trägt er **25 % Mitverschulden**. Wie viel Euro (75 %) muss der Unfallgegner bzw. dessen Haftpflicht zahlen?',
              answer: { type: 'number', value: '2400', tolerance: 1 },
              hints: ['Berechne `75 %` von `3.200 €`: `3.200 · 0,75`.'],
              steps: ['Eigenanteil Geschädigter (`25 %`): `800 €`', 'Zu erstattender Betrag (`75 %`): `3.200 € − 800 € = 2.400 €`'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zur Privathaftpflicht und Deliktshaftung stimmen?',
              options: [
                'Die Privathaftpflicht wehrt auch unberechtigte oder überhöhte Forderungen gegen dich ab',
                'Vorsätzlich verursachte Schäden sind in der Privathaftpflicht ausgeschlossen',
                'Im Deliktsrecht haftet man ohne Versicherung grundsätzlich unbegrenzt mit dem eigenen Vermögen',
                'Wer kein schriftliches Vertragsverhältnis mit dem Unfallgegner hat, haftet niemals für Schäden',
              ],
              correct: [0, 1, 2],
              hints: ['Unerlaubte Handlung (§ 823 BGB / Art. 41 OR) gilt gerade auch **ohne** Vertrag!'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 11: Datenschutz (DSGVO / Schweizer DSG), Urheberrecht & Recht am eigenen Bild
         ---------------------------------------------------------------------- */
      {
        id: 'slaw-l11',
        title: 'Datenschutz (DSGVO / CH-DSG), Urheberrecht & Recht am eigenen Bild',
        goal: 'DSGVO- und CH-DSG-Grundlagen sicher anwenden, Urheberrecht & Creative Commons im Netz einhalten und Fotos von Personen rechtssicher veröffentlichen.',
        set: makeSet('slaw-l11-set', now, {
          kind: 'law',
          topic: 'Datenschutz (DSGVO / CH-DSG), Urheberrecht & Bildrecht',
          intro: 'Ein fremdes Foto auf der Vereins-Website, ein Gruppenbild auf Instagram oder ein vorausgefülltes Newsletter-Häkchen: Im digitalen Alltag entstehen Abmahnungen oft in Sekunden — mit diesen Regeln bleibst du auf der sicheren Seite.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Digital-Compliance-Check für Website & Social Media',
            role: 'Digital-Rechts-Checker/in',
            setting: 'Dein Verein möchte nach einem Sommerfest Fotos, einen Musik-Clip und einen Newsletter online stellen.',
            goal: 'Seziere Datenschutzhinweise, trenne erlaubte von abmahngefährdeten Postings und wende das Recht am eigenen Bild sicher an.',
          },
          glossary: [
            { term: 'Personenbezogene Daten', def: 'Alle Informationen zu einer identifizierbaren Person (Name, E-Mail, IP-Adresse, Standortdaten, erkennbares Foto).' },
            { term: 'Opt-in (Einwilligung)', def: 'Aktive, freiwillige, informierte und jederzeit widerrufbare Zustimmung (keine vorausgefüllten Häkchen!).' },
            { term: 'Recht am eigenen Bild', def: 'Schutz jeder Person davor, dass ihr Bildnis ohne Einwilligung veröffentlicht wird (DE §§ 22–23 KUG · AT § 78 UrhG · CH Art. 28 ZGB).' },
          ],
          hook: {
            title: 'Der teuerste Klick auf Google Bilder',
            text: 'Du gestaltest einen Flyer für eine Veranstaltung und kopierst ein tolles Foto aus der Google-Bildersuche. Auf dem Bild steht **kein ©-Zeichen** und kein Fotografenname. Darfst du es einfach nutzen?',
            check: {
              type: 'choice',
              q: 'Ist ein online gefundenes Foto ohne ©-Symbol automatisch frei verwendbar?',
              options: [
                'Nein — im gesamten DACH-Raum sind Fotos automatisch ab Entstehung urheberrechtlich geschützt, ganz ohne ©-Zeichen!',
                'Ja — ohne ©-Symbol gilt ein Bild im Internet als gemeinfrei',
                'Ja — solange man damit keinen Gewinn macht',
              ],
              correct: 0,
              why: 'Ein Copyright-Vermerk ist im DACH-Urheberrecht (UrhG / URG) nicht nötig — unlizenzierte Nutzung löst schnell teure Abmahnungen aus!',
            },
          },
          bites: [
            {
              title: 'Datenschutz im DACH-Raum: EU-DSGVO (DE/AT) vs. revidiertes CH-DSG',
              text: 'Sobald **personenbezogene Daten** (Name, E-Mail, IP-Adresse, Standort, erkennbare Fotos) verarbeitet werden, gilt in **DE & AT** die **EU-DSGVO** nach dem **Verbotsprinzip mit Erlaubnisvorbehalt**: Ohne **Rechtsgrundlage (\`Art. 6 Abs. 1 DSGVO\`)** — z. B. **Vertragserfüllung** (Lieferadresse), **aktive, freiwillige Einwilligung (Opt-in)** oder **berechtigtes Interesse** — ist die Verarbeitung unzulässig! Das **revidierte Schweizer DSG** folgt keinem generellen Verbotsprinzip für Private, verlangt aber dieselben strengen **Grundsätze** (Transparenz/Informationspflicht, Zweckbindung, Verhältnismäßigkeit, Datensicherheit) und verbietet Persönlichkeitsverletzungen ohne Rechtfertigungsgrund. Überall in DACH hast du starke **Betroffenenrechte**: **Auskunft** (was ist gespeichert?), **Berichtigung** und **Löschung**!',
              figure: 0,
              takeaway: 'Kein vorangekreuztes Häkchen (echtes Opt-in!) · Immer Zweckbindung, Transparenz & Recht auf Auskunft/Löschung!',
              check: {
                type: 'choice',
                q: 'Ein Online-Shop setzt das Häkchen für Werbe-Newsletter im Bestellformular standardmäßig vorab („Opt-out“). Ist das nach DSGVO wirksam?',
                options: [
                  'Nein — eine wirksame Einwilligung braucht eine aktive, freiwillige Handlung (echtes Opt-in)',
                  'Ja — Kundinnen können das Häkchen ja selbst entfernen',
                  'Ja — wenn ein Link zur Datenschutzerklärung darunter steht',
                ],
                correct: 0,
                why: 'Vorausgefüllte Checkboxen sind nach EuGH-Rechtsprechung und DSGVO eindeutig keine gültige Einwilligung!',
              },
            },
            {
              title: 'Urheberrecht & Creative Commons: Fotos, Musik, Texte & Zitate',
              text: 'Texte, Fotos, Videos, Musik und Software sind in **DE & AT (UrhG)** sowie der **CH (URG)** **automatisch ab Schöpfung** geschützt (Regelschutzfrist: **70 Jahre nach dem Tod** des Urhebers; bei einfachen Lichtbildern in DE/AT/CH kürzer). **Drei Praxis-Fallen:** (1) **Namensnennung ersetzt niemals die Lizenz!** (2) Das **Zitatrecht** greift nur, wenn das fremde Werk zur eigenen inhaltlichen Auseinandersetzung dient (Belegfunktion + Quellenangabe) — ein hübsches Deko-Foto im Blog ist kein Zitat! (3) Ein gekaufter Song berechtigt nur zum privaten Hören, **nicht** als Hintergrundmusik in öffentlichen YouTube-/TikTok-Videos! Sichere Alternative: Eigene Werke oder klare **Creative-Commons-Lizenzen** (\`CC0\` = gemeinfrei; \`CC-BY\` = frei nutzbar, aber **Urheber + Lizenz + Link** korrekt nennen!).',
              contrast: {
                myth: '„Wenn ich einfach ‚Quelle: Google / Fotograf XY‘ unter das fremde Bild schreibe, darf ich es posten.“',
                reality: 'Eine Quellenangabe ersetzt **niemals** die fehlende Nutzungserlaubnis! Ohne Lizenz (z. B. gekauft, selbst fotografiert oder CC-BY/CC0) bleibt das Posten eine Urheberrechtsverletzung.',
                why: 'Nur der Rechteinhaber entscheidet, wer sein Werk öffentlich verbreiten darf.',
              },
              takeaway: 'Automatischer Schutz ohne © · Quellenangabe ≠ Erlaubnis · CC-BY immer mit Name + Lizenz + Link!',
              check: {
                type: 'tf',
                statement: 'Wer ein Foto unter der Lizenz „CC-BY 4.0“ auf seiner Website nutzt, muss Urheber, Lizenzbezeichnung und Link/Quelle angeben, sonst verliert er das Nutzungsrecht.',
                answer: true,
                why: '„BY“ steht für Attribution (Namensnennung) — fehlt sie, gilt die Lizenzbedingung als nicht erfüllt.',
              },
            },
            {
              title: 'Recht am eigenen Bild: Wann darfst du Fotos von Menschen posten?',
              text: 'Ein Foto machen und es öffentlich auf Instagram oder einer Website posten sind zwei verschiedene Dinge! Im gesamten DACH-Raum schützt das **Recht am eigenen Bild** (DE: \`§§ 22–23 KUG\`, AT: \`§ 78 UrhG\`, CH: \`Art. 28 ZGB\` + \`DSG\`) jede erkennbare Person: **Veröffentlichung grundsätzlich nur mit Einwilligung!** (Bei Minderjährigen zusätzlich Einwilligung der Eltern!). **Enge Ausnahmen** (ohne Einwilligung zulässig, solange berechtigte Interessen nicht verletzt werden): Personen erscheinen nur als winziges, austauschbares **Beiwerk** neben einer Landschaft/Sehenswürdigkeit, oder es handelt sich um eine erkennbare **öffentliche Versammlung/Umzug** (Gesamtansicht, **keine** herangezoomten Einzelporträts oder peinlichen Situationen!).',
              takeaway: 'Erkennbare Einzelpersonen posten = Einwilligung einholen (bei Kindern: Eltern!) · Nur Beiwerk/Demo-Totale sind enge Ausnahmen.',
              check: {
                type: 'choice',
                q: 'Du fotografierst auf einem Stadtfest eine zufällige Besucherin in Großaufnahme beim Essen und möchtest das Porträt auf dem öffentlichen Instagram-Kanal deines Vereins posten. Brauchst du ihre Einwilligung?',
                options: [
                  'Ja — eine herangezoomte Einzelaufnahme einer erkennbaren Person ist kein bloßes „Beiwerk“ und braucht eine Einwilligung!',
                  'Nein — auf einem öffentlichen Platz darf man jedes Porträt frei veröffentlichen',
                  'Nein — wenn man keinen Namen darunter schreibt, entfällt das Recht am eigenen Bild',
                ],
                correct: 0,
                why: 'Erkennbarkeit genügt (auch ohne Namensnennung) — eine Einzelaufnahme ist niemals bloßes Beiwerk und kann zudem berechtigte Interessen verletzen!',
              },
            },
          ],
          figures: [
            {
              caption: 'EU-DSGVO (Deutschland & Österreich) und das revidierte Schweizer DSG im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Datenschutz: EU-DSGVO vs. CH-DSG',
                columns: [
                  {
                    title: 'EU-DSGVO (DE & AT)',
                    items: [
                      'Verbotsprinzip mit Erlaubnisvorbehalt',
                      'Rechtsgrundlage Pflicht (Art. 6 DSGVO)',
                      'Aktives Opt-in für Werbung/Cookies',
                      'Hohe Bußgelder gegen Unternehmen',
                    ],
                  },
                  {
                    title: 'Revidiertes DSG (CH)',
                    items: [
                      'Erlaubnisprinzip mit strengen Grundsätzen',
                      'Transparenz, Zweckbindung, Verhältnismäßigkeit',
                      'Informationspflicht bei Datenerhebung',
                      'Gleiche Kernrechte: Auskunft & Löschung!',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Sportverein plant einen Instagram-Post: (1) Ein selbst gemachtes Panorama des Stadions mit hunderten Zuschauern aus weiter Ferne, (2) ein aktueller Chart-Hit als Hintergrundmusik ohne Lizenz, (3) ein Formular, in dem ein vorangekreuztes Kästchen Werbe-SMS aktiviert. Was ist ok, was riskant?',
            steps: [
              '(1) Stadion-Panorama aus weiter Ferne: Einzelpersonen sind nicht hervorgehoben bzw. bloßes Beiwerk / öffentliche Veranstaltung → **grundsätzlich zulässig**.',
              '(2) Chart-Hit ohne Lizenz: Urheber- und Leistungsschutzrechte verletzt → **unzulässig** (nur lizenzierte/plattform-freigegebene Musik nutzen!).',
              '(3) Vorangekreuztes Werbe-Häkchen: Kein wirksames Opt-in → **verstößt gegen Datenschutz- und Wettbewerbsrecht**.',
            ],
            answer: 'Nur das weite Panorama (1) ist ok; Musik ohne Lizenz (2) und vorangekreuztes Werbe-Häkchen (3) müssen korrigiert werden.',
          },
          labs: [],
          tasks: [
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 0,
              prompt: 'Seziere diesen Datenschutz- und Foto-Hinweis eines Event-Veranstalters: Markiere die zulässige Rechtsgrundlage, die Datenschutz-Falle und das Betroffenenrecht.',
              sourceTitle: 'Event-Anmeldung: Datenschutzhinweis',
              tags: [
                { id: 'rechtsgrundlage', label: 'Zulässige Rechtsgrundlage' },
                { id: 'falle', label: 'Datenschutz-Falle' },
                { id: 'recht', label: 'Betroffenenrecht' },
              ],
              markup:
                'Wir verarbeiten Ihren Namen und Ihre E-Mail-Adresse [[zur Ausstellung und Zusendung Ihres Event-Tickets (Vertragserfüllung)|rechtsgrundlage|Erforderlich zur Erfüllung des Ticketvertrags (Art. 6 Abs. 1 lit. b DSGVO).]]. Mit dem Kauf Ihres Tickets erklären Sie sich gleichzeitig [[automatisch und unwiderruflich mit der Weitergabe Ihrer Daten an 25 Sponsoren zu Werbezwecken|falle|Kopplung und fehlende Freiwilligkeit/Widerrufbarkeit sind klar unzulässig!]] einverstanden. Sie können jederzeit [[Auskunft über Ihre gespeicherten Daten sowie deren Berichtigung oder Löschung verlangen|recht|Zentrale Betroffenenrechte nach DSGVO & rev. CH-DSG.]].',
              hints: ['Suche nach dem notwendigen Ticket-Zweck, der erzwungenen Sponsoren-Weitergabe und den Kundenrechten am Schluss.'],
              explain: 'Ticket-Abwicklung = zulässig; unwiderrufliche Sponsoren-Kopplung = unzulässig; Auskunft/Löschung = zentrale Rechte!',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Online-Posting-Check: Was ist grundsätzlich zulässig — und wofür brauchst du zwingend eine Erlaubnis oder Lizenz?',
              groups: ['Grundsätzlich zulässig', 'Einwilligung / Lizenz erforderlich'],
              items: [
                { text: 'Eigenes Foto einer Sehenswürdigkeit, auf dem Passanten nur winzig im Hintergrund stehen', group: 0 },
                { text: 'Nahaufnahme einer erkennbaren fremden Person auf dem Vereins-Instagram-Kanal', group: 1 },
                { text: 'Zwei Sätze aus einem Zeitungsartikel mit Quelle als Beleg im eigenen kritischen Blogbeitrag', group: 0 },
                { text: 'Ein hübsches Foto ohne ©-Zeichen aus der Google-Bildersuche als Blog-Header', group: 1 },
                { text: 'Ein als CC0 (gemeinfrei) freigegebenes Bild auf der eigenen Homepage', group: 0 },
                { text: 'Ein selbst gekauftes MP3-Lied als Hintergrundmusik im öffentlichen Werbe-Reel', group: 1 },
              ],
              hints: ['Beiwerk, echtes Beleg-Zitat & CC0 sind ok — Porträts, Google-Fotos & gekaufte Musik im öffentlichen Video brauchen Erlaubnis!'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Rechtsfehler in der Begründung dieses Vereinsvorstands.',
              steps: [
                'Der Verein erstellt eine neue Homepage und sucht dafür ein schönes Stadtfoto im Internet.',
                'Sie finden ein professionelles Foto auf dem Blog eines Hobbyfotografen ohne ©-Symbol.',
                'Der Vorstand entscheidet: „Weil kein ©-Zeichen draufsteht und wir einfach den Namen des Fotografen darunter schreiben, dürfen wir das Bild legal verwenden!“',
              ],
              errorIndex: 2,
              fixes: [
                'Doppelt falsch: Urheberrecht entsteht **automatisch ohne ©-Symbol**, und bloße **Namensnennung ersetzt niemals die fehlende Einwilligung/Lizenz**!',
                'Bei Hobbyfotografen gilt das Urheberrecht grundsätzlich nicht.',
                'Vereine sind vom Urheberrecht komplett ausgenommen.',
              ],
              correctFix: 0,
              hints: ['Braucht Urheberrecht ein © — und reicht Namensnennung ohne Erlaubnis?'],
            },
            {
              type: 'scenario',
              prompt: 'Social-Media-Start für ein lokales Kulturfestival: Triff zwei rechtssichere Entscheidungen!',
              start: 'd1',
              meters: [
                { id: 'safe', label: 'Abmahn-Sicherheit', init: 50, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 'd1',
                  text: 'Du willst ein Foto von drei Kindern beim Bastelstand für die öffentliche Festival-Website nutzen. Wie gehst du vor?',
                  choices: [
                    {
                      text: 'Vorab die ausdrückliche (am besten schriftliche) Einwilligung der Erziehungsberechtigten einholen — oder ein Bild ohne erkennbare Gesichter wählen.',
                      next: 'd2',
                      score: 2,
                      feedback: 'Perfekt! Bei Fotos von Kindern ist die Einwilligung der Eltern zwingend und unverzichtbar.',
                      effects: { safe: 25 },
                    },
                    {
                      text: 'Einfach hochladen — sie waren ja auf einer öffentlichen Veranstaltung.',
                      next: 'd2',
                      score: 0,
                      feedback: 'Hohes Risiko! Nahaufnahmen von Kindern ohne Zustimmung der Eltern verletzen das Recht am eigenen Bild und den Datenschutz.',
                      effects: { safe: -25 },
                    },
                  ],
                },
                {
                  id: 'd2',
                  text: 'Auf der Website soll ein Newsletter-Anmeldeformular stehen. Wie gestaltest du es rechtssicher?',
                  choices: [
                    {
                      text: 'Leeres Ankreuzfeld (echtes Opt-in), Double-Opt-in-Bestätigungsmail, klare Zweckangabe und jederzeitiger Abmeldelink.',
                      score: 2,
                      feedback: 'Vorbildliche Compliance! Genau so ist die Einwilligung nachweisbar und DSGVO-/DSG-konform.',
                      effects: { safe: 25 },
                    },
                    {
                      text: 'Vorangekreuztes Häkchen ohne Abmelde-Möglichkeit, um mehr Abonnenten zu sammeln.',
                      score: 0,
                      feedback: 'Klar rechtswidrig: Vorangekreuzte Häkchen sind keine wirksame Einwilligung und abmahngefährdet.',
                      effects: { safe: -25 },
                    },
                  ],
                },
              ],
              hints: ['Kinderfotos = Eltern-Einwilligung · Newsletter = echtes Opt-in + Widerrufbarkeit!'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Datenschutz (DSGVO / rev. CH-DSG) und Urheberrecht sind korrekt?',
              options: [
                'Auch IP-Adressen und erkennbare Fotos können personenbezogene Daten sein',
                'Betroffene haben im gesamten DACH-Raum Anspruch auf Auskunft und Löschung unrechtmäßig gespeicherter Daten',
                'Urheberrechtlicher Schutz entsteht automatisch mit der Schöpfung des Werks — ohne Registrierung',
                'Das revidierte Schweizer DSG erlaubt Unternehmen die beliebige geheime Weitergabe von Kundendaten ohne Transparenz',
              ],
              correct: [0, 1, 2],
              hints: ['Auch das revidierte CH-DSG verlangt Transparenz, Informationspflicht und Zweckbindung!'],
            },
          ],
        }),
      },

      /* ----------------------------------------------------------------------
         LEKTION 12: Prüfungs- & Alltagsfall komplett lösen: Vom Sachverhalt zur rechtssicheren Antwort
         ---------------------------------------------------------------------- */
      {
        id: 'slaw-l12',
        title: 'Prüfungs- & Alltagsfall komplett lösen: Vom Sachverhalt zur rechtssicheren Antwort',
        goal: 'Jeden komplexen Alltags- oder Prüfungsfall systematisch von der Fallskizze über die Anspruchsprüfung im Gutachtenstil (O-D-S-E) bis zum konkreten Handlungsschritt und Fristencheck lösen.',
        set: makeSet('slaw-l12-set', now, {
          kind: 'law',
          topic: 'Komplette Falllösung im DACH-Alltagsrecht (Finale)',
          intro: 'Jetzt fügst du alle Werkzeuge aus den vier Stufen zusammen: Fallskizze, Rechtsordnung (DE/CH/AT), Subsumtions-Labor, harte Fristen und dein großes Abschluss-Gutachten!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Das Finale: Der komplette DACH-Alltagsfall',
            role: 'Souveräne/r Falllöser/in',
            setting: 'Ein realistischer Streitfall kombiniert Kaufmangel, unzulässige AGB und unerlaubte Datennutzung — und verlangt eine glasklare Prüfung.',
            goal: 'Trainiere im Subsumtions-Labor, prüfe harte Fristen und löse den Abschlussfall im sauberen Gutachtenstil!',
          },
          bossIndex: 4,
          glossary: [
            { term: 'Fallskizze', def: 'Visuelle Übersicht aller Beteiligten, Vertrags- und Anspruchsbeziehungen („Wer will Was von Wem Woraus?“).' },
            { term: 'Einwendung / Ausschlussgrund', def: 'Gegenrecht, das einen eigentlich entstandenen Anspruch blockiert oder zerstört (z. B. Verjährung, Formfehler, Ausschlussgrund).' },
            { term: 'Ausschlussfrist', def: 'Strenge Frist, nach deren Ablauf ein Recht unwiederbringlich erlischt (z. B. 14 Tage Widerruf, 3 Wochen KSchG, 30 Tage CH-Schlichtung).' },
          ],
          sketch: {
            parties: [
              { id: 'K', name: 'Verbraucher/in', role: 'Anspruchsteller' },
              { id: 'U', name: 'Unternehmen / Gegner', role: 'Anspruchsgegner' },
              { id: 'B', name: 'Schlichtung / Gericht', role: 'Durchsetzung' },
            ],
            links: [
              { from: 'K', to: 'U', label: '1. Vertrag / Delikt prüfen', kind: 'vertrag' },
              { from: 'K', to: 'U', label: '2. Anspruch + Frist schriftlich geltend machen', kind: 'anspruch' },
              { from: 'U', to: 'K', label: '3. Gegenrechte / AGB-Einwände prüfen', kind: 'sonstiges' },
              { from: 'K', to: 'B', label: '4. Bei Verweigerung: Beratung / Schlichtung / Klage', kind: 'sonstiges' },
            ],
            question: 'Wie kommst du strukturiert von einem unübersichtlichen Alltagsproblem zur rechtssicheren Entscheidung?',
          },
          hook: {
            title: 'Ablenker im Sachverhalt entlarven',
            text: 'In einem Falltext steht: *„Lukas fährt mit 22 km/h auf dem Trottoir, schaut aufs Handy und rammt Mira, die rote Turnschuhe trägt und gerade in die Bibliothek will; ihr Laptop-Display bricht (480 CHF).“* Welches Detail gehört **nicht** in deine rechtliche Subsumtion?',
            check: {
              type: 'choice',
              q: 'Welche Information aus dem Sachverhalt ist rechtlich irrelevant (ein Ablenker)?',
              options: [
                'Dass Mira rote Turnschuhe trug und auf dem Weg in die Bibliothek war',
                'Dass Lukas durch das Handy abgelenkt war (Verschulden)',
                'Dass die Laptop-Reparatur 480 CHF kostet (Schaden)',
              ],
              correct: 0,
              why: 'Rechtsfälle stecken oft voller Alltagsdetails — gute Juristen filtern gnadenlos nach dem, was zu den Tatbestandsmerkmalen passt!',
            },
          },
          bites: [
            {
              title: 'Die 5-Schritte-Meisterstrategie für jeden Rechtsfall',
              text: 'Egal ob im Alltag oder in einer Klausur — verliere nie den Überblick! Arbeite immer diese **5 Schritte** ab: **1. Sachverhalt ordnen & Fallskizze zeichnen** (Beteiligte, Zeitstrahl, relevante Fakten von Ablenkern trennen). **2. Rechtsordnung klären** (gilt **DE BGB**, **CH OR/ZGB** oder **AT ABGB/KSchG/MRG**?). **3. Anspruchsgrundlage finden** (*Wer will Was von Wem Woraus?*). **4. Tatbestand & Gegenrechte im O-D-S-E-Stil prüfen** (inkl. Formfehler, AGB-Kontrolle, Ausschlussgründe). **5. Praktischen Handlungsschritt & Frist** festlegen!',
              figure: 0,
              takeaway: 'Nie drauflosschreiben: Erst Fallskizze + Land (DE/CH/AT) + Anspruchsgrundlage — dann O-D-S-E!',
              check: {
                type: 'choice',
                q: 'Warum musst du im DACH-Raum bei jedem Alltagsfall als Erstes klären, ob DE-, CH- oder AT-Recht gilt?',
                options: [
                  'Weil Kernregeln wie Online-Widerruf, Kündigungsform, Probezeit und Beweislastumkehr zwischen DE, CH und AT stark abweichen',
                  'Weil es in der Schweiz keine Verträge gibt',
                  'Nur wegen der unterschiedlichen Währungen Euro und Franken',
                ],
                correct: 0,
                why: 'Dieselbe Frage (z. B. Online-Rückgabe nach 10 Tagen oder Kündigung bei Krankheit) hat in DE, AT und CH teils genau gegenteilige Antworten!',
              },
            },
            {
              title: 'Vollständige Subsumtion: Tatbestand, Gegenrechte & Beweislast',
              text: 'Viele Anfänger hören auf zu prüfen, sobald ein Grundanspruch gut aussieht — und übersehen das **Gegenrecht**! Prüfe immer drei Ebenen: **(a) Ist der Anspruch entstanden?** (alle Tatbestandsmerkmale erfüllt?), **(b) Ist er wirksam / nicht ausgeschlossen?** (z. B. Form nichtig, AGB-Ausschluss unwirksam nach \`§ 476 BGB\`, Widerrufsausschluss nach \`§ 312g Abs. 2 BGB\` / \`§ 18 FAGG\`), **(c) Wer muss es beweisen?** (Beweislast: z. B. 12-Monats-Vermutung im B2C-Kauf DE/AT, schriftliche Mängelanzeige, Quittung!). Im **Subsumtions-Labor** prüfst du jetzt den kompletten Schweizer Deliktsfall (\`Art. 41 Abs. 1 OR\`) von S1 bis S5!',
              labIndex: 0,
              takeaway: 'Drei-Ebenen-Check: 1. Entstanden? 2. Ausschluss/Gegenrecht? 3. Beweisbar?',
              check: {
                type: 'tf',
                statement: 'Selbst wenn Vertrag und Mangel vorliegen, muss man immer noch prüfen, ob ein wirksamer Ausschlussgrund, ein Formfehler oder Verjährung den Anspruch blockiert.',
                answer: true,
                why: 'Erst die Prüfung von Gegenrechten und Ausschlussgründen macht dein Ergebnis wirklich wasserdicht!',
              },
            },
            {
              title: 'Rechtssicher handeln im Alltag: Fristen, Nachweise & Anlaufstellen',
              text: 'Recht haben und Recht bekommen sind zwei Paar Schuhe. **Drei Goldene Alltagsregeln:** (1) **Schriftlich handeln:** Wichtige Erklärungen (Widerruf, Mängelanzeige, Fristsetzung, Kündigung) immer dokumentierbar (E-Mail mit Lesebestätigung / Einschreiben) mit konkretem Kalenderdatum als Frist! (2) **Harte Fristen im Kalender markieren:** **14 Tage** Online-Widerruf (DE/AT), **3 Wochen** Kündigungsschutzklage (DE \`§ 4 KSchG\`), **30 Tage** Anfechtung Wohnungskündigung bei der Schlichtungsbehörde (CH \`Art. 273 OR\`), **12 Monate** Beweislastumkehr (DE/AT B2C) & Nebenkosten-Frist (DE). (3) **Professionelle Hilfe rechtzeitig nutzen:** Bei hohem Streitwert oder Kündigung frühzeitig Verbraucherzentrale / VKI / SKS, Mieterverein / Mieterverband, Arbeiterkammer (AT), Gewerkschaft oder Fachanwalt hinzuziehen — Orientierungswissen ersetzt im Ernstfall keine individuelle Rechtsberatung!',
              takeaway: 'Dokumentieren + harte Fristen wahren + bei hohem Risiko frühzeitig professionelle Beratung einschalten!',
              check: {
                type: 'choice',
                q: 'Welche dieser Fristen im DACH-Alltagsrecht ist eine besonders kritische Kurzfrist, nach deren Ablauf eine rechtswidrige Arbeitgeberkündigung in Deutschland wirksam wird?',
                options: [
                  '3 Wochen ab Zugang der Kündigung (§ 4 KSchG)',
                  '3 Jahre ab Ende des Kalenderjahres',
                  '12 Monate ab letzter Gehaltsabrechnung',
                ],
                correct: 0,
                why: 'Die 3-Wochen-Frist nach § 4 KSchG ist eine der härtesten Fristen im gesamten deutschen Recht — nie verstreichen lassen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 5-Schritte-Meisterstrategie vom chaotischen Alltagssachverhalt zur rechtssicheren Lösung.',
              diagram: {
                type: 'flow',
                title: '5-Schritte-Strategie zur Falllösung',
                steps: [
                  '1. Fallskizze & Fakten filtern (Ablenker streichen)',
                  '2. Rechtsordnung klären (DE BGB / CH OR / AT ABGB)',
                  '3. Anspruchsgrundlage wählen (Wer-Was-Wem-Woraus?)',
                  '4. Gutachtenstil O-D-S-E + Gegenrechte prüfen',
                  '5. Frist & konkreten Handlungsschritt ableiten',
                ],
                highlight: '4. Gutachtenstil O-D-S-E + Gegenrechte prüfen',
              },
            },
          ],
          example: {
            problem: 'Kompakt-Fall (CH): Lukas fährt mit 22 km/h per E-Scooter auf dem Trottoir (Handy-Ablenkung) und rammt Mira; ihr Laptop-Display bricht (480 CHF Reparatur). Löse kurz nach Art. 41 Abs. 1 OR.',
            steps: [
              '1. Obersatz: Mira könnte gegen Lukas einen Anspruch auf 480 CHF Schadensersatz aus Art. 41 Abs. 1 OR haben.',
              '2. Voraussetzungen (S-W-K-V): Schaden, Widerrechtlichkeit, natürlicher & adäquater Kausalzusammenhang, Verschulden.',
              '3. Subsumtion: (a) Schaden = 480 CHF unfreiwillige Reparaturkosten. (b) Widerrechtlichkeit = Eigentumsverletzung + Verstoß gegen Trottoirfahrverbot (Art. 43 Abs. 2 SVG) ohne Rechtfertigungsgrund. (c) Kausalität = ohne Kollision kein Displayschaden, nach Lebenserfahrung typisch. (d) Verschulden = fahrlässig wegen Handy-Ablenkung.',
              '4. Ergebnis: Alle vier Merkmale sind erfüllt — Mira hat einen Anspruch auf 480 CHF Schadensersatz (die roten Turnschuhe sind irrelevant!).',
            ],
            answer: 'Ja — Mira hat Anspruch auf 480 CHF Schadensersatz nach Art. 41 Abs. 1 OR.',
          },
          labs: [
            {
              type: 'subsumption',
              area: 'CH',
              norm: 'Art. 41 Abs. 1 OR',
              ask: 'Finale im Subsumtions-Labor (CH · Art. 41 Abs. 1 OR): Ordne alle relevanten Fakten des E-Scooter-Falls zu, ignoriere den Turnschuh-Ablenker und bringe den gesamten Prüfbaum auf Grün!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe die 5 Schritte einer professionellen juristischen Falllösung in die richtige Reihenfolge.',
              items: [
                'Sachverhalt strukturieren, Fallskizze zeichnen und irrelevante Ablenker streichen',
                'Anwendbare Rechtsordnung (DE / CH / AT) bestimmen',
                'Passende Anspruchsgrundlage anhand der 4-W-Frage auswählen',
                'Tatbestandsmerkmale und Gegenrechte sauber im Gutachtenstil (O-D-S-E) prüfen',
                'Konkreten Handlungsschritt und wichtige Fristen festhalten',
              ],
              hints: ['Erst orientieren (Skizze + Land), dann Norm finden, dann O-D-S-E prüfen, zuletzt praktisch handeln!'],
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              prompt: 'Markiere in diesem Abschluss-Kurzgutachten alle 4 Bausteine des Gutachtenstils (Obersatz, Definition, Subsumtion, Ergebnis).',
              sourceTitle: 'Kurzgutachten: Unwirksamer AGB-Ausschluss beim Laptop-Kauf',
              tags: [
                { id: 'obersatz', label: 'Obersatz' },
                { id: 'definition', label: 'Definition' },
                { id: 'subsumtion', label: 'Subsumtion' },
                { id: 'ergebnis', label: 'Ergebnis' },
              ],
              markup:
                '[[Der Gewährleistungsausschluss in den AGB des Händlers könnte unwirksam sein.|obersatz|Offene Prüffrage im Konjunktiv.]] [[Nach § 476 Abs. 1 BGB kann sich ein Unternehmer gegenüber einem Verbraucher nicht auf eine Vereinbarung berufen, welche die gesetzlichen Mängelrechte vor Mitteilung des Mangels ausschließt.|definition|Abstrakte gesetzliche Schutzregel.]] [[Hier handelt es sich um einen Verbrauchsgüterkauf zwischen einem gewerblichen Online-Shop und einer Privatkundin, und der Ausschluss stand pauschal vorab in den AGB.|subsumtion|Konkreter Fall unter die Norm subsumiert.]] [[Folglich ist die AGB-Klausel unwirksam und die Kundin behält ihre vollen Mängelrechte.|ergebnis|Klare Beantwortung des Obersatzes.]]',
              hints: ['„könnte“ = Obersatz · „Nach § 476…“ = Definition · „Hier…“ = Subsumtion · „Folglich…“ = Ergebnis.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Denkfehler in dieser Falllösung einer Prüfungskandidatin.',
              steps: [
                'Im Fall hat ein österreichischer Online-Kunde 6 Tage nach Lieferung den Kauf einer maßgeschneiderten, gravierten Skibrille widerrufen.',
                'Die Kandidatin prüft korrekt: (1) B2C-Fernabsatzvertrag liegt vor, (2) 14-Tages-Frist nach § 11 FAGG ist eingehalten.',
                'Danach bricht sie die Prüfung ab und schreibt als Ergebnis: „Da beide Punkte erfüllt sind, ist der Widerruf wirksam — nach eventuellen Ausschlussgründen muss man nicht weiter suchen.“',
              ],
              errorIndex: 2,
              fixes: [
                'Sie hat die **Ausschlussgründe (§ 18 Abs. 1 Z 3 FAGG / § 312g Abs. 2 Nr. 1 BGB)** übersehen! Bei eindeutig personalisierten/maßgefertigten Waren ist das Widerrufsrecht ausgeschlossen — das Ergebnis kippt komplett!',
                'Die Widerrufsfrist in Österreich beträgt nur 3 Tage.',
                'Im Gutachtenstil prüft man immer nur die ersten zwei Voraussetzungen.',
              ],
              correctFix: 0,
              hints: ['Welche dritte Prüf-Ebene darfst du niemals vergessen?'],
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Fristen-Check im DACH-Alltag: Ordne jede kritische Frist dem richtigen Anwendungsfall zu.',
              groups: ['14 Tage', '3 Wochen', '30 Tage', '12 Monate'],
              items: [
                { text: 'Gesetzliches Online-Widerrufsrecht in DE & AT ab Lieferung', group: 0 },
                { text: 'Kündigungsschutzklage gegen Arbeitgeberkündigung in DE (§ 4 KSchG)', group: 1 },
                { text: 'Anfechtung einer missbräuchlichen Wohnungskündigung bei der CH-Schlichtungsbehörde (Art. 273 OR)', group: 2 },
                { text: 'Beweislastumkehr bei Sachmängeln im B2C-Kauf (DE § 477 BGB / AT § 11 VGG)', group: 3 },
                { text: 'Ausschlussfrist für Betriebskosten-Nachforderungen in DE (§ 556 Abs. 3 BGB)', group: 3 },
              ],
              hints: ['14 T. = Widerruf · 3 Wo. = KSchG · 30 T. = CH-Schlichtung · 12 Mon. = Beweislastumkehr & Nebenkosten DE!'],
            },
            {
              type: 'case',
              law: 'DACH-Praxis (Schwerpunkt DE: BGB, DSGVO & KUG)',
              norms: ['§§ 433, 434, 437, 439, 476, 477 BGB', 'Art. 6, 17 DSGVO', '§ 22 KUG'],
              facts:
                'Verbraucherin Elena bestellt im Online-Shop des gewerblichen Händlers UrbanGear GmbH ein neues E-Bike-Ladegerät samt Akku-Set für 540 €. Vier Monate nach Lieferung überhitzt der Akku beim ersten Aufladen nach der Winterpause und fällt trotz sachgemäßer Nutzung dauerhaft aus. Elena fordert per E-Mail kostenlose Reparatur oder Ersatz. UrbanGear lehnt ab: (1) Laut AGB sei jede Gewährleistung für Akkus auf 2 Monate begrenzt, und (2) Elena müsse selbst beweisen, dass der Fehler schon bei Lieferung vorlag. Außerdem entdeckt Elena, dass UrbanGear ihr Kundenfoto (das sie nur per E-Mail als Defekt-Nachweis geschickt hatte, auf dem sie gut erkennbar ist) ohne ihre Einwilligung als „echte Kundenstimme“ auf dem öffentlichen Instagram-Kanal des Shops veröffentlicht hat und ihre E-Mail-Adresse ohne Opt-in in einen Werbe-Newsletter eingetragen hat.',
              question:
                'Löse diesen Abschlussfall komplett im strukturierten Gutachtenstil (Obersatz → Definition → Subsumtion → Ergebnis): (1) Hat Elena Anspruch auf kostenlose Nacherfüllung gegen UrbanGear? (2) Kann Elena die Löschung ihres Fotos und ihrer E-Mail-Adresse aus der Werbeliste verlangen? (3) Welchen konkreten nächsten Handlungsschritt empfiehlst du ihr?',
              rubric: [
                { criterion: 'Sauberer Gutachtenstil (Obersatz, Definition, Subsumtion, Ergebnis klar erkennbar)', points: 2 },
                { criterion: 'Kaufrecht: Kaufvertrag (§ 433), Sachmangel (§ 434), 12-Monats-Beweislastumkehr (§ 477) & Unwirksamkeit der 2-Monats-AGB (§ 476 BGB) korrekt geprüft', points: 4 },
                { criterion: 'Digitalrecht: Verletzung Recht am eigenen Bild (§ 22 KUG) sowie fehlende Einwilligung/Opt-in (Art. 6 DSGVO) & Löschanspruch (Art. 17 DSGVO) präzise hergeleitet', points: 3 },
                { criterion: 'Konkreter, praxistauglicher Handlungsschritt (schriftliche Fristsetzung, Beweissicherung, ggf. Rücktritt)', points: 1 },
              ],
              hints: [
                'Prüfe Frage 1 an den 4 Kaufrechts-Punkten: Kaufvertrag, Sachmangel, Gefahrübergang (§ 477 BGB = 12 Monate!), kein wirksamer AGB-Ausschluss (§ 476 BGB).',
                'Prüfe Frage 2 getrennt für das erkennbare Foto (§ 22 KUG — keine Einwilligung!) und den Newsletter (Art. 6 Abs. 1, Art. 17 Abs. 1 lit. d DSGVO — kein Opt-in!).',
                'Vergiss bei Frage 3 nicht die konkrete Fristsetzung für Nacherfüllung & Löschung + Screenshots zur Beweissicherung!',
              ],
              solution: `**Abschluss-Gutachten: Elena gegen UrbanGear GmbH**

**Teil 1: Anspruch auf kostenlose Nacherfüllung (§§ 437 Nr. 1, 434, 439 BGB)**
- **Obersatz:** Elena könnte gegen die UrbanGear GmbH einen Anspruch auf kostenlose Nacherfüllung (Reparatur oder Ersatzlieferung) aus §§ 437 Nr. 1, 434, 439 BGB haben.
- **Definition & Subsumtion:**
  1. *Wirksamer Kaufvertrag (§ 433 BGB):* Durch Bestellung und Lieferung des Akku-Sets über 540 € besteht ein wirksamer Verbrauchsgüterkauf (§ 474 BGB) zwischen Verbraucherin Elena und Unternehmerin UrbanGear.
  2. *Sachmangel (§ 434 BGB):* Ein dauerhaft ausfallender, überhitzender Akku weicht von der objektiven üblichen Beschaffenheit ab — ein Sachmangel liegt vor.
  3. *Bei Gefahrübergang (§§ 446, 477 BGB):* Der Mangel zeigt sich bereits nach **4 Monaten**. Im Verbrauchsgüterkauf greift innerhalb von **12 Monaten** die **Beweislastumkehr (§ 477 BGB)**: Es wird vermutet, dass der Mangel schon bei Übergabe angelegt war — der Einwand von UrbanGear greift nicht.
  4. *Kein wirksamer Ausschluss (§ 476 BGB):* Ein gewerblicher Händler darf die gesetzliche 2-jährige Gewährleistung bei Neuware gegenüber Verbrauchern nicht per AGB auf 2 Monate verkürzen; die Klausel ist unwirksam.
- **Ergebnis:** Folglich hat Elena einen Anspruch auf kostenlose Nacherfüllung gegen UrbanGear.

**Teil 2: Löschung von Foto und Werbe-E-Mail (§ 22 KUG & Art. 6, 17 DSGVO)**
- **Obersatz:** Elena könnte gegen UrbanGear einen Anspruch auf unverzügliche Löschung ihres Fotos auf Instagram sowie ihrer E-Mail-Adresse aus der Newsletter-Liste nach Art. 17 Abs. 1 lit. d DSGVO i. V. m. § 22 KUG haben.
- **Definition:** Personenbezogene Daten (inkl. erkennbarer Fotos und E-Mail-Adressen) dürfen ohne wirksame Rechtsgrundlage nach Art. 6 Abs. 1 DSGVO nicht verarbeitet werden; erkennbare Personenfotos dürfen nach § 22 KUG grundsätzlich nur mit Einwilligung öffentlich verbreitet werden.
- **Subsumtion:** Elena hat das Foto ausschließlich zur Reklamation geschickt — eine Einwilligung zur Instagram-Werbung fehlt komplett (kein bloßes Beiwerk!). Auch für den Werbe-Newsletter liegt kein freiwilliges, aktives Opt-in vor; eine Vertragserforderlichkeit besteht nicht. Beide Verarbeitungen sind unrechtmäßig.
- **Ergebnis:** Folglich kann Elena die sofortige Löschung des Instagram-Posts, Unterlassung weiterer Nutzung sowie die Löschung aus der Werbeliste verlangen.

**Teil 3: Praktischer Handlungsschritt**
- Screenshots des Instagram-Posts und der Newsletter-E-Mails als Beweis sichern.
- Schriftliche Aufforderung (E-Mail + ggf. Einschreiben) an UrbanGear: (a) **14-Tage-Frist** zur kostenlosen Nacherfüllung mit Ankündigung des Rücktritts nach Fristablauf, (b) **kurze Frist (z. B. 48–72 Std.)** zur Löschung des Fotos und der Werbedaten nach Art. 17 DSGVO / § 22 KUG.`,
            },
          ],
        }),
      },
    ],
    test: makeSet('slaw-st4-test', now, {
      kind: 'law',
      topic: 'Stufentest 4: Haftung, Digitales Recht & Falllösung',
      intro: 'Das große Finale: Teste dein Können in Deliktshaftung, Privathaftpflicht, DSGVO/CH-DSG, Urheberrecht, Recht am eigenen Bild und Gutachtenstil!',
      labs: [],
      tasks: [
        {
          type: 'order',
          prompt: 'Bringe die 4 Voraussetzungen des Art. 41 Abs. 1 OR (S-W-K-V) in die klassische Prüfreihenfolge.',
          items: [
            'Schaden (unfreiwillige Vermögensverminderung)',
            'Widerrechtlichkeit (Rechtsguts- oder Schutznormverletzung ohne Rechtfertigung)',
            'Kausalzusammenhang (natürlich und adäquat)',
            'Verschulden (Vorsatz oder Fahrlässigkeit)',
          ],
          hints: ['Merke das Kürzel S-W-K-V!'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Praxis-Frage dem richtigen Rechtsgebiet der Stufe 4 zu.',
          groups: ['Haftungsrecht (Delikt)', 'Datenschutz (DSGVO / CH-DSG)', 'Urheber- & Bildrecht'],
          items: [
            { text: 'Kürzung des Schadensersatzes wegen 25 % Mitverschulden nach Fahrradunfall', group: 0 },
            { text: 'Verbot vorausgefüllter Newsletter-Häkchen (aktives Opt-in nötig)', group: 1 },
            { text: 'Einwilligungspflicht vor Veröffentlichung einer Porträtaufnahme', group: 2 },
            { text: 'Creative-Commons-Lizenz CC-BY (Namensnennung + Lizenzangabe)', group: 2 },
            { text: 'Auskunfts- und Löschrecht über gespeicherte Kundendaten', group: 1 },
            { text: 'Gefährdungshaftung eines Kfz-Halters auch ohne Verschulden', group: 0 },
          ],
          hints: ['Unfall/Haftung = Delikt · Daten/Opt-in = Datenschutz · Fotos/CC = Urheber- & Bildrecht.'],
        },
        {
          type: 'annotate',
          mode: 'mark',
          prompt: 'Markiere in diesem Kurzgutachten Obersatz, Definition, Subsumtion und Ergebnis.',
          sourceTitle: 'Kurzgutachten: Fahrradunfall auf dem Gehweg',
          tags: [
            { id: 'obersatz', label: 'Obersatz' },
            { id: 'definition', label: 'Definition' },
            { id: 'subsumtion', label: 'Subsumtion' },
            { id: 'ergebnis', label: 'Ergebnis' },
          ],
          markup:
            '[[Lukas könnte fahrlässig gehandelt haben.|obersatz|Offene Hypothese.]] [[Fahrlässig handelt, wer die im Verkehr erforderliche Sorgfalt außer Acht lässt.|definition|Abstrakte Definition.]] [[Hier tippte Lukas während der Fahrt auf dem Gehweg eine Chatnachricht und konnte deshalb nicht rechtzeitig bremsen.|subsumtion|Sachverhaltsabgleich.]] [[Folglich handelte Lukas fahrlässig.|ergebnis|Klares Ergebnis.]]',
          hints: ['Konjunktiv = Obersatz · Regel = Definition · Konkreter Fall („Hier…“) = Subsumtion · „Folglich…“ = Ergebnis.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Rechtsfehler in dieser Social-Media-Aussage.',
          steps: [
            'Ein lokales Café fotografiert Gäste auf der Terrasse.',
            'Auf einem Foto ist ein Gast in Großaufnahme klar erkennbar, während er ein Stück Kuchen isst.',
            'Die Betreiberin postet das Bild auf Instagram und sagt: „Das ist legal, weil ich seinen Namen nicht dazugeschrieben habe und er auf einer öffentlichen Terrasse saß!“',
          ],
          errorIndex: 2,
          fixes: [
            'Falsch! Das **Recht am eigenen Bild (§ 22 KUG / § 78 UrhG / Art. 28 ZGB)** schützt jede **erkennbare** Person auch ohne Namensnennung — eine Großaufnahme braucht zwingend eine Einwilligung!',
            'Auf einer Terrasse gilt das Recht am eigenen Bild nur drinnen, nicht draußen.',
            'Für Instagram-Posts gilt das Bildrecht erst ab 10.000 Followern.',
          ],
          correctFix: 0,
          hints: ['Reicht es für das Recht am eigenen Bild aus, einfach den Namen wegzulassen?'],
        },
        {
          type: 'calc',
          problem: 'Bei einem Unfall im Alltag entsteht ein Sachschaden von `1.600 €`. Da der Geschädigte ein **Mitverschulden von 20 %** trägt, wird der Ersatzanspruch entsprechend gekürzt. Wie viel Euro (80 %) erhält er erstattet?',
          answer: { type: 'number', value: '1280', tolerance: 1 },
          hints: ['Rechne `1.600 · 0,80` (oder `1.600 − 320`).'],
          steps: ['Mitverschulden (`20 %`): `320 €`', 'Erstattungsbetrag (`80 %`): `1.600 € − 320 € = 1.280 €`'],
        },
      ],
    }),
    project: {
      title: 'Abschluss-Projekt: Mein persönlicher DACH-Rechts-Notfallkoffer',
      brief: 'Erstelle eine kompakte, alltagstaugliche 3-teilige Referenzkarte, mit der du im Ernstfall (Unfall, Online-Ärger, Job/Miete, Digital-Recht) sofort strukturiert handeln kannst.',
      steps: [
        'Unfall- & Haftungs-Checkkarte: Notiere 4 konkrete Sofort-Regeln für einen Alltagsunfall (z. B. kein Schuldanerkenntnis, Fotos, Meldung an Privathaftpflicht, Mitverschulden dokumentieren).',
        'Digital- & Datenschutz-Audit: Formuliere 3 Prüfregeln für eigene Website/Social Media (Urheberrecht/CC-Lizenzen, Recht am eigenen Bild, Newsletter-Opt-in & Auskunft/Löschung).',
        'Eigenes O-D-S-E-Kurzgutachten: Wähle ein eigenes kleines Alltagsbeispiel (Kauf, Miete, Arbeit oder Datenschutz) und löse es sauber in 4 klar beschrifteten Sätzen (Obersatz, Definition, Subsumtion, Ergebnis) inkl. Angabe der Rechtsordnung (DE/CH/AT).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Unfall-Checkkarte enthält 4 praxistaugliche, rechtssichere Sofort-Schritte', points: 3 },
        { criterion: 'Digital-Audit deckt Urheberrecht, Bildrecht und Datenschutz (DSGVO/DSG) korrekt ab', points: 3 },
        { criterion: 'Eigenes Alltags-Kurzgutachten wendet O-D-S-E und Rechtsordnung sauber an', points: 4 },
      ],
      solution: `**Persönlicher DACH-Rechts-Notfallkoffer (Stufe 4)**

**1. Sofort-Check bei einem Alltags- oder Fahrradunfall:**
- Anhalten, Unfallstelle sichern, ggf. Erste Hilfe & Notruf.
- Personalien austauschen, Fotos von Schäden/Unfallort machen, Zeugen notieren.
- **Kein voreiliges Schuldanerkenntnis** unterschreiben!
- Vorfall unverzüglich der eigenen **Privathaftpflicht** melden (prüft Haftung/Mitverschulden & wehrt überzogene Forderungen ab).

**2. Digital- & Datenschutz-Checkliste (Website / Social Media):**
- *Urheberrecht:* Nur eigene Werke, bezahlte Lizenzen oder klare Creative-Commons-Werke (\`CC0\` / \`CC-BY\` mit Urheber + Lizenz + Link) — niemals blind „Google Bilder“.
- *Bildrecht:* Erkennbare Einzelpersonen (besonders Kinder!) nur mit ausdrücklicher Einwilligung posten.
- *Datenschutz:* Transparente Datenschutzerklärung, echtes freiwilliges **Opt-in** für Newsletter/Tracking, einfache Umsetzung von Auskunfts- & Löschwünschen (DSGVO / rev. CH-DSG).

**3. Beispiel-Kurzgutachten (DE · §§ 312g, 355 BGB):**
- **Obersatz:** Kundin A könnte ihren Online-Kauf eines Standard-Rucksacks wirksam widerrufen haben.
- **Definition:** Verbraucher können Fernabsatzverträge binnen 14 Tagen ab Lieferung ohne Begründung widerrufen, sofern kein Ausschlussgrund nach § 312g Abs. 2 BGB vorliegt.
- **Subsumtion:** A kaufte den Serien-Rucksack privat in einem deutschen Webshop und erklärte 8 Tage nach Lieferung per E-Mail den Widerruf; eine Personalisierung oder sonstige Ausnahme liegt nicht vor.
- **Ergebnis:** Folglich hat A den Kaufvertrag wirksam widerrufen und kann Rückzahlung des Kaufpreises verlangen.`,
    },
  };

  return {
    id: 'starter-law-dach',
    starterVersion: STARTER_VERSION,
    topic: 'Alltagsrecht & Vertragsrecht (DACH)',
    title: 'Alltagsrecht & Vertragsrecht (DACH)',
    domain: 'law',
    levels: LEVELS_STD,
    targetLevel: 3,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Wirtschaft, Buchhaltung & Alltagsrecht (DACH)', why: 'Vertrags- und Arbeitsrecht mit VWL, Steuern und Bilanzierung verbinden' },
      { title: 'Börse & Finanzen verstehen', why: 'Privaten Vermögensaufbau, ETFs, Zinsen und Risiko souverän meistern' },
    ],
    plan: {
      approach:
        'Ultrapraktischer Offline-Orientierungskurs im DACH-Alltagsrecht (DE BGB · CH OR/ZGB · AT ABGB/FAGG/MRG — ersetzt im konkreten Streitfall keine individuelle Rechtsberatung): In 4 Stufen (12 Lektionen) meisterst du Rechtssystem, Gutachtenstil (O-D-S-E), Vertragsschluss & Geschäftsfähigkeit, Kaufrecht, Online-Widerruf & AGB-Fallen, Anfechtung & Verzug, Miet- & Arbeitsrecht, Deliktshaftung, Datenschutz (DSGVO/CH-DSG), Urheber- & Bildrecht sowie komplette Falllösungen im Subsumtions-Labor und Abschluss-Gutachten.',
      duration: 'ca. 4–5 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
