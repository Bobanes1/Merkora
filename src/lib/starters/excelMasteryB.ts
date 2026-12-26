/**
 * Offline Excel & Tabellenkalkulation course (`starter-excel-mastery`) — PART 2:
 * Stages 4–6 · 12 deep practical lessons (`sexc-l13`..`sexc-l24`) · 3 stage tests · 3 stage projects · 3 Markdown sheets.
 * Every interactive `type: 'sheet'` task uses ONLY formulas supported by `evalSheet` from `src/lib/sheet.ts`
 * (cell refs, `$`-locks, ranges, `+ - * / ^ ()`, German comma, `SUMME`/`SUM`, `MITTELWERT`/`AVERAGE`, `MIN`, `MAX`, `ANZAHL`/`COUNT`)
 * and is verified live without error cells.
 * Pure & Node-safe.
 */

import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeSet } from './common';

export function buildExcelMasteryStagesB(now = Date.now()): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask)
     ============================================================================ */

  const indexMatchFlowDiagram: Diagram = {
    type: 'flow',
    title: 'INDEX & VERGLEICH arbeiten als Zweier-Team',
    steps: [
      'VERGLEICH sucht Wert in Suchspalte',
      'VERGLEICH liefert Zeilenposition (z. B. 4)',
      'INDEX springt in Zeile 4 der Rückgabespalte',
      'Ergebnis landet unabhängig von Spaltenreihenfolge',
    ],
  };

  const dynamicArrayFlowDiagram: Diagram = {
    type: 'flow',
    title: 'Moderne Dynamic-Array-Pipeline ohne Hilfsspalten',
    steps: [
      'Rohdaten als Excel-Tabelle (Strg+T)',
      'FILTER wählt relevante Zeilen per * / +',
      'EINDEUTIG entfernt Dubletten im Spill',
      'SORTIEREN ordnet absteigend (Spill E2#)',
    ],
  };

  const pivotWorkflowDiagram: Diagram = {
    type: 'flow',
    title: 'Vom Rohdaten-Export zur interaktiven PivotTable',
    steps: [
      'Rohdaten bereinigen (1 Kopfzeile, keine Summen)',
      'Als intelligente Tabelle formatieren (Strg+T)',
      'PivotTable bauen (Zeilen, Spalten, Werte)',
      'Datenschnitte (Slicer) & Alt+F5-Refresh',
    ],
  };

  const powerQueryFlowDiagram: Diagram = {
    type: 'flow',
    title: 'Power Query ETL-Pipeline (wiederholbar per Klick)',
    steps: [
      'Extrahieren: CSV / Ordner / Web laden',
      'Transformieren: Datentypen (Locale) & Unpivot',
      'Bereinigen: Teilen, Filtern, Zusammenführen',
      'Laden: Tabelle / Pivot & 1-Klick-Refresh',
    ],
  };

  const npvFlowDiagram: Diagram = {
    type: 'flow',
    title: 'Investitionsrechnung: Vom Cashflow zum Kapitalwert (NBW)',
    steps: [
      'Cashflows pro Periode t = 0..n prognostizieren',
      'Jeden Cashflow mit CF / (1+r)^t abzinsen',
      'Alle Barwerte summieren (inkl. -I0 in t=0)',
      'Entscheiden: NBW > 0 schafft Unternehmenswert',
    ],
  };

  const ipoDashboardDiagram: Diagram = {
    type: 'flow',
    title: 'IPO-Architektur für prüfbare Finanzmodelle',
    steps: [
      'Inputs (Blau): Annahmen zentral & ohne Formeln',
      'Berechnung (Schwarz): Einheitliche Zeilenformeln',
      'Output / Dashboard (Grün): KPIs & saubere Charts',
      'Audit-Checks: Kontrollsummen müssen exakt 0 sein',
    ],
  };

  /* ============================================================================
     STUFE 4: LOOKUPS, VERWEISE & DYNAMISCHE ARRAYS
     ============================================================================ */

  const s4: Stage = {
    id: 'sexc-st4',
    name: 'Stufe 4: Lookups, Verweise & Dynamische Arrays',
    goal: 'Tabellen professionell verknüpfen: SVERWEIS sicher beherrschen und #NV-Fehler gezielt debuggen, mit INDEX/VERGLEICH auch nach links und in 2D-Matrizen suchen, modernen XVERWEIS inklusive Suchmodus -1 einsetzen und mit FILTER, SORTIEREN, EINDEUTIG sowie dem #-Überlauf dynamisch auswerten.',
    sheet: `# Excel Stufe 4 – Spickzettel: Lookups, Verweise & Dynamische Arrays

- **\`SVERWEIS(Suchkriterium; Matrix; Spaltenindex; [Bereich_Verweis])\`:**
  - **Exakte Suche:** immer **\`FALSCH\`** (oder \`0\`) am Ende! Ohne Angabe nimmt Excel \`WAHR\` (ungefähre Suche auf sortierter Liste) und liefert bei unsortierten IDs falsche Treffer.
  - **Ungefähre Suche (\`WAHR\` / \`1\`):** ideal für **Staffelpreise, Rabattstufen oder Notenskalen** — erste Spalte der Matrix **muss** aufsteigend sortiert sein!
  - **Grenzen:** Suchspalte muss **ganz links** in der Matrix stehen; starrer Spaltenindex (z. B. \`3\`) bricht, sobald jemand eine Spalte dazwischen einfügt.
  - **\`#NV\`-Checkliste:** (1) Matrix nicht mit \`$\` fixiert (\`$D$2:$F$100\`), (2) unsichtbare Leerzeichen (\`GLÄTTEN()\`), (3) Zahl als Text gespeichert (\`WERT()\` oder \`--A2\`), (4) Suchwert fehlt wirklich → mit \`WENNFEHLER(SVERWEIS(...); "Nicht gefunden")\` abfangen.
- **\`INDEX\` & \`VERGLEICH\` (der robuste Klassiker):**
  - \`VERGLEICH(Suchkriterium; Suchmatrix; 0)\` liefert die **exakte Positionsnummer** (1, 2, 3 …).
  - \`INDEX(Rückgabespalte; VERGLEICH(Suchwert; Suchspalte; 0))\` sucht auch **nach links** und bleibt stabil, wenn Spalten eingefügt werden.
  - **2D-Matrix-Suche:** \`=INDEX(B2:E5; VERGLEICH(Zeilenwert; A2:A5; 0); VERGLEICH(Spaltenwert; B1:E1; 0))\`.
  - **Wichtig:** Zeilenbereich in \`INDEX\` und \`VERGLEICH\` müssen exakt auf derselben Start- und Endzeile liegen (kein 1-Zeilen-Versatz!).
- **Moderner \`XVERWEIS\` (Excel 365 / 2021+):**
  - Syntax: \`=XVERWEIS(Suchkriterium; Suchmatrix; Rückgabematrix; [wenn_nicht_gefunden]; [Vergleichsmodus]; [Suchmodus])\`
  - Standard ist **exakte Suche (\`0\`)**; eingebautes Argument 4 ersetzt \`WENNFEHLER\`; Rückgabe mehrerer Spalten auf einmal (Spill!).
  - **Vergleichsmodus \`-1\`:** nächstkleinerer Treffer (Staffelpreise sogar *ohne* Sortierung!).
  - **Suchmodus \`-1\`:** sucht von **unten nach oben** → liefert den **letzten / neuesten Treffer** (z. B. aktuellster Preis in einer Historientabelle).
- **Dynamische Arrays & \`#\`-Überlauf:**
  - Eine einzige Formel in Zelle \`E2\` läuft automatisch nach unten/rechts über (**Spill**); die Nachbarzellen müssen leer sein, sonst erscheint **\`#ÜBERLAUF!\`** (\`#SPILL!\`).
  - **\`FILTER(Matrix; Bedingung; [wenn_leer])\`:** Mehrere Bedingungen mit **\`*\`** (UND) und **\`+\`** (ODER) verknüpfen — **niemals** \`UND()\`/\`ODER()\` darin nutzen!
  - **Kombo-Rezept:** \`=SORTIEREN(EINDEUTIG(FILTER(A2:D100; (B2:B100="DACH")*(D2:D100>500); "Keine Treffer")); 4; -1)\`.
  - **Spill-Referenz \`E2#\`:** \`=SUMME(E2#)\` oder \`=ANZAHL2(E2#)\` passt sich automatisch an jede neue Ergebnisgröße an.`,
    lessons: [
      /* ---------- Lektion 13 ---------- */
      {
        id: 'sexc-l13',
        title: 'SVERWEIS meistern & Grenzen kennen',
        goal: 'SVERWEIS fehlerfrei für exakte (FALSCH/0) und ungefähre (WAHR/1) Suchen anwenden, die Spaltenindex- und $-Fixierungs-Falle vermeiden und #NV-Fehler systematisch beheben.',
        set: makeSet('sexc-l13-set', now, {
          kind: 'software',
          topic: 'SVERWEIS, Exakte vs. Ungefähre Suche & #NV-Debugging',
          intro: 'SVERWEIS ist in Millionen Firmen-Tabellen der Arbeitspferd-Klassiker zum Zusammenführen von Preislisten und Stammdaten — doch drei typische Fallen sorgen täglich für falsche Zahlen und #NV-Lawinen.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Die kaputte Einkaufs-Preisliste',
            role: 'Junior-Controller im Einkaufsteam',
            setting: 'Nach dem Ausfüllen einer Bestelltabelle per SVERWEIS zeigen die unteren Zeilen plötzlich #NV an, und nach dem Einfügen einer Spalte „Lieferant“ stimmen alle Einzelpreise nicht mehr.',
            goal: 'Exakte und ungefähre SVERWEIS-Suchen sicher unterscheiden, Matrizen korrekt fixieren, #NV-Ursachen systematisch aufklären und nachgeschlagene Bestellpositionen sauber durchrechnen.',
          },
          glossary: [
            { term: 'SVERWEIS (VLOOKUP)', def: 'Senkrechter Verweis: sucht einen Wert in der ganz linken Spalte einer Matrix und liefert den Wert aus einer rechts davon liegenden Spalte derselben Zeile.' },
            { term: 'Bereich_Verweis (FALSCH / 0)', def: 'Viertes Argument von SVERWEIS: FALSCH (0) erzwingt exakte Übereinstimmung; WAHR (1, Standard!) sucht den nächstkleineren Wert in einer aufsteigend sortierten Liste.' },
            { term: '#NV (#N/A)', def: 'Excel-Fehler „Nicht verfügbar“: Der Suchwert wurde in der ersten Matrixspalte nicht exakt gefunden (oft wegen Leerzeichen, Text-Zahl-Konflikt oder verrutschter Matrix).' },
            { term: 'WENNFEHLER (IFERROR)', def: 'Hüllfunktion `=WENNFEHLER(Formel; Ersatzwert)`, die Fehler wie `#NV` sauber durch einen lesbaren Hinweis oder `0` ersetzt.' },
          ],
          commands: [
            { cmd: '=SVERWEIS(A2; $E$2:$G$50; 3; FALSCH)', where: 'Zelle / Bearbeitungsleiste', desc: 'Exakter Lookup mit fest fixierter Matrix (`$`) und Spalte 3 als Rückgabe' },
            { cmd: '=SVERWEIS(D2; $I$2:$J$6; 2; WAHR)', where: 'Staffelpreise / Rabatte', desc: 'Ungefähre Suche für Wertbereiche (Suchspalte muss aufsteigend sortiert sein!)' },
            { cmd: '=WENNFEHLER(SVERWEIS(...); "Fehlt")', where: 'Fehler-Abfang', desc: 'Wandelt `#NV` in einen verständlichen Text oder `0` um' },
            { cmd: 'F4', shortcut: 'F4', where: 'Bearbeitungsleiste', desc: 'Fixiert die markierte Suchmatrix sofort auf `$E$2:$G$50`' },
          ],
          hook: {
            title: 'Erst tippen: Was passiert, wenn du das 4. Argument weglässt?',
            text: 'In `E2:F5` steht eine **unsortierte** Artikelliste (`A-300`, `A-100`, `A-500`, `A-200`). Du schreibst `=SVERWEIS("A-200"; $E$2:$F$5; 2)` — **ohne** `; FALSCH` am Ende. Was macht Excel?',
            analogy: 'Wie ein ungeduldiger Bibliothekar, der einfach davon ausgeht, das Regal sei alphabetisch sortiert, und beim erstbesten Buch stehen bleibt.',
            check: {
              type: 'choice',
              q: 'Welches Verhalten ist bei `SVERWEIS` der Standard, wenn du das 4. Argument weglässt?',
              options: [
                'Ungefähre Suche (`WAHR`) — bei unsortierten Artikellisten entstehen stillschweigend falsche Ergebnisse oder `#NV`',
                'Exakte Suche (`FALSCH`) — Excel findet immer nur identische Treffer',
                'Excel lehnt die Formel direkt mit einem Syntaxfehler ab',
              ],
              correct: 0,
              why: 'Der Standard von `SVERWEIS` ist `WAHR` (ungefähre Suche)! Bei IDs, Artikelnummern oder Namen musst du deshalb **immer** `; FALSCH` (oder `; 0`) schreiben.',
            },
          },
          figures: [
            {
              caption: 'Die beiden Suchmodi von SVERWEIS: Wann brauchst du FALSCH (0) und wann WAHR (1)?',
              diagram: {
                type: 'compare',
                title: 'SVERWEIS: Exakt (FALSCH) vs. Ungefähr (WAHR)',
                columns: [
                  {
                    title: 'FALSCH / 0 (Exakt)',
                    items: [
                      'Für Artikel-IDs, Kundennummern, Namen',
                      'Keine Sortierung nötig',
                      'Kein exakter Treffer → #NV',
                      '95 % aller Business-Fälle!',
                    ],
                  },
                  {
                    title: 'WAHR / 1 (Ungefähr)',
                    items: [
                      'Für Staffelrabatte, Steuertarife, Noten',
                      'Suchspalte MUSS aufsteigend sortiert sein',
                      'Findet größten Wert <= Suchkriterium',
                      'Gefährlich als vergessener Standard!',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Systematisches #NV-Debugging in vier klaren Prüfschritten.',
              diagram: {
                type: 'decision',
                title: '#NV bei SVERWEIS — schnelle Ursache finden',
                question: 'Verrutscht die Matrix beim Runterziehen (z. B. E5:G53 statt $E$2:$G$50)?',
                yes: 'Matrix mit F4 absolut fixieren ($E$2:$G$50)',
                no: {
                  question: 'Steht die gesuchte ID optisch doch in der Liste?',
                  yes: 'Datentyp (Text vs. Zahl) & Leerzeichen (GLÄTTEN) prüfen',
                  no: 'Wert fehlt wirklich → mit WENNFEHLER abfangen',
                },
              },
            },
          ],
          bites: [
            {
              title: 'Die 4 Argumente & warum FALSCH (0) fast immer Pflicht ist',
              text: 'Die Formel **`=SVERWEIS(Suchkriterium; Matrix; Spaltenindex; Bereich_Verweis)`** sucht das `Suchkriterium` **ausschließlich in der ersten (linken) Spalte** der `Matrix` und gibt den Wert aus der Spalte Nummer `Spaltenindex` derselben Zeile zurück (`1` = Suchspalte selbst, `2` = nächste Spalte rechts, `3` = übernächste). Das vierte Argument entscheidet über Leben und Tod deiner Zahlen: **`FALSCH` (oder `0`)** sucht exakt; **`WAHR` (oder `1`)** sucht ungefähr den größten Schwellenwert `<= Suchkriterium` — perfekt für **Staffelrabatte** (`0 → 0 %`, `500 → 5 %`, `1000 → 10 %`), aber brandgefährlich bei unsortierten Artikelnummern!',
              analogy: 'Mit `FALSCH` suchst du eine exakte Hausnummer; mit `WAHR` ordnest du ein Paketgewicht der passenden Portostufe „bis 2 kg / bis 5 kg / bis 10 kg“ zu.',
              takeaway: 'Bei IDs, Namen und Artikeln immer `; FALSCH` (oder `; 0`) schreiben — `; WAHR` nur für aufsteigend sortierte Schwellenwerte (Rabatt-, Steuer- oder Notenstaffeln)!',
              pitfall: 'Viele vergessen `; FALSCH` komplett, weil Excel das 4. Argument als optional anzeigt — dann greift stillschweigend `WAHR` und liefert scheinbar plausible, aber komplett falsche Preise.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du möchtest anhand eines Bestellwerts von `740 €` aus einer aufsteigend sortierten Rabattstaffel (`0 € → 0 %`, `500 € → 5 %`, `1000 € → 10 %`) den passenden Rabattsatz ziehen. Welches 4. Argument brauchst du?',
                options: [
                  '`WAHR` (bzw. `1`) — ungefähre Suche auf aufsteigend sortierter Staffel',
                  '`FALSCH` (bzw. `0`) — exakte Suche',
                  'Gar keinen SVERWEIS, Staffelpreise gehen nur manuell',
                ],
                correct: 0,
                why: '`740 €` steht nicht exakt in der Tabelle — `WAHR` findet den größten Schwellenwert `<= 740`, also `500 € → 5 %`.',
              },
            },
            {
              title: 'Die zwei großen Grenzen: Links-Blindheit & Spaltenindex-Falle',
              text: '`SVERWEIS` hat zwei historische Konstruktionsschwächen: Erstens ist er **links-blind** — er kann niemals einen Wert aus einer Spalte *links* von der Suchspalte holen. Zweitens ist der **`Spaltenindex` eine fest eingetippte Zahl** (z. B. `3`). Fügt später ein Kollege zwischen Artikelnummer und Preis eine neue Spalte „Lieferant“ ein, zeigt Spalte `3` plötzlich nicht mehr den Preis, sondern den Lieferanten — ohne dass Excel eine Fehlermeldung wirft! Zudem zerschießt eine fehlende **`$`-Fixierung** (`E2:G50` statt `$E$2:$G$50`) beim Runterziehen die Matrix Zeile für Zeile.',
              analogy: 'Ein starrer Spaltenindex ist wie die Wegbeschreibung „geh immer in die 3. Tür rechts“ — sobald jemand eine Zwischenwand einzieht, landest du im falschen Büro.',
              takeaway: 'Matrix in `SVERWEIS` immer mit `$` fixieren (`$E$2:$G$50`) — und im Hinterkopf behalten, dass `SVERWEIS` nicht nach links sucht und bei neuen Spalten bricht.',
              contrast: {
                myth: 'Wenn ich in der Quelltabelle eine neue Spalte einfüge, passt Excel den Spaltenindex `3` im `SVERWEIS` automatisch auf `4` an.',
                reality: 'Excel passt zwar den Bereich `$E$2:$G$50` auf `$E$2:$H$50` an, lässt aber die fest getippte Zahl `3` unverändert — deine Formel holt still die falsche Spalte!',
                why: 'Für Excel ist `3` nur eine konstante Zahl, kein Zellbezug — genau dieses Problem lösen `INDEX/VERGLEICH` und `XVERWEIS` in den nächsten Lektionen.',
              },
              check: {
                type: 'tf',
                statement: 'Kann `SVERWEIS` den Namen eines Kunden aus Spalte `A` zurückgeben, wenn er nach der Kunden-ID in Spalte `C` sucht?',
                answer: false,
                why: 'Nein! `SVERWEIS` sucht immer in der ganz linken Spalte seiner Matrix und kann nur Spalten rechts davon zurückgeben.',
              },
            },
            {
              title: 'Systematisches #NV-Debugging & sauberes WENNFEHLER',
              text: 'Steht plötzlich **`#NV`** in der Zelle, obwohl der Artikel offensichtlich in der Preisliste steht, steckt fast immer einer von drei unsichtbaren Übeltätern dahinter: (1) **Fehlende `$`-Fixierung**, sodass die Matrix nach unten weggerutscht ist; (2) **Nachgestellte Leerzeichen** (`"USB-Hub "` ≠ `"USB-Hub"` — entlarvt man mit `=LÄNGE(A2)` und bereinigt mit `GLÄTTEN()`); (3) **Zahl als Text** (`"1042"` ≠ `1042`, oft erkennbar am kleinen grünen Dreieck links oben in der Zelle — reparierbar via `WERT()` oder `*1`). Nur wenn ein Wert *legitim* fehlen darf, hüllt man die Formel am Ende in `=WENNFEHLER(SVERWEIS(...); "Nicht gelistet")`.',
              analogy: 'Setze `WENNFEHLER` niemals wie ein Pflaster auf eine undichte Leitung — behebe erst echte Typ- oder Bezugsfehler, und fange nur gewollte Leerfälle ab!',
              takeaway: 'Bei überraschendem `#NV` immer in dieser Reihenfolge prüfen: 1) `$`-Fixierung, 2) Leerzeichen (`LÄNGE`/`GLÄTTEN`), 3) Text vs. Zahl (`WERT`).',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Zelle `A2` enthält die Artikelnummer `"4711"` als Text, die Preisliste enthält `4711` als echte Zahl. Welchen Fehler liefert `=SVERWEIS(A2; $E$2:$F$20; 2; FALSCH)`?',
                answer: ['#NV', '#N/A'],
                options: ['#NV', '#DIV/0!', '#BEZUG!', '#NAME?'],
                why: 'Text `"4711"` und Zahl `4711` sind für Excel zwei verschiedene Werte — daher findet die exakte Suche keinen Treffer und meldet `#NV`.',
              },
            },
          ],
          example: {
            problem: 'In einer Bestelltabelle steht ab `A2` die Artikel-ID, in `B2` die Menge. In `E2:G50` liegt der Artikelstamm (`E`: ID, `F`: Bezeichnung, `G`: Einzelpreis). Hole den Einzelpreis robust nach `C2` und berechne den Positionsbetrag.',
            steps: [
              'Suchkriterium ist `A2` (relativ, damit es beim Runterziehen zu `A3`, `A4` … wird).',
              'Matrix ist `$E$2:$G$50` — unbedingt mit `F4` absolut fixieren, damit die Preisliste beim Kopieren nicht verrutscht!',
              'Der Einzelpreis liegt in der 3. Spalte der Matrix (`E`=1, `F`=2, `G`=3) → Spaltenindex `3`.',
              'Wir wollen exakte ID-Treffer → 4. Argument `FALSCH` (oder `0`). Mit `WENNFEHLER(...; 0)` bleibt die Summe selbst bei einem neuen, noch nicht gelisteten Artikel rechenbar.',
            ],
            code: '=WENNFEHLER(SVERWEIS(A2; $E$2:$G$50; 3; FALSCH); 0)',
            answer: 'Liefert den exakten Einzelpreis aus Spalte `G` (oder `0`, falls die ID im Stamm fehlt). Anschließend berechnet `=B2*C2` den Bruttobetrag.',
            checkpoint: {
              afterStep: 1,
              question: 'Was passiert in Zeile 10, wenn du `E2:G50` ohne `$`-Zeichen nach unten kopierst?',
              options: [
                'Die Matrix rutscht auf `E10:G58` — Artikel aus den Zeilen 2–9 werden nicht mehr gefunden (`#NV`)',
                'Excel fixiert `SVERWEIS`-Matrizen automatisch',
                'Nur der Spaltenindex ändert sich von `3` auf `11`',
              ],
              correct: 0,
              explain: 'Ohne `$`-Locks wandert jeder relative Zellbereich Zeile für Zeile mit nach unten!',
            },
            whatIf: {
              question: 'Was wäre, wenn die Preisliste als intelligente Excel-Tabelle `tblPreise` (`Strg+T`) formatiert wäre?',
              answer: 'Dann schreibst du `=SVERWEIS(A2; tblPreise; 3; FALSCH)`: Strukturierte Tabellenbezüge rutschen beim Kopieren nie weg und wachsen automatisch mit neuen Artikeln!',
            },
          },
          tasks: [
            {
              type: 'cloze',
              afterBite: 0,
              level: 1,
              prompt: 'Vervollständige die exakte `SVERWEIS`-Formel für Zelle `C2`, die beim Runterziehen nicht verrutscht und den Preis aus der 3. Spalte der Matrix `E2:G50` holt.',
              text: '=SVERWEIS(A2; {{1}}; {{2}}; {{3}})',
              gaps: [['$E$2:$G$50'], ['3'], ['FALSCH', '0']],
              distractors: ['E2:G50', 'WAHR', 'G'],
              hints: ['Matrix absolut mit `$` fixieren, 3. Spalte als Zahl angeben und exakte Suche erzwingen.'],
              explain: '`$E$2:$G$50` verhindert das Verrutschen, `3` wählt die dritte Matrixspalte (`G`) und `FALSCH` (oder `0`) erzwingt die exakte Übereinstimmung.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Nach dem Runterziehen dieser Formel von `C2` nach `C20` liefern plötzlich 8 Artikel `#NV`, obwohl sie ganz oben in der Preisliste stehen. Finde den Fehler im Ablauf!',
              steps: [
                'Artikel-ID steht in `A2`, Preisliste liegt in `E2:G40` (Spalte `G` = Preis).',
                'In `C2` wird eingetragen: `=SVERWEIS(A2; E2:G40; 3; FALSCH)`',
                'Die Formel wird per Ausfüllkästchen bis `C20` nach unten gezogen.',
                'In `C20` prüft Excel nun den Bereich `E20:G58` und findet keine Artikel aus Zeilen 2–19 mehr.',
              ],
              errorIndex: 1,
              fixes: [
                'Die Matrix in `C2` muss absolut fixiert werden: `$E$2:$G$40`',
                '`FALSCH` muss durch `WAHR` ersetzt werden',
                '`A2` muss in `$A$2` geändert werden',
              ],
              correctFix: 0,
              hints: ['Warum ändert sich `E2:G40` in Zeile 20 zu `E20:G58`?'],
              explain: 'Relative Bereichsbezüge wandern beim Runterziehen mit! Nur `$E$2:$G$40` hält die Suchmatrix fest.',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Die Einzelpreise (`C2:C4`) und Staffelrabatte (`E2:E4`) wurden bereits per `SVERWEIS` aus dem Artikelstamm geladen. Berechne im Tabellenblatt für jede Position **Brutto** (`D2:D4`), **Netto nach Rabatt** (`F2:F4`) sowie die **Gesamtsummen** (`D5` und `F5`).',
              rows: [
                ['Artikel', 'Menge', 'Preis', 'Brutto', 'Rabatt', 'Netto'],
                ['USB-Hub', '10', '25', '', '5%', ''],
                ['Monitor', '4', '220', '', '10%', ''],
                ['Tastatur', '8', '75', '', '5%', ''],
                ['Gesamt', '', '', '', '', ''],
              ],
              expect: {
                D2: '=B2*C2',
                D3: '=B3*C3',
                D4: '=B4*C4',
                F2: '=D2*(1-E2)',
                F3: '=D3*(1-E3)',
                F4: '=D4*(1-E4)',
                D5: '=SUMME(D2:D4)',
                F5: '=SUMME(F2:F4)',
              },
              hints: [
                'Brutto in `D2`: `=B2*C2` (Menge × Preis).',
                'Netto nach Rabatt in `F2`: `=D2*(1-E2)` (die Zelle `E2` enthält `5%` = `0,05`).',
                'Summenzeile in `D5` und `F5` mit `=SUMME(...)`.',
              ],
              explain: 'Brutto = `250 + 880 + 600 = 1.730`; nach Staffelrabatt ergibt Netto `237,50 + 792 + 570 = 1.599,50`.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jedes Fehlerbild der wahrscheinlichsten Ursache bei `SVERWEIS` zu.',
              groups: ['Fehlendes FALSCH (Standard WAHR)', 'Datentyp / Leerzeichen (#NV)', 'Starrer Spaltenindex / fehlendes $'],
              items: [
                { text: 'Unsortierte Artikelliste liefert plötzlich den falschen Preis eines anderen Artikels', group: 0 },
                { text: 'ID `"1005"` (grünes Dreieck) wird in Zahlenspalte `1005` nicht gefunden', group: 1 },
                { text: 'Nach Einfügen einer Spalte „Kategorie“ steht statt des Preises ein Text in der Zelle', group: 2 },
                { text: 'Artikel `"Maus "` mit verstecktem Leerzeichen am Ende meldet `#NV`', group: 1 },
                { text: 'Obere Zeilen funktionieren, ab Zeile 15 erscheinen fast nur noch `#NV`-Fehler', group: 2 },
                { text: 'Staffelrabatt-Tabelle liefert genau den gewünschten Schwellenwert für `740 €`', group: 0 },
              ],
              hints: ['Falsche Werte auf unsortierter Liste = `WAHR`; unsichtbare Zeichen/Typen = `#NV`; verrutschte Spalten/Zeilen = Index oder `$`.'],
            },
            {
              type: 'calc',
              level: 3,
              problem: 'In deiner Einkaufsliste steht `=SVERWEIS(A2; $D$2:$F$100; 3; FALSCH)` (`D` = Artikel-ID, `E` = Name, `F` = Preis). Ein Kollege fügt zwischen Spalte `D` und `E` eine neue Spalte „Lieferant“ ein. Was liefert deine Formel danach?',
              answer: {
                type: 'choice',
                value: 'Den Artikelnamen statt des Preises, weil der fest eingetippte Spaltenindex `3` unverändert bleibt',
                options: [
                  'Den Artikelnamen statt des Preises, weil der fest eingetippte Spaltenindex `3` unverändert bleibt',
                  'Weiterhin automatisch den Preis, weil Excel den Index auf `4` anpasst',
                  'Sofort `#BEZUG!`, weil `SVERWEIS` keine Spalteneinfügungen zulässt',
                  'Die Summe aus Lieferant und Preis',
                ],
              },
              hints: ['Zähle die Spalten ab `D` neu durch: 1 = ID, 2 = Lieferant, 3 = Name, 4 = Preis!'],
              steps: [
                'Excel erweitert zwar den Bereich von `$D$2:$F$100` auf `$D$2:$G$100`, lässt aber die Zahl `3` unangetastet.',
                'Die 3. Spalte ist jetzt `F` (Name) statt `G` (Preis) — ein stiller Folgefehler!',
              ],
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 14 ---------- */
      {
        id: 'sexc-l14',
        title: 'INDEX & VERGLEICH (und 2D-Matrix-Suche)',
        goal: 'Mit INDEX und VERGLEICH nach links suchen, spalten-robuste Verweise bauen und 2D-Tarifmatrizen per doppeltem VERGLEICH dynamisch auslesen.',
        set: makeSet('sexc-l14-set', now, {
          kind: 'software',
          topic: 'INDEX, VERGLEICH & 2D-Matrix-Lookup',
          intro: 'Wenn SVERWEIS an der Links-Blindheit oder eingefügten Spalten scheitert, übernimmt das Dream-Team INDEX + VERGLEICH — flexibel, spalten-stabil und sogar zweidimensional.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Die 2D-Versandtarif-Matrix',
            role: 'Operations Analyst in der Logistik',
            setting: 'Eine Spedition liefert eine 2D-Tarifmatrix: Zeilen = Gewichtsklassen, Spalten = Lieferzonen (DE, AT, CH, EU). Zudem stehen Kundennummern rechts vom Kundennamen.',
            goal: 'Mit INDEX/VERGLEICH nach links nachschlagen, Spalteneinfügungen unbeschadet überstehen und Paketkosten per 2D-Matrix-Lookup sowie Live-Kalkulation auswerten.',
          },
          glossary: [
            { term: 'VERGLEICH (MATCH)', def: 'Sucht einen Wert in einer einzelnen Zeile oder Spalte und gibt dessen relative Positionsnummer (1, 2, 3 …) zurück — nicht den Wert selbst!' },
            { term: 'INDEX', def: 'Gibt den Inhalt an einer bestimmten Zeilen- (und optional Spalten-)Position innerhalb eines angegebenen Bereichs zurück.' },
            { term: '2D-Matrix-Suche', def: 'Kombination `=INDEX(Datenblock; VERGLEICH(Zeile; ...; 0); VERGLEICH(Spalte; ...; 0))`, die den Schnittpunkt aus Zeile und Spalte liest.' },
            { term: 'Spalten-Robustheit', def: 'Eigenschaft von INDEX/VERGLEICH, beim Einfügen neuer Spalten automatisch mitzuwandern, weil Rückgabespalte und Suchspalte echte Zellbezüge sind.' },
          ],
          commands: [
            { cmd: '=VERGLEICH(G2; $C$2:$C$50; 0)', where: 'Positionsnummer finden', desc: 'Liefert die exakte Zeilennummer des Treffers (`0` = exakt)' },
            { cmd: '=INDEX($A$2:$A$50; VERGLEICH(G2; $C$2:$C$50; 0))', where: 'Links-Lookup', desc: 'Sucht in Spalte `C` und holt Ergebnis links aus Spalte `A`' },
            { cmd: '=INDEX($B$2:$E$5; VERGLEICH(H2; $A$2:$A$5; 0); VERGLEICH(H3; $B$1:$E$1; 0))', where: '2D-Kreuzsuche', desc: 'Liest den Schnittpunkt aus Zeilen- und Spaltenkriterium' },
          ],
          hook: {
            title: 'Erst tippen: Was liefert VERGLEICH eigentlich zurück?',
            text: 'In `A2:A5` stehen die Städte `Berlin`, `Wien`, `Zürich`, `Basel`. Was genau gibt `=VERGLEICH("Zürich"; A2:A5; 0)` als Ergebnis zurück?',
            analogy: 'Wie ein Inhaltsverzeichnis: Es zeigt dir nicht den Text selbst, sondern nur die Seitenzahl, auf der du nachschlagen musst.',
            check: {
              type: 'choice',
              q: 'Welchen Wert gibt `=VERGLEICH("Zürich"; A2:A5; 0)` aus?',
              options: ['`3` (die 3. Position innerhalb von `A2:A5`)', '`"Zürich"`', '`4` (die absolute Zeilennummer `A4` auf dem Arbeitsblatt)'],
              correct: 0,
              why: '`VERGLEICH` zählt immer relativ zum Start seines Suchbereichs: `A2`=1, `A3`=2, `A4`=3! Genau diese Position füttert anschließend `INDEX`.',
            },
          },
          figures: [
            {
              caption: 'Arbeitsteilung zwischen VERGLEICH (Position finden) und INDEX (Wert abholen).',
              diagram: indexMatchFlowDiagram,
            },
            {
              caption: '2D-Tarifmatrix: Zeilen-VERGLEICH findet „bis 10 kg“ (Zeile 3), Spalten-VERGLEICH findet „CH“ (Spalte 3) → 18 €.',
              diagram: {
                type: 'table',
                title: 'Versandtarife (€) nach Gewicht × Zone',
                headers: ['Gewicht \\ Zone', 'DE (1)', 'AT (2)', 'CH (3)', 'EU (4)'],
                rows: [
                  ['bis 2 kg (1)', '5', '9', '12', '14'],
                  ['bis 5 kg (2)', '7', '12', '15', '18'],
                  ['bis 10 kg (3)', '10', '15', '18', '24'],
                  ['bis 20 kg (4)', '14', '20', '25', '32'],
                ],
              },
            },
          ],
          bites: [
            {
              title: 'Das Zweier-Team: VERGLEICH findet die Position, INDEX holt den Wert',
              text: 'Statt eine starre Gesamtmatrix zu durchsuchen, trennen wir die Arbeit sauber auf: **`VERGLEICH(Suchkriterium; Suchbereich; 0)`** liefert die exakte Positionsnummer innerhalb des Suchbereichs (`0` = exakt, analog zu `FALSCH` bei `SVERWEIS`). **`INDEX(Rückgabebereich; Zeilennummer)`** springt genau an diese Position im Rückgabebereich und holt den Wert ab. Zusammen ergibt das **`=INDEX(Rückgabespalte; VERGLEICH(Suchwert; Suchspalte; 0))`** — lies es einfach rückwärts: „Gib mir aus der Rückgabespalte die Zeile, in der `VERGLEICH` den Suchwert findet!“',
              analogy: '`VERGLEICH` ist der Finger, der die richtige Zeile auf der Speisekarte findet; `INDEX` ist das Auge, das in der Preisspalte exakt dieselbe Zeile abliest.',
              takeaway: '`INDEX(Ergebnisspalte; VERGLEICH(Suchwert; Suchspalte; 0))` entkoppelt Suche und Rückgabe vollständig.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum bricht `=INDEX($F$2:$F$100; VERGLEICH(A2; $D$2:$D$100; 0))` NICHT, wenn jemand zwischen Spalte `D` und `F` eine neue Spalte einfügt?',
                options: [
                  'Weil Excel den echten Zellbezug `$F$2:$F$100` automatisch auf `$G$2:$G$100` mitverschiebt',
                  'Weil `VERGLEICH` Spaltennummern ignoriert',
                  'Weil `INDEX` immer die letzte Spalte des Blattes nimmt',
                ],
                correct: 0,
                why: 'Anders als eine fest getippte Zahl `3` in `SVERWEIS` ist `$F$2:$F$100` ein echter Zellbezug, den Excel beim Einfügen sauber aktualisiert!',
              },
            },
            {
              title: 'Nach links suchen & die 1-Zeilen-Versatz-Falle vermeiden',
              text: 'Da `Suchspalte` und `Rückgabespalte` in `INDEX/VERGLEICH` völlig unabhängig voneinander angegeben werden, kannst du mühelos **nach links** suchen (`INDEX($A$2:$A$50; VERGLEICH(G2; $D$2:$D$50; 0))`) — oder sogar über verschiedene Tabellenblätter hinweg! Doch es gibt eine klassische Falle: **Beide Bereiche müssen auf exakt derselben Zeile starten und enden!** Schreibst du versehentlich `INDEX($A$2:$A$50; VERGLEICH(G2; $D$1:$D$50; 0))` (einmal ab Zeile `2`, einmal ab Zeile `1`), rutscht jedes Ergebnis stillschweigend um genau **eine Zeile nach unten**!',
              analogy: 'Wenn du auf der linken Seite ab Stockwerk 1 zählst und auf der rechten ab dem Erdgeschoss, steigst du bei „Position 3“ immer ein Stockwerk zu tief aus.',
              takeaway: 'Suche nach links klappt sofort — achte aber penibel auf identische Start- und Endzeilen in `INDEX` und `VERGLEICH`!',
              pitfall: 'Ein 1-Zeilen-Versatz erzeugt oft **keine** Fehlermeldung (`#NV`), sondern schlicht den Wert des falschen Nachbar-Eintrags — extrem gefährlich in Finanz- und Lohnlisten!',
              check: {
                type: 'tf',
                statement: 'Bei `=INDEX($B$2:$B$20; VERGLEICH(F2; $A$1:$A$20; 0))` erkennt Excel den 1-Zeilen-Versatz automatisch und korrigiert ihn.',
                answer: false,
                why: 'Nein! Excel rechnet stumpf mit der Positionsnummer aus `A1:A20` weiter und liefert jedes Mal die falsche Nachbarzeile aus `B2:B20`!',
              },
            },
            {
              title: '2D-Matrix-Suche mit doppeltem VERGLEICH',
              text: '`INDEX` besitzt ein drittes, optionales Argument für die **Spaltennummer**: `=INDEX(Datenblock; Zeile; Spalte)`. Fütterst du sowohl die Zeile als auch die Spalte mit jeweils einem `VERGLEICH`, liest du jede zweidimensionale Tabelle (Preise nach Gewicht × Zone, Verkäufe nach Produkt × Monat, Zinsen nach Laufzeit × Bonität) dynamisch am exakten Schnittpunkt aus: **`=INDEX($B$2:$E$5; VERGLEICH(H2; $A$2:$A$5; 0); VERGLEICH(H3; $B$1:$E$1; 0))`**.',
              analogy: 'Wie Schiffe versenken: Der erste `VERGLEICH` nennt die Zeile (`C`), der zweite die Spalte (`4`), und `INDEX` greift exakt das Feld `(C, 4)` ab.',
              takeaway: 'Doppelter `VERGLEICH` in `INDEX(Matrix; Zeilen-VERGLEICH; Spalten-VERGLEICH)` macht jede 2D-Tarif- oder Planungstabelle voll dynamisch.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Im 2D-Lookup `=INDEX($B$2:$E$5; VERGLEICH(H2; $A$2:$A$5; 0); ___(H3; $B$1:$E$1; 0))` fehlt der Funktionsname für die Spaltenposition.',
                answer: ['VERGLEICH', 'MATCH'],
                options: ['VERGLEICH', 'SVERWEIS', 'INDEX', 'SPALTE'],
                why: 'Der zweite `VERGLEICH` sucht den Spaltennamen (z. B. `"CH"`) in der Kopfzeile `$B$1:$E$1` und liefert die Spaltennummer `3`.',
              },
            },
          ],
          example: {
            problem: 'Aus der 2D-Versandmatrix (`A2:A5` = Gewichtsklassen, `B1:E1` = Zonen `DE/AT/CH/EU`, `B2:E5` = Tarife in €) soll für `H2 = "bis 10 kg"` und `H3 = "CH"` der exakte Paketpreis ermittelt werden.',
            steps: [
              'Datenblock ohne Überschriften festlegen: `$B$2:$E$5` (4 Zeilen × 4 Spalten).',
              'Zeilennummer über ersten `VERGLEICH`: `VERGLEICH(H2; $A$2:$A$5; 0)` → findet `"bis 10 kg"` an Position `3`.',
              'Spaltennummer über zweiten `VERGLEICH`: `VERGLEICH(H3; $B$1:$E$1; 0)` → findet `"CH"` an Position `3`.',
              'Beide Positionsnummern in `INDEX` einsetzen: `INDEX($B$2:$E$5; 3; 3)` → liefert `18 €`.',
            ],
            code: '=INDEX($B$2:$E$5; VERGLEICH(H2; $A$2:$A$5; 0); VERGLEICH(H3; $B$1:$E$1; 0))',
            answer: 'Liefert exakt `18` (€). Sobald der Nutzer `H2` oder `H3` ändert, springt der Tarif sofort live auf den neuen Schnittpunkt.',
            checkpoint: {
              afterStep: 0,
              question: 'Warum darf der Datenblock in `INDEX` hier `$B$2:$E$5` und NICHT `$A$1:$E$5` lauten?',
              options: [
                'Weil `VERGLEICH` auf `$A$2:$A$5` und `$B$1:$E$1` jeweils ohne die Ecke `A1` zählt — sonst entsteht ein 1-Zeilen- und 1-Spalten-Versatz!',
                'Weil `INDEX` keine Textüberschriften im Bereich erlaubt',
                'Weil Spalte `A` in `INDEX` reserviert ist',
              ],
              correct: 0,
              explain: 'Zeilen- und Spaltenindizes müssen exakt zur linken oberen Ecke des `INDEX`-Datenblocks passen!',
            },
            whatIf: {
              question: 'Was wäre, wenn in `H2` kein Text `"bis 10 kg"`, sondern ein konkretes Paketgewicht `7,4` (kg) steht?',
              answer: 'Dann schreibst du die Gewichtsuntergrenzen aufsteigend (`0`, `2`, `5`, `10`) in `A2:A5` und nutzt im Zeilen-`VERGLEICH` den Vergleichstyp `1` (statt `0`): `VERGLEICH(H2; $A$2:$A$5; 1)`.',
            },
          },
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Bringe die Schritte zum schrittweisen Aufbau einer fehlerfreien `INDEX/VERGLEICH`-Formel (Links-Lookup) in die sinnvollste Reihenfolge.',
              items: [
                'Suchspalte und Suchkriterium mit `VERGLEICH(Suchwert; Suchspalte; 0)` isoliert testen (muss eine ganze Zahl liefern)',
                'Rückgabespalte mit exakt denselben Start- und Endzeilen bestimmen',
                '`VERGLEICH` als zweites Argument in `INDEX(Rückgabespalte; ...)` einsetzen',
                'Beide Bereiche mit `F4` absolut fixieren (`$`) und Formel nach unten kopieren',
              ],
              hints: ['Baue verschachtelte Formeln immer von innen nach außen: erst `VERGLEICH` testen, dann `INDEX` darum legen.'],
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Vervollständige die 2D-Matrix-Suche für den Tarif-Schnittpunkt aus Zeile (`H2` in `$A$2:$A$5`) und Spalte (`H3` in `$B$1:$E$1`).',
              text: '=INDEX({{1}}; {{2}}(H2; $A$2:$A$5; 0); VERGLEICH(H3; {{3}}; 0))',
              gaps: [['$B$2:$E$5'], ['VERGLEICH', 'MATCH'], ['$B$1:$E$1']],
              distractors: ['$A$1:$E$5', 'SVERWEIS', '$A$1:$E$1'],
              hints: ['Datenblock ohne Kopfzeile/Kopfspalte, Zeilen-Suchfunktion, Kopfzeile der Zonen.'],
              explain: '`$B$2:$E$5` enthält nur die Tarifwerte, `VERGLEICH` liefert Zeilen- und Spaltenindex aus `$A$2:$A$5` bzw. `$B$1:$E$1`.',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Die Versandtarife (`C2:C5`) wurden per 2D-`INDEX/VERGLEICH` aus der Speditionsmatrix geladen. Berechne die **Auftragskosten** (`D2:D5`), die **Gesamtkosten** (`D6`), den **Mittelwert** (`D7`) sowie den **Kostenanteil pro Auftrag** (`E2:E5` mit absolutem Bezug `$D$6`) und die **Anteilssumme** (`E6`).',
              rows: [
                ['Auftrag', 'Pakete', 'Tarif', 'Kosten', 'Anteil'],
                ['A-101', '6', '12', '', ''],
                ['A-102', '10', '18', '', ''],
                ['A-103', '4', '15', '', ''],
                ['A-104', '8', '11', '', ''],
                ['Gesamt', '', '', '', ''],
                ['Mittelwert', '', '', '', ''],
              ],
              expect: {
                D2: '=B2*C2',
                D3: '=B3*C3',
                D4: '=B4*C4',
                D5: '=B5*C5',
                D6: '=SUMME(D2:D5)',
                D7: '=MITTELWERT(D2:D5)',
                E2: '=D2/$D$6',
                E3: '=D3/$D$6',
                E4: '=D4/$D$6',
                E5: '=D5/$D$6',
                E6: '=SUMME(E2:E5)',
              },
              hints: [
                'Kosten in `D2`: `=B2*C2`; Gesamtkosten in `D6`: `=SUMME(D2:D5)`.',
                'Kostenanteil in `E2`: `=D2/$D$6` (mit `$D$6` fixiert, damit die Formel runterziehbar bleibt).',
                'Mittelwert in `D7`: `=MITTELWERT(D2:D5)`; Anteilssumme in `E6`: `=SUMME(E2:E5)` (= `1` bzw. `100 %`).',
              ],
              explain: 'Gesamtkosten = `72 + 180 + 60 + 88 = 400`, Mittelwert = `100`; Anteile `18 %`, `45 %`, `15 %`, `22 %` summieren sich sauber auf `1` (`100 %`).',
            },
            {
              type: 'connect',
              afterBite: 1,
              level: 2,
              prompt: 'Verbinde jede Excel-Funktion bzw. Kombination mit ihrer charakteristischen Aufgabe.',
              nodes: [
                { id: 'vergl', label: 'VERGLEICH(...; 0)', role: 'Funktion' },
                { id: 'idx', label: 'INDEX(Bereich; z)', role: 'Funktion' },
                { id: 'idx2d', label: 'INDEX + 2×VERGLEICH', role: 'Kombo' },
                { id: 'sv', label: 'SVERWEIS(...; FALSCH)', role: 'Funktion' },
                { id: 'pos', label: 'Liefert exakte Positionsnummer (1, 2, 3 …)', role: 'Aufgabe' },
                { id: 'val', label: 'Holt Zellwert an einer Positionsnummer', role: 'Aufgabe' },
                { id: 'cross', label: 'Liest 2D-Schnittpunkt (Zeile × Spalte)', role: 'Aufgabe' },
                { id: 'right', label: 'Sucht links und liest nur Spalten rechts', role: 'Aufgabe' },
              ],
              edgeKinds: [{ id: 'does', label: 'leistet', tone: 'teal' }],
              expected: [
                { from: 'vergl', to: 'pos', kind: 'does' },
                { from: 'idx', to: 'val', kind: 'does' },
                { from: 'idx2d', to: 'cross', kind: 'does' },
                { from: 'sv', to: 'right', kind: 'does' },
              ],
              hints: ['`VERGLEICH` = Nummer, `INDEX` = Wert, 2×`VERGLEICH` = 2D-Matrix, `SVERWEIS` = nur nach rechts.'],
            },
            {
              type: 'spotError',
              level: 3,
              prompt: 'Diese Links-Lookup-Formel wirft KEINEN Fehler, liefert aber für jeden Kunden den Namen der **vorherigen** Zeile! Finde den subtilen Bug.',
              steps: [
                'Spalte `A` (`A1` = Überschrift „Kunde“, `A2:A50` = Kundennamen).',
                'Spalte `D` (`D1` = Überschrift „Kunden-ID“, `D2:D50` = IDs).',
                'Formel in `G2`: `=INDEX($A$2:$A$50; VERGLEICH(F2; $D$1:$D$50; 0))`',
                'Für die ID in `D2` meldet `VERGLEICH` Position `2`, weshalb `INDEX` den Namen aus `A3` statt `A2` holt.',
              ],
              errorIndex: 2,
              fixes: [
                'Suchbereich an `INDEX` angleichen: `$D$2:$D$50` statt `$D$1:$D$50`',
                'Das `0` am Ende von `VERGLEICH` auf `1` ändern',
                '`INDEX` durch `SVERWEIS` ersetzen',
              ],
              correctFix: 0,
              hints: ['Vergleiche die Startzeilen der beiden Bereiche in Schritt 3: Zeile 2 vs. Zeile 1!'],
              explain: 'In `$D$1:$D$50` zählt die Überschrift `D1` als Position 1 — jeder Treffer ist deshalb um +1 verschoben. Beide Bereiche müssen ab Zeile 2 beginnen (`$A$2:$A$50` und `$D$2:$D$50`).',
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 15 ---------- */
      {
        id: 'sexc-l15',
        title: 'Moderner XVERWEIS',
        goal: 'XVERWEIS souverän mit Rückgabematrix, integriertem Wenn-nicht-gefunden-Wert, Mehrspalten-Rückgabe, Vergleichsmodus (-1/1) und Suchmodus (-1 für den letzten Treffer) einsetzen.',
        set: makeSet('sexc-l15-set', now, {
          kind: 'software',
          topic: 'XVERWEIS (XLOOKUP) & Suchmodi',
          intro: 'XVERWEIS ersetzt SVERWEIS, WVERWEIS und die meisten INDEX/VERGLEICH-Konstrukte durch eine einzige, kristallklare Funktion — inklusive eingebautem Fehler-Fallback und Rückwärtssuche für den neuesten Eintrag.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Immer den aktuellsten Preis aus der Historie ziehen',
            role: 'Pricing-Analyst im SaaS-Vertrieb',
            setting: 'In einer chronologischen Preisänderungs-Tabelle stehen alte und neue Preise desselben Produkts untereinander. SVERWEIS liefert immer den veralteten ersten Eintrag ganz oben!',
            goal: 'Mit XVERWEIS sicher nach links, über mehrere Spalten und per Suchmodus -1 von unten nach oben suchen sowie die zugehörige Deckungsbeitrags-Kalkulation live erstellen.',
          },
          glossary: [
            { term: 'XVERWEIS (XLOOKUP)', def: 'Moderne Nachschlagefunktion (Excel 365 / 2021+), die Such- und Rückgabematrix trennt, standardmäßig exakt sucht und Fehler direkt abfängt.' },
            { term: 'wenn_nicht_gefunden (Arg. 4)', def: 'Optionaler Fallback-Wert innerhalb von `XVERWEIS` — ersetzt die umständliche `WENNFEHLER(...)`-Hülle.' },
            { term: 'Vergleichsmodus (Arg. 5)', def: '`0` = exakt (Standard), `-1` = exakt oder nächstkleinerer Wert (Staffeln ohne Sortierung!), `1` = exakt oder nächstgrößerer Wert, `2` = Platzhalter (`*`, `?`).' },
            { term: 'Suchmodus (Arg. 6)', def: '`1` = von oben nach unten (erster Treffer, Standard), `-1` = von unten nach oben (**letzter / neuester Treffer**!).' },
          ],
          commands: [
            { cmd: '=XVERWEIS(A2; $D$2:$D$50; $B$2:$B$50; "Unbekannt")', where: 'Standard & Links-Lookup', desc: 'Exakte Suche mit eingebautem Fallback — kein `FALSCH`, kein `WENNFEHLER` nötig' },
            { cmd: '=XVERWEIS(A2; $D$2:$D$50; $E$2:$G$50)', where: 'Mehrspalten-Spill', desc: 'Gibt 3 Spalten (`E:G`) gleichzeitig als dynamischen Überlauf zurück' },
            { cmd: '=XVERWEIS(A2; $B$2:$B$99; $C$2:$C$99; 0; 0; -1)', where: 'Letzter Treffer', desc: 'Suchmodus `-1` durchsucht die Preis-Historie von unten nach oben' },
            { cmd: '=XVERWEIS(D2; $I$2:$I$6; $J$2:$J$6; 0; -1)', where: 'Staffelpreise', desc: 'Vergleichsmodus `-1` findet den nächstkleineren Schwellenwert auch unsortiert' },
          ],
          hook: {
            title: 'Erst tippen: Welchen Preis holt SVERWEIS aus einer Preis-Historie?',
            text: 'In `B2:C5` steht: `Pro → 79 €` (Jan), `Starter → 40 €` (Feb), `Pro → 90 €` (Mär). Du brauchst den **aktuellsten** Preis für `"Pro"` (`90 €`). Welcher Trick in `XVERWEIS` löst das in 1 Formel?',
            analogy: 'Statt das Tagebuch von Seite 1 durchzublättern, schlägst du es einfach hinten auf und liest den jüngsten Eintrag zuerst!',
            check: {
              type: 'choice',
              q: 'Mit welchem 6. Argument (`Suchmodus`) findet `XVERWEIS` den **letzten** (untersten) Treffer in einer chronologischen Tabelle?',
              options: ['`-1` (Suche von unten nach oben)', '`0` (Exakte Suche)', '`2` (Platzhaltersuche)'],
              correct: 0,
              why: 'Argument 6 = `-1` kehrt die Suchrichtung um — `XVERWEIS` startet unten und liefert sofort den aktuellsten Preis (`90 €`)!',
            },
          },
          figures: [
            {
              caption: 'Die drei Lookup-Generationen in Excel im direkten Praxis-Vergleich.',
              diagram: {
                type: 'compare',
                title: 'SVERWEIS vs. INDEX/VERGLEICH vs. XVERWEIS',
                columns: [
                  {
                    title: 'SVERWEIS',
                    items: [
                      'Nur nach rechts suchen',
                      'Standard ist WAHR (gefährlich!)',
                      'Starrer Spaltenindex bricht leicht',
                      'Funktioniert in jedem alten Excel',
                    ],
                  },
                  {
                    title: 'INDEX / VERGLEICH',
                    items: [
                      'Sucht links, rechts & 2D-Matrix',
                      'Spalten-robust gegen Einfügungen',
                      'Erfordert 2 verschachtelte Funktionen',
                      'Kompatibel bis Excel 2007+',
                    ],
                  },
                  {
                    title: 'XVERWEIS',
                    items: [
                      'Standard exakt (0) + Links-Suche',
                      'Fallback & Mehrspalten-Spill eingebaut',
                      'Suchmodus -1 = letzter Treffer!',
                      'Verfügbar ab Excel 365 / 2021',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Entscheidungshilfe für Vergleichsmodus (Arg. 5) und Suchmodus (Arg. 6) in XVERWEIS.',
              diagram: {
                type: 'decision',
                title: 'Welchen XVERWEIS-Modus brauchst du?',
                question: 'Gibt es mehrere Einträge pro ID und du willst den neuesten (untersten)?',
                yes: 'Arg. 5 = 0 (exakt), Arg. 6 = -1 (von unten suchen)',
                no: {
                  question: 'Suchst du eine Rabatt-/Steuerstufe statt exakter ID?',
                  yes: 'Arg. 5 = -1 (exakt oder nächstkleinerer Wert)',
                  no: 'Standard nutzen: nur 3–4 Argumente angeben!',
                },
              },
            },
          ],
          bites: [
            {
              title: 'Schlanker, sicherer Standard: Nur 3 Pflichtargumente + eingebauter Fallback',
              text: '`=XVERWEIS(Suchkriterium; Suchmatrix; Rückgabematrix; [wenn_nicht_gefunden])` korrigiert gleich vier Schmerzpunkte von `SVERWEIS` auf einmal: (1) Der Standard ist endlich **exakte Suche** — kein vergessenes `FALSCH` mehr! (2) Such- und Rückgabematrix sind getrennte Spalten → **Links-Suche** und **Spalten-Robustheit** serienmäßig. (3) Das 4. Argument (`"Nicht gelistet"` oder `0`) ersetzt die `WENNFEHLER`-Klammer. (4) Wenn die Rückgabematrix mehrere Spalten umfasst (z. B. `$E$2:$G$50`), liefert eine einzige `XVERWEIS`-Formel alle drei Spalten per **Überlauf (Spill)** auf einmal!',
              analogy: '`XVERWEIS` ist das Schweizer Taschenmesser unter den Lookups: kein Umstecken von Werkzeugen, und der Schutzmechanismus (`wenn_nicht_gefunden`) ist direkt im Griff integriert.',
              takeaway: '`XVERWEIS` sucht standardmäßig exakt, kann nach links und über mehrere Spalten ausgeben und bringt den Fehler-Fallback im 4. Argument mit.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Gibt man in `=XVERWEIS(A2; $D$2:$D$50; $E$2:$G$50)` drei Spalten als Rückgabematrix an, füllt Excel alle drei Zielzellen automatisch per Überlauf (Spill).',
                answer: true,
                why: 'Genau! Eine einzige Formel in der linken Zielzelle reicht — die beiden Nachbarzellen rechts müssen dafür leer bleiben.',
              },
            },
            {
              title: 'Superkraft Vergleichsmodus (-1 / 1) & Suchmodus (-1: Letzter Treffer)',
              text: 'Richtig genial wird `XVERWEIS` ab Argument 5 und 6: Im **Vergleichsmodus (Arg. 5)** liefert **`-1`** den exakten oder **nächstkleineren** Wert (perfekt für Rabatt- oder Einkommensstaffeln — und anders als bei `SVERWEIS(..., WAHR)` muss die Staffel nicht einmal sortiert sein!), **`1`** den nächstgrößeren Wert (z. B. nächste verfügbare Verpackungsgröße) und **`2`** eine Platzhaltersuche (`"*Pro*"`). Im **Suchmodus (Arg. 6)** dreht **`-1`** die Suchrichtung um: Excel sucht **von unten nach oben** und findet den **letzten / aktuellsten Eintrag** einer Historientabelle!',
              analogy: 'Vergleichsmodus `1` ist wie der Schuhkauf: Wenn es Größe `42,5` nicht gibt, greifst du zur nächstgrößeren (`43`), nicht zur kleineren!',
              takeaway: 'Argument 5 (`-1`/`1`) löst unsortierte Staffeln & Schwellen; Argument 6 (`-1`) holt den neuesten Eintrag aus einer Historie.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Du hast eine Karton-Liste (`20 cm`, `35 cm`, `50 cm`) und willst für ein `28 cm` langes Produkt automatisch den **nächstgrößeren** passenden Karton (`35 cm`) finden. Welchen Vergleichsmodus (Arg. 5) nutzt du?',
                options: ['`1` (exakt oder nächstgrößerer Eintrag)', '`-1` (exakt oder nächstkleinerer Eintrag)', '`0` (nur exakter Treffer)'],
                correct: 0,
                why: 'Vergleichsmodus `1` rundet auf die nächste verfügbare Größe (`35 cm`) auf — `-1` würde einen zu kleinen Karton (`20 cm`) wählen!',
              },
            },
            {
              title: '2D-XVERWEIS, Kompatibilität & die Längen-Falle (#WERT!)',
              text: 'Auch 2D-Lookups gelingen durch verschachtelten `XVERWEIS`: Der innere `XVERWEIS` liefert eine ganze Spalte (oder Zeile) als Rückgabematrix für den äußeren `XVERWEIS`. Zwei Praxis-Regeln schützen vor bösen Überraschungen: (1) **Suchmatrix und Rückgabematrix müssen exakt gleich viele Zeilen (bzw. Spalten) haben** — `$B$2:$B$50` kombiniert mit `$C$2:$C$49` meldet sofort **`#WERT!`**! (2) Öffnet ein Kunde deine Datei in Excel 2016/2019, kennt diese Version `XVERWEIS` nicht (`_xlfn.XLOOKUP` → `#NAME?`). Für ältere Firmenumgebungen bleibt dann `INDEX/VERGLEICH` Pflicht.',
              analogy: 'Such- und Rückgabespaltensind wie die beiden Seiten eines Reißverschlusses — fehlt auf einer Seite ein Zahn, klemmt die gesamte Formel (`#WERT!`).',
              takeaway: 'Bei `XVERWEIS` auf exakt gleiche Matrix-Längen achten (`#WERT!` vermeiden) und vor dem Versand prüfen, ob Empfänger Excel 2021 / 365 nutzen.',
              contrast: {
                myth: '`XVERWEIS` funktioniert automatisch in jeder Excel-Version seit Excel 2010.',
                reality: '`XVERWEIS` gibt es erst ab Excel 2021, Excel 365 und Excel im Web — ältere Versionen zeigen `#NAME?`.',
                why: 'Prüfe bei externen Dateien immer die Ziel-Excel-Version; für 100 % Abwärtskompatibilität ist `INDEX/VERGLEICH` die sichere Alternative.',
              },
              check: {
                type: 'gap',
                prompt: 'Welchen Fehler gibt `=XVERWEIS(A2; $B$2:$B$20; $C$2:$C$19)` aus, weil die Rückgabematrix eine Zeile kürzer ist als die Suchmatrix?',
                answer: ['#WERT!', '#VALUE!'],
                options: ['#WERT!', '#NV', '#DIV/0!', '#ÜBERLAUF!'],
                why: 'Unterschiedlich große Such- und Rückgabematrizen führen bei `XVERWEIS` sofort zu `#WERT!`.',
              },
            },
          ],
          example: {
            problem: 'In `B2:D30` steht eine wachsende Preis-Historie (`B` = Produktname, `C` = Gültig ab, `D` = Aktueller Preis). Hole für das Produkt in `G2` den **zuletzt eingetragenen Preis** — und gib `"Nicht aktiv"` zurück, falls es gar nicht existiert.',
            steps: [
              'Argument 1–3: `G2` (Suchkriterium), `$B$2:$B$30` (Suchmatrix), `$D$2:$D$30` (Rückgabematrix — exakt gleiche Zeilen `2:30`!).',
              'Argument 4 (`wenn_nicht_gefunden`): `"Nicht aktiv"` — spart eine komplette `WENNFEHLER`-Klammer.',
              'Argument 5 (`Vergleichsmodus`): `0` (exakte Übereinstimmung).',
              'Argument 6 (`Suchmodus`): `-1` (von Zeile 30 rückwärts bis Zeile 2 suchen → findet sofort den jüngsten Preis!).',
            ],
            code: '=XVERWEIS(G2; $B$2:$B$30; $D$2:$D$30; "Nicht aktiv"; 0; -1)',
            answer: 'Liefert immer den untersten (neuesten) Preis des Produkts oder `"Nicht aktiv"` — ganz ohne Sortieren oder Hilfsspalten.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum müssen wir Argument 5 (`0`) explizit hinschreiben (oder leer lassen `;;`), bevor wir `-1` als Argument 6 setzen?',
              options: [
                'Weil `-1` an 5. Stelle sonst als **Vergleichsmodus** (nächstkleinerer Treffer) statt als **Suchmodus** (Rückwärtssuche) interpretiert würde!',
                'Weil `XVERWEIS` niemals leere Argumente erlaubt',
                'Weil `0` sonst als Text gilt',
              ],
              correct: 0,
              explain: 'Klassische Verwechslungsgefahr: Arg. 5 = Vergleichsmodus, Arg. 6 = Suchmodus! Mit `; 0; -1` (oder `;; -1`) landet `-1` sicher im 6. Argument.',
            },
            whatIf: {
              question: 'Wie würdest du zusätzlich das Gültigkeitsdatum aus Spalte `C` UND den Preis aus Spalte `D` mit nur einer Formel holen?',
              answer: 'Erweitere einfach die Rückgabematrix auf `$C$2:$D$30`: `=XVERWEIS(G2; $B$2:$B$30; $C$2:$D$30; "Nicht aktiv"; 0; -1)` — Excel gibt beide Spalten direkt nebeneinander per Spill aus!',
            },
          },
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Eigenschaft der passenden Lookup-Methode zu.',
              groups: ['Typisch für SVERWEIS', 'Typisch für INDEX/VERGLEICH', 'Exklusive Stärke von XVERWEIS'],
              items: [
                { text: 'Suchmodus `-1` findet den letzten Eintrag von unten nach oben', group: 2 },
                { text: 'Standard-Modus ist `WAHR` (ungefähr) — vergessenes `FALSCH` erzeugt falsche Treffer', group: 0 },
                { text: 'Funktioniert auch nach links UND bleibt bis Excel 2007 abwärtskompatibel', group: 1 },
                { text: 'Eingebautes 4. Argument `wenn_nicht_gefunden` ersetzt `WENNFEHLER`', group: 2 },
                { text: 'Bricht stillschweigend, wenn eine Spalte vor dem Spaltenindex eingefügt wird', group: 0 },
                { text: 'Gibt mehrere Spalten auf einmal als Spill zurück', group: 2 },
              ],
              hints: ['Denke an Kompatibilität (INDEX/VERGLEICH), historische Grenzen (SVERWEIS) und neue Argumente (XVERWEIS).'],
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 2,
              prompt: 'Vervollständige den `XVERWEIS`, der den **neuesten (letzten)** Preis für `A2` aus `$B$2:$B$50` → `$D$2:$D$50` holt und bei fehlendem Produkt `0` zurückgibt.',
              text: '=XVERWEIS(A2; $B$2:$B$50; $D$2:$D$50; {{1}}; {{2}}; {{3}})',
              gaps: [['0'], ['0'], ['-1']],
              distractors: ['1', 'FALSCH', '2'],
              hints: ['Arg. 4 = Fallback `0`, Arg. 5 = exakte Suche `0`, Arg. 6 = Suche von unten nach oben `-1`.'],
              explain: 'Arg. 4 (`0`) fängt fehlende Produkte ab, Arg. 5 (`0`) sucht exakt, Arg. 6 (`-1`) startet am Tabellenende.',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Die aktuellsten Stückpreise (`C2:C4`) und variablen Stückkosten (`D2:D4`) wurden per `XVERWEIS(...; -1)` aus der Preishistorie geladen. Berechne den **Deckungsbeitrag (DB)** pro Produkt (`E2:E4`), den **Gesamt-DB** (`E5`) und das **Betriebsergebnis** nach Abzug der Fixkosten (`E7`).',
              rows: [
                ['Produkt', 'Menge', 'Preis', 'VarKosten', 'DB'],
                ['Starter', '120', '40', '15', ''],
                ['Pro', '80', '90', '30', ''],
                ['Team', '30', '200', '70', ''],
                ['Gesamt-DB', '', '', '', ''],
                ['Fixkosten', '', '', '', '8500'],
                ['Ergebnis', '', '', '', ''],
              ],
              expect: {
                E2: '=(C2-D2)*B2',
                E3: '=(C3-D3)*B3',
                E4: '=(C4-D4)*B4',
                E5: '=SUMME(E2:E4)',
                E7: '=E5-E6',
              },
              hints: [
                'Deckungsbeitrag pro Produkt: `=(Preis - VarKosten) * Menge`, also in `E2`: `=(C2-D2)*B2`.',
                'Gesamt-DB in `E5`: `=SUMME(E2:E4)`.',
                'Betriebsergebnis in `E7`: `=E5-E6` (Gesamt-DB minus Fixkosten).',
              ],
              explain: 'Starter `3.000` + Pro `4.800` + Team `3.900` = `11.700` Gesamt-DB; minus `8.500` Fixkosten = `3.200` Betriebsergebnis.',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Welche Aussagen zu `XVERWEIS` sind fachlich korrekt? (Wähle alle richtigen)',
              options: [
                'Im Vergleichsmodus `-1` findet `XVERWEIS` den nächstkleineren Schwellenwert, selbst wenn die Suchspalte nicht sortiert ist.',
                'Unterschiedliche Zeilenzahlen zwischen Suchmatrix und Rückgabematrix erzeugen den Fehler `#WERT!`.',
                'Standardmäßig sucht `XVERWEIS` exakt (`0`), sodass vergessene Parameter keine ungefähren Zufallstreffer erzeugen.',
                '`XVERWEIS` funktioniert ohne Einschränkung in Excel 2013 und Excel 2016.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Seit welcher Excel-Version existiert `XVERWEIS`?'],
              explain: 'Aussage 4 ist falsch — `XVERWEIS` erfordert Excel 2021, Excel 365 oder Excel für das Web.',
            },
            {
              type: 'spotError',
              level: 3,
              prompt: 'Diese `XVERWEIS`-Formel sollte den **letzten** Preis für `"Pro"` aus `B2:B30` / `D2:D30` holen, wirft aber `#WERT!` und nutzt obendrein das falsche Argument für den Suchmodus. Finde die fehlerhafte Zeile!',
              steps: [
                'Suchkriterium `"Pro"` steht in Zelle `G2`.',
                'Preishistorie liegt in `B2:B30` (Produkt) und `D2:D30` (Preis).',
                'Eingetragene Formel: `=XVERWEIS(G2; $B$2:$B$30; $D$2:$D$29; "Fehlt"; -1)`',
                'Excel meldet `#WERT!`, und selbst nach Längenkorrektur würde `-1` an Stelle 5 als Vergleichsmodus statt Suchmodus wirken.',
              ],
              errorIndex: 2,
              fixes: [
                'Rückgabematrix auf `$D$2:$D$30` angleichen UND Suchmodus `-1` an Position 6 setzen: `=XVERWEIS(G2; $B$2:$B$30; $D$2:$D$30; "Fehlt"; 0; -1)`',
                'Suchmatrix auf `$B$2:$B$29` kürzen und `-1` an Stelle 5 belassen',
                '`"Fehlt"` entfernen, weil `XVERWEIS` keinen Text als Fallback erlaubt',
              ],
              correctFix: 0,
              hints: ['Zwei Bugs in einer Formel: Matrixlänge (`30` vs. `29`) UND Position 5 vs. Position 6!'],
              explain: 'Beide Matrizen müssen `2:30` umfassen, und die Rückwärtssuche `-1` gehört zwingend ins 6. Argument (`; 0; -1`).',
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 16 ---------- */
      {
        id: 'sexc-l16',
        title: 'Dynamische Arrays (FILTER, SORTIEREN, EINDEUTIG, #-Überlauf)',
        goal: 'Mit FILTER, SORTIEREN und EINDEUTIG vollautomatische Live-Auswertungen ohne Hilfsspalten bauen, boolesche UND/ODER-Logik (* und +) sicher anwenden und den #-Überlaufbereich fehlerfrei referenzieren.',
        set: makeSet('sexc-l16-set', now, {
          kind: 'software',
          topic: 'Dynamische Arrays: FILTER, SORTIEREN, EINDEUTIG & #',
          intro: 'Früher brauchte man für dynamische Top-Kunden-Listen Hilfsspalten, Spezialfilter oder Makros. Mit Dynamischen Arrays schreibt man EINE Formel in EINE Zelle — und die gesamte Auswertung wächst und schrumpft automatisch mit.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Das selbst-aktualisierende DACH-Vertriebsboard',
            role: 'BI-Analyst im Sales-Controlling',
            setting: 'Jeden Montag kommen neue Aufträge in die Rohdatentabelle. Das Management will eine live sortierte Liste aller DACH-Kunden über 500 € Umsatz — ohne manuelles Filtern oder Kopieren von Formeln.',
            goal: 'FILTER (mit * und +), EINDEUTIG und SORTIEREN kombinieren, #ÜBERLAUF!-Fehler lösen und den dynamischen Auszug über E2# sowie KPI-Formeln auswerten.',
          },
          glossary: [
            { term: 'Überlauf (Spill)', def: 'Verhalten dynamischer Array-Formeln, mehrere Ergebnisse aus einer einzigen Quellzelle automatisch in angrenzende leere Zellen auszugeben (erkennbar am blauen Rahmen).' },
            { term: '#ÜBERLAUF! (#SPILL!)', def: 'Fehler, wenn mindestens eine Zelle im benötigten Ausgabebereich bereits Text, Zahlen oder eine alte Formel enthält und den Überlauf blockiert.' },
            { term: '#-Operator (Spill-Referenz)', def: 'Hängt man `#` an die Startzelle einer Array-Formel (`=SUMME(F2#)`), passt sich der Bereich automatisch an jede neue Zeilenanzahl an.' },
            { term: 'Boolesche Array-Logik (* und +)', def: 'In `FILTER` verknüpft `*` zwei Bedingungen mit UND (1×1=1), während `+` sie mit ODER verknüpft (1+0>=1).' },
          ],
          commands: [
            { cmd: '=EINDEUTIG(A2:A100)', where: 'Duplikate entfernen', desc: 'Listet jeden vorkommenden Wert genau einmal dynamisch auf' },
            { cmd: '=FILTER(A2:D100; (B2:B100="DACH")*(D2:D100>500); "Leer")', where: 'Mehrfach-Filter (UND)', desc: 'Filtert Zeilen, die BEIDE Bedingungen erfüllen; `*` = UND, `+` = ODER' },
            { cmd: '=SORTIEREN(FILTER(...); 4; -1)', where: 'Absteigend sortieren', desc: 'Sortiert den gefilterten Block nach Spalte 4 absteigend (`-1`)' },
            { cmd: '=SUMME(F2#)', where: 'Dynamischer Bezug', desc: 'Summiert exakt den aktuellen Spill-Bereich ab `F2`' },
          ],
          hook: {
            title: 'Erst tippen: Warum funktioniert UND() in FILTER() NICHT?',
            text: 'Du möchtest alle Aufträge aus Region `"DACH"` **UND** mit Betrag `> 500` filtern und schreibst `=FILTER(A2:D50; UND(B2:B50="DACH"; D2:D50>500))`. Warum liefert Excel `#KALK!` statt der passenden Zeilen?',
            analogy: '`UND()` fragt wie ein strenger Türsteher für die *gesamte* Gruppe auf einmal: „Erfüllen wirklich alle 50 Personen gleichzeitig die Regel?“ — statt jede Person einzeln zu prüfen!',
            check: {
              type: 'choice',
              q: 'Wie verknüpfst du zwei Bedingungen zeilenweise mit **UND** in `FILTER()`?',
              options: [
                'Per Multiplikation der eingeklammerten Vergleiche: `(B2:B50="DACH")*(D2:D50>500)`',
                'Mit `UND(B2:B50="DACH"; D2:D50>500)`',
                'Mit dem Ampersand `&` zwischen beiden Bedingungen',
              ],
              correct: 0,
              why: 'Excel wandelt `WAHR` in `1` und `FALSCH` in `0` um: Nur `1 * 1 = 1` (beide wahr) lässt eine Zeile durch! `UND()` dagegen fasst das ganze Array zu einem einzigen `FALSCH` zusammen.',
            },
          },
          figures: [
            {
              caption: 'Eine einzige Formel verschachtelt FILTER, EINDEUTIG und SORTIEREN zur vollautomatischen Auswertung.',
              diagram: dynamicArrayFlowDiagram,
            },
            {
              caption: 'Wahrheitstabelle für boolesche Array-Logik in FILTER(): * steht für UND, + für ODER.',
              diagram: {
                type: 'table',
                title: 'Boolesche Filter-Logik: WAHR = 1, FALSCH = 0',
                headers: ['Bed. 1', 'Bed. 2', 'UND: (B1)*(B2)', 'ODER: (B1)+(B2)', 'Zeile im FILTER?'],
                rows: [
                  ['WAHR (1)', 'WAHR (1)', '1 × 1 = 1', '1 + 1 = 2 (>0)', 'UND: Ja | ODER: Ja'],
                  ['WAHR (1)', 'FALSCH (0)', '1 × 0 = 0', '1 + 0 = 1 (>0)', 'UND: Nein | ODER: Ja'],
                  ['FALSCH (0)', 'WAHR (1)', '0 × 1 = 0', '0 + 1 = 1 (>0)', 'UND: Nein | ODER: Ja'],
                  ['FALSCH (0)', 'FALSCH (0)', '0 × 0 = 0', '0 + 0 = 0', 'UND: Nein | ODER: Nein'],
                ],
              },
            },
          ],
          bites: [
            {
              title: 'FILTER, EINDEUTIG & SORTIEREN — die drei Bausteine moderner Reports',
              text: 'Mit drei Funktionen baust du dynamische Auswertungen ganz ohne Pivot-Refresh oder Hilfsspalten: (1) **`EINDEUTIG(Bereich)`** zieht eine saubere Liste ohne Duplikate (z. B. alle aktiven Kunden oder Regionen). (2) **`FILTER(Matrix; Bedingung; [wenn_leer])`** gibt alle Zeilen zurück, bei denen die Bedingung wahr (`!= 0`) ist — das 3. Argument `"Keine Treffer"` verhindert `#KALK!` bei leerem Ergebnis. (3) **`SORTIEREN(Matrix; [Sortierindex]; [Sortierreihenfolge])`** ordnet das Ergebnis live (`1` = aufsteigend, **`-1` = absteigend**). Alle drei lassen sich nahtlos ineinander schachteln: `=SORTIEREN(EINDEUTIG(A2:A100))`!',
              analogy: 'Wie eine kleine Fabrikstraße: `FILTER` sortiert Ausschuss aus, `EINDEUTIG` entfernt Doppelstücke und `SORTIEREN` stellt das Ergebnis nach Größe ins Regal.',
              takeaway: '`FILTER` + `EINDEUTIG` + `SORTIEREN` ersetzen fehleranfällige Hilfsspalten durch eine einzige, sich selbst aktualisierende Formel.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was bewirkt das dritte Argument `-1` in `=SORTIEREN(FILTER(A2:D50; B2:B50="DACH"); 4; -1)`?',
                options: [
                  'Es sortiert nach der 4. Spalte **absteigend** (größter Umsatz ganz oben)',
                  'Es löscht die letzte Zeile des Ergebnisses',
                  'Es sortiert die Spalten von rechts nach links',
                ],
                correct: 0,
                why: 'Argument 2 (`4`) wählt die Spalte, Argument 3 (`-1`) wählt absteigende Reihenfolge (`1` wäre aufsteigend).',
              },
            },
            {
              title: 'UND (*) und ODER (+) in FILTER() richtig klammern',
              text: 'Da `UND()` und `ODER()` ein gesamtes Array zu einem einzigen Wahrheitswert verdichten, funktionieren sie innerhalb von `FILTER()` **nicht**. Stattdessen rechnet Excel elementweise mit **`1` (`WAHR`)** und **`0` (`FALSCH`)**: Für **UND** multiplizierst du eingeklammerte Bedingungen `(B2:B50="DACH")*(D2:D50>500)` — nur `1 * 1 = 1` bleibt übrig. Für **ODER** addierst du sie `(B2:B50="CH")+(B2:B50="AT")` — jede Zeile mit Summe `>= 1` (`1` oder `2`) wird übernommen! Wichtig: **Jede Einzelbedingung muss in runden Klammern stehen**, weil `*` und `+` sonst stärker binden als `=` oder `>`!',
              analogy: 'Ohne Klammern liest Excel `"DACH"*D2:D50` zuerst und verzweifelt daran, Text mit einer Zahl zu multiplizieren (`#WERT!`).',
              takeaway: 'In `FILTER()` gilt: `*` = UND, `+` = ODER, und **jede** Vergleichsbedingung gehört zwingend in eigene runde Klammern `(...)`!',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Welche Bedingung filtert alle Zeilen aus der Schweiz **ODER** Österreich: `(B2:B50="CH") ___ (B2:B50="AT")`?',
                answer: ['+'],
                options: ['+', '*', 'ODER', '&'],
                why: '`+` implementiert die zeilenweise ODER-Logik: `1+0=1` (CH), `0+1=1` (AT), `0+0=0` (sonstige).',
              },
            },
            {
              title: '#ÜBERLAUF! beheben & mit dem #-Operator dynamisch weiterrechnen',
              text: 'Läuft eine Array-Formel in `F2` nach unten über und stößt in `F6` auf eine bereits belegte Zelle (z. B. eine manuelle Summenzeile oder ein vergessenes Leerzeichen), stoppt Excel mit **`#ÜBERLAUF!`** (`#SPILL!`) und zeichnet einen gestrichelten Rahmen um den blockierten Bereich — sobald du die störende Zelle leerst, klappt das Ergebnis sofort auf! Ein weiteres Praxis-Goldstück ist der **`#`-Operator**: Schreibst du in einer KPI-Box `=SUMME(F2#)` oder `=ANZAHL(F2#)`, referenziert `F2#` immer **genau** den gesamten aktuellen Überlaufbereich — egal ob nächste Woche 3 oder 300 Zeilen herauskommen! (Achtung: Dynamische Array-Formeln funktionieren **nicht** innerhalb einer formatierten `Strg+T`-Tabelle — Quelle ja, Ausgabebereich außerhalb!)',
              analogy: '`F2#` ist wie ein elastisches Gummiband um deinen Datenstapel: Kommen neue Zeilen hinzu, dehnt sich die Summe automatisch mit.',
              takeaway: 'Bei `#ÜBERLAUF!` blockierende Zellen räumen; mit `F2#` wachsen Folgeformeln dynamisch mit — und Array-Ausgaben immer außerhalb von `Strg+T`-Tabellen platzieren.',
              pitfall: 'Setze Summenzeilen bei dynamischen Arrays **über** den Ausgabebereich (z. B. in Zeile 1/2) oder daneben in eine KPI-Spalte — niemals direkt darunter, sonst blockierst du selbst den Überlauf!',
              check: {
                type: 'tf',
                statement: 'Eine dynamische Array-Formel wie `=FILTER(...)` kann direkt in eine Spalte innerhalb einer als Tabelle (`Strg+T`) formatierten Liste geschrieben werden.',
                answer: false,
                why: 'Falsch! Excel-Tabellen (`Strg+T`) sind ideal als **Datenquelle** für `FILTER`, erlauben aber selbst keine überlaufenden Spill-Formeln in ihren Zellen (`#ÜBERLAUF!`).',
              },
            },
          ],
          example: {
            problem: 'Aus einer Excel-Tabelle `tblAuftraege` (`Kunde`, `Region`, `Status`, `Umsatz`) sollen in `F2` alle bezahlten DACH-Aufträge über `1.000 €` absteigend nach Umsatz aufgelistet und in `K2` dynamisch summiert werden.',
            steps: [
              'Filter-Bedingung für UND mit geklammerten Vergleichen bauen: `(tblAuftraege[Region]="DACH")*(tblAuftraege[Status]="Bezahlt")*(tblAuftraege[Umsatz]>1000)`.',
              'Fallback `"Keine Treffer"` als 3. Argument von `FILTER` angeben, damit ein leerer Filter kein `#KALK!` erzeugt.',
              'Das gesamte `FILTER(...)` in `SORTIEREN(...; 4; -1)` einbetten, um nach Spalte 4 (`Umsatz`) absteigend zu sortieren.',
              'Für die dynamische Gesamtsumme in einer KPI-Zelle nebenan (nicht unterhalb!) auf den Spill-Bereich zugreifen (bzw. `=SUMME(INDEX(F2#;;4))`).',
            ],
            code: '=SORTIEREN(FILTER(tblAuftraege; (tblAuftraege[Region]="DACH")*(tblAuftraege[Status]="Bezahlt")*(tblAuftraege[Umsatz]>1000); "Keine Treffer"); 4; -1)',
            answer: 'Spillt eine stets aktuelle, absteigend sortierte Top-Auftragsliste ab `F2` — bei jedem neuen Auftrag in `tblAuftraege` sofort ohne Refresh aktualisiert.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum platzieren wir die Gesamtsumme `=SUMME(...)` in einer KPI-Box **neben** oder **über** dem Spill-Bereich statt direkt unter der letzten Zeile?',
              options: [
                'Weil eine wachsende Liste sonst auf die Summenzeile stößt und `#ÜBERLAUF!` auslöst',
                'Weil `SUMME` nicht unterhalb von Tabellen funktioniert',
                'Weil `SORTIEREN` sonst aufsteigend sortiert',
              ],
              correct: 0,
              explain: 'Dynamische Arrays brauchen nach unten freien Raum — KPI-Summen gehören in eine Kopfzeile darüber oder ein eigenes KPI-Panel daneben!',
            },
            whatIf: {
              question: 'Wie bekämst du zusätzlich alle Aufträge aus `"CH"` ODER `"AT"` (statt nur `"DACH"`) mit Umsatz `> 1000`?',
              answer: 'Kombiniere `+` (ODER) innen und `*` (UND) außen mit doppelten Klammern: `((tblAuftraege[Region]="CH")+(tblAuftraege[Region]="AT"))*(tblAuftraege[Umsatz]>1000)`.',
            },
          },
          tasks: [
            {
              type: 'cloze',
              afterBite: 0,
              level: 1,
              prompt: 'Vervollständige die dynamische Formel, die alle DACH-Zeilen mit Umsatz `> 500` filtert, bei leerem Ergebnis `"Leer"` ausgibt und nach Spalte `4` absteigend sortiert.',
              text: '=SORTIEREN(FILTER(A2:D50; (B2:B50="DACH"){{1}}(D2:D50>500); {{2}}); 4; {{3}})',
              gaps: [['*'], ['"Leer"'], ['-1']],
              distractors: ['+', 'UND', '1'],
              hints: ['UND-Verknüpfung = `*`, Leer-Fallback als Text, absteigende Sortierung = `-1`.'],
              explain: '`*` verknüpft beide Bedingungen per UND, `"Leer"` fängt leere Treffer ab, `-1` sortiert absteigend.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Ein Kollege will alle bezahlten Bestellungen über `500 €` dynamisch filtern, bekommt aber `#KALK!` statt der passenden Zeilen. Finde den Fehler!',
              steps: [
                'Daten liegen in `A2:D40` (`C` = Status, `D` = Betrag).',
                'Er schreibt in `F2`: `=FILTER(A2:D40; UND(C2:C40="Bezahlt"; D2:D40>500))`',
                'Die Zielzellen `F2:I40` sind komplett leer.',
                'Trotz passender Datensätze gibt Excel `#KALK!` zurück.',
              ],
              errorIndex: 1,
              fixes: [
                '`UND(...)` durch zeilenweise Multiplikation ersetzen: `(C2:C40="Bezahlt")*(D2:D40>500)` und Fallback ergänzen',
                '`F2:I40` vorher als Tabelle (`Strg+T`) formatieren',
                '`FILTER` durch `EINDEUTIG` ersetzen',
              ],
              correctFix: 0,
              hints: ['Wie wertet `UND()` einen ganzen Zellbereich im Vergleich zu `*` aus?'],
              explain: '`UND()` kollabiert das gesamte Array zu einem einzigen `FALSCH` — deshalb findet `FILTER` null Zeilen (`#KALK!`). Korrekt ist `(C2:C40="Bezahlt")*(D2:D40>500)`.',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Der folgende Top-Kunden-Auszug (`A2:E4`) wurde per `FILTER` + `SORTIEREN` erzeugt. Berechne pro Kunde den **Jahresumsatz** (`F2:F4`) sowie den KPI-Block darunter: **Gesamtumsatz** (`F5`), **Maximum** (`F6`) und **Anzahl** der gelisteten Kunden (`F7`).',
              rows: [
                ['Kunde', 'Q1', 'Q2', 'Q3', 'Q4', 'Jahr'],
                ['AlpenAG', '1200', '1500', '1400', '1900', ''],
                ['RheinGmbH', '900', '1100', '1300', '1700', ''],
                ['DonauKG', '1600', '1800', '1700', '2100', ''],
                ['Gesamt', '', '', '', '', ''],
                ['Maximum', '', '', '', '', ''],
                ['Anzahl', '', '', '', '', ''],
              ],
              expect: {
                F2: '=SUMME(B2:E2)',
                F3: '=SUMME(B3:E3)',
                F4: '=SUMME(B4:E4)',
                F5: '=SUMME(F2:F4)',
                F6: '=MAX(F2:F4)',
                F7: '=ANZAHL(F2:F4)',
              },
              hints: [
                'Jahresumsatz in `F2`: `=SUMME(B2:E2)` (und analog für `F3`, `F4`).',
                'Gesamt in `F5`: `=SUMME(F2:F4)`, Maximum in `F6`: `=MAX(F2:F4)`, Anzahl in `F7`: `=ANZAHL(F2:F4)`.',
              ],
              explain: 'Jahresumsätze: AlpenAG `6.000`, RheinGmbH `5.000`, DonauKG `7.200` → Gesamt `18.200`, Maximum `7.200`, Anzahl `3`.',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Welche Aussagen zu Dynamischen Arrays, `#ÜBERLAUF!` und dem `#`-Operator stimmen? (Wähle alle richtigen)',
              options: [
                '`#ÜBERLAUF!` entsteht, wenn mindestens eine Zelle im benötigten Ausgabebereich bereits belegt ist.',
                'Mit `=SUMME(E2#)` passt sich die Summe automatisch an, wenn der Spill-Bereich in `E2` wächst oder schrumpft.',
                'Als **Datenquelle** für `FILTER()` ist eine formatierte Excel-Tabelle (`Strg+T`) hervorragend geeignet.',
                'Dynamische Array-Formeln sollten direkt innerhalb einer `Strg+T`-Tabelle platziert werden, damit sie überlaufen.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Erlauben `Strg+T`-Tabellen überlaufende Spill-Formeln in ihren eigenen Spalten?'],
              explain: 'Aussage 4 ist falsch — `Strg+T`-Tabellen dienen als **Quelle**, nicht als Ziel für Spill-Formeln.',
            },
            {
              type: 'case',
              level: 3,
              facts: 'Ein Vertriebsteam pflegt eine wachsende Auftragstabelle `tblSales` (`AuftragID`, `Kunde`, `Land`, `Status`, `Umsatz`). Bisher kopiert eine Mitarbeiterin jeden Freitag alle bezahlten Aufträge aus Deutschland oder der Schweiz manuell auf ein zweites Blatt, entfernt doppelte Kundennamen per Hand und sortiert alphabetisch — ein Fehler dauert 45 Minuten Nacharbeit.',
              question: 'Entwirf eine vollautomatische Dynamic-Array-Lösung (inkl. konkreter Excel-Formel und Layout-Empfehlung für die KPI-Summen), die den manuellen Freitags-Prozess komplett ersetzt.',
              rubric: [
                { criterion: 'Korrekte Kombination aus SORTIEREN, EINDEUTIG und FILTER auf Basis der strukturierten Tabelle `tblSales`', points: 3 },
                { criterion: 'Korrekte boolesche ODER-und-UND-Verknüpfung mit `+`, `*` und sauberen Klammern (DE/CH UND Bezahlt) inkl. Leer-Fallback', points: 3 },
                { criterion: 'Nutzung der Spill-Referenz (`#`) für dynamische Zählung/KPIs', points: 2 },
                { criterion: 'Saubere Layout-Regel zur Vermeidung von `#ÜBERLAUF!` (Ausgabe außerhalb von `Strg+T`, KPIs über/neben dem Spill)', points: 2 },
              ],
              solution: '1. Ausgabe in `B4` auf einem separaten Analyseblatt (nicht innerhalb einer `Strg+T`-Tabelle): `=SORTIEREN(EINDEUTIG(FILTER(tblSales[Kunde]; ((tblSales[Land]="DE")+(tblSales[Land]="CH"))*(tblSales[Status]="Bezahlt"); "Keine Treffer")))`.\n2. Dynamische Kundenanzahl in einer KPI-Zelle **oberhalb** (`B2`), damit kein `#ÜBERLAUF!` entsteht: `=ANZAHL2(B4#)` (bzw. bei leerem Ergebnis abgefangen).\n3. Sobald neue Zeilen in `tblSales` eingetragen werden, aktualisieren sich Liste und KPI-Zahl sofort und ohne manuellen Eingriff.',
              hints: [
                'Denke an `SORTIEREN(EINDEUTIG(FILTER(...)))` und doppelte Klammern für `(DE + CH) * Bezahlt`.',
                'Wo sollten KPI-Zellen stehen, damit die wachsende Liste niemals `#ÜBERLAUF!` wirft?',
              ],
            },
          ],
          bossIndex: 4,
        }),
      },
    ],
    test: makeSet('sexc-st4-test', now, {
      kind: 'software',
      topic: 'Stufentest Stufe 4: Lookups, Verweise & Dynamische Arrays',
      intro: 'Beweise in 5 gemischten Praxisaufgaben, dass du SVERWEIS, INDEX/VERGLEICH, XVERWEIS, Dynamische Arrays und Live-Kalkulationen sicher im Griff hast!',
      tasks: [
        {
          type: 'spotError',
          prompt: 'In einer unsortierten Kundenliste liefert diese `SVERWEIS`-Formel falsche Rabattklassen statt exakter Treffer. Finde den Fehler!',
          steps: [
            'Kunden-ID steht in `A2`.',
            'Stammdaten liegen unsortiert in `$E$2:$G$200`.',
            'Formel: `=SVERWEIS(A2; $E$2:$G$200; 3)`',
            'Excel liefert für mehrere Kunden falsche Werte aus völlig anderen Zeilen.',
          ],
          errorIndex: 2,
          fixes: [
            'Das 4. Argument `; FALSCH` (oder `; 0`) ergänzen, damit Excel exakt sucht statt ungefähr (`WAHR`)',
            'Den Spaltenindex von `3` auf `0` ändern',
            'Die `$`-Zeichen aus `$E$2:$G$200` entfernen',
          ],
          correctFix: 0,
          hints: ['Welchen Suchmodus nutzt `SVERWEIS`, wenn das 4. Argument fehlt?'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die `XVERWEIS`-Formel, die den **letzten (neuesten)** Preis für `A2` aus `$B$2:$B$80` → `$E$2:$E$80` holt und bei fehlendem Treffer `"Fehlt"` meldet.',
          text: '=XVERWEIS(A2; $B$2:$B$80; $E$2:$E$80; {{1}}; 0; {{2}})',
          gaps: [['"Fehlt"'], ['-1']],
          distractors: ['1', 'FALSCH', '#NV'],
          hints: ['Arg. 4 = Fallback-Text, Arg. 6 = Rückwärtssuche (`-1`).'],
        },
        {
          type: 'sheet',
          prompt: 'Stufentest-Kalkulation: Berechne aus den nachgeschlagenen Produktdaten **Umsatz** (`E2:E4`), **Gewinn** (`F2:F4`), die **Summen** (`E5`, `F5`) und die gesamte **Gewinnmarge** (`F6 = Gewinn / Umsatz`).',
          rows: [
            ['Produkt', 'Menge', 'Preis', 'Kosten', 'Umsatz', 'Gewinn'],
            ['A-Lizenz', '50', '60', '20', '', ''],
            ['B-Lizenz', '40', '100', '45', '', ''],
            ['C-Lizenz', '25', '120', '60', '', ''],
            ['Summe', '', '', '', '', ''],
            ['Marge', '', '', '', '', ''],
          ],
          expect: {
            E2: '=B2*C2',
            E3: '=B3*C3',
            E4: '=B4*C4',
            F2: '=B2*(C2-D2)',
            F3: '=B3*(C3-D3)',
            F4: '=B4*(C4-D4)',
            E5: '=SUMME(E2:E4)',
            F5: '=SUMME(F2:F4)',
            F6: '=F5/E5',
          },
          hints: [
            'Umsatz `E2`: `=B2*C2`, Gewinn `F2`: `=B2*(C2-D2)` (oder `=E2-B2*D2`).',
            'Summen in `E5` und `F5` mit `=SUMME(...)`, Marge in `F6`: `=F5/E5`.',
          ],
          explain: 'Gesamtumsatz = `10.000`, Gesamtgewinn = `5.700`, Gewinnmarge = `0,57` (`57 %`).',
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Praxisanforderung dem besten Excel-Werkzeug zu.',
          groups: ['INDEX + VERGLEICH', 'XVERWEIS', 'FILTER + SORTIEREN'],
          items: [
            { text: 'Links-Lookup in einer Datei, die auch in Excel 2016 funktionieren muss', group: 0 },
            { text: 'Neuesten Preis von unten nach oben suchen (Suchmodus `-1`)', group: 1 },
            { text: 'Alle offenen Rechnungen über 1.000 € absteigend als dynamische Liste ausgeben', group: 2 },
            { text: '2D-Kreuzsuche in einer älteren Firmenmappe ohne Excel 365', group: 0 },
            { text: 'Mehrere Spalten auf einmal nachschlagen inkl. eingebautem Fallback', group: 1 },
          ],
          hints: ['Ältere Excel-Versionen → `INDEX/VERGLEICH`; einzelner moderner Lookup → `XVERWEIS`; ganze dynamische Trefferliste → `FILTER`.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Dynamischen Arrays sind richtig? (Wähle alle richtigen)',
          options: [
            'In `FILTER()` verknüpft `*` Bedingungen mit UND und `+` Bedingungen mit ODER.',
            'Steht im Ausgabebereich einer Array-Formel noch ein alter Wert, meldet Excel `#ÜBERLAUF!`.',
            '`=SUMME(D2#)` summiert immer den gesamten aktuellen Spill-Bereich ab `D2`.',
            '`UND()` und `ODER()` sind innerhalb von `FILTER()` die beste Wahl für zeilenweise Mehrfachbedingungen.',
          ],
          correct: [0, 1, 2],
          hints: ['Denke an den Klassiker `UND()` vs. `*` in `FILTER()`!'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 4: Dynamisches Angebots- & Kunden-Lookup-Tool',
      brief: 'Du baust für ein B2B-Handelsunternehmen ein modernes Angebots- und Analyseblatt auf Basis von drei Tabellen: `tblKunden` (ID steht in Spalte `C`, Firmenname links in `A`, Kundengruppe in `B`), `tblPreise` (chronologische Preishistorie mit mehreren Einträgen pro Artikel-ID) und `tblAuftraege` (alle Bestellungen nach Land, Status und Umsatz). Konzipiere alle benötigten Formeln sauber und begründe deine Funktionswahl.',
      steps: [
        'Formuliere den Links-Lookup für den Firmennamen anhand der Kunden-ID — einmal modern mit `XVERWEIS` (inkl. Fallback) und einmal abwärtskompatibel mit `INDEX/VERGLEICH`.',
        'Formuliere den `XVERWEIS` auf `tblPreise`, der zuverlässig immer den **neuesten** (untersten) Stückpreis liefert.',
        'Baue eine kombinierte Dynamic-Array-Formel (`SORTIEREN` + `FILTER`), die alle bezahlten Aufträge aus `"DE"` ODER `"CH"` über `2.000 €` absteigend nach Umsatz ausgibt.',
        'Erkläre kurz, wie du die Gesamtsumme des gefilterten Bereichs per `#`-Operator anbindest und wie du `#ÜBERLAUF!`- und `#NV`-Fehler konsequent vermeidest.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Fehlerfreier Links-Lookup sowohl als `XVERWEIS` als auch als `INDEX/VERGLEICH` mit deckungsgleichen Bereichen', points: 3 },
        { criterion: 'Korrekter `XVERWEIS` mit Suchmodus `-1` (an Position 6!) für den neuesten Preis', points: 2 },
        { criterion: 'Korrekte `SORTIEREN(FILTER(...))`-Formel mit `+`/`*`, Klammerung und Leer-Fallback', points: 3 },
        { criterion: 'Saubere Spill-Referenz (`#`) & praxisnahe Fehlerprävention (`#ÜBERLAUF!`, `#NV`)', points: 2 },
      ],
      starter: `1. Links-Lookup Kundenname:
- XVERWEIS: =...
- INDEX/VERGLEICH: =...

2. Aktuellster Preis aus Historie:
- =...

3. Dynamische Top-Aufträge (DE oder CH, Bezahlt, > 2000 €, absteigend):
- =...

4. Dynamische Summe (#-Operator) & Fehlerprävention:
- ...`,
      solution: `1. Links-Lookup Kundenname (ID in G2):
- XVERWEIS: =XVERWEIS(G2; tblKunden[KundenID]; tblKunden[Firma]; "Kunde unbekannt")
- INDEX/VERGLEICH (abwärtskompatibel): =WENNFEHLER(INDEX(tblKunden[Firma]; VERGLEICH(G2; tblKunden[KundenID]; 0)); "Kunde unbekannt")

2. Aktuellster Preis aus chronologischer Preishistorie (Artikel-ID in G3):
- =XVERWEIS(G3; tblPreise[ArtikelID]; tblPreise[Preis]; 0; 0; -1)
  (Argument 5 = 0 für exakte Suche, Argument 6 = -1 sucht von unten nach oben!)

3. Dynamische Top-Auftragsliste ab Zelle B5 (außerhalb von Strg+T!):
- =SORTIEREN(FILTER(tblAuftraege; ((tblAuftraege[Land]="DE")+(tblAuftraege[Land]="CH"))*(tblAuftraege[Status]="Bezahlt")*(tblAuftraege[Umsatz]>2000); "Keine Treffer"); 4; -1)

4. Dynamische Auswertung & Fehlerprävention:
- KPI-Summe oberhalb der Ausgabeliste (z. B. in E2, niemals darunter, um #ÜBERLAUF! zu vermeiden): =SUMME(INDEX(B5#;;4)) bzw. =ANZAHL2(B5#) bei einspaltigem Spill.
- Keine #NV-Lawinen dank strukturierter Tabellenbezüge (kein Verrutschen), sauberer Datentypen (Text vs. Zahl geprüft) und eingebautem Fallback in XVERWEIS.`,
    },
  };

  /* ============================================================================
     STUFE 5: PIVOTTABLES, POWER QUERY & DATENANALYSE
     ============================================================================ */

  const s5: Stage = {
    id: 'sexc-st5',
    name: 'Stufe 5: PivotTables, Power Query & Datenanalyse',
    goal: 'Große Datensätze per Drag-and-Drop in PivotTables auswerten, mit „Werte anzeigen als“ und berechneten Feldern professionelle Kennzahlen bauen, wiederkehrende Rohdaten-Importe via Power Query (inkl. Unpivot) automatisieren und ehrliche, aussagekräftige Management-Diagramme gestalten.',
    sheet: `# Excel Stufe 5 – Spickzettel: PivotTables, Power Query & Visualisierung

- **PivotTable-Fundament (Rohdaten-Regeln):**
  - Genau **1 Kopfzeile** mit eindeutigen Spaltennamen, **keine** verbundenen Zellen, **keine** leeren Trennzeilen und **keine** manuelle Summenzeile in den Rohdaten!
  - Rohdaten immer vorab mit **\`Strg+T\`** als intelligente Excel-Tabelle formatieren — dann wächst der Datenbereich automatisch mit.
  - **Die 4 Felder:** **Zeilen** (vertikale Kategorien), **Spalten** (horizontale Kreuz-Kategorien), **Werte** (Kennzahlen wie Summe/Mittelwert), **Filter / Datenschnitte (Slicer)** (interaktive Klick-Buttons, verknüpfbar mit mehreren Pivots über *Berichtsverbindungen*).
  - **Wichtig:** PivotTables aktualisieren sich nach Änderungen an den Rohdaten **nicht** automatisch → **\`Alt+F5\`** (alle aktualisieren: \`Strg+Alt+F5\`).
- **Pivot für Profis:**
  - **„Werte anzeigen als“** (Rechtsklick auf Wertfeld): \`% des Gesamtergebnisses\`, \`% der Spaltensumme\`, \`Laufende Summe in\`, \`Differenz von\` (z. B. zum Vormonat/Vorjahr) — ein Feld lässt sich mehrfach hineinziehen (z. B. Umsatz in € UND als % nebeneinander!).
  - **Berechnetes Feld (\`=Gewinn/Umsatz\`):** Excel summiert **zuerst** die Basisfelder und rechnet **danach**! Ideal für **Quoten/Margen** (\`SUM(Gewinn)/SUM(Umsatz)\` = korrekte gewichtete Marge!), aber **FALSCH** für zeilenweise Produkte wie \`=Menge * Einzelpreis\` (das würde \`SUM(Menge) * SUM(Preis)\` berechnen → gehört als Hilfsspalte in die Quelltabelle!).
  - **\`PIVOTDATENZUORDNEN\`:** Liest gezielt einzelne Pivot-Zellen anhand von Feldnamen statt fester Zelladresse.
- **Power Query (ETL ohne VBA — *Daten → Daten abrufen*):**
  - **Extrahieren → Transformieren → Laden:** Jeder Klick wird als wiederholbarer Schritt (M-Code) aufgezeichnet — beim nächsten Monatsabschluss genügt **1 Klick auf „Aktualisieren“**!
  - **Spalten entpivotieren (Unpivot):** Verwandelt breite Berichts-Tabellen (\`Jan | Feb | Mär\`) in sauberes **Langformat** (\`Monat | Umsatz\`), das PivotTables direkt auswerten können.
  - **Ordner laden:** Liest alle Monats-CSVs in einem Ordner automatisch zusammen.
  - **Gebietsschema (Locale):** US-CSV-Zahlen mit Dezimalpunkt (\`12.50\`) per *Datentyp ändern → Mit Gebietsschema → Englisch (USA)* sauber einlesen, sonst macht deutsches Excel \`1250\` oder ein Datum daraus!
  - **Anfügen (Append)** stapelt Tabellen untereinander (wie SQL \`UNION\`); **Zusammenführen (Merge)** verknüpft Spalten über Schlüssel (wie SQL \`JOIN\` / \`XVERWEIS\`).
- **Visualisierung & Diagramm-Design:**
  - **Säule / Balken:** Kategorien vergleichen (Y-Achse **muss bei 0 beginnen!**).
  - **Linie:** Zeitverläufe und Trends.
  - **Wasserfall:** Brücke von Start- zu Endwert (z. B. \`Umsatz − Material − Personal = EBIT\`).
  - **Streudiagramm (XY):** Zusammenhang zweier metrischer Größen (z. B. Werbebudget vs. Umsatz).
  - **Daten-Tinte-Verhältnis (Tufte):** 3D-Effekte, bunte Standard-Rahmen und dichte Gitterlinien entfernen; Fokus-Serie farbig hervorheben, Rest dezent grau; direkte Datenbeschriftungen statt Legenden-Pingpong.`,
    lessons: [
      /* ---------- Lektion 17 ---------- */
      {
        id: 'sexc-l17',
        title: 'PivotTables von Grund auf',
        goal: 'Rohdaten pivot-fähig aufbereiten, die 4 Pivot-Bereiche samt Datumsgruppierung und Datenschnitten (Slicer) souverän einsetzen und typische Fallen wie „Anzahl statt Summe“ sowie fehlenden Refresh vermeiden.',
        set: makeSet('sexc-l17-set', now, {
          kind: 'software',
          topic: 'PivotTables, 4 Bereiche, Datumsgruppierung & Slicer',
          intro: 'Eine PivotTable wertet 50.000 Transaktionszeilen in zehn Sekunden ohne eine einzige Formel aus — vorausgesetzt, deine Rohdaten sind sauber aufgebaut.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Der 10-Sekunden-Quartalsbericht für die Geschäftsführung',
            role: 'Business Analyst im Vertrieb',
            setting: 'Du erhältst 12.000 einzelne Verkaufszeilen nach Datum, Region, Produktgruppe und Umsatz. In 5 Minuten fragt die Geschäftsführung nach Umsatz pro Region und Quartal — interaktiv filterbar nach Produktgruppe.',
            goal: 'Rohdaten sauber per Strg+T vorbereiten, PivotTable mit Datumsgruppierung und Datenschnitt aufbauen und die Kreuztabellen-Summen im Live-Sheet verifizieren.',
          },
          glossary: [
            { term: 'PivotTable', def: 'Interaktive Kreuztabelle in Excel, die Rohdatenlisten per Drag-and-Drop flexibel gruppiert, summiert und filtert — ganz ohne manuelle SUMMEWENNS-Formeln.' },
            { term: 'Datenschnitt (Slicer)', def: 'Visuelle Filter-Schaltflächen neben einer PivotTable, mit denen auch Nicht-Excel-Profis per Klick filtern (über „Berichtsverbindungen“ sogar mehrere Pivots gleichzeitig).' },
            { term: 'Datumsgruppierung', def: 'Automatische Bündelung einzelner Tagesdaten in Jahre, Quartale und Monate innerhalb einer PivotTable.' },
            { term: 'Aktualisieren (Alt+F5)', def: 'Zwingender Schritt nach Änderungen an den Rohdaten, weil PivotTables mit einem internen Pivot-Cache arbeiten und sich nicht live neu berechnen.' },
          ],
          commands: [
            { cmd: 'Strg+T', shortcut: 'Ctrl+T', where: 'Rohdaten-Blatt', desc: 'Wandelt den Rohdatenblock in eine automatisch wachsende Excel-Tabelle um' },
            { cmd: 'Einfügen → PivotTable', where: 'Menüband Einfügen', desc: 'Erstellt eine neue PivotTable auf Basis der strukturierten Tabelle' },
            { cmd: 'Alt+F5 / Strg+Alt+F5', shortcut: 'Alt+F5', where: 'In der PivotTable', desc: 'Aktualisiert die aktive PivotTable (`Strg+Alt+F5` aktualisiert alle im Buch)' },
            { cmd: 'PivotTable-Analyse → Datenschnitt einfügen', where: 'Kontext-Menüband', desc: 'Fügt anklickbare Slicer-Karten (und Zeitachsen für Daten) hinzu' },
          ],
          hook: {
            title: 'Erst tippen: Warum zeigt Excel plötzlich „Anzahl von Umsatz“ statt „Summe“?',
            text: 'Du ziehst das Feld `Umsatz` in den Bereich **Werte** einer neuen PivotTable — und statt `1.450.000 €` zeigt Excel plötzlich `12.000` („Anzahl von Umsatz“). Was steckt dahinter?',
            analogy: 'Sobald ein einziges Wort oder eine leere Lücke in einer Zahlenkolonne liegt, behandelt Excel die Spalte vorsichtshalber wie Text — und Text kann man nur zählen, nicht addieren!',
            check: {
              type: 'choice',
              q: 'Was ist die häufigste Ursache dafür, dass eine PivotTable bei einem Zahlenfeld standardmäßig **Anzahl** statt **Summe** wählt?',
              options: [
                'Mindestens eine leere Zelle oder ein Texteintrag (z. B. `"k. A."` oder `"-"`) in der Umsatzspalte der Rohdaten',
                'Die Tabelle hat mehr als 1.000 Zeilen',
                'PivotTables können ohne aktivierte Makros grundsätzlich nur zählen',
              ],
              correct: 0,
              why: 'Ein einziges leeres Feld oder ein Text wie `"-"` in der Spalte reicht aus, damit Excel auf `Anzahl` umschaltet. Abhilfe: Rohdaten bereinigen oder in *Wertfeldeinstellungen* auf `Summe` umstellen.',
            },
          },
          figures: [
            {
              caption: 'Der saubere 4-Schritte-Standard von den Rohdaten bis zur aktualisierbaren PivotTable.',
              diagram: pivotWorkflowDiagram,
            },
            {
              caption: 'Die 4 Ablagebereiche der PivotTable-Feldliste und ihre jeweilige Aufgabe.',
              diagram: {
                type: 'compare',
                title: 'Die 4 Felder einer PivotTable',
                columns: [
                  {
                    title: 'Zeilen & Spalten',
                    items: [
                      'Zeilen: Haupt-Kategorien (z. B. Region)',
                      'Spalten: Kreuz-Dimension (z. B. Q1–Q4)',
                      'Datum automatisch gruppierbar (Jahr/Monat)',
                    ],
                  },
                  {
                    title: 'Werte (Mitte)',
                    items: [
                      'Rechen-Kennzahlen (Umsatz, Menge, DB)',
                      'Aggregation: Summe, Mittelwert, Min/Max',
                      'Zahlenformat immer über Wertfeldeinstellungen!',
                    ],
                  },
                  {
                    title: 'Filter & Slicer',
                    items: [
                      'Berichtsfilter schränkt ganze Pivot ein',
                      'Datenschnitte = klickbare Dashboard-Buttons',
                      'Zeitachse filtert dynamisch nach Monaten',
                    ],
                  },
                ],
              },
            },
          ],
          bites: [
            {
              title: 'Heilige Rohdaten-Regeln & Strg+T als Lebensversicherung',
              text: '90 % aller Pivot-Probleme entstehen *vor* dem ersten Klick — in unsauberen Rohdaten! Eine pivot-fähige Liste braucht: (1) genau **eine Kopfzeile** mit eindeutigem Namen pro Spalte, (2) **keine verbundenen Zellen**, (3) **keine leeren Zwischenzeilen** und (4) **keine manuelle Summenzeile** am unteren Ende (sonst zählt die PivotTable alle Umsätze doppelt!). Formatiere deine Rohdaten danach immer mit **`Strg+T`** als intelligente Tabelle (`tblSales`): Kommen nächsten Monat 500 neue Zeilen dazu, erfasst die PivotTable sie beim nächsten Aktualisieren ganz automatisch — statt den alten Bereich `$A$1:$F$1000` abzuschneiden.',
              analogy: 'Eine PivotTable ist wie ein Hochgeschwindigkeitszug — er rast nur dann fehlerfrei, wenn das Gleisbett (`Strg+T`, keine Lücken, keine doppelten Summen) sauber verlegt ist.',
              takeaway: 'Rohdaten vor jeder PivotTable bereinigen (1 Kopfzeile, keine verbundenen Zellen, keine Summenzeile) und mit `Strg+T` als Tabelle formatieren.',
              pitfall: 'Steht unten in der Rohdatentabelle noch eine manuelle `=SUMME(...)`-Zeile, summiert die PivotTable alle Einzelzeilen **plus** die Summenzeile — dein Umsatz ist plötzlich exakt doppelt so hoch!',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Wenn du eine manuelle „Gesamtsumme“-Zeile am Ende deiner Rohdaten stehen lässt, ignoriert eine PivotTable diese Zeile automatisch.',
                answer: false,
                why: 'Nein! Excel hält die Summenzeile für einen normalen Datensatz und verdoppelt damit alle Gesamtsummen in der PivotTable!',
              },
            },
            {
              title: 'Die 4 Bereiche, Zahlenformate & Datumsgruppierung',
              text: 'In der PivotTable-Feldliste ziehst du Dimensionen nach **Zeilen** (z. B. `Region`) und **Spalten** (z. B. `Quartal`) sowie Kennzahlen nach **Werte** (z. B. `Umsatz`). Ziehst du ein echtes **Datum** in Zeilen oder Spalten, gruppiert modernes Excel es automatisch nach **Jahren, Quartalen und Monaten** (per Rechtsklick → *Gruppieren* beliebig anpassbar). Ein wichtiger Profi-Kniff: Formatiere Zahlen in PivotTables **nicht** einfach per Markieren der Zellen, sondern über *Rechtsklick → Zahlenformat…* (in den Wertfeldeinstellungen) — nur dann bleibt die Formatierung auch nach dem Umstellen oder Filtern erhalten!',
              analogy: 'Zellen manuell färben ist wie ein Post-it auf dem Monitor; das Zahlenformat in den Wertfeldeinstellungen gehört fest zum Datenfeld selbst.',
              takeaway: 'Zeilen/Spalten = Kategorien (inkl. Datumsgruppierung), Werte = Kennzahlen; Zahlenformat immer in den Wertfeldeinstellungen setzen.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Du formatierst Zahlen in einer PivotTable über *Start → Währung*, doch nach dem Umstellen eines Filters ist das Format teilweise weg. Wie formatierst du Pivot-Zahlen dauerhaft richtig?',
                options: [
                  'Per Rechtsklick auf einen Wert → *Zahlenformat…* (bzw. in den Wertfeldeinstellungen)',
                  'Mit bedingter Formatierung auf das ganze Arbeitsblatt',
                  'Indem du die PivotTable als Werte kopierst',
                ],
                correct: 0,
                why: 'Das *Zahlenformat* in den Wertfeldeinstellungen heftet das Format an das Feld selbst — egal wie du Zeilen, Spalten oder Filter umsortierst!',
              },
            },
            {
              title: 'Datenschnitte (Slicer), Berichtsverbindungen & die Refresh-Pflicht',
              text: 'Statt fummeliger Dropdown-Filter nutzt man für Reports **Datenschnitte (Slicer)** (*PivotTable-Analyse → Datenschnitt einfügen*) und für Datumsfelder **Zeitachsen**. Das Highlight: Per *Rechtsklick auf den Slicer → Berichtsverbindungen* steuert **ein einziger Datenschnitt** gleichzeitig mehrere PivotTables und PivotCharts auf deinem Dashboard! Vergiss aber nie die wichtigste Eigenheit von PivotTables: Sie arbeiten mit einem Zwischenspeicher (**Pivot-Cache**). Änderst du eine Zahl in den Rohdaten, zeigt die PivotTable noch den **alten Wert**, bis du **`Alt+F5`** (oder *Daten → Alle aktualisieren*, `Strg+Alt+F5`) drückst!',
              analogy: 'Eine PivotTable ist wie ein frisch gedruckter Schnappschuss: Erst der Klick auf „Aktualisieren“ macht ein neues Foto vom aktuellen Stand der Rohdaten.',
              takeaway: 'Slicer + Berichtsverbindungen machen Dashboards interaktiv — und `Strg+Alt+F5` (Alle aktualisieren) ist vor jedem Versand Pflicht!',
              contrast: {
                myth: 'Sobald ich in den Rohdaten einen Umsatz korrigiere, springt jede PivotTable sofort automatisch auf die neue Zahl um — genau wie bei `SUMME()`.',
                reality: 'PivotTables aktualisieren sich aus Performance-Gründen **nicht** automatisch — ohne `Alt+F5` (oder Option „Beim Öffnen der Datei aktualisieren“) zeigst du veraltete Zahlen!',
                why: 'In den PivotTable-Optionen → Daten kannst du zusätzlich „Daten beim Öffnen der Datei aktualisieren“ anhaken, damit Empfänger immer frische Werte sehen.',
              },
              check: {
                type: 'gap',
                prompt: 'Über welche Slicer-Einstellung steuert ein einzelner Datenschnitt mehrere PivotTables gleichzeitig? Rechtsklick → ___.',
                answer: ['Berichtsverbindungen', 'Report Connections'],
                options: ['Berichtsverbindungen', 'Datenquelle ändern', 'Werte anzeigen als', 'Zellen verbinden'],
                why: 'Mit „Berichtsverbindungen“ koppelst du einen Slicer an beliebig viele PivotTables aus demselben Datenmodell bzw. derselben Quelle.',
              },
            },
          ],
          example: {
            problem: 'Baue aus einer 5.000-zeiligen Verkaufsliste (`Datum`, `Region`, `Kategorie`, `Umsatz`) einen interaktiven Quartalsbericht nach Region mit Klick-Filter für `Kategorie`.',
            steps: [
              'Rohdaten prüfen (keine leeren Zwischenzeilen, keine manuelle Summenzeile) und mit `Strg+T` als Tabelle `tblVerkauf` formatieren.',
              '`Einfügen → PivotTable` auf einem neuen Arbeitsblatt wählen.',
              '`Region` in **Zeilen**, `Datum` in **Spalten** (automatisch gruppiert nach Quartalen `Q1–Q4`), `Umsatz` in **Werte** (über *Zahlenformat* auf `#,##0 €` setzen).',
              'Über `PivotTable-Analyse → Datenschnitt einfügen` einen Slicer für `Kategorie` einfügen und bei jedem Rohdaten-Update mit `Alt+F5` aktualisieren.',
            ],
            code: 'Rohdaten (Strg+T: tblVerkauf) → Pivot: Zeilen=Region | Spalten=Quartal | Werte=Summe(Umsatz) | Slicer=Kategorie',
            answer: 'In unter 60 Sekunden steht eine dynamische Kreuztabelle Region × Quartal mit interaktiven Kategorie-Buttons.',
            checkpoint: {
              afterStep: 0,
              question: 'Warum haben wir die Rohdaten im ersten Schritt mit `Strg+T` in `tblVerkauf` umgewandelt?',
              options: [
                'Damit neue Verkaufszeilen im nächsten Monat beim `Alt+F5`-Refresh automatisch in die PivotTable einfließen',
                'Weil Excel sonst keine Summen berechnen kann',
                'Damit die PivotTable keine `Alt+F5`-Aktualisierung mehr braucht',
              ],
              correct: 0,
              explain: 'Ohne `Strg+T` zeigt die PivotTable auf einen starren Bereich wie `$A$1:$D$5001` und ignoriert alle Zeilen ab 5002!',
            },
            whatIf: {
              question: 'Was wäre, wenn in der Spalte `Datum` ein einziger Tippfehler wie `"31.02.2025"` als Text steht?',
              answer: 'Dann verweigert Excel die automatische Datumsgruppierung (Monate/Quartale) mit dem Hinweis „Diese Auswahl kann nicht gruppiert werden“! Korrigiere den ungültigen Text-Eintrag in den Rohdaten und aktualisiere die PivotTable.',
            },
          },
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Anforderung dem richtigen Bereich in der PivotTable-Feldliste zu.',
              groups: ['Zeilen / Spalten', 'Werte', 'Filter / Datenschnitt'],
              items: [
                { text: 'Vertriebsregionen (Nord, Süd, West) untereinander auflisten', group: 0 },
                { text: 'Gesamtumsatz summieren und durchschnittlichen Auftragswert berechnen', group: 1 },
                { text: 'Interaktive Klick-Buttons für das Jahr (`2024` / `2025`) anzeigen', group: 2 },
                { text: 'Quartale `Q1` bis `Q4` nebeneinander als Kreuztabelle anordnen', group: 0 },
                { text: 'Anzahl der abgeschlossenen Aufträge je Zelle anzeigen', group: 1 },
                { text: 'Nur den Kanal `"Online"` über drei PivotTables hinweg einschalten', group: 2 },
              ],
              hints: ['Struktur/Achsen = Zeilen & Spalten; Rechenzahlen = Werte; interaktive Eingrenzung = Filter/Datenschnitt.'],
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Nach dem Erstellen einer PivotTable aus dem Monats-Export ist der angezeigte Gesamtumsatz exakt **doppelt so hoch** wie im Buchhaltungssystem! Finde den Fehler im Vorgehen.',
              steps: [
                'Der CSV-Export enthält 840 Einzelbuchungen in Zeilen 2 bis 841.',
                'In Zeile 842 steht bereits eine aus dem ERP-System mitexportierte Zeile `Gesamt | 420.000 €`.',
                'Der gesamte Block `A1:E842` wird per `Strg+T` formatiert und in eine PivotTable geladen.',
                'Die PivotTable meldet `840.000 €` Gesamtumsatz statt `420.000 €`.',
              ],
              errorIndex: 1,
              fixes: [
                'Die mitexportierte Summenzeile (Zeile 842) vorab aus den Rohdaten entfernen, weil PivotTables Summen selbst berechnen',
                'In der PivotTable von `Summe` auf `Mittelwert` umstellen',
                'Das Gesamtergebnis der PivotTable halbieren',
              ],
              correctFix: 0,
              hints: ['Welche Zeile in `A1:E842` ist gar keine Einzeltransaktion, sondern schon eine Summe?'],
              explain: 'Rohdaten für PivotTables dürfen niemals Zwischen- oder Gesamtsummenzeilen enthalten — sonst zählt Excel jeden Euro doppelt!',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Kontrolliere diese Pivot-Kreuztabelle (`Region × Quartal`) live: Berechne jede **Zeilensumme** (`F2:F4`), jede **Quartalssumme** (`B5:E5`) und das **Gesamtergebnis** rechts unten (`F5`).',
              rows: [
                ['Region', 'Q1', 'Q2', 'Q3', 'Q4', 'Gesamt'],
                ['Nord', '420', '480', '510', '590', ''],
                ['Süd', '380', '410', '460', '550', ''],
                ['West', '300', '350', '390', '460', ''],
                ['Summe', '', '', '', '', ''],
              ],
              expect: {
                F2: '=SUMME(B2:E2)',
                F3: '=SUMME(B3:E3)',
                F4: '=SUMME(B4:E4)',
                B5: '=SUMME(B2:B4)',
                C5: '=SUMME(C2:C4)',
                D5: '=SUMME(D2:D4)',
                E5: '=SUMME(E2:E4)',
                F5: '=SUMME(F2:F4)',
              },
              hints: [
                'Zeilensummen in `F2:F4`: `=SUMME(B2:E2)` usw.',
                'Spaltensummen in `B5:E5`: `=SUMME(B2:B4)` usw.; Gesamtergebnis `F5`: `=SUMME(F2:F4)` (entspricht auch `=SUMME(B5:E5)`!).',
              ],
              explain: 'Nord `2.000` + Süd `1.800` + West `1.500` = `5.300` — identisch zur Quartalssumme `1.100 + 1.240 + 1.360 + 1.600 = 5.300`!',
            },
            {
              type: 'order',
              afterBite: 2,
              level: 2,
              prompt: 'Bringe den Best-Practice-Workflow für eine wartbare Pivot-Auswertung in die richtige Reihenfolge.',
              items: [
                'Rohdaten bereinigen (1 Kopfzeile, keine verbundenen Zellen, keine Summenzeile)',
                'Rohdaten per `Strg+T` als intelligente Excel-Tabelle formatieren',
                'PivotTable erstellen, Felder zuordnen und Zahlenformat in den Wertfeldeinstellungen festlegen',
                'Datenschnitt (Slicer) ergänzen und nach neuen Daten mit `Alt+F5` aktualisieren',
              ],
              hints: ['Erst Daten sauber machen und als Tabelle fixieren, dann Pivot bauen, zuletzt Slicer & Refresh.'],
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Welche Aussagen zu PivotTables treffen in der Praxis zu? (Wähle alle richtigen)',
              options: [
                'Enthält eine Zahlenspalte leere Zellen oder Text, schlägt Excel im Wertebereich zunächst `Anzahl` statt `Summe` vor.',
                'Nach dem Hinzufügen neuer Daten in der `Strg+T`-Quelltabelle muss die PivotTable aktiv per `Alt+F5` (oder *Alle aktualisieren*) neu geladen werden.',
                'Ein einzelner Datenschnitt (Slicer) kann über *Berichtsverbindungen* mehrere PivotTables gleichzeitig filtern.',
                'PivotTables aktualisieren alle Zahlen automatisch in Echtzeit bei jedem Tastendruck in den Rohdaten.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Rechnen PivotTables wie normale Formeln in Echtzeit oder über einen Cache?'],
              explain: 'Aussage 4 ist falsch — PivotTables nutzen einen Pivot-Cache und benötigen `Alt+F5` (oder „Beim Öffnen aktualisieren“).',
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 18 ---------- */
      {
        id: 'sexc-l18',
        title: 'Pivot-Analyse für Profis',
        goal: '„Werte anzeigen als“ (% Anteil, kumuliert, Vorjahres-Differenz) souverän einsetzen, berechnete Felder richtig von Hilfsspalten abgrenzen und die berüchtigte Summen-Produkt-Falle sicher vermeiden.',
        set: makeSet('sexc-l18-set', now, {
          kind: 'software',
          topic: 'Werte anzeigen als, Berechnete Felder & PIVOTDATENZUORDNEN',
          intro: 'Rohsummen allein erzählen nur die halbe Geschichte: Erst Anteile, kumulierte Jahresverläufe, Vorjahres-Abweichungen und sauber gewichtete Margen verwandeln eine PivotTable in echte Management-Analyse.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Warum die Pivot-Marge stimmt, der Pivot-Umsatz aber explodiert',
            role: 'Senior Financial Analyst',
            setting: 'Ein Kollege legt zwei berechnete Felder an: `=Gewinn/Umsatz` (funktioniert tadellos!) und `=Menge*Preis` (meldet plötzlich 400 Mio. € statt 400.000 €!). Gleichzeitig will der CFO Umsatz absolut, als % Anteil und kumuliert nebeneinander sehen.',
            goal: '„Werte anzeigen als“ meistern, die Rechenlogik berechneter Felder glasklar durchschauen und beide Konzepte in zwei Live-Sheets nachrechnen.',
          },
          glossary: [
            { term: 'Werte anzeigen als', def: 'Pivot-Anzeige-Option (Rechtsklick auf Wertfeld), die Zahlen ohne neue Formeln als `% des Gesamtergebnisses`, `Laufende Summe in`, `Differenz von` oder `Rang` darstellt.' },
            { term: 'Berechnetes Feld', def: 'Virtuelle Formel innerhalb einer PivotTable (`=Gewinn/Umsatz`), die Excel immer **auf Basis der bereits aggregierten Summen** (`SUM(A)/SUM(B)`) auswertet.' },
            { term: 'Gewichteter Durchschnitt', def: 'Korrekte Gesamtmarge `SUM(Gewinn) / SUM(Umsatz)` — im Gegensatz zum oft verzerrenden ungewichteten Mittelwert der Einzelmargen.' },
            { term: 'PIVOTDATENZUORDNEN (GETPIVOTDATA)', def: 'Spezielle Excel-Funktion, die einen Wert aus einer PivotTable über dessen Feld- und Elementnamen (statt einer starren Zelladresse) ausliest.' },
          ],
          commands: [
            { cmd: 'Rechtsklick → Werte anzeigen als', where: 'Pivot-Wertfeld', desc: 'Schaltet auf `% des Gesamtergebnisses`, `Laufende Summe` oder `Differenz von` um' },
            { cmd: 'PivotTable-Analyse → Felder, Elemente und Gruppen → Berechnetes Feld', where: 'Menüband', desc: 'Erstellt eine abgeleitete Kennzahl wie `=Gewinn/Umsatz` auf Summenbasis' },
            { cmd: '=PIVOTDATENZUORDNEN("Umsatz"; $A$3; "Region"; "Nord")', where: 'KPI-Karte', desc: 'Zieht den Wert sicher per Feldname — bleibt stabil, auch wenn die Pivot umsortiert wird' },
          ],
          hook: {
            title: 'Erst tippen: Was berechnet das berechnete Feld `=Menge * Preis`?',
            text: 'Zwei Aufträge liegen in den Rohdaten: Auftrag 1 (`10 Stk × 5 € = 50 €`) und Auftrag 2 (`20 Stk × 10 € = 200 €`). Echter Gesamtumsatz ist `250 €`. Welchen Wert liefert ein **berechnetes Feld** `=Menge * Preis` in der Gesamtsumme der PivotTable?',
            analogy: 'Ein berechnetes Feld addiert erst alle Äpfel und alle Preise in zwei große Körbe und multipliziert am Ende die beiden vollen Körbe miteinander!',
            check: {
              type: 'choice',
              q: 'Was gibt das berechnete Pivot-Feld `=Menge * Preis` für die Summe aus `(10 × 5)` und `(20 × 10)` aus?',
              options: [
                '`450 €` — weil Excel `(10 + 20) * (5 + 10) = 30 * 15` rechnet!',
                '`250 €` — exakt die Summe der beiden Zeilenumsätze',
                '`150 €` — der Durchschnitt beider Aufträge',
              ],
              correct: 0,
              why: 'Berechnete Felder werten immer `SUM(Menge) * SUM(Preis)` aus — ein massiver Fehler! Zeilenweise Produkte (`Menge * Preis`) gehören zwingend als Spalte in die Quelltabelle!',
            },
          },
          figures: [
            {
              caption: 'Ein einziges Wertfeld (`Umsatz`) mehrfach in die Pivot gezogen — mit „Werte anzeigen als“ entstehen 4 Sichten ohne Formel.',
              diagram: {
                type: 'table',
                title: 'Werte anzeigen als: 4 Perspektiven auf denselben Umsatz',
                headers: ['Monat', 'Summe (€)', '% Gesamt', 'Kumuliert', 'Diff. Vormonat'],
                rows: [
                  ['Jan', '2.000', '20 %', '2.000', '—'],
                  ['Feb', '2.500', '25 %', '4.500', '+500'],
                  ['Mär', '2.200', '22 %', '6.700', '-300'],
                  ['Apr', '3.300', '33 %', '10.000', '+1.100'],
                ],
              },
            },
            {
              caption: 'Wann ist ein Berechnetes Feld genial — und wann ist eine Hilfsspalte in der Quelltabelle Pflicht?',
              diagram: {
                type: 'compare',
                title: 'Berechnetes Feld vs. Spalte in Quelltabelle',
                columns: [
                  {
                    title: 'Berechnetes Feld (in Pivot)',
                    items: [
                      'Rechnet IMMER auf Summen: SUM(A) op SUM(B)',
                      'GENIAL für Quoten: =Gewinn / Umsatz',
                      'Liefert automatisch korrekte gewichtete Marge',
                      'Spart Speicher in großen Rohdaten',
                    ],
                  },
                  {
                    title: 'Hilfsspalte (in Strg+T-Quelle)',
                    items: [
                      'Rechnet zuerst ZEILE für ZEILE',
                      'PFLICHT für Produkte: =Menge * Preis',
                      'PFLICHT für WENN()-Regeln pro Zeile',
                      'Danach sauber in der Pivot summierbar',
                    ],
                  },
                ],
              },
            },
          ],
          bites: [
            {
              title: '„Werte anzeigen als“: Ein Feld, vier mächtige Management-Sichten',
              text: 'Ein kaum genutzter Profi-Trick: Du kannst dasselbe Feld (z. B. `Umsatz`) **zwei- oder dreimal** in den Bereich **Werte** ziehen und jeder Kopie über *Rechtsklick → Werte anzeigen als* eine andere Perspektive geben! Neben den Euro-Beträgen stehen dann sofort **`% des Gesamtergebnisses`** (Anteil am Ganzen), **`% der Spaltensumme`** (Mix innerhalb jedes Quartals), **`Laufende Summe in`** (Year-to-Date / kumuliert über Monate) und **`Differenz von` / `% Differenz von`** (Wachstum zum Vorjahr oder Vormonat) — alles dynamisch, ohne eine einzige manuelle Formel!',
              analogy: 'Wie verschiedene Objektive auf derselben Kamera: Dieselben Rohdaten zeigen mal das große Ganze (`% Gesamt`), mal die Dynamik (`Differenz zum Vormonat`).',
              takeaway: 'Ziehe ein Kennzahlen-Feld mehrfach in *Werte* und nutze „Werte anzeigen als“ für Anteile, kumulierte YTD-Summen und Zeitvergleiche.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du willst im Monatsbericht zeigen, wie sich der Jahresumsatz von Januar bis Dezember **aufsummiert (Year-to-Date)**. Welche „Werte anzeigen als“-Option wählst du?',
                options: [
                  '`Laufende Summe in` (Basisfeld: Monat)',
                  '`% des Gesamtergebnisses`',
                  '`Differenz von` (Basiselement: Vorheriges)',
                ],
                correct: 0,
                why: '`Laufende Summe in` (über das Feld `Monat`) kumuliert jeden Monat sauber zum Year-to-Date-Stand auf.',
              },
            },
            {
              title: 'Berechnete Felder & die goldene Summen-Regel',
              text: 'Über *PivotTable-Analyse → Felder, Elemente und Gruppen → Berechnetes Feld* legst du neue Kennzahlen direkt in der PivotTable an — z. B. `Marge = Gewinn / Umsatz`. Der Clou: Excel berechnet nicht den (falschen!) ungewichteten Durchschnitt der Zeilenmargen, sondern **summiert zuerst** `SUM(Gewinn)` und `SUM(Umsatz)` und dividiert danach — exakt die betriebswirtschaftlich korrekte **gewichtete Marge**! Doch genau diese Regel wird bei Multiplikationen zur Falle: `=Menge * Einzelpreis` rechnet `SUM(Menge) * SUM(Einzelpreis)` und explodiert völlig! **Merke:** Quotienten & Differenzen von Summen → Berechnetes Feld; Produkte & zeilenweise `WENN`-Logik → Spalte in der Quelltabelle!',
              analogy: 'Erst summieren, dann teilen (`Gewinn / Umsatz`) ist wie das echte Verhältnis von Gesamtgewinn zu Gesamtumsatz — erst summieren, dann multiplizieren (`Menge × Preis`) ist dagegen völliger Unsinn.',
              takeaway: 'Berechnete Felder rechnen `SUM(A) op SUM(B)`: perfekt für Margen/Quoten (`Gewinn/Umsatz`), verboten für Zeilenprodukte (`Menge*Preis`)!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Für die gewichtete Gewinnmarge (`Gewinn / Umsatz`) ist ein berechnetes Feld in der PivotTable korrekt, weil es `SUM(Gewinn) / SUM(Umsatz)` auswertet.',
                answer: true,
                why: 'Genau! Anders als `MITTELWERT(Einzelmargen)` gewichtet `SUM(Gewinn) / SUM(Umsatz)` große Umsätze automatisch stärker als kleine.',
              },
            },
            {
              title: 'PIVOTDATENZUORDNEN (GETPIVOTDATA) verstehen statt wegklicken',
              text: 'Klickst du beim Tippen einer Formel `=` außerhalb einer PivotTable auf eine Pivot-Zelle, fügt Excel statt `=B5` oft automatisch `=PIVOTDATENZUORDNEN("Umsatz"; $A$3; "Region"; "Nord")` ein. Einsteiger sind davon genervt — Profis lieben es! Denn wenn sich die PivotTable beim nächsten Refresh durch neue Regionen verschiebt, zeigt `=B5` plötzlich auf die falsche Region, während `PIVOTDATENZUORDNEN` weiterhin exakt `"Nord"` abruft (und sich mit Zellbezügen wie `A10` statt `"Nord"` sogar runterziehen lässt!). Willst du es für eine einfache Rechnung dennoch abschalten, deaktiviere unter *PivotTable-Analyse → Optionen* den Haken *PivotDatenZuordnen generieren*.',
              analogy: '`=B5` sagt „gib mir das Paket im 3. Regalbrett“; `PIVOTDATENZUORDNEN` sagt „gib mir das Paket mit dem Etikett Region = Nord — egal wo es gerade steht“.',
              takeaway: '`PIVOTDATENZUORDNEN` schützt Dashboard-KPIs vor verrutschenden Pivot-Zeilen; für normale relative Bezüge einfach die Zelladresse direkt eintippen.',
              check: {
                type: 'choice',
                q: 'Was ist der große Vorteil von `=PIVOTDATENZUORDNEN("Umsatz"; $A$3; "Region"; "Nord")` gegenüber einem direkten Bezug `=B5` auf eine KPI-Karte?',
                options: [
                  'Die KPI-Karte holt auch dann sicher den Nord-Umsatz, wenn neue Zeilen oder Sortierungen die PivotTable verschieben',
                  'Die Funktion aktualisiert den Pivot-Cache automatisch ohne `Alt+F5`',
                  'Sie funktioniert auch, nachdem die PivotTable gelöscht wurde',
                ],
                correct: 0,
                why: 'Da der Wert über Feld- und Elementnamen adressiert wird, bleiben KPI-Karten selbst bei geänderter Sortierung oder neuen Zeilen korrekt!',
              },
            },
          ],
          example: {
            problem: 'Zwei Produkte erzielen folgende Zahlen: Produkt Alpha (`10.000 €` Umsatz, `3.000 €` Gewinn → `30 %` Marge) und Produkt Beta (`5.000 €` Umsatz, `3.000 €` Gewinn → `60 %` Marge). Vergleiche die falsche ungewichtete Durchschnittsmarge mit dem berechneten Pivot-Feld `=Gewinn/Umsatz`.',
            steps: [
              'Falscher ungewichteter Mittelwert der Einzelmargen: `(30 % + 60 %) / 2 = 45 %` — gewichtet das kleine Produkt Beta genauso stark wie das doppelt so große Alpha!',
              'Berechnetes Feld in der PivotTable: `Marge = Gewinn / Umsatz`.',
              'Excel summiert zuerst: `SUM(Gewinn) = 3.000 + 3.000 = 6.000 €` und `SUM(Umsatz) = 10.000 + 5.000 = 15.000 €`.',
              'Anschließend dividiert Excel: `6.000 / 15.000 = 0,40` → **40 % echte gewichtete Marge**!',
            ],
            code: 'Berechnetes Feld: Marge = Gewinn / Umsatz  →  SUM(Gewinn) / SUM(Umsatz) = 6.000 / 15.000 = 40 %',
            answer: 'Die wahre Gesamt-Gewinnmarge beträgt `40 %` (nicht `45 %`) — genau das liefert ein berechnetes Feld automatisch auf jeder Gruppenebene!',
            checkpoint: {
              afterStep: 2,
              question: 'Was passiert dagegen, wenn du `=Menge * Einzelpreis` als berechnetes Feld anlegst?',
              options: [
                'Excel summiert zuerst alle Mengen und alle Einzelpreise und multipliziert die Summen — ein massiv falsches Ergebnis!',
                'Excel rechnet bei `*` automatisch zeilenweise',
                'Excel verweigert den Operator `*` in berechneten Feldern',
              ],
              correct: 0,
              explain: 'Berechnete Felder wenden die Summen-Regel stur auf JEDE Formel an — darum gehört `Umsatz = Menge * Einzelpreis` immer als Spalte in die Rohdatentabelle!',
            },
            whatIf: {
              question: 'Wie legst du das Ganze im Power Pivot / Datenmodell noch mächtiger an?',
              answer: 'Im Excel-Datenmodell (Power Pivot) schreibst du DAX-Measures wie `Umsatz := SUMX(tblSales; tblSales[Menge] * tblSales[Preis])` — `SUMX` iteriert sauber zeilenweise, ohne eine Hilfsspalte zu speichern!',
            },
          },
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Management-Frage der passenden Pivot-Funktion zu.',
              groups: ['Werte anzeigen als: % Gesamt', 'Werte anzeigen als: Laufende Summe', 'Werte anzeigen als: Differenz von', 'Berechnetes Feld'],
              items: [
                { text: 'Welchen Anteil am Jahresumsatz trägt jede Produktgruppe bei?', group: 0 },
                { text: 'Wie entwickelt sich der kumulierte Umsatz (YTD) von Jan bis Dez?', group: 1 },
                { text: 'Um wie viele Euro ist der Umsatz gegenüber dem Vormonat gestiegen?', group: 2 },
                { text: 'Wie hoch ist die echte gewichtete Bruttomarge (`Gewinn / Umsatz`) je Region?', group: 3 },
                { text: 'Wie hoch ist die Umsatzveränderung zum Vorjahr in %?', group: 2 },
              ],
              hints: ['Anteile = `% Gesamt`; YTD = `Laufende Summe`; Zeitvergleich = `Differenz von`; neue Quote aus zwei Spalten = `Berechnetes Feld`.'],
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Ein Controller hat keine Umsatzspalte in seinen Rohdaten (nur `Menge` und `Einzelpreis`) und löst das über ein berechnetes Feld in der PivotTable. Der ausgewiesene Gesamtumsatz ist 100-mal zu groß! Finde den Fehler.',
              steps: [
                'Rohdaten enthalten `Produkt`, `Menge` und `Einzelpreis` (100 Aufträge).',
                'In der PivotTable wird das berechnete Feld `Umsatz = Menge * Einzelpreis` angelegt.',
                'Für 100 Aufträge summiert Excel zuerst `SUM(Menge)` und `SUM(Einzelpreis)` getrennt auf.',
                'In der Gesamtsumme multipliziert Excel die Gesamtsumme aller Mengen mit der Summe aller 100 Einzelpreise.',
              ],
              errorIndex: 1,
              fixes: [
                'Die Umsatzspalte `=[@Menge]*[@Einzelpreis]` direkt als berechnete Spalte in der `Strg+T`-Quelltabelle anlegen und dann in der Pivot summieren',
                'Im berechneten Feld Klammern setzen: `=(Menge)*(Einzelpreis)`',
                'Die Wertfeldeinstellung auf `Mittelwert` umstellen',
              ],
              correctFix: 0,
              hints: ['Wo muss eine zeilenweise Multiplikation stattfinden, bevor aggregiert wird?'],
              explain: 'Zeilenweise Produkte gehören in die Quelltabelle (`Strg+T`), niemals in ein berechnetes Pivot-Feld!',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Rechne „Werte anzeigen als“ live nach! Berechne für diese Monatsumsätze die **Gesamtsumme** (`B6`), **`% des Gesamtergebnisses`** (`C2:C5` + Prüfsumme `C6`), den **kumulierten Verlauf** (`D2:D5`) und die **Differenz zum Vormonat** (`E3:E5`).',
              rows: [
                ['Monat', 'Umsatz', '% Gesamt', 'Kumuliert', 'Diff VM'],
                ['Jan', '2000', '', '', '0'],
                ['Feb', '2500', '', '', ''],
                ['Mär', '2200', '', '', ''],
                ['Apr', '3300', '', '', ''],
                ['Gesamt', '', '', '', ''],
              ],
              expect: {
                B6: '=SUMME(B2:B5)',
                C2: '=B2/$B$6',
                C3: '=B3/$B$6',
                C4: '=B4/$B$6',
                C5: '=B5/$B$6',
                C6: '=SUMME(C2:C5)',
                D2: '=B2',
                D3: '=D2+B3',
                D4: '=D3+B4',
                D5: '=D4+B5',
                E3: '=B3-B2',
                E4: '=B4-B3',
                E5: '=B5-B4',
              },
              hints: [
                'Gesamtumsatz `B6`: `=SUMME(B2:B5)`; Anteil in `C2`: `=B2/$B$6` (mit `$B$6` fixiert!).',
                'Kumuliert: `D2` = `=B2`, `D3` = `=D2+B3`, `D4` = `=D3+B4`, `D5` = `=D4+B5` (oder `=SUMME($B$2:B3)`!).',
                'Differenz zum Vormonat in `E3`: `=B3-B2` (`+500`), `E4`: `=B4-B3` (`-300`), `E5`: `=B5-B4` (`+1100`).',
              ],
              explain: 'Genau diese drei Spalten erzeugt eine PivotTable mit „Werte anzeigen als“ auf Knopfdruck: Anteile `20 %, 25 %, 22 %, 33 %`, Kumuliert bis `10.000`, Diff VM `+500 / -300 / +1100`.',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Vergleiche Einzelmargen mit der **gewichteten Gesamtmarge** (wie ein berechnetes Pivot-Feld!): Berechne **Gewinn** (`D2:D4`), **Einzelmarge** (`E2:E4`), die **Summen** (`B5:D5`) und die korrekte **gewichtete Gesamtmarge** (`E5 = D5/B5`).',
              rows: [
                ['Produkt', 'Umsatz', 'Kosten', 'Gewinn', 'Marge'],
                ['Alpha', '10000', '7000', '', ''],
                ['Beta', '5000', '2000', '', ''],
                ['Gamma', '5000', '3000', '', ''],
                ['Gesamt', '', '', '', ''],
              ],
              expect: {
                D2: '=B2-C2',
                D3: '=B3-C3',
                D4: '=B4-C4',
                E2: '=D2/B2',
                E3: '=D3/B3',
                E4: '=D4/B4',
                B5: '=SUMME(B2:B4)',
                C5: '=SUMME(C2:C4)',
                D5: '=SUMME(D2:D4)',
                E5: '=D5/B5',
              },
              hints: [
                'Gewinn `D2`: `=B2-C2`; Einzelmarge `E2`: `=D2/B2`.',
                'Gesamtzeile `B5:D5`: `=SUMME(...)`; gewichtete Gesamtmarge `E5`: `=D5/B5` (NICHT `MITTELWERT(E2:E4)`!).',
              ],
              explain: 'Die echte gewichtete Marge beträgt `8.000 / 20.000 = 0,4` (`40 %`) — ein simpler Durchschnitt `(30 % + 60 % + 40 %) / 3` hätte fälschlich `43,3 %` gemeldet!',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 3,
              prompt: 'Welche Aussagen zu Profi-Pivot-Techniken stimmen? (Wähle alle richtigen)',
              options: [
                'Man kann dasselbe Feld (z. B. `Umsatz`) mehrfach in den Wertebereich ziehen und unterschiedlich anzeigen lassen (z. B. `€` und `%`).',
                'Ein berechnetes Feld `=Gewinn/Umsatz` liefert auf jeder Zwischenebene die korrekte gewichtete Marge.',
                '`PIVOTDATENZUORDNEN` bleibt stabil, wenn neue Kategorien die Zeilenpositionen der PivotTable verschieben.',
                'Für `=Menge * Stückpreis` liefert ein berechnetes Pivot-Feld immer exakt die richtige Gesamtsumme.',
              ],
              correct: [0, 1, 2],
              hints: ['Erinnere dich an die Summen-Regel bei `=Menge * Stückpreis`!'],
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 19 ---------- */
      {
        id: 'sexc-l19',
        title: 'Power Query (ETL ohne VBA)',
        goal: 'Wiederkehrende CSV- und Ordner-Importe mit Power Query vollständig automatisieren, Breitformat-Berichte per Unpivot entpivotieren, Datentypen mit Gebietsschema fehlerfrei einlesen und Merge vs. Append sicher anwenden.',
        set: makeSet('sexc-l19-set', now, {
          kind: 'software',
          topic: 'Power Query: ETL, Unpivot, Gebietsschema & Ordner-Import',
          intro: 'Wer jeden Monat 12 CSV-Dateien per Copy-Paste zusammenkopiert, Spalten löscht und Punkte in Kommas umwandelt, verschwendet Lebenszeit. Power Query erledigt genau das einmal als saubere ETL-Pipeline — und danach per Ein-Klick-Aktualisierung.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Das 1-Klick-Monatsabschluss-Wunder',
            role: 'Controlling-Automatisierer',
            setting: 'Jeden 1. des Monats landen US-Shop-CSVs (`12.50` mit Dezimalpunkt) und eine breite Planungsmatrix (`Produkt | Jan | Feb | Mär … Dez`) im Ordner. Bisher dauert die manuelle Aufbereitung 3 Stunden voller Copy-Paste-Fehler.',
            goal: 'Eine reproduzierbare Power-Query-Pipeline mit Ordner-Import, Datentyp-Gebietsschema (USA), Entpivotieren (Unpivot) und anschließender Live-Validierung entwerfen.',
          },
          glossary: [
            { term: 'ETL (Extract–Transform–Load)', def: 'Dreistufiger Datenprozess: Daten aus Quellen auslesen (Extract), bereinigen & umformen (Transform) und sauber ins Ziel laden (Load).' },
            { term: 'Entpivotieren (Unpivot)', def: 'Die wohl wichtigste Power-Query-Aktion: verwandelt viele Monats-Spalten (`Jan | Feb | Mär`) in zwei saubere Spalten (`Monat | Betrag`) — das perfekte Langformat für PivotTables.' },
            { term: 'Gebietsschema (Locale)', def: 'Regionale Deutung von Dezimalzeichen und Daten beim Typwechsel (z. B. `Englisch (USA)` für `12.50` und `MM/DD/YYYY`).' },
            { term: 'Anfügen (Append) vs. Zusammenführen (Merge)', def: 'Append stapelt gleichartige Tabellen untereinander (wie SQL `UNION`); Merge verknüpft zwei Tabellen über eine Schlüsselspalte nebeneinander (wie SQL `JOIN` / `XVERWEIS`).' },
          ],
          commands: [
            { cmd: 'Daten → Daten abrufen → Aus Datei → Aus Ordner', where: 'Menüband Daten', desc: 'Liest alle CSV-/Excel-Dateien eines Ordners automatisch kombiniert ein' },
            { cmd: 'Transformieren → Andere Spalten entpivotieren', where: 'Power Query Editor', desc: 'Dreht beliebig viele Monats-Spalten robust ins Langformat (auch zukünftige Monate!)' },
            { cmd: 'Datentyp → Mit Gebietsschema…', where: 'Spaltenkopf-Symbol', desc: 'Parst US-Zahlen (`12.50`) oder US-Daten (`03/25/2025`) fehlerfrei ins deutsche Excel' },
            { cmd: 'Start → Schließen & laden in… → Nur Verbindung', where: 'Power Query Editor', desc: 'Lädt Zwischentabellen schlank ohne unnötige Arbeitsblätter (oder direkt in PivotTable)' },
          ],
          hook: {
            title: 'Erst tippen: Was macht deutsches Excel aus der US-CSV-Zahl `12.50`?',
            text: 'Eine US-Export-CSV enthält den Preis `12.50` (mit Punkt statt Komma). Im deutschen Power Query klickst du stumpf auf *Datentyp → Dezimalzahl* (ohne Gebietsschema). Was passiert oft?',
            analogy: 'Im Deutschen trennt der Punkt Tausender (`1.000`) oder Tag und Monat (`12.05.`) — ohne Sprach-Hinweis liest Excel englische Zahlen mit deutscher Brille!',
            check: {
              type: 'choice',
              q: 'Wie importierst du eine US-CSV-Spalte mit Dezimalpunkten (`12.50`) im deutschen Power Query garantiert fehlerfrei?',
              options: [
                'Spaltenkopf-Symbol → *Mit Gebietsschema…* → Dezimalzahl + **Englisch (USA)**',
                'Die CSV-Datei jeden Monat von Hand im Editor per Suchen & Ersetzen ändern',
                'Den Datentyp einfach als „Text“ belassen und hoffen, dass `SUMME()` rechnet',
              ],
              correct: 0,
              why: '„Mit Gebietsschema“ übersetzt US-Punkte (`12.50`) und US-Daten (`03/25/2025`) sauber und automatisch bei jedem zukünftigen Refresh!',
            },
          },
          figures: [
            {
              caption: 'Power Query speichert jeden Reinigungsschritt in der Liste „Angewendete Schritte“ — nie wieder manuell wiederholen!',
              diagram: powerQueryFlowDiagram,
            },
            {
              caption: 'Die Superkraft „Andere Spalten entpivotieren“ (Unpivot): aus breiten Monats-Spalten wird pivot-fähiges Langformat.',
              diagram: {
                type: 'compare',
                title: 'Breitformat (schlecht) vs. Langformat (Unpivot)',
                columns: [
                  {
                    title: 'Vorher: Breitformat',
                    items: [
                      'Spalten: Produkt | Jan | Feb | Mär | Apr',
                      'Jeder neue Monat = neue Spalte',
                      'In PivotTables kaum filterbar',
                      'Formeln müssen dauernd erweitert werden',
                    ],
                  },
                  {
                    title: 'Nachher: Langformat (Unpivot)',
                    items: [
                      'Spalten: Produkt | Monat | Umsatz',
                      'Jeder neue Monat = einfach neue Zeilen',
                      'Perfekt für PivotTables, Slicer & FILTER',
                      '„Andere Spalten entpivotieren“ wächst mit!',
                    ],
                  },
                ],
              },
            },
          ],
          bites: [
            {
              title: 'ETL ohne VBA: Einmal klicken, für immer per „Aktualisieren“ wiederholen',
              text: '**Power Query** (*Daten → Daten abrufen und transformieren*) ist Excels eingebauter Daten-Staubsauger. Anders als bei manueller Bearbeitung auf dem Arbeitsblatt **verändert Power Query deine Rohdateien niemals**: Jeder Bereinigungsschritt — Spalten teilen, Leerzeichen kürzen, Kopfzeilen hochstufen, Zeilen filtern — wird rechts in der Liste **„Angewendete Schritte“** als M-Code aufgezeichnet. Kommt nächsten Monat eine neue Datei in denselben Ordner (*Aus Datei → Aus Ordner*), klickst du in Excel nur noch auf **`Alle aktualisieren`** — und die gesamte Pipeline läuft in 3 Sekunden fehlerfrei durch!',
              analogy: 'Wie ein Kochrezept auf Knopfdruck: Du zeigst der Küchenmaschine einmal alle Schneideschritte — ab dann wirfst du nur noch frische Zutaten oben hinein.',
              takeaway: 'Power Query protokolliert alle Bereinigungsschritte reproduzierbar; beim nächsten Monatsbericht reicht ein Klick auf „Aktualisieren“.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Wenn du in Power Query Spalten entfernst oder Zeilen filterst, werden diese Daten in der ursprünglichen CSV-Quelldatei auf der Festplatte dauerhaft gelöscht.',
                answer: false,
                why: 'Nein! Power Query arbeitet strikt lesend auf der Quelle — die Originaldateien bleiben zu 100 % unangetastet.',
              },
            },
            {
              title: 'Der Gamechanger: „Andere Spalten entpivotieren“ (Unpivot)',
              text: 'Die häufigste Daten-Krankheit im Büro sind **Breitformat-Tabellen**: Links stehen `Produkt` und `Region`, und rechts daneben 12 oder 24 Spalten `Jan`, `Feb`, `Mär` … Damit kann eine PivotTable nicht sinnvoll nach Monaten filtern oder gruppieren! Die Lösung in Power Query heißt **Unpivot**: Markiere die festen ID-Spalten (`Produkt`, `Region`) und klicke auf *Transformieren → Spalten entpivotieren → **Andere Spalten entpivotieren***. Warum ausgerechnet „*Andere* Spalten“? Weil beim nächsten Import auch neue Spalten wie `Jan 2026` automatisch mit-entpivotiert werden — ohne dass der Schritt bricht!',
              analogy: 'Statt jeden Monat ein neues Zimmer an dein Haus anzubauen (Breitformat), stapelst du alle Monatsdaten ordentlich als Zeilen in einen genormten Schrank (Langformat).',
              takeaway: 'Markiere die festen Schlüsselspalten und wähle **„Andere Spalten entpivotieren“** — so bleiben zukünftige Monats-Spalten vollautomatisch abgedeckt.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum ist **„Andere Spalten entpivotieren“** (nach Markieren von `Produkt` & `Region`) robuster als das direkte Markieren von `Jan` bis `Dez`?',
                options: [
                  'Weil im Folgejahr neu hinzukommende Monatsspalten automatisch mit-entpivotiert werden, ohne die Abfrage anzupassen',
                  'Weil Excel nur maximal 6 Spalten direkt entpivotieren kann',
                  'Weil dabei die ursprünglichen Spaltennamen gelöscht werden',
                ],
                correct: 0,
                why: 'Der M-Befehl `Table.UnpivotOtherColumns` verankert nur die stabilen Schlüsselspalten — jede neue Zeitraumspalte fließt automatisch mit ein!',
              },
            },
            {
              title: 'Datentypen mit Gebietsschema, Spalten teilen, Merge vs. Append',
              text: 'Drei weitere Power-Query-Werkzeuge brauchst du jede Woche: (1) **Datentyp mit Gebietsschema**: Entferne erst den automatischen Schritt „Geänderter Typ“, falls Power Query US-Zahlen (`12.50`) falsch eingelesen hat, und wähle *Mit Gebietsschema → Dezimalzahl → Englisch (USA)*. (2) **Spalte teilen** (z. B. `"Müller, Anna"` am Trennzeichen `", "` in Nachname & Vorname). (3) **Anfügen (Append)** vs. **Zusammenführen (Merge)**: *Anfügen* stapelt gleich aufgebaute Tabellen untereinander (`Q1` + `Q2` + `Q3`); *Zusammenführen* verknüpft wie `XVERWEIS` oder SQL `LEFT JOIN` eine Faktentabelle mit einer Stammdatentabelle über eine ID. Hilfsabfragen lädst du schlank über *Schließen & laden in… → **Nur Verbindung erstellen***!',
              analogy: '**Anfügen** macht die Tabelle **länger** (mehr Zeilen); **Zusammenführen** macht sie **breiter** (mehr Spalten aus einer Nachschlagetabelle).',
              takeaway: 'US-Daten mit Gebietsschema parsen, Hilfsabfragen als „Nur Verbindung“ laden, und klar trennen: Anfügen = mehr Zeilen, Zusammenführen = mehr Spalten.',
              pitfall: 'Der von Power Query automatisch erzeugte Schritt „Geänderter Typ“ direkt nach dem CSV-Import verschluckt oft US-Dezimalpunkte — lösche ihn zuerst und setze Typen bewusst mit Gebietsschema!',
              check: {
                type: 'gap',
                prompt: 'Welche Power-Query-Operation verknüpft eine Verkaufstabelle über `KundenID` mit einer Kundentabelle, um die Spalte `Land` anzuhängen? Abfragen ___.',
                answer: ['zusammenführen', 'merge'],
                options: ['zusammenführen', 'anfügen', 'entpivotieren', 'transponieren'],
                why: '`Abfragen zusammenführen` (Merge) entspricht einem Join / `XVERWEIS` über eine gemeinsame Schlüsselspalte.',
              },
            },
          ],
          example: {
            problem: 'Im Ordner `C:\\Reports\\Monate\\` liegen monatliche US-Shop-CSVs (`Date`, `Product`, `Amount_USD` mit Dezimalpunkt `19.95`). Baue die vollständige Power-Query-Pipeline für eine deutsche PivotTable.',
            steps: [
              'In Excel: `Daten → Daten abrufen → Aus Datei → Aus Ordner` → Ordner wählen → `Kombinieren und transformieren`.',
              'Automatischen Schritt „Geänderter Typ“ prüfen/entfernen, damit US-Punkte nicht zu Tausendern (`1995`) werden.',
              'Spalte `Amount_USD`: Rechtsklick auf Typ-Symbol → `Mit Gebietsschema…` → `Dezimalzahl` + `Englisch (USA)`. Ebenso `Date` mit `Datum` + `Englisch (USA)`.',
              'Textspalten trimmen (*Transformieren → Format → Kürzen*), dann `Start → Schließen & laden in… → PivotTable-Bericht`.',
            ],
            code: 'Quelle (Ordner CSV) → Kombinieren → Typ mit Gebietsschema (en-US) → Format Kürzen → Laden in PivotTable',
            answer: 'Ab nächsten Monat wirfst du nur die neue CSV in den Ordner und klickst auf „Alle aktualisieren“ — fertig in 3 Sekunden!',
            checkpoint: {
              afterStep: 1,
              question: 'Warum entfernen wir vor „Mit Gebietsschema“ zuerst einen automatisch generierten Schritt „Geänderter Typ“?',
              options: [
                'Weil der automatische Schritt `19.95` bereits im deutschen System-Format fehlinterpretiert und zerstört haben kann',
                'Weil Power Query pro Tabelle nur einen Typ-Schritt erlaubt',
                'Weil danach alle Spalten automatisch entpivotiert werden',
              ],
              correct: 0,
              explain: 'Ist `19.95` erst einmal zu `1995` oder einem Fehler konvertiert, kann ein späterer Schritt den verlorenen Dezimalpunkt nicht mehr retten!',
            },
            whatIf: {
              question: 'Was wäre, wenn du zusätzlich eine lokale Preis-Rabatt-Tabelle aus einem Excel-Blatt dazuspielen willst?',
              answer: 'Lade die Rabatt-Tabelle als „Nur Verbindung“ in Power Query und nutze `Start → Abfragen zusammenführen` (Left Outer Join über `Product`), um den Rabatt direkt in die Pipeline einzubauen!',
            },
          },
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Bringe die Schritte einer sauberen Power-Query-ETL-Pipeline für einen Ordner voller US-CSVs im Breitformat in die sinnvollste Reihenfolge.',
              items: [
                'Datenquelle verbinden (`Aus Ordner → Kombinieren & transformieren`)',
                'Feste Schlüsselspalten markieren und „Andere Spalten entpivotieren“ ausführen',
                'Zahlen- und Datums-Spalten per „Mit Gebietsschema (Englisch USA)“ sauber typisieren',
                'Über `Schließen & laden in…` direkt in eine PivotTable (oder Tabelle) laden',
              ],
              hints: ['Erst laden/kombinieren, dann Struktur umformen (Unpivot), dann Datentypen sauber setzen, zuletzt ins Ziel laden.'],
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jede Aufgabe dem passenden Power-Query-Werkzeug zu.',
              groups: ['Entpivotieren (Unpivot)', 'Anfügen (Append)', 'Zusammenführen (Merge)', 'Mit Gebietsschema (Locale)'],
              items: [
                { text: '12 Spalten `Jan`..`Dez` in zwei Spalten `Monat` und `Umsatz` umwandeln', group: 0 },
                { text: 'Tabellen `Verkauf_2024` und `Verkauf_2025` mit identischen Spalten untereinander stapeln', group: 1 },
                { text: 'Über `KundenID` die Spalten `Land` und `Segment` aus einer Stammdatentabelle ergänzen', group: 2 },
                { text: 'US-Beträge (`1,250.75`) und US-Daten (`12/31/2025`) im deutschen Excel fehlerfrei einlesen', group: 3 },
                { text: 'Vier Quartals-Exports zu einer einzigen langen Jahrestabelle vereinen', group: 1 },
              ],
              hints: ['Spalten zu Zeilen = Unpivot; mehr Zeilen = Append; mehr Spalten per ID = Merge; Punkt/Komma-Sprache = Locale.'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Nach dem Import einer englischen Shop-CSV (`Price = "12.50"`) zeigt die Power-Query-Ausgabe im deutschen Excel plötzlich `1250` statt `12,50`! Finde die fehlerhafte Stelle.',
              steps: [
                'Die CSV wird über `Daten → Aus Text/CSV` im deutschen Excel geöffnet.',
                'Power Query erkennt automatisch Text und führt den Standard-Schritt `Geänderter Typ (Dezimalzahl)` im deutschen Gebietsschema aus.',
                'Im deutschen Gebietsschema wird der Punkt `.` in `"12.50"` als Tausendertrennzeichen entfernt → Ergebnis `1250`.',
                'Die fertige Tabelle wird in eine PivotTable geladen und meldet 100-fach überhöhte Umsätze.',
              ],
              errorIndex: 1,
              fixes: [
                'Automatischen Schritt `Geänderter Typ` löschen und die Spalte über *Mit Gebietsschema → Dezimalzahl → Englisch (USA)* umwandeln',
                'Die Spalte in Excel am Ende einfach durch 100 teilen (funktioniert bei `12.5` statt `12.50` aber falsch!)',
                'Die Spalte entpivotieren',
              ],
              correctFix: 0,
              hints: ['Warum ist einfaches „durch 100 teilen“ gefährlich, während „Mit Gebietsschema“ exakt bleibt?'],
              explain: 'Bei `12.5` (nur 1 Nachkommastelle) würde `/100` zu `1,25`! Nur *Mit Gebietsschema → Englisch (USA)* parst alle Zahlen sauber.',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Qualitätskontrolle nach dem Power-Query-Import: Prüfe die bereinigten Belege durch Berechnung von **Netto** (`D2:D4 = Brutto - Rabatt`), **MwSt** (`E2:E4 = Netto * $B$7`), **Endbetrag** (`F2:F4`), den **Summen** (`D5:F5`) sowie dem **Kontroll-Check** (`F6 = F5 - (D5 + E5)`, muss exakt `0` ergeben!).',
              rows: [
                ['Beleg', 'Brutto', 'Rabatt', 'Netto', 'MwSt', 'Gesamt'],
                ['R-201', '1000', '100', '', '', ''],
                ['R-202', '1500', '150', '', '', ''],
                ['R-203', '800', '50', '', '', ''],
                ['Summe', '', '', '', '', ''],
                ['Check', '', '', '', '', ''],
                ['MwSt-Satz', '19%', '', '', '', ''],
              ],
              expect: {
                D2: '=B2-C2',
                D3: '=B3-C3',
                D4: '=B4-C4',
                E2: '=D2*$B$7',
                E3: '=D3*$B$7',
                E4: '=D4*$B$7',
                F2: '=D2+E2',
                F3: '=D3+E3',
                F4: '=D4+E4',
                D5: '=SUMME(D2:D4)',
                E5: '=SUMME(E2:E4)',
                F5: '=SUMME(F2:F4)',
                F6: '=F5-(D5+E5)',
              },
              hints: [
                'Netto `D2`: `=B2-C2`; MwSt `E2`: `=D2*$B$7` (`B7` enthält `19%`); Gesamt `F2`: `=D2+E2`.',
                'Summen `D5:F5` mit `=SUMME(...)`; Check `F6`: `=F5-(D5+E5)` muss `0` ergeben.',
              ],
              explain: 'Netto-Summe `3.000` + MwSt-Summe `570` = `3.570` Gesamt; der Audit-Check `F6 = 0` bestätigt die Integrität des Imports!',
            },
            {
              type: 'connect',
              level: 3,
              prompt: 'Verbinde jedes typische Rohdaten-Problem aus dem Büroalltag mit der exakt passenden Power-Query-Lösung.',
              nodes: [
                { id: 'p1', label: '12 Monats-CSVs in einem Ordner', role: 'Problem' },
                { id: 'p2', label: 'Spalten Jan | Feb | Mär nebeneinander', role: 'Problem' },
                { id: 'p3', label: 'Zelle enthält "Müller, Anna"', role: 'Problem' },
                { id: 'p4', label: 'US-Zahlen 19.95 im deutschen Excel', role: 'Problem' },
                { id: 's1', label: 'Aus Ordner kombinieren', role: 'Lösung' },
                { id: 's2', label: 'Andere Spalten entpivotieren', role: 'Lösung' },
                { id: 's3', label: 'Spalte nach Trennzeichen teilen', role: 'Lösung' },
                { id: 's4', label: 'Datentyp mit Gebietsschema (en-US)', role: 'Lösung' },
              ],
              edgeKinds: [{ id: 'fix', label: 'löst man mit', tone: 'blue' }],
              expected: [
                { from: 'p1', to: 's1', kind: 'fix' },
                { from: 'p2', to: 's2', kind: 'fix' },
                { from: 'p3', to: 's3', kind: 'fix' },
                { from: 'p4', to: 's4', kind: 'fix' },
              ],
              hints: ['Ordner → Kombinieren; Monats-Spalten → Unpivot; Komma-Text → Teilen; Dezimalpunkt → Gebietsschema.'],
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 20 ---------- */
      {
        id: 'sexc-l20',
        title: 'Visualisierung & Diagramm-Design',
        goal: 'Für jede analytische Aussage den idealen Diagrammtyp (Säule, Linie, Wasserfall, Streudiagramm) wählen, das Daten-Tinte-Verhältnis konsequent optimieren und manipulierte Achsen sofort entlarven.',
        set: makeSet('sexc-l20-set', now, {
          kind: 'software',
          topic: 'Diagrammtypen, Daten-Tinte-Verhältnis & Achsen-Checks',
          intro: 'Ein schlechtes 3D-Tortendiagramm verwirrt oder täuscht; ein klares, reduziertes Management-Diagramm vermittelt die Kernaussage in drei Sekunden.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Chart-Makeover vor der Vorstandspräsentation',
            role: 'Data Visualization Specialist',
            setting: 'Eine Präsentation enthält ein 3D-Kreisdiagramm mit 9 Segmenten und ein Säulendiagramm, dessen Y-Achse bei 95 Mio. € beginnt und 2 % Wachstum wie eine Verdreifachung aussehen lässt.',
            goal: 'Den richtigen Diagrammtyp für jede Botschaft wählen, das Daten-Tinte-Verhältnis maximieren, eine Wasserfall-Brücke (Umsatz → EBIT) im Live-Sheet berechnen und Achsen-Tricks entlarven.',
          },
          glossary: [
            { term: 'Wasserfalldiagramm (Brücke)', def: 'Zeigt schrittweise, wie sich ein Startwert (z. B. Umsatz) durch positive und negative Effekte (Material, Personal, Marketing) zu einem Endwert (EBIT) verändert.' },
            { term: 'Daten-Tinte-Verhältnis (Tufte)', def: 'Anteil der visuellen Elemente („Tinte“), die echte Daten transportieren — überflüssige 3D-Effekte, dicke Gitterlinien, Rahmen und doppelte Beschriftungen werden gestrichen.' },
            { term: 'Abgeschnittene Y-Achse', def: 'Häufigste Täuschung in Säulendiagrammen: Beginnt die Y-Achse nicht bei `0`, stimmt das Längenverhältnis der Säulen nicht mehr mit dem Zahlenverhältnis überein!' },
            { term: 'Streudiagramm (XY-Punkt)', def: 'Stellt zwei metrische Variablen gegeneinander dar, um Zusammenhänge (Korrelation), Cluster und Ausreißer sichtbar zu machen.' },
          ],
          commands: [
            { cmd: 'Alt+F1', shortcut: 'Alt+F1', where: 'Markierte Tabelle', desc: 'Erstellt sofort ein eingebettetes Standard-Diagramm auf dem aktuellen Blatt' },
            { cmd: 'F11', shortcut: 'F11', where: 'Markierte Tabelle', desc: 'Erstellt ein großes Diagramm auf einem eigenen Diagrammblatt' },
            { cmd: 'Achse formatieren → Grenzen → Minimum: 0', where: 'Y-Achse Rechtsklick', desc: 'Stellt bei Säulen- und Balkendiagrammen ehrliche Proportionen sicher' },
            { cmd: 'Wasserfall → Als Summe festlegen', where: 'Rechtsklick auf Datenpunkt', desc: 'Verankert Zwischensummen (`Rohertrag`, `EBIT`) ab der Nulllinie' },
          ],
          hook: {
            title: 'Erst schätzen: Wie viel größer wirkt die Säule bei abgeschnittener Y-Achse?',
            text: 'Der Umsatz steigt von **96 Mio. €** (2024) auf **98 Mio. €** (2025) — echte Steigerung: knapp **+2,1 %**. Jemand setzt das Y-Achsen-Minimum auf **95 Mio. €**. Wie viel mal höher erscheint die 2025-Säule optisch als die 2024-Säule?',
            analogy: 'Wie zwei Menschen mit `1,96 m` und `1,98 m` Körpergröße, bei denen du alles unter `1,95 m` wegschneidest — plötzlich wirkt der eine dreimal so groß wie der andere!',
            check: {
              type: 'choice',
              q: 'Wie groß ist das optische Höhenverhältnis der beiden Säulen (`98 − 95 = 3` vs. `96 − 95 = 1`) bei einer Y-Achse ab `95 Mio. €`?',
              options: ['**3-mal so hoch** (+200 % optisch statt real +2,1 %!)', 'Exakt 2,1 % höher', 'Halb so hoch'],
              correct: 0,
              why: 'Säulen codieren Werte über ihre **Länge ab der Nulllinie**! Schneidest du die Nulllinie ab, fälschst du die visuelle Botschaft massiv.',
            },
          },
          figures: [
            {
              caption: 'Entscheidungsbaum für den idealen Diagrammtyp in Business-Berichten.',
              diagram: {
                type: 'decision',
                title: 'Welcher Diagrammtyp passt zu deiner Botschaft?',
                question: 'Zeigst du einen Verlauf über die Zeit (Monate, Jahre)?',
                yes: 'Liniendiagramm (bei wenigen Zeitpunkten auch Säulen)',
                no: {
                  question: 'Erklärst du eine Brücke von Start- zu Endwert (z. B. Umsatz → EBIT)?',
                  yes: 'Wasserfalldiagramm (Zwischensummen als Summe markieren!)',
                  no: 'Balken/Säulen (Kategorien) oder XY-Streudiagramm (2 Kennzahlen)',
                },
              },
            },
            {
              caption: 'Hohes Daten-Tinte-Verhältnis statt Chart-Junk: Was ein professionelles Board-Chart auszeichnet.',
              diagram: {
                type: 'compare',
                title: 'Chart-Junk vs. Executive-Design',
                columns: [
                  {
                    title: 'Vermeiden (Chart-Junk)',
                    items: [
                      '3D-Torten mit 8+ bunten Segmenten',
                      'Abgeschnittene Y-Achse bei Säulen',
                      'Doppelte Y-Achsen ohne klaren Grund',
                      'Dicke Gitterlinien & bunte Regenbogenfarben',
                    ],
                  },
                  {
                    title: 'Best Practice (Executive)',
                    items: [
                      'Aussage-Titel („EBIT steigt um 18 %“)',
                      'Fokusfarbe für Kernwert, Rest dezent grau',
                      'Direkte Beschriftung statt Legenden-Pingpong',
                      'Y-Achse bei 0 für ehrliche Säulenlängen',
                    ],
                  },
                ],
              },
            },
          ],
          bites: [
            {
              title: 'Der richtige Diagrammtyp: Säule, Balken, Linie, Wasserfall & XY-Streu',
              text: 'Die Wahl des Diagrammtyps folgt streng der **Fragestellung**: (1) **Säule / Balken** vergleicht diskrete Kategorien (bei langen Kategorienamen immer waagerechte **Balken**, damit niemand den Kopf schief legen muss!). (2) **Liniendiagramm** zeigt Trends über kontinuierliche Zeitreihen. (3) **Wasserfalldiagramm** visualisiert Brückenrechnungen (`Umsatz − Material − Personal = EBIT` — wichtig: Zwischensummen per *Rechtsklick → Als Summe festlegen* verankern!). (4) **Streudiagramm (XY)** zeigt Zusammenhänge zwischen zwei metrischen Variablen (z. B. Preis vs. Absatz). **Und Kreis-/Tortendiagramme?** Nur bei maximal 2–4 Anteilen, die 100 % ergeben — niemals in 3D, weil Perspektive vordere Stücke künstlich aufbläht!',
              analogy: 'Ein Wasserfalldiagramm ist wie eine Treppe, auf der du genau siehst, welche Stufe dich hochbringt und welche dich nach unten zieht.',
              takeaway: 'Kategorien → Balken/Säulen; Zeitverlauf → Linie; Brücke Start→Ende → Wasserfall; Zusammenhang 2er Zahlen → XY-Streudiagramm; 3D-Torten → Tabu.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du willst zeigen, wie sich der Jahresumsatz (`50.000 €`) durch Materialkosten (`-20.000 €`), Personal (`-14.000 €`) und Marketing (`-6.000 €`) zum EBIT (`10.000 €`) abbaut. Welcher Diagrammtyp ist ideal?',
                options: ['Wasserfalldiagramm (mit `Umsatz` und `EBIT` als Summe festgelegt)', '3D-Kreisdiagramm', 'XY-Streudiagramm'],
                correct: 0,
                why: 'Genau für solche Gewinn- oder Abweichungsbrücken („Bridge“) wurde das Wasserfalldiagramm geschaffen!',
              },
            },
            {
              title: 'Daten-Tinte-Verhältnis & visuelles Storytelling (Fokusfarbe + Aussage-Titel)',
              text: 'Der Informationsdesigner Edward Tufte prägte das **Daten-Tinte-Verhältnis**: Möglichst viel sichtbare „Tinte“ soll echte Daten tragen, möglichst wenig reine Dekoration sein! Konkret für Excel: (1) **Entrümple** dunkle Gitterlinien, Diagrammrahmen, Schatten und 3D-Effekte. (2) **Direkt beschriften**: Schreibst du die Werte direkt auf die Säulen, kannst du oft die gesamte Y-Achse ausblenden — und eine direkte Serienbeschriftung am Linienende spart nerviges Legenden-Suchen. (3) **Grau + 1 Fokusfarbe**: Färbe alle Vergleichswerte dezent grau und nur deine Kernaussage kräftig farbig. (4) **Aussage-Titel** statt Thema: Statt „Umsatz 2025“ lieber „Q4-Umsatz übertrifft Plan um +14 %“!',
              analogy: 'Wenn jeder Satz im Buch gelb markiert ist, sticht nichts mehr hervor — erst das ruhige Grau lässt die eine wichtige Zahl leuchten.',
              takeaway: 'Entrümple Chart-Junk, nutze Grau + 1 Fokusfarbe, beschrifte direkt und formuliere die Kernaussage direkt im Diagrammtitel.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Ein professionelles Management-Diagramm sollte für jede Säule eine andere grelle Regenbogenfarbe verwenden, damit es abwechslungsreich wirkt.',
                answer: false,
                why: 'Im Gegenteil! Bunte Regenbogenfarben erzeugen unnötige visuelle Unruhe — Grau als Basis plus eine einzige Akzentfarbe lenkt den Blick gezielt auf die Kernaussage.',
              },
            },
            {
              title: 'Lügen mit Achsen & Diagrammen sicher entlarven',
              text: 'Drei klassische Täuschungstricks musst du sowohl beim Bauen vermeiden als auch beim Lesen fremder Folien sofort erkennen: (1) **Abgeschnittene Y-Achse bei Säulen/Balken**: Weil unser Gehirn Säulen*längen* vergleicht, verzerrt ein Startwert über `0` jedes Verhältnis (bei Liniendiagrammen mit engen Schwankungen wie Aktienkursen oder Körpertemperatur darf man dagegen zoomen — mit klarer Achsenmarkierung!). (2) **Doppelte Y-Achsen (Sekundärachse)**: Durch geschicktes Skalieren zweier Achsen lassen sich völlig unabhängige Kurven optisch deckungsgleich kreuzen (Scheinkorrelation!) — besser zwei kleine Charts übereinander („Small Multiples“). (3) **3D-Perspektive**: Verzerrt Flächen und Höhen und erschwert genaues Ablesen.',
              analogy: 'Eine abgeschnittene Säulen-Achse ist wie eine Lupe, die nur den oberen Rand zweier Türme zeigt — man verliert jedes Gefühl für die echte Gesamthöhe.',
              takeaway: 'Säulen und Balken starten immer bei `0`; doppelte Y-Achsen und 3D-Effekte vermeiden und lieber mit Small Multiples sauber trennen.',
              contrast: {
                myth: 'Bei Liniendiagrammen muss die Y-Achse genauso zwingend bei 0 starten wie bei Säulendiagrammen.',
                reality: 'Säulen codieren über **Fläche/Länge ab 0** → Nullpunkt ist Pflicht! Liniendiagramme codieren über **Position & Steigung** → bei Werten wie `36,5 °C` bis `39,5 °C` wäre eine Achse ab `0 °C` sogar unlesbar.',
                why: 'Entscheidend ist die visuelle Kodierung: Längen (Säule/Balken) brauchen 0; Positionen (Linie/Streu) dürfen sinnvoll skaliert sein.',
              },
              check: {
                type: 'choice',
                q: 'Warum sind **doppelte Y-Achsen** (links Umsatz in Mio., rechts Marge in %) in Management-Präsentationen oft problematisch?',
                options: [
                  'Weil sich Kreuzungspunkte und optische Steigungen durch willkürliche Achsenskalierung beliebig manipulieren lassen',
                  'Weil Excel keine Sekundärachsen unterstützt',
                  'Weil sie automatisch die Nulllinie entfernen',
                ],
                correct: 0,
                why: 'Je nach gewählter Skala kann dieselbe Marge plötzlich über oder unter der Umsatzlinie liegen — zwei gestapelte Diagramme („Small Multiples“) sind fast immer klarer!',
              },
            },
          ],
          example: {
            problem: 'Bereite eine GuV-Überleitung (`Umsatz 50.000 €`, `Material -20.000 €`, `Personal -14.000 €`, `Marketing -6.000 €`) sauber für ein Excel-Wasserfalldiagramm auf und optimiere das Layout.',
            steps: [
              'Tabellenstruktur anlegen: Kosten als **negative** Zahlen eintragen, Zwischensumme `Rohertrag = 30.000 €` und Endsumme `EBIT = 10.000 €` als positive Summenzeilen.',
              'Diagramm einfügen: `Einfügen → Wasserfalldiagramm`.',
              'Auf die Balken `Umsatz`, `Rohertrag` und `EBIT` einzeln doppelklicken → *Datenpunkt formatieren → **Als Summe festlegen*** (sonst schweben sie falsch in der Luft!).',
              'Feinschliff: Gitterlinien löschen, direkte Datenbeschriftungen aktivieren, einheitliche Farbgebung (Summe dunkelblau, Kosten dezent rot/grau), Aussage-Titel: „20 % EBIT-Marge trotz 40 % Materialquote“.',
            ],
            code: 'Wasserfall: Umsatz (Summe: 50k) → Material (-20k) → Rohertrag (Summe: 30k) → Personal (-14k) → Marketing (-6k) → EBIT (Summe: 10k)',
            answer: 'Das Management erkennt in 3 Sekunden, wo genau 80 % des Umsatzes abfließen und dass 20 % EBIT übrig bleiben.',
            checkpoint: {
              afterStep: 2,
              question: 'Was passiert im Excel-Wasserfalldiagramm, wenn du vergisst, `Rohertrag` und `EBIT` als „Summe festzulegen“?',
              options: [
                'Excel addiert sie fälschlich oben auf die laufende Treppe drauf, statt sie ab der Nulllinie als Zwischen-/Endsumme zu verankern!',
                'Excel blendet beide Balken automatisch aus',
                'Das Diagramm wandelt sich in ein Liniendiagramm um',
              ],
              correct: 0,
              explain: 'Ohne „Als Summe festlegen“ hält Excel `Rohertrag (30k)` für einen weiteren +30k-Zuwachs und hebt das Diagramm auf 60k statt 30k!',
            },
            whatIf: {
              question: 'Wie vergleichst du 12 Produktkategorien mit langen deutschen Namen wie „Industrie-Antriebstechnik“ sauber?',
              answer: 'Nutze ein **waagerechtes Balkendiagramm**, absteigend nach Umsatz sortiert, alle Balken grau und nur den Top-Wachstumstreiber in Akzentfarbe!',
            },
          },
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Analyse-Frage dem geeignetsten Diagrammtyp zu.',
              groups: ['Balken / Säulen', 'Liniendiagramm', 'Wasserfalldiagramm', 'XY-Streudiagramm'],
              items: [
                { text: 'Umsatzvergleich der 8 umsatzstärksten Produktkategorien (lange Namen)', group: 0 },
                { text: 'Monatlicher Besucher-Trend über die letzten 24 Monate', group: 1 },
                { text: 'Überleitung vom Bruttoumsatz über Kostenblöcke bis zum Netto-EBIT', group: 2 },
                { text: 'Zusammenhang zwischen Werbeausgaben (€) und Neukunden je Filiale', group: 3 },
                { text: 'Plan-Ist-Abweichungsbrücke (Plan → Preiseffekt → Mengeneffekt → Ist)', group: 2 },
              ],
              hints: ['Kategorien = Balken; Zeit = Linie; Start-zu-Ende-Brücke = Wasserfall; 2 metrische Achsen = Streudiagramm.'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Eine Vertriebsfolie behauptet „Kundenzufriedenheit explodiert!“, obwohl der Wert nur von `4,4` auf `4,6` (von 5,0 Punkten) stieg. Finde den Manipulationsfehler im Diagramm-Setup!',
              steps: [
                'Datenbasis: `2024: 4,4 Punkte`, `2025: 4,6 Punkte` (+4,5 % Anstieg).',
                'Als Diagrammtyp wird ein klassisches Säulendiagramm gewählt.',
                'Unter *Achse formatieren* wird das Y-Achsen-Minimum auf `4,3` und Maximum auf `4,7` gesetzt.',
                'Die 2025-Säule wirkt dreimal so hoch wie die 2024-Säule.',
              ],
              errorIndex: 2,
              fixes: [
                'Die Y-Achse des Säulendiagramms zwingend bei `0` starten lassen (oder die volle Skala `0` bis `5` zeigen)',
                'Das Säulendiagramm in 3D darstellen',
                'Eine zweite Y-Achse rechts ergänzen',
              ],
              correctFix: 0,
              hints: ['Welche Grundregel gilt bei Säulendiagrammen für das Minimum der Y-Achse?'],
              explain: 'Säulen werden nach ihrer Gesamtlänge beurteilt — ein Minimum über `0` verzerrt `+4,5 %` visuell zu `+200 %`!',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Erstelle die Rechenbasis für ein **Wasserfall-Brückendiagramm (Umsatz → EBIT)**: Berechne den **Rohertrag** (`B4 = B2+B3`), das **EBIT** (`B7 = B4+B5+B6`) sowie für jede Zeile den **Anteil am Umsatz** (`C2:C7` mit absolutem Bezug `$B$2`).',
              rows: [
                ['Posten', 'Betrag', '% Umsatz'],
                ['Umsatz', '50000', ''],
                ['Materialkosten', '-20000', ''],
                ['Rohertrag', '', ''],
                ['Personalkosten', '-14000', ''],
                ['Marketing', '-6000', ''],
                ['EBIT', '', ''],
              ],
              expect: {
                B4: '=B2+B3',
                B7: '=B4+B5+B6',
                C2: '=B2/$B$2',
                C3: '=B3/$B$2',
                C4: '=B4/$B$2',
                C5: '=B5/$B$2',
                C6: '=B6/$B$2',
                C7: '=B7/$B$2',
              },
              hints: [
                'Da Kosten negativ eingetragen sind, addierst du schlicht: `B4` = `=B2+B3`, `B7` = `=B4+B5+B6`.',
                'Anteil am Umsatz in `C2`: `=B2/$B$2` (und bis `C7` herunterziehen).',
              ],
              explain: 'Umsatz `50.000` (`100 %`) − Material `20.000` (`-40 %`) = Rohertrag `30.000` (`60 %`) − Personal `14.000` − Marketing `6.000` = EBIT `10.000` (`20 %`).',
            },
            {
              type: 'multi',
              afterBite: 1,
              level: 2,
              prompt: 'Welche Maßnahmen erhöhen das **Daten-Tinte-Verhältnis** und die Klarheit eines Management-Diagramms? (Wähle alle richtigen)',
              options: [
                '3D-Effekte, Schatten und dicke schwarze Gitterlinien entfernen.',
                'Alle Vergleichskategorien dezent grau färben und nur die Kernaussage mit einer Fokusfarbe betonen.',
                'Die wichtigste Erkenntnis direkt als Aussage-Titel über das Diagramm schreiben.',
                'Möglichst viele bunte Farben, Rahmen und eine Sekundärachse kombinieren, damit jede Folie beeindruckt.',
              ],
              correct: [0, 1, 2],
              hints: ['Weniger Dekoration = mehr Blick auf die Daten (Edward Tufte)!'],
            },
            {
              type: 'case',
              level: 3,
              facts: 'Vor einem Quartalsreview zeigt dir ein Teammitglied seinen Excel-Report: (1) Ein 3D-Kreisdiagramm mit 9 Produktlinien in 9 Regenbogenfarben, um Marktanteile zu vergleichen; (2) ein Säulendiagramm für die Quartalsumsätze `48, 49, 50, 51 Mio. €` mit Y-Achse von `47` bis `52 Mio. €`; (3) darüber der Titel „Diagramm 1“. ',
              question: 'Benenne alle drei gestalterischen bzw. statistischen Schwächen und beschreibe konkret, wie du beide Grafiken für den Vorstand neu aufbaust.',
              rubric: [
                { criterion: 'Kritik am 3D-Kreisdiagramm (zu viele Segmente, perspektivische Verzerrung) + Ersatz durch sortiertes waagerechtes Balkendiagramm', points: 3 },
                { criterion: 'Entlarvung der abgeschnittenen Y-Achse (`47–52`) bei Säulen + Korrektur auf Nullpunkt `0` (oder ehrliche Linie mit klarer Skala)', points: 3 },
                { criterion: 'Verbesserung des Daten-Tinte-Verhältnisses (Grau + Fokusfarbe, direkte Datenbeschriftung, Gitterlinien reduzieren)', points: 2 },
                { criterion: 'Ersetzen von „Diagramm 1“ durch einen konkreten Aussage-Titel mit Kernaussage', points: 2 },
              ],
              solution: '1. **3D-Kreisdiagramm ersetzen:** 9 Segmente in 3D verzerren Flächen und sind kaum vergleichbar. Besser: ein absteigend sortiertes **waagerechtes Balkendiagramm** mit direkten Prozent-Beschriftungen, Balken dezent grau und nur die Fokus-Produktlinie farbig markiert.\n2. **Abgeschnittene Y-Achse korrigieren:** Die Y-Achse ab `47 Mio. €` lässt `+6 %` Jahreswachstum wie eine Vervierfachung wirken. Bei Säulen zwingend **Minimum = 0** setzen (alternativ bei Fokus auf Fein-Dynamik ein **Liniendiagramm** mit deutlich beschrifteter Skala).\n3. **Daten-Tinte & Titel:** Gitterlinien und Rahmen entfernen, Legende durch direkte Beschriftung ersetzen und „Diagramm 1“ durch einen Aussage-Titel wie „Stabiles Wachstum: Umsatz steigt um +6,3 % auf 51 Mio. €“ ersetzen.',
              hints: [
                'Denke an 3D-Verzerrung, Nullpunkt-Regel bei Säulen, Fokusfarbe und Aussage-Titel!',
              ],
            },
          ],
          bossIndex: 4,
        }),
      },
    ],
    test: makeSet('sexc-st5-test', now, {
      kind: 'software',
      topic: 'Stufentest Stufe 5: PivotTables, Power Query & Visualisierung',
      intro: 'Prüfe in 5 kompakten Praxisaufgaben dein Wissen zu PivotTables, berechneten Feldern, Power Query (Unpivot & Locale), Diagramm-Design und Plan-Ist-Abweichungen!',
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jede Funktion dem richtigen Analyse-Baustein zu.',
          groups: ['PivotTable', 'Power Query', 'Diagramm-Design'],
          items: [
            { text: 'Datenschnitt (Slicer) über Berichtsverbindungen an zwei Berichte koppeln', group: 0 },
            { text: 'Monats-Spalten per „Andere Spalten entpivotieren“ ins Langformat drehen', group: 1 },
            { text: 'Bei Säulendiagrammen das Y-Achsen-Minimum zwingend bei `0` belassen', group: 2 },
            { text: 'US-CSV-Dezimalpunkte per „Mit Gebietsschema (Englisch USA)“ einlesen', group: 1 },
            { text: 'Zwischensummen im Wasserfalldiagramm „Als Summe festlegen“', group: 2 },
          ],
          hints: ['Interaktive Kreuztabelle = Pivot; ETL-Aufbereitung = Power Query; visuelle Darstellung = Diagramm-Design.'],
        },
        {
          type: 'spotError',
          prompt: 'Warum liefert dieses berechnete Pivot-Feld komplett falsche Umsatzzahlen?',
          steps: [
            'Rohdaten enthalten `Stückzahl` und `Stückpreis` für 500 Bestellungen.',
            'In der PivotTable wird `Gesamtumsatz = Stückzahl * Stückpreis` als berechnetes Feld angelegt.',
            'Excel rechnet `SUM(Stückzahl) * SUM(Stückpreis)` statt der Summe der Einzelumsätze.',
          ],
          errorIndex: 1,
          fixes: [
            'Die Multiplikation `=[@Stückzahl]*[@Stückpreis]` als Spalte in der Quelltabelle anlegen und erst danach in der PivotTable summieren',
            'In der PivotTable „Werte anzeigen als → Laufende Summe“ einschalten',
            'Die PivotTable mit `Alt+F5` zweimal aktualisieren',
          ],
          correctFix: 0,
          hints: ['Berechnete Felder summieren zuerst und rechnen danach!'],
        },
        {
          type: 'sheet',
          prompt: 'Stufentest Budget-Abweichung: Berechne pro Bereich die **absolute Abweichung** (`D2:D4 = Ist - Plan`), die **prozentuale Abweichung** (`E2:E4 = Abw. € / Plan`) sowie die komplette **Gesamtzeile** (`B5:E5`, mit echter gewichteter Gesamt-Abweichung in `E5`!).',
          rows: [
            ['Bereich', 'Plan', 'Ist', 'Abw. €', 'Abw. %'],
            ['Vertrieb', '40000', '44000', '', ''],
            ['Online', '25000', '22500', '', ''],
            ['Partner', '15000', '16500', '', ''],
            ['Gesamt', '', '', '', ''],
          ],
          expect: {
            D2: '=C2-B2',
            D3: '=C3-B3',
            D4: '=C4-B4',
            E2: '=D2/B2',
            E3: '=D3/B3',
            E4: '=D4/B4',
            B5: '=SUMME(B2:B4)',
            C5: '=SUMME(C2:C4)',
            D5: '=C5-B5',
            E5: '=D5/B5',
          },
          hints: [
            'Abweichung absolut in `D2`: `=C2-B2` (`Ist - Plan`); prozentual in `E2`: `=D2/B2`.',
            'In Zeile 5: `B5` & `C5` mit `=SUMME(...)`, `D5` = `=C5-B5` (oder `=SUMME(D2:D4)`), `E5` = `=D5/B5` (`+3,75 %`).',
          ],
          explain: 'Gesamt-Plan `80.000`, Ist `83.000`, Abweichung `+3.000 €` (`+3,75 %`).',
        },
        {
          type: 'order',
          prompt: 'Bringe die Schritte für ein reproduzierbares Monats-Reporting (Power Query → Pivot → Chart) in die optimale Reihenfolge.',
          items: [
            'CSV-Ordner per Power Query verbinden, Gebietsschema setzen und Monats-Spalten entpivotieren',
            'Bereinigte Abfrage über „Schließen & laden in…“ an eine PivotTable übergeben',
            'Gewichtete Kennzahlen (berechnetes Feld) und Datenschnitte (Slicer) ergänzen',
            'Ein reduziertes Diagramm mit ehrlicher 0-Achse und Aussage-Titel auf dem Berichtsblatt platzieren',
          ],
          hints: ['ETL zuerst → Pivot-Analyse → Slicer/Kennzahlen → saubere Visualisierung.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu PivotTables, Power Query und Visualisierung stimmen? (Wähle alle richtigen)',
          options: [
            'Power Query verändert die ursprünglichen CSV-Quelldateien auf der Festplatte nicht.',
            'Nach Änderungen in den Rohdaten müssen PivotTables per `Alt+F5` (oder *Alle aktualisieren*) neu geladen werden.',
            'Im Wasserfalldiagramm müssen Zwischen- und Endsummen explizit „Als Summe festgelegt“ werden.',
            'Ein 3D-Kreisdiagramm mit 10 Segmenten hat das höchste Daten-Tinte-Verhältnis aller Diagrammtypen.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Sind 3D-Torten wirklich Vorbilder für klares Design?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 5: Vollautomatische Vertriebs-Pipeline (Power Query → Pivot → Board-Chart)',
      brief: 'Du übernimmst das monatliche Vertriebsreporting für einen DACH-Onlineshop. Du erhältst monatlich (a) einen Ordner mit englischen CSV-Exports (`OrderDate`, `SKU`, `Qty`, `UnitPrice_EUR` mit US-Dezimalpunkt) und (b) eine Planungs-Excel-Datei im Breitformat (`SKU | Jan | Feb | Mär … Dez`). Entwirf den kompletten End-to-End-Workflow von Power Query über die PivotTable bis zum Executive-Chart.',
      steps: [
        'Beschreibe die Power-Query-Schritte für beide Quellen: Ordner-Import + Gebietsschema (USA) + berechnete Spalte `Umsatz = Qty * UnitPrice` auf Zeilenebene sowie „Andere Spalten entpivotieren“ für die Breitformat-Planung.',
        'Begründe kurz, warum `Umsatz = Qty * UnitPrice` bereits in Power Query (bzw. Quelltabelle) berechnet wird, während `Plan-Abweichung % = (Ist - Plan) / Plan` als berechnetes Feld bzw. Measure sauber funktioniert.',
        'Skizziere den Aufbau deiner PivotTable (Zeilen, Spalten, Werte inkl. mindestens zwei „Werte anzeigen als“-Sichten und Datenschnitte) und nenne das Refresh-Vorgehen.',
        'Wähle für (a) den Plan-Ist-Verlauf über 12 Monate und (b) die Gewinnbrücke (Umsatz → EBIT) je den idealen Diagrammtyp inkl. 3 konkreter Design-Regeln (Daten-Tinte & Achsen).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Vollständige Power-Query-ETL (Ordner-Import, Gebietsschema en-US, Unpivot der Plan-Spalten, Hilfsabfrage „Nur Verbindung“)', points: 3 },
        { criterion: 'Korrekte fachliche Trennung zwischen Zeilen-Multiplikation (`Qty * UnitPrice`) und Summen-Quote (berechnetes Feld)', points: 3 },
        { criterion: 'Durchdachte Pivot-Struktur inkl. „Werte anzeigen als“, Slicer/Berichtsverbindungen und Refresh (`Strg+Alt+F5`)', points: 2 },
        { criterion: 'Treffende Diagrammwahl (Linie & Wasserfall) + konkrete Regeln zu Nullpunkt, Fokusfarbe und Aussage-Titel', points: 2 },
      ],
      starter: `1. Power-Query-Pipeline (Ist-CSVs & Plan-Breitformat):
- ...

2. Zeilenberechnung vs. Berechnetes Feld:
- ...

3. PivotTable, „Werte anzeigen als“, Slicer & Refresh:
- ...

4. Visualisierung & Design-Regeln:
- ...`,
      solution: `1. Power-Query-Pipeline:
- Ist-Daten: Daten → Aus Ordner → Kombinieren & transformieren; automatischen Schritt „Geänderter Typ“ prüfen/entfernen; UnitPrice_EUR & OrderDate über „Mit Gebietsschema → Englisch (USA)“ typisieren; benutzerdefinierte Spalte Umsatz = [Qty] * [UnitPrice_EUR] ergänzen.
- Plan-Daten: Datei laden → SKU markieren → „Andere Spalten entpivotieren“ (wandelt Jan..Dez automatisch ins Langformat SKU | Monat | Planumsatz um, auch für zukünftige Monate!).

2. Zeilenrechnung vs. Berechnetes Feld:
- Umsatz = Qty * UnitPrice muss zeilenweise in Power Query / Quelltabelle stehen, weil ein berechnetes Pivot-Feld SUM(Qty) * SUM(UnitPrice) rechnen würde (falsch!).
- Quoten wie Marge = Gewinn / Umsatz oder Abweichung % = (Ist - Plan) / Plan funktionieren als berechnetes Feld korrekt, weil Excel SUM(Zähler)/SUM(Nenner) gewichtet auswertet.

3. PivotTable & Refresh:
- Zeilen = Produktgruppe/SKU, Spalten = Monat (gruppiert), Werte = Summe(Umsatz) + zweite Kopie „Werte anzeigen als: % des Gesamtergebnisses“ + dritte Kopie „Laufende Summe in: Monat“ (YTD).
- Datenschnitt für Land/Jahr über „Berichtsverbindungen“ an alle Pivots koppeln; monatlicher Update-Prozess = neue CSV in den Ordner legen → 1 Klick „Alle aktualisieren“ (Strg+Alt+F5).

4. Visualisierung & Design:
- 12-Monats-Verlauf Plan vs. Ist: Liniendiagramm (Plan dezent grau gestrichelt, Ist in Fokusfarbe, direkte Endbeschriftung, Aussage-Titel).
- Gewinnbrücke Umsatz → EBIT: Wasserfalldiagramm (Umsatz, Rohertrag und EBIT „Als Summe festlegen“), keine 3D-Effekte, Gitterlinien entfernt, ehrliche Null-Achse bei allen Säulen/Balken.`,
    },
  };

  /* ============================================================================
     STUFE 6: FINANZMODELLE, SENSITIVITÄT & DASHBOARDS
     ============================================================================ */

  const s6: Stage = {
    id: 'sexc-st6',
    name: 'Stufe 6: Finanzmodelle, Sensitivität & Dashboards',
    goal: 'Investitionsrechnungen mit Zinseszins, Diskontierung, Kapitalwert (NBW) und IKV sicher berechnen, vollständige Kredit- und Tilgungspläne bauen, Was-wäre-wenn-Analysen (Zielwertsuche, 2D-Sensitivität mit gemischten $-Bezügen, Szenarien) erstellen und prüfbare Management-Dashboards nach IPO-Standard designen.',
    sheet: `# Excel Stufe 6 – Spickzettel: Finanzmodelle, Sensitivität & Dashboards

- **Zinseszins, Barwert & Investitionsrechnung:**
  - **Aufzinsen (Endkapital):** \`=Startkapital * (1 + $B$6)^Jahre\`
  - **Abzinsen (Barwert):** \`=Cashflow / (1 + $B$7)^t\` — ein Euro heute ist mehr wert als ein Euro in drei Jahren (Zeitwert des Geldes).
  - **Kapitalwert (NBW / NPV) — die berühmte Excel-Falle!** Excels \`NBW(Zins; CF1:CFn)\` zinst **ab Periode 1** ab! Die Anfangsinvestition \`I_0\` (negativ, in \`t = 0\`) gehört **immer AUSSERHALB** von \`NBW()\`: \`=NBW(r; B3:B6) + B2\` (NICHT \`=NBW(r; B2:B6)\`!).
  - **Entscheidungsregel:** Investition lohnt sich bei **\`NBW > 0\`** bzw. **Internem Zinsfuß \`IKV(B2:B6) > Kalkulationszins\`**.
- **Kredit- & Tilgungspläne:**
  - **Annuitätendarlehen:** Konstante Gesamtrate (\`=RMZ(Zins; Zzr; -Kredit)\`), dabei **sinkt** der Zinsanteil jede Periode und der Tilgungsanteil **steigt** entsprechend.
  - **Monatsraten-Falle:** Zins durch **12** teilen, Laufzeit mal **12** nehmen: \`=RMZ(6%/12; 10*12; -100000)\`!
  - **Ratendarlehen:** Konstante Tilgung (\`Kredit / Jahre\`), sinkender Zinsanteil → Gesamtrate sinkt jedes Jahr (insgesamt etwas weniger Zinsen als beim Annuitätendarlehen).
  - **Tilgungsplan-Zeile:** \`Zins = Anfang * $Zinssatz\`, \`Tilgung = Rate - Zins\`, \`Ende = Anfang - Tilgung\`, nächste Zeile \`Anfang = Vorperiode_Ende\`.
- **Was-wäre-wenn-Analyse & Sensitivität:**
  - **Zielwertsuche (Goal Seek):** Rechnet rückwärts — verändert *eine* Eingabezelle (z. B. Absatzmenge), bis die Zielformel einen Zielwert erreicht (z. B. Break-Even \`Gewinn = 0\`).
  - **1D-/2D-Sensitivität & gemischte \`$\`-Bezüge:** In einer 2D-Matrix (Zeilen = Preis in \`$A3\`, Spalten = Menge in \`B$2\`, fixe Annahmen in \`$B$7\`, \`$B$8\`) deckt **eine einzige Formel** \`=($A3-$B$7)*B$2-$B$8\` alle Zellen ab!
  - **Best / Base / Worst Case:** Zentraler Szenario-Schalter (\`1/2/3\`) mit \`=WAHL($B$1; Worst; Base; Best)\` oder \`INDEX\`.
- **Best Practices für Management-Dashboards (FAST / IPO):**
  - **IPO-Trennung:** **Inputs** (Annahmen) → **Processing** (Berechnung) → **Output** (Dashboard/Charts).
  - **Internationaler Farbcode:** **Blau** = harte Eingaben (Inputs), **Schwarz** = Formeln auf demselben Blatt, **Grün** = Verknüpfungen von anderen Blättern.
  - **Keine versteckten Hardcodes in Formeln:** Niemals \`=B2*1,19\`, sondern immer \`=B2*(1+$B$9)\`!
  - **Audit-Checkliste:** Kontrollsummen (Differenz muss exakt \`0\` sein!), einheitliche Formeln über alle Spalten, \`Strg+#\` (Formelansicht), *Spur zum Vorgänger/Nachfolger*, \`F9\` (Teilausdruck prüfen).`,
    lessons: [
      /* ---------- Lektion 21 ---------- */
      {
        id: 'sexc-l21',
        title: 'Zinseszins, Barwert & Investitionsrechnung',
        goal: 'Zinseszins und Diskontierung live im Tabellenblatt berechnen, die berüchtigte Excel-NBW()-Falle bei t=0 sicher vermeiden und Investitionen anhand von Kapitalwert (NBW) und Internem Zinsfuß (IKV) fundiert bewerten.',
        set: makeSet('sexc-l21-set', now, {
          kind: 'software',
          topic: 'Zinseszins, Barwert, Kapitalwert (NBW/NPV) & IKV (IRR)',
          intro: 'Lohnt sich eine neue Maschine für 10.000 €, die drei Jahre lang Cashflows abwirft? Erst durch Abzinsen (Barwert) und Kapitalwert (NBW) werden Zahlungen zu verschiedenen Zeitpunkten wirklich vergleichbar.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Go oder No-Go für die neue Produktionsanlage?',
            role: 'Corporate Finance Analyst',
            setting: 'Die Geschäftsleitung will 10.000 € investieren und rechnet simpel: „4.000 + 4.500 + 4.500 = 13.000 € → 3.000 € Gewinn!“ — ohne den Kalkulationszins von 10 % p.a. zu berücksichtigen.',
            goal: 'Zinseszins-Dynamik verstehen, jeden Cashflow im Live-Sheet auf heute abzinsen, den echten Kapitalwert (NBW) berechnen und die klassische Excel-NBW()-Falle umgehen.',
          },
          glossary: [
            { term: 'Zinseszins', def: 'Exponentielles Wachstum `K_n = K_0 · (1 + r)^t`, weil bereits verdiente Zinsen in den Folgeperioden selbst wieder mitverzinst werden.' },
            { term: 'Barwert (BW / PV)', def: 'Heutiger Wert einer zukünftigen Zahlung nach Abzinsung mit dem Kalkulationszins `r`: `BW = CF_t / (1 + r)^t`.' },
            { term: 'Kapitalwert (NBW / NPV)', def: 'Summe aller auf `t = 0` abgezinsten zukünftigen Cashflows abzüglich der heutigen Anfangsinvestition `I_0`. Ist `NBW > 0`, schafft das Projekt echten Mehrwert über die Mindestrendite hinaus.' },
            { term: 'Interner Zinsfuß (IKV / IRR)', def: 'Diejenige Effektivrendite `r`, bei der der Kapitalwert exakt `0` beträgt (`=IKV(B2:B5)`). Das Projekt lohnt sich, wenn `IKV > Kalkulationszins`.' },
          ],
          commands: [
            { cmd: '=B2*(1+$B$6)^C2', where: 'Aufzinsen (Zinseszins)', desc: 'Berechnet das Endkapital nach `C2` Jahren bei festem Zinssatz in `$B$6`' },
            { cmd: '=B2/(1+$B$7)^A2', where: 'Abzinsen (Barwert)', desc: 'Diskontiert Cashflow `B2` aus Periode `A2` auf heute (`t = 0`)' },
            { cmd: '=NBW($B$7; B3:B5) + B2', where: 'Kapitalwert in Excel', desc: 'Korrekte Excel-Formel: `B2` (`-I_0` in `t=0`) steht AUSSERHALB von `NBW()`!' },
            { cmd: '=IKV(B2:B5)', where: 'Interner Zinsfuß', desc: 'Berechnet die Effektivrendite inklusive `B2` (`-I_0` negativ in `t=0`)' },
          ],
          hook: {
            title: 'Erst schätzen: Warum wirft `=NBW(10%; B2:B5)` den falschen Kapitalwert aus?',
            text: 'In `B2` steht die heutige Anfangsinvestition `-10.000 €` (`t = 0`), in `B3:B5` die Rückflüsse der Jahre 1 bis 3 (`4.000`, `4.500`, `4.500`). Ein Analyst tippt `=NBW(10%; B2:B5)` — und der Kapitalwert ist prompt um fast 10 % zu niedrig! Warum?',
            analogy: 'Excel stellt die heutige Investition gedanklich ein Jahr in die Zukunft und zieht auch noch von Geld, das heute schon fließt, ein volles Jahr Zinsen ab!',
            check: {
              type: 'choice',
              q: 'Wie wendest du Excels `NBW()`-Funktion bei einer Anfangsinvestition in `B2` (`t = 0`) und Rückflüssen in `B3:B5` (`t = 1..3`) **korrekt** an?',
              options: [
                '`=NBW(10%; B3:B5) + B2` — erst `t = 1..3` abzinsen, dann `-10.000` aus `t = 0` außen addieren',
                '`=NBW(10%; B2:B5)` — Excel erkennt negative Startwerte automatisch als `t = 0`',
                '`=NBW(10%; B3:B5) - B2` — obwohl `B2` bereits negativ (`-10.000`) ist',
              ],
              correct: 0,
              why: 'Excels `NBW()` diskontiert IMMER bereits den allerersten Wert im Bereich durch `(1+r)^1`! Darum gehört `B2` (bereits negativ) als `+ B2` außerhalb der Klammer.',
            },
          },
          figures: [
            {
              caption: 'Interaktives Modell: Warum der Zinseszins `K₀·(1+p)ⁿ` über lange Zeiträume dem linearen Zins dramatisch davonzieht.',
              diagram: {
                type: 'preset',
                preset: 'zinseszins',
                title: 'Zinseszins vs. Linearer Zins',
                highlight: 'exponentiell',
              },
            },
            {
              caption: 'Die 4 klaren Schritte jeder professionellen Investitionsrechnung.',
              diagram: npvFlowDiagram,
            },
          ],
          bites: [
            {
              title: 'Zinseszins vs. Abzinsen: Zwei Richtungen derselben Zeitmaschine',
              text: 'In der Finanzmathematik verbindet der Faktor **`(1 + r)^t`** Gegenwart und Zukunft in beide Richtungen: Schaust du **vorwärts** (Anlage/Sparen), **zinst du auf**: `Endkapital = Startkapital * (1 + r)^t` — weil Zinsen wieder Zinsen tragen, krümmt sich die Kurve exponentiell nach oben! Schaust du **rückwärts** (Investitionsbewertung), **zinst du ab**: `Barwert = Cashflow / (1 + r)^t`. Ein Cashflow von `1.100 €` in einem Jahr ist bei `10 %` Kalkulationszins heute exakt `1.100 / 1,10 = 1.000 €` wert!',
              analogy: 'Aufzinsen (`*(1+r)^t`) und Abzinsen (`/(1+r)^t`) sind wie Hin- und Rückfahrkarte derselben Zeitmaschine — der Zinssatz `r` ist der Preis der Zeit.',
              takeaway: 'Vorwärts = `*(1+$B$6)^t` (Zinseszins), rückwärts = `/(1+$B$7)^t` (Barwert). Für `t = 0` gilt `(1+r)^0 = 1`, der Barwert bleibt unverändert.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du erhältst in exakt `2` Jahren eine sichere Zahlung von `1.210 €` bei einem Kalkulationszins von `10 %` p.a. Wie hoch ist der heutige **Barwert** (`1210 / 1,10^2`)?',
                options: ['`1.000 €`', '`1.100 €`', '`1.464,10 €`'],
                correct: 0,
                why: '`1,10^2 = 1,21` → `1.210 / 1,21 = 1.000 €`! Umgekehrt wachsen `1.000 €` bei 10 % in 2 Jahren genau auf `1.210 €`.',
              },
            },
            {
              title: 'Kapitalwert (NBW / NPV) & die berühmteste Excel-Falle der Finanzwelt',
              text: 'Der **Kapitalwert (NBW / NPV)** addiert alle heutigen Barwerte einer Investition — inklusive der negativen Anfangsinvestition `-I_0` in `t = 0`. Ist **`NBW > 0`**, verdient das Projekt nicht nur die geforderte Mindestrendite `r`, sondern schafft darüber hinaus echten zusätzlichen Euro-Wert! **Achtung vor Excels `NBW()`-Falle:** Anders als der Name vermuten lässt, behandelt `=NBW(r; Bereich)` den **ersten** Zellwert im Bereich bereits als **Periode `t = 1`**! Wenn du `t = 0` (`-10.000`) mit in den Bereich nimmst, zinst Excel die gesamte Investition fälschlich durch `(1+r)` ab. **Goldene Regel:** Entweder `=NBW(r; B3:B5) + B2` schreiben ODER jeden Cashflow transparent mit `=B2/(1+$B$7)^A2` abzinsen und per `=SUMME(...)` addieren!',
              analogy: 'Excel zählt in `NBW()` erst ab „1, 2, 3“ statt ab „0, 1, 2“ — wer `t = 0` in die Klammer packt, verschiebt das ganze Projekt heimlich um ein Jahr nach hinten.',
              takeaway: 'Bei `NBW()` die heutige Anfangsinvestition `B2` (`t = 0`) immer **außerhalb** addieren (`=NBW(r; B3:B5) + B2`) — oder explizit alle Barwerte per `=CF/(1+r)^t` summieren!',
              contrast: {
                myth: '`=NBW(Zins; B2:B5)` und `=IKV(B2:B5)` erwarten beide exakt denselben Zellbereich inklusive `t = 0`.',
                reality: '`IKV(B2:B5)` **braucht** das negative `I_0` in `B2` innerhalb des Bereichs — `NBW(Zins; B3:B5) + B2` dagegen **darf** `B2` NICHT in der Klammer enthalten!',
                why: 'Genau dieser historische Design-Unterschied zwischen `NBW()` und `IKV()` gehört zu den meistgeprüften Fragen in Finance-Interviews.',
              },
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im Gegensatz zu `NBW()` muss die negative Anfangsinvestition in `t = 0` bei der Funktion `=IKV(B2:B5)` mit im Zellbereich stehen.',
                answer: true,
                why: 'Richtig! `IKV()` braucht mindestens einen Vorzeichenwechsel (z. B. `-10.000` gefolgt von positiven Rückflüssen), sonst meldet Excel `#ZAHL!`.',
              },
            },
            {
              title: 'Interner Zinsfuß (IKV / IRR) & unregelmäßige Daten (XNBW / XINTZINSFUSS)',
              text: 'Während der Kapitalwert das Ergebnis in **Euro** angibt, nennt der **Interne Zinsfuß (`=IKV(B2:B5)`)** die effektive Jahresrendite in **Prozent** — genau den Zinssatz, bei dem `NBW = 0` wäre. Ist `IKV > Kalkulationszins`, ist automatisch auch `NBW > 0`. Und für die Praxis mit krummen Zahlungsterminen (z. B. 14. März, 28. September) hält Excel zwei Profi-Funktionen bereit: **`XNBW(Zins; Werte; Daten)`** und **`XINTZINSFUSS(Werte; Daten)`** — und das Beste: `XNBW()` zinst exakt auf das erste Datum (`t = 0`) ab und hat die `NBW()`-Falle gar nicht mehr!',
              analogy: 'NBW sagt dir „wie viel Euro reicher du heute wirst“; IKV sagt dir „mit wie viel Prozent dein eingesetztes Kapital verzinst wird“.',
              takeaway: 'Entscheidungsregel: `NBW > 0` ↔ `IKV > Kalkulationszins`. Für exakte Kalendertage `XNBW()` und `XINTZINSFUSS()` verwenden.',
              check: {
                type: 'choice',
                q: 'Ein Projekt hat einen Kalkulationszins von `10 %` und einen errechneten Internen Zinsfuß (`IKV`) von `14,1 %`. Welches Vorzeichen hat dann der Kapitalwert (`NBW`) bei `10 %`?',
                options: [
                  'Positiv (`NBW > 0`) — das Projekt verdient mehr als die geforderten 10 %',
                  'Negativ (`NBW < 0`)',
                  'Exakt `0`',
                ],
                correct: 0,
                why: 'Da `IKV (14,1 %) > Kalkulationszins (10 %)`, bleibt nach Abzinsung mit 10 % ein positiver Überschuss (`NBW > 0`)!',
              },
            },
          ],
          example: {
            problem: 'Ein Projekt kostet heute (`t = 0`) `-10.000 €` und liefert in den Jahren 1, 2 und 3 Cashflows von `4.000 €`, `4.500 €` und `4.500 €`. Berechne bei `10 %` Kalkulationszins die Barwerte und den Kapitalwert (NBW).',
            steps: [
              'Jahr `t = 0`: `-10.000 / 1,10^0 = -10.000,00 €` (heutige Auszahlung, unverändert!).',
              'Jahr `t = 1`: `4.000 / 1,10^1 = 3.636,36 €`.',
              'Jahr `t = 2`: `4.500 / 1,10^2 = 3.719,01 €`.',
              'Jahr `t = 3`: `4.500 / 1,10^3 = 3.380,92 €`.',
              'Summe aller Barwerte (Kapitalwert): `-10.000 + 3.636,36 + 3.719,01 + 3.380,92 = +736,29 €` (`> 0` → Go!).',
            ],
            code: 'Barwert je Zeile: =B2/(1+$B$7)^A2   |   Kapitalwert: =SUMME(C2:C5)   (entspricht =NBW($B$7; B3:B5) + B2)',
            answer: 'Kapitalwert = **`+736,29 €`** (`NBW > 0`, `IKV ≈ 14,08 % > 10 %`). Die Investition lohnt sich!',
            checkpoint: {
              afterStep: 4,
              question: 'Was hätte die falsche Formel `=NBW(10%; B2:B5)` statt `+736,29 €` ausgegeben?',
              options: [
                '`+669,35 €` — genau um den Faktor `1,10` zu niedrig, weil auch `t = 0` um 1 Jahr abgezinst wurde!',
                '`+3.000,00 €`',
                '`#WERT!`',
              ],
              correct: 0,
              explain: '`736,29 / 1,10 = 669,35 €` — ein stiller 10-%-Bewertungsfehler, der im Geschäftsalltag leider erschreckend häufig passiert!',
            },
            whatIf: {
              question: 'Steigt der Kalkulationszins auf `15 %`, lohnt sich das Projekt dann immer noch?',
              answer: 'Nein! Weil `15 %` über dem Internen Zinsfuß (`14,08 %`) liegt, kippt der Kapitalwert ins Negative (`-146 €`) — ab `15 %` Mindestrendite lautet die Entscheidung „No-Go“.',
            },
          },
          tasks: [
            {
              type: 'hotspot',
              afterBite: 0,
              level: 1,
              prompt: 'Klicke in der Grafik auf die **exponentielle Zinseszins-Kurve** `K₀·(1+p)ⁿ`, die durch das Mitverzinsen früherer Zinsen steil nach oben abhebt.',
              diagram: {
                type: 'preset',
                preset: 'zinseszins',
                title: 'Zinseszins vs. Linearer Zins',
              },
              targetId: 'exponentiell',
              hints: ['Suche die durchgezogene, nach oben gekrümmte Kurve („Zinseszins“).'],
              explain: 'Die exponentielle Kurve `K₀·(1+p)ⁿ` wächst jedes Jahr prozentual auf einen größeren Kapitalstock und übertrifft den linearen Zins langfristig enorm.',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Baue eine **Zinseszins-Vergleichstabelle** mit festem Zinssatz in `$B$6` (`6 %`): Berechne für jedes Laufzeit-Szenario das **Endkapital** (`D2:D4` mit `=B2*(1+$B$6)^C2`) und die **Gesamtsumme** in `D5`.',
              rows: [
                ['Szenario', 'Startkapital', 'Jahre', 'Endkapital'],
                ['Kurz (5 J.)', '10000', '5', ''],
                ['Mittel (10 J.)', '10000', '10', ''],
                ['Lang (20 J.)', '10000', '20', ''],
                ['Gesamt', '', '', ''],
                ['Zinssatz p.a.', '6%', '', ''],
              ],
              expect: {
                D2: '=B2*(1+$B$6)^C2',
                D3: '=B3*(1+$B$6)^C3',
                D4: '=B4*(1+$B$6)^C4',
                D5: '=SUMME(D2:D4)',
              },
              hints: [
                'Formel in `D2`: `=B2*(1+$B$6)^C2` — durch `$B$6` kannst du sie direkt bis `D4` herunterziehen!',
                'Summe in `D5`: `=SUMME(D2:D4)`.',
              ],
              explain: 'Aus `10.000` werden bei 6 % nach 5 Jahren `13.382,26`, nach 10 Jahren `17.908,48` und nach 20 Jahren `32.071,35` — das Vierfache an Zuwachs bei doppelter Zeit!',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Ein Analyst berechnet den Kapitalwert einer Anlage (`B2 = -10000` in `t = 0`, `B3:B5` = Rückflüsse in `t = 1..3`, Zins `10%` in `B7`) und wundert sich über eine 10-%-Abweichung zur Handrechnung. Finde den Fehler!',
              steps: [
                'Anfangsinvestition `-10000` steht in `B2` (Jahr `0`).',
                'Rückflüsse der Jahre 1–3 stehen in `B3:B5`.',
                'Er schreibt: `=NBW(B7; B2:B5)`',
                'Excel diskontiert alle vier Zellen inkl. `B2` um eine Periode zu weit nach hinten.',
              ],
              errorIndex: 2,
              fixes: [
                '`B2` aus der `NBW`-Klammer herausziehen und außen addieren: `=NBW(B7; B3:B5) + B2`',
                '`B2` positiv (`+10000`) eintragen',
                '`NBW` durch `MITTELWERT` ersetzen',
              ],
              correctFix: 0,
              hints: ['Ab welcher Periode (`t = 0` oder `t = 1`) beginnt Excels `NBW()` abzuzinsen?'],
              explain: 'Excels `NBW()` startet immer bei `t = 1`! Die Anfangsinvestition `B2` in `t = 0` muss zwingend außerhalb als `+ B2` stehen.',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Berechne jetzt die vollständige **Barwert- & Kapitalwert-Rechnung (NBW)** live! Diskontiere jeden Cashflow (`C2:C5`) mit `=B2/(1+$B$7)^A2` auf heute (`$B$7` = `10 %`) und summiere alle Barwerte in `C6` zum **Kapitalwert**.',
              rows: [
                ['Jahr t', 'Cashflow', 'Barwert'],
                ['0', '-10000', ''],
                ['1', '4000', ''],
                ['2', '4500', ''],
                ['3', '4500', ''],
                ['Kapitalwert', '', ''],
                ['Zins r', '10%', ''],
              ],
              expect: {
                C2: '=B2/(1+$B$7)^A2',
                C3: '=B3/(1+$B$7)^A3',
                C4: '=B4/(1+$B$7)^A4',
                C5: '=B5/(1+$B$7)^A5',
                C6: '=SUMME(C2:C5)',
              },
              hints: [
                'In `C2`: `=B2/(1+$B$7)^A2` (für `A2 = 0` ergibt `(1+0,1)^0 = 1`, also genau `-10000`!).',
                'Formel bis `C5` fortführen und in `C6` mit `=SUMME(C2:C5)` summieren.',
              ],
              explain: 'Barwerte: `-10.000`, `3.636,36`, `3.719,01`, `3.380,92` → Kapitalwert `C6 = +736,29` (`> 0`, Investition schafft Wert!).',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 3,
              prompt: 'Vervollständige die drei goldenen Regeln der Investitionsrechnung in Excel.',
              text: 'Eine Investition lohnt sich, wenn der Kapitalwert größer als {{1}} ist (bzw. `IKV` größer als der Kalkulationszins). Bei Excels `NBW()` steht die Anfangsinvestition `t=0` immer {{2}} der Klammer; bei unregelmäßigen Kalendertagen nutzt man {{3}}.',
              gaps: [['0', 'null'], ['außerhalb'], ['XNBW', 'XNBW()']],
              distractors: ['100', 'innerhalb', 'SVERWEIS'],
              hints: ['Schwelle für NBW = `0`; Lage von `I_0` bei `NBW()` = außerhalb; Funktion für echte Daten = `XNBW`.'],
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 22 ---------- */
      {
        id: 'sexc-l22',
        title: 'Kredit- & Tilgungspläne bauen',
        goal: 'Annuitäten- und Ratendarlehen klar unterscheiden, RMZ/ZINSZ/KAPZ (inkl. Monatsumrechnung Zins/12 und Jahre*12) fehlerfrei einsetzen und vollständige Tilgungspläne Periode für Periode im Live-Sheet berechnen.',
        set: makeSet('sexc-l22-set', now, {
          kind: 'software',
          topic: 'Tilgungspläne, Annuität (RMZ), Zins- vs. Tilgungsanteil',
          intro: 'Ob Firmenkredit, Maschinen-Leasing oder Immobilienfinanzierung: Wer einen Tilgungsplan Zeile für Zeile selbst aufbauen kann, durchschaut sofort, wie viel Geld wirklich in Zinsen fließt und wie stark Sondertilgungen wirken.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Kreditvergleich: Annuitätendarlehen vs. Ratendarlehen',
            role: 'Treasury & Finance Analyst',
            setting: 'Deine Firma braucht 10.000 € für eine Werkstattausstattung. Die Hausbank bietet wahlweise ein Annuitätendarlehen (konstante Jahresrate) oder ein Ratendarlehen (konstante Tilgung).',
            goal: 'Beide Tilgungspläne Periode für Periode im Live-Sheet durchrechnen, den Wechsel von Zins- zu Tilgungsanteil verstehen und die Monatsraten-Falle bei RMZ() vermeiden.',
          },
          glossary: [
            { term: 'Annuitätendarlehen', def: 'Kreditform mit **konstanter Gesamtrate** (Annuität) in jeder Periode: Da die Restschuld sinkt, fällt der Zinsanteil und steigt der Tilgungsanteil von Periode zu Periode.' },
            { term: 'Ratendarlehen (Tilgungsdarlehen)', def: 'Kreditform mit **konstanter Tilgung** (`Kredit / Perioden`) in jeder Periode: Die Zinsen sinken linear, weshalb auch die jährliche Gesamtbelastung sinkt.' },
            { term: 'RMZ (PMT)', def: 'Excel-Funktion `=RMZ(Zins; Zzr; Bw)` zur Berechnung der konstanten Annuitätsrate (Standard-Ausgabe negativ als Geldabfluss; mit `-Kredit` als `Bw` wird sie positiv).' },
            { term: 'ZINSZ & KAPZ (IPMT / PPMT)', def: 'Zerlegen die Annuität in einer bestimmten Periode gezielt in ihren Zinsanteil (`ZINSZ`) und Tilgungsanteil (`KAPZ`).' },
          ],
          commands: [
            { cmd: '=RMZ(Zins/12; Jahre*12; -Kredit)', where: 'Monatsrate', desc: 'Berechnet die konstante monatliche Annuität als positive Zahl' },
            { cmd: '=ZINSZ(Zins; Periode; Zzr; -Kredit)', where: 'Zinsanteil', desc: 'Zinszahlung exakt in der gewählten Periode' },
            { cmd: '=KAPZ(Zins; Periode; Zzr; -Kredit)', where: 'Tilgungsanteil', desc: 'Tilgung exakt in der gewählten Periode (`ZINSZ + KAPZ = RMZ`)' },
          ],
          hook: {
            title: 'Erst tippen: Was passiert beim Annuitätendarlehen im Laufe der Jahre?',
            text: 'Bei einem Annuitätendarlehen überweist du jedes Jahr exakt denselben Betrag (z. B. `3.672,09 €`) an die Bank. Wie verändern sich dabei **Zinsanteil** und **Tilgungsanteil** von Jahr 1 bis zum letzten Jahr?',
            analogy: 'Die Gesamtrate ist ein Glas mit fester Höhe: Je weniger Wasser (Restschuld → Zins) noch darin ist, desto mehr Platz bleibt für die Tilgung!',
            check: {
              type: 'choice',
              q: 'Wie entwickeln sich Zins- und Tilgungsanteil innerhalb einer konstanten Annuität über die Laufzeit?',
              options: [
                'Der **Zinsanteil sinkt** (wegen fallender Restschuld), und der **Tilgungsanteil steigt** im selben Maß',
                'Beide bleiben jedes Jahr exakt gleich hoch',
                'Der Zinsanteil steigt jedes Jahr und die Tilgung sinkt',
              ],
              correct: 0,
              why: 'Weil du jedes Jahr einen Teil der Schuld tilgst, fallen im Folgejahr weniger Zinsen an — der freigewordene Teil der konstanten Rate beschleunigt die Tilgung!',
            },
          },
          figures: [
            {
              caption: 'Annuitätendarlehen und Ratendarlehen im direkten Praxis-Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Annuitätendarlehen vs. Ratendarlehen',
                columns: [
                  {
                    title: 'Annuitätendarlehen',
                    items: [
                      'Gesamtrate (Annuität) bleibt KONSTANT',
                      'Zinsanteil sinkt, Tilgung steigt',
                      'Sehr gut planbare feste Monatsbelastung',
                      'Standard bei Immobilien- & Firmenkrediten',
                    ],
                  },
                  {
                    title: 'Ratendarlehen',
                    items: [
                      'Tilgung bleibt KONSTANT (Kredit / n)',
                      'Zinsanteil & Gesamtrate sinken jährlich',
                      'Höhere Belastung am Anfang',
                      'Insgesamt etwas niedrigere Gesamtzinsen',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Logik einer Zeile im Tilgungsplan — jede neue Periode startet mit dem Ende der Vorperiode.',
              diagram: {
                type: 'flow',
                title: 'Rechenlogik pro Zeile im Tilgungsplan',
                steps: [
                  'Anfangsschuld = Ende der Vorperiode',
                  'Zins = Anfangsschuld × $Zinssatz',
                  'Tilgung = Rate − Zins (bzw. fix)',
                  'Endschuld = Anfangsschuld − Tilgung (Ende = 0)',
                ],
              },
            },
          ],
          bites: [
            {
              title: 'RMZ, ZINSZ & KAPZ — und die berüchtigte Monatsraten-Falle',
              text: 'Excel berechnet die konstante Rate eines Annuitätendarlehens mit **`=RMZ(Zins; Zzr; Bw)`** (`Zins` = Periodenzins, `Zzr` = Anzahl Zahlungsperioden, `Bw` = Kreditsumme). **Zwei Klassiker-Fallen:** (1) **Vorzeichen-Konvention:** Aus Sicht des Cashflows ist ein erhaltener Kredit positiv (`+100.000`) und die monatliche Rückzahlung negativ (`-1.110,21 €`). Willst du die Rate positiv im Tilgungsplan anzeigen, setze ein Minus vor den Barwert (`-100000`) oder vor `RMZ()`. (2) **Perioden-Konsistenz:** Für **Monatsraten** MUSST du den Jahreszins durch **12** teilen und die Jahre mit **12** multiplizieren: **`=RMZ(6%/12; 10*12; -100000)`**! Wer `6%` und `120` mischt, rechnet mit 6 % Zinsen *pro Monat*!',
              analogy: 'Zins und Laufzeit müssen in derselben Währung sprechen: Jahreszins mit Jahren, Monatszins (`Zins/12`) mit Monaten (`Jahre*12`)!',
              takeaway: 'Bei `RMZ(Zins; Zzr; -Kredit)` immer Einheiten angleichen: für Monatsraten `Zins/12` und `Jahre*12`!',
              pitfall: 'In der Praxis wird `=RMZ(6%; 120; -100000)` erschreckend oft versehentlich eingetippt — Ergebnis `6.005 €/Monat` statt `1.110 €/Monat`!',
              check: {
                type: 'choice',
                q: 'Welche Excel-Formel berechnet die **monatliche** Rate (positiv) für einen Kredit von `100.000 €` bei `6 %` Jahreszins über `10` Jahre?',
                options: [
                  '`=RMZ(6%/12; 10*12; -100000)`',
                  '`=RMZ(6%; 10*12; -100000)`',
                  '`=RMZ(6%/12; 10; -100000)`',
                ],
                correct: 0,
                why: 'Sowohl Zinssatz (`6%/12`) als auch Periodenzahl (`10*12 = 120`) müssen auf Monate umgerechnet sein!',
              },
            },
            {
              title: 'Der transparente Tilgungsplan Zeile für Zeile (besser als Blackbox-Formeln)',
              text: 'Für echte Finanzmodelle baut man statt isolierter `ZINSZ()`/`KAPZ()`-Aufrufe einen vollständigen **Tilgungsplan** mit sechs Spalten: `Periode | Anfang | Zins | Tilgung | Rate | Ende`. Die Formeln sind so klar, dass jeder Prüfer sie in 10 Sekunden verifiziert: (1) `Anfang` ab Zeile 2 = **`=Ende_Vorzeile`** (`=F2`), (2) **`Zins = Anfang * $Zinssatz`**, (3) **`Tilgung = Rate - Zins`** (beim Annuitätendarlehen) bzw. **`Rate = Zins + Tilgung`** (beim Ratendarlehen), (4) **`Ende = Anfang - Tilgung`**. Dein eingebauter **Audit-Check**: Am Ende der letzten Periode **muss** `Ende = 0` stehen — und `SUMME(Tilgung)` muss exakt dem ursprünglichen Kreditbetrag entsprechen!',
              analogy: 'Ein Tilgungsplan ist wie ein gläserner Motor: Du siehst in jedem Jahr genau, wie viel Sprit für Zinsen draufgeht und wie weit du der schuldenfreien Ziellinie (`Ende = 0`) kommst.',
              takeaway: 'Zeile-für-Zeile-Tilgungspläne sind 100 % prüfbar; der Pflicht-Check am Ende lautet: `Restschuld_Ende = 0` und `SUMME(Tilgung) = Kredit`.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'In einem korrekt aufgebauten Volltilger-Tilgungsplan muss am Ende der letzten Periode die Restschuld exakt `0` betragen und die Summe aller Tilgungen dem Startkredit entsprechen.',
                answer: true,
                why: 'Genau — dieser Doppel-Check (`Ende = 0` und `SUMME(Tilgung) = Kredit`) fängt fast jeden Bezugs- oder Vorzeichenfehler sofort ab!',
              },
            },
            {
              title: 'Annuität vs. Ratendarlehen & der Hebel von Sondertilgungen',
              text: 'Vergleicht man bei gleichem Zinssatz und gleicher Laufzeit ein **Annuitätendarlehen** mit einem **Ratendarlehen**, ist die Gesamtzins-Summe beim Ratendarlehen **niedriger**, weil in den ersten Jahren schneller getilgt wird — dafür ist die anfängliche Ratenbelastung spürbar höher. Im Tilgungsplan kannst du außerdem blitzschnell eine Spalte **`Sondertilgung`** ergänzen (`Ende = Anfang - Tilgung - Sondertilgung`): Jeder heute zusätzlich getilgte Euro spart nicht nur die Zinsen des nächsten Jahres, sondern Zinseszinsen über die **gesamte Restlaufzeit**!',
              analogy: 'Eine Sondertilgung im 1. Jahr wirkt wie ein umgekehrter Zinseszins zu deinen Gunsten: Sie schneidet den Zinsberg für alle Folgejahre flacher.',
              takeaway: 'Ratendarlehen sparen Zinsen durch schnellere Anfangstilgung; Annuitäten bieten konstante Planbarkeit — und Sondertilgungen wirken am stärksten am Laufzeitbeginn.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Bei identischem Kreditbetrag, Zinssatz und gleicher Laufzeit: Welche Kreditform verursacht insgesamt **weniger Gesamtzinsen**?',
                options: [
                  'Das **Ratendarlehen** (weil in den ersten Jahren schneller getilgt wird und die Restschuld rascher sinkt)',
                  'Das **Annuitätendarlehen**',
                  'Beide haben immer exakt dieselbe Zinssumme',
                ],
                correct: 0,
                why: 'Durch die höheren anfänglichen Tilgungen schrumpft die verzinste Restschuld beim Ratendarlehen schneller → weniger Gesamtzinsen.',
              },
            },
          ],
          example: {
            problem: 'Baue den 3-Jahres-Annuitäten-Tilgungsplan für `10.000 €` Kredit bei `5 %` Jahreszins (`Annuität = 3.672,09 €`).',
            steps: [
              'Jahr 1: Anfang `10.000,00 €` → Zins `=10000*5% = 500,00 €` → Tilgung `=3672,09 - 500 = 3.172,09 €` → Ende `=10000 - 3172,09 = 6.827,91 €`.',
              'Jahr 2: Anfang `=F2` (`6.827,91 €`) → Zins `=6827,91*5% = 341,40 €` → Tilgung `=3672,09 - 341,40 = 3.330,69 €` → Ende `=3.497,22 €`.',
              'Jahr 3: Anfang `=F3` (`3.497,22 €`) → Zins `=3497,22*5% = 174,86 €` → Tilgung `=3672,09 - 174,86 = 3.497,23 €` → Ende `≈ 0,00 €` (1 Cent Rundungsdifferenz durch auf 2 Nachkommastellen gerundete Rate).',
              'Summe Zinsen: `500 + 341,40 + 174,86 = 1.016,26 €`; Summe Tilgung: `10.000 €`.',
            ],
            code: 'Zins: =B2*$B$6  |  Tilgung: =E2-C2  |  Ende: =B2-D2  |  Folgejahr Anfang: =F2',
            answer: 'Zins sinkt von `500 €` auf `174,86 €`, Tilgung steigt von `3.172,09 €` auf `3.497,23 €`, Restschuld endet bei `0 €`!',
            checkpoint: {
              afterStep: 1,
              question: 'Warum sinkt der Zins im 2. Jahr von `500,00 €` auf `341,40 €`, obwohl der Zinssatz (`5 %`) gleich geblieben ist?',
              options: [
                'Weil der Zinssatz immer auf die **aktuelle Restschuld** (`6.827,91 €`) gerechnet wird, nicht auf den Ursprungskredit',
                'Weil die Bank im 2. Jahr Rabatt gibt',
                'Weil die Rate im 2. Jahr halbiert wurde',
              ],
              correct: 0,
              explain: 'Genau das ist der Kern des Annuitätendarlehens: Zinsen fallen immer nur auf die verbleibende Restschuld an!',
            },
            whatIf: {
              question: 'Was passiert, wenn du in Jahr 1 zusätzlich `1.000 €` Sondertilgung leistest?',
              answer: 'Die Restschuld sinkt sofort um `1.000 €` extra → in Jahr 2 sparst du `50 €` Zinsen, wodurch die reguläre Tilgung um `50 €` höher ausfällt und der Kredit deutlich früher schuldenfrei ist!',
            },
          },
          tasks: [
            {
              type: 'cloze',
              afterBite: 0,
              level: 1,
              prompt: 'Vervollständige die `RMZ`-Formel für die **monatliche** Rate (positiv) eines Kredits über `120.000 €` bei `4,8 %` Jahreszins und `15` Jahren Laufzeit.',
              text: '=RMZ(4,8%/{{1}}; 15*{{2}}; {{3}})',
              gaps: [['12'], ['12'], ['-120000']],
              distractors: ['1', '100', '120000'],
              hints: ['Monatszins = `/12`, Monate = `*12`, negativer Barwert liefert positive Rate.'],
              explain: '`4,8%/12` = Monatszins, `15*12` = 180 Monatsraten, `-120000` sorgt für eine positive Ratenanzeige.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Für eine Baufinanzierung (`200.000 €`, `4 %` p.a., `20` Jahre) soll die **monatliche** Rate berechnet werden. Die Formel liefert absurde `8.001 €/Monat`! Finde den Fehler.',
              steps: [
                'Kreditbetrag `200.000 €`, Jahreszins `4 %`, Laufzeit `20 Jahre` (`240 Monate`).',
                'Eingetragene Formel: `=RMZ(4%; 240; -200000)`',
                'Excel rechnet mit `4 %` Zinsen **pro Monat** statt pro Jahr (`~60 %` Effektivzins!).',
              ],
              errorIndex: 1,
              fixes: [
                'Den Jahreszins ebenfalls auf Monate umrechnen: `=RMZ(4%/12; 240; -200000)` (ergibt realistische `1.211,96 €/Monat`)',
                '`240` auf `20` ändern, um die Monatsrate zu bekommen',
                'Das Minus vor `200000` entfernen',
              ],
              correctFix: 0,
              hints: ['Welche Einheit hat `4%` und welche Einheit hat `240`?'],
              explain: 'Periodenzins und Periodenzahl müssen immer zusammenpassen: `4%/12` (pro Monat) mit `240` (Monaten).',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Baue diesen **3-Jahres-Annuitäten-Tilgungsplan** live fertig! Zinssatz steht in `$B$6` (`5 %`), konstante Rate in `E2:E4`. Ergänze **Zins** (`C2:C4`), **Tilgung** (`D2:D4`), **Ende** (`F2:F4`), den Übertrag **Anfang** (`B3`, `B4`) sowie die **Summen** (`C5`, `D5`).',
              rows: [
                ['Jahr', 'Anfang', 'Zins', 'Tilgung', 'Rate', 'Ende'],
                ['1', '10000', '', '', '3672,09', ''],
                ['2', '', '', '', '3672,09', ''],
                ['3', '', '', '', '3672,09', ''],
                ['Summe', '', '', '', '', ''],
                ['Zinssatz', '5%', '', '', '', ''],
              ],
              expect: {
                C2: '=B2*$B$6',
                D2: '=E2-C2',
                F2: '=B2-D2',
                B3: '=F2',
                C3: '=B3*$B$6',
                D3: '=E3-C3',
                F3: '=B3-D3',
                B4: '=F3',
                C4: '=B4*$B$6',
                D4: '=E4-C4',
                F4: '=B4-D4',
                C5: '=SUMME(C2:C4)',
                D5: '=SUMME(D2:D4)',
              },
              hints: [
                'Zeile 2: Zins `C2` = `=B2*$B$6`, Tilgung `D2` = `=E2-C2`, Ende `F2` = `=B2-D2`.',
                'Ab Zeile 3: Anfang `B3` = `=F2` (Vorjahres-Ende), dann dasselbe Muster für `C3`, `D3`, `F3` und Zeile 4!',
                'Summen in `C5` (`=SUMME(C2:C4)`) und `D5` (`=SUMME(D2:D4)`).',
              ],
              explain: 'Die Zinsen fallen von `500` über `341,40` auf `174,86` (Gesamt `1.016,26`), die Restschuld landet nach Jahr 3 bei `≈ 0` (`-0,01` Rundungsdifferenz).',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Vergleiche nun mit einem **Ratendarlehen** (konstante Tilgung `2500` pro Jahr, `6 %` Zins in `$B$7`): Berechne **Zins** (`C2:C5`), **Rate** (`E2:E5 = Zins + Tilgung`), **Ende** (`F2:F5`), den Übertrag **Anfang** (`B3:B5`) sowie **Gesamtzinsen** (`C6`) und **Gesamtzahlung** (`E6`).',
              rows: [
                ['Jahr', 'Anfang', 'Zins', 'Tilgung', 'Rate', 'Ende'],
                ['1', '10000', '', '2500', '', ''],
                ['2', '', '', '2500', '', ''],
                ['3', '', '', '2500', '', ''],
                ['4', '', '', '2500', '', ''],
                ['Summe', '', '', '', '', ''],
                ['Zinssatz', '6%', '', '', '', ''],
              ],
              expect: {
                C2: '=B2*$B$7',
                E2: '=C2+D2',
                F2: '=B2-D2',
                B3: '=F2',
                C3: '=B3*$B$7',
                E3: '=C3+D3',
                F3: '=B3-D3',
                B4: '=F3',
                C4: '=B4*$B$7',
                E4: '=C4+D4',
                F4: '=B4-D4',
                B5: '=F4',
                C5: '=B5*$B$7',
                E5: '=C5+D5',
                F5: '=B5-D5',
                C6: '=SUMME(C2:C5)',
                E6: '=SUMME(E2:E5)',
              },
              hints: [
                'Zins `C2`: `=B2*$B$7`; Rate `E2`: `=C2+D2`; Ende `F2`: `=B2-D2`; Folgejahr `B3`: `=F2`.',
                'Summen in `C6` (`=SUMME(C2:C5)`) und `E6` (`=SUMME(E2:E5)`).',
              ],
              explain: 'Die Jahresrate sinkt sauber von `3.100` über `2.950` und `2.800` auf `2.650`; Gesamtzinsen = `1.500`, Gesamtzahlung = `11.500`, Restschuld Ende Jahr 4 = exakt `0`!',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 3,
              prompt: 'Welche Aussagen zu Kredit- und Tilgungsplänen sind richtig? (Wähle alle richtigen)',
              options: [
                'Beim Annuitätendarlehen bleibt die Gesamtrate konstant, während der Zinsanteil sinkt und der Tilgungsanteil steigt.',
                'Eine Sondertilgung am Anfang der Laufzeit spart mehr Gesamtzinsen als derselbe Betrag kurz vor Laufzeitende.',
                'In einem Volltilger-Plan ist `Restschuld_Ende = 0` ein idealer eingebauter Kontroll-Check.',
                'Bei `=RMZ(6%; 120; -100000)` teilt Excel den Jahreszins von `6 %` automatisch durch 12.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Rechnet `RMZ()` den Zinssatz jemals automatisch um?'],
              explain: 'Aussage 4 ist falsch — Excel weiß nicht, ob `120` Jahre, Quartale oder Monate sind; du musst immer `6%/12` schreiben!',
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 23 ---------- */
      {
        id: 'sexc-l23',
        title: 'Was-wäre-wenn-Analyse & Szenarien',
        goal: 'Zielwertsuche für Rückwärts-Kalkulationen (Break-Even) anwenden, 2D-Sensitivitätsmatrizen mit gemischten $-Bezügen ($A3 und B$2) fehlerfrei bauen und Best/Base/Worst-Case-Szenarien umschaltbar modellieren.',
        set: makeSet('sexc-l23-set', now, {
          kind: 'software',
          topic: 'Zielwertsuche, 2D-Sensitivität (gemischte $) & Szenarien',
          intro: 'Ein einzelner Planwert ist in der Realität fast immer falsch. Erst wenn dein Modell sofort zeigt, ab welcher Stückzahl du Break-Even erreichst und wie der Gewinn auf Preis- und Mengenschwankungen reagiert, wird es entscheidungsreif.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Stresstest für den Produktlaunch',
            role: 'Commercial Controlling Manager',
            setting: 'Das Management fragt drei Dinge gleichzeitig: (1) Ab wie vielen verkauften Stück decken wir die Fixkosten? (2) Wie verändert sich der Gewinn bei Preisen von 40–60 € und Mengen von 500–1.000 Stück? (3) Wie sehen Worst, Base und Best Case aus?',
            goal: 'Break-Even-Analyse und 2D-Sensitivitätsmatrix (mit gemischten $-Bezügen!) live im Tabellenblatt bauen und Zielwertsuche, Datentabelle sowie Szenario-Schalter souverän kombinieren.',
          },
          glossary: [
            { term: 'Zielwertsuche (Goal Seek)', def: 'Excel-Werkzeug (*Daten → Was-wäre-wenn-Analyse*), das genau **eine** Eingabezelle so lange anpasst, bis eine abhängige Formelzelle den gewünschten Zielwert (z. B. `0` für Break-Even) trifft.' },
            { term: 'Datentabelle (1D / 2D)', def: 'Dynamische Sensitivitätstabelle in Excel, die ein gesamtes Rechenmodell automatisch für viele Kombinationen aus 1 oder 2 Eingabevariablen durchrechnet.' },
            { term: 'Gemischter Zellbezug ($A3 / B$2)', def: 'Fixiert entweder nur die **Spalte** (`$A3` wandert nach unten mit, bleibt aber in Spalte `A`) oder nur die **Zeile** (`B$2` wandert nach rechts mit, bleibt aber in Zeile `2`).' },
            { term: 'Szenario-Schalter (WAHL / INDEX)', def: 'Eine einzige Steuerzelle (`1 = Worst`, `2 = Base`, `3 = Best`), die per `=WAHL($B$1; ...)` alle Annahmen des Modells auf Knopfdruck umschaltet.' },
          ],
          commands: [
            { cmd: 'Daten → Was-wäre-wenn-Analyse → Zielwertsuche', where: 'Menüband Daten', desc: 'Findet rückwärts die nötige Eingabe (z. B. Menge) für einen Zielwert (z. B. Gewinn = 0)' },
            { cmd: 'Daten → Was-wäre-wenn-Analyse → Datentabelle', where: 'Menüband Daten', desc: 'Berechnet automatisch eine 1D- oder 2D-Sensitivitätstabelle für ein Modell' },
            { cmd: '=($A3-$B$7)*B$2-$B$8', where: '2D-Sensitivitätsmatrix', desc: 'Eine einzige Formel mit gemischten `$`-Bezügen für die komplette Preis×Menge-Matrix!' },
            { cmd: '=WAHL($B$1; B5; C5; D5)', where: 'Szenario-Schalter', desc: 'Schaltet live zwischen Worst (`1`), Base (`2`) und Best (`3`) um' },
          ],
          hook: {
            title: 'Erst tippen: Welcher gemischte $-Bezug gehört in die 2D-Sensitivitätsmatrix?',
            text: 'In `A3:A5` stehen verschiedene **Preise** (Spalte `A`), in `B2:D2` verschiedene **Mengen** (Zeile `2`). Du willst **eine einzige** Formel in `B3` schreiben und nach rechts bis `D3` sowie nach unten bis `D5` kopieren. Wie müssen die Bezüge auf Preis und Menge gesperrt sein?',
            analogy: 'Der Preis klebt an der linken Wand (Spalte `$A` fest, Zeile frei → `$A3`), die Menge klebt an der Decke (Zeile `$2` fest, Spalte frei → `B$2`)!',
            check: {
              type: 'choice',
              q: 'Welche Kombination gemischter Bezüge in `B3` funktioniert beim Kopieren über die gesamte 2D-Matrix `B3:D5` fehlerfrei?',
              options: ['`$A3` (Spalte `A` fest) und `B$2` (Zeile `2` fest)', '`A$3` und `$B2`', '`$A$3` und `$B$2`'],
              correct: 0,
              why: 'Beim Kopieren nach rechts bleibt `$A3` in Spalte `A` (Preis); beim Kopieren nach unten bleibt `B$2` in Zeile `2` (Menge)! Mit `A$3`/`$B2` wäre es exakt falsch herum.',
            },
          },
          figures: [
            {
              caption: 'Die drei Was-wäre-wenn-Werkzeuge in Excel — wann setzt du welches ein?',
              diagram: {
                type: 'compare',
                title: 'Zielwertsuche vs. Datentabelle vs. Szenario-Schalter',
                columns: [
                  {
                    title: 'Zielwertsuche',
                    items: [
                      'Rechnet RÜCKWÄRTS (1 Ziel → 1 Input)',
                      'Bsp.: Welcher Preis bringt Gewinn = 0?',
                      'Schnell, einmalige Lösung (überschreibt Input)',
                    ],
                  },
                  {
                    title: '2D-Sensitivität',
                    items: [
                      'Variiert 2 Treiber gleichzeitig (Matrix)',
                      'Bsp.: Preis (40–60 €) × Menge (500–1000)',
                      'Zeigt rote Verlust- & grüne Gewinnzonen',
                    ],
                  },
                  {
                    title: 'Best / Base / Worst',
                    items: [
                      'Ändert 5–10 Annahmen als Gesamtpaket',
                      'Steuerzelle 1/2/3 + WAHL()/INDEX()',
                      'Flexibler als alter Szenario-Manager!',
                    ],
                  },
                ],
              },
            },
            {
              caption: '2D-Sensitivitätsmatrix `Gewinn = (Preis − 30) × Menge − 12.000`: Die Schwelle zur Gewinnzone ist auf einen Blick sichtbar.',
              diagram: {
                type: 'table',
                title: 'Sensitivität Gewinn (€) bei VarKosten = 30 €, Fix = 12.000 €',
                headers: ['Preis \\ Menge', '500 Stk', '800 Stk', '1.000 Stk'],
                rows: [
                  ['40 €', '-7.000 €', '-4.000 €', '-2.000 €'],
                  ['50 €', '-2.000 €', '+4.000 €', '+8.000 €'],
                  ['60 €', '+3.000 €', '+12.000 €', '+18.000 €'],
                ],
              },
            },
          ],
          bites: [
            {
              title: 'Zielwertsuche (Goal Seek) & Break-Even-Rechnung',
              text: 'Statt mühsam Zahlen durchzuprobieren („Was passiert bei 380 Stück? Bei 410?“), nutzt man die **Zielwertsuche** (*Daten → Was-wäre-wenn-Analyse → Zielwertsuche*). Sie fragt nur drei Dinge: (1) **Zielzelle** (muss eine **Formel** enthalten, z. B. `Gewinn`), (2) **Zielwert** (z. B. `0` für den Break-Even oder `6000` für den Zielgewinn), (3) **Veränderbare Zelle** (muss eine reine **Eingabezelle ohne Formel** sein, z. B. `Menge` oder `Verkaufspreis`). Für lineare Preis-Kosten-Modelle lässt sich der Break-Even zudem direkt per Formel berechnen: **`Break-Even-Menge = Fixkosten / (Preis − VarKosten)`**!',
              analogy: 'Normales Rechnen fragt „Wo lande ich bei 400 Stück?“ — Zielwertsuche fragt rückwärts „Wie viele Stück muss ich verkaufen, um genau auf 0 € zu landen?“.',
              takeaway: 'Zielwertsuche braucht eine Formel als Zielzelle und einen nackten Input als veränderbare Zelle; analytischer Break-Even = `Fixkosten / Stück-Deckungsbeitrag`.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Fehlermeldung bekommst du bei der Zielwertsuche, wenn du als **Veränderbare Zelle** versehentlich eine Zelle auswählst, die selbst eine Formel enthält?',
                options: [
                  'Excel bricht ab („Die veränderbare Zelle muss einen Wert enthalten“) — nur echte Eingabezellen dürfen variiert werden',
                  'Excel löscht automatisch alle Formeln im Blatt',
                  'Excel wandelt die Zielwertsuche in eine 2D-Datentabelle um',
                ],
                correct: 0,
                why: 'Die Zielwertsuche kann nur einen direkten Input-Wert überschreiben; die **Zielzelle** hingegen muss zwingend eine Formel sein!',
              },
            },
            {
              title: '2D-Sensitivität & die Macht gemischter $-Bezüge ($A3 und B$2)',
              text: 'In Vorstands-Modellen ist die **2D-Sensitivitätsmatrix** der Star: Sie zeigt auf einen Blick, wie eine Kernkennzahl (Gewinn, EBIT, Kapitalwert) reagiert, wenn **zwei Haupttreiber** (z. B. Verkaufspreis und Absatzmenge) gleichzeitig schwanken. Du kannst sie entweder über *Daten → Was-wäre-wenn-Analyse → Datentabelle* erzeugen (ideal für komplexe mehrstufige Modelle) ODER bei kompakten Gleichungen blitzschnell mit **gemischten `$`-Bezügen** selbst schreiben: **`=($A3-$B$7)*B$2-$B$8`**. Mit bedingter Formatierung (Rot für Verlust `< 0`, Grün für Gewinn `> 0`) entsteht daraus sofort eine visuelle Risiko-Heatmap!',
              analogy: 'Ein gemischter Bezug ist wie ein Schienenwagen: `$A3` darf nur vertikal auf Schiene `A` fahren, `B$2` nur horizontal auf Schiene `2`.',
              takeaway: 'In 2D-Matrizen gilt die Merkregel: Zeilenkopf = Spalte sperren (`$A3`), Spaltenkopf = Zeile sperren (`B$2`), zentrale Annahmen = komplett sperren (`$B$7`).',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'In Zelle `B3` steht die Sensitivitätsformel `=($A3-$B$7)*___-$B$8`. Welcher Bezug auf die Menge in `B2` wandert beim Kopieren nach rechts (`C2`, `D2`) mit, bleibt aber beim Kopieren nach unten in Zeile `2`?',
                answer: ['B$2'],
                options: ['B$2', '$B2', '$B$2', 'B2'],
                why: 'Das `$` vor der `2` hält Zeile `2` fest, während das ungesperrte `B` nach rechts zu `C` und `D` weiterwandert!',
              },
            },
            {
              title: 'Best / Base / Worst Case mit Live-Szenario-Schalter (WAHL / INDEX)',
              text: 'Excel besitzt zwar einen eingebauten „Szenario-Manager“, doch Finanzprofis bauen Szenarien fast immer **transparent direkt auf dem Annahmen-Blatt**: Drei Spalten nebeneinander für **Worst (1)**, **Base (2)** und **Best (3)** — plus eine einzige blaue Steuerzelle **`$B$1`** (z. B. `2` für Base) und eine Spalte „Aktives Szenario“ mit **`=WAHL($B$1; B5; C5; D5)`** (oder `=INDEX(B5:D5; $B$1)`). Änderst du `$B$1` von `2` auf `1`, schaltet dein **gesamtes** Modell — inkl. GuV, Cashflow, Kapitalwert und aller Diagramme — in einem Augenblick auf den Worst Case um!',
              analogy: 'Wie ein Gangschalthebel (1 = Bergauf/Worst, 2 = Normal/Base, 3 = Rückenwind/Best): Ein Handgriff stellt sofort alle Parameter konsistent um.',
              takeaway: 'Baue Best/Base/Worst als sichtbare Spalten + Live-Schalter (`=WAHL($B$1; Worst; Base; Best)`) statt im versteckten Szenario-Manager.',
              check: {
                type: 'tf',
                statement: 'Mit einem Szenario-Schalter in `$B$1` (`1`, `2` oder `3`) und `=WAHL($B$1; B5; C5; D5)` lassen sich dutzende Annahmen und alle verknüpften Charts gleichzeitig umschalten.',
                answer: true,
                why: 'Genau — und anders als beim alten Szenario-Manager bleiben alle drei Annahmensätze jederzeit nebeneinander sichtbar und prüfbar!',
              },
            },
          ],
          example: {
            problem: 'Ein Produkt kostet in der Herstellung `30 €` variabel, die Fixkosten liegen bei `12.000 €`. Wie lautet die eine Formel in `B3`, die für Preise in `A3:A5` (`40, 50, 60`) und Mengen in `B2:D2` (`500, 800, 1000`) alle 9 Gewinne berechnet?',
            steps: [
              'Gewinngleichung aufstellen: `Gewinn = (Preis − VarKosten) * Menge − Fixkosten`.',
              'Annahmen stehen zentral in `$B$7` (`30`) und `$B$8` (`12000`) → beide komplett absolut mit `$` sperren!',
              'Preis liegt in der linken Kopfspalte (`A3:A5`) → Spalte `A` sperren, Zeile offen: **`$A3`**.',
              'Menge liegt in der oberen Kopfzeile (`B2:D2`) → Zeile `2` sperren, Spalte offen: **`B$2`**.',
              'Fertige Formel in `B3`: **`=($A3-$B$7)*B$2-$B$8`** → nach rechts und unten ziehen: in `C4` (`50 €`, `800 Stk`) ergibt `(50 - 30) * 800 - 12000 = +4.000 €`!',
            ],
            code: '=($A3-$B$7)*B$2-$B$8',
            answer: 'Mit nur 1 Formel (kopiert über `B3:D5`) entsteht die komplette 3×3-Sensitivitätsmatrix von `-7.000 €` bis `+18.000 €`.',
            checkpoint: {
              afterStep: 3,
              question: 'Was steht nach dem Kopieren von `=($A3-$B$7)*B$2-$B$8` von `B3` nach rechts unten in Zelle `D5`?',
              options: [
                '`=($A5-$B$7)*D$2-$B$8` (Preis `60 €` × Menge `1.000 Stk` → `+18.000 €`)',
                '`=($C5-$B$7)*B$4-$B$8`',
                '`=($A3-$B$7)*B$2-$B$8`',
              ],
              correct: 0,
              explain: '`$A3` wandert nach unten zu `$A5` (`60 €`), `B$2` wandert nach rechts zu `D$2` (`1.000 Stk`), und `$B$7`/`$B$8` bleiben eisern fixiert!',
            },
            whatIf: {
              question: 'Wie findest du zusätzlich heraus, bei welcher exakten Menge das Produkt bei `50 €` Preis genau `0 €` Gewinn macht?',
              answer: 'Per Break-Even-Formel `=12000/(50-30) = 600 Stück` (oder per Zielwertsuche: Zielzelle Gewinn → Zielwert `0` → Veränderbare Zelle Menge).',
            },
          },
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede betriebswirtschaftliche Fragestellung dem passenden Excel-Analyse-Werkzeug zu.',
              groups: ['Zielwertsuche (Goal Seek)', '2D-Sensitivitätsmatrix', 'Best / Base / Worst (WAHL-Schalter)'],
              items: [
                { text: 'Welchen Verkaufspreis brauchen wir exakt, damit der Kapitalwert `0 €` erreicht?', group: 0 },
                { text: 'Wie schwankt das EBIT bei 5 verschiedenen Zinssätzen × 5 Wachstumsraten gleichzeitig?', group: 1 },
                { text: 'Das gesamte 5-Jahres-Modell per Klick zwischen Rezession, Plan und Boom umschalten', group: 2 },
                { text: 'Ab welcher Stückzahl deckt der Deckungsbeitrag exakt die Jahresfixkosten?', group: 0 },
                { text: 'Heatmap aus roten Verlust- und grünen Gewinnfeldern für Preis × Absatz bauen', group: 1 },
              ],
              hints: ['1 Wert rückwärts = Zielwertsuche; 2 Treiber als Matrix = 2D-Sensitivität; viele Annahmen als Paket = Szenario-Schalter.'],
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Baue diesen **Break-Even- & Zielgewinn-Rechner** live auf: Berechne **DB pro Stück** (`B6 = Preis - VarKosten`), **Break-Even-Menge** (`B7 = Fixkosten / DB`), **Break-Even-Umsatz** (`B8 = Break-Even-Menge * Preis`) und die **Menge für den Zielgewinn** (`B9 = (Fixkosten + Zielgewinn) / DB`).',
              rows: [
                ['Parameter / KPI', 'Wert'],
                ['Verkaufspreis (€)', '80'],
                ['Var. Kosten (€)', '50'],
                ['Fixkosten (€)', '12000'],
                ['Zielgewinn (€)', '6000'],
                ['DB pro Stück (€)', ''],
                ['Break-Even-Menge', ''],
                ['Break-Even-Umsatz', ''],
                ['Menge Zielgewinn', ''],
              ],
              expect: {
                B6: '=B2-B3',
                B7: '=B4/B6',
                B8: '=B7*B2',
                B9: '=(B4+B5)/B6',
              },
              hints: [
                '`B6` = `=B2-B3` (`30 €` DB/Stk); `B7` = `=B4/B6` (`400` Stück).',
                '`B8` = `=B7*B2` (`32.000 €`); `B9` = `=(B4+B5)/B6` (`600` Stück).',
              ],
              explain: 'Ab `400` Stück (`32.000 €` Umsatz) sind die Fixkosten gedeckt; für `6.000 €` Gewinn braucht es genau `600` Stück!',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Profi-Challenge **2D-Sensitivitätsmatrix mit gemischten `$`-Bezügen**! Berechne für alle 9 Felder (`B3:D5`) den Gewinn `=(Preis - VarKosten) * Menge - Fixkosten` (`VarKosten` in `$B$7`, `Fixkosten` in `$B$8`, Preise in `$A3:$A5`, Mengen in `B$2:D$2`).',
              rows: [
                ['Gewinn-Matrix', 'Menge:', '', ''],
                ['Preis \\ Menge', '500', '800', '1000'],
                ['40', '', '', ''],
                ['50', '', '', ''],
                ['60', '', '', ''],
                ['Annahmen:', '', '', ''],
                ['Var. Kosten', '30', '', ''],
                ['Fixkosten', '12000', '', ''],
              ],
              expect: {
                B3: '=($A3-$B$7)*B$2-$B$8',
                C3: '=($A3-$B$7)*C$2-$B$8',
                D3: '=($A3-$B$7)*D$2-$B$8',
                B4: '=($A4-$B$7)*B$2-$B$8',
                C4: '=($A4-$B$7)*C$2-$B$8',
                D4: '=($A4-$B$7)*D$2-$B$8',
                B5: '=($A5-$B$7)*B$2-$B$8',
                C5: '=($A5-$B$7)*C$2-$B$8',
                D5: '=($A5-$B$7)*D$2-$B$8',
              },
              hints: [
                'Starte in `B3` mit `=($A3-$B$7)*B$2-$B$8` — `$A3` sperrt die Preis-Spalte, `B$2` die Mengen-Zeile!',
                'Übertrage das Muster auf alle 9 Felder (z. B. `C4`: `=($A4-$B$7)*C$2-$B$8` = `+4.000`, `D5` = `+18.000`).',
              ],
              explain: 'Zeile `40 €` bleibt überall im Verlust (`-7k / -4k / -2k`); bei `50 €` kippt das Projekt ab `800 Stk` klar ins Plus (`+4k / +8k`); bei `60 €` gewinnst du in allen Mengen (`+3k / +12k / +18k`)!',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'In einer 2D-Sensitivitätsmatrix (Preise in `A3:A5`, Mengen in `B2:D2`, Annahmen in `$B$7` und `$B$8`) liefert `B3` zwar richtig `-7000`, aber alle nach rechts und unten kopierten Zellen zeigen absurde Fantasiewerte! Finde den Fehler.',
              steps: [
                'Preise stehen in Spalte `A` (`A3:A5`), Mengen in Zeile `2` (`B2:D2`).',
                'In `B3` wird eingetragen: `=(A$3-$B$7)*$B2-$B$8`',
                'Beim Kopieren nach `C4` entsteht `=(B$3-$B$7)*$B3-$B$8` — die Formel rechnet plötzlich mit dem Nachbar-Gewinn statt Preis & Menge!',
              ],
              errorIndex: 1,
              fixes: [
                'Die `$`-Sperren tauschen: `$A3` (Spalte `A` fix) und `B$2` (Zeile `2` fix) → `=($A3-$B$7)*B$2-$B$8`',
                'Alle `$`-Zeichen komplett entfernen',
                'Beide Zellen absolut auf `$A$3` und `$B$2` sperren',
              ],
              correctFix: 0,
              hints: ['Schau genau, wo das `$` in `A$3` und `$B2` sitzt — genau spiegelverkehrt!'],
              explain: '`A$3` sperrt die Zeile statt der Spalte, `$B2` sperrt die Spalte statt der Zeile — richtig ist `$A3` und `B$2`!',
            },
            {
              type: 'order',
              afterBite: 0,
              level: 3,
              prompt: 'Bringe die Schritte für eine Zielwertsuche zum Finden des Break-Even-Preises in die richtige Reihenfolge.',
              items: [
                'Sicherstellen, dass `Verkaufspreis` (`B2`) eine reine Eingabezelle und `Gewinn` (`B6`) eine davon abhängige Formelzelle ist',
                'Menü `Daten → Was-wäre-wenn-Analyse → Zielwertsuche` öffnen',
                'Zielzelle `B6` (Gewinn), Zielwert `0` und Veränderbare Zelle `B2` (Preis) eintragen',
                'Mit OK ausführen und das gefundene Ergebnis gegen die GuV-Plausibilität prüfen',
              ],
              hints: ['Erst Modell-Voraussetzung prüfen, dann Dialog öffnen, Parameter setzen, Ergebnis bestätigen.'],
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 24 ---------- */
      {
        id: 'sexc-l24',
        title: 'Best Practices für Management-Dashboards',
        goal: 'Prüfbare Finanzmodelle und Dashboards nach dem IPO-Prinzip und dem internationalen Farbcode (Blau/Schwarz/Grün) strukturieren, versteckte Hardcodes eliminieren, automatische Kontrollsummen einbauen und Excel-Audit-Tools sicher anwenden.',
        set: makeSet('sexc-l24-set', now, {
          kind: 'software',
          topic: 'IPO-Architektur, Farbcode, Kontrollsummen & Modell-Audit',
          intro: 'Zwischen einer wackeligen Privat-Tabelle und einem vorstandsreifen Finanzmodell liegen keine Geheimfunktionen, sondern Disziplin: klare IPO-Trennung, Farbcodes, null Hardcodes und eingebaute Kontrollsummen.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Finale Prüfung: Dein Dashboard vor dem Vorstand',
            role: 'Lead Financial Modeling Architect',
            setting: 'Morgen früh präsentiert der CFO dein Quartals- und Szenario-Dashboard. Ein einziger versteckter Hardcode oder eine nicht abgestimmte Summe würde das Vertrauen ins gesamte Modell zerstören.',
            goal: 'Das IPO-Prinzip, den Blau-Schwarz-Grün-Farbcode und Kontrollsummen-Audits in zwei finalen Live-Capstone-Sheets anwenden und eine wasserdichte Audit-Checkliste beherrschen.',
          },
          glossary: [
            { term: 'IPO-Prinzip', def: 'Strikte Trennung jedes Excel-Modells in **Inputs** (Annahmen), **Processing** (Rechenlogik) und **Output** (Dashboard & Charts).' },
            { term: 'Finanzmodell-Farbcode', def: 'Weltweiter Standard (Investmentbanking & Controlling): **Blau** = manuelle Eingabe (Hardcode/Input), **Schwarz** = Formel auf demselben Blatt, **Grün** = Verknüpfung von einem anderen Blatt.' },
            { term: 'Versteckter Hardcode', def: 'Todsünde im Financial Modeling: fest eingetippte Zahl mitten in einer Formel (z. B. `=B2*1,19` statt `=B2*(1+$B$9)`), die bei Annahmen-Änderungen unbemerkt veraltet!' },
            { term: 'Kontrollsumme (Audit-Check)', def: 'Dedizierte Prüfzeile, die zwei unabhängige Rechenwege voneinander abzieht (z. B. `=F6-(F4-F5)` oder `Aktiva - Passiva`) — im fehlerfreien Modell muss sie exakt `0` anzeigen.' },
          ],
          commands: [
            { cmd: 'Strg+# (DE) / Ctrl+~ (EN)', shortcut: 'Ctrl+#', where: 'Arbeitsblatt', desc: 'Blendet alle Formeln gleichzeitig ein — entlarvt inkonsistente Formeln sofort' },
            { cmd: 'Formeln → Spur zum Vorgänger / Nachfolger', where: 'Menüband Formeln', desc: 'Zeichnet blaue Pfeile zu allen Zellen, die eine Formel füttern oder von ihr abhängen' },
            { cmd: 'F9 (in Bearbeitungsleiste)', shortcut: 'F9', where: 'Markierter Formelteil', desc: 'Wertet nur den markierten Teilausdruck live aus (danach `Esc` drücken!)' },
            { cmd: 'Ansicht → Gitternetzlinien ausblenden', where: 'Output-Dashboard', desc: 'Verwandelt ein technisches Tabellenblatt in ein ruhiges Management-Dashboard' },
          ],
          hook: {
            title: 'Erst tippen: Woran erkennt ein Finanzprofi in 2 Sekunden, welche Zellen er ändern darf?',
            text: 'Du öffnest ein fremdes 5-Jahres-Finanzmodell und willst den Steuersatz anpassen — ohne aus Versehen eine Formel zu überschreiben. Woran erkennst du nach internationalem Standard sofort reine Eingabezellen?',
            analogy: 'Wie farbige Schalter im Cockpit: Blau heißt „hier darfst du drehen“, Schwarz heißt „Finger weg, hier rechnet die Maschine“!',
            check: {
              type: 'choice',
              q: 'Wofür steht **blaue Schriftfarbe** im internationalen Financial-Modeling-Standard?',
              options: [
                'Für reine **manuelle Eingaben (Inputs / Annahmen)** ohne Formel',
                'Für Formeln, die einen Fehler enthalten',
                'Für Verknüpfungen aus anderen Tabellenblättern',
              ],
              correct: 0,
              why: 'Blau = Input (Hardcode), Schwarz = Formel auf demselben Blatt, Grün = Link von einem anderen Blatt!',
            },
          },
          figures: [
            {
              caption: 'Die IPO-Architektur trennt Annahmen, Rechenlogik und Management-Output sauber voneinander.',
              diagram: ipoDashboardDiagram,
            },
            {
              caption: 'Der weltweite Finanzmodell-Farbcode spart Prüfern und Kollegen Stunden an Sucharbeit.',
              diagram: {
                type: 'compare',
                title: 'Internationaler Schrift-Farbcode in Excel-Modellen',
                columns: [
                  {
                    title: 'Blau (Input)',
                    items: [
                      'Harte Eingaben & Annahmen',
                      'Steuersatz, Zins, Stückpreis',
                      'Hier darf der Nutzer testen!',
                    ],
                  },
                  {
                    title: 'Schwarz (Blatt-Formel)',
                    items: [
                      'Formeln auf demselben Blatt',
                      'z. B. =B2-B3 oder =SUMME(...)',
                      'Konsistent über alle Spalten!',
                    ],
                  },
                  {
                    title: 'Grün (Blatt-Link)',
                    items: [
                      'Verknüpfung zu anderem Blatt',
                      'z. B. =Annahmen!$B$4',
                      'Zeigt Datenfluss ins Dashboard',
                    ],
                  },
                ],
              },
            },
          ],
          bites: [
            {
              title: 'IPO-Architektur & der internationale Blau-Schwarz-Grün-Farbcode',
              text: 'Ein wartbares Excel-Modell folgt strikt dem **IPO-Prinzip**: (1) **Inputs** (ein zentrales Annahmen-Blatt oder sauber abgesetzter blauer Eingabeblock), (2) **Processing** (das eigentliche Rechenmodell mit einheitlichen, von links nach rechts durchkopierten Spaltenformeln) und (3) **Output** (das ruhige Executive Dashboard mit KPI-Karten, Szenario-Vergleich und klaren Diagrammen — ohne Gitternetzlinien!). Dazu kommt der **internationale Farbcode**: **Blau** = harte Eingabe, **Schwarz** = Formel auf demselben Blatt, **Grün** = Bezug auf ein anderes Blatt. Jede Zahl existiert genau **einmal** als Quelle (*Single Source of Truth*)!',
              analogy: 'IPO ist wie ein Restaurant: Vorratskammer (Inputs), Küche (Berechnung) und stilvoller Gastraum (Dashboard) — niemals kocht man mitten auf dem Gästetisch!',
              takeaway: 'Trenne Inputs, Rechnung und Output konsequent und nutze den Farbcode Blau (Input) / Schwarz (Blatt-Formel) / Grün (Blatt-Link).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Auf dem Blatt `Dashboard` steht in Zelle `C4` die Formel `=GuV!F6` (Jahres-EBIT vom Rechenblatt). Welche Schriftfarbe bekommt `C4` nach internationalem Standard?',
                options: ['**Grün** (Verknüpfung von einem anderen Arbeitsblatt)', '**Blau** (harte Eingabe)', '**Schwarz** (Formel innerhalb desselben Blatts)'],
                correct: 0,
                why: 'Bezüge auf andere Blätter derselben Arbeitsmappe werden grün formatiert — so sieht jeder sofort, dass die Zahl aus einem anderen Tab eingespeist wird.',
              },
            },
            {
              title: 'Keine versteckten Hardcodes & die Kraft eingebauter Kontrollsummen',
              text: 'Die häufigste Fehlerquelle in Firmen-Tabellen sind **versteckte Hardcodes mitten in Formeln** wie `=B2*1,19` oder `=C4-5000`: Ändert sich nächstes Jahr der Steuersatz oder eine Pauschale, vergisst garantiert jemand eine dieser versteckten Stellen! **Lösung:** Jede Konstante bekommt eine beschriftete blaue Input-Zelle (`=B2*(1+$B$9)`). Zweite Profi-Pflicht sind **eingebaute Kontrollsummen (Checks)**: Vergleiche z. B. `Jahres-EBIT (Summe Q1–Q4)` minus `(Jahres-Rohertrag − Jahres-OpEx)` → **`=F6-(F4-F5)`**. Steht dort exakt **`0`** (oder ein Master-Check oben auf dem Dashboard zeigt `"OK"`), stimmen Horizontal- und Vertikalrechnung zu 100 % überein!',
              analogy: 'Eine Kontrollsumme ist wie der doppelte Kassensturz am Abend: Wenn zwei unabhängige Wege denselben Betrag liefern (Differenz = `0`), kannst du ruhig schlafen.',
              takeaway: 'Niemals Zahlen in Formeln verstecken (`=B2*1,19` → Tabu!) und immer redundante Kontrollsummen einbauen, die exakt `0` ergeben müssen.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Es ist gute Praxis, feste Prozentsätze wie `*1,19` direkt in 40 verschiedene Umsatzformeln einzutippen, damit niemand die Annahmezelle versehentlich ändern kann.',
                answer: false,
                why: 'Genau umgekehrt! Versteckte Hardcodes sind Wartungs-Albträume — eine einzige zentrale Input-Zelle (`$B$9`) macht Änderungen sofort nachvollziehbar und fehlerfrei.',
              },
            },
            {
              title: 'Die 5-Minuten-Audit-Checkliste vor jeder Abgabe',
              text: 'Bevor du eine Excel-Mappe an Chef, Kunden oder Prüfer schickst, gehst du wie ein Pilot deine **Pre-Flight-Audit-Checkliste** durch: (1) **`Strg+#`** (Formelansicht): Alle Spaltenformeln in einer Zeile müssen identisch aufgebaut sein — Ausreißer fallen sofort ins Auge! (2) **Spur zum Vorgänger / Nachfolger** (*Formeln → Formelüberwachung*): Prüft, ob keine Eingabezelle „tot“ (ungenutzt) ist und ob Summen alle Zeilen einschließen. (3) **Teilausdruck mit `F9`** in der Bearbeitungsleiste prüfen (unbedingt mit **`Esc`** verlassen, sonst wird das Ergebnis als Hardcode eingefroren!). (4) **Alle PivotTables & Power Queries aktualisieren (`Strg+Alt+F5`)**. (5) **Kontrollsummen = `0`**, **Druckbereich & Start-Cursor auf `A1`** des Dashboards setzen!',
              analogy: 'Kein Pilot hebt ohne Checkliste ab — 5 Minuten strukturiertes Audit verhindern 95 % aller peinlichen Zahlenfehler in Meetings.',
              takeaway: 'Vor jedem Versand: `Strg+#` (Formelkonsistenz), Vorgänger/Nachfolger, `Strg+Alt+F5` (Refresh), Kontrollsummen = `0` und Cursor sauber auf Dashboard `A1`!',
              pitfall: 'Wer in der Bearbeitungsleiste einen Formelteil mit `F9` auswertet und danach `Enter` statt `Esc` drückt, überschreibt die dynamische Formel dauerhaft mit einer starren Zahl!',
              check: {
                type: 'gap',
                prompt: 'Wenn du in der Bearbeitungsleiste einen Formelteil per `F9` kurz auswertest, welche Taste drückst du danach, damit die ursprüngliche Formel erhalten bleibt?',
                answer: ['Esc', 'Escape'],
                options: ['Esc', 'Enter', 'Tab', 'F4'],
                why: '`Esc` bricht die Bearbeitung ab und stellt die Formel sauber wieder her — `Enter` würde das berechnete Zwischenergebnis hart einzementieren!',
              },
            },
          ],
          example: {
            problem: 'Auditiere eine 4-Quartals-GuV (`Umsatz`, `COGS`, `Rohertrag`, `OpEx`, `EBIT`) inklusive Jahresspalte `F`, Jahres-EBIT-Marge und integriertem Kontrollsummen-Check.',
            steps: [
              'Einheitliche Spaltenformeln von Q1 (`B`) bis Q4 (`E`): `Rohertrag = B2-B3`, `EBIT = B4-B5`.',
              'Jahresspalte `F`: Alle Absolutzeilen horizontal summieren (`=SUMME(B2:E2)` bis `=SUMME(B6:E6)`).',
              'Jahres-EBIT-Marge in `F7`: **gewichtete Quote** `=F6/F2` (niemals Mittelwert der Quartalsmargen!).',
              'Audit-Check in `F8`: Vergleiche das horizontal summierte Jahres-EBIT (`F6`) mit der vertikalen Rechnung `(Jahres-Rohertrag - Jahres-OpEx)` → **`=F6-(F4-F5)`** muss exakt **`0`** ergeben!',
            ],
            code: 'Rohertrag: =B2-B3  |  EBIT: =B4-B5  |  Jahr: =SUMME(B6:E6)  |  Marge: =F6/F2  |  Audit-Check: =F6-(F4-F5) == 0',
            answer: 'Wenn jemand versehentlich Q4 aus der EBIT-Summe vergisst, springt der Audit-Check sofort von `0` auf `-65` — der Fehler fliegt vor dem Meeting auf!',
            checkpoint: {
              afterStep: 3,
              question: 'Warum prüft `=F6-(F4-F5)` tatsächlich auf Fehler, statt trivialerweise immer `0` zu sein?',
              options: [
                'Weil `F6` **horizontal** über die Quartale (`SUMME(B6:E6)`) summiert wird, während `F4-F5` **vertikal** aus den Jahressummen rechnet — ein abgeschnittener Bereich oder Hardcode fällt sofort auf!',
                'Weil `F4` und `F5` immer gleich groß sind',
                'Weil Excel negative Zahlen in `F8` verbietet',
              ],
              correct: 0,
              explain: 'Genau das ist das Geheimnis echter Kreuzsummen-Checks: Zwei unabhängige Rechenpfade (horizontal vs. vertikal) prüfen sich gegenseitig!',
            },
            whatIf: {
              question: 'Wie überwachst du 10 verschiedene Audit-Checks in einer großen Mappe auf einen Blick?',
              answer: 'Fasse alle Checks auf dem Dashboard in einer Master-Prüfzelle zusammen (z. B. `=SUMME(Check1:Check10)` oder mit Beträgen `ABS`) und färbe sie per bedingter Formatierung knallrot, sobald das Ergebnis ungleich `0` ist!',
            },
          },
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Zelle dem internationalen Financial-Modeling-Schriftfarbcode zu.',
              groups: ['Blau (Input / Annahme)', 'Schwarz (Formel im selben Blatt)', 'Grün (Link von anderem Blatt)'],
              items: [
                { text: 'Eingegebener Kalkulationszins `8,5 %` auf dem Annahmen-Blatt', group: 0 },
                { text: '`=B2-B3` für den Rohertrag direkt im GuV-Blatt', group: 1 },
                { text: '`=GuV!F6` auf dem Management-Dashboard', group: 2 },
                { text: 'Szenario-Schalter `2` (`Base Case`) im Steuerblock', group: 0 },
                { text: '`=SUMME(B6:E6)` in der Jahresspalte desselben Blatts', group: 1 },
                { text: '`=Annahmen!$B$4` als Steuersatz-Bezug im Rechenblatt', group: 2 },
              ],
              hints: ['Reine Zahl = Blau; Formel im selben Tab = Schwarz; Bezug mit `!` auf anderen Tab = Grün.'],
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'In einem Vertriebs-Dashboard wurde der MwSt-Satz im Annahmen-Block von `19 %` auf `20 %` (Österreich) umgestellt — doch die Brutto-Umsätze in Spalte `D` ändern sich nicht! Finde die Ursache.',
              steps: [
                'Auf dem Annahmen-Blatt steht in `$B$9` die blaue Eingabezelle `MwSt = 20%`.',
                'In Spalte `C` stehen die Netto-Umsätze (`C2:C50`).',
                'In Spalte `D` steht die Formel `=C2*1,19` (als schwarze Formel).',
                'Nach dem Umschalten von `$B$9` auf `20%` rechnet Spalte `D` stillschweigend weiter mit `19 %`.',
              ],
              errorIndex: 2,
              fixes: [
                'Versteckten Hardcode `1,19` entfernen und zentral auf die Annahmezelle verweisen: `=C2*(1+$B$9)`',
                'Die Schriftfarbe von Spalte `D` auf Blau ändern',
                'Die PivotTable mit `Alt+F5` aktualisieren',
              ],
              correctFix: 0,
              hints: ['Wo steckt der versteckte Hardcode in einer Formel?'],
              explain: 'In `=C2*1,19` ist der alte Steuersatz fest einbetoniert! Nur `=C2*(1+$B$9)` macht das Modell wirklich steuerbar.',
            },
            {
              type: 'sheet',
              level: 2,
              prompt: 'Capstone-Sheet 1: Baue das **Best/Base/Worst-Szenario-Dashboard** fertig! Berechne für alle drei Szenarien das **EBIT** (`B4:D4`), die **EBIT-Marge** (`B5:D5`), die **Spanne Best minus Worst** (`E2:E5`) sowie den **Audit-Check** (`E6 = E4-(E2-E3)`, muss exakt `0` ergeben!).',
              rows: [
                ['Kennzahl', 'Worst', 'Base', 'Best', 'Spanne'],
                ['Umsatz', '80000', '100000', '125000', ''],
                ['Kosten', '76000', '82000', '90000', ''],
                ['EBIT', '', '', '', ''],
                ['EBIT-Marge', '', '', '', ''],
                ['Check Spanne', '', '', '', ''],
              ],
              expect: {
                E2: '=D2-B2',
                E3: '=D3-B3',
                B4: '=B2-B3',
                C4: '=C2-C3',
                D4: '=D2-D3',
                E4: '=D4-B4',
                B5: '=B4/B2',
                C5: '=C4/C2',
                D5: '=D4/D2',
                E5: '=D5-B5',
                E6: '=E4-(E2-E3)',
              },
              hints: [
                'EBIT in `B4:D4`: `=B2-B3` usw.; EBIT-Marge in `B5:D5`: `=B4/B2` usw.',
                'Spanne in Spalte `E`: `=D2-B2` (`Best - Worst`) bis `E5`; Check in `E6`: `=E4-(E2-E3)` ergibt exakt `0`!',
              ],
              explain: 'EBIT steigt von `4.000` (`5 %`) über `18.000` (`18 %`) auf `35.000` (`28 %`) — Spanne `+31.000 €` (`+23 Pp.`), Check `E6 = 0`!',
            },
            {
              type: 'sheet',
              level: 3,
              prompt: 'Capstone-Sheet 2 (Management-GuV & Kontrollsummen-Audit): Berechne für alle vier Quartale **Rohertrag** (`B4:E4`) und **EBIT** (`B6:E6`), die komplette **Jahresspalte** (`F2:F6` mit `=SUMME(...)`), die gewichtete **Jahres-EBIT-Marge** (`F7 = F6/F2`) und den **Kreuzsummen-Audit-Check** (`F8 = F6-(F4-F5)` = `0`!).',
              rows: [
                ['GuV (T€)', 'Q1', 'Q2', 'Q3', 'Q4', 'Jahr'],
                ['Umsatz', '200', '240', '260', '300', ''],
                ['COGS', '80', '96', '104', '120', ''],
                ['Rohertrag', '', '', '', '', ''],
                ['OpEx', '90', '95', '100', '115', ''],
                ['EBIT', '', '', '', '', ''],
                ['EBIT-Marge', '', '', '', '', ''],
                ['Audit-Check', '', '', '', '', ''],
              ],
              expect: {
                F2: '=SUMME(B2:E2)',
                F3: '=SUMME(B3:E3)',
                B4: '=B2-B3',
                C4: '=C2-C3',
                D4: '=D2-D3',
                E4: '=E2-E3',
                F4: '=SUMME(B4:E4)',
                F5: '=SUMME(B5:E5)',
                B6: '=B4-B5',
                C6: '=C4-C5',
                D6: '=D4-D5',
                E6: '=E4-E5',
                F6: '=SUMME(B6:E6)',
                F7: '=F6/F2',
                F8: '=F6-(F4-F5)',
              },
              hints: [
                'Rohertrag `B4`: `=B2-B3`; EBIT `B6`: `=B4-B5` (jeweils für `B` bis `E`).',
                'Jahresspalte `F2:F6`: jeweils `=SUMME(B...:E...)`; Jahresmarge `F7`: `=F6/F2`; Audit-Check `F8`: `=F6-(F4-F5)` (= `0`).',
              ],
              explain: 'Jahresumsatz `1.000 T€`, Rohertrag `600 T€`, OpEx `400 T€`, EBIT `200 T€` (`20 %` Marge) — und Audit-Check `F8 = 0` bestätigt 100 % Konsistenz!',
            },
            {
              type: 'case',
              level: 3,
              facts: 'Eine Kollegin schickt dir 30 Minuten vor einer Vorstandssitzung eine Excel-Mappe zur Endabnahme. Beim kurzen Öffnen fällt dir auf: (1) Alle Rohdaten, Annahmen, Zwischenrechnungen und Charts liegen wild durcheinander auf einem einzigen Tab; (2) in 12 Zellen steckt `=C5*0,19` als harter Steuersatz; (3) zwei PivotTables wurden seit gestern nicht aktualisiert; (4) das Umsatz-Säulendiagramm startet auf der Y-Achse bei `80 Mio. €`; (5) es gibt keine einzige Kontrollsumme.',
              question: 'Erstelle eine priorisierte 5-Punkte-Audit- & Reparatur-Checkliste, mit der du die Mappe systematisch auf vorstandsreifes Niveau bringst — inklusive konkreter Excel-Werkzeuge/Kürzel.',
              rubric: [
                { criterion: 'IPO-Trennung (Inputs / Berechnung / Output) + Anwendung des Farbcodes (Blau / Schwarz / Grün)', points: 3 },
                { criterion: 'Beseitigung versteckter Hardcodes (`=C5*0,19` → zentrale Input-Zelle) & Prüfung per `Strg+#` / Vorgänger-Spuren', points: 3 },
                { criterion: 'Aktualisierung aller PivotTables/Queries (`Strg+Alt+F5`) + Einbau redundanter Kontrollsummen (`Check = 0`)', points: 2 },
                { criterion: 'Diagramm-Fix (Y-Achse bei Säulen auf `0` setzen, Gitternetzlinien ausblenden, Cursor auf Dashboard `A1`)', points: 2 },
              ],
              solution: '1. **Struktur & Farbcode (IPO):** Trenne das Chaos in drei klare Tabs (`Annahmen` in Blau, `Modell/GuV` mit konsistenten schwarzen Zeilenformeln, `Dashboard` mit grünen Verknüpfungen, ohne Gitternetzlinien).\n2. **Hardcodes eliminieren & Formeln prüfen:** Drücke `Strg+#` (Formelansicht), ersetze alle `=C5*0,19` durch einen Bezug auf die zentrale Input-Zelle `Annahmen!$B$4` und prüfe mit *Spur zum Vorgänger/Nachfolger*, dass keine Zelle tot oder inkonsistent ist.\n3. **Kontrollsummen einbauen:** Ergänze mindestens eine Kreuzsummen-Prüfung (z. B. `Jahres-EBIT_horizontal - (Rohertrag - OpEx) = 0`) und verknüpfe sie mit einer Master-Check-Anzeige auf dem Dashboard.\n4. **Daten aktualisieren:** Drücke `Strg+Alt+F5` (*Alle aktualisieren*), damit alle PivotTables und Power Queries den aktuellen Stand zeigen.\n5. **Chart- & Präsentations-Finish:** Setze das Y-Achsen-Minimum des Säulendiagramms zwingend auf `0` (ehrliche Proportionen!), prüfe Druckbereich und speichere die Mappe mit dem Cursor auf `A1` des Dashboards.',
              hints: [
                'Arbeite alle 5 genannten Problemstellen ab: IPO + Farbcode, Hardcodes + `Strg+#`, `Strg+Alt+F5`, `Check = 0`, Y-Achse `0`!',
              ],
            },
          ],
          bossIndex: 4,
        }),
      },
    ],
    test: makeSet('sexc-st6-test', now, {
      kind: 'software',
      topic: 'Stufentest Stufe 6: Finanzmodelle, Sensitivität & Dashboards',
      intro: 'Das große Finale: Beweise in 5 anspruchsvollen Aufgaben — darunter zwei Live-Finanzmodell-Sheets —, dass du NBW, Tilgungspläne, Sensitivitäten und prüfbare Dashboards auf Profi-Niveau beherrschst!',
      tasks: [
        {
          type: 'spotError',
          prompt: 'Warum liefert diese Kapitalwert-Berechnung (`B2 = -5000` in `t = 0`, `B3:B4` = Rückflüsse in `t = 1..2`, Zins `10%` in `B6`) einen um 10 % zu kleinen Kapitalwert?',
          steps: [
            'Anfangsinvestition `-5000` steht in `B2` (`t = 0`).',
            'Rückflüsse `3300` und `3025` stehen in `B3:B4` (`t = 1` und `t = 2`).',
            'Eingetragene Formel: `=NBW(B6; B2:B4)`',
            'Excel liefert `+454,55` statt dem wahren Kapitalwert `+500,00`.',
          ],
          errorIndex: 2,
          fixes: [
            '`B2` aus `NBW()` herausnehmen und außen addieren: `=NBW(B6; B3:B4) + B2`',
            '`B2` von `-5000` auf `+5000` ändern',
            '`NBW` durch `IKV` ersetzen',
          ],
          correctFix: 0,
          hints: ['Excels `NBW()` zinst bereits den ersten Zellenwert im Bereich durch `(1+r)^1` ab!'],
        },
        {
          type: 'sheet',
          prompt: 'Stufentest Live-Sheet 1 (Investitions-Barwert): Berechne für jede Periode den **Barwert** (`C2:C4` mit `=B2/(1+$B$6)^A2`) und summiere sie in `C5` zum **Kapitalwert (NBW)**.',
          rows: [
            ['Jahr t', 'Cashflow', 'Barwert'],
            ['0', '-5000', ''],
            ['1', '3300', ''],
            ['2', '3025', ''],
            ['Kapitalwert', '', ''],
            ['Zins r', '10%', ''],
          ],
          expect: {
            C2: '=B2/(1+$B$6)^A2',
            C3: '=B3/(1+$B$6)^A3',
            C4: '=B4/(1+$B$6)^A4',
            C5: '=SUMME(C2:C4)',
          },
          hints: [
            'In `C2`: `=B2/(1+$B$6)^A2` (für `t=0` bleibt `-5000`, `t=1` ergibt `3000`, `t=2` ergibt `2500`).',
            'Kapitalwert in `C5`: `=SUMME(C2:C4)` = `+500`!',
          ],
          explain: 'Barwerte `-5.000 + 3.000 + 2.500 = +500` Kapitalwert — Investition lohnt sich klar!',
        },
        {
          type: 'sheet',
          prompt: 'Stufentest Live-Sheet 2 (2-Jahres-Annuitätenplan): Vervollständige **Zins** (`C2:C3`), **Tilgung** (`D2:D3`), **Ende** (`F2:F3`), Übertrag **Anfang** (`B3 = F2`) sowie die **Summen** (`C4`, `D4`). Zinssatz `5%` steht in `$B$5`.',
          rows: [
            ['Jahr', 'Anfang', 'Zins', 'Tilgung', 'Rate', 'Ende'],
            ['1', '10000', '', '', '5378,05', ''],
            ['2', '', '', '', '5378,05', ''],
            ['Summe', '', '', '', '', ''],
            ['Zinssatz', '5%', '', '', '', ''],
          ],
          expect: {
            C2: '=B2*$B$5',
            D2: '=E2-C2',
            F2: '=B2-D2',
            B3: '=F2',
            C3: '=B3*$B$5',
            D3: '=E3-C3',
            F3: '=B3-D3',
            C4: '=SUMME(C2:C3)',
            D4: '=SUMME(D2:D3)',
          },
          hints: [
            'Jahr 1: `C2 = B2*$B$5` (`500`), `D2 = E2-C2` (`4878,05`), `F2 = B2-D2` (`5121,95`).',
            'Jahr 2: `B3 = F2`, dann identische Formeln; Summen in `C4` und `D4` per `=SUMME(...)`.',
          ],
          explain: 'Gesamtzinsen `756,10`, Gesamttilgung `10.000`, Restschuld Ende Jahr 2 = `≈ 0`!',
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Konzept dem passenden Bereich professioneller Excel-Finanzmodelle zu.',
          groups: ['Farbcode & IPO-Architektur', 'Was-wäre-wenn & Sensitivität', 'Modell-Audit & Qualitätssicherung'],
          items: [
            { text: 'Blaue Schrift für Inputs, Schwarz für Blatt-Formeln, Grün für Blatt-Links', group: 0 },
            { text: 'Gemischte Bezüge (`$A3` und `B$2`) in einer 2D-Gewinnmatrix', group: 1 },
            { text: 'Kontrollsumme `=F6-(F4-F5)` muss exakt `0` ergeben', group: 2 },
            { text: 'Zielwertsuche zum Rückwärts-Ermitteln der Break-Even-Menge', group: 1 },
            { text: 'Formelansicht (`Strg+#`) und „Spur zum Vorgänger“ vor Abgabe prüfen', group: 2 },
            { text: 'Szenario-Schalter `1/2/3` mit `=WAHL($B$1; Worst; Base; Best)`', group: 1 },
          ],
          hints: ['Struktur/Farben = IPO; Szenarien/Matrizen/Goal Seek = Was-wäre-wenn; Prüfwerkzeuge/Checks = Audit.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Regeln zeichnen ein professionelles, prüfbares Excel-Finanzmodell aus? (Wähle alle richtigen)',
          options: [
            'Strikte Trennung in Inputs, Berechnungen und Output-Dashboard (IPO-Prinzip).',
            'Keine versteckten Zahlen (Hardcodes) in Formeln — jede Konstante liegt in einer beschrifteten Input-Zelle.',
            'Nach einer Teilauswertung per `F9` in der Bearbeitungsleiste drückt man `Esc`, nicht `Enter`.',
            'Einheitliche Spaltenformeln sind unwichtig, solange man die Endergebnisse manuell abtippt.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Sind manuell abgetippte Endergebnisse jemals wartbar oder audit-sicher?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 6 (Capstone): Investitions-, Kredit- & Sensitivitäts-Dashboard',
      brief: 'Entwirf das vollständige Architektur- und Formelkonzept für eine Investitionsentscheidung eines mittelständischen Unternehmens: Kauf einer neuen CNC-Anlage für `100.000 €` (finanziert über ein 5-Jahres-Annuitätendarlehen zu `5 %` p.a., geplante Laufzeit 5 Jahre, Kalkulationszins `8 %`, variable Stückkosten `40 €`, Fixkosten `25.000 €/Jahr`, geplanter Verkaufspreis `75 €` bei `1.200 Stück/Jahr`). Das Modell muss für den CFO prüfbar, umschaltbar (Worst/Base/Best) und sensibel für Preis × Menge sein.',
      steps: [
        'Skizziere die **IPO-Blattstruktur** (Tabs, Blau/Schwarz/Grün-Farbcode, zentraler Szenario-Schalter mit `WAHL()`).',
        'Schreibe die konkreten Excel-Formeln für: (a) jährliche Kredit-Annuität (`RMZ`), (b) eine Zeile im Tilgungsplan (`Zins`, `Tilgung`, `Ende`) inkl. Null-Check am Ende, (c) Kapitalwert (`NBW` ohne `t=0`-Falle!) und Internen Zinsfuß (`IKV`).',
        'Formuliere die **eine** gemischte `$`-Formel für eine 2D-Sensitivitätsmatrix (`Preis` in `$A10:$A14` × `Menge` in `B$9:F$9`, `VarKosten` in `$B$4`, `Fixkosten` in `$B$5`) sowie die Break-Even-Menge.',
        'Definiere deine **Pre-Flight-Audit-Checkliste** (mindestens 3 konkrete Kontrollsummen bzw. Prüf-Shortcuts), bevor du die Mappe an den CFO übergibst.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Saubere IPO-Architektur (Inputs/Rechnung/Dashboard), Blau-Schwarz-Grün-Farbcode & WAHL()-Szenario-Schalter', points: 3 },
        { criterion: 'Fehlerfreie Formeln für Annuität (`RMZ`), Tilgungsplan-Zeile (`Zins`/`Tilgung`/`Ende`), `NBW` (`I_0` außen!) & `IKV`', points: 3 },
        { criterion: 'Korrekte 2D-Sensitivitätsformel mit gemischten `$`-Bezügen (`$A10` und `B$9`) + Break-Even-Formel', points: 2 },
        { criterion: 'Praxistaugliche Audit-Checkliste (Kontrollsummen = 0, keine Hardcodes, `Strg+#`, `Strg+Alt+F5`, ehrliche Chart-Achsen)', points: 2 },
      ],
      starter: `1. IPO-Blattstruktur, Farbcode & Szenario-Schalter:
- ...

2. Finanz- & Kreditformeln (RMZ, Tilgungsplan, NBW & IKV):
- ...

3. Break-Even & 2D-Sensitivitätsmatrix (gemischte $-Bezüge):
- ...

4. Pre-Flight-Audit-Checkliste für den CFO:
- ...`,
      solution: `1. IPO-Blattstruktur & Farbcode:
- Tab 1 „Annahmen“ (Blau = harte Inputs: Investition 100.000 €, Zins 5 %, Kalkulationszins 8 %, Worst/Base/Best-Spalten + Szenario-Schalter in $B$2 mit =WAHL($B$2; Worst; Base; Best)).
- Tab 2 „Modell“ (Schwarze einheitliche Zeilenformeln für GuV, Tilgungsplan, Cashflow & Investitionsrechnung; Bezüge zu „Annahmen“ in Grün).
- Tab 3 „Dashboard“ (Grüne KPI-Verknüpfungen: NBW, IKV, Break-Even, 2D-Heatmap & Wasserfall-Chart; Gitternetzlinien aus).

2. Finanz- & Kreditformeln:
- Jahres-Annuität: =RMZ(5%; 5; -100000) → 23.097,48 €/Jahr (bei Monatsraten zwingend 5%/12 und 5*12!).
- Tilgungsplan-Zeile: Anfang = Vorperiode_Ende; Zins = Anfang * $Zinssatz; Tilgung = Rate - Zins; Ende = Anfang - Tilgung (Audit-Check: Ende Jahr 5 = 0 & SUMME(Tilgung) = 100.000).
- Kapitalwert (ohne NBW-Falle!): =NBW(8%; Cashflows_Jahr1_bis_5) + Investition_Jahr0 (wobei Investition_Jahr0 = -100.000 negativ ist!).
- Interner Zinsfuß: =IKV(Cashflows_Jahr0_bis_5) (hier inkl. Jahr 0!).

3. Break-Even & 2D-Sensitivität:
- Break-Even-Menge: =25000/(75-40) = 714,3 → ab 715 Stück/Jahr in der Gewinnzone.
- 2D-Sensitivitätsformel in B10 (kopierbar auf B10:F14): =($A10-$B$4)*B$9-$B$5 (Spalte A für Preis fix, Zeile 9 für Menge fix, Annahmen voll absolut!).

4. Pre-Flight-Audit-Checkliste:
- Kontrollsummen: (a) Tilgungsplan Restschuld Ende Jahr 5 = 0; (b) GuV-Kreuzsumme Jahr_horizontal - vertikal = 0; (c) Master-Check auf Dashboard muss 0/"OK" anzeigen.
- Formel-Check per Strg+# (keine versteckten Hardcodes, einheitliche Spaltenformeln) und Spur zum Vorgänger/Nachfolger.
- Alle Pivots/Queries mit Strg+Alt+F5 aktualisieren, alle Säulen-Achsen bei 0 prüfen, Cursor sauber auf Dashboard A1 speichern.`,
    },
  };

  return [s4, s5, s6];
}
