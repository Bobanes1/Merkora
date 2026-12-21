import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

// =====================================================================
// 5. Physik: Mechanik, Wellen & Optik (mit Physik-Labor!)
// =====================================================================
export function buildPhysicsSkill(now: number): Skill {
  const s1: Stage = {
    id: 'sphy-st1',
    name: 'Stufe 1: Bewegung, Kraft & Energie',
    goal: 'Wurfparabeln, Pendelschwingungen, kinetische/potentielle Energie sowie Newtons Gesetze und Impuls sicher anwenden.',
    sheet: `# Physik Stufe 1 – Spickzettel

- **Gleichförmig vs. beschleunigt:** Horizontal ($v_x$) konstant, vertikal wirkt $g \\approx 9{,}81\\,\\text{m/s}^2$; Steigzeit $t_{\\text{hoch}} = v_{0y} / g$
- **Optimaler Abwurfwinkel (ohne Luftwiderstand):** **$45^\\circ$** liefert maximale Wurfweite; Komplementärwinkel ($\\alpha + \\beta = 90^\\circ$) treffen gleich weit
- **Fadenpendel:** $T = 2\\pi\\sqrt{\\frac{l}{g}}$ — unabhängig von der Pendelmasse $m$!
- **Energieerhaltung:** $E_{\\text{kin}} = \\frac{1}{2} m v^2$ (quadratisch in $v$!), Lageenergie $E_{\\text{pot}} = m \\cdot g \\cdot h$
- **Newtons Gesetze:** 1. Trägheit · 2. Grundgleichung $F = m \\cdot a$ ($1\\,\\text{N} = 1\\,\\text{kg}\\cdot\\text{m/s}^2$) · 3. Wechselwirkung (Actio = Reactio)
- **Reibung & Impuls:** Reibungskraft $F_R = \\mu \\cdot F_N$ (Haft- > Gleit- > Rollreibung); Impuls $p = m \\cdot v$ bleibt bei Stößen erhalten`,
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
            {
              title: 'Steigzeit, Gipfelhöhe & realer Luftwiderstand',
              text: 'Die senkrechte Startgeschwindigkeit $v_{0y}$ wird jede Sekunde um $g \\approx 9{,}81\\,\\text{m/s}^2$ abgebremst. Am höchsten Punkt ist $v_y = 0$, also dauert der Aufstieg $t_{\\text{hoch}} = v_{0y} / g$. Auf ebener Fläche ist die Parabel symmetrisch: Gesamtflugzeit $t_{\\text{ges}} = 2 \\cdot t_{\\text{hoch}}$. In echter Luft bremst der **Luftwiderstand** den Ball zusätzlich ab, sodass die reale Bahn kürzer und am Ende steiler abfällt.',
              analogy: 'Beim Federball merkst du den Luftwiderstand extrem: Er steigt steil auf und fällt fast senkrecht herunter – ganz anders als eine schwere Eisenkugel.',
              takeaway: 'Im Idealfall ist die Wurfparabel perfekt symmetrisch ($t_{\\text{hoch}} = t_{\\text{runter}}$); Luftreibung drückt den optimalen Winkel unter $45^\\circ$.',
              check: {
                type: 'choice',
                q: 'Ein Ball startet senkrecht nach oben mit $v_{0y} = 20\\,\\text{m/s}$ (rechne vereinfacht mit $g = 10\\,\\text{m/s}^2$). Nach wie vielen Sekunden erreicht er seinen höchsten Punkt?',
                options: ['1 s', '2 s', '4 s'],
                correct: 1,
                why: '`$t_{\\text{hoch}} = v_{0y} / g = 20 / 10 = 2\\,\\text{s}$` (Gesamtflugzeit bis zur Rückkehr wäre `4 s`).',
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
            {
              type: 'cloze',
              prompt: 'Vervollständige die Zusammenhänge zur Steig- und Flugzeit beim schiefen Wurf.',
              text: 'Ohne Luftwiderstand bremst die Erdbeschleunigung $g$ die Aufwärtsbewegung bis am Gipfel $v_y = {{1}}$ gilt. Auf ebener Bahn ist die gesamte Flugzeit genau {{2}} so lang wie die Steigzeit.',
              gaps: [['0', 'null'], ['doppelt', '2-mal']],
              distractors: ['maximal', 'halb'],
              hints: ['Am höchsten Punkt kehrt die senkrechte Bewegung um; die Parabel ist symmetrisch.'],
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
            {
              title: 'Lageenergie $E_{\\text{pot}}$ & freier Fall als Energietausch',
              text: 'Hebst du eine Masse $m$ um die Höhe $h$ an, speicherst du **potentielle Energie** (Lageenergie): $E_{\\text{pot}} = m \\cdot g \\cdot h$. Lässt du den Körper ohne Reibung fallen, wandelt sich diese Höhe vollständig in Bewegungsenergie um ($m \\cdot g \\cdot h = \\frac{1}{2} m v^2$). Die Masse $m$ kürzt sich wieder weg: Die Aufprallgeschwindigkeit hängt nur von der Fallhöhe ab ($v = \\sqrt{2 g h}$).',
              analogy: 'Wie bei einer Achterbahn: Der erste hohe Berg ist dein Energie-Konto — jedes Tal zahlt genau diese Höhe als Geschwindigkeit aus.',
              takeaway: 'Ohne Reibung bleibt $E_{\\text{ges}} = E_{\\text{pot}} + E_{\\text{kin}}$ in jedem Punkt konstant.',
              check: {
                type: 'tf',
                statement: 'Lässt man eine leichte und eine schwere Kugel ohne Reibung dieselbe Achterbahn-Rampe hinabrollen, erreichen beide unten theoretisch dieselbe Geschwindigkeit.',
                answer: true,
                why: 'Genau! In $m g h = \\frac{1}{2} m v^2$ fällt die Masse $m$ auf beiden Seiten heraus.',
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
            {
              type: 'calc',
              problem: 'Du hebst einen Rucksack ($m = 10\\,\\text{kg}$) eine Treppe um $h = 5\\,\\text{m}$ hoch (rechne mit $g = 10\\,\\text{m/s}^2$). Wie viel Lageenergie $E_{\\text{pot}}$ in Joule hast du gespeichert?',
              answer: { type: 'number', value: '500', tolerance: 1 },
              hints: ['Nutze $E_{\\text{pot}} = m \\cdot g \\cdot h$.'],
              steps: ['`10 kg · 10 m/s² · 5 m = 500 J`'],
            },
          ],
        }),
      },
      {
        id: 'sphy-l1c',
        title: 'Newtons Gesetze, Kraft, Impuls & Reibung',
        goal: 'Kräfte mit $F = m \\cdot a$ berechnen, Reibungsarten unterscheiden und Impulserhaltung bei Stößen anwenden.',
        set: makeSet('sphy-l1c-set', now, {
          kind: 'math',
          topic: 'Newtons Axiome, Reibung & Impuls',
          intro: 'Warum drückt es dich beim Anfahren in den Autositz — und wieso stößt eine Rakete im leeren All überhaupt ab?',
          style: 'classic',
          bites: [
            {
              title: 'Newtons 3 Gesetze: Trägheit, $F = m \\cdot a$ & Wechselwirkung',
              text: '**1. Trägheitsgesetz:** Ohne äußere Kraft bleibt jeder Körper in Ruhe oder bewegt sich geradlinig-gleichförmig weiter. **2. Grundgleichung:** Eine Kraft $F$ (Einheit Newton, $1\\,\\text{N} = 1\\,\\text{kg}\\cdot\\text{m/s}^2$) beschleunigt eine Masse $m$ gemäß $F = m \\cdot a$. **3. Wechselwirkungsgesetz (Actio = Reactio):** Übt Körper A eine Kraft auf B aus, wirkt exakt dieselbe Kraft entgegengesetzt von B auf A.',
              analogy: 'Stehst du auf Rollschuhen und wirfst einen schweren Medizinball nach vorn (Actio), rollst du selbst nach hinten weg (Reactio).',
              takeaway: 'Kraft ändert Bewegung ($F = m \\cdot a$), und Kräfte treten immer paarweise an zwei verschiedenen Körpern auf.',
              check: {
                type: 'choice',
                q: 'Welche Kraft $F$ ist nötig, um einen Einkaufswagen ($m = 20\\,\\text{kg}$) mit $a = 1{,}5\\,\\text{m/s}^2$ zu beschleunigen?',
                options: ['15 N', '30 N', '45 N'],
                correct: 1,
                why: '`$F = m \\cdot a = 20\\,\\text{kg} \\cdot 1{,}5\\,\\text{m/s}^2 = 30\\,\\text{N}$`.',
              },
            },
            {
              title: 'Reibung: Haft-, Gleit- & Rollreibung ($F_R = \\mu \\cdot F_N$)',
              text: 'Reibung wirkt immer **entgegen** der Bewegungsrichtung. Die Reibungskraft berechnet sich aus der Reibungszahl $\\mu$ (materialabhängig) mal der senkrecht auf die Unterlage drückenden Normalkraft $F_N$: $F_R = \\mu \\cdot F_N$. Wichtig: Die **Haftreibung** (Anfahren) ist stets größer als die **Gleitreibung** (Rutschen), und die **Rollreibung** ist am kleinsten!',
              pitfall: 'Genau deshalb verhindert ABS im Auto das Blockieren der Räder: Rollende/haftende Reifen bremsen stärker als rutschende Gleitreibung und bleiben lenkbar.',
              takeaway: 'Haftreibung > Gleitreibung > Rollreibung — und $F_R$ hängt von Material ($\\mu$) und Anpresskraft ($F_N$) ab, nicht von der Auflagefläche.',
              check: {
                type: 'tf',
                statement: 'Um eine schwere Kiste auf dem Boden erst in Bewegung zu setzen (Haftreibung), braucht man meist mehr Kraft als zum Weiterziehen (Gleitreibung).',
                answer: true,
                why: 'Genau! Die Haftreibungszahl $\\mu_H$ liegt fast immer über der Gleitreibungszahl $\\mu_G$.',
              },
            },
            {
              title: 'Impuls $p = m \\cdot v$ & Impulserhaltung',
              text: 'Der **Impuls** $p = m \\cdot v$ (Einheit $\\text{kg}\\cdot\\text{m/s}$) beschreibt den „Bewegungsschwung“ eines Körpers. In einem abgeschlossenen System ohne äußere Kräfte bleibt der Gesamtimpuls bei jedem Zusammenstoß exakt konstant ($p_{\\text{vor}} = p_{\\text{nach}}$). Nach diesem **Rückstoßprinzip** fliegen auch Raketen im Vakuum: Sie stoßen Abgase schnell nach hinten aus und gewinnen denselben Impuls nach vorn.',
              analogy: 'Wie bei Billardkugeln: Trifft die weiße Kugel zentral eine ruhende farbige Kugel gleicher Masse, gibt sie ihren gesamten Impuls an diese ab und bleibt stehen.',
              takeaway: 'Gesamtimpuls $p = m \\cdot v$ bleibt bei Stößen und Rückstößen erhalten — auch wenn kinetische Energie in Verformungswärme übergeht.',
              check: {
                type: 'choice',
                q: 'Ein Lkw ($m = 10\\,000\\,\\text{kg}$) rollt langsam mit $v = 2\\,\\text{m/s}$, ein Kleinwagen ($m = 1\\,000\\,\\text{kg}$) fährt mit $v = 20\\,\\text{m/s}$. Wie verhalten sich ihre Impulse $p = m \\cdot v$?',
                options: ['Der Lkw hat 10× mehr Impuls', 'Beide haben genau denselben Impuls (20.000 kg·m/s)', 'Der Kleinwagen hat 10× mehr Impuls'],
                correct: 1,
                why: '`$10\\,000 \\cdot 2 = 20\\,000$` und `$1\\,000 \\cdot 20 = 20\\,000\\,\\text{kg}\\cdot\\text{m/s}$` — gleicher Impuls (aber der Kleinwagen hat 10× mehr $E_{\\text{kin}}$!).',
              },
            },
          ],
          figures: [
            {
              caption: 'Kräftegleichgewicht am fahrenden Auto: Bei konstanter Fahrt sind Antrieb und Widerstand gleich groß.',
              diagram: {
                type: 'forces',
                title: 'Kräfte am Fahrzeug',
                subject: 'Auto',
                icon: 'auto',
                vectors: [
                  { dir: 'up', label: 'Normalkraft F_N', note: 'Straße trägt nach oben' },
                  { dir: 'down', label: 'Gewichtskraft F_G', note: 'Erde zieht nach unten' },
                  { dir: 'right', label: 'Antriebskraft', note: 'beschleunigt vorwärts' },
                  { dir: 'left', label: 'Reibung & Luft', note: 'bremst entgegen der Fahrt' },
                ],
                states: [
                  { name: 'Konstante Fahrt', sizes: { up: 'm', down: 'm', right: 'm', left: 'm' }, note: 'Kräfte im Gleichgewicht (a = 0)' },
                  { name: 'Beschleunigen', sizes: { up: 'm', down: 'm', right: 'l', left: 's' }, note: 'Antrieb > Reibung (a > 0)' },
                ],
              },
            },
          ],
          example: {
            problem: 'Eine Kiste ($m = 20\\,\\text{kg}$, $F_N \\approx 200\\,\\text{N}$) rutscht über Holz ($\\mu_G = 0{,}3$). Wie groß ist die Gleitreibungskraft $F_R$, und welche Zugkraft braucht es für $a = 1\\,\\text{m/s}^2$?',
            steps: [
              'Reibungskraft berechnen: $F_R = \\mu_G \\cdot F_N = 0{,}3 \\cdot 200\\,\\text{N} = 60\\,\\text{N}$',
              'Beschleunigungskraft nach Newton: $F_a = m \\cdot a = 20\\,\\text{kg} \\cdot 1\\,\\text{m/s}^2 = 20\\,\\text{N}$',
              'Gesamtzugkraft: $F_{\\text{ges}} = F_R + F_a = 60\\,\\text{N} + 20\\,\\text{N} = 80\\,\\text{N}$',
            ],
            answer: 'Reibung `60 N`, Gesamtzugkraft `80 N`.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Newtons Grundgesetz F = m · a',
              expr: 'm * a',
              vars: [
                { name: 'm', label: 'Masse', min: 1, max: 100, step: 1, value: 20, unit: 'kg' },
                { name: 'a', label: 'Beschleunigung', min: 0.5, max: 15, step: 0.5, value: 2, unit: 'm/s²' },
              ],
              plot: 'a',
              result: { label: 'Kraft F', unit: 'N' },
              ask: 'Verdopple die Masse m oder die Beschleunigung a und beobachte die lineare Steigung der Kraft F.',
            },
            { type: 'physics', tab: 'formulas', ask: 'Teste im Formel-Labor auch Newton 2 und kinetische Energie im direkten Vergleich.' },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Ein E-Auto ($m = 1500\\,\\text{kg}$) beschleunigt mit $a = 3\\,\\text{m/s}^2$. Wie groß ist die resultierende Beschleunigungskraft $F$ in Newton (`N`)?',
              answer: { type: 'number', value: '4500', tolerance: 1 },
              hints: ['Nutze $F = m \\cdot a$.'],
              steps: ['`1500 kg · 3 m/s² = 4500 N`'],
            },
            {
              type: 'calc',
              problem: 'Ein ruhender Eisläufer ($m_1 = 60\\,\\text{kg}$) wirft einen Ball ($m_2 = 3\\,\\text{kg}$) mit $v_2 = 10\\,\\text{m/s}$ nach vorn. Mit welcher Rückstoßgeschwindigkeit $v_1$ (in m/s) gleitet er nach hinten?',
              answer: { type: 'number', value: '0.5', tolerance: 0.02 },
              hints: ['Impulserhaltung: $m_1 \\cdot v_1 = m_2 \\cdot v_2$.'],
              steps: ['`v_1 = (3 · 10) / 60 = 30 / 60 = 0,5 m/s`'],
            },
            makeLabelTask(
              'Ordne die vier Kräfte am fahrenden Auto richtig zu.',
              {
                type: 'forces',
                title: 'Kräfte am Fahrzeug',
                subject: 'Auto',
                icon: 'auto',
                vectors: [
                  { dir: 'up', label: 'Normalkraft', note: 'nach oben' },
                  { dir: 'down', label: 'Gewichtskraft', note: 'nach unten' },
                  { dir: 'right', label: 'Antriebskraft', note: 'vorwärts' },
                  { dir: 'left', label: 'Reibungskraft', note: 'bremst' },
                ],
              },
              [0, 1, 2, 3],
              ['Gewicht zieht nach unten, Normalkraft stützt von unten; Reibung wirkt stets gegen die Fahrtrichtung.'],
              'Bei konstanter Fahrt sind Antriebskraft und Reibungskraft exakt gleich groß.',
            ),
            {
              type: 'classify',
              prompt: 'Ordne jedes Alltagsbeispiel dem passenden Newtonschen Gesetz zu.',
              groups: ['1. Gesetz (Trägheit)', '2. Gesetz (F = m·a)', '3. Gesetz (Actio = Reactio)'],
              items: [
                { text: 'Beim plötzlichen Bremsen fliegen Passagiere im Bus nach vorn', group: 0 },
                { text: 'Ein leerer Lkw beschleunigt bei gleicher Motorkraft schneller als ein beladener', group: 1 },
                { text: 'Eine Rakete stößt Gas nach hinten aus und beschleunigt im Vakuum nach vorn', group: 2 },
                { text: 'Ein Ruder drückt Wasser nach hinten, das Boot gleitet vorwärts', group: 2 },
              ],
              hints: ['Trägheit = Zustand behalten; F=m·a = Masse & Beschleunigung; Actio=Reactio = Rückstoß zwischen zwei Körpern.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Denkfehler beim 3. Newtonschen Gesetz (Actio = Reactio).',
              steps: [
                'Ein Pferd zieht mit 500 N an einem Wagen.',
                'Nach Actio = Reactio zieht der Wagen gleichzeitig mit 500 N am Pferd zurück.',
                'Weil beide Kräfte gleich groß und entgegengesetzt sind, heben sie sich auf — der Wagen kann sich gar nicht bewegen.',
              ],
              errorIndex: 2,
              fixes: [
                'Actio und Reactio greifen an **zwei verschiedenen Körpern** an (am Wagen vs. am Pferd) und heben sich nicht gegenseitig auf — entscheidend am Wagen ist Zugkraft > Reibung!',
                'Der Wagen übt gar keine Gegenkraft aus.',
                'Actio = Reactio gilt nur im Weltraum.',
              ],
              correctFix: 0,
              hints: ['Auf welche Körper wirken die beiden 500-N-Kräfte jeweils?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sphy-st1-test', now, {
      kind: 'math',
      topic: 'Stufentest: Bewegung, Kraft & Energie',
      intro: 'Prüfe Wurfbewegung, Pendeltakt, Energieerhaltung, Newtons Gesetze und Impuls.',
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
          type: 'calc',
          problem: 'Welche Kraft $F$ in Newton braucht man, um eine Masse von $m = 40\\,\\text{kg}$ mit $a = 2{,}5\\,\\text{m/s}^2$ zu beschleunigen?',
          answer: { type: 'number', value: '100', tolerance: 0.1 },
          hints: ['`$F = m \\cdot a$`'],
          steps: ['`40 kg · 2,5 m/s² = 100 N`'],
        },
        {
          type: 'cloze',
          prompt: 'Fülle die Mechanik-Merksätze aus.',
          text: 'Maximale Wurfweite auf ebener Bahn ergibt der Winkel {{1}}°. In $E_{\\text{kin}} = \\frac{1}{2} m v^2$ geht die Geschwindigkeit {{2}} ein. Der Impuls berechnet sich als $p = m \\cdot {{3}}$.',
          gaps: [['45'], ['quadratisch'], ['v']],
          distractors: ['90', 'linear', 'g'],
          hints: ['Genau zwischen 0° und 90°; hoch 2 bedeutet …; Impuls = Masse mal Tempo.'],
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
    name: 'Stufe 2: Wellen, Interferenz & Optik',
    goal: 'Wellengleichung, Linsengleichung, Beugung, stehende Wellen und Doppler-Effekt sicher anwenden.',
    sheet: `# Physik Stufe 2 – Spickzettel

- **Wellengleichung:** $c = \\lambda \\cdot f$ (Ausbreitungstempo = Wellenlänge × Frequenz); Periodendauer $T = 1/f$
- **Transversal vs. Longitudinal:** Licht & Seil schwingen quer (**transversal**); Schall schwingt längs (**longitudinal**) und braucht ein Medium
- **Dünne Linsen:** $\\frac{1}{f} = \\frac{1}{g} + \\frac{1}{b}$ · Abbildungsmaßstab $V = \\frac{B}{G} = \\frac{b}{g}$ · Brechkraft $D = 1/f$ (Dioptrien)
- **Interferenz & Beugung:** Konstruktives Maximum bei Gangunterschied $\\Delta s = k \\cdot \\lambda$; destruktives Minimum bei $\\Delta s = (k + \\frac{1}{2})\\lambda$
- **Stehende Welle & Doppler-Effekt:** Knoten (Ruhe) + Bäuche (max. Ausschlag); nähert sich eine Quelle, steigt die gehörte Frequenz $f_B$`,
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
            {
              title: 'Transversal- vs. Longitudinalwellen & Medium',
              text: 'Bei **Transversalwellen** (Querwellen wie Licht oder ein geschütteltes Seil) schwingt die Auslenkung *senkrecht* zur Ausbreitungsrichtung. Bei **Longitudinalwellen** (Längswellen wie Schall in Luft) verdichten und dehnen sich die Teilchen *in* Ausbreitungsrichtung. Wichtig: Schall ist eine mechanische Welle und braucht ein Medium (Luft, Wasser, Stahl) — im leeren Weltraum hört man nichts! Elektromagnetische Wellen (Licht, Funk) dagegen fliegen auch durchs Vakuum ($c \\approx 300\\,000\\,\\text{km/s}$).',
              analogy: 'Schall ist wie ein Stoß durch eine lange Warteschlange (Längswelle); eine La-Ola-Welle im Stadion bewegt Arme hoch/runter, während sie seitwärts wandert (Querwelle).',
              takeaway: 'Schall = Longitudinalwelle (braucht Materie, schneller in Wasser/Stahl als in Luft); Licht = Transversalwelle (fliegt auch im Vakuum).',
              check: {
                type: 'choice',
                q: 'Warum hört man Explosionen im Weltraum in Wirklichkeit nicht (anders als in Science-Fiction-Filmen)?',
                options: [
                  'Im Vakuum fehlen Teilchen, die die Schall-Druckwelle weitergeben könnten',
                  'Die Frequenz von Schall ist im Weltall immer 0 Hz',
                  'Licht blockiert den Schall im Vakuum',
                ],
                correct: 0,
                why: 'Schall ist eine mechanische Longitudinalwelle und kann sich ohne Materie (Vakuum) nicht ausbreiten.',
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
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Transversal- und Longitudinalwellen treffen zu?',
              options: [
                'Schall in Luft ist eine Longitudinalwelle (Druckschwankungen)',
                'Licht ist eine elektromagnetische Transversalwelle und breitet sich auch im Vakuum aus',
                'In Stahl oder Wasser breitet sich Schall schneller aus als in Luft',
                'Schallwellen fliegen im Weltraum genauso schnell wie Licht',
              ],
              correct: [0, 1, 2],
              hints: ['Schall braucht Materie — je dichter und elastischer das Medium, desto schneller läuft er.'],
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
            {
              title: 'Abbildungsmaßstab, Lupeneffekt & Lichtbrechung',
              text: 'Wie stark eine Linse vergrößert oder verkleinert, zeigt der **Abbildungsmaßstab** $V = \\frac{B}{G} = \\frac{b}{g}$ (Bildgröße $B$ zu Gegenstandsgröße $G$). Rückst du einen Gegenstand näher als die Brennweite an eine Sammellinse heran ($g < f$), laufen die Strahlen dahinter auseinander: Dein Auge sieht ein aufrechtes, vergrößertes **virtuelles Bild** (Lupe!). Ursache jeder Linsenwirkung ist die **Brechung**: Tritt Licht aus Luft in dichteres Glas ein, wird es langsamer und zum Lot hin gebrochen.',
              analogy: 'Wie ein Auto, das schräg von trockenem Asphalt in tiefen Sand fährt: Das zuerst im Sand bremsende Rad dreht die Fahrtrichtung zur Grenze hin ab.',
              takeaway: 'Vergrößerung $V = B / G = b / g$; für $g < f$ entsteht eine Lupe (virtuell & aufrecht).',
              check: {
                type: 'choice',
                q: 'Ein $4\\,\\text{cm}$ großer Gegenstand steht bei $g = 20\\,\\text{cm}$, das scharfe Bild entsteht bei $b = 40\\,\\text{cm}$. Wie groß ist das Bild $B$?',
                options: ['2 cm', '4 cm', '8 cm'],
                correct: 2,
                why: '`$V = b / g = 40 / 20 = 2$`, also wird das Bild doppelt so groß: `$B = 2 \\cdot 4\\,\\text{cm} = 8\\,\\text{cm}$`.',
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
            {
              type: 'calc',
              problem: 'Eine Kerze ist $G = 6\\,\\text{cm}$ hoch und steht bei $g = 30\\,\\text{cm}$ vor einer Linse. Das scharfe Bild erscheint bei $b = 15\\,\\text{cm}$. Wie hoch ist das Bild $B$ in cm?',
              answer: { type: 'number', value: '3', tolerance: 0.1 },
              hints: ['Nutze $B / G = b / g$.'],
              steps: ['`B = 6 cm · (15 / 30) = 3 cm`'],
            },
          ],
        }),
      },
      {
        id: 'sphy-l2c',
        title: 'Interferenz, Beugung & Doppler-Effekt',
        goal: 'Gangunterschiede am Doppelspalt, stehende Wellen und Frequenzverschiebungen beim Doppler-Effekt berechnen.',
        set: makeSet('sphy-l2c-set', now, {
          kind: 'math',
          topic: 'Beugung, stehende Wellen & Doppler-Effekt',
          intro: 'Warum zeigen enge Spalte ein Streifenmuster aus Hell und Dunkel — und weshalb klingt eine Sirene beim Vorbeifahren plötzlich tiefer?',
          style: 'discovery',
          hook: {
            title: 'Erst einschätzen: Warum sinkt der Ton der Sirene?',
            text: 'Ein Krankenwagen fährt mit laufender Sirene erst auf dich zu und dann an dir vorbei. Im Moment des Vorbeifahrens fällt die Tonhöhe abrupt ab — obwohl die Sirene selbst konstant denselben Ton abspielt!',
            analogy: 'Wie jemand auf einem fahrenden Boot, der jede Sekunde eine Flaschenpost ins Wasser wirft: Vor dem Boot liegen die Flaschen enger zusammen, dahinter weiter auseinander.',
            check: {
              type: 'choice',
              q: 'Was passiert mit den Schallwellen **vor** dem auf dich zufahrenden Krankenwagen?',
              options: [
                'Sie werden zusammengestaucht → kürzere Wellenlänge → höherer Ton',
                'Sie werden auseinandergezogen → längerer Abstand → tieferer Ton',
                'Ihre Geschwindigkeit verdoppelt sich in Luft',
              ],
              correct: 0,
              why: 'Die Quelle läuft ihren eigenen Wellenbergen hinterher und staucht die Wellenlänge zusammen — mehr Wellenberge pro Sekunde erreichen dein Ohr!',
            },
          },
          bites: [
            {
              title: 'Beugung & Gangunterschied $\\Delta s$ am Doppelspalt',
              text: 'Trifft eine Welle auf einen sehr engen Spalt, breitet sie sich dahinter fächerförmig in den Schattenraum aus (**Beugung**). Laufen Wellen aus zwei Spalten (Doppelspalt) zu einem Schirm, entscheidet ihr Wegunterschied — der **Gangunterschied** $\\Delta s$: Ist $\\Delta s = k \\cdot \\lambda$ (ganzzahliges Vielfaches der Wellenlänge $\\lambda$, mit $k = 0, 1, 2, \\dots$), treffen Berg auf Berg (**konstruktives Maximum**, hell). Ist $\\Delta s = (k + \\frac{1}{2}) \\cdot \\lambda$, treffen Berg auf Tal (**destruktives Minimum**, dunkel).',
              analogy: 'Wie zwei Läufer auf verschieden langen Bahnen: Kommen sie im exakt gleichen Schritt-Takt ins Ziel ($\\Delta s = 1\\lambda, 2\\lambda$), verstärken sie sich.',
              takeaway: 'Maximum bei $\\Delta s = k \\cdot \\lambda$; Minimum bei $\\Delta s = (k + 0{,}5) \\cdot \\lambda$.',
              check: {
                type: 'choice',
                q: 'Zwei kohärente Wellen der Wellenlänge $\\lambda = 4\\,\\text{cm}$ treffen mit einem Gangunterschied $\\Delta s = 6\\,\\text{cm}$ aufeinander. Was entsteht dort?',
                options: [
                  'Konstruktives Maximum (Verstärkung)',
                  'Destruktives Minimum (Auslöschung)',
                  'Die Wellen bleiben stehen',
                ],
                correct: 1,
                why: '`6 cm = 1,5 · 4 cm = 1,5 · λ` (halbzahlig) → Berg trifft exakt auf Tal = destruktives Minimum!',
              },
            },
            {
              title: 'Stehende Wellen & Resonanz auf Gitarrensaiten',
              text: 'Überlagern sich eine hinlaufende und eine reflektierte Welle gleicher Frequenz, entsteht eine **stehende Welle**: An festen **Knoten** schwingt das Seil überhaupt nicht, dazwischen schwingen **Bäuche** maximal auf und ab. Auf einer eingespannten Saite der Länge $l$ passen nur bestimmte Eigenfrequenzen: Für die Grundschwingung gilt $l = \\lambda / 2$. Trifft eine äußere Anregung genau diese Eigenfrequenz, schaukelt sich die Amplitude stark auf (**Resonanz**).',
              pitfall: 'Abstand zwischen zwei benachbarten Knoten ist nur eine **halbe** Wellenlänge ($\\lambda / 2$), nicht eine ganze!',
              takeaway: 'Knoten-zu-Knoten = $\\lambda / 2$; Resonanz entsteht, wenn Anregungsfrequenz = Eigenfrequenz.',
              check: {
                type: 'tf',
                statement: 'Der Abstand zwischen zwei benachbarten Schwingungsknoten einer stehenden Welle beträgt genau eine halbe Wellenlänge ($\\lambda / 2$).',
                answer: true,
                why: 'Genau! Eine komplette Welle (Berg + Tal) braucht drei Knoten bzw. zwei Knoten-Abstände.',
              },
            },
            {
              title: 'Doppler-Effekt in Akustik & Astronomie',
              text: 'Bewegt sich eine Schallquelle mit Tempo $v$ auf einen ruhenden Beobachter zu, misst dieser eine höhere Frequenz: $f_B = f_0 \\cdot \\frac{c}{c - v}$ (entfernt sie sich, steht unten $c + v$ und der Ton wird tiefer). Denselben Effekt zeigt Licht entfernter Galaxien: Da sie sich von uns entfernen, verschieben sich ihre Spektrallinien zu längeren Wellenlängen (**Rotverschiebung**) — der Schlüsselbeweis für die Ausdehnung des Universums!',
              analogy: 'Wie ein Polizeiradar: Es misst nicht die Lautstärke, sondern die feine Frequenzverschiebung der reflektierten Welle.',
              takeaway: 'Annäherung = höhere Frequenz (Blauverschiebung); Entfernung = tiefere Frequenz (Rotverschiebung).',
              check: {
                type: 'choice',
                q: 'Die Spektrallinien einer fernen Galaxie sind stark ins **Rote** (längere Wellenlänge $\\lambda$, tiefere Frequenz) verschoben. Was bedeutet das?',
                options: [
                  'Die Galaxie bewegt sich schnell von uns weg',
                  'Die Galaxie rast direkt auf uns zu',
                  'Die Galaxie steht exakt still',
                ],
                correct: 0,
                why: 'Rotverschiebung = gedehnte Wellenlängen = die Lichtquelle entfernt sich von uns.',
              },
            },
          ],
          figures: [
            {
              caption: 'Doppler-Effekt: Vor der bewegten Quelle stauen sich die Wellenfronten, dahinter dehnen sie sich.',
              diagram: {
                type: 'compare',
                title: 'Doppler-Effekt bei bewegter Quelle',
                columns: [
                  { title: 'Quelle nähert sich', items: ['Wellenfronten gestaucht', 'Wellenlänge λ kürzer', 'Frequenz f höher (höherer Ton / Blauverschiebung)'] },
                  { title: 'Quelle entfernt sich', items: ['Wellenfronten gedehnt', 'Wellenlänge λ länger', 'Frequenz f tiefer (tieferer Ton / Rotverschiebung)'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Zug pfeift mit $f_0 = 600\\,\\text{Hz}$ und fährt mit $v = 34\\,\\text{m/s}$ auf den Bahnsteig zu ($c = 340\\,\\text{m/s}$). Welche Frequenz $f_B$ hörst du?',
            steps: [
              'Annäherung → Minus im Nenner: $f_B = f_0 \\cdot \\frac{c}{c - v}$',
              'Einsetzen: $f_B = 600 \\cdot \\frac{340}{340 - 34} = 600 \\cdot \\frac{340}{306} \\approx 667\\,\\text{Hz}$',
            ],
            answer: 'Du hörst etwa `667 Hz` (deutlich höher als 600 Hz).',
          },
          labs: [
            {
              type: 'formula',
              title: 'Doppler-Frequenz bei Annäherung',
              expr: 'f * 340 / (340 - v)',
              vars: [
                { name: 'f', label: 'Sendefrequenz f₀', min: 100, max: 1000, step: 20, value: 600, unit: 'Hz' },
                { name: 'v', label: 'Quellentempo v', min: 0, max: 100, step: 2, value: 34, unit: 'm/s' },
              ],
              plot: 'v',
              result: { label: 'Gehörte Frequenz f_B', unit: 'Hz' },
              ask: 'Erhöhe das Quellentempo v und sieh, wie stark die gehörte Frequenz ansteigt.',
            },
            { type: 'physics', tab: 'waves', ask: 'Teste im Wellen-Labor Phasenverschiebungen von 0 (Maximum) und λ/2 (Minimum).' },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Bei einer stehenden Welle auf einer Gitarrensaite beträgt der Abstand zweier benachbarter Knoten $0{,}35\\,\\text{m}$. Wie groß ist die vollständige Wellenlänge $\\lambda$ in Metern?',
              answer: { type: 'number', value: '0.7', tolerance: 0.02 },
              hints: ['Knotenabstand = $\\lambda / 2$, also mal `2` nehmen!'],
              steps: ['`λ = 2 · 0,35 m = 0,7 m`'],
            },
            {
              type: 'calc',
              problem: 'Zwei Lautsprecher senden denselben Ton mit $\\lambda = 0{,}8\\,\\text{m}$. Welcher kleinste Gangunterschied $\\Delta s > 0$ (in m) führt zur ersten **Auslöschung** (destruktives Minimum)?',
              answer: { type: 'number', value: '0.4', tolerance: 0.02 },
              hints: ['Erstes Minimum liegt bei $\\Delta s = 0{,}5 \\cdot \\lambda$.'],
              steps: ['`0,5 · 0,8 m = 0,4 m`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die Gangunterschiede $\\Delta s$ richtig zu: Verstärkung oder Auslöschung?',
              groups: ['Konstruktives Maximum (hell / laut)', 'Destruktives Minimum (dunkel / leise)'],
              items: [
                { text: 'Δs = 0 (exakt gleicher Weg)', group: 0 },
                { text: 'Δs = 0,5 · λ', group: 1 },
                { text: 'Δs = 2 · λ', group: 0 },
                { text: 'Δs = 2,5 · λ', group: 1 },
              ],
              hints: ['Ganzzahlig ($0, 1, 2 \\dots$) = Maximum; halbzahlig ($0{,}5, 1{,}5, 2{,}5 \\dots$) = Minimum.'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Effekte bei stehenden Wellen und Doppler-Verschiebung.',
              text: 'Stellen ohne jede Auslenkung in einer stehenden Welle heißen {{1}}. Entfernt sich eine Lichtquelle schnell von der Erde, spricht man von {{2}}.',
              gaps: [['Knoten', 'Schwingungsknoten'], ['Rotverschiebung']],
              distractors: ['Bäuche', 'Blauverschiebung'],
              hints: ['Ruhepunkte = Knoten; längere Lichtwellen liegen am roten Ende des Spektrums.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Denkfehler in dieser Erklärung zum Doppler-Effekt.',
              steps: [
                'Ein Rettungswagen nähert sich mit 30 m/s.',
                'Der Beobachter am Straßenrand hört die Sirene deutlich höher.',
                'Ursache ist, dass sich der Schall in Luft jetzt um 30 m/s schneller ausbreitet als sonst.',
              ],
              errorIndex: 2,
              fixes: [
                'Die Schallgeschwindigkeit $c$ hängt allein vom Medium Luft ab und bleibt konstant — stattdessen wird die **Wellenlänge $\\lambda$ gestaucht**, sodass mehr Wellenberge pro Sekunde eintreffen!',
                'Der Fahrer im Wagen hört die Sirene ebenfalls höher.',
                'Bei Annäherung wird die Sirene tiefer statt höher.',
              ],
              correctFix: 0,
              hints: ['Ändert eine bewegte Quelle die Schallgeschwindigkeit im Medium Luft oder die Wellenlänge?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sphy-st2-test', now, {
      kind: 'math',
      topic: 'Stufentest: Wellen, Interferenz & Optik',
      intro: 'Zeige, dass du Wellengleichung, Linsen, Gangunterschiede und Doppler-Effekt sicher beherrschst.',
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
          type: 'calc',
          problem: 'Eine stehende Welle hat die Wellenlänge $\\lambda = 1{,}2\\,\\text{m}$. Wie groß ist der Abstand zwischen zwei benachbarten Knoten in Metern?',
          answer: { type: 'number', value: '0.6', tolerance: 0.02 },
          hints: ['Knotenabstand = $\\lambda / 2$.'],
          steps: ['`1,2 m / 2 = 0,6 m`'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige Wellen- und Linsengesetze.',
          text: 'Treffen Wellenberg und Wellental exakt aufeinander, kommt es zur {{1}} Interferenz. Eine Sammellinse hat stets eine {{2}} Brennweite. Nähert sich eine Sirene, steigt ihre wahrgenommene {{3}}.',
          gaps: [['destruktiven', 'auslöschenden'], ['positive'], ['Frequenz', 'Tonhöhe']],
          distractors: ['konstruktiven', 'negative', 'Schallgeschwindigkeit'],
          hints: ['Auslöschung = destruktiv; Sammel- vs. Zerstreuungslinse; Doppler-Effekt.'],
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

  const s3: Stage = {
    id: 'sphy-s3',
    name: 'Stufe 3: Elektrizität, Magnetismus & Wärmelehre',
    goal: 'Stromkreise mit Ohmschem Gesetz, Leistung, Magnetfeldern, Induktion, Wärmeenergie und Wirkungsgrad beherrschen.',
    sheet: `# Physik Stufe 3 – Spickzettel

- **Ohmsches Gesetz:** $U = R \\cdot I$ ($U$ Spannung in Volt $\\text{V}$, $I$ Stromstärke in Ampere $\\text{A}$, $R$ Widerstand in Ohm $\\Omega$)
- **Schaltungen:** **Reihe:** $I$ überall gleich, $R_{\\text{ges}} = R_1 + R_2$ · **Parallel (Haushalt):** $U$ überall gleich, $\\frac{1}{R_{\\text{ges}}} = \\frac{1}{R_1} + \\frac{1}{R_2}$
- **Elektrische Leistung & Energie:** $P = U \\cdot I$ (in Watt $\\text{W}$); Arbeit $E = P \\cdot t$ ($1\\,\\text{kWh} = 3{,}6\\,\\text{MJ}$)
- **Magnetismus & Induktion:** Bewegte Ladungen erzeugen Magnetfelder; **Lorentzkraft** treibt Elektromotoren an; sich **änderndes** Magnetfeld induziert Spannung (Generator, Transformator: $\\frac{U_2}{U_1} = \\frac{N_2}{N_1}$ nur mit Wechselstrom!)
- **Wärmelehre & Wirkungsgrad:** $Q = c \\cdot m \\cdot \\Delta T$ (Wasser: $c \\approx 4{,}19\\,\\text{kJ/(kg}\\cdot\\text{K)}$); Wirkungsgrad $\\eta = \\frac{E_{\\text{nutz}}}{E_{\\text{zu}}} < 100\\,\\%$`,
    lessons: [
      {
        id: 'sphy-l5',
        title: 'Stromkreis, Ohmsches Gesetz & elektrische Leistung',
        goal: 'Spannung, Stromstärke, Widerstand, Reihen-/Parallelschaltung und Stromverbrauch sicher berechnen.',
        set: makeSet('sphy-l5-set', now, {
          kind: 'math',
          topic: 'Ohmsches Gesetz, Schaltungen & Leistung',
          intro: 'Was genau bedeuten 230 V, 10 A und 2.300 W auf deinem Wasserkocher — und warum flackert nicht gleich die ganze Wohnung, wenn eine Lampe durchbrennt?',
          style: 'classic',
          bites: [
            {
              title: 'Spannung $U$, Stromstärke $I$ & Widerstand $R$ (Ohmsches Gesetz)',
              text: 'Die **Spannung $U$** (in Volt, $\\text{V}$) ist der elektrische „Antrieb“, der Elektronen durch den Leiter schiebt. Die **Stromstärke $I$** (in Ampere, $\\text{A}$) misst, wie viel Ladung pro Sekunde fließt. Der **Widerstand $R$** (in Ohm, $\\Omega$) bremst den Fluss ab. Alle drei verknüpft das **Ohmsche Gesetz**: $U = R \\cdot I$ (oder $I = U / R$).',
              analogy: 'Wie Wasser in einer Leitung: Spannung $U$ = Wasserdruck, Stromstärke $I$ = Liter pro Sekunde, Widerstand $R$ = enge Stelle im Rohr.',
              takeaway: 'Mehr Spannung treibt mehr Strom; größerer Widerstand bremst den Strom ($I = U / R$).',
              check: {
                type: 'choice',
                q: 'An einem Widerstand von $R = 6\\,\\Omega$ liegt eine Spannung von $U = 12\\,\\text{V}$ an. Wie groß ist die Stromstärke $I$?',
                options: ['0,5 A', '2 A', '72 A'],
                correct: 1,
                why: '`$I = U / R = 12\\,\\text{V} / 6\\,\\Omega = 2\\,\\text{A}$`.',
              },
            },
            {
              title: 'Reihenschaltung vs. Parallelschaltung',
              text: 'In einer **Reihenschaltung** fließt derselbe Strom $I$ nacheinander durch alle Bauteile — fällt eines aus, ist der ganze Kreis unterbrochen, und die Widerstände addieren sich ($R_{\\text{ges}} = R_1 + R_2$). In einer **Parallelschaltung** (wie bei allen Steckdosen im Haushalt) bekommt jedes Gerät die volle Spannung $U$, arbeitet unabhängig, und jeder neue Parallelweg senkt den Gesamtwiderstand ($\\frac{1}{R_{\\text{ges}}} = \\frac{1}{R_1} + \\frac{1}{R_2}$).',
              pitfall: 'Schließt du zu viele starke Geräte parallel an eine Mehrfachsteckdose an, addieren sich ihre Teilströme — die Sicherung springt heraus, damit das Kabel nicht überhitzt!',
              takeaway: 'Reihe: gleicher Strom $I$, Widerstände addieren; Parallel: gleiche Spannung $U$, Ströme addieren.',
              check: {
                type: 'tf',
                statement: 'Steckdosen in einer Wohnung sind parallel geschaltet, damit jedes Gerät 230 V erhält und einzeln ausgeschaltet werden kann.',
                answer: true,
                why: 'Genau! In einer Reihenschaltung würden beim Abschalten der Stehlampe auch Kühlschrank und Router ausgehen.',
              },
            },
            {
              title: 'Elektrische Leistung $P = U \\cdot I$ & Energie in kWh',
              text: 'Wie schnell ein Gerät elektrische Energie in Wärme, Licht oder Bewegung umsetzt, zeigt die **Leistung** $P = U \\cdot I$ (Einheit Watt, $1\\,\\text{W} = 1\\,\\text{V}\\cdot\\text{A}$). Multiplizierst du Leistung mit der Betriebszeit $t$, erhältst du die verbrauchte **Energie** $E = P \\cdot t$. Auf Stromrechnungen wird sie in Kilowattstunden (**kWh**) gemessen: Ein 2-kW-Gerät verbraucht in 1 Stunde genau $2\\,\\text{kWh}$.',
              analogy: 'Leistung $P$ (kW) ist wie dein aktuelles Tempo auf dem Tacho; Energie $E$ (kWh) ist die gesamte zurückgelegte Strecke am Ende der Fahrt.',
              takeaway: 'Leistung $P = U \\cdot I$ (in W oder kW); verbrauchte Energie $E = P \\cdot t$ (in kWh).',
              check: {
                type: 'choice',
                q: 'Ein Heizlüfter mit $P = 2\\,\\text{kW}$ läuft `3 Stunden` lang. Wie viel Energie verbraucht er in kWh?',
                options: ['1,5 kWh', '5 kWh', '6 kWh'],
                correct: 2,
                why: '`$E = P \\cdot t = 2\\,\\text{kW} \\cdot 3\\,\\text{h} = 6\\,\\text{kWh}$`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufbau eines geschlossenen Stromkreises mit Spannungsquelle, Schalter und Verbraucher.',
              diagram: {
                type: 'preset',
                preset: 'stromkreis',
                title: 'Elektrischer Stromkreis',
              },
            },
          ],
          example: {
            problem: 'Ein Wasserkocher läuft an $U = 230\\,\\text{V}$ mit $I = 10\\,\\text{A}$. Berechne Leistung $P$ und Widerstand $R$.',
            steps: [
              'Leistung: $P = U \\cdot I = 230\\,\\text{V} \\cdot 10\\,\\text{A} = 2\\,300\\,\\text{W} = 2{,}3\\,\\text{kW}$',
              'Widerstand nach Ohm: $R = U / I = 230\\,\\text{V} / 10\\,\\text{A} = 23\\,\\Omega$',
            ],
            answer: '`P = 2,3 kW` und `R = 23 Ω`.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Ohmsches Gesetz I = U / R',
              expr: 'U / R',
              vars: [
                { name: 'U', label: 'Spannung U', min: 1, max: 24, step: 1, value: 12, unit: 'V' },
                { name: 'R', label: 'Widerstand R', min: 1, max: 20, step: 1, value: 6, unit: 'Ω' },
              ],
              plot: 'R',
              result: { label: 'Stromstärke I', unit: 'A' },
              ask: 'Beobachte an der Hyperbel, wie die Stromstärke I sinkt, wenn du den Widerstand R vergrößerst.',
            },
            { type: 'physics', tab: 'formulas', ask: 'Wechsle im Formel-Labor auf Ohmsches Gesetz und elektrische Leistung.' },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Eine Fahrradlampe ($R = 12\\,\\Omega$) wird an einem `6 V`-Akku betrieben. Welche Stromstärke $I$ (in Ampere) fließt durch die Lampe?',
              answer: { type: 'number', value: '0.5', tolerance: 0.02 },
              hints: ['Nutze $I = U / R$.'],
              steps: ['`I = 6 V / 12 Ω = 0,5 A`'],
            },
            {
              type: 'calc',
              problem: 'Zwei Widerstände $R_1 = 15\\,\\Omega$ und $R_2 = 25\\,\\Omega$ sind **in Reihe** geschaltet. Wie groß ist der Gesamtwiderstand $R_{\\text{ges}}$ in Ohm?',
              answer: { type: 'number', value: '40', tolerance: 0.1 },
              hints: ['In Reihe addieren sich alle Einzelwiderstände.'],
              steps: ['`15 + 25 = 40 Ω`'],
            },
            {
              type: 'sheet',
              prompt: 'Berechne in der Stromkosten-Tabelle den Verbrauch in kWh und die Kosten bei `0,35 €` pro kWh für einen Gaming-PC (`0,4 kW`, `5 Stunden`).',
              rows: [
                ['Größe', 'Wert'],
                ['Leistung P (kW)', '0,4'],
                ['Laufzeit t (h)', '5'],
                ['Energie E (kWh)', ''],
                ['Preis pro kWh (€)', '0,35'],
                ['Stromkosten (€)', ''],
              ],
              expect: { B4: '2', B6: '0.7' },
              hints: ['`B4 = B2 * B3`, `B6 = B4 * B5`.'],
              explain: '`0,4 kW · 5 h = 2 kWh`; `2 · 0,35 € = 0,70 €`.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Eigenschaft der richtigen Schaltungsart zu.',
              groups: ['Reihenschaltung', 'Parallelschaltung'],
              items: [
                { text: 'Fällt ein Lämpchen aus, erlöschen alle anderen sofort mit', group: 0 },
                { text: 'Jeder Verbraucher liegt an derselben vollen Quellenspannung U', group: 1 },
                { text: 'Gesamtwiderstand ist die Summe aller Einzelwiderstände', group: 0 },
                { text: 'Typische Schaltung von Steckdosen und Lampen im Haushalt', group: 1 },
              ],
              hints: ['Reihe = ein einziger Pfad; Parallel = getrennte Zweige mit gleicher Spannung.'],
            },
            {
              type: 'spotError',
              prompt: 'Wo steckt der Denkfehler in dieser Haushalts-Rechnung?',
              steps: [
                'Ein Backofen (2000 W) und ein Toaster (1000 W) hängen parallel an 230 V.',
                'Zusammen ziehen sie 3000 W Leistung (ca. 13 A Gesamtstrom).',
                'Da beide parallel geschaltet sind, verdoppelt sich der Gesamtwiderstand der Steckdose, wodurch die Sicherung geschont wird.',
              ],
              errorIndex: 2,
              fixes: [
                'Jedes zusätzliche parallel geschaltete Gerät **verkleinert** den Gesamtwiderstand und **erhöht** den Gesamtstrom — ab 16 A löst die Sicherung aus!',
                'Bei Parallelschaltung sinkt die Spannung auf 115 V.',
                'Toaster verbrauchen keinen Strom.',
              ],
              correctFix: 0,
              hints: ['Öffnet ein zweiter paralleler Weg mehr oder weniger Stromfluss?'],
            },
          ],
        }),
      },
      {
        id: 'sphy-l6',
        title: 'Magnetfelder & elektromagnetische Induktion',
        goal: 'Lorentzkraft im Motor, Faradays Induktionsgesetz im Generator und Spannungsübersetzung am Transformator verstehen.',
        set: makeSet('sphy-l6-set', now, {
          kind: 'math',
          topic: 'Elektromagnetismus, Induktion & Transformator',
          intro: 'Elektrizität und Magnetismus sind zwei Seiten derselben Medaille — sie treiben jeden Elektromotor an und erzeugen fast unseren gesamten Strom.',
          style: 'classic',
          bites: [
            {
              title: 'Magnetfelder, Pole & Lorentzkraft im Elektromotor',
              text: 'Jeder Magnet hat einen Nord- und einen Südpol; gleichnamige Pole stoßen sich ab, ungleichnamige ziehen sich an (zerbrichst du ihn, entstehen zwei neue Dipole — es gibt keine einzelnen Pole). Fließt elektrischer Strom durch einen Draht, entsteht um ihn herum ein **Magnetfeld**. Steht ein stromdurchflossener Leiter quer in einem äußeren Magnetfeld, wirkt die **Lorentzkraft** senkrecht auf ihn — genau dieses Prinzip dreht den Rotor in jedem **Elektromotor**!',
              analogy: 'Ein Elektromotor ist wie ein ständiges Magnet-Karussell: Ein Polwender (Kommutator) polt den Strom in der Spule rechtzeitig um, sodass sie immer weitergeschoben wird.',
              takeaway: 'Strom im Magnetfeld erfährt die **Lorentzkraft** → elektrische Energie wird zu Bewegung (Motor).',
              check: {
                type: 'tf',
                statement: 'Zersägt man einen Stabmagneten genau in der Mitte, erhält man einen isolierten Nordpol und einen isolierten Südpol.',
                answer: false,
                why: 'Falsch! Jedes Teilstück bildet sofort wieder einen vollständigen Magneten mit Nord- und Südpol.',
              },
            },
            {
              title: 'Elektromagnetische Induktion: Änderung erzeugt Spannung',
              text: 'Dreht man das Motor-Prinzip um, entsteht der **Generator** (z. B. Fahrraddynamo oder Windrad): Nach **Faradays Induktionsgesetz** wird in einer Spule genau dann eine elektrische Spannung induziert, wenn sich das Magnetfeld in ihr **ändert** — etwa weil sich ein Magnet hinein- und herausbewegt oder die Spule im Magnetfeld rotiert. Ein still in der Spule liegender Magnet induziert exakt **null Volt**!',
              pitfall: 'Viele glauben, ein extrem starker ruhender Magnet reiche aus — nein, es zählt immer die **Änderungsrate** des Magnetfelds!',
              takeaway: 'Nur ein sich zeitlich änderndes Magnetfeld induziert Spannung (Bewegung → Strom).',
              check: {
                type: 'choice',
                q: 'Wann zeigt ein Spannungsmesser an einer Drahtspule eine Induktionsspannung an?',
                options: [
                  'Wenn ein starker Magnet völlig unbewegt in der Spule liegt',
                  'Während ein Magnet schnell in die Spule hinein- oder herausbewegt wird',
                  'Nur wenn die Spule aus Plastik besteht',
                ],
                correct: 1,
                why: 'Induktion entsteht ausschließlich bei einer Änderung des magnetischen Flusses in der Spule.',
              },
            },
            {
              title: 'Transformator & Hochspannungsleitungen',
              text: 'Ein **Transformator** besteht aus zwei Spulen (Primärspule mit $N_1$ Windungen, Sekundärspule mit $N_2$ Windungen) auf einem gemeinsamen Eisenkern. Im Leerlauf gilt das einfache Übersetzungsverhältnis: $\\frac{U_2}{U_1} = \\frac{N_2}{N_1}$. Weil zur Induktion ständig ein sich änderndes Magnetfeld nötig ist, funktioniert ein Transformator nur mit **Wechselstrom** (AC)! Für Fernleitungen transformiert man die Spannung extrem hoch, weil bei gleicher Leistung $P = U \\cdot I$ dann der Strom $I$ winzig klein wird und die Wärmeverluste $P_V = I^2 \\cdot R$ drastisch sinken.',
              analogy: 'Wie ein Fahrrad-Ganggetriebe für Strom: Hohe Spannung mit wenig Strom transportiert dieselbe Leistung viel verlustärmer über weite Strecken.',
              takeaway: '$U_2 / U_1 = N_2 / N_1$ — Transformatoren brauchen Wechselstrom und machen Hochspannung erst effizient.',
              check: {
                type: 'choice',
                q: 'Ein Transformator hat $N_1 = 500$ Primärwindungen und $N_2 = 100$ Sekundärwindungen. An $U_1 = 230\\,\\text{V}$ Wechselspannung liefert er etwa …',
                options: ['46 V', '230 V', '1.150 V'],
                correct: 0,
                why: '`$U_2 = 230\\,\\text{V} \\cdot (100 / 500) = 230 / 5 = 46\\,\\text{V}$`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufbau eines Gleichstrom-Elektromotors: Stator-Magnetfeld, rotierende Spule und Kommutator.',
              diagram: {
                type: 'preset',
                preset: 'motor',
                title: 'Elektromotor & Lorentzkraft',
              },
            },
          ],
          example: {
            problem: 'Ein Klingeltransformator wandelt $U_1 = 230\\,\\text{V}$ mit $N_1 = 1\\,000$ und $N_2 = 50$ Windungen herunter. Welche Spannung $U_2$ liegt an der Klingel an?',
            steps: [
              'Transformatorgleichung: $U_2 = U_1 \\cdot \\frac{N_2}{N_1}$',
              'Einsetzen: $U_2 = 230\\,\\text{V} \\cdot \\frac{50}{1\\,000} = 230 \\cdot 0{,}05 = 11{,}5\\,\\text{V}$',
            ],
            answer: '`U₂ = 11,5 V` (ungefährliche Kleinspannung).',
          },
          labs: [
            { type: 'model3d', modelId: 'motor', ask: 'Drehe den 3D-Elektromotor und schalte Stator, Rotor-Spule, Kommutator und Magnetfeld einzeln durch.' },
            {
              type: 'formula',
              title: 'Transformator-Ausgangsspannung U₂',
              expr: 'U * s / p',
              vars: [
                { name: 'U', label: 'Eingang U₁', min: 10, max: 240, step: 10, value: 230, unit: 'V' },
                { name: 'p', label: 'Primärwindungen N₁', min: 100, max: 2000, step: 100, value: 1000, unit: '' },
                { name: 's', label: 'Sekundärwindungen N₂', min: 50, max: 2000, step: 50, value: 50, unit: '' },
              ],
              plot: 's',
              result: { label: 'Spannung U₂', unit: 'V' },
              ask: 'Verdopple die Sekundärwindungen N₂ und beobachte, wie U₂ exakt proportional mitwächst.',
            },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Ein Transformator ($N_1 = 400$, $N_2 = 1\\,200$) wird mit $U_1 = 20\\,\\text{V}$ Wechselspannung gespeist. Wie groß ist die Ausgangsspannung $U_2$ in Volt?',
              answer: { type: 'number', value: '60', tolerance: 0.2 },
              hints: ['`$U_2 = U_1 \\cdot (N_2 / N_1)$`'],
              steps: ['`20 V · (1200 / 400) = 20 · 3 = 60 V`'],
            },
            {
              type: 'multi',
              prompt: 'Welche Maßnahmen erhöhen die induzierte Spannung in einer Generatorspule?',
              options: [
                'Den Magneten schneller bewegen bzw. den Rotor schneller drehen',
                'Eine Spule mit deutlich mehr Drahtwindungen verwenden',
                'Einen stärkeren Magneten einsetzen',
                'Den Magneten vollkommen ruhig in der Spule liegen lassen',
              ],
              correct: [0, 1, 2],
              hints: ['Induktion wächst mit Geschwindigkeit, Feldstärke und Windungszahl — Ruhe ergibt 0 V!'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die technischen Geräte ihrer Energieumwandlung bzw. Funktion zu.',
              groups: ['Elektromotor', 'Generator / Dynamo', 'Transformator'],
              items: [
                { text: 'Wandelt elektrische Energie über die Lorentzkraft in Rotation um', group: 0 },
                { text: 'Wandelt mechanische Drehbewegung durch Induktion in Strom um', group: 1 },
                { text: 'Hebt oder senkt Wechselspannung über das Windungsverhältnis N₂/N₁', group: 2 },
                { text: 'Erzeugt Strom im Windkraftwerk oder am Fahrradlicht', group: 1 },
              ],
              hints: ['Motor = Strom → Bewegung; Generator = Bewegung → Strom; Trafo = Spannung wandeln.'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Kernprinzipien des Elektromagnetismus.',
              text: 'Die Kraft auf einen stromdurchflossenen Leiter im Magnetfeld heißt {{1}}. Ein Transformator funktioniert dauerhaft nur mit {{2}}, weil sich das Magnetfeld ständig ändern muss.',
              gaps: [['Lorentzkraft'], ['Wechselstrom', 'Wechselspannung', 'AC']],
              distractors: ['Gewichtskraft', 'Gleichstrom'],
              hints: ['Kraft im Elektromotor; Stromart aus der Steckdose.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in diesem Experimentier-Plan zum Transformator.',
              steps: [
                'Ich baue einen Transformator mit N₁ = 200 und N₂ = 1000 Windungen auf.',
                'Ich schließe die Primärspule dauerhaft an eine normale 9-V-Gleichstrom-Batterie an.',
                'Dann messe ich an der Sekundärspule dauerhaft 45 V Ausgangsspannung.',
              ],
              errorIndex: 2,
              fixes: [
                'Gleichstrom erzeugt ein konstantes Magnetfeld ohne zeitliche Änderung — außer einem kurzen Impuls beim Ein-/Ausschalten zeigt die Sekundärspule **0 V**!',
                'Die Ausgangsspannung beträgt 1,8 V statt 45 V.',
                'Eine 9-V-Batterie hat kein Magnetfeld.',
              ],
              correctFix: 0,
              hints: ['Wann genau entsteht eine Induktionsspannung in einer Spule?'],
            },
          ],
        }),
      },
      {
        id: 'sphy-l7',
        title: 'Wärme, Energieerhaltung & Wirkungsgrad',
        goal: 'Wärmeenergie mit $Q = c \\cdot m \\cdot \\Delta T$ berechnen, Wärmetransport unterscheiden und Wirkungsgrade auswerten.',
        set: makeSet('sphy-l7-set', now, {
          kind: 'math',
          topic: 'Thermodynamik, Wärmetransport & Wirkungsgrad',
          intro: 'Warum kühlt ein Metalllöffel in heißem Tee deine Finger schneller als ein Holzlöffel — und weshalb gibt es kein Gerät mit über 100 % Wirkungsgrad?',
          style: 'classic',
          bites: [
            {
              title: 'Temperatur, Wärmeenergie & spezifische Wärmekapazität $c$',
              text: '**Temperatur** misst, wie heftig die Atome und Moleküle eines Stoffes im Mittel zittern (absoluter Nullpunkt: $0\\,\\text{K} = -273{,}15\\,^\\circ\\text{C}$; Temperaturdifferenzen $\\Delta T$ sind in Kelvin und Grad Celsius gleich groß). Die zum Erwärmen nötige **Wärmeenergie $Q$** hängt von Masse $m$, Temperaturänderung $\\Delta T$ und der stoffspezifischen **Wärmekapazität $c$** ab: $Q = c \\cdot m \\cdot \\Delta T$. Wasser speichert enorm viel Wärme ($c \\approx 4{,}2\\,\\text{kJ/(kg}\\cdot\\text{K)}$) — fast zehnmal so viel wie Eisen!',
              analogy: 'Wie unterschiedlich große Wassereimer: Um den riesigen „Wärme-Eimer“ Wasser um 10 °C zu füllen, musst du viel mehr Energie hineinschütten als bei Metall.',
              takeaway: '$Q = c \\cdot m \\cdot \\Delta T$ — Wasser ist dank hohem $c$ ein hervorragender Wärmespeicher (Heizung, Ozeanklima).',
              check: {
                type: 'choice',
                q: 'Du erhitzt $1\\,\\text{kg}$ Wasser und $1\\,\\text{kg}$ Eisen auf derselben Herdplatte gleich lange. Was passiert?',
                options: [
                  'Eisen wird viel schneller heiß, weil seine Wärmekapazität $c$ deutlich kleiner ist',
                  'Wasser wird viel schneller heiß als Eisen',
                  'Beide haben zu jedem Zeitpunkt exakt dieselbe Temperatur',
                ],
                correct: 0,
                why: 'Kleines $c$ bedeutet: Dieselbe Energie $Q$ erzeugt einen viel größeren Temperatursprung $\\Delta T = Q / (c \\cdot m)$.',
              },
            },
            {
              title: 'Die 3 Wege des Wärmetransports: Leitung, Konvektion & Strahlung',
              text: 'Wärme fließt von selbst immer von warm nach kalt — auf genau drei Wegen: **1. Wärmeleitung** (Teilchen stoßen Nachbarteilchen an, stark in Metallen, schwach in Holz/Luft). **2. Konvektion / Wärmeströmung** (warme Luft oder warmes Wasser dehnt sich aus, steigt auf und transportiert Materie samt Wärme mit). **3. Wärmestrahlung** (Infrarot-Lichtwellen — funktioniert als einziger Weg sogar durch das **Vakuum**, so erreicht uns die Sonnenwärme!).',
              pitfall: 'Eine Thermoskanne blockt gleich alle drei Wege: Vakuum gegen Leitung & Konvektion, verspiegelte Innenwand gegen Wärmestrahlung!',
              takeaway: 'Leitung = Stoß in Festkörpern; Konvektion = Strömung in Gas/Flüssigkeit; Strahlung = Infrarot auch im Vakuum.',
              check: {
                type: 'choice',
                q: 'Auf welchem Weg gelangt die Wärmeenergie der Sonne durch den leeren Weltraum zur Erde?',
                options: ['Wärmeleitung', 'Konvektion', 'Wärmestrahlung'],
                correct: 2,
                why: 'Leitung und Konvektion brauchen Materie; nur elektromagnetische Wärmestrahlung durchquert das Vakuum.',
              },
            },
            {
              title: 'Energieerhaltung & Wirkungsgrad $\\eta$',
              text: 'Nach dem **Energieerhaltungssatz** (1. Hauptsatz der Thermodynamik) kann Energie weder aus dem Nichts entstehen noch vernichtet werden — sie wechselt nur ihre Form. Bei jeder realen Maschine geht ein Teil als ungewollte Abwärme verloren. Der **Wirkungsgrad** $\\eta = \\frac{E_{\\text{nutz}}}{E_{\\text{zu}}}$ (oft in Prozent angegeben) zeigt, welcher Anteil wirklich für den gewünschten Zweck genutzt wird. Wegen Reibung und Wärmeverlusten gilt real stets $\\eta < 100\\,\\%$.',
              analogy: 'Ein Benzinmotor nutzt nur rund 30–35 % der Kraftstoffenergie für den Vortrieb (der Rest heizt Auspuff und Kühler); ein moderner Elektromotor erreicht dagegen rund 85–90 %!',
              takeaway: '$\\eta = E_{\\text{nutz}} / E_{\\text{zu}} = P_{\\text{nutz}} / P_{\\text{zu}}$ — real immer unter $100\\,\\%$.',
              check: {
                type: 'tf',
                statement: 'Wenn eine Glühlampe nur 5 % der elektrischen Energie in Licht umwandelt, verschwinden die restlichen 95 % der Energie spurlos.',
                answer: false,
                why: 'Falsch! Energie verschwindet nie — die restlichen 95 % werden schlicht in **Wärme** umgewandelt.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei physikalischen Wege, auf denen Wärme von warm nach kalt gelangt.',
              diagram: {
                type: 'compare',
                title: 'Drei Arten der Wärmeübertragung',
                columns: [
                  { title: 'Wärmeleitung', items: ['Weitergabe von Teilchen zu Teilchen', 'Sehr gut in Metallen', 'Braucht Materie'] },
                  { title: 'Konvektion', items: ['Strömung warmer Luft / Flüssigkeit', 'Heizkörper, Meeresströmung', 'Braucht Gas oder Flüssigkeit'] },
                  { title: 'Wärmestrahlung', items: ['Elektromagnetische Infrarotwellen', 'Sonne, Lagerfeuer, Spiegel', 'Funktioniert auch im Vakuum!'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Du erwärmst $m = 2\\,\\text{kg}$ Wasser um $\\Delta T = 50\\,\\text{K}$ ($c = 4{,}2\\,\\text{kJ/(kg}\\cdot\\text{K)}$). Wie viel Wärme $Q$ ist nötig — und wie viel Stromenergie braucht ein Kocher mit $\\eta = 84\\,\\%$?',
            steps: [
              'Nutzbare Wärme: $Q = c \\cdot m \\cdot \\Delta T = 4{,}2 \\cdot 2 \\cdot 50 = 420\\,\\text{kJ}$',
              'Zugeführte Energie: $E_{\\text{zu}} = Q / \\eta = 420\\,\\text{kJ} / 0{,}84 = 500\\,\\text{kJ}$',
            ],
            answer: '`420 kJ` Nutzwärme, `500 kJ` zugeführte elektrische Energie (`80 kJ` gehen als Wärmeverlust weg).',
          },
          labs: [
            {
              type: 'formula',
              title: 'Wärmeenergie Q = c · m · ΔT',
              expr: 'c * m * dT',
              vars: [
                { name: 'c', label: 'Wärmekapazität c', min: 0.4, max: 4.2, step: 0.1, value: 4.2, unit: 'kJ/(kg·K)' },
                { name: 'm', label: 'Masse m', min: 0.5, max: 10, step: 0.5, value: 2, unit: 'kg' },
                { name: 'dT', label: 'Erwärmung ΔT', min: 5, max: 80, step: 5, value: 50, unit: 'K' },
              ],
              plot: 'dT',
              result: { label: 'Wärme Q', unit: 'kJ' },
              ask: 'Vergleiche Wasser (c = 4,2) mit Eisen (c ≈ 0,45) bei derselben Masse und Temperaturdifferenz.',
            },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Wie viel Wärmeenergie $Q$ in Kilojoule (`kJ`) wird benötigt, um $m = 1\\,\\text{kg}$ Wasser um $\\Delta T = 30\\,\\text{K}$ zu erwärmen ($c = 4{,}2\\,\\text{kJ/(kg}\\cdot\\text{K)}$)?',
              answer: { type: 'number', value: '126', tolerance: 0.5 },
              hints: ['`$Q = c \\cdot m \\cdot \\Delta T$`'],
              steps: ['`4,2 · 1 · 30 = 126 kJ`'],
            },
            {
              type: 'calc',
              problem: 'Ein Elektromotor nimmt `500 J` elektrische Energie auf und liefert `425 J` mechanische Nutzarbeit. Wie hoch ist sein Wirkungsgrad $\\eta$ in **Prozent** (`%`)?',
              answer: { type: 'number', value: '85', tolerance: 0.2 },
              hints: ['`$\\eta = (425 / 500) \\cdot 100\\,\\%$`'],
              steps: ['`425 / 500 = 0,85 = 85 %`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jedes Alltagsphänomen dem dominierenden Wärmetransport-Mechanismus zu.',
              groups: ['Wärmeleitung', 'Konvektion (Strömung)', 'Wärmestrahlung'],
              items: [
                { text: 'Ein Metalllöffel in heißer Suppe wird bis zum Griff heiß', group: 0 },
                { text: 'Warme Luft steigt über dem Heizkörper zur Zimmerdecke auf', group: 1 },
                { text: 'Sonnenlicht erwärmt die Erde durch das Vakuum des Alls', group: 2 },
                { text: 'Du spürst die Glut eines Lagerfeuers im Gesicht trotz kühler Luft', group: 2 },
              ],
              hints: ['Kontakt im Metall = Leitung; aufsteigende Luft = Konvektion; Infrarot ohne Kontakt = Strahlung.'],
            },
            makeLabelTask(
              'Ordne die Stationen eines Energiefluss-Schemas mit Wirkungsgrad richtig zu.',
              {
                type: 'flow',
                title: 'Energiefluss & Wirkungsgrad',
                steps: ['Zugeführte Energie E_zu', 'Maschine / Wandler', 'Nutzenergie E_nutz', 'Abwärme (Verlust)'],
              },
              [0, 1, 2, 3],
              ['Am Anfang steht E_zu, danach teilt der Wandler in Nutzenergie und unvermeidliche Abwärme auf.'],
              'Nach dem Energieerhaltungssatz gilt immer E_zu = E_nutz + E_verlust.',
            ),
            {
              type: 'spotError',
              prompt: 'Finde den physikalischen Verstoß in diesem Erfinder-Versprechen.',
              steps: [
                'Ein Erfinder koppelt einen Elektromotor direkt an einen Generator.',
                'Der Generator soll den Motor antreiben und zusätzlich noch eine Lampe beleuchten.',
                'Da Energie erhalten bleibt, läuft die Maschine ohne Stromquelle für immer weiter (Wirkungsgrad 115 %).',
              ],
              errorIndex: 2,
              fixes: [
                'Jeder reale Wandler hat Reibungs- und Wärmeverluste ($\\eta < 100\\,\\%$), sodass das System rasch stehenbleibt — ein Wirkungsgrad über 100 % verletzt den Energieerhaltungssatz!',
                'Ein Generator funktioniert nur mit kaltem Wasser.',
                'Energie geht in Motoren vollständig verloren.',
              ],
              correctFix: 0,
              hints: ['Kann eine Maschine mehr Energie abgeben, als ihr zugeführt wird?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sphy-s3-test', now, {
      kind: 'math',
      topic: 'Stufentest: Elektrizität, Magnetismus & Wärmelehre',
      intro: 'Zeige, dass du Stromkreise, Leistung, Transformatoren, Wärmeenergie und Wirkungsgrad sicher beherrschst.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Durch einen Widerstand $R = 8\\,\\Omega$ fließt ein Strom von $I = 3\\,\\text{A}$. Welche Spannung $U$ (in Volt) liegt an?',
          answer: { type: 'number', value: '24', tolerance: 0.1 },
          hints: ['`$U = R \\cdot I$`'],
          steps: ['`8 Ω · 3 A = 24 V`'],
        },
        {
          type: 'calc',
          problem: 'Ein Ladegerät liefert an $U = 20\\,\\text{V}$ einen Strom von $I = 3{,}25\\,\\text{A}$. Wie hoch ist die Leistung $P$ in Watt?',
          answer: { type: 'number', value: '65', tolerance: 0.2 },
          hints: ['`$P = U \\cdot I$`'],
          steps: ['`20 V · 3,25 A = 65 W`'],
        },
        {
          type: 'calc',
          problem: 'Ein Transformator hat $N_1 = 600$ und $N_2 = 150$ Windungen. Bei $U_1 = 240\\,\\text{V}$ Wechselspannung: Wie groß ist $U_2$ in Volt?',
          answer: { type: 'number', value: '60', tolerance: 0.2 },
          hints: ['`$U_2 = U_1 \\cdot (N_2 / N_1)$`'],
          steps: ['`240 · (150 / 600) = 60 V`'],
        },
        {
          type: 'calc',
          problem: 'Eine Anlage wandelt `800 kJ` Primärenergie in `280 kJ` Nutzenergie um. Wie hoch ist der Wirkungsgrad $\\eta$ in Prozent (`%`)?',
          answer: { type: 'number', value: '35', tolerance: 0.2 },
          hints: ['`(280 / 800) · 100 %`'],
          steps: ['`280 / 800 = 0,35 = 35 %`'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige die Grundlagen aus Elektrizität und Wärmelehre.',
          text: 'Die einzige Wärmeübertragungsart, die auch durch das Vakuum wirkt, ist die {{1}}. Im Generator entsteht elektrische Spannung nur dann, wenn sich das {{2}} in der Spule zeitlich ändert.',
          gaps: [['Wärmestrahlung', 'Strahlung'], ['Magnetfeld']],
          distractors: ['Konvektion', 'Widerstand'],
          hints: ['Wie kommt Sonnenwärme zur Erde? Und was braucht Faradays Induktion?'],
        },
      ],
    }),
    challenge: {
      id: 'ch-physics-energy',
      tool: 'math',
      mode: 'mission',
      domain: 'physics',
      title: 'Praxis-Mission: Energie-, Strom- & Wärmebilanz im Labor',
      goal: 'Prüfe reale Physik-Aufgaben zu Wärmeenergie, Transformator und Mechanik und hake deine Labor-Checkliste ab.',
      instructions: 'Wende Energieerhaltung, Transformator-Gleichung und Wärmelehre direkt auf drei kompakte Laborfälle an und kontrolliere die Praxis-Checkliste.',
      linkTab: 'calc',
      questions: [
        {
          prompt: 'Im Wasserkocher werden $m = 2\\,\\text{kg}$ Wasser um $\\Delta T = 50\\,\\text{K}$ erhitzt ($c = 4{,}2\\,\\text{kJ/(kg}\\cdot\\text{K)}$). Wie viel Wärmeenergie $Q$ wird idealerweise benötigt?',
          answer: '420',
          tolerance: 1,
          unit: 'kJ',
          explain: 'Mit $Q = c \\cdot m \\cdot \\Delta T = 4{,}2 \\cdot 2 \\cdot 50 = 420\\,\\text{kJ}$ (real etwas mehr wegen Wärmeverlusten).',
        },
        {
          prompt: 'Ein Netzteil-Transformator hat $N_1 = 500$ Primär- und $N_2 = 100$ Sekundärwindungen an $U_1 = 230\\,\\text{V}$ Wechselspannung. Welche Sekundärspannung $U_2$ entsteht idealerweise – und warum funktioniert er nicht mit Gleichspannung?',
          options: [
            '46 V – weil nur ein sich änderndes Magnetfeld Spannung induziert',
            '1.150 V – weil Gleichspannung den Eisenkern abkühlt',
            '46 V – und bei Gleichspannung liefert er denselben Wert noch stabiler',
          ],
          correct: 0,
          explain: '$U_2 = U_1 \\cdot (N_2 / N_1) = 230 \\cdot (100 / 500) = 46\\,\\text{V}$. Nach Faradays Induktionsgesetz braucht es ein zeitlich veränderliches Magnetfeld (Wechselstrom).',
        },
        {
          prompt: 'Ein Auto verdoppelt sein Tempo von $50\\,\\text{km/h}$ auf $100\\,\\text{km/h}$. Wie verändern sich Impuls $p = m \\cdot v$ und kinetische Energie $E_{\\text{kin}} = \\frac{1}{2} m v^2$?',
          options: [
            'Beide verdoppeln sich',
            'Der Impuls verdoppelt sich, die kinetische Energie vervierfacht sich',
            'Der Impuls vervierfacht sich, die kinetische Energie verdoppelt sich',
          ],
          correct: 1,
          explain: 'Der Impuls wächst linear mit $v$ ($2\\times$), die Bewegungsenergie quadratisch mit $v^2$ ($2^2 = 4\\times$ – darum vervierfacht sich der reine Bremsweg!).',
        },
      ],
      checklist: [
        'Alle Größen vor dem Rechnen sauber in SI-Einheiten (kg, m, s, K, V, A) geprüft',
        'Wirkungsgrad $\\eta = E_{\\text{nutz}} / E_{\\text{zu}}$ auf Plausibilität ($\\eta < 100\\,\\%$) kontrolliert',
        'Störfaktoren wie Luftreibung oder Abwärme bei der Einordnung berücksichtigt',
      ],
    },
  };

  return {
    id: 'starter-physics',
    starterVersion: STARTER_VERSION,
    topic: 'Physik: Mechanik, Wellen, Elektrizität & Wärme',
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
      approach: 'In 3 Stufen mit 9 interaktiven Lektionen meisterst du Mechanik & Newtons Gesetze, Wellen & Optik sowie Elektrizität, Magnetismus & Wärmelehre — komplett offline mit Physik-, Formel- und 3D-Laboren.',
      duration: 'ca. 2–3 Stunden',
    },
    stages: [s1, s2, s3],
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
    name: 'Stufe 1: Atome, Bindungen & Molmasse',
    goal: 'Molekülbau in 3D, Periodensystem, Elektronegativität, Bindungsarten und Stoffmengen-Rechnungen sicher beherrschen.',
    sheet: `# Chemie Stufe 1 – Spickzettel

- **Atombau:** Kern = **Protonen (+)** + **Neutronen (0)**; Hülle = **Elektronen (−)** (Valenzelektronen bestimmen Bindungen)
- **Dipol & Wasserstoffbrücken (z. B. H₂O):** Gewinkelte Geometrie (~104,5°) + polare Bindungen → starker Dipol, hoher Siedepunkt ($100\\,^\\circ\\text{C}$) & Eis schwimmt auf Wasser
- **Molmasse & Konzentration:** $M$ in $\\text{g/mol}$ · Stoffmenge $n = \\frac{m}{M}$ · Konzentration $c = \\frac{n}{V}$ (in $\\text{mol/L}$)
- **Periodensystem:** Periode = Schalenanzahl · Hauptgruppe = Valenzelektronen · Edelgase (8. HG) haben volle Außenschale
- **Bindungsarten über $\\Delta\\text{EN}$:** $< 0{,}4$ unpolar kovalent · $0{,}4\\text{–}1{,}7$ polar kovalent · $\\ge 1{,}7$ Ionenbindung (Salzgitter) · Metallbindung (Elektronengas)`,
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
            {
              title: 'Wasserstoffbrücken & warum Eis auf Wasser schwimmt',
              text: 'Weil jedes Wassermolekül ein starker Dipol ist, zieht das negativ geladene Sauerstoffatom ($\\text{O}^{\\delta-}$) die positiven Wasserstoffatome ($\\text{H}^{\\delta+}$) seiner Nachbarn kräftig an — diese **Wasserstoffbrückenbindungen** halten Wasser bis $100\\,^\\circ\\text{C}$ flüssig (ähnlich leichte Moleküle wie $\\text{CH}_4$ sieden bei $-161\\,^\\circ\\text{C}$!). Beim Gefrieren ordnen sich die Brücken zu einem weitmaschigen Sechseck-Gitter: Eis hat dadurch eine **geringere Dichte** als flüssiges Wasser und schwimmt oben.',
              analogy: 'Wie Menschen, die sich beim Frieren an den Händen halten und gestreckte Arme machen: Plötzlich brauchen alle mehr Platz als im engen Gedränge.',
              takeaway: 'Wasserstoffbrücken erklären den hohen Siedepunkt von Wasser und die lebenswichtige Dichteanomalie von Eis.',
              check: {
                type: 'choice',
                q: 'Warum schwimmt Eis auf flüssigem Wasser, obwohl fast alle anderen Feststoffe in ihrer eigenen Schmelze untergehen?',
                options: [
                  'Wasserstoffbrücken bilden im Eis ein lockeres Kristallgitter mit mehr Raum und geringerer Dichte',
                  'Eis enthält im Kern weniger Protonen als flüssiges Wasser',
                  'Die Schwerkraft wirkt auf Eis nicht',
                ],
                correct: 0,
                why: 'Die starren Wasserstoffbrücken erzwingen im Eis Hohlräume — das Volumen dehnt sich um ca. 9 % aus, die Dichte sinkt.',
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
            {
              type: 'cloze',
              prompt: 'Ergänze die Zusammenhänge zur Oktettregel und zu Wasserstoffbrücken.',
              text: 'Für chemische Bindungen sind vor allem die äußersten Elektronen, die {{1}}, entscheidend. Zwischen benachbarten Wassermolekülen wirken starke {{2}}, weshalb Wasser erst bei 100 °C siedet.',
              gaps: [['Valenzelektronen', 'Außenelektronen'], ['Wasserstoffbrücken', 'Wasserstoffbrückenbindungen']],
              distractors: ['Neutronen', 'Ionen'],
              hints: ['Elektronen der äußersten Schale; spezielle Anziehung zwischen H und O/N/F.'],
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
            {
              title: 'Stoffmengenkonzentration $c = n / V$ im Labor',
              text: 'Im Labor misst man Lösungen meist nach Volumen $V$ (in Litern) statt nach Gewicht. Die **Stoffmengenkonzentration** (Molarität) $c$ gibt an, wie viele Mol eines Stoffes in einem Liter Lösung gelöst sind: $c = \\frac{n}{V}$ (Einheit $\\text{mol/L}$). Umgestellt gilt $n = c \\cdot V$: In $0{,}5\\,\\text{L}$ einer $2\\,\\text{mol/L}$-Lösung steckt exakt $1\\,\\text{mol}$ Stoff!',
              analogy: 'Wie Sirup im Wasserglas: `c` beschreibt die Stärke der Mischung (Mol pro Liter), `V` ist die Größe des Glases.',
              takeaway: '$c = n / V$ (in mol/L) — immer Volumen $V$ in **Litern** einsetzen (`500 mL = 0,5 L`)!',
              check: {
                type: 'choice',
                q: 'Du löst $n = 0{,}5\\,\\text{mol}$ Kochsalz in insgesamt $V = 0{,}25\\,\\text{L}$ Wasser. Welche Konzentration $c$ erhältst du?',
                options: ['0,125 mol/L', '0,5 mol/L', '2 mol/L'],
                correct: 2,
                why: '`$c = n / V = 0{,}5 / 0{,}25 = 2\\,\\text{mol/L}$`.',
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
            {
              type: 'calc',
              problem: 'Wie viele Mol ($n$) gelöster Substanz befinden sich in $V = 0{,}5\\,\\text{L}$ einer Lösung mit der Konzentration $c = 1{,}6\\,\\text{mol/L}$?',
              answer: { type: 'number', value: '0.8', tolerance: 0.02 },
              hints: ['Nutze $n = c \\cdot V$.'],
              steps: ['`1,6 mol/L · 0,5 L = 0,8 mol`'],
            },
          ],
        }),
      },
      {
        id: 'schm-l1c',
        title: 'Periodensystem, Elektronegativität & Bindungsarten',
        goal: 'Aus der Stellung im Periodensystem und der Elektronegativität sicher auf Ionen-, Atom- oder Metallbindung schließen.',
        set: makeSet('schm-l1c-set', now, {
          kind: 'general',
          topic: 'Periodensystem, Elektronegativität & Bindungen',
          intro: 'Das Periodensystem ist kein stures Auswendiglern-Raster, sondern eine geniale Landkarte für Valenzelektronen und Bindungsverhalten.',
          style: 'classic',
          bites: [
            {
              title: 'Periodensystem: Perioden, Hauptgruppen & Edelgasregel',
              text: 'Die **Zeile (Periode)** zeigt, wie viele besetzte Elektronenschalen ein Atom hat (z. B. Natrium in Periode 3 → 3 Schalen). Die **Spalte (Hauptgruppe I–VIII)** verrät direkt die Anzahl der **Valenzelektronen** auf der äußersten Schale! Links stehen **Metalle** (geben Elektronen leicht ab), rechts oben **Nichtmetalle** (nehmen Elektronen gern auf), und ganz rechts die **Edelgase** (8. Hauptgruppe) mit voll besetzter Außenschale — sie reagieren praktisch nicht.',
              analogy: 'Wie ein Setzkasten nach Bauplan: Elemente in derselben Spalte verhalten sich chemisch wie Geschwister (z. B. alle Alkalimetalle in Hauptgruppe I reagieren heftig mit Wasser).',
              takeaway: 'Periode = Schalenanzahl; Hauptgruppe = Valenzelektronen; Ziel jeder Bindung = Edelgaskonfiguration.',
              check: {
                type: 'choice',
                q: 'Chlor steht in der **7. Hauptgruppe** und **3. Periode**. Was liest du daraus sofort ab?',
                options: [
                  '3 Elektronenschalen und 7 Valenzelektronen (ihm fehlt nur 1 Elektron zum Oktett)',
                  '7 Elektronenschalen und 3 Valenzelektronen',
                  'Chlor ist ein vollkommen reaktionsträges Edelgas',
                ],
                correct: 0,
                why: 'Periode 3 = 3 Schalen; 7. Hauptgruppe = 7 Valenzelektronen (Halogen, sehr reaktionsfreudig).',
              },
            },
            {
              title: 'Elektronegativität (EN) & Bindungstyp vorhersagen',
              text: 'Die **Elektronegativität (EN)** misst, wie stark ein Atom in einer Bindung an den gemeinsamen Elektronen zieht. Im Periodensystem steigt sie nach **rechts oben** (Spitzenreiter: Fluor mit $\\text{EN} \\approx 4{,}0$; Cäsium links unten $\\approx 0{,}8$). Über die Differenz $\\Delta\\text{EN}$ beider Partner bestimmst du den Bindungstyp: $\\Delta\\text{EN} < 0{,}4$ → **unpolare Atombindung** (Elektronen fair geteilt), $0{,}4 \\le \\Delta\\text{EN} < 1{,}7$ → **polare Atombindung**, $\\Delta\\text{EN} \\ge 1{,}7$ → **Ionenbindung** (kompletter Elektronenübergang!).',
              pitfall: 'Edelgase haben keine typische Bindungs-EN, weil sie bereits stabil sind und kaum Bindungen eingehen.',
              takeaway: 'Je größer $\\Delta\\text{EN}$, desto ungleicher die Elektronenverteilung — ab ca. `1,7` entstehen Ionen (Salze).',
              check: {
                type: 'choice',
                q: 'Natrium ($\\text{EN} = 0{,}9$) und Chlor ($\\text{EN} = 3{,}2$) reagieren zu Kochsalz ($\\text{NaCl}$). Welche Bindungsart entsteht bei $\\Delta\\text{EN} = 2{,}3$?',
                options: ['Unpolare Atombindung', 'Ionenbindung', 'Metallbindung'],
                correct: 1,
                why: '`$\\Delta\\text{EN} = 2{,}3 \\ge 1{,}7$` (Metall + Nichtmetall) → vollständiger Elektronenübergang zu $\\text{Na}^+$ und $\\text{Cl}^-$ (Ionenbindung).',
              },
            },
            {
              title: 'Ionen-, Atom- & Metallbindung: Eigenschaften verstehen',
              text: 'Die Bindungsart bestimmt die Alltagseigenschaften: **Salze (Ionengitter)** haben sehr hohe Schmelzpunkte, sind spröde und leiten Strom **nur** gelöst in Wasser oder als Schmelze (wenn die Ionen frei beweglich sind). **Molekülstoffe (Atombindung)** wie Wasser oder Zucker leiten meist keinen Strom und schmelzen früher. **Metalle (Metallbindung)** halten positive Atomrümpfe in einem frei beweglichen **Elektronengas** zusammen — deshalb sind sie biegsam und exzellente Strom- und Wärmeleiter!',
              analogy: 'Ein Ionengitter ist wie fest verankerte Magnetwürfel (bei Verschiebung stoßen sich gleiche Pole ab → bricht spröde); das Elektronengas im Metall wirkt dagegen wie elastischer Klebstoff.',
              takeaway: 'Bewegliche Ladungsträger (Elektronen im Metall ODER freie Ionen in Lösung/Schmelze) sind die Voraussetzung für elektrische Leitfähigkeit.',
              check: {
                type: 'tf',
                statement: 'Ein fester Kochsalzkristall (NaCl) leitet den elektrischen Strom schlecht, weil seine Ionen starr im Kristallgitter festsitzen — in Wasser gelöst leitet er dagegen sehr gut.',
                answer: true,
                why: 'Genau! Erst beim Lösen oder Schmelzen werden $\\text{Na}^+$ und $\\text{Cl}^-$ frei beweglich.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei Hauptbindungsarten der Chemie und ihre typischen Stoff-Eigenschaften.',
              diagram: {
                type: 'compare',
                title: 'Die drei chemischen Bindungsarten',
                columns: [
                  { title: 'Ionenbindung (Salze)', items: ['Metall + Nichtmetall (ΔEN ≥ 1,7)', 'Ionen im festen Kristallgitter', 'Hoher Schmelzpunkt, leitet in Lösung'] },
                  { title: 'Atombindung (Moleküle)', items: ['Nichtmetall + Nichtmetall (ΔEN < 1,7)', 'Gemeinsame Elektronenpaare', 'Meist niedrige Schmelzpunkte, Isolator'] },
                  { title: 'Metallbindung', items: ['Metall + Metall', 'Atomrümpfe im freien Elektronengas', 'Verformbar, top Strom- & Wärmeleiter'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Bestimme die Bindungsart von Chlorwasserstoff ($\\text{HCl}$) mit $\\text{EN}(\\text{H}) = 2{,}2$ und $\\text{EN}(\\text{Cl}) = 3{,}2$.',
            steps: [
              'Differenz bilden: $\\Delta\\text{EN} = |3{,}2 - 2{,}2| = 1{,}0$',
              'Einordnen: `1,0` liegt zwischen `0,4` und `1,7` (zwei Nichtmetalle)',
            ],
            answer: '**Polare Atombindung** (Chlor trägt $\\delta^-$, Wasserstoff $\\delta^+$).',
          },
          labs: [
            { type: 'model3d', modelId: 'crystal', variantId: 'nacl', ask: 'Drehe das 3D-NaCl-Ionengitter und schalte oben auch auf das kovalente Diamantgitter um.' },
            {
              type: 'formula',
              title: 'Elektronegativitäts-Differenz ΔEN',
              expr: 'abs(a - b)',
              vars: [
                { name: 'a', label: 'EN Element 1', min: 0.7, max: 4.0, step: 0.1, value: 3.2, unit: '' },
                { name: 'b', label: 'EN Element 2', min: 0.7, max: 4.0, step: 0.1, value: 0.9, unit: '' },
              ],
              plot: 'b',
              result: { label: 'ΔEN', unit: '' },
              ask: 'Prüfe, ab welcher Differenz ΔEN ≥ 1,7 die Grenze zur Ionenbindung überschritten wird.',
            },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Magnesium ($\\text{EN} = 1{,}3$) verbindet sich mit Sauerstoff ($\\text{EN} = 3{,}4$) zu Magnesiumoxid ($\\text{MgO}$). Wie groß ist die Differenz $\\Delta\\text{EN}$?',
              answer: { type: 'number', value: '2.1', tolerance: 0.05 },
              hints: ['Rechne `3,4 - 1,3`.'],
              steps: ['`ΔEN = 3,4 - 1,3 = 2,1` (klare Ionenbindung!)'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die Stoffe der passenden chemischen Bindungsart zu.',
              groups: ['Ionenbindung', 'Atombindung (kovalent)', 'Metallbindung'],
              items: [
                { text: 'Kochsalz (NaCl, ΔEN = 2,3)', group: 0 },
                { text: 'Methan (CH₄, ΔEN = 0,35)', group: 1 },
                { text: 'Kupferdraht (Cu)', group: 2 },
                { text: 'Wassermolekül (H₂O, ΔEN = 1,2)', group: 1 },
              ],
              hints: ['Metall+Nichtmetall = Ionen; Nichtmetall+Nichtmetall = Atom; nur Metall = Metallbindung.'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über das Periodensystem der Elemente stimmen?',
              options: [
                'Die Periodennummer entspricht der Anzahl besetzter Elektronenschalen',
                'Die Hauptgruppennummer zeigt die Anzahl der Valenzelektronen',
                'Die Elektronegativität nimmt im Periodensystem tendenziell nach rechts oben zu',
                'Edelgase stehen in der 1. Hauptgruppe und reagieren explosionsartig mit Wasser',
              ],
              correct: [0, 1, 2],
              hints: ['Alkalimetalle stehen in der 1. Hauptgruppe — Edelgase ganz rechts in der 8.!'],
            },
            makeLabelTask(
              'Ordne die vier Stufen des Bindungsübergangs von unpolar bis Ionengitter richtig zu.',
              {
                type: 'flow',
                title: 'Von unpolar bis Ionengitter',
                steps: ['Unpolare Atombindung (ΔEN < 0,4)', 'Polare Atombindung (0,4–1,7)', 'Ionenbildung (ΔEN ≥ 1,7)', 'Festes Salzgitter (z. B. NaCl)'],
              },
              [0, 1, 2, 3],
              ['Die Polarität wächst Schritt für Schritt mit steigender Elektronegativitäts-Differenz ΔEN.'],
              'Bindungstypen bilden ein Kontinuum mit fließendem Übergang von gleicher Teilung bis Elektronenübergang.',
            ),
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in dieser Labor-Beobachtung zu Kochsalz.',
              steps: [
                'Kochsalz (NaCl) besteht aus positiv geladenen Na⁺- und negativ geladenen Cl⁻-Ionen.',
                'Wenn man Kochsalz in destilliertem Wasser auflöst, leitet die Lösung Strom.',
                'Da auch im trockenen Salzkristall schon Ionen vorhanden sind, leitet ein trockener Salzwürfel Strom genauso gut wie Kupfer.',
              ],
              errorIndex: 2,
              fixes: [
                'Im festen Salzkristall sind die Ionen starr im Gitter fixiert und können nicht wandern — erst in Lösung oder Schmelze leitet NaCl Strom!',
                'Kochsalz enthält gar keine Ionen.',
                'Kupfer leitet Strom nur, wenn es in Wasser gelöst ist.',
              ],
              correctFix: 0,
              hints: ['Was brauchen Ladungsträger zwingend, um elektrischen Strom transportieren zu können?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('schm-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest: Atome, Bindungen & Molmasse',
      intro: 'Prüfe Atombau, Polarität, Periodensystem, Bindungsarten und Stöchiometrie.',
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
          type: 'calc',
          problem: 'Welche Stoffmengenkonzentration $c$ (in mol/L) entsteht, wenn man $n = 0{,}6\\,\\text{mol}$ eines Salzes in $V = 0{,}3\\,\\text{L}$ Lösung löst?',
          answer: { type: 'number', value: '2', tolerance: 0.05 },
          hints: ['`$c = n / V$`'],
          steps: ['`0,6 / 0,3 = 2 mol/L`'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Atomen, Bindungen und Wasser treffen zu?',
          options: [
            'Die Ordnungszahl entspricht der Protonenzahl im Kern',
            'H₂O ist wegen seines 104,5°-Winkels ein elektrischer Dipol',
            'Ab einer Elektronegativitäts-Differenz ΔEN ≥ 1,7 liegt typischerweise eine Ionenbindung vor',
            'Neutronen sind negativ geladen',
          ],
          correct: [0, 1, 2],
          hints: ['Neutronen tragen keine elektrische Ladung.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler beim Umstellen der Stoffmenge.',
          steps: [
            'Gegeben sind m = 36 g Wasser mit der Molmasse M = 18 g/mol.',
            'Gesucht ist die Stoffmenge n in Mol.',
            'Rechnung: n = M / m = 18 / 36 = 0,5 mol',
          ],
          errorIndex: 2,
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
    name: 'Stufe 2: Reaktionen, pH-Wert & Redox',
    goal: 'Reaktionsgleichungen ausgleichen, pH-Titration sowie Puffer verstehen und Redoxreaktionen mit Oxidationszahlen analysieren.',
    sheet: `# Chemie Stufe 2 – Spickzettel

- **Massenerhaltung & Stöchiometrie:** Nur **große Koeffizienten davor** ändern, niemals Indizes! Koeffizienten geben direkte Molverhältnisse an
- **pH-Skala & Puffer:** \`0–6,9\` sauer · \`7\` neutral · \`7,1–14\` basisch · 1 pH-Stufe = **Faktor 10** bei $\\text{H}^+$ · Puffer halten den pH stabil
- **Neutralisation:** Säure + Base → Salz + Wasser ($\\text{H}^+ + \\text{OH}^- \\to \\text{H}_2\\text{O}$)
- **Redoxreaktion:** **Oxidation** = Elektronenabgabe (OZ steigt) · **Reduktion** = Elektronenaufnahme (OZ sinkt) — immer gekoppelt!
- **Oxidationszahlen (OZ):** Elemente = \`0\`, H meist \`+I\`, O meist \`−II\`, Summe aller OZ = Gesamtladung`,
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
            {
              title: 'Molverhältnisse & limitierender Faktor',
              text: 'Die Koeffizienten einer ausgeglichenen Gleichung sind direkt das **Rezept in Mol**: Aus `2 H2 + O2 -> 2 H2O` folgt, dass `2 mol` Wasserstoff mit exakt `1 mol` Sauerstoff zu `2 mol` Wasser reagieren. Hast du aber `2 mol H2` und `5 mol O2` im Gefäß, entstehen trotzdem nur `2 mol` Wasser (und `4 mol O2` bleiben übrig) — der Stoff, der zuerst aufgebraucht ist, heißt **limitierender Faktor** (Unterschusskomponente).',
              analogy: 'Wie beim Sandwich-Machen: Mit 10 Scheiben Brot, aber nur 2 Scheiben Käse kannst du höchstens 2 Käse-Sandwiches bauen — Käse ist der limitierende Faktor.',
              takeaway: 'Koeffizienten = Stoffmengenverhältnisse; der zuerst verbrauchte Edukt-Stoff begrenzt die maximale Produktausbeute.',
              check: {
                type: 'choice',
                q: 'Für `N2 + 3 H2 -> 2 NH3` hast du `2 mol N2` und `3 mol H2`. Wie viele Mol Ammoniak (`NH3`) entstehen maximal?',
                options: ['2 mol NH₃ (H₂ ist limitierend)', '4 mol NH₃', '6 mol NH₃'],
                correct: 0,
                why: 'Die `3 mol H2` reichen genau für `1 mol N2` und liefern `2 mol NH3` — `1 mol N2` bleibt im Überschuss liegen.',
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
            {
              type: 'calc',
              problem: 'Laut `2 H2 + O2 -> 2 H2O`: Wie viele Mol Wasser entstehen, wenn `3 mol O2` vollständig mit ausreichend Wasserstoff reagieren?',
              answer: { type: 'number', value: '6', tolerance: 0 },
              hints: ['Verhältnis O₂ zu H₂O ist `1 : 2`.'],
              steps: ['`3 mol O₂ · 2 = 6 mol H₂O`'],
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
            {
              title: 'Starke vs. schwache Säuren, Indikatoren & Pufferlösungen',
              text: '**Starke Säuren** wie Salzsäure (`HCl`) geben in Wasser praktisch alle Protonen vollständig ab; **schwache Säuren** wie Essigsäure nur einen kleinen Bruchteil. Um den pH-Wert sichtbar zu machen, nutzt man **Indikatoren** (wie Universalindikator oder Rotkohlsaft), die bei bestimmten pH-Werten ihre Farbe wechseln. **Pufferlösungen** (Mischung aus schwacher Säure + ihrer korrespondierenden Base) fangen kleine Mengen zugesetzter Säure oder Base ab und halten den pH-Wert fast konstant — lebenswichtig für unser Blut (`pH ≈ 7,4`)!',
              analogy: 'Ein Puffer ist wie ein Stoßdämpfer im Auto: Kleine Schlaglöcher (Säure- oder Base-Zugabe) werden sanft abgefedert, statt sofort auszubrechen.',
              takeaway: 'Indikatoren zeigen den pH farbig an; Puffer stabilisieren den pH gegen kleine Störungen.',
              check: {
                type: 'choice',
                q: 'Welche Aufgabe erfüllt das Puffersystem im menschlichen Blut?',
                options: [
                  'Es hält den pH-Wert bei kleinen Säure- oder Base-Schwankungen eng um pH 7,4 konstant',
                  'Es senkt den Blut-pH beim Sport sofort auf pH 2',
                  'Es färbt das Blut je nach pH-Wert blau oder gelb',
                ],
                correct: 0,
                why: 'Puffer fangen sowohl zusätzliche $\\text{H}^+$- als auch $\\text{OH}^-$-Ionen ab — schon kleinste pH-Abweichungen im Blut wären lebensgefährlich.',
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
            {
              type: 'cloze',
              prompt: 'Ergänze die Fachbegriffe zu Indikatoren und Puffern.',
              text: 'Stoffe, die je nach pH-Wert ihre Farbe wechseln, nennt man {{1}}. Eine Lösung aus schwacher Säure und ihrer Base, die den pH-Wert bei kleiner Zugabe stabil hält, heißt {{2}}.',
              gaps: [['Indikatoren', 'Säure-Base-Indikatoren'], ['Puffer', 'Pufferlösung']],
              distractors: ['Katalysatoren', 'Salzlösung'],
              hints: ['Farbanzeiger vs. pH-Stoßdämpfer im Blut.'],
            },
          ],
        }),
      },
      {
        id: 'schm-l2c',
        title: 'Redoxreaktionen & Oxidationszahlen',
        goal: 'Elektronenübergänge erkennen, Oxidationszahlen sicher bestimmen und Oxidation von Reduktion unterscheiden.',
        set: makeSet('schm-l2c-set', now, {
          kind: 'general',
          topic: 'Redoxreaktionen & Oxidationszahlen',
          intro: 'Von rostendem Eisen über deine Smartphone-Batterie bis zur Zellatmung: Überall wandern Elektronen von einem Stoff zum nächsten.',
          style: 'classic',
          bites: [
            {
              title: 'Oxidation = Elektronenabgabe, Reduktion = Elektronenaufnahme',
              text: 'Früher bedeutete Oxidation nur „Verbindung mit Sauerstoff“. In der modernen Chemie gilt viel allgemeiner: **Oxidation ist Elektronenabgabe** (die Ladung bzw. Oxidationszahl steigt), **Reduktion ist Elektronenaufnahme** (die Oxidationszahl sinkt). Weil freie Elektronen nicht einfach verschwinden können, laufen beide stets gekoppelt als **Redoxreaktion** ab! Wer Elektronen abgibt, reduziert den Partner und heißt deshalb **Reduktionsmittel**; wer Elektronen aufnimmt, ist das **Oxidationsmittel**.',
              analogy: 'Wie beim Geldüberweisen: Wenn Konto A 20 € abgibt (Oxidation), muss Konto B exakt dieselben 20 € erhalten (Reduktion) — ohne Empfänger keine Überweisung.',
              takeaway: 'Merksatz: **Oxidation = Abgabe** von $e^-$ · **Reduktion = Aufnahme** von $e^-$ (immer im Doppelpack!).',
              check: {
                type: 'choice',
                q: 'Bei der Teilreaktion $\\text{Zn} \\to \\text{Zn}^{2+} + 2\\,e^-$ gibt Zink zwei Elektronen ab. Was passiert mit dem Zink?',
                options: ['Zink wird oxidiert', 'Zink wird reduziert', 'Es findet keine Redoxreaktion statt'],
                correct: 0,
                why: 'Elektronenabgabe = Oxidation (die Oxidationszahl steigt von `0` auf `+II`).',
              },
            },
            {
              title: 'Oxidationszahlen (OZ) mit 4 Regeln bestimmen',
              text: '**Oxidationszahlen (OZ)** sind formale Ladungen (oft in römischen Ziffern), mit denen du Elektronenverschiebungen auch in Molekülen erkennst. Vier kurze Regeln lösen fast jeden Fall: **1.** Reine Elemente (z. B. $\\text{Fe}$, $\\text{O}_2$) haben immer OZ `0`. **2.** Einatomige Ionen haben ihre Ionenladung ($\\text{Cl}^- \\to -\\text{I}$). **3.** In Verbindungen hat **H** fast immer `+I` und **O** fast immer `-II`. **4.** Die Summe aller OZ ergibt die Gesamtladung (`0` bei neutralen Molekülen).',
              pitfall: 'Steigt die OZ eines Elements von links nach rechts → **Oxidation**; sinkt sie → **Reduktion**!',
              takeaway: 'Element = `0`, H = `+I`, O = `-II`, Summe = Gesamtladung — damit findest du jede unbekannte OZ.',
              check: {
                type: 'choice',
                q: 'Welche Oxidationszahl hat Kohlenstoff (`C`) in Kohlendioxid ($\\text{CO}_2$), wenn Sauerstoff `O = −II` hat?',
                options: ['+II', '+IV', '−IV'],
                correct: 1,
                why: 'Zwei O-Atome ergeben `2 · (−2) = −4`; damit die Summe `0` ist, muss `C = +IV` haben!',
              },
            },
            {
              title: 'Redox in Batterien, Akkus & Korrosion',
              text: 'Legst du einen Eisennagel in Kupfersulfat-Lösung, wandern Elektronen direkt vom unedleren Eisen auf die edleren Kupfer-Ionen — es entsteht nur Wärme. Trennst du Oxidation (**Anode**, Minuspol der Batterie) und Reduktion (**Kathode**, Pluspol) dagegen räumlich in zwei Halbzellen (**galvanische Zelle**), müssen die Elektronen durch ein äußeres Kabel fließen: Du gewinnst nutzbaren elektrischen Strom! Beim Aufladen eines Akkus zwingt Strom von außen die Redoxreaktion einfach wieder rückwärts.',
              analogy: 'Wie ein Wasserfall: Stürzt das Wasser ungebremst hinab, gibt es nur Gischt (Wärme); leitest du es durch eine Turbine (Kabel), treibt es Geräte an.',
              takeaway: 'Batterien trennen Oxidation und Reduktion räumlich, damit der Elektronenfluss als Strom Arbeit verrichtet.',
              check: {
                type: 'tf',
                statement: 'In einer Batterie laufen Oxidation und Reduktion räumlich getrennt ab, sodass die Elektronen über den äußeren Stromkreis fließen müssen.',
                answer: true,
                why: 'Genau das ist das Geheimnis jeder galvanischen Zelle und jedes Lithium-Ionen-Akkus.',
              },
            },
          ],
          figures: [
            {
              caption: 'Gekoppelter Elektronenübergang bei einer Redoxreaktion: Oxidation und Reduktion gehören untrennbar zusammen.',
              diagram: {
                type: 'compare',
                title: 'Oxidation vs. Reduktion',
                columns: [
                  { title: 'Oxidation (e⁻-Abgabe)', items: ['Gibt Elektronen ab', 'Oxidationszahl (OZ) steigt', 'Wirkt als Reduktionsmittel', 'Beispiel: Zn → Zn²⁺ + 2 e⁻'] },
                  { title: 'Reduktion (e⁻-Aufnahme)', items: ['Nimmt Elektronen auf', 'Oxidationszahl (OZ) sinkt', 'Wirkt als Oxidationsmittel', 'Beispiel: Cu²⁺ + 2 e⁻ → Cu'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Bestimme die Oxidationszahl von Schwefel (`S`) in Schwefelsäure ($\\text{H}_2\\text{SO}_4$).',
            steps: [
              'Bekannte OZ einsetzen: `2 × H = 2 · (+1) = +2`; `4 × O = 4 · (−2) = −8`',
              'Neutrales Molekül → Gesamtsumme muss `0` sein: `+2 + OZ(S) − 8 = 0`',
              'Auflösen: `OZ(S) = +6` (`+VI`)',
            ],
            answer: 'Schwefel hat in $\\text{H}_2\\text{SO}_4$ die Oxidationszahl `+VI`.',
          },
          labs: [{ type: 'chemistry', tab: 'balance', equation: 'Fe + O2 -> Fe2O3', ask: 'Gleiche die Eisen-Oxidation (Rosten) im Chemie-Labor aus und prüfe, wie Fe von 0 auf +III steigt.' }],
          tasks: [
            {
              type: 'calc',
              problem: 'Bestimme die Oxidationszahl von Schwefel (`S`) in Schwefeltrioxid ($\\text{SO}_3$, mit `O = −2`) als ganze Zahl.',
              answer: { type: 'number', value: '6', tolerance: 0 },
              hints: ['`OZ(S) + 3 · (−2) = 0`.'],
              steps: ['`OZ(S) = +6` (`+VI`)'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Teilreaktion und Eigenschaft richtig zu: Oxidation oder Reduktion?',
              groups: ['Oxidation', 'Reduktion'],
              items: [
                { text: 'Mg → Mg²⁺ + 2 e⁻', group: 0 },
                { text: 'Cl₂ + 2 e⁻ → 2 Cl⁻', group: 1 },
                { text: 'Oxidationszahl steigt von 0 auf +III', group: 0 },
                { text: 'Oxidationszahl sinkt von +II auf 0', group: 1 },
              ],
              hints: ['Abgabe von e⁻ & steigende OZ = Oxidation; Aufnahme & sinkende OZ = Reduktion.'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Oxidationszahlen und Redoxreaktionen treffen zu?',
              options: [
                'Reine Elemente wie O₂ oder Fe haben stets die Oxidationszahl 0',
                'Oxidation und Reduktion finden immer gleichzeitig gekoppelt statt',
                'Auch Reaktionen ohne Sauerstoff (z. B. 2 Na + Cl₂ → 2 NaCl) können Redoxreaktionen sein',
                'Bei einer Reduktion werden Elektronen abgegeben',
              ],
              correct: [0, 1, 2],
              hints: ['Reduktion = Elektronenaufnahme (die Oxidationszahl wird „reduziert“ / verkleinert!).'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Grundlagen zu Redoxreaktionen.',
              text: 'Bei einer Oxidation werden Elektronen {{1}} und die Oxidationszahl {{2}}. Der Stoff, der selbst Elektronen aufnimmt und den Partner oxidiert, heißt {{3}}.',
              gaps: [['abgegeben'], ['steigt', 'erhöht sich'], ['Oxidationsmittel']],
              distractors: ['aufgenommen', 'sinkt', 'Katalysator'],
              hints: ['Oxidation = Abgabe; Oxidationsmittel oxidiert den anderen (und wird selbst reduziert).'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den klassischen Irrtum in dieser Aussage über Redoxreaktionen.',
              steps: [
                'Natrium reagiert mit Chlor zu Kochsalz: 2 Na + Cl₂ → 2 NaCl.',
                'Dabei gibt jedes Natriumatom ein Elektron an ein Chloratom ab.',
                'Da überhaupt kein Sauerstoff (O₂) beteiligt ist, handelt es sich nicht um eine Redoxreaktion.',
              ],
              errorIndex: 2,
              fixes: [
                'Im erweiterten Redox-Begriff zählt allein der **Elektronenübergang** (Na: 0 → +I, Cl: 0 → −I) — Sauerstoff muss dafür überhaupt nicht vorkommen!',
                'Chlor enthält versteckten Sauerstoff.',
                'Natrium nimmt bei der Reaktion Elektronen auf.',
              ],
              correctFix: 0,
              hints: ['Was ist die moderne Definition von Oxidation und Reduktion?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('schm-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest: Reaktionen, pH & Redox',
      intro: 'Prüfe Gleichungen ausgleichen, pH-Skala, Puffer und Redoxreaktionen.',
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
          type: 'calc',
          problem: 'Welche Oxidationszahl hat Stickstoff (`N`) in Salpetersäure ($\\text{HNO}_3$, mit `H = +1`, `O = −2`) als Zahl?',
          answer: { type: 'number', value: '5', tolerance: 0 },
          hints: ['`+1 + OZ(N) + 3 · (−2) = 0`.'],
          steps: ['`1 + OZ(N) − 6 = 0` → `OZ(N) = +5` (`+V`)'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige die Säure-Base- und Redox-Grundlagen.',
          text: 'Bei der Neutralisation verbinden sich $\\text{H}^+$ und $\\text{OH}^-$ zu {{1}}. Eine Flüssigkeit mit pH 9 reagiert {{2}}. Elektronenabgabe nennt man stets {{3}}.',
          gaps: [['Wasser', 'H2O'], ['basisch', 'alkalisch'], ['Oxidation']],
          distractors: ['CO2', 'sauer', 'Reduktion'],
          hints: ['Über pH 7 ist nicht sauer, sondern …; e⁻-Abgabe = …'],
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

  const s3: Stage = {
    id: 'schm-s3',
    name: 'Stufe 3: Gleichgewicht, Energie & Organische Chemie',
    goal: 'Reaktionsgeschwindigkeit, Katalyse, Le Chatelier, Reaktionsenthalpie und Grundlagen der organischen Chemie beherrschen.',
    sheet: `# Chemie Stufe 3 – Spickzettel

- **Reaktionsgeschwindigkeit (Stoßtheorie):** Steigt mit Temperatur (**RGT-Regel**: +10 K ≈ 2× schneller), höherer Konzentration und größerem Zerteilungsgrad
- **Katalysator:** Senkt die **Aktivierungsenergie $E_A$**, wird nicht verbraucht, ändert aber **weder $\\Delta H$ noch die Gleichgewichtslage**!
- **Chemisches Gleichgewicht & Le Chatelier:** $v_{\\text{hin}} = v_{\\text{rück}}$ (dynamisch!); bei Störung (Druck, Temperatur, Konzentration) weicht das System dem Zwang aus
- **Energiebilanz:** $\\Delta H = H_{\\text{Produkte}} - H_{\\text{Edukte}}$ · **Exotherm:** $\\Delta H < 0$ (gibt Wärme ab) · **Endotherm:** $\\Delta H > 0$ (nimmt Wärme auf)
- **Organische Chemie:** **Alkane** $\\text{C}_n\\text{H}_{2n+2}$ (Einfachbindung) · **Alkene** (C=C) · **Alkohole** ($-\\text{OH}$) · **Carbonsäuren** ($-\\text{COOH}$) · Alkohol + Säure → **Ester** + Wasser`,
    lessons: [
      {
        id: 'schm-l5',
        title: 'Reaktionsgeschwindigkeit, Katalysator & chemisches Gleichgewicht',
        goal: 'Stoßtheorie, Katalysator-Wirkung und Gleichgewichtsverschiebungen nach Le Chatelier sicher anwenden.',
        set: makeSet('schm-l5-set', now, {
          kind: 'general',
          topic: 'Kinetik, Katalyse & chemisches Gleichgewicht',
          intro: 'Warum verdirbt Milch im Kühlschrank viel langsamer, wie retten Enzyme und Auto-Katalysatoren Reaktionen — und was passiert, wenn eine Reaktion vorwärts und rückwärts zugleich läuft?',
          style: 'classic',
          bites: [
            {
              title: 'Stoßtheorie, Aktivierungsenergie $E_A$ & RGT-Regel',
              text: 'Damit zwei Teilchen reagieren, müssen sie nicht nur zusammenstoßen, sondern dabei eine Mindestenergie — die **Aktivierungsenergie $E_A$** — überwinden. Erhöhst du **Konzentration**, **Zerteilungsgrad** (Pulver statt Block) oder **Temperatur**, gibt es pro Sekunde viel mehr wirksame Stöße. Als Faustregel gilt die **RGT-Regel** (Reaktionsgeschwindigkeit-Temperatur-Regel): Eine Temperaturerhöhung um **+10 K** verdoppelt bis verdreifacht die Reaktionsgeschwindigkeit!',
              analogy: 'Wie Menschen in einem Raum, die Handschläge tauschen: Mehr Leute (Konzentration) und schnelleres Laufen (Temperatur) sorgen für drastisch mehr Treffer pro Minute.',
              takeaway: 'Höhere Temperatur, höhere Konzentration und feinere Zerteilung beschleunigen Reaktionen (RGT: +10 K ≈ Faktor 2).',
              check: {
                type: 'choice',
                q: 'Warum brennt feiner Mehlstaub in der Luft explosionsartig ab, während ein kompakter Mehlklumpen kaum Feuer fängt?',
                options: [
                  'Der extrem hohe Zerteilungsgrad bietet dem Sauerstoff eine riesige Angriffsfläche',
                  'Mehlstaub enthält plötzlich andere chemische Elemente',
                  'Bei Pulver wird die Temperatur automatisch negativ',
                ],
                correct: 0,
                why: 'Je feiner ein Feststoff zerteilt ist, desto größer ist seine Oberfläche und desto mehr Stöße mit $\\text{O}_2$ passieren gleichzeitig.',
              },
            },
            {
              title: 'Katalysatoren: Neuer Weg mit niedrigerem Energieberg',
              text: 'Ein **Katalysator** (wie Platin im Auto-Kat oder **Enzyme** in unserem Körper) beschleunigt eine Reaktion drastisch, indem er einen alternativen Reaktionsweg mit deutlich **geringerer Aktivierungsenergie $E_A$** eröffnet. Nach der Reaktion liegt der Katalysator unverändert wieder vor. Ganz wichtig: Er beschleunigt Hin- und Rückreaktion gleichermaßen — die Lage des chemischen Gleichgewichts und die Gesamtenergie $\\Delta H$ verändert er **nicht**!',
              pitfall: 'Ein Katalysator macht eine unmögliche Reaktion nicht plötzlich möglich und liefert auch nicht mehr Endprodukt im Gleichgewicht — er bringt das System nur viel **schneller** dorthin!',
              takeaway: 'Katalysator = Tunnel durch den Berg $E_A$ (wird nicht verbraucht, ändert nur die Geschwindigkeit).',
              check: {
                type: 'tf',
                statement: 'Ein Katalysator senkt die Aktivierungsenergie $E_A$ und verschiebt dadurch das chemische Gleichgewicht dauerhaft zugunsten höherer Produktausbeute.',
                answer: false,
                why: 'Falsch! Er senkt $E_A$ für Hin- **und** Rückreaktion gleichermaßen — das Gleichgewicht wird nur schneller erreicht, aber **nicht** verschoben!',
              },
            },
            {
              title: 'Dynamisches Gleichgewicht & Prinzip von Le Chatelier',
              text: 'Viele Reaktionen sind umkehrbar ($\\text{A} + \\text{B} \\rightleftharpoons \\text{C} + \\text{D}$). Im **chemischen Gleichgewicht** laufen Hin- und Rückreaktion exakt gleich schnell ab ($v_{\\text{hin}} = v_{\\text{rück}}$): Makroskopisch ändern sich die Konzentrationen nicht mehr, mikroskopisch reagieren aber ständig Teilchen weiter (**dynamisch**!). Übst du von außen einen Zwang aus (mehr Edukt, höherer Druck, Temperaturänderung), weicht das System nach dem **Prinzip von Le Chatelier** (Prinzip des kleinsten Zwangs) diesem Zwang aus — z. B. fördert Druckerhöhung stets die Seite mit den **weniger** Gasmolekülen.',
              analogy: 'Wie ein volles Kaufhaus, in dem pro Minute genau 10 Personen hineingehen und 10 herauskommen: Die Kundenzahl drinnen bleibt konstant, obwohl ständig Bewegung herrscht.',
              takeaway: 'Gleichgewicht heißt $v_{\\text{hin}} = v_{\\text{rück}}$ (kein Stillstand!); Druck begünstigt die gasärmere Seite.',
              check: {
                type: 'choice',
                q: 'Bei der Ammoniaksynthese $\\text{N}_2 + 3\\,\\text{H}_2 \\rightleftharpoons 2\\,\\text{NH}_3$ entstehen aus **4** Gasmolekülen links nur **2** Gasmoleküle rechts. In welche Richtung verschiebt eine **Druckerhöhung** das Gleichgewicht?',
                options: [
                  'Nach rechts zu mehr Ammoniak (NH₃), weil dort weniger Gasteilchen Platz brauchen',
                  'Nach links zu N₂ und H₂',
                  'Druck hat bei Gasreaktionen keinerlei Einfluss',
                ],
                correct: 0,
                why: 'Nach Le Chatelier weicht das System dem höheren Druck aus, indem es die Teilchenzahl (4 → 2) verringert.',
              },
            },
          ],
          figures: [
            {
              caption: 'Im dynamischen Gleichgewicht sind die Geschwindigkeiten von Hin- und Rückreaktion exakt ausgeglichen.',
              diagram: {
                type: 'balance',
                title: 'Dynamisches chemisches Gleichgewicht',
                left: { label: 'Hinreaktion (Edukte → Produkte)', items: ['v_hin nimmt ab, wenn Edukte sinken', 'Im Gleichgewicht: v_hin = v_rück'] },
                right: { label: 'Rückreaktion (Produkte → Edukte)', items: ['v_rück steigt, wenn Produkte wachsen', 'Konzentrationen bleiben konstant'] },
                fulcrum: 'Dynamisch',
              },
            },
          ],
          example: {
            problem: 'Eine Reaktion läuft bei $20\\,^\\circ\\text{C}$ mit Geschwindigkeit $v_0$. Wie schnell läuft sie nach der RGT-Regel (Faktor 2 pro +10 K) bei $50\\,^\\circ\\text{C}$?',
            steps: [
              'Temperaturdifferenz: $\\Delta T = 50 - 20 = 30\\,\\text{K}$ (drei 10-K-Schritte)',
              'Faktor berechnen: $2^3 = 8$',
            ],
            answer: 'Sie läuft ungefähr **8-mal so schnell** wie bei $20\\,^\\circ\\text{C}$.',
          },
          labs: [
            {
              type: 'formula',
              title: 'RGT-Regel: Beschleunigungsfaktor',
              expr: '2 ^ (dT / 10)',
              vars: [
                { name: 'dT', label: 'Temperaturanstieg ΔT', min: 0, max: 50, step: 5, value: 30, unit: 'K' },
              ],
              plot: 'dT',
              result: { label: 'Faktor', unit: '×' },
              ask: 'Sieh an der Exponentialkurve, wie rasant die Reaktionsgeschwindigkeit schon bei +40 K explodiert.',
            },
            { type: 'chemistry', tab: 'stoich', ask: 'Rechne im Stöchiometrie-Labor Stoffmengen für die Ammoniaksynthese N2 + 3 H2 -> 2 NH3 durch.' },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Nach der RGT-Regel verdoppelt sich die Geschwindigkeit einer Reaktion alle $+10\\,\\text{K}$. Um welchen Faktor läuft sie bei $+40\\,\\text{K}$ schneller?',
              answer: { type: 'number', value: '16', tolerance: 0.1 },
              hints: ['Vier 10-K-Schritte → $2^4$.'],
              steps: ['`2 · 2 · 2 · 2 = 16-fach`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die Eingriffe richtig ein: Beschleunigt eine Reaktion ODER beeinflusst die Gleichgewichtslage?',
              groups: ['Erhöht nur die Geschwindigkeit (Lage gleich)', 'Verschiebt die Gleichgewichtslage (Le Chatelier)'],
              items: [
                { text: 'Einen geeigneten Katalysator hinzufügen', group: 0 },
                { text: 'Einen festen Katalysator feiner zermahlen (Oberfläche größer)', group: 0 },
                { text: 'Den Druck bei 4 Gasmolekülen → 2 Gasmolekülen erhöhen', group: 1 },
                { text: 'Das entstehende Produkt laufend aus dem Reaktor abführen', group: 1 },
              ],
              hints: ['Katalysatoren ändern nie die Gleichgewichtslage; Druck & Stoffabfuhr üben Zwang aus!'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Katalysatoren sind richtig?',
              options: [
                'Sie senken die Aktivierungsenergie E_A',
                'Sie liegen nach der Reaktion chemisch unverändert wieder vor',
                'Enzyme sind biologische Katalysatoren in Zellen',
                'Sie erhöhen die maximale Produktmenge im Gleichgewicht dauerhaft',
              ],
              correct: [0, 1, 2],
              hints: ['Die Gleichgewichtslage bleibt durch einen Katalysator unverändert!'],
            },
            {
              type: 'scenario',
              prompt: 'Du steuerst einen Reaktor für die exotherme Ammoniak-Synthese (`N₂ + 3 H₂ ⇌ 2 NH₃`, 4 → 2 Gasmoleküle). Maximiere Ausbeute & Tempo sinnvoll!',
              start: 's_press',
              nodes: [
                {
                  id: 's_press',
                  text: 'Zuerst wählst du den Arbeitsdruck im Reaktor. Links sind 4 Gasmoleküle, rechts nur 2. Was stellst du ein?',
                  choices: [
                    { text: 'Hohen Druck (ca. 200 bar) einstellen, um das Gleichgewicht nach rechts zu verschieben.', next: 's_cat', score: 2, feedback: 'Stark! Hoher Druck begünstigt nach Le Chatelier die Seite mit weniger Gasteilchen (NH₃).' },
                    { text: 'Extremen Unterdruck (Vakuum) anlegen.', next: 's_lowp', score: 0, feedback: 'Unterdruck verschiebt das Gleichgewicht nach links zu den 4 Edukt-Molekülen — kaum Ausbeute!' },
                  ],
                },
                {
                  id: 's_cat',
                  text: 'Bei zu niedriger Temperatur reagiert das träge N₂-Molekül aber extrem langsam. Wie löst du das Geschwindigkeitsproblem?',
                  choices: [
                    { text: 'Einen Eisen-Katalysator einsetzen und mittlere Temperatur (~450 °C) als Kompromiss wählen.', next: 'end_opt', score: 2, feedback: 'Genau das ist das berühmte Haber-Bosch-Verfahren: Katalysator senkt E_A ohne die Lage zu verschlechtern!' },
                    { text: 'Keinen Katalysator nutzen und auf 20 °C abkühlen.', next: 'end_slow', score: 0, feedback: 'Theoretisch hohe Ausbeute, aber praktisch dauert die Reaktion Jahre!' },
                  ],
                },
                {
                  id: 's_lowp',
                  text: 'Dein Reaktor liefert fast kein Ammoniak. Wie korrigierst du das Verfahren?',
                  choices: [
                    { text: 'Druck deutlich erhöhen und Produkt NH₃ kontinuierlich abkühlen & abführen.', next: 'end_ok', score: 1, feedback: 'Gute Korrektur! Druck + Produktentnahme ziehen die Reaktion nach rechts.' },
                    { text: 'Druck noch weiter absenken.', next: 'end_bad', score: 0, feedback: 'Damit zerfällt noch mehr NH₃ zurück in N₂ und H₂.' },
                  ],
                },
                { id: 'end_opt', text: 'Perfekt gesteuert: Hoher Druck + Eisen-Katalysator + Produktentnahme machen die Synthese hocheffizient!', choices: [] },
                { id: 'end_ok', text: 'Gerettet! Mit hohem Druck und laufender NH₃-Entnahme arbeitet das Gleichgewicht für dich.', choices: [] },
                { id: 'end_slow', text: 'Ohne Katalysator und Wärme bremst die hohe Aktivierungsenergie von N₂ die Anlage komplett aus.', choices: [] },
                { id: 'end_bad', text: 'So arbeitet Le Chatelier leider gegen dich — merke: Druck begünstigt die gasärmere Seite!', choices: [] },
              ],
              hints: ['Druck hilft der Seite mit weniger Gasteilchen; der Katalysator überwindet die hohe Aktivierungsenergie von N₂.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Denkfehler in dieser Beschreibung des chemischen Gleichgewichts.',
              steps: [
                'In einem geschlossenen Gefäß läuft A + B ⇌ C + D ab.',
                'Nach einiger Zeit bleiben alle gemessenen Konzentrationen konstant.',
                'Das beweist, dass sowohl Hin- als auch Rückreaktion nun komplett zum Stillstand gekommen sind (v = 0).',
              ],
              errorIndex: 2,
              fixes: [
                'Im Gleichgewicht laufen Hin- und Rückreaktion **ununterbrochen gleich schnell** weiter ($v_{\\text{hin}} = v_{\\text{rück}} > 0$) — es ist ein *dynamisches* Gleichgewicht!',
                'Im Gleichgewicht sind Edukte und Produkte immer exakt gleich konzentriert (50:50).',
                'Gleichgewichte entstehen nur bei genau 0 °C.',
              ],
              correctFix: 0,
              hints: ['Stehen die Moleküle im Gleichgewicht still oder heben sich beide Raten genau auf?'],
            },
          ],
        }),
      },
      {
        id: 'schm-l6',
        title: 'Exotherm vs. Endotherm & Reaktionsenthalpie',
        goal: 'Exotherme und endotherme Prozesse unterscheiden, Energiediagramme lesen und Reaktionsenthalpien $\\Delta H$ berechnen.',
        set: makeSet('schm-l6-set', now, {
          kind: 'math',
          topic: 'Thermochemie & Reaktionsenthalpie ΔH',
          intro: 'Warum glüht ein Handwärmer-Pad von selbst auf, während ein Sofort-Kühlpack beim Knicken eiskalt wird?',
          style: 'classic',
          bites: [
            {
              title: 'Exotherm ($\\Delta H < 0$) vs. Endotherm ($\\Delta H > 0$)',
              text: 'Jede chemische Reaktion tauscht Energie mit ihrer Umgebung aus — gemessen als **Reaktionsenthalpie** $\\Delta H = H_{\\text{Produkte}} - H_{\\text{Edukte}}$ (in $\\text{kJ/mol}$). Bei einer **exothermen Reaktion** ($\\Delta H < 0$) geben die Stoffe Energie als Wärme oder Licht ab (z. B. Verbrennung, Handwärmer) — die Umgebung wird wärmer! Bei einer **endothermen Reaktion** ($\\Delta H > 0$) nehmen die Stoffe Energie aus der Umgebung auf (z. B. Fotosynthese, Kühlpack) — die Umgebung kühlt ab.',
              analogy: 'Denke an dein Bankkonto aus Sicht der Stoffe: **Ex**otherm = Geld fließt **ex**tern hinaus (Kontostand der Stoffe sinkt, $\\Delta H$ negativ); **End**otherm = Geld fließt hinein ($\\Delta H$ positiv).',
              takeaway: 'Exotherm = $\\Delta H < 0$ (Umgebung warm); Endotherm = $\\Delta H > 0$ (Umgebung kalt).',
              check: {
                type: 'choice',
                q: 'Beim Lösen von Ammoniumnitrat in einem Sofort-Kühlpack sinkt die Wassertemperatur rasch um 15 °C. Was gilt für $\\Delta H$?',
                options: [
                  'Endotherm ($\\Delta H > 0$), weil das Salz dem Wasser Wärme entzieht',
                  'Exotherm ($\\Delta H < 0$), weil Energie frei wird',
                  '$\\Delta H = 0$, weil nur Wasser beteiligt ist',
                ],
                correct: 0,
                why: 'Wenn die Umgebung (das Wasser) abkühlt, hat der Prozess ihr Wärme entzogen → endotherm ($\\Delta H > 0$).',
              },
            },
            {
              title: 'Bindungen spalten kostet, Bindungen knüpfen liefert Energie',
              text: 'Woher kommt die Reaktionswärme? Um bestehende Bindungen in den Edukten **aufzubrechen**, muss man immer Energie hineinstecken. Wenn sich anschließend neue, stabilere Bindungen in den Produkten **bilden**, wird Energie freigesetzt. Überwiegt die beim Knüpfen freiwerdende Energie, ist die Gesamtbilanz **exotherm** (z. B. bei der Bildung extrem stabiler $\\text{CO}_2$- und $\\text{H}_2\\text{O}$-Bindungen beim Verbrennen von Holz oder Erdgas).',
              pitfall: 'Auch stark exotherme Reaktionen (wie Streichholz oder Erdgas) brauchen anfangs einen kleinen Funken als **Aktivierungsenergie $E_A$**, um die ersten Bindungen zu knacken!',
              takeaway: 'Spalten = Energieaufwand; Knüpfen = Energiegewinn; die Differenz ergibt $\\Delta H$.',
              check: {
                type: 'tf',
                statement: 'Auch exotherme Reaktionen wie das Verbrennen von Papier brauchen zunächst Aktivierungsenergie $E_A$, um gestartet zu werden.',
                answer: true,
                why: 'Sonst würde jedes Blatt Papier bei Raumtemperatur von selbst in Flammen aufgehen!',
              },
            },
            {
              title: 'Energiediagramme & Satz von Hess',
              text: 'In einem **Energiediagramm** stehen links die Edukte, in der Mitte der Berg der Aktivierungsenergie $E_A$ und rechts die Produkte. Liegen die Produkte **tiefer** als die Edukte, ist $\\Delta H < 0$ (exotherm); liegen sie **höher**, ist $\\Delta H > 0$ (endotherm). Nach dem **Satz von Hess** hängt $\\Delta H$ ausschließlich von Anfangs- und Endzustand ab — ob eine Reaktion direkt oder über drei Zwischenschritte läuft, die Gesamtsumme der Enthalpien ist stets identisch!',
              analogy: 'Wie der Höhenunterschied einer Bergwanderung: Egal ob du den steilen Direktpfad oder die Serpentinen wählst, Start- und Gipfelhöhe unterscheiden sich um exakt dieselben Höhenmeter.',
              takeaway: 'Satz von Hess: $\\Delta H$ ist wegunabhängig — Einzelenthalpien von Teilschritten lassen sich einfach addieren.',
              check: {
                type: 'choice',
                q: 'Im Energiediagramm liegen die Produkte energetisch **höher** als die Edukte. Um welche Reaktionsart handelt es sich?',
                options: ['Exotherme Reaktion', 'Endotherme Reaktion', 'Katalysierte Verbrennung'],
                correct: 1,
                why: '`$H_{\\text{Produkte}} > H_{\\text{Edukte}}$` bedeutet `$\\Delta H = H_{\\text{Produkte}} - H_{\\text{Edukte}} > 0$` → endotherm!',
              },
            },
          ],
          figures: [
            {
              caption: 'Exotherme und endotherme Reaktionen anhand von Vorzeichen, Energiefluss und Alltag im Überblick.',
              diagram: {
                type: 'compare',
                title: 'Exotherm vs. Endotherm',
                columns: [
                  { title: 'Exotherm (ΔH < 0)', items: ['Energie wird abgegeben', 'Umgebung erwärmt sich', 'Produkte energieärmer als Edukte', 'Bsp.: Verbrennung, Knick-Handwärmer'] },
                  { title: 'Endotherm (ΔH > 0)', items: ['Energie wird aufgenommen', 'Umgebung kühlt ab', 'Produkte energiereicher als Edukte', 'Bsp.: Fotosynthese, Sofort-Kühlpack'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Bei der Verbrennung von Methan ($\\text{CH}_4$) beträgt $\\Delta H = -890\\,\\text{kJ/mol}$. Wie viel Wärmeenergie wird beim Verbrennen von `2,5 mol` Methan frei?',
            steps: [
              'Enthalpie je Mol mal Stoffmenge: $Q = 2{,}5\\,\\text{mol} \\cdot (-890\\,\\text{kJ/mol})$',
              'Ergebnis: $-2\\,225\\,\\text{kJ}$ (Minus zeigt: Wärme wird an die Umgebung abgegeben)',
            ],
            answer: 'Es werden `2.225 kJ` Wärmeenergie freigesetzt.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Reaktionsenthalpie ΔH = H_P − H_E',
              expr: 'Hp - He',
              vars: [
                { name: 'He', label: 'Edukt-Enthalpie H_E', min: 0, max: 1000, step: 50, value: 600, unit: 'kJ/mol' },
                { name: 'Hp', label: 'Produkt-Enthalpie H_P', min: 0, max: 1000, step: 50, value: 250, unit: 'kJ/mol' },
              ],
              plot: 'Hp',
              result: { label: 'ΔH', unit: 'kJ/mol' },
              ask: 'Ziehe H_P unter H_E (exotherm, negativ) und über H_E (endotherm, positiv).',
            },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Edukte haben $H_E = 450\\,\\text{kJ/mol}$, Produkte $H_P = 180\\,\\text{kJ/mol}$. Berechne $\\Delta H = H_P - H_E$ (mit Vorzeichen, in kJ/mol).',
              answer: { type: 'number', value: '-270', tolerance: 0.5 },
              hints: ['Rechne `180 - 450`.'],
              steps: ['`180 − 450 = −270 kJ/mol` (exotherm!)'],
            },
            {
              type: 'calc',
              problem: 'Die Verbrennung von Ethanol liefert $\\Delta H = -1\\,360\\,\\text{kJ/mol}$. Wie viel Kilojoule (`kJ`, als positive Zahl) werden bei `0,5 mol` Ethanol frei?',
              answer: { type: 'number', value: '680', tolerance: 1 },
              hints: ['`0,5 · 1360`'],
              steps: ['`0,5 · 1.360 kJ = 680 kJ`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die Vorgänge als exotherm oder endotherm ein.',
              groups: ['Exotherm (ΔH < 0, gibt Energie ab)', 'Endotherm (ΔH > 0, braucht Energie)'],
              items: [
                { text: 'Holz verbrennt im Lagerfeuer', group: 0 },
                { text: 'Pflanzen bauen per Fotosynthese mit Sonnenlicht Glucose auf', group: 1 },
                { text: 'Wasser wird per Elektrolyse in H₂ und O₂ gespalten', group: 1 },
                { text: 'Knallgas (H₂ + O₂) reagiert heftig zu Wasser', group: 0 },
              ],
              hints: ['Verbrennung & Knallgas geben Wärme ab; Fotosynthese & Elektrolyse speichern Licht/Strom in Stoffen.'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Gesetzmäßigkeiten zur Reaktionsenthalpie.',
              text: 'Um chemische Bindungen zu spalten, muss Energie {{1}} werden. Nach dem Satz von {{2}} hängt die Reaktionsenthalpie $\\Delta H$ nur von Anfangs- und Endzustand ab, nicht vom Weg.',
              gaps: [['zugeführt', 'aufgewendet', 'hineingesteckt'], ['Hess']],
              distractors: ['freigesetzt', 'Ohm'],
              hints: ['Bindungen brechen kostet Kraft; berühmter Thermochemie-Satz nach Germain Henri …'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in dieser Interpretation eines Energiediagramms.',
              steps: [
                'Für das Entzünden von Erdgas braucht man einen Zündfunken (Aktivierungsenergie E_A).',
                'Danach brennt die Flamme hell und heizt den Kochtopf stark auf.',
                'Weil anfangs ein Zündfunke nötig war, ist die Verbrennung von Erdgas eine endotherme Reaktion.',
              ],
              errorIndex: 2,
              fixes: [
                'Die **Aktivierungsenergie $E_A$** ist nur die Starthürde — weil insgesamt viel mehr Energie frei wird als hineingesteckt wurde ($\\Delta H < 0$), ist die Verbrennung klar **exotherm**!',
                'Erdgas hat gar keine Aktivierungsenergie.',
                'Exotherme Reaktionen kühlen den Topf ab.',
              ],
              correctFix: 0,
              hints: ['Verwechsle nicht die Starthürde $E_A$ mit der Gesamtbilanz $\\Delta H$!'],
            },
          ],
        }),
      },
      {
        id: 'schm-l7',
        title: 'Kohlenstoff-Chemie: Alkane, Alkohole & funktionelle Gruppen',
        goal: 'Homologe Reihe der Alkane, Isomerie sowie Alkohole, Carbonsäuren und Ester sicher erkennen.',
        set: makeSet('schm-l7-set', now, {
          kind: 'general',
          topic: 'Organische Chemie & funktionelle Gruppen',
          intro: 'Warum bildet gerade das eine Element Kohlenstoff Millionen von Stoffen — von Kraftstoffen über Ethanol bis zu Aromen und DNA?',
          style: 'classic',
          bites: [
            {
              title: 'Vierbindiger Kohlenstoff & die homologe Reihe der Alkane',
              text: 'Kohlenstoff steht in der 4. Hauptgruppe und bildet deshalb immer exakt **4 kovalente Bindungen** — auch zu anderen Kohlenstoffatomen in langen Ketten oder Ringen! Die einfachsten Kohlenwasserstoffe mit lauter C–C-Einfachbindungen heißen **Alkane** und folgen der Summenformel $\\text{C}_n\\text{H}_{2n+2}$: **Methan** ($\\text{CH}_4$), **Ethan** ($\\text{C}_2\\text{H}_6$), **Propan** ($\\text{C}_3\\text{H}_8$), **Butan** ($\\text{C}_4\\text{H}_{10}$). Je länger die Kette, desto stärker die Anziehungskräfte (Van-der-Waals) und desto höher der **Siedepunkt**.',
              analogy: 'Wie Klettverschlüsse: Kurze Streifen (Methan) lösen sich sofort als Gas; lange Streifen (Kerzenwachs mit 25+ C-Atomen) kleben fest als Feststoff zusammen.',
              takeaway: 'Alkane: $\\text{C}_n\\text{H}_{2n+2}$ (nur Einfachbindungen); längere Kette = höherer Siedepunkt.',
              check: {
                type: 'choice',
                q: 'Pentan ist das Alkan mit $n = 5$ Kohlenstoffatomen. Wie lautet seine Summenformel nach $\\text{C}_n\\text{H}_{2n+2}$?',
                options: ['C₅H₁₀', 'C₅H₁₂', 'C₅H₁₄'],
                correct: 1,
                why: '`$2 \\cdot 5 + 2 = 12$` → `$\\text{C}_5\\text{H}_{12}$`.',
              },
            },
            {
              title: 'Mehrfachbindungen (Alkene) & Strukturisomerie',
              text: 'Besitzt ein Kohlenwasserstoff mindestens eine **C=C-Doppelbindung**, gehört er zu den ungesättigten **Alkenen** ($\\text{C}_n\\text{H}_{2n}$, z. B. Ethen $\\text{C}_2\\text{H}_4$, Grundstoff für Polyethylen-Kunststoff); mit Dreifachbindung zu den **Alkinen**. Spannend ab 4 C-Atomen: **Isomere** haben exakt dieselbe Summenformel (z. B. $\\text{C}_4\\text{H}_{10}$), aber eine andere Verknüpfung (gerades *n-Butan* vs. verzweigtes *Isobutan*) — und dadurch messbar verschiedene Siedepunkte!',
              pitfall: 'Zähle an jedem C-Atom in einer Strukturformel immer die Bindungsstriche nach: Es müssen bei neutralen organischen Molekülen stets genau **4** sein!',
              takeaway: 'Alkan (–), Alken (=), Alkin (≡); Isomere = gleiche Summenformel, andere Struktur.',
              check: {
                type: 'tf',
                statement: 'Isomere sind verschiedene Moleküle mit exakt derselben Summenformel, aber unterschiedlichem räumlichen bzw. strukturellem Aufbau.',
                answer: true,
                why: 'Genau — wie verschiedene Bauwerke aus exakt demselben Satz Lego-Steinen.',
              },
            },
            {
              title: 'Funktionelle Gruppen: Alkohole, Carbonsäuren & Ester',
              text: 'Reine Alkane sind unpolar und wasserunlöslich. Erst **funktionelle Gruppen** geben organischen Molekülen ihren chemischen Charakter: Die **Hydroxylgruppe ($-\\text{OH}$)** macht Moleküle zu **Alkoholen** (z. B. Ethanol $\\text{C}_2\\text{H}_5\\text{OH}$) — dank Wasserstoffbrücken mischt sich Ethanol beliebig mit Wasser! Die **Carboxylgruppe ($-\\text{COOH}$)** kennzeichnet organische **Carbonsäuren** (z. B. Essigsäure $\\text{CH}_3\\text{COOH}$). Reagieren Carbonsäure und Alkohol unter Wasserabspaltung, entstehen fruchtig riechende **Ester** (Aromastoffe in Äpfeln und Bananen).',
              analogy: 'Die Kohlenstoffkette ist das neutrale Fahrgestell; die funktionelle Gruppe ist der Aufsatz (Kran, Feuerwehrleiter oder Kipper), der festlegt, was das Molekül kann.',
              takeaway: '$-\\text{OH}$ = Alkohol · $-\\text{COOH}$ = Carbonsäure · Säure + Alkohol → Ester + Wasser.',
              check: {
                type: 'choice',
                q: 'Welche funktionelle Gruppe sorgt dafür, dass Ethanol ($\\text{C}_2\\text{H}_5\\text{OH}$) Wasserstoffbrücken bildet und sich gut in Wasser löst?',
                options: [
                  'Die polare Hydroxylgruppe (−OH)',
                  'Eine C=C-Doppelbindung',
                  'Die reine Kohlenstoffkette ohne Sauerstoff',
                ],
                correct: 0,
                why: 'Die polare $-\\text{OH}$-Gruppe ermöglicht Wasserstoffbrücken zu Wassermolekülen — ganz anders als das unpolare Alkan Ethan.',
              },
            },
          ],
          figures: [
            {
              caption: 'Vergleich dreier zentraler Stoffklassen der organischen Chemie anhand ihrer funktionellen Gruppe.',
              diagram: {
                type: 'compare',
                title: 'Organische Stoffklassen im Vergleich',
                columns: [
                  { title: 'Alkane (C_n H_{2n+2})', items: ['Keine funktionelle Gruppe', 'Unpolar, wasserunlöslich', 'Bsp.: Methan, Propan, Benzin'] },
                  { title: 'Alkohole (−OH)', items: ['Hydroxylgruppe (−OH)', 'Bilden Wasserstoffbrücken', 'Bsp.: Ethanol (C₂H₅OH)'] },
                  { title: 'Carbonsäuren (−COOH)', items: ['Carboxylgruppe (−COOH)', 'Geben H⁺ ab (sauer)', 'Bsp.: Essigsäure (CH₃COOH)'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Bestimme für Hexan (6 C-Atome, Alkan) die Summenformel und erkläre, warum Ethanol ($M = 46\\,\\text{g/mol}$) erst bei $78\\,^\\circ\\text{C}$ siedet, Propan ($M = 44\\,\\text{g/mol}$) aber schon bei $-42\\,^\\circ\\text{C}$.',
            steps: [
              'Hexan in $\\text{C}_n\\text{H}_{2n+2}$: $n = 6 \\Rightarrow 2 \\cdot 6 + 2 = 14 \\Rightarrow \\text{C}_6\\text{H}_{14}$',
              'Ethanol besitzt eine polare **$-\\text{OH}$-Gruppe** und bildet starke Wasserstoffbrücken; das unpolare Propan hält nur über schwache Van-der-Waals-Kräfte zusammen.',
            ],
            answer: 'Hexan = `C₆H₁₄`; die `−OH`-Gruppe erhöht den Siedepunkt von Ethanol um rund `120 °C`!',
          },
          labs: [
            { type: 'model3d', modelId: 'molecules', variantId: 'ethanol', ask: 'Drehe Ethanol (C₂H₅OH) im 3D-Betrachter und vergleiche es direkt mit dem unpolaren Methan (CH₄)!' },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Octan ist ein Alkan mit $n = 8$ Kohlenstoffatomen (bekannt aus der Oktanzahl im Benzin). Wie viele **Wasserstoffatome (H)** hat ein Octan-Molekül?',
              answer: { type: 'number', value: '18', tolerance: 0 },
              hints: ['Nutze $\\text{C}_n\\text{H}_{2n+2}$ mit $n = 8$.'],
              steps: ['`2 · 8 + 2 = 18` → `C₈H₁₈`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die organischen Verbindungen ihrer Stoffklasse zu.',
              groups: ['Alkan (nur C & H, einfach)', 'Alkohol (−OH)', 'Carbonsäure (−COOH)'],
              items: [
                { text: 'Propan (C₃H₈)', group: 0 },
                { text: 'Ethanol (C₂H₅OH)', group: 1 },
                { text: 'Essigsäure (CH₃COOH)', group: 2 },
                { text: 'Methanol (CH₃OH)', group: 1 },
              ],
              hints: ['Achte auf die Endung am Molekül: nur C/H vs. −OH vs. −COOH.'],
            },
            {
              type: 'order',
              prompt: 'Ordne diese vier Alkane nach **steigendem Siedepunkt** (vom niedrigsten bis zum höchsten).',
              items: [
                'Methan (CH₄, 1 C-Atom)',
                'Ethan (C₂H₆, 2 C-Atome)',
                'Propan (C₃H₈, 3 C-Atome)',
                'Butan (C₄H₁₀, 4 C-Atome)',
              ],
              hints: ['Je länger die Kohlenstoffkette, desto stärker die Van-der-Waals-Kräfte und desto höher der Siedepunkt.'],
            },
            makeLabelTask(
              'Ordne die Bausteine der Veresterung (Synthese von Fruchtaromen) richtig zu.',
              {
                type: 'flow',
                title: 'Veresterung in der organischen Chemie',
                steps: ['Carbonsäure (−COOH)', '+ Alkohol (−OH)', 'Wasserabspaltung (H₂O)', '= Ester (Aromastoff)'],
              },
              [0, 1, 2, 3],
              ['Aus Säure und Alkohol entsteht unter Abspaltung von Wasser ein Ester.'],
              'Die Veresterung ist eine klassische Gleichgewichtsreaktion der organischen Chemie.',
            ),
            {
              type: 'spotError',
              prompt: 'Finde den Strukturfehler in dieser organischen Formel.',
              steps: [
                'Ein Schüler zeichnet ein Molekül mit einer C=C-Doppelbindung in der Mitte.',
                'An jedes der beiden Kohlenstoffatome zeichnet er zusätzlich drei Wasserstoffatome (H₃C=CH₃).',
                'Er nennt das Molekül „Ethen“.',
              ],
              errorIndex: 1,
              fixes: [
                'Kohlenstoff ist stets **4-bindig** — mit einer Doppelbindung (2 Striche) hat jedes C-Atom nur noch Platz für **2** H-Atome (`H₂C=CH₂`, also $\\text{C}_2\\text{H}_4$, nicht 5 Bindungen)!',
                'Kohlenstoff bildet maximal 2 Bindungen.',
                'Ethen enthält ein Sauerstoffatom.',
              ],
              correctFix: 0,
              hints: ['Zähle die Bindungsstriche pro C-Atom in `H₃C=CH₃`: `3 + 2 = 5`!'],
            },
          ],
        }),
      },
    ],
    test: makeSet('schm-s3-test', now, {
      kind: 'general',
      topic: 'Stufentest: Gleichgewicht, Energie & Organik',
      intro: 'Prüfe RGT-Regel, Katalyse, Le Chatelier, Reaktionsenthalpie und organische Stoffklassen.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Wie viele Wasserstoffatome besitzt das Alkan Heptan ($n = 7$ C-Atome)?',
          answer: { type: 'number', value: '16', tolerance: 0 },
          hints: ['`$2 \\cdot n + 2$`'],
          steps: ['`2 · 7 + 2 = 16` (`C₇H₁₆`)'],
        },
        {
          type: 'calc',
          problem: 'Edukte haben $H_E = 300\\,\\text{kJ/mol}$, Produkte $H_P = 420\\,\\text{kJ/mol}$. Wie groß ist $\\Delta H$ in kJ/mol?',
          answer: { type: 'number', value: '120', tolerance: 0.5 },
          hints: ['`$\\Delta H = H_P - H_E$`'],
          steps: ['`420 − 300 = +120 kJ/mol` (endotherm)'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Katalysatoren und chemischem Gleichgewicht stimmen?',
          options: [
            'Ein Katalysator senkt die Aktivierungsenergie E_A',
            'Im Gleichgewicht laufen Hin- und Rückreaktion gleich schnell ab',
            'Druckerhöhung verschiebt Gasgleichgewichte zur Seite mit weniger Gasmolekülen',
            'Ein Katalysator erhöht die Gleichgewichtsausbeute dauerhaft',
          ],
          correct: [0, 1, 2],
          hints: ['Katalysatoren ändern nur das Tempo, nie die Gleichgewichtslage!'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die Fachbegriffe zu Thermochemie und Organik.',
          text: 'Reaktionen, die Wärme an die Umgebung abgeben ($\\Delta H < 0$), heißen {{1}}. Organische Verbindungen mit der funktionellen Gruppe $-\\text{OH}$ heißen {{2}}.',
          gaps: [['exotherm', 'exotherme'], ['Alkohole']],
          distractors: ['endotherm', 'Alkane'],
          hints: ['Wärme nach außen = ex…; Ethanol gehört zu den …'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Begründung zu Isomeren.',
          steps: [
            'n-Butan und Isobutan haben beide exakt die Summenformel C₄H₁₀.',
            'n-Butan ist eine unverzweigte Kette, Isobutan ist verzweigt.',
            'Weil ihre Summenformel identisch ist, müssen beide exakt denselben Siedepunkt haben.',
          ],
          errorIndex: 2,
          fixes: [
            'Die verzweigte Form hat eine kleinere Kontaktfläche (schwächere Van-der-Waals-Kräfte) und deshalb einen **niedrigeren Siedepunkt** — Isomere haben unterschiedliche physikalische Eigenschaften!',
            'Isobutan hat die Formel C₄H₈.',
            'Verzweigte Alkane sind automatisch Alkohole.',
          ],
          correctFix: 0,
          hints: ['Hängt der Siedepunkt nur von der Summenformel oder auch von der Molekülform ab?'],
        },
      ],
    }),
    challenge: {
      id: 'ch-chemistry-thermo',
      tool: 'math',
      mode: 'mission',
      domain: 'chemistry',
      title: 'Praxis-Mission: Gleichgewicht, Thermochemie & Organik-Check',
      goal: 'Steuere eine chemische Synthese nach Le Chatelier, prüfe Reaktionsenthalpie und kontrolliere organische Strukturen.',
      instructions: 'Löse die drei Chemie-Praxisfälle aus Synthese, Energetik und Organik und hake danach deine Labor-Sicherheitsprüfung ab.',
      linkTab: 'calc',
      questions: [
        {
          prompt: 'Bei der exothermen Ammoniak-Synthese $\\text{N}_2(g) + 3\\,\\text{H}_2(g) \\rightleftharpoons 2\\,\\text{NH}_3(g)$ ($\\Delta H < 0$) willst du die Gleichgewichts-Ausbeute an $\\text{NH}_3$ erhöhen. Welche Änderung wirkt nach Le Chatelier günstig?',
          options: [
            'Druck erhöhen (4 mol Gas → 2 mol Gas) und Temperatur moderat senken',
            'Einen Katalysator zugeben, damit sich die Gleichgewichtslage stark nach rechts verschiebt',
            'Druck senken und laufend Ammoniak zuführen',
          ],
          correct: 0,
          explain: 'Hoher Druck begünstigt die volumenärmere Produktseite (4 → 2 Gasmoleküle), Kühlung die exotherme Hinreaktion. Ein Katalysator beschleunigt nur das Erreichen des Gleichgewichts, verschiebt es aber nie!',
        },
        {
          prompt: 'Wie viele Wasserstoffatome enthält das unverzweigte Alkan **Octan** ($n = 8$ Kohlenstoffatome, Summenformel $\\text{C}_n\\text{H}_{2n+2}$)?',
          answer: '18',
          tolerance: 0,
          unit: 'H-Atome',
          explain: 'Für gesättigte Alkane gilt $2n + 2 = 2 \\cdot 8 + 2 = 18$, also $\\text{C}_8\\text{H}_{18}$.',
        },
        {
          prompt: 'Bei einer Reaktion besitzen die Edukte $H_E = 450\\,\\text{kJ/mol}$ und die Produkte $H_P = 310\\,\\text{kJ/mol}$. Wie lautet $\\Delta H = H_P - H_E$ und um welchen Reaktionstyp handelt es sich?',
          options: [
            'ΔH = −140 kJ/mol → exotherm (gibt Wärme an die Umgebung ab)',
            'ΔH = +140 kJ/mol → endotherm (nimmt Wärme auf)',
            'ΔH = −760 kJ/mol → thermoneutral',
          ],
          correct: 0,
          explain: '$\\Delta H = H_P - H_E = 310 - 450 = -140\\,\\text{kJ/mol}$. Negatives $\\Delta H$ bedeutet: Produkte sind energieärmer, die Differenz wird als Wärme frei (exotherm).',
        },
      ],
      checklist: [
        'Stöchiometrie & Atombilanz auf Edukt- und Produktseite vollständig ausgeglichen',
        'Vorzeichen von $\\Delta H$ ($< 0$ exotherm, $> 0$ endotherm) und Katalysator-Rolle sauber getrennt',
        'Vierbindigkeit des Kohlenstoffs und funktionelle Gruppen ($-\\text{OH}$, $-\\text{COOH}$) in der Struktur geprüft',
      ],
    },
  };

  return {
    id: 'starter-chemistry',
    starterVersion: STARTER_VERSION,
    topic: 'Chemie: Atome, Bindungen, Reaktionen & Organik',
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
      approach: 'In 3 Stufen mit 9 Lektionen erarbeitest du Atombau, Periodensystem & Bindungen, Gleichungen, pH & Redox sowie Gleichgewicht, Enthalpie & Organische Chemie — mit 3D-Molekülen und Chemie-Labor komplett offline.',
      duration: 'ca. 2–3 Stunden',
    },
    stages: [s1, s2, s3],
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
    name: 'Stufe 1: Zelle, DNA & Proteinbiosynthese',
    goal: 'Eukaryotische Zelle, Membrantransport, DNA-Replikation, Mitose/Meiose und Proteinbiosynthese sicher beherrschen.',
    sheet: `# Biologie Stufe 1 – Spickzettel

- **Eukaryotische Zelle:** **Zellkern** (DNA) · **Mitochondrien** (Kraftwerke: **ATP**) · **Ribosomen** (Protein-Fabriken) · **Zellmembran** (semipermeabel: Diffusion & Osmose ohne Energie, aktiver Transport mit ATP)
- **DNA & Replikation:** **A ↔ T** (2 H-Brücken) · **G ↔ C** (3 H-Brücken) · **semikonservativ** (jeder neue Doppelstrang enthält 1 alten + 1 neuen Strang)
- **RNA vs. DNA:** RNA hat **Ribose**, **Uracil (U)** statt Thymin (T) und ist meist einzelsträngig
- **Mitose vs. Meiose:** **Mitose (PMAT)** → 2 genetisch identische diploide Körperzellen ($2n = 46$) · **Meiose** → 4 genetisch verschiedene haploide Keimzellen ($n = 23$)
- **Proteinbiosynthese:** **Transkription** (Kern: DNA → mRNA) → **Translation** (Ribosom: 1 Codon = 3 Basen → tRNA liefert Aminosäure)`,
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
            {
              title: 'Zellmembran: Diffusion, Osmose & aktiver Transport',
              text: 'Die **Zellmembran** (eine Doppelschicht aus Fettmolekülen mit Protein-Kanälen) ist **semipermeabel** (halbdurchlässig): Kleine unpolare Stoffe wie Sauerstoff strömen per **Diffusion** ganz ohne Energie von hoher zu niedriger Konzentration. Wandert **Wasser** durch eine semipermeable Membran zur Seite mit höherer Salz- oder Zuckerkonzentration, heißt das **Osmose**. Muss die Zelle dagegen Stoffe *gegen* das Gefälle pumpen, nutzt sie **aktiven Transport** und verbraucht dafür **ATP**.',
              analogy: 'Diffusion ist wie ein Tropfen Tinte im Wasserglas, der sich von selbst verteilt; aktiver Transport ist wie Wasser bergauf pumpen — dafür braucht die Pumpe Strom (ATP).',
              takeaway: 'Passiv (Diffusion & Osmose) folgt dem Gefälle ohne ATP; aktiver Transport arbeitet gegen das Gefälle mit ATP.',
              check: {
                type: 'choice',
                q: 'Was beschreibt den Vorgang der **Osmose** genau?',
                options: [
                  'Wasser wandert durch eine semipermeable Membran Richtung höherer Konzentration gelöster Teilchen',
                  'Proteine werden unter ATP-Verbrauch im Zellkern zerkleinert',
                  'Salzkristalle fliegen frei durch die Luft',
                ],
                correct: 0,
                why: 'Bei der Osmose gleicht Wasser Konzentrationsunterschiede aus, wenn die gelösten Teilchen selbst nicht durch die Membran passen.',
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
            {
              type: 'cloze',
              prompt: 'Vervollständige die Transportmechanismen an der Zellmembran.',
              text: 'Die Wanderung von Wasser durch eine halbdurchlässige Membran zum Konzentrationsausgleich nennt man {{1}}. Muss ein Stoff gegen sein Konzentrationsgefälle gepumpt werden, verbraucht dieser aktive Transport {{2}}.',
              gaps: [['Osmose'], ['ATP', 'Energie']],
              distractors: ['Mitose', 'DNA'],
              hints: ['Spezialfall der Diffusion für Wasser; universelle Energiewährung der Zelle.'],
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
            {
              title: 'Semikonservative DNA-Replikation vor der Zellteilung',
              text: 'Bevor sich eine Zelle teilt, muss sie ihr gesamtes Erbgut exakt verdoppeln (**DNA-Replikation**). Das Enzym **Helicase** trennt die Wasserstoffbrücken der Doppelhelix wie ein Reißverschluss auf. Danach baut die **DNA-Polymerase** an jeden freigelegten Einzelstrang die exakt passenden komplementären Basen an. So entstehen zwei identische Doppelhelices, von denen jede aus einem **alten** und einem **neu synthetisierten** Strang besteht — dieses Prinzip nennt man **semikonservativ** (halb-erhaltend).',
              analogy: 'Wie ein Buch, das du in Vorder- und Rückseite trennst und zu jeder Hälfte die genau fehlende Hälfte neu druckst — am Ende hast du zwei identische Bücher, je halb alt und halb neu.',
              takeaway: 'Helicase öffnet, DNA-Polymerase ergänzt komplementär → 2 identische Doppelhelices (semikonservativ).',
              check: {
                type: 'choice',
                q: 'Warum nennt man die DNA-Replikation **semikonservativ**?',
                options: [
                  'Jede neue Doppelhelix besteht aus einem alten Originalstrang und einem neu gebildeten Gegenstrang',
                  'Die Hälfte aller Gene wird bei jeder Teilung gelöscht',
                  'Nur die Basen A und T werden kopiert',
                ],
                correct: 0,
                why: 'Semi = halb, konservativ = erhaltend: Je ein Strang des ursprünglichen Moleküls bleibt als Vorlage erhalten.',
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
            {
              type: 'order',
              prompt: 'Bringe die Schritte der semikonservativen DNA-Replikation in die richtige Reihenfolge.',
              items: [
                'Die Helicase trennt die Wasserstoffbrücken zwischen den beiden DNA-Strängen',
                'Beide Einzelstränge liegen als Vorlage (Matrize) frei',
                'Die DNA-Polymerase baut komplementäre Basen (A↔T, G↔C) an beide Stränge an',
                'Zwei identische Doppelhelices aus je 1 altem und 1 neuem Strang sind fertig',
              ],
              hints: ['Erst öffnen (Helicase), dann Vorlage freilegen, dann kopieren (Polymerase), dann zwei Doppelstränge.'],
            },
          ],
        }),
      },
      {
        id: 'sbio-l1c',
        title: 'Mitose, Meiose & Proteinbiosynthese',
        goal: 'Körperzellteilung (Mitose), Keimzellbildung (Meiose) und die Übersetzung von DNA-Codons in Proteine verstehen.',
        set: makeSet('sbio-l1c-set', now, {
          kind: 'general',
          topic: 'Zellteilung & Proteinbiosynthese',
          intro: 'Wie wird aus einer befruchteten Eizelle ein Mensch mit Billionen Zellen — und wie übersetzt jede Zelle den 4-Buchstaben-Code in lebenswichtige Proteine?',
          style: 'classic',
          bites: [
            {
              title: 'Mitose: Exaktes Kopieren von Körperzellen (PMAT)',
              text: 'Für Wachstum und Wundheilung teilen sich Körperzellen per **Mitose**: Aus einer **diploiden** Mutterzelle (beim Menschen `2n = 46` Chromosomen) entstehen **zwei genetisch exakt identische diploide Tochterzellen**! Die vier Phasen merkst du dir mit **PMAT**: **P**rophase (Chromosomen kondensieren), **M**etaphase (ordnen sich in der Zellmitte an), **A**naphase (Schwesterchromatiden werden zu den Polen gezogen), **T**elophase (zwei neue Zellkerne bilden sich).',
              analogy: 'Wie ein präziser Fotokopierer für Haut- und Muskelzellen: Beide Kopien erhalten exakt denselben 46-seitigen Bauplan.',
              takeaway: 'Mitose (PMAT) = 1 diploide Zelle → 2 genetisch identische diploide Körperzellen.',
              check: {
                type: 'choice',
                q: 'In welcher Mitose-Phase ordnen sich alle Chromosomen ordentlich in der **Mitte** der Zelle (Äquatorialebene) an?',
                options: ['Prophase', 'Metaphase', 'Telophase'],
                correct: 1,
                why: 'Eselsbrücke: **M**etaphase = **M**itte!',
              },
            },
            {
              title: 'Meiose: Halbierung für Ei- & Samenzellen',
              text: 'Würden Ei- und Samenzelle je 46 Chromosomen mitbringen, hätte das Kind plötzlich 92! Deshalb halbiert die **Meiose** (Reifeteilung) in zwei aufeinanderfolgenden Teilungen den Chromosomensatz von diploid (`2n = 46`) auf **haploid (`n = 23`)**: Aus einer Ausgangszelle entstehen vier **genetisch unterschiedliche** Keimzellen (Gameten). Durch **Crossing-over** (Stückaustausch zwischen mütterlichem und väterlichem Chromosom) und zufällige Verteilung entsteht riesige genetische Vielfalt!',
              pitfall: 'Verwechsle nicht: **Mitose** erhält `46 → 46` (identisch); **Meiose** halbiert `46 → 23` (neu gemischt)!',
              takeaway: 'Meiose = 1 diploide Zelle → 4 genetisch verschiedene haploide Keimzellen (`23` Chromosomen).',
              check: {
                type: 'tf',
                statement: 'Eine menschliche Eizelle und eine Samenzelle enthalten nach der Meiose jeweils 23 Chromosomen (haploid), sodass bei der Befruchtung wieder 46 entstehen.',
                answer: true,
                why: 'Genau: `23 + 23 = 46` (diploide Zygote).',
              },
            },
            {
              title: 'Proteinbiosynthese: Transkription, Codons & Translation',
              text: 'Wie wird aus einem Gen ein fertiges Protein? In zwei klaren Schritten: **1. Transkription (im Zellkern):** Die RNA-Polymerase schreibt einen Gen-Abschnitt der DNA in eine bewegliche **mRNA** um (`U` statt `T`). **2. Translation (am Ribosom):** Das Ribosom liest die mRNA in Dreiergruppen — je **3 Basen** bilden ein **Codon (Basentriplett)**! Mit $4^3 = 64$ möglichen Codons lassen sich alle 20 Aminosäuren sowie Start- (`AUG`) und Stoppsignale eindeutig verschlüsseln. Kleine **tRNA**-Transporter liefern nacheinander die passende Aminosäure zur wachsenden Proteinkette.',
              analogy: 'DNA = kostbares Original-Kochbuch im Tresor (Kern); mRNA = abgeschriebener Rezeptzettel; Ribosom = Koch, der je 3 Code-Buchstaben (Codon) liest; tRNA = Küchenhelfer, die genau die richtige Zutat (Aminosäure) reichen.',
              takeaway: 'Transkription (DNA → mRNA im Kern) + Translation (mRNA → Protein am Ribosom, 3 Basen = 1 Aminosäure).',
              check: {
                type: 'choice',
                q: 'Wie viele aufeinanderfolgende mRNA-Basen bilden zusammen **ein Codon** (und codieren damit eine Aminosäure)?',
                options: ['2 Basen', '3 Basen (Triplett)', '4 Basen'],
                correct: 1,
                why: '2 Basen ergäben nur $4^2 = 16$ Kombinationen (zu wenig für 20 Aminosäuren); 3 Basen ergeben $4^3 = 64$ Codons!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die zwei Formen der Zellteilung im direkten Vergleich: Erhalt vs. Neubildung mit Vielfalt.',
              diagram: {
                type: 'compare',
                title: 'Mitose vs. Meiose',
                columns: [
                  { title: 'Mitose (Körperzellen)', items: ['1 Teilungsschritt (PMAT)', '2 genetisch identische Tochterzellen', 'Chromosomen bleiben diploid (46 → 46)', 'Zweck: Wachstum & Reparatur'] },
                  { title: 'Meiose (Keimzellen)', items: ['2 Teilungsschritte + Crossing-over', '4 genetisch verschiedene Tochterzellen', 'Chromosomen halbiert: haploid (46 → 23)', 'Zweck: Eizellen & Spermien'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Abschnitt eines mRNA-Strangs enthält **120 Basen** (ohne Stoppcodon). Wie viele Aminosäuren lang ist die daraus gebaute Proteinkette?',
            steps: [
              'Jeweils **3 Basen** bilden ein Codon für **1 Aminosäure**.',
              'Teilen: `120 / 3 = 40` Aminosäuren.',
            ],
            answer: 'Die Proteinkette besteht aus `40` Aminosäuren.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Mögliche Basencodes (4^k)',
              expr: '4 ^ k',
              vars: [
                { name: 'k', label: 'Basen pro Wort k', min: 1, max: 4, step: 1, value: 3, unit: 'Basen' },
              ],
              plot: 'k',
              result: { label: 'Mögliche Codes', unit: '' },
              ask: 'Prüfe k = 2 (nur 16 — zu wenig für 20 Aminosäuren!) gegen k = 3 (64 Tripletts).',
            },
            { type: 'model3d', modelId: 'dna', ask: 'Betrachte im 3D-DNA-Modell die Abfolge der Basenpaare, aus denen bei der Transkription die mRNA abgelesen wird.' },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Eine codierende mRNA-Sequenz besteht aus **90 Basen** (ohne Stoppcodon). Wie viele Aminosäuren verknüpft das Ribosom daraus?',
              answer: { type: 'number', value: '30', tolerance: 0 },
              hints: ['Teile die Basenzahl durch `3` (Triplett-Code).'],
              steps: ['`90 / 3 = 30 Aminosäuren`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jedes Merkmal richtig zu: Mitose oder Meiose?',
              groups: ['Mitose', 'Meiose'],
              items: [
                { text: 'Erzeugt 2 genetisch identische Haut- oder Muskelzellen', group: 0 },
                { text: 'Halbiert den Chromosomensatz von 46 auf 23', group: 1 },
                { text: 'Durchmischt mütterliche & väterliche Gene durch Crossing-over', group: 1 },
                { text: 'Verläuft über genau einen PMAT-Zyklus für Wachstum', group: 0 },
              ],
              hints: ['Identische Kopie = Mitose; Halbierung & genetische Vielfalt = Meiose.'],
            },
            {
              type: 'order',
              prompt: 'Bringe die vier klassischen Phasen der Mitose (PMAT) in die richtige zeitliche Reihenfolge.',
              items: [
                'Prophase: Chromosomen verdichten sich sichtbar',
                'Metaphase: Chromosomen ordnen sich in der Zellmitte an',
                'Anaphase: Chromatiden werden zu entgegengesetzten Polen gezogen',
                'Telophase: Zwei neue Zellkerne schnüren sich ab',
              ],
              hints: ['Denke an das Merkwort **PMAT** (Pro → Meta → Ana → Telo).'],
            },
            makeLabelTask(
              'Ordne die vier Stationen der Proteinbiosynthese (Zentrales Dogma) richtig zu.',
              {
                type: 'flow',
                title: 'Von der DNA zum fertigen Protein',
                steps: ['DNA-Gen im Zellkern', 'Transkription zu mRNA', 'Ribosom liest Codons', 'tRNA baut Proteinkette'],
              },
              [0, 1, 2, 3],
              ['Erst Abschrift im Kern (Transkription), dann Übersetzung am Ribosom (Translation).'],
              'Der Informationsfluss DNA → mRNA → Protein ist in allen Lebewesen universell.',
            ),
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in dieser Aussage zur Zellteilung.',
              steps: [
                'Du schneidest dich am Finger, und die Hautzellen am Wundrand beginnen sich rasch zu teilen.',
                'Dabei entstehen neue Hautzellen, die den fehlenden Bereich schließen.',
                'Diese Wundheilung erfolgt durch Meiose, damit jede neue Hautzelle einen haploiden Satz von 23 Chromosomen bekommt.',
              ],
              errorIndex: 2,
              fixes: [
                'Hautzellen sind Körperzellen und teilen sich per **Mitose**, damit jede neue Zelle wieder den vollen diploiden Satz von **46 Chromosomen** erhält!',
                'Hautzellen besitzen überhaupt keine Chromosomen.',
                'Bei der Wundheilung verdoppelt sich die Chromosomenzahl auf 92.',
              ],
              correctFix: 0,
              hints: ['Wo genau im Körper findet die Meiose ausschließlich statt?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sbio-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest: Zelle, DNA & Proteinbiosynthese',
      intro: 'Zeige, dass du Zellorganellen, Osmose, DNA-Replikation, Zellteilung und Codons sicher beherrschst.',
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
          type: 'calc',
          problem: 'Ein Protein besteht aus **50 Aminosäuren**. Wie viele codierende mRNA-Basen (ohne Stoppcodon) waren dafür mindestens nötig?',
          answer: { type: 'number', value: '150', tolerance: 0 },
          hints: ['Jede Aminosäure braucht ein Codon aus `3` Basen.'],
          steps: ['`50 · 3 = 150 Basen`'],
        },
        {
          type: 'classify',
          prompt: 'Sortiere die Aussagen zu DNA/Teilung bzw. Zellorganellen.',
          groups: ['DNA & Teilung', 'Zellorganell-Fakt'],
          items: [
            { text: 'Komplementäre Paarung G ↔ C', group: 0 },
            { text: 'Mitochondrien produzieren ATP', group: 1 },
            { text: 'Meiose halbiert den Chromosomensatz auf 23', group: 0 },
            { text: 'Ribosomen knüpfen Proteine', group: 1 },
          ],
          hints: ['Erbgut/Teilung vs. Zellfabrik.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die fehlenden Fachbegriffe.',
          text: 'Proteine werden an den {{1}} nach dem Bauplan der mRNA hergestellt; im Gegenstrang der DNA steht zu Cytosin immer {{2}}. Die Abschrift von DNA zu mRNA im Zellkern heißt {{3}}.',
          gaps: [['Ribosomen'], ['Guanin', 'G'], ['Transkription']],
          distractors: ['Mitochondrien', 'Adenin', 'Osmose'],
          hints: ['Protein-Montage; 3-Brücken-Partner von C; Abschrift (lat. transcribere).'],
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
    name: 'Stufe 2: Herz-Kreislauf, Gehirn & Nervensystem',
    goal: 'Blutfluss, Blutdruck, Gehirnareale, Synapsen, Aktionspotenzial und Reflexbögen durchdringen.',
    sheet: `# Biologie Stufe 2 – Spickzettel

- **Doppelkreislauf:** Rechts → Lungenarterie → **Lunge** (+$\\text{O}_2$) → Lungenvene → Links → **Aorta** → Körper · **Arterie** = weg vom Herzen, **Vene** = hin zum Herzen
- **Herzzyklus & Blut:** **Systole** (Anspannung/Auswurf, oberer Blutdruckwert ~120) · **Diastole** (Entspannung/Füllung, ~80) · **Hämoglobin** in roten Blutkörperchen bindet $\\text{O}_2$
- **Gehirn & Plastizität:** **Hippocampus** (Schlaf-Konsolidierung) · **Präfrontaler Kortex** (Fokus) · **Amygdala** (Stress/Gefahr) · **Kleinhirn** (Motorik) · häufiges Üben stärkt Synapsen
- **Neuron & Synapse:** Dendriten → Zellkörper → **Axon** (Myelinscheide beschleunigt!) · **Ruhepotenzial** $\\approx -70\\,\\text{mV}$ · **Aktionspotenzial** (Alles-oder-Nichts, Reizstärke = Frequenz!)
- **Synapse & Reflexbogen:** Elektrisches Signal → **Neurotransmitter** im synaptischen Spalt; Schutzreflex schaltet blitzschnell über das **Rückenmark**`,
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
            {
              title: 'Systole, Diastole & Sauerstofftransport per Hämoglobin',
              text: 'Jeder Herzschlag hat zwei Phasen: In der **Systole** zieht sich der Herzmuskel zusammen und presst Blut in die Arterien (oberer Blutdruckwert, normal ca. `120 mmHg`). In der **Diastole** entspannt er sich und saugt frisches Blut aus den Vorhöfen an (unterer Wert ca. `80 mmHg`), während die Herzklappen wie Rückschlagventile jeden Rückfluss sperren. Im Blut binden die **roten Blutkörperchen** (Erythrozyten) den Sauerstoff an ihr eisenhaltiges Protein **Hämoglobin**.',
              analogy: 'Systole = Fahrradpumpe herunterdrücken (Maximaldruck); Diastole = Griff hochziehen, damit neue Luft einströmt.',
              takeaway: 'Systole = Auswurf (oberer Blutdruck), Diastole = Füllung (unterer Wert); Hämoglobin bindet $\\text{O}_2$.',
              check: {
                type: 'choice',
                q: 'Was geschieht während der **Diastole** des Herzschlags?',
                options: [
                  'Die Herzkammern entspannen sich und füllen sich wieder mit Blut aus den Vorhöfen',
                  'Die Aorta drückt das Blut rückwärts in die linke Kammer',
                  'Das Herz schlägt 5 Minuten lang gar nicht',
                ],
                correct: 0,
                why: 'Diastole = Entspannungs- und Füllungsphase; Systole = Anspannungs- und Auswurfphase.',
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
            {
              type: 'cloze',
              prompt: 'Ergänze die Fachbegriffe zu Herzzyklus und Bluttransport.',
              text: 'Die Auswurfphase des Herzmuskels heißt {{1}}, die anschließende Entspannungs- und Füllungsphase {{2}}. Sauerstoff wird in den roten Blutkörperchen an den eisenhaltigen Farbstoff {{3}} gebunden.',
              gaps: [['Systole'], ['Diastole'], ['Hämoglobin']],
              distractors: ['Mitose', 'Insulin'],
              hints: ['Oberer vs. unterer Blutdruckwert; rotes Sauerstoff-Transportprotein.'],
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
            {
              title: 'Synaptische Plastizität: Üben baut Datenautobahnen',
              text: 'Unser Gehirn ist zeitlebens formbar (**Neuroplastizität**). Wenn zwei Nervenzellen beim Lernen und aktiven Abrufen immer wieder gemeinsam aktiv sind, verstärkt sich ihre Verbindungsstelle (**Synapse**) dauerhaft — man nennt das **Langzeitpotenzierung** („Was zusammen feuert, vernetzt sich“). Gleichzeitig umwickeln Helferzellen viel genutzte Nervenfasern dicker mit **Myelin**, sodass Signale blitzschnell und fast mühelos laufen.',
              analogy: 'Wie ein Trampelpfad durch hohes Gras: Beim ersten Mal ist es mühsam; nach zehnmaligem Gehen (Wiederholen) entsteht ein breiter, schneller Weg.',
              takeaway: 'Aktives Wiederholen stärkt Synapsen physisch — ungenutzte Spuren baut das Gehirn dagegen wieder ab.',
              check: {
                type: 'choice',
                q: 'Was passiert auf zellulärer Ebene, wenn du eine Fähigkeit oder ein Konzept über mehrere Tage aktiv übst?',
                options: [
                  'Die beteiligten Synapsen werden stärker und die Signalübertragung schneller (synaptische Plastizität)',
                  'Die Anzahl der Großhirn-Lappen verdoppelt sich',
                  'Der Hippocampus wird dauerhaft abgeschaltet',
                ],
                correct: 0,
                why: 'Lernen verändert buchstäblich die Stärke und Vernetzung der Synapsen im Gehirn!',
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
            {
              type: 'cloze',
              prompt: 'Vervollständige die neurobiologischen Lerngrundlagen.',
              text: 'Die lebenslange Fähigkeit des Gehirns, Synapsen durch Üben zu verstärken und neu zu verschalten, heißt {{1}}. Bei akuter Prüfungsangst reagiert das Alarmzentrum, die {{2}}, besonders stark.',
              gaps: [['Neuroplastizität', 'Plastizität', 'synaptische Plastizität'], ['Amygdala']],
              distractors: ['Osmose', 'Aorta'],
              hints: ['Formbarkeit der Nervennetze; mandelförmiges Stress- und Emotionszentrum.'],
            },
          ],
        }),
      },
      {
        id: 'sbio-l2c',
        title: 'Nervenzellen, Synapsen & Reflexbogen',
        goal: 'Aufbau eines Neurons, Aktionspotenzial, chemische Synapsen und schnelle Schutzreflexe verstehen.',
        set: makeSet('sbio-l2c-set', now, {
          kind: 'general',
          topic: 'Neurobiologie: Neuron, Synapse & Reflex',
          intro: 'Wie schießt ein Signal in wenigen Millisekunden vom Finger ins Rückenmark — und warum ziehst du die Hand von einer heißen Platte weg, bevor du den Schmerz überhaupt merkst?',
          style: 'classic',
          bites: [
            {
              title: 'Aufbau eines Neurons & schnelle Myelin-Leitung',
              text: 'Eine Nervenzelle (**Neuron**) ist wie ein Einbahn-Kabel aufgebaut: Verzweigte **Dendriten** empfangen Signale, der **Zellkörper (Soma)** verrechnet sie, und das lange **Axon** leitet den elektrischen Impuls bis zu den Endknöpfchen weiter. Viele menschliche Axone tragen eine isolierende **Myelinscheide** mit kleinen Lücken (**Ranviersche Schnürringe**): Der Impuls „springt“ blitzschnell von Schnürring zu Schnürring (**saltatorische Erregungsleitung**, bis über `100 m/s`!).',
              analogy: 'Wie ein Expresszug, der statt an jeder Dorfhaltestelle nur noch an großen Bahnhöfen (Schnürringen) hält — enorm viel schneller und sparsamer.',
              takeaway: 'Dendriten (Empfang) → Soma (Verrechnung) → Axon mit Myelin (Express-Weiterleitung) → Endknöpfchen.',
              check: {
                type: 'choice',
                q: 'Welche Funktion hat die isolierende **Myelinscheide** rund um das Axon einer Nervenzelle?',
                options: [
                  'Sie ermöglicht sprunghafte (saltatorische) Leitung und macht Nervenimpulse drastisch schneller',
                  'Sie produziert rote Blutkörperchen im Axon',
                  'Sie bremst alle Signale auf 0 m/s ab',
                ],
                correct: 0,
                why: 'Durch die elektrische Isolation springt das Aktionspotenzial von Schnürring zu Schnürring — 10- bis 50-mal schneller als ohne Myelin!',
              },
            },
            {
              title: 'Ruhepotenzial, Aktionspotenzial & Alles-oder-Nichts',
              text: 'In Ruhe ist das Zellinnere eines Neurons gegenüber außen negativ geladen — das **Ruhepotenzial** liegt bei etwa **`−70 mV`** (Millivolt). Überschreitet ein Reiz am Axonhügel den Schwellenwert (ca. `−50 mV`), öffnen sich blitzartig Natriumkanäle: $\\text{Na}^+$-Ionen strömen ein, die Spannung schießt kurz auf **`+30 mV`** hoch (**Aktionspotenzial**) und fällt durch Kaliumausstrom wieder ab. Entscheidend: Nach dem **Alles-oder-Nichts-Prinzip** ist jedes Aktionspotenzial gleich hoch — ein stärkerer Reiz wird nicht durch höhere Spannung, sondern durch eine höhere **Impulsfrequenz** (mehr Impulse pro Sekunde) codiert!',
              pitfall: 'Starkes Drücken erzeugt kein „200-mV-Super-Signal“, sondern einfach viel mehr identische Aktionspotenziale kurz hintereinander!',
              takeaway: 'Ruhe `−70 mV`, Spitze `+30 mV`; Alles-oder-Nichts → Reizstärke steckt in der **Frequenz**.',
              check: {
                type: 'tf',
                statement: 'Ein besonders starker Druckreiz auf die Haut löst am Axon höhere Aktionspotenziale von +150 mV aus statt einer höheren Impulsfrequenz.',
                answer: false,
                why: 'Falsch! Nach dem Alles-oder-Nichts-Prinzip hat jedes Aktionspotenzial dieselbe Amplitude — Stärke wird über die **Frequenz** (Impulse/s) gemeldet.',
              },
            },
            {
              title: 'Chemische Synapse & Blitz-Reaktion im Reflexbogen',
              text: 'Zwischen zwei Nervenzellen (oder Nerv und Muskel) liegt ein winziger Spalt — die **chemische Synapse**. Trifft ein Aktionspotenzial am Endknöpfchen ein, strömen Calcium-Ionen ein und Bläschen (Vesikel) schütten chemische Botenstoffe (**Neurotransmitter**, z. B. Acetylcholin oder Dopamin) in den synaptischen Spalt aus. Sie docken an Rezeptoren der Nachbarzelle an und lösen dort das nächste Signal aus. Bei einem **Schutzreflex** (z. B. heiße Herdplatte) leitet ein sensorisches Neuron den Reiz direkt ins **Rückenmark**, das sofort den Muskel zurückzieht — noch bevor das Großhirn „Autsch!“ denkt!',
              analogy: 'Die Synapse ist wie eine Fähre über einen schmalen Fluss (Spalt): Am Ufer steigt der elektrische Impuls auf chemische Boote (Neurotransmitter) um.',
              takeaway: 'Synapse übersetzt elektrisch → chemisch (Neurotransmitter) → elektrisch; Reflexe laufen direkt über das Rückenmark.',
              check: {
                type: 'choice',
                q: 'Warum zieht deine Hand bei Berührung einer glühend heißen Platte zurück, noch **bevor** dir der Schmerz bewusst wird?',
                options: [
                  'Der Reflexbogen schaltet direkt über das Rückenmark auf den Muskel um — viel kürzer als der Umweg übers Großhirn',
                  'Wärme bewegt Muskeln ganz ohne Nervenzellen',
                  'Die Myelinscheide wandelt Hitze direkt in Blutdruck um',
                ],
                correct: 0,
                why: 'Die direkte Verschaltung im Rückenmark spart kostbare Millisekunden und verhindert schwere Verbrennungen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Signalübertragung an einer chemischen Synapse: Vesikel setzen Neurotransmitter in den synaptischen Spalt frei.',
              diagram: {
                type: 'preset',
                preset: 'synapse',
                title: 'Chemische Synapse im Detail',
              },
            },
          ],
          example: {
            problem: 'Ein myelinisiertes Axon leitet einen Impuls mit $v = 80\\,\\text{m/s}$ über eine Strecke von $s = 0{,}8\\,\\text{m}$ vom Fuß bis zum Rückenmark. Wie viele Millisekunden (`ms`) dauert das?',
            steps: [
              'Zeit in Sekunden: $t = s / v = 0{,}8\\,\\text{m} / 80\\,\\text{m/s} = 0{,}01\\,\\text{s}$',
              'In Millisekunden (`× 1000`): `0,01 · 1000 = 10 ms`',
            ],
            answer: 'Nur `10 ms` (eine Hundertstelsekunde!).',
          },
          labs: [
            {
              type: 'formula',
              title: 'Signallaufzeit im Axon (ms)',
              expr: '1000 * s / v',
              vars: [
                { name: 's', label: 'Nervenlänge s', min: 0.1, max: 2.0, step: 0.1, value: 0.8, unit: 'm' },
                { name: 'v', label: 'Leitgeschwindigkeit v', min: 2, max: 120, step: 2, value: 80, unit: 'm/s' },
              ],
              plot: 'v',
              result: { label: 'Laufzeit t', unit: 'ms' },
              ask: 'Vergleiche ein unmyelinisiertes Axon (v ≈ 2 m/s) mit einem myelinisierten Express-Axon (v ≈ 100 m/s)!',
            },
            { type: 'model3d', modelId: 'brain', ask: 'Sieh dir im 3D-Gehirnmodell an, wie Milliarden solcher Neuronen die großen Hirnareale verbinden.' },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Ein Nervenimpuls legt eine Strecke von $s = 1{,}2\\,\\text{m}$ mit einer Leitgeschwindigkeit von $v = 60\\,\\text{m/s}$ zurück. Wie viele **Millisekunden (`ms`)** braucht er?',
              answer: { type: 'number', value: '20', tolerance: 0.5 },
              hints: ['`t = (1,2 / 60) · 1000 ms`'],
              steps: ['`1,2 / 60 = 0,02 s = 20 ms`'],
            },
            {
              type: 'order',
              prompt: 'Bringe die Stationen eines Schutzreflexes (z. B. heiße Herdplatte) in die richtige Reihenfolge.',
              items: [
                'Sinnesrezeptor in der Haut registriert extreme Hitze',
                'Sensorisches Neuron leitet das Signal rasch zum Rückenmark',
                'Rückenmark schaltet direkt auf ein motorisches Neuron um',
                'Armmuskel zieht die Hand blitzschnell von der Platte weg',
              ],
              hints: ['Rezeptor → sensorisch → Rückenmark → motorisch/Muskel.'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die Begriffe der richtigen Phase der Signalübertragung zu.',
              groups: ['Elektrische Leitung am Axon', 'Chemische Übertragung an der Synapse'],
              items: [
                { text: 'Saltatorisches Springen über Ranviersche Schnürringe', group: 0 },
                { text: 'Freisetzung von Neurotransmittern aus Vesikeln', group: 1 },
                { text: 'Spannungssprung von −70 mV auf +30 mV (Aktionspotenzial)', group: 0 },
                { text: 'Andocken von Botenstoffen an Rezeptoren der Nachbarzelle', group: 1 },
              ],
              hints: ['Im Kabel (Axon) läuft Strom/Spannung; über den Spalt (Synapse) schwimmen chemische Botenstoffe.'],
            },
            makeLabelTask(
              'Ordne die vier Abschnitte auf dem Weg eines Signals durch ein Neuron richtig zu.',
              {
                type: 'flow',
                title: 'Signalweg durch eine Nervenzelle',
                steps: ['Dendriten (Empfang)', 'Zellkörper / Soma', 'Axon mit Myelinscheide', 'Synapse (Neurotransmitter)'],
              },
              [0, 1, 2, 3],
              ['Signale laufen streng in einer Richtung: Empfang → Verrechnung → Leitung → Übergabe.'],
              'Die chemische Synapse wirkt wie ein Einbahn-Ventil, sodass Impulse nicht rückwärts laufen.',
            ),
            {
              type: 'spotError',
              prompt: 'Finde den neurobiologischen Fehler in dieser Erklärung.',
              steps: [
                'In Ruhe herrscht im Inneren eines Neurons ein Ruhepotenzial von ca. −70 mV.',
                'Wird der Schwellenwert überschritten, entsteht ein Aktionspotenzial bis ca. +30 mV.',
                'Drückt jemand doppelt so fest auf meine Hand, steigt die Höhe jedes einzelnen Aktionspotenzials auf +60 mV an.',
              ],
              errorIndex: 2,
              fixes: [
                'Nach dem **Alles-oder-Nichts-Prinzip** bleibt die Höhe (+30 mV) immer gleich — stärkerer Druck erhöht stattdessen die **Frequenz** (Anzahl der Impulse pro Sekunde)!',
                'Bei stärkerem Druck sinkt die Spannung auf −140 mV.',
                'Druck wird nicht über Nervenzellen gemeldet.',
              ],
              correctFix: 0,
              hints: ['Wie codiert ein digitales Alles-oder-Nichts-System verschiedene Stärken?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sbio-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest: Herz, Gehirn & Nervensystem',
      intro: 'Teste Kreislauf-Anatomie, Gedächtnissysteme, Neuronen und Reflexbögen.',
      labs: [],
      tasks: [
        {
          type: 'multi',
          prompt: 'Welche Aussagen über Herz, Gehirn und Nervenzellen stimmen?',
          options: [
            'Die linke Herzkammer hat eine deutlich dickere Wand als die rechte',
            'Arterien führen Blut immer vom Herzen weg',
            'Myelinscheiden beschleunigen die Signalweiterleitung am Axon stark',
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
          type: 'calc',
          problem: 'Ein Nervenimpuls wandert $s = 0{,}9\\,\\text{m}$ mit $v = 90\\,\\text{m/s}$. Wie viele Millisekunden (`ms`) dauert die Übertragung?',
          answer: { type: 'number', value: '10', tolerance: 0.2 },
          hints: ['`(0,9 / 90) · 1000 ms`'],
          steps: ['`0,01 s = 10 ms`'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die Fachbegriffe.',
          text: 'Die größte Schlagader aus der linken Herzkammer heißt {{1}}. Für Bewegungsroutinen ist vor allem das {{2}} zuständig. Über den synaptischen Spalt übertragen chemische {{3}} das Signal.',
          gaps: [['Aorta'], ['Kleinhirn', 'Cerebellum'], ['Neurotransmitter', 'Botenstoffe']],
          distractors: ['Hippocampus', 'Lungenvene', 'Hämoglobin'],
          hints: ['Hauptschlagader; motorisches Koordinationszentrum; z. B. Acetylcholin oder Dopamin.'],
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

  const s3: Stage = {
    id: 'sbio-s3',
    name: 'Stufe 3: Immunsystem, Stoffwechsel & Genetik',
    goal: 'Immunabwehr und Impfungen, Fotosynthese vs. Zellatmung sowie Mendels Vererbungsregeln und Mutationen meistern.',
    sheet: `# Biologie Stufe 3 – Spickzettel

- **Immunsystem:** **Unspezifisch** (Haut, Schleimhäute, Makrophagen/Fresszellen — sofort) · **Spezifisch** (B-Zellen bilden **Antikörper**, T-Zellen, **Gedächtniszellen** — zielgenau über Antigene)
- **Impfung:** **Aktiv** (vorbeugend, eigene Antikörper + Gedächtniszellen, langfristig) · **Passiv** (fertige Antikörper, sofort wirksam, nur kurzzeitig) · **Antibiotika** wirken NUR gegen Bakterien, NICHT gegen Viren!
- **Fotosynthese (Chloroplast):** $6\\,\\text{CO}_2 + 6\\,\\text{H}_2\\text{O} + \\text{Licht} \\to \\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\,\\text{O}_2$
- **Zellatmung (Mitochondrium):** $\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\,\\text{O}_2 \\to 6\\,\\text{CO}_2 + 6\\,\\text{H}_2\\text{O} + \\text{ca. 32–38 ATP}$ · **Gärung (anaerob):** nur **2 ATP**!
- **Mendel & Mutationen:** **Genotyp** (\`AA\`, \`Aa\`, \`aa\`) vs. **Phänotyp** · 1. Regel (Uniformität: \`AA × aa\` → 100 % \`Aa\`) · 2. Regel (Spaltung: \`Aa × Aa\` → Genotyp \`1:2:1\`, Phänotyp \`3:1\`) · nur **Keimbahnmutationen** sind vererbbar`,
    lessons: [
      {
        id: 'sbio-l5',
        title: 'Immunsystem: Antikörper, Impfung & Abwehr',
        goal: 'Unspezifische und spezifische Immunabwehr, Antikörper, Gedächtniszellen und aktive vs. passive Impfung unterscheiden.',
        set: makeSet('sbio-l5-set', now, {
          kind: 'general',
          topic: 'Immunbiologie & Impfschutz',
          intro: 'Jeden Tag wehrt dein Körper Millionen Keime ab — erst mit schnellen Barrieren und Fresszellen, dann mit maßgeschneiderten Antikörpern und einem lebenslangen Gedächtnis.',
          style: 'classic',
          bites: [
            {
              title: 'Zwei Verteidigungslinien: Unspezifisch vs. Spezifisch',
              text: 'Die **angeborene (unspezifische) Abwehr** reagiert sofort gegen *jeden* Eindringling: Haut, Schleimhäute, Magensäure und **Fresszellen (Makrophagen)** bekämpfen Keime pauschal. Schaffen es Erreger dennoch hinein, startet die **erworbene (spezifische) Abwehr**: **T-Zellen** (Helfer- & Killerzellen) und **B-Zellen** erkennen einzigartige Oberflächenstrukturen des Erregers — seine **Antigene** — und greifen ihn gezielt an.',
              analogy: 'Unspezifische Abwehr = Stadtmauer und Streifenpolizei (hält jeden Störer sofort auf); spezifische Abwehr = Spezialeinheit mit genauem Fahndungsfoto (Antigen).',
              takeaway: 'Unspezifisch = schnell & pauschal (Haut, Makrophagen); spezifisch = etwas langsamer, aber maßgeschneidert (B- & T-Zellen).',
              check: {
                type: 'choice',
                q: 'Welche Zellen gehören zur **unspezifischen (angeborenen)** Erstabwehr und verschlingen fremde Eindringlinge sofort?',
                options: ['Fresszellen (Makrophagen)', 'Antikörper-Plasmazellen', 'Rote Blutkörperchen'],
                correct: 0,
                why: 'Makrophagen greifen sofort unspezifisch an und präsentieren Bruchstücke (Antigene) danach den T-Helferzellen!',
              },
            },
            {
              title: 'Antikörper nach Schlüssel-Schloss-Prinzip & Gedächtniszellen',
              text: 'Aktivierte B-Zellen reifen zu Plasmazellen heran und produzieren massenhaft Y-förmige **Antikörper**, die nach dem **Schlüssel-Schloss-Prinzip** exakt an die Antigene genau dieses einen Erregers binden, ihn verklumpen und für Fresszellen markieren. Nach der Infektion bleiben langlebige **Gedächtniszellen** im Blut: Kehrt derselbe Erreger Jahre später zurück, läuft die **Zweitreaktion** so rasch und stark ab, dass du gar nicht mehr krank wirst (**Immunität**)!',
              pitfall: 'Gegen **Viren** (z. B. Erkältung, Grippe) helfen **Antibiotika überhaupt nicht** — Antibiotika greifen gezielt Zellwände oder Stoffwechsel von **Bakterien** an!',
              takeaway: 'Antikörper passen exklusiv zum Antigen; Gedächtniszellen sorgen für schnelle Zweitantwort.',
              check: {
                type: 'tf',
                statement: 'Gedächtniszellen ermöglichen es dem Immunsystem, bei einer erneuten Infektion mit demselben Erreger viel schneller und mehr Antikörper zu bilden.',
                answer: true,
                why: 'Genau — die tagelange Suchphase der Erstinfektion entfällt fast vollständig!',
              },
            },
            {
              title: 'Aktive Schutzimpfung vs. Passive Heilimpfung',
              text: 'Bei einer **aktiven Impfung** (z. B. Tetanus-Vorsorge, Masern, mRNA-Impfstoff) bekommt das Immunsystem harmlose Erreger-Bestandteile oder den Bauplan eines Antigens präsentiert: Dein Körper bildet **selbst** Antikörper und **Gedächtniszellen** — der Schutz dauert etwa 1–2 Wochen bis zum Aufbau, hält aber Jahre bis lebenslang! Bei einer **passiven Impfung** (Notfall nach Biss oder Verletzung ohne Schutz) spritzt man sofort **fertige Antikörper**: Sie helfen augenblicklich, werden aber nach wenigen Wochen abgebaut und hinterlassen **keine** Gedächtniszellen.',
              analogy: 'Aktive Impfung = dem Körper selbst beibringen, wie man kocht (hält ewig); passive Impfung = sofort eine fertige Mahlzeit liefern (macht sofort satt, aber nur für kurze Zeit).',
              takeaway: 'Aktiv = vorbeugend, eigene Gedächtniszellen, langfristig; Passiv = akut, fertige Antikörper, kurzzeitig.',
              check: {
                type: 'choice',
                q: 'Welche Impfart verleiht nach einem Zecken- oder Tierbiss im akuten Notfall **sofortigen**, aber nur kurzzeitigen Schutz ohne eigene Gedächtniszellen?',
                options: ['Passive Impfung (fertige Antikörper)', 'Aktive Impfung', 'Antibiotika-Tablette'],
                correct: 0,
                why: 'Fertige Antikörper neutralisieren das Gift oder den Erreger sofort, werden aber nach Wochen abgebaut.',
              },
            },
          ],
          figures: [
            {
              caption: 'Aktive Schutzimpfung und passive Heilimpfung im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Aktive vs. Passive Immunisierung',
                columns: [
                  { title: 'Aktive Impfung (Vorsorge)', items: ['Gespritzt: abgeschwächte Erreger / Antigen / mRNA', 'Körper bildet eigene Antikörper', 'Bildet Gedächtniszellen ✓', 'Schutz: langfristig (Jahre)'] },
                  { title: 'Passive Impfung (Notfall)', items: ['Gespritzt: fertige Antikörper', 'Körper bleibt selbst passiv', 'Keine Gedächtniszellen ✗', 'Schutz: sofort, aber nur Wochen'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Patient hat eine klassische Virusgrippe (Influenza) und verlangt ein Antibiotikum. Warum lehnt die Ärztin das ab?',
            steps: [
              'Antibiotika zerstören bakterielle Zellwände oder Bakterien-Ribosomen.',
              'Viren haben keinen eigenen Stoffwechsel und keine Zellwand — Antibiotika wirken gegen sie zu 0 % und fördern bei unnötiger Einnahme nur gefährliche Resistenzen.',
            ],
            answer: 'Antibiotika nur gegen **Bakterien**, niemals gegen reine Virusinfekte!',
          },
          labs: [
            { type: 'model3d', modelId: 'cell', ask: 'Betrachte die Zellmembran im 3D-Zellmodell: Auf solchen Oberflächen sitzen Antigene, an denen Antikörper und T-Zellen Freund und Feind erkennen.' },
          ],
          tasks: [
            {
              type: 'classify',
              prompt: 'Ordne die Abwehrmechanismen der unspezifischen oder spezifischen Immunabwehr zu.',
              groups: ['Unspezifisch (angeboren)', 'Spezifisch (erworben)'],
              items: [
                { text: 'Säureschutzmantel der Haut & Magensäure', group: 0 },
                { text: 'Fresszellen (Makrophagen) greifen sofort pauschal an', group: 0 },
                { text: 'B-Plasmazellen produzieren passgenaue Antikörper', group: 1 },
                { text: 'Gedächtniszellen merken sich das Antigen jahrelang', group: 1 },
              ],
              hints: ['Barrieren & Fresszellen = unspezifisch; Antikörper, B-/T-Zellen & Gedächtnis = spezifisch.'],
            },
            {
              type: 'order',
              prompt: 'Bringe den Ablauf einer spezifischen Erst-Immunantwort in die richtige zeitliche Reihenfolge.',
              items: [
                'Erreger dringt ein und Makrophagen präsentieren sein Antigen',
                'T-Helferzellen erkennen das Antigen und aktivieren passende B-Zellen',
                'B-Plasmazellen schütten massenhaft passgenaue Antikörper aus',
                'Erreger wird verklumpt & beseitigt; Gedächtniszellen bleiben zurück',
              ],
              hints: ['Erst Antigen-Erkennung, dann Aktivierung, dann Antikörper, zuletzt Gedächtniszellen.'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über **aktive Impfungen** treffen zu?',
              options: [
                'Sie regen das Immunsystem an, eigene Antikörper herzustellen',
                'Sie erzeugen langlebige Gedächtniszellen für künftigen Kontakt',
                'Sie dienen vor allem der vorbeugenden Immunisierung',
                'Sie schützen immer sofort innerhalb von 5 Minuten ohne körpereigene Arbeit',
              ],
              correct: [0, 1, 2],
              hints: ['Sofortige Wirkung ohne Eigenarbeit ist das Kennzeichen der *passiven* Impfung!'],
            },
            {
              type: 'scenario',
              prompt: 'Zwei medizinische Situationen in der Hausarztpraxis — triff jeweils die immunologisch richtige Entscheidung!',
              start: 's_tetanus',
              nodes: [
                {
                  id: 's_tetanus',
                  text: 'Fall 1: Ein ungeimpfter Gärtner tritt tief in einen rostigen Nagel (akute Tetanus-Gefahr!). Was braucht er sofort?',
                  choices: [
                    { text: 'Passive Impfung mit fertigen Tetanus-Antikörpern (oft kombiniert mit aktiver Grundimpfung an anderer Stelle).', next: 's_flu', score: 2, feedback: 'Perfekt! Die fertigen Antikörper neutralisieren mögliches Tetanus-Gift sofort.' },
                    { text: 'Nur abwarten und in 4 Wochen aktiv impfen.', next: 's_late', score: 0, feedback: 'Viel zu gefährlich! Bei akuter Tetanus-Infektion dauert die aktive Antikörperbildung zu lange.' },
                  ],
                },
                {
                  id: 's_flu',
                  text: 'Fall 2: Eine Patientin hat seit gestern Fieber durch nachgewiesene Influenza-Viren. Sie fragt nach Penicillin (Antibiotikum). Wie antwortest du?',
                  choices: [
                    { text: 'Erklären, dass Antibiotika nur gegen Bakterien helfen — stattdessen Ruhe, Flüssigkeit und symptomatische Behandlung.', next: 'end_win', score: 2, feedback: 'Exakt! Das vermeidet Nebenwirkungen und gefährliche Antibiotika-Resistenzen.' },
                    { text: 'Trotzdem ein starkes Antibiotikum verschreiben.', next: 'end_mid', score: 0, feedback: 'Gegen Influenza-Viren sind Antibiotika völlig wirkungslos.' },
                  ],
                },
                {
                  id: 's_late',
                  text: 'Im akuten Verdachtsfall darf nicht gewartet werden. Welche schnelle Rettung nutzt die Medizin?',
                  choices: [
                    { text: 'Sofortige passive Immunisierung mit fertigen Antikörpern (Simultanimpfung).', next: 'end_mid', score: 1, feedback: 'Richtig erkannt: Im Notfall retten fertige Antikörper sofort.' },
                    { text: 'Gar nicht behandeln.', next: 'end_lose', score: 0, feedback: 'Tetanus kann ohne sofortige Antikörpergabe lebensbedrohlich verlaufen.' },
                  ],
                },
                { id: 'end_win', text: 'Meisterhaft gelöst: Du unterscheidest aktive/passive Impfung und Viren vs. Bakterien absolut sicher!', choices: [] },
                { id: 'end_mid', text: 'Gute Korrektur — merke: Notfall = passiv sofort; Viren ≠ Bakterien!', choices: [] },
                { id: 'end_lose', text: 'Wiederhole kurz den Unterschied zwischen aktiver Vorsorge und passiver Soforthilfe.', choices: [] },
              ],
              hints: ['Notfall ohne Impfschutz braucht sofort fertige Antikörper; Antibiotika wirken nur bei Bakterien.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den medizinischen Irrtum in diesem Ratschlag.',
              steps: [
                'Du hast eine starke Virus-Erkältung mit Halsschmerzen.',
                'Antibiotika töten Krankheitserreger zuverlässig ab.',
                'Deshalb solltest du sofort übrig gebliebene Antibiotika-Tabletten nehmen, um die Viren rasch abzutöten.',
              ],
              errorIndex: 2,
              fixes: [
                'Antibiotika wirken **ausschließlich gegen Bakterien**, niemals gegen Viren — eine unnötige Einnahme schadet der Darmflora und fördert Resistenzen!',
                'Viren sind einfach besonders große Bakterien.',
                'Halsschmerzen kommen niemals von Viren.',
              ],
              correctFix: 0,
              hints: ['Gegen welche Art von Mikroorganismen wirken Antibiotika?'],
            },
          ],
        }),
      },
      {
        id: 'sbio-l6',
        title: 'Zellatmung, Fotosynthese & ATP-Energie',
        goal: 'Stoff- und Energieumwandlung bei Fotosynthese, aerober Zellatmung und anaerober Gärung vergleichen.',
        set: makeSet('sbio-l6-set', now, {
          kind: 'general',
          topic: 'Stoffwechsel: Fotosynthese, Zellatmung & Gärung',
          intro: 'Pflanzen fangen Sonnenlicht in Zucker ein, und unsere Mitochondrien setzen genau diese Energie wieder als ATP frei — ein perfekter globaler Kreislauf!',
          style: 'classic',
          bites: [
            {
              title: 'Fotosynthese: Sonnenlicht wird zu Glucose & Sauerstoff',
              text: 'In den grünen **Chloroplasten** der Pflanzenzellen fängt der grüne Farbstoff **Chlorophyll** Sonnenlicht ein. Mit dieser Lichtenergie baut die Pflanze aus energiearmem Kohlenstoffdioxid und Wasser energiereichen Traubenzucker (**Glucose**, $\\text{C}_6\\text{H}_{12}\\text{O}_6$) und gibt Sauerstoff ab: $6\\,\\text{CO}_2 + 6\\,\\text{H}_2\\text{O} + \\text{Licht} \\to \\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\,\\text{O}_2$. So versorgt die Fotosynthese praktisch die gesamte Erde mit Nahrung und Atemluft!',
              analogy: 'Chloroplasten sind winzige Solar-Fabriken, die Sonnenstrom direkt in haltbare „Zucker-Batterien“ (Glucose) abfüllen.',
              takeaway: 'Fotosynthese (Chloroplast, endotherm): $\\text{CO}_2 + \\text{H}_2\\text{O} + \\text{Licht} \\to \\text{Glucose} + \\text{O}_2$.',
              check: {
                type: 'choice',
                q: 'Welche zwei Produkte entstehen bei der Fotosynthese in grünen Pflanzen?',
                options: [
                  'Glucose (Traubenzucker) und Sauerstoff (O₂)',
                  'Kohlenstoffdioxid (CO₂) und Wasser (H₂O)',
                  'Milchsäure und Stickstoff',
                ],
                correct: 0,
                why: 'Aus $\\text{CO}_2$ und $\\text{H}_2\\text{O}$ werden mit Lichtenergie Glucose und lebenswichtiger Sauerstoff ($\\text{O}_2$).',
              },
            },
            {
              title: 'Zellatmung: Die genaue Umkehrung liefert ca. 36 ATP',
              text: 'Um die in Glucose gespeicherte Energie nutzbar zu machen, betreiben **Tiere UND Pflanzen** (ja, auch Pflanzen — besonders nachts!) rund um die Uhr **Zellatmung** in den **Mitochondrien**: $\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\,\\text{O}_2 \\to 6\\,\\text{CO}_2 + 6\\,\\text{H}_2\\text{O} + \\text{Energie (ATP)}$. Dabei wird die Energie in kontrollierten Stufen (Glykolyse → Citratzyklus → Atmungskette) genutzt, um pro einzigem Glucose-Molekül rund **32 bis 38 ATP-Akkus** aufzuladen!',
              pitfall: 'Pflanzen betreiben keineswegs „nur Fotosynthese“ — sie atmen genauso $\\text{O}_2$ ein und $\\text{CO}_2$ aus, produzieren tagsüber aber deutlich mehr $\\text{O}_2$, als sie selbst verbrauchen!',
              takeaway: 'Zellatmung (Mitochondrium, exotherm) = Umkehrung der Fotosynthese; liefert ~36 ATP pro Glucose.',
              check: {
                type: 'tf',
                statement: 'Auch Pflanzen betreiben rund um die Uhr Zellatmung in ihren Mitochondrien, um ATP für ihr eigenes Wachstum zu gewinnen.',
                answer: true,
                why: 'Genau! Ohne eigene Zellatmung könnten Wurzeln im dunklen Boden oder Blätter in der Nacht kein ATP gewinnen.',
              },
            },
            {
              title: 'Anaerobe Gärung: Notstrom mit nur 2 ATP',
              text: 'Fehlt Sauerstoff (**anaerob**), schalten viele Organismen — und auch unsere Muskeln beim maximalen 400-Meter-Sprint — auf **Gärung** um. Hefe vergärt Zucker zu Alkohol und $\\text{CO}_2$ (Brot geht auf!); menschliche Muskelzellen bilden bei der **Milchsäuregärung** Laktat. Weil Glucose dabei nur unvollständig abgebaut wird, liefert die Gärung allerdings bloß **2 ATP** pro Glucose-Molekül statt ca. `36 ATP` — sie ist also fast 18-mal ineffizienter, aber extrem schnell verfügbar!',
              analogy: 'Zellatmung = sparsamer Langstrecken-Hybridmotor; Milchsäuregärung = Turbo-Notstromaggregat, das den Tank rasend schnell leert.',
              takeaway: 'Aerobe Zellatmung (mit $\\text{O}_2$) ≈ `36 ATP`; anaerobe Gärung (ohne $\\text{O}_2$) = nur `2 ATP`.',
              check: {
                type: 'choice',
                q: 'Wie viel ATP gewinnt eine Zelle pro Glucose-Molekül bei der anaeroben Gärung (ohne Sauerstoff) im Vergleich zur aeroben Zellatmung (~36 ATP)?',
                options: ['Nur 2 ATP', 'Etwa 18 ATP', 'Über 100 ATP'],
                correct: 0,
                why: 'Bei der Gärung läuft nur der erste Schritt (Glykolyse) mit einer Netto-Ausbeute von genau `2 ATP` ab.',
              },
            },
          ],
          figures: [
            {
              caption: 'Fotosynthese im Chloroplasten: Licht, Wasser und CO₂ werden zu Glucose und Sauerstoff umgewandelt.',
              diagram: {
                type: 'preset',
                preset: 'fotosynthese',
                title: 'Fotosynthese im Überblick',
              },
            },
          ],
          example: {
            problem: 'Eine Zelle baut `5` Glucose-Moleküle einmal aerob (mit `36 ATP`/Glucose) und einmal per Gärung (`2 ATP`/Glucose) ab. Vergleiche die ATP-Ausbeute.',
            steps: [
              'Aerobe Zellatmung: `5 · 36 ATP = 180 ATP`',
              'Anaerobe Gärung: `5 · 2 ATP = 10 ATP`',
            ],
            answer: '`180 ATP` (aerob) vs. nur `10 ATP` (anaerob) — die Zellatmung holt **18-mal** mehr Energie aus demselben Zucker!',
          },
          labs: [
            {
              type: 'formula',
              title: 'Aerobe ATP-Ausbeute (36 ATP je Glucose)',
              expr: '36 * g',
              vars: [
                { name: 'g', label: 'Glucose-Moleküle g', min: 1, max: 20, step: 1, value: 5, unit: 'Stück' },
              ],
              plot: 'g',
              result: { label: 'Gewonnenes ATP', unit: 'ATP' },
              ask: 'Berechne für verschiedene Mengen Glucose den enormen ATP-Ertrag der Mitochondrien.',
            },
            { type: 'model3d', modelId: 'cell', ask: 'Suche im 3D-Zellmodell die Mitochondrien auf — genau in ihren gefalteten Innenmembranen läuft die ATP-Produktion.' },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Wie viele ATP-Moleküle entstehen bei der aeroben Zellatmung (mit `36 ATP` pro Glucose) aus genau **4 Glucose-Molekülen**?',
              answer: { type: 'number', value: '144', tolerance: 0 },
              hints: ['`4 · 36`'],
              steps: ['`4 · 36 = 144 ATP`'],
            },
            {
              type: 'calc',
              problem: 'Wie viele Glucose-Moleküle muss eine Muskelzelle per anaerober Gärung (`2 ATP` je Glucose) abbauen, um dieselben **36 ATP** zu erzeugen wie ein einziges Molekül bei der Zellatmung?',
              answer: { type: 'number', value: '18', tolerance: 0 },
              hints: ['`36 / 2`'],
              steps: ['`36 / 2 = 18 Glucose-Moleküle`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne jedes Merkmal richtig zu: Fotosynthese oder Zellatmung?',
              groups: ['Fotosynthese', 'Zellatmung'],
              items: [
                { text: 'Findet in den Chloroplasten grüner Pflanzen statt', group: 0 },
                { text: 'Findet in den Mitochondrien von Tieren UND Pflanzen statt', group: 1 },
                { text: 'Verbraucht CO₂ + H₂O und erzeugt Glucose + O₂', group: 0 },
                { text: 'Baut Glucose mit O₂ ab und lädt ca. 36 ATP auf', group: 1 },
              ],
              hints: ['Chloroplast baut Zucker auf; Mitochondrium baut Zucker für ATP ab.'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die zentralen Stoffwechsel-Begriffe.',
              text: 'Der grüne Blattfarbstoff, der Sonnenlicht für die Fotosynthese aufnimmt, heißt {{1}}. Beim intensiven Sprint ohne genügend Sauerstoff bilden Muskelzellen durch Gärung {{2}} und gewinnen dabei nur 2 ATP je Glucose.',
              gaps: [['Chlorophyll'], ['Milchsäure', 'Laktat']],
              distractors: ['Hämoglobin', 'Sauerstoff'],
              hints: ['Blattgrün; Stoffwechselprodukt der Muskel-Gärung.'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den häufigen Schulbuch-Irrtum über Pflanzen.',
              steps: [
                'Tagsüber betreiben grüne Blätter Fotosynthese und geben dabei Sauerstoff ab.',
                'Nachts fehlt das Sonnenlicht, sodass die Fotosynthese pausiert.',
                'Da Pflanzen nur Fotosynthese und gar keine Zellatmung betreiben, brauchen sie überhaupt keinen Sauerstoff und geben nachts kein CO₂ ab.',
              ],
              errorIndex: 2,
              fixes: [
                'Pflanzen betreiben rund um die Uhr **Zellatmung** in ihren Mitochondrien — nachts (ohne Fotosynthese) verbrauchen sie daher Sauerstoff und geben etwas $\\text{CO}_2$ ab!',
                'Pflanzen betreiben nachts doppelt so viel Fotosynthese.',
                'Pflanzen besitzen keine Zellen.',
              ],
              correctFix: 0,
              hints: ['Wie gewinnen Pflanzenzellen nachts das ATP für ihr Wachstum?'],
            },
          ],
        }),
      },
      {
        id: 'sbio-l7',
        title: 'Vererbungsregeln nach Mendel & Mutationen',
        goal: 'Genotyp und Phänotyp unterscheiden, Kreuzungsquadrate nach Mendel aufstellen und Mutationen einordnen.',
        set: makeSet('sbio-l7-set', now, {
          kind: 'general',
          topic: 'Klassische Genetik & Mutationen',
          intro: 'Wie können zwei braunäugige Eltern ein blauäugiges Kind bekommen — und warum sind kleine Kopierfehler in der DNA der Motor der Evolution?',
          style: 'classic',
          bites: [
            {
              title: 'Genotyp, Phänotyp & dominant-rezessive Allele',
              text: 'Jedes Gen liegt in unseren Körperzellen doppelt vor (ein Exemplar von der Mutter, eins vom Vater) — diese verschiedenen Genvarianten heißen **Allele**. Die genetische Kombination nennt man **Genotyp** (z. B. `AA` = reinerbig/**homozygot** dominant, `Aa` = mischerbig/**heterozygot**, `aa` = reinerbig rezessiv). Das äußerlich sichtbare Merkmal heißt **Phänotyp**. Ein **dominantes Allel (`A`)** setzt sich schon in einfacher Ausführung (`AA` oder `Aa`) durch; ein **rezessives Allel (`a`)** zeigt sich nur, wenn es doppelt vorliegt (`aa`)!',
              analogy: 'Wie ein lauter Sprecher (`A`) und ein leiser Flüsterer (`a`): Reden beide zusammen (`Aa`), hörst du nur den Lauten — der Leise ist erst zu hören, wenn zwei Flüsterer unter sich sind (`aa`).',
              takeaway: 'Genotyp = Allel-Kombination (`AA`, `Aa`, `aa`); Phänotyp = sichtbares Merkmal (`aa` für rezessiv nötig).',
              check: {
                type: 'choice',
                q: 'Das Allel `A` (braune Augen) sei vereinfacht dominant über `a` (blaue Augen). Welchen Phänotyp zeigt eine mischerbige Person mit dem Genotyp **`Aa`**?',
                options: ['Braune Augen (das dominante Allel A setzt sich durch)', 'Blaue Augen', 'Ein braunes und ein grünes Auge'],
                correct: 0,
                why: 'Im dominant-rezessiven Erbgang überdeckt `A` das rezessive Allel `a` vollständig.',
              },
            },
            {
              title: 'Mendels 1. & 2. Regel im Kreuzungsquadrat (3 : 1)',
              text: 'Gregor Mendel entdeckte an Erbsenpflanzen die Grundgesetze der Vererbung: **1. Uniformitätsregel:** Kreuzt man zwei verschiedene reinerbige Eltern (`AA × aa`), sind alle Kinder der ersten Generation (F₁) einheitlich mischerbig (`100 % Aa`, alle zeigen das dominante Merkmal). **2. Spaltungsregel:** Kreuzt man zwei mischerbige Eltern (`Aa × Aa`) im **Kreuzungsquadrat (Punnett-Quadrat)**, entstehen 4 gleich wahrscheinliche Kombinationen: `AA`, `Aa`, `Aa`, `aa` — also Genotyp **`1 : 2 : 1`** und dominanter zu rezessiver Phänotyp exakt **`3 : 1`** (`75 %` zu `25 %`)!',
              pitfall: 'Die `25 %` für `aa` gelten für **jedes einzelne Kind neu** — wie beim Münzwurf hat das Erbgut kein Gedächtnis!',
              takeaway: '`AA × aa` → 100 % `Aa` (Uniformität); `Aa × Aa` → `1 AA : 2 Aa : 1 aa` = Phänotyp `3 : 1` (Spaltung).',
              check: {
                type: 'choice',
                q: 'Zwei mischerbige Eltern (`Aa × Aa`) bekommen ein Kind. Wie hoch ist die Wahrscheinlichkeit für den rezessiven Genotyp **`aa`**?',
                options: ['0 %', '25 % (1 von 4 Feldern)', '50 % (2 von 4 Feldern)'],
                correct: 1,
                why: 'Im 2×2-Kreuzungsquadrat (`AA`, `Aa`, `Aa`, `aa`) führt genau 1 von 4 gleich wahrscheinlichen Kombinationen zu `aa` (`25 %`).',
              },
            },
            {
              title: 'Mutationen: Zufällige Veränderungen im Erbgut',
              text: 'Eine **Mutation** ist eine ungerichtete, dauerhafte Veränderung der DNA-Basensequenz — ausgelöst durch zufällige Kopierfehler oder **Mutagene** wie UV-Strahlung, Röntgenstrahlen oder bestimmte Chemikalien. Bei einer **Punktmutation** ändert sich nur eine einzelne Base. Ganz wichtig: **Somatische Mutationen** in Körperzellen (z. B. Hautzellen nach Sonnenbrand) betreffen nur die Person selbst und werden **nicht** vererbt; nur **Keimbahnmutationen** in Ei- oder Samenzellen gehen an Nachkommen weiter. Viele Mutationen sind neutral, manche schädlich — und seltene vorteilhafte Mutationen liefern den Rohstoff für die **Evolution**!',
              analogy: 'Wie ein Tippfehler beim Abschreiben eines langen Rezeptbuchs: Meist ändert er nichts am Geschmack (neutral), manchmal versalzt er das Gericht (schädlich) — und ganz selten entsteht zufällig ein noch besseres Rezept.',
              takeaway: 'Nur Keimbahnmutationen sind vererbbar; Mutationen passieren zufällig und treiben die Evolution an.',
              check: {
                type: 'tf',
                statement: 'Eine durch starken Sonnenbrand ausgelöste DNA-Mutation in einer Hautzelle wird direkt an künftige Kinder vererbt.',
                answer: false,
                why: 'Falsch! Hautzellen sind Körperzellen (somatische Mutationen) — vererbt werden ausschließlich Mutationen in der **Keimbahn** (Ei-/Samenzellen).',
              },
            },
          ],
          figures: [
            {
              caption: 'Ergebnis der 2. Mendelschen Regel (Spaltungsregel) bei der Kreuzung zweier Mischerbiger (Aa × Aa).',
              diagram: {
                type: 'compare',
                title: 'Mendels 2. Regel: Kreuzung Aa × Aa',
                columns: [
                  { title: 'Genotypen (1 : 2 : 1)', items: ['25 % AA (reinerbig dominant)', '50 % Aa (mischerbig / Träger)', '25 % aa (reinerbig rezessiv)'] },
                  { title: 'Phänotypen (3 : 1)', items: ['75 % dominantes Merkmal (AA + Aa)', '25 % rezessives Merkmal (nur aa)', 'Jede Kombination tritt zufällig auf'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein mischerbiger Elternteil (`Aa`) und ein reinerbig rezessiver Elternteil (`aa`) werden gekreuzt (Rückkreuzung). Welche Genotypen entstehen zu wie viel Prozent?',
            steps: [
              'Mögliche Keimzellen: Elternteil 1 liefert `A` oder `a`; Elternteil 2 liefert immer `a`.',
              'Kombinationen: `Aa` (50 %) und `aa` (50 %).',
            ],
            answer: 'Genau `50 % Aa` (dominanter Phänotyp) und `50 % aa` (rezessiver Phänotyp) — Verhältnis `1 : 1`.',
          },
          labs: [
            { type: 'binomial', n: 4, p: 0.25, ask: 'Simuliere die 25 %-Chance (p = 0,25) für den rezessiven Phänotyp (aa) in einer Familie mit 4 Nachkommen!' },
            { type: 'model3d', modelId: 'dna', ask: 'Sieh dir die Basenpaare der 3D-DNA-Helix an: Schon der Austausch einer einzigen Sprosse ist eine Punktmutation.' },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'Du kreuzt zwei mischerbige Erbsenpflanzen (`Aa × Aa`) und ziehst **120** Nachkommen heran. Wie viele Pflanzen zeigen nach Mendels 2. Regel (`25 %`) erwartungsgemäß das **rezessive** Merkmal (`aa`)?',
              answer: { type: 'number', value: '30', tolerance: 0.5 },
              hints: ['`25 %` von `120` = `120 / 4`.'],
              steps: ['`0,25 · 120 = 30 Pflanzen`'],
            },
            {
              type: 'calc',
              problem: 'Bei der Rückkreuzung `Aa × aa`: Wie viel **Prozent (`%`)** der Nachkommen tragen erwartungsgemäß den Genotyp `aa`?',
              answer: { type: 'number', value: '50', tolerance: 0.5 },
              hints: ['Elternteil 1 gibt zu 50 % `A` und zu 50 % `a`, Elternteil 2 gibt immer `a`.'],
              steps: ['`50 % Aa` und `50 % aa` → `50 %`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die genetischen Begriffe und Beispiele richtig ein.',
              groups: ['Genotyp (Erbbild)', 'Phänotyp (Erscheinungsbild)'],
              items: [
                { text: 'Mischerbiges Allelpaar Aa (heterozygot)', group: 0 },
                { text: 'Reinerbiges Allelpaar aa (homozygot)', group: 0 },
                { text: 'Rote Blütenfarbe einer Erbsenpflanze', group: 1 },
                { text: 'Grüne statt gelbe Erbsensamen', group: 1 },
              ],
              hints: ['Genotyp = Buchstaben/Allele in der DNA; Phänotyp = äußerlich sichtbares Merkmal.'],
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Mutationen sind biologisch korrekt?',
              options: [
                'Mutationen sind zufällige, ungerichtete Veränderungen der DNA-Sequenz',
                'UV-Strahlung und Röntgenstrahlen wirken als Mutagene',
                'Nur Keimbahnmutationen (in Ei- oder Samenzellen) werden an Kinder vererbt',
                'Jede einzelne Mutation ist automatisch tödlich',
              ],
              correct: [0, 1, 2],
              hints: ['Viele Mutationen sind sogar völlig neutral — und seltene nützliche treiben die Evolution voran!'],
            },
            {
              type: 'spotError',
              prompt: 'Finde den genetischen Fehlschluss in dieser Familien-Überlegung.',
              steps: [
                'Beide Eltern haben braune Augen (dominant, A) und sind mischerbig (Genotyp Aa).',
                'Da beide Eltern das dominante Merkmal „braun“ zeigen, geben sie beide ausschließlich das Allel A weiter.',
                'Deshalb können sie unmöglich ein blauäugiges Kind (aa) bekommen.',
              ],
              errorIndex: 1,
              fixes: [
                'Beide mischerbigen Eltern (`Aa`) tragen verdeckt das rezessive Allel `a` und geben es jeweils mit 50 % weiter — mit **`25 %` Chance (`aa`)** kann ihr Kind blaue Augen haben!',
                'Blaue Augen sind stets dominant über braune.',
                'Die Augenfarbe wird erst nach der Geburt per Mitose zufällig gelost.',
              ],
              correctFix: 0,
              hints: ['Welche zwei verschiedenen Keimzellen bildet ein mischerbiger Elternteil `Aa`?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sbio-s3-test', now, {
      kind: 'general',
      topic: 'Stufentest: Immunsystem, Stoffwechsel & Genetik',
      intro: 'Prüfe Immunabwehr, Impfung, Fotosynthese, Zellatmung, Mendelsche Regeln und Mutationen.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Bei einer Kreuzung `Aa × Aa` (dominant-rezessiv) werden **200** Nachkommen untersucht. Wie viele zeigen erwartungsgemäß das **dominante** Merkmal (`75 %`)?',
          answer: { type: 'number', value: '150', tolerance: 1 },
          hints: ['`3/4` von `200` (`0,75 · 200`).'],
          steps: ['`0,75 · 200 = 150`'],
        },
        {
          type: 'calc',
          problem: 'Wie viele ATP-Moleküle liefert die aerobe Zellatmung (mit `36 ATP` pro Glucose) aus **3 Glucose-Molekülen**?',
          answer: { type: 'number', value: '108', tolerance: 0 },
          hints: ['`3 · 36`'],
          steps: ['`3 · 36 = 108 ATP`'],
        },
        {
          type: 'classify',
          prompt: 'Ordne die Aussagen richtig zu: Aktive Impfung oder Passive Impfung?',
          groups: ['Aktive Impfung', 'Passive Impfung'],
          items: [
            { text: 'Baut körpereigene Gedächtniszellen für langfristigen Schutz auf', group: 0 },
            { text: 'Verabreicht im Notfall sofort wirksame fertige Antikörper', group: 1 },
            { text: 'Dient der vorbeugenden Immunisierung vor einer Ansteckung', group: 0 },
            { text: 'Schutz lässt nach wenigen Wochen wieder nach', group: 1 },
          ],
          hints: ['Eigenarbeit + Gedächtnis = aktiv; fertige Antikörper sofort = passiv.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die Kernbegriffe aus Stoffwechsel und Genetik.',
          text: 'Die Fotosynthese findet in den {{1}} statt und erzeugt Glucose sowie Sauerstoff. Das äußerlich sichtbare Erscheinungsbild eines Lebewesens nennt man {{2}}.',
          gaps: [['Chloroplasten'], ['Phänotyp']],
          distractors: ['Mitochondrien', 'Genotyp'],
          hints: ['Grüne Pflanzenorganellen; sichtbares Merkmal im Gegensatz zum Genotyp.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Aussage zu Antibiotika und Gärung.',
          steps: [
            'Bei Sauerstoffmangel schalten Muskelzellen von Zellatmung auf Milchsäuregärung um.',
            'Die Milchsäuregärung liefert pro Glucose-Molekül nur 2 ATP statt ca. 36 ATP.',
            'Da Viren genauso wie Bakterien durch Antibiotika gehemmt werden, heilen Antibiotika auch jede echte Virusgrippe zuverlässig.',
          ],
          errorIndex: 2,
          fixes: [
            'Antibiotika wirken **nur gegen Bakterien**, niemals gegen Viren — eine Virusgrippe bekämpft allein das eigene Immunsystem (oder gezielte Impfung/Virostatika)!',
            'Die Gärung liefert 72 ATP statt 2 ATP.',
            'Muskelzellen betreiben Fotosynthese.',
          ],
          correctFix: 0,
          hints: ['Welche Erreger-Gruppe wird von Antibiotika überhaupt angegriffen?'],
        },
      ],
    }),
    challenge: {
      id: 'ch-biology-genetics',
      tool: 'math',
      mode: 'mission',
      domain: 'biology',
      title: 'Praxis-Mission: Genetik-, Stoffwechsel- & Immun-Diagnose',
      goal: 'Wende Mendelsche Vererbung, zelluläre Energiebilanz und Immunabwehr an drei realistischen Bio-Fällen sicher an.',
      instructions: 'Beantworte die drei Diagnose-Aufgaben aus Genetik, Zellatmung und Immunbiologie und bestätige die Fach-Checkliste.',
      linkTab: 'calc',
      questions: [
        {
          prompt: 'Zwei mischerbige Eltern (`Aa × Aa`) tragen ein rezessives Merkmal `a` verdeckt. Wie viel **Prozent** ihrer Nachkommen zeigen erwartungsgemäß das rezessive Merkmal (`aa`)?',
          answer: '25',
          tolerance: 0.5,
          unit: '%',
          explain: 'Das Punnett-Quadrat von `Aa × Aa` liefert `AA : Aa : Aa : aa` (1 : 2 : 1) – genau 1 von 4 (`25 %`) ist reinerbig rezessiv (`aa`).',
        },
        {
          prompt: 'Während eines harten 400-m-Sprints reicht der Sauerstoff in den Muskelzellen kurzfristig nicht aus. Was passiert mit der ATP-Ausbeute pro Glucose-Molekül?',
          options: [
            'Sie sinkt von ca. 36 ATP (aerobe Zellatmung in Mitochondrien) auf nur 2 ATP (Milchsäuregärung)',
            'Sie verdoppelt sich auf 72 ATP, weil Gärung schneller ist',
            'Die Muskelzellen schalten auf Fotosynthese in Chloroplasten um',
          ],
          correct: 0,
          explain: 'Ohne $\\text{O}_2$ läuft nur die Glykolyse mit anschließender Milchsäuregärung (2 ATP statt ~36 ATP), weshalb Laktat entsteht und der Muskel rasch ermüdet.',
        },
        {
          prompt: 'Ein Patient hat eine nachgewiesene Influenza (Virusgrippe) und fragt nach einem Antibiotikum. Welche fachliche Antwort stimmt?',
          options: [
            'Antibiotika wirken ausschließlich gegen Bakterien, nicht gegen Viren – vorbeugend schützt eine aktive Impfung über Gedächtniszellen',
            'Antibiotika zerstören Viren und Bakterien gleichermaßen sofort',
            'Eine passive Impfung baut lebenslange eigene Gedächtniszellen auf',
          ],
          correct: 0,
          explain: 'Viren haben keinen eigenen Stoffwechsel und keine Zellwand – Antibiotika sind gegen sie wirkungslos. Langfristigen Schutz schafft nur die aktive Immunisierung.',
        },
      ],
      checklist: [
        'Genotyp (Allelpaar z. B. `Aa`) und Phänotyp (sichtbares Merkmal) im Kreuzungsschema klar getrennt',
        'Zellorganellen (Mitochondrien vs. Chloroplasten) und ATP-Bilanz korrekt zugeordnet',
        'Bakterien vs. Viren sowie aktive vs. passive Immunisierung fachlich sauber abgegrenzt',
      ],
    },
  };

  return {
    id: 'starter-biology',
    starterVersion: STARTER_VERSION,
    topic: 'Humanbiologie, Zellbiologie & Genetik',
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
      approach: 'In 3 Stufen mit 9 Lektionen erkundest du Zelle, DNA & Proteinbiosynthese, Herz-Kreislauf, Gehirn & Nervensystem sowie Immunsystem, Stoffwechsel & Genetik — mit interaktiven 3D-Modellen und Laboren komplett offline.',
      duration: 'ca. 2–3 Stunden',
    },
    stages: [s1, s2, s3],
    createdAt: now,
    updatedAt: now,
  };
}
