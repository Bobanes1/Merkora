import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

export function buildLogicSkill(now: number): Skill {
  const cpuFlowDiagram = {
    type: 'flow' as const,
    title: 'Von-Neumann-Befehlszyklus',
    steps: ['FETCH (PC → RAM)', 'DECODE (IR analysieren)', 'EXECUTE (ALU rechnet)', 'PC + 1 (Nächster Takt)'],
  };

  const busFlowDiagram = {
    type: 'flow' as const,
    title: 'Speicherzugriff über die 3 Systembusse',
    steps: ['Adressbus (Zielort)', 'Steuerbus (READ/WRITE)', 'Decoder (RAM-Zelle)', 'Datenbus (Bits senden)'],
  };

  const s1: Stage = {
    id: 'sl-st1',
    name: 'Stufe 1: Zahlensysteme & Grundgatter',
    goal: 'Binär- und Hexadezimalzahlen sicher umrechnen, negative Zahlen im Zweierkomplement bilden und Grundgatter kombinieren.',
    sheet: `# Digitaltechnik Stufe 1 – Spickzettel

- **Binärstellen (8 Bit = 1 Byte):** \`128 | 64 | 32 | 16 | 8 | 4 | 2 | 1\` (4 Bit = 1 Nibble)
- **Hexadezimal (Basis 16):** 1 Hex-Ziffer = 4 Bit (\`0–9\`, \`A=10, B=11, C=12, D=13, E=14, F=15\`) · z. B. \`0x2A = 2×16 + 10 = 42\`
- **Zweierkomplement:** Linkes Bit (MSB) zählt negativ (4 Bit: \`-8\`, 8 Bit: \`-128\`); Negieren = **alle Bits invertieren + 1**
- **Grundgatter:** \`AND\` (beide 1), \`OR\` (mindestens eins 1), \`NOT\` (0 ↔ 1), \`XOR\` (verschieden → 1)
- **Universal-Gatter:** \`NAND = NOT (A AND B)\`, \`NOR = NOT (A OR B)\`
- **Wahrheitstabelle:** Bei \`n\` Eingängen exakt \`2^n\` Zeilen (2 Eingänge → 4 Zeilen, 3 → 8, 4 → 16)`,
    lessons: [
      {
        id: 'sl-l1',
        title: 'Binärzahlen & Stellenwerte',
        goal: 'Binärzahlen sicher ins Dezimalsystem umrechnen, abschätzen und Dezimalzahlen binär darstellen.',
        set: makeSet('sl-l1-set', now, {
          kind: 'java',
          topic: 'Das Binärsystem',
          intro: 'Computer kennen keine Ziffern 2–9 — nur Strom an (1) oder Strom aus (0).',
          style: 'discovery',
          hook: {
            title: 'Erst schätzen: Wie weit kommst du mit 8 Bits?',
            text: 'Ein Byte besteht aus genau **8 Schaltern** (Bits), die jeweils 0 oder 1 sein können. Wie groß ist die **größte Zahl** (ohne Vorzeichen), die in 1 Byte passt (`11111111`), wenn das kleinste Bit `1` und jedes linke Bit doppelt so viel zählt?',
            analogy: 'Wie Münzgewichte, die sich von rechts nach links immer verdoppeln: 1, 2, 4, 8, 16, 32, 64, 128.',
            check: {
              type: 'estimate',
              q: 'Größte darstellbare Zahl mit 8 Bits (`11111111`):',
              min: 64,
              max: 512,
              step: 1,
              unit: '',
              answer: 255,
              tolerance: 10,
              why: '`128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255` (insgesamt 256 Zustände inkl. der 0)!',
            },
          },
          bites: [
            {
              title: 'Zweierpotenzen statt Zehnerpotenzen',
              text: 'Rechts steht die `1`, links daneben die `2`, dann `4`, `8`, `16`. Überall dort, wo eine `1` steht, addierst du den Stellenwert — eine `0` bedeutet „nicht einpacken“.',
              analogy: 'Wie Gewichte auf einer Balkenwaage: Du hast genau ein 8g-, ein 4g-, ein 2g- und ein 1g-Gewicht.',
              takeaway: '`1010` im Binärsystem = `8 + 0 + 2 + 0 = 10`.',
              check: {
                type: 'choice',
                q: 'Welche Dezimalzahl steckt hinter der Binärzahl `1101`?',
                options: ['11', '13', '14'],
                correct: 1,
                why: '`8 + 4 + 0 + 1 = 13`.',
              },
            },
            {
              title: 'Schnelltrick für ungerade Zahlen & Zweierpotenzen',
              text: 'Nur das allerletzte Bit rechts hat den ungeraden Wert `1`. Steht ganz rechts eine `1`, ist die Zahl sofort **ungerade**; steht dort `0`, ist sie **gerade**. Und steht genau eine einzige `1` in der ganzen Zahl (z. B. `10000`), ist es eine exakte Zweierpotenz!',
              pitfall: 'Lies Stellenwerte nie von links bei 1 beginnend: Das ganz rechte Bit ist immer $2^0 = 1$.',
              takeaway: 'Endbit `1` = ungerade; jede weitere Stelle nach links verdoppelt den Wert.',
              check: {
                type: 'tf',
                statement: 'Die Binärzahl `101100` ist eine gerade Dezimalzahl.',
                answer: true,
                why: 'Genau! Ganz rechts steht eine `0`, daher steckt kein `1er`-Anteil darin (`32 + 8 + 4 = 44`).',
              },
            },
            {
              title: 'Dezimal zu Binär (Restwertmethode) & Bit-Einheiten',
              text: 'Um eine Dezimalzahl ins Binärsystem umzurechnen, teilst du sie wiederholt ganzzahlig durch `2` und notierst den Rest (`0` oder `1`). Die Reste von **unten nach oben** gelesen ergeben die Binärzahl! Gruppen aus **4 Bits** heißen **Nibble** (`16` Zustände: `0` bis `15`), Gruppen aus **8 Bits** ergeben **1 Byte** (`256` Zustände: `0` bis `255`).',
              analogy: 'Jede Halbierung schält das letzte Bit ab – genau wie man bei einer Dezimalzahl beim Teilen durch 10 die Einerstelle abspaltet.',
              takeaway: 'Mit `n` Bits lassen sich exakt `2^n` verschiedene Zustände darstellen (Werte `0` bis `2^n - 1`).',
              check: {
                type: 'choice',
                q: 'Wie viele verschiedene Zustände (inklusive `0`) lassen sich mit `4` Bits (einem Nibble) darstellen?',
                options: ['8', '15', '16'],
                correct: 2,
                why: 'Von `0000` (`0`) bis `1111` (`15`) sind es genau `2^4 = 16` verschiedene Zustände.',
              },
            },
          ],
          figures: [
            {
              caption: 'Stellenwerte eines 5-Bit-Wortes (jede Stelle links hat den doppelten Wert).',
              diagram: {
                type: 'bars',
                title: 'Bit-Wertigkeit von Bit 4 bis Bit 0',
                unit: '',
                bars: [
                  { label: 'Bit 4 (16)', value: 16 },
                  { label: 'Bit 3 (8)', value: 8 },
                  { label: 'Bit 2 (4)', value: 4 },
                  { label: 'Bit 1 (2)', value: 2 },
                  { label: 'Bit 0 (1)', value: 1 },
                ],
              },
            },
          ],
          example: {
            problem: 'Rechne die Dezimalzahl `19` ins Binärsystem um.',
            steps: [
              'Größte passende Zweierpotenz abziehen: `19 - 16 = 3` → Bit 16 ist `1`',
              '`8` und `4` sind größer als `3` → Bits `8` und `4` sind `0`',
              '`3 - 2 = 1`, `1 - 1 = 0` → Bits `2` und `1` sind `1`',
            ],
            answer: '`19` dezimal = `10011` binär',
          },
          labs: [],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              problem: 'Rechne die Binärzahl `10110` ins Dezimalsystem um.',
              answer: { type: 'number', value: '22', tolerance: 0 },
              hints: ['Die Stellenwerte von links nach rechts sind 16, 8, 4, 2, 1.'],
              steps: ['`1×16 + 0×8 + 1×4 + 1×2 + 0×1 = 16 + 4 + 2 = 22`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die 4-Bit-Binärzahlen danach ein, ob das linke Bit (8er-Stelle) gesetzt ist.',
              groups: ['Wert < 8 (MSB = 0)', 'Wert >= 8 (MSB = 1)'],
              items: [
                { text: '0101 (5)', group: 0 },
                { text: '1001 (9)', group: 1 },
                { text: '0111 (7)', group: 0 },
                { text: '1110 (14)', group: 1 },
              ],
              hints: ['Steht ganz links eine 1, ist mindestens die 8 enthalten.'],
            },
            {
              type: 'order',
              prompt: 'Bringe die Schritte der Restwertmethode für Dezimal `13` → Binär `1101` in die richtige Rechenreihenfolge.',
              items: [
                '13 : 2 = 6 Rest 1 (Bit 0)',
                '6 : 2 = 3 Rest 0 (Bit 1)',
                '3 : 2 = 1 Rest 1 (Bit 2)',
                '1 : 2 = 0 Rest 1 (Bit 3) → von unten lesen: 1101',
              ],
              hints: ['Teile immer den neuen Quotienten weiter durch 2, bis du bei 0 landest.'],
            },
            {
              type: 'estimate',
              prompt: 'Welcher Dezimalzahl entspricht die 6-Bit-Binärzahl `111111` (6 Bits alle auf 1)?',
              min: 16,
              max: 128,
              step: 1,
              unit: '',
              answer: 63,
              tolerance: 2,
              hints: ['Rechne `32 + 16 + 8 + 4 + 2 + 1` (oder `64 - 1`).'],
              explain: '6 Einsen ergeben `64 - 1 = 63`.',
            },
            {
              type: 'spotError',
              prompt: 'Wo passiert der Fehler beim Umrechnen von `1100` (binär) in dezimal?',
              steps: [
                'Binärzahl: 1 1 0 0',
                'Stellenwerte von links nach rechts: 1, 2, 4, 8',
                'Rechnung: 1×1 + 1×2 + 0×4 + 0×8',
                'Ergebnis: 3',
              ],
              errorIndex: 1,
              fixes: [
                'Die Stellenwerte sind spiegelverkehrt – links steht `8` (größte Potenz) und rechts `1` → Ergebnis `12`!',
                'Bei einer 0 am Ende muss man 1 addieren.',
                'Binärzahlen haben nur 3 Stellen.',
              ],
              correctFix: 0,
              hints: ['Wie bei Dezimalzahlen (`1200`) steht der *größte* Stellenwert links.'],
            },
          ],
        }),
      },
      {
        id: 'sl-l2',
        title: 'Logikgatter im Schaltkreis testen',
        goal: 'AND, OR, NOT, XOR sowie NAND/NOR selbst verdrahten und Wahrheitstabellen sicher aufstellen.',
        set: makeSet('sl-l2-set', now, {
          kind: 'java',
          topic: 'Grundgatter AND, OR, NOT, XOR',
          intro: 'Teste direkt unten im Logik-Labor, wie Schalter und Gatter zusammenarbeiten.',
          style: 'classic',
          bites: [
            {
              title: 'Vier Bausteine für jede Logik',
              text: 'Mit **AND**, **OR** und **NOT** lässt sich jede denkbare logische Schaltung der Welt bauen. **XOR** ergänzt den „Entweder-Oder“-Vergleich.',
              analogy: 'Wie ein Tresor mit zwei Schlüsseln: `AND` braucht *beide* Schlüssel gleichzeitig; `OR` öffnet schon bei *einem* von beiden.',
              takeaway: '`1 XOR 1 = 0` — genau das unterscheidet XOR von OR (`1 OR 1 = 1`).',
              check: {
                type: 'choice',
                q: 'Beide Eingänge stehen auf `1`. Welcher Ausgang ist `0`?',
                options: ['AND', 'OR', 'XOR'],
                correct: 2,
                why: 'XOR gibt nur `1` aus, wenn beide Eingänge verschieden sind!',
              },
            },
            {
              title: 'Invertierte Gatter: NAND und NOR',
              text: 'Hängst du hinter ein `AND` einfach ein `NOT`, entsteht **NAND** („nicht beide 1“). Hängst du hinter `OR` ein `NOT`, entsteht **NOR** („keines von beiden 1“). Aus lauter NAND-Gattern allein kann man komplette Prozessoren bauen.',
              pitfall: 'Verwechsle `0 NAND 0` nicht mit `0`: Da `0 AND 0 = 0` ist, dreht das NOT den Ausgang auf `1`!',
              takeaway: '**N**AND und **N**OR sind einfach das Gegenteil von AND bzw. OR.',
              check: {
                type: 'tf',
                statement: 'Ein `NAND`-Gatter gibt nur dann `0` aus, wenn wirklich **alle** Eingänge `1` sind.',
                answer: true,
                why: 'Genau — nur bei `1 AND 1 = 1` invertiert NAND auf `0`.',
              },
            },
            {
              title: 'Wahrheitstabellen lückenlos aufstellen',
              text: 'Eine **Wahrheitstabelle** zeigt für jede denkbare Kombination aus `0` und `1` an den Eingängen exakt das Ausgangssignal. Jede zusätzliche Eingangsleitung verdoppelt die Zeilenanzahl (`2^n`): `2` Eingänge ergeben `4` Zeilen (`00, 01, 10, 11`), `3` Eingänge ergeben `8` Zeilen, `4` Eingänge schon `16` Zeilen.',
              analogy: 'Wie eine komplette Prüfliste für einen Lichtschalter-Kasten: Du testest systematisch jede Schalterstellung einmal durch.',
              takeaway: 'Bei `n` binären Eingängen hat die vollständige Wahrheitstabelle genau `2^n` Zeilen.',
              check: {
                type: 'choice',
                q: 'Wie viele Zeilen hat die vollständige Wahrheitstabelle einer Schaltung mit `3` binären Eingängen (`A, B, C`)?',
                options: ['6', '8', '9'],
                correct: 1,
                why: 'Für 3 binäre Eingänge gibt es `2 × 2 × 2 = 8` mögliche Kombinationen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wann liefert welches Gatter eine 1 am Ausgang?',
              diagram: {
                type: 'compare',
                title: 'Grundgatter auf einen Blick',
                columns: [
                  { title: 'AND & NAND', items: ['AND: nur bei 1 & 1 → 1', 'NAND: Gegenteil (0 nur bei 1 & 1)'] },
                  { title: 'OR & XOR', items: ['OR: mindestens eine 1 → 1', 'XOR: genau eine 1 (verschieden) → 1'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Eine Alarmanlage soll nur auslösen (`1`), wenn sie **scharf** ist (`S = 1`) UND (**Tür offen** `T = 1` ODER **Fenster offen** `F = 1`).',
            steps: [
              'Sensoren mit `OR` verknüpfen: `alarm_sensor = T OR F`',
              'Mit Scharfschaltung `S` per `AND` kombinieren: `S AND (T OR F)`',
              'Bei `S = 0` bleibt die Anlage immer still, egal ob T oder F auf 1 springt.',
            ],
            answer: 'Schaltung: `Ausgang = S AND (T OR F)`',
          },
          labs: [{ type: 'logic', preset: 'gates', mode: 'circuit', ask: 'Schalte A und B um und beobachte im Logik-Labor die Unterschiede zwischen AND und XOR sowie die Wahrheitstabelle.' }],
          tasks: [
            {
              type: 'multi',
              prompt: 'Bei welchen Gattern ist der Ausgang `1`, wenn `A = 1` und `B = 0` gilt?',
              options: ['AND', 'OR', 'XOR', 'NOR'],
              correct: [1, 2],
              hints: ['Mindestens eins ist 1 (OR) und beide sind verschieden (XOR).'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Gatter-Regeln.',
              text: 'Ein {{1}}-Gatter liefert nur 1, wenn beide Eingänge 1 sind. Ein {{2}}-Gatter kehrt 0 zu 1 um.',
              gaps: [['AND'], ['NOT']],
              distractors: ['XOR', 'OR'],
              hints: ['Englisch für UND bzw. NICHT.'],
            },
            {
              type: 'classify',
              prompt: 'Ordne alle 4 Eingangskombinationen `(A, B)` dem Ausgang des **XOR**-Gatters zu.',
              groups: ['Ausgang = 0', 'Ausgang = 1'],
              items: [
                { text: 'A = 0, B = 0', group: 0 },
                { text: 'A = 0, B = 1', group: 1 },
                { text: 'A = 1, B = 0', group: 1 },
                { text: 'A = 1, B = 1', group: 0 },
              ],
              hints: ['XOR = 1 genau bei unterschiedlichen Eingängen.'],
            },
            {
              type: 'calc',
              problem: 'Wie viele Zeilen besitzt eine vollständige Wahrheitstabelle für eine Logikschaltung mit `4` binären Eingängen?',
              answer: { type: 'number', value: '16', tolerance: 0 },
              hints: ['Rechne `2^4 = 2 × 2 × 2 × 2`.'],
              steps: ['Bei `4` Eingängen gibt es `2^4 = 16` Zeilen.'],
            },
            {
              type: 'spotError',
              prompt: 'Eine LED soll ausschalten (`0`), sobald ein Knopf gedrückt wird (`A = 1` oder `B = 1`). Welcher Schritt ist falsch?',
              steps: [
                'Eingänge: Knopf A und Knopf B (1 = gedrückt)',
                'Zwischenwert: Z = A AND B',
                'LED-Ausgang: NOT Z',
                'Ziel: LED leuchtet nur (1), wenn kein Knopf gedrückt wird (A=0, B=0).',
              ],
              errorIndex: 1,
              fixes: [
                'Statt `AND` braucht man `OR` (zusammen mit `NOT` also `NOR`): bei `AND` bliebe die LED an, wenn nur Knopf A gedrückt wird!',
                'Ein `NOT`-Gatter arbeitet nur mit zwei Eingängen.',
                'Wenn `A = 0, B = 0`, liefert `NOT (0)` ebenfalls `0`.',
              ],
              correctFix: 0,
              hints: ['Teste den Fall `A = 1, B = 0`: soll die LED dann noch brennen?'],
            },
          ],
        }),
      },
      {
        id: 'sl-l1c',
        title: 'Hexadezimalzahlen & Zweierkomplement',
        goal: 'Lange Bitketten kompakt in Hexadezimal lesen und negative Zahlen im Zweierkomplement sicher berechnen.',
        set: makeSet('sl-l1c-set', now, {
          kind: 'java',
          topic: 'Hexadezimalsystem & Zweierkomplement',
          intro: 'Hexadezimal macht endlose 0/1-Ketten kurz lesbar – und das Zweierkomplement erlaubt negative Zahlen ohne eigene Subtrahier-Hardware.',
          style: 'classic',
          hook: {
            title: 'Warum schreiben Webentwickler #FF8000?',
            text: 'Ein Farbwert im Computer besteht aus 24 Bits (`11111111 10000000 00000000`). Niemand will 24 Nullen und Einsen fehlerfrei abtippen – als **Hexadezimalzahl** schrumpft derselbe Wert auf nur **6 Zeichen**: `FF8000`!',
            analogy: 'Wie ein Aktenordner: Statt 4 einzelne Loseblätter (Bits) steckst du immer genau 4 Bits in eine einzige beschriftete Mappe (Hex-Ziffer).',
            check: {
              type: 'choice',
              q: 'Wie viele Bits fasst genau **eine** Hexadezimalziffer (`0` bis `F`) zusammen?',
              options: ['2 Bits', '4 Bits', '8 Bits'],
              correct: 1,
              why: 'Mit 4 Bits lassen sich genau `16` Werte (`0` bis `15`, also `0–9` und `A–F`) darstellen!',
            },
          },
          bites: [
            {
              title: 'Hexadezimal (Basis 16): 0 bis 9 und A bis F',
              text: 'Das **Hexadezimalsystem** rechnet zur Basis `16`. Die Ziffern `0–9` bleiben gleich; für `10` bis `15` nutzt man Buchstaben: `A = 10`, `B = 11`, `C = 12`, `D = 13`, `E = 14`, `F = 15`. Oft kennzeichnet man Hex-Zahlen mit dem Vorsatz `0x`: Bei `0x2A` zählt die linke Stelle `16`, also `2 × 16 + 10 = 42`.',
              pitfall: 'Vergiss nicht: Bei `0x10` ist die linke Ziffer `16` wert, nicht `10`! (`0x10 = 16` dezimal.)',
              takeaway: '`A=10, B=11, C=12, D=13, E=14, F=15`; Stellenwerte sind `1, 16, 256, ...`.',
              check: {
                type: 'choice',
                q: 'Welcher Dezimalzahl entspricht die Hexadezimalziffer `C`?',
                options: ['10', '12', '14'],
                correct: 1,
                why: '`A = 10`, `B = 11`, `C = 12`.',
              },
            },
            {
              title: 'Blitzschnell zwischen Binär und Hex wechseln',
              text: 'Zwischen Binär und Hex musst du nie über Dezimal rechnen! Teile ein 8-Bit-Byte einfach in zwei **4-Bit-Blöcke** (Nibbles): `1111 0010` → links `1111` (`8+4+2+1 = 15 = F`), rechts `0010` (`2`) → `0xF2`. Umgekehrt ersetzt du jede Hex-Ziffer einzeln durch ihre 4 Bits.',
              analogy: 'Wie ein Lego-Baukasten: Ein 8-Bit-Byte besteht immer aus exakt zwei 4-Bit-Steinen (`2` Hex-Ziffern).',
              takeaway: '4 Bits = 1 Hex-Ziffer; 1 Byte (8 Bits) = genau 2 Hex-Ziffern.',
              check: {
                type: 'choice',
                q: 'Welche Hexadezimalzahl entspricht dem Byte `1111 0010`?',
                options: ['0xE2', '0xF2', '0xF4'],
                correct: 1,
                why: '`1111` ist `15` (`F`) und `0010` ist `2` → `0xF2`.',
              },
            },
            {
              title: 'Negative Zahlen im Zweierkomplement',
              text: 'Computer speichern kein separates Minuszeichen. Im **Zweierkomplement** zählt das ganz linke Bit (MSB) **negativ**: Bei 4 Bits sind die Stellenwerte `-8, 4, 2, 1` (Wertebereich `-8` bis `+7`), bei 8 Bits `-128, 64, ..., 1` (`-128` bis `+127`). Um das Vorzeichen einer Zahl umzukehren, **invertierst du alle Bits** und **addierst 1**: aus `+3` (`0011`) wird `1100 + 1 = 1101` (`-8 + 4 + 1 = -3`).',
              analogy: 'Wie ein Kilometerzähler, der rückwärts über `0000` springt: einen Schritt vor `0000` steht `1111` – genau `-1`!',
              pitfall: 'Im Zweierkomplement gibt es nur **eine** Null (`0000`), dafür eine negative Zahl mehr als positive (4 Bit: `-8` bis `+7`).',
              takeaway: 'Zweierkomplement: MSB = `1` bedeutet negativ; Negieren = alle Bits kippen + `1`.',
              check: {
                type: 'tf',
                statement: 'Im Zweierkomplement erkennst du negative Zahlen sofort daran, dass das ganz linke Bit (MSB) eine `1` ist.',
                answer: true,
                why: 'Genau! Nur wenn das negative höchste Bit (z. B. `-8` oder `-128`) gesetzt ist, wird die Gesamtsumme negativ.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wichtige Eckwerte zwischen Dezimal, 4-Bit-Binär und Hexadezimal.',
              diagram: {
                type: 'table',
                title: 'Dezimal · Binär (4 Bit) · Hexadezimal',
                headers: ['Dezimal', 'Binär (4 Bit)', 'Hex'],
                rows: [
                  ['0', '0000', '0'],
                  ['5', '0101', '5'],
                  ['10', '1010', 'A'],
                  ['12', '1100', 'C'],
                  ['15', '1111', 'F'],
                ],
              },
            },
          ],
          example: {
            problem: 'Bilde `-5` im 4-Bit-Zweierkomplement und prüfe das Ergebnis mit den Stellenwerten `-8, 4, 2, 1`.',
            steps: [
              'Starte mit `+5` in 4 Bit: `0101`',
              'Alle Bits invertieren (NOT): `1010`',
              'Eins addieren: `1010 + 1 = 1011`',
              'Probe: `-8 + 0 + 2 + 1 = -5` ✓',
            ],
            answer: '`-5` im 4-Bit-Zweierkomplement = `1011`',
          },
          labs: [],
          tasks: [
            {
              type: 'calc',
              problem: 'Rechne die Hexadezimalzahl `0x2A` ins Dezimalsystem um.',
              answer: { type: 'number', value: '42', tolerance: 0 },
              hints: ['Die linke Ziffer `2` steht an der 16er-Stelle, `A` steht für `10`.'],
              steps: ['`2 × 16 + 10 = 32 + 10 = 42`.'],
            },
            {
              type: 'calc',
              problem: 'Welchen Dezimalwert hat die 4-Bit-Zweierkomplementzahl `1110` (Stellenwerte `-8, 4, 2, 1`)?',
              answer: { type: 'number', value: '-2', tolerance: 0 },
              hints: ['Addiere `-8 + 4 + 2 + 0`.'],
              steps: ['`-8 + 4 + 2 + 0 = -2`.'],
            },
            {
              type: 'classify',
              prompt: 'Ordne diese 4-Bit-Zweierkomplementzahlen danach ein, ob sie nicht-negativ (`>= 0`) oder negativ (`< 0`) sind.',
              groups: ['Positiv / Null (MSB = 0)', 'Negativ (MSB = 1)'],
              items: [
                { text: '0101 (+5)', group: 0 },
                { text: '0000 (0)', group: 0 },
                { text: '0111 (+7)', group: 0 },
                { text: '1111 (-1)', group: 1 },
                { text: '1000 (-8)', group: 1 },
                { text: '1100 (-4)', group: 1 },
              ],
              hints: ['Schau einfach auf das ganz linke Bit (MSB): `0` = positiv/null, `1` = negativ.'],
            },
            {
              type: 'order',
              prompt: 'Bringe die Schritte zum Bilden von `-6` im 4-Bit-Zweierkomplement in die richtige Reihenfolge.',
              items: [
                '+6 als 4-Bit-Binärzahl schreiben: 0110',
                'Alle Bits invertieren (NOT): 1001',
                'Eins addieren: 1001 + 1 = 1010',
                'Probe mit Stellenwerten: -8 + 2 = -6',
              ],
              hints: ['Erst positive Zahl aufschreiben, dann Bits kippen, dann +1 addieren, am Schluss die Probe rechnen.'],
            },
            {
              type: 'spotError',
              prompt: 'Wo liegt der Fehler beim Umrechnen der Hexadezimalzahl `0x1F` ins Dezimalsystem?',
              steps: [
                'Gegeben: Hexadezimalzahl 0x1F',
                'Ziffer F entspricht dezimal 15',
                'Rechnung: 1 × 10 + 15',
                'Ergebnis: 25',
              ],
              errorIndex: 2,
              fixes: [
                'Im Hexadezimalsystem ist die Basis `16`, nicht `10` – korrekt ist `1 × 16 + 15 = 31`!',
                'Die Ziffer `F` entspricht `16` statt `15`.',
                'Hexadezimalzahlen werden von rechts nach links multipliziert.',
              ],
              correctFix: 0,
              hints: ['Welchen Stellenwert hat die zweite Ziffer von rechts im System zur Basis 16?'],
              explain: 'Die 1 in `0x1F` steht an der `16er`-Stelle, nicht an der Zehnerstelle → `1 × 16 + 15 = 31`.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sl-st1-test', now, {
      kind: 'java',
      topic: 'Stufentest: Zahlensysteme & Grundgatter',
      intro: 'Prüfe dein Wissen zu Binärzahlen, Hexadezimal, Zweierkomplement und Grundgattern.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Welchen Dezimalwert hat `1111` in Binär?',
          answer: { type: 'number', value: '15', tolerance: 0 },
          hints: ['8 + 4 + 2 + 1'],
          steps: ['8 + 4 + 2 + 1 = 15'],
        },
        {
          type: 'calc',
          problem: 'Welche Dezimalzahl steckt in `10101`?',
          answer: { type: 'number', value: '21', tolerance: 0 },
          hints: ['16 + 4 + 1'],
          steps: ['`16 + 0 + 4 + 0 + 1 = 21`'],
        },
        {
          type: 'calc',
          problem: 'Welchen Dezimalwert hat die Hexadezimalzahl `0x3C`?',
          answer: { type: 'number', value: '60', tolerance: 0 },
          hints: ['`3` an der 16er-Stelle plus `C = 12`.'],
          steps: ['`3 × 16 + 12 = 48 + 12 = 60`.'],
        },
        {
          type: 'multi',
          prompt: 'Welches Gatter liefert `1`, wenn `A = 0` und `B = 0` sind?',
          options: ['NAND', 'NOR', 'XNOR', 'AND'],
          correct: [0, 1, 2],
          hints: ['NAND = not(0), NOR = not(0), XNOR = gleich!'],
        },
        {
          type: 'spotError',
          prompt: 'Warum stimmt diese Aussage über eine 2-Eingangs-Schaltung nicht?',
          steps: [
            'Gegeben ist A = 1 und B = 1.',
            'A OR B ergibt 1.',
            'A XOR B ergibt ebenfalls 1.',
            'A AND B ergibt 1.',
          ],
          errorIndex: 2,
          fixes: [
            '`1 XOR 1` ergibt `0` – nur `OR` liefert bei gleichen 1-Eingängen eine `1`.',
            '`1 AND 1` ist `0`.',
            '`1 OR 1` ist `2`.',
          ],
          correctFix: 0,
          hints: ['Vergleiche Entweder-Oder (XOR) mit Oder (OR).'],
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'sl-st2',
    name: 'Stufe 2: Addierer, Boolesche Algebra & CPU',
    goal: 'Aus Gattern ein Addierwerk bauen, Logik mit De Morgan vereinfachen und verstehen, wie eine CPU Befehle und Sprünge abarbeitet.',
    sheet: `# Digitaltechnik Stufe 2 – Spickzettel

- **Halbaddierer:** \`S (Summe) = A XOR B\`, \`C (Übertrag) = A AND B\`
- **Volladdierer & Ripple-Carry:** Nimmt zusätzlich \`Cin\` auf; eine Kette aus Volladdierern addiert mehrstellige Zahlen (Achtung auf **Overflow** bei fester Bitbreite!)
- **Boolesche Algebra:** \`A AND 1 = A\`, \`A AND 0 = 0\`, \`A OR 0 = A\`, \`A OR 1 = 1\`, \`A AND (NOT A) = 0\`, \`A OR (NOT A) = 1\`
- **De-Morgan-Gesetze:** \`NOT (A AND B) = (NOT A) OR (NOT B)\` · \`NOT (A OR B) = (NOT A) AND (NOT B)\`
- **CPU-Zyklus (Von-Neumann):** \`FETCH\` (Befehl holen) → \`DECODE\` (entschlüsseln) → \`EXECUTE\` (ausführen)
- **Register & Sprünge:** \`PC\` (nächste Adresse), \`ACC\` (Rechenwert), \`IR\` (aktueller Befehl); \`JMP\` springt immer, \`JZ\` nur bei Zero-Flag (\`ACC == 0\`)`,
    lessons: [
      {
        id: 'sl-l3',
        title: 'Halbaddierer: Rechnen mit 0 und 1',
        goal: 'Verstehen, wie XOR und AND binär addieren und wie Volladdierer-Ketten mehrstellige Zahlen rechnen.',
        set: makeSet('sl-l3-set', now, {
          kind: 'java',
          topic: 'Halbaddierer, Volladdierer & Overflow',
          intro: 'Schau dir im Labor an, wie nur 2 Gatter zusammen `1 + 1 = 10` (Summe 0, Übertrag 1) berechnen!',
          style: 'classic',
          bites: [
            {
              title: 'Summe und Übertrag getrennt berechnen',
              text: 'Die Einerstelle einer Binäraddition verhält sich exakt wie **XOR** (`0+0=0`, `0+1=1`, `1+1=0`). Der Übertrag ins nächste Bit verhält sich exakt wie **AND** (`1+1 → Übertrag 1`).',
              analogy: 'Wie schriftliches Addieren im Dezimalsystem: Bei `6 + 7 = 13` schreibst du die `3` hin (Summe) und merkst dir `1` im Sinn (Übertrag / Carry).',
              takeaway: '`S = A XOR B` und `C = A AND B` ergeben zusammen den Halbaddierer.',
              check: {
                type: 'choice',
                q: 'Was zeigt ein Halbaddierer an `(S, C)`, wenn `A = 1` und `B = 1` sind?',
                options: ['S = 1, C = 0', 'S = 0, C = 1', 'S = 1, C = 1'],
                correct: 1,
                why: '`1 + 1 = 2`, also binär `10` → Summe `S = 0`, Übertrag `C = 1`.',
              },
            },
            {
              title: 'Vom Halbaddierer zum Volladdierer',
              text: 'Für mehrstellige Binärzahlen braucht jede Stelle ab Bit 1 einen **dritten Eingang `Cin`** (Übertrag von rechts). Zwei zusammengeschaltete Halbaddierer plus ein `OR`-Gatter bilden einen **Volladdierer**.',
              pitfall: 'Ein reiner Halbaddierer hat keinen Übertrag-Eingang `Cin` – darum heißt er „Halb“-Addierer!',
              takeaway: 'Kette aus Volladdierern = Rechenwerk (ALU) für beliebig große Binärzahlen.',
              check: {
                type: 'tf',
                statement: 'Addiert ein Volladdierer `A = 1`, `B = 1` und `Cin = 1`, erhält man `S = 1` und `Cout = 1` (binär `11` = 3).',
                answer: true,
                why: 'Richtig! `1 + 1 + 1 = 3` entspricht binär `11` (Summe 1, Übertrag 1).',
              },
            },
            {
              title: 'Ripple-Carry-Addierer & Überlauf (Overflow)',
              text: 'Reihst du mehrere Volladdierer nebeneinander (Ausgang `Cout` an den nächsten `Cin`), wandert der Übertrag wie eine Welle von rechts nach links – das nennt man **Ripple-Carry-Addierer**. Passt die Summe nicht mehr in die feste Bitbreite (z. B. `1111 + 0001 = 10000` in nur 4 Bits), fällt das 5. Bit heraus und es bleiben `0000` übrig: ein **Überlauf (Overflow)**!',
              pitfall: 'Ohne Überlauf-Prüfung springt ein Zähler bei `255 + 1` in 8 Bit plötzlich wieder auf `0` zurück!',
              takeaway: 'Übertrag wandert von rechts nach links; überschreitet das Ergebnis die Bitbreite, entsteht Overflow.',
              check: {
                type: 'choice',
                q: 'Warum heißt eine Kette aus hintereinander geschalteten Volladdierern „Ripple-Carry-Addierer“?',
                options: [
                  'Weil der Übertrag Schritt für Schritt wie eine Welle von rechts nach links durchwandert',
                  'Weil er nur gerade Zahlen addieren kann',
                  'Weil er keine XOR-Gatter benötigt',
                ],
                correct: 0,
                why: 'Jede Stufe muss auf das `Cout`-Signal der rechten Nachbarstufe warten – der Übertrag „rieselt“ (ripples) durch.',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufbau des Halbaddierers aus nur einem XOR- und einem AND-Gatter.',
              diagram: {
                type: 'flow',
                title: 'Halbaddierer-Signalfluss',
                steps: ['Eingänge A, B', 'XOR → Summe S', 'AND → Carry C', 'Ergebnis (C, S)'],
              },
            },
          ],
          example: {
            problem: 'Addiere zwei 2-Bit-Zahlen `01` (1) und `11` (3) Stelle für Stelle binär.',
            steps: [
              'Rechtes Bit: `1 + 1 = 0` mit Übertrag `1` (Halbaddierer)',
              'Linkes Bit: `0 + 1 + Übertrag 1 = 0` mit neuem Übertrag `1` (Volladdierer)',
              'Zusammensetzen von links: Übertrag `1`, Summe `0`, Summe `0` → `100` binär (= 4).',
            ],
            answer: '`01 + 11 = 100` (1 + 3 = 4)',
          },
          labs: [{ type: 'logic', preset: 'half-adder', mode: 'circuit', ask: 'Teste alle 4 Schalterkombinationen für A und B am Halbaddierer und öffne die Wahrheitstabelle!' }],
          tasks: [
            {
              type: 'cloze',
              prompt: 'Benenne die beiden Gatter im Halbaddierer.',
              text: 'Die Summe S wird mit einem {{1}}-Gatter berechnet, der Übertrag C mit einem {{2}}-Gatter.',
              gaps: [['XOR'], ['AND']],
              distractors: ['NOT', 'OR'],
              hints: ['1 XOR 1 = 0, 1 AND 1 = 1.'],
            },
            {
              type: 'spotError',
              prompt: 'Wo steckt der Fehler in dieser Binäraddition zweier 1-Bit-Eingänge?',
              steps: [
                'Eingänge: A = 1 und B = 1',
                'Summe S = A OR B = 1',
                'Übertrag C = A AND B = 1',
                'Ergebnis: 11 (binär) = 3 (dezimal)',
              ],
              errorIndex: 1,
              fixes: [
                'Die Summe braucht XOR statt OR (`1 XOR 1 = 0`, also binär `10` = 2).',
                'Der Übertrag C müsste mit NOR statt AND berechnet werden.',
                'Binär `1 + 1` ergibt immer `0` ohne Übertrag.',
              ],
              correctFix: 0,
              hints: ['Rechne `1 + 1 = 2` im Zweiersystem nach: `2` ist binär `10` (Summe 0, Übertrag 1).'],
              explain: 'Ein `OR`-Gatter würde bei `1 + 1` fälschlicherweise Summe `1` liefern – erst `XOR` macht daraus die korrekte Einerstelle `0`.',
            },
            {
              type: 'calc',
              problem: 'Addiere im Binärsystem `101 + 011` und gib das Ergebnis als **Dezimalzahl** an.',
              answer: { type: 'number', value: '8', tolerance: 0 },
              hints: ['`101` = 5, `011` = 3.'],
              steps: ['5 + 3 = 8 (binär `1000`).'],
            },
            {
              type: 'calc',
              problem: 'Ein 4-Bit-Addierer ohne Vorzeichen rechnet `1111 + 0001` (`15 + 1`). Welcher Dezimalwert bleibt in den 4 Ergebnis-Bits stehen, wenn der 5. Bit-Übertrag abgeschnitten wird (Overflow)?',
              answer: { type: 'number', value: '0', tolerance: 0 },
              hints: ['`15 + 1 = 16` ist binär `1 0000` – schneide das vorderste 5. Bit ab.'],
              steps: ['`1111 + 0001 = 10000` → die unteren 4 Bits sind `0000 = 0` (Overflow!).'],
            },
            {
              type: 'multi',
              prompt: 'Welche Eingänge besitzt ein **Volladdierer** im Unterschied zum Halbaddierer?',
              options: ['Operand A', 'Operand B', 'Übertrag-Eingang Cin', 'Taktleitung Reset-Only'],
              correct: [0, 1, 2],
              hints: ['Ein Volladdierer nimmt zusätzlich den Übertrag der vorherigen Stelle auf.'],
            },
          ],
        }),
      },
      {
        id: 'sl-l4',
        title: 'So arbeitet eine CPU (Fetch-Decode-Execute)',
        goal: 'Den Arbeitstakt von Program Counter, Steuerwerk, ALU und Sprungbefehlen nachvollziehen.',
        set: makeSet('sl-l4-set', now, {
          kind: 'java',
          topic: 'CPU-Architektur Schritt für Schritt',
          intro: 'Starte unten im CPU-Simulator das erste Programm und verfolge jeden Takt von FETCH bis EXECUTE.',
          style: 'classic',
          bites: [
            {
              title: 'Der ewige Drei-Schritt-Takt',
              text: 'Jeder Prozessor (CPU) wiederholt milliardenfach pro Sekunde drei Schritte: **1. FETCH** lädt den nächsten Befehl aus dem RAM (Adresse steht im `PC`), **2. DECODE** erkennt Operation und Adresse, **3. EXECUTE** lässt die ALU rechnen.',
              analogy: 'Wie Backen nach Rezept: Zeile lesen (Fetch), Zutat verstehen (Decode), in die Schüssel rühren (Execute), dann Finger auf nächste Zeile (`PC + 1`).',
              takeaway: '`PC` zeigt immer auf den nächsten Befehl; die `ALU` führt echte Berechnungen aus.',
              check: {
                type: 'choice',
                q: 'Welche CPU-Einheit führt Additionen und Vergleiche aus?',
                options: ['PC (Program Counter)', 'ALU (Rechenwerk)', 'IR (Befehlsregister)'],
                correct: 1,
                why: 'Die ALU (Arithmetic Logic Unit) ist das Rechenwerk der CPU.',
              },
            },
            {
              title: 'Register: Der rasend schnelle Kurzzeit-Tisch',
              text: 'Statt jedes Zwischenergebnis langsam zurück in den RAM zu schreiben, hält die CPU winzige Blitzspeicher direkt im Chip: Das **IR** (Instruction Register) speichert den aktuellen Befehl, der **ACC** (Akkumulator) das Zwischenergebnis.',
              pitfall: 'Verwechsle `PC` und `IR` nicht: `PC` merkt sich **wo** wir im Programm stehen (Adresse), `IR` hält **was** dort stand (Befehl).',
              takeaway: 'Register sind die kleinsten, aber schnellsten Speicher innerhalb einer CPU.',
              check: {
                type: 'tf',
                statement: 'Der `Program Counter (PC)` enthält die Speicheradresse des nächsten auszuführenden Befehls.',
                answer: true,
                why: 'Genau! Nach jedem FETCH rückt der `PC` zur nächsten Adresse weiter.',
              },
            },
            {
              title: 'Sprungbefehle (JMP, JZ) & Zero-Flag: So entstehen Schleifen',
              text: 'Ohne Sprünge würde die CPU stur Adresse `0, 1, 2, ...` bis zum Ende abspulen. Ein unbedingter Sprung (`JMP 0`) schreibt direkt eine neue Adresse in den `PC` und springt zurück. Ein bedingter Sprung (`JZ 5` = „Jump if Zero“) springt nur dann, wenn der `ACC` gerade `0` ist (Zero-Flag gesetzt) – genau daraus baut jeder Computer `if`-Verzweigungen und Schleifen!',
              analogy: 'Wie ein „Gehe zurück zu Schritt 1, solange noch Teig in der Schüssel ist“-Hinweis im Kochrezept.',
              takeaway: 'Sprungbefehle ändern den `PC` gezielt – `JZ` macht Entscheidungen in Maschinencode möglich.',
              check: {
                type: 'tf',
                statement: 'Ein Sprungbefehl wie `JMP` überschreibt den `Program Counter (PC)`, sodass die CPU an einer anderen RAM-Adresse weiterarbeitet.',
                answer: true,
                why: 'Genau! Indem der `PC` auf eine andere Adresse gesetzt wird, wiederholt die CPU Schleifen oder überspringt Codeblöcke.',
              },
            },
          ],
          figures: [{ diagram: cpuFlowDiagram, caption: 'Jeder Takt durchläuft dieselben Stufen von FETCH bis EXECUTE.' }],
          example: {
            problem: 'Programm `LOAD 5`, `ADD 3`, `STORE 10` in einem Durchlauf verfolgen.',
            steps: [
              'Takt 1: `PC=0` → FETCH lädt `LOAD 5` ins `IR` → `ACC` wird auf den Wert aus Zelle 5 gesetzt, `PC` wird `1`.',
              'Takt 2: `PC=1` → FETCH lädt `ADD 3` → `ALU` addiert Wert aus Zelle 3 auf `ACC`, `PC` wird `2`.',
              'Takt 3: `PC=2` → EXECUTE schreibt `ACC` in Speicherzelle 10.',
            ],
            answer: 'Programm und Daten teilen sich beim Von-Neumann-Rechner denselben Arbeitsspeicher (RAM).',
          },
          labs: [{ type: 'logic', mode: 'cpu', ask: 'Führe im CPU-Simulator ein Programm (auch den Countdown mit JZ/JMP!) schrittweise aus und beobachte PC, ACC und RAM.' }],
          tasks: [
            {
              type: 'order',
              prompt: 'Bringe den Von-Neumann-Befehlszyklus einer CPU in die richtige Reihenfolge.',
              items: ['FETCH (Befehl aus RAM laden)', 'DECODE (Befehl entschlüsseln)', 'EXECUTE (In ALU / RAM ausführen)'],
              hints: ['Holen → Verstehen → Ausführen.'],
            },
            makeLabelTask(
              'Beschrifte die Stationen des CPU-Befehlszyklus an der richtigen Position.',
              cpuFlowDiagram,
              [0, 1, 2],
              ['Welche Stufe holt den Befehl aus dem RAM? Welche zerlegt ihn? Welche rechnet?'],
              'FETCH lädt per PC aus dem RAM, DECODE entschlüsselt im IR, EXECUTE rechnet in der ALU.',
            ),
            {
              type: 'multi',
              prompt: 'Welche Aussagen über CPU-Register stimmen?',
              options: [
                'PC zeigt auf die nächste Befehlsadresse im RAM',
                'ACC hält den aktuellen Rechenwert der ALU',
                'IR speichert den gerade geladenen Maschinenbefehl',
                'Register liegen langsamer und weiter weg als eine Festplatte',
              ],
              correct: [0, 1, 2],
              hints: ['Register sitzen direkt im Prozessor und sind blitzschnell.'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze den Sprungbefehl und das betroffene Register.',
              text: 'Mit {{1}} springt die CPU bedingungslos zu einer neuen Adresse im {{2}}, während JZ nur springt, wenn ACC gleich 0 ist.',
              gaps: [['JMP'], ['PC']],
              distractors: ['ADD', 'ALU'],
              hints: ['JMP = Jump (unbedingter Sprung); der Programmzähler heißt PC.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Denkfehler bei diesem CPU-Takt.',
              steps: [
                'Schritt 1 (FETCH): Befehl wird anhand von PC aus dem RAM geholt.',
                'Schritt 2 (DECODE): Steuerwerk erkennt, ob ADD oder LOAD vorliegt.',
                'Schritt 3 (EXECUTE): Der Program Counter (PC) addiert zwei Datenwerte aus dem RAM.',
                'Schritt 4: PC zeigt danach auf den nächsten Befehl.',
              ],
              errorIndex: 2,
              fixes: [
                'Die **ALU** führt die Addition aus – der `PC` zählt nur Befehlsadressen weiter.',
                'DECODE findet erst nach EXECUTE statt.',
                'Der RAM muss vor dem Lesen gelöscht werden.',
              ],
              correctFix: 0,
              hints: ['Wer ist in der CPU das Rechenwerk für arithmetische Operationen?'],
            },
          ],
        }),
      },
      {
        id: 'sl-l2c',
        title: 'Boolesche Algebra & De-Morgan-Gesetze',
        goal: 'Logikausdrücke systematisch vereinfachen und mit den De-Morgan-Gesetzen Gatter und Code-Bedingungen umformen.',
        set: makeSet('sl-l2c-set', now, {
          kind: 'java',
          topic: 'Boolesche Algebra & De Morgan',
          intro: 'Mit ein paar Rechenregeln schrumpfst du komplizierte Gatterschaltungen auf die Hälfte zusammen – ohne das Verhalten je zu verändern.',
          style: 'classic',
          hook: {
            title: 'Schnelltest: Ist NOT (A AND B) gleich (NOT A) AND (NOT B)?',
            text: 'Setze einmal `A = 1` und `B = 0` ein:\n- `NOT (1 AND 0)` = `NOT 0` = **`1`**\n- `(NOT 1) AND (NOT 0)` = `0 AND 1` = **`0`**!\nSie liefern verschiedene Ergebnisse – warum?',
            analogy: '„Nicht (es regnet UND ist kalt)“ bedeutet: mindestens eins trifft *nicht* zu – also „es regnet nicht ODER es ist nicht kalt“!',
            check: {
              type: 'choice',
              q: 'Was ergibt `NOT (A AND B)` für `A = 1` und `B = 0`?',
              options: ['0', '1', '2'],
              correct: 1,
              why: '`1 AND 0` ist `0`, und `NOT 0` ergibt `1` – ganz anders als `(NOT 1) AND (NOT 0) = 0`!',
            },
          },
          bites: [
            {
              title: 'Kürzungsregeln der Booleschen Algebra',
              text: 'Für `0` und `1` gelten klare Vereinfachungsregeln: `A AND 1 = A` (1 ist neutral), `A AND 0 = 0` (0 dominiert), `A OR 0 = A` und `A OR 1 = 1`. Außerdem gilt für sich selbst und das Gegenteil: `A AND A = A`, `A OR A = A`, `A AND (NOT A) = 0` und `A OR (NOT A) = 1`. Damit sparst du in Chips überflüssige Transistoren!',
              takeaway: '`A AND 0 = 0`, `A OR 1 = 1`, `A AND (NOT A) = 0`, `A OR (NOT A) = 1`.',
              check: {
                type: 'choice',
                q: 'Zu welchem festen Wert vereinfacht sich `A AND (NOT A)` immer, egal ob `A = 0` oder `A = 1`?',
                options: ['0', '1', 'A'],
                correct: 0,
                why: 'Entweder ist `A = 0` oder `NOT A = 0` – bei `AND` zieht eine `0` das Ergebnis immer auf `0`.',
              },
            },
            {
              title: 'Die zwei De-Morgan-Gesetze: Klammer auf, Operator drehen!',
              text: 'Ziehst du ein `NOT` in eine Klammer hinein, **dreht sich der Operator um** (`AND` wird zu `OR`, `OR` wird zu `AND`): 1. `NOT (A AND B) = (NOT A) OR (NOT B)` und 2. `NOT (A OR B) = (NOT A) AND (NOT B)`. Auch umgekehrt funktioniert es: So wird jedes `NAND` zu einem `OR` mit invertierten Eingängen.',
              analogy: 'Merksatz aus der Digitaltechnik: „Bricht man den Negationsstrich, ändert das Zeichen sich!“',
              pitfall: 'Der Klassiker in Klausuren: `NOT` auf `A` und `B` verteilen, aber vergessen, `AND` ↔ `OR` umzudrehen!',
              takeaway: '`NOT (A AND B) = (NOT A) OR (NOT B)` und `NOT (A OR B) = (NOT A) AND (NOT B)`.',
              check: {
                type: 'choice',
                q: 'Wozu ist `NOT (A OR B)` nach dem Gesetz von De Morgan logisch äquivalent?',
                options: ['(NOT A) OR (NOT B)', '(NOT A) AND (NOT B)', 'A AND B'],
                correct: 1,
                why: 'Beim Hineinziehen von `NOT` in die Klammer klappt `OR` zwingend zu `AND` um!',
              },
            },
            {
              title: 'De Morgan in Hardware-Chips und Programmiersprachen',
              text: 'In echter Silizium-Hardware sind `NAND`- und `NOR`-Gatter kleiner und schneller als `AND` und `OR`. Dank De Morgan können Chip-Designer ganze Schaltungen rein aus `NAND`-Gattern aufbauen. Und beim Programmieren in Python oder Java macht De Morgan verworrene Bedingungen glasklar: `not (regnet or windig)` wird zu `(not regnet) and (not windig)`.',
              takeaway: 'De Morgan hilft doppelt: weniger Gatter auf dem Chip und klarere `if`-Bedingungen im Code.',
              check: {
                type: 'tf',
                statement: 'Nach De Morgan bedeutet `not (regnet or windig)` exakt dasselbe wie `(not regnet) and (not windig)`.',
                answer: true,
                why: 'Richtig! Es darf weder regnen noch windig sein – beide Einzelbedingungen müssen verneint mit `and` gelten.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die zwei De-Morgan-Regeln im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'De-Morgan-Gesetze',
                columns: [
                  { title: '1. Gesetz (NAND → OR)', items: ['NOT (A AND B)', '= (NOT A) OR (NOT B)', 'AND klappt zu OR um'] },
                  { title: '2. Gesetz (NOR → AND)', items: ['NOT (A OR B)', '= (NOT A) AND (NOT B)', 'OR klappt zu AND um'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Vereinfache `Y = NOT ((NOT A) OR B)` mit De Morgan und Doppelnegation.',
            steps: [
              '2. De-Morgan-Gesetz anwenden (`OR` wird zu `AND`): `Y = (NOT (NOT A)) AND (NOT B)`',
              'Doppelte Verneinung streichen (`NOT (NOT A) = A`): `Y = A AND (NOT B)`',
              'Ergebnis braucht nur noch 1 `NOT`- und 1 `AND`-Gatter statt 3 Gattern!',
            ],
            answer: '`Y = A AND (NOT B)`',
          },
          labs: [{ type: 'logic', preset: 'gates', mode: 'circuit', ask: 'Öffne im Logik-Labor die Wahrheitstabelle und prüfe, wie invertierte Ausgänge zusammenhängen.' }],
          tasks: [
            {
              type: 'cloze',
              prompt: 'Ergänze die umgeklappten Operatoren in beiden De-Morgan-Gesetzen.',
              text: 'NOT (A AND B) = (NOT A) {{1}} (NOT B)\nNOT (A OR B) = (NOT A) {{2}} (NOT B)',
              gaps: [['OR'], ['AND']],
              distractors: ['XOR', 'NOT'],
              hints: ['Beim Hineinziehen von NOT klappt AND zu OR und OR zu AND.'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jeden booleschen Ausdruck seinem vereinfachten Ergebnis zu.',
              groups: ['Immer 0', 'Immer 1', 'Immer gleich A'],
              items: [
                { text: 'A AND 0', group: 0 },
                { text: 'A AND (NOT A)', group: 0 },
                { text: 'A OR 1', group: 1 },
                { text: 'A OR (NOT A)', group: 1 },
                { text: 'A AND 1', group: 2 },
                { text: 'A OR 0', group: 2 },
              ],
              hints: ['Teste im Kopf einfach `A = 0` und `A = 1`!'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in dieser logischen Umformung.',
              steps: [
                'Startausdruck: Y = NOT (A AND B)',
                'De Morgan anwenden: Y = (NOT A) AND (NOT B)',
                'Test mit A = 1, B = 0: Start = 1, Umformung = 0',
                'Behauptung: Beide Ausdrücke sind gleichwertig.',
              ],
              errorIndex: 1,
              fixes: [
                'Beim Auflösen der Klammer muss `AND` zu `OR` umklappen: `(NOT A) OR (NOT B)`!',
                '`NOT (1 AND 0)` ergibt `0` statt `1`.',
                'De Morgan gilt nur für `XOR`-Gatter.',
              ],
              correctFix: 0,
              hints: ['Was passiert mit dem Operator `AND`, wenn `NOT` in die Klammer gezogen wird?'],
              explain: 'Nach De Morgan gilt `NOT (A AND B) = (NOT A) OR (NOT B)`. Ohne das Umklappen entsteht eine komplett andere Wahrheitstabelle.',
            },
            {
              type: 'multi',
              prompt: 'Welche Ausdrücke liefern für **alle** Werte von `A` und `B` exakt dieselbe Wahrheitstabelle wie `NOT (A OR B)`?',
              options: ['(NOT A) AND (NOT B)', 'A NOR B', 'NOT (A AND B)', '(NOT A) OR (NOT B)'],
              correct: [0, 1],
              hints: ['`NOT (A OR B)` ist per Definition `NOR` und nach De Morgan `(NOT A) AND (NOT B)`.'],
            },
            {
              type: 'calc',
              problem: 'Vereinfache `(A OR 1) AND (B OR (NOT B))` – welchen festen Zahlenwert (`0` oder `1`) hat dieser Ausdruck immer?',
              answer: { type: 'number', value: '1', tolerance: 0 },
              hints: ['Was ist `A OR 1`? Und was ist `B OR (NOT B)`?'],
              steps: ['`A OR 1 = 1` und `B OR (NOT B) = 1` → `1 AND 1 = 1`.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sl-st2-test', now, {
      kind: 'java',
      topic: 'Stufentest: Addierer, Boolesche Algebra & CPU',
      intro: 'Zeige, dass du Halb-/Volladdierer, De Morgan und den CPU-Befehlszyklus sicher beherrschst.',
      labs: [],
      tasks: [
        {
          type: 'multi',
          prompt: 'Welche Register bzw. Komponenten gehören direkt zur im Labor simulierten CPU?',
          options: ['Program Counter (PC)', 'Akkumulator (ACC)', 'ALU (Rechenwerk)', 'HTML-Parser'],
          correct: [0, 1, 2],
          hints: ['Nur echte CPU-Bestandteile auswählen.'],
        },
        {
          type: 'calc',
          problem: 'Wenn ein Halbaddierer `A = 1` und `B = 0` addiert, welchen Wert hat der Summen-Ausgang `S`?',
          answer: { type: 'number', value: '1', tolerance: 0 },
          hints: ['1 XOR 0 = ?'],
          steps: ['`S = 1 XOR 0 = 1`, `C = 0`'],
        },
        {
          type: 'multi',
          prompt: 'Welche Umformungen nach den Regeln der Booleschen Algebra und De Morgan sind korrekt?',
          options: [
            'NOT (A AND B) = (NOT A) OR (NOT B)',
            'A AND (NOT A) = 0',
            'A OR 1 = 1',
            'NOT (A OR B) = (NOT A) OR (NOT B)',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe bei der vierten Aussage, ob der Operator umgeklappt wurde.'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige den CPU-Takt und das Addierwerk.',
          text: 'Beim Halbaddierer entsteht der Übertrag C durch {{1}}, und beim CPU-Takt folgt auf FETCH der Schritt {{2}}.',
          gaps: [['AND'], ['DECODE']],
          distractors: ['XOR', 'PRINT'],
          hints: ['Übertrag nur bei 1 und 1 (`AND`); nach Holen kommt Entschlüsseln (`DECODE`).'],
        },
        {
          type: 'spotError',
          prompt: 'Welcher Fehler steckt in diesem CPU-Befehlsablauf?',
          steps: [
            'PC zeigt auf Adresse 0.',
            'EXECUTE führt den Befehl aus, bevor er aus dem RAM geladen wurde.',
            'DECODE entschlüsselt den Opcode.',
            'PC wird auf die nächste Adresse gesetzt.',
          ],
          errorIndex: 1,
          fixes: [
            'Erst kommt `FETCH` (laden) und `DECODE` (verstehen), danach `EXECUTE` (ausführen).',
            'Der `PC` startet erst ab Adresse 100.',
            'Befehle brauchen keinen Opcode.',
          ],
          correctFix: 0,
          hints: ['Kann man einen Befehl ausführen, ehe er geladen und verstanden wurde?'],
        },
      ],
    }),
  };

  const s3: Stage = {
    id: 'sl-s3',
    name: 'Stufe 3: Speicher, Busse & Rechner-Praxis',
    goal: 'Verstehen, wie Hardware Bits in Flip-Flops und RAM speichert, Daten über Multiplexer und Busse steuert und per Pipelining beschleunigt.',
    sheet: `# Digitaltechnik Stufe 3 – Spickzettel

- **SR-Latch & D-Flip-Flop:** Rückkopplung speichert 1 Bit; das **D-Flip-Flop** übernimmt \`D\` nur bei der steigenden Taktflanke (\`CLK: 0 → 1\`)
- **Register & Speicherhierarchie:** \`n\` D-Flip-Flops = \`n\`-Bit-Register · Pyramide: **Register** → **L1/L2/L3-Cache (SRAM)** → **RAM (DRAM, flüchtig)** → **SSD (dauerhaft)**
- **Multiplexer (MUX):** Datenweiche — \`k\` Steuerleitungen (\`Sel\`) wählen aus \`2^k\` Eingängen genau einen Ausgang \`Y\`
- **Decoder:** Wandelt eine \`n\`-Bit-Adresse in genau eine aktive von \`2^n\` Ausgangsleitungen um (z. B. RAM-Zeilenwahl)
- **Systembus:** **Adressbus** (Zielort, unidirektional), **Datenbus** (Werte, bidirektional), **Steuerbus** (\`READ\`/\`WRITE\`/Takt)
- **Takt, CPI & Pipelining:** Taktzeit \`T = 1 / f\`, Laufzeit \`(n × CPI) / f\`; Pipelining überlappt Befehle im Fließband; **Caches** entschärfen den **Von-Neumann-Flaschenhals**`,
    lessons: [
      {
        id: 'sl-l5',
        title: 'Flip-Flops, Register & RAM: Wie Bits gespeichert werden',
        goal: 'Verstehen, wie rückgekoppelte Gatter 1 Bit festhalten und wie die Speicherhierarchie von Register bis SSD funktioniert.',
        set: makeSet('sl-l5-set', now, {
          kind: 'java',
          topic: 'Flip-Flops, Register & Speicherhierarchie',
          intro: 'Normale Logikgatter vergessen sofort, was eben noch anlag – erst Rückkopplung verleiht einem Chip ein Gedächtnis.',
          style: 'classic',
          hook: {
            title: 'Wie merkt sich Strom eine 1, wenn der Eingang wieder 0 wird?',
            text: 'Bei einem einfachen `AND`-Gatter verschwindet das Ergebnis sofort, sobald du den Schalter loslässt. Verbindest du aber den **Ausgang** zweier Gatter über Kreuz zurück an ihre **Eingänge** (Rückkopplung), hält sich das Signal selbst am Leben!',
            analogy: 'Wie ein Lichtschalter, der einrastet: Ein kurzer Druck genügt, und die Lampe bleibt an, bis jemand gezielt auf „Aus“ drückt.',
            check: {
              type: 'choice',
              q: 'Welches Schaltungsprinzip macht aus gewöhnlichen Logikgattern einen 1-Bit-Speicher?',
              options: ['Rückkopplung (Ausgang speist Eingang)', 'Nur höhere Spannung', 'Mehrere LEDs am Ausgang'],
              correct: 0,
              why: 'Erst durch Rückkopplung (wie im SR-Latch oder Flip-Flop) hält eine Schaltung ihren Zustand selbstständig fest.',
            },
          },
          bites: [
            {
              title: 'SR-Latch: Setzen, Löschen und Halten',
              text: 'Ein **SR-Latch** aus zwei über Kreuz geschalteten Gattern besitzt die Eingänge `S` (Set = setzen) und `R` (Reset = löschen) sowie den Ausgang `Q`. Bei `S = 1, R = 0` wird `Q = 1` gespeichert; bei `S = 0, R = 1` wird `Q = 0` gelöscht. Stehen beide Eingänge danach auf `S = 0, R = 0`, **hält** das Latch den letzten Wert von `Q` dauerhaft fest!',
              pitfall: '`S = 1` und `R = 1` gleichzeitig (setzen und löschen zugleich) ist beim einfachen SR-Latch ein verbotener Zustand.',
              takeaway: 'SR-Latch = kleinster 1-Bit-Speicher: `S` setzt `1`, `R` löscht auf `0`, `0/0` speichert.',
              check: {
                type: 'choice',
                q: 'Was passiert beim SR-Latch am Ausgang `Q`, wenn `S = 0` und `R = 0` anliegen?',
                options: [
                  'Der bisher gespeicherte Zustand Q bleibt unverändert erhalten',
                  'Q springt immer automatisch auf 0',
                  'Q blinkt im Sekundentakt',
                ],
                correct: 0,
                why: 'Genau der Zustand `S = 0, R = 0` ist der Halte-Modus (Speichern)!',
              },
            },
            {
              title: 'D-Flip-Flop & Register: Speichern im Takt',
              text: 'Damit Millionen Bits in einer CPU synchron umschalten, nutzt man das **D-Flip-Flop**: Es hat einen Dateneingang `D` und einen Takteingang `CLK`. Nur im exakten Moment der **steigenden Taktflanke** (`CLK` wechselt von `0` auf `1`) wird `D` nach `Q` übernommen – sonst ignoriert es Änderungen an `D`. Verbindest du `64` D-Flip-Flops mit demselben `CLK`, entsteht ein **64-Bit-Register**!',
              analogy: 'Wie eine Kamera mit Blitz: Egal was sich vor der Linse (`D`) bewegt – gespeichert wird nur das Bild im Augenblick des Auslösers (`CLK: 0 → 1`).',
              takeaway: 'Ein D-Flip-Flop speichert 1 Bit bei `CLK: 0 → 1`; `n` D-Flip-Flops bilden ein `n`-Bit-Register.',
              check: {
                type: 'tf',
                statement: 'Ein flankengesteuertes D-Flip-Flop übernimmt `D` nur beim Taktwechsel (`0 → 1`) und hält `Q` dazwischen stabil.',
                answer: true,
                why: 'Genau! So bleiben alle Register innerhalb eines Takts stabil, während die ALU rechnet.',
              },
            },
            {
              title: 'Speicherhierarchie: Register, Cache, RAM & SSD',
              text: 'Blitzschneller Speicher ist teuer und braucht viel Chipfläche. Deshalb kombinieren Computer vier Stufen: **CPU-Register** direkt neben der ALU (unter 1 ns), **Cache (SRAM)** aus Flip-Flop-Zellen direkt im Prozessor, **Arbeitsspeicher RAM (DRAM)** aus winzigen Kondensatoren (viele GB, aber **flüchtig** – ohne Strom weg) und **SSD / ROM** als dauerhafter Speicher.',
              pitfall: 'Verwechsle **RAM** (flüchtiger Arbeitsspeicher für laufende Programme) nicht mit der **SSD** (dauerhafter Massenspeicher)!',
              takeaway: 'Je näher an der ALU, desto schneller und kleiner; Register, Cache und RAM sind flüchtig.',
              check: {
                type: 'choice',
                q: 'Welcher Speicher liegt am nächsten an der ALU und reagiert am schnellsten?',
                options: ['CPU-Register', 'Arbeitsspeicher (RAM)', 'SSD-Festplatte'],
                correct: 0,
                why: 'CPU-Register sitzen direkt im Rechenkern und liefern Daten innerhalb eines einzigen Taktes.',
              },
            },
          ],
          figures: [
            {
              caption: 'Speicherpyramide: Oben extrem schnell und winzig, unten riesig und dauerhaft.',
              diagram: {
                type: 'pyramid',
                title: 'Speicherhierarchie eines Computers',
                levels: [
                  'CPU-Register (Bytes, < 1 ns)',
                  'L1 / L2 / L3-Cache (MB, SRAM)',
                  'Arbeitsspeicher RAM (GB, DRAM)',
                  'SSD / Massenspeicher (TB, dauerhaft)',
                ],
              },
            },
          ],
          example: {
            problem: 'Speichere das Bit `1` in einem D-Flip-Flop und prüfe, dass `Q` gespeichert bleibt, wenn `D` wieder auf `0` fällt.',
            steps: [
              'Dateneingang `D = 1` anlegen (Ausgang `Q` ändert sich noch nicht, solange `CLK = 0`)',
              'Takt `CLK` von `0` auf `1` schalten (steigende Flanke) → `Q` springt auf `1`',
              '`CLK` zurück auf `0` und `D = 0` setzen → `Q` bleibt stabil auf `1` gespeichert!',
            ],
            answer: 'Das Bit `1` bleibt bis zur nächsten steigenden Taktflanke im Flip-Flop gespeichert.',
          },
          labs: [{ type: 'logic', preset: 'memory', mode: 'circuit', ask: 'Setze D = 1, schalte den Takt (CLK) von 0 auf 1 und wieder auf 0 – beobachte, wie Q = 1 auch bei D = 0 gespeichert bleibt!' }],
          tasks: [
            {
              type: 'order',
              prompt: 'Ordne die vier Speicherarten von **am schnellsten (kleinsten)** bis **am langsamsten (größten)**.',
              items: ['CPU-Register', 'L1/L2-Cache (SRAM)', 'Arbeitsspeicher (RAM / DRAM)', 'SSD-Massenspeicher'],
              hints: ['Ganz oben an der ALU sitzen die Register, ganz unten liegt die SSD.'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die Speicherbausteine danach ein, ob ihr Inhalt beim Ausschalten des Stroms verloren geht (flüchtig) oder erhalten bleibt (dauerhaft).',
              groups: ['Flüchtig (weg ohne Strom)', 'Dauerhaft (bleibt ohne Strom)'],
              items: [
                { text: 'CPU-Register', group: 0 },
                { text: 'L1-Cache (SRAM)', group: 0 },
                { text: 'Arbeitsspeicher (RAM)', group: 0 },
                { text: 'SSD-Festplatte', group: 1 },
                { text: 'ROM-Bootloader', group: 1 },
                { text: 'USB-Flash-Speicher', group: 1 },
              ],
              hints: ['Register, Cache und RAM brauchen Strom; SSD, Flash und ROM behalten Daten dauerhaft.'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Funktionsweise eines D-Flip-Flops.',
              text: 'Ein D-Flip-Flop übernimmt den Dateneingang {{1}} nur bei einer steigenden Taktflanke am Eingang {{2}} und speichert so genau 1 Bit.',
              gaps: [['D'], ['CLK']],
              distractors: ['R', 'ALU'],
              hints: ['D steht für Data, CLK für Clock (Takt).'],
            },
            {
              type: 'calc',
              problem: 'Wie viele D-Flip-Flops braucht ein Prozessor mindestens, um ein einzelnes `64-Bit`-Register zu bauen?',
              answer: { type: 'number', value: '64', tolerance: 0 },
              hints: ['Jedes D-Flip-Flop speichert genau `1` Bit.'],
              steps: ['`1` D-Flip-Flop pro Bit → `64` D-Flip-Flops für ein 64-Bit-Register.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Denkfehler bei diesem Test eines flankengesteuerten D-Flip-Flops.',
              steps: [
                'Ausgangszustand nach einer Taktflanke: Q = 1, CLK = 0.',
                'Der Dateneingang D wird auf 0 umgeschaltet, während CLK auf 0 bleibt.',
                'Behauptung: Ausgang Q fällt deshalb sofort auf 0.',
                'Erst bei der nächsten steigenden Taktflanke (CLK: 0 → 1) wird neu übernommen.',
              ],
              errorIndex: 2,
              fixes: [
                'Solange `CLK` nicht von `0` auf `1` steigt, behält das D-Flip-Flop `Q = 1` – Änderungen an `D` werden dazwischen ignoriert!',
                'Ein D-Flip-Flop kann den Wert `0` niemals speichern.',
                '`CLK = 0` löscht automatisch alle Register.',
              ],
              correctFix: 0,
              hints: ['Wann genau übernimmt ein flankengesteuertes D-Flip-Flop einen neuen Wert von `D`?'],
              explain: 'Genau das macht Flip-Flops wertvoll: `Q` bleibt stabil bei `1`, bis die nächste steigende Taktflanke (`0 → 1`) eintrifft.',
            },
          ],
        }),
      },
      {
        id: 'sl-l6',
        title: 'Multiplexer, Decoder & Datenbusse',
        goal: 'Signale mit Multiplexern gezielt umschalten, Adressen mit Decodern auflösen und die 3 Systembusse unterscheiden.',
        set: makeSet('sl-l6-set', now, {
          kind: 'java',
          topic: 'Multiplexer, Decoder & Systembusse',
          intro: 'In einem Rechner fließen Daten zwischen Dutzenden Registern und Millionen RAM-Zellen – Multiplexer, Decoder und Busse lenken diesen Verkehr.',
          style: 'classic',
          bites: [
            {
              title: 'Multiplexer (MUX): Die digitale Datenweiche',
              text: 'Ein **Multiplexer (MUX)** wählt aus mehreren Eingängen genau einen aus und leitet ihn an den Ausgang `Y` weiter. Beim `2:1-MUX` entscheidet ein einzelnes Steuerbit `Sel`: Bei `Sel = 0` gelangt `D0` nach `Y`, bei `Sel = 1` gelangt `D1` nach `Y`. Allgemein steuern `k` Auswahlleitungen bis zu `2^k` Dateneingänge (z. B. `3` Steuerbits → `8:1-MUX`).',
              analogy: 'Wie ein Eingangs-Wahlschalter am Fernseher: Mit der Fernbedienung (`Sel`) entscheidest du, ob HDMI-1 (`D0`) oder HDMI-2 (`D1`) auf dem Bildschirm (`Y`) erscheint.',
              takeaway: '`k` Steuerbits am MUX schalten zwischen `2^k` Dateneingängen um (`Sel=0 → D0`, `Sel=1 → D1`).',
              check: {
                type: 'choice',
                q: 'Welchen Wert liefert ein `2:1-Multiplexer` am Ausgang `Y`, wenn `D0 = 1`, `D1 = 0` und `Sel = 1` anliegen?',
                options: ['1 (weil D0 = 1)', '0 (weil Sel = 1 den Eingang D1 wählt)', 'Immer 1'],
                correct: 1,
                why: '`Sel = 1` schaltet immer den Eingang `D1` durch – und da `D1 = 0` ist, wird `Y = 0`.',
              },
            },
            {
              title: 'Decoder: Aus einer Binäradresse die richtige Speicherzeile wecken',
              text: 'Ein **Decoder** arbeitet wie das Gegenstück: Er nimmt eine `n`-Bit-Adresse (z. B. `3` Bit) und schaltet genau **eine** von `2^n` Ausgangsleitungen (hier `8`) auf `1`, alle übrigen bleiben `0`. Genau so weckt der RAM anhand der Speicheradresse exakt die eine angeforderte Speicherzelle auf!',
              analogy: 'Wie ein Hausnummern-Verteiler: Die Nummer `101` (5) schaltet ausschließlich die Klingel von Wohnung 5 ein.',
              takeaway: 'Ein `n`-Bit-Decoder aktiviert aus `2^n` Ausgangsleitungen immer genau eine.',
              check: {
                type: 'choice',
                q: 'Wie viele einzelne Ausgangsleitungen steuert ein `4`-Bit-Decoder an?',
                options: ['8', '16', '32'],
                correct: 1,
                why: 'Mit `4` Adressbits lassen sich genau `2^4 = 16` verschiedene Leitungen einzeln ansprechen.',
              },
            },
            {
              title: 'Der Systembus: Adressbus, Datenbus & Steuerbus',
              text: 'Statt jedes Bauteil direkt mit jedem anderen zu verkabeln, verbinden drei gebündelte Kabelbahnen (der **Systembus**) CPU, RAM und Ein-/Ausgabe: Der **Adressbus** überträgt *wohin* zugegriffen wird (einseitig von der CPU), der **Datenbus** transportiert Befehle und Werte in **beide Richtungen** (bidirektional), und der **Steuerbus** koordiniert *was* passiert (`READ`, `WRITE`, Takt).',
              pitfall: 'Die Breite des **Adressbusses** (z. B. 32 Bit vs. 64 Bit) bestimmt, wie viel RAM maximal adressierbar ist – nicht die Datenbus-Breite!',
              takeaway: 'Adressbus = Zielort · Datenbus = Nutzdaten (beide Richtungen) · Steuerbus = Kommandos (`READ`/`WRITE`).',
              check: {
                type: 'tf',
                statement: 'Der Datenbus arbeitet bidirektional (CPU liest aus dem RAM und schreibt in den RAM), während der Adressbus die Zieladresse von der CPU vorgibt.',
                answer: true,
                why: 'Genau! Daten fließen hin und her, Adressen gibt die CPU als Ziel vor.',
              },
            },
          ],
          figures: [{ diagram: busFlowDiagram, caption: 'Zusammenspiel von Adressbus, Steuerbus, Decoder und Datenbus bei einem RAM-Lesezugriff.' }],
          example: {
            problem: 'Verfolge, wie die CPU das Byte an Adresse `1011` (11) aus dem RAM liest.',
            steps: [
              'CPU legt die Zieladresse `1011` auf den **Adressbus**',
              'CPU sendet das Signal `READ` über den **Steuerbus**',
              'Der **Decoder** im RAM aktiviert genau Speicherzelle `11`',
              'Der RAM legt den Inhalt der Zelle auf den **Datenbus**, die CPU liest ihn ein',
            ],
            answer: 'Alle drei Busse und der RAM-Decoder arbeiten Hand in Hand in einem Speicherzugriff.',
          },
          labs: [{ type: 'logic', preset: 'mux', mode: 'circuit', ask: 'Schalte Sel zwischen 0 und 1 um und beobachte im Logik-Labor, wie der 2:1-Multiplexer D0 oder D1 an den Ausgang Y durchschaltet!' }],
          tasks: [
            makeLabelTask(
              'Beschrifte die vier Stationen eines Speicherzugriffs über den Systembus.',
              busFlowDiagram,
              [0, 1, 2, 3],
              ['Erst Zielort festlegen, dann Lese-/Schreibsignal senden, Zelle wecken und zuletzt Daten übertragen.'],
              'Adressbus nennt den Ort, Steuerbus signalisiert READ/WRITE, der Decoder weckt die RAM-Zelle und der Datenbus liefert die Bits.',
            ),
            {
              type: 'calc',
              problem: 'Ein Multiplexer besitzt `4` Steuerleitungen (`Sel`). Wie viele Dateneingänge kann er maximal umschalten (`2^4`)?',
              answer: { type: 'number', value: '16', tolerance: 0 },
              hints: ['Mit `k` Steuerbits lassen sich `2^k` Eingänge auswählen.'],
              steps: ['`2^4 = 16` Dateneingänge (`16:1-MUX`).'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Aufgabe dem richtigen Teil des Systembusses zu.',
              groups: ['Adressbus', 'Datenbus', 'Steuerbus'],
              items: [
                { text: 'Überträgt Zieladresse RAM[12]', group: 0 },
                { text: 'Bestimmt die maximale RAM-Größe', group: 0 },
                { text: 'Transportiert geladene Befehle & Zahlen', group: 1 },
                { text: 'Arbeitet bidirektional (Lesen & Schreiben)', group: 1 },
                { text: 'Signalisiert READ oder WRITE', group: 2 },
                { text: 'Verteilt das Taktsignal (Clock)', group: 2 },
              ],
              hints: ['Wo = Adressbus, Was/Werte = Datenbus, Kommando/Takt = Steuerbus.'],
            },
            {
              type: 'cloze',
              prompt: 'Unterscheide Multiplexer und Decoder präzise.',
              text: 'Ein {{1}} wählt per Steuerbit Sel einen von mehreren Dateneingängen aus; ein {{2}} aktiviert anhand einer Binäradresse genau eine von 2^n Ausgangsleitungen.',
              gaps: [['Multiplexer'], ['Decoder']],
              distractors: ['Volladdierer', 'Flip-Flop'],
              hints: ['Datenweiche = Multiplexer; Adressauflösung = Decoder.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in dieser Auswertung eines 2:1-Multiplexers.',
              steps: [
                'Gegeben am 2:1-MUX: D0 = 0, D1 = 1, Sel = 0.',
                'Regel: Sel = 0 wählt Eingang D0, Sel = 1 wählt Eingang D1.',
                'Da D1 = 1 ist, liegt am Ausgang Y automatisch eine 1 an.',
                'Ausgangs-LED leuchtet.',
              ],
              errorIndex: 2,
              fixes: [
                'Bei `Sel = 0` ist `D1` komplett ausgeblendet – es zählt allein `D0 = 0`, also ist `Y = 0`!',
                'Ein Multiplexer führt immer `D0 OR D1` aus.',
                '`Sel = 0` wählt immer `D1`.',
              ],
              correctFix: 0,
              hints: ['Welcher Eingang ist bei `Sel = 0` aktiv, und welcher Wert liegt dort an?'],
              explain: 'Ein Multiplexer ist kein OR-Gatter: Bei `Sel = 0` zählt ausschließlich `D0`, egal ob `D1` auf `1` steht.',
            },
          ],
        }),
      },
      {
        id: 'sl-l7',
        title: 'Taktfrequenz, Pipelining & Flaschenhälse',
        goal: 'Taktzeit und Rechenzeit aus Frequenz und CPI berechnen, Pipelining verstehen und den Von-Neumann-Flaschenhals erkennen.',
        set: makeSet('sl-l7-set', now, {
          kind: 'java',
          topic: 'Taktfrequenz, Pipelining & Performance',
          intro: 'Warum ist eine 4-GHz-CPU nicht automatisch doppelt so schnell wie eine 2-GHz-CPU? Hier zählen CPI, Pipelining und Caches!',
          style: 'classic',
          bites: [
            {
              title: 'Taktfrequenz (GHz), Taktzeit & CPI',
              text: 'Die **Taktfrequenz** `f` gibt an, wie viele Taktschläge pro Sekunde die CPU ausführt: `1 GHz` = 1 Milliarde Takte pro Sekunde (`1` Takt pro Nanosekunde). Die Dauer eines Takts ist `T = 1 / f` (bei `2 GHz` also `0,5` Nanosekunden). Weil manche Befehle mehrere Takte brauchen, misst **CPI** (Cycles Per Instruction) die mittleren Takte pro Befehl. Die Laufzeit für `n` Befehle ist `(n × CPI) / f`.',
              pitfall: 'Der Megahertz-Mythos: Höhere GHz bringen wenig, wenn die CPU gleichzeitig doppelt so viele Takte pro Befehl (`CPI`) verbraucht!',
              takeaway: 'Taktzeit `T = 1 / f`; Gesamtlaufzeit hängt von Befehlszahl `n`, `CPI` und Frequenz `f` ab.',
              check: {
                type: 'choice',
                q: 'Wie lange dauert ein einzelner Takt bei einer CPU mit `2 GHz` (`2` Milliarden Takte pro Sekunde)?',
                options: ['2 Nanosekunden', '0,5 Nanosekunden', '5 Nanosekunden'],
                correct: 1,
                why: '`1 / 2` Nanosekunden = `0,5` Nanosekunden pro Takt.',
              },
            },
            {
              title: 'Pipelining: Das Fließband im Prozessor',
              text: 'Ohne Fließband wartet die CPU, bis Befehl 1 komplett fertig ist (`FETCH → DECODE → EXECUTE`), ehe Befehl 2 startet (`CPI = 3`). Mit **Pipelining** beginnt Befehl 2 bereits mit `FETCH`, während Befehl 1 im `DECODE` steckt! Sobald die Pipeline gefüllt ist, wird im Idealfall **jeden Takt ein Befehl fertig** (`CPI ≈ 1`). Stolpersteine sind **Sprünge (Branch Hazards)**: Wurde der falsche Weg vorab geladen, muss die Pipeline geleert werden.',
              analogy: 'Wie Waschen, Trocknen und Falten von 3 Wäscheladungen: Sobald Ladung 1 im Trockner liegt, startet Ladung 2 schon in der Waschmaschine!',
              takeaway: 'Pipelining überlappt Befehlsstufen und steigert den Durchsatz (Befehle pro Sekunde) drastisch.',
              check: {
                type: 'tf',
                statement: 'Pipelining verkürzt nicht unbedingt die Einzelzeit eines Befehls, steigert aber den Durchsatz (fertige Befehle pro Sekunde) enorm.',
                answer: true,
                why: 'Genau wie beim Fließband: Ein einzelnes Auto braucht alle Stationen, aber am Ende rollt jede Minute eins vom Band!',
              },
            },
            {
              title: 'Von-Neumann-Flaschenhals & warum Caches retten',
              text: 'Beim Von-Neumann-Rechner teilen sich Befehle und Daten denselben Bus zum langsameren RAM. Da eine moderne ALU hundertmal schneller rechnet, als der RAM liefern kann, dreht die CPU oft Däumchen – das nennt man den **Von-Neumann-Flaschenhals**! Abhilfe schaffen schnelle **L1/L2/L3-Caches** direkt auf dem Chip (getrennter L1-Befehls- und Datencache nach dem Harvard-Prinzip) sowie mehrere **CPU-Kerne**.',
              analogy: 'Wie ein Sternekoch (ALU), der rasend schnell schneidet, aber für jede einzelne Zwiebel durch einen engen Flur in den Keller (RAM) laufen muss – der Cache ist der Korb direkt neben dem Schneidebrett!',
              takeaway: 'Schnelle Caches und sequenzielle Datenzugriffe entschärfen den Von-Neumann-Flaschenhals.',
              check: {
                type: 'choice',
                q: 'Was beschreibt den „Von-Neumann-Flaschenhals“ am treffendsten?',
                options: [
                  'Dass Befehle und Daten sich denselben langsameren Speicherbus zwischen CPU und RAM teilen müssen',
                  'Dass eine CPU keine negativen Zahlen addieren kann',
                  'Dass Flip-Flops ohne Taktgeber arbeiten',
                ],
                correct: 0,
                why: 'Der gemeinsame, im Vergleich zur CPU-Geschwindigkeit langsame Bus zum RAM bremst das Rechenwerk aus.',
              },
            },
          ],
          figures: [
            {
              caption: '3-stufige Pipeline (F = Fetch, D = Decode, E = Execute): Ab Takt 3 wird in jedem Takt ein Befehl fertig!',
              diagram: {
                type: 'table',
                title: 'Pipelining im Zeitraster',
                headers: ['Befehl', 'Takt 1', 'Takt 2', 'Takt 3', 'Takt 4', 'Takt 5'],
                rows: [
                  ['Befehl 1', 'F', 'D', 'E', 'fertig', '—'],
                  ['Befehl 2', '—', 'F', 'D', 'E', 'fertig'],
                  ['Befehl 3', '—', '—', 'F', 'D', 'E'],
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne die Rechenzeit für `100` Befehle auf einer `2 GHz`-CPU ohne Pipelining (`CPI = 2`) versus mit Pipelining (`CPI = 1`).',
            steps: [
              'Ohne volle Pipeline (`CPI = 2`): `Zeit = (100 × 2) / 2 GHz = 200 / 2 ns = 100 ns`',
              'Mit voller Pipeline (`CPI = 1`): `Zeit = (100 × 1) / 2 GHz = 100 / 2 ns = 50 ns`',
              'Ergebnis: Halber CPI halbiert die Laufzeit bei identischer Taktfrequenz!',
            ],
            answer: '`100 ns` ohne vs. `50 ns` mit Pipelining (doppeltes Tempo!)',
          },
          labs: [
            {
              type: 'formula',
              title: 'CPU-Rechenzeit & Pipelining-Rechner',
              expr: '(n * cpi) / f',
              vars: [
                { name: 'n', label: 'Befehle n', min: 10, max: 1000, step: 10, value: 100, unit: 'Bef.' },
                { name: 'cpi', label: 'Takte/Befehl (CPI)', min: 1, max: 6, step: 0.5, value: 2, unit: 'Takte' },
                { name: 'f', label: 'Taktfrequenz f', min: 0.5, max: 5, step: 0.5, value: 2, unit: 'GHz' },
              ],
              result: { label: 'Rechenzeit', unit: 'ns' },
              plot: 'f',
              ask: 'Senke CPI von 2 auf 1 (Pipelining!) und vergleiche den Effekt mit einer Erhöhung der Taktfrequenz f!',
            },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Eine CPU taktet mit `4 GHz` (`4` Takte pro Nanosekunde) und führt `200` Befehle mit `CPI = 2` aus. Wie viele **Nanosekunden** dauert das Programm (`(n × CPI) / f`)?',
              answer: { type: 'number', value: '100', tolerance: 0 },
              hints: ['Rechne `(200 × 2) / 4`.'],
              steps: ['`200 × 2 = 400` Takte; `400 / 4 GHz = 100 ns`.'],
            },
            {
              type: 'scenario',
              prompt: 'Performance-Diagnose: Ein Analyse-Programm rechnet unerwartet langsam, obwohl die CPU mit 4 GHz taktet und kaum Rechenoperationen ausführt. Finde den Engpass!',
              start: 'p1',
              nodes: [
                {
                  id: 'p1',
                  text: 'Dein Programm springt in einer Schleife zufällig durch eine 4 GB große Tabelle im RAM. Die ALU wartet fast 90 % der Zeit. Was ist die wahrscheinlichste Ursache?',
                  choices: [
                    {
                      text: 'Ständige Cache-Misses und der Von-Neumann-Flaschenhals beim Zugriff auf den langsamen RAM',
                      next: 'p2',
                      score: 2,
                      feedback: 'Volltreffer! Zufällige Sprünge über 4 GB sprengen den L1/L2/L3-Cache, sodass fast jeder Zugriff auf den RAM warten muss.',
                    },
                    {
                      text: 'Die Halbaddierer der ALU sind zu alt für große Zahlen',
                      next: 'p2',
                      score: 0,
                      feedback: 'Nein – die ALU rechnet in Bruchteilen einer Nanosekunde, aber der RAM liefert nicht schnell genug nach.',
                    },
                  ],
                },
                {
                  id: 'p2',
                  text: 'Wie optimierst du den Datenzugriff, damit die Hardware ihr volles Tempo ausspielen kann?',
                  choices: [
                    {
                      text: 'Daten kompakt nebeneinander legen und sequenziell (in Blöcken) durchlaufen, damit sie im schnellen Cache landen',
                      score: 2,
                      feedback: 'Stark! Durch räumliche Lokalität lädt die CPU ganze Cache-Zeilen vorab – das Tempo steigt oft um ein Vielfaches.',
                    },
                    {
                      text: 'Die Tabelle direkt auf die SSD auslagern, um den RAM zu entlasten',
                      score: 0,
                      feedback: 'Schlecht: Eine SSD ist noch tausendmal langsamer als der RAM!',
                    },
                  ],
                },
              ],
              hints: ['Denke an die Speicherhierarchie (Cache vs. RAM vs. SSD) und den Von-Neumann-Flaschenhals.'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Taktfrequenz, Pipelining und Caches sind richtig?',
              options: [
                'Pipelining überlappt FETCH, DECODE und EXECUTE mehrerer Befehle gleichzeitig',
                'Eine höhere GHz-Zahl allein macht eine CPU nicht schneller, wenn ihr CPI stark ansteigt',
                'Schnelle L1/L2-Caches entschärfen den Von-Neumann-Flaschenhals',
                'Durch Pipelining treten bei Sprungbefehlen niemals Verzögerungen (Hazards) auf',
              ],
              correct: [0, 1, 2],
              hints: ['Sprünge sind gerade der klassische Stolperstein (Branch Hazard) in einer Pipeline!'],
            },
            {
              type: 'order',
              prompt: 'Bringe die vier Stationen eines Befehls in einer 4-stufigen Pipeline in die richtige zeitliche Reihenfolge.',
              items: [
                'Takt 1: FETCH (Befehl aus Cache holen)',
                'Takt 2: DECODE (Opcode & Operanden entschlüsseln)',
                'Takt 3: EXECUTE (ALU berechnet Ergebnis)',
                'Takt 4: WRITEBACK (Ergebnis ins Register schreiben)',
              ],
              hints: ['Holen → Entschlüsseln → Rechnen → Zurückschreiben.'],
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den Rechenfehler beim Vergleich zweier Prozessoren (Megahertz-Mythos).',
              steps: [
                'CPU A läuft mit 4 GHz und benötigt im Schnitt CPI = 4 Takte pro Befehl.',
                'CPU B läuft mit 2 GHz und benötigt dank Pipeline nur CPI = 1 Takt pro Befehl.',
                'Behauptung: Weil 4 GHz doppelt so hoch ist wie 2 GHz, schafft CPU A doppelt so viele Befehle pro Sekunde.',
                'Durchsatz = Frequenz / CPI.',
              ],
              errorIndex: 2,
              fixes: [
                'CPU A schafft nur `4 / 4 = 1` Mrd. Befehle/s, CPU B dagegen `2 / 1 = 2` Mrd. Befehle/s – CPU B ist doppelt so schnell!',
                'Ein höherer CPI macht eine CPU immer schneller.',
                'Bei 2 GHz kann keine Pipeline genutzt werden.',
              ],
              correctFix: 0,
              hints: ['Teile bei beiden CPUs die Taktfrequenz durch ihren CPI-Wert!'],
              explain: 'Taktfrequenz allein sagt nichts ohne `CPI`: `2 GHz / 1 CPI` schlägt `4 GHz / 4 CPI` um den Faktor 2.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sl-s3-test', now, {
      kind: 'java',
      topic: 'Stufentest: Speicher, Busse & Rechner-Praxis',
      intro: 'Zeige, dass du Flip-Flops, Speicherhierarchie, Multiplexer/Decoder, Busse und Pipelining sicher beherrschst.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Wie viele D-Flip-Flops stecken mindestens in einem `32-Bit`-CPU-Register?',
          answer: { type: 'number', value: '32', tolerance: 0 },
          hints: ['1 D-Flip-Flop speichert genau 1 Bit.'],
          steps: ['`32` Bits = `32` D-Flip-Flops.'],
        },
        {
          type: 'calc',
          problem: 'Wie viele einzelne Ausgangsleitungen steuert ein `3-Bit`-Decoder (`2^3`)?',
          answer: { type: 'number', value: '8', tolerance: 0 },
          hints: ['Rechne `2 × 2 × 2`.'],
          steps: ['`2^3 = 8` Ausgangsleitungen.'],
        },
        {
          type: 'calc',
          problem: 'Eine CPU läuft mit `2 GHz` und voller Pipeline (`CPI = 1`). Wie viele **Nanosekunden** brauchen `500` Befehle (`(n × CPI) / f`)?',
          answer: { type: 'number', value: '250', tolerance: 0 },
          hints: ['Rechne `(500 × 1) / 2`.'],
          steps: ['`500 / 2 = 250 ns`.'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige den Satz zu Speicherbausteinen und Systembussen.',
          text: 'Ein {{1}} speichert 1 Bit bei steigender Taktflanke, und der {{2}} überträgt die Zieladresse von der CPU zum RAM.',
          gaps: [['D-Flip-Flop'], ['Adressbus']],
          distractors: ['Multiplexer', 'Datenbus'],
          hints: ['Taktflanke = D-Flip-Flop; Zieladresse = Adressbus.'],
        },
        {
          type: 'spotError',
          prompt: 'Welche Aussage über den Von-Neumann-Flaschenhals und die Speicherhierarchie ist falsch?',
          steps: [
            'CPU-Register und L1-Cache sind deutlich schneller als der Hauptspeicher (RAM).',
            'Beim Von-Neumann-Rechner teilen sich Befehle und Daten denselben Speicherbus zum RAM.',
            'Weil RAM flüchtig ist, speichert man laufende Programme zur Beschleunigung lieber direkt auf der SSD.',
            'Schnelle Caches direkt auf dem Prozessor-Chip mildern den Engpass zum RAM.',
          ],
          errorIndex: 2,
          fixes: [
            'Eine SSD ist extrem viel langsamer als RAM – sie dient zur dauerhaften Ablage, während laufende Programme wegen der Geschwindigkeit im RAM/Cache liegen!',
            'CPU-Register liegen immer langsamer als der RAM.',
            'Caches vergrößern den Von-Neumann-Flaschenhals.',
          ],
          correctFix: 0,
          hints: ['Vergleiche die Zugriffsgeschwindigkeit von RAM (Nanosekunden) und SSD (Mikrosekunden).'],
        },
      ],
    }),
    challenge: {
      id: 'ch-logic-halfadder',
      tool: 'logic',
      title: 'Praxis-Mission: Halbaddierer-Schaltung prüfen',
      goal: 'Wähle für den Halbaddierer die passenden Gatter für SUM und CARRY und teste den Übertrag bei 1 + 1.',
      instructions: 'Prüfe direkt hier die komplette 4-zeilige Wahrheitstabelle automatisch.',
      linkTab: 'logic',
    },
  };

  return {
    id: 'starter-logic',
    starterVersion: STARTER_VERSION,
    topic: 'Digitaltechnik & Logik',
    title: 'Digitaltechnik & Logikgatter',
    domain: 'java',
    levels: LEVELS_STD,
    targetLevel: 1,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Wie das Internet funktioniert', why: 'Vom Bit-Signal hoch bis DNS & HTTPS', mini: true },
      { title: 'Python & Programmier-Grundlagen', why: 'Von Hardware-Logik zur ersten Hochsprache' },
    ],
    plan: {
      approach:
        'In 3 Stufen mit 9 interaktiven Lektionen sowie eingebauten Schaltkreis-, Flip-Flop-, Multiplexer-, Formel- und CPU-Laboren arbeitest du dich vom Binär- und Hexadezimalsystem über Grundgatter, Addierer und De Morgan bis zu Speicherhierarchie, Systembussen und Pipelining hoch.',
      duration: 'ca. 2–3 Stunden',
    },
    stages: [s1, s2, s3],
    createdAt: now,
    updatedAt: now,
  };
}
