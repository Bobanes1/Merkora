import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

// =====================================================================
// Antike: Griechenland & das Römische Reich
// =====================================================================
export function buildHistoryAntiquitySkill(now: number): Skill {
  // -------------------------------------------------------------------
  // STUFE 1: Das antike Griechenland — Polis, Demokratie & Sparta
  // -------------------------------------------------------------------
  const s1: Stage = {
    id: 'sant-st1',
    name: 'Stufe 1: Das antike Griechenland — Polis, Demokratie & Sparta',
    goal: 'Die Welt der griechischen Stadtstaaten (Poleis), die Erfindung und Grenzen der Attischen Demokratie im Kontrast zu Sparta sowie die Perserkriege und den Peloponnesischen Krieg sicher durchdringen.',
    sheet: `# Antike Stufe 1 – Spickzettel: Das antike Griechenland

- **Welt der Polis:** Kein Einheitsstaat, sondern über **1.000 eigenständige Stadtstaaten (Poleis)** — geprägt von Gebirgen, über 3.000 Inseln und dem Meer als Verkehrsweg. Aufbau: befestigte Oberstadt (**Akropolis**), Markt- & Versammlungsplatz (**Agora**) und ländliches Umland (**Chora**).
- **Große Kolonisation (ca. 750–550 v. Chr.):** Landknappheit & Handel führen zur Gründung eigenständiger Tochterstädte (**Apoikien**) rund ums Mittelmeer und Schwarze Meer (z. B. Syrakus, Neapel/*Magna Graecia*, Massalia/Marseille, Byzantion).
- **Panhellenismus (was einte):** Griechische Sprache & Vokalalphabet (von Phöniziern adaptiert), Homers Epen (*Ilias*, *Odyssee*), Götterwelt, Orakel von Delphi und die **Olympischen Spiele ab 776 v. Chr.** (alle 4 Jahre mit Gottesfrieden *Ekecheiria*).
- **Attische Demokratie:** **Solon** (594 v. Chr.: Ende der Schuldknechtschaft) → **Kleisthenes** (508/507 v. Chr.: Phylenreform) → **Perikles** (5. Jh.: **Diäten**/Tagegelder). Organe: Volksversammlung (**Ekklesia**), Rat der 500 (**Bule**, per **Losverfahren**), Volksgericht (**Heliaia**), gewählte **Strategen**, Schutzinstrument **Scherbengericht (Ostrakismos)**. **Ausschluss:** Frauen, Metöken (Fremde) & Sklaven (nur ~10–15 % Vollbürger!).
- **Sparta:** Oligarchischer Militärstaat mit **Doppelkönigtum**, Ältestenrat (**Gerusia**), 5 **Ephoren**, harter Kriegererziehung (**Agoge**) ab 7 Jahren und rechtlosen Staatsbauern (**Heloten**).
- **Perserkriege:** Ionischer Aufstand (499) → **Marathon (490 v. Chr.)** → **Thermopylen & Salamis (480 v. Chr.)** → **Plataiai (479 v. Chr.)**.
- **Peloponnesischer Krieg (431–404 v. Chr.):** Seemacht Athen (**Attischer Seebund**) vs. Landmacht Sparta (**Peloponnesischer Bund**); endet mit Athens Niederlage und dauerhafter Schwächung der Polis-Welt.`,
    lessons: [
      {
        id: 'sant-l1',
        title: 'Welt der Polis — Warum Griechenland aus Stadtstaaten bestand',
        goal: 'Verstehen, wie Gebirge und Meer die Polis-Welt formten, warum Griechen das Mittelmeer kolonisierten und was die zerstrittenen Städte dennoch einte.',
        set: makeSet('sant-l1-set', now, {
          kind: 'general',
          topic: 'Welt der Polis: Geografie, Kolonisation & Olympische Spiele',
          intro: 'Im antiken Griechenland gab es keinen König über alle Griechen und keine gemeinsame Hauptstadt — stattdessen hunderte stolze Stadtstaaten, die sich wie eifersüchtige Nachbarn belauerten und doch dieselbe Kultur teilten.',
          style: 'discovery',
          format: 'workshop',
          glossary: [
            { term: 'Polis', def: 'Eigenständiger griechischer Stadtstaat aus Kernstadt und ländlichem Umland (Plural: Poleis).' },
            { term: 'Agora', def: 'Zentraler Markt-, Gerichts- und Versammlungsplatz im Herzen der Polis.' },
            { term: 'Akropolis', def: 'Befestigte Oberstadt auf einem Hügel — Schutzburg und Standort der Haupttempel.' },
            { term: 'Apoikia', def: 'Griechische Tochterstadt („Auswanderung“) im Mittelmeer- oder Schwarzmeerraum.' },
          ],
          hook: {
            title: 'Erst schätzen: Wie viele Stadtstaaten waren „Griechenland“?',
            text: 'Wenn wir heute „das antike Griechenland“ sagen, meinen wir kein geschlossenes Land wie das heutige Griechenland, sondern ein riesiges Netzwerk eigenständiger **Poleis** (Stadtstaaten) mit eigenen Gesetzen, Münzen und Kalendern — verteilt von Spanien bis ans Schwarze Meer. Wie viele Poleis gab es in der klassischen Antike ungefähr?',
            analogy: 'Stell dir vor, fast jedes größere Tal und jede größere Insel wäre ein eigener souveräner Mikrostaat mit eigenem Pass und eigener Armee.',
            check: {
              type: 'estimate',
              q: 'Geschätzte Anzahl eigenständiger griechischer Poleis im Mittelmeer- und Schwarzmeerraum:',
              min: 50,
              max: 2000,
              step: 50,
              unit: 'Poleis',
              answer: 1000,
              tolerance: 250,
              why: 'Historiker zählen über **1.000 griechische Poleis** — von winzigen Inselgemeinden mit wenigen hundert Bürgern bis zu Metropolen wie Athen, Korinth oder Syrakus.',
            },
          },
          bites: [
            {
              title: 'Berge trennen, das Meer verbindet: Geburt der Polis',
              text: 'Ein Blick auf die Landkarte erklärt das Geheimnis der griechischen Geschichte: Etwa 80 % des griechischen Festlands bestehen aus schroffen Gebirgen, dazu kommen über 3.000 Inseln in der Ägäis. Überlandreisen waren mühsam — ein Schiff hingegen verband Küsten in wenigen Stunden. Darum bildete sich kein zentrales Großreich, sondern die **Polis** als überschaubarer Stadtstaat. Jede typische Polis bestand aus drei Teilen: der erhöhten, befestigten **Akropolis** (Fluchtburg und Tempelberg), der **Agora** (Markt- und politischer Versammlungsplatz) und der **Chora** (das fruchtbare Umland mit Bauernhöfen für die Versorgung).',
              analogy: 'Platon verglich die Griechen spöttisch mit „Fröschen um einen Teich“ — weil ihre Städte fast alle dicht am Rand des Mittelmeers saßen.',
              takeaway: 'Zerklüftete Gebirge verhinderten einen Einheitsstaat; die Polis vereinte Akropolis, Agora und Chora zu einer autonomen Gemeinschaft.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Die gebirgige Geografie Griechenlands begünstigte die Entstehung eines früh geeinten zentralen Großreiches mit einer einzigen Hauptstadt.',
                answer: false,
                why: 'Genau das Gegenteil: Berge trennten Täler und Siedlungen voneinander, sodass über tausend autonome **Poleis** entstanden.',
              },
            },
            {
              title: 'Die Große Kolonisation (ca. 750–550 v. Chr.)',
              text: 'Zwischen dem 8. und 6. Jahrhundert v. Chr. wurde es in den kargen Tälern Griechenlands eng: Die Bevölkerung wuchs, fruchtbares Ackerland reichte nicht mehr aus, und politische Machtkämpfe trieben ganze Gruppen in die Fremde. Ausgesandte Schiffsexpeditionen gründeten rund um das Mittelmeer und das Schwarze Meer hunderte neue Städte (**Apoikien**) — besonders dicht in Süditalien und Sizilien (darum später **Magna Graecia** / „Großgriechenland“ genannt, z. B. **Syrakus** und **Neapel**), aber auch **Massalia** (heute Marseille) in Südfrankreich und **Byzantion** am Bosporus. Wichtig: Eine Apoikia war kein abhängiges Kolonialgebiet der Moderne, sondern von Beginn an eine politisch **eigenständige Polis**!',
              pitfall: 'Verwechsle antike griechische Kolonien (*Apoikien*) nicht mit modernen Kolonialreichen des 19. Jahrhunderts: Eine Apoikia regierte sich sofort selbst und war nur religiös-kulturell mit ihrer Mutterstadt verbunden.',
              takeaway: 'Landnot und Handel verbreiteten die griechische Polis-Kultur zwischen 750 und 550 v. Chr. von Marseille bis ans Schwarze Meer.',
              check: {
                type: 'choice',
                q: 'Was unterschied eine griechische Tochterstadt (Apoikia) grundlegend von einer Kolonie des 19. Jahrhunderts?',
                options: [
                  'Sie war von Anfang an eine politisch eigenständige Polis mit eigenen Gesetzen',
                  'Sie durfte ausschließlich im Landesinneren weit entfernt vom Meer liegen',
                  'Sie wurde direkt von einem gemeinsamen griechischen Kaiser verwaltet',
                ],
                correct: 0,
                why: 'Eine **Apoikia** war ein autonomer neuer Stadtstaat — verbunden mit der Mutterstadt durch Sprache, Kulte und Handel, aber nicht politisch unterworfen.',
              },
            },
            {
              title: 'Was alle Griechen einte: Sprache, Homer & Olympia (776 v. Chr.)',
              text: 'Obwohl Athen, Sparta, Korinth und Theben einander oft bekämpften, empfanden sie sich als **Hellenen** — im Gegensatz zu Nichtgriechen. Vier starke Bande schufen diesen **Panhellenismus**: Erstens die gemeinsame griechische Sprache samt dem von den Phöniziern übernommenen und genial um **Vokale** erweiterten Alphabet; zweitens gemeinsame Mythen, Götter (Zeus, Athene, Apollon) und Homers Epen (*Ilias* und *Odyssee*); drittens überregionale Heiligtümer wie das **Orakel von Delphi**; und viertens die **Olympischen Spiele**, die traditionell ab **776 v. Chr.** alle vier Jahre zu Ehren des Zeus stattfanden — geschützt durch den heiligen Gottesfrieden (**Ekecheiria**), der Pilgern und Athleten sichere Anreise garantierte.',
              analogy: 'Man kann sich die Poleis wie eine zerstrittene Großfamilie vorstellen: Im Alltag streitet man um Zäune, aber alle vier Jahre legt man in Olympia gemeinsam die Waffen nieder.',
              takeaway: 'Sprache, Vokalalphabet, gemeinsame Götter/Epen und die Olympischen Spiele (ab 776 v. Chr.) bildeten die kulturelle Klammer der Hellenen.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Funktion hatte der heilige Gottesfrieden (Ekecheiria) während der antiken Olympischen Spiele?',
                options: [
                  'Er sicherte Athleten und Zuschauern aus zerstrittenen Poleis freies Geleit zu den Spielen',
                  'Er schaffte alle Stadtstaaten ab und vereinigte Griechenland dauerhaft',
                  'Er verbot den Handel mit Olivenöl und Wein im gesamten Mittelmeer',
                ],
                correct: 0,
                why: 'Die **Ekecheiria** ruhte Kämpfe im Umfeld des Heiligtums und garantierte Pilgern und Sportlern sichere Durchreise nach Olympia.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Bausteine einer klassischen griechischen Polis — Stadt, Burg, Markt und Land als Einheit.',
              diagram: {
                type: 'concept',
                title: 'Aufbau einer griechischen Polis',
                center: 'Polis (Stadtstaat)',
                branches: [
                  'Akropolis (Oberstadt & Tempel)',
                  'Agora (Markt & Volksversammlung)',
                  'Chora (Ackerland & Dörfer)',
                  'Stadtmauer & Hafen (Handel)',
                  'Bürgerschaft (eigene Gesetze)',
                ],
              },
            },
            {
              caption: 'Zersplitterung vs. Zusammenhalt: Warum Griechenland politisch geteilt, aber kulturell vereint war.',
              diagram: {
                type: 'compare',
                title: 'Was die Poleis trennte vs. was sie einte',
                columns: [
                  {
                    title: 'Politisch getrennt',
                    items: [
                      'Über 1.000 eigenständige Stadtstaaten',
                      'Eigene Verfassungen, Münzen & Kalender',
                      'Häufige Grenz- und Handelskriege',
                      'Stolze lokale Identität („Athener“, „Spartaner“)',
                    ],
                  },
                  {
                    title: 'Kulturell vereint (Panhellenismus)',
                    items: [
                      'Gemeinsame Sprache & Vokalalphabet',
                      'Homers Epen (Ilias & Odyssee)',
                      'Götterwelt & Orakel von Delphi',
                      'Olympische Spiele (ab 776 v. Chr.) & Ekecheiria',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum gründeten Griechen aus Korinth oder Phokaia lieber Städte im fernen Sizilien (Syrakus) und Südfrankreich (Massalia) statt 150 Kilometer landeinwärts auf dem Balkan?',
            steps: [
              'Landtransport über steile Gebirgspässe mit Ochsenkarren war extrem langsam, teuer und riskant.',
              'Frachtschiffe über das Mittelmeer transportierten Getreide, Wein, Olivenöl und Keramik um ein Vielfaches günstiger und schneller.',
              'An geschützten Küstenbuchten Süditaliens und Südfrankreichs fanden die Siedler fruchtbares Ackerland (Chora), natürliche Häfen und lukrativen Handel mit Nachbarvölkern.',
            ],
            answer: 'Im Mittelmeerraum war das Meer keine Barriere, sondern die **Datenautobahn der Antike** — Küstenstädte lagen verkehrstechnisch näher beieinander als Bergdörfer im Hinterland.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'GR,IT,FR,TR,CY,MK',
              ask: 'Lokalisiere im Europa-Atlas das griechische Kernland (GR) sowie zentrale Räume der griechischen Welt und Kolonisation: Süditalien/Magna Graecia (IT), Südfrankreich/Massalia (FR), Kleinasien/Ionien (TR), Zypern (CY) und Makedonien (MK).',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jedes Merkmal dem richtigen Bereich der griechischen Polis-Welt zu.',
              groups: ['Räume einer Polis', 'Kolonisation (Apoikien)', 'Panhellenische Einheit'],
              items: [
                { text: 'Akropolis (befestigte Oberstadt mit Tempeln)', group: 0 },
                { text: 'Agora (Markt- und politischer Versammlungsplatz)', group: 0 },
                { text: 'Syrakus & Neapel in Süditalien (Magna Graecia)', group: 1 },
                { text: 'Massalia (heute Marseille) als eigenständige Tochterstadt', group: 1 },
                { text: 'Olympische Spiele ab 776 v. Chr. mit Gottesfrieden', group: 2 },
                { text: 'Homers Epen & das griechische Vokalalphabet', group: 2 },
              ],
              hints: ['Unterscheide zwischen dem Stadtbau selbst, der Ausbreitung übers Meer und den kulturellen Gemeinsamkeiten.'],
              explain: 'Die Polis bestand aus Akropolis, Agora und Chora; Apoikien verbreiteten sie ums Mittelmeer; Sprache, Götter und Olympia stifteten gemeinsame Identität.',
            },
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die typischen Schritte einer **griechischen Koloniegründung (Apoikia)** in die historisch übliche Reihenfolge.',
              items: [
                'Landknappheit oder politische Spannungen entstehen in der Mutterstadt',
                'Das Orakel von Delphi wird um Rat und göttlichen Segen befragt',
                'Ein Anführer (Oikistes) sticht mit Siedlern und heiligem Herdfeuer in See',
                'An einer geschützten Küstenbucht werden Hafen, Agora und Ackerlose verteilt',
                'Die neue Apoikia regiert sich fortan als eigenständige Polis selbst',
              ],
              hints: ['Erst der Anlass daheim, dann religiöse Absicherung, Überfahrt, Stadtgründung und Selbstverwaltung.'],
              explain: 'Eine Koloniegründung folgte festen religiösen und praktischen Ritualen — und mündete in eine autonome neue Polis.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zur Welt der griechischen Polis.',
              text: 'Das Herz jeder Polis für Handel und Politik war die {{1}}, während die erhöht liegende {{2}} als Schutzburg und Tempelbezirk diente. Ab dem Jahr {{3}} v. Chr. trafen sich Griechen alle vier Jahre zu den Olympischen Spielen.',
              gaps: [['Agora'], ['Akropolis'], ['776']],
              distractors: ['Chora', '509'],
              hints: ['Marktplatz; Oberstadt; traditionelles Gründungsjahr der Olympischen Spiele.'],
              explain: 'Agora (Markt/Politik), Akropolis (Oberstadt/Tempel) und 776 v. Chr. (Beginn der Olympiadenrechnung).',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Kurztext über das antike Griechenland hat sich ein historischer Fehler eingeschlichen. Finde ihn!',
              steps: [
                'Gebirge und Inseln führten dazu, dass im antiken Griechenland über 1.000 eigenständige Poleis entstanden.',
                'Die Griechen übernahmen das Alphabet der Phönizier und ergänzten es um Zeichen für Vokale.',
                'Alle griechischen Kolonien im Mittelmeer unterstanden streng dem Zentralkönig in Athen und zahlten ihm Steuern.',
              ],
              errorIndex: 2,
              fixes: [
                'Es gab keinen griechischen Zentralkönig — griechische Tochterstädte (**Apoikien**) waren politisch **eigenständige Poleis**!',
                'Die Phönizier haben das Alphabet von den Spartanern übernommen.',
                'Im antiken Griechenland gab es nur eine einzige Polis namens Olympia.',
              ],
              correctFix: 0,
              hints: ['Gab es einen gemeinsamen König über alle Griechen, und waren Apoikien abhängig?'],
              explain: 'Griechische Apoikien waren autonome Stadtstaaten; ein gesamtgriechisches Königtum gab es in der klassischen Polis-Welt nicht.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über die griechische Polis-Welt und Kolonisation stimmen?',
              options: [
                'Das Meer war für die Griechen der schnellste und wichtigste Verkehrs- und Handelsweg',
                'Süditalien und Sizilien wurden wegen der vielen griechischen Städte als „Magna Graecia“ bezeichnet',
                'Die Chora bezeichnet das landwirtschaftliche Umland, das die Kernstadt mit Nahrung versorgte',
                'Die Olympischen Spiele fanden jedes Jahr statt und waren ausschließlich für Athener Bürger geöffnet',
              ],
              correct: [0, 1, 2],
              hints: ['In welchem Rhythmus fanden die Olympischen Spiele statt, und wer durfte teilnehmen?'],
              explain: 'Olympia fand alle **vier Jahre** statt und stand freien männlichen Griechen aus **allen** Poleis offen.',
            },
          ],
        }),
      },
      {
        id: 'sant-l2',
        title: 'Athen vs. Sparta: Die Erfindung der Attischen Demokratie',
        goal: 'Aufbau, Reformen, Losverfahren und Scherbengericht der Attischen Demokratie verstehen, ihre Ausschlüsse kritisch bewerten und sie klar gegen den Militärstaat Sparta abgrenzen.',
        set: makeSet('sant-l2-set', now, {
          kind: 'general',
          topic: 'Athen vs. Sparta: Attische Demokratie, Ausschlüsse & spartanischer Militärstaat',
          intro: 'Im 5. Jahrhundert v. Chr. prallten in Griechenland zwei völlig gegensätzliche Gesellschaftsexperimente aufeinander: das debattierfreudige, demokratische Athen und das eisenharte, militärische Sparta.',
          style: 'classic',
          format: 'deepdive',
          glossary: [
            { term: 'Ekklesia', def: 'Volksversammlung aller stimmberechtigten athenischen Vollbürger auf der Pnyx.' },
            { term: 'Bule', def: 'Rat der 500 in Athen — per Losverfahren besetzt, bereitete Anträge für die Ekklesia vor.' },
            { term: 'Ostrakismos', def: 'Scherbengericht: Abstimmung auf Tonscherben zur 10-jährigen Verbannung eines zu mächtigen Politikers.' },
            { term: 'Heloten', def: 'Rechtlose, an den Boden gebundene Staatssklaven in Sparta, die die Landwirtschaft trugen.' },
          ],
          bites: [
            {
              title: 'Vom Adelsregiment zur Volksherrschaft: Solon, Kleisthenes & Perikles',
              text: 'Die **Demokratie** (*demos* = Volk, *kratos* = Herrschaft) entstand in Athen nicht über Nacht, sondern in harten Reformschritten gegen die Macht der Adelsfamilien. **594 v. Chr.** schaffte **Solon** die Schuldknechtschaft ab und schuf eine erste Beteiligung nach Einkommensklassen. Den entscheidenden Durchbruch brachte **Kleisthenes 508/507 v. Chr.**: Er mischte die Bürgerschaft in zehn neue künstliche Wahlbezirke (**Phylen**), um alte Adelsclans aufzubrechen, und schuf den **Rat der 500 (Bule)**. Im 5. Jahrhundert baute **Perikles** das System aus: Mit **Diäten** (Tagegeldern für Ratsherren und Geschworene) konnten endlich auch ärmere Handwerker und Bauern politische Ämter wahrnehmen, ohne zu verhungern.',
              analogy: 'Ohne Diäten wäre Demokratie wie ein kostenloses Konzert, zu dem nur Menschen kommen können, die sich einen unbezahlten Urlaubstag leisten können.',
              takeaway: 'Solon (594), Kleisthenes (508/507) und Perikles (Diäten) öffneten die Politik schrittweise vom Geburtsadel für alle männlichen Vollbürger.',
              check: {
                type: 'choice',
                q: 'Warum waren die von Perikles eingeführten Diäten (Tagegelder) entscheidend für die Attische Demokratie?',
                options: [
                  'Sie ermöglichten auch ärmeren Bürgern ohne Vermögen, Ämter und Richterposten auszuüben',
                  'Sie bezahlten ausländische Söldner für die spartanische Armee',
                  'Sie ersetzten die Volksversammlung durch einen bezahlten König',
                ],
                correct: 0,
                why: 'Die **Diäten** glichen den Verdienstausfall aus — erst dadurch wurde politische Gleichheit für Handwerker, Ruderer und Kleinbauern praktisch lebbar.',
              },
            },
            {
              title: 'Direkte Demokratie: Ekklesia, Losverfahren & Scherbengericht',
              text: 'Anders als heutige repräsentative Demokratien mit Parlamenten war Athen eine **direkte Demokratie**. Alle stimmberechtigten Bürger trafen sich etwa 40-mal im Jahr auf dem Hügel **Pnyx** zur **Volksversammlung (Ekklesia)** und stimmten per Handzeichen über Krieg, Frieden und Gesetze ab. Der **Rat der 500 (Bule)** und das riesige **Volksgericht (Heliaia)** wurden bewusst per **Losverfahren** besetzt — denn die Athener hielten Wahlen für elitär (wer reich und berühmt war, gewann Wahlen; das Los gab jedem Bürger gleiche Chancen!). Nur für militärische Fachposten, die zehn **Strategen**, wurde gewählt. Drohte ein einzelner Politiker zu mächtig zu werden, konnte die Ekklesia per **Scherbengericht (Ostrakismos)** mit mindestens 6.000 Tonscherben jemanden für **10 Jahre** aus der Stadt verbannen — ohne Verlust von Ehre oder Vermögen.',
              pitfall: 'Der Ostrakismos war **keine Kriminalstrafe** für Verbrecher, sondern ein politisches Sicherheitsventil gegen mögliche Tyrannen!',
              takeaway: 'Direkte Abstimmung in der Ekklesia, Losverfahren gegen Korruption und Ostrakismos als Tyrannenschutz prägten das athenische System.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'In der Attischen Demokratie wurden alle politischen Ämter – einschließlich der zehn Militärbefehlshaber (Strategen) – ausnahmslos ausgelost.',
                answer: false,
                why: 'Fast alle Ämter (wie Rat und Gerichte) wurden gelost, aber für militärisches Fachwissen wurden die **zehn Strategen** gezielt **gewählt** (und durften wiedergewählt werden).',
              },
            },
            {
              title: 'Wer ausgeschlossen war — und der krasse Gegenpol Sparta',
              text: 'Trotz aller Bewunderung hatte die Attische Demokratie tiefe Schattenseiten: Stimmrecht besaßen nur **erwachsene männliche Vollbürger** (ab 451 v. Chr. mit athenischem Vater *und* athenischer Mutter). **Frauen**, ansässige Fremde (**Metöken**) und zehntausende **Sklaven** blieben politisch komplett ausgeschlossen — über 85 % der Bewohner Attikas durften nicht abstimmen! Ganz anders organisierte sich **Sparta** auf dem Peloponnes: ein strenger **Militärstaat** mit **Doppelkönigtum**, Ältestenrat (**Gerusia**) und fünf mächtigen Aufsehern (**Ephoren**). Jungen wurden ab dem 7. Lebensjahr in der harten **Agoge** zu Elitekriegern gedrillt; den Ackerbau leisteten rechtlose unterworfene Bauern (**Heloten**), die zahlenmäßig weit überlegen waren — weshalb Sparta ständig einen Helotenaufstand fürchtete und alles dem Militär unterordnete.',
              contrast: {
                myth: '„In der Attischen Demokratie durften alle Einwohner Athens frei und gleichberechtigt abstimmen.“',
                reality: 'Nur ca. **10–15 %** der Bevölkerung waren stimmberechtigte männliche Vollbürger — Frauen, Metöken (Fremde) und Sklaven hatten kein Stimmrecht.',
                why: 'Antike Demokratie war ein bahnbrechender Schritt gegen Adelsherrschaft, kannte aber noch keine universellen Menschenrechte.',
              },
              takeaway: 'Athen schloss Frauen, Metöken und Sklaven aus; Sparta formte eine extrem militarisierte Minderheitsherrschaft auf dem Rücken der Heloten.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche drei Bevölkerungsgruppen waren in der Attischen Demokratie vom Stimmrecht in der Ekklesia ausgeschlossen?',
                options: [
                  'Frauen, Metöken (ansässige Fremde) und Sklaven',
                  'Bauern, Handwerker und Ruderer der Flotte',
                  'Redner, Kaufleute und gewählte Strategen',
                ],
                correct: 0,
                why: 'Nur erwachsene männliche Vollbürger durften teilnehmen — **Frauen, Metöken und Sklaven** hatten keinerlei politische Mitbestimmung.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die wichtigsten Institutionen der Attischen Demokratie im 5. Jahrhundert v. Chr.',
              diagram: {
                type: 'hierarchy',
                title: 'Organe der Attischen Demokratie',
                root: 'Ekklesia (Volksversammlung)',
                children: [
                  { label: 'Bule (Rat der 500)', children: ['Per Losverfahren besetzt', 'Bereitet Tagesordnung vor'] },
                  { label: 'Heliaia (Volksgericht)', children: ['6.000 Geschworene per Los', 'Diäten gegen Armut'] },
                  { label: '10 Strategen (Heer)', children: ['Per Wahl nach Fachkompetenz', 'Wiederwahl möglich (z. B. Perikles)'] },
                ],
              },
            },
            {
              caption: 'Zwei Pole der griechischen Welt: Athen und Sparta im direkten Systemvergleich.',
              diagram: {
                type: 'compare',
                title: 'Athen vs. Sparta im 5. Jh. v. Chr.',
                columns: [
                  {
                    title: 'Athen (Demokratie & Seemacht)',
                    items: [
                      'Direkte Demokratie (Ekklesia, Losverfahren)',
                      'Handel, Handwerk & Flotte (Trieren)',
                      'Blüte von Theater, Philosophie & Baukunst',
                      'Frauen politisch rechtlos & meist ans Haus gebunden',
                    ],
                  },
                  {
                    title: 'Sparta (Militärstaat & Landmacht)',
                    items: [
                      'Oligarchie: 2 Könige, Gerusia & 5 Ephoren',
                      'Agoge: Kriegererziehung ab dem 7. Lebensjahr',
                      'Wirtschaft getragen von rechtlosen Heloten',
                      'Spartiatinnen treiben Sport & dürfen Land besitzen',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum vertrauten die Athener beim Besetzen des Rates (Bule) lieber dem Zufall des Losverfahrens als freien Wahlen?',
            steps: [
              'Bei Wahlen gewinnen meist Personen mit viel Geld, berühmtem Familiennamen oder glänzender Rhetorik — das fördert nach griechischer Sicht eine **Oligarchie** (Herrschaft weniger Reicher).',
              'Das **Losverfahren** (*Kleroterion*, eine echte steinerne Losmaschine!) stellte sicher, dass durchschnittliche Bauern und Handwerker regelmäßig im Rat saßen.',
              'Weil Ämter zudem auf **1 Jahr** begrenzt waren und am Ende rechenschaftspflichtig geprüft wurden, konnte niemand dauerhaft eine persönliche Machtbasis aufbauen.',
            ],
            answer: 'Für die Athener war das Los kein Zufallsspiel, sondern das radikalste Werkzeug für echte **politische Gleichheit** (*Isonomia*) und gegen Korruption.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Meilensteine der Attischen Demokratie',
              mode: 'view',
              events: [
                { year: -594, title: 'Reformen des Solon', summary: 'Abschaffung der Schuldknechtschaft und Gliederung nach Einkommensklassen.' },
                { year: -508, title: 'Kleisthenische Reformen', summary: '10 neue Phylen, Rat der 500 (Bule) — Geburtsstunde der Attischen Demokratie.' },
                { year: -487, title: 'Erster belegter Ostrakismos', summary: 'Das Scherbengericht wird erstmals eingesetzt, um übermächtige Politiker zu verbannen.' },
                { year: -461, title: 'Reformen des Ephialtes & Ära des Perikles', summary: 'Entmachtung des Adelsrats (Areopag) und Einführung von Diäten für arme Bürger.' },
                { year: -451, title: 'Bürgerrechtsgesetz des Perikles', summary: 'Vollbürger wird nur noch, wer sowohl einen athenischen Vater als auch eine athenische Mutter hat.' },
              ],
              ask: 'Verfolge auf der Zeitleiste, wie sich die Attische Demokratie schrittweise von Solon über Kleisthenes bis Perikles entwickelte.',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jeden Begriff eindeutig **Athen** oder **Sparta** zu.',
              groups: ['Athen (Attische Demokratie)', 'Sparta (Militärstaat)'],
              items: [
                { text: 'Ekklesia (Volksversammlung auf der Pnyx)', group: 0 },
                { text: 'Agoge (harte staatliche Kriegererziehung ab 7 Jahren)', group: 1 },
                { text: 'Ostrakismos (Scherbengericht für 10 Jahre Verbannung)', group: 0 },
                { text: 'Heloten (unterworfene Staatsbauern ohne Rechte)', group: 1 },
                { text: 'Diäten (Tagegelder für arme Bürger in Rat & Gericht)', group: 0 },
                { text: 'Doppelkönigtum, Gerusia & 5 Ephoren', group: 1 },
              ],
              hints: ['Denke an Volksabstimmung & Los auf der einen Seite, Drill & Doppelkönigtum auf der anderen.'],
              explain: 'Athen setzte auf direkte Bürgerbeteiligung und Losverfahren, Sparta auf strenge militärische Disziplin und oligarchische Kontrolle.',
            },
            makeLabelTask(
              'Beschrifte die fehlenden Schlüsselorgane im Aufbau der Attischen Demokratie.',
              {
                type: 'hierarchy',
                title: 'Organe der Attischen Demokratie',
                root: 'Ekklesia (Volksversammlung)',
                children: [
                  { label: 'Bule (Rat der 500)' },
                  { label: 'Heliaia (Volksgericht)' },
                  { label: '10 Strategen (gewählt)' },
                ],
              },
              [0, 1, 2, 3],
              ['An der Spitze steht die Versammlung aller Vollbürger; darunter Rat (500), Gericht und gewählte Feldherren.'],
              'Ekklesia (Souverän), Bule (Rat der 500), Heliaia (Volksgericht) und die 10 gewählten Strategen bildeten die Kernorgane Athens.',
            ),
            {
              type: 'cloze',
              prompt: 'Vervollständige die Funktionsweise der Attischen Demokratie.',
              text: 'Um die Macht einzelner Adelsfamilien zu brechen, reformierte {{1}} Athen 508/507 v. Chr. Die meisten Ämter wie der Rat der 500 wurden per {{2}} besetzt; gegen drohende Tyrannen schützte das {{3}} (Ostrakismos).',
              gaps: [['Kleisthenes'], ['Losverfahren', 'Los'], ['Scherbengericht']],
              distractors: ['Leonidas', 'Erbmonarchie'],
              hints: ['Reformer von 508/507 v. Chr.; Zufallsprinzip; Abstimmung auf Tonscherben.'],
              explain: 'Kleisthenes, Losverfahren und Scherbengericht sind drei Eckpfeiler der Attischen Demokratie.',
            },
            {
              type: 'spotError',
              prompt: 'Ein Referat vergleicht die Attische Demokratie mit heute. Finde die sachlich falsche Aussage!',
              steps: [
                'Die Attische Demokratie war eine direkte Demokratie ohne Berufsparlament — Vollbürger stimmten persönlich in der Ekklesia ab.',
                'Durch Diäten (Tagegelder) ermöglichte Perikles auch ärmeren Vollbürgern die Mitarbeit in Rat und Gerichten.',
                'Dank des allgemeinen Wahlrechts durften in Athen sowohl Frauen als auch ansässige Fremde (Metöken) in der Ekklesia abstimmen.',
              ],
              errorIndex: 2,
              fixes: [
                'Frauen, Metöken und Sklaven waren vollständig **ausgeschlossen** — nur rund 10–15 % der Bevölkerung (männliche Vollbürger) besaßen Stimmrecht!',
                'In Athen gab es gar keine Volksversammlung, sondern nur zwei Könige.',
                'Perikles schaffte die Diäten ab, um die Armee Spartas zu finanzieren.',
              ],
              correctFix: 0,
              hints: ['Wer genau gehörte in Athen zum stimmberechtigten „Demos“?'],
              explain: 'Die Attische Demokratie war eine exklusive Männer- und Bürgerdemokratie ohne Rechte für Frauen, Metöken und Sklaven.',
            },
            {
              type: 'scenario',
              prompt: 'Athen, 455 v. Chr.: Du bist ein einfacher Handwerker und stimmberechtigter Bürger auf der Pnyx. Zwei heiße Anträge stehen zur Abstimmung!',
              start: 'a1',
              meters: [
                { id: 'teilhabe', label: 'Bürger-Teilhabe', init: 50, min: 0, max: 100 },
                { id: 'stabilitaet', label: 'Stabilität', init: 50, min: 0, max: 100 },
              ],
              nodes: [
                {
                  id: 'a1',
                  text: 'Antrag 1: Sollen Geschworene im Volksgericht (Heliaia) künftig ein kleines Tagegeld (Diäten) erhalten, damit auch Lohnarbeiter und Kleinbauern urteilen können?',
                  choices: [
                    {
                      text: 'Ja — ohne Ausgleich für verlorenen Tageslohn sitzen am Ende doch nur wohlhabende Grundbesitzer im Gericht.',
                      next: 'a2',
                      score: 2,
                      feedback: 'Kluge Entscheidung im Geist des Perikles! Ärmere Bürger können nun wirklich teilhaben, statt nur theoretisch Rechte zu besitzen.',
                      effects: { teilhabe: 25, stabilitaet: 10 },
                    },
                    {
                      text: 'Nein — politische Ämter sollten unbezahlt bleiben, damit nur reiche Männer mit Freizeit richten.',
                      next: 'a2',
                      score: 0,
                      feedback: 'Dadurch gerät das Volksgericht in die Hand einer reichen Minderheit — die demokratische Gleichheit erodiert.',
                      effects: { teilhabe: -25, stabilitaet: -5 },
                    },
                  ],
                },
                {
                  id: 'a2',
                  text: 'Antrag 2: Ein ehrgeiziger General sammelt bewaffnete Anhänger um sich und droht, die Verfassung auszuhebeln. Welches legale Instrument der Polis wendest du an?',
                  choices: [
                    {
                      text: 'Ein reguläres Scherbengericht (Ostrakismos) beantragen: Finden sich 6.000 Stimmen, muss er die Stadt für 10 Jahre verlassen — ohne Blutvergießen.',
                      score: 2,
                      feedback: 'Genau dafür war der Ostrakismos erfunden worden: gewaltfreier Schutz der Republik vor einer neuen Tyrannis.',
                      effects: { teilhabe: 15, stabilitaet: 25 },
                    },
                    {
                      text: 'Das Losverfahren abschaffen und denselben General einfach zum König auf Lebenszeit krönen, damit Ruhe herrscht.',
                      score: 0,
                      feedback: 'Das wäre das sofortige Ende der Attischen Demokratie und Rückkehr zur Tyrannis!',
                      effects: { teilhabe: -30, stabilitaet: -20 },
                    },
                  ],
                },
              ],
              hints: ['Denke an den Sinn von Diäten und die Schutzfunktion des Ostrakismos.'],
              explain: 'Diäten sicherten soziale Teilhabe, während der Ostrakismos die junge Demokratie friedlich gegen Alleinherrscher absicherte.',
            },
          ],
        }),
      },
      {
        id: 'sant-l3',
        title: 'Perserkriege & der Peloponnesische Krieg',
        goal: 'Die dramatische Abwehr des Perserreichs bei Marathon, Thermopylen und Salamis nachvollziehen und erklären, warum Athen und Sparta anschließend im Peloponnesischen Krieg ihre Welt selbst zerstörten.',
        set: makeSet('sant-l3-set', now, {
          kind: 'general',
          topic: 'Perserkriege (Marathon, Thermopylen, Salamis) & Peloponnesischer Krieg',
          intro: 'Erst besiegten die zerstrittenen Griechen gemeinsam die größte Weltmacht ihrer Zeit — das Perserreich. Doch nur ein halbes Jahrhundert später stürzten sich Athen und Sparta in einen mörderischen Bruderkrieg.',
          style: 'classic',
          format: 'story',
          glossary: [
            { term: 'Hoplit', def: 'Schwer bewaffneter griechischer Bürger-Infanterist, der in der geschlossenen Phalanx kämpfte.' },
            { term: 'Triere', def: 'Schnelles, extrem wendiges griechisches Ruderkriegsschiff mit drei Ruderreihen und bronzenem Rammsporn.' },
            { term: 'Attischer Seebund', def: '477 v. Chr. gegründetes Schutzbündnis gegen Persien, das Athen schrittweise zu seinem Machtinstrument ausbaute.' },
          ],
          bites: [
            {
              title: 'David gegen Goliath: Ionischer Aufstand & Marathon (490 v. Chr.)',
              text: 'Um 500 v. Chr. erstreckte sich das **Persische Achämenidenreich** von Indien über Ägypten bis an die Westküste Kleinasiens — wo viele griechische Städte (**Ionien**) lagen. Als diese 499 v. Chr. gegen Persien aufbegehrten (**Ionischer Aufstand**), schickte Athen 20 Schiffe zur Hilfe. Der persische Großkönig **Dareios I.** schwor Rache und entsandte **490 v. Chr.** eine Strafexpedition nach Attika. In der Ebene von **Marathon** (etwa 42 km von Athen entfernt) wagten die zahlenmäßig unterlegenen athenischen **Hopliten** unter **Miltiades** den stürmischen Angriff, umfassten die Perser an beiden Flanken und siegten sensationell! Die spätere Legende vom Boten, der nach Athen lief und „Wir haben gesiegt!“ rief, gab dem heutigen Marathonlauf seinen Namen.',
              analogy: 'Dass eine einzelne Stadt wie Athen die Truppen der persischen Weltmacht zurückwarf, wirkte auf die Antike, als hätte ein Dorfverein den amtierenden Weltmeister geschlagen.',
              takeaway: 'Der Ionische Aufstand (499) provozierte Persien; bei Marathon (490 v. Chr.) bewiesen athenische Hopliten, dass das Weltreich besiegbar war.',
              check: {
                type: 'choice',
                q: 'Was löste die Strafexpedition des Perserkönigs Dareios I. gegen Athen im Jahr 490 v. Chr. unmittelbar aus?',
                options: [
                  'Athens Unterstützung für die aufständischen griechischen Städte in Kleinasien (Ionischer Aufstand)',
                  'Ein Überfall Spartas auf die ägyptischen Pyramiden',
                  'Die Weigerung Athens, an den Olympischen Spielen teilzunehmen',
                ],
                correct: 0,
                why: 'Athen hatte den **Ionischen Aufstand (499 v. Chr.)** unterstützt — Dareios I. wollte Athen dafür bestrafen, scheiterte jedoch bei **Marathon**.',
              },
            },
            {
              title: '480 v. Chr.: Thermopylen, Salamis & die Rettung durch Trieren',
              text: 'Zehn Jahre später kam Dareios’ Sohn **Xerxes I.** mit einem gewaltigen Land- und Seeheer zurück. Nun schlossen sich über 30 griechische Poleis im **Hellenenbund** zusammen. Am schmalen Küstenpass der **Thermopylen (480 v. Chr.)** hielt der spartanische König **Leonidas** mit 300 Spartiaten und tausenden Verbündeten das persische Heer tagelang auf und fiel nach Verrat im Kampf — ein Symbol für Opferbereitschaft. Die Perser zogen weiter und verbrannten das geräumte Athen. Doch der athenische Stratege **Themistokles** hatte vorgesorgt: Er hatte aus neuen Silberfunden eine riesige Flotte aus wendigen **Trieren** gebaut. In der engen Meerenge bei der Insel **Salamis (480 v. Chr.)** lockte er die riesige, schwerfällige persische Flotte in die Falle und rammte sie vernichtend! Ein Jahr später (**479 v. Chr.**) besiegte ein vereintes griechisches Landheer die Perser endgültig bei **Plataiai**.',
              analogy: 'Bei Salamis kämpften wendige Schnellboote in einer engen Hafeneinfahrt gegen schwerfällige Riesentanker — die schiere Größe der persischen Flotte wurde zu ihrem eigenen Verhängnis.',
              takeaway: 'Thermopylen gewann Zeit, Themistokles’ Trieren entschieden Salamis (480 v. Chr.), und Plataiai (479 v. Chr.) beendete die persische Invasion.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Die entscheidende Seeschlacht bei Salamis (480 v. Chr.) gewannen die Griechen, weil sie in der engen Meerenge mit wendigen Trieren die schwerfällige persische Flotte ausmanövrierten.',
                answer: true,
                why: 'Genau das war der taktische Geniestreich des **Themistokles**: In der Enge von Salamis konnte Persien seine numerische Übermacht nicht entfalten.',
              },
            },
            {
              title: 'Vom Sieg zum Bruderkrieg: Der Peloponnesische Krieg (431–404 v. Chr.)',
              text: 'Nach dem Triumph zerbrach die Einigkeit rasch. Athen gründete **477 v. Chr.** den **Attischen Seebund** zum Schutz der Ägäis vor Persien — doch allmählich zwang Athen seine „Verbündeten“ zu Tributzahlungen, verlegte die Bundeskasse auf die Akropolis und baute damit den prachtvollen Parthenon. Das mächtige Sparta blickte voller Misstrauen auf diesen rasanten Aufstieg (der Historiker **Thukydides** beschrieb genau diese Dynamik aus Aufstieg und Angst als Hauptursache — heute bekannt als **Thukydides-Falle**!). **431 v. Chr.** brach der verheerende **Peloponnesische Krieg (431–404 v. Chr.)** aus: Seemacht Athen gegen Landmacht Sparta. Eine tödliche Seuche raffte 429 v. Chr. Perikles und ein Drittel Athens hinweg; eine waghalsige **Sizilienexpedition (415–413)** endete im Desaster. Mit persischem Geld baute Sparta schließlich selbst eine Flotte und zwang Athen **404 v. Chr.** zur Kapitulation — doch alle griechischen Poleis waren danach militärisch und moralisch ausgeblutet.',
              pitfall: 'Im Peloponnesischen Krieg kämpften **nicht** Griechen gegen Perser, sondern **Griechen gegen Griechen** (Athen vs. Sparta) — am Ende finanzierte ausgerechnet Persien die spartanische Siegerflotte!',
              takeaway: 'Athens imperiale Machtpolitik im Attischen Seebund und Spartas Furcht führten 431–404 v. Chr. in einen Bruderkrieg, der das klassische Polis-System erschöpfte.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was erkannte der antike Historiker Thukydides als die tiefere Hauptursache für den Ausbruch des Peloponnesischen Krieges (431 v. Chr.)?',
                options: [
                  'Den rasanten Machtzuwachs Athens im Attischen Seebund und die daraus wachsende Furcht Spartas',
                  'Einen erneuten Großangriff des Perserkönigs Dareios auf die Stadt Sparta',
                  'Die Abschaffung der Olympischen Spiele durch Themistokles',
                ],
                correct: 0,
                why: 'Thukydides unterschied klar zwischen kurzfristigen Anlässen und der tiefen Strukturursache: **Athens Aufstieg und Spartas Angst** (die berühmte „Thukydides-Falle“).',
              },
            },
          ],
          figures: [
            {
              caption: 'Vom Abwehrkampf gegen Persien bis zur Selbstzerstörung der griechischen Polis-Welt.',
              diagram: {
                type: 'timeline',
                title: 'Kriege des 5. Jahrhunderts v. Chr.',
                events: [
                  { when: '499 v. Chr.', label: 'Ionischer Aufstand' },
                  { when: '490 v. Chr.', label: 'Schlacht bei Marathon' },
                  { when: '480 v. Chr.', label: 'Thermopylen & Salamis' },
                  { when: '479 v. Chr.', label: 'Sieg bei Plataiai' },
                  { when: '477 v. Chr.', label: 'Attischer Seebund' },
                  { when: '431 v. Chr.', label: 'Peloponnes. Krieg beginnt' },
                  { when: '404 v. Chr.', label: 'Kapitulation Athens' },
                ],
              },
            },
            {
              caption: 'Wal gegen Elefant: Warum der Peloponnesische Krieg 27 Jahre lang hin und her wogte.',
              diagram: {
                type: 'compare',
                title: 'Peloponnesischer Krieg: Seemacht vs. Landmacht',
                columns: [
                  {
                    title: 'Athen & Attischer Seebund',
                    items: [
                      'Überlegene Kriegsflotte (Trieren)',
                      'Lange Mauern zum Hafen Piräus (Seeversorgung)',
                      'Hohe Finanzkraft durch Tributzahlungen',
                      'Schwäche: Seuche 429 & Sizilien-Desaster 413',
                    ],
                  },
                  {
                    title: 'Sparta & Peloponnesischer Bund',
                    items: [
                      'Unbesiegbares schweres Landheer (Hopliten)',
                      'Jährliche Verwüstung des attischen Ackerlands',
                      'Kein Zugang zur See — anfangs kaum Flotte',
                      'Wende: Flottenbau mit persischem Gold (Sieg 404)',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum dauerte der Peloponnesische Krieg volle 27 Jahre, statt nach einer einzigen großen Feldschlacht entschieden zu sein?',
            steps: [
              'Sparta dominierte zu Lande, konnte aber das von den **Langen Mauern** geschützte Athen nicht aushungern, solange athenische Schiffe Getreide über den Hafen **Piräus** lieferten.',
              'Athen dominierte zur See, vermied aber unter Perikles’ Plan bewusst offene Landschlachten gegen die gefürchteten spartanischen Hopliten.',
              'Erst als Athen seine Flotte bei der Größenwahn-Expedition nach Sizilien verlor und **Persien** Sparta Geld für eine eigene Flotte gab, konnte Sparta Athen 404 v. Chr. von der Seeversorgung abschneiden.',
            ],
            answer: 'Der Konflikt war ein klassischer Kampf zwischen **Landmacht und Seemacht** — erst als eine Seite die Domäne der anderen brach, fiel die Entscheidung.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Perserkriege & Peloponnesischer Krieg (Chronologie-Trainer)',
              mode: 'quiz',
              events: [
                { year: -499, title: 'Ionischer Aufstand', summary: 'Griechische Städte in Kleinasien erheben sich gegen Persien; Athen hilft.' },
                { year: -490, title: 'Schlacht bei Marathon', summary: 'Athenische Hopliten besiegen das Landungsheer von Dareios I.' },
                { year: -480, title: 'Thermopylen & Seeschlacht bei Salamis', summary: 'Leonidas hält den Pass; Themistokles vernichtet Xerxes’ Flotte.' },
                { year: -479, title: 'Schlacht bei Plataiai', summary: 'Endgültiger Landsieg der Griechen über die persische Invasion.' },
                { year: -477, title: 'Gründung des Attischen Seebunds', summary: 'Schutzbündnis unter Athens Führung — später Basis seiner Macht.' },
                { year: -431, title: 'Beginn des Peloponnesischen Krieges', summary: 'Athen und Sparta prallen im großen griechischen Bruderkrieg aufeinander.' },
                { year: -404, title: 'Kapitulation Athens', summary: 'Sparta siegt mit persischem Geld; die Lange Mauer wird geschleift.' },
              ],
              ask: 'Trainiere im Zeitleisten-Labor die genaue Abfolge von 499 bis 404 v. Chr. — wer zuerst kam, erklärt, was danach geschah!',
            },
            {
              type: 'map',
              region: 'europe',
              mode: 'explore',
              focus: 'GR,TR',
              ask: 'Betrachte im Atlas die Ägäis zwischen Griechenland (GR) und Kleinasien/Ionien (TR) — hier lagen die Frontlinien der Perserkriege und des Attischen Seebunds.',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Ordne diese sechs historischen Wendepunkte des 5. Jahrhunderts v. Chr. in die richtige chronologische Reihenfolge.',
              items: [
                'Ionischer Aufstand griechischer Städte in Kleinasien (499 v. Chr.)',
                'Athenischer Landsieg bei Marathon gegen Dareios I. (490 v. Chr.)',
                'Thermopylen und griechischer Seesieg bei Salamis gegen Xerxes I. (480 v. Chr.)',
                'Gründung des Attischen Seebunds unter Athens Führung (477 v. Chr.)',
                'Ausbruch des Peloponnesischen Krieges zwischen Athen und Sparta (431 v. Chr.)',
                'Kapitulation Athens und Ende des Peloponnesischen Krieges (404 v. Chr.)',
              ],
              hints: ['Denke daran: Bei Jahreszahlen v. Chr. sind größere Zahlen älter! Erst Perserkriege, dann Seebund, dann Bruderkrieg.'],
              explain: '499 → 490 → 480 → 477 → 431 → 404 v. Chr.: Aus dem Triumph gegen Persien erwuchs Athens Übermacht — und daraus der Krieg gegen Sparta.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes Ereignis bzw. Stichwort den **Perserkriegen** oder dem **Peloponnesischen Krieg** zu.',
              groups: ['Perserkriege (499–479 v. Chr.)', 'Peloponnesischer Krieg (431–404 v. Chr.)'],
              items: [
                { text: 'Schlacht bei Marathon (490 v. Chr.)', group: 0 },
                { text: 'Leonidas an den Thermopylen & Themistokles bei Salamis', group: 0 },
                { text: 'Machtkampf zwischen Attischem Seebund & Peloponnesischem Bund', group: 1 },
                { text: 'Verheerende Seuche in Athen (429 v. Chr.) & Tod des Perikles', group: 1 },
                { text: 'Gescheiterte athenische Sizilienexpedition (415–413 v. Chr.)', group: 1 },
                { text: 'Abwehr der Großkönige Dareios I. und Xerxes I.', group: 0 },
              ],
              hints: ['Unterscheide klar: gemeinsame Verteidigung gegen Persien vs. Bruderkrieg zwischen Athen und Sparta.'],
              explain: 'In den Perserkriegen verteidigten Griechen gemeinsam ihre Freiheit; im Peloponnesischen Krieg bekämpften sich Athen und Sparta gegenseitig.',
            },
            {
              type: 'connect',
              prompt: 'Verbinde jede historische Persönlichkeit mit der zu ihr passenden Schlüsselrolle im 5. Jahrhundert v. Chr.',
              nodes: [
                { id: 'themistokles', label: 'Themistokles', role: 'Athen' },
                { id: 'leonidas', label: 'Leonidas', role: 'Sparta' },
                { id: 'thukydides', label: 'Thukydides', role: 'Historiker' },
                { id: 'salamis', label: 'Trieren-Sieg bei Salamis (480)' },
                { id: 'thermopylen', label: 'Verteidigung der Thermopylen (480)' },
                { id: 'analyse', label: 'Analyse von Macht & Furcht (Pelop. Krieg)' },
              ],
              edgeKinds: [{ id: 'rolle', label: 'prägte' }],
              expected: [
                { from: 'themistokles', to: 'salamis', kind: 'rolle' },
                { from: 'leonidas', to: 'thermopylen', kind: 'rolle' },
                { from: 'thukydides', to: 'analyse', kind: 'rolle' },
              ],
              hints: ['Wer führte die Flotte, wer die 300 Spartaner, und wer schrieb die nüchterne Kriegsanalyse?'],
              explain: 'Themistokles siegte bei Salamis, Leonidas fiel an den Thermopylen, und Thukydides analysierte den Peloponnesischen Krieg als erster wissenschaftlicher Historiker.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den historischen Fehler in dieser Zusammenfassung des 5. Jahrhunderts v. Chr.',
              steps: [
                '480 v. Chr. zerstörte die griechische Trieren-Flotte unter Themistokles die persische Flotte bei Salamis.',
                '477 v. Chr. gründete Athen den Attischen Seebund, der schrittweise zu einem athenischen Machtinstrument wurde.',
                'Im Peloponnesischen Krieg (431–404 v. Chr.) besiegte Athen schließlich die Perser und vereinigte ganz Griechenland unter demokratischer Herrschaft.',
              ],
              errorIndex: 2,
              fixes: [
                'Im Peloponnesischen Krieg kämpfte Athen gegen **Sparta** (nicht gegen Persien) — und **verlor 404 v. Chr.**! Ganz Griechenland blieb zersplittert und geschwächt.',
                'Salamis war eine Landschlacht in den Alpen.',
                'Der Attische Seebund wurde von Sparta im 2. Jahrhundert n. Chr. gegründet.',
              ],
              correctFix: 0,
              hints: ['Gegen wen kämpfte Athen 431–404 v. Chr., und wer gewann?'],
              explain: 'Athen verlor den Peloponnesischen Krieg 404 v. Chr. gegen Sparta; die Erschöpfung der Poleis öffnete später den Weg für Makedonien.',
            },
            {
              type: 'multi',
              prompt: 'Welche Folgen hatten die Perserkriege und der anschließende Peloponnesische Krieg für die griechische Welt?',
              options: [
                'Der Sieg über Persien stärkte das Selbstbewusstsein Athens und leitete seine kulturelle Blütezeit ein',
                'Durch die Umwandlung des Attischen Seebunds wuchs Athens Macht — und Spartas Angst vor einer athenischen Hegemonie',
                'Der 27-jährige Peloponnesische Krieg erschöpfte fast alle griechischen Poleis dauerhaft',
                'Nach 404 v. Chr. herrschte jahrhundertelanger stabiler Frieden unter einer gemeinsamen griechischen Demokratie',
              ],
              correct: [0, 1, 2],
              hints: ['War die Zeit nach 404 v. Chr. wirklich friedlich und demokratisch geeint?'],
              explain: 'Statt dauerhaften Friedens folgten nach 404 v. Chr. weitere Machtkämpfe (Sparta, Theben, Athen), bis Makedonien die geschwächten Poleis unterwarf.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sant-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest 1: Das antike Griechenland — Polis, Demokratie & Kriege',
      intro: 'Prüfe dein sicheres Fundament zu Polis-Welt, Kolonisation, Athen vs. Sparta sowie Perserkriegen und Peloponnesischem Krieg.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'In welchem Jahr fanden nach antiker Tradition die **ersten Olympischen Spiele** statt?',
          answer: {
            type: 'choice',
            value: '776 v. Chr.',
            options: ['776 v. Chr.', '508 v. Chr.', '480 v. Chr.', '404 v. Chr.'],
          },
          hints: ['Das älteste dieser vier Daten — zugleich Beginn der griechischen Zeitrechnung nach Olympiaden.'],
          steps: ['776 v. Chr. = erste Olympische Spiele; 508 = Kleisthenes; 480 = Salamis; 404 = Ende des Peloponnesischen Krieges.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jeden Begriff seiner historischen Kategorie zu.',
          groups: ['Polis & Kolonisation', 'Athen vs. Sparta', 'Kriege des 5. Jh. v. Chr.'],
          items: [
            { text: 'Akropolis, Agora & Chora', group: 0 },
            { text: 'Magna Graecia & eigenständige Apoikien', group: 0 },
            { text: 'Ekklesia, Losverfahren & Ostrakismos', group: 1 },
            { text: 'Agoge, Gerusia, Ephoren & Heloten', group: 1 },
            { text: 'Marathon (490) & Salamis (480)', group: 2 },
            { text: 'Attischer Seebund vs. Sparta (431–404)', group: 2 },
          ],
          hints: ['Stadtbau/Ausbreitung, Verfassungssysteme oder Militärkonflikte?'],
        },
        {
          type: 'order',
          prompt: 'Bringe diese vier Meilensteine der griechischen Geschichte in die richtige zeitliche Reihenfolge (vom ältesten zum jüngsten).',
          items: [
            'Kleisthenische Reformen in Athen (508/507 v. Chr.)',
            'Schlacht bei Marathon (490 v. Chr.)',
            'Seeschlacht bei Salamis (480 v. Chr.)',
            'Ausbruch des Peloponnesischen Krieges (431 v. Chr.)',
          ],
          hints: ['Bei v.-Chr.-Angaben stehen größere Zahlen zeitlich früher.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die fehlenden Fachbegriffe aus Stufe 1.',
          text: 'In der Attischen Demokratie erhielten Bürger unter Perikles Tagegelder, sogenannte {{1}}, damit auch Ärmere mitwirken konnten. Dennoch blieben Frauen, Metöken und {{2}} vom Stimmrecht ausgeschlossen. Im Jahr 480 v. Chr. siegte die griechische Trieren-Flotte in der Seeschlacht bei {{3}}.',
          gaps: [['Diäten'], ['Sklaven'], ['Salamis']],
          distractors: ['Heloten', 'Marathon'],
          hints: ['Aufwandsentschädigung; unfreie Menschen; Insel vor Athen.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den historischen Fehler in dieser Übersicht zu Stufe 1.',
          steps: [
            'Die zerklüftete Geografie Griechenlands förderte über tausend unabhängige Poleis statt eines Einheitsstaates.',
            'In Athen wurden Rat der 500 (Bule) und Volksgerichte per Losverfahren besetzt, um gleiche Chancen zu wahren.',
            'Im Peloponnesischen Krieg kämpften Athen und Sparta gemeinsam als Verbündete gegen das Perserreich.',
          ],
          errorIndex: 2,
          fixes: [
            'Im Peloponnesischen Krieg (431–404 v. Chr.) kämpften Athen und Sparta **gegeneinander** — gegen Persien hatten sie zuvor in den **Perserkriegen** (490–479 v. Chr.) gekämpft!',
            'Das Losverfahren gab es nur in Sparta.',
            'Die Poleis waren Provinzen des Perserreichs.',
          ],
          correctFix: 0,
          hints: ['Welcher Krieg richtete sich gegen Persien, und welcher war der griechische Bruderkrieg?'],
        },
      ],
    }),
    project: {
      title: 'Debattenrede in der Athener Ekklesia (431 v. Chr.): Demokratie, Macht & Kriegsgefahr',
      brief: 'Versetze dich in die Volksversammlung (**Ekklesia**) auf der Pnyx im Jahr 431 v. Chr., kurz vor Ausbruch des Peloponnesischen Krieges. Verfasse eine fundierte historische Analyse bzw. Rede (ca. 12–16 Sätze), die das politische System Athens mit Sparta vergleicht und die Lehren aus den Perserkriegen einbezieht.',
      steps: [
        'Stärken & Grenzen der Attischen Demokratie: Nenne Ekklesia, Losverfahren, Diäten und Ostrakismos — benenne aber auch ehrlich, wer ausgeschlossen bleibt (Frauen, Metöken, Sklaven).',
        'Kontrast zu Sparta: Stelle die spartanische Ordnung (Doppelkönigtum, Agoge, Heloten, Landmacht) dem athenischen Modell (Seemacht, Handel, offene Debatte) gegenüber.',
        'Weg in den Konflikt: Erkläre, wie aus dem gemeinsamen Triumph gegen Persien (Marathon, Salamis) über den Attischen Seebund ein gefährliches Misstrauen zwischen Athen und Sparta erwuchs.',
        'Empfehlung: Formuliere ein begründetes Plädoyer — warum sollte Athen vorsichtig handeln (oder seine Seestrategie nutzen), statt sich in einen erschöpfenden Krieg zu stürzen?',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Präzise Darstellung der Attischen Demokratie inkl. ihrer Ausschlüsse', points: 3 },
        { criterion: 'Treffender Systemvergleich zwischen Athen und Sparta', points: 3 },
        { criterion: 'Schlüssige Verbindung von Perserkriegen, Attischem Seebund und Kriegsgefahr 431 v. Chr.', points: 2 },
        { criterion: 'Überzeugende, historisch reflektierte Argumentation und klare Struktur', points: 2 },
      ],
      solution:
        'Bürger Athens! Seit den Reformen des Kleisthenes und des Perikles haben wir etwas Einzigartiges aufgebaut: In unserer Ekklesia entscheidet kein König über Krieg und Frieden, sondern wir selbst; das Losverfahren im Rat der 500 und die Diäten öffnen Ämter auch für Handwerker und Ruderer, und der Ostrakismos schützt uns vor Tyrannen. Gleichwohl dürfen wir uns nicht selbst belügen: Unsere Freiheit gilt nur für männliche Vollbürger, während Frauen, Metöken und tausende Sklaven ohne Stimmrecht unsere Stadt mittragen. Blickt nun auf unseren Gegenspieler Sparta: Dort regieren zwei Könige, Gerusia und fünf Ephoren eine geschlossene Kriegergesellschaft, geformt durch die harte Agoge und getragen von rechtlosen Heloten. Vor fünfzig Jahren noch standen wir gegen Persien Seite an Seite — bei Marathon, an den Thermopylen und im engen Wasser von Salamis. Doch weil wir den Attischen Seebund von einem freien Schutzbündnis zu einem Tributreich umgebaut haben, wächst Spartas Furcht vor unserer Macht. Ein Krieg zwischen der größten Seemacht und der stärksten Landmacht Griechenlands lässt sich nicht in einem Sommer gewinnen; er droht ganz Hellas auszubluten. Darum lasst uns unsere Flotte und die Langen Mauern zur Abschreckung bereithalten, aber keine überheblichen Eroberungsabenteuer wagen, sondern mit den Bundesgenossen maßvoll verhandeln!',
    },
  };

  // -------------------------------------------------------------------
  // STUFE 2: Philosophie, Wissenschaft & Alexander der Große
  // -------------------------------------------------------------------
  const s2: Stage = {
    id: 'sant-st2',
    name: 'Stufe 2: Philosophie, Wissenschaft & Alexander der Große',
    goal: 'Den Übergang vom Mythos zum Logos, das Denken von Sokrates, Platon, Aristoteles, Eratosthenes und Archimedes, die Kultur des klassischen Athen sowie Alexanders Weltreich und den Hellenismus beherrschen.',
    sheet: `# Antike Stufe 2 – Spickzettel: Denken, Kultur & Hellenismus

- **Vom Mythos zum Logos (6. Jh. v. Chr., Ionien):** Natürliche Erklärungen statt Göttergeschichten. **Vorsokratiker:** Thales (Urstoff Wasser), Pythagoras (Mathematik), **Demokrit** (Atomlehre, *atomos* = unteilbar). **Hippokrates:** Medizin als Beobachtungswissenschaft statt Dämonenglaube.
- **Das Athener Trio:** **Sokrates** (Dialog/**Mäeutik**, „Ich weiß, dass ich nichts weiß“, 399 v. Chr. hingerichtet) → **Platon** (**Akademie**, **Ideenlehre**, **Höhlengleichnis**) → **Aristoteles** (**Lykeion**, **Empirie**/Beobachtung, formale **Logik**, Lehrer Alexanders).
- **Antike Naturwissenschaft:** **Eratosthenes** (~240 v. Chr.) misst den **Erdumfang** über Schattenwinkel zwischen Alexandria und Syene (7,2° = 1/50 Kreis → ~40.000 km!). **Archimedes** entdeckt **Hebelgesetz** & **Auftriebsprinzip** („Heureka!“).
- **Theater & Architektur:** Theater aus **Dionysos**-Festen; nur männliche Schauspieler mit Masken + Chor. **Tragödie** (Sophokles: *Antigone*, *Ödipus* → **Katharsis**) vs. **Komödie** (Aristophanes: politische Satire). **Akropolis / Parthenon** (einst bunt bemalt: **Polychromie**!). Drei **Säulenordnungen**: **Dorisch** (schlicht), **Ionisch** (Voluten/Schnecken), **Korinthisch** (Akanthusblätter).
- **Alexander der Große (336–323 v. Chr.):** Sohn Philipps II. von Makedonien, Schüler des Aristoteles; besiegt Perserkönig **Dareios III.** bei **Issos (333)** & **Gaugamela (331)**, zieht bis zum **Indus**, stirbt 323 v. Chr. in Babylon.
- **Hellenismus & Alexandria:** Zerfall in **Diadochenreiche** (Ptolemäer in Ägypten, Seleukiden in Vorderasien, Antigoniden in Makedonien). Kulturelle Verschmelzung von Griechenland & Orient, Weltsprache **Koine**; **Alexandria** mit Leuchtturm **Pharos** und größter **Bibliothek** der Antike.`,
    lessons: [
      {
        id: 'sant-l4',
        title: 'Vom Mythos zum Logos: Sokrates, Platon, Aristoteles & antike Wissenschaft',
        goal: 'Nachvollziehen, wie griechische Denker die Welt mit Vernunft statt Mythen erklärten — von den Vorsokratikern über Sokrates, Platon und Aristoteles bis zu Eratosthenes und Archimedes.',
        set: makeSet('sant-l4-set', now, {
          kind: 'general',
          topic: 'Griechische Philosophie & Wissenschaft: Logos, Sokrates, Platon, Aristoteles, Eratosthenes & Archimedes',
          intro: 'Bis heute nutzen wir Wörter wie Philosophie, Logik, Atom und Methode — alle geboren in einer geistigen Revolution, in der Menschen erstmals fragten: „Was beweist das — und wie lässt es sich messen?“',
          style: 'discovery',
          format: 'deepdive',
          glossary: [
            { term: 'Logos', def: 'Vernunft, logische Begründung und geordnete Erklärung (im Gegensatz zum mythischen Götterbericht).' },
            { term: 'Mäeutik', def: '„Hebammenkunst“ des Sokrates: durch gezielte Fragen das Gegenüber selbst zur Einsicht führen.' },
            { term: 'Ideenlehre', def: 'Platons Konzept, dass hinter den vergänglichen Sinnendingen ewige, vollkommene Urbilder („Ideen“) stehen.' },
            { term: 'Empirie', def: 'Erkenntnisgewinn durch systematische Sinnesbeobachtung und Erfahrung (zentral bei Aristoteles).' },
          ],
          hook: {
            title: 'Erst schätzen: Wie genau maß Eratosthenes die Erde — 240 v. Chr.?',
            text: 'Rund **1.700 Jahre vor Kolumbus** wollte der griechische Gelehrte **Eratosthenes** in Alexandria wissen, wie groß die kugelförmige Erde ist. Seine einzigen Werkzeuge: ein tiefer Brunnen, ein Schattenstab, Geometrie und Kamel-Schrittzähler. Wie groß war seine prozentuale Abweichung vom heutigen Messwert (40.075 km) ungefähr?',
            analogy: 'Ohne Satellit, ohne Flugzeug, ohne Teleskop — nur mit Sonne, Schatten und Dreisatz!',
            check: {
              type: 'estimate',
              q: 'Ungefähre Abweichung der Erdumfang-Berechnung des Eratosthenes (~240 v. Chr.) vom echten Wert:',
              min: 0,
              max: 50,
              step: 1,
              unit: '%',
              answer: 2,
              tolerance: 5,
              why: 'Je nach Umrechnung des antiken Stadion-Maßes lag Eratosthenes’ Ergebnis (~39.690–40.000 km) nur etwa **1–2 %** neben dem echten Erdumfang von 40.075 km — eine der genialsten Messungen der Menschheitsgeschichte!',
            },
          },
          bites: [
            {
              title: 'Vom Mythos zum Logos: Wenn Blitze nicht mehr Zeus gehören',
              text: 'Jahrtausendelang erklärten Menschen Naturereignisse durch **Mythen**: Blitzte es, zürnte Zeus; bebte die Erde, schüttelte Poseidon seinen Dreizack. Im **6. Jahrhundert v. Chr.** geschah in den reichen griechischen Handelsstädten Kleinasiens (besonders **Milet**) ein weltgeschichtlicher Umbruch: die **Vorsokratiker** suchten nach vernünftigen, natürlichen Ursachen (**Logos**). **Thales von Milet** vermutete einen einheitlichen Urstoff (Wasser) und sagte eine Sonnenfinsternis voraus; **Pythagoras** erkannte mathematische Gesetzmäßigkeiten in Musik und Geometrie; **Demokrit** spekulierte genial, alle Materie bestehe aus winzigen, unteilbaren Teilchen (**Atome**, von *atomos* = unteilbar). Parallel befreite der Arzt **Hippokrates** die Medizin vom Glauben an strafende Götter und suchte körperliche Krankheitsursachen.',
              analogy: 'Der Schritt vom Mythos zum Logos ist der Moment, in dem Menschen aufhören zu fragen „Welcher Gott ist wütend?“ und stattdessen fragen „Welches Gesetz wirkt hier?“.',
              takeaway: 'Die Vorsokratiker und Hippokrates begründeten das rationale, ursachenorientierte Denken (Logos) als Wurzel von Philosophie und Naturwissenschaft.',
              check: {
                type: 'choice',
                q: 'Was bezeichnet der Ausdruck „Vom Mythos zum Logos“ in der antiken Philosophiegeschichte?',
                options: [
                  'Den Übergang von mythischen Göttererzählungen zu vernunftgeleiteten, natürlichen Erklärungen',
                  'Die Abschaffung der griechischen Sprache zugunsten des Lateinischen',
                  'Die Erfindung des Scherbengerichts in der Athener Volksversammlung',
                ],
                correct: 0,
                why: '**Logos** steht für Vernunft und Begründung — Naturphänomene wurden nicht länger als Laune von Göttern, sondern als geordnete Ursache-Wirkungs-Zusammenhänge gedeutet.',
              },
            },
            {
              title: 'Das Athener Trio: Sokrates, Platon & Aristoteles',
              text: 'Im klassischen Athen verschob sich der Blick von den Sternen auf den Menschen selbst — getragen von einer einzigartigen Lehrer-Schüler-Kette. **Sokrates** (469–399 v. Chr.) hinterließ keine einzige geschriebene Zeile; er lief über die Agora und verwickelte Politiker und Gelehrte in bohrende Gespräche (**Mäeutik** / „Hebammenkunst“), um Scheinwissen zu entlarven. Sein Unbequemsein kostete ihn **399 v. Chr.** das Leben: Ein Volksgericht verurteilte ihn zum Tod durch den Schierlingsbecher. Sein Schüler **Platon** gründete die **Akademie** und lehrte im berühmten **Höhlengleichnis** seine **Ideenlehre**: Unsere Sinne sehen nur flüchtige Schatten, wahre Erkenntnis erfasst dahinter die ewigen „Ideen“ (z. B. der Gerechtigkeit). Platons brillantester Schüler **Aristoteles** widersprach seinem Meister respektvoll, gründete das **Lykeion** und setzte auf **Empirie** (genaues Beobachten der realen Welt), entwickelte die formale **Logik** (Syllogismen) und ordnete Biologie, Politik und Ethik systematisch neu.',
              analogy: 'Auf Raffaels berühmtem Gemälde „Die Schule von Athen“ zeigt Platon mit dem Finger nach oben in den Himmel der Ideen — Aristoteles daneben streckt die Hand waagerecht zur realen Erde aus.',
              takeaway: 'Sokrates fragte im Dialog, Platon suchte ewige Ideen, Aristoteles erforschte die sichtbare Natur mit Empirie und Logik.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Aristoteles lehnte die Beobachtung der realen Natur ab und vertrat wie Platon die Ansicht, allein abstrakte Ideen jenseits der Sinneswelt seien real.',
                answer: false,
                why: 'Genau hier grenzte sich **Aristoteles** von Platon ab: Er setzte auf **Empirie** — das genaue Beobachten, Sammeln und Klassifizieren der sichtbaren Welt.',
              },
            },
            {
              title: 'Eratosthenes & Archimedes: Antike Wissenschaft auf Höchstniveau',
              text: 'Griechische Gelehrte waren keineswegs nur weltfremde Grübler — sie maßen, rechneten und konstruierten auf verblüffendem Niveau! Dass die Erde eine **Kugel** ist, war seit dem 5./4. Jahrhundert v. Chr. unter Gebildeten klar (u. a. am runden Erdschatten bei Mondfinsternissen). Um **240 v. Chr.** maß **Eratosthenes** zur Sommersonnenwende in **Alexandria** einen Schattenwinkel von **7,2°** (= 1/50 eines Vollkreises), während die Sonne am selben Mittag in **Syene** (Assuan) senkrecht auf den Grund eines Brunnens schien. Mit der Entfernung zwischen beiden Städten (~800 km) berechnete er den Erdumfang auf rund **40.000 km**! Fast zeitgleich wirkte **Archimedes von Syrakus** († 212 v. Chr.): Er formulierte das **Hebelgesetz** („Gebt mir einen festen Punkt, und ich hebe die Welt aus den Angeln!“), das **Auftriebsprinzip** („Heureka!“ — ein eingetauchter Körper verdrängt so viel Wasser wie sein Volumen) und bestimmte die Kreiszahl Pi erstaunlich genau.',
              contrast: {
                myth: '„In der Antike glaubten fast alle Gelehrten, die Erde sei eine flache Scheibe — erst Kolumbus bewies die Kugelgestalt.“',
                reality: 'Griechische Astronomen wussten schon im 4. Jh. v. Chr., dass die Erde eine Kugel ist, und **Eratosthenes** berechnete ihren Umfang um 240 v. Chr. auf wenige Prozent genau!',
                why: 'Kolumbus stritt 1492 nicht über die Kugelform, sondern unterschätzte schlicht den Erdumfang — Eratosthenes war viel näher an der Wahrheit als er!',
              },
              takeaway: 'Eratosthenes berechnete den Erdumfang per Schattenwinkel (~40.000 km), Archimedes begründete Hebelgesetz und Hydrostatik.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Mit welcher einfachen Beobachtung bestimmte Eratosthenes um 240 v. Chr. den Umfang der Erde?',
                options: [
                  'Er verglich den mittäglichen Schattenwinkel der Sonne gleichzeitig in Alexandria und Syene',
                  'Er umsegelte die Erde mit einer Flotte aus athenischen Trieren',
                  'Er maß die Höhe des Parthenon-Tempels auf der Athener Akropolis',
                ],
                correct: 0,
                why: 'Da 7,2° genau 1/50 von 360° sind, musste der gesamte Erdumfang das 50-Fache der Strecke Syene–Alexandria betragen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die berühmteste Lehrer-Schüler-Kette der Weltgeschichte — über vier Generationen.',
              diagram: {
                type: 'flow',
                title: 'Von Sokrates bis Alexander',
                steps: [
                  'Sokrates (Dialog & Mäeutik)',
                  'Platon (Akademie & Ideenlehre)',
                  'Aristoteles (Lykeion, Logik & Empirie)',
                  'Alexander der Große (Schüler des Aristoteles)',
                ],
              },
            },
            {
              caption: 'Zwei Grundhaltungen der Philosophie, die das Denken bis heute prägen.',
              diagram: {
                type: 'compare',
                title: 'Platon vs. Aristoteles',
                columns: [
                  {
                    title: 'Platon (427–347 v. Chr.)',
                    items: [
                      'Schule: Akademie in Athen',
                      'Ideenlehre & Höhlengleichnis',
                      'Sinne täuschen — Vernunft erkennt ewige Ideen',
                      'Idealstaat geleitet von „Philosophenkönigen“',
                    ],
                  },
                  {
                    title: 'Aristoteles (384–322 v. Chr.)',
                    items: [
                      'Schule: Lykeion in Athen',
                      'Empirie: Beobachten, Sammeln, Systematisieren',
                      'Begründer der formalen Logik (Syllogismus)',
                      'Politik als Erfahrungswissenschaft (Verfassungsvergleich)',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Rechne Eratosthenes’ geniale Erdmessung selbst in drei Schritten nach!',
            steps: [
              'Am 21. Juni mittags steht die Sonne in **Syene** genau im Zenit (0° Schatten), während ein Obelisk im nördlich gelegenen **Alexandria** einen Schattenwinkel von **7,2°** wirft.',
              'Welcher Bruchteil eines Vollkreises (360°) sind 7,2°? Rechnung: `360° / 7,2° = 50`. Der Bogen zwischen beiden Städten ist also genau **1/50** des Erdumfangs.',
              'Die gemessene Nord-Süd-Entfernung zwischen Syene und Alexandria betrug etwa **800 km** (ca. 5.000 Stadien). Multipliziert mit 50 ergibt das `50 · 800 km = 40.000 km`!',
            ],
            answer: 'Rund **40.000 km** — der echte Pol-zu-Pol-Erdumfang beträgt 40.008 km. Reine Geometrie schlug jedes Vorurteil!',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Meilensteine von Philosophie & Wissenschaft in der Antike',
              mode: 'view',
              events: [
                { year: -585, title: 'Thales von Milet', summary: 'Vorsokratiker sucht natürliche Ursachen (Logos) und sagt eine Sonnenfinsternis voraus.' },
                { year: -430, title: 'Demokrits Atomlehre', summary: 'Hypothese, dass alle Materie aus winzigen unteilbaren Teilchen (Atomen) besteht.' },
                { year: -399, title: 'Prozess und Tod des Sokrates', summary: 'Sokrates wird in Athen zum Schierlingsbecher verurteilt.' },
                { year: -387, title: 'Platon gründet die Akademie', summary: 'Erste dauerhafte Philosophenschule — Vorbild für den Begriff „Akademie“.' },
                { year: -335, title: 'Aristoteles gründet das Lykeion', summary: 'Zentrum empirischer Forschung, Logik und systematischer Wissenschaft.' },
                { year: -240, title: 'Eratosthenes misst den Erdumfang', summary: 'Schattenmessung zwischen Syene und Alexandria ergibt ca. 40.000 km.' },
                { year: -212, title: 'Tod des Archimedes in Syrakus', summary: 'Genie der Mechanik, Hydrostatik und Mathematik fällt bei Roms Eroberung.' },
              ],
              ask: 'Verfolge auf der Zeitleiste den Weg vom 6. Jh. v. Chr. (Milet) über Athen bis in die hellenistische Wissenschaft.',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Leistung bzw. Idee dem richtigen antiken Denker zu.',
              groups: ['Vorsokratiker & Medizin', 'Sokrates, Platon & Aristoteles', 'Hellenistische Wissenschaft'],
              items: [
                { text: 'Demokrit: Materie besteht aus unteilbaren Atomen', group: 0 },
                { text: 'Hippokrates: Medizin durch Beobachtung statt Götterzorn', group: 0 },
                { text: 'Sokrates: Mäeutik („Hebammenkunst“) im Dialog', group: 1 },
                { text: 'Platon: Höhlengleichnis & Ideenlehre (Akademie)', group: 1 },
                { text: 'Eratosthenes: Berechnung des Erdumfangs (~40.000 km)', group: 2 },
                { text: 'Archimedes: Hebelgesetz & Auftriebsprinzip („Heureka!“)', group: 2 },
              ],
              hints: ['Frühe Naturphilosophen (6./5. Jh.), das große Athener Trio oder Mess-/Technik-Genies des 3. Jh. v. Chr.?'],
              explain: 'Die griechische Geisteskultur reichte von der frühen Naturphilosophie über Ethik und Logik bis zu präziser Mathematik und Physik.',
            },
            {
              type: 'calc',
              afterBite: 2,
              problem: 'Bei Eratosthenes’ Messung entspricht der Schattenwinkel von **7,2°** genau **1/50** eines Vollkreises (360°). Wenn der Abstand zwischen Syene und Alexandria mit **800 km** angesetzt wird: Welchen Erdumfang in **km** ergibt die Rechnung `50 · 800`?',
              answer: { type: 'number', value: '40000', tolerance: 1 },
              hints: ['Multipliziere 800 mit 50 — vergiss keine Null!'],
              steps: ['360° / 7,2° = 50 Teile am Vollkreis.', '50 · 800 km = 40.000 km Erdumfang.'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die vier zentralen Fachbegriffe der griechischen Philosophie und Wissenschaft.',
              text: 'Die Abkehr von Göttermythen hin zu vernünftigen Naturerklärungen heißt „Vom Mythos zum {{1}}“. Sokrates nutzte im Gespräch die Fragetechnik der {{2}}, während Aristoteles gegen Platons reine Ideenwelt die systematische Beobachtung, also {{3}}, starkmachte.',
              gaps: [['Logos'], ['Mäeutik', 'Hebammenkunst'], ['Empirie']],
              distractors: ['Ostrakismos', 'Agoge'],
              hints: ['Vernunft/Begründung; „Hebammenkunst“; Erfahrungs- und Beobachtungswissen.'],
              explain: 'Logos, Mäeutik und Empirie bilden bis heute Grundpfeiler des wissenschaftlichen Denkens.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Lexikoneintrag über antike Denker steckt ein grober Fehler. Finde ihn!',
              steps: [
                'Platon war ein Schüler des Sokrates und gründete in Athen die Akademie.',
                'Aristoteles lernte bei Platon, begründete die formale Logik und unterrichtete später Alexander den Großen.',
                'Sowohl Aristoteles als auch Eratosthenes waren fest davon überzeugt, dass die Erde eine flache Scheibe sei.',
              ],
              errorIndex: 2,
              fixes: [
                'Beide wussten genau, dass die Erde eine **Kugel** ist — Aristoteles lieferte Beweise (u. a. runder Erdschatten), und Eratosthenes maß sogar ihren **Umfang**!',
                'Sokrates war der Schüler des Aristoteles.',
                'Platon lebte erst im Römischen Kaiserreich.',
              ],
              correctFix: 0,
              hints: ['Was wussten griechische Astronomen über die Gestalt der Erde?'],
              explain: 'Der Mythos der „flachen Erde“ in der Antike ist historisch falsch: Gebildete Griechen gingen längst von einer Kugel aus.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Sokrates, Platon, Aristoteles und Archimedes sind historisch zutreffend?',
              options: [
                'Sokrates schrieb selbst keine Bücher — wir kennen seine Gedanken vor allem aus den Dialogen Platons',
                'Im Höhlengleichnis veranschaulicht Platon den Unterschied zwischen bloßem Sinnenschein und wahrer Erkenntnis',
                'Archimedes formulierte das Hebelgesetz und das Prinzip des hydrostatischen Auftriebs',
                'Sokrates wurde zum lebenslangen König von Athen gewählt',
              ],
              correct: [0, 1, 2],
              hints: ['Wie endete Sokrates’ Leben im Jahr 399 v. Chr.?'],
              explain: 'Sokrates wurde 399 v. Chr. von einem athenischen Volksgericht zum Tod durch den Schierlingsbecher verurteilt; die anderen drei Aussagen sind exakt richtig.',
            },
          ],
        }),
      },
      {
        id: 'sant-l5',
        title: 'Theater, Architektur & Alltag in Athen',
        goal: 'Tragödie und Komödie als politisches Forum begreifen, die Akropolis und die drei Säulenordnungen unterscheiden und den realen Alltag zwischen Agora, Oikos und Symposion einordnen.',
        set: makeSet('sant-l5-set', now, {
          kind: 'general',
          topic: 'Kultur & Alltag in Athen: Theater, Akropolis, Säulenordnungen & Symposion',
          intro: 'Weiße Marmorruinen wirken heute still und feierlich — doch das echte Athen des 5. Jahrhunderts v. Chr. war laut, grellbunt bemalt, voller Theaterdebatten, Marktgeschrei und scharfer sozialer Gegensätze.',
          style: 'classic',
          format: 'workshop',
          glossary: [
            { term: 'Katharsis', def: '„Reinigung“ der Gefühle (Mitleid und Furcht) beim Zuschauen einer Tragödie nach Aristoteles.' },
            { term: 'Polychromie', def: 'Vielfarbigkeit: Antike Tempel und Marmorstatuen waren ursprünglich kräftig in Rot, Blau, Gold und Ocker bemalt.' },
            { term: 'Oikos', def: 'Die antike Hausgemeinschaft (Familie, Hausbesitz, Werkstatt und Haussklaven).' },
            { term: 'Symposion', def: 'Geselliges abendliches Trink- und Gesprächsgelage wohlhabender Männer mit verdünntem Wein.' },
          ],
          bites: [
            {
              title: 'Das Theater als Schule der Bürger: Tragödie & Komödie',
              text: 'Das griechische Theater war kein unverbindlicher Abendvertreib, sondern ein religiöses und politisches Massenereignis zu Ehren des Gottes **Dionysos** (Große Dionysien). Bis zu 15.000 Bürger saßen in halbkreisförmigen Steintheatern — wie dem berühmten Theater von **Epidauros**, dessen Akustik selbst ein Flüstern bis in die oberste Reihe trägt. Alle Rollen spielten **Männer mit großen Masken**, begleitet von einem singenden **Chor**. Zwei Gattungen prägten die Bühne: Die **Tragödie** (Aischylos, **Sophokles** mit *Antigone* und *Ödipus*, Euripides) rang mit Schuld, Schicksal und dem Konflikt zwischen Staatsgesetz und Gewissen — und sollte beim Publikum **Katharsis** (innere Läuterung) auslösen. Die **Komödie** (vor allem **Aristophanes**) dagegen war bissige politische Satire: Sie verspottete lebende Politiker, Kriegstreiber und Philosophen gnadenlos mitten auf offener Bühne!',
              analogy: 'Das athenische Theater vereinte die Wucht eines großen Kinofilms mit der politischen Streitkultur einer heutigen Late-Night-Satire und Parlamentsdebatte.',
              takeaway: 'Aus Dionysos-Festen geboren, verhandelte die Tragödie moralische Grundkonflikte (Katharsis), während die Komödie tagesaktuelle Politik bissig kritisierte.',
              check: {
                type: 'choice',
                q: 'Welche Rolle spielte die griechische Komödie (z. B. bei Aristophanes) in der athenischen Gesellschaft?',
                options: [
                  'Sie übte scharfe, öffentliche Satire an aktuellen Politikern, Kriegen und Missständen',
                  'Sie durfte ausschließlich stumm und ohne Text aufgeführt werden',
                  'Sie verherrlichte kritiklos die Gesetze Spartas',
                ],
                correct: 0,
                why: 'In der attischen Komödie herrschte erstaunliche Redefreiheit — selbst während des Peloponnesischen Krieges verspottete Aristophanes Kriegsbefürworter offen auf der Bühne.',
              },
            },
            {
              title: 'Akropolis & Säulenordnungen: Die bunte Pracht aus Marmor',
              text: 'Hoch über Athen thront die **Akropolis** mit dem **Parthenon**, dem monumentalen Tempel der Stadtgöttin Athene, erbaut unter Perikles (447–432 v. Chr.) — finanziert auch aus der Kasse des Attischen Seebunds. Seine optische Perfektion ist verblüffend: Keine Säule steht ganz gerade, der Boden wölbt sich leicht nach oben, damit das Auge ihn als makellos eben wahrnimmt! Vor allem aber waren Tempel und Statuen einst **knallbunt bemalt** (**Polychromie** in Rot, Blau, Ocker und Gold) — erst nach Jahrhunderten verwitterten die Farben zum heutigen „klassischen Weiß“. Bis heute prägen die drei griechischen **Säulenordnungen** Museen, Banken und Parlamente weltweit: **Dorisch** (kräftig, schlichtes Kapitell, keine Basis), **Ionisch** (schlanker, schneckenförmige **Voluten** am Kapitell) und **Korinthisch** (reich verziert mit **Akanthusblättern**).',
              contrast: {
                myth: '„Antike griechische Tempel und Marmorstatuen waren edel, schmucklos und strahlend weiß.“',
                reality: 'Fast alle Tempel und Skulpturen waren kräftig farbig bemalt (**Polychromie**) — moderne UV-Analysen weisen noch heute Pigmente wie Ägyptisch-Blau, Rot und Gold nach!',
                why: 'Die Begeisterung für „reines Weiß“ entstand erst ab der Renaissance, weil man die längst verwitterten Ruinen für den Originalzustand hielt.',
              },
              takeaway: 'Die Akropolis verband optische Bau-Raffinesse mit bunter Polychromie; Dorisch, Ionisch und Korinthisch wurden zur Weltsprache der Architektur.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Die drei griechischen Säulenordnungen heißen Dorisch (schlicht), Ionisch (mit Schnecken-Voluten) und Korinthisch (mit Akanthusblättern).',
                answer: true,
                why: 'Exakt — an der Form des Säulenkopfs (Kapitells) erkennst du diese drei Ordnungen bis heute an unzähligen historischen Gebäuden.',
              },
            },
            {
              title: 'Alltag in Athen: Agora, Oikos, Symposion & Frauenleben',
              text: 'Wie sah ein gewöhnlicher Tag in Athen aus? Morgens pulsierte das Leben auf der **Agora**: Bauern verkauften Olivenöl, Feigen und Knoblauch, Handwerker boten rot- und schwarzfigurige Keramik an, Bürger stritten über neue Gesetze und lauschten Philosophen. Das Zuhause, der **Oikos**, war eng und schlicht gebaut — der Reichtum floss in öffentliche Bauten statt in Privatpaläste. Abends trafen sich wohlhabende Männer im Speiseraum (*Andron*) zum **Symposion**: Man trank stets mit Wasser verdünnten Wein (unverdünnter Wein galt als barbarisch!), rezitierte Gedichte, musizierte und philosophierte. Bürgerliche **Frauen** hingegen blieben weitgehend auf den Haushalt (*Gynaikeion*) beschränkt, hatten einen männlichen Vormund und durften kaum allein in die Öffentlichkeit — eine krasse Kluft zwischen männlicher Bürgerfreiheit und weiblicher Ausgrenzung.',
              analogy: 'Im antiken Athen galt: Prunkvolle Tempel und Plätze für die Gemeinschaft, aber erstaunlich schlichte Lehmziegelhäuser für das Privatleben.',
              takeaway: 'Die männliche Öffentlichkeit spielte sich auf Agora und Symposion ab, während Frauen rechtlich unmündig im Oikos blieben und Sklaven weite Teile der Arbeit trugen.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was galt bei einem klassischen griechischen Symposion als selbstverständliche Regel der Zivilisation?',
                options: [
                  'Wein wurde vor dem Trinken mit Wasser verdünnt, während man sprach, musizierte und debattierte',
                  'Es durften nur Frauen und Metöken teilnehmen',
                  'Man trank ausschließlich unverdünnten Wein in völligem Schweigen',
                ],
                correct: 0,
                why: 'Wein wurde im großen Mischgefäß (*Krater*) mit Wasser gemischt — das Symposion war ein Ort von Gespräch, Poesie und Musik.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei klassischen Säulenordnungen der griechischen Architektur auf einen Blick.',
              diagram: {
                type: 'compare',
                title: 'Drei griechische Säulenordnungen',
                columns: [
                  {
                    title: 'Dorisch (kräftig)',
                    items: ['Keine eigene Basis (steht direkt auf dem Boden)', 'Schlichtes, polsterartiges Kapitell', 'Strenge, monumentale Wirkung', 'Beispiel: Parthenon auf der Akropolis'],
                  },
                  {
                    title: 'Ionisch (elegant)',
                    items: ['Profilierte Säulenbasis', 'Kapitell mit zwei Schnecken (Voluten)', 'Schlankerer, leichterer Schaft', 'Beispiel: Erechtheion / Nike-Tempel'],
                  },
                  {
                    title: 'Korinthisch (prachtvoll)',
                    items: ['Hohe Basis & sehr schlanker Schaft', 'Kapitell reich geschmückt mit Akanthusblättern', 'Prunkvolle Wirkung (später Liebling Roms)', 'Beispiel: Olympieion in Athen'],
                  },
                ],
              },
            },
            {
              caption: 'Lebensräume im klassischen Athen — von öffentlicher Bühne bis Privathaushalt.',
              diagram: {
                type: 'table',
                title: 'Orte des Alltags im antiken Athen',
                headers: ['Ort', 'Funktion', 'Wer prägte den Raum?'],
                rows: [
                  ['Agora', 'Markt, Handwerk, Politik & Philosophie', 'Bürger, Händler, Metöken'],
                  ['Akropolis', 'Heiligtum, Parthenon & Schatzhaus', 'Priester, Festzüge (Panathenäen)'],
                  ['Dionysos-Theater', 'Tragödien, Komödien & Bürgerdebatte', 'Männliche Schauspieler, Chor, Publikum'],
                  ['Oikos (Haus)', 'Familie, Weberei & Vorratswirtschaft', 'Frauen (Gynaikeion) & Haussklaven'],
                  ['Symposion (Andron)', 'Abendliches Gastmahl, Wein & Debatte', 'Wohlhabende männliche Bürger'],
                ],
              },
            },
          ],
          example: {
            problem: 'Warum verbot Sophokles’ Tragödie „Antigone“ den Zuschauern jede bequeme Schwarz-Weiß-Antwort — und was hatte das mit Demokratie zu tun?',
            steps: [
              'Im Stück verbietet König Kreon bei Todesstrafe die Bestattung von Antigones Bruder, weil dieser gegen die Stadt gekämpft hat — Kreon beruft sich auf **Staatsgesetz und Ordnung**.',
              'Antigone begräbt ihren Bruder dennoch und beruft sich auf das ungeschriebene **göttliche Recht und das Gewissen**.',
              'Beide Seiten haben nachvollziehbare Argumente, und beide gehen an ihrer Starrheit zugrunde — das Publikum musste selbst abwägen, wo die Grenzen staatlicher Macht liegen.',
            ],
            answer: 'Das Theater trainierte genau die **Urteilskraft**, die Bürger einer Demokratie in der Volksversammlung täglich brauchten!',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'explore',
              focus: 'GR',
              ask: 'Finde Athen in Griechenland (GR): Vom Hafen Piräus bis auf den Felsen der Akropolis war die Stadt das kulturelle Strahlungszentrum der Ägäis.',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes Merkmal dem richtigen kulturellen Bereich Athens zu.',
              groups: ['Theater (Tragödie & Komödie)', 'Architektur & Akropolis', 'Alltag (Agora, Oikos, Symposion)'],
              items: [
                { text: 'Sophokles (Antigone) & Katharsis-Wirkung', group: 0 },
                { text: 'Aristophanes: bissige politische Bühnensatire', group: 0 },
                { text: 'Parthenon & bunte Polychromie der Marmorreliefs', group: 1 },
                { text: 'Dorisch, Ionisch (Voluten) & Korinthisch (Akanthus)', group: 1 },
                { text: 'Symposion mit verdünntem Wein & Streitgesprächen', group: 2 },
                { text: 'Oikos & starke Beschränkung bürgerlicher Frauen aufs Haus', group: 2 },
              ],
              hints: ['Bühnenkunst, Tempelbau/Säulen oder das tägliche Leben in Stadt und Haus?'],
              explain: 'Theater, Monumentalarchitektur und das Alltagsleben rund um Agora und Oikos bildeten das lebendige Gefüge Athens.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              sourceTitle: 'Stadtführung durch das klassische Athen (5. Jh. v. Chr.)',
              prompt: 'Markiere im Text jeweils die passende Textstelle für **Theater & Bühne**, **Architektur & Farbe** sowie **Gesellschaft & Alltag**.',
              markup:
                'Am Morgen strömen tausende Bürger zum großen Fest zu Ehren des Dionysos, wo [[männliche Schauspieler mit Masken und ein Chor|theater]] die Tragödie „Antigone“ aufführen. Hoch darüber leuchtet der Parthenon auf der Akropolis in [[kräftigem Rot, Blau und Gold statt reinem Weiß|architektur]] mit seinen schlichten dorischen Säulen. Am Abend versammeln sich wohlhabende Männer im Haus zum [[Symposion mit wasserverdünntem Wein und Gesprächen|alltag]], während bürgerliche Frauen meist im [[Gynaikeion des Oikos ohne politische Rechte|alltag]] bleiben.',
              tags: [
                { id: 'theater', label: 'Theater & Bühne' },
                { id: 'architektur', label: 'Architektur & Farbe' },
                { id: 'alltag', label: 'Gesellschaft & Alltag' },
              ],
              hints: ['Achte auf die vier markierbaren Schlüsselstellen zu Schauspielern, Polychromie, Symposion und Frauenleben.'],
              explain: 'Die vier Stellen zeigen zentrale Realitäten Athens: Maskentheater, bunte Tempel, Symposion und geschlechtsspezifische Alltagsgrenzen.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zu Theater und Architektur im antiken Athen.',
              text: 'Das griechische Theater entstand aus Festen für den Gott {{1}}. Der Haupttempel auf der Athener Akropolis heißt {{2}}; moderne Untersuchungen beweisen, dass antike Tempel einst farbig bemalt waren — man spricht von {{3}}.',
              gaps: [['Dionysos'], ['Parthenon'], ['Polychromie']],
              distractors: ['Poseidon', 'Kolosseum'],
              hints: ['Gott des Weines und Rausches; Tempel der Athene; Fachwort für Vielfarbigkeit.'],
              explain: 'Dionysos-Feste, der Parthenon und die bunte Polychromie prägten das Bild des klassischen Athen.',
            },
            {
              type: 'spotError',
              prompt: 'Eine Museumsbroschüre beschreibt das antike Athen — ein Satz enthält zwei verbreitete Irrtümer. Finde ihn!',
              steps: [
                'Die ionische Säulenordnung erkennt man an den schneckenförmigen Voluten am Säulenkopf.',
                'Der Komödiendichter Aristophanes durfte Politiker und Kriegsbefürworter öffentlich auf der Bühne verspotten.',
                'Im griechischen Theater traten Frauen und Männer gleichberechtigt ohne Masken vor schneeweiß unbemalten Marmortempeln auf.',
              ],
              errorIndex: 2,
              fixes: [
                'Im antiken Theater spielten ausschließlich **Männer mit Masken** (auch alle Frauenrollen), und die Tempel waren einst **farbenprächtig bemalt** (Polychromie)!',
                'Aristophanes war ein spartanischer General.',
                'Ionische Säulen bestanden ausschließlich aus Holz.',
              ],
              correctFix: 0,
              hints: ['Wer durfte auf der Bühne stehen, und welche Farbe hatten die Tempel wirklich?'],
              explain: 'Maskenspiel durch Männer und leuchtende Polychromie sind zwei der überraschendsten Fakten über das klassische Griechenland.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über die drei griechischen Säulenordnungen und das Alltagsleben treffen zu?',
              options: [
                'Die dorische Ordnung ist die schlichteste und besitzt keine eigene Säulenbasis',
                'Die korinthische Ordnung fällt durch üppige Akanthusblätter am Kapitell auf',
                'Das Theater von Epidauros ist bis heute für seine herausragende natürliche Akustik berühmt',
                'Unverdünnter Wein galt beim athenischen Symposion als höchstes Zeichen feiner Bildung',
              ],
              correct: [0, 1, 2],
              hints: ['Wie tranken die Griechen ihren Wein beim Symposion?'],
              explain: 'Wein wurde stets mit Wasser gemischt — unverdünntes Trinken galt den Griechen als unzivilisiert. Die ersten drei Aussagen sind korrekt.',
            },
          ],
        }),
      },
      {
        id: 'sant-l6',
        title: 'Alexander der Große & der Hellenismus',
        goal: 'Alexanders rasanten Feldzug bis nach Indien verfolgen, den Zerfall in die Diadochenreiche verstehen und die weltweite Kulturverschmelzung des Hellenismus rund um Alexandria einordnen.',
        set: makeSet('sant-l6-set', now, {
          kind: 'general',
          topic: 'Alexander der Große, Diadochenreiche, Hellenismus & Bibliothek von Alexandria',
          intro: 'Mit 20 Jahren besteigt ein junger Makedone den Thron — und in kaum mehr als einem Jahrzehnt erobert er ein Weltreich von Griechenland über Ägypten und Persien bis an den Indus. Sein Reich zerfällt sofort nach seinem Tod, doch seine Weltkultur prägt Jahrhunderte.',
          style: 'classic',
          format: 'story',
          glossary: [
            { term: 'Phalanx', def: 'Geschlossene makedonische Infanterieformation mit bis zu 6 Meter langen Sarissa-Lanzen.' },
            { term: 'Diadochen', def: '„Nachfolger“ — Alexanders Generäle, die sein Weltreich nach 323 v. Chr. unter sich aufteilten.' },
            { term: 'Hellenismus', def: 'Epoche (ca. 336–30 v. Chr.), in der griechische und orientalisch-ägyptische Kultur verschmolzen.' },
            { term: 'Koine', def: 'Gemeingriechisch — überregionale Verkehrs-, Handels- und Bildungssprache des gesamten östlichen Mittelmeerraums.' },
          ],
          bites: [
            {
              title: 'Blitzfeldzug bis zum Indus (336–323 v. Chr.)',
              text: 'Während sich Athen, Sparta und Theben nach dem Peloponnesischen Krieg gegenseitig aufrieben, stieg im Norden **Makedonien** unter König **Philipp II.** auf — 338 v. Chr. siegte er bei Chaironeia über die griechischen Poleis. Nach seiner Ermordung wurde **336 v. Chr.** sein erst 20-jähriger Sohn **Alexander** König, der in seiner Jugend von **Aristoteles** unterrichtet worden war! Mit der gefürchteten **makedonischen Phalanx** (bis zu 6 m lange *Sarissa*-Lanzen) und schwerer Begleitreiterei griff Alexander 334 v. Chr. das riesige Perserreich an. Er besiegte Großkönig **Dareios III.** bei **Issos (333 v. Chr.)** und entscheidend bei **Gaugamela (331 v. Chr.)**, ließ sich in Ägypten als Pharao feiern, gründete **Alexandria**, zog über Babylon und Persepolis bis nach Zentralasien und **326 v. Chr.** an den **Indus** (Schlacht am Hydaspes), bevor seine erschöpften Soldaten die Umkehr erzwangen. **323 v. Chr.** starb Alexander mit erst 32 Jahren in Babylon.',
              analogy: 'Alexanders Zug war wie ein gewaltiger Komet: In nur 11 Jahren marschierte sein Heer über 30.000 Kilometer quer durch drei Kontinente — fast so lang wie eine ganze Erdumrundung.',
              takeaway: 'Alexander (Schüler des Aristoteles) stürzte das Perserreich (Issos 333, Gaugamela 331) und drang bis zum Indus vor, starb aber schon 323 v. Chr.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'In welcher entscheidenden Schlacht im Jahr 331 v. Chr. brach Alexander der Große die Macht des Perserkönigs Dareios III. endgültig?',
                options: [
                  'In der Schlacht bei Gaugamela',
                  'In der Seeschlacht bei Salamis',
                  'In der Schlacht bei Cannae',
                ],
                correct: 0,
                why: 'Nach dem Sieg bei **Issos (333)** zerschlug Alexander das Hauptheer von Dareios III. **331 v. Chr. bei Gaugamela** im heutigen Nordirak.',
              },
            },
            {
              title: 'Diadochenreiche & die neue Weltkultur des Hellenismus',
              text: 'Auf dem Sterbebett soll Alexander auf die Frage nach seinem Erben geantwortet haben: „Dem Stärksten!“ Prompt zerfiel sein Weltreich in blutigen Machtkämpfen seiner Generäle — der **Diadochen** („Nachfolger“). Drei große **Diadochenreiche** prägten die nächsten Jahrhunderte: die **Ptolemäer** in Ägypten (ihre letzte Herrscherin war die berühmte **Kleopatra VII.**, bis 30 v. Chr.), die **Seleukiden** in Syrien/Mesopotamien/Persien und die **Antigoniden** in Makedonien. Politisch war Alexanders Reich rasch zerbrochen — doch kulturell schuf es eine ganz neue Epoche: den **Hellenismus**! Griechische Städtebau-Kunst, Theater und Philosophie verschmolzen mit ägyptischen, persischen und vorderasiatischen Traditionen; **Koine**-Griechisch wurde zur ersten großen Weltsprache (sogar das Neue Testament wurde später auf Koine verfasst!).',
              pitfall: '„Hellenismus“ bedeutet **nicht** „reine griechische Klassik“, sondern genau die **Mischkultur** nach Alexander, in der Griechenland und der Orient zusammenwuchsen.',
              takeaway: 'Politisch zerfiel das Reich in die Diadochenreiche (Ptolemäer, Seleukiden, Antigoniden), kulturell einte der Hellenismus den Osten durch Koine-Griechisch und Kulturmischung.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Nach Alexanders Tod im Jahr 323 v. Chr. blieb sein Weltreich über 300 Jahre lang stabil unter einer einzigen Zentralregierung vereint.',
                answer: false,
                why: 'Ohne erwachsenen Thronfolger zerbrach das Reich rasch in die rivalisierenden **Diadochenreiche** seiner Generäle (u. a. Ptolemäer und Seleukiden).',
              },
            },
            {
              title: 'Alexandria: Weltwunder Pharos & das Google der Antike',
              text: 'Keine Stadt verkörperte den Geist des Hellenismus strahlender als das von Alexander 331 v. Chr. am Nildelta gegründete **Alexandria**. Unter den Ptolemäer-Königen wuchs sie zur größten Metropole des Mittelmeers: Über 100 Meter hoch ragte der **Leuchtturm von Pharos** (eines der Sieben Weltwunder der Antike) in den Himmel. Das geistige Herz war das **Museion** (Forschungszentrum — Ursprung unseres Wortes „Museum“!) mit der legendären **Bibliothek von Alexandria**. Hunderttausende Papyrusrollen aus aller Welt wurden dort gesammelt, kopiert und übersetzt (darunter die **Septuaginta**, die griechische Übersetzung der hebräischen Bibel). Hier verfasste **Euklid** das Lehrbuch der Geometrie, hier maß **Eratosthenes** die Erde, und **Aristarch von Samos** vermutete schon 1.800 Jahre vor Kopernikus, dass die Erde um die Sonne kreist!',
              analogy: 'Die Bibliothek von Alexandria war das analoge „Internet & Forschungsinstitut“ der Antike — jedes Schiff im Hafen musste Bücher zum Abschreiben vorlegen!',
              takeaway: 'Alexandria wurde mit dem Pharos und seiner Bibliothek zum weltweiten Zentrum hellenistischer Wissenschaft und Kultur.',
              check: {
                type: 'choice',
                q: 'Welche Einrichtung machte das ptolemäische Alexandria zum bedeutendsten Wissenschaftszentrum der hellenistischen Welt?',
                options: [
                  'Das Museion mit der großen Bibliothek von Alexandria',
                  'Die Volksversammlung auf dem Hügel Pnyx',
                  'Der Römische Senat auf dem Kapitol',
                ],
                correct: 0,
                why: 'Im **Museion** und der **Bibliothek von Alexandria** forschten Gelehrte wie Euklid und Eratosthenes auf Basis hunderttausender Papyrusrollen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Elf Jahre, die die Weltkarte veränderten — und 300 Jahre Hellenismus.',
              diagram: {
                type: 'timeline',
                title: 'Alexander der Große & Hellenismus',
                events: [
                  { when: '338 v. Chr.', label: 'Philipp II. siegt bei Chaironeia' },
                  { when: '336 v. Chr.', label: 'Alexander wird König (mit 20)' },
                  { when: '333 v. Chr.', label: 'Sieg bei Issos' },
                  { when: '331 v. Chr.', label: 'Alexandria & Sieg bei Gaugamela' },
                  { when: '326 v. Chr.', label: 'Vormarsch bis zum Indus' },
                  { when: '323 v. Chr.', label: 'Tod in Babylon (Diadochenkämpfe)' },
                  { when: '30 v. Chr.', label: 'Ende des Ptolemäerreichs (Kleopatra)' },
                ],
              },
            },
            {
              caption: 'Aus einem Weltreich werden drei große hellenistische Nachfolgereiche.',
              diagram: {
                type: 'hierarchy',
                title: 'Zerfall von Alexanders Reich (Diadochenreiche)',
                root: 'Alexanders Weltreich († 323 v. Chr.)',
                children: [
                  { label: 'Ptolemäerreich', children: ['Ägypten & Alexandria', 'Bibliothek & Kleopatra VII.'] },
                  { label: 'Seleukidenreich', children: ['Syrien, Mesopotamien & Persien', 'Größtes Teilreich im Osten'] },
                  { label: 'Antigonidenreich', children: ['Makedonien & Griechenland', 'Stammland Alexanders'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum war Alexanders kultureller Einfluss nach 323 v. Chr. so viel langlebiger als sein kurzlebiges politisches Imperium?',
            steps: [
              'Alexander gründete dutzende Städte nach griechischem Vorbild (viele hießen *Alexandria*) mit Theatern, Gymnasien und Märkten bis tief nach Zentralasien.',
              'Griechische Händler, Soldaten und Gelehrte vermischten sich mit lokalen Eliten — **Koine**-Griechisch wurde zur gemeinsamen Sprache für Verwaltung, Handel und Wissenschaft.',
              'Als Rom später den Osten eroberte, übernahm es diese hellenistische Bildungs- und Stadtkultur, statt sie auszulöschen.',
            ],
            answer: 'Das Reich zerbrach an Erbstreitigkeiten, aber **Sprache (Koine), Städte und Wissenschaft (Alexandria)** formten über Jahrhunderte einen gemeinsamen Kulturraum.',
          },
          labs: [
            {
              type: 'map',
              region: 'world',
              mode: 'quiz',
              focus: 'TR,EG,IQ,IR,PK,IN',
              ask: 'Verfolge Alexanders gewaltigen Feldzug auf der Weltkarte! Finde Kleinasien (TR), Ägypten/Alexandria (EG), Mesopotamien/Babylon (IQ), das persische Kernland (IR), das Indus-Gebiet (PK) und Indien (IN).',
            },
            {
              type: 'map',
              region: 'europe',
              mode: 'explore',
              focus: 'MK,GR,TR',
              ask: 'Starte an Alexanders Ausgangsbasis im Europa-Atlas: Makedonien (MK) nördlich von Griechenland (GR) und der Übergang nach Kleinasien (TR).',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Verfolge Alexanders Feldzug von West nach Ost und bringe die fünf Stationen in die richtige historische Reihenfolge.',
              items: [
                'Thronbesteigung in Makedonien nach Philipp II. (336 v. Chr.)',
                'Erster großer Sieg gegen Dareios III. bei Issos in Kleinasien (333 v. Chr.)',
                'Gründung Alexandrias in Ägypten und Entscheidungssieg bei Gaugamela (331 v. Chr.)',
                'Vorstoß bis zum Indus-Fluss am Rand Indiens (326 v. Chr.)',
                'Rückkehr und früher Tod Alexanders in Babylon (323 v. Chr.)',
              ],
              hints: ['Makedonien → Kleinasien → Ägypten/Mesopotamien → Indus → Tod in Babylon.'],
              explain: 'In nur 13 Regierungsjahren durchquerte Alexander den gesamten Nahen und Mittleren Osten bis zum Indus und starb 323 v. Chr. in Babylon.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Unterscheide sauber zwischen dem **Klassischen Griechenland (5. Jh. v. Chr.)** und dem **Hellenismus (ab 336 v. Chr.)**.',
              groups: ['Klassisches Griechenland', 'Hellenismus (nach Alexander)'],
              items: [
                { text: 'Autonome kleine Stadtstaaten (Athen, Sparta) als Machtzentren', group: 0 },
                { text: 'Große Flächen-Monarchien der Diadochen (Ptolemäer, Seleukiden)', group: 1 },
                { text: 'Verschmelzung griechischer und orientalisch-ägyptischer Kultur', group: 1 },
                { text: 'Koine als Weltsprache & Forschung im Museion von Alexandria', group: 1 },
                { text: 'Direkte Demokratie in der Athener Ekklesia auf dem Höhepunkt', group: 0 },
                { text: 'Perserkriege (Marathon, Salamis) zur Abwehr Persiens', group: 0 },
              ],
              hints: ['Kleine Poleis vs. kosmopolitische Großreiche zwischen Ägypten und Indien!'],
              explain: 'Der Hellenismus ersetzte die kleine Polis-Welt durch große, multikulturelle Monarchien mit griechischer Bildungssprache.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die wichtigsten Fakten zu Alexander und dem Hellenismus.',
              text: 'In seiner Jugend wurde Alexander vom Philosophen {{1}} unterrichtet. Nach Alexanders Tod 323 v. Chr. teilten seine Generäle — die {{2}} — das Reich auf. Im gesamten Osten wurde {{3}}-Griechisch zur gemeinsamen Verkehrs- und Bildungssprache, und {{4}} in Ägypten beherbergte die größte Bibliothek der Antike.',
              gaps: [['Aristoteles'], ['Diadochen'], ['Koine'], ['Alexandria']],
              distractors: ['Sokrates', 'Ephoren'],
              hints: ['Gründer des Lykeion; „Nachfolger“; Gemeingriechisch; Hafenstadt am Nildelta.'],
              explain: 'Aristoteles, Diadochen, Koine und Alexandria verbinden Philosophie, Eroberung und hellenistische Weltkultur.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Kurzportrait über Alexander den Großen und Alexandria stimmt eine Aussage nicht. Finde sie!',
              steps: [
                'Alexander nutzte die makedonische Phalanx mit langen Sarissa-Lanzen und besiegte das Perserreich unter Dareios III.',
                'Unter den Ptolemäern entstand in Alexandria der Leuchtturm von Pharos und das Museion mit seiner riesigen Bibliothek.',
                'Alexanders Weltreich bestand nach seinem Tod 323 v. Chr. friedlich geeint fort, bis es direkt an Napoleon fiel.',
              ],
              errorIndex: 2,
              fixes: [
                'Alexanders Reich zerfiel unmittelbar nach 323 v. Chr. in die rivalisierenden **Diadochenreiche**, die später schrittweise vom **Römischen Reich** erobert wurden (Ägypten 30 v. Chr.)!',
                'Die Ptolemäer regierten nicht in Ägypten, sondern in Spanien.',
                'Alexander kämpfte nie gegen Persien, sondern gegen Rom.',
              ],
              correctFix: 0,
              hints: ['Was geschah nach 323 v. Chr. mit Alexanders Reich — und welche Macht übernahm später den Mittelmeerraum?'],
              explain: 'Das Reich zerbrach sofort in die Diadochenreiche; das letzte (Ägypten unter Kleopatra VII.) fiel 30 v. Chr. an Rom.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über den Hellenismus und die Bibliothek von Alexandria sind richtig?',
              options: [
                'Kleopatra VII. war die letzte Herrscherin der hellenistischen Ptolemäer-Dynastie in Ägypten',
                'In Alexandria forschten unter anderem Euklid (Geometrie) und Eratosthenes (Erdmessung)',
                'In Alexandria wurde die hebräische Bibel ins Griechische übersetzt (Septuaginta)',
                'Alexander der Große eroberte Rom und zerstörte Karthago',
              ],
              correct: [0, 1, 2],
              hints: ['In welche Himmelsrichtung zog Alexander — nach Westen Richtung Rom oder nach Osten Richtung Persien und Indien?'],
              explain: 'Alexander zog nach Osten bis zum Indus; mit Rom und Karthago führte er nie Krieg. Die ersten drei Punkte zeigen die Strahlkraft Alexandrias.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sant-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest 2: Philosophie, Wissenschaft, Kultur & Hellenismus',
      intro: 'Teste dein Wissen über Vorsokratiker, Sokrates/Platon/Aristoteles, Eratosthenes, Theater & Akropolis sowie Alexander den Großen.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes Schlüsselkonzept dem passenden Themenfeld aus Stufe 2 zu.',
          groups: ['Philosophie & Wissenschaft', 'Theater & Architektur', 'Alexander & Hellenismus'],
          items: [
            { text: 'Vom Mythos zum Logos & Demokrits Atomlehre', group: 0 },
            { text: 'Eratosthenes’ Erdmessung & Archimedes’ Hebelgesetz', group: 0 },
            { text: 'Tragödie (Katharsis) & Aristophanes’ Komödie', group: 1 },
            { text: 'Dorische, Ionische & Korinthische Säulen + Polychromie', group: 1 },
            { text: 'Gaugamela (331 v. Chr.) & Vorstoß bis zum Indus', group: 2 },
            { text: 'Diadochenreiche, Koine & Bibliothek von Alexandria', group: 2 },
          ],
          hints: ['Ordne sauber nach Denken/Forschen, Kunst/Bauen und Weltreich/Kulturmischung.'],
        },
        {
          type: 'order',
          prompt: 'Ordne diese vier geistigen und historischen Wegmarken chronologisch vom ältesten zum jüngsten.',
          items: [
            'Vorsokratiker in Milet suchen natürliche Ursachen / Logos (6. Jh. v. Chr.)',
            'Prozess und Tod des Sokrates in Athen (399 v. Chr.)',
            'Tod Alexanders des Großen in Babylon & Beginn der Diadochenzeit (323 v. Chr.)',
            'Eratosthenes berechnet den Erdumfang in Alexandria (ca. 240 v. Chr.)',
          ],
          hints: ['Milet (6. Jh.) → klassisches Athen (399) → Alexander (323) → hellenistisches Alexandria (~240).'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die fehlenden Namen und Begriffe aus Stufe 2.',
          text: 'Platon gründete in Athen die {{1}}, während sein Schüler Aristoteles das Lykeion eröffnete und die Methode der Beobachtung ({{2}}) stärkte. Nach Alexanders Tod wurde {{3}}-Griechisch zur gemeinsamen Bildungssprache der hellenistischen Welt.',
          gaps: [['Akademie'], ['Empirie'], ['Koine']],
          distractors: ['Agora', 'Agoge'],
          hints: ['Platons berühmte Schule; Erfahrungsforschung; Gemeingriechisch.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über antike Wissenschaft und Kultur stimmen nach aktuellem Forschungsstand?',
          options: [
            'Griechische Tempel wie der Parthenon waren ursprünglich farbig bemalt (Polychromie)',
            'Gebildete Griechen wussten bereits im 4./3. Jh. v. Chr., dass die Erde eine Kugel ist',
            'Das Theater von Epidauros nutzte die Hanglage für außergewöhnliche Akustik',
            'Im antiken Athen durften ausschließlich Frauen im Theater auftreten',
          ],
          correct: [0, 1, 2],
          hints: ['Wer spielte im griechischen Theater alle Rollen — auch die weiblichen?'],
        },
        {
          type: 'spotError',
          prompt: 'Entlarve den Fehler in dieser Zusammenfassung zu Stufe 2.',
          steps: [
            'Sokrates hinterfragte Scheinwissen durch gezielte Dialogfragen (Mäeutik).',
            'Archimedes von Syrakus entdeckte das Hebelgesetz und das Auftriebsprinzip.',
            'Hellenismus nennt man die Zeit vor den Perserkriegen, als die griechischen Städte strikt isoliert ohne jeden Kontakt zum Orient lebten.',
          ],
          errorIndex: 2,
          fixes: [
            'Der **Hellenismus** begann erst **nach Alexander dem Großen** (ab 336/323 v. Chr.) und zeichnete sich gerade durch die **Verschmelzung griechischer und orientalischer Kultur** aus!',
            'Archimedes lebte in Sparta und war ein Komödiendichter.',
            'Sokrates gründete die Bibliothek von Alexandria.',
          ],
          correctFix: 0,
          hints: ['Wann begann der Hellenismus, und was machte ihn kulturell aus?'],
        },
      ],
    }),
    project: {
      title: 'Ausstellungskonzept: „Vom Mythos zum Logos — Griechenlands geistiges Erbe“',
      brief: 'Du kuratierst eine kleine Sonderausstellung mit 4 Themenräumen, die Besuchern zeigt, warum griechische Philosophie, Wissenschaft, Theater und der Hellenismus unsere moderne Welt mitgeformt haben (ca. 14–18 Sätze).',
      steps: [
        'Raum 1 (Denken): Erkläre den Schritt vom Mythos zum Logos und stelle Sokrates, Platon und Aristoteles mit je einem prägnanten Kernbegriff vor.',
        'Raum 2 (Messen & Erfinden): Zeige anhand von Eratosthenes (Erdumfang) und Archimedes (Hebel/Auftrieb), wie verblüffend weit antike Wissenschaft war — und entlarve den Flache-Erde-Mythos.',
        'Raum 3 (Stadt & Bühne): Verbinde Tragödie/Komödie mit der bunten Akropolis (Polychromie & Säulenordnungen) und vergiss den realen Alltag (Oikos/Ausschluss) nicht.',
        'Raum 4 (Weltkultur): Erkläre, wie Alexander und die Bibliothek von Alexandria griechisches Wissen durch den Hellenismus und Koine weltweit verbreiteten.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Klare Darstellung von Logos, Sokrates, Platon und Aristoteles', points: 3 },
        { criterion: 'Präzise Erklärung von Eratosthenes und Archimedes (inkl. Kugelgestalt)', points: 2 },
        { criterion: 'Anschauliche Verbindung von Theater, Polychromie/Säulen und Alltag', points: 2 },
        { criterion: 'Überzeugende Einordnung von Alexander, Diadochen, Koine und Alexandria', points: 3 },
      ],
      solution:
        'Raum 1 — Vom Mythos zum Logos: Im 6. Jh. v. Chr. hörten Denker wie Thales und Demokrit in Kleinasien auf, Naturphänomene nur mit Göttern zu erklären, und suchten vernünftige Ursachen (Logos). In Athen vollendete die Kette Sokrates–Platon–Aristoteles diese Revolution: Sokrates prüfte Meinungen durch Fragen (Mäeutik), Platon suchte in der Akademie hinter dem Sinnenschein ewige Ideen (Höhlengleichnis), und Aristoteles begründete im Lykeion Logik und beobachtende Empirie. Raum 2 — Wissenschaft ohne Satellit: Der Mythos einer antiken „flachen Erde“ wird hier direkt widerlegt: Eratosthenes berechnete um 240 v. Chr. über Sonnen-Schattenwinkel zwischen Syene und Alexandria den Erdumfang auf rund 40.000 km; fast zeitgleich formulierte Archimedes Hebelgesetz und Auftriebsprinzip. Raum 3 — Das echte bunte Athen: Eine farbige Rekonstruktion des Parthenon zeigt die vergessene Polychromie neben den drei Säulenordnungen Dorisch, Ionisch und Korinthisch. Daneben wird das Dionysos-Theater als politisches Forum vorgestellt — von Sophokles’ moralischen Konflikten (Katharsis) bis zu Aristophanes’ Satire — gerahmt von den klaren sozialen Grenzen des Oikos. Raum 4 — Alexandria & Hellenismus: Nach Alexanders Zug bis zum Indus zerfiel sein Reich zwar in die Diadochenreiche, doch im Hellenismus verbanden Koine-Griechisch, neue Städte und das Museion mit der Bibliothek von Alexandria griechisches und orientalisches Wissen für die gesamte Nachwelt.',
    },
  };

  // -------------------------------------------------------------------
  // STUFE 3: Von der Römischen Republik zum Kaiserreich
  // -------------------------------------------------------------------
  const s3: Stage = {
    id: 'sant-st3',
    name: 'Stufe 3: Von der Römischen Republik zum Kaiserreich',
    goal: 'Die Verfassung der Römischen Republik (SPQR), den Aufstieg zur Mittelmeermacht in den Punischen Kriegen gegen Hannibal sowie den dramatischen Umbruch über Caesar bis zu Augustus’ Prinzipat meistern.',
    sheet: `# Antike Stufe 3 – Spickzettel: Republik, Hannibal, Caesar & Augustus

- **SPQR (Senatus Populusque Romanus):** Nach dem Sturz der Könige (**509 v. Chr.**) gründet Rom die **Res publica**. Zwei Sicherungsprinzipien gegen Alleinherrschaft: **Annuität** (Amtszeit 1 Jahr) & **Kollegialität** (mind. 2 gleichberechtigte Amtsträger mit gegenseitigem Veto). Notfallamt **Diktator**: maximal **6 Monate**!
- **Institutionen & Ständekämpfe:** **2 Konsuln** (Staat/Heer), **Senat** (~300 Ex-Beamte auf Lebenszeit, faktisches Machtzentrum), **Volksversammlungen** (nach Vermögen gewichtet), **Cursus honorum** (Quästor → Ädil → Prätor → Konsul). **Plebejer** erkämpfen gegen **Patrizier** unverletzliche **Volkstribunen** (mit Vetorecht) und das **Zwölftafelgesetz (ca. 450 v. Chr.)**.
- **Punische Kriege (Rom vs. Karthago):**
  - 1. Krieg (264–241): Enterbrücke **Corvus** → Sizilien erste römische Provinz.
  - 2. Krieg (218–201): **Hannibal** überquert **218 v. Chr.** die **Alpen**, vernichtet Rom bei **Cannae (216)** — doch Rom hält durch (*Fabius Cunctator*) und **Scipio Africanus** siegt **202 bei Zama**.
  - 3. Krieg (149–146): Zerstörung Karthagos (146 v. Chr.) → Mittelmeer wird Roms **Mare Nostrum**.
- **Krise der Republik:** Sklaven-**Latifundien** verdrängen Kleinbauern → verarmtes Proletariat; Scheitern der **Gracchen**; **Heeresreform des Marius** (~107 v. Chr.) schafft **Klientelheere**, die Feldherren statt dem Staat gehorchen.
- **Caesar & Augustus:** **Caesar** überschreitet **49 v. Chr.** den **Rubikon** → Bürgerkrieg → *Dictator perpetuo* → ermordet an den **Iden des März (15. März 44 v. Chr.)**. Adoptivsohn **Octavian** siegt **31 v. Chr. bei Actium** (gegen Antonius & Kleopatra) und begründet **27 v. Chr.** als **Augustus** das **Prinzipat** (*Princeps* = „Erster Bürger“): republikanische Fassade, faktisches Kaiserreich!`,
    lessons: [
      {
        id: 'sant-l7',
        title: 'SPQR — Wie die Römische Republik funktionierte',
        goal: 'Die genialen Machtkontrollen der Römischen Republik (Annuität, Kollegialität, Senat, Konsuln, Volkstribunen) sowie die Ständekämpfe und das Zwölftafelgesetz sicher erklären.',
        set: makeSet('sant-l7-set', now, {
          kind: 'general',
          topic: 'SPQR: Verfassung der Römischen Republik, Ständekämpfe & Zwölftafelgesetz',
          intro: 'Noch heute prangen die vier Buchstaben SPQR auf Roms Gullydeckeln und Gebäuden. Fast 500 Jahre lang lenkte eine raffiniert ausbalancierte Republik ohne König den Aufstieg einer kleinen Tiber-Stadt zur Weltmacht.',
          style: 'discovery',
          format: 'workshop',
          glossary: [
            { term: 'SPQR', def: 'Senatus Populusque Romanus — „Senat und Volk von Rom“, das Staatssymbol der Republik.' },
            { term: 'Annuität', def: 'Prinzip, dass reguläre Staatsämter (z. B. Konsul) nur für genau ein Jahr vergeben wurden.' },
            { term: 'Kollegialität', def: 'Prinzip, dass Ämter stets doppelt oder mehrfach besetzt waren — jeder konnte gegen Kollegen sein Veto einlegen.' },
            { term: 'Volkstribun', def: 'Unverletzlicher Vertreter der Plebejer mit mächtigem Vetorecht gegen Beschlüsse von Senat und Beamten.' },
          ],
          hook: {
            title: 'Erst schätzen: Wie lange durfte ein römischer „Diktator“ regieren?',
            text: 'Heute verbinden wir mit dem Wort **Diktator** jahrelange Willkürherrschaft. Doch erfunden wurde das Amt in der Römischen Republik als streng begrenztes **Notfall-Instrument** bei tödlicher Kriegsgefahr! Wie viele **Monate** durfte ein römischer Diktator maximal im Amt bleiben, bevor er seine Macht zwingend wieder abgeben musste?',
            analogy: 'Wie ein Feuerlöscher hinter Glas: nur für den äußersten Notfall gedacht und strikt befristet!',
            check: {
              type: 'estimate',
              q: 'Maximale legale Amtszeit eines Diktators in der klassischen Römischen Republik:',
              min: 1,
              max: 60,
              step: 1,
              unit: 'Monate',
              answer: 6,
              tolerance: 1,
              why: 'Ein römischer Diktator durfte seine Vollmacht maximal **6 Monate** ausüben — das berühmte Vorbild **Cincinnatus** trat sogar schon nach 16 Tagen freiwillig wieder ab und kehrte an seinen Pflug zurück!',
            },
          },
          bites: [
            {
              title: 'Nie wieder ein König! SPQR, Annuität & Kollegialität',
              text: 'Der Sage nach wurde Rom 753 v. Chr. von Romulus gegründet und zuerst von Königen regiert. Nach dem Sturz des letzten etruskischen Königs um **509 v. Chr.** schworen die Römer: **Nie wieder ein König!** Stattdessen gründeten sie die **Res publica** („öffentliche Sache“), symbolisiert durch **SPQR** (*Senatus Populusque Romanus* — Senat und Volk von Rom). Um jeden Rückfall in die Alleinherrschaft zu verhindern, banden sie alle regulären Ämter an zwei eiserne Sicherungen: **Annuität** (Amtszeit genau **1 Jahr**) und **Kollegialität** (immer mindestens **2 gleichberechtigte Amtsträger**, etwa **2 Konsuln**, von denen jeder die Entscheidung des anderen per **Veto** stoppen konnte!). Nur in höchster Staatsnot ernannte man einen **Diktator** — streng befristet auf maximal **6 Monate**.',
              analogy: 'Annuität und Kollegialität wirken wie ein doppelter Sicherheitsschlüssel am Atomkoffer: Niemand dreht allein — und nach zwölf Monaten muss der Schlüssel wieder abgegeben werden.',
              takeaway: 'Die Republik sicherte sich gegen Alleinherrschaft durch Annuität (1 Jahr), Kollegialität (mind. 2 Amtsträger mit Veto) und ein auf 6 Monate begrenztes Notfallamt.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was bedeuteten die beiden Verfassungsprinzipien Annuität und Kollegialität in der Römischen Republik?',
                options: [
                  'Begrenzung regulärer Ämter auf 1 Jahr und Besetzung durch mindestens 2 gleichberechtigte Amtsträger',
                  'Erbliche Thronfolge auf Lebenszeit für die älteste Senatorenfamilie',
                  'Verlosung aller Ämter unter allen Frauen und Sklaven Roms',
                ],
                correct: 0,
                why: '**Annuität** (von *annus* = Jahr) begrenzte die Dauer, **Kollegialität** verhinderte durch gegenseitige Kontrolle den Missbrauch durch eine Einzelperson.',
              },
            },
            {
              title: 'Mischverfassung: Konsuln, Senat, Volksversammlungen & Cursus honorum',
              text: 'Das Machtgefüge Roms vereinte drei Elemente: An der Spitze führten die **2 Konsuln** den Staat und das Heer. Im Zentrum stand der **Senat** — rund 300 erfahrene ehemalige hohe Beamte auf Lebenszeit. Formal durfte der Senat nur „Ratschläge“ (*Senatus consulta*) geben, doch dank seines gewaltigen Ansehens und seiner Kontrolle über Staatskasse und Außenpolitik war er das wahre **Machtzentrum Roms**! Die **Volksversammlungen** wählten die Beamten und stimmten über Gesetze ab — allerdings **nicht** wie in Athen nach Kopfzahl, sondern nach **Vermögensklassen** (Zenturien): Die Reichen stimmten zuerst und hatten die Mehrheit, bevor die Ärmsten überhaupt drankamen! Wer Konsul werden wollte, musste stufenweise die Ämterlaufbahn des **Cursus honorum** durchlaufen: **Quästor** (Finanzen) → **Ädil** (Stadt/Spiele) → **Prätor** (Rechtsprechung) → **Konsul**.',
              pitfall: 'Die Römische Republik war **keine moderne Demokratie** nach dem Prinzip „eine Person, eine Stimme“, sondern eine von adligen Familien (**Nobilität**) gelenkte Mischverfassung!',
              takeaway: 'Konsuln (Spitze), Senat (faktisches Machtzentrum) und nach Vermögen gewichtete Volksversammlungen bildeten Roms stabile, aber elitäre Mischverfassung.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'In den römischen Volksversammlungen hatte die Stimme eines mittellosen Tagelöhners stets exakt dasselbe Gewicht wie die Stimme eines reichen Großgrundbesitzers.',
                answer: false,
                why: 'In der wichtigsten Versammlung (Zenturiatskomitien) wurde nach **Vermögensklassen** abgestimmt — die wohlhabenden Klassen verfügten zusammen bereits über die Mehrheit.',
              },
            },
            {
              title: 'Ständekämpfe, Volkstribunen & das Zwölftafelgesetz (ca. 450 v. Chr.)',
              text: 'Die frühe Republik war zerrissen vom jahrhundertelangen **Ständekampf** zwischen zwei Gruppen: den adligen Großgrundbesitzern (**Patriziern**), die alle Ämter und die Rechtsprechung monopolisierten, und dem breiten Volk der Bauern, Handwerker und Händler (**Plebejern**), die zwar im Heer bluteten, aber kaum Rechte hatten. Die Plebejer erfanden eine geniale gewaltfreie Waffe: die **Secessio plebis** — sie zogen einfach geschlossen aus Rom aus und legten Wirtschaft und Militär lahm! Schritt für Schritt erkämpften sie zwei Meilensteine der Rechtsgeschichte: eigene **Volkstribunen** (ab 494 v. Chr.), deren Person heilig und unverletzlich war und die mit einem einzigen **„Veto!“** („Ich verbiete!“) jeden Beamtenbeschluss stoppen konnten — sowie um **450 v. Chr.** das **Zwölftafelgesetz**, das erste öffentlich auf dem Forum aufgeschriebene Recht Roms gegen patrizische Richterwillkür!',
              analogy: 'Die *Secessio plebis* war der erste erfolgreiche Generalstreik der Weltgeschichte — und das Zwölftafelgesetz das erste öffentliche Gesetzbuch, auf das sich jeder Bürger berufen konnte.',
              takeaway: 'In den Ständekämpfen erkämpften die Plebejer Volkstribunen mit Vetorecht, das schriftliche Zwölftafelgesetz (~450 v. Chr.) und schließlich den Zugang zum Konsulat.',
              check: {
                type: 'choice',
                q: 'Warum war das Zwölftafelgesetz (ca. 450 v. Chr.) ein so großer Erfolg für die Plebejer?',
                options: [
                  'Erstmals wurde das Recht öffentlich aufgeschrieben und schützte vor geheimer patrizischer Richterwillkür',
                  'Es schaffte den Senat und alle römischen Gerichte vollständig ab',
                  'Es verlieh den Karthagern das römische Bürgerrecht',
                ],
                correct: 0,
                why: 'Zuvor kannten und deuteten nur patrizische Priester und Richter das mündliche Gewohnheitsrecht — das **Zwölftafelgesetz** schuf erstmals Rechtssicherheit für alle Bürger.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die politischen Organe der Römischen Republik und ihre gegenseitige Kontrolle.',
              diagram: {
                type: 'hierarchy',
                title: 'Machtarchitektur der Römischen Republik (SPQR)',
                root: 'Res publica (SPQR)',
                children: [
                  { label: '2 Konsuln', children: ['1 Jahr (Annuität)', 'Gegenseitiges Veto'] },
                  { label: 'Senat (~300 Mitglieder)', children: ['Auf Lebenszeit', 'Finanzen & Außenpolitik'] },
                  { label: 'Volksversammlungen', children: ['Wählen Beamte', 'Beschließen Gesetze'] },
                  { label: 'Volkstribunen', children: ['Schutz der Plebejer', 'Vetorecht & Unverletzlichkeit'] },
                ],
              },
            },
            {
              caption: 'Die klassische politische Karriereleiter eines Römers — Stufe für Stufe nach oben.',
              diagram: {
                type: 'flow',
                title: 'Der Cursus honorum (Ämterlaufbahn)',
                steps: [
                  'Quästor (Finanzen & Kasse)',
                  'Ädil (Märkte, Straßen & Spiele)',
                  'Prätor (Rechtsprechung & Gerichte)',
                  'Konsul (Staatsführung & Heer)',
                ],
              },
            },
          ],
          example: {
            problem: 'Warum lobte der griechische Historiker Polybios die römische Verfassung als nahezu unbesiegbare „Mischverfassung“?',
            steps: [
              'Sie verband ein **monarchisches** Element (die 2 Konsuln für rasche Führung im Krieg), ein **aristokratisches** Element (den erfahrenen Senat für langfristige Strategie) und ein **demokratisches** Element (Volksversammlungen und Volkstribunen).',
              'Keine einzelne Gruppe konnte ohne die anderen dauerhaft regieren — die Konsuln brauchten den Senat fürs Geld und das Volk für Gesetze und Truppen.',
              'Solange der innere Konsens hielt, machte genau diese Balance Rom nach außen extrem belastbar — selbst nach katastrophalen Niederlagen.',
            ],
            answer: 'Die Kombination aus **Handlungsfähigkeit (Konsuln)**, **Erfahrung (Senat)** und **Bürgereinbindung (Volk/Tribunen)** schuf eine ungewöhnlich stabile Republik.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Aufbau der Römischen Republik & Ständekämpfe',
              mode: 'view',
              events: [
                { year: -753, title: 'Mythische Gründung Roms', summary: 'Romulus und Remus — Beginn der römischen Zeitrechnung (ab urbe condita).' },
                { year: -509, title: 'Beginn der Römischen Republik', summary: 'Vertreibung des letzten Königs; Einführung von Konsulat und SPQR.' },
                { year: -494, title: 'Erste Secessio plebis & Volkstribunen', summary: 'Plebejer erkämpfen eigene unverletzliche Schutzbeamte mit Vetorecht.' },
                { year: -450, title: 'Zwölftafelgesetz', summary: 'Erste schriftliche Kodifizierung des römischen Rechts auf dem Forum.' },
                { year: -367, title: 'Leges Liciniae Sextiae', summary: 'Plebejer erhalten regulären Zugang zum höchsten Staatsamt, dem Konsulat.' },
                { year: -287, title: 'Lex Hortensia', summary: 'Beschlüsse der Plebejerversammlung werden für das gesamte römische Volk bindend.' },
              ],
              ask: 'Verfolge den über 200 Jahre dauernden Ausbau der Republik und die rechtliche Gleichstellung der Plebejer.',
            },
          ],
          tasks: [
            makeLabelTask(
              'Beschrifte die vier zentralen Säulen in der Machtarchitektur der Römischen Republik.',
              {
                type: 'hierarchy',
                title: 'Organe der Römischen Republik',
                root: 'Res publica (SPQR)',
                children: [
                  { label: '2 Konsuln (Spitze)' },
                  { label: 'Senat (Finanzen & Außenpolitik)' },
                  { label: 'Volksversammlungen (Wahl & Gesetze)' },
                  { label: 'Volkstribunen (Vetorecht)' },
                ],
              },
              [1, 2, 3, 4],
              ['Welche vier Institutionen balancierten sich unter dem Dach von SPQR aus?'],
              'Konsuln, Senat, Volksversammlungen und Volkstribunen bildeten die tragende Mischverfassung Roms.',
            ),
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die vier regulären Stationen der römischen Ämterlaufbahn (**Cursus honorum**) vom Einstieg bis zur Spitze in die richtige Reihenfolge.',
              items: [
                'Quästor (Finanz- und Kassenverwaltung)',
                'Ädil (Marktaufsicht, Straßen & öffentliche Spiele)',
                'Prätor (Rechtsprechung und Gerichtsvorsitz)',
                'Konsul (höchste Staats- und Heeresführung)',
              ],
              hints: ['Finanzen → Stadt/Spiele → Recht → oberste Führung.'],
              explain: 'Der Cursus honorum stellte sicher, dass Konsuln bereits jahrelange Verwaltungs-, Justiz- und Führungserfahrung mitbrachten.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes Stichwort dem passenden Baustein der Römischen Republik zu.',
              groups: ['Sicherungen gegen Alleinherrschaft', 'Adel & Staatsführung', 'Erfolge der Plebejer (Ständekämpfe)'],
              items: [
                { text: 'Annuität (1 Jahr) & Kollegialität (mind. 2 Amtsträger)', group: 0 },
                { text: 'Notfall-Diktator streng begrenzt auf maximal 6 Monate', group: 0 },
                { text: 'Patrizier & Senat (ca. 300 Ex-Beamte auf Lebenszeit)', group: 1 },
                { text: '2 Konsuln mit Oberbefehl über Staat und Legionen', group: 1 },
                { text: 'Volkstribunen mit Unverletzlichkeit & Vetorecht', group: 2 },
                { text: 'Zwölftafelgesetz (~450 v. Chr.) & Secessio plebis', group: 2 },
              ],
              hints: ['Schutzregeln, Führungsorgane oder hart erkämpfte Rechte der Plebejer?'],
              explain: 'Gerade das Zusammenspiel aus Machtbegrenzung, Senatserfahrung und plebejischen Schutzrechten machte Rom über Jahrhunderte stabil.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zur Römischen Republik.',
              text: 'Die Abkürzung {{1}} steht für „Senat und Volk von Rom“. Gegen Alleinherrschaft galten das Prinzip der {{2}} (Amtszeit ein Jahr) und der Kollegialität. Um 450 v. Chr. sicherte das öffentlich aufgestellte {{3}} erstmals Rechtssicherheit gegen patrizische Willkür.',
              gaps: [['SPQR'], ['Annuität'], ['Zwölftafelgesetz']],
              distractors: ['Ostrakismos', 'Prinzipat'],
              hints: ['Vier Buchstaben; von lateinisch *annus* (Jahr); zwölf Gesetzestafeln auf dem Forum.'],
              explain: 'SPQR, Annuität und Zwölftafelgesetz sind die wichtigsten Kernbegriffe der frühen Republik.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den gravierenden Fehler in diesem Kurzüberblick zur Römischen Republik!',
              steps: [
                'Um 509 v. Chr. schaffte Rom das Königtum ab und errichtete die Res publica.',
                'Volkstribunen waren unverletzlich und konnten mit ihrem Veto Beschlüsse zum Schutz der Plebejer stoppen.',
                'In Kriegszeiten ernannte Rom einen Diktator, der das Recht hatte, unbegrenzt bis zu seinem Lebensende ohne Kontrolle zu regieren.',
              ],
              errorIndex: 2,
              fixes: [
                'In der klassischen Republik war das Notfallamt des Diktators streng auf maximal **6 Monate** befristet — erst Caesar brach 44 v. Chr. als *Dictator perpetuo* diese Regel!',
                'Volkstribunen durften nur in Sparta gewählt werden.',
                'Die Römische Republik wurde von zwei erblichen Königen regiert.',
              ],
              correctFix: 0,
              hints: ['Wie lange durfte ein regulärer republikanischer Diktator im Amt bleiben?'],
              explain: 'Die 6-Monats-Grenze war eine zentrale Sicherung der Republik — ihr Bruch im 1. Jh. v. Chr. markierte den Tod der Republik.',
            },
          ],
        }),
      },
      {
        id: 'sant-l8',
        title: 'Punische Kriege & Hannibal über die Alpen',
        goal: 'Roms dreiteiligen Existenzkampf gegen Karthago nachvollziehen, Hannibals Alpenzug und Cannae taktisch einordnen und verstehen, warum Rom dennoch zur Herrin des Mittelmeers (Mare Nostrum) aufstieg.',
        set: makeSet('sant-l8-set', now, {
          kind: 'general',
          topic: 'Punische Kriege (264–146 v. Chr.), Hannibal & Roms Aufstieg zur Mittelmeermacht',
          intro: 'Ein Feldherr mit Kriegselefanten in den eisigen Alpen, die blutigste Niederlage der römischen Geschichte — und ein Satz, der 2.000 Jahre überlebte: In den drei Punischen Kriegen entschied sich, wem das Mittelmeer gehören würde.',
          style: 'classic',
          format: 'story',
          glossary: [
            { term: 'Punier', def: 'Römische Bezeichnung für die Karthager (abgeleitet von ihren phönizischen Vorfahren).' },
            { term: 'Corvus', def: '„Rabe“ — drehbare römische Enterbrücke mit Eisendorn, die Seeschlachten in Enterkämpfe verwandelte.' },
            { term: 'Fabius Cunctator', def: '„Der Zauderer“ — römischer Stratege, der offene Schlachten gegen Hannibal mied und ihn zermürbte.' },
            { term: 'Mare Nostrum', def: '„Unser Meer“ — stolze römische Bezeichnung für das vollständig kontrollierte Mittelmeer.' },
          ],
          bites: [
            {
              title: '1. Punischer Krieg (264–241 v. Chr.): Landmacht erobert das Meer',
              text: 'Nachdem Rom ganz Italien geeint hatte, stieß es an der Südspitze auf einen übermächtigen Rivalen: **Karthago** (im heutigen Tunesien), eine reiche phönizische Handels- und Seemacht mit Kolonien in Nordafrika, Spanien und Westsizilien. **264 v. Chr.** entzündete sich der **1. Punische Krieg** am Streit um **Sizilien**. Das Problem: Karthago besaß die beste Kriegsflotte des Mittelmeers, Rom war eine reine Landmacht! Doch die Römer zeigten verblüffende Lernfähigkeit: Nach dem Vorbild eines gestrandeten karthagischen Wracks bauten sie in Rekordzeit über hundert Kriegsschiffe und erfanden eine geniale Waffe — den **Corvus** („Rabe“), eine bewegliche **Enterbrücke** mit Eisenspitze. Sie rammten sie ins gegnerische Deck und ließen ihre überlegenen Legionäre hinüberstürmen! Nach 23 verlustreichen Jahren siegte Rom **241 v. Chr.** und machte **Sizilien** zu seiner allerersten außeritalischen **Provinz**.',
              analogy: 'Mit dem Corvus zwang Rom den Weltmeister im Segeln dazu, mitten auf dem Meer einen Ringkampf nach römischen Landregeln auszutragen.',
              takeaway: 'Durch blitzschnellen Flottenbau und die Enterbrücke (Corvus) besiegte Rom die Seemacht Karthago 241 v. Chr. und gewann Sizilien als erste Provinz.',
              check: {
                type: 'choice',
                q: 'Mit welchem technischen Trick glich die Landmacht Rom im 1. Punischen Krieg Karthagos Überlegenheit zur See aus?',
                options: [
                  'Mit der Enterbrücke „Corvus“, die Seeschlachten in Nahkämpfe römischer Legionäre verwandelte',
                  'Mit dampfbetriebenen Eisenschiffen aus Griechenland',
                  'Indem Rom den 1. Punischen Krieg ausschließlich in den Alpen austrug',
                ],
                correct: 0,
                why: 'Der **Corvus** verankerte feindliche Schiffe und ermöglichte den römischen Legionären den Enterkampf wie an Land.',
              },
            },
            {
              title: '2. Punischer Krieg: Hannibal über die Alpen (218) & Cannae (216)',
              text: 'Karthago schuf sich in Spanien eine neue Machtbasis — und dort wuchs Roms gefährlichster Gegner heran: **Hannibal Barkas**. Als **218 v. Chr.** der **2. Punische Krieg** ausbrach, rechnete Rom mit einem Angriff über See. Stattdessen tat Hannibal das scheinbar Unmögliche: Er marschierte von Spanien durch Südfrankreich und im Spätherbst **218 v. Chr.** mit zehntausenden Söldnern, Reiterei und **37 Kriegselefanten** über die verschneiten **Alpen** direkt nach Norditalien! Trotz schwerer Verluste im Gebirge überraschte er die Römer völlig und vernichtete ein Heer nach dem anderen. Der Höhepunkt war die **Schlacht bei Cannae (216 v. Chr.)**: Obwohl fast doppelt unterlegen, ließ Hannibal sein Zentrum gezielt zurückweichen, schloss die römische Armee mit seinen Flügeln ein (**doppelte Umfassung**) und rieb rund 50.000 Römer an einem einzigen Tag auf — die schwerste Katastrophe der römischen Geschichte.',
              analogy: 'Hannibals Taktik bei Cannae gilt noch heute an Militärakademien als Lehrbuchbeispiel: Er verwandelte die schiere Masse des Gegners in eine Falle, aus der niemand mehr das Schwert heben konnte.',
              takeaway: 'Hannibals Alpenüberquerung (218) und die Einkesselung bei Cannae (216 v. Chr.) brachten die Römische Republik an den Rand des Untergangs.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Bei der Schlacht von Cannae (216 v. Chr.) besiegte Hannibal die zahlenmäßig überlegenen Römer durch eine meisterhafte doppelte Umfassung.',
                answer: true,
                why: 'Bei **Cannae** lockte Hannibal die dichten römischen Reihen tief in sein nachgebendes Zentrum und umschloss sie von beiden Flanken und im Rücken.',
              },
            },
            {
              title: 'Roms Durchhaltewille, Zama (202) & Karthagos Ende (146 v. Chr.)',
              text: 'Jeder andere Staat der Antike hätte nach Cannae um Frieden gebettelt — nicht so Rom! Der Senat verbot sogar das öffentliche Wehklagen, hob neue Legionen aus und verfolgte die Zermürbungstaktik von **Fabius Cunctator** („dem Zauderer“): keine offenen Feldschlachten mehr gegen das Genie Hannibal, sondern Abschneiden seines Nachschubs und Halten der italischen Städte. Gleichzeitig schnitt der junge römische Feldherr **Scipio** Karthago in Spanien den Nachschub ab und landete kühn direkt in Nordafrika! Hannibal musste Italien nach 15 ungeschlagenen Jahren verlassen — und verlor **202 v. Chr.** gegen Scipio (nun **Scipio Africanus**) die Entscheidungsschlacht bei **Zama**. Fünfzig Jahre später drängte der alte Senator **Cato** jede Rede mit seinem berühmten Satz: *„Im Übrigen bin ich der Meinung, dass Karthago zerstört werden muss.“* Im **3. Punischen Krieg (149–146 v. Chr.)** wurde Karthago dem Erdboden gleichgemacht — im selben Jahr zerstörte Rom auch Korinth. Das Mittelmeer war fortan **Mare Nostrum** („unser Meer“).',
              pitfall: 'Hannibal zog zwar 15 Jahre ungeschlagen durch Italien, konnte aber die stark befestigte Stadt **Rom selbst niemals erobern**, weil seine Belagerungsmittel und die Unterstützung der italischen Städte fehlten.',
              takeaway: 'Roms Zähigkeit (Fabius), Scipios Gegenangriff (Zama 202) und die Zerstörung Karthagos (146 v. Chr.) machten Rom zur unangefochtenen Herrin des Mittelmeers.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Wie zwang Rom den in Italien jahrelang ungeschlagenen Hannibal schließlich zum Rückzug und zur Niederlage bei Zama (202 v. Chr.)?',
                options: [
                  'Durch Zermürbung in Italien und Scipios Gegenangriff auf Karthagos Basen in Spanien und Nordafrika',
                  'Durch einen Friedensvertrag, in dem Rom Italien freiwillig an Karthago abtrat',
                  'Durch ein Militärbündnis mit Alexander dem Großen',
                ],
                correct: 0,
                why: 'Während **Fabius** Hannibal in Italien isolierte, nahm **Scipio Africanus** Spanien ein und bedrohte Karthago direkt — das zwang Hannibal zur Rückkehr nach Afrika und in die Schlacht von **Zama**.',
              },
            },
          ],
          figures: [
            {
              caption: 'Über ein Jahrhundert Machtkampf zwischen Rom und Karthago um die Herrschaft im Mittelmeer.',
              diagram: {
                type: 'timeline',
                title: 'Die drei Punischen Kriege (264–146 v. Chr.)',
                events: [
                  { when: '264 v. Chr.', label: 'Start 1. Punischer Krieg (Sizilien)' },
                  { when: '241 v. Chr.', label: 'Roms Seesieg — Sizilien erste Provinz' },
                  { when: '218 v. Chr.', label: 'Hannibal überquert die Alpen' },
                  { when: '216 v. Chr.', label: 'Katastrophe von Cannae' },
                  { when: '202 v. Chr.', label: 'Scipio siegt bei Zama' },
                  { when: '146 v. Chr.', label: 'Zerstörung Karthagos & Korinths' },
                ],
              },
            },
            {
              caption: 'Zwei Großmächte im Vergleich: Warum Karthagos taktische Genialität gegen Roms Systemtiefe nicht reichte.',
              diagram: {
                type: 'compare',
                title: 'Rom vs. Karthago im 2. Punischen Krieg',
                columns: [
                  {
                    title: 'Karthago & Hannibal',
                    items: [
                      'Reiche Handels- & Seemacht in Nordafrika',
                      'Professionelles Söldnerheer (teuer, schwer ersetzbar)',
                      'Überragendes taktisches Genie (Hannibal)',
                      'Schwäche: Kaum Nachschub in Italien, wenige italische Überläufer',
                    ],
                  },
                  {
                    title: 'Römische Republik',
                    items: [
                      'Bürger- und Bundesgenossenheer (riesige Reserven)',
                      'Eiserner politischer Wille des Senats nach Cannae',
                      'Lernfähige Strategie (Fabius’ Zermürbung, Scipio)',
                      'Stärke: Treue der meisten mittelitalischen Städte',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum verlor Hannibal den 2. Punischen Krieg, obwohl er in Italien über ein Jahrzehnt lang keine große Feldschlacht verlor?',
            steps: [
              'Hannibal hoffte, nach Cannae würden fast alle römischen Bundesgenossen in Italien zu ihm überlaufen — doch die meisten Kernstädte blieben Rom treu.',
              'Rom kämpfte mit einem **Bürger- und Bundesgenossenheer** aus enormen Bevölkerungsreserven, während Karthago teure Söldner schwer über See nachschicken konnte.',
              'Indem **Scipio** den Krieg nach Spanien und dann vor die Tore Karthagos trug, verlor Hannibal die strategische Initiative und unterlag 202 v. Chr. bei **Zama**.',
            ],
            answer: 'Schlachten zu gewinnen reicht nicht, wenn der Gegner die **strategische Ausdauer, größere Reserven und sichere Bündnisse** besitzt!',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'explore',
              focus: 'ES,FR,CH,IT',
              ask: 'Verfolge im Europa-Atlas den kühnen Landweg Hannibals im Jahr 218 v. Chr.: Von der Basis Spanien (ES) durch Südfrankreich (FR) über die Alpen (FR/CH/IT) hinab nach Italien (IT)!',
            },
            {
              type: 'timeline',
              title: 'Punische Kriege — Chronologie-Quiz',
              mode: 'quiz',
              events: [
                { year: -264, title: 'Beginn 1. Punischer Krieg', summary: 'Streit um Sizilien; Rom baut eine Flotte mit Enterbrücke (Corvus).' },
                { year: -241, title: 'Sizilien wird erste römische Provinz', summary: 'Karthago verliert den 1. Punischen Krieg.' },
                { year: -218, title: 'Hannibals Alpenüberquerung', summary: 'Überraschungsmarsch mit Kriegselefanten nach Norditalien.' },
                { year: -216, title: 'Schlacht bei Cannae', summary: 'Hannibals berühmte doppelte Umfassung — Roms schwerste Niederlage.' },
                { year: -202, title: 'Schlacht bei Zama', summary: 'Scipio Africanus besiegt Hannibal in Nordafrika.' },
                { year: -146, title: 'Zerstörung Karthagos', summary: 'Ende des 3. Punischen Krieges — das Mittelmeer wird Roms Mare Nostrum.' },
              ],
              ask: 'Ordne die sechs Schlüsseljahre der Punischen Kriege chronologisch im Zeitleisten-Trainer!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Bringe die entscheidenden Stationen der **Punischen Kriege** in die richtige zeitliche Reihenfolge.',
              items: [
                'Rom besiegt Karthago im 1. Punischen Krieg und macht Sizilien zur ersten Provinz (241 v. Chr.)',
                'Hannibal marschiert von Spanien aus über die Alpen nach Italien (218 v. Chr.)',
                'Hannibal vernichtet das römische Heer bei Cannae durch doppelte Umfassung (216 v. Chr.)',
                'Scipio Africanus besiegt Hannibal in der Entscheidungsschlacht bei Zama (202 v. Chr.)',
                'Im 3. Punischen Krieg zerstört Rom Karthago vollständig (146 v. Chr.)',
              ],
              hints: ['Sizilien → Alpen → Cannae → Zama → Zerstörung Karthagos.'],
              explain: 'In gut hundert Jahren (264–146 v. Chr.) wandelte sich Rom vom italischen Regionalstaat zur uneingeschränkten Mittelmeermacht.',
            },
            {
              type: 'scenario',
              prompt: 'August 216 v. Chr.: Die Schreckensbotschaft von **Cannae** erreicht Rom — rund 50.000 Römer sind gefallen, Hannibal steht in Süditalien! Du sprichst im Senat über Roms Überlebensstrategie.',
              start: 'p1',
              meters: [
                { id: 'moral', label: 'Moral & Einheit', init: 45, min: 0, max: 100 },
                { id: 'ressourcen', label: 'Kriegskraft', init: 40, min: 0, max: 100 },
              ],
              nodes: [
                {
                  id: 'p1',
                  text: 'Erste Entscheidung: Panik droht die Stadt zu lähmen. Wie soll der Senat auf die Katastrophe von Cannae reagieren?',
                  choices: [
                    {
                      text: 'Friedensverhandlungen ablehnen, sofort neue Legionen ausheben und Hannibals Strategie durch Zermürbung (Fabius-Taktik) ausbremsen.',
                      next: 'p2',
                      score: 2,
                      feedback: 'Historisch exakt Roms Weg! Indem Rom offene Feldschlachten gegen das Genie Hannibal meidet, gewinnt es Zeit und stabilisiert seine Bundesgenossen.',
                      effects: { moral: 25, ressourcen: 20 },
                    },
                    {
                      text: 'Die letzten verbliebenen Truppen sofort in noch eine offene Feldschlacht direkt gegen Hannibal werfen.',
                      next: 'p2',
                      score: 0,
                      feedback: 'Riskanter Fehler! In offenen Feldschlachten ist Hannibal taktisch überlegen — noch eine Einkesselung wäre das Ende Roms.',
                      effects: { moral: -20, ressourcen: -25 },
                    },
                  ],
                },
                {
                  id: 'p2',
                  text: 'Jahre später hält Hannibal noch immer Süditalien, doch seine Truppen schrumpfen. Wie erzielst du endlich die strategische Wende?',
                  choices: [
                    {
                      text: 'Scipio nach Spanien und dann direkt nach Nordafrika schicken, um Karthagos Nachschub abzuschneiden und Hannibal aus Italien herauszuzwingen.',
                      score: 2,
                      feedback: 'Strategischer Volltreffer! Karthago muss Hannibal zur Verteidigung der Heimat zurückrufen — bei Zama (202 v. Chr.) triumphiert Rom.',
                      effects: { moral: 25, ressourcen: 25 },
                    },
                    {
                      text: 'Alle Häfen schließen und abwarten, bis Hannibal freiwillig nach Spanien zurückkehrt.',
                      score: 0,
                      feedback: 'Zu passiv: Ohne Druck auf Spanien und Karthago selbst bleibt der Krieg endlos stecken.',
                      effects: { moral: -10, ressourcen: -15 },
                    },
                  ],
                },
              ],
              hints: ['Denke an Fabius Cunctator (Zermürbung) und Scipios Gegenangriff in Spanien/Nordafrika!'],
              explain: 'Roms Überleben beruhte auf strategischer Geduld (Fabius) kombiniert mit kühner Initiative an Karthagos empfindlichster Stelle (Scipio).',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die vier zentralen Fachbegriffe und Daten zu den Punischen Kriegen.',
              text: 'Im 1. Punischen Krieg nutzte Rom die Enterbrücke {{1}}. Im Herbst {{2}} v. Chr. überquerte Hannibal die Alpen und siegte zwei Jahre später vernichtend bei {{3}}. Die Entscheidung des 2. Punischen Krieges brachte jedoch Scipios Sieg bei {{4}} (202 v. Chr.).',
              gaps: [['Corvus', 'Rabe'], ['218'], ['Cannae'], ['Zama']],
              distractors: ['Salamis', '49'],
              hints: ['„Rabe“; Alpenjahr; Umfassungsschlacht 216; Entscheidungsschlacht in Nordafrika.'],
              explain: 'Corvus, 218, Cannae und Zama markieren die dramatische Kurve vom Aufstieg über die Krise bis zum Triumph Roms.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Kurzbericht über den 2. Punischen Krieg stimmt ein Satz ganz und gar nicht. Finde ihn!',
              steps: [
                'Hannibal marschierte 218 v. Chr. von Spanien aus über die Alpen mit Infanterie, Reiterei und Kriegselefanten nach Italien.',
                'Bei Cannae (216 v. Chr.) fügte er der Römischen Republik die schwerste Niederlage ihrer Geschichte zu.',
                'Unmittelbar nach Cannae eroberte Hannibal die Stadt Rom, brannte den Senat nieder und beendete die Römische Republik.',
              ],
              errorIndex: 2,
              fixes: [
                'Hannibal eroberte **Rom niemals** — die Stadt war stark befestigt, Rom hielt durch und besiegte ihn schließlich 202 v. Chr. bei **Zama**!',
                'Hannibal war ein römischer Konsul.',
                'Cannae lag in Griechenland am Golf von Korinth.',
              ],
              correctFix: 0,
              hints: ['Hat Hannibal jemals die Stadt Rom eingenommen?'],
              explain: 'Obwohl der Schreckensruf „Hannibal ante portas“ (Hannibal vor den Toren) berühmt wurde, gelang ihm die Einnahme Roms nie.',
            },
            {
              type: 'multi',
              prompt: 'Welche Folgen hatten die Punischen Kriege (264–146 v. Chr.) für Rom und das Mittelmeer?',
              options: [
                'Sizilien wurde nach dem 1. Punischen Krieg die erste außeritalische Provinz Roms',
                'Nach der Zerstörung Karthagos (und Korinths) 146 v. Chr. beherrschte Rom das Mittelmeer („Mare Nostrum“)',
                'Gewaltige Kriegsbeute, Steuereinnahmen und Sklavenmassen strömten nach Italien — und lösten bald soziale Spannungen aus',
                'Karthago eroberte im 3. Punischen Krieg ganz Italien und Griechenland',
              ],
              correct: [0, 1, 2],
              hints: ['Wer wurde 146 v. Chr. völlig zerstört?'],
              explain: 'Rom siegte total — doch genau der riesige Reichtum und die Millionen neuer Untertanen stürzten die alte Stadtstaats-Republik bald in ihre schwerste innere Krise.',
            },
          ],
        }),
      },
      {
        id: 'sant-l9',
        title: 'Krise der Republik, Julius Caesar & Augustus’ Prinzipat',
        goal: 'Die sozialen und militärischen Ursachen des Niedergangs der Republik erklären, Caesars Rubikon-Übergang und Ermordung einordnen und verstehen, wie Augustus das Kaiserreich klug als „Prinzipat“ tarnte.',
        set: makeSet('sant-l9-set', now, {
          kind: 'general',
          topic: 'Krise der Republik, Julius Caesar (Rubikon) & Augustus’ Prinzipat',
          intro: 'Rom besiegte jede äußere Macht — und zerbrach dann von innen heraus. Ausgerechnet der spektakuläre Erfolg der Republik schuf Generäle, die mächtiger wurden als der Staat selbst.',
          style: 'classic',
          format: 'detective',
          glossary: [
            { term: 'Latifundien', def: 'Riesige, meist mit Sklaven betriebene landwirtschaftliche Großgüter der reichen Oberschicht.' },
            { term: 'Klientelheer', def: 'Berufsarmee seit Marius’ Reform, die nicht mehr dem Senat, sondern ihrem besoldenden Feldherrn loyal ist.' },
            { term: 'Rubikon', def: 'Kleiner Grenzfluss in Norditalien: Ihn 49 v. Chr. mit bewaffneten Truppen zu überschreiten bedeutete Bürgerkrieg.' },
            { term: 'Prinzipat', def: 'Von Augustus 27 v. Chr. geschaffene Herrschaftsform: formal Republik, faktisch Alleinherrschaft des „Ersten Bürgers“ (Princeps).' },
          ],
          bites: [
            {
              title: 'Das Paradox des Erfolgs: Latifundien, Gracchen & Marius’ Klientelheere',
              text: 'Die Eroberung des Mittelmeers sprengte die kleine Republik von innen. Weil römische Kleinbauern jahrelang im Krieg dienten, verwilderten ihre Höfe, während reiche Senatoren gewaltige Großgüter (**Latifundien**) zusammenkauften und billig von hunderttausenden Kriegsgefangenen (**Sklaven**) bewirtschaften ließen. Die ruinierten Bauern strömten besitzlos nach Rom ins verarmte **Proletariat**. Als die Volkstribunen **Tiberius und Gaius Gracchus** (133–121 v. Chr.) Land an die Armen verteilen wollten, wurden beide erschlagen — politische Gewalt zog in Rom ein! Gleichzeitig fehlten nun freie Bauern als Soldaten. Um **107 v. Chr.** öffnete Feldherr **Gaius Marius** mit seiner **Heeresreform** die Legionen für Besitzlose als bezahlte **Berufssoldaten**, denen der General am Dienstende Land versprach. Die fatale Folge: Diese **Klientelheere** gehorchten nicht mehr der Republik, sondern dem Feldherrn, der sie bezahlte!',
              analogy: 'Die römische Verfassung war wie ein Ruderboot, das man für einen Dorfsee gebaut hatte — plötzlich sollte es einen Ozeandampfer tragen, und die Planken brachen.',
              takeaway: 'Bauernverarmung durch Sklaven-Latifundien und Marius’ Berufsarmeen (Klientelheere) machten ehrgeizige Generäle mächtiger als den Senat.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche schwerwiegende politische Nebenwirkung hatte die Heeresreform des Gaius Marius um 107 v. Chr.?',
                options: [
                  'Die neuen Berufssoldaten waren für Sold und Landversorgung von ihrem Feldherrn abhängig — so entstanden loyale Klientelheere',
                  'Rom schaffte sämtliche Legionen ab und führte nur noch diplomatische Verhandlungen',
                  'Sklaven wurden automatisch zu römischen Konsuln gewählt',
                ],
                correct: 0,
                why: 'Wer seine Soldaten bezahlte und nach dem Dienst mit Ackerland versorgte, konnte sie notfalls auch **gegen Rom selbst** führen — der Nährboden der Bürgerkriege!',
              },
            },
            {
              title: '„Der Würfel ist gefallen!“ — Julius Caesar, Rubikon & Iden des März',
              text: 'In diesem Machtkampf stieg ein brillanter Politiker und Stratege auf: **Gaius Julius Caesar**. Er bildete zunächst das informelle Machtbündnis des **1. Triumvirats** mit Pompeius und Crassus, eroberte in acht Jahren das gesamte **Gallien** (58–51 v. Chr.) und gewann so ungeheuren Reichtum und eine fanatisch treue Armee. Als der misstrauische Senat ihm befahl, sein Heer aufzulösen und als Privatmann nach Rom zurückzukehren, traf Caesar am 10. Januar **49 v. Chr.** die historische Entscheidung: Mit den Worten *„Alea iacta est“* („Der Würfel ist gefallen“) überschritt er mit einer Legion den Grenzfluss **Rubikon** — offener **Bürgerkrieg**! Caesar siegte über Pompeius und die Senatspartei, reformierte Kalender und Schulden, ließ sich aber Anfang **44 v. Chr.** zum **Dictator perpetuo** (Diktator auf Lebenszeit) erklären. Das brach das letzte Tabu der Republik: Am **15. März 44 v. Chr.** (den **Iden des März**) erstachen Senatoren um **Brutus und Cassius** ihn in einer Senatssitzung.',
              pitfall: 'Die Mörder Caesars glaubten, mit seinem Tod würde die alte Republik automatisch wieder aufleben — stattdessen stürzten sie Rom nur in den letzten, noch blutigeren Bürgerkrieg!',
              takeaway: 'Caesars Rubikon-Übergang (49) beendete faktisch die alte Republik; seine Ermordung am 15. März 44 v. Chr. rettete sie nicht mehr.',
              check: {
                type: 'tf',
                statement: 'Durch die Ermordung Julius Caesars am 15. März 44 v. Chr. kehrte Rom dauerhaft zu einer friedlichen, stabilen Adelsrepublik zurück.',
                answer: false,
                why: 'Genau das Gegenteil trat ein: Es folgte ein neuer Bürgerkrieg, aus dem Caesars Adoptivsohn **Octavian (Augustus)** als erster römischer Kaiser hervorging.',
              },
            },
            {
              title: 'Augustus’ Geniestreich: Das Prinzipat (27 v. Chr.)',
              text: 'Caesars 18-jähriger Großneffe und Adoptivsohn **Octavian** setzte sich in den Machtkämpfen nach 44 v. Chr. eiskalt durch und besiegte **31 v. Chr.** in der Seeschlacht bei **Actium** seinen letzten Rivalen Marcus Antonius und Ägyptens Königin **Kleopatra VII.**. Doch Octavian beging nicht Caesars tödlichen Fehler! Statt den verhassten Titel „König“ oder „Diktator auf Lebenszeit“ anzunehmen, gab er **27 v. Chr.** formal alle Sondervollmachten an den Senat zurück — und ließ sich den bescheidenen Ehrentitel **Princeps** („Erster Bürger“) und **Augustus** („der Erhabene“) verleihen. Nach außen schien die Republik weiterzuleben: Senat, Konsuln und Ämter bestanden fort. Hinter der Kulisse aber vereinte Augustus dauerhaft den **Oberbefehl über fast alle Legionen (Imperium)** und die **Amtsgewalt eines Volkstribunen** (Vetorecht & Unverletzlichkeit). Dieses raffinierte System heißt **Prinzipat** — die Geburtsstunde des **Römischen Kaiserreichs**!',
              contrast: {
                myth: '„Julius Caesar war der erste römische Kaiser.“',
                reality: 'Caesar war **Diktator der späten Republik** (und starb 44 v. Chr. genau wegen seines offenen Griffs nach Dauerherrschaft). Der erste römische Kaiser war sein Adoptivsohn **Augustus** ab **27 v. Chr.**!',
                why: 'Der deutsche Titel „Kaiser“ (und „Zar“) leitet sich zwar vom Familiennamen *Caesar* ab, den alle späteren Herrscher übernahmen — politisch aber begründete erst Augustus das Kaisertum.',
              },
              takeaway: 'Augustus begründete 27 v. Chr. mit dem Prinzipat das Römische Kaiserreich, indem er faktische Alleinherrschaft klug hinter republikanischen Formen verbarg.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum überlebte Augustus’ Herrschaft (Prinzipat) 41 Jahre lang stabil, während Caesar kurz nach seiner Ernennung zum „Diktator auf Lebenszeit“ ermordet wurde?',
                options: [
                  'Augustus wahrte formal die republikanischen Institutionen (Senat, Konsuln) und nannte sich bescheiden „Princeps“ statt Diktator',
                  'Augustus übergab das gesamte Heer an die Volksversammlung und zog sich nach Griechenland zurück',
                  'Augustus schaffte den Senat am ersten Tag gewaltsam ab und krönte sich zum König',
                ],
                correct: 0,
                why: 'Durch die **republikanische Fassade** des Prinzipats wahrte der Senat sein Gesicht, während Augustus Militär und Vetorecht fest in der Hand hielt.',
              },
            },
          ],
          figures: [
            {
              caption: 'Ursachen-Fischgräte: Warum die Römische Republik im 1. Jahrhundert v. Chr. zerbrach.',
              diagram: {
                type: 'fishbone',
                title: 'Warum die Römische Republik scheiterte',
                effect: 'Ende der Republik',
                causes: [
                  { label: 'Agrarkrise', items: ['Sklaven-Latifundien', 'Verarmte Kleinbauern'] },
                  { label: 'Militär', items: ['Marius’ Berufsheer', 'Klientelheere loyaler Generäle'] },
                  { label: 'Politik', items: ['Mord an den Gracchen', 'Machtkämpfe (Triumvirat, Bürgerkrieg)'] },
                  { label: 'Struktur', items: ['Stadtstaats-Verfassung', 'Überfordert mit Weltreich'] },
                ],
              },
            },
            {
              caption: 'Zwei Wege zur Alleinherrschaft — warum der eine tödlich endete und der andere ein Weltreich trug.',
              diagram: {
                type: 'compare',
                title: 'Julius Caesar vs. Augustus',
                columns: [
                  {
                    title: 'Julius Caesar († 44 v. Chr.)',
                    items: [
                      'Überschritt 49 v. Chr. den Rubikon (Bürgerkrieg)',
                      'Titel: Dictator perpetuo (auf Lebenszeit)',
                      'Brüskierte Senat und republikanische Tabus offen',
                      'Folge: Ermordung an den Iden des März (44 v. Chr.)',
                    ],
                  },
                  {
                    title: 'Augustus (27 v. Chr. – 14 n. Chr.)',
                    items: [
                      'Siegte 31 v. Chr. bei Actium (gegen Antonius & Kleopatra)',
                      'Titel: Princeps („Erster Bürger“) & Augustus',
                      'Ließ Senat & Konsuln als Fassade weiterarbeiten',
                      'Folge: 41 Jahre Frieden & Beginn der Kaiserzeit (Prinzipat)',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Was machte das Überschreiten des winzigen Baches Rubikon am 10. Januar 49 v. Chr. zu einem weltgeschichtlichen Tabubruch?',
            steps: [
              'Nach römischem Gesetz endete am **Rubikon** die Provinz Gallien — kein Statthalter durfte diese Grenze mit bewaffneten Legionen Richtung Rom überqueren.',
              'Hätte Caesar sein Heer aufgelöst, hätten seine politischen Gegner im Senat ihn sofort vor Gericht gestellt und vernichtet.',
              'Mit dem Schritt über den Rubikon stellte Caesar seine persönliche Macht und seine Legionen offen **über das Gesetz der Republik** — es gab kein Zurück mehr.',
            ],
            answer: 'Deshalb bedeutet die Redewendung **„den Rubikon überschreiten“** bis heute: einen unumkehrbaren, folgenschweren Schritt wagen!',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              preset: 'roemisches-reich',
              ask: 'Schau im Römischen-Reich-Atlas auf Schritt 1 (**44 v. Chr. — Ende der Republik unter Caesar**): Sieh dir an, wie riesig das Reich durch Gallien, Spanien und Griechenland bereits geworden war!',
            },
            {
              type: 'timeline',
              title: 'Untergang der Republik & Aufstieg des Kaiserreichs',
              mode: 'quiz',
              events: [
                { year: -133, title: 'Reformversuch des Tiberius Gracchus', summary: 'Versuch der Landreform für verarmte Bauern endet blutig.' },
                { year: -107, title: 'Heeresreform des Gaius Marius', summary: 'Entstehung von Berufsarmeen (Klientelheeren).' },
                { year: -58, title: 'Beginn von Caesars Gallischem Krieg', summary: 'Caesar unterwirft in acht Jahren Gallien und gewinnt Macht und Reichtum.' },
                { year: -49, title: 'Übergang über den Rubikon', summary: '„Alea iacta est“ — Ausbruch des Bürgerkriegs zwischen Caesar und Pompeius.' },
                { year: -44, title: 'Ermordung Caesars (Iden des März)', summary: 'Senatoren erstechen den Dictator perpetuo am 15. März.' },
                { year: -31, title: 'Seeschlacht bei Actium', summary: 'Octavian besiegt Marcus Antonius und Kleopatra VII.' },
                { year: -27, title: 'Beginn von Augustus’ Prinzipat', summary: 'Octavian erhält den Titel Augustus — Geburt des Römischen Kaiserreichs.' },
              ],
              ask: 'Trainiere die dichte Ereigniskette von den Gracchen bis zu Augustus’ Prinzipat!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Ordne die fünf Schlüsselereignisse vom Niedergang der Republik bis zur Gründung des Kaiserreichs chronologisch.',
              items: [
                'Marius’ Heeresreform schafft Berufssoldaten und Klientelheere (ca. 107 v. Chr.)',
                'Julius Caesar überschreitet mit einer Legion den Rubikon (49 v. Chr.)',
                'Senatoren ermorden Caesar an den Iden des März (15. März 44 v. Chr.)',
                'Octavian besiegt Marcus Antonius und Kleopatra bei Actium (31 v. Chr.)',
                'Octavian begründet als Augustus das Prinzipat (27 v. Chr.)',
              ],
              hints: ['Heeresreform → Rubikon → Ermordung Caesars → Actium → Prinzipat.'],
              explain: 'In acht Jahrzehnten verwandelte sich Rom von der Krisenrepublik über Bürgerkriege in das stabile Prinzipat des Augustus.',
            },
            {
              type: 'connect',
              afterBite: 0,
              prompt: 'Verknüpfe die Ursache-Wirkungs-Kette, die die Römische Republik von innen aushöhlte.',
              nodes: [
                { id: 'latifundien', label: 'Sklaven-Latifundien' },
                { id: 'bauern', label: 'Verarmung der Kleinbauern' },
                { id: 'marius', label: 'Marius’ Berufsheer (107 v. Chr.)' },
                { id: 'klientel', label: 'Loyale Klientelheere & Bürgerkriege' },
              ],
              edgeKinds: [{ id: 'fuehrt', label: 'führt zu' }],
              expected: [
                { from: 'latifundien', to: 'bauern', kind: 'fuehrt' },
                { from: 'bauern', to: 'marius', kind: 'fuehrt' },
                { from: 'marius', to: 'klientel', kind: 'fuehrt' },
              ],
              hints: ['Welche wirtschaftliche Veränderung ruinierte die Bauern, erzwang eine Heeresreform und schuf private Feldherren-Armeen?'],
              explain: 'Großgüter verdrängten Kleinbauern → Mangel an Bauernsoldaten → Berufsheer des Marius → Feldherrenheere sprengen die Republik.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zum Übergang von der Republik zum Kaiserreich.',
              text: 'Mit dem Überschreiten des Grenzflusses {{1}} begann Caesar 49 v. Chr. den Bürgerkrieg. Am 15. März 44 v. Chr., den {{2}}, wurde er ermordet. Sein Adoptivsohn Octavian begründete 27 v. Chr. als Augustus das {{3}}, indem er sich bescheiden {{4}} („Erster Bürger“) nannte.',
              gaps: [['Rubikon'], ['Iden des März'], ['Prinzipat'], ['Princeps']],
              distractors: ['Tiber', 'Ostrakismos'],
              hints: ['Norditalienischer Grenzfluss; Datum 15. März; Herrschaftsform ab 27 v. Chr.; Titel „Erster Bürger“.'],
              explain: 'Rubikon, Iden des März, Prinzipat und Princeps markieren den historischen Scharnierpunkt der römischen Geschichte.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den weit verbreiteten Geschichtsmythos in diesem kurzen Text!',
              steps: [
                'Nach der Eroberung Galliens überschritt Caesar 49 v. Chr. den Rubikon und gewann den Bürgerkrieg.',
                'Als erster römischer Kaiser regierte Julius Caesar das Römische Kaiserreich friedlich über vier Jahrzehnte lang.',
                'Erst Octavian sicherte sich nach dem Sieg bei Actium (31 v. Chr.) als Augustus 27 v. Chr. eine dauerhafte Alleinherrschaft im Prinzipat.',
              ],
              errorIndex: 1,
              fixes: [
                'Julius Caesar war **nicht** der erste Kaiser — er war **Diktator** der späten Republik und wurde schon 44 v. Chr. ermordet! Der erste römische Kaiser war **Augustus** ab 27 v. Chr.',
                'Caesar hat Gallien niemals betreten.',
                'Actium war eine Landschlacht in Deutschland.',
              ],
              correctFix: 0,
              hints: ['War Julius Caesar wirklich der erste Kaiser — und regierte er vier Jahrzehnte lang friedlich?'],
              explain: 'Obwohl „Kaiser“ vom Namen *Caesar* stammt, war erst **Augustus** (27 v. Chr. – 14 n. Chr.) der erste römische Kaiser.',
            },
            {
              type: 'multi',
              prompt: 'Welche Merkmale charakterisierten das **Prinzipat** des Augustus ab 27 v. Chr.?',
              options: [
                'Senat, Konsuln und republikanische Ämter blieben nach außen als ehrwürdige Fassade erhalten',
                'Augustus bündelte faktisch den Oberbefehl über das Heer (Imperium) und die Rechte eines Volkstribunen',
                'Augustus vermied bewusst verhasste Titel wie „König“ oder „Diktator auf Lebenszeit“',
                'Augustus löste das gesamte römische Militär auf und führte die direkte Athener Demokratie ein',
              ],
              correct: [0, 1, 2],
              hints: ['Worauf stützte Augustus seine reale Macht im Hintergrund?'],
              explain: 'Genau die kluge Kombination aus republikanischer Form und militärisch-rechtlicher Kontrolle machte das Prinzipat so dauerhaft.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sant-st3-test', now, {
      kind: 'general',
      topic: 'Stufentest 3: Von der Römischen Republik zum Kaiserreich',
      intro: 'Prüfe dein Wissen über SPQR, Ständekämpfe, die Punischen Kriege gegen Hannibal sowie Caesar und Augustus’ Prinzipat.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Wer war historisch gesehen der **erste römische Kaiser** (ab 27 v. Chr.)?',
          answer: {
            type: 'choice',
            value: 'Augustus (Octavian)',
            options: ['Augustus (Octavian)', 'Gaius Julius Caesar', 'Scipio Africanus', 'Gaius Marius'],
          },
          hints: ['Caesars Adoptivsohn, der nach dem Sieg bei Actium (31 v. Chr.) das Prinzipat schuf.'],
          steps: ['Caesar war Diktator der späten Republik († 44 v. Chr.); erst **Augustus** begründete 27 v. Chr. mit dem Prinzipat das Kaiserreich.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jeden Begriff der richtigen Phase der römischen Geschichte zu.',
          groups: ['Verfassung & Ständekämpfe', 'Punische Kriege', 'Krise, Caesar & Augustus'],
          items: [
            { text: 'Annuität, Kollegialität & Cursus honorum', group: 0 },
            { text: 'Volkstribunen & Zwölftafelgesetz (~450 v. Chr.)', group: 0 },
            { text: 'Corvus-Enterbrücke & erste Provinz Sizilien', group: 1 },
            { text: 'Hannibals Alpenzug (218), Cannae (216) & Zama (202)', group: 1 },
            { text: 'Sklaven-Latifundien & Marius’ Klientelheere', group: 2 },
            { text: 'Rubikon (49), Iden des März (44) & Prinzipat (27)', group: 2 },
          ],
          hints: ['Ordne sauber nach Republik-Aufbau, Kampf gegen Karthago und Umbruch zur Kaiserzeit.'],
        },
        {
          type: 'order',
          prompt: 'Bringe diese vier Wendepunkte Roms in die richtige zeitliche Reihenfolge (vom ältesten zum jüngsten).',
          items: [
            'Schriftliches Zwölftafelgesetz in Rom (ca. 450 v. Chr.)',
            'Hannibals Sieg bei Cannae im 2. Punischen Krieg (216 v. Chr.)',
            'Julius Caesar überschreitet den Rubikon (49 v. Chr.)',
            'Augustus begründet das Prinzipat (27 v. Chr.)',
          ],
          hints: ['450 → 216 → 49 → 27 v. Chr.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die fehlenden Schlüsselbegriffe aus Stufe 3.',
          text: 'In der Römischen Republik konnten {{1}} mit ihrem Vetorecht Beschlüsse zum Schutz der Plebejer blockieren. Durch die Heeresreform des {{2}} entstanden Berufsarmeen, die ihrem Feldherrn treuer waren als dem Senat. Nach dem Sieg bei {{3}} (31 v. Chr.) ebnete sich Octavian den Weg zum Prinzipat.',
          gaps: [['Volkstribunen'], ['Marius', 'Gaius Marius'], ['Actium']],
          distractors: ['Ephoren', 'Cannae'],
          hints: ['Schutzbeamte der Plebejer; Reformer um 107 v. Chr.; Seeschlacht gegen Antonius und Kleopatra.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den historischen Fehler in dieser Übersicht zu Stufe 3.',
          steps: [
            'Die Enterbrücke (Corvus) verhalf Rom im 1. Punischen Krieg zu Seesiegen gegen die Handelsmacht Karthago.',
            'Hannibal zog 218 v. Chr. über die Alpen nach Italien, verlor aber 202 v. Chr. bei Zama gegen Scipio Africanus.',
            'In der klassischen Römischen Republik durfte ein gewählter Konsul unbegrenzt lebenslang allein regieren.',
          ],
          errorIndex: 2,
          fixes: [
            'Es gab stets **zwei gleichberechtigte Konsuln** (Kollegialität), deren reguläre Amtszeit auf genau **1 Jahr** (Annuität) begrenzt war!',
            'Scipio Africanus kämpfte bei Salamis gegen Xerxes.',
            'Der Corvus war ein Gesetzbuch der Plebejer.',
          ],
          correctFix: 0,
          hints: ['Welche beiden Sicherheitsprinzipien galten für das römische Konsulat?'],
        },
      ],
    }),
    project: {
      title: 'Historisches Gutachten: „Warum scheiterte die Römische Republik?“',
      brief: 'Verfasse ein strukturiertes historisches Gutachten (ca. 14–18 Sätze), das erklärt, warum eine fast 500 Jahre lang erfolgreiche Republik im 1. Jahrhundert v. Chr. im Kaiserreich mündete — und welche Rolle äußerer Erfolg dabei spielte.',
      steps: [
        'Erfolgsgeheimnis der Republik: Erkläre kurz, wie SPQR, Annuität, Kollegialität, Ständeausgleich (Volkstribunen/Zwölftafelgesetz) und Zähigkeit im Kampf gegen Hannibal Rom zur Mittelmeermacht machten.',
        'Strukturkrise durch Expansion: Zeige die Kausalkette von Eroberungen → Sklaven-Latifundien → Bauernverarmung → Marius’ Heeresreform → Klientelheere.',
        'Caesar vs. Augustus: Vergleiche Caesars offenen Bruch (Rubikon, Dictator perpetuo, 44 v. Chr.) mit Augustus’ klug getarntem Prinzipat (27 v. Chr.).',
        'Urteil: Nimm begründet Stellung, ob der Untergang der Republik vor allem an einzelnen Machtmenschen (Caesar) oder an tiefen strukturellen Fehlern lag.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Darstellung der republikanischen Ordnung und des Aufstiegs in den Punischen Kriegen', points: 2 },
        { criterion: 'Klare Ursache-Wirkungs-Analyse (Latifundien, Gracchen, Marius, Klientelheere)', points: 3 },
        { criterion: 'Treffender Vergleich zwischen Julius Caesar und Augustus’ Prinzipat', points: 3 },
        { criterion: 'Abgewogenes historisches Urteil (Struktur vs. Einzelpersonen)', points: 2 },
      ],
      solution:
        'Die Römische Republik war über Jahrhunderte erstaunlich stabil: Durch Annuität, Kollegialität, die Mischverfassung aus Konsuln, Senat und Volksversammlungen sowie den rechtlichen Ausgleich in den Ständekämpfen (Volkstribunen, Zwölftafelgesetz) überstand sie selbst Schocks wie Hannibals Sieg bei Cannae und stieg bis 146 v. Chr. zur unangefochtenen Herrin des Mittelmeers auf. Doch gerade dieser gewaltige Erfolg sprengte ihre Grundlagen. Die Verfassung eines überschaubaren Stadtstaats war nicht für ein Weltreich gebaut. Riesige Sklaven-Latifundien verdrängten italische Kleinbauern ins stadtrömische Proletariat; Reformversuche wie die der Gracchen wurden mit Gewalt erstickt. Als Gaius Marius um 107 v. Chr. ein Berufsheer aus Besitzlosen schuf, entstanden Klientelheere, deren Soldaten nicht mehr dem Senat, sondern ihrem General für Sold und Land gehorchten. Julius Caesar war daher weniger der alleinige Zerstörer der Republik als ihr schärfstes Symptom: Sein Rubikon-Übergang (49 v. Chr.) und der Titel „Dictator perpetuo“ machten sichtbar, dass die alte Ordnung bereits tot war — weshalb auch seine Ermordung 44 v. Chr. die Republik nicht mehr belebte. Erst Augustus löste das Problem 27 v. Chr. mit dem Prinzipat: Er ließ Senat und Ämter als respektvolle Fassade bestehen, bündelte aber Militärgewalt und tribunizisches Vetorecht in einer Hand. Strukturelle Überdehnung und Klientelheere hatten das Ende der Republik längst vorgezeichnet; einzelne Akteure bestimmten vor allem Form und Tempo dieses Übergangs.',
    },
  };

  // -------------------------------------------------------------------
  // STUFE 4: Pax Romana, Alltag, Christentum & Spätantike
  // -------------------------------------------------------------------
  const s4: Stage = {
    id: 'sant-st4',
    name: 'Stufe 4: Pax Romana, Alltag, Christentum & Spätantike',
    goal: 'Römische Ingenieurskunst und Rechtskultur in der Pax Romana würdigen, den Aufstieg des Christentums von der Verfolgung bis zur Staatsreligion erklären und Spätantike, 476 n. Chr. sowie das lebendige Erbe der Antike im Alltag verbinden.',
    sheet: `# Antike Stufe 4 – Spickzettel: Kaiserreich, Christentum & Erbe

- **Pax Romana (27 v. Chr. – ca. 180 n. Chr.):** Rund 200 Jahre innerer Frieden, gemeinsame Währung, Fernhandel & Städtebau (u. a. Köln/*Colonia*, Trier, Wien/*Vindobona*). **117 n. Chr.** erreicht das Reich unter **Trajan** seine größte Ausdehnung (Hadrianswall bis Mesopotamien, geschützt durch den **Limes**).
- **Ingenieurskunst & Alltag:** Über **80.000 km** mehrschichtige Pflasterstraßen, **Aquädukte** (Gefälleleitung ohne Pumpen!), wasserfester Beton (**Opus caementicium**, z. B. Pantheon), **Thermen** mit **Hypokausten-Fußbodenheizung**, Kanalisation (*Cloaca Maxima*) & **Kolosseum** (*Panem et circenses*).
- **Römisches Recht & Bürgerrecht:** *Pacta sunt servanda* (Verträge sind einzuhalten), *In dubio pro reo* (Im Zweifel für den Angeklagten), Eigentum vs. Besitz. **212 n. Chr.** (**Constitutio Antoniniana** unter Caracalla): römisches Bürgerrecht für fast alle freien Reichsbewohner.
- **Christentum im Imperium:** Konflikt wegen Ablehnung des **Kaiserkults** (Monotheismus vs. Polytheismus) → Verfolgungen (Nero 64, Diokletian ab 303). **313 n. Chr.:** **Mailänder Vereinbarung** (Konstantin der Große → **Religionsfreiheit/Toleranz**!), **325** Konzil von Nicäa, **330** Gründung **Konstantinopels**. **380 n. Chr.:** **Theodosius I.** macht Christentum zur **Staatsreligion**.
- **Spätantike & Erbe:** **395 n. Chr.** dauerhafte **Reichsteilung** (Westrom vs. Ostrom). Völkerwanderung (Auslöser: **Hunnen**), Wirtschaftskrise & Bürgerkriege → **476 n. Chr.** Absetzung des letzten weströmischen Kaisers (**Romulus Augustulus**) durch **Odoaker**. **Ostrom (Byzanz)** besteht noch fast 1.000 Jahre bis **1453** (*Corpus Iuris Civilis* unter Justinian!).
- **Antike im Alltag heute:** Lateinisches Alphabet & griechische Fachwörter, **Julianischer Kalender** (Juli/August, Schaltjahr), Römisches Recht (BGB/ZGB/ABGB), Demokratie-Idee & Säulen-/Kuppelarchitektur.`,
    lessons: [
      {
        id: 'sant-l10',
        title: 'Pax Romana & Römische Ingenieurskunst',
        goal: 'Die Ausdehnung und Stabilität der Pax Romana auf dem Epochen-Atlas erkunden und erklären, wie Straßen, Aquädukte, Beton, Thermen und das Römische Recht ein Weltreich zusammenhielten.',
        set: makeSet('sant-l10-set', now, {
          kind: 'general',
          topic: 'Pax Romana, Limes, Straßen, Aquädukte, Beton & Römisches Recht',
          intro: '„Alle Wege führen nach Rom“ war keine Floskel, sondern knallharte Infrastruktur: Rund 200 Jahre lang verbanden schnurgerade Straßen, glasklare Wasserleitungen und ein gemeinsames Recht Menschen von Schottland bis zum Euphrat.',
          style: 'discovery',
          format: 'workshop',
          glossary: [
            { term: 'Pax Romana', def: '„Römischer Frieden“ (27 v. Chr. – ca. 180 n. Chr.): rund 200 Jahre innerer Stabilität und Wirtschaftsblüte.' },
            { term: 'Limes', def: 'Befestigte Grenzlinie des Römischen Reiches (z. B. Rhein-Donau-Limes in Germanien mit Wachtürmen und Kastellen).' },
            { term: 'Opus caementicium', def: 'Römischer Gussbeton mit Vulkanasche — extrem tragfähig und sogar unter Wasser aushärtend.' },
            { term: 'Constitutio Antoniniana', def: 'Erlass Kaiser Caracallas (212 n. Chr.), der fast allen freien Reichsbewohnern das römische Bürgerrecht verlieh.' },
          ],
          hook: {
            title: 'Erst schätzen: Wie lang war das römische Hauptstraßennetz?',
            text: 'Von den nebligen Hügeln Britanniens über die Alpen und den Rhein bis in die Wüsten Nordafrikas und Syriens: Römische Legionäre bauten ein lückenloses Netz gepflasterter Reichsstraßen mit Meilensteinen und Poststationen. Wie viele **Kilometer** umfassten allein die befestigten Hauptstraßen auf dem Höhepunkt des Reiches?',
            analogy: 'Zum Vergleich: Der gesamte Erdumfang am Äquator beträgt 40.075 Kilometer!',
            check: {
              type: 'estimate',
              q: 'Gesamtlänge der gepflasterten römischen Hauptstraßen auf dem Höhepunkt des Imperiums:',
              min: 10000,
              max: 150000,
              step: 5000,
              unit: 'km',
              answer: 80000,
              tolerance: 15000,
              why: 'Allein die befestigten Hauptstraßen maßen über **80.000 Kilometer** — zweimal um den gesamten Erdball! Mit Nebenwegen waren es sogar über 300.000 km.',
            },
          },
          bites: [
            {
              title: 'Pax Romana & Limes: 200 Jahre Frieden im Weltreich',
              text: 'Mit Augustus begann die **Pax Romana** („Römischer Frieden“, 27 v. Chr. – ca. 180 n. Chr., bis zum Philosophenkaiser Mark Aurel). Während an den Außengrenzen durchaus gekämpft wurde, herrschte im riesigen Inneren des Reiches weitgehend Sicherheit vor Piraten und Bürgerkriegen — eine einheitliche Münzwährung, sichere Seewege und blühender Fernhandel verbanden rund 50–60 Millionen Menschen! Unter Kaiser **Trajan** erreichte das Imperium **117 n. Chr.** seine **größte Ausdehnung** von Britannien (später gesichert durch den **Hadrianswall**) über den **Rhein-Donau-Limes** bis Dakien (Rumänien) und Mesopotamien. Auch viele bekannte Städte im deutschsprachigen Raum entstanden damals aus römischen Lagern und Kolonien: **Köln** (*Colonia Claudia Ara Agrippinensium*), **Trier** (*Augusta Treverorum*), **Augsburg** (*Augusta Vindelicorum*) und **Wien** (*Vindobona*).',
              analogy: 'Der Limes war übrigens keine luftdichte chinesische Mauer, sondern eher eine überwachte Zoll- und Handelsgrenze mit Wachtürmen, Palisaden und Durchgängen für Kaufleute.',
              takeaway: 'Die Pax Romana schenkte dem Mittelmeerraum zwei Jahrhunderte Stabilität; unter Trajan (117 n. Chr.) erreichte das Reich seine maximale Größe.',
              check: {
                type: 'choice',
                q: 'Unter welchem Kaiser erreichte das Römische Reich im Jahr 117 n. Chr. seine historisch größte räumliche Ausdehnung?',
                options: ['Unter Kaiser Trajan', 'Unter König Leonidas', 'Unter Kaiser Romulus Augustulus'],
                correct: 0,
                why: 'Unter **Kaiser Trajan (117 n. Chr.)** reichte das Imperium von Britannien bis nach Dakien (Rumänien) und Mesopotamien.',
              },
            },
            {
              title: 'Ingenieurskunst: Straßen, Aquädukte, Beton & Thermen',
              text: 'Die Römer waren die genialsten Bauingenieure der Antike. Ihre **80.000+ km Hauptstraßen** lagen auf vier stabilen Schichten (Packlage, Schotter, Feinbeton, leicht gewölbtes Pflaster, damit Regen ablief) — so reiste die staatliche Kurierpost (*Cursus publicus*) bis zu 150 km am Tag! Ihr Wundermaterial war **Opus caementicium** (römischer Beton mit Vulkanasche aus Puteoli), der sogar unter Wasser härtete und die riesige, bis heute stehende Kuppel des **Pantheon** in Rom ermöglichte. Über kilometerlange **Aquädukte** (wie den Pont du Gard in Südfrankreich) floss frisches Bergwasser allein durch sanftes, präzise vermessenes **Gefälle** in öffentliche Brunnen und gigantische **Thermen** (Badehäuser mit **Hypokausten-Fußbodenheizung**, Sportplätzen und Bibliotheken). Dazu kamen unterirdische Abwasserkanäle (*Cloaca Maxima*) und das **Kolosseum** für bis zu 50.000 Zuschauer (*Panem et circenses* — „Brot und Spiele“).',
              analogy: 'Ein römisches Bad (Therme) war kein bloßes Schwimmbad, sondern Fitnessstudio, Sauna, Einkaufsmeile und soziales Netzwerk in einem — oft gegen minimalen Eintritt für alle Bürger!',
              takeaway: 'Mehrschichtige Straßen, Gefälle-Aquädukte, Opus caementicium und beheizte Thermen hoben die städtische Lebensqualität auf ein Niveau, das Europa erst über 1.000 Jahre später wieder erreichte.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Römische Aquädukte transportierten Frischwasser mithilfe dampfbetriebener Druckpumpen bergauf in die Städte.',
                answer: false,
                why: 'Römische Aquädukte kamen ganz ohne Pumpen aus: Sie nutzten ein über dutzende Kilometer hinweg millimetergenau vermessenes **natürliches Gefälle** (Schwerkraft)!',
              },
            },
            {
              title: 'Römisches Recht & Bürgerrecht: Der wahre Kitt des Imperiums',
              text: 'Armeen können Länder erobern, aber nicht dauerhaft befrieden. Roms wahres Erfolgsgeheimnis hieß **Romanisierung** und **Recht**! Eroberte Eliten durften ihre lokalen Bräuche behalten, wenn sie Steuern zahlten — und wurden schrittweise mit Straßen, Bädern, Latein und dem begehrten **römischen Bürgerrecht** eingebunden (sogar Kaiser wie Trajan stammten aus Spanien, Septimius Severus aus Nordafrika!). Das **Römische Recht** formulierte zeitlose Prinzipien, die noch heute deutsche, schweizerische und österreichische Gerichte prägen: **Vertragstreue** (*Pacta sunt servanda*), **Unschuldsvermutung** (*In dubio pro reo* — im Zweifel für den Angeklagten) und die klare Unterscheidung von Eigentum und Besitz. **212 n. Chr.** setzte Kaiser Caracalla den Schlussstein: Mit der **Constitutio Antoniniana** erhielten fast alle freien Bewohner des gesamten Reiches das römische Bürgerrecht.',
              pitfall: 'Trotz Rechtskultur und Integration blieb die römische Gesellschaft tief ungleich: Hunderttausende **Sklaven** galten rechtlich als „Sachen“ und trugen Minen, Güter und Haushalte.',
              takeaway: 'Einheitliches Römisches Recht (*Pacta sunt servanda*, *In dubio pro reo*) und die Ausweitung des Bürgerrechts (212 n. Chr.) hielten das Vielvölkerreich über Jahrhunderte zusammen.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was änderte Kaiser Caracallas „Constitutio Antoniniana“ im Jahr 212 n. Chr. grundlegend?',
                options: [
                  'Sie verlieh fast allen freien Einwohnern des gesamten Römischen Reiches das römische Bürgerrecht',
                  'Sie verbot den Bau weiterer Straßen und Aquädukte nördlich der Alpen',
                  'Sie gab alle Provinzen außerhalb Italiens wieder auf',
                ],
                correct: 0,
                why: 'Ab **212 n. Chr.** war das römische Bürgerrecht kein Privileg Italiens mehr, sondern umfasste fast alle freien Bewohner von Britannien bis Syrien.',
              },
            },
          ],
          figures: [
            {
              caption: 'Warum römische Straßen 2.000 Jahre überdauerten: der berühmte Vierschichten-Aufbau.',
              diagram: {
                type: 'layers',
                title: 'Querschnitt einer römischen Reichsstraße (unten → oben)',
                layers: [
                  { label: '4. Summum dorsum (Deckschicht)', note: 'Passgenaue Pflastersteine, leicht gewölbt für Regenablauf' },
                  { label: '3. Nucleus (Feinschicht)', note: 'Gestampfter Feinbeton aus Ziegelmehl, Sand & Kalk' },
                  { label: '2. Rudus (Tragschicht)', note: 'Verdichteter Schotter und Mörtel gegen Absacken' },
                  { label: '1. Statumen (Fundament)', note: 'Große flache Steine als solide Packlage im Erdgraben' },
                ],
              },
            },
            {
              caption: 'Technik, Alltag und Recht als tragende Säulen der Pax Romana.',
              diagram: {
                type: 'table',
                title: 'Infrastruktur & Integration im Imperium Romanum',
                headers: ['Säule', 'Konkretes Beispiel', 'Wirkung auf das Reich'],
                rows: [
                  ['Straßennetz', '80.000+ km (Via Appia, Via Claudia)', 'Schnelle Legionen, Postdienst & Fernhandel'],
                  ['Wasser & Hygiene', 'Aquädukte, Thermen & Hypokausten', 'Sauberes Wasser & hohe Stadtqualität'],
                  ['Bautechnik', 'Opus caementicium (Pantheon-Kuppel)', 'Riesige Gewölbe, Häfen & Brücken'],
                  ['Rechtskultur', 'Pacta sunt servanda, In dubio pro reo', 'Verlässliche Verträge & Rechtssicherheit'],
                  ['Integration', 'Constitutio Antoniniana (212 n. Chr.)', 'Bürgerrecht für fast alle Freien im Reich'],
                ],
              },
            },
          ],
          example: {
            problem: 'Wie gelang es römischen Landvermessern ohne Laser und Pumpen, Wasser aus einer 50 km entfernten Quelle in die Thermen einer Stadt zu leiten?',
            steps: [
              'Sie nutzten ein präzises Nivellierinstrument (den **Chorobates**, eine sechs Meter lange Wasserwaage auf Gestell), um ein winziges, konstantes Gefälle (oft nur 20–30 cm pro Kilometer!) abzustecken.',
              'Über 80 % der Strecke verlief das Wasser unsichtbar in abgedeckten unterirdischen Kanälen, geschützt vor Hitze, Schmutz und Feinden.',
              'Nur über tiefe Täler bauten sie die berühmten mehrstöckigen **Bogenbrücken** (wie den Pont du Gard), damit das Wasser sein Gefälle nicht verlor.',
            ],
            answer: 'Geniale Vermessung plus reine Schwerkraft lieferten Rom täglich rund **eine Million Kubikmeter** frisches Wasser — mehr pro Kopf als in vielen modernen Großstädten!',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              preset: 'roemisches-reich',
              ask: 'Öffne im Epochen-Atlas Schritt 2 (**117 n. Chr. — Größte Ausdehnung unter Kaiser Trajan**) und vergleiche die römischen Provinzen und den Limes-Grenzraum!',
            },
            {
              type: 'map',
              region: 'europe',
              preset: 'roemische-achse',
              ask: 'Verfolge die Römische Handels- & Alpenachse von Rom über Mediolanum (Mailand) und den Brenner-Korridor bis nach Köln am Rhein-Limes und Londinium!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Baue eine echte **römische Reichsstraße** richtig auf — von der untersten Fundamentschicht bis zur obersten Fahrbahn!',
              items: [
                'Statumen: große, flache Fundamentsteine im ausgehobenen Straßengraben',
                'Rudus: fest gestampfte Tragschicht aus grobem Schotter und Mörtel',
                'Nucleus: feine Ausgleichsschicht aus Ziegelmehl, Sand und Kalk',
                'Summum dorsum: passgenaue Pflastersteine mit leichter Wölbung für den Regenablauf',
              ],
              hints: ['Vom tiefen Fundament (große Steine) über Schotter und Feinbeton bis zum gewölbten Pflaster.'],
              explain: 'Der mehrschichtige Aufbau mit Entwässerung verhinderte Frostschäden und ließ viele Römerstraßen Jahrtausende überdauern.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes Beispiel dem passenden Bereich der Pax Romana zu.',
              groups: ['Ingenieurskunst & Alltag', 'Geografie & Grenzen', 'Recht & Integration'],
              items: [
                { text: 'Opus caementicium (wasserfester Beton) & Pantheon-Kuppel', group: 0 },
                { text: 'Aquädukte mit Gefälle & Thermen mit Hypokausten-Heizung', group: 0 },
                { text: 'Größte Ausdehnung unter Trajan (117 n. Chr.)', group: 1 },
                { text: 'Rhein-Donau-Limes & Städte wie Köln (Colonia) und Wien', group: 1 },
                { text: 'Rechtsgrundsätze: Pacta sunt servanda & In dubio pro reo', group: 2 },
                { text: 'Constitutio Antoniniana (212 n. Chr.): Bürgerrecht für Freie', group: 2 },
              ],
              hints: ['Technik/Bauten, Karten/Städte/Grenzen oder Recht/Bürgerschaft?'],
              explain: 'Infrastruktur, gesicherte Grenzen und verbindendes Recht machten die 200 Jahre der Pax Romana möglich.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die vier Schlüsselbegriffe zur römischen Kaiserzeit.',
              text: 'Die rund 200 Jahre innerer Stabilität ab Augustus heißen {{1}}. Unter Kaiser Trajan erreichte das Reich {{2}} n. Chr. seine größte Ausdehnung. Mit wasserfestem Beton — {{3}} — errichteten römische Ingenieure gewaltige Kuppeln, und im Jahr {{4}} verlieh Caracalla fast allen freien Reichsbewohnern das Bürgerrecht.',
              gaps: [['Pax Romana'], ['117'], ['Opus caementicium'], ['212']],
              distractors: ['Mare Nostrum', '476'],
              hints: ['„Römischer Frieden“; Höhepunkt unter Trajan; römischer Gussbeton; Jahr der Constitutio Antoniniana.'],
              explain: 'Pax Romana, 117 n. Chr., Opus caementicium und 212 n. Chr. fassen die Blütezeit des Imperiums zusammen.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Text über römische Technik und Ausdehnung steckt ein handfester Irrtum. Finde ihn!',
              steps: [
                'Viele heutige Städte wie Köln (Colonia), Trier und Wien (Vindobona) gehen auf römische Gründungen zurück.',
                'Römische Thermen nutzten eine unterirdische Warmluft-Fußbodenheizung, die sogenannte Hypokausten-Heizung.',
                'Um Frischwasser über weite Strecken in die Städte zu drücken, bauten die Römer elektrische Pumpwerke entlang der Aquädukte.',
              ],
              errorIndex: 2,
              fixes: [
                'Aquädukte arbeiteten völlig **strom- und pumpenlos** — sie nutzten ein über Kilometer präzise vermessenes **natürliches Gefälle**!',
                'Köln und Trier wurden erst im 19. Jahrhundert gegründet.',
                'Hypokausten waren römische Kriegsschiffe mit Enterbrücken.',
              ],
              correctFix: 0,
              hints: ['Gab es in der Antike elektrische Pumpen — oder wie floss das Wasser durch Aquädukte?'],
              explain: 'Präzise Vermessung des Gefälles statt Pumpen war das Geheimnis der römischen Wasserleitungen.',
            },
            {
              type: 'multi',
              prompt: 'Welche der folgenden Rechtsprinzipien und Errungenschaften stammen aus der römischen Kaiserzeit?',
              options: [
                '„Pacta sunt servanda“ — geschlossene Verträge müssen eingehalten werden',
                '„In dubio pro reo“ — im Zweifel für den Angeklagten',
                'Ein über 80.000 km langes befestigtes Hauptstraßennetz mit staatlichem Postdienst (Cursus publicus)',
                'Die vollständige Abschaffung der Sklaverei im gesamten Reich ab 27 v. Chr.',
              ],
              correct: [0, 1, 2],
              hints: ['Wurde die Sklaverei unter Augustus wirklich abgeschafft?'],
              explain: 'Sklaverei blieb bis in die Spätantike ein tragender Pfeiler der Wirtschaft; Recht, Infrastruktur und Integration prägen Europa jedoch bis heute.',
            },
          ],
        }),
      },
      {
        id: 'sant-l11',
        title: 'Vom verfolgten Glauben zur Staatsreligion: Christentum & Konstantin',
        goal: 'Verstehen, warum Rom die frühen Christen verfolgte, wie Konstantin der Große 313 n. Chr. die historische Wende einleitete und wie Theodosius I. das Christentum 380 zur Staatsreligion erhob.',
        set: makeSet('sant-l11-set', now, {
          kind: 'general',
          topic: 'Aufstieg des Christentums, Verfolgung, Konstantin der Große (313) & Theodosius I. (380)',
          intro: 'Eine der unwahrscheinlichsten Wendungen der Weltgeschichte: Binnen dreier Jahrhunderte wandelte sich eine kleine, verfolgte Minderheit aus einer fernen Ostprovinz zur offiziellen Staatsreligion des Römischen Weltreichs.',
          style: 'classic',
          format: 'deepdive',
          glossary: [
            { term: 'Kaiserkult', def: 'Staatliches Opfer für den Genius/die Gottheit des Kaisers als politischer Loyalitätsbeweis.' },
            { term: 'Mailänder Vereinbarung', def: 'Toleranzedikt von 313 n. Chr. (Konstantin & Licinius): gewährte Christen und allen Religionen Glaubensfreiheit.' },
            { term: 'Konzil von Nicäa', def: 'Erstes reichsweites Bischofstreffen (325 n. Chr.), von Konstantin einberufen zur Klärung des Glaubensbekenntnisses.' },
            { term: 'Staatsreligion', def: 'Alleinige offiziell anerkannte Religion des Staates — im Römischen Reich durch Theodosius I. ab 380 n. Chr.' },
          ],
          bites: [
            {
              title: 'Warum der eigentlich tolerante Vielgötterstaat Christen verfolgte',
              text: 'Eigentlich war das Römische Reich religiös verblüffend tolerant: In seinem **Polytheismus** (Vielgötterei) nahm es ägyptische, keltische und persische Gottheiten problemlos in seinen Götterhimmel auf. Es gab nur eine politische Bedingung: Jeder Untertan musste dem **Kaiserkult** ein kleines Weihrauchopfer darbringen — weniger als persönlicher Glaube, sondern als Zeichen politischer **Staatstreue**! Genau das verweigerten die Anhänger des im 1. Jahrhundert aus dem Judentum entstandenen **Christentums**: Als strenge **Monotheisten** verehrten sie nur einen Gott und lehnten jedes Opfer an Kaiser oder Götterbilder ab. Den Römern erschien das als gefährlicher Hochverrat! Hinzu kam die für die Sklavenhalter-Gesellschaft provozierende Botschaft von der Gleichheit aller Menschen vor Gott. So folgten immer wieder grausame **Christenverfolgungen** — lokal etwa **64 n. Chr. unter Nero** nach dem Brand Roms und reichsweit-systematisch **ab 303 n. Chr. unter Diokletian**.',
              analogy: 'Für römische Beamte war die Verweigerung des Kaiseropfers ungefähr so, als würde heute jemand demonstrativ die Verfassung zerreißen — es galt als politische Gefahr für den Reichsfrieden.',
              takeaway: 'Nicht fremde Bräuche, sondern die Weigerung der monotheistischen Christen, dem politischen Kaiserkult zu opfern, führte zu Verfolgungen.',
              check: {
                type: 'choice',
                q: 'Was war der zentrale Konfliktpunkt zwischen dem römischen Staat und den frühen Christen?',
                options: [
                  'Als Monotheisten lehnten die Christen das Opfer im politischen Kaiserkult ab, was Rom als mangelnde Loyalität deutete',
                  'Die Christen weigerten sich, die römischen Straßen oder Münzen zu benutzen',
                  'Das Römische Reich verbot grundsätzlich jede Religion außerhalb Italiens',
                ],
                correct: 0,
                why: 'Andere Kulte integrierte Rom problemlos — nur die strikte Ablehnung des **Kaiserkults** machte die Christen in den Augen der Behörden verdächtig.',
              },
            },
            {
              title: 'Die Konstantinische Wende (313 n. Chr.), Nicäa & Konstantinopel',
              text: 'Doch die Verfolgungen erreichten das Gegenteil: Die Standhaftigkeit der Märtyrer beeindruckte viele, und die Gemeinden wuchsen entlang des römischen Straßen- und Städtenetzes — unterstützt von sozialer Fürsorge für Arme und Kranke sowie der gemeinsamen Weltsprache **Koine**. Die historische Wende brachte **Konstantin der Große**: Vor seinem entscheidenden Sieg an der **Milvischen Brücke (312 n. Chr.)** soll er seine Soldaten unter einem christlichen Zeichen kämpfen lassen haben. **313 n. Chr.** erließ er gemeinsam mit Mitkaiser Licinius die **Mailänder Vereinbarung**: Das Christentum wurde **legal** und erhielt volle **Religionsfreiheit** neben den alten Kulten! Konstantin förderte die Kirche massiv, berief **325 n. Chr.** das erste weltweite **Konzil von Nicäa** ein und gründete **330 n. Chr.** am Bosporus eine neue, christlich geprägte Hauptstadt im Osten: **Konstantinopel** (heute Istanbul).',
              contrast: {
                myth: '„Kaiser Konstantin machte das Christentum im Jahr 313 n. Chr. sofort zur alleinigen Staatsreligion des Römischen Reiches.“',
                reality: 'Die **Mailänder Vereinbarung (313)** gewährte **Religionsfreiheit und Toleranz** — heidnische Tempel blieben noch Jahrzehnte offen! Zur alleinigen **Staatsreligion** wurde das Christentum erst **380 n. Chr.** unter **Theodosius I.**',
                why: 'Diese Unterscheidung (313 Toleranz vs. 380 Staatsreligion) ist eine der wichtigsten Präzisionen der gesamten Spätantike!',
              },
              takeaway: 'Konstantin beendete 313 n. Chr. die Verfolgung (Religionsfreiheit), stärkte die Kirche in Nicäa (325) und gründete 330 Konstantinopel.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Die Mailänder Vereinbarung von 313 n. Chr. unter Konstantin gewährte Religionsfreiheit (Toleranz), machte das Christentum aber noch nicht zur alleinigen Staatsreligion.',
                answer: true,
                why: 'Genau richtig: **313** = Duldung/Gleichstellung unter Konstantin; erst **380** = alleinige Staatsreligion unter Theodosius I.!',
              },
            },
            {
              title: 'Theodosius I. (380 n. Chr.): Von der Minderheit zur Staatsreligion',
              text: 'Unter den Nachfolgern Konstantins kippten die Machtverhältnisse endgültig. Im Jahr **380 n. Chr.** erklärte Kaiser **Theodosius I.** im Edikt *Cunctos populos* das nicänische Christentum zur offiziellen **Staatsreligion** des Römischen Reiches! Kurz darauf (391/392) wurden heidnische Opfer und Tempelkulte verboten — **393 n. Chr.** endeten deshalb nach mehr als elf Jahrhunderten sogar die antiken **Olympischen Spiele** als heidnisches Zeus-Fest! Damit vollzog sich eine tiefgreifende historische Ironie: Aus den einst verfolgten Gemeinden war eine machtvolle Reichskirche geworden, die römische Verwaltungsbezirke (**Diözesen**) übernahm und später antike Schriftkultur, Latein und Bibliotheken in Klöstern durch die Stürme der Völkerwanderung rettete.',
              analogy: 'Die Kirche schlüpfte gewissermaßen in das organisatorische Gewand des Römischen Reiches — selbst Wörter wie „Diözese“ stammen ursprünglich aus der römischen Provinzverwaltung!',
              takeaway: 'Theodosius I. erhob das Christentum 380 n. Chr. zur alleinigen Staatsreligion; die Kirche übernahm römische Strukturen und bewahrte antikes Wissen.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welcher Kaiser erhob das Christentum im Jahr 380 n. Chr. zur offiziellen Staatsreligion des Römischen Reiches?',
                options: ['Kaiser Theodosius I.', 'Kaiser Augustus', 'Kaiser Nero'],
                correct: 0,
                why: '**Theodosius I.** (380 n. Chr.) machte das Christentum zur Staatsreligion — rund 67 Jahre nach Konstantins Toleranzregelung von 313.',
              },
            },
          ],
          figures: [
            {
              caption: 'In vier Etappen vom Außenseiter-Glauben zur dominierenden Staatsreligion des Imperiums.',
              diagram: {
                type: 'flow',
                title: 'Aufstieg des Christentums im Römischen Reich',
                steps: [
                  '1. Jh.: Jüdische Reformbewegung im Osten',
                  '64–311 n. Chr.: Verfolgte Minderheit (Kaiserkult-Konflikt)',
                  '313 n. Chr.: Mailänder Vereinbarung (Konstantin → Toleranz)',
                  '380 n. Chr.: Edikt des Theodosius I. (Staatsreligion)',
                ],
              },
            },
            {
              caption: 'Religiöser Systemwechsel in der Spätantike: alter Staatskult vs. Christentum.',
              diagram: {
                type: 'compare',
                title: 'Römischer Staatskult vs. Christentum',
                columns: [
                  {
                    title: 'Traditioneller römischer Kult',
                    items: [
                      'Polytheismus (viele Götter & lokale Kulte)',
                      'Kaiserkult als politisches Loyalitätsopfer',
                      'Kein verbindliches heiliges Buch oder Dogma',
                      'Ab 391/392 unter Theodosius I. verboten',
                    ],
                  },
                  {
                    title: 'Christentum im Imperium',
                    items: [
                      'Strenger Monotheismus (ein Gott)',
                      'Lehnt Kaiseropfer ab → Konflikt bis 311',
                      'Gleichheit vor Gott & starke Armenfürsorge',
                      'Ab 313 legal, ab 380 alleinige Staatsreligion',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum breitete sich das Christentum ausgerechnet innerhalb des Römischen Reiches so rasant aus, obwohl es dort lange verboten war?',
            steps: [
              'Die **Pax Romana** schuf sichere Straßen und Seewege, auf denen Missionare wie Paulus tausende Kilometer reisen konnten.',
              'Die gemeinsame Verkehrs- und Bildungssprache **Koine**-Griechisch (und im Westen Latein) erlaubte es, Briefe und Schriften überall im Reich sofort zu verstehen.',
              'Die aktive **soziale Fürsorge** der christlichen Gemeinden für Kranke, Witwen, Arme und Fremde machte den Glauben in den anonymen Großstädten enorm anziehend.',
            ],
            answer: 'Ausgerechnet die **Infrastruktur des Imperiums** (Straßen, Städte, Sprache) und die soziale Wärme der Gemeinden wurden zum Turbolader für das Christentum.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Vom verfolgten Glauben zur Staatsreligion (64–393 n. Chr.)',
              mode: 'quiz',
              events: [
                { year: 64, title: 'Verfolgung unter Kaiser Nero', summary: 'Erste bekannte staatliche Verfolgung in Rom nach dem großen Stadtbrand.' },
                { year: 303, title: 'Große Verfolgung unter Diokletian', summary: 'Letzte und härteste reichsweite Verfolgungswelle gegen Christen.' },
                { year: 313, title: 'Mailänder Vereinbarung (Konstantin)', summary: 'Religionsfreiheit und rechtliche Anerkennung des Christentums.' },
                { year: 325, title: 'Konzil von Nicäa', summary: 'Erstes allgemeines Konzil formuliert das gemeinsame Glaubensbekenntnis.' },
                { year: 330, title: 'Einweihung Konstantinopels', summary: 'Konstantin errichtet am Bosporus das „Neue Rom“ als christliche Metropole.' },
                { year: 380, title: 'Christentum wird Staatsreligion', summary: 'Edikt „Cunctos populos“ unter Kaiser Theodosius I.' },
                { year: 393, title: 'Ende der antiken Olympischen Spiele', summary: 'Schließung heidnischer Kultstätten beendet die 1.169-jährige Spieltradition.' },
              ],
              ask: 'Trainiere die exakte zeitliche Abfolge — achte besonders auf den Unterschied zwischen 313 (Konstantin) und 380 (Theodosius I.)!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Ordne die fünf historischen Etappen des Christentums im Römischen Reich chronologisch.',
              items: [
                'Lokale Christenverfolgung in Rom unter Kaiser Nero (64 n. Chr.)',
                'Systematische reichsweite Verfolgung unter Diokletian (ab 303 n. Chr.)',
                'Mailänder Vereinbarung gewährt Religionsfreiheit unter Konstantin (313 n. Chr.)',
                'Einweihung der neuen Hauptstadt Konstantinopel am Bosporus (330 n. Chr.)',
                'Theodosius I. erklärt das Christentum zur alleinigen Staatsreligion (380 n. Chr.)',
              ],
              hints: ['Nero (64) → Diokletian (303) → Konstantin (313 & 330) → Theodosius (380).'],
              explain: 'Zwischen Diokletians schärfster Verfolgung (303) und der Erhebung zur Staatsreligion (380) lagen gerade einmal 77 Jahre!',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes Stichwort der richtigen Phase zu.',
              groups: ['Konflikt & Verfolgung (bis 311)', 'Konstantinische Wende (312–337)', 'Staatsreligion (ab 380)'],
              items: [
                { text: 'Ablehnung des politischen Kaiserkults durch Monotheisten', group: 0 },
                { text: 'Verfolgungen unter Nero (64) und Diokletian (303)', group: 0 },
                { text: 'Mailänder Vereinbarung (313): Toleranz & Religionsfreiheit', group: 1 },
                { text: 'Konzil von Nicäa (325) & Gründung Konstantinopels (330)', group: 1 },
                { text: 'Edikt Kaiser Theodosius’ I. (380): alleinige Staatsreligion', group: 2 },
                { text: 'Verbot heidnischer Kulte & Ende der antiken Olympischen Spiele', group: 2 },
              ],
              hints: ['Trenne sauber zwischen Verfolgung, Toleranz (Konstantin) und Monopol (Theodosius I.).'],
              explain: 'Der Aufstieg erfolgte in klaren Stufen: erst Konflikt, dann Duldung/Förderung durch Konstantin, schließlich Staatsreligion unter Theodosius I.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Schlüsseldaten und Begriffe zum Aufstieg des Christentums.',
              text: 'Der Konflikt mit Rom entzündete sich vor allem daran, dass Christen das Opfer im politischen {{1}} verweigerten. Im Jahr {{2}} n. Chr. gewährte Konstantin mit der Mailänder Vereinbarung Religionsfreiheit und gründete später {{3}} als neue Hauptstadt im Osten. Erst im Jahr {{4}} erhob Theodosius I. das Christentum zur Staatsreligion.',
              gaps: [['Kaiserkult'], ['313'], ['Konstantinopel'], ['380']],
              distractors: ['Ostrakismos', '476'],
              hints: ['Staatliches Opfer für den Kaiser; Jahr von Mailand; heutiges Istanbul; Jahr unter Theodosius I.'],
              explain: 'Kaiserkult, 313, Konstantinopel und 380 sind die vier unverzichtbaren Eckdaten dieser Epochenwende.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den klassischen Jahres- und Rollenfehler in diesem Kurztext zur Spätantike!',
              steps: [
                'Unter Kaiser Diokletian (ab 303 n. Chr.) kam es zur letzten großen reichsweiten Christenverfolgung.',
                'Im Jahr 313 n. Chr. verbot Kaiser Konstantin in der Mailänder Vereinbarung alle anderen Religionen und erklärte das Christentum sofort zur alleinigen Staatsreligion.',
                '325 n. Chr. berief Konstantin das Konzil von Nicäa ein, um eine gemeinsame Glaubensformel zu finden.',
              ],
              errorIndex: 1,
              fixes: [
                '313 n. Chr. gewährte Konstantin **Religionsfreiheit (Toleranz)** für alle Kulte — alleinige **Staatsreligion** wurde das Christentum erst **380 n. Chr.** unter **Theodosius I.**!',
                'Diokletian war der erste christliche Kaiser.',
                'Das Konzil von Nicäa fand bereits vor Julius Caesar statt.',
              ],
              correctFix: 0,
              hints: ['Was genau regelte 313 n. Chr. — Toleranz oder Verbot aller anderen Religionen?'],
              explain: '313 = Toleranz/Gleichstellung (Konstantin); 380 = Staatsreligion (Theodosius I.).',
            },
            {
              type: 'multi',
              prompt: 'Welche Faktoren begünstigten die erstaunlich schnelle Ausbreitung des frühen Christentums im Römischen Reich?',
              options: [
                'Das dichte römische Straßennetz und sichere Handelswege der Pax Romana',
                'Die gemeinsame Verkehrs- und Schriftsprache Koine-Griechisch im Osten (und Latein im Westen)',
                'Die starke soziale Fürsorge der Gemeinden für Arme, Kranke und Ausgegrenzte sowie die Botschaft der Gleichheit vor Gott',
                'Ein kaiserlicher Befehl von Augustus im Jahr 27 v. Chr., der alle Bürger zur Taufe verpflichtete',
              ],
              correct: [0, 1, 2],
              hints: ['Wann entstand das Christentum — gab es 27 v. Chr. überhaupt schon Christen?'],
              explain: '27 v. Chr. existierte das Christentum noch gar nicht; Infrastruktur, Sprache und gelebte Solidarität trieben später seine Ausbreitung voran.',
            },
          ],
        }),
      },
      {
        id: 'sant-l12',
        title: 'Reichsteilung, 476 n. Chr. & das Erbe der Antike in unserem Alltag',
        goal: 'Die Reichsteilung von 395, Völkerwanderung und 476 n. Chr. differenziert (Westrom vs. Ostrom/Byzanz) einordnen und erkennen, wie tief Griechenland und Rom noch heute unseren Alltag prägen.',
        set: makeSet('sant-l12-set', now, {
          kind: 'general',
          topic: 'Reichsteilung (395), Völkerwanderung, 476 n. Chr. & lebendiges Erbe der Antike',
          intro: 'Ging Rom 476 n. Chr. wirklich „unter“? Nur die halbe Wahrheit! Im Osten lebte das Reich noch fast tausend Jahre weiter — und im Westen begegnest du Griechenland und Rom jeden einzelnen Tag in deiner Sprache, deinem Kalender und deinem Recht.',
          style: 'classic',
          format: 'sprint',
          glossary: [
            { term: 'Reichsteilung (395)', def: 'Endgültige administrative Teilung des Imperiums nach Theodosius I. in Westrom und Ostrom.' },
            { term: 'Föderaten', def: 'Germanische Gruppen, die vertraglich als verbündete Grenztruppen im Römischen Reich angesiedelt wurden.' },
            { term: 'Corpus Iuris Civilis', def: 'Große Gesetzessammlung des oströmischen Kaisers Justinian (6. Jh.), die das Römische Recht für Europa bewahrte.' },
            { term: 'Julianischer Kalender', def: 'Von Julius Caesar 46/45 v. Chr. eingeführter Sonnenkalender mit 365 Tagen und Schaltjahr.' },
          ],
          bites: [
            {
              title: '395 n. Chr., Völkerwanderung & 476: Warum Westrom fiel — und Ostrom überlebte',
              text: 'Ein Imperium von Schottland bis Syrien war zu Fuß und per Pferd kaum noch von einer Zentrale aus zu steuern. Nach dem Tod von Theodosius I. wurde das Reich **395 n. Chr.** dauerhaft in das **Weströmische** und das **Oströmische Reich** geteilt. Zur selben Zeit geriet Europa in Bewegung: Der Vorstoß der zentralasiatischen **Hunnen** löste im späten 4. Jahrhundert eine Kettenreaktion aus — die sogenannte **Völkerwanderung**. Germanische Gruppen (Goten, Vandalen, Franken u. a.) drängten über Rhein und Donau — teils als Plünderer (410 n. Chr. plünderten Westgoten Rom!), teils als römische Verbündete (**Föderaten**). Wirtschaftskrisen, Inflation, Bürgerkriege und schwindende Steuern höhlten den dünner besiedelten Westen aus. **476 n. Chr.** setzte der germanische Heerführer **Odoaker** den letzten weströmischen Kindkaiser **Romulus Augustulus** ab — die klassische Epochengrenze zum Mittelalter! Doch **Ostrom (das Byzantinische Reich)** mit seiner reichen Metropole **Konstantinopel** hielt stand und überlebte noch fast **1.000 Jahre bis 1453**!',
              pitfall: '476 n. Chr. endete **nur** das Weströmische Reich! Die Bewohner Ostroms (Byzanz) nannten sich noch jahrhundertelang stolz „Römer“ (*Rhomaioi*).',
              takeaway: 'Nach der Teilung 395 erlag das schwächere Westrom 476 n. Chr. einer Mehrfachkrise aus Völkerwanderung, Wirtschaftsschwäche und Bürgerkriegen — Ostrom (Byzanz) bestand bis 1453.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Im Jahr 476 n. Chr. zerbrach ausschließlich das Weströmische Reich, während das Oströmische Reich (Byzanz) fast tausend Jahre länger bis 1453 fortbestand.',
                answer: true,
                why: 'Genau diese Zweiteilung ist entscheidend: Westrom endete 476 n. Chr., **Ostrom/Byzanz** blieb bis zur Eroberung Konstantinopels **1453** bestehen.',
              },
            },
            {
              title: 'Kein „schwarzes Loch“, sondern Transformation der Antike',
              text: 'Lange malte man 476 n. Chr. als plötzlichen Absturz in ein „finsteres Mittelalter“. Moderne Historiker zeichnen ein viel spannenderes Bild: eine **Transformation** (Umwandlung) der antiken Welt! Im Westen entstanden germanisch-romanische Nachfolgereiche (etwa das **Frankenreich**), die lateinische Sprache, Städte, christliche Kirche und Rechtsideen weitertrugen — aus dem gesprochenen Vulgärlatein entwickelten sich Französisch, Spanisch, Italienisch, Portugiesisch und Rumänisch! Und im Osten schuf der byzantinische Kaiser **Justinian I.** im 6. Jahrhundert mit dem **Corpus Iuris Civilis** die monumentale Sammlung des gesamten Römischen Rechts — jahrhundertelang später wurde es in Europa wiederentdeckt und bildete das Rückgrat moderner Zivilgesetzbücher.',
              analogy: 'Die Antike stürzte 476 nicht von einer Klippe — sie zerfloss wie ein großer Strom in viele neue Flüsse (romanische Sprachen, Byzanz, europäisches Recht).',
              takeaway: 'Romanische Sprachen, christliche Schriftkultur im Westen und Justinians Corpus Iuris Civilis im Osten trugen das antike Erbe direkt ins Mittelalter und die Neuzeit.',
              check: {
                type: 'choice',
                q: 'Welche gewaltige Langzeitwirkung hatte das „Corpus Iuris Civilis“ des oströmischen Kaisers Justinian (6. Jh. n. Chr.)?',
                options: [
                  'Es sammelte und bewahrte das Römische Recht, auf dem moderne europäische Gesetzbücher aufbauen',
                  'Es schaffte das lateinische Alphabet in ganz Europa ab',
                  'Es gründete die Attische Demokratie neu',
                ],
                correct: 0,
                why: 'Ohne Justinians **Corpus Iuris Civilis** wäre ein Großteil der römischen Rechtswissenschaft verloren gegangen — so aber wurde es zur Grundlage moderner Rechtsordnungen.',
              },
            },
            {
              title: 'Die Antike in deiner Hosentasche: Sprache, Kalender, Recht & Architektur',
              text: 'Schau dich heute nur fünf Minuten um — du lebst mitten in der Antike! **1. Sprache & Schrift:** Du liest gerade **lateinische Buchstaben** (abgeleitet vom griechischen Vokalalphabet!), und fast jedes Schlüsselwort unserer Bildung ist griechisch (*Demokratie, Politik, Philosophie, Physik, Theater, Musik, Strategie*) oder lateinisch (*Republik, Senat, Universität, Kultur, Fenster, Mauer*). **2. Kalender:** Unser 365-Tage-Jahr mit Schaltjahr geht auf Julius Caesars **Julianischen Kalender** (46/45 v. Chr., später 1582 leicht korrigiert zum Gregorianischen) zurück — der **Juli** trägt seinen Namen, der **August** ehrt **Augustus**! **3. Recht & Politik:** Demokratie-Idee, Gewaltenteilungskontrolle, *Pacta sunt servanda* und *In dubio pro reo* prägen Verfassungen und das Privatrecht (BGB, ZGB, ABGB). **4. Baukunst:** Vom Brandenburger Tor über das US-Kapitol bis zu modernen Stadien — griechische Säulen und römische Kuppeln und Amphitheater sind überall!',
              analogy: 'Griechenland und Rom sind so etwas wie das Betriebssystem der europäischen Kultur — man sieht den Quellcode im Alltag kaum, aber fast jede App darauf nutzt ihn.',
              takeaway: 'Alphabet, Fachsprache, Monatsnamen und Schaltjahr, Zivilrecht, Demokratie-Idee und Architektur verbinden unseren Alltag unmittelbar mit Athen und Rom.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Woher stammen die Namen unserer Monate Juli und August sowie das Prinzip des Schaltjahrs?',
                options: [
                  'Aus dem von Julius Caesar eingeführten Julianischen Kalender (zu Ehren von Caesar und Augustus)',
                  'Aus den Beschlüssen des Konzils von Nicäa',
                  'Aus dem Zwölftafelgesetz der frühen Römischen Republik',
                ],
                correct: 0,
                why: 'Der **Julianische Kalender** (46/45 v. Chr.) führte das 365-Tage-Sonnenjahr mit Schaltjahr ein; Juli (*Iulius*) und August (*Augustus*) erinnern direkt an Caesar und Augustus.',
              },
            },
          ],
          figures: [
            {
              caption: 'Zwei Hälften, zwei völlig unterschiedliche Schicksale nach 395 n. Chr.',
              diagram: {
                type: 'compare',
                title: 'Weströmisches Reich vs. Oströmisches Reich (ab 395)',
                columns: [
                  {
                    title: 'Westrom (Hauptstadt Rom / Ravenna)',
                    items: [
                      'Längere, schwer zu schützende Rhein-Donau-Grenze',
                      'Wirtschaftlich schwächer & weniger Großstädte',
                      'Starker Druck durch Völkerwanderung & Bürgerkriege',
                      '476 n. Chr.: Odoaker setzt Romulus Augustulus ab',
                    ],
                  },
                  {
                    title: 'Ostrom / Byzanz (Hauptstadt Konstantinopel)',
                    items: [
                      'Reiche Handelsstädte & starke Steuereinnahmen',
                      'Fast uneinnehmbare Hauptstadt am Bosporus',
                      'Griechisch-römische Kultur & Corpus Iuris Civilis',
                      'Überlebt fast 1.000 Jahre länger bis 1453!',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Lebendige Antike: Vier Bereiche, in denen Griechenland und Rom unseren Alltag prägen.',
              diagram: {
                type: 'mindmap',
                title: 'Das Erbe der Antike in unserem Alltag',
                center: 'Antike heute',
                branches: [
                  { label: 'Sprache & Schrift', children: ['Lateinisches Alphabet', 'Griech. Fachwörter & roman. Sprachen'] },
                  { label: 'Politik & Recht', children: ['Demokratie & Republik', 'Römisches Recht (Vertrag, Unschuld)'] },
                  { label: 'Kalender & Wissen', children: ['Juli, August & Schaltjahr', 'Logik, Geometrie & Empirie'] },
                  { label: 'Architektur & Kultur', children: ['Säulen, Kuppeln & Stadien', 'Theater & Olympische Spiele'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum heißt unser 12. Monat eigentlich „Dezember“ (von lateinisch *decem* = zehn) — und unser 9. Monat „September“ (*septem* = sieben)?',
            steps: [
              'Im **ältesten römischen Kalender** begann das Jahr nicht im Januar, sondern im Frühling — im **März** (dem Monat des Kriegsgottes Mars)!',
              'Zählt man ab März, war der September tatsächlich der **7.**, Oktober der **8.**, November der **9.** und Dezember der **10.** Monat.',
              'Als der Jahresbeginn später auf den 1. Januar verlegt wurde (153 v. Chr.) und Julius Caesar 46/45 v. Chr. den Sonnenkalender reformierte, blieben die vertrauten alten Zahlennamen einfach erhalten — und Monat 5 (*Quintilis*) und 6 (*Sextilis*) wurden in **Juli** und **August** umbenannt!',
            ],
            answer: 'Jeder Wandkalender an deiner Wand trägt noch heute eine 2.000 Jahre alte römische Spur!',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              preset: 'roemisches-reich',
              ask: 'Gehe im Römischen-Reich-Atlas auf Schritt 3 (**395 n. Chr. — Reichsteilung in Westrom & Ostrom**) und vergleiche die Gebiete beider Reichshälften!',
            },
            {
              type: 'timeline',
              presetId: 'tl_history_modern',
              mode: 'quiz',
              ask: 'Verknüpfe zum Abschluss die großen antiken Eckdaten (508 v. Chr., 44 v. Chr., 476 n. Chr.) mit dem gesamten Bogen der Weltgeschichte!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Ordne diese fünf spätantiken und nachantiken Wendepunkte in die richtige zeitliche Reihenfolge.',
              items: [
                'Mailänder Vereinbarung unter Konstantin gewährt Religionsfreiheit (313 n. Chr.)',
                'Theodosius I. macht das Christentum zur Staatsreligion (380 n. Chr.)',
                'Endgültige Teilung in Weströmisches und Oströmisches Reich (395 n. Chr.)',
                'Absetzung des letzten weströmischen Kaisers Romulus Augustulus durch Odoaker (476 n. Chr.)',
                'Ende Ostroms (Byzanz) mit der Eroberung Konstantinopels (1453)',
              ],
              hints: ['313 → 380 → 395 → 476 → 1453.'],
              explain: 'Diese fünf Jahreszahlen bilden das chronologische Gerüst von der Konstantinischen Wende bis zum Ende des Byzantinischen Reiches.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes heutige Kulturerbe bzw. Ereignis seiner passenden Herkunft zu.',
              groups: ['Griechisches Erbe', 'Römisches Erbe', 'Spätantike & Byzanz'],
              items: [
                { text: 'Demokratie-Idee, Tragödie/Komödie & Olympische Spiele', group: 0 },
                { text: 'Philosophie (Logos, Logik), Geometrie & Säulenordnungen', group: 0 },
                { text: 'Republik-Begriff, Julianischer Kalender (Juli/August) & Zivilrecht', group: 1 },
                { text: 'Lateinisches Alphabet, romanische Sprachen & Kuppelbau', group: 1 },
                { text: 'Reichsteilung 395, Westrom 476 & Ostrom bis 1453', group: 2 },
                { text: 'Justinians Corpus Iuris Civilis im 6. Jahrhundert', group: 2 },
              ],
              hints: ['Athen/Hellenismus, klassisches Rom oder der Übergang ins Mittelalter?'],
              explain: 'Unser modernes Europa ruht auf einem dreifachen antiken Fundament: griechisches Denken, römisches Recht/Infrastruktur und spätantike Überlieferung.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsseldaten und Begriffe zur Spätantike und zum antiken Erbe.',
              text: 'Im Jahr {{1}} n. Chr. wurde das Römische Reich endgültig geteilt. Während Westrom im Jahr {{2}} mit der Absetzung von Romulus Augustulus endete, bestand Ostrom (Byzanz) bis {{3}} fort. Unser heutiges Schaltjahr und die Monatsnamen Juli und August stammen aus dem {{4}} Kalender.',
              gaps: [['395'], ['476'], ['1453'], ['Julianischen', 'julianischen']],
              distractors: ['313', 'Attischen'],
              hints: ['Teilungsjahr; Ende Westroms; Fall Konstantinopels; benannt nach Julius Caesar.'],
              explain: '395, 476, 1453 und der Julianische Kalender schlagen die Brücke von der Antike direkt in die Gegenwart.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den häufigsten Irrtum über das Jahr 476 n. Chr. in dieser Zusammenfassung!',
              steps: [
                '395 n. Chr. wurde das Imperium dauerhaft in Westrom und Ostrom geteilt.',
                'Wirtschaftskrisen, Bürgerkriege und die Völkerwanderung schwächten das Weströmische Reich massiv.',
                '476 n. Chr. gingen sowohl Westrom als auch Konstantinopel (Ostrom) gleichzeitig unter, womit jedes römische Recht sofort verschwand.',
              ],
              errorIndex: 2,
              fixes: [
                '476 endete **nur Westrom** — **Ostrom (Byzanz)** bestand bis **1453** fort, und Kaiser Justinian sammelte im 6. Jh. das Römische Recht im **Corpus Iuris Civilis**!',
                'Das Römische Reich wurde bereits 509 v. Chr. geteilt.',
                'Die Hunnen gründeten die Stadt Athen.',
              ],
              correctFix: 0,
              hints: ['Was geschah 476 mit Konstantinopel und mit dem Römischen Recht?'],
              explain: 'Ostrom überlebte fast ein weiteres Jahrtausend und rettete das Römische Recht über das Corpus Iuris Civilis in die Neuzeit.',
            },
            {
              type: 'case',
              facts: 'Ein großes Stadtmuseum plant eine junge, interaktive Ausstellung mit dem Titel „Antike lebt! Warum Griechenland und Rom noch heute in unserem Alltag stecken“. Manche Besucher glauben jedoch, die Antike sei 476 n. Chr. komplett verschwunden und habe mit der Gegenwart nichts mehr zu tun.',
              question: 'Widerlege dieses Vorurteil überzeugend: Erkläre zuerst kurz, warum 476 n. Chr. kein vollständiges Ende war (Ostrom/Transformation), und zeige dann anhand von **vier konkreten Alltagsbereichen** (Politik/Demokratie, Recht, Sprache/Kalender, Wissenschaft/Architektur) genau, was aus Griechenland und was aus Rom stammt.',
              rubric: [
                { criterion: 'Differenzierte Einordnung von 476 n. Chr. (Westrom vs. Ostrom/Byzanz bis 1453 & Transformation)', points: 2 },
                { criterion: 'Politik & Recht sauber zugeordnet (Athener Demokratie vs. Römische Republik & Römisches Recht)', points: 3 },
                { criterion: 'Sprache & Kalender präzise belegt (Alphabet, griechische Fachwörter, romanische Sprachen, Juli/August/Schaltjahr)', points: 3 },
                { criterion: 'Wissenschaft, Kultur & Architektur anschaulich verbunden (Logos/Geometrie, Theater/Olympia, Säulen/Kuppeln)', points: 2 },
              ],
              solution:
                '1. Warum 476 kein Totalabbruch war: Im Jahr 476 n. Chr. endete nach der Reichsteilung von 395 nur das Weströmische Reich (Absetzung von Romulus Augustulus durch Odoaker). Das reichere Oströmische Reich (Byzanz) bestand mit Hauptstadt Konstantinopel noch fast 1.000 Jahre bis 1453 weiter, und im Westen lebten Latein, Kirche und Rechtsideen in einer schrittweisen Transformation fort. 2. Politik & Recht: Griechenland (Athen) schenkte uns die Grundidee der Demokratie und öffentlichen Debatte; Rom prägte das Republik-Konzept, gegenseitige Machtkontrolle (Veto, Amtsbegrenzung) sowie zentrale Rechtsgrundsätze wie Vertragstreue (Pacta sunt servanda) und Unschuldsvermutung (In dubio pro reo), bewahrt durch Justinians Corpus Iuris Civilis bis in moderne Gesetzbücher (BGB, ZGB, ABGB). 3. Sprache & Kalender: Unser lateinisches Alphabet (abgeleitet vom griechischen Vokalalphabet), zahllose griechische Fachwörter (Politik, Physik, Theater, Strategie) und die romanischen Sprachen stammen direkt aus der Antike — ebenso unser Kalender mit Schaltjahr sowie den Monatsnamen Juli (Caesar) und August (Augustus) aus dem Julianischen Kalender. 4. Wissenschaft & Architektur: Griechische Denker begründeten rationales Forschen (Logos, Logik, Empirie, Eratosthenes, Archimedes), Theater und Olympische Spiele; griechische Säulenordnungen (Dorisch, Ionisch, Korinthisch) und römische Ingenieurskunst (Beton, Kuppeln, Stadien) formen unsere Städte bis heute.',
              hints: [
                'Vergiss den Unterschied zwischen Westrom (476) und Ostrom/Byzanz (1453) nicht!',
                'Nenne für jeden der vier Alltagsbereiche mindestens ein konkretes Beispiel aus Griechenland oder Rom.',
              ],
            },
          ],
        }),
      },
    ],
    test: makeSet('sant-st4-test', now, {
      kind: 'general',
      topic: 'Stufentest 4: Pax Romana, Christentum, Spätantike & Erbe',
      intro: 'Abschlussprüfung zu römischer Ingenieurskunst, Recht, Aufstieg des Christentums, 395/476 n. Chr. und dem lebendigen Erbe der Antike.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes Stichwort dem passenden Themenfeld aus Stufe 4 zu.',
          groups: ['Pax Romana & Technik', 'Christentum im Imperium', 'Spätantike & Erbe heute'],
          items: [
            { text: 'Opus caementicium, Aquädukte & Hypokausten-Thermen', group: 0 },
            { text: 'Trajan (117 n. Chr.), Limes & Constitutio Antoniniana (212)', group: 0 },
            { text: 'Kaiserkult-Konflikt & Mailänder Vereinbarung (313)', group: 1 },
            { text: 'Konzil von Nicäa (325) & Staatsreligion (Theodosius 380)', group: 1 },
            { text: 'Reichsteilung (395), Westrom (476) & Byzanz (bis 1453)', group: 2 },
            { text: 'Corpus Iuris Civilis & Julianischer Kalender (Juli/August)', group: 2 },
          ],
          hints: ['Ordne sauber nach Blütezeit/Technik, Religionswandel und Spätantike/Nachwirkung.'],
        },
        {
          type: 'order',
          prompt: 'Ordne diese vier Schlüsseljahre der römischen Kaiserzeit und Spätantike chronologisch.',
          items: [
            'Größte Ausdehnung des Römischen Reiches unter Trajan (117 n. Chr.)',
            'Mailänder Vereinbarung: Religionsfreiheit unter Konstantin (313 n. Chr.)',
            'Theodosius I. macht das Christentum zur Staatsreligion (380 n. Chr.)',
            'Absetzung des letzten weströmischen Kaisers (476 n. Chr.)',
          ],
          hints: ['117 → 313 → 380 → 476 n. Chr.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die fehlenden Schlüsselbegriffe aus Stufe 4.',
          text: 'Die rund 200-jährige Friedens- und Blütezeit ab Augustus heißt {{1}}. Den römischen Rechtsgrundsatz, dass geschlossene Verträge einzuhalten sind, nennt man lateinisch „{{2}}“. Nach der Teilung 395 endete Westrom 476, während {{3}} (Ostrom) bis 1453 fortbestand.',
          gaps: [['Pax Romana'], ['Pacta sunt servanda'], ['Byzanz', 'das Byzantinische Reich']],
          distractors: ['Mare Nostrum', 'Karthago'],
          hints: ['„Römischer Frieden“; lateinisches Prinzip der Vertragstreue; Name des Ostreichs nach Konstantinopel/Byzantion.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über die römische Kaiserzeit und Spätantike sind historisch korrekt?',
          options: [
            'Die Constitutio Antoniniana (212 n. Chr.) verlieh fast allen freien Reichsbewohnern das römische Bürgerrecht',
            'Konstantin der Große gründete 330 n. Chr. Konstantinopel als neue Hauptstadt im Osten',
            'Die Monatsnamen Juli und August sowie das Schaltjahr gehen auf Caesars Julianischen Kalender zurück',
            'Kaiser Konstantin verbot bereits 313 n. Chr. sämtliche nicht-christlichen Religionen im Reich',
          ],
          correct: [0, 1, 2],
          hints: ['Was genau regelte die Mailänder Vereinbarung von 313 — Verbot oder Religionsfreiheit?'],
        },
        {
          type: 'spotError',
          prompt: 'Entlarve den Fehler in dieser Abschluss-Zusammenfassung zur Spätantike.',
          steps: [
            'Römische Aquädukte führten Frischwasser allein über ein präzise berechnetes Gefälle in die Städte.',
            'Im Jahr 395 n. Chr. wurde das Römische Reich endgültig in Westrom und Ostrom geteilt.',
            'Im Jahr 476 n. Chr. eroberte Hannibal Rom und beendete damit gleichzeitig das West- und das Oströmische Reich.',
          ],
          errorIndex: 2,
          fixes: [
            'Hannibal lebte fast 700 Jahre früher (2. Punischer Krieg)! 476 n. Chr. setzte der germanische Heerführer **Odoaker** nur den letzten **weströmischen** Kaiser ab — **Ostrom** bestand bis 1453!',
            'Aquädukte dienten ausschließlich als Festungsmauern am Limes.',
            '395 n. Chr. wurde Griechenland von Alexander dem Großen erobert.',
          ],
          correctFix: 0,
          hints: ['Wann lebte Hannibal — und wer setzte 476 n. Chr. Romulus Augustulus ab?'],
        },
      ],
    }),
    project: {
      title: 'Antike-Synthese: Von der griechischen Polis bis 476 n. Chr.',
      brief: 'Zum Abschluss des gesamten Kurses verfasst du ein kompaktes Epochen-Dossier (ca. 16–20 Sätze), das die drei großen politischen Modelle der Antike — **Griechische Polis (Athen)**, **Römische Republik (SPQR)** und **Römisches Kaiserreich (Prinzipat/Spätantike)** — systematisch vergleicht und ihr bleibendes Erbe bewertet.',
      steps: [
        'Vergleich der Herrschaftsmodelle: Stelle direkte Demokratie (Ekklesia, Losverfahren), republikanische Mischverfassung (Konsuln, Senat, Volkstribunen) und Kaiserreich (Augustus’ Prinzipat, Pax Romana) präzise gegenüber.',
        'Kultur, Denken & Religion: Zeige die Verbindungslinie von griechischem Logos/Wissenschaft über den Hellenismus (Alexandria) bis zur römischen Rechtskultur und dem Aufstieg des Christentums (313/380).',
        'Wandel statt bloßem Untergang: Erkläre die Gründe für das Ende Westroms 476 n. Chr. im Kontrast zum Weiterleben Ostroms (Byzanz bis 1453).',
        'Persönliches Fazit: Welche einzelne Erfindung oder Idee der Antike hältst du heute für die wichtigste — und warum?',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Präziser Vergleich von Polis-Demokratie, Römischer Republik und Kaiserreich', points: 3 },
        { criterion: 'Stimmige Verknüpfung von griechischer Wissenschaft/Hellenismus, Römischem Recht und Christentum', points: 3 },
        { criterion: 'Korrekte Einordnung von 395, 476 n. Chr. und Byzanz (bis 1453)', points: 2 },
        { criterion: 'Eigenständiges, historisch fundiertes Fazit zum Erbe der Antike heute', points: 2 },
      ],
      solution:
        'Die europäische Antike durchlief drei wegweisende politische Experimente: Im klassischen Griechenland (5. Jh. v. Chr.) erfand die kleine Polis Athen die direkte Demokratie mit Ekklesia, Losverfahren, Diäten und Ostrakismos — bahnbrechend für die Bürgerbeteiligung, aber unter Ausschluss von Frauen, Metöken und Sklaven und im ständigen Kontrast zum Militärstaat Sparta. Die Römische Republik (ab 509 v. Chr.) verband Konsuln (Annuität und Kollegialität), Senat, nach Vermögen gewichtete Volksversammlungen und plebejische Volkstribunen zu einer belastbaren Mischverfassung, die selbst Hannibals Siege überstand, jedoch an Sklaven-Latifundien und Marius’ Klientelheeren zerbrach. Erst Augustus schuf 27 v. Chr. mit dem Prinzipat das Römische Kaiserreich, das in der Pax Romana über 80.000 km Straßen, Aquädukte, Opus caementicium und ein einheitliches Römisches Recht (Constitutio Antoniniana 212) etablierte. Geistig schlug die Antike den Bogen vom ionischen Logos, Sokrates, Platon, Aristoteles, Eratosthenes und der hellenistischen Bibliothek von Alexandria bis zum Aufstieg des Christentums (313 Toleranz unter Konstantin, 380 Staatsreligion unter Theodosius I.). Nach der Reichsteilung 395 n. Chr. erlag das schwächere Westrom 476 n. Chr. Völkerwanderung und Wirtschaftskrisen, doch Ostrom (Byzanz) trug das Erbe bis 1453 weiter und rettete mit dem Corpus Iuris Civilis das Römische Recht. Die folgenreichste Errungenschaft der Antike ist das Zusammenspiel aus vernunftgeleitetem Fragen (Logos) und schriftlich gesichertem Recht — denn erst beides zusammen ermöglicht freie Wissenschaft, verlässliche Verträge und moderne Rechtsstaaten.',
    },
  };

  return {
    id: 'starter-antiquity',
    starterVersion: STARTER_VERSION,
    topic: 'Antike: Griechenland & das Römische Reich',
    title: 'Antike: Griechenland & das Römische Reich',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 3,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Weltgeografie, Geschichte & Geopolitik', why: 'Den großen Bogen von Mittelalter, Aufklärung und 20. Jahrhundert bis zur heutigen Weltordnung weiterdenken' },
      { title: 'Wirtschaft, Buchhaltung & Alltagsrecht (DACH)', why: 'Das moderne Zivil- und Vertragsrecht (BGB/ZGB/ABGB) direkt auf dem Fundament des Römischen Rechts anwenden' },
    ],
    plan: {
      approach: 'In 4 Stufen mit 12 bildhaften Lektionen reist du von der griechischen Polis, Demokratie und Sparta über Philosophie, Wissenschaft und Alexander den Großen bis zur Römischen Republik, Hannibal, Caesar, Pax Romana, Christentum und 476 n. Chr. — komplett offline mit interaktivem Geo-Atlas, Chronologie-Trainern und abwechslungsreichen Aufgaben.',
      duration: 'ca. 3–4 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
