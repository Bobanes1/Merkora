/**
 * Flagship Offline Course: „Astronomie & Astrophysik“ (`starter-astronomy`, domain `'math'`).
 * PART 1 (Stages 1–3 · 12 Deep Lessons · 3 Cheatsheets · 3 Handcrafted 5-Task Stage Tests · 3 Stage Projects).
 * Pure & Node-safe.
 */

import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildAstronomyStagesA(now = Date.now()): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask & hotspot tasks)
     ============================================================================ */

  const solarSystemPreset: Diagram = {
    type: 'preset',
    preset: 'sonnensystem',
    title: 'Unser Sonnensystem: Zentralstern & 8 Planeten',
  };

  const moonPhasesPreset: Diagram = {
    type: 'preset',
    preset: 'mondphasen',
    title: 'Mondphasen: Sonnenlicht, Erde & Blick von der Erde',
  };

  const opticsPreset: Diagram = {
    type: 'preset',
    preset: 'optik',
    title: 'Lichtstrahlen & optische Bündelung im Brennpunkt',
  };

  const atomPreset: Diagram = {
    type: 'preset',
    preset: 'atom',
    title: 'Atommodell: Energieniveaus & Quantensprünge',
  };

  const cometCalloutDiagram: Diagram = {
    type: 'callout',
    title: 'Aufbau eines aktiven Kometen in Sonnennähe',
    subject: 'Komet',
    parts: [
      { side: 'left', label: 'Kometenkern', note: 'Schmutziger Eis- und Staubbrocken (wenige km groß)' },
      { side: 'left', label: 'Koma', note: 'Leuchtende Gas- und Staubhülle um den Kern' },
      { side: 'right', label: 'Ionenschweif', note: 'Bläulich, gerade — zeigt immer exakt von der Sonne weg' },
      { side: 'right', label: 'Staubschweif', note: 'Gelblich, leicht gekrümmt entlang der Flugbahn' },
    ],
  };

  const distanceLadderLayers: Diagram = {
    type: 'layers',
    title: 'Die kosmische Entfernungsleiter (von nah nach fern)',
    layers: [
      { label: '1. Radar-Laufzeitmessung', note: 'Direkte Messung im Sonnensystem (Planeten & Asteroiden)' },
      { label: '2. Trigonometrische Parallaxe', note: 'Nahe Sterne bis einige tausend Lichtjahre (z. B. Gaia)' },
      { label: '3. Cepheiden-Standardkerzen', note: 'Pulsierende Sterne: Periode verrät Leuchtkraft (nahe Galaxien)' },
      { label: '4. Typ-Ia-Supernovae', note: 'Explodierende Weiße Zwerge als Leuchtfeuer über Milliarden Lj' },
      { label: '5. Kosmologische Rotverschiebung', note: 'Expansion des Universums (Hubble-Lemaître-Gesetz)' },
    ],
  };

  const sunLayersDiagram: Diagram = {
    type: 'layers',
    title: 'Schalenaufbau der Sonne (von innen nach außen)',
    layers: [
      { label: 'Kern (~15 Mio. K)', note: 'Proton-Proton-Fusion wandelt Wasserstoff in Helium um' },
      { label: 'Strahlungszone', note: 'Photonen diffundieren über ~100.000 Jahre nach außen' },
      { label: 'Konvektionszone', note: 'Heißes Plasma steigt auf, kühlt ab und sinkt wieder' },
      { label: 'Photosphäre (~5.800 K)', note: 'Sichtbare „Oberfläche“ mit Granulation und Sonnenflecken' },
      { label: 'Korona (> 1 Mio. K)', note: 'Extrem heiße, dünne Außenatmosphäre — Quelle des Sonnenwinds' },
    ],
  };

  const onionShellsDiagram: Diagram = {
    type: 'layers',
    title: 'Zwiebelschalen-Struktur eines massereichen Sterns kurz vor dem Kollaps',
    layers: [
      { label: 'Wasserstoff-Hülle (H)', note: 'Äußerste, noch nicht fusionierte Hülle' },
      { label: 'Helium-Schale (He)', note: 'Entsteht aus Wasserstoff-Schalenbrennen' },
      { label: 'Kohlenstoff-Schale (C)', note: 'Produkt des Drei-Alpha-Prozesses' },
      { label: 'Sauerstoff- & Neon-Schale (O / Ne)', note: 'Fusion bei ~1 bis 2 Milliarden Kelvin' },
      { label: 'Silizium-Schale (Si)', note: 'Brennt nur wenige Tage bei ~3 Milliarden Kelvin' },
      { label: 'Eisenkern (Fe)', note: 'Endstation der Fusion — löst den Kernkollaps aus!' },
    ],
  };

  /* ============================================================================
     STUFE 1: SONNENSYSTEM, BAHNEN & HIMMELSMECHANIK
     ============================================================================ */

  const s1: Stage = {
    id: 'sast-st1',
    name: 'Stufe 1: Sonnensystem, Bahnen & Himmelsmechanik',
    goal: 'Kosmische Maßstäbe sicher einordnen, die Architektur des Sonnensystems, Jahreszeiten, Mondphasen, Finsternisse, Keplers Gesetze, Newtons Gravitation sowie Monde, Kometen und Einschlagrisiken physikalisch durchdringen.',
    sheet: `# Astronomie & Astrophysik Stufe 1 – Spickzettel

- **Kosmische Längeneinheiten:**
  - **Astronomische Einheit ($1\\,\\text{AE}$):** Mittlerer Abstand Erde–Sonne $\\approx 149{,}6\\,\\text{Mio. km}$ (Lichtlaufzeit $\\approx 8{,}3\\,\\text{Minuten}$).
  - **Lichtjahr ($1\\,\\text{Lj}$):** Strecke, die Licht im Vakuum in einem Jahr zurücklegt $\\approx 9{,}46\\,\\text{Billionen km} \\approx 63.241\\,\\text{AE}$ (eine **Längeneinheit**, keine Zeit!).
  - **Parsec ($1\\,\\text{pc}$):** Entfernung, aus der $1\\,\\text{AE}$ unter $1''$ (1 Bogensekunde) erscheint: $1\\,\\text{pc} \\approx 3{,}26\\,\\text{Lj}$.
- **Aufbau des Sonnensystems:**
  - **Sonne:** Enthält $99{,}86\\,\\%$ der Gesamtmasse.
  - **4 Gesteinsplaneten (innen):** Merkur, Venus (heißester Planet durch $\\text{CO}_2$-Treibhauseffekt), Erde, Mars.
  - **Asteroidengürtel:** Zwischen Mars ($1{,}52\\,\\text{AE}$) und Jupiter ($5{,}20\\,\\text{AE}$).
  - **2 Gasriesen:** Jupiter, Saturn (H/He-dominiert) · **2 Eisriesen:** Uranus, Neptun (Wasser-/Ammoniak-/Methan-„Eise“).
  - **Kuipergürtel ($30\\text{–}50\\,\\text{AE}$):** Heimat von Pluto & eisigen Kleinkörpern; ganz außen die kugelförmige **Oortsche Wolke**.
- **Jahreszeiten, Mondphasen & Finsternisse:**
  - **Jahreszeiten** entstehen durch die **$23{,}4^\\circ$-Neigung der Erdachse** (Einfallswinkel der Sonnenstrahlen & Tageslänge) — **nicht** durch den Sonnenabstand!
  - **Synodischer Monat:** $29{,}53\\,\\text{Tage}$ (Vollmond zu Vollmond); **siderischer Monat:** $27{,}32\\,\\text{Tage}$.
  - **Sonnenfinsternis** nur bei **Neumond**, **Mondfinsternis** nur bei **Vollmond** — nicht jeden Monat, weil die Mondbahn um **$5{,}1^\\circ$** gegen die Ekliptik geneigt ist.
- **Keplers Gesetze & Newtons Gravitation:**
  - **1. Gesetz:** Planeten laufen auf **Ellipsen** mit der Sonne in einem Brennpunkt (Perihel = sonnennah, Aphel = sonnenfern).
  - **2. Gesetz (Flächensatz):** Der Fahrstrahl überstreicht in gleichen Zeiten gleiche Flächen → im Perihel schneller (Drehimpulserhaltung!).
  - **3. Gesetz:** $\\frac{T^2}{a^3} = \\text{konst.}$ · Im Sonnensystem: $T_{\\text{Jahre}}^2 = a_{\\text{AE}}^3$ · Allgemein: $T = \\sqrt{\\frac{a^3}{M / M_\\odot}}$.
  - **Newtons Gravitation:** $F = G \\cdot \\frac{m_1 m_2}{r^2}$ (doppelter Abstand → $1/4$ Kraft!).
  - **Fluchtgeschwindigkeit:** $v_{\\text{fl}} = \\sqrt{\\frac{2 G M}{R}}$ · Erde: $11{,}2\\,\\text{km/s}$.
- **Monde, Kometen & Impakte:**
  - **Ozeanmonde:** **Europa** (Jupiter) & **Enceladus** (Saturn) besitzen dank **Gezeitenheizung** flüssige Salzwasserozeane unter Eiskrusten; **Io** ist vulkanisch extrem aktiv; **Titan** hat eine dichte Atmosphäre und Methanseen.
  - **Kometen:** Der bläuliche **Ionenschweif** zeigt durch den Sonnenwind stets exakt **von der Sonne weg**.
  - **Planetenverteidigung:** Der **Chicxulub**-Impakt (vor 66 Mio. Jahren) beendete die Dinosaurier-Ära; **NASA DART** (2022) verkürzte die Bahn von Dimorphos um 33 Minuten.`,
    lessons: [
      /* ---------- Lektion 1 ---------- */
      {
        id: 'sast-l1',
        title: 'Maßstäbe im Kosmos & Unser Sonnensystem',
        goal: 'Astronomische Einheit, Lichtjahr und Parsec sicher anwenden sowie Gesteinsplaneten, Gasriesen, Eisriesen, Asteroidengürtel und Kuipergürtel strukturiert einordnen.',
        set: makeSet('sast-l1-set', now, {
          kind: 'math',
          topic: 'Kosmische Maßstäbe & Aufbau des Sonnensystems',
          intro: 'Zwischen Merkur und Neptun liegen 4,5 Milliarden Kilometer — doch zum nächsten Stern ist es noch fast 10.000-mal weiter. Wie misst man ein Universum ohne in Nullen zu ertrinken?',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Kartografie unserer kosmischen Nachbarschaft',
            role: 'Astrophysik-Navigator',
            setting: 'Du bereitest die Flugkarte einer Tiefraumsonde vor. Dafür musst du Sonnensystem-Zonen, Planetenklassen und Lichtlaufzeiten fehlerfrei einordnen.',
            goal: 'AE, Lichtjahr und Parsec beherrschen und alle Zonen des Sonnensystems präzise unterscheiden.',
          },
          glossary: [
            { term: 'Astronomische Einheit (AE)', def: 'Mittlerer Abstand zwischen Erde und Sonne: 1 AE ≈ 149,6 Mio. km.', example: 'Jupiter kreist bei rund 5,2 AE.' },
            { term: 'Lichtjahr (Lj)', def: 'Entfernung, die Licht im Vakuum in einem julianischen Jahr zurücklegt (≈ 9,46 Billionen km).', example: 'Proxima Centauri ist 4,24 Lj entfernt.' },
            { term: 'Parsec (pc)', def: 'Astronomische Entfernungseinheit aus der Parallaxe: 1 pc ≈ 3,26 Lj ≈ 206.265 AE.' },
            { term: 'Kuipergürtel', def: 'Eisiger Kleinkörpergürtel jenseits der Neptunbahn (ca. 30–50 AE), Heimat des Zwergplaneten Pluto.' },
          ],
          hook: {
            title: 'Erst tippen: Welcher Planet ist der heißeste im Sonnensystem?',
            text: 'Merkur umkreist die Sonne in nur 0,39 AE Abstand — fast dreimal näher als die Erde. Venus liegt bei 0,72 AE. Welcher der beiden Planeten hat die **höchste durchschnittliche Oberflächentemperatur**?',
            analogy: 'Ein Auto in der prallen Sonne mit geschlossenen Scheiben heizt sich stärker auf als ein Motorrad direkt daneben an der frischen Luft.',
            check: {
              type: 'choice',
              q: 'Welcher Planet hat die heißeste Oberfläche im gesamten Sonnensystem?',
              options: [
                'Merkur — weil er der Sonne am nächsten ist',
                'Venus — über 460 °C durch eine extrem dichte CO₂-Atmosphäre',
                'Jupiter — wegen seiner gigantischen Größe',
              ],
              correct: 1,
              why: 'Die **Venus** ist mit rund $465\\,^\\circ\\text{C}$ heißer als Merkur! Ihre 90-bar-Atmosphäre aus $96\\,\\%$ $\\text{CO}_2$ erzeugt einen galoppierenden Treibhauseffekt, der Wärme rund um die Uhr einschließt.',
            },
          },
          bites: [
            {
              title: 'AE, Lichtjahr & Parsec: Drei Maßstäbe für den Kosmos',
              text: 'Kilometer versagen im Weltraum sofort. Für unser Sonnensystem nutzt die Astronomie die **Astronomische Einheit ($1\\,\\text{AE} \\approx 149{,}6\\,\\text{Mio. km}$)** — den mittleren Abstand Erde–Sonne. Licht ($c \\approx 300.000\\,\\text{km/s}$) braucht für $1\\,\\text{AE}$ rund **$8{,}3\\,\\text{Minuten}$**. Zwischen Sternen rechnet man in **Lichtjahren ($1\\,\\text{Lj} \\approx 9{,}46 \\cdot 10^{12}\\,\\text{km}$)** — das ist ausdrücklich eine **Strecke**, keine Zeit! Profis verwenden zudem das **Parsec ($1\\,\\text{pc} \\approx 3{,}26\\,\\text{Lj}$)**, abgeleitet aus der jährlichen Parallaxenmessung.',
              analogy: 'Niemand misst die Strecke Berlin–Tokio in Millimetern — genauso wechselt die Astrophysik je nach Skala von km auf AE, Lj und Parsec.',
              takeaway: '$1\\,\\text{AE} \\approx 150\\,\\text{Mio. km}$ ($8{,}3\\,\\text{Lichtminuten}$); $1\\,\\text{Lj}$ ist eine Entfernung ($9{,}46\\,\\text{Bio. km}$); $1\\,\\text{pc} \\approx 3{,}26\\,\\text{Lj}$.',
              pitfall: 'Ein Lichtjahr ist **keine Zeitspanne**, sondern die Strecke, die Licht in einem Jahr fliegt — und der nächste Stern (Proxima Centauri) ist stolze $4{,}24\\,\\text{Lj} \\approx 1{,}3\\,\\text{pc}$ entfernt!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Ein Stern ist genau $10\\,\\text{Parsec}$ von uns entfernt. Wie viele Lichtjahre entspricht das ungefähr?',
                options: ['Etwa 3,26 Lichtjahre', 'Etwa 32,6 Lichtjahre', 'Etwa 100 Lichtjahre'],
                correct: 1,
                why: 'Da $1\\,\\text{pc} \\approx 3{,}26\\,\\text{Lj}$ gilt, sind $10\\,\\text{pc} \\approx 32{,}6\\,\\text{Lj}$.',
              },
            },
            {
              title: 'Gesteinsplaneten vs. Gas- & Eisriesen',
              text: 'In unserer protoplanetaren Scheibe war es nahe der jungen Sonne zu heiß für Wassereis — dort bildeten sich die vier kleinen, dichten **Gesteinsplaneten (terrestrischen Planeten)**: **Merkur, Venus, Erde und Mars** mit Metallkernen und Gesteinsmänteln. Jenseits der sogenannten **Schneelinie** (bei ca. $2{,}7\\text{–}3\\,\\text{AE}$) konnte Eis ausfrieren und rasch riesige Kerne formen: So entstanden die **Gasriesen** **Jupiter** und **Saturn** (überwiegend Wasserstoff & Helium) sowie die kälteren **Eisriesen** **Uranus** und **Neptun** (reich an unter hohem Druck stehendem Wasser, Ammoniak und Methan).',
              analogy: 'Die Schneelinie wirkt wie die Frostgrenze im Hochgebirge: Darunter bleiben nur schwere Steine liegen, darüber häufen sich gewaltige Schneemassen an.',
              takeaway: 'Die Sonne hält $99{,}86\\,\\%$ der Gesamtmasse; innen kreisen 4 Gesteinsplaneten, außen 2 Gasriesen und 2 Eisriesen.',
              contrast: {
                myth: 'Uranus und Neptun sind einfach etwas kleinere Kopien von Jupiter und Saturn.',
                reality: 'Jupiter und Saturn bestehen größtenteils aus Wasserstoff und Helium; Uranus und Neptun dagegen überwiegend aus schwereren „Eisen“ (Wasser, Ammoniak, Methan) — deshalb heißen sie Eisriesen.',
                why: 'Das Methan in ihren oberen Atmosphären absorbiert rotes Licht und färbt sie charakteristisch bläulich.',
              },
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Die Sonne vereinigt über 99 % der gesamten Masse unseres Sonnensystems auf sich.',
                answer: true,
                why: 'Exakt $99{,}86\\,\\%$! Alle acht Planeten, Monde, Asteroiden und Kometen zusammen machen nur rund $0{,}14\\,\\%$ der Masse aus.',
              },
            },
            {
              title: 'Asteroidengürtel, Kuipergürtel & Oortsche Wolke',
              text: 'Zwischen **Mars ($1{,}52\\,\\text{AE}$)** und **Jupiter ($5{,}20\\,\\text{AE}$)** liegt der **Haupt-Asteroidengürtel**: Millionen felsiger und metallischer Überreste der Planetenentstehung, die durch Jupiters starke Gravitationsstörungen nie zu einem Planeten verklumpen konnten (gesamt trotzdem nur $\\sim 3\\,\\%$ der Mondmasse!). Jenseits von Neptun ($30\\text{–}50\\,\\text{AE}$) erstreckt sich der viel massereichere, eisige **Kuipergürtel** mit Zwergplaneten wie **Pluto** und **Eris**. Noch viel weiter draußen ($\\sim 2.000\\text{–}100.000\\,\\text{AE}$) umhüllt die kugelförmige **Oortsche Wolke** das Sonnensystem als Reservoir langperiodischer Kometen.',
              analogy: 'Der Asteroidengürtel ist kein dichtes Trümmerfeld wie im Kino — im Schnitt sind größere Brocken über eine Million Kilometer voneinander entfernt!',
              takeaway: 'Asteroidengürtel = felsig (zwischen Mars & Jupiter); Kuipergürtel = eisig (jenseits Neptun, Pluto); Oortsche Wolke = äußerste Kometenhülle.',
              check: {
                type: 'choice',
                q: 'Zwischen welchen beiden Planeten liegt der Haupt-Asteroidengürtel?',
                options: ['Zwischen Erde und Mars', 'Zwischen Mars und Jupiter', 'Zwischen Saturn und Uranus'],
                correct: 1,
                why: 'Der Haupt-Asteroidengürtel liegt bei ca. $2{,}2\\text{–}3{,}2\\,\\text{AE}$, genau zwischen Mars ($1{,}52\\,\\text{AE}$) und Jupiter ($5{,}20\\,\\text{AE}$).',
              },
            },
          ],
          figures: [
            {
              caption: 'Klicke die Planeten an: Innen die vier Gesteinsplaneten, dahinter Jupiter, Saturn und die blauen Eisriesen.',
              diagram: solarSystemPreset,
            },
            {
              caption: 'Vom Mond bis zur Milchstraße: Kosmische Entfernungen spannen viele Größenordnungen auf.',
              diagram: {
                type: 'table',
                title: 'Kosmische Entfernungen & Lichtlaufzeiten',
                headers: ['Objekt / Distanz', 'Abstand', 'Lichtlaufzeit'],
                rows: [
                  ['Erde → Mond', '384.400 km', '1,28 Sekunden'],
                  ['Sonne → Erde', '1 AE (149,6 Mio. km)', '8,3 Minuten'],
                  ['Sonne → Neptun', '30,1 AE', '4,2 Stunden'],
                  ['Sonne → Proxima Centauri', '4,24 Lj (1,30 pc)', '4,24 Jahre'],
                  ['Durchmesser Milchstraße', '~100.000 Lj (~30 kpc)', '~100.000 Jahre'],
                ],
              },
            },
          ],
          example: {
            problem: 'Jupiter umkreist die Sonne im mittleren Abstand von $d = 5{,}2\\,\\text{AE}$. Wie viele Minuten braucht ein Funksignal (Lichtgeschwindigkeit) von einer Jupiter-Sonde bis zur Sonne?',
            steps: [
              'Lichtlaufzeit für $1\\,\\text{AE}$ nutzen: $t_1 = \\frac{149{,}6 \\cdot 10^6\\,\\text{km}}{300.000\\,\\text{km/s}} \\approx 499\\,\\text{s} \\approx 8{,}3\\,\\text{Minuten}$.',
              'Auf $5{,}2\\,\\text{AE}$ skalieren: $t = 5{,}2 \\cdot 8{,}3\\,\\text{Minuten} = 43{,}16\\,\\text{Minuten}$.',
              'Realitätscheck: Funksignale von der Erde zum Jupiter brauchen je nach Bahnposition etwa 35 bis 52 Minuten — Fernsteuerung in Echtzeit ist unmöglich!',
            ],
            answer: 'Das Signal benötigt rund `43,2 Minuten` (etwa 43 Minuten).',
            checkpoint: {
              afterStep: 0,
              question: 'Warum reisen Funksignale von Raumsonden exakt genauso schnell wie Sonnenlicht?',
              options: [
                'Weil Radiowellen genau wie sichtbares Licht elektromagnetische Wellen sind und im Vakuum mit c ≈ 300.000 km/s laufen',
                'Weil Raumsonden Lichtstrahlen als Kabel ziehen',
                'Weil Funkwellen im Vakuum schneller als Licht sind',
              ],
              correct: 0,
              explain: 'Alle elektromagnetischen Wellen — von Radio bis Gamma — bewegen sich im Vakuum exakt mit Lichtgeschwindigkeit $c$.',
            },
            whatIf: {
              question: 'Wie lange braucht ein Funksignal von Neptun ($30\\,\\text{AE}$) zur Sonne?',
              answer: '$30 \\cdot 8{,}3\\,\\text{Minuten} \\approx 249\\,\\text{Minuten} \\approx 4{,}15\\,\\text{Stunden}$ — für eine Frage und Antwort über 8 Stunden!',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Lichtlaufzeit im Sonnensystem: t = 8,3 · d',
              expr: '8.317 * d',
              vars: [
                { name: 'd', label: 'Entfernung d', min: 0.4, max: 40, step: 0.2, value: 5.2, unit: 'AE' },
              ],
              plot: 'd',
              result: { label: 'Lichtlaufzeit t', unit: 'Min' },
              ask: 'Stelle d auf 1 AE (Erde), 5,2 AE (Jupiter) und 30 AE (Neptun) und lies die Kommunikationsverzögerung ab.',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 1,
              level: 1,
              prompt: 'Klicke im Sonnensystem-Modell den **heißesten Planeten** an (über 460 °C durch extremen CO₂-Treibhauseffekt).',
              diagram: solarSystemPreset,
              targetId: 'venus',
              hints: ['Nicht der sonnennächste Planet gewinnt das Hitze-Rennen — suche den zweiten Planeten von innen!'],
              explain: 'Die **Venus** ist wegen ihrer dichten $\\text{CO}_2$-Atmosphäre heißer als der sonnennähere Merkur.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 1,
              prompt: 'Ordne Planeten und Kleinkörper-Zonen ihrer richtigen Kategorie im Sonnensystem zu.',
              groups: ['Gesteinsplaneten', 'Gasriesen', 'Eisriesen & äußere Gürtel'],
              items: [
                { text: 'Merkur & Venus', group: 0 },
                { text: 'Erde & Mars', group: 0 },
                { text: 'Jupiter (größter Planet)', group: 1 },
                { text: 'Saturn (ausgeprägtes Ringsystem)', group: 1 },
                { text: 'Uranus & Neptun', group: 2 },
                { text: 'Kuipergürtel & Pluto (30–50 AE)', group: 2 },
              ],
              hints: ['Innen Fels (Merkur–Mars), Mitte H/He-Gas (Jupiter, Saturn), außen Eisriesen und Kuipergürtel.'],
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 2,
              problem: 'Saturn kreist rund $10\\,\\text{AE}$ von der Sonne entfernt (genauer $9{,}54\\,\\text{AE}$, hier gerundet $10\\,\\text{AE}$). Wie viele Minuten benötigt Sonnenlicht für $10\\,\\text{AE}$, wenn $1\\,\\text{AE}$ genau $8{,}3\\,\\text{Minuten}$ entspricht?',
              answer: { type: 'number', value: '83', tolerance: 1 },
              hints: ['Multipliziere die Entfernung in AE direkt mit $8{,}3\\,\\text{Minuten/AE}$.'],
              steps: ['$t = 10\\,\\text{AE} \\cdot 8{,}3\\,\\text{Min/AE} = 83\\,\\text{Minuten}$ (knapp 1 Stunde 23 Minuten).'],
            },
            {
              type: 'estimate',
              level: 2,
              prompt: 'Schätze den mittleren Abstand zwischen Erde und Sonne ($1\\,\\text{AE}$) in Millionen Kilometern.',
              min: 50,
              max: 300,
              step: 5,
              unit: 'Mio. km',
              answer: 150,
              tolerance: 15,
              hints: ['Licht braucht etwa 500 Sekunden bei $300.000\\,\\text{km/s}$: $500 \\cdot 0{,}3\\,\\text{Mio. km}$.'],
              explain: 'Exakt $149{,}6\\,\\text{Mio. km}$ — eine der wichtigsten Grundzahlen der gesamten Astronomie!',
            },
            {
              type: 'order',
              level: 3,
              prompt: 'Boss-Check: Sortiere diese kosmischen Distanzen von der kleinsten zur größten Entfernung.',
              items: [
                'Abstand Erde – Mond (384.400 km)',
                '1 Astronomische Einheit (1 AE ≈ 150 Mio. km)',
                'Kuipergürtel / Pluto (~40 AE)',
                '1 Lichtjahr (≈ 63.241 AE)',
                '1 Parsec (≈ 3,26 Lj)',
              ],
              hints: ['Beginne im Erde-Mond-System, gehe über AE zum Kuipergürtel und dann zu Lj und Parsec ($1\\,\\text{pc} > 1\\,\\text{Lj}$).'],
              explain: 'Mond ($1{,}3\\,\\text{s}$) < $1\\,\\text{AE}$ ($8{,}3\\,\\text{min}$) < Kuipergürtel ($\\sim 5{,}5\\,\\text{h}$) < $1\\,\\text{Lj}$ < $1\\,\\text{pc}$ ($3{,}26\\,\\text{Lj}$).',
            },
          ],
        }),
      },

      /* ---------- Lektion 2 ---------- */
      {
        id: 'sast-l2',
        title: 'Erdachse, Jahreszeiten, Mondphasen & Finsternisse',
        goal: 'Erklären, warum die 23,4°-Neigung der Erdachse (nicht der Abstand!) Jahreszeiten erzeugt, und Mondphasen, Sonnen-/Mondfinsternisse sowie Gezeiten präzise herleiten.',
        set: makeSet('sast-l2-set', now, {
          kind: 'math',
          topic: 'Jahreszeiten, Mondphasen, Finsternisse & Gezeiten',
          intro: 'Im Januar ist die Erde der Sonne am nächsten — und trotzdem liegt auf der Nordhalbkugel Schnee! Entdecke die Geometrie hinter Jahreszeiten, Blutmond und Ebbe & Flut.',
          style: 'discovery',
          format: 'deepdive',
          mission: {
            title: 'Mythen-Check am Nachthimmel',
            role: 'Observatoriums-Guide',
            setting: 'Besucher:innen der Sternwarte stellen dir die drei häufigsten Fragen: Warum wird es im Sommer warm? Warum gibt es nicht jeden Monat eine Sonnenfinsternis? Und warum gibt es zwei Flutberge gleichzeitig?',
            goal: 'Alle drei Phänomene geometrisch und physikalisch wasserdicht erklären.',
          },
          glossary: [
            { term: 'Achsneigung (23,4°)', def: 'Neigung der Erdrotationsachse gegenüber der Senkrechten auf die Erdbahnebene (Ekliptik) — Ursache der Jahreszeiten.' },
            { term: 'Synodischer Monat', def: 'Zeit von Vollmond zu Vollmond: 29,53 Tage (länger als die reine 360°-Umdrehung, weil die Erde weiter um die Sonne wandert).' },
            { term: 'Ekliptik', def: 'Ebene, in der die Erde die Sonne umkreist; die Mondbahn ist um 5,1° dagegen geneigt.' },
            { term: 'Springflut', def: 'Besonders starke Gezeiten bei Neumond und Vollmond, wenn Sonne, Erde und Mond auf einer Linie stehen.' },
          ],
          hook: {
            title: 'Erst tippen: Wann ist die Erde der Sonne am nächsten?',
            text: 'Die Erdbahn ist leicht elliptisch: Im Perihel sind wir rund $147{,}1\\,\\text{Mio. km}$ von der Sonne entfernt, im Aphel rund $152{,}1\\,\\text{Mio. km}$. In welchem Monat erreicht die Erde ihren **sonnennächsten Punkt**?',
            analogy: 'Denk an Australien: Wenn wir im Januar frieren, ist auf der Südhalbkugel Hochsommer!',
            check: {
              type: 'choice',
              q: 'In welchem Monat steht die Erde der Sonne am nächsten (Perihel)?',
              options: ['Anfang Juli (Nord-Sommer)', 'Anfang Januar (Nord-Winter)', 'Anfang April (Frühling)'],
              correct: 1,
              why: 'Die Erde erreicht ihr Perihel jedes Jahr **Anfang Januar**! Allein das beweist sofort, dass **nicht** der Sonnenabstand die Jahreszeiten macht.',
            },
          },
          bites: [
            {
              title: 'Warum $23{,}4^\\circ$ Neigung die Jahreszeiten erschaffen',
              text: 'Die Drehachse der Erde steht um **$23{,}4^\\circ$ schräg** zur Bahnebene und zeigt während des gesamten Jahres konstant in dieselbe Raumrichtung (nahe dem Polarstern). Dadurch neigt sich im Juni die **Nordhalbkugel** der Sonne zu: Die Sonnenstrahlen treffen **steiler** auf (gleiche Energie auf kleinerer Fläche!) und die Tage sind **länger**. Gleichzeitig hat die Südhalbkugel Winter! Sechs Monate später ist es exakt umgekehrt. Der kleine Abstands-Unterschied ($\\pm 1{,}7\\,\\%$) spielt daneben kaum eine Rolle.',
              analogy: 'Halte eine Taschenlampe senkrecht auf den Tisch (kleiner, greller Lichtkreis = Sommer) und kippe sie dann flach (großes, schwaches Oval = Winter).',
              takeaway: 'Jahreszeiten entstehen allein durch die $23{,}4^\\circ$-Achsneigung (steilerer Einfallswinkel + längere Tage) — niemals durch Sonnennähe!',
              contrast: {
                myth: 'Im Sommer ist es warm, weil die Erde näher an der Sonne steht.',
                reality: 'Die Nordhalbkugel hat ihren Sommer im **Aphel** (sonnenfernster Punkt im Juli!). Entscheidender Faktor ist der Einstrahlungswinkel durch die $23{,}4^\\circ$-Neigung.',
                why: 'Würde der Abstand die Jahreszeiten bestimmen, müssten Nord- und Südhalbkugel gleichzeitig Sommer haben — tatsächlich sind sie genau entgegengesetzt.',
              },
              check: {
                type: 'tf',
                statement: 'Hätte die Erde eine Achsneigung von $0^\\circ$ (senkrecht auf der Bahnebene), gäbe es praktisch keine Jahreszeiten.',
                answer: true,
                why: 'Richtig! Ohne Neigung blieben Einfallswinkel und 12-Stunden-Tage das ganze Jahr über nahezu konstant.',
              },
            },
            {
              title: 'Mondphasen & Finsternisse: Geometrie von Licht und Schatten',
              text: 'Die Sonne beleuchtet immer genau eine Hälfte des Mondes — wir sehen von der Erde aus nur je nach Bahnposition unterschiedliche Ausschnitte davon! Ein voller Phasenzyklus (**synodischer Monat**) dauert **$29{,}53\\,\\text{Tage}$** (der siderische Umlauf relativ zu den Sternen nur $27{,}32\\,\\text{Tage}$). Bei **Neumond** steht der Mond zwischen Sonne und Erde (nur dann ist eine **Sonnenfinsternis** möglich); bei **Vollmond** steht die Erde dazwischen (nur dann ist eine **Mondfinsternis** möglich, bei der gestreutes rotes Sonnenlicht der Erdatmosphäre den Mond als „Blutmond“ färbt). Weil die Mondbahn um **$5{,}1^\\circ$** gegen die Ekliptik geneigt ist, wandert der Mond meist ober- oder unterhalb des Schattens vorbei!',
              analogy: 'Auf der Nordhalbkugel gilt die Merkregel **C–D**: Ein zunehmender Mond bildet den Bogen eines **D**, ein abnehmender den Bogen eines **C** (oder altdeutsch „Klammer auf = abnehmend“).',
              takeaway: 'Mondphasen sind kein Erdschatten! Finsternisse passieren nur an den Bahn-Schnittpunkten (Knoten), weil die Mondbahn um $5{,}1^\\circ$ geneigt ist.',
              pitfall: 'Verwechsle niemals Mondphasen mit einer Mondfinsternis: Der dunkle Teil des Halbmonds ist die eigene Nachtseite des Mondes, **nicht** der Schatten der Erde!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Bei welcher Mondphase kann eine **totale Sonnenfinsternis** stattfinden?',
                options: ['Nur bei Vollmond', 'Nur bei Neumond', 'Bei Halbmond (erstes Viertel)'],
                correct: 1,
                why: 'Für eine Sonnenfinsternis muss der Mond direkt zwischen Sonne und Erde stehen — das ist exakt die **Neumond**-Position.',
              },
            },
            {
              title: 'Gezeiten: Warum es zwei Flutberge gibt',
              text: 'Die Gravitation des Mondes nimmt mit dem Abstand ab ($1/r^2$). Auf der **mondzugewandten** Seite zieht der Mond das Wasser stärker an als den Erdmittelpunkt → ein **erster Flutberg** entsteht. Auf der **mondabgewandten** Seite zieht der Mond den Erdmittelpunkt stärker an als das weiter entfernte Wasser (bzw. das Wasser bleibt relativ zurück) → ein **zweiter Flutberg** entsteht! Da sich die Erde unter diesen beiden Flutbergen einmal in 24 Stunden dreht, erleben Küsten alle **~12 Stunden 25 Minuten** Hochwasser. Stehen Sonne, Erde und Mond auf einer Linie (Neu- oder Vollmond), addieren sich ihre Kräfte zur **Springflut**; im rechten Winkel (Halbmond) schwächen sie sich zur **Nippflut** ab.',
              analogy: 'Ein elastischer Gummiring, den man rechts stärker zieht als in der Mitte und links schwächer, dehnt sich zu einem Oval mit Ausbuchtungen an **beiden** Seiten.',
              takeaway: 'Gezeiten entstehen durch den Gravitationsgradienten: zwei Flutberge gleichzeitig (~2 Fluten pro Tag); Springflut bei Neu-/Vollmond, Nippflut bei Halbmond.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Zu welchen Mondphasen treten die besonders kräftigen **Springfluten** auf?',
                options: [
                  'Bei erstem und letztem Viertel (Halbmond)',
                  'Bei Neumond und Vollmond',
                  'Ausschließlich bei Vollmond',
                ],
                correct: 1,
                why: 'Sowohl bei Neumond als auch bei Vollmond ziehen Sonne und Mond entlang derselben Achse — ihre Gezeitenkräfte verstärken sich zur Springflut!',
              },
            },
          ],
          figures: [
            {
              caption: 'Schalte im Mondphasen-Modell durch die vier Zustände und verfolge, wie sich unser Blick von der Erde ändert.',
              diagram: moonPhasesPreset,
            },
            {
              caption: 'Vergleich der vier Schlüsselsituationen im System Sonne–Erde–Mond.',
              diagram: {
                type: 'table',
                title: 'Mondphasen, Finsternisse & Gezeiten im Überblick',
                headers: ['Konstellation', 'Mondphase', 'Mögliche Finsternis', 'Gezeiten'],
                rows: [
                  ['Sonne – Mond – Erde', 'Neumond', 'Sonnenfinsternis', 'Springflut (stark)'],
                  ['Rechter Winkel (90°)', 'Erstes Viertel (D)', 'Keine', 'Nippflut (schwach)'],
                  ['Sonne – Erde – Mond', 'Vollmond', 'Mondfinsternis', 'Springflut (stark)'],
                  ['Rechter Winkel (270°)', 'Letztes Viertel (C)', 'Keine', 'Nippflut (schwach)'],
                ],
              },
            },
          ],
          example: {
            problem: 'Warum dauert der **synodische Monat** (Neumond bis Neumond = $29{,}53\\,\\text{Tage}$) etwa $2{,}2\\,\\text{Tage}$ länger als ein voller $360^\\circ$-Umlauf des Mondes um die Erde (**siderischer Monat** = $27{,}32\\,\\text{Tage}$)?',
            steps: [
              'In $27{,}32\\,\\text{Tagen}$ umrundet der Mond die Erde exakt um $360^\\circ$ relativ zu den fernen Sternen.',
              'Während dieser Zeit ist die Erde selbst aber knapp $\\frac{27{,}32}{365{,}25} \\cdot 360^\\circ \\approx 27^\\circ$ weiter um die Sonne gewandert!',
              'Um wieder exakt zwischen Sonne und Erde zu stehen (Neumond), muss der Mond diese zusätzlichen $\\approx 27^\\circ$ noch „aufholen“.',
              'Bei einer Winkelgeschwindigkeit von $360^\\circ / 27{,}32\\,\\text{d} \\approx 13{,}2^\\circ/\\text{Tag}$ dauert das Aufholen rund $27^\\circ / 13{,}2^\\circ \\approx 2{,}2\\,\\text{Tage}$ → $27{,}32 + 2{,}21 = 29{,}53\\,\\text{Tage}$.',
            ],
            answer: 'Weil die Erde weiter um die Sonne kreist, muss der Mond knapp $29^\\circ$ extra laufen — das kostet genau `2,21 Tage`.',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 1,
              level: 1,
              prompt: 'Klicke im Mondphasen-Modell den Himmelskörper an, der die Erde in rund $29{,}5\\,\\text{Tagen}$ von Neumond zu Neumond umrundet.',
              diagram: moonPhasesPreset,
              targetId: 'mond',
              hints: ['Suche den kleinen Körper auf der gestrichelten Kreisbahn rund um die Erde.'],
              explain: 'Der **Mond** selbst hat immer eine helle Tag- und eine dunkle Nachtseite — seine Bahnposition bestimmt die Phase, die wir sehen.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 1,
              prompt: 'Finde den klassischen Astronomie-Irrtum in dieser Erklärung der Jahreszeiten.',
              steps: [
                'Die Erde umrundet die Sonne einmal pro Jahr auf einer leicht elliptischen Bahn.',
                'Im Juni ist es in Mitteleuropa warm, weil die Erde dann ihren sonnennächsten Punkt erreicht und deutlich stärker bestrahlt wird.',
                'Gleichzeitig herrscht auf der Südhalbkugel Winter, weil dort die Sonne deutlich flacher am Himmel steht.',
              ],
              errorIndex: 1,
              fixes: [
                'Im Juni ist die Nordhalbkugel durch die 23,4°-Achsneigung der Sonne zugewandt (steilere Strahlen & längere Tage) — der sonnennächste Punkt liegt sogar im Januar!',
                'Die Erde ist im Juni doppelt so nah an der Sonne wie im Dezember.',
                'Die Jahreszeiten entstehen durch den wechselnden Schatten des Mondes.',
              ],
              correctFix: 0,
              hints: ['Wann erreicht die Erde ihr Perihel — und welche Rolle spielt die 23,4°-Achsneigung?'],
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Ordne jedes Merkmal sauber der Sonnenfinsternis, der Mondfinsternis oder den Gezeiten zu.',
              groups: ['Sonnenfinsternis', 'Mondfinsternis', 'Gezeiten'],
              items: [
                { text: 'Nur bei Neumond möglich', group: 0 },
                { text: 'Schmaler Kernschatten des Mondes wandert über die Erde', group: 0 },
                { text: 'Nur bei Vollmond möglich', group: 1 },
                { text: 'Kupferroter „Blutmond“ durch Lichtbrechung in der Erdatmosphäre', group: 1 },
                { text: 'Zwei gegenüberliegende Wasserberge durch Gravitationsgradient', group: 2 },
                { text: 'Wechsel zwischen Springflut und Nippflut', group: 2 },
              ],
              hints: ['Achte auf die Mondphase (Neu- vs. Vollmond) und ob es um Schatten oder Wasserberge geht.'],
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 2,
              prompt: 'Ergänze die exakten Zahlen und Fachbegriffe zur Geometrie im Erde-Mond-System.',
              text: 'Die Erdachse ist um {{1}} Grad gegen die Senkrechte auf die Ekliptik geneigt. Dass es nicht jeden Monat eine Finsternis gibt, liegt daran, dass die Mondbahn um rund {{2}} Grad gegen die Erdbahn geneigt ist. Ein voller Zyklus von Vollmond zu Vollmond heißt {{3}} Monat.',
              gaps: [['23,4', '23.4'], ['5,1', '5.1', '5'], ['synodischer', 'synodisch']],
              distractors: ['90', 'siderischer', '45'],
              hints: ['Achsneigung ≈ 23,4°, Mondbahnneigung ≈ 5,1°, Phasenzyklus = synodisch (29,53 d).'],
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen zu Mondphasen, Finsternissen und Gezeiten sind physikalisch **korrekt**?',
              options: [
                'Die zunehmende oder abnehmende Mondphase entsteht durch den Schatten der Erde auf dem Mond.',
                'Sowohl bei Neumond als auch bei Vollmond treten besonders starke Springfluten auf.',
                'Eine Mondfinsternis ist von der gesamten Nachtseite der Erde aus sichtbar, eine totale Sonnenfinsternis nur in einer schmalen Kernschattenzone.',
                'Zwischen zwei aufeinanderfolgenden Hochwassern an derselben Küste vergehen rund 12 Stunden und 25 Minuten.',
              ],
              correct: [1, 2, 3],
              hints: ['Prüfe Aussage 1 kritisch: Ist Halbmond wirklich ein Erdschatten?'],
              explain: 'Nur Aussage 1 ist falsch (Mondphasen sind die wechselnde Sicht auf Tag- und Nachtseite des Mondes). Aussagen 2, 3 und 4 sind physikalisch exakt!',
            },
          ],
        }),
      },

      /* ---------- Lektion 3 ---------- */
      {
        id: 'sast-l3',
        title: 'Keplers Gesetze & Newtons Gravitation',
        goal: 'Alle drei Keplerschen Gesetze geometrisch und rechnerisch anwenden, das 1/r²-Gravitationsgesetz verstehen und Bahn- sowie Fluchtgeschwindigkeiten berechnen.',
        set: makeSet('sast-l3-set', now, {
          kind: 'math',
          topic: 'Keplers Gesetze, Gravitation & Fluchtgeschwindigkeit',
          intro: 'Wie hält eine unsichtbare Kraft über 150 Millionen Kilometer Vakuum einen 6-Trilliarden-Tonnen-Planeten auf seiner Bahn — und wie schnell muss eine Rakete starten, um für immer zu entkommen?',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Bahndynamik-Rechenzentrum',
            role: 'Orbitalmechanik-Ingenieur',
            setting: 'Ein neu entdecktes Exoplanetensystem soll vermessen werden. Du berechnest Umlaufzeiten nach Kepler, Gravitationskräfte nach Newton und die nötige Fluchtgeschwindigkeit für eine Rückkehr-Rakete.',
            goal: 'Keplers 3. Gesetz, das 1/r²-Gesetz und die Fluchtgeschwindigkeit sicher berechnen und in Slider-Missionen testen.',
          },
          glossary: [
            { term: 'Große Halbachse a', def: 'Halber langer Durchmesser einer Ellipsenbahn (entspricht dem mittleren Abstand vom Zentralstern).', example: 'Erde: a = 1 AE; Jupiter: a = 5,2 AE.' },
            { term: 'Perihel / Aphel', def: 'Sonnennächster (Perihel) bzw. sonnenfernster Punkt (Aphel) einer Planeten- oder Kometenbahn.' },
            { term: 'Gravitationskonstante G', def: 'Naturkonstante in Newtons Gravitationsgesetz: G ≈ 6,674 × 10⁻¹¹ m³/(kg·s²).' },
            { term: 'Fluchtgeschwindigkeit v_fl', def: 'Mindestgeschwindigkeit, um dem Schwerefeld eines Himmelskörpers ohne weiteren Antrieb zu entkommen: v_fl = √(2GM/R).' },
          ],
          bites: [
            {
              title: 'Keplers 1. & 2. Gesetz: Ellipsen & rasende Perihel-Passagen',
              text: 'Johannes Kepler brach 1609 mit dem 2.000 Jahre alten Dogma perfekter Kreise: **1. Gesetz:** Jeder Planet bewegt sich auf einer **Ellipse**, in deren einem Brennpunkt die Sonne steht. **2. Gesetz (Flächensatz):** Die Verbindungslinie Sonne–Planet (Fahrstrahl) überstreicht in gleichen Zeiten **gleiche Flächen**. Konsequenz: Im **Perihel** (sonnennah) bewegt sich ein Planet oder Komet deutlich **schneller**, im **Aphel** (sonnenfern) deutlich **langsamer** — physikalisch nichts anderes als die **Drehimpulserhaltung**!',
              analogy: 'Wie eine Eiskunstläuferin bei der Pirouette: Zieht sie die Arme näher an die Drehachse (Perihel), dreht sie sich blitzschnell; streckt sie sie aus (Aphel), wird sie langsamer.',
              takeaway: 'Planeten laufen auf Ellipsen (1. Gesetz) und sind in Sonnennähe schneller als in Sonnenferne (2. Gesetz = Drehimpulserhaltung).',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Wo auf seiner stark elliptischen Bahn bewegt sich der Halleysche Komet am **schnellsten**?',
                options: [
                  'Im Aphel (weit draußen bei Neptun)',
                  'Im Perihel (am nächsten Punkt zur Sonne)',
                  'Überall exakt gleich schnell',
                ],
                correct: 1,
                why: 'Nach Keplers 2. Gesetz (Flächensatz) muss der kurze Fahrstrahl im Perihel einen größeren Bogen zurücklegen — dort rast der Komet am schnellsten!',
              },
            },
            {
              title: 'Keplers 3. Gesetz: Die harmonische Taktung $T^2 \\propto a^3$',
              text: 'Keplers 3. Gesetz verknüpft die **Umlaufzeit $T$** mit der **großen Halbachse $a$**: Für alle Planeten desselben Sterns ist $\\frac{T^2}{a^3} = \\text{konst.}$ In unserem Sonnensystem (mit $T$ in **Erdjahren** und $a$ in **AE**) vereinfacht sich das zu der genialen Formel **$T^2 = a^3$** bzw. **$T = a^{3/2} = \\sqrt{a^3}$**! Für fremde Sterne der Masse $M$ (in Sonnenmassen $M_\\odot$) erweiterte Newton das Gesetz auf **$T = \\sqrt{\\frac{a^3}{M}}$**: Ein massereicherer Stern zwingt Planeten bei gleichem Abstand zu einer schnelleren, kürzeren Umlaufzeit!',
              analogy: 'Ein Asteroid bei $a = 4\\,\\text{AE}$ braucht nicht 4 Jahre, sondern $\\sqrt{4^3} = \\sqrt{64} = 8\\,\\text{Jahre}$: Weiter außen ist der Weg länger UND die Gravitation schwächer!',
              takeaway: 'Im Sonnensystem gilt $T_{\\text{Jahre}}^2 = a_{\\text{AE}}^3$; allgemein $T = \\sqrt{a^3 / M}$ — je weiter außen, desto langsamer der Umlauf.',
              pitfall: 'Verwechsle die Exponenten niemals! Es heißt **$T^2 = a^3$** (Zeit hoch 2 = Abstand hoch 3), nicht umgekehrt.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Ein hypothetischer Planet kreist bei $a = 9\\,\\text{AE}$ um unsere Sonne ($M = 1\\,M_\\odot$). Wie lange dauert ein Jahr dort?',
                options: ['9 Erdjahre', '27 Erdjahre', '81 Erdjahre'],
                correct: 1,
                why: '$T = \\sqrt{a^3} = \\sqrt{9^3} = \\sqrt{729} = 27\\,\\text{Jahre}$ (oder elegant: $9^{3/2} = (\\sqrt{9})^3 = 3^3 = 27$).',
              },
            },
            {
              title: 'Newtons Gravitation & Fluchtgeschwindigkeit',
              text: 'Isaac Newton erklärte, *warum* Keplers Gesetze gelten: Zwei Massen $m_1, m_2$ im Abstand $r$ ziehen sich mit **$F = G \\cdot \\frac{m_1 \\cdot m_2}{r^2}$** an. Verdoppelst du den Abstand $r$, sinkt die Kraft auf ein **Viertel ($1/4$)**! Um dem Schwerefeld eines Planeten (Masse $M$, Radius $R$) ohne weiteren Schub für immer zu entkommen, braucht eine Raumsonde die **Fluchtgeschwindigkeit** **$v_{\\text{fl}} = \\sqrt{\\frac{2 G M}{R}}$**. Auf der Erde sind das **$11{,}2\\,\\text{km/s}$** ($\\approx 40.300\\,\\text{km/h}$), unabhängig von der Masse der Rakete! Relativ zur Erde gilt handlich: $v_{\\text{fl}} = 11{,}2 \\cdot \\sqrt{\\frac{M / M_\\oplus}{R / R_\\oplus}}\\,\\text{km/s}$.',
              analogy: 'Je höher du einen Ball wirfst, desto länger fällt er zurück — ab $11{,}2\\,\\text{km/s}$ (ohne Luftwiderstand) krümmt sich seine Flugbahn nie mehr zur Erde zurück.',
              takeaway: 'Gravitation fällt mit $1/r^2$; die Fluchtgeschwindigkeit $v_{\\text{fl}} = \\sqrt{2GM/R}$ hängt nur vom Planeten ab (Erde: $11{,}2\\,\\text{km/s}$), nicht von der Raketenmasse.',
              check: {
                type: 'tf',
                statement: 'Eine 100-Tonnen-Rakete benötigt dieselbe Fluchtgeschwindigkeit von der Erde wie ein 1-Kilogramm-Satellit.',
                answer: true,
                why: 'Ja! In $v_{\\text{fl}} = \\sqrt{2GM/R}$ kürzt sich die Masse $m$ der Rakete heraus (sie braucht natürlich mehr Treibstoff, um diese Geschwindigkeit zu erreichen, aber der Zielwert $11{,}2\\,\\text{km/s}$ ist identisch).',
              },
            },
          ],
          figures: [
            {
              caption: 'Keplers 3. Gesetz T(a) = a^1,5: Die Umlaufzeit wächst deutlich steiler als linear mit dem Sonnenabstand.',
              diagram: {
                type: 'plot',
                title: 'Keplers 3. Gesetz: Umlaufzeit T(a) im Sonnensystem',
                x: { label: 'Halbachse a (AE)', min: 0.4, max: 6 },
                y: { label: 'Umlaufzeit T (Jahre)', min: 0, max: 15 },
                functions: [{ label: 'T = a^(3/2)', expr: 'x^1.5' }],
                points: [
                  { x: 1, label: 'Erde (1 AE → 1 J)' },
                  { x: 1.52, label: 'Mars (1,52 AE → 1,88 J)' },
                  { x: 5.2, label: 'Jupiter (5,2 AE → 11,9 J)' },
                ],
              },
            },
            {
              caption: 'Auf einer Umlaufbahn lenkt die Gravitation den Planeten ständig von der geraden Trägheitsbewegung ab — er „fällt um die Sonne herum“.',
              diagram: {
                type: 'forces',
                title: 'Kräfte & Bewegung auf einer Planetenbahn',
                subject: 'Planet',
                vectors: [
                  { dir: 'left', label: 'Gravitation F_G', note: 'Zieht stets zum Brennpunkt (Sonne)', size: 'l' },
                  { dir: 'up', label: 'Bahngeschwindigkeit v', note: 'Tangential zur Ellipsenbahn', size: 'l' },
                ],
                states: [
                  { name: 'Perihel (sonnennah)', note: 'Kleiner Abstand → starke Gravitation F_G und höchste Bahngeschwindigkeit v!', sizes: { left: 'l', up: 'l' } },
                  { name: 'Aphel (sonnenfern)', note: 'Großer Abstand → schwächere Gravitation F_G und niedrigere Geschwindigkeit v.', sizes: { left: 's', up: 's' } },
                ],
              },
            },
          ],
          example: {
            problem: 'Der Zwergplanet Ceres im Asteroidengürtel hat eine große Halbachse von $a = 2{,}77\\,\\text{AE}$. Berechne seine Umlaufzeit $T$ um die Sonne in Erdjahren.',
            steps: [
              'Keplers 3. Gesetz im Sonnensystem ansetzen: $T^2 = a^3$.',
              'Kubieren: $a^3 = 2{,}77^3 \\approx 21{,}25$.',
              'Quadratwurzel ziehen: $T = \\sqrt{21{,}25} \\approx 4{,}61\\,\\text{Jahre}$.',
              'Plausibilitäts-Check: Ceres liegt zwischen Mars ($1{,}88\\,\\text{J}$) und Jupiter ($11{,}86\\,\\text{J}$) — $4{,}61\\,\\text{Jahre}$ passt perfekt!',
            ],
            answer: 'Ceres benötigt rund `4,61 Jahre` für einen Sonnenumlauf.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Keplers 3. Gesetz: T = √(a³ / M)',
              expr: 'sqrt(a^3 / M)',
              vars: [
                { name: 'a', label: 'Halbachse a', min: 0.5, max: 10, step: 0.5, value: 4, unit: 'AE' },
                { name: 'M', label: 'Sternmasse M', min: 0.5, max: 4, step: 0.5, value: 1, unit: 'M☉' },
              ],
              plot: 'a',
              result: { label: 'Umlaufzeit T', unit: 'Jahre' },
              ask: 'Verdopple die Sternmasse M bei fester Halbachse a = 4 AE und beobachte, wie die Umlaufzeit sinkt.',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'tune',
              afterBite: 1,
              level: 1,
              prompt: 'Slider-Mission (Keplers 3. Gesetz): Stelle Halbachse $a$ und Sternmasse $M$ so ein, dass der Exoplanet exakt eine Umlaufzeit von $T = 8{,}0\\,\\text{Jahren}$ erreicht!',
              expr: 'sqrt(a^3 / M)',
              vars: [
                { name: 'a', label: 'Halbachse a', min: 0.5, max: 8, step: 0.5, init: 1, unit: 'AE' },
                { name: 'M', label: 'Sternmasse M', min: 0.5, max: 4, step: 0.5, init: 1, unit: 'M☉' },
              ],
              result: { label: 'Umlaufzeit T', unit: 'Jahre' },
              plot: { xVar: 'a', min: 0.5, max: 8 },
              goal: { kind: 'target', value: 8, tolerance: 0.25, claim: 'Triff T = 8,0 ± 0,25 Jahre' },
              predictFirst: {
                q: 'Was passiert mit der Umlaufzeit $T$, wenn der Zentralstern **massereicher** wird (bei gleichem Abstand $a$)?',
                options: [
                  'Die Umlaufzeit $T$ wird kürzer, weil die stärkere Gravitation höhere Bahngeschwindigkeit erzwingt',
                  'Die Umlaufzeit $T$ wird länger',
                  'Die Sternmasse hat keinen Einfluss auf $T$',
                ],
                correct: 0,
              },
              hints: ['Bei $M = 1\\,M_\\odot$ liefert $a = 4\\,\\text{AE}$ exakt $\\sqrt{4^3 / 1} = \\sqrt{64} = 8\\,\\text{Jahre}$!'],
              explain: 'Mit $a = 4\\,\\text{AE}$ und $M = 1\\,M_\\odot$ (oder $a = 5\\,\\text{AE}, M = 2\\,M_\\odot \\to 7{,}91\\,\\text{J}$) triffst du das 8-Jahre-Ziel exakt!',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Ein Exoplanet umkreist einen sonnenähnlichen Stern ($M = 1\\,M_\\odot$) mit einer Umlaufzeit von $T = 8\\,\\text{Jahren}$. Wie groß ist seine große Halbachse $a$ in AE?',
              answer: { type: 'number', value: '4', tolerance: 0.05 },
              hints: ['Nutze $a^3 = T^2 = 8^2 = 64$ und ziehe die dritte Wurzel.'],
              steps: ['$a^3 = 8^2 = 64 \\implies a = \\sqrt[3]{64} = 4\\,\\text{AE}$'],
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 2,
              problem: 'Eine Raumsonde entfernt sich von der Erde von einem Abstand $r$ auf den **3-fachen Abstand** $3r$. Auf welchen Bruchteil sinkt die Gravitationskraft der Erde? (Antwort als Bruch oder Dezimalzahl, z. B. `1/9` oder `0.111` — gib hier den Faktor $1/n$ als Zahl $n$ an: Um das Wievielfache wird die Kraft schwächer?)',
              answer: { type: 'number', value: '9', tolerance: 0.05 },
              hints: ['Im Gravitationsgesetz steht der Abstand im Quadrat im Nenner: $F \\propto 1 / r^2$.'],
              steps: ['Bei $3$-fachem Abstand gilt $3^2 = 9$: Die Gravitationskraft wird genau **9-mal schwächer** ($1/9$).'],
            },
            {
              type: 'tune',
              afterBite: 2,
              level: 2,
              prompt: 'Slider-Mission (Fluchtgeschwindigkeit): Konfiguriere eine kompakte Super-Erde ($M$ in Erdmassen, $R$ in Erdradien), sodass ihre Fluchtgeschwindigkeit exakt das **Doppelte der Erde** ($22{,}4\\,\\text{km/s}$) erreicht!',
              expr: '11.2 * sqrt(M / R)',
              vars: [
                { name: 'M', label: 'Planetenmasse M', min: 0.5, max: 8, step: 0.5, init: 1, unit: 'M⊕' },
                { name: 'R', label: 'Planetenradius R', min: 0.5, max: 4, step: 0.5, init: 1, unit: 'R⊕' },
              ],
              result: { label: 'Fluchtgeschwindigkeit', unit: 'km/s' },
              plot: { xVar: 'M', min: 0.5, max: 8 },
              goal: { kind: 'target', value: 22.4, tolerance: 0.4, claim: 'Erreiche 22,4 ± 0,4 km/s' },
              hints: ['Für $\\sqrt{M/R} = 2$ muss das Verhältnis $M / R = 4$ betragen — z. B. $M = 4\\,M_\\oplus$ bei $R = 1\\,R_\\oplus$ (oder $M = 2, R = 0{,}5$).'],
              explain: 'Da $v_{\\text{fl}} \\propto \\sqrt{M/R}$ gilt, verdoppelt erst das **4-fache** Verhältnis $M/R$ die Fluchtgeschwindigkeit auf $22{,}4\\,\\text{km/s}$!',
            },
            {
              type: 'spotError',
              level: 3,
              prompt: 'Boss-Check: Finde den Fehler in dieser Analyse einer Kometenbahn.',
              steps: [
                'Ein Komet läuft auf einer stark langgestreckten Ellipse mit der Sonne in einem Brennpunkt.',
                'Im Perihel (sonnennah) wirkt die stärkste Gravitationskraft der Sonne auf den Kometen.',
                'Da er dort gegen die starke Anziehung ankämpfen muss, schleicht der Komet im Perihel besonders langsam und rast dafür im fernen Aphel am schnellsten.',
              ],
              errorIndex: 2,
              fixes: [
                'Umgekehrt! Nach Keplers 2. Gesetz (Flächensatz) ist der Komet im Perihel am **schnellsten** und im fernen Aphel am **langsamsten**.',
                'Ein Komet bewegt sich auf einer Ellipse an jedem Bahnpunkt mit exakt konstanter Geschwindigkeit.',
                'Im Perihel verschwindet die Gravitationskraft der Sonne vollständig.',
              ],
              correctFix: 0,
              hints: ['Denk an den Flächensatz und die Eiskunstlauf-Pirouette!'],
            },
          ],
        }),
      },

      /* ---------- Lektion 4 ---------- */
      {
        id: 'sast-l4',
        title: 'Monde, Kometen & Asteroiden',
        goal: 'Ozeanmonde (Europa, Enceladus), Titan und Io über Gezeitenheizung verstehen, Kometenschweife richtig deuten und kosmische Einschlagrisiken samt Planetenverteidigung (Chicxulub & DART) bewerten.',
        set: makeSet('sast-l4-set', now, {
          kind: 'math',
          topic: 'Exotische Monde, Kometen & Planetenverteidigung',
          intro: 'Die besten Chancen auf außerirdisches Leben in unserem Sonnensystem liegen vielleicht nicht auf dem Mars — sondern tief unter kilometerdickem Eis auf Monden von Jupiter und Saturn!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Astrobiologie & Planetenverteidigung',
            role: 'Planetenforscher',
            setting: 'Zwei Aufträge liegen auf deinem Tisch: Wähle den vielversprechendsten Zielmond für eine Lebenssuche-Sonde und bewerte die Ablenkung eines erdnahen Asteroiden.',
            goal: 'Gezeitenheizung, Kometenphysik und kinetische Asteroidenabwehr präzise unterscheiden.',
          },
          glossary: [
            { term: 'Gezeitenheizung', def: 'Innere Erwärmung eines Mondes, weil die wechselnde Schwerkraft seines Riesenplaneten ihn auf einer leicht elliptischen Bahn ständig durchknetet.' },
            { term: 'Ozeanmond', def: 'Eismond wie Europa oder Enceladus, der unter einer gefrorenen Kruste einen globalen flüssigen Salzwasserozean verbirgt.' },
            { term: 'Ionenschweif', def: 'Gerader, bläulicher Gasschweif eines Kometen, den der Sonnenwind stets exakt von der Sonne wegdrückt.' },
            { term: 'NASA DART', def: 'Erster realer Planetenverteidigungs-Test (2022): Eine Raumsonde lenkte den Asteroidenmond Dimorphos durch gezielten Einschlag ab.' },
          ],
          bites: [
            {
              title: 'Ozeanmonde & Extremwelten: Europa, Enceladus, Titan & Io',
              text: 'Weit draußen bei Jupiter und Saturn ist das Sonnenlicht 25- bis 100-mal schwächer als bei uns — trotzdem brodelt es im Inneren vieler Monde! Durch **Gezeitenheizung** (ständiges Durchkneten durch den Riesenplaneten und Nachbarmonde) ist der Jupitermond **Io** der **vulkanisch aktivste Körper** im gesamten Sonnensystem. Gleich daneben verbirgt **Europa** unter einer kilometerdicken Eiskruste einen riesigen flüssigen **Salzwasserozean** — genauso wie der kleine Saturnmond **Enceladus**, der sogar Eiswasser-Geysire (Kryovulkanismus) ins All schießt! Und Saturns größter Mond **Titan** besitzt eine dichte Stickstoffatmosphäre mit Wolken, Regen und Seen aus **flüssigem Methan und Ethan** bei $-179\\,^\\circ\\text{C}$.',
              analogy: 'Biege eine Büroklammer rasch hin und her — die Biegestelle wird spürbar heiß! Genau so knetet Jupiters Schwerkraft das Innere von Io und Europa.',
              takeaway: 'Gezeitenheizung macht Leben fern der Sonne denkbar: Europa & Enceladus (Ozeane), Io (Vulkanismus), Titan (Atmosphäre & Methanseen).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Energiequelle hält den unterirdischen Ozean des Jupitermonds **Europa** trotz $-160\\,^\\circ\\text{C}$ Oberflächentemperatur flüssig?',
                options: [
                  'Starke Sonneneinstrahlung nahe der Sonne',
                  'Gezeitenheizung durch Jupiters gewaltige Schwerkraft',
                  'Kernfusion im Kern von Europa',
                ],
                correct: 1,
                why: 'Auf Europas leicht elliptischer Bahn (gehalten durch Resonanz mit Io und Ganymed) kneten Jupiters Gezeitenkräfte das Innere kontinuierlich durch.',
              },
            },
            {
              title: 'Kometen: Warum der Schweif niemals einfach „hinterherweht“',
              text: 'Kometen sind uralte „schmutzige Eisbälle“ aus Wasser-, $\\text{CO}_2$-Eis und Staub aus der Geburtszeit des Sonnensystems. Nähert sich ein wenige Kilometer großer **Kometenkern** der Sonne, sublimiert das Eis direkt zu Gas und bildet eine riesige, leuchtende Hülle (**Koma**). Jetzt entstehen oft **zwei Schweife**: Der bläuliche **Ionenschweif** wird vom geladenen **Sonnenwind** erfasst und zeigt deshalb **immer exakt von der Sonne weg** — selbst wenn der Komet wieder von der Sonne wegfliegt (der Schweif fliegt dann voraus!). Der breitere, gelbliche **Staubschweif** wird vom Strahlungsdruck des Sonnenlichts weggedrückt und krümmt sich leicht entlang der Bahn.',
              analogy: 'Ein Kometenschweif ist kein Rauch hinter einer Dampflok, sondern eine Windsack-Fahne im kräftigen Fahrtwind der Sonne!',
              takeaway: 'Kometenschweife entstehen durch Sonnenwind und Strahlungsdruck — der Ionenschweif zeigt stets radial von der Sonne weg.',
              pitfall: 'Unterscheide sauber: **Meteoroid** (Stein im All) → **Meteor** (Leuchtspur/Sternschnuppe in der Atmosphäre) → **Meteorit** (Fundstück auf dem Erdboden!).',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Wenn sich ein Komet nach dem Perihel wieder von der Sonne entfernt, zeigt sein Ionenschweif in Flugrichtung **vor** dem Kometenkern her.',
                answer: true,
                why: 'Genau! Weil der Sonnenwind stets radial von der Sonne wegbläst, wird der Ionenschweif beim Wegfliegen vor dem Kern hergetrieben.',
              },
            },
            {
              title: 'Asteroiden-Impakte: Von Chicxulub bis zur NASA-Mission DART',
              text: 'Die Einschlagenergie eines Asteroiden wächst mit seiner kinetischen Energie $E_{\\text{kin}} = \\frac{1}{2} m v^2$ — bei kosmischen Geschwindigkeiten von $15\\text{–}30\\,\\text{km/s}$ setzt schon ein 10-km-Gesteinsbrocken die Energie von Milliarden Atombomben frei! Genau ein solcher Einschlag schuf vor **66 Millionen Jahren** den **Chicxulub-Krater** (Yucatán, Mexiko) und löste das Massenaussterben der Nicht-Vogel-Dinosaurier aus. Die gute Nachricht: Zum ersten Mal in der Erdgeschichte kann eine Spezies sich wehren! Im September 2022 schlug die **NASA-Sonde DART** gezielt in den 160-m-Asteroidenmond **Dimorphos** ein und verkürzte dessen Umlaufzeit um eindrucksvolle **33 Minuten** — der historische Beweis für **kinetische Planetenverteidigung**!',
              analogy: 'Frühzeitiges Anstupsen eines Asteroiden Jahre vor einer Kollision wirkt wie das minimale Drehen eines Lenkrads auf einer 100 km langen Gerade: Millimeter am Anfang werden zu tausenden Kilometern Abstand am Ziel!',
              takeaway: 'Hohe Geschwindigkeit macht kleine Asteroiden extrem energiereich ($E = \\frac{1}{2}mv^2$); DART bewies 2022 erfolgreich die gezielte Bahnablenkung.',
              check: {
                type: 'choice',
                q: 'Was gelang der NASA-Mission **DART** im Jahr 2022 erstmals in der Geschichte der Raumfahrt?',
                options: [
                  'Sie sprengte einen 10-km-Asteroiden mit Atomwaffen',
                  'Sie veränderte die Umlaufbahn eines Asteroiden (Dimorphos) gezielt durch einen kinetischen Einschlag',
                  'Sie landete Menschen auf dem Jupitermond Europa',
                ],
                correct: 1,
                why: 'DART traf Dimorphos mit rund $6{,}1\\,\\text{km/s}$ und verkürzte dessen Umlaufzeit um Didymos um ganze $33\\,\\text{Minuten}$ — weit mehr als das Mindestziel von 73 Sekunden!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier faszinierendsten Monde des äußeren Sonnensystems im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Vier Extrem-Monde bei Jupiter & Saturn',
                columns: [
                  {
                    title: 'Ozeanmonde: Europa & Enceladus',
                    items: [
                      'Kilometerdicke Wassereis-Kruste',
                      'Flüssiger Salzwasserozean darunter',
                      'Wärmequelle: Gezeitenheizung',
                      'Enceladus: aktive Eiswasser-Geysire',
                    ],
                  },
                  {
                    title: 'Extreme Nachbarn: Io & Titan',
                    items: [
                      'Io (Jupiter): über 400 aktive Vulkane',
                      'Io: extreme Gezeitenknetung, fast kein Eis',
                      'Titan (Saturn): dichte N₂-Atmosphäre',
                      'Titan: Seen & Regen aus flüssigem Methan',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Klicke die vier Bauteile eines Kometen in Sonnennähe durch.',
              diagram: cometCalloutDiagram,
            },
          ],
          example: {
            problem: 'Warum vergrößerte sich der Ablenkungseffekt von **DART** auf Dimorphos über den reinen Impuls der Sonde hinaus um mehr als das Dreifache?',
            steps: [
              'Die 570 kg schwere Sonde traf Dimorphos mit $v \\approx 6{,}1\\,\\text{km/s}$ und übertrug ihren eigenen Impuls $p = m \\cdot v$.',
              'Durch den Hochgeschwindigkeitseinschlag wurden tausende Tonnen Gesteins- und Staubtrümmer (Ejekta) entgegen der Einschlagrichtung ins All geschleudert.',
              'Nach dem Rückstoßprinzip (Impulserhaltung, 3. Newtonsches Gesetz) gab diese Auswurfwolke dem Asteroiden einen gewaltigen zusätzlichen Schub in die entgegengesetzte Richtung!',
              'Ergebnis: Statt der minimal erwarteten ~7 Minuten verkürzte sich die Umlaufzeit um volle `33 Minuten` (Impulsverstärkungsfaktor $\\beta \\approx 3{,}6$).',
            ],
            answer: 'Der Rückstoß der ausgeworfenen Gesteinstrümmer verstärkte den Schub um den Faktor ~3,6 auf `33 Minuten` Bahnverkürzung.',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne die außergewöhnlichen Merkmale dem richtigen Mond des äußeren Sonnensystems zu.',
              groups: ['Europa & Enceladus', 'Titan', 'Io'],
              items: [
                { text: 'Subglazialer Salzwasserozean unter Eiskruste', group: 0 },
                { text: 'Eiswasser-Geysire (Kryovulkanismus) am Südpol', group: 0 },
                { text: 'Dichte Stickstoffatmosphäre wie auf der frühen Erde', group: 1 },
                { text: 'Flüsse und Seen aus flüssigem Methan & Ethan', group: 1 },
                { text: 'Vulkanisch aktivster Himmelskörper des Sonnensystems', group: 2 },
                { text: 'Schwefelgelbe Lavaflächen durch extreme Jupiter-Gezeiten', group: 2 },
              ],
              hints: ['Europa/Enceladus = Wasser-Ozeane, Titan = Atmosphäre + Methanseen, Io = Feuer & Vulkane.'],
            },
            {
              ...makeLabelTask(
                'Beschrifte die vier Hauptbestandteile eines aktiven Kometen in Sonnennähe.',
                cometCalloutDiagram,
                [0, 1, 2, 3],
                ['Der Kern ist der feste Eisbrocken, die Koma seine Gashülle; Ionenschweif = gerade/Sonnenwind, Staubschweif = gekrümmt.'],
                'Kometenkern, Koma, gerader Ionenschweif und leicht gekrümmter Staubschweif prägen jeden hellen Kometen.',
              ),
              afterBite: 1,
              level: 1,
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Wie nennt man einen Gesteinsbrocken aus dem All, der den Eintritt durch die Erdatmosphäre überlebt hat und tatsächlich auf dem Erdboden gefunden wird?',
              answer: {
                type: 'choice',
                value: 'Meteorit',
                options: ['Meteoroid', 'Meteor', 'Meteorit', 'Koma'],
              },
              hints: ['Merksatz: Meteoroid im All, Meteor leuchtet am Himmel, Meteorit liegt im Museum!'],
              steps: ['Im All: Meteoroid → Leuchtspur in der Luft: Meteor → Fundstück am Boden: **Meteorit**.'],
            },
            {
              type: 'estimate',
              afterBite: 2,
              level: 2,
              prompt: 'Vor wie vielen Millionen Jahren schlug der Chicxulub-Asteroid auf der Halbinsel Yucatán ein und besiegelte das Ende der Dinosaurier-Ära?',
              min: 10,
              max: 150,
              step: 2,
              unit: 'Mio. Jahre',
              answer: 66,
              tolerance: 6,
              hints: ['An der Kreide-Paläogen-Grenze — zwischen 60 und 70 Millionen Jahren.'],
              explain: 'Vor genau **66 Millionen Jahren** hinterließ der ~10–15 km große Asteroid eine weltweite Iridium-Schicht und einen rund 180 km großen Krater.',
            },
            {
              type: 'connect',
              level: 3,
              prompt: 'Boss-Check: Verknüpfe jede astrophysikalische Ursache mit der passenden beobachteten Wirkung!',
              nodes: [
                { id: 'gezeiten', label: 'Gezeitenknetung durch Riesenplanet', role: 'Ursache' },
                { id: 'sonnenwind', label: 'Geladener Sonnenwind', role: 'Ursache' },
                { id: 'dart', label: 'Kinetischer DART-Einschlag + Ejekta', role: 'Ursache' },
                { id: 'ozean', label: 'Vulkanismus (Io) & Ozeane (Europa)', role: 'Wirkung' },
                { id: 'ion', label: 'Ionenschweif exakt von der Sonne weg', role: 'Wirkung' },
                { id: 'dimorphos', label: 'Bahnverkürzung von Dimorphos (−33 min)', role: 'Wirkung' },
              ],
              edgeKinds: [{ id: 'verursacht', label: 'erzeugt', tone: 'teal' }],
              expected: [
                { from: 'gezeiten', to: 'ozean', kind: 'verursacht' },
                { from: 'sonnenwind', to: 'ion', kind: 'verursacht' },
                { from: 'dart', to: 'dimorphos', kind: 'verursacht' },
              ],
              hints: ['Jede Ursache links gehört eindeutig zu genau einer Wirkung rechts.'],
              explain: 'Gezeitenheizung treibt Io/Europa an, der Sonnenwind richtet den Ionenschweif aus, und DART + Ejekta verkürzten Dimorphos’ Umlaufbahn.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sast-st1-test', now, {
      kind: 'math',
      topic: 'Stufentest 1: Sonnensystem, Bahnen & Himmelsmechanik',
      intro: '5 kompakte Prüfungsaufgaben über alle vier Lektionen von Stufe 1 — Maßstäbe, Jahreszeiten, Kepler/Newton und Monde & Kometen.',
      tasks: [
        {
          type: 'hotspot',
          level: 1,
          prompt: 'Klicke im Sonnensystem-Modell den größten Planeten an, der mehr als doppelt so massereich ist wie alle anderen Planeten zusammen.',
          diagram: solarSystemPreset,
          targetId: 'jupiter',
          hints: ['Er ist der fünfte Planet von innen — direkt hinter dem Asteroidengürtel.'],
          explain: '**Jupiter** ist der König der Gasriesen und dominiert mit seiner Gravitation den Asteroidengürtel sowie zahlreiche Kometenbahnen.',
        },
        {
          type: 'calc',
          level: 2,
          problem: 'Ein neuentdeckter Asteroid kreist bei einer großen Halbachse von $a = 4\\,\\text{AE}$ um die Sonne. Wie viele Erdjahre dauert ein voller Umlauf nach Keplers 3. Gesetz?',
          answer: { type: 'number', value: '8', tolerance: 0.05 },
          hints: ['Im Sonnensystem gilt $T^2 = a^3$, also $T = \\sqrt{a^3}$.'],
          steps: ['$T = \\sqrt{4^3} = \\sqrt{64} = 8\\,\\text{Jahre}$.'],
        },
        {
          type: 'spotError',
          level: 2,
          prompt: 'Finde den physikalischen Denkfehler in diesem Absatz über Mondphasen und Finsternisse.',
          steps: [
            'Eine Sonnenfinsternis kann ausschließlich zur Neumond-Phase auftreten.',
            'Da die Mondbahn um 5,1° gegen die Ekliptik geneigt ist, zieht der Mond meist ober- oder unterhalb des Schattens vorbei.',
            'Die abnehmende Sichelform des Mondes entsteht dadurch, dass sich der runde Schatten der Erde langsam über die Mondscheibe schiebt.',
          ],
          errorIndex: 2,
          fixes: [
            'Die Sichelform entsteht allein durch unseren Blickwinkel auf die halb beleuchtete Mondkugel — der Erdschatten trifft den Mond nur bei einer Mondfinsternis!',
            'Eine Sonnenfinsternis tritt immer bei Vollmond auf.',
            'Die Mondbahn liegt exakt in derselben Ebene wie die Erdbahn (0° Neigung).',
          ],
          correctFix: 0,
          hints: ['Wodurch entstehen normale Mondphasen im Unterschied zu einer Mondfinsternis?'],
        },
        {
          type: 'classify',
          level: 2,
          prompt: 'Ordne die folgenden Himmelskörper und Phänomene richtig zu.',
          groups: ['Äußere Monde & Kleinkörper', 'Kosmische Maßstäbe', 'Gravitation & Bahnen'],
          items: [
            { text: 'Europa & Enceladus (unterirdische Ozeane)', group: 0 },
            { text: 'Kometen-Ionenschweif (weg von der Sonne)', group: 0 },
            { text: '1 Parsec ≈ 3,26 Lichtjahre', group: 1 },
            { text: '1 AE ≈ 149,6 Mio. km (8,3 Lichtminuten)', group: 1 },
            { text: 'Fluchtgeschwindigkeit Erde: 11,2 km/s', group: 2 },
            { text: 'Perihel-Passage am schnellsten (Flächensatz)', group: 2 },
          ],
          hints: ['Trenne sauber zwischen Objekten (Monde/Kometen), Längeneinheiten und Himmelsmechanik.'],
        },
        {
          type: 'multi',
          level: 3,
          prompt: 'Welche der folgenden Aussagen aus Stufe 1 sind uneingeschränkt **wahr**?',
          options: [
            'Ein Lichtjahr ist eine Längeneinheit und keine Zeitspanne.',
            'Die Erde steht der Sonne Anfang Januar am nächsten — Jahreszeiten entstehen durch die 23,4°-Achsneigung.',
            'Verdoppelt sich der Abstand zwischen zwei Massen, sinkt die Gravitationskraft auf ein Viertel.',
            'Der Saturnmond Titan hat eine dichte Atmosphäre und Seen aus flüssigem Wasser.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4 genau: Woraus bestehen die Seen auf dem $-179\\,^\\circ\\text{C}$ kalten Titan?'],
          explain: 'Aussagen 1–3 sind exakt richtig! Auf Titan sind die Seen aus flüssigem **Methan und Ethan**, nicht aus flüssigem Wasser (Wassereis ist dort steinhart wie Fels).',
        },
      ],
    }),
    project: {
      title: 'Praxisprojekt Stufe 1: Missionsplanung zu einem Ozeanmond',
      brief: 'Du planst die unbemannte Astrobiologie-Mission „Oceanus-1“ zum Jupitermond Europa (Jupiter kreist bei $a = 5{,}2\\,\\text{AE}$). Berechne Bahnperiode, Funkverzögerung, Fluchtgeschwindigkeit-Skalierung und begründe die Zielwahl wissenschaftlich.',
      steps: [
        'Berechne Jupiters Umlaufzeit $T$ um die Sonne mit Keplers 3. Gesetz ($T = \\sqrt{a^3}$) sowie die minimale und maximale Funklaufzeit von der Erde ($1\\,\\text{AE}$) zum Jupiter (Abstand $4{,}2\\,\\text{AE}$ in Opposition bis $6{,}2\\,\\text{AE}$ in Konjunktion, bei $8{,}3\\,\\text{Min/AE}$).',
        'Ein kleiner Lande-Rover soll Proben von Europa ($M \\approx 0{,}008\\,M_\\oplus$, $R \\approx 0{,}245\\,R_\\oplus$) zurück ins All starten: Schätze mit $v_{\\text{fl}} = 11{,}2 \\cdot \\sqrt{M/R}$ die Fluchtgeschwindigkeit von Europa ab und vergleiche sie mit der Erde.',
        'Begründe in 4–5 Sätzen, warum **Europa** (oder alternativ **Enceladus**) für die Suche nach extraterrestrischem Leben aussichtsreicher ist als der trockene Jupitermond **Io** — und nenne die physikalische Wärmequelle.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Kepler-Umlaufzeit Jupiters (~11,86 Jahre) und Funklaufzeiten (~35 bis ~51,5 Minuten)', points: 4 },
        { criterion: 'Korrekte Fluchtgeschwindigkeits-Berechnung für Europa (~2,0 km/s vs. 11,2 km/s Erde)', points: 3 },
        { criterion: 'Physikalisch fundierte Begründung über Gezeitenheizung, flüssigen Salzwasserozean & Kontrast zu Io', points: 3 },
      ],
      solution: `1. **Jupiters Umlaufzeit & Funklaufzeit:**
   - Keplers 3. Gesetz: $T = \\sqrt{5{,}2^3} = \\sqrt{140{,}61} \\approx 11{,}86\\,\\text{Jahre}$.
   - Funklaufzeit Erde–Jupiter: Minimum (Opposition, $4{,}2\\,\\text{AE}$): $4{,}2 \\cdot 8{,}3 \\approx 34{,}9\\,\\text{Minuten}$; Maximum (Konjunktion, $6{,}2\\,\\text{AE}$): $6{,}2 \\cdot 8{,}3 \\approx 51{,}5\\,\\text{Minuten}$. Eine Echtzeit-Steuerung ist ausgeschlossen; die Sonde muss autonom landen.
2. **Fluchtgeschwindigkeit von Europa:**
   - $v_{\\text{fl}} = 11{,}2 \\cdot \\sqrt{\\frac{0{,}008}{0{,}245}} \\approx 11{,}2 \\cdot \\sqrt{0{,}03265} \\approx 11{,}2 \\cdot 0{,}181 \\approx 2{,}02\\,\\text{km/s}$ (nur rund ein Fünftel der irdischen $11{,}2\\,\\text{km/s}$ → ein Proben-Rückstart ist viel einfacher als auf der Erde!).
3. **Astrobiologische Zielwahl:**
   - Sowohl Europa als auch Io werden durch **Gezeitenheizung** (Jupiters gewaltige Gravitation + Bahnresonanz) erwärmt. Auf **Io** ist diese Knetung jedoch so extrem, dass sämtliches Wasser längst entwichen ist und hunderte Schwefel-Vulkane die Oberfläche beherrschen. Auf **Europa** hält dieselbe Gezeitenwärme einen globalen, flüssigen **Salzwasserozean** unter einer schützenden Eiskruste im Kontakt mit einem Gesteinsboden (potenzielle Hydrothermalquellen wie in der irdischen Tiefsee) — ideale Grundzutaten für Leben!`,
    },
  };

  /* ============================================================================
     STUFE 2: LICHT, SPEKTROSKOPIE & TELESKOPE
     ============================================================================ */

  const s2: Stage = {
    id: 'sast-st2',
    name: 'Stufe 2: Licht, Spektroskopie & Teleskope',
    goal: 'Das elektromagnetische Spektrum, atmosphärische Fenster, Schwarzkörperstrahlung (Wien & Stefan-Boltzmann), atomare Spektrallinien, den Doppler-Effekt sowie Teleskopoptik und die kosmische Entfernungsleiter souverän beherrschen.',
    sheet: `# Astronomie & Astrophysik Stufe 2 – Spickzettel

- **Elektromagnetisches Spektrum:**
  - Reihenfolge nach **steigender Frequenz & Photonenenergie** (sinkender Wellenlänge $\\lambda$):
    **Radio → Mikrowelle → Infrarot (IR) → Sichtbar ($380\\text{–}750\\,\\text{nm}$) → UV → Röntgen → Gamma**.
  - Grundgleichungen: **$c = \\lambda \\cdot f$** ($c \\approx 3 \\cdot 10^8\\,\\text{m/s}$) und **$E = h \\cdot f = \\frac{h c}{\\lambda}$** (kürzere Wellenlänge = höhere Energie!).
  - **Atmosphärische Fenster:** Sichtbares Licht & Radiowellen erreichen den Erdboden; UV, Röntgen, Gamma und weite IR-Bereiche werden blockiert → **Weltraumteleskope**!
  - **JWST im Infrarot:** Durchdringt kosmischen Staub und sieht extrem rotverschobenes Licht der allerersten Galaxien.
- **Schwarzkörperstrahlung:**
  - **Wiensches Verschiebungsgesetz:** $\\lambda_{\\max} \\cdot T = 2{,}898 \\cdot 10^{-3}\\,\\text{m}\\cdot\\text{K} = 2.898.000\\,\\text{nm}\\cdot\\text{K}$.
    - Heißere Sterne strahlen **kurzwelliger (blauer)**, kühlere Sterne **langwelliger (roter)**! Sonne ($5.800\\,\\text{K}$) → $\\lambda_{\\max} \\approx 500\\,\\text{nm}$.
  - **Stefan-Boltzmann-Gesetz:** **$L = 4\\pi R^2 \\sigma T^4$** · relativ zur Sonne: $\\frac{L}{L_\\odot} = \\left(\\frac{R}{R_\\odot}\\right)^2 \\cdot \\left(\\frac{T}{5800\\,\\text{K}}\\right)^4$.
    - Doppelte Temperatur → **$2^4 = 16$-fache** Leuchtkraft!
- **Spektroskopie & Doppler-Effekt:**
  - **Kirchhoffs Spektren:** Heißer dichter Körper → **Kontinuum**; heißes dünnes Gas → **Emissionslinien**; kühles Gas vor Kontinuum → **Absorptionslinien** (Fraunhofer-Linien = chemischer Barcode jedes Elements!).
  - **Doppler-Effekt ($v \\ll c$):** **$z = \\frac{\\Delta \\lambda}{\\lambda_0} = \\frac{\\lambda_{\\text{beob}} - \\lambda_0}{\\lambda_0} \\approx \\frac{v}{c}$**.
    - $\\Delta \\lambda > 0$ (**Rotverschiebung**): Objekt entfernt sich · $\\Delta \\lambda < 0$ (**Blauverschiebung**): Objekt nähert sich.
- **Teleskope & Entfernungsleiter:**
  - **Reflektor (Spiegel)** schlägt **Refraktor (Linse)** bei Großteleskopen: kein Farbfehler (chromatische Aberration), von hinten stützbar, viel größere Öffnung $D$.
  - **Öffnung $D$ zählt:** Lichtsammelfläche $\\propto D^2$; Beugungsgrenze **$\\theta \\approx 1{,}22 \\frac{\\lambda}{D}$** (größeres $D$ = schärferes Bild!).
  - **Parallaxe:** **$d_{\\text{pc}} = \\frac{1}{p''}$** (z. B. $p = 0{,}5'' \\implies d = 2\\,\\text{pc} \\approx 6{,}5\\,\\text{Lj}$).
  - **Standardkerzen:** **Cepheiden** (Perioden-Leuchtkraft-Beziehung) & **Typ-Ia-Supernovae** + Abstandsgesetz $F = \\frac{L}{4\\pi d^2}$.`,
    lessons: [
      /* ---------- Lektion 5 ---------- */
      {
        id: 'sast-l5',
        title: 'Das elektromagnetische Spektrum',
        goal: 'Alle Bereiche des elektromagnetischen Spektrums über Wellenlänge, Frequenz und Photonenenergie einordnen, atmosphärische Fenster verstehen und begründen, warum JWST im Infrarot beobachtet.',
        set: makeSet('sast-l5-set', now, {
          kind: 'math',
          topic: 'Elektromagnetisches Spektrum & Atmosphärische Fenster',
          intro: 'Unsere Augen sehen weniger als ein Milliardstel des elektromagnetischen Spektrums — der Rest des Kosmos leuchtet im Unsichtbaren, von Radiowellen bis zu Gammastrahlen!',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Multi-Wellenlängen-Observatorium',
            role: 'Beobachtungs-Astronom',
            setting: 'Du entscheidest über Millionenbudgets: Welche Himmelsphänomene beobachten wir günstig vom Berggipfel aus — und für welche müssen wir ein Weltraumteleskop starten?',
            goal: 'Spektralbereiche, $c = \\lambda f$, atmosphärische Fenster und die Infrarot-Stärke von JWST meistern.',
          },
          glossary: [
            { term: 'Wellenlänge λ', def: 'Abstand zwischen zwei benachbarten Wellenbergen; kurzes λ bedeutet hohe Frequenz und hohe Photonenenergie.' },
            { term: 'Photonenenergie E', def: 'Energie eines einzelnen Lichtquants: E = h · f = h · c / λ (proportional zur Frequenz f).' },
            { term: 'Atmosphärisches Fenster', def: 'Wellenlängenbereich (vor allem Sichtbar & Radio), in dem die Erdatmosphäre für kosmische Strahlung transparent ist.' },
            { term: 'James-Webb-Teleskop (JWST)', def: '6,5-m-Infrarot-Weltraumteleskop am Lagrange-Punkt L2 mit 5-lagigem Sonnenschild zur Kühlung auf ~40 K.' },
          ],
          hook: {
            title: 'Erst tippen: Warum schaut das 10-Milliarden-Dollar-Teleskop JWST im Infrarot statt im sichtbaren Licht?',
            text: 'Das berühmte Hubble-Teleskop lieferte fantastische Bilder im sichtbaren Licht. Sein Nachfolger, das **James-Webb-Weltraumteleskop (JWST)**, wurde gezielt für **Infrarotlicht** gebaut. Was ist ein Hauptgrund dafür?',
            analogy: 'Dichter Nebel blockiert blaues Scheinwerferlicht, lässt aber langwelligeres rotes und infrarotes Licht viel besser hindurch.',
            check: {
              type: 'choice',
              q: 'Welchen entscheidenden Vorteil bietet Infrarotlicht dem JWST?',
              options: [
                'Infrarotlicht durchdringt kosmische Staubwolken und fängt extrem rotverschobenes Licht der ersten Galaxien auf',
                'Infrarotlicht bewegt sich im All schneller als sichtbares Licht',
                'Infrarotlicht ist energiereicher als Gammastrahlung',
              ],
              correct: 0,
              why: 'Genau! Langes Infrarotlicht gleitet an winzigen Staubkörnern vorbei (wir sehen *in* Sternentstehungs-Kokons hinein!) und empfängt das durch die Expansion des Alls ins Infrarote gestreckte Licht der allerersten Galaxien.',
            },
          },
          bites: [
            {
              title: 'Von Radio bis Gamma: $c = \\lambda \\cdot f$ & $E = h \\cdot f$',
              text: 'Licht, Radiowellen, Mikrowellen, Infrarot, UV, Röntgen und Gammastrahlung sind alle **dasselbe physikalische Phänomen**: elektromagnetische Wellen, die im Vakuum exakt mit **$c \\approx 300.000\\,\\text{km/s} = 3 \\cdot 10^8\\,\\text{m/s}$** reisen. Sie unterscheiden sich nur in ihrer **Wellenlänge $\\lambda$** und **Frequenz $f$**, verknüpft durch **$c = \\lambda \\cdot f$**. Jedes Lichtteilchen (Photon) trägt die Energie **$E = h \\cdot f = \\frac{h c}{\\lambda}$**: Je **kürzer** die Wellenlänge, desto **höher** Frequenz und Energie! Unser Auge erkennt nur das winzige Band von **$380\\,\\text{nm}$ (Violett) bis $750\\,\\text{nm}$ (Rot)**.',
              analogy: 'Ein langes Seil langsam geschüttelt (Radiowelle) braucht kaum Energie; blitzschnelle, enge Wellen (Gammastrahlung) erfordern gewaltige Energie.',
              takeaway: '$c = \\lambda \\cdot f$ und $E = h \\cdot f$: Kürzere Wellenlänge = höhere Frequenz = energiereichere Photonen.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche dieser Strahlungsarten hat die **höchste Photonenenergie**?',
                options: ['Radiowellen', 'Infrarotstrahlung', 'Röntgenstrahlung'],
                correct: 2,
                why: 'Röntgenstrahlung hat winzige Wellenlängen ($\\sim 0{,}01\\text{–}10\\,\\text{nm}$) und daher extrem hohe Frequenzen und Photonenenergien!',
              },
            },
            {
              title: 'Atmosphärische Fenster: Warum wir ins All fliegen müssen',
              text: 'Die Erdatmosphäre schützt unser Leben — blockiert aber für Astronom:innen den Großteil des Himmels! Nur durch zwei breite **atmosphärische Fenster** dringt Strahlung zuverlässig bis zum Boden: das **optische Fenster** (sichtbares Licht + nahes IR/UV) und das **Radiofenster** (ca. $1\\,\\text{cm}$ bis $10\\,\\text{m}$). **UV-Strahlung** schluckt die Ozonschicht, **Röntgen- und Gammastrahlen** werden in der Hochatmosphäre absorbiert, und **mittleres/fernes Infrarot** blockieren Wasserdampf und $\\text{CO}_2$. Deshalb schweben Röntgen- (Chandra, XMM-Newton), Gamma- (Fermi) und Infrarot-Teleskope (JWST) im Weltraum!',
              analogy: 'Die Atmosphäre ist wie ein getöntes Glasdach, das nur zwei schmale Streifen klar lässt — für den vollen Überblick muss man aufs Dach steigen.',
              takeaway: 'Vom Boden gehen vor allem Sichtbares Licht und Radio; für UV, Röntgen, Gamma und tiefes Infrarot braucht es Weltraumteleskope.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Radioteleskope können auch tagsüber und bei geschlossener Wolkendecke von der Erdoberfläche aus beobachten.',
                answer: true,
                why: 'Ja! Zentimeter- bis Meterwellen durchdringen Wolken und Tageslicht-Streuung problemlos durch das breite Radiofenster.',
              },
            },
            {
              title: 'Warum JWST im Infrarot schaut — und eiskalt bleiben muss',
              text: 'Das **James-Webb-Weltraumteleskop (JWST)** beobachtet mit seinem vergoldeten $6{,}5\\,\\text{m}$-Spiegel im nahen und mittleren Infrarot ($0{,}6\\text{–}28\\,\\mu\\text{m}$). Zwei Gründe machen Infrarot zur Superkraft: (1) **Staubdurchdringung:** Dichte Gas- und Staubnebel verschlucken sichtbares Licht, lassen langwelliges IR aber durch — wir blicken direkt auf neugeborene Sterne! (2) **Kosmologische Rotverschiebung:** Das UV- und sichtbare Licht der allerersten Galaxien vor $> 13\\,\\text{Mrd. Jahren}$ wurde durch die Expansion des Raums ins Infrarote gedehnt. Damit das Teleskop sich nicht selbst durch eigene Wärmestrahlung blendet, schirmt ein tennisplatzgroßer **5-lagiger Sonnenschild** es am Lagrange-Punkt **L2** auf eisige **$-233\\,^\\circ\\text{C}$ ($\\sim 40\\,\\text{K}$)** ab!',
              analogy: 'Mit einem warmen Infrarot-Teleskop den Himmel zu beobachten wäre so, als würdest du bei voller Innenbeleuchtung nachts durch eine Glasscheibe Sterne suchen.',
              takeaway: 'JWST nutzt Infrarot gegen Staub und für extrem rotverschobene Früh-Galaxien — und braucht extreme Kühlung am Punkt L2.',
              check: {
                type: 'choice',
                q: 'Warum braucht das JWST einen riesigen 5-lagigen Sonnenschild?',
                options: [
                  'Um als Sonnensegel zum Mars zu fliegen',
                  'Um das Teleskop auf ~40 K zu kühlen, damit es sich nicht durch eigene Infrarot-Wärmestrahlung selbst blendet',
                  'Um sichtbares Licht in Röntgenstrahlung umzuwandeln',
                ],
                correct: 1,
                why: 'Jeder warme Körper strahlt selbst im Infrarot! Nur extrem kalt ($\\sim 40\\,\\text{K}$, MIRI sogar $6{,}7\\,\\text{K}$) bleibt der Hintergrund dunkel genug für schwächste Galaxien.',
              },
            },
          ],
          figures: [
            {
              caption: 'Optische Elemente bündeln Licht im Brennpunkt — im Teleskop sammelt ein Spiegel oder eine Linse Photonen auf dem Detektor.',
              diagram: opticsPreset,
            },
            {
              caption: 'Kurze Wellenlängen schwingen schneller und tragen mehr Energie pro Photon als lange Wellen.',
              diagram: {
                type: 'wave',
                title: 'Kurzwelliges vs. langwelliges Licht',
                x: 'Ort / Ausbreitung',
                y: 'Elektrisches Feld',
                waves: [
                  { label: 'Langwellig (Rot / IR) — energieärmer', freq: 1.2, amp: 0.8 },
                  { label: 'Kurzwellig (Blau / UV) — energiereicher', freq: 3.4, amp: 0.7 },
                ],
                showLength: true,
                showAmp: false,
              },
            },
          ],
          example: {
            problem: 'Wasserstoff-Wolken in der Milchstraße senden die berühmte **21-cm-Radiolinie** ($\\lambda = 0{,}21\\,\\text{m}$) aus. Berechne ihre Frequenz $f$ in Megahertz (MHz)!',
            steps: [
              'Grundgleichung $c = \\lambda \\cdot f$ nach $f$ umstellen: $f = \\frac{c}{\\lambda}$.',
              'Werte einsetzen ($c = 3{,}0 \\cdot 10^8\\,\\text{m/s}$, $\\lambda = 0{,}21\\,\\text{m}$): $f = \\frac{3{,}0 \\cdot 10^8}{0{,}21} \\approx 1{,}429 \\cdot 10^9\\,\\text{Hz}$.',
              'In Megahertz ($1\\,\\text{MHz} = 10^6\\,\\text{Hz}$): $f \\approx 1.429\\,\\text{MHz}$ (exakt $1.420{,}4\\,\\text{MHz}$ bei $\\lambda = 21{,}1\\,\\text{cm}$!).',
            ],
            answer: 'Die 21-cm-Wasserstofflinie liegt bei rund `1.420 MHz` — mitten im irdischen Radiofenster!',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Sortiere die sieben Bereiche des elektromagnetischen Spektrums von der **niedrigsten** zur **höchsten Photonenenergie** (längste → kürzeste Wellenlänge).',
              items: [
                'Radiowellen',
                'Mikrowellen',
                'Infrarotstrahlung (IR)',
                'Sichtbares Licht (380–750 nm)',
                'Ultraviolettstrahlung (UV)',
                'Röntgenstrahlung',
                'Gammastrahlung',
              ],
              hints: ['Beginne bei den langen Radio- und Mikrowellen, gehe durch Sichtbar und ende bei Röntgen und Gamma.'],
              explain: 'Je weiter rechts in dieser Reihe, desto kürzer $\\lambda$, desto höher Frequenz $f$ und Photonenenergie $E = h f$!',
            },
            {
              type: 'hotspot',
              afterBite: 1,
              level: 1,
              prompt: 'Klicke in der Optik-Grafik die Stelle an, an der parallele Lichtstrahlen nach der Bündelung zusammenlaufen (hier sitzt im Teleskop der Sensor).',
              diagram: opticsPreset,
              targetId: 'brennpunkt',
              hints: ['Suche den Punkt $F$ rechts hinter der Linse, in dem sich die Strahlen schneiden.'],
              explain: 'Im **Brennpunkt (F)** treffen alle parallelen Strahlen eines fernen Sterns zusammen und bilden ein scharfes Bild.',
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 2,
              problem: 'Ein Radioteleskop empfängt kosmische Radiowellen der Frequenz $f = 150\\,\\text{MHz}$ ($1{,}5 \\cdot 10^8\\,\\text{Hz}$). Wie groß ist ihre Wellenlänge $\\lambda$ in Metern ($c = 3{,}0 \\cdot 10^8\\,\\text{m/s}$)?',
              answer: { type: 'number', value: '2', tolerance: 0.05 },
              hints: ['Stelle $c = \\lambda \\cdot f$ nach $\\lambda = c / f$ um.'],
              steps: ['$\\lambda = \\frac{3{,}0 \\cdot 10^8\\,\\text{m/s}}{1{,}5 \\cdot 10^8\\,\\text{Hz}} = 2\\,\\text{m}$.'],
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Entscheide anhand der atmosphärischen Fenster: Wo lässt sich die jeweilige Strahlung sinnvoll beobachten?',
              groups: ['Von der Erdoberfläche möglich', 'Weltraumteleskop zwingend nötig'],
              items: [
                { text: 'Sichtbares Sternenlicht (380–750 nm)', group: 0 },
                { text: '21-cm-Radiostrahlung aus der Milchstraße', group: 0 },
                { text: 'Röntgenstrahlung von Schwarzen Löchern', group: 1 },
                { text: 'Gammastrahlenblitze (Gamma-Ray Bursts)', group: 1 },
                { text: 'Ferne UV-Strahlung heißer O-Sterne', group: 1 },
                { text: 'Mittleres & fernes Infrarot (z. B. 20 µm)', group: 1 },
              ],
              hints: ['Nur das optische Fenster und das Radiofenster sind am Erdboden weit offen!'],
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über das James-Webb-Weltraumteleskop (JWST) und Infrarot-Astronomie treffen zu?',
              options: [
                'Infrarotlicht durchdringt kosmische Staubwolken deutlich besser als sichtbares Licht.',
                'Durch die Expansion des Universums erreicht uns das Licht sehr früher Galaxien stark ins Infrarote verschoben.',
                'JWST muss extrem kalt (~40 K) gehalten werden, weil warme Bauteile sonst selbst im Infraroten leuchten.',
                'Infrarot-Photonen tragen mehr Energie pro Photon als Röntgen-Photonen.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Ist Infrarot lang- oder kurzwelliger als Röntgenstrahlung?'],
              explain: 'Aussagen 1–3 sind die drei Kernpfeiler von JWST! Infrarot ist viel langwelliger und energieärmer als Röntgenstrahlung.',
            },
          ],
        }),
      },

      /* ---------- Lektion 6 ---------- */
      {
        id: 'sast-l6',
        title: 'Schwarzkörperstrahlung & Temperatur',
        goal: 'Mit dem Wienschen Verschiebungsgesetz aus Sternfarben Temperaturen bestimmen und mit dem Stefan-Boltzmann-Gesetz L = 4πR²σT⁴ die Leuchtkraft aus Radius und Temperatur berechnen.',
        set: makeSet('sast-l6-set', now, {
          kind: 'math',
          topic: 'Wiensches Gesetz & Stefan-Boltzmann-Gesetz',
          intro: 'Wir haben noch nie ein Thermometer in einen Stern gesteckt — und kennen trotzdem seine Oberflächentemperatur auf wenige Grad genau. Wie verrät uns schlichte Farbe die Hitze eines Sterns?',
          style: 'discovery',
          format: 'deepdive',
          mission: {
            title: 'Das kosmische Fern-Thermometer',
            role: 'Stellar-Astrophysiker',
            setting: 'Im Sternbild Orion leuchten zwei berühmte Nachbarn: der feuerrote Überriese Beteigeuze und der eisblaue Rigel. Du sollst beide ohne Besuch vermessen — allein über ihr Licht!',
            goal: 'Wiensches Gesetz und Stefan-Boltzmann-Gesetz in Formeln und interaktiven Regler-Missionen sicher anwenden.',
          },
          glossary: [
            { term: 'Schwarzkörper', def: 'Idealisierter Strahler, der alle Strahlung absorbiert und ein kontinuierliches Spektrum aussendet, das nur von seiner Temperatur T abhängt.' },
            { term: 'Wiensches Verschiebungsgesetz', def: 'λ_max · T = 2,898 × 10⁻³ m·K — je heißer ein Körper, desto kürzer (blauer) die Wellenlänge seines Strahlungsmaximums.' },
            { term: 'Stefan-Boltzmann-Gesetz', def: 'Gesamtleuchtkraft eines Sterns: L = 4πR²σT⁴ — wächst mit dem Quadrat des Radius und der 4. Potenz der Temperatur!' },
            { term: 'Leuchtkraft L', def: 'Gesamte pro Sekunde abgestrahlte Energie eines Sterns (in Watt oder Sonnenleuchtkräften L☉).' },
          ],
          hook: {
            title: 'Erst tippen: Welcher Stern im Orion ist viel heißer — der rote Beteigeuze oder der blaue Rigel?',
            text: 'Am Wasserhahn bedeutet Rot „heiß“ und Blau „kalt“. Gilt das auch am Nachthimmel für die Sterne **Beteigeuze (rot)** und **Rigel (bläulich-weiß)**?',
            analogy: 'Schau in eine Gasflamme oder Schmiedeglut: Schwach erhitzt glüht Eisen dunkelrot, heißer wird es gelb-weiß, und die heißeste Zone einer Bunsenbrenner-Flamme leuchtet **blau**!',
            check: {
              type: 'choice',
              q: 'Welcher Stern hat die deutlich höhere Oberflächentemperatur?',
              options: [
                'Beteigeuze (rot) — weil Rot für Hitze steht',
                'Rigel (blau-weiß) — ca. 12.000 K gegenüber nur ca. 3.500 K bei Beteigeuze',
                'Beide sind gleich heiß; die Farbe hängt nur vom Abstand ab',
              ],
              correct: 1,
              why: 'Genau umgekehrt zum Wasserhahn! **Blaue Sterne sind viel heißer als rote Sterne**, weil heißere Oberflächen energiereichere, kurzwelligere Photonen aussenden.',
            },
          },
          bites: [
            {
              title: 'Schwarzkörper & Wiensches Verschiebungsgesetz',
              text: 'Sterne strahlen in sehr guter Näherung wie ideale **Schwarzkörper** (beschrieben durch die **Planck-Kurve**). Die Wellenlänge $\\lambda_{\\max}$, bei der ein Stern am intensivsten leuchtet, hängt **ausschließlich** von seiner absoluten Temperatur $T$ (in Kelvin) ab — **Wiensches Verschiebungsgesetz**: **$\\lambda_{\\max} = \\frac{2{,}898 \\cdot 10^{-3}\\,\\text{m}\\cdot\\text{K}}{T} = \\frac{2.898.000\\,\\text{nm}\\cdot\\text{K}}{T}$**. Für unsere Sonne ($T \\approx 5.800\\,\\text{K}$) ergibt das $\\lambda_{\\max} \\approx 500\\,\\text{nm}$ — mitten im sichtbaren Licht (kein Zufall, dass sich unsere Augen genau dafür entwickelt haben!). Ein $3.000\\,\\text{K}$-Stern strahlt dagegen sein Maximum bei $\\sim 966\\,\\text{nm}$ im Infrarot ab und wirkt rot.',
              analogy: 'Je heißer der Ofen, desto weiter wandert der Gipfel der Lichtkurve nach links zu kürzeren (blaueren) Wellenlängen.',
              takeaway: '$\\lambda_{\\max} \\cdot T = 2{,}898\\,\\text{mm}\\cdot\\text{K}$: Verdopple die Temperatur → halbiere die Peak-Wellenlänge (blau = heiß, rot = kühl)!',
              contrast: {
                myth: 'Die Sonne ist ein gelber Stern, weil ihr Strahlungsmaximum im Gelben liegt.',
                reality: 'Ihr Maximum liegt bei ~500 nm (grün-blau) — da sie aber **alle** sichtbaren Farben gleichzeitig intensiv abstrahlt, erscheint Sonnenlicht aus dem All rein **weiß** (erst die Erdatmosphäre streut blaues Licht heraus!).',
                why: 'Ein Schwarzkörper strahlt nie nur eine einzelne Farbe ab, sondern immer ein breites Kontinuum.',
              },
              figure: 0,
              check: {
                type: 'choice',
                q: 'Die Temperatur eines Sterns verdoppelt sich von $5.000\\,\\text{K}$ auf $10.000\\,\\text{K}$. Was passiert mit seinem Strahlungsmaximum $\\lambda_{\\max}$?',
                options: [
                  'Es halbiert sich (verschiebt sich Richtung Blau/UV)',
                  'Es verdoppelt sich (verschiebt sich Richtung Rot/IR)',
                  'Es bleibt unverändert',
                ],
                correct: 0,
                why: 'Da $\\lambda_{\\max} \\propto 1 / T$ gilt, halbiert doppelte Temperatur die Peak-Wellenlänge von $580\\,\\text{nm}$ auf $290\\,\\text{nm}$.',
              },
            },
            {
              title: 'Stefan-Boltzmann-Gesetz: Die gewaltige Macht von $T^4$',
              text: 'Wie viel Energie strahlt ein Stern insgesamt pro Sekunde ins All? Das beantwortet das **Stefan-Boltzmann-Gesetz**: **$L = 4\\pi R^2 \\cdot \\sigma \\cdot T^4$** (mit Sternradius $R$, Oberfläche $4\\pi R^2$ und Stefan-Boltzmann-Konstante $\\sigma = 5{,}67 \\cdot 10^{-8}\\,\\text{W m}^{-2}\\text{K}^{-4}$). Die Temperatur geht in der **vierten Potenz** ein! Verdoppelst du die Temperatur eines gleich großen Sterns, strahlt er nicht doppelt, sondern **$2^4 = 16$-mal** so hell! Relativ zur Sonne ($L_\\odot, R_\\odot, T_\\odot = 5.800\\,\\text{K}$) rechnet man super bequem: **$\\frac{L}{L_\\odot} = \\left(\\frac{R}{R_\\odot}\\right)^2 \\cdot \\left(\\frac{T}{5.800\\,\\text{K}}\\right)^4$**.',
              analogy: 'Stell dir zwei Kaminöfen vor: Ein doppelt so heißer Ofen heizt pro Quadratmeter 16-mal stärker — aber ein 100-mal größerer, nur lauwarmer Ofen kann insgesamt trotzdem noch viel mehr Wärme abgeben!',
              takeaway: '$L = 4\\pi R^2 \\sigma T^4$: Doppelte Temperatur → 16-fache Leuchtkraft; doppelter Radius → 4-fache Leuchtkraft.',
              pitfall: 'In beiden Gesetzen (Wien und Stefan-Boltzmann) **muss** die Temperatur immer in **Kelvin (K)** eingesetzt werden, niemals in Grad Celsius!',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Zwei Sterne haben dieselbe Temperatur, aber Stern B hat den **3-fachen Radius** von Stern A. Wie viel leuchtkräftiger ist Stern B?',
                options: ['3-mal so hell', '9-mal so hell', '81-mal so hell'],
                correct: 1,
                why: 'Die Oberfläche wächst mit $R^2$: Bei $3$-fachem Radius steigt die Leuchtkraft auf $3^2 = 9$-fache Helligkeit!',
              },
            },
            {
              title: 'Rote Riesen vs. Weiße Zwerge: Die zwei Wege zu hoher oder geringer Leuchtkraft',
              text: 'Mit $L = 4\\pi R^2 \\sigma T^4$ löst sich ein berühmtes Rätsel sofort auf: **Beteigeuze** ist mit $\\sim 3.500\\,\\text{K}$ viel kühler als die Sonne — und trotzdem **100.000-mal leuchtkräftiger**! Wie geht das? Sein Radius ist rund **700-mal größer** als der Sonnenradius ($R^2 \\approx 490.000$ macht die geringere Temperatur mehr als wett!). Umgekehrt ist ein **Weißer Zwerg** (z. B. Sirius B) mit $25.000\\,\\text{K}$ extrem heiß — aber weil er nur erdgroß ($R \\approx 0{,}01\\,R_\\odot$) ist, leuchtet er trotzdem extrem schwach! Kennst du $L$ und $T$ eines Sterns, kannst du über Stefan-Boltzmann sogar seinen **Radius $R$** berechnen, ohne ihn je aufzulösen.',
              analogy: 'Ein glühender Stecknadelkopf (Weißer Zwerg) ist viel heißer als ein riesiges Lagerfeuer (Roter Riese), erhellt den Wald aber kaum.',
              takeaway: 'Kühl + riesig = Roter Riese (extrem hell); heiß + winzig = Weißer Zwerg (sehr lichtschwach).',
              check: {
                type: 'tf',
                statement: 'Aus Leuchtkraft $L$ und Temperatur $T$ lässt sich über $L = 4\\pi R^2 \\sigma T^4$ der physikalische Radius $R$ selbst weit entfernter Sterne bestimmen.',
                answer: true,
                why: 'Ja! Genau so wissen wir, dass Rote Überriesen hunderte Sonnenradien groß sind, obwohl sie im Teleskop meist nur wie Lichtpunkte aussehen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wiensches Verschiebungsgesetz: Je höher die Temperatur T (in 1.000 K), desto kürzer die Peak-Wellenlänge λ_max.',
              diagram: {
                type: 'plot',
                title: 'Wiensches Gesetz: λ_max (nm) gegen Temperatur T (kK)',
                x: { label: 'Temperatur T (in 1.000 K)', min: 2.5, max: 12 },
                y: { label: 'λ_max (nm)', min: 0, max: 1200 },
                functions: [{ label: 'λ_max = 2898 / T_kK', expr: '2898 / x' }],
                points: [
                  { x: 3.5, label: 'Beteigeuze (3.500 K → IR)' },
                  { x: 5.8, label: 'Sonne (5.800 K → 500 nm)' },
                  { x: 9.9, label: 'Sirius (9.900 K → UV/Blau)' },
                ],
              },
            },
            {
              caption: 'Typische Sternfarben, Oberflächentemperaturen und Strahlungsmaxima realer Sterne.',
              diagram: {
                type: 'table',
                title: 'Temperatur & Farbe realer Sterne',
                headers: ['Stern', 'Farbe', 'Temperatur T', 'Peak λ_max'],
                rows: [
                  ['Beteigeuze', 'Rot-Orange', '~3.500 K', '~828 nm (nahes IR)'],
                  ['Sonne', 'Weiß (G2)', '~5.800 K', '~500 nm (Sichtbar)'],
                  ['Sirius A', 'Bläulich-Weiß', '~9.900 K', '~293 nm (UV)'],
                  ['Spica / O-Stern', 'Tiefblau', '~25.000 K', '~116 nm (fernes UV)'],
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Stern hat denselben Radius wie die Sonne ($R = 1\\,R_\\odot$), aber die **doppelte Oberflächentemperatur** ($T = 11.600\\,\\text{K}$). Berechne sein Strahlungsmaximum $\\lambda_{\\max}$ und seine Leuchtkraft $L$ in Sonnenleuchtkräften $L_\\odot$.',
            steps: [
              'Wiensches Gesetz: $\\lambda_{\\max} = \\frac{2.898.000\\,\\text{nm}\\cdot\\text{K}}{11.600\\,\\text{K}} \\approx 250\\,\\text{nm}$ (UV-Bereich → der Stern leuchtet grell blau-weiß!).',
              'Stefan-Boltzmann relativ zur Sonne: $\\frac{L}{L_\\odot} = \\left(\\frac{R}{R_\\odot}\\right)^2 \\cdot \\left(\\frac{T}{T_\\odot}\\right)^4$.',
              'Einsetzen ($R/R_\\odot = 1$, $T/T_\\odot = 11.600 / 5.800 = 2$): $\\frac{L}{L_\\odot} = 1^2 \\cdot 2^4 = 16$.',
            ],
            answer: '$\\lambda_{\\max} \\approx 250\\,\\text{nm}$ und Leuchtkraft `16 L☉` (16-mal so hell wie die Sonne!).',
          },
          labs: [
            {
              type: 'formula',
              title: 'Stefan-Boltzmann-Labor: L / L☉ = R² · (T / 5800)⁴',
              expr: '(R^2) * ((T / 5800)^4)',
              vars: [
                { name: 'R', label: 'Radius R', min: 0.5, max: 5, step: 0.5, value: 1, unit: 'R☉' },
                { name: 'T', label: 'Temperatur T', min: 2900, max: 11600, step: 290, value: 5800, unit: 'K' },
              ],
              plot: 'T',
              result: { label: 'Leuchtkraft L', unit: 'L☉' },
              ask: 'Verdopple zuerst R auf 2 R☉ (→ 4 L☉) und dann T auf 11.600 K bei R = 1 (→ 16 L☉) — vergleiche den T⁴-Effekt!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'tune',
              afterBite: 0,
              level: 1,
              prompt: 'Slider-Mission (Wiensches Gesetz): Stelle die Oberflächentemperatur $T$ des Sterns so ein, dass sein Strahlungsmaximum exakt im sichtbaren **Blau-Grün** bei $\\lambda_{\\max} = 500\\,\\text{nm}$ (wie unsere Sonne!) liegt.',
              expr: '2898000 / T',
              vars: [
                { name: 'T', label: 'Temperatur T', min: 2500, max: 12000, step: 100, init: 3000, unit: 'K' },
              ],
              result: { label: 'Peak λ_max', unit: 'nm' },
              plot: { xVar: 'T', min: 2500, max: 12000 },
              goal: { kind: 'target', value: 500, tolerance: 12, claim: 'Triff λ_max = 500 ± 12 nm' },
              hints: ['Rechne $T = 2.898.000 / 500 \\approx 5.800\\,\\text{K}$.'],
              explain: 'Bei $T = 5.800\\,\\text{K}$ liegt $\\lambda_{\\max} \\approx 499{,}7\\,\\text{nm}$ — genau die Oberflächentemperatur der Sonne!',
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Slider-Mission (Stefan-Boltzmann): Erzeuge einen Stern mit exakt **16 Sonnenleuchtkräften ($L = 16\\,L_\\odot$)** — variiere dazu Radius $R$ und Temperatur $T$!',
              expr: '(R^2) * ((T / 5800)^4)',
              vars: [
                { name: 'R', label: 'Radius R', min: 1, max: 5, step: 0.5, init: 1, unit: 'R☉' },
                { name: 'T', label: 'Temperatur T', min: 2900, max: 11600, step: 290, init: 5800, unit: 'K' },
              ],
              result: { label: 'Leuchtkraft L', unit: 'L☉' },
              plot: { xVar: 'T', min: 2900, max: 11600 },
              goal: { kind: 'target', value: 16, tolerance: 0.8, claim: 'Erreiche L = 16 ± 0,8 L☉' },
              predictFirst: {
                q: 'Wie steigt die Leuchtkraft $L$, wenn man die Temperatur $T$ bei gleichem Radius $R$ verdoppelt?',
                options: ['Auf das 2-Fache', 'Auf das 4-Fache', 'Auf das 16-Fache'],
                correct: 2,
              },
              hints: ['Zwei elegante Lösungen: $R = 1\\,R_\\odot, T = 11.600\\,\\text{K}$ ($2^4 = 16$) ODER $R = 4\\,R_\\odot, T = 5.800\\,\\text{K}$ ($4^2 = 16$)!'],
              explain: 'Beide Wege führen zu $16\\,L_\\odot$: Entweder doppelt so heiß ($2^4$) oder viermal so groß ($4^2$)!',
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 2,
              problem: 'Ein kühler Roter Zwergstern hat eine Oberflächentemperatur von $T = 2.898\\,\\text{K}$. Bei welcher Wellenlänge $\\lambda_{\\max}$ (in Nanometern, $\\text{nm}$) liegt das Maximum seiner Schwarzkörperstrahlung?',
              answer: { type: 'number', value: '1000', tolerance: 15 },
              hints: ['Nutze $\\lambda_{\\max} = 2.898.000\\,\\text{nm}\\cdot\\text{K} / T$.'],
              steps: ['$\\lambda_{\\max} = \\frac{2.898.000}{2.898} = 1.000\\,\\text{nm}$ ($1\\,\\mu\\text{m}$, im nahen Infrarot!).'],
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Entlarve den Fehler in dieser Beobachtungsnotiz zu den beiden hellsten Orion-Sternen.',
              steps: [
                'Beteigeuze schimmert am Nachthimmel deutlich rötlich, Rigel dagegen strahlend bläulich-weiß.',
                'Da Rot eine warme Farbe ist und mehr Energie ausstrahlt als Blau, besitzt Beteigeuze eine viel heißere Oberfläche als Rigel.',
                'Beteigeuze verdankt seine enorme Leuchtkraft stattdessen seinem gigantischen Radius von vielen hundert Sonnenradien.',
              ],
              errorIndex: 1,
              fixes: [
                'Nach dem Wienschen Gesetz sind blaue Sterne viel heißer als rote: Rigel (~12.000 K) ist mehr als dreimal so heiß wie der rote Beteigeuze (~3.500 K)!',
                'Rigel ist ein kleiner Planet, kein Stern.',
                'Alle Sterne im Universum haben exakt dieselbe Oberflächentemperatur von 5.800 K.',
              ],
              correctFix: 0,
              hints: ['Kurzwelliges blaues Licht = hohe Temperatur; langwelliges rotes Licht = niedrige Temperatur!'],
            },
            {
              type: 'calc',
              level: 3,
              problem: 'Boss-Check: Ein Stern hat die **halbe Temperatur** der Sonne ($T = 0{,}5\\,T_\\odot$), aber den **10-fachen Radius** ($R = 10\\,R_\\odot$). Wie viele Sonnenleuchtkräfte ($L_\\odot$) strahlt er ab?',
              answer: { type: 'number', value: '6.25', tolerance: 0.1 },
              hints: ['Rechne $(R/R_\\odot)^2 \\cdot (T/T_\\odot)^4 = 10^2 \\cdot (0{,}5)^4$.'],
              steps: ['$10^2 = 100$ und $(0{,}5)^4 = 1/16 = 0{,}0625 \\implies L = 100 \\cdot 0{,}0625 = 6{,}25\\,L_\\odot$.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 7 ---------- */
      {
        id: 'sast-l7',
        title: 'Spektroskopie & Doppler-Effekt',
        goal: 'Absorptions- und Emissionslinien über Quantensprünge im Atom als chemischen Fingerabdruck deuten und mit dem Doppler-Effekt (Rot-/Blauverschiebung z) Geschwindigkeiten im Kosmos berechnen.',
        set: makeSet('sast-l7-set', now, {
          kind: 'math',
          topic: 'Spektrallinien, Kirchhoffs Regeln & Doppler-Effekt',
          intro: '1835 prophezeite der Philosoph Auguste Comte, Menschen würden nie erfahren, woraus ferne Sterne bestehen. Nur 25 Jahre später knackte die Spektroskopie den kosmischen Barcode!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Kosmische Forensik am Sternlicht',
            role: 'Spektroskopie-Detektiv',
            setting: 'Du erhältst das hochaufgelöste Spektrum eines fernen Sterns: Dunkle Linien verraten Elemente — und alle Linien sind leicht Richtung Rot verschoben.',
            goal: 'Spektrumstypen unterscheiden, Elemente identifizieren und aus der Linienverschiebung $z$ die Radialgeschwindigkeit berechnen.',
          },
          glossary: [
            { term: 'Absorptionslinien', def: 'Dunkle Linien in einem kontinuierlichen Spektrum (Fraunhofer-Linien), weil kühlere Gasatome ganz bestimmte Photonenenergien schlucken.' },
            { term: 'Emissionslinien', def: 'Helle, scharfe Farblinien eines heißen, dünnen Gases (z. B. Orionnebel), wenn angeregte Elektronen auf tiefere Niveaus zurückspringen.' },
            { term: 'Rotverschiebung z', def: 'Relative Wellenlängenänderung z = Δλ / λ₀ = (λ_beob − λ₀) / λ₀; für v ≪ c gilt z ≈ v / c.' },
            { term: 'Radialgeschwindigkeit', def: 'Geschwindigkeitskomponente eines Objekts direkt auf uns zu (Blauverschiebung) oder von uns weg (Rotverschiebung).' },
          ],
          bites: [
            {
              title: 'Quantensprünge im Atom: Der Fingerabdruck der Elemente',
              text: 'In einem Atom können Elektronen nur ganz bestimmte, **quantisierte Energieniveaus** (Schalen) besetzen — niemals dazwischen! Trifft ein Photon mit **exakt** der passenden Energiedifferenz $\\Delta E = h \\cdot f$ ein Elektron, wird es **absorbiert** und hebt das Elektron auf eine höhere Schale. Fällt das Elektron zurück, **emittiert** es ein Photon exakt derselben Wellenlänge! Da jedes chemische Element (Wasserstoff, Helium, Natrium, Eisen …) ein einzigartiges Muster an Energieniveaus hat, erzeugt es einen unverwechselbaren **spektralen Barcode**. So entdeckte man 1868 das Element **Helium** (griech. *Helios* = Sonne) im Sonnenspektrum — 27 Jahre bevor es auf der Erde gefunden wurde!',
              analogy: 'Energieniveaus sind wie die Sprossen einer Leiter: Du kannst nur exakt von Sprosse zu Sprosse springen, nie in der Luft dazwischen stehen.',
              takeaway: 'Jedes Element hat eindeutige Spektrallinien durch quantisierte Elektronensprünge — der chemische Barcode des gesamten Universums!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was geschieht im Atom, wenn eine scharfe **dunkle Absorptionslinie** im Sternspektrum entsteht?',
                options: [
                  'Ein Elektron absorbiert ein Photon genau passender Energie und springt auf ein höheres Energieniveau',
                  'Der Atomkern zerfällt in zwei Elektronen',
                  'Licht wird durch die Gravitation des Sterns vollständig gestoppt',
                ],
                correct: 0,
                why: 'Die kühlere Sternatmosphäre schluckt Photonen exakt jener Wellenlängen, die zu den Quantensprüngen ihrer Elemente passen — diese Farben fehlen im Spektrum!',
              },
            },
            {
              title: 'Kirchhoffs drei Spektrumstypen im Kosmos',
              text: 'Gustav Kirchhoff fasste 1859 zusammen, wann welcher Spektrumstyp entsteht: (1) Ein heißer, dichter Körper (z. B. das Sonneninnere) erzeugt ein lückenloses **kontinuierliches Spektrum** (Regenbogen). (2) Ein heißes, dünnes Gas (z. B. leuchtende Sternentstehungsnebel wie der Orionnebel) zeigt helle **Emissionslinien** auf dunklem Grund. (3) Durchquert kontinuierliches Licht eine kühlere Gasatmosphäre (wie die Photosphäre und Chromosphäre der Sonne), entstehen dunkle **Absorptionslinien** (die berühmten **Fraunhofer-Linien**). Die meisten Sterne zeigen genau dieses Absorptionsspektrum!',
              analogy: 'Ein Emissionsspektrum ist das exakte fotografische Negativ des Absorptionsspektrums desselben Gases — die Linien sitzen an identischen Wellenlängen!',
              takeaway: 'Kontinuum (heiß & dicht), Emission (heißes dünnes Gas), Absorption (kühleres Gas vor heißer Quelle = klassisches Sternspektrum).',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Emissions- und Absorptionslinien desselben chemischen Elements (z. B. Wasserstoff) liegen exakt bei denselben Wellenlängen.',
                answer: true,
                why: 'Ja! Denn beide entstehen durch dieselben Energiedifferenzen $\\Delta E$ zwischen den Schalen des Atoms — einmal beim Aufstieg, einmal beim Abstieg.',
              },
            },
            {
              title: 'Der Doppler-Effekt: Rot- & Blauverschiebung ($z$)',
              text: 'Bewegt sich eine Lichtquelle auf uns zu, werden ihre Lichtwellen gestaucht (kürzere Wellenlänge → **Blauverschiebung**). Entfernt sie sich, werden die Wellen gedehnt (längere Wellenlänge → **Rotverschiebung**). Das dimensionslose Maß dafür ist **$z = \\frac{\\Delta \\lambda}{\\lambda_0} = \\frac{\\lambda_{\\text{beob}} - \\lambda_0}{\\lambda_0}$** (z. B. an der roten Wasserstofflinie $H_\\alpha$). Solange die Geschwindigkeit viel kleiner als die Lichtgeschwindigkeit ist ($v \\ll c$), gilt einfach **$z \\approx \\frac{v}{c}$** bzw. **$v \\approx z \\cdot c$**! Damit messen Astronom:innen, wie schnell Sterne durch die Milchstraße fliegen, ob ein unsichtbarer Exoplanet an seinem Stern „wackelt“ — und wie schnell ferne Galaxien auseinanderdriften!',
              analogy: 'Genau wie die Sirene eines Krankenwagens beim Heranfahren höher (gestaucht = blau) und beim Wegfahren tiefer (gedehnt = rot) klingt!',
              takeaway: '$z = \\Delta\\lambda / \\lambda_0 \\approx v / c$: Positives $z$ = Rotverschiebung (entfernt sich); negatives $z$ = Blauverschiebung (nähert sich).',
              pitfall: 'Der Doppler-Effekt misst nur die **Radialgeschwindigkeit** (entlang unserer Sichtlinie) — eine reine Seitwärtsbewegung quer zum Himmel erzeugt keine klassische Doppler-Verschiebung!',
              check: {
                type: 'choice',
                q: 'Die rote Wasserstofflinie $H_\\alpha$ ($\\lambda_0 = 656{,}3\\,\\text{nm}$) wird bei der Andromeda-Galaxie bei $655{,}6\\,\\text{nm}$ gemessen. Was bedeutet das?',
                options: [
                  'Blauverschiebung: Andromeda bewegt sich auf unsere Milchstraße zu!',
                  'Rotverschiebung: Andromeda entfernt sich rasch von uns',
                  'Andromeda enthält keinen Wasserstoff',
                ],
                correct: 0,
                why: 'Die gemessene Wellenlänge ist kürzer ($\\Delta\\lambda < 0$) → **Blauverschiebung**! Andromeda nähert sich uns mit rund $300\\,\\text{km/s}$ (sonnenbezogen).',
              },
            },
          ],
          figures: [
            {
              caption: 'Klicke das Atommodell an: Sprünge der Elektronen zwischen Schalen erzeugen die scharfen Linien eines Spektrums.',
              diagram: atomPreset,
            },
            {
              caption: 'Die drei Kirchhoffschen Spektrumstypen und wo sie am Himmel auftreten.',
              diagram: {
                type: 'compare',
                title: 'Kirchhoffs drei Spektrumstypen',
                columns: [
                  {
                    title: 'Kontinuum & Absorption',
                    items: [
                      'Kontinuum: heißer, dichter Körper (Regenbogen)',
                      'Absorption: kühles Gas vor Kontinuum',
                      'Dunkle Fraunhofer-Linien',
                      'Typisch für Sonne & fast alle Sterne',
                    ],
                  },
                  {
                    title: 'Emission & Doppler',
                    items: [
                      'Emission: heißes, dünnes Gas',
                      'Helle Farblinien auf dunklem Grund',
                      'Typisch für Orionnebel & Planetarische Nebel',
                      'Linienverschiebung Δλ verrät Bewegung v',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Im Labor liegt eine charakteristische Wasserstofflinie bei $\\lambda_0 = 500{,}0\\,\\text{nm}$. Im Spektrum einer fernen Galaxie messen wir sie bei $\\lambda_{\\text{beob}} = 501{,}5\\,\\text{nm}$. Berechne die Rotverschiebung $z$ und die Fluchtgeschwindigkeit $v$ (mit $c = 300.000\\,\\text{km/s}$).',
            steps: [
              'Wellenlängenverschiebung berechnen: $\\Delta \\lambda = 501{,}5 - 500{,}0 = +1{,}5\\,\\text{nm}$ (positiv → Rotverschiebung!).',
              'Rotverschiebung $z$: $z = \\frac{\\Delta \\lambda}{\\lambda_0} = \\frac{1{,}5\\,\\text{nm}}{500{,}0\\,\\text{nm}} = 0{,}003$.',
              'Geschwindigkeit: $v = z \\cdot c = 0{,}003 \\cdot 300.000\\,\\text{km/s} = 900\\,\\text{km/s}$.',
            ],
            answer: '$z = 0{,}003$ — die Galaxie entfernt sich mit `900 km/s` von uns.',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 0,
              level: 1,
              prompt: 'Klicke im Atommodell die Teilchen in der Hülle an, deren Quantensprünge zwischen Energieniveaus Absorptions- und Emissionslinien erzeugen.',
              diagram: atomPreset,
              targetId: 'elektron',
              hints: ['Nicht der Atomkern, sondern die negativ geladenen Teilchen auf den Schalen springen beim Absorbieren von Licht!'],
              explain: 'Die **Elektronen** nehmen Photonen exakter Energie auf oder geben sie ab, wenn sie zwischen Schalen wechseln.',
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne astronomische Quellen und Merkmale dem passenden Kirchhoffschen Spektrumstyp zu.',
              groups: ['Kontinuierliches Spektrum', 'Absorptionsspektrum', 'Emissionsspektrum'],
              items: [
                { text: 'Lückenloser Regenbogen eines idealen Schwarzkörpers', group: 0 },
                { text: 'Heißes, dichtes Inneres eines Sterns', group: 0 },
                { text: 'Fraunhofer-Linien im Sonnenlicht', group: 1 },
                { text: 'Dunkle Linien durch kühlere Sternatmosphäre', group: 1 },
                { text: 'Leuchtender Gasnebel (z. B. Orionnebel)', group: 2 },
                { text: 'Helle Farblinien auf schwarzem Hintergrund', group: 2 },
              ],
              hints: ['Kontinuum = dicht & heiß, Absorption = dunkle Linien (Sterne), Emission = helle Linien (Gasnebel).'],
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 2,
              problem: 'Eine Spektrallinie mit Laborwellenlänge $\\lambda_0 = 600\\,\\text{nm}$ wird bei einem Stern bei $\\lambda_{\\text{beob}} = 600{,}6\\,\\text{nm}$ gemessen. Wie groß ist die Radialgeschwindigkeit $v$ des Sterns in $\\text{km/s}$ ($c = 300.000\\,\\text{km/s}$)?',
              answer: { type: 'number', value: '300', tolerance: 5 },
              hints: ['Berechne zuerst $z = \\Delta\\lambda / \\lambda_0 = 0{,}6 / 600 = 0{,}001$ und multipliziere mit $c$.'],
              steps: ['$\\Delta\\lambda = 0{,}6\\,\\text{nm} \\implies z = 0{,}6 / 600 = 0{,}001 \\implies v = 0{,}001 \\cdot 300.000 = 300\\,\\text{km/s}$.'],
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Vervollständige die Kernaussagen zur kosmischen Spektroskopie.',
              text: 'Die dunklen Absorptionslinien im Sonnenspektrum heißen {{1}}-Linien und verraten die chemische Zusammensetzung der Sternatmosphäre. Bewegt sich ein Stern auf uns zu, verschieben sich seine Linien zu kürzeren Wellenlängen — man nennt dies {{2}}. Das dimensionslose Verhältnis $\\Delta\\lambda / \\lambda_0$ heißt {{3}} $z$.',
              gaps: [['Fraunhofer'], ['Blauverschiebung'], ['Rotverschiebung', 'Dopplerverschiebung']],
              distractors: ['Kepler', 'Streuung', 'Parallaxe'],
              hints: ['Joseph von Fraunhofer kartierte die Sonnenlinien; Annäherung = Blauverschiebung; $z$ = Rotverschiebung.'],
            },
            {
              type: 'connect',
              level: 3,
              prompt: 'Boss-Check: Verbinde jede spektrale Beobachtung mit der physikalischen Größe, die sie im Stern verrät!',
              nodes: [
                { id: 'muster', label: 'Muster der Absorptionslinien', role: 'Messung' },
                { id: 'shift', label: 'Verschiebung Δλ aller Linien', role: 'Messung' },
                { id: 'peak', label: 'Maximum λ_max des Kontinuums', role: 'Messung' },
                { id: 'chemie', label: 'Chemische Elemente im Stern', role: 'Erkenntnis' },
                { id: 'vel', label: 'Radialgeschwindigkeit (hin / weg)', role: 'Erkenntnis' },
                { id: 'temp', label: 'Oberflächentemperatur (Wien)', role: 'Erkenntnis' },
              ],
              edgeKinds: [{ id: 'verraet', label: 'verrät', tone: 'blue' }],
              expected: [
                { from: 'muster', to: 'chemie', kind: 'verraet' },
                { from: 'shift', to: 'vel', kind: 'verraet' },
                { from: 'peak', to: 'temp', kind: 'verraet' },
              ],
              hints: ['Linienmuster = Chemie, Linienverschiebung = Bewegung (Doppler), Peak-Wellenlänge = Temperatur (Wien).'],
              explain: 'In einem einzigen Sternspektrum stecken Chemie, Bewegung und Temperatur gleichzeitig — das mächtigste Werkzeug der Astrophysik!',
            },
          ],
        }),
      },

      /* ---------- Lektion 8 ---------- */
      {
        id: 'sast-l8',
        title: 'Teleskope & Entfernungsleiter',
        goal: 'Linsen- und Spiegelteleskope vergleichen, Lichtsammelfläche und Beugungsauflösung aus der Öffnung D berechnen und die kosmische Entfernungsleiter (Parallaxe, Cepheiden, Standardkerzen) sicher anwenden.',
        set: makeSet('sast-l8-set', now, {
          kind: 'math',
          topic: 'Teleskopoptik, Parallaxe & Kosmische Entfernungsleiter',
          intro: 'Ein Amateur-Teleskop wirbt mit „600-facher Vergrößerung“ — Profis lachen darüber und fragen nur nach einer einzigen Zahl: der Öffnung $D$! Und wie misst man Millionen Lichtjahre ins All?',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Optik & Distanzmessung im tiefen All',
            role: 'Teleskop-Ingenieur',
            setting: 'Du vergleichst Teleskop-Designs für eine neue Sternwarte und vermisst anschließend mit Parallaxe und Standardkerzen die Distanz zu einem fernen Sternhaufen.',
            goal: 'Refraktor vs. Reflektor, Beugungsgrenze, Parallaxe ($d = 1/p$) und Cepheiden sicher anwenden.',
          },
          glossary: [
            { term: 'Öffnung (Apertur) D', def: 'Durchmesser der Hauptlinse oder des Hauptspiegels — bestimmt Lichtsammelfläche (∝ D²) und maximale Bildschärfe.' },
            { term: 'Auflösungsvermögen θ', def: 'Kleinster noch trennbarer Winkelabstand (Beugungsgrenze): θ ≈ 1,22 · λ / D (in Radiant).' },
            { term: 'Trigonometrische Parallaxe p', def: 'Scheinbare jährliche Verschiebung eines nahen Sterns vor dem Hintergrund durch die Erdbahn: d (in pc) = 1 / p (in Bogensekunden).' },
            { term: 'Standardkerze', def: 'Himmelsobjekt mit bekannter wahrer Leuchtkraft L (z. B. Cepheiden, Typ-Ia-Supernovae) zur Entfernungsbestimmung über die gemessene Helligkeit.' },
          ],
          bites: [
            {
              title: 'Linsen- vs. Spiegelteleskop & warum Öffnung $D$ alles schlägt',
              text: 'Ein **Linsenteleskop (Refraktor)** bricht Licht durch Glaslinsen — doch verschiedene Farben werden leicht unterschiedlich stark gebrochen (**chromatische Aberration / Farbfehler**), und riesige Linsen (über ~1 m) verformen sich unter ihrem eigenen Gewicht! Deshalb sind **alle Großteleskope der Welt** (VLT, ELT, Hubble, JWST) **Spiegelteleskope (Reflektoren)**: Spiegel reflektieren alle Farben identisch und lassen sich von hinten stabil abstützen. Entscheidend ist nicht die Vergrößerung, sondern die **Öffnung $D$**: (1) Die **Lichtsammelfläche** wächst quadratisch ($A \\propto D^2$ — doppelter Durchmesser sammelt **4-mal** so viel Licht!). (2) Das **Auflösungsvermögen (Beugungsgrenze)** verbessert sich nach **$\\theta \\approx 1{,}22 \\cdot \\frac{\\lambda}{D}$** (in Bogensekunden: $\\theta″ \\approx 0{,}252 \\cdot \\frac{\\lambda_{\\mu\\text{m}}}{D_{\\text{m}}}$): Größeres $D$ und kürzeres $\\lambda$ liefern schärfere Bilder!',
              analogy: 'Ein Teleskop ist kein Vergrößerungsglas, sondern ein riesiger „Licht-Eimer“: Ein doppelt so breiter Eimer fängt 4-mal mehr Regentropfen (Photonen) auf!',
              takeaway: 'Spiegel schlagen Linsen bei Großteleskopen; doppelte Öffnung $D$ bringt 4-fache Lichtsammelfläche und doppelte Bildschärfe ($\\theta \\propto \\lambda / D$).',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Du vergleichst ein Teleskop mit $D = 2\\,\\text{m}$ und ein größeres mit $D = 6\\,\\text{m}$ Öffnung. Wie viel mehr Licht sammelt der 6-m-Spiegel?',
                options: ['3-mal so viel Licht', '6-mal so viel Licht', '9-mal so viel Licht'],
                correct: 2,
                why: 'Die Spiegelfläche wächst mit $D^2$: $(6 / 2)^2 = 3^2 = 9$-fache Lichtsammelfläche!',
              },
            },
            {
              title: 'Trigonometrische Parallaxe: Geometrie mit der Erdbahn',
              text: 'Halte deinen Daumen vor das Gesicht und schließe abwechselnd das linke und rechte Auge — dein Daumen scheint vor dem Hintergrund zu springen! Genau denselben **Parallaxen-Effekt** nutzen Astronom:innen mit der gesamten Erdbahn ($2\\,\\text{AE}$ Basislinie zwischen Januar und Juli): Nahe Sterne zeichnen am Himmel eine winzige Ellipse. Der halbe Öffnungswinkel heißt **Parallaxe $p$** (gemessen in **Bogensekunden $″$**, wobei $1″ = 1/3600^\\circ$). Daraus folgt die schlichteste Formel der Astronomie: **$d_{\\text{pc}} = \\frac{1}{p″}$**! Ein Stern mit $p = 0{,}5″$ ist exakt $2\\,\\text{pc}$ ($\\approx 6{,}5\\,\\text{Lj}$) entfernt. Die europäische **Gaia-Raumsonde** vermaß so fast 2 Milliarden Sterne unserer Milchstraße!',
              analogy: 'Je näher dein Daumen an der Nase ist, desto größer sein Sprung beim Blinzeln — je kleiner der Winkel $p$, desto weiter weg der Stern!',
              takeaway: 'Parallaxe ist reine Geometrie ohne Annahmen: $d\\,[\\text{pc}] = 1 / p\\,[″]$ (kleinere Parallaxe = größere Entfernung).',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Für einen nahen Stern misst Gaia eine Parallaxe von $p = 0{,}1″$. Wie weit ist der Stern entfernt?',
                options: ['0,1 Parsec', '10 Parsec (~32,6 Lichtjahre)', '100 Parsec'],
                correct: 1,
                why: '$d = 1 / p = 1 / 0{,}1 = 10\\,\\text{pc} \\approx 32{,}6\\,\\text{Lj}$.',
              },
            },
            {
              title: 'Die kosmische Entfernungsleiter: Cepheiden & Standardkerzen',
              text: 'Ab einigen tausend Lichtjahren werden Parallaxen unmessbar winzig — dort klettern wir auf die nächste Sprosse der **kosmischen Entfernungsleiter**: **Standardkerzen**! Wenn du die **wahre Leuchtkraft $L$** einer Lichtquelle kennst und ihre **scheinbare Helligkeit $F$** misst, liefert das quadratische Abstandsgesetz **$F = \\frac{L}{4\\pi d^2}$** sofort die Entfernung $d$! 1908 entdeckte **Henrietta Swan Leavitt** die berühmtesten Standardkerzen: **Cepheiden** — pulsierende Riesensterne, deren Blink-Periode direkt ihre wahre Leuchtkraft verrät! Mit ihnen bewies Edwin Hubble, dass die Andromeda-Galaxie weit außerhalb der Milchstraße liegt. Für Milliarden Lichtjahre übernehmen schließlich **Typ-Ia-Supernovae** als kosmische Leuchtfeuer.',
              analogy: 'Siehst du nachts eine 100-Watt-Glühbirne schwach glimmen, weißt du sofort, dass sie viel weiter weg ist als eine baugleiche grelle Birne direkt vor dir!',
              takeaway: 'Entfernungsleiter: Radar → Parallaxe → Cepheiden (Perioden-Leuchtkraft-Gesetz) → Typ-Ia-Supernovae → kosmologische Rotverschiebung.',
              figure: 2,
              check: {
                type: 'tf',
                statement: 'Zwei identische Standardkerzen (gleiche Leuchtkraft $L$) stehen bei $d_1$ und $d_2 = 2 d_1$. Die doppelt so weit entfernte erscheint nur noch **ein Viertel** so hell.',
                answer: true,
                why: 'Exakt! Das Licht verteilt sich auf eine Kugeloberfläche $4\\pi d^2$, sodass die scheinbare Helligkeit mit $1/d^2$ abnimmt.',
              },
            },
          ],
          figures: [
            {
              caption: 'Linsenteleskop (Refraktor) und Spiegelteleskop (Reflektor) im direkten Technik-Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Refraktor (Linse) vs. Reflektor (Spiegel)',
                columns: [
                  {
                    title: 'Linsenteleskop (Refraktor)',
                    items: [
                      'Licht wird durch Glaslinse gebrochen',
                      'Leidet unter Farbfehler (chromatische Aberration)',
                      'Linse nur am Rand haltbar → max. ~1 m Ø',
                      'Geschlossener Tubus, wartungsarm für Kleingeräte',
                    ],
                  },
                  {
                    title: 'Spiegelteleskop (Reflektor)',
                    items: [
                      'Licht wird am Hohlspiegel reflektiert',
                      'Kein Farbfehler — alle Farben gleicher Fokus',
                      'Spiegel von hinten stützbar & segmentierbar (ELT: 39 m!)',
                      'Standard für alle modernen Groß- & Weltraumteleskope',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Parallaxen-Beziehung d(p) = 1 / p: Je kleiner der gemessene Winkel p, desto rasanter steigt die Entfernung d.',
              diagram: {
                type: 'plot',
                title: 'Entfernung d (pc) aus Parallaxe p (Bogensekunden)',
                x: { label: 'Parallaxe p (")', min: 0.1, max: 1.0 },
                y: { label: 'Entfernung d (pc)', min: 0, max: 10 },
                functions: [{ label: 'd = 1 / p', expr: '1 / x' }],
                points: [
                  { x: 0.77, label: 'Proxima Centauri (0,77" → 1,3 pc)' },
                  { x: 0.38, label: 'Sirius (0,38" → 2,6 pc)' },
                ],
              },
            },
            {
              caption: 'Jede Sprosse der Entfernungsleiter kalibriert die nächste — vom Sonnensystem bis an den Rand des sichtbaren Universums.',
              diagram: distanceLadderLayers,
            },
          ],
          example: {
            problem: 'Das Hubble-Weltraumteleskop hat einen Hauptspiegel von $D = 2{,}4\\,\\text{m}$ und beobachtet im sichtbaren Licht bei $\\lambda = 0{,}5\\,\\mu\\text{m}$ ($500\\,\\text{nm}$). Berechne seine theoretische Beugungsgrenze $\\theta$ in Bogensekunden!',
            steps: [
              'Formel für das Rayleigh-Auflösungsvermögen in Bogensekunden: $\\theta″ \\approx 0{,}252 \\cdot \\frac{\\lambda_{\\mu\\text{m}}}{D_{\\text{m}}}$.',
              'Einsetzen ($\\lambda = 0{,}5\\,\\mu\\text{m}$, $D = 2{,}4\\,\\text{m}$): $\\theta″ \\approx 0{,}252 \\cdot \\frac{0{,}5}{2{,}4} = \\frac{0{,}126}{2{,}4} \\approx 0{,}0525″$.',
              'Anschaulich: $0{,}05″$ entspricht einer 1-Euro-Münze aus rund **90 Kilometern** Entfernung!',
            ],
            answer: 'Hubbles Beugungsgrenze im Sichtbaren beträgt rund `0,053 Bogensekunden` (ein Zwanzigstel einer Bogensekunde!).',
          },
          labs: [
            {
              type: 'formula',
              title: 'Beugungsgrenze: θ = 0,252 · λ / D (in Bogensekunden)',
              expr: '0.252 * lam / D',
              vars: [
                { name: 'lam', label: 'Wellenlänge λ', min: 0.4, max: 2.0, step: 0.1, value: 0.5, unit: 'µm' },
                { name: 'D', label: 'Öffnung D', min: 0.5, max: 10, step: 0.5, value: 2.5, unit: 'm' },
              ],
              plot: 'D',
              result: { label: 'Auflösung θ', unit: '"' },
              ask: 'Vergleiche Hubble (D = 2,4 m, λ = 0,5 µm) mit JWST (D = 6,5 m, λ = 2,0 µm): Warum braucht JWST trotz IR einen größeren Spiegel?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 0,
              level: 1,
              prompt: 'Klicke in der Optik-Grafik das Bauteil an, das bei großen Refraktoren unter Farbfehler und Eigengewicht leidet (weshalb Großteleskope Spiegel nutzen).',
              diagram: opticsPreset,
              targetId: 'linse',
              hints: ['Welches Glasbauteil in der Mitte bricht die Lichtstrahlen?'],
              explain: 'Die **optische Linse** bricht blaues und rotes Licht unterschiedlich stark (chromatische Aberration) und lässt sich ab ~1 m kaum noch verformungsfrei lagern.',
            },
            {
              type: 'tune',
              afterBite: 0,
              level: 2,
              prompt: 'Slider-Mission (Beugungsgrenze): Konstruiere ein Teleskop im sichtbaren/nahen IR-Licht, das eine extrem scharfe Auflösung von **$\\theta \\le 0{,}05″$** erreicht (Hubble-Klasse)!',
              expr: '0.252 * lam / D',
              vars: [
                { name: 'lam', label: 'Wellenlänge λ', min: 0.4, max: 2.0, step: 0.1, init: 1.5, unit: 'µm' },
                { name: 'D', label: 'Öffnung D', min: 0.5, max: 10, step: 0.5, init: 1.0, unit: 'm' },
              ],
              result: { label: 'Auflösung θ', unit: '"' },
              plot: { xVar: 'D', min: 0.5, max: 10 },
              goal: { kind: 'below', value: 0.05, claim: 'Erreiche θ ≤ 0,05" (je kleiner, desto schärfer!)' },
              predictFirst: {
                q: 'Wie machst du ein Teleskop **schärfer** (kleineres $\\theta$)?',
                options: [
                  'Größere Öffnung $D$ und/oder kürzere Wellenlänge $\\lambda$',
                  'Kleinere Öffnung $D$ und längere Wellenlänge $\\lambda$',
                  'Einfach ein stärkeres Okular einsetzen',
                ],
                correct: 0,
              },
              hints: ['Verkleinere $\\lambda$ (z. B. $0{,}5\\,\\mu\\text{m}$) und vergrößere $D$ (z. B. $\\ge 3\\,\\text{m}$)!'],
              explain: 'Mit kleinerem $\\lambda$ und großem Spiegel $D$ sinkt die Beugungsgrenze $\\theta \\propto \\lambda / D$ unter $0{,}05″$ — genau deshalb bauen wir 39-m-Spiegel wie das ELT!',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Für einen nahen Stern messen wir eine trigonometrische Parallaxe von $p = 0{,}25″$. Wie viele **Parsec** ist der Stern von uns entfernt?',
              answer: { type: 'number', value: '4', tolerance: 0.05 },
              hints: ['Nutze die Parallaxen-Formel $d_{\\text{pc}} = 1 / p″$.'],
              steps: ['$d = \\frac{1}{0{,}25} = 4\\,\\text{pc}$ (das entspricht etwa $13\\,\\text{Lichtjahren}$).'],
            },
            {
              ...makeLabelTask(
                'Beschrifte die fünf Sprossen der kosmischen Entfernungsleiter von nah nach fern.',
                distanceLadderLayers,
                [0, 1, 2, 3, 4],
                ['Starte im Sonnensystem (Radar), dann Geometrie (Parallaxe), dann Standardkerzen (Cepheiden & Typ Ia) bis zur Rotverschiebung.'],
                'Jede Methode kalibriert die nächste — so spannen wir ein Messband vom Nachbarplaneten bis über Milliarden Lichtjahre.',
              ),
              afterBite: 2,
              level: 2,
            },
            {
              type: 'spotError',
              level: 3,
              prompt: 'Boss-Check: Finde den typischen Einsteiger-Trugschluss in dieser Teleskop-Kaufberatung.',
              steps: [
                'Spiegelteleskope sind frei von Farbfehlern und bieten pro Euro deutlich mehr Öffnung als Linsenteleskope.',
                'Eine Verdopplung des Spiegeldurchmessers vervierfacht die Lichtsammelfläche und zeigt viel lichtschwächere Galaxien.',
                'Trotzdem ist ein 6-cm-Kaufhausteleskop mit „600-facher Vergrößerung“ überlegen, weil allein die Vergrößerung entscheidet, wie viele Details man erkennt.',
              ],
              errorIndex: 2,
              fixes: [
                'Vergrößerung ohne Öffnung ist „leere Vergrößerung“ — die Beugungsgrenze θ ∝ λ/D und die Lichtsammelfläche ∝ D² hängen allein von der Öffnung D ab!',
                'Ein 6-cm-Teleskop sammelt genauso viel Licht wie ein 24-cm-Spiegel.',
                'Spiegelteleskope haben grundsätzlich stärkere Farbfehler als einfache Glaslinsen.',
              ],
              correctFix: 0,
              hints: ['Was passiert, wenn man ein unscharfes, dunkles Bild einfach riesig aufbläst?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sast-st2-test', now, {
      kind: 'math',
      topic: 'Stufentest 2: Licht, Spektroskopie & Teleskope',
      intro: '5 Prüfungsaufgaben zu EM-Spektrum, Wien/Stefan-Boltzmann, Spektrallinien, Doppler-Effekt, Teleskopen und der Entfernungsleiter.',
      tasks: [
        {
          type: 'calc',
          level: 1,
          problem: 'Ein heißer blauer Stern hat eine Oberflächentemperatur von $T = 10.000\\,\\text{K}$. Berechne sein Strahlungsmaximum $\\lambda_{\\max}$ in Nanometern (mit $b = 2.898.000\\,\\text{nm}\\cdot\\text{K}$, auf ganze nm gerundet).',
          answer: { type: 'number', value: '290', tolerance: 5 },
          hints: ['Nutze das Wiensche Verschiebungsgesetz: $\\lambda_{\\max} = 2.898.000 / T$.'],
          steps: ['$\\lambda_{\\max} = 2.898.000 / 10.000 = 289{,}8\\,\\text{nm} \\approx 290\\,\\text{nm}$ (im nahen UV!).'],
        },
        {
          type: 'calc',
          level: 2,
          problem: 'Eine Spektrallinie ($\\lambda_0 = 500\\,\\text{nm}$) erscheint im Spektrum einer Galaxie um $\\Delta\\lambda = +1{,}0\\,\\text{nm}$ rotverschoben. Wie schnell entfernt sich die Galaxie in $\\text{km/s}$ ($c = 300.000\\,\\text{km/s}$)?',
          answer: { type: 'number', value: '600', tolerance: 10 },
          hints: ['$z = \\Delta\\lambda / \\lambda_0 = 1 / 500 = 0{,}002$; dann $v = z \\cdot c$.'],
          steps: ['$z = 1{,}0 / 500 = 0{,}002 \\implies v = 0{,}002 \\cdot 300.000 = 600\\,\\text{km/s}$.'],
        },
        {
          type: 'hotspot',
          level: 1,
          prompt: 'Klicke im Atommodell den positiv geladenen Bereich im Zentrum an, der fast die gesamte Masse des Atoms trägt (während die Hülle die Spektrallinien erzeugt).',
          diagram: atomPreset,
          targetId: 'kern',
          hints: ['Suche den Mittelpunkt des Atoms (+) aus Protonen und Neutronen.'],
          explain: 'Der **Atomkern** bestimmt durch seine Protonenzahl das chemische Element und damit die exakten Energieniveaus der umgebenden Elektronen!',
        },
        {
          type: 'classify',
          level: 2,
          prompt: 'Ordne jedes Gesetz bzw. Phänomen seinem Anwendungsbereich zu.',
          groups: ['Temperatur & Helligkeit', 'Spektroskopie & Bewegung', 'Teleskope & Distanzen'],
          items: [
            { text: 'Wiensches Gesetz (blau = heißer als rot)', group: 0 },
            { text: 'Stefan-Boltzmann-Gesetz L = 4πR²σT⁴', group: 0 },
            { text: 'Fraunhofer-Absorptionslinien als Element-Barcode', group: 1 },
            { text: 'Doppler-Verschiebung z = Δλ / λ₀', group: 1 },
            { text: 'Parallaxe d (pc) = 1 / p (")', group: 2 },
            { text: 'Cepheiden als Standardkerzen', group: 2 },
          ],
          hints: ['Unterscheide thermische Strahlung, Linien/Bewegung und Optik/Entfernungsleiter.'],
        },
        {
          type: 'multi',
          level: 3,
          prompt: 'Welche Aussagen über Teleskope, Spektren und Entfernungen sind physikalisch **richtig**?',
          options: [
            'Verdoppelt man den Spiegel-Durchmesser $D$, vervierfacht sich die gesammelte Lichtmenge.',
            'Ein Stern mit Parallaxe $p = 0{,}2″$ ist genau $5\\,\\text{Parsec}$ entfernt.',
            'Henrietta Swan Leavitt entdeckte die Perioden-Leuchtkraft-Beziehung der Cepheiden.',
            'Die Erdatmosphäre lässt Gammastrahlung und Röntgenstrahlung ungehindert bis zum Meeresspiegel durch.',
          ],
          correct: [0, 1, 2],
          hints: ['Denk an die atmosphärischen Fenster bei Aussage 4 — würden wir Gammastrahlen am Boden überhaupt überleben?'],
          explain: 'Aussagen 1–3 stimmen exakt! Gammastrahlen und Röntgenstrahlung werden zum Glück komplett in der oberen Atmosphäre absorbiert.',
        },
      ],
    }),
    project: {
      title: 'Praxisprojekt Stufe 2: Vollständige Fernanalyse des Sterns „Merkora-Alpha“',
      brief: 'Ohne jemals hinzufliegen, bestimmst du aus drei Messdaten eines Teleskops die Natur des unbekannten Sterns **Merkora-Alpha**: (1) Strahlungsmaximum $\\lambda_{\\max} = 290\\,\\text{nm}$, (2) eine Wasserstofflinie ($\\lambda_0 = 656{,}0\\,\\text{nm}$) liegt bei $656{,}328\\,\\text{nm}$, (3) die Gaia-Parallaxe beträgt $p = 0{,}05″$.',
      steps: [
        'Bestimme die **Oberflächentemperatur $T$** (in Kelvin) über das Wiensche Verschiebungsgesetz und gib die visuelle Sternfarbe an.',
        'Berechne die **Rotverschiebung $z$** und die **Radialgeschwindigkeit $v$** (in km/s) und entscheide, ob sich der Stern auf uns zu oder von uns weg bewegt.',
        'Berechne die **Entfernung $d$** in Parsec und Lichtjahren. Nimm zusätzlich an, dass der Stern den doppelten Sonnenradius ($R = 2\\,R_\\odot$) besitzt: Berechne seine Leuchtkraft $L$ in $L_\\odot$ mit Stefan-Boltzmann ($T_\\odot = 5.800\\,\\text{K}$, hier vereinfacht $10.000 / 5.800 \\approx 1{,}724$).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Temperatur (~10.000 K) und richtige Farbeingruppierung (blau-weiß)', points: 3 },
        { criterion: 'Korrekte Doppler-Auswertung (z = 0,0005, v = +150 km/s, entfernt sich / Rotverschiebung)', points: 3 },
        { criterion: 'Korrekte Entfernung (20 pc ≈ 65,2 Lj) und nachvollziehbare Leuchtkraft-Rechnung (~35 L☉)', points: 4 },
      ],
      solution: `1. **Temperatur & Farbe (Wiensches Gesetz):**
   - $T = \\frac{2.898.000\\,\\text{nm}\\cdot\\text{K}}{290\\,\\text{nm}} \\approx 9.993\\,\\text{K} \\approx 10.000\\,\\text{K}$.
   - Mit rund $10.000\\,\\text{K}$ (ähnlich Sirius A) strahlt Merkora-Alpha grell **blau-weiß**.
2. **Radialgeschwindigkeit (Doppler-Effekt):**
   - $\\Delta \\lambda = 656{,}328 - 656{,}0 = +0{,}328\\,\\text{nm}$ (positiv → **Rotverschiebung**, der Stern **entfernt** sich von uns!).
   - $z = \\frac{0{,}328}{656{,}0} = 0{,}0005 \\implies v = z \\cdot c = 0{,}0005 \\cdot 300.000\\,\\text{km/s} = 150\\,\\text{km/s}$.
3. **Entfernung & Leuchtkraft:**
   - Parallaxe: $d = \\frac{1}{0{,}05''} = 20\\,\\text{pc} \\approx 20 \\cdot 3{,}26 = 65{,}2\\,\\text{Lj}$.
   - Stefan-Boltzmann ($R = 2\\,R_\\odot$, $T/T_\\odot \\approx 1{,}724$):
     $L / L_\\odot = 2^2 \\cdot (1{,}724)^4 \\approx 4 \\cdot 8{,}84 \\approx 35{,}4\\,L_\\odot$ — rund 35-mal leuchtkräftiger als unsere Sonne!`,
    },
  };

  /* ============================================================================
     STUFE 3: SONNE & LEBENSZYKLUS DER STERNE
     ============================================================================ */

  const s3: Stage = {
    id: 'sast-st3',
    name: 'Stufe 3: Sonne & Lebenszyklus der Sterne',
    goal: 'Den inneren Aufbau und die Kernfusion der Sonne durchdringen, Sternentstehung und das Hertzsprung-Russell-Diagramm lesen sowie das Schicksal sonnenähnlicher und massereicher Sterne von Weißen Zwergen bis zu Supernovae, Pulsaren und Kilonovae verstehen.',
    sheet: `# Astronomie & Astrophysik Stufe 3 – Spickzettel

- **Aufbau der Sonne & Kernfusion:**
  - **Schichten (innen → außen):** Kern ($\\sim 15\\,\\text{Mio. K}$) → Strahlungszone (Photonen-Random-Walk $\\sim 100.000\\,\\text{J}$) → Konvektionszone → Photosphäre ($\\sim 5.800\\,\\text{K}$) → Chromosphäre → Korona ($> 1\\,\\text{Mio. K}$).
  - **Hydrostatisches Gleichgewicht:** Gravitation (nach innen) = Gas- & Strahlungsdruck (nach außen).
  - **Proton-Proton-Kette:** $4\\,{}^1\\text{H} \\to {}^4\\text{He} + 2\\,e^+ + 2\\,\\nu_e + \\text{Energie}$.
  - **Massendefekt ($E = m c^2$):** Rund $0{,}7\\,\\%$ der Masse wird zu Energie → die Sonne verliert ca. **$4{,}3\\,\\text{Mio. Tonnen}$ pro Sekunde**!
  - **Sonnenwind & Polarlichter:** Geladene Teilchen treffen auf das Erdmagnetfeld, werden zu den Polen gelenkt und regen dort Sauerstoff (grün/rot) & Stickstoff (violett) zum Leuchten an.
- **Sternentstehung & Hertzsprung-Russell-Diagramm (HRD):**
  - Kalte **Molekülwolke** → **Jeans-Kollaps** → Protostern + Akkretionsscheibe → Zündung ab $M \\ge 0{,}08\\,M_\\odot$ (darunter: **Braune Zwerge**).
  - **Spektralklassen (heiß → kühl):** **O – B – A – F – G – K – M** (*„Oh Be A Fine Girl/Guy, Kiss Me“*). Sonne = **G2V** ($5.800\\,\\text{K}$).
  - **HRD-Achsen:** x-Achse = Temperatur (**links heiß, rechts kühl!**), y-Achse = Leuchtkraft (oben hell, unten schwach).
  - **Hauptreihen-Lebensdauer:** $\\tau \\approx 10\\,\\text{Mrd. Jahre} \\cdot (M / M_\\odot)^{-2{,}5}$ → **massereiche Sterne leben viel kürzer**!
- **Tod sonnenähnlicher Sterne ($M \\lesssim 8\\,M_\\odot$):**
  - H-Erschöpfung im Kern → **Roter Riese** → **Heliumflash** & Drei-Alpha-Prozess ($3\\,{}^4\\text{He} \\to {}^{12}\\text{C}$) → äußere Hülle abgestoßen als **Planetarischer Nebel** → erdgroßer **Weißer Zwerg** (C/O-Kern).
  - Stabilisiert durch **Elektronen-Entartungsdruck** (Pauli-Prinzip) bis zur **Chandrasekhar-Grenze ($1{,}4\\,M_\\odot$)**.
- **Tod massereicher Sterne ($M \\gtrsim 8\\,M_\\odot$):**
  - **Zwiebelschalen-Fusion** (H → He → C → Ne → O → Si → **Eisen $^{56}\\text{Fe}$**).
  - Eisen-Fusion **verbraucht** Energie → sofortiger **Kernkollaps** → **Typ-II-Supernova** (99 % der Energie als Neutrinos!).
  - Überrest: **Neutronenstern** (~20 km Ø, **Pulsar** / **Magnetar**) oder bei sehr hoher Masse ($\\gtrsim 25\\,M_\\odot$) ein **Schwarzes Loch**.
  - **Gold, Platin & Uran** entstehen im schnellen Neutroneneinfang (**r-Prozess**) vor allem bei **Neutronenstern-Verschmelzungen (Kilonovae)**!`,
    lessons: [
      /* ---------- Lektion 9 ---------- */
      {
        id: 'sast-l9',
        title: 'Aufbau der Sonne & Kernfusion',
        goal: 'Alle Schichten der Sonne und das hydrostatische Gleichgewicht beschreiben, die Proton-Proton-Kette mit E = mc² verstehen und Sonnenwind sowie Polarlichter physikalisch erklären.',
        set: makeSet('sast-l9-set', now, {
          kind: 'math',
          topic: 'Sonnenaufbau, Proton-Proton-Kette & Weltraumwetter',
          intro: 'Jede Sekunde verschmilzt unsere Sonne 600 Millionen Tonnen Wasserstoff — und wandelt dabei über 4 Millionen Tonnen Materie spurlos in reines Licht um!',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Reise vom Sonnenkern bis zum Polarlicht',
            role: 'Sonnenphysiker',
            setting: 'Du verfolgst ein einzelnes Energiepaket von seiner Geburt im 15 Millionen Kelvin heißen Sonnenkern bis zu dem Moment, in dem es 100.000 Jahre später die Erde erreicht.',
            goal: 'Sonnenschichten, $E = m c^2$-Massendefekt und Weltraumwetter durchschauen.',
          },
          glossary: [
            { term: 'Hydrostatisches Gleichgewicht', def: 'Stabile Balance im Stern: Die nach innen ziehende Schwerkraft wird vom nach außen gerichteten Gas- und Strahlungsdruck exakt ausgeglichen.' },
            { term: 'Proton-Proton-Kette', def: 'Haupt-Fusionsreaktion in der Sonne: 4 Wasserstoffkerne (Protonen) verschmelzen schrittweise zu 1 Helium-4-Kern.' },
            { term: 'Massendefekt', def: 'Der fertige Heliumkern wiegt ~0,7 % weniger als die 4 Protonen zusammen — diese Differenz wird nach E = mc² zu Energie.' },
            { term: 'Photosphäre', def: 'Nur ~400 km dünne, ~5.800 K heiße „Lichtkugel“, aus der das sichtbare Sonnenlicht ungehindert ins All entkommt.' },
          ],
          hook: {
            title: 'Erst tippen: Wie lange braucht die Energie aus dem Sonnenkern bis an die Sonnenoberfläche?',
            text: 'Von der Sonnenoberfläche bis zur Erde fliegt Licht in flotten **8,3 Minuten**. Doch wie lange irrt ein im Sonnenkern geborenes Photon im dichten Plasma der Strahlungszone umher, bis es überhaupt erst die Oberfläche (Photosphäre) erreicht?',
            analogy: 'Stell dir vor, du willst einen extrem dichten Flipperautomaten durchqueren — nach jedem Millimeter prallst du in eine völlig zufällige Richtung ab!',
            check: {
              type: 'choice',
              q: 'Wie lange dauert der Weg der Energie vom Sonnenkern bis zur Sonnenoberfläche ungefähr?',
              options: ['Rund 2 Sekunden', 'Rund 8 Minuten', 'Rund 100.000 Jahre (Random Walk durch die Strahlungszone!)'],
              correct: 2,
              why: 'Unglaublich, aber wahr: Im extrem dichten Plasma wird jedes Photon ständig absorbiert und neu ausgesandt — erst nach rund **100.000 bis 170.000 Jahren** erreicht die Energie die Oberfläche (während **Neutrinos** in nur 2,3 Sekunden glatt hindurchfliegen!).',
            },
          },
          bites: [
            {
              title: 'Schichten der Sonne & hydrostatisches Gleichgewicht',
              text: 'Warum stürzt die gigantische Gaskugel der Sonne nicht unter ihrer eigenen Schwerkraft zusammen — und warum fliegt sie nicht auseinander? Sie befindet sich im **hydrostatischen Gleichgewicht**: In jeder Tiefe hält der nach außen drückende heiße Gas- und Strahlungsdruck der nach innen ziehenden Gravitation exakt die Waage! Von innen nach außen besteht die Sonne aus dem **Kern** ($\\sim 15\\,\\text{Mio. K}$, nur hier findet Fusion statt), der dichten **Strahlungszone**, der brodelnden **Konvektionszone** (aufsteigende heiße Plasma-Blasen), der sichtbaren **Photosphäre** ($\\sim 5.800\\,\\text{K}$, hier sehen wir dunklere, magnetische **Sonnenflecken**), der rötlichen **Chromosphäre** und der extrem dünnen, über **$1\\,\\text{Mio. K}$** heißen **Korona**.',
              analogy: 'Ein selbstregelnder Thermostat: Würde der Kern kurz zu stark fusionieren, dehnt er sich aus, kühlt dadurch ab und bremst die Fusion automatisch wieder!',
              takeaway: 'Hydrostatisches Gleichgewicht stabilisiert die Sonne über Milliarden Jahre; Kern → Strahlungszone → Konvektionszone → Photosphäre → Korona.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'In welcher Schicht der Sonne findet die eigentliche Kernfusion statt?',
                options: ['Ausschließlich im zentralen Kern (~15 Mio. K)', 'Überall gleichmäßig bis zur Photosphäre', 'In der über 1 Mio. K heißen Korona'],
                correct: 0,
                why: 'Nur im **Kern** sind sowohl Temperatur ($\\sim 15\\,\\text{Mio. K}$) als auch Dichte extrem genug, damit Protonen ihre elektrische Abstoßung (per Tunneleffekt!) überwinden.',
              },
            },
            {
              title: 'Proton-Proton-Kette & $E = m c^2$',
              text: 'Die Sonne „brennt“ nicht chemisch wie Kohle (das hätte nur für wenige tausend Jahre gereicht!), sondern betreibt **Kernfusion**: In der **Proton-Proton-Kette** verschmelzen schrittweise **4 Wasserstoffkerne (Protonen)** zu **1 Helium-4-Kern** (plus 2 Positronen, 2 Neutrinos und Gammastrahlung). Der Clou: Der fertige Heliumkern hat **0,7 % weniger Masse** als die 4 ursprünglichen Protonen! Dieser **Massendefekt $\\Delta m$** wird nach Einsteins **$E = \\Delta m \\cdot c^2$** direkt in gigantische Energie umgewandelt. Da $c^2 = 9 \\cdot 10^{16}\\,\\text{m}^2/\\text{s}^2$ riesig ist, genügen **$4{,}3\\,\\text{Mio. Tonnen}$** vernichteter Masse pro Sekunde, um die gesamte Sonne leuchten zu lassen!',
              analogy: 'Bei $E = mc^2$ liefert schon ein einziges Gramm vollständig umgewandelter Masse so viel Energie wie die Verbrennung von rund 3.000 Tonnen Steinkohle!',
              takeaway: '$4\\,{}^1\\text{H} \\to {}^4\\text{He}$: $0{,}7\\,\\%$ Massendefekt wird über $E = m c^2$ zu Energie — der Motor für 10 Milliarden Jahre Sonnenschein.',
              pitfall: 'Verwechsle niemals Kernfusion mit chemischer Verbrennung: In der Sonne brennt kein Sauerstoff; Atomkerne selbst verschmelzen zu neuen Elementen!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die dabei entstehenden Sonnen-Neutrinos liefern uns einen Echtzeit-Blick in den Sonnenkern, weil sie das Sonnenplasma fast ungehindert in rund 2 Sekunden durchqueren.',
                answer: true,
                why: 'Exakt! Während Photonen ~100.000 Jahre bis zur Oberfläche brauchen, treffen Neutrinos aus dem Kern nach rund 8,3 Minuten direkt auf irdische Detektoren.',
              },
            },
            {
              title: 'Sonnenwind, Sonnenstürme & Polarlichter',
              text: 'Die über eine Million Kelvin heiße **Korona** dehnt sich ständig als Strom geladener Teilchen (Protonen und Elektronen) mit $300\\text{–}800\\,\\text{km/s}$ ins gesamte Sonnensystem aus — das ist der **Sonnenwind**. Bei gewaltigen magnetischen Eruptionen (**koronale Massenauswürfe, CMEs**) schleudert die Sonne Milliarden Tonnen Plasma ins All. Auf der Erde lenkt unser **Erdmagnetfeld** diesen Teilchensturm größtenteils schützend ab und kanalisiert einen Teil entlang der Feldlinien in Richtung **Nord- und Südpol**. Dort prallen die Elektronen in $100\\text{–}300\\,\\text{km}$ Höhe auf **Sauerstoff- und Stickstoffatome** der Hochatmosphäre und regen sie zum Leuchten an: **Polarlichter (Aurora borealis / australis)**!',
              analogy: 'Die Hochatmosphäre über den Polen funktioniert beim Sonnensturm exakt wie eine gigantische Neonröhre am Nachthimmel.',
              takeaway: 'Sonnenwind + Erdmagnetfeld → geladene Teilchen werden zu den Polen gelenkt → Sauerstoff (grün/rot) und Stickstoff erzeugen Polarlichter.',
              check: {
                type: 'choice',
                q: 'Warum sieht man Polarlichter (Aurora) bevorzugt in hohen Breiten nahe Nord- und Südpol?',
                options: [
                  'Weil es dort kälter ist und Licht gefriert',
                  'Weil das Erdmagnetfeld geladene Sonnenwind-Teilchen entlang der Feldlinien zu den magnetischen Polen lenkt',
                  'Weil die Sonne an den Polen näher an der Erde steht',
                ],
                correct: 1,
                why: 'Die Feldlinien der Erdmagnetosphäre tauchen in den Polregionen in die Atmosphäre ein — dort dringen die geladenen Teilchen tief genug vor, um Atome anzuregen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die fünf wichtigsten Schichten der Sonne vom 15-Millionen-Kelvin-Kern bis zur Korona.',
              diagram: sunLayersDiagram,
            },
            {
              caption: 'Ein Stern bleibt über Milliarden Jahre stabil, solange Gravitation und innerer Druck im Gleichgewicht stehen.',
              diagram: {
                type: 'balance',
                title: 'Hydrostatisches Gleichgewicht in der Sonne',
                left: { label: 'Gravitation (nach innen)', items: ['Zieht alle Gasmassen zum Kern'], weight: 5 },
                right: { label: 'Gas- & Strahlungsdruck (nach außen)', items: ['Angetrieben durch Kernfusion'], weight: 5 },
                fulcrum: 'Stabiler Stern',
                states: [
                  { name: 'Gleichgewicht (Hauptreihe)', tilt: 0, note: 'Gravitation und Druck sind exakt gleich groß — stabil über ~10 Mrd. Jahre!' },
                  { name: 'Kernbrennstoff leer', tilt: -12, note: 'Druck im Kern bricht ein → der Kern zieht sich zusammen und heizt sich auf!' },
                ],
              },
            },
          ],
          example: {
            problem: 'Bei der Fusion von $1\\,\\text{kg}$ Wasserstoff zu Helium in der Sonne werden rund $0{,}7\\,\\%$ der Masse ($\\Delta m = 0{,}007\\,\\text{kg}$) nach $E = \\Delta m \\cdot c^2$ in Energie umgewandelt. Wie viel Energie $E$ (in Joule, mit $c = 3 \\cdot 10^8\\,\\text{m/s}$) entsteht?',
            steps: [
              'Massenverlust bestimmen: $\\Delta m = 0{,}007\\,\\text{kg}$.',
              'Quadrat der Lichtgeschwindigkeit: $c^2 = (3 \\cdot 10^8\\,\\text{m/s})^2 = 9 \\cdot 10^{16}\\,\\text{m}^2/\\text{s}^2$.',
              'Multiplizieren: $E = 0{,}007 \\cdot 9 \\cdot 10^{16}\\,\\text{J} = 6{,}3 \\cdot 10^{14}\\,\\text{J} = 630\\,\\text{Billionen Joule}$!',
              'Vergleich: Das entspricht rund **175 Millionen Kilowattstunden** — genug Strom für ca. 50.000 Haushalte ein ganzes Jahr lang, aus nur **einem Kilogramm** Wasserstoff!',
            ],
            answer: 'Aus $1\\,\\text{kg}$ Wasserstoff entstehen rund `6,3 × 10¹⁴ Joule` (630 Terajoule) Energie!',
          },
          bossIndex: 4,
          tasks: [
            {
              ...makeLabelTask(
                'Beschrifte die fünf Schichten der Sonne von innen (Kern) nach außen (Korona).',
                sunLayersDiagram,
                [0, 1, 2, 3, 4],
                ['Innen der Fusionskern, dann Strahlungs- und Konvektionszone, dann die sichtbare Photosphäre und außen die Korona.'],
                'Jede Schicht hat ihre eigene Physik: Fusion im Kern, Photonendiffusion, Plasmakonvektion, Lichtabstrahlung und Sonnenwind.',
              ),
              afterBite: 0,
              level: 1,
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Wie viele Wasserstoffkerne (Protonen) verschmelzen in der Proton-Proton-Kette insgesamt, um **einen** stabilen Helium-4-Kern ($^4\\text{He}$) zu bilden?',
              answer: { type: 'number', value: '4', tolerance: 0.05 },
              hints: ['Ein Helium-4-Kern besteht aus 2 Protonen und 2 Neutronen — insgesamt 4 Nukleonen.'],
              steps: ['$4\\,{}^1\\text{H} \\to {}^4\\text{He} + 2\\,e^+ + 2\\,\\nu_e + \\gamma$ — genau **4** Protonen!'],
            },
            {
              type: 'order',
              afterBite: 0,
              level: 2,
              prompt: 'Verfolge die Reise der Sonnenenergie von ihrer Geburt bis auf die Erde in der richtigen Reihenfolge.',
              items: [
                'Kernfusion im Sonnenkern (~15 Mio. K)',
                'Zufallsweg durch die Strahlungszone (~100.000 Jahre)',
                'Aufsteigendes Plasma in der Konvektionszone',
                'Abstrahlung als sichtbares Licht aus der Photosphäre',
                '8,3-minütiger Flug durch das Vakuum zur Erde',
              ],
              hints: ['Von innen nach außen durch die Schichten der Sonne, erst zuletzt der 8,3-Minuten-Flug durch den Weltraum.'],
              explain: 'Der Weg *innerhalb* der Sonne dauert hunderttausend Jahre, die letzten 150 Millionen Kilometer zur Erde dagegen nur 8,3 Minuten!',
            },
            {
              type: 'estimate',
              afterBite: 0,
              level: 2,
              prompt: 'Schätze die Temperatur im **Kern der Sonne** in Millionen Kelvin.',
              min: 2,
              max: 40,
              step: 1,
              unit: 'Mio. K',
              answer: 15,
              tolerance: 3,
              hints: ['Deutlich heißer als die Korona (~1–2 Mio. K), aber noch unter 20 Millionen Kelvin.'],
              explain: 'Im Sonnenkern herrschen rund **15 Millionen Kelvin** — erst diese Hitze ermöglicht die Wasserstoff-Fusion.',
            },
            {
              type: 'cloze',
              level: 3,
              prompt: 'Boss-Check: Ergänze die Schlüsselbegriffe zu Kernfusion und Polarlichtern.',
              text: 'Die Sonne bleibt stabil, weil Schwerkraft und innerer Druck im {{1}} Gleichgewicht stehen. Bei der Proton-Proton-Kette gehen rund 0,7 % der Masse verloren und werden nach der Formel $E = m {{2}}$ in Energie verwandelt. Treffen geladene Teilchen des {{3}} auf das Erdmagnetfeld, entstehen in Polnähe leuchtende Polarlichter.',
              gaps: [['hydrostatischen', 'hydrostatische'], ['c²', 'c^2'], ['Sonnenwinds', 'Sonnenwindes', 'Sonnenwind']],
              distractors: ['thermischen', 'v²', 'Kometenschweifs'],
              hints: ['Gleichgewicht = hydrostatisch; Einstein-Formel = $E = mc^2$; Teilchenstrom der Sonne = Sonnenwind.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 10 ---------- */
      {
        id: 'sast-l10',
        title: 'Sternentstehung & Hertzsprung-Russell-Diagramm',
        goal: 'Den Jeans-Kollaps von Molekülwolken erklären, das Hertzsprung-Russell-Diagramm samt Spektralklassen OBAFGKM sicher lesen und verstehen, warum massereiche Sterne extrem kurz leben.',
        set: makeSet('sast-l10-set', now, {
          kind: 'math',
          topic: 'Sternentstehung, HRD & Spektralklassen OBAFGKM',
          intro: 'Das Hertzsprung-Russell-Diagramm ist das „Periodensystem der Astronomie“: Ein einziger Blick auf die Position eines Sterns verrät sein Alter, seine Größe und sein zukünftiges Schicksal!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Kartierung im Hertzsprung-Russell-Diagramm',
            role: 'Sternen-Kartograf',
            setting: 'Du klassifizierst neu vermessene Sterne in das HRD ein und berechnest, welche Sterne lange genug stabil leuchten, damit sich auf ihren Planeten komplexes Leben entwickeln könnte.',
            goal: 'Spektralklassen OBAFGKM, HRD-Regionen und die Massen-Lebensdauer-Beziehung $\\tau \\propto M^{-2,5}$ beherrschen.',
          },
          glossary: [
            { term: 'Jeans-Kollaps', def: 'Gravitationskollaps einer kalten, dichten Gas- und Staubwolke, sobald ihre Masse die kritische Jeans-Masse überschreitet.' },
            { term: 'Hertzsprung-Russell-Diagramm (HRD)', def: 'Zustandsdiagramm der Sterne: Oberflächentemperatur (links heiß, rechts kühl!) gegen Leuchtkraft (oben hell, unten schwach).' },
            { term: 'Hauptreihe', def: 'Diagonales Band im HRD, auf dem alle Sterne liegen, die im Kern stabil Wasserstoff zu Helium fusionieren (~90 % ihres Lebens).' },
            { term: 'Brauner Zwerg', def: '„Verhinderter Stern“ unter ~0,08 Sonnenmassen: zu leicht, um dauerhafte Wasserstoff-Fusion zu zünden.' },
          ],
          bites: [
            {
              title: 'Aus kaltem Staub wird Licht: Molekülwolken & Jeans-Kollaps',
              text: 'Sterne entstehen in riesigen, eiskalten **Molekülwolken** ($T \\approx 10\\text{–}20\\,\\text{K}$, z. B. im Orionnebel). Wird eine Wolkenregion dicht genug — oft angestoßen durch die Druckwelle einer nahen Supernova —, siegt die Schwerkraft über den inneren Gasdruck (**Jeans-Kollaps**). Die Wolke zerfällt in Fragmente, die sich beim Zusammenziehen immer schneller drehen (Drehimpulserhaltung!) und eine flache **Akkretionsscheibe** bilden — die Geburtsstätte künftiger Planeten! Im Zentrum erhitzt sich der **Protostern** durch Gravitationsenergie, bis ab rund $10\\,\\text{Mio. K}$ die Wasserstoff-Fusion zündet. Dafür braucht es mindestens **$0{,}08\\,M_\\odot$** (ca. 80 Jupitermassen); leichtere Objekte bleiben als glimmende **Braune Zwerge** zurück.',
              analogy: 'Wie beim Pizzateig-Drehen flacht sich eine kollabierende, rotierende Gaswolke automatisch zu einer Scheibe ab — in der Mitte der Stern, rundherum die Planeten!',
              takeaway: 'Molekülwolke → Jeans-Kollaps → Protostern + Scheibe → ab $0{,}08\\,M_\\odot$ zündet Wasserstoff-Fusion (darunter: Brauner Zwerg).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was entsteht aus einem kollabierenden Gasball mit nur $0{,}04\\,M_\\odot$ (40 Jupitermassen)?',
                options: [
                  'Ein extrem heißer O-Hauptreihenstern',
                  'Ein Brauner Zwerg — zu massearm für dauerhafte Wasserstoff-Fusion',
                  'Sofort ein Neutronenstern',
                ],
                correct: 1,
                why: 'Unterhalb der Grenze von **$0{,}08\\,M_\\odot$** erreicht der Kern nie die nötige Temperatur für stabile Proton-Proton-Fusion → **Brauner Zwerg**!',
              },
            },
            {
              title: 'Das Hertzsprung-Russell-Diagramm & die Reihe O–B–A–F–G–K–M',
              text: 'Im **Hertzsprung-Russell-Diagramm (HRD)** wird die **Leuchtkraft** nach oben und die **Oberflächentemperatur** nach **links** (!) aufgetragen — historisch stehen also die **heißesten blauen Sterne links** und die **kühlsten roten Sterne rechts**! Die sieben **Spektralklassen** von heiß nach kühl lauten **O – B – A – F – G – K – M** (Merkspruch: *„Oh Be A Fine Girl/Guy, Kiss Me“*). Unsere Sonne ist ein mittelgroßer **G-Stern** (genauer G2V, $5.800\\,\\text{K}$). Fast 90 % aller Sterne liegen auf der diagonalen **Hauptreihe** (von oben links = heiß, hell & massereich bis unten rechts = kühl, schwach & massearm). Oben rechts thronen die **Roten Riesen & Überriesen** (kühl, aber gigantisch groß!), unten links sitzen die winzigen, heißen **Weißen Zwerge**.',
              analogy: 'Die Hauptreihe ist das stabile „Erwachsenenleben“ eines Sterns; Riesen-Ast und Weißer-Zwerg-Ecke sind seine späten Lebensphasen.',
              takeaway: 'HRD: links heiß (O), rechts kühl (M)! Hauptreihe = H-Fusion; oben rechts = Rote Riesen; unten links = Weiße Zwerge.',
              pitfall: 'Die klassische Prüfungsfalle: Im HRD wächst die Temperatur **von rechts nach links** — niemals verwechseln!',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Wo im Hertzsprung-Russell-Diagramm findest du einen **kühlen, aber extrem leuchtkräftigen Roten Überriesen** wie Beteigeuze?',
                options: [
                  'Unten links (heiß & lichtschwach)',
                  'Oben rechts (kühl & extrem hell dank riesiger Fläche)',
                  'Oben links (heiß & hell)',
                ],
                correct: 1,
                why: 'Kühl = weit **rechts** (Klasse M), extrem leuchtkräftig = weit **oben** → der Riesen-/Überriesen-Bereich liegt **oben rechts**!',
              },
            },
            {
              title: 'Lebe schnell, stirb jung: Die Hauptreihen-Lebensdauer',
              text: 'Man könnte meinen, ein 10-mal schwererer Stern habe 10-mal mehr Brennstoff und lebe deshalb 10-mal länger — tatsächlich ist das **genaue Gegenteil** wahr! Auf der Hauptreihe wächst die Leuchtkraft (also der Brennstoffverbrauch!) dramatisch mit der Masse: näherungsweise **$L \\propto M^{3{,}5}$**. Da der Brennstoffvorrat nur proportional zu $M$ ist, sinkt die Lebensdauer radikal: **$\\tau \\approx 10\\,\\text{Mrd. Jahre} \\cdot \\left(\\frac{M}{M_\\odot}\\right)^{-2{,}5}$**! Ein $10\\,M_\\odot$-Stern verheizt seinen gesamten Wasserstoff in nur **~30 Millionen Jahren**! Unsere Sonne ($1\\,M_\\odot$) leuchtet gemächliche **10 Milliarden Jahre** — und ein kleiner **Roter Zwerg** ($0{,}2\\,M_\\odot$, Klasse M) brennt über **eine Billion Jahre** (länger als das gesamte bisherige Alter des Universums!).',
              analogy: 'Ein Sportwagen mit doppelt so großem Tank, der aber 100-mal mehr Benzin pro Kilometer schluckt, bleibt viel früher liegen als ein sparsamer Kleinwagen!',
              takeaway: 'Die Masse bestimmt das Schicksal: Je massereicher ein Stern, desto explosiver sein Energieverbrauch und desto **kürzer** sein Leben ($\\tau \\propto M^{-2,5}$).',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Kein einziger massearmer Roter Zwerg (Klasse M, z. B. $0{,}2\\,M_\\odot$) hat seit dem Urknall vor 13,8 Milliarden Jahren bisher seinen Wasserstoff-Vorrat aufgebraucht.',
                answer: true,
                why: 'Faszinierend, aber wahr! Mit Lebensdauern von hunderten Milliarden bis Billionen Jahren sind alle jemals geborenen Roten Zwerge heute noch kosmische Babys!',
              },
            },
          ],
          figures: [
            {
              caption: 'Von der kalten Staubwolke zum leuchtenden Stern mit Planetensystem.',
              diagram: {
                type: 'flow',
                title: 'Geburt eines Sterns',
                steps: [
                  'Kalte Molekülwolke (~15 K)',
                  'Jeans-Kollaps durch Gravitation',
                  'Protostern + Akkretionsscheibe',
                  'Kern erreicht ~10 Mio. K',
                  'Zündung H-Fusion → Hauptreihe',
                ],
              },
            },
            {
              caption: 'Hauptreihen-Lebensdauer τ(M) = 10 / M^2,5: Schon bei 2 Sonnenmassen stürzt die Lebenszeit auf unter 2 Milliarden Jahre ab!',
              diagram: {
                type: 'plot',
                title: 'Lebensdauer auf der Hauptreihe (in Mrd. Jahren)',
                x: { label: 'Sternmasse M (M☉)', min: 0.5, max: 4 },
                y: { label: 'Lebensdauer τ (Mrd. Jahre)', min: 0, max: 60 },
                functions: [{ label: 'τ = 10 / M^2,5', expr: '10 / (x^2.5)' }],
                points: [
                  { x: 0.5, label: '0,5 M☉ → ~57 Mrd. J' },
                  { x: 1, label: 'Sonne (1 M☉ → 10 Mrd. J)' },
                  { x: 2, label: 'Sirius (2 M☉ → 1,8 Mrd. J)' },
                ],
              },
            },
            {
              caption: 'Die sieben Spektralklassen O–B–A–F–G–K–M von den heißesten blauen bis zu den kühlsten roten Sternen.',
              diagram: {
                type: 'table',
                title: 'Spektralklassen (Oh Be A Fine Girl/Guy, Kiss Me)',
                headers: ['Klasse', 'Farbe', 'Temperatur', 'Beispiel'],
                rows: [
                  ['O', 'Tiefblau', '> 30.000 K', 'Alnitak (Orion)'],
                  ['B', 'Blau-Weiß', '10.000–30.000 K', 'Rigel, Spica'],
                  ['A', 'Weiß', '7.500–10.000 K', 'Sirius A, Wega'],
                  ['F', 'Gelb-Weiß', '6.000–7.500 K', 'Prokyon, Polarstern'],
                  ['G', 'Weiß-Gelb', '5.200–6.000 K', 'Sonne (G2V)'],
                  ['K', 'Orange', '3.700–5.200 K', 'Arktur, Aldebaran'],
                  ['M', 'Rot', '< 3.700 K', 'Proxima Centauri, Beteigeuze'],
                ],
              },
            },
          ],
          example: {
            problem: 'Der helle Stern **Sirius A** hat rund die doppelte Sonnenmasse ($M = 2\\,M_\\odot$). Schätze seine Hauptreihen-Lebensdauer mit $\\tau = 10\\,\\text{Mrd. Jahre} / M^{2{,}5}$ ab und vergleiche sie mit der Sonne!',
            steps: [
              'Potenz berechnen: $2^{2{,}5} = 2^2 \\cdot \\sqrt{2} \\approx 4 \\cdot 1{,}414 = 5{,}66$.',
              'Lebensdauer: $\\tau \\approx \\frac{10\\,\\text{Mrd. Jahre}}{5{,}66} \\approx 1{,}77\\,\\text{Mrd. Jahre}$.',
              'Bedeutung für Astrobiologie: Auf einem Planeten um Sirius A hätte komplexes Leben (auf der Erde dauerte es ~4 Milliarden Jahre!) kaum genug Zeit, bevor der Stern zum Riesen wird!',
            ],
            answer: 'Sirius A lebt nur rund `1,8 Milliarden Jahre` auf der Hauptreihe — weniger als ein Fünftel der Sonnenlebensdauer!',
          },
          labs: [
            {
              type: 'formula',
              title: 'Lebensdauer-Rechner: τ = 10 / M^2,5',
              expr: '10 / (M^2.5)',
              vars: [
                { name: 'M', label: 'Sternmasse M', min: 0.4, max: 5, step: 0.1, value: 1, unit: 'M☉' },
              ],
              plot: 'M',
              result: { label: 'Lebensdauer τ', unit: 'Mrd. J' },
              ask: 'Teste M = 0,5 M☉, 1,0 M☉ und 2,5 M☉ und erlebe, wie extrem empfindlich die Lebenszeit von der Masse abhängt.',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne die sieben Spektralklassen im HRD von der **heißesten** (links) zur **kühlsten** (rechts)!',
              items: ['O (> 30.000 K, tiefblau)', 'B (blau-weiß)', 'A (weiß)', 'F (gelb-weiß)', 'G (Sonne, ~5.800 K)', 'K (orange)', 'M (< 3.700 K, rot)'],
              hints: ['Merkspruch: „Oh Be A Fine Girl/Guy, Kiss Me“!'],
              explain: 'O–B–A–F–G–K–M ist die universelle Temperaturskala der Stellar-Astrophysik.',
            },
            {
              type: 'tune',
              afterBite: 2,
              level: 2,
              prompt: 'Slider-Mission (Astrobiologie-Check): Finde eine Sternmasse $M$, deren Hauptreihen-Lebensdauer $\\tau$ mindestens **20 Milliarden Jahre** beträgt (doppelt so lang wie unsere Sonne!).',
              expr: '10 / (M^2.5)',
              vars: [
                { name: 'M', label: 'Sternmasse M', min: 0.3, max: 4.0, step: 0.05, init: 2.0, unit: 'M☉' },
              ],
              result: { label: 'Lebensdauer τ', unit: 'Mrd. J' },
              plot: { xVar: 'M', min: 0.3, max: 4.0 },
              goal: { kind: 'above', value: 20, claim: 'Erreiche τ ≥ 20 Milliarden Jahre' },
              predictFirst: {
                q: 'In welche Richtung musst du die Sternmasse $M$ schieben, um eine **längere** Lebensdauer zu erreichen?',
                options: [
                  'Zu kleinerer Masse $M < 1\\,M_\\odot$ (K- und M-Sterne sind extrem sparsam)',
                  'Zu größerer Masse $M > 1\\,M_\\odot$ (mehr Brennstoff)',
                  'Die Masse hat kaum Einfluss auf die Lebensdauer',
                ],
                correct: 0,
              },
              hints: ['Schiebe $M$ unter $0{,}75\\,M_\\odot$ — z. B. liefert $M = 0{,}7\\,M_\\odot$ schon $\\approx 24{,}4\\,\\text{Mrd. Jahre}$!'],
              explain: 'Schon ein nur $30\\,\\%$ leichterer K-Zwerg ($0{,}7\\,M_\\odot$) leuchtet über 24 Milliarden Jahre stabil!',
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Ordne die Sterntypen ihrer richtigen Heimat im Hertzsprung-Russell-Diagramm (oder darunter) zu.',
              groups: ['Hauptreihe', 'Rote Riesen (oben rechts)', 'Weiße Zwerge (unten links)'],
              items: [
                { text: 'Unsere Sonne (G2V, H-Fusion im Kern)', group: 0 },
                { text: 'Proxima Centauri (M-Zwerg, unten rechts)', group: 0 },
                { text: 'Beteigeuze & Aldebaran (kühl, aber gigantischer Radius)', group: 1 },
                { text: 'Aufgeblähte Spätphase nach H-Erschöpfung im Kern', group: 1 },
                { text: 'Sirius B (heiß ~25.000 K, aber nur erdgroß)', group: 2 },
                { text: 'Extrem lichtschwache, ausgeglühte Sternkerne', group: 2 },
              ],
              hints: ['Hauptreihe = stabiles H-Brennen; oben rechts = kühl & groß; unten links = heiß & winzig.'],
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Welcher Spektralklasse gehört unsere Sonne ($T \\approx 5.800\\,\\text{K}$) an?',
              answer: {
                type: 'choice',
                value: 'G (G2V)',
                options: ['O (O2V)', 'A (A1V)', 'G (G2V)', 'M (M5V)'],
              },
              hints: ['Erinnere dich an O–B–A–F–**G**–K–M — die Sonne sitzt ziemlich in der Mitte!'],
              steps: ['Bei $5.800\\,\\text{K}$ liegt die Sonne in Spektralklasse **G** (genauer G2V, Leuchtkraftklasse V = Hauptreihe).'],
            },
            {
              type: 'spotError',
              level: 3,
              prompt: 'Boss-Check: Finde den entscheidenden astrophysikalischen Fehler in dieser HRD-Zusammenfassung.',
              steps: [
                'Sterne entstehen durch den Jeans-Kollaps kalter Molekülwolken, sobald die Gravitation den Gasdruck überwindet.',
                'Im Hertzsprung-Russell-Diagramm liegen die heißesten O-Sterne links und die kühlsten M-Sterne rechts.',
                'Weil blaue O-Sterne bis zu 50-mal mehr Wasserstoff enthalten als unsere Sonne, bleiben sie auch deutlich länger auf der Hauptreihe als die Sonne.',
              ],
              errorIndex: 2,
              fixes: [
                'Genau umgekehrt! Da die Leuchtkraft extrem steil mit der Masse wächst (L ∝ M^3,5), verbrauchen O-Sterne ihren Vorrat in wenigen Millionen Jahren — viel kürzer als die Sonne!',
                'Im HRD stehen die heißesten O-Sterne ganz rechts.',
                'Sterne entstehen aus heißen, dünnen Gaswolken ohne Schwerkraft.',
              ],
              correctFix: 0,
              hints: ['Lebe schnell, stirb jung: Wie verhält sich $\\tau \\propto M^{-2,5}$ bei großen Massen?'],
            },
          ],
        }),
      },

      /* ---------- Lektion 11 ---------- */
      {
        id: 'sast-l11',
        title: 'Tod sonnenähnlicher Sterne',
        goal: 'Den Entwicklungsweg der Sonne über Roten Riesen, Heliumflash und Planetarischen Nebel bis zum Weißen Zwerg verfolgen und den Elektronen-Entartungsdruck sowie die Chandrasekhar-Grenze (1,4 M☉) erklären.',
        set: makeSet('sast-l11-set', now, {
          kind: 'math',
          topic: 'Roter Riese, Planetarischer Nebel & Weißer Zwerg',
          intro: 'In rund 5 Milliarden Jahren geht unserer Sonne im Kern der Wasserstoff aus — wird sie explodieren? Nein! Ihr Ende ist leiser, poetischer und quantenmechanisch verblüffend.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Chronik der fernen Sonnenzukunft',
            role: 'Stellar-Evolutionsforscher',
            setting: 'Du rekonstruierst das Schicksal sonnenähnlicher Sterne (bis ca. $8\\,M_\\odot$) — vom Aufblähen zum Roten Riesen bis zur quantenmechanischen Stabilität eines Weißen Zwergs.',
            goal: 'Drei-Alpha-Prozess, Planetarischen Nebel, Elektronen-Entartungsdruck und die Chandrasekhar-Grenze ($1{,}4\\,M_\\odot$) souverän erklären.',
          },
          glossary: [
            { term: 'Drei-Alpha-Prozess', def: 'Kernfusion bei ~100 Mio. K, bei der drei Helium-4-Kerne (Alpha-Teilchen) zu einem Kohlenstoff-12-Kern verschmelzen.' },
            { term: 'Planetarischer Nebel', def: 'Leuchtende, expandierende Gashülle, die ein sterbender Roter Riese ins All abstößt (hat nichts mit Planeten zu tun!).' },
            { term: 'Elektronen-Entartungsdruck', def: 'Quantenmechanischer Gegendruck (Pauli-Ausschlussprinzip), der Weiße Zwerge auch ohne Kernfusion vor dem Kollaps bewahrt.' },
            { term: 'Chandrasekhar-Grenze (1,4 M☉)', def: 'Maximale Masse eines stabilen Weißen Zwergs (~1,4 Sonnenmassen) — darüber bricht der Entartungsdruck zusammen.' },
          ],
          bites: [
            {
              title: 'Roter Riese, Heliumflash & Drei-Alpha-Prozess',
              text: 'Nach rund 10 Milliarden Jahren ist der Wasserstoff im Sonnenkern zu Helium verbraucht. Der Heliumkern besitzt nun keinen Strahlungsdruck mehr und **kontrahiert**, wodurch er sich stark aufheizt. Rund um den Kern zündet eine heiße **Wasserstoff-Schale**, die enorm viel Energie freisetzt: Die äußere Hülle der Sonne bläht sich auf mehr als das **100-Fache** auf — sie wird zum **Roten Riesen** (Merkur und Venus werden sicher verschluckt, die Erde zumindest zu verbranntem Fels!). Erreicht der schrumpfende Kern schließlich **~100 Millionen Kelvin**, zündet schlagartig das Heliumbrennen (**Heliumflash**): Im **Drei-Alpha-Prozess** verschmelzen **3 Helium-4-Kerne** zu **1 Kohlenstoff-12-Kern ($^{12}\\text{C}$)** (und durch Einfang eines weiteren Heliums auch zu Sauerstoff $^{16}\\text{O}$)!',
              analogy: 'Ein schrumpfender Kern heizt den äußeren Mantel paradoxerweise so heftig auf, dass die Hülle wie ein Heißluftballon riesengroß wird — und dabei an der Oberfläche abkühlt (rot!).',
              takeaway: 'H-Erschöpfung → Kern schrumpft, Hülle bläht sich zum Roten Riesen auf → bei ~100 Mio. K fusioniert der Drei-Alpha-Prozess $3\\,^4\\text{He} \\to {}^{12}\\text{C}$.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches lebenswichtige Element entsteht als Hauptprodukt des **Drei-Alpha-Prozesses** in Roten Riesen?',
                options: ['Eisen (Fe)', 'Kohlenstoff (C)', 'Gold (Au)'],
                correct: 1,
                why: 'Drei Heliumkerne (Massenzahl $3 \\times 4 = 12$) bilden einen **Kohlenstoff-12-Kern** — der Kohlenstoff in deinem Körper stammt aus alten Roten Riesen!',
              },
            },
            {
              title: 'Planetarischer Nebel & der erdgroße Weiße Zwerg',
              text: 'Ist auch das Helium im Kern zu Kohlenstoff und Sauerstoff verschmolzen, reicht die Masse der Sonne nicht aus, um Kohlenstoff zu zünden (dafür bräuchte es ~600 Mio. K). Der Stern wird instabil, pulsiert stark und stößt seine gesamte äußere Hülle sanft ins All ab. Die intensive UV-Strahlung des freigelegten, extrem heißen Kerns bringt das Gas zum Leuchten: ein farbenprächtiger **Planetarischer Nebel** (z. B. der Ringnebel M57 — der Name ist historisch, weil die runden Scheibchen in alten Teleskopen an Planeten erinnerten!). Zurück bleibt der nackte Kohlenstoff-Sauerstoff-Kern: ein **Weißer Zwerg**! Er packt mehr als eine halbe Sonnenmasse auf das Volumen der **Erde** — ein einziger Teelöffel seiner Materie wiegt mehrere **Tonnen**!',
              analogy: 'Ein Weißer Zwerg ist die heiße, extrem verdichtete Restglut eines erloschenen Lagerfeuers — er erzeugt keine neue Wärme mehr und kühlt über Milliarden Jahre langsam aus.',
              takeaway: 'Sonnenähnliche Sterne (< 8 M☉) explodieren NICHT als Supernova, sondern bilden einen Planetarischen Nebel und einen erdgroßen Weißen Zwerg.',
              contrast: {
                myth: 'Planetarische Nebel sind Gaswolken, aus denen gerade neue Planeten entstehen.',
                reality: 'Es ist genau andersherum: Ein Planetarischer Nebel ist das leuchtende Abschiedsgeschenk eines **sterbenden** Sterns (und reichert das All mit Kohlenstoff & Stickstoff für künftige Generationen an!).',
                why: 'William Herschel prägte den Namen im 18. Jahrhundert allein wegen der runden, planetenähnlichen Erscheinung im kleinen Teleskop.',
              },
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Unsere Sonne wird am Ende ihres Lebens zu einem Weißen Zwerg von ungefähr Erdgröße schrumpfen.',
                answer: true,
                why: 'Ja! Rund $0{,}55\\,M_\\odot$ zusammengepresst auf etwa Erd-Durchmesser (~12.000 km) — ein kosmischer Diamant-ähnlicher Kohlenstoff-Sauerstoff-Kristall!',
              },
            },
            {
              title: 'Elektronen-Entartungsdruck & die Chandrasekhar-Grenze ($1{,}4\\,M_\\odot$)',
              text: 'Im Weißen Zwerg findet keine Kernfusion mehr statt — was verhindert dann, dass ihn seine gigantische Schwerkraft zu einem Punkt zerquetscht? Die Rettung kommt aus der **Quantenmechanik**: Nach dem **Pauli-Ausschlussprinzip** dürfen sich niemals zwei identische Elektronen im selben Quantenzustand aufhalten. Presst die Gravitation sie extrem eng zusammen, wehren sich die Elektronen mit einem gewaltigen, temperaturunabhängigen Gegendruck — dem **Elektronen-Entartungsdruck**! Doch 1930 berechnete der erst 19-jährige **Subrahmanyan Chandrasekhar** ein absolutes Limit: Übersteigt die Masse eines Weißen Zwergs die **Chandrasekhar-Grenze von $1{,}4\\,M_\\odot$**, versagt selbst der Elektronen-Entartungsdruck (die Elektronen erreichen nahe Lichtgeschwindigkeit)! In Doppelsternsystemen führt das Überschreiten dieser Grenze zur thermonuklearen Explosion einer **Typ-Ia-Supernova**!',
              analogy: 'Stell dir ein vollbesetztes Theater vor (Pauli-Prinzip): Jeder Platz darf nur einmal belegt sein — neue Gäste müssen gezwungenermaßen auf immer energiereichere Ränge ausweichen!',
              takeaway: 'Elektronen-Entartungsdruck (Pauli-Prinzip) trägt Weiße Zwerge bis maximal **$1{,}4\\,M_\\odot$** (Chandrasekhar-Grenze) — darüber Kollaps / Typ-Ia-Supernova!',
              check: {
                type: 'choice',
                q: 'Wo liegt die **Chandrasekhar-Grenze**, also die maximale Masse eines stabilen Weißen Zwergs?',
                options: ['Bei 0,08 Sonnenmassen', 'Bei rund 1,4 Sonnenmassen', 'Bei 25 Sonnenmassen'],
                correct: 1,
                why: 'Bei exakt ca. **$1{,}4\\,M_\\odot$**! Weil jeder explodierende Weiße Zwerg bei fast derselben Masse detoniert, sind **Typ-Ia-Supernovae** so hervorragende Standardkerzen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die fünf Stationen im Lebenslauf eines sonnenähnlichen Sterns.',
              diagram: {
                type: 'flow',
                title: 'Entwicklung der Sonne (1 M☉)',
                steps: [
                  'Hauptreihe (~10 Mrd. J)',
                  'Roter Riese (H-Schalenbrennen)',
                  'Heliumflash & Drei-Alpha (He → C)',
                  'Planetarischer Nebel (Hülle weg)',
                  'Weißer Zwerg (erdgroß, C/O)',
                ],
              },
            },
            {
              caption: 'Wie dramatisch sich unsere Sonne in Radius, Temperatur und Dichte verwandelt.',
              diagram: {
                type: 'compare',
                title: 'Sonne heute vs. Roter Riese vs. Weißer Zwerg',
                columns: [
                  {
                    title: 'Sonne heute & Roter Riese',
                    items: [
                      'Heute: 1 R☉, 5.800 K, H-Fusion im Kern',
                      'Roter Riese: > 100 R☉, ~3.500 K (rot!)',
                      'Leuchtkraft steigt auf > 1.000 L☉',
                      'Hülle wird extrem dünn abgestoßen',
                    ],
                  },
                  {
                    title: 'Weißer Zwerg (Endstadium)',
                    items: [
                      'Radius nur ~0,01 R☉ (Erdgröße!)',
                      'Anfangs extrem heiß (> 30.000 K), dann Auskühlung',
                      'Dichte: ~1 Tonne pro cm³ (Teelöffel!)',
                      'Stabil durch Elektronen-Entartungsdruck (≤ 1,4 M☉)',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Weißer Zwerg hat die halbe Masse der Sonne ($M \\approx 1{,}0 \\cdot 10^{30}\\,\\text{kg}$) bei einem Radius von $R = 6.000\\,\\text{km}$ ($6 \\cdot 10^6\\,\\text{m}$, ähnlich der Erde). Berechne seine mittlere Dichte $\\rho = M / V$ und vergleiche sie mit Wasser ($1.000\\,\\text{kg/m}^3$)!',
            steps: [
              'Kugelvolumen berechnen: $V = \\frac{4}{3}\\pi R^3 \\approx 4{,}19 \\cdot (6 \\cdot 10^6\\,\\text{m})^3 = 4{,}19 \\cdot 2{,}16 \\cdot 10^{20}\\,\\text{m}^3 \\approx 9{,}05 \\cdot 10^{20}\\,\\text{m}^3$.',
              'Mittlere Dichte: $\\rho = \\frac{1{,}0 \\cdot 10^{30}\\,\\text{kg}}{9{,}05 \\cdot 10^{20}\\,\\text{m}^3} \\approx 1{,}1 \\cdot 10^9\\,\\text{kg/m}^3$.',
              'Umrechnung auf 1 Kubikzentimeter ($1\\,\\text{cm}^3 = 10^{-6}\\,\\text{m}^3$): $1{,}1 \\cdot 10^3\\,\\text{kg/cm}^3 = 1{,}1\\,\\text{Tonnen pro cm}^3$!',
            ],
            answer: 'Die Dichte beträgt rund `1,1 Milliarden kg/m³` — etwa eine Million Mal dichter als Wasser (über 1 Tonne pro Würfelzucker-Größe)!',
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              level: 1,
              prompt: 'Bringe die späten Lebensphasen unserer Sonne in die richtige zeitliche Reihenfolge!',
              items: [
                'Hauptreihenstern (stabile H-Fusion im Kern)',
                'Aufblähen zum Roten Riesen',
                'Heliumflash & Drei-Alpha-Prozess (Helium → Kohlenstoff)',
                'Abstoßung der Hülle als Planetarischer Nebel',
                'Auskühlender Weißer Zwerg (~Erdgröße)',
              ],
              hints: ['Erst Hauptreihe, dann Roter Riese, dann Heliumbrennen, schließlich Planetarischer Nebel und Weißer Zwerg.'],
              explain: 'Exakt so verläuft der ruhige, aber dramatische Lebensabend jedes sonnenähnlichen Sterns.',
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Wie viele Helium-4-Kerne ($^4\\text{He}$) verschmelzen beim **Drei-Alpha-Prozess** im Kern eines Roten Riesen zu **einem** Kohlenstoff-12-Kern ($^{12}\\text{C}$)?',
              answer: { type: 'number', value: '3', tolerance: 0.05 },
              hints: ['Ein Alpha-Teilchen ist ein $^4\\text{He}$-Kern — der Name „Drei-Alpha-Prozess“ verrät es bereits!'],
              steps: ['$3 \\cdot {}^4\\text{He} \\to {}^{12}\\text{C}$ (Massenzahl $3 \\cdot 4 = 12$) — genau **3** Heliumkerne.'],
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Ergänze die physikalischen Schlüsselbegriffe zum Weißen Zwerg.',
              text: 'Da im Weißen Zwerg keine Kernfusion mehr brennt, verhindert allein der quantenmechanische {{1}} (nach dem Pauli-Prinzip) den Gravitationskollaps. Die maximale Masse eines Weißen Zwergs heißt {{2}}-Grenze und liegt bei rund {{3}} Sonnenmassen.',
              gaps: [['Elektronen-Entartungsdruck', 'Entartungsdruck'], ['Chandrasekhar'], ['1,4', '1.4']],
              distractors: ['Strahlungsdruck', 'Kepler', '8,0'],
              hints: ['Quantenmechanik: Elektronen-Entartungsdruck; indischer Astrophysiker: Chandrasekhar; Wert: $1{,}4\\,M_\\odot$.'],
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Finde den weitverbreiteten Irrtum in dieser Vorhersage über das Ende unserer Sonne.',
              steps: [
                'In etwa 5 Milliarden Jahren geht unserer Sonne im Kern der Wasserstoff aus und sie dehnt sich zum Roten Riesen aus.',
                'Anschließend fusioniert sie im Drei-Alpha-Prozess Helium zu Kohlenstoff und Sauerstoff.',
                'Danach explodiert die Sonne in einer gewaltigen Supernova und hinterlässt ein Schwarzes Loch.',
              ],
              errorIndex: 2,
              fixes: [
                'Unsere Sonne ist mit 1 M☉ viel zu leicht für eine Kernkollaps-Supernova (ab ~8 M☉) — sie stößt ihre Hülle als Planetarischen Nebel ab und endet als Weißer Zwerg!',
                'Die Sonne besitzt gar keinen Wasserstoff im Kern.',
                'Die Sonne verwandelt sich am Ende in einen Gasriesen wie Jupiter.',
              ],
              correctFix: 0,
              hints: ['Ab welcher Sternmasse gibt es erst eine Kernkollaps-Supernova?'],
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Weiße Zwerge, Planetarische Nebel und die Chandrasekhar-Grenze sind **richtig**?',
              options: [
                'Planetarische Nebel bestehen aus der abgestoßenen Hülle sterbender Sterne und haben nichts mit Planetenentstehung zu tun.',
                'Ein Weißer Zwerg hat etwa die Größe der Erde, aber die Masse eines halben bis ganzen Sterns.',
                'Überschreitet ein Weißer Zwerg in einem Doppelstern durch Massezufluss die Chandrasekhar-Grenze (~1,4 M☉), kann er als Typ-Ia-Supernova explodieren.',
                'Weiße Zwerge betreiben in ihrem Inneren weiterhin stabile Eisen-Fusion.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Findet in einem Weißen Zwerg überhaupt noch Kernfusion statt?'],
              explain: 'Aussagen 1–3 sind astrophysikalisch exakt! In einem Weißen Zwerg ist die Kernfusion vollständig erloschen.',
            },
          ],
        }),
      },

      /* ---------- Lektion 12 ---------- */
      {
        id: 'sast-l12',
        title: 'Massereiche Sterne, Supernovae & Neutronensterne',
        goal: 'Die Zwiebelschalen-Fusion bis zum Eisenkern, den Mechanismus der Kernkollaps-Supernova, Neutronensterne (Pulsare & Magnetare) sowie die Entstehung schwerer Elemente (Gold/Platin via Kilonova) verstehen.',
        set: makeSet('sast-l12-set', now, {
          kind: 'math',
          topic: 'Zwiebelschalen-Fusion, Supernovae, Pulsare & Kilonovae',
          intro: 'Das Eisen in deinem Blut entstand in sterbenden Riesensternen — und das Gold in einem Ring wurde bei der Kollision zweier Neutronensterne geschmiedet! Willkommen im extremsten Labor des Kosmos.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Woher kommen die Atome unseres Körpers?',
            role: 'Nukleare Astrophysikerin',
            setting: 'Du verfolgst die letzten Tage eines 15-Sonnenmassen-Überriesen — vom Siliziumbrennen über die Millisekunden-Katastrophe des Eisenkerns bis zum kosmischen Goldschmied Kilonova.',
            goal: 'Zwiebelschalen-Aufbau, Eisen-Grenze, Pulsare/Magnetare und r-Prozess-Nukleosynthese komplett durchdringen.',
          },
          glossary: [
            { term: 'Kernkollaps-Supernova (Typ II)', def: 'Katastrophale Explosion eines massereichen Sterns (≥ 8 M☉), wenn sein Eisenkern in Millisekunden zusammenbricht.' },
            { term: 'Neutronenstern', def: 'Extrem dichter Überrest nach einer Supernova: ~1,4–2,2 Sonnenmassen komprimiert auf nur ~20 km Durchmesser!' },
            { term: 'Pulsar', def: 'Schnell rotierender, magnetisierter Neutronenstern, dessen Strahlungskegel wie ein kosmischer Leuchtturm über die Erde streicht.' },
            { term: 'Kilonova', def: 'Leuchtkräftige Verschmelzung zweier Neutronensterne — Hauptquelle für schwere r-Prozess-Elemente wie Gold, Platin und Uran.' },
          ],
          hook: {
            title: 'Erst tippen: Warum endet die Kernfusion selbst in den größten Sternen unausweichlich bei Eisen?',
            text: 'Ein massereicher Stern ($15\\,M_\\odot$) fusioniert nacheinander Wasserstoff → Helium → Kohlenstoff → Neon → Sauerstoff → Silizium → **Eisen ($^{56}\\text{Fe}$)**. Doch sobald sich ein Eisenkern bildet, stürzt der gesamte Stern innerhalb von Sekunden zusammen! Warum stoppt die Fusion ausgerechnet bei **Eisen**?',
            analogy: 'Bis zum Eisen gleicht jede Fusion dem Bergabrollen (sie liefert Energie) — hinter dem Eisen geht es plötzlich steil bergauf!',
            check: {
              type: 'choice',
              q: 'Warum bricht die Energieversorgung eines Riesensterns ab, sobald sich im Zentrum Eisen ansammelt?',
              options: [
                'Weil Eisenkerne die höchste Bindungsenergie pro Nukleon haben — weitere Fusion **verbraucht** Energie, statt welche freizusetzen!',
                'Weil Eisen sofort zu Eis gefriert',
                'Weil Eisen zu leicht ist und aus dem Stern schwebt',
              ],
              correct: 0,
              why: 'Genau! **Eisen ($^{56}\\text{Fe}$)** sitzt auf dem Gipfel der Kernbindungsenergie-Kurve: Sowohl leichtere Kerne zu fusionieren als auch schwerere (wie Uran) zu spalten liefert Energie — aber Eisen zu fusionieren **schluckt** Energie und löscht das Sternfeuer augenblicklich aus!',
            },
          },
          bites: [
            {
              title: 'Zwiebelschalen-Fusion & der tödliche Eisenkern',
              text: 'Sterne ab etwa **$8\\,M_\\odot$** erreichen in ihrem Kern Milliarden Kelvin und zünden immer schwerere Fusionsstufen — jede drastisch kürzer als die vorherige! Im Inneren entsteht eine **Zwiebelschalen-Struktur** aus Wasserstoff, Helium, Kohlenstoff, Neon/Sauerstoff und Silizium rund um einen wachsenden **Eisenkern**. Während Wasserstoff Millionen Jahre brennt, dauert das **Siliziumbrennen zu Eisen nur wenige Tage**! Sobald der Eisenkern die Chandrasekhar-Grenze ($\\sim 1{,}4\\,M_\\odot$) überschreitet, gibt es keine Energiequelle mehr: In weniger als **einer Sekunde** stürzt der erdgroße Eisenkern mit bis zu **25 % Lichtgeschwindigkeit** auf einen Durchmesser von nur **20 Kilometern** zusammen!',
              analogy: 'Ein Kartenhaus, dem plötzlich das unterste Fundament weggezogen wird — Millionen Jahre Aufbau kollabieren in einem Wimpernschlag!',
              takeaway: 'Massereiche Sterne ($\\ge 8\\,M_\\odot$) fusionieren in Zwiebelschalen bis Eisen; Eisen-Fusion kostet Energie → sofortiger Kernkollaps!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie lange dauert die letzte Brennphase (**Siliziumbrennen** zu Eisen) im Kern eines 15-Sonnenmassen-Sterns typischerweise?',
                options: ['Rund 1 Milliarde Jahre', 'Rund 1 Million Jahre', 'Nur wenige Tage (bis etwa 1 Tag)!'],
                correct: 2,
                why: 'Jede schwerere Fusionsstufe liefert weniger Energie pro Gramm und braucht extremere Hitze — das Siliziumbrennen ist in buchstäblich **einigen Tagen** vorbei!',
              },
            },
            {
              title: 'Supernova, Neutronensterne, Pulsare & Magnetare',
              text: 'Beim Kollaps werden Elektronen mit unglaublicher Gewalt in die Protonen gepresst ($p + e^- \\to n + \\nu_e$) — es entsteht eine gigantische Flut aus **Neutrinos** (sie tragen **99 %** der gesamten Supernova-Energie davon!). Prallen die nachstürzenden Außenschichten an diesem steinharten, atomkerndichten **Neutronenkern** ab und werden von der Neutrino-Schockwelle nach außen geschleudert, erstrahlt eine **Kernkollaps-Supernova (Typ II)** — kurzzeitig heller als eine **ganze Galaxie** aus 100 Milliarden Sternen! Zurück bleibt (bei $\\sim 8\\text{–}25\\,M_\\odot$) ein **Neutronenstern**: $1{,}4\\text{–}2{,}2\\,M_\\odot$ auf nur **~20 km Durchmesser** (1 Teelöffel wiegt **Hunderte Millionen Tonnen**!). Durch Drehimpulserhaltung dreht er sich bis zu **700-mal pro Sekunde** und fegt als **Pulsar** Radiostrahlen wie ein Leuchtturm durchs All; extrem magnetisierte Varianten heißen **Magnetare**. War der Stern noch massereicher ($\\gtrsim 25\\,M_\\odot$), hält nicht einmal der Neutronen-Entartungsdruck stand — es entsteht ein **Schwarzes Loch**!',
              analogy: 'Wenn die Eiskunstläuferin ihre Arme von $700.000\\,\\text{km}$ auf $10\\,\\text{km}$ Radius anzieht, explodiert ihre Drehgeschwindigkeit auf hunderte Umdrehungen pro Sekunde!',
              takeaway: 'Kernkollaps-Supernova → 99 % Neutrinos + Neutronenstern (~20 km, Pulsar/Magnetar) oder ab $\\gtrsim 25\\,M_\\odot$ Schwarzes Loch.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Ein Neutronenstern hat etwa den Durchmesser einer Großstadt (~20 km), enthält aber mehr Masse als unsere gesamte Sonne.',
                answer: true,
                why: 'Ja! Er besteht aus Materie mit der Dichte eines Atomkerns — stabilisiert durch den quantenmechanischen Neutronen-Entartungsdruck!',
              },
            },
            {
              title: 'Woher kommen Gold & Platin? Kilonovae & Sternenstaub!',
              text: 'Der Urknall erzeugte fast nur **Wasserstoff und Helium**. Normale Sternfusion schmiedet die lebenswichtigen Elemente bis zum **Eisen** (Kohlenstoff, Sauerstoff, Stickstoff, Kalzium, Eisen). Doch woher stammen alle Elemente **schwerer als Eisen** — wie **Silber, Gold, Platin und Uran**? Sie entstehen durch extrem schnellen Neutroneneinfang (**r-Prozess**)! 2017 beobachteten Gravitationswellendetektoren (LIGO/Virgo) und Teleskope weltweit erstmals live das Ereignis **GW170817**: die Kollision zweier Neutronensterne — eine **Kilonova**! Dabei wurden in Sekundenbruchteilen mehrere **Erdmassen an reinem Gold und Platin** geschmiedet und ins All geschleudert. Jeder Mensch besteht buchstäblich aus Wasserstoff vom Urknall, Kohlenstoff/Sauerstoff aus Sternen und schwersten Elementen aus Supernovae und Kilonovae!',
              analogy: 'Sterne sind die Bäckereien für die leichten Elemente bis Eisen — aber für Gold und Platin braucht das Universum die extremste Schmiede überhaupt: kollidierende Neutronensterne!',
              takeaway: 'Urknall → H & He; Sterne → C bis Fe; Supernovae & Neutronenstern-Kollisionen (Kilonovae, r-Prozess) → Gold, Platin & Uran!',
              check: {
                type: 'choice',
                q: 'Welches kosmische Extremereignis gilt seit der Beobachtung GW170817 (2017) als Hauptschmiede für **Gold, Platin und Uran**?',
                options: [
                  'Die normale Proton-Proton-Fusion in der Sonne',
                  'Die Verschmelzung zweier Neutronensterne (Kilonova / r-Prozess)',
                  'Der Urknall in den ersten drei Minuten',
                ],
                correct: 1,
                why: 'In der extrem neutronenreichen Materie einer **Kilonova** bauen Atomkerne blitzschnell dutzende Neutronen ein (**r-Prozess**) und zerfallen zu Gold, Platin und Uran!',
              },
            },
          ],
          figures: [
            {
              caption: 'Kurz vor der Supernova brennen alle Schalen gleichzeitig wie eine kosmische Zwiebel — bis im Zentrum Eisen liegt.',
              diagram: onionShellsDiagram,
            },
            {
              caption: 'Die drei möglichen Endstadien von Sternen nach ihrer Geburtsmasse im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Die drei Stern-Relikte im Vergleich',
                columns: [
                  {
                    title: 'Weißer Zwerg (< 8 M☉)',
                    items: [
                      'Masse: ≤ 1,4 M☉ (Chandrasekhar)',
                      'Größe: ~12.000 km (Erde)',
                      'Halt: Elektronen-Entartungsdruck',
                      'Entstehung: Planetarischer Nebel',
                    ],
                  },
                  {
                    title: 'Neutronenstern (8–25 M☉)',
                    items: [
                      'Masse: ~1,4–2,2 M☉ (TOV-Grenze)',
                      'Größe: ~20 km (Großstadt!)',
                      'Halt: Neutronen-Entartungsdruck',
                      'Pulsare, Magnetare & Kilonovae',
                    ],
                  },
                  {
                    title: 'Schwarzes Loch (> 25 M☉)',
                    items: [
                      'Masse: > 3 M☉ (stellare SL)',
                      'Größe: Ereignishorizont (~10+ km)',
                      'Keine bekannte Kraft stoppt Kollaps',
                      'Fluchtgeschwindigkeit > Lichtgeschwindigkeit',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Der berühmte **Krebs-Pulsar** (entstanden bei der Supernova 1054 n. Chr.) dreht sich mit einer Frequenz von $f = 30\\,\\text{Hz}$ (30-mal pro Sekunde!) um seine Achse. Wie kurz ist seine Rotationsperiode $P$ in Millisekunden — und welche Oberflächengeschwindigkeit erreicht sein Äquator bei $R = 10\\,\\text{km}$?',
            steps: [
              'Rotationsperiode $P = 1 / f = 1 / 30\\,\\text{s} \\approx 0{,}0333\\,\\text{s} = 33{,}3\\,\\text{ms}$ (33 Millisekunden!).',
              'Äquatorumfang des Neutronensterns: $U = 2\\pi R \\approx 2 \\cdot 3{,}14 \\cdot 10\\,\\text{km} = 62{,}8\\,\\text{km}$.',
              'Äquatorgeschwindigkeit: $v = U \\cdot f = 62{,}8\\,\\text{km} \\cdot 30\\,\\text{s}^{-1} \\approx 1.885\\,\\text{km/s}$ — über **6,7 Millionen km/h** für ein ganzes Stern-Relikt!',
            ],
            answer: 'Periode `33,3 ms` und Äquatorgeschwindigkeit `~1.885 km/s` — nur dank seiner extremen Schwerkraft zerreißt ihn die Fliehkraft nicht!',
          },
          bossIndex: 4,
          tasks: [
            {
              ...makeLabelTask(
                'Beschrifte die sechs Zwiebelschalen eines massereichen Sterns von außen (Wasserstoff) bis zum tödlichen Zentrum (Eisen).',
                onionShellsDiagram,
                [0, 1, 2, 3, 4, 5],
                ['Von außen nach innen steigt die Atommasse: H → He → C → O/Ne → Si → Eisenkern (Fe).'],
                'Sobald sich im Zentrum der Eisenkern bildet, bleiben dem Stern nur noch Sekunden bis zur Supernova!',
              ),
              afterBite: 0,
              level: 1,
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Ein extrem schneller **Millisekundenpulsar** rotiert $f = 500$-mal pro Sekunde ($500\\,\\text{Hz}$) um seine eigene Achse. Wie viele **Millisekunden** dauert eine einzige volle Umdrehung ($P = 1000 / f$)?',
              answer: { type: 'number', value: '2', tolerance: 0.05 },
              hints: ['Eine Sekunde hat $1.000\\,\\text{ms}$ — teile $1.000\\,\\text{ms}$ durch $500$ Umdrehungen!'],
              steps: ['$P = \\frac{1\\,\\text{s}}{500} = 0{,}002\\,\\text{s} = 2\\,\\text{ms}$ — so schnell wie ein Küchenmixer, nur mit anderthalb Sonnenmassen!'],
            },
            {
              type: 'estimate',
              afterBite: 1,
              level: 1,
              prompt: 'Schätze den typischen **Durchmesser** eines Neutronensterns in Kilometern.',
              min: 2,
              max: 100,
              step: 2,
              unit: 'km',
              answer: 20,
              tolerance: 6,
              hints: ['Etwa so groß wie eine mittelgroße europäische Stadt (z. B. Zürich, München oder Berlin).'],
              explain: 'Ein typischer Neutronenstern misst nur etwa **20 km** im Durchmesser — bei anderthalb bis zwei Sonnenmassen!',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne die chemischen Elemente ihrer kosmischen Haupt-Geburtsstätte zu!',
              groups: ['Urknall (erste Minuten)', 'Kernfusion in Sternen', 'Kilonova / r-Prozess (Neutronensterne)'],
              items: [
                { text: 'Wasserstoff (H)', group: 0 },
                { text: 'Großteil des Heliums (He)', group: 0 },
                { text: 'Kohlenstoff (C) & Sauerstoff (O)', group: 1 },
                { text: 'Silizium (Si) & Eisen (Fe)', group: 1 },
                { text: 'Gold (Au)', group: 2 },
                { text: 'Platin (Pt) & Uran (U)', group: 2 },
              ],
              hints: ['H/He stammen vom Urknall, C bis Fe aus der Sternfusion, alles jenseits von Eisen (Gold/Platin/Uran) aus r-Prozess-Katastrophen!'],
            },
            {
              type: 'connect',
              level: 3,
              prompt: 'Boss-Check: Verbinde jeden Stern bzw. jedes Ereignis mit dem resultierenden Endprodukt!',
              nodes: [
                { id: 'sonne', label: 'Sonnenähnlicher Stern (< 8 M☉)', role: 'Ausgang' },
                { id: 'massereich', label: 'Massereicher Stern (8–25 M☉)', role: 'Ausgang' },
                { id: 'supermass', label: 'Sehr massereicher Stern (> 25 M☉)', role: 'Ausgang' },
                { id: 'nsmerge', label: 'Kollision zweier Neutronensterne', role: 'Ausgang' },
                { id: 'wd', label: 'Planetarischer Nebel + Weißer Zwerg', role: 'Relikt' },
                { id: 'ns', label: 'Supernova + Neutronenstern / Pulsar', role: 'Relikt' },
                { id: 'bh', label: 'Supernova + Schwarzes Loch', role: 'Relikt' },
                { id: 'kilo', label: 'Kilonova (Gold, Platin & Uran)', role: 'Relikt' },
              ],
              edgeKinds: [{ id: 'endet', label: 'führt zu', tone: 'violet' }],
              expected: [
                { from: 'sonne', to: 'wd', kind: 'endet' },
                { from: 'massereich', to: 'ns', kind: 'endet' },
                { from: 'supermass', to: 'bh', kind: 'endet' },
                { from: 'nsmerge', to: 'kilo', kind: 'endet' },
              ],
              hints: ['Die Ausgangsmasse bestimmt das Relikt — und zwei verschmelzende Neutronensterne erzeugen eine Kilonova!'],
              explain: 'Von der friedlichen Sonne über Pulsare und Schwarze Löcher bis zur goldschmiedenden Kilonova: Die Masse ist das Schicksal eines jeden Sterns!',
            },
          ],
        }),
      },
    ],
    test: makeSet('sast-st3-test', now, {
      kind: 'math',
      topic: 'Stufentest 3: Sonne & Lebenszyklus der Sterne',
      intro: '5 Prüfungsaufgaben über alle vier Lektionen von Stufe 3 — Sonnenfusion, HRD & Spektralklassen, Weiße Zwerge und Supernovae/Neutronensterne.',
      tasks: [
        {
          type: 'order',
          level: 1,
          prompt: 'Bringe die sieben Spektralklassen der Sterne von der höchsten zur niedrigsten Oberflächentemperatur in die richtige Reihenfolge.',
          items: ['O', 'B', 'A', 'F', 'G', 'K', 'M'],
          hints: ['„Oh Be A Fine Girl/Guy, Kiss Me“!'],
          explain: 'O (> 30.000 K) bis M (< 3.700 K) — unsere Sonne ist ein G-Stern.',
        },
        {
          type: 'calc',
          level: 2,
          problem: 'Ein Stern besitzt genau $M = 4\\,M_\\odot$ (vierfache Sonnenmasse). Berechne seine ungefähre Hauptreihen-Lebensdauer $\\tau = \\frac{10}{M^{2{,}5}}$ in Milliarden Jahren (Hinweis: $4^{2{,}5} = 4^2 \\cdot \\sqrt{4} = 32$).',
          answer: { type: 'number', value: '0.3125', tolerance: 0.02 },
          hints: ['Teile $10$ durch $4^{2{,}5} = 32$.'],
          steps: ['$4^{2{,}5} = 16 \\cdot 2 = 32 \\implies \\tau = 10 / 32 = 0{,}3125\\,\\text{Mrd. Jahre}$ (nur ~312 Millionen Jahre!).'],
        },
        {
          type: 'classify',
          level: 2,
          prompt: 'Ordne jedes Konzept dem richtigen Sterntyp bzw. Lebensabschnitt zu.',
          groups: ['Sonne & Hauptreihe', 'Tod sonnenähnlicher Sterne', 'Tod massereicher Sterne'],
          items: [
            { text: 'Proton-Proton-Kette (4 H → He + 0,7 % Massendefekt)', group: 0 },
            { text: 'Hydrostatisches Gleichgewicht & Polarlichter', group: 0 },
            { text: 'Planetarischer Nebel & erdgroßer Weißer Zwerg', group: 1 },
            { text: 'Elektronen-Entartungsdruck & Chandrasekhar-Grenze (1,4 M☉)', group: 1 },
            { text: 'Zwiebelschalen-Fusion bis Eisen (Fe)', group: 2 },
            { text: 'Kernkollaps-Supernova, Pulsar & Kilonova (Gold)', group: 2 },
          ],
          hints: ['Trenne stabile H-Fusion, den ruhigen Tod bis 1,4 M☉ und das explosive Ende ab 8 M☉.'],
        },
        {
          type: 'spotError',
          level: 2,
          prompt: 'Entdecke den physikalischen Fehler in dieser Beschreibung einer Kernkollaps-Supernova.',
          steps: [
            'Massereiche Sterne ab ~8 Sonnenmassen erzeugen in konzentrischen Zwiebelschalen immer schwerere Elemente bis zum Eisen.',
            'Sobald der Eisenkern die kritische Masse überschreitet, zündet die Eisen-Fusion und setzt plötzlich noch viel mehr Energie frei als Silizium, was den Stern sprengt.',
            'Beim Kollaps entstehen gewaltige Mengen Neutrinos sowie ein extrem dichter Neutronenstern oder ein Schwarzes Loch.',
          ],
          errorIndex: 1,
          fixes: [
            'Eisen-Fusion setzt KEINE Energie frei, sondern verbraucht sie! Genau dieser plötzliche Energieverlust lässt den Eisenkern in Millisekunden kollabieren.',
            'Massereiche Sterne enden immer als ruhiger Planetarischer Nebel.',
            'Bei einer Supernova entstehen überhaupt keine Neutrinos.',
          ],
          correctFix: 0,
          hints: ['Liefert oder verbraucht die Fusion von Eisen Energie?'],
        },
        {
          type: 'multi',
          level: 3,
          prompt: 'Welche Aussagen aus Stufe 3 sind astrophysikalisch **korrekt**?',
          options: [
            'Im Hertzsprung-Russell-Diagramm stehen die heißesten Sterne links und die kühlsten rechts.',
            'Massereiche O-Sterne leben wegen ihres extremen Energieverbrauchs viel kürzer als unsere Sonne.',
            'Die Chandrasekhar-Grenze (~1,4 M☉) begrenzt die maximale Masse eines stabilen Weißen Zwergs.',
            'Gold und Platin entstehen vor allem bei Neutronenstern-Verschmelzungen (Kilonovae), nicht in der ruhigen Hauptreihen-Fusion der Sonne.',
          ],
          correct: [0, 1, 2, 3],
          hints: ['Prüfe jede einzelne Aussage sorgfältig — es können durchaus alle richtig sein!'],
          explain: 'Alle vier Aussagen sind zentrale Grundpfeiler der modernen Stern-Astrophysik!',
        },
      ],
    }),
    project: {
      title: 'Praxisprojekt Stufe 3: Zwei Sternen-Biografien & Herkunft deiner Atome',
      brief: 'Vergleiche den Lebensweg zweier gleichzeitig geborener Sterne — **Stern A** (sonnenähnlich, $M = 1\\,M_\\odot$, Klasse G2) und **Stern B** (Blauer Überriese, $M = 16\\,M_\\odot$, Klasse O/B) — und erkläre am Beispiel von Wasserstoff, Kohlenstoff, Eisen und Gold, wie Sternengenerationen unser Sonnensystem erschaffen haben.',
      steps: [
        'Verorte beide Sterne im **Hertzsprung-Russell-Diagramm** (Temperatur-Seite, Leuchtkraft, Spektralklasse) und berechne ihre Hauptreihen-Lebensdauern mit $\\tau = 10 / M^{2{,}5}$ (Hinweis: $16^{2{,}5} = 16^2 \\cdot \\sqrt{16} = 1.024$).',
        'Beschreibe die **Endstadien** beider Sterne im Detail (Roter Riese → Planetarischer Nebel → Weißer Zwerg + Chandrasekhar-Grenze vs. Zwiebelschalen → Eisenkern → Typ-II-Supernova → Neutronenstern/Pulsar).',
        'Erstelle eine kurze „kosmische Herkunfts-Tafel“ für die vier Elemente **Wasserstoff (H), Kohlenstoff (C), Eisen (Fe) und Gold (Au)** — wo genau entstand jedes Element?',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte HRD-Einordnung und Lebensdauer-Berechnung (10 Mrd. J vs. ~9,8 Mio. J — Faktor ~1.000!)', points: 4 },
        { criterion: 'Saubere Gegenüberstellung beider Endstadien (Entartungsdruck/1,4 M☉ vs. Eisenkern-Kollaps/Neutronenstern)', points: 3 },
        { criterion: 'Korrekte Element-Herkunft (H = Urknall, C = Rote Riesen/Drei-Alpha, Fe = massereiche Sterne, Au = Kilonova/r-Prozess)', points: 3 },
      ],
      solution: `1. **HRD-Position & Hauptreihen-Lebensdauer:**
   - **Stern A ($1\\,M_\\odot$, G2V):** Mitte der Hauptreihe ($\\sim 5.800\\,\\text{K}$, $1\\,L_\\odot$). Lebensdauer: $\\tau_A = 10 / 1^{2{,}5} = 10\\,\\text{Mrd. Jahre}$.
   - **Stern B ($16\\,M_\\odot$, O/B):** Ganz **oben links** auf der Hauptreihe (extrem heiß $> 25.000\\,\\text{K}$ und extrem leuchtkräftig). Lebensdauer: $\\tau_B = 10 / 16^{2{,}5} = 10 / 1.024 \\approx 0{,}0098\\,\\text{Mrd. Jahre} \\approx 9{,}8\\,\\text{Millionen Jahre}$! Stern B stirbt also über **1.000-mal schneller** als Stern A!
2. **Endstadien:**
   - **Stern A** bläht sich nach der H-Erschöpfung zum **Roten Riesen** auf, fusioniert im Drei-Alpha-Prozess Helium zu Kohlenstoff/Sauerstoff, stößt seine Hülle als **Planetarischen Nebel** ab und endet als erdgroßer **Weißer Zwerg** (stabilisiert durch **Elektronen-Entartungsdruck**, da $< 1{,}4\\,M_\\odot$ Chandrasekhar-Grenze).
   - **Stern B** durchläuft die komplette **Zwiebelschalen-Fusion** bis zum **Eisenkern**. Da Eisen-Fusion Energie verbraucht, kollabiert der Kern in Millisekunden in einer **Typ-II-Supernova** (99 % Neutrinos) und hinterlässt einen ~20 km großen **Neutronenstern / Pulsar** (stabilisiert durch Neutronen-Entartungsdruck).
3. **Kosmische Herkunft unserer Elemente:**
   - **Wasserstoff (H):** Entstand direkt im **Urknall** vor 13,8 Milliarden Jahren.
   - **Kohlenstoff (C):** Entsteht beim **Drei-Alpha-Prozess** ($3\\,^4\\text{He} \\to {}^{12}\\text{C}$) im Inneren Roter Riesen und massereicher Sterne.
   - **Eisen (Fe):** Endprodukt des **Siliziumbrennens** im Kern massereicher Sterne (und in Typ-Ia-Supernovae), durch Supernovae im All verteilt.
   - **Gold (Au):** Entsteht im schnellen Neutroneneinfang (**r-Prozess**) vor allem bei **Neutronenstern-Verschmelzungen (Kilonovae)** wie GW170817!`,
    },
  };

  return [s1, s2, s3];
}
