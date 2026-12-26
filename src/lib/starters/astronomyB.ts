/**
 * Flagship Offline Course: „Astronomie & Astrophysik“ (`starter-astronomy`, domain `'math'`).
 * PART 2 (Stages 4–6 · 12 Deep Lessons `sast-l13..24` · 3 Cheatsheets · 3 Handcrafted 5-Task Stage Tests · 3 Stage Projects).
 * Pure & Node-safe.
 */

import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildAstronomyStagesB(now = Date.now()): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask)
     ============================================================================ */

  const blackHoleAnatomyDiagram: Diagram = {
    type: 'callout',
    title: 'Anatomie eines aktiven Schwarzen Lochs',
    subject: 'Schwarzes Loch',
    parts: [
      { side: 'left', label: 'Ereignishorizont (r_s)', note: 'Fluchtgeschwindigkeit = c' },
      { side: 'left', label: 'Photonensphäre (1,5 r_s)', note: 'Instabile Lichtbahnen' },
      { side: 'right', label: 'Akkretionsscheibe', note: 'Heißes Plasma leuchtet hell' },
      { side: 'right', label: 'Relativistischer Jet', note: 'Magnetisch gebündelter Teilchenstrahl' },
      { side: 'left', label: 'Singularität (Zentrum)', note: 'Grenze der ART' },
    ],
  };

  const milkyWayDiagram: Diagram = {
    type: 'concept',
    title: 'Struktur unserer Milchstraße (Balkenspirale SBbc)',
    center: 'Galaktischer Kern & Sgr A*',
    branches: [
      'Zentraler Balken & Bulge (alte Sterne)',
      'Spiralarme & Dichtewellen (junge blaue Sterne)',
      'Sonne im Orion-Arm (~26.000 Lj vom Zentrum)',
      'Halo & Kugelsternhaufen (uralte Sternhaufen)',
      'Dunkle-Materie-Halo (dominiert Gesamtmasse)',
    ],
    highlight: 'Galaktischer Kern & Sgr A*',
  };

  const earthOrbitsDiagram: Diagram = {
    type: 'orbit',
    title: 'Wichtige Umlaufbahnen um die Erde',
    center: 'Erde (R ≈ 6.371 km)',
    rings: [
      { label: 'LEO (~400 km, ISS)', note: 'v ≈ 7,7 km/s · ~92 Min. Umlauf', count: 2 },
      { label: 'MEO (~20.200 km, GPS)', note: '12 h Umlauf · ART-Zeitkorrektur nötig', count: 3 },
      { label: 'GEO (35.786 km, Äquator)', note: '24 h Umlauf · steht fest am Himmel', count: 2 },
      { label: 'Mondbahn (~384.400 km)', note: '27,3 Tage siderischer Umlauf', count: 1 },
    ],
    highlight: 'GEO (35.786 km, Äquator)',
  };

  /* ============================================================================
     STUFE 4: SCHWARZE LÖCHER & RELATIVITÄT
     ============================================================================ */

  const s4: Stage = {
    id: 'sast-st4',
    name: 'Stufe 4: Schwarze Löcher & Relativität',
    goal: 'Spezielle und Allgemeine Relativitätstheorie quantitativ anwenden, Schwarze Löcher über Schwarzschild-Radius, Gezeitenkräfte und EHT-Beobachtungen verstehen sowie Gravitationswellen und Hawking-Strahlung einordnen.',
    sheet: `# Astronomie & Astrophysik Stufe 4 – Spickzettel

- **Spezielle Relativitätstheorie (SRT, Einstein 1905):**
  - **Lichtgeschwindigkeit im Vakuum:** $c = 299\\,792\\,458\\,\\text{m/s} \\approx 3{,}00 \\cdot 10^8\\,\\text{m/s}$ — konstant in jedem Inertialsystem!
  - **Lorentz-Faktor:** $\\gamma = \\frac{1}{\\sqrt{1 - (v/c)^2}} \\ge 1$ (bei $v = 0{,}6c \\Rightarrow \\gamma = 1{,}25$; bei $v = 0{,}8c \\Rightarrow \\gamma \\approx 1{,}67$; bei $v = 0{,}995c \\Rightarrow \\gamma \\approx 10$).
  - **Zeitdilatation:** Bewegte Uhren gehen langsamer: $\\Delta t = \\gamma \\cdot \\Delta t_0$ ($\\Delta t_0$ = Eigenzeit).
  - **Längenkontraktion:** Bewegte Strecken erscheinen in Flugrichtung verkürzt: $L = L_0 / \\gamma$.
  - **Myonen-Beweis:** Kosmische Myonen ($\\tau_0 \\approx 2{,}2\\,\\mu\\text{s}$) erreichen den Erdboden nur dank Zeitdilatation (Erd-Sicht) bzw. Längenkontraktion der Atmosphäre (Myon-Sicht).
- **Allgemeine Relativitätstheorie (ART, Einstein 1915):**
  - **Äquivalenzprinzip:** Freier Fall ist lokal ununterscheidbar von Schwerelosigkeit; Gravitation ist **Krümmung der Raumzeit** durch Masse und Energie.
  - **Gravitationslinsen & Lichtablenkung:** Licht folgt Geodäten der gekrümmten Raumzeit → Einstein-Ringe, Mehrfachbilder ferner Galaxien, Eddington-Sonnenfinsternis 1919 ($1{,}75''$).
  - **Gravitationsrotverschiebung & GPS:** In starkem Schwerefeld vergeht Zeit langsamer. GPS-Satelliten laufen durch Tempo langsamer ($-7\\,\\mu\\text{s/Tag}$, SRT), aber durch Höhe schneller ($+45\\,\\mu\\text{s/Tag}$, ART) → Netto **$+38\\,\\mu\\text{s/Tag}$** (~11,4 km Fehler/Tag ohne Korrektur!).
- **Schwarze Löcher:**
  - **Schwarzschild-Radius:** $r_s = \\frac{2GM}{c^2} \\approx 2{,}95\\,\\text{km} \\cdot \\frac{M}{M_\\odot}$ (Sonne $\\approx 3\\,\\text{km}$, Erde $\\approx 9\\,\\text{mm}$, Sgr A* $\\approx 12{,}7\\,\\text{Mio. km}$).
  - **Ereignishorizont & Photonensphäre:** Am Horizont erreicht die Fluchtgeschwindigkeit $c$; bei $1{,}5\\,r_s$ kreist Licht instabil.
  - **Spaghettifizierung:** Gezeitenkraft am Horizont skaliert als $\\propto 1/M^2$ — bei stellaren SL schon außen tödlich, bei supermassereichen SL am Horizont erstaunlich mild.
  - **Event Horizon Telescope (EHT):** Erdgroßes Radio-Interferometer (VLBI) fotografierte Schatten & Akkretionsring von **M87*** (2019) und **Sgr A*** (2022).
- **Gravitationswellen & Hawking-Strahlung:**
  - **LIGO / Virgo:** Laser-Interferometer (4 km Arme) messen Raumzeit-Dehnung $h = \\Delta L / L \\sim 10^{-21}$. Erstnachweis **GW150914** ($36 + 29 \\to 62\\,M_\\odot$, $3\\,M_\\odot c^2$ abgestrahlt); **GW170817** begründete die Multi-Messenger-Astronomie (Neutronenstern-Verschmelzung + Kilonova → Gold/Platin!).
  - **Hawking-Strahlung:** Quanteneffekte am Horizont lassen Schwarze Löcher langsam verdampfen; Temperatur $T_H \\propto 1/M$ (kleine SL sind **heißer**!).`,
    lessons: [
      /* ---------- Lektion 13 ---------- */
      {
        id: 'sast-l13',
        title: 'Spezielle Relativität im All: Lichtgeschwindigkeit, Zeitdilatation & Myonen',
        goal: 'Die Konstanz der Lichtgeschwindigkeit begreifen, den Lorentz-Faktor γ berechnen sowie Zeitdilatation und Längenkontraktion am Myonen-Experiment sicher anwenden.',
        set: makeSet('sast-l13-set', now, {
          kind: 'math',
          topic: 'Spezielle Relativitätstheorie im Kosmos',
          intro: 'Im Kosmos reisen Teilchen und Strahlung mit fast 300.000 km/s — und plötzlich schrumpfen Entfernungen und Uhren ticken langsamer. Entdecke Einsteins Spezielle Relativität mit echten Formeln!',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Interstellare Sonde nach Proxima Centauri',
            role: 'Relativistische Flugdynamiker:in',
            setting: 'Eine Hochgeschwindigkeits-Sonde soll mit 80 % Lichtgeschwindigkeit den 4,24 Lichtjahre entfernten Nachbarstern Proxima Centauri erreichen.',
            goal: 'Berechne mit dem Lorentz-Faktor γ, wie stark Borduhr und Flugstrecke aus Sicht der Erde und der Sonde voneinander abweichen.',
          },
          glossary: [
            { term: 'Lichtgeschwindigkeit c', def: 'Universelle Obergrenze für Information und Energie im Vakuum: exakt 299.792.458 m/s (≈ 300.000 km/s), identisch für alle Beobachter.' },
            { term: 'Lorentz-Faktor γ', def: 'Dimensionsloser Streckfaktor γ = 1 / √(1 − v²/c²), der bei Annäherung an c gegen unendlich wächst.' },
            { term: 'Zeitdilatation', def: 'Relativistischer Effekt, durch den eine relativ zum Beobachter bewegte Uhr um den Faktor γ langsamer tickt (Δt = γ · Δt₀).' },
            { term: 'Längenkontraktion', def: 'Verkürzung einer Strecke oder eines Objekts entlang der Bewegungsrichtung auf L = L₀ / γ.' },
            { term: 'Myon', def: 'Schwerer, instabiler Verwandter des Elektrons (Eigenlebensdauer ≈ 2,2 µs), der in der oberen Erdatmosphäre durch kosmische Strahlung entsteht.' },
          ],
          hook: {
            title: 'Erst schätzen: Wie schnell ist das Licht eines rasenden Raumschiffs?',
            text: 'Ein Raumschiff rast mit **$0{,}5c$** (halber Lichtgeschwindigkeit) direkt auf dich zu und schaltet seine Frontscheinwerfer ein. Mit welcher Geschwindigkeit misst du das ankommende Licht?',
            analogy: 'Bei einem fahrenden Zug addierst du Zugtempo + Balltempo — doch beim Licht bricht die Natur diese Alltagsregel radikal.',
            check: {
              type: 'choice',
              q: 'Welche Geschwindigkeit misst du für das Scheinwerferlicht des mit $0{,}5c$ anfliegenden Raumschiffs?',
              options: ['$1{,}5c$ (wie bei einem Ball im Zug)', 'Exakt $1{,}0c$ — Licht ist im Vakuum für alle Beobachter gleich schnell', '$0{,}5c$ (die Differenz)'],
              correct: 1,
              why: 'Einsteins zweites Postulat: Die Vakuum-Lichtgeschwindigkeit $c$ ist für *jeden* gleichförmig bewegten Beobachter exakt gleich — statt $c$ zu ändern, dehnen sich Zeit und Raum!',
            },
          },
          bites: [
            {
              title: 'Konstantes c & der Lorentz-Faktor γ',
              text: 'Weil die Lichtgeschwindigkeit $c \\approx 3 \\cdot 10^8\\,\\text{m/s}$ für alle gleichförmig bewegten Beobachter unveränderlich ist, können Raum und Zeit nicht absolut sein. Der Schlüssel zu allen Effekten der **Speziellen Relativitätstheorie** ist der **Lorentz-Faktor**:\n$$\\gamma = \\frac{1}{\\sqrt{1 - (v/c)^2}}$$\nBei Alltagstempo (selbst bei Raketen mit $10\\,\\text{km/s}$) ist $(v/c)^2 \\approx 10^{-9}$, also $\\gamma \\approx 1{,}0000000005$ — völlig unmerklich. Erst ab etwa $v > 0{,}1c$ wächst $\\gamma$ spürbar und schießt nahe $c$ ins Unendliche: Kein massebehaftetes Objekt kann jemals $c$ erreichen!',
              analogy: 'Wie eine unsichtbare Geschwindigkeitsmauer: Je näher du an $c$ kommst, desto steiler steigt der Energieaufwand für jedes weitere Prozent Tempo.',
              takeaway: 'Der Lorentz-Faktor $\\gamma = 1/\\sqrt{1-(v/c)^2}$ liegt stets bei $\\ge 1$ und wächst erst nahe der Lichtgeschwindigkeit explosionsartig.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welchen exakten Wert hat der Lorentz-Faktor $\\gamma$ bei $v = 0{,}6c$ (Hinweis: $0{,}6^2 = 0{,}36$ und $\\sqrt{0{,}64} = 0{,}8$)?',
                options: ['$\\gamma = 1{,}25$', '$\\gamma = 1{,}60$', '$\\gamma = 0{,}80$'],
                correct: 0,
                why: '$\\gamma = 1 / \\sqrt{1 - 0{,}36} = 1 / \\sqrt{0{,}64} = 1 / 0{,}8 = 1{,}25$.',
              },
            },
            {
              title: 'Zeitdilatation & Längenkontraktion: Zwei Seiten derselben Medaille',
              text: 'Aus dem Lorentz-Faktor folgen zwei atemberaubende Konsequenzen: Erstens die **Zeitdilatation** — eine bewegte Uhr tickt aus Sicht des ruhenden Beobachters langsamer:\n$$\\Delta t = \\gamma \\cdot \\Delta t_0$$\nDabei ist $\\Delta t_0$ die **Eigenzeit** (gemessen an der mitreisenden Uhr). Zweitens die **Längenkontraktion** — eine Strecke $L_0$ in Bewegungsrichtung verkürzt sich auf:\n$$L = \\frac{L_0}{\\gamma}$$\nBeide Effekte sind keine optische Täuschung, sondern reale Geometrie der vierdimensionalen Raumzeit!',
              analogy: 'Die Lichtuhr im schnellen Raumschiff muss auf einem Zickzackweg mehr Strecke pro Tick zurücklegen — da Licht immer genau $c$ schnell ist, dauert jeder Tick länger.',
              contrast: {
                myth: '„Die Astronautin merkt im Raumschiff, dass ihr Herz in Zeitlupe schlägt und ihre Arme schrumpfen.“',
                reality: 'Im eigenen Bezugssystem vergeht die Zeit völlig normal! Erst beim Vergleich mit der Erde (oder nach der Rückkehr im Zwillingsparadoxon) zeigt sich, dass auf der Erde mehr Jahre vergangen sind.',
                why: 'Eigenzeit und Eigenlänge ändern sich für die mitreisende Person nie — relativistische Effekte treten immer im Vergleich zweier Bezugssysteme auf.',
              },
              takeaway: 'Bewegte Uhren gehen um den Faktor $\\gamma$ langsamer ($\\Delta t = \\gamma\\Delta t_0$), und bewegte Strecken schrumpfen um denselben Faktor ($L = L_0/\\gamma$).',
              check: {
                type: 'tf',
                statement: 'Reist ein Raumschiff mit $\\gamma = 2$ an einer 10 Lichtjahre langen Strecke vorbei, erscheint diese Strecke der Crew im Raumschiff auf 5 Lichtjahre verkürzt.',
                answer: true,
                why: 'Richtig! Durch Längenkontraktion gilt $L = L_0 / \\gamma = 10\\,\\text{Lj} / 2 = 5\\,\\text{Lj}$.',
              },
            },
            {
              title: 'Der Myonen-Beweis: Relativität direkt über unseren Köpfen',
              text: 'Jede Sekunde schlägt kosmische Strahlung in ~15 km Höhe in unsere Atmosphäre ein und erzeugt **Myonen** mit $v \\approx 0{,}995c$ ($\\gamma \\approx 10$). Ihre Eigenlebensdauer beträgt winzige $\\tau_0 \\approx 2{,}2\\,\\mu\\text{s}$ — klassisch dürften sie maximal $c \\cdot \\tau_0 \\approx 660\\,\\text{m}$ weit fliegen und dürften den Erdboden fast nie erreichen! Dennoch messen Detektoren am Boden zahllose Myonen. Beide Perspektiven liefern exakt dasselbe Resultat:\n- **Erdsicht (Zeitdilatation):** Die Myonen-Uhr tickt 10× langsamer ($\\tau \\approx 22\\,\\mu\\text{s}$) → Reichweite ~6,6 km (viele überleben die 15 km statistisch!).\n- **Myonsicht (Längenkontraktion):** Das Myon lebt nur $2{,}2\\,\\mu\\text{s}$, aber die 15 km dicke Atmosphäre schrumpft ihm auf ~1,5 km entgegen!',
              analogy: 'Wie zwei verschiedene Landkarten desselben Gebirges: Beide Beobachter erklären das Ankommen am Boden anders, aber über das reale Messergebnis („Detektor klickt!“) sind sie sich 100 % einig.',
              takeaway: 'Atmosphärische Myonen beweisen Zeitdilatation und Längenkontraktion Tag für Tag direkt auf der Erde.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Wie erklärt ein mit $v = 0{,}995c$ ($\\gamma \\approx 10$) fliegendes Myon aus seiner *eigenen* Perspektive, dass es den Erdboden erreicht?',
                options: [
                  'Seine eigene Lebensdauer verzehnfacht sich auf 22 µs',
                  'Die Dicke der Erdatmosphäre schrumpft durch Längenkontraktion auf ein Zehntel',
                  'Es fliegt zehnmal schneller als das Licht',
                ],
                correct: 1,
                why: 'Im Ruhesystem des Myons lebt es unverändert $2{,}2\\,\\mu\\text{s}$, doch die auf es zurasende Atmosphäre ist um den Faktor $\\gamma \\approx 10$ verkürzt!',
              },
            },
          ],
          figures: [
            {
              caption: 'Der Lorentz-Faktor γ(v/c) bleibt lange nahe 1 und schießt ab 0,8c dramatisch in die Höhe.',
              diagram: {
                type: 'plot',
                title: 'Lorentz-Faktor γ in Abhängigkeit von v/c',
                x: { label: 'Geschwindigkeit v / c', min: 0, max: 0.97 },
                y: { label: 'Lorentz-Faktor γ', min: 1, max: 5 },
                functions: [{ label: 'γ = 1/√(1−(v/c)²)', expr: '1/sqrt(1-x^2)' }],
                points: [
                  { x: 0.6, label: '0,6c → γ = 1,25' },
                  { x: 0.87, label: '0,87c → γ ≈ 2' },
                  { x: 0.95, label: '0,95c → γ ≈ 3,2' },
                ],
              },
            },
            {
              caption: 'Dasselbe physikalische Ereignis (Myon erreicht Boden) aus zwei Bezugssystemen erklärt.',
              diagram: {
                type: 'compare',
                title: 'Myonen-Beweis: Zwei Perspektiven, ein Fakt',
                columns: [
                  {
                    title: 'Beobachter auf der Erde',
                    items: ['Atmosphäre bleibt 15 km hoch', 'Myon-Uhr läuft 10× langsamer (Zeitdilatation)', 'Lebensdauer gestreckt auf ~22 µs'],
                  },
                  {
                    title: 'Mitfliegendes Myon',
                    items: ['Eigenlebensdauer bleibt 2,2 µs', 'Atmosphäre schrumpft auf ~1,5 km (Längenkontraktion)', 'Erdboden rast ihm kurz genug entgegen'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Eine Crew fliegt mit konstant $v = 0{,}8c$ zu einem Ziel, das von der Erde aus $L_0 = 8\\,\\text{Lichtjahre}$ entfernt ist. Berechne den Lorentz-Faktor $\\gamma$, die Erd-Flugzeit $\\Delta t$ und die Borduhr-Eigenzeit $\\Delta t_0$.',
            steps: [
              'Lorentz-Faktor berechnen: $\\gamma = \\frac{1}{\\sqrt{1 - 0{,}8^2}} = \\frac{1}{\\sqrt{1 - 0{,}64}} = \\frac{1}{\\sqrt{0{,}36}} = \\frac{1}{0{,}6} = \\frac{5}{3} \\approx 1{,}667$.',
              'Flugzeit aus Sicht der Erde: $\\Delta t = \\frac{L_0}{v} = \\frac{8\\,\\text{Lj}}{0{,}8c} = 10\\,\\text{Jahre}$.',
              'Eigenzeit an Bord über Zeitdilatation: $\\Delta t_0 = \\frac{\\Delta t}{\\gamma} = \\frac{10\\,\\text{Jahre}}{5/3} = 6\\,\\text{Jahre}$.',
              'Gegenprobe per Längenkontraktion: Für die Crew ist die Strecke nur $L = 8 / (5/3) = 4{,}8\\,\\text{Lj}$ lang; bei $0{,}8c$ dauert das exakt $4{,}8 / 0{,}8 = 6\\,\\text{Jahre}$!',
            ],
            answer: '$\\gamma = \\frac{5}{3} \\approx 1{,}67$, Erdzeit **$10\\,\\text{Jahre}$**, Borduhr **$6\\,\\text{Jahre}$**.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum vergehen an Bord nur 6 Jahre statt 10 Jahre?',
              options: [
                'Weil aus Erdsicht die Borduhr um Faktor $\\gamma = 5/3$ langsamer tickt (und aus Crewsicht die Strecke auf 4,8 Lj schrumpft)',
                'Weil das Raumschiff schneller als Licht fliegt',
                'Weil Funksignale 4 Jahre Verzögerung haben',
              ],
              correct: 0,
              explain: 'Zeitdilatation (Erdsicht) und Längenkontraktion (Crewsicht) liefern exakt dieselben 6 Jahre Eigenzeit!',
            },
            whatIf: {
              question: 'Wie hoch müsste $v/c$ ungefähr sein, damit aus 10 Erdjahren nur noch 2 Bordjahre werden ($\\gamma = 5$)?',
              answer: 'Aus $1/\\sqrt{1 - (v/c)^2} = 5$ folgt $1 - (v/c)^2 = 1/25 = 0{,}04$, also $v/c = \\sqrt{0{,}96} \\approx 0{,}98c$!',
            },
          },
          labs: [
            {
              type: 'function',
              expr: '1/sqrt(1 - x^2)',
              params: {},
              min: 0,
              max: 0.98,
              ask: 'Erkunde im Funktionslabor, wie steil der Lorentz-Faktor $\\gamma(x)$ zwischen $x = 0{,}8$ und $x = 0{,}98$ ansteigt.',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'tune',
              afterBite: 0,
              level: 1,
              prompt: 'Mission Zeitdehnung: Stelle die Geschwindigkeit `b` (als Bruchteil $v/c$) so ein, dass der Lorentz-Faktor $\\gamma = \\frac{1}{\\sqrt{1 - b^2}}$ genau bei **$\\gamma \\approx 2{,}0$** landet (Zeit vergeht an Bord halb so schnell!).',
              expr: '1 / sqrt(1 - b^2)',
              vars: [{ name: 'b', label: 'Tempo v/c', min: 0, max: 0.98, step: 0.01, init: 0.2, unit: 'c' }],
              result: { label: 'Lorentz-Faktor γ' },
              plot: { xVar: 'b', min: 0, max: 0.96 },
              goal: { kind: 'target', value: 2.0, tolerance: 0.1, claim: 'Erst bei etwa 86,6 % der Lichtgeschwindigkeit verdoppelt sich der Lorentz-Faktor auf γ = 2!' },
              predictFirst: {
                q: 'Bei welchem Tempo $v/c$ erreicht der Lorentz-Faktor ungefähr $\\gamma = 2$?',
                options: ['Bei $0{,}50c$', 'Bei etwa $0{,}87c$', 'Bei $0{,}99c$'],
                correct: 1,
              },
              hints: ['Löse $1 - b^2 = 1/4 = 0{,}25$ nach $b$ auf: $b = \\sqrt{0{,}75} \\approx 0{,}87$.'],
              explain: 'Bei $b = 0{,}87$ ergibt $\\gamma = 1/\\sqrt{1 - 0{,}7569} \\approx 2{,}03$ — selbst bei halber Lichtgeschwindigkeit ($0{,}5c$) ist $\\gamma$ erst $1{,}15$!',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Eine Raumsonde fliegt mit $v = 0{,}6c$ ($\\gamma = 1{,}25$). Auf ihrer Borduhr vergehen genau $\\Delta t_0 = 8\\,\\text{Jahre}$. Wie viele Jahre vergehen währenddessen auf der Erde ($\\Delta t = \\gamma \\cdot \\Delta t_0$)?',
              answer: { type: 'number', value: '10', tolerance: 0.05 },
              hints: ['Multipliziere die Eigenzeit $8\\,\\text{Jahre}$ mit dem Lorentz-Faktor $\\gamma = 1{,}25$.'],
              steps: ['$\\Delta t = \\gamma \\cdot \\Delta t_0 = 1{,}25 \\cdot 8\\,\\text{Jahre} = 10\\,\\text{Jahre}$.'],
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Ein Schüler berechnet die Zeitdilatation für ein Raumschiff mit $v = 0{,}8c$. Finde den Rechenfehler!',
              steps: [
                'Gegeben: $v = 0{,}8c$, Eigenzeit an Bord $\\Delta t_0 = 6\\,\\text{Jahre}$.',
                'Lorentz-Faktor: $\\gamma = \\frac{1}{\\sqrt{1 - 0{,}8}} = \\frac{1}{\\sqrt{0{,}2}} \\approx 2{,}24$.',
                'Erdzeit: $\\Delta t = \\gamma \\cdot \\Delta t_0 \\approx 2{,}24 \\cdot 6 \\approx 13{,}4\\,\\text{Jahre}$.',
              ],
              errorIndex: 1,
              fixes: [
                'In der Wurzel muss $(v/c)^2 = 0{,}8^2 = 0{,}64$ stehen (nicht $0{,}8$!) → $\\gamma = 1/\\sqrt{0{,}36} = 1{,}67$ und $\\Delta t = 10\\,\\text{Jahre}$.',
                'Man muss durch $\\gamma$ teilen statt multiplizieren.',
                'Die Lichtgeschwindigkeit $c$ hängt von der Masse des Raumschiffs ab.',
              ],
              correctFix: 0,
              hints: ['Vergleiche Schritt 2 exakt mit der Formel $\\gamma = 1 / \\sqrt{1 - (v/c)^2}$.'],
              explain: 'Das Quadrat bei $(v/c)^2$ wird am häufigsten vergessen! Mit $0{,}8^2 = 0{,}64$ ist $\\gamma = 1/0{,}6 \\approx 1{,}67$.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Vervollständige den berühmten Myonen-Beweis der Speziellen Relativitätstheorie.',
              text: 'Atmosphärische Myonen entstehen in 15 km Höhe mit $v \\approx 0{,}995c$ ($\\gamma \\approx 10$). Aus Sicht der Erde überleben sie bis zum Boden dank der {{1}} ihrer Lebensdauer; aus Sicht der Myonen selbst schrumpft die Höhe der Atmosphäre durch {{2}} auf rund 1,5 km.',
              gaps: [['Zeitdilatation', 'Zeitdehnung'], ['Längenkontraktion', 'Längenverkürzung']],
              distractors: ['Gravitationslinse', 'Rotverschiebung'],
              hints: ['Erde sieht die Myon-Uhr langsamer ticken; das Myon sieht die entgegenkommende Strecke verkürzt.'],
              explain: 'Zeitdilatation und Längenkontraktion sind mathematisch konsistente Beschreibungen desselben Raumzeit-Ereignisses.',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen zur Speziellen Relativitätstheorie im All sind korrekt? (Wähle alle richtigen)',
              options: [
                'Die Vakuum-Lichtgeschwindigkeit $c$ ist in jedem Inertialsystem gleich groß.',
                'Für $v \\to c$ wächst der Lorentz-Faktor $\\gamma$ über alle Grenzen, sodass massebehaftete Körper $c$ nie erreichen.',
                'Eine Astronautin erlebt ihre eigene Zeit im Raumschiff immer als normal — erst im Vergleich mit einem anderen Bezugssystem zeigt sich die Zeitdilatation.',
                'Längenkontraktion wirkt gleichmäßig in alle drei Raumrichtungen (auch quer zur Flugrichtung).',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Schrumpft ein Raumschiff auch in seiner Breite quer zur Flugrichtung?'],
              explain: 'Längenkontraktion tritt ausschließlich *entlang* der Bewegungsrichtung auf; Abmessungen senkrecht dazu bleiben unverändert.',
            },
          ],
        }),
      },

      /* ---------- Lektion 14 ---------- */
      {
        id: 'sast-l14',
        title: 'Allgemeine Relativität & Raumzeitkrümmung: Äquivalenz, Linsen & GPS',
        goal: 'Gravitation als Raumzeitkrümmung verstehen, Gravitationslinsen und Gravitationsrotverschiebung deuten sowie die relativistische GPS-Zeitkorrektur exakt nachrechnen.',
        set: makeSet('sast-l14-set', now, {
          kind: 'math',
          topic: 'Allgemeine Relativitätstheorie & GPS',
          intro: 'Schwerkraft ist keine unsichtbare Gummischnur — sie ist gekrümmte Raumzeit! Und ohne Einsteins Gleichungen würde dein Handy-Navi jeden Tag über 11 Kilometer danebenliegen.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Das 11-Kilometer-Rätsel der Navigationssatelliten',
            role: 'ART-Systemingenieur:in',
            setting: 'In einem Test-Satellitensystem wurden alle relativistischen Uhr-Korrekturen abgeschaltet — nach 24 Stunden landen autonome Drohnen in der völlig falschen Stadt.',
            goal: 'Trenne den SRT- und ART-Anteil der Zeitverschiebung sauber und entschlüssle Gravitationslinsen sowie Rotverschiebung.',
          },
          glossary: [
            { term: 'Äquivalenzprinzip', def: 'Einsteins „glücklichster Gedanke“: Ein frei fallendes Bezugssystem im Gravitationsfeld ist lokal ununterscheidbar von Schwerelosigkeit im freien All.' },
            { term: 'Geodäte', def: 'Die „geradestmögliche“ Bahn durch eine gekrümmte Raumzeit — Planeten und Lichtstrahlen folgen Geodäten.' },
            { term: 'Gravitationslinse', def: 'Ablenkung von Licht ferner Galaxien oder Quasare durch die Raumzeitkrümmung einer dazwischenliegenden Masse (z. B. Galaxienhaufen).' },
            { term: 'Einstein-Ring', def: 'Perfektes ringförmiges Lichtbild, wenn Quelle, Gravitationslinse und Beobachter exakt auf einer Linie liegen.' },
            { term: 'Gravitationsrotverschiebung', def: 'Verlust an Photonenenergie (größere Wellenlänge), wenn Licht aus einem starken Gravitationspotenzial entkommt.' },
          ],
          hook: {
            title: 'Erst tippen: Tickt eine Uhr auf dem Mount Everest anders als am Meer?',
            text: 'Zwei identische Atomuhren starten synchron. Eine bleibt am Meeresspiegel, die andere steht ein Jahr lang auf dem Mount Everest (weiter weg vom Erdzentrum, also etwas schwächere Gravitation). Welche Uhr geht nach einem Jahr voraus?',
            analogy: 'Schwerkraft wirkt wie ein zäher Sirup für die Zeit: Je tiefer du im Gravitationstrichter sitzt, desto langsamer vergeht sie.',
            check: {
              type: 'choice',
              q: 'Welche der beiden Atomuhren zeigt nach einem Jahr minimal mehr vergangene Zeit an?',
              options: [
                'Die Uhr auf dem Mount Everest (schwächeres Schwerefeld → Zeit läuft schneller)',
                'Die Uhr am Meeresspiegel (stärkeres Schwerefeld → Zeit läuft schneller)',
                'Beide zeigen exakt bis zur letzten Pikosekunde dieselbe Zeit an',
              ],
              correct: 0,
              why: 'In geringerer Gravitation (größerer Höhe) laufen Uhren schneller! Moderne optische Atomuhren messen diesen ART-Effekt heute schon bei wenigen Millimetern Höhenunterschied.',
            },
          },
          bites: [
            {
              title: 'Äquivalenzprinzip & gekrümmte Raumzeit',
              text: '1907 hatte Einstein seinen „glücklichsten Gedanken“: Wer in einem geschlossenen Fahrstuhl frei fällt, schwebt schwerelos — und wer im leeren All mit $9{,}81\\,\\text{m/s}^2$ nach oben beschleunigt wird, fühlt exakt dasselbe Gewicht wie auf der Erde. Dieses **Äquivalenzprinzip** führte 1915 zur **Allgemeinen Relativitätstheorie (ART)**: Gravitation ist keine klassische Kraft, sondern **Krümmung der vierdimensionalen Raumzeit**. John Archibald Wheeler fasste es brillant zusammen: *„Materie sagt der Raumzeit, wie sie sich krümmen soll; Raumzeit sagt der Materie, wie sie sich bewegen soll.“*',
              analogy: 'Wie zwei Ameisen, die am Äquator parallel nach Norden laufen: Auf der gekrümmten Erdkugel nähern sie sich automatisch an und treffen sich am Nordpol — ganz ohne „Anziehungskraft“ zwischen ihnen!',
              takeaway: 'Planeten und Lichtstrahlen folgen im freien Fall einfach den geradestmöglichen Bahnen (Geodäten) der gekrümmten Raumzeit.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Nach dem Äquivalenzprinzip schweben Astronauten auf der ISS nicht, weil dort „keine Gravitation“ herrscht, sondern weil sie samt Station im dauerhaften freien Fall um die Erde sind.',
                answer: true,
                why: 'Genau! In 400 km Höhe beträgt die Erdgravitation noch rund 89 % des Bodenwerts — Schwerelosigkeit entsteht durch den permanenten freien Fall entlang der Kreisbahn.',
              },
            },
            {
              title: 'Gravitationslinsen & Gravitationsrotverschiebung',
              text: 'Da selbst masseloses **Licht** Geodäten folgt, wird es von großen Massen abgelenkt! Bei der Sonnenfinsternis **1919** maß Arthur Eddington genau Einsteins vorhergesagte Ablenkung von **$1{,}75″$** am Sonnenrand (doppelt so viel wie Newtons Vorhersage!). Im tiefen All wirken ganze Galaxienhaufen als kosmische **Gravitationslinsen**: Sie bündeln Licht ferner Galaxien zu hellen Lichtbögen oder einem **Einstein-Ring** und verstärken sie wie ein Natur-Teleskop. Zudem verliert Licht beim „Herausklettern“ aus einem Schwerefeld Energie — seine Wellenlänge dehnt sich (**Gravitationsrotverschiebung**, $z \\approx \\frac{GM}{r c^2}$).',
              analogy: 'Wie das Licht einer Kerze durch den geschwungenen Fuß eines Weinglases zu Bögen oder einem Ring verzerrt wird — nur dass im All die gekrümmte Raumzeit das „Glas“ ist.',
              takeaway: 'Gekrümmte Raumzeit lenkt Licht ab (Gravitationslinsen, Einstein-Ringe) und dehnt seine Wellenlänge beim Aufstieg aus Schwerefeldern (Gravitationsrotverschiebung).',
              check: {
                type: 'choice',
                q: 'Wann entsteht am Himmel ein nahezu kreisförmiger **Einstein-Ring**?',
                options: [
                  'Wenn eine Lichtquelle, eine symmetrische Gravitationslinse und der Beobachter nahezu perfekt auf einer geraden Linie stehen',
                  'Wenn ein Planet vor seiner eigenen Sonne vorbeizieht',
                  'Wenn ein Stern von einem Staubring aus Eis umgeben ist',
                ],
                correct: 0,
                why: 'Bei perfekter Ausrichtung wird das Licht der Hintergrundgalaxie symmetrisch rund um die Vordergrundmasse abgelenkt und erscheint als geschlossener Ring!',
              },
            },
            {
              title: 'Relativität in deiner Hosentasche: Das GPS-System',
              text: 'GPS-Satelliten umkreisen die Erde in **20.200 km Höhe** mit rund $3{,}9\\,\\text{km/s}$ ($14.000\\,\\text{km/h}$). Dabei konkurrieren **beide** Relativitätstheorien gleichzeitig:\n- **SRT (Geschwindigkeit):** Weil die Satelliten schnell fliegen, ticken ihre Uhren um **$-7\\,\\mu\\text{s}$ pro Tag langsamer** als am Boden.\n- **ART (Gravitation):** Weil sie weit oben im schwächeren Schwerefeld fliegen, ticken ihre Uhren um **$+45\\,\\mu\\text{s}$ pro Tag schneller** als am Boden.\nIn der Summe gehen GPS-Atomuhren jeden Tag um **$+38\\,\\mu\\text{s}$ voraus**! Da Funksignale mit Lichtgeschwindigkeit reisen ($300\\,\\text{m}$ pro Mikrosekunde), würde ohne relativistische Korrektur jeden einzelnen Tag ein Positionsfehler von über **11 Kilometern** auflaufen!',
              pitfall: 'Viele verwechseln das Vorzeichen: Der gravitative ART-Effekt ($+45\\,\\mu\\text{s}$) ist mehr als 6-mal stärker als der SRT-Effekt ($-7\\,\\mu\\text{s}$) — deshalb laufen GPS-Uhren insgesamt *schneller*, nicht langsamer!',
              takeaway: 'GPS vereint SRT ($-7\\,\\mu\\text{s/Tag}$) und ART ($+45\\,\\mu\\text{s/Tag}$) zu netto $+38\\,\\mu\\text{s/Tag}$ — ein alltäglicher Hochpräzisionsbeweis für Einstein.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Durch SRT ($-7\\,\\mu\\text{s}$) und ART ($+45\\,\\mu\\text{s}$) gehen unkorrigierte GPS-Satellitenuhren pro Tag netto um {{1}} Mikrosekunden voraus.',
                answer: ['38', '+38'],
                options: ['38', '52', '-7', '7'],
                why: '$+45\\,\\mu\\text{s} - 7\\,\\mu\\text{s} = +38\\,\\mu\\text{s}$ pro Tag.',
              },
            },
          ],
          figures: [
            {
              caption: 'Das Ursache-Wirkungs-Geflecht der Allgemeinen Relativitätstheorie: Masse krümmt die Raumzeit, die Raumzeit lenkt Materie und Licht.',
              diagram: {
                type: 'cycle',
                title: 'Wheelers Prinzip der Allgemeinen Relativität',
                steps: [
                  'Masse & Energie verteilen sich im Kosmos',
                  'Raumzeit krümmt sich um diese Massen',
                  'Planeten & Licht folgen Geodäten',
                  'Bewegte Massen verändern die Krümmung erneut',
                ],
                highlight: 'Raumzeit krümmt sich um diese Massen',
              },
            },
            {
              caption: 'Tägliche Zeitverschiebung der GPS-Satelliten (20.200 km Höhe) in Mikrosekunden pro Tag.',
              diagram: {
                type: 'table',
                title: 'Relativistische GPS-Uhr-Bilanz pro Tag',
                headers: ['Effekt', 'Ursache', 'Abweichung / Tag'],
                rows: [
                  ['Spezielle Relativität (SRT)', 'Bahntempo ≈ 3,9 km/s', '−7 µs (langsamer)'],
                  ['Allgemeine Relativität (ART)', 'Schwächeres Schwerefeld (20.200 km)', '+45 µs (schneller)'],
                  ['Netto-Effekt gesamt', 'ART dominiert klar über SRT', '+38 µs (≈ 11,4 km/Tag)'],
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne den täglichen Positionsfehler eines GPS-Empfängers, wenn die netto $+38\\,\\mu\\text{s}$ Zeitverschiebung pro Tag nicht korrigiert würden ($c = 3 \\cdot 10^8\\,\\text{m/s}$).',
            steps: [
              'GPS misst Entfernungen über die Signallaufzeit: $\\Delta s = c \\cdot \\Delta t$.',
              'Umrechnen in Sekunden: $\\Delta t = 38\\,\\mu\\text{s} = 38 \\cdot 10^{-6}\\,\\text{s}$.',
              'Multiplizieren: $\\Delta s = (3 \\cdot 10^8\\,\\text{m/s}) \\cdot (38 \\cdot 10^{-6}\\,\\text{s}) = 114 \\cdot 10^2\\,\\text{m} = 11\\,400\\,\\text{m}$.',
              'In Kilometer umrechnen: $11{,}4\\,\\text{km}$ Positionsdrift an nur einem einzigen Tag!',
            ],
            answer: 'Etwa **$11{,}4\\,\\text{km}$** Positionsfehler pro Tag.',
            checkpoint: {
              afterStep: 1,
              question: 'Welche Strecke legt ein Funksignal in einer einzigen Mikrosekunde ($10^{-6}\\,\\text{s}$) zurück?',
              options: ['Etwa 300 Meter', 'Etwa 3 Meter', 'Etwa 30 Kilometer'],
              correct: 0,
              explain: '$3 \\cdot 10^8\\,\\text{m/s} \\cdot 10^{-6}\\,\\text{s} = 300\\,\\text{m}$ — schon 1 Milliardstel Sekunde (1 ns) entspricht 30 cm!',
            },
            whatIf: {
              question: 'Warum laufen die Uhren auf der ISS (400 km Höhe, $7{,}7\\,\\text{km/s}$) insgesamt minimal *langsamer* als auf der Erde — genau umgekehrt zum GPS?',
              answer: 'Die ISS fliegt viel tiefer (kleinerer ART-Gewinn) und fast doppelt so schnell (viel stärkere SRT-Bremsung) — dort gewinnt die SRT gegen die ART!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 2,
              level: 1,
              problem: 'Ein Navigationssatellit in mittlerer Umlaufbahn erfährt durch die ART $+45\\,\\mu\\text{s/Tag}$ und durch die SRT $-7\\,\\mu\\text{s/Tag}$. Wie groß ist die tägliche Drift in Kilometern bei $c = 300\\,\\text{m/}\\mu\\text{s}$? (Auf eine Nachkommastelle runden)',
              answer: { type: 'number', value: '11.4', tolerance: 0.2 },
              hints: ['Netto-Zeitfehler ist $45 - 7 = 38\\,\\mu\\text{s}$. Multipliziere mit $300\\,\\text{m/}\\mu\\text{s}$ und teile durch $1000$.'],
              steps: ['$38\\,\\mu\\text{s} \\cdot 300\\,\\text{m/}\\mu\\text{s} = 11\\,400\\,\\text{m} = 11{,}4\\,\\text{km}$.'],
            },
            {
              type: 'connect',
              afterBite: 1,
              level: 2,
              prompt: 'Verknüpfe jedes Phänomen der Allgemeinen Relativitätstheorie mit seiner direkten physikalischen Ursache.',
              nodes: [
                { id: 'krumm', label: 'Raumzeitkrümmung durch Masse' },
                { id: 'pot', label: 'Schwächeres Gravitationspotenzial' },
                { id: 'fall', label: 'Freier Fall im Orbit' },
                { id: 'linse', label: 'Einstein-Ring & Lichtbögen' },
                { id: 'gps', label: 'GPS-Uhr läuft schneller (+45 µs/d)' },
                { id: 'iss', label: 'Schwerelosigkeit auf der ISS' },
              ],
              edgeKinds: [{ id: 'causes', label: 'bewirkt' }],
              expected: [
                { from: 'krumm', to: 'linse', kind: 'causes' },
                { from: 'pot', to: 'gps', kind: 'causes' },
                { from: 'fall', to: 'iss', kind: 'causes' },
              ],
              hints: ['Ordne jeder Ursache links genau den passenden beobachtbaren Effekt rechts zu.'],
              explain: 'Raumzeitkrümmung lenkt Licht zu Einstein-Ringen, geringeres Potenzial beschleunigt Uhren im GPS, und der freie Fall erzeugt Schwerelosigkeit auf der ISS.',
            },
            {
              type: 'estimate',
              afterBite: 1,
              level: 2,
              prompt: 'Welchen Ablenkwinkel des Sternenlichts direkt am Sonnenrand maß Arthur Eddington bei der berühmten Sonnenfinsternis 1919 in Bogensekunden (`"`)?',
              min: 0,
              max: 5,
              step: 0.05,
              unit: '"',
              answer: 1.75,
              tolerance: 0.3,
              hints: ['Newtons klassische Rechnung lieferte $0{,}875″$ — Einstein sagte exakt das Doppelte voraus.'],
              explain: 'Einsteins ART sagte $1{,}75″$ voraus (doppelt so viel wie Newton, weil sowohl Zeit- als auch Raumkrümmung beitragen) — Eddingtons Bestätigung 1919 machte Einstein weltberühmt.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Ein Artikel über GPS-Satelliten enthält einen gravierenden Denkfehler. Finde den fehlerhaften Schritt!',
              steps: [
                'GPS-Satelliten kreisen in 20.200 km Höhe mit rund 3,9 km/s um die Erde.',
                'Wegen ihrer hohen Geschwindigkeit gehen ihre Atomuhren nach der SRT um 7 µs pro Tag langsamer.',
                'Weil in 20.200 km Höhe die Schwerkraft schwächer ist, bremst die ART die Uhren noch zusätzlich um 45 µs pro Tag ab — gesamt also −52 µs/Tag.',
              ],
              errorIndex: 2,
              fixes: [
                'Schwächere Gravitation lässt Uhren *schneller* laufen (+45 µs/Tag), nicht langsamer — netto ergeben sich $+45 - 7 = +38\\,\\mu\\text{s/Tag}$.',
                'GPS-Satelliten nutzen gar keine Atomuhren, sondern mechanische Quarzuhren.',
                'Die SRT hat im Weltraum keinerlei Einfluss auf Satelliten.',
              ],
              correctFix: 0,
              hints: ['Läuft die Zeit in einem schwächeren Gravitationsfeld schneller oder langsamer?'],
              explain: 'Starke Gravitation verlangsamt Uhren, schwache Gravitation (in großer Höhe) lässt sie schneller ticken: $+45 - 7 = +38\\,\\mu\\text{s/Tag}$.',
            },
            {
              type: 'calc',
              level: 3,
              problem: 'Boss-Check: Ein Lichtstrahl steigt von der Oberfläche eines extrem dichten Weißen Zwergs ins Weltall auf. Was misst ein entfernter Beobachter aufgrund der Gravitationsrotverschiebung?',
              answer: {
                type: 'choice',
                value: 'Die Wellenlänge des Lichts ist größer (roter) und die Photonenenergie geringer als bei der Aussendung.',
                options: [
                  'Die Wellenlänge des Lichts ist größer (roter) und die Photonenenergie geringer als bei der Aussendung.',
                  'Das Licht wird im Vakuum auf deutlich unter c abgebremst.',
                  'Die Wellenlänge wird kürzer (blauer), weil die Schwerkraft das Licht anschiebt.',
                  'Licht hat keine Ruhemasse und wird von Gravitation gar nicht beeinflusst.',
                ],
              },
              hints: ['Licht bleibt im Vakuum immer exakt $c$ schnell — den Energieverlust beim Aufstieg aus dem Schwerefeld bezahlt es über eine niedrigere Frequenz (größere Wellenlänge).'],
              steps: [
                'Photonen haben zwar keine Ruhemasse, tragen aber Energie $E = h\\cdot f$ und folgen der gekrümmten Raumzeit.',
                'Beim Entkommen aus dem tiefen Gravitationstrichter sinkt $f$, wodurch $\\lambda = c/f$ größer wird (Rotverschiebung).',
              ],
            },
          ],
        }),
      },

      /* ---------- Lektion 15 ---------- */
      {
        id: 'sast-l15',
        title: 'Schwarze Löcher: Schwarzschild-Radius, Spaghettifizierung & EHT',
        goal: 'Den Schwarzschild-Radius berechnen, den Aufbau eines Schwarzen Lochs sicher beschriften, Gezeitenkräfte (Spaghettifizierung) vergleichen und die EHT-Aufnahmen von M87* & Sgr A* deuten.',
        set: makeSet('sast-l15-set', now, {
          kind: 'math',
          topic: 'Schwarze Löcher & Event Horizon Telescope',
          intro: 'Was passiert, wenn so viel Masse auf so kleinem Raum steckt, dass selbst das Licht nicht mehr entkommt? Erforsche den extremsten Ort im Kosmos — vom Schwarzschild-Radius bis zum echten Foto von Sgr A*!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'EHT-Beobachtungskampagne im galaktischen Zentrum',
            role: 'Relativistische Astrophysiker:in',
            setting: 'Das Event Horizon Telescope beobachtet das zentrale Schwarze Loch unserer Milchstraße (Sagittarius A*) und das Giganten-SL M87*.',
            goal: 'Berechne Schwarzschild-Radien, ordne alle Zonen der Schwarzen-Loch-Anatomie richtig zu und unterscheide stellare von supermassereichen Monstern.',
          },
          glossary: [
            { term: 'Schwarzschild-Radius r_s', def: 'Kritischer Radius r_s = 2GM/c² ≈ 2,95 km · (M/M_☉), ab dem eine Masse zu einem nicht-rotierenden Schwarzen Loch kollabiert.' },
            { term: 'Ereignishorizont', def: 'Die Einbahnstraßen-Grenze bei r_s: Alles innerhalb hat eine Fluchtgeschwindigkeit größer als c und kann kein Signal mehr nach außen senden.' },
            { term: 'Akkretionsscheibe', def: 'Extrem schnell rotierende, durch Reibung auf Millionen Grad erhitzte Materiescheibe um ein Schwarzes Loch — sie strahlt hell im Röntgen- und Radiobereich.' },
            { term: 'Spaghettifizierung', def: 'Zerreißung eines Körpers durch extreme Gezeitenkräfte (starker Gravitationsunterschied zwischen Kopf und Füßen) nahe einem Schwarzen Loch.' },
            { term: 'Event Horizon Telescope (EHT)', def: 'Weltweites Netzwerk aus Radioteleskopen (VLBI), das virtuell ein Teleskop von Erdgröße bildet und 2019 M87* sowie 2022 Sgr A* abbildete.' },
          ],
          hook: {
            title: 'Erst schätzen: Wie winzig wäre die Erde als Schwarzes Loch?',
            text: 'Wenn man die gesamte Masse der Erde ($6 \\cdot 10^{24}\\,\\text{kg}$) so stark zusammenpressen würde, dass sie zum Schwarzen Loch wird — wie groß wäre ihr Schwarzschild-Radius $r_s$ ungefähr?',
            analogy: 'Fast 6 Quadrillionen Kilogramm passen dann buchstäblich in deine geschlossene Hand!',
            check: {
              type: 'estimate',
              q: 'Schwarzschild-Radius der Erde in Millimetern:',
              min: 1,
              max: 100,
              step: 1,
              unit: 'mm',
              answer: 9,
              tolerance: 5,
              why: 'Nur winzige **$r_s \\approx 8{,}9\\,\\text{mm}$** — kleiner als eine Murmel! Für die Sonne sind es rund **$2{,}95\\,\\text{km}$**.',
            },
          },
          bites: [
            {
              title: 'Der Schwarzschild-Radius: Wann schnappt die Lichtfalle zu?',
              text: 'Kurz nach Einsteins ART fand **Karl Schwarzschild (1916)** die exakte Lösung für eine kugelsymmetrische Masse $M$. Unterschreitet ihr Radius den **Schwarzschild-Radius**\n$$r_s = \\frac{2 G M}{c^2} \\approx 2{,}95\\,\\text{km} \\cdot \\frac{M}{M_\\odot}$$\nübersteigt die Fluchtgeschwindigkeit $c$ und es bildet sich ein **Ereignishorizont**. Bemerkenswert: $r_s$ wächst exakt **linear** mit der Masse $M$! Ein stellares Schwarzes Loch mit $10\\,M_\\odot$ misst nur ~30 km Radius, das zentrale Schwarze Loch unserer Milchstraße **Sgr A*** ($4{,}3 \\cdot 10^6\\,M_\\odot$) bereits ~12,7 Millionen km, und **M87*** ($6{,}5 \\cdot 10^9\\,M_\\odot$) stolze ~19 Milliarden km (größer als unser ganzes Sonnensystem!).',
              analogy: 'Schwarze Löcher sind keine „kosmischen Staubsauger“: Würde man unsere Sonne sofort durch ein Schwarzes Loch gleicher Masse ersetzen, bliebe die Erdbahn absolut unverändert — nur stockdunkel wäre es!',
              contrast: {
                myth: '„Ein Schwarzes Loch saugt automatisch alles im ganzen Universum unaufhaltsam ein.“',
                reality: 'In großem Abstand wirkt exakt dasselbe Gravitationsfeld wie bei jedem Stern gleicher Masse! Erst sehr nahe am Ereignishorizont (wenige $r_s$) schlägt die extreme ART-Krümmung zu.',
                why: 'Die Raumzeitkrümmung außen hängt allein von der Masse $M$ ab — ein Schwarzes Loch ist gefährlich wegen seiner extremen *Kompaktheit*, nicht wegen einer magischen Saugkraft.',
              },
              takeaway: 'Der Schwarzschild-Radius skaliert linear mit der Masse: $r_s \\approx 2{,}95\\,\\text{km} \\cdot (M/M_\\odot)$.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Würde unsere Sonne (ohne Massenverlust) plötzlich zu einem Schwarzen Loch von $1\\,M_\\odot$ schrumpfen, was passierte mit der Erdbahn?',
                options: [
                  'Die Erde würde innerhalb von Minuten hineingesaugt',
                  'Die Erdbahn bliebe gravitationsmäßig unverändert (aber die Erde fröre ein)',
                  'Die Erde würde sofort aus dem Sonnensystem geschleudert',
                ],
                correct: 1,
                why: 'In 150 Millionen km Abstand bleibt die Masse $M = 1\\,M_\\odot$ identisch — die Raumzeitkrümmung auf der Erdbahn ändert sich nicht!',
              },
            },
            {
              title: 'Akkretionsscheibe, Photonensphäre & Spaghettifizierung',
              text: 'Ein Schwarzes Loch selbst sendet kein Licht aus — trotzdem gehören aktive Schwarze Löcher zu den **hellsten Objekten im Kosmos**! Einfallendes Gas bildet eine glühende **Akkretionsscheibe**, deren Reibung Millionen Grad erzeugt; starke Magnetfelder schießen gebündelte **relativistische Jets** aus den Polen. Bei $1{,}5\\,r_s$ liegt die **Photonensphäre**, wo Licht das Schwarze Loch umkreist. Und was droht beim Hineinfallen? **Gezeitenkräfte** ziehen deine Füße stärker an als deinen Kopf (**Spaghettifizierung**). Die Überraschung: Am Horizont skaliert die Gezeitenkraft mit **$1/M^2$** — bei einem stellaren SL wirst du lange *vor* dem Horizont zerrissen, bei einem supermassereichen Giganten wie M87* könntest du den Horizont dagegen völlig unversehrt überqueren!',
              analogy: 'Wie der Unterschied zwischen einem steilen, winzigen Strudel und einem riesigen, sanft abfallenden Ozean-Sog: Am Rand des Riesen-SL ändert sich die Schwerkraft über zwei Meter Körpergröße kaum.',
              takeaway: 'Gezeitenkräfte am Ereignishorizont nehmen mit $1/M^2$ ab — je massereicher ein Schwarzes Loch, desto sanfter ist die Überquerung seines Horizonts!',
              check: {
                type: 'tf',
                statement: 'Beim Überqueren des Ereignishorizonts sind die Gezeitenkräfte (Spaghettifizierung) bei einem supermassereichen Schwarzen Loch deutlich *schwächer* als bei einem stellaren Schwarzen Loch.',
                answer: true,
                why: 'Richtig! Die Gezeitenbeschleunigung am Horizont geht mit $M/r_s^3 \\propto 1/M^2$ — bei Milliarden Sonnenmassen ist sie am Horizont winzig.',
              },
            },
            {
              title: 'Das Schatten-Foto: Event Horizon Telescope (M87* & Sgr A*)',
              text: 'Wie fotografiert man ein Schwarzes Loch in 55 Millionen Lichtjahren Entfernung? Man bräuchte eine Teleskopschüssel so groß wie die Erde! Genau das simuliert das **Event Horizon Telescope (EHT)** per **VLBI** (Very Long Baseline Interferometry): Radioteleskope von der Antarktis bis Hawaii und den Alpen kombinieren ihre Millimeterwellen-Signale mit Atomuhren zu einem virtuellen Erd-Teleskop. **2019** gelang das historische Bild von **M87*** ($6{,}5\\,\\text{Mrd.}\\,M_\\odot$), **2022** folgte **Sagittarius A*** ($4{,}3\\,\\text{Mio.}\\,M_\\odot$) im Herzen unserer Milchstraße. Der dunkle „Schatten“ in der Mitte ist rund $2{,}6\\,r_s$ groß — umrahmt vom hellen Ring gravitationsgelinsten Lichts der heißen Plasma-Scheibe!',
              analogy: 'EHTs Winkelauflösung entspricht dem Kunststück, von München aus eine einzelne Orange auf der Oberfläche des Mondes scharf zu erkennen!',
              takeaway: 'Das EHT nutzt erdumspannende Radio-Interferometrie (VLBI) und bestätigte mit M87* und Sgr A* den von der ART vorhergesagten Schwarzen-Loch-Schatten.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum brauchte das Event Horizon Telescope für **Sgr A*** (viel näher als M87*) drei Jahre länger für die Bildrekonstruktion?',
                options: [
                  'Weil Sgr A* ~1.500× leichter und kleiner ist, sodass das Gas in Minuten statt Tagen herumrast und das Bild ständig „verwackelt“',
                  'Weil Sgr A* weiter entfernt ist als M87*',
                  'Weil Sgr A* kein Ereignishorizont besitzt',
                ],
                correct: 0,
                why: 'Genau! Während das Gas um das gigantische M87* Tage für einen Umlauf braucht, umkreist es das kompaktere Sgr A* in wenigen Minuten — wie ein flitzender Welpe bei Langzeitbelichtung!',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufbau eines aktiven Schwarzen Lochs mit Ereignishorizont, Photonensphäre, Akkretionsscheibe und relativistischem Jet.',
              diagram: blackHoleAnatomyDiagram,
            },
            {
              caption: 'Vergleich der beiden vom Event Horizon Telescope (EHT) direkt abgebildeten supermassereichen Schwarzen Löcher.',
              diagram: {
                type: 'table',
                title: 'Die zwei berühmten EHT-Ziele im Vergleich',
                headers: ['Eigenschaft', 'Sgr A* (Milchstraße)', 'M87* (Galaxie Messier 87)'],
                rows: [
                  ['Masse', '≈ 4,3 Mio. Sonnenmassen', '≈ 6,5 Mrd. Sonnenmassen'],
                  ['Entfernung', '≈ 26.600 Lichtjahre', '≈ 55 Mio. Lichtjahre'],
                  ['Schwarzschild-Radius', '≈ 12,7 Mio. km', '≈ 19 Mrd. km'],
                  ['Gas-Umlaufzeit', 'Wenige Minuten (sehr variabel)', 'Tage bis Wochen (stabiler)'],
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne den Schwarzschild-Radius $r_s$ für (a) das stellare Schwarze Loch **Cygnus X-1** ($M \\approx 21\\,M_\\odot$) und (b) das supermassereiche Schwarze Loch **Sgr A*** ($M \\approx 4{,}3 \\cdot 10^6\\,M_\\odot$).',
            steps: [
              'Nutze die kompakte astrophysikalische Formel $r_s \\approx 2{,}95\\,\\text{km} \\cdot (M / M_\\odot)$.',
              '(a) Cygnus X-1: $r_s \\approx 2{,}95\\,\\text{km} \\cdot 21 \\approx 62\\,\\text{km}$ (so groß wie eine Metropolregion!).',
              '(b) Sgr A*: $r_s \\approx 2{,}95\\,\\text{km} \\cdot 4{,}3 \\cdot 10^6 \\approx 12{,}7 \\cdot 10^6\\,\\text{km} = 12{,}7\\,\\text{Mio. km}$ (etwa ein Drittel des Merkur-Abstands zur Sonne!).',
            ],
            answer: 'Cygnus X-1: **~62 km** · Sgr A*: **~12,7 Mio. km**.',
            checkpoint: {
              afterStep: 1,
              question: 'Was passiert mit $r_s$, wenn ein Schwarzes Loch durch Akkretion seine Masse genau verdoppelt?',
              options: ['Der Schwarzschild-Radius $r_s$ verdoppelt sich exakt', '$r_s$ vervierfacht sich', '$r_s$ wächst nur um $\\sqrt{2}$'],
              correct: 0,
              explain: 'Da $r_s = 2GM/c^2$ linear von $M$ abhängt, verdoppelt eine Verdopplung der Masse auch den Radius (und vervierfacht die Horizont-Fläche $4\\pi r_s^2$).',
            },
            whatIf: {
              question: 'Wie groß ist die mittlere Dichte $\\rho = M / (\\frac{4}{3}\\pi r_s^3)$ eines supermassereichen Schwarzen Lochs wie M87*?',
              answer: 'Da das Volumen mit $M^3$ wächst, sinkt die mittlere Dichte als $\\rho \\propto 1/M^2$ — bei M87* ist sie tatsächlich geringer als die Dichte von Luft auf Meereshöhe!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'tune',
              afterBite: 0,
              level: 1,
              prompt: 'Kollaps-Simulator: Eine Masse $M$ (in Sonnenmassen) wird auf Radius $r$ (in km) komprimiert. Ein Schwarzes Loch entsteht genau dann, wenn der Kompaktheits-Quotient $r_s / r = \\frac{2{,}95 \\cdot M}{r} \\ge 1$ erreicht! Stelle `M` und `r` in den Kollaps-Bereich ein.',
              expr: '2.95 * M / r',
              vars: [
                { name: 'M', label: 'Masse M', min: 1, max: 20, step: 1, init: 3, unit: 'M☉' },
                { name: 'r', label: 'Radius r', min: 5, max: 60, step: 1, init: 40, unit: 'km' },
              ],
              result: { label: 'Quotient r_s / r' },
              plot: { xVar: 'r', min: 5, max: 60 },
              goal: { kind: 'above', value: 1.0, claim: 'Sobald r ≤ r_s (also r_s/r ≥ 1), entsteht ein Ereignishorizont!' },
              predictFirst: {
                q: 'Für eine Masse von $M = 10\\,M_\\odot$ ($r_s \\approx 29{,}5\\,\\text{km}$): Ab welchem Radius $r$ kollabiert sie zum Schwarzen Loch?',
                options: ['Sobald $r \\le 29{,}5\\,\\text{km}$', 'Erst unter $1\\,\\text{km}$', 'Schon bei $100\\,\\text{km}$'],
                correct: 0,
              },
              hints: ['Erhöhe die Masse `M` oder verkleinere den Radius `r`, bis `2.95 * M >= r` gilt.'],
              explain: 'Erst wenn die gesamte Masse innerhalb ihres eigenen Schwarzschild-Radius $r_s \\approx 2{,}95\\,\\text{km}\\cdot(M/M_\\odot)$ liegt, ist ein Entkommen unmöglich.',
            },
            makeLabelTask(
              'Beschrifte die zentralen Zonen eines aktiven Schwarzen Lochs im Schaubild.',
              blackHoleAnatomyDiagram,
              [0, 1, 2, 3],
              ['Der Ereignishorizont liegt bei $r_s$, die Photonensphäre bei $1{,}5\\,r_s$; außen leuchtet die heiße Akkretionsscheibe, senkrecht dazu schießen Jets heraus.'],
              'Akkretionsscheibe und Jets erzeugen die beobachtbare Strahlung weit außerhalb des eigentlichen Ereignishorizonts.',
            ),
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Ein neuentdecktes stellares Schwarzes Loch besitzt exakt $M = 20\\,M_\\odot$. Wie groß ist sein Schwarzschild-Radius in Kilometern (rechne mit $2{,}95\\,\\text{km}$ pro Sonnenmasse)?',
              answer: { type: 'number', value: '59', tolerance: 0.5 },
              hints: ['Rechne $r_s = 2{,}95 \\cdot 20$.'],
              steps: ['$r_s = 2{,}95\\,\\text{km} \\cdot 20 = 59\\,\\text{km}$.'],
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Ordne jede Eigenschaft richtig zu: Stellares oder supermassereiches Schwarzes Loch?',
              groups: ['Stellares SL (~5–50 M☉)', 'Supermassereiches SL (Mio.–Mrd. M☉)'],
              items: [
                { text: 'Entsteht beim Kernkollaps (Supernova) eines massereichen Sterns', group: 0 },
                { text: 'Sitzt im Zentrum fast jeder großen Galaxie (z. B. Sgr A*, M87*)', group: 1 },
                { text: 'Spaghettifizierung zerreißt Körper schon weit außerhalb des Ereignishorizonts', group: 0 },
                { text: 'Überquerung des Ereignishorizonts wäre wegen geringer Gezeitenkräfte (∝ 1/M²) lokal kaum spürbar', group: 1 },
              ],
              hints: ['Denke an Entstehungsweg und das $1/M^2$-Gesetz für Gezeitenkräfte am Horizont!'],
              explain: 'Stellare SL sind winzig (zehn bis hundert km) mit mörderischen Gezeiten am Horizont; supermassereiche SL sind sonnensystemgroß mit sanftem Horizont-Übergang.',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Schwarze Löcher und das EHT stimmen? (Wähle alle richtigen)',
              options: [
                'Das Event Horizon Telescope verbindet weltweite Radioteleskope per VLBI zu einem virtuellen Erd-Teleskop.',
                'Der helle Ring auf den EHT-Bildern stammt von extrem heißem, gravitationsgelinstem Plasma *außerhalb* des Ereignishorizonts.',
                'Ein Schwarzes Loch mit gleicher Masse wie die Sonne hätte in 1 AE Entfernung exakt dieselbe Anziehungskraft wie unsere Sonne.',
                'Das EHT fotografierte das Innere der Singularität direkt im sichtbaren Licht.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Kann Licht aus dem Inneren entkommen, und in welchem Wellenlängenbereich misst das EHT?'],
              explain: 'Aus dem Ereignishorizont entkommt keinerlei Signal — das EHT misst Millimeter-Radiowellen (1,3 mm) aus der glühenden Umgebung außerhalb des Horizonts!',
            },
          ],
        }),
      },

      /* ---------- Lektion 16 ---------- */
      {
        id: 'sast-l16',
        title: 'Gravitationswellen & Hawking-Strahlung: LIGO, Kilonovae & Quanten am Horizont',
        goal: 'Die Messung winziger Raumzeit-Wellen mit LIGO verstehen, GW150914 und die Multi-Messenger-Revolution GW170817 deuten sowie Hawking-Strahlung und das Informationsparadoxon einordnen.',
        set: makeSet('sast-l16-set', now, {
          kind: 'math',
          topic: 'Gravitationswellen & Hawking-Strahlung',
          intro: '2015 hörte die Menschheit erstmals das „Zirpen“ zweier verschmelzender Schwarzer Löcher — und am Ereignishorizont prallen Relativität und Quantenphysik in der Hawking-Strahlung aufeinander!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'LIGO-Alarm: Multi-Messenger-Jagd auf eine Verschmelzung',
            role: 'Gravitationswellen-Astronom:in',
            setting: 'Um 12:41 UTC schlagen die LIGO- und Virgo-Detektoren gleichzeitig an: Ein langes Chirp-Signal deutet auf verschmelzende Neutronensterne hin!',
            goal: 'Koordiniere Gravitationswellen-Analyse und elektromagnetische Nachbeobachtung und entschlüssle die Quantenphysik am Ereignishorizont.',
          },
          glossary: [
            { term: 'Gravitationswelle', def: 'Mit Lichtgeschwindigkeit laufende Kräuselung der Raumzeit selbst, ausgesendet von beschleunigten, asymmetrischen Massen (z. B. verschmelzende SL).' },
            { term: 'LIGO', def: 'Laser Interferometer Gravitational-Wave Observatory — zwei 4 km lange L-förmige Laser-Interferometer in den USA, die Längenänderungen von 10⁻¹⁸ m messen.' },
            { term: 'Multi-Messenger-Astronomie', def: 'Gleichzeitige Beobachtung desselben kosmischen Ereignisses über verschiedene Boten: Gravitationswellen, Licht (Gamma bis Radio) und Neutrinos.' },
            { term: 'Kilonova', def: 'Helle Explosion bei der Verschmelzung zweier Neutronensterne, in der über schnellen Neutroneneinfang (r-Prozess) schwere Elemente wie Gold und Platin entstehen.' },
            { term: 'Hawking-Strahlung', def: 'Von Stephen Hawking (1974) vorhergesagte thermische Quantenstrahlung am Ereignishorizont mit Temperatur T_H ∝ 1/M.' },
          ],
          hook: {
            title: 'Erst tippen: Wie winzig ist die von LIGO gemessene Längenänderung?',
            text: 'Wenn eine Gravitationswelle durch einen **4 Kilometer** langen LIGO-Laserarm rauscht, dehnt und staucht sie den Raum um den relativen Faktor $h = \\Delta L / L \\approx 10^{-21}$. Wie groß ist diese tatsächliche Längenänderung $\\Delta L$ ungefähr?',
            analogy: 'Das entspricht der Kunst, den Abstand zwischen der Erde und dem 4,2 Lichtjahre entfernten Stern Proxima Centauri auf die Breite eines einzigen menschlichen Haares genau zu messen!',
            check: {
              type: 'choice',
              q: 'Wie groß ist $\\Delta L \\approx 4 \\cdot 10^{-18}\\,\\text{m}$ im Vergleich zu einem einzelnen Proton (Durchmesser $\\approx 10^{-15}\\,\\text{m}$)?',
              options: [
                'Etwa so groß wie ein menschliches Haar',
                'Etwa ein Tausendstel eines Protonendurchmessers!',
                'Etwa so groß wie ein ganzes Atom',
              ],
              correct: 1,
              why: 'Unfassbare Ingenieurskunst: $10^{-18}\\,\\text{m}$ ist rund 1.000-mal kleiner als ein einziges Proton — und LIGO misst das zuverlässig per Laser-Interferenz!',
            },
          },
          bites: [
            {
              title: 'LIGO-Interferometrie & der historische „Chirp“ GW150914',
              text: 'Wenn zwei Schwarze Löcher einander immer enger umkreisen, verlieren sie Bahnenergie als **Gravitationswellen** — Kräuselungen der Raumzeit selbst, die sich mit **Lichtgeschwindigkeit $c$** ausbreiten und den Raum abwechselnd in einer Achse strecken und in der senkrechten Achse stauchen. **LIGO** teilt einen Laserstrahl in zwei senkrechte **4-km-Arme**: Ohne Welle löschen sich die zurückkehrenden Strahlen am Detektor exakt aus; zieht eine Gravitationswelle durch, verschiebt sich die Interferenz winzig! Am **14. September 2015** gelang der Erstnachweis (**GW150914**): Zwei Schwarze Löcher mit **$36\\,M_\\odot$** und **$29\\,M_\\odot$** verschmolzen in 1,3 Mrd. Lj Entfernung zu einem **$62\\,M_\\odot$**-Loch. Die fehlenden **$3\\,M_\\odot$** wurden in Sekundenbruchteilen nach $E = mc^2$ als reine Raumzeit-Wellen abgestrahlt — kurzzeitig heller als alle Sterne des beobachtbaren Universums zusammen!',
              analogy: 'Wie zwei Schlittschuhläufer auf einem Trampolin, die sich immer schneller umkreisen und dabei Wellen durch das Sprungtuch schicken.',
              takeaway: 'Gravitationswellen dehnen und stauchen den Raum selbst; bei GW150914 wurden $3\\,M_\\odot c^2$ in einem Sekundenbruchteil abgestrahlt.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum braucht ein Gravitationswellen-Detektor wie LIGO zwei *senkrecht* zueinander stehende Laserarme?',
                options: [
                  'Weil eine Gravitationswelle den Raum entlang einer Achse streckt und gleichzeitig entlang der senkrechten Achse staucht — die Laufzeitdifferenz wird per Interferenz sichtbar',
                  'Weil Laserlicht nur um 90°-Ecken reflektiert werden kann',
                  'Weil ein Arm für Nordlichter und der andere für Sterne gedacht ist',
                ],
                correct: 0,
                why: 'Genau! Dieser Quadrupol-Charakter (strecken in x, stauchen in y) erzeugt eine winzige Phasenverschiebung zwischen beiden Laserstrahlen.',
              },
            },
            {
              title: 'GW170817: Multi-Messenger-Astronomie & der Ursprung des Goldes',
              text: 'Verschmelzende Schwarze Löcher im Vakuum bleiben für normale Teleskope unsichtbar. Doch am **17. August 2017 (GW170817)** registrierten LIGO und Virgo ein ~100 Sekunden langes Signal zweier **Neutronensterne** — und nur **1,7 Sekunden** später schlug das Fermi-Weltraumteleskop mit einem **Gammablitz** an! Weltweit über 70 Observatorien schwenkten zur Galaxie NGC 4993 und beobachteten eine **Kilonova**: Im glühenden, neutronenreichen Auswurf entstanden durch schnellen Neutroneneinfang (**r-Prozess**) tausende Erdmassen schwerer Elemente wie **Gold, Platin und Uran**. Die **Multi-Messenger-Astronomie** (Gravitationswellen + Licht) war geboren — und bewies nebenbei auf 15 Nachkommastellen genau, dass Gravitationswellen exakt mit Lichtgeschwindigkeit reisen!',
              analogy: 'Vor 2017 sahen wir das Universum wie einen Stummfilm; mit LIGO und GW170817 bekamen wir plötzlich Bild *und* Tonspur gleichzeitig!',
              takeaway: 'GW170817 verband Gravitationswellen erstmals mit Licht (Gammablitz + Kilonova) und löste das Rätsel um die Herkunft von Gold und Platin.',
              check: {
                type: 'tf',
                statement: 'Die Beobachtung von GW170817 zeigte, dass bei der Verschmelzung zweier Neutronensterne schwere Elemente wie Gold und Platin entstehen.',
                answer: true,
                why: 'Richtig! Im Spektrum der Kilonova wurden frisch geschmiedete schwere r-Prozess-Elemente (Lanthanide, Gold, Platin) direkt nachgewiesen.',
              },
            },
            {
              title: 'Hawking-Strahlung & das Informationsparadoxon',
              text: 'Klassisch (nach reiner ART) sind Schwarze Löcher perfekt schwarz und ewig. Doch **Stephen Hawking (1974)** kombinierte ART mit **Quantenfeldtheorie** am Ereignishorizont und entdeckte Sensationelles: Durch Quantenfluktuationen nahe dem Horizont sendet ein Schwarzes Loch schwache Wärmestrahlung aus (**Hawking-Strahlung**) und verliert dabei winzige Mengen Masse! Die **Hawking-Temperatur** ist dabei umgekehrt proportional zur Masse:\n$$T_H \\propto \\frac{1}{M}$$\nEin stellares SL hat nur ~60 Nanokelvin (viel kälter als die kosmische Hintergrundstrahlung, es wächst also heute noch!), während winzige mikroskopische SL glühend heiß wären und explosionsartig verdampfen würden. Tiefstes ungelöstes Rätsel: Wenn das Schwarze Loch nach $10^{67}$ Jahren komplett in rein thermische Strahlung verdampft — wohin verschwindet die **Quanteninformation** der hineingefallenen Materie (**Informationsparadoxon**)?',
              pitfall: 'Verwechsle Hawking-Strahlung nie mit der hellen Akkretionsscheibe! Die Akkretionsscheibe ist heißes klassisches Gas *außerhalb*; Hawking-Strahlung ist für astronomische SL extrem schwach und noch nicht direkt gemessen.',
              takeaway: 'Hawking-Strahlung zeigt $T_H \\propto 1/M$: Je kleiner ein Schwarzes Loch, desto heißer strahlt es und desto schneller verdampft es.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welches Schwarze Loch besitzt laut Hawking-Formel $T_H \\propto 1/M$ die **höhere** Hawking-Temperatur?',
                options: [
                  'Ein supermassereiches Schwarzes Loch wie M87* ($6{,}5\\,\\text{Mrd.}\\,M_\\odot$)',
                  'Ein winziges hypothetisches primordiales Schwarzes Loch von der Masse eines Berges',
                  'Alle Schwarzen Löcher haben exakt dieselbe Hawking-Temperatur von 2,7 K',
                ],
                correct: 1,
                why: 'Wegen $T_H \\propto 1/M$ strahlen kleinere Massen viel heißer! Gigantische SL sind extrem kalt (Billionstel Kelvin), winzige SL wären strahlend heiß.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei charakteristischen Phasen einer Verschmelzung kompakter Objekte im LIGO-Signal („Chirp“).',
              diagram: {
                type: 'flow',
                title: 'Signalverlauf einer Gravitationswelle (Chirp)',
                steps: [
                  'Inspiral: Umkreisung immer schneller & enger',
                  'Merger: Verschmelzung bei maximaler Amplitude',
                  'Ringdown: Neues SL schwingt ab & wird ruhig',
                  'LIGO-Interferenz: Winzige ΔL-Verschiebung gemessen',
                ],
                highlight: 'Merger: Verschmelzung bei maximaler Amplitude',
              },
            },
            {
              caption: 'Gegenüberstellung von zwei völlig verschiedenen Strahlungsquellen an Schwarzen Löchern.',
              diagram: {
                type: 'compare',
                title: 'Akkretionsscheibe vs. Hawking-Strahlung',
                columns: [
                  {
                    title: 'Akkretionsscheibe',
                    items: ['Klassische Physik (Reibung & Magnetfelder)', 'Entsteht weit außerhalb von r_s', 'Extrem hell (Röntgen, Radio — mit EHT sichtbar!)'],
                  },
                  {
                    title: 'Hawking-Strahlung',
                    items: ['Quantenfeldtheorie am Ereignishorizont', 'Temperatur T_H ∝ 1/M (kleiner = heißer)', 'Für stellare SL ~60 nK (bisher rein theoretisch)'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Bei der ersten Gravitationswellen-Detektion **GW150914** verschmolzen zwei Schwarze Löcher mit $m_1 = 36\\,M_\\odot$ und $m_2 = 29\\,M_\\odot$ zu einem finalen Schwarzen Loch mit $m_{\\text{end}} = 62\\,M_\\odot$. Wie viel Prozent der gesamten Anfangsmasse wurden in reine Gravitationswellen-Energie umgewandelt?',
            steps: [
              'Gesamtmasse vor der Verschmelzung: $m_{\\text{ges}} = 36\\,M_\\odot + 29\\,M_\\odot = 65\\,M_\\odot$.',
              'Abgestrahlter Massendefekt: $\\Delta m = 65\\,M_\\odot - 62\\,M_\\odot = 3\\,M_\\odot$ (Energie $E = 3\\,M_\\odot c^2$).',
              'Prozentualer Anteil: $\\frac{3}{65} \\approx 0{,}0462 = 4{,}6\\,\\%$.',
              'Zum Vergleich: Kernfusion in der Sonne wandelt nur etwa $0{,}7\\,\\%$ der Masse in Energie um — eine SL-Verschmelzung ist mehr als 6-mal effizienter!',
            ],
            answer: '**$3\\,M_\\odot$** bzw. rund **$4{,}6\\,\\%$** der Gesamtmasse wurden in Sekundenbruchteilen als Gravitationswellen abgestrahlt.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum wiegt das entstandene Schwarze Loch weniger als die Summe der beiden einzelnen?',
              options: [
                'Weil $3\\,M_\\odot$ nach Einsteins $E = mc^2$ als Gravitationswellen-Energie ins All abgestrahlt wurden',
                'Weil Materie aus dem Inneren herausgeschleudert wurde',
                'Weil LIGO die Massen nur schätzen konnte und sich verrechnet hat',
              ],
              correct: 0,
              explain: 'Bindungs- und Bahnenergie verlassen das System als Gravitationswellen — nach $E = mc^2$ entspricht diese Energie genau dem Massendefekt von $3\\,M_\\odot$!',
            },
            whatIf: {
              question: 'Warum beobachtete man bei GW150914 (SL + SL) keinen hellen Lichtblitz, bei GW170817 (NS + NS) aber sehr wohl?',
              answer: 'Zwei isolierte Schwarze Löcher bestehen nur aus gekrümmter Vakuum-Raumzeit ohne Materie; Neutronensterne hingegen zerreißen sich beim Zusammenstoß und schleudern glühende, radioaktive Materie ins All (Kilonova)!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Bei einer fiktiven Verschmelzung zweier Schwarzer Löcher mit $m_1 = 30\\,M_\\odot$ und $m_2 = 25\\,M_\\odot$ entsteht ein End-Loch von $52{,}5\\,M_\\odot$. Wie viele Sonnenmassen ($M_\\odot$) wurden als Gravitationswellen abgestrahlt?',
              answer: { type: 'number', value: '2.5', tolerance: 0.05 },
              hints: ['Addiere beide Ausgangsmassen und ziehe die Endmasse ab.'],
              steps: ['$(30 + 25) - 52{,}5 = 55 - 52{,}5 = 2{,}5\\,M_\\odot$.'],
            },
            {
              type: 'order',
              afterBite: 1,
              level: 2,
              prompt: 'Bringe die Stationen des historischen Multi-Messenger-Ereignisses **GW170817** in die zeitlich richtige Reihenfolge.',
              items: [
                'Zwei Neutronensterne umkreisen einander immer enger (Inspiral-Chirp in LIGO/Virgo)',
                'Verschmelzung der Neutronensterne & Auswurf extrem neutronenreicher Materie',
                '1,7 Sekunden nach dem GW-Peak registriert Fermi einen kurzen Gammablitz',
                'Optische Teleskope entdecken die glühende Kilonova in Galaxie NGC 4993',
                'Spektren belegen die Bildung schwerer Elemente wie Gold und Platin (r-Prozess)',
              ],
              hints: ['Erst kommt das Gravitationswellensignal, dann der Gammablitz, danach die optische Kilonova-Entdeckung und die Spektralanalyse.'],
              explain: 'Diese lückenlose Kette vom GW-Chirp über den Gammablitz bis zur Spektroskopie markierte die Geburtsstunde der Multi-Messenger-Astronomie.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'In dieser Erklärung zur Hawking-Strahlung steckt ein klassischer Fehler. Finde ihn!',
              steps: [
                'Nach Stephen Hawking (1974) erzeugen Quanteneffekte am Ereignishorizont schwache thermische Strahlung.',
                'Dadurch verlieren Schwarze Löcher ganz langsam Energie und damit Masse.',
                'Je massereicher ein Schwarzes Loch ist, desto höher ist seine Hawking-Temperatur — deshalb verdampft M87* viel schneller als ein kleines stellares Schwarzes Loch.',
              ],
              errorIndex: 2,
              fixes: [
                'Genau umgekehrt! Die Hawking-Temperatur ist umgekehrt proportional zur Masse ($T_H \\propto 1/M$) — kleinere Schwarze Löcher sind viel heißer und verdampfen drastisch schneller.',
                'Hawking-Strahlung lässt Schwarze Löcher nicht schrumpfen, sondern wachsen.',
                'Hawking-Strahlung stammt aus der Kernfusion im Inneren des Schwarzen Lochs.',
              ],
              correctFix: 0,
              hints: ['Erinnere dich an die Formel $T_H \\propto 1/M$!'],
              explain: 'Weil $T_H \\propto 1/M$ und die Lebensdauer mit $M^3$ skaliert, leben riesige SL fast unvorstellbar lang ($\\sim 10^{100}$ Jahre), während mikroskopische SL sofort verdampfen.',
            },
            {
              type: 'cloze',
              afterBite: 0,
              level: 2,
              prompt: 'Fülle die Fachbegriffe zur Gravitationswellen-Forschung und Multi-Messenger-Astronomie ein.',
              text: 'Die beiden 4-km-Arme von {{1}} messen winzige Raumzeit-Dehnungen per Laser-Interferenz. Als 2017 zwei Neutronensterne verschmolzen, löste das Ereignis eine leuchtende {{2}} aus, in der schwere Elemente wie Gold und Platin entstanden.',
              gaps: [['LIGO'], ['Kilonova']],
              distractors: ['Supernova', 'Hubble'],
              hints: ['Das US-Observatorium heißt LIGO; die Neutronenstern-Explosion ist rund tausendmal heller als eine klassische Nova (Kilo-nova).'],
              explain: 'LIGO/Virgo hörten die Raumzeit-Welle, und optische Teleskope sahen die Kilonova als Schmiede schwerer Elemente.',
            },
            {
              type: 'scenario',
              level: 3,
              prompt: 'Boss-Mission: LIGO-Echtzeitalarm! Du leitest das Multi-Messenger-Koordinationsteam und hast nur Minuten, um die Entdeckung des Jahrzehnts zu sichern.',
              start: 'alarm',
              meters: [
                { id: 'conf', label: 'Konfidenz', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'sci', label: 'Wissenschaftswert', init: 40, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 'alarm',
                  text: '12:41 UTC: LIGO-Hanford und LIGO-Livingston melden einen 90 Sekunden langen Chirp — deutlich länger und masseärmer als typische Schwarze-Loch-Verschmelzungen. Was tust du als Erstes?',
                  choices: [
                    {
                      text: 'Sofort Virgo-Daten (Italien) zur Triangulation hinzuziehen und auf Neutronenstern-Verschmelzung prüfen',
                      next: 'gamma',
                      score: 2,
                      feedback: 'Perfekt! Mit drei Detektoren (Triangulation über Laufzeitdifferenzen) schrumpft das Himmelsfeld von tausenden auf ~30 Quadratgrad!',
                      effects: { conf: 25, sci: 20 },
                    },
                    {
                      text: 'Ohne Richtungsbestimmung sofort eine Pressemitteilung über ein Schwarzes Loch veröffentlichen',
                      next: 'gamma',
                      score: 0,
                      feedback: 'Zu voreilig! Ein 90-Sekunden-Chirp weist auf leichte Neutronensterne hin, und ohne Virgo-Triangulation finden optische Teleskope das Ziel kaum.',
                      effects: { conf: -20, sci: -10 },
                    },
                  ],
                },
                {
                  id: 'gamma',
                  text: 'Treffer! Nur 1,7 Sekunden nach dem GW-Maximum meldet der Fermi-Satellit einen kurzen Gammablitz aus exakt derselben Himmelsregion. Welche Teleskope alarmierst du jetzt prioritär?',
                  choices: [
                    {
                      text: 'Optische & Infrarot-Teleskope auf der Südhalbkugel auf Galaxien im 30°-Suchfeld ansetzen (Kilonova-Suche)',
                      next: 'spec',
                      score: 2,
                      feedback: 'Genial! Nach wenigen Stunden blitzt ein neuer Lichtpunkt am Rand einer 130 Mio. Lj entfernten Galaxie auf — die Kilonova ist gefunden!',
                      effects: { conf: 20, sci: 25 },
                    },
                    {
                      text: 'Nur Röntgenteleskope in drei Wochen planen — optisches Licht entsteht bei Neutronensternen nicht',
                      next: 'spec',
                      score: 0,
                      feedback: 'Verpasste Chance! Das optische Nachglühen einer Kilonova verblasst innerhalb weniger Tage ins Infrarote und muss sofort erfasst werden.',
                      effects: { conf: -10, sci: -15 },
                    },
                  ],
                },
                {
                  id: 'spec',
                  text: 'Die Kilonova färbt sich innerhalb von Tagen auffällig von blau nach tiefrot. Welche abschließende Auswertung krönt die Mission?',
                  choices: [
                    {
                      text: 'Infrarot-Spektren aufnehmen, um r-Prozess-Linien schwerer Elemente (Gold, Platin, Lanthanide) nachzuweisen und die GW-Geschwindigkeit mit c zu vergleichen',
                      score: 2,
                      feedback: 'Nobelpreiswürdige Auswertung! Spektren beweisen die Gold-Schmiede im All, und die 1,7 s Differenz über 130 Mio. Lj bestätigt v_GW = c mit Rekordpräzision!',
                      effects: { conf: 15, sci: 20 },
                    },
                    {
                      text: 'Den roten Farbton einfach als Hawking-Strahlung des neuen Neutronensterns abhaken',
                      score: 0,
                      feedback: 'Physikalisch falsch! Hawking-Strahlung tritt nur an Schwarzen Löchern auf und ist viel zu schwach — die Rotfärbung stammt von radioaktiven Lanthaniden.',
                      effects: { conf: -15, sci: -10 },
                    },
                  ],
                },
              ],
              hints: ['Nutze Triangulation mit Virgo, schnelle optische Kilonova-Nachbeobachtung und Infrarot-Spektroskopie für schwere r-Prozess-Elemente.'],
              explain: 'Genau diese perfekte Zusammenarbeit aus LIGO, Virgo, Fermi und optischen/IR-Teleskopen gelang am 17. August 2017 bei GW170817!',
            },
          ],
        }),
      },
    ],
    test: makeSet('sast-st4-test', now, {
      kind: 'math',
      topic: 'Stufentest Stufe 4: Schwarze Löcher & Relativität',
      intro: '5 präzise Prüfungsaufgaben zu Lorentz-Faktor, GPS-Relativität, Schwarzschild-Radius, Gravitationswellen und Hawking-Strahlung!',
      tasks: [
        {
          type: 'calc',
          problem: 'Ein Raumschiff fliegt mit $v = 0{,}8c$ ($\\gamma = \\frac{5}{3}$). Eine von der Erde aus $15\\,\\text{Lj}$ lange Strecke erscheint der Crew durch Längenkontraktion wie viele Lichtjahre lang ($L = L_0 / \\gamma$)?',
          answer: { type: 'number', value: '9', tolerance: 0.1 },
          hints: ['Teile $15$ durch $\\frac{5}{3}$ (also $15 \\cdot \\frac{3}{5}$).'],
          steps: ['$L = \\frac{15\\,\\text{Lj}}{5/3} = 15 \\cdot \\frac{3}{5} = 9\\,\\text{Lj}$.'],
        },
        {
          type: 'calc',
          problem: 'Berechne den Schwarzschild-Radius (in km) eines Schwarzen Lochs mit exakt $M = 10\\,M_\\odot$ ($r_s = 2{,}95\\,\\text{km} \\cdot M/M_\\odot$).',
          answer: { type: 'number', value: '29.5', tolerance: 0.2 },
          hints: ['Multipliziere $2{,}95\\,\\text{km}$ mit $10$.'],
          steps: ['$r_s = 2{,}95\\,\\text{km} \\cdot 10 = 29{,}5\\,\\text{km}$.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jeden Effekt der richtigen Theorie zu: Spezielle Relativität (SRT), Allgemeine Relativität (ART) oder Quantenphysik am Horizont?',
          groups: ['SRT (Tempo nahe c)', 'ART (Raumzeitkrümmung)', 'Quanten + ART (Horizont)'],
          items: [
            { text: 'Myonen-Lebensdauer dehnt sich durch $v \\approx 0{,}995c$', group: 0 },
            { text: 'Einstein-Ring durch Lichtablenkung an einem Galaxienhaufen', group: 1 },
            { text: 'GPS-Uhren laufen durch geringere Schwerkraft +45 µs/Tag schneller', group: 1 },
            { text: 'Hawking-Strahlung mit Temperatur $T_H \\propto 1/M$', group: 2 },
            { text: 'Längenkontraktion eines schnellen Raumschiffs entlang der Flugrichtung', group: 0 },
          ],
          hints: ['Tempo = SRT, Gravitation/Krümmung = ART, Verdampfung = Hawking (Quanten + ART).'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in diesem Vergleich zwischen stellaren und supermassereichen Schwarzen Löchern.',
          steps: [
            'Der Schwarzschild-Radius wächst linear mit der Masse: $r_s \\propto M$.',
            'Deshalb hat M87* ($6{,}5\\,\\text{Mrd.}\\,M_\\odot$) einen Horizont größer als unser Sonnensystem.',
            'Weil M87* Milliarden Mal schwerer ist, sind die Gezeitenkräfte direkt an seinem Ereignishorizont auch Milliarden Mal tödlicher als bei einem stellaren Schwarzen Loch.',
          ],
          errorIndex: 2,
          fixes: [
            'Gezeitenkräfte am Horizont gehen mit $1/M^2$ — bei M87* sind sie am Horizont winzig, während stellare SL bereits außen spaghettifizieren.',
            'Der Schwarzschild-Radius ist für alle Massen gleich groß.',
            'M87* hat überhaupt keinen Ereignishorizont.',
          ],
          correctFix: 0,
          hints: ['Prüfe, wie $F_{\\text{Gezeit}} \\propto M / r_s^3$ skaliert, wenn $r_s \\propto M$ gilt!'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 4 sind fachlich korrekt? (Wähle alle richtigen)',
          options: [
            'Ohne SRT- und ART-Korrektur (+38 µs/Tag) würde GPS täglich rund 11,4 km Positionsfehler ansammeln.',
            'Bei GW150914 wurden rund 3 Sonnenmassen nach $E = mc^2$ als Gravitationswellen abgestrahlt.',
            'GW170817 verband Gravitationswellen erstmals mit einem Gammablitz und einer Kilonova (Ursprung von Gold/Platin).',
            'Nach der Hawking-Formel verdampfen supermassereiche Schwarze Löcher deutlich schneller als kleine Schwarze Löcher.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Welches SL ist heißer — ein kleines oder ein riesiges?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 4: Relativitäts-Dossier für eine Extrem-Raumfahrt-Studie',
      brief: 'Ein fiktives Forschungsinstitut plant ein populärwissenschaftliches Fach-Dossier über vier relativistische Phänomene im Universum: (1) interstellarer Flug mit $0{,}8c$, (2) GPS-Navigation im Erdorbit, (3) sicherer Vorbeiflug an Sgr A* vs. Cygnus X-1 und (4) Multi-Messenger-Beobachtung einer Neutronenstern-Verschmelzung.',
      steps: [
        'Rechne für eine 12-Lichtjahre-Reise bei $v = 0{,}8c$ ($\\gamma = 5/3$) exakt Erdzeit, Borduhr-Eigenzeit und kontrahierte Flugstrecke vor.',
        'Erkläre für GPS die beiden gegensätzlichen Effekte (SRT $-7\\,\\mu\\text{s/Tag}$ vs. ART $+45\\,\\mu\\text{s/Tag}$) und begründe, warum der Netto-Fehler von $+38\\,\\mu\\text{s/Tag}$ rund 11,4 km Drift erzeugt.',
        'Vergleiche Sgr A* ($4{,}3 \\cdot 10^6\\,M_\\odot$) und Cygnus X-1 ($21\\,M_\\odot$) anhand von Schwarzschild-Radius $r_s$, EHT-Beobachtbarkeit und Spaghettifizierungs-Gefahr am Horizont.',
        'Erläutere, wie LIGO/Virgo und optische Teleskope bei GW170817 zusammenwirkten und grenze klassische Akkretionsstrahlung sauber von Hawking-Strahlung ab.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Fehlerfreie SRT-Rechnung (γ = 5/3, Erdzeit 15 J., Eigenzeit 9 J., Strecke 7,2 Lj)', points: 3 },
        { criterion: 'Präzise Trennung von SRT und ART beim GPS inkl. 11,4-km-Begründung', points: 2 },
        { criterion: 'Korrekte Schwarzschild-Radien und 1/M²-Gezeitenkraft-Vergleich für Sgr A* vs. Cygnus X-1', points: 3 },
        { criterion: 'Stimmige Darstellung von LIGO, Multi-Messenger (GW170817/Kilonova) und Hawking-Strahlung (T_H ∝ 1/M)', points: 2 },
      ],
      starter: '1. Interstellarer Flug (12 Lj bei 0,8c):\n- γ = ...\n- Erdzeit / Borduhr / kontrahierte Strecke: ...\n\n2. GPS-Relativität:\n...\n\n3. Sgr A* vs. Cygnus X-1 (r_s & Gezeitenkräfte):\n...\n\n4. Gravitationswellen & Hawking-Strahlung:\n...',
      solution:
        '1. Interstellarer Flug: Bei v = 0,8c ist γ = 1/√(1−0,64) = 5/3 ≈ 1,67. Erdzeit Δt = 12 Lj / 0,8c = 15 Jahre. Borduhr-Eigenzeit Δt₀ = 15 / (5/3) = 9 Jahre. Für die Crew schrumpft die Strecke auf L = 12 / (5/3) = 7,2 Lj (7,2 / 0,8 = 9 Jahre).\n2. GPS: Bahntempo (3,9 km/s) bremst Uhren per SRT um −7 µs/Tag; Höhe (20.200 km, schwächeres Schwerefeld) beschleunigt sie per ART um +45 µs/Tag → Netto +38 µs/Tag. Mit c = 300 m/µs ergäbe das 38 · 300 m = 11,4 km Positionsfehler täglich.\n3. Schwarze Löcher: Cygnus X-1 (21 M☉) hat r_s ≈ 62 km; Sgr A* (4,3 Mio. M☉) hat r_s ≈ 12,7 Mio. km (vom EHT per erdgroßer VLBI-Interferometrie abgebildet). Da Gezeitenkräfte am Horizont als 1/M² skalieren, zerreißt Cygnus X-1 Objekte schon weit außen, während der Horizont von Sgr A* lokal deutlich sanfter ist.\n4. GW & Hawking: LIGO/Virgo messen Raumzeit-Dehnung h ~ 10⁻²¹ über 4-km-Laserarme. GW170817 kombinierte erstmals den Neutronenstern-Chirp mit Gammablitz und Kilonova (r-Prozess-Ursprung von Gold/Platin). Im Gegensatz zur extrem hellen Akkretionsscheibe außen ist Hawking-Strahlung ein winziger Quanteneffekt am Horizont mit T_H ∝ 1/M (kleine SL sind heißer).',
    },
  };

  /* ============================================================================
     STUFE 5: GALAXIEN, DUNKLE MATERIE & KOSMOLOGIE
     ============================================================================ */

  const s5: Stage = {
    id: 'sast-st5',
    name: 'Stufe 5: Galaxien, Dunkle Materie & Kosmologie',
    goal: 'Aufbau der Milchstraße und Hubble-Sequenz sicher einordnen, die Belege für Dunkle Materie (Rotationskurven, Bullet Cluster) durchdringen, Urknall, Hubble-Lemaître-Gesetz & CMB quantitativ anwenden sowie Dunkle Energie und kosmische Zukunftsszenarien vergleichen.',
    sheet: `# Astronomie & Astrophysik Stufe 5 – Spickzettel

- **Unsere Milchstraße & Galaxientypen:**
  - **Milchstraße:** Balkenspiralgalaxie (**SBbc**), Durchmesser ~100.000 Lichtjahre, 100–400 Mrd. Sterne. Unsere Sonne liegt ~26.000 Lj vom Zentrum im **Orion-Arm** und braucht ~230 Mio. Jahre für ein **galaktisches Jahr**.
  - **Hubble-Sequenz („Stimmgabel“):** **Elliptische (E0–E7)** (alt, rötlich, kaum Gas/Sternentstehung), **Linsenförmige (S0)**, **Spiral- (Sa–Sc) & Balkenspiralgalaxien (SBa–SBc)** (junge blaue Sterne in Dichtewellen-Spiralarmen), **Irreguläre (Irr)** (z. B. Magellansche Wolken).
  - **Lokale Gruppe:** Milchstraße, **Andromeda (M31)** (~2,5 Mio. Lj entfernt) und **Dreiecksnebel (M33)**. In ~4,5 Mrd. Jahren verschmelzen Milchstraße & M31 zu „Milkomeda“ — wegen riesiger Sternabstände gibt es fast keine direkten Sternkollisionen!
- **Dunkle Materie (~27 % des Universums):**
  - **Flache Rotationskurven (Vera Rubin):** Ohne Dunkle Materie müsste die Bahngeschwindigkeit außen nach Kepler fallen ($v \\propto 1/\\sqrt{r}$); gemessen bleibt $v(r) \\approx \\text{const.}$ → unsichtbarer **Dunkle-Materie-Halo**!
  - **Bullet Cluster (1E 0657-56):** Beim Zusammenstoß zweier Galaxienhaufen bremst das heiße Röntgengas in der Mitte ab, während die Hauptmasse (sichtbar via **Gravitationslinsen**) ungebremst durchfliegt → starker Beleg für kollisionsarme Teilchen-Dunkle-Materie.
  - **Kandidaten:** Kalte, nicht-baryonische Teilchen (**WIMPs**, **Axionen**); rein baryonische Objekte (MACHOs, Staub) sind durch Mikrolinsen & CMB als Hauptanteil ausgeschlossen.
- **Urknall, Expansion & Kosmische Hintergrundstrahlung (CMB):**
  - **Hubble-Lemaître-Gesetz:** $v = H_0 \\cdot d$ ($H_0 \\approx 70\\,\\text{km/(s}\\cdot\\text{Mpc)}$; aktuelle „Hubble-Spannung“ zwischen ~67,4 aus CMB und ~73 aus lokaler Entfernungsleiter).
  - **Kosmologische Rotverschiebung:** Nicht Galaxien „fliegen durch den Raum“, sondern der **Raum selbst expandiert** ($1 + z = \\lambda_{\\text{beob}} / \\lambda_{\\text{emit}}$) — es gibt kein räumliches Explosionszentrum!
  - **Frühes Universum:** **Primordiale Nukleosynthese** (erste ~3 Min.: ~75 % H, ~25 % He-4 nach Masse) → **Rekombination** (~380.000 Jahre, $T \\approx 3.000\\,\\text{K}$, All wird durchsichtig) → heutige **CMB** bei exakt **$2{,}725\\,\\text{K}$** (Mikrowellen, $\\Delta T / T \\sim 10^{-5}$ Keime aller Galaxien!).
- **Dunkle Energie & Schicksal des Universums:**
  - **Beschleunigte Expansion (1998):** Ferne **Typ-Ia-Supernovae** (Standardkerzen) erschienen *lichtschwächer* (weiter entfernt) als bei abgebremster Expansion erwartet!
  - **Energiebudget (Planck):** **~5 %** normale baryonische Materie · **~27 %** Dunkle Materie · **~68 %** Dunkle Energie ($\\Lambda$).
  - **Kosmische Inflation:** Winziger Bruchteil nach dem Urknall ($10^{-36}$–$10^{-32}\\,\\text{s}$) löst Horizont- und Flachheitsproblem.
  - **Zukunft:** **Big Freeze / Wärmetod** ($w = -1$, Favorit der Daten) vs. **Big Rip** ($w < -1$, Phantom-Energie) vs. **Big Crunch** (Wiederkollaps).`,
    lessons: [
      /* ---------- Lektion 17 ---------- */
      {
        id: 'sast-l17',
        title: 'Unsere Milchstraße & Galaxientypen: Hubble-Sequenz & Andromeda-Kollision',
        goal: 'Die Struktur unserer Milchstraße beschriften, Galaxien nach der Hubble-Sequenz klassifizieren und die Dynamik der Lokalen Gruppe samt Andromeda-Verschmelzung verstehen.',
        set: makeSet('sast-l17-set', now, {
          kind: 'math',
          topic: 'Milchstraße, Hubble-Sequenz & Lokale Gruppe',
          intro: 'Wir leben auf einem kleinen Planeten in einem Vorort einer gewaltigen Balkenspirale aus hunderten Milliarden Sternen — und unsere Nachbargalaxie Andromeda rast mit 110 km/s auf uns zu!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Galaktische Kartografie der Lokalen Gruppe',
            role: 'Extragalaktische Astronom:in',
            setting: 'Neue Tiefenaufnahmen zeigen tausende Galaxien unterschiedlicher Formen sowie präzise Eigenbewegungen der Andromeda-Galaxie M31.',
            goal: 'Kartiere den Aufbau unserer Milchstraße, ordne Galaxien in die Hubble-Sequenz ein und prognostiziere die Kollision mit Andromeda.',
          },
          glossary: [
            { term: 'Milchstraße', def: 'Unsere Heimatgalaxie — eine Balkenspiralgalaxie (Typ SBbc) mit ca. 100.000 Lichtjahren Durchmesser und 100–400 Milliarden Sternen.' },
            { term: 'Galaktisches Jahr', def: 'Die Zeit, die unsere Sonne für einen vollständigen Umlauf um das Zentrum der Milchstraße braucht: rund 230 Millionen Jahre.' },
            { term: 'Hubble-Sequenz', def: 'Morphologische Klassifikation von Galaxien (Stimmgabel-Diagramm) in Elliptische (E), Linsenförmige (S0), Spiral- (S/SB) und Irreguläre (Irr).' },
            { term: 'Dichtewelle', def: 'Wellenförmige Verdichtung von Gas und Sternen in Spiralgalaxien, die junge, kurzlebige blaue Sterne entlang der Spiralarme auslöst.' },
            { term: 'Lokale Gruppe', def: 'Gravitationell gebundener Galaxienverbund von ~10 Mio. Lj Durchmesser, dominiert von Andromeda (M31), Milchstraße und M33.' },
          ],
          hook: {
            title: 'Erst schätzen: Wie oft stößt ein Stern bei der Andromeda-Kollision direkt mit einem anderen zusammen?',
            text: 'In rund **4,5 Milliarden Jahren** kollidiert unsere Milchstraße (~200 Mrd. Sterne) mit der noch größeren Andromeda-Galaxie (~1 Billion Sterne). Wie wahrscheinlich ist es, dass unsere Sonne dabei direkt mit einem anderen Stern zusammenstößt?',
            analogy: 'Schrumpfe unsere Sonne auf die Größe einer 1-Cent-Münze in Berlin — dann liegt der nächste Nachbarstern Proxima Centauri als nächste Münze erst in Paris!',
            check: {
              type: 'choice',
              q: 'Wie häufig sind direkte Stern-zu-Stern-Kollisionen beim Verschmelzen von Milchstraße und Andromeda?',
              options: [
                'Fast jeder zweite Stern kollidiert in einem gigantischen Feuerball',
                'Praktisch null — die Abstände zwischen Sternen sind milliardenfach größer als ihre Durchmesser!',
                'Genau 50 % der Sterne verschmelzen zu Schwarzen Löchern',
              ],
              correct: 1,
              why: 'Galaxien bestehen fast nur aus leerem Raum! Die Sterne fliegen wie zwei Mückenschwärme aneinander vorbei, während die riesigen Gaswolken komprimiert werden und neue Sternentstehung („Starburst“) zünden.',
            },
          },
          bites: [
            {
              title: 'Unsere kosmische Heimat: Aufbau der Milchstraße',
              text: 'Unsere **Milchstraße** ist eine **Balkenspiralgalaxie (Typ SBbc)** mit rund **100.000 Lichtjahren** Durchmesser. In ihrem Zentrum liegt der dicht bevölkerte **Bulge** mit einem länglichen Sternenbalken und dem supermassereichen Schwarzen Loch **Sagittarius A***. Drumherum dreht sich die flache **galaktische Scheibe** mit leuchtenden **Spiralarmen** — keine starren Speichen, sondern **Dichtewellen**, in denen Gas komprimiert wird und strahlend blaue Riesensterne entstehen. Unsere Sonne kreist friedlich in ~**26.000 Lichtjahren** Abstand im **Orion-Arm** mit ~220 km/s und vollendet alle **~230 Millionen Jahre** ein galaktisches Jahr. Umgeben wird alles von einem kugelförmigen **Halo** aus uralten **Kugelsternhaufen** — eingebettet in einen gigantischen, unsichtbaren Dunkle-Materie-Halo!',
              analogy: 'Spiralarme funktionieren wie ein wandernder Verkehrsstau auf der Autobahn: Einzelne Autos (Sterne) fahren hinein, werden kurz dichter gedrängt und fahren wieder heraus — der Stau selbst bleibt bestehen.',
              takeaway: 'Die Milchstraße ist eine Balkenspiralgalaxie (~100.000 Lj); die Sonne sitzt im Orion-Arm (~26.000 Lj vom Zentrum, Umlaufzeit ~230 Mio. Jahre).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum leuchten die Spiralarme einer Spiralgalaxie auffällig **bläulich**, während der zentrale Bulge gelblich-rötlich wirkt?',
                options: [
                  'In den Dichtewellen der Spiralarme entstehen ständig heiße, kurzlebige blaue Sterne; im Bulge dominieren ältere, kühlere Sterne',
                  'Die Spiralarme bewegen sich schneller als Licht (Blauverschiebung)',
                  'Im Bulge gibt es ausschließlich Rote Zwerge und keinen einzigen gelben Stern',
                ],
                correct: 0,
                why: 'Heiße O- und B-Sterne leben nur wenige Millionen Jahre — sie verlöschen schon, bevor sie den Spiralarm wieder verlassen können, und zeichnen die Arme blau nach!',
              },
            },
            {
              title: 'Die Hubble-Sequenz: Das Formen-Alphabet der Galaxien',
              text: 'Edwin Hubble ordnete Galaxien in ein berühmtes „Stimmgabel-Diagramm“ (**Hubble-Sequenz**):\n- **Elliptische Galaxien (E0 kugelförmig bis E7 abgeflacht):** Riesige Sternschwärme ohne Scheibe, kaum kaltes Gas → fast keine neue Sternentstehung, daher alte, gelb-rötliche Sterne.\n- **Linsenförmige Galaxien (S0):** Übergangstyp mit Scheibe und Bulge, aber ohne markante Spiralarme.\n- **Spiral- (Sa–Sc) & Balkenspiralgalaxien (SBa–SBc):** Gasreiche Scheiben mit aktiver Sternentstehung; von *a* (großer Bulge, eng gewickelte Arme) bis *c* (kleiner Bulge, weit geöffnete Arme).\n- **Irreguläre Galaxien (Irr):** Asymmetrisch und oft durch Gezeitenkräfte gestört, extrem gasreich mit heftiger Sternentstehung (z. B. Große & Kleine **Magellansche Wolke**).',
              pitfall: 'Früher nannte man Elliptische „frühe“ und Spiralen „späte“ Typen — das ist **kein** zeitlicher Lebenslauf! Im Gegenteil entstehen riesige Elliptische oft erst *spät* durch Verschmelzung mehrerer Spiralgalaxien!',
              takeaway: 'Elliptische Galaxien sind gasarm und alt („rot und tot“), Spiralen und Irreguläre sind gasreich mit aktiver Sternentstehung.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die Hubble-Sequenz zeigt die feste Entwicklungsreihe, in der jede elliptische Galaxie im Laufe der Zeit zu einer Spiralgalaxie heranwächst.',
                answer: false,
                why: 'Falsch! Die historischen Begriffe „früh/spät“ sind rein morphologisch — große Elliptische entstehen oft gerade *durch* Verschmelzung von Spiralgalaxien.',
              },
            },
            {
              title: 'Lokale Gruppe & die kommende Kollision mit Andromeda (M31)',
              text: 'Unsere Milchstraße schwebt nicht einsam: Zusammen mit über 50 Galaxien bildet sie die **Lokale Gruppe** (~10 Millionen Lichtjahre Durchmesser). Die Schwergewichte sind unsere Milchstraße, die **Andromeda-Galaxie (M31)** in ~**2,5 Millionen Lichtjahren** Entfernung und der **Dreiecksnebel (M33)**. Während ferne Galaxien durch die kosmische Expansion von uns wegdriften, überwiegt innerhalb der Lokalen Gruppe die gegenseitige Gravitation: M31 nähert sich uns mit ~**110 km/s**! In rund **4,5 Milliarden Jahren** verschmelzen beide über hunderte Millionen Jahre zu einer riesigen elliptischen Galaxie (**„Milkomeda“**). Die Sterne fliegen fast kollisionsfrei aneinander vorbei, doch die zusammenprallenden Gaswolken zünden Millionen neuer Sterne!',
              analogy: 'Wie zwei riesige, durchscheinende Schwärme von Glühwürmchen, die durcheinander hindurchfliegen und sich danach zu einer gemeinsamen Wolke neu ordnen.',
              takeaway: 'Die Lokale Gruppe ist gravitativ gebunden; in ~4,5 Mrd. Jahren verschmelzen Milchstraße und Andromeda (2,5 Mio. Lj entfernt) zu einer großen elliptischen Galaxie.',
              check: {
                type: 'choice',
                q: 'Warum nähert sich die Andromeda-Galaxie unserer Milchstraße an, obwohl sich das Universum insgesamt ausdehnt?',
                options: [
                  'Weil auf kleinen Skalen (Lokale Gruppe) die gegenseitige Gravitation deutlich stärker ist als die kosmische Expansion',
                  'Weil das Universum sich insgesamt wieder zusammenzieht',
                  'Weil der Sonnenwind Andromeda anzieht',
                ],
                correct: 0,
                why: 'Kosmische Expansion wirkt zwischen ungebundenen Galaxienhaufen — innerhalb gravitativ gebundener Systeme (Atome, Sterne, Galaxien, Lokale Gruppe) dominiert die lokale Bindung!',
              },
            },
          ],
          figures: [
            {
              caption: 'Komponenten unserer Milchstraße vom supermassereichen Kern Sgr A* bis zum unsichtbaren Dunkle-Materie-Halo.',
              diagram: milkyWayDiagram,
            },
            {
              caption: 'Die Hauptklassen der Hubble-Sequenz im direkten Vergleich von Gasgehalt, Farbe und Sternentstehung.',
              diagram: {
                type: 'table',
                title: 'Galaxientypen nach der Hubble-Sequenz',
                headers: ['Typ', 'Form & Struktur', 'Gas & Sternentstehung', 'Typische Farbe'],
                rows: [
                  ['Elliptisch (E0–E7)', 'Kugelig bis oval, keine Scheibe', 'Sehr wenig Gas, kaum neue Sterne', 'Gelb-rötlich (alt)'],
                  ['Spiral / Balken (S / SB)', 'Bulge + flache Scheibe + Arme', 'Gasreich, aktive Dichtewellen', 'Arme blau, Bulge gelb'],
                  ['Irregulär (Irr)', 'Unregelmäßig, oft gezeitengestört', 'Sehr gasreich, intensive Geburt', 'Stark bläulich'],
                ],
              },
            },
          ],
          example: {
            problem: 'Unsere Sonne existiert seit rund $4{,}6\\,\\text{Milliarden Jahren}$ ($4.600\\,\\text{Mio. Jahre}$). Wie viele **galaktische Jahre** (Umläufe um das Zentrum der Milchstraße bei $T \\approx 230\\,\\text{Mio. Jahre}$) hat unser Sonnensystem seit seiner Geburt vollendet?',
            steps: [
              'Alter des Sonnensystems in Millionen Jahren: $t_{\\text{Sonne}} = 4.600\\,\\text{Mio. Jahre}$.',
              'Dauer eines galaktischen Jahres: $T_{\\text{gal}} = 230\\,\\text{Mio. Jahre}$.',
              'Anzahl der Umläufe berechnen: $N = \\frac{4.600}{230} = 20$.',
              'Als vor ~66 Mio. Jahren die Dinosaurier ausstarben, stand unser Sonnensystem also erst etwa ein Viertel eines galaktischen Umlaufs weiter zurück!',
            ],
            answer: 'Genau **$20$ galaktische Jahre** (20 volle Runden um die Milchstraße).',
            checkpoint: {
              afterStep: 2,
              question: 'Welchen ungefähren Kreisumfang legt die Sonne in 1 galaktischen Jahr bei Abstand $r \\approx 26.000\\,\\text{Lj}$ zurück?',
              options: ['Etwa $163.000\\,\\text{Lichtjahre}$ ($2\\pi r$)', 'Etwa $26.000\\,\\text{Lichtjahre}$', 'Etwa $52.000\\,\\text{Lichtjahre}$'],
              correct: 0,
              explain: 'Der Kreisumfang ist $U = 2\\pi r \\approx 6{,}28 \\cdot 26.000\\,\\text{Lj} \\approx 163.000\\,\\text{Lj}$!',
            },
            whatIf: {
              question: 'Wie hoch ist das Bahntempo der Sonne (220 km/s) im Vergleich zur Bahngeschwindigkeit der Erde um die Sonne (~30 km/s)?',
              answer: 'Die Sonne rast über 7-mal schneller um das galaktische Zentrum als die Erde um die Sonne — wir reisen also auf einer gigantischen kosmischen Spirale durch die Milchstraße!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            makeLabelTask(
              'Beschrifte die wichtigsten Bestandteile unserer Milchstraße im Struktur-Schaubild.',
              milkyWayDiagram,
              [1, 2, 3, 4],
              ['Denke von innen nach außen: Balken/Bulge → Spiralarme mit Dichtewellen → Sonne im Orion-Arm → Halo mit Kugelsternhaufen → Dunkle-Materie-Halo.'],
              'Die sichtbare Scheibe ist nur ein kleiner Teil — der umgebende Halo aus Kugelsternhaufen und Dunkler Materie reicht weit darüber hinaus.',
            ),
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Beschreibung oder Beispielgalaxie dem richtigen Galaxientyp der Hubble-Sequenz zu.',
              groups: ['Elliptisch (E)', 'Spiral / Balkenspirale (S / SB)', 'Irregulär (Irr)'],
              items: [
                { text: 'Unsere Milchstraße (SBbc) und die Andromeda-Galaxie (M31)', group: 1 },
                { text: 'Gasarme Riesengalaxie voller alter, gelb-rötlicher Sterne (z. B. M87)', group: 0 },
                { text: 'Große und Kleine Magellansche Wolke mit chaotischer Struktur', group: 2 },
                { text: 'Junge blaue Sterne zeichnen Dichtewellen in einer flachen Scheibe nach', group: 1 },
                { text: 'Kugelförmiger bis ovaler Sternschwarm ohne Spiralarme', group: 0 },
              ],
              hints: ['Elliptisch = rund/alt/gasarm; Spiral = Scheibe + Arme; Irregulär = formlos/gasreich (Magellansche Wolken).'],
              explain: 'Die Hubble-Sequenz sortiert Galaxien nach Struktur, Gasgehalt und Sternentstehungsrate.',
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Unsere Sonne benötigt für ein galaktisches Jahr rund $230\\,\\text{Millionen Jahre}$. Wie viele volle galaktische Jahre ist unser $4.600\\,\\text{Mio. Jahre}$ altes Sonnensystem alt?',
              answer: { type: 'number', value: '20', tolerance: 0.2 },
              hints: ['Teile $4.600$ durch $230$.'],
              steps: ['$4.600 / 230 = 20$ galaktische Umläufe.'],
            },
            {
              type: 'estimate',
              afterBite: 2,
              level: 2,
              prompt: 'Wie weit ist unsere große Nachbargalaxie **Andromeda (M31)** ungefähr von der Erde entfernt (in Millionen Lichtjahren)?',
              min: 0.2,
              max: 10,
              step: 0.1,
              unit: 'Mio. Lj',
              answer: 2.5,
              tolerance: 0.5,
              hints: ['Das Licht, das wir heute von Andromeda mit bloßem Auge sehen, brach auf, als die ersten Frühmenschen lebten (~2,5 Mio. Jahre).'],
              explain: 'Andromeda ist mit rund **2,5 Millionen Lichtjahren** das entfernteste Objekt, das Menschen unter dunklem Himmel noch mit bloßem Auge sehen können!',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über die Milchstraße, die Lokale Gruppe und die Andromeda-Kollision stimmen? (Wähle alle richtigen)',
              options: [
                'Bei der Verschmelzung von Milchstraße und Andromeda in ~4,5 Mrd. Jahren stoßen Sterne wegen der gewaltigen Abstände praktisch nie direkt zusammen.',
                'Milchstraße, Andromeda (M31) und Dreiecksnebel (M33) sind die drei größten Spiralgalaxien der Lokalen Gruppe.',
                'Aus der Verschmelzung zweier großer Spiralgalaxien entsteht meist eine große elliptische Galaxie („Milkomeda“).',
                'Unsere Sonne liegt direkt im Zentrum der Milchstraße neben Sagittarius A*.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Wie weit liegt die Sonne vom galaktischen Zentrum entfernt?'],
              explain: 'Unsere Sonne liegt rund 26.000 Lichtjahre weit draußen im Orion-Arm — zum Glück weit entfernt von der strahlungsintensiven Kernregion!',
            },
          ],
        }),
      },

      /* ---------- Lektion 18 ---------- */
      {
        id: 'sast-l18',
        title: 'Dunkle Materie: Vera Rubins Rotationskurven, Bullet Cluster & Kandidaten',
        goal: 'Flache galaktische Rotationskurven mit der Kepler-Erwartung vergleichen, den Bullet-Cluster-Beweis per Gravitationslinsen deuten und Teilchen-Kandidaten (WIMPs, Axionen) von baryonischer Materie abgrenzen.',
        set: makeSet('sast-l18-set', now, {
          kind: 'math',
          topic: 'Dunkle Materie & Galaktische Dynamik',
          intro: 'Wenn man alle Sterne und Gaswolken unserer Milchstraße zusammenzählt, fehlt über 80 % der Schwerkraft — die Galaxie müsste auseinanderfliegen! Folge den Spuren des größten unsichtbaren Gerüsts im Universum.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Die fehlende Masse der Spiralgalaxien',
            role: 'Astrophysikalische Ermittler:in',
            setting: 'Spektroskopische Messungen der Außenbereiche von Spiralgalaxien zeigen Geschwindigkeiten, die Newtons Gesetze zu sprengen scheinen — wenn man nur leuchtende Sterne zählt.',
            goal: 'Vergleiche Kepler-Kurve und Vera Rubins Messdaten, werte den Bullet Cluster aus und prüfe die plausibelsten Teilchen-Kandidaten.',
          },
          glossary: [
            { term: 'Rotationskurve', def: 'Diagramm der Umlaufgeschwindigkeit v(r) von Sternen und Gas in einer Galaxie als Funktion des Abstands r vom Zentrum.' },
            { term: 'Kepler-Abfall', def: 'Erwartete Abnahme der Bahngeschwindigkeit v(r) = √(GM/r) ∝ 1/√r außerhalb der Hauptmasse (wie bei den Planeten im Sonnensystem).' },
            { term: 'Dunkle Materie', def: 'Nicht-leuchtende, nicht-baryonische Materie (~27 % des kosmischen Energiebudgets), die gravitativ wirkt, aber nicht elektromagnetisch wechselwirkt.' },
            { term: 'Bullet Cluster', def: 'Zwei kollidierende Galaxienhaufen (1E 0657-56), bei denen heißes Röntgengas und die per Gravitationslinse kartierte Hauptmasse räumlich getrennt sind.' },
            { term: 'WIMPs & Axionen', def: 'Führende hypothetische Teilchenkandidaten für kalte Dunkle Materie — schwach wechselwirkende massive Teilchen (WIMPs) bzw. ultraleichte Axionen.' },
          ],
          hook: {
            title: 'Erst tippen: Wie drehen sich die äußersten Sterne einer Spiralgalaxie?',
            text: 'Im Sonnensystem umkreist der innere Merkur die Sonne mit **47 km/s**, der weit entfernte Neptun dagegen nur noch mit **5,4 km/s** ($v \\propto 1/\\sqrt{r}$). Was beobachtete **Vera Rubin** in den 1970ern bei den äußersten Sternen von Spiralgalaxien weit außerhalb des hellen Zentrums?',
            analogy: 'Stell dir ein Karussell vor, dessen äußere Gondeln nicht abgebremst werden, sondern genauso rasant rasen wie die inneren — obwohl man keine Halterung sieht!',
            check: {
              type: 'choice',
              q: 'Wie verhielt sich die gemessene Umlaufgeschwindigkeit $v(r)$ weit draußen am Rand von Spiralgalaxien?',
              options: [
                'Sie fiel exakt nach Kepler ab ($v \\propto 1/\\sqrt{r}$)',
                'Sie blieb erstaunlich konstant hoch („flache Rotationskurve“) — als läge eine riesige unsichtbare Masse drumherum!',
                'Die äußeren Sterne standen komplett still',
              ],
              correct: 1,
              why: 'Genau! Statt nach Kepler abzufallen, bleiben galaktische Rotationskurven fast waagerecht — ein gigantischer, unsichtbarer Halo aus Dunkler Materie hält die Galaxien zusammen!',
            },
          },
          bites: [
            {
              title: 'Fritz Zwicky & Vera Rubin: Die Entdeckung der flachen Rotationskurven',
              text: 'Schon **1933** bemerkte der Schweizer Astrophysiker **Fritz Zwicky** im Coma-Galaxienhaufen, dass sich die Galaxien viel zu schnell bewegen, um von ihrer sichtbaren Masse zusammengehalten zu werden — er nannte das Fehlende *„dunkle Materie“*. Der unwiderlegbare Durchbruch gelang **Vera Rubin & Kent Ford** in den 1970er Jahren: Wenn fast alle Masse im hellen Zentrum steckt, muss die Bahngeschwindigkeit außen nach Kepler fallen:\n$$v(r) = \\sqrt{\\frac{G \\cdot M(r)}{r}} \\propto \\frac{1}{\\sqrt{r}}$$\nDoch Rubins Messungen (und 21-cm-Wasserstoff-Radiodaten weit außerhalb der sichtbaren Scheibe) zeigten **flache Rotationskurven** ($v(r) \\approx \\text{const.}$)! Damit $v$ konstant bleibt, muss die eingeschlossene Masse linear weiterwachsen ($M(r) \\propto r$) — selbst dort, wo fast keine Sterne mehr leuchten!',
              analogy: 'Wenn du im Dunkeln ein hell leuchtendes Riesenrad siehst, dessen äußere Gondeln viel zu schnell drehen, muss hinter den Kulissen ein unsichtbares, schweres Stahlgerüst stecken.',
              takeaway: 'Flache Rotationskurven ($v \\approx \\text{const.}$ statt $1/\\sqrt{r}$) beweisen einen ausgedehnten, unsichtbaren Dunkle-Materie-Halo rund um jede Galaxie.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Nach Kepler ($v \\propto 1/\\sqrt{r}$) würde sich die Bahngeschwindigkeit beim **Vervierfachen** des Abstands ($r \\to 4r$) ohne Dunkle Materie wie verändern?',
                options: ['Sie halbiert sich (Faktor $1/\\sqrt{4} = 1/2$)', 'Sie sinkt auf ein Viertel', 'Sie verdoppelt sich'],
                correct: 0,
                why: '$1/\\sqrt{4} = 1/2$ — genau das passiert im Sonnensystem, aber *nicht* am Rand von Spiralgalaxien!',
              },
            },
            {
              title: 'Gravitationslinsen & der Bullet Cluster: Der „rauchende Colt“',
              text: 'Könnte statt unsichtbarer Materie einfach Newtons/Einsteins Gravitationsgesetz auf großen Skalen anders sein (z. B. MOND)? Den stärksten Konter lieferte 2006 der **Bullet Cluster (1E 0657-56)** — zwei gewaltige Galaxienhaufen, die frontal durcheinander hindurchgeflogen sind:\n1. Das **heiße normale Gas** (Röntgenbild, ~80 % der *normalen* Masse!) kollidierte, wurde durch Reibung abgebremst und blieb als leuchtende Schockwelle („Gewehrkugel“) in der **Mitte** stecken.\n2. Die **gesamte Gravitationsmasse** (kartiert durch schwache **Gravitationslinsen** hinter den Haufen) flog dagegen **ungebremst** durch den Zusammenstoß hindurch und sitzt heute weit links und rechts bei den Galaxien!\nDiese räumliche Trennung von normalem Gas und Haupt-Gravitationsquelle beweist: Der Großteil der Masse besteht aus **kollisionsarmer Dunkler Materie**.',
              analogy: 'Wie zwei mit Wasser gefüllte Netze voll schwerer unsichtbarer Murmeln, die aufeinanderprallen: Das Wasser spritzt in der Mitte zusammen und bleibt stehen, die Murmeln sausen einfach hindurch!',
              takeaway: 'Im Bullet Cluster trennen sich abgebremstes Röntgengas und ungebremste Linsenmasse — das stärkste direkte Indiz für teilchenartige Dunkle Materie.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im Bullet Cluster liegt der Schwerpunkt der per Gravitationslinse gemessenen Gesamtmasse exakt im abgebremsten heißen Röntgengas in der Mitte.',
                answer: false,
                why: 'Falsch! Gerade die *Trennung* beider Schwerpunkte — Gas in der Mitte, Haupt-Linsenmasse außen bei den durchgeflogenen Galaxien — ist der spektakuläre Beweis!',
              },
            },
            {
              title: 'Woraus besteht Dunkle Materie? Baryonen vs. WIMPs & Axionen',
              text: 'Warum kann Dunkle Materie nicht einfach aus kalten Planeten, Staubwolken oder Schwarzen Löchern (**MACHOs**) bestehen? Zwei harte Messungen schließen das aus: Erstens zeigen **Mikrolinsen-Surveys**, dass es viel zu wenige dunkle Himmelskörper im Halo gibt. Zweitens beweisen **CMB-Spektrum** und **Primordiale Nukleosynthese**, dass normale atomare (**baryonische**) Materie insgesamt nur ~5 % des Universums ausmacht, Dunkle Materie aber ~27 %! Dunkle Materie ist also **nicht-baryonisch** und **kalt** (langsam genug, um Galaxien-Keime zu bilden). Top-Kandidaten der Teilchenphysik sind **WIMPs** (Weakly Interacting Massive Particles), ultraleichte **Axionen** oder **sterile Neutrinos** — gejagt in tiefen Untergrund-Detektoren (wie XENONnT) und am CERN.',
              contrast: {
                myth: '„Dunkle Materie ist einfach nur dunkler Staub, der das Licht dahinterliegender Sterne blockiert.“',
                reality: 'Staub absorbiert Licht und strahlt es im Infraroten wieder ab — wäre also messbar! Echte Dunkle Materie ist völlig **transparent** (wechselwirkt nicht elektromagnetisch), sie zieht nur gravitativ an.',
                why: '„Durchsichtige Materie“ wäre physikalisch fast treffender als „Dunkle Materie“!',
              },
              takeaway: 'Dunkle Materie ist nicht-baryonisch, elektromagnetisch unsichtbar und kalt — Top-Kandidaten sind WIMPs und Axionen.',
              check: {
                type: 'choice',
                q: 'Warum können kalte Staubwolken die Dunkle Materie im Kosmos *nicht* erklären?',
                options: [
                  'Staub absorbiert Sternlicht, leuchtet im Infraroten und besteht aus Baryonen (die laut CMB nur ~5 % des Alls ausmachen)',
                  'Staub hat im Weltraum keine Gravitation',
                  'Staub existiert außerhalb des Sonnensystems nicht',
                ],
                correct: 0,
                why: 'Echte Dunkle Materie wechselwirkt weder mit Licht noch mit Staub — sie ist völlig transparent und nicht-baryonisch.',
              },
            },
          ],
          figures: [
            {
              caption: 'Kepler-Erwartung (gestürzt als 1/√r) im Vergleich zur real gemessenen flachen Rotationskurve nach Vera Rubin.',
              diagram: {
                type: 'plot',
                title: 'Galaktische Rotationskurve: Kepler vs. Beobachtung',
                x: { label: 'Abstand vom Zentrum r (skaliert)', min: 0.4, max: 6 },
                y: { label: 'Tempo v(r) (normiert)', min: 0, max: 1.4 },
                functions: [
                  { label: 'Beobachtet (mit DM-Halo)', expr: '0.95*(1-exp(-2.2*x))+0.05' },
                  { label: 'Kepler-Erwartung (ohne DM)', expr: '0.75/sqrt(x)' },
                ],
                points: [{ x: 4, label: 'Außen: Große Lücke = DM!' }],
              },
            },
            {
              caption: 'Die räumliche Trennung von Röntgengas und Gravitationslinsen-Masse im Bullet Cluster.',
              diagram: {
                type: 'compare',
                title: 'Bullet Cluster: Zwei Komponenten nach dem Crash',
                columns: [
                  {
                    title: 'Normales heißes Gas (Röntgen)',
                    items: ['Wechselwirkt elektromagnetisch', 'Prallt aufeinander & bremst stark ab', 'Bleibt leuchtend in der Mitte zurück'],
                  },
                  {
                    title: 'Dunkle Materie (Gravitationslinse)',
                    items: ['Praktisch kollisionsfrei', 'Fliegt ungebremst durch den Crash', 'Trägt die Haupt-Gravitationsmasse außen'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Bei einem Abstand von $r_1 = 25.000\\,\\text{Lj}$ vom Zentrum einer Spiralgalaxie beträgt die Umlaufgeschwindigkeit $v_1 = 220\\,\\text{km/s}$. (a) Welches Tempo $v_2$ würde man bei $r_2 = 100.000\\,\\text{Lj}$ ($4 \\cdot r_1$) nach **Kepler ohne Dunkle Materie** erwarten? (b) Was misst man in Wirklichkeit?',
            steps: [
              'Nach Kepler gilt außerhalb der Hauptmasse $v(r) \\propto \\frac{1}{\\sqrt{r}}$.',
              'Abstandsverhältnis: $\\frac{r_2}{r_1} = \\frac{100.000}{25.000} = 4$.',
              'Kepler-Erwartung: $v_2 = \\frac{v_1}{\\sqrt{4}} = \\frac{220\\,\\text{km/s}}{2} = 110\\,\\text{km/s}$.',
              'Beobachtung (flache Rotationskurve): Tatsächlich kreist das Gas auch bei $100.000\\,\\text{Lj}$ weiterhin mit rund **$220\\,\\text{km/s}$** — dafür muss die eingeschlossene Masse um den Faktor **4** (wegen $M = v^2 r / G$) größer sein!',
            ],
            answer: 'Kepler-Erwartung: **$110\\,\\text{km/s}$** · Reale Messung: **~220 km/s** (4× mehr Masse eingeschlossen!).',
            checkpoint: {
              afterStep: 3,
              question: 'Aus $v^2 = GM/r$ folgt $M(r) = v^2 r / G$. Wenn $v$ konstant bleibt und $r$ sich vervierfacht, wie ändert sich die eingeschlossene Masse $M(r)$?',
              options: ['Sie vervierfacht sich ebenfalls ($M \\propto r$)', 'Sie bleibt konstant', 'Sie sinkt auf die Hälfte'],
              correct: 0,
              explain: 'Bei konstantem $v$ wächst $M(r) = (v^2/G) \\cdot r$ streng linear mit dem Radius $r$ — ein riesiger unsichtbarer Halo!',
            },
            whatIf: {
              question: 'Warum spielen Dunkle-Materie-Effekte innerhalb unseres *Sonnensystems* (Merkur bis Neptun) praktisch keine Rolle?',
              answer: 'Weil die lokale Dichte der Dunklen Materie extrem gering ist (~0,4 GeV/cm³ — in der gesamten Kugel bis zur Neptunbahn steckt weniger Dunkle Materie als die Masse eines kleinen Asteroiden!). Erst über zehntausende Lichtjahre summiert sie sich zu gigantischen Massen.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'In einer Galaxie kreisen Sterne bei $r_1 = 20.000\\,\\text{Lj}$ mit $v_1 = 240\\,\\text{km/s}$. Welches Tempo (in km/s) würde man bei $r_2 = 80.000\\,\\text{Lj}$ ($4 \\cdot r_1$) nach reinem Kepler-Abfall ($v \\propto 1/\\sqrt{r}$) erwarten?',
              answer: { type: 'number', value: '120', tolerance: 1 },
              hints: ['Beim Vervierfachen von $r$ teilt sich $v$ durch $\\sqrt{4} = 2$.'],
              steps: ['$v_2 = 240 / \\sqrt{4} = 240 / 2 = 120\\,\\text{km/s}$.'],
            },
            {
              type: 'connect',
              afterBite: 1,
              level: 2,
              prompt: 'Verbinde jeden astrophysikalischen Beobachtungsbeleg für Dunkle Materie mit seiner jeweiligen Kernaussage.',
              nodes: [
                { id: 'rubin', label: 'Flache Rotationskurven (Rubin)' },
                { id: 'bullet', label: 'Bullet Cluster (Gas vs. Linse)' },
                { id: 'zwicky', label: 'Coma-Galaxienhaufen (Zwicky)' },
                { id: 'halo', label: 'Ausgedehnter unsichtbarer Halo um Galaxien' },
                { id: 'koll', label: 'Kollisionsarme Teilchen-DM statt nur Gas/MOND' },
                { id: 'haufen', label: 'Galaxien zu schnell für sichtbare Haufenmasse' },
              ],
              edgeKinds: [{ id: 'belegt', label: 'belegt' }],
              expected: [
                { from: 'rubin', to: 'halo', kind: 'belegt' },
                { from: 'bullet', to: 'koll', kind: 'belegt' },
                { from: 'zwicky', to: 'haufen', kind: 'belegt' },
              ],
              hints: ['Ordne jede historische bzw. moderne Messung genau ihrer spezifischen Schlussfolgerung zu.'],
              explain: 'Erst die unabhängige Übereinstimmung von Zwicky (Haufen), Rubin (Galaxien), Gravitationslinsen (Bullet Cluster) und CMB macht Dunkle Materie so überzeugend.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'In dieser populären Erklärung zur Dunklen Materie steckt ein Denkfehler. Finde ihn!',
              steps: [
                'Spiralgalaxien drehen sich außen viel schneller, als es die sichtbaren Sterne allein erlauben würden.',
                'Gravitationslinsen zeigen ebenfalls deutlich mehr Gesamtmasse als in Sternen und Gas sichtbar ist.',
                'Daraus folgt, dass Dunkle Materie einfach aus riesigen kalten Wolken gewöhnlichen Wasserstoffgases und Weltraumstaubs besteht, die nur nicht hell genug leuchten.',
              ],
              errorIndex: 2,
              fixes: [
                'Falsch! Gewöhnliches Gas und Staub sind baryonisch, absorbieren Licht bzw. strahlen im Radio-/Infrarotbereich und machen laut CMB insgesamt nur ~5 % des Alls aus — Dunkle Materie (~27 %) ist nicht-baryonisch.',
                'Gravitationslinsen funktionieren nur bei Sternen, nie bei Galaxienhaufen.',
                'Spiralgalaxien drehen sich außen langsamer als nach Kepler erwartet.',
              ],
              correctFix: 0,
              hints: ['Prüfe, ob gewöhnliches Gas/Staub elektromagnetisch unsichtbar ist und ob der Baryonenanteil (~5 %) ausreicht.'],
              explain: '21-cm-Radioteleskope und Infrarot-Teleskope sehen kaltes Gas und Staub problemlos — Dunkle Materie muss nicht-baryonisch sein.',
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 2,
              prompt: 'Ergänze die Schlüsselbegriffe zum stärksten Beobachtungsbeweis der Dunklen Materie.',
              text: 'In den 1970ern wies {{1}} über flache Rotationskurven nach, dass Galaxien in gigantische unsichtbare Halos eingebettet sind. Beim Zusammenstoß zweier Galaxienhaufen im {{2}} trennte sich das abgebremste heiße Röntgengas räumlich von der per Gravitationslinse gemessenen Hauptmasse.',
              gaps: [['Vera Rubin', 'Rubin'], ['Bullet Cluster', 'Bullet-Cluster']],
              distractors: ['Edwin Hubble', 'Virgo-Haufen'],
              hints: ['Die Pionierin der Rotationskurven war Vera Rubin; der berühmte kollidierende Haufen heißt Bullet Cluster.'],
              explain: 'Vera Rubins Rotationskurven und der Bullet Cluster zählen zu den berühmtesten Beobachtungen der modernen Astrophysik.',
            },
            {
              type: 'calc',
              level: 3,
              problem: 'Boss-Check: Welche Kombination beschreibt die führenden Teilchen-Kandidaten der modernen Kosmologie für Dunkle Materie am treffendsten?',
              answer: {
                type: 'choice',
                value: 'Kalte, nicht-baryonische, elektromagnetisch neutrale Teilchen wie WIMPs oder Axionen',
                options: [
                  'Kalte, nicht-baryonische, elektromagnetisch neutrale Teilchen wie WIMPs oder Axionen',
                  'Dichte Wolken aus molekularem Wasserstoff und Eis-Kometen im galaktischen Halo',
                  'Gewöhnliche Photonen, die ihre Lichtgeschwindigkeit verloren haben',
                  'Elektrisch geladene Protonen, die nur im Ultravioletten unsichtbar sind',
                ],
              },
              hints: ['Dunkle Materie muss „kalt“ (langsam genug für Strukturbildung), nicht-baryonisch und ohne elektromagnetische Ladung sein.'],
              steps: [
                'Baryonen sind durch CMB & Nukleosynthese auf ~5 % begrenzt.',
                'Elektrisch geladene Teilchen würden Licht streuen/abstrahlen → ausgeschlossen.',
                'WIMPs und Axionen erfüllen alle kosmologischen Kriterien für kalte Dunkle Materie (CDM).',
              ],
            },
          ],
        }),
      },

      /* ---------- Lektion 19 ---------- */
      {
        id: 'sast-l19',
        title: 'Urknall, Expansion & Kosmische Hintergrundstrahlung (CMB)',
        goal: 'Das Hubble-Lemaître-Gesetz anwenden, kosmologische Rotverschiebung richtig deuten und die Meilensteine Primordiale Nukleosynthese, Rekombination (380.000 Jahre) und 2,725-K-CMB einordnen.',
        set: makeSet('sast-l19-set', now, {
          kind: 'math',
          topic: 'Urknall, Hubble-Lemaître-Gesetz & CMB',
          intro: 'Vor 13,8 Milliarden Jahren begann unser Universum heiß und extrem dicht — und sein ältestes Babyfoto erfüllt bis heute jeden Kubikzentimeter des Raumes als 2,725-Kelvin-Mikrowellen-Echo!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Kosmische Zeitreise zur Oberfläche der letzten Streuung',
            role: 'Beobachtende Kosmolog:in',
            setting: 'Dein Team wertet Galaxien-Rotverschiebungen und Planck-Mikrowellenkarten aus, um Entfernungen, Expansionsrate H₀ und das frühe Universum zu rekonstruieren.',
            goal: 'Nutze das Hubble-Lemaître-Gesetz im interaktiven Regler-Labor und ordne Nukleosynthese, Rekombination und CMB präzise zeitlich ein.',
          },
          glossary: [
            { term: 'Hubble-Lemaître-Gesetz', def: 'Lineare Beziehung zwischen Fluchtgeschwindigkeit und Entfernung ferner Galaxien: v = H₀ · d mit H₀ ≈ 70 km/(s·Mpc).' },
            { term: 'Kosmologische Rotverschiebung', def: 'Dehnung der Lichtwellenlänge durch die Expansion des Raumes selbst während der Reise des Lichts: 1 + z = λ_beob / λ_emit.' },
            { term: 'Primordiale Nukleosynthese', def: 'Bildung der leichtesten Atomkerne (~75 % H, ~25 % He-4 nach Masse, Spuren D/Li) in den ersten ~3 Minuten nach dem Urknall.' },
            { term: 'Rekombination', def: 'Zeitpunkt ~380.000 Jahre nach dem Urknall (T ≈ 3.000 K), als Elektronen und Kerne neutrale Atome bildeten und das All erstmals durchsichtig wurde.' },
            { term: 'CMB (Kosmische Hintergrundstrahlung)', def: 'Das heute auf 2,725 K abgekühlte Mikrowellen-Nachglühen der Rekombination — perfektes Schwarzkörperspektrum mit ΔT/T ~ 10⁻⁵.' },
          ],
          hook: {
            title: 'Erst tippen: Wo im Universum liegt der genaue Ort des Urknalls?',
            text: 'Wenn sich fast alle fernen Galaxien von unserer Milchstraße wegbewegen — und zwar umso schneller, je weiter sie entfernt sind — sitzen wir dann genau im **Zentrum** der Urknall-Explosion?',
            analogy: 'Denke an Rosinen in einem aufgehenden Hefeteig im Backofen: Von *jeder* einzelnen Rosine aus entfernen sich alle anderen Rosinen, je weiter weg, desto schneller!',
            check: {
              type: 'choice',
              q: 'Wo fand der Urknall statt?',
              options: [
                'An einem Punkt in Richtung des Sternbilds Schütze',
                'Überall zugleich — der Urknall war keine Explosion *im* Raum, sondern die Expansion *des Raumes selbst*!',
                'Genau dort, wo heute die Milchstraße steht',
              ],
              correct: 1,
              why: 'Perfekt! Jeder Punkt im heutigen Universum war beim Urknall Teil des extrem dichten Anfangszustands — es gibt kein räumliches Zentrum der Expansion.',
            },
          },
          bites: [
            {
              title: 'Hubble-Lemaître-Gesetz & kosmologische Rotverschiebung',
              text: '1927 sagte Georges Lemaître die Expansion voraus und 1929 maß Edwin Hubble den Zusammenhang: Je weiter eine ferne Galaxie entfernt ist ($d$ in Megaparsec, $1\\,\\text{Mpc} \\approx 3{,}26\\,\\text{Mio. Lj}$), desto schneller entfernt sie sich:\n$$v = H_0 \\cdot d \\quad \\text{mit } H_0 \\approx 70\\,\\frac{\\text{km/s}}{\\text{Mpc}}$$\nEntscheidend: Diese **kosmologische Rotverschiebung** entsteht, weil sich der **Raum selbst** ausdehnt und die Wellenlänge reisender Photonen mitstreckt ($1 + z = \\lambda_{\\text{beob}} / \\lambda_{\\text{emit}}$). Spannendes offenes Rätsel der heutigen Forschung: Die **Hubble-Spannung** — das frühe Universum (Planck-CMB) liefert $H_0 \\approx 67{,}4$, lokale Supernova-Messungen dagegen $H_0 \\approx 73\\,\\text{km/(s}\\cdot\\text{Mpc)}$!',
              analogy: 'Zeichne eine Sinuswelle auf einen unaufgeblasenen Luftballon und puste ihn auf: Die Welle wird länger (roter), weil sich der Gummi unter ihr dehnt — nicht weil sie durch den Gummi rennt.',
              takeaway: 'Nach dem Hubble-Lemaître-Gesetz $v = H_0 \\cdot d$ wächst die Fluchtgeschwindigkeit linear mit dem Abstand — Folge der Raumexpansion selbst.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Eine Galaxie ist doppelt so weit entfernt wie eine andere ($d_2 = 2 d_1$). Wie verhält sich ihre kosmologische Fluchtgeschwindigkeit laut Hubble-Lemaître-Gesetz?',
                options: ['Sie ist doppelt so groß ($v_2 = 2 v_1$)', 'Sie ist viermal so groß', 'Sie ist halb so groß'],
                correct: 0,
                why: 'Aus $v = H_0 \\cdot d$ folgt streng lineare Proportionalität: doppelter Abstand → doppelte Fluchtgeschwindigkeit.',
              },
            },
            {
              title: 'Die ersten 3 Minuten & Rekombination (380.000 Jahre)',
              text: 'Zwei kosmische Phasenübergänge haben den gesamten Kosmos geformt:\n1. **Primordiale Nukleosynthese (~10 s bis ~3 Minuten):** Das Universum war heiß genug für Kernfusion, sodass aus Protonen und Neutronen rund **75 % Wasserstoff** und **25 % Helium-4** (nach Masse) sowie winzige Spuren Deuterium und Lithium entstanden — exakt das Verhältnis, das wir heute in den ältesten Gaswolken messen! Schwerere Elemente (Kohlenstoff, Eisen) entstanden erst viel später in Sternen.\n2. **Rekombination (~380.000 Jahre, $T \\approx 3.000\\,\\text{K}$):** Zuvor war das Universum ein undurchsichtiger Plasma-Nebel, in dem Photonen ständig an freien Elektronen streuten. Bei 3.000 K banden Elektronen an Kerne zu neutralen Atomen — schlagartig wurde das All **durchsichtig**, und das Licht schoss frei in alle Richtungen los!',
              analogy: 'Wie plötzliches Aufklaren in einer dichten Nebelbank: Vor 380.000 Jahren reichte die Sicht kaum einen Schritt weit; danach wurde der ganze Kosmos glasklar!',
              takeaway: 'In den ersten ~3 Minuten entstanden H (~75 %) und He (~25 %); nach 380.000 Jahren (Rekombination) wurde das All schlagartig durchsichtig.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die schweren Elemente wie Eisen, Sauerstoff und Gold entstanden bereits vollständig in den ersten drei Minuten während der Primordialen Nukleosynthese.',
                answer: false,
                why: 'Falsch! Die Urknall-Nukleosynthese erzeugte fast nur Wasserstoff (~75 %) und Helium (~25 %) — Kohlenstoff, Sauerstoff, Eisen und Gold wurden erst Millionen Jahre später in Sternen, Supernovae und Kilonovae geschmiedet!',
              },
            },
            {
              title: 'Das Babyfoto des Universums: Die 2,725-K-Hintergrundstrahlung (CMB)',
              text: 'Was geschah mit jenem 3.000-Kelvin-Glühen aus dem Jahr 380.000? Da sich der Raum seitdem um den Faktor **$1 + z \\approx 1.100$** ausgedehnt hat, wurde seine Wellenlänge um das 1.100-Fache ins **Mikrowellen-Band** gedehnt — die Temperatur fiel von ~3.000 K auf heute exakt **$2{,}725\\,\\text{K}$** ($-270{,}4\\,^\\circ\\text{C}$)! **Arno Penzias & Robert Wilson (1964)** entdeckten dieses gleichmäßige Rauschen per Zufall an einer Hornantenne (Nobelpreis 1978). Weltraumteleskope (**COBE, WMAP, Planck**) zeigten später das perfekteste Schwarzkörperspektrum der Natur — samt winziger Temperaturschwankungen von **$\\Delta T / T \\sim 10^{-5}$**: genau die primordialen Dichtekeime, aus denen unter dem Einfluss Dunkler Materie alle heutigen Galaxien wuchsen!',
              analogy: 'Die winzigen $0{,}00003\\,\\text{K}$-Flecken auf der Planck-Karte sind die „Saatgut-Abdrücke“, aus denen später unsere Milchstraße, die Sonne und die Erde entstanden.',
              takeaway: 'Die CMB ($2{,}725\\,\\text{K}$) ist das um Faktor ~1.100 rotverschobene Licht der Rekombination; ihre $\\Delta T/T \\sim 10^{-5}$-Fluktuationen sind die Keime aller Galaxien.',
              check: {
                type: 'gap',
                prompt: 'Durch die Expansion des Universums um Faktor ~1.100 kühlte das 3.000-K-Licht der Rekombination bis heute auf die Mikrowellen-Temperatur von {{1}} K ab.',
                answer: ['2,725', '2.725', '2,7', '2.7'],
                options: ['2,725', '300', '27', '0,01'],
                why: '$3.000\\,\\text{K} / 1.100 \\approx 2{,}725\\,\\text{K}$ — die berühmte Temperatur des kosmischen Mikrowellenhintergrunds!',
              },
            },
          ],
          figures: [
            {
              caption: 'Das lineare Hubble-Lemaître-Gesetz v = H₀ · d für H₀ = 70 km/(s·Mpc).',
              diagram: {
                type: 'plot',
                title: 'Hubble-Lemaître-Diagramm (H₀ = 70 km/s/Mpc)',
                x: { label: 'Entfernung d (Mpc)', min: 0, max: 300 },
                y: { label: 'Fluchtgeschwindigkeit v (km/s)', min: 0, max: 22000 },
                functions: [{ label: 'v = 70 · d', expr: '70*x' }],
                points: [
                  { x: 100, label: '100 Mpc → 7.000 km/s' },
                  { x: 200, label: '200 Mpc → 14.000 km/s' },
                ],
              },
            },
            {
              caption: 'Meilensteine der kosmischen Frühgeschichte vom Urknall bis heute.',
              diagram: {
                type: 'timeline',
                title: 'Chronologie des frühen Universums',
                events: [
                  { when: 't = 0', label: 'Urknall & Inflation' },
                  { when: '3 Min.', label: 'Nukleosynthese (75 % H, 25 % He)' },
                  { when: '380.000 J.', label: 'Rekombination → All klar (CMB!)' },
                  { when: '~200 Mio. J.', label: 'Erste Sterne & Galaxien' },
                  { when: '13,8 Mrd. J.', label: 'Heute (CMB = 2,725 K)' },
                ],
              },
            },
          ],
          example: {
            problem: 'Das Spektrum einer fernen Galaxie zeigt eine Fluchtgeschwindigkeit von $v = 10.500\\,\\text{km/s}$. (a) Berechne ihre Entfernung $d$ in Megaparsec mit $H_0 = 70\\,\\text{km/(s}\\cdot\\text{Mpc)}$. (b) Wie weit ist das ungefähr in Millionen Lichtjahren ($1\\,\\text{Mpc} \\approx 3{,}26\\,\\text{Mio. Lj}$)?',
            steps: [
              'Hubble-Lemaître-Gesetz nach $d$ umstellen: $d = \\frac{v}{H_0}$.',
              'Einsetzen: $d = \\frac{10.500\\,\\text{km/s}}{70\\,\\text{km/(s}\\cdot\\text{Mpc)}} = 150\\,\\text{Mpc}$.',
              'In Lichtjahre umrechnen: $150 \\cdot 3{,}26\\,\\text{Mio. Lj} \\approx 489\\,\\text{Mio. Lichtjahre}$.',
            ],
            answer: '**$150\\,\\text{Mpc}$** (rund **$489\\,\\text{Mio. Lichtjahre}$**).',
            checkpoint: {
              afterStep: 1,
              question: 'Warum hat $1 / H_0$ physikalisch die Einheit einer **Zeit** (die sogenannte Hubble-Zeit)?',
              options: [
                'Weil $\\text{km}$ und $\\text{Mpc}$ beides Längeneinheiten sind und sich wegkürzen — übrig bleibt eine Zeit (~14 Mrd. Jahre)!',
                'Weil Lichtgeschwindigkeit eine Zeit ist',
                'Weil Megaparsec eine Zeiteinheit ist',
              ],
              correct: 0,
              explain: 'Genau! $H_0$ hat die Einheit $\\text{Länge}/(\\text{Zeit}\\cdot\\text{Länge}) = 1/\\text{Zeit}$, sodass $1/H_0 \\approx 14\\,\\text{Mrd. Jahre}$ direkt die Größenordnung des Weltalters liefert!',
            },
            whatIf: {
              question: 'Was würde ein Beobachter in jener 150 Mpc entfernten Galaxie sehen, wenn er zur Milchstraße blickt?',
              answer: 'Genau dasselbe spiegelverkehrt! Auch aus seiner Sicht flieht unsere Milchstraße mit $10.500\\,\\text{km/s}$ von ihm weg — das kosmologische Prinzip gilt überall.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'tune',
              afterBite: 0,
              level: 1,
              prompt: 'Hubble-Entfernungsmesser: Eine ferne Galaxie zeigt eine Fluchtgeschwindigkeit von **$v = 14.000\\,\\text{km/s}$**. Stelle die Entfernung `d` (in Mpc) bei $H_0 = 70\\,\\text{km/(s}\\cdot\\text{Mpc)}$ so ein, dass das Hubble-Lemaître-Gesetz $v = H \\cdot d$ den Zielwert **14.000 km/s** trifft!',
              expr: 'H * d',
              vars: [
                { name: 'd', label: 'Entfernung d', min: 20, max: 350, step: 10, init: 80, unit: 'Mpc' },
                { name: 'H', label: 'Hubble-Konstante H₀', min: 67, max: 74, step: 1, init: 70, unit: 'km/s/Mpc' },
              ],
              result: { label: 'Fluchtgeschwindigkeit v', unit: 'km/s' },
              plot: { xVar: 'd', min: 20, max: 350 },
              goal: { kind: 'target', value: 14000, tolerance: 700, claim: 'Bei H₀ = 70 km/(s·Mpc) entspricht v = 14.000 km/s einer Entfernung von exakt 200 Mpc (~650 Mio. Lj).' },
              predictFirst: {
                q: 'Wie groß ist die Entfernung $d$, wenn $v = 14.000\\,\\text{km/s}$ und $H_0 = 70\\,\\text{km/(s}\\cdot\\text{Mpc)}$?',
                options: ['100 Mpc', '200 Mpc', '700 Mpc'],
                correct: 1,
              },
              hints: ['Teile $14.000$ durch $70$: $d = 200\\,\\text{Mpc}$.'],
              explain: 'Über $d = v / H_0$ wird aus der leicht messbaren Rotverschiebung eine kosmische Entfernungsangabe über hunderte Millionen Lichtjahre!',
            },
            {
              type: 'order',
              afterBite: 1,
              level: 1,
              prompt: 'Bringe die fünf Meilensteine unserer kosmischen Geschichte in die richtige zeitliche Reihenfolge (frühestes Ereignis oben).',
              items: [
                'Urknall & Kosmische Inflation (t ≈ 0)',
                'Primordiale Nukleosynthese: 75 % H & 25 % He entstehen (~3 Minuten)',
                'Rekombination: Universum wird durchsichtig & CMB entsteht (~380.000 Jahre)',
                'Erste Sterne und frühe Galaxien leuchten auf (~200 Mio. Jahre)',
                'Heute: CMB ist auf 2,725 K abgekühlt (13,8 Mrd. Jahre)',
              ],
              hints: ['Erst Nukleosynthese (Minuten), dann Rekombination (380.000 Jahre), dann erste Sterne (Millionen Jahre).'],
              explain: 'Zwischen Nukleosynthese (3 Min.) und Rekombination (380.000 Jahre) war das All ein glühender, lichtundurchlässiger Plasma-Nebel.',
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Eine Galaxie liegt in $d = 120\\,\\text{Mpc}$ Entfernung. Welche Fluchtgeschwindigkeit $v$ (in km/s) sagt das Hubble-Lemaître-Gesetz mit $H_0 = 70\\,\\text{km/(s}\\cdot\\text{Mpc)}$ voraus?',
              answer: { type: 'number', value: '8400', tolerance: 10 },
              hints: ['Rechne $v = 70 \\cdot 120$.'],
              steps: ['$v = H_0 \\cdot d = 70 \\cdot 120 = 8.400\\,\\text{km/s}$.'],
            },
            {
              type: 'estimate',
              afterBite: 2,
              level: 2,
              prompt: 'Welche Temperatur (in Kelvin) besitzt die Kosmische Mikrowellen-Hintergrundstrahlung (CMB) heute überall im Weltall?',
              min: 0,
              max: 15,
              step: 0.1,
              unit: 'K',
              answer: 2.7,
              tolerance: 0.4,
              hints: ['Knapp unter 3 Kelvin — genauer $2{,}725\\,\\text{K}$, nur knapp über dem absoluten Nullpunkt!'],
              explain: 'Exakt $2{,}725\\,\\text{K}$ — durch die Expansion um Faktor ~1.100 seit der Rekombination ($3.000\\,\\text{K}$) tief ins Mikrowellen-Spektrum abgekühlt.',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Urknall, Expansion und CMB sind fachlich richtig? (Wähle alle richtigen)',
              options: [
                'Die Primordiale Nukleosynthese sagt ~75 % Wasserstoff und ~25 % Helium nach Masse voraus — exakt wie beobachtet.',
                'Die winzigen Temperaturschwankungen der CMB ($\\Delta T / T \\sim 10^{-5}$) sind die Ur-Keime späterer Galaxien und Galaxienhaufen.',
                'Kosmologische Rotverschiebung entsteht durch die Dehnung des Raumes selbst, während das Licht unterwegs ist.',
                'Die CMB entstand exakt im Moment $t = 0$ des Urknalls.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Wann wurde das Universum erstmals durchsichtig für Licht?'],
              explain: 'Vor der Rekombination ($t \\approx 380.000\\,\\text{Jahre}$) war das All ein undurchsichtiger Nebel — die CMB zeigt den frühestmöglichen Blick mit Licht, nicht $t = 0$!',
            },
          ],
        }),
      },

      /* ---------- Lektion 20 ---------- */
      {
        id: 'sast-l20',
        title: 'Dunkle Energie & Das Schicksal des Universums: Typ-Ia-SNe, Inflation & Big Freeze',
        goal: 'Die Entdeckung der beschleunigten Expansion per Typ-Ia-Supernovae erklären, das kosmische Energiebudget (5 % / 27 % / 68 %) sicher beherrschen sowie Inflation, Big Freeze und Big Rip vergleichen.',
        set: makeSet('sast-l20-set', now, {
          kind: 'math',
          topic: 'Dunkle Energie, Inflation & Kosmische Zukunft',
          intro: '1998 erlebte die Physik den Schock des Jahrhunderts: Das Universum bremst seine Ausdehnung nicht ab — es gibt Vollgas! Entdecke die rätselhafte Dunkle Energie und das ferne Schicksal des Kosmos.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Kosmische Bilanzierung: 95 % des Universums sind unsichtbar',
            role: 'Theoretische Kosmolog:in',
            setting: 'Supernova-Helligkeitsmessungen und Planck-CMB-Daten passen nur dann zusammen, wenn neben Dunkler Materie eine noch größere, abstoßend wirkende Komponente existiert.',
            goal: 'Entschlüssle den Typ-Ia-Supernova-Beweis, das 5/27/68-Budget, die Kosmische Inflation und die Zukunftsszenarien des Alls.',
          },
          glossary: [
            { term: 'Typ-Ia-Supernova', def: 'Thermonukleare Explosion eines Weißen Zwergs nahe der Chandrasekhar-Grenze (~1,4 M☉) — wegen sehr ähnlicher Leuchtkraft eine kosmische Standardkerze.' },
            { term: 'Dunkle Energie (Λ)', def: 'Rätselhafte Energiekomponente (~68 % des Universums) mit negativem Druck, die eine beschleunigte Expansion des Raumes antreibt.' },
            { term: 'Kosmische Inflation', def: 'Hypothese einer gigantischen, exponentiellen Ausdehnung in 10⁻³⁶ bis 10⁻³² s nach dem Urknall — erklärt Flachheit und Gleichmäßigkeit (Horizontproblem) der CMB.' },
            { term: 'Big Freeze (Wärmetod)', def: 'Wahrscheinlichstes Zukunftsszenario bei konstanter Dunkler Energie (w = −1): Das All dehnt sich ewig aus, kühlt ab, Sterne verlöschen und Entropie maximiert sich.' },
            { term: 'Big Rip', def: 'Hypothetisches Szenario bei wachsender Phantom-Energie (w < −1), die schließlich Galaxien, Sterne, Planeten und sogar Atome zerreißt.' },
          ],
          hook: {
            title: 'Erst schätzen: Wie viel Prozent des Universums bestehen aus „normalen“ Atomen?',
            text: 'Alle Sterne, Planeten, Nebel, Gaswolken, Bäume und Menschen bestehen aus **baryonischer (atomarer) Materie**. Welchen Anteil macht diese gesamte normale Materie am Energiebudget des heutigen Universums aus?',
            analogy: 'Alles, was jemals mit Teleskopen als leuchtende oder dunkle Atome erfasst wurde, ist buchstäblich nur die dünne Schaumkrone auf einem gewaltigen unsichtbaren Ozean!',
            check: {
              type: 'estimate',
              q: 'Anteil normaler atomarer (baryonischer) Materie am gesamten Kosmos:',
              min: 1,
              max: 80,
              step: 1,
              unit: '%',
              answer: 5,
              tolerance: 4,
              why: 'Nur rund **5 %**! Etwa **27 %** sind Dunkle Materie und gigantische **68 %** sind Dunkle Energie — 95 % des Universums liegen im Dunkeln!',
            },
          },
          bites: [
            {
              title: '1998: Typ-Ia-Supernovae enthüllen die beschleunigte Expansion',
              text: 'Jahrzehntelang waren sich Kosmologen sicher: Die gegenseitige Schwerkraft aller Galaxien muss die Expansion des Universums allmählich **abbremsen** — fraglich schien nur, ob sie irgendwann stoppt oder ewig langsamer weiterläuft. 1998 vermaßen zwei konkurrierende Teams (**Perlmutter, Schmidt, Riess** — Nobelpreis 2011) sehr ferne **Typ-Ia-Supernovae**. Da diese explodierenden Weißen Zwerge nahezu immer dieselbe Maximalhelligkeit erreichen (**Standardkerzen**), verriet ihre scheinbare Helligkeit präzise ihre Entfernung. Die Sensation: Die fernen Supernovae waren systematisch **lichtschwächer** — also **weiter entfernt** — als bei einer abgebremsten Expansion möglich! Seit rund 5 Milliarden Jahren dehnt sich das Universum **beschleunigt** aus!',
              analogy: 'Als würdest du einen Ball senkrecht in die Luft werfen und erwarten, dass die Schwerkraft ihn bremst — doch plötzlich beschleunigt der Ball nach oben weg in den Himmel!',
              takeaway: 'Ferne Typ-Ia-Supernovae sind lichtschwächer (weiter entfernt) als erwartet — der direkte Beweis für beschleunigte Expansion durch Dunkle Energie.',
              check: {
                type: 'choice',
                q: 'Woran erkannten die Supernova-Teams 1998, dass sich die Expansion des Universums *beschleunigt*?',
                options: [
                  'Ferne Typ-Ia-Supernovae erschienen bei gleicher Rotverschiebung *lichtschwächer* (also weiter entfernt) als bei abgebremster Expansion',
                  'Ferne Supernovae erschienen zehnmal heller als nahe Sterne',
                  'Die Sonne bewegte sich plötzlich schneller auf die Milchstraße zu',
                ],
                correct: 0,
                why: 'Genau! Weil der Raum sich schneller dehnte als gedacht, waren die Standardkerzen weiter weggerückt und wirkten deshalb lichtschwächer.',
              },
            },
            {
              title: 'Das 5 / 27 / 68-Budget & das Rätsel der Kosmischen Inflation',
              text: 'Aus der präzisen Analyse der CMB (Planck-Satellit), der Galaxienverteilung und der Supernovae ergibt sich das berühmte kosmische **Energiebudget** des heutigen Universums:\n- **~5 % Baryonische Materie** (alle Atome: Sterne, Gas, Planeten, wir!)\n- **~27 % Dunkle Materie** (gravitativer Klebstoff der Galaxien)\n- **~68 % Dunkle Energie ($\\Lambda$)** (treibt die beschleunigte Expansion an — eine konstante Energiedichte des Vakuums, die beim Wachsen des Raumes *nicht* verdünnt wird!)\nUnd warum ist das Universum auf größten Skalen fast perfekt **flach** und die CMB aus gegenüberliegenden Himmelsrichtungen auf $10^{-5}$ genau **gleich temperiert**, obwohl Licht in 380.000 Jahren nie von einer Seite zur anderen reisen konnte (**Horizontproblem**)? Die **Kosmische Inflation** (Alan Guth): Zwischen $10^{-36}$ und $10^{-32}\\,\\text{s}$ blähte sich eine winzige, thermisch ausgeglichene Region exponentiell um mindestens Faktor $10^{26}$ auf!',
              analogy: 'Puste einen winzigen, faltigen Ballon auf die Größe der Erde auf — jeder lokale Ausschnitt der Oberfläche wirkt dann flach wie ein Brett und überall gleich warm!',
              takeaway: 'Unser Kosmos besteht zu ~5 % aus Atomen, ~27 % aus Dunkler Materie und ~68 % aus Dunkler Energie; frühe Inflation erklärt seine Flachheit und Gleichmäßigkeit.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Während die Dichte von Materie bei der Expansion des Raumes abnimmt, bleibt die Dichte der kosmologischen Konstante Λ (Dunkle Energie) pro Kubikmeter konstant — weshalb sie heute dominiert.',
                answer: true,
                why: 'Richtig! Materie verdünnt sich wie $1/a^3$, Strahlung wie $1/a^4$, aber Vakuumenergie Λ bleibt konstant — im wachsenden Raum gewinnt sie daher unaufhaltsam die Oberhand!',
              },
            },
            {
              title: 'Wie endet alles? Big Freeze, Big Rip oder Big Crunch?',
              text: 'Das Schicksal unseres Universums hängt von der Zustandsgleichung $w$ der Dunklen Energie ab:\n- **Big Freeze / Wärmetod ($w = -1$, konstanter Vakuumdruck — aktueller Favorit):** Das Universum expandiert ewig immer schneller. Ferne Galaxien verschwinden hinter dem kosmischen Horizont, nach Billionen Jahren verlöschen die letzten Roten Zwerge, Schwarze Löcher verdampfen über Hawking-Strahlung — es bleibt ein kaltes, dünnes, maximal entropisches Meer aus Strahlung.\n- **Big Rip ($w < -1$, hypothetische „Phantom-Energie“):** Die Dunkle Energie wird pro Volumen sogar immer stärker — irgendwann zerreißt sie Galaxien, dann Sonnensysteme, Planeten und Sekunden vor dem Ende sogar Atomkerne!\n- **Big Crunch:** Nur möglich, falls die Dunkle Energie wieder zerfällt oder ihr Vorzeichen umkehrt und die Gravitation alles zurückkollabieren lässt.',
              analogy: 'Beim Big Freeze läuft eine Spieluhr langsam und friedlich leer; beim Big Rip dreht eine unsichtbare Kraft die Feder immer weiter, bis die gesamte Uhr auseinanderfliegt.',
              takeaway: 'Aktuelle Messungen favorisieren $w \\approx -1$ und damit den ewigen, kalten **Big Freeze** (Wärmetod) statt Big Crunch oder Big Rip.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welches Zukunftsszenario sagen aktuelle Kosmologie-Daten (Planck + Supernovae mit $w \\approx -1$) am ehesten voraus?',
                options: [
                  'Big Crunch (rascher Wiederkollaps in wenigen Milliarden Jahren)',
                  'Big Freeze / Wärmetod (ewige beschleunigte Expansion und allmähliche Abkühlung)',
                  'Sofortiger Big Rip in der nächsten Million Jahre',
                ],
                correct: 1,
                why: 'Bei $w = -1$ (kosmologische Konstante $\\Lambda$) dehnt sich der Raum ewig beschleunigt aus, während gebundene Galaxien intakt bleiben und über unvorstellbare Zeiträume auskühlen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Das kosmische Energiebudget laut Planck-Satellit: 95 % des Universums sind Dunkle Energie und Dunkle Materie.',
              diagram: {
                type: 'pie',
                title: 'Energiebudget des heutigen Universums (%)',
                unit: '%',
                slices: [
                  { label: 'Dunkle Energie (Λ)', value: 68 },
                  { label: 'Dunkle Materie', value: 27 },
                  { label: 'Normale Materie (Atome)', value: 5 },
                ],
              },
            },
            {
              caption: 'Die drei kosmischen Zukunftsszenarien im Überblick.',
              diagram: {
                type: 'compare',
                title: 'Schicksal des Universums',
                columns: [
                  {
                    title: 'Big Freeze (Favorit)',
                    items: ['Konstante Dunkle Energie (w = −1)', 'Ewige beschleunigte Expansion', 'Sterne verlöschen, Kosmos kühlt ab'],
                  },
                  {
                    title: 'Big Rip (Phantom)',
                    items: ['Wachsende Dunkle Energie (w < −1)', 'Expansion überwältigt alle Bindungen', 'Zerreißt Galaxien bis hin zu Atomen'],
                  },
                  {
                    title: 'Big Crunch (Kollaps)',
                    items: ['Gravitation gewinnt wieder Oberhand', 'Expansion kehrt sich um', 'Rücksturz in heißen Endzustand'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Das Planck-Energiebudget gibt rund **68 % Dunkle Energie**, **27 % Dunkle Materie** und **5 % baryonische Materie** an. (a) Welcher Anteil des gesamten *Materie*-Budgets (baryonisch + dunkel, ohne Dunkle Energie) entfällt auf Dunkle Materie? (b) Wie viel mal mehr Dunkle als normale Materie gibt es?',
            steps: [
              'Gesamter Materieanteil am Kosmos: $M_{\\text{ges}} = 27\\,\\% + 5\\,\\% = 32\\,\\%$.',
              'Anteil der Dunklen Materie an aller Materie: $\\frac{27}{32} \\approx 0{,}844 = 84{,}4\\,\\%$ (über fünf Sechstel aller Materie!).',
              'Verhältnis Dunkle zu normale Materie: $\\frac{27}{5} = 5{,}4$ — auf jedes Kilogramm normaler Atome kommen rund **5,4 Kilogramm** Dunkle Materie!',
            ],
            answer: 'Rund **$84{,}4\\,\\%$** aller Materie ist dunkel (**5,4-mal** mehr als normale Atome).',
            checkpoint: {
              afterStep: 0,
              question: 'Warum rechnet man beim Materie-Anteil $27\\,\\% + 5\\,\\% = 32\\,\\%$ und lässt die $68\\,\\%$ Dunkle Energie weg?',
              options: [
                'Weil Dunkle Energie keine gravitativ klumpende Materie ist, sondern eine abstoßende Vakuum-Energie des Raumes',
                'Weil Dunkle Energie nur in Schwarzen Löchern vorkommt',
                'Weil 68 % Messfehler sind',
              ],
              correct: 0,
              explain: 'Dunkle Materie zieht gravitativ an und formt Galaxien; Dunkle Energie wirkt genau entgegengesetzt und treibt die Expansion an!',
            },
            whatIf: {
              question: 'War der Anteil der Dunklen Energie auch schon kurz nach dem Urknall bei 68 %?',
              answer: 'Nein! Kurz nach dem Urknall war das Universum viel kleiner und Materie/Strahlung extrem dicht — damals war Dunkle Energie winzig (< 1 %). Erst als sich die Materie durch Expansion stark verdünnte, übernahm $\\Lambda$ vor ca. 5 Milliarden Jahren die Führung!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Eigenschaft der richtigen Komponente des kosmischen Energiebudgets zu.',
              groups: ['Normale Materie (~5 %)', 'Dunkle Materie (~27 %)', 'Dunkle Energie (~68 %)'],
              items: [
                { text: 'Alle Sterne, Planeten, Gaswolken und Lebewesen aus Atomen', group: 0 },
                { text: 'Hält Galaxien mit flachen Rotationskurven gravitativ zusammen', group: 1 },
                { text: 'Treibt die beschleunigte Expansion des Universums an (Λ)', group: 2 },
                { text: 'Bleibt in ihrer Energiedichte pro Volumen bei Expansion konstant', group: 2 },
                { text: 'Fliegt im Bullet Cluster fast kollisionsfrei durch den Haufen-Crash', group: 1 },
              ],
              hints: ['Unterscheide leuchtende Atome (5 %), anziehende unsichtbare Materie (27 %) und abstoßende Raumenergie (68 %).'],
              explain: 'Dunkle Materie und Dunkle Energie haben nur das Wort „Dunkel“ gemeinsam — physikalisch wirken sie genau gegensätzlich (anziehend vs. beschleunigend auseinandertreibend)!',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Wenn normale Materie $5\\,\\%$ und Dunkle Materie $27\\,\\%$ des kosmischen Energiebudgets ausmachen, wie viel Prozent des Universums entfallen insgesamt auf die beiden *dunklen* (nicht direkt leuchtenden) Komponenten zusammen?',
              answer: { type: 'number', value: '95', tolerance: 1 },
              hints: ['Addiere Dunkle Materie ($27\\,\\%$) und Dunkle Energie ($68\\,\\%$), oder rechne $100\\,\\% - 5\\,\\%$.'],
              steps: ['$27\\,\\% + 68\\,\\% = 95\\,\\%$ (bzw. $100\\,\\% - 5\\,\\% = 95\\,\\%$).'],
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Ein Referat fasst die Entdeckung der Dunklen Energie 1998 zusammen — doch ein Schritt ist falsch! Finde den Fehler.',
              steps: [
                'Typ-Ia-Supernovae entstehen, wenn Weiße Zwerge an der Chandrasekhar-Grenze explodieren, und dienen wegen ihrer einheitlichen Leuchtkraft als Standardkerzen.',
                '1998 maßen zwei Forschungsteams sehr weit entfernte Typ-Ia-Supernovae.',
                'Weil diese fernen Supernovae deutlich *heller* erschienen als erwartet, schlossen die Teams, dass die Expansion des Universums immer schneller wird.',
              ],
              errorIndex: 2,
              fixes: [
                'Genau umgekehrt! Die fernen Supernovae erschienen *lichtschwächer* als erwartet — sie lagen also weiter entfernt, weil die Expansion sich beschleunigt hatte.',
                'Typ-Ia-Supernovae sind keine Standardkerzen, sondern Kometen.',
                'Die Entdeckung zeigte, dass das Universum längst schrumpft.',
              ],
              correctFix: 0,
              hints: ['Erscheint eine Kerze, die schneller von dir weggedehnt wurde, heller oder lichtschwächer?'],
              explain: 'Beschleunigte Expansion bedeutet größere Distanz bei gegebener Rotverschiebung → die Standardkerze wirkt systematisch *lichtschwächer*!',
            },
            {
              type: 'connect',
              afterBite: 2,
              level: 2,
              prompt: 'Verbinde jedes kosmologische Phänomen oder Modell direkt mit der passenden physikalischen Konsequenz bzw. Erklärung.',
              nodes: [
                { id: 'infl', label: 'Kosmische Inflation (10⁻³⁶ s)' },
                { id: 'sn1a', label: 'Lichtschwache Typ-Ia-Supernovae' },
                { id: 'w1', label: 'Konstante Dunkle Energie (w = −1)' },
                { id: 'wph', label: 'Phantom-Energie (w < −1)' },
                { id: 'flach', label: 'Erklärt Flachheit & Horizontproblem' },
                { id: 'acc', label: 'Belegt beschleunigte Expansion' },
                { id: 'freeze', label: 'Führt zum kalten Big Freeze' },
                { id: 'rip', label: 'Führt zum zerreißenden Big Rip' },
              ],
              edgeKinds: [{ id: 'leads', label: 'führt zu / erklärt' }],
              expected: [
                { from: 'infl', to: 'flach', kind: 'leads' },
                { from: 'sn1a', to: 'acc', kind: 'leads' },
                { from: 'w1', to: 'freeze', kind: 'leads' },
                { from: 'wph', to: 'rip', kind: 'leads' },
              ],
              hints: ['Inflation löst Flachheits-/Horizontproblem; Typ-Ia belegt Beschleunigung; w = −1 → Big Freeze; w < −1 → Big Rip.'],
              explain: 'Alle vier Bausteine bilden zusammen das Standardmodell der modernen Kosmologie (ΛCDM).',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Dunkle Energie, Inflation und das Schicksal des Kosmos sind korrekt? (Wähle alle richtigen)',
              options: [
                'Die Kosmische Inflation erklärt, warum gegenüberliegende Himmelsrichtungen der CMB fast exakt dieselbe Temperatur von 2,725 K haben.',
                'Dunkle Materie bremst die Expansion gravitativ, während Dunkle Energie sie beschleunigt.',
                'Im Big-Freeze-Szenario bleiben gebundene lokale Systeme wie unsere Milchstraße noch extrem lange intakt, während ferne Galaxien hinter dem Horizont verschwinden.',
                'Dunkle Energie macht mit 68 % zwar viel aus, lässt das Universum aber bald in einem Big Crunch wieder zusammenstürzen.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Führt eine positive kosmologische Konstante (68 % Dunkle Energie) zum Kollaps oder zur ewigen Ausdehnung?'],
              explain: 'Positive Dunkle Energie treibt den Raum immer schneller auseinander — sie verhindert den Big Crunch und führt voraussichtlich zum Big Freeze.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sast-st5-test', now, {
      kind: 'math',
      topic: 'Stufentest Stufe 5: Galaxien, Dunkle Materie & Kosmologie',
      intro: '5 anspruchsvolle Prüfungsaufgaben zu Milchstraße, Dunkler Materie, Hubble-Lemaître-Gesetz, CMB und Dunkler Energie!',
      tasks: [
        {
          type: 'calc',
          problem: 'Eine Galaxie bewegt sich durch kosmische Expansion mit $v = 21.000\\,\\text{km/s}$ von uns weg. Wie groß ist ihre Entfernung $d$ in Megaparsec (Mpc) bei $H_0 = 70\\,\\text{km/(s}\\cdot\\text{Mpc)}$?',
          answer: { type: 'number', value: '300', tolerance: 2 },
          hints: ['Nutze $d = v / H_0 = 21.000 / 70$.'],
          steps: ['$d = 21.000 / 70 = 300\\,\\text{Mpc}$ (knapp 1 Milliarde Lichtjahre!).'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Konzept exakt dem passenden Themenbereich zu.',
          groups: ['Galaxien & Lokale Gruppe', 'Dunkle Materie', 'Urknall & Dunkle Energie'],
          items: [
            { text: 'Balkenspirale SBbc mit Sonne im Orion-Arm', group: 0 },
            { text: 'Flache Rotationskurven weit außerhalb der sichtbaren Scheibe', group: 1 },
            { text: 'Bullet Cluster: räumliche Trennung von Röntgengas & Gravitationslinse', group: 1 },
            { text: 'Rekombination nach 380.000 Jahren → 2,725-K-CMB', group: 2 },
            { text: 'Lichtschwache Typ-Ia-Supernovae belegen beschleunigte Expansion', group: 2 },
          ],
          hints: ['Ordne nach Galaxienstruktur, fehlender Gravitationsmasse oder kosmischer Expansion/Frühzeit.'],
        },
        {
          type: 'order',
          prompt: 'Sortiere die kosmischen Anteile im heutigen Universum vom **größten** (oben) zum **kleinsten** (unten).',
          items: [
            'Dunkle Energie (~68 %)',
            'Dunkle Materie (~27 %)',
            'Normale baryonische Materie (~5 %)',
            'Kosmische Hintergrundstrahlung / Photonen (< 0,01 %)',
          ],
          hints: ['68 % > 27 % > 5 % > winziger Strahlungsanteil heute.'],
        },
        {
          type: 'spotError',
          prompt: 'Wo steckt der astrophysikalische Fehler in dieser Zusammenfassung?',
          steps: [
            'Unsere Milchstraße und Andromeda (M31) nähern sich an und werden in ca. 4,5 Milliarden Jahren verschmelzen.',
            'Dabei wird es wegen der enormen Abstände zwischen den Sternen praktisch keine direkten Stern-Kollisionen geben.',
            'Bereits in den ersten 3 Minuten nach dem Urknall bildete die Primordiale Nukleosynthese alle Elemente des Periodensystems bis hin zu Eisen und Gold.',
          ],
          errorIndex: 2,
          fixes: [
            'Die Primordiale Nukleosynthese bildete fast nur Wasserstoff (~75 %) und Helium (~25 %) — schwere Elemente entstanden erst später in Sternen, Supernovae und Kilonovae.',
            'Milchstraße und Andromeda entfernen sich stattdessen voneinander.',
            'Fast alle Sterne kollidieren frontal bei einer Galaxienverschmelzung.',
          ],
          correctFix: 0,
          hints: ['Welche Elemente entstanden wirklich in den ersten 3 Minuten nach dem Urknall?'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 5 sind richtig? (Wähle alle richtigen)',
          options: [
            'Ohne Dunkle Materie müssten die äußeren Sterne einer Spiralgalaxie nach Kepler ($v \\propto 1/\\sqrt{r}$) immer langsamer kreisen.',
            'Die Kosmische Inflation liefert eine elegante Erklärung für das Horizont- und das Flachheitsproblem.',
            'Die CMB besitzt heute eine Temperatur von rund 2,725 K und zeigt winzige Dichteschwankungen ($\\Delta T / T \\sim 10^{-5}$).',
            'Der Urknall fand an einem bestimmten Punkt im leeren Raum statt, von dem aus die Galaxien wie Granatsplitter wegfliegen.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: War der Urknall eine Explosion *im* Raum oder die Ausdehnung des Raumes *selbst*?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 5: Kosmologischer Fachbericht „Das unsichtbare Universum“',
      brief: 'Ein Planetarium bittet dich um ein wissenschaftlich exaktes Skript für eine neue Hauptshow über Galaxien, Dunkle Materie und die Geschichte des Kosmos. Verbinde alle vier großen Entdeckungen aus Stufe 5 zu einem stimmigen roten Faden.',
      steps: [
        'Skizziere unsere kosmische Adresse: Aufbau der Milchstraße (SBbc, Orion-Arm, galaktisches Jahr), Hubble-Sequenz und die kommende Verschmelzung mit Andromeda (M31).',
        'Begründe den doppelten Beweis für Dunkle Materie: Vergleiche Kepler-Erwartung ($v \\propto 1/\\sqrt{r}$) mit Vera Rubins flachen Rotationskurven und erkläre den Bullet Cluster.',
        'Führe durch das frühe Universum: Hubble-Lemaître-Gesetz (mit Rechenbeispiel für $d = 200\\,\\text{Mpc}$), Primordiale Nukleosynthese (3 Min.), Rekombination (380.000 J.) und die heutige 2,725-K-CMB.',
        'Schließe mit dem 5/27/68-Energiebudget, dem Typ-Ia-Supernova-Beweis für Dunkle Energie, der Rolle der Inflation und dem Vergleich von Big Freeze vs. Big Rip.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Darstellung von Milchstraße, Hubble-Sequenz und Andromeda-Verschmelzung', points: 2 },
        { criterion: 'Stichhaltige Begründung der Dunklen Materie über Rotationskurven, Bullet Cluster & Nicht-Baryonen', points: 3 },
        { criterion: 'Präzise Urknall-Chronologie (3 Min. / 380.000 J. / 2,725 K) und fehlerfreies Hubble-Rechenbeispiel', points: 3 },
        { criterion: 'Saubere Einordnung von 5/27/68 %, Typ-Ia-Supernovae, Inflation und Big Freeze vs. Big Rip', points: 2 },
      ],
      starter: '1. Unsere kosmische Adresse & Galaxien:\n...\n\n2. Beweise für Dunkle Materie:\n...\n\n3. Vom Urknall zur 2,725-K-CMB (inkl. Hubble-Rechnung):\n...\n\n4. Dunkle Energie & Schicksal des Alls:\n...',
      solution:
        '1. Galaxien: Unsere Milchstraße ist eine Balkenspiralgalaxie (SBbc, ~100.000 Lj); die Sonne kreist im Orion-Arm (~26.000 Lj vom Kern) in ~230 Mio. Jahren einmal herum. Die Hubble-Sequenz unterscheidet gasarme alte Elliptische (E), gasreiche Spiralen (S/SB) und Irreguläre (Irr). In ~4,5 Mrd. Jahren verschmelzen Milchstraße und Andromeda (2,5 Mio. Lj) praktisch ohne Sternkollisionen zu einer großen Elliptischen.\n2. Dunkle Materie: Statt nach Kepler abzufallen (v ∝ 1/√r), bleiben galaktische Rotationskurven außen flach (Vera Rubin) → unsichtbarer Halo. Im Bullet Cluster trennte der Crash heißes Röntgengas (Mitte) von der per Gravitationslinse gemessenen Hauptmasse (außen) → kollisionsarme, nicht-baryonische Teilchen (WIMPs/Axionen).\n3. Urknall & CMB: Nach v = H₀·d (H₀ = 70 km/s/Mpc) flieht eine 200 Mpc entfernte Galaxie mit 14.000 km/s durch Expansion des Raumes selbst. In den ersten ~3 Min. entstanden ~75 % H und ~25 % He; nach 380.000 Jahren (Rekombination bei 3.000 K) wurde das All durchsichtig — heute als 2,725-K-CMB mit ΔT/T ~ 10⁻⁵ sichtbar.\n4. Dunkle Energie & Zukunft: 1998 bewiesen lichtschwächere Typ-Ia-Supernovae die beschleunigte Expansion. Das Budget liegt bei ~5 % Atomen, ~27 % Dunkler Materie und ~68 % Dunkler Energie (Λ). Frühe Inflation löst Flachheits- und Horizontproblem; bei w = −1 erwartet uns der ewige Big Freeze statt Big Rip (w < −1).',
    },
  };

  /* ============================================================================
     STUFE 6: EXOPLANETEN, ASTROBIOLOGIE & RAUMFAHRT
     ============================================================================ */

  const s6: Stage = {
    id: 'sast-st6',
    name: 'Stufe 6: Exoplaneten, Astrobiologie & Raumfahrt',
    goal: 'Exoplaneten über Transit-Lichtkurven, Radialgeschwindigkeit und JWST-Spektren analysieren, Habitabilität, Biosignaturen und Fermi-Paradoxon bewerten sowie Ziolkowski-Raketengleichung, Orbits, Lagrange-Punkte und Wiedereintritt meistern.',
    sheet: `# Astronomie & Astrophysik Stufe 6 – Spickzettel

- **Exoplaneten entdecken:**
  - **Transitmethode (Kepler, TESS):** Planet verdeckt Teil der Sternscheibe → periodischer Helligkeitseinbruch in der Lichtkurve. **Transittiefe** $\\Delta F / F = (R_p / R_*)^2$ liefert den **Planetenradius** $R_p$!
  - **Radialgeschwindigkeitsmethode (RV):** Stern wackelt um den gemeinsamen Schwerpunkt → periodische Doppler-Verschiebung liefert die **Mindestmasse** $m \\sin i$ (1995: 51 Pegasi b).
  - **Kombination Transit + RV:** Radius + Masse → mittlere **Dichte** $\\rho = m / V$ (Gesteinsplanet vs. Gasriese!).
  - **Direktabbildung & JWST-Transmissionsspektren:** Koronagraph blockt Sternlicht für junge Riesenplaneten; beim Transit filtert die Exoplaneten-Atmosphäre charakteristische Molekül-Linien ($\\text{H}_2\\text{O}$, $\\text{CO}_2$, $\\text{CH}_4$) ins Sternlicht.
- **Habitabilität & Astrobiologie:**
  - **Habitable Zone (HZ):** Abstandsbereich für flüssiges Oberflächenwasser ($d_{\\text{HZ}} \\approx \\sqrt{L/L_\\odot}\\,\\text{AE}$); hängt stark von Atmosphäre & Treibhauseffekt ab (Venus ~465 °C!). Bei Roten Zwergen sehr eng → gebundene Rotation & Flares.
  - **Biosignaturen:** Chemisches **Ungleichgewicht** wie gleichzeitiges $\\text{O}_2 + \\text{CH}_4$ ist viel aussagekräftiger als ein Einzelgas.
  - **Extremophile & Ozeanmonde:** Tiefsee-Hydrothermalquellen („Schwarze Raucher“) beweisen Leben ohne Sonnenlicht → **Europa** (Jupiter) und **Enceladus** (Saturn) als heiße Astrobiologie-Ziele!
  - **Drake-Gleichung & Fermi-Paradoxon:** $N = R_* f_p n_e f_l f_i f_c L$ schätzt kommunizierende Zivilisationen ab — „Wo sind alle?“ (Großer Filter, Distanzen, kurze Lebensdauer).
- **Raketenphysik & Orbitalmechanik:**
  - **Newton III im Vakuum:** Raketen stützen sich nicht an Luft ab, sondern an ausgestoßenen Abgasen (Impulserhaltung).
  - **Ziolkowski-Raketengleichung:** $\\Delta v = v_e \\cdot \\ln\\!\\left(\\frac{m_0}{m_f}\\right)$ → exponentielles Massenverhältnis (**Stufenraketen** werfen leere Tanks ab!).
  - **Orbits:** **LEO** (~400 km, $v \\approx 7{,}7\\,\\text{km/s}$, ~92 Min.) · **GEO** (35.786 km über Äquator, 24 h) · Fluchtgeschwindigkeit $v_2 = \\sqrt{2}\\,v_1 \\approx 11{,}2\\,\\text{km/s}$.
  - **Hohmann-Transfer & Gravity Assist:** Zwei Zündungen (Perigäum + Apogäum) für sparsame Übergangsellipse; Swing-by stiehlt dem Planeten winzigen Bahnimpuls für gewaltigen Geschwindigkeitsgewinn!
- **Moderne Raumfahrt & Mission-Design:**
  - **Lagrange-Punkte (L1–L5):** **L1** für Sonnenforschung (SOHO); **L2** (1,5 Mio. km hinter der Erde) für Infrarot-Teleskope (**JWST**, Euclid — Sonne/Erde/Mond immer auf einer Seite!); **L4/L5** stabil (Trojaner).
  - **Mars-Transferfenster:** Öffnet sich alle **~26 Monate** (synodische Periode); Flugzeit ~8–9 Monate.
  - **Wiedereintritt & Hitzeschild:** Nicht primär Oberflächenreibung, sondern **Stoßwellen-Kompression** der Luft vor einer **stumpfen** Kapsel erzeugt Plasma-Hitze → ablativer Hitzeschild + enger Eintrittskorridor!`,
    lessons: [
      /* ---------- Lektion 21 ---------- */
      {
        id: 'sast-l21',
        title: 'Exoplaneten entdecken: Transits, Radialgeschwindigkeit & JWST-Spektren',
        goal: 'Transit-Lichtkurven quantitativ auswerten, die Radialgeschwindigkeitsmethode mit Transits zur Dichtebestimmung kombinieren sowie Direktabbildung und JWST-Transmissionsspektren verstehen.',
        set: makeSet('sast-l21-set', now, {
          kind: 'math',
          topic: 'Exoplaneten-Nachweismethoden & JWST',
          intro: 'Vor 1995 kannten wir keinen einzigen Planeten um einen sonnenähnlichen Stern — heute sind es über 5.800! Lerne die genialen Tricks, mit denen wir winzige Welten aus Lichtjahren Entfernung entlarven.',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'TESS-Kandidat TOI-700: Falsch-Positiv oder echter Exoplanet?',
            role: 'Exoplaneten-Forscher:in',
            setting: 'Das TESS-Weltraumteleskop meldet einen periodischen Helligkeitseinbruch alle 11,2 Tage bei einem nahen Roten Zwerg. Ist es wirklich eine Super-Erde?',
            goal: 'Berechne Transittiefen im Regler-Labor, kombiniere Transit mit Radialgeschwindigkeit und steuere eine echte Entdeckungs-Kampagne bis zum JWST-Spektrum.',
          },
          glossary: [
            { term: 'Exoplanet', def: 'Ein Planet außerhalb unseres Sonnensystems, der einen anderen Stern umkreist (oder frei durch die Galaxis treibt).' },
            { term: 'Transitmethode', def: 'Nachweis durch winzige, periodische Helligkeitseinbrüche in der Lichtkurve, wenn ein Planet aus unserer Sicht vor seinem Stern vorbeizieht.' },
            { term: 'Transittiefe ΔF/F', def: 'Relativer Helligkeitsabfall gleich dem Flächenverhältnis der Scheiben: ΔF/F = (R_p / R_*)².' },
            { term: 'Radialgeschwindigkeitsmethode (RV)', def: 'Messung des winzigen gravitativen „Wackelns“ des Sterns über periodische Doppler-Verschiebungen seiner Spektrallinien → liefert Mindestmasse.' },
            { term: 'Transmissionsspektroskopie', def: 'Analyse des Sternlichts, das beim Transit durch den dünnen Atmosphären-Rand eines Exoplaneten filtert und chemische Fingerabdrücke (H₂O, CO₂, CH₄) trägt.' },
          ],
          hook: {
            title: 'Erst schätzen: Wie stark dunkelt die Erde unsere Sonne bei einem Transit ab?',
            text: 'Angenommen, außerirdische Astronomen beobachten unsere Sonne exakt von der Kante her, wenn unsere **Erde** ($R_\\oplus \\approx \\frac{1}{109} R_\\odot$) vor der Sonnenscheibe vorbeizieht. Um wie viel Prozent sinkt die Helligkeit der Sonne?',
            analogy: 'Wie eine winzige Fruchtfliege, die in hundert Metern Entfernung quer vor einem Stadion-Flutlicht vorbeifliegt!',
            check: {
              type: 'choice',
              q: 'Wie tief ist der Helligkeitseinbruch $\\Delta F / F = (R_\\oplus / R_\\odot)^2 \\approx (1/109)^2$ beim Erd-Transit?',
              options: [
                'Etwa 10 % (ein Zehntel des Sonnenlichts)',
                'Etwa 1 % (wie bei Jupiter)',
                'Winzige 0,0084 % (nur 84 Teile pro Million = 84 ppm!)',
              ],
              correct: 2,
              why: '$(1/109)^2 \\approx 0{,}000084 = 0{,}0084\\,\\%$ (84 ppm)! Genau deshalb brauchte es Weltraumteleskope wie Kepler und TESS ohne störende Erdatmosphäre.',
            },
          },
          bites: [
            {
              title: 'Die Transitmethode: Schatten-Spiele in der Lichtkurve',
              text: 'Zieht ein Exoplanet aus unserer Sichtlinie vor seinem Stern vorbei, blockiert seine Kreisfläche $\\pi R_p^2$ einen winzigen Teil der Sternscheibe $\\pi R_*^2$. In der **Lichtkurve** entsteht eine U-förmige Delle der **Transittiefe**:\n$$\\frac{\\Delta F}{F} = \\left(\\frac{R_p}{R_*}\\right)^2$$\nDaraus erhalten wir direkt den **Planetenradius $R_p$** und aus dem Zeitabstand zwischen den Dellen die **Umlaufzeit $P$**! Weil $R_*^2$ im Nenner steht, erzeugt derselbe erdgroße Planet vor einem **kleinen Roten Zwerg** ($R_* \\approx 0{,}2\\,R_\\odot$) eine **25-mal tiefere** Delle als vor unserer Sonne — deshalb sind Systeme wie **TRAPPIST-1** für Transits so spektakulär zugänglich!',
              analogy: 'Ein Tennisball vor einer großen Kinoleinwand fällt kaum auf — derselbe Tennisball vor einem kleinen Scheinwerfer dunkelt fast das halbe Bild ab!',
              takeaway: 'Die Transittiefe $\\Delta F/F = (R_p/R_*)^2$ misst den Planetenradius; kleine Sterne (Rote Zwerge) machen Erd-Transits 25× leichter messbar.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Ein Gasriese hat genau ein Zehntel des Sternradius ($R_p / R_* = 0{,}1$). Wie viel Prozent des Sternlichts blockiert er beim Transit?',
                options: ['10 %', '1 % (weil $0{,}1^2 = 0{,}01$)', '0,1 %'],
                correct: 1,
                why: 'Es zählt das *Flächenverhältnis* $(R_p/R_*)^2 = 0{,}1^2 = 0{,}01 = 1\\,\\%$ — genau wie Jupiter vor der Sonne!',
              },
            },
            {
              title: 'Radialgeschwindigkeit (RV): Das Wackeln des Sterns & die Dichte-Formel',
              text: 'Nicht nur der Planet kreist um den Stern — **beide** umkreisen ihren gemeinsamen Schwerpunkt! Ein schwerer Planet zerrt den Stern periodisch minimal auf uns zu (**Blauverschiebung**) und wieder von uns weg (**Rotverschiebung**). Mit hochpräzisen Spektrografen (Genauigkeit unter $1\\,\\text{m/s}$!) gelang 1995 die erste Entdeckung eines Exoplaneten um einen sonnenähnlichen Stern: **51 Pegasi b** (ein „Heißer Jupiter“, Nobelpreis 2019 für Mayor & Queloz). Die RV-Methode liefert die **Masse** (genauer $m \\sin i$). Der Clou der Astrophysik: Misst man einen Planeten mit **beiden** Methoden (Transit → Radius $R_p$, RV → Masse $m$), berechnet man sofort seine **mittlere Dichte $\\rho = m / (\\frac{4}{3}\\pi R_p^3)$** — und weiß, ob er aus Gestein (~5 g/cm³), Wasser/Eis (~2 g/cm³) oder leichtem Gas (~0,7–1,3 g/cm³) besteht!',
              pitfall: 'Die Transitmethode allein liefert *niemals* die Masse eines Planeten, und die RV-Methode allein liefert *niemals* seinen Radius — erst ihre Kombination enthüllt die Natur der Welt!',
              takeaway: 'Transit liefert den Radius, Radialgeschwindigkeit die Masse — zusammen verraten sie die mittlere Dichte (Gestein vs. Gasriese).',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Aus einer einzelnen Transit-Lichtkurve lässt sich direkt die exakte Masse des Exoplaneten ablesen.',
                answer: false,
                why: 'Falsch! Der Transit misst nur das Flächenverhältnis $(R_p/R_*)^2$ (also den Radius) und die Umlaufzeit; für die Masse braucht man Radialgeschwindigkeit (oder Transit-Timing-Variationen).',
              },
            },
            {
              title: 'Direktabbildung & JWST-Transmissionsspektren: Atmosphären riechen',
              text: 'Einen Exoplaneten direkt neben seinem milliardenfach helleren Stern zu fotografieren (**Direktabbildung**) gelingt heute mit **Koronagraphen** (die das Sternlicht ausblenden) vor allem bei **jungen, noch glühend heißen Gasriesen** im Infraroten weit außen um ihren Stern (z. B. HR 8799). Noch tiefere Einblicke in Planeten-Atmosphären liefert das **James-Webb-Weltraumteleskop (JWST)** per **Transmissionsspektroskopie**: Während eines Transits dringt ein winziger Bruchteil des Sternlichts durch die Atmosphäre am Rand des Planeten. Moleküle wie $\\text{H}_2\\text{O}$, $\\text{CO}_2$, $\\text{CH}_4$ oder $\\text{SO}_2$ schlucken ganz bestimmte Infrarot-Wellenlängen — dadurch wirkt der Planet bei diesen Wellenlängen minimal „größer“! So wies JWST 2022 erstmals eindeutig **$\\text{CO}_2$** in der Atmosphäre des Exoplaneten **WASP-39 b** nach!',
              analogy: 'Wie ein buntes Kirchenfenster vor der Sonne: An den fehlenden Farben im durchfallenden Licht erkennst du exakt, aus welchem Glas (welchen Molekülen) das Fenster besteht.',
              takeaway: 'JWST analysiert Sternlicht, das beim Transit durch Exoplaneten-Atmosphären filtert, und identifiziert Moleküle wie H₂O, CO₂ und CH₄ über Lichtjahre hinweg.',
              check: {
                type: 'choice',
                q: 'Warum gelingt die **Direktabbildung** (echtes Foto des Exoplaneten) bisher vor allem bei jungen, heißen Gasriesen weit weg von ihrem Stern?',
                options: [
                  'Weil sie im Infraroten noch stark selbst leuchten und ihr großer Winkelabstand das Ausblenden des Sterns per Koronagraph erlaubt',
                  'Weil junge Planeten nur aus Eis bestehen und Sonnenlicht zu 100 % spiegeln',
                  'Weil Gasriesen keine Schwerkraft auf ihren Stern ausüben',
                ],
                correct: 0,
                why: 'Im Infraroten ist der Helligkeitskontrast zwischen Stern und jungem, heißem Gasriesen tausendfach günstiger als im sichtbaren Licht — und der große Abstand trennt ihn sauber vom Stern!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die charakteristische U-förmige Delle einer Transit-Lichtkurve: Tiefe = (R_p / R_*)².',
              diagram: {
                type: 'flow',
                title: 'Ablauf & Auswertung eines Exoplaneten-Transits',
                steps: [
                  '100 % Sternhelligkeit (Basislinie)',
                  'Eintritt: Planet schiebt sich vor Sternrand',
                  'Minimum: Tiefe ΔF/F = (R_p / R_*)²',
                  'Austritt → Periodische Wiederholung = Umlaufzeit P',
                ],
                highlight: 'Minimum: Tiefe ΔF/F = (R_p / R_*)²',
              },
            },
            {
              caption: 'Vergleich der vier wichtigsten Exoplaneten-Methoden und was sie jeweils verraten.',
              diagram: {
                type: 'table',
                title: 'Werkzeugkasten der Exoplaneten-Forschung',
                headers: ['Methode', 'Messprinzip', 'Was wir lernen'],
                rows: [
                  ['Transit (Kepler/TESS)', 'Helligkeitsabfall ΔF/F', 'Radius R_p & Umlaufzeit P'],
                  ['Radialgeschwindigkeit', 'Doppler-Wackeln des Sterns', 'Mindestmasse m · sin(i)'],
                  ['Direktabbildung', 'Koronagraph im Infraroten', 'Bahn & Eigenstrahlung junger Riesen'],
                  ['Transmissionsspektrum', 'Sternlicht durch Atmosphäre (JWST)', 'Moleküle (H₂O, CO₂, CH₄)'],
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Exoplanet mit Radius $R_p = 2\\,R_\\oplus$ (Super-Erde) zieht vor einem kleinen Roten Zwerg mit $R_* = 0{,}25\\,R_\\odot \\approx 27{,}25\\,R_\\oplus$ vorbei. Berechne die Transittiefe $\\Delta F / F$ in Prozent (Hinweis: $1\\,R_\\odot \\approx 109\\,R_\\oplus$).',
            steps: [
              'Sternradius in Erdradien: $R_* = 0{,}25 \\cdot 109\\,R_\\oplus = 27{,}25\\,R_\\oplus$.',
              'Radienverhältnis: $\\frac{R_p}{R_*} = \\frac{2}{27{,}25} \\approx 0{,}0734$.',
              'Quadrieren für die Transittiefe: $\\frac{\\Delta F}{F} = (0{,}0734)^2 \\approx 0{,}00539 = 0{,}54\\,\\%$ (5.390 ppm!).',
              'Vergleich: Vor unserer Sonne hätte dieselbe Super-Erde nur $(2/109)^2 \\approx 0{,}034\\,\\%$ — vor dem Roten Zwerg ist das Signal **16-mal stärker**!',
            ],
            answer: 'Etwa **$0{,}54\\,\\%$** (5.390 ppm) Helligkeitseinbruch — locker messbar für TESS und sogar gute Bodenteleskope!',
            checkpoint: {
              afterStep: 2,
              question: 'Warum steigt das Transitsignal um Faktor 16, wenn der Sternradius auf ein Viertel schrumpft?',
              options: [
                'Weil die Sternfläche mit $R_*^2$ schrumpft — ein Viertel Radius bedeutet $1/16$ der Fläche!',
                'Weil der Planet vor einem Roten Zwerg viermal größer wird',
                'Weil Rote Zwerge 16-mal weiter weg stehen',
              ],
              correct: 0,
              explain: 'In $\\Delta F / F = (R_p / R_*)^2$ steht $R_*$ im Quadrat im Nenner: $(1/4)^2 = 1/16$, also 16× tiefere Transit-Delle!',
            },
            whatIf: {
              question: 'Was wäre, wenn die Bahnebene des Planeten um 20° gegenüber unserer Sichtlinie gekippt wäre?',
              answer: 'Dann zieht der Planet aus unserer Sicht knapp ober- oder unterhalb des Sterns vorbei — es gibt **gar keinen Transit**! Die Radialgeschwindigkeitsmethode könnte ihn dagegen trotzdem noch entdecken.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'tune',
              afterBite: 0,
              level: 1,
              prompt: 'TESS-Signal-Labor: Dein Teleskop erkennt Transits sicher ab einer Tiefe von **1.000 ppm** ($0{,}1\\,\\%$). Die Formel lautet $\\text{Tiefe} = 10^6 \\cdot \\left(\\frac{r_p}{109 \\cdot r_s}\\right)^2$ (mit Planetenradius `rp` in Erdradien und Sternradius `rs` in Sonnenradien). Stelle `rp` und `rs` so ein, dass du über **1.000 ppm** kommst!',
              expr: '1000000 * (rp / (109 * rs))^2',
              vars: [
                { name: 'rp', label: 'Planetenradius', min: 1, max: 12, step: 0.5, init: 1.5, unit: 'R⊕' },
                { name: 'rs', label: 'Sternradius', min: 0.15, max: 1.5, step: 0.05, init: 1.0, unit: 'R☉' },
              ],
              result: { label: 'Transittiefe', unit: 'ppm' },
              plot: { xVar: 'rs', min: 0.15, max: 1.5 },
              goal: { kind: 'above', value: 1000, claim: 'Entweder ein größerer Planet oder ein kleinerer Stern (Roter Zwerg!) hebt das Transitsignal dramatisch über 1.000 ppm!' },
              predictFirst: {
                q: 'Wie kannst du selbst einen kleinen erdgroßen Planeten (`rp = 1 R⊕`) über die 1.000-ppm-Schwelle heben?',
                options: [
                  'Indem du um einen kleinen Roten Zwerg suchst (kleines `rs`, z. B. `0,25 R☉`)',
                  'Indem du um einen gigantischen Riesenstern suchst (großes `rs`)',
                  'Gar nicht — `rs` beeinflusst die Transittiefe nicht',
                ],
                correct: 0,
              },
              hints: ['Verkleinere den Sternradius `rs` Richtung `0.25` (Roter Zwerg) oder vergrößere `rp` Richtung `4` (Neptun-Größe).'],
              explain: 'Bei `rp = 1,5 R⊕` und `rs = 0,4 R☉` erreicht die Tiefe bereits `1.184 ppm` — genau deshalb liebt die Exoplaneten-Jagd kleine Rote Zwerge!',
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Ein heißer Gasriese mit genau $R_p / R_* = 0{,}1$ zieht vor seinem Stern vorbei. Wie groß ist die Transittiefe $\\Delta F / F$ in **Prozent**?',
              answer: { type: 'number', value: '1', tolerance: 0.02 },
              hints: ['Quadriere $0{,}1$ und wandle die Dezimalzahl in Prozent um ($\times 100$).'],
              steps: ['$(0{,}1)^2 = 0{,}01 = 1\\,\\%$.'],
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jede Messung der passenden Exoplaneten-Technik zu.',
              groups: ['Transitmethode', 'Radialgeschwindigkeit (RV)', 'JWST-Transmissionsspektrum'],
              items: [
                { text: 'Periodische U-förmige Delle in der Sternhelligkeit liefert $R_p$', group: 0 },
                { text: 'Periodische Blau-/Rotverschiebung des Sterns liefert Mindestmasse $m \\sin i$', group: 1 },
                { text: 'Infrarot-Absorptionsbanden von $\\text{CO}_2$ und $\\text{H}_2\\text{O}$ während des Transits', group: 2 },
                { text: 'Entdeckung von 51 Pegasi b im Jahr 1995 durch Mayor & Queloz', group: 1 },
                { text: 'Kepler- und TESS-Durchmusterungen tausender Sterne gleichzeitig', group: 0 },
              ],
              hints: ['Helligkeitsabfall = Transit, Stern-Wackeln/Doppler = RV, Moleküle in Atmosphäre = JWST-Spektrum.'],
              explain: 'Erst das Zusammenspiel aller drei Methoden liefert Radius, Masse, Dichte und Atmosphären-Chemie!',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'In diesem Laborprotokoll zu einem neu entdeckten Exoplaneten steckt ein fachlicher Fehler. Finde ihn!',
              steps: [
                'TESS misst alle 8,4 Tage einen sauberen Helligkeitseinbruch von 0,25 % bei einem nahen Zwergstern.',
                'Aus dem bekannten Sternradius und $\\Delta F / F = (R_p / R_*)^2$ berechnen wir den Planetenradius zu $R_p = 1{,}8\\,R_\\oplus$.',
                'Da wir nun den Radius aus der Transit-Lichtkurve kennen, können wir ohne weitere Beobachtung direkt die Planetenmasse ablesen und sicher beweisen, dass es ein reiner Gesteinsplanet ist.',
              ],
              errorIndex: 2,
              fixes: [
                'Ein Transit liefert *nur* den Radius — für Masse und mittlere Dichte (Gesteinsplanet vs. Mini-Neptun!) brauchen wir zwingend eine Radialgeschwindigkeitsmessung (oder TTV).',
                'Aus der Transittiefe lässt sich gar kein Radius berechnen, sondern nur die Oberflächentemperatur.',
                'Ein Helligkeitseinbruch von 0,25 % kann niemals von einem Planeten stammen.',
              ],
              correctFix: 0,
              hints: ['Bei $R_p = 1{,}8\\,R_\\oplus$ könnte es eine dichte Super-Erde *oder* ein fluffiger gasreicher Mini-Neptun sein — was fehlt?'],
              explain: 'Ohne Masse (via RV) bleibt die Dichte unbekannt — genau um $1{,}6$–$2{,}0\\,R_\\oplus$ liegt die spannende Grenze zwischen Gesteins-Super-Erden und gasreichen Mini-Neptunen!',
            },
            {
              type: 'scenario',
              level: 3,
              prompt: 'Boss-Mission Exoplaneten-Jagd: TESS liefert einen heißen Kandidaten um einen nahen Stern. Führe dein Team sicher von der ersten Delle bis zur JWST-Publikation!',
              start: 'tess',
              meters: [
                { id: 'conf', label: 'Konfidenz', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'time', label: 'Teleskop-Budget', init: 100, min: 0, max: 100, unit: 'h' },
              ],
              nodes: [
                {
                  id: 'tess',
                  text: 'TESS meldet eine periodische 0,4-%-Delle alle 14 Tage — aber die Delle ist eher spitz V-förmig statt flach U-förmig. Was prüfst du zuerst, bevor du teure JWST-Zeit beantragst?',
                  choices: [
                    {
                      text: 'Hochauflösende Nachbeobachtung & Lichtkurven-Check auf einen bedeckungsveränderlichen Hintergrund-Doppelstern (Falsch-Positiv-Test!)',
                      next: 'rv',
                      score: 2,
                      feedback: 'Klug gehandelt! V-förmige Dellen sind klassische Warnsignale für streifende Doppelsterne. Deine Prüfung schließt den Hintergrundstern aus — es ist ein echter streifender Planet!',
                      effects: { conf: 25, time: -10 },
                    },
                    {
                      text: 'Sofort 60 Stunden JWST-Zeit beantragen — jede Delle in TESS ist automatisch ein Planet',
                      next: 'rv',
                      score: 0,
                      feedback: 'Teurer Fehler! Das JWST-Komitee lehnt unbestätigte Kandidaten ohne Falsch-Positiv-Prüfung ab und du verlierst wertvolles Budget.',
                      effects: { conf: -10, time: -35 },
                    },
                  ],
                },
                {
                  id: 'rv',
                  text: 'Der Transit ist echt und liefert $R_p = 1{,}7\\,R_\\oplus$. Nun willst du herausfinden, ob es eine felsige Super-Erde oder ein gasreicher Mini-Neptun ist. Welche Messung bestellst du?',
                  choices: [
                    {
                      text: 'Radialgeschwindigkeits-Kampagne (z. B. ESPRESSO/HARPS) zur Massenbestimmung → mittlere Dichte ρ = m / V berechnen',
                      next: 'jwst',
                      score: 2,
                      feedback: 'Volltreffer! Die RV-Daten liefern $m = 5{,}2\\,M_\\oplus$ → mittlere Dichte $\\rho \\approx 5{,}8\\,\\text{g/cm}^3$: eindeutig ein felsiger Gesteinsplanet!',
                      effects: { conf: 25, time: -20 },
                    },
                    {
                      text: 'Noch 50 weitere identische TESS-Transits sammeln, um daraus die Masse zu berechnen',
                      next: 'jwst',
                      score: 0,
                      feedback: 'Sackgasse! Auch 50 Transits allein liefern nur Radius und Periode — ohne RV bleibt die Masse unbekannt.',
                      effects: { conf: -5, time: -25 },
                    },
                  ],
                },
                {
                  id: 'jwst',
                  text: 'Bestätigter Gesteinsplanet um einen nahen, hellen Roten Zwerg! Wie weist du nun Moleküle wie $\\text{H}_2\\text{O}$ und $\\text{CO}_2$ in seiner Atmosphäre nach?',
                  choices: [
                    {
                      text: 'JWST-Transmissionsspektroskopie im Infraroten während mehrerer Transits aufnehmen',
                      score: 2,
                      feedback: 'Meisterhafte Entdeckung! Das JWST-Infrarotspektrum zeigt klare Absorptionssignaturen — ein Meilenstein für die Exoplaneten-Forschung!',
                      effects: { conf: 15, time: -20 },
                    },
                    {
                      text: 'Optische Direktabbildung versuchen — obwohl der Planet extrem nah an seinem Stern kreist',
                      score: 0,
                      feedback: 'Ungeeignet! Bei nur 14 Tagen Umlaufzeit überstrahlt der Stern den kleinen Gesteinsplaneten für Direktabbildung komplett — Transmissionsspektroskopie ist hier der Königsweg.',
                      effects: { conf: -15, time: -20 },
                    },
                  ],
                },
              ],
              hints: ['1. Falsch-Positiv ausschließen, 2. Masse per Radialgeschwindigkeit messen, 3. Atmosphäre per JWST-Transmissionsspektrum prüfen!'],
              explain: 'Genau dieser dreistufige Workflow (Transit → Falsch-Positiv/RV → JWST-Spektrum) ist der Goldstandard moderner Exoplaneten-Entdeckung.',
            },
          ],
        }),
      },

      /* ---------- Lektion 22 ---------- */
      {
        id: 'sast-l22',
        title: 'Habitabilität & Astrobiologie: Habitable Zone, Biosignaturen & Fermi-Paradoxon',
        goal: 'Die Habitable Zone über die Sternleuchtkraft abschätzen, Biosignaturen und Extremophile (Ozeanmonde!) bewerten sowie Drake-Gleichung und Fermi-Paradoxon kritisch einordnen.',
        set: makeSet('sast-l22-set', now, {
          kind: 'math',
          topic: 'Habitabilität, Biosignaturen & Astrobiologie',
          intro: 'Sind wir allein im Kosmos? Zwischen glühender Venus, den verborgenen Tiefsee-Ozeanen von Europa & Enceladus und dem rätselhaften Schweigen des Fermi-Paradoxons beginnt die vielleicht spannendste Frage der Wissenschaft!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Astrobiologie-Kommission: Wo lohnt die Suche nach Leben?',
            role: 'Astrobiolog:in',
            setting: 'Dein Institut muss ein Milliarden-Budget zwischen einem Exoplaneten um einen Roten Zwerg, dem Jupitermond Europa und der Suche nach Biosignaturen aufteilen.',
            goal: 'Berechne Habitable Zonen, erkenne verlässliche Biosignaturen und bewerte die Faktoren der Drake-Gleichung.',
          },
          glossary: [
            { term: 'Habitable Zone (HZ)', def: 'Abstandsbereich um einen Stern, in dem bei geeigneter Atmosphäre flüssiges Wasser auf einer Planetenoberfläche stabil sein kann (d_HZ ≈ √(L/L_☉) AE).' },
            { term: 'Biosignatur', def: 'Messbares chemisches oder spektrales Anzeichen für biologische Aktivität — besonders stark bei gleichzeitigem Vorkommen reaktiver Gase (z. B. O₂ + CH₄).' },
            { term: 'Extremophile', def: 'Irdische Organismen, die unter extremen Bedingungen gedeihen (Tiefsee-Hydrothermalquellen, Säure, ewiges Eis) und den Lebensraum-Begriff stark erweitern.' },
            { term: 'Drake-Gleichung', def: 'Von Frank Drake (1961) aufgestellte Abschätzungsformel N = R_* · f_p · n_e · f_l · f_i · f_c · L für die Zahl kommunizierender Zivilisationen in der Milchstraße.' },
            { term: 'Fermi-Paradoxon', def: 'Der scheinbare Widerspruch zwischen der riesigen Zahl möglicher Planeten im alten Universum und dem bisherigen Fehlen klarer Spuren außerirdischer Zivilisationen.' },
          ],
          hook: {
            title: 'Erst schätzen: Wie heiß ist es auf der Venus trotz ähnlicher Sonnenentfernung?',
            text: 'Die **Venus** ist fast genauso groß wie die Erde und liegt nur knapp innen am Rand der Habitablen Zone ($0{,}72\\,\\text{AE}$). Doch ihre extrem dichte $\\text{CO}_2$-Atmosphäre löste einen **galoppierenden Treibhauseffekt** aus. Wie heiß ist es auf ihrer Oberfläche ungefähr?',
            analogy: 'Ohne Treibhauseffekt läge die Erde bei frostigen $-18\\,^\\circ\\text{C}$; mit zu viel $\\text{CO}_2$ wird ein Planet zum Blei-schmelzenden Backofen!',
            check: {
              type: 'estimate',
              q: 'Mittlere Oberflächentemperatur der Venus in °C:',
              min: 50,
              max: 700,
              step: 5,
              unit: '°C',
              answer: 465,
              tolerance: 60,
              why: 'Unglaubliche **~465 °C** — heißer als Merkur, obwohl Venus fast doppelt so weit von der Sonne entfernt ist! Die Atmosphäre entscheidet genauso über Habitabilität wie der Abstand.',
            },
          },
          bites: [
            {
              title: 'Die Habitable Zone (Goldilocks-Zone) & die Falle der Roten Zwerge',
              text: 'Flüssiges Wasser gilt als ideales Lösungsmittel für komplexe Chemie. Die **klassische Habitable Zone (HZ)** liegt dort, wo die Strahlungsflussdichte ($\\propto L / d^2$) der irdischen ähnelt — ihr mittlerer Radius skaliert daher mit der Wurzel der Sternleuchtkraft:\n$$d_{\\text{HZ}} \\approx \\sqrt{\\frac{L}{L_\\odot}}\\,\\text{AE}$$\nBei unserer Sonne liegt die HZ grob zwischen $0{,}95$ und $1{,}7\\,\\text{AE}$. Doch der Abstand allein reicht **nicht**: Ohne Treibhausgase fröre die Erde zu, und zu viel $\\text{CO}_2$ röstete Venus bei 465 °C! Und um häufige **Rote Zwerge** ($L \\ll L_\\odot$) liegt die HZ so extrem nah am Stern, dass Planeten oft **gebunden rotieren** (eine Seite ewiger Tag, eine ewige Nacht) und heftigen **UV-/Röntgen-Flares** ausgesetzt sind, die Atmosphären wegreißen können!',
              analogy: 'Wie der Wohlfühl-Abstand zu einem Lagerfeuer: Ein kleines Teelicht (Roter Zwerg) zwingt dich ganz dicht heran — doch wehe, es sprüht Funken (Flares)!',
              takeaway: 'Die Habitable Zone skaliert als $d_{\\text{HZ}} \\approx \\sqrt{L/L_\\odot}\\,\\text{AE}$ — aber erst Atmosphäre, Magnetfeld und Sternaktivität entscheiden über echte Bewohnbarkeit.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Ein Stern leuchtet genau **viermal so hell** wie unsere Sonne ($L = 4\\,L_\\odot$). In welchem Abstand $d_{\\text{HZ}}$ liegt die Mitte seiner Habitablen Zone?',
                options: ['Bei $2\\,\\text{AE}$ ($\\sqrt{4} = 2$)', 'Bei $4\\,\\text{AE}$', 'Bei $0{,}5\\,\\text{AE}$'],
                correct: 0,
                why: 'Da Strahlungsfluss wie $1/d^2$ abnimmt, kompensiert doppelter Abstand ($2^2 = 4$) exakt die vierfache Leuchtkraft!',
              },
            },
            {
              title: 'Biosignaturen & Extremophile: Leben jenseits der Habitablen Zone',
              text: 'Woran erkennen Teleskope wie JWST oder künftige Großteleskope echtes Leben aus Lichtjahren Distanz? Ein einzelnes Gas kann täuschen — sogar Sauerstoff ($\\text{O}_2$) kann abiotisch entstehen, wenn UV-Licht Wasserdampf spaltet und Wasserstoff ins All entweicht! Viel überzeugender ist ein **chemisches Ungleichgewicht**, etwa das gleichzeitige Vorkommen von **Sauerstoff ($\\text{O}_2$ / Ozon $\\text{O}_3$)** und **Methan ($\\text{CH}_4$)** — denn beide Gase würden sich ohne ständigen biologischen Nachschub rasch gegenseitig zerstören! Und noch eine Revolution: Irdische **Extremophile** an **Tiefsee-Hydrothermalquellen („Schwarze Raucher“)** leben völlig ohne Sonnenlicht von chemischer Energie. Genau deshalb gelten die eisbedeckten **Ozeanmonde Europa** (Jupiter) und **Enceladus** (Saturn, mit Wasser-Geysiren!) weit *außerhalb* der klassischen HZ als Top-Kandidaten für außerirdisches Leben in unserem eigenen Sonnensystem!',
              contrast: {
                myth: '„Leben kann es ausschließlich auf Planeten in der klassischen Habitablen Zone mit Sonnenlicht geben.“',
                reality: 'Gezeitenreibung durch Gasriesen hält unter den Eiskrusten von Europa und Enceladus riesige flüssige Salzwasser-Ozeane mit möglicher Hydrothermal-Chemie warm — ganz ohne Sonnenlicht!',
                why: 'Die Entdeckung von Schwarzen Rauchern auf der Erde hat das potenzielle Lebensvolumen im Kosmos vervielfacht.',
              },
              takeaway: 'Starke Biosignaturen sind chemische Ungleichgewichte (wie $\\text{O}_2 + \\text{CH}_4$); dank Gezeitenheizung erweitern Ozeanmonde wie Europa und Enceladus die Suche weit über die HZ hinaus.',
              check: {
                type: 'tf',
                statement: 'Der alleinige Nachweis von etwas Sauerstoff (O₂) in einer Exoplaneten-Atmosphäre ist bereits ein 100 % eindeutiger, irrtumsfreier Beweis für außerirdisches Leben.',
                answer: false,
                why: 'Falsch! Starke UV-Strahlung (z. B. bei Roten Zwergen) kann Wasser abiotisch in H₂ und O₂ spalten — erst ein chemisches Ungleichgewicht wie O₂ + CH₄ zusammen ist ein starkes Indiz!',
              },
            },
            {
              title: 'Drake-Gleichung & das Große Schweigen: Das Fermi-Paradoxon',
              text: '1961 schrieb Frank Drake seine berühmte **Drake-Gleichung** als Denkgerüst (keine exakte Naturkonstante!) für die Zahl aktiv kommunizierender Zivilisationen $N$ in unserer Milchstraße:\n$$N = R_* \\cdot f_p \\cdot n_e \\cdot f_l \\cdot f_i \\cdot f_c \\cdot L$$\nDie astronomischen Faktoren links kennen wir heute dank Kepler/TESS erstaunlich gut: Fast jeder Stern hat Planeten ($f_p \\approx 1$), Milliarden liegen in der HZ! Die biologischen und zivilisatorischen Faktoren rechts — wie oft Leben entsteht ($f_l$), Intelligenz ($f_i$) und wie lange technologische Zivilisationen senden ($L$) — sind dagegen völlig unbekannt. Daraus erwächst das **Fermi-Paradoxon** („Wo sind alle?“): Wenn die Milchstraße 13 Milliarden Jahre alt ist, warum sehen wir keine offensichtlichen Spuren? Mögliche Antworten reichen vom **Großen Filter** (Entstehung komplexen Lebens oder Selbstzerstörung) über gewaltige **interstellare Distanzen** bis zur Möglichkeit, dass wir schlicht noch kaum gelauscht haben!',
              analogy: 'Nach SETI-Schätzungen gleicht unsere bisherige Suche nach künstlichen Funksignalen im All dem Versuch, ein einzelnes Wasserglas aus den Weltmeeren zu schöpfen und zu sagen: „Keine Fische da!“',
              takeaway: 'Die Drake-Gleichung zeigt: Planeten gibt es im Überfluss, aber Lebensentstehung ($f_l$) und Zivilisationsdauer ($L$) bestimmen das Rätsel des Fermi-Paradoxons.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Faktoren der Drake-Gleichung konnten durch Weltraumteleskope wie Kepler und TESS inzwischen recht gut bestimmt werden?',
                options: [
                  'Die Lebensdauer technologischer Zivilisationen $L$',
                  'Der Anteil der Sterne mit Planeten ($f_p$) und die Häufigkeit erdgroßer Planeten in der HZ ($n_e$)',
                  'Die Wahrscheinlichkeit für die Entstehung von Intelligenz ($f_i$)',
                ],
                correct: 1,
                why: 'Kepler und TESS zeigten, dass Planeten eher die Regel als die Ausnahme sind ($f_p \\approx 1$) — die biologischen Faktoren $f_l, f_i, L$ bleiben hingegen die großen Unbekannten!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Habitable Zone verschiebt sich mit der Leuchtkraft des Sterns — bei Roten Zwergen liegt sie extrem eng am Stern.',
              diagram: {
                type: 'table',
                title: 'Habitable Zone nach Sterntyp (Näherung d_HZ ≈ √(L/L☉))',
                headers: ['Sterntyp', 'Leuchtkraft L / L☉', 'Mitte der HZ (AE)', 'Besonderheit'],
                rows: [
                  ['Roter Zwerg (M)', '0,01', '≈ 0,1 AE', 'Extrem nah: gebundene Rotation & Flares'],
                  ['Sonnenähnlich (G)', '1,0', '≈ 1,0 AE', 'Stabil über ~10 Mrd. Jahre (Erde!)'],
                  ['Heißer F-Stern', '4,0', '≈ 2,0 AE', 'Weite HZ, aber kürzere Lebensdauer'],
                ],
              },
            },
            {
              caption: 'Struktur der Drake-Gleichung: Links gut gemessene Astronomie, rechts offene Fragen der Biologie & Zukunft.',
              diagram: {
                type: 'flow',
                title: 'Die Faktorenkette der Drake-Gleichung',
                steps: [
                  'Astronomie (gut bekannt): Sternentstehung R_* · Planeten f_p · HZ n_e',
                  'Biologie (offen): Lebensentstehung f_l · Intelligenz f_i',
                  'Technik & Zeit (offen): Kommunikation f_c · Lebensdauer L',
                  'Ergebnis N → Fermi-Paradoxon: Wo sind alle?',
                ],
                highlight: 'Biologie (offen): Lebensentstehung f_l · Intelligenz f_i',
              },
            },
          ],
          example: {
            problem: 'Ein kühler K-/M-Stern hat genau ein Sechzehntel der Sonnenleuchtkraft ($L = 0{,}0625\\,L_\\odot = \\frac{1}{16}\\,L_\\odot$). In welchem Abstand (in AE) empfängt ein Exoplanet dieselbe Strahlungsenergie wie unsere Erde?',
            steps: [
              'Nutze das Abstands-Leuchtkraft-Gesetz der Habitablen Zone: $d_{\\text{HZ}} = \\sqrt{\\frac{L}{L_\\odot}}\\,\\text{AE}$.',
              'Einsetzen: $d_{\\text{HZ}} = \\sqrt{\\frac{1}{16}}\\,\\text{AE} = \\frac{1}{4}\\,\\text{AE} = 0{,}25\\,\\text{AE}$.',
              'Das ist näher an seinem Stern als Merkur an unserer Sonne ($0{,}39\\,\\text{AE}$) — ein „Jahr“ dauert dort nur wenige Wochen!',
            ],
            answer: 'In **$0{,}25\\,\\text{AE}$** Abstand vom Stern.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum steht in $d_{\\text{HZ}} = \\sqrt{L/L_\\odot}$ eine Quadratwurzel?',
              options: [
                'Weil sich Sternenlicht kugelförmig ausbreitet und die Strahlungsstärke mit $1/d^2$ abnimmt',
                'Weil Planetenbahnen immer quadratisch sind',
                'Weil Wasser bei $0\\,^\\circ\\text{C}$ gefriert',
              ],
              correct: 0,
              explain: 'Die bestrahlte Kugelfläche wächst mit $4\\pi d^2$: Für konstante Einstrahlung $L / d^2$ muss $d \\propto \\sqrt{L}$ gelten!',
            },
            whatIf: {
              question: 'Welche Gefahr birgt dieser enge Abstand von $0{,}25\\,\\text{AE}$ für die Atmosphäre des Planeten?',
              answer: 'Starke Gezeitenkräfte bremsen seine Eigenrotation oft zu einer gebundenen Rotation (eine heiße Tag-, eine eisige Nachtseite), und energiereiche Stern-Flares können die Atmosphäre langfristig abtragen.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Ein heller F-Stern besitzt exakt das 9-Fache der Sonnenleuchtkraft ($L = 9\\,L_\\odot$). In welchem Abstand $d_{\\text{HZ}}$ (in AE) liegt das Zentrum seiner Habitablen Zone ($d_{\\text{HZ}} = \\sqrt{L/L_\\odot}$)?',
              answer: { type: 'number', value: '3', tolerance: 0.05 },
              hints: ['Ziehe die Quadratwurzel aus $9$.'],
              steps: ['$d_{\\text{HZ}} = \\sqrt{9}\\,\\text{AE} = 3\\,\\text{AE}$.'],
            },
            {
              type: 'connect',
              afterBite: 1,
              level: 2,
              prompt: 'Verbinde jedes astrobiologische Schlüsselkonzept mit seiner wichtigsten Konsequenz für die Suche nach Leben.',
              nodes: [
                { id: 'raucher', label: 'Schwarze Raucher (Extremophile)' },
                { id: 'o2ch4', label: 'Gleichzeitiges O₂ + CH₄' },
                { id: 'mzwerg', label: 'Enge HZ um Rote Zwerge' },
                { id: 'filter', label: 'Großer Filter & riesige Distanzen' },
                { id: 'monde', label: 'Ozeanmonde Europa & Enceladus spannend' },
                { id: 'bio', label: 'Starkes chemisches Ungleichgewicht (Biosignatur)' },
                { id: 'flare', label: 'Gebundene Rotation & Flare-Risiko' },
                { id: 'fermi', label: 'Mögliche Erklärung fürs Fermi-Paradoxon' },
              ],
              edgeKinds: [{ id: 'implies', label: 'bedeutet' }],
              expected: [
                { from: 'raucher', to: 'monde', kind: 'implies' },
                { from: 'o2ch4', to: 'bio', kind: 'implies' },
                { from: 'mzwerg', to: 'flare', kind: 'implies' },
                { from: 'filter', to: 'fermi', kind: 'implies' },
              ],
              hints: ['Ordne Extremophile den Ozeanmonden, O₂+CH₄ der Biosignatur, Rote Zwerge den Flares und den Großen Filter dem Fermi-Paradoxon zu.'],
              explain: 'Astrobiologie verknüpft Sternphysik, Atmosphärenchemie, Geologie der Eismonde und Wahrscheinlichkeitsabschätzungen.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Vervollständige die beiden Kerngedanken zu Biosignaturen und der Suche nach Zivilisationen.',
              text: 'Da Sauerstoff allein auch abiotisch entstehen kann, gilt das gleichzeitige Vorkommen von $\\text{O}_2$ und {{1}} als besonders starke Biosignatur. Die {{2}} strukturiert die Faktoren zur Abschätzung kommunizierender Zivilisationen in unserer Milchstraße.',
              gaps: [['Methan', 'CH4', 'CH_4'], ['Drake-Gleichung', 'Drake Gleichung']],
              distractors: ['Helium', 'Hubble-Formel'],
              hints: ['Gesucht sind das reaktive Gas CH₄ (Methan) und die berühmte Gleichung von Frank Drake (1961).'],
              explain: 'O₂ und Methan bauen sich rasch gegenseitig ab — koexistieren beide in großer Menge, deutet das stark auf laufende Nachproduktion (wie auf der Erde) hin.',
            },
            {
              type: 'estimate',
              afterBite: 0,
              level: 2,
              prompt: 'Ein kleiner Stern leuchtet nur mit einem Viertel der Sonnenleuchtkraft ($L = 0{,}25\\,L_\\odot$). Bei welchem Abstand (in AE) liegt die Mitte seiner Habitablen Zone ($d = \\sqrt{0{,}25}$)?',
              min: 0.1,
              max: 2.0,
              step: 0.05,
              unit: 'AE',
              answer: 0.5,
              tolerance: 0.1,
              hints: ['Berechne $\\sqrt{0{,}25} = 0{,}5$.'],
              explain: 'Bei einem Viertel der Sonnenleuchtkraft rückt die Habitable Zone genau auf den halben Erdabstand ($0{,}5\\,\\text{AE}$) heran.',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen zur Habitabilität und Astrobiologie sind fachlich korrekt? (Wähle alle richtigen)',
              options: [
                'Die Oberflächentemperatur eines Planeten hängt nicht nur vom Sternabstand, sondern entscheidend von seiner Atmosphäre (Treibhauseffekt) ab.',
                'Unter den Eiskrusten von Europa und Enceladus existieren dank Gezeitenheizung flüssige Ozeane weit außerhalb der klassischen Habitablen Zone.',
                'Die Drake-Gleichung liefert keine feste Zahl, sondern ein strukturiertes Gerüst bekannter (astronomischer) und unbekannter (biologischer) Faktoren.',
                'Das Fermi-Paradoxon beweist mathematisch, dass außerhalb der Erde keinerlei mikrobielles Leben existieren kann.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Spricht das Fermi-Paradoxon über Funk-Zivilisationen oder widerlegt es etwa Mikroben auf Europa?'],
              explain: 'Das Fermi-Paradoxon bezieht sich auf das Ausbleiben technologischer, interstellarer Zivilisationen — einfaches mikrobielles Leben könnte im Kosmos dennoch verbreitet sein!',
            },
          ],
        }),
      },

      /* ---------- Lektion 23 ---------- */
      {
        id: 'sast-l23',
        title: 'Raketenphysik & Orbitalmechanik: Ziolkowski, Orbits, Hohmann & Gravity Assist',
        goal: 'Die Ziolkowski-Raketengleichung im Labor anwenden, die Notwendigkeit von Stufenraketen begründen, LEO/MEO/GEO unterscheiden sowie Hohmann-Transfers und Gravity Assists verstehen.',
        set: makeSet('sast-l23-set', now, {
          kind: 'math',
          topic: 'Raketengleichung & Orbitalmechanik',
          intro: 'Warum wiegt eine Rakete beim Start zu über 90 % aus Treibstoff? Und wie schafften die Voyager-Sonden den Sprung zu allen vier Gasriesen fast ohne zusätzlichen Sprit? Willkommen in der Orbitalmechanik!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Startfreigabe für eine Tiefraum-Trägerrakete',
            role: 'Orbitalmechanik-Ingenieur:in',
            setting: 'Deine Rakete muss Nutzlast sicher in den Low Earth Orbit (Δv ≥ 9,4 km/s inkl. Luft- und Gravitationsverlusten) und von dort per Hohmann-Transfer in den GEO bringen.',
            goal: 'Meistere die Ziolkowski-Raketengleichung am Live-Regler, beschrifte die wichtigsten Erdorbits und plane einen Hohmann-Transfer.',
          },
          glossary: [
            { term: 'Ziolkowski-Raketengleichung', def: 'Grundgleichung der Raumfahrt: Δv = v_e · ln(m₀ / m_f) — verknüpft Geschwindigkeitsänderung Δv, Ausströmgeschwindigkeit v_e und Massenverhältnis m₀/m_f.' },
            { term: 'Delta-v (Δv)', def: 'Die „Währung“ der Raumfahrt: gesamte Geschwindigkeitsänderung, die eine Rakete oder Sonde für Start, Orbitwechsel und Bremsmanöver aufbringen muss.' },
            { term: 'LEO / GEO', def: 'Low Earth Orbit (~400 km, ISS, 7,7 km/s, 92 Min.) vs. Geostationärer Orbit (35.786 km über Äquator, 24 h Umlauf → steht scheinbar fest am Himmel).' },
            { term: 'Hohmann-Transfer', def: 'Besonders treibstoffsparende Übergangsellipse zwischen zwei Kreisbahnen mit genau zwei kurzen Triebwerkszündungen (Perigäum und Apogäum).' },
            { term: 'Gravity Assist (Swing-by)', def: 'Dichter Vorbeiflug an einem bewegten Planeten, bei dem die Sonde ohne eigenen Treibstoff Bahnimpuls vom Planeten aufnimmt und relativ zur Sonne stark beschleunigt.' },
          ],
          hook: {
            title: 'Erst tippen: Woran stößt sich eine Rakete im leeren Vakuum ab?',
            text: '1920 spottete die *New York Times* über Raketenpionier Robert Goddard, seine Rakete könne im Weltraum gar nicht funktionieren, weil es dort „keine Luft zum Abstoßen“ gebe (1969 erschien eine berühmte Entschuldigung!). Warum fliegt eine Rakete im Vakuum sogar **effizienter** als in der Atmosphäre?',
            analogy: 'Stehst du auf einem Skateboard und wirfst einen schweren Medizinball nach hinten, rollst du sofort nach vorn — ganz ohne dich an der Luft abzustützen!',
            check: {
              type: 'choice',
              q: 'Welches physikalische Prinzip treibt eine Rakete im leeren Vakuum an?',
              options: [
                'Impulserhaltung (Newtons 3. Gesetz): Die Rakete stößt ihre eigenen heißen Abgase nach hinten aus und erhält denselben Rückstoß nach vorn',
                'Sie stößt sich am dünnen Sonnenwind ab',
                'Magnetische Abstoßung vom Erdmagnetfeld',
              ],
              correct: 0,
              why: 'Perfekt! Im Vakuum bremst kein Luftdruck die Düse — deshalb arbeiten Raketentriebwerke im All sogar mit höherer Ausströmgeschwindigkeit $v_e$ als am Boden!',
            },
          },
          bites: [
            {
              title: 'Die Tyrannei der Ziolkowski-Raketengleichung & Stufenraketen',
              text: 'Um in den niedrigen Erdorbit (**LEO**) zu gelangen, braucht eine Rakete nicht nur $7{,}8\\,\\text{km/s}$ Bahntempo, sondern inklusive Schwerkraft- und Luftverlusten etwa **$\\Delta v \\approx 9{,}4\\,\\text{km/s}$**. Konstantin Ziolkowski (1903) leitete das Grundgesetz der Raumfahrt her:\n$$\\Delta v = v_e \\cdot \\ln\\!\\left(\\frac{m_0}{m_f}\\right)$$\nHier ist $v_e$ die Ausströmgeschwindigkeit der Abgase (typisch $3{,}0$–$4{,}5\\,\\text{km/s}$ bei chemischen Triebwerken), $m_0$ die Startmasse (mit Sprit) und $m_f$ die Endmasse (ohne Sprit). Die bittere Pointe des **Logarithmus** („Tyrannei der Raketengleichung“): Jeder zusätzliche Sprit muss erst selbst mit hochgeschleppt werden — die nötige Startmasse wächst **exponentiell** ($m_0/m_f = e^{\\Delta v / v_e}$)! Der geniale Ausweg: **Stufenraketen** werfen leere Tanks und Triebwerke unterwegs ab, sodass die Oberstufe nur noch einen Bruchteil der toten Masse weiterbeschleunigen muss!',
              analogy: 'Wie eine Bergsteigerin, die auf dem Weg zum Gipfel leere Wasserflaschen und Rucksäcke im Basislager zurücklässt, statt alles tote Gewicht bis ganz nach oben zu schleppen.',
              takeaway: 'Die Raketengleichung $\\Delta v = v_e \\ln(m_0/m_f)$ zwingt zu exponentiell viel Treibstoff — erst Stufenraketen machen den Orbit realistisch erreichbar.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wenn eine einstufige Rakete genau das Massenverhältnis $m_0 / m_f = e \\approx 2{,}72$ hat ($\\ln(e) = 1$), wie groß ist ihr erzielbares $\\Delta v$?',
                options: ['Exakt $\\Delta v = 1 \\cdot v_e$', 'Exakt $\\Delta v = 2{,}72 \\cdot v_e$', 'Null'],
                correct: 0,
                why: 'Weil $\\ln(e) = 1$ gilt, liefert $m_0/m_f = e$ genau $\\Delta v = v_e$; für $\\Delta v = 2 v_e$ braucht man schon $m_0/m_f = e^2 \\approx 7{,}4$!',
              },
            },
            {
              title: 'LEO, MEO, GEO & Fluchtgeschwindigkeit: Ein Orbit ist „Danebenfallen“',
              text: 'Warum fällt die ISS nicht vom Himmel? Sie *fällt* ununterbrochen Richtung Erde — aber sie rast waagrecht so schnell (**$v \\approx 7{,}7\\,\\text{km/s}$**, rund $27.700\\,\\text{km/h}$), dass sich die Erdkugel genau im selben Maß unter ihr wegkrümmt! Je höher der Orbit, desto langsamer das Bahntempo ($v = \\sqrt{GM/r}$) und desto länger die Umlaufzeit:\n- **LEO (Low Earth Orbit, ~400 km):** ISS, Hubble, Starlink — ~92 Minuten pro Runde.\n- **MEO (Medium Earth Orbit, ~20.200 km):** GPS & Galileo — ~12 Stunden pro Runde.\n- **GEO (Geostationärer Orbit, exakt 35.786 km über dem Äquator):** Umlaufzeit genau 24 h (siderisch 23 h 56 min) → Satellit schwebt für Bodenantennen scheinbar **bewegungslos** an einer Stelle am Himmel!\nErreicht eine Sonde die **Fluchtgeschwindigkeit** ($v_2 = \\sqrt{2}\\,v_1 \\approx 11{,}2\\,\\text{km/s}$ ab Erdoberfläche), verlässt sie das Schwerefeld der Erde dauerhaft.',
              analogy: 'Newtons Kanonenkugel auf einem hohen Berg: Schießt du sie schnell genug waagrecht ab, fällt sie rund um die Erde herum und trifft niemals den Boden!',
              takeaway: 'Ein Orbit bedeutet schnelles Vorbeifallen an der Erdkrümmung; im GEO (35.786 km) entspricht die Umlaufzeit exakt einer Erdrotation.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum muss ein **geostationärer** Fernseh- oder Wettersatellit (GEO) zwingend genau über dem **Äquator** in 35.786 km Höhe kreisen?',
                options: [
                  'Nur in der Äquatorebene mit 24 h Umlaufzeit dreht er exakt synchron mit der Erde und bleibt für fest ausgerichtete Satellitenschüsseln am selben Punkt',
                  'Weil es an den Polen keine Schwerkraft gibt',
                  'Weil in 35.786 km Höhe die Luftdichte am höchsten ist',
                ],
                correct: 0,
                why: 'Eine geneigte 24-h-Bahn würde am Himmel eine Nord-Süd-Acht zeichnen (geosynchron, nicht geostationär) — erst über dem Äquator steht er fest!',
              },
            },
            {
              title: 'Hohmann-Transfer & Gravity Assist: Sparsam durchs Sonnensystem',
              text: 'Im All fliegt man nicht „schnurgerade“ auf ein Ziel zu, sondern wechselt zwischen Ellipsen! Der energiesparsamste Weg zwischen zwei Kreisbahnen (z. B. LEO → GEO oder Erde → Mars) ist der **Hohmann-Transfer**:\n1. **1. Zündung** (in Flugrichtung): hebt das gegenüberliegende Ende (Apogäum) bis zur Zielbahn an → Sonde gleitet antriebslos auf einer halben Übergangsellipse.\n2. **2. Zündung** am höchsten Punkt: rundet die Ellipse zur stabilen äußeren Kreisbahn ab (Zirkularisierung).\nFür noch fernere Ziele (Jupiter, Saturn, Uranus, Neptun) reicht selbst das oft nicht — hier hilft der **Gravity Assist (Swing-by)**: Fliegt eine Sonde knapp *hinter* einem sich bewegenden Planeten vorbei, zieht dessen Schwerkraft sie in seine Bewegungsrichtung mit! Die Sonde „stiehlt“ dem Planeten einen winzigen Bruchteil seines Bahnimpulses (der Planet bremst um weniger als ein Billionstel mm/s) — genau so schaffte **Voyager 2** die legendäre Grand Tour zu allen vier äußeren Gasriesen!',
              analogy: 'Wie ein Tennisball, der auf die Frontscheibe eines heranrasenden Zuges prallt: Relativ zum Zug prallt er gleich schnell ab, aber vom Bahnsteig aus schießt er plötzlich mit doppeltem Zugtempo zusätzlich davon!',
              takeaway: 'Hohmann-Transfers wechseln Bahnen mit zwei gezielten Zündungen; Gravity Assists leihen sich ohne Treibstoff Bahnenergie von bewegten Planeten.',
              check: {
                type: 'tf',
                statement: 'Beim Gravity Assist (Swing-by) verletzt die Raumsonde die Energieerhaltung und erzeugt aus dem Nichts neue Geschwindigkeit.',
                answer: false,
                why: 'Falsch! Die Energieerhaltung bleibt streng gewahrt: Die Sonde gewinnt genau die winzige Menge Bahnenergie, die der gigantische Planet dabei verliert!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Tyrannei der Raketengleichung Δv = 3,5 · ln(m₀/m_f): Für doppeltes Δv wächst das nötige Massenverhältnis quadratisch!',
              diagram: {
                type: 'plot',
                title: 'Ziolkowski-Kurve Δv(m₀/m_f) bei v_e = 3,5 km/s',
                x: { label: 'Massenverhältnis m₀ / m_f', min: 1, max: 20 },
                y: { label: 'Erreichbares Δv (km/s)', min: 0, max: 12 },
                functions: [{ label: 'Δv = 3,5 · ln(m₀/m_f)', expr: '3.5*ln(x)' }],
                points: [
                  { x: 2.72, label: 'e ≈ 2,7 → 3,5 km/s' },
                  { x: 7.39, label: 'e² ≈ 7,4 → 7,0 km/s' },
                  { x: 15, label: '15 → 9,5 km/s (LEO!)' },
                ],
              },
            },
            {
              caption: 'Die wichtigsten Erdorbits von der ISS im LEO bis zur Mondbahn.',
              diagram: earthOrbitsDiagram,
            },
          ],
          example: {
            problem: 'Eine Raketenstufe hat eine Ausströmgeschwindigkeit $v_e = 3{,}5\\,\\text{km/s}$ und ein Massenverhältnis $m_0 / m_f = 7{,}39$ ($\\approx e^2$, also $\\ln(7{,}39) \\approx 2{,}0$). (a) Wie viel $\\Delta v$ liefert sie? (b) Wie viel Prozent der Startmasse bestehen dabei aus Treibstoff?',
            steps: [
              'Einsetzen in Ziolkowski: $\\Delta v = v_e \\cdot \\ln(m_0 / m_f) = 3{,}5\\,\\text{km/s} \\cdot \\ln(7{,}39) \\approx 3{,}5 \\cdot 2{,}0 = 7{,}0\\,\\text{km/s}$.',
              'Endmasse-Anteil (Struktur + Nutzlast): $\\frac{m_f}{m_0} = \\frac{1}{7{,}39} \\approx 0{,}135 = 13{,}5\\,\\%$.',
              'Treibstoffanteil: $100\\,\\% - 13{,}5\\,\\% = 86{,}5\\,\\%$ der gesamten Startmasse sind reiner Treibstoff — und für LEO ($9{,}4\\,\\text{km/s}$) reicht selbst das noch nicht als Einzelstufe!',
            ],
            answer: '**$\\Delta v \\approx 7{,}0\\,\\text{km/s}$** bei rund **$86{,}5\\,\\%$ Treibstoffanteil**.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum erhöhen moderne Raketen wie die Ariane 6 oder Falcon 9 lieber $v_e$ (effizientere Triebwerke) und nutzen 2–3 Stufen, statt einfach noch größere Tanks an eine einzelne Stufe zu schweißen?',
              options: [
                'Weil $\\Delta v$ linear mit $v_e$ wächst, mit dem Massenverhältnis aber nur logarithmisch — und Stufen werfen das tote Tankgewicht rechtzeitig ab!',
                'Weil der Logarithmus schneller wächst als eine lineare Funktion',
                'Weil eine Einzelstufe nicht senkrecht starten darf',
              ],
              correct: 0,
              explain: 'Verdopplung von $v_e$ verdoppelt $\\Delta v$ sofort; Verdopplung von $m_0/m_f$ fügt dagegen immer nur konstant $v_e \\cdot \\ln(2) \\approx 0{,}69\\,v_e$ hinzu!',
            },
            whatIf: {
              question: 'Warum nutzen manche Raumsonden im freien All Ionentriebwerke ($v_e \\approx 30$–$50\\,\\text{km/s}$), starten damit aber nie von der Erde?',
              answer: 'Ionentriebwerke sind extrem treibstoffsparend (10× höheres $v_e$!), liefern aber nur winzigen Schub (wie das Gewicht eines Blattes Papier) — genug über Monate im Vakuum, aber viel zu schwach gegen die Erdanziehung beim Start!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'tune',
              afterBite: 0,
              level: 1,
              prompt: 'Ziolkowski-Startkontrolle: Um sicher den Low Earth Orbit (LEO) zu erreichen, braucht deine Rakete **$\\Delta v \\ge 9{,}4\\,\\text{km/s}$**. Stelle Ausströmgeschwindigkeit `ve` und Massenverhältnis `mr` ($m_0/m_f$) in $\\Delta v = v_e \\cdot \\ln(m_r)$ so ein, dass du die **9,4 km/s** knackst!',
              expr: 've * ln(mr)',
              vars: [
                { name: 've', label: 'Ausströmtempo v_e', min: 2.5, max: 4.5, step: 0.1, init: 3.0, unit: 'km/s' },
                { name: 'mr', label: 'Massenverhältnis m₀/m_f', min: 2, max: 20, step: 0.5, init: 5, unit: '×' },
              ],
              result: { label: 'Delta-v (Δv)', unit: 'km/s' },
              plot: { xVar: 'mr', min: 2, max: 20 },
              goal: { kind: 'above', value: 9.4, claim: 'Hohes v_e (z. B. Wasserstoff/Sauerstoff-Triebwerk) senkt das nötige Massenverhältnis dramatisch!' },
              predictFirst: {
                q: 'Welche Stellschraube bringt schneller den Durchbruch Richtung $9{,}4\\,\\text{km/s}$?',
                options: [
                  'Höheres `ve` (linearer Hebel!) kombiniert mit ausreichend hohem Massenverhältnis `mr`',
                  'Nur `mr` von 4 auf 5 erhöhen, während `ve` bei 2,5 bleibt',
                  'Beide Werte möglichst klein halten',
                ],
                correct: 0,
              },
              hints: ['Teste z. B. `ve = 4.2 km/s` und `mr = 10` (`4.2 * ln(10) ≈ 9.67 km/s`) oder `ve = 3.5` mit `mr = 15`.'],
              explain: 'Bei `ve = 4,5 km/s` (LH2/LOX) genügt bereits `mr = 8,5` (`9,63 km/s`); bei `ve = 3,0 km/s` müsste `mr` schon über `23` liegen — genau das ist die Tyrannei der Raketengleichung!',
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Eine Oberstufe hat eine Ausströmgeschwindigkeit von $v_e = 4{,}0\\,\\text{km/s}$ und exakt das Massenverhältnis $m_0 / m_f = e^2 \\approx 7{,}39$ (sodass $\\ln(m_0/m_f) = 2$). Wie groß ist ihr $\\Delta v$ in km/s?',
              answer: { type: 'number', value: '8', tolerance: 0.05 },
              hints: ['Rechne $\\Delta v = v_e \\cdot \\ln(e^2) = 4{,}0 \\cdot 2$.'],
              steps: ['$\\Delta v = 4{,}0\\,\\text{km/s} \\cdot 2 = 8{,}0\\,\\text{km/s}$.'],
            },
            {
              type: 'order',
              afterBite: 2,
              level: 2,
              prompt: 'Bringe die fünf Phasen eines **Hohmann-Transfers** von einer niedrigen (LEO) auf eine hohe geostationäre Kreisbahn (GEO) in die richtige Reihenfolge.',
              items: [
                'Satellit kreist stabil in der niedrigen Ausgangs-Kreisbahn (LEO)',
                '1. Triebwerkszündung am Perigäum (in Flugrichtung) → Eintritt in die Übergangsellipse',
                'Antriebsloses Gleiten entlang der halben Ellipse bis zum fernsten Punkt (Apogäum)',
                '2. Triebwerkszündung am Apogäum zur Zirkularisierung der Bahn',
                'Satellit kreist stabil in der hohen geostationären Ziel-Kreisbahn (GEO)',
              ],
              hints: ['Start-Orbit → 1. Zündung (Perigäum) → antriebslose Ellipse → 2. Zündung (Apogäum) → Ziel-Orbit.'],
              explain: 'Ohne die zweite Zündung am Apogäum fiele der Satellit auf seiner Ellipse einfach wieder zurück in die niedrige Ausgangshöhe!',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Finde den physikalischen Irrtum in dieser Erklärung zum Raketenantrieb im All!',
              steps: [
                'Beim Start verbrennt eine Rakete Treibstoff und stößt heiße Gase mit hoher Geschwindigkeit aus der Düse.',
                'Im dichten Bereich der Erdatmosphäre drücken diese Abgase kräftig gegen die umgebende Luft und heben so die Rakete an.',
                'Sobald die Rakete ins Vakuum gelangt, kann sie sich nicht mehr an der Luft abstoßen — deshalb sind im Weltraum gar keine Kurskorrekturen mit Raketentriebwerken mehr möglich.',
              ],
              errorIndex: 2,
              fixes: [
                'Raketen arbeiten nach Impulserhaltung (Newton III) durch Rückstoß an den *eigenen* Abgasen — im Vakuum funktionieren sie sogar noch effizienter als in Luft!',
                'Im Vakuum gibt es gar keine Schwerkraft, weshalb man nie lenken muss.',
                'Raketen nutzen im All unsichtbare Propeller.',
              ],
              correctFix: 0,
              hints: ['Woran stößt sich eine Rakete wirklich ab — an der Außenluft oder an ihren eigenen Abgasen?'],
              explain: 'Newtons 3. Gesetz (Actio = Reactio) funktioniert völlig unabhängig von Luft — sonst hätten weder Apollo noch JWST jemals steuern können!',
            },
            makeLabelTask(
              'Beschrifte die wichtigsten Umlaufbahnen rund um unsere Erde im Orbit-Schaubild.',
              earthOrbitsDiagram,
              [1, 2, 3, 4],
              ['Von innen nach außen: LEO (ISS, ~400 km) → MEO (GPS, ~20.200 km) → GEO (35.786 km, 24 h) → Mondbahn (~384.400 km).'],
              'Je weiter draußen der Orbit liegt, desto länger wird die Umlaufzeit nach Keplers 3. Gesetz (92 Min. → 12 h → 24 h → 27,3 Tage).',
            ),
          ],
        }),
      },

      /* ---------- Lektion 24 ---------- */
      {
        id: 'sast-l24',
        title: 'Moderne Raumfahrt & Mission-Design: Lagrange-Punkte, Marsfenster & Wiedereintritt',
        goal: 'Die fünf Lagrange-Punkte (insbesondere L2 für JWST) einsetzen, Mars-Transferfenster planen, die Physik des Wiedereintritts (Stoßwelle & Hitzeschild) meistern und eine komplette Tiefraum-Mission leiten.',
        set: makeSet('sast-l24-set', now, {
          kind: 'math',
          topic: 'Lagrange-Punkte, Mars-Transfer & Wiedereintritt',
          intro: 'Das große Finale unseres 24-Lektionen-Kurses! Warum parkt das James-Webb-Teleskop 1,5 Millionen Kilometer entfernt bei L2, warum warten Mars-Missionen 26 Monate, und wie überlebt eine Kapsel 2.000 °C beim Wiedereintritt?',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Finale Mission-Control: Interplanetare Mars-Sample-Return-Kampagne',
            role: 'Flight Director (Missionsleitung)',
            setting: 'Du führst eine komplette Raumfahrt-Mission von der Wahl des Startfensters und L2-Relays bis zur sicheren Landung der Rückkehrkapsel durch die Erdatmosphäre!',
            goal: 'Wende Lagrange-Punkte, Mars-Transferfenster und Wiedereintritts-Thermodynamik an und bestehe das große Abschluss-Missionsszenario.',
          },
          glossary: [
            { term: 'Lagrange-Punkte (L1–L5)', def: 'Fünf Gleichgewichtspunkte im Gravitationsfeld zweier Körper (z. B. Sonne–Erde), an denen kleine Sonden synchron mit der Erde um die Sonne kreisen.' },
            { term: 'Sonne-Erde-L2', def: 'Gleichgewichtspunkt 1,5 Mio. km hinter der Erde (von der Sonne weg) — idealer Parkplatz für Infrarot-Teleskope wie JWST und Euclid.' },
            { term: 'Synodische Periode (Marsfenster)', def: 'Zeitabstand zwischen zwei günstigen Erde-Mars-Konstellationen für einen energiesparenden Hohmann-Transfer: rund 26 Monate (~780 Tage).' },
            { term: 'Bugstoßwelle (Kompressionshitze)', def: 'Bei Hyperschall-Wiedereintritt (Mach 25+) wird die Luft vor einer stumpfen Kapsel blitzartig komprimiert und auf tausende Grad zu leuchtendem Plasma erhitzt.' },
            { term: 'Ablativer Hitzeschild', def: 'Hitzeschutzschicht, die beim Wiedereintritt kontrolliert verkohlt und verdampft und so gewaltige Wärmemengen von der Kapsel wegträgt.' },
          ],
          hook: {
            title: 'Erst tippen: Warum sind Raumkapseln beim Wiedereintritt vorne *stumpf* statt nadelscharf?',
            text: 'Überschall-Kampfjets haben eine nadelscharfe Spitze — doch Raumkapseln wie Apollo, Orion und Dragon stürzen mit einem **breiten, stumpfen Boden** voran mit über 28.000 km/h in die Erdatmosphäre! Warum wäre eine spitze Nadelform fatal?',
            analogy: 'Die stumpfe Front schiebt ein dickes Luftpolster vor sich her, das die glühend heiße Stoßwelle auf Abstand zur Außenhaut hält!',
            check: {
              type: 'choice',
              q: 'Warum rettet die **stumpfe** Form (Blunt Body) die Kapsel beim Wiedereintritt?',
              options: [
                'Sie erzeugt eine **abgelöste Bugstoßwelle**, sodass der Großteil der Kompressionshitze im Luftstrom *vor* der Kapsel bleibt statt direkt auf der Spitze zu brennen',
                'Weil eine spitze Kapsel zu langsam bremsen würde und wieder abheben könnte',
                'Nur aus Platzgründen für die Fallschirme',
              ],
              correct: 0,
              why: 'Geniale Entdeckung von H. Julian Allen (NASA, 1951): Bei einer nadelscharfen Spitze klebt die Stoßwelle direkt am Metall und schmilzt sie sofort; die stumpfe Form hält die Plasma-Hitze auf Distanz!',
            },
          },
          bites: [
            {
              title: 'Die fünf Lagrange-Punkte: Kosmische Parkplätze & JWST bei L2',
              text: 'Im Zweikörpersystem **Sonne–Erde** gibt es genau fünf Gleichgewichtspunkte (**Lagrange-Punkte L1–L5**), an denen sich Schwerkraft von Sonne, Erde und Fliehkraft so ausbalancieren, dass eine Sonde exakt im **1-Jahres-Takt** mit der Erde mitfliegt:\n- **L1** (1,5 Mio. km Richtung Sonne): Dauerblick auf die Sonne ohne Erdschatten — ideal für Sonnenwetter-Wächter (**SOHO**, **DSCOVR**).\n- **L2** (1,5 Mio. km *hinter* der Erde): Sonne, Erde und Mond stehen immer in derselben Richtung! Perfekt für extrem kältebedürftige Infrarot-Teleskope wie **JWST** (5-lagiger Sonnenschild kühlt den Spiegel auf ~40 K!) und **Euclid**. (L1, L2, L3 sind instabil wie ein Sattel → kleine Halo-Orbits und winzige Korrekturstöße nötig!)\n- **L4 & L5** (60° vor bzw. hinter der Erde auf der Erdbahn): **stabil** — dort sammeln sich natürliche **Trojaner-Asteroiden** (besonders zahlreich bei Jupiter)!',
              analogy: 'L1–L3 sind wie eine Murmel auf einem Pferdesattel (braucht sanftes Nachkorrigieren), L4 und L5 wie flache Mulden, in denen Asteroiden Jahrmilliarden liegen bleiben.',
              takeaway: 'JWST kreist um Sonne-Erde-L2 (1,5 Mio. km hinter der Erde), damit sein Sonnenschild Sonne, Erde und Mond gleichzeitig abschirmen kann.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was ist der entscheidende Vorteil des **Lagrange-Punktes L2** für das James-Webb-Infrarot-Weltraumteleskop (JWST)?',
                options: [
                  'Sonne, Erde und Mond liegen stets auf *derselben* Seite, sodass der Sonnenschild alle drei Wärmequellen gleichzeitig blockt und die Instrumente eiskalt bleiben',
                  'Bei L2 herrscht überhaupt keine Schwerkraft der Sonne mehr',
                  'L2 liegt näher an der Erde als die ISS, sodass Astronauten JWST leicht reparieren können',
                ],
                correct: 0,
                why: 'Genau! Ein Infrarot-Teleskop muss kälter als ~50 K bleiben, um nicht von seiner eigenen Wärme geblendet zu werden — bei L2 schirmt ein einziger Sonnenschild alles ab!',
              },
            },
            {
              title: 'Mars-Transferfenster: Warum die Kosmos-Uhr alle 26 Monate tickt',
              text: 'Warum starten Mars-Rover (Curiosity, Perseverance) nicht einfach an jedem beliebigen Dienstag? Weil Erde ($365\\,\\text{Tage}$) und Mars ($687\\,\\text{Tage}$) unterschiedlich schnell um die Sonne kreisen! Für einen treibstoffsparenden **Hohmann-Transfer** (Flugzeit rund **8–9 Monate**) muss die Sonde genau dann starten, wenn Mars beim Abflug rund $44^\\circ$ *vor* der Erde steht — sodass beide exakt gleichzeitig am gegenüberliegenden Punkt der Ellipse eintreffen! Diese ideale Konstellation wiederholt sich alle **~26 Monate** (~780 Tage, die **synodische Periode**). Verpasst eine Mission dieses enge Startfenster von wenigen Wochen, muss sie gut **zwei Jahre** warten — und für bemannte Mars-Missionen bedeutet das, dass eine Crew auch vor Ort lange auf das Rückfenster warten muss!',
              analogy: 'Wie einen Football-Pass auf einen laufenden Mitspieler: Du wirfst nicht dorthin, wo er *jetzt* steht, sondern exakt dorthin, wo er in acht Monaten ankommen wird!',
              takeaway: 'Günstige Mars-Hohmann-Fenster öffnen sich nur etwa alle 26 Monate; die einfache Reise dauert rund 8–9 Monate.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Aufgrund der unterschiedlichen Umlaufzeiten von Erde und Mars öffnet sich ein günstiges Mars-Transferfenster etwa alle {{1}} Monate.',
                answer: ['26'],
                options: ['12', '26', '60', '6'],
                why: 'Die synodische Periode von Erde und Mars beträgt rund 780 Tage ≈ **26 Monate**!',
              },
            },
            {
              title: 'Wiedereintritt & Hitzeschild: Kompressions-Plasma statt bloßer Reibung',
              text: 'Eine Kapsel im LEO trägt bei $v \\approx 7{,}8\\,\\text{km/s}$ gigantische kinetische Energie: über **30 Megajoule pro Kilogramm** — genug, um jedes Metall vielfach zu schmelzen! Um sicher zu landen, wandelt die Erdatmosphäre diese Energie beim **Wiedereintritt** in Wärme um (Aerobraking). Entgegen einem verbreiteten Mythos entsteht die extreme Hitze (> 1.600 °C im LEO, bis > 2.500 °C bei Mond-/Mars-Rückkehr!) **nicht primär durch Reibung**, sondern durch blitzartige **adiabatische Kompression** der Luft vor der Kapsel in der **Bugstoßwelle**! Deshalb schützt zweierlei: (1) Eine **stumpfe Kapselform**, die die glühende Stoßwelle auf Abstand hält, und (2) ein **ablativer Hitzeschild** (oder Keramik-Kacheln), der kontrolliert verdampft und Hitze abtransportiert. Dabei gilt ein messerscharfer **Eintrittskorridor**: **Zu steil** = tödliche g-Kräfte & Hitzeschild-Versagen; **zu flach** = die Kapsel prallt wie ein flacher Stein auf Wasser zurück ins All!',
              contrast: {
                myth: '„Raumkapseln glühen beim Wiedereintritt vor allem wegen Luftreibung an der Außenwand — wie beim Aneinanderreiben zweier Hände.“',
                reality: 'Bei Mach 25+ kann die Luft nicht schnell genug ausweichen und wird vor der Kapsel blitzartig stark **komprimiert** (wie in einer extremen Fahrradpumpe!), wodurch sie zu Plasma über 2.000 °C aufheizt!',
                why: 'Erst diese Erkenntnis führte zum stumpfen Hitzeschild-Design statt spitzer Flugzeuge.',
              },
              takeaway: 'Kompressionshitze in einer abgelösten Bugstoßwelle + ablativer Hitzeschild + präziser Eintrittskorridor entscheiden über Leben und Tod beim Wiedereintritt.',
              check: {
                type: 'tf',
                statement: 'Tritt eine Raumkapsel in einem deutlich zu *flachen* Winkel in die Erdatmosphäre ein, droht sie wie ein flacher Stein auf dem Wasser abzuprallen und zurück ins All zu fliegen.',
                answer: true,
                why: 'Richtig! Zu flach = Abprallen (Skip-Out); zu steil = extreme g-Belastung und Überhitzung — die Navigation muss den engen Eintrittskorridor auf Bruchteile eines Grades genau treffen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die wichtigsten Lagrange-Punkte im Sonne-Erde-System und ihre bekanntesten Weltraummissionen.',
              diagram: {
                type: 'table',
                title: 'Lagrange-Punkte im Sonne-Erde-System',
                headers: ['Punkt', 'Lage', 'Stabilität', 'Berühmte Nutzung'],
                rows: [
                  ['L1', '1,5 Mio. km vor Erde (zur Sonne)', 'Instabil (Halo-Orbit)', 'Sonnenbeobachtung (SOHO, DSCOVR)'],
                  ['L2', '1,5 Mio. km hinter Erde', 'Instabil (Halo-Orbit)', 'Infrarot-Teleskope (JWST, Euclid, Gaia)'],
                  ['L4 & L5', '60° vor / hinter Erde auf Erdbahn', 'Stabil', 'Trojaner-Asteroiden'],
                ],
              },
            },
            {
              caption: 'Die vier Phasen eines interplanetaren Mars-Missionszyklus.',
              diagram: {
                type: 'flow',
                title: 'Vom Startfenster bis zur sicheren Rückkehr',
                steps: [
                  'Mars-Startfenster abwarten (alle ~26 Monate)',
                  'Hohmann-Transfer (~8–9 Monate Flugzeit)',
                  'Orbitale Kommunikation & Oberflächen-Wissenschaft',
                  'Präziser Wiedereintrittskorridor (stumpfer ablativer Hitzeschild)',
                ],
                highlight: 'Präziser Wiedereintrittskorridor (stumpfer ablativer Hitzeschild)',
              },
            },
          ],
          example: {
            problem: 'Berechne die spezifische kinetische Energie $E_{\\text{kin}} / m = \\frac{1}{2} v^2$ (in Megajoule pro Kilogramm, $\\text{MJ/kg}$) einer Raumkapsel, die mit $v = 8.000\\,\\text{m/s}$ ($8\\,\\text{km/s}$) aus dem LEO in die Erdatmosphäre eintritt.',
            steps: [
              'Formel für kinetische Energie pro Kilogramm: $e_{\\text{kin}} = \\frac{1}{2} v^2$.',
              'Einsetzen in SI-Einheiten ($v = 8.000\\,\\text{m/s}$): $e_{\\text{kin}} = 0{,}5 \\cdot (8.000)^2 = 0{,}5 \\cdot 64.000.000 = 32.000.000\\,\\text{J/kg}$.',
              'In Megajoule umrechnen ($1\\,\\text{MJ} = 10^6\\,\\text{J}$): **$32\\,\\text{MJ/kg}$**!',
              'Einordnung: Zum Vergleich liefert 1 kg TNT nur ~4,2 MJ — eine zurückkehrende Raumkapsel trägt fast das **8-Fache** der spezifischen Energie von Sprengstoff in sich, die allein durch die Bugstoßwelle und den Hitzeschild sicher abgeleitet werden muss!',
            ],
            answer: '**$32\\,\\text{MJ/kg}$** (32 Millionen Joule pro Kilogramm Kapselmasse!).',
            checkpoint: {
              afterStep: 2,
              question: 'Eine Mond-Rückkehrkapsel (wie Orion/Apollo) kehrt mit rund $v = 11\\,\\text{km/s}$ statt $8\\,\\text{km/s}$ zurück. Wie ändert sich die abzubauende kinetische Energie pro kg?',
              options: [
                'Sie verdoppelt sich fast (von $32$ auf rund $60{,}5\\,\\text{MJ/kg}$ wegen $v^2$!)',
                'Sie steigt nur um 10 %',
                'Sie bleibt gleich',
              ],
              correct: 0,
              explain: 'Wegen $v^2$ bedeutet $11^2 / 8^2 = 121 / 64 \\approx 1{,}89$ fast doppelt so viel Hitzeenergie — deshalb brauchen Mond- und Mars-Kapseln deutlich stärkere ablative Hitzeschilde!',
            },
            whatIf: {
              question: 'Warum bremst man eine Raumkapsel vor der Landung nicht einfach mit Raketentriebwerken von 8 km/s auf 0 km/s ab, statt durch Plasma zu fliegen?',
              answer: 'Laut Ziolkowski-Raketengleichung bräuchte das Bremsen um $\\Delta v = 8\\,\\text{km/s}$ fast genauso viel Treibstoff wie der ganze Raketenstart — man müsste eine komplette riesige Trägerrakete in den Orbit mitschleppen! Die Atmosphäre schenkt uns diese $8\\,\\text{km/s}$ Bremsleistung völlig gratis.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Aufgabe oder Eigenschaft dem passenden Lagrange-Punkt im Sonne-Erde-System zu.',
              groups: ['Lagrange-Punkt L1', 'Lagrange-Punkt L2', 'Lagrange-Punkte L4 / L5'],
              items: [
                { text: 'Parkplatz des James-Webb-Weltraumteleskops (JWST, 1,5 Mio. km hinter der Erde)', group: 1 },
                { text: 'Ununterbrochene Sonnenbeobachtung & Weltraumwetter-Frühwarnung (SOHO)', group: 0 },
                { text: 'Gravitationell stabile Gleichgewichtspunkte 60° vor/hinter der Erde (Trojaner)', group: 2 },
                { text: 'Sonne, Erde und Mond stehen immer auf derselben Seite für maximale Kälteabschirmung', group: 1 },
              ],
              hints: ['L1 = Richtung Sonne, L2 = hinter der Erde (kalt für Infrarot!), L4/L5 = 60° stabil.'],
              explain: 'Die geschickte Wahl des Lagrange-Punkts entscheidet über Energieversorgung, Kühlung und Treibstoffverbrauch moderner Weltraumobservatorien.',
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 1,
              problem: 'Eine Rückkehrkapsel tritt mit genau $v = 8.000\\,\\text{m/s}$ in die Erdatmosphäre ein. Wie viele **Megajoule pro Kilogramm (MJ/kg)** kinetische Energie ($e = \\frac{1}{2} v^2 / 10^6$) müssen abgebaut werden?',
              answer: { type: 'number', value: '32', tolerance: 0.2 },
              hints: ['Rechne $0{,}5 \\cdot 8000^2 = 32.000.000\\,\\text{J/kg}$ und teile durch $10^6$.'],
              steps: ['$0{,}5 \\cdot 8.000^2 / 10^6 = 32\\,\\text{MJ/kg}$.'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Ein Design-Vorschlag für eine neue Mars-Rückkehrkapsel enthält einen lebensgefährlichen Konstruktionsfehler. Finde ihn!',
              steps: [
                'Die Kapsel kehrt mit rund 11,5 km/s aus dem interplanetaren Raum zurück und muss über 65 MJ/kg Energie abbauen.',
                'Da die extreme Hitze fast nur durch mechanische Oberflächenreibung der Luft entsteht, bauen wir die Kapsel extrem schmal und spitz wie eine Nadel, damit die Luft glatt vorbeigleitet.',
                'Zusätzlich schützen wir die Nase mit einem ablativen Hitzeschild und zielen exakt in den schmalen Eintrittskorridor.',
              ],
              errorIndex: 1,
              fixes: [
                'Falsch! Die Hitze entsteht primär durch **Kompression** in der Bugstoßwelle — eine **stumpfe** Kapselform (Blunt Body) löst die Stoßwelle ab und hält den Großteil der Plasma-Hitze auf Abstand!',
                'Ablative Hitzeschilde funktionieren nur unter Wasser.',
                'Bei 11,5 km/s entsteht gar keine Hitze, weil die obere Atmosphäre eiskalt ist.',
              ],
              correctFix: 0,
              hints: ['Erinnere dich an das Blunt-Body-Prinzip (Apollo, Orion, Dragon) und den Unterschied zwischen Reibung und Kompression!'],
              explain: 'Eine spitze Nase hätte die glühende Stoßwelle direkt am Metall und würde in Sekunden verdampfen — die stumpfe Form ist das Geheimnis jedes sicheren Wiedereintritts.',
            },
            {
              type: 'cloze',
              afterBite: 0,
              level: 2,
              prompt: 'Ergänze die zentralen Fakten zu modernen Tiefraum-Missionen.',
              text: 'Das James-Webb-Weltraumteleskop (JWST) umkreist den 1,5 Millionen km entfernten Lagrange-Punkt {{1}}, damit sein Sonnenschild Sonne, Erde und Mond gleichzeitig abschirmt. Günstige Hohmann-Startfenster zum Mars öffnen sich alle rund {{2}} Monate.',
              gaps: [['L2'], ['26']],
              distractors: ['L1', '12'],
              hints: ['JWST liegt hinter der Erde (L2); die synodische Periode Erde–Mars beträgt rund 26 Monate.'],
              explain: 'L2 ist die Heimat moderner Infrarot-Kosmologie, und der 26-Monats-Rhythmus bestimmt den weltweiten Mars-Startkalender.',
            },
            {
              type: 'scenario',
              level: 3,
              prompt: 'Großes Kurs-Finale — Flight Director „Ares-Return“! Du leitest die historische Mars-Sample-Return-Mission. Jede Entscheidung prüft dein Wissen aus Raumfahrt & Astrophysik!',
              start: 'launch',
              meters: [
                { id: 'dv', label: 'Delta-v-Reserve', init: 100, min: 0, max: 100, unit: '%' },
                { id: 'shield', label: 'Hitzeschild', init: 100, min: 0, max: 100, unit: '%' },
                { id: 'sci', label: 'Missions-Erfolg', init: 40, min: 0, max: 100, unit: 'Pkt' },
              ],
              nodes: [
                {
                  id: 'launch',
                  text: 'Phase 1 (Startplanung): Dein Team steht bereit, aber Mars befindet sich gerade auf der völlig falschen Seite seiner Bahn — erst in 7 Monaten öffnet sich das nächste 26-Monats-Hohmann-Fenster. Wie entscheidest du?',
                  choices: [
                    {
                      text: 'Auf das Hohmann-Transferfenster warten und die Rakete mehrstufig mit hohem v_e starten',
                      next: 'relay',
                      score: 2,
                      feedback: 'Perfekte Planung! Dank Hohmann-Fenster und Stufenrakete erreicht die Sonde den Mars mit voller Δv-Reserve!',
                      effects: { dv: 0, sci: 20 },
                    },
                    {
                      text: 'Sofort starten und per gewaltsamem Direktkurs durchs innere Sonnensystem jagen',
                      next: 'relay',
                      score: 0,
                      feedback: 'Katastrophaler Spritverbrauch! Laut Ziolkowski-Gleichung frisst der Direktkurs fast deine gesamte Δv-Reserve auf.',
                      effects: { dv: -55, sci: -10 },
                    },
                  ],
                },
                {
                  id: 'relay',
                  text: 'Phase 2 (Weltraum-Observatorium & Begleit-Unterstützung): Parallel fragt das Wissenschaftsteam, wo ein begleitendes Infrarot-Teleskop zur Atmosphären- und Biosignatur-Forschung parken soll. Was empfiehlst du?',
                  choices: [
                    {
                      text: 'Halo-Orbit um Sonne-Erde-L2 (1,5 Mio. km hinter der Erde) mit mehrlagigem Sonnenschild',
                      next: 'entry',
                      score: 2,
                      feedback: 'Vorbildlich! Bei L2 bleiben die Infrarot-Detektoren eiskalt, weil Sonne, Erde und Mond immer hinter dem Sonnenschild liegen!',
                      effects: { dv: -5, sci: 20 },
                    },
                    {
                      text: 'Sonne-Erde-L1 direkt zwischen Erde und Sonne für maximale Infrarot-Kühlung',
                      next: 'entry',
                      score: 0,
                      feedback: 'Ungünstig! Bei L1 liegt die Sonne vorn und die warme Erde genau im Rücken — ein Sonnenschild kann nicht beide Seiten zugleich abschirmen.',
                      effects: { dv: -10, sci: -10 },
                    },
                  ],
                },
                {
                  id: 'entry',
                  text: 'Phase 3 (Rückkehr zur Erde mit 11,5 km/s!): Die Mars-Probenkapsel nähert sich der Erdatmosphäre. Welche Kombination aus Kapselform und Eintrittswinkel gibst du für die letzte Kurskorrektur frei?',
                  choices: [
                    {
                      text: 'Stumpfer ablativer Hitzeschild voran, exakt im engen Eintrittskorridor (abgelöste Bugstoßwelle)',
                      score: 2,
                      feedback: 'TOUCHDOWN! Die abgelöste Bugstoßwelle hält das 2.500-°C-Plasma auf Distanz, die Fallschirme öffnen sich planmäßig — Mars-Proben sicher gelandet! Herzlichen Glückwunsch zum Abschluss des gesamten Astronomie-&-Astrophysik-Kurses!',
                      effects: { shield: -15, sci: 20 },
                    },
                    {
                      text: 'Besonders flacher Winkel, um langsam abzukühlen, oder extrem steiler Sturzflug zur Abkürzung',
                      score: 0,
                      feedback: 'Kritische Gefahr! Zu flach lässt die Kapsel zurück ins All abprallen, zu steil überlastet Hitzeschild und Struktur — nur der präzise Eintrittskorridor rettet die Mission!',
                      effects: { shield: -65, sci: -20 },
                    },
                  ],
                },
              ],
              hints: ['Nutze das 26-Monats-Hohmann-Fenster, L2 für Infrarot-Teleskope und den stumpfen ablativen Hitzeschild im exakten Eintrittskorridor!'],
              explain: 'Vom Hohmann-Transfer über L2 bis zur abgelösten Bugstoßwelle hast du alle Schlüsselprinzipien moderner Raumfahrt erfolgreich verknüpft!',
            },
          ],
        }),
      },
    ],
    test: makeSet('sast-st6-test', now, {
      kind: 'math',
      topic: 'Stufentest Stufe 6: Exoplaneten, Astrobiologie & Raumfahrt',
      intro: '5 finale Prüfungsaufgaben zu Transits, Habitabler Zone, Ziolkowski-Gleichung, Lagrange-Punkten und Wiedereintritt!',
      tasks: [
        {
          type: 'calc',
          problem: 'Ein Stern leuchtet mit genau $L = 16\\,L_\\odot$. In welchem Abstand (in AE) liegt das Zentrum seiner Habitablen Zone ($d_{\\text{HZ}} = \\sqrt{L/L_\\odot}$)?',
          answer: { type: 'number', value: '4', tolerance: 0.05 },
          hints: ['Berechne $\\sqrt{16}$.'],
          steps: ['$d_{\\text{HZ}} = \\sqrt{16}\\,\\text{AE} = 4\\,\\text{AE}$.'],
        },
        {
          type: 'calc',
          problem: 'Eine Rakete hat eine Ausströmgeschwindigkeit $v_e = 3{,}0\\,\\text{km/s}$ und ein Massenverhältnis $m_0/m_f = e^3 \\approx 20{,}1$ ($\\ln(m_0/m_f) = 3$). Wie groß ist ihr $\\Delta v$ in km/s?',
          answer: { type: 'number', value: '9', tolerance: 0.05 },
          hints: ['Setze in $\\Delta v = v_e \\cdot \\ln(m_0/m_f) = 3{,}0 \\cdot 3$ ein.'],
          steps: ['$\\Delta v = 3{,}0\\,\\text{km/s} \\cdot 3 = 9{,}0\\,\\text{km/s}$.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Konzept dem richtigen Bereich aus Stufe 6 zu.',
          groups: ['Exoplaneten & Astrobiologie', 'Orbitalmechanik & Raketen', 'Lagrange & Wiedereintritt'],
          items: [
            { text: 'Transittiefe $\\Delta F/F = (R_p/R_*)^2$ + RV → mittlere Planeten-Dichte', group: 0 },
            { text: 'Chemisches Ungleichgewicht $\\text{O}_2 + \\text{CH}_4$ als starke Biosignatur', group: 0 },
            { text: 'Hohmann-Transfer mit zwei Zündungen & Gravity Assist (Swing-by)', group: 1 },
            { text: 'Geostationärer Orbit in 35.786 km Höhe über dem Äquator', group: 1 },
            { text: 'JWST im Halo-Orbit um Sonne-Erde-L2 (1,5 Mio. km)', group: 2 },
            { text: 'Stumpfer ablativer Hitzeschild erzeugt abgelöste Bugstoßwelle', group: 2 },
          ],
          hints: ['Trenne Exoplaneten-Nachweis/Leben, Raketen/Orbits und L2/Wiedereintritt.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den fachlichen Fehler in dieser Missions-Beschreibung.',
          steps: [
            'Die Transitmethode bestimmt aus der Tiefe der Lichtkurve den Radius $R_p$ eines Exoplaneten.',
            'Kombiniert man sie mit der Radialgeschwindigkeitsmethode (Masse), erhält man die mittlere Dichte.',
            'Beim anschließenden Wiedereintritt einer Sonde in die Erdatmosphäre wählt man eine nadelscharfe Spitze, um die Luftreibung und damit die Hitzebelastung zu minimieren.',
          ],
          errorIndex: 2,
          fixes: [
            'Beim Hyperschall-Wiedereintritt dominiert Kompressionshitze — deshalb braucht die Kapsel eine *stumpfe* Front, damit die Bugstoßwelle abgelöst bleibt!',
            'Die Transitmethode liefert die Masse, nicht den Radius.',
            'Radialgeschwindigkeit funktioniert nur bei Schwarzen Löchern.',
          ],
          correctFix: 0,
          hints: ['Welche Kapselform schützt beim Hyperschall-Wiedereintritt wirklich vor der Kompressions-Bugstoßwelle?'],
        },
        {
          type: 'multi',
          prompt: 'Abschluss-Check Stufe 6: Welche Aussagen sind fachlich korrekt? (Wähle alle richtigen)',
          options: [
            'Rote Zwerge erleichtern Transit-Nachweise kleiner Planeten wegen ihres geringen Sternradius $R_*$, bergen aber Risiken durch gebundene Rotation und starke Flares.',
            'Ozeanmonde wie Europa und Enceladus zeigen, dass flüssiges Wasser dank Gezeitenheizung auch weit außerhalb der klassischen Habitablen Zone existiert.',
            'Stufenraketen entschärfen die Tyrannei der Ziolkowski-Raketengleichung, indem sie leere Tanks unterwegs abwerfen.',
            'Ein günstiges Mars-Hohmann-Transferfenster öffnet sich jeden einzelnen Monat.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Wie viele Monate liegen zwischen zwei günstigen Mars-Transferfenstern?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 6: Missions-Proposal „Europa-Clipper & Exo-JWST“',
      brief: 'Verfasse ein kompaktes Missions-Konzeptpapier für eine fiktive Weltraumagentur, das Exoplaneten-Wissenschaft, Astrobiologie und Raumfahrt-Ingenieurskunst aus Stufe 6 zusammenführt.',
      steps: [
        'Skizziere eine Exoplaneten-Entdeckungsstrategie um einen nahen Roten Zwerg ($R_* = 0{,}25\\,R_\\odot$, $L = 0{,}01\\,L_\\odot$): Berechne $d_{\\text{HZ}}$, erkläre Transit + RV → Dichte und begründe, warum JWST bei **L2** auf $\\text{O}_2 + \\text{CH}_4$ statt nur $\\text{O}_2$ prüft.',
        'Begründe, warum parallel eine Sonde zum Jupitermond **Europa** (Extremophile / Tiefsee-Hydrothermalquellen) astrobiologisch sinnvoll ist.',
        'Entwirf die Flugbahn: Begründe anhand der Ziolkowski-Raketengleichung $\\Delta v = v_e \\ln(m_0/m_f)$ den Einsatz einer mehrstufigen Rakete sowie Hohmann-Transfer + Gravity Assist.',
        'Schließe mit den technischen Anforderungen an ein Mars-Startfenster (26 Monate) und eine sichere Kapsel-Rückkehr (stumpfe Form, Bugstoßwelle, ablativer Hitzeschild, Eintrittskorridor).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte HZ-Rechnung (0,1 AE), Transit+RV→Dichte-Kette und O₂+CH₄-Biosignatur-Argumentation', points: 3 },
        { criterion: 'Überzeugende Begründung für L2 (Kühlung/Sonnenschild) und Ozeanmonde (Europa/Extremophile)', points: 2 },
        { criterion: 'Präzise Anwendung der Raketengleichung, Stufenprinzip, Hohmann-Transfer und Gravity Assist', points: 3 },
        { criterion: 'Fehlerfreie Erklärung von 26-Monats-Fenster und Wiedereintritts-Physik (Kompression, stumpfe Form, Korridor)', points: 2 },
      ],
      starter: '1. Exoplaneten-Ziel & Biosignaturen (d_HZ, Transit+RV, JWST bei L2):\n...\n\n2. Astrobiologie im Sonnensystem (Ozeanmond Europa):\n...\n\n3. Raketengleichung, Stufen & Flugbahn (Hohmann + Gravity Assist):\n...\n\n4. Mars-Startfenster & Wiedereintritts-Design:\n...',
      solution:
        '1. Exoplaneten & L2: Bei L = 0,01 L☉ liegt die Habitable Zone bei d_HZ = √0,01 = 0,1 AE (Achtung: gebundene Rotation & Flares!). Durch den kleinen Sternradius R_* = 0,25 R☉ ist die Transittiefe ΔF/F = (R_p/R_*)² 16-mal stärker als vor der Sonne → liefert R_p; kombiniert mit Radialgeschwindigkeit (Masse m) ergibt sich die Dichte (Gestein vs. Gas). Ein Infrarot-Teleskop bei Sonne-Erde-L2 (1,5 Mio. km hinter der Erde, Sonne/Erde/Mond hinter dem Sonnenschild) misst Transmissionsspektren und sucht gezielt nach chemischem Ungleichgewicht (z. B. O₂ + CH₄ statt nur abiotisch erzeugbarem O₂).\n2. Ozeanmond Europa: Irdische Extremophile an Schwarzen Rauchern beweisen Leben ohne Sonnenlicht; Gezeitenheizung durch Jupiter hält unter Europas Eispanzer einen flüssigen Ozean warm.\n3. Raketen & Flugbahn: Wegen Δv = v_e · ln(m₀/m_f) wächst die nötige Startmasse exponentiell; Stufenraketen werfen tote Tankmasse ab. Ein Hohmann-Transfer (2 Zündungen) spart Treibstoff, und Gravity Assists leihen sich ohne eigenen Sprit Bahnimpuls von Planeten für die Reise zum Jupiter.\n4. Marsfenster & Wiedereintritt: Günstige Mars-Hohmann-Fenster öffnen sich alle ~26 Monate (8–9 Monate Flug). Bei Rückkehr (> 32–60 MJ/kg) schützt eine stumpfe Kapsel mit ablativem Hitzeschild: Sie erzeugt eine abgelöste Bugstoßwelle, sodass die extreme Kompressionshitze auf Abstand bleibt; ein exakter Eintrittskorridor verhindert Abprallen (zu flach) und Verglühen/Über-g (zu steil).',
    },
  };

  return [s4, s5, s6];
}
