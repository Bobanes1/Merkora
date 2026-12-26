import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

// =====================================================================
// Geografie Europas & des DACH-Raums — Reiner Offline-Geografiekurs
// =====================================================================
export function buildGeoEuropeSkill(now: number): Skill {
  // -------------------------------------------------------------------
  // STUFE 1: Der DACH-Raum im Detail (Deutschland, Schweiz & Österreich)
  // -------------------------------------------------------------------
  const s1: Stage = {
    id: 'sgeo-st1',
    name: 'Stufe 1: Der DACH-Raum im Detail (Deutschland, Schweiz & Österreich)',
    goal: 'Alle 16 deutschen Bundesländer samt Landeshauptstädten, die vier Großlandschaften von der Küste bis zu den Alpen sowie Sprachregionen, Bundesländer und Alpenpässe der Schweiz und Österreichs sicher beherrschen.',
    sheet: `# Geografie Europas & DACH — Stufe 1: Spickzettel

- **Deutschland (16 Bundesländer, 9 Nachbarstaaten, 357.588 km²):**
  - **3 Stadtstaaten:** Berlin (Berlin), Hamburg (Hamburg), Bremen (Bremen)
  - **13 Flächenländer:** Schleswig-Holstein (Kiel), Mecklenburg-Vorpommern (Schwerin), Niedersachsen (Hannover), Brandenburg (Potsdam), Sachsen-Anhalt (Magdeburg), Nordrhein-Westfalen (Düsseldorf), Hessen (Wiesbaden), Thüringen (Erfurt), Sachsen (Dresden), Rheinland-Pfalz (Mainz), Saarland (Saarbrücken), Baden-Württemberg (Stuttgart), Bayern (München)
  - **Größtes Flächenland:** Bayern (70.542 km²) · **Bevölkerungsreichstes:** NRW (~18,2 Mio.) · **Kleinstes Flächenland:** Saarland (2.571 km²) · **Kleinstes insgesamt:** Bremen (419 km²)
- **Vier Großlandschaften (Nord → Süd):**
  1. **Norddeutsches Tiefland:** eiszeitlich geformt (Grund-/Endmoränen, Sander, Urstromtäler, Wattenmeer, Seenplatten)
  2. **Mittelgebirgsschwelle:** ältere Rumpf-/Bruchschollengebirge (Harz/Brocken 1.141 m, Eifel, Taunus, Thüringer Wald, Erzgebirge)
  3. **Süddeutsches Schichtstufenland & Alpenvorland:** Oberrheingraben, Schwarzwald (Feldberg 1.493 m), Schwäbische/Fränkische Alb (Karst), Bodensee & Moränenseen
  4. **Alpen (Hochgebirge):** junges Faltengebirge · Zugspitze 2.962 m (DE), Großglockner 3.798 m (AT), Dufourspitze 4.634 m (CH)
- **Schweiz (26 Kantone, Bundesstadt Bern, 41.285 km²):**
  - **3 Großlandschaften (NW → SO):** Jura (~10 %) → Mittelland (~30 %, ca. 2/3 der Bevölkerung) → Alpen (~60 %, Gotthard als „Wasserschloss Europas“)
  - **4 Landessprachen:** Deutsch (~62 %), Französisch (~23 %, Romandie), Italienisch (~8 %, Tessin/Südbünden), Rätoromanisch (~0,5 %, Graubünden)
- **Österreich (9 Bundesländer, Hauptstadt Wien, 83.879 km²):**
  - **West → Ost:** Vorarlberg (Bregenz), Tirol (Innsbruck), Salzburg (Salzburg), Kärnten (Klagenfurt), Oberösterreich (Linz), Steiermark (Graz), Niederösterreich (St. Pölten), Wien (Wien), Burgenland (Eisenstadt)
  - **Wichtige Alpenübergänge:** **Gotthard** (Pass 2.106 m / Basistunnel 57 km, CH) und **Brennerpass** (1.370 m, AT–IT, tiefster Hauptübergang der Zentralalpen)`,
    lessons: [
      {
        id: 'sgeo-l1',
        title: 'Die 16 deutschen Bundesländer & ihre Landeshauptstädte',
        goal: 'Alle 16 Bundesländer, ihre Landeshauptstädte, die drei Stadtstaaten und Deutschlands neun Nachbarstaaten räumlich sicher verorten.',
        set: makeSet('sgeo-l1-set', now, {
          kind: 'general',
          topic: 'Deutschland: 16 Bundesländer, Landeshauptstädte & Nachbarn',
          intro: 'Deutschland liegt zentral in Mitteleuropa, grenzt an neun Nachbarstaaten und gliedert sich in 16 Bundesländer. Wer die räumlichen Cluster im Norden, Westen, Osten und Süden kennt, verortet Land und Hauptstadt mühelos — auch bei den klassischen Verwechslungsfällen.',
          style: 'discovery',
          format: 'workshop',
          glossary: [
            { term: 'Stadtstaat', def: 'Bundesland, das im Wesentlichen aus einer einzigen Großstadt (bzw. zwei Städten bei Bremen) besteht: Berlin, Hamburg und Bremen.' },
            { term: 'Flächenland', def: 'Bundesland mit ausgedehntem ländlichem Raum und mehreren Städten (13 der 16 deutschen Bundesländer).' },
            { term: 'Binnenland', def: 'Bundesland ohne eigenen Zugang zur Nord- oder Ostseeküste (11 der 16 Länder, wenn man Stadtstaaten ohne direkte Küstenlinie mitzählt).' },
          ],
          hook: {
            title: 'Erst schätzen: Wie viele direkte Nachbarstaaten hat Deutschland?',
            text: 'Deutschland liegt mitten in Europa zwischen Nordsee, Ostsee und Alpen. An wie viele souveräne Nachbarstaaten grenzt es direkt zu Lande?',
            analogy: 'Geh gedanklich im Uhrzeigersinn um Deutschland herum — starte ganz im Norden bei Dänemark.',
            check: {
              type: 'estimate',
              q: 'Anzahl der direkten Nachbarstaaten Deutschlands:',
              min: 4,
              max: 14,
              step: 1,
              unit: 'Staaten',
              answer: 9,
              tolerance: 1,
              why: 'Deutschland hat exakt **9 Nachbarstaaten** (im Uhrzeigersinn: Dänemark, Polen, Tschechien, Österreich, Schweiz, Frankreich, Luxemburg, Belgien, Niederlande) — mehr als jeder andere Staat der EU.',
            },
          },
          bites: [
            {
              title: 'Vier Raumcluster & die drei Stadtstaaten',
              text: 'Statt 16 Länder einzeln auswendig zu lernen, teilst du die Deutschlandkarte am besten in vier übersichtliche Gruppen: Im **Norden** liegen Schleswig-Holstein (zwischen Nord- und Ostsee), Mecklenburg-Vorpommern, Niedersachsen sowie die Stadtstaaten **Hamburg** (Elbe) und **Bremen** (Weser, mit Bremerhaven). Im **Osten** umschließt Brandenburg den dritten Stadtstaat **Berlin**; südlich davon folgen Sachsen-Anhalt, Thüringen und Sachsen. Im **Westen** liegen Nordrhein-Westfalen (bevölkerungsreichstes Land mit ~18,2 Mio. Einwohnern), Hessen, Rheinland-Pfalz und das kleinste Flächenland **Saarland** (2.571 km²). Den **Süden** teilen sich Baden-Württemberg und das flächenmäßig größte Land **Bayern** (70.542 km²).',
              analogy: 'Wie vier Viertel einer großen Karte: fünf Länder im Norden, fünf im Osten/Mitte, vier im Westen und zwei große Flächenländer im Süden.',
              takeaway: '16 Bundesländer = 3 Stadtstaaten (Berlin, Hamburg, Bremen) + 13 Flächenländer; Bayern ist flächenmäßig das größte, NRW das bevölkerungsreichste.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welches Bundesland ist das flächenmäßig größte und welches das bevölkerungsreichste Deutschlands?',
                options: [
                  'Fläche: Bayern · Bevölkerung: Nordrhein-Westfalen',
                  'Fläche: Niedersachsen · Bevölkerung: Bayern',
                  'Fläche: Nordrhein-Westfalen · Bevölkerung: Berlin',
                ],
                correct: 0,
                why: '**Bayern** ist mit 70.542 km² das größte Flächenland (vor Niedersachsen mit 47.710 km²), während **Nordrhein-Westfalen** mit rund 18,2 Mio. Einwohnern die meisten Menschen zählt.',
              },
            },
            {
              title: 'Landeshauptstädte: Achtung vor den 6 Verwechslungsfallen!',
              text: 'Bei vielen Bundesländern ist die größte Stadt tatsächlich die Hauptstadt (z. B. München in Bayern, Stuttgart in Baden-Württemberg, Hannover in Niedersachsen, Kiel in Schleswig-Holstein, Potsdam in Brandenburg, Erfurt in Thüringen, Mainz in Rheinland-Pfalz, Saarbrücken im Saarland). Bei **sechs Flächenländern** liegt der Regierungssitz jedoch **nicht** in der einwohnerstärksten Metropole: In **Hessen** heißt die Hauptstadt **Wiesbaden** (nicht Frankfurt am Main), in **Nordrhein-Westfalen** **Düsseldorf** (nicht Köln), in **Mecklenburg-Vorpommern** **Schwerin** (nicht Rostock), in **Sachsen** **Dresden** (nicht Leipzig), in **Sachsen-Anhalt** **Magdeburg** (knapp vor/neben Halle) — und das kleinste Flächenland Saarland hat Saarbrücken.',
              pitfall: 'Frankfurt am Main, Köln, Leipzig und Rostock sind wirtschaftlich oder nach Einwohnerzahl größer als die jeweiligen Landeshauptstädte Wiesbaden, Düsseldorf, Dresden und Schwerin!',
              takeaway: 'Merke die klassischen Hauptstadt-Paare: Hessen → Wiesbaden, NRW → Düsseldorf, MV → Schwerin, Sachsen → Dresden, Rheinland-Pfalz → Mainz.',
              figure: 1,
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Welches Paar aus Bundesland und Landeshauptstadt stimmt exakt?',
                options: [
                  'Hessen → Frankfurt am Main',
                  'Mecklenburg-Vorpommern → Schwerin',
                  'Nordrhein-Westfalen → Köln',
                ],
                correct: 1,
                why: '**Schwerin** ist die Landeshauptstadt Mecklenburg-Vorpommerns. In Hessen ist es Wiesbaden, in NRW Düsseldorf.',
              },
            },
            {
              title: 'Lagebeziehungen, Küstenländer & neun Nachbarstaaten',
              text: 'Fünf Bundesländer besitzen direkten Zugang zur See oder zu großen Seehäfen: **Schleswig-Holstein** (einziges Land an **Nord- und Ostsee**), **Niedersachsen** (Nordsee/Wattenmeer), **Mecklenburg-Vorpommern** (Ostsee mit Rügen und Usedom) sowie die Hansestädte **Hamburg** und **Bremen**. Nach außen grenzt Deutschland an **9 Nachbarstaaten** — im Norden an Dänemark, im Osten an Polen und Tschechien, im Süden an Österreich und die Schweiz, im Westen an Frankreich, Luxemburg, Belgien und die Niederlande. **Thüringen** liegt als „grünes Herz“ fast exakt in der geografischen Mitte ohne jede Außengrenze.',
              analogy: 'Im Uhrzeigersinn merkst du dir die 9 Nachbarn leicht in Dreiergruppen: Nord/Ost (DK, PL, CZ) · Süd (AT, CH) · West (FR, LU, BE, NL).',
              takeaway: 'Nur Schleswig-Holstein grenzt an Nord- und Ostsee zugleich; Deutschland teilt Grenzen mit 9 Nachbarstaaten.',
              check: {
                type: 'tf',
                statement: 'Mecklenburg-Vorpommern grenzt sowohl an die Nordsee als auch an die Ostsee.',
                answer: false,
                why: 'Mecklenburg-Vorpommern liegt ausschließlich an der **Ostsee**. Nur **Schleswig-Holstein** hat Küsten an Nordsee und Ostsee.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 16 deutschen Bundesländer nach geografischer Region samt Landeshauptstadt und Fläche.',
              diagram: {
                type: 'table',
                title: '16 Bundesländer im Überblick',
                headers: ['Region', 'Bundesländer (Landeshauptstadt)'],
                rows: [
                  ['Norden (5)', 'SH (Kiel) · MV (Schwerin) · NI (Hannover) · HH (Hamburg) · HB (Bremen)'],
                  ['Osten & Mitte (5)', 'BB (Potsdam) · BE (Berlin) · ST (Magdeburg) · TH (Erfurt) · SN (Dresden)'],
                  ['Westen (4)', 'NW (Düsseldorf) · HE (Wiesbaden) · RP (Mainz) · SL (Saarbrücken)'],
                  ['Süden (2)', 'BW (Stuttgart) · BY (München)'],
                ],
              },
            },
            {
              caption: 'Flächenvergleich ausgewählter Bundesländer (in 1.000 km²) — von Bayern bis Bremen.',
              diagram: {
                type: 'bars',
                title: 'Fläche ausgewählter Bundesländer',
                unit: 'Tsd. km²',
                bars: [
                  { label: 'Bayern', value: 70.5 },
                  { label: 'Niedersachsen', value: 47.7 },
                  { label: 'Baden-Württ.', value: 35.7 },
                  { label: 'NRW', value: 34.1 },
                  { label: 'Brandenburg', value: 29.7 },
                  { label: 'Saarland', value: 2.6 },
                  { label: 'Berlin', value: 0.9 },
                ],
              },
            },
          ],
          example: {
            problem: 'Du fährst mit dem Zug auf der kürzesten Nord-Süd-Linie von Kiel über Hannover und Kassel bis nach München. Welche Bundesländer durchquerst du?',
            steps: [
              'Start in **Kiel** (**Schleswig-Holstein**), kurz darauf Durchfahrt durch den Stadtstaat **Hamburg** über die Elbe.',
              'Weiter südwärts durch **Niedersachsen** (Hannover, Göttingen) hinein nach Nord- und Ost-**Hessen** (Kassel, Fulda).',
              'Hinter Fulda überquerst du die Landesgrenze nach **Bayern** (Würzburg, Nürnberg) und erreichst schließlich **München**.',
            ],
            answer: 'Insgesamt **5 Bundesländer**: Schleswig-Holstein → Hamburg → Niedersachsen → Hessen → Bayern.',
          },
          labs: [
            {
              type: 'map',
              region: 'dach',
              mode: 'quiz',
              focus: 'DE-SH,DE-MV,DE-NI,DE-BB,DE-ST,DE-NW,DE-HE,DE-TH,DE-SN,DE-RP,DE-BW,DE-BY',
              ask: 'Trainiere die Lage der großen deutschen Bundesländer direkt auf der DACH-Karte!',
            },
            {
              type: 'map',
              region: 'dach',
              mode: 'quiz',
              focus: 'kiel,schwerin,hannover,potsdam,duesseldorf,wiesbaden,mainz,dresden,stuttgart',
              ask: 'Setze den Pin möglichst nah an die deutschen Landeshauptstädte — achte besonders auf Wiesbaden, Düsseldorf, Schwerin und Mainz!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jedes Bundesland seiner geografischen Großregion in Deutschland zu.',
              groups: ['Norddeutschland', 'Westdeutschland', 'Ost- & Mitteldeutschland', 'Süddeutschland'],
              items: [
                { text: 'Schleswig-Holstein & Mecklenburg-Vorpommern', group: 0 },
                { text: 'Bremen & Hamburg', group: 0 },
                { text: 'Nordrhein-Westfalen & Saarland', group: 1 },
                { text: 'Rheinland-Pfalz & Hessen', group: 1 },
                { text: 'Brandenburg & Sachsen-Anhalt', group: 2 },
                { text: 'Thüringen & Sachsen', group: 2 },
                { text: 'Baden-Württemberg & Bayern', group: 3 },
              ],
              hints: ['Orientiere dich an Küste (Norden), Rhein/Saar (Westen), Elbe/Saale (Osten/Mitte) und Donau/Alpen (Süden).'],
              explain: 'Die vier Raumcluster helfen, alle 16 Bundesländer sofort sicher auf der Deutschlandkarte einzuordnen.',
            },
            {
              type: 'connect',
              afterBite: 1,
              prompt: 'Verbinde jedes Bundesland mit seiner echten **Landeshauptstadt** (Achtung: klassische Verwechslungsfälle!).',
              nodes: [
                { id: 'he', label: 'Hessen', role: 'Bundesland' },
                { id: 'nw', label: 'Nordrhein-Westfalen', role: 'Bundesland' },
                { id: 'mv', label: 'Mecklenburg-Vorpommern', role: 'Bundesland' },
                { id: 'sn', label: 'Sachsen', role: 'Bundesland' },
                { id: 'rp', label: 'Rheinland-Pfalz', role: 'Bundesland' },
                { id: 'wi', label: 'Wiesbaden', role: 'Hauptstadt' },
                { id: 'du', label: 'Düsseldorf', role: 'Hauptstadt' },
                { id: 'sw', label: 'Schwerin', role: 'Hauptstadt' },
                { id: 'dd', label: 'Dresden', role: 'Hauptstadt' },
                { id: 'mz', label: 'Mainz', role: 'Hauptstadt' },
              ],
              edgeKinds: [{ id: 'cap', label: 'Hauptstadt' }],
              expected: [
                { from: 'he', to: 'wi', kind: 'cap' },
                { from: 'nw', to: 'du', kind: 'cap' },
                { from: 'mv', to: 'sw', kind: 'cap' },
                { from: 'sn', to: 'dd', kind: 'cap' },
                { from: 'rp', to: 'mz', kind: 'cap' },
              ],
              hints: ['Wiesbaden und Mainz liegen sich direkt am Rhein gegenüber; Dresden liegt an der Elbe, Schwerin in der Seenlandschaft.'],
              explain: 'Hessen → Wiesbaden, NRW → Düsseldorf, MV → Schwerin, Sachsen → Dresden und Rheinland-Pfalz → Mainz.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die fehlenden Fakten zur politischen Geografie Deutschlands.',
              text: 'Deutschland umfasst 16 Bundesländer, darunter die drei Stadtstaaten Berlin, Hamburg und {{1}}. Das flächenmäßig kleinste Flächenland ist das {{2}} an der Grenze zu Frankreich und Luxemburg, während {{3}} vollständig von Brandenburg umschlossen wird.',
              gaps: [['Bremen'], ['Saarland'], ['Berlin']],
              distractors: ['München', 'Thüringen'],
              hints: ['Welcher Stadtstaat liegt an der Weser? Welches kleine Flächenland hat Saarbrücken als Hauptstadt?'],
              explain: 'Bremen ist der dritte Stadtstaat, das Saarland das kleinste Flächenland (2.571 km²) und Berlin liegt mitten in Brandenburg.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Steckbrief über Deutschlands Bundesländer und Grenzen hat sich ein Fehler eingeschlichen. Finde ihn!',
              steps: [
                'Bayern ist mit rund 70.542 km² das flächenmäßig größte deutsche Bundesland; seine Hauptstadt ist München.',
                'Schleswig-Holstein grenzt als einziges Bundesland sowohl an die Nordsee als auch an die Ostsee.',
                'Deutschland grenzt im Westen und Süden unter anderem an Frankreich, Luxemburg, die Schweiz und Italien.',
              ],
              errorIndex: 2,
              fixes: [
                'Deutschland hat **keine direkte Grenze zu Italien** — zwischen Deutschland und Italien liegen Österreich und die Schweiz!',
                'Bayern ist kleiner als Niedersachsen.',
                'Auch Brandenburg hat eine Küste an der Ostsee.',
              ],
              correctFix: 0,
              hints: ['Liegen zwischen Bayern und Norditalien noch Alpenstaaten?'],
              explain: 'Deutschlands südliche Nachbarn sind ausschließlich **Österreich** und die **Schweiz** — Italien grenzt nicht direkt an Deutschland.',
            },
            {
              type: 'multi',
              prompt: 'Welche der folgenden Aussagen zu den 16 deutschen Bundesländern sind sachlich richtig?',
              options: [
                'Potsdam ist die Landeshauptstadt von Brandenburg',
                'Niedersachsen ist nach Bayern das flächenmäßig zweitgrößte Bundesland',
                'Erfurt ist die Landeshauptstadt von Thüringen',
                'Frankfurt am Main ist die Landeshauptstadt von Hessen',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe vor allem die hessische Landeshauptstadt am Rhein!'],
              explain: 'Potsdam (BB), Niedersachsen (Platz 2 nach Fläche) und Erfurt (TH) stimmen. Hessens Landeshauptstadt ist **Wiesbaden**.',
            },
          ],
        }),
      },
      {
        id: 'sgeo-l2',
        title: 'Großlandschaften DACH: Norddeutsches Tiefland, Mittelgebirge, Alpenvorland & Alpen',
        goal: 'Die Nord-Süd-Stufung des DACH-Reliefs, die Entstehung von Tiefland, Mittelgebirgen und Alpen sowie wichtige Gebirge und Gipfel sicher unterscheiden.',
        set: makeSet('sgeo-l2-set', now, {
          kind: 'general',
          topic: 'Großlandschaften DACH: Tiefland, Mittelgebirge, Stufenland & Alpen',
          intro: 'Reist du im DACH-Raum von der Nord- oder Ostseeküste nach Süden, steigst du geografisch über vier klar abgegrenzte Großlandschaften auf — geformt von eiszeitlichen Gletschern, alten Bruchschollen und der jungen Kollision zweier Kontinentalplatten.',
          style: 'classic',
          format: 'deepdive',
          glossary: [
            { term: 'Moräne', def: 'Gesteinsschutt (Sand, Kies, Findlinge), den Gletscher während der Eiszeit transportiert und am Rand oder Boden abgelagert haben.' },
            { term: 'Schichtstufenland', def: 'Landschaft aus abwechselnd harten und weichen Gesteinsschichten, die durch Erosion markante Geländestufen (z. B. Schwäbische Alb) bilden.' },
            { term: 'Faltengebirge', def: 'Junges Hochgebirge, das durch das Zusammenstoßen zweier Erdplatten und das Auffalten von Gesteinsschichten entsteht (z. B. Alpen).' },
          ],
          bites: [
            {
              title: 'Norddeutsches Tiefland: Erbe der Eiszeiten',
              text: 'Zwischen Nord- und Ostsee im Norden und der Mittelgebirgsschwelle im Süden erstreckt sich das flache bis sanft gewellte **Norddeutsche Tiefland** (meist unter 200 m Höhe). Seine Oberfläche wurde in den letzten Eiszeiten (Saale- und Weichsel-Kaltzeit) von gewaltigen skandinavischen Inlandeismassen geformt: Zurück blieben fruchtbare **Grundmoränen**, hügelige **Endmoränen** (z. B. Mecklenburgische Seenplatte), sandige **Sanderflächen** (z. B. Lüneburger Heide) und breite **Urstromtäler**, durch die heute Flüsse wie Elbe, Spree und Havel fließen. An der Nordsee prägen Gezeiten das **Wattenmeer** sowie flache **Marschen** hinter Deichen.',
              analogy: 'Die eiszeitlichen Gletscher wirkten wie gigantische Planierraupen: Sie schoben Schutt vor sich her (Endmoränen) und hinterließen beim Abschmelzen tausende Seen.',
              takeaway: 'Das Norddeutsche Tiefland ist eiszeitlich geprägt — Moränen, Sander, Urstromtäler, Seenplatten und Wattenmeer bestimmen das Bild.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche Naturkraft hat die Seenplatten, Moränenhügel und Urstromtäler im Norddeutschen Tiefland entscheidend geformt?',
                options: [
                  'Eiszeitliche Gletscher aus Skandinavien',
                  'Aktiver Schichtvulkanismus in der Nordsee',
                  'Die Auffaltung der Alpen vor 5 Millionen Jahren',
                ],
                correct: 0,
                why: 'Skandinavische Inlandeismassen formten während der Kaltzeiten die sogenannte **Glaziale Serie** (Grundmoräne, Endmoräne, Sander, Urstromtal).',
              },
            },
            {
              title: 'Mittelgebirgsschwelle & Süddeutsches Schichtstufenland',
              text: 'Südlich des Tieflands beginnt die **Mittelgebirgsschwelle** (ca. 300–1.500 m Höhe): **Harz** (Brocken 1.141 m), **Rheinisches Schiefergebirge** (Eifel, Hunsrück, Taunus, Westerwald), **Thüringer Wald**, **Erzgebirge**, **Rhön** und **Bayerischer Wald**. Es sind erdgeschichtlich **alte Gebirge**, die einst abgetragen und später als Schollen wieder angehoben wurden — deshalb haben sie meist **abgerundete Kuppen** und dichte Wälder statt schroffer Felsgrate. Weiter südlich prägen der tiefe **Oberrheingraben**, der **Schwarzwald** (Feldberg 1.493 m, höchster Gipfel der deutschen Mittelgebirge) sowie die kalkhaltige **Schwäbische und Fränkische Alb** (typisches Schichtstufen- und Karstland) das Relief.',
              contrast: {
                myth: 'Mittelgebirge sind einfach „junge Alpen, die noch nicht fertig gewachsen sind“.',
                reality: 'Genau umgekehrt! Mittelgebirge sind **erdgeschichtlich viel älter** als die Alpen — sie wurden über Hunderte Millionen Jahre abgetragen und später als Bruchschollen gehoben.',
                why: 'Darum zeigen Harz, Thüringer Wald oder Schwarzwald sanftere Rücken statt messerscharfer Hochgebirgsgipfel.',
              },
              takeaway: 'Mittelgebirge sind alte, abgerundete Bruchschollengebirge (Feldberg 1.493 m, Brocken 1.141 m); das Schichtstufenland bildet charakteristische Kalkstufen.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die deutschen Mittelgebirge wie Harz und Schwarzwald sind erdgeschichtlich älter als das Hochgebirge der Alpen.',
                answer: true,
                why: 'Richtig! Mittelgebirge entstanden bereits vor rund 300 Mio. Jahren (variszisch), während die Alpen erst in den letzten ~60 Mio. Jahren aufgefaltet wurden.',
              },
            },
            {
              title: 'Alpenvorland & Hochgebirge der Alpen',
              text: 'Zwischen Donau und Alpenrand liegt das **Alpenvorland** (ca. 400–700 m) mit weiten Schotterebenen (z. B. Münchner Schotterebene) und tiefen **Zungenbeckenseen** der eiszeitlichen Alpengletscher (Bodensee, Starnberger See, Chiemsee, Zürichsee). Dahinter ragen die **Alpen** auf — das bedeutendste **junge Faltengebirge** Europas, entstanden durch die Norddrift der Afrikanischen/Adriatischen gegen die Eurasische Platte. Schroffe Gipfel, tiefe U-förmige **Trogtäler** und Gletscher prägen das Hochgebirge. Die höchsten Landesgipfel im DACH-Raum sind die **Zugspitze** (2.962 m, Deutschland), der **Großglockner** (3.798 m, Österreich) und die **Dufourspitze** im Monte-Rosa-Massiv (4.634 m, Schweiz).',
              analogy: 'Schiebst du ein Tischtuch auf dem Tisch zusammen, werfen sich steile Falten auf — nach genau diesem Prinzip wurden die Alpen aufgefaltet.',
              takeaway: 'Alpenvorland = Schotterebenen & Gletscherseen; Alpen = junges Faltengebirge mit Zugspitze (2.962 m), Großglockner (3.798 m) und Dufourspitze (4.634 m).',
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Welcher Berg ist der höchste Gipfel der Schweiz?',
                options: [
                  'Dufourspitze (4.634 m)',
                  'Großglockner (3.798 m)',
                  'Zugspitze (2.962 m)',
                ],
                correct: 0,
                why: 'Die **Dufourspitze** (4.634 m, im Wallis) ist der höchste Berg der Schweiz — der Großglockner gehört zu Österreich, die Zugspitze zu Deutschland.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier Großlandschaften des DACH-Raums in ihrer charakteristischen Nord-Süd-Stufung.',
              diagram: {
                type: 'layers',
                title: 'Nord-Süd-Stufung im DACH-Raum',
                layers: [
                  { label: 'Norddeutsches Tiefland', note: '0–200 m · Moränen, Sander, Urstromtäler, Wattenmeer' },
                  { label: 'Mittelgebirgsschwelle', note: '300–1.500 m · Harz, Eifel, Thüringer Wald, Erzgebirge' },
                  { label: 'Schichtstufenland & Alpenvorland', note: '400–1.000 m · Schwarzwald, Alb, Bodensee, Donau' },
                  { label: 'Hochgebirge der Alpen', note: 'bis 4.634 m · Zugspitze, Großglockner, Dufourspitze' },
                ],
              },
            },
            {
              caption: 'Systematischer Vergleich der drei wichtigsten Relief-Typen im DACH-Raum.',
              diagram: {
                type: 'compare',
                title: 'Tiefland vs. Mittelgebirge vs. Alpen',
                columns: [
                  {
                    title: 'Tiefland',
                    items: ['Höhe meist unter 200 m', 'Eiszeitliche Ablagerung', 'Moränen, Sander, Küsten'],
                  },
                  {
                    title: 'Mittelgebirge',
                    items: ['Höhe ca. 300–1.500 m', 'Alte Bruchschollen', 'Abgerundete Kuppen & Wald'],
                  },
                  {
                    title: 'Hochgebirge (Alpen)',
                    items: ['Höhe über 2.000–4.600 m', 'Junges Faltengebirge', 'Schroffe Grate & Gletscher'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum ist die Lüneburger Heide flach und sandig, während rund um den Chiemsee und den Bodensee tiefe Seen direkt vor steilen Bergen liegen?',
            steps: [
              'Die **Lüneburger Heide** liegt im Norddeutschen Tiefland im Bereich eiszeitlicher **Sander** — Schmelzwasser der skandinavischen Gletscher spülte dort nährstoffarme Sande flach aus.',
              '**Bodensee** und **Chiemsee** liegen im **Alpenvorland**, wo riesige Gletscherzungen aus den Alpen herausflossen und tiefe Wannen (**Zungenbecken**) ausschürften.',
              'Nach dem Abschmelzen des Eises füllten sich diese Wannen mit Schmelz- und Flusswasser — direkt am Fuß der aufsteigenden Alpen.',
            ],
            answer: 'Beide Regionen sind eiszeitlich geprägt, aber im Norden wirkte das skandinavische Inlandeis flächenhaft (Sander), im Süden schürften alpine Talgletscher tiefe Zungenbeckenseen aus.',
          },
          labs: [
            {
              type: 'map',
              region: 'dach',
              preset: 'dach-landschaften',
              ask: 'Erkunde die vier DACH-Großlandschaften farblich auf der Karte und vergleiche Küsten-, Mittelgebirgs- und Alpenländer.',
            },
            {
              type: 'map',
              region: 'dach',
              mode: 'quiz',
              focus: 'DE-SH,DE-MV,DE-HE,DE-TH,DE-SN,DE-BW,DE-BY,CH,AT',
              ask: 'Verorte typische Vertreter aller vier Großlandschaften auf der DACH-Karte!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Landschaft oder Gebirgsgruppe der richtigen Großlandschaft zu.',
              groups: ['Norddeutsches Tiefland', 'Mittelgebirgsschwelle', 'Schichtstufenland & Vorland', 'Alpen'],
              items: [
                { text: 'Mecklenburgische Seenplatte & Wattenmeer', group: 0 },
                { text: 'Lüneburger Heide & Urstromtäler', group: 0 },
                { text: 'Harz (Brocken) & Thüringer Wald', group: 1 },
                { text: 'Eifel, Taunus & Erzgebirge', group: 1 },
                { text: 'Schwäbische Alb & Münchner Schotterebene', group: 2 },
                { text: 'Bodensee-Becken & Schwarzwald-Rand', group: 2 },
                { text: 'Zugspitze, Großglockner & Dufourspitze', group: 3 },
              ],
              hints: ['Arbeite dich gedanklich von der Nord-/Ostsee Richtung Hochgebirge vor.'],
              explain: 'Die vier Großlandschaften ordnen jede wichtige Naturregion im DACH-Raum eindeutig in das Nord-Süd-Profil ein.',
            },
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Ordne diese fünf Stationen eines geografischen Profils exakt von **Norden nach Süden**.',
              items: [
                'Wattenmeer an der Nordseeküste',
                'Lüneburger Heide im Norddeutschen Tiefland',
                'Harz in der Mittelgebirgsschwelle',
                'Schwäbische Alb im Süddeutschen Schichtstufenland',
                'Hochalpen rund um Zugspitze und Großglockner',
              ],
              hints: ['Starte bei 0 m Meereshöhe an der Küste und steige stufenweise Richtung Alpen auf.'],
              explain: 'Von Nord nach Süd folgt das Profil exakt: Küste → Tiefland → Mittelgebirge → Schichtstufenland → Hochalpen.',
            },
            makeLabelTask(
              'Beschrifte die vier Reliefstufen des DACH-Raums von Norden nach Süden.',
              {
                type: 'layers',
                title: 'Nord-Süd-Stufung im DACH-Raum',
                layers: [
                  { label: 'Norddeutsches Tiefland', note: '0–200 m' },
                  { label: 'Mittelgebirgsschwelle', note: '300–1.500 m' },
                  { label: 'Schichtstufenland & Alpenvorland', note: '400–1.000 m' },
                  { label: 'Hochgebirge der Alpen', note: 'bis 4.634 m' },
                ],
              },
              [0, 1, 2, 3],
              ['Die Reihenfolge geht von der flachen Küste (oben) über alte Gebirge bis zum jungen Hochgebirge (unten).'],
              'Tiefland → Mittelgebirgsschwelle → Schichtstufenland & Alpenvorland → Hochgebirge der Alpen.',
            ),
            {
              type: 'estimate',
              afterBite: 2,
              prompt: 'Wie hoch ist die **Zugspitze**, der höchste Berg Deutschlands in den Bayerischen Alpen?',
              min: 1500,
              max: 4500,
              step: 50,
              unit: 'm',
              answer: 2962,
              tolerance: 200,
              hints: ['Knapp unter der 3.000-Meter-Marke!'],
              explain: 'Die **Zugspitze** liegt an der deutsch-österreichischen Grenze und misst genau **2.962 m**.',
            },
            {
              type: 'spotError',
              prompt: 'In dieser geologischen Zusammenfassung über den DACH-Raum steckt ein fachlicher Fehler. Entlarve ihn!',
              steps: [
                'Das Norddeutsche Tiefland wurde von eiszeitlichen Gletschern aus Skandinavien mit Moränen und Urstromtälern überformt.',
                'Der Feldberg im Schwarzwald (1.493 m) ist der höchste Gipfel der deutschen Mittelgebirge.',
                'Die Alpen sind deutlich älter als Harz und Erzgebirge, weshalb ihre Gipfel heute besonders flach und abgerundet sind.',
              ],
              errorIndex: 2,
              fixes: [
                'Genau umgekehrt: Die **Alpen** sind ein erdgeschichtlich **junges** Faltengebirge mit schroffen Gipfeln — Harz und Erzgebirge sind viel älter und abgerundet!',
                'Das Norddeutsche Tiefland liegt über 2.000 m hoch.',
                'Der Feldberg liegt an der Ostseeküste.',
              ],
              correctFix: 0,
              hints: ['Vergleiche das erdgeschichtliche Alter von Mittelgebirgen und Alpen!'],
              explain: 'Die Alpen sind jung und steil aufgefaltet; Harz, Eifel und Erzgebirge sind alte, abgerundete Mittelgebirge.',
            },
          ],
        }),
      },
      {
        id: 'sgeo-l3',
        title: 'Schweiz & Österreich: Sprachregionen, Alpenpässe, Bundesländer & Hauptstädte',
        goal: 'Die drei Großlandschaften und vier Sprachregionen der Schweiz, alle neun österreichischen Bundesländer sowie die zentralen Alpenübergänge sicher beherrschen.',
        set: makeSet('sgeo-l3-set', now, {
          kind: 'general',
          topic: 'Schweiz & Österreich: Naturräume, Sprachregionen, Bundesländer & Pässe',
          intro: 'Schweiz und Österreich teilen das Hochgebirge der Alpen — und sind doch geografisch unverwechselbar: die dreigeteilte, viersprachige Schweiz mit 26 Kantonen und dem Gotthard-Wasserschloss neben dem Ostalpen- und Donauland Österreich mit neun Bundesländern.',
          style: 'classic',
          format: 'story',
          glossary: [
            { term: 'Mittelland', def: 'Hügelige, dicht besiedelte Großlandschaft der Schweiz zwischen Jura und Alpen (Genfersee bis Bodensee).' },
            { term: 'Wasserschloss Europas', def: 'Bezeichnung für den Schweizer Alpenraum (besonders das Gotthardmassiv), weil dort Rhein, Rhone, Reuss und Ticino in verschiedene Meere entspringen.' },
            { term: 'Basistunnel', def: 'Flach am Talboden verlaufender Eisenbahntunnel tief unter einem Gebirgspass (z. B. Gotthard-Basistunnel, 57 km).' },
          ],
          bites: [
            {
              title: 'Die Schweiz: Jura, Mittelland, Alpen & vier Sprachregionen',
              text: 'Die **Schweiz** (41.285 km², 26 Kantone) teilt sich von Nordwest nach Südost in drei scharf getrennte Großlandschaften: das Kalkgebirge des **Jura** (~10 % Fläche), das dicht besiedelte **Mittelland** (~30 % Fläche, aber rund zwei Drittel der Bevölkerung — Achse Genf–Bern–Zürich–St. Gallen) und die **Alpen** (~60 % Fläche). Kulturell-geografisch gliedert sie sich in **vier Landessprachen**: **Deutsch** (~62 %, Deutschschweiz), **Französisch** (~23 %, Romandie im Westen), **Italienisch** (~8 %, Tessin südlich des Gotthards & Südbünden) und **Rätoromanisch** (~0,5 %, in Tälern Graubündens).',
              pitfall: 'Die bevölkerungsreichste Stadt der Schweiz ist **Zürich** (~440.000 Ew.) — die offizielle **Bundesstadt** (Regierungssitz) ist jedoch **Bern** an der Aare!',
              takeaway: 'Schweiz = 3 Naturräume (Jura, Mittelland, Alpen), 26 Kantone, 4 Landessprachen, Bundesstadt Bern.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'In welcher Großlandschaft der Schweiz leben rund zwei Drittel der Bevölkerung?',
                options: [
                  'Im Mittelland zwischen Jura und Alpen',
                  'Im Hochgebirge der Alpen',
                  'Im Faltenjura an der französischen Grenze',
                ],
                correct: 0,
                why: 'Obwohl die Alpen 60 % der Fläche ausmachen, konzentrieren sich Städte, Verkehr und Landwirtschaft im **Mittelland** (nur ~30 % Fläche, aber ~2/3 der Bevölkerung).',
              },
            },
            {
              title: 'Österreich: 9 Bundesländer zwischen Ostalpen, Donau & Pannonien',
              text: 'Rund **62 %** der Fläche **Österreichs** (83.879 km²) gehören zu den **Ostalpen** (höchster Gipfel: **Großglockner**, 3.798 m). Im Norden schließen Alpenvorland, das **Donautal** (Linz, Wien) und die alte Granit- und Gneishochfläche der Böhmischen Masse an; ganz im Osten öffnet sich das warme, flache **Wiener Becken & Pannonische Tiefland** rund um den flachen Steppensee **Neusiedler See**. Politisch zählt Österreich **9 Bundesländer** — von West nach Ost: **Vorarlberg** (Bregenz), **Tirol** (Innsbruck), **Salzburg** (Salzburg), **Kärnten** (Klagenfurt), **Oberösterreich** (Linz), **Steiermark** (Graz), **Niederösterreich** (St. Pölten), **Wien** (Wien, zugleich eigenes Bundesland) und **Burgenland** (Eisenstadt).',
              analogy: 'Österreich flacht von West nach Ost spürbar ab: von den steilen Dreitausendern Tirols bis zur flachen Puszta-Landschaft im Burgenland.',
              takeaway: 'Österreich hat 9 Bundesländer (Hauptstadt Wien an der Donau); von West nach Ost gehen die Ostalpen ins flache Pannonische Tiefland über.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Stadt ist die Landeshauptstadt des österreichischen Bundeslandes Tirol?',
                options: ['Innsbruck', 'Graz', 'Linz'],
                correct: 0,
                why: '**Innsbruck** im Inntal ist die Hauptstadt Tirols (Graz = Steiermark, Linz = Oberösterreich).',
              },
            },
            {
              title: 'Alpenpässe, Basistunnel & das „Wasserschloss Europas“',
              text: 'Die Alpen bilden eine mächtige Klima-, Wasser- und Verkehrsscheide zwischen Nord- und Südeuropa. Am Schweizer **Gotthardmassiv** entspringen auf engstem Raum Flüsse in vier Himmelsrichtungen: **Rhein** (Nordsee), **Rhone** (Mittelmeer), **Reuss** (über Aare/Rhein zur Nordsee) und **Ticino** (über Po zur Adria) — deshalb heißt die Schweiz das **„Wasserschloss Europas“**. Für den Nord-Süd-Verkehr sind tiefe Übergänge entscheidend: in der Schweiz der **Gotthard** (Pass 2.106 m; seit 2016 unterquert vom **57 km** langen **Gotthard-Basistunnel**, dem längsten Eisenbahntunnel der Welt) sowie Simplon und San Bernardino; in Österreich der **Brennerpass** (1.370 m, tiefster Hauptübergang der Zentralalpen zwischen Innsbruck und Südtirol).',
              analogy: 'Ein Basistunnel ist wie ein Erdgeschoss-Durchgang durch ein Hochhaus: Güterzüge müssen keine steilen Serpentinen mehr hochklettern.',
              takeaway: 'Gotthard (CH, 57-km-Basistunnel) und Brenner (AT/IT, 1.370 m) sind die beiden wichtigsten zentralalpinen Nord-Süd-Korridore.',
              labIndex: 1,
              check: {
                type: 'tf',
                statement: 'Der Brennerpass liegt mit 1.370 m deutlich niedriger als der Gotthardpass (2.106 m) und verbindet Tirol mit Südtirol/Italien.',
                answer: true,
                why: 'Genau! Der **Brennerpass** (1.370 m) ist der tiefste durchgehende Straßen- und Schienenübergang über den Alpenhauptkamm.',
              },
            },
          ],
          figures: [
            {
              caption: 'Schweiz und Österreich im geografischen Strukturvergleich.',
              diagram: {
                type: 'compare',
                title: 'Schweiz vs. Österreich',
                columns: [
                  {
                    title: 'Schweiz (CH)',
                    items: [
                      '41.285 km² · 26 Kantone',
                      'Bundesstadt: Bern (größte: Zürich)',
                      'Jura · Mittelland · Alpen',
                      '4 Sprachen (DE, FR, IT, RM)',
                      'Gotthard-Basistunnel (57 km)',
                    ],
                  },
                  {
                    title: 'Österreich (AT)',
                    items: [
                      '83.879 km² · 9 Bundesländer',
                      'Hauptstadt: Wien (~2,0 Mio.)',
                      'Ostalpen (62 %) · Donau · Pannonien',
                      'Amtssprache Deutsch (+ Minderheiten)',
                      'Brennerpass (1.370 m, AT–IT)',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Alle neun österreichischen Bundesländer in West-Ost-Abfolge samt Landeshauptstadt.',
              diagram: {
                type: 'table',
                title: 'Österreichs 9 Bundesländer (West → Ost)',
                headers: ['Region', 'Bundesländer & Landeshauptstädte'],
                rows: [
                  ['Westösterreich', 'Vorarlberg (Bregenz) · Tirol (Innsbruck) · Salzburg (Salzburg)'],
                  ['Süd- & Zentralösterreich', 'Kärnten (Klagenfurt) · Oberösterreich (Linz) · Steiermark (Graz)'],
                  ['Ostösterreich', 'Niederösterreich (St. Pölten) · Wien (Wien) · Burgenland (Eisenstadt)'],
                ],
              },
            },
          ],
          example: {
            problem: 'Warum verläuft ein großer Teil des Güterverkehrs zwischen Deutschland und Italien über den Brenner oder den Gotthard-Basistunnel statt über beliebige andere Alpentäler?',
            steps: [
              'Die meisten Alpenpässe liegen über 2.000 m hoch, sind steil und im Winter oft monatelang schneebedeckt.',
              'Der **Brennerpass** (1.370 m) nutzt eine tiefe natürliche Einkerbung im Alpenhauptkamm zwischen Inntal und Eisacktal und ist ganzjährig befahrbar.',
              'In der Schweiz beseitigt der **Gotthard-Basistunnel** (57 km auf ca. 550 m Höhe) die steile Bergfahrt komplett — so können schwere Güterzüge als Flachbahn durch die Alpen fahren.',
            ],
            answer: 'Geringe Scheitelhöhe (Brenner) oder ein flacher Basistunnel (Gotthard) sparen enorm viel Energie, Zeit und sichern die ganzjährige Passierbarkeit.',
          },
          labs: [
            {
              type: 'map',
              region: 'dach',
              mode: 'quiz',
              focus: 'CH,AT,bern,zuerich,genf,basel,wien,salzburg,graz,innsbruck',
              ask: 'Verorte Schweiz, Österreich und ihre acht wichtigsten Städte (Bern, Zürich, Genf, Basel, Wien, Salzburg, Graz, Innsbruck) auf der DACH-Karte!',
            },
            {
              type: 'map',
              region: 'dach',
              mode: 'explore',
              ask: 'Schalte die Flüsse auf der DACH-Karte ein und verfolge Aare (Bern), Rhein (Basel), Inn (Innsbruck) und Donau (Wien)!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Ordne diese fünf österreichischen Landeshauptstädte exakt von **Westen nach Osten**.',
              items: [
                'Bregenz (Vorarlberg am Bodensee)',
                'Innsbruck (Tirol im Inntal)',
                'Salzburg (Salzburg an der Salzach)',
                'Linz (Oberösterreich an der Donau)',
                'Wien (Wien im östlichen Donauraum)',
              ],
              hints: ['Starte ganz im Westen am Bodensee und folge der Linie Richtung Donau im Osten.'],
              explain: 'Von West nach Ost liegen die Städte exakt in der Reihe: Bregenz → Innsbruck → Salzburg → Linz → Wien.',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Region, Stadt oder Sprache dem passenden Raum zu.',
              groups: ['Schweizer Mittelland & Jura', 'Schweizer Alpen & Tessin', 'Österreichische Ostalpen', 'Österreichischer Donauraum & Osten'],
              items: [
                { text: 'Genf, Bern & Zürich', group: 0 },
                { text: 'Romandie (französischsprachige Westschweiz)', group: 0 },
                { text: 'Gotthardmassiv & italienischsprachiges Tessin', group: 1 },
                { text: 'Graubünden (Rätoromanisch) & Dufourspitze', group: 1 },
                { text: 'Tirol (Innsbruck) & Brennerpass', group: 2 },
                { text: 'Großglockner & Kärnten', group: 2 },
                { text: 'Wien, Linz & Neusiedler See (Burgenland)', group: 3 },
              ],
              hints: ['Trenne klar zwischen den drei Schweizer Zonen und Österreichs West-Ost-Gefälle.'],
              explain: 'So verknüpfst du Naturräume, Städte, Sprachen und Pässe in beiden Alpenländern zuverlässig.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die vier geografischen Kernbegriffe zu Schweiz und Österreich.',
              text: 'Die offizielle Bundesstadt der Schweiz ist {{1}} an der Aare; das Land zählt 26 Kantone und vier Landessprachen. Österreich gliedert sich in {{2}} Bundesländer, deren höchster Berg der {{3}} (3.798 m) ist. Der tiefste Hauptübergang über den österreichisch-italienischen Alpenkamm heißt {{4}}.',
              gaps: [['Bern'], ['9', 'neun'], ['Großglockner', 'Grossglockner'], ['Brennerpass', 'Brenner']],
              distractors: ['Zürich', '16'],
              hints: ['Regierungssitz an der Aare; Zahl der österreichischen Länder; 3.798-m-Gipfel; 1.370-m-Pass südlich von Innsbruck.'],
              explain: 'Bern, 9 Bundesländer, Großglockner und Brennerpass sind Schlüsselbegriffe der Alpengeografie.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über die Schweiz und Österreich sind geografisch korrekt?',
              options: [
                'Die vier Landessprachen der Schweiz sind Deutsch, Französisch, Italienisch und Rätoromanisch',
                'Österreich ist flächenmäßig gut doppelt so groß wie die Schweiz',
                'Graz ist die Hauptstadt der Steiermark und zweitgrößte Stadt Österreichs',
                'Die Donau entspringt im Schweizer Gotthardmassiv und fließt durch Bern',
              ],
              correct: [0, 1, 2],
              hints: ['Welcher Fluss fließt durch Bern, und wo entspringt die Donau?'],
              explain: 'Durch Bern fließt die **Aare** (ein Nebenfluss des Rheins), und die Donau entspringt im **Schwarzwald** (DE). Alle anderen drei Aussagen stimmen!',
            },
            {
              type: 'spotError',
              prompt: 'Ein Reiseplaner beschreibt eine Route durch die Schweiz und Österreich — finde den geografischen Fehler!',
              steps: [
                'Wir starten in Genf in der französischsprachigen Romandie am Westende des Schweizer Mittellands.',
                'Durch den 57 km langen Gotthard-Basistunnel fahren wir schnell ins italienischsprachige Tessin.',
                'Danach reisen wir ostwärts nach Österreich ins Burgenland, um dort den Großglockner (3.798 m) zu besteigen.',
              ],
              errorIndex: 2,
              fixes: [
                'Das **Burgenland** ist das flache Tiefland ganz im Osten Österreichs — der **Großglockner** liegt weit westlich in den Hohen Tauern (Kärnten/Osttirol)!',
                'Genf liegt in der italienischsprachigen Schweiz.',
                'Der Gotthard-Basistunnel verbindet Wien mit Prag.',
              ],
              correctFix: 0,
              hints: ['Wo liegt das Burgenland (Neusiedler See), und wo stehen die höchsten Berge Österreichs?'],
              explain: 'Das Burgenland gehört zum flachen Pannonischen Tiefland im Osten; der Großglockner erhebt sich in den Ostalpen zwischen Kärnten und Tirol.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sgeo-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest 1: Der DACH-Raum im Detail',
      intro: 'Prüfe dein Wissen zu allen 16 deutschen Bundesländern, den vier DACH-Großlandschaften sowie zu Naturräumen, Bundesländern und Pässen in der Schweiz und Österreich.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jede Stadt bzw. jedes Merkmal dem richtigen DACH-Staat zu.',
          groups: ['Deutschland', 'Schweiz', 'Österreich'],
          items: [
            { text: '16 Bundesländer (inkl. 3 Stadtstaaten) & Zugspitze (2.962 m)', group: 0 },
            { text: 'Landeshauptstädte Wiesbaden, Schwerin & Mainz', group: 0 },
            { text: '26 Kantone, 4 Landessprachen & Bundesstadt Bern', group: 1 },
            { text: 'Dreiteilung Jura – Mittelland – Alpen & Gotthard-Basistunnel', group: 1 },
            { text: '9 Bundesländer, Hauptstadt Wien & Großglockner (3.798 m)', group: 2 },
            { text: 'Brennerpass (Innsbruck) & Steppensee Neusiedler See', group: 2 },
          ],
          hints: ['Ordne Staatssystem, Gipfel, Städte und Naturräume sauber zu.'],
        },
        {
          type: 'order',
          prompt: 'Bringe die vier DACH-Großlandschaften in die richtige Reihenfolge von **Norden nach Süden**.',
          items: [
            'Norddeutsches Tiefland',
            'Mittelgebirgsschwelle',
            'Süddeutsches Schichtstufenland & Alpenvorland',
            'Hochgebirge der Alpen',
          ],
          hints: ['Von der flachen Küste hinauf ins Hochgebirge.'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige die Schlüsseldaten zum DACH-Raum.',
          text: 'Deutschland grenzt direkt an {{1}} Nachbarstaaten; die Landeshauptstadt von Nordrhein-Westfalen heißt {{2}}. In der Schweiz leben rund zwei Drittel der Bevölkerung im {{3}}, während die österreichische Hauptstadt {{4}} an der Donau liegt.',
          gaps: [['9', 'neun'], ['Düsseldorf', 'Duesseldorf'], ['Mittelland'], ['Wien']],
          distractors: ['Köln', 'Zürich'],
          hints: ['Anzahl Nachbarn DE; Landeshauptstadt NRW (nicht Köln!); Schweizer Kernraum zwischen Jura und Alpen; Hauptstadt AT.'],
        },
        {
          type: 'multi',
          prompt: 'Welche der folgenden Aussagen zum DACH-Raum sind fachlich richtig?',
          options: [
            'Schleswig-Holstein ist das einzige deutsche Bundesland mit Küsten an Nordsee und Ostsee',
            'Die deutschen Mittelgebirge sind erdgeschichtlich älter als die Alpen',
            'Innsbruck ist die Landeshauptstadt von Tirol, Graz die der Steiermark',
            'Das Saarland ist ein Stadtstaat und kleiner als Bremen',
          ],
          correct: [0, 1, 2],
          hints: ['Ist das Saarland ein Flächenland oder ein Stadtstaat?'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den geografischen Fehler in diesem DACH-Kurzprofil.',
          steps: [
            'Das Norddeutsche Tiefland ist durch eiszeitliche Moränen, Sander und Urstromtäler geprägt.',
            'Die Dufourspitze (4.634 m) ist der höchste Berg der Schweiz, der Großglockner (3.798 m) der höchste Österreichs.',
            'Hessen hat Frankfurt am Main als Landeshauptstadt und grenzt direkt an die Ostsee.',
          ],
          errorIndex: 2,
          fixes: [
            'Hessens Landeshauptstadt ist **Wiesbaden**, und Hessen ist ein mitteldeutsches Binnenland weit entfernt von der Ostsee!',
            'Die Dufourspitze liegt in Norddeutschland.',
            'Das Norddeutsche Tiefland ist ein junges Faltengebirge.',
          ],
          correctFix: 0,
          hints: ['Prüfe Hauptstadt und Lage Hessens.'],
        },
      ],
    }),
    project: {
      title: 'Nord-Süd-Transsekt durch den DACH-Raum: Von der Küste über die Alpen',
      brief: 'Erstelle eine strukturierte geografische Profilbeschreibung (ca. 12–16 Sätze) für eine gedachte Nord-Süd-Reise von **Kiel (Schleswig-Holstein)** über **Hannover**, den **Harz**, **München** und **Innsbruck** bis zum **Brennerpass** (oder alternativ über **Basel** und den **Gotthard** ins **Tessin**).',
      steps: [
        'Nenne alle durchquerten Bundesländer (bzw. Schweizer Regionen) samt ihrer Landeshauptstädte in Nord-Süd-Reihenfolge.',
        'Beschreibe zu jeder der vier Großlandschaften (Tiefland, Mittelgebirge, Schichtstufenland/Alpenvorland, Alpen) typische Höhenlage, Entstehung und ein konkretes Landschaftsmerkmal.',
        'Erkläre kurz die verkehrsgeografische Bedeutung des gewählten Alpenübergangs (Brennerpass oder Gotthard-Basistunnel).',
        'Schließe mit einem knappen Vergleich, wie sich Siedlungsdichte und Landschaft vom Tiefland bis ins Hochgebirge verändern.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Abfolge der Bundesländer/Regionen und Landeshauptstädte', points: 3 },
        { criterion: 'Fachlich präzise Beschreibung aller vier Großlandschaften (Relief & Entstehung)', points: 4 },
        { criterion: 'Schlüssige Einordnung von Brennerpass oder Gotthard als Alpenkorridor', points: 2 },
        { criterion: 'Klarer geographischer Vergleich von Siedlung und Landschaft', points: 1 },
      ],
      solution:
        'Unsere Nord-Süd-Reise startet in Kiel, der Landeshauptstadt Schleswig-Holsteins zwischen Nord- und Ostsee, und führt über den Stadtstaat Hamburg nach Niedersachsen (Hauptstadt Hannover). Dieser gesamte Nordabschnitt gehört zum eiszeitlich geformten Norddeutschen Tiefland (meist unter 200 m) mit Grund- und Endmoränen, Sandern wie der Lüneburger Heide und breiten Urstromtälern. Südlich von Hannover steigt das Relief zur Mittelgebirgsschwelle an: Durch Harz (Brocken 1.141 m) und das hessische Bergland (Landeshauptstadt Wiesbaden) prägen alte, abgerundete Bruchschollengebirge mit dichten Wäldern die Landschaft. Mit dem Eintritt nach Bayern (Hauptstadt München) durchqueren wir zunächst das Süddeutsche Schichtstufenland und die Donau-Linie, bevor sich das Alpenvorland mit flachen Schotterebenen und eiszeitlichen Zungenbeckenseen wie dem Starnberger See öffnet. Hinter der Grenze zu Österreich (Bundesland Tirol, Hauptstadt Innsbruck im Inntal) ragen die jungen, steil aufgefalteten Hochgebirgsketten der Ostalpen auf. Über den 1.370 m hohen Brennerpass — den tiefsten ganzjährig befahrbaren Übergang über den Alpenhauptkamm — führt die Achse weiter Richtung Italien. Während Tiefland und Alpenvorland breite Siedlungs- und Verkehrsflächen bieten, konzentrieren sich Städte und Infrastruktur im Hochgebirge eng auf die tief eingeschnittenen Haupttäler wie das Inntal.',
    },
  };

  // -------------------------------------------------------------------
  // STUFE 2: Europas Regionen, Länder & Hauptstädte
  // -------------------------------------------------------------------
  const s2: Stage = {
    id: 'sgeo-st2',
    name: 'Stufe 2: Europas Regionen, Länder & Hauptstädte',
    goal: 'Alle wichtigen Staaten und Hauptstädte West-, Mittel-, Nord-, Ost- und Südeuropas sicher verorten und Großregionen wie Benelux, Skandinavien, Baltikum, Iberien und den Balkan geografisch abgrenzen.',
    sheet: `# Geografie Europas & DACH — Stufe 2: Spickzettel

- **Westeuropa:**
  - **Frankreich** (Paris, „L’Hexagone“, Atlantik + Mittelmeer) · **Britische Inseln:** Vereinigtes Königreich (London; England, Schottland, Wales, Nordirland) & Irland (Dublin)
  - **Benelux:** Belgien (Brüssel), Niederlande (Amsterdam; ~26 % unter Meeresspiegel, Polder & Deiche), Luxemburg (Luxemburg)
- **Mitteleuropa (über DACH hinaus):**
  - **Polen** (Warschau, Tiefland/Weichsel) · **Tschechien** (Prag an der Moldau, Böhmisches Becken) · **Slowakei** (Bratislava an der Donau, Hohe Tatra) · **Ungarn** (Budapest an der Donau, Pannonisches Becken)
- **Nordeuropa & Baltikum:**
  - **Skandinavische Halbinsel:** Norwegen (Oslo, Fjorde/Skanden) & Schweden (Stockholm, Nadelwald/Seen) · **Nordische Länder (+3):** Dänemark (Kopenhagen, Jütland/Inseln), Finnland (Helsinki, >180.000 Seen), Island (Reykjavík — nördlichste Hauptstadt, Vulkaninsel)
  - **Baltikum (Nord → Süd):** Estland (Tallinn) → Lettland (Riga) → Litauen (Vilnius)
  - **Exklave Kaliningrad:** russisches Gebiet an der Ostsee zwischen Polen und Litauen ohne Landverbindung zum russischen Mutterland
- **Südeuropa & Balkan (3 große Halbinseln + Inseln):**
  - **Iberische Halbinsel:** Spanien (Madrid auf der Meseta) & Portugal (Lissabon an der Tejo-Mündung, westlichste Festlandshauptstadt)
  - **Apenninhalbinsel & Inseln:** Italien (Rom am Tiber; Sizilien & Sardinien), Malta (Valletta), Zypern (Nikosia)
  - **Balkan & Adria:** Slowenien (Ljubljana, Karst), Kroatien (Zagreb, Dalmatien >1.200 Inseln), Bosnien-Herzegowina (Sarajevo), Serbien (Belgrad), Montenegro (Podgorica), Albanien (Tirana), Nordmazedonien (Skopje), Kosovo (Pristina), Griechenland (Athen, Ägäis), Bulgarien (Sofia), Rumänien (Bukarest, Karpaten/Donaudelta)`,
    lessons: [
      {
        id: 'sgeo-l4',
        title: 'West- & Mitteleuropa: Frankreich, Benelux, Britische Inseln, Polen & Nachbarn',
        goal: 'Die Länder, Hauptstädte und prägenden Landschaften West- und Mitteleuropas — von den Niederlanden und den Britischen Inseln bis ins Pannonische Becken — sicher verorten.',
        set: makeSet('sgeo-l4-set', now, {
          kind: 'general',
          topic: 'West- & Mitteleuropa: Länder, Hauptstädte & Landschaften',
          intro: 'Zwischen dem Atlantik im Westen und den Karpaten im Osten liegt der dicht besiedelte Kern Europas: atlantisch geprägte Küsten- und Inselländer im Westen treffen auf weite Tiefländer, Gebirgskessel und Donaubecken in Mitteleuropa.',
          style: 'classic',
          format: 'workshop',
          glossary: [
            { term: 'Benelux', def: 'Kofferwort für die drei westeuropäischen Nachbarstaaten Belgien (Be), Niederlande (Ne) und Luxemburg (Lux).' },
            { term: 'Polder', def: 'Durch Deiche eingegrenztes und künstlich entwässertes Land unterhalb des Meeresspiegels (typisch für die Niederlande).' },
            { term: 'Pannonisches Becken', def: 'Weites, fruchtbares Tiefland in Ungarn und Nachbarländern, umgeben von Alpen, Karpaten und Dinarischem Gebirge.' },
          ],
          bites: [
            {
              title: 'Frankreich & Benelux: Zwischen Atlantik, Ärmelkanal und Rhein-Delta',
              text: '**Frankreich** (Hauptstadt **Paris** an der Seine, 551.695 km²) ist das flächenmäßig größte Land der EU und wird wegen seiner sechseckigen Umrisse oft **„L’Hexagone“** genannt. Es grenzt an Nordsee/Ärmelkanal, Atlantik und Mittelmeer zugleich; sein Relief reicht vom weiten Pariser Becken über das alte **Zentralmassiv** bis zu Pyrenäen und Westalpen. Nordöstlich schließen die drei **Benelux-Staaten** an: die **Niederlande** (**Amsterdam**; rund ein Viertel der Landesfläche liegt unter dem Meeresspiegel — geschützt durch Deiche und **Polder** am Rhein-Maas-Delta), **Belgien** (**Brüssel**; flaches Flandern im Norden, waldreiche Ardennen im Süden) und das kleine Großherzogtum **Luxemburg** (**Luxemburg**).',
              analogy: 'Die Niederlande liegen im riesigen Mündungsfächer von Rhein, Maas und Schelde — ohne Deiche und Pumpwerke stünde ein Viertel des Landes unter Wasser.',
              takeaway: 'Frankreich verbindet Atlantik und Mittelmeer; Benelux (BE, NL, LU) bildet das flache Küsten- und Deltaland am Nordwestrand Mitteleuropas.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche drei Staaten bilden zusammen die Benelux-Region?',
                options: [
                  'Belgien, Niederlande und Luxemburg',
                  'Belgien, Frankreich und Niederlande',
                  'Niederlande, Dänemark und Luxemburg',
                ],
                correct: 0,
                why: '**Be-Ne-Lux** steht genau für **Be**lgien (Brüssel), **Ne**derlande (Amsterdam) und **Lux**emburg (Luxemburg).',
              },
            },
            {
              title: 'Die Britischen Inseln: Großbritannien, Vereinigtes Königreich & Irland',
              text: 'Vor der Nordwestküste des Festlands liegen die **Britischen Inseln** — getrennt von Frankreich durch den **Ärmelkanal** und die nur 34 km breite **Straße von Dover**. Geografisch muss man hier exakt trennen: **Großbritannien** ist der Name der größeren Hauptinsel (mit England, Schottland und Wales). Der Staat **Vereinigtes Königreich** (Hauptstadt **London** an der Themse) umfasst Großbritannien **plus** Nordirland im Nordosten der Nachbarinsel. Der größere Teil der westlichen Insel bildet den eigenständigen Staat **Irland** (Hauptstadt **Dublin**), dessen mildes, regenreiches Atlantikklima ihr den Beinamen **„Grüne Insel“** verlieh.',
              pitfall: '„England“, „Großbritannien“ und „Vereinigtes Königreich“ sind nicht dasselbe! England ist nur ein Landesteil, Großbritannien die Hauptinsel und das Vereinigte Königreich der Gesamtstaat inklusive Nordirland.',
              takeaway: 'Britische Inseln = zwei souveräne Staaten: Vereinigtes Königreich (London) und Irland (Dublin).',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die gesamte Insel Irland gehört politisch zum Vereinigten Königreich.',
                answer: false,
                why: 'Nur **Nordirland** gehört zum Vereinigten Königreich — der Großteil der Insel ist die unabhängige Republik **Irland** mit der Hauptstadt Dublin.',
              },
            },
            {
              title: 'Östliches Mitteleuropa: Polen, Tschechien, Slowakei & Ungarn',
              text: 'Östlich des DACH-Raums prägen vier Länder den Übergang nach Osteuropa: **Polen** (**Warschau** an der Weichsel, 312.696 km²) besteht überwiegend aus weitem eiszeitlichem Tiefland zwischen Ostsee und Karpaten. **Tschechien** (**Prag** an der Moldau) bildet mit Böhmen einen markanten Gebirgskessel, umrahmt von Erzgebirge, Riesengebirge und Böhmerwald. Die **Slowakei** (**Bratislava** an der Donau — nur ~60 km östlich von Wien!) wird im Norden vom schroffen Hochgebirge der **Hohen Tatra** geprägt. **Ungarn** (**Budapest** an der Donau) liegt fast vollständig im fruchtbaren **Pannonischen Becken** rund um den großen, flachen Plattensee (Balaton).',
              analogy: 'Schau auf die Karte: Tschechien ist wie eine natürliche Schüssel aus Mittelgebirgen, Ungarn eine weite Tiefebene im Schutz des Karpatenbogens.',
              takeaway: 'Polen (Warschau), Tschechien (Prag), Slowakei (Bratislava) und Ungarn (Budapest) bilden das östliche Mitteleuropa zwischen Ostsee, Karpaten und Donau.',
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Welche zwei Hauptstädte liegen beide direkt an der Donau und nur rund 60 km voneinander entfernt?',
                options: [
                  'Wien und Bratislava',
                  'Prag und Warschau',
                  'Budapest und Prag',
                ],
                correct: 0,
                why: '**Wien** (Österreich) und **Bratislava** (Slowakei) sind die beiden am nächsten beieinanderliegenden Hauptstädte Europas (nach Rom/Vatikan) — verbunden durch die Donau.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wichtige Staaten West- und Mitteleuropas (außer DACH) samt Hauptstadt und prägendem Naturraum.',
              diagram: {
                type: 'table',
                title: 'West- & Mitteleuropa im Überblick',
                headers: ['Land', 'Hauptstadt', 'Prägender Naturraum'],
                rows: [
                  ['Frankreich', 'Paris', 'Pariser Becken, Zentralmassiv, Atlantik & Mittelmeer'],
                  ['Niederlande', 'Amsterdam', 'Rhein-Maas-Delta, Polder unter Meeresspiegel'],
                  ['Belgien / Luxemburg', 'Brüssel / Luxemburg', 'Flandern-Tiefland & Ardennen'],
                  ['Vereinigtes Königreich', 'London', 'Insel Großbritannien (Highlands, Tiefland) + Nordirland'],
                  ['Irland', 'Dublin', '„Grüne Insel“ im Atlantik, Zentrales Tiefland'],
                  ['Polen', 'Warschau', 'Nordeuropäisches Tiefland, Weichsel & Ostsee'],
                  ['Tschechien / Slowakei', 'Prag / Bratislava', 'Böhmisches Becken & Hohe Tatra (Karpaten)'],
                  ['Ungarn', 'Budapest', 'Pannonisches Becken (Puszta), Donau & Balaton'],
                ],
              },
            },
            {
              caption: 'Geografischer Kontrast zwischen atlantischem Westeuropa und kontinentalerem Mitteleuropa.',
              diagram: {
                type: 'compare',
                title: 'Westeuropa vs. Östliches Mitteleuropa',
                columns: [
                  {
                    title: 'Westeuropa (FR, Benelux, GB, IE)',
                    items: [
                      'Direkte Lage an Atlantik, Ärmelkanal & Nordsee',
                      'Große Seehäfen & Ästuare (Rotterdam, London)',
                      'Ganzjährig mild-feuchtes Seeklima',
                    ],
                  },
                  {
                    title: 'Östl. Mitteleuropa (PL, CZ, SK, HU)',
                    items: [
                      'Überwiegend Binnenländer (außer Polen/Ostsee)',
                      'Weite Tiefländer, Gebirgskessel & Karpaten',
                      'Stärkere Temperaturunterschiede Sommer/Winter',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum besitzen Tschechien, die Slowakei und Ungarn keinen eigenen Meereszugang — und wie sind sie dennoch ans europäische Wasserstraßennetz angebunden?',
            steps: [
              'Alle drei Staaten liegen als **Binnenländer** im Inneren Mitteleuropas, umgeben von Nachbarstaaten und Gebirgszügen (Böhmisches Randgebirge, Karpaten, Alpen).',
              '**Tschechien** entwässert über die **Elbe** (mit der Moldau ab Prag) Richtung Nordwesten durch Deutschland bis zum Nordseehafen Hamburg.',
              '**Slowakei** (Bratislava) und **Ungarn** (Budapest) liegen direkt an der schiffbaren **Donau**, die sowohl zum Schwarzen Meer als auch über den Main-Donau-Kanal Richtung Nordsee führt.',
            ],
            answer: 'Große internationale Ströme (Elbe und Donau) ersetzen fehlende Küsten zumindest teilweise als schiffbare Lebensadern zu Nordsee und Schwarzem Meer.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'FR,BE,NL,LU,GB,IE,PL,CZ,SK,HU',
              ask: 'Finde alle 10 Staaten West- und Mitteleuropas zielsicher auf der Europakarte!',
            },
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'paris,london,dublin,amsterdam,bruessel,warschau,prag,bratislava,budapest',
              ask: 'Pinne die neun großen Hauptstädte West- und Mitteleuropas möglichst genau auf die Karte!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jedes Land der passenden geografischen Teilregion zu.',
              groups: ['Britische Inseln', 'Benelux & Frankreich', 'Östliches Mitteleuropa'],
              items: [
                { text: 'Vereinigtes Königreich (London)', group: 0 },
                { text: 'Irland (Dublin)', group: 0 },
                { text: 'Niederlande (Amsterdam) & Belgien (Brüssel)', group: 1 },
                { text: 'Frankreich (Paris) & Luxemburg', group: 1 },
                { text: 'Polen (Warschau) & Tschechien (Prag)', group: 2 },
                { text: 'Slowakei (Bratislava) & Ungarn (Budapest)', group: 2 },
              ],
              hints: ['Trenne Inseln im Atlantik, westeuropäisches Festland und Länder östlich des DACH-Raums.'],
              explain: 'Diese drei Gruppen strukturieren West- und Mitteleuropa übersichtlich von West nach Ost.',
            },
            {
              type: 'connect',
              afterBite: 2,
              prompt: 'Verbinde jeden Staat West- oder Mitteleuropas mit seiner Hauptstadt.',
              nodes: [
                { id: 'nl', label: 'Niederlande', role: 'Staat' },
                { id: 'be', label: 'Belgien', role: 'Staat' },
                { id: 'cz', label: 'Tschechien', role: 'Staat' },
                { id: 'sk', label: 'Slowakei', role: 'Staat' },
                { id: 'hu', label: 'Ungarn', role: 'Staat' },
                { id: 'ams', label: 'Amsterdam', role: 'Hauptstadt' },
                { id: 'bru', label: 'Brüssel', role: 'Hauptstadt' },
                { id: 'prg', label: 'Prag', role: 'Hauptstadt' },
                { id: 'bra', label: 'Bratislava', role: 'Hauptstadt' },
                { id: 'bud', label: 'Budapest', role: 'Hauptstadt' },
              ],
              edgeKinds: [{ id: 'cap', label: 'Hauptstadt' }],
              expected: [
                { from: 'nl', to: 'ams', kind: 'cap' },
                { from: 'be', to: 'bru', kind: 'cap' },
                { from: 'cz', to: 'prg', kind: 'cap' },
                { from: 'sk', to: 'bra', kind: 'cap' },
                { from: 'hu', to: 'bud', kind: 'cap' },
              ],
              hints: ['Prag liegt an der Moldau, Bratislava und Budapest liegen beide an der Donau.'],
              explain: 'NL → Amsterdam, BE → Brüssel, CZ → Prag, SK → Bratislava, HU → Budapest.',
            },
            {
              type: 'cloze',
              prompt: 'Fülle die Lücken zu den Naturräumen West- und Mitteleuropas.',
              text: 'Rund ein Viertel der {{1}} liegt unter dem Meeresspiegel und wird durch Deiche und eingedeichte {{2}} geschützt. Ungarn liegt größtenteils im weiten {{3}}, das von Alpen, Karpaten und Dinarischem Gebirge eingerahmt wird.',
              gaps: [['Niederlande'], ['Polder'], ['Pannonischen Becken', 'Pannonische Becken']],
              distractors: ['Fjorde', 'Meseta'],
              hints: ['Welches Benelux-Land liegt am Rhein-Delta? Wie heißen eingedeichte Tieflandflächen? Wie heißt das große Becken Ungarns?'],
              explain: 'Die Niederlande mit ihren Poldern und Ungarn im Pannonischen Becken sind prägende Landschaften Europas.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Steckbrief zu West- und Mitteleuropa ist eine Aussage geografisch falsch. Finde sie!',
              steps: [
                'Frankreich grenzt sowohl an den Atlantik/Ärmelkanal als auch an das Mittelmeer.',
                'Polen erstreckt sich von der Ostseeküste über weites Tiefland bis an den Nordrand der Karpaten.',
                'Tschechien und die Slowakei teilen sich eine lange gemeinsame Küste an der Ostsee.',
              ],
              errorIndex: 2,
              fixes: [
                'Tschechien und die Slowakei sind reine **Binnenstaaten** — nur Polen (und Deutschland) grenzen hier an die Ostsee!',
                'Frankreich hat keinen Zugang zum Mittelmeer.',
                'Polens Hauptstadt ist Prag.',
              ],
              correctFix: 0,
              hints: ['Welches Land liegt zwischen Tschechien/Slowakei und der Ostsee?'],
              explain: 'Polen schirmt Tschechien und die Slowakei vollständig von der Ostsee ab — beide sind Binnenländer.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über die Britischen Inseln und Mitteleuropa stimmen?',
              options: [
                'Der Ärmelkanal und die Straße von Dover trennen Großbritannien vom europäischen Festland',
                'Dublin ist die Hauptstadt der Republik Irland',
                'Warschau liegt an der Weichsel, Prag an der Moldau',
                'Belgien, die Schweiz und Polen bilden zusammen die Benelux-Staaten',
              ],
              correct: [0, 1, 2],
              hints: ['Wofür stehen die Silben Be-Ne-Lux?'],
              explain: 'Benelux steht für Belgien, Niederlande und Luxemburg. Die ersten drei Aussagen sind exakt richtig.',
            },
          ],
        }),
      },
      {
        id: 'sgeo-l5',
        title: 'Nordeuropa & Baltikum: Skandinavien, Island, Finnland, Estland/Lettland/Litauen & Kaliningrad',
        goal: 'Skandinavien, die Nordischen Länder, die drei baltischen Staaten von Nord nach Süd und die geografische Besonderheit der Exklave Kaliningrad präzise unterscheiden.',
        set: makeSet('sgeo-l5-set', now, {
          kind: 'general',
          topic: 'Nordeuropa & Baltikum: Skandinavien, Seenplatten & Exklave Kaliningrad',
          intro: 'Im Norden Europas haben Eiszeitgletscher und der uralte Fennoskandische Schild eine unverwechselbare Welt aus Fjorden, hunderttausenden Seen, borealen Wäldern und Ostseeküsten geschaffen — inklusive einer faszinierenden geografischen Exklave.',
          style: 'discovery',
          format: 'detective',
          glossary: [
            { term: 'Fjord', def: 'Tief ins Land eingeschnittener, von eiszeitlichen Gletschern ausgeschürfter und später vom Meer überfluteter Meeresarm (typisch für Norwegen).' },
            { term: 'Fennoskandischer Schild', def: 'Erdgeschichtlich sehr alter, harter Gesteinssockel (Granit/Gneis) unter Skandinavien und Finnland.' },
            { term: 'Exklave', def: 'Gebietsteil eines Staates, der räumlich vollständig vom eigenen Hauptstaatsgebiet getrennt ist (z. B. Kaliningrad / Russland).' },
          ],
          hook: {
            title: 'Erst schätzen: Wie viele Seen zählt Finnland ungefähr?',
            text: 'Finnland trägt den Beinamen „Land der tausend Seen“. Durch die eiszeitliche Ausschürfung des harten Gesteinssockels sind es in Wahrheit aber viel mehr (ab 500 m² Fläche). Was schätzt du?',
            analogy: 'Auf fast jeden dreißigsten Einwohner Finnlands kommt statistisch ein eigener See!',
            check: {
              type: 'estimate',
              q: 'Ungefähre Anzahl der Seen in Finnland (in Tausend):',
              min: 10,
              max: 250,
              step: 10,
              unit: 'Tsd.',
              answer: 188,
              tolerance: 35,
              why: 'Finnland besitzt rund **188.000 Seen** (über 180.000) — ein klassisches Erbe des abschmelzenden Inlandeises auf dem harten Fennoskandischen Schild.',
            },
          },
          bites: [
            {
              title: 'Skandinavien vs. Nordische Länder: Sauber abgrenzen!',
              text: 'Im Alltag werden „Skandinavien“ und „Nordeuropa“ oft durcheinandergeworfen — geografisch gibt es aber klare Grenzen: Die **Skandinavische Halbinsel** umfasst vor allem **Norwegen** (**Oslo**; schroffe Gebirgskette der Skanden, tief eingeschnittene **Fjorde** am Nordatlantik) und **Schweden** (**Stockholm** auf 14 Inseln; größtes Land Nordeuropas, ~60 % borealer Nadelwald, große Seen Vänern und Vättern). Kulturell-sprachlich zählt auch **Dänemark** (**Kopenhagen** auf der Insel Seeland, Halbinsel Jütland) zu Skandinavien. Nimmt man **Finnland** (**Helsinki**, über 180.000 Eiszeitseen) und die nordatlantische Vulkaninsel **Island** (**Reykjavík** — nördlichste Hauptstadt eines souveränen Staates, 64° N) hinzu, spricht man von den fünf **Nordischen Ländern**.',
              pitfall: 'Finnland und Island gehören geografisch **nicht** zur Skandinavischen Halbinsel (Finnland spricht auch keine skandinavische, sondern eine finno-ugrische Sprache) — beide gehören aber zu den fünf **Nordischen Ländern**!',
              takeaway: 'Skandinavische Halbinsel = NO + SE (+ DK sprachlich); Nordische Länder = NO, SE, DK, FI, IS.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche Hauptstadt ist die nördlichste Hauptstadt eines souveränen Staates der Erde?',
                options: ['Reykjavík (Island)', 'Oslo (Norwegen)', 'Helsinki (Finnland)'],
                correct: 0,
                why: '**Reykjavík** liegt auf 64° 08′ Nord und ist damit die nördlichste Hauptstadt eines unabhängigen Staates.',
              },
            },
            {
              title: 'Das Baltikum von Nord nach Süd: Estland, Lettland, Litauen',
              text: 'Östlich der Ostsee liegen die drei **baltischen Staaten** — merke sie dir ganz einfach **alphabetisch von Nord nach Süd**: Ganz im Norden liegt **Estland** (Hauptstadt **Tallinn** am Finnischen Meerbusen, nur ~80 km per Fähre von Helsinki entfernt). In der Mitte folgt **Lettland** (**Riga** am Rigaischen Meerbusen, Mündung der Düna). Ganz im Süden liegt das bevölkerungsreichste der drei Länder, **Litauen** (**Vilnius** im Landesinneren; an der Küste zieht sich die sandige **Kurische Nehrung** entlang). Landschaftlich dominiert im gesamten Baltikum ein flaches, eiszeitlich geformtes Tiefland mit Wäldern, Mooren und Seen.',
              analogy: 'E – L – L wie im Alphabet (Estland, Lettland, Litauen) führt dich exakt von Norden nach Süden an der Ostseeküste entlang!',
              takeaway: 'Baltikum Nord → Süd (alphabetisch!): Estland (Tallinn) → Lettland (Riga) → Litauen (Vilnius).',
              figure: 1,
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Wie lautet die exakte Reihenfolge der drei baltischen Staaten von **Norden nach Süden**?',
                options: [
                  'Estland → Lettland → Litauen',
                  'Litauen → Lettland → Estland',
                  'Lettland → Estland → Litauen',
                ],
                correct: 0,
                why: 'Die alphabetische Reihenfolge **Estland (E) → Lettland (L) → Litauen (L)** entspricht exakt der Nord-Süd-Lage an der Ostsee.',
              },
            },
            {
              title: 'Die Exklave Kaliningrad an der Ostsee',
              text: 'Schaut man auf die Ostseeküste direkt südwestlich von Litauen und nördlich von Polen, entdeckt man eine besondere geografische Formation: die russische Oblast **Kaliningrad** (ehemals Königsberg). Sie hat **keine Landverbindung** zum übrigen russischen Staatsgebiet — dazwischen liegen Litauen, Lettland und Belarus. In der politischen Geografie nennt man ein solches abgetrenntes Gebiet eine **Exklave** (aus Sicht Russlands). Über die Ostsee besitzt Kaliningrad den einzigen ganzjährig **eisfreien** russischen Ostseehafen, da die nördlichere Bucht bei Sankt Petersburg im Winter zufrieren kann.',
              contrast: {
                myth: 'Exklave und Enklave bedeuten genau dasselbe.',
                reality: 'Eine **Exklave** ist ein vom Mutterland abgetrenntes Gebiet (Kaliningrad für Russland). Eine echte **Enklave** wäre vollständig von einem *einzigen* fremden Staat umschlossen — Kaliningrad grenzt aber an zwei Staaten (Polen, Litauen) und ans Meer (Ostsee), ist also eine **Halb-Exklave**, keine Voll-Enklave.',
              },
              takeaway: 'Kaliningrad liegt zwischen Polen und Litauen an der Ostsee und ist eine russische Exklave ohne Landverbindung zum Mutterland.',
              check: {
                type: 'tf',
                statement: 'Die russische Exklave Kaliningrad liegt an der Ostsee zwischen Polen und Litauen.',
                answer: true,
                why: 'Exakt! Südlich grenzt Polen, nördlich und östlich Litauen, und westlich die Ostsee an die Oblast Kaliningrad.',
              },
            },
          ],
          figures: [
            {
              caption: 'Klare Abgrenzung zwischen der Skandinavischen Halbinsel und den fünf Nordischen Ländern.',
              diagram: {
                type: 'venn',
                title: 'Skandinavien vs. Nordische Länder',
                sets: [
                  { label: 'Skandinavien (Kultur/Halbinsel)', items: ['Dänemark (Jütland & Inseln)'] },
                  { label: 'Weitere Nordische Länder', items: ['Finnland (Seenplatte)', 'Island (Vulkaninsel)'] },
                ],
                shared: ['Norwegen (Fjorde & Skanden)', 'Schweden (Nadelwald & Seen)'],
              },
            },
            {
              caption: 'Nordeuropa & Baltikum: Staaten, Hauptstädte und prägende Landschaften.',
              diagram: {
                type: 'table',
                title: 'Nordeuropa & Baltikum kompakt',
                headers: ['Land', 'Hauptstadt', 'Landschaft & Besonderheit'],
                rows: [
                  ['Island', 'Reykjavík', 'Vulkaninsel, Geysire & Gletscher am Atlantik'],
                  ['Norwegen', 'Oslo', 'Skanden-Gebirge & tiefe Atlantik-Fjorde'],
                  ['Schweden', 'Stockholm', 'Borealer Nadelwald, Schärenküste, Vänern-See'],
                  ['Dänemark', 'Kopenhagen', 'Flaches Moränenland (Jütland & Inseln am Öresund)'],
                  ['Finnland', 'Helsinki', 'Fennoskandischer Schild, >180.000 Seen'],
                  ['Estland', 'Tallinn', 'Nördlichstes Baltikum, Inseln Saaremaa & Hiiumaa'],
                  ['Lettland', 'Riga', 'Tiefland & Rigaischer Meerbusen (Düna-Mündung)'],
                  ['Litauen', 'Vilnius', 'Südlichstes Baltikum, Kurische Nehrung (Ostsee)'],
                ],
              },
            },
          ],
          example: {
            problem: 'Warum verläuft der Fähr- und Bahnverkehr zwischen Stockholm, Helsinki, Tallinn und Warschau entlang der Ostsee so eng vernetzt — und weshalb muss eine Landreise von Kaliningrad nach Moskau fremdes Staatsgebiet durchqueren?',
            steps: [
              'Die Ostsee bildet ein geschütztes Binnenmeer: Zwischen **Helsinki** (FI) und **Tallinn** (EE) liegen nur rund 80 km Wasserweg — kürzer als manche regionale Autofahrt.',
              'An der Ostküste verbindet die Nord-Süd-Achse (Via Baltica) **Tallinn → Riga → Vilnius → Warschau** durch das flache baltische Tiefland.',
              '**Kaliningrad** liegt als **Exklave** zwischen Polen und Litauen; für eine direkte Landverbindung nach Russland muss man mindestens Litauen und Belarus durchqueren.',
            ],
            answer: 'Kurze Seewege machen die Ostsee zur verbindenden Brücke, während Kaliningrad geografisch vom russischen Kernland getrennt liegt.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'IS,NO,SE,DK,FI,EE,LV,LT',
              ask: 'Verorte alle fünf Nordischen Länder sowie die drei baltischen Staaten auf der Europakarte (und zoome heran, um Kaliningrad zu entdecken!).',
            },
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'reykjavik,oslo,stockholm,kopenhagen,helsinki,tallinn,riga,vilnius',
              ask: 'Trainiere die acht Hauptstädte Nordeuropas und des Baltikums per Pin auf der Europakarte!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Ordne diese fünf Regionen an der Ostsee bzw. im Norden exakt von **Norden nach Süden**.',
              items: [
                'Finnland (Helsinki am Finnischen Meerbusen)',
                'Estland (Tallinn)',
                'Lettland (Riga)',
                'Litauen (Vilnius)',
                'Exklave Kaliningrad (zwischen Litauen und Polen)',
              ],
              hints: ['Starte nördlich des Finnischen Meerbusens und folge der Ostseeküste alphabetisch durchs Baltikum nach Süden.'],
              explain: 'Nord → Süd: Finnland → Estland → Lettland → Litauen → Kaliningrad.',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jedes Land bzw. jede Stadt der richtigen geografischen Gruppe zu.',
              groups: ['Skandinavische Halbinsel', 'Weitere Nordische Länder', 'Baltikum'],
              items: [
                { text: 'Norwegen (Oslo) & Fjorde', group: 0 },
                { text: 'Schweden (Stockholm) & Schärenküste', group: 0 },
                { text: 'Island (Reykjavík)', group: 1 },
                { text: 'Finnland (Helsinki) & Dänemark (Kopenhagen)', group: 1 },
                { text: 'Estland (Tallinn) & Lettland (Riga)', group: 2 },
                { text: 'Litauen (Vilnius)', group: 2 },
              ],
              hints: ['Nur Norwegen und Schweden bilden die große Skandinavische Halbinsel.'],
              explain: 'NO/SE = Skandinavische Halbinsel; DK/FI/IS = weitere Nordische Länder; EE/LV/LT = Baltikum.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Fachbegriffe und Hauptstädte zu Nordeuropa und dem Baltikum.',
              text: 'Die tief eingeschnittenen, vom Meer gefluteten Gletschertäler Norwegens heißen {{1}}. Die Hauptstadt Lettlands ist {{2}} am Rigaischen Meerbusen. Das zwischen Polen und Litauen gelegene russische Gebiet Kaliningrad ist geografisch eine {{3}}.',
              gaps: [['Fjorde'], ['Riga'], ['Exklave']],
              distractors: ['Polder', 'Tallinn'],
              hints: ['Norwegische Küstenform; Hauptstadt in der Mitte des Baltikums; Fachbegriff für abgetrennten Landesteil.'],
              explain: 'Fjorde (Norwegen), Riga (Lettland) und Exklave (Kaliningrad) sind zentrale Begriffe Nordosteuropas.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den geografischen Fehler in dieser Beschreibung Nordeuropas!',
              steps: [
                'Reykjavík auf Island ist die nördlichste Hauptstadt eines souveränen Staates weltweit.',
                'Finnland verdankt seine über 180.000 Seen der eiszeitlichen Ausschürfung des harten Fennoskandischen Schilds.',
                'Litauen ist der nördlichste der drei baltischen Staaten und liegt direkt gegenüber von Helsinki.',
              ],
              errorIndex: 2,
              fixes: [
                '**Estland** (Hauptstadt Tallinn) ist der nördlichste baltische Staat direkt gegenüber von Helsinki — **Litauen** liegt ganz im Süden des Baltikums!',
                'Reykjavík liegt auf dem europäischen Festland in Norwegen.',
                'Finnland besitzt fast keine natürlichen Seen.',
              ],
              correctFix: 0,
              hints: ['Denke an die alphabetische Nord-Süd-Regel E – L – L!'],
              explain: 'Estland liegt im Norden (gegenüber Helsinki), Lettland in der Mitte und Litauen im Süden des Baltikums.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Nordeuropa und das Baltikum treffen zu?',
              options: [
                'Kopenhagen liegt auf der dänischen Insel Seeland am Öresund',
                'Estland, Lettland und Litauen liegen alle an der Ostsee',
                'Kaliningrad grenzt zu Lande an Polen und Litauen',
                'Norwegen ist ein flaches Binnenland ohne Meereszugang',
              ],
              correct: [0, 1, 2],
              hints: ['Denke an Norwegens lange Atlantik- und Fjordküste!'],
              explain: 'Norwegen hat eine der längsten und zerklüftetsten Küstenlinien Europas; die ersten drei Aussagen sind korrekt.',
            },
          ],
        }),
      },
      {
        id: 'sgeo-l6',
        title: 'Südeuropa & Balkan: Iberische Halbinsel, Italien, Griechenland, Adria & Südosteuropa',
        goal: 'Die drei großen südeuropäischen Halbinseln, ihre Staaten und Hauptstädte sowie prägende Naturformen wie Meseta, Po-Ebene, Karst und Ägäis sicher beherrschen.',
        set: makeSet('sgeo-l6-set', now, {
          kind: 'general',
          topic: 'Südeuropa & Balkan: Halbinseln, Adria, Karst & Hauptstädte',
          intro: 'Drei markante Halbinseln ragen von Europa weit ins Mittelmeer hinein: die kompakte Iberische Halbinsel im Westen, die stiefelförmige Apenninhalbinsel in der Mitte und die stark zerklüftete, gebirgige Balkanhalbinsel im Südosten.',
          style: 'classic',
          format: 'workshop',
          glossary: [
            { term: 'Meseta', def: 'Weite, im Mittel 600–800 m hohe zentrale Hochebene im Inneren Spaniens, auf der auch Madrid liegt.' },
            { term: 'Karst', def: 'Durch chemische Auflösung von Kalkstein geprägte Landschaft mit Dolinen, Höhlen und unterirdischen Flüssen (namensgebend: der Karst in Slowenien/Kroatien).' },
            { term: 'Längsküste (Dalmatinischer Typ)', def: 'Küstenform, bei der Gebirgsketten parallel zur Küste verlaufen und teilweise vom Meer überflutet sind — es entstehen zahllose langgestreckte Inseln (Kroatien).' },
          ],
          bites: [
            {
              title: 'Iberische Halbinsel & Apenninhalbinsel: Spanien, Portugal & Italien',
              text: 'Ganz im Südwesten liegt die **Iberische Halbinsel**, durch die **Pyrenäen** klar von Frankreich getrennt: **Spanien** (Hauptstadt **Madrid**, auf ~650 m Höhe mitten auf der zentralen Hochebene **Meseta** gelegen — die höchstgelegene große Hauptstadt Europas!) nimmt rund 85 % der Fläche ein; die westliche Atlantikküste bildet **Portugal** (Hauptstadt **Lissabon** an der Tejo-Mündung, westlichste Hauptstadt des europäischen Festlands). In der Mitte des Mittelmeers ragt **Italien** (**Rom** am Tiber) als **Apenninhalbinsel** weit nach Süden — im Norden begrenzt von den Alpen und der fruchtbaren **Po-Ebene**, flankiert von den großen Inseln **Sizilien** und **Sardinien** sowie dem kleinen Inselstaat **Malta** (**Valletta**).',
              analogy: 'Iberien wirkt wie ein hochgelegenes Plateau (Meseta) mit schmalen Küstensäumen, während Italien vom Apennin wie von einem zentralen Rückgrat durchzogen wird.',
              takeaway: 'Iberische Halbinsel = Spanien (Madrid) & Portugal (Lissabon); Apenninhalbinsel = Italien (Rom) + Inselstaaten Malta (Valletta) & Zypern (Nikosia).',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche Besonderheit kennzeichnet die geografische Lage der spanischen Hauptstadt Madrid?',
                options: [
                  'Sie liegt im Landesinneren auf der ca. 650 m hohen Hochebene Meseta',
                  'Sie ist eine Hafenstadt an der Mittelmeerküste',
                  'Sie liegt direkt am Nordhang der Pyrenäen',
                ],
                correct: 0,
                why: '**Madrid** liegt zentral auf der **Meseta** (~650 m ü. M.) und ist damit die höchstgelegene große Hauptstadt Europas.',
              },
            },
            {
              title: 'Adria & Westbalkan: Karst, Inselküsten & Dinarische Alpen',
              text: 'Östlich der Adria beginnt die gebirgige **Balkanhalbinsel** (Südosteuropa). Entlang der Adriaküste reihen sich von Nord nach Süd **Slowenien** (**Ljubljana** — Übergang zwischen Alpen, **Karst** und Adria), **Kroatien** (**Zagreb** — halbmondförmig mit über 1.200 Inseln entlang der dalmatinischen Längsküste), **Montenegro** (**Podgorica**, „Schwarze Berge“) und **Albanien** (**Tirana** an der Straße von Otranto). Im gebirgigen Landesinneren der **Dinarischen Alpen** liegen **Bosnien und Herzegowina** (**Sarajevo**, nur minimaler Adriazugang bei Neum) sowie die Binnenstaaten **Serbien** (**Belgrad** an der Mündung der Save in die Donau), **Kosovo** (**Pristina**) und **Nordmazedonien** (**Skopje**). Die Kalkgebirge Sloweniens und Kroatiens sind das klassische **Karstgebiet** Europas mit spektakulären Tropfsteinhöhlen und unterirdischen Flüssen.',
              analogy: 'Die kroatische Küste sieht aus wie teilweise versunkene Gebirgsrücken: lange, schmale Inseln laufen genau parallel zum Festland.',
              takeaway: 'Adria-Küste Nord → Süd: Slowenien, Kroatien (Dalmatien), Montenegro, Albanien; dahinter das Karst- und Gebirgsland des Westbalkans.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welches Land an der Adria besitzt über 1.200 langgestreckte Inseln entlang seiner dalmatinischen Längsküste?',
                options: ['Kroatien', 'Serbien', 'Nordmazedonien'],
                correct: 0,
                why: '**Kroatien** (Hauptstadt Zagreb) prägt mit Istrien und Dalmatien fast die gesamte Ostküste der Adria — Serbien und Nordmazedonien sind Binnenstaaten.',
              },
            },
            {
              title: 'Griechenland, Ostbalkan & östliches Mittelmeer',
              text: 'Den Süden der Balkanhalbinsel bildet **Griechenland** (Hauptstadt **Athen**): ein gebirgiges, extrem stark zerklüftetes Küsten- und Inselland zwischen Ionischem Meer und **Ägäis** mit über 3.000 Inseln (größte Insel: **Kreta**, Halbinsel **Peloponnes**). Im Osten des Balkans liegen **Bulgarien** (**Sofia**; durchzogen vom Balkangebirge, Küste am Schwarzen Meer) und nördlich der Donau **Rumänien** (**Bukarest**; durchzogen vom **Karpatenbogen** bis zum artenreichen **Donaudelta** am Schwarzen Meer). Ganz im Südosten des Mittelmeers liegt schließlich der EU-Inselstaat **Zypern** (**Nikosia**, drittgrößte Mittelmeerinsel).',
              pitfall: 'Verwechsle nicht **Bukarest** (Rumänien) und **Budapest** (Ungarn) — beide liegen zwar in Südost-/Mitteleuropa, aber Budapest liegt an der Donau in Ungarn, Bukarest in der Walachei in Rumänien!',
              takeaway: 'Südosteuropa umfasst Griechenland (Athen, Ägäis), Bulgarien (Sofia) und Rumänien (Bukarest, Karpaten/Donaudelta) plus Zypern (Nikosia).',
              labIndex: 1,
              check: {
                type: 'tf',
                statement: 'Rumäniens Hauptstadt heißt Budapest und liegt direkt am Donaudelta.',
                answer: false,
                why: 'Achtung Verwechslungsfalle! Rumäniens Hauptstadt heißt **Bukarest** (in der Walachischen Tiefebene); **Budapest** ist die Hauptstadt Ungarns.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei großen südeuropäischen Halbinseln im direkten geografischen Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Europas 3 südliche Halbinseln',
                columns: [
                  {
                    title: 'Iberische Halbinsel',
                    items: ['Spanien & Portugal', 'Kompakte Form, Meseta-Hochland', 'Pyrenäen als Nordgrenze'],
                  },
                  {
                    title: 'Apenninhalbinsel',
                    items: ['Italien (+ San Marino/Vatikan)', 'Schmale Stiefelform, Apennin', 'Po-Ebene, Sizilien & Sardinien'],
                  },
                  {
                    title: 'Balkanhalbinsel',
                    items: ['Griechenland, Adria- & Ostbalkan', 'Stark zerklüftete Küsten & Inseln', 'Dinariden, Karst, Balkangebirge'],
                  },
                ],
              },
            },
            {
              caption: 'Räumliche Gliederung Süd- und Südosteuropas nach Halbinseln und Inselstaaten.',
              diagram: {
                type: 'hierarchy',
                title: 'Südeuropa & Südosteuropa',
                root: 'Mittelmeer- & Balkanraum',
                children: [
                  { label: 'Iberien (West)', children: ['Spanien (Madrid)', 'Portugal (Lissabon)'] },
                  { label: 'Zentrales Mittelmeer', children: ['Italien (Rom)', 'Malta (Valletta)'] },
                  { label: 'Adria & Westbalkan', children: ['SI · HR · BA · RS', 'ME · AL · MK · XK'] },
                  { label: 'Ostbalkan & Ägäis', children: ['Griechenland (Athen)', 'Bulgarien · Rumänien · Zypern'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum versickert im kroatischen und slowenischen Hinterland Regenwasser oft binnen Minuten spurlos im Boden, statt normale Bäche an der Oberfläche zu bilden?',
            steps: [
              'Die Dinarischen Alpen und der slowenische **Karst** bestehen aus mächtigen, zerklüfteten **Kalksteinschichten**.',
              'Leicht saures Regenwasser (mit gelöstem $CO_2$) löst Kalkstein chemisch auf — so entstehen Trichter (**Dolinen**), Klüfte und riesige unterirdische Höhlensysteme.',
              'Das Wasser fließt daher oft kilometerweit unterirdisch als Höhlenfluss ab und tritt erst als starke Karstquelle wieder zutage.',
            ],
            answer: 'Chemische Kalksteinlösung (**Verkarstung**) lenkt das Oberflächenwasser in unterirdische Kluft- und Höhlensysteme um.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'PT,ES,IT,GR,HR,SI,RS,BA,AL,RO,BG,CY,MT',
              ask: 'Trainiere die 13 wichtigsten Staaten Südeuropas und des Balkans auf der Europakarte!',
            },
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'lissabon,madrid,rom,athen,zagreb,ljubljana,belgrad,sarajevo,sofia,bukarest',
              ask: 'Pinne die zehn großen Hauptstädte Südeuropas und des Balkans zielsicher auf die Karte!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jedes Land bzw. jede Landschaft der richtigen südeuropäischen Teilregion zu.',
              groups: ['Iberische Halbinsel', 'Apennin & Mittelmeerinseln', 'Adria & Balkan'],
              items: [
                { text: 'Spanien (Meseta) & Portugal (Lissabon)', group: 0 },
                { text: 'Pyrenäen & Tejo-Mündung', group: 0 },
                { text: 'Italien (Po-Ebene & Apennin)', group: 1 },
                { text: 'Sizilien, Sardinien, Malta & Zypern', group: 1 },
                { text: 'Kroatien (Dalmatien), Slowenien (Karst) & Serbien', group: 2 },
                { text: 'Griechenland (Ägäis), Bulgarien & Rumänien', group: 2 },
              ],
              hints: ['Trenne die drei großen Halbinseln von West nach Ost!'],
              explain: 'Die Dreiteilung Iberien – Apennin/Inseln – Balkan macht ganz Südeuropa sofort überschaubar.',
            },
            {
              type: 'connect',
              afterBite: 1,
              prompt: 'Verbinde jeden Staat Südosteuropas mit seiner richtigen Hauptstadt.',
              nodes: [
                { id: 'si', label: 'Slowenien', role: 'Staat' },
                { id: 'hr', label: 'Kroatien', role: 'Staat' },
                { id: 'rs', label: 'Serbien', role: 'Staat' },
                { id: 'ro', label: 'Rumänien', role: 'Staat' },
                { id: 'bg', label: 'Bulgarien', role: 'Staat' },
                { id: 'lju', label: 'Ljubljana', role: 'Hauptstadt' },
                { id: 'zag', label: 'Zagreb', role: 'Hauptstadt' },
                { id: 'bel', label: 'Belgrad', role: 'Hauptstadt' },
                { id: 'buk', label: 'Bukarest', role: 'Hauptstadt' },
                { id: 'sof', label: 'Sofia', role: 'Hauptstadt' },
              ],
              edgeKinds: [{ id: 'cap', label: 'Hauptstadt' }],
              expected: [
                { from: 'si', to: 'lju', kind: 'cap' },
                { from: 'hr', to: 'zag', kind: 'cap' },
                { from: 'rs', to: 'bel', kind: 'cap' },
                { from: 'ro', to: 'buk', kind: 'cap' },
                { from: 'bg', to: 'sof', kind: 'cap' },
              ],
              hints: ['Belgrad liegt an Donau & Save; Bukarest in Rumänien (nicht Budapest!).'],
              explain: 'SI → Ljubljana, HR → Zagreb, RS → Belgrad, RO → Bukarest, BG → Sofia.',
            },
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Ordne diese sechs südeuropäischen Hauptstädte exakt von **Westen nach Osten**.',
              items: [
                'Lissabon (Portugal am Atlantik)',
                'Madrid (Spanien auf der Meseta)',
                'Rom (Italien am Tiber)',
                'Zagreb (Kroatien)',
                'Athen (Griechenland an der Ägäis)',
                'Nikosia (Zypern im östlichen Mittelmeer)',
              ],
              hints: ['Starte am Atlantik auf der Iberischen Halbinsel und wandere über Italien und den Balkan bis ins östliche Mittelmeer.'],
              explain: 'West → Ost: Lissabon → Madrid → Rom → Zagreb → Athen → Nikosia.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Fachbegriffe zur Geografie Südeuropas.',
              text: 'Die westlichste Hauptstadt des europäischen Festlands ist {{1}} in Portugal. Im Inneren Spaniens liegt Madrid auf der zentralen Hochebene {{2}}. Die von Kalksteinlösung, Dolinen und Höhlen geprägte Landschaft Sloweniens und Kroatiens nennt man {{3}}.',
              gaps: [['Lissabon'], ['Meseta'], ['Karst']],
              distractors: ['Polder', 'Athen'],
              hints: ['Hauptstadt an der Tejo-Mündung; spanisches Hochplateau; kalkige Höhlenlandschaft.'],
              explain: 'Lissabon (Westspitze), Meseta (Spanien) und Karst (Slowenien/Kroatien) sind Schlüsselbegriffe Südeuropas.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Mittelmeer-Reiseplan stimmt ein geografisches Detail nicht. Finde es!',
              steps: [
                'Start in Lissabon an der Atlantikküste Portugals, danach Fahrt über die Meseta nach Madrid.',
                'Weiterflug nach Rom auf der Apenninhalbinsel und Abstecher nach Sizilien.',
                'Abschluss an der Adriaküste im Binnenstaat Serbien, direkt am Strand von Belgrad.',
              ],
              errorIndex: 2,
              fixes: [
                '**Serbien** ist ein **Binnenstaat** ohne Meeresküste — Belgrad liegt an Save und Donau, nicht an der Adria!',
                'Lissabon liegt am Schwarzen Meer.',
                'Sizilien gehört zu Griechenland.',
              ],
              correctFix: 0,
              hints: ['Welche Staaten haben tatsächlich eine Adriaküste, und welcher Satz widerspricht sich schon selbst?'],
              explain: 'Serbien hat keinen Zugang zur Adria (die Adriaküste gehört u. a. zu Italien, Slowenien, Kroatien, Montenegro und Albanien).',
            },
          ],
        }),
      },
    ],
    test: makeSet('sgeo-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest 2: Europas Regionen, Länder & Hauptstädte',
      intro: 'Prüfe deine Karten- und Hauptstadtsicherheit quer durch West-, Mittel-, Nord-, Ost- und Südeuropa.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes Land-Hauptstadt-Paar der passenden europäischen Großregion zu.',
          groups: ['Westeuropa', 'Mitteleuropa', 'Nordeuropa & Baltikum', 'Südeuropa & Balkan'],
          items: [
            { text: 'Niederlande (Amsterdam) & Irland (Dublin)', group: 0 },
            { text: 'Frankreich (Paris) & Belgien (Brüssel)', group: 0 },
            { text: 'Polen (Warschau) & Tschechien (Prag)', group: 1 },
            { text: 'Ungarn (Budapest) & Slowakei (Bratislava)', group: 1 },
            { text: 'Norwegen (Oslo) & Estland (Tallinn)', group: 2 },
            { text: 'Island (Reykjavík) & Litauen (Vilnius)', group: 2 },
            { text: 'Portugal (Lissabon) & Kroatien (Zagreb)', group: 3 },
            { text: 'Griechenland (Athen) & Rumänien (Bukarest)', group: 3 },
          ],
          hints: ['Nutze die Himmelsrichtungen und Halbinseln als Kompass!'],
        },
        {
          type: 'order',
          prompt: 'Ordne diese fünf europäischen Hauptstädte von **Norden nach Süden**.',
          items: [
            'Reykjavík (Island, ~64° N)',
            'Helsinki (Finnland, ~60° N)',
            'Tallinn (Estland, ~59° N)',
            'Warschau (Polen, ~52° N)',
            'Athen (Griechenland, ~38° N)',
          ],
          hints: ['Beginne bei der nördlichsten Hauptstadt der Welt und wandere südwärts bis ins östliche Mittelmeer.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die fehlenden Hauptstädte und Fachbegriffe aus Stufe 2.',
          text: 'Die drei baltischen Staaten heißen von Nord nach Süd Estland, {{1}} und Litauen. Zwischen Polen und Litauen liegt die russische {{2}} Kaliningrad. Rumäniens Hauptstadt ist {{3}}, während {{4}} die Hauptstadt der Slowakei an der Donau ist.',
          gaps: [['Lettland'], ['Exklave'], ['Bukarest'], ['Bratislava']],
          distractors: ['Budapest', 'Enklave'],
          hints: ['Mittlerer baltischer Staat; abgetrennter Gebietsteil; nicht Budapest; slowakische Hauptstadt nahe Wien.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über Europas Regionen sind geografisch korrekt?',
          options: [
            'Finnland und Island gehören zu den Nordischen Ländern, liegen aber nicht auf der Skandinavischen Halbinsel',
            'Madrid liegt auf der spanischen Hochebene Meseta im Landesinneren',
            'Kroatien besitzt eine ausgeprägte Längsküste mit über 1.200 Adriainseln',
            'Irland und Großbritannien bilden zusammen die Iberische Halbinsel',
          ],
          correct: [0, 1, 2],
          hints: ['Welche beiden Staaten liegen auf der Iberischen Halbinsel?'],
        },
        {
          type: 'spotError',
          prompt: 'Entlarve den geografischen Fehler in dieser Europa-Übersicht.',
          steps: [
            'Die Benelux-Staaten bestehen aus Belgien, den Niederlanden und Luxemburg.',
            'Ungarn liegt im fruchtbaren Pannonischen Becken rund um Donau und Plattensee.',
            'Budapest ist die Hauptstadt Rumäniens und liegt direkt an der Nordseeküste.',
          ],
          errorIndex: 2,
          fixes: [
            '**Budapest** ist die Hauptstadt **Ungarns** an der Donau (mitten im Binnenland) — Rumäniens Hauptstadt heißt **Bukarest**!',
            'Luxemburg liegt auf den Britischen Inseln.',
            'Ungarn liegt auf der Skandinavischen Halbinsel.',
          ],
          correctFix: 0,
          hints: ['Prüfe Staat, Hauptstadt und Meerzugang im dritten Satz!'],
        },
      ],
    }),
    project: {
      title: 'Drei-Regionen-Vergleich: Nord-, West-/Mittel- und Südeuropa im Profil',
      brief: 'Wähle je **ein Land aus Nordeuropa/Baltikum** (z. B. Norwegen, Finnland oder Estland), **ein Land aus West-/Mitteleuropa** (z. B. Niederlande, Frankreich oder Polen) und **ein Land aus Südeuropa/Balkan** (z. B. Spanien, Kroatien oder Griechenland) und erstelle ein kompaktes geografisches Vergleichsprofil (ca. 14–18 Sätze).',
      steps: [
        'Nenne für jedes der drei Länder Hauptstadt, Großregion, angrenzende Meere (oder Binnenlage) und direkte Nachbarstaaten.',
        'Beschreibe die jeweils prägende Oberflächenform (z. B. Fjorde/Seenplatte, Polder/Tiefland, Meseta/Karst/Inselwelt).',
        'Vergleiche, wie Lage und Küstenform das Siedlungsbild oder den See-/Landverkehr der drei Länder prägen.',
        'Formuliere ein kurzes Fazit, was Europas regionale Vielfalt auf relativ kleiner Fläche ausmacht.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Verortung aller drei Länder (Hauptstadt, Nachbarn, Meere/Binnenlage)', points: 3 },
        { criterion: 'Fachlich präzise Beschreibung der jeweiligen Naturräume und Küstenformen', points: 4 },
        { criterion: 'Nachvollziehbarer Vergleich von Relief, Küste und Siedlung/Verkehr', points: 2 },
        { criterion: 'Klares geografisches Fazit zur Gliederung Europas', points: 1 },
      ],
      solution:
        'Beispielvergleich Norwegen – Niederlande – Kroatien: Norwegen (Hauptstadt Oslo) liegt im Westen der Skandinavischen Halbinsel am Nordatlantik und grenzt im Osten an Schweden, Finnland und Russland. Sein Relief wird von den steilen Skanden und tief eingeschnittenen, eiszeitlichen Fjorden geprägt, weshalb sich Siedlungen und Häfen eng an geschützte Küstenabschnitte schmiegen und Fähren sowie Tunnel den Verkehr tragen. Die Niederlande (Hauptstadt Amsterdam) gehören zu den westeuropäischen Benelux-Staaten zwischen Nordsee, Deutschland und Belgien. Im Gegensatz zu Norwegens Hochgebirgsküste bestehen die Niederlande aus flachem Mündungstiefland von Rhein und Maas; rund ein Viertel der Fläche liegt als eingedeichtes Polderland unter dem Meeresspiegel, was extrem dichte Besiedlung und riesige Seehäfen wie Rotterdam ermöglicht. Kroatien (Hauptstadt Zagreb) liegt in Südosteuropa an der Adria und grenzt unter anderem an Slowenien, Ungarn, Serbien und Bosnien-Herzegowina. Typisch sind die kalkhaltigen Dinarischen Alpen mit ausgeprägten Karstformen sowie die dalmatinische Längsküste mit über 1.200 langgestreckten Inseln. Der Vergleich zeigt Europas zentrale geografische Stärke: Auf engem Raum wechseln eiszeitliche Fjordküsten, flache Flussdeltas und mediterrane Karst-Inselwelten ab.',
    },
  };

  // -------------------------------------------------------------------
  // STUFE 3: Flüsse, Gebirge, Meere & Küsten Europas
  // -------------------------------------------------------------------
  const s3: Stage = {
    id: 'sgeo-st3',
    name: 'Stufe 3: Flüsse, Gebirge, Meere & Küsten Europas',
    goal: 'Europas acht große Lebensadern nach Verlauf, Länge und Mündungsform unterscheiden, die sechs großen Gebirgsketten und ihre Höhenstufen vergleichen sowie Rand-/Binnenmeere, Meerengen und Inseln sicher einordnen.',
    sheet: `# Geografie Europas & DACH — Stufe 3: Spickzettel

- **8 große europäische Flüsse (Länge & Mündung):**
  1. **Wolga** (3.530 km) → Kaspisches Meer (längster Fluss Europas; endorheisches Binnenbecken!)
  2. **Donau** (2.857 km) → Schwarzes Meer (längster Fluss der EU, 10 Länder — Weltrekord!)
  3. **Rhein** (1.233 km) → Nordsee (Schweizer Alpen → Bodensee → Basel → Köln → Rotterdam)
  4. **Elbe** (1.094 km) → Nordsee (Riesengebirge → Dresden → Magdeburg → Hamburg)
  5. **Rhone** (812 km) → Mittelmeer (Rhonegletscher/CH → Genfersee → Lyon → Camargue-Delta)
  6. **Seine** (777 km) → Ärmelkanal (Burgund → Paris → Le Havre)
  7. **Po** (652 km) → Adria/Mittelmeer (längster Fluss Italiens; Westalpen → Po-Ebene → Po-Delta)
  8. **Themse** (346 km) → Nordsee (Südengland → London; ausgeprägtes Gezeiten-Ästuar)
- **Mündungsformen:** **Delta** (Verzweigung bei geringem Tidenhub: Donau, Po, Rhone, Wolga) vs. **Ästuar / Trichtermündung** (Gezeiten spülen breiten Trichter aus: Elbe, Themse, Seine)
- **6 große Gebirgsketten Europas (+ Ural):**
  - **Junge Faltengebirge:** Alpen (Mont Blanc 4.808 m), Pyrenäen (Pico de Aneto 3.404 m), Karpaten (Gerlachovský štít 2.655 m), Apennin (Corno Grande 2.912 m), Kaukasus (Elbrus 5.642 m)
  - **Alte Gebirge (kaledonisch/variszisch):** Skanden (Galdhøpiggen 2.469 m), Ural (Narodnaja 1.895 m — klassische Ostgrenze Europas)
- **Höhenstufen der Alpen (unten → oben):** kollin → montan (Mischwald) → subalpin (Nadelwald bis Baumgrenze ~2.000 m) → alpin (Matten/Almen) → nival (Fels, Schnee & Gletscher)
- **Meere, Meerengen & Inseln:**
  - **Meere:** Nordsee (flaches Schelfmeer, starke Gezeiten) · Ostsee (brackiges Binnenmeer, kaum Gezeiten) · Mittelmeer (tief, hoher Salzgehalt) · Schwarzes Meer (sauerstoffarme Tiefe)
  - **Meerengen:** Gibraltar (~14 km, Atlantik–Mittelmeer) · Bosporus (~700 m) & Dardanellen (Schwarzes Meer–Mittelmeer, Europa–Asien) · Straße von Dover (~34 km, Ärmelkanal) · Öresund (~4 km, Ostsee–Kattegat)
  - **Größte Inseln:** Großbritannien, Island, Irland · **Mittelmeer:** Sizilien, Sardinien, Zypern, Korsika, Kreta`,
    lessons: [
      {
        id: 'sgeo-l7',
        title: 'Europas Lebensadern: Rhein, Donau, Elbe, Rhone, Po, Seine, Themse & Wolga',
        goal: 'Die acht prägenden Flüsse Europas nach Quelle, Verlauf, Länge und Mündungsmeer vergleichen sowie Delta und Ästuar eindeutig unterscheiden.',
        set: makeSet('sgeo-l7-set', now, {
          kind: 'general',
          topic: 'Europas große Flüsse: Verlauf, Länge & Mündungsformen',
          intro: 'Flüsse sind die natürlichen Adern Europas: Sie entwässern Gebirge und Tiefländer, formen fruchtbare Ebenen und tragen Städte wie London, Paris, Köln, Wien, Kiew oder Hamburg. Wer Europas Ströme kennt, versteht das gesamte Relief des Kontinents.',
          style: 'discovery',
          format: 'workshop',
          glossary: [
            { term: 'Ästuar (Trichtermündung)', def: 'Breit aufgeweitete Flussmündung an Küsten mit starkem Tidenhub, wo Ebbe und Flut Sedimente ins Meer spülen (z. B. Elbe, Themse).' },
            { term: 'Delta', def: 'Fächerförmig in mehrere Mündungsarme verzweigte Flussmündung durch Sedimentablagerung bei geringem Tidenhub (z. B. Donau, Po, Rhone).' },
            { term: 'Endorheisches Becken', def: 'Abflussloses Binnenbecken ohne Verbindung zum offenen Weltmeer — das Wasser verdunstet dort (z. B. Wolga im Kaspischen Meer).' },
          ],
          hook: {
            title: 'Erst schätzen: Welcher Fluss ist der längste Europas — und wie lang ist er?',
            text: 'Viele tippen sofort auf die Donau (2.857 km), doch ein osteuropäischer Strom ist noch einmal rund 670 km länger und mündet gar nicht in den Ozean, sondern ins Kaspische Meer: die **Wolga**. Wie lang ist sie?',
            analogy: 'Vergleiche mit der Strecke von Lissabon bis Moskau quer durch ganz Europa (~3.900 km)!',
            check: {
              type: 'estimate',
              q: 'Gesamtlänge der Wolga (längster Fluss Europas):',
              min: 2000,
              max: 4500,
              step: 50,
              unit: 'km',
              answer: 3530,
              tolerance: 250,
              why: 'Die **Wolga** misst rund **3.530 km** — deutlich mehr als die Donau (2.857 km), die allerdings der längste Fluss der EU ist.',
            },
          },
          bites: [
            {
              title: 'Die Riesen im Osten & in der Mitte: Wolga, Donau, Rhein & Elbe',
              text: 'Die beiden längsten Ströme Europas fließen nach Osten bzw. Süden: Die **Wolga** (**3.530 km**) entspringt auf den Waldaihöhen und entwässert weite Teile des europäischen Russlands ins abflusslose **Kaspische Meer** (ein **endorheisches Becken**). Die **Donau** (**2.857 km**) entspringt im Schwarzwald, fließt durch **10 Länder** (Weltrekord!) über Wien, Budapest und Belgrad und mündet im gewaltigen **Donaudelta** ins **Schwarze Meer**. Nach Nordwesten zur **Nordsee** fließen die beiden großen mitteleuropäischen Ströme: der **Rhein** (**1.233 km**, aus den Schweizer Alpen über Bodensee, Basel, Köln und Rotterdam — Europas verkehrsreichste Binnenwasserstraße) und die **Elbe** (**1.094 km**, aus dem tschechischen Riesengebirge über Dresden, Magdeburg und Hamburg).',
              analogy: 'Wolga und Donau sind Europas Langstrecken-Riesen (über 2.800 km), Rhein und Elbe die hochfrequentierten Nordsee-Achsen Mitteleuropas.',
              takeaway: 'Längen-Spitze Europas: Wolga (3.530 km, Kaspisches Meer) → Donau (2.857 km, Schwarzes Meer) → Rhein (1.233 km) & Elbe (1.094 km, beide Nordsee).',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welcher europäische Fluss durchquert oder berührt zehn Staaten — mehr als jeder andere Fluss der Erde?',
                options: ['Donau', 'Wolga', 'Rhein'],
                correct: 0,
                why: 'Die **Donau** (2.857 km) berührt zehn Länder von Deutschland bis Rumänien/Ukraine.',
              },
            },
            {
              title: 'West- und Südeuropas Leitströme: Rhone, Seine, Po & Themse',
              text: 'Vier weitere Ströme prägen ganze Kultur- und Wirtschaftsräume West- und Südeuropas: Die **Rhone** (**812 km**) entspringt am Schweizer Rhonegletscher, durchfließt den Genfersee und rauscht durch den Rhonegraben über Lyon bis ins Mittelmeer (**Camargue-Delta**). Die **Seine** (**777 km**) schlängelt sich durch das flache Pariser Becken mitten durch **Paris** bis in den **Ärmelkanal** bei Le Havre. In Norditalien sammelt der **Po** (**652 km**, längster Fluss Italiens) das Schmelzwasser von Alpen und Apennin, bewässert die fruchtbare **Po-Ebene** und mündet in die **Adria**. Die **Themse** (**346 km**) ist zwar vergleichsweise kurz, öffnet aber bei **London** ein tiefes, gezeitengeprägtes Tor zur **Nordsee**.',
              pitfall: 'Der **Rhein** (1.233 km) und die **Rhone** (812 km) entspringen beide in den **Schweizer Alpen** nur wenige Kilometer voneinander entfernt — münden aber in völlig verschiedene Meere (Nordsee vs. Mittelmeer)!',
              takeaway: 'Rhone (812 km → Mittelmeer), Seine (777 km → Ärmelkanal), Po (652 km → Adria) und Themse (346 km → Nordsee) erschließen West- und Norditalien.',
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Welcher Fluss ist der längste Fluss Italiens und mündet in die Adria?',
                options: ['Po (652 km)', 'Rhone (812 km)', 'Tiber (405 km)'],
                correct: 0,
                why: 'Der **Po** (652 km) durchfließt Norditalien von West nach Ost und mündet südlich von Venedig in die Adria.',
              },
            },
            {
              title: 'Delta vs. Ästuar: Warum Flüsse so unterschiedlich münden',
              text: 'Schaut man auf die Mündungen der acht Flüsse, fällt ein faszinierender geografischer Gegensatz auf: An **Binnenmeeren mit sehr geringem Tidenhub** (Mittelmeer, Adria, Schwarzes Meer, Kaspisches Meer) bleiben mitgeführte Sande und Schlämme vor der Mündung liegen — der Fluss teilt sich fächerförmig in immer neue Arme und baut ein **Delta** auf (**Donau**, **Po**, **Rhone**, **Wolga**). An **Randmeeren mit starken Gezeiten** (Nordsee, Ärmelkanal) spülen Ebbe und Flut zweimal täglich die Sedimente weit hinaus ins Meer — es entsteht ein breiter, tiefer Mündungstrichter, ein **Ästuar** (**Elbe** bei Hamburg, **Themse** bei London, **Seine**). Diese natürlichen Tiefwasser-Trichter machten Hamburg und London zu großen Seehäfen tief im Landesinneren!',
              analogy: 'Ein Delta ist wie ein langsam wachsender Sandfächer am ruhigen Teich; ein Ästuar wird von Ebbe und Flut zweimal am Tag wie ein breiter Kanal freigespült.',
              takeaway: 'Geringer Tidenhub → Delta (Donau, Po, Rhone, Wolga); starker Tidenhub → Ästuar/Trichtermündung (Elbe, Themse, Seine).',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die Elbe bei Hamburg und die Themse bei London bilden klassische Ästuare (Trichtermündungen), weil starke Nordsee-Gezeiten Sedimente ausspülen.',
                answer: true,
                why: 'Genau! Der starke Gezeitenstrom der Nordsee hält die Mündungstrichter von Elbe und Themse breit und schiffbar.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die acht großen Lebensadern Europas im exakten Längenvergleich (in km).',
              diagram: {
                type: 'bars',
                title: 'Länge großer europäischer Flüsse',
                unit: 'km',
                bars: [
                  { label: 'Wolga', value: 3530 },
                  { label: 'Donau', value: 2857 },
                  { label: 'Rhein', value: 1233 },
                  { label: 'Elbe', value: 1094 },
                  { label: 'Rhone', value: 812 },
                  { label: 'Seine', value: 777 },
                  { label: 'Po', value: 652 },
                  { label: 'Themse', value: 346 },
                ],
              },
            },
            {
              caption: 'Delta und Ästuar im direkten geografischen Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Delta vs. Ästuar (Trichtermündung)',
                columns: [
                  {
                    title: 'Delta-Mündung',
                    items: [
                      'Sehr geringer Tidenhub (Binnenmeere)',
                      'Starke Sediment-Ablagerung & Landzuwachs',
                      'Verzweigte Mündungsarme & Feuchtgebiete',
                      'Beispiele: Donau, Po, Rhone, Wolga',
                    ],
                  },
                  {
                    title: 'Ästuar (Trichtermündung)',
                    items: [
                      'Starker Tidenhub (Nordsee / Atlantik)',
                      'Gezeiten spülen Sedimente ins offene Meer',
                      'Tiefer, schiffbarer Trichter landeinwärts',
                      'Beispiele: Elbe, Themse, Seine, Weser',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum liegt der große Überseehafen Hamburg rund 100 km landeinwärts von der Nordseeküste, während im Donaudelta große Seeschiffe kaum so tief ins Hinterland fahren können?',
            steps: [
              'Die **Elbe** mündet in die gezeitenstarke **Nordsee**: Ebbe und Flut haben ein breites **Ästuar** bis nach Hamburg ausgewaschen, das durch Fahrrinnenvertiefung selbst für riesige Containerschiffe tief genug ist.',
              'Die **Donau** mündet ins gezeitenschwache **Schwarze Meer**: Ihr mitgeführter Schlamm lagert sich im flachen, stark verzweigten **Donaudelta** mit zahlreichen Sandbänken ab.',
              'Schiffbarkeit hängt daher direkt von der Mündungsform (Ästuar vs. Delta) ab.',
            ],
            answer: 'Das gezeitengeprägte Elbe-Ästuar ermöglicht tief im Binnenland einen Seehafen, während das Donaudelta flache Sedimentarme bildet.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'explore',
              focus: 'DE,AT,FR,IT,GB,RU,RO,UA',
              ask: 'Schalte in der Europakarte die Flussebene ein und verfolge den Verlauf von Wolga, Donau, Rhein, Elbe, Rhone, Seine, Po und Themse bis zu ihren Mündungen!',
            },
            {
              type: 'map',
              region: 'dach',
              preset: 'rhein-donau-achse',
              ask: 'Verfolge auf der DACH-Karte die schiffbare Rhein-Main-Donau-Verbindung quer über die Europäische Hauptwasserscheide.',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Ordne diese sechs europäischen Flüsse exakt nach ihrer **Länge** — beginne mit dem **längsten** Fluss.',
              items: [
                'Wolga (3.530 km)',
                'Donau (2.857 km)',
                'Rhein (1.233 km)',
                'Elbe (1.094 km)',
                'Rhone (812 km)',
                'Themse (346 km)',
              ],
              hints: ['Wolga > 3.500 km, Donau ~2.860 km, Rhein & Elbe knapp über 1.000 km, Rhone ~810 km, Themse ~350 km.'],
              explain: 'Exakte Reihenfolge nach Länge: Wolga (3.530) > Donau (2.857) > Rhein (1.233) > Elbe (1.094) > Rhone (812) > Themse (346).',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jeden europäischen Fluss seinem **Mündungsmeer** zu.',
              groups: ['Nordsee & Ärmelkanal', 'Mittelmeer & Adria', 'Schwarzes & Kaspisches Meer'],
              items: [
                { text: 'Rhein & Elbe', group: 0 },
                { text: 'Seine & Themse', group: 0 },
                { text: 'Rhone (Camargue)', group: 1 },
                { text: 'Po (Norditalien)', group: 1 },
                { text: 'Donau & Dnepr', group: 2 },
                { text: 'Wolga', group: 2 },
              ],
              hints: ['Denke an Nordwesteuropa (Nordsee/Ärmelkanal), Südeuropa (Mittelmeer/Adria) und Südost-/Osteuropa!'],
              explain: 'Rhein/Elbe/Themse/Seine entwässern Richtung Nordsee/Ärmelkanal, Rhone/Po ins Mittelmeer/Adria, Donau/Dnepr/Wolga nach Osten.',
            },
            {
              type: 'estimate',
              afterBite: 0,
              prompt: 'Wie lang ist die **Donau** von ihrer Quelle im Schwarzwald bis ins Schwarze Meer?',
              min: 1000,
              max: 4000,
              step: 50,
              unit: 'km',
              answer: 2857,
              tolerance: 250,
              hints: ['Sie ist der zweitlängste Fluss Europas — deutlich länger als der Rhein (1.233 km), aber kürzer als die Wolga (3.530 km).'],
              explain: 'Die Donau misst **2.857 km** und ist der längste Fluss der Europäischen Union.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              prompt: 'Ergänze die Fachbegriffe zu Flussmündungen und Einzugsgebieten.',
              text: 'Mündet ein Fluss in ein Meer mit geringem Tidenhub, lagert er Sedimente ab und verzweigt sich zu einem {{1}} (wie bei Donau, Po und Rhone). Bei starkem Tidenhub spülen Ebbe und Flut dagegen ein breites {{2}} aus (wie bei Elbe und Themse). Die Wolga mündet ins {{3}}, ein abflussloses Binnenbecken.',
              gaps: [['Delta'], ['Ästuar', 'Aestuar', 'Trichtermündung'], ['Kaspische Meer', 'Kaspischen Meer']],
              distractors: ['Fjord', 'Schwarze Meer'],
              hints: ['Fächerförmige Mündung; Trichtermündung; größter Binnensee der Erde.'],
              explain: 'Delta (geringe Gezeiten), Ästuar (starke Gezeiten) und das Kaspische Meer (Wolga) sind hydrografische Grundbegriffe.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Bericht über Europas große Flüsse hat sich ein Fehler eingeschlichen. Entlarve ihn!',
              steps: [
                'Die Rhone entspringt in den Schweizer Alpen, durchfließt den Genfersee und mündet im Delta der Camargue ins Mittelmeer.',
                'Der Po ist mit 652 km der längste Fluss Italiens und prägt die fruchtbare Po-Ebene bis zur Adria.',
                'Die Wolga ist zwar kürzer als der Rhein, mündet aber über das größte Ästuar Europas direkt in den Atlantik.',
              ],
              errorIndex: 2,
              fixes: [
                'Die **Wolga** (3.530 km) ist fast **dreimal so lang wie der Rhein** und mündet mit einem riesigen **Delta** ins abflusslose **Kaspische Meer**!',
                'Die Rhone fließt nach Norden in die Ostsee.',
                'Der Po fließt mitten durch Paris.',
              ],
              correctFix: 0,
              hints: ['Vergleiche Länge und Mündungsmeer der Wolga mit dem Rhein!'],
              explain: 'Die Wolga ist mit 3.530 km der längste Fluss Europas und bildet ein riesiges Delta am Kaspischen Meer.',
            },
          ],
        }),
      },
      {
        id: 'sgeo-l8',
        title: 'Gebirgsketten & Naturräume: Alpen, Pyrenäen, Karpaten, Apennin, Skanden & Kaukasus',
        goal: 'Europas große Gebirgssysteme nach Alter, Entstehung, Lage und höchsten Gipfeln vergleichen sowie die fünf alpinen Höhenstufen sicher anwenden.',
        set: makeSet('sgeo-l8-set', now, {
          kind: 'general',
          topic: 'Europas Gebirgsketten: Faltengebirge, alte Gebirge & Höhenstufen',
          intro: 'Vom 5.642 m hohen Kaukasus bis zu den eiszeitlich überformten Skanden: Europas Gebirgsbögen gliedern den Kontinent in deutliche Klima-, Wasser- und Kulturräume — und folgen klaren geologischen Bauplänen.',
          style: 'classic',
          format: 'deepdive',
          glossary: [
            { term: 'Alpidische Gebirgsbildung', def: 'Erdgeschichtlich junge Auffaltung hoher Gebirgsbögen (Alpen, Pyrenäen, Karpaten, Apennin, Kaukasus) durch Plattenkollision.' },
            { term: 'Höhenstufen', def: 'Abfolge unterschiedlicher Vegetations- und Klimagürtel mit zunehmender Meereshöhe (Temperatur sinkt ca. 0,65 °C pro 100 m).' },
            { term: 'Baumgrenze', def: 'Höhenlinie im Gebirge (in den Alpen ca. 1.800–2.200 m), oberhalb derer die Vegetationsperiode für Baumwuchs zu kurz und zu kalt ist.' },
          ],
          bites: [
            {
              title: 'Die jungen Faltengebirge im Süden: Alpen, Pyrenäen, Karpaten, Apennin & Kaukasus',
              text: 'Quer durch Südeuropa zieht sich ein gewaltiger Gürtel **junger Faltengebirge** (alpidische Gebirgsbildung), entstanden durch den Druck der Afrikanischen und Arabischen gegen die Eurasische Platte: die **Alpen** (~1.200 km langer Bogen über 8 Staaten; höchster Gipfel: **Mont Blanc**, 4.808 m an der Grenze FR/IT), die steilen **Pyrenäen** (~430 km natürliche Barriere zwischen Spanien und Frankreich; **Pico de Aneto**, 3.404 m), der rund 1.500 km lange Bogen der **Karpaten** (von der Slowakei über Polen/Ukraine bis Rumänien; **Gerlachovský štít**, 2.655 m in der Hohen Tatra), der **Apennin** (~1.200 km Rückgrat Italiens; **Corno Grande**, 2.912 m) sowie der gewaltige **Kaukasus** zwischen Schwarzem und Kaspischem Meer mit dem erloschenen Vulkan **Elbrus (5.642 m)**.',
              pitfall: 'Welcher Berg ist der „höchste Berg Europas“? Liegt die kontinentale Grenze am Kaukasus-Hauptkamm, ist es der **Elbrus (5.642 m)**; zieht man sie nördlich des Kaukasus (Manytschniederung), ist es der **Mont Blanc (4.808 m)** — in der modernen Geografie wird meist der Elbrus genannt!',
              takeaway: 'Europas junge Faltengebirge (Alpen, Pyrenäen, Karpaten, Apennin, Kaukasus) zeigen schroffe Gipfel und hohe Reliefenergie.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welches junge Faltengebirge bildet eine rund 430 km lange, schwer passierbare Naturgrenze zwischen Spanien und Frankreich?',
                options: ['Pyrenäen', 'Karpaten', 'Apennin'],
                correct: 0,
                why: 'Die **Pyrenäen** (höchster Gipfel Pico de Aneto, 3.404 m) trennen die Iberische Halbinsel vom übrigen europäischen Festland.',
              },
            },
            {
              title: 'Alte Gebirge im Norden & Osten: Skanden, Mittelgebirge & Ural',
              text: 'Ganz anders sind die erdgeschichtlich **alten Gebirge** Nord-, Mittel- und Osteuropas aufgebaut: Die **Skanden** (Skandinavisches Gebirge, ~1.700 km entlang der Grenze Norwegen/Schweden; höchster Gipfel **Galdhøpiggen**, 2.469 m) entstanden schon vor über 400 Mio. Jahren (kaledonisch), wurden abgetragen, später erneut angehoben und im Eiszeitalter von Gletschern zu kargen Hochflächen (**Fjells**) und tiefen **Fjorden** geformt. Im Osten erstreckt sich über rund 2.100 km von Nord nach Süd der alte **Ural** (Narodnaja, 1.895 m) — er gilt traditionell als geografische Landgrenze zwischen **Europa und Asien**. Zusammen mit den deutschen/mitteleuropäischen Mittelgebirgen zeigen diese alten Gebirge überwiegend sanftere Rücken als die jungen Alpen.',
              analogy: 'Alte Gebirge wie Ural und Skanden sind die „abgeschliffenen Veteranen“ der Erdgeschichte — junge Faltengebirge wie Alpen und Kaukasus die steilen „Neubauten“.',
              takeaway: 'Skanden (Galdhøpiggen 2.469 m) und Ural (1.895 m, Grenze zu Asien) sind erdgeschichtlich alte Gebirge mit gerundeten Hochflächen.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Der Ural verläuft grob von Nord nach Süd und gilt als klassische geografische Ostgrenze Europas gegenüber Asien.',
                answer: true,
                why: 'Richtig! Zusammen mit Uralfluss, Kaspischem Meer, Kaukasus und Bosporus markiert der Ural die Grenze zwischen Europa und Asien.',
              },
            },
            {
              title: 'Höhenstufen im Hochgebirge: Klimawandel im Zeitraffer',
              text: 'Steigst du in den Alpen vom Talboden bis zum Gletschergipfel auf, sinkt die Lufttemperatur im Schnitt um etwa **0,65 °C pro 100 Höhenmeter**. Auf wenigen Kilometern durchwanderst du daher fünf deutliche **Höhenstufen**, die fast einer Reise von Mitteleuropa bis in die Arktis entsprechen: 1. **Kollinstufe** (Tal-/Hügelstufe mit Laubwald & Ackerbau), 2. **Montanstufe** (Bergwald: Buchen- und Mischwald), 3. **Subalpinstufe** (Nadelwald aus Fichten, Lärchen und Zirben bis zur **Baumgrenze** bei ca. 1.800–2.200 m), 4. **Alpinstufe** (baumfreie Bergmatten/Almen und Zwergsträucher) und 5. **Nivalstufe** (ab ca. 2.800–3.000 m: Fels, ewiger Schnee und Gletscher).',
              analogy: '1.000 Höhenmeter bergauf entsprechen klimatisch ungefähr einer Reise von 1.000 km Richtung Norden!',
              takeaway: 'Alpen-Höhenstufen von unten nach oben: kollin → montan → subalpin (bis Baumgrenze) → alpin (Matten) → nival (Schnee & Eis).',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Welche Höhenstufe liegt in den Alpen direkt oberhalb der Baumgrenze und ist durch baumfreie Bergmatten (Almen) geprägt?',
                options: ['Alpinstufe', 'Montanstufe', 'Nivalstufe'],
                correct: 0,
                why: 'Oberhalb der **subalpinen** Nadelwaldstufe (Baumgrenze) liegt die **Alpinstufe** mit Bergwiesen/Almen; darüber erst beginnt die schnee- und eisbedeckte Nivalstufe.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die sechs großen Gebirgsketten Europas (plus Ural) nach Lage, Gebirgstyp und höchstem Gipfel.',
              diagram: {
                type: 'table',
                title: 'Große Gebirgsketten Europas',
                headers: ['Gebirge', 'Lage', 'Entstehung / Typ', 'Höchster Gipfel'],
                rows: [
                  ['Kaukasus', 'Zwischen Schwarzem & Kaspischem Meer', 'Junges Faltengebirge', 'Elbrus (5.642 m)'],
                  ['Alpen', '8 Staaten (FR, CH, IT, DE, AT, SI, LI, MC)', 'Junges Faltengebirge', 'Mont Blanc (4.808 m)'],
                  ['Pyrenäen', 'Grenze Spanien – Frankreich', 'Junges Faltengebirge', 'Pico de Aneto (3.404 m)'],
                  ['Apennin', 'Längs durch die italienische Halbinsel', 'Junges Faltengebirge', 'Corno Grande (2.912 m)'],
                  ['Karpaten', 'Bogen von SK/PL über UA bis Rumänien', 'Junges Faltengebirge', 'Gerlachovský štít (2.655 m)'],
                  ['Skanden', 'Norwegen & Schweden', 'Altes Gebirge (gehoben)', 'Galdhøpiggen (2.469 m)'],
                  ['Ural', 'Russland (Ostgrenze Europas)', 'Altes Rumpfgebirge', 'Narodnaja (1.895 m)'],
                ],
              },
            },
            {
              caption: 'Vergleich der beiden geologischen Haupttypen europäischer Gebirge.',
              diagram: {
                type: 'compare',
                title: 'Junge Faltengebirge vs. Alte Gebirge',
                columns: [
                  {
                    title: 'Junge Faltengebirge (Alpidisch)',
                    items: [
                      'Alpen, Pyrenäen, Karpaten, Apennin, Kaukasus',
                      'Sehr große Höhen (2.600–5.642 m)',
                      'Schroffe Grate, tiefe Täler, aktive Hebung',
                    ],
                  },
                  {
                    title: 'Alte Gebirge (Kaledonisch/Variszisch)',
                    items: [
                      'Skanden, Ural, Harz, Schwarzwald, Zentralmassiv',
                      'Geringere Höhen (meist 1.000–2.500 m)',
                      'Abgerundete Kuppen & weite Hochflächen (Fjells)',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Die fünf Höhenstufen der Alpen vom Talboden bis in die Gletscherregion.',
              diagram: {
                type: 'pyramid',
                title: 'Höhenstufen der Alpen (unten → oben)',
                levels: [
                  'Nival (ab ~2.800 m: Fels, Schnee & Gletscher)',
                  'Alpin (~2.000–2.800 m: Bergmatten / Almen)',
                  'Subalpin (~1.500–2.000 m: Nadelwald bis Baumgrenze)',
                  'Montan (~800–1.500 m: Buchen- & Mischwald)',
                  'Kollin (< 800 m: Talstufe, Laubwald & Siedlungen)',
                ],
              },
            },
          ],
          example: {
            problem: 'Im Inntal (600 m Höhe) misst ein Thermometer im Sommer 24 °C. Welche Temperatur erwartest du grob auf einem Alpengipfel in 3.000 m Höhe — und in welcher Höhenstufe stehst du dort?',
            steps: [
              'Berechne den Höhenunterschied: $3.000\\text{ m} - 600\\text{ m} = 2.400\\text{ m}$ (also 24 Hunderter-Schritte).',
              'Multipliziere mit dem mittleren Temperaturgradienten von $0{,}65\\text{ °C}$ pro $100\\text{ m}$: $24 \\times 0{,}65\\text{ °C} \\approx 15{,}6\\text{ °C}$ Abkühlung.',
              'Auf 3.000 m Höhe herrschen also nur etwa $24\\text{ °C} - 15{,}6\\text{ °C} \\approx 8{,}4\\text{ °C}$ — dort beginnt bereits die **Nivalstufe** (Fels, Schnee und Gletscher).',
            ],
            answer: 'Rund **8 bis 9 °C** am Übergang zur **Nivalstufe** — fast 16 °C kühler als im Tal!',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'explore',
              focus: 'CH,AT,ES,FR,RO,SK,IT,NO,SE',
              ask: 'Erkunde auf der Europakarte die Länder der sechs großen Gebirgszüge: Alpen (CH/AT/FR/IT), Pyrenäen (ES/FR), Karpaten (SK/RO), Apennin (IT) und Skanden (NO/SE).',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes europäische Gebirge seiner geologischen Entstehungsgruppe zu.',
              groups: ['Junges Faltengebirge (alpidisch)', 'Altes Gebirge (kaledonisch / variszisch)'],
              items: [
                { text: 'Alpen (Mont Blanc, 4.808 m)', group: 0 },
                { text: 'Pyrenäen & Apennin', group: 0 },
                { text: 'Karpaten & Kaukasus', group: 0 },
                { text: 'Skanden (Norwegen/Schweden)', group: 1 },
                { text: 'Ural (Ostgrenze Europas)', group: 1 },
                { text: 'Harz & Französisches Zentralmassiv', group: 1 },
              ],
              hints: ['Die jungen Faltengebirge ziehen sich wie ein Gürtel quer durch Südeuropa und den Alpen-Karpaten-Kaukasus-Bogen.'],
              explain: 'Junge Faltengebirge dominieren den Süden, während alte Gebirge Nord-, Mittel- und Osteuropa prägen.',
            },
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Ordne die fünf **Höhenstufen der Alpen** exakt von **unten (Tal)** nach **oben (Gipfel)**.',
              items: [
                'Kollinstufe (Tal- und Hügelstufe)',
                'Montanstufe (Laub- und Mischwald)',
                'Subalpinstufe (Nadelwald bis zur Baumgrenze)',
                'Alpinstufe (baumfreie Bergmatten / Almen)',
                'Nivalstufe (Fels, Schnee und Gletscher)',
              ],
              hints: ['Vom warmen Tal über Mischwald, Nadelwald und Almen hinauf ins ewige Eis.'],
              explain: 'Kollin → Montan → Subalpin → Alpin → Nival bildet das klassische vertikale Klima- und Vegetationsprofil der Alpen.',
            },
            {
              type: 'connect',
              afterBite: 0,
              prompt: 'Verbinde jede europäische Gebirgskette mit ihrem **höchsten Gipfel**.',
              nodes: [
                { id: 'alpen', label: 'Alpen', role: 'Gebirge' },
                { id: 'kauk', label: 'Kaukasus', role: 'Gebirge' },
                { id: 'pyr', label: 'Pyrenäen', role: 'Gebirge' },
                { id: 'skand', label: 'Skanden', role: 'Gebirge' },
                { id: 'apen', label: 'Apennin', role: 'Gebirge' },
                { id: 'mb', label: 'Mont Blanc (4.808 m)', role: 'Gipfel' },
                { id: 'elb', label: 'Elbrus (5.642 m)', role: 'Gipfel' },
                { id: 'ane', label: 'Pico de Aneto (3.404 m)', role: 'Gipfel' },
                { id: 'gal', label: 'Galdhøpiggen (2.469 m)', role: 'Gipfel' },
                { id: 'cor', label: 'Corno Grande (2.912 m)', role: 'Gipfel' },
              ],
              edgeKinds: [{ id: 'peak', label: 'höchster Gipfel' }],
              expected: [
                { from: 'alpen', to: 'mb', kind: 'peak' },
                { from: 'kauk', to: 'elb', kind: 'peak' },
                { from: 'pyr', to: 'ane', kind: 'peak' },
                { from: 'skand', to: 'gal', kind: 'peak' },
                { from: 'apen', to: 'cor', kind: 'peak' },
              ],
              hints: ['Elbrus ist der höchste Gipfel Europas (>5.600 m), Mont Blanc der höchste der Alpen (~4.800 m).'],
              explain: 'Alpen → Mont Blanc, Kaukasus → Elbrus, Pyrenäen → Pico de Aneto, Skanden → Galdhøpiggen, Apennin → Corno Grande.',
            },
            {
              type: 'estimate',
              afterBite: 0,
              prompt: 'Wie hoch ist der **Mont Blanc**, der höchste Berg der Alpen an der Grenze zwischen Frankreich und Italien?',
              min: 3000,
              max: 6000,
              step: 50,
              unit: 'm',
              answer: 4808,
              tolerance: 200,
              hints: ['Knapp unter 5.000 Metern — rund 1.850 m höher als die Zugspitze!'],
              explain: 'Der **Mont Blanc** misst rund **4.808 m** (je nach Schneekappe ca. 4.806–4.810 m).',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Bergführer über Europas Gebirge steckt ein grober Fehler. Finde ihn!',
              steps: [
                'Die Karpaten ziehen sich als rund 1.500 km langer Bogen von der Slowakei über die Ukraine bis nach Rumänien.',
                'Der Apennin bildet das gebirgige Rückgrat der italienischen Halbinsel.',
                'In den Alpen wächst dichter Laub- und Mischwald noch weit oberhalb von 3.500 Metern in der Nivalstufe.',
              ],
              errorIndex: 2,
              fixes: [
                'Die **Baumgrenze** liegt in den Alpen bereits bei rund **1.800–2.200 m** — bei 3.500 m herrscht die baumfreie, vereiste **Nivalstufe**!',
                'Die Karpaten liegen auf der Iberischen Halbinsel.',
                'Der Apennin trennt Norwegen von Schweden.',
              ],
              correctFix: 0,
              hints: ['Wo endet der Baumwuchs in den Alpen, und was prägt die Nivalstufe?'],
              explain: 'Oberhalb von ca. 2.000 m (Baumgrenze) ist es für Bäume zu kalt; bei 3.500 m liegen nur noch Fels, Schnee und Gletscher.',
            },
          ],
        }),
      },
      {
        id: 'sgeo-l9',
        title: 'Meere, Meerengen & Inseln: Nord-/Ostsee, Mittelmeer, Gibraltar, Bosporus & wichtige Inseln',
        goal: 'Europas vier zentrale Rand- und Binnenmeere, die vier wichtigsten Meerengen und die größten europäischen Inseln sicher einordnen.',
        set: makeSet('sgeo-l9-set', now, {
          kind: 'general',
          topic: 'Meere, Meerengen & Inseln Europas',
          intro: 'Kein Kontinent ist stärker vom Meer durchdrungen als Europa: Flache Schelfmeere, brackige Binnenmeere, tiefe Mittelmeerbecken, enge strategische Wasserstraßen und tausende Inseln formen seine einzigartige Küstengestalt.',
          style: 'classic',
          format: 'detective',
          glossary: [
            { term: 'Schelfmeer', def: 'Flaches Randmeer auf dem überfluteten Kontinentalsockel (meist < 200 m tief), z. B. die Nordsee.' },
            { term: 'Brackwasser', def: 'Mischung aus salzigem Meerwasser und Süßwasser mit geringem Salzgehalt — typisch für die Ostsee.' },
            { term: 'Meerenge (Straße)', def: 'Schmale natürliche Meeresverbindung zwischen zwei Meeren und zwei Landmassen (z. B. Straße von Gibraltar, Bosporus).' },
          ],
          bites: [
            {
              title: 'Nordsee, Ostsee, Mittelmeer & Schwarzes Meer im Vergleich',
              text: 'Vier ganz unterschiedliche Meere umspülen Europa: Die **Nordsee** ist ein flaches **Schelfmeer** (mittlere Tiefe nur ~94 m) als Randmeer des Atlantiks mit starkem **Tidenhub** (Wattenmeer) und hohem Salzgehalt (~3,5 %). Die **Ostsee** ist dagegen ein junges, fast umschlossenes **Binnenmeer**: Durch viele Flüsse und den schmalen Zugang zum Atlantik besteht sie aus salzarmem **Brackwasser** (im Nordosten teils unter 0,5 % Salz!) und hat kaum spürbare Gezeiten. Im Süden liegt das tiefe **Mittelmeer** (bis über 5.200 m im Calypsotief) mit **hohem Salzgehalt (~3,8 %)**, weil im heißen Klima mehr Wasser verdunstet als durch Flüsse nachströmt — gegliedert in Teilmeere wie **Tyrrhenisches Meer**, **Adria**, **Ionisches Meer** und **Ägäis**. Das tiefe **Schwarze Meer** im Südosten besitzt schließlich eine sauerstofffreie, schwefelwasserstoffhaltige Tiefenschicht.',
              analogy: 'Vergleiche Salzgehalt & Tiefe: Ostsee = fast Süßwasser-Badewanne, Nordsee = flache Gezeiten-Plattform, Mittelmeer = tiefes, salziges Verdunstungsbecken.',
              takeaway: 'Nordsee (Schelf, Gezeiten), Ostsee (Brackwasser, kaum Gezeiten), Mittelmeer (tief, sehr salzig), Schwarzes Meer (sauerstoffarme Tiefe).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum ist der Salzgehalt der Ostsee deutlich niedriger als der des Mittelmeers?',
                options: [
                  'Viele Süßwasserzuflüsse, geringe Verdunstung und enger Wasseraustausch mit der Nordsee',
                  'Weil die Ostsee im Winter niemals zufriert',
                  'Weil die Ostsee das tiefste Meer Europas ist',
                ],
                correct: 0,
                why: 'Im kühlen Norden verdunstet wenig Wasser, während viele Flüsse Süßwasser eintragen — so entsteht salzarmes **Brackwasser** (im heißen Mittelmeer gilt genau das Gegenteil!).',
              },
            },
            {
              title: 'Vier Meerengen als natürliche Tore Europas',
              text: 'Weil Europas Binnenmeere fast vollständig von Land umschlossen sind, hängt ihr Wasseraustausch — und der gesamte Schiffsverkehr — an wenigen schmalen **Meerengen**: Die **Straße von Gibraltar** (schmalste Stelle nur **~14 km**!) ist die einzige natürliche Verbindung zwischen **Atlantik** und **Mittelmeer** (zwischen Spanien und Marokko). Der **Bosporus** (an der engsten Stelle mitten durch Istanbul nur **~700 m** breit!) und die **Dardanellen** (verbunden über das Marmarameer) bilden das einzige Tor vom **Schwarzen Meer** ins **Mittelmeer** und trennen Europa von Asien. Im Norden verbinden **Öresund** (~4 km zwischen Kopenhagen und Malmö, überspannt von der Öresundbrücke) sowie Kattegat und Skagerrak die **Ostsee** mit der **Nordsee**; die **Straße von Dover** (~34 km) bildet die Engstelle des Ärmelkanals zwischen Großbritannien und Frankreich.',
              analogy: 'Gibraltar und der Bosporus sind wie die engen Flaschenhälse zweier riesiger Binnenmeere — ohne sie wären Mittelmeer und Schwarzes Meer abgeschlossene Salzseen.',
              takeaway: 'Gibraltar (~14 km, Atlantik–Mittelmeer), Bosporus (~700 m, Schwarzes Meer–Mittelmeer), Straße von Dover (~34 km) und Öresund (~4 km).',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Meerenge ist die einzige natürliche Verbindung zwischen dem Atlantik und dem Mittelmeer?',
                options: [
                  'Straße von Gibraltar',
                  'Bosporus',
                  'Öresund',
                ],
                correct: 0,
                why: 'Die **Straße von Gibraltar** (~14 km breit) trennt Spanien von Marokko und verbindet Atlantik und Mittelmeer.',
              },
            },
            {
              title: 'Große Inseln Europas: Atlantik, Mittelmeer & Ostsee',
              text: 'Die drei **flächenmäßig größten Inseln Europas** liegen alle im Atlantik: 1. **Großbritannien** (~209.000 km²), 2. **Island** (~103.000 km²) und 3. **Irland** (~84.400 km²). Im **Mittelmeer** dominieren fünf große Inseln — merke dir die Rangfolge nach Größe: **Sizilien** (~25.700 km², IT) vor **Sardinien** (~24.100 km², IT), **Zypern** (~9.250 km², CY), **Korsika** (~8.680 km², FR) und **Kreta** (~8.330 km², GR) sowie **Mallorca** (~3.640 km², Balearen/ES). In Nord- und Ostsee sind **Seeland** (Kopenhagen, DK), **Gotland** (SE) und Deutschlands größte Insel **Rügen** (~926 km², Ostsee) wichtige Bezugspunkte.',
              pitfall: 'Viele glauben, Mallorca oder Kreta sei die größte Mittelmeerinsel — tatsächlich sind **Sizilien** und **Sardinien** jeweils rund dreimal so groß wie Kreta und siebenmal so groß wie Mallorca!',
              takeaway: 'Größte Inseln Europas: Großbritannien, Island, Irland; größte im Mittelmeer: Sizilien, Sardinien, Zypern, Korsika, Kreta.',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Sizilien ist die flächenmäßig größte Insel im Mittelmeer, knapp vor Sardinien.',
                answer: true,
                why: 'Exakt! Sizilien (~25.700 km²) liegt knapp vor Sardinien (~24.100 km²), gefolgt von Zypern, Korsika und Kreta.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier großen Meere Europas nach Meerestyp, Salzgehalt, Gezeiten und Tiefe.',
              diagram: {
                type: 'table',
                title: 'Europas Meere im Vergleich',
                headers: ['Meer', 'Typ', 'Salzgehalt', 'Gezeiten', 'Besonderheit'],
                rows: [
                  ['Nordsee', 'Flaches Schelfmeer', 'Hoch (~3,5 %)', 'Stark (Wattenmeer)', 'Mittlere Tiefe ~94 m, Wind & Häfen'],
                  ['Ostsee', 'Binnenmeer', 'Brackig (0,3–1,5 %)', 'Sehr schwach', 'Viele Flüsse, enger Zugang'],
                  ['Mittelmeer', 'Tiefes Binnenmeer', 'Sehr hoch (~3,8 %)', 'Gering', 'Bis >5.200 m tief, hohe Verdunstung'],
                  ['Schwarzes Meer', 'Tiefes Binnenmeer', 'Mittel (~1,8 %)', 'Kaum', 'Sauerstoffarme Tiefenschicht'],
                ],
              },
            },
            {
              caption: 'Die vier bedeutendsten Meerengen Europas und ihre verbundenen Meere.',
              diagram: {
                type: 'compare',
                title: 'Europas 4 zentrale Meerengen',
                columns: [
                  {
                    title: 'Gibraltar & Bosporus',
                    items: [
                      'Gibraltar (~14 km): Atlantik ↔ Mittelmeer',
                      'Trennt Spanien (EU) & Marokko (Afrika)',
                      'Bosporus (~700 m): Schwarzes Meer ↔ Marmarameer',
                      'Trennt Europa & Asien in Istanbul',
                    ],
                  },
                  {
                    title: 'Straße von Dover & Öresund',
                    items: [
                      'Straße von Dover (~34 km): Nordsee ↔ Ärmelkanal',
                      'Unterquert vom Eurotunnel (GB–FR)',
                      'Öresund (~4 km): Ostsee ↔ Kattegat/Nordsee',
                      'Öresundbrücke Kopenhagen–Malmö (DK–SE)',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Frachtschiff startet in einem Hafen am Schwarzen Meer (z. B. Constanța nahe dem Donaudelta) und soll nach Rotterdam an der Nordsee fahren. Welche europäischen Meerengen muss es der Reihe nach passieren?',
            steps: [
              'Vom **Schwarzen Meer** fährt das Schiff durch den schmalen **Bosporus** (bei Istanbul) ins Marmarameer und weiter durch die **Dardanellen** in die Ägäis (Mittelmeer).',
              'Nach der Querung des gesamten Mittelmeers verlässt es dieses durch die **Straße von Gibraltar** in den offenen **Atlantik**.',
              'Um die Iberische Halbinsel und Westfrankreich herum erreicht es den Ärmelkanal, durchfährt die **Straße von Dover** und gelangt in die **Nordsee** nach Rotterdam.',
            ],
            answer: 'Genau vier Meerengen: **Bosporus → Dardanellen → Straße von Gibraltar → Straße von Dover**.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'GB,IS,IE,IT,GR,CY,MT,ES,TR,DK',
              ask: 'Verorte die großen Insel- und Meerengen-Länder Europas (u. a. GB, Island, Irland, Italien, Griechenland, Zypern, Malta, Spanien, Türkei, Dänemark)!',
            },
          ],
          tasks: [
            {
              type: 'estimate',
              afterBite: 1,
              prompt: 'Wie schmal ist die **Straße von Gibraltar** zwischen Spanien (Europa) und Marokko (Afrika) an ihrer engsten Stelle ungefähr?',
              min: 2,
              max: 80,
              step: 2,
              unit: 'km',
              answer: 14,
              tolerance: 6,
              hints: ['Bei klarem Wetter kann man problemlos von einem Kontinent zum anderen hinübersehen — unter 20 km!'],
              explain: 'Die schmalste Stelle der Straße von Gibraltar misst nur rund **14 km**.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede europäische Insel dem Meer zu, in dem sie liegt.',
              groups: ['Atlantik, Nord- & Ostsee', 'Mittelmeer'],
              items: [
                { text: 'Großbritannien, Island & Irland', group: 0 },
                { text: 'Seeland (Kopenhagen), Gotland & Rügen', group: 0 },
                { text: 'Sizilien & Sardinien', group: 1 },
                { text: 'Zypern, Korsika & Kreta', group: 1 },
                { text: 'Mallorca & Malta', group: 1 },
              ],
              hints: ['Trenne die kühleren nördlichen Meere vom südlichen Mittelmeerbecken.'],
              explain: 'Die größten Inseln insgesamt liegen im Atlantik; im Mittelmeer dominieren Sizilien, Sardinien, Zypern, Korsika und Kreta.',
            },
            {
              type: 'connect',
              afterBite: 1,
              prompt: 'Verbinde jede europäische Meerenge mit den **Meeren**, die sie direkt verbindet.',
              nodes: [
                { id: 'gib', label: 'Straße von Gibraltar', role: 'Meerenge' },
                { id: 'bos', label: 'Bosporus & Dardanellen', role: 'Meerenge' },
                { id: 'dov', label: 'Straße von Dover', role: 'Meerenge' },
                { id: 'ore', label: 'Öresund', role: 'Meerenge' },
                { id: 'am', label: 'Atlantik ↔ Mittelmeer', role: 'Verbindung' },
                { id: 'sm', label: 'Schwarzes Meer ↔ Mittelmeer', role: 'Verbindung' },
                { id: 'na', label: 'Nordsee ↔ Ärmelkanal', role: 'Verbindung' },
                { id: 'ok', label: 'Ostsee ↔ Kattegat / Nordsee', role: 'Verbindung' },
              ],
              edgeKinds: [{ id: 'links', label: 'verbindet' }],
              expected: [
                { from: 'gib', to: 'am', kind: 'links' },
                { from: 'bos', to: 'sm', kind: 'links' },
                { from: 'dov', to: 'na', kind: 'links' },
                { from: 'ore', to: 'ok', kind: 'links' },
              ],
              hints: ['Gibraltar = Spanien/Marokko, Bosporus = Istanbul, Dover = GB/FR, Öresund = Kopenhagen/Malmö.'],
              explain: 'Alle vier Meerengen steuern Wasseraustausch und Schiffsrouten zwischen Europas Rand- und Binnenmeeren.',
            },
            {
              type: 'cloze',
              afterBite: 0,
              prompt: 'Ergänze die Fachbegriffe zu Europas Meeren und Inseln.',
              text: 'Die Nordsee ist ein flaches {{1}} mit starkem Tidenhub. Die Ostsee enthält wegen vieler Süßwasserzuflüsse salzarmes {{2}}. Die flächenmäßig größte Insel im Mittelmeer heißt {{3}}, während {{4}} die größte deutsche Insel in der Ostsee ist.',
              gaps: [['Schelfmeer'], ['Brackwasser'], ['Sizilien'], ['Rügen', 'Ruegen']],
              distractors: ['Tiefseegraben', 'Mallorca'],
              hints: ['Meer auf dem flachen Kontinentalsockel; Mischung aus Salz- und Süßwasser; italienische Insel; Insel vor Mecklenburg-Vorpommern.'],
              explain: 'Schelfmeer (Nordsee), Brackwasser (Ostsee), Sizilien (größte Mittelmeerinsel) und Rügen (größte deutsche Insel).',
            },
            {
              type: 'multi',
              prompt: 'Welche der folgenden Aussagen zu Europas Meeren, Meerengen und Inseln sind richtig?',
              options: [
                'Der Bosporus ist an seiner engsten Stelle weniger als einen Kilometer breit (~700 m)',
                'Das Mittelmeer hat wegen starker Verdunstung einen höheren Salzgehalt als die Ostsee',
                'Großbritannien, Island und Irland sind die drei größten Inseln Europas',
                'In der Ostsee gibt es einen extrem starken Tidenhub mit ausgedehntem Wattenmeer',
              ],
              correct: [0, 1, 2],
              hints: ['Wo liegt das Wattenmeer mit seinem starken Tidenhub — an der Nordsee oder der Ostsee?'],
              explain: 'Das Wattenmeer liegt an der **Nordsee**; die Ostsee hat als fast geschlossenes Binnenmeer kaum spürbare Gezeiten.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sgeo-st3-test', now, {
      kind: 'general',
      topic: 'Stufentest 3: Flüsse, Gebirge, Meere & Küsten Europas',
      intro: 'Teste dein physisch-geografisches Wissen zu Europas Lebensadern, Gebirgssystemen, Höhenstufen, Meeren, Meerengen und Inseln.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes physisch-geografische Objekt der richtigen Kategorie zu.',
          groups: ['Flüsse & Mündungen', 'Gebirgsketten & Gipfel', 'Meere, Meerengen & Inseln'],
          items: [
            { text: 'Wolga (3.530 km) & Donau (2.857 km)', group: 0 },
            { text: 'Elbe-Ästuar & Rhone-Delta (Camargue)', group: 0 },
            { text: 'Mont Blanc (Alpen) & Elbrus (Kaukasus)', group: 1 },
            { text: 'Pyrenäen, Karpaten & Skanden', group: 1 },
            { text: 'Straße von Gibraltar & Bosporus', group: 2 },
            { text: 'Brackwasser-Ostsee, Sizilien & Sardinien', group: 2 },
          ],
          hints: ['Ordne sauber nach Hydrografie (Flüsse), Relief (Gebirge) und Küsten/Meeren.'],
        },
        {
          type: 'order',
          prompt: 'Ordne diese fünf europäischen Flüsse vom **längsten** zum **kürzesten**.',
          items: [
            'Wolga (3.530 km)',
            'Donau (2.857 km)',
            'Rhein (1.233 km)',
            'Po (652 km)',
            'Themse (346 km)',
          ],
          hints: ['Osteuropa/Donau → Mitteleuropa → Italien → Südengland.'],
        },
        {
          type: 'estimate',
          prompt: 'Wie hoch ist der **Elbrus** im Kaukasus (je nach Grenzziehung höchster Berg Europas)?',
          min: 3500,
          max: 7000,
          step: 50,
          unit: 'm',
          answer: 5642,
          tolerance: 250,
          hints: ['Rund 830 m höher als der Mont Blanc (4.808 m) in den Alpen!'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die Schlüsselbegriffe aus Stufe 3.',
          text: 'Die {{1}} ist mit 2.857 km der längste Fluss der EU und mündet ins Schwarze Meer. Die einzige natürliche Meeresverbindung vom Schwarzen Meer ins Mittelmeer führt durch {{2}} und Dardanellen. In den Alpen endet der geschlossene Wald an der {{3}} (ca. 1.800–2.200 m), darüber liegt die Alpinstufe.',
          gaps: [['Donau'], ['Bosporus', 'den Bosporus'], ['Baumgrenze']],
          distractors: ['Wolga', 'Straße von Gibraltar'],
          hints: ['10-Länder-Strom; Meerenge bei Istanbul; Grenze zwischen subalpiner und alpiner Stufe.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den physisch-geografischen Fehler in dieser Übersicht zu Europas Küsten und Gebirgen.',
          steps: [
            'Der Ural bildet als rund 2.100 km langes altes Gebirge die klassische Ostgrenze Europas.',
            'Die Nordsee ist ein flaches Schelfmeer mit starkem Tidenhub, während die Ostsee aus salzarmem Brackwasser besteht.',
            'Die Rhone entspringt in Italien und mündet über ein gezeitenstarkes Ästuar in die Nordsee.',
          ],
          errorIndex: 2,
          fixes: [
            'Die **Rhone** entspringt in den **Schweizer Alpen** und mündet über das **Camargue-Delta** ins **Mittelmeer**!',
            'Die Nordsee liegt im Mittel über 4.000 m tief.',
            'Der Ural liegt an der Grenze zwischen Spanien und Frankreich.',
          ],
          correctFix: 0,
          hints: ['Wo entspringt die Rhone, und in welches Meer mündet sie?'],
        },
      ],
    }),
    project: {
      title: 'Physisch-geografisches Porträt einer europäischen Lebensader',
      brief: 'Wähle einen der großen europäischen Ströme (**Rhein**, **Donau**, **Rhone** oder **Elbe**) und erstelle ein vollständiges physisch-geografisches Flussporträt (ca. 14–18 Sätze) von der Quelle bis zur Mündung.',
      steps: [
        'Quelle & Gebirge: Benenne das Quellgebirge (junges Faltengebirge oder altes Mittelgebirge), die ungefähre Höhenstufe und den entspringenden Staat.',
        'Lauf & durchquerte Landschaften: Skizziere Länge, wichtigste Großlandschaften, bedeutende Städte und (falls vorhanden) angrenzende Staaten.',
        'Mündung & Meer: Bestimme das Mündungsmeer, dessen Eigenschaften (Gezeiten, Salzgehalt) und begründe, warum der Fluss dort ein **Delta** oder ein **Ästuar** bildet.',
        'Bedeutung für den Natur- & Verkehrsraum: Nenne 1–2 konkrete geografische Funktionen (z. B. Wasserstraße, Bewässerung, Verbindung über Kanäle).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Daten zu Quelle, Gebirgstyp, Länge und durchquerten Räumen/Städten', points: 3 },
        { criterion: 'Fachlich präzise Erklärung der Mündungsform (Delta vs. Ästuar) aus den Meereseigenschaften', points: 4 },
        { criterion: 'Stimmige Verknüpfung von Relief, Gewässernetz und Verkehrs-/Nutzungsfunktion', points: 2 },
        { criterion: 'Klare geografische Fachsprache und logischer Aufbau (Quelle → Mündung)', points: 1 },
      ],
      solution:
        'Beispiel Rhone (812 km): Die Rhone entspringt hoch in den Schweizer Alpen (junges Faltengebirge) am Rhonegletscher in der nivalen bis alpinen Höhenstufe (Kanton Wallis). Zunächst durchfließt sie als reißender Alpenfluss das tiefe, eiszeitlich geformte Walliser Trogtal, bevor sie in den Genfersee mündet, der wie ein natürliches Klär- und Ausgleichsbecken wirkt. Hinter Genf verlässt sie die Schweiz nach Frankreich, umfließt den südlichen Jura und schwenkt bei Lyon in den breiten, fruchtbaren Rhonegraben zwischen den Westalpen und dem alten Französischen Zentralmassiv nach Süden ein. Durch ihre alpinen Zuflüsse führt die Rhone im Sommer reichlich Schmelzwasser, während südliche Nebenflüsse im Herbst und Winter Regenwasser beisteuern. Am Mittelmeer angekommen, trifft sie auf ein tiefes Binnenmeer mit sehr geringem Tidenhub: Da keine starken Gezeiten den mitgeführten Kies und Schlamm wegräumen, lagern sich die Sedimente ab und die Rhone verzweigt sich in das weite Schwemmland-Delta der Camargue. Geografisch dient das Rhonetal seit jeher als tief eingeschnittener, sonniger Nord-Süd-Korridor zwischen dem Mittelmeer und West-/Mitteleuropa sowie als bedeutende Achse für Wasserkraft und Landwirtschaft.',
    },
  };

  // -------------------------------------------------------------------
  // STUFE 4: Klima, Naturgefahren & Wirtschaftsgeografie Europas
  // -------------------------------------------------------------------
  const s4: Stage = {
    id: 'sgeo-st4',
    name: 'Stufe 4: Klima, Naturgefahren & Wirtschaftsgeografie Europas',
    goal: 'Europas Klimazonen und die Wirkung des Golfstroms erklären, plattentektonische Naturgefahren (Vulkanismus, Erdbeben) sowie die Alpen-Gletscherschmelze analysieren und Metropolregionen, Blaue Banane und Verkehrskorridore im Weltvergleich einordnen.',
    sheet: `# Geografie Europas & DACH — Stufe 4: Spickzettel

- **Europas Klimazonen & Steuerungsfaktoren:**
  - **Golfstrom / Nordatlantikstrom + Westwinde:** halten selbst Nordnorwegen (~68–70° N) im Winter eisfrei!
  - **West → Ost (Kontinentalitätsgradient):** **Ozeanisch** (IE, GB, NL, BE, FR, NW-DE: milde Winter, kühle Sommer, ganzjährig Regen) → **Kontinental** (PL, UA, RU: kalte Winter, heiße Sommer, große Jahresamplitude)
  - **Nord → Süd:** **Subpolar/Boreal** (IS, NO, SE, FI: lange Winter, Taiga/Tundra, Mitternachtssonne >66,5° N) → **Mediterran** (PT, ES, IT, GR: trockene Sommer unter Azorenhoch, milde Regenwinter → Hartlaubvegetation) · **Alpenklima:** −0,65 °C pro 100 m, Luv (Steigungsregen) vs. Lee (**Föhn** / Regenschatten)
- **Plattentektonik, Vulkanismus & Gletscher:**
  - **Island (divergierende Plattengrenze am Mittelatlantischen Rücken):** Eurasische & Nordamerikanische Platte driften ~2 cm/Jahr auseinander → Spaltenvulkanismus, Schildvulkane, Geysire & **Geothermie** (>85 % der Gebäude!)
  - **Mittelmeer (konvergierende Plattengrenze / Subduktion):** Afrikanische Platte drückt unter Eurasische → explosive Schichtvulkane (**Ätna** ~3.350 m auf Sizilien = höchster aktiver Vulkan Europas, **Vesuv**, **Stromboli**) & starke Erdbeben (Italien, Griechenland, Türkei)
  - **Alpen-Gletscherschmelze:** Alpen erwärmen sich ~2× so stark wie der globale Schnitt → Rückzug von **Aletschgletscher** (CH) & **Pasterze** (AT), Auftauen des **Permafrosts** (Steinschlag/Bergsturzgefahr) & sinkende sommerliche Schmelzwasser-Reserven
- **Metropolregionen, Verkehr & Europa im Weltvergleich:**
  - **Blaue Banane:** Kernachse hoher Bevölkerungs- & Wirtschaftsdichte von **London** über **Benelux (Randstad/Brüssel)**, **Rhein-Ruhr/Rhein-Main** und **Basel/Zürich** bis **Mailand (Po-Ebene)**
  - **Raumstruktur:** **Zentralistisch** (Frankreich/Paris, UK/London) vs. **Polyzentrisch** (Deutschland, Schweiz)
  - **Schlüssel-Korridore:** Gotthard-Basistunnel (57 km, NEAT), Brenner-Korridor, Seehafen Rotterdam (größter Europas), Rhein-Main-Donau-Achse, Eurotunnel, Öresundbrücke
  - **Weltvergleich:** ~10,5 Mio. km² (~7 % der Landfläche, zweitkleinster Kontinent), ~745 Mio. Ew. (~71 Ew./km²), extrem starke Küstengliederung & gemäßigte Klimagunst`,
    lessons: [
      {
        id: 'sgeo-l10',
        title: 'Klimazonen Europas & der Golfstrom: Subpolar, Ozeanisch, Kontinental & Mediterran',
        goal: 'Die Wirkung des Golfstroms und der Westwindzone erklären, den Kontinentalitätsgradienten von West nach Ost sicher anwenden und die fünf europäischen Klimaregionen präzise unterscheiden.',
        set: makeSet('sgeo-l10-set', now, {
          kind: 'general',
          topic: 'Klimazonen Europas, Golfstrom & Kontinentalität',
          intro: 'Auf derselben geografischen Breite wie das eisige Alaska oder Südgrenland wachsen in West- und Nordeuropa Wälder, und Häfen jenseits des Polarkreises bleiben eisfrei. Das Geheimnis dahinter ist ein Zusammenspiel aus Meeresströmung, Westwinden und Gebirgsbarrieren.',
          style: 'discovery',
          format: 'deepdive',
          glossary: [
            { term: 'Golfstrom (Nordatlantikstrom)', def: 'Warme Meeresströmung vom Golf von Mexiko Richtung Nordwesteuropa, die dort die Wintertemperaturen deutlich anhebt.' },
            { term: 'Kontinentalität', def: 'Zunehmender Einfluss großer Landmassen weg vom Meer: größere Temperaturschwankung zwischen heißen Sommern und sehr kalten Wintern sowie geringere Niederschläge.' },
            { term: 'Luv und Lee (Föhn)', def: 'Luv = windzugewandte Gebirgsseite mit Wolkenbildung und Steigungsregen; Lee = windabgewandte trockene Seite mit warmem Fallwind (Föhn).' },
          ],
          hook: {
            title: 'Erst schätzen: Wie viel wärmer macht der Golfstrom Nordwesteuropa im Winter?',
            text: 'Vergleicht man die durchschnittliche Januartemperatur an der norwegischen Atlantikküste (ca. 68° N) mit dem globalen Durchschnitt auf demselben Breitengrad (z. B. Sibirien oder Nordkanada), zeigt sich eine gewaltige positive Temperaturanomalie. Wie groß ist dieser Unterschied ungefähr?',
            analogy: 'In Tromsø (Norwegen) liegt das Januarmittel bei etwa −3 °C, im sibirischen Werchojansk auf derselben Breite bei unter −40 °C!',
            check: {
              type: 'estimate',
              q: 'Ungefähre positive Winter-Temperaturanomalie an der norwegischen Küste gegenüber dem Breitenkreis-Mittel:',
              min: 2,
              max: 30,
              step: 2,
              unit: '°C',
              answer: 20,
              tolerance: 5,
              why: 'Der warme Nordatlantikstrom und milde Westwinde machen die norwegische Küste im Januar lokal rund **15 bis 25 °C wärmer** als den Durchschnitt ihres Breitengrads!',
            },
          },
          bites: [
            {
              title: 'Der Golfstrom & die Westwindzone: Europas Warmwasserheizung',
              text: 'Europa liegt größtenteils in der **gemäßigten Westwindzone** (ca. 40°–65° N). Beständige **Westwinde** streichen über den Nordatlantik, dessen Oberfläche durch den warmen **Golfstrom** (genauer: **Nordatlantikstrom**) stark erwärmt ist. Sie transportieren milde, feuchte Luft tief nach West- und Mitteleuropa hinein — weil kein hohes Nord-Süd-Gebirge wie die Rocky Mountains in Nordamerika den Weg versperrt! Deshalb bleiben Häfen in Nordnorwegen (z. B. Narvik, Tromsø jenseits des Polarkreises bei **66,5° N**) im Winter eisfrei, während die Ostsee weiter östlich teilweise zufriert.',
              contrast: {
                myth: 'Je weiter nördlich ein Ort in Europa liegt, desto kälter ist dort automatisch der Winter.',
                reality: 'Im Winter verlaufen die Isothermen (Linien gleicher Temperatur) in Europa fast **von Nord nach Süd** statt von West nach Ost! Ein Wintertag im westnorwegischen Bergen (60° N) ist oft milder als ein Wintertag im tausend Kilometer südlicheren Warschau (52° N).',
                why: 'Der wärmende Einfluss des Atlantiks dominiert im Winter die geografische Breite.',
              },
              takeaway: 'Golfstrom + Westwinde + offene Tiefländer mildern ganz West- und Nordwesteuropa dramatisch.',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Warum kann feucht-milde Atlantikluft in Europa viel weiter nach Osten vordringen als in Nordamerika?',
                options: [
                  'Weil Westeuropa kein hohes Nord-Süd-Küstengebirge wie die Rocky Mountains besitzt',
                  'Weil der Golfstrom direkt durch das Mittelmeer fließt',
                  'Weil Europa vollständig südlich des 40. Breitengrads liegt',
                ],
                correct: 0,
                why: 'Das Nordeuropäische Tiefland öffnet sich weit nach Westen — erst weit im Osten schwächt sich der Meereseinfluss ab.',
              },
            },
            {
              title: 'West nach Ost: Vom Ozeanischen zum Kontinentalen Klima',
              text: 'Da Land sich viel schneller erwärmt und abkühlt als Wasser, ändert sich das Klima in Europa systematisch von West nach Ost (**Kontinentalitätsgradient**): Im **ozeanischen Klima** (Irland, Großbritannien, Benelux, Westfrankreich, Nordwestdeutschland) dämpft der Atlantik alle Extreme — die Winter sind mild (oft über 0 °C), die Sommer mäßig warm und es regnet ganzjährig (kleine **Jahresamplitude**). Weiter östlich über Deutschland und Polen bis in die Ukraine und Russland steigt die **Kontinentalität**: Im **kontinentalen Klima** fallen die Winter frostig kalt aus (unter −5 bis −10 °C), die Sommer werden heiß, und die Niederschläge sinken insgesamt (mit Maximum im Sommer).',
              analogy: 'Das Meer wirkt wie ein riesiger Wärmespeicher (Wärmflasche im Winter, Kühltasche im Sommer) — je weiter du dich davon entfernst, desto extremer schwankt das Thermometer.',
              takeaway: 'West → Ost = steigende Kontinentalität: größere Jahrestemperatur-Schwankung und abnehmende Winterniederschläge.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Im kontinentalen Klima Osteuropas ist der Temperaturunterschied zwischen Sommer und Winter deutlich größer als im ozeanischen Klima Irlands.',
                answer: true,
                why: 'Genau das ist das Kernmerkmal der **Kontinentalität**: große Jahresamplitude statt ausgeglichenem Seeklima.',
              },
            },
            {
              title: 'Nord, Süd & Hochgebirge: Subpolar, Mediterran & Alpenklima',
              text: 'Zusätzlich prägen Breite und Relief drei eigenständige Klimaregionen: Im hohen Norden (**Subpolar / Boreal**: Island, Norwegen, Schweden, Finnland) herrschen lange, dunkle Winter und kurze, helle Sommer (nördlich des Polarkreises 66,5° N mit **Mitternachtssonne**) — Heimat von borealem Nadelwald (**Taiga**) und arktischer **Tundra**. Im Süden (**Mediterran / Winterregenklima**: Portugal, Spanien, Italien, Griechenland, Adriaküste) verschieben sich die Druckgürtel mit den Jahreszeiten: Im Sommer dominiert das trockene **Azorenhoch** (heiß & regenarm), im Winter bringen südlich verlagerte Westwinde milde Regenfälle → angepasst daran wächst **Hartlaubvegetation** (Oliven, Korkeichen, Macchie). In den **Alpen** bestimmt schließlich das **Gebirgsklima** mit kühlen Höhenstufen, ergiebigem **Steigungsregen im Luv** und trocken-warmem **Föhn im Lee** das Wetter.',
              analogy: 'Das Mittelmeerklima wechselt zweimal im Jahr die „Klimaspur“: im Sommer subtropisch-trocken, im Winter gemäßigt-feucht.',
              takeaway: 'Subpolar (kühl, Taiga/Tundra), Ozeanisch (mild, ganzjährig feucht), Kontinental (extreme Jahreszeiten), Mediterran (trockene Sommer, milde Regenwinter) & Gebirgsklima.',
              check: {
                type: 'choice',
                q: 'Wodurch zeichnet sich das mediterrane Klima rund um das Mittelmeer eindeutig aus?',
                options: [
                  'Heiße, trockene Sommer und milde, regenreiche Winter',
                  'Kühle, sehr regenreiche Sommer und eisige Winter unter −15 °C',
                  'Ganzjährig identische Temperaturen und tägliche Tropenregen',
                ],
                correct: 0,
                why: 'Das **Winterregenklima** (trockene Sommer durch das Azorenhoch, feuchte milde Winter durch Westwinde) ist das Markenzeichen des Mittelmeerraums.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier großen horizontalen Klimazonen Europas im systematischen Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Europas 4 große Klimazonen',
                columns: [
                  {
                    title: 'Subpolar / Boreal',
                    items: ['IS, NO, SE, FI', 'Lange kalte Winter, kurze Sommer', 'Taiga (Nadelwald) & Tundra'],
                  },
                  {
                    title: 'Ozeanisch',
                    items: ['IE, GB, NL, BE, FR, NW-DE', 'Milde Winter, mäßige Sommer', 'Ganzjährig feucht, Laubwald'],
                  },
                  {
                    title: 'Kontinental',
                    items: ['PL, Baltikum, UA, RU', 'Sehr kalte Winter, heiße Sommer', 'Große Amplitude, Mischwald/Steppe'],
                  },
                  {
                    title: 'Mediterran',
                    items: ['PT, ES, IT, GR, Adria', 'Heiße trockene Sommer', 'Milde Regenwinter, Hartlaub'],
                  },
                ],
              },
            },
            {
              caption: 'Wie Golfstrom und Westwinde Europas außergewöhnlich mildes Winterklima erzeugen.',
              diagram: {
                type: 'flow',
                title: 'Steuerungskette: Europas Atlantik-Heizung',
                steps: [
                  'Warmes Wasser aus dem Golf von Mexiko (Golfstrom)',
                  'Nordatlantikstrom fließt Richtung West- & Nordeuropa',
                  'Westwinde nehmen Wärme & Feuchte auf',
                  'Offenes Tiefland → milde Winter bis Nordnorwegen',
                ],
              },
            },
          ],
          example: {
            problem: 'Warum fallen auf der Nordseite der Alpen (z. B. im Allgäu) bei Nordwestwind oft heftige Regenfälle, während es auf der Südseite (Südtirol/Tessin) gleichzeitig trocken und warm ist?',
            steps: [
              'Feuchte Atlantikluft strömt von Nordwesten gegen den hohen Alpenwall (**Luv-Seite**).',
              'Die Luft wird zum Aufsteigen gezwungen, kühlt sich dabei ab, Wasserdampf kondensiert zu Wolken und regnet als **Steigungsregen** ab.',
              'Auf der windabgewandten Südseite (**Lee-Seite**) sinkt die nun trockene Luft wieder ab und erwärmt sich dabei deutlich schneller (trocken-warmer **Föhn** / Regenschatten).',
            ],
            answer: 'Der **Luv-Lee-Effekt** sorgt für feuchte Staulagen auf der Windseite und trockenes, sonniges Wetter im Regenschatten.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              preset: 'klimazonen-europa',
              mode: 'climate',
              ask: 'Erkunde die fünf Klimaregionen Europas direkt auf der Klimakarte und vergleiche den West-Ost-Wandel vom Atlantik bis Osteuropa!',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Stadt bzw. jedes Land seiner dominierenden Klimazone in Europa zu.',
              groups: ['Subpolar / Boreal', 'Ozeanisch', 'Kontinental', 'Mediterran'],
              items: [
                { text: 'Reykjavík (Island) & Helsinki (Finnland)', group: 0 },
                { text: 'Nordnorwegen & Nordschweden', group: 0 },
                { text: 'Dublin (Irland) & Amsterdam (Niederlande)', group: 1 },
                { text: 'London (UK) & Westfrankreich', group: 1 },
                { text: 'Warschau (Polen) & Kiew (Ukraine)', group: 2 },
                { text: 'Moskau (Russland)', group: 2 },
                { text: 'Lissabon (Portugal) & Athen (Griechenland)', group: 3 },
                { text: 'Rom (Italien) & Andalusien (Spanien)', group: 3 },
              ],
              hints: ['Nutze die beiden Achsen: West→Ost (ozeanisch→kontinental) und Nord→Süd (subpolar→mediterran).'],
              explain: 'Diese vier Klimagürtel erklären Vegetation, Landwirtschaft und Wetter in ganz Europa.',
            },
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Ordne diese fünf europäischen Städte von **stark ozeanisch** (links) bis **stark kontinental** (rechts) entlang des West-Ost-Gradienten.',
              items: [
                'Dublin (Irland — direkt am Atlantik)',
                'Amsterdam (Niederlande — Nordseeküste)',
                'Berlin (Deutschland — Übergangsklima)',
                'Warschau (Polen — zunehmend kontinental)',
                'Moskau (Russland — stark kontinental)',
              ],
              hints: ['Verfolge den Weg der Westwinde vom Atlantik immer tiefer in die eurasische Landmasse hinein.'],
              explain: 'Von Dublin über Amsterdam, Berlin und Warschau nach Moskau steigt die Jahrestemperatur-Schwankung Schritt für Schritt an.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Grundlagen der europäischen Klimatologie.',
              text: 'Warme Wassermassen des {{1}} und feuchte Westwinde sorgen in West- und Nordwesteuropa für außergewöhnlich milde Winter. Nimmt der Meereseinfluss nach Osten ab, steigt die {{2}}. Im Mittelmeerraum bringt das sommerliche {{3}} trockene Hitze, während der Winter den meisten Regen liefert.',
              gaps: [['Golfstroms', 'Golfstrom', 'Nordatlantikstroms', 'Nordatlantikstrom'], ['Kontinentalität', 'Kontinentalitaet'], ['Azorenhoch']],
              distractors: ['Monsun', 'Polarkreis'],
              hints: ['Warme Atlantikströmung; Fachbegriff für Landmassen-Einfluss; subtropisches Hochdruckgebiet im Sommer.'],
              explain: 'Golfstrom, Kontinentalität und das sommerliche Azorenhoch sind die drei wichtigsten Klimatreiber Europas.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über das Klima Europas sind fachlich korrekt?',
              options: [
                'Im Luv eines Gebirges entstehen durch aufsteigende Luft häufig Steigungsregen',
                'Hartlaubgewächse wie Olivenbäume und Korkeichen sind an die sommerliche Trockenheit im Mittelmeerraum angepasst',
                'Nördlich des Polarkreises (66,5° N) geht die Sonne im Hochsommer zeitweise nicht unter (Mitternachtssonne)',
                'In Irland sind die Winter durchschnittlich kälter als in Moskau, weil Irland näher am offenen Meer liegt',
              ],
              correct: [0, 1, 2],
              hints: ['Kühlt oder wärmt der Atlantik die Winter in Irland im Vergleich zu Moskau?'],
              explain: 'Das Meer speichert Wärme: Dublin hat im Januar etwa +5 °C, Moskau rund −7 °C! Alle anderen drei Aussagen stimmen.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Klimabericht für eine Europareise steckt ein klarer Fehler. Finde ihn!',
              steps: [
                'Im Juli herrscht in Griechenland und Südspanien unter dem Einfluss des Azorenhochs meist heißes, trockenes Wetter.',
                'Im ozeanischen Westeuropa (Irland, Benelux) fällt das ganze Jahr über relativ gleichmäßig Niederschlag.',
                'Je weiter man in Europa nach Osten Richtung Ukraine und Russland reist, desto milder werden die Winter und desto kleiner die Temperaturschwankung.',
              ],
              errorIndex: 2,
              fixes: [
                'Genau umgekehrt: Nach Osten steigt die **Kontinentalität** — die Winter werden **deutlich kälter** und die Jahrestemperatur-Schwankung wird **größer**!',
                'In Griechenland fällt der meiste Regen im Juli und August.',
                'In Irland herrscht typisches Wüstenklima.',
              ],
              correctFix: 0,
              hints: ['Wie verändert sich das Klima mit zunehmender Entfernung vom Atlantik?'],
              explain: 'Ohne die ausgleichende Wirkung des Ozeans werden die Winter nach Osten hin immer strenger und die Sommer heißer.',
            },
          ],
        }),
      },
      {
        id: 'sgeo-l11',
        title: 'Vulkanismus, Erdbeben & Gletscher in Europa (Island, Ätna/Vesuv, Alpen-Gletscherschmelze)',
        goal: 'Die zwei völlig verschiedenen plattentektonischen Zonen Europas (Island vs. Mittelmeer) vergleichen sowie glaziale Formen und die Folgen der Alpen-Gletscherschmelze erklären.',
        set: makeSet('sgeo-l11-set', now, {
          kind: 'general',
          topic: 'Plattentektonik, Vulkanismus, Erdbeben & Gletscherschmelze in Europa',
          intro: 'Europa wirkt ruhig — doch an seinen Rändern arbeitet die Erde mit voller Urgewalt: Im Nordwesten reißt der Atlantik Island auseinander, im Süden taucht Afrika unter Europa ab und lässt Ätna und Vesuv rauchen, während in den Alpen die Gletscher im Eiltempo schmelzen.',
          style: 'classic',
          format: 'detective',
          glossary: [
            { term: 'Divergierende Plattengrenze', def: 'Erdplatten bewegen sich voneinander weg; aus der Tiefe steigt basaltisches Magma auf und bildet neue Kruste (Island / Mittelatlantischer Rücken).' },
            { term: 'Konvergierende Plattengrenze (Subduktion)', def: 'Zwei Erdplatten prallen aufeinander, eine taucht unter die andere ab — Ursache für starke Erdbeben und explosive Schichtvulkane (Mittelmeer).' },
            { term: 'Permafrost', def: 'Dauerhaft gefrorener Boden oder Fels im Hochgebirge (über ca. 2.500 m), der steile Felswände wie ein natürlicher „Eis-Mörtel“ zusammenhält.' },
          ],
          bites: [
            {
              title: 'Island: Divergierende Plattengrenze, Spaltenvulkane & Geothermie',
              text: 'Mitten durch **Island** verläuft eine der eindrucksvollsten geologischen Nähte der Erde: der **Mittelatlantische Rücken**. Hier driften die **Nordamerikanische** und die **Eurasische Platte** um rund **2 cm pro Jahr auseinander** (**divergierende Plattengrenze**). Dünnflüssiges basaltisches Magma steigt aus Spalten empor und baut flache **Schildvulkane**, weite Lavafelder und neue Landmasse auf (oft ohne extrem zerstörerische Asche-Explosionen, außer wenn Magma auf Gletschereis trifft wie 2010 beim Eyjafjallajökull!). Island nutzt diese riesige Erdwärme genial: Über **85 % aller isländischen Gebäude** werden sauber und günstig mit **Geothermie** (heißem Tiefenwasser) beheizt.',
              analogy: 'Island liegt genau auf einem Reißverschluss der Erdkruste, der sich langsam öffnet — und die Bewohner nutzen die aufsteigende Wärme als kostenlose Zentralheizung.',
              takeaway: 'Island = divergierende Plattengrenze (Mittelatlantischer Rücken) → Spaltenvulkanismus, Geysire und intensive Geothermie-Nutzung.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche Plattenbewegung verursacht den Vulkanismus und die Geothermie auf Island?',
                options: [
                  'Eurasische und Nordamerikanische Platte driften auseinander (divergierende Grenze)',
                  'Die Afrikanische Platte taucht unter Island ab',
                  'Die Alpen drücken Island in die Höhe',
                ],
                correct: 0,
                why: 'Island liegt exakt auf dem **Mittelatlantischen Rücken**, wo zwei Platten rund 2 cm pro Jahr auseinanderdriften.',
              },
            },
            {
              title: 'Mittelmeer: Subduktion, Ätna, Vesuv & starke Erdbebenzonen',
              text: 'Ganz anders entsteht die tektonische Aktivität in **Südeuropa**: Hier bewegt sich die **Afrikanische Platte** nordwärts gegen die **Eurasische Platte** (**konvergierende Plattengrenze**). Teile ozeanischer Kruste tauchen dabei in den Erdmantel ab (**Subduktion**), schmelzen auf und erzeugen zähflüssiges, gasreiches Magma. Die Folge sind steile, oft **explosive Schichtvulkane** in Süditalien: der **Ätna** auf Sizilien (~3.350 m — höchster aktiver Vulkan Europas!), der **Vesuv** direkt bei der Millionenmetropole Neapel und der daueraktive **Stromboli**. Gleichzeitig bauen sich enorme Spannungen in der Kruste auf, die immer wieder verheerende **Erdbeben** im Apennin (Italien), in Griechenland und entlang der Nordanatolischen Verwerfung (Türkei) auslösen.',
              pitfall: 'Nicht jeder Vulkanismus ist gleich: Island-Vulkane entstehen durch **Auseinanderdriften** (eher dünnflüssige Lava), die italienischen Vulkane (Ätna, Vesuv, Stromboli) dagegen durch **Plattenkollision/Subduktion** (oft deutlich explosiver!).',
              takeaway: 'Mittelmeerraum = konvergierende Plattengrenze (Afrika → Eurasien) → explosive Schichtvulkane (Ätna, Vesuv) und hohes Erdbebenrisiko.',
              check: {
                type: 'choice',
                q: 'Welcher Berg auf Sizilien ist der höchste aktive Vulkan Europas?',
                options: ['Ätna (~3.350 m)', 'Vesuv (~1.281 m)', 'Stromboli (~924 m)'],
                correct: 0,
                why: 'Der **Ätna** im Osten Siziliens überragt mit rund 3.350 m alle anderen aktiven Vulkane Europas deutlich.',
              },
            },
            {
              title: 'Glaziale Formen & die dramatische Alpen-Gletscherschmelze',
              text: 'Während die großen Eiszeitgletscher Europas **Trogtäler** (U-Täler), **Kare**, **Moränen** und **Zungenbeckenseen** formten, erleben die heutigen Alpengletscher einen historischen Schwund: Der Alpenraum erwärmt sich etwa **doppelt so schnell** wie der globale Durchschnitt. Selbst die größten Gletscher — wie der **Große Aletschgletscher** (Schweiz, mit ~20 km längster Gletscher der Alpen) oder die **Pasterze** am Großglockner (Österreich) — verlieren rapide an Länge und Eisdicke. Das hat zwei gravierende geografische Folgen: Erstens taut im Hochgebirge der **Permafrost** (gefrorener Fels-„Mörtel“), wodurch die Gefahr von **Steinschlägen, Muren und Bergstürzen** stark ansteigt. Zweitens schrumpfen die natürlichen **sommerlichen Schmelzwasser-Speicher** für Rhein, Rhone, Inn und Po — bei Trockenperioden im Hochsommer droht Niedrigwasser!',
              analogy: 'Alpengletscher sind wie riesige gefrorene Wassertürme für Europa: Sie füllen Flüsse gerade dann mit Wasser, wenn im heißen Hochsommer wenig Regen fällt.',
              takeaway: 'Alpen-Gletscherschmelze → auftauender Permafrost (Hanginstabilität/Bergstürze) + langfristig weniger sommerliches Schmelzwasser für große Ströme.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Durch das Auftauen des Permafrosts im Hochgebirge nimmt die Gefahr von Steinschlägen und Bergstürzen in den Alpen zu.',
                answer: true,
                why: 'Exakt! Eis in Felsklüften (Permafrost) stabilisiert steile Bergflanken — taut es auf, verlieren Felsmassen ihren Halt.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die zwei völlig unterschiedlichen plattentektonischen Zonen Europas im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Plattentektonik in Europa: Island vs. Mittelmeer',
                columns: [
                  {
                    title: 'Island (Mittelatlantischer Rücken)',
                    items: [
                      'Divergierende Grenze (~2 cm/Jahr auseinander)',
                      'Eurasische ↔ Nordamerikanische Platte',
                      'Spalten- & Schildvulkane, Geysire',
                      'Intensive Geothermie-Nutzung (>85 % Wärme)',
                    ],
                  },
                  {
                    title: 'Mittelmeer (Italien, Griechenland, Türkei)',
                    items: [
                      'Konvergierende Grenze (Subduktion)',
                      'Afrikanische → Eurasische Platte',
                      'Explosive Schichtvulkane (Ätna, Vesuv)',
                      'Hohes Erdbeben- und Hangrutschrisiko',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Wirkungskette der Alpen-Gletscherschmelze von der Erwärmung bis zu Naturgefahren und Wasserhaushalt.',
              diagram: {
                type: 'flow',
                title: 'Wirkungskette: Alpen-Gletscherschmelze',
                steps: [
                  'Überdurchschnittliche Erwärmung der Alpen',
                  'Rückzug der Gletscher & Auftauen von Permafrost',
                  'Instabile Hänge → Steinschlag, Muren & Bergstürze',
                  'Weniger Sommer-Schmelzwasser für Rhein, Rhone & Po',
                ],
              },
            },
            {
              caption: 'Typische Formen einer eiszeitlich überformten Hochgebirgslandschaft.',
              diagram: {
                type: 'callout',
                title: 'Glaziale Formenwelt im Hochgebirge',
                subject: 'Gletscher-Relief',
                parts: [
                  { side: 'left', label: 'Kar & Gletscherzunge', note: 'Mulde im Nährgebiet & Eiszunge' },
                  { side: 'left', label: 'Trogtal (U-Profil)', note: 'Breit ausgeschürftes U-Tal' },
                  { side: 'right', label: 'Moräne', note: 'Abgelagerter Gesteinsschutt' },
                  { side: 'right', label: 'Zungenbeckensee', note: 'Gefüllte Gletscherwanne' },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum ist ein Ausbruch des Vesuvs nahe Neapel für die Bevölkerung ungleich gefährlicher als ein typischer Spaltenausbruch auf Island?',
            steps: [
              '**Magma & Ausbruchstyp:** Am Vesuv (Subduktionszone) ist das Magma gasreich und zähflüssig → Gefahr explosiver Aschewolken und pyroklastischer Ströme; auf Island dominiert meist ruhiger ausfließende Basaltlava.',
              '**Siedlungsdichte:** Rund um den Golf von Neapel leben mehrere Millionen Menschen (rund 600.000 direkt in der unmittelbaren „Roten Zone“ am Hang des Vesuvs), während Islands aktive Spaltenzonen meist dünn besiedelt sind.',
              '**Fazit:** Naturgefahr wird erst durch das Zusammentreffen von **Ausbruchsgewalt (Hazard)** und **hoher Bevölkerungsdichte (Verwundbarkeit)** zur extremen Katastrophengefahr.',
            ],
            answer: 'Explosiver Subduktions-Vulkanismus trifft am Vesuv auf eine der am dichtesten besiedelten Regionen Europas.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'IS,IT,GR,TR,CH,AT',
              ask: 'Verorte die sechs Schlüsselstaaten für Vulkanismus (Island, Italien), Erdbeben (Italien, Griechenland, Türkei) und Alpengletscher (Schweiz, Österreich)!',
            },
          ],
          tasks: [
            makeLabelTask(
              'Beschrifte die vier Glieder der Wirkungskette der Alpen-Gletscherschmelze in der richtigen Reihenfolge.',
              {
                type: 'flow',
                title: 'Wirkungskette: Alpen-Gletscherschmelze',
                steps: [
                  'Überdurchschnittliche Erwärmung der Alpen',
                  'Rückzug der Gletscher & Auftauen von Permafrost',
                  'Instabile Hänge → Steinschlag & Bergstürze',
                  'Weniger Sommer-Schmelzwasser für große Flüsse',
                ],
              },
              [0, 1, 2, 3],
              ['Von der Ursache (Erwärmung) über Eis/Permafrost zu Hanggefahren und Wasserhaushalt.'],
              'Die Kette verbindet Klimaänderung direkt mit physischer Gefährdung und Hydrografie.',
            ),
            {
              type: 'spotError',
              afterBite: 1,
              prompt: 'In diesem Geo-Protokoll zu Vulkanismus und Erdbeben in Europa steckt ein entscheidender Fehler. Finde ihn!',
              steps: [
                'Island liegt auf dem Mittelatlantischen Rücken, wo Nordamerikanische und Eurasische Platte auseinanderdriften.',
                'Ätna (Sizilien) und Vesuv (Neapel) liegen im konvergierenden Kollisionsbereich zwischen Afrikanischer und Eurasischer Platte.',
                'Weil in Skandinavien und Norddeutschland zwei Erdplatten aktiv aufeinanderprallen, gehören Hamburg und Stockholm zu den stärksten Erdbebenzonen Europas.',
              ],
              errorIndex: 2,
              fixes: [
                'Skandinavien und Norddeutschland liegen weit weg von aktiven Plattengrenzen im stabilen Platteninneren — die stärksten Erdbebenzonen liegen im **Mittelmeerraum** (Italien, Griechenland, Türkei)!',
                'Island liegt im Mittelmeer südlich von Italien.',
                'Der Ätna ist ein erloschener Gletscher in Norwegen.',
              ],
              correctFix: 0,
              hints: ['Wo verlaufen die aktiven Plattengrenzen Europas?'],
              explain: 'Nord- und Mitteleuropa liegen im relativ ruhigen Platteninneren; Erdbeben konzentrieren sich entlang der Mittelmeer-Plattengrenze.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes Phänomen der richtigen geodynamischen Zone in Europa zu.',
              groups: ['Divergierend (Island)', 'Konvergierend (Mittelmeer)', 'Glazial & Hochgebirge (Alpen)'],
              items: [
                { text: 'Mittelatlantischer Rücken & Geothermie (>85 % Heizung)', group: 0 },
                { text: 'Spaltenvulkanismus & Geysire', group: 0 },
                { text: 'Ätna (Sizilien), Vesuv & Stromboli', group: 1 },
                { text: 'Subduktion & schwere Erdbeben in Griechenland/Türkei', group: 1 },
                { text: 'Großer Aletschgletscher & Pasterze', group: 2 },
                { text: 'U-förmige Trogtäler & auftauender Permafrost', group: 2 },
              ],
              hints: ['Auseinanderdriften im Nordatlantik vs. Zusammenstoß im Mittelmeer vs. Eis/Gletscher in den Alpen.'],
              explain: 'So trennst du endogene Plattentektonik (divergierend vs. konvergierend) sauber von exogener Gletscherformung.',
            },
            {
              type: 'hotspot',
              afterBite: 2,
              prompt: 'Klicke in der Wirkungskette auf genau den Schritt, der die **unmittelbare geologische Ursache für vermehrte Steinschläge und Bergstürze** im Hochgebirge darstellt!',
              diagram: {
                type: 'flow',
                title: 'Alpen-Gletscherschmelze & Naturgefahren',
                steps: [
                  'Temperaturanstieg im Alpenraum',
                  'Auftauen des Permafrosts in steilen Felswänden',
                  'Sicherungsbau & Monitoring gefährdeter Täler',
                  'Anpassung von Wasserkraft & Fluss-Schifffahrt',
                ],
              },
              targetId: 'step-1',
              hints: ['Welcher Schritt löst den gefrorenen „Eis-Mörtel“ in steilen Felsklüften auf?'],
              explain: 'Das **Auftauen des Permafrosts** nimmt steilen Hochgebirgsflanken den gefrorenen Zusammenhalt und erhöht das Steinschlag- und Bergsturzrisiko direkt.',
            },
            {
              type: 'case',
              facts: 'Ein kleines Bergdorf auf 1.450 m Höhe in den Schweizer Alpen liegt unterhalb einer 3.100 m hohen, steilen Nordwand mit Permafrost und einem rasch zurückweichenden Hanggletscher. Zudem bezieht das Dorf sein Trinkwasser und betreibt ein kleines Wasserkraftwerk aus dem Gletscherbach. In den letzten zwei heißen Sommern gab es kleinere Felsstürze oberhalb der Zufahrtsstraße.',
              question: 'Analysiere die zwei wichtigsten naturgeografischen Risiken für das Dorf (kurzfristig & langfristig) und schlage drei konkrete geographisch fundierte Schutz- bzw. Anpassungsmaßnahmen vor.',
              rubric: [
                { criterion: 'Korrekte Erklärung des kurzfristigen Risikos: Permafrost-Auftauen & Gletscherrückzug → Steinschlag, Bergsturz oder Murgänge', points: 3 },
                { criterion: 'Korrekte Erklärung des langfristigen Risikos: Rückgang der sommerlichen Schmelzwasser-Reserven für Trinkwasser & Wasserkraft', points: 3 },
                { criterion: 'Mindestens drei sinnvolle, praxisnahe Maßnahmen (z. B. Hang-Monitoring/Frühwarnsystem, Steinschlagdämme/Schutzwald, Gefahrenzonenplan, Wasserspeicher/Diversifizierung)', points: 4 },
              ],
              solution:
                '1. Kurzfristiges Naturgefahren-Risiko: Durch die rasche Erwärmung taut der Permafrost in der 3.100 m hohen Felswand auf und der Hanggletscher stützt die Flanke nicht mehr — dadurch drohen verstärkte Steinschläge, Felsstürze sowie bei Starkregen oder plötzlichem Schmelzwasserabfluss gefährliche Murgänge auf Dorf und Zufahrtsstraße. 2. Langfristiges Wasser-Risiko: Nach einer Phase vorübergehend höherer Schmelzwassermengen („Peak Water“) schrumpft der Gletscher so stark, dass im trockenen Hochsommer künftig deutlich weniger Schmelzwasser nachfließt — das beeinträchtigt sowohl die Trinkwasserversorgung als auch die Stromerzeugung im lokalen Wasserkraftwerk. 3. Konkrete Maßnahmen: (a) Geologisches Monitoring (Radar, Sensoren, Frühwarnsystem) an der Felswand samt klarer Evakuierungs- und Straßensperrpläne; (b) Baulicher und natürlicher Schutz durch Auffangdämme, Steinschlagschutznetze, Schutzwald-Pflege sowie strikte Gefahrenzonenkarten ohne Neubauten in roten Zonen; (c) Wasserwirtschaftliche Anpassung durch Mehrzweck-Speicherbecken, sparsames Wassermanagement und zusätzliche Energiequellen wie alpine Photovoltaik.',
              hints: [
                'Denke sowohl an die steile Permafrost-Felswand (Hanggefahr) als auch an den Gletscherbach im Sommer (Wasserhaushalt).',
                'Kombiniere Frühwarnung, Raumplanung/Schutzbauten und langfristige Wasseranpassung.',
              ],
            },
          ],
        }),
      },
      {
        id: 'sgeo-l12',
        title: 'Metropolregionen, Verkehrskorridore (Gotthard, Blaue Banane) & Europa im Weltvergleich',
        goal: 'Die europäische Bevölkerungs- und Wirtschaftsachse („Blaue Banane“), zentralistische vs. polyzentrische Raumstrukturen, Schlüsselkorridore und Europas Stellung im globalen Kontinentvergleich sicher einordnen.',
        set: makeSet('sgeo-l12-set', now, {
          kind: 'general',
          topic: 'Metropolregionen, Blaue Banane, Verkehrskorridore & Weltvergleich',
          intro: 'Zum großen Finale verknüpfst du Naturraum und Mensch: Warum ballen sich Städte, Industrie und Verkehr in Europa entlang einer gebogenen Kernachse von London bis Mailand — und was macht Europa im weltweiten Vergleich der Kontinente so besonders?',
          style: 'classic',
          format: 'story',
          glossary: [
            { term: 'Blaue Banane', def: 'Vom Geografen Roger Brunet (1989) geprägter Begriff für die bogenförmige europäische Kernzone hoher Bevölkerungs-, Industrie- und Infrastrukturdichte von London bis Mailand.' },
            { term: 'Polyzentrische Raumstruktur', def: 'Verteilung von Bevölkerung, Wirtschaft und Politik auf mehrere gleichrangige Metropolregionen (z. B. Deutschland, Schweiz) statt auf eine einzige dominante Hauptstadt.' },
            { term: 'Primate City (Zentralismus)', def: 'Eine einzelne Metropole, die alle anderen Städte des Landes nach Einwohnerzahl und Bedeutung weit überragt (z. B. Paris in Frankreich, London in UK).' },
          ],
          bites: [
            {
              title: 'Die „Blaue Banane“ & zwei Raummodelle: Zentralistisch vs. Polyzentrisch',
              text: 'Auf Nacht-Satellitenbildern Europas leuchtet ein markanter Bogen besonders hell — in der Wirtschaftsgeografie bekannt als die **„Blaue Banane“**: Sie zieht sich von **Südostengland (London)** über **Benelux (Randstad/Rotterdam, Brüssel)**, die **Rhein-Ruhr- und Rhein-Main-Region** sowie den **Oberrhein** und die **Schweiz (Basel–Zürich)** quer über die Alpen bis nach **Norditalien (Mailand / Po-Ebene)**. Über 110 Mio. Menschen leben entlang dieser Kernachse aus Häfen, Flusstälern und Handelswegen! Gleichzeitig zeigen Europas Staaten zwei gegensätzliche Städtestrukturen: **Frankreich** (Paris) und das **Vereinigte Königreich** (London) sind stark **zentralistisch** (eine alles überragende *Primate City*), während **Deutschland** (Berlin, Hamburg, Rhein-Ruhr, Rhein-Main, München, Stuttgart) und die **Schweiz** (Zürich, Genf, Basel, Bern) klar **polyzentrisch** aufgebaut sind.',
              analogy: 'Frankreichs Städtesystem gleicht einem Stern mit strahlender Mitte (Paris); Deutschlands Städtesystem gleicht einem vernetzten Spinnennetz aus vielen starken Knoten.',
              takeaway: 'Blaue Banane = Kernachse London → Benelux → Rhein → Schweiz → Mailand; Frankreich/UK sind zentralistisch, Deutschland/Schweiz polyzentrisch.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche Städtefolge beschreibt den Verlauf der wirtschaftsgeografischen „Blauen Banane“ von Nordwest nach Südost korrekt?',
                options: [
                  'London → Rotterdam/Brüssel → Rhein-Ruhr → Basel/Zürich → Mailand',
                  'Lissabon → Madrid → Rom → Athen → Istanbul',
                  'Reykjavík → Oslo → Stockholm → Helsinki → Tallinn',
                ],
                correct: 0,
                why: 'Die **Blaue Banane** spannt sich genau von Südostengland (London) über Benelux, die Rheinschiene und die Schweiz bis in die norditalienische Po-Ebene (Mailand).',
              },
            },
            {
              title: 'Europas Verkehrs-Lebensadern: Häfen, Kanäle & Alpen-Basistunnel',
              text: 'Damit die Metropolregionen Europas reibungslos vernetzt bleiben, überwinden gigantische Infrastrukturkorridore natürliche Barrieren wie Meere und Hochgebirge: An der Rhein-Maas-Mündung liegt **Rotterdam** — der **größte Seehafen Europas** (gefolgt von **Antwerpen** und **Hamburg**). Über **Rhein**, **Main** und **Donau** reichen Binnenschiffsrouten tief ins Landesinnere bis ans Schwarze Meer. Die größte Landbarriere — die Alpen — wird durch die schweizerische **NEAT** mit dem **57 km** langen **Gotthard-Basistunnel** (flache Hochleistungsbahn zur Verlagerung des Güterverkehrs von der Straße auf die Schiene) sowie den **Brenner-Korridor** (AT–IT) überwunden. Im Norden und Westen verkürzen die **Öresundbrücke** (Kopenhagen–Malmö) und der **Eurotunnel** (unter dem Ärmelkanal) alte Seewege auf wenige Minuten.',
              analogy: 'Gotthard-Basistunnel, Eurotunnel und Öresundbrücke sind die „Scharniere“, die Europas Halbinseln, Inseln und Alpentäler zu einem gemeinsamen Verkehrsraum verbinden.',
              takeaway: 'Schlüsselknoten Europas: Seehäfen Rotterdam/Antwerpen/Hamburg, Rhein-Main-Donau-Achse, Gotthard-Basistunnel (57 km), Brenner, Eurotunnel & Öresundbrücke.',
              figure: 1,
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Welcher europäische Seehafen an der Rhein-Maas-Mündung ist nach Güterumschlag der größte Europas?',
                options: ['Rotterdam (Niederlande)', 'Hamburg (Deutschland)', 'Marseille (Frankreich)'],
                correct: 0,
                why: '**Rotterdam** (Europort) liegt direkt am Mündungsdelta von Rhein und Maas und erschließt das gesamte Hinterland der Blauen Banane.',
              },
            },
            {
              title: 'Europa im globalen Kontinentvergleich',
              text: 'Stellt man Europa neben die anderen Kontinente der Erde, sticht ein faszinierendes Missverhältnis zwischen Größe und Ausstattung hervor: Mit rund **10,5 Mio. km²** (ca. **7 % der weltweiten Landfläche**) ist Europa nach Australien/Ozeanien der **zweitkleinste Kontinent** — viermal kleiner als Asien und dreimal kleiner als Afrika! Dennoch leben hier rund **745 Mio. Menschen** (hohe mittlere Dichte von ca. **71 Ew./km²**, in Benelux und NRW über 400 Ew./km²). Gründe für diese außergewöhnliche Gunst sind die **weltweit höchste Küstengliederung** (Halbinseln, Inseln, natürliche Häfen), das durch den **Golfstrom** gemilderte Klima **ohne große Trockenwüsten** (wie Sahara oder Outback) sowie weite, fruchtbare Tiefländer mit Löss- und Schwarzerdeböden.',
              analogy: 'Europa ist geografisch wie ein kompaktes, extrem vielseitiges Garten-Grundstück: klein auf dem Globus, aber fast überall zugänglich, wasserreich und gemäßigt.',
              takeaway: 'Europa = zweitkleinster Kontinent (~10,5 Mio. km², ~7 % Landfläche), aber extrem stark gegliedert, dicht besiedelt (~745 Mio. Ew.) und klimatisch begünstigt.',
              figure: 2,
              check: {
                type: 'tf',
                statement: 'Europa ist flächenmäßig der zweitkleinste Kontinent der Erde (nur größer als Australien/Ozeanien), weist aber die stärkste Küstengliederung aller Kontinente auf.',
                answer: true,
                why: 'Genau! Rund 10,5 Mio. km² Fläche treffen auf eine außergewöhnlich lange, buchten- und halbinselreiche Küstenlinie.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die europäische Kernachse der „Blauen Banane“ von Nordwest nach Südost.',
              diagram: {
                type: 'flow',
                title: 'Die „Blaue Banane“ (Nordwest → Südost)',
                steps: [
                  'London & Südostengland',
                  'Benelux (Rotterdam, Amsterdam, Brüssel)',
                  'Rhein-Ruhr, Rhein-Main & Oberrhein',
                  'Schweiz (Basel – Zürich – Gotthard)',
                  'Norditalien (Mailand & Po-Ebene)',
                ],
              },
            },
            {
              caption: 'Zentralistische vs. polyzentrische Raumstruktur im europäischen Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Zentralistisch vs. Polyzentrisch',
                columns: [
                  {
                    title: 'Zentralistisch (Primate City)',
                    items: [
                      'Beispiele: Frankreich (Paris), UK (London)',
                      'Eine Metropole bündelt Politik, Finanzen & Verkehr',
                      'Sternförmiges Bahn- & Autobahnnetz auf die Hauptstadt',
                    ],
                  },
                  {
                    title: 'Polyzentrisch (Mehrere Kerne)',
                    items: [
                      'Beispiele: Deutschland, Schweiz, Italien',
                      'Mehrere starke Zentren teilen sich Funktionen',
                      'Vermaschtes Verkehrsnetz zwischen den Regionen',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Europa im Flächenvergleich mit den übrigen Kontinenten (in Mio. km²).',
              diagram: {
                type: 'bars',
                title: 'Fläche der Kontinente im Weltvergleich',
                unit: 'Mio. km²',
                bars: [
                  { label: 'Asien', value: 44.6 },
                  { label: 'Afrika', value: 30.3 },
                  { label: 'Nordamerika', value: 24.7 },
                  { label: 'Südamerika', value: 17.8 },
                  { label: 'Antarktis', value: 14.0 },
                  { label: 'Europa', value: 10.5 },
                  { label: 'Australien/Oz.', value: 8.5 },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum liegt die „Blaue Banane“ genau entlang der Rheinachse statt quer durch Zentralfrankreich oder Ostspanien?',
            steps: [
              'Entlang der Achse Rotterdam–Köln–Frankfurt–Basel bietet der schiffbare **Rhein** seit Jahrhunderten eine extrem günstige Transportroute direkt in das dicht besiedelte Hinterland.',
              'Historische Rohstofflagerstätten (z. B. Steinkohle im Ruhrgebiet und in Belgien) und frühe Handelsmessen ließen eine Kette großer Städte und Industrieregionen entstehen.',
              'Mit dem **Gotthard-Korridor** bindet diese Achse direkt die produktive **Po-Ebene** (Mailand/Turin) an die Nordseehäfen an.',
            ],
            answer: 'Das Zusammenspiel aus Nordseehäfen, schiffbarer Rheinachse, historischen Rohstoffen und Alpenübergängen formte Europas stärksten Verdichtungsraum.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'london,amsterdam,bruessel,koeln,zuerich,mailand,paris,berlin,wien',
              ask: 'Großes Europa-Finale: Verorte die neun Metropolen der Blauen Banane sowie Paris, Berlin und Wien zielsicher auf der Europakarte!',
            },
            {
              type: 'map',
              region: 'dach',
              preset: 'rhein-donau-achse',
              ask: 'Sieh dir die zentrale mitteleuropäische Rhein-Main-Donau-Achse im Zusammenspiel mit Basel, Frankfurt, Köln, Nürnberg, München und Wien an.',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Ordne diese fünf Abschnitte der **„Blauen Banane“** exakt von **Nordwesten nach Südosten**.',
              items: [
                'Südostengland (Metropolregion London)',
                'Benelux (Randstad/Rotterdam & Brüssel)',
                'Rhein-Ruhr & Rhein-Main (Köln, Düsseldorf, Frankfurt)',
                'Schweiz (Basel, Zürich & Gotthard-Korridor)',
                'Norditalien (Mailand & Po-Ebene)',
              ],
              hints: ['Starte auf Großbritannien, quere die Nordsee nach Benelux, folge dem Rhein nach Süden und überquere die Alpen!'],
              explain: 'Exakte Nordwest-Südost-Linie der Blauen Banane: London → Benelux → Rheinschiene → Schweiz → Mailand.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes Beispiel dem passenden Raum- bzw. Verkehrskonzept zu.',
              groups: ['Zentralistische Raumstruktur', 'Polyzentrische Raumstruktur', 'Europäische Verkehrskorridore'],
              items: [
                { text: 'Frankreich (Dominanz von Paris)', group: 0 },
                { text: 'Vereinigtes Königreich (Dominanz von London)', group: 0 },
                { text: 'Deutschland (Berlin, Hamburg, Rhein-Ruhr, München …)', group: 1 },
                { text: 'Schweiz (Zürich, Genf, Basel, Bern)', group: 1 },
                { text: 'Gotthard-Basistunnel (57 km) & Brenner-Korridor', group: 2 },
                { text: 'Seehafen Rotterdam, Eurotunnel & Öresundbrücke', group: 2 },
              ],
              hints: ['Unterscheide „eine überragende Hauptstadt“, „mehrere gleichrangige Zentren“ und „Infrastruktur-Achsen“.'],
              explain: 'Raumstruktur und Verkehrsachsen prägen zusammen das wirtschaftsgeografische Gesicht Europas.',
            },
            {
              type: 'estimate',
              afterBite: 1,
              prompt: 'Wie lang ist der **Gotthard-Basistunnel** in der Schweiz — der längste Eisenbahntunnel der Welt?',
              min: 10,
              max: 100,
              step: 1,
              unit: 'km',
              answer: 57,
              tolerance: 6,
              hints: ['Länger als der Eurotunnel (~50 km) und fast dreimal so lang wie der alte Gotthard-Straßentunnel (17 km)!'],
              explain: 'Der 2016 eröffnete **Gotthard-Basistunnel** ist exakt **57 km** lang und ermöglicht flachen Hochgeschwindigkeits- und Güterverkehr durch die Alpen.',
            },
            {
              type: 'scenario',
              prompt: 'Alpenquerender Güterverkehr: Du berätst eine internationale Verkehrsplanungs-Gruppe für den Transitkorridor zwischen Deutschland, der Schweiz/Österreich und Norditalien.',
              start: 't1',
              meters: [
                { id: 'kapazitaet', label: 'Güterkapazität', init: 50, min: 0, max: 100 },
                { id: 'alpenschutz', label: 'Alpenschutz', init: 50, min: 0, max: 100 },
              ],
              nodes: [
                {
                  id: 't1',
                  text: 'Der Lkw-Verkehr über die steilen Alpenautobahnen stößt an seine Grenzen; Lärm und Abgase belasten die engen Hochgebirgstäler stark. Welche Grundstrategie empfiehlst du?',
                  choices: [
                    {
                      text: 'Güter massiv auf die flachen Eisenbahn-Basistunnel (Gotthard/Brenner) verlagern und leistungsfähige Zulaufstrecken in Deutschland und Italien ausbauen.',
                      next: 't2',
                      score: 2,
                      feedback: 'Geografisch optimal! Flachbahnen sparen enorme Steigungsenergie, schonen enge Alpentäler und erhöhen langfristig die Transportkapazität.',
                      effects: { kapazitaet: 25, alpenschutz: 25 },
                    },
                    {
                      text: 'Auf den Bahnausbau verzichten und einfach eine sechsspurige Autobahn quer über die 2.100 m hohen Passstraßen bauen.',
                      next: 't2',
                      score: 0,
                      feedback: 'Schwierig: Hohe Pässe sind steil, lawinen- und schneegefährdet und zerstören empfindliche Alpentäler.',
                      effects: { kapazitaet: -10, alpenschutz: -30 },
                    },
                  ],
                },
                {
                  id: 't2',
                  text: 'Der neue Basistunnel ist fertig, doch an den Grenzen und in den Zufahrtsregionen stauen sich Güterzüge wegen fehlender Terminals. Wie schließt du das Konzept ab?',
                  choices: [
                    {
                      text: 'Moderne Umschlagterminals (Schiene ↔ Lkw) in der Po-Ebene und am Rhein bauen sowie einheitliche europäische Zugsicherungssysteme einsetzen.',
                      score: 2,
                      feedback: 'Perfekt vernetzt! Erst durchgängige Zulaufstrecken und Umschlagknoten machen einen Basistunnel zur echten Nord-Süd-Lebensader.',
                      effects: { kapazitaet: 25, alpenschutz: 15 },
                    },
                    {
                      text: 'Jedes Land plant seine Anschlüsse isoliert ohne Abstimmung an der Grenze.',
                      score: 0,
                      feedback: 'Nadelöhr! Ohne grenzüberschreitende Anschlüsse bleibt die Kapazität des Tunnels ungenutzt.',
                      effects: { kapazitaet: -20, alpenschutz: -10 },
                    },
                  ],
                },
              ],
              hints: ['Denke an Flachbahn-Prinzip (Basistunnel) plus grenzüberschreitende Zulaufstrecken!'],
              explain: 'Nachhaltiger Alpenverkehr gelingt durch Verlagerung auf Flachbahn-Basistunnel in Kombination mit durchgängigen Zulaufstrecken und Umschlagterminals.',
            },
            {
              type: 'case',
              facts: 'Ein Logistikunternehmen möchte ein neues europäisches Verteilzentrum aufbauen, das Waren per Seeschiff aus Übersee empfängt und möglichst schnell in die bevölkerungsreichsten Regionen West-, Mittel- und Norditaliens weiterverteilt. Zur Auswahl stehen drei Standorte: (A) Raum Rotterdam / Niederrhein, (B) Zentral-Spanien nahe Madrid und (C) Nordschweden.',
              question: 'Welcher Standort ist wirtschafts- und verkehrsgeografisch am besten geeignet? Begründe deine Entscheidung mithilfe der Konzepte „Blaue Banane“, Hinterland-Anbindung (Fluss/Schiene) und Lage zu den Nachbarregionen — und erkläre kurz, warum die beiden anderen Standorte Nachteile haben.',
              rubric: [
                { criterion: 'Klare Wahl von Standort A (Rotterdam / Niederrhein) mit Bezug zur Blauen Banane', points: 3 },
                { criterion: 'Konkrete Nennung der multimodalen Anbindung (größter Seehafen Europas, Rhein-Schifffahrt, Schienenkorridor Richtung Schweiz/Gotthard/Po-Ebene)', points: 4 },
                { criterion: 'Schlüssige Abgrenzung der geografischen Nachteile von Madrid (Binnenlage/Meseta, Pyrenäen-Barriere) und Nordschweden (Randlage, geringe Bevölkerungsdichte)', points: 3 },
              ],
              solution:
                'Standort A (Raum Rotterdam / Niederrhein) ist klar überlegen: Er liegt im nördlichen Kern der „Blauen Banane“, dem am dichtesten besiedelten und kaufkräftigsten Verdichtungsraum Europas. Rotterdam ist als größter Seehafen Europas direkt für die größten Containerschiffe aus Übersee erreichbar und bietet über das Rhein-Maas-Delta eine einzigartige multimodale Hinterland-Anbindung: Binnenschiffe bedienen Rhein-Ruhr, Rhein-Main und Basel (und über den Main-Donau-Kanal sogar Südosteuropa), während dichte Autobahn- und Eisenbahnkorridore durch den Gotthard-Basistunnel direkt bis Mailand in Norditalien führen. Standort B (Madrid) liegt dagegen im Binnenland auf der Meseta ohne direkten Seehafen und ist durch die Pyrenäen vom übrigen Festland getrennt. Standort C (Nordschweden) befindet sich in dünn besiedelter, subpolarer Randlage weit abseits der mitteleuropäischen Absatzmärkte.',
              hints: [
                'Prüfe Seehafenzugang, Binnenwasserstraßen (Rhein) und natürliche Barrieren (Pyrenäen, Randlage).',
                'Verknüpfe den Standort direkt mit der Achse der Blauen Banane!',
              ],
            },
          ],
        }),
      },
    ],
    test: makeSet('sgeo-st4-test', now, {
      kind: 'general',
      topic: 'Stufentest 4: Klima, Naturgefahren & Wirtschaftsgeografie Europas',
      intro: 'Prüfe dein Abschlusswissen zu Klimazonen und Golfstrom, Vulkanismus/Erdbeben und Gletscherschmelze sowie Metropolregionen, Verkehrskorridoren und Europa im Weltvergleich.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes Konzept dem richtigen geografischen Themenfeld aus Stufe 4 zu.',
          groups: ['Klima & Golfstrom', 'Tektonik, Vulkane & Gletscher', 'Wirtschafts- & Verkehrsgeografie'],
          items: [
            { text: 'Nordatlantikstrom, Westwinde & Kontinentalitätsgradient', group: 0 },
            { text: 'Azorenhoch, Winterregenklima & Luv/Lee (Föhn)', group: 0 },
            { text: 'Mittelatlantischer Rücken (Island) & Geothermie', group: 1 },
            { text: 'Subduktion (Ätna/Vesuv) & auftauender Alpen-Permafrost', group: 1 },
            { text: 'Blaue Banane (London → Mailand) & Polyzentrismus', group: 2 },
            { text: 'Seehafen Rotterdam & Gotthard-Basistunnel (57 km)', group: 2 },
          ],
          hints: ['Ordne sauber nach Klimageografie, Endogene/Exogene Prozesse und Raum-/Verkehrsstruktur.'],
        },
        {
          type: 'order',
          prompt: 'Ordne diese vier Kontinente nach ihrer **Landfläche** — beginne mit dem **größten** Kontinent.',
          items: [
            'Asien (~44,6 Mio. km²)',
            'Afrika (~30,3 Mio. km²)',
            'Europa (~10,5 Mio. km²)',
            'Australien / Ozeanien (~8,5 Mio. km²)',
          ],
          hints: ['Europa ist der zweitkleinste Kontinent der Erde — nur Australien/Ozeanien ist kleiner!'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die vier Schlüsselbegriffe aus Stufe 4.',
          text: 'Die bogenförmige Kernachse Europas von London über Benelux und den Rhein bis Mailand nennt man {{1}}. Während Frankreich durch die Dominanz von Paris zentralistisch geprägt ist, weist Deutschland eine {{2}} Raumstruktur mit mehreren starken Metropolregionen auf. In Island entstehen Vulkanismus und Geothermie an einer {{3}} Plattengrenze, am Ätna dagegen durch {{4}}.',
          gaps: [['Blaue Banane', 'Blauen Banane'], ['polyzentrische'], ['divergierenden', 'divergierende'], ['Subduktion', 'Konvergenz']],
          distractors: ['ozeanische', 'Kontinentalität'],
          hints: ['Bekannte bogenförmige Verdichtungsachse; Gegenbegriff zu zentralistisch; Auseinanderdriften; Abtauchen einer Platte.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über Klima, Naturgefahren und Raumstruktur Europas sind sachlich richtig?',
          options: [
            'Der Golfstrom (Nordatlantikstrom) hält selbst nordnorwegische Häfen im Winter eisfrei',
            'Der Ätna auf Sizilien ist der höchste aktive Vulkan Europas',
            'Das Auftauen des alpinen Permafrosts erhöht das Risiko für Steinschläge und Bergstürze',
            'Europa ist flächenmäßig größer als Afrika und Südamerika',
          ],
          correct: [0, 1, 2],
          hints: ['Wie groß ist Europa (~10,5 Mio. km²) im Vergleich zu Afrika (~30,3 Mio. km²)?'],
        },
        {
          type: 'spotError',
          prompt: 'Entlarve den geografischen Fehler in dieser Abschluss-Zusammenfassung zu Europa.',
          steps: [
            'Im mediterranen Klima fallen die meisten Niederschläge im milden Winter, während die Sommer heiß und trocken sind.',
            'Rotterdam ist dank seiner Lage an der Rhein-Maas-Mündung der größte Seehafen Europas.',
            'Island und Italien verdanken ihren Vulkanismus derselben Subduktionszone, an der die Afrikanische Platte unter Nordeuropa abtaucht.',
          ],
          errorIndex: 2,
          fixes: [
            'Island liegt auf einer **divergierenden** Plattengrenze (Mittelatlantischer Rücken: Eurasien ↔ Nordamerika), Italien dagegen an der **konvergierenden** Subduktionszone (Afrika → Eurasien)!',
            'Im Mittelmeerraum regnet es ausschließlich im Juli.',
            'Rotterdam liegt am Schwarzen Meer.',
          ],
          correctFix: 0,
          hints: ['Vergleiche die Art der Plattengrenze auf Island mit der im Mittelmeer!'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt: Ganzheitliches Raumprofil einer europäischen Region',
      brief: 'Wähle eine prägende europäische Region (z. B. **Schweizer Alpen & Mittelland**, **Norditalien/Po-Ebene & Sizilien**, **Island**, **Niederlande/Rhein-Delta** oder **Skandinavien**) und erstelle ein vollständiges geografisches Raumprofil (ca. 16–20 Sätze), das alle vier Stufen dieses Kurses verbindet.',
      steps: [
        'Lage & politische Gliederung: Verorte die Region exakt (Staat, Hauptstadt, Nachbarn, angrenzende Meere oder Meerengen).',
        'Relief & Gewässer: Beschreibe die prägenden Großlandschaften, Gebirgstypen (jung vs. alt) sowie wichtige Flüsse und deren Mündungsform.',
        'Klima & Naturgefahren: Ordne die Region ihrer Klimazone zu (inkl. Golfstrom/Kontinentalität/Höhenstufen) und benenne ein konkretes Naturrisiko (z. B. Vulkanismus, Erdbeben, Gletscherschmelze, Hochwasser/Sturmflut).',
        'Wirtschafts- & Verkehrsgeografie: Erkläre Siedlungsstruktur (zentralistisch vs. polyzentrisch), Einbindung in Achsen wie die Blaue Banane oder wichtige Verkehrskorridore (Häfen, Tunnel, Wasserstraßen).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Präzise räumliche und politische Einordnung (Lage, Nachbarn, Meere/Städte)', points: 2 },
        { criterion: 'Fundierte physisch-geografische Analyse von Relief, Gebirgstyp und Gewässernetz', points: 3 },
        { criterion: 'Treffende Klima-Zuordnung und konkrete Erklärung der regionalen Naturgefahren', points: 3 },
        { criterion: 'Stimmige wirtschafts- und verkehrsgeografische Bewertung (Raumstruktur & Korridore)', points: 2 },
      ],
      solution:
        'Beispielraum Schweiz (Mittelland & Alpen): Die Schweiz (Bundesstadt Bern, 26 Kantone, vier Landessprachen) ist ein zentralalpiner Binnenstaat im Herzen Europas zwischen Deutschland, Frankreich, Italien, Österreich und Liechtenstein. Physisch-geografisch gliedert sie sich von Nordwest nach Südost in den Kalk-Jura (~10 %), das hügelige, dicht besiedelte Mittelland (~30 %, rund zwei Drittel der Bevölkerung) und das junge Faltengebirge der Alpen (~60 %, höchster Gipfel Dufourspitze 4.634 m). Als „Wasserschloss Europas“ entspringen am Gotthardmassiv Rhein (Nordsee), Rhone (Mittelmeer) sowie Zuflüsse zum Po (Adria), während die Aare durch Bern fließt. Klimatisch treffen gemäßigt-ozeanische Einflüsse im Mittelland auf ausgeprägtes Hochgebirgsklima mit allen fünf Höhenstufen (kollin bis nival) sowie Luv-Steigungsregen und Föhn im Lee. Durch die überdurchschnittliche Erwärmung der Alpen zählen der rasche Rückzug großer Gletscher wie des Großen Aletschgletschers, auftauender Permafrost (erhöhte Steinschlag- und Bergsturzgefahr) und künftig geringere sommerliche Schmelzwassermengen zu den größten Naturrisiken. Wirtschafts- und verkehrsgeografisch ist die Schweiz klar polyzentrisch aufgebaut (Zürich, Genf, Basel, Bern) und bildet das alpine Kernstück der „Blauen Banane“: Mit dem 57 km langen Gotthard-Basistunnel (NEAT) verbindet sie als flache Eisenbahn-Lebensader die Rheinschiene und Nordseehäfen direkt mit Mailand und der norditalienischen Po-Ebene.',
    },
  };

  return {
    id: 'starter-geo-europe',
    starterVersion: STARTER_VERSION,
    topic: 'Geografie Europas & des DACH-Raums',
    title: 'Geografie Europas & des DACH-Raums',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 3,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Weltgeografie, Geschichte & Geopolitik', why: 'Den Blick von Europa auf alle Kontinente, globale Handelsrouten und Weltregionen erweitern' },
      { title: 'Klima, Wetter & Erdsystem', why: 'Atmosphärische Zirkulation, Ozeanströmungen und Klimawandel vertieft verstehen' },
    ],
    plan: {
      approach:
        'In 4 reinen Geografie-Stufen mit 12 interaktiven Lektionen beherrschst du alle 16 deutschen Bundesländer, DACH-Großlandschaften, Schweiz & Österreich, sämtliche Regionen und Hauptstädte Europas, große Flüsse, Gebirge, Meere, Klimazonen, Vulkanismus/Gletscher sowie die Blaue Banane — komplett offline mit interaktivem DACH- & Europa-Atlas.',
      duration: 'ca. 3–4 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
