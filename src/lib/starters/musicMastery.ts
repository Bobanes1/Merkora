import type { Skill, Stage } from '../skills';
import { STARTER_VERSION, makeSet } from './common';

export function buildMusicMasterySkill(now: number): Skill {
  // =========================================================================
  // STUFE 1: Orientierung am Klavier & Notenlesen
  // =========================================================================
  const s1: Stage = {
    id: 'smm-st1',
    name: 'Stufe 1: Orientierung am Klavier & Notenlesen',
    goal: 'Das mittlere C sofort auf jeder Klaviatur finden, Melodien im Violinschlüssel sicher vom Blatt lesen und spielen sowie Notenwerte und Taktarten im Puls halten.',
    sheet: `# Klavier & Musiktheorie · Stufe 1 – Spickzettel

- **Klaviatur-Kompass:** Links neben der **2er-Gruppe** schwarzer Tasten liegt immer **C** · links neben der **3er-Gruppe** liegt immer **F**
- **7 Stammtöne (weiße Tasten):** \`C – D – E – F – G – A – H\` (danach wiederholt sich alles eine Oktave höher; international steht *B* statt *H*)
- **Eingestrichenes C (\`C4\`):** Liegt in der Mitte der Klaviatur und im Violinschlüssel auf der **1. Hilfslinie unter dem System**
- **Violinschlüssel (G-Schlüssel):** Der Kringel markiert **\`G4\`** (2. Linie von unten) · **Linien:** \`E – G – H – D – F\` · **Zwischenräume:** **\`F – A – C – E\`**
- **Notenwerte (im 4/4-Takt):** Ganze \`𝅝 = 4\` · Halbe \`𝅗𝅥 = 2\` · Viertel \`♩ = 1\` · Achtel \`♪ = 0,5\`
- **Punktierung:** Ein Punkt hinter der Note verlängert sie um die **Hälfte ihres Wertes** (\`× 1,5\`): punkt. Halbe = \`3\`, punkt. Viertel = \`1,5\`
- **Taktarten:** Obere Zahl = Schläge pro Takt, untere Zahl = Bezugswert (\`4/4\` = 4 Viertel, \`3/4\` = 3 Viertel / Walzer)`,
    lessons: [
      // ---------------------------------------------------------------------
      // LEKTION 1: Die Klaviatur & das C finden
      // ---------------------------------------------------------------------
      {
        id: 'smm-l1',
        title: 'Die Klaviatur & das C finden',
        goal: 'Über die 2er- und 3er-Gruppen der schwarzen Tasten jedes C und F blind finden und die ersten Töne in der 5-Finger-Lage spielen.',
        set: makeSet('smm-l1-set', now, {
          kind: 'music',
          topic: 'Klaviatur, Stammtöne & 5-Finger-Lage',
          intro: '88 Tasten wirken auf den ersten Blick riesig — in Wahrheit wiederholt sich immer nur dasselbe 12-Tasten-Muster.',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: 'Erster Sitz am Klavier',
            role: 'Klavier-Einsteiger:in',
            setting: 'Ein akustischer Flügel ohne Tastenaufkleber',
            goal: 'Das mittlere C sofort erspüren und deine erste 5-Finger-Melodie spielen',
          },
          glossary: [
            { term: 'Stammtöne', def: 'Die sieben weißen Tasten einer Oktave: C, D, E, F, G, A und H.', example: 'C4 – D4 – E4 – F4 – G4 – A4 – H4' },
            { term: 'Oktave', def: 'Der Abstand von einem Ton bis zum nächsten Ton mit demselben Namen (doppelte Frequenz).', example: 'Von C4 bis C5 liegen 8 weiße Tasten (12 Halbtöne).' },
            { term: 'Eingestrichenes C (C4)', def: 'Das zentrale Orientierungs-C in der Mitte des Klaviers (MIDI 60).', example: 'Startpunkt für die rechte Hand in der 5-Finger-Lage.' },
          ],
          hook: {
            title: 'Erst tippen: Wie findest du ohne Aufkleber sofort jedes C?',
            text: 'Schau auf die schwarzen Tasten eines Klaviers: Sie sind abwechselnd in **2er-** und **3er-Gruppen** geordnet. Wo genau liegt die weiße Taste **C**?',
            analogy: 'Wie Straßenschilder an einer langen Allee: Die schwarzen Zweier- und Dreier-Inseln zeigen dir sofort, wo du bist.',
            check: {
              type: 'choice',
              q: 'Wo findest du auf jeder Klaviatur der Welt zuverlässig das **C**?',
              options: [
                'Direkt links neben einer 2er-Gruppe schwarzer Tasten',
                'Direkt links neben einer 3er-Gruppe schwarzer Tasten',
                'Immer auf der allerersten Taste ganz links am Klavier',
              ],
              correct: 0,
              why: 'Links neben der **2er-Gruppe** liegt immer **C** — links neben der 3er-Gruppe liegt das **F**!',
            },
          },
          bites: [
            {
              title: '2er- und 3er-Gruppen: Dein Kompass auf der Tastatur',
              text: 'Auf jedem Klavier und Keyboard wechseln sich **2er-Gruppen** und **3er-Gruppen** schwarzer Tasten ab. Direkt **links neben jeder 2er-Gruppe** liegt die weiße Taste **C**, direkt **links neben jeder 3er-Gruppe** liegt das **F**. Klicke die Tasten in der Klaviatur unten einfach an und höre sie dir an!',
              analogy: 'Merke dir die zwei Buchstaben wie einen kurzen Reim: **2 = C** („Zwei-C“), **3 = F** („Drei-F“).',
              takeaway: 'Links neben der 2er-Gruppe = **C** · links neben der 3er-Gruppe = **F**.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche weiße Taste liegt direkt **links neben der 3er-Gruppe** schwarzer Tasten?',
                options: ['C', 'E', 'F'],
                correct: 2,
                why: 'Genau! Die 3er-Gruppe markiert links das **F**, die 2er-Gruppe links das **C**.',
              },
            },
            {
              title: 'Die 7 Stammtöne & der Oktav-Kreislauf',
              text: 'Von C nach rechts zählst du einfach das Alphabet hoch — aber nur sieben Buchstaben lang: **C – D – E – F – G – A – H**. Danach beginnt das nächste **C** eine Etage höher (eine **Oktave** weiter). Nach rechts werden Töne immer **höher**, nach links immer **tiefer**.',
              pitfall: 'Im deutschsprachigen Raum heißt der siebte Stammton **H** (und erst das erniedrigte H heißt **B**). Auf englischen Seiten steht für unser H dagegen *B*!',
              takeaway: 'Sieben weiße Tasten pro Oktave: **C – D – E – F – G – A – H** → dann wieder **C**.',
              check: {
                type: 'tf',
                statement: 'Bewegst du dich auf der Klaviatur nach **rechts**, werden die Töne höher.',
                answer: true,
                why: 'Richtig! Links sitzen die tiefen Bässe, rechts die hohen Diskant-Töne.',
              },
            },
            {
              title: 'Das mittlere C (C4) & deine 5-Finger-Lage',
              text: 'Das wichtigste C liegt etwa in der Mitte der Klaviatur (oft direkt unter dem Hersteller-Logo): das **mittlere C (`C4`)**. In Noten erkennst du `C4` sofort an seiner eigenen kleinen **Hilfslinie** knapp unter dem Violinschlüssel. Legst du deinen rechten **Daumen (Finger 1)** auf `C4`, fallen die anderen vier Finger ganz entspannt auf `D4 (2)`, `E4 (3)`, `F4 (4)` und `G4 (5)`.',
              analogy: 'Wie fünf Parkplätze nebeneinander: Jeder Finger hat in der C-5-Finger-Lage seine eigene weiße Taste.',
              takeaway: 'Finger `1–2–3–4–5` (Daumen bis kleiner Finger) auf `C4 – D4 – E4 – F4 – G4` ist deine erste Spielposition.',
              check: {
                type: 'choice',
                q: 'Auf welchem Ton liegt dein rechter **Mittelfinger (Finger 3)** in der C-5-Finger-Lage (`C4–G4`)?',
                options: ['D4', 'E4', 'F4'],
                correct: 1,
                why: '1 = Daumen (`C4`), 2 = Zeigefinger (`D4`), **3 = Mittelfinger (`E4`)**, 4 = Ringfinger (`F4`), 5 = kleiner Finger (`G4`).',
              },
            },
          ],
          figures: [
            {
              caption: 'Klickbare Klaviatur: Wechsle oben zwischen den 2er/3er-Ankern und der 5-Finger-Lage und spiele die Tasten an!',
              diagram: {
                type: 'piano',
                title: 'Klaviatur-Kompass: C & F finden',
                from: 'C4',
                to: 'E5',
                highlight: [
                  { note: 'C4', label: 'C4', tone: 'ok', noteText: 'Mittleres C — links neben der 2er-Gruppe' },
                  { note: 'F4', label: 'F4', tone: 'primary', noteText: 'F — links neben der 3er-Gruppe' },
                  { note: 'C5', label: 'C5', tone: 'ok', noteText: 'Nächstes C eine Oktave höher' },
                ],
                groups: [
                  { notes: ['Cis4', 'Dis4'], label: '2er-Gruppe', tone: 'warn' },
                  { notes: ['Fis4', 'Gis4', 'B4'], label: '3er-Gruppe', tone: 'accent' },
                ],
                states: [
                  {
                    name: 'C & F Anker',
                    note: 'Links neben der 2er-Gruppe liegt C, links neben der 3er-Gruppe liegt F.',
                    highlight: [
                      { note: 'C4', label: 'C4', tone: 'ok' },
                      { note: 'F4', label: 'F4', tone: 'primary' },
                      { note: 'C5', label: 'C5', tone: 'ok' },
                    ],
                    groups: [
                      { notes: ['Cis4', 'Dis4'], label: '2er-Gruppe', tone: 'warn' },
                      { notes: ['Fis4', 'Gis4', 'B4'], label: '3er-Gruppe', tone: 'accent' },
                    ],
                  },
                  {
                    name: '5-Finger-Lage (C–G)',
                    note: 'Rechte Hand: Daumen (1) auf C4 bis kleiner Finger (5) auf G4.',
                    highlight: [
                      { note: 'C4', label: '1 C', tone: 'ok' },
                      { note: 'D4', label: '2 D', tone: 'primary' },
                      { note: 'E4', label: '3 E', tone: 'primary' },
                      { note: 'F4', label: '4 F', tone: 'primary' },
                      { note: 'G4', label: '5 G', tone: 'accent' },
                    ],
                  },
                ],
              },
            },
          ],
          score: {
            clef: 'treble',
            time: '4/4',
            caption: 'Deine erste 5-Finger-Melodie im Violinschlüssel — höre sie ab und verfolge, wie die Noten steigen und fallen.',
            items: [
              { notes: ['C4'], dur: 1, label: 'C (1)' },
              { notes: ['D4'], dur: 1, label: 'D (2)' },
              { notes: ['E4'], dur: 1, label: 'E (3)' },
              { notes: ['F4'], dur: 1, label: 'F (4)' },
              { notes: ['G4'], dur: 2, label: 'G (5)' },
              { notes: ['E4'], dur: 1, label: 'E (3)' },
              { notes: ['C4'], dur: 1, label: 'C (1)' },
            ],
          },
          example: {
            problem: 'Finde ohne Beschriftung die drei Töne `C4 – E4 – G4` auf dem Klavier.',
            steps: [
              'Suche die mittlere **2er-Gruppe** schwarzer Tasten — links daneben liegt `C4` (Finger 1).',
              'Überspringe eine weiße Taste (`D4`) und lande auf `E4` (rechts neben der 2er-Gruppe, Finger 3).',
              'Überspringe `F4` (links der 3er-Gruppe) und spiele `G4` (zwischen 1. und 2. Taste der 3er-Gruppe, Finger 5).',
            ],
            answer: '`C4` (links der 2er-Gruppe), `E4` (rechts der 2er-Gruppe), `G4` (innerhalb der 3er-Gruppe).',
          },
          labs: [],
          tasks: [
            {
              type: 'music',
              afterBite: 2,
              prompt: 'Spiele deine ersten drei Töne auf dem Klavier: `C4 – D4 – E4` (Daumen, Zeigefinger, Mittelfinger).',
              music: { mode: 'play-notes', notes: ['C4', 'D4', 'E4'], clef: 'treble' },
              hints: ['Starte auf `C4` (links neben der ersten 2er-Gruppe) und gehe zwei weiße Tasten nach rechts.'],
              explain: 'Du hast `C4 – D4 – E4` sauber gespielt — das untere Trio der 2er-Gruppe!',
            },
            {
              type: 'music',
              prompt: 'Benenne diese Schlüsselnote auf ihrer eigenen kleinen Hilfslinie unter dem Notensystem.',
              music: { mode: 'name-note', note: 'C4', clef: 'treble' },
              hints: ['Es ist der bekannteste Ankerpunkt am ganzen Klavier: der erste Stammton.'],
              explain: 'Auf der ersten Hilfslinie unter dem Violinschlüssel steht das mittlere **`C4`**.',
            },
            {
              type: 'music',
              prompt: 'Spiele diese kleine Dreiklang-Melodie in der 5-Finger-Lage: `C4 – E4 – G4 – E4 – C4`.',
              music: { mode: 'play-notes', notes: ['C4', 'E4', 'G4', 'E4', 'C4'], clef: 'treble' },
              hints: ['Überspringe zwischen C–E und E–G jeweils eine weiße Taste (1 – 3 – 5 – 3 – 1).'],
              explain: 'Das waren Grundton (`C4`), Terz (`E4`) und Quinte (`G4`) — die Bausteine deines ersten Akkords!',
            },
            {
              type: 'classify',
              prompt: 'Ordne die weißen Stammtöne danach ein, ob sie an der **2er-Gruppe** oder an der **3er-Gruppe** schwarzer Tasten liegen.',
              groups: ['An der 2er-Gruppe (C–D–E)', 'An der 3er-Gruppe (F–G–A–H)'],
              items: [
                { text: 'C (links daneben)', group: 0 },
                { text: 'D (genau dazwischen)', group: 0 },
                { text: 'F (links daneben)', group: 1 },
                { text: 'G (zwischen 1. & 2. Taste)', group: 1 },
                { text: 'E (rechts daneben)', group: 0 },
                { text: 'H (rechts daneben)', group: 1 },
              ],
              hints: ['Die 2er-Gruppe umrahmt `C – D – E`, die 3er-Gruppe umrahmt `F – G – A – H`.'],
              explain: 'So findest du jede einzelne weiße Taste sofort über ihre Nachbarschaft zu den schwarzen Gruppen!',
            },
            {
              type: 'spotError',
              prompt: 'Welcher Orientierungsfehler steckt in dieser Klavier-Anleitung für Einsteiger?',
              steps: [
                'Die schwarzen Tasten bilden abwechselnd 2er- und 3er-Gruppen.',
                'Direkt links neben jeder 3er-Gruppe findest du das C.',
                'Von C nach rechts folgen die weißen Tasten D, E, F, G, A und H.',
                'Danach beginnt eine Oktave höher wieder ein C.',
              ],
              errorIndex: 1,
              fixes: [
                'Links neben der **3er-Gruppe** liegt **F** — das **C** liegt immer links neben der **2er-Gruppe**!',
                'Nach A folgt im Deutschen sofort wieder C.',
                'Schwarze Tasten bilden 2er- und 4er-Gruppen.',
              ],
              correctFix: 0,
              hints: ['Denke an den Merkreim: 2er-Gruppe → C, 3er-Gruppe → F!'],
              explain: 'Links der 2er-Gruppe = `C`, links der 3er-Gruppe = `F`. Wer diese zwei Anker hat, verliert sich nie.',
            },
          ],
        }),
      },

      // ---------------------------------------------------------------------
      // LEKTION 2: Violinschlüssel & Melodien vom Blatt
      // ---------------------------------------------------------------------
      {
        id: 'smm-l2',
        title: 'Violinschlüssel & Melodien vom Blatt',
        goal: 'Alle Stammtöne von C4 bis G5 im Violinschlüssel blitzschnell erkennen und echte Melodien direkt vom Notenblatt spielen.',
        set: makeSet('smm-l2-set', now, {
          kind: 'music',
          topic: 'Violinschlüssel (C4–G5) & Vom-Blatt-Spiel',
          intro: 'Notenlesen ist kein Auswendiglernen von 50 Punkten — mit drei festen Ankern und dem Blick für Schritte und Sprünge liest du sofort flüssig.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Beethovens Melodie vom Blatt',
            role: 'Blattspiel-Entdecker:in',
            setting: 'Ein Notenheft mit der „Ode an die Freude“ vor dir',
            goal: 'Jede Note von C4 bis G5 sicher benennen und den berühmten Anfang fehlerfrei spielen',
          },
          glossary: [
            { term: 'Violinschlüssel (G-Schlüssel)', def: 'Notenschlüssel für höhere Töne (rechte Hand am Klavier); sein Kringel umschließt die 2. Linie = G4.' },
            { term: 'FACE-Regel', def: 'Die vier Zwischenräume im Violinschlüssel von unten nach oben: F4 – A4 – C5 – E5.' },
            { term: 'Sekundschritt vs. Terzsprung', def: 'Linie → Raum ist ein Schritt zur Nachbartaste; Linie → nächste Linie überspringt genau eine weiße Taste.' },
          ],
          bites: [
            {
              title: 'Der Violinschlüssel (G-Schlüssel) & die fünf Linien',
              text: 'Ein Notensystem besteht aus **5 Linien** und **4 Zwischenräumen**, gezählt von **unten nach oben**. Der **Violinschlüssel (`𝄞`)** ist eigentlich ein verziertes großes **G**: Sein innerer Kringel umschlingt exakt die **2. Linie von unten = `G4`**. Die fünf Linien ergeben von unten nach oben: **E4 – G4 – H4 – D5 – F5** („**E**s **g**eht **h**urtig **d**urch **F**leiß“).',
              analogy: 'Wie ein Haus mit 5 Stockwerken: Wenn du weißt, dass im 2. Stock immer Frau `G` wohnt, findest du alle Nachbarn im Kopf.',
              takeaway: '2. Linie = **`G4`** · Alle fünf Linien von unten: **E – G – H – D – F**.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher Ton liegt auf der **mittleren (3.) Linie** des Violinschlüssels?',
                options: ['G4', 'A4', 'H4'],
                correct: 2,
                why: '1. Linie `E4`, 2. Linie `G4`, **3. Linie `H4`** (E–G–H–D–F).',
              },
            },
            {
              title: 'Zwischenräume blitzschnell lesen: F – A – C – E',
              text: 'Noch schneller merkst du dir die **vier Zwischenräume** von unten nach oben — sie buchstabieren einfach das englische Wort **F – A – C – E** (`F4 – A4 – C5 – E5`)! Direkt **über** der obersten (5.) Linie sitzt das `G5`, direkt **unter** der untersten (1.) Linie das `D4`, und darunter auf seiner Hilfslinie das bekannte `C4`.',
              pitfall: 'Verwechsle nicht `C4` (Hilfslinie unten) mit `C5` (3. Zwischenraum — das „C“ in F-A-C-E)!',
              takeaway: 'Die 4 Zwischenräume von unten: **F4 – A4 – C5 – E5** („FACE“).',
              figure: 1,
              check: {
                type: 'choice',
                q: 'In welchem Zwischenraum (von unten gezählt) liegt das hohe **`C5`**?',
                options: ['Im 2. Zwischenraum', 'Im 3. Zwischenraum', 'Im 4. Zwischenraum'],
                correct: 1,
                why: 'F (1.) – A (2.) – **C (3.)** – E (4.)!',
              },
            },
            {
              title: 'Das Profi-Geheimnis: Relatives Lesen (Schritt vs. Sprung)',
              text: 'Gute Pianisten buchstabieren nicht jede Note neu! Sie lesen **Abstände**: Wechselt die Melodie von einer **Linie in den nächsten Zwischenraum** (oder umgekehrt), ist es ein **Schritt** zur direkt benachbarten weißen Taste. Wechselt sie von **Linie zu Linie** (oder **Raum zu Raum**), ist es ein **Sprung** — du überspringst genau eine weiße Taste.',
              analogy: 'Wie Lesen in Wörtern statt in Einzelbuchstaben: Du erkennst die Kontur der Melodie auf einen Blick.',
              takeaway: 'Linie ↔ Raum = Nachbartaste (Schritt) · Linie → Linie = eine Taste überspringen (Sprung).',
              check: {
                type: 'tf',
                statement: 'Geht eine Melodie von der 1. Linie (`E4`) direkt auf die 2. Linie (`G4`), überspringst du auf dem Klavier genau eine weiße Taste (`F4`).',
                answer: true,
                why: 'Genau! Linie zu Nachbarlinie ist immer eine Terz — dazwischen liegt genau eine Taste.',
              },
            },
          ],
          figures: [
            {
              caption: 'Umschaltbare Klaviatur für den Violinschlüssel (C4–G5): Vergleiche Zwischenräume (FACE) und Linien (E–G–H–D–F).',
              diagram: {
                type: 'piano',
                title: 'Violinschlüssel auf der Klaviatur (C4–G5)',
                from: 'C4',
                to: 'G5',
                highlight: [
                  { note: 'F4', label: 'F4', tone: 'primary' },
                  { note: 'A4', label: 'A4', tone: 'primary' },
                  { note: 'C5', label: 'C5', tone: 'ok' },
                  { note: 'E5', label: 'E5', tone: 'primary' },
                ],
                states: [
                  {
                    name: 'Zwischenräume (FACE)',
                    note: 'Die 4 Zwischenräume von unten nach oben: F4 – A4 – C5 – E5.',
                    highlight: [
                      { note: 'F4', label: 'F4', tone: 'primary' },
                      { note: 'A4', label: 'A4', tone: 'primary' },
                      { note: 'C5', label: 'C5', tone: 'ok' },
                      { note: 'E5', label: 'E5', tone: 'primary' },
                    ],
                  },
                  {
                    name: 'Linien (E–G–H–D–F)',
                    note: 'Die 5 Notenlinien von unten nach oben: E4 – G4 – H4 – D5 – F5.',
                    highlight: [
                      { note: 'E4', label: 'E4', tone: 'accent' },
                      { note: 'G4', label: 'G4', tone: 'warn' },
                      { note: 'H4', label: 'H4', tone: 'accent' },
                      { note: 'D5', label: 'D5', tone: 'accent' },
                      { note: 'F5', label: 'F5', tone: 'accent' },
                    ],
                  },
                  {
                    name: 'Anker C4–G4–C5–G5',
                    note: 'Vier feste Orientierungspunkte über anderthalb Oktaven.',
                    highlight: [
                      { note: 'C4', label: 'C4', tone: 'ok' },
                      { note: 'G4', label: 'G4', tone: 'warn' },
                      { note: 'C5', label: 'C5', tone: 'ok' },
                      { note: 'G5', label: 'G5', tone: 'warn' },
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Auf einen Blick: Linien-Töne und Zwischenraum-Töne wechseln sich im Notensystem streng ab.',
              diagram: {
                type: 'compare',
                title: 'Merkhilfen im Violinschlüssel',
                columns: [
                  { title: '5 Linien (unten → oben)', items: ['1. Linie: E4', '2. Linie: G4 (G-Schlüssel)', '3. Linie: H4', '4. Linie: D5 · 5. Linie: F5'] },
                  { title: '4 Räume (FACE) + Rand', items: ['Unter System: C4 (Hilfsl.) / D4', '1.–2. Raum: F4, A4', '3.–4. Raum: C5, E5', 'Über 5. Linie: G5'] },
                ],
              },
            },
          ],
          score: {
            clef: 'treble',
            time: '4/4',
            caption: 'Beethoven: „Ode an die Freude“ (Anfang) — fast nur Schritte in der 5-Finger-Lage!',
            items: [
              { notes: ['E4'], dur: 1, label: 'E' },
              { notes: ['E4'], dur: 1, label: 'E' },
              { notes: ['F4'], dur: 1, label: 'F' },
              { notes: ['G4'], dur: 1, label: 'G' },
              { notes: ['G4'], dur: 1, label: 'G' },
              { notes: ['F4'], dur: 1, label: 'F' },
              { notes: ['E4'], dur: 1, label: 'E' },
              { notes: ['D4'], dur: 1, label: 'D' },
              { notes: ['C4'], dur: 1, label: 'C' },
              { notes: ['C4'], dur: 1, label: 'C' },
              { notes: ['D4'], dur: 1, label: 'D' },
              { notes: ['E4'], dur: 1, label: 'E' },
              { notes: ['E4'], dur: 1.5, label: 'E' },
              { notes: ['D4'], dur: 0.5, label: 'D' },
              { notes: ['D4'], dur: 2, label: 'D' },
            ],
          },
          example: {
            problem: 'Lies die aufsteigende Melodie `G4 – A4 – H4 – C5` vom Blatt, ohne jede Note isoliert auswendig zu raten.',
            steps: [
              'Startnote erkennen: Sie sitzt auf der 2. Linie → das ist unser Anker **`G4`**.',
              'Die nächsten drei Noten steigen lückenlos weiter: 2. Raum (`A4`) → 3. Linie (`H4`) → 3. Raum (`C5`).',
              'Du spielst also ab `G4` einfach vier benachbarte weiße Tasten nach rechts!',
            ],
            answer: '`G4 – A4 – H4 – C5` (vier glatte Schritte nach oben).',
          },
          labs: [],
          tasks: [
            {
              type: 'music',
              afterBite: 1,
              prompt: 'Benenne diese Note im 1. Zwischenraum des Violinschlüssels.',
              music: { mode: 'name-note', note: 'F4', clef: 'treble' },
              hints: ['Denke an den ersten Buchstaben des Merkworts **F-A-C-E**.'],
              explain: 'Im 1. Zwischenraum von unten steht **`F4`**.',
            },
            {
              type: 'music',
              prompt: 'Welche Note steht im 3. Zwischenraum?',
              music: { mode: 'name-note', note: 'C5', clef: 'treble' },
              hints: ['Zähle die Zwischenräume mit **F – A – C – E** hoch!'],
              explain: 'Im 3. Zwischenraum liegt das hohe **`C5`** (eine Oktave über `C4`).',
            },
            {
              type: 'music',
              prompt: 'Lies diese hohe Note im 4. (obersten) Zwischenraum.',
              music: { mode: 'name-note', note: 'E5', clef: 'treble' },
              hints: ['Der vierte und letzte Buchstabe von **F – A – C – E**.'],
              explain: 'Im 4. Zwischenraum steht **`E5`**.',
            },
            {
              type: 'music',
              prompt: 'Vom-Blatt-Praxis: Spiele den berühmten Anfang der „Ode an die Freude“ (`E4 – E4 – F4 – G4 – G4 – F4`)!',
              music: { mode: 'play-notes', notes: ['E4', 'E4', 'F4', 'G4', 'G4', 'F4'], clef: 'treble' },
              hints: ['Starte auf der 1. Linie (`E4`) und folge den direkten Schritten hoch bis `G4` und zurück.'],
              explain: 'Stark! Du hast deine erste klassische Melodie direkt aus echten Noten gespielt.',
            },
            {
              type: 'music',
              prompt: 'Obere Lage im Violinschlüssel: Spiele diese 6-Ton-Linie vom `G4` aufwärts bis `E5`.',
              music: { mode: 'play-notes', notes: ['G4', 'A4', 'H4', 'C5', 'D5', 'E5'], clef: 'treble' },
              hints: ['Starte auf `G4` (2. Linie) und spiele 6 benachbarte weiße Tasten aufwärts.'],
              explain: '`G4 – A4 – H4 – C5 – D5 – E5` — jetzt beherrschst du das komplette Violinschlüssel-System!',
            },
            {
              type: 'order',
              prompt: 'Sortiere diese fünf Positionen im Violinschlüssel von **tief** nach **hoch**.',
              items: [
                'C4 (1. Hilfslinie unter dem System)',
                'E4 (1. Notenlinie von unten)',
                'A4 (2. Zwischenraum)',
                'D5 (4. Notenlinie)',
                'G5 (direkt über der 5. Linie)',
              ],
              hints: ['Je weiter oben eine Note im System sitzt, desto höher klingt sie (rechts auf dem Klavier).'],
              explain: 'Perfekte Reihenfolge von `C4` ganz unten bis `G5` ganz oben im Violinschlüssel!',
            },
          ],
        }),
      },

      // ---------------------------------------------------------------------
      // LEKTION 3: Notenwerte, Taktarten & Rhythmusgefühl
      // ---------------------------------------------------------------------
      {
        id: 'smm-l3',
        title: 'Notenwerte, Taktarten & Rhythmusgefühl',
        goal: 'Ganze, Halbe, Viertel, Achtel und punktierte Noten sicher auszählen, 4/4- und 3/4-Takte unterscheiden und Rhythmen präzise nachklopfen.',
        set: makeSet('smm-l3-set', now, {
          kind: 'music',
          topic: 'Notenwerte, Punktierung & Taktarten',
          intro: 'Tonhöhen sind nur die halbe Musik — erst der Rhythmus lässt eine Melodie atmen, schwingen und grooven.',
          style: 'classic',
          format: 'workshop',
          glossary: [
            { term: 'Puls / Beat', def: 'Der gleichmäßige Herzschlag eines Stücks, zu dem du mit dem Fuß wippst (gemessen in BPM = Schläge pro Minute).' },
            { term: 'Punktierung', def: 'Ein Punkt rechts neben dem Notenkopf verlängert die Note um genau die Hälfte ihres eigenen Wertes (× 1,5).' },
            { term: 'Taktart', def: 'Bruch am Zeilenanfang: oben = Anzahl Schläge pro Takt, unten = welcher Notenwert einen Schlag zählt (z. B. 4/4 oder 3/4).' },
          ],
          bites: [
            {
              title: 'Die Notenwerte-Familie: Immer halbiert',
              text: 'Notenwerte funktionieren wie ein Kuchen, den du immer wieder halbierst. Im Standard-4/4-Takt gilt:\n- **Ganze Note (`𝅝`)** = **4 Schläge** (hohler Kopf ohne Hals)\n- **Halbe Note (`𝅗𝅥`)** = **2 Schläge** (hohler Kopf + Hals)\n- **Viertelnote (`♩`)** = **1 Schlag** (ausgefüllter Kopf + Hals)\n- **Achtelnote (`♪`)** = **0,5 Schläge** (ausgefüllt + Fähnchen/Balken — zwei Achtel passen auf eine Viertel: „1-**und** 2-**und**“).',
              analogy: 'Wie Geldscheine: Eine Ganze (4 €) kannst du exakt in zwei Halbe (2 × 2 €), vier Viertel (4 × 1 €) oder acht Achtel (8 × 0,50 €) wechseln.',
              takeaway: 'Ganze = `4` · Halbe = `2` · Viertel = `1` · Achtel = `0,5` Schläge.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie viele **Achtelnoten** passen zeitlich in genau **eine Halbe Note**?',
                options: ['2 Achtel', '4 Achtel', '8 Achtel'],
                correct: 1,
                why: 'Eine Halbe dauert `2` Schläge, jede Achtel `0,5` Schläge → `2 / 0,5 = 4` Achtel!',
              },
            },
            {
              title: 'Der Verlängerungspunkt (Punktierung)',
              text: 'Steht ein kleiner **Punkt direkt rechts neben dem Notenkopf**, addiert er genau die **Hälfte des Notenwertes** dazu:\n- **Punktierte Halbe (`𝅗𝅥.`)** = `2 + 1 = 3` Schläge (füllt exakt einen ganzen 3/4-Walzertakt!)\n- **Punktierte Viertel (`♩.`)** = `1 + 0,5 = 1,5` Schläge (sehr oft gefolgt von einer Achtel `0,5` → zusammen wieder `2` glatte Schläge!).',
              pitfall: 'Ein Punkt bedeutet **nicht** immer „+0,5 Schläge“ — er addiert immer **50 % der jeweiligen Note** (bei einer Halben also +1, bei einer Viertel +0,5)!',
              takeaway: 'Punkt hinter der Note = **Wert + halber Wert (`× 1,5`)**.',
              check: {
                type: 'tf',
                statement: 'Eine punktierte Viertel (`1,5`) plus eine Achtel (`0,5`) ergeben zusammen exakt `2` Viertelschläge.',
                answer: true,
                why: 'Genau! Deshalb tritt das Paar „punktierte Viertel + Achtel“ in fast jedem Pop- und Volkslied auf.',
              },
            },
            {
              title: 'Taktarten & Groove: 4/4-Takt vs. 3/4-Walzer',
              text: 'Taktstriche gliedern Musik in gleich große Pakete. Die **Taktart** am Anfang sagt dir die Paketgröße: Im **4/4-Takt** zählst du **EINS**-zwei-drei-vier (im Rock & Pop liegt auf **2 und 4** der knackige Snare-Backbeat!). Im **3/4-Takt** zählst du **EINS**-zwei-drei — der wiegende **Walzer**! Probier beide Grooves gleich unten im Musiktheorie-Labor aus.',
              analogy: '4/4-Takt ist wie Gehen (links–rechts–links–rechts), 3/4-Takt wie Schaukeln oder Walzer tanzen (EINS–zwei–drei).',
              takeaway: 'Jeder Takt muss rechnerisch exakt auf die Taktart aufgehen — egal wie du Noten und Pausen mischst.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche Taktart passt zu einem klassischen **Walzer** (`EINS – zwei – drei`)?',
                options: ['2/4-Takt', '3/4-Takt', '4/4-Takt'],
                correct: 1,
                why: 'Drei Viertelschläge pro Takt mit betontem Schlag 1 ergeben den typischen Walzer-Schwung.',
              },
            },
          ],
          figures: [
            {
              caption: 'Vergleich aller Grund-Notenwerte in Viertelschlägen (4/4-Takt).',
              diagram: {
                type: 'bars',
                title: 'Dauer der Notenwerte (in Viertelschlägen)',
                unit: '♩',
                bars: [
                  { label: 'Ganze (𝅝)', value: 4 },
                  { label: 'Punkt. Halbe (𝅗𝅥.)', value: 3 },
                  { label: 'Halbe (𝅗𝅥)', value: 2 },
                  { label: 'Punkt. Viertel (♩.)', value: 1.5 },
                  { label: 'Viertel (♩)', value: 1 },
                  { label: 'Achtel (♪)', value: 0.5 },
                ],
              },
            },
          ],
          score: {
            clef: 'treble',
            time: '4/4',
            caption: 'Alle Notenwerte im 4/4-Takt: Takt 1 (Halbe + 2 Viertel), Takt 2 (Achtel + Viertel + punkt. Viertel + Achtel), Takt 3 (Ganze).',
            items: [
              { notes: ['C4'], dur: 2, label: 'Halbe (2)' },
              { notes: ['E4'], dur: 1, label: 'Viertel' },
              { notes: ['G4'], dur: 1, label: 'Viertel' },
              { notes: ['G4'], dur: 0.5, label: 'Achtel' },
              { notes: ['F4'], dur: 0.5, label: 'Achtel' },
              { notes: ['E4'], dur: 1, label: 'Viertel' },
              { notes: ['D4'], dur: 1.5, label: 'Pkt. ♩' },
              { notes: ['E4'], dur: 0.5, label: '♪' },
              { notes: ['C4'], dur: 4, label: 'Ganze (4)' },
            ],
          },
          example: {
            problem: 'Prüfe, ob ein **4/4-Takt** mit `1 Halbe + 1 punktierte Viertel + 1 Achtel` vollständig gefüllt ist.',
            steps: [
              'Halbe Note = `2` Schläge.',
              'Punktierte Viertel = `1 + 0,5 = 1,5` Schläge.',
              'Achtelnote = `0,5` Schläge.',
              'Summe: `2 + 1,5 + 0,5 = 4` Schläge — passt exakt in einen 4/4-Takt!',
            ],
            answer: 'Ja, exakt `4` Viertelschläge!',
          },
          labs: [
            {
              type: 'musicLab',
              mode: 'rhythm',
              ask: 'Starte im Groove-Labor erst den 4/4-Rock-Backbeat und wechsle dann auf „Walzer (3/4)“ — höre und spüre den Unterschied zwischen 4er- und 3er-Takt!',
            },
          ],
          tasks: [
            {
              type: 'music',
              afterBite: 0,
              prompt: 'Finde deinen inneren Puls: Hör die 4 Einzähl-Klicks an und klopfe dann **vier gleichmäßige Viertelschläge** nach (`1 – 2 – 3 – 4`).',
              music: { mode: 'rhythm', beats: [1, 1, 1, 1], tempo: 84 },
              hints: ['Klopfe im selben gleichmäßigen Tempo weiter, das dir die 4 Einzähl-Klicks vorgeben (Leertaste oder Button).'],
              explain: 'Stabiler Viertelpuls! Gleichmäßiges Zählen ist das Fundament für alles Weitere.',
            },
            {
              type: 'music',
              prompt: 'Halbe & Viertel mischen: Klopfe **Halbe – Viertel – Viertel – Halbe** (`lang – kurz – kurz – lang`).',
              music: { mode: 'rhythm', beats: [2, 1, 1, 2], tempo: 84 },
              hints: ['Zähle laut mit: **1**–(2) – **3** – **4** – **1**! Nach dem ersten Schlag wartest du doppelt so lang.'],
              explain: 'Klasse! Du hörst und fühlst jetzt klar das 2:1-Verhältnis zwischen Halber und Viertel.',
            },
            {
              type: 'music',
              prompt: 'Jetzt mit Achteln: Klopfe **Viertel – zwei Achtel – Viertel – Viertel** (`1 – 2-und – 3 – 4`).',
              music: { mode: 'rhythm', beats: [1, 0.5, 0.5, 1, 1], tempo: 78 },
              hints: ['Sprich beim Klopfen leise mit: „Eins – Zwei-und – Drei – Vier“.'],
              explain: 'Super getimt! Die beiden Achtel auf „2-und“ teilen genau einen Viertelschlag in zwei gleiche Hälften.',
            },
            {
              type: 'calc',
              problem: 'Wie viele **Viertelschläge** dauert eine **punktierte Halbe Note** (`𝅗𝅥.`)?',
              answer: { type: 'number', value: '3', tolerance: 0 },
              hints: ['Eine Halbe dauert `2` Schläge; der Punkt addiert die Hälfte (`+1`).'],
              steps: ['`2 + (2 / 2) = 2 + 1 = 3` Schläge.'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die beiden Grundregeln zu Taktart und Punktierung.',
              text: 'Im {{1}}-Takt passen genau drei Viertelschläge in jeden Takt, und eine {{2}} dauert immer `1,5` Schläge.',
              gaps: [['3/4'], ['punktierte Viertel', 'punktierte Viertelnote']],
              distractors: ['4/4', 'Halbe Note'],
              hints: ['Walzer-Taktart = `3/4`; `1 + 0,5 = 1,5` Schläge.'],
              explain: 'Im `3/4`-Takt hat jeder Takt drei Schläge, und eine punktierte Viertel dauert `1,5` Schläge.',
            },
          ],
        }),
      },
    ],
    test: makeSet('smm-st1-test', now, {
      kind: 'music',
      topic: 'Stufentest 1: Klaviatur, Violinschlüssel & Rhythmus',
      intro: 'Zeige, dass du Noten im Violinschlüssel lesen, kleine Melodien spielen und Rhythmen sicher halten kannst.',
      labs: [],
      tasks: [
        {
          type: 'music',
          prompt: 'Benenne diese Note im 2. Zwischenraum des Violinschlüssels.',
          music: { mode: 'name-note', note: 'A4', clef: 'treble' },
          hints: ['F – **A** – C – E!'],
          explain: 'Im 2. Zwischenraum liegt **`A4`**.',
        },
        {
          type: 'music',
          prompt: 'Benenne diese Note auf der 4. Linie des Violinschlüssels.',
          music: { mode: 'name-note', note: 'D5', clef: 'treble' },
          hints: ['Linien von unten: E – G – H – **D** – F (oder direkt über dem 3. Raum `C5`).'],
          explain: 'Auf der 4. Linie steht **`D5`**.',
        },
        {
          type: 'music',
          prompt: 'Spiele diese 5-Ton-Melodie sauber vom Blatt (`C4 – D4 – E4 – G4 – E4`).',
          music: { mode: 'play-notes', notes: ['C4', 'D4', 'E4', 'G4', 'E4'], clef: 'treble' },
          hints: ['Starte auf `C4` (Hilfslinie), gehe schrittweise bis `E4`, springe zu `G4` und wieder zurück zu `E4`.'],
          explain: '`C4 – D4 – E4 – G4 – E4` — sauber gelesen und gespielt!',
        },
        {
          type: 'music',
          prompt: 'Klopfe diesen Rhythmus präzise nach: **Viertel – Viertel – Halbe – Viertel** (`1 – 2 – 3(4) – 1`).',
          music: { mode: 'rhythm', beats: [1, 1, 2, 1], tempo: 84 },
          hints: ['Die ersten beiden Abstände sind gleich kurz (Viertel), der dritte Abstand ist doppelt so lang (Halbe).'],
          explain: 'Stabiles Rhythmusgefühl — du hast Halbe und Viertel exakt getrennt!',
        },
        {
          type: 'calc',
          problem: 'In einem **4/4-Takt** stehen bereits eine punktierte Viertel (`1,5`) und eine Achtel (`0,5`). Wie viele Viertelschläge fehlen noch bis zum Taktstrich?',
          answer: { type: 'number', value: '2', tolerance: 0 },
          hints: ['Addiere erst `1,5 + 0,5 = 2` und ziehe von `4` ab.'],
          steps: ['`4 - (1,5 + 0,5) = 4 - 2 = 2` Schläge (z. B. eine Halbe Note).'],
        },
      ],
    }),
    challenge: {
      id: 'smm-ch-1',
      tool: 'math',
      mode: 'mission',
      domain: 'music',
      title: 'Praxis-Mission: Blattspiel- & Rhythmus-Check',
      goal: 'Prüfe deine Sicherheit bei Klaviatur-Ankern, Violinschlüssel-Noten und Takt-Rechnung in drei kurzen Praxisfragen.',
      instructions: 'Beantworte alle drei Praxisfragen ohne Spickzettel und hake anschließend deine Übe-Checkliste ab.',
      linkTab: 'sounds',
      questions: [
        {
          prompt: 'Welche weiße Taste liegt auf jeder Klaviatur direkt **rechts neben einer 2er-Gruppe** schwarzer Tasten?',
          options: ['C', 'D', 'E', 'F'],
          correct: 2,
          explain: 'Links neben der 2er-Gruppe liegt `C`, dazwischen `D`, und direkt **rechts neben der 2er-Gruppe** liegt **`E`**!',
        },
        {
          prompt: 'Im Violinschlüssel springt eine Melodie vom 2. Zwischenraum (`A4`) direkt in den 3. Zwischenraum. Welcher Ton ist das?',
          options: ['H4', 'C5', 'D5', 'E5'],
          correct: 1,
          explain: 'Die vier Zwischenräume sind **F – A – C – E** → über `A4` liegt im 3. Zwischenraum **`C5`**.',
        },
        {
          prompt: 'Wie viele Achtelnoten passen insgesamt in einen kompletten **3/4-Takt**?',
          answer: '6',
          tolerance: 0,
          unit: 'Achtel',
          explain: 'Jede der 3 Viertelnoten teilt sich in 2 Achtel → `3 × 2 = 6` Achtelnoten pro 3/4-Takt.',
        },
      ],
      checklist: [
        'Ohne hinzuschauen erst eine 2er-Gruppe ertastet und direkt links davon `C4` gefunden',
        'Die vier Zwischenräume `F – A – C – E` und die fünf Linien `E – G – H – D – F` sicher aus dem Kopf genannt',
        'Im 4/4-Takt laut „1-und 2-und 3-und 4-und“ gezählt und dazu gleichmäßig geklopft',
      ],
    },
  };

  // =========================================================================
  // STUFE 2: Vorzeichen, Bassschlüssel & Intervalle
  // =========================================================================
  const s2: Stage = {
    id: 'smm-st2',
    name: 'Stufe 2: Vorzeichen, Bassschlüssel & Intervalle',
    goal: 'Schwarze Tasten mit Kreuz und Be sicher lesen, die linke Hand im Bassschlüssel spielen und alle Grundintervalle nach Gehör und Halbtönen erkennen.',
    sheet: `# Klavier & Musiktheorie · Stufe 2 – Spickzettel

- **Halbtonschritt (HT):** Allernächste Taste (weiß ↔ schwarz oder weiß ↔ weiß) · **Natürliche HT ohne schwarze Taste:** **\`E–F\`** und **\`H–C\`**
- **Versetzungszeichen:** **\`♯\` (Kreuz)** = +1 HT (Endung *-is*: \`Cis, Dis, Fis, Gis, Ais\`) · **\`♭\` (Be)** = −1 HT (Endung *-es*: \`Des, Es, Ges, As\`, **Sonderfall: \`H♭ = B\`!**) · **\`♮\`** löst auf
- **Enharmonische Verwechslung:** Gleiche Taste, zwei Namen (\`Cis = Des\`, \`Fis = Ges\`, \`Gis = As\`)
- **Bassschlüssel (F-Schlüssel \`𝄢\`):** Die zwei Punkte umschließen die **4. Linie = \`F3\`** · **Linien:** \`G2 – H2 – D3 – F3 – A3\` · **Zwischenräume:** \`A2 – C3 – E3 – G3\` (*Alle Clowns Essen Gurken*) · 1. Hilfslinie oben = **\`C4\`**
- **Intervalle (Halbtöne):** kl. Sekunde \`1\` · gr. Sekunde \`2\` · kl. Terz \`3\` · gr. Terz \`4\` · reine Quarte \`5\` · Tritonus \`6\` · reine Quinte \`7\` · kl. Sexte \`8\` · gr. Sexte \`9\` · kl. Septime \`10\` · gr. Septime \`11\` · Oktave \`12\``,
    lessons: [
      // ---------------------------------------------------------------------
      // LEKTION 4: Schwarze Tasten, Kreuz (#), Be (b) & Halbtonschritte
      // ---------------------------------------------------------------------
      {
        id: 'smm-l4',
        title: 'Schwarze Tasten, Kreuz (#), Be (b) & Halbtonschritte',
        goal: 'Halb- und Ganztonschritte sicher zählen, alle schwarzen Tasten mit Kreuz (#) und Be (♭) benennen und den deutschen Sonderfall „B“ beherrschen.',
        set: makeSet('smm-l4-set', now, {
          kind: 'music',
          topic: 'Halbtöne, Kreuze (#), Bes (♭) & Enharmonik',
          intro: 'Jetzt schaltest du die schwarzen Tasten frei — damit öffnet sich die gesamte Farbwelt von Film-, Pop- und Jazzmusik.',
          style: 'classic',
          format: 'deepdive',
          glossary: [
            { term: 'Halbtonschritt (HT)', def: 'Kleinster Abstand am Klavier: direkt zur allernächsten Taste (12 HT = 1 Oktave).' },
            { term: 'Kreuz (♯) / Be (♭)', def: '♯ erhöht eine Note um 1 Halbton (-is), ♭ erniedrigt sie um 1 Halbton (-es / B).' },
            { term: 'Enharmonische Verwechslung', def: 'Zwei verschiedene Notennamen für exakt dieselbe Klaviertaste, z. B. Fis und Ges.' },
          ],
          bites: [
            {
              title: 'Halbtonschritt vs. Ganztonschritt',
              text: 'Ein **Halbtonschritt (HT)** ist der Weg zur **allernächsten Taste** — ohne irgendeine Taste dazwischen. Ein **Ganztonschritt (GT)** besteht aus **2 Halbtonschritten** (es liegt genau eine Taste dazwischen). Schau genau auf `E–F` und `H–C`: Weil dort keine schwarze Taste liegt, sind **E–F** und **H–C** von Natur aus **Halbtonschritte**!',
              analogy: 'Wie eine Treppe mit 12 gleich hohen Stufen pro Stockwerk: Manche Stufen sind weiß, manche schwarz — aber jeder einzelne Schritt ist gleich groß (1 HT).',
              contrast: {
                myth: 'Jede weiße Taste ist genau einen Ganzton von ihrer weißen Nachbartaste entfernt.',
                reality: 'Zwischen **E–F** und **H–C** liegt keine schwarze Taste — das sind nur **Halbtonschritte**!',
                why: 'Genau diese zwei Lücken erzeugen das 2er/3er-Muster auf der Klaviatur und prägen unsere Tonleitern.',
              },
              takeaway: 'Natürliche Halbtonschritte (ohne schwarze Taste): **E–F** und **H–C**.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie viele Halbtonschritte liegen zwischen `E4` und `F4`?',
                options: ['1 Halbtonschritt', '2 Halbtonschritte (Ganzton)', '3 Halbtonschritte'],
                correct: 0,
                why: 'Zwischen `E` und `F` liegt keine schwarze Taste — sie sind direkte Nachbarn (1 HT).',
              },
            },
            {
              title: 'Kreuz (♯) hoch, Be (♭) runter — und der deutsche Sonderfall B',
              text: 'Ein **Kreuz (`♯`)** vor einer Note schiebt sie **1 Halbton nach rechts** (Endung `-is`: `Cis, Dis, Fis, Gis, Ais`). Ein **Be (`♭`)** schiebt sie **1 Halbton nach links** (Endung `-es`, bei E und A kurz `-s`: `Des, Es, Ges, As`). Ein **Auflösungszeichen (`♮`)** setzt den Ton wieder auf die weiße Taste zurück.',
              pitfall: 'Der wichtigste Stolperstein im Deutschen: Das um einen Halbton erniedrigte `H` heißt **nicht** „Hes“, sondern **B** (`H♭ = B`)! International steht *B* für unser `H` und *Bb* für unser `B`.',
              takeaway: '`♯` = 1 Taste nach rechts (`-is`) · `♭` = 1 Taste nach links (`-es`, aber `H♭ = B`)!',
              check: {
                type: 'choice',
                q: 'Wie heißt das um einen Halbton erniedrigte **`H`** in der deutschen Musiktheorie?',
                options: ['His', 'Hes', 'B'],
                correct: 2,
                why: 'Im Deutschen heißt `H` mit `♭` immer **B** (die oberste Taste der 3er-Gruppe)!',
              },
            },
            {
              title: 'Enharmonische Verwechslung: Zwei Namen für eine Taste',
              text: 'Jede schwarze Taste hat **zwei gängige Namen**: Die Taste zwischen `C` und `D` heißt von unten `Cis` (`C♯`), von oben `Des` (`D♭`). Die Taste zwischen `F` und `G` heißt `Fis` (`F♯`) oder `Ges` (`G♭`). Sie klingen auf dem Klavier exakt gleich — aber im Notenbild bestimmt das Vorzeichen, welcher Name gemeint ist!',
              analogy: 'Wie „halb drei“ und „14:30 Uhr“ — exakt derselbe Zeitpunkt, je nach Zusammenhang anders geschrieben.',
              takeaway: 'Ein `♯` zählt immer vom tieferen Stammton hoch, ein `♭` vom höheren Stammton runter.',
              check: {
                type: 'tf',
                statement: '`Gis4` und `As4` liegen auf exakt derselben schwarzen Taste (in der Mitte der 3er-Gruppe).',
                answer: true,
                why: 'Richtig! 1 HT über `G` (`Gis`) ist dieselbe Taste wie 1 HT unter `A` (`As`).',
              },
            },
          ],
          figures: [
            {
              caption: 'Klicke oben durch alle drei Ansichten und höre, wie Kreuze (#) und Bes (♭) auf denselben schwarzen Tasten landen!',
              diagram: {
                type: 'piano',
                title: 'Schwarze Tasten: Kreuze (#), Bes (♭) & Halbtöne',
                from: 'C4',
                to: 'E5',
                highlight: [
                  { note: 'Cis4', label: 'Cis', tone: 'warn' },
                  { note: 'Dis4', label: 'Dis', tone: 'warn' },
                  { note: 'Fis4', label: 'Fis', tone: 'warn' },
                  { note: 'Gis4', label: 'Gis', tone: 'warn' },
                  { note: 'Ais4', label: 'Ais', tone: 'warn' },
                ],
                states: [
                  {
                    name: 'Kreuze (♯): +1 HT',
                    note: 'Jedes Kreuz erhöht den Stammton um 1 Taste nach rechts: Cis, Dis, Fis, Gis, Ais.',
                    highlight: [
                      { note: 'Cis4', label: 'Cis', tone: 'warn' },
                      { note: 'Dis4', label: 'Dis', tone: 'warn' },
                      { note: 'Fis4', label: 'Fis', tone: 'warn' },
                      { note: 'Gis4', label: 'Gis', tone: 'warn' },
                      { note: 'Ais4', label: 'Ais', tone: 'warn' },
                    ],
                  },
                  {
                    name: 'Bes (♭): −1 HT',
                    note: 'Jedes Be erniedrigt um 1 Taste nach links: Des, Es, Ges, As und B (= H♭)!',
                    highlight: [
                      { note: 'Des4', label: 'Des', tone: 'accent' },
                      { note: 'Es4', label: 'Es', tone: 'accent' },
                      { note: 'Ges4', label: 'Ges', tone: 'accent' },
                      { note: 'As4', label: 'As', tone: 'accent' },
                      { note: 'B4', label: 'B', tone: 'accent' },
                    ],
                  },
                  {
                    name: 'Natürliche Halbtöne',
                    note: 'E–F und H–C sind direkte Halbtonschritte ohne schwarze Taste dazwischen.',
                    highlight: [
                      { note: 'E4', label: 'E', tone: 'ok' },
                      { note: 'F4', label: 'F', tone: 'ok' },
                      { note: 'H4', label: 'H', tone: 'primary' },
                      { note: 'C5', label: 'C', tone: 'primary' },
                    ],
                  },
                ],
              },
            },
          ],
          score: {
            clef: 'treble',
            time: '4/4',
            caption: 'Hörbeispiel mit Vorzeichen: Achte auf den spannungsvollen Halbton-Rutsch von F→Fis→G und E→Es→D.',
            items: [
              { notes: ['F4'], dur: 1, label: 'F' },
              { notes: ['Fis4'], dur: 1, label: 'Fis' },
              { notes: ['G4'], dur: 1, label: 'G' },
              { notes: ['As4'], dur: 1, label: 'As' },
              { notes: ['G4'], dur: 1, label: 'G' },
              { notes: ['E4'], dur: 1, label: 'E' },
              { notes: ['Es4'], dur: 1, label: 'Es' },
              { notes: ['D4'], dur: 1, label: 'D' },
            ],
          },
          example: {
            problem: 'Bestimme beide Namen der mittleren schwarzen Taste in der 3er-Gruppe (zwischen `G` und `A`).',
            steps: [
              'Von der tieferen weißen Taste `G` aus 1 Halbton nach rechts → **`Gis`** (`G♯`).',
              'Von der höheren weißen Taste `A` aus 1 Halbton nach links → **`As`** (`A♭`).',
            ],
            answer: '`Gis` und `As` (enharmonisch gleich).',
          },
          labs: [],
          tasks: [
            {
              type: 'music',
              afterBite: 1,
              prompt: 'Lies diese Note mit Kreuz im 1. Zwischenraum und gib ihren exakten Namen ein (oder tippe `F` + `♯`).',
              music: { mode: 'name-note', note: 'Fis4', clef: 'treble' },
              hints: ['1. Zwischenraum = `F`; ein Kreuz hängt `-is` an.'],
              explain: '`F4` mit Kreuz heißt **`Fis`** — die linke schwarze Taste der 3er-Gruppe.',
            },
            {
              type: 'music',
              prompt: 'Lies diese Note mit Be auf der 1. Notenlinie.',
              music: { mode: 'name-note', note: 'Es4', clef: 'treble' },
              hints: ['1. Linie = `E`; mit `♭` wird daraus `Es` (nur ein `s`!).'],
              explain: '`E4` mit Be heißt **`Es`** — die rechte schwarze Taste der 2er-Gruppe.',
            },
            {
              type: 'music',
              prompt: 'Achtung deutscher Sonderfall: Wie heißt diese Note mit `♭` auf der 3. Linie?',
              music: { mode: 'name-note', note: 'B4', clef: 'treble' },
              hints: ['3. Linie = `H`; ein erniedrigtes `H` hat im Deutschen einen eigenen Buchstaben!'],
              explain: '`H` mit `♭` heißt im Deutschen immer **`B`**!',
            },
            {
              type: 'music',
              prompt: 'Chromatische Linie: Spiele `C4 – Cis4 – D4 – Es4 – E4` in 5 winzigen Halbtonschritten aufwärts!',
              music: { mode: 'play-notes', notes: ['C4', 'Cis4', 'D4', 'Es4', 'E4'], clef: 'treble' },
              hints: ['Spiele von `C4` aus jede einzelne Taste (weiß, schwarz, weiß, schwarz, weiß) bis `E4`.'],
              explain: 'Exakt 4 Halbtonschritte nacheinander — so klingt eine chromatische Passage!',
            },
            {
              type: 'music',
              prompt: 'Vorzeichen sicher treffen: Spiele `F4 – Fis4 – G4 – A4 – B4` (denke an `B = H♭`)!',
              music: { mode: 'play-notes', notes: ['F4', 'Fis4', 'G4', 'A4', 'B4'], clef: 'treble' },
              hints: ['`Fis4` ist die linke schwarze Taste der 3er-Gruppe, `B4` die rechte schwarze Taste der 3er-Gruppe!'],
              explain: 'Stark gespielt! Du triffst schwarze Tasten jetzt sowohl mit `♯` als auch mit `♭`.',
            },
            {
              type: 'spotError',
              prompt: 'Welcher Denkfehler steckt in dieser Aussage über Halbtonschritte?',
              steps: [
                'Von C nach D sind es 2 Halbtonschritte, weil Cis dazwischen liegt.',
                'Von D nach E sind es ebenfalls 2 Halbtonschritte (Dis liegt dazwischen).',
                'Also sind es auch von E nach F genau 2 Halbtonschritte, über die schwarze Taste Eis.',
                'Insgesamt besteht eine Oktave aus 12 Halbtonschritten.',
              ],
              errorIndex: 2,
              fixes: [
                'Zwischen **E und F** gibt es **keine** schwarze Taste — das ist ein natürlicher Halbtonschritt (1 HT)!',
                'Eine Oktave hat 14 Halbtonschritte.',
                'Zwischen C und D liegt keine schwarze Taste.',
              ],
              correctFix: 0,
              hints: ['Schau dir die Klaviatur zwischen `E` und `F` an!'],
              explain: 'Genau wegen der zwei weißen Halbtonpaare `E–F` und `H–C` hat eine Oktave 7 weiße + 5 schwarze = 12 Tasten.',
            },
          ],
        }),
      },

      // ---------------------------------------------------------------------
      // LEKTION 5: Bassschlüssel & beide Hände koordinieren
      // ---------------------------------------------------------------------
      {
        id: 'smm-l5',
        title: 'Bassschlüssel & beide Hände koordinieren',
        goal: 'Noten im Bassschlüssel (F-Schlüssel) sicher benennen, linke-Hand-Basslinien spielen und das Zusammenspiel beider Hände verstehen.',
        set: makeSet('smm-l5-set', now, {
          kind: 'music',
          topic: 'Bassschlüssel (F-Schlüssel) & linke Hand',
          intro: 'Erst mit der linken Hand klingt das Klavier wie ein ganzes Orchester — und der Bassschlüssel ist mit zwei Merkhilfen in 3 Minuten geknackt.',
          style: 'classic',
          format: 'workshop',
          glossary: [
            { term: 'Bassschlüssel (F-Schlüssel)', def: 'Notenschlüssel für tiefe Töne (linke Hand); die zwei Punkte umschließen die 4. Linie = F3.' },
            { term: 'Großes System (Klaviernoten)', def: 'Violinschlüssel (oben, rechte Hand) und Bassschlüssel (unten, linke Hand) verbunden durch eine Klammer; das mittlere C4 liegt genau dazwischen.' },
            { term: 'Grundton-Bass', def: 'Die linke Hand spielt den tiefsten Ton (Grundton) jedes Akkords und gibt der Musik Fundament.' },
          ],
          bites: [
            {
              title: 'Der Bassschlüssel (F-Schlüssel): Die zwei Punkte zeigen auf F3',
              text: 'Tiefe Töne der linken Hand würden im Violinschlüssel unlesbar viele Hilfslinien brauchen. Darum nutzt die linke Hand den **Bassschlüssel (`𝄢`)**: Er heißt auch **F-Schlüssel**, weil seine beiden Punkte rechts exakt die **4. Linie von unten = `F3`** (das F unter dem mittleren `C4`) einrahmen!',
              analogy: 'Wie ein Zielfernrohr mit zwei Punkten: Genau dazwischen verläuft die `F3`-Linie.',
              takeaway: '4. Linie im Bassschlüssel = **`F3`** · 1. Hilfslinie *über* dem System = mittleres **`C4`**.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher Ton liegt im Bassschlüssel auf der **4. Linie von unten** (genau zwischen den beiden Punkten)?',
                options: ['G2', 'C3', 'F3'],
                correct: 2,
                why: 'Genau deshalb heißt der Bassschlüssel auch **F-Schlüssel**!',
              },
            },
            {
              title: 'Zwischenräume & Linien im Bass blitzschnell merken',
              text: 'Auch im Bassschlüssel genügen zwei kurze Sprüche (immer von **unten nach oben**):\n- **4 Zwischenräume:** **A2 – C3 – E3 – G3** („**A**lle **C**lowns **E**ssen **G**urken“)\n- **5 Linien:** **G2 – H2 – D3 – F3 – A3** („**G**ute **H**ausfrauen **D**enken **F**ür **A**lle“)\nAchtung: Im Vergleich zum Violinschlüssel sitzen alle Tonnamen im Bass einfach **eine Linie/einen Raum höher** (z. B. `G` auf der 1. statt 2. Linie)!',
              pitfall: 'Lies im Bassschlüssel nicht versehentlich mit „FACE“! Im 1. Zwischenraum steht hier **`A2`** (nicht F4), und im 2. Zwischenraum **`C3`**!',
              takeaway: 'Bass-Zwischenräume: **A – C – E – G** · Bass-Linien: **G – H – D – F – A**.',
              check: {
                type: 'choice',
                q: 'Welcher Ton steht im **2. Zwischenraum** des Bassschlüssels?',
                options: ['A2', 'C3', 'E3'],
                correct: 1,
                why: '**A**lle (1.) **C**lowns (2.) Essen (3.) Gurken (4.) → im 2. Zwischenraum liegt das wichtige **`C3`**!',
              },
            },
            {
              title: 'Beide Hände koordinieren ohne Knoten im Kopf',
              text: 'In Klaviernoten stehen Violinschlüssel (oben) und Bassschlüssel (unten) direkt untereinander — **genau in der Mitte dazwischen** liegt das gemeinsame `C4`! Zum Üben beider Hände gilt eine goldene Regel: **Erst jede Hand kurz einzeln**, dann extrem langsam zusammen und gezielt auf die **gemeinsamen Treffpunkte** (meist Schlag 1 und 3) achten.',
              analogy: 'Wie Fahrradfahren oder Schlagzeug: Dein Gehirn lernt nicht zwei getrennte Abläufe, sondern ein gemeinsames Muster aus „Zusammen – Rechts – Links – Zusammen“.',
              takeaway: 'Die linke Hand liefert ruhige Bass-Anker (`C3 – G2 – A2 – F2`), die rechte singt die Melodie.',
              check: {
                type: 'tf',
                statement: 'Das mittlere `C4` liegt auf der 1. Hilfslinie **unter** dem Violinschlüssel UND auf der 1. Hilfslinie **über** dem Bassschlüssel.',
                answer: true,
                why: 'Genau! `C4` ist die unsichtbare Brücke genau in der Mitte zwischen beiden Notensystemen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Bass-Klaviatur (C2–C4): Klicke durch Anker, Zwischenräume (A–C–E–G) und Linien (G–H–D–F–A) und höre den warmen Bassklang!',
              diagram: {
                type: 'piano',
                title: 'Der Bassschlüssel auf der Klaviatur (C2–C4)',
                from: 'C2',
                to: 'C4',
                highlight: [
                  { note: 'G2', label: 'G2', tone: 'warn' },
                  { note: 'C3', label: 'C3', tone: 'primary' },
                  { note: 'F3', label: 'F3', tone: 'accent' },
                  { note: 'C4', label: 'C4', tone: 'ok' },
                ],
                states: [
                  {
                    name: 'Bass-Anker',
                    note: 'G2 (1. Linie), C3 (2. Raum), F3 (4. Linie / F-Schlüssel) und C4 (1. Hilfslinie oben).',
                    highlight: [
                      { note: 'G2', label: 'G2', tone: 'warn' },
                      { note: 'C3', label: 'C3', tone: 'primary' },
                      { note: 'F3', label: 'F3', tone: 'accent' },
                      { note: 'C4', label: 'C4', tone: 'ok' },
                    ],
                  },
                  {
                    name: 'Räume: A–C–E–G',
                    note: 'Alle Clowns Essen Gurken: A2 – C3 – E3 – G3.',
                    highlight: [
                      { note: 'A2', label: 'A2', tone: 'primary' },
                      { note: 'C3', label: 'C3', tone: 'primary' },
                      { note: 'E3', label: 'E3', tone: 'primary' },
                      { note: 'G3', label: 'G3', tone: 'primary' },
                    ],
                  },
                  {
                    name: 'Linien: G–H–D–F–A',
                    note: 'Die 5 Basslinien von unten nach oben: G2 – H2 – D3 – F3 – A3.',
                    highlight: [
                      { note: 'G2', label: 'G2', tone: 'warn' },
                      { note: 'H2', label: 'H2', tone: 'warn' },
                      { note: 'D3', label: 'D3', tone: 'warn' },
                      { note: 'F3', label: 'F3', tone: 'accent' },
                      { note: 'A3', label: 'A3', tone: 'warn' },
                    ],
                  },
                ],
              },
            },
          ],
          score: {
            clef: 'bass',
            time: '4/4',
            caption: 'Typische linke-Hand-Basslinie im Bassschlüssel: Erst ruhige Pop-Grundtöne (C–G–A–F), dann aufsteigender C-Dreiklang bis zum mittleren C4.',
            items: [
              { notes: ['C3'], dur: 2, label: 'C3' },
              { notes: ['G2'], dur: 2, label: 'G2' },
              { notes: ['A2'], dur: 2, label: 'A2' },
              { notes: ['F2'], dur: 2, label: 'F2' },
              { notes: ['C3'], dur: 1, label: 'C3' },
              { notes: ['E3'], dur: 1, label: 'E3' },
              { notes: ['G3'], dur: 1, label: 'G3' },
              { notes: ['C4'], dur: 1, label: 'C4' },
            ],
          },
          example: {
            problem: 'Bestimme die Note auf der **2. Linie von unten** im Bassschlüssel.',
            steps: [
              'Anker 1. Linie ist `G2` (Linien-Merkspruch: **G**ute **H**ausfrauen **D**enken **F**ür **A**lle).',
              'Die 2. Linie von unten ist demnach **`H2`**.',
              'Gegenprobe über Zwischenräume (`A2` im 1. Raum → eins höher auf der 2. Linie = **`H2`**).',
            ],
            answer: '`H2`',
          },
          labs: [],
          tasks: [
            {
              type: 'music',
              afterBite: 0,
              prompt: 'Benenne diese Anker-Note auf der 4. Linie des Bassschlüssels.',
              music: { mode: 'name-note', note: 'F3', clef: 'bass' },
              hints: ['Sie liegt direkt zwischen den beiden Punkten des F-Schlüssels!'],
              explain: 'Auf der 4. Linie im Bassschlüssel steht **`F3`**.',
            },
            {
              type: 'music',
              prompt: 'Benenne diese wichtige Bass-Note im 2. Zwischenraum.',
              music: { mode: 'name-note', note: 'C3', clef: 'bass' },
              hints: ['**A**lle **C**lowns **E**ssen **G**urken — 2. Zwischenraum!'],
              explain: 'Im 2. Zwischenraum des Bassschlüssels liegt das kleine **`C3`** — dein häufigster linker Grundton.',
            },
            {
              type: 'music',
              prompt: 'Welche Note steht im 1. (untersten) Zwischenraum des Bassschlüssels?',
              music: { mode: 'name-note', note: 'A2', clef: 'bass' },
              hints: ['Der erste Buchstabe von **A**lle **C**lowns **E**ssen **G**urken!'],
              explain: 'Im 1. Zwischenraum steht **`A2`**.',
            },
            {
              type: 'music',
              prompt: 'Linke Hand am Start: Spiele die 5-Finger-Lage im Bassschlüssel (`C3 – D3 – E3 – F3 – G3`).',
              music: { mode: 'play-notes', notes: ['C3', 'D3', 'E3', 'F3', 'G3'], clef: 'bass' },
              hints: ['Starte auf `C3` (2. Zwischenraum, kleiner Finger links) und gehe 5 weiße Tasten nach rechts bis `G3`.'],
              explain: 'Flüssig gespielt! `C3 – D3 – E3 – F3 – G3` ist die Grundposition deiner linken Hand.',
            },
            {
              type: 'music',
              prompt: 'Pop-Basslinie vom Blatt: Spiele `C3 – G2 – A2 – F2` im Bassschlüssel (das Fundament von hunderten Songs)!',
              music: { mode: 'play-notes', notes: ['C3', 'G2', 'A2', 'F2'], clef: 'bass' },
              hints: ['Starte bei `C3`, springe tiefer auf `G2` (1. Linie), eins hoch auf `A2` (1. Raum) und runter auf `F2` (unter der 1. Linie).'],
              explain: 'Mega! Das war bereits die komplette Basslinie der 4 magischen Pop-Akkorde (`I – V – vi – IV`).',
            },
            {
              type: 'classify',
              prompt: 'Ordne die Bassschlüssel-Noten danach, ob sie auf einer **Linie** oder in einem **Zwischenraum** liegen.',
              groups: ['Auf einer Bass-Linie (G–H–D–F–A)', 'Im Bass-Zwischenraum (A–C–E–G)'],
              items: [
                { text: 'F3 (4. Linie)', group: 0 },
                { text: 'C3 (2. Raum)', group: 1 },
                { text: 'G2 (1. Linie)', group: 0 },
                { text: 'E3 (3. Raum)', group: 1 },
                { text: 'D3 (3. Linie)', group: 0 },
                { text: 'G3 (4. Raum)', group: 1 },
              ],
              hints: ['Linien: G–H–D–F–A · Zwischenräume: A–C–E–G!'],
              explain: 'Perfekt zugeordnet — damit liest du den Bassschlüssel so sicher wie den Violinschlüssel.',
            },
          ],
        }),
      },

      // ---------------------------------------------------------------------
      // LEKTION 6: Intervalle sehen, hören & spielen
      // ---------------------------------------------------------------------
      {
        id: 'smm-l6',
        title: 'Intervalle sehen, hören & spielen',
        goal: 'Alle Intervalle von der Sekunde bis zur Oktave mit Eselsbrücken heraushören, in Halbtonschritten bestimmen und gezielt auf der Klaviatur spielen.',
        set: makeSet('smm-l6-set', now, {
          kind: 'music',
          topic: 'Intervalle & Gehörbildung',
          intro: 'Gehörbildung ist kein angeborenes Talent — dein Gehirn kennt fast jedes Intervall längst aus berühmten Filmen und Liedern!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Gehör-Detektiv im Einsatz',
            role: 'Sound-Profiler:in',
            setting: 'Ein Tonstudio ohne Notenblätter — nur dein Gehör zählt',
            goal: 'Intervalle allein am Klang und über Halbtonschritte zweifelsfrei identifizieren',
          },
          glossary: [
            { term: 'Intervall', def: 'Tonhöhenabstand zwischen zwei Tönen — nacheinander (melodisch) oder gleichzeitig (harmonisch).' },
            { term: 'Reine Intervalle', def: 'Prime (0), Quarte (5), Quinte (7) und Oktave (12) — sie gibt es nicht in „groß/klein“, sondern „rein“.' },
            { term: 'Tritonus', def: 'Abstand von 6 Halbtonschritten (genau eine halbe Oktave, z. B. C–Fis oder F–H) mit markanter Reibung.' },
          ],
          bites: [
            {
              title: 'Zwei Schritte zu jedem Intervall: Stammtöne & Halbtöne',
              text: 'Ein **Intervall** bestimmst du immer in zwei Schritten:\n1. **Grobbestimmung** (Name): Zähle die Stammtöne vom Startton bis zum Zielton (Startton = 1!): `C(1)–D(2)–E(3)` = **Terz**; `C(1)–…–G(5)` = **Quinte**.\n2. **Feinbestimmung** (Qualität): Zähle die **Halbtonschritte** — `C → E` sind **4 HT** (*große* Terz), `C → Es` nur **3 HT** (*kleine* Terz)!',
              analogy: 'Wie eine Schuhgröße mit Weite: Erst die Grundzahl (Terz, Quarte, Quinte), dann ob schmal (klein) oder breit (groß).',
              takeaway: 'Startton immer als **1** mitzählen — dann über Halbtonschritte „klein / groß / rein“ prüfen.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches Intervall liegt zwischen `C4` und `G4` (5 Stammtöne, 7 Halbtonschritte)?',
                options: ['reine Quarte', 'reine Quinte', 'große Sexte'],
                correct: 1,
                why: 'C(1)–D(2)–E(3)–F(4)–G(5) = **Quinte**, mit exakt `7` Halbtonschritten → **reine Quinte**!',
              },
            },
            {
              title: 'Deine Ohrwurm-Eselsbrücken fürs Gehör',
              text: 'Verknüpfe jedes Intervall mit einem unvergesslichen Liedanfang — so erkennst du es im Bruchteil einer Sekunde:\n- **kleine Sekunde (1 HT):** Hai-Alarm („Der weiße Hai“)\n- **große Sekunde (2 HT):** „Alle meine Entchen“ (C→D)\n- **kleine Terz (3 HT):** weich/melancholisch („Es war eine Mutter“)\n- **große Terz (4 HT):** hell/strahlend („Oh When the Saints“)\n- **reine Quarte (5 HT):** „Tatü-Tata“ / Hochzeitsmarsch\n- **reine Quinte (7 HT):** Star-Wars-Thema / „Morgen kommt der Weihnachtsmann“\n- **große Sexte (9 HT):** „My Bonnie Lies Over the Ocean“\n- **Oktave (12 HT):** „Somewhere Over the Rainbow“',
              analogy: 'Dein Gehirn speichert Intervalle wie Gesichter — ein bekannter Song ist der sofortige Name zum Gesicht.',
              takeaway: 'Höre ein Intervall und singe in Gedanken den Anfang deines Anker-Liedes weiter — passt es, hast du den Treffer!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welches Intervall klingt sofort wie „Tatü-Tata“ oder der Beginn des Hochzeitsmarsches (**5 Halbtöne**)?',
                options: ['große Terz (4 HT)', 'reine Quarte (5 HT)', 'reine Quinte (7 HT)'],
                correct: 1,
                why: '5 Halbtöne (z. B. `C → F`) ergeben die **reine Quarte** — ein klassischer Fanfaren- und Signal-Sprung!',
              },
            },
            {
              title: 'Reine Intervalle, große/kleine Paare & der Tritonus',
              text: 'Vier Intervalle heißen **rein** (weil ihre Frequenzen extrem schlichte Brüche bilden): **Prime (0)**, **Quarte (5)**, **Quinte (7)** und **Oktave (12)**. Alle anderen (**Sekunde, Terz, Sexte, Septime**) gibt es als **klein** und **groß**. Genau in der Mitte bei **6 Halbtönen** sitzt der **Tritonus** (`C–Fis` oder `F–H`) — drei Ganztöne voller Spannung!',
              pitfall: 'Es gibt keine „kleine Quinte“ und keine „große Quarte“ — Quarte und Quinte sind **rein** (und verengt/erweitert landen sie beim Tritonus)!',
              takeaway: 'Rein = `0, 5, 7, 12` HT · Tritonus = `6` HT · Terzen = `3/4` HT · Sexten = `8/9` HT · Septimen = `10/11` HT.',
              check: {
                type: 'tf',
                statement: 'Eine große Terz (4 HT) plus eine kleine Terz (3 HT) ergeben zusammen exakt eine reine Quinte (7 HT).',
                answer: true,
                why: 'Ja! Und genau diese Rechnung `4 + 3 = 7` ist das Bauprinzip jedes Dur-Dreiklangs!',
              },
            },
          ],
          figures: [
            {
              caption: 'Klicke die Intervalle ab C4 direkt auf der Klaviatur an und höre ihre charakteristische Klangfarbe!',
              diagram: {
                type: 'piano',
                title: 'Die wichtigsten Intervalle ab C4',
                from: 'C4',
                to: 'E5',
                highlight: [
                  { note: 'C4', label: '1 C', tone: 'primary' },
                  { note: 'Es4', label: 'kl.3', tone: 'accent' },
                  { note: 'E4', label: 'gr.3', tone: 'ok' },
                ],
                states: [
                  {
                    name: 'Terzen (3 & 4 HT)',
                    note: 'C–Es = kleine Terz (3 HT, weich) · C–E = große Terz (4 HT, hell).',
                    highlight: [
                      { note: 'C4', label: 'C', tone: 'primary' },
                      { note: 'Es4', label: 'kl.3', tone: 'accent' },
                      { note: 'E4', label: 'gr.3', tone: 'ok' },
                    ],
                  },
                  {
                    name: 'Quarte (5) & Quinte (7)',
                    note: 'C–F = reine Quarte (5 HT) · C–G = reine Quinte (7 HT, offen & stabil).',
                    highlight: [
                      { note: 'C4', label: 'C', tone: 'primary' },
                      { note: 'F4', label: '4 (5)', tone: 'warn' },
                      { note: 'G4', label: '5 (7)', tone: 'ok' },
                    ],
                  },
                  {
                    name: 'Oktave (12 HT)',
                    note: 'C4–C5 = Oktave (12 Halbtöne, doppelte Schwingungsfrequenz).',
                    highlight: [
                      { note: 'C4', label: 'C4', tone: 'primary' },
                      { note: 'C5', label: 'C5', tone: 'ok' },
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Kompakter Intervall-Kompass zum Nachschlagen beim Gehörtraining.',
              diagram: {
                type: 'table',
                title: 'Intervall-Tabelle (ab C4)',
                headers: ['Intervall', 'HT', 'Beispiel', 'Eselsbrücke'],
                rows: [
                  ['kl. / gr. Sekunde', '1 / 2', 'C–Des / C–D', 'Weißer Hai / Alle meine Entchen'],
                  ['kl. / gr. Terz', '3 / 4', 'C–Es / C–E', 'Weich (Moll) / Hell (Dur)'],
                  ['reine Quarte', '5', 'C–F', 'Tatü-Tata / Hochzeitsmarsch'],
                  ['Tritonus', '6', 'C–Fis', 'Spannung (Simpsons-Anfang)'],
                  ['reine Quinte', '7', 'C–G', 'Star-Wars-Thema'],
                  ['kl. / gr. Sexte', '8 / 9', 'C–As / C–A', 'Sehnsucht / My Bonnie'],
                  ['Oktave', '12', 'C4–C5', 'Somewhere Over the Rainbow'],
                ],
              },
            },
          ],
          score: {
            clef: 'treble',
            time: '4/4',
            caption: 'Höre die vier Kernintervalle ab C4 direkt nacheinander: große Terz (E), reine Quarte (F), reine Quinte (G), Oktave (C5).',
            items: [
              { notes: ['C4'], dur: 1, label: 'C' },
              { notes: ['E4'], dur: 1, label: 'gr. Terz' },
              { notes: ['C4'], dur: 1, label: 'C' },
              { notes: ['F4'], dur: 1, label: 'Quarte' },
              { notes: ['C4'], dur: 1, label: 'C' },
              { notes: ['G4'], dur: 1, label: 'Quinte' },
              { notes: ['C4'], dur: 1, label: 'C' },
              { notes: ['C5'], dur: 1, label: 'Oktave' },
            ],
          },
          example: {
            problem: 'Bestimme das exakte Intervall zwischen `E4` und `H4`.',
            steps: [
              'Stammtöne zählen (E = 1): `E(1) – F(2) – G(3) – A(4) – H(5)` → eine **Quinte**.',
              'Halbtöne zählen: `E→F (+1)`, `F→G (+2)`, `G→A (+2)`, `A→H (+2)` = **`7` Halbtöne**.',
              '7 Halbtöne entsprechen exakt einer **reinen Quinte**!',
            ],
            answer: '`reine Quinte` (7 Halbtöne)',
          },
          labs: [],
          tasks: [
            {
              type: 'music',
              afterBite: 1,
              prompt: 'Gehör-Check 1: Höre das Intervall ab `C4` an und erkenne seinen hellen, strahlenden Klang.',
              music: { mode: 'interval-ear', root: 'C4', interval: 'große Terz' },
              hints: ['4 Halbtonschritte ab C (`C → E`), der helle Kern jedes Dur-Akkords.'],
              explain: '`C4 → E4` (4 HT) ist eine **große Terz**.',
            },
            {
              type: 'music',
              prompt: 'Gehör-Check 2: Höre genau hin — welcher klassische Signal-Sprung erklingt ab `C4`?',
              music: { mode: 'interval-ear', root: 'C4', interval: 'reine Quarte' },
              hints: ['Denke an „Tatü-Tata“ oder den Beginn des Hochzeitsmarsches (5 Halbtöne: `C → F`).'],
              explain: '`C4 → F4` (5 HT) ist eine **reine Quarte**.',
            },
            {
              type: 'music',
              prompt: 'Gehör-Check 3: Jetzt von einem anderen Startton (`D4`) aus — erkenne das offene, heroische Intervall!',
              music: { mode: 'interval-ear', root: 'D4', interval: 'reine Quinte' },
              hints: ['Denke an das Star-Wars-Thema (`7` Halbtöne: `D4 → A4`).'],
              explain: '`D4 → A4` (7 HT) ist eine **reine Quinte** — sie klingt von jedem Startton gleich offen.',
            },
            {
              type: 'music',
              prompt: 'Gehör-Check 4: Großer Sprung ab `C4` — wie heißt dieser weite, vollkommen verschmelzende Abstand?',
              music: { mode: 'interval-ear', root: 'C4', interval: 'Oktave' },
              hints: ['„Somewhere Over the Rainbow“ — derselbe Ton eine Etage höher (12 Halbtöne).'],
              explain: '`C4 → C5` (12 HT) ist eine **Oktave**.',
            },
            {
              type: 'music',
              prompt: 'Zwei Quinten-Sprünge am Klavier: Spiele `C4 → G4` und danach `F4 → C5`!',
              music: { mode: 'play-notes', notes: ['C4', 'G4', 'F4', 'C5'], clef: 'treble' },
              hints: ['Erster Sprung: `C4` auf `G4` (7 HT). Zweiter Sprung: `F4` auf das hohe `C5` (ebenfalls 7 HT!).'],
              explain: 'Stark! Sowohl `C4–G4` als auch `F4–C5` sind reine Quinten mit exakt 7 Halbtonschritten.',
            },
            {
              type: 'calc',
              problem: 'Wie viele **Halbtonschritte** umfasst eine **große Sexte** (z. B. von `C4` bis `A4`)?',
              answer: { type: 'number', value: '9', tolerance: 0 },
              hints: ['Von `C` bis `G` (Quinte) sind es `7` Halbtöne — von `G` bis `A` kommen noch `2` hinzu!'],
              steps: ['`C→G (7 HT) + G→A (2 HT) = 9` Halbtonschritte.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('smm-st2-test', now, {
      kind: 'music',
      topic: 'Stufentest 2: Vorzeichen, Bassschlüssel & Intervalle',
      intro: 'Beweise, dass du Vorzeichen, Bassschlüssel und Gehör-Intervalle im Zusammenspiel beherrschst.',
      labs: [],
      tasks: [
        {
          type: 'music',
          prompt: 'Benenne diese Note mit Kreuz auf der 2. Linie des Violinschlüssels.',
          music: { mode: 'name-note', note: 'Gis4', clef: 'treble' },
          hints: ['2. Linie = `G`, plus Kreuz = `-is`.'],
          explain: '`G4` mit `♯` heißt **`Gis`**.',
        },
        {
          type: 'music',
          prompt: 'Benenne diese tiefe Note auf der 1. (untersten) Linie des Bassschlüssels.',
          music: { mode: 'name-note', note: 'G2', clef: 'bass' },
          hints: ['**G**ute Hausfrauen Denken Für Alle — 1. Linie!'],
          explain: 'Auf der 1. Linie des Bassschlüssels steht **`G2`**.',
        },
        {
          type: 'music',
          prompt: 'Erkenne das Intervall ab `F4` nach Gehör.',
          music: { mode: 'interval-ear', root: 'F4', interval: 'reine Quinte' },
          hints: ['Offener, stabiler Klang (7 HT: `F4 → C5`, wie Star Wars).'],
          explain: '`F4 → C5` ist eine **reine Quinte**.',
        },
        {
          type: 'music',
          prompt: 'Höre dieses enge, weiche Intervall ab `E4` und bestimme es.',
          music: { mode: 'interval-ear', root: 'E4', interval: 'kleine Terz' },
          hints: ['3 Halbtonschritte (`E4 → G4`), der melancholische Baustein von Moll.'],
          explain: '`E4 → G4` (3 HT) ist eine **kleine Terz**.',
        },
        {
          type: 'music',
          prompt: 'Bassschlüssel mit deutschem `B`: Spiele die aufsteigende Linie `F3 – G3 – A3 – B3 – C4`!',
          music: { mode: 'play-notes', notes: ['F3', 'G3', 'A3', 'B3', 'C4'], clef: 'bass' },
          hints: ['Starte auf `F3` (4. Linie) und spiele auf der 4. Note die schwarze Taste **`B3` (`H♭3`)** statt H3!'],
          explain: 'Exzellent — du hast gerade die ersten 5 Töne der F-Dur-Tonleiter im Bass gespielt!',
        },
      ],
    }),
    challenge: {
      id: 'smm-ch-2',
      tool: 'math',
      mode: 'mission',
      domain: 'music',
      title: 'Praxis-Mission: Vorzeichen, Bass & Intervall-Check',
      goal: 'Kombiniere enharmonische Verwechslung, Bassschlüssel-Lesen und Intervall-Rechnung sicher unter Realbedingungen.',
      instructions: 'Löse die drei kompakten Theorie-Checks und überprüfe danach deine praktische Checkliste am Instrument.',
      linkTab: 'sounds',
      questions: [
        {
          prompt: 'Welche zwei Namen bezeichnen auf dem Klavier exakt **dieselbe** schwarze Taste?',
          options: ['Fis und Ges', 'Eis und Ges', 'Cis und Dis', 'As und B'],
          correct: 0,
          explain: '1 HT über `F` (`Fis`) und 1 HT unter `G` (`Ges`) landen exakt auf der linken schwarzen Taste der 3er-Gruppe.',
        },
        {
          prompt: 'Im Bassschlüssel steht eine Note im **3. Zwischenraum** (von unten). Welcher Ton ist es?',
          options: ['C3', 'D3', 'E3', 'F3'],
          correct: 2,
          explain: 'Bass-Zwischenräume: **A**lle (1.) – **C**lowns (2.) – **E**ssen (3.) – Gurken (4.) → **`E3`**.',
        },
        {
          prompt: 'Wie viele Halbtonschritte liegen zwischen `F4` und `H4` (dem berühmten Tritonus auf weißen Tasten)?',
          answer: '6',
          tolerance: 0,
          unit: 'HT',
          explain: 'F→G (+2), G→A (+2), A→H (+2) = exakt **6 Halbtöne** (drei Ganztöne = *Tri-tonus*)!',
        },
      ],
      checklist: [
        'Alle fünf schwarzen Tasten einer Oktave einmal mit Kreuz-Namen (Cis–Ais) und einmal mit Be-Namen (Des–B) benannt',
        'Die Bass-Anker `G2`, `C3`, `F3` und `C4` ohne Zögern mit der linken Hand angespielt',
        'Kleine Terz (3 HT), große Terz (4 HT), Quarte (5 HT) und Quinte (7 HT) ab C4 mitgesummt',
      ],
    },
  };

  // =========================================================================
  // STUFE 3: Akkorde, Tonleitern & Pop-Begleitung
  // =========================================================================
  const s3: Stage = {
    id: 'smm-st3',
    name: 'Stufe 3: Akkorde, Tonleitern & Pop-Begleitung',
    goal: 'Dur- und Moll-Tonleitern über den Quintenzirkel sicher bilden, Dreiklänge samt Umkehrungen greifen und hunderte Songs mit Kadenzen begleiten.',
    sheet: `# Klavier & Musiktheorie · Stufe 3 – Spickzettel

- **Dur-Tonleiter:** \`G – G – H – G – G – G – H\` (Halbtöne zwischen Stufe **3–4** und **7–8**)
- **Natürliches Moll:** \`G – H – G – G – H – G – G\` (Halbtöne zwischen **2–3** und **5–6**) · Parallel-Moll liegt immer **3 HT unter Dur** (\`C-Dur ↔ a-Moll\`)
- **Quintenzirkel:**
  - **Kreuze (Quinten aufwärts):** \`C (0)\` → \`G (1♯: Fis)\` → \`D (2♯: Fis, Cis)\` → \`A (3♯)\` → \`E (4♯)\`
  - **Bes (Quinten abwärts):** \`C (0)\` → \`F (1♭: B)\` → \`B (2♭: B, Es)\` → \`Es (3♭)\`
- **Dreiklänge:** **Dur** = \`0–4–7\` (gr.3 + kl.3) · **Moll** = \`0–3–7\` (kl.3 + gr.3) · **vermindert** = \`0–3–6\` (kl.3 + kl.3)
- **Umkehrungen (am Beispiel C-Dur):** Grundstellung \`C–E–G\` · 1. Umkehrung \`E–G–C\` · 2. Umkehrung \`G–C–E\` (für kurze Fingerwege!)
- **Stufen in Dur:** \`I\` (Dur, Tonika) · \`ii\` (Moll) · \`iii\` (Moll) · \`IV\` (Dur, Subdominante) · \`V\` (Dur, Dominante) · \`vi\` (Moll, Parallele) · \`vii°\` (vermindert)
- **Die 4 magischen Pop-Akkorde:** \`I – V – vi – IV\` (in C: \`C – G – am – F\`, in G: \`G – D – em – C\`)`,
    lessons: [
      // ---------------------------------------------------------------------
      // LEKTION 7: Dur- & Moll-Tonleitern + Quintenzirkel
      // ---------------------------------------------------------------------
      {
        id: 'smm-l7',
        title: 'Dur- & Moll-Tonleitern + Quintenzirkel',
        goal: 'Jede Dur- und natürliche Moll-Tonleiter aus ihrer Ganz-/Halbtonformel herleiten, am Klavier spielen und Vorzeichen im Quintenzirkel ablesen.',
        set: makeSet('smm-l7-set', now, {
          kind: 'music',
          topic: 'Dur, Moll & Quintenzirkel',
          intro: 'Eine einzige 7-Schritt-Formel genügt, um jede Dur-Tonleiter der Welt selbst zu bauen — und der Quintenzirkel sortiert alle Vorzeichen wie ein Uhrwerk.',
          style: 'discovery',
          format: 'workshop',
          glossary: [
            { term: 'Dur-Formel', def: 'Schrittfolge G – G – H – G – G – G – H (Halbtöne zwischen 3–4 und 7–8).' },
            { term: 'Paralleltonart', def: 'Ein Dur- und ein Moll-Paar mit exakt denselben Vorzeichen (Moll liegt 3 HT unter Dur, z. B. C-Dur und a-Moll).' },
            { term: 'Quintenzirkel', def: 'Kreisförmige Anordnung aller 12 Tonarten im Quintabstand; jeder Schritt im Uhrzeigersinn fügt 1 Kreuz (#) hinzu.' },
          ],
          hook: {
            title: 'Erst tippen: Warum braucht G-Dur genau eine schwarze Taste?',
            text: 'Wenn du ab `G` nur weiße Tasten spielst (`G–A–H–C–D–E–F–G`), klingt der Schluss von `F` nach `G` seltsam flach (wie ein mittelalterliches Lied). Welche Note musst du um einen Halbton anheben, damit wieder der strahlende Dur-Leitton entsteht?',
            analogy: 'Der letzte Schritt einer Dur-Tonleiter (7 → 8) muss ein enger Halbton-Magnet sein — sonst zieht er nicht nach Hause!',
            check: {
              type: 'choice',
              q: 'Welche Taste macht aus der 7. Stufe in **G-Dur** den echten Halbton-Leitton zu `G`?',
              options: ['F → Fis', 'C → Cis', 'H → B'],
              correct: 0,
              why: 'Zwischen `F` und `G` liegt ein Ganzton — erst **`Fis`** rückt auf 1 Halbton an `G` heran! Deshalb hat G-Dur genau 1 Kreuz (`Fis`).',
            },
          },
          bites: [
            {
              title: 'Die Dur-Formel: G – G – H – G – G – G – H',
              text: 'Alle Dur-Tonleitern klingen gleich vertraut, weil sie exakt dasselbe Baugerüst teilen: **Ganzton – Ganzton – Halbton – Ganzton – Ganzton – Ganzton – Halbton**. Die beiden Halbtonschritte liegen immer zwischen **Stufe 3–4** und **Stufe 7–8**. In **C-Dur** passt das auf lauter weißen Tasten (`E–F` und `H–C`). Ab **G** brauchst du **`Fis`** (7. Stufe), ab **F** brauchst du **`B`** (`H♭`, 4. Stufe)!',
              analogy: 'Wie eine Schablone mit 7 Kerben: Egal auf welcher Taste du sie anlegst, es kommt immer eine lupenreine Dur-Tonleiter heraus.',
              takeaway: 'Dur-Formel: **G – G – H – G – G – G – H** (Halbtöne bei **3–4** und **7–8**).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche schwarze Taste braucht die **F-Dur-Tonleiter** (`F – G – A – ? – C – D – E – F`), damit zwischen Stufe 3 und 4 ein Halbton liegt?',
                options: ['Ais', 'B (H♭)', 'Fis'],
                correct: 1,
                why: 'Von `A` (3. Stufe) einen Halbton hoch landet auf **`B`** (`H♭`) — jeder Buchstabe darf in einer Tonleiter genau einmal vorkommen!',
              },
            },
            {
              title: 'Natürliches Moll & die Paralleltonart',
              text: 'Spielst du dieselben weißen Tasten von C-Dur, startest aber beim **`A`** (`A–H–C–D–E–F–G–A`), erhältst du **natürliches a-Moll**! Seine Schrittfolge verschiebt die Halbtöne nach vorn: **G – H – G – G – H – G – G** (Halbtöne zwischen **2–3** und **5–6**). Weil C-Dur und a-Moll exakt dieselben Tasten nutzen, heißen sie **Paralleltonarten**.',
              pitfall: 'Merke die Richtung: Von **Dur** zur parallelen **Moll**-Tonart gehst du immer **3 Halbtonschritte hinunter** (kleine Terz abwärts: `C → A`, `G → E`, `F → D`)!',
              takeaway: 'Natürliches Moll = **G – H – G – G – H – G – G** · Parallel-Moll = **Dur − 3 HT**.',
              check: {
                type: 'choice',
                q: 'Welche Moll-Tonart ist die **Paralleltonart** zu **G-Dur** (hat also ebenfalls 1♯: `Fis`)?',
                options: ['d-Moll', 'e-Moll', 'a-Moll'],
                correct: 1,
                why: '3 Halbtonschritte unter `G` (`G → Fis → F → E`) liegt **`e-Moll`**!',
              },
            },
            {
              title: 'Der Quintenzirkel: Dein Navi für alle Vorzeichen',
              text: 'Der **Quintenzirkel** ordnet alle Tonarten wie auf einer Uhr: Oben auf 12 Uhr sitzt **C-Dur (0 Vorzeichen)**. Gehst du im Uhrzeigersinn immer eine **Quinte hoch**, kommt jedes Mal **1 Kreuz** hinzu: **G (1♯) – D (2♯) – A (3♯) – E (4♯)** („**G**eh **D**u **A**lter **E**sel…“). Gegen den Uhrzeigersinn (Quinte abwärts) kommt jedes Mal **1 Be** hinzu: **F (1♭) – B (2♭) – Es (3♭)** („**F**rische **B**rötchen **Es**sen…“).',
              analogy: 'Wie eine Uhr mit zwei Richtungen: Rechts herum sammeln sich Kreuze, links herum sammeln sich Bes.',
              takeaway: 'Im Uhrzeigersinn (`+Quinte`): +1♯ (`G, D, A, E`) · Gegen den Uhrzeigersinn (`−Quinte`): +1♭ (`F, B, Es`).',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im Quintenzirkel hat **D-Dur** genau **2 Kreuze** (`Fis` und `Cis`).',
                answer: true,
                why: 'Richtig! C (0) → G (1♯: `Fis`) → **D (2♯: `Fis, Cis`)**.',
              },
            },
          ],
          figures: [
            {
              caption: 'Umschaltbare Tonleiter-Klaviatur: Klicke oben durch C-Dur, G-Dur (1♯), F-Dur (1♭) und a-Moll und spiele sie an!',
              diagram: {
                type: 'piano',
                title: 'Vier Kerntonleitern im direkten Vergleich',
                from: 'G3',
                to: 'G5',
                highlight: [
                  { note: 'C4', label: 'C', tone: 'ok' },
                  { note: 'D4', label: 'D', tone: 'primary' },
                  { note: 'E4', label: 'E', tone: 'primary' },
                  { note: 'F4', label: 'F', tone: 'primary' },
                  { note: 'G4', label: 'G', tone: 'primary' },
                  { note: 'A4', label: 'A', tone: 'primary' },
                  { note: 'H4', label: 'H', tone: 'primary' },
                  { note: 'C5', label: 'C', tone: 'ok' },
                ],
                states: [
                  {
                    name: 'C-Dur (0 Vz.)',
                    note: 'C – D – E – F – G – A – H – C (nur weiße Tasten).',
                    highlight: [
                      { note: 'C4', label: 'C', tone: 'ok' },
                      { note: 'D4', label: 'D', tone: 'primary' },
                      { note: 'E4', label: 'E', tone: 'primary' },
                      { note: 'F4', label: 'F', tone: 'primary' },
                      { note: 'G4', label: 'G', tone: 'primary' },
                      { note: 'A4', label: 'A', tone: 'primary' },
                      { note: 'H4', label: 'H', tone: 'primary' },
                      { note: 'C5', label: 'C', tone: 'ok' },
                    ],
                  },
                  {
                    name: 'G-Dur (1♯: Fis)',
                    note: 'G – A – H – C – D – E – Fis – G (Fis leitet ins G!).',
                    highlight: [
                      { note: 'G3', label: 'G', tone: 'ok' },
                      { note: 'A3', label: 'A', tone: 'primary' },
                      { note: 'H3', label: 'H', tone: 'primary' },
                      { note: 'C4', label: 'C', tone: 'primary' },
                      { note: 'D4', label: 'D', tone: 'primary' },
                      { note: 'E4', label: 'E', tone: 'primary' },
                      { note: 'Fis4', label: 'Fis', tone: 'warn' },
                      { note: 'G4', label: 'G', tone: 'ok' },
                    ],
                  },
                  {
                    name: 'F-Dur (1♭: B)',
                    note: 'F – G – A – B – C – D – E – F (B auf der 4. Stufe!).',
                    highlight: [
                      { note: 'F4', label: 'F', tone: 'ok' },
                      { note: 'G4', label: 'G', tone: 'primary' },
                      { note: 'A4', label: 'A', tone: 'primary' },
                      { note: 'B4', label: 'B', tone: 'warn' },
                      { note: 'C5', label: 'C', tone: 'primary' },
                      { note: 'D5', label: 'D', tone: 'primary' },
                      { note: 'E5', label: 'E', tone: 'primary' },
                      { note: 'F5', label: 'F', tone: 'ok' },
                    ],
                  },
                  {
                    name: 'a-Moll (Parallel)',
                    note: 'A – H – C – D – E – F – G – A (gleiche Tasten wie C-Dur!).',
                    highlight: [
                      { note: 'A3', label: 'A', tone: 'accent' },
                      { note: 'H3', label: 'H', tone: 'primary' },
                      { note: 'C4', label: 'C', tone: 'primary' },
                      { note: 'D4', label: 'D', tone: 'primary' },
                      { note: 'E4', label: 'E', tone: 'primary' },
                      { note: 'F4', label: 'F', tone: 'primary' },
                      { note: 'G4', label: 'G', tone: 'primary' },
                      { note: 'A4', label: 'A', tone: 'accent' },
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Quintenzirkel-Ausschnitt: Rechts wachsen die Kreuze (#), links die Bes (♭).',
              diagram: {
                type: 'cycle',
                title: 'Quintenzirkel (Dur / Parallel-Moll)',
                steps: [
                  'C-Dur / a-Moll (0)',
                  'G-Dur / e-Moll (1♯)',
                  'D-Dur / h-Moll (2♯)',
                  'A-Dur / fis-Moll (3♯)',
                  'Es-Dur / c-Moll (3♭)',
                  'B-Dur / g-Moll (2♭)',
                  'F-Dur / d-Moll (1♭)',
                ],
              },
            },
          ],
          score: {
            clef: 'treble',
            key: 'G-Dur',
            time: '4/4',
            caption: 'G-Dur-Tonleiter mit Generalvorzeichen (1♯ auf der F-Linie) — jedes F wird automatisch als Fis gespielt!',
            items: [
              { notes: ['G4'], dur: 1, label: 'G' },
              { notes: ['A4'], dur: 1, label: 'A' },
              { notes: ['H4'], dur: 1, label: 'H' },
              { notes: ['C5'], dur: 1, label: 'C' },
              { notes: ['D5'], dur: 1, label: 'D' },
              { notes: ['E5'], dur: 1, label: 'E' },
              { notes: ['Fis5'], dur: 1, label: 'Fis' },
              { notes: ['G5'], dur: 1, label: 'G' },
            ],
          },
          example: {
            problem: 'Leite alle Töne der **D-Dur-Tonleiter** Schritt für Schritt aus `G – G – H – G – G – G – H` her.',
            steps: [
              'Start auf `D` → +G: `E` → +G: **`Fis`** (weil E→F nur 1 HT ist!) → +H: `G`.',
              'Weiter ab `G` → +G: `A` → +G: `H` → +G: **`Cis`** (weil H→C nur 1 HT ist!) → +H: `D`.',
            ],
            answer: '`D – E – Fis – G – A – H – Cis – D` (genau 2 Kreuze: `Fis` und `Cis`).',
          },
          labs: [],
          tasks: [
            {
              type: 'music',
              afterBite: 0,
              prompt: 'Spiele die **C-Dur-Tonleiter** aufwärts ab `C4` (optional bis zum oberen `C5`).',
              music: { mode: 'build-scale', root: 'C4', scale: 'Dur' },
              hints: ['Alle sieben weißen Tasten ab `C4` der Reihe nach aufwärts: `C – D – E – F – G – A – H (– C)`.'],
              explain: 'C-Dur sitzt! Die Halbtöne lagen natürlich zwischen `E–F` und `H–C`.',
            },
            {
              type: 'music',
              prompt: 'Spiele die **G-Dur-Tonleiter** aufwärts ab `G4` — denke an das eine Kreuz!',
              music: { mode: 'build-scale', root: 'G4', scale: 'Dur' },
              hints: ['`G – A – H – C – D – E – Fis (– G)` — vergiss das **`Fis`** auf der 7. Stufe nicht!'],
              explain: 'Perfektes G-Dur! Das `Fis` spannt den strahlenden Leitton ins obere `G`.',
            },
            {
              type: 'music',
              prompt: 'Spiele die **F-Dur-Tonleiter** aufwärts ab `F4` — denke an das eine Be!',
              music: { mode: 'build-scale', root: 'F4', scale: 'Dur' },
              hints: ['`F – G – A – B – C – D – E (– F)` — auf Stufe 4 liegt das deutsche **`B` (`H♭`)**!'],
              explain: 'Sauber! Mit `B` auf Stufe 4 stimmt der Halbtonschritt `A → B` zwischen Stufe 3 und 4.',
            },
            {
              type: 'music',
              prompt: 'Spiele **natürliches a-Moll** aufwärts ab `A4` (Paralleltonart zu C-Dur).',
              music: { mode: 'build-scale', root: 'A4', scale: 'natürliches Moll' },
              hints: ['Genau dieselben weißen Tasten wie C-Dur, nur ab `A4` gestartet: `A – H – C – D – E – F – G (– A)`.'],
              explain: 'Wunderbar — hörst du, wie weich und nachdenklich Moll allein durch den neuen Startton wirkt?',
            },
            {
              type: 'music',
              prompt: 'Klang-Check: Höre den Grunddreiklang über `G4` an und bestimme sein Tongeschlecht.',
              music: { mode: 'chord-ear', root: 'G4', chord: 'Dur' },
              hints: ['Achte auf die strahlende große Terz (`G – H – D`).'],
              explain: 'Erklungen ist ein strahlender **G-Dur**-Dreiklang (`G – H – D`).',
            },
            {
              type: 'cloze',
              prompt: 'Prüfe deinen Quintenzirkel-Kompass.',
              text: 'Eine Quinte über C liegt {{1}} mit genau 1 Kreuz (`Fis`), und eine Quinte unter C liegt {{2}} mit genau 1 Be (`B`).',
              gaps: [['G-Dur'], ['F-Dur']],
              distractors: ['D-Dur', 'B-Dur'],
              hints: ['Im Uhrzeigersinn +1♯ = `G-Dur`, gegen den Uhrzeigersinn +1♭ = `F-Dur`.'],
              explain: '`G-Dur` (1♯) und `F-Dur` (1♭) sind die direkten Nachbarn von `C-Dur` im Quintenzirkel!',
            },
          ],
        }),
      },

      // ---------------------------------------------------------------------
      // LEKTION 8: Dreiklänge & Umkehrungen flüssig greifen
      // ---------------------------------------------------------------------
      {
        id: 'smm-l8',
        title: 'Dreiklänge & Umkehrungen flüssig greifen',
        goal: 'Dur-, Moll- und verminderte Dreiklänge sicher am Klavier bauen, nach Gehör unterscheiden und Umkehrungen für kurze Fingerwege nutzen.',
        set: makeSet('smm-l8-set', now, {
          kind: 'music',
          topic: 'Dreiklänge & Umkehrungen',
          intro: 'Ein einziger Halbton verändert die gesamte Stimmung eines Akkords — und mit Umkehrungen fliegen deine Finger ohne große Sprünge von Akkord zu Akkord.',
          style: 'classic',
          format: 'workshop',
          glossary: [
            { term: 'Dreiklang', def: 'Akkord aus drei im Terzabstand geschichteten Tönen: Grundton (1), Terz (3) und Quinte (5).' },
            { term: 'Umkehrung', def: 'Umstellung der Akkordtöne, sodass nicht der Grundton, sondern die Terz (1. Umkehrung) oder Quinte (2. Umkehrung) ganz unten liegt.' },
            { term: 'Stimmführung', def: 'Gemeinsame Töne beim Akkordwechsel liegen lassen und die übrigen Finger nur minimal bewegen.' },
          ],
          bites: [
            {
              title: 'Dur, Moll & vermindert: Drei Baupläne aus Terzen',
              text: 'Ein Dreiklang stapelt zwei Terzen übereinander (Buchstaben überspringen immer einen Ton, z. B. `C – E – G`):\n- **Dur (`0 – 4 – 7`)**: große Terz (`+4`) + kleine Terz (`+3`) → hell & stabil (`C–E–G`).\n- **Moll (`0 – 3 – 7`)**: kleine Terz (`+3`) + große Terz (`+4`) → weich & warm (`C–Es–G`).\n- **vermindert (`0 – 3 – 6`)**: zwei kleine Terzen (`+3 + 3`) → eng, dramatisch & spannungsgeladen (`H–D–F`)!',
              analogy: 'Dur und Moll teilen sich denselben Rahmen (Quinte = 7 HT); nur die mittlere Strebe rutscht 1 Taste nach links oder rechts. Vermindert zieht zusätzlich das Dach (Quinte) einen Schritt ein!',
              takeaway: '**Dur** `0–4–7` · **Moll** `0–3–7` · **vermindert** `0–3–6`.',
              check: {
                type: 'choice',
                q: 'Welche drei Töne bilden den **d-Moll**-Dreiklang (`0 – 3 – 7`)?',
                options: ['D – Fis – A', 'D – F – A', 'D – F – As'],
                correct: 1,
                why: '`D → F` sind 3 HT (kleine Terz), `F → A` sind 4 HT (große Terz) → **`D – F – A`** (nur weiße Tasten!).',
              },
            },
            {
              title: 'Umkehrungen: Warum Profis nicht über die Tastatur springen',
              text: 'Ein C-Dur-Akkord besteht immer aus `{C, E, G}` — egal welcher Ton ganz unten liegt! Schiebst du den tiefsten Ton eine Oktave nach oben, entstehen die **Umkehrungen**:\n- **Grundstellung:** `C – E – G`\n- **1. Umkehrung (Sextakkord):** `E – G – C`\n- **2. Umkehrung (Quartsextakkord):** `G – C – E`\nDer Trick der **Stimmführung**: Um von `C-Dur (C–E–G)` zu `F-Dur` zu wechseln, bleibt dein Daumen einfach auf **`C`** liegen und du spielst `C – F – A` (2. Umkehrung von F-Dur)!',
              analogy: 'Wie Möbel umstellen im selben Zimmer: Alle drei Stühle (`C, E, G`) bleiben dieselben, aber der Weg ins Nachbarzimmer wird winzig kurz.',
              takeaway: 'Lass gemeinsame Töne beim Akkordwechsel liegen — die Hand bleibt ruhig und der Klang wird sofort geschmeidig!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher Akkord erklingt, wenn du die Töne **`C4 – F4 – A4`** spielst?',
                options: ['C-Dur in Grundstellung', 'F-Dur in 2. Umkehrung', 'a-Moll in 1. Umkehrung'],
                correct: 1,
                why: 'Die Töne `{F, A, C}` gehören zu **F-Dur** — weil die Quinte `C` ganz unten liegt, ist es die **2. Umkehrung**!',
              },
            },
            {
              title: 'Klangfarben im Gehör: Dur vs. Moll vs. vermindert',
              text: 'Trainiere dein Ohr auf das emotionale Bild jedes Dreiklangs: **Dur** klingt offen, sonnig und ruhend. **Moll** klingt nachdenklich, sanft oder melancholisch. **Vermindert** klingt gepresst, mysteriös und unfertig (wegen des enthaltenen **Tritonus `0–6`**) — er will sich fast sofort auflösen!',
              pitfall: 'In der C-Dur-Tonleiter auf weißen Tasten gibt es 3× Dur (`C, F, G`), 3× Moll (`dm, em, am`) — und auf dem `H` genau 1× **vermindert (`H–D–F`)**!',
              takeaway: 'Klingt ein Dreiklang „schief-dramatisch“ statt stabil, hörst du fast immer einen **verminderten** Dreiklang!',
              check: {
                type: 'tf',
                statement: 'Die weißen Tasten `H – D – F` bilden automatisch einen verminderten Dreiklang (`3 + 3` Halbtöne).',
                answer: true,
                why: 'Genau! `H→D = 3 HT` und `D→F = 3 HT` (zusammen `H→F = 6 HT`, ein Tritonus).',
              },
            },
          ],
          figures: [
            {
              caption: 'Umschaltbare Klaviatur: Vergleiche alle drei Lagen von C-Dur und den minimalen Fingerweg zu F-Dur!',
              diagram: {
                type: 'piano',
                title: 'C-Dur Umkehrungen & kurze Stimmführung',
                from: 'C4',
                to: 'G5',
                highlight: [
                  { note: 'C4', label: 'C', tone: 'ok' },
                  { note: 'E4', label: 'E', tone: 'ok' },
                  { note: 'G4', label: 'G', tone: 'ok' },
                ],
                states: [
                  {
                    name: 'Grundstellung (C–E–G)',
                    note: 'Grundton C liegt ganz unten.',
                    highlight: [
                      { note: 'C4', label: 'C', tone: 'ok' },
                      { note: 'E4', label: 'E', tone: 'ok' },
                      { note: 'G4', label: 'G', tone: 'ok' },
                    ],
                  },
                  {
                    name: '1. Umkehrung (E–G–C)',
                    note: 'Terz E liegt unten, C wandert nach oben.',
                    highlight: [
                      { note: 'E4', label: 'E', tone: 'primary' },
                      { note: 'G4', label: 'G', tone: 'primary' },
                      { note: 'C5', label: 'C', tone: 'ok' },
                    ],
                  },
                  {
                    name: '2. Umkehrung (G–C–E)',
                    note: 'Quinte G liegt unten.',
                    highlight: [
                      { note: 'G4', label: 'G', tone: 'accent' },
                      { note: 'C5', label: 'C', tone: 'ok' },
                      { note: 'E5', label: 'E', tone: 'accent' },
                    ],
                  },
                  {
                    name: 'Wechsel C → F (C bleibt!)',
                    note: 'Daumen bleibt auf C4 liegen, nur E→F und G→A wandern einen Schritt nach rechts!',
                    highlight: [
                      { note: 'C4', label: 'C=', tone: 'ok' },
                      { note: 'F4', label: 'F', tone: 'warn' },
                      { note: 'A4', label: 'A', tone: 'warn' },
                    ],
                  },
                ],
              },
            },
          ],
          score: {
            clef: 'treble',
            time: '4/4',
            caption: 'Hörvergleich: C-Dur in Grundstellung, 1. und 2. Umkehrung — danach c-Moll und h-vermindert.',
            items: [
              { notes: ['C4', 'E4', 'G4'], dur: 2, label: 'C Grundst.' },
              { notes: ['E4', 'G4', 'C5'], dur: 2, label: '1. Umk.' },
              { notes: ['G4', 'C5', 'E5'], dur: 2, label: '2. Umk.' },
              { notes: ['C4', 'Es4', 'G4'], dur: 2, label: 'c-Moll' },
              { notes: ['H4', 'D5', 'F5'], dur: 4, label: 'h° verm.' },
            ],
          },
          example: {
            problem: 'Wechsle mit möglichst wenig Handbewegung von `C-Dur (C4–E4–G4)` nach `G-Dur`.',
            steps: [
              'Töne beider Akkorde vergleichen: `C-Dur = {C, E, G}`, `G-Dur = {G, H, D}`.',
              'Der gemeinsame Ton **`G4`** bleibt einfach mit dem kleinen Finger liegen!',
              '`C4` wandert 1 Halbton runter auf `H3`, `E4` wandert 1 Ganzton runter auf `D4` → **`H3 – D4 – G4`** (1. Umkehrung von G-Dur)!',
            ],
            answer: '`C4–E4–G4` → `H3–D4–G4` (kaum Bewegung, profimäßige Stimmführung!).',
          },
          labs: [],
          tasks: [
            {
              type: 'music',
              afterBite: 0,
              prompt: 'Baue einen **F-Dur**-Dreiklang (`F – A – C`) auf dem Klavier — in Grundstellung oder einer beliebigen Umkehrung!',
              music: { mode: 'build-chord', root: 'F4', chord: 'Dur' },
              hints: ['F + 4 Halbtöne = `A`, + 3 Halbtöne = `C` (nur weiße Tasten: `F – A – C` oder `C – F – A`).'],
              explain: '`F – A – C` bildet den warmen F-Dur-Dreiklang!',
            },
            {
              type: 'music',
              prompt: 'Baue einen **d-Moll**-Dreiklang (`D – F – A`).',
              music: { mode: 'build-chord', root: 'D4', chord: 'Moll' },
              hints: ['Moll = `0 – 3 – 7`: `D` (+3 HT → `F`, +4 HT → `A`).'],
              explain: '`D – F – A` ist reines d-Moll (nur weiße Tasten).',
            },
            {
              type: 'music',
              prompt: 'Verwandle d-Moll in strahlendes **D-Dur**, indem du die mittlere Terz um einen Halbton anhebst!',
              music: { mode: 'build-chord', root: 'D4', chord: 'Dur' },
              hints: ['Statt `F` brauchst du **`Fis`** (`D – Fis – A`, `0 – 4 – 7`).'],
              explain: 'Genau! `D – Fis – A` — ein einziger Halbton am mittleren Ton dreht die Stimmung um 180°.',
            },
            {
              type: 'music',
              prompt: 'Baue den spannungsgeladenen Dreiklang **h-vermindert** (`H – D – F`).',
              music: { mode: 'build-chord', root: 'H4', chord: 'vermindert' },
              hints: ['Vermindert = `0 – 3 – 6`: ab `H` liegen alle drei Töne auf weißen Tasten (`H – D – F`).'],
              explain: '`H – D – F` (3 + 3 HT) ist der natürliche verminderte Dreiklang auf der 7. Stufe von C-Dur.',
            },
            {
              type: 'music',
              prompt: 'Gehör-Check 1: Höre den Akkord ab `C4` genau an — Dur, Moll, vermindert oder übermäßig?',
              music: { mode: 'chord-ear', root: 'C4', chord: 'vermindert' },
              hints: ['Klingt er eng, gepresst und dramatisch unaufgelöst?'],
              explain: 'Das war **c-vermindert** (`C – Es – Ges`, `0 – 3 – 6`).',
            },
            {
              type: 'music',
              prompt: 'Gehör-Check 2: Erkenne das Tongeschlecht dieses Dreiklangs ab `E4`.',
              music: { mode: 'chord-ear', root: 'E4', chord: 'Moll' },
              hints: ['Achte auf die sanfte, melancholische Klangfarbe (`E – G – H`).'],
              explain: 'Erklungen ist **e-Moll** (`E – G – H`).',
            },
          ],
        }),
      },

      // ---------------------------------------------------------------------
      // LEKTION 9: Die 4 magischen Akkorde & Kadenzen
      // ---------------------------------------------------------------------
      {
        id: 'smm-l9',
        title: 'Die 4 magischen Akkorde & Kadenzen',
        goal: 'Stufensymbole (I, IV, V, vi) verstehen, klassische Kadenzen (I–IV–V–I) und die Pop-Progression (I–V–vi–IV) bauen und im Harmonie-Labor hören.',
        set: makeSet('smm-l9-set', now, {
          kind: 'music',
          topic: 'Kadenzen & Pop-Progression I–V–vi–IV',
          intro: 'Du musst keine 500 Songs auswendig lernen — ein einziges 4-Akkord-Muster steckt hinter hunderten der größten Hits der Musikgeschichte!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Dein erstes Pop-Medley',
            role: 'Song-Begleiter:in',
            setting: 'Lagerfeuer-Session am Digitalpiano — alle wollen mitsingen',
            goal: 'Die Stufen I, IV, V und vi sicher beherrschen und die 4 magischen Akkorde flüssig spielen',
          },
          glossary: [
            { term: 'Stufentheorie', def: 'Römische Ziffern für die Akkorde einer Tonleiter: groß = Dur (I, IV, V), klein = Moll (ii, iii, vi), ° = vermindert (vii°).' },
            { term: 'Kadenz', def: 'Geschlossene Akkordfolge, die eine Tonart hörbar festlegt (klassisch: I – IV – V – I).' },
            { term: 'Tonika / Subdominante / Dominante', def: 'Die 3 Hauptfunktionen: I = Zuhause, IV = Aufbruch, V = Spannung zurück zur I.' },
          ],
          bites: [
            {
              title: 'Römische Ziffern: Der Bauplan jeder Tonart',
              text: 'Baut man auf jeder Stufe einer Dur-Tonleiter nur mit leitereigenen Tönen einen Dreiklang, entsteht **immer dasselbe Muster**:\n- **Groß (Dur):** **I**, **IV**, **V** (in C-Dur: `C`, `F`, `G`)\n- **Klein (Moll):** **ii**, **iii**, **vi** (in C-Dur: `dm`, `em`, `am`)\n- **Vermindert:** **vii°** (in C-Dur: `h°`)\nSo kannst du eine Akkordfolge wie `I – V – vi – IV` in Sekunden in jede Tonart übertragen!',
              analogy: 'Wie ein Kochrezept mit Verhältnissen statt Grammangaben: Funktioniert für 2 Personen (C-Dur) genauso wie für 10 (G-Dur)!',
              takeaway: 'In jeder Dur-Tonart sind **I, IV, V = Dur** und **ii, iii, vi = Moll**.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher Akkord ist die **6. Stufe (`vi`)** in **C-Dur**?',
                options: ['F-Dur', 'G-Dur', 'a-Moll'],
                correct: 2,
                why: 'C(I) – dm(ii) – em(iii) – F(IV) – G(V) – **am(vi)**!',
              },
            },
            {
              title: 'Spannung & Auflösung: Die authentische Kadenz I – IV – V – I',
              text: 'Musik lebt vom Wechsel zwischen Ruhe und Spannung:\n1. **I (Tonika):** Zuhause, vollkommene Ruhe (`C-Dur`).\n2. **IV (Subdominante):** Aufbruch, öffnet den Raum (`F-Dur`).\n3. **V (Dominante):** Maximale Spannung — sie enthält den Leitton `H`, der magnetisch zum `C` drängt (`G-Dur`).\n4. **I (Tonika):** Befreiende Rückkehr nach Hause (`C-Dur`)!',
              analogy: 'Wie eine kleine Geschichte in vier Sätzen: Start daheim (`I`) → Reise (`IV`) → Höhepunkt (`V`) → Happy End (`I`).',
              takeaway: '`I – IV – V – I` (T – S – D – T) ist der universelle Spannungsbogen westlicher Musik.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Stufe baut in einer Kadenz die stärkste **Spannung** auf und drängt zurück zur Tonika (`I`)?',
                options: ['Subdominante (IV)', 'Dominante (V)', 'Tonikaparallele (vi)'],
                correct: 1,
                why: 'Die **Dominante (`V`)** enthält den Leitton (7. Stufe der Tonleiter), der sich um 1 Halbton in den Grundton auflöst!',
              },
            },
            {
              title: 'Die 4 magischen Pop-Akkorde: I – V – vi – IV',
              text: 'Tauschst du die Reihenfolge leicht um und webst die emotionale Moll-Parallele (`vi`) ein, entsteht die berühmteste Akkordfolge der Popmusik: **`I – V – vi – IV`** (in C-Dur: **`C – G – am – F`**). Sie löst sich nie endgültig auf, sondern fließt endlos weiter — perfekt für ganze Refrains! Baue und höre sie direkt unten im Harmonie-Labor.',
              pitfall: 'In **G-Dur** heißt dieselbe Folge **`G – D – em – C`** — die römischen Stufen bleiben exakt gleich, nur der Grundton wandert!',
              takeaway: '`I – V – vi – IV` = die wohl erfolgreichste Pop-Loop-Formel aller Zeiten.',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Die Pop-Folge `I – V – vi – IV` lautet in der Tonart **C-Dur**: `C – G – am – F`.',
                answer: true,
                why: 'Genau! `I = C`, `V = G`, `vi = am`, `IV = F`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Klicke durch die 4 magischen Akkorde in C-Dur und spiele sie direkt auf der Klaviatur an!',
              diagram: {
                type: 'piano',
                title: 'Die 4 magischen Pop-Akkorde in C-Dur (I–V–vi–IV)',
                from: 'C4',
                to: 'E5',
                highlight: [
                  { note: 'C4', label: 'C', tone: 'ok' },
                  { note: 'E4', label: 'E', tone: 'ok' },
                  { note: 'G4', label: 'G', tone: 'ok' },
                ],
                states: [
                  {
                    name: 'I: C-Dur',
                    note: 'Tonika (Zuhause): C – E – G.',
                    highlight: [
                      { note: 'C4', label: 'C', tone: 'ok' },
                      { note: 'E4', label: 'E', tone: 'ok' },
                      { note: 'G4', label: 'G', tone: 'ok' },
                    ],
                  },
                  {
                    name: 'V: G-Dur',
                    note: 'Dominante (Spannung): G – H – D.',
                    highlight: [
                      { note: 'G4', label: 'G', tone: 'warn' },
                      { note: 'H4', label: 'H', tone: 'warn' },
                      { note: 'D5', label: 'D', tone: 'warn' },
                    ],
                  },
                  {
                    name: 'vi: a-Moll',
                    note: 'Tonikaparallele (Emotion): A – C – E.',
                    highlight: [
                      { note: 'A4', label: 'A', tone: 'accent' },
                      { note: 'C5', label: 'C', tone: 'accent' },
                      { note: 'E5', label: 'E', tone: 'accent' },
                    ],
                  },
                  {
                    name: 'IV: F-Dur',
                    note: 'Subdominante (Weite): F – A – C.',
                    highlight: [
                      { note: 'F4', label: 'F', tone: 'primary' },
                      { note: 'A4', label: 'A', tone: 'primary' },
                      { note: 'C5', label: 'C', tone: 'primary' },
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Klassischer Spannungsbogen einer geschlossenen Kadenz.',
              diagram: {
                type: 'flow',
                title: 'Funktions-Ablauf einer Kadenz',
                steps: ['I · Tonika (Ruhe)', 'IV · Subdominante (Aufbruch)', 'V · Dominante (Spannung)', 'I · Tonika (Auflösung)'],
              },
            },
          ],
          score: {
            clef: 'treble',
            key: 'C-Dur',
            time: '4/4',
            caption: 'Pop-Progression I – V – vi – IV in C-Dur mit geschmeidigen Umkehrungen (kaum Handbewegung!).',
            items: [
              { notes: ['C4', 'E4', 'G4'], dur: 4, label: 'I (C)' },
              { notes: ['H3', 'D4', 'G4'], dur: 4, label: 'V (G)' },
              { notes: ['C4', 'E4', 'A4'], dur: 4, label: 'vi (am)' },
              { notes: ['C4', 'F4', 'A4'], dur: 4, label: 'IV (F)' },
            ],
          },
          example: {
            problem: 'Übersetze die Pop-Progression `I – V – vi – IV` aus C-Dur in die Tonart **G-Dur**.',
            steps: [
              'G-Dur-Tonleiter aufschreiben: `G(1) – A(2) – H(3) – C(4) – D(5) – E(6) – Fis(7)`.',
              'Stufen zuordnen (I, IV, V = Dur; vi = Moll): `I = G-Dur`, `V = D-Dur`, `vi = e-Moll`, `IV = C-Dur`.',
            ],
            answer: 'In G-Dur: **`G – D – em – C`**!',
          },
          labs: [
            {
              type: 'musicLab',
              mode: 'chord',
              root: 'C',
              quality: 'Dur',
              ask: 'Baue im Harmonie-Labor erst `I – IV – V – I` und dann `I – V – vi – IV` in C-Dur — schalte danach oben die Tonart auf G-Dur um und höre, wie identisch das Gefühl bleibt!',
            },
          ],
          tasks: [
            {
              type: 'music',
              afterBite: 1,
              prompt: 'Baue die **Dominante (`V`)** der Tonart C-Dur am Klavier: **G-Dur** (`G – H – D`).',
              music: { mode: 'build-chord', root: 'G4', chord: 'Dur' },
              hints: ['G + 4 HT = `H`, + 3 HT = `D` (alle drei Töne sind weiße Tasten!).'],
              explain: '`G – H – D` ist die Dominante (`V`) in C-Dur.',
            },
            {
              type: 'music',
              prompt: 'Baue die emotionale 6. Stufe (`vi`) in C-Dur: **a-Moll** (`A – C – E`).',
              music: { mode: 'build-chord', root: 'A4', chord: 'Moll' },
              hints: ['A + 3 HT = `C`, + 4 HT = `E` (nur weiße Tasten).'],
              explain: '`A – C – E` ist die Tonikaparallele (`vi`) von C-Dur.',
            },
            {
              type: 'music',
              prompt: 'Jetzt in **G-Dur**: Baue die 6. Stufe (`vi`) von G-Dur — **e-Moll** (`E – G – H`)!',
              music: { mode: 'build-chord', root: 'E4', chord: 'Moll' },
              hints: ['`E` (+3 HT → `G`, +4 HT → `H`).'],
              explain: '`E – G – H` ist die `vi`-Stufe in G-Dur!',
            },
            {
              type: 'order',
              prompt: 'Bringe die vier Akkorde der berühmten Pop-Progression **`I – V – vi – IV`** in C-Dur in die richtige Reihenfolge.',
              items: [
                'Takt 1 · I: C-Dur (C–E–G)',
                'Takt 2 · V: G-Dur (G–H–D)',
                'Takt 3 · vi: a-Moll (A–C–E)',
                'Takt 4 · IV: F-Dur (F–A–C)',
              ],
              hints: ['Tonika (`I`) → Dominante (`V`) → Parallele (`vi`) → Subdominante (`IV`).'],
              explain: '`C – G – am – F`: Mit diesen vier Akkorden kannst du sofort loslegen und zahllose Songs begleiten!',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Stufenregel für jede Dur-Tonart.',
              text: 'Die drei Hauptstufen I, IV und V sind in jeder Dur-Tonart immer {{1}}, während die 6. Stufe (vi, die Tonikaparallele) immer {{2}} ist.',
              gaps: [['Dur'], ['Moll']],
              distractors: ['vermindert', 'übermäßig'],
              hints: ['Große römische Ziffern = Dur, kleine römische Ziffern = Moll.'],
              explain: 'Groß = Dur (`I, IV, V`), klein = Moll (`ii, iii, vi`) — diese Regel gilt in allen 12 Dur-Tonarten!',
            },
            {
              type: 'calc',
              problem: 'Welcher Akkord ist die **Dominante (`V`)** in der Tonart **G-Dur**?',
              answer: { type: 'choice', value: 'D-Dur', options: ['C-Dur', 'D-Dur', 'e-Moll', 'A-Dur'] },
              hints: ['Zähle 5 Stufen in G-Dur hoch: `G(1) – A(2) – H(3) – C(4) – D(5)`.'],
              steps: ['Die 5. Stufe von G-Dur ist **`D-Dur`** (`D – Fis – A`).'],
            },
          ],
        }),
      },
    ],
    test: makeSet('smm-st3-test', now, {
      kind: 'music',
      topic: 'Stufentest 3: Tonleitern, Dreiklänge & Kadenzen',
      intro: 'Prüfe dein Können in Tonleitern, Akkordbau, Gehör und Stufentheorie.',
      labs: [],
      tasks: [
        {
          type: 'music',
          prompt: 'Spiele die **D-Dur-Tonleiter** (2 Kreuze: `Fis` und `Cis`) ab `D4` aufwärts!',
          music: { mode: 'build-scale', root: 'D4', scale: 'Dur' },
          hints: ['`D – E – Fis – G – A – H – Cis (– D)`.'],
          explain: 'Stark gespielt! D-Dur mit `Fis` und `Cis` sitzt.',
        },
        {
          type: 'music',
          prompt: 'Baue einen strahlenden **E-Dur**-Dreiklang (`E – Gis – H`).',
          music: { mode: 'build-chord', root: 'E4', chord: 'Dur' },
          hints: ['`E` + 4 Halbtöne = **`Gis`**, + 3 Halbtöne = `H`.'],
          explain: '`E – Gis – H` ist der E-Dur-Dreiklang.',
        },
        {
          type: 'music',
          prompt: 'Höre den Dreiklang ab `D4` an und bestimme sein Tongeschlecht.',
          music: { mode: 'chord-ear', root: 'D4', chord: 'Moll' },
          hints: ['Achte auf die weiche kleine Terz (`D – F – A`).'],
          explain: 'Erklungen ist **d-Moll** (`D – F – A`).',
        },
        {
          type: 'music',
          prompt: 'Baue einen **g-Moll**-Dreiklang (`G – B – D`) mit dem deutschen `B` (`H♭`).',
          music: { mode: 'build-chord', root: 'G4', chord: 'Moll' },
          hints: ['`G` + 3 Halbtöne = **`B` (`H♭`)**, + 4 Halbtöne = `D`.'],
          explain: '`G – B – D` ist reines g-Moll!',
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler bei dieser Akkord-Bestimmung in **F-Dur**.',
          steps: [
            'Wir spielen die Pop-Progression I – V – vi – IV in F-Dur.',
            'Die F-Dur-Tonleiter hat 1 Be (B statt H): F – G – A – B – C – D – E.',
            'Also sind I = F-Dur, V = C-Dur und vi = d-Moll.',
            'Als 4. Stufe (IV) spielen wir deshalb H-Dur.',
          ],
          errorIndex: 3,
          fixes: [
            'Wegen des 1♭-Vorzeichens (`B` statt `H`) ist die 4. Stufe in F-Dur **`B-Dur`** (`B – D – F`), nicht H-Dur!',
            'Die 5. Stufe in F-Dur ist G-Dur.',
            'F-Dur hat keine Moll-Parallele.',
          ],
          correctFix: 0,
          hints: ['Schau dir den 4. Ton der F-Dur-Tonleiter in Schritt 2 genau an!'],
          explain: 'In F-Dur ist das `H` durch `B` ersetzt — daher lautet die Subdominante (`IV`) immer **`B-Dur`**!',
        },
      ],
    }),
    challenge: {
      id: 'smm-ch-3',
      tool: 'math',
      mode: 'mission',
      domain: 'music',
      title: 'Praxis-Mission: Pop-Begleitung & Quintenzirkel',
      goal: 'Wende Quintenzirkel, Umkehrungen und Stufentheorie sicher auf drei echte Praxisfragen an.',
      instructions: 'Löse die drei Aufgaben ohne Nachschauen und hake deine Klavier-Checkliste ab.',
      linkTab: 'sounds',
      questions: [
        {
          prompt: 'Wie lautet die Pop-Progression **`I – V – vi – IV`** in der Tonart **F-Dur** (1♭: B)?',
          options: ['F – C – dm – B', 'F – C – em – B', 'F – G – dm – C', 'F – C – dm – H'],
          correct: 0,
          explain: 'F-Dur-Stufen: `I = F`, `V = C`, `vi = dm`, `IV = B` (`B-Dur`)!',
        },
        {
          prompt: 'Du spielst `C-Dur` in Grundstellung (`C4–E4–G4`) und möchtest mit minimaler Bewegung zu `a-Moll` (`A, C, E`) wechseln. Welche **zwei** Töne bleiben einfach liegen?',
          options: ['E und G', 'C und G', 'C und E'],
          correct: 2,
          explain: 'Zwischen `C-Dur (C–E–G)` und `a-Moll (A–C–E)` sind **`C` und `E`** identisch — nur ein einziger Finger wandert von `G4` auf `A4`!',
        },
        {
          prompt: 'Wie viele Kreuze (`♯`) hat **A-Dur** im Quintenzirkel (`C → G → D → A`)?',
          answer: '3',
          tolerance: 0,
          unit: 'Kreuze',
          explain: 'C (0) → G (1♯) → D (2♯) → **A-Dur (3♯: `Fis, Cis, Gis`)**!',
        },
      ],
      checklist: [
        'C-Dur, G-Dur und F-Dur jeweils sauber aufwärts gespielt und das passende Vorzeichen bewusst gespürt',
        'Die Folge `C – G – am – F` einmal mit ruhigen Umkehrungen gespielt (gemeinsame Töne liegen gelassen)',
        'Im Harmonie-Labor eine Kadenz in Dur und eine in Moll verglichen',
      ],
    },
  };

  // =========================================================================
  // STUFE 4: Groove, Septakkorde & Frei Improvisieren
  // =========================================================================
  const s4: Stage = {
    id: 'smm-st4',
    name: 'Stufe 4: Groove, Septakkorde & Frei Improvisieren',
    goal: 'Septakkorde (maj7, m7, dom7) und Blues-Farben einsetzen, Begleitmuster & Arpeggios mit beiden Händen verbinden und eigene Melodien über die Pentatonik erfinden und transponieren.',
    sheet: `# Klavier & Musiktheorie · Stufe 4 – Spickzettel

- **Die 3 wichtigsten Septakkorde (Vierklänge):**
  - **\`maj7\` (großer Septakkord, \`0–4–7–11\`):** Dur + große Septime (\`C–E–G–H\`) → warm, schwebend, Lo-Fi/Jazz
  - **\`7\` (Dominantseptakkord, \`0–4–7–10\`):** Dur + kleine Septime (\`G–H–D–F\`, \`C–E–G–B\`) → Spannung (Tritonus!) & Blues
  - **\`m7\` (Moll-Septakkord, \`0–3–7–10\`):** Moll + kleine Septime (\`A–C–E–G\`, \`D–F–A–C\`) → samtig, Soul/R&B
- **12-Takt-Blues:** \`4× I7 | 2× IV7 | 2× I7 | 1× V7 | 1× IV7 | 1× I7 | 1× V7\` (in C: \`C7 – F7 – G7\`)
- **Begleitmuster linke Hand:** **Alberti-Bass** \`1–5–3–5\` (\`C–G–E–G\`) · **Balladen-Arpeggio** \`1–5–8\` (\`C3–G3–C4\`) · **Pop-Synkope** (Akzent auf „2-und“)
- **Pentatonik (5 Töne, keine schiefen Halbtöne!):**
  - **Dur-Pentatonik:** Stufen \`1 – 2 – 3 – 5 – 6\` (C-Dur: \`C–D–E–G–A\`)
  - **Moll-Pentatonik:** Stufen \`1 – ♭3 – 4 – 5 – ♭7\` (a-Moll: \`A–C–D–E–G\`)
- **Melodie-Bauplan:** Kurzes Motiv (3–4 Töne) + **Frage** (endet offen auf 3 oder 5) + **Antwort** (landet zuhause auf 1)
- **Transponieren:** In Stufen übersetzen → neue Tonart wählen → Vorzeichen der neuen Tonleiter anwenden`,
    lessons: [
      // ---------------------------------------------------------------------
      // LEKTION 10: Septakkorde, Blues & Jazz-Farben
      // ---------------------------------------------------------------------
      {
        id: 'smm-l10',
        title: 'Septakkorde, Blues & Jazz-Farben',
        goal: 'maj7-, m7- und Dominantseptakkorde (dom7) am Klavier greifen, im Gehör auseinanderhalten und das 12-Takt-Blues-Schema anwenden.',
        set: makeSet('smm-l10-set', now, {
          kind: 'music',
          topic: 'Septakkorde (maj7, dom7, m7) & Blues',
          intro: 'Fügst du einem normalen Dreiklang genau eine vierte Note hinzu, verwandelt sich einfacher Pop-Klang sofort in warmen Jazz, Soul oder erdigen Blues!',
          style: 'classic',
          format: 'deepdive',
          glossary: [
            { term: 'großer Septakkord (maj7)', def: 'Dur-Dreiklang + große Septime (0–4–7–11), z. B. C–E–G–H; klingt warm, weit und schwebend.' },
            { term: 'Dominantseptakkord (7 / dom7)', def: 'Dur-Dreiklang + kleine Septime (0–4–7–10), z. B. G–H–D–F; erzeugt starken Auflösungszug und Blues-Klang.' },
            { term: 'Moll-Septakkord (m7)', def: 'Moll-Dreiklang + kleine Septime (0–3–7–10), z. B. A–C–E–G; klingt samtig, modern und entspannt.' },
          ],
          bites: [
            {
              title: 'Die drei Vierklang-Farben: maj7, dom7 und m7',
              text: 'Ein **Septakkord** stapelt auf Grundton, Terz und Quinte noch die **7. Stufe (Septime)** oben drauf:\n- **`maj7` (`0–4–7–11`)**: Dur + **große Septime** (1 HT unter der Oktave, z. B. `C–E–G–H`) → warm, träumerisch, Lo-Fi & Jazz-Ballade.\n- **`7` / Dominantsept (`0–4–7–10`)**: Dur + **kleine Septime** (2 HT unter der Oktave, z. B. `C–E–G–B` oder `G–H–D–F`) → Spannung, Drive & Blues!\n- **`m7` (`0–3–7–10`)**: Moll + **kleine Septime** (z. B. `A–C–E–G` oder `D–F–A–C`) → samtig, Soul & Neo-Soul.',
              analogy: 'Dreiklänge sind die Grundfarben Rot/Blau/Gelb — die Septime ist der Lichtfilter, der sofort Abendstimmung, Regen-Café oder Blues-Club erzeugt.',
              takeaway: '`maj7` = `0–4–7–11` · `dom7` = `0–4–7–10` · `m7` = `0–3–7–10`.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche vier weißen Tasten bilden zusammen den samtigen **Am7**-Akkord (`0–3–7–10`)?',
                options: ['A – C – E – G', 'A – C – E – Gis', 'A – Cis – E – G'],
                correct: 0,
                why: '`A–C–E` (a-Moll) plus kleine Septime `G` (2 HT unter A) → **`A – C – E – G`**!',
              },
            },
            {
              title: 'Warum G7 so magnetisch nach C-Dur zieht',
              text: 'In `G7` (`G – H – D – F`) passiert etwas Magisches: Zwischen der Terz **`H`** und der Septime **`F`** liegt ein **Tritonus** (`6` Halbtöne)! Diese Reibung will sich in entgegengesetzte Richtungen auflösen: **`H` steigt 1 HT auf `C`**, **`F` fällt 1 HT auf `E`** — du landest mitten in `C-Dur`! Darum ist `V7 → I` der stärkste Schluss-Magnet der Musik.',
              contrast: {
                myth: 'Eine Dissonanz wie der Tritonus klingt einfach falsch und sollte vermieden werden.',
                reality: 'Gerade der versteckte Tritonus in `V7` erzeugt erst das befriedigende Gefühl, wenn der Akkord sich nach `I` auflöst!',
              },
              takeaway: 'In `G7` zieht der Tritonus `H + F` magnetisch in die Ziel-Terz `C + E` von C-Dur.',
              check: {
                type: 'tf',
                statement: 'Im Dominantseptakkord `G7` (`G–H–D–F`) steckt zwischen `H` und `F` ein Tritonus (6 Halbtöne).',
                answer: true,
                why: 'Genau! Dieser Tritonus ist der Motor hinter jeder `V7 → I`-Auflösung.',
              },
            },
            {
              title: 'Das 12-Takt-Blues-Schema (I7 – IV7 – V7)',
              text: 'Der Blues macht den spannungsreichen **Dominantseptakkord (`7`)** sogar zum Zuhause! Alle drei Stufen bekommen die kleine Septime (in C-Blues: **`C7`, `F7`, `G7`**) in einer festen 12-Takt-Form:\n- **Takte 1–4:** `I7 – I7 – I7 – I7` (oder Takt 2 `IV7`)\n- **Takte 5–8:** `IV7 – IV7 – I7 – I7`\n- **Takte 9–12 (Turnaround):** `V7 – IV7 – I7 – V7` (zurück an den Anfang!)',
              pitfall: 'In einem C-Blues brauchst du für `C7` (`C–E–G–B`) das **`B` (`H♭`)** und für `F7` (`F–A–C–Es`) das **`Es`** — genau diese „abgesenkten“ Septimen geben den erdigen Blues-Charakter!',
              takeaway: '12-Takt-Blues = `4× I7 | 2× IV7 | 2× I7 | V7 – IV7 – I7 – V7`.',
              check: {
                type: 'choice',
                q: 'Welche drei Dominantseptakkorde tragen einen **12-Takt-Blues in C** (`I7 – IV7 – V7`)?',
                options: ['C7 – F7 – G7', 'Cmaj7 – Fmaj7 – Gmaj7', 'C7 – D7 – E7'],
                correct: 0,
                why: 'Stufe I = `C7`, Stufe IV = `F7`, Stufe V = `G7`!',
              },
            },
          ],
          figures: [
            {
              caption: 'Klicke durch alle vier Septakkorde auf der Klaviatur und höre den Unterschied zwischen schwebendem maj7, Blues-7 und samtigem m7!',
              diagram: {
                type: 'piano',
                title: 'Septakkord-Farben auf dem Klavier',
                from: 'C4',
                to: 'G5',
                highlight: [
                  { note: 'C4', label: '1 C', tone: 'ok' },
                  { note: 'E4', label: '3 E', tone: 'ok' },
                  { note: 'G4', label: '5 G', tone: 'ok' },
                  { note: 'H4', label: '7 H', tone: 'primary' },
                ],
                states: [
                  {
                    name: 'Cmaj7 (0–4–7–11)',
                    note: 'Dur + große Septime H: warm, offen, Lo-Fi & Jazz.',
                    highlight: [
                      { note: 'C4', label: '1', tone: 'ok' },
                      { note: 'E4', label: '3', tone: 'ok' },
                      { note: 'G4', label: '5', tone: 'ok' },
                      { note: 'H4', label: '7', tone: 'primary' },
                    ],
                  },
                  {
                    name: 'C7 / dom7 (0–4–7–10)',
                    note: 'Dur + kleine Septime B (H♭): Spannung & Blues!',
                    highlight: [
                      { note: 'C4', label: '1', tone: 'ok' },
                      { note: 'E4', label: '3', tone: 'ok' },
                      { note: 'G4', label: '5', tone: 'ok' },
                      { note: 'B4', label: '♭7', tone: 'warn' },
                    ],
                  },
                  {
                    name: 'Cm7 (0–3–7–10)',
                    note: 'Moll + kleine Septime B: samtig, Soul & R&B.',
                    highlight: [
                      { note: 'C4', label: '1', tone: 'accent' },
                      { note: 'Es4', label: '♭3', tone: 'accent' },
                      { note: 'G4', label: '5', tone: 'accent' },
                      { note: 'B4', label: '♭7', tone: 'warn' },
                    ],
                  },
                  {
                    name: 'G7 (V7 → C)',
                    note: 'G–H–D–F: Der Tritonus H–F zieht magnetisch in C–E!',
                    highlight: [
                      { note: 'G4', label: '1', tone: 'primary' },
                      { note: 'H4', label: '3!', tone: 'bad' },
                      { note: 'D5', label: '5', tone: 'primary' },
                      { note: 'F5', label: '♭7!', tone: 'bad' },
                    ],
                  },
                ],
              },
            },
          ],
          score: {
            clef: 'treble',
            time: '4/4',
            caption: 'Direkter Klangvergleich: Cmaj7 (warm), C7 (Blues-Zug), Cm7 (Soul) und G7 (Dominantspannung).',
            items: [
              { notes: ['C4', 'E4', 'G4', 'H4'], dur: 2, label: 'Cmaj7' },
              { notes: ['C4', 'E4', 'G4', 'B4'], dur: 2, label: 'C7' },
              { notes: ['C4', 'Es4', 'G4', 'B4'], dur: 2, label: 'Cm7' },
              { notes: ['G4', 'H4', 'D5', 'F5'], dur: 2, label: 'G7' },
            ],
          },
          example: {
            problem: 'Baue einen **d-Moll-Septakkord (`Dm7`)** aus der Formel `0 – 3 – 7 – 10`.',
            steps: [
              'Starte mit dem d-Moll-Dreiklang: `D – F – A` (`0 – 3 – 7`).',
              'Ergänze die kleine Septime (`+10 HT` über D, oder einfacher: `2 HT` unter dem oberen `D`) → **`C`**!',
            ],
            answer: '`D – F – A – C` (alle vier Töne liegen auf weißen Tasten!).',
          },
          labs: [],
          tasks: [
            {
              type: 'music',
              afterBite: 0,
              prompt: 'Baue den schwebenden Jazz-Akkord **Cmaj7** (`C – E – G – H`).',
              music: { mode: 'build-chord', root: 'C4', chord: 'großer Septakkord' },
              hints: ['C-Dur (`C–E–G`) plus große Septime `H` (1 HT unter dem oberen `C`).'],
              explain: '`C – E – G – H` — der unverwechselbare, warme Klang von `Cmaj7`!',
            },
            {
              type: 'music',
              prompt: 'Baue die Spannungsmaschine **G7** (Dominantseptakkord: `G – H – D – F`).',
              music: { mode: 'build-chord', root: 'G4', chord: 'Dominantseptakkord' },
              hints: ['G-Dur (`G–H–D`) plus kleine Septime `F` (alle vier Töne sind weiße Tasten!).'],
              explain: '`G – H – D – F` — dein wichtigster Auflösungsakkord (`V7`) in C-Dur!',
            },
            {
              type: 'music',
              prompt: 'Baue den samtigen Soul-Akkord **Am7** (`A – C – E – G`).',
              music: { mode: 'build-chord', root: 'A4', chord: 'Moll-Septakkord' },
              hints: ['a-Moll (`A–C–E`) plus kleine Septime `G` (2 HT unter A).'],
              explain: '`A – C – E – G` ist der butterweiche `Am7`-Vierklang!',
            },
            {
              type: 'music',
              prompt: 'Jetzt für den 12-Takt-Blues: Baue **C7** (`C – E – G – B`)!',
              music: { mode: 'build-chord', root: 'C4', chord: 'Dominantseptakkord' },
              hints: ['C-Dur (`C–E–G`) plus kleine Septime **`B` (`H♭`)** — die schwarze Taste links vom H!'],
              explain: '`C – E – G – B` — sofort erkennbarer Blues-Drive!',
            },
            {
              type: 'music',
              prompt: 'Gehör-Check 1: Höre genau auf die schwebende Septime über `C4` — welcher Vierklang erklingt?',
              music: { mode: 'chord-ear', root: 'C4', chord: 'großer Septakkord' },
              hints: ['Klingt sehr warm, verträumt und edel — ohne Blues-Schärfe!'],
              explain: 'Erklungen ist ein **großer Septakkord (`Cmaj7`)** (`C – E – G – H`).',
            },
            {
              type: 'music',
              prompt: 'Gehör-Check 2: Höre diesen weichen Vierklang ab `D4` und bestimme seine Art.',
              music: { mode: 'chord-ear', root: 'D4', chord: 'Moll-Septakkord' },
              hints: ['Sanftes Moll mit entspannter kleiner Septime (`D – F – A – C`).'],
              explain: 'Das war ein **Moll-Septakkord (`Dm7`)** (`D – F – A – C`).',
            },
          ],
        }),
      },

      // ---------------------------------------------------------------------
      // LEKTION 11: Liedbegleitung & Arpeggio-Muster für linke & rechte Hand
      // ---------------------------------------------------------------------
      {
        id: 'smm-l11',
        title: 'Liedbegleitung & Arpeggio-Muster für linke & rechte Hand',
        goal: 'Block-Akkorde in lebendige Pop-Grooves, Alberti-Bässe und fließende 1–5–8-Arpeggios verwandeln und beide Hände rhythmisch koordinieren.',
        set: makeSet('smm-l11-set', now, {
          kind: 'music',
          topic: 'Begleitmuster, Arpeggios & Klavier-Groove',
          intro: 'Zwischen „Anfänger-Akkorden“ und einem Gänsehaut-Arrangement liegt meistens nicht ein einziger neuer Akkord — sondern das richtige Begleitmuster!',
          style: 'classic',
          format: 'workshop',
          glossary: [
            { term: 'Arpeggio', def: 'Gebrochener Akkord (ital. „wie auf der Harfe“): Die Akkordtöne erklingen fließend nacheinander statt gleichzeitig.' },
            { term: 'Alberti-Bass', def: 'Klassisches Achtel-Muster für die linke Hand in der Reihenfolge Grundton – Quinte – Terz – Quinte (1–5–3–5).' },
            { term: 'Synkope', def: 'Betonung auf einer unbetonten Zählzeit (z. B. auf „2-und“), die dem Pop-Klavier sofort Schwung verleiht.' },
          ],
          bites: [
            {
              title: 'Drei sofort einsatzbereite Begleitmuster für jede Stimmung',
              text: 'Denselben `C-Dur`-Akkord kannst du auf drei völlig verschiedene Arten begleiten:\n1. **Pop-Viertel-Puls:** Linke Hand hält den Grundton (`C3` oder Oktave `C2+C3`), rechte Hand spielt ruhige, federnde Viertel-Akkorde (`1 – 2 – 3 – 4`).\n2. **Synkopischer Radio-Pop:** Rechte Hand zieht den dritten Anschlag eine Achtel vor — auf das **„2-und“** (`1 – 2 – & – 4`)! Sofort entsteht Vorwärtsdrang.\n3. **Balladen-Arpeggio (`1 – 5 – 8`):** Linke Hand rollt weich **Grundton – Quinte – Oktave** (`C3 – G3 – C4`) nach oben — klingt sofort wie Filmmusik!',
              analogy: 'Wie drei verschiedene Kamerafahrten für dieselbe Landschaft: Standbild (Block), rhythmischer Schnitt (Pop) oder sanfte Drohnenfahrt (Arpeggio).',
              takeaway: 'Die Wahl zwischen Block, Synkope und Arpeggio entscheidet über Energie und Charakter deiner Begleitung.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche drei Stufen spielt die linke Hand beim beliebten **Balladen-Arpeggio (`1 – 5 – 8`)** über C-Dur?',
                options: ['C3 – D3 – E3', 'C3 – G3 – C4', 'C3 – E3 – G3'],
                correct: 1,
                why: 'Grundton (`1 = C3`) – Quinte (`5 = G3`) – Oktave (`8 = C4`) öffnet den Klang wunderbar weit!',
              },
            },
            {
              title: 'Der Alberti-Bass (1–5–3–5): Mozarts Geheimwaffe',
              text: 'Ein Klassiker, der in hunderten Sonaten und modernen Pop-Stücken steckt, ist der **Alberti-Bass**: Du löst einen Dreiklang in gleichmäßige Achtel auf — immer in der Wellenbewegung **Tief – Hoch – Mitte – Hoch** (`1 – 5 – 3 – 5`, in C-Dur: **`C3 – G3 – E3 – G3`**). Das hält das Tempo mühelos am Laufen, ohne schwerfällig zu klingen.',
              pitfall: 'Spiele die linke Hand beim Alberti-Bass bewusst **leiser** als die Melodie rechts — Begleitung trägt, sie übertönt nicht!',
              takeaway: 'Alberti-Bass = **`1 – 5 – 3 – 5`** (Grundton – Quinte – Terz – Quinte) in fließenden Achteln.',
              check: {
                type: 'choice',
                q: 'Wie lautet ein korrekter **Alberti-Bass (`1 – 5 – 3 – 5`)** für einen **F-Dur**-Akkord (`F – A – C`)?',
                options: ['F – A – C – A', 'F – C – A – C', 'C – F – A – F'],
                correct: 1,
                why: '1 (Grundton) = `F`, 5 (Quinte) = `C`, 3 (Terz) = `A`, 5 = `C` → **`F – C – A – C`**!',
              },
            },
            {
              title: 'Block vs. Arpeggio direkt im Harmonie-Labor vergleichen',
              text: 'Höre dir denselben Akkordverlauf gleich unten einmal als **Block-Akkord** und einmal als **Arpeggio** an! Achte beim Nachspielen mit beiden Händen immer auf den gemeinsamen Ankerpunkt auf Schlag **1** — wenn beide Hände auf der `1` sauber zusammen starten, läuft der Rest des Taktes wie auf Schienen.',
              takeaway: 'Gemeinsame `1` als Takt-Anker + linke Hand leiser als rechte Hand = professioneller Klavierklang.',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Bei einem Arpeggio erklingen die Töne eines Akkords nacheinander statt gleichzeitig als Block.',
                answer: true,
                why: 'Genau! *Arpeggiare* bedeutet auf Italienisch „wie auf der Harfe spielen“.',
              },
            },
          ],
          figures: [
            {
              caption: 'Klicke durch Balladen-Arpeggio (1–5–8), Alberti-Bass (1–5–3–5) und Zweihand-Aufteilung auf der Klaviatur!',
              diagram: {
                type: 'piano',
                title: 'Begleitmuster für linke & rechte Hand',
                from: 'C3',
                to: 'C5',
                highlight: [
                  { note: 'C3', label: '1', tone: 'ok' },
                  { note: 'G3', label: '5', tone: 'primary' },
                  { note: 'C4', label: '8', tone: 'accent' },
                ],
                states: [
                  {
                    name: '1–5–8 Ballade (links)',
                    note: 'Weites Arpeggio: Grundton C3 – Quinte G3 – Oktave C4.',
                    highlight: [
                      { note: 'C3', label: '1', tone: 'ok' },
                      { note: 'G3', label: '5', tone: 'primary' },
                      { note: 'C4', label: '8', tone: 'accent' },
                    ],
                  },
                  {
                    name: 'Alberti-Bass (1–5–3–5)',
                    note: 'Wellenbewegung: C3 – G3 – E3 – G3 in gleichmäßigen Achteln.',
                    highlight: [
                      { note: 'C3', label: '1', tone: 'ok' },
                      { note: 'E3', label: '3', tone: 'warn' },
                      { note: 'G3', label: '5', tone: 'primary' },
                    ],
                  },
                  {
                    name: 'Zweihand-Pop (L + R)',
                    note: 'Links stabiler Quint-Bass (C3+G3), rechts warmer Dreiklang (C4–E4–G4).',
                    highlight: [
                      { note: 'C3', label: 'L1', tone: 'primary' },
                      { note: 'G3', label: 'L5', tone: 'primary' },
                      { note: 'C4', label: 'R1', tone: 'ok' },
                      { note: 'E4', label: 'R3', tone: 'ok' },
                      { note: 'G4', label: 'R5', tone: 'ok' },
                    ],
                  },
                ],
              },
            },
          ],
          score: {
            clef: 'bass',
            time: '4/4',
            caption: 'Takt 1: Alberti-Bass in C-Dur (1–5–3–5) · Takt 2: Balladen-Arpeggio (1–5–8) auf C und F.',
            items: [
              { notes: ['C3'], dur: 0.5, label: '1' },
              { notes: ['G3'], dur: 0.5, label: '5' },
              { notes: ['E3'], dur: 0.5, label: '3' },
              { notes: ['G3'], dur: 0.5, label: '5' },
              { notes: ['C3'], dur: 0.5, label: '1' },
              { notes: ['G3'], dur: 0.5, label: '5' },
              { notes: ['E3'], dur: 0.5, label: '3' },
              { notes: ['G3'], dur: 0.5, label: '5' },
              { notes: ['C3'], dur: 0.5, label: 'C' },
              { notes: ['G3'], dur: 0.5, label: 'G' },
              { notes: ['C4'], dur: 1, label: 'C' },
              { notes: ['F2'], dur: 0.5, label: 'F' },
              { notes: ['C3'], dur: 0.5, label: 'C' },
              { notes: ['F3'], dur: 1, label: 'F' },
            ],
          },
          example: {
            problem: 'Verwandle den Akkord `a-Moll (A – C – E)` in einen Alberti-Bass (`1 – 5 – 3 – 5`) für die linke Hand.',
            steps: [
              'Töne von a-Moll sortieren: `1 = A2`, `3 = C3`, `5 = E3`.',
              'In die Alberti-Reihenfolge `1 – 5 – 3 – 5` bringen: **`A2 – E3 – C3 – E3`**.',
            ],
            answer: '`A2 – E3 – C3 – E3` in fließenden, weichen Achteln!',
          },
          labs: [
            {
              type: 'musicLab',
              mode: 'chord',
              root: 'C',
              quality: 'Dur',
              ask: 'Wähle im Harmonie-Labor oben „Arpeggio“ statt „Block“ und höre dir `I – V – vi – IV` an — spiele dazu auf einem imaginären oder echten Klavier den Grundton auf jeder 1 mit!',
            },
          ],
          tasks: [
            {
              type: 'music',
              afterBite: 1,
              prompt: 'Spiele den klassischen **Alberti-Bass** in C-Dur (`C3 – G3 – E3 – G3`) im Bassschlüssel!',
              music: { mode: 'play-notes', notes: ['C3', 'G3', 'E3', 'G3'], clef: 'bass' },
              hints: ['Muster `1 – 5 – 3 – 5`: `C3` (tief) → `G3` (hoch) → `E3` (Mitte) → `G3` (hoch).'],
              explain: 'Geschmeidig! Genau so begleitet Mozart unzählige Klaviermelodien.',
            },
            {
              type: 'music',
              prompt: 'Spiele das weite **Balladen-Arpeggio** in C-Dur (`C3 – G3 – C4 – G3`) im Bassschlüssel!',
              music: { mode: 'play-notes', notes: ['C3', 'G3', 'C4', 'G3'], clef: 'bass' },
              hints: ['Grundton `C3`, Quinte `G3`, Oktave `C4` (1. Hilfslinie über dem Bass), zurück auf `G3`.'],
              explain: 'Wunderschön offen! Dieses `1–5–8–5`-Muster passt sofort unter fast jede Pop-Ballade.',
            },
            {
              type: 'music',
              prompt: 'Pop-Groove mit Synkope: Klopfe diesen treibenden Begleitrhythmus nach (`Viertel – Achtel – Viertel – Achtel – Viertel`)!',
              music: { mode: 'rhythm', beats: [1, 0.5, 1, 0.5, 1], tempo: 80 },
              hints: ['Höre genau auf den vorgezogenen dritten Schlag — typischer Pop-Klavier-Bounce!'],
              explain: 'Groovt! Genau diese leichte Verschiebung macht aus trockenen Vierteln echte Pop-Begleitung.',
            },
            {
              type: 'music',
              prompt: 'Fließendes Achtel-Arpeggio: Klopfe `4 Achtel + 2 Viertel` (`1-und 2-und 3 4`) sauber im Takt!',
              music: { mode: 'rhythm', beats: [0.5, 0.5, 0.5, 0.5, 1, 1], tempo: 76 },
              hints: ['Erst vier zügige, gleichmäßige Achtelschläge, dann zwei ruhige Viertelschläge.'],
              explain: 'Präzise auf den Punkt — perfektes Timing für gebrochene Akkorde!',
            },
            {
              type: 'classify',
              prompt: 'Ordne die Begleit-Techniken ihrem typischen Klangcharakter zu.',
              groups: ['Ruhig & fließend (Ballade / Klassik)', 'Treibend & rhythmisch (Pop / Groove)'],
              items: [
                { text: '1–5–8-Arpeggio in der linken Hand', group: 0 },
                { text: 'Alberti-Bass (1–5–3–5) leise in Achteln', group: 0 },
                { text: 'Synkopierte Akkordschläge auf „2-und“', group: 1 },
                { text: 'Pulsierende Viertel-Akkorde mit Oktav-Bass', group: 1 },
              ],
              hints: ['Aufgerollte Einzeltöne wirken fließend, gebündelte Akzente treibend.'],
              explain: 'Mit beiden Werkzeugen in der Tasche kannst du jedem Song exakt die passende Energie geben!',
            },
          ],
        }),
      },

      // ---------------------------------------------------------------------
      // LEKTION 12: Melodie erfinden, Transponieren & dein eigenes Stück
      // ---------------------------------------------------------------------
      {
        id: 'smm-l12',
        title: 'Melodie erfinden, Transponieren & dein eigenes Stück',
        goal: 'Mit der Dur- und Moll-Pentatonik frei improvisieren, Frage-Antwort-Melodien komponieren und eigene Ideen sicher in andere Tonarten transponieren.',
        set: makeSet('smm-l12-set', now, {
          kind: 'music',
          topic: 'Pentatonik, Improvisation & Transponieren',
          intro: 'Jetzt schließt sich der Kreis: Du liest nicht nur fremde Noten — du erfindest deine eigene Musik und nimmst sie frei in jede Tonart mit!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Dein erstes eigenes Klavierstück',
            role: 'Komponist:in & Improvisator:in',
            setting: 'Das Musik-Labor steht bereit für deine eigene 4-Takt-Idee',
            goal: 'Über die Pentatonik sicher improvisieren, Frage & Antwort formen und Melodien transponieren',
          },
          glossary: [
            { term: 'Pentatonik', def: 'Fünfton-Tonleiter ohne die spannungsgeladenen Halbtonschritte (Dur-Pentatonik: 1–2–3–5–6; Moll-Pentatonik: 1–♭3–4–5–♭7).' },
            { term: 'Motiv (Frage & Antwort)', def: 'Kurze rhythmisch-melodische Idee, die erst offen endet (Frage, z. B. auf Stufe 5) und dann geschlossen landet (Antwort auf Stufe 1).' },
            { term: 'Transponieren', def: 'Ein Stück oder eine Melodie unter Beibehaltung aller Abstände und Stufen in eine höhere oder tiefere Tonart versetzen.' },
          ],
          bites: [
            {
              title: 'Die Pentatonik: 5 Töne, 0 falsche Noten!',
              text: 'Warum klingt Improvisieren am Anfang manchmal „schief“? Meist wegen der beiden Halbton-Reibetöne (Stufe 4 und 7 in Dur). Lässt du genau diese zwei weg, bleibt die magische **Pentatonik** (5 Töne):\n- **C-Dur-Pentatonik:** `C – D – E – G – A` (Stufen `1 – 2 – 3 – 5 – 6`)\n- **a-Moll-Pentatonik:** `A – C – D – E – G` (exakt dieselben 5 Töne, ab `A` gedacht!)\nBonus-Trick: Alle **fünf schwarzen Tasten** zusammen bilden übrigens direkt eine fertige **`Fis`-Dur-Pentatonik** — du kannst darauf sofort drauflos improvisieren!',
              analogy: 'Wie ein Spielplatz mit weicher Polsterung: Egal welche Taste der Pentatonik du über `C – G – am – F` spielst, sie harmoniert sofort.',
              takeaway: 'Dur-Pentatonik = `1–2–3–5–6` (`C–D–E–G–A`) · Moll-Pentatonik = `1–♭3–4–5–♭7` (`A–C–D–E–G`).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche zwei Töne der C-Dur-Tonleiter werden für die **C-Dur-Pentatonik** weggelassen?',
                options: ['D und G', 'F und H', 'E und A'],
                correct: 1,
                why: 'Genau `F` (Stufe 4) und `H` (Stufe 7) — also der eingebaute Tritonus — fallen weg; übrig bleiben `C – D – E – G – A`!',
              },
            },
            {
              title: 'Das Geheimnis guter Melodien: Motiv, Frage & Antwort',
              text: 'Stark wirkende Melodien sind selten kompliziert — sie erzählen eine kurze Geschichte:\n1. **Kurzes Motiv:** 3–4 Töne mit markantem Rhythmus und überwiegend **Schritten** + einem gezielten Sprung.\n2. **Frage (Takt 1–2):** Endet „in der Luft“ (z. B. auf der Quinte `G` oder Terz `E`) — man will weiterhören!\n3. **Antwort (Takt 3–4):** Greift das Motiv auf und landet ruhig auf dem **Grundton (`C`)** — das fühlt sich rund und fertig an!',
              analogy: 'Wie ein Gespräch: „Gehen wir heute raus?“ (Stimme geht hoch = Frage) — „Ja, die Sonne scheint!“ (Stimme geht runter = Antwort).',
              takeaway: 'Wiederhole deinen Rhythmus, variiere die Töne — ende erst offen (Frage), dann auf dem Grundton (Antwort).',
              check: {
                type: 'tf',
                statement: 'Eine musikalische „Antwort“-Phrase wirkt besonders abgeschlossen, wenn sie auf dem **Grundton (1. Stufe)** landet.',
                answer: true,
                why: 'Genau! Der Grundton vermittelt sofort Ruhe und Ankunft.',
              },
            },
            {
              title: 'Transponieren in 3 Schritten — und live im Melodie-Labor testen',
              text: 'Ist dir eine Melodie zum Singen zu tief oder passt besser in G-Dur? Beim **Transponieren** übersetzt du sie kurz in **Tonleiter-Stufen**: Aus `C – D – E – G` in C-Dur wird `1 – 2 – 3 – 5`. Übertragen nach **F-Dur** (`F–G–A–B–C–D–E`) ergibt `1 – 2 – 3 – 5` sofort **`F – G – A – C`**! Baue deine eigene 8-Step-Melodie direkt im Labor unten und schalte live die Tonart um!',
              takeaway: 'Transponieren = Töne als Stufen lesen → neue Tonleiter nehmen → Stufen abspielen!',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Die Melodie `C – E – G` (Stufen `1 – 3 – 5` in C-Dur) wird nach **G-Dur** transponiert. Wie lauten die drei neuen Töne?',
                options: ['G – A – C', 'G – H – D', 'G – B – D'],
                correct: 1,
                why: 'In G-Dur (`G–A–H–C–D–E–Fis`) sind Stufe 1, 3 und 5 exakt **`G – H – D`**!',
              },
            },
          ],
          figures: [
            {
              caption: 'Umschaltbare Improvisations-Klaviatur: Teste C-Dur-Pentatonik, a-Moll-Pentatonik und den Schwarze-Tasten-Trick!',
              diagram: {
                type: 'piano',
                title: 'Pentatonik-Spielplätze zum freien Improvisieren',
                from: 'A3',
                to: 'E5',
                highlight: [
                  { note: 'C4', label: '1 C', tone: 'ok' },
                  { note: 'D4', label: '2 D', tone: 'primary' },
                  { note: 'E4', label: '3 E', tone: 'primary' },
                  { note: 'G4', label: '5 G', tone: 'primary' },
                  { note: 'A4', label: '6 A', tone: 'primary' },
                  { note: 'C5', label: '8 C', tone: 'ok' },
                ],
                states: [
                  {
                    name: 'C-Dur-Pentatonik',
                    note: 'C – D – E – G – A (– C): Passt über C – G – am – F!',
                    highlight: [
                      { note: 'C4', label: '1', tone: 'ok' },
                      { note: 'D4', label: '2', tone: 'primary' },
                      { note: 'E4', label: '3', tone: 'primary' },
                      { note: 'G4', label: '5', tone: 'primary' },
                      { note: 'A4', label: '6', tone: 'primary' },
                      { note: 'C5', label: '8', tone: 'ok' },
                    ],
                  },
                  {
                    name: 'a-Moll-Pentatonik',
                    note: 'A – C – D – E – G (– A): Ideal für Rock-, Pop- & Blues-Solos!',
                    highlight: [
                      { note: 'A3', label: '1', tone: 'accent' },
                      { note: 'C4', label: '♭3', tone: 'primary' },
                      { note: 'D4', label: '4', tone: 'primary' },
                      { note: 'E4', label: '5', tone: 'primary' },
                      { note: 'G4', label: '♭7', tone: 'primary' },
                      { note: 'A4', label: '8', tone: 'accent' },
                    ],
                  },
                  {
                    name: 'Schwarze-Tasten-Trick',
                    note: 'Alle 5 schwarzen Tasten allein bilden die Fis-Dur-Pentatonik — klingt immer magisch!',
                    highlight: [
                      { note: 'Fis4', label: '1', tone: 'warn' },
                      { note: 'Gis4', label: '2', tone: 'warn' },
                      { note: 'Ais4', label: '3', tone: 'warn' },
                      { note: 'Cis5', label: '5', tone: 'warn' },
                      { note: 'Dis5', label: '6', tone: 'warn' },
                    ],
                  },
                ],
              },
            },
          ],
          score: {
            clef: 'treble',
            key: 'C-Dur',
            time: '4/4',
            caption: 'Frage-&-Antwort-Melodie aus der C-Dur-Pentatonik: Takt 1–2 fragt offen auf G4, Takt 3–4 antwortet ruhig auf C4.',
            items: [
              { notes: ['C4'], dur: 1, label: 'Frage' },
              { notes: ['E4'], dur: 1, label: 'E' },
              { notes: ['G4'], dur: 1.5, label: 'G' },
              { notes: ['A4'], dur: 0.5, label: 'A' },
              { notes: ['G4'], dur: 2, label: 'offen (5)' },
              { notes: ['E4'], dur: 1, label: 'Antwort' },
              { notes: ['G4'], dur: 1, label: 'G' },
              { notes: ['E4'], dur: 1, label: 'E' },
              { notes: ['D4'], dur: 1, label: 'D' },
              { notes: ['C4'], dur: 4, label: 'Zuhause (1)' },
            ],
          },
          example: {
            problem: 'Transponiere das pentatonische Motiv `C4 – D4 – E4 – G4` (in C-Dur) nach **F-Dur**.',
            steps: [
              'Stufen in C-Dur bestimmen: `C(1) – D(2) – E(3) – G(5)`.',
              'F-Dur-Tonleiter anwenden (`F(1) – G(2) – A(3) – B(4) – C(5) – D(6) – E(7)`).',
              'Stufen `1 – 2 – 3 – 5` in F-Dur ablesen: **`F4 – G4 – A4 – C5`**!',
            ],
            answer: '`F4 – G4 – A4 – C5` (exakt dieselbe Melodie, eine Quarte höher!).',
          },
          labs: [
            {
              type: 'musicLab',
              mode: 'scale',
              root: 'C',
              quality: 'Dur',
              ask: 'Komponiere im Melodie-Labor eine eigene 8-Step-Melodie (Frage in Schritt 1–4, Antwort bis zum Grundton in Schritt 5–8) und wechsle danach oben die Tonart auf G-Dur oder a-Moll, um dein Stück live zu transponieren!',
            },
          ],
          tasks: [
            {
              type: 'music',
              afterBite: 0,
              prompt: 'Spiele die **C-Dur-Pentatonik** (`C – D – E – G – A`) aufwärts ab `C4`!',
              music: { mode: 'build-scale', root: 'C4', scale: 'Dur-Pentatonik' },
              hints: ['Lass `F` und `H` weg: `C – D – E – G – A` (optional mit oberem `C5`).'],
              explain: 'Deine 5 sicheren Improvisations-Töne über C-Dur sitzen!',
            },
            {
              type: 'music',
              prompt: 'Spiele die **a-Moll-Pentatonik** (`A – C – D – E – G`) aufwärts ab `A4` — die beliebteste Solo-Leiter für Blues, Rock & Pop!',
              music: { mode: 'build-scale', root: 'A4', scale: 'Moll-Pentatonik' },
              hints: ['Nur weiße Tasten ohne `H` und `F`: `A – C – D – E – G` (optional bis `A5`).'],
              explain: 'Exakt! Mit dieser 5-Ton-Leiter kannst du über jeden a-Moll- oder C-Dur-Groove solieren.',
            },
            {
              type: 'music',
              prompt: 'Transponier-Praxis: Spiele jetzt die **G-Dur-Pentatonik** (`G – A – H – D – E`) ab `G4` aufwärts!',
              music: { mode: 'build-scale', root: 'G4', scale: 'Dur-Pentatonik' },
              hints: ['Stufen `1 – 2 – 3 – 5 – 6` in G-Dur (`C` und `Fis` fallen weg!): `G – A – H – D – E`.'],
              explain: 'Stark! Du hast die Dur-Pentatonik fehlerfrei nach G-Dur übertragen.',
            },
            {
              type: 'music',
              prompt: 'Spiele diese pentatonische Frage-&-Antwort-Phrase vom Blatt (`C4 – E4 – G4 – A4 – G4 – C5`)!',
              music: { mode: 'play-notes', notes: ['C4', 'E4', 'G4', 'A4', 'G4', 'C5'], clef: 'treble' },
              hints: ['Alles Töne der C-Dur-Pentatonik — der Zielton `C5` liegt im 3. Zwischenraum!'],
              explain: 'Klingt sofort wie ein eingängiger Refrain!',
            },
            {
              type: 'music',
              prompt: 'Transponierte Melodie spielen: Spiele die nach **F-Dur** versetzte Pentatonik-Linie `F4 – G4 – A4 – C5 – A4 – F4`!',
              music: { mode: 'play-notes', notes: ['F4', 'G4', 'A4', 'C5', 'A4', 'F4'], clef: 'treble' },
              hints: ['Starte im 1. Zwischenraum (`F4`), hoch bis `C5` (3. Raum) und symmetrisch zurück zu `F4`.'],
              explain: 'Super! Stufen `1–2–3–5–3–1` in F-Dur sauber vom Blatt gespielt.',
            },
            {
              type: 'order',
              prompt: 'Bringe die 4 Arbeitsschritte zum Komponieren deines eigenen 4-Takt-Klavierstücks in die musikalisch sinnvollste Reihenfolge.',
              items: [
                '1. Tonart & 4-Takt-Akkordfolge wählen (z. B. C – G – am – F)',
                '2. Begleitmuster für die linke Hand festlegen (z. B. 1–5–8-Arpeggio oder Alberti-Bass)',
                '3. Aus der Pentatonik eine Frage-Antwort-Melodie rechts darüber erfinden',
                '4. Bei Bedarf über die Stufen in eine angenehmere Tonart transponieren',
              ],
              hints: ['Fundament (Harmonie) → Groove/Begleitung → Melodie → Feinschliff/Tonart.'],
              explain: 'Genau nach diesem 4-Schritte-Bauplan entstehen Pop-Songs, Filmmusik und freie Klavier-Improvisationen!',
            },
          ],
        }),
      },
    ],
    test: makeSet('smm-st4-test', now, {
      kind: 'music',
      topic: 'Stufentest 4: Septakkorde, Begleitung & Pentatonik',
      intro: 'Der große Abschluss-Check: Vierklänge bauen und hören, Pentatonik sicher spielen und Bass-Begleitung vom Blatt umsetzen!',
      labs: [],
      tasks: [
        {
          type: 'music',
          prompt: 'Baue den warmen **Fmaj7**-Akkord (`F – A – C – E`) auf der Klaviatur.',
          music: { mode: 'build-chord', root: 'F4', chord: 'großer Septakkord' },
          hints: ['F-Dur (`F–A–C`) plus große Septime `E` (nur weiße Tasten!).'],
          explain: '`F – A – C – E` ist der schwebende große Septakkord `Fmaj7`.',
        },
        {
          type: 'music',
          prompt: 'Baue den samtigen **Dm7**-Akkord (`D – F – A – C`).',
          music: { mode: 'build-chord', root: 'D4', chord: 'Moll-Septakkord' },
          hints: ['d-Moll (`D–F–A`) plus kleine Septime `C` (nur weiße Tasten!).'],
          explain: '`D – F – A – C` ist `Dm7` — ein Eckpfeiler jeder Jazz-Kadenz (`ii7 – V7 – Imaj7`)!',
        },
        {
          type: 'music',
          prompt: 'Gehör-Finale: Erkenne diesen spannungsreichen Vierklang ab `G4` nach Gehör.',
          music: { mode: 'chord-ear', root: 'G4', chord: 'Dominantseptakkord' },
          hints: ['Dur-Basis plus kleine Septime mit markantem Tritonus-Zug (`G – H – D – F`).'],
          explain: 'Das war ein **Dominantseptakkord (`G7`)**!',
        },
        {
          type: 'music',
          prompt: 'Spiele die **e-Moll-Pentatonik** (`E – G – A – H – D`) ab `E4` aufwärts!',
          music: { mode: 'build-scale', root: 'E4', scale: 'Moll-Pentatonik' },
          hints: ['Stufen `1 – ♭3 – 4 – 5 – ♭7` ab `E`: lauter weiße Tasten (`E – G – A – H – D`)!'],
          explain: 'Klasse! Die e-Moll-Pentatonik passt über das gesamte G-Dur / e-Moll-Repertoire.',
        },
        {
          type: 'music',
          prompt: 'Begleitmuster im Bassschlüssel: Spiele einen **Alberti-Bass in G-Dur** (`G2 – D3 – H2 – D3`)!',
          music: { mode: 'play-notes', notes: ['G2', 'D3', 'H2', 'D3'], clef: 'bass' },
          hints: ['`1–5–3–5` auf G-Dur: 1. Linie (`G2`) → 3. Linie (`D3`) → 2. Linie (`H2`) → 3. Linie (`D3`).'],
          explain: 'Perfekt gespielt — damit beherrschst du Begleitmuster sogar jenseits von C-Dur!',
        },
      ],
    }),
    challenge: {
      id: 'smm-ch-4',
      tool: 'math',
      mode: 'mission',
      domain: 'music',
      title: 'Finale Praxis-Mission: Jazz-Farben, Blues & Transponieren',
      goal: 'Beweise dein komplettes Praxis-Verständnis aus allen vier Stufen in drei kniffligen Musiker-Fragen.',
      instructions: 'Löse die Abschluss-Mission ohne Spickzettel und hake alle vier Spiel-Meilensteine ab.',
      linkTab: 'sounds',
      questions: [
        {
          prompt: 'Welche zwei Töne bilden im Dominantseptakkord **`C7` (`C – E – G – B`)** den spannungsvollen Tritonus (6 HT)?',
          options: ['C und G', 'E und B', 'C und E', 'G und B'],
          correct: 1,
          explain: 'Von `E` bis `B` (`H♭`) sind es exakt **6 Halbtonschritte** (`E→F(+1)→G(+2)→A(+2)→B(+1) = 6`) — dieser Tritonus zieht `C7` direkt nach `F-Dur`!',
        },
        {
          prompt: 'Du möchtest einen **12-Takt-Blues in G** (`I7 – IV7 – V7`) spielen. Welche drei Akkorde brauchst du?',
          options: ['G7 – C7 – D7', 'G7 – A7 – D7', 'Gmaj7 – Cmaj7 – D7', 'G7 – F7 – C7'],
          correct: 0,
          explain: 'In G-Dur sind Stufe I = `G`, Stufe IV = `C` und Stufe V = `D` → **`G7 – C7 – D7`**!',
        },
        {
          prompt: 'Eine Melodie nutzt in C-Dur die Stufen `5 – 3 – 2 – 1` (`G – E – D – C`). Wie lauten dieselben vier Töne, wenn du sie nach **D-Dur** (2♯: `Fis, Cis`) transponierst?',
          options: ['A – F – E – D', 'A – Fis – E – D', 'G – Fis – E – D', 'A – Fis – Cis – D'],
          correct: 1,
          explain: 'D-Dur-Tonleiter: `D(1) – E(2) – Fis(3) – G(4) – A(5)` → Stufen `5 – 3 – 2 – 1` = **`A – Fis – E – D`**!',
        },
      ],
      checklist: [
        'Mindestens einen `maj7`-, `m7`- und `dom7`-Akkord hintereinander gespielt und den Stimmungswechsel bewusst gehört',
        'Eine 4-Takt-Akkordfolge (`I – V – vi – IV`) links mit `1–5–8`-Arpeggio oder Alberti-Bass begleitet',
        'Rechts 4 Takte frei über die C-Dur- oder a-Moll-Pentatonik improvisiert (Frage auf Takt 2, Antwort auf Takt 4)',
        'Deine eigene Lieblingsphrase einmal in eine zweite Tonart (z. B. G-Dur oder F-Dur) transponiert',
      ],
    },
    project: {
      title: 'Abschlussprojekt: Dein eigenes 4-Takt-Klavierstück',
      brief: 'Entwirf ein spielfertiges, kompaktes 4-Takt-Klavierstück (Leadsheet + Begleitplan): Wähle Tonart, Taktart, eine 4-Takt-Akkordfolge (gern mit mindestens einem Septakkord wie maj7, m7 oder V7), ein Begleitmuster für die linke Hand und eine Frage-&-Antwort-Melodie aus der Pentatonik für die rechte Hand — und transponiere deine 4 Akkorde zum Schluss in eine zweite Tonart!',
      steps: [
        'Wähle Tonart (z. B. C-Dur, G-Dur oder a-Moll), Taktart (`4/4` oder `3/4`) und Tempo (z. B. `88 BPM`).',
        'Lege 4 Akkorde über 4 Takte fest (z. B. `I – V – vi – IV` oder `Imaj7 – vi7 – IVmaj7 – V7`) und nenne ihre Einzeltöne.',
        'Beschreibe das linke-Hand-Begleitmuster (z. B. `1–5–8`-Arpeggio oder Alberti-Bass `1–5–3–5`) und notiere eine Frage-Antwort-Melodie aus der Pentatonik.',
        'Transponiere deine 4-Takt-Akkordfolge über die römischen Stufen sauber in eine zweite Tonart.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Klare Tonart, Taktart und musikalisch stimmige 4-Takt-Akkordfolge (inkl. mind. 1 Septakkord)', points: 3 },
        { criterion: 'Passendes Begleitmuster für die linke Hand und konkrete Töne einer Frage-Antwort-Melodie', points: 4 },
        { criterion: 'Korrekte Transposition der 4 Akkorde in eine zweite Tonart (mit stimmigen Vorzeichen)', points: 3 },
      ],
      starter:
        'Titel meines Stücks:\nTonart & Taktart: C-Dur, 4/4-Takt (86 BPM)\n4-Takt-Akkorde (Stufen + Namen): I (Cmaj7) | vi (Am7) | IV (Fmaj7) | V (G7)\nLinke Hand (Begleitmuster): ...\nRechte Hand (Pentatonik-Melodie · Frage in Takt 1–2, Antwort in Takt 3–4): ...\nTransponiert nach G-Dur (1♯: Fis): ...',
      solution:
        'Titel: „Abendlicht am Fenster“\nTonart & Taktart: C-Dur, 4/4-Takt (84 BPM)\n4-Takt-Akkorde: Takt 1: Imaj7 = Cmaj7 (C–E–G–H) | Takt 2: vi7 = Am7 (A–C–E–G) | Takt 3: IVmaj7 = Fmaj7 (F–A–C–E) | Takt 4: V7 = G7 (G–H–D–F)\nLinke Hand: Ruhiges 1–5–8-Balladen-Arpeggio pro Takt (C3–G3–C4 | A2–E3–A3 | F2–C3–F3 | G2–D3–G3).\nRechte Hand (C-Dur-Pentatonik): Frage in Takt 1–2: E4 – G4 – A4 – G4 (offen auf der Quinte G4); Antwort in Takt 3–4: A4 – G4 – E4 – D4 – C4 (löst sich auf dem Grundton C4 auf).\nTransponiert nach G-Dur (1♯: Fis): Takt 1: Gmaj7 (G–H–D–Fis) | Takt 2: Em7 (E–G–H–D) | Takt 3: Cmaj7 (C–E–G–H) | Takt 4: D7 (D–Fis–A–C).',
    },
  };

  return {
    id: 'starter-music-mastery',
    starterVersion: STARTER_VERSION,
    topic: 'Klavier, Gehör & Musiktheorie',
    title: 'Klavier, Gehör & Musiktheorie — Vom ersten Ton bis frei spielen',
    domain: 'music',
    icon: 'music',
    levels: [
      'Orientierung & Noten',
      'Vorzeichen, Bass & Intervalle',
      'Akkorde & Pop-Begleitung',
      'Groove, Jazz & Improvisation',
    ],
    targetLevel: 3,
    level: 'Einstieg bis freies Spielen (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Musiktheorie & Gehör in 15 Minuten', why: 'Kompakter Schnell-Drill für Zwischendurch', mini: true },
      { title: 'Lernpsychologie & Merktechnik', why: 'Mit Active Recall & Interleaving schneller üben', mini: true },
    ],
    plan: {
      approach:
        'In 4 aufeinander aufbauenden Stufen mit 12 praxisnahen Lektionen wächst du vom allerersten C bis zum freien Begleiten und Improvisieren: erst Klaviatur, Violinschlüssel & Rhythmusgefühl, dann schwarze Tasten, Bassschlüssel & Gehörbildung, danach Tonleitern, Quintenzirkel, Dreiklänge & die 4 magischen Pop-Akkorde — und im Finale Septakkorde, Blues, Arpeggio-Grooves, Pentatonik & dein eigenes Klavierstück.',
      duration: 'ca. 4–5 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
