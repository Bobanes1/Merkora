/**
 * Flagship offline Excel & Tabellenkalkulation course — Part 1 (Stages 1–3):
 * 3 stages (`sexc-st1`..`3`) · 12 deep lessons (`sexc-l1`..`12`) · 3 stage cheat sheets ·
 * 3 handcrafted 5-task stage tests (`sexc-st1..3-test`) · 3 stage projects.
 * Every `type: 'sheet'` task runs live against Merkora's `evalSheet` engine (`src/lib/sheet.ts`).
 * Pure & Node-safe.
 */

import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildExcelMasteryStagesA(now = Date.now()): Stage[] {
  /* ==========================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask)
     ========================================================================== */

  const formulaOrderDiagram: Diagram = {
    type: 'flow',
    title: 'Von der Rohzelle zur sauberen Formel',
    steps: [
      'Gleichheitszeichen (=) starten',
      'Zellbezüge statt fester Zahlen',
      'Klammern vor Punkt-vor-Strich',
      'Enter bestätigen & Ergebnis prüfen',
    ],
  };

  const cleanupPipelineDiagram: Diagram = {
    type: 'flow',
    title: 'Rohdaten-Bereinigung in 5 Schritten',
    steps: [
      'Leerzeichen mit GLÄTTEN entfernen',
      'Schreibweise mit GROSS2 normieren',
      'Als Tabelle formatieren (Strg+T)',
      'Duplikate entfernen',
      'Datenüberprüfung (Dropdown) setzen',
    ],
  };

  /* ==========================================================================
     STUFE 1: ARBEITSBLATT, ZELLBEZÜGE & BASISFORMELN (`sexc-st1`)
     ========================================================================== */

  const s1: Stage = {
    id: 'sexc-st1',
    name: 'Stufe 1: Arbeitsblatt, Zellbezüge & Basisformeln',
    goal: 'Tabellenaufbau, Datentypen, Formel-Logik, relative/absolute/gemischte `$`-Bezüge, Kernfunktionen (`SUMME`, `MITTELWERT`, `MIN`, `MAX`, `ANZAHL`) sowie Prozent- und Wachstumsrechnung im Live-Sheet sicher meistern.',
    sheet: `# Excel Stufe 1 – Spickzettel: Arbeitsblatt, Bezüge & Basisformeln

- **Aufbau des Arbeitsblatts:** Spalten (\`A, B, C …\`) × Zeilen (\`1, 2, 3 …\`) ergeben eindeutige Zelladressen (z. B. \`C4\`). Links oben zeigt das **Namenfeld** die Adresse, rechts die **Bearbeitungsleiste** die echte Formel hinter dem angezeigten Wert.
- **Datentypen auf einen Blick (Standardausrichtung):**
  - **Zahlen & Daten:** automatisch **rechtsbündig** — nur damit kann Excel rechnen! Einheiten (\`€\`, \`kg\`) gehören in den Spaltenkopf oder ins Zahlenformat, niemals als Text in die Zahl (\`120\` statt \`120 €\`).
  - **Text:** automatisch **linksbündig** (auch Zahlen mit Tippfehler wie \`12,5 €\` oder führendem Apostroph).
- **Formel-Regeln:**
  - Jede Formel beginnt mit \`=\`.
  - Immer **Zellbezüge** (\`=B2*C2\`) statt fester Zahlen tippen — ändert sich ein Eingangswert, rechnet das Blatt sofort neu.
  - **Punkt-vor-Strich & Klammern:** \`^\` vor \`*\` und \`/\` vor \`+\` und \`-\`. Für Mittelwerte und Summen-Faktoren zwingend klammern: \`=(B2+B3+B4)/3\`, \`=(B2+C2)*D2\`.
- **Relative, absolute & gemischte Bezüge (\`F4\`-Taste!):**
  - \`B2\` (**relativ**): Spalte *und* Zeile wandern beim Runter-/Rechtsziehen mit.
  - \`$B$2\` (**absolut**): komplett festgenagelt (ideal für MwSt.-Satz, Wechselkurs, Gesamtsumme).
  - \`$B2\` (**Spalte fix, Zeile frei**): Spalte \`B\` bleibt fest, Zeile wandert beim Runterziehen mit.
  - \`B$2\` (**Zeile fix, Spalte frei**): Zeile \`2\` bleibt fest, Spalte wandert beim Rechtsziehen mit — perfekt zusammen mit \`$A2\` für 2D-Preismatrizen (\`=$A2*B$1\`).
  - **Tastenkürzel \`F4\`** (im Formel-Bearbeitungsmodus) schaltet zyklisch: \`B2\` → \`$B$2\` → \`B$2\` → \`$B2\` → \`B2\`.
- **Die 5 Kernfunktionen:**
  - \`=SUMME(B2:B10)\` — addiert den gesamten Bereich (\`:\` = *bis*; \`;\` trennt einzelne Argumente wie \`=SUMME(B2:B5;D2:D5)\`).
  - \`=MITTELWERT(B2:B10)\` — arithmetisches Mittel (**ignoriert** leere Zellen und Text, **rechnet \`0\` aber mit!**).
  - \`=MIN(B2:B10)\` / \`=MAX(B2:B10)\` — kleinster / größter Zahlenwert im Bereich.
  - \`=ANZAHL(B2:B10)\` — zählt **nur Zahlen** (im Gegensatz zu \`ANZAHL2\`, das alle nicht-leeren Zellen inkl. Text zählt).
- **Prozent-, Anteil- & Wachstumsrechnung:**
  - Excel speichert \`19 %\` intern als Dezimalzahl \`0,19\` (\`100 % = 1\`).
  - **Rabatt abziehen:** \`=Netto*(1-$E$1)\` · **MwSt. aufschlagen:** \`=Netto*(1+$E$2)\`
  - **Umsatzanteil:** \`=B2/$B$6\` (Gesamtsumme im Nenner absolut mit \`$\` sperren!)
  - **Wachstumsrate:** \`=(Neu-Alt)/Alt\` (oder \`=Neu/Alt-1\`) · **Zinseszins:** \`=K0*(1+p)^n\``,
    lessons: [
      /* ---------- Lektion 1 ---------- */
      {
        id: 'sexc-l1',
        title: 'Tabellenaufbau & Formel-Logik',
        goal: 'Zellen, Bereiche, Bearbeitungsleiste, Zahl vs. Text sowie `=`-Formeln mit Punkt-vor-Strich und Klammern fehlerfrei einsetzen.',
        set: makeSet('sexc-l1-set', now, {
          kind: 'software',
          topic: 'Arbeitsblatt, Datentypen & erste Formeln',
          intro: 'Eine Tabelle wird erst dann zu Excel, wenn du keine Ergebnisse mehr im Kopf eintippst, sondern Zellen dynamisch miteinander verknüpfst.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Erster Tag im Café-Backoffice',
            role: 'Kalkulations-Assistenz',
            setting: 'Das Stadtteil-Café „Bohne & Blatt“ tippt seine Einkaufslisten bisher mit dem Taschenrechner ab. Bei jeder Preisänderung stimmt plötzlich keine einzige Gesamtsumme mehr.',
            goal: 'Das Arbeitsblatt sauber lesen, Zahlen von Text trennen und deine ersten dynamischen Formeln direkt im Live-Sheet berechnen.',
          },
          commands: [
            { cmd: 'Formel beginnen', shortcut: '=', where: 'Zelle / Bearbeitungsleiste', desc: 'Teilt Excel mit, dass der Inhalt berechnet statt als Text angezeigt wird.' },
            { cmd: 'Eingabe bestätigen & eine Zeile runter', shortcut: 'Enter', where: 'Zelle', desc: 'Schließt die Formeleingabe ab und springt zur nächsten Zeile.' },
            { cmd: 'Formel-Bearbeitung abbrechen', shortcut: 'Esc', where: 'Bearbeitungsleiste', desc: 'Verwirft versehentliche Änderungen in einer bestehenden Formel.' },
          ],
          glossary: [
            { term: 'Zellbezug (z. B. C4)', def: 'Eindeutige Adresse aus Spaltenbuchstabe und Zeilennummer – verweist dynamisch auf den aktuellen Wert dieser Zelle.' },
            { term: 'Bearbeitungsleiste (Formelleiste)', def: 'Zeigt die tatsächliche Formel (`=B2*C2`) hinter dem angezeigten Ergebnis der markierten Zelle.' },
            { term: 'Zellbereich (z. B. B2:B6)', def: 'Zusammenhängendes Rechteck von der linken oberen bis zur rechten unteren Zelle, verbunden durch einen Doppelpunkt `:`.' },
            { term: 'Operator-Vorrang', def: 'Rechenreihenfolge in Excel: Klammern `()` zuerst, dann Potenz `^`, dann Punktrechnung `* /`, zuletzt Strichrechnung `+ -`.' },
          ],
          figures: [
            {
              caption: 'Die vier Kernbereiche jedes Tabellenblatts: Menüband, Namenfeld & Bearbeitungsleiste, Zellraster und Blattregister.',
              diagram: {
                type: 'preset',
                preset: 'excel-ui',
                title: 'Tabellenkalkulation (Excel)',
                highlight: 'formulabar',
              },
            },
            {
              caption: 'Vier Schritte von einer leeren Ergebniszelle zur sauberen, dynamischen Formel.',
              diagram: formulaOrderDiagram,
            },
          ],
          hook: {
            title: 'Erst tippen: Was zeigt Excel an, wenn du `12+8` ohne Gleichheitszeichen eintippst?',
            text: 'Du klickst in Zelle `B2`, tippst exakt `12+8` ein und drückst `Enter` – ohne ein `=` davor. Was landet in der Zelle?',
            analogy: 'Ohne das Startsignal `=` liest Excel deine Eingabe wie einen Namen oder eine Hausnummer – nicht wie einen Rechenauftrag.',
            check: {
              type: 'choice',
              q: 'Was steht nach `Enter` in Zelle `B2`, wenn du `12+8` ohne `=` eingibst?',
              options: [
                'Die Zahl `20`',
                'Der reine Text `12+8` (linksbündig)',
                'Eine Fehlermeldung `#NAME?`',
              ],
              correct: 1,
              why: 'Erst ein führendes `=` schaltet den Rechenmodus ein (`=12+8` → `20`). Ohne `=` behandelt Excel `12+8` als normalen Text.',
            },
          },
          bites: [
            {
              title: 'Zellraster, Namenfeld & Bearbeitungsleiste',
              text: 'Jedes Arbeitsblatt ist ein Raster aus **Spalten** (`A, B, C …`) und **Zeilen** (`1, 2, 3 …`). Der Schnittpunkt aus Spalte `D` und Zeile `2` heißt **Zelle `D2`**. Markierst du `D2`, siehst du links über dem Raster im **Namenfeld** die Adresse (`D2`) und rechts daneben in der **Bearbeitungsleiste** die echte Formel (`=B2*C2`), während im Raster selbst das berechnete Ergebnis erscheint. Unten wechselst du über das **Blattregister** zwischen mehreren Tabellenblättern derselben Arbeitsmappe.',
              analogy: 'Wie Schiffe versenken mit eingebautem Taschenrechner: Jedes Feld hat eine eindeutige Koordinate (`D2`), und die Bearbeitungsleiste zeigt dir das Rezept hinter der Zahl.',
              takeaway: 'Im Zellraster siehst du das Ergebnis, in der Bearbeitungsleiste die Formel dahinter – jede Zelle trägt die Adresse `SpalteZeile` (z. B. `D2`).',
              pitfall: 'Verwechsle niemals das angezeigte Ergebnis mit dem Zellinhalt: Wenn `D2` den Wert `45` zeigt, steckt oft `=B2*C2` dahinter – ein kurzer Blick in die Bearbeitungsleiste schafft sofort Klarheit!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'In Zelle `D2` wird `120` angezeigt, aber du willst prüfen, ob dort eine feste Zahl oder eine Formel steht. Wo schaust du sofort nach?',
                options: [
                  'Im Blattregister ganz unten',
                  'In der Bearbeitungsleiste (Formelleiste) über dem Zellraster',
                  'In der Spaltenüberschrift `D`',
                ],
                correct: 1,
                why: 'Die Bearbeitungsleiste zeigt immer den exakten Rohinhalt (Formel oder feste Eingabe) der aktuell markierten Zelle.',
              },
            },
            {
              title: 'Zahl vs. Text: Warum `12 €` jede Formel kaputtmacht',
              text: 'Excel unterscheidet streng zwischen **Zahlen** (rechenfähig, standardmäßig **rechtsbündig**) und **Text** (nicht rechenfähig, standardmäßig **linksbündig**). Tippst du in eine Preiszelle `4,50 €` mit Eurozeichen von Hand ein, behandelt Excel das oft als reinen Text – und spätere Multiplikationen scheitern mit `#WERT!`. Deshalb gilt die goldene Tabellen-Regel: **Reine Zahlen in die Zellen (`4,50`), Einheiten in den Spaltenkopf (`Preis (€)`) oder über das Zahlenformat!**',
              analogy: 'Wie ein Münzautomat: Er akzeptiert nur echte Münzen (reine Zahlen) – klebst du einen Zettel „Euro“ auf die Münze, klemmt der Einwurf.',
              contrast: {
                myth: 'Ich schreibe am besten direkt `12,50 €` oder `5 Stück` in jede Zelle, damit die Tabelle schöner aussieht.',
                reality: 'Handgeschriebene Einheiten verwandeln Zahlen in Text und blockieren Berechnungen. Immer pure Zahlen eingeben und Einheiten im Header oder per Zahlenformat anzeigen!',
                why: 'Das Zahlenformat ändert nur die *Optik* (Anzeige `12,50 €`), während intern weiterhin die saubere Zahl `12,5` zum Rechnen bereitsteht.',
              },
              takeaway: 'Zahlen stehen rechtsbündig und ohne getippte Einheiten in der Zelle; Text steht linksbündig und kann nicht direkt multipliziert werden.',
              check: {
                type: 'tf',
                statement: 'Im deutschen Excel steht eine korrekt erkannte Zahl standardmäßig rechtsbündig, während normaler Text linksbündig ausgerichtet wird.',
                answer: true,
                why: 'Genau! An der Ausrichtung erkennst du oft schon mit einem Blick, ob eine vermeintliche Zahl versehentlich als Text gespeichert wurde.',
              },
            },
            {
              title: 'Formel-Logik: `=`, Zellbezüge, Punkt-vor-Strich & Klammern',
              text: 'Eine echte Excel-Formel startet **immer mit `=`** und arbeitet mit **Zellbezügen** statt mit abgeschriebenen Zahlen: `=B2*C2` statt `=12*3,5`. Ändert sich später die Menge in `B2`, aktualisiert sich das Ergebnis augenblicklich mit! Dabei beachtet Excel strikt **Punkt-vor-Strich**: `*` und `/` werden *vor* `+` und `-` berechnet, und Potenzen `^` sogar noch davor. Willst du zuerst addieren oder subtrahieren – etwa beim Durchschnitt `=(B2+B3+B4)/3` oder beim Gesamtpreis mit Verpackung `=(B2+C2)*D2` – **musst** du Klammern setzen!',
              analogy: 'Klammern sind wie ein VIP-Durchgang: Alles innerhalb von `(...)` wird zuerst ausgerechnet, bevor Multiplikation oder Division drankommen.',
              pitfall: 'Der häufigste Einsteiger-Fehler: `=B2+B3+B4/3` teilt nur `B4` durch `3` und addiert `B2` und `B3` voll dazu! Nur `=(B2+B3+B4)/3` berechnet den echten Schnitt.',
              takeaway: 'Immer mit `=` starten, auf Zellen statt feste Zahlen zeigen, und Summen vor `*` oder `/` sauber in Klammern `(...)` setzen.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Welches Ergebnis liefert die Formel `=2+3*4` in Excel (ohne Klammern)?',
                answer: ['14'],
                options: ['14', '20', '24', '9'],
                why: 'Punkt-vor-Strich: Zuerst `3*4 = 12`, dann `2 + 12 = 14`. Für `20` bräuchte man `=(2+3)*4`.',
              },
            },
          ],
          example: {
            problem: 'Im Café sollen 3 Bestellpositionen (Menge in Spalte `B`, Einzelpreis in Spalte `C`) zeilenweise multipliziert und in `D5` inklusive 15 € Lieferpauschale (in `C5`) summiert werden.',
            steps: [
              'In `D2` den Zeilenpreis dynamisch per Zellbezug berechnen: `=B2*C2` (z. B. `4 * 18,5 = 74`).',
              'Analog in `D3` `=B3*C3` und in `D4` `=B4*C4` eintragen – niemals die Zahlen abtippen.',
              'In `D5` alle drei Positionen plus die Lieferpauschale addieren: `=D2+D3+D4+C5`.',
            ],
            answer: 'Ändert der Lieferant später einen Preis in Spalte `C`, passen sich der Zeilenpreis und die Endsumme in `D5` automatisch an.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum tippst du in `D2` die Formel `=B2*C2` statt `=4*18,5`?',
              options: [
                'Weil Excel sonst `4` nicht mit `18,5` multiplizieren kann',
                'Weil sich `D2` bei jeder späteren Änderung von Menge oder Preis automatisch neu berechnet',
                'Weil Formeln mit Zahlen keine Nachkommastellen erlauben',
              ],
              correct: 1,
              explain: 'Dynamische Zellbezüge machen deine Tabelle wiederverwendbar und fehlerfrei bei Änderungen.',
            },
            whatIf: {
              question: 'Was passiert, wenn zusätzlich ein Rabatt von `2 €` pro Stück auf den Einzelpreis in `C2` abgezogen wird, bevor mit der Menge `B2` multipliziert wird?',
              answer: 'Dann brauchst du Klammern: `=B2*(C2-2)` — ohne Klammern würde `=B2*C2-2` den Rabatt nur einmal statt pro Stück abziehen!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 0,
              level: 1,
              prompt: 'Klicke in der Excel-Oberfläche auf den Bereich, in dem du die aktive Zelladresse (Namenfeld) und die dahinterliegende Formel (`=SUMME(...)`) abliest.',
              diagram: { type: 'preset', preset: 'excel-ui', title: 'Tabellenkalkulation (Excel)' },
              targetId: 'formulabar',
              hints: ['Schau direkt unter das Menüband und oberhalb der Spaltenbuchstaben A, B, C.'],
              explain: 'In Namenfeld & Bearbeitungsleiste siehst du die genaue Adresse der Zelle und ihre echte Formel.',
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Zelleingabe dem Datentyp zu, den Excel daraus macht.',
              groups: ['Rechenfähige Zahl (rechtsbündig)', 'Text (linksbündig)', 'Dynamische Formel'],
              items: [
                { text: '149,90', group: 0 },
                { text: '149,90 Euro', group: 1 },
                { text: '=B2*C2', group: 2 },
                { text: 'B2*C2 (ohne =)', group: 1 },
                { text: '0,19', group: 0 },
                { text: '=(B2+B3)/2', group: 2 },
              ],
              hints: ['Nur reine Zahlen ohne Textzusatz sind rechenfähig; nur Eingaben mit führendem `=` sind Formeln.'],
              explain: 'Reine Zahlen (`149,90`, `0,19`) stehen rechtsbündig; getippte Wörter oder fehlendes `=` machen daraus Text; erst `=` startet eine Formel.',
            },
            {
              type: 'sheet',
              afterBite: 2,
              level: 1,
              prompt: 'Live-Sheet Café-Einkauf: Berechne in `D2`, `D3` und `D4` jeweils den Positionspreis (`=Menge*Preis`) und in `D5` die Gesamtsumme aller drei Positionen.',
              rows: [
                ['Artikel', 'Menge', 'Preis (€)', 'Gesamt (€)'],
                ['Kaffeebohnen (kg)', '4', '18,5', ''],
                ['Hafermilch (L)', '12', '2,2', ''],
                ['Croissants (Stk)', '25', '1,4', ''],
                ['Gesamtsumme', '', '', ''],
              ],
              expect: {
                D2: '=B2*C2',
                D3: '=B3*C3',
                D4: '=B4*C4',
                D5: '=D2+D3+D4',
              },
              hints: [
                'Starte jede Formel mit `=`: z. B. `=B2*C2` in Zelle `D2`.',
                'In `D5` addierst du alle drei Zeilenpreise: `=D2+D3+D4` (oder `=SUMME(D2:D4)`).',
              ],
              explain: '`4 × 18,5 = 74`, `12 × 2,2 = 26,4`, `25 × 1,4 = 35` — zusammen genau `135,40 €`.',
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Tagesumsätze Mo–Mi liegen in `B2` (`400`), `B3` (`500`) und `B4` (`600`). Warum meldet Tom einen viel zu hohen Durchschnitt von `1100 €` statt `500 €`?',
              steps: [
                'Tom klickt in Zelle `B5` für den 3-Tage-Durchschnitt.',
                'Er tippt die Formel `=B2+B3+B4/3` ein.',
                'Excel zeigt `1100` an statt des erwarteten Schnitts `500`.',
              ],
              errorIndex: 1,
              fixes: [
                'Ohne Klammern greift Punkt-vor-Strich: Excel rechnet `400 + 500 + (600/3) = 1100`. Richtig ist `=(B2+B3+B4)/3`!',
                'Er muss `:` statt `/` für die Division schreiben.',
                'In Excel darf man maximal zwei Zellen addieren.',
              ],
              correctFix: 0,
              hints: ['Welche Operation führt Excel zuerst aus: `+` oder `/`?'],
              explain: 'Punkt-vor-Strich teilt nur `B4` durch `3`. Mit Klammern `=(B2+B3+B4)/3` wird zuerst summiert (`1500`) und dann durch `3` geteilt (`500`).',
            },
            {
              type: 'sheet',
              level: 3,
              prompt: 'Boss-Mission Klammer-Logik: Bei jedem Artikel fällt pro Stück zusätzlich eine Verpackungspauschale (Spalte `C`) an. Berechne in `E2` und `E3` die Gesamtkosten pro Artikel `(Preis + Verpackung) * Menge`, in `E4` die Zwischensumme und in `E5` den Endbetrag inkl. Versand (`D5`).',
              rows: [
                ['Artikel', 'Preis (€)', 'Verpackung (€)', 'Menge', 'Gesamt (€)'],
                ['Tassen-Set', '14', '1,5', '10', ''],
                ['Thermobecher', '22', '2', '6', ''],
                ['Zwischensumme', '', '', '', ''],
                ['Endbetrag inkl. Versand', '', 'Versand:', '12', ''],
              ],
              expect: {
                E2: '=(B2+C2)*D2',
                E3: '=(B3+C3)*D3',
                E4: '=E2+E3',
                E5: '=E4+D5',
              },
              hints: [
                'Klammere Preis plus Verpackung, bevor du mit der Menge in Spalte `D` multiplizierst: `=(B2+C2)*D2`.',
                'In `E4` addierst du `=E2+E3`, in `E5` addierst du den Versand in `D5`: `=E4+D5`.',
              ],
              explain: 'Tassen-Set: `(14 + 1,5) × 10 = 155 €`; Thermobecher: `(22 + 2) × 6 = 144 €`; Zwischensumme `299 €`; Endbetrag inkl. `12 €` Versand = `311 €`.',
            },
          ],
        }),
      },

      /* ---------- Lektion 2 ---------- */
      {
        id: 'sexc-l2',
        title: 'Relative, absolute & gemischte Bezüge ($)',
        goal: 'Relative (`B2`), absolute (`$B$2`) und gemischte Bezüge (`$B2`, `B$2`) mit `F4` und AutoAusfüllen fehlerfrei für ganze Spalten und 2D-Matrizen einsetzen.',
        set: makeSet('sexc-l2-set', now, {
          kind: 'software',
          topic: 'Zellbezüge, Dollarzeichen ($) & F4',
          intro: 'Das Dollarzeichen `$` ist der wichtigste Hebel in Excel: Mit ihm schreibst du eine Formel einmal und ziehst sie fehlerfrei über tausend Zeilen.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Preisliste für den DACH-Export',
            role: 'Pricing-Manager',
            setting: 'Deine Firma verkauft Produkte in Euro und braucht in zwei Minuten eine saubere CHF-Umrechnungstabelle sowie eine 2D-Staffelpreis-Matrix – ohne eine einzige Formel doppelt zu tippen.',
            goal: 'Den Unterschied zwischen `B2`, `$B$2`, `$B2` und `B$2` blind beherrschen und beide Live-Tabellen per `$`-Logik bauen.',
          },
          commands: [
            { cmd: 'Bezugsart umschalten ($)', shortcut: 'F4', where: 'Formel-Bearbeitung', desc: 'Wechselt zyklisch: B2 → $B$2 → B$2 → $B2 → B2.' },
            { cmd: 'Formel nach unten füllen', shortcut: 'Ctrl+D', where: 'Markierter Bereich', desc: 'Kopiert die oberste Formel nach unten (Alternative zum Ausfüllkästchen).' },
            { cmd: 'Formel nach rechts füllen', shortcut: 'Ctrl+R', where: 'Markierter Bereich', desc: 'Kopiert die linkste Formel nach rechts.' },
          ],
          glossary: [
            { term: 'Relativer Bezug (B2)', def: 'Standard in Excel: Beim Kopieren/Runterziehen wandert der Bezug um genau so viele Zeilen und Spalten mit.' },
            { term: 'Absoluter Bezug ($B$2)', def: 'Beide Koordinaten sind mit `$` fixiert – die Zelle bleibt beim Kopieren in jede Richtung exakt gleich.' },
            { term: 'Gemischter Bezug ($B2 / B$2)', def: 'Nur die Spalte (`$B2`) ODER nur die Zeile (`B$2`) ist gesperrt – das andere Teil wandert beim Kopieren weiter.' },
            { term: 'Ausfüllkästchen (Fill Handle)', def: 'Das kleine Quadrat rechts unten an der markierten Zelle zum blitzschnellen Runter- oder Rechtsziehen von Formeln.' },
          ],
          figures: [
            {
              caption: 'Die vier Bezugsarten im direkten Vergleich: Wovor das `$` steht, das bleibt wie festgenagelt stehen.',
              diagram: {
                type: 'table',
                title: 'Die 4 Bezugsarten (F4-Zyklus)',
                headers: ['Bezug', 'Typ', 'Runterziehen (+1 Zeile)', 'Rechtsziehen (+1 Spalte)'],
                rows: [
                  ['B2', 'Relativ', 'B3', 'C2'],
                  ['$B$2', 'Absolut', '$B$2', '$B$2'],
                  ['B$2', 'Gemischt (Zeile fix)', 'B$2', 'C$2'],
                  ['$B2', 'Gemischt (Spalte fix)', '$B3', '$B2'],
                ],
              },
            },
          ],
          hook: {
            title: 'Erst tippen: Warum steht ab Zeile 3 plötzlich überall `0 €`?',
            text: 'In `E1` steht der Wechselkurs `0,95`. In `C2` tippst du `=B2*E1` und ziehst die Formel eine Zeile nach unten in `C3`. Worauf zeigt `C3` jetzt?',
            analogy: 'Ohne Anker treibt das Boot mit der Strömung: `E1` wandert beim Runterziehen einfach mit in die leere Zelle `E2`!',
            check: {
              type: 'choice',
              q: 'Welche Formel erzeugt Excel in `C3`, wenn du `=B2*E1` aus `C2` eine Zeile nach unten ziehst?',
              options: ['`=B3*E1`', '`=B3*E2`', '`=B2*E2`'],
              correct: 1,
              why: 'Beide Bezüge sind relativ – also erhöht Excel *beide* Zeilennummern um 1: aus `B2*E1` wird `B3*E2` (und `E2` ist leer → `0`)!',
            },
          },
          bites: [
            {
              title: 'Relativer Bezug (`B2`) & AutoAusfüllen',
              text: 'Standardmäßig merkt sich Excel einen Bezug wie `=B2*C2` nicht als feste Adresse, sondern als **Wegbeschreibung**: „Nimm die Zelle zwei Spalten links und multipliziere sie mit der Zelle eine Spalte links.“ Ziehst du diese Formel am kleinen **Ausfüllkästchen** (unten rechts an der Zelle) nach unten, wird daraus automatisch `=B3*C3`, `=B4*C4`, `=B5*C5`. Das spart Stunden an Tipparbeit!',
              analogy: 'Wie die Anweisung „Frag deinen linken Nachbarn“: Rückst du eine Tischreihe weiter nach unten, fragst du automatisch den neuen Nachbarn in dieser Reihe.',
              takeaway: 'Relative Bezüge (`B2`) passen sich beim Runter- oder Rechtsziehen automatisch an die neue Position an.',
              check: {
                type: 'gap',
                prompt: 'Ziehst du die Formel `=A2+B2` aus Zelle `C2` zwei Zeilen nach unten in `C4`, lautet sie dort `=___+B4`.',
                answer: ['A4'],
                options: ['A4', 'A2', 'C4', 'A3'],
                why: 'Zwei Zeilen nach unten erhöht jede ungesperrte Zeilennummer um `2`: aus `A2` wird `A4`.',
              },
            },
            {
              title: 'Absoluter Bezug (`$B$2`) & der `F4`-Turbo',
              text: 'Manchmal soll ein Bezug **nicht** mitwandern – etwa ein fester MwSt.-Satz in `E1`, ein Wechselkurs oder eine Gesamtsumme in `B6`. Dafür setzt du ein **Dollarzeichen `$`** direkt *vor* den Teil, der stehen bleiben soll: **`$E$1`** nagelt Spalte `E` *und* Zeile `1` fest! In Excel musst du `$` nie mühsam tippen: Steht der Cursor in der Formel auf `E1`, drückst du einfach **`F4`** – ein Druck macht `$E$1`, ein zweiter `E$1`, ein dritter `$E1`, ein vierter wieder `E1`.',
              analogy: 'Das `$` ist ein kleiner Nagel: Was direkt rechts hinter dem `$` steht, ist am Tabellenblatt festgenagelt.',
              pitfall: 'Schreib niemals den Wechselkurs als feste Zahl (`=B2*0,95`) in 50 Zeilen! Ändert sich der Kurs auf `0,97`, müsstest du 50 Formeln anfassen – mit `=B2*$E$1` änderst du genau **eine** Zelle.',
              takeaway: 'Ein absoluter Bezug (`$E$1`) nagelt Spalte und Zeile fest – im Formel-Editor schaltet `F4` das `$` blitzschnell durch.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du ziehst `=B2*$E$1` aus `C2` bis nach `C10` herunter. Wie lautet die Formel in `C10`?',
                options: ['`=B10*$E$1`', '`=B10*$E$9`', '`=B2*$E$1`'],
                correct: 0,
                why: '`B2` ist relativ und wandert bis `B10`; `$E$1` ist absolut gesperrt und bleibt unverändert.',
              },
            },
            {
              title: 'Gemischte Bezüge (`$A2` & `B$1`) für 2D-Tabellen',
              text: 'In einer **2D-Matrix** (z. B. Produkte in Spalte `A` links, Rabattstufen oder Mengen in Zeile `1` oben) reicht weder rein relativ noch rein absolut. Hier glänzen **gemischte Bezüge**:\n- **`$A2`**: Spalte `A` bleibt fix (links die Grundpreise), die Zeile darf beim Runterziehen auf `3, 4 …` mitwandern.\n- **`B$1`**: Zeile `1` bleibt fix (oben die Mengen), die Spalte darf beim Rechtsziehen auf `C, D …` mitwandern.\nDie einzige Formel **`=$A2*B$1`** in Zelle `B2` füllt damit auf einen Schlag die gesamte 2D-Matrix fehlerfrei aus!',
              analogy: 'Wie ein Koordinatenkreuz: `$A2` fährt nur auf der linken Schiene hoch und runter, `B$1` nur auf der oberen Schiene nach links und rechts.',
              takeaway: 'Merksatz für 2D-Matrizen: Linke Randspalte sperrt die **Spalte** (`$A2`), obere Kopfzeile sperrt die **Zeile** (`B$1`).',
              check: {
                type: 'tf',
                statement: 'Kopierst du `=$A2*B$1` aus Zelle `B2` eine Spalte nach rechts und zwei Zeilen nach unten (in `C4`), entsteht `=$A4*C$1`.',
                answer: true,
                why: 'Perfekt! `$A` bleibt fest, `2 → 4` wandert runter; `B → C` wandert rechts, `$1` bleibt fest.',
              },
            },
          ],
          example: {
            problem: 'Alle Euro-Preise in `B2:B4` mit dem zentralen CHF-Wechselkurs in `E1` (`0,95`) umrechnen.',
            steps: [
              'In `C2` die Formel `=B2*$E$1` eingeben (Cursor auf `E1` und einmal `F4` drücken).',
              'Die Formel am Ausfüllkästchen (oder per `Strg+D`) bis `C4` herunterziehen.',
              'Prüfen: `C3` lautet `=B3*$E$1` und `C4` lautet `=B4*$E$1` – der Kurs in `$E$1` bleibt fix.',
            ],
            answer: 'Änderst du `E1` auf `0,96`, aktualisiert sich die gesamte CHF-Preisliste in einer Millisekunde.',
            whatIf: {
              question: 'Was passiert, wenn du statt `$E$1` nur `E$1` schreibst und die Formel nur nach *unten* ziehst?',
              answer: 'Beim reinen Runterziehen funktioniert `E$1` genauso gut, weil die Zeile `1` gesperrt ist. Sobald du aber nach rechts ziehst, würde `E` zu `F` – daher ist `$E$1` für einzelne Konstanten am sichersten!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'shortcut',
              mode: 'keys',
              afterBite: 1,
              level: 1,
              prompt: 'Du stehst in einer Formel auf dem Zellbezug `E1` und willst ihn blitzschnell in den absoluten Bezug `$E$1` umschalten. Welche Taste drückst du?',
              keys: ['F4'],
              context: 'Excel Formel-Editor',
              hints: ['Eine Funktionstaste im oberen Block (F1 bis F5).'],
              explain: 'F4 schaltet den Bezug direkt vor/am Cursor zyklisch durch: `E1` → `$E$1` → `E$1` → `$E1` → `E1`.',
            },
            {
              type: 'sheet',
              afterBite: 1,
              level: 2,
              prompt: 'Live-Sheet Währungsrechner: Rechne in `C2:C5` alle EUR-Preise mit dem festen Wechselkurs in `$E$1` (`0,95`) in CHF um. Tipp: Schreib `=B2*$E$1` in `C2` und zieh die Formel nach unten!',
              rows: [
                ['Produkt', 'Preis (EUR)', 'Preis (CHF)', 'Kurs CHF/EUR:', '0,95'],
                ['Rucksack', '80', '', '', ''],
                ['Trinkflasche', '20', '', '', ''],
                ['Powerbank', '40', '', '', ''],
                ['Kopfhörer', '120', '', '', ''],
              ],
              expect: {
                C2: '=B2*$E$1',
                C3: '=B3*$E$1',
                C4: '=B4*$E$1',
                C5: '=B5*$E$1',
              },
              hints: [
                'Setze in `C2` die Formel `=B2*$E$1` – das `$E$1` nagelt die Kurszelle fest.',
                'Ziehe `C2` (oder kopiere sie) in `C3`, `C4` und `C5`: `B2` wird automatisch zu `B3`, `B4`, `B5`.',
              ],
              explain: 'Mit `=B2*$E$1` entstehen exakt `76`, `19`, `38` und `114 CHF` – und eine einzige Änderung in `E1` aktualisiert alle vier Preise.',
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Lena berechnet in `C2:C4` die Mehrwertsteuer mit dem Steuersatz in `E1` (`0,19`), aber `C3` und `C4` liefern plötzlich `0 €`! Finde den Fehler.',
              steps: [
                'In `E1` steht der Steuersatz `0,19`; `E2` und `E3` sind leer.',
                'In `C2` schreibt Lena `=B2*E1` (Ergebnis stimmt!) und zieht die Formel bis `C4` herunter.',
                'In `C3` rechnet Excel jetzt `=B3*E2` (= `0`) und in `C4` `=B4*E3` (= `0`).',
              ],
              errorIndex: 1,
              fixes: [
                'In `C2` fehlt das `$` am Steuersatz: Mit `=B2*$E$1` bleibt `E1` beim Runterziehen festgenagelt!',
                'Sie muss `E2` und `E3` ebenfalls mit `0,19` füllen, weil Excel nur relative Bezüge kennt.',
                'Multiplikationen funktionieren nicht mit Dezimalzahlen unter `1`.',
              ],
              correctFix: 0,
              hints: ['Warum wandert `E1` beim Runterziehen in die leeren Zellen `E2` und `E3`?'],
              explain: 'Relative Bezüge wandern immer mit. Erst `$E$1` (oder `E$1`) fixiert die Steuersatz-Zelle für alle Zeilen.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jeden Zellbezug exakt seinem Verhalten beim Kopieren zu.',
              groups: ['Alles wandert mit', 'Nichts wandert mit', 'Nur Zeile wandert', 'Nur Spalte wandert'],
              items: [
                { text: 'B2', group: 0 },
                { text: '$B$2', group: 1 },
                { text: '$B2', group: 2 },
                { text: 'B$2', group: 3 },
                { text: '$A5', group: 2 },
                { text: 'D$1', group: 3 },
              ],
              hints: ['Schau genau, *wovor* das `$` steht: `$` vor Buchstabe = Spalte fest; `$` vor Zahl = Zeile fest.'],
              explain: 'Das `$` sperrt immer genau das Zeichen direkt dahinter: `$B2` sperrt Spalte `B` (Zeile frei), `B$2` sperrt Zeile `2` (Spalte frei).',
            },
            {
              type: 'sheet',
              level: 3,
              prompt: 'Boss-Mission 2D-Preismatrix: Berechne mit gemischten Bezügen den Gesamtpreis (`Stückpreis * Stückzahl`) für alle 9 Felder `C2:E4`! Tipp: Schreib in `C2` die Formel `=$B2*C$1` und fülle sie nach rechts und unten aus.',
              rows: [
                ['Artikel', 'Stückpreis (€)', '5', '10', '20'],
                ['Notizbuch', '6', '', '', ''],
                ['Füller', '12', '', '', ''],
                ['Kalender', '15', '', '', ''],
              ],
              expect: {
                C2: '=$B2*C$1',
                D2: '=$B2*D$1',
                E2: '=$B2*E$1',
                C3: '=$B3*C$1',
                D3: '=$B3*D$1',
                E3: '=$B3*E$1',
                C4: '=$B4*C$1',
                D4: '=$B4*D$1',
                E4: '=$B4*E$1',
              },
              hints: [
                'Die Stückpreise stehen immer in Spalte `B` → `$B2` (Spalte fix, Zeile frei).',
                'Die Stückzahlen (`5`, `10`, `20`) stehen immer in Zeile `1` → `C$1` (Spalte frei, Zeile fix).',
              ],
              explain: 'Eine einzige Master-Formel `=$B2*C$1` füllt die komplette Matrix: Notizbuch `30 / 60 / 120`, Füller `60 / 120 / 240`, Kalender `75 / 150 / 300 €`.',
            },
          ],
        }),
      },

      /* ---------- Lektion 3 ---------- */
      {
        id: 'sexc-l3',
        title: 'Kernfunktionen im Griff: SUMME, MITTELWERT, MIN, MAX & ANZAHL',
        goal: 'Die fünf wichtigsten Aggregatfunktionen mit Bereichsangaben (`B2:B10`) souverän anwenden und die Fallen bei leeren Zellen, Nullen und Text durchschauen.',
        set: makeSet('sexc-l3-set', now, {
          kind: 'software',
          topic: 'SUMME, MITTELWERT, MIN, MAX & ANZAHL',
          intro: 'Niemand tippt `=B2+B3+B4+…+B50` von Hand – mit fünf Kernfunktionen fasst du ganze Spalten und Datenblöcke in einem einzigen Ausdruck zusammen.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Quartals-Auswertung für zwei Filialen',
            role: 'Junior Controller',
            setting: 'Die Geschäftsleitung möchte aus den Monatsumsätzen der Filialen Nord & Süd sofort Gesamtsumme, Durchschnitt, Spitzenwert, Tiefstwert und die Anzahl gemeldeter Zahlen sehen.',
            goal: 'Alle fünf Kernfunktionen live im Tabellenblatt einsetzen und den Unterschied zwischen leerer Zelle und `0` sicher erkennen.',
          },
          commands: [
            { cmd: 'AutoSumme einfügen', shortcut: 'Alt+=', where: 'Start → Σ AutoSumme', desc: 'Schlägt automatisch `=SUMME(...)` für den angrenzenden Zahlenblock vor.' },
            { cmd: 'Bereich angeben (von–bis)', shortcut: 'B2:B10', where: 'Funktionsargument', desc: 'Der Doppelpunkt `:` fasst alle Zellen zwischen Start- und Endzelle zusammen.' },
            { cmd: 'Einzelne Argumente trennen', shortcut: ';', where: 'Deutsches Excel', desc: 'Das Semikolon `;` kombiniert getrennte Zellen oder Bereiche (`=SUMME(B2:B5;D2:D5)`).' },
          ],
          glossary: [
            { term: 'SUMME(Bereich)', def: 'Addiert alle Zahlen im angegebenen Bereich und ignoriert Text sowie leere Zellen.' },
            { term: 'MITTELWERT(Bereich)', def: 'Berechnet das arithmetische Mittel aller Zahlen; leere Zellen und Text zählen nicht mit, aber eine eingetragene `0` senkt den Schnitt!' },
            { term: 'MIN / MAX', def: 'Liefert den kleinsten bzw. größten Zahlenwert im Bereich – ideal für Best- und Worst-Case-Checks.' },
            { term: 'ANZAHL vs. ANZAHL2', def: '`ANZAHL` zählt ausschließlich Zellen mit **Zahlen** (inkl. Daten); `ANZAHL2` zählt **alle nicht-leeren** Zellen (auch Text).' },
          ],
          figures: [
            {
              caption: 'Die 5 Kernfunktionen auf einen Blick – und wie sie mit Text, leeren Zellen und Nullen umgehen.',
              diagram: {
                type: 'compare',
                title: 'Kernfunktionen & Sonderfälle',
                columns: [
                  { title: 'Rechnen', items: ['SUMME(B2:B5): Summe', 'MITTELWERT(B2:B5): Schnitt', 'Leere Zellen ignoriert'] },
                  { title: 'Extrema', items: ['MAX(B2:B5): Höchstwert', 'MIN(B2:B5): Tiefstwert', 'Zeigt Ausreißer sofort'] },
                  { title: 'Zählen & Falle', items: ['ANZAHL: nur Zahlen', 'ANZAHL2: alles ≠ leer', 'Achtung: 0 zählt mit!'] },
                ],
              },
            },
          ],
          hook: {
            title: 'Erst tippen: Welchen Durchschnitt liefert `=MITTELWERT(B2:B5)` bei den Werten `10`, `20`, *(leer)*, `30`?',
            text: 'In `B2` steht `10`, in `B3` steht `20`, `B4` ist komplett **leer** (fehlende Messung) und in `B5` steht `30`. Teilt Excel durch `3` oder durch `4`?',
            analogy: 'Wenn ein Läufer krankheitsbedingt gar nicht antritt (leer), rechnet man seine Zeit nicht als `0 Sekunden` in den Mannschaftsschnitt ein!',
            check: {
              type: 'choice',
              q: 'Welchen Wert liefert `=MITTELWERT(B2:B5)` für `10`, `20`, *(leer)*, `30`?',
              options: ['`15` (Summe 60 geteilt durch 4 Zellen)', '`20` (Summe 60 geteilt durch 3 Zahlen)', '`#WERT!` wegen der leeren Zelle'],
              correct: 1,
              why: '`MITTELWERT` ignoriert leere Zellen und Text vollständig und teilt `60 / 3 = 20`. Steht in `B4` dagegen eine `0`, teilt Excel durch `4` → `15`!',
            },
          },
          bites: [
            {
              title: '`SUMME` & der Unterschied zwischen `:` und `;`',
              text: 'Statt Zellen einzeln mit `+` aneinanderzuhängen, nutzt du **`=SUMME(B2:B10)`**. Der **Doppelpunkt `:`** bedeutet *von–bis* und schließt sogar neu dazwischen eingefügte Zeilen automatisch ein! Willst du zwei getrennte Blöcke addieren, trennt im deutschen Excel das **Semikolon `;`** die Argumente: **`=SUMME(B2:B5;D2:D5)`**. Tipp aus dem Alltag: Klick unter eine Zahlenreihe und drücke **`Alt+=`** (*AutoSumme*), dann tippt Excel die komplette `SUMME`-Formel von selbst ein.',
              analogy: 'Doppelpunkt `:` heißt „alle Häuser von Hausnummer 2 bis 10“; Semikolon `;` heißt „nur Haus 2 und Haus 10“.',
              pitfall: 'Verwechsle niemals `=SUMME(B2:B5)` (alle 4 Zellen `B2, B3, B4, B5`) mit `=SUMME(B2;B5)` (nur die zwei Zellen `B2` und `B5`)!',
              takeaway: '`:` umfasst einen zusammenhängenden Bereich; `;` trennt einzelne Zellen oder mehrere Bereiche.',
              check: {
                type: 'choice',
                q: 'Welche Zellen addiert die Formel `=SUMME(B2;B5)`?',
                options: [
                  'Alle vier Zellen `B2`, `B3`, `B4` und `B5`',
                  'Nur die beiden Zellen `B2` und `B5`',
                  'Nur `B3` und `B4`',
                ],
                correct: 1,
                why: 'Das Semikolon `;` trennt einzelne Argumente – für den kompletten Bereich brauchst du den Doppelpunkt `B2:B5`.',
              },
            },
            {
              title: '`MITTELWERT`, `MIN` & `MAX` – und die Null-Falle',
              text: 'Mit **`=MITTELWERT(B2:B10)`** bekommst du das arithmetische Mittel, mit **`=MAX(B2:B10)`** den Höchstwert und mit **`=MIN(B2:B10)`** den Tiefstwert. Alle drei Funktionen funktionieren auch über **2D-Bereiche** wie `=MAX(B2:C5)`! Entscheidend für saubere Daten: **Leere Zellen und Text werden ignoriert, eine eingetragene `0` zählt aber voll mit!** Fehlt ein Messwert oder war ein Mitarbeiter krank, lass die Zelle leer oder schreib `"krank"` – tippe niemals `0`, sonst stürzt dein `MITTELWERT` und dein `MIN` ab.',
              contrast: {
                myth: 'Eine leere Zelle und eine `0` bedeuten für `MITTELWERT` und `MIN` dasselbe.',
                reality: 'Eine leere Zelle wird übersprungen; eine `0` wird als echter Zahlenwert mitgezählt und zieht `MITTELWERT` und `MIN` nach unten!',
                why: 'Bei `100`, `200`, *(leer)* ist `MITTELWERT = 150` und `MIN = 100`. Bei `100`, `200`, `0` sinkt `MITTELWERT` auf `100` und `MIN` auf `0`.',
              },
              takeaway: '`MITTELWERT`, `MIN` und `MAX` ignorieren leere Zellen und Text – trage `0` nur ein, wenn der Wert wirklich null war!',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Trägst du für einen fehlenden Messwert versehentlich `0` statt einer leeren Zelle ein, sinkt der `MITTELWERT` der Spalte.',
                answer: true,
                why: 'Ja! Die `0` erhöht den Nenner um 1, trägt aber 0 zur Summe bei – der Schnitt wird verfälscht.',
              },
            },
            {
              title: '`ANZAHL` vs. `ANZAHL2` – Zahlen zählen vs. Einträge zählen',
              text: 'Willst du wissen, wie viele **Zahlenwerte** in einem Bereich vorliegen (z. B. abgegebene Punktzahlen oder gemeldete Umsätze), nimmst du **`=ANZAHL(B2:B10)`**. Text (wie `"krank"`, `"offen"`) und leere Zellen werden dabei ignoriert. Möchtest du stattdessen wissen, wie viele **Namen** oder überhaupt nicht-leere Zellen in einer Liste stehen, gibt es in Excel **`=ANZAHL2(A2:A10)`** (*COUNTA*) – sie zählt Zahlen *und* Text, nur wirklich leere Zellen bleiben außen vor.',
              analogy: '`ANZAHL` ist der Geldzähler (zählt nur echte Zahlen); `ANZAHL2` ist die Anwesenheitsliste (zählt jeden ausgefüllten Eintrag, auch Namen).',
              takeaway: '`ANZAHL` zählt ausschließlich Zahlen; `ANZAHL2` zählt alle nicht-leeren Zellen (Zahlen + Text).',
              check: {
                type: 'gap',
                prompt: 'In `B2:B6` stehen `12`, `"n/a"`, `18`, *(leer)*, `24`. Welchen Wert liefert `=ANZAHL(B2:B6)`?',
                answer: ['3'],
                options: ['3', '4', '5', '2'],
                why: '`ANZAHL` zählt nur echte Zahlen (`12`, `18`, `24` → `3`). `"n/a"` ist Text und wird ignoriert.',
              },
            },
          ],
          example: {
            problem: 'Für die 4 Quartale in `B2:B5` (`12000`, `15000`, `11000`, `18000`) sollen Jahressumme, Quartalsschnitt, Best- und Schwächstquartal berechnet werden.',
            steps: [
              'Jahressumme: `=SUMME(B2:B5)` → `56000`.',
              'Quartalsdurchschnitt: `=MITTELWERT(B2:B5)` → `14000`.',
              'Bestes und schwächstes Quartal: `=MAX(B2:B5)` → `18000` und `=MIN(B2:B5)` → `11000`.',
            ],
            answer: 'Mit vier kurzen Bereichsformeln entsteht ein vollständiges Quartals-Briefing, das bei jeder Korrektur sofort neu rechnet.',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'sheet',
              afterBite: 1,
              level: 1,
              prompt: 'Live-Sheet Quartalsreport: Berechne in `B6` die Gesamtsumme (`SUMME`), in `B7` den Durchschnitt (`MITTELWERT`), in `B8` das beste Quartal (`MAX`) und in `B9` das schwächste Quartal (`MIN`) über `B2:B5`.',
              rows: [
                ['Zeitraum', 'Umsatz (€)'],
                ['Q1', '12400'],
                ['Q2', '15600'],
                ['Q3', '11200'],
                ['Q4', '18800'],
                ['Jahressumme', ''],
                ['Durchschnitt', ''],
                ['Bestes Quartal', ''],
                ['Schwächstes Quartal', ''],
              ],
              expect: {
                B6: '=SUMME(B2:B5)',
                B7: '=MITTELWERT(B2:B5)',
                B8: '=MAX(B2:B5)',
                B9: '=MIN(B2:B5)',
              },
              hints: [
                'Nutze den Bereich `B2:B5` in allen vier Formeln.',
                'Die Funktionen heißen `SUMME`, `MITTELWERT`, `MAX` und `MIN`.',
              ],
              explain: 'Summe = `58.000 €`, Durchschnitt = `14.500 €`, Maximum = `18.800 €` (Q4), Minimum = `11.200 €` (Q3).',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 1,
              prompt: 'Ergänze die fehlenden Zeichen und Funktionsnamen zu Bereichen und Zählfunktionen.',
              text: 'Ein zusammenhängender Zellbereich wird mit {{1}} notiert (`B2:B10`), getrennte Argumente im deutschen Excel mit {{2}}. Während {{3}} nur Zahlen zählt, erfasst {{4}} alle nicht-leeren Zellen inklusive Text.',
              gaps: [[':', 'Doppelpunkt'], [';', 'Semikolon'], ['ANZAHL'], ['ANZAHL2']],
              distractors: ['SUMME', 'MITTELWERT'],
              hints: ['Denk an `B2:B10` vs. `B2;D2` sowie an die beiden Zählfunktionen mit und ohne `2`.'],
              explain: '`:` für Bereiche, `;` für Argument-Trennung, `ANZAHL` für Zahlen und `ANZAHL2` für alle ausgefüllten Zellen.',
            },
            {
              type: 'sheet',
              afterBite: 2,
              level: 2,
              prompt: 'Live-Sheet Klausur-Auswertung: Zwei Studierende fehlten (`krank` bzw. leere Zelle). Berechne in `B8` die Anzahl der **gewerteten** Teilnehmer (`ANZAHL`), in `B9` den fairen Punkteschnitt (`MITTELWERT`) und in `B10` die Bestpunktzahl (`MAX`) über `B2:B7`.',
              rows: [
                ['Name', 'Punkte'],
                ['Anna', '84'],
                ['Ben', 'krank'],
                ['Clara', '92'],
                ['David', ''],
                ['Eva', '76'],
                ['Felix', '88'],
                ['Gewertete Abgaben', ''],
                ['Durchschnitt', ''],
                ['Höchstpunktzahl', ''],
              ],
              expect: {
                B8: '=ANZAHL(B2:B7)',
                B9: '=MITTELWERT(B2:B7)',
                B10: '=MAX(B2:B7)',
              },
              hints: [
                '`=ANZAHL(B2:B7)` ignoriert automatisch `"krank"` und die leere Zelle bei David.',
                '`=MITTELWERT(B2:B7)` teilt die Summe `340` exakt durch die `4` gewerteten Zahlen.',
              ],
              explain: '4 gewertete Abgaben (`84, 92, 76, 88`), Durchschnitt = `85` Punkte, Bestwert = `92` Punkte.',
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'In einer Verkaufsstatistik für 4 Wochen war Filiale Süd in Woche 3 wegen Umbau geschlossen. Warum liegt der gemeldete Wochenschnitt plötzlich 25 % zu niedrig?',
              steps: [
                'Woche 1: `8000`, Woche 2: `10000`, Woche 4: `9000`.',
                'Für die Umbau-Woche 3 trägt der Kollege `0` in Zelle `B4` ein.',
                'Die Formel `=MITTELWERT(B2:B5)` meldet `6750 €` statt der echten `9000 €` pro geöffneter Woche.',
              ],
              errorIndex: 1,
              fixes: [
                'Die `0` in `B4` zählt als vierter Wert mit (`27000 / 4 = 6750`). Bleibt `B4` leer (oder Text `"Umbau"`), rechnet `MITTELWERT` korrekt `27000 / 3 = 9000`!',
                '`MITTELWERT` kann nur maximal 3 Zellen verarbeiten.',
                'Er hätte `=MIN(B2:B5)` statt `MITTELWERT` nehmen müssen.',
              ],
              correctFix: 0,
              hints: ['Wie behandelt `MITTELWERT` eine `0` im Vergleich zu einer leeren Zelle?'],
              explain: 'Eine eingetragene `0` wird voll mitgezählt; für fehlende/geschlossene Zeiträume bleibt die Zelle leer oder enthält einen Hinweistext.',
            },
            {
              type: 'sheet',
              level: 3,
              prompt: 'Boss-Mission Filialvergleich Nord & Süd: Berechne in `B6` und `C6` die Jahressumme je Filiale, in `B7` die Gesamtsumme **beider** Filialen über den 2D-Bereich `B2:C5`, in `B8` den höchsten Einzelmonat über beide Filialen (`MAX`) und in `B9` den niedrigsten Einzelmonat (`MIN`).',
              rows: [
                ['Quartal', 'Nord (€)', 'Süd (€)'],
                ['Q1', '24000', '19000'],
                ['Q2', '28000', '22000'],
                ['Q3', '26000', '25000'],
                ['Q4', '32000', '34000'],
                ['Summe je Filiale', '', ''],
                ['Gesamt Nord+Süd', '', ''],
                ['Top-Quartal gesamt', '', ''],
                ['Tiefst-Quartal gesamt', '', ''],
              ],
              expect: {
                B6: '=SUMME(B2:B5)',
                C6: '=SUMME(C2:C5)',
                B7: '=SUMME(B2:C5)',
                B8: '=MAX(B2:C5)',
                B9: '=MIN(B2:C5)',
              },
              hints: [
                'Auch 2D-Bereiche wie `B2:C5` funktionieren direkt in `SUMME`, `MAX` und `MIN`!',
                'Alternativ für `B7`: `=B6+C6` liefert denselben Wert `210000`.',
              ],
              explain: 'Nord = `110.000 €`, Süd = `100.000 €`, Gesamt = `210.000 €`, Top-Quartal = `34.000 €` (Süd Q4), Tiefstwert = `19.000 €` (Süd Q1).',
            },
          ],
        }),
      },

      /* ---------- Lektion 4 ---------- */
      {
        id: 'sexc-l4',
        title: 'Prozentrechnung, Anteile & Wachstumsraten',
        goal: 'Rabatte, MwSt.-Aufschläge, Umsatzanteile mit fixiertem Nenner (`=B2/$B$6`), prozentuale Veränderungen `(Neu-Alt)/Alt` und Zinseszins sicher im Live-Sheet berechnen.',
        set: makeSet('sexc-l4-set', now, {
          kind: 'software',
          topic: 'Prozente, Anteile, Wachstum & Zinseszins',
          intro: 'Kaum ein Report kommt ohne Prozente aus: Rabatt, Mehrwertsteuer, Marktanteil und Jahreswachstum folgen vier glasklaren Excel-Mustern.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Jahresbericht & Preiskalkulation fürs Sortiment',
            role: 'Business Analyst',
            setting: 'Vor dem Jahresgespräch braucht dein Team drei fertige Auswertungen: eine Rabatt-/MwSt.-Preisliste, die Umsatzanteile je Produktgruppe und die Wachstumsraten gegenüber dem Vorjahr.',
            goal: 'Prozente als Dezimalfaktoren denken, Anteile mit `$` fixieren und Wachstumsraten `(Neu-Alt)/Alt` im Live-Sheet fehlerfrei berechnen.',
          },
          commands: [
            { cmd: 'Prozentformat anwenden', shortcut: 'Ctrl+Shift+%', where: 'Start → Zahl → %', desc: 'Zeigt `0,25` als `25 %` an, ohne den gespeicherten Zahlenwert zu verändern.' },
            { cmd: 'Potenz-Operator (Zinseszins)', shortcut: '^', where: 'Formel', desc: 'Berechnet Potenzen wie `=B2*(1+B3)^B4` für mehrjähriges Wachstum.' },
          ],
          glossary: [
            { term: 'Prozentwert in Excel', def: 'Intern immer eine Dezimalzahl (`19 %` = `0,19`, `100 %` = `1`). Niemals zusätzlich durch `100` teilen, wenn die Zelle schon als `%` formatiert ist!' },
            { term: 'Umsatzanteil', def: 'Einzelwert geteilt durch die absolut fixierte Gesamtsumme (`=B2/$B$6`). Alle Anteile zusammen ergeben immer exakt `1` (`100 %`).' },
            { term: 'Wachstumsrate', def: 'Relative Veränderung vom alten zum neuen Wert: `=(Neu-Alt)/Alt` (oder `=Neu/Alt-1`).' },
            { term: 'Zinseszins-Formel', def: '`=Startkapital*(1+Zinssatz)^Jahre` – jährliche Gewinne werden im Folgejahr erneut mitverzinst.' },
          ],
          figures: [
            {
              caption: 'Prozentuales Wachstum über mehrere Jahre: Warum `(1+p)^n` (Zinseszins) viel steiler abhebt als lineares Wachstum.',
              diagram: {
                type: 'preset',
                preset: 'zinseszins',
                title: 'Zinseszins vs. Linearer Zins',
                highlight: 'exponentiell',
              },
            },
          ],
          hook: {
            title: 'Erst tippen: Ein Artikel kostet `100 €`, wird um `20 %` reduziert und danach wieder um `20 %` erhöht. Wo landest du?',
            text: 'Viele rechnen im Kopf `+20 %` und `-20 %` gegeneinander auf. Aber stimmt das wirklich?',
            analogy: 'Der zweite Prozentsatz wirkt auf einen *kleineren* Grundwert (`80 €` statt `100 €`) – deshalb holt er den Verlust nicht vollständig auf!',
            check: {
              type: 'choice',
              q: 'Was kostet ein `100 €`-Artikel nach `-20 %` Rabatt und anschließend `+20 %` Preiserhöhung?',
              options: ['Wieder exakt `100 €`', '`96 €`', '`104 €`'],
              correct: 1,
              why: '`100 × 0,80 = 80 €`, und `80 × 1,20 = 96 €`! Prozentuale Änderungen beziehen sich immer auf den *aktuellen* Ausgangswert.',
            },
          },
          bites: [
            {
              title: 'Wie Excel Prozente speichert: Rabatt & MwSt. in einem Schritt',
              text: 'In Excel ist **`15 %` exakt die Zahl `0,15`** – das `%`-Format multipliziert die Anzeige nur fürs Auge mit `100`. Deshalb rechnest du **niemals** `=B2*E1/100`, wenn in `E1` schon `15%` (also `0,15`) steht! Noch eleganter als zwei Zwischenschritte ist die **Faktor-Methode**:\n- **Rabatt abziehen:** `=B2*(1-$E$1)` (bei `10 %` Rabatt mal `0,90`)\n- **MwSt. aufschlagen:** `=C2*(1+$E$2)` (bei `19 %` MwSt. mal `1,19`)',
              analogy: 'Statt 10 % auszurechnen und mühsam abzuziehen, behältst du direkt die verbleibenden 90 % (`1 - 0,10`).',
              pitfall: 'Tippst du `19` in eine bereits als Prozent formatierte Zelle, macht Excel daraus `19 %` (`0,19`). Tippst du aber zuerst `19` und klickst *danach* auf `%`, wird daraus `1900 %`!',
              takeaway: 'Rabatt = `Wert*(1-Rabatt)`; Aufschlag/MwSt. = `Wert*(1+Satz)` — und das `%`-Format ist nur eine Anzeige von Dezimalzahlen (`0,19 = 19 %`).',
              check: {
                type: 'gap',
                prompt: 'In `B2` steht `200`, in `E1` steht `0,19` (19 % MwSt.). Mit welcher kurzen Formel erhältst du direkt den Bruttobetrag (`238`)? `=B2*(1+___)`',
                answer: ['$E$1', 'E1'],
                options: ['$E$1', '19', 'E1/100', '100'],
                why: '`200 * (1 + 0,19) = 238`. Mit `$E$1` lässt sich die Formel sofort für alle weiteren Zeilen runterziehen.',
              },
            },
            {
              title: 'Umsatzanteile (`=B2/$B$6`) – Teil durch fixiertes Ganzes',
              text: 'Um zu sehen, wie viel Prozent jede Produktgruppe zum Gesamtumsatz beiträgt, berechnest du zuerst die Gesamtsumme in `B6` (`=SUMME(B2:B5)`). Danach teilst du in Spalte `C` jeden Einzelwert durch diese **absolut gesperrte Gesamtsumme**: **`=B2/$B$6`** (und ziehst bis `C5` herunter). Als Qualitäts-Check summierst du in `C6` alle Anteile (`=SUMME(C2:C5)`) – dort muss immer exakt **`1`** (= `100 %`) stehen!',
              analogy: 'Ein Kuchen wird in 4 Stücke geschnitten: Jedes Stück geteilt durch den ganzen Kuchen ergibt seinen Anteil – alle Stücke zusammen ergeben wieder 1 ganzen Kuchen.',
              takeaway: 'Anteil = `=Einzelwert / $Gesamt$summe`; Kontrollsumme aller Anteile muss `1` (`100 %`) sein.',
              check: {
                type: 'choice',
                q: 'Was passiert, wenn du in `C2` versehentlich `=B2/B6` (ohne `$`) eingibst und in `C3` herunterziehst?',
                options: [
                  'Excel rechnet korrekt weiter mit `B6`',
                  'In `C3` steht `=B3/B7` – weil `B7` leer ist (`0`), erscheint `#DIV/0!`',
                  'Excel rundet den Anteil auf ganze Prozent',
                ],
                correct: 1,
                why: 'Ohne `$` wandert der Nenner in die leere Zelle `B7` – Division durch 0 führt sofort zu `#DIV/0!`.',
              },
            },
            {
              title: 'Wachstumsrate `(Neu-Alt)/Alt` & Zinseszins `(1+p)^n`',
              text: 'Wie stark ist der Umsatz von letztem Jahr (`Alt` in `B2`) auf dieses Jahr (`Neu` in `C2`) gewachsen? Die universelle Formel lautet **`=(C2-B2)/B2`** (gleichwertig zu `=C2/B2-1`). Wächst ein Wert um `+25 %`, steht dort `0,25`; schrumpft er um `-10 %`, steht dort `-0,1`. Achtung beim **Gesamtwachstum**: Niemals den Durchschnitt der Einzel-Wachstumsraten bilden, sondern immer **`=(Gesamt_Neu - Gesamt_Alt) / Gesamt_Alt`** rechnen! Und über mehrere Jahre `n` wächst Kapital mit Zinseszins nach **`=K0*(1+p)^n`**.',
              pitfall: 'Der klassische Nenner-Dreher: Teile die Veränderung `Neu - Alt` immer durch **`Alt`** (den Ausgangswert), niemals durch `Neu`!',
              takeaway: 'Wachstum = `=(Neu-Alt)/Alt` (immer durch *Alt* teilen!); über `n` Perioden wirkt der Zinseszins `*(1+p)^n`.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Steigt ein Umsatz von `80 €` (Alt) auf `100 €` (Neu), beträgt die Wachstumsrate `+25 %` (`0,25`), nicht `+20 %`.',
                answer: true,
                why: 'Genau! `(100 - 80) / 80 = 20 / 80 = 0,25 = +25 %`. Wer fälschlich durch `100` teilt, bekommt falsche `20 %`.',
              },
            },
          ],
          example: {
            problem: 'Der Umsatz einer Filiale steigt von `40.000 €` (`B2`) auf `50.000 €` (`C2`). Berechne die absolute Differenz und die prozentuale Wachstumsrate.',
            steps: [
              'Absolute Veränderung: `=C2-B2` → `+10.000 €`.',
              'Prozentuale Wachstumsrate (Differenz durch Vorjahr): `=(C2-B2)/B2` → `0,25` (`+25 %`).',
              'Kurzform zur Kontrolle: `=C2/B2-1` → `1,25 - 1 = 0,25` (identisch!).',
            ],
            answer: 'Die Filiale ist um `+10.000 €` bzw. `+25 %` gewachsen.',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'sheet',
              afterBite: 0,
              level: 1,
              prompt: 'Live-Sheet Rabatt & MwSt.: Berechne in `C2:C4` den rabattierten Nettopreis (`=B2*(1-$E$1)`) mit `10 %` Rabatt in `$E$1` und in `D2:D4` den Bruttopreis (`=C2*(1+$E$2)`) mit `19 %` MwSt. in `$E$2`.',
              rows: [
                ['Artikel', 'Listenpreis (€)', 'Nach Rabatt (€)', 'Brutto inkl. MwSt.', '10%'],
                ['Schreibtisch', '500', '', '', '19%'],
                ['Bürostuhl', '300', '', '', ''],
                ['Monitorarm', '100', '', '', ''],
              ],
              expect: {
                C2: '=B2*(1-$E$1)',
                C3: '=B3*(1-$E$1)',
                C4: '=B4*(1-$E$1)',
                D2: '=C2*(1+$E$2)',
                D3: '=C3*(1+$E$2)',
                D4: '=C4*(1+$E$2)',
              },
              hints: [
                'Rabatt steht in `$E$1` (`10%` = `0,1`), MwSt. steht in `$E$2` (`19%` = `0,19`).',
                'In `C2`: `=B2*(1-$E$1)` (ergibt `450`); in `D2`: `=C2*(1+$E$2)` (ergibt `535,5`).',
              ],
              explain: 'Nach 10 % Rabatt: `450 / 270 / 90 €`; inkl. 19 % MwSt.: `535,50 / 321,30 / 107,10 €`.',
            },
            {
              type: 'sheet',
              afterBite: 1,
              level: 2,
              prompt: 'Live-Sheet Umsatzanteile: Berechne in `B6` den Gesamtumsatz (`=SUMME(B2:B5)`), in `C2:C5` den jeweiligen Umsatzanteil (`=B2/$B$6`) und in `C6` die Kontrollsumme aller Anteile (`=SUMME(C2:C5)`).',
              rows: [
                ['Produktgruppe', 'Umsatz (€)', 'Anteil (Dezimal)'],
                ['Laptops', '50000', ''],
                ['Monitore', '25000', ''],
                ['Zubehör', '15000', ''],
                ['Service', '10000', ''],
                ['Gesamt', '', ''],
              ],
              expect: {
                B6: '=SUMME(B2:B5)',
                C2: '=B2/$B$6',
                C3: '=B3/$B$6',
                C4: '=B4/$B$6',
                C5: '=B5/$B$6',
                C6: '=SUMME(C2:C5)',
              },
              hints: [
                'Erst `B6` berechnen: `=SUMME(B2:B5)` → `100000`.',
                'In `C2` `=B2/$B$6` eingeben und bis `C5` runterziehen; in `C6` `=SUMME(C2:C5)` ergibt exakt `1` (`100 %`).',
              ],
              explain: 'Anteile: `0,5` (50 %), `0,25` (25 %), `0,15` (15 %), `0,1` (10 %) — Summe exakt `1` (`100 %`).',
            },
            {
              type: 'estimate',
              afterBite: 2,
              level: 2,
              prompt: 'Zinseszins-Gefühl: Du legst `10.000 €` für `10 Jahre` zu `8 %` Jahreszins an (`=10000*(1+0,08)^10`). Bei welchem Endbetrag (in €) landest du ungefähr?',
              min: 10000,
              max: 35000,
              step: 500,
              unit: '€',
              answer: 21589,
              tolerance: 1500,
              hints: ['Linear wären es `18.000 €` (+80 %). Durch den Zinseszins entsteht deutlich mehr (72er-Regel: `72/8 ≈ 9 Jahre` zum Verdoppeln!).'],
              explain: '`10.000 × 1,08^10 ≈ 21.589 €` – mehr als doppelt so viel wie das Startkapital!',
            },
            {
              type: 'calc',
              level: 2,
              problem: 'Ein Produktpreis sinkt zuerst um `20 %` (`*0,8`) und steigt im Folgemonat wieder um `20 %` (`*1,2`). Wie verhält sich der neue Preis zum ursprünglichen Ausgangspreis?',
              answer: {
                type: 'choice',
                value: 'Er liegt 4 % unter dem Ausgangspreis (bei 96 %)',
                options: [
                  'Er ist wieder exakt identisch (100 %)',
                  'Er liegt 4 % unter dem Ausgangspreis (bei 96 %)',
                  'Er liegt 4 % über dem Ausgangspreis (bei 104 %)',
                  'Das hängt vom absoluten Eurobetrag ab',
                ],
              },
              hints: ['Rechne `0,8 * 1,2` – unabhängig vom Startpreis!'],
              steps: ['`1 × 0,80 × 1,20 = 0,96` → exakt `96 %` des Startpreises (also `-4 %`).'],
            },
            {
              type: 'sheet',
              level: 3,
              prompt: 'Boss-Mission Jahresvergleich: Berechne in `D2:D5` die prozentuale Wachstumsrate jeder Filiale (`=(C2-B2)/B2`), in `B6` und `C6` die Gesamtumsätze beider Jahre und in `D6` die echte Gesamtwachstumsrate (`=(C6-B6)/B6`).',
              rows: [
                ['Filiale', 'Vorjahr (€)', 'Aktuell (€)', 'Wachstum (Dez.)'],
                ['Berlin', '40000', '50000', ''],
                ['München', '50000', '45000', ''],
                ['Hamburg', '20000', '24000', ''],
                ['Köln', '10000', '13000', ''],
                ['Gesamt', '', '', ''],
              ],
              expect: {
                D2: '=(C2-B2)/B2',
                D3: '=(C3-B3)/B3',
                D4: '=(C4-B4)/B4',
                D5: '=(C5-B5)/B5',
                B6: '=SUMME(B2:B5)',
                C6: '=SUMME(C2:C5)',
                D6: '=(C6-B6)/B6',
              },
              hints: [
                'Wachstumsrate je Zeile: `=(C2-B2)/B2` (Achtung: Klammern setzen und durch Vorjahr `B2` teilen!).',
                'In `D6` niemals `MITTELWERT(D2:D5)` nehmen, sondern `=(C6-B6)/B6` über die Gesamtsummen!',
              ],
              explain: 'Berlin `+25 %`, München `-10 %`, Hamburg `+20 %`, Köln `+30 %`. Gesamt: `120.000 € → 132.000 €`, echtes Gesamtwachstum = `+10 %` (`0,1`).',
            },
          ],
        }),
      },
    ],
    test: makeSet('sexc-st1-test', now, {
      kind: 'software',
      topic: 'Stufentest Stufe 1: Arbeitsblatt, Bezüge & Basisformeln',
      intro: '5 praxisnahe Prüfungsaufgaben zu Formel-Logik, `$`-Bezügen, Kernfunktionen und Prozentrechnung.',
      labs: [],
      tasks: [
        {
          type: 'sheet',
          prompt: 'Monatsbudget-Check: Berechne in `B6` die Summe aller Ausgaben (`=SUMME(B2:B5)`), in `C2:C5` den Anteil jeder Kategorie am Gesamtbudget (`=B2/$B$6`), in `B7` den Überschuss (`Einkommen B1 - Ausgaben B6` — Achtung: Einkommen steht in `C1`!) und in `C7` die Sparquote (`=B7/C1`).',
          rows: [
            ['Kategorie', 'Betrag (€)', '2500'],
            ['Miete', '900', ''],
            ['Lebensmittel', '450', ''],
            ['Mobilität', '250', ''],
            ['Freizeit', '400', ''],
            ['Summe Ausgaben', '', ''],
            ['Überschuss / Sparquote', '', ''],
          ],
          expect: {
            B6: '=SUMME(B2:B5)',
            C2: '=B2/$B$6',
            C3: '=B3/$B$6',
            C4: '=B4/$B$6',
            C5: '=B5/$B$6',
            B7: '=C1-B6',
            C7: '=B7/C1',
          },
          hints: [
            'In `C1` steht das Monats-Einkommen (`2500`). Summe der Ausgaben in `B6`: `=SUMME(B2:B5)` (= `2000`).',
            'Anteile in `C2:C5`: `=B2/$B$6`. Überschuss `B7 = C1-B6` (`500`), Sparquote `C7 = B7/C1` (`0,2` = `20 %`).',
          ],
          explain: 'Ausgaben `2.000 €` (Miete 45 %, Lebensmittel 22,5 %, Mobilität 12,5 %, Freizeit 20 %), Überschuss `500 €`, Sparquote `20 %` (`0,2`).',
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Preiskalkulation mit festem Rabattsatz in Zelle `E1` (`0,15`).',
          steps: [
            'In `B2:B5` stehen vier Nettopreise; in `E1` steht der Rabattsatz `0,15`.',
            'In `C2` wird `=B2*(1-E1)` eingegeben und bis `C5` nach unten gezogen.',
            'Ab `C3` wird überhaupt kein Rabatt mehr abgezogen (`C3` zeigt denselben Wert wie `B3`).',
          ],
          errorIndex: 1,
          fixes: [
            'Die Rabattzelle `E1` muss absolut gesperrt werden (`=B2*(1-$E$1)`), sonst rutscht sie beim Runterziehen auf die leeren Zellen `E2:E4` (= `0`).',
            'Rabatt wird mit `+` statt `-` gerechnet.',
            'Man muss `SUMME(B2*(1-E1))` verwenden.',
          ],
          correctFix: 0,
          hints: ['Was passiert mit `E1`, wenn man `C2` nach unten zieht?'],
          explain: 'Ohne `$` wandert `E1` in leere Zellen (`0`), sodass `1 - 0 = 1` entsteht und kein Rabatt abgezogen wird.',
        },
        {
          type: 'shortcut',
          mode: 'keys',
          prompt: 'Mit welcher Taste schaltest du im Formel-Editor zwischen relativ (`B2`), absolut (`$B$2`) und gemischt (`B$2`, `$B2`) um?',
          keys: ['F4'],
          context: 'Excel Formel-Editor',
          hints: ['Funktionstaste F4.'],
          explain: 'F4 schaltet den `$`-Status des Zellbezugs am Cursor Schritt für Schritt durch.',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Stufe 1 stimmen? (Wähle alle zutreffenden)',
          options: [
            'Einheiten wie `€` oder `kg` sollten nicht von Hand in die Zahl getippt, sondern über Spaltenkopf oder Zahlenformat dargestellt werden.',
            '`=MITTELWERT(B2:B6)` zählt eine eingetragene `0` mit, ignoriert aber leere Zellen.',
            '`=SUMME(B2;B6)` addiert alle fünf Zellen von `B2` bis `B6`.',
            'Die Wachstumsrate von `Alt` (`B2`) nach `Neu` (`C2`) lautet `=(C2-B2)/B2`.',
          ],
          correct: [0, 1, 3],
          hints: ['Prüfe Aussage 3 genau: Steht dort ein Doppelpunkt `:` oder ein Semikolon `;`?'],
          explain: '`;` trennt nur zwei Einzelzellen (`B2` und `B6`); für den ganzen Bereich braucht man `:`. Die anderen drei Aussagen sind zentral richtig.',
        },
        makeLabelTask(
          'Beschrifte die vier Schritte von der leeren Zelle bis zur geprüften Formel.',
          formulaOrderDiagram,
          [0, 1, 2, 3],
          ['Erst `=`, dann Zellbezüge statt fester Zahlen, dann Klammer-Logik, zum Schluss bestätigen & prüfen.'],
          'Jede professionelle Excel-Formel folgt diesem sauberen Vier-Schritt-Muster.',
        ),
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 1: Monats-Cockpit für das Café „Bohne & Blatt“',
      brief: 'Entwirf die komplette Formelstruktur für ein einseitiges Monats-Cockpit (Spalten `A:E`, Zeilen `1:8`), das Umsätze von 4 Produktgruppen (Kaffee, Gebäck, Kaltgetränke, Bohnen-Verkauf) auswertet, Umsatzanteile berechnet, mit dem Vorjahr vergleicht und die MwSt.-Bruttopreise anhand eines zentralen Steuersatzes ausgibt.',
      steps: [
        'Tabellen-Layout festlegen: Spalte `A` = Produktgruppe, `B` = Vorjahr Netto (€), `C` = Aktuell Netto (€), `D` = Umsatzanteil Aktuell, `E` = Wachstum vs. Vorjahr. Zentraler MwSt.-Satz (`19%`) in Zelle `G1`.',
        'Summen- & KPI-Zeilen notieren: `B6` und `C6` mit `=SUMME(...)`, dazu `MAX`, `MIN` und `MITTELWERT` über die 4 Produktgruppen.',
        'Umsatzanteile in `D2:D5` mit absolutem Nenner (`=C2/$C$6`) sowie Kontrollsumme `D6` (`=SUMME(D2:D5)`) angeben.',
        'Wachstumsraten in `E2:E5` (`=(C2-B2)/B2`) und echtes Gesamtwachstum in `E6` (`=(C6-B6)/B6`) plus eine Brutto-Spalte mit `=C2*(1+$G$1)` definieren.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Saubere Trennung von reinen Zahlen, Spaltenköpfen mit Einheit und zentraler Parameterzelle (`$G$1`)', points: 2 },
        { criterion: 'Korrekte Nutzung von `SUMME`, `MITTELWERT`, `MIN`, `MAX` mit Bereichs-Doppelpunkt `:`', points: 3 },
        { criterion: 'Fehlerfreie absolute `$`-Bezüge für Umsatzanteile (`=C2/$C$6`) und MwSt.-Aufschlag (`*(1+$G$1)`)', points: 3 },
        { criterion: 'Korrekte Wachstumsformel `=(C2-B2)/B2` und Gesamtwachstum über Summen statt Mittelwert der Prozente', points: 2 },
      ],
      starter:
        '1. Tabellenaufbau (Spalten A–F + Parameterzelle G1):\n...\n\n2. Summen & Kernfunktionen (B6, C6, MAX, MIN, MITTELWERT):\n...\n\n3. Umsatzanteile (D2:D5 & Kontrolle D6):\n...\n\n4. Wachstum (E2:E5 & Gesamtwachstum E6) + Brutto (F2:F5):\n...',
      solution:
        '1. Aufbau: A1="Produktgruppe", B1="Vorjahr (€)", C1="Aktuell (€)", D1="Anteil", E1="Wachstum", F1="Brutto (€)"; G1="19%" (0,19).\n2. Summen/KPIs: B6 `=SUMME(B2:B5)`, C6 `=SUMME(C2:C5)`, C7 (Schnitt) `=MITTELWERT(C2:C5)`, C8 (Top) `=MAX(C2:C5)`, C9 (Tiefst) `=MIN(C2:C5)`.\n3. Anteile: D2 `=C2/$C$6` (runterziehen bis D5); Kontrolle D6 `=SUMME(D2:D5)` (= 1 bzw. 100 %).\n4. Wachstum & Brutto: E2 `=(C2-B2)/B2` (bis E5); echtes Gesamtwachstum E6 `=(C6-B6)/B6` (nicht MITTELWERT!); Brutto F2 `=C2*(1+$G$1)` (bis F5).',
    },
  };

  /* ==========================================================================
     STUFE 2: LOGIK, BEDINGUNGEN & INTELLIGENTE AUSWERTUNGEN (`sexc-st2`)
     ========================================================================== */

  const s2: Stage = {
    id: 'sexc-st2',
    name: 'Stufe 2: Logik, Bedingungen & intelligente Auswertungen',
    goal: 'Entscheidungslogik mit `WENN`, `UND`, `ODER` und `WENNS` sicher bauen, bedingt mit `SUMMEWENN(S)`, `ZÄHLENWENN(S)` und `MITTELWERTWENN(S)` auswerten, alle Excel-Fehlerwerte mit `WENNFEHLER` meistern und gewichtete Kennzahlen- & Break-even-Tabellen im Live-Sheet berechnen.',
    sheet: `# Excel Stufe 2 – Spickzettel: Logik, Bedingungen & Kennzahlen

- **Entscheidungslogik (\`WENN\`, \`UND\`, \`ODER\`, \`WENNS\`):**
  - Grundform: \`=WENN(Prüfung; Dann_Wert; Sonst_Wert)\` — Texte immer in **doppelten Anführungszeichen** (\`"Bonus"\`), Zahlen ohne (\`500\`).
  - **Kombinieren:** \`=WENN(UND(B2>=10000; C2>=1); "Bonus"; "Standard")\` — bei \`UND\` müssen **alle**, bei \`ODER\` mindestens **eine** Bedingung wahr sein.
  - **Jede Bedingung vollständig schreiben:** \`UND(A2>=10; A2<=20)\` (niemals \`10<=A2<=20\`!).
  - **Staffeln mit \`WENNS\` (Excel 2019+/365):** \`=WENNS(B2>=20000; "Gold"; B2>=10000; "Silber"; WAHR; "Basis")\` — **immer von der strengsten (höchsten) zur schwächsten Schwelle** prüfen, da Excel beim ersten Treffer stoppt!
- **Bedingtes Rechnen (\`...WENN\` vs. \`...WENNS\`):**
  - \`=ZÄHLENWENN(A2:A20; "Nord")\` · \`=SUMMEWENN(A2:A20; "Nord"; C2:C20)\` (1 Kriterium; Summenbereich steht **hinten**).
  - \`=SUMMEWENNS(C2:C20; A2:A20; "Nord"; B2:B20; ">500")\` (mehrere Kriterien; **Summenbereich steht ZUERST!** Analog \`MITTELWERTWENNS\`).
  - \`=ZÄHLENWENNS(A2:A20; "Nord"; B2:B20; ">500")\` — alle Bereichs-Argumente müssen exakt **gleich lang** sein!
  - **Kriterien-Syntax:** Operatoren stehen in Anführungszeichen (\`">500"\`, \`"<>storniert"\`); mit Zellbezug über \`&\` verbinden: \`">"&E1\`. Wildcards: \`*\` (beliebig viele Zeichen), \`?\` (genau 1 Zeichen).
- **Die 5 wichtigsten Fehlerwerte & \`WENNFEHLER\`:**
  - \`#DIV/0!\`: Division durch \`0\` oder leere Zelle.
  - \`#WERT!\`: Falscher Datentyp (z. B. Zahl + Text \`"12 €"\`).
  - \`#NAME?\`: Tippfehler im Funktionsnamen (\`=SUME(...)\`) oder vergessene Anführungszeichen um Text.
  - \`#BEZUG!\`: Gelöschte Zelle/Spalte, auf die eine Formel zeigte.
  - \`#NV\`: Suchwert nicht gefunden (typisch bei \`SVERWEIS\` / \`XVERWEIS\`).
  - \`=WENNFEHLER(Formel; Ersatzwert)\` fängt erwartete Fälle (z. B. \`0\` Stück) sauber ab — **erst Ursache prüfen**, nicht echte Bugs wegpinseln!
- **Gewichteter Durchschnitt & Break-even:**
  - **Gewichteter Schnitt:** \`=SUMME(Wert*Gewicht) / SUMME(Gewicht)\` (z. B. Note × ECTS / Summe ECTS; Gesamtumsatz / Gesamtmenge).
  - **Stück-Deckungsbeitrag:** \`db = Preis − variable Stückkosten\`
  - **Marge (DB-Quote):** \`=(Preis - varKosten) / Preis\`
  - **Break-even-Menge:** \`=Fixkosten / Stück_DB\``,
    lessons: [
      /* ---------- Lektion 5 ---------- */
      {
        id: 'sexc-l5',
        title: 'Logik mit WENN, UND, ODER & WENNS',
        goal: 'Verzweigungen, kombinierte Bedingungen (`UND`/`ODER`) und mehrstufige Bonus-Staffeln mit `WENNS` ohne Reihenfolge-Fehler entwerfen und Zielerreichungen im Live-Sheet berechnen.',
        set: makeSet('sexc-l5-set', now, {
          kind: 'software',
          topic: 'WENN, UND, ODER & WENNS',
          intro: 'Sobald deine Tabelle selbst entscheiden soll – „Bonus ja oder nein?“, „Gold, Silber oder Basis?“ –, betrittst du mit `WENN` die Welt der Excel-Logik.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Das fehlerhafte Vertriebs-Bonusmodell',
            role: 'Sales-Operations-Analyst',
            setting: 'Das Vertriebsteam beklagt sich: Trotz Top-Umsätzen erhalten selbst Spitzenverkäufer über 20.000 € nur den kleinen Silber-Bonus. In der verschachtelten `WENN`-Formel steckt ein Logik-Bug!',
            goal: '`WENN`, `UND`, `ODER` und `WENNS` sicher konstruieren, den Schwellenwert-Bug entlarven und den Zielerreichungs-Rechner live prüfen.',
          },
          commands: [
            { cmd: 'Einfache Verzweigung', shortcut: '=WENN(Prüfung; Dann; Sonst)', where: 'Formel', desc: 'Gibt je nach Wahrheitswert der Prüfung den ersten oder zweiten Ausdruck zurück.' },
            { cmd: 'Mehrstufige Staffel (modern)', shortcut: '=WENNS(Bed1; Wert1; Bed2; Wert2; WAHR; Standard)', where: 'Excel 2019 / 365', desc: 'Ersetzt tief verschachtelte WENN-Klammern durch eine lesbare Liste.' },
          ],
          glossary: [
            { term: 'WENN(Prüfung; Dann; Sonst)', def: 'Prüft eine Bedingung (`WAHR` oder `FALSCH`) und liefert entweder den Dann-Wert oder den Sonst-Wert.' },
            { term: 'UND(...) / ODER(...)', def: '`UND` verlangt, dass *alle* Bedingungen wahr sind; `ODER` reicht bereits *eine* wahre Bedingung.' },
            { term: 'WENNS(...)', def: 'Prüft mehrere Bedingung-Wert-Paare der Reihe nach und stoppt beim **ersten** wahren Treffer.' },
            { term: 'Short-Circuit-Reihenfolge', def: 'Weil `WENN`/`WENNS` beim ersten Treffer abbrechen, müssen Staffeln bei `>=` immer von groß nach klein geordnet sein.' },
          ],
          figures: [
            {
              caption: 'Entscheidungsbaum für eine zweistufige Bonus-Staffel: immer zuerst die strengste Schwelle prüfen!',
              diagram: {
                type: 'decision',
                title: 'Bonus-Staffel prüfen',
                question: 'Umsatz >= 20.000 €?',
                yes: 'Gold-Bonus (10 %)',
                no: {
                  question: 'Umsatz >= 10.000 €?',
                  yes: 'Silber-Bonus (5 %)',
                  no: 'Kein Bonus (0 %)',
                },
              },
            },
          ],
          hook: {
            title: 'Erst tippen: Welchen Status bekommt Anna mit `25.000 €` Umsatz in dieser Formel?',
            text: 'Ein Kollege schreibt:\n`=WENN(B2>=10000; "Silber"; WENN(B2>=20000; "Gold"; "Basis"))`\nIn `B2` steht `25000`. Was gibt Excel für Anna aus?',
            analogy: 'Wie eine Sicherheitskontrolle mit zwei Türen: Wer schon durch die erste Tür „ab 10.000 €“ geschickt wird, erreicht die zweite Tür „ab 20.000 €“ niemals!',
            check: {
              type: 'choice',
              q: 'Was liefert `=WENN(B2>=10000; "Silber"; WENN(B2>=20000; "Gold"; "Basis"))` für `B2 = 25000`?',
              options: ['`"Gold"`', '`"Silber"`', '`#WERT!`'],
              correct: 1,
              why: '`25000 >= 10000` ist sofort `WAHR`! Excel liefert `"Silber"` und prüft den inneren `WENN`-Zweig gar nicht mehr.',
            },
          },
          bites: [
            {
              title: 'Anatomie von `=WENN(Prüfung; Dann_Wert; Sonst_Wert)`',
              text: 'Die `WENN`-Funktion hat genau drei Teile, getrennt durch Semikola `;`:\n1. **Prüfung:** ein Vergleich wie `B2>=1000`, `C2="Bezahlt"` oder `D2<>0` (ungleich `0`).\n2. **Dann_Wert:** was erscheint, wenn die Prüfung `WAHR` ist.\n3. **Sonst_Wert:** was erscheint, wenn sie `FALSCH` ist.\n**Wichtig:** Text-Ausgaben stehen immer in **doppelten Anführungszeichen** (`"Bonus"`), Zahlen (`500`) und Berechnungen (`B2*0,05`) dagegen **ohne** Anführungszeichen!',
              analogy: 'Wie ein Bahnschalter: Wenn Bedingung erfüllt → Gleis links (`Dann_Wert`), sonst → Gleis rechts (`Sonst_Wert`).',
              pitfall: 'Schreibst du `"500"` mit Anführungszeichen statt `500`, gibt `WENN` Text zurück – spätere `SUMME`-Formeln ignorieren diese Zelle dann stumm!',
              takeaway: '`=WENN(Prüfung; Dann; Sonst)` – Texte in `"..."`, Zahlen & Formeln ohne Anführungszeichen, Teile durch `;` getrennt.',
              check: {
                type: 'choice',
                q: 'Welche Formel berechnet sauber `5 %` Provision als rechenfähige Zahl, wenn der Umsatz in `B2` mindestens `10.000` beträgt (sonst `0`)?',
                options: [
                  '`=WENN(B2>=10000; "B2*0,05"; "0")`',
                  '`=WENN(B2>=10000; B2*0,05; 0)`',
                  '`=WENN(B2>=10000, B2*0,05, 0)`',
                ],
                correct: 1,
                why: 'Im deutschen Excel trennt `;` die Argumente, und Formeln/Zahlen stehen ohne Anführungszeichen.',
              },
            },
            {
              title: '`UND` & `ODER` – Bedingungen sauber kombinieren',
              text: 'Oft reicht eine einzelne Bedingung nicht: „Bonus nur, wenn Umsatz `>= 10.000` **UND** mindestens `10` Abschlüsse!“ In Excel schreibst du `UND` und `ODER` **vor** die Bedingungen in Klammern:\n- **`=WENN(UND(B2>=10000; C2>=10); "Bonus"; "Standard")`** (beide nötig)\n- **`=WENN(ODER(A2="VIP"; B2>=25000); "Express"; "Normal")`** (eine genügt)\nBeachte: Jede Einzelbedingung muss **vollständig** sein – prüfe eine Spanne also als `UND(B2>=10; B2<=20)`, niemals mathematisch verkürzt als `10<=B2<=20`!',
              analogy: '`UND` ist ein Tresor mit zwei Schlüsseln (beide müssen drehen); `ODER` ist ein Drehkreuz, das entweder Ticket *oder* Ausweis akzeptiert.',
              pitfall: 'In Excel funktioniert `A2="Nord" UND B2>500` **nicht**! `UND(...)` und `ODER(...)` sind Funktionen mit Klammern: `UND(A2="Nord"; B2>500)`.',
              takeaway: '`UND(Bed1; Bed2)` = alle wahr; `ODER(Bed1; Bed2)` = mindestens eine wahr – jede Bedingung vollständig ausschreiben.',
              check: {
                type: 'tf',
                statement: 'Für `B2 = 12000` und `C2 = 4` liefert `ODER(B2>=10000; C2>=10)` den Wert `WAHR`, während `UND(B2>=10000; C2>=10)` `FALSCH` ergibt.',
                answer: true,
                why: 'Die erste Bedingung (`12000>=10000`) ist wahr, die zweite (`4>=10`) falsch: für `ODER` reicht eine, für `UND` fehlen beide.',
              },
            },
            {
              title: 'Bonus-Staffeln ohne Klammer-Chaos: `WENNS` & Schwellen-Reihenfolge',
              text: 'Bei drei oder mehr Stufen werden verschachtelte `WENN(…; WENN(…; WENN(…)))`-Ketten schnell unlesbar. Seit Excel 2019/365 löst **`WENNS`** das viel sauberer als flache Paar-Liste:\n`=WENNS(B2>=20000; "Gold"; B2>=10000; "Silber"; WAHR; "Basis")`\nDas letzte Paar `WAHR; "Basis"` dient als Auffangnetz (*Sonst-Fall*), damit kein `#NV` erscheint. Egal ob verschachteltes `WENN` oder `WENNS`: **Prüfe bei `>=` immer von groß nach klein** (`>=20000` vor `>=10000`), weil Excel beim allerersten Treffer sofort abbricht!',
              contrast: {
                myth: 'Die Reihenfolge der Bedingungen in `WENNS` ist egal, weil Excel die am besten passende Stufe heraussucht.',
                reality: 'Excel wertet `WENNS` stur von links nach rechts aus und stoppt beim **ersten** `WAHR` – eine zu frühe kleine Schwelle schluckt alle größeren Werte!',
                why: 'Darum bei `>=` immer absteigend (`>=20000`, dann `>=10000`), bei `<` immer aufsteigend (`<50`, dann `<100`) ordnen.',
              },
              takeaway: '`WENNS` ersetzt verschachtelte `WENN`-Ketten; am Ende `WAHR; Standardwert` anhängen und Schwellen streng geordnet prüfen.',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Welchen Wahrheitswert schreibst du in `=WENNS(B2>=20000; "Gold"; B2>=10000; "Silber"; ___; "Basis")` als Auffangnetz für alle übrigen Fälle?',
                answer: ['WAHR', 'TRUE'],
                options: ['WAHR', 'FALSCH', 'SONST', '0'],
                why: '`WAHR` trifft immer zu, wenn keine frühere Bedingung gegriffen hat – so entsteht der saubere Sonst-Zweig.',
              },
            },
          ],
          example: {
            problem: 'Ein Mitarbeiter bekommt `"Top"`, wenn sein Umsatz in `B2` mindestens `15.000 €` UND seine Zielerreichung in `D2` mindestens `1,0` (`100 %`) beträgt; `"Gut"` ab `10.000 €`; sonst `"Ausbau"`.',
            steps: [
              'Strengste Bedingung zuerst formulieren: `UND(B2>=15000; D2>=1)` → `"Top"`.',
              'Zweite Stufe direkt dahinter: `B2>=10000` → `"Gut"`.',
              'Auffangnetz mit `WAHR` anhängen: `WAHR` → `"Ausbau"`.',
            ],
            code: '=WENNS(\n  UND(B2>=15000; D2>=1); "Top";\n  B2>=10000; "Gut";\n  WAHR; "Ausbau"\n)',
            answer: 'Klar lesbar ohne Klammer-Pyramide – bei `B2 = 16000` und `D2 = 1,1` erscheint `"Top"`, bei `B2 = 16000` und `D2 = 0,9` greift erst Stufe 2 (`"Gut"`).',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'cloze',
              afterBite: 1,
              level: 1,
              prompt: 'Vervollständige die kombinierte Bonus-Formel: Ein Mitarbeiter erhält `"Bonus"`, wenn Umsatz (`B2`) mindestens `10000` UND Kundenzahl (`C2`) mindestens `5` ist – sonst `"Standard"`.',
              text: '={{1}}({{2}}(B2>=10000; C2>=5); {{3}}; "Standard")',
              gaps: [['WENN'], ['UND'], ['"Bonus"']],
              distractors: ['ODER', 'Bonus'],
              hints: ['Außen `WENN`, innen `UND`, und Textausgaben immer in doppelten Anführungszeichen!'],
              explain: '`=WENN(UND(B2>=10000; C2>=5); "Bonus"; "Standard")` prüft beide Kriterien zugleich.',
            },
            {
              type: 'trace',
              afterBite: 2,
              level: 2,
              prompt: 'Verfolge die Auswertung dieser `WENNS`-Bonusstaffel für `umsatz = 14000` und `abschluesse = 12` Schritt für Schritt.',
              lang: 'excel',
              code: '1: =WENNS(\n2:   umsatz >= 20000; "Gold";\n3:   UND(umsatz >= 12000; abschluesse >= 10); "Silber";\n4:   umsatz >= 8000; "Bronze";\n5:   WAHR; "Basis"\n6: )',
              steps: [
                { line: 2, vars: { umsatz: 14000, abschluesse: 12, pruefung: 'FALSCH', ergebnis: 'offen' }, note: '14000 >= 20000 ist FALSCH → weiter zu Zeile 3.' },
                { line: 3, vars: { umsatz: 14000, abschluesse: 12, pruefung: 'WAHR', ergebnis: 'Silber' }, note: '14000 >= 12000 (WAHR) UND 12 >= 10 (WAHR) → Treffer "Silber"! Stopp.' },
                { line: 6, vars: { umsatz: 14000, abschluesse: 12, pruefung: 'beendet', ergebnis: 'Silber' }, note: 'WENNS gibt "Silber" zurück; Zeile 4 & 5 werden nie ausgeführt.' },
              ],
              checkpoints: [
                { stepIndex: 0, ask: 'nextLine', expected: '3', options: ['3', '4', '6'] },
                { stepIndex: 1, ask: 'varValue', varName: 'ergebnis', expected: 'Silber', options: ['Gold', 'Silber', 'Bronze', 'Basis'] },
              ],
              hints: ['Prüfe jede Zeile streng von oben nach unten; beim ersten `WAHR` bricht `WENNS` ab.'],
              explain: 'Zeile 2 ist falsch, Zeile 3 erfüllt beide `UND`-Bedingungen → sofort `"Silber"`, Zeile 4 (`>= 8000`) wird übersprungen.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Warum erhält in dieser Rabattstaffel kein einziger Großkunde über `5000 €` jemals die versprochenen `15 %` Rabatt?',
              steps: [
                'Rabattregeln: ab `5000 €` → `15 %`, ab `1000 €` → `5 %`, darunter `0 %`.',
                'Im Blatt steht: `=WENN(B2>=1000; 0,05; WENN(B2>=5000; 0,15; 0))`.',
                'Für einen Auftrag über `8000 €` gibt Excel trotzdem nur `0,05` (`5 %`) aus.',
              ],
              errorIndex: 1,
              fixes: [
                'Die Schwellen sind falsch herum! `8000>=1000` ist schon beim ersten `WENN` wahr. Richtig: `=WENN(B2>=5000; 0,15; WENN(B2>=1000; 0,05; 0))`!',
                'In `WENN` darf man keine Dezimalzahlen wie `0,15` ausgeben.',
                'Man muss `ODER(B2>=1000; B2>=5000)` benutzen.',
              ],
              correctFix: 0,
              hints: ['Welche Bedingung prüft Excel zuerst, wenn `B2 = 8000` ist?'],
              explain: 'Bei `>=`-Staffeln muss die höchste Schwelle (`>=5000`) immer zuerst stehen, sonst fängt `>=1000` alle größeren Werte vorher ab.',
            },
            {
              type: 'classify',
              level: 2,
              prompt: 'Gegeben sind `B2 = 8000` und `C2 = "VIP"`. Ordne jede Excel-Prüfung ihrem Ergebnis (`WAHR` oder `FALSCH`) zu.',
              groups: ['Ergibt WAHR', 'Ergibt FALSCH'],
              items: [
                { text: 'UND(B2>=5000; C2="VIP")', group: 0 },
                { text: 'UND(B2>=10000; C2="VIP")', group: 1 },
                { text: 'ODER(B2>=10000; C2="VIP")', group: 0 },
                { text: 'ODER(B2<5000; C2="Standard")', group: 1 },
                { text: 'B2<>8000', group: 1 },
              ],
              hints: ['`<>` bedeutet ungleich; bei `UND` müssen beide stimmen, bei `ODER` reicht eine.'],
              explain: '`B2=8000` erfüllt `>=5000` (nicht `>=10000` und nicht `<>8000`); `C2="VIP"` erfüllt `C2="VIP"`.',
            },
            {
              type: 'sheet',
              level: 3,
              prompt: 'Boss-Mission Zielerreichung für den Bonus-Check: Berechne vor dem `WENN`-Entscheid im Live-Sheet für Anna, Ben und Clara die Zielerreichung (`D2:D4 = Umsatz/Ziel`) und die Abweichung (`E2:E4 = Umsatz-Ziel`) sowie in Zeile 5 die Team-Summen (`B5`, `C5`), die Gesamt-Zielerreichung (`D5 = B5/C5`) und Gesamt-Abweichung (`E5 = B5-C5`).',
              rows: [
                ['Mitarbeiter', 'Umsatz (€)', 'Ziel (€)', 'Zielerreichung', 'Differenz (€)'],
                ['Anna', '12000', '10000', '', ''],
                ['Ben', '9000', '10000', '', ''],
                ['Clara', '15000', '12000', '', ''],
                ['Team-Gesamt', '', '', '', ''],
              ],
              expect: {
                D2: '=B2/C2',
                D3: '=B3/C3',
                D4: '=B4/C4',
                E2: '=B2-C2',
                E3: '=B3-C3',
                E4: '=B4-C4',
                B5: '=SUMME(B2:B4)',
                C5: '=SUMME(C2:C4)',
                D5: '=B5/C5',
                E5: '=B5-C5',
              },
              hints: [
                'Zielerreichung = `=B2/C2` (Anna erreicht `1,2` = `120 %`), Differenz = `=B2-C2` (`+2000 €`).',
                'In Zeile 5: `B5 = SUMME(B2:B4)` (`36000`), `C5 = SUMME(C2:C4)` (`32000`), `D5 = B5/C5` (`1,125`), `E5 = B5-C5` (`+4000`).',
              ],
              explain: 'Anna (`120 %`, `+2.000 €`) und Clara (`125 %`, `+3.000 €`) erfüllen das Ziel `>= 1,0` für den Bonus; Ben (`90 %`, `-1.000 €`) bleibt darunter. Das Gesamtteam liegt bei `112,5 %` (`+4.000 €`).',
            },
          ],
        }),
      },

      /* ---------- Lektion 6 ---------- */
      {
        id: 'sexc-l6',
        title: 'Bedingt rechnen: SUMMEWENN(S), ZÄHLENWENN(S) & MITTELWERTWENN(S)',
        goal: 'Umsätze, Stückzahlen und Durchschnitte gezielt nach einem oder mehreren Kriterien auswerten und die Argument-Reihenfolge von `SUMMEWENN` vs. `SUMMEWENNS` fehlerfrei unterscheiden.',
        set: makeSet('sexc-l6-set', now, {
          kind: 'software',
          topic: 'SUMMEWENN(S), ZÄHLENWENN(S) & MITTELWERTWENN(S)',
          intro: 'Statt lange Listen von Hand zu filtern und Teilsummen abzuschreiben, rechnest du mit den `...WENN(S)`-Funktionen direkt nach Region, Status oder Schwellenwert.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Controlling-Report nach Region & Kanal',
            role: 'Controlling-Spezialist',
            setting: 'In einer 500-Zeilen-Auftragsliste stehen Region, Kanal (`Online`/`Filiale`), Status und Betrag durcheinander. Der Vorstand fragt: „Wie hoch war der bezahlte Online-Umsatz im Norden über 500 €?“',
            goal: 'Alle `...WENN(S)`-Funktionen samt Wildcards und `">"`-Syntax sicher beherrschen und die regionale Controlling-Tabelle im Live-Sheet auswerten.',
          },
          commands: [
            { cmd: 'Bedingt summieren (mehrfach)', shortcut: '=SUMMEWENNS(SummeBer; KritBer1; Krit1; ...)', where: 'Formel', desc: 'Summiert nur Zeilen, die ALLE Bedingungen gleichzeitig erfüllen (Summenbereich steht ZUERST!).' },
            { cmd: 'Bedingt zählen (mehrfach)', shortcut: '=ZÄHLENWENNS(KritBer1; Krit1; KritBer2; Krit2)', where: 'Formel', desc: 'Zählt alle Zeilen, die alle angegebenen Kriterien erfüllen.' },
            { cmd: 'Dynamisches Kriterium', shortcut: '">"&E1', where: 'Kriterium-Argument', desc: 'Verbindet einen Vergleichsoperator in Textform mit dem Wert aus Zelle `E1`.' },
          ],
          glossary: [
            { term: 'SUMMEWENN vs. SUMMEWENNS', def: '`SUMMEWENN` hat 1 Kriterium (Summenbereich **am Ende**); `SUMMEWENNS` erlaubt bis zu 127 Kriterien und stellt den **Summenbereich an Position 1**!' },
            { term: 'ZÄHLENWENN(S)', def: 'Zählt Zellen bzw. Zeilen, die ein oder mehrere Kriterien erfüllen (`"Nord"`, `">500"`, `"<>storniert"`).' },
            { term: 'MITTELWERTWENN(S)', def: 'Bildet den Durchschnitt nur über jene Zeilen, die alle Filterkriterien erfüllen (gleiche Argument-Reihenfolge wie `SUMMEWENN(S)`).' },
            { term: 'Wildcards (`*` und `?`)', def: 'Platzhalter in Textkriterien: `*` steht für beliebig viele Zeichen (`"Pro*"`), `?` für genau ein Zeichen (`"Q?"`).' },
          ],
          figures: [
            {
              caption: 'Die häufigste Fehlerquelle im Controlling: Wo steht der Summenbereich bei SUMMEWENN vs. SUMMEWENNS?',
              diagram: {
                type: 'compare',
                title: 'SUMMEWENN vs. SUMMEWENNS',
                columns: [
                  { title: 'SUMMEWENN (1 Kriterium)', items: ['1. Kriterienbereich (A2:A20)', '2. Kriterium ("Nord")', '3. Summenbereich (C2:C20)'] },
                  { title: 'SUMMEWENNS (1–127 Kriterien)', items: ['1. Summenbereich (C2:C20)!', '2. KritBereich1 + Krit1', '3. KritBereich2 + Krit2 …'] },
                ],
              },
            },
          ],
          hook: {
            title: 'Erst tippen: Warum nutzen Profis selbst bei nur EINEM Kriterium fast immer `SUMMEWENNS`?',
            text: 'Bei `SUMMEWENN` steht der Summenbereich ganz hinten (`Bereich; Kriterium; Summe_Bereich`). Bei `SUMMEWENNS` steht er ganz vorn (`Summe_Bereich; KritBer1; Krit1`). Warum lohnt es sich, direkt `SUMMEWENNS` anzugewöhnen?',
            analogy: 'Wie ein Werkzeugkoffer mit Steckplätzen: Wenn du immer `SUMMEWENNS` nutzt, merkst du dir nur *eine* Reihenfolge und kannst später in 5 Sekunden ein zweites Kriterium hinten anhängen!',
            check: {
              type: 'choice',
              q: 'An welcher Position steht der **Summenbereich** (`C2:C50`) in `SUMMEWENNS`?',
              options: ['Ganz am Ende', 'Immer als allererstes Argument (Position 1)', 'Die Position ist beliebig'],
              correct: 1,
              why: 'In `SUMMEWENNS` (und `MITTELWERTWENNS`) steht der zu berechnende Bereich **immer an erster Stelle**, gefolgt von beliebig vielen `(Kriterienbereich; Kriterium)`-Paaren.',
            },
          },
          bites: [
            {
              title: '`ZÄHLENWENN` & `SUMMEWENN` – das erste Kriterium',
              text: 'Willst du wissen, wie oft `"Nord"` in Spalte `A` vorkommt, reicht **`=ZÄHLENWENN(A2:A50; "Nord")`**. Willst du alle Beträge in Spalte `C` addieren, die über `500 €` liegen, schreibst du **`=SUMMEWENN(C2:C50; ">500")`**. Bei einer zweiten Spalte als Filter (Region in `A`, Umsatz in `C`) hängst du den Summenbereich bei `SUMMEWENN` hinten an: **`=SUMMEWENN(A2:A50; "Nord"; C2:C50)`**. Wichtig: Vergleichsoperatoren wie `">"`, `"<="`, `"<>"` (ungleich) stehen im Kriterium **immer in Anführungszeichen**!',
              analogy: 'Wie ein Magnet, der aus einem großen Haufen Rechnungen genau die Zettel mit dem Stempel „Nord“ herauszieht und nur deren Beträge addiert.',
              takeaway: '`ZÄHLENWENN(Bereich; Kriterium)` zählt Treffer; Vergleichsoperatoren wie `">500"` oder `"<>storniert"` gehören in Anführungszeichen.',
              check: {
                type: 'gap',
                prompt: 'Wie lautet das Kriterium in `=ZÄHLENWENN(D2:D50; ___)`, um alle Aufträge zu zählen, die NICHT `"storniert"` sind?',
                answer: ['"<>storniert"'],
                options: ['"<>storniert"', '!=storniert', '<>"storniert"', '"NOT storniert"'],
                why: 'Ungleich heißt in Excel `<>` – und das gesamte Kriterium steht in Anführungszeichen: `"<>storniert"`.',
              },
            },
            {
              title: 'Mehrfach-Kriterien: `SUMMEWENNS`, `ZÄHLENWENNS` & `MITTELWERTWENNS`',
              text: 'Im echten Controlling brauchst du fast immer mehrere Filter gleichzeitig („Region = Nord“ **UND** „Status = bezahlt“ **UND** „Betrag > 500“). Dafür gibt es die Mehrzahl-Familie:\n- **`=SUMMEWENNS(C2:C50; A2:A50; "Nord"; B2:B50; "bezahlt"; C2:C50; ">500")`**\n- **`=ZÄHLENWENNS(A2:A50; "Nord"; B2:B50; "bezahlt")`**\n- **`=MITTELWERTWENNS(C2:C50; A2:A50; "Nord"; B2:B50; "bezahlt")`**\nAlle Bedingungen sind automatisch per **UND** verknüpft, und **alle angegebenen Bereiche müssen exakt dieselbe Zeilenanzahl haben** (z. B. alle `2:50` – sonst liefert Excel `#WERT!`)!',
              pitfall: 'Wenn `C2:C50` 49 Zeilen hat, `A2:A49` aber nur 48, bricht `SUMMEWENNS` sofort mit `#WERT!` ab! Gleiche Start- und Endzeile prüfen!',
              takeaway: 'Bei `SUMMEWENNS` und `MITTELWERTWENNS` steht der Ergebnisbereich **zuerst**; alle Kriterien gelten per UND und alle Bereiche müssen gleich lang sein.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'In `=SUMMEWENNS(C2:C50; A2:A50; "Nord"; B2:B49; "bezahlt")` entsteht `#WERT!`, weil die Bereiche unterschiedlich lang sind.',
                answer: true,
                why: 'Ja! `C2:C50` und `A2:A50` enden bei Zeile 50, `B2:B49` bei Zeile 49 – alle Bereiche in `...WENNS` müssen exakt gleich groß sein.',
              },
            },
            {
              title: 'Wildcards (`*`, `?`) & dynamische Zell-Kriterien (`">"&E1`)',
              text: 'Noch mächtiger werden `...WENN(S)`-Formeln mit zwei Profi-Tricks:\n1. **Wildcards (Platzhalter):** `"Pro*"` trifft jedes Wort, das mit `Pro` beginnt (`Pro`, `Profi`, `Pro-Lizenz`); `"*Berlin*"` trifft jeden Text, der `Berlin` enthält; `"Q?"` trifft `Q1` bis `Q4` (genau 1 Zeichen).\n2. **Dynamische Grenze aus einer Zelle:** Schreib **niemals** `">E1"` (das sucht wörtlich nach dem Text `E1`!). Verbinde stattdessen den Operator mit **`&`**: **`">"&E1`** (oder mit absolutem Bezug **`">"&$E$1`**).',
              analogy: 'Das `&` ist der Klebstoff zwischen dem Text-Operator `">"` und dem aktuellen Zahlenwert aus Zelle `E1` – daraus wird für Excel z. B. `">500"`.',
              takeaway: 'Text-Platzhalter: `*` = beliebig viele Zeichen, `?` = genau 1 Zeichen; Zellwerte in Vergleichen immer mit `&` ankleben (`">"&$E$1`).',
              check: {
                type: 'choice',
                q: 'In Zelle `F1` steht die Mindestgrenze `500`. Wie summierst du in `C2:C50` alle Beträge größer als der Wert in `F1`?',
                options: [
                  '`=SUMMEWENN(C2:C50; ">F1")`',
                  '`=SUMMEWENN(C2:C50; ">"&F1)`',
                  '`=SUMMEWENN(C2:C50; >F1)`',
                ],
                correct: 1,
                why: '`">"&F1` setzt den Operator `>` und den Zelleninhalt `500` dynamisch zum Kriterium `">500"` zusammen.',
              },
            },
          ],
          example: {
            problem: 'Aus einer Auftragsliste (`A2:A100` Region, `B2:B100` Status, `C2:C100` Umsatz) soll der durchschnittliche Umsatz aller bezahlten Nord-Aufträge oberhalb des Schwellenwerts in `F1` berechnet werden.',
            steps: [
              'Funktion wählen: Durchschnitt mit 3 Bedingungen → `MITTELWERTWENNS`.',
              'Zielbereich (Durchschnittsspalte) an Position 1 setzen: `C2:C100`.',
              'Alle drei Kriterien-Paare anhängen: `A2:A100; "Nord"; B2:B100; "bezahlt"; C2:C100; ">"&$F$1`.',
            ],
            code: '=MITTELWERTWENNS(C2:C100; A2:A100; "Nord"; B2:B100; "bezahlt"; C2:C100; ">"&$F$1)',
            answer: 'Liefert den exakten Durchschnitt aller bezahlten Nord-Aufträge über `F1` – und passt sich bei jeder Änderung von `F1` sofort an.',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'cloze',
              afterBite: 1,
              level: 1,
              prompt: 'Baue die `SUMMEWENNS`-Formel, die den Umsatz (`C2:C20`) aller `"Nord"`-Aufträge (`A2:A20`) mit Betrag über `500` summiert.',
              text: '={{1}}({{2}}; A2:A20; "Nord"; C2:C20; {{3}})',
              gaps: [['SUMMEWENNS'], ['C2:C20'], ['">500"']],
              distractors: ['SUMMEWENN', '>500'],
              hints: ['Bei `SUMMEWENNS` steht der Summenbereich (`C2:C20`) ganz vorn; Vergleichskriterien stehen in Anführungszeichen!'],
              explain: '`=SUMMEWENNS(C2:C20; A2:A20; "Nord"; C2:C20; ">500")` summiert genau die passenden Zeilen.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Max will von `SUMMEWENN` auf `SUMMEWENNS` umsteigen, aber seine Formel liefert `0` statt der erwarteten Nord-Umsätze! Wo liegt der Fehler?',
              steps: [
                'Spalte `A2:A20` enthält die Region (`"Nord"`/`"Süd"`), `B2:B20` den Status (`"bezahlt"`), `C2:C20` den Betrag (€).',
                'Max schreibt: `=SUMMEWENNS(A2:A20; "Nord"; B2:B20; "bezahlt"; C2:C20)`.',
                'Excel findet keinen gültigen Summenbereich in `A2:A20` (dort steht Text!) und meldet `0`.',
              ],
              errorIndex: 1,
              fixes: [
                'Bei `SUMMEWENNS` muss der Summenbereich `C2:C20` an die **erste** Position: `=SUMMEWENNS(C2:C20; A2:A20; "Nord"; B2:B20; "bezahlt")`!',
                'Textkriterien dürfen in `SUMMEWENNS` keine Anführungszeichen tragen.',
                'Man darf `SUMMEWENNS` nur auf maximal 10 Zeilen anwenden.',
              ],
              correctFix: 0,
              hints: ['Vergleiche die Position des Summenbereichs zwischen `SUMMEWENN` und `SUMMEWENNS`!'],
              explain: 'Max hat die alte `SUMMEWENN`-Reihenfolge (Summenbereich hinten) benutzt – in `SUMMEWENNS` steht `C2:C20` immer ganz vorne.',
            },
            {
              type: 'connect',
              afterBite: 2,
              level: 2,
              prompt: 'Verbinde jede Controlling-Frage mit der genau passenden Excel-Funktion.',
              nodes: [
                { id: 'q1', label: 'Anzahl offener Tickets', role: 'Frage' },
                { id: 'q2', label: 'Umsatz Nord & bezahlt', role: 'Frage' },
                { id: 'q3', label: 'Ø-Bestellwert VIP & Online', role: 'Frage' },
                { id: 'q4', label: 'Anzahl Nord-Aufträge > 500 €', role: 'Frage' },
                { id: 'f1', label: 'ZÄHLENWENN', role: 'Funktion' },
                { id: 'f2', label: 'SUMMEWENNS', role: 'Funktion' },
                { id: 'f3', label: 'MITTELWERTWENNS', role: 'Funktion' },
                { id: 'f4', label: 'ZÄHLENWENNS', role: 'Funktion' },
              ],
              edgeKinds: [{ id: 'passt', label: 'löst mit', tone: 'teal' }],
              expected: [
                { from: 'q1', to: 'f1', kind: 'passt' },
                { from: 'q2', to: 'f2', kind: 'passt' },
                { from: 'q3', to: 'f3', kind: 'passt' },
                { from: 'q4', to: 'f4', kind: 'passt' },
              ],
              hints: ['Ein Kriterium zählen → `ZÄHLENWENN`; mehrere Kriterien → die `...WENNS`-Varianten.'],
              explain: 'Jede Fragestellung hat ein exaktes Funktions-Gegenstück: Zählen, Summieren oder Mitteln mit einem oder mehreren Kriterien.',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Live-Sheet Regionen-Controlling: Berechne je Segment die Halbjahressumme (`D2:D5 = B2+C2`), in Zeile 6 die Gesamtsummen (`B6:D6`), die Anteile am Gesamtumsatz (`E2:E5 = D2/$D$6` und Kontrolle `E6`) sowie in `D7` die Teilsumme Nord (`=SUMME(D2:D3)`) und in `D8` die Teilsumme Süd (`=SUMME(D4:D5)`).',
              rows: [
                ['Segment', 'Q1 (€)', 'Q2 (€)', 'Halbjahr (€)', 'Anteil'],
                ['Nord – Online', '12000', '18000', '', ''],
                ['Nord – Filiale', '8000', '12000', '', ''],
                ['Süd – Online', '14000', '16000', '', ''],
                ['Süd – Filiale', '9000', '11000', '', ''],
                ['Gesamt', '', '', '', ''],
                ['Teilsumme Nord', '-', '-', '', '-'],
                ['Teilsumme Süd', '-', '-', '', '-'],
              ],
              expect: {
                D2: '=B2+C2',
                D3: '=B3+C3',
                D4: '=B4+C4',
                D5: '=B5+C5',
                B6: '=SUMME(B2:B5)',
                C6: '=SUMME(C2:C5)',
                D6: '=SUMME(D2:D5)',
                E2: '=D2/$D$6',
                E3: '=D3/$D$6',
                E4: '=D4/$D$6',
                E5: '=D5/$D$6',
                E6: '=SUMME(E2:E5)',
                D7: '=SUMME(D2:D3)',
                D8: '=SUMME(D4:D5)',
              },
              hints: [
                'Halbjahr je Zeile: `D2 = B2+C2` (ergibt `30000`, `20000`, `30000`, `20000`).',
                'Gesamt `D6 = SUMME(D2:D5)` (`100000`); Anteile `E2 = D2/$D$6`; Teilsummen `D7 = SUMME(D2:D3)` (`50000`) und `D8 = SUMME(D4:D5)` (`50000`).',
              ],
              explain: 'Nord und Süd liegen mit je `50.000 €` exakt gleichauf; Online liefert in beiden Regionen jeweils `30 %` (`30.000 €`), Filiale je `20 %` (`20.000 €`).',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check Kriterien-Profi: Welche Aussagen zu `SUMMEWENNS`, `ZÄHLENWENNS` und Wildcards sind korrekt? (Wähle alle zutreffenden)',
              options: [
                'Für ein dynamisches Kriterium größer als Zelle `E1` schreibt man `">"&E1` (nicht `">E1"`).',
                'Alle Bereichs-Argumente in `SUMMEWENNS` müssen exakt dieselbe Größe (Zeilenzahl) besitzen.',
                'Das Wildcard-Kriterium `"Pro*"` findet sowohl `"Pro"` als auch `"Profi-Tarif"`.',
                'In `SUMMEWENNS` sind mehrere Kriterien automatisch mit `ODER` verknüpft.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Müssen bei `SUMMEWENNS` *alle* Kriterien erfüllt sein (`UND`) oder nur eines (`ODER`)?'],
              explain: '`SUMMEWENNS` verknüpft alle Kriterien per `UND` (nicht `ODER`). Die ersten drei Aussagen sind zentrale Praxisregeln!',
            },
          ],
        }),
      },

      /* ---------- Lektion 7 ---------- */
      {
        id: 'sexc-l7',
        title: 'Fehlerwerte verstehen & sauber mit WENNFEHLER abfangen',
        goal: 'Die fünf wichtigsten Excel-Fehlerwerte (`#DIV/0!`, `#WERT!`, `#BEZUG!`, `#NV`, `#NAME?`) sekundenschnell diagnostizieren und `WENNFEHLER` verantwortungsvoll einsetzen.',
        set: makeSet('sexc-l7-set', now, {
          kind: 'software',
          topic: 'Excel-Fehlerwerte & WENNFEHLER',
          intro: 'Ein `#DIV/0!` oder `#NAME?` ist kein Absturz, sondern ein präziser Hinweis von Excel – wer die 5 Fehlercodes liest, findet jeden Bug in 10 Sekunden.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Notfall-Audit im Produktions-Report',
            role: 'Excel-Fehlerdetektiv',
            setting: 'Kurz vor dem Wochenmeeting wimmelt es in der Stückkosten-Tabelle plötzlich von `#DIV/0!`, `#WERT!` und `#NAME?`. Ein Kollege will einfach alles mit `WENNFEHLER(...; 0)` zudecken – doch das wäre fatal!',
            goal: 'Alle 5 Fehlercodes exakt ihren Ursachen zuordnen, `WENNFEHLER` gezielt einsetzen und die Stückkosten-Tabelle sauber im Live-Sheet berechnen.',
          },
          commands: [
            { cmd: 'Fehler gezielt abfangen', shortcut: '=WENNFEHLER(Formel; Ersatzwert)', where: 'Formel', desc: 'Gibt das normale Ergebnis zurück – oder bei einem Fehler den sauberen Ersatzwert (z. B. 0 oder "").' },
            { cmd: 'Nur #NV abfangen', shortcut: '=WENNNV(Suchformel; "Nicht gefunden")', where: 'Excel 2013+', desc: 'Fängt ausschließlich `#NV` ab und lässt echte Syntax-/Bezugsfehler sichtbar!' },
          ],
          glossary: [
            { term: '#DIV/0!', def: 'Es wird durch `0` oder eine leere Zelle geteilt (z. B. Stückkosten bei `0` verkauften Stück).' },
            { term: '#WERT!', def: 'Falscher Datentyp in einer Rechenoperation – z. B. Addition/Multiplikation einer Zahl mit Text (`"12 €"`).' },
            { term: '#NAME?', def: 'Excel kennt das Wort in der Formel nicht – meist Tippfehler im Funktionsnamen (`=SUME`) oder vergessene `"..."` um Text.' },
            { term: '#BEZUG!', def: 'Eine referenzierte Zelle, Zeile oder Spalte wurde gelöscht – der Bezug zeigt ins Leere.' },
            { term: '#NV', def: '„Nicht verfügbar“ – ein Suchwert (z. B. Artikelnummer in `SVERWEIS`/`XVERWEIS`) wurde nicht gefunden.' },
          ],
          figures: [
            {
              caption: 'Die 5 großen Excel-Fehlerwerte als schnelle Diagnose-Karte.',
              diagram: {
                type: 'table',
                title: 'Diagnose-Tabelle der 5 Excel-Fehler',
                headers: ['Fehlercode', 'Häufigste Ursache', 'Saubere Lösung'],
                rows: [
                  ['#DIV/0!', 'Division durch 0 / leere Zelle', 'Nenner prüfen oder WENNFEHLER'],
                  ['#WERT!', 'Text statt Zahl in Rechnung', 'Einheiten raus, Text bereinigen'],
                  ['#NAME?', 'Tippfehler / fehlende "..."', 'Funktionsnamen & Text prüfen'],
                  ['#BEZUG!', 'Referenzierte Zelle gelöscht', 'Formelbezug neu setzen'],
                  ['#NV', 'Suchwert nicht in Tabelle', 'Suchwert prüfen / WENNNV'],
                ],
              },
            },
          ],
          hook: {
            title: 'Erst tippen: Ein Kollege tippt `=SUME(B2:B5)` – welchen Fehlercode zeigt Excel an?',
            text: 'Es fehlt genau ein `M` in `SUMME`. Welcher Fehlerwert erscheint sofort in der Zelle?',
            analogy: 'Wenn du jemanden mit einem falsch geschriebenen Namen rufst, fragt Excel wortwörtlich zurück: `#NAME?` – „Wie bitte, wen meinst du?“',
            check: {
              type: 'choice',
              q: 'Welchen Fehler meldet Excel bei `=SUME(B2:B5)`?',
              options: ['`#WERT!`', '`#NAME?`', '`#BEZUG!`'],
              correct: 1,
              why: 'Excel erkennt den Funktionsnamen `SUME` nicht und meldet `#NAME?`.',
            },
          },
          bites: [
            {
              title: 'Die 5 häufigsten Fehlercodes in 60 Sekunden entschlüsseln',
              text: 'Fast jeder Fehler im Büroalltag gehört zu genau fünf Codes:\n- **`#DIV/0!`**: Division durch `0` oder eine leere Zelle (`=B2/C2`, wenn `C2=0`).\n- **`#WERT!`**: Falscher Datentyp – typisch wenn jemand `"15 €"` oder `"ca. 10"` mit einer Zahl multipliziert.\n- **`#NAME?`**: Tippfehler im Funktionsnamen (`=MITELWERT`) oder Text ohne Anführungszeichen (`=WENN(A2>0; Ja; Nein)` statt `"Ja"`).\n- **`#BEZUG!`**: Eine Spalte oder Zeile, auf die die Formel zeigte, wurde gelöscht.\n- **`#NV`**: Ein gesuchter Wert existiert in der Zieltabelle nicht (Klassiker bei `SVERWEIS`/`XVERWEIS` oder `WENNS` ohne `WAHR`-Fallback).',
              analogy: 'Wie Warnlampen im Auto: Öldruck (`#DIV/0!`), falscher Kraftstoff (`#WERT!`) und abgerissenes Kabel (`#BEZUG!`) sagen dir sofort, wo du hinschauen musst.',
              takeaway: '`#DIV/0!` = /0, `#WERT!` = falscher Typ, `#NAME?` = unbekannter Name, `#BEZUG!` = gelöschte Zelle, `#NV` = nicht gefunden.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du löschst versehentlich Spalte `C`, die in einer Formel in Spalte `E` verwendet wurde. Welcher Fehler taucht in Spalte `E` auf?',
                options: ['`#DIV/0!`', '`#BEZUG!`', '`#NV`'],
                correct: 1,
                why: 'Wenn referenzierte Zellen/Spalten gelöscht werden, verliert die Formel ihr Ziel und meldet `#BEZUG!`.',
              },
            },
            {
              title: 'Diagnose statt Panik: Erst Ursache fixen, dann abfangen',
              text: 'Ein weit verbreiteter Irrtum lautet: „Hauptsache, es steht kein `#DIV/0!` mehr da!“ Doch wenn eine Formel wegen eines Tippfehlers (`#NAME?`) oder einer gelöschten Spalte (`#BEZUG!`) scheitert, ist der Fehler ein **echter Bug**. Prüfe deshalb immer zuerst in der Bearbeitungsleiste: Ist der Fehler ein echter Formel-/Datenfehler (reparieren!) oder ein **fachlich normaler Sonderfall** (z. B. ein neuer Artikel mit bisher `0` verkauften Stück → Division durch `0`)?',
              pitfall: 'In der Excel-Formelansicht oder beim Klick auf die Zelle färbt Excel alle referenzierten Zellen bunt ein – so siehst du sofort, ob ein Bezug verrutscht ist oder auf Text zeigt.',
              takeaway: 'Fehlercodes sind dein Diagnose-Werkzeug: Echte Bugs (`#NAME?`, `#BEZUG!`, `#WERT!`) immer reparieren statt verstecken!',
              check: {
                type: 'tf',
                statement: 'Tritt `#WERT!` auf, weil in einer Preiszelle `"12 Euro"` statt `12` steht, sollte man zuerst die Dateneingabe bereinigen statt den Fehler einfach per `WENNFEHLER` auf `0` zu setzen.',
                answer: true,
                why: 'Genau! Würdest du `#WERT!` einfach auf `0` setzen, würden die Kosten dieses Artikels stillschweigend aus dem gesamten Report verschwinden!',
              },
            },
            {
              title: '`WENNFEHLER` & `WENNNV` – elegant, aber nie blind!',
              text: 'Für echte, erwartbare Sonderfälle (z. B. ein neuer Monat ohne Absatz `C2 = 0`) hüllst du deine Formel sauber in **`WENNFEHLER`** ein:\n`=WENNFEHLER(B2/C2; 0)` oder `=WENNFEHLER(B2/C2; "-")`\nLiefert `B2/C2` eine normale Zahl, erscheint diese Zahl; entsteht ein Fehler, greift der Ersatzwert. Noch gezielter bei Nachschlageformeln ist **`WENNNV(Formel; "Nicht gelistet")`** – es fängt **nur `#NV`** ab und lässt echte Bugs wie `#BEZUG!` oder `#NAME?` weiterhin laut Alarm schlagen!',
              contrast: {
                myth: 'Am besten wickelt man vorsorglich jede Formel im ganzen Blatt in `=WENNFEHLER(...; 0)` ein.',
                reality: 'Blindes `WENNFEHLER(...; 0)` schluckt auch Tippfehler (`#NAME?`) und gelöschte Spalten (`#BEZUG!`) und produziert lautlos falsche Geschäftsberichte!',
                why: 'Nutze `WENNFEHLER` gezielt für bekannte Sonderfälle (wie Division durch 0 bei `0` Stück) – oder `WENNNV` für Suchfunktionen.',
              },
              takeaway: '`=WENNFEHLER(Formel; Ersatzwert)` für erwartete Sonderfälle (z. B. `0` Stück); `WENNNV` für Suchfehler, damit echte Bugs sichtbar bleiben.',
              check: {
                type: 'gap',
                prompt: 'In `B2` stehen `0 €` Kosten und in `C2` `0` Stück. Welche Funktion fängt `#DIV/0!` sauber ab: `=___(B2/C2; 0)`?',
                answer: ['WENNFEHLER', 'IFERROR'],
                options: ['WENNFEHLER', 'WENN', 'WENNNV', 'ISTZAHL'],
                why: '`=WENNFEHLER(B2/C2; 0)` ersetzt `#DIV/0!` durch `0` und zeigt bei allen positiven Stückzahlen die normalen Stückkosten an.',
              },
            },
          ],
          example: {
            problem: 'Stückkosten (`=B2/C2`) sollen für alle Artikel sauber berechnet werden – auch für Neuprodukte mit bisher `0` produzierten Stück (dort soll `0` statt `#DIV/0!` erscheinen).',
            steps: [
              'Zuerst prüfen, ob die Grundformel `=B2/C2` bei normalen Artikeln stimmt und keine Text-Einträge vorliegen.',
              'Dann die Formel sauber absichern: `=WENNFEHLER(B2/C2; 0)` (alternativ explizit: `=WENN(C2=0; 0; B2/C2)`).',
              'Vorteil der expliziten `WENN(C2=0; ...)`-Variante: Ein versehentlicher `#WERT!`-Fehler durch Text in `B2` bleibt weiterhin sichtbar!',
            ],
            code: '=WENNFEHLER(B2/C2; 0)\n// noch präziser gegen versteckte Bugs:\n=WENN(C2=0; 0; B2/C2)',
            answer: 'Keine störenden `#DIV/0!`-Meldungen mehr in der Gesamtauswertung – und saubere Kontrolle über den Sonderfall `C2 = 0`.',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Fehlerursache dem passenden Excel-Fehlercode zu.',
              groups: ['#DIV/0!', '#WERT!', '#NAME?', '#BEZUG!'],
              items: [
                { text: 'Formel `=B2/C2`, wobei `C2` leer ist', group: 0 },
                { text: 'Multiplikation `=12*"5 Stück"`', group: 1 },
                { text: 'Tippfehler `=MITELWERT(B2:B5)`', group: 2 },
                { text: 'Spalte einer referenzierten Zelle wurde gelöscht', group: 3 },
                { text: 'Text `Ja` in `=WENN(A2>0; Ja; Nein)` ohne Anführungszeichen', group: 2 },
                { text: 'Wachstumsrate `(C2-B2)/B2` bei Vorjahresumsatz `B2 = 0`', group: 0 },
              ],
              hints: ['Division durch 0 → `#DIV/0!`; falscher Typ → `#WERT!`; unbekanntes Wort → `#NAME?`; gelöschte Spalte → `#BEZUG!`.'],
              explain: 'Wer diese vier Codes (plus `#NV` bei Suchfunktionen) im Schlaf erkennt, löst 95 % aller Excel-Fehler in Sekunden.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 1,
              prompt: 'Warum liefert die Summenzeile in diesem Bericht plötzlich `#NAME?`?',
              steps: [
                'In `B2:B5` stehen saubere Zahlen (`100`, `200`, `150`, `250`).',
                'In `B6` steht die Formel `=SUME(B2:B5)`.',
                'Excel zeigt `#NAME?` an statt `700`.',
              ],
              errorIndex: 1,
              fixes: [
                'Tippfehler im Funktionsnamen: Es fehlt ein `M` – richtig heißt es `=SUMME(B2:B5)`!',
                'Der Bereich `B2:B5` ist zu klein für `SUMME`.',
                'Man muss `=WENNFEHLER(SUME(B2:B5); 0)` drumherum schreiben.',
              ],
              correctFix: 0,
              hints: ['Lies den Funktionsnamen in Schritt 2 Buchstabe für Buchstabe!'],
              explain: '`SUME` existiert nicht → `#NAME?`. Und natürlich niemals mit `WENNFEHLER` kaschieren, sondern auf `=SUMME(B2:B5)` korrigieren!',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Sichere die Stückkosten-Division gegen `0` Stück ab und schütze eine spätere Nachschlageformel gezielt nur gegen fehlende Suchwerte.',
              text: 'Für erwartete Divisionen durch 0 nutzt du `={{1}}(B2/C2; 0)`. Willst du bei einer Suchfunktion ausschließlich `{{2}}` abfangen, ohne echte Bugs wie `#BEZUG!` zu verstecken, wählst du `={{3}}(Formel; "Fehlt")`.',
              gaps: [['WENNFEHLER'], ['#NV'], ['WENNNV']],
              distractors: ['#NAME?', 'WENNS'],
              hints: ['Allgemeine Fehlerfunktion = `WENNFEHLER`; Spezialfunktion für „nicht gefunden“ = `WENNNV`.'],
              explain: '`WENNFEHLER` fängt alle Fehler ab; `WENNNV` fängt gezielt nur `#NV` ab.',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Live-Sheet Fehlerfreie Stückkosten: Alle drei Serien haben bereinigte positive Stückzahlen. Berechne in `D2:D4` die Stückkosten (`=Kosten/Stückzahl`), in `B5` und `C5` die Gesamtsummen (`SUMME`) und in `D5` die echten Gesamt-Stückkosten (`=B5/C5`).',
              rows: [
                ['Bauteil', 'Gesamtkosten (€)', 'Stückzahl', 'Stückkosten (€)'],
                ['Gehäuse', '2400', '120', ''],
                ['Netzteil', '1800', '90', ''],
                ['Display', '4500', '150', ''],
                ['Gesamt / Schnitt', '', '', ''],
              ],
              expect: {
                D2: '=B2/C2',
                D3: '=B3/C3',
                D4: '=B4/C4',
                B5: '=SUMME(B2:B4)',
                C5: '=SUMME(C2:C4)',
                D5: '=B5/C5',
              },
              hints: [
                'Stückkosten pro Bauteil: `D2 = B2/C2` (`20`), `D3 = B3/C3` (`20`), `D4 = B4/C4` (`30`).',
                'Gesamt: `B5 = SUMME(B2:B4)` (`8700`), `C5 = SUMME(C2:C4)` (`360`), `D5 = B5/C5` (`24,1667`).',
              ],
              explain: 'Keine einzige Fehlerzelle! Beachte auch: `D5 = B5/C5 = 24,17 €` (gewichtet nach Stückzahl), nicht der einfache Mittelwert `23,33 €`!',
            },
            {
              type: 'calc',
              level: 3,
              problem: 'Boss-Frage Fehler-Disziplin: Warum warnt ein erfahrener Controller davor, blind jede Formel eines Finanzmodells in `=WENNFEHLER(Formel; 0)` einzupacken?',
              answer: {
                type: 'choice',
                value: 'Weil auch schwere Bugs wie `#BEZUG!`, `#NAME?` oder `#WERT!` lautlos zu `0` werden und das Gesamtergebnis unbemerkt verfälschen',
                options: [
                  'Weil `WENNFEHLER` in Excel keine Zahlen als Ersatzwert erlaubt',
                  'Weil auch schwere Bugs wie `#BEZUG!`, `#NAME?` oder `#WERT!` lautlos zu `0` werden und das Gesamtergebnis unbemerkt verfälschen',
                  'Weil `WENNFEHLER` nur für Textzellen funktioniert',
                  'Weil Excel maximal drei `WENNFEHLER`-Formeln pro Arbeitsblatt zulässt',
                ],
              },
              hints: ['Was passiert, wenn jemand eine Spalte löscht (`#BEZUG!`), während `WENNFEHLER(...; 0)` aktiv ist?'],
              steps: ['`WENNFEHLER` verschluckt *alle* Fehlertypen unterschiedslos. Ein echter Strukturfehler (`#BEZUG!`) wird stumm als `0 €` gebucht – das ist im Controlling gefährlicher als ein sichtbarer Fehler!'],
            },
          ],
        }),
      },

      /* ---------- Lektion 8 ---------- */
      {
        id: 'sexc-l8',
        title: 'Gewichtete Durchschnitte & Kennzahlen-Tabellen',
        goal: 'Gewichtete Durchschnitte (Notenschnitt, Warenkorb), Deckungsbeiträge, Margen und Break-even-Modelle sauber strukturiert in Live-Sheets berechnen.',
        set: makeSet('sexc-l8-set', now, {
          kind: 'software',
          topic: 'Gewichtete Mittelwerte, Marge & Break-even',
          intro: 'Der einfache `MITTELWERT` täuscht überraschend oft – erst gewichtete Kennzahlen, Deckungsbeiträge und saubere Break-even-Tabellen zeigen die wirtschaftliche Wahrheit.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Rentabilitäts-Check für den Produkt-Launch',
            role: 'Financial Analyst',
            setting: 'Ein Verlag vergleicht E-Book, Taschenbuch und Hardcover – außerdem steht ein neues Produkt mit `12.000 €` Monats-Fixkosten vor dem Start. Ab wie vielen verkauften Stück verdient die Firma Geld?',
            goal: 'Gewichtete Durchschnitte, Deckungsbeitrags-Margen und ein komplettes Break-even-Cockpit in drei Live-Sheets fehlerfrei aufbauen.',
          },
          commands: [
            { cmd: 'Gewichteter Schnitt (Hilfsspalte)', shortcut: '=SUMME(D2:D5)/SUMME(C2:C5)', where: 'Live-Sheet', desc: 'Teilt die Summe aller (Wert × Gewicht)-Produkte durch die Summe der Gewichte.' },
            { cmd: 'Gewichteter Schnitt (Profi-Kurzform)', shortcut: '=SUMMENPRODUKT(B2:B5;C2:C5)/SUMME(C2:C5)', where: 'Excel Desktop/365', desc: 'Berechnet den gewichteten Durchschnitt in einer einzigen Zelle ohne Hilfsspalte.' },
          ],
          glossary: [
            { term: 'Gewichteter Durchschnitt', def: 'Mittelwert, bei dem größere/wichtigere Posten (z. B. mehr ECTS-Punkte oder höhere Stückzahlen) stärker ins Gewicht fallen: `SUMME(Wert*Gewicht) / SUMME(Gewicht)`.' },
            { term: 'Deckungsbeitrag (DB)', def: 'Umsatz minus variable Kosten (`Preis − variable Stückkosten`). Jeder verkaufte Artikel hilft damit, zuerst die Fixkosten zu decken.' },
            { term: 'DB-Marge (Deckungsbeitragsquote)', def: 'Anteil des Deckungsbeitrags am Verkaufspreis: `=(Preis - variable Kosten) / Preis`.' },
            { term: 'Break-even-Point (Gewinnschwelle)', def: 'Absatzmenge, ab der der Gesamt-Deckungsbeitrag exakt die Fixkosten deckt (`Gewinn = 0`): `=Fixkosten / Stück_DB`.' },
          ],
          figures: [
            {
              caption: 'Wie Gewinn aus Erträgen minus Aufwendungen (GuV) entsteht und das Eigenkapital stärkt.',
              diagram: {
                type: 'preset',
                preset: 'bilanz_guv',
                title: 'Bilanz & Gewinn-und-Verlust-Rechnung',
                highlight: 'guv',
              },
            },
          ],
          hook: {
            title: 'Erst tippen: Ein Student hat Note `1,0` (2 ECTS) und Note `3,0` (10 ECTS). Ist sein Schnitt `2,0`?',
            text: 'Der ungewichtete `MITTELWERT(1,0; 3,0)` sagt `2,0`. Aber zählt das 10-ECTS-Hauptfach wirklich genauso viel wie das 2-ECTS-Kurzseminar?',
            analogy: 'Wie beim Einkauf: Wenn du 10 kg Äpfel zu 3 €/kg und 2 kg Birnen zu 1 €/kg kaufst, zahlst du im Schnitt nicht 2 €/kg, sondern deutlich näher an 3 €/kg!',
            check: {
              type: 'choice',
              q: 'Wo liegt der echte gewichtete Notenschnitt bei `1,0` (2 ECTS) und `3,0` (10 ECTS)?',
              options: ['Bei `2,00`', 'Bei ca. `2,67` (näher an der schweren `3,0`)', 'Bei ca. `1,33` (näher an der `1,0`)'],
              correct: 1,
              why: '`(1,0×2 + 3,0×10) / (2 + 10) = 32 / 12 = 2,67`! Das 5-mal schwerere Modul dominiert den Schnitt.',
            },
          },
          bites: [
            {
              title: 'Warum der einfache `MITTELWERT` oft lügt – Gewichteter Durchschnitt',
              text: 'Immer wenn verschiedene Zeilen **unterschiedliches Gewicht** haben (ECTS-Punkte im Studium, Stückzahlen im Lager, Umsätze je Filiale), ist der einfache `=MITTELWERT(...)` der Quoten oder Preise falsch! Stattdessen berechnest du in einer Hilfsspalte `Wert * Gewicht` (z. B. `Note * ECTS`), bildest die Summe dieser Produkte und teilst durch die **Summe der Gewichte**:\n**`=SUMME(D2:D5) / SUMME(C2:C5)`**\n(Im Desktop-Excel geht das sogar ohne Hilfsspalte in einem Rutsch per `=SUMMENPRODUKT(B2:B5;C2:C5)/SUMME(C2:C5)`.)',
              contrast: {
                myth: 'Die Gesamtmarge meines Shops ist einfach der `MITTELWERT` der Margen aller einzelnen Produkte.',
                reality: 'Falsch! Ein Nischenprodukt mit `90 %` Marge und 2 Verkäufen zieht den einfachen Mittelwert künstlich hoch. Wahr ist nur `Gesamtgewinn / Gesamtumsatz`!',
                why: 'Im Controlling niemals Prozente oder Stückpreise einfach mitteln – immer Summen bilden und erst ganz zum Schluss dividieren!',
              },
              takeaway: 'Gewichteter Schnitt = `SUMME(Wert × Gewicht) / SUMME(Gewicht)` – niemals blind Prozente oder Stückpreise ungewichtetet mitteln!',
              check: {
                type: 'choice',
                q: 'Produkt A verkauft 100 Stück à `10 €`, Produkt B verkauft 10 Stück à `120 €`. Wie berechnest du den echten durchschnittlichen Verkaufspreis pro Stück?',
                options: [
                  '`=(10+120)/2` = `65 €`',
                  '`=(100*10 + 10*120) / (100+10)` = `20 €`',
                  '`=MAX(10;120)` = `120 €`',
                ],
                correct: 1,
                why: 'Gesamtumsatz `2.200 €` geteilt durch `110` verkaufte Stück ergibt echte `20 €` pro Stück.',
              },
            },
            {
              title: 'Deckungsbeitrag, Marge & Break-even-Point',
              text: 'In der Unternehmenspraxis (vgl. GuV: Ertrag minus Aufwand) trennst du Kosten in zwei Welten:\n- **Variable Stückkosten** fallen pro verkauftem Stück an (Material, Druck, Versand).\n- **Fixkosten** fallen jeden Monat an, egal ob du 0 oder 1.000 Stück verkaufst (Miete, Gehälter, Server).\nDer **Stück-Deckungsbeitrag** `=Preis - varKosten` zeigt, wie viel jedes verkaufte Stück zur Deckung der Fixkosten beiträgt. Die **Marge** lautet `=(Preis - varKosten) / Preis`, und die **Break-even-Menge** (Gewinnschwelle) ist schlicht **`=Fixkosten / Stück_DB`**!',
              analogy: 'Fixkosten sind ein Eimer, der erst voll sein muss (z. B. 12.000 €). Jedes verkaufte Stück schüttet genau seinen Stück-Deckungsbeitrag (z. B. 30 €) hinein – nach `12000/30 = 400` Stück läuft der Eimer in den Gewinn über!',
              takeaway: '`Stück-DB = Preis − varKosten`; `Break-even = Fixkosten / Stück-DB`; `Gewinn = Menge × Stück-DB − Fixkosten`.',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Fixkosten = `6.000 €`, Preis = `40 €`, variable Kosten = `15 €` (Stück-DB = `25 €`). Ab wie vielen Stück ist der Break-even erreicht?',
                answer: ['240'],
                options: ['240', '150', '400', '200'],
                why: '`6000 / (40 - 15) = 6000 / 25 = 240` Stück.',
              },
            },
            {
              title: 'Professionelles Tabellen-Design: Eingaben, Berechnung & KPIs trennen',
              text: 'Gute Kennzahlen-Modelle folgen einem simplen Architekturprinzip (**EVA-Prinzip**):\n1. **Eingaben / Annahmen** (Fixkosten, Steuersatz, Planmenge) stehen klar benannt in eigenen Zellen – **niemals** tief in Formeln versteckt!\n2. **Rechenblock** verknüpft die Eingaben dynamisch per Zellbezug.\n3. **Ergebnis-KPIs** (Break-even, Plan-Gewinn, Umsatzrendite) stehen sauber gebündelt darunter oder oben im Dashboard.\nSo kannst du sofort „Was-wäre-wenn“-Fragen testen: *Was passiert mit unserem Gewinn, wenn wir den Preis um 5 € anheben?*',
              takeaway: 'Eingaben (Annahmen), Rechenblock und Ergebnis-KPIs klar trennen – keine hartcodierten Zahlen in Formeln verstecken!',
              check: {
                type: 'tf',
                statement: 'Stehen Fixkosten, Preis und variable Stückkosten in eigenen Eingabezellen statt fest in den Formeln, lässt sich ein Break-even-Modell sofort für verschiedene Preisszenarien testen.',
                answer: true,
                why: 'Exakt! Ändert man eine einzige Annahme, aktualisieren sich Stück-DB, Break-even, Plan-Gewinn und Rendite automatisch mit.',
              },
            },
          ],
          example: {
            problem: 'Ein Kursprodukt hat `9.000 €` Fixkosten, kostet `60 €` und verursacht `15 €` variable Kosten pro Verkauf. Berechne Stück-DB, Marge, Break-even und Gewinn bei `300` Verkäufen.',
            steps: [
              'Stück-Deckungsbeitrag: `=60 - 15 = 45 €`.',
              'DB-Marge: `=45 / 60 = 0,75` (`75 %`).',
              'Break-even-Menge: `=9000 / 45 = 200` Stück.',
              'Gewinn bei `300` Stück: `=300 * 45 - 9000 = 13500 - 9000 = 4.500 €`.',
            ],
            answer: 'Ab `200` Stück arbeitet das Produkt kostendeckend; bei `300` Stück entstehen `4.500 €` Gewinn (`25 %` Umsatzrendite auf `18.000 €` Umsatz).',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'sheet',
              afterBite: 0,
              level: 1,
              prompt: 'Live-Sheet Gewichteter Notenschnitt: Berechne in `D2:D5` jeweils `Note * ECTS` (`=B2*C2`), in `C6` und `D6` die Summen (`SUMME`) und in `D7` den echten gewichteten Notenschnitt (`=D6/C6`).',
              rows: [
                ['Modul', 'Note', 'ECTS', 'Note × ECTS'],
                ['Statistik', '1,5', '6', ''],
                ['Informatik', '2,0', '9', ''],
                ['BWL', '3,0', '3', ''],
                ['Seminar', '1,0', '2', ''],
                ['Summe', '-', '', ''],
                ['Gewichteter Schnitt', '-', '-', ''],
              ],
              expect: {
                D2: '=B2*C2',
                D3: '=B3*C3',
                D4: '=B4*C4',
                D5: '=B5*C5',
                C6: '=SUMME(C2:C5)',
                D6: '=SUMME(D2:D5)',
                D7: '=D6/C6',
              },
              hints: [
                'Hilfsspalte `D2:D5`: `=B2*C2` (`9`, `18`, `9`, `2`).',
                'Summen: `C6 = SUMME(C2:C5)` (`20`), `D6 = SUMME(D2:D5)` (`38`); gewichteter Schnitt `D7 = D6/C6` (`1,9`).',
              ],
              explain: 'Summe `Note × ECTS = 38`, Summe `ECTS = 20` → gewichteter Notenschnitt exakt `1,9`!',
            },
            {
              type: 'sheet',
              afterBite: 1,
              level: 2,
              prompt: 'Live-Sheet Deckungsbeitrag & Marge: Berechne für alle drei Buchformate in `E2:E4` den Gesamt-Deckungsbeitrag (`=Menge*(Preis-VarKosten)`), in `F2:F4` die Marge (`=(Preis-VarKosten)/Preis`) und in `E5` den gesamten Deckungsbeitrag (`=SUMME(E2:E4)`).',
              rows: [
                ['Format', 'Menge', 'Preis (€)', 'Var. Kosten', 'Gesamt-DB (€)', 'Marge'],
                ['E-Book', '100', '20', '2', '', ''],
                ['Taschenbuch', '50', '16', '8', '', ''],
                ['Hardcover', '20', '40', '20', '', ''],
                ['Gesamt-DB', '-', '-', '-', '', '-'],
              ],
              expect: {
                E2: '=B2*(C2-D2)',
                E3: '=B3*(C3-D3)',
                E4: '=B4*(C4-D4)',
                F2: '=(C2-D2)/C2',
                F3: '=(C3-D3)/C3',
                F4: '=(C4-D4)/C4',
                E5: '=SUMME(E2:E4)',
              },
              hints: [
                'Gesamt-DB in `E2`: `=B2*(C2-D2)` (`100 * 18 = 1800`).',
                'Marge in `F2`: `=(C2-D2)/C2` (`18 / 20 = 0,9` = `90 %`).',
              ],
              explain: 'E-Book `1.800 €` (`90 %` Marge), Taschenbuch `400 €` (`50 %`), Hardcover `400 €` (`50 %`); Gesamt-DB = `2.600 €`.',
            },
            {
              type: 'estimate',
              afterBite: 1,
              level: 2,
              prompt: 'Break-even im Kopf überschlagen: Fixkosten `12.000 €`, Verkaufspreis `50 €`, variable Stückkosten `20 €`. Wie viele Stück müssen verkauft werden, um genau die Gewinnschwelle zu erreichen?',
              min: 100,
              max: 800,
              step: 25,
              unit: 'Stk',
              answer: 400,
              tolerance: 25,
              hints: ['Erst Stück-DB berechnen (`50 - 20 = 30 €`), dann `12.000 / 30`.'],
              explain: '`12.000 € / (50 € - 20 €) = 12.000 / 30 = 400` Stück.',
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Ein Online-Shop verkauft 90 % günstige Kabel (`10 %` Marge) und 10 % Luxus-Adapter (`70 %` Marge). Warum weist der Report trotzdem fälschlich `40 %` Gesamtmarge aus?',
              steps: [
                'Für Kabel steht in `F2` die Marge `0,10` (Umsatz `90.000 €`, Gewinn `9.000 €`).',
                'Für Adapter steht in `F3` die Marge `0,70` (Umsatz `10.000 €`, Gewinn `7.000 €`).',
                'In der Gesamtzeile `F4` steht `=MITTELWERT(F2:F3)` → `0,40` (`40 %`).',
              ],
              errorIndex: 2,
              fixes: [
                'Die Gesamtmarge darf nicht aus `MITTELWERT(F2:F3)` gebildet werden! Richtig ist `Gesamtgewinn / Gesamtumsatz` = `16.000 / 100.000 = 16 %`!',
                'Die Einzelmargen hätten addiert (`=SUMME(F2:F3)`) werden müssen.',
                'Kabel dürfen nicht in derselben Tabelle stehen wie Adapter.',
              ],
              correctFix: 0,
              hints: ['Vergleiche die Umsätze beider Produkte: Darf das 10-k€-Produkt genauso viel zählen wie das 90-k€-Produkt?'],
              explain: 'Der einfache Mittelwert von Prozentzahlen ignoriert die Umsatzgröße. Nur `Gesamtgewinn / Gesamtumsatz` (`16 %`) ist wirtschaftlich korrekt!',
            },
            {
              type: 'sheet',
              level: 3,
              prompt: 'Boss-Mission Break-even- & Gewinn-Cockpit: Vervollständige das Kennzahlen-Modell! Berechne Stück-DB (`B5`), Break-even-Menge (`B6`), Plan-Umsatz (`B8`), Plan-Gewinn (`B9`) und Umsatzrendite (`B10 = Gewinn/Umsatz`) ausschließlich über dynamische Zellbezüge.',
              rows: [
                ['Kennzahl', 'Wert'],
                ['Fixkosten pro Monat (€)', '12000'],
                ['Verkaufspreis je Stück (€)', '50'],
                ['Variable Stückkosten (€)', '20'],
                ['Stück-Deckungsbeitrag (€)', ''],
                ['Break-even-Menge (Stk)', ''],
                ['Plan-Absatzmenge (Stk)', '600'],
                ['Plan-Umsatz (€)', ''],
                ['Plan-Gewinn (€)', ''],
                ['Umsatzrendite (Dezimal)', ''],
              ],
              expect: {
                B5: '=B3-B4',
                B6: '=B2/B5',
                B8: '=B7*B3',
                B9: '=B7*B5-B2',
                B10: '=B9/B8',
              },
              hints: [
                '`B5 = B3-B4` (`30`), `B6 = B2/B5` (`400` Stück).',
                '`B8 = B7*B3` (`30000`), `B9 = B7*B5-B2` (`6000`), `B10 = B9/B8` (`0,2` = `20 %`).',
              ],
              explain: 'Stück-DB `30 €`, Break-even `400 Stk`, bei `600 Stk` Planabsatz entstehen `30.000 €` Umsatz, `6.000 €` Gewinn und exakt `20 %` (`0,2`) Umsatzrendite!',
            },
          ],
        }),
      },
    ],
    test: makeSet('sexc-st2-test', now, {
      kind: 'software',
      topic: 'Stufentest Stufe 2: Logik, Bedingungen & Kennzahlen',
      intro: '5 praxisnahe Prüfungsaufgaben zu `WENN`/`WENNS`, `SUMMEWENNS`, Fehlercodes, `WENNFEHLER` und gewichteten Kennzahlen.',
      labs: [],
      tasks: [
        {
          type: 'sheet',
          prompt: 'SaaS-Tarif-Cockpit (gewichteter ARPU): Berechne in `D2:D4` den Umsatz je Tarif (`=Kunden*Preis`), in `B5` und `D5` die Gesamtkunden und den Gesamtumsatz (`SUMME`) und in `D6` den echten gewichteten Durchschnittspreis pro Kunde (`=D5/B5`).',
          rows: [
            ['Tarif', 'Kunden', 'Preis (€)', 'Umsatz (€)'],
            ['Basic', '60', '10', ''],
            ['Pro', '30', '30', ''],
            ['Team', '10', '100', ''],
            ['Gesamt', '', '-', ''],
            ['Gewichteter Ø-Preis (€)', '-', '-', ''],
          ],
          expect: {
            D2: '=B2*C2',
            D3: '=B3*C3',
            D4: '=B4*C4',
            B5: '=SUMME(B2:B4)',
            D5: '=SUMME(D2:D4)',
            D6: '=D5/B5',
          },
          hints: [
            'Umsätze: `600`, `900`, `1000` → Gesamtumsatz `D5 = 2500`, Gesamtkunden `B5 = 100`.',
            'Gewichteter Ø-Preis in `D6 = D5/B5` (`25 €` – deutlich unter dem ungewichteten Schnitt von `46,67 €`!).',
          ],
          explain: 'Bei `100` Kunden und `2.500 €` Gesamtumsatz liegt der echte Durchschnittspreis (ARPU) bei genau `25 €`.',
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser `SUMMEWENNS`-Auswertung für bezahlte Aufträge aus der Region Süd.',
          steps: [
            '`A2:A40` = Region, `B2:B40` = Status, `C2:C40` = Umsatz (€).',
            'Formel: `=SUMMEWENNS(A2:A40; "Süd"; B2:B40; "bezahlt"; C2:C40)`.',
            'Das Ergebnis ist `0`, obwohl in `C2:C40` über 20.000 € bezahlte Süd-Aufträge stehen.',
          ],
          errorIndex: 1,
          fixes: [
            'Der Summenbereich `C2:C40` gehört bei `SUMMEWENNS` an Position 1: `=SUMMEWENNS(C2:C40; A2:A40; "Süd"; B2:B40; "bezahlt")`!',
            'Man muss `SUMMEWENN` statt `SUMMEWENNS` für zwei Bedingungen nutzen.',
            'Die Anführungszeichen um `"Süd"` müssen entfernt werden.',
          ],
          correctFix: 0,
          hints: ['Wo steht der Summenbereich bei `SUMMEWENNS`?'],
          explain: 'Bei `SUMMEWENNS` kommt der Summenbereich immer zuerst, danach folgen die `(Kriterienbereich; Kriterium)`-Paare.',
        },
        {
          type: 'classify',
          prompt: 'Ordne jeden Excel-Fehlercode seiner direkten Ursache zu.',
          groups: ['#DIV/0!', '#NAME?', '#BEZUG!', '#NV'],
          items: [
            { text: 'Gesuchte Kundennummer existiert nicht in der Tabelle', group: 3 },
            { text: 'Funktionsname falsch geschrieben (`=WENNFEHLR`)', group: 1 },
            { text: 'Zelle, auf die die Formel zeigte, wurde entfernt', group: 2 },
            { text: 'Nenner einer Quotenformel ist `0` oder leer', group: 0 },
          ],
          hints: ['`#NV` = nicht verfügbar (Suche); `#NAME?` = Tippfehler; `#BEZUG!` = gelöschte Zelle; `#DIV/0!` = Division durch 0.'],
          explain: 'Jeder Fehlercode weist eindeutig auf die Fehlerquelle hin.',
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die saubere Logik- und Fehlerabfang-Formel.',
          text: 'Bei einer `WENNS`-Staffel mit `>=` prüft man immer zuerst die {{1}} Schwelle und setzt ganz ans Ende `{{2}}; "Standard"` als Auffangnetz. Um erwartete `#DIV/0!`-Fälle bei `B2/C2` auf `0` zu setzen, schreibt man `={{3}}(B2/C2; 0)`.',
          gaps: [['höchste', 'größte', 'strengste'], ['WAHR', 'TRUE'], ['WENNFEHLER']],
          distractors: ['kleinste', 'FALSCH'],
          hints: ['Groß vor klein, `WAHR` als Fallback, `WENNFEHLER` als Schutzmantel.'],
          explain: 'Höchste Schwelle zuerst, `WAHR` als Standardzweig und `WENNFEHLER` gezielt für bekannte Sonderfälle.',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Stufe 2 sind richtig? (Wähle alle zutreffenden)',
          options: [
            'In `=WENN(B2>100; "Ja"; "Nein")` stehen Textausgaben in doppelten Anführungszeichen, Zahlen aber ohne.',
            'In `SUMMEWENNS` verbindet man einen Operator mit einer Zelle per `&`, z. B. `">="&E1`.',
            'Die Break-even-Menge berechnet sich als `Fixkosten / (Preis - variable Stückkosten)`.',
            'Der einfache `MITTELWERT` von Produktmargen liefert stets exakt dieselbe Gesamtmarge wie `Gesamtgewinn / Gesamtumsatz`.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Denke an das Kabel-/Adapter-Beispiel!'],
          explain: 'Ungewichtete Durchschnitte von Prozentzahlen sind falsch – die ersten drei Aussagen sind zentrale Excel-Regeln.',
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 2: Vertriebsbonus-, Controlling- & Break-even-Modell',
      brief: 'Entwirf ein kompaktes Controlling-Blatt für einen mittelständischen Software-Anbieter mit drei Teilen: (1) einer gestaffelten Bonus-Formel mit `WENNS` + `UND`, (2) bedingten Kennzahlen mit `SUMMEWENNS` / `ZÄHLENWENNS` auf einer Auftragsliste (`A2:D100`) und (3) einer abgesicherten Break-even- & Stückkosten-Kalkulation.',
      steps: [
        'Bonus-Staffel für Spalte `E2` entwerfen: `"Gold"` bei Umsatz `B2 >= 25000` UND Neukunden `C2 >= 5`; `"Silber"` ab `B2 >= 15000`; sonst `"Basis"`.',
        'Controlling-Abfragen über `A2:A100` (Region), `B2:B100` (Status), `C2:C100` (Tarif) und `D2:D100` (Umsatz): Gesamtumsatz aller `"bezahlt"`-Aufträge aus `"DACH"` oberhalb von Zelle `$G$1` sowie Anzahl aller `"Pro*"`-Aufträge.',
        'Fehler-Audit: Stückkosten `=F2/G2` so absichern, dass `G2 = 0` sauber `0` ergibt, aber echte Datenfehler erkannt bleiben – und begründen, warum blindes `WENNFEHLER` gefährlich sein kann.',
        'Break-even-Block skizzieren: Eingabezellen für Fixkosten (`18.000 €`), Preis (`75 €`), variable Kosten (`15 €`) → Formeln für Stück-DB, DB-Marge, Break-even-Menge und Plan-Gewinn bei `450` Kunden.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Fehlerfreie `WENNS` + `UND`-Formel in korrekter Schwellen-Reihenfolge mit `WAHR`-Fallback', points: 3 },
        { criterion: 'Korrekte `SUMMEWENNS`- und `ZÄHLENWENN(S)`-Syntax inkl. Summenbereich vorn, `">"&$G$1` und Wildcard `"Pro*"`', points: 3 },
        { criterion: 'Saubere Absicherung von Division durch 0 und klare Reflexion zu `WENNFEHLER` vs. echten Bugs', points: 2 },
        { criterion: 'Korrekte Break-even-Formeln (`Stück-DB = 60 €`, `Break-even = 300 Stk`, `Gewinn bei 450 = 9.000 €`)', points: 2 },
      ],
      starter:
        '1. Bonus-Staffel (WENNS + UND):\n=...\n\n2. Controlling-Kennzahlen (SUMMEWENNS & ZÄHLENWENN):\n=...\n=...\n\n3. Fehler-Audit & Stückkosten-Absicherung:\n...\n\n4. Break-even-Cockpit (Eingaben & Formeln):\n...',
      solution:
        '1. Bonus: `=WENNS(UND(B2>=25000; C2>=5); "Gold"; B2>=15000; "Silber"; WAHR; "Basis")`\n2. Controlling:\n- DACH bezahlt > G1: `=SUMMEWENNS(D2:D100; A2:A100; "DACH"; B2:B100; "bezahlt"; D2:D100; ">"&$G$1)`\n- Anzahl Pro-Tarife: `=ZÄHLENWENN(C2:C100; "Pro*")`\n3. Fehler-Audit: `=WENN(G2=0; 0; F2/G2)` (oder `=WENNFEHLER(F2/G2; 0)`). Vorteil von `WENN(G2=0; ...)`: Textfehler (`#WERT!`) oder gelöschte Zellen (`#BEZUG!`) werden nicht stumm als 0 versteckt.\n4. Break-even: B2=18000 (Fix), B3=75 (Preis), B4=15 (var. Kosten) → Stück-DB `B5 = B3-B4` (60 €), Marge `B6 = B5/B3` (80 %), Break-even `B7 = B2/B5` (300 Stk), Plan-Gewinn bei B8=450: `B9 = B8*B5-B2` (9.000 €).',
    },
  };

  /* ==========================================================================
     STUFE 3: TEXT, DATUM, DATENBEREINIGUNG & STRUKTUR (`sexc-st3`)
     ========================================================================== */

  const s3: Stage = {
    id: 'sexc-st3',
    name: 'Stufe 3: Text, Datum, Datenbereinigung & Struktur',
    goal: 'Rohdaten mit Textfunktionen bereinigen und zerlegen, Datums- und Zeitberechnungen (`* 24`, `NETTOARBEITSTAGE`, `MONATSENDE`) fehlerfrei lösen, echte formatierte Tabellen (`Strg+T`) mit Datenüberprüfung aufbauen und Excel per Power-Shortcuts blitzschnell steuern.',
    sheet: `# Excel Stufe 3 – Spickzettel: Text, Datum, Struktur & Shortcuts

- **Textfunktionen für Rohdaten:**
  - **Extrahieren:** \`=LINKS(A2; 2)\` (erste 2 Zeichen), \`=RECHTS(A2; 4)\` (letzte 4), \`=TEIL(A2; 4; 3)\` (ab Position 4 genau 3 Zeichen), \`=LÄNGE(A2)\` (Zeichenzahl).
  - **Position finden:** \`=FINDEN("-"; A2)\` (groß-/kleinschreibungssensitiv) vs. \`=SUCHEN("pro"; A2)\` (ignoriert Groß-/Kleinschreibung, erlaubt \`*\`).
  - **Bereinigen:** \`=GLÄTTEN(A2)\` entfernt überflüssige Leerzeichen vorn, hinten und doppelt dazwischen; \`=SÄUBERN(A2)\` entfernt unsichtbare Steuerzeichen; \`=GROSS(A2)\` / \`=KLEIN(A2)\` / \`=GROSS2(A2)\` (Anfangsbuchstaben Groß).
  - **Verbinden & Zerlegen:** \`=A2&" "&B2\` · \`=TEXTVERKETTEN(", "; WAHR; A2:D2)\` (mit Trenner & überspringt leere Zellen!) · \`=TEXTTEILEN(A2; "-")\` (Excel 365: zerlegt automatisch in Spalten!).
- **Datum & Zeit richtig rechnen:**
  - **Internes Prinzip:** Jedes Datum ist eine **ganze Zahl** (Tage seit \`01.01.1900\`), jede Uhrzeit ein **Bruchteil eines Tages** (\`0,25\` = 06:00, \`0,5\` = 12:00, \`0,75\` = 18:00).
  - **Stundenabrechnung:** Zeitdifferenz \`=(Ende-Start)\` liefert einen Tagesbruch! Für **Dezimalstunden** (zum Multiplizieren mit dem Stundensatz) zwingend **\`* 24\`** rechnen: \`=(C2-B2)*24\`.
  - **Wichtige Datumsfunktionen:** \`=HEUTE()\` (aktuelles Datum), \`=MONATSENDE(A2; 0)\` (letzter Tag des Monats), \`=DATEDIF(Start; Ende; "Y")\` (volle Jahre/Alter), \`=NETTOARBEITSTAGE(Start; Ende; Feiertage)\` (Werktage Mo–Fr ohne Feiertage).
- **Formatierte Tabellen (\`Strg+T\`) & Datenqualität:**
  - \`Strg+T\` verwandelt einen Zellbereich in ein **intelligentes Tabellen-Objekt**: neue Zeilen übernehmen Formeln automatisch, Diagramme & Pivots wachsen mit, Ergebniszeile per Klick.
  - **Strukturierte Verweise:** \`=[@Menge]*[@Preis]\` statt \`=B2*C2\` und \`=SUMME(Umsatz[Betrag])\` statt starrer Bereiche.
  - **Datenqualität:** *Daten → Duplikate entfernen*, *Datenüberprüfung (Liste)* für fehlerfreie Dropdowns, *Bedingte Formatierung* für visuelle Ampeln & Ausreißer.
- **Power-Shortcuts (Windows / macOS):**
  - \`Strg+Pfeil\` (\`⌘+Pfeil\`): ans Blockende springen · \`Strg+Shift+Pfeil\`: bis Blockende markieren
  - \`F2\`: aktive Zelle direkt bearbeiten · \`F4\`: \`$\`-Bezug umschalten
  - \`Alt+=\`: AutoSumme · \`Strg+T\`: Als Tabelle formatieren · \`Strg+Shift+L\`: AutoFilter an/aus · \`Strg+#\` (DE) / \`Strg+\`\`: alle Formeln im Blatt sichtbar machen`,
    lessons: [
      /* ---------- Lektion 9 ---------- */
      {
        id: 'sexc-l9',
        title: 'Textfunktionen für Rohdaten',
        goal: 'Unsaubere Rohdaten mit `LINKS`, `RECHTS`, `TEIL`, `GLÄTTEN`, `GROSS2`, `TEXTVERKETTEN` und `TEXTTEILEN` systematisch bereinigen und strukturiert auswerten.',
        set: makeSet('sexc-l9-set', now, {
          kind: 'software',
          topic: 'Textfunktionen & Rohdaten-Bereinigung',
          intro: 'Echte Export-Dateien aus Shops und CRM-Systemen sind selten sauber: doppelte Leerzeichen, wilde Großschreibung und zusammengeschmolzene Artikelcodes bändigst du mit Textfunktionen in Sekunden.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'CRM-Import-Rettung vor dem Newsletter',
            role: 'Data-Operations-Profi',
            setting: 'Ein CSV-Export liefert Namen wie `"  anna   MÜLLER "` und Bestellcodes wie `"DE-482-PRO"`. Bevor das Controlling und der Versand damit arbeiten können, müssen die Strings normiert und zerlegt werden.',
            goal: 'Alle zentralen Textfunktionen sicher kombinieren und die bereinigten Bestelldaten im Live-Sheet auswerten.',
          },
          commands: [
            { cmd: 'Teilstrings ausschneiden', shortcut: '=LINKS / =RECHTS / =TEIL', where: 'Formel', desc: 'Extrahiert Zeichen vom Anfang, vom Ende oder ab einer bestimmten Startposition.' },
            { cmd: 'Leerzeichen & Großschreibung', shortcut: '=GROSS2(GLÄTTEN(A2))', where: 'Formel', desc: 'Entfernt doppelte/Rand-Leerzeichen und setzt Wortanfänge sauber groß.' },
            { cmd: 'Modern verketten & teilen', shortcut: '=TEXTVERKETTEN / =TEXTTEILEN', where: 'Excel 2019 / 365', desc: 'Verbindet Bereiche mit Trenner (ohne leere Lücken) oder zerlegt Strings automatisch auf Spalten.' },
          ],
          glossary: [
            { term: 'LINKS / RECHTS / TEIL', def: '`LINKS(Text; n)` nimmt die ersten `n` Zeichen, `RECHTS(Text; n)` die letzten `n`, `TEIL(Text; Start; Anzahl)` schneidet mitten heraus.' },
            { term: 'FINDEN vs. SUCHEN', def: 'Beide liefern die Startposition eines Teiltexts – `FINDEN` unterscheidet Groß-/Kleinschreibung strikt, `SUCHEN` ignoriert sie und unterstützt `*`/`?`.' },
            { term: 'GLÄTTEN (TRIM)', def: 'Löscht alle führenden, nachgestellten und mehrfachen Leerzeichen innerhalb eines Textes (lässt genau ein Leerzeichen zwischen Wörtern).' },
            { term: 'TEXTVERKETTEN / TEXTTEILEN', def: '`TEXTVERKETTEN(Trenner; Leer_ignorieren; Bereich)` verbindet ganze Bereiche sauber; `TEXTTEILEN(Text; Trenner)` spaltet einen Text dynamisch in mehrere Zellen.' },
          ],
          figures: [
            {
              caption: 'Wie LINKS, TEIL und RECHTS den Artikelcode "DE-482-PRO" präzise in seine Bausteine zerlegen.',
              diagram: {
                type: 'table',
                title: 'Zerlegung von "DE-482-PRO" (Zelle A2)',
                headers: ['Formel', 'Positionen', 'Ergebnis'],
                rows: [
                  ['=LINKS(A2; 2)', 'Zeichen 1–2', '"DE" (Ländercode)'],
                  ['=TEIL(A2; 4; 3)', 'ab Pos. 4, 3 Zeichen', '"482" (Nummer)'],
                  ['=RECHTS(A2; 3)', 'letzte 3 Zeichen', '"PRO" (Tarif)'],
                  ['=LÄNGE(A2)', 'Gesamtlänge', '10'],
                ],
              },
            },
          ],
          hook: {
            title: 'Erst tippen: Warum findet `ZÄHLENWENN` den Kunden `"Anna"` nicht, obwohl `"Anna "` in der Zelle steht?',
            text: 'Optisch sehen `"Anna"` und `"Anna "` im Tabellenblatt völlig identisch aus – doch am Ende versteckt sich ein unsichtbares Leerzeichen. Welche Funktion entfernt diese heimtückischen Leerzeichen?',
            analogy: 'Ein unsichtbares Leerzeichen am Wortende ist wie ein falscher Buchstabe im Passwort: Das Auge sieht ihn nicht, aber Excel lehnt den Treffer eiskalt ab!',
            check: {
              type: 'choice',
              q: 'Welche Excel-Funktion entfernt überflüssige Leerzeichen am Anfang, am Ende und doppelt zwischen Wörtern?',
              options: ['`SÄUBERN`', '`GLÄTTEN`', '`KLEIN`'],
              correct: 1,
              why: '`=GLÄTTEN(A2)` (engl. `TRIM`) entfernt sämtliche Rand- und Mehrfach-Leerzeichen – die Nummer-1-Waffe gegen unsichtbare Import-Fehler!',
            },
          },
          bites: [
            {
              title: 'Extrahieren mit `LINKS`, `RECHTS`, `TEIL` & `FINDEN`/`SUCHEN`',
              text: 'Stecken in einem Code wie `"DE-482-PRO"` (in `A2`) mehrere Informationen, schneidest du sie gezielt heraus:\n- **`=LINKS(A2; 2)`** → `"DE"`\n- **`=TEIL(A2; 4; 3)`** → ab Position `4` genau `3` Zeichen → `"482"`\n- **`=RECHTS(A2; 3)`** → `"PRO"`\nIst die Länge vor einem Trennzeichen variabel (z. B. `"anna.weber@firma.de"`), suchst du das `@` dynamisch mit **`FINDEN("@"; A2)`** (groß-/klein-sensitiv) oder **`SUCHEN("@"; A2)`** (ignoriert Groß-/Kleinschreibung): **`=LINKS(A2; FINDEN("@"; A2)-1)`** extrahiert immer exakt den Benutzernamen vor dem `@`!',
              analogy: '`LINKS`, `RECHTS` und `TEIL` sind wie eine Präzisionsschere mit Lineal – und `FINDEN` setzt die Schnittmarke automatisch an die richtige Stelle.',
              takeaway: '`LINKS`/`RECHTS`/`TEIL` schneiden feste Längen; zusammen mit `FINDEN`/`SUCHEN` gelingen auch variable Trennstellen.',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'In `A2` steht `"CH-750-VIP"`. Welche Formel extrahiert genau `"750"`? `=___(A2; 4; 3)`',
                answer: ['TEIL', 'MID'],
                options: ['TEIL', 'LINKS', 'RECHTS', 'FINDEN'],
                why: '`TEIL(Text; Startposition; Anzahl)` startet bei Zeichen 4 (`7`) und nimmt genau 3 Zeichen (`"750"`).',
              },
            },
            {
              title: 'Bereinigen mit `GLÄTTEN`, `SÄUBERN` & `GROSS2`',
              text: 'Rohdaten aus Formularen sehen oft wild aus: `"  mAX   mÜLLER  "`. Mit einer kurzen Funktions-Kombination werden sie in einem Zug druckreif:\n**`=GROSS2(GLÄTTEN(A2))`** → `"Max Müller"`!\n- **`GLÄTTEN`** streicht führende, nachgestellte und doppelte Leerzeichen.\n- **`SÄUBERN`** entfernt zusätzlich unsichtbare Zeilenumbrüche und Steuerzeichen aus Web-Exports.\n- **`GROSS`** macht ALLES GROSS, **`KLEIN`** alles klein, und **`GROSS2`** setzt genau den ersten Buchstaben jedes Wortes groß.',
              pitfall: 'Achtung bei `LINKS`/`TEIL` auf Zahlen-Codes: Textfunktionen geben **immer Text** zurück! `"482"` aus `=TEIL(A2;4;3)` ist Text – zum Rechnen mit `*1` oder `WERT(...)` in eine echte Zahl wandeln.',
              takeaway: '`=GROSS2(GLÄTTEN(A2))` bereinigt Leerzeichen und Großschreibung in einem Schritt; Textfunktionen liefern stets Text.',
              check: {
                type: 'choice',
                q: 'Was liefert `=GROSS2(GLÄTTEN("  LENA   MEYER "))`?',
                options: ['`"LENA MEYER"`', '`"Lena Meyer"`', '`"lena meyer"`'],
                correct: 1,
                why: '`GLÄTTEN` macht daraus `"LENA MEYER"`, und `GROSS2` formatiert jedes Wort sauber mit großem Anfangsbuchstaben (`"Lena Meyer"`).',
              },
            },
            {
              title: 'Modern verbinden & zerlegen: `&`, `TEXTVERKETTEN` & `TEXTTEILEN`',
              text: 'Zum Zusammenbauen einzelner Zellen reicht oft der Operator **`&`**: `=A2&" "&B2` (vergisst man `" "`, kleben Vor- und Nachname aneinander!). Bei ganzen Spalten oder optionalen Adresszeilen glänzt **`TEXTVERKETTEN`**:\n`=TEXTVERKETTEN(", "; WAHR; A2:D2)`\nDas zweite Argument `WAHR` überspringt leere Zellen automatisch – keine hässlichen doppelten Kommas `", , "` mehr! Und in Excel 365 zerlegt **`=TEXTTEILEN(A2; "-")`** einen Code wie `"DE-482-PRO"` ohne jede `LINKS`/`TEIL`-Arithmetik sofort in drei Nachbarspalten.',
              contrast: {
                myth: 'Um drei Zellen mit Trenner zu verbinden, schreibt man `=VERKETTEN(A2; B2; C2)`.',
                reality: '`VERKETTEN` fügt keinen automatischen Trenner ein und erzeugt bei leeren Zellen hässliche Lücken – `TEXTVERKETTEN(", "; WAHR; A2:C2)` löst beides sauber!',
                why: 'In modernem Excel spart `TEXTVERKETTEN` (und sein Gegenstück `TEXTTEILEN`) jede Menge Fehler und Tipparbeit.',
              },
              takeaway: '`TEXTVERKETTEN(Trenner; WAHR; Bereich)` verbindet ganze Bereiche ohne Leer-Lücken; `TEXTTEILEN` zerlegt Strings dynamisch.',
              check: {
                type: 'tf',
                statement: 'In `=TEXTVERKETTEN(", "; WAHR; A2:C2)` sorgt das zweite Argument `WAHR` dafür, dass leere Zellen automatisch übersprungen werden.',
                answer: true,
                why: 'Genau! Ist `B2` leer, entsteht `"Anna, Zürich"` statt `"Anna, , Zürich"`.',
              },
            },
          ],
          example: {
            problem: 'Aus `"  anna   schmidt "` (`A2`) und `"DE-104-PRO"` (`B2`) sollen ein sauberer Anzeigename und der 2-stellige Ländercode erzeugt sowie per `TEXTVERKETTEN` als `"Anna Schmidt (DE)"` zusammengeführt werden.',
            steps: [
              'Namen bereinigen: `C2 = GROSS2(GLÄTTEN(A2))` → `"Anna Schmidt"`.',
              'Ländercode abschneiden: `D2 = LINKS(B2; 2)` → `"DE"`.',
              'Kombinieren mit `&`: `E2 = C2 & " (" & D2 & ")"` → `"Anna Schmidt (DE)"`.',
            ],
            answer: 'Aus chaotischem Roh-Export entstehen reproduzierbare, fehlerfreie Stammdaten für jeden Folge-Report.',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'cloze',
              afterBite: 1,
              level: 1,
              prompt: 'Ergänze die drei Textfunktionen für den Code `"AT-305-VIP"` in `A2` und einen unsauberen Namen in `B2`.',
              text: 'Die ersten 2 Zeichen holst du mit `={{1}}(A2; 2)`, die 3 Ziffern ab Stelle 4 mit `={{2}}(A2; 4; 3)` und überflüssige Leerzeichen in `B2` entfernst du mit `={{3}}(B2)`.',
              gaps: [['LINKS'], ['TEIL'], ['GLÄTTEN']],
              distractors: ['RECHTS', 'FINDEN'],
              hints: ['Anfang = `LINKS`, Mitte = `TEIL`, Leerzeichen weg = `GLÄTTEN`.'],
              explain: '`LINKS(A2;2)` → `"AT"`, `TEIL(A2;4;3)` → `"305"`, `GLÄTTEN(B2)` entfernt Rand- und Doppel-Leerzeichen.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 1,
              prompt: 'Ordne jede Rohdaten-Aufgabe der passendsten Textfunktion zu.',
              groups: ['Extrahieren (LINKS/RECHTS/TEIL)', 'Bereinigen (GLÄTTEN/GROSS2)', 'Verbinden/Zerlegen (TEXTVERKETTEN/TEXTTEILEN)'],
              items: [
                { text: 'Die letzten 4 Ziffern einer IBAN abschneiden', group: 0 },
                { text: 'Doppelte Leerzeichen aus einem CRM-Export entfernen', group: 1 },
                { text: 'Vorname, Zweitname (oft leer) und Nachname mit Leerzeichen zusammenfügen', group: 2 },
                { text: '"max mustermann" in "Max Mustermann" umwandeln', group: 1 },
                { text: 'Artikelcode "DE-482-PRO" am Bindestrich in 3 Spalten aufteilen', group: 2 },
                { text: 'Mittlere 3 Ziffern einer Produktnummer auslesen', group: 0 },
              ],
              hints: ['Abschneiden = Extrahieren; Putzen/Schreibweise = Bereinigen; Zusammenbauen/Aufspalten = Verbinden/Zerlegen.'],
              explain: 'Mit diesen drei Werkzeugkategorien meisterst du nahezu jede Textbereinigung in Excel.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Warum kleben in Spalte `C` alle Vor- und Nachnamen ohne Abstand zusammen (`"AnnaWeber"`), und warum scheitert `FINDEN("pro"; "DE-482-PRO")` mit `#WERT!`?',
              steps: [
                'Vorname `"Anna"` steht in `A2`, Nachname `"Weber"` in `B2`.',
                'In `C2` steht `=A2&B2` (kein Leerzeichen dazwischen!), und in `D2` sucht `=FINDEN("pro"; "DE-482-PRO")` klein nach großem `"PRO"`.',
                'Das Ergebnis ist `"AnnaWeber"` bzw. `#WERT!`.',
              ],
              errorIndex: 1,
              fixes: [
                'Zwischen `A2` und `B2` gehört `" "` (`=A2&" "&B2` bzw. `TEXTVERKETTEN`), und für groß-/klein-unabhängige Suche nimmt man `SUCHEN("pro"; ...)` statt `FINDEN`!',
                'Der Operator `&` funktioniert nur für Zahlen.',
                '`FINDEN` arbeitet nur auf den ersten 3 Buchstaben einer Zelle.',
              ],
              correctFix: 0,
              hints: ['Vergleiche `FINDEN` vs. `SUCHEN` und achte auf das fehlende Leerzeichen `" "` beim `&`-Verbinden!'],
              explain: '`&` fügt keinen automatischen Abstand ein (`=A2&" "&B2`), und `FINDEN` ist strikt case-sensitive – `SUCHEN` ignoriert Groß-/Kleinschreibung.',
            },
            {
              type: 'order',
              level: 2,
              prompt: 'Bringe diese saubere Text-Bereinigungspipeline für einen unsauberen Bestell-Export in die sinnvollste Reihenfolge.',
              items: [
                'Überflüssige Leerzeichen mit `GLÄTTEN` entfernen',
                'Groß-/Kleinschreibung mit `GROSS2` vereinheitlichen',
                'Bestellcodes mit `TEXTTEILEN` oder `LINKS`/`TEIL` in Einzelspalten zerlegen',
                'Bereinigte Felder per `TEXTVERKETTEN` für das Versandetikett zusammenführen',
              ],
              hints: ['Erst putzen und normieren, dann zerlegen, ganz am Schluss für die Ausgabe wieder verketten.'],
              explain: 'Wer zuerst glättet und normiert, verhindert fehlerhafte Trennpositionen beim anschließenden Zerlegen und Verketten.',
            },
            {
              type: 'sheet',
              level: 3,
              prompt: 'Boss-Mission Auswertung nach dem Rohdaten-Split: Die Codes wurden bereits sauber in Region, Menge und Einzelpreis zerlegt. Berechne im Live-Sheet je Bestellung den Umsatz (`E2:E5 = C2*D2`), in `C6` die Gesamtmenge (`SUMME`), in `E6` den Gesamtumsatz (`SUMME`) und in `D6` den gewichteten Ø-Stückpreis (`=E6/C6`).',
              rows: [
                ['Code', 'Region', 'Menge', 'Preis (€)', 'Umsatz (€)'],
                ['DE-101', 'Nord', '5', '40', ''],
                ['DE-102', 'Süd', '8', '25', ''],
                ['AT-201', 'Ost', '4', '75', ''],
                ['CH-301', 'West', '3', '100', ''],
                ['Gesamt / Ø-Preis', '-', '', '', ''],
              ],
              expect: {
                E2: '=C2*D2',
                E3: '=C3*D3',
                E4: '=C4*D4',
                E5: '=C5*D5',
                C6: '=SUMME(C2:C5)',
                E6: '=SUMME(E2:E5)',
                D6: '=E6/C6',
              },
              hints: [
                'Zeilenumsätze: `200`, `200`, `300`, `300` → Gesamtumsatz `E6 = 1000`, Gesamtmenge `C6 = 20`.',
                'Gewichteter Ø-Stückpreis in `D6`: `=E6/C6` (`1000 / 20 = 50 €`).',
              ],
              explain: 'Sauber bereinigte Zahlen lassen sich direkt aggregieren: `20` Stück, `1.000 €` Gesamtumsatz und genau `50 €` gewichteter Durchschnittspreis!',
            },
          ],
        }),
      },

      /* ---------- Lektion 10 ---------- */
      {
        id: 'sexc-l10',
        title: 'Datum & Zeit richtig rechnen',
        goal: 'Excel-Seriennummern für Daten & Uhrzeiten durchschauen, `HEUTE`, `DATEDIF`, `NETTOARBEITSTAGE` und `MONATSENDE` sicher nutzen und Stundenabrechnungen mit `* 24` live im Sheet meistern.',
        set: makeSet('sexc-l10-set', now, {
          kind: 'software',
          topic: 'Datum, Uhrzeit, Arbeitstage & Stundenabrechnung',
          intro: 'Warum ergibt `17:00 - 09:00` multipliziert mit `50 €/h` plötzlich nur `16,67 €` statt `400 €`? Weil hinter jeder Uhrzeit in Excel ein genial einfaches Zahlensystem steckt!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Zeiterfassung & Projektabrechnung ohne Faktor-24-Falle',
            role: 'Projekt-Controller',
            setting: 'Eine Agentur rechnet Entwicklerstunden ab. In der alten Vorlage fehlte der Faktor `* 24` bei den Uhrzeit-Differenzen – die Rechnungen fielen 24-mal zu klein aus!',
            goal: 'Das interne Seriennummern-Prinzip verstehen, Datumsfunktionen souverän einsetzen und zwei Live-Stundenzettel fehlerfrei berechnen.',
          },
          commands: [
            { cmd: 'Aktuelles Datum (statisch) einfügen', shortcut: 'Ctrl+.', where: 'Deutsches Excel (Zelle)', desc: 'Fügt das heutige Datum als festen Wert ein (ändert sich morgen nicht).' },
            { cmd: 'Aktuelles Datum (dynamisch)', shortcut: '=HEUTE()', where: 'Formel', desc: 'Aktualisiert sich bei jedem Öffnen der Datei auf das aktuelle Tagesdatum.' },
            { cmd: 'Uhrzeit-Differenz in Dezimalstunden', shortcut: '=(Ende-Start)*24', where: 'Stundenabrechnung', desc: 'Wandelt Excels Tagesbruch in echte Dezimalstunden für die Lohnberechnung um.' },
          ],
          glossary: [
            { term: 'Excel-Seriennummer (Datum)', def: 'Jedes Datum ist eine ganze Zahl – der `01.01.1900` ist `1`, jeder weitere Tag addiert `+1` (`B2 - A2` ergibt direkt die Anzahl Tage!).' },
            { term: 'Uhrzeit als Tagesbruch', def: 'Eine Uhrzeit ist ein Bruchteil von `1 Tag` (`24 h`): `06:00 = 0,25`, `12:00 = 0,5`, `18:00 = 0,75`.' },
            { term: 'NETTOARBEITSTAGE', def: '`=NETTOARBEITSTAGE(Start; Ende; [Feiertage])` zählt alle Werktage (Mo–Fr) inklusive Start- und Endtag minus optionaler Feiertagsliste.' },
            { term: 'MONATSENDE / DATEDIF', def: '`=MONATSENDE(Datum; 0)` liefert den letzten Tag des laufenden Monats (ideal für Zahlungsziele); `=DATEDIF(Geb; HEUTE(); "Y")` liefert volle Jahre.' },
          ],
          figures: [
            {
              caption: 'So speichert Excel Uhrzeiten intern als Bruchteil eines 24-Stunden-Tages – deshalb rechnet man für Dezimalstunden mal 24!',
              diagram: {
                type: 'table',
                title: 'Uhrzeit → Excel-Internwert → Dezimalstunden (*24)',
                headers: ['Uhrzeit', 'Interner Tagesbruch', 'Rechnung (*24)', 'Dezimalstunden'],
                rows: [
                  ['06:00', '0,25', '0,25 * 24', '6 h'],
                  ['09:00', '0,375', '0,375 * 24', '9 h'],
                  ['12:00', '0,50', '0,50 * 24', '12 h'],
                  ['18:00', '0,75', '0,75 * 24', '18 h'],
                ],
              },
            },
          ],
          hook: {
            title: 'Erst tippen: Du arbeitest von `09:00` bis `17:00` (8 Stunden) für `50 €/h`. Was liefert `=(Ende-Start)*50` OHNE `* 24`?',
            text: 'In `B2` steht `09:00`, in `C2` steht `17:00`. `C2 - B2` ist intern exakt `8/24 = 0,3333` (ein Drittel Tag!). Was passiert, wenn du das direkt mit `50 €` multiplizierst?',
            analogy: 'Wenn dein Stundensatz pro *Stunde* gilt, deine Zahl aber *Tage* misst (`0,333 Tage`), verwechselst du Äpfel mit 24er-Kisten!',
            check: {
              type: 'choice',
              q: 'Warum liefert `=(C2-B2)*50` für 8 Stunden (`09:00` bis `17:00`) nur `16,67 €` statt `400 €`?',
              options: [
                'Weil Excel Uhrzeiten in Minuten statt Stunden speichert',
                'Weil `C2-B2` den Bruchteil eines 24-Stunden-Tages (`0,3333`) liefert – es fehlt der Faktor `* 24`!',
                'Weil Excel keine Subtraktion von Uhrzeiten erlaubt',
              ],
              correct: 1,
              why: '`(0,3333 Tage) * 24 = 8 Stunden`; erst danach mal `50 €/h` ergibt die richtigen `400 €`!',
            },
          },
          bites: [
            {
              title: 'Das Geheimnis hinter Excel-Daten: Seriennummern & Tagesbrüche',
              text: 'Für Excel gibt es eigentlich gar keinen eigenen „Datumstyp“ – jedes Datum ist einfach eine **ganze Zahl** (gezählt ab dem `01.01.1900` = `1`). Der `01.01.2025` ist zum Beispiel `45658`. Deshalb kannst du mit Daten direkt rechnen: **`=B2 - A2`** ergibt die exakte Anzahl Tage zwischen zwei Terminen, und **`=A2 + 14`** addiert genau 14 Tage für ein Zahlungsziel! Und **Uhrzeiten** sind die **Nachkommastellen** eines Tages: `0,25` = `06:00 Uhr`, `0,5` = `12:00 Uhr`, `0,75` = `18:00 Uhr`.',
              analogy: 'Wie ein Kilometerzähler mit Nachkommastelle: Vor dem Komma stehen die ganzen Tage seit 1900, hinter dem Komma der Fortschritt des laufenden 24-Stunden-Tages.',
              takeaway: 'Datum = ganze Zahl (Tage seit 01.01.1900); Uhrzeit = Bruchteil eines Tages (`0,5 = 12:00 Uhr`).',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Welcher Dezimalzahl entspricht exakt `12:00 Uhr` mittags intern in Excel?',
                answer: ['0,5', '0.5'],
                options: ['0,5', '12', '0,12', '0,25'],
                why: '12 von 24 Stunden sind exakt ein halber Tag = `0,5`.',
              },
            },
            {
              title: 'Dynamische Datumsfunktionen: `HEUTE`, `MONATSENDE`, `DATEDIF`',
              text: 'Für Fristen, Alter und Monatsabschlüsse brauchst du vier Werkzeuge:\n- **`=HEUTE()`** (leere Klammern!): zeigt immer das aktuelle Tagesdatum (für Fälligkeiten: `=Fälligkeit - HEUTE()`).\n- **`=TAG(A2)`**, **`=MONAT(A2)`**, **`=JAHR(A2)`**: zerlegen ein Datum in Zahl-Bestandteile (z. B. für Gruppierungen nach Monat).\n- **`=MONATSENDE(A2; 0)`**: springt exakt auf den letzten Tag des aktuellen Monats (`28./29./30./31.` automatisch richtig!), `MONATSENDE(A2; 1)` auf das Ende des Folgemonats.\n- **`=DATEDIF(Start; Ende; "Y")`**: berechnet volle Jahre (z. B. Alter oder Betriebszugehörigkeit; `"M"` für volle Monate).',
              pitfall: '`=HEUTE()` ändert sich jeden Tag neu! Für ein Rechnungsdatum, das eingefroren bleiben soll, nutzt du stattdessen das Kürzel `Strg+.` (statisches Datum).',
              takeaway: '`HEUTE()` läuft dynamisch mit; `MONATSENDE(Datum; 0)` trifft immer das exakte Monatsende; `DATEDIF(...; "Y")` berechnet volle Jahre.',
              check: {
                type: 'choice',
                q: 'Welche Funktion liefert für den `12.02.2024` (Schaltjahr) automatisch den `29.02.2024` als Zahlungsfrist zum Monatsende?',
                options: ['`=MONATSENDE(A2; 0)`', '`=A2+18`', '`=MONAT(A2)`'],
                correct: 0,
                why: '`MONATSENDE(A2; 0)` berücksichtigt automatisch 28, 29, 30 oder 31 Tage je nach Monat und Schaltjahr.',
              },
            },
            {
              title: 'Werktage (`NETTOARBEITSTAGE`) & Stundenabrechnung (`* 24`)',
              text: 'Willst du die echten Arbeitstage eines Projekts ohne Wochenenden und Feiertage zählen, nimmst du **`=NETTOARBEITSTAGE(Start; Ende; Feiertagsbereich)`** (Mo–Fr, Feiertage optional als Zellbereich `$F$2:$F$10`). Und für jede **Stundenabrechnung** gilt die eiserne Formel:\n**`=(Endzeit - Startzeit) * 24`** (und bei eingetragener Pause in Dezimalstunden: `=(Ende - Start)*24 - Pause`).\nErst nach dem `* 24` hast du echte Dezimalstunden (z. B. `7,5 h`), die du sicher mit dem Stundensatz multiplizieren und per `SUMME` addieren kannst!',
              contrast: {
                myth: 'Wenn meine Arbeitszeit-Zelle `08:00` anzeigt, rechnet Excel bei `=D2*40` automatisch `8 × 40 = 320 €`.',
                reality: 'Die Anzeige `08:00` ist nur ein Format – intern steht dort `0,3333` Tage! Ohne `* 24` rechnet Excel `0,3333 × 40 = 13,33 €`!',
                why: 'Wandle Uhrzeit-Differenzen vor jeder Lohn- oder Budget-Multiplikation zwingend mit `* 24` in Dezimalstunden um.',
              },
              takeaway: '`NETTOARBEITSTAGE` zählt Mo–Fr minus Feiertage; jede Uhrzeit-Differenz wird per `* 24` zur echten Dezimalstunde!',
              check: {
                type: 'tf',
                statement: 'Die Formel `=(0,75 - 0,375) * 24` berechnet exakt `9` Dezimalstunden (18:00 Uhr minus 09:00 Uhr).',
                answer: true,
                why: '`0,75 - 0,375 = 0,375` Tage, und `0,375 × 24 = 9` Stunden!',
              },
            },
          ],
          example: {
            problem: 'Ein Berater arbeitet von `09:00` (`0,375`) bis `18:00` (`0,75`) mit `1` Stunde Pause bei `90 €/h` Stundensatz.',
            steps: [
              'Uhrzeit-Differenz in Dezimalstunden umrechnen: `=(0,75 - 0,375) * 24` → `9` Stunden.',
              'Pause abziehen: `=9 - 1` → `8` abrechenbare Stunden.',
              'Mit absolut fixiertem Stundensatz multiplizieren: `=8 * $E$1` → `720 €`.',
            ],
            answer: 'Durch `* 24` stimmen sowohl die Stunden (`8 h`) als auch das Honorar (`720 €`) auf den Cent genau.',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Welchen Dezimalwert speichert Excel intern für die Uhrzeit `06:00 Uhr` morgens (ohne Datumsanteil)?',
              answer: {
                type: 'choice',
                value: '0,25 (ein Viertel eines 24-Stunden-Tages)',
                options: [
                  '6,00 (direkt in Stunden)',
                  '0,25 (ein Viertel eines 24-Stunden-Tages)',
                  '360 (in Minuten seit Mitternacht)',
                  '0,06 (als Prozentwert)',
                ],
              },
              hints: ['Teile `6` Stunden durch `24` Stunden pro Tag.'],
              steps: ['`6 / 24 = 0,25`. Darum ergibt `0,25 * 24 = 6` Stunden.'],
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 1,
              prompt: 'Ergänze die beiden wichtigsten Formeln für Arbeitstage und Stundenabrechnung.',
              text: 'Um alle Werktage (Mo–Fr) zwischen `A2` und `B2` abzüglich der Feiertagsliste in `$F$2:$F$10` zu zählen, schreibst du `={{1}}(A2; B2; $F$2:$F$10)`. Um eine Uhrzeit-Differenz `(C2-B2)` in echte Dezimalstunden umzuwandeln, multiplizierst du sie mit {{2}}.',
              gaps: [['NETTOARBEITSTAGE', 'NETWORKDAYS'], ['24']],
              distractors: ['DATEDIF', '60'],
              hints: ['Werktage-Funktion beginnt mit `NETTO...`; ein Tag hat `24` Stunden.'],
              explain: '`NETTOARBEITSTAGE` berücksichtigt Wochenenden & Feiertage; `* 24` wandelt Tagesbrüche in Dezimalstunden um.',
            },
            {
              type: 'sheet',
              afterBite: 2,
              level: 2,
              prompt: 'Live-Sheet Wochen-Stundenzettel (Dezimalstunden): Berechne in `E2:E6` die tägliche Netto-Arbeitszeit (`=Ende - Start - Pause`), in `E7` die Gesamtstunden der Woche (`SUMME`) und in `E8` den Wochenlohn (`=E7*$C$8` mit dem Stundensatz in `C8`).',
              rows: [
                ['Tag', 'Start (h)', 'Ende (h)', 'Pause (h)', 'Arbeitszeit (h)'],
                ['Montag', '8,5', '17', '0,5', ''],
                ['Dienstag', '8', '16,5', '0,5', ''],
                ['Mittwoch', '9', '18', '1', ''],
                ['Donnerstag', '8,5', '17,5', '0,5', ''],
                ['Freitag', '8', '16', '0,5', ''],
                ['Gesamtstunden', '-', '-', '-', ''],
                ['Wochenlohn (€)', 'Stundensatz:', '35', '-', ''],
              ],
              expect: {
                E2: '=C2-B2-D2',
                E3: '=C3-B3-D3',
                E4: '=C4-B4-D4',
                E5: '=C5-B5-D5',
                E6: '=C6-B6-D6',
                E7: '=SUMME(E2:E6)',
                E8: '=E7*$C$8',
              },
              hints: [
                'Tageszeit in `E2`: `=C2-B2-D2` (`17 - 8,5 - 0,5 = 8` Stunden).',
                'Wochensumme `E7 = SUMME(E2:E6)` (`40 h`), Wochenlohn `E8 = E7*$C$8` (`40 × 35 = 1400 €`).',
              ],
              explain: 'Tageszeiten `8 / 8 / 8 / 8,5 / 7,5 h` summieren sich exakt auf `40` Stunden – bei `35 €/h` genau `1.400 €`!',
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Ein Freelancer berechnet sein Tageshonorar aus echten Excel-Uhrzeiten (`09:00` bis `17:00`, Stundensatz `60 €`), aber Excel spuckt nur `20 €` statt `480 €` aus! Finde den Fehler.',
              steps: [
                'In `B2` steht `09:00` (intern `0,375`), in `C2` steht `17:00` (intern `0,70833`), in `D1` steht `60`.',
                'In `D2` trägt er die Formel `=(C2-B2)*$D$1` ein.',
                'Excel rechnet `0,33333 * 60 = 20 €` statt `8 * 60 = 480 €`.',
              ],
              errorIndex: 1,
              fixes: [
                'Es fehlt der Umrechnungsfaktor `* 24` von Tagen in Stunden: Richtig ist `=(C2-B2)*24*$D$1`!',
                'Man muss `C2+B2` statt `C2-B2` rechnen.',
                'Stundensätze dürfen nicht über `50` liegen.',
              ],
              correctFix: 0,
              hints: ['Welche Einheit hat `C2 - B2` intern in Excel?'],
              explain: '`C2 - B2` liefert `0,3333` Tage – erst `* 24` macht daraus `8` Stunden (`8 × 60 € = 480 €`).',
            },
            {
              type: 'sheet',
              level: 3,
              prompt: 'Boss-Mission Echte Excel-Tagesbrüche (`* 24` live!): Spalten `B` und `C` enthalten Excels echte interne Uhrzeit-Brüche (`0,25` = 06:00, `0,375` = 09:00, `0,5` = 12:00, `0,625` = 15:00, `0,75` = 18:00). Berechne in `D2:D5` die Dezimalstunden (`=(C2-B2)*24`), in `E2:E5` die Schichtkosten (`=D2*$B$7` mit `80 €/h` in `B7`) sowie die Summen in `D6` und `E6`!',
              rows: [
                ['Schicht', 'Start (Tag)', 'Ende (Tag)', 'Stunden', 'Kosten (€)'],
                ['Mo (09–15 Uhr)', '0,375', '0,625', '', ''],
                ['Di (06–15 Uhr)', '0,25', '0,625', '', ''],
                ['Mi (09–18 Uhr)', '0,375', '0,75', '', ''],
                ['Do (12–18 Uhr)', '0,5', '0,75', '', ''],
                ['Gesamt', '-', '-', '', ''],
                ['Stundensatz (€)', '80', '-', '-', '-'],
              ],
              expect: {
                D2: '=(C2-B2)*24',
                D3: '=(C3-B3)*24',
                D4: '=(C4-B4)*24',
                D5: '=(C5-B5)*24',
                E2: '=D2*$B$7',
                E3: '=D3*$B$7',
                E4: '=D4*$B$7',
                E5: '=D5*$B$7',
                D6: '=SUMME(D2:D5)',
                E6: '=SUMME(E2:E5)',
              },
              hints: [
                'Stunden in `D2`: `=(C2-B2)*24` → `(0,625 - 0,375) * 24 = 6` Stunden!',
                'Kosten in `E2`: `=D2*$B$7` (`6 * 80 = 480 €`). Summen: `D6 = 30 h`, `E6 = 2400 €`.',
              ],
              explain: 'Exakt `6 + 9 + 9 + 6 = 30` Stunden und `480 + 720 + 720 + 480 = 2.400 €` – jetzt sitzt der Faktor `* 24` für immer!',
            },
          ],
        }),
      },

      /* ---------- Lektion 11 ---------- */
      {
        id: 'sexc-l11',
        title: 'Datenbereinigung & Formatierte Tabellen (Strg+T)',
        goal: 'Rohlisten in intelligente Tabellen (`Strg+T`) mit strukturierten Verweisen verwandeln, Duplikate entfernen, Eingaben über Dropdowns absichern und Ausreißer per Bedingter Formatierung hervorheben.',
        set: makeSet('sexc-l11-set', now, {
          kind: 'software',
          topic: 'Formatierte Tabellen (Strg+T) & Datenqualität',
          intro: 'Der größte Produktivitätssprung in Excel ist kein Geheimtrick, sondern ein einziges Kürzel: `Strg+T` macht aus dumpfen Zellrastern selbstmitwachsende Tabellen.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Vom Tabellen-Chaos zur fehlerfreien Team-Vorlage',
            role: 'Team-Lead Operations',
            setting: 'Fünf Kollegen tippen Bestellungen in dasselbe Excel-Blatt. Ständig entstehen Tippfehler bei Regionen (`"Nrod"`), doppelte Zeilen, und neue Zeilen fallen aus der `SUMME(D2:D50)` heraus!',
            goal: 'Formatierte Tabellen (`Strg+T`), strukturierte Verweise, Duplikat-Bereinigung, Dropdown-Datenüberprüfung und Bedingte Formatierung sicher anwenden.',
          },
          commands: [
            { cmd: 'Als Tabelle formatieren', shortcut: 'Ctrl+T', where: 'Start → Als Tabelle formatieren', desc: 'Verwandelt einen Datenbereich in ein dynamisches Tabellen-Objekt mit Filter & Auto-Formeln.' },
            { cmd: 'Duplikate entfernen', shortcut: 'Daten → Duplikate entfernen', where: 'Menüband: Daten', desc: 'Löscht doppelte Datensätze anhand frei wählbarer Schlüsselspalten.' },
            { cmd: 'Datenüberprüfung (Dropdown)', shortcut: 'Daten → Datenüberprüfung → Liste', where: 'Menüband: Daten', desc: 'Lässt nur vordefinierte Werte (z. B. Nord/Süd/West/Ost) in der Spalte zu.' },
          ],
          glossary: [
            { term: 'Formatierte Tabelle (Strg+T)', def: 'Echtes Excel-Objekt (nicht nur Farbe!): erweitert Formeln, Filter, Diagramme und Pivot-Quellen bei jeder neuen Zeile automatisch.' },
            { term: 'Strukturierter Verweis', def: 'Lesbare Formel innerhalb oder außerhalb einer `Strg+T`-Tabelle, z. B. `=[@Menge]*[@Preis]` oder `=SUMME(Umsatz[Betrag])`.' },
            { term: 'Datenüberprüfung (Data Validation)', def: 'Eingaberegel für Zellen (z. B. Dropdown-Liste oder Zahlenbereich), die Tippfehler schon beim Eintippen blockiert.' },
            { term: 'Bedingte Formatierung', def: 'Färbt Zellen dynamisch anhand ihrer Werte (z. B. Rot bei negativer Marge, Datenbalken bei Umsätzen) – ohne die Werte zu ändern.' },
          ],
          figures: [
            {
              caption: 'Die 5-Schritte-Pipeline von rohen Team-Daten zur fehlersicheren Excel-Tabelle.',
              diagram: cleanupPipelineDiagram,
            },
          ],
          hook: {
            title: 'Erst tippen: Deine Formel lautet `=SUMME(D2:D50)`. Ein Kollege trägt in Zeile `51` einen neuen Auftrag ein – rechnet die Summe ihn mit?',
            text: 'In einem normalen Zellbereich ohne `Strg+T` bleibt `D2:D50` starr bei Zeile 50 stehen. Was passiert stattdessen, wenn die Liste eine echte Tabelle (`Strg+T`) mit `=SUMME(Umsatz[Betrag])` ist?',
            analogy: 'Ein normaler Zellbereich ist wie ein fester Bilderrahmen (alles außerhalb wird abgeschnitten); eine `Strg+T`-Tabelle ist ein elastisches Band, das mit jeder neuen Zeile automatisch mitwächst!',
            check: {
              type: 'choice',
              q: 'Was passiert beim Anhängen von Zeile `51` an eine mit `Strg+T` formatierte Tabelle?',
              options: [
                'Zeile `51` wird automatisch Teil der Tabelle – Formeln, Ergebniszeile und `SUMME(Tabelle[Spalte])` wachsen mit',
                'Excel meldet `#BEZUG!`, bis man die Tabelle neu erstellt',
                'Nur die Hintergrundfarbe wird kopiert, Formeln bleiben leer',
              ],
              correct: 0,
              why: 'Genau das ist die Superkraft von `Strg+T`: Neue Zeilen erben sofort alle Spaltenformeln und erweitern alle strukturierten Verweise und Diagramme automatisch!',
            },
          },
          bites: [
            {
              title: 'Warum `Strg+T` (Als Tabelle formatieren) Pflicht für jede Liste ist',
              text: 'Viele denken, „Als Tabelle formatieren“ (**`Strg+T`**) mache nur hübsche Zebra-Streifen. In Wahrheit erschaffst du ein **intelligentes Tabellen-Objekt** mit vier riesigen Vorteilen:\n1. **Auto-Formelspalten:** Tippst du eine Formel in Zeile 2, übernimmt Excel sie sofort für die gesamte Spalte – und für jede künftig neu angefügte Zeile!\n2. **Mitwachsende Bereiche:** Diagramme, `SUMMEWENNS` und Pivot-Tabellen schließen neue Zeilen automatisch ein.\n3. **Kopfzeilen bleiben beim Scrollen sichtbar** und Filterpfeile sind sofort aktiv.\n4. **Ergebniszeile per Klick** (`Tabellenentwurf → Ergebniszeile`) mit umschaltbarer `SUMME`, `MITTELWERT`, `MAX`, `ANZAHL`.',
              analogy: 'Ein normales Zellraster ist loses Papier; `Strg+T` ist ein intelligenter Ordner, der jedes neue Blatt sofort nummeriert, mitrechnet und im Inhaltsverzeichnis ergänzt.',
              takeaway: '`Strg+T` macht aus statischen Bereichen dynamische Tabellen mit automatischer Formel-Übernahme und mitwachsenden Auswertungen.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Eine mit `Strg+T` erstellte Excel-Tabelle übernimmt Spaltenformeln automatisch, sobald unten eine neue Zeile angehängt wird.',
                answer: true,
                why: 'Ja! Das verhindert vergessene Runterzieh-Formeln und unvollständige Summenbereiche zuverlässig.',
              },
            },
            {
              title: 'Strukturierte Verweise: `=[@Menge]*[@Preis]` statt Rätselraten',
              text: 'Sobald du deiner `Strg+T`-Tabelle unter *Tabellenentwurf* einen sprechenden Namen gibst (z. B. `Auftraege`), versteht Excel **strukturierte Verweise**:\n- Innerhalb derselben Zeile: **`=[@Menge]*[@Preis]`** (das `@` bedeutet „Wert aus *dieser* Zeile“ – sofort lesbar statt `=C14*D14`!).\n- Außerhalb der Tabelle: **`=SUMME(Auftraege[Netto])`** summiert immer die *gesamte* Spalte `Netto`, egal ob die Tabelle heute 20 oder morgen 2.000 Zeilen hat!',
              pitfall: 'Gib deinen Tabellen immer einen kurzen, eindeutigen Namen ohne Leerzeichen (`Umsatz`, `Kunden`) statt sie `Tabelle1`, `Tabelle2`, `Tabelle3` zu lassen.',
              takeaway: '`[@Spalte]` liest die aktuelle Zeile; `Tabellenname[Spalte]` referenziert die gesamte, dynamisch mitwachsende Spalte.',
              check: {
                type: 'gap',
                prompt: 'In einer formatierten Tabelle `Umsatz` summierst du die gesamte dynamische Spalte `Betrag` mit `=SUMME(Umsatz[___])`.',
                answer: ['Betrag'],
                options: ['Betrag', 'D2:D50', '@Betrag', 'SUMME'],
                why: 'Ohne `@` umfasst `Umsatz[Betrag]` immer die komplette Spalte `Betrag` – egal wie viele Zeilen dazukommen.',
              },
            },
            {
              title: 'Duplikate entfernen, Dropdowns & Bedingte Formatierung',
              text: 'Drei eingebaute Qualitäts-Werkzeuge halten dein Blatt dauerhaft sauber:\n1. **Duplikate entfernen** (*Daten → Duplikate entfernen*): Löscht doppelte Einträge gezielt anhand einer eindeutigen Schlüsselspalte (z. B. `Bestell_ID` – vorher ggf. Kopie sichern!).\n2. **Datenüberprüfung → Liste** (*Daten → Datenüberprüfung*): Baut ein **Dropdown-Menü** (z. B. `Nord;Süd;Ost;West`) in die Zellen ein – Tippfehler wie `"Nrod"` sind ab sofort technisch unmöglich!\n3. **Bedingte Formatierung** (*Start → Bedingte Formatierung*): Markiert automatisch negative Margen rot, Top-10-%-Werte grün oder zeichnet kleine Datenbalken direkt in die Zellen.',
              takeaway: 'Duplikate bereinigen, Eingaben per Dropdown-Datenüberprüfung absichern und Abweichungen per Bedingter Formatierung sofort sichtbar machen.',
              check: {
                type: 'choice',
                q: 'Wie verhinderst du am wirksamsten, dass Kollegen in der Spalte `Region` statt `"Nord"` versehentlich `"Nrod"` oder `"nord "` eintippen?',
                options: [
                  'Mit einer **Datenüberprüfung (Liste / Dropdown)** für genau die erlaubten Regionen',
                  'Mit der Schriftart Fett',
                  'Indem man alle Zellen mit `WENNFEHLER` umgibt',
                ],
                correct: 0,
                why: 'Eine Dropdown-Datenüberprüfung lässt nur die freigegebenen Werte aus der Auswahlliste zu und stoppt Tippfehler direkt an der Quelle.',
              },
            },
          ],
          example: {
            problem: 'Eine unsaubere 200-Zeilen-Auftragsliste (`A1:E201`) soll in eine zukunftssichere Team-Tabelle umgebaut werden.',
            steps: [
              'In die Liste klicken, `Strg+T` drücken („Tabelle hat Überschriften“ anhaken) und die Tabelle `Auftraege` nennen.',
              'Über *Daten → Duplikate entfernen* nach der Spalte `Auftrags_ID` bereinigen.',
              'Für die Spalte `Region` eine *Datenüberprüfung (Liste)* auf `Nord, Süd, Ost, West` setzen.',
              'In der Spalte `Netto` `=[@Menge]*[@Preis]*(1-$H$1)` eingeben und *Bedingte Formatierung* (Rot bei `< 0`) aktivieren.',
            ],
            answer: 'Ab sofort wachsen Formeln und Reports automatisch mit, Duplikate sind bereinigt und neue Tippfehler in `Region` sind ausgeschlossen.',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'shortcut',
              mode: 'keys',
              afterBite: 0,
              level: 1,
              prompt: 'Verwandle den aktuell ausgewählten Datenbereich blitzschnell in eine echte, dynamische Excel-Tabelle.',
              keys: ['Ctrl', 'T'],
              macKeys: ['Cmd', 'T'],
              context: 'Excel Tabellenblatt',
              hints: ['T wie Tabelle, kombiniert mit Strg (macOS: ⌘).'],
              explain: 'Strg+T (⌘+T) formatiert den Bereich als intelligentes Tabellen-Objekt mit Auto-Formeln und mitwachsenden Bezügen.',
            },
            {
              type: 'multi',
              afterBite: 1,
              level: 1,
              prompt: 'Welche echten Vorteile bietet eine formatierte Excel-Tabelle (`Strg+T`) gegenüber einem gewöhnlichen Zellbereich? (Wähle alle zutreffenden)',
              options: [
                'Spaltenformeln werden beim Anhängen neuer Zeilen automatisch nach unten fortgeführt.',
                'Strukturierte Verweise wie `=SUMME(Umsatz[Betrag])` wachsen bei neuen Zeilen automatisch mit.',
                'Die Ergebniszeile lässt sich per Klick aktivieren und auf `SUMME`, `MITTELWERT` oder `ANZAHL` umschalten.',
                '`Strg+T` verhindert automatisch alle `#DIV/0!`-Fehler in jeder Formel.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Ändert `Strg+T` mathematische Divisionen durch 0?'],
              explain: '`Strg+T` automatisiert Struktur, Wachstum und Lesbarkeit – Divisionen durch 0 müssen natürlich weiterhin sauber per Logik/`WENNFEHLER` behandelt werden.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jedes Praxisproblem genau dem passenden Excel-Qualitätswerkzeug zu.',
              groups: ['Als Tabelle formatieren (Strg+T)', 'Duplikate entfernen', 'Datenüberprüfung (Dropdown)', 'Bedingte Formatierung'],
              items: [
                { text: 'Neue Zeilen sollen automatisch in Diagrammen & Summen auftauchen', group: 0 },
                { text: 'Doppelt importierte Rechnungsnummern bereinigen', group: 1 },
                { text: 'Nur die vier Statuswerte Offen/Bezahlt/Mahnung/Storniert erlauben', group: 2 },
                { text: 'Alle negativen Margen automatisch rot einfärben', group: 3 },
                { text: 'Lesbare Formel `=[@Menge]*[@Preis]` in der ganzen Spalte nutzen', group: 0 },
              ],
              hints: ['Dynamik = `Strg+T`; Doppelte raus = Duplikate; Eingabe begrenzen = Datenüberprüfung; Ampel-Farben = Bedingte Formatierung.'],
              explain: 'Diese vier Werkzeuge zusammen machen den Unterschied zwischen Bastel-Datei und professioneller Business-Vorlage.',
            },
            makeLabelTask(
              'Beschrifte die fünf Schritte unserer Rohdaten-Bereinigungspipeline in der richtigen Reihenfolge.',
              cleanupPipelineDiagram,
              [0, 1, 2, 3, 4],
              ['Erst Leerzeichen & Großschreibung bereinigen, dann `Strg+T`, Duplikate raus und Dropdown schützen.'],
              'Von unsauberen Rohtexten über `GLÄTTEN`, `GROSS2`, `Strg+T` und Duplikat-Bereinigung bis zur Dropdown-Datenüberprüfung.',
            ),
            {
              type: 'sheet',
              level: 3,
              prompt: 'Boss-Mission Strukturierte Ergebnis-Tabelle: Berechne in der bereinigten Auftragsliste je Zeile Brutto (`D2:D4 = B2*C2`), Rabattbetrag (`E2:E4 = D2*$C$6` mit `10%` in `$C$6`) und Netto (`F2:F4 = D2-E2`), sowie die komplette Ergebniszeile 5 (`B5`, `D5`, `E5`, `F5` mit `SUMME`).',
              rows: [
                ['Auftrag', 'Menge', 'Preis (€)', 'Brutto (€)', 'Rabatt (€)', 'Netto (€)'],
                ['A-101', '10', '40', '', '', ''],
                ['A-102', '5', '60', '', '', ''],
                ['A-103', '20', '15', '', '', ''],
                ['Ergebniszeile', '', '-', '', '', ''],
                ['Parameter', 'Rabatt:', '10%', '-', '-', '-'],
              ],
              expect: {
                D2: '=B2*C2',
                D3: '=B3*C3',
                D4: '=B4*C4',
                E2: '=D2*$C$6',
                E3: '=D3*$C$6',
                E4: '=D4*$C$6',
                F2: '=D2-E2',
                F3: '=D3-E3',
                F4: '=D4-E4',
                B5: '=SUMME(B2:B4)',
                D5: '=SUMME(D2:D4)',
                E5: '=SUMME(E2:E4)',
                F5: '=SUMME(F2:F4)',
              },
              hints: [
                'Zeilenweise: `D2 = B2*C2` (`400`), `E2 = D2*$C$6` (`40`), `F2 = D2-E2` (`360`).',
                'Ergebniszeile 5: `B5 = 35`, `D5 = 1000`, `E5 = 100`, `F5 = 900`.',
              ],
              explain: 'Alle drei Aufträge und die gesamte Ergebniszeile stimmen auf den Cent: `1.000 €` Brutto minus `100 €` Rabatt = `900 €` Netto!',
            },
          ],
        }),
      },

      /* ---------- Lektion 12 ---------- */
      {
        id: 'sexc-l12',
        title: 'Tastenkürzel & Power-Workflow',
        goal: 'Große Tabellen ohne Maus blitzschnell navigieren, markieren, filtern und summieren (`Strg+Pfeile`, `Strg+Shift+L`, `F4`, `Alt+=`, `F2`) und das finale Controlling-Dashboard im Live-Sheet meistern.',
        set: makeSet('sexc-l12-set', now, {
          kind: 'software',
          topic: 'Excel-Shortcuts, Navigation & Qualitäts-Audit',
          intro: 'Zwischen „ich klicke 5.000 Zeilen nach unten“ und „fertig in drei Sekunden“ liegen genau zehn Tastenkürzel – ab heute fliegen deine Finger übers Blatt.',
          style: 'classic',
          format: 'sprint',
          mission: {
            title: '60-Sekunden-Finish vor dem Board-Meeting',
            role: 'Excel-Power-User',
            setting: 'Fünf Minuten vor dem Meeting bekommst du ein 4.000-Zeilen-Sheet: Filter aktivieren, Summen prüfen, eine Formel korrigieren und das Abschluss-Dashboard fertigstellen – alles per Tastatur.',
            goal: 'Die wichtigsten Excel-Power-Shortcuts im Schlaf drücken und das abschließende Sparten-Dashboard im Live-Sheet fehlerfrei fertigstellen.',
          },
          commands: [
            { cmd: 'Ans Blockende springen', shortcut: 'Ctrl+ArrowDown', where: 'Navigation', desc: 'Springt sofort an den letzten gefüllten Eintrag in Pfeilrichtung (ohne Scrollen!).' },
            { cmd: 'Bis Blockende markieren', shortcut: 'Ctrl+Shift+ArrowDown', where: 'Markierung', desc: 'Markiert blitzschnell eine gesamte Datenspalte bis zur letzten gefüllten Zeile.' },
            { cmd: 'AutoFilter ein-/ausschalten', shortcut: 'Ctrl+Shift+L', where: 'Daten → Filter', desc: 'Aktiviert oder entfernt sofort die Filterpfeile in der Kopfzeile.' },
            { cmd: 'AutoSumme einfügen', shortcut: 'Alt+=', where: 'Start → Σ AutoSumme', desc: 'Erzeugt sofort `=SUMME(...)` für den angrenzenden Zahlenblock.' },
            { cmd: 'Zelle direkt bearbeiten', shortcut: 'F2', where: 'Zellbearbeitung', desc: 'Öffnet den Bearbeitungsmodus direkt in der aktiven Zelle und färbt alle Formelbezüge bunt ein.' },
          ],
          glossary: [
            { term: 'Strg+Pfeil / Strg+Shift+Pfeil', def: 'Navigiert (`Strg`) bzw. markiert (`Strg+Shift`) blitzschnell bis zur nächsten Datenkante (leere Zelle stoppt!).' },
            { term: 'F2 (Direktbearbeitung)', def: 'Springt in die Formel der aktiven Zelle und hebt alle referenzierten Bereiche farbig im Blatt hervor.' },
            { term: 'Strg+Shift+L (AutoFilter)', def: 'Schaltet Spaltenfilter in der Kopfzeile sofort ein oder aus.' },
            { term: 'Formelansicht (Strg+# / Strg+`)', def: 'Zeigt für ein schnelles Audit sämtliche Formeln im gesamten Arbeitsblatt gleichzeitig statt ihrer Ergebnisse an.' },
          ],
          figures: [
            {
              caption: 'Die 8 Power-Shortcuts, die 90 % aller Mausklicks in Excel ersetzen.',
              diagram: {
                type: 'compare',
                title: 'Excel Power-Shortcuts',
                columns: [
                  { title: 'Navigieren & Markieren', items: ['Strg+Pfeil: Blockende', 'Strg+Shift+Pfeil: Markieren', 'Strg+Pos1: Zelle A1', 'Strg+Space / Shift+Space: Spalte/Zeile'] },
                  { title: 'Formeln & Turbo', items: ['F2: Zelle bearbeiten', 'F4: $-Bezug schalten', 'Alt+=: AutoSumme', 'Strg+D / Strg+R: Füllen'] },
                  { title: 'Struktur & Audit', items: ['Strg+T: Tabelle erstellen', 'Strg+Shift+L: Filter an/aus', 'Strg+Z / Strg+Y: Undo/Redo', 'Strg+# (DE): Alle Formeln'] },
                ],
              },
            },
          ],
          hook: {
            title: 'Erst tippen: Deine Tabelle hat `12.000` Zeilen. Wie markierst du Spalte `B` ab `B2` in weniger als 1 Sekunde?',
            text: 'Wer mit der Maus zieht, scrollt 30 Sekunden und schießt übers Ziel hinaus. Welche Kombination erledigt das sofort?',
            analogy: '`Strg` ist der Expresszug bis zur nächsten Haltestelle (leere Zelle) – und hältst du `Shift` dazu fest, markierst du die gesamte Strecke mit!',
            check: {
              type: 'choice',
              q: 'Welche Tastenkombination markiert ab der aktiven Zelle sofort alle gefüllten Zellen bis zum unteren Ende des Datenblocks?',
              options: ['`Strg+↓`', '`Strg+Shift+↓`', '`Alt+↓`'],
              correct: 1,
              why: '`Strg+↓` springt nur hin; erst mit zusätzlichem `Shift` (`Strg+Shift+↓`) wird der komplette Bereich markiert!',
            },
          },
          bites: [
            {
              title: 'Blitzschnell navigieren & markieren ohne Maus',
              text: 'In großen Datenblättern sparst du mit vier Bewegungs-Kürzeln enorm Zeit:\n- **`Strg+Pfeiltaste`** (`⌘+Pfeil` auf Mac): springt sofort an den Rand des aktuellen Datenblocks.\n- **`Strg+Shift+Pfeiltaste`**: markiert auf einen Schlag die komplette Spalte oder Zeile bis zum Blockende!\n- **`Strg+Pos1`** (`Strg+Home`): kehrt von überall sofort zu Zelle `A1` zurück.\n- **`Strg+Leertaste`** markiert die gesamte **Spalte**, **`Shift+Leertaste`** die gesamte **Zeile** – ideal zum schnellen Löschen oder Einfügen (`Strg++` / `Strg+-`).',
              pitfall: 'Achtung bei Lücken in der Spalte: `Strg+Shift+↓` stoppt vor jeder leeren Zelle! Drück einfach erneut `Strg+Shift+↓`, um über die Lücke weiterzumarkieren – oder nutze `Strg+T` für saubere Spaltenauswahl.',
              takeaway: '`Strg+Pfeil` springt, `Strg+Shift+Pfeil` markiert bis zur nächsten Lücke, `Strg+Leertaste` = Spalte, `Shift+Leertaste` = Zeile.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Tastenkombination markiert sofort die komplette aktuelle **Spalte**?',
                options: ['`Strg+Leertaste`', '`Shift+Leertaste`', '`Alt+Leertaste`'],
                correct: 0,
                why: 'Eselsbrücke: **S**trg+**S**pace = **S**palte; Shift+Space = Zeile!',
              },
            },
            {
              title: 'Formeln, AutoSumme & Filter im Akkord (`F2`, `F4`, `Alt+=`, `Strg+Shift+L`)',
              text: 'Die vier wichtigsten Arbeits-Shortcuts im Alltag:\n- **`F2`**: öffnet den Editiermodus direkt in der Zelle und färbt alle Formelbezüge bunt im Blatt ein – perfekt zum schnellen Prüfen!\n- **`F4`**: schaltet `$`-Bezüge in Formeln um (und wiederholt außerhalb einer Formel die *letzte Aktion*, z. B. Zeile einfärben!).\n- **`Alt+=`** (auf DE-Tastatur `Alt+Shift+0`): fügt sofort die **AutoSumme** `=SUMME(...)` ein.\n- **`Strg+Shift+L`**: schaltet den **AutoFilter** in der Kopfzeile blitzschnell an oder aus.',
              takeaway: '`F2` = Zelle bearbeiten, `F4` = `$` umschalten, `Alt+=` = AutoSumme, `Strg+Shift+L` = AutoFilter.',
              check: {
                type: 'gap',
                prompt: 'Mit `Strg + Shift + ___` schaltest du die Filterpfeile (AutoFilter) in einer Tabellenkopfzeile blitzschnell ein oder aus.',
                answer: ['L'],
                options: ['L', 'F', 'T', 'S'],
                why: '`Strg+Shift+L` (wie Liste filtern) schaltet den AutoFilter sofort um.',
              },
            },
            {
              title: 'Das 60-Sekunden-Qualitäts-Audit vor jeder Abgabe',
              text: 'Bevor du eine Arbeitsmappe an Chefs, Kunden oder Prüfer schickst, machst du den 4-Punkte-Profi-Check:\n1. **Formelansicht einschalten** (`Strg+#` im deutschen Excel / *Formeln → Formeln anzeigen*): Siehst du irgendwo eine hart eingetippte Zahl mitten in einer Formelspalte?\n2. **Fehler-Scan:** Tauchen irgendwo `#DIV/0!`, `#WERT!`, `#NAME?`, `#BEZUG!` oder `#NV` auf?\n3. **Kontrollsummen prüfen:** Ergeben alle Prozentanteile `100 %` (`1`)? Stimmen Gesamt-Margen (`Gesamtgewinn / Gesamtumsatz`)?\n4. **Cursor auf `A1` (`Strg+Pos1`) & sauber speichern (`Strg+S`)**: Wer deine Datei öffnet, landet sofort übersichtlich ganz oben links.',
              takeaway: 'Vor jeder Übergabe: Formelansicht prüfen, 0 Fehlerwerte sicherstellen, Kontrollsummen checken, auf `A1` speichern.',
              check: {
                type: 'tf',
                statement: 'Die Formelansicht (`Formeln → Formeln anzeigen`) deckt sofort auf, wenn jemand eine Formel in einer Ergebnisspalte versehentlich mit einer festen Zahl überschrieben hat.',
                answer: true,
                why: 'Genau! In der Formelansicht springt jede überschriebene feste Zahl mitten zwischen den `=...`-Formeln sofort ins Auge.',
              },
            },
          ],
          example: {
            problem: 'Eine 500-Zeilen-Umsatzliste per Tastatur filtern, am Ende summieren und eine verdächtige Formel in `D12` prüfen.',
            steps: [
              'In `A1` klicken und `Strg+Shift+L` drücken → AutoFilter ist sofort aktiv.',
              'Mit `Strg+↓` blitzschnell unter die letzte Zeile (`D501`) springen und `Alt+=` + `Enter` drücken → AutoSumme steht.',
              'Auf `D12` springen, `F2` drücken → alle farbigen Bezugsrahmen prüfen, ggf. mit `F4` fixieren und mit `Enter` abschließen.',
            ],
            answer: 'Kompletter Check in unter 15 Sekunden – komplett ohne die Maus anzufassen.',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'shortcut',
              mode: 'keys',
              afterBite: 1,
              level: 1,
              prompt: 'Schalte den AutoFilter (Filterpfeile in der Kopfzeile) per Tastenkürzel ein oder aus.',
              keys: ['Ctrl', 'Shift', 'L'],
              macKeys: ['Cmd', 'Shift', 'L'],
              context: 'Excel Daten',
              hints: ['Strg + Shift + L (wie Liste).'],
              explain: 'Strg+Shift+L (⌘+Shift+L) aktiviert oder deaktiviert die Filterpfeile in der Kopfzeile sofort.',
            },
            {
              type: 'shortcut',
              mode: 'keys',
              afterBite: 1,
              level: 1,
              prompt: 'Füge unter einer Zahlenreihe blitzschnell die AutoSumme (`=SUMME(...)`) per Tastenkürzel ein.',
              keys: ['Alt', '='],
              altKeys: [['Alt', 'Shift', '0']],
              context: 'Excel Formeln',
              hints: ['Alt kombiniert mit dem Gleichheitszeichen `=` (auf DE-Tastatur `Alt+Shift+0`).'],
              explain: 'Alt+= (DE: Alt+Shift+0) fügt sofort `=SUMME(...)` für den angrenzenden Zahlenblock ein.',
            },
            {
              type: 'shortcut',
              mode: 'keys',
              afterBite: 1,
              level: 1,
              prompt: 'Öffne die aktive Zelle direkt im Bearbeitungsmodus, um ihre Formel und die farbigen Zellbezüge zu prüfen.',
              keys: ['F2'],
              context: 'Excel Zelle bearbeiten',
              hints: ['Dieselbe Funktionstaste wie beim Umbenennen im Datei-Explorer.'],
              explain: 'F2 öffnet die Formel direkt in der Zelle und hebt alle verwendeten Zellen farbig hervor.',
            },
            {
              type: 'connect',
              afterBite: 1,
              level: 2,
              prompt: 'Verbinde jede Power-Workflow-Aufgabe mit dem exakt passenden Tastenkürzel.',
              nodes: [
                { id: 't1', label: '$-Bezug umschalten', role: 'Aufgabe' },
                { id: 't2', label: 'Als Tabelle formatieren', role: 'Aufgabe' },
                { id: 't3', label: 'AutoFilter an/aus', role: 'Aufgabe' },
                { id: 't4', label: 'AutoSumme einfügen', role: 'Aufgabe' },
                { id: 'k1', label: 'F4', role: 'Shortcut' },
                { id: 'k2', label: 'Strg+T', role: 'Shortcut' },
                { id: 'k3', label: 'Strg+Shift+L', role: 'Shortcut' },
                { id: 'k4', label: 'Alt+=', role: 'Shortcut' },
              ],
              edgeKinds: [{ id: 'shortcut', label: 'Kürzel', tone: 'blue' }],
              expected: [
                { from: 't1', to: 'k1', kind: 'shortcut' },
                { from: 't2', to: 'k2', kind: 'shortcut' },
                { from: 't3', to: 'k3', kind: 'shortcut' },
                { from: 't4', to: 'k4', kind: 'shortcut' },
              ],
              hints: ['`F4` = `$`, `Strg+T` = Tabelle, `Strg+Shift+L` = Filter, `Alt+=` = AutoSumme.'],
              explain: 'Diese vier Kürzel gehören in das Muskelgedächtnis jedes Excel-Anwenders.',
            },
            {
              type: 'sheet',
              level: 3,
              prompt: 'Boss-Mission Abschluss-Dashboard (alle Kernkonzepte aus Stufe 1–3!): Berechne je Sparte den Gewinn (`D2:D5 = B2-C2`) und die Gewinnmarge (`E2:E5 = D2/B2`), in Zeile 6 alle Summen (`B6:D6`) und die echte Gesamtmarge (`E6 = D6/B6`) sowie in `D7` den höchsten Sparten-Gewinn (`=MAX(D2:D5)`).',
              rows: [
                ['Sparte', 'Umsatz (€)', 'Kosten (€)', 'Gewinn (€)', 'Marge'],
                ['Cloud', '80000', '48000', '', ''],
                ['Beratung', '60000', '42000', '', ''],
                ['Schulung', '40000', '24000', '', ''],
                ['Support', '20000', '16000', '', ''],
                ['Gesamt', '', '', '', ''],
                ['Top-Gewinn', '-', '-', '', '-'],
              ],
              expect: {
                D2: '=B2-C2',
                D3: '=B3-C3',
                D4: '=B4-C4',
                D5: '=B5-C5',
                E2: '=D2/B2',
                E3: '=D3/B3',
                E4: '=D4/B4',
                E5: '=D5/B5',
                B6: '=SUMME(B2:B5)',
                C6: '=SUMME(C2:C5)',
                D6: '=SUMME(D2:D5)',
                E6: '=D6/B6',
                D7: '=MAX(D2:D5)',
              },
              hints: [
                'Gewinne: `32000`, `18000`, `16000`, `4000`; Margen: `0,4`, `0,3`, `0,4`, `0,2`.',
                'Gesamt: Umsatz `200000`, Kosten `130000`, Gewinn `70000`, echte Gesamtmarge `E6 = D6/B6 = 0,35` (`35 %` – nicht `MITTELWERT`!), Top-Gewinn `D7 = 32000`.',
              ],
              explain: 'Glückwunsch! Dein Abschluss-Dashboard steht: `200.000 €` Umsatz, `70.000 €` Gewinn, `35 %` gewichtete Gesamtmarge und `32.000 €` Top-Gewinn (Cloud).',
            },
          ],
        }),
      },
    ],
    test: makeSet('sexc-st3-test', now, {
      kind: 'software',
      topic: 'Stufentest Stufe 3: Text, Datum, Tabellen & Power-Workflow',
      intro: '5 praxisnahe Prüfungsaufgaben zu Textfunktionen, Zeitrechnung (`* 24`), `Strg+T`, Shortcuts und Projektbudget-Kalkulation.',
      labs: [],
      tasks: [
        {
          type: 'sheet',
          prompt: 'Finales Projektbudget-Sheet: Berechne in `C2:C4` die Phasenkosten (`=Stunden*$B$7`), in `D2:D4` den Anteil jeder Phase am Gesamtbudget (`=C2/$B$8`), in Zeile 5 die Gesamtstunden (`B5`), Gesamtkosten (`C5`) und Budgetauslastung (`D5 = C5/$B$8`) sowie in `C6` das Restbudget (`=$B$8-C5`).',
          rows: [
            ['Phase', 'Stunden', 'Kosten (€)', 'Budgetanteil'],
            ['Analyse', '15', '', ''],
            ['Umsetzung', '45', '', ''],
            ['Testing', '20', '', ''],
            ['Gesamt', '', '', ''],
            ['Restbudget (€)', '-', '', '-'],
            ['Stundensatz (€)', '100', '-', '-'],
            ['Projektbudget (€)', '10000', '-', '-'],
          ],
          expect: {
            C2: '=B2*$B$7',
            C3: '=B3*$B$7',
            C4: '=B4*$B$7',
            D2: '=C2/$B$8',
            D3: '=C3/$B$8',
            D4: '=C4/$B$8',
            B5: '=SUMME(B2:B4)',
            C5: '=SUMME(C2:C4)',
            D5: '=C5/$B$8',
            C6: '=$B$8-C5',
          },
          hints: [
            'Stundensatz liegt in `$B$7` (`100 €`), Gesamtbudget in `$B$8` (`10000 €`).',
            'Gesamtstunden `80 h`, Gesamtkosten `8.000 €`, Budgetauslastung `0,8` (`80 %`), Restbudget `2.000 €`.',
          ],
          explain: 'Analyse `1.500 €` (15 %), Umsetzung `4.500 €` (45 %), Testing `2.000 €` (20 %) → `80 %` Budgetauslastung und `2.000 €` Puffer!',
        },
        {
          type: 'shortcut',
          mode: 'keys',
          prompt: 'Formatiere einen zusammenhängenden Datenbereich per Tastenkürzel als echte, dynamische Excel-Tabelle.',
          keys: ['Ctrl', 'T'],
          macKeys: ['Cmd', 'T'],
          context: 'Excel Tabellenblatt',
          hints: ['Strg + T (macOS: ⌘ + T).'],
          explain: 'Strg+T wandelt den Bereich in ein intelligentes Tabellen-Objekt mit automatischen Formeln und strukturierten Verweisen um.',
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die passenden Funktionsnamen für Text-Verkettung und Arbeitstage.',
          text: 'Um Zellen mit Trennzeichen zu verbinden und leere Zellen automatisch zu überspringen, nutzt du `={{1}}(", "; WAHR; A2:D2)`. Um Werktage (Mo–Fr) ohne Feiertage zu zählen, nutzt du `={{2}}(A2; B2; Feiertage)`.',
          gaps: [['TEXTVERKETTEN', 'TEXTJOIN'], ['NETTOARBEITSTAGE', 'NETWORKDAYS']],
          distractors: ['VERKETTEN', 'DATEDIF'],
          hints: ['Moderne Verkettung beginnt mit `TEXT...`; Werktage mit `NETTO...`.'],
          explain: '`TEXTVERKETTEN` überspringt leere Zellen sauber; `NETTOARBEITSTAGE` zählt Mo–Fr abzüglich Feiertagen.',
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Agentur-Zeiterfassung mit echten Uhrzeiten (`08:00` bis `16:00`, Stundensatz `90 €` in `E1`).',
          steps: [
            'Startzeit `08:00` in `B2`, Endzeit `16:00` in `C2`, Stundensatz `90` in `E1`.',
            'Formel in `D2`: `=(C2-B2)*$E$1`.',
            'Excel zeigt `30 €` an statt `720 €`.',
          ],
          errorIndex: 1,
          fixes: [
            'Uhrzeit-Differenzen sind Bruchteile eines Tages – es fehlt `* 24`: Richtig ist `=(C2-B2)*24*$E$1`!',
            'Uhrzeiten müssen vor dem Subtrahieren mit `GLÄTTEN` bereinigt werden.',
            'Man muss `E1` relativ statt absolut referenzieren.',
          ],
          correctFix: 0,
          hints: ['Warum ist das Ergebnis genau um den Faktor `24` zu klein (`720 / 24 = 30`)?'],
          explain: '`C2 - B2` ergibt `0,3333` Tage; erst `* 24` wandelt den Tagesbruch in `8` Dezimalstunden um.',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Stufe 3 sind richtig? (Wähle alle zutreffenden)',
          options: [
            '`=GROSS2(GLÄTTEN(A2))` entfernt überflüssige Leerzeichen und schreibt jeden Wortanfang groß.',
            '`Strg+Shift+↓` markiert blitzschnell bis zum unteren Ende des aktuellen gefüllten Datenblocks.',
            '`=MONATSENDE(A2; 0)` liefert unabhängig von 28, 29, 30 oder 31 Tagen immer den letzten Tag des Monats von `A2`.',
            'Eine Datenüberprüfung (Dropdown) kann nur Zahlen, aber niemals Text-Listen wie `"Nord;Süd;Ost"` prüfen.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Wofür werden Dropdown-Listen in der Praxis am häufigsten eingesetzt?'],
          explain: 'Dropdown-Datenüberprüfungen sind gerade für Textkategorien (Status, Region, Abteilung) Gold wert – die ersten drei Aussagen stimmen vollständig.',
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 3: Rohdaten-Import, Zeiterfassung & Power-Report für eine Agentur',
      brief: 'Kombiniere alle Werkzeuge aus Stufe 3 in einem durchgängigen Agentur-Workflow: (1) Bereinigung eines unsauberen Mitarbeiter- und Projektcode-Exports, (2) fehlerfreie Zeiterfassung mit `* 24` und `NETTOARBEITSTAGE` sowie (3) Umbau in eine dynamische `Strg+T`-Tabelle mit Qualitäts-Audit.',
      steps: [
        'Rohdaten-Formeln definieren: Aus unsauberem Namen in `A2` (`"  sara   keller "`) und Projektcode in `B2` (`"PRJ-2025-WEB"`) sauberen Namen (`GROSS2`/`GLÄTTEN`), Jahr (`TEIL`) und Bereich (`RECHTS`) extrahieren sowie per `TEXTVERKETTEN` ein Label erzeugen.',
        'Zeit- & Termin-Block entwerfen: Arbeitstage zwischen `Start` (`C2`) und `Ende` (`D2`) mit `NETTOARBEITSTAGE` (inkl. Feiertagsbereich `$J$2:$J$10`), Monatsende-Frist (`MONATSENDE`) und tägliche Abrechnung aus Uhrzeiten `=(EndeUhr-StartUhr)*24*$H$1` (abzüglich Pause).',
        'Tabellen-Struktur beschreiben: Umwandlung per `Strg+T` (`Zeiterfassung`), strukturierte Verweise (`=[@Stunden]*$H$1`, `=SUMME(Zeiterfassung[Honorar])`), Duplikat-Bereinigung nach `Buchungs_ID`, Dropdown-Liste für `Projektbereich` und Bedingte Formatierung für Überstunden (`> 10 h`).',
        '60-Sekunden-Qualitäts-Audit notieren: 4 konkrete Prüf-Schritte inkl. Shortcuts (`F2`, `Strg+Shift+L`, Formelansicht, `Strg+Pos1`), bevor der Report ans Management geht.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Fehlerfreie Text-Pipeline (`GLÄTTEN`, `GROSS2`, `TEIL`/`RECHTS`, `TEXTVERKETTEN`)', points: 3 },
        { criterion: 'Korrekte Datums- & Zeitformeln (`NETTOARBEITSTAGE`, `MONATSENDE`, `=(Ende-Start)*24` inkl. `$`-Stundensatz)', points: 3 },
        { criterion: 'Sauberes `Strg+T`-Design mit strukturierten Verweisen, Duplikat-Check, Dropdown & Bedingter Formatierung', points: 2 },
        { criterion: 'Praxisnaher 4-Punkte-Audit-Workflow mit passenden Power-Shortcuts', points: 2 },
      ],
      starter:
        '1. Rohdaten-Bereinigung (A2 = Name, B2 = "PRJ-2025-WEB"):\n...\n\n2. Datum & Stundenabrechnung (inkl. *24 & NETTOARBEITSTAGE):\n...\n\n3. Formatierte Tabelle (Strg+T), Strukturierte Verweise & Datenqualität:\n...\n\n4. 60-Sekunden-Audit vor der Übergabe:\n...',
      solution:
        '1. Text-Pipeline:\n- Name: `=GROSS2(GLÄTTEN(A2))` → "Sara Keller"\n- Jahr: `=TEIL(B2; 5; 4)` → "2025", Bereich: `=RECHTS(B2; 3)` → "WEB"\n- Kombi-Label: `=TEXTVERKETTEN(" – "; WAHR; E2; F2; G2)`\n2. Datum & Zeit:\n- Werktage: `=NETTOARBEITSTAGE(C2; D2; $J$2:$J$10)`\n- Rechnungsfrist Monatsende: `=MONATSENDE(D2; 0)`\n- Dezimalstunden: `=(EndeUhr-StartUhr)*24 - Pause`, Honorar: `=Stunden*$H$1`\n3. Struktur (`Strg+T`, Name `Zeiterfassung`):\n- Zeilenformel `=[@Stunden]*$H$1`, Gesamthonorar `=SUMME(Zeiterfassung[Honorar])`\n- Duplikate über `Buchungs_ID` entfernen, Dropdown (`WEB;APP;DATA`) per Datenüberprüfung, Bedingte Formatierung Rot/Orange bei `[@Stunden]>10`.\n4. 60-Sekunden-Audit: Formelansicht prüfen (keine überschriebenen Festwerte), 0 Fehlerwerte (`#DIV/0!`/`#WERT!`/`#BEZUG!`), Stichprobe per `F2`, Filter (`Strg+Shift+L`) zurücksetzen, per `Strg+Pos1` auf `A1` springen und mit `Strg+S` speichern.',
    },
  };

  return [s1, s2, s3];
}
