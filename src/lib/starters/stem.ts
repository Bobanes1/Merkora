import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

// =====================================================================
// 5. Physik: Mechanik, Wellen & Optik (mit Physik-Labor!)
// =====================================================================
export function buildPhysicsSkill(now: number): Skill {
  const s1: Stage = {
    id: 'sphy-st1',
    name: 'Stufe 1: Bewegung & Energie',
    goal: 'Wurfparabeln, Pendelschwingungen und kinetische Energie verstehen und berechnen.',
    sheet: `# Physik Stufe 1 – Spickzettel

- **Gleichförmig vs. beschleunigt:** Horizontal ($v_x$) konstant, vertikal wirkt $g \\approx 9{,}81\\,\\text{m/s}^2$
- **Optimaler Abwurfwinkel (ohne Luftwiderstand):** **$45^\\circ$** liefert maximale Wurfweite
- **Fadenpendel:** $T = 2\\pi\\sqrt{\\frac{l}{g}}$ — unabhängig von der Pendelmasse $m$!
- **Kinetische Energie:** $E_{\\text{kin}} = \\frac{1}{2} m v^2$ (doppelte Geschwindigkeit = **vierfache** Energie!)`,
    lessons: [
      {
        id: 'sphy-l1',
        title: 'Schiefer Wurf & Überlagerung',
        goal: 'Horizontale und vertikale Bewegung trennen und im Wurf-Labor testen.',
        set: makeSet('sphy-l1-set', now, {
          kind: 'math',
          topic: 'Schiefer Wurf & Kinematik',
          intro: 'Jede Wurfparabel entsteht aus zwei einfachen Bewegungen gleichzeitig: gleichmäßig nach vorn und beschleunigt nach unten.',
          style: 'discovery',
          hook: {
            title: 'Erst schätzen: Welcher Winkel wirft am weitesten?',
            text: 'Du wirfst einen Ball auf einer ebenen Wiese immer mit derselben Abwurfgeschwindigkeit (ohne Luftwiderstand). Bei welchem Abwurfwinkel landet er **am weitesten** entfernt?',
            analogy: 'Zu flach (15°) fällt er sofort auf den Boden; zu steil (75°) fliegt er zwar hoch, kommt aber kaum voran.',
            check: {
              type: 'estimate',
              q: 'Optimaler Winkel für maximale Wurfweite (ohne Luftwiderstand):',
              min: 5,
              max: 85,
              step: 5,
              unit: '°',
              answer: 45,
              tolerance: 5,
              why: 'Bei genau **45°** sind Flugzeit nach oben und Vorwärtstempo optimal im Gleichgewicht ($\\sin(2\\alpha) = 1$).',
            },
          },
          bites: [
            {
              title: 'Unabhängigkeitsprinzip: Zwei Achsen getrennt denken',
              text: 'In der x-Richtung (waagrecht) zieht keine Schwerkraft — das Tempo $v_x$ bleibt ohne Luftreibung **konstant**. In der y-Richtung (senkrecht) bremst und beschleunigt allein die Erdbeschleunigung $g \\approx 9{,}81\\,\\text{m/s}^2$.',
              analogy: 'Wie ein Passagier, der im gleichmäßig fahrenden Zug einen Ball senkrecht hochwirft.',
              takeaway: 'Die Parabelform ergibt sich automatisch aus konstanter x-Bewegung + gleichmäßig beschleunigter y-Bewegung.',
              check: {
                type: 'tf',
                statement: 'Am höchsten Punkt einer schiefen Wurfparabel ist die *gesamte* Geschwindigkeit null (auch waagrecht).',
                answer: false,
                why: 'Nur die senkrechte Geschwindigkeit $v_y$ ist dort null — waagrecht ($v_x$) fliegt das Objekt weiter voran!',
              },
            },
            {
              title: 'Komplementärwinkel: 30° und 60° treffen gleich weit!',
              text: 'Winkel, die sich zu $90^\\circ$ ergänzen (wie $30^\\circ$ und $60^\\circ$), erreichen bei gleicher Startgeschwindigkeit exakt **dieselbe Wurfweite** — nur über eine flache bzw. hohe Bahn.',
              pitfall: 'In den meisten Aufgaben wird $g = 9{,}81\\,\\text{m/s}^2$ genutzt, auf dem Mond ist $g \\approx 1{,}62\\,\\text{m/s}^2$ (6× geringere Schwerkraft = 6× weiter!).',
              takeaway: 'Gleiche Summe $90^\\circ$ ($\\alpha + \\beta = 90^\\circ$) → gleiche theoretische Weite.',
              check: {
                type: 'choice',
                q: 'Ein Ball wird mit $25^\\circ$ geworfen. Welcher zweite Winkel landet ohne Luftwiderstand genauso weit?',
                options: ['45°', '65°', '75°'],
                correct: 1,
                why: '`90° - 25° = 65°`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Horizontal gleichförmig, vertikal beschleunigt – beide Richtungen wirken unabhängig (Superposition).',
              diagram: {
                type: 'compare',
                title: 'x- und y-Richtung im freien Flug (ohne Luftreibung)',
                columns: [
                  {
                    title: 'Waagrecht (x-Richtung)',
                    items: ['Keine Kraft wirkt (F_x = 0)', 'Trägheit hält Tempo v_x konstant', 'Strecke: s_x = v_x · t'],
                  },
                  {
                    title: 'Senkrecht (y-Richtung)',
                    items: ['Allein Gewichtskraft F_G nach unten', 'Konstante Fallbeschleunigung g = 9,81 m/s²', 'Fallweg: s_y = ½ · g · t²'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Eine Kugel rollt waagrecht ($v_x = 4\\,\\text{m/s}$) von einer Tischkante und fällt $t = 0{,}5\\,\\text{s}$ bis zum Boden. Wie weit fliegt sie waagrecht?',
            steps: [
              'Waagrecht wirkt keine Kraft → gleichförmige Bewegung: $s_x = v_x \\cdot t$',
              'Einsetzen: $s_x = 4\\,\\text{m/s} \\cdot 0{,}5\\,\\text{s} = 2\\,\\text{m}$',
            ],
            answer: 'Sie landet `2 m` vor dem Tisch.',
          },
          labs: [{ type: 'physics', tab: 'projectile', ask: 'Teste im Physik-Labor 30°, 45° und 60° und schalte zwischen Erde und Mond um.' }],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              problem: 'Eine Drohne lässt waagrecht bei $v_x = 12\\,\\text{m/s}$ ein Paket fallen; die Fallzeit beträgt $t = 2{,}5\\,\\text{s}$. Wie viele Meter fliegt es waagrecht voraus?',
              answer: { type: 'number', value: '30', tolerance: 0.1 },
              hints: ['Rechne einfach `v_x * t`.'],
              steps: ['`12 * 2,5 = 30 m`'],
            },
            {
              type: 'multi',
              prompt: 'Was gilt beim idealen schiefen Wurf (ohne Luftwiderstand)?',
              options: [
                'Die waagrechte Geschwindigkeitskomponente bleibt konstant',
                '45° liefert die größte Wurfweite auf ebener Bahn',
                'Am höchsten Punkt ist die senkrechte Geschwindigkeit v_y = 0',
                'Schwere Bälle fallen im Vakuum schneller zu Boden als leichte',
              ],
              correct: [0, 1, 2],
              hints: ['Im freien Fall ohne Luftreibung fallen alle Massen gleich schnell ($g$).'],
            },
            {
              type: 'estimate',
              prompt: 'Bei welchem zweiten Abwurfwinkel (neben `20°`) landet der Wurf ohne Luftreibung exakt gleich weit?',
              min: 10,
              max: 85,
              step: 5,
              unit: '°',
              answer: 70,
              tolerance: 2,
              hints: ['`90° - 20°`'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in dieser Überlegung zum freien Fall.',
              steps: [
                'Eine 10 kg-Eisenkugel und ein 100 g-Stein fallen im Vakuum aus derselben Höhe.',
                'Auf die 10 kg-Kugel wirkt eine 100-mal größere Gewichtskraft.',
                'Deshalb beschleunigt sie auch 100-mal stärker und kommt viel früher unten an.',
              ],
              errorIndex: 2,
              fixes: [
                'Da auch die Trägheit (Masse) 100-mal größer ist, kürzt sie sich weg: $a = F_G / m = g$ — beide kommen gleichzeitig an!',
                'Im Vakuum fällt gar kein Gegenstand.',
                'Steine sind dichter als Eisen.',
              ],
              correctFix: 0,
              hints: ['Nutze Newtons zweites Gesetz $a = (m \\cdot g) / m$.'],
            },
          ],
        }),
      },
      {
        id: 'sphy-l2',
        title: 'Pendel & kinetische Energie',
        goal: 'Die Schwingungsdauer eines Pendels und das quadratische Tempo-Gesetz verstehen.',
        set: makeSet('sphy-l2-set', now, {
          kind: 'math',
          topic: 'Fadenpendel & Energieerhaltung',
          intro: 'Was bestimmt den Takt einer Pendeluhr — das Gewicht oder die Schnurlänge? Probiere es im Labor!',
          style: 'classic',
          bites: [
            {
              title: 'Die Pendellänge allein gibt den Takt an',
              text: 'Die Schwingungsdauer eines Fadenpendels beträgt $T = 2\\pi\\sqrt{l/g}$. Überraschend: Die **Masse $m$** des Pendelkörpers kommt darin gar nicht vor! Um die Periode $T$ zu verdoppeln, musst du die Schnur **vervierfachen** ($\\sqrt{4} = 2$).',
              analogy: 'Wie bei einer Schaukel: Ein leichtes Kind und ein schwerer Erwachsener schwingen auf derselben Kettenlänge fast im selben Takt.',
              takeaway: 'Mehr Gewicht ändert den Pendeltakt nicht — nur längeres Seil macht langsamer.',
              check: {
                type: 'tf',
                statement: 'Verdoppelt man die Masse einer Pendelkugel bei gleicher Fadenlänge, schwingt das Pendel doppelt so langsam.',
                answer: false,
                why: 'Falsch! Die Masse kürzt sich wie beim freien Fall komplett heraus.',
              },
            },
            {
              title: 'Warum doppeltes Tempo 4× Bremsweg bedeutet',
              text: 'In der Formel $E_{\\text{kin}} = \\frac{1}{2} m v^2$ steht die Geschwindigkeit **im Quadrat** ($v^2$). Fährst du $100\\,\\text{km/h}$ statt $50\\,\\text{km/h}$ (doppeltes Tempo), steckt die **vierfache** Bewegungsenergie im Auto!',
              pitfall: 'Viele denken linear („doppelt so schnell = doppelter Bremsweg“) — tatsächlich wächst der reine Bremsweg quadratisch ($2^2 = 4$).',
              takeaway: 'Geschwindigkeit geht quadratisch in die Bewegungsenergie ein.',
              check: {
                type: 'choice',
                q: 'Auf das Wievielfache steigt die kinetische Energie $E_{\\text{kin}}$, wenn sich die Geschwindigkeit verdreifacht?',
                options: ['3-fach', '6-fach', '9-fach'],
                correct: 2,
                why: '`$3^2 = 9$` — dreifaches Tempo bedeutet neunfache Bewegungsenergie.',
              },
            },
          ],
          figures: [
            {
              caption: 'Energieumwandlung beim Pendel: Höhe ($E_{\\text{pot}}$) und Tempo ($E_{\\text{kin}}$) gehen ineinander über.',
              diagram: {
                type: 'balance',
                title: 'Energieerhaltung im Schwung',
                left: { label: 'Umkehrpunkt', items: ['E_pot maximal', 'Tempo v = 0'] },
                right: { label: 'Tiefster Punkt', items: ['E_kin maximal', 'Höhe h = 0'] },
                fulcrum: 'E_ges konstant',
              },
            },
          ],
          example: {
            problem: 'Berechne die kinetische Energie eines Fahrrads samt Fahrer ($m = 80\\,\\text{kg}$) bei $v = 5\\,\\text{m/s}$.',
            steps: [
              'Formel: $E_{\\text{kin}} = 0{,}5 \\cdot m \\cdot v^2$',
              'Einsetzen: $0{,}5 \\cdot 80 \\cdot 5^2 = 40 \\cdot 25$',
            ],
            answer: '`1.000 J` (`1 kJ`)',
          },
          labs: [
            { type: 'physics', tab: 'pendulum', ask: 'Verändere im Pendel-Labor die Fadenlänge l von 0,5 m auf 2,0 m (4×) und prüfe die Periodendauer T.' },
            {
              type: 'formula',
              title: 'Bewegungsenergie E_kin',
              expr: '0.5 * m * v ^ 2',
              vars: [
                { name: 'm', label: 'Masse', min: 1, max: 100, step: 1, value: 80, unit: 'kg' },
                { name: 'v', label: 'Tempo', min: 1, max: 30, step: 0.5, value: 5, unit: 'm/s' },
              ],
              plot: 'v',
              result: { label: 'E_kin', unit: 'J' },
              ask: 'Sieh an der Parabel, wie steil E_kin mit v steigt.',
            },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Ein Ball mit Masse $m = 2\\,\\text{kg}$ fliegt mit $v = 6\\,\\text{m/s}$. Wie groß ist seine kinetische Energie in Joule?',
              answer: { type: 'number', value: '36', tolerance: 0.1 },
              hints: ['$0{,}5 \\cdot m \\cdot v^2$'],
              steps: ['`0,5 · 2 · 36 = 36 J`'],
            },
            {
              type: 'calc',
              problem: 'Bei $50\\,\\text{km/h}$ beträgt der reine Bremsweg $12\\,\\text{m}$. Wie lang wird er bei $100\\,\\text{km/h}$ (doppeltes Tempo, gleiche Bremskraft)?',
              answer: { type: 'number', value: '48', tolerance: 0.5 },
              hints: ['Doppelte Geschwindigkeit → $2^2 = 4$-fache Energie/Bremsweg.'],
              steps: ['`12 m · 4 = 48 m`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die Pendel-Eigenschaften: Was beeinflusst die Schwingungsdauer $T$ (bei kleiner Auslenkung)?',
              groups: ['Ändert T', 'Ändert T NICHT'],
              items: [
                { text: 'Fadenlänge l verlängern', group: 0 },
                { text: 'Pendel auf dem Mond schwingen lassen (kleineres g)', group: 0 },
                { text: 'Schwerere Stahlkugel statt Holzkugel anhängen', group: 1 },
                { text: 'Kleine Auslenkung von 4° auf 6° ändern', group: 1 },
              ],
              hints: ['Schau in $T = 2\\pi\\sqrt{l/g}$: Nur $l$ und $g$ kommen vor!'],
            },
            {
              type: 'spotError',
              prompt: 'Eine Pendeluhr geht zu langsam. Welcher Korrektur-Vorschlag ist physikalisch falsch?',
              steps: [
                'Die Uhr tickt zu träge (Periodendauer T ist zu lang).',
                'Lösung A: Pendellänge etwas verkürzen.',
                'Lösung B: Ein doppelt so schweres Gewicht ans Pendel hängen, damit es schneller fällt.',
              ],
              errorIndex: 2,
              fixes: [
                'Schwere Gewichte schwingen genau im selben Takt — nur ein **kürzeres Pendel** macht $T$ kleiner!',
                'Ein kürzeres Pendel wird noch langsamer.',
                'Pendeluhren nutzen gar keine Schwerkraft.',
              ],
              correctFix: 0,
              hints: ['Hängt $T$ von der Masse ab?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sphy-st1-test', now, {
      kind: 'math',
      topic: 'Stufentest: Mechanik & Energie',
      intro: 'Prüfe Wurfbewegung, Pendeltakt und kinetische Energie.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Ein Auto ($m = 1000\\,\\text{kg}$) fährt mit $v = 10\\,\\text{m/s}$. Wie hoch ist $E_{\\text{kin}}$ in Kilojoule (`kJ`, $1\\,\\text{kJ} = 1000\\,\\text{J}$)?',
          answer: { type: 'number', value: '50', tolerance: 0.1 },
          hints: ['$0{,}5 \\cdot 1000 \\cdot 10^2 = 50\\,000\\,\\text{J}$'],
          steps: ['`50.000 J = 50 kJ`'],
        },
        {
          type: 'calc',
          problem: 'Wie weit fliegt ein Ball waagrecht ($v_x = 8\\,\\text{m/s}$), wenn er $t = 1{,}5\\,\\text{s}$ in der Luft bleibt (in m)?',
          answer: { type: 'number', value: '12', tolerance: 0.1 },
          hints: ['`8 * 1,5`'],
          steps: ['`8 * 1,5 = 12 m`'],
        },
        {
          type: 'cloze',
          prompt: 'Fülle die Mechanik-Merksätze aus.',
          text: 'Maximale Wurfweite auf ebener Bahn ergibt der Winkel {{1}}°. In $E_{\\text{kin}} = \\frac{1}{2} m v^2$ geht die Geschwindigkeit {{2}} ein.',
          gaps: [['45'], ['quadratisch']],
          distractors: ['90', 'linear'],
          hints: ['Genau zwischen 0° und 90°; hoch 2 bedeutet …'],
        },
        {
          type: 'spotError',
          prompt: 'Was stimmt in diesem Vergleich nicht?',
          steps: [
            'Fahrer A fährt 30 km/h, Fahrer B fährt 60 km/h.',
            'Fahrer B hat exakt die doppelte Geschwindigkeit wie A.',
            'Darum hat Fahrzeug B auch exakt die doppelte kinetische Energie wie A.',
          ],
          errorIndex: 2,
          fixes: [
            'Doppelte Geschwindigkeit liefert wegen $v^2$ die **vierfache** Energie ($2^2 = 4$).',
            'Die Masse verdoppelt sich bei 60 km/h.',
            'Bei 60 km/h ist die Energie halbiert.',
          ],
          correctFix: 0,
          hints: ['Schau auf den Exponenten bei `v` in $0{,}5 m v^2$.'],
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'sphy-st2',
    name: 'Stufe 2: Wellen & Optik',
    goal: 'Wellenlänge, Frequenz, Wellengeschwindigkeit und Linsengleichung sicher anwenden.',
    sheet: `# Physik Stufe 2 – Spickzettel

- **Wellengleichung:** $c = \\lambda \\cdot f$ (Ausbreitungstempo = Wellenlänge × Frequenz)
- **Einheiten:** Frequenz $f$ in Hertz ($\text{Hz} = 1/\text{s}$), Periodendauer $T = 1/f$
- **Dünne Linsen (Linsengleichung):** $\\frac{1}{f} = \\frac{1}{g} + \\frac{1}{b}$ ($f$: Brennweite, $g$: Gegenstandsweite, $b$: Bildweite)
- **Sammellinse vs. Zerstreuungslinse:** $f > 0$ bündelt, $f < 0$ streut`,
    lessons: [
      {
        id: 'sphy-l3',
        title: 'Wellen: Frequenz & Wellenlänge',
        goal: 'Zusammenhang von $c$, $\\lambda$ und $f$ begreifen und Wellen überlagern.',
        set: makeSet('sphy-l3-set', now, {
          kind: 'math',
          topic: 'Mechanische Wellen & Interferenz',
          intro: 'Schall, Wasserwellen und Licht folgen demselben Grundgesetz: $c = \\lambda \\cdot f$.',
          style: 'classic',
          bites: [
            {
              title: 'Schnelle Schwingung = kurze Welle',
              text: 'Die Ausbreitungsgeschwindigkeit $c$ hängt vom Medium ab (Schall in Luft $\\approx 343\\,\\text{m/s}$). Weil $c = \\lambda \\cdot f$ gilt, bedeutet höhere Frequenz $f$ bei gleichem Tempo sofort eine **kürzere** Wellenlänge $\\lambda$.',
              analogy: 'Auf einem konstanten Laufband: Wenn pro Sekunde doppelt so viele Kartons aufgesetzt werden ($f$ doppelt), liegen sie halb so weit auseinander ($\\lambda$ halb).',
              takeaway: 'Hohe Töne = hohe Frequenz = kurze Wellenlänge.',
              check: {
                type: 'choice',
                q: 'Die Frequenz eines Tons in Luft verdoppelt sich. Was passiert mit seiner Wellenlänge $\\lambda$?',
                options: ['Sie verdoppelt sich', 'Sie halbiert sich', 'Sie bleibt gleich'],
                correct: 1,
                why: 'Da $c = \\lambda \\cdot f$ in Luft konstant bleibt, muss $\\lambda$ bei doppeltem $f$ halb so groß werden.',
              },
            },
            {
              title: 'Interferenz: Wellen addieren sich',
              text: 'Treffen zwei Wellen aufeinander, addieren sich ihre Auslenkungen einfach: **Berg + Berg** wird doppelt so hoch (konstruktiv, laut), **Berg + Tal** löscht sich gegenseitig aus (destruktiv – Prinzip von Noise-Cancelling-Kopfhörern!).',
              takeaway: 'Überlagerung in gleicher Phase verstärkt; genau gegenphasig (um $\\lambda/2$ versetzt) löscht aus.',
              check: {
                type: 'tf',
                statement: 'Noise-Cancelling-Kopfhörer erzeugen ein gezieltes Gegenschall-Signal, sodass sich Störschall durch destruktive Interferenz abschwächt.',
                answer: true,
              },
            },
          ],
          figures: [
            {
              caption: 'Wellenlänge $\\lambda$ (Abstand Berg zu Berg) und Amplitude (maximale Höhe).',
              diagram: {
                type: 'wave',
                title: 'Grundgrößen einer Welle',
                x: 'Ort / Zeit',
                y: 'Auslenkung',
                waves: [
                  { label: 'Grundwelle', freq: 2, amp: 1 },
                  { label: 'Doppelte Frequenz', freq: 4, amp: 0.6 },
                ],
                showLength: true,
                showAmp: true,
              },
            },
          ],
          example: {
            problem: 'Der Kammerton $A$ hat $f = 440\\,\\text{Hz}$. Welche Wellenlänge hat er in Luft ($c \\approx 343\\,\\text{m/s}$)?',
            steps: [
              'Wellengleichung umstellen: $\\lambda = c / f$',
              'Einsetzen: $343 / 440 \\approx 0{,}78\\,\\text{m}$',
            ],
            answer: 'Etwa `0,78 m` (78 cm von Wellenberg zu Wellenberg).',
          },
          labs: [{ type: 'physics', tab: 'waves', ask: 'Teste im Wellen-Labor konstruktive und destruktive Überlagerung zweier Wellen.' }],
          tasks: [
            {
              type: 'calc',
              problem: 'Eine Wasserwelle hat Wellenlänge $\\lambda = 2{,}5\\,\\text{m}$ und Frequenz $f = 2\\,\\text{Hz}$. Wie schnell läuft sie ($c$ in m/s)?',
              answer: { type: 'number', value: '5', tolerance: 0.05 },
              hints: ['`c = lambda * f`'],
              steps: ['`2,5 · 2 = 5 m/s`'],
            },
            {
              type: 'calc',
              problem: 'Die Periodendauer einer Schwingung beträgt $T = 0{,}02\\,\\text{s}$. Wie groß ist die Frequenz $f = 1 / T$ in Hz?',
              answer: { type: 'number', value: '50', tolerance: 0.1 },
              hints: ['`1 / 0,02 = 50`'],
              steps: ['`1 / 0,02 = 50 Hz`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die Eigenschaften den zwei Wellenbegriffen zu.',
              groups: ['Amplitude (Auslenkungshöhe)', 'Frequenz (Schwingungen pro s)'],
              items: [
                { text: 'Bestimmt bei Schall die Tonhöhe (hoch vs. tief)', group: 1 },
                { text: 'Bestimmt bei Schall die Lautstärke', group: 0 },
                { text: 'Wird in Hertz (Hz) gemessen', group: 1 },
                { text: 'Halbe Wellenberge löschen sich durch Gegenphase aus', group: 0 },
              ],
              hints: ['Hertz = Takt pro Sekunde; Höhe des Ausschlags = Energie/Lautstärke.'],
            },
            {
              type: 'spotError',
              prompt: 'Wo steckt der Fehler in dieser Rechnung zur Wellenlänge?',
              steps: [
                'Schall breitet sich mit c = 340 m/s aus.',
                'Die Frequenz des Tons liegt bei f = 170 Hz.',
                'Rechnung: λ = c · f = 340 · 170 = 57.800 m',
              ],
              errorIndex: 2,
              fixes: [
                'Man muss **teilen**: $\\lambda = c / f = 340 / 170 = 2\\,\\text{m}$, nicht multiplizieren!',
                'Schall hat keine Wellenlänge.',
                'Hertz wird erst durch 100 geteilt.',
              ],
              correctFix: 0,
              hints: ['Stelle $c = \\lambda \\cdot f$ nach $\\lambda$ um.'],
            },
          ],
        }),
      },
      {
        id: 'sphy-l4',
        title: 'Linsen & Bilderzeugung',
        goal: 'Mit der Linsengleichung Bildweite und Vergrößerung berechnen.',
        set: makeSet('sphy-l4-set', now, {
          kind: 'math',
          topic: 'Optik & Linsengleichung',
          intro: 'Ob Smartphone-Kamera, Brille oder Beamer — überall steckt $\\frac{1}{f} = \\frac{1}{g} + \\frac{1}{b}$ dahinter.',
          style: 'classic',
          bites: [
            {
              title: 'Sammellinse: Parallele Strahlen treffen sich im Brennpunkt',
              text: 'Eine **Sammellinse** (konvex, in der Mitte dicker) bündelt paralleles Licht im Abstand der Brennweite $f$. Steht ein Gegenstand weiter weg als $f$ ($g > f$), entsteht hinter der Linse ein umgekehrtes **reelles Bild** (wie im Beamer oder Auge).',
              analogy: 'Wie ein Brennglas im Sonnenlicht: Alle Strahlen laufen im hellen Brennpunkt bei $f$ zusammen.',
              takeaway: 'Sammellinse = $f > 0$; Zerstreuungslinse = $f < 0$.',
              check: {
                type: 'choice',
                q: 'Ein weit entfernter Stern (paralleles Licht) wird durch eine Sammellinse mit $f = 50\\,\\text{mm}$ abgebildet. Wo entsteht das scharfe Bild?',
                options: ['Bei 25 mm', 'Bei 50 mm (im Brennpunkt)', 'Bei 100 mm'],
                correct: 1,
                why: 'Für $g \\to \\infty$ wird $1/g \\to 0$, also gilt $b = f = 50\\,\\text{mm}$.',
              },
            },
            {
              title: 'Der $2f$-Punkt: Gleich groß & umgekehrt',
              text: 'Steht der Gegenstand genau in doppelter Brennweite ($g = 2f$), landet das scharfe Bild ebenfalls genau bei $b = 2f$ ($\\frac{1}{2f} + \\frac{1}{2f} = \\frac{1}{f}$) und ist exakt gleich groß!',
              pitfall: 'In der Linsengleichung darfst du **nicht** $f = g + b$ rechnen — immer erst die **Kehrwerte** addieren: $1/f = 1/g + 1/b$!',
              takeaway: 'Rechne immer mit den Kehrwerten $1/f = 1/g + 1/b$ (in Dioptrien $D = 1/f$ sogar direkt addierbar!).',
              check: {
                type: 'tf',
                statement: 'Eine Brille mit $f = 0{,}5\\,\\text{m}$ Brennweite hat eine Brechkraft von $D = 2$ Dioptrien.',
                answer: true,
                why: 'Genau: `$D = 1 / 0,5 m = 2 dpt`!',
              },
            },
          ],
          figures: [
            {
              caption: 'Sammellinse vs. Zerstreuungslinse im Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Zwei Linsentypen',
                columns: [
                  { title: 'Sammellinse (f > 0)', items: ['Mitte dicker als Rand', 'Bündelt Strahlen', 'Korrigiert Weitsichtigkeit'] },
                  { title: 'Zerstreuungslinse (f < 0)', items: ['Mitte dünner als Rand', 'Streut Strahlen auseinander', 'Korrigiert Kurzsichtigkeit'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Brennweite $f = 10\\,\\text{cm}$, Gegenstandsweite $g = 30\\,\\text{cm}$. Gesucht: Bildweite $b$.',
            steps: [
              'Umstellen: $\\frac{1}{b} = \\frac{1}{f} - \\frac{1}{g} = \\frac{1}{10} - \\frac{1}{30}$',
              'Auf gemeinsamen Nenner 30 bringen: $\\frac{3}{30} - \\frac{1}{30} = \\frac{2}{30} = \\frac{1}{15}$',
              'Kehrwert bilden: $b = 15\\,\\text{cm}$',
            ],
            answer: '`b = 15 cm` (scharfes reelles Bild hinter der Linse).',
          },
          labs: [{ type: 'physics', tab: 'optics', ask: 'Ziehe im Optik-Labor den Gegenstand näher als f an die Linse heran und schau auf das virtuelle Bild!' }],
          tasks: [
            {
              type: 'calc',
              problem: 'Eine Sammellinse hat $f = 20\\,\\text{cm}$; die Kerze steht genau bei $g = 40\\,\\text{cm}$ ($2f$). Wo steht der scharfe Schirm ($b$ in cm)?',
              answer: { type: 'number', value: '40', tolerance: 0.2 },
              hints: ['`1/b = 1/20 - 1/40 = 1/40`'],
              steps: ['`b = 40 cm`'],
            },
            {
              type: 'calc',
              problem: 'Berechne die Bildweite $b$ in cm für $f = 12\\,\\text{cm}$ und $g = 24\\,\\text{cm}$ (oder $g = 36\\,\\text{cm}$ → wir rechnen hier mit $g = 36\\,\\text{cm}$!).',
              answer: { type: 'number', value: '18', tolerance: 0.2 },
              hints: ['`1/12 - 1/36 = 3/36 - 1/36 = 2/36 = 1/18`.'],
              steps: ['`b = 18 cm`'],
            },
            {
              type: 'multi',
              prompt: 'Wann entsteht bei einer einzelnen Sammellinse ($f > 0$) ein scharfes Bild auf einem Schirm (reelles Bild)?',
              options: [
                'Gegenstand steht bei g = 2f',
                'Gegenstand steht bei g = 3f',
                'Gegenstand steht näher als der Brennpunkt (g < f, Lupeneffekt)',
                'Parallele Sonnenstrahlen treffen im Brennpunkt g → ∞ zusammen',
              ],
              correct: [0, 1, 3],
              hints: ['Bei `g < f` wirkt die Linse wie eine Lupe (virtuelles Bild ohne Schirm-Schnittpunkt).'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den klassischen Fehler bei der Linsengleichung.',
              steps: [
                'Gegeben: Brennweite f = 10 cm, Gegenstandsweite g = 15 cm.',
                'Formel angeblich: b = g − f',
                'Ergebnis: b = 15 − 10 = 5 cm',
              ],
              errorIndex: 1,
              fixes: [
                'Man muss die **Kehrwerte** subtrahieren (`1/b = 1/10 - 1/15 = 1/30` → **`b = 30 cm`**)!',
                'Man rechnet `b = g * f`.',
                'Bei `g = 15 cm` gibt es kein Bild.',
              ],
              correctFix: 0,
              hints: ['Die Linsengleichung arbeitet immer mit Brüchen $1/f = 1/g + 1/b$.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sphy-st2-test', now, {
      kind: 'math',
      topic: 'Stufentest: Wellen & Optik',
      intro: 'Zeige, dass du Wellengleichung und Linsengleichung sicher anwenden kannst.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Eine Welle breitet sich mit $c = 12\\,\\text{m/s}$ aus bei $\\lambda = 3\\,\\text{m}$. Wie groß ist die Frequenz $f$ in Hz?',
          answer: { type: 'number', value: '4', tolerance: 0.05 },
          hints: ['`f = c / lambda`'],
          steps: ['`12 / 3 = 4 Hz`'],
        },
        {
          type: 'calc',
          problem: 'Sammellinse mit $f = 10\\,\\text{cm}$, Gegenstand bei $g = 20\\,\\text{cm}$. Wie groß ist die Bildweite $b$ in cm?',
          answer: { type: 'number', value: '20', tolerance: 0.2 },
          hints: ['`1/10 - 1/20 = 1/20`'],
          steps: ['`b = 20 cm`'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige Wellen- und Linsengesetze.',
          text: 'Treffen Wellenberg und Wellental exakt aufeinander, kommt es zur {{1}} Interferenz. Eine Sammellinse hat stets eine {{2}} Brennweite.',
          gaps: [['destruktiven', 'auslöschenden'], ['positive']],
          distractors: ['konstruktiven', 'negative'],
          hints: ['Auslöschung = destruktiv; Sammel- vs. Zerstreuungslinse.'],
        },
        {
          type: 'spotError',
          prompt: 'Welcher Fehler steckt in dieser Optik-Behauptung?',
          steps: [
            'Eine Brille für Kurzsichtige nutzt eine Zerstreuungslinse (negative Brennweite).',
            'Sie streut Lichtstrahlen leicht auseinander.',
            'Darum entwirft sie von einer fernen Landschaft allein auf einer Wand direkt hinter dem Glas ein scharfes reelles Bild.',
          ],
          errorIndex: 2,
          fixes: [
            'Eine Zerstreuungslinse erzeugt **kein** reelles Bild auf einem Schirm, sondern ein virtuelles Bild auf derselben Seite.',
            'Kurzsichtige brauchen Sammellinsen.',
            'Zerstreuungslinsen haben überhaupt keine Brechkraft.',
          ],
          correctFix: 0,
          hints: ['Nur Sammellinsen ($f > 0$) bündeln Strahlen zu einem reellen Schirmbild!'],
        },
      ],
    }),
  };

  return {
    id: 'starter-physics',
    starterVersion: STARTER_VERSION,
    topic: 'Physik: Mechanik, Wellen & Optik',
    title: 'Physik: Mechanik, Wellen & Optik',
    domain: 'math',
    levels: LEVELS_STD,
    targetLevel: 1,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Chemie: Moleküle, Gleichungen & pH', why: 'Von Atomen & Reaktionen ins Chemie-Labor' },
      { title: 'Statistik & Wahrscheinlichkeit', why: 'Messdaten & Streuung sicher auswerten' },
    ],
    plan: {
      approach: 'In 4 interaktiven Lektionen experimentierst du im eingebauten Physik-Labor mit Wurfparabeln, Pendel, Welleninterferenz und Linsenoptik – inkl. Formellaboren ohne API-Key.',
      duration: 'ca. 40 Minuten',
    },
    stages: [s1, s2],
    createdAt: now,
    updatedAt: now,
  };
}

// =====================================================================
// 6. Chemie: Moleküle, Gleichungen & pH (mit Chemie-Labor & 3D-Modellen!)
// =====================================================================
export function buildChemistrySkill(now: number): Skill {
  const s1: Stage = {
    id: 'schm-st1',
    name: 'Stufe 1: Atome, Moleküle & Molmasse',
    goal: 'Molekülbau in 3D verstehen und Molmassen sowie Stoffmengen exakt berechnen.',
    sheet: `# Chemie Stufe 1 – Spickzettel

- **Atombau:** Kern = **Protonen (+)** + **Neutronen (0)**; Hülle = **Elektronen (−)** (Valenzelektronen bestimmen Bindungen)
- **Dipol (z. B. H₂O):** Gewinkelte Geometrie (~104,5°) + unterschiedliche Elektronegativität → Ladungsschwerpunkte getrennt
- **Molmasse $M$:** Summe der Atommassen in $\\text{g/mol}$ (z. B. $H \\approx 1$, $C \\approx 12$, $O \\approx 16$)
- **Grundformel Stoffmenge:** $n = \\frac{m}{M}$ bzw. $m = n \\cdot M$`,
    lessons: [
      {
        id: 'schm-l1',
        title: 'Atombau, Molekülgeometrie & Dipol',
        goal: 'Schalen, Bindungen und warum Wasser ein gewinkelter Dipol ist, im 3D-Modell sehen.',
        set: makeSet('schm-l1-set', now, {
          kind: 'general',
          topic: 'Atombau & Wassermolekül (VSEPR)',
          intro: 'Drehe das 3D-Wassermolekül unten und entdecke, warum Wasser flüssig bleibt statt bei −80 °C zu sieden.',
          style: 'classic',
          bites: [
            {
              title: 'Schalenmodell & Valenzelektronen',
              text: 'Ein Atom besteht aus positiv geladenem Kern (Protonen + Neutronen) und Elektronen auf Schalen. Für chemische Reaktionen zählen vor allem die äußersten Elektronen (**Valenzelektronen**) – fast alle Atome streben eine voll besetzte Außenschale (oft **Oktett = 8**) an.',
              analogy: 'Wie ein Parkhaus mit Stockwerken: Nur auf dem obersten noch offenen Deck werden Plätze getauscht oder geteilt.',
              takeaway: 'Die **Protonenzahl (Ordnungszahl)** legt das Element fest; **Valenzelektronen** steuern die Bindungen.',
              check: {
                type: 'choice',
                q: 'Welches Teilchen bestimmt eindeutig, um welches chemische Element (z. B. Kohlenstoff vs. Sauerstoff) es sich handelt?',
                options: ['Anzahl der Neutronen', 'Anzahl der Protonen im Kern', 'Die Temperatur'],
                correct: 1,
                why: 'Die Protonenzahl (= Ordnungszahl im Periodensystem) definiert das Element.',
              },
            },
            {
              title: 'Warum H₂O gewinkelt (104,5°) und ein Dipol ist',
              text: 'Sauerstoff zieht die Bindungselektronen stärker zu sich als Wasserstoff ($\text{O}^{\\delta-}$ vs. $\\text{H}^{\\delta+}$). Weil am Sauerstoff zwei **freie Elektronenpaare** Platz beanspruchen, knickt das Molekül auf ca. $104{,}5^\\circ$ ab statt gerade zu sein — so entsteht ein elektrischer **Dipol**!',
              pitfall: 'Bei $\\text{CO}_2$ ziehen die Sauerstoffatome zwar auch stark, aber das Molekül ist **linear ($180^\\circ$)** — die Züge heben sich symmetrisch auf (kein Dipol)!',
              takeaway: 'Dipol braucht **zwei** Dinge: polare Bindungen **UND** asymmetrische/gewinkelte Form.',
              check: {
                type: 'tf',
                statement: 'Kohlendioxid ($\\text{CO}_2$) ist nach außen unpolar, obwohl die C=O-Bindungen polar sind, weil es exakt linear ($180^\\circ$) aufgebaut ist.',
                answer: true,
                why: 'Richtig! Zwei gleich starke entgegengesetzte Züge heben sich symmetrisch auf.',
              },
            },
          ],
          figures: [
            {
              caption: 'Schalenmodell des Atoms: Kern im Zentrum, Elektronen auf Energieniveaus.',
              diagram: {
                type: 'orbit',
                title: 'Schalenaufbau (Beispiel Kohlenstoff)',
                center: 'Kern (6p+, 6n)',
                rings: [
                  { label: '1. Schale (K): max. 2 e⁻', count: 2 },
                  { label: '2. Schale (L): 4 Valenz-e⁻', count: 4 },
                ],
                highlight: '2. Schale (L): 4 Valenz-e⁻',
              },
            },
          ],
          example: {
            problem: 'Warum löst Wasser Kochsalz (Ionen), aber kein Speiseöl?',
            steps: [
              'Wasser-Dipole lagern ihre $\\delta^-$- und $\\delta^+$-Seiten um $\\text{Na}^+$- und $\\text{Cl}^-$-Ionen an (Hydrathülle).',
              'Öl besteht aus langen unpolaren Kohlenwasserstoffketten — „Ähnliches löst sich in Ähnlichem“ greift hier nicht.',
            ],
            answer: 'Polarität des Wasserdipols erklärt Löslichkeit und den hohen Siedepunkt ($100\\,^\\circ\\text{C}$).',
          },
          labs: [{ type: 'model3d', modelId: 'molecules', variantId: 'h2o', ask: 'Drehe H₂O im 3D-Betrachter und schalte oben auch einmal auf CO₂ oder Atommodell um.' }],
          tasks: [
            {
              type: 'classify',
              prompt: 'Ordne die Atom-Bausteine nach Ladung und Ort im Atom.',
              groups: ['Kern: positiv (+)', 'Kern: neutral (0)', 'Hülle: negativ (−)'],
              items: [
                { text: 'Proton', group: 0 },
                { text: 'Neutron', group: 1 },
                { text: 'Elektron', group: 2 },
                { text: 'Valenz-Elektron', group: 2 },
              ],
              hints: ['**P**roton = **p**ositiv, **N**eutron = **n**eutral.'],
            },
            {
              type: 'estimate',
              prompt: 'Wie groß ist der Bindungswinkel im Wassermolekül $\\text{H}_2\\text{O}$ ungefähr?',
              min: 90,
              max: 180,
              step: 0.5,
              unit: '°',
              answer: 104.5,
              tolerance: 4,
              hints: ['Kleiner als der Tetraederwinkel `109,5°`, aber deutlich über `90°`.'],
            },
            {
              type: 'multi',
              prompt: 'Welche Faktoren machen ein Molekül zum Dipol nach außen?',
              options: [
                'Unterschiedliche Elektronegativität zwischen den Bindungspartnern',
                'Asymmetrische bzw. gewinkelte Molekülgeometrie',
                'Mindestens 10 Neutronen im Kern',
                'Schwerpunkte positiver und negativer Teilladung fallen auseinander',
              ],
              correct: [0, 1, 3],
              hints: ['Neutronen sind elektrisch neutral und tragen nichts zur Polarität bei.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in dieser Begründung zu $\\text{CO}_2$.',
              steps: [
                'Sauerstoff zieht Elektronen viel stärker an als Kohlenstoff.',
                'Darum besitzt CO₂ stark polare C=O-Bindungen.',
                'Deswegen muss das gesamte CO₂-Molekül automatisch ein starker Dipol sein.',
              ],
              errorIndex: 2,
              fixes: [
                'Wegen der gestreckten $180^\\circ$-Form zeigen die beiden polaren Bindungen genau in entgegengesetzte Richtungen und heben sich nach außen auf.',
                'Sauerstoff ist weniger elektronegativ als Kohlenstoff.',
                'CO₂ besitzt gar keinen Kohlenstoff.',
              ],
              correctFix: 0,
              hints: ['Ziehen zwei gleich starke Personen am Seil in exakt entgegengesetzte Richtungen?'],
            },
          ],
        }),
      },
      {
        id: 'schm-l2',
        title: 'Mol, Molmasse & Stöchiometrie',
        goal: 'Gramm in Mol umrechnen und Formeln im Chemie-Labor zerlegen.',
        set: makeSet('schm-l2-set', now, {
          kind: 'math',
          topic: 'Molmasse & Stoffmenge n = m/M',
          intro: 'Atome wiegen winzig wenig – darum bündelt man sie wie „Dutzend“ in Paketen zu 1 Mol ($6{,}022 \\cdot 10^{23}$ Stück).',
          style: 'classic',
          bites: [
            {
              title: 'Was ist ein Mol?',
              text: 'Genau wie 1 Paar = 2 Stück und 1 Dutzend = 12 Stück steht **1 Mol** einfach für eine feste Teilchenzahl ($N_A \\approx 6{,}022 \\cdot 10^{23}$). Die **Molmasse $M$** gibt an, wie viele Gramm 1 Mol dieser Teilchen wiegt.',
              analogy: 'Wie Schrauben im Baumarkt abwiegen: Wenn 1 Paket (1 Mol) M6-Schrauben `56 g` wiegt, weißt du sofort, dass `112 g` exakt 2 Pakete (2 Mol) sind.',
              takeaway: '$n = \\frac{m}{M}$ (Stoffmenge in mol = Masse in g geteilt durch Molmasse in g/mol).',
              check: {
                type: 'choice',
                q: 'Die Molmasse von Wasser ($\\text{H}_2\\text{O}$) beträgt ca. $18\\,\\text{g/mol}$. Wie viel Mol sind $54\\,\\text{g}$ Wasser?',
                options: ['2 mol', '3 mol', '18 mol'],
                correct: 1,
                why: '`n = 54 g / 18 g/mol = 3 mol`.',
              },
            },
            {
              title: 'Klammern & Indizes in Formeln richtig zählen',
              text: 'Steht eine kleine Zahl hinter einer Klammer wie in $\\text{Ca(OH)}_2$, gilt sie für **jedes** Element in der Klammer: `1 × Ca`, `2 × O` und `2 × H`!',
              pitfall: 'Oft wird vergessen, auch das erste Element in der Klammer mit dem Index dahinter malzunehmen (`Ca(OH)2` hat **2** Sauerstoffatome, nicht 1!).',
              takeaway: 'Index hinter einer Klammer multipliziert alles innerhalb der Klammer.',
              check: {
                type: 'gap',
                prompt: 'Wie viele Sauerstoffatome (O) stecken insgesamt in `1` Formeleinheit $\\text{Mg(NO}_3)_2$?',
                answer: ['6'],
                options: ['2', '3', '5', '6'],
                why: '`3` innerhalb der Klammer mal `2` außerhalb der Klammer = `6` O-Atome.',
              },
            },
          ],
          figures: [
            {
              caption: 'Der direkte Umrechnungsweg von Masse (g) über die Molmasse M zur Stoffmenge (mol).',
              diagram: {
                type: 'flow',
                title: 'Stoffmenge berechnen',
                steps: ['Masse m (g)', '÷ Molmasse M (g/mol)', '= Stoffmenge n (mol)', '× N_A = Teilchenzahl'],
              },
            },
          ],
          example: {
            problem: 'Berechne die Molmasse $M$ von Kohlendioxid ($\\text{CO}_2$) mit $M(\\text{C}) = 12\\,\\text{g/mol}$ und $M(\\text{O}) = 16\\,\\text{g/mol}$.',
            steps: [
              'Atome zählen: `1 × C` und `2 × O`',
              'Massen addieren: `1 · 12 + 2 · 16 = 12 + 32 = 44 g/mol`',
            ],
            answer: '`M(CO₂) = 44 g/mol` (1 Mol CO₂ wiegt also 44 Gramm).',
          },
          labs: [{ type: 'chemistry', tab: 'molar', formula: 'H2O', ask: 'Prüfe im Chemie-Labor H2O, CO2 und Ca(OH)2 – du siehst sofort die Massenanteile in %.' }],
          tasks: [
            {
              type: 'calc',
              problem: 'Berechne die gerundete Molmasse $M$ von Methan ($\\text{CH}_4$) mit $\\text{C}=12$ und $\\text{H}=1$ in g/mol.',
              answer: { type: 'number', value: '16', tolerance: 0.2 },
              hints: ['`12 + 4 · 1`'],
              steps: ['`12 + 4 = 16 g/mol`'],
            },
            {
              type: 'sheet',
              prompt: 'Berechne in der kleinen Tabelle Molmasse und benötigte Gramm für `2,5 mol` Kochsalz ($\\text{NaCl}$).',
              rows: [
                ['Größe', 'Wert'],
                ['Na (g/mol)', '23'],
                ['Cl (g/mol)', '35,5'],
                ['M(NaCl) (g/mol)', ''],
                ['Stoffmenge n (mol)', '2,5'],
                ['Masse m für 2,5 mol (g)', ''],
              ],
              expect: { B4: '58.5', B6: '146.25' },
              hints: ['`B4 = B2 + B3`, `B6 = B4 * B5`.'],
              explain: 'M(NaCl) = `58,5 g/mol`, `2,5 · 58,5 = 146,25 g`.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den Zusammenhang zwischen Masse und Stoffmenge.',
              text: 'Teilt man die abgewogene {{1}} $m$ durch die Molmasse $M$, erhält man die Stoffmenge {{2}} in mol.',
              gaps: [['Masse'], ['n']],
              distractors: ['Dichte', 'pH'],
              hints: ['$n = m / M$'],
            },
            {
              type: 'spotError',
              prompt: 'Wo liegt der Zählfehler bei Calciumhydroxid $\\text{Ca(OH)}_2$?',
              steps: [
                'Formel: Ca(OH)₂',
                'Enthaltene Atome: 1 × Ca, 1 × O, 2 × H',
                'Rechnung: 40 + 16 + 2 = 58 g/mol',
              ],
              errorIndex: 1,
              fixes: [
                'Die `2` nach der Klammer gilt für O **und** H → also `2 × O` und `2 × H`, zusammen `40 + 32 + 2 = 74 g/mol`!',
                'Calcium wiegt 4 g/mol.',
                'Klammern ignoriert man beim Addieren.',
              ],
              correctFix: 0,
              hints: ['Multipliziere den Index hinter `(OH)₂` mit jedem Element in der Klammer!'],
            },
          ],
        }),
      },
    ],
    test: makeSet('schm-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest: Moleküle & Molmasse',
      intro: 'Prüfe Atombau, Polarität und Stöchiometrie.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Wie viel Gramm sind `0,5 mol` Kohlendioxid ($\\text{CO}_2$, $M = 44\\,\\text{g/mol}$)?',
          answer: { type: 'number', value: '22', tolerance: 0.2 },
          hints: ['`m = n · M`'],
          steps: ['`0,5 · 44 = 22 g`'],
        },
        {
          type: 'calc',
          problem: 'Wie viele Wasserstoffatome (H) stehen in der Formel $\\text{(NH}_4)_2\\text{SO}_4$?',
          answer: { type: 'number', value: '8', tolerance: 0 },
          hints: ['`4 * 2`'],
          steps: ['`4 · 2 = 8` H-Atome.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Atomen und Wasser treffen zu?',
          options: [
            'Die Ordnungszahl entspricht der Protonenzahl im Kern',
            'H₂O ist wegen seines 104,5°-Winkels ein elektrischer Dipol',
            'CO₂ ist wegen seiner 180°-Symmetrie nach außen unpolar',
            'Neutronen sind negativ geladen',
          ],
          correct: [0, 1, 2],
          hints: ['Neutronen tragen keine elektrische Ladung.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler beim Umstellen der Stoffmenge.',
          steps: [
            'Wir haben m = 36 g Wasser (M = 18 g/mol).',
            'Rechnung: n = M / m = 18 / 36 = 0,5 mol',
          ],
          errorIndex: 1,
          fixes: [
            'Die Formel lautet umgekehrt **$n = m / M$** → `36 / 18 = 2 mol`! (Einheitenprobe: g / (g/mol) = mol)',
            'Wasser hat M = 9 g/mol.',
            'Gramm darf man nicht in Mol umrechnen.',
          ],
          correctFix: 0,
          hints: ['Mache die Einheitenprobe mit Gramm und Gramm/Mol!'],
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'schm-st2',
    name: 'Stufe 2: Reaktionen & pH-Wert',
    goal: 'Reaktionsgleichungen sauber ausgleichen und pH-Skala sowie Titration verstehen.',
    sheet: `# Chemie Stufe 2 – Spickzettel

- **Massenerhaltung (Ausgleichen):** Links und rechts gleich viele Atome je Element! Nur **große Koeffizienten davor** ändern, **niemals** tiefgestellte Formel-Indizes!
- **pH-Skala:** \`0–6,9\` sauer · \`7\` neutral · \`7,1–14\` basisch (alkalisch)
- **Logarithmisch:** 1 pH-Stufe = **Faktor 10** bei der $\\text{H}^+$-Konzentration!
- **Neutralisation:** Säure + Base → Salz + Wasser ($\\text{H}^+ + \\text{OH}^- \\to \\text{H}_2\\text{O}$)`,
    lessons: [
      {
        id: 'schm-l3',
        title: 'Reaktionsgleichungen ausgleichen',
        goal: 'Atombilanzen links und rechts exakt ausbalancieren.',
        set: makeSet('schm-l3-set', now, {
          kind: 'general',
          topic: 'Reaktionsgleichungen ausgleichen',
          intro: 'Bei einer chemischen Reaktion verschwindet kein einziges Atom – alle ordnen sich nur neu an.',
          style: 'classic',
          bites: [
            {
              title: 'Goldene Regel: Niemals Indizes ändern!',
              text: 'Aus `H2 + O2 -> H2O` darfst du niemals `H2O2` machen (das wäre giftiges Wasserstoffperoxid statt Wasser!). Du setzt nur **Koeffizienten vor ganze Formeln**: **`2` H₂ + O₂ → `2` H₂O**.',
              analogy: 'Wie bei Lego-Steinen: Du darfst keinen 4er-Stein zersägen (Formel ändern), sondern nur mehr ganze Steine dazulegen (Faktor davor).',
              takeaway: 'Nur die Zahl **vor** dem Molekül anpassen — kleine Indizes in der Formel sind tabu.',
              check: {
                type: 'choice',
                q: 'Welcher Koeffizient fehlt in `N2 + ? H2 -> 2 NH3`?',
                options: ['2', '3', '6'],
                correct: 1,
                why: 'Rechts sind in `2 NH3` insgesamt `2 × 3 = 6` H-Atome → links braucht man `3` H₂.',
              },
            },
            {
              title: 'Strategie: Erst seltene Elemente, zuletzt O und H',
              text: 'Beginne bei größeren Gleichungen mit den Elementen, die nur einmal vorkommen (z. B. `C`, `Fe`, `N`), und gleiche reinen Sauerstoff (`O2`) oder Wasserstoff (`H2`) ganz zum Schluss aus.',
              takeaway: 'Element für Element abzählen – am Ende Probe auf beiden Seiten!',
              check: {
                type: 'tf',
                statement: 'Bei der ausgeglichenen Gleichung `CH4 + 2 O2 -> CO2 + 2 H2O` stehen rechts insgesamt 4 Sauerstoffatome.',
                answer: true,
                why: '`2` im `CO2` + `2 × 1` im `2 H2O` = `4` O-Atome (genau wie `2 O2` links).',
              },
            },
          ],
          figures: [
            {
              caption: 'Massenerhaltung: Vor und nach dem Pfeil muss jedes Atom genau gleich oft vorkommen.',
              diagram: {
                type: 'balance',
                title: 'Atombilanz: 2 H₂ + O₂ → 2 H₂O',
                left: { label: 'Edukte (links)', items: ['4 × H', '2 × O'] },
                right: { label: 'Produkte (rechts)', items: ['4 × H', '2 × O'] },
                fulcrum: 'ausgeglichen',
              },
            },
          ],
          example: {
            problem: 'Gleiche die Verbrennung von Propan aus: $\\text{C}_3\\text{H}_8 + \\text{O}_2 \\to \\text{CO}_2 + \\text{H}_2\\text{O}$.',
            steps: [
              'Kohlenstoff zuerst (3× links): `3 CO2` rechts setzen.',
              'Wasserstoff als nächstes (8× links): `4 H2O` rechts setzen.',
              'Sauerstoff zählen: rechts `3·2 + 4·1 = 10` O-Atome → links `5 O2`.',
            ],
            answer: '`C3H8 + 5 O2 -> 3 CO2 + 4 H2O`',
          },
          labs: [{ type: 'chemistry', tab: 'balance', equation: 'H2 + O2 -> H2O', ask: 'Teste H2 + O2 -> H2O und eigene Gleichungen direkt im Ausgleicher.' }],
          tasks: [
            {
              type: 'cloze',
              prompt: 'Ergänze die kleinsten ganzzahligen Koeffizienten.',
              text: '{{1}} Fe + {{2}} O₂ → 2 Fe₂O₃',
              gaps: [['4'], ['3']],
              distractors: ['2', '6'],
              hints: ['In `2 Fe2O3` stecken `4` Fe und `6` O-Atome (`3` × `O2`).'],
            },
            {
              type: 'calc',
              problem: 'Ausgeglichene Verbrennung von Ethan: `2 C2H6 + ? O2 -> 4 CO2 + 6 H2O`. Welcher Koeffizient gehört vor `O2`?',
              answer: { type: 'number', value: '7', tolerance: 0 },
              hints: ['Zähle alle O-Atome rechts: `4·2 + 6·1 = 14`.'],
              steps: ['14 O-Atome rechts ergeben `14 / 2 = 7` vor `O2`.'],
            },
            {
              type: 'order',
              prompt: 'Bringe die bewährten Schritte zum Ausgleichen einer Gleichung in die beste Reihenfolge.',
              items: [
                'Edukte links und Produkte rechts unverändert hinschreiben',
                'Seltene Elemente zuerst durch Koeffizienten davor angleichen',
                'Freie Elemente wie O₂ und H₂ ganz am Schluss ausgleichen',
                'Endprobe: Jedes Element links & rechts einzeln durchzählen',
              ],
              hints: ['Vom Speziellen zum Allgemeinen, am Ende gegenprüfen.'],
            },
            {
              type: 'spotError',
              prompt: 'Welcher Regelverstoß passiert beim Ausgleichen der Knallgasreaktion?',
              steps: [
                'Ausgangsgleichung: H₂ + O₂ → H₂O',
                'Lösungsversuch: H₂ + O₂ → H₂O₂',
                'Begründung: Jetzt hat man rechts auch 2 Sauerstoffatome.',
              ],
              errorIndex: 1,
              fixes: [
                'Man darf keine Formel-Indizes ändern (`H₂O₂` ist Wasserstoffperoxid statt Wasser!) — richtig ist `2 H₂ + O₂ → 2 H₂O`.',
                'Links müsste man `H₃` schreiben.',
                'Reaktionen ändern automatisch alle Indizes.',
              ],
              correctFix: 0,
              hints: ['Was unterscheidet `H₂O` von `H₂O₂`?'],
            },
          ],
        }),
      },
      {
        id: 'schm-l4',
        title: 'Säuren, Basen & pH-Titration',
        goal: 'Die logarithmische pH-Skala begreifen und Titrationskurven auswerten.',
        set: makeSet('schm-l4-set', now, {
          kind: 'math',
          topic: 'Säuren, Basen & pH-Titration',
          intro: 'Warum ist pH 2 zehnmal saurer als pH 3 — und woran erkennt man den Äquivalenzpunkt in der Titration?',
          style: 'discovery',
          hook: {
            title: 'Erst schätzen: Um wie viel stärker ist pH 2 als pH 4?',
            text: 'Zitronensaft hat etwa **pH 2**, Sprudelwasser etwa **pH 4**. Um das Wievielfache höher ist die Konzentration an $\\text{H}^+$-Ionen im Zitronensaft?',
            analogy: 'Wie die Richter-Skala bei Erdbeben: Jeder Schritt auf der pH-Skala bedeutet Faktor **10**!',
            check: {
              type: 'estimate',
              q: 'Faktor der H⁺-Konzentration von pH 4 auf pH 2 (2 Schritte Unterschied):',
              min: 2,
              max: 200,
              step: 2,
              unit: '×',
              answer: 100,
              tolerance: 5,
              why: '2 pH-Stufen = `$10^2 = 100$-mal` höhere H⁺-Konzentration!',
            },
          },
          bites: [
            {
              title: 'Sauer, Neutral, Basisch — Protonen-Donatoren vs. -Akzeptoren',
              text: '**Säuren** geben Protonen ($\\text{H}^+$) ab und senken den pH-Wert unter `7`. **Basen** nehmen Protonen auf (oder liefern $\\text{OH}^-$) und erhöhen ihn über `7`. Bei der **Neutralisation** entstehen Salz und Wasser.',
              analogy: 'Wie ein Konto mit Vorzeichen: Viele $\\text{H}^+$-Ionen = tiefer pH (0–6); Übergewicht an $\\text{OH}^-$ = hoher pH (8–14); Gleichstand = pH 7.',
              takeaway: 'Je **kleiner** der pH-Wert, desto **saurer** die Lösung (pro Schritt ×10).',
              check: {
                type: 'choice',
                q: 'Welche Lösung ist am stärksten **basisch** (alkalisch)?',
                options: ['pH 1,5 (Magensäure)', 'pH 7,0 (reines Wasser)', 'pH 13,0 (Natronlauge)'],
                correct: 2,
                why: 'Alles deutlich über 7 (bis 14) ist stark basisch.',
              },
            },
            {
              title: 'Titration & Äquivalenzpunkt',
              text: 'Bei einer **Titration** tropfst du so lange eine bekannte Lauge zu einer unbekannten Säure, bis der pH-Wert steil nach oben springt: Genau am Wendepunkt (**Äquivalenzpunkt**) liegt die exakte Stoffmenge $n(\\text{Säure}) = n(\\text{Base})$ vor.',
              pitfall: 'Der Äquivalenzpunkt liegt bei starken Säuren + starken Basen bei pH 7, bei schwachen Säuren (z. B. Essigsäure) aber **über** pH 7!',
              takeaway: 'Der steile Sprung in der Titrationskurve markiert das exakte Neutralisations-Verhältnis.',
              check: {
                type: 'tf',
                statement: 'Am Äquivalenzpunkt einer Säure-Base-Titration ändert ein einziger Tropfen den pH-Wert besonders stark (steiler Sprung).',
                answer: true,
              },
            },
          ],
          figures: [
            {
              caption: 'Die pH-Skala von 0 (stark sauer) über 7 (neutral) bis 14 (stark basisch).',
              diagram: {
                type: 'numberline',
                title: 'pH-Skala im Überblick',
                min: 0,
                max: 14,
                unit: 'pH',
                marks: [
                  { value: 2, label: 'Zitrone (~2)' },
                  { value: 7, label: 'Wasser (7)' },
                  { value: 11, label: 'Seife (~11)' },
                  { value: 13, label: 'Lauge (13)' },
                ],
                ranges: [
                  { from: 0, to: 6.5, label: 'sauer' },
                  { from: 7.5, to: 14, label: 'basisch' },
                ],
              },
            },
          ],
          example: {
            problem: 'Du verdünnst Salzsäure mit **pH 2** mit Wasser auf das **10-fache Volumen**. Welchen pH hat sie danach?',
            steps: [
              '10-fach verdünnt → $\\text{H}^+$-Konzentration sinkt auf $1/10$',
              'Ein Faktor 10 weniger entspricht genau **+1 pH-Stufe**',
            ],
            answer: 'Neuer pH = `3`.',
          },
          labs: [{ type: 'chemistry', tab: 'titration', ask: 'Tropfe im Titrations-Labor Lauge dazu und beobachte den pH-Sprung am Äquivalenzpunkt.' }],
          tasks: [
            {
              type: 'classify',
              prompt: 'Ordne die Alltags- und Laborstoffe richtig in die pH-Skala ein.',
              groups: ['Sauer (pH < 7)', 'Neutral (pH ≈ 7)', 'Basisch (pH > 7)'],
              items: [
                { text: 'Zitronensaft (pH 2,3)', group: 0 },
                { text: 'Reines Wasser (pH 7,0)', group: 1 },
                { text: 'Natronlauge (pH 13)', group: 2 },
                { text: 'Haushaltsessig (pH 3,0)', group: 0 },
              ],
              hints: ['Unter 7 = sauer, 7 = neutral, über 7 = basisch.'],
            },
            {
              type: 'calc',
              problem: 'Eine Lösung hat pH `1`. Du verdünnst sie auf das **100-fache Volumen** (Konzentration ÷ 100). Welchen pH-Wert misst du jetzt?',
              answer: { type: 'number', value: '3', tolerance: 0.1 },
              hints: ['Faktor 100 = $10^2$ → zwei pH-Einheiten nach oben.'],
              steps: ['`1 + 2 = 3`'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über die pH-Skala und Neutralisation stimmen?',
              options: [
                'pH 2 hat 10× mehr H⁺ als pH 3',
                'Bei Säure + Base entstehen Salz und Wasser',
                'Am Äquivalenzpunkt einer starken Säure + starken Base liegt pH = 7',
                'pH 12 ist extrem stark sauer',
              ],
              correct: [0, 1, 2],
              hints: ['Hohe pH-Werte nahe 14 sind basisch/alkalisch, nicht sauer!'],
            },
            {
              type: 'spotError',
              prompt: 'Wo liegt der Rechenfehler in dieser Verdünnungs-Aussage?',
              steps: [
                'Eine Säure hat den pH-Wert 2.',
                'Ich verdünne sie im Verhältnis 1:10 mit destilliertem Wasser.',
                'Weil sie 10-mal schwächer ist, sinkt der pH-Wert um 10 auf 0,2.',
              ],
              errorIndex: 2,
              fixes: [
                'Die pH-Skala ist logarithmisch (Faktor 10 = **+1 pH-Stufe**): Verdünnen macht die Säure weniger sauer, der pH **steigt** also von 2 auf **3**!',
                'Verdünnen macht jede Säure sofort basisch auf pH 14.',
                'pH 0,2 gibt es chemisch nicht.',
              ],
              correctFix: 0,
              hints: ['Wird eine Säure durch Verdünnen saurer (tieferer pH) oder milder (höherer pH)?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('schm-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest: Reaktionen & pH',
      intro: 'Prüfe Gleichungen ausgleichen und die pH-Skala.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Welcher Koeffizient gehört vor `HCl` in: `Mg + ? HCl -> MgCl2 + H2`?',
          answer: { type: 'number', value: '2', tolerance: 0 },
          hints: ['Rechts stecken `2` H und `2` Cl.'],
          steps: ['`Mg + 2 HCl -> MgCl2 + H2`'],
        },
        {
          type: 'calc',
          problem: 'Um das Wievielfache ist eine Säure mit pH `2` konzentrierter an $\\text{H}^+$ als eine mit pH `5`?',
          answer: { type: 'number', value: '1000', tolerance: 0 },
          hints: ['3 pH-Stufen Unterschied = $10^3$.'],
          steps: ['`10 · 10 · 10 = 1000`'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige die Säure-Base-Grundlagen.',
          text: 'Bei der Neutralisation verbinden sich $\\text{H}^+$ und $\\text{OH}^-$ zu {{1}}. Eine Flüssigkeit mit pH 9 reagiert {{2}}.',
          gaps: [['Wasser', 'H2O'], ['basisch', 'alkalisch']],
          distractors: ['CO2', 'sauer'],
          hints: ['Über pH 7 ist nicht sauer, sondern …'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler beim Ausgleichen dieser Gleichung.',
          steps: [
            'Gegeben: N₂ + H₂ → NH₃',
            'Versuch: N₂ + 2 H₂ → 2 NH₃',
            'Kontrolle N: 2 links, 2 rechts.',
          ],
          errorIndex: 1,
          fixes: [
            'Auf der rechten Seite sind in `2 NH₃` insgesamt **6 H-Atome** — links braucht es also **`3 H₂`** statt `2 H₂`!',
            'Rechts dürfte man nur `1 NH₃` schreiben.',
            'Stickstoff N hat auf beiden Seiten 4 Atome.',
          ],
          correctFix: 0,
          hints: ['Zähle die Wasserstoffatome rechts (`2 × 3`) gegen links (`2 × 2`) nach!'],
        },
      ],
    }),
  };

  return {
    id: 'starter-chemistry',
    starterVersion: STARTER_VERSION,
    topic: 'Chemie: Moleküle, Gleichungen & pH',
    title: 'Chemie: Moleküle, Gleichungen & pH',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 1,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Humanbiologie & Genetik in 3D', why: 'Von Molekülen zur DNA & menschlichen Zelle' },
      { title: 'Physik: Mechanik, Wellen & Optik', why: 'Naturgesetze im Physik-Labor erkunden' },
    ],
    plan: {
      approach: 'Interaktive 3D-Moleküle plus das eingebaute Chemie-Labor (Molmasse-Rechner, exakter Gleichungs-Ausgleicher & pH-Titration) — komplett offline.',
      duration: 'ca. 40 Minuten',
    },
    stages: [s1, s2],
    createdAt: now,
    updatedAt: now,
  };
}

// =====================================================================
// 7. Humanbiologie & Genetik in 3D (mit interaktiven 3D-Modellen!)
// =====================================================================
export function buildBiologySkill(now: number): Skill {
  const s1: Stage = {
    id: 'sbio-st1',
    name: 'Stufe 1: Zelle & DNA',
    goal: 'Aufbau der eukaryotischen Zelle und den genetischen Code in 3D durchdringen.',
    sheet: `# Biologie Stufe 1 – Spickzettel

- **Eukaryotische Zelle:** **Zellkern** (DNA-Steuerzentrale) · **Mitochondrien** (Kraftwerke: erzeugen den Zell-Akku **ATP** = Adenosintriphosphat) · **Ribosomen** (Protein-Fabriken) · **Zellmembran** (selektive Grenze)
- **DNA-Basenpaarung (Chargaff):** **A ↔ T** (2 Wasserstoffbrücken) und **G ↔ C** (3 Wasserstoffbrücken)
- **RNA vs. DNA:** RNA hat **Ribose** statt Desoxyribose, **Uracil (U)** statt Thymin (T) und ist meist einzelsträngig`,
    lessons: [
      {
        id: 'sbio-l1',
        title: 'Die eukaryotische Zelle in 3D',
        goal: 'Die wichtigsten Zellorganellen im 3D-Modell finden und ihre Aufgaben zuordnen.',
        set: makeSet('sbio-l1-set', now, {
          kind: 'general',
          topic: 'Aufbau der eukaryotischen Zelle',
          intro: 'Drehe das 3D-Zellmodell unten, klicke Organellen an und verstehe ihre Arbeitsteilung wie in einer Fabrik.',
          style: 'classic',
          bites: [
            {
              title: 'Arbeitsteilung & Energie in der Zelle (ATP)',
              text: 'Anders als Bakterien (Prokaryoten) unterteilen **Eukaryoten** (Tiere, Pflanzen, Pilze) ihr Inneres in membranumhüllte Räume (**Organellen**). Für jede Bewegung, jeden Transport und jeden Aufbau brauchen Zellen Energie – geliefert als **ATP** (*Adenosintriphosphat*, der universelle „Mini-Akku“ bzw. die Energiewährung der Zelle), den die **Mitochondrien** durch Zellatmung aufladen.',
              analogy: 'Wie eine Stadt mit eigenen Betrieben: Direktion (**Zellkern**), Kraftwerk (**Mitochondrium**, lädt die **ATP-Akkus** für alle anderen auf), Montageband (**Ribosomen**) und Stadttor mit Pförtner (**Zellmembran**).',
              takeaway: 'Kompartimentierung ermöglicht Arbeitsteilung – und Mitochondrien liefern dafür den Zell-Akku ATP (Energiewährung).',
              check: {
                type: 'choice',
                q: 'Welches Organell lädt die universelle Energiewährung **ATP** für die Zelle auf?',
                options: ['Golgi-Apparat', 'Mitochondrium', 'Zellmembran'],
                correct: 1,
                why: 'In den Mitochondrien läuft die Zellatmung — hier wird aus Nährstoffen das ATP (der Zell-Akku) gewonnen.',
              },
            },
            {
              title: 'Vom Bauplan zum fertigen Protein',
              text: 'Der Bauplan liegt sicher im **Zellkern**. Arbeitskopien davon (**mRNA** = Boten-RNA) wandern hinaus zu den **Ribosomen**, die daraus Aminosäureketten (**Proteine**) knüpfen. Das **Endoplasmatische Retikulum (ER)** und der **Golgi-Apparat** falten, verpacken und verschicken sie ans Ziel. Interessant: **Mitochondrien** besitzen noch eigene kleine ringförmige DNA, weil sie vor Jahrmillionen einmal eigenständige Vorläufer-Bakterien waren (*Endosymbiontentheorie*).',
              pitfall: 'Pflanzenzellen haben zusätzlich Zellwand und Chloroplasten – tierische Zellen besitzen genau diese *nicht*!',
              takeaway: 'Zellkern (Plan) → mRNA (Bote) → Ribosom (Bau) → ER & Golgi (Verpackung & Versand).',
              check: {
                type: 'tf',
                statement: 'Mitochondrien besitzen interessanterweise eigene kleine ringförmige DNA (Endosymbiontentheorie).',
                answer: true,
                why: 'Genau! Sie stammen ursprünglich von eigenständigen Vorläufer-Bakterien ab, die in Ur-Zellen aufgenommen wurden.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die wichtigsten Funktionseinheiten einer tierischen Eukaryoten-Zelle – klicke auf ein Organell für Details.',
              diagram: {
                type: 'preset',
                preset: 'zelle',
                title: 'Zellorganellen im Überblick',
              },
            },
          ],
          example: {
            problem: 'Warum enthalten Herzmuskelzellen besonders viele Mitochondrien, Hautzellen dagegen weniger?',
            steps: [
              'Jede Muskelkontraktion verbraucht ununterbrochen große Mengen **ATP** (den universellen „Mini-Akku“ aus den Mitochondrien).',
              'Zellen passen ihre Organellen-Anzahl genau an ihren Energiebedarf an.',
            ],
            answer: 'Mehr Energiebedarf = deutlich höhere Mitochondrien-Dichte.',
          },
          labs: [{ type: 'model3d', modelId: 'cell', ask: 'Erkunde Zellkern, Mitochondrien, ER und Membran direkt im 3D-Zellmodell.' }],
          tasks: [
            {
              type: 'classify',
              prompt: 'Ordne jedes Organell seiner Hauptaufgabe zu.',
              groups: ['Erbgut & Steuerung', 'Energie (ATP)', 'Proteinbau & Versand'],
              items: [
                { text: 'Zellkern (Nukleus)', group: 0 },
                { text: 'Mitochondrium', group: 1 },
                { text: 'Ribosom', group: 2 },
                { text: 'Golgi-Apparat', group: 2 },
              ],
              hints: ['Kraftwerk = ATP, Montage = Ribosom, Versand = Golgi.'],
            },
            {
              type: 'order',
              prompt: 'Bringe den Weg vom Gen bis zum versandfertigen Export-Protein in die richtige Reihenfolge.',
              items: [
                'DNA im Zellkern wird als mRNA abgelesen',
                'Ribosom übersetzt mRNA in eine Proteinkette',
                'Golgi-Apparat verpackt das Protein in Vesikel',
                'Vesikel verschmilzt mit der Zellmembran nach außen',
              ],
              hints: ['Vom Kern über das Ribosom zum Golgi an den Rand.'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen unterscheiden **Eukaryoten** (z. B. Mensch) von Bakterien (Prokaryoten)?',
              options: [
                'Besitzen einen membranumhüllten Zellkern',
                'Haben Mitochondrien zur ATP-Gewinnung',
                'Nutzen gar keine DNA als Erbgut',
                'Unterteilen Aufgaben in verschiedene Organellen',
              ],
              correct: [0, 1, 3],
              hints: ['Alle Lebewesen mit Zellen nutzen DNA als Erbgut!'],
            },
            {
              type: 'spotError',
              prompt: 'Finde die verwechselte Funktion in dieser Übersicht.',
              steps: [
                'Der Zellkern schützt den DNA-Bauplan.',
                'Die Zellmembran kontrolliert, welche Stoffe hinein- und hinausgelangen.',
                'Die Ribosomen erzeugen den Großteil des zellulären ATPs durch Zellatmung.',
              ],
              errorIndex: 2,
              fixes: [
                'Zellatmung & ATP-Produktion finden in den **Mitochondrien** statt — Ribosomen stellen **Proteine** her!',
                'Der Zellkern besteht ausschließlich aus Wasser.',
                'Ribosomen kommen nur in Pflanzen vor.',
              ],
              correctFix: 0,
              hints: ['Verwechslung zwischen „Kraftwerk“ und „Protein-Fabrik“.'],
            },
          ],
        }),
      },
      {
        id: 'sbio-l2',
        title: 'DNA-Doppelhelix & Basenpaarung',
        goal: 'Komplementäre Basenpaare bilden und Chargaff-Regeln rechnen.',
        set: makeSet('sbio-l2-set', now, {
          kind: 'general',
          topic: 'DNA-Struktur & Basenpaarung',
          intro: 'Vier Buchstaben (A, T, G, C) reichen aus, um den kompletten Bauplan jedes Lebewesens zu codieren.',
          style: 'classic',
          bites: [
            {
              title: 'Schlüssel-Schloss-Prinzip: A mit T, G mit C',
              text: 'Die zwei Stränge der DNA-Doppelhelix halten über Wasserstoffbrücken zwischen exakt passenden Basen zusammen: **Adenin (A)** bindet immer an **Thymin (T)**, **Guanin (G)** immer an **Cytosin (C)**.',
              analogy: 'Wie ein Reißverschluss: Nur die genau passenden Zähne greifen sauber ineinander — kennst du einen Strang, kennst du sofort den Gegenstrang.',
              takeaway: 'Komplementär in der DNA: `A ↔ T` und `G ↔ C`.',
              check: {
                type: 'gap',
                prompt: 'Wie lautet der Gegenstrang zur DNA-Folge `A T G C`?',
                answer: ['T A C G', 'TACG'],
                options: ['T A C G', 'U A C G', 'A T G C', 'G C A T'],
                why: 'In der DNA wird `A→T`, `T→A`, `G→C`, `C→G`.',
              },
            },
            {
              title: 'Chargaff-Regel & der Unterschied zur RNA',
              text: 'Weil immer ein `A` auf ein `T` trifft, gilt in jeder doppelsträngigen DNA automatisch `%A = %T` und `%G = %C`. Bei **RNA** dagegen steht statt Thymin (`T`) die Base **Uracil (`U`)**!',
              pitfall: 'Da `G ↔ C` über **3** Wasserstoffbrücken hält (`A ↔ T` nur über **2**), ist G-C-reiche DNA temperaturstabiler!',
              takeaway: '`%A = %T` und `%G = %C`; in Summe immer `100 %`.',
              check: {
                type: 'tf',
                statement: 'Beträgt der Adenin-Anteil einer Doppelstrang-DNA 20 %, liegt ihr Guanin-Anteil bei 30 %.',
                answer: true,
                why: 'Genau: `A = 20 %`, also auch `T = 20 %` (zusammen 40 %). Die übrigen `60 %` teilen sich `G` und `C` zu je `30 %`.',
              },
            },
          ],
          figures: [
            {
              caption: 'DNA als stabiles Langzeit-Archiv vs. RNA als kurzlebige Arbeitskopie.',
              diagram: {
                type: 'compare',
                title: 'DNA vs. RNA',
                columns: [
                  { title: 'DNA (Speicher)', items: ['Doppelstrang (Helix)', 'Basen: A, T, G, C', 'Zucker: Desoxyribose'] },
                  { title: 'RNA (Bote / mRNA)', items: ['Meist Einzelstrang', 'Basen: A, U (Uracil), G, C', 'Zucker: Ribose'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Eine Bakterien-DNA hat einen Cytosin-Anteil (`C`) von `22 %`. Berechne alle anderen Basenanteile.',
            steps: [
              'Da `C ↔ G`: `G = 22 %` (zusammen `44 %`)',
              'Rest für A und T zusammen: `100 % − 44 % = 56 %`',
              'Halbieren (`A = T`): `A = 28 %` und `T = 28 %`',
            ],
            answer: '`C = 22 %`, `G = 22 %`, `A = 28 %`, `T = 28 %`',
          },
          labs: [{ type: 'model3d', modelId: 'dna', ask: 'Drehe die DNA-Doppelhelix in 3D und untersuche Zucker-Phosphat-Rückgrat und Basenpaare.' }],
          tasks: [
            {
              type: 'calc',
              problem: 'In einer doppelsträngigen DNA machen `Guanin (G)` genau **18 %** aller Basen aus. Wie viel Prozent entfallen auf **Thymin (T)**?',
              answer: { type: 'number', value: '32', tolerance: 0.1 },
              hints: ['`G = 18 %` → `C = 18 %` → Rest `64 %` teilen sich `A` und `T`.'],
              steps: ['`(100 - 2·18) / 2 = 64 / 2 = 32 %`'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Basenpaar-Regeln.',
              text: 'In der DNA paart sich Adenin immer mit {{1}}; in der {{2}} ersetzt dagegen Uracil (U) diese Base.',
              gaps: [['Thymin', 'T'], ['RNA', 'mRNA']],
              distractors: ['Cytosin', 'Zellmembran'],
              hints: ['`A ↔ T` in DNA; `U` kommt in RNA vor.'],
            },
            {
              type: 'multi',
              prompt: 'Was trifft auf die DNA-Doppelhelix zu?',
              options: [
                'A und T verbinden sich über 2 Wasserstoffbrücken',
                'G und C verbinden sich über 3 Wasserstoffbrücken',
                'Die Stränge verlaufen gegenläufig (antiparallel)',
                'Uracil kommt regulär als vierte Standardbase in jeder DNA vor',
              ],
              correct: [0, 1, 2],
              hints: ['Uracil (U) ersetzt Thymin erst in der RNA!'],
            },
            {
              type: 'spotError',
              prompt: 'Wo steckt der Fehler in dieser Transkription von DNA zu mRNA?',
              steps: [
                'DNA-Matrizenstrang: A — G — T — C',
                'Komplementäre Basen laut Schüler:',
                'mRNA-Strang: T — C — A — G',
              ],
              errorIndex: 2,
              fixes: [
                'In der **mRNA** gibt es kein Thymin (`T`), sondern **Uracil (`U`)** — richtig ist `U — C — A — G`!',
                'Aus `G` entsteht in der RNA wieder `G`.',
                'Die Basen werden in umgekehrter Reihenfolge verdoppelt.',
              ],
              correctFix: 0,
              hints: ['Welcher Buchstabe kommt in der RNA anstelle von `T` vor?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sbio-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest: Zelle & DNA',
      intro: 'Zeige, dass du Zellorganellen und Basenpaarung sicher beherrschst.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Eine Doppelstrang-DNA besteht zu **35 %** aus Adenin (`A`). Wie hoch ist ihr **Cytosin-Anteil (`C`)** in %?',
          answer: { type: 'number', value: '15', tolerance: 0.1 },
          hints: ['`A = T = 35 %` (70 %); Rest `30 %` für `G` und `C`.'],
          steps: ['`(100 - 70) / 2 = 15 %`'],
        },
        {
          type: 'classify',
          prompt: 'Sortiere die Aussagen zu DNA bzw. Organellen.',
          groups: ['DNA-Fakt', 'Zellorganell-Fakt'],
          items: [
            { text: 'Komplementäre Paarung G ↔ C', group: 0 },
            { text: 'Mitochondrien produzieren ATP', group: 1 },
            { text: 'Doppelhelix mit Zucker-Phosphat-Rückgrat', group: 0 },
            { text: 'Ribosomen knüpfen Proteine', group: 1 },
          ],
          hints: ['Molekularer Speicher vs. Zellfabrik.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die fehlenden Fachbegriffe.',
          text: 'Proteine werden an den {{1}} nach dem Bauplan der mRNA hergestellt; im Gegenstrang der DNA steht zu Cytosin immer {{2}}.',
          gaps: [['Ribosomen'], ['Guanin', 'G']],
          distractors: ['Mitochondrien', 'Adenin'],
          hints: ['Protein-Montage vs. 3-Brücken-Partner von C.'],
        },
        {
          type: 'spotError',
          prompt: 'Welcher Fehler steckt in dieser DNA-Berechnung?',
          steps: [
            'Eine DNA-Probe hat 25 % Cytosin (C).',
            'Deswegen hat sie auch 25 % Adenin (A).',
            'Die restlichen 50 % sind Guanin und Thymin.',
          ],
          errorIndex: 1,
          fixes: [
            '`C` paart sich stets mit **`G` (Guanin = 25 %)** — `A` und `T` belegen zusammen die übrigen 50 % (je 25 %, zufällig hier numerisch gleich, aber falsche Begründung!).',
            'Cytosin und Adenin ergeben immer 100 %.',
            'DNA enthält kein Guanin.',
          ],
          correctFix: 0,
          hints: ['Welcher Partner gehört nach Chargaff zu Cytosin?'],
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'sbio-st2',
    name: 'Stufe 2: Herz-Kreislauf & Gehirn',
    goal: 'Blutfluss durch die Herzkammern und Gehirnareale fürs Lernen verstehen.',
    sheet: `# Biologie Stufe 2 – Spickzettel

- **Lungenkreislauf:** Rechte Herzkammer → **Lunge** ($\\text{O}_2$ aufnehmen) → linker Vorhof
- **Körperkreislauf:** Linke Herzkammer (dicke Muskelschicht!) → **Aorta** → Körper → rechter Vorhof
- **Klappen:** Verhindern Rückfluss (Segelklappen zwischen Vorhof & Kammer; Taschenklappen zu den Arterien)
- **Gehirn & Lernen:** **Hippocampus** (Kurzzeit → Langzeit-Übertragung) · **Kortex** (Speicherung) · **Präfrontaler Kortex** (Fokus & Planung)`,
    lessons: [
      {
        id: 'sbio-l3',
        title: 'Herz & Blutkreislauf',
        goal: 'Rechte vs. linke Herzhälfte, Klappen und Doppelkreislauf im 3D-Modell verfolgen.',
        set: makeSet('sbio-l3-set', now, {
          kind: 'general',
          topic: 'Das menschliche Herz',
          intro: 'Unser Herz ist eine Doppelpumpe: rechts für die Lunge, links mit starker Muskelwand für den gesamten Körper.',
          style: 'classic',
          bites: [
            {
              title: 'Zwei getrennte Kreisläufe in Serie',
              text: 'Sauerstoffarmes Blut aus dem Körper fließt in die **rechte Herzhälfte** und wird über die Lungenarterie in die **Lunge** gepumpt. Frisch beladen kehrt es in die **linke Herzhälfte** zurück und schießt durch die **Aorta** in den Körper.',
              analogy: 'Wie ein Achter-Kreislauf mit zentralem Doppel-Bahnhof: Nach jedem Abstecher durch die Stadt geht das Blut erst zum „Auftanken“ durch die Lunge.',
              takeaway: 'Rechts pumpt zur Lunge (**kleiner Kreislauf**); links pumpt durch den ganzen Körper (**großer Kreislauf**).',
              check: {
                type: 'choice',
                q: 'Warum ist die Muskelwand der **linken** Herzkammer rund 3× dicker als die der rechten?',
                options: [
                  'Sie muss gegen viel höheren Widerstand durch den gesamten Körper bis in Zehen & Kopf pumpen',
                  'Auf der linken Seite liegen gar keine Herzklappen',
                  'Weil das linke Blut gefroren ist',
                ],
                correct: 0,
                why: 'Der Körperkreislauf erfordert rund 5–6× mehr Druck als der kurze Weg durch die benachbarte Lunge!',
              },
            },
            {
              title: 'Arterie vs. Vene: Richtung entscheidet, nicht O₂!',
              text: '**Arterien** führen Blut **vom Herzen weg** (A = Away); **Venen** führen Blut **zum Herzen hin**. Achtung Falle: Die *Lungenarterie* transportiert daher **sauerstoffarmes** Blut zur Lunge!',
              pitfall: 'Merksatz „Arterie = immer sauerstoffreich“ stimmt im Lungenkreislauf genau **nicht**!',
              takeaway: '**A**rterie = **A**bfluss vom Herzen; **V**ene = **V**om Körper/Lunge zurück zum Herzen.',
              check: {
                type: 'tf',
                statement: 'Die Lungenvene bringt sauerstoffreiches Blut von der Lunge zurück in den linken Vorhof.',
                answer: true,
                why: 'Stimmt! Sie fließt *zum* Herzen hin (deshalb Vene), trägt aber frischen Sauerstoff aus der Lunge.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die ununterbrochene Acht des Doppelkreislaufs.',
              diagram: {
                type: 'cycle',
                title: 'Blutkreislauf',
                steps: ['Rechtes Herz', 'Lunge (+O₂)', 'Linkes Herz', 'Körper / Aorta'],
                highlight: 'Linkes Herz',
              },
            },
          ],
          example: {
            problem: 'Berechne das Herzminutenvolumen in Ruhe bei `70 Schlägen/min` und `70 ml` Schlagvolumen.',
            steps: [
              'Volumen je Minute: `70 × 70 ml = 4.900 ml`',
              'In Litern: `4,9 Liter` pro Minute — unter Sport bis über `20 l/min`!',
            ],
            answer: 'Rund `5 Liter/min` pumpt das Herz bereits in völliger Ruhe.',
          },
          labs: [{ type: 'model3d', modelId: 'heart', ask: 'Drehe das 3D-Herzmodell und vergleiche linke Kammer, rechte Kammer, Vorhöfe und Aorta.' }],
          tasks: [
            {
              type: 'order',
              prompt: 'Verfolge einen Blutstropfen ab der Rückkehr aus dem Körper bis wieder in die Aorta.',
              items: [
                'Rechter Vorhof & rechte Kammer nehmen O₂-armes Blut auf',
                'Pumpstoß über Lungenarterie zur Lunge (Gasaustausch)',
                'Lungenvene führt O₂-reiches Blut in den linken Vorhof',
                'Linke Kammer drückt das Blut kräftig in die Aorta',
              ],
              hints: ['Erst rechts → Lunge → dann links → Körper (Aorta).'],
            },
            {
              type: 'calc',
              problem: 'Bei einem Ausdauerlauf schlägt das Herz `150×/min` mit `0,11 L` je Schlag. Wie viele Liter Blut pumpt es in **1 Minute**?',
              answer: { type: 'number', value: '16.5', tolerance: 0.1 },
              hints: ['`150 * 0,11`'],
              steps: ['`150 · 0,11 = 16,5 Liter/min`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die Gefäße und Kammern der richtigen Seite zu.',
              groups: ['Sauerstoffarm (→ Lunge)', 'Sauerstoffreich (→ Körper)'],
              items: [
                { text: 'Rechte Herzkammer', group: 0 },
                { text: 'Lungenarterie', group: 0 },
                { text: 'Aorta', group: 1 },
                { text: 'Linke Herzkammer', group: 1 },
              ],
              hints: ['Rechts + zur Lunge hin = O₂-arm; von der Lunge zurück + links = O₂-reich.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den klassischen Anatomie-Fehler in diesem Text.',
              steps: [
                'Arterien führen Blut vom Herzen weg, Venen zum Herzen hin.',
                'Die rechte Herzkammer pumpt Blut zur Lunge.',
                'Weil jede Arterie sauerstoffreiches Blut führt, ist das Blut in der Lungenarterie bereits voll mit Sauerstoff beladen.',
              ],
              errorIndex: 2,
              fixes: [
                'Die Lungenarterie führt gerade **sauerstoffarmes** Blut *zur* Lunge hin, um es dort erst aufzutanken!',
                'Die Lungenarterie führt zum rechten Fuß.',
                'Venen transportieren niemals Blut.',
              ],
              correctFix: 0,
              hints: ['Wohin fließt die *Lungenarterie* — kommt sie aus der Lunge oder geht sie erst hinein?'],
            },
          ],
        }),
      },
      {
        id: 'sbio-l4',
        title: 'Gehirnareale & Gedächtnis in 3D',
        goal: 'Wie Hippocampus, Großhirnrinde und Schlaf zusammen Erinnerungen festigen.',
        set: makeSet('sbio-l4-set', now, {
          kind: 'general',
          topic: 'Neuroanatomie & Lernen',
          intro: 'Schau dir im 3D-Gehirnmodell an, wo Fokus, Bewegung, Emotion und Gedächtniskonsolidierung sitzen.',
          style: 'classic',
          bites: [
            {
              title: 'Hippocampus als „Schreibkopf“ für Langzeiterinnerungen',
              text: 'Neue Fakten landen zuerst flüchtig im **Arbeitsgedächtnis** (präfrontaler Kortex). Der **Hippocampus** wirkt dann wie ein Index-Schreiber: Vor allem im **Tiefschlaf** spielt er tagsüber Gelerntes erneut ab und überträgt es dauerhaft in die weite **Großhirnrinde (Kortex)**.',
              analogy: 'Wie ein Zwischenspeicher am Tag und nächtliches Backup auf die große Festplatte.',
              takeaway: 'Ohne ausreichend Schlaf verpufft ein Großteil der Tages-Lernarbeit im Hippocampus.',
              check: {
                type: 'choice',
                q: 'Welche Struktur überträgt neue Fakten vom Kurzzeit- ins Langzeitgedächtnis?',
                options: ['Kleinhirn', 'Hippocampus', 'Aorta'],
                correct: 1,
                why: 'Der Hippocampus (im Schläfenlappen) konsolidiert neue deklarative Erinnerungen.',
              },
            },
            {
              title: 'Präfrontaler Kortex, Amygdala & Kleinhirn',
              text: 'Hinter der Stirn sitzt der **präfrontale Kortex** für Fokus und Planung. Tief im Inneren reagiert die **Amygdala** blitzschnell auf Stress/Gefahr, während das **Kleinhirn** Bewegungsabläufe (z. B. Fahrradfahren, Klavierspielen) automatisiert.',
              pitfall: 'Unter Dauerstress feuert die Amygdala stark und hemmt die ruhige Arbeitsweise des präfrontalen Kortex („Blackout“ in Prüfungen)!',
              takeaway: 'Ruhiger Fokus (Präfrontal) + Schlaf-Konsolidierung (Hippocampus) = stabiles Wissen.',
              check: {
                type: 'tf',
                statement: 'Bewegungsroutinen wie Tippen oder Radfahren werden wesentlich durch das Kleinhirn verfeinert.',
                answer: true,
              },
            },
          ],
          figures: [
            {
              caption: 'Vom flüchtigen Arbeitsspeicher zur stabilen Spur in der Großhirnrinde.',
              diagram: {
                type: 'layers',
                title: 'Gedächtnis-Ebenen im Gehirn',
                layers: [
                  { label: 'Präfrontaler Kortex', note: 'Fokus, Verstehen & Arbeitsgedächtnis' },
                  { label: 'Hippocampus (Tag → Nacht)', note: 'Sortiert & wiederholt im Schlaf' },
                  { label: 'Großhirnrinde (Neokortex)', note: 'Dauerhaftes Wissensnetz' },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum erinnert man sich nach `3 Tagen × 30 Min.` + Schlaf besser als nach `1 × 90 Min.` spät in der Nacht?',
            steps: [
              'Zwischen den drei Tagen laufen jeweils komplette Tiefschlaf-Konsolidierungszyklen ab.',
              'Jedes erneute Abrufen reaktiviert die Spur und baut zusätzliche Verknüpfungen.',
            ],
            answer: 'Verteilte Sessions + Schlaf verdreifachen die Langzeitstabilität.',
          },
          labs: [{ type: 'model3d', modelId: 'brain', ask: 'Erkunde Frontallappen, Kortex, Hippocampus, Amygdala und Kleinhirn im 3D-Modell.' }],
          tasks: [
            {
              type: 'classify',
              prompt: 'Ordne die Gehirnareale ihrer Hauptrolle zu.',
              groups: ['Planung & Fokus', 'Gedächtnis-Übertragung', 'Bewegung & Koordination'],
              items: [
                { text: 'Präfrontaler Kortex', group: 0 },
                { text: 'Hippocampus', group: 1 },
                { text: 'Kleinhirn (Cerebellum)', group: 2 },
                { text: 'Schlaf-Konsolidierung über Schläfenlappen', group: 1 },
              ],
              hints: ['Stirnlappen = Planung; Kleinhirn = Motorik.'],
            },
            {
              type: 'scenario',
              prompt: 'Morgen um 8:00 Uhr steht eine anspruchsvolle Klausur an. Es ist 22:30 Uhr — du bist müde, aber 2 Themen fehlen noch leicht. Was tust du?',
              start: 's_night',
              nodes: [
                {
                  id: 's_night',
                  text: 'Du überlegst: Noch eine kurze 20-Minuten-Wiederholung und dann schlafen, oder mit Kaffee bis 3:00 Uhr durchziehen?',
                  choices: [
                    { text: '20 Min. die Lücken aktiv abfragen, dann um 23:00 Uhr schlafen gehen.', next: 's_morning_ok', score: 2, feedback: 'Klug! 7–8 Stunden Schlaf retten die Konsolidierung im Hippocampus und deinen Fokus.' },
                    { text: 'Mit Energy-Drinks bis 3:30 Uhr jedes Detail pauken.', next: 's_morning_tired', score: 0, feedback: 'Schlafmangel blockiert den präfrontalen Kortex am Morgen massiv.' },
                  ],
                },
                {
                  id: 's_morning_ok',
                  text: 'Am Morgen vor der Klausur bist du wach, plötzlich hakt bei einer Frage aber die Amygdala (leichte Nervosität). Was hilft?',
                  choices: [
                    { text: '3 ruhige Atemzüge ausatmen und strukturiert mit einer sicheren Teilaufgabe starten.', next: 'end_win', score: 2, feedback: 'Genau! Ruhiges Atmen beruhigt die Stressreaktion und holt den Fokus zurück.' },
                    { text: 'In Gedanken wiederholen: „Ich habe sicher alles vergessen!“', next: 'end_mid', score: 0, feedback: 'Katastrophisieren verstärkt nur Stress und Blockade.' },
                  ],
                },
                {
                  id: 's_morning_tired',
                  text: 'Um 8:00 Uhr fühlst du dich benebelt und überliest eine halbe Aufgabenstellung. Was nimmst du mit?',
                  choices: [
                    { text: 'Nächstes Mal früher verteilt lernen und den Vorabend-Schlaf priorisieren.', next: 'end_mid', score: 1, feedback: 'Wichtige Erkenntnis: Schlaf ist aktive Lernzeit fürs Gehirn.' },
                    { text: 'Beim nächsten Mal noch später ins Bett gehen.', next: 'end_lose', score: 0, feedback: 'Dauerhaftes Schlafdefizit kostet Leistung.' },
                  ],
                },
                { id: 'end_win', text: 'Stark gelöst: Neurobiologisch optimal vorbereitet und im Ernstfall ruhig geblieben!', choices: [] },
                { id: 'end_mid', text: 'Solide Einsicht — mit gutem Schlaf & frühem Active Recall läufst du deutlich entspannter auf.', choices: [] },
                { id: 'end_lose', text: 'Ohne Schlaf-Konsolidierung verpufft viel Einsatz – genau dafür hat Merkora den Prüfungsplaner!', choices: [] },
              ],
              hints: ['Denke daran, wann der Hippocampus Gelerntes abspeichert und was Fokus kostet.'],
            },
            {
              type: 'multi',
              prompt: 'Welche Faktoren fördern nachweislich die Gedächtnisspeicherung im Gehirn?',
              options: [
                'Ausreichender Tiefschlaf nach dem Lernen',
                'Aktives Abrufen (Active Recall) statt passivem Anstarren',
                'Verteiltes Üben über mehrere Tage',
                'Chronischer Schlafentzug + ständiges Handy-Wechseln',
              ],
              correct: [0, 1, 2],
              hints: ['Schlaf, Abruf und Abstände stärken die Synapsen.'],
            },
            {
              type: 'spotError',
              prompt: 'Welcher Irrtum steckt in dieser Lerntheorie?',
              steps: [
                'Tagsüber speichert der Hippocampus Eindrücke vorläufig ab.',
                'Im Schlaf arbeitet der Hippocampus weiter an der Konsolidierung.',
                'Darum kann man ohne jeden Qualitätsverlust drei Nächte vor der Prüfung auf unter 3 Stunden Schlaf reduzieren.',
              ],
              errorIndex: 2,
              fixes: [
                'Genau im **Schlaf** passiert die Übertragung in die Großhirnrinde — starker Schlafmangel sabotiert Gedächtnis und Denkvermögen!',
                'Der Hippocampus arbeitet nur beim Joggen.',
                'Das Kleinhirn löscht jede Nacht alle Fakten.',
              ],
              correctFix: 0,
              hints: ['Wann findet die Konsolidierung vor allem statt?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sbio-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest: Herz & Gehirn',
      intro: 'Teste Kreislauf-Anatomie und Gedächtnissysteme.',
      labs: [],
      tasks: [
        {
          type: 'multi',
          prompt: 'Welche Aussagen über Herz und Gehirn stimmen?',
          options: [
            'Die linke Herzkammer hat eine deutlich dickere Wand als die rechte',
            'Arterien führen Blut immer vom Herzen weg',
            'Der Hippocampus unterstützt die Konsolidierung im Langzeitgedächtnis',
            'Die Lungenarterie führt sauerstoffreiches Blut',
          ],
          correct: [0, 1, 2],
          hints: ['Denke an den Ausnahmefall Lungenarterie!'],
        },
        {
          type: 'calc',
          problem: 'In Ruhe schlägt das Herz `65×/min` bei `70 ml` (`0,07 L`) je Schlag. Wie viele Liter pumpt es pro Minute?',
          answer: { type: 'number', value: '4.55', tolerance: 0.05 },
          hints: ['`65 * 0,07`'],
          steps: ['`65 · 0,07 = 4,55 L/min`'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die Fachbegriffe.',
          text: 'Die größte Schlagader aus der linken Herzkammer heißt {{1}}. Für Bewegungsroutinen ist vor allem das {{2}} zuständig.',
          gaps: [['Aorta'], ['Kleinhirn', 'Cerebellum']],
          distractors: ['Hippocampus', 'Lungenvene'],
          hints: ['Hauptschlagader vs. motorisches Koordinationszentrum.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in diesem Herz-Schema.',
          steps: [
            'Linke Herzkammer pumpt in den Körperkreislauf.',
            'Rechte Herzkammer pumpt in die Aorta.',
            'Lungenvenen bringen sauerstoffreiches Blut zurück zum Herzen.',
          ],
          errorIndex: 1,
          fixes: [
            'Die rechte Herzkammer pumpt in die **Lungenarterie** (kleiner Kreislauf) — nur die linke speist die Aorta!',
            'Die Aorta geht in den linken Vorhof.',
            'Es gibt gar keine rechte Herzkammer.',
          ],
          correctFix: 0,
          hints: ['Welche Kammer schließt direkt an die Aorta an?'],
        },
      ],
    }),
  };

  return {
    id: 'starter-biology',
    starterVersion: STARTER_VERSION,
    topic: 'Humanbiologie & Genetik',
    title: 'Humanbiologie & Genetik in 3D',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 1,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Chemie: Moleküle, Gleichungen & pH', why: 'Biochemie & Säuren/Basen noch tiefer verstehen' },
      { title: 'Lernpsychologie & Spaced Repetition', why: 'Gehirnfreundlich lernen direkt umsetzen', mini: true },
    ],
    plan: {
      approach: 'Mit eingebetteten interaktiven 3D-Modellen von Zelle, DNA-Doppelhelix, Herz und Gehirn lernst du Struktur und Funktion räumlich statt stur auswendig.',
      duration: 'ca. 40 Minuten',
    },
    stages: [s1, s2],
    createdAt: now,
    updatedAt: now,
  };
}
