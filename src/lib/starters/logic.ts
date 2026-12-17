import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

export function buildLogicSkill(now: number): Skill {
  const cpuFlowDiagram = {
    type: 'flow' as const,
    title: 'Von-Neumann-Befehlszyklus',
    steps: ['FETCH (PC → RAM)', 'DECODE (IR analysieren)', 'EXECUTE (ALU rechnet)', 'PC + 1 (Nächster Takt)'],
  };

  const s1: Stage = {
    id: 'sl-st1',
    name: 'Stufe 1: Binärsystem & Grundgatter',
    goal: 'Aus 0 und 1 werden logische Entscheidungen mit AND, OR, NOT und XOR.',
    sheet: `# Digitaltechnik Stufe 1 – Spickzettel

- **Binärstellen (8 Bit):** \`128 | 64 | 32 | 16 | 8 | 4 | 2 | 1\`
- **AND:** 1 nur wenn **alle** Eingänge 1 sind
- **OR:** 1 wenn **mindestens ein** Eingang 1 ist
- **NOT:** Kehrt 0 ↔ 1 um
- **XOR:** 1 genau dann, wenn A und B **unterschiedlich** sind`,
    lessons: [
      {
        id: 'sl-l1',
        title: 'Binärzahlen & Stellenwerte',
        goal: 'Binärzahlen sicher ins Dezimalsystem umrechnen und abschätzen.',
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
        goal: 'AND, OR, NOT, XOR sowie NAND/NOR selbst verdrahten und beobachten.',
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
          labs: [{ type: 'logic', preset: 'and-or', mode: 'circuit', ask: 'Schalte A und B um und beobachte im Logik-Labor die Unterschiede zwischen AND und OR.' }],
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
    ],
    test: makeSet('sl-st1-test', now, {
      kind: 'java',
      topic: 'Stufentest: Binär & Grundgatter',
      intro: 'Prüfe dein Wissen zu Binärzahlen und Gattern.',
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
    name: 'Stufe 2: Halbaddierer & CPU-Prinzip',
    goal: 'Wie aus Gattern ein Addierwerk entsteht und wie eine CPU Befehle abarbeitet.',
    sheet: `# Digitaltechnik Stufe 2 – Spickzettel

- **Halbaddierer:** \`S (Summe) = A XOR B\`, \`C (Übertrag) = A AND B\`
- **Volladdierer:** Verbindet 2 Halbaddierer + Übertrag-Eingang \`Cin\` für mehrstellige Addition
- **CPU-Zyklus (Von-Neumann):** \`FETCH\` (Befehl holen) → \`DECODE\` (entschlüsseln) → \`EXECUTE\` (ausführen)
- **Register:** \`PC\` (Program Counter = nächste Adresse), \`ACC\` (Akkumulator = Rechenwert), \`IR\` (aktueller Befehl)`,
    lessons: [
      {
        id: 'sl-l3',
        title: 'Halbaddierer: Rechnen mit 0 und 1',
        goal: 'Verstehen, wie XOR und AND zusammen binär addieren.',
        set: makeSet('sl-l3-set', now, {
          kind: 'java',
          topic: 'Der Halbaddierer',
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
        goal: 'Den Arbeitstakt von Program Counter, Steuerwerk und ALU nachvollziehen.',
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
          labs: [{ type: 'logic', mode: 'cpu', ask: 'Führe im CPU-Simulator ein Programm schrittweise aus und beobachte PC, ACC und RAM.' }],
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
    ],
    test: makeSet('sl-st2-test', now, {
      kind: 'java',
      topic: 'Stufentest: Addierer & CPU',
      intro: 'Zeige, dass du Halbaddierer, Volladdierer und CPU-Zyklus sicher verstehst.',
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
      approach: 'Du rechnest binär, verdrahtest AND/OR/XOR-Gatter bis zum Halbaddierer direkt im eingebauten Logik-Labor und siehst danach in der Mini-CPU, wie ein Prozessor taktet.',
      duration: 'ca. 40 Minuten',
    },
    stages: [
      s1,
      {
        ...s2,
        challenge: {
          id: 'ch-logic-halfadder',
          tool: 'logic',
          title: 'Praxis-Mission: Halbaddierer-Schaltung prüfen',
          goal: 'Wähle für den Halbaddierer die passenden Gatter für SUM und CARRY und teste den Übertrag bei 1 + 1.',
          instructions: 'Prüfe direkt hier die komplette 4-zeilige Wahrheitstabelle automatisch.',
          linkTab: 'logic',
        },
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}
