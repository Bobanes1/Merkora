import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

export function buildPsychPositiveSkill(now: number): Skill {
  // =========================================================================
  // STUFE 1: Wissenschaft des Glücks & das PERMA-Modell
  // =========================================================================
  const s1: Stage = {
    id: 'sppo-st1',
    name: 'Stufe 1: Wissenschaft des Glücks & das PERMA-Modell',
    goal: 'Positive Psychologie sauber von toxischer Positivität abgrenzen, das 5-Säulen-PERMA-Modell anwenden und die Mechanismen der hedonischen Adaptation durchschauen.',
    sheet: `# Positive Psychologie Stufe 1 – Spickzettel

- **Positive Psychologie (Seligman & Csikszentmihalyi, 1998):** Empirische Wissenschaft des menschlichen Gedeihens (*Flourishing*). Sie **ergänzt** die klinische Psychologie (von -8 auf 0), indem sie erforscht, was Menschen von 0 auf +8 trägt — auf Basis von Kontrollgruppen-, Längsschnitt- und Meta-Studien.
- **Abgrenzung zu toxischer Positivität (Susan David, *Emotional Agility*):** Unangenehme Gefühle wie Trauer, Angst oder Wut sind **wichtige Daten**, keine Defekte. Zwanghaftes Weglächeln („Good vibes only!“) erhöht Stress und isoliert; echte Positive Psychologie akzeptiert schwierige Gefühle und baut parallel Ressourcen auf.
- **Das PERMA-Modell (Seligman, 2011):** Wohlbefinden ist kein einzelner Wert, sondern ein 5-teiliges Dashboard:
  - **P – Positive Emotions:** Freude, Dankbarkeit, Neugier, Ruhe (*Broaden-and-Build* nach Fredrickson: weiten den Blick und bauen dauerhafte Ressourcen auf).
  - **E – Engagement:** Tiefes Aufgehen in passenden, fordernden Tätigkeiten.
  - **R – Relationships:** Tragfähige, warme soziale Verbindungen.
  - **M – Meaning:** Zugehörigkeit und Beitrag zu etwas, das größer ist als das eigene Ego.
  - **A – Accomplishment:** Erlebte Wirksamkeit, Meisterschaft und Fortschritt bei eigenen Zielen.
- **Hedonische Adaptation & Impact Bias (Gilbert & Wilson):** Wir gewöhnen uns erstaunlich rasch an materielle Upgrades (Status, Luxus, Gehalts-Peaks) und überschätzen systematisch, wie stark und lange künftige Höhen oder Tiefen anhalten.
- **Geld & Glück (Killingsworth, Kahneman & Mellers, 2023):** Einkommen wirkt stark bei existenzieller Sicherheit und danach mit abnehmendem (logarithmischem) Grenznutzen — Geld allein ersetzt jedoch kein emotionales Wohlbefinden bei tiefem Unglück.
- **Was der Adaptation trotzt:** Gemeinsame **Erlebnisse statt Dinge** (Gilovich), **prosoziales Ausgeben** (Dunn), bewusstes Auskosten (**Savoring**) und Abwechslung.`,
    lessons: [
      {
        id: 'sppo-l1',
        title: 'Was ist Positive Psychologie?',
        goal: 'Die wissenschaftliche Positive Psychologie klar von toxischer Positivität und bloßem Wunschdenken abgrenzen und ihren empirischen Ansatz verstehen.',
        set: makeSet('sppo-l1-set', now, {
          kind: 'general',
          topic: 'Positive Psychologie vs. Toxische Positivität',
          intro: '„Lächle einfach, dann wird alles gut!“ — Klingt nach Positiver Psychologie, ist aber genau das Gegenteil davon. Entdecke, was die echte Forschung wirklich sagt.',
          style: 'discovery',
          format: 'deepdive',
          mission: {
            title: 'Wissenschaft statt Glückskeks',
            role: 'Forschungs-Redakteur:in',
            setting: 'Du prüfst virale „Glücks-Tipps“ aus sozialen Medien anhand echter peer-reviewter Psychologie.',
            goal: 'Trenne evidenzbasierte Positive Psychologie messerscharf von toxischer Positivität und versteh, warum schwierige Emotionen dazugehören.',
          },
          hook: {
            title: 'Erst tippen: Womit beschäftigt sich Positive Psychologie?',
            text: 'Ein Freund fällt durch eine wichtige Prüfung und ist niedergeschlagen. Jemand sagt: „Denk einfach positiv, negative Gefühle ziehen nur Pech an!“ Was sagt die **wissenschaftliche Positive Psychologie** zu dieser Reaktion?',
            analogy: 'Wie ein Arzt, der einen gebrochenen Arm nicht schient, sondern nur ein buntes Pflaster darüberklebt.',
            check: {
              type: 'choice',
              q: 'Wie ordnet die Positive Psychologie den Spruch „Denk einfach positiv, negative Gefühle schaden nur“ ein?',
              options: [
                'Als Kernmethode von Martin Seligman',
                'Als toxische Positivität, die wichtige emotionale Signale unterdrückt und Stress verschärft',
                'Als einzigen Weg zu mehr Resilienz',
              ],
              correct: 1,
              why: 'Echte Positive Psychologie leugnet Leid nicht — sie erkennt unangenehme Gefühle als valide Signale an und erforscht, wie Menschen trotzdem Ressourcen aufbauen.',
            },
          },
          glossary: [
            { term: 'Positive Psychologie', def: 'Empirische Teildisziplin der Psychologie (initiiert u. a. von Martin Seligman & Mihaly Csikszentmihalyi), die Bedingungen für psychisches Gedeihen erforscht.', example: 'Kontrollierte Studien zu Stärken, Sinn und tragfähigen Beziehungen.' },
            { term: 'Flourishing (Gedeihen)', def: 'Zustand hohen emotionalen, psychologischen und sozialen Wohlbefindens — mehr als die bloße Abwesenheit von Krankheit.', example: 'Sich vital, verbunden und handlungsfähig fühlen.' },
            { term: 'Toxische Positivität', def: 'Zwanghafte Forderung nach ausschließlich positiven Gefühlen, die berechtigte Trauer, Angst oder Wut abwertet.', example: '„Hör auf zu klagen, anderen geht es viel schlechter!“' },
            { term: 'Emotionale Agilität', def: 'Konzept von Susan David: schwierige Gefühle achtsam wahrnehmen, benennen und werteorientiert handeln statt sie wegzudrücken.', example: 'Sagen: „Ich merke gerade Frust, weil mir dieses Projekt wichtig ist.“' },
          ],
          bites: [
            {
              title: 'Von -8 auf 0 — und von 0 auf +8',
              text: 'Jahrzehntelang konzentrierte sich die Psychologie nach dem Zweiten Weltkrieg fast ausschließlich auf psychische Störungen und Leid — bildlich gesprochen darauf, Menschen von **-8 auf 0** zu bringen. Als **Martin Seligman** 1998 Präsident der American Psychological Association wurde, startete er gemeinsam mit **Mihaly Csikszentmihalyi** eine Ergänzung: die **Positive Psychologie**. Sie erforscht wissenschaftlich, was das Leben lebenswert macht und Menschen von **0 auf +8** (zum *Flourishing*) trägt — ohne klinische Psychologie oder Therapie jemals ersetzen zu wollen.',
              analogy: 'Medizin heilt nicht nur Infekte, sondern erforscht auch Ernährung, Schlaf und Ausdauer — genauso ergänzt Positive Psychologie die klinische Psychologie.',
              takeaway: 'Abwesenheit von Krankheit bedeutet noch nicht automatisch Wohlbefinden; Positive Psychologie erforscht die zweite Hälfte des Kontinuums.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie verhält sich die Positive Psychologie zur klassischen klinischen Psychologie?',
                options: [
                  'Sie will Psychotherapie vollständig durch positives Denken ersetzen',
                  'Sie ergänzt die Erforschung psychischer Störungen um die empirische Erforschung von Wohlbefinden, Stärken und Sinn',
                  'Sie lehnt kontrollierte Experimente ab und arbeitet rein intuitiv',
                ],
                correct: 1,
                why: 'Seligman betonte ausdrücklich das Sowohl-als-auch: Leid lindern (-8 → 0) UND Gedeihen verstehen (0 → +8).',
              },
            },
            {
              title: 'Warum „Good Vibes Only“ schadet: Toxische Positivität',
              text: 'Das größte Missverständnis über Positive Psychologie ist die Verwechslung mit **toxischer Positivität** — dem Druck, jederzeit gut gelaunt zu sein und Trauer, Wut oder Angst wegzulächeln. Die Harvard-Psychologin **Susan David** zeigt in ihrer Forschung zur **Emotionalen Agilität**: Gefühle sind **Daten, keine Befehle**. Wer unangenehme Emotionen chronisch unterdrückt, erlebt messbar stärkeren physiologischen Stress, entfremdet sich von anderen und verpasst wichtige Warnsignale für unerfüllte Bedürfnisse.',
              contrast: {
                myth: '„Positive Psychologie heißt, schlechte Gefühle sofort wegzudrücken und immer optimistisch zu bleiben.“',
                reality: 'Echte Positive Psychologie validiert schwierige Gefühle als menschlich und nützlich — und nutzt realistische, evidenzbasierte Strategien statt Schönrederei.',
                why: 'Nur wer ein Problem ehrlich wahrnimmt, kann es konstruktiv lösen oder echte Unterstützung annehmen.',
              },
              takeaway: 'Angst, Trauer und Frust sind kein Versagen, sondern wertvolle Signale — Unterdrücken verstärkt sie nur.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Laut der Forschung zur Emotionalen Agilität führt chronisches Wegdrücken unangenehmer Gefühle langfristig zu weniger Stress.',
                answer: false,
                why: 'Im Gegenteil: Chronische Emotionsunterdrückung erhöht Stressreaktionen, schwächt Beziehungen und blockiert konstruktive Problemlösung.',
              },
            },
            {
              title: 'Wissenschaftliche Basis — inklusive gesunder Selbstkritik',
              text: 'Seriöse Positive Psychologie arbeitet mit **randomisierten Kontrollstudien (RCTs)**, **Längsschnittdaten** über Jahrzehnte und **Meta-Analysen**. Genau deshalb korrigiert sie sich auch selbst! Ein berühmtes Beispiel ist die frühere Behauptung einer magischen „Positivitäts-Quote von exakt 2,9013 zu 1“ — als Mathematiker und Psychologen (Brown, Sokal & Friedman, 2013) die Formel prüften, zerfiel sie; die solide Kernforschung (etwa zu Beziehungen, Flow oder Wenn-Dann-Plänen) blieb hingegen robust. Gute Wissenschaft prüft Effekte nüchtern, kennt Grenzen und verspricht keine Wunderheilungen.',
              pitfall: 'Vorsicht vor „Glücks-Coaches“, die kleine Effekte aus Einzelstudien als garantierte Erfolgsformel für jeden Menschen verkaufen!',
              takeaway: 'Echte Positive Psychologie erkennt man an überprüfbaren Studien, differenzierten Effektstärken und ehrlicher Selbstkorrektur.',
              check: {
                type: 'choice',
                q: 'Woran erkennst du seriöse Positive Psychologie gegenüber esoterischer Pop-Selbsthilfe?',
                options: [
                  'An Garantien wie „In 7 Tagen für immer glücklich“',
                  'An kontrollierten Studien, differenzierten Effektgrößen und der Bereitschaft, widerlegte Behauptungen zu korrigieren',
                  'Daran, dass sie unangenehme Emotionen komplett verbietet',
                ],
                correct: 1,
                why: 'Empirische Überprüfbarkeit, Replikation und realistische Grenzen trennen Wissenschaft von Wunschdenken.',
              },
            },
          ],
          figures: [
            {
              caption: 'Das psychische Kontinuum: Klinische Psychologie und Positive Psychologie decken gemeinsam den gesamten Bereich ab.',
              diagram: {
                type: 'numberline',
                title: 'Das Kontinuum psychischer Gesundheit',
                min: -10,
                max: 10,
                marks: [
                  { value: -8, label: 'Klinisches Leid' },
                  { value: 0, label: 'Neutral (0)' },
                  { value: 8, label: 'Flourishing (+8)' },
                ],
                ranges: [
                  { from: -10, to: 0, label: 'Heilen & Stabilisieren' },
                  { from: 0, to: 10, label: 'Positive Psychologie: Gedeihen' },
                ],
              },
            },
            {
              caption: 'Klare Trennlinie zwischen wissenschaftlicher Positiver Psychologie und toxischer Positivität.',
              diagram: {
                type: 'compare',
                title: 'Positive Psychologie vs. Toxische Positivität',
                columns: [
                  {
                    title: 'Positive Psychologie (empirisch)',
                    items: ['Akzeptiert Trauer, Angst & Wut als Signale', 'Basiert auf RCTs, Längsschnitt & Meta-Analysen', 'Ergänzt klinische Psychologie sinnvoll', 'Fördert realistischen Optimismus & Handeln'],
                  },
                  {
                    title: 'Toxische Positivität (Mythos)',
                    items: ['„Good vibes only!“ — beschämt Leid', 'Basiert auf Anekdoten & Kalendersprüchen', 'Verspricht Wunder ohne Evidenz', 'Verhindert ehrliche Hilfe & Problemlösung'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Deine Kollegin Mara hat nach monatelanger Arbeit eine wichtige Projekt-Absage erhalten und sagt niedergeschlagen: „Ich bin gerade echt enttäuscht und erschöpft.“ Wie reagierst du evidenzbasiert statt toxisch positiv?',
            steps: [
              'Emotion validieren statt wegreden: „Das ist nach so viel Einsatz absolut verständlich, dass du enttäuscht und erschöpft bist.“',
              'Keine Beschwichtigungs-Floskeln („Alles passiert aus einem Grund!“) — Raum für das Signal lassen.',
              'Offene, druckfreie Unterstützung anbieten: „Willst du heute einfach kurz Luft ablassen oder sollen wir morgen gemeinsam schauen, was davon brauchbar bleibt?“',
              'Erst nach emotionaler Entlastung behutsam Ressourcen und nächste realistische Schritte in den Blick nehmen.',
            ],
            answer: 'Erst ehrlich validieren, dann Wahlfreiheit lassen und erst im zweiten Schritt ressourcenorientiert nach vorn schauen.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum hilft der Satz „Sieh es positiv, die nächste Chance wird viel besser!“ in diesem Moment meist NICHT?',
              options: [
                'Er signalisiert unbewusst, dass Maras Enttäuschung unerwünscht ist, und erzeugt emotionale Distanz',
                'Weil Optimismus grundsätzlich in jeder Lebenslage schädlich ist',
              ],
              correct: 0,
              explain: 'Voreiliges Schönreden überspringt das menschliche Bedürfnis nach Gesehenwerden und wirkt abwertend statt stützend.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Aussage klar ein: Wissenschaftliche Positive Psychologie oder Toxische Positivität?',
              groups: ['Positive Psychologie (evidenzbasiert)', 'Toxische Positivität'],
              items: [
                { text: '„Es ist normal, nach einem Verlust traurig zu sein — lass uns schauen, was dir diese Woche gut tut.“', group: 0 },
                { text: '„Hör auf zu jammern, denk einfach dankbar, dann verschwindet deine Angst von selbst!“', group: 1 },
                { text: '„Gute Beziehungen und Sinn tragen langfristig messbar zum Wohlbefinden bei.“', group: 0 },
                { text: '„Wer unglücklich ist, hat sich einfach nur die falsche Einstellung ausgesucht.“', group: 1 },
                { text: '„Psychotherapie behandelt Depressionen; Positive Psychologie erforscht zusätzlich Faktoren für Gedeihen.“', group: 0 },
              ],
              hints: ['Prüfe: Werden schwierige Gefühle respektiert und Grenzen anerkannt, oder wird Leid weggedrückt und beschämt?'],
              explain: 'Wissenschaftliche Positive Psychologie integriert realistische Grenzen und schwere Gefühle, während toxische Positivität sie abwertet.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 2,
              sourceTitle: 'Social-Media-Post: „Mein 100%-Glücks-Geheimnis“',
              prompt: 'Seziere diesen Beitrag! Markiere Stellen mit **Toxischer Positivität**, **Emotionaler Validierung** und **Wissenschaftlicher Einordnung**.',
              tags: [
                { id: 'toxic', label: 'Toxische Positivität', color: '#e11d48' },
                { id: 'valid', label: 'Emotionale Validierung', color: '#059669' },
                { id: 'sci', label: 'Wissenschaftliche Basis', color: '#0284c7' },
              ],
              markup:
                'Im Netz liest man ständig: [[Streich einfach alle negativen Gedanken aus deinem Kopf, denn Trauer ist reine Zeitverschwendung!|toxic|Entwertet normale, schützende Emotionen]] In Wahrheit gilt: [[Wenn ein Projekt scheitert, sind Frust und Erschöpfung völlig verständliche Signale.|valid|Erkennt Gefühle als valide Daten an]] Genau deshalb [[prüft die Positive Psychologie Interventionen in Kontrollgruppen- und Längsschnittstudien, statt magische Sofort-Garantien zu geben.|sci|Empirische Methodik statt Wunschdenken]] Wer dagegen behauptet, [[ein simples Lächeln heile sogar schwere Depressionen ganz ohne Therapie|toxic|Gefährliche Verharmlosung klinischer Erkrankungen]], verwechselt Wissenschaft mit Wunschdenken.',
              hints: ['Achte auf Abwertung von Gefühlen / Wunderversprechen (toxisch), Anerkennung von Frust (Validierung) und Kontrollstudien (Wissenschaft).'],
              explain: 'Der Text macht den Kontrast greifbar: echte Forschung validiert Gefühle und prüft Effekte sauber, statt Leid wegzureden.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den zentralen Denkfehler in dieser Kritik an der Positiven Psychologie.',
              context: 'In einer Podiumsdiskussion über mentale Gesundheit am Arbeitsplatz fallen vier Aussagen.',
              steps: [
                'Klinische Psychologie ist unverzichtbar, um Menschen mit Depressionen oder Angststörungen wirksam zu behandeln.',
                'Die Positive Psychologie wurde ab 1998 angestoßen, um zusätzlich zu erforschen, wie Wohlbefinden, Stärken und Sinn entstehen.',
                'Da Positive Psychologie nur glückliche Menschen untersucht, behauptet sie, dass man traurige Gefühle unterdrücken und auf Psychotherapie verzichten sollte.',
                'Moderne Wohlbefindensforschung betont im Gegenteil Emotionale Agilität und klare Grenzen gegenüber klinischer Behandlung.',
              ],
              errorIndex: 2,
              fixes: [
                'Das ist ein Strohmann-Missverständnis: Seriöse Positive Psychologie ergänzt die klinische Versorgung und lehnt Gefühlsunterdrückung ausdrücklich ab.',
                'Klinische Psychologie gibt es erst seit 1998.',
                'Positive Psychologie verbietet jede Form von Forschung über Beziehungen.',
              ],
              correctFix: 0,
              hints: ['Welche Aussage verwechselt die wissenschaftliche Disziplin mit toxischer Positivität?'],
              explain: 'Positive Psychologie will klinische Psychologie weder ersetzen noch schwierige Emotionen tabuisieren.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über die wissenschaftliche Positive Psychologie treffen zu?',
              options: [
                'Martin Seligman und Mihaly Csikszentmihalyi prägten sie als empirische Ergänzung zur störungsorientierten Psychologie.',
                'Unangenehme Gefühle wie Trauer oder Ärger gelten in der Emotionalen Agilität als nützliche Informationssignale.',
                'Seriöse Forschung korrigiert sich selbst, wenn frühere Behauptungen (wie eine starre 2,9:1-Formel) einer Prüfung nicht standhalten.',
                'Positive Psychologie verspricht, dass jeder Mensch allein durch Willenskraft dauerhaft schmerzfrei und euphorisch sein kann.',
              ],
              correct: [0, 1, 2],
              hints: ['Drei Aussagen spiegeln echte Wissenschaft wider; eine ist ein klassisches Pop-Selbsthilfe-Versprechen.'],
              explain: 'Echte Positive Psychologie verbindet Neugier auf menschliches Gedeihen mit wissenschaftlicher Nüchternheit und Akzeptanz schwieriger Emotionen.',
            },
            {
              type: 'scenario',
              prompt: 'Praxis-Check: Dein guter Freund Lukas hat gerade seinen Traumjob in der letzten Bewerbungsrunde verloren. Begleite ihn klug — ohne toxische Positivität!',
              start: 'n1',
              meters: [
                { id: 'vertrauen', label: 'Vertrauen & Nähe', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'klarheit', label: 'Emotionale Agilität', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'n1',
                  text: 'Lukas sitzt still am Tisch und sagt: „Ich habe Wochen in die Vorbereitung gesteckt und jetzt diese Absage. Ich fühle mich gerade einfach nur leer und wütend.“',
                  choices: [
                    {
                      text: '„Das tut mir echt leid, Lukas. Nach so viel Herzblut ist es total nachvollziehbar, dass du wütend und leer bist. Magst du erzählen, was dich gerade am meisten trifft?“',
                      next: 'n2_open',
                      score: 2,
                      feedback: 'Stark! Du validierst seine Gefühle ohne Druck und öffnest einen sicheren Gesprächsraum.',
                      effects: { vertrauen: 25, klarheit: 20 },
                    },
                    {
                      text: '„Ach komm, alles passiert aus einem Grund! Lächle mal, mit negativer Energie ziehst du nur die nächste Absage an.“',
                      next: 'n2_closed',
                      score: 0,
                      feedback: 'Lehrbuch-Beispiel toxischer Positivität — Lukas fühlt sich unverstanden und zieht sich zurück.',
                      effects: { vertrauen: -25, klarheit: -20 },
                    },
                  ],
                },
                {
                  id: 'n2_open',
                  text: 'Lukas atmet hörbar aus und erzählt 10 Minuten offen. Dann sagt er: „Eigentlich nervt mich vor allem, dass ich wohl gar nichts gut genug kann.“ Wie hilfst du ihm mit realistischer Positiver Psychologie weiter?',
                  choices: [
                    {
                      text: '„Es ist hart, so eine Absage nicht auf den eigenen Wert zu beziehen. Gleichzeitig: Du bist unter 120 Leuten in die Endrunde gekommen — wollen wir am Wochenende in Ruhe schauen, welches Feedback du anfragen kannst?“',
                      next: 'end_strong',
                      score: 2,
                      feedback: 'Exzellent! Du erkennst den Schmerz an, trennst ein einzelnes Ergebnis vom Selbstwert und bietest einen realistischen nächsten Schritt.',
                      effects: { vertrauen: 20, klarheit: 25 },
                    },
                    {
                      text: '„Du bist das größte Genie der Welt, die Firma ist einfach dumm — denk gar nicht mehr darüber nach!“',
                      next: 'end_mid',
                      score: 1,
                      feedback: 'Gut gemeint, aber übertriebenes Schönreden hilft Lukas weder emotional noch strategisch wirklich weiter.',
                      effects: { vertrauen: 5, klarheit: -5 },
                    },
                  ],
                },
                {
                  id: 'n2_closed',
                  text: 'Lukas verstummt und sagt knapp: „Schon gut, ich will dir nicht die Laune verderben.“ Wie kannst du das Gespräch noch retten?',
                  choices: [
                    {
                      text: '„Stopp, mein Spruch eben war daneben — sorry! Du musst hier nichts weglächeln. Die Absage ist echt bitter, ich höre dir gern einfach zu.“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Sehr guter Reset! Ehrliches Korrigieren und echtes Zuhören bauen die Brücke wieder auf.',
                      effects: { vertrauen: 25, klarheit: 20 },
                    },
                    {
                      text: '„Genau, lass uns lieber über lustige Themen reden, dann vergisst du das sofort.“',
                      next: 'end_weak',
                      score: 0,
                      feedback: 'Ablenken statt anerkennen verstärkt das Gefühl, mit schwierigen Emotionen allein zu bleiben.',
                      effects: { vertrauen: -15, klarheit: -15 },
                    },
                  ],
                },
                {
                  id: 'end_strong',
                  text: 'Volltreffer! Lukas fühlt sich gesehen statt belehrt — und findet aus eigener Kraft wieder Boden unter den Füßen.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Solide gerettet: Du hast gemerkt, dass echte Unterstützung mit Anerkennung beginnt, nicht mit Durchhalteparolen.',
                  choices: [],
                },
                {
                  id: 'end_weak',
                  text: 'Lukas verabschiedet sich früh. Starte das Szenario noch einmal und trenne echte Empathie von toxischer Positivität!',
                  choices: [],
                },
              ],
              hints: ['Erst Gefühle anerkennen (Validierung), dann ohne Druck realistische Perspektiven öffnen.'],
              explain: 'Wissenschaftliche Positive Psychologie verbindet emotionale Ehrlichkeit mit realistischer Ressourcenorientierung.',
            },
          ],
        }),
      },
      {
        id: 'sppo-l2',
        title: 'Das PERMA-Modell: Die 5 Säulen des Wohlbefindens',
        goal: 'Die fünf PERMA-Dimensionen nach Martin Seligman und Barbara Fredricksons Broaden-and-Build-Theorie verstehen und als persönliches Wohlbefindens-Dashboard anwenden.',
        set: makeSet('sppo-l2-set', now, {
          kind: 'general',
          topic: 'Das PERMA-Modell & Broaden-and-Build',
          intro: 'Wohlbefinden ist kein einzelner Gefühls-Regler — sondern ein Cockpit aus fünf messbaren Säulen. Lernen wir jede einzelne kennen!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Das 5-Säulen-Cockpit',
            role: 'Wohlbefindens-Diagnostiker:in',
            setting: 'Du analysierst, warum manche Menschen trotz viel Freizeit unzufrieden sind, während andere in anspruchsvollen Projekten aufblühen.',
            goal: 'Nutze das PERMA-Modell und die Broaden-and-Build-Theorie, um Lücken im Wohlbefinden präzise zu erkennen und auszugleichen.',
          },
          glossary: [
            { term: 'PERMA-Modell', def: 'Martin Seligmans 5-Faktoren-Modell des Wohlbefindens: Positive Emotions, Engagement, Relationships, Meaning, Accomplishment.', example: 'Ein ausgeglichenes Profil über Genuss, Vertiefung, Nähe, Sinn und Erfolge.' },
            { term: 'Broaden-and-Build-Theorie', def: 'Theorie von Barbara Fredrickson: Positive Emotionen erweitern kurzfristig das Denken und Handeln (Broaden) und bauen langfristig psychische, soziale und geistige Ressourcen auf (Build).', example: 'Neugier und Freude fördern kreatives Ausprobieren und neue Freundschaften.' },
            { term: 'Meaning (Sinn)', def: 'Das Erleben, Teil von etwas zu sein und zu etwas beizutragen, das über das eigene unmittelbare Selbstinteresse hinausreicht.', example: 'Mentoring, Ehrenamt oder Arbeit mit klarem Nutzen für andere.' },
            { term: 'Accomplishment (Wirksamkeit)', def: 'Erleben von Fortschritt, Kompetenz und Zielerreichung um der Meisterschaft willen.', example: 'Ein anspruchsvolles Musikstück oder Forschungsprojekt erfolgreich abschließen.' },
          ],
          bites: [
            {
              title: 'Warum Glück mehr als gute Laune ist: Das PERMA-Dashboard',
              text: 'In seinem Werk *Flourish* (2011) stellte **Martin Seligman** fest: „Glücklichsein“ als reines Hochgefühl greift viel zu kurz. Ein Arzt auf einer Intensivstation oder eine Autorin beim Ringen um ein Kapitel erlebt nicht dauernd Euphorie — und führt dennoch oft ein zutiefst erfülltes Leben. Deshalb beschreibt das **PERMA-Modell** fünf eigenständige, messbare Bausteine des Gedeihens: **P**ositive Emotions (angenehme Gefühle), **E**ngagement (tiefes Aufgehen), **R**elationships (tragfähige Beziehungen), **M**eaning (Sinn) und **A**ccomplishment (Wirksamkeit & Zielerreichung).',
              analogy: 'Wie das Wetter-Cockpit eines Flugzeugs: Niemand bewertet die Flughöhe nur nach einer einzigen Anzeige — erst alle fünf Instrumente zusammen zeigen das ganze Bild.',
              takeaway: 'PERMA ist kein Zwang, überall 100 % zu erreichen, sondern eine Landkarte, um vernachlässigte Quellen des Wohlbefindens zu entdecken.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wofür steht das „M“ im PERMA-Modell nach Martin Seligman?',
                options: ['Motivation durch Geld', 'Meaning (Sinn und Beitrag zu etwas Größerem als dem eigenen Ego)', 'Meditation'],
                correct: 1,
                why: 'Meaning bezeichnet das Erleben von Bedeutsamkeit und Zugehörigkeit zu etwas, das über rein egoistische Ziele hinausgeht.',
              },
            },
            {
              title: 'Broaden-and-Build: Wozu positive Emotionen evolutionär da sind',
              text: 'Lange fragte sich die Forschung: Haben angenehme Gefühle wie Freude, Interesse, Dankbarkeit oder Staunen überhaupt einen evolutionären Zweck? **Barbara Fredrickson** (2001) lieferte mit der **Broaden-and-Build-Theorie** die Antwort: Während Angst und Wut den Fokus extrem **verengen** (Kampf-oder-Flucht-Tunnelblick), **erweitern** (*broaden*) positive Emotionen unseren geistigen Horizont — wir denken kreativer, sehen mehr Lösungswege und gehen offener auf Menschen zu. Über die Zeit **bauen** (*build*) diese Momente dauerhafte Ressourcen auf: Wissen, Resilienz und soziale Netzwerke.',
              analogy: 'Negative Emotionen sind wie ein greller Suchscheinwerfer bei Gefahr; positive Emotionen sind wie das Öffnen eines Weitwinkel-Objektivs, mit dem du neue Wege und Brücken entdeckst.',
              takeaway: 'Positive Emotionen sind kein flüchtiger Luxus — sie erweitern deine Perspektive und bauen bleibende psychische Reserven für schwere Zeiten auf.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Laut Barbara Fredricksons Broaden-and-Build-Theorie verengen positive Emotionen die Aufmerksamkeit genau wie akute Angst.',
                answer: false,
                why: 'Genau umgekehrt: Akute Angst verengt den Blick für schnelle Abwehr, während positive Emotionen das Denk- und Handlungsrepertoire erweitern.',
              },
            },
            {
              title: 'Individuelle Profile: Warum dein PERMA-Mix einzigartig ist',
              text: 'Studien mit dem *PERMA-Profiler* (Butler & Kern, 2016) zeigen: Jede der fünf Säulen trägt unabhängig zu Lebenszufriedenheit, Gesundheit und Arbeitsengagement bei — und Menschen gewichten sie verschieden. Manche blühen besonders über **Engagement** und **Accomplishment** auf, andere über **Relationships** und **Meaning**. Kritisch wird es vor allem, wenn ein Mensch sein gesamtes Leben auf eine einzige Säule stützt (z. B. nur beruflichen Erfolg *A*, während Beziehungen *R* und Genuss *P* verkümmern): Bricht diese eine Säule weg, kippt das ganze System.',
              pitfall: 'PERMA ist keine starre To-do-Liste für Perfektionisten — eine gezielte Stärkung deiner aktuell schwächsten Säule bringt oft den größten Hebel!',
              takeaway: 'Ein stabiles Wohlbefinden ruht auf mehreren Säulen: Diversifikation schützt emotional genau wie im Alltag.',
              check: {
                type: 'choice',
                q: 'Eine Software-Entwicklerin erzielt große berufliche Erfolge (A), vernachlässigt aber seit zwei Jahren alle Freundschaften (R) und Pausen (P). Was rät eine PERMA-Analyse?',
                options: [
                  'Nur noch härter an Accomplishment arbeiten, weil das ihre stärkste Säule ist',
                  'Die vernachlässigten Säulen R (Verbindung) und P (Erholung/Freude) gezielt im kleinen Maßstab wieder aufbauen',
                  'Sich sofort komplett vom Beruf zurückziehen',
                ],
                correct: 1,
                why: 'Wer alles auf eine Säule setzt, ist extrem verwundbar; kleine, regelmäßige Investitionen in die schwächsten Säulen stabilisieren das Gesamtsystem.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 5 Säulen des PERMA-Modells nach Martin Seligman (2011).',
              diagram: {
                type: 'concept',
                title: 'Das PERMA-Modell des Gedeihens',
                center: 'Wohlbefinden (PERMA)',
                branches: [
                  'P: Positive Emotionen',
                  'E: Engagement (Vertiefung)',
                  'R: Relationships (Beziehungen)',
                  'M: Meaning (Sinn)',
                  'A: Accomplishment (Erfolg)',
                ],
                highlight: 'M: Meaning (Sinn)',
              },
            },
            {
              caption: 'Barbara Fredricksons Broaden-and-Build-Aufwärtsspirale.',
              diagram: {
                type: 'cycle',
                title: 'Broaden-and-Build-Aufwärtsspirale',
                steps: [
                  'Positive Emotion (z. B. Neugier)',
                  'Broaden: Weiterer Blick & Kreativität',
                  'Build: Neue Fähigkeiten & Kontakte',
                  'Mehr Resilienz & Wohlbefinden',
                ],
                highlight: 'Broaden: Weiterer Blick & Kreativität',
              },
            },
          ],
          example: {
            problem: 'Tarek (29) arbeitet 55 Stunden pro Woche, liebt das fachliche Tüfteln (hohes E) und erreicht alle Quartalsziele (hohes A). Trotzdem fühlt er sich abends leer und ausgebrannt. Analysiere sein PERMA-Profil!',
            steps: [
              'Starke Säulen benennen: Engagement (E) beim Tüfteln und Accomplishment (A) bei Zielen sind hoch.',
              'Lücken identifizieren: Positive Emotionen / Regeneration (P), tragfähige Beziehungen (R) und tieferer Sinn über KPIs hinaus (M) kommen zu kurz.',
              'Kleinsten wirksamen Hebel wählen: Nicht alles auf einmal umkrempeln — zuerst ein fester wöchentlicher Abend mit Freunden (R + P) und ein Mentoring-Beitrag für Junior-Kolleg:innen (M).',
              'Nach 4 Wochen prüfen, welche Säule spürbar mehr Energie zurückbringt.',
            ],
            answer: 'Tareks Problem ist kein Mangel an Leistung, sondern ein unausgewogenes PERMA-Profil mit Defiziten bei R, M und P.',
            whatIf: {
              question: 'Was wäre, wenn Tarek stattdessen nur noch mehr Urlaub auf der Couch (P) machen würde, aber keinerlei sinnvolle Aufgaben (E/M/A) hätte?',
              answer: 'Reine Entspannung ohne Engagement, Sinn und Wirksamkeit führt nach kurzer Erholung oft zu Langeweile und innerer Leere — deshalb braucht es das Zusammenspiel der Säulen.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede konkrete Alltagssituation der am besten passenden PERMA-Säule zu.',
              groups: ['P: Positive Emotionen', 'E: Engagement', 'R: Relationships', 'M: Meaning', 'A: Accomplishment'],
              items: [
                { text: 'Du bist beim Programmieren eines Musik-Tools so vertieft, dass du 90 Minuten völlig die Zeit vergisst.', group: 1 },
                { text: 'Du gibst einmal pro Woche ehrenamtlich Nachhilfe für Kinder aus benachteiligten Familien.', group: 3 },
                { text: 'Du lachst beim Abendessen herzlich mit engen Freund:innen und fühlst dich tief verstanden.', group: 2 },
                { text: 'Du genießt morgens bewusst den warmen Kaffee und das Sonnenlicht auf dem Balkon.', group: 0 },
                { text: 'Du schließt nach drei Monaten Training deinen ersten 10-km-Lauf erfolgreich ab.', group: 4 },
              ],
              hints: ['Zeitvergessenheit = E; Beitrag für andere = M; tiefe Nähe = R; Genuss/Freude = P; Ziel erreicht = A.'],
              explain: 'Jede Situation speist primär eine andere PERMA-Säule — oft verstärken sie sich sogar gegenseitig.',
            },
            makeLabelTask(
              'Beschrifte die fünf Säulen des PERMA-Modells in der Konzeptgrafik.',
              {
                type: 'concept',
                title: 'Das PERMA-Modell des Gedeihens',
                center: 'Wohlbefinden (PERMA)',
                branches: [
                  'P: Positive Emotionen',
                  'E: Engagement (Vertiefung)',
                  'R: Relationships (Beziehungen)',
                  'M: Meaning (Sinn)',
                  'A: Accomplishment (Erfolg)',
                ],
              },
              [1, 2, 3, 4, 5],
              ['Denke an die fünf Buchstaben P-E-R-M-A im Uhrzeigersinn!'],
              'Die fünf Säulen Positive Emotionen, Engagement, Relationships, Meaning und Accomplishment bilden gemeinsam Seligmans Wohlbefindens-Dashboard.',
            ),
            {
              type: 'cloze',
              afterBite: 1,
              prompt: 'Ergänze die Kernbegriffe zu Barbara Fredricksons Theorie und dem PERMA-Modell.',
              text: 'Laut Barbara Fredricksons {{1}}-Theorie erweitern positive Emotionen kurzfristig unser Denk- und Handlungsrepertoire und bauen langfristig dauerhafte {{2}} auf. Im PERMA-Modell beschreibt {{3}} das Gefühl, zu etwas Größerem als dem eigenen Ego beizutragen.',
              gaps: [['Broaden-and-Build', 'Broaden and Build'], ['Ressourcen'], ['Meaning', 'Sinn']],
              distractors: ['Verlustaversion', 'Konditionierung'],
              hints: ['Englischer Fachbegriff mit „Erweitern & Aufbauen“ + dauerhafte Reserven + das M in PERMA.'],
              explain: 'Broaden-and-Build erklärt den evolutionären Nutzen positiver Emotionen; Meaning verankert Sinn im PERMA-Modell.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den Denkfehler in dieser Interpretation des PERMA-Modells.',
              steps: [
                'Das PERMA-Modell misst Wohlbefinden über fünf eigenständige Dimensionen statt über eine einzige Glückszahl.',
                'Positive Emotionen wie Neugier oder Dankbarkeit erweitern laut Fredrickson den kognitiven Handlungsspielraum.',
                'Da positive Emotionen am Anfang von PERMA stehen, reicht es völlig aus, den ganzen Tag nach maximalem Vergnügen zu suchen — Sinn und Engagement sind dann überflüssig.',
                'Forschung zeigt, dass langfristige Zufriedenheit besonders stark aus der Kombination von Beziehungen, Sinn, Engagement und Wirksamkeit wächst.',
              ],
              errorIndex: 2,
              fixes: [
                'P (Positive Emotionen) ist nur eine von fünf Säulen — reines Vergnügungsstreben ohne E, R, M und A verflacht rasch.',
                'Das P in PERMA steht gar nicht für Positive Emotionen, sondern für Perfektionismus.',
                'Beziehungen spielen im PERMA-Modell keine Rolle.',
              ],
              correctFix: 0,
              hints: ['Welche Aussage verabsolutiert eine einzige Säule auf Kosten der vier anderen?'],
              explain: 'Gerade die Erkenntnis, dass gute Laune allein nicht genügt, war Seligmans Hauptgrund für die Entwicklung von PERMA.',
            },
            {
              type: 'connect',
              prompt: 'Verbinde jede PERMA-Säule mit dem psychologischen Mechanismus, über den sie primär wirkt!',
              nodes: [
                { id: 'p', label: 'P: Positive Emotionen', role: 'Säule' },
                { id: 'e', label: 'E: Engagement', role: 'Säule' },
                { id: 'r', label: 'R: Relationships', role: 'Säule' },
                { id: 'm', label: 'M: Meaning', role: 'Säule' },
                { id: 'a', label: 'A: Accomplishment', role: 'Säule' },
                { id: 'bb', label: 'Broaden-and-Build (Blick weiten)', role: 'Wirkung' },
                { id: 'abs', label: 'Tiefes Aufgehen & Fokus', role: 'Wirkung' },
                { id: 'bind', label: 'Emotionale Sicherheit & Rückhalt', role: 'Wirkung' },
                { id: 'zweck', label: 'Werte-Anker & Beitrag für andere', role: 'Wirkung' },
                { id: 'eff', label: 'Selbstwirksamkeit & Meisterschaft', role: 'Wirkung' },
              ],
              edgeKinds: [{ id: 'wirkt', label: 'stärkt primär', tone: 'primary' }],
              expected: [
                { from: 'p', to: 'bb', kind: 'wirkt' },
                { from: 'e', to: 'abs', kind: 'wirkt' },
                { from: 'r', to: 'bind', kind: 'wirkt' },
                { from: 'm', to: 'zweck', kind: 'wirkt' },
                { from: 'a', to: 'eff', kind: 'wirkt' },
              ],
              hints: ['Ordne jede der fünf Säulen links genau ihrem charakteristischen Kernmechanismus rechts zu.'],
              explain: 'Alle fünf PERMA-Dimensionen tragen über eigene psychologische Pfade zum stabilen Wohlbefinden bei.',
            },
          ],
        }),
      },
      {
        id: 'sppo-l3',
        title: 'Hedonische Adaptation & Glücks-Mythen',
        goal: 'Verstehen, warum wir uns an materielle Upgrades schnell gewöhnen, was die aktuelle Forschung zu Geld & Glück wirklich zeigt und welche Investitionen nachhaltig wirken.',
        set: makeSet('sppo-l3-set', now, {
          kind: 'general',
          topic: 'Hedonische Adaptation, Geld & Glücks-Mythen',
          intro: '„Wenn ich erst die größere Wohnung und das neue Auto habe, bin ich endlich zufrieden!“ — Warum diese Rechnung fast immer kippt und was stattdessen dauerhaft trägt.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Ausbruch aus der hedonischen Tretmühle',
            role: 'Entscheidungs-Coach',
            setting: 'Du begleitest Menschen nach Gehaltserhöhungen und größeren Käufen — und deckst auf, warum der Glücks-Kick so oft verpufft.',
            goal: 'Durchschaue Hedonische Adaptation und Impact Bias, trenne Geld-Mythen von Evidenz und lenke Zeit & Geld in dauerhaft wirksame Quellen.',
          },
          hook: {
            title: 'Vorhersage-Test: Wie lange freut dich ein teures Upgrade?',
            text: 'Stell dir vor, du kaufst dir dein absolutes Traum-Smartphone oder ziehst in eine deutlich schickere Wohnung. Du bist sicher: „Das macht mich jahrelang jeden Tag viel glücklicher!“ Wie nennt die Psychologie die systematische Überschätzung dieser Dauer und Intensität?',
            analogy: 'Wie ein neues Lieblingslied in Dauerschleife: Am ersten Tag Gänsehaut, nach zwei Wochen Hintergrundrauschen.',
            check: {
              type: 'choice',
              q: 'Welcher psychologische Effekt beschreibt, dass wir uns überraschend schnell an neue Umstände gewöhnen und zu unserer Basis-Zufriedenheit zurückkehren?',
              options: ['Hedonische Adaptation (Hedonische Tretmühle)', 'Stroop-Interferenz', 'Posttraumatisches Wachstum'],
              correct: 0,
              why: 'Hedonische Adaptation sorgt dafür, dass sich neue Besitztümer rasch wie der normale Alltag anfühlen.',
            },
          },
          glossary: [
            { term: 'Hedonische Adaptation', def: 'Tendenz des Menschen, sich an positive wie negative Veränderungen der Lebensumstände rasch zu gewöhnen und nahe an das ursprüngliche Wohlbefindens-Niveau zurückzukehren.', example: 'Nach 3 Monaten fühlt sich das neue Auto völlig selbstverständlich an.' },
            { term: 'Impact Bias', def: 'Systematische Fehleinschätzung beim Affective Forecasting (Gilbert & Wilson): Wir überschätzen Intensität und Dauer künftiger emotionaler Reaktionen.', example: 'Glauben, eine Absage oder ein Luxuskauf werde Jahre lang das tägliche Glück bestimmen.' },
            { term: 'Prosoziales Ausgeben', def: 'Geld für andere Menschen, gemeinsame Geschenke oder sinnvolle Zwecke ausgeben (Elizabeth Dunn) — erzeugt stabilere Zufriedenheit als reiner Selbstkonsum.', example: 'Einen Freund spontan zum Essen einladen statt das fünfte Gadget zu kaufen.' },
            { term: 'Savoring', def: 'Bewusstes Wahrnehmen, Verlangsamen und Auskosten positiver Momente (Fred Bryant), um der Gewöhnung entgegenzuwirken.', example: 'Einen Spaziergang ohne Smartphone mit allen Sinnen genießen und teilen.' },
          ],
          bites: [
            {
              title: 'Die hedonische Tretmühle & der Impact Bias',
              text: 'Schon 1978 sorgte eine klassische Studie von **Brickman, Coates & Janoff-Bulman** für Aufsehen: Selbst große Lebensereignisse wie ein Lottogewinn steigern das alltägliche Glück oft viel kürzer als gedacht — wir laufen auf einer **hedonischen Tretmühle** (**Hedonische Adaptation**). Wichtig ist dabei wissenschaftliche Präzision: Spätere Großstudien (z. B. Lucas, 2007) zeigen, dass Adaptation **nicht** überall 100 % beträgt — schwere chronische Arbeitslosigkeit oder der Verlust eines Partners hinterlassen durchaus langanhaltende Spuren. Bei **materiellem Luxus und Status-Upgrades** greift die Gewöhnung jedoch extrem schnell! Hinzu kommt der **Impact Bias** (Daniel Gilbert & Timothy Wilson): Beim Vorhersagen unserer Gefühle (*Affective Forecasting*) fokussieren wir nur das eine Ereignis und vergessen, dass der restliche Alltag weiterläuft.',
              analogy: 'Wie die Klimaanlage in einem Raum: Wenn du hereinkommst, spürst du die angenehme Kühle sofort — nach zwanzig Minuten nimmst du sie kaum noch wahr.',
              takeaway: 'Materielle Upgrades liefern kurze Dopamin-Spitzen, aber selten dauerhaftes Wohlbefinden — unser Gehirn passt seinen Maßstab blitzschnell an.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was beschreibt der **Impact Bias** nach Daniel Gilbert und Timothy Wilson?',
                options: [
                  'Wir unterschätzen stets, wie sehr uns neue Dinge langfristig freuen',
                  'Wir überschätzen systematisch, wie stark und wie lange künftige positive oder negative Ereignisse unser tägliches Glück prägen',
                  'Wir erinnern uns überhaupt nicht mehr an vergangene Erlebnisse',
                ],
                correct: 1,
                why: 'Beim Impact Bias blenden wir unsere Anpassungsfähigkeit und den restlichen Alltag aus — dadurch erscheinen künftige Peaks viel dauerhafter, als sie wirklich sind.',
              },
            },
            {
              title: 'Macht Geld doch glücklich? Die große Auflösung (2023)',
              text: 'Jahrelang stritten zwei Lager über die berühmte **Kahneman-&-Deaton-Studie (2010)**, wonach das emotionale Wohlbefinden ab ca. 75.000 US-Dollar stagnierte, während **Matthew Killingsworth (2021)** einen weiter steigenden Trend fand. 2023 taten sich beide Forscher mit Barbara Mellers in einer seltenen **Adversarial Collaboration** zusammen und lösten das Rätsel: Einkommen steigert das Wohlbefinden **logarithmisch** — eine **Verdopplung** des Einkommens (z. B. von 25.000 auf 50.000 € oder von 100.000 auf 200.000 €) bringt jeweils einen ähnlich großen Zugewinn, sodass jeder einzelne zusätzliche Euro oben immer schwächer wirkt! Besonders stark hilft Geld, um existenzielle Sorgen zu beseitigen; bei den unglücklichsten 15–20 % der Menschen flacht der Effekt jedoch ab einer Komfortschwelle ab, weil Geld tieferes emotionales Leid nicht heilt.',
              contrast: {
                myth: '„Geld macht überhaupt nicht glücklich“ ODER „Ab exakt 75.000 € bringt mehr Geld gar nichts mehr.“',
                reality: 'Geld schützt stark vor Armutsstress und steigert Wohlbefinden darüber hinaus mit **abnehmendem (logarithmischem) Grenznutzen** — ersetzt aber weder Beziehungen noch psychische Gesundheit.',
                why: 'Finanzielle Sicherheit schafft Spielraum und Zeit, doch oberhalb der Grundsicherung zählen Qualität der Zeit und Verbundenheit weit stärker.',
              },
              takeaway: 'Geld ist ein starkes Fundament gegen Stress — aber ab gesicherter Basis zählt weniger die Summe als wofür du es einsetzt.',
              check: {
                type: 'tf',
                statement: 'Die gemeinsame Studie von Killingsworth, Kahneman und Mellers (2023) zeigte, dass Geld bei sehr unglücklichen Menschen ab einer Komfortschwelle emotionales Leid kaum noch weiter lindert.',
                answer: true,
                why: 'Genau das versöhnte die früheren Widersprüche: Für die Mehrheit steigt das Wohlbefinden logarithmisch weiter, bei stark belasteten Menschen stößt Geld allein an Grenzen.',
              },
            },
            {
              title: 'Gegenmittel zur Tretmühle: Was langsam (oder kaum) verblasst',
              text: 'Nicht alles unterliegt derselben schnellen Gewöhnung! Vier wissenschaftlich belegte Strategien bremsen die hedonische Adaptation spürbar aus: Erstens **Erlebnisse statt Dinge** (Thomas Gilovich): Gemeinsame Reisen, Konzerte oder Kurse werden Teil deiner Identität, fördern soziale Bindung und werden in der Erinnerung oft sogar schöner — während Dinge altern und zum Status-Vergleich einladen. Zweitens **prosoziales Ausgeben** (Elizabeth Dunn): Schon kleine Beträge, die du für andere oder gemeinsame Momente einsetzt, steigern die Zufriedenheit messbar stärker als Selbstkonsum. Drittens **Zeit kaufen** (Ashley Whillans): Unangenehme Zeitfresser reduzieren. Viertens **Savoring** (Fred Bryant): Schöne Momente bewusst verlangsamen, teilen und variieren.',
              analogy: 'Dinge verlieren mit dem ersten Kratzer an Glanz; gute gemeinsame Erlebnisse zahlen über Jahre hinweg Erinnerungs-Dividende aus.',
              takeaway: 'Investiere Ressourcen in Zeit, Erlebnisse, prosoziale Gesten und bewusstes Savoring — dort bremst Adaptation am schwächsten.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Verwendung eines unerwarteten Bonus von 500 € wirkt laut Forschung (Gilovich, Dunn, Whillans) am nachhaltigsten gegen hedonische Adaptation?',
                options: [
                  'Ein rein prestigeorientiertes Marken-Accessoire kaufen, um Kollegen zu beeindrucken',
                  'Einen gemeinsamen Wochenend-Ausflug mit engen Freunden finanzieren und ein kleines Geschenk für einen lieben Menschen einplanen',
                  'Die 500 € impulsiv für mehrere Rabatt-Gadgets ausgeben, die in der Schublade landen',
                ],
                correct: 1,
                why: 'Gemeinsame Erlebnisse + prosoziales Ausgeben kombinieren soziale Verbindung, positive Erinnerungen und geringe Gewöhnung.',
              },
            },
          ],
          figures: [
            {
              caption: 'Typischer Verlauf der Hedonischen Adaptation: Kurzer Hochpunkt nach einem Luxuskauf, dann Rückkehr zur Basislinie.',
              diagram: {
                type: 'axes',
                title: 'Verlauf nach einem materiellen Upgrade',
                x: 'Zeit (Wochen / Monate)',
                y: 'Wohlbefinden',
                shape: 'umgekehrtes-u',
                label: 'Luxuskauf (schnelle Gewöhnung)',
                marks: [
                  { at: 20, label: 'Kauf-Peak' },
                  { at: 80, label: 'Rückkehr zur Basis' },
                ],
              },
            },
            {
              caption: 'Woran wir uns rasch gewöhnen vs. was dauerhaft zum Wohlbefinden beiträgt.',
              diagram: {
                type: 'compare',
                title: 'Schnelle vs. langsame Adaptation',
                columns: [
                  {
                    title: 'Schnelle Gewöhnung (verpufft rasch)',
                    items: ['Status- & Luxusgüter', 'Reiner sozialer Vergleich', 'Gleichförmige Routine-Käufe', 'Passives Konsumieren'],
                  },
                  {
                    title: 'Nachhaltig wirksam (trotzt Adaptation)',
                    items: ['Gemeinsame Erlebnisse (Gilovich)', 'Prosoziales Ausgeben (Dunn)', 'Zeit & Entlastung kaufen (Whillans)', 'Bewusstes Savoring & Vielfalt'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Nadia erhält eine Gehaltserhöhung von 350 € netto pro Monat. Sie überlegt: „Lease ich mir endlich das teurere Status-Auto oder nutze ich das Geld anders?“ Wende die Forschung zur hedonischen Adaptation an.',
            steps: [
              'Impact Bias prüfen: Das neue Auto begeistert 4–8 Wochen, danach wird der Arbeitsweg im Stau genauso erlebt wie zuvor — die monatliche Fixkosten-Last bleibt aber.',
              'Chronische Stressoren (niedrige Adaptation!) prüfen: Ein langer, lauter Pendelweg oder permanenter Zeitdruck nutzen sich kaum ab — hier Geld für Entlastung/Zeit einzusetzen wirkt enorm.',
              'Nachhaltigen Mix planen: Einen Teil für finanzielle Sicherheit zurücklegen (senkt Zukunftsstress), einen Teil in gemeinsame Erlebnisse, prosoziale Einladungen oder Zeitersparnis investieren.',
              'Bewusstes Savoring einbauen: Nicht alles im Autopilot konsumieren, sondern besondere Momente bewusst zelebrieren.',
            ],
            answer: 'Finanzielle Sicherheit + Entlastung von Alltagsstress + gemeinsame Erlebnisse schlagen das Status-Upgrade dauerhaft.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum wirkt der Abbau eines täglichen Stressors (z. B. 45 Min. weniger Stau) oft nachhaltiger als ein schickeres Auto im selben Stau?',
              options: [
                'Weil wir uns an Lärm, Stau und Zeitdruck deutlich schlechter gewöhnen als an Ledersitze',
                'Weil Autos grundsätzlich niemals Freude bereiten können',
              ],
              correct: 0,
              explain: 'An chronische Alltags-Belastungen wie Stau oder Lärm adaptiert der Mensch kaum — sie abzubauen bringt anhaltende Entlastung.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Maßnahme ein: Führt sie meist zu schneller hedonischer Adaptation oder zu nachhaltigem Wohlbefinden?',
              groups: ['Schnelle Adaptation (kurzer Kick)', 'Nachhaltig wirksam'],
              items: [
                { text: 'Jedes Jahr das neueste Smartphone-Flaggschiff auf Raten kaufen', group: 0 },
                { text: 'Mit zwei Freund:innen einen gemeinsamen Kochkurs und Ausflug planen', group: 1 },
                { text: 'Einen Teil des Bonus für eine Zeitersparnis im Alltag (z. B. Haushaltshilfe bei Stressspitzen) nutzen', group: 1 },
                { text: 'Sich ein größeres Status-Büro erkämpfen, um neidische Blicke zu ernten', group: 0 },
                { text: 'Einen schönen Spaziergang bewusst ohne Handy mit Savoring auskosten', group: 1 },
              ],
              hints: ['Status-Dinge verlieren rasch ihren Reiz; Erlebnisse, Zeitgewinn, Verbundenheit und Savoring tragen länger.'],
              explain: 'Die Art der Verwendung entscheidet mehr über dauerhaftes Wohlbefinden als der reine Kaufpreis.',
            },
            {
              type: 'estimate',
              afterBite: 1,
              prompt: 'Laut der gemeinsamen Studie von Killingsworth, Kahneman & Mellers (2023) steigt Wohlbefinden logarithmisch mit dem Einkommen — derselbe Glückszuwachs erfordert jeweils eine Einkommens-Verdopplung. Bei rund wie viel Prozent der **unglücklichsten** Menschen flachte der Geld-Effekt ab einer Komfortschwelle jedoch ab? (Im Text genannter Bereich: 15–20 %)',
              min: 0,
              max: 60,
              step: 1,
              unit: '%',
              answer: 18,
              tolerance: 4,
              hints: ['Erinnere dich an Bite 2: Es betraf etwa das unterste Fünftel (15–20 %).'],
              explain: 'Bei rund 15–20 % der besonders unglücklichen Menschen linderte zusätzliches Geld ab einer Komfortschwelle emotionales Leid kaum noch weiter.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den psychologischen Trugschluss in diesem Lebensplan.',
              context: 'Leon (31) hat gerade einen gut bezahlten Job angenommen.',
              steps: [
                'Leon legt zuerst einen soliden Notgroschen zurück, um finanzielle Sorgen abzubauen.',
                'Anschließend überlegt er, wie er seine Zufriedenheit in den nächsten fünf Jahren maximieren kann.',
                'Er rechnet: „Wenn mich mein neuer 3.000-€-Fernseher heute doppelt so glücklich macht, dann bringt mir ein noch teureres Auto, eine Luxusuhr und ein doppelt so großes Haus fünf Jahre lang jeden Tag pure Dauer-Euphorie.“',
                'Er vergisst dabei, seine engen Freundschaften und seine Freizeit zu pflegen.',
              ],
              errorIndex: 2,
              fixes: [
                'Das ist ein klassischer Impact Bias + Unterschätzung der Hedonischen Adaptation: Materielle Upgrades werden nach Wochen zum neuen Normalzustand.',
                'Ein Notgroschen ist völlig nutzlos für psychische Gesundheit.',
                'Geld hat laut Forschung absolut gar keinen Einfluss auf existenzielle Sicherheit.',
              ],
              correctFix: 0,
              hints: ['Welche Annahme ignoriert die schnelle Gewöhnung an materielle Statusgüter?'],
              explain: 'Hedonische Adaptation nivelliert Statuskäufe rasch wieder ein, während vernachlässigte Beziehungen dauerhaft fehlen.',
            },
            {
              type: 'multi',
              prompt: 'Welche Befunde der modernen Glücks- und Geld-Forschung sind korrekt?',
              options: [
                'Finanzielle Sicherheit im unteren Einkommensbereich hat einen großen Effekt, weil sie chronischen Existenzstress beseitigt.',
                'Gemeinsame Erlebnisse liefern im Schnitt nachhaltigere Zufriedenheit als rein materielle Statusgüter (Gilovich).',
                'Prosoziales Ausgeben (Geld für andere oder gemeinsame Momente) steigert das Wohlbefinden oft stärker als reiner Selbstkonsum (Dunn).',
                'Hedonische Adaptation bedeutet, dass Menschen sich an absolut alles — auch an schwere Dauer-Arbeitslosigkeit — innerhalb von 2 Wochen zu 100 % anpassen.',
              ],
              correct: [0, 1, 2],
              hints: ['Achte auf die wichtige wissenschaftliche Nuance bei Option 4: Adaptation ist stark bei Konsum, aber NICHT 100 % bei schweren Krisen!'],
              explain: 'Moderne Forschung unterscheidet präzise zwischen rascher Konsum-Adaptation und anhaltenden Belastungen wie Armut oder Arbeitslosigkeit.',
            },
            {
              type: 'scenario',
              prompt: 'Entscheidungs-Labor: Du erhältst einen unerwarteten Jahresbonus von 3.000 € netto. Setze ihn so ein, dass dein Wohlbefinden in 6 Monaten noch spürbar profitiert!',
              start: 'b1',
              meters: [
                { id: 'glueck', label: 'Nachhaltiges Wohlbefinden', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'ruhe', label: 'Finanzielle Ruhe', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'b1',
                  text: 'Die 3.000 € sind auf deinem Konto. Dein Notgroschen ist noch etwas dünn (nur 1 Monatsgehalt), gleichzeitig lockt ein glänzendes 2.800-€-Luxus-Gadget im Schaufenster.',
                  choices: [
                    {
                      text: 'Ich packe 1.500 € direkt in meinen Notgroschen (Stress-Puffer) und plane die anderen 1.500 € bewusst gegen die hedonische Tretmühle.',
                      next: 'b2_smart',
                      score: 2,
                      feedback: 'Klug! Existenzielle Sicherheit reduziert Hintergrundstress dauerhaft — und du hast noch 1.500 € für wirksame Glücks-Hebel.',
                      effects: { glueck: 15, ruhe: 30 },
                    },
                    {
                      text: 'Ich kaufe sofort das 2.800-€-Gadget — man lebt nur einmal, das macht mich das ganze Jahr euphorisch!',
                      next: 'b2_gadget',
                      score: 0,
                      feedback: 'Impact Bias pur: Nach 3 Wochen ist das Gadget Alltag, und dein Sicherheits-Puffer bleibt dünn.',
                      effects: { glueck: 5, ruhe: -20 },
                    },
                  ],
                },
                {
                  id: 'b2_smart',
                  text: 'Du hast noch 1.500 € frei. Du hast seit Monaten kaum Zeit für deine engsten Freunde und bist vom wöchentlichen Putz-/Organisations-Stress genervt. Wie investierst du?',
                  choices: [
                    {
                      text: 'Ich plane einen gemeinsamen Wochenend-Trip mit engen Freunden (Erlebnis + R), lade meine Eltern zum Essen ein (prosozial) und kaufe mir in Stresswochen gezielt Zeit-Entlastung.',
                      next: 'end_top',
                      score: 2,
                      feedback: 'Evidenzbasierter Volltreffer! Du kombinierst Erlebnisse (Gilovich), prosoziales Ausgeben (Dunn) und Zeitgewinn (Whillans).',
                      effects: { glueck: 35, ruhe: 15 },
                    },
                    {
                      text: 'Ich kaufe mir 15 kleine Online-Schnäppchen hintereinander, damit jede Woche ein Paket kommt.',
                      next: 'end_mid',
                      score: 1,
                      feedback: 'Viele kurze Dopamin-Kicks, aber schnelle Gewöhnung und wenig bleibende Tiefe.',
                      effects: { glueck: 5, ruhe: 0 },
                    },
                  ],
                },
                {
                  id: 'b2_gadget',
                  text: 'Vier Wochen später liegt das teure Gadget meist im Regal — der Kick ist verflogen. Dir bleiben noch 200 €. Wie holst du noch das Beste heraus?',
                  choices: [
                    {
                      text: 'Ich nutze die 200 € für einen bewussten Ausflug mit Freunden + ein kleines Dankeschön-Essen und genieße den Tag ohne Smartphone (Savoring).',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Schöne Korrektur! Selbst mit kleinem Budget liefern Verbindung, prosoziale Gesten und Savoring nachhaltige Freude.',
                      effects: { glueck: 25, ruhe: 5 },
                    },
                    {
                      text: 'Ich kaufe teures Zubehör für das Gadget, vielleicht kommt der Kick dann zurück.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Du läufst schneller auf der hedonischen Tretmühle — mehr Konsum löst Gewöhnung nicht auf.',
                      effects: { glueck: -10, ruhe: -10 },
                    },
                  ],
                },
                {
                  id: 'end_top',
                  text: 'Meisterhaft! Sechs Monate später sprechen du und deine Freunde noch immer lächelnd über das Wochenende — und dein Finanzpuffer hält dir den Rücken frei.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gute Einsichten! Mit etwas mehr Fokus auf Erlebnisse, Sicherheit und Zeitgewinn trotzt dein Bonus der Adaptation noch stärker.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Die Tretmühle hat gewonnen — starte das Szenario erneut und nutze die Hebel von Gilovich, Dunn & Whillans!',
                  choices: [],
                },
              ],
              hints: ['1) Grundsicherheit stärken, 2) Erlebnisse, prosoziales Ausgeben & Zeitgewinn statt Status-Objekte wählen!'],
              explain: 'Wer die hedonische Tretmühle kennt, investiert Geld bewusst in Sicherheit, Zeit, Erlebnisse und Beziehungen.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sppo-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest: Wissenschaft des Glücks, PERMA & Hedonische Adaptation',
      intro: 'Zeig, dass du Positive Psychologie, PERMA, Broaden-and-Build und Hedonische Adaptation sicher beherrschst!',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jede Aussage dem exakten Konzept aus Stufe 1 zu.',
          groups: ['Toxische Positivität', 'Broaden-and-Build', 'Hedonische Adaptation', 'Meaning (PERMA)'],
          items: [
            { text: '„Reiß dich zusammen und lächle — negative Gefühle haben hier nichts verloren!“', group: 0 },
            { text: 'Nach sechs Wochen fühlt sich die doppelt so teure Uhr genauso alltäglich an wie die alte.', group: 2 },
            { text: 'Neugier und Freude erweitern den geistigen Blick und lassen neue kreative Ideen entstehen.', group: 1 },
            { text: 'Die Überzeugung, dass die eigene Arbeit einen spürbaren Nutzen für andere Menschen stiftet.', group: 3 },
          ],
          hints: ['Abwerten von Gefühlen = toxisch; Blick weiten = Broaden-and-Build; schnelle Gewöhnung = Adaptation; Beitrag = Meaning.'],
        },
        {
          type: 'spotError',
          prompt: 'Entlarve den wissenschaftlichen Fehler in dieser Zusammenfassung zu Geld und Glück.',
          steps: [
            'Im unteren Einkommensbereich verringert mehr Geld spürbar existenzielle Ängste und steigert das Wohlbefinden deutlich.',
            'Oberhalb der Grundsicherung wirkt zusätzliches Einkommen laut Killingsworth, Kahneman & Mellers (2023) logarithmisch mit abnehmendem Grenznutzen.',
            'Da Geld das Wohlbefinden immer linear unbegrenzt steigert, ersetzt ein hohes Gehalt zuverlässig tragfähige Freundschaften und psychische Gesundheit.',
            'Gemeinsame Erlebnisse, Zeitgewinn und prosoziales Ausgeben trotzen der hedonischen Adaptation deutlich besser als Statuskonsum.',
          ],
          errorIndex: 2,
          fixes: [
            'Geld wirkt abnehmend (logarithmisch), nicht linear — und bei stark unglücklichen Menschen kompensiert es fehlende Beziehungen oder emotionales Leid ab einer Schwelle kaum noch.',
            'Geld hilft im unteren Einkommensbereich überhaupt nicht gegen Existenzstress.',
            'Statuskonsum unterliegt niemals einer hedonischen Adaptation.',
          ],
          correctFix: 0,
          hints: ['Prüfe, welche Zeile das logarithmische Gesetz und die Grenzen von Geld verzerrt!'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die zwei zentralen Fachbegriffe aus Stufe 1.',
          text: 'Die systematische Überschätzung, wie stark und lange künftige Ereignisse unser Glück beeinflussen, heißt {{1}}. Das Wohlbefindens-Dashboard nach Martin Seligman trägt das Akronym {{2}}.',
          gaps: [['Impact Bias'], ['PERMA']],
          distractors: ['Stroop-Effekt', 'WOOP'],
          hints: ['Begriff von Gilbert & Wilson + 5-Buchstaben-Akronym von Seligman.'],
        },
        {
          type: 'order',
          prompt: 'Bringe die 4 Schritte der Broaden-and-Build-Aufwärtsspirale (Fredrickson) in die logische Reihenfolge.',
          items: [
            'Du erlebst eine echte positive Emotion (z. B. Neugier oder Dankbarkeit).',
            'Dein Denk- und Handlungsrepertoire weitet sich (Broaden: offenerer Blick, mehr Kreativität).',
            'Du probierst Neues aus und baust bleibende psychische oder soziale Ressourcen auf (Build).',
            'Diese Ressourcen stärken deine Resilienz und ermöglichen künftig noch mehr Wohlbefinden.',
          ],
          hints: ['Emotion → Weiten (Broaden) → Aufbauen (Build) → langfristige Resilienz.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen stimmen mit der evidenzbasierten Positiven Psychologie überein?',
          options: [
            'Positive Psychologie ergänzt die klinische Psychologie, ersetzt aber keine Therapie bei psychischen Erkrankungen.',
            'Emotionale Agilität (Susan David) behandelt auch Trauer oder Wut als wertvolle Informationssignale.',
            'Prosoziales Ausgeben und gemeinsame Erlebnisse wirken nachhaltiger gegen Gewöhnung als reine Statusobjekte.',
            'PERMA verlangt, dass man rund um die Uhr ausschließlich euphorische Gefühle empfindet.',
          ],
          correct: [0, 1, 2],
          hints: ['PERMA ist ein ausgewogenes 5-Säulen-Modell, keine Dauer-Euphorie-Pflicht!'],
        },
      ],
    }),
    project: {
      title: 'Mini-Projekt 1: Dein persönliches PERMA-Dashboard & Anti-Tretmühlen-Audit',
      brief: 'Erstelle eine ehrliche, evidenzbasierte Standortbestimmung deines Wohlbefindens über alle fünf PERMA-Säulen und entwirf zwei konkrete Anpassungen gegen hedonische Adaptation.',
      steps: [
        'PERMA-Selbsteinschätzung: Bewerte jede der 5 Säulen (P, E, R, M, A) für die letzten 4 Wochen auf einer Skala von 1–10 und notiere je 1 konkreten Beleg aus deinem Alltag.',
        'Lücken-Analyse: Markiere deine aktuell stärkste Säule (Ressource) und deine aktuell schwächste Säule (größter Hebel).',
        'Anti-Tretmühlen-Check: Identifiziere eine wiederkehrende Ausgabe oder Gewohnheit mit schneller Adaptation und ersetze sie durch eine Investition in Erlebnisse, prosoziales Ausgeben, Zeitgewinn oder Savoring.',
        'Emotionale Agilität: Formuliere 1 eigenen Satz, mit dem du dir bei Rückschlägen künftig toxische Positivität ersparst und Gefühle als Daten wahrnimmst.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Alle 5 PERMA-Säulen mit konkreten Alltagsbelegen ehrlich bewertet', points: 3 },
        { criterion: 'Klare Ableitung von stärkster Ressource und schwächster Hebel-Säule', points: 2 },
        { criterion: 'Konkreter Tausch gegen hedonische Adaptation (Erlebnis / prosozial / Zeit / Savoring)', points: 3 },
        { criterion: 'Authentische Formulierung für Emotionale Agilität statt toxischer Positivität', points: 2 },
      ],
      solution:
        'PERMA-Dashboard (Beispiel):\n1. Einschätzung: P = 6 (gute Musik & Kaffee, wenig Erholung), E = 8 (tiefes Aufgehen im Studium), R = 5 (Freunde zuletzt oft vertröstet), M = 7 (Thema hat echten Nutzen), A = 8 (zwei Meilensteine geschafft).\n2. Analyse: Stärkste Säulen sind E und A; größter Hebel liegt bei R (Beziehungen) und bewusster Regeneration (P).\n3. Anti-Tretmühlen-Tausch: Statt monatlich ~60 € für impulsive Online-Kleinkäufe auszugeben, lade ich zweimal im Monat eine enge Freundin zum gemeinsamen Kochen/Ausflug ein (Erlebnis + R + prosozial) und genieße sonntags 30 Min. Spaziergang ohne Handy (Savoring).\n4. Emotionale Agilität: „Wenn ich erschöpft oder frustriert bin, ist das kein Versagen, sondern ein Hinweis auf ein unerfülltes Bedürfnis nach Pause oder Klarheit.“',
    },
  };

  // =========================================================================
  // STUFE 2: Flow, Charakterstärken & Motivation
  // =========================================================================
  const s2: Stage = {
    id: 'sppo-st2',
    name: 'Stufe 2: Flow, Charakterstärken & Motivation',
    goal: 'Den Flow-Kanal präzise herstellen, eigene VIA-Charakterstärken in der Goldenen Mitte einsetzen und echte intrinsische Motivation nach der Selbstbestimmungstheorie fördern.',
    sheet: `# Positive Psychologie Stufe 2 – Spickzettel

- **Flow (Mihaly Csikszentmihalyi):** Zustand völligen, selbstvergessenen Aufgehens in einer aktiven, fordernden Tätigkeit (*autotelische Erfahrung*).
  - **Flow-Matrix (Fähigkeit × Herausforderung):**
    - Hoch / Hoch → **Flow-Kanal** (optimale Balance knapp über dem aktuellen Können)
    - Niedrig Fähigkeit / Hoch Herausforderung → **Überforderung / Angst**
    - Hoch Fähigkeit / Niedrig Herausforderung → **Langeweile / Unterforderung**
    - Niedrig / Niedrig → **Apathie**
  - **3 Voraussetzungen:** Klare Teilziele, unmittelbares Feedback, Passung von Anforderung & Können (+ Schutz vor Unterbrechungen). *Junk Flow* (endloses Scrollen) betäubt nur, baut aber keine Kompetenz auf.
- **VIA-Charakterstärken (Peterson & Seligman, 2004):** **6 Tugenden** (Weisheit, Mut, Menschlichkeit, Gerechtigkeit, Mäßigung, Transzendenz) mit **24 Charakterstärken**.
  - **Signaturstärken:** Fühlen sich authentisch und energetisierend an — sie täglich auf eine **neue Art** einzusetzen steigert Wohlbefinden nachhaltig (Seligman et al., 2005).
  - **Goldene Mitte (Niemiec):** Jede Stärke kann **unternutzt** (zu wenig) oder **übernutzt** (zu viel, z. B. Ehrlichkeit → Schroffheit) werden.
- **Selbstbestimmungstheorie / SDT (Deci & Ryan):** Drei universelle psychologische Grundbedürfnisse speisen intrinsische Motivation:
  1. **Autonomie** (Wahlfreiheit & Stimmigkeit — nicht Isolation!)
  2. **Kompetenz** (Wachstum & Wirksamkeit erleben)
  3. **Soziale Eingebundenheit** (Zugehörigkeit & Respekt)
- **Motivations-Kontinuum & Korrumpierungseffekt:** Amotivation → extern → introjiziert → identifiziert → integriert → intrinsisch. Kontrollierende externe Belohnungen können bestehende intrinsische Motivation zerstören (*Overjustification Effect*), während informatives Feedback sie stärkt.`,
    lessons: [
      {
        id: 'sppo-l4',
        title: 'Flow: Balance zwischen Fähigkeit und Herausforderung',
        goal: 'Die Flow-Matrix nach Mihaly Csikszentmihalyi anwenden, die drei strukturellen Flow-Bedingungen gestalten und echtes Flow sauber von passivem „Junk Flow“ trennen.',
        set: makeSet('sppo-l4-set', now, {
          kind: 'general',
          topic: 'Flow-Theorie nach Csikszentmihalyi',
          intro: 'Kennst du Momente, in denen du so tief in eine Aufgabe eintauchst, dass Stunden wie Minuten verfliegen und der innere Kritiker verstummt? Das ist kein Zufall — Flow folgt klaren psychologischen Gesetzen.',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: 'Architektur des Flow-Kanals',
            role: 'Fokus-Designer:in',
            setting: 'Du untersuchst, warum dieselbe Person montags im Projekt verzweifelt, mittwochs gähnt und freitags im absoluten Flow aufblüht.',
            goal: 'Steuere Fähigkeit, Herausforderung, Klarheit und Feedback so, dass aus Stress oder Langeweile echtes Flow entsteht.',
          },
          hook: {
            title: 'Intuitions-Check: Wann erleben Menschen im Alltag am häufigsten Flow?',
            text: 'Mihaly Csikszentmihalyi gab Tausenden Menschen im Alltag Pager (*Experience Sampling Method*), die zufällig piepten, um ihre aktuelle Stimmung zu messen. Was war das überraschendste Ergebnis?',
            analogy: 'Entgegen der Erwartung passiert das tiefste Aufgehen oft nicht auf dem Sofa vor dem Fernseher!',
            check: {
              type: 'choice',
              q: 'Wo berichteten Erwachsene in Csikszentmihalyis Alltagsstudien überraschend häufiger von Flow als in passiver Freizeit?',
              options: [
                'Beim endlosen Fernsehen und passiven Ausruhen',
                'Bei klar strukturierten, fordernden Aufgaben (oft sogar bei der Arbeit oder aktiven Hobbys)',
                'Ausschließlich im Urlaub ohne jede Aufgabe',
              ],
              correct: 1,
              why: 'Passive Freizeit führt oft in Apathie; Flow entsteht dort, wo klare Ziele, Feedback und eine passende Herausforderung zusammenkommen!',
            },
          },
          glossary: [
            { term: 'Flow', def: 'Zustand hoher, mühelos wirkender Vertiefung, in dem Handeln und Bewusstsein verschmelzen und Selbstzweifel verstummen (Csikszentmihalyi).', example: 'Klettern, Musizieren, tiefes Programmieren oder Schreiben an der Grenze des eigenen Könnens.' },
            { term: 'Experience Sampling Method (ESM)', def: 'Forschungsmethode, bei der Teilnehmende per Zufallssignal mitten im Alltag ihr aktuelles Erleben protokollieren.', example: 'Kurze Smartphone-Abfrage zu Tätigkeit, Herausforderung und Stimmung.' },
            { term: 'Autotelische Erfahrung', def: 'Tätigkeit, die ihren Lohn in sich selbst trägt (griech. autos = selbst, telos = Ziel) — man tut sie um ihrer selbst willen.', example: 'Schach spielen oder Malen aus reiner Freude am Prozess.' },
            { term: 'Junk Flow', def: 'Scheinbares Zeitvergessen durch passive Reizüberflutung (z. B. Endlos-Scrolling), das keine Fähigkeiten aufbaut und danach oft Leere hinterlässt.', example: 'Zwei Stunden Kurzvideos wischen und sich danach erschöpfter fühlen.' },
          ],
          bites: [
            {
              title: 'Die Flow-Matrix: Der schmale Kanal zwischen Angst und Langeweile',
              text: 'Der Psychologe **Mihaly Csikszentmihalyi** untersuchte Künstler, Chirurginnen, Bergsteiger und ganz normale Berufstätige mit der **Experience Sampling Method (ESM)**. Das zentrale Muster: **Flow** entsteht in der dynamischen Balance zwischen **wahrgenommener Fähigkeit** und **wahrgenommener Herausforderung** — idealerweise wenn beide **hoch** sind und die Aufgabe knapp über dem aktuellen Können liegt. Ist die Herausforderung viel zu hoch, entsteht **Überforderung / Angst**; ist sie viel zu niedrig, entsteht **Langeweile**; sind beide niedrig, kippt man in **Apathie**.',
              analogy: 'Wie beim Tennis: Gegen einen blutigen Anfänger langweilst du dich, gegen einen Weltmeister verlierst du frustriert jeden Ball — gegen jemanden knapp über deinem Niveau wächst du über dich hinaus.',
              takeaway: 'Flow ist dynamisch: Wenn deine Fähigkeit wächst, musst du die Herausforderung leicht anheben — sonst rutschst du in Langeweile!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du hast eine hohe Fähigkeit in einer Aufgabe, aber die Herausforderung ist extrem niedrig. In welchem Quadranten der Flow-Matrix befindest du dich?',
                options: ['Überforderung / Angst', 'Apathie', 'Langeweile / Unterforderung'],
                correct: 2,
                why: 'Hohe Fähigkeit + niedrige Herausforderung erzeugt Langeweile — hier hilft es, die Aufgabe anspruchsvoller oder kreativer zu gestalten.',
              },
            },
            {
              title: 'Die 3 Baupläne für Flow: Ziel, Feedback & Schutz vor Störung',
              text: 'Flow lässt sich nicht mit Gewalt befehlen, aber seine **strukturellen Voraussetzungen** sind gezielt gestaltbar: (1) **Klare unmittelbare Ziele** (du weißt genau, was der nächste konkrete Schritt ist — nicht nur „irgendwie produktiv sein“), (2) **unmittelbares Feedback** (du merkst rasch, ob dein Schritt funktioniert) und (3) **Passung von Können und Anforderung**. Mindestens ebenso entscheidend: **ungestörte Aufmerksamkeit**. Da der Einstieg in tiefen Fokus oft 10–20 Minuten braucht, zerschießen ständige Benachrichtigungen den Flow-Kanal schon im Ansatz.',
              analogy: 'Flow ist wie ein scheuer Waldvogel: Du kannst ihn nicht am Flügel herbeizerren, aber du kannst den ruhigen, klaren Raum schaffen, in dem er landet.',
              takeaway: 'Wenn Flow ausbleibt, prüfe immer zuerst die 3 Stellschrauben: Ist das Teilziel klar? Gibt es schnelles Feedback? Stimmt der Schwierigkeitsgrad?',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Für echtes Flow genügt es, sich ein sehr vages Fernziel („irgendwann erfolgreich sein“) zu setzen, ohne klares unmittelbares Feedback.',
                answer: false,
                why: 'Genau das Gegenteil: Flow braucht kristallklare nächste Schritte und rasches Feedback, damit das Gehirn nicht ins Grübeln abdriftet.',
              },
            },
            {
              title: 'Echtes Flow vs. „Junk Flow“ (Warum Scrollen dich leer zurücklässt)',
              text: 'Viele verwechseln Flow mit dem Zeitvergessen beim stundenlangen Scrollen in Kurzvideo-Feeds oder passivem Serien-Binge. Doch Csikszentmihalyi zog eine scharfe Grenze: Echtes Flow erfordert **aktive Investition psychischer Energie** und führt zu **Wachstum und Komplexität** — danach fühlst du dich lebendig, gestärkt und kompetenter. Passives „**Junk Flow**“ kapert lediglich die Aufmerksamkeit über variable Dopamin-Reize, verlangt kein Können und hinterlässt oft Erschöpfung oder Reue.',
              contrast: {
                myth: '„Zwei Stunden Social-Media-Feeds durchwischen war totaler Flow, ich habe völlig die Zeit vergessen!“',
                reality: 'Zeitvergessenheit allein ist noch kein Flow — echtes Flow kombiniert aktive Herausforderung, Kompetenzwachstum und belebende Wirkung danach.',
                why: 'Die Nachwirkung entlarvt den Unterschied sofort: Echtes Flow nährt Energie und Stolz, Junk Flow hinterlässt oft geistige Trägheit.',
              },
              takeaway: 'Prüfe den „Danach-Test“: Fühlst du dich nach der Aktivität wacher und gewachsen (Flow) oder betäubt und leer (Junk Flow)?',
              check: {
                type: 'choice',
                q: 'Welches Merkmal unterscheidet echtes Flow am zuverlässigsten von passivem „Junk Flow“?',
                options: [
                  'Bei echtem Flow vergeht die Zeit besonders langsam',
                  'Echtes Flow erfordert aktiven Einsatz eigener Fähigkeiten an einer passenden Herausforderung und fördert Wachstum',
                  'Echtes Flow tritt nur bei körperlichem Extremsport auf',
                ],
                correct: 1,
                why: 'Flow kann beim Schreiben, Kochen, Musizieren, Coden oder Sport auftreten — entscheidend ist aktive Kompetenz-Anwendung, nicht passiver Konsum.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 4-Quadranten-Flow-Matrix nach Mihaly Csikszentmihalyi.',
              diagram: {
                type: 'matrix',
                title: 'Flow-Matrix (Fähigkeit × Herausforderung)',
                x: 'Fähigkeit (niedrig → hoch)',
                y: 'Herausforderung (niedrig → hoch)',
                cells: [
                  'Überforderung / Angst',
                  'FLOW-KANAL (Balance)',
                  'Apathie / Gleichgültigkeit',
                  'Langeweile / Unterforderung',
                ],
              },
            },
            {
              caption: 'Der 4-Schritt-Einstieg, um bewusst in den Flow-Kanal zu kommen.',
              diagram: {
                type: 'flow',
                title: 'Systematisch in den Flow-Kanal',
                steps: [
                  '1. Klares 45-Min-Teilziel',
                  '2. Störquellen sperren',
                  '3. Schwierigkeit kalibrieren',
                  '4. Sofort-Feedback nutzen',
                ],
                highlight: '3. Schwierigkeit kalibrieren',
              },
            },
          ],
          example: {
            problem: 'Jonas muss eine 20-seitige Hausarbeit schreiben. Er starrt auf das leere Dokument, fühlt sich komplett erschlagen (Überforderung/Angst) und greift nach 3 Minuten zum Handy.',
            steps: [
              'Diagnose in der Flow-Matrix: Die wahrgenommene Herausforderung („20 perfekte Seiten“) übersteigt seine aktuelle Sicherheit massiv → Quadrant Überforderung/Angst.',
              'Herausforderung sinnvoll portionieren: Statt „ganze Arbeit“ definiert er ein klares 35-Minuten-Teilziel: „Rohe Gliederung für Kapitel 1 mit 5 Stichpunkten schreiben.“',
              'Feedback & Störschutz sichern: Handy in den Nebenraum; nach 35 Minuten zählt jeder fertige Stichpunkt als sichtbarer Fortschritt.',
              'Nachjustieren: Sobald der Einstieg läuft, steigert er schrittweise die Tiefe (erste Argumentationsabsätze).',
            ],
            answer: 'Durch Verkleinern des ersten Teilziels + Störschutz wandert Jonas von der Überforderung direkt in den Flow-Kanal.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum hilft „einfach noch mehr Disziplin!“ Jonas hier schlechter als das Zerlegen der Aufgabe?',
              options: [
                'Weil das Problem im Missverhältnis aus riesiger, unklarer Aufgabe und fehlendem Teilziel liegt — Struktur löst die Angst-Blockade direkt',
                'Weil Disziplin bei Hausarbeiten gar keine Rolle spielt',
              ],
              correct: 0,
              explain: 'Wer die Herausforderung auf ein machbares, klares Teilziel kalibriert, senkt die Angstschwelle und öffnet den Flow-Kanal.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            makeLabelTask(
              'Ordne die vier Erlebnis-Zustände in Csikszentmihalyis Flow-Matrix richtig zu!',
              {
                type: 'matrix',
                title: 'Flow-Matrix (Fähigkeit × Herausforderung)',
                x: 'Fähigkeit (niedrig → hoch)',
                y: 'Herausforderung (niedrig → hoch)',
                cells: [
                  'Überforderung / Angst',
                  'FLOW-KANAL (Balance)',
                  'Apathie / Gleichgültigkeit',
                  'Langeweile / Unterforderung',
                ],
              },
              [0, 1, 2, 3],
              ['Oben = hohe Herausforderung, rechts = hohe Fähigkeit. Wo treffen sich beide hohen Werte?'],
              'Hoch/Hoch ergibt Flow; Niedrig Fähigkeit/Hoch Herausforderung ergibt Angst; Hoch/Niedrig ergibt Langeweile; Niedrig/Niedrig ergibt Apathie.',
            ),
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Alltagsszene dem passenden Zustand der Flow-Matrix zu.',
              groups: ['Flow-Kanal', 'Überforderung / Angst', 'Langeweile', 'Apathie'],
              items: [
                { text: 'Eine erfahrene Buchhalterin muss drei Stunden lang bloß Adress-Aufkleber auf Umschläge kleben.', group: 2 },
                { text: 'Ein Hobby-Gitarrist übt ein Stück knapp über seinem Niveau, hört sofort jeden Fortschritt und vergisst die Zeit.', group: 0 },
                { text: 'Jemand ohne Grundkenntnisse soll in 20 Minuten allein eine komplexe Live-Serverstörung beheben.', group: 1 },
                { text: 'Ohne Lust, Ziel oder Anspruch träge durch das Abendprogramm zappen.', group: 3 },
              ],
              hints: ['Prüfe bei jeder Szene zuerst: Wie hoch ist das Können? Wie hoch ist die Anforderung?'],
              explain: 'Erst die Kombination aus Fähigkeits- und Herausforderungsniveau bestimmt den resultierenden Zustand.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Entlarve den Fehler in dieser „Flow-Strategie“ für das Wochenende.',
              steps: [
                'Sven möchte am Wochenende endlich wieder tiefen Flow statt Dauerstress erleben.',
                'Er nimmt sich vor, erst eine anspruchsvolle Holz-Werkbank zu bauen — mit klarem Plan und Maßband für direktes Feedback.',
                'Als er merkt, dass das Sägen Konzentration braucht, legt er alles weg und scrollt 3 Stunden durch Kurzvideos: „Da vergeht die Zeit noch schneller, das ist der effizienteste Flow überhaupt!“',
                'Am Sonntagabend wundert er sich, warum er sich träge und unzufrieden fühlt.',
              ],
              errorIndex: 2,
              fixes: [
                'Endloses Scrollen ist passives „Junk Flow“ ohne aktive Herausforderung oder Kompetenzaufbau — echtes Flow braucht den anfänglichen Aktivierungs-Schritt.',
                'Holzarbeit kann niemals Flow auslösen.',
                'Echtes Flow darf niemals Konzentration erfordern.',
              ],
              correctFix: 0,
              hints: ['Warum hinterlässt die Entscheidung in Schritt 3 am Ende eher Leere als Energie?'],
              explain: 'Der Einstieg in echtes Flow hat oft eine kleine „Aktivierungsenergie“ — belohnt danach aber mit Vitalität statt Leere.',
            },
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die 4 Schritte in die sinnvollste Reihenfolge, um eine zähe Arbeitsaufgabe in den Flow-Kanal zu führen.',
              items: [
                'Die Aufgabe in ein klares, überprüfbares 45-Minuten-Teilziel zerlegen.',
                'Smartphone und Benachrichtigungen für die gesamte Fokus-Phase stummschalten.',
                'Schwierigkeit justieren: bei Überforderung Hilfe/Zwischenschritt holen, bei Langeweile Zeit- oder Qualitäts-Challenge setzen.',
                'Direktes Feedback prüfen (Ergebnis testen) und den nächsten etwas anspruchsvolleren Schritt anknüpfen.',
              ],
              hints: ['Erst klares Ziel, dann Störungen weg, dann Balance justieren, dann Feedback-Schleife!'],
              explain: 'Klare Ziele + geschützter Fokus + kalibrierte Schwierigkeit + Feedback bilden das stabile Fundament für Flow.',
            },
            {
              type: 'scenario',
              prompt: 'Flow-Regie: Du arbeitest an einem wichtigen Daten- und Präsentationsprojekt. Steuere dich aus Überforderung und Langeweile gezielt in den Flow-Kanal!',
              start: 'f1',
              meters: [
                { id: 'flow', label: 'Flow-Tiefe', init: 35, min: 0, max: 100, unit: '%' },
                { id: 'energie', label: 'Wache Energie', init: 60, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'f1',
                  text: 'Montagmorgen, 09:00 Uhr: Vor dir liegt ein riesiger Datensatz mit 40 offenen Fragen. Du spürst Druck in der Brust (Überforderung) — gleichzeitig blinkt dein Chat alle 90 Sekunden.',
                  choices: [
                    {
                      text: 'Ich schalte Chat/Mail für 50 Minuten aus und picke genau EINE klare Kernfrage heraus, die ich mit einem sauberen Zwischenergebnis prüfe.',
                      next: 'f2_flow',
                      score: 2,
                      feedback: 'Perfekte Flow-Kalibrierung! Klares Teilziel + Störschutz senken die Angst und holen dich in den Kanal.',
                      effects: { flow: 35, energie: 15 },
                    },
                    {
                      text: 'Ich lasse den Chat offen und versuche, alle 40 Fragen gleichzeitig irgendwie im Blick zu behalten.',
                      next: 'f2_stress',
                      score: 0,
                      feedback: 'Maximale Überforderung plus ständige Unterbrechungen verhindern jede Vertiefung.',
                      effects: { flow: -15, energie: -20 },
                    },
                  ],
                },
                {
                  id: 'f2_flow',
                  text: 'Nach einer Stunde im tiefen Flow sind die kniffligen Analysen fertig! Jetzt musst du noch 30 Routine-Folien formatieren — du merkst, wie dein Kopf vor Langeweile abdriftet.',
                  choices: [
                    {
                      text: 'Ich erhöhe die Herausforderung spielerisch: Ich baue mir erst eine clevere Master-Vorlage und setze mir eine fokussierte 25-Minuten-Sprint-Challenge mit Qualitäts-Check.',
                      next: 'end_master',
                      score: 2,
                      feedback: 'Genial! Du hebst die Herausforderung gezielt an, statt in Langeweile oder Junk Flow abzurutschen.',
                      effects: { flow: 25, energie: 15 },
                    },
                    {
                      text: 'Ich schaue nebenbei eine Serie und klicke lustlos 2 Stunden an den Folien herum.',
                      next: 'end_ok',
                      score: 1,
                      feedback: 'Die Folien werden zwar irgendwann fertig, aber dein Fokus und deine Energie versanden.',
                      effects: { flow: -15, energie: -15 },
                    },
                  ],
                },
                {
                  id: 'f2_stress',
                  text: 'Nach 40 chaotischen Minuten hast du kaum Fortschritt und bist kurz davor, frustriert auf Kurzvideos auszuweichen. Wie rettest du den Vormittag?',
                  choices: [
                    {
                      text: 'Kurzer Reset: 3 Minuten aufstehen, Handy weglegen, genau EIN kleines überprüfbares Teilziel für 30 Minuten festlegen und starten.',
                      next: 'end_ok',
                      score: 2,
                      feedback: 'Starker Turnaround! Mit klarem Teilziel und Ruhe findest du noch in den produktiven Flow-Kanal.',
                      effects: { flow: 35, energie: 20 },
                    },
                    {
                      text: 'Ich gönne mir „zur Entspannung“ 45 Minuten Social-Media-Shorts, um den Kopf freizukriegen.',
                      next: 'end_junk',
                      score: 0,
                      feedback: 'Junk-Flow-Falle! Dein Gehirn ist danach noch unruhiger und der Berg wirkt noch größer.',
                      effects: { flow: -15, energie: -20 },
                    },
                  ],
                },
                {
                  id: 'end_master',
                  text: 'Flow-Meisterschaft! Du hast sowohl Überforderung als auch Langeweile souverän nachjustiert — und beendest den Block stolz und voller Energie.',
                  choices: [],
                },
                {
                  id: 'end_ok',
                  text: 'Solide gelöst! Du hast gespürt, wie direkt Teilziel, Störschutz und Schwierigkeits-Tuning deine Vertiefung steuern.',
                  choices: [],
                },
                {
                  id: 'end_junk',
                  text: 'Aus der Stress- in die Junk-Flow-Falle geraten — probiere das Szenario erneut und kalibriere deinen Flow-Kanal aktiv!',
                  choices: [],
                },
              ],
              hints: ['Bei Überforderung: Teilziel verkleinern + Störungen aus. Bei Langeweile: kluge Herausforderung / Vorlage / Sprint gestalten!'],
              explain: 'Flow entsteht durch aktives Kalibrieren von Anforderung, Können, Klarheit und Aufmerksamkeitsschutz.',
            },
          ],
        }),
      },
      {
        id: 'sppo-l5',
        title: 'Charakterstärken (VIA-Klassifikation)',
        goal: 'Die 6 Tugenden und 24 Charakterstärken nach Peterson & Seligman verstehen, Signaturstärken gezielt im Alltag nutzen und Unter- wie Übernutzung ausbalancieren.',
        set: makeSet('sppo-l5-set', now, {
          kind: 'general',
          topic: 'VIA-Charakterstärken & Signaturstärken',
          intro: 'Jahrzehntelang schaute Psychologie vor allem auf Defizite. Doch was passiert, wenn du systematisch erforschst, was bereits stark an dir ist — und wie du es klug dosierst?',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Stärken-Kalibrierung im Alltag',
            role: 'Stärken-Analyst:in',
            setting: 'Du analysierst, wie Charakterstärken Energie liefern — aber auch, warum selbst eine tolle Stärke im Übermaß nach hinten losgehen kann.',
            goal: 'Ordne die VIA-Klassifikation sicher zu, nutze Signaturstärken neu und erkenne die Goldene Mitte nach Ryan Niemiec.',
          },
          glossary: [
            { term: 'VIA-Klassifikation', def: 'Values in Action (Peterson & Seligman, 2004): kulturübergreifende Systematik aus 6 Tugenden und 24 erlernbaren Charakterstärken.', example: 'Neugier, Ehrlichkeit, Freundlichkeit, Fairness, Selbstregulation, Dankbarkeit.' },
            { term: 'Signaturstärken', def: 'Die etwa 3–7 prägendsten Charakterstärken einer Person, deren Einsatz sich authentisch, natürlich und energetisierend anfühlt.', example: 'Jemand mit der Signaturstärke „Liebe zum Lernen“ blüht beim Erkunden neuer Themen auf.' },
            { term: 'Goldene Mitte (Niemiec)', def: 'Ausgewogener, kontextsensibler Einsatz einer Stärke zwischen Unternutzung (zu wenig) und Übernutzung (zu viel).', example: 'Ehrlichkeit: zu wenig = Ausweichen, Goldene Mitte = klar & respektvoll, zu viel = verletzende Schroffheit.' },
          ],
          bites: [
            {
              title: 'Die VIA-Klassifikation: 6 Tugenden, 24 Charakterstärken',
              text: 'Um ein wissenschaftliches Gegengewicht zu Diagnosehandbüchern psychischer Störungen zu schaffen, analysierten **Christopher Peterson und Martin Seligman (2004)** philosophische, kulturelle und psychologische Traditionen weltweit. Das Ergebnis ist die **VIA-Klassifikation** (*Values in Action*): **6 universelle Tugenden** — **Weisheit**, **Mut**, **Menschlichkeit**, **Gerechtigkeit**, **Mäßigung** und **Transzendenz** — aufgefächert in **24 Charakterstärken** (wie Neugier, Ausdauer, Freundlichkeit, Fairness, Selbstregulation oder Dankbarkeit). Im Gegensatz zu reinem Talent (z. B. Körpergröße) sind Charakterstärken **moralisch wertgeschätzt und trainierbar**.',
              analogy: 'Wie eine Farbpalette mit 6 Grundfamilien und 24 Nuancen: Jeder Mensch trägt alle 24 in sich — aber in einer ganz eigenen Mischung.',
              takeaway: 'Charakterstärken sind keine starren Schubladen, sondern trainierbare Qualitäten, die sich in Verhalten und Entscheidungen zeigen.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie ist die VIA-Klassifikation nach Peterson & Seligman aufgebaut?',
                options: [
                  '4 Persönlichkeitstypen, in die man ein Leben lang fest einsortiert wird',
                  '6 übergeordnete Tugenden mit insgesamt 24 trainierbaren Charakterstärken',
                  '10 angeborene IQ-Faktoren ohne Bezug zu Verhalten',
                ],
                correct: 1,
                why: 'Die VIA-Klassifikation strukturiert 24 Charakterstärken unter 6 kulturübergreifend anerkannten Tugenden.',
              },
            },
            {
              title: 'Signaturstärken: Warum Stärken-Ausbau mehr bewegt als reine Schwächen-Jagd',
              text: 'Jeder Mensch besitzt etwa 3 bis 7 **Signaturstärken** — Stärken, die sich besonders stimmig, lebendig und authentisch anfühlen. In einer vielzitierten randomisierten Studie zeigten **Seligman, Steen, Park & Peterson (2005)**: Teilnehmende, die eine ihrer Top-Signaturstärken **eine Woche lang jeden Tag auf eine neue Art** einsetzten, berichteten noch **sechs Monate später** von höherem Wohlbefinden und weniger depressiven Symptomen als die Kontrollgruppe! Wichtig bleibt die realistische Balance: **Fatale Schwächen** (z. B. chronische Unzuverlässigkeit) muss man natürlich abfedern — doch echte Spitzenleistung und Lebensfreude entstehen fast immer durch das Ausbauen von Stärken, nicht durch das krampfhafte Glattbügeln jeder kleinen Durchschnittlichkeit.',
              contrast: {
                myth: '„Erst wenn ich alle meine Schwächen ausgemerzt habe, darf ich mich um meine Stärken kümmern.“',
                reality: 'Kritische Schwächen abfedern genügt oft — der größte Zuwachs an Energie, Flow und Wirksamkeit kommt aus dem kreativen Einsatz deiner Signaturstärken.',
                why: 'Schwächen-Arbeit kostet überproportional viel Energie für mittelmäßige Resultate; Signaturstärken setzen Motivation und Kreativität frei.',
              },
              takeaway: 'Nutze eine Signaturstärke bewusst auf eine **neue** Weise im Alltag — genau diese Neuheit bremst Gewöhnung und weckt Energie.',
              check: {
                type: 'tf',
                statement: 'In der Studie von Seligman et al. (2005) steigerte das bloße einmalige Ausfüllen des Stärken-Tests das Wohlbefinden über 6 Monate genauso stark wie das tägliche Anwenden einer Signaturstärke auf neue Art.',
                answer: false,
                why: 'Wissen allein verändert wenig — den nachhaltigen 6-Monats-Effekt brachte erst das aktive tägliche Einsetzen der Stärke auf neue Weise!',
              },
            },
            {
              title: 'Die Goldene Mitte: Wenn selbst Stärken zu viel werden',
              text: 'Eine besonders reife Einsicht der modernen Stärkenforschung stammt von **Ryan Niemiec**: Charakterstärken folgen keinem simplen „Mehr ist immer besser“, sondern Aristoteles’ **Goldener Mitte**. Jede Stärke hat eine **Unternutzung** (zu schwach eingesetzt), eine **optimale Balance** (passend zur Situation) und eine **Übernutzung** (übersteuert). Beispiel **Ehrlichkeit**: Unternutzung = feiges Schweigen; Goldene Mitte = klar und taktvolles Feedback; Übernutzung = rücksichtslose Schroffheit. Beispiel **Neugier**: Unternutzung = Gleichgültigkeit; Übernutzung = Indiskretion oder ständiges Verzettelungs-Chaos.',
              analogy: 'Wie Salz beim Kochen: Ganz ohne schmeckt es fade, genau richtig hebt es jedes Aroma — ein halbes Pfund verdirbt das ganze Gericht.',
              takeaway: 'Stärken-Kompetenz heißt nicht „immer Vollgas“, sondern die richtige Stärke im richtigen Maß für die jeweilige Situation wählen.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was ist ein klassisches Beispiel für die **Übernutzung** der Charakterstärke „Ausdauer / Beharrlichkeit“?',
                options: [
                  'Bei der ersten kleinen Hürde sofort aufgeben',
                  'An einer nachweislich gescheiterten Strategie stur festhalten und Erschöpfungssignale ignorieren',
                  'Ein anspruchsvolles Projekt mit klugen Pausen Schritt für Schritt vollenden',
                ],
                correct: 1,
                why: 'Übernutzte Beharrlichkeit kippt in Starrsinn und Burnout — die Goldene Mitte verbindet Dranbleiben mit kluger Anpassung.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 6 Tugenden der VIA-Klassifikation (Peterson & Seligman) mit je zwei Beispielstärken aus den 24 Stärken.',
              diagram: {
                type: 'hierarchy',
                title: 'VIA-Klassifikation (6 Tugenden → 24 Stärken)',
                root: 'VIA-Charakterstärken',
                children: [
                  { label: 'Weisheit', children: ['Neugier', 'Liebe zum Lernen'] },
                  { label: 'Mut', children: ['Ehrlichkeit', 'Ausdauer'] },
                  { label: 'Menschlichkeit', children: ['Freundlichkeit', 'Soziale Intelligenz'] },
                  { label: 'Gerechtigkeit', children: ['Fairness', 'Teamwork'] },
                  { label: 'Mäßigung', children: ['Selbstregulation', 'Bescheidenheit'] },
                  { label: 'Transzendenz', children: ['Dankbarkeit', 'Hoffnung & Humor'] },
                ],
              },
            },
            {
              caption: 'Stärken-Kalibrierung nach Ryan Niemiec: Unternutzung, Goldene Mitte und Übernutzung im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Die Goldene Mitte der Stärken',
                columns: [
                  { title: 'Unternutzung (zu wenig)', items: ['Neugier → Desinteresse', 'Ehrlichkeit → Wegducken', 'Mut → Vermeidung', 'Humor → Verbissenheit'] },
                  { title: 'Goldene Mitte (optimal)', items: ['Neugier → gezieltes Fragen', 'Ehrlichkeit → klar & respektvoll', 'Mut → beherzt & bedacht', 'Humor → verbindend & leicht'] },
                  { title: 'Übernutzung (zu viel)', items: ['Neugier → Verzettelung', 'Ehrlichkeit → Verletzende Härte', 'Mut → Leichtsinn', 'Humor → Verharmlosen ernster Themen'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Klara hat die Signaturstärken **Neugier**, **Ehrlichkeit** und **Freundlichkeit**. In ihrem Routine-Job langweilt sie sich oft — und im Team-Meeting platzte sie gestern schroff heraus: „Diese Präsentation ist komplett unlogisch!“ Wie nutzt sie ihre Stärken klüger?',
            steps: [
              'Übernutzung erkennen: Ihre Ehrlichkeit war gestern übersteuert — wahr im Kern, aber ohne den Ausgleich durch Freundlichkeit/Takt.',
              'Stärken-Kombination (Goldene Mitte): Sie koppelt Ehrlichkeit mit Freundlichkeit und Neugier: „Ich schätze die Vorarbeit — darf ich zwei Stellen fragen, bei denen mir die Logik noch nicht ganz klar ist?“',
              'Job Crafting gegen Routine-Langeweile: Sie setzt ihre Signaturstärke **Neugier** eine Woche lang jeden Tag neu ein (z. B. täglich eine intelligente Rückfrage an eine andere Abteilung oder eine neue Mini-Methode testen).',
              'Ergebnis: Mehr Energie im Alltag UND konstruktivere Zusammenarbeit im Team.',
            ],
            answer: 'Durch das Kombinieren von Ehrlichkeit + Freundlichkeit findet Klara die Goldene Mitte; durch Job Crafting aktiviert sie ihre Neugier.',
            whatIf: {
              question: 'Was würde passieren, wenn Klara aus Scham über ihre Schroffheit nun in Meetings gar nichts Kritisches mehr sagt?',
              answer: 'Dann kippt sie von der Übernutzung direkt in die Unternutzung — das Team verliert wichtige Hinweise. Das Ziel ist Balance, nicht Verstummen.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Charakterstärke der richtigen übergeordneten VIA-Tugend zu.',
              groups: ['Weisheit', 'Mut', 'Menschlichkeit', 'Mäßigung', 'Transzendenz'],
              items: [
                { text: 'Neugier & Kreativität', group: 0 },
                { text: 'Ausdauer & Ehrlichkeit', group: 1 },
                { text: 'Freundlichkeit & Soziale Intelligenz', group: 2 },
                { text: 'Selbstregulation & Vergebungsbereitschaft', group: 3 },
                { text: 'Dankbarkeit & Sinn für Schönheit', group: 4 },
              ],
              hints: ['Denken/Wissen = Weisheit; Standhaftigkeit = Mut; Wärme im Miteinander = Menschlichkeit; Maß halten = Mäßigung; über sich hinaus = Transzendenz.'],
              explain: 'Die 6 VIA-Tugenden ordnen die 24 Charakterstärken systematisch nach ihrer psychologischen Funktion.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 2,
              sourceTitle: 'Team-Protokoll: Drei Momente rund um Charakterstärken',
              prompt: 'Analysiere den Fallbericht! Markiere **Signaturstärke in der Goldenen Mitte**, **Übernutzung** und **Unternutzung**.',
              tags: [
                { id: 'golden', label: 'Goldene Mitte', color: '#059669' },
                { id: 'over', label: 'Übernutzung', color: '#e11d48' },
                { id: 'under', label: 'Unternutzung', color: '#d97706' },
              ],
              markup:
                'Im Projekt-Review zeigte sich ein klares Muster: Als ein riskanter Fehler auffiel, [[schwieg Ben aus Angst vor Konflikten komplett, obwohl er die Daten kannte|under|Unternutzung von Mut und Ehrlichkeit]]. Daraufhin [[fuhr Miriam dem Kollegen rücksichtslos über den Mund und nannte seine Arbeit „völlig unbrauchbar“|over|Übernutzung von Ehrlichkeit → verletzende Schroffheit]]. Erst Lea entspannte die Lage: [[Sie bedankte sich für die rasche Datensammlung, benannte den Rechenfehler klar und fragte neugierig nach Lösungsideen|golden|Kombination aus Freundlichkeit, Ehrlichkeit und Neugier in der Goldenen Mitte]]. Am Nachmittag [[verzettele sich Ben dann in 12 offenen Recherche-Tabs ohne eine einzige Aufgabe abzuschließen|over|Übernutzung von Neugier ohne Selbstregulation]].',
              hints: ['Schweigen trotz Wissen = Unternutzung; Schroffheit & Verzettelung = Übernutzung; Klarheit + Respekt = Goldene Mitte.'],
              explain: 'Das Konzept der Goldenen Mitte erklärt genau, warum Stärken kontextbewusst dosiert und kombiniert werden sollten.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              prompt: 'Entlarve den Denkfehler in diesem Entwicklungsplan.',
              steps: [
                'Elena entdeckt im VIA-Test, dass Kreativität, Soziale Intelligenz und Liebe zum Lernen ihre Top-Signaturstärken sind.',
                'Ihr fällt auf, dass sie bei trockener Detail-Buchhaltung nur durchschnittlich stark ist.',
                'Ihr Coach sagt: „Vergiss deine Top-Stärken für ein ganzes Jahr und trainiere ausschließlich Buchhaltung — nur wer jede Schwäche auf 100 % bringt, wird wirklich erfüllt.“',
                'Sinnvoller wäre es, ein verlässliches Mindest-System für Buchhaltung einzurichten und ihre Karriere rund um Kreativität, Lernen und Menschen auszubauen.',
              ],
              errorIndex: 2,
              fixes: [
                'Reine Defizit-Fixierung kostet enorm viel Energie bei mäßigem Gewinn: Kritische Schwächen absichern, aber Entwicklung und Wohlbefinden über Signaturstärken aufbauen!',
                'Man darf Buchhaltung niemals mit Hilfsmitteln organisieren.',
                'Signaturstärken lassen sich im Beruf grundsätzlich nicht einsetzen.',
              ],
              correctFix: 0,
              hints: ['Was sagt die Stärkenforschung über das Verhältnis von Schwächen-Management und Stärken-Ausbau?'],
              explain: 'Signaturstärken liefern den größten Hebel für Engagement und Zufriedenheit; Schwächen werden pragmatisch abgefedert.',
            },
            {
              type: 'cloze',
              prompt: 'Fülle die drei Schlüsselbegriffe zur Stärkenforschung korrekt aus.',
              text: 'Die {{1}}-Klassifikation nach Peterson und Seligman unterscheidet 6 Tugenden und 24 Charakterstärken. Die eigenen prägendsten Stärken nennt man {{2}}. Laut Ryan Niemiec liegt der wirksamste Einsatz zwischen Unternutzung und Übernutzung in der {{3}}.',
              gaps: [['VIA'], ['Signaturstärken'], ['Goldenen Mitte', 'Goldene Mitte']],
              distractors: ['PERMA', 'Apathie'],
              hints: ['3-Buchstaben-Kürzel + Begriff für Top-Stärken + Aristoteles-Prinzip der Balance.'],
              explain: 'VIA-Klassifikation, Signaturstärken und Goldene Mitte bilden das praxisnahe Dreieck der Charakterstärken-Arbeit.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über VIA-Charakterstärken stimmen?',
              options: [
                'Charakterstärken sind kulturübergreifend untersucht und prinzipiell trainierbar.',
                'Das gezielte Einsetzen einer Signaturstärke auf eine neue Art über eine Woche zeigte in Seligmans Studie langanhaltende positive Effekte.',
                'Übernutzung einer Stärke (z. B. übertriebener Humor in einer ernsten Trauerphase) kann Beziehungen schaden.',
                'Stärken-Arbeit bedeutet, fatale Schwächen komplett zu ignorieren und nie an sich zu arbeiten.',
              ],
              correct: [0, 1, 2],
              hints: ['Option 4 übertreibt ins Extrem — gute Stärken-Arbeit ignoriert keine kritischen Schwächen!'],
              explain: 'Reife Stärken-Nutzung verbindet Authentizität, Neuheit, situative Dosierung und pragmatisches Abfedern echter Schwachstellen.',
            },
          ],
        }),
      },
      {
        id: 'sppo-l6',
        title: 'Selbstbestimmungstheorie (Deci & Ryan)',
        goal: 'Die drei psychologischen Grundbedürfnisse (Autonomie, Kompetenz, Verbundenheit) sowie das Motivations-Kontinuum und den Korrumpierungseffekt meistern.',
        set: makeSet('sppo-l6-set', now, {
          kind: 'general',
          topic: 'Selbstbestimmungstheorie (SDT) nach Deci & Ryan',
          intro: 'Warum brennt jemand freiwillig stundenlang für ein Open-Source-Projekt — verliert aber sofort die Lust, sobald eine strenge Kontroll-Prämie eingeführt wird? Die Selbstbestimmungstheorie liefert die Antwort.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Der Motor echter Motivation',
            role: 'Lern- & Team-Architekt:in',
            setting: 'Ein hochmotiviertes Studierenden-Team verliert nach neuen Kontroll-Regeln plötzlich jede Eigeninitiative.',
            goal: 'Diagnostiziere verletzte SDT-Grundbedürfnisse, durchschaue den Korrumpierungseffekt und wecke nachhaltige selbstbestimmte Motivation.',
          },
          hook: {
            title: 'Das Kinder-Zeichen-Experiment (1973)',
            text: 'In einem berühmten Experiment von Lepper, Greene & Nisbett (1973) bekamen Kinder, die **ohnehin gern malten**, drei verschiedene Bedingungen: Gruppe A bekam vorher eine versprochene „Gute-Maler-Urkunde“, Gruppe B bekam überraschend hinterher eine Urkunde, Gruppe C bekam keine Belohnung. Welche Gruppe malte Wochen später freiwillig **am wenigsten**?',
            analogy: 'Wenn ein geliebtes Spiel plötzlich zur bezahlten Pflichtaufgabe wird, verändert sich das Gefühl dahinter.',
            check: {
              type: 'choice',
              q: 'Welche Kinder malten Wochen später in der freien Spielzeit deutlich seltener?',
              options: [
                'Gruppe A (die vorher eine versprochene Belohnung für das Malen erhalten hatte)',
                'Gruppe C (ohne Belohnung)',
                'Gruppe B (überraschendes Lob hinterher)',
              ],
              correct: 0,
              why: 'Die vorher versprochene, kontrollierende Belohnung verschob die Wahrnehmung von „Ich male aus Freude“ zu „Ich male nur für die Urkunde“ — der Korrumpierungseffekt!',
            },
          },
          glossary: [
            { term: 'Selbstbestimmungstheorie (SDT)', def: 'Umfassende Motivationstheorie von Edward Deci & Richard Ryan, gestützt auf drei angeborene psychologische Grundbedürfnisse.', example: 'Autonomie, Kompetenz und soziale Eingebundenheit fördern nachhaltige Motivation.' },
            { term: 'Autonomie', def: 'Erleben von Wahlfreiheit, innerer Stimmigkeit und Selbststeuerung des eigenen Handelns (nicht zu verwechseln mit Egoismus oder Isolation!).', example: 'Selbst wählen dürfen, in welcher Reihenfolge oder mit welcher Methode man ein Ziel erreicht.' },
            { term: 'Korrumpierungseffekt', def: 'Verdrängung bestehender intrinsischer Motivation durch kontrollierende, vorher angekündigte extrinsische Belohnungen (Overjustification / Undermining Effect).', example: 'Weniger Leselust bei Kindern, sobald jede gelesene Seite mit Punkten bezahlt wird.' },
            { term: 'Identifizierte Regulation', def: 'Wertvolle Form extrinsischer Motivation: Eine Aufgabe macht nicht zwingend Spaß, wird aber aus eigener Überzeugung als wichtig bejaht.', example: 'Steuerunterlagen sortieren, weil man finanzielle Klarheit persönlich schätzt.' },
          ],
          bites: [
            {
              title: 'Die 3 psychologischen Grundbedürfnisse: Der Treibstoff für Motivation',
              text: 'Nach über vier Jahrzehnten Forschung zeigten **Edward Deci und Richard Ryan** mit der **Selbstbestimmungstheorie (SDT)**: Echte, ausdauernde Motivation entsteht nicht durch Zuckerbrot und Peitsche, sondern wenn drei universelle Grundbedürfnisse genährt werden: (1) **Autonomie** — das Gefühl, aus eigenem Einverständnis zu handeln und Spielräume zu haben (nicht gleichbedeutend mit „alles allein machen“!), (2) **Kompetenz** — das Erleben, wirksam zu sein und durch passende Herausforderungen zu wachsen, und (3) **Soziale Eingebundenheit** (*Relatedness*) — Wertschätzung, Zugehörigkeit und gegenseitiger Respekt.',
              analogy: 'Wie Wasser, Sonnenlicht und Nährboden für eine Pflanze: Fehlt auch nur eines dauerhaft, welkt die Motivation trotz bester Vorsätze.',
              takeaway: 'Wenn deine eigene oder die Motivation eines Teams einbricht, prüfe sofort: Fehlt gerade Autonomie, Kompetenz oder Verbundenheit?',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was bedeutet **Autonomie** im Sinne der Selbstbestimmungstheorie (Deci & Ryan)?',
                options: [
                  'Völlig isoliert arbeiten und niemals Hilfe oder Zusammenarbeit annehmen',
                  'Sich als handelnde Person mit Wahlfreiheit und innerer Zustimmung zum eigenen Tun erleben',
                  'Überhaupt keine Ziele oder Strukturen haben',
                ],
                correct: 1,
                why: 'Autonomie verträgt sich hervorragend mit enger Teamarbeit — entscheidend ist innere Zustimmung statt äußerem Zwang.',
              },
            },
            {
              title: 'Mehr als Schwarz-Weiß: Das SDT-Motivations-Kontinuum',
              text: 'Ein häufiges Missverständnis lautet: „Extrinsische Motivation ist immer schlecht, nur intrinsische zählt!“ Doch im Alltag macht nicht jede wichtige Aufgabe Spaß (z. B. Zähneputzen oder Buchhaltung). Deshalb unterscheidet die SDT ein feines **Kontinuum**: von **Amotivation** (kein Sinn) über **externe Regulation** (reiner Druck/Lohn) und **introjizierte Regulation** (Schuldgefühle/Ego-Druck) hin zu **identifizierter Regulation** („Ich erkenne den persönlichen Wert!“) und **integrierter Regulation** (passt voll zu meiner Identität) bis zur **intrinsischen Motivation** (reine Freude an der Sache). Schon der Schritt von äußerem Druck zu **identifizierter** Motivation steigert Durchhaltevermögen und Wohlbefinden massiv!',
              analogy: 'Du musst das Joggen im Regen nicht lieben (intrinsisch) — wenn du es aus Überzeugung für deine Gesundheit tust (identifiziert), bleibst du trotzdem viel stabiler dran als aus schlechtem Gewissen.',
              takeaway: 'Nicht alles muss Spaß machen: Verbinde notwendige Pflichten mit einem echten persönlichen „Wofür“ (identifizierte Motivation)!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Eine Studentin lernt trockene Statistik-Grundlagen nicht aus reinem Spaß, aber aus echter Überzeugung, weil sie später psychologische Studien kritisch lesen will. Welche Stufe im SDT-Kontinuum ist das?',
                options: ['Externe Regulation (reiner Zwang)', 'Identifizierte Regulation (persönlich bejahter Wert)', 'Amotivation'],
                correct: 1,
                why: 'Sie identifiziert sich bewusst mit dem Sinn der Aufgabe — das ist hochqualitative, selbstbestimmte Motivation!',
              },
            },
            {
              title: 'Der Korrumpierungseffekt: Wann Belohnungen Motivation zerstören',
              text: 'Meta-Analysen von **Deci, Koestner & Ryan (1999)** bestätigten den überraschenden **Korrumpierungseffekt** (*Undermining Effect*): Wenn Menschen für eine Aufgabe, die sie bereits **intrinsisch** gern tun, vorher angekündigte, **kontrollierende** materielle Belohnungen erhalten („Mach X, dann kriegst du Y“), sinkt danach oft ihr echtes Interesse! Warum? Die Belohnung beschädigt das Gefühl von **Autonomie**. Anders wirkt **informatives, ehrliches Feedback** (oder eine unerwartete Anerkennung hinterher): Es stärkt das **Kompetenzerleben**, ohne Kontrolle auszuüben.',
              pitfall: 'Achtung bei reinen Routine-Aufgaben ohne intrinsischen Spaß (z. B. Dateneingabe): Hier schadet faire Bezahlung natürlich nicht — der Korrumpierungseffekt trifft vor allem kreative, ursprünglich intrinsisch motivierte Tätigkeiten!',
              takeaway: 'Ersetze kontrollierende Belohnungs-Deals durch Wahlfreiheit, klares „Wofür“ und informatives Kompetenz-Feedback.',
              check: {
                type: 'tf',
                statement: 'Informatives, respektvolles Feedback zu konkreten Fortschritten löst typischerweise den Korrumpierungseffekt aus und zerstört intrinsische Motivation.',
                answer: false,
                why: 'Genau das Gegenteil: Informatives Feedback stärkt Kompetenz ohne zu kontrollieren und fördert intrinsische Motivation!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei psychologischen Grundbedürfnisse der Selbstbestimmungstheorie (Deci & Ryan).',
              diagram: {
                type: 'concept',
                title: 'Grundbedürfnisse der SDT',
                center: 'Selbstbestimmte Motivation',
                branches: [
                  'Autonomie (Wahl & Sinn)',
                  'Kompetenz (Wachstum)',
                  'Verbundenheit (Zugehörigkeit)',
                ],
                highlight: 'Autonomie (Wahl & Sinn)',
              },
            },
            {
              caption: 'Das SDT-Motivations-Kontinuum: von völliger Fremdbestimmung bis zur echten Selbstbestimmung.',
              diagram: {
                type: 'flow',
                title: 'SDT-Motivations-Kontinuum',
                steps: [
                  'Amotivation (kein Sinn)',
                  'Extern (Druck / Lohn)',
                  'Introjiziert (Schuld / Ego)',
                  'Identifiziert (eigener Wert)',
                  'Intrinsisch (Freude am Tun)',
                ],
                highlight: 'Identifiziert (eigener Wert)',
              },
            },
          ],
          example: {
            problem: 'Ein ehrenamtliches Kultur-Team organisierte jahrelang begeistert Stadtfeste. Die neue Leitung schreibt nun jede einzelne Arbeitsschritt-Minute vor, verteilt Strafpunkte bei Abweichungen und zahlt 5 € pro Aufgabe. Nach drei Monaten springen die Hälfte der Helfer:innen ab. Was ist passiert?',
            steps: [
              'Autonomie-Verletzung: Mikromanagement und Strafpunkte rauben den Freiwilligen jede Gestaltungsmöglichkeit.',
              'Korrumpierungseffekt: Die symbolischen 5 € pro Aufgabe verwandeln eine intrinsische Herzenssache in schlecht bezahlte Lohnarbeit.',
              'Verbundenheit beschädigt: Kontroll-Kultur ersetzt Vertrauen und Gemeinschaftsgefühl.',
              'Lösung nach SDT: Klare gemeinsame Ziele vereinbaren, aber die Umsetzung dem Team überlassen (Autonomie), Erfolge gemeinsam sichtbar machen (Kompetenz) und Wertschätzung statt Strafpunkten leben (Verbundenheit).',
            ],
            answer: 'Mikromanagement und kontrollierende Mini-Prämien zerstörten Autonomie und Verbundenheit — Vertrauen, Spielraum und echtes Feedback holen die Motivation zurück.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum wirkten die 5 € pro Aufgabe hier eher demotivierend als anspornend?',
              options: [
                'Sie signalisierten Kontrolle und werteten das zuvor sinngetriebene Engagement zu einem billigen Tauschgeschäft ab (Korrumpierungseffekt)',
                'Weil Menschen grundsätzlich niemals Geld annehmen',
              ],
              correct: 0,
              explain: 'Eine kleine, kontrollierende Bezahlung verdrängt den inneren Sinn („Ich mache das, weil es mir wichtig ist“) durch einen fremdbestimmten Rahmen.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Ordne diese 5 Motivationsstufen der Selbstbestimmungstheorie von **am wenigsten** zu **am stärksten** selbstbestimmt.',
              items: [
                'Amotivation („Ich sehe überhaupt keinen Sinn darin.“)',
                'Externe Regulation („Ich mache es nur, um Ärger zu vermeiden oder die Prämie zu kassieren.“)',
                'Introjizierte Regulation („Ich zwinge mich aus schlechtem Gewissen und Angst vor Blamage.“)',
                'Identifizierte Regulation („Es ist anstrengend, aber es passt klar zu meinen eigenen Werten und Zielen.“)',
                'Intrinsische Motivation („Die Tätigkeit selbst fasziniert und begeistert mich.“)',
              ],
              hints: ['Vom fehlenden Sinn über Druck und Schuldgefühle bis zu eigenem Wert und reiner Freude am Tun.'],
              explain: 'Je weiter rechts auf dem Kontinuum, desto stabiler sind Ausdauer, Kreativität und psychisches Wohlbefinden.',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Welches SDT-Grundbedürfnis wird in jedem Beispiel primär angesprochen (gestärkt oder verletzt)?',
              groups: ['Autonomie', 'Kompetenz', 'Soziale Eingebundenheit'],
              items: [
                { text: 'Mitarbeitende dürfen selbst entscheiden, in welcher Reihenfolge sie ihre Wochenaufgaben lösen.', group: 0 },
                { text: 'Eine Lern-App zeigt dir konkret, welche drei neuen Fertigkeiten du diese Woche gemeistert hast.', group: 1 },
                { text: 'Im neuen Team nimmt sich niemand Zeit für ein echtes Gespräch; du fühlst dich wie eine Nummer.', group: 2 },
                { text: 'Jeder einzelne Satz einer Präsentation wird dir ohne Erklärung von oben diktiert.', group: 0 },
                { text: 'Ein Mentor gibt dir präzise Tipps, mit denen du eine bisher unlösbare Aufgabe plötzlich schaffst.', group: 1 },
                { text: 'Kolleg:innen feiern deinen Beitrag ehrlich mit und stehen bei Gegenwind hinter dir.', group: 2 },
              ],
              hints: ['Wahlfreiheit/Kontrolle = Autonomie; Können/Fortschritt = Kompetenz; Zugehörigkeit/Wertschätzung = Eingebundenheit.'],
              explain: 'Die gezielte Diagnose, welches der drei Grundbedürfnisse klemmt, macht Motivationsprobleme sofort lösbar.',
            },
            {
              type: 'annotate',
              mode: 'rewrite',
              afterBite: 2,
              sourceTitle: 'Projekt-Ansprache optimieren (SDT-Werkstatt)',
              prompt: 'Diese Ansprache einer Teamleitung verletzt Autonomie, Kompetenz und Verbundenheit! Klicke jede markierte Stelle an und wähle die **SDT-stärkende Formulierung**.',
              tags: [{ id: 'sdt', label: 'SDT-Upgrade', color: '#09817e' }],
              markup:
                'Hallo zusammen, [[ihr haltet euch ab heute sklavisch an meine exakte Schritt-für-Schritt-Vorlage — eigene Ideen kosten nur Zeit.|sdt|*Das gemeinsame Ziel bis Freitag steht fest — wählt selbst den Weg und die Werkzeuge, die für euch am besten funktionieren.|Macht einfach irgendwas ohne Ziel, mir ist das Ergebnis egal.]] [[Wer die Aufgabe rechtzeitig schafft, bekommt einen 5-€-Gutschein, wer trödelt, wird vor allen genannt.|sdt|*Lasst uns mittwochs kurz 10 Minuten anschauen, was schon stark klappt und wo ihr Unterstützung braucht.|Wir streichen ab sofort jegliches Feedback, damit niemand gestresst wird.]] [[Mir ist egal, wie es euch im Team geht, Hauptsache die Zahlen stimmen.|sdt|*Mir ist wichtig, dass wir einander den Rücken stärken — sagt bitte offen Bescheid, wenn die Last zu hoch wird.|Wir reden ab jetzt nur noch über Privates und lassen das Projekt liegen.]]',
              hints: ['Wähle jeweils die Option, die Wahlfreiheit bei klarem Ziel (Autonomie), hilfreiches Feedback (Kompetenz) und echten Rückhalt (Verbundenheit) vereint!'],
              explain: 'Autonomie-fördernde Führung bedeutet nicht Beliebigkeit, sondern klare Ziele kombiniert mit Gestaltungsraum, Feedback und Wertschätzung.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den Motivations-Fehler in diesem Lern-Experiment.',
              steps: [
                'Die 10-jährige Mia liebt es, abends freiwillig spannende Abenteuergeschichten zu lesen.',
                'Ihre Eltern wollen diese Leselust noch weiter steigern.',
                'Sie führen eine strenge Regel ein: „Ab heute bekommst du für jede gelesene Seite 10 Cent — aber nur, wenn du danach einen Kontrolltest ausfüllst.“',
                'Nach einem Monat liest Mia nur noch, wenn sie bezahlt wird, und legt Bücher in den Ferien ganz weg.',
              ],
              errorIndex: 2,
              fixes: [
                'Klassischer Korrumpierungseffekt: Kontrollierende Bezahlung + Tests verdrängen Mias bestehende intrinsische Lesefreude. Besser: gemeinsame Buchauswahl (Autonomie) und echtes Gespräch über die Geschichten (Verbundenheit).',
                'Kinder unter 12 Jahren können überhaupt keine intrinsische Motivation entwickeln.',
                'Die Bezahlung war einfach zu niedrig — 5 € pro Seite hätten intrinsische Freude garantiert.',
              ],
              correctFix: 0,
              hints: ['Welcher Eingriff hat aus einer geliebten Tätigkeit eine fremdbestimmte Pflicht gemacht?'],
              explain: 'Vorher angekündigte, kontrollierende Belohnungen untergraben bestehende intrinsische Motivation.',
            },
            {
              type: 'scenario',
              prompt: 'Team-Rettung: Du übernimmst ein studentisches Projektteam, dessen Motivation im Keller ist. Stelle Autonomie, Kompetenz und Verbundenheit wieder her!',
              start: 'm1',
              meters: [
                { id: 'auto', label: 'Autonomie', init: 35, min: 0, max: 100, unit: '%' },
                { id: 'komp', label: 'Kompetenz & Flow', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'verb', label: 'Verbundenheit', init: 40, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'm1',
                  text: 'Im ersten Treffen sitzen vier erschöpfte Studierende vor dir. Der bisherige Leiter hatte jede kleinste Aufgabe diktiert und Fehler öffentlich bloßgestellt. Wie startest du?',
                  choices: [
                    {
                      text: 'Ich kläre zuerst den gemeinsamen Sinn des Projekts, frage nach den Stärken jeder Person und lasse alle ihre Teilpakete selbst mitwählen.',
                      next: 'm2_up',
                      score: 2,
                      feedback: 'Volltreffer für alle drei SDT-Säulen! Sinn (identifiziert), Wahlfreiheit (Autonomie) und Respekt (Verbundenheit) lösen die Erstarrung.',
                      effects: { auto: 35, komp: 15, verb: 30 },
                    },
                    {
                      text: 'Ich führe sofort ein Ranking-Board mit Geldstrafen bei Verspätung ein, damit wieder Zug reinkommt.',
                      next: 'm2_down',
                      score: 0,
                      feedback: 'Reine externe Kontrolle: Der Druck steigt kurz, aber die innere Motivation bricht komplett weg.',
                      effects: { auto: -20, komp: -5, verb: -25 },
                    },
                  ],
                },
                {
                  id: 'm2_up',
                  text: 'Die Stimmung taut spürbar auf! Zwei Tage später stockt jedoch ein technischer Teilbereich — Sam zweifelt an sich: „Ich glaube, das ist eine Nummer zu groß für mich.“ Wie reagierst du?',
                  choices: [
                    {
                      text: 'Ich gebe konkretes, informatives Feedback zu dem, was Sam schon gut gelöst hat, und schlage vor, den nächsten Zwischenschritt kurz gemeinsam im Tandem zu knacken.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Genial! Du stärkst Kompetenz UND Verbundenheit, ohne Sam die Autonomie wegzunehmen.',
                      effects: { auto: 15, komp: 35, verb: 25 },
                    },
                    {
                      text: '„Gib mal her, ich mache deinen Teil einfach komplett selbst, das geht schneller.“',
                      next: 'end_mid',
                      score: 1,
                      feedback: 'Kurzfristig schneller, aber Sams Kompetenzerleben und Autonomie bekommen einen Dämpfer.',
                      effects: { auto: -15, komp: -15, verb: 0 },
                    },
                  ],
                },
                {
                  id: 'm2_down',
                  text: 'Nach einer Woche arbeitet das Team nur noch Dienst nach Vorschrift und meldet Probleme zu spät. Wie korrigierst du den Kurs?',
                  choices: [
                    {
                      text: 'Ehrlicher Kurswechsel: Ich schaffe das Straf-Ranking ab, erkläre offen meinen Fehler und gebe dem Team eigene Entscheidungsräume plus konstruktive Meilenstein-Checks.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Starke Korrektur! Vertrauen zurückzugeben und Kompetenz-Feedback einzuführen dreht die Spirale um.',
                      effects: { auto: 35, komp: 25, verb: 30 },
                    },
                    {
                      text: 'Ich erhöhe die Strafen einfach noch weiter — Druck formt Diamanten!',
                      next: 'end_fail',
                      score: 0,
                      feedback: 'Zwei Teammitglieder steigen aus — reine externe Kontrolle ruiniert Kreativität und Zusammenhalt.',
                      effects: { auto: -15, komp: -15, verb: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Herausragend! Das Team liefert nicht nur pünktlich ab, sondern bringt aus eigenem Antrieb überraschend starke Ideen ein.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gute Entwicklung! Du hast gemerkt, wie sensibel Motivation auf Autonomie, Kompetenz und Verbundenheit reagiert.',
                  choices: [],
                },
                {
                  id: 'end_fail',
                  text: 'Das Projekt ist blockiert — starte die Simulation erneut und baue auf die drei Grundbedürfnisse nach Deci & Ryan!',
                  choices: [],
                },
              ],
              hints: ['1) Sinn + Wahlfreiheit + Respekt statt Druck-Ranking, 2) Informatives Kompetenz-Feedback & Tandem statt Übernehmen!'],
              explain: 'Nachhaltige Motivation entsteht, wenn Menschen sich als selbstbestimmt, wirksam und zugehörig erleben.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sppo-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest: Flow, VIA-Charakterstärken & Selbstbestimmungstheorie',
      intro: 'Prüfe dein Wissen über den Flow-Kanal, die VIA-Klassifikation, die Goldene Mitte und die Selbstbestimmungstheorie!',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jede Situation dem passenden psychologischen Phänomen aus Stufe 2 zu.',
          groups: ['Flow-Kanal', 'Junk Flow', 'Stärken-Übernutzung', 'Korrumpierungseffekt'],
          items: [
            { text: 'Nach Einführung von 1-€-Prämien pro gelesenes Kapitel verliert ein Bücherfan plötzlich die Lust am Lesen.', group: 3 },
            { text: 'Eine extrem ehrliche Person verletzt regelmäßig Kolleg:innen durch rücksichtslose Kommentare.', group: 2 },
            { text: 'Zwei Stunden passiv Kurzvideos wischen — die Zeit vergeht, aber danach bleibt geistige Leere.', group: 1 },
            { text: 'Hohe Konzentration an einer anspruchsvollen, machbaren Aufgabe mit sofortigem Feedback und wachsendem Können.', group: 0 },
          ],
          hints: ['Prämie verdrängt Freude = Korrumpierung; zu viel einer Stärke = Übernutzung; passives Scrollen = Junk Flow.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei psychologischen Grundbedürfnisse der Selbstbestimmungstheorie (Deci & Ryan).',
          text: 'Echte, nachhaltige Motivation gedeiht laut Deci und Ryan dann, wenn {{1}} (Wahlfreiheit), {{2}} (Wirksamkeit & Wachstum) und soziale {{3}} (Zugehörigkeit) erfüllt sind.',
          gaps: [['Autonomie'], ['Kompetenz'], ['Eingebundenheit', 'Verbundenheit']],
          distractors: ['Adaptation', 'Amotivation'],
          hints: ['Die drei Grundpfeiler der SDT: A, K und soziale E/V.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Beschreibung der Flow-Matrix.',
          steps: [
            'Hohe Fähigkeit und hohe Herausforderung führen in den Flow-Kanal.',
            'Niedrige Fähigkeit bei sehr hoher Herausforderung erzeugt Überforderung und Angst.',
            'Hohe Fähigkeit bei sehr niedriger Herausforderung führt in den tiefsten Flow, weil man sich überhaupt nicht anstrengen muss.',
            'Niedrige Fähigkeit und niedrige Herausforderung führen oft zu Apathie.',
          ],
          errorIndex: 2,
          fixes: [
            'Hohe Fähigkeit + sehr niedrige Herausforderung erzeugt Langeweile/Unterforderung — Flow braucht eine aktive, fordernde Balance!',
            'Niedrige Fähigkeit + hohe Herausforderung erzeugt stets Langeweile.',
            'Im Flow-Kanal sind immer beide Werte extrem niedrig.',
          ],
          correctFix: 0,
          hints: ['Was passiert wirklich, wenn dein Können die Aufgabe weit übersteigt?'],
        },
        {
          type: 'order',
          prompt: 'Ordne diese 4 Motivationsformen von rein fremdbestimmt bis vollständig selbstbestimmt.',
          items: [
            'Externe Regulation (nur wegen Strafe oder Prämie)',
            'Introjizierte Regulation (aus Schuldgefühl oder Angst vor Blamage)',
            'Identifizierte Regulation (persönlich als sinnvoll und wertvoll bejaht)',
            'Intrinsische Motivation (reine Freude und Interesse an der Tätigkeit selbst)',
          ],
          hints: ['Außen-Druck → innerer Druck/Schuld → eigener Wert → Freude an der Sache.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über VIA-Charakterstärken und Flow sind wissenschaftlich korrekt?',
          options: [
            'Die VIA-Klassifikation umfasst 6 Tugenden und 24 erlernbare Charakterstärken.',
            'Das tägliche Anwenden einer Signaturstärke auf eine neue Weise zeigte in Seligmans Studie über Monate positive Effekte.',
            'Klare Teilziele, unmittelbares Feedback und Schutz vor Unterbrechungen begünstigen Flow.',
            'Autonomie in der SDT bedeutet, komplett ohne Beziehungen und Teamarbeit auszukommen.',
          ],
          correct: [0, 1, 2],
          hints: ['Option 4 verwechselt Autonomie mit Isolation — in der SDT gehen Autonomie und Verbundenheit Hand in Hand!'],
        },
      ],
    }),
    project: {
      title: 'Mini-Projekt 2: Dein Flow-, Stärken- & Motivations-Experiment (7 Tage)',
      brief: 'Entwirf ein konkretes 7-Tage-Praxis-Experiment, das deine Top-Signaturstärke, einen geschützten Flow-Block und einen SDT-Motivations-Check verbindet.',
      steps: [
        'Signaturstärken-Check: Wähle 2 deiner persönlichen Top-Charakterstärken aus den 24 VIA-Stärken. Beschreibe für beide jeweils (a) die Goldene Mitte und (b) eine mögliche Übernutzungs-Falle.',
        '7-Tage-Neuheits-Plan: Entwirf 3 konkrete, neue Wege, wie du eine dieser Signaturstärken diese Woche im Studium, Beruf oder Alltag einsetzt.',
        'Flow-Architektur: Wähle eine anspruchsvolle Aufgabe dieser Woche und plane (a) ein klares 45-Min-Teilziel, (b) Störschutz, (c) schnelles Feedback und (d) wie du bei Überforderung oder Langeweile nachjustierst.',
        'SDT-Diagnose: Nenne eine lästige Pflichtaufgabe und übersetze sie über Autonomie, Kompetenz oder identifizierte Bedeutung („Wofür ist sie mir wirklich wichtig?“) aus dem Druck-Modus heraus.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: '2 VIA-Charakterstärken mit klarer Goldener Mitte und Übernutzungs-Falle beschrieben', points: 3 },
        { criterion: '3 konkrete, neuartige Einsatzideen für eine Signaturstärke im Alltag', points: 2 },
        { criterion: 'Vollständiger Flow-Plan mit Teilziel, Störschutz, Feedback und Balance-Regelung', points: 3 },
        { criterion: 'Überzeugende SDT-Umwandlung einer Pflichtaufgabe in selbstbestimmtere Motivation', points: 2 },
      ],
      solution:
        'Mein 7-Tage-Experiment (Beispiel):\n1. Signaturstärken:\n- Neugier: Goldene Mitte = gezielt tiefe Fragen stellen; Übernutzung = mich in 15 Nebenthemen verzetteln.\n- Freundlichkeit: Goldene Mitte = warmherzig unterstützen; Übernutzung = eigene Grenzen vergessen.\n2. Neue Einsätze für Neugier: (1) Eine Kollegin nach dem spannendsten Problem ihres Projekts fragen, (2) einen Fachartikel aus einer fremden Disziplin lesen, (3) ein gewohntes Rezept bewusst abwandeln.\n3. Flow-Block (Analysebericht schreiben): Teilziel = „3 Kernbefunde als 300-Wörter-Entwurf formulieren“; Störschutz = Handy im Nebenraum, 45-Min-Timer; Feedback = am Ende laut vorlesen und auf Klarheit prüfen; Justierung = bei Blockade erst 3 Stichpunkte notieren.\n4. SDT-Upgrade (Steuerbelege sortieren): Identifiziertes Wofür = „Das schenkt mir finanzielle Ruhe und spart im Frühjahr Stress“ + Autonomie = Lieblings-Playlist & 20-Min-Etappen statt Marathonsitzung.',
    },
  };

  // =========================================================================
  // STUFE 3: Resilienz, Growth Mindset & Selbstmitgefühl
  // =========================================================================
  const s3: Stage = {
    id: 'sppo-st3',
    name: 'Stufe 3: Resilienz, Growth Mindset & Selbstmitgefühl',
    goal: 'Die 7 Säulen psychischer Resilienz und Posttraumatisches Wachstum differenziert verstehen, echtes Growth Mindset gegen False Growth Mindset abgrenzen und Selbstmitgefühl nach Kristin Neff als Leistungs- und Schutzfaktor nutzen.',
    sheet: `# Positive Psychologie Stufe 3 – Spickzettel

- **Resilienz (*Ordinary Magic*, Ann Masten; George Bonanno):** Keine angeborene Superhelden-Eigenschaft, sondern eine **dynamische, erlernbare Anpassungsfähigkeit** — und empirisch die häufigste Verlaufsform nach belastenden Ereignissen.
- **Die 7 Säulen der Resilienz:** (1) **Akzeptanz** (Realität annehmen ohne Resignation), (2) **Realistischer Optimismus** (temporär & spezifisch statt global-stabil nach Seligman), (3) **Selbstwirksamkeit** (Albert Bandura: Überzeugung, durch eigenes Handeln etwas zu bewegen), (4) **Verantwortung übernehmen** (Gestaltungsraum statt Opferrolle), (5) **Netzwerkorientierung** (Hilfe annehmen & geben), (6) **Lösungsorientierung**, (7) **Zukunftsplanung**.
- **Posttraumatisches Wachstum / PTG (Tedeschi & Calhoun):** Mögliche positive Veränderungen *nach* schmerzhafter Krisen-Auseinandersetzung (tiefere Beziehungen, neue Prioritäten, innere Stärke) — **niemals** Pflicht oder Schönreden von Leid!
- **Growth Mindset vs. Fixed Mindset (Carol Dweck):**
  - **Fixed Mindset:** Fähigkeiten sind unveränderlich; Fehler entlarven mangelndes Talent.
  - **Echtes Growth Mindset:** Fähigkeiten entwickeln sich durch **Strategie, Feedback & gezieltes Üben** („noch nicht“).
  - **False Growth Mindset (Dwecks Warnung!):** Blindes Loben leerer Anstrengung ohne Strategiewechsel oder Leugnen eigener Fixed-Mindset-Trigger.
  - **Prozesslob vs. Personenlob (Mueller & Dweck, 1998):** Lob für Strategie und Lernen ermutigt zu schweren Aufgaben; reines Intelligenz-Lob macht fehlerängstlich.
- **Selbstmitgefühl (Kristin Neff, 2003):** 3 Komponenten + Gegenpole:
  1. **Selbstfreundlichkeit** vs. harte Selbstverurteilung
  2. **Geteilte Menschlichkeit** (*Common Humanity*) vs. Isolation
  3. **Achtsamkeit** vs. Überidentifikation / Dramatisierung
  - **Evidenz (Breines & Chen, 2012):** Selbstmitgefühl nach Fehlern steigert die Lern- und Verbesserungsmotivation stärker als harter Selbstkritiker oder bloßes Selbstwert-Pushen!`,
    lessons: [
      {
        id: 'sppo-l7',
        title: 'Resilienz & Posttraumatisches Wachstum',
        goal: 'Resilienz als dynamische, trainierbare Fähigkeit über die 7 Säulen verstehen, den realistisch-optimistischen Attributionsstil anwenden und Posttraumatisches Wachstum sensibel einordnen.',
        set: makeSet('sppo-l7-set', now, {
          kind: 'general',
          topic: 'Resilienz, 7 Säulen & Posttraumatisches Wachstum',
          intro: 'Resilienz heißt nicht, unverwundbar zu sein oder wie ein Fels nichts zu spüren — sondern wie Bambus im Sturm elastisch zu bleiben und wieder aufzurichten.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Anatomie psychischer Widerstandskraft',
            role: 'Resilienz-Forscher:in',
            setting: 'Du begleitest Menschen nach beruflichen und persönlichen Krisen — und entschlüsselst, welche schützenden Faktoren wirklich tragen.',
            goal: 'Beherrsche die 7 Säulen der Resilienz, entlarve katastrophisierende Denkmuster und ordne Posttraumatisches Wachstum ohne Schönrederei ein.',
          },
          glossary: [
            { term: 'Resilienz', def: 'Psychische Widerstandskraft und flexible Anpassungsfähigkeit angesichts von Belastungen, Krisen oder Rückschlägen — dynamisch und erlernbar.', example: 'Nach einer Kündigung Trauer zulassen, Hilfe aktivieren und schrittweise neue Wege öffnen.' },
            { term: 'Selbstwirksamkeit', def: 'Konzept von Albert Bandura: Die begründete Überzeugung, schwierige Situationen durch eigenes Handeln mitgestalten zu können.', example: '„Ich habe schon früher knifflige Übergänge gemeistert — ich finde den nächsten machbaren Schritt.“' },
            { term: 'Attributionsstil (Explanatory Style)', def: 'Typische Art, wie wir Ursachen für Rückschläge erklären (Seligman): temporär vs. stabil, spezifisch vs. global, veränderbar vs. hilflos.', example: '„Diese eine Methode passte heute nicht“ statt „Ich versage immer bei allem.“' },
            { term: 'Posttraumatisches Wachstum (PTG)', def: 'Nach Tedeschi & Calhoun mögliche positive persönliche Entwicklung infolge der Auseinandersetzung mit schweren Krisen — kein Automatismus und keine Pflicht.', example: 'Bewusstere Prioritäten oder tiefere Verbundenheit nach überstandener Krankheit.' },
          ],
          bites: [
            {
              title: 'Ordinary Magic: Resilienz ist erlernbar, kein seltenes Gen',
              text: 'Lange galt psychische Widerstandskraft als geheimnisvolle Gabe weniger „Unerschütterlicher“. Doch die Entwicklungspsychologin **Ann Masten** prägte dafür den treffenden Begriff **Ordinary Magic** (gewöhnlicher Zauber), und **George Bonanno (2004)** zeigte in großen Längsschnittstudien nach schweren Verlusten und Krisen: Ein **resilienter Verlauf** — also nach vorübergehender Erschütterung wieder funktionsfähig ins Gleichgewicht zu finden — ist empirisch nicht die Ausnahme, sondern die **häufigste menschliche Reaktion**! Resilienz ist dabei kein starres Persönlichkeitsmerkmal, sondern das Zusammenspiel aus inneren Kompetenzen und äußeren Schutzfaktoren (vor allem verlässlichen Beziehungen).',
              analogy: 'Resilienz ist nicht wie ein Panzer aus Stahl (der bei genug Druck reißt), sondern wie ein starkes Immunsystem und ein gutes Sicherheitsnetz, das trainiert und gepflegt werden kann.',
              takeaway: 'Resilienz bedeutet nicht „nichts fühlen“ — sondern nach Erschütterung handlungsfähig zu bleiben und Schutzfaktoren zu aktivieren.',
              check: {
                type: 'choice',
                q: 'Was meinte die Forscherin Ann Masten mit dem Begriff **Ordinary Magic** in der Resilienzforschung?',
                options: [
                  'Nur etwa 1 % genetisch begabter Menschen können jemals resilient sein',
                  'Resilienz entsteht aus alltäglichen, förderbaren menschlichen Schutzsystemen (wie Beziehungen, Problemlösung und Selbstregulation) — nicht aus übermenschlicher Härte',
                  'Krisen verschwinden allein durch positives Visualisieren',
                ],
                correct: 1,
                why: 'Ordinary Magic beschreibt, dass Resilienz auf normalen, stärkbaren Anpassungs- und Bindungssystemen beruht.',
              },
            },
            {
              title: 'Die 7 Säulen der Resilienz & der realistische Attributionsstil',
              text: 'In der Praxis und Prävention (u. a. nach Reivich & Shatté sowie Rampe) lassen sich zentrale Resilienz-Hebel in **7 Säulen** bündeln: (1) **Akzeptanz** (anerkennen, was sich nicht ungeschehen machen lässt, ohne aufzugeben), (2) **realistischer Optimismus**, (3) **Selbstwirksamkeit** (Albert Bandura: das Vertrauen in den eigenen Einfluss), (4) **Verantwortung übernehmen** statt dauerhafter Ohnmacht, (5) **Netzwerkorientierung** (aktiv Hilfe holen und geben), (6) **Lösungsorientierung** und (7) **Zukunftsplanung**. Besonders stark wirkt dabei der **Attributionsstil** (Seligman): Nach einem Rückschlag unterscheidet sich realistischer Optimismus vom Pessimismus in drei Achsen — **temporär** statt dauerhaft („diesmal“ statt „immer“), **spezifisch** statt global („diese Präsentation“ statt „mein ganzes Leben“) und **beeinflussbar** statt hilflos.',
              analogy: 'Wie ein Pilot bei Seitenwind: Er leugnet den Sturm nicht (Akzeptanz), denkt nicht „Das Wetter bleibt für immer so“ (temporär) und nutzt Checkliste + Tower-Funk (Selbstwirksamkeit + Netzwerk).',
              takeaway: 'Achte nach Rückschlägen auf die Wörter „immer“ (stabil) und „alles“ (global) — sie sind Alarmsignale für einen lähmenden Attributionsstil!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Reaktion auf eine abgelehnte Projektidee zeigt einen **realistisch-optimistischen Attributionsstil** (temporär & spezifisch)?',
                options: [
                  '„Ich bin einfach völlig untalentiert und werde niemals eine gute Idee durchbringen.“',
                  '„In dieser Runde hat unsere Kostenrechnung noch nicht überzeugt — ich hole mir konkretes Feedback und schärfe den Entwurf fürs nächste Mal.“',
                  '„Die Ablehnung ist mir komplett egal, ich ändere einfach gar nichts.“',
                ],
                correct: 1,
                why: 'Der Rückschlag wird realistisch, zeitlich begrenzt (in dieser Runde) und spezifisch (Kostenrechnung) eingeordnet — das öffnet Handlungsfähigkeit.',
              },
            },
            {
              title: 'Posttraumatisches Wachstum (PTG): Chance ohne Zwang',
              text: 'Manche Menschen berichten nach schweren Schicksalsschlägen von etwas Unerwartetem: tieferen Beziehungen, veränderten Lebensprioritäten, größerer Wertschätzung für den Alltag oder dem Gefühl „Ich bin stärker, als ich dachte“. **Richard Tedeschi und Lawrence Calhoun (1996)** prägten dafür den Begriff **Posttraumatisches Wachstum (PTG)**. Entscheidend ist die psychologische Sensibilität dahinter: PTG entsteht **nicht** durch das Trauma selbst (Leid ist niemals „gut“!), sondern erst durch die oft schmerzhafte, schrittweise Auseinandersetzung danach — und es existiert **parallel** zu Trauer und Narben. Niemand ist „verpflichtet“, an einer Krise zu wachsen.',
              contrast: {
                myth: '„Jede Krise ist ein Geschenk — wenn du nicht daran wächst, machst du etwas falsch!“',
                reality: 'PTG ist eine **mögliche** Folge der Verarbeitung, niemals eine Pflicht. Schmerz und Trauer dürfen bestehen, und manchmal ist bloßes Durchhalten bereits eine enorme Leistung.',
                why: 'Wer Wachstum nach Leid einfordert, kippt direkt zurück in toxische Positivität und erzeugt unnötige Schuldgefühle.',
              },
              takeaway: 'Posttraumatisches Wachstum beschreibt mögliche neue Tiefe *trotz* und *nach* schwerem Leid — niemals als Pflicht oder Schönrederei.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Posttraumatisches Wachstum (Tedeschi & Calhoun) schließt aus, dass eine Person gleichzeitig noch Trauer oder Belastung über das erlebte Ereignis empfindet.',
                answer: false,
                why: 'Wachstum und anhaltender Schmerz können absolut gleichzeitig existieren — PTG löscht die Narben nicht aus.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 7 Säulen der Resilienz als vernetztes Schutzsystem.',
              diagram: {
                type: 'concept',
                title: 'Die 7 Säulen der Resilienz',
                center: 'Psychische Resilienz',
                branches: [
                  '1. Akzeptanz',
                  '2. Realistischer Optimismus',
                  '3. Selbstwirksamkeit',
                  '4. Verantwortung',
                  '5. Netzwerkorientierung',
                  '6. Lösungsorientierung',
                  '7. Zukunftsplanung',
                ],
                highlight: '5. Netzwerkorientierung',
              },
            },
            {
              caption: 'Wie dein Erklärungsstil (Seligman) darüber entscheidet, ob ein Rückschlag lähmt oder handlungsfähig lässt.',
              diagram: {
                type: 'compare',
                title: 'Attributionsstil bei Rückschlägen',
                columns: [
                  {
                    title: 'Lähmend / Pessimistisch',
                    items: ['Stabil: „Das wird immer so bleiben“', 'Global: „Alles geht bei mir schief“', 'Hilflos: „Ich kann sowieso nichts ändern“', 'Folge: Rückzug & Aufgeben'],
                  },
                  {
                    title: 'Resilient / Realistisch-optimistisch',
                    items: ['Temporär: „Gerade in dieser Phase“', 'Spezifisch: „Dieser eine Teilbereich“', 'Beeinflussbar: „Hier liegt mein Hebel“', 'Folge: Lernen, Netzwerken & Handeln'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Nach einer unerwarteten betriebsbedingten Kündigung denkt David (36): „Das war’s. In meinem Alter finde ich nie wieder etwas — meine ganze Karriere ist ruiniert!“ Wie helfen die 7 Säulen und der Attributionsstil konkret?',
            steps: [
              'Akzeptanz & Emotion zulassen: Den Schock und Ärger über die Kündigung ehrlich anerkennen, statt ihn wegzulächeln.',
              'Attributionsstil prüfen: „nie wieder“ (stabil) und „ganze Karriere“ (global) durch Fakten ersetzen: „Diese Firma baut gerade ab — meine 10 Jahre Fachwissen bleiben bestehen.“',
              'Netzwerkorientierung aktivieren: Nicht aus Scham abtauchen, sondern 5 vertraute Kontakte offen ansprechen.',
              'Selbstwirksamkeit & Lösungsorientierung: Jeden Tag 2 überschaubare, selbst gesteuerte Schritte setzen (Unterlagen schärfen, 2 Gespräche planen) statt in Ohnmacht zu verharren.',
            ],
            answer: 'Durch Entkatastrophisieren (spezifisch & temporär), offenes Netzwerken und kleine selbstwirksame Schritte gewinnt David rasch Stabilität zurück.',
            checkpoint: {
              afterStep: 1,
              question: 'Welche zwei Wörter in Davids erstem Gedanken verraten einen lähmenden Attributionsstil?',
              options: [
                '„nie wieder“ (stabil) und „ganze Karriere“ (global)',
                '„Alter“ und „Kündigung“',
              ],
              correct: 0,
              explain: 'Absolute Verallgemeinerungen über Zeit (immer/nie) und Lebensbereiche (alles/ganz) blockieren Problemlösung und Hoffnung.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Aussage der passenden Resilienz-Säule bzw. dem lähmenden Gegenmuster zu.',
              groups: ['Akzeptanz', 'Selbstwirksamkeit', 'Netzwerkorientierung', 'Lähmend (global & stabil)'],
              items: [
                { text: '„Die Entscheidung ist gefallen und tut weh — ich kann sie nicht zurückdrehen, also schaue ich, was ab heute möglich ist.“', group: 0 },
                { text: '„Ich habe gerade keinen Überblick, deshalb rufe ich heute Abend meine Mentorin an und bitte um ihren Blick.“', group: 2 },
                { text: '„Ich kann nicht alles kontrollieren, aber ich habe drei konkrete Stellschrauben in meiner eigenen Hand.“', group: 1 },
                { text: '„Ich bin einfach ein Pechvogel — bei mir geht grundsätzlich immer alles kaputt.“', group: 3 },
              ],
              hints: ['Realität annehmen = Akzeptanz; eigenen Einfluss sehen = Selbstwirksamkeit; Hilfe einbinden = Netzwerk; immer/alles = lähmend.'],
              explain: 'Resilienz-Säulen lassen sich direkt an konkreten inneren Sätzen und Handlungen im Alltag erkennen.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              sourceTitle: 'Tagebucheintrag eine Woche nach einer schweren Sportverletzung',
              prompt: 'Seziere diesen Eintrag! Markiere **Global-stabile Katastrophisierung**, **Akzeptanz**, **Selbstwirksamkeit** und **Netzwerkorientierung**.',
              tags: [
                { id: 'cat', label: 'Katastrophisierung', color: '#e11d48' },
                { id: 'acc', label: 'Akzeptanz', color: '#0284c7' },
                { id: 'eff', label: 'Selbstwirksamkeit', color: '#059669' },
                { id: 'net', label: 'Netzwerk', color: '#7c3aed' },
              ],
              markup:
                'Am ersten Tag nach dem Bänderriss dachte ich nur: [[Jetzt ist mein Körper für immer kaputt und ich werde nie wieder Freude an Bewegung haben!|cat|Stabil („für immer / nie wieder“) + global]] Heute, fünf Tage später, sehe ich es klarer: [[Der Riss ist passiert und kostet mich mindestens drei Monate Pause — das ist bitter, aber Fakt.|acc|Nüchterne Anerkennung der Realität ohne Schönreden]] Gleichzeitig merke ich: [[Ich kann den Reha-Plan Schritt für Schritt mitgestalten und meinen Oberkörper gezielt weitertrainieren.|eff|Vertrauen in den eigenen Handlungsspielraum]] Und ich habe [[heute meine Laufgruppe angeschrieben und einen guten Physiotherapeuten um Rat gebeten|net|Aktiv Unterstützung im sozialen Umfeld einbinden]], statt mich allein zu verkriechen.',
              hints: ['Achte auf „für immer / nie wieder“, nüchterne Fakt-Akzeptanz, eigenen Reha-Hebel und aktive Hilfe von außen.'],
              explain: 'Der Eintrag zeigt eindrucksvoll den Übergang vom ersten Schock-Denken in aktive, realistische Resilienz.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde den psychologischen Fehler in diesem Umgang mit einem Trauerfall.',
              steps: [
                'Nach dem plötzlichen Verlust seines Vaters ist Tom tief traurig und braucht mehrere Wochen Ruhe.',
                'Seine Schwester unterstützt ihn im Alltag und hört ihm ohne Zeitdruck zu (Netzwerkorientierung).',
                'Ein Bekannter belehrt ihn nach 10 Tagen: „Du musst jetzt dankbar für dieses Trauma sein — wer wirklich resilient ist, fühlt keinen Schmerz und zeigt sofort Posttraumatisches Wachstum!“',
                'Tom spürt, dass echte Resilienz Trauer einschließt und Zeit braucht.',
              ],
              errorIndex: 2,
              fixes: [
                'Resilienz bedeutet niemals Gefühllosigkeit, und Posttraumatisches Wachstum ist eine mögliche spätere Entwicklung — niemals eine Pflicht oder Rechtfertigung für Leid!',
                'Trauer nach einem Verlust dauert normalerweise höchstens 2 Tage.',
                'Unterstützung durch die Familie verhindert Resilienz.',
              ],
              correctFix: 0,
              hints: ['Welcher Satz verdreht Resilienz und PTG in gefühlskalten Druck?'],
              explain: 'Weder Resilienz noch PTG verlangen Schmerzfreiheit oder erzwungene Dankbarkeit für Schicksalsschläge.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die drei Schlüsselbegriffe aus der Resilienzforschung.',
              text: 'Ann Masten nennt Resilienz {{1}}, weil sie auf alltäglichen, förderbaren Schutzsystemen beruht. Die Überzeugung, schwierige Lagen durch eigenes Handeln mitgestalten zu können, heißt nach Albert Bandura {{2}}. Mögliche positive Entwicklung nach der Verarbeitung schwerer Krisen nennen Tedeschi & Calhoun {{3}}.',
              gaps: [['Ordinary Magic'], ['Selbstwirksamkeit'], ['Posttraumatisches Wachstum', 'PTG']],
              distractors: ['Hedonische Adaptation', 'Junk Flow'],
              hints: ['Englischer Ausdruck („gewöhnlicher Zauber“) + Banduras Kernbegriff + Fachbegriff für Wachstum nach Krisen.'],
              explain: 'Ordinary Magic, Selbstwirksamkeit und Posttraumatisches Wachstum sind drei Grundpfeiler der modernen Resilienzforschung.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Resilienz und Posttraumatisches Wachstum sind empirisch fundiert?',
              options: [
                'Verlässliche soziale Beziehungen gehören zu den stärksten Schutzfaktoren für Resilienz.',
                'Ein realistisch-optimistischer Erklärungsstil ordnet Rückschläge eher temporär und spezifisch als ewig und global ein.',
                'Resiliente Menschen erleben durchaus Angst und Trauer, bleiben aber flexibel und finden schrittweise wieder ins Gleichgewicht.',
                'Resilienz ist zu 100 % genetisch festgelegt und lässt sich im Erwachsenenalter nicht mehr beeinflussen.',
              ],
              correct: [0, 1, 2],
              hints: ['Resilienz ist dynamisch und erlernbar — nicht zu 100 % genetisch fixiert!'],
              explain: 'Resilienz wächst im Zusammenspiel aus erlernbaren kognitiven Strategien, Selbstwirksamkeit und tragfähigen Beziehungen.',
            },
          ],
        }),
      },
      {
        id: 'sppo-l8',
        title: 'Growth Mindset vs. Fixed Mindset (Carol Dweck)',
        goal: 'Echtes Growth Mindset präzise von Fixed Mindset und „False Growth Mindset“ unterscheiden, Prozesslob statt Personenlob anwenden und Fehler als Trainingsdaten nutzen.',
        set: makeSet('sppo-l8-set', now, {
          kind: 'general',
          topic: 'Growth Mindset, Prozesslob & Fehlerkultur',
          intro: '„Du bist einfach nicht der Mathe-Typ!“ oder „Du bist eben ein Naturtalent!“ — Warum beide Sätze denselben unsichtbaren Käfig bauen und wie Carol Dwecks Forschung ihn öffnet.',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: 'Die Mindset-Werkstatt',
            role: 'Lernkultur-Coach',
            setting: 'Du entlarvst Fixed-Mindset-Trigger in inneren Monologen und Feedback-Gesprächen — und vermeidest auch das oberflächliche „False Growth Mindset“.',
            goal: 'Wandle starre Selbsturteile in strategieorientiertes Growth Mindset um und nutze Fehler als präzise Diagnose.',
          },
          hook: {
            title: 'Das überraschende Lob-Experiment (Mueller & Dweck, 1998)',
            text: 'Fünftklässler lösten eine mittelschwere Denkaufgabe alle gleich gut. Gruppe A hörte: **„Wow, du bist wirklich schlau!“** (Personenlob). Gruppe B hörte: **„Wow, du hast dich wirklich angestrengt und gut gearbeitet!“** (Prozesslob). Danach durften beide Gruppen wählen: eine leichte Aufgabe (sicherer Erfolg) oder eine schwere Aufgabe (viel lernen, aber Fehlerrisiko). Wer wählte mehrheitlich die **leichte** Aufgabe?',
            analogy: 'Wer den Titel „Genie“ trägt, hat bei jeder schweren Aufgabe plötzlich etwas zu verlieren!',
            check: {
              type: 'choice',
              q: 'Welche Gruppe vermied im Experiment von Mueller & Dweck (1998) häufiger die anspruchsvolle Lernaufgabe?',
              options: [
                'Gruppe A (die für ihre Intelligenz gelobt wurde — Personenlob)',
                'Gruppe B (die für ihre Strategie/Anstrengung gelobt wurde — Prozesslob)',
                'Beide Gruppen wählten exakt gleich',
              ],
              correct: 0,
              why: 'Personenlob („Du bist so schlau“) fördert ein Fixed Mindset: Fehler bedrohen plötzlich das Etikett, weshalb Lernende lieber auf Nummer sicher gehen!',
            },
          },
          glossary: [
            { term: 'Fixed Mindset', def: 'Statisches Selbstbild (Carol Dweck): Überzeugung, Intelligenz und Fähigkeiten seien weitgehend angeboren und unveränderlich.', example: '„Entweder man kann präsentieren oder eben nicht.“' },
            { term: 'Growth Mindset', def: 'Dynamisches Selbstbild: Überzeugung, Fähigkeiten ließen sich durch wirksame Strategien, Feedback und gezieltes Üben spürbar entwickeln.', example: '„Ich beherrsche statistische Tests noch nicht — welche Übungsstrategie hilft mir beim nächsten Schritt?“' },
            { term: 'False Growth Mindset', def: 'Von Carol Dweck selbst kritisiertes Missverständnis: Leeres Loben bloßer Anstrengung („Du schaffst alles, streng dich nur an!“) ohne Strategiewechsel oder ehrliches Feedback.', example: 'Jemandem sagen „Toll bemüht!“, obwohl die Lernmethode offensichtlich nicht funktioniert.' },
            { term: 'Prozesslob', def: 'Konkrete Rückmeldung zu Strategie, Vorgehen, Fehleranalyse und Lernfortschritt statt zu vermeintlich fixen Eigenschaften.', example: '„Deine Skizze vor dem Rechnen hat den Denkfehler sofort sichtbar gemacht!“' },
          ],
          bites: [
            {
              title: 'Fixed Mindset vs. Growth Mindset — und was die großen Replikationen zeigen',
              text: 'Die Stanford-Psychologin **Carol Dweck** untersuchte jahrzehntelang, wie unsere impliziten Überzeugungen über Fähigkeiten unser Lernverhalten prägen. Im **Fixed Mindset** gelten Talent und Intelligenz als starr — Fehler wirken wie ein vernichtendes Urteil („Ich bin halt nicht klug genug“), Kritik wird abgewehrt. Im **Growth Mindset** gelten Fähigkeiten als formbar — Fehler werden zu **Diagnose-Daten** („Ich kann es *noch nicht*“). Wissenschaftliche Ehrlichkeit ist dabei entscheidend: Große Meta-Analysen (Sisk et al., 2018) und die nationale Großstudie von **Yeager et al. (2019)** zeigen, dass Growth-Mindset-Effekte im Schnitt **moderat** sind — und besonders stark dort wirken, wo Lernende vor **echten Hürden oder Übergängen** stehen und ein unterstützendes Lernumfeld vorfinden.',
              analogy: 'Ein Fixed Mindset betrachtet das Gehirn wie eine Marmorstatue (fertig gemeißelt); ein Growth Mindset betrachtet es wie ein neuronales Netzwerk, das sich mit gezieltem Training neu verschaltet.',
              takeaway: 'Growth Mindset ist kein magischer IQ-Booster — seine echte Kraft liegt darin, dass du bei Rückschlägen die **Strategie anpasst** statt aufzugeben.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Über welchen konkreten Mechanismus wirkt ein echtes Growth Mindset in schwierigen Lernphasen?',
                options: [
                  'Es ersetzt Üben und Vorwissen durch bloßes Wünschen',
                  'Es macht Fehler zu konkreten Hinweisen für Strategiewechsel, Feedback-Nutzung und weiteres gezieltes Üben',
                  'Es garantiert jedem Menschen ohne Ausnahme Weltklasse-Talent in jedem Fach',
                ],
                correct: 1,
                why: 'Genau! Growth Mindset wirkt über Verhalten: wer Fehler als Daten statt als Schande sieht, holt Feedback ein und wechselt erfolglose Strategien.',
              },
            },
            {
              title: 'Dwecks eigene Warnung: Das „False Growth Mindset“',
              text: 'Weil „Growth Mindset“ extrem populär wurde, tauchte bald eine verzerrte Karikatur auf — Carol Dweck selbst nannte sie **False Growth Mindset**! Zwei typische Fehler gehören dazu: Erstens das **blinde Anstrengungs-Lob** („Hauptsache du hast dich angestrengt!“), obwohl jemand stundenlang eine ineffektive Strategie wiederholt und gar nichts gelernt hat. Echtes Growth Mindset verknüpft Anstrengung immer mit **Strategie, Hilfe holen und Fortschritt**. Zweitens das **Schwarz-Weiß-Etikettieren** („Ich habe 100 % Growth Mindset!“): In Wahrheit hat **jeder Mensch** eine Mischung aus beiden — und typische **Fixed-Mindset-Trigger** (z. B. wenn jemand anderes mühelos besser ist oder scharfe Kritik übt).',
              contrast: {
                myth: '„Growth Mindset heißt: Lobe immer nur die Mühe und sag jedem, dass er garantiert alles erreichen kann!“',
                reality: 'Echtes Growth Mindset lobt kluge **Strategien und Lernfortschritt**, erkennt eigene Fixed-Mindset-Trigger ehrlich an und wechselt Methoden, wenn bloßes Schuften stagniert.',
                why: 'Blindes Anstrengungs-Lob tröstet zwar kurz, lässt Lernende aber in wirkungslosen Routinen stecken.',
              },
              takeaway: 'Wenn harte Arbeit keine Ergebnisse bringt, heißt Growth Mindset nicht „noch härter gegen dieselbe Wand rennen“, sondern **Strategie & Feedback wechseln**!',
              check: {
                type: 'tf',
                statement: 'Laut Carol Dweck hat praktisch jeder Mensch in manchen Situationen (z. B. bei harter Kritik oder Vergleichen) Fixed-Mindset-Trigger.',
                answer: true,
                why: 'Genau! Niemand lebt permanent zu 100 % im Growth Mindset — der Schlüssel ist, eigene Trigger früh zu bemerken und bewusst umzusteuern.',
              },
            },
            {
              title: 'Prozesslob & produktive Fehlerkultur im Alltag',
              text: 'Die klassische Studie von **Mueller & Dweck (1998)** zeigte, wie stark unsere Sprache das Mindset formt: **Personenlob** („Du bist ein echtes Naturtalent!“) macht Kinder und Erwachsene empfindlich gegen Fehler, weil jede Schwäche das gelobte Etikett bedroht. **Prozesslob** („Du hast nach dem ersten Irrtum eine Skizze gemacht und den Lösungsweg systematisch getestet!“) verankert Erfolg in steuerbaren Handlungen. Genauso im Umgang mit eigenen Fehlern: Statt Urteil („Ich bin unfähig“) folgt eine nüchterne **Fehler-Post-Mortem-Schleife**: Was genau ist passiert? Welche Annahme oder Strategie hat gefehlt? Welches Experiment teste ich beim nächsten Mal?',
              analogy: 'Ein Luftfahrt-Ingenieur schimpft nicht auf die Schwerkraft, wenn ein Prototyp wackelt — er liest die Messdaten aus und justiert die Tragfläche.',
              takeaway: 'Lobe bei anderen und dir selbst die **Strategie, Neugier und Korrektur** — nicht das starre Etikett!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Rückmeldung an eine Kollegin nach einer gelungenen Präsentation ist echtes **Prozesslob**?',
                options: [
                  '„Du bist einfach eine geborene Rampensau, dir fliegt das alles zu!“',
                  '„Dass du vorab zwei Testdurchläufe gemacht und die Daten auf drei klare Kernfolien verdichtet hast, hat die Diskussion enorm fokussiert.“',
                  '„Du hast dich echt angestrengt, egal wie es am Ende ankam.“',
                ],
                correct: 1,
                why: 'Option B benennt präzise die wirksamen Strategien (Testdurchläufe, Verdichtung) und ihren konkreten Effekt — echtes Prozesslob!',
              },
            },
          ],
          figures: [
            {
              caption: 'Dreifach-Vergleich: Fixed Mindset, echtes Growth Mindset und die Falle des False Growth Mindset.',
              diagram: {
                type: 'compare',
                title: 'Fixed vs. Growth vs. False Growth Mindset',
                columns: [
                  {
                    title: 'Fixed Mindset',
                    items: ['Talent gilt als unveränderlich', 'Fehler = Beweis eigener Schwäche', 'Kritik wird abgewehrt', 'Wählt sichere, leichte Aufgaben'],
                  },
                  {
                    title: 'Echtes Growth Mindset',
                    items: ['Fähigkeit wächst durch Strategie', 'Fehler = präzise Trainingsdaten', 'Feedback & Hilfe aktiv nutzen', 'Kennt eigene Fixed-Trigger'],
                  },
                  {
                    title: 'False Growth Mindset',
                    items: ['Lobt blind erfolglose Mühe', 'Ignoriert fehlende Strategie', 'Leugnet eigene Zweifel', '„Du kannst alles sofort!“'],
                  },
                ],
              },
            },
            {
              caption: 'Die evidenzbasierte Fehler-zu-Wachstum-Schleife statt starrer Selbstetiketten.',
              diagram: {
                type: 'cycle',
                title: 'Konstruktiver Umgang mit Fehlern',
                steps: [
                  '1. Fehler / Rückschlag tritt auf',
                  '2. Etikett stoppen („noch nicht“)',
                  '3. Ursache & Strategie prüfen',
                  '4. Gezielt anpassen & Feedback holen',
                ],
                highlight: '3. Ursache & Strategie prüfen',
              },
            },
          ],
          example: {
            problem: 'Sofia fällt zum ersten Mal durch eine Programmier-Klausur. Ihr erster Gedanke: „Ich habe einfach kein technisches Gehirn.“ Ihre Freundin meint es gut und sagt: „Ach, du hast doch 40 Stunden deine Skripte markiert — du hast dich total angestrengt, das zählt!“ Wo liegen Fixed Mindset und False Growth Mindset?',
            steps: [
              'Fixed Mindset entlarven: „Kein technisches Gehirn“ macht eine fehlende Übungsstrategie zu einem dauerhaften Persönlichkeits-Urteil.',
              'False Growth Mindset erkennen: 40 Stunden passives Textmarkern war hohe Mühe — aber eine ineffektive Lernstrategie für aktives Programmieren!',
              'Echtes Growth Mindset aktivieren: „Ich beherrsche das selbstständige Debuggen unter Zeitdruck *noch nicht*.“',
              'Strategiewechsel planen: Statt passiv zu lesen, löst Sofia künftig täglich 3 kleine Code-Aufgaben ohne Vorlage und bespricht Fehler gezielt in einer Lerngruppe.',
            ],
            answer: 'Erst die Kombination aus „noch nicht“ UND dem Wechsel von passivem Markern zu aktivem Üben macht echtes Growth Mindset aus.',
            whatIf: {
              question: 'Was würde passieren, wenn Sofia für den Zweitversuch einfach 60 statt 40 Stunden Textmarker benutzt?',
              answer: 'Mehr Anstrengung mit derselben unpassenden Strategie führt meist erneut zu Frust — genau deshalb warnt Dweck vor dem False Growth Mindset!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'annotate',
              mode: 'rewrite',
              afterBite: 1,
              sourceTitle: 'Innerer Monolog & Feedback-Werkstatt (Growth-Mindset-Rewrite)',
              prompt: 'Verwandle diese starren **Fixed-Mindset**- und oberflächlichen **False-Growth-Mindset**-Sätze in präzises, wirksames **Growth Mindset**! Klicke jede markierte Stelle an.',
              tags: [{ id: 'gm', label: 'Growth-Mindset-Feinschliff', color: '#059669' }],
              markup:
                'Nach der misslungenen Datenpräsentation schießt mir durch den Kopf: [[Ich bin einfach kein Zahlenmensch — das liegt mir genetisch nicht.|gm|*Ich habe diese Kennzahlen-Struktur noch nicht sicher durchdrungen — welcher Zwischenschritt hat mir heute gefehlt?|Wenn ich nur fest genug daran glaube, kann ich morgen ohne Üben alles perfekt.]] Ein Kollege meint tröstend: [[Egal, Hauptsache du hast drei Nächte durchgearbeitet — Anstrengung allein reicht doch völlig!|gm|*Dein Einsatz war groß — lass uns gemeinsam prüfen, welche andere Vorbereitungs-Strategie dir beim nächsten Mal mehr Klarheit und weniger Nachtarbeit bringt.|Du hättest die Präsentation besser gar nicht erst halten sollen, um dein Image zu schützen.]] Und über das kritische Feedback der Abteilungsleiterin denke ich: [[Ihre Kritik beweist, dass sie mich für unfähig hält — ich frage besser nie wieder nach ihrer Meinung.|gm|*Ihre konkreten Rückfragen zeigen mir genau die zwei blinden Flecken, an denen ich meine nächste Analyse deutlich schärfen kann.|Ich ignoriere ihr Feedback komplett, weil nur mein eigenes Bauchgefühl zählt.]]',
              hints: ['Ersetze fixe Etiketten („genetisch nicht“), blindes Mühe-Lob (False Growth) und Kritik-Abwehr durch „noch nicht“, Strategiewechsel und Feedback-Nutzung!'],
              explain: 'Echtes Growth Mindset verbindet realistische Offenheit („noch nicht“) mit gezielter Strategie-Anpassung und konstruktiver Feedback-Nutzung.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Aussage präzise zu: Fixed Mindset, Echtes Growth Mindset oder False Growth Mindset?',
              groups: ['Fixed Mindset', 'Echtes Growth Mindset', 'False Growth Mindset'],
              items: [
                { text: '„Entweder man hat Sprachgefühl in die Wiege gelegt bekommen oder man lässt es gleich.“', group: 0 },
                { text: '„Du hast zwar alle Aufgaben falsch, aber du hast 5 Stunden am Stück dieselbe Liste abgeschrieben — super, nur Mühe zählt!“', group: 2 },
                { text: '„Bei diesem Aufgabentyp hake ich noch — ich schaue mir heute ein Gegenbeispiel an und bitte um gezieltes Feedback.“', group: 1 },
                { text: '„Wenn ich eine schwere Frage stelle, merken alle, dass ich nicht begabt genug bin.“', group: 0 },
                { text: '„Ich merke gerade meinen eigenen Fixed-Trigger bei Kritik — ich atme durch und prüfe, was fachlich daran stimmt.“', group: 1 },
              ],
              hints: ['Angeboren/starr = Fixed; blinde Mühe ohne Strategie = False Growth; Strategie + Feedback + Trigger-Bewusstsein = Echtes Growth!'],
              explain: 'Die Unterscheidung zwischen echtem und falschem Growth Mindset verhindert oberflächliche Motivationsfloskeln.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Entlarve die Mueller-&-Dweck-Falle in dieser Eltern-Rückmeldung.',
              steps: [
                'Der 11-jährige Noah löst eine knifflige Geometrie-Aufgabe nach zwei Fehlversuchen richtig.',
                'Sein Vater freut sich und sagt: „Wahnsinn, du bist einfach das schlauste Kind in der ganzen Schule — ein echtes Mathe-Genie!“',
                'In der nächsten Woche wählt Noah bei freiwilligen Bonusaufgaben nur noch die leichtesten Zettel, um das Genie-Etikett nicht zu gefährden.',
                'Besser hätte der Vater Noahs Geduld nach den Fehlversuchen und seine Skizzen-Strategie gelobt.',
              ],
              errorIndex: 1,
              fixes: [
                'Reines Personen-/Intelligenzlob („Mathe-Genie“) erzeugt Druck, stets makellos zu wirken — Prozesslob für Ausdauer und Strategie schützt die Lernfreude!',
                'Kinder dürfen nach einer richtigen Lösung überhaupt nicht gelobt werden.',
                'Geometrie-Aufgaben eignen sich nicht für Prozesslob.',
              ],
              correctFix: 0,
              hints: ['Welcher Schritt löst Noahs plötzliche Angst vor schweren Aufgaben aus?'],
              explain: 'Wie Mueller & Dweck (1998) zeigten, macht Intelligenzlob verletzlich gegenüber Fehlern, während Prozesslob Mut für Herausforderungen nährt.',
            },
            {
              type: 'order',
              prompt: 'Bringe die 4 Schritte für den konstruktiven Growth-Mindset-Umgang mit einer misslungenen Prüfung in die beste Reihenfolge.',
              items: [
                'Den ersten Frust kurz zulassen und das starre Etikett („Ich bin zu dumm“) bewusst stoppen.',
                'Die Klausur nüchtern durchgehen und genau bestimmen, wo Wissenslücken oder Strategie-Fehler lagen.',
                'Mindestens eine konkretere Lernstrategie ändern (z. B. aktives Abrufen statt passives Lesen) und Feedback einholen.',
                'Die angepasste Strategie an neuen Übungsaufgaben testen und den Fortschritt messen.',
              ],
              hints: ['Emotion & Etikett stoppen → Fehler analysieren → Strategie wechseln → neu testen!'],
              explain: 'Erst durch konkrete Diagnose und Strategiewechsel werden Fehler tatsächlich zu Wachstum.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Carol Dwecks Mindset-Forschung sind wissenschaftlich zutreffend?',
              options: [
                'Prozesslob (Lob für Strategie, Vorgehen und Lernfortschritt) fördert die Bereitschaft, schwierige Aufgaben anzunehmen.',
                'Große Studien (z. B. Yeager et al., 2019) zeigen realistische, moderate Effekte — besonders bei herausfordernden Übergängen und passendem Lernumfeld.',
                'Jeder Mensch kennt Situationen, in denen eigene Fixed-Mindset-Trigger anspringen.',
                'False Growth Mindset ist laut Dweck die beste Methode, weil man dabei nie auf Ergebnisse oder Strategien achten muss.',
              ],
              correct: [0, 1, 2],
              hints: ['Dweck hat das „False Growth Mindset“ ausdrücklich als Fehlentwicklung kritisiert!'],
              explain: 'Differenziertes Growth Mindset vereint Lernoffenheit, strategische Klugheit und ehrliche Wissenschaftlichkeit.',
            },
          ],
        }),
      },
      {
        id: 'sppo-l9',
        title: 'Selbstmitgefühl (Kristin Neff) statt hartem Selbstkritiker',
        goal: 'Die drei Säulen des Selbstmitgefühls nach Kristin Neff anwenden, den „Weichei-Mythos“ anhand von Leistungsstudien widerlegen und Selbstmitgefühl klar von Selbstwertgefühl und Selbstmitleid abgrenzen.',
        set: makeSet('sppo-l9-set', now, {
          kind: 'general',
          topic: 'Selbstmitgefühl (Self-Compassion) nach Kristin Neff',
          intro: '„Wenn ich nicht gnadenlos streng zu mir bin, werde ich faul und erreiche nichts!“ — Warum die Forschung genau das Gegenteil beweist und wie ein fairer innerer Ton deine Leistung sogar steigert.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Stärke ohne Selbstzerfleischung',
            role: 'Leistungs- & Emotions-Coach',
            setting: 'Nach einem peinlichen Fehler tobt der innere Kritiker — und treibt dich beinahe in Prokrastination und Vermeidung.',
            goal: 'Aktiviere Kristin Neffs drei Säulen des Selbstmitgefühls und erlebe, wie innere Fairness Mut zur ehrlichen Korrektur schafft.',
          },
          hook: {
            title: 'Das Prüfungs-Experiment von Breines & Chen (2012)',
            text: 'Studierende scheiterten an einem schwierigen Vokabeltest. Gruppe A erhielt eine kurze Übung in **Selbstmitgefühl** („Fehler gehören zum Lernen, sei freundlich zu dir“). Gruppe B sollte ihren **Selbstwert** aufpolieren („Du bist eigentlich klug, der Test war doof“). Gruppe C bekam keine Übung. Welche Gruppe lernte anschließend **am längsten** für den Nachtest?',
            analogy: 'Wer vor einem wütenden inneren Richter flieht, schlägt das Buch eher zu — wer sich sicher fühlt, schaut seine Fehler mutig an.',
            check: {
              type: 'choice',
              q: 'Welche Gruppe investierte nach dem Fehlschlag die meiste Lernzeit in die Verbesserung?',
              options: [
                'Gruppe A (Selbstmitgefühl)',
                'Gruppe B (Selbstwert-Schönreden)',
                'Gruppe C (Kontrollgruppe)',
              ],
              correct: 0,
              why: 'Selbstmitgefühl senkte Scham und Abwehr — dadurch konnten die Studierenden ihre Lücken ehrlich ansehen und länger üben!',
            },
          },
          glossary: [
            { term: 'Selbstmitgefühl (Self-Compassion)', def: 'Konzept von Kristin Neff (2003): Sich selbst bei Scheitern oder Schmerz mit derselben wohlwollenden, ehrlichen Unterstützung begegnen wie einem guten Freund.', example: '„Das war ein schmerzhafter Patzer, Fehler sind menschlich — was brauche ich jetzt, um es sauber zu korrigieren?“' },
            { term: 'Geteilte Menschlichkeit', def: 'Zweite Säule nach Neff (*Common Humanity*): Anerkennen, dass Unvollkommenheit, Scheitern und Leid zur geteilten menschlichen Erfahrung gehören — statt isolierendem „Nur ich bin so unfähig!“.', example: '„Jeder, der neue Fähigkeiten lernt, erlebt solche Rückschläge.“' },
            { term: 'Überidentifikation', def: 'Gegenpol zur Achtsamkeit: Völliges Versinken und Dramatisieren im negativen Gefühl („Ich bin ein kompletter Versager!“).', example: 'Statt „Ich spüre gerade Scham“ sich mit der gesamten Person als wertlos abzustempeln.' },
            { term: 'Fierce Self-Compassion', def: 'Kraftvolle, schützende Seite des Selbstmitgefühls (Neff): Klare Grenzen setzen, für sich einstehen und Verantwortung für Veränderungen übernehmen.', example: 'Sich selbst liebevoll, aber klar von einer ausbeuterischen Überlastung abgrenzen.' },
          ],
          bites: [
            {
              title: 'Die 3 Säulen des Selbstmitgefühls nach Kristin Neff',
              text: 'Die Psychologin **Kristin Neff (2003)** definierte **Selbstmitgefühl** (*Self-Compassion*) präzise über drei miteinander verbundene Säulen — jeweils im Kontrast zu ihrem schädlichen Gegenpol: (1) **Selbstfreundlichkeit** (*Self-Kindness*) statt harter Selbstverurteilung: Sprich mit dir nach einem Fehler so respektvoll wie mit einer geschätzten Freundin. (2) **Geteilte Menschlichkeit** (*Common Humanity*) statt Isolation: Erkenne, dass Fehler und Zweifel zum Menschsein gehören und nicht nur dich treffen. (3) **Achtsamkeit** (*Mindfulness*) statt Überidentifikation: Nimm den Schmerz klar wahr („Das tut gerade weh“), ohne ihn wegzudrücken — und ohne dich im Katastrophen-Film zu verlieren.',
              analogy: 'Wenn ein Freund stolpert, schreist du ihn nicht an („Typisch Versager!“) — du reichst ihm die Hand, sagst „Passiert jedem mal“ und schaust gemeinsam, ob alles heil ist.',
              takeaway: 'Selbstmitgefühl hat 3 klare Schritte: Achtsam benennen („Das ist gerade hart“), Menschlichkeit erinnern („Ich bin damit nicht allein“) und freundlich-klar handeln.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Aussage verkörpert Kristin Neffs Säule der **Geteilten Menschlichkeit** (*Common Humanity*)?',
                options: [
                  '„Alle anderen haben ihr Leben perfekt im Griff, nur ich mache solche Fehler.“',
                  '„Rückschläge und Unsicherheit gehören zum menschlichen Lernen dazu — Millionen andere kennen genau dieses Gefühl.“',
                  '„Ich blende das Gefühl einfach komplett aus und denke gar nicht daran.“',
                ],
                correct: 1,
                why: 'Geteilte Menschlichkeit löst die schmerzhafte Isolation („Nur mir passiert das!“) auf und verbindet dich wieder mit anderen.',
              },
            },
            {
              title: 'Warum Härte gegen sich selbst bremst — und Selbstmitgefühl Leistung stärkt',
              text: 'Der hartnäckigste Einwand gegen Selbstmitgefühl lautet: „Wenn ich nett zu mir bin, werde ich bequem und senke meine Ansprüche!“ Empirische Studien widerlegen diesen Mythos klar: **Harsche Selbstkritik** aktiviert das evolutionäre **Bedrohungssystem** (Cortisol, Kampf-Flucht-Erstarrung). Weil Fehler sich wie eine existenzielle Gefahr anfühlen, reagieren Menschen oft mit **Prokrastination, Ausreden oder Aufgeben**. **Selbstmitgefühl** dagegen beruhigt das Bedrohungssystem, hält hohe persönliche Standards aufrecht — und schafft psychologische Sicherheit, Fehler **ehrlich zuzugeben und gezielt zu beheben** (Breines & Chen, 2012). Neff betont zudem **Fierce Self-Compassion**: echtes Selbstmitgefühl ist nicht nur tröstend, sondern auch mutig, klar und veränderungsbereit.',
              contrast: {
                myth: '„Selbstmitgefühl ist weichliches Selbstmitleid und eine Ausrede für Faulheit.“',
                reality: 'Selbstmitleid versinkt in Isolation („Ich armer Tropf!“). Selbstmitgefühl erkennt Schmerz klar an, übernimmt Verantwortung und steigert die Verbesserungs-Motivation.',
                why: 'Sicherheit statt Scham erlaubt ehrliche Fehleranalyse — und echte Verantwortung ohne Selbsthass.',
              },
              takeaway: 'Selbstmitgefühl senkt nicht deine Standards — es nimmt dir die Angst-Lähmung, sodass du deine Standards überhaupt mutig anpacken kannst!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Empirische Studien zeigen, dass harte Selbstbeschimpfung nach einem Fehler verlässlich zu weniger Prokrastination führt als Selbstmitgefühl.',
                answer: false,
                why: 'Im Gegenteil: Selbstbeschimpfung verstärkt Scham und Bedrohungserleben — und begünstigt damit Vermeidung und Prokrastination!',
              },
            },
            {
              title: 'Selbstmitgefühl vs. Selbstwertgefühl: Stabiler Boden bei Niederlagen',
              text: 'Lange galt hohes **Selbstwertgefühl** (*Self-Esteem*) als Heiliger Gral der Psychologie. Doch Forschung (Neff & Vonk, 2009) zeigt eine entscheidende Schwäche: Selbstwertgefühl hängt oft von **Erfolg und sozialem Vergleich** ab („Ich bin gut, solange ich überdurchschnittlich abschneide“). Sobald du scheiterst oder jemand besser ist, bricht ein brüchiges Selbstwertgefühl ein — oder verleitet zu Arroganz und Ausreden, um das Ego zu retten. **Selbstmitgefühl** dagegen braucht keinen Vergleich und keinen Sieg: Es bleibt gerade **dann** stabil, wenn du hinfällst — genau in dem Moment, in dem du es am meisten brauchst.',
              analogy: 'Selbstwertgefühl ist ein Schönwetter-Freund, der jubelt, wenn du gewinnst; Selbstmitgefühl ist ein verlässlicher Partner, der gerade im Regen bei dir bleibt.',
              takeaway: 'Baue nicht nur auf vergleichenden Selbstwert („Bin ich besser als andere?“), sondern auf bedingungsloses Selbstmitgefühl („Wie unterstütze ich mich jetzt klug?“).',
              check: {
                type: 'choice',
                q: 'Welchen entscheidenden Vorteil hat **Selbstmitgefühl** gegenüber klassischem leistungsabhängigem **Selbstwertgefühl**?',
                options: [
                  'Es funktioniert nur, wenn man besser ist als der Durchschnitt',
                  'Es bleibt gerade bei Misserfolgen stabil, ohne dass man andere abwerten oder Fehler verleugnen muss',
                  'Es verhindert, dass man jemals Feedback von anderen annimmt',
                ],
                correct: 1,
                why: 'Selbstmitgefühl hängt nicht von Überlegenheit oder Perfektion ab — genau deshalb trägt es durch Niederlagen hindurch.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei Komponenten des Selbstmitgefühls nach Kristin Neff (2003) und ihre Gegenpole.',
              diagram: {
                type: 'concept',
                title: 'Kristin Neffs 3 Säulen des Selbstmitgefühls',
                center: 'Selbstmitgefühl',
                branches: [
                  'Selbstfreundlichkeit (vs. Härte)',
                  'Geteilte Menschlichkeit (vs. Isolation)',
                  'Achtsamkeit (vs. Überidentifikation)',
                ],
                highlight: 'Geteilte Menschlichkeit (vs. Isolation)',
              },
            },
            {
              caption: 'Vergleich von hartem Selbstkritiker, Selbstwert-Falle und konstruktivem Selbstmitgefühl nach einem Fehler.',
              diagram: {
                type: 'compare',
                title: 'Nach einem Fehler: 3 innere Reaktionen',
                columns: [
                  { title: 'Harter Selbstkritiker', items: ['Aktiviert Bedrohung & Cortisol', 'Führt zu Scham & Vermeidung', '„Ich bin komplett unfähig!“'] },
                  { title: 'Brüchiger Selbstwert', items: ['Braucht Vergleiche & Ausreden', 'Schiebt Schuld auf andere', 'Wackelt bei jeder Niederlage'] },
                  { title: 'Selbstmitgefühl (Neff)', items: ['Beruhigt Stress & hält Standards', 'Ermöglicht ehrliche Fehleranalyse', '„Hart, menschlich — nächster Schritt!“'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Timo hat in einer wichtigen Kunden-Mail eine falsche Zahl geschickt und merkt es 10 Minuten später. Sein innerer Kritiker schreit: „Du Vollidiot, alle halten dich jetzt für inkompetent, nur du bist so schusselig!“ Wie wendet er Neffs 3-Schritt-Selbstmitgefühls-Pause an?',
            steps: [
              '1. Achtsamkeit (statt Überidentifikation): „Das ist gerade ein echt unangenehmer Moment — ich spüre Stress und Scham über den Zahlendreher.“',
              '2. Geteilte Menschlichkeit (statt Isolation): „Flüchtigkeitsfehler unter Zeitdruck passieren selbst den erfahrensten Profis — ich bin kein Einzelfall.“',
              '3. Selbstfreundlichkeit + klare Verantwortung: „Wie würde ich einem guten Kollegen helfen? Kurz durchatmen, sofort eine ruhige, klare Korrektur-Mail schicken und künftig vor Zahlen-Mails einen 30-Sekunden-Check einbauen.“',
              'Ergebnis: Statt 2 Stunden gelähmt zu grübeln, korrigiert Timo den Fehler in 3 Minuten souverän und professionell.',
            ],
            answer: 'Achtsam benennen + Menschlichkeit erinnern + freundlich-klare Korrektur lösen Scham-Lähmung in sofortige Handlungsfähigkeit auf.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum entzieht sich Timo durch diese 3 Schritte NICHT seiner Verantwortung?',
              options: [
                'Weil er den Fehler ohne Beschönigung anerkennt und sofort aktiv korrigiert — nur ohne selbstzerstörerische Beschimpfung',
                'Weil Selbstmitgefühl bedeutet, die falsche Zahl gar nicht zu korrigieren',
              ],
              correct: 0,
              explain: 'Selbstmitgefühl trennt Verantwortung („Ich behebe den Fehler sofort“) von Selbsthass („Ich bin ein wertloser Idiot“).',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jeden inneren Satz den 3 Säulen des Selbstmitgefühls oder den 3 Gegenpolen nach Kristin Neff zu.',
              groups: ['Selbstfreundlichkeit', 'Geteilte Menschlichkeit', 'Achtsamkeit', 'Gegenpol (Härte / Isolation / Drama)'],
              items: [
                { text: '„Ich spüre gerade starke Enttäuschung in mir — es ist ein schmerzhafter Moment.“', group: 2 },
                { text: '„Kein anderer in meinem Alter kämpft mit so etwas, mit mir stimmt grundsätzlich etwas nicht.“', group: 3 },
                { text: '„Ich darf mir heute Abend Ruhe gönnen und morgen Schritt für Schritt neu ansetzen.“', group: 0 },
                { text: '„Unsicherheit bei großen Übergängen gehört zum Menschsein — viele andere durchleben das genauso.“', group: 1 },
                { text: '„Wegen diesem einen Fehler ist jetzt mein ganzer Ruf für alle Zeiten zerstört!“', group: 3 },
              ],
              hints: ['Gefühl nüchtern wahrnehmen = Achtsamkeit; Verbundenheit im Menschsein = Geteilte Menschlichkeit; fürsorglich-fair = Selbstfreundlichkeit.'],
              explain: 'Die 3 Säulen von Neff bilden ein präzises Werkzeug, um destruktive innere Schleifen sofort zu durchbrechen.',
            },
            {
              type: 'annotate',
              mode: 'rewrite',
              afterBite: 1,
              sourceTitle: 'Innerer Dialog nach einem verpatzten Vortrag',
              prompt: 'Entschärfe diesen gnadenlosen Selbstkritiker! Klicke jede markierte Stelle an und wähle die **selbstmitfühlende, verantwortungsvolle Formulierung** (ohne Selbstmitleid oder Ausreden).',
              tags: [{ id: 'sc', label: 'Selbstmitgefühl', color: '#09817e' }],
              markup:
                'Der Vortrag war holprig, ich habe zweimal den Faden verloren. [[Ich bin so ein peinlicher Versager, ich sollte nie wieder vor Menschen sprechen!|sc|*Das war gerade richtig unangenehm und ich merke meinen Stress — aber ein holpriger Vortrag macht mich nicht zu einem Versager.|Das Publikum war einfach völlig ahnungslos und selbst schuld.]] [[Allen anderen fliegt das mühelos zu, nur ich blamiere mich jedes Mal völlig allein.|sc|*Selbst erfahrene Redner verlieren unter Nervosität mal den Faden — Lampenfieber ist eine zutiefst menschliche Reaktion.|Ich bin halt ein hoffnungsloser Sonderfall, dem niemand helfen kann.]] [[Jetzt vergrabe ich mich drei Tage unter der Decke und schiebe das nächste Referat ewig auf.|sc|*Ich gönne mir heute Abend kurz Erholung und prüfe morgen fair: Mit klaren Stichwortkarten und einer Generalprobe läuft der nächste Vortrag deutlich ruhiger.|Ich bereite mich künftig einfach gar nicht mehr vor, dann ist es mir egal.]]',
              hints: ['Wähle jeweils Achtsamkeit + Fairness (ohne Ausreden auf andere), Geteilte Menschlichkeit und freundliche Verantwortung!'],
              explain: 'Selbstmitgefühl meidet beide Extreme: sowohl Selbsthass als auch das Abschieben von Schuld oder Aufgeben.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde den psychologischen Denkfehler in dieser Aussage über Leistung und Selbstkritik.',
              steps: [
                'Hohe persönliche Ziele können sinnvoll und motivierend sein, wenn sie mit klarem Feedback verbunden werden.',
                'Wenn ein Fehler passiert, entsteht oft kurzfristig Frust oder Enttäuschung.',
                'Deshalb gilt: Je härter und abwertender ich mich selbst beschimpfe, desto zuverlässiger bleibe ich diszipliniert — Selbstmitgefühl macht hingegen faul und gleichgültig.',
                'Forschung von Breines & Chen (2012) zeigt, dass Selbstmitgefühl nach Fehlern zu mehr Lernzeit und höherer Verbesserungs-Motivation führt.',
              ],
              errorIndex: 2,
              fixes: [
                'Das ist der „Weichei-Mythos“: Harte Selbstabwertung aktiviert Stress und Vermeidung; Selbstmitgefühl senkt Scham und stärkt ehrliches Lernen!',
                'Selbstmitgefühl verbietet es grundsätzlich, sich persönliche Ziele zu setzen.',
                'Breines & Chen (2012) haben bewiesen, dass Beschimpfungen die Lernzeit verdoppeln.',
              ],
              correctFix: 0,
              hints: ['Welche Zeile wiederholt den empirisch widerlegten Mythos über Selbstkritik?'],
              explain: 'Der harte innere Kritiker fühlt sich zwar „streng“ an, sabotiert langfristig aber genau die Motivation, die er angeblich schützen soll.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die drei Komponenten von Kristin Neffs Selbstmitgefühls-Modell.',
              text: 'Kristin Neff beschreibt Selbstmitgefühl über drei Säulen: {{1}} (statt harter Selbstverurteilung), {{2}} (statt dem Gefühl von Isolation) und {{3}} (statt Überidentifikation im Drama).',
              gaps: [['Selbstfreundlichkeit', 'Self-Kindness'], ['Geteilte Menschlichkeit', 'Common Humanity'], ['Achtsamkeit', 'Mindfulness']],
              distractors: ['Personenlob', 'Verlustaversion'],
              hints: ['Die drei deutschen (oder englischen) Begriffe aus Neffs Modell!'],
              explain: 'Erst alle drei Komponenten zusammen machen vollständiges Selbstmitgefühl aus.',
            },
            {
              type: 'scenario',
              prompt: 'Krisen-Check im Kopf: Du hast im Team-Bericht eine wichtige Deadline verschlafen und der innere Kritiker läuft Amok. Steuere mit Selbstmitgefühl statt Vermeidung!',
              start: 'c1',
              meters: [
                { id: 'ruhe', label: 'Innere Sicherheit', init: 30, min: 0, max: 100, unit: '%' },
                { id: 'handeln', label: 'Verantwortung & Handeln', init: 45, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'c1',
                  text: 'Montag 10:15 Uhr: Du siehst die Mail deiner Projektleiterin: „Dein Abschnitt fehlte heute um 10:00 Uhr im Sammelbericht.“ Dein Herz rast, im Kopf hämmert es: „Ich bin total unzuverlässig, alle hassen mich jetzt!“',
                  choices: [
                    {
                      text: 'Kurze 3-Schritt-Pause: „Ich spüre gerade Scham und Stress (Achtsamkeit). Fehler passieren Menschen unter voller Last (Menschlichkeit). Ich melde mich jetzt sofort ehrlich und liefere in 45 Minuten nach (Freundlichkeit + Verantwortung).“',
                      next: 'c2_clear',
                      score: 2,
                      feedback: 'Weltklasse! Du beruhigst dein Bedrohungssystem und handelst binnen Minuten transparent und zuverlässig.',
                      effects: { ruhe: 40, handeln: 35 },
                    },
                    {
                      text: 'Ich mache mich 2 Stunden lang fertig, meide aus Scham das Postfach und hoffe, dass das Thema irgendwie untergeht.',
                      next: 'c2_avoid',
                      score: 0,
                      feedback: 'Typische Selbstkritik-Spirale: Scham triggert Vermeidung — dadurch wird das reale Problem nur größer.',
                      effects: { ruhe: -20, handeln: -30 },
                    },
                  ],
                },
                {
                  id: 'c2_clear',
                  text: 'Dein Abschnitt ist 40 Minuten später sauber geliefert, deine Leiterin bedankt sich für die schnelle, offene Korrektur. Am Abend taucht noch einmal ein Stich Peinlichkeit auf. Wie schließt du den Tag ab?',
                  choices: [
                    {
                      text: 'Ich nehme den Stich freundlich wahr, baue eine konkrete Kalender-Erinnerung 24h vor künftigen Deadlines ein und hake den Tag ab.',
                      next: 'end_strong',
                      score: 2,
                      feedback: 'Perfekte Verbindung aus Selbstfreundlichkeit und Fierce Self-Compassion (System verbessern, dann loslassen)!',
                      effects: { ruhe: 25, handeln: 20 },
                    },
                    {
                      text: 'Ich strafe mich ab, indem ich heute ohne Pause bis Mitternacht weiterarbeite, obwohl alles erledigt ist.',
                      next: 'end_mid',
                      score: 1,
                      feedback: 'Stark reagiert am Morgen, aber abendliche Selbstbestrafung hilft niemandem und kostet morgen Energie.',
                      effects: { ruhe: -15, handeln: 0 },
                    },
                  ],
                },
                {
                  id: 'c2_avoid',
                  text: 'Um 13:00 Uhr ruft dich ein Kollege besorgt an und fragt, ob alles in Ordnung ist. Dein innerer Kritiker flüstert: „Schieb es auf Technik-Probleme!“ Wie drehst du die Situation noch?',
                  choices: [
                    {
                      text: 'Ich stoppe die Ausrede, atme durch, stehe offen zu meinem Versäumnis ohne mich kleinzumachen und nenne eine verbindliche Uhrzeit in 45 Minuten.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Guter Reset! Ehrliche Verantwortung statt Scham-Ausrede holt sofort Vertrauen und Kontrolle zurück.',
                      effects: { ruhe: 30, handeln: 35 },
                    },
                    {
                      text: 'Ich erfinde schnell einen Server-Absturz, um mein Selbstwertgefühl zu retten.',
                      next: 'end_weak',
                      score: 0,
                      feedback: 'Klassische brüchige Selbstwert-Abwehr: Ausreden schützen das Ego kurz, beschädigen aber Vertrauen und Lernen.',
                      effects: { ruhe: -10, handeln: -20 },
                    },
                  ],
                },
                {
                  id: 'end_strong',
                  text: 'Souverän gemeistert! Selbstmitgefühl hat deine Scham in schnelle Verantwortung und ein besseres System verwandelt.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Lernerfahrung! Je schneller du den inneren Kritiker durch Neffs 3 Schritte ersetzt, desto klarer handelst du.',
                  choices: [],
                },
                {
                  id: 'end_weak',
                  text: 'Scham und Ausreden haben übernommen — starte die Übung neu und nutze Selbstmitgefühl als sicheren Boden für Verantwortung!',
                  choices: [],
                },
              ],
              hints: ['1) Achtsamkeit + Geteilte Menschlichkeit + sofortige offene Korrektur, 2) System verbessern statt Selbstbestrafung oder Ausreden!'],
              explain: 'Selbstmitgefühl macht Fehler tragbar — genau deshalb kannst du sie schneller eingestehen, beheben und dauerhaft verhindern.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sppo-st3-test', now, {
      kind: 'general',
      topic: 'Stufentest: Resilienz, Growth Mindset & Selbstmitgefühl',
      intro: 'Teste dein Verständnis der 7 Resilienz-Säulen, von PTG, Carol Dwecks Mindset-Forschung und Kristin Neffs Selbstmitgefühl!',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jede Aussage dem exakten psychologischen Konzept aus Stufe 3 zu.',
          groups: ['Realistischer Attributionsstil', 'False Growth Mindset', 'Geteilte Menschlichkeit (Neff)', 'Prozesslob (Mueller & Dweck)'],
          items: [
            { text: '„Dein strukturiertes Aufteilen in Zwischenschritte hat den Durchbruch gebracht!“', group: 3 },
            { text: '„Dieser eine Entwurf hat noch Lücken — ich schärfe genau Kapitel 2 fürs nächste Treffen.“', group: 0 },
            { text: '„Du hast zwar nichts dazugelernt, aber 6 Stunden stumpf abgeschrieben — toll, Mühe reicht!“', group: 1 },
            { text: '„Zweifel und Fehler gehören zum Menschsein; unzählige andere kennen genau dieses Ringen.“', group: 2 },
          ],
          hints: ['Strategie loben = Prozesslob; spezifisch/temporär = realistisch; leere Mühe = False Growth; wir alle = Geteilte Menschlichkeit.'],
        },
        {
          type: 'spotError',
          prompt: 'Entlarve den wissenschaftlichen Fehler in dieser Darstellung zu Resilienz und Selbstmitgefühl.',
          steps: [
            'Ann Masten bezeichnet Resilienz als „Ordinary Magic“, weil sie auf alltäglichen, förderbaren Schutzfaktoren beruht.',
            'Posttraumatisches Wachstum (Tedeschi & Calhoun) ist eine mögliche Entwicklung nach Krisen, aber niemals eine Pflicht.',
            'Selbstmitgefühl nach Kristin Neff besteht aus Selbstfreundlichkeit, Geteilter Menschlichkeit und Achtsamkeit.',
            'Da Selbstmitgefühl das Ego verweichlicht, zeigen Experimente wie Breines & Chen (2012), dass Studierende mit Selbstmitgefühl nach einem Fehler deutlich weniger lernen als stark selbstkritische Studierende.',
          ],
          errorIndex: 3,
          fixes: [
            'Genau umgekehrt! In Breines & Chen (2012) lernten Studierende in der Selbstmitgefühls-Bedingung nach einem Fehler länger und zeigten höhere Verbesserungs-Motivation.',
            'Ann Masten hat behauptet, Resilienz sei rein genetisch.',
            'Tedeschi & Calhoun fordern, dass jeder Mensch nach 14 Tagen dankbar für jedes Trauma sein muss.',
          ],
          correctFix: 0,
          hints: ['Welche Zeile dreht das Ergebnis von Breines & Chen (2012) ins genaue Gegenteil um?'],
        },
        {
          type: 'cloze',
          prompt: 'Fülle die zwei zentralen Fachbegriffe aus Stufe 3 ein.',
          text: 'Die Überzeugung, schwierige Situationen durch eigenes Handeln mitgestalten zu können, heißt nach Albert Bandura {{1}}. Im Gegensatz zum reinen Intelligenzlob fördert {{2}} nach Mueller & Dweck die Freude an anspruchsvollen Lernaufgaben.',
          gaps: [['Selbstwirksamkeit'], ['Prozesslob', 'Strategielob']],
          distractors: ['Personenlob', 'Impact Bias'],
          hints: ['Banduras Kernbegriff + Lob für Vorgehen/Strategie statt fixer Eigenschaft.'],
        },
        {
          type: 'order',
          prompt: 'Bringe Kristin Neffs 3-Schritt-Selbstmitgefühls-Pause + Handlungs-Schritt in die natürliche Reihenfolge.',
          items: [
            'Achtsamkeit: Das schmerzhafte Gefühl ohne Drama klar benennen („Das ist gerade wirklich hart“).',
            'Geteilte Menschlichkeit: Sich erinnern, dass Fehler und Schmerz zur menschlichen Erfahrung gehören.',
            'Selbstfreundlichkeit: Sich denselben fairen, ermutigenden Ton schenken wie einem engen Freund.',
            'Konstruktive Verantwortung: Aus innerer Sicherheit heraus den nächsten konkreten Verbesserungs-Schritt gehen.',
          ],
          hints: ['Wahrnehmen → Menschlichkeit erinnern → freundlich sein → klar handeln.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 3 sind wissenschaftlich korrekt?',
          options: [
            'Ein lähmender Attributionsstil erklärt Rückschläge als stabil („immer“) und global („alles“).',
            'Echtes Growth Mindset verknüpft „noch nicht“ stets mit Strategiewechsel, Feedback und gezieltem Üben.',
            'Selbstmitgefühl bleibt gerade bei Misserfolgen stabiler als ein rein vergleichendes Selbstwertgefühl.',
            'Wer ein echtes Growth Mindset hat, erlebt niemals mehr Fixed-Mindset-Trigger oder Zweifel.',
          ],
          correct: [0, 1, 2],
          hints: ['Carol Dweck betont ausdrücklich, dass jeder Mensch eine Mischung hat und eigene Fixed-Trigger bemerken lernt!'],
        },
      ],
    }),
    project: {
      title: 'Mini-Projekt 3: Dein Resilienz-, Growth- & Selbstmitgefühls-Notfallkit',
      brief: 'Baue dir ein persönliches, wissenschaftlich fundiertes 1-Seiten-Notfallkit für Rückschläge, Kritik und Fehler — völlig frei von toxischer Positivität und Selbstzerfleischung.',
      steps: [
        'Resilienz-Säulen-Inventur: Nenne deine 2 stärksten der 7 Resilienz-Säulen (mit Beleg) und 1 Säule, die du gezielt ausbauen willst (z. B. Netzwerkorientierung).',
        'Fixed-Mindset-Trigger-Karte: Identifiziere 1 typische Situation, die dein Fixed Mindset auslöst (z. B. scharfe Kritik oder Vergleich) — und formuliere deinen konkreten Strategiewechsel-Satz („noch nicht + Methode“).',
        'Brief aus der Selbstmitgefühls-Perspektive: Wähle einen realen kleinen Fehler der letzten Wochen und schreibe dir selbst 4–5 Sätze nach Neffs 3 Säulen (Achtsamkeit, Geteilte Menschlichkeit, Selbstfreundlichkeit + 1 verantwortungsvoller Lernschritt).',
        'Attributions-Check: Übersetze einen typischen „Immer/Alles“-Satz aus deinem Kopf in eine nüchterne, temporäre und spezifische Formulierung.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Fundierte Einschätzung der 7 Resilienz-Säulen inkl. konkretem Ausbau-Ziel', points: 2 },
        { criterion: 'Realistischer Fixed-Mindset-Trigger + konkreter, strategieorientierter Growth-Mindset-Satz (kein False Growth)', points: 3 },
        { criterion: 'Selbstmitgefühls-Text mit allen 3 Neff-Komponenten plus konkreter Verantwortung', points: 3 },
        { criterion: 'Saubere Umwandlung eines global-stabilen Satzes in einen temporär-spezifischen Attributionsstil', points: 2 },
      ],
      solution:
        'Mein Resilienz-Notfallkit (Beispiel):\n1. Resilienz-Säulen: Stark bei Lösungsorientierung & Selbstwirksamkeit; Ausbauziel = Netzwerkorientierung (bei Stress nicht allein abtauchen, sondern gezielt 2 Vertrauenspersonen ansprechen).\n2. Fixed-Trigger: Wenn ich in einem neuen Themenfeld langsam bin und andere schon routiniert wirken. Growth-Satz: „Ich beherrsche dieses Werkzeug noch nicht — statt mich zu vergleichen, frage ich heute nach einer bewährten Arbeitsstrategie und übe 20 Min. gezielt an einem Beispiel.“\n3. Selbstmitgefühls-Notiz (vergessener Termin): „Das war mir heute richtig unangenehm und ich spüre Anspannung (Achtsamkeit). In vollen Wochen übersehen auch sehr gewissenhafte Menschen mal einen Termin (Geteilte Menschlichkeit). Ich spreche mir fair zu statt mich zu beschimpfen (Freundlichkeit), entschuldige mich klar und richte mir ab heute eine einheitliche Wochen-Checkliste ein (Verantwortung).“\n4. Attributions-Reset: Aus „Ich bekomme meine Organisation nie hin!“ wird „In dieser ungewöhnlich vollen Woche fehlte mir mein Sonntags-Plan — den nehme ich diese Woche 15 Minuten wieder auf.“',
    },
  };

  // =========================================================================
  // STUFE 4: Gewohnheiten, Beziehungen & Sinn im Alltag
  // =========================================================================
  const s4: Stage = {
    id: 'sppo-st4',
    name: 'Stufe 4: Gewohnheiten, Beziehungen & Sinn im Alltag',
    goal: 'Gute Vorsätze mit WOOP, Wenn-Dann-Plänen und Reibungsdesign zuverlässig umsetzen, Beziehungen mit Active Constructive Responding stärken und ein individuelles Wohlbefindens-System aus Eudaimonie, Dankbarkeit und Achtsamkeit aufbauen.',
    sheet: `# Positive Psychologie Stufe 4 – Spickzettel

- **Gewohnheits-Psychologie (Wendy Wood; Phillippa Lally et al., 2010):**
  - Rund 40 % unserer Alltagshandlungen laufen kontextgesteuert über die Schleife **Cue (Auslöser) → Routine → Reward (Belohnung)** statt über Willenskraft.
  - **Realistische Automatisierung:** Im Mittel **66 Tage** (Spanne 18–254 Tage) — der „21-Tage-Mythos“ stimmt nicht! Ein einzelner verpasster Tag zerstört die Gewohnheit nicht.
  - **Reibungsdesign:** Gewünschtes Verhalten extrem leicht starten (Reibung senken), Ablenkungen schwerer machen (Reibung erhöhen).
- **WOOP & Wenn-Dann-Pläne (Gabriele Oettingen & Peter Gollwitzer):**
  - Reines positives Fantasieren (*Indulging*) senkt sogar Handlungsenergie!
  - **WOOP:** **W**ish (Wunsch) → **O**utcome (bestes Ergebnis) → **O**bstacle (eigenes inneres Hindernis!) → **P**lan (**Wenn** [Hindernis/Auslöser], **dann** [konkrete Handlung]). Meta-Analyse Gollwitzer & Sheeran (2006): mittlere bis große Effektstärke ($d \\approx 0{,}65$).
- **Beziehungen als stärkster Glücksfaktor:**
  - **Harvard Study of Adult Development (seit 1938, Waldinger & Schulz):** Qualität enger Beziehungen sagt Gesundheit, Lebenszufriedenheit und Langlebigkeit stärker voraus als Geld, Ruhm oder Cholesterin.
  - **Active Constructive Responding / ACR (Shelly Gable et al., 2004):** Wie wir auf *gute Nachrichten* anderer reagieren, prägt Vertrauen und Nähe massiv. Nur **Aktiv-Konstruktiv** (echtes Mitfreuen + interessierte Rückfragen) stärkt Beziehungen — Passiv-Konstruktiv, Aktiv-Destruktiv und Passiv-Destruktiv schwächen sie!
- **Hedonie vs. Eudaimonie & Dein Wohlbefindens-System:**
  - **Hedonie:** Angenehme Gefühle & Genuss; **Eudaimonie:** Stimmiges, sinnvolles Leben im Einklang mit Werten & Potenzialen (inkl. Ikigai als alltagsnaher Reflexionskompass).
  - **Dankbarkeit (Emmons; *Three Good Things*) & Achtsamkeit (Kabat-Zinn):** Konkret, spezifisch und dosiert (1–2×/Woche tief statt mechanischem Pflicht-Abhaken!).
  - **Person-Activity Fit (Sonja Lyubomirsky):** Wähle evidenzbasierte Übungen, die wirklich zu deinem Charakter, deinen Stärken und deinem Alltag passen!`,
    lessons: [
      {
        id: 'sppo-l10',
        title: 'Gewohnheits-Psychologie & Umsetzung (WOOP & Wenn-Dann)',
        goal: 'Die Gewohnheitsschleife, Reibungsdesign, Peter Gollwitzers Wenn-Dann-Pläne und Gabriele Oettingens WOOP-Methode nutzen — und den 21-Tage-Mythos hinter sich lassen.',
        set: makeSet('sppo-l10-set', now, {
          kind: 'general',
          topic: 'Gewohnheiten, WOOP & Wenn-Dann-Pläne',
          intro: 'Einsicht allein verändert noch keinen einzigen Dienstagabend! Warum reine Willenskraft und bloßes positives Träumen scheitern — und wie WOOP und Umgebungsdesign den Autopiloten für dich arbeiten lassen.',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: 'Vom Wissen ins Tun',
            role: 'Verhaltens-Designer:in',
            setting: 'Du verwandelst vage Neujahrsvorsätze in robuste Alltags-Routinen, die auch an müden Tagen funktionieren.',
            goal: 'Beherrsche Cue-Routine-Reward, WOOP nach Oettingen, Wenn-Dann-Pläne nach Gollwitzer und realistische Gewohnheits-Zeiträume.',
          },
          hook: {
            title: 'Überraschung aus der Motivationsforschung: Schadet reines positives Fantasieren?',
            text: 'Die Psychologin **Gabriele Oettingen** ließ Studierende ausführlich und genussvoll darüber fantasieren, wie wunderbar sie eine anstehende Herausforderung meistern werden — ohne an Hindernisse zu denken. Was geschah mit ihrem Blutdruck und ihrer tatsächlichen Anstrengung danach?',
            analogy: 'Dein Gehirn bekommt beim bloßen Träumen schon den kleinen Belohnungs-Vorschuss — und legt sich innerlich zurück!',
            check: {
              type: 'choice',
              q: 'Was beobachtete Gabriele Oettingen nach reinem positivem Fantasieren (*Indulging*) ohne Hindernis-Check?',
              options: [
                'Der systolische Blutdruck (Aktivierungsenergie) sank — die Teilnehmenden handelten danach oft sogar weniger entschlossen',
                'Alle Teilnehmenden verdreifachten automatisch ihre Arbeitszeit',
                'Positives Fantasieren machte jede Planung überflüssig',
              ],
              correct: 0,
              why: 'Reines Träumen entspannt das Gehirn vorzeitig — erst das Kontrastieren mit dem eigenen inneren Hindernis (WOOP) setzt echte Energie frei!',
            },
          },
          glossary: [
            { term: 'Gewohnheitsschleife', def: 'Kontextgesteuerter Ablauf aus Auslöser (Cue), Verhalten (Routine) und Verstärkung (Reward), erforscht u. a. von Wendy Wood.', example: 'Kaffeemaschine anstellen (Cue) → 5 Min. Journal schreiben (Routine) → Klarheit spüren (Reward).' },
            { term: 'WOOP (MCII)', def: 'Mental Contrasting with Implementation Intentions (Gabriele Oettingen & Peter Gollwitzer): Wish, Outcome, Obstacle, Plan.', example: 'Wunsch + schönes Ergebnis + eigenes Hindernis („Abends müde auf dem Sofa“) + Wenn-Dann-Plan.' },
            { term: 'Wenn-Dann-Plan', def: 'Implementation Intention nach Peter Gollwitzer (1999): Konkrete Verknüpfung eines situativen Auslösers mit einer vorab entschiedenen Handlung.', example: '„Wenn ich um 17:30 Uhr meinen Laptop zuklappe, dann ziehe ich sofort meine Laufschuhe an.“' },
            { term: 'Reibungsdesign', def: 'Bewusstes Gestalten der Umgebung: Reibung für gewünschte Routinen senken und für unerwünschte Ablenkungen erhöhen.', example: 'Gitarre griffbereit im Wohnzimmer; Social-Media-App auf die letzte Bildschirmseite verschieben.' },
          ],
          bites: [
            {
              title: 'Kontext schlägt Willenskraft: Cue-Routine-Reward & Reibungsdesign',
              text: 'Die Gewohnheitsforscherin **Wendy Wood** zeigte in Tagebuchstudien, dass über **40 % unserer täglichen Handlungen** nicht auf bewussten Entscheidungen, sondern auf stabilen **Gewohnheiten** beruhen: Ein fester **Auslöser (Cue)** in der Umgebung startet eine **Routine**, die durch einen unmittelbaren **Reward (Belohnung)** im Gehirn verknüpft wird. Wer sich nur auf Willenskraft verlässt, scheitert an müden Tagen. Clevere Verhaltensarchitektur nutzt **Reibungsdesign**: Reduziere den Startwiderstand für gute Routinen auf Sekunden (z. B. Sportsachen abends bereitlegen, Notizbuch aufgeschlagen auf dem Tisch) und erhöhe die Reibung für Ablenkungen (Handy im Nebenraum laden, Benachrichtigungen aus).',
              analogy: 'Willenskraft ist wie bergauf radeln gegen Gegenwind; gutes Reibungsdesign neigt die Straße leicht bergab in Richtung deiner Wunsch-Gewohnheit.',
              takeaway: 'Ändere zuerst deine Umgebung, nicht deine Moral: 20 Sekunden weniger Reibung schlagen zehn gute Vorsätze!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Maßnahme nutzt **Reibungsdesign** nach Wendy Wood am wirksamsten, um abends mehr zu lesen statt zu scrollen?',
                options: [
                  'Sich jeden Abend streng vornehmen, einfach disziplinierter zu sein',
                  'Das Buch aufgeschlagen aufs Kopfkissen legen und das Smartphone zum Laden in den Flur legen',
                  'Das Buch im Schrank verstauen und das Handy griffbereit neben dem Kissen lassen',
                ],
                correct: 1,
                why: 'Lesen braucht null Start-Aufwand (niedrige Reibung), während Scrollen erst Aufstehen erfordert (hohe Reibung).',
              },
            },
            {
              title: 'WOOP & Wenn-Dann-Pläne (Oettingen & Gollwitzer)',
              text: 'Warum klappen vage Ziele („Ich will mich mehr bewegen!“) so selten? Weil im entscheidenden Moment Ausreden gewinnen! **Gabriele Oettingen** und **Peter Gollwitzer** kombinierten zwei extrem gut belegte Werkzeuge zur **WOOP-Methode**: (1) **W – Wish** (konkreter, machbarer Wunsch), (2) **O – Outcome** (das beste, spürbare Ergebnis), (3) **O – Obstacle** (dein zentrales **inneres** Hindernis — z. B. Müdigkeit, Perfektionismus, Handy-Griff) und (4) **P – Plan** als präziser **Wenn-Dann-Plan** (*Implementation Intention*): *„Wenn [Hindernis/Situation X eintritt], dann mache ich sofort [Handlung Y].“* Eine Meta-Analyse von **Gollwitzer & Sheeran (2006)** über 94 Studien zeigte eine beeindruckende Effektstärke ($d \\approx 0{,}65$): Der feste Wenn-Auslöser delegiert das Handeln an den schnellen Autopiloten!',
              analogy: 'Ein Wenn-Dann-Plan ist eine mentale Weiche, die du in Ruhe vorab stellst — wenn der stressige Zug anrollt, lenkt er automatisch aufs richtige Gleis.',
              takeaway: 'Träume nicht nur vom Ziel: Benenne dein wahrscheinlichstes inneres Hindernis und kopple es an einen glasklaren Wenn-Dann-Plan!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum ist der dritte Schritt (**Obstacle / inneres Hindernis**) in der WOOP-Methode so entscheidend?',
                options: [
                  'Um sich selbst zu entmutigen und das Ziel sofort abzubrechen',
                  'Weil erst der ehrliche Blick auf das eigene typische Hindernis Energie mobilisiert und festlegt, wofür dein Wenn-Dann-Plan greifen muss',
                  'Weil äußere Umstände niemals eine Rolle spielen',
                ],
                correct: 1,
                why: 'Ohne das konkrete Hindernis bleibt der Plan abstrakt; mit dem Hindernis weiß dein Gehirn exakt, wann die Wenn-Dann-Weiche auslöst.',
              },
            },
            {
              title: 'Abschied vom 21-Tage-Mythos: Was Lally et al. (2010) wirklich fanden',
              text: 'Überall kursiert der Mythos: „In 21 Tagen ist jede neue Gewohnheit automatisch!“ (ursprünglich bloß eine Beobachtung eines Chirurgen über Patienten-Anpassung aus 1960!). In der bahnbrechenden Real-World-Studie von **Phillippa Lally et al. (2010)** am University College London dauerte es im Durchschnitt **66 Tage**, bis eine neue Alltags-Gewohnheit automatisch lief — mit einer enormen Bandbreite von **18 bis 254 Tagen** je nach Komplexität (ein Glas Wasser morgens vs. 50 Sit-ups). Das Beste an Lallys Daten: **Ein einzelner verpasster Tag schadete der Automatisierung praktisch nicht!** Schädlich ist erst der Alles-oder-Nichts-Abbruch („Jetzt ist die Serie kaputt, dann lasse ich es ganz“).',
              contrast: {
                myth: '„Wenn eine Routine nach 21 Tagen noch Mühe macht — oder ich einen Tag auslasse — bin ich gescheitert.“',
                reality: 'Im Schnitt braucht Automatisierung **66 Tage** (oft länger bei anspruchsvollen Routinen), und ein einzelner Ausrutscher wirft dich kaum zurück — entscheidend ist das ruhige Wiederaufnehmen am nächsten Tag!',
                why: 'Realistische Erwartungen verhindern unnötige Scham und vorzeitiges Aufgeben in Woche 4.',
              },
              takeaway: 'Rechne eher mit ~2 Monaten als mit 21 Tagen — und gilt eine goldene Regel: „Nie zweimal hintereinander unbewusst ausfallen lassen!“',
              check: {
                type: 'tf',
                statement: 'Laut der Studie von Phillippa Lally et al. (2010) zerstört ein einzelner verpasster Tag den bisherigen Gewohnheitsaufbau fast vollständig.',
                answer: false,
                why: 'Lallys Daten zeigten klar: Ein einzelner Aussetzer hatte nahezu keinen negativen Effekt auf den langfristigen Automatisierungsverlauf!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Gewohnheitsschleife (Cue → Routine → Reward) mit den Hebeln des Reibungsdesigns.',
              diagram: {
                type: 'cycle',
                title: 'Gewohnheitsschleife & Reibungsdesign',
                steps: [
                  '1. Cue (fester Auslöser)',
                  '2. Niedrige Reibung (2-Min-Start)',
                  '3. Routine (gewünschtes Tun)',
                  '4. Reward (unmittelbare Verstärkung)',
                ],
                highlight: '2. Niedrige Reibung (2-Min-Start)',
              },
            },
            {
              caption: 'Der 4-Schritt-WOOP-Ablauf nach Gabriele Oettingen und Peter Gollwitzer.',
              diagram: {
                type: 'flow',
                title: 'WOOP-Methode (MCII)',
                steps: [
                  'W: Wish (klarer Wunsch)',
                  'O: Outcome (bestes Ergebnis)',
                  'O: Obstacle (inneres Hindernis)',
                  'P: Plan (Wenn X, dann Y!)',
                ],
                highlight: 'P: Plan (Wenn X, dann Y!)',
              },
            },
          ],
          example: {
            problem: 'Hanna möchte nach der Arbeit dreimal pro Woche 20 Minuten laufen gehen. Seit Monaten bleibt es beim Vorsatz, weil sie um 18:00 Uhr erschöpft auf dem Sofa landet. Baue einen vollständigen WOOP- + Reibungs-Plan!',
            steps: [
              'Wish (W): Dreimal pro Woche nach Feierabend 20 Minuten draußen laufen.',
              'Outcome (O): Freier Kopf, spürbar mehr Energie und tieferer Schlaf.',
              'Obstacle (O): Mein inneres Hindernis ist der Griff zur Couch direkt beim Heimkommen um 18:00 Uhr („Nur kurz 5 Minuten hinsetzen“).',
              'Plan (P) + Reibung: „Wenn ich montags, mittwochs und freitags um 18:00 Uhr die Wohnungstür öffne, dann ziehe ich sofort die im Flur bereitstehenden Laufschuhe an und gehe mindestens 5 Minuten vor die Tür.“ (Reibung gesenkt, klarer Wenn-Dann-Trigger!)',
            ],
            answer: 'Durch das Bereitstellen der Schuhe im Flur und den präzisen Wenn-Dann-Trigger direkt an der Wohnungstür umgeht Hanna die Couch-Falle.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum zielt das Obstacle auf ihr eigenes Verhalten („sofort aufs Sofa setzen“) statt auf „Das Wetter ist manchmal schlecht“?',
              options: [
                'Weil innere, selbst beeinflussbare Hindernisse dir direkten Spielraum für einen wirksamen Wenn-Dann-Plan geben',
                'Weil das Wetter für Läufer:innen niemals relevant ist',
              ],
              correct: 0,
              explain: 'Oettingen betont bewusst das zentrale **innere** Hindernis, weil du dort unmittelbar die Kontrolle über deine Reaktion hast.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die 4 Schritte der WOOP-Methode (Gabriele Oettingen & Peter Gollwitzer) in die exakte Reihenfolge.',
              items: [
                'Wish: Einen konkreten, bedeutsamen und realistischen Wunsch formulieren.',
                'Outcome: Sich das beste spürbare Ergebnis lebendig vorstellen.',
                'Obstacle: Das zentrale eigene innere Hindernis ehrlich benennen.',
                'Plan: Einen klaren Wenn-Dann-Plan („Wenn Hindernis X, dann Handlung Y“) festlegen.',
              ],
              hints: ['W → O → O → P: Erst Ziel & Nutzen, dann Hindernis-Kontrast, dann Wenn-Dann-Plan!'],
              explain: 'Erst die Reihenfolge aus Wunsch/Ergebnis und anschließendem Hindernis-Kontrast plus Wenn-Dann-Plan erzeugt die volle Wirkung.',
            },
            {
              type: 'estimate',
              afterBite: 2,
              prompt: 'Laut der berühmten Alltagsstudie von Phillippa Lally et al. (2010): Wie viele **Tage** dauerte es im Durchschnitt, bis eine neue Gewohnheit wirklich automatisch ablief (statt des Mythos von 21 Tagen)?',
              min: 10,
              max: 140,
              step: 1,
              unit: 'Tage',
              answer: 66,
              tolerance: 8,
              hints: ['Es sind deutlich mehr als 21 Tage — etwas über zwei Monate!'],
              explain: 'Im Schnitt brauchte die Automatisierung 66 Tage (bei einer Spanne von 18 bis 254 Tagen je nach Schwierigkeit der Gewohnheit).',
            },
            {
              type: 'annotate',
              mode: 'rewrite',
              afterBite: 1,
              sourceTitle: 'Vorsatz-Werkstatt: Aus vagen Wünschen werden Wenn-Dann-Pläne',
              prompt: 'Diese drei Neujahrsvorsätze sind viel zu vage! Klicke jede markierte Stelle an und wähle den **evidenzbasierten Wenn-Dann- & Reibungs-Plan**.',
              tags: [{ id: 'woop', label: 'WOOP / Wenn-Dann', color: '#09817e' }],
              markup:
                'Mein Plan für diesen Monat: [[Ich will irgendwie regelmäßiger meditieren und ruhiger werden.|woop|*Wenn ich morgens nach dem Zähneputzen ins Wohnzimmer komme, dann setze ich mich sofort für 5 Minuten auf das bereitliegende Kissen.|Ich nehme mir ganz fest vor, ab heute 90 Minuten täglich perfekt zu meditieren.]] Außerdem: [[Ich sollte endlich weniger abends am Handy hängen.|woop|*Wenn es um 21:30 Uhr klingelt, dann stecke ich mein Handy im Flur ans Ladegerät und nehme das Buch vom Nachttisch.|Ich schimpfe künftig lauter mit mir selbst, wenn ich zu lange scrolle.]] Und falls ich mal einen Tag verpasse: [[Dann ist meine 21-Tage-Serie kaputt und ich fange erst nächsten Monat wieder an.|woop|*Ein einzelner Aussetzer zerstört die Gewohnheit nicht — am nächsten Tag steige ich ruhig mit der 2-Minuten-Mini-Version wieder ein.|Ich verdopple zur Strafe das Pensum am nächsten Tag auf das Dreifache.]]',
              hints: ['Prüfe jeweils: Konkreter Wenn-Auslöser + machbares Verhalten + realistische Rückkehr statt Alles-oder-Nichts!'],
              explain: 'Konkrete Auslöser, niedrige Reibung und entspannte Kontinuität schlagen vage Vorsätze und Perfektionismus.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Entlarve den Gewohnheits-Irrtum in diesem Tagebuch-Rückblick.',
              steps: [
                'Felix startet eine neue Lern-Routine (täglich 15 Minuten Vokabeln nach dem Frühstück).',
                'Er legt sein Handy weg und öffnet das Lern-Tool immer direkt nach dem ersten Kaffee (stabiler Cue).',
                'Am 19. Tag verpasst er wegen einer Erkältung einen Tag und bricht frustriert ab: „Nach 21 Tagen müsste es längst automatisch sein — und wegen dem einen Fehltag ist alles umsonst!“',
                'In Wahrheit braucht Automatisierung im Schnitt 66 Tage, und einzelne Aussetzer schaden kaum.',
              ],
              errorIndex: 2,
              fixes: [
                'Zwei Mythen auf einmal: 21 Tage sind ein Mythos (Schnitt ~66 Tage nach Lally et al.), und ein verpasster Tag zerstört den bisherigen Aufbau nicht!',
                'Nach dem Frühstück zu lernen ist biologisch unmöglich.',
                'Kaffee verhindert grundsätzlich jede Gewohnheitsbildung.',
              ],
              correctFix: 0,
              hints: ['Welche zwei falschen Annahmen in Schritt 3 führen zum unnötigen Abbruch?'],
              explain: 'Realistische Zeithorizonte und freundliches Wiederaufnehmen schützen Gewohnheiten vor dem Alles-oder-Nichts-Abbruch.',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Aktion dem passenden Prinzip der Gewohnheits-Psychologie zu.',
              groups: ['Reibung senken (für Gutes)', 'Reibung erhöhen (für Ablenkung)', 'Wenn-Dann-Plan (Gollwitzer)', 'Reines Fantasieren (Indulging)'],
              items: [
                { text: 'Die Gitarre auf einem Ständer sichtbar mitten im Wohnzimmer statt im Koffer im Keller lagern.', group: 0 },
                { text: 'Sich vor dem Einschlafen bloß ausmalen, wie toll es wäre, fit zu sein — ohne Hindernis oder Plan.', group: 3 },
                { text: '„Wenn um 15:00 Uhr das Nachmittagstief kommt, dann gehe ich sofort 10 Minuten zügig um den Block.“', group: 2 },
                { text: 'Social-Media-Apps vom Startbildschirm löschen und sich nach jeder Nutzung abmelden.', group: 1 },
              ],
              hints: ['Leichter machen = Reibung senken; schwerer machen = Reibung erhöhen; Wenn-X-dann-Y = Gollwitzer; bloßes Träumen = Indulging.'],
              explain: 'Das Zusammenspiel aus Umgebungs-Reibung und Wenn-Dann-Plänen macht gute Vorsätze alltagstauglich.',
            },
          ],
        }),
      },
      {
        id: 'sppo-l11',
        title: 'Beziehungen als stärkster Glücksfaktor',
        goal: 'Die Ergebnisse der 85-jährigen Harvard Study of Adult Development verstehen und Active Constructive Responding (Shelly Gable) souverän im Alltag anwenden.',
        set: makeSet('sppo-l11-set', now, {
          kind: 'general',
          topic: 'Beziehungen, Harvard-Studie & Active Constructive Responding',
          intro: 'Was sagt im Alter von 50 am verlässlichsten voraus, wie gesund und glücklich du mit 80 bist — dein Cholesterin, dein Gehalt oder etwas ganz anderes? Und warum gerade gute Nachrichten Beziehungen testen.',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Geheimnis starker Bindungen',
            role: 'Beziehungs-Forscher:in',
            setting: 'Du wertest Daten aus 85 Jahren Längsschnittforschung aus und analysierst, welche kleinen Alltags-Reaktionen Vertrauen bauen oder untergraben.',
            goal: 'Verstehe die Harvard-Studie und wende Shelly Gables Active Constructive Responding (ACR) zielsicher an.',
          },
          hook: {
            title: 'Überraschungsfrage: Was sagt Beziehungs-Stabilität stärker voraus?',
            text: 'Die Psychologin **Shelly Gable** untersuchte Paare und Freundschaften über Monate: Was sagte das langfristige Vertrauen und die Zufriedenheit **stärker** voraus — wie Menschen auf **Krisen** reagieren oder wie sie auf **gute Nachrichten** des anderen reagieren?',
            analogy: 'Im Sturm helfen viele aus Pflicht — aber wie jemand leuchtet, wenn du dich über einen Erfolg freust, verrät echte Verbundenheit!',
            check: {
              type: 'choice',
              q: 'Was fanden Shelly Gable et al. (2004) in ihren Studien über Reaktionen auf gute vs. schlechte Nachrichten?',
              options: [
                'Wie Partner:innen und Freund:innen auf **gute Nachrichten** reagieren, sagte Beziehungszufriedenheit und Vertrauen mindestens ebenso stark — oft sogar noch stärker — voraus als Krisen-Reaktionen',
                'Reaktionen auf gute Nachrichten spielten statistisch gar keine Rolle',
                'Am besten reagiert man auf gute Nachrichten stets kritisch und skeptisch',
              ],
              correct: 0,
              why: 'Gables Forschung zeigte: Begeistertes, neugieriges Mitfreuen (*Active Constructive Responding*) ist ein enormer Beziehungs-Booster!',
            },
          },
          glossary: [
            { term: 'Harvard Study of Adult Development', def: 'Seit 1938 laufende Langzeitstudie (heute geleitet von Robert Waldinger & Marc Schulz) über mehr als 85 Jahre zu Gesundheit und Lebensglück.', example: 'Beziehungszufriedenheit mit 50 war ein stärkerer Gesundheits-Prädiktor für 80 als Cholesterinwerte.' },
            { term: 'Active Constructive Responding (ACR)', def: 'Nach Shelly Gable (2004) die einzige der vier Reaktionsarten auf gute Nachrichten, die Beziehungen nachweislich stärkt: echtes Mitfreuen + interessierte Nachfragen.', example: '„Wie großartig! Erzähl mir alles — wie hast du davon erfahren und was hat dich am meisten gefreut?“' },
            { term: 'Capitalization', def: 'Das Teilen positiver Ereignisse mit anderen, wodurch die eigene Freude sich vervielfacht — vorausgesetzt das Gegenüber reagiert aktiv-konstruktiv.', example: 'Eine gute Nachricht mit einem Freund feiern und dadurch doppelt auskosten.' },
            { term: 'Social Fitness', def: 'Begriff von Waldinger & Schulz: Beziehungen bleiben nicht von allein stark, sondern brauchen regelmäßige kleine Pflege wie körperliche Fitness.', example: 'Kurze echte Nachrichten, feste Treffen und aufmerksames Zuhören im Alltag.' },
          ],
          bites: [
            {
              title: '85 Jahre Daten: Die Harvard Study of Adult Development',
              text: 'Die längste laufende Längsschnittstudie zum guten Leben begann 1938 in Boston: die **Harvard Study of Adult Development** (heute geleitet von **Robert Waldinger und Marc Schulz**). Über 85 Jahre hinweg begleitete sie Hunderte Menschen — sowohl Harvard-Studierende als auch Jugendliche aus ärmeren Arbeitervierteln Bostons — und später deren Nachkommen mit medizinischen Scans, Interviews und Fragebögen. Der klarste Befund über Jahrzehnte: **Warme, verlässliche Beziehungen** halten Menschen gesünder, geistig wacher und glücklicher als Geld, Ruhm oder Status! Die Beziehungszufriedenheit mit 50 sagte die körperliche Gesundheit mit 80 stärker voraus als Cholesterinwerte — während chronische Einsamkeit laut Meta-Analysen (**Holt-Lunstad et al., 2010/2015**) das Sterblichkeitsrisiko ähnlich stark erhöht wie starkes Rauchen.',
              analogy: 'Gute Beziehungen wirken wie ein biologischer Stress-Regulator: Wenn du weißt, dass du jemanden um 2 Uhr nachts anrufen kannst, schaltet dein Nervensystem spürbar ruhiger.',
              takeaway: 'Beziehungen sind kein nettes Extra neben Karriere und Gesundheit — sie sind biologisch der stärkste Schutzfaktor für beides!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was war der über Jahrzehnte stabilste Prädiktor für Gesundheit und Lebenszufriedenheit im hohen Alter in der Harvard Study of Adult Development?',
                options: [
                  'Hoher beruflicher Status und möglichst großes Vermögen',
                  'Die Qualität warmer, verlässlicher Beziehungen (und der Schutz vor chronischer Einsamkeit)',
                  'Eine möglichst große Zahl oberflächlicher Online-Kontakte',
                ],
                correct: 1,
                why: 'Entscheidend war nicht die schiere Zahl von Kontakten, sondern die Qualität und Verlässlichkeit echter Beziehungen — selbst bei gelegentlichen Streitigkeiten!',
              },
            },
            {
              title: 'Active Constructive Responding (ACR): Die 4 Reaktionen auf gute Nachrichten',
              text: 'Wie stärkt man Beziehungen ganz konkret im Alltag? **Shelly Gable et al. (2004)** entdeckten den mächtigen Effekt der **Capitalization**: Wenn jemand eine gute Nachricht teilt, gibt es in einer 2×2-Matrix vier Reaktionsmuster — doch **nur eines** davon baut nachweislich Vertrauen und Nähe auf: (1) **Aktiv-Konstruktiv** (begeistert, warm, nachfragend: „Mega! Wie fühlst du dich? Erzähl genau, wie es lief!“ → **Beziehungs-Booster!**), (2) **Passiv-Konstruktiv** (lauwarm-knapp: „Schön für dich.“ → dämpft die Freude), (3) **Aktiv-Destruktiv** (Risiken/Haar in der Suppe betonen: „Und was, wenn du den Druck dort nicht packst?“ → Spielverderber) und (4) **Passiv-Destruktiv** (Thema ignorieren oder auf sich lenken: „Aha — übrigens, mein Tag war heute so stressig!“).',
              analogy: 'Wenn dir jemand freudig einen Ball zuwirft, fängt nur Aktiv-Konstruktiv ihn begeistert auf und spielt zurück — die anderen drei lassen ihn fallen oder stechen ein Loch hinein!',
              takeaway: 'Übe Active Constructive Responding: Erst authentisch mitfreuen, dann eine neugierige Frage stellen, damit die Person den Moment noch einmal auskosten kann!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Dein Partner erzählt strahlend von einer Beförderung und du antwortest: „Oh je, das heißt ja bestimmt viel mehr Überstunden und weniger Freizeit!“ Welcher Reaktionstyp nach Shelly Gable ist das?',
                options: ['Passiv-Konstruktiv', 'Aktiv-Destruktiv', 'Passiv-Destruktiv'],
                correct: 1,
                why: 'Du gehst zwar aktiv auf das Thema ein, ziehst aber sofort die Risiken und negativen Seiten in den Vordergrund — typisch Aktiv-Destruktiv!',
              },
            },
            {
              title: 'Social Fitness & kleine Zuwendungs-Angebote im Alltag',
              text: 'Waldinger & Schulz prägten für die Pflege unserer Beziehungen den Begriff **Social Fitness**: Genauso wie Muskeln ohne Bewegung abbauen, verkümmern selbst wertvolle Freundschaften, wenn wir sie jahrelang als „selbstverständlich“ behandeln. Ergänzend zeigte der Beziehungsforscher **John Gottman** das Prinzip der **Bids for Connection** (kleine Alltags-Angebote für Verbindung — z. B. „Schau mal den Sonnenuntergang!“ oder ein kurzer Seufzer): Stabile Paare und Freunde wenden sich diesen kleinen Signalen im Alltag in über 80 % der Fälle kurz und aufmerksam zu (*turning toward*), statt sie am Smartphone zu überhören (*turning away*).',
              pitfall: 'Social Fitness verlangt keine riesigen 4-Stunden-Events — eine ehrliche 2-Minuten-Sprachnachricht oder ungeteilte Aufmerksamkeit beim Kaffee wirkt oft stärker als ein seltener Pflichttermin!',
              takeaway: 'Pflege deine Beziehungen aktiv durch Social Fitness, wende dich kleinen Alltags-Signalen zu und feiere gute Nachrichten mit ACR!',
              check: {
                type: 'tf',
                statement: 'Laut dem Konzept der „Social Fitness“ (Waldinger & Schulz) bleiben gute Freundschaften dauerhaft genauso stark, auch wenn man sie über Jahre überhaupt nicht aktiv pflegt.',
                answer: false,
                why: 'Genau wie körperliche Fitness brauchen Beziehungen regelmäßige kleine Aufmerksamkeit und Pflege, um lebendig zu bleiben.',
              },
            },
          ],
          figures: [
            {
              caption: 'Zentrale Schutzfaktoren für gesundes Altern & Lebenszufriedenheit (orientiert an Holt-Lunstad & Harvard Study).',
              diagram: {
                type: 'bars',
                title: 'Relative Schutzwirkung im Lebensverlauf (Übersicht)',
                unit: 'Index',
                bars: [
                  { label: 'Enge Beziehungen & Integration', value: 92 },
                  { label: 'Nichtrauchen & Bewegung', value: 78 },
                  { label: 'Gesunder Schlaf & Stressbalance', value: 72 },
                  { label: 'Hohes Einkommen über Basis', value: 38 },
                ],
              },
            },
            {
              caption: 'Die 2×2-Reaktionsmatrix nach Shelly Gable (2004): Nur oben rechts stärkt die Beziehung nachweislich!',
              diagram: {
                type: 'matrix',
                title: 'Reaktionen auf gute Nachrichten (Gable)',
                x: 'Wirkung (destruktiv → konstruktiv)',
                y: 'Beteiligung (passiv → aktiv)',
                cells: [
                  'Aktiv-Destruktiv (Risiken & Kritik)',
                  'AKTIV-KONSTRUKTIV (Mitfreuen + Fragen)',
                  'Passiv-Destruktiv (Ignorieren / Ich-Fokus)',
                  'Passiv-Konstruktiv (Knapp & lauwarm)',
                ],
              },
            },
          ],
          example: {
            problem: 'Deine Freundin Amira ruft aufgeregt an: „Ich habe endlich die Zusage für mein Auslandssemester in Lissabon bekommen!“ Du bist eigentlich traurig, dass sie 5 Monate weg ist, und hast selbst gerade Stress. Wie reagierst du nach Shelly Gable klug?',
            steps: [
              'Aktiv-Destruktiv vermeiden: Nicht sofort sagen „Oh nein, das wird sicher total teuer und kompliziert mit deiner Wohnung!“',
              'Passiv-Destruktiv vermeiden: Nicht sofort das Thema auf deinen eigenen Arbeitsstress lenken.',
              'Aktiv-Konstruktiv (ACR) antworten: „Amira, wie fantastisch — ich freue mich riesig für dich! Du hast so hart auf diese Bewerbung hingearbeitet. Wann geht’s los und worauf freust du dich in Lissabon am allermeisten?“',
              'Eigene Gefühle später liebevoll teilen: Erst nachdem sie ihren Moment auskosten durfte, darf auch ein warmes „Ich werde dich echt vermissen — lass uns schon mal einen Besuch planen!“ Platz haben.',
            ],
            answer: 'Erst echtes Mitfreuen + neugierige Rückfragen (ACR), dann warmherzige Verbundenheit — so stärkt ihr die Freundschaft über Distanz.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum macht eine neugierige Rückfrage („Worauf freust du dich am meisten?“) ACR noch wirksamer als ein bloßes „Cool!“?',
              options: [
                'Sie verlängert das positive Erleben (Capitalization) und zeigt Amira, dass ihre Freude dir wirklich wichtig ist',
                'Weil kurze Glückwünsche grundsätzlich beleidigend sind',
              ],
              correct: 0,
              explain: 'Durch offenes Nachfragen erlebt die Person ihren Erfolg noch einmal bewusst und spürt tiefe emotionale Resonanz.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ein Freund erzählt begeistert: „Ich habe heute meinen ersten Halbmarathon unter zwei Stunden geschafft!“ Ordne jede Antwort dem exakten Gable-Typ zu.',
              groups: ['Aktiv-Konstruktiv', 'Passiv-Konstruktiv', 'Aktiv-Destruktiv', 'Passiv-Destruktiv'],
              items: [
                { text: '„Wahnsinn, herzlichen Glückwunsch!! Wie waren die letzten Kilometer — warst du im Ziel komplett geflasht?“', group: 0 },
                { text: '„Schön für dich.“ (blickt weiter aufs Handy)', group: 1 },
                { text: '„Pass bloß auf deine Knie auf, so schnelles Laufen ruiniert doch die Gelenke!“', group: 2 },
                { text: '„Aha. Du, hast du gesehen, was mir heute früh im Stau passiert ist?“', group: 3 },
              ],
              hints: ['Mitfreuen + Fragen = Aktiv-Konstruktiv; knapp = Passiv-Konstruktiv; Warnen/Miesmachen = Aktiv-Destruktiv; Thema wechseln = Passiv-Destruktiv.'],
              explain: 'In Gables Studien korrelierte ausschließlich Aktiv-Konstruktives Reagieren positiv mit Beziehungsqualität und Vertrauen.',
            },
            makeLabelTask(
              'Beschrifte die vier Felder der Reaktions-Matrix nach Shelly Gable!',
              {
                type: 'matrix',
                title: 'Reaktionen auf gute Nachrichten (Gable)',
                x: 'Wirkung (destruktiv → konstruktiv)',
                y: 'Beteiligung (passiv → aktiv)',
                cells: [
                  'Aktiv-Destruktiv (Risiken & Kritik)',
                  'AKTIV-KONSTRUKTIV (Mitfreuen + Fragen)',
                  'Passiv-Destruktiv (Ignorieren / Ich-Fokus)',
                  'Passiv-Konstruktiv (Knapp & lauwarm)',
                ],
              },
              [0, 1, 2, 3],
              ['Oben = aktiv, rechts = konstruktiv — wo sitzt der einzige echte Beziehungs-Booster?'],
              'Oben rechts vereint hohe Beteiligung und Konstruktivität: Aktiv-Konstruktiv!',
            ),
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              sourceTitle: 'Vier Reaktionen in der Familien-Chatgruppe auf Ninas Buch-Vertrag',
              prompt: 'Seziere den Chat! Markiere **Aktiv-Konstruktiv**, **Passiv-Konstruktiv**, **Aktiv-Destruktiv** und **Passiv-Destruktiv**.',
              tags: [
                { id: 'ak', label: 'Aktiv-Konstruktiv', color: '#059669' },
                { id: 'pk', label: 'Passiv-Konstruktiv', color: '#0284c7' },
                { id: 'ad', label: 'Aktiv-Destruktiv', color: '#e11d48' },
                { id: 'pd', label: 'Passiv-Destruktiv', color: '#d97706' },
              ],
              markup:
                'Nina schreibt: „Mein Kinderbuch hat heute einen Verlagsvertrag bekommen!“ — Onkel Paul tippt: [[Na hoffentlich übernimmt der Verlag dich nicht über den Tisch, mit Büchern verdient man doch kaum Geld!|ad|Aktiv-Destruktiv: sucht sofort Risiken und dämpft die Freude]] Bruder Jan antwortet knapp: [[Cool, Glückwunsch.|pk|Passiv-Konstruktiv: freundlich, aber lauwarm ohne echtes Interesse]] Cousine Eva schreibt: [[Übrigens, ich habe mir heute neue Winterreifen montieren lassen — total teuer!|pd|Passiv-Destruktiv: ignoriert Ninas Erfolg und lenkt auf sich um]] Erst ihre beste Freundin Maya meldet sich: [[Oh Nina, wie unglaublich verdient!! Nach all den Abenden am Manuskript! Wie habt ihr es gefeiert und wann erscheint die erste Ausgabe?|ak|Aktiv-Konstruktiv: warme Begeisterung + neugierige Rückfragen]]',
              hints: ['Warnung = Aktiv-Destruktiv; knapper Zweizeiler = Passiv-Konstruktiv; Themenwechsel = Passiv-Destruktiv; Begeisterung + Fragen = Aktiv-Konstruktiv.'],
              explain: 'Gerade im direkten Chat-Vergleich spürt man sofort, warum nur Mayas Antwort echte Verbundenheit schafft.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              prompt: 'Finde den Fehler in dieser Auswertung der Harvard Study of Adult Development.',
              steps: [
                'Die Harvard-Studie begleitet seit 1938 Hunderte Menschen über mehr als acht Jahrzehnte hinweg.',
                'Warme, verlässliche Beziehungen im mittleren Alter sagten Gesundheit und Zufriedenheit im hohen Alter besonders stark voraus.',
                'Die Studie bewies, dass glückliche Paare niemals streiten dürfen und dass man mindestens 50 enge Freunde braucht, um gesund alt zu werden.',
                'Waldinger & Schulz betonen „Social Fitness“: regelmäßige kleine Pflege bestehender Bindungen.',
              ],
              errorIndex: 2,
              fixes: [
                'Weder Streiffreiheit noch 50 Freunde sind nötig: Entscheidend waren emotionale Verlässlichkeit („In der Krise aufeinander zählen können“) und wenige qualitativ tiefe Bindungen!',
                'Die Harvard-Studie lief nur 3 Jahre lang.',
                'Beziehungen hatten in der Studie keinen Zusammenhang mit körperlicher Gesundheit.',
              ],
              correctFix: 0,
              hints: ['Welche Aussage stellt ein unrealistisches Perfektions- und Massen-Ideal auf?'],
              explain: 'Selbst glückliche Paare in der Harvard-Studie stritten gelegentlich — entscheidend war das tiefe Grundvertrauen.',
            },
            {
              type: 'scenario',
              prompt: 'Social-Fitness-Praxis: Deine enge Freundin Lea ruft begeistert an, weil sie nach langer Suche eine wichtige Auszeichnung gewonnen hat — und später sendet sie ein kleines Alltags-Signal. Reagiere souverän!',
              start: 'r1',
              meters: [
                { id: 'naehe', label: 'Verbundenheit', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'freude', label: 'Geteilte Freude (Capitalization)', init: 45, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'r1',
                  text: 'Lea sprudelt am Telefon los: „Du glaubst es nicht — unser Team hat gerade den Innovationspreis der Stadt gewonnen! Ich zittere noch vor Freude!“ Du sitzt gerade leicht gestresst vor deinen E-Mails.',
                  choices: [
                    {
                      text: 'Ich klappe den Laptop kurz zu und antworte aktiv-konstruktiv: „Lea, wie genial!! Das habt ihr euch so verdient! Erzähl sofort — wie war der Moment bei der Verkündung und wer war alles dabei?“',
                      next: 'r2_warm',
                      score: 2,
                      feedback: 'Perfektes ACR + Turning Toward! Lea strahlt durchs Telefon und genießt ihren Erfolg doppelt.',
                      effects: { naehe: 30, freude: 35 },
                    },
                    {
                      text: 'Ich tippe nebenbei Mails weiter und sage: „Ja, nett. Pass bloß auf, dass du jetzt nicht noch mehr unbezahlte Arbeit aufgebrummt bekommst.“',
                      next: 'r2_cool',
                      score: 0,
                      feedback: 'Mix aus Abwendung und Aktiv-Destruktiv — Leas Begeisterung fällt spürbar in sich zusammen.',
                      effects: { naehe: -20, freude: -25 },
                    },
                  ],
                },
                {
                  id: 'r2_warm',
                  text: 'Drei Wochen später seid ihr nach der Arbeit auf einen Kaffee verabredet. Lea schaut aus dem Fenster und sagt leise: „Schau mal, wie schön das Abendlicht heute über den Dächern liegt“ (ein kleines Bid for Connection). Dein Handy vibriert gleichzeitig.',
                  choices: [
                    {
                      text: 'Ich lasse das Handy umgedreht auf dem Tisch, schaue mit ihr hinaus und nehme das Signal auf: „Wirklich schön — tut gut, nach der vollen Woche einfach mal kurz hier zu sitzen.“',
                      next: 'end_deep',
                      score: 2,
                      feedback: 'Wunderbares Turning Toward & Savoring! Genau diese scheinbar kleinen Momente bauen über Jahre unerschütterliches Vertrauen.',
                      effects: { naehe: 20, freude: 20 },
                    },
                    {
                      text: 'Ich schaue schnell auf die Push-Nachricht und sage zerstreut „Mhm“.',
                      next: 'end_ok',
                      score: 1,
                      feedback: 'Schade — ein kleines Zuwendungs-Angebot wurde überhört, auch wenn euer Grundverhältnis stark bleibt.',
                      effects: { naehe: -10, freude: -5 },
                    },
                  ],
                },
                {
                  id: 'r2_cool',
                  text: 'Lea wird merklich stiller: „Na ja, ich wollte dich auch nicht stören …“ Wie rettest du eure Verbindung jetzt noch ehrlich?',
                  choices: [
                    {
                      text: '„Warte Lea — mein Kommentar war gerade voll daneben, ich war halb in meinen Mails. Laptop ist jetzt zu! Ich freue mich wirklich riesig für dich — erzähl mir bitte alles von der Verleihung!“',
                      next: 'end_ok',
                      score: 2,
                      feedback: 'Starke Reparatur! Ehrliches Innehalten und nachträgliches ACR holen die Wärme sofort zurück.',
                      effects: { naehe: 30, freude: 30 },
                    },
                    {
                      text: '„Kein Problem, meld dich einfach mal wieder, wenn es bei mir ruhiger ist.“',
                      next: 'end_dist',
                      score: 0,
                      feedback: 'Social Fitness vernachlässigt — ohne Pflege kühlen selbst gute Freundschaften langsam ab.',
                      effects: { naehe: -20, freude: -15 },
                    },
                  ],
                },
                {
                  id: 'end_deep',
                  text: 'Beziehungs-Meisterschaft! Mit ACR, ehrlicher Präsenz und Social Fitness nährst du den stärksten Glücksfaktor des Lebens.',
                  choices: [],
                },
                {
                  id: 'end_ok',
                  text: 'Gut gelöst! Du hast erlebt, wie stark kleine Momente der Zuwendung über Nähe oder Distanz entscheiden.',
                  choices: [],
                },
                {
                  id: 'end_dist',
                  text: 'Die Verbindung ist abgekühlt — starte das Szenario erneut und nutze Active Constructive Responding und Turning Toward!',
                  choices: [],
                },
              ],
              hints: ['1) Laptop zu + begeistertes Mitfreuen & Nachfragen (ACR), 2) Auf kleine Bids for Connection aufmerksam eingehen!'],
              explain: 'Gute Beziehungen wachsen vor allem in den alltäglichen Minuten: durch ACR bei guten Nachrichten und echte Präsenz bei kleinen Signalen.',
            },
          ],
        }),
      },
      {
        id: 'sppo-l12',
        title: 'Dankbarkeit, Achtsamkeit & Sinn — dein Wohlbefindens-System',
        goal: 'Hedonie und Eudaimonie (inkl. Ikigai-Reflexion) ausbalancieren, Dankbarkeit und Achtsamkeit ohne Kitsch dosieren und nach Person-Activity Fit dein persönliches Wohlbefindens-System bauen.',
        set: makeSet('sppo-l12-set', now, {
          kind: 'general',
          topic: 'Eudaimonie, Dankbarkeit, Achtsamkeit & Person-Activity Fit',
          intro: 'Im großen Finale fügst du alle 4 Stufen zusammen: Warum Sinn (Eudaimonie), konkret dosierte Dankbarkeit und unaufgeregte Achtsamkeit erst dann wirken, wenn sie wirklich zu DIR passen.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Finale: Dein evidenzbasiertes Wohlbefindens-System',
            role: 'Lebens-Architekt:in',
            setting: 'Du führst dich durch eine echte turbulente Woche mit Stress, Kritik, einem Erfolg einer Freundin und Sinn-Zweifeln — mit allen Werkzeugen des gesamten Kurses.',
            goal: 'Verbinde Eudaimonie, dosierte Dankbarkeit, Achtsamkeit und Person-Activity Fit zu einem nachhaltigen Alltagssystem.',
          },
          glossary: [
            { term: 'Hedonie vs. Eudaimonie', def: 'Seit Aristoteles (modern u. a. Carol Ryff, Ryan & Deci): Hedonie = Genuss & Schmerzvermeidung; Eudaimonie = stimmiges, sinnvolles Leben im Einklang mit Werten & Potenzialen.', example: 'Ein gutes Essen ist Hedonie; ein sinnvolles Ehrenamt oder reife Freundschaft ist Eudaimonie.' },
            { term: 'Ikigai', def: 'Japanischer Begriff für alltäglichen Lebenssinn („wofür es sich lohnt morgens aufzustehen“) — im Westen oft als 4-Felder-Kompass aus Freude, Können, Welt-Bedarf und Tragfähigkeit reflektiert.', example: 'Nicht erst beim „großen Traumjob“, sondern oft in kleinen täglichen Beiträgen spürbar.' },
            { term: 'Three Good Things', def: 'Evidenzbasierte Dankbarkeits-Übung (Seligman et al., 2005): Drei konkrete positive Momente notieren UND kurz festhalten, **warum** sie passiert sind.', example: '„Das gute Gespräch mit Sam — weil ich mein Handy weggelegt und nachgefragt habe.“' },
            { term: 'Person-Activity Fit', def: 'Prinzip von Sonja Lyubomirsky: Wohlbefindens-Übungen wirken nur dann nachhaltig, wenn sie zu Persönlichkeit, Werten, Stärken und Lebenslage der Person passen.', example: 'Wer Tagebuchschreiben hasst, pflegt Dankbarkeit besser über kurze Dankes-Nachrichten an echte Menschen.' },
          ],
          bites: [
            {
              title: 'Hedonie, Eudaimonie & ein ehrlicher Blick auf Ikigai',
              text: 'Schon Aristoteles unterschied zwei Gesichter des guten Lebens, die heute von **Carol Ryff** sowie **Ryan & Deci** intensiv erforscht werden: **Hedonie** (angenehme Gefühle, Genuss, Entspannung) und **Eudaimonie** (ein stimmiges Leben im Einklang mit eigenen Werten, Wachstum und Beitrag für andere). Beides ergänzt sich — doch Studien zeigen, dass **Eudaimonie** deutlich robuster durch schwere Zeiten trägt und sogar mit günstigeren Entzündungs- und Stressmarkern zusammenhängt! Als praktischer Sinn-Kompass hilft auch der japanische Begriff **Ikigai** („wofür es sich lohnt, morgens aufzustehen“). Historisch ehrlich eingeordnet: Das bekannte westliche 4-Kreise-Diagramm (was du liebst / kannst / die Welt braucht / wofür man dich bezahlt) ist eine moderne Karriere-Adaption — im ursprünglichen japanischen Verständnis liegt Ikigai oft in kleinen, alltäglichen Sinn-Inseln (Familie, Handwerk, Natur, Gemeinschaft), nicht erst im perfekten Traumjob.',
              analogy: 'Hedonie ist wie das gemütliche Aufwärmen am Kamin; Eudaimonie ist der innere Kompass, der dir auch bei Gegenwind zeigt, warum dein Weg sich lohnt.',
              takeaway: 'Suche Sinn nicht erst in einem perfekten fernen Lebensziel — verankere Eudaimonie und Ikigai schon heute in kleinen, wertvollen Beiträgen!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Worin liegt der zentrale Unterschied zwischen **Hedonie** und **Eudaimonie**?',
                options: [
                  'Hedonie fokussiert Genuss und angenehme Gefühle im Moment; Eudaimonie fokussiert Werte-Stimmigkeit, Wachstum und sinnvollen Beitrag',
                  'Eudaimonie verbietet jede Form von Freude oder Genuss',
                  'Hedonie ist nur etwas für ältere Menschen, Eudaimonie nur für Kinder',
                ],
                correct: 0,
                why: 'Beide gehören zum guten Leben — Hedonie schenkt Genuss, Eudaimonie schenkt Tiefe und Stabilität über Krisen hinweg.',
              },
            },
            {
              title: 'Dankbarkeit & Achtsamkeit — evidenzbasiert statt kitschig',
              text: 'Zwei der bestuntersuchten Mikro-Interventionen der Positiven Psychologie werden im Internet oft völlig falsch angewendet: (1) **Dankbarkeit** (**Emmons & McCullough, 2003**; Seligmans ***Three Good Things***): Ihre Kraft liegt in **Spezifität und Ursache** („Wofür genau bin ich dankbar — und was hat dazu beigetragen?“). **Sonja Lyubomirsky et al. (2005)** fanden heraus, dass **1–2× pro Woche tief und konkret** oft stärker wirkt als ein lustloses tägliches Pflicht-Abhaken, das schnell in Gewöhnung umschlägt! (2) **Achtsamkeit / MBSR** (**Jon Kabat-Zinn**): Achtsamkeit bedeutet **nicht**, den Kopf „gedankenleer“ zu pressen — sondern freundlich zu bemerken, wenn Gedanken abschweifen, und die Aufmerksamkeit ohne Bewertung zurück in den Moment (z. B. Atem, Körper, Gespräch) zu holen. Meta-Analysen zeigen zuverlässige Effekte gegen Stress und Grübeln (*Rumination*).',
              contrast: {
                myth: '„Bei Achtsamkeit darf ich keinen einzigen Gedanken haben, und Dankbarkeit muss ich jeden Tag starr abhaken!“',
                reality: 'Gedanken zu bemerken und freundlich zurückzukehren **ist** das Achtsamkeits-Training! Und Dankbarkeit wirkt am stärksten konkret, tief und ohne mechanischen Zwang.',
                why: 'Wer Übungen als starre Pflicht abarbeitet, löst selbst bei guten Interventionen hedonische Adaptation und Widerwillen aus.',
              },
              takeaway: 'Qualität schlägt Pflicht-Masse: Lieber 2× pro Woche tief und konkret dankbar sein und 5 Minuten echt präsent atmen als 10 starre Routinen abhaken!',
              check: {
                type: 'tf',
                statement: 'In der Studie von Sonja Lyubomirsky et al. (2005) wirkte 1× wöchentliches bewusstes Dankbarkeits-Aufschreiben oft nachhaltiger als mechanisches, überhäufiges Abhaken.',
                answer: true,
                why: 'Genau! Überdosierung führt zu Routine-Gewöhnung — die richtige Dosis hält Dankbarkeit frisch und wirksam.',
              },
            },
            {
              title: 'Person-Activity Fit: Dein eigenes Wohlbefindens-System bauen',
              text: 'Die wichtigste Abschluss-Erkenntnis der Positiven Psychologie stammt von **Sonja Lyubomirsky**: Es gibt kein universelles „Glücks-Rezept“ für alle Menschen! Entscheidend ist der **Person-Activity Fit** — die Passung zwischen der evidenzbasierten Übung und dir (deinen VIA-Signaturstärken, Vorlieben und deinem Alltag). Wer Schreiben liebt, blüht mit *Three Good Things* auf; wer ungern Tagebuch führt, ruft lieber sonntags eine Vertrauensperson an (R + Dankes-Ausdruck) oder kombiniert Bewegung mit Achtsamkeit. Ein starkes persönliches System bleibt **schlank** (2–3 verankerte Kernroutinen über WOOP), deckt mehrere PERMA-Säulen ab und darf sich in verschiedenen Lebensphasen flexibel mitentwickeln.',
              analogy: 'Wie bei einem Trainingsplan: Der weltbeste Marathon-Plan nützt nichts, wenn du Schwimmen liebst — nachhaltig wirkt das, was du wirklich gern und stimmig lebst!',
              takeaway: 'Wähle 2–3 evidenzbasierte Bausteine mit hohem Person-Activity Fit, verankere sie mit Wenn-Dann-Plänen und passe sie regelmäßig an.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was bedeutet **Person-Activity Fit** nach Sonja Lyubomirsky für deinen Alltag nach diesem Kurs?',
                options: [
                  'Du musst ab morgen alle 12 Übungen aus dem Kurs gleichzeitig jeden Tag durchführen',
                  'Du wählst die 2–3 wissenschaftlich belegten Werkzeuge aus, die am besten zu deinen Stärken, Werten und deinem Alltag passen',
                  'Du solltest nur Dinge tun, die dir überhaupt keinen Spaß machen',
                ],
                correct: 1,
                why: 'Passung und Machbarkeit entscheiden über langfristiges Dranbleiben — nicht eine überladene 12-Punkte-Liste!',
              },
            },
          ],
          figures: [
            {
              caption: 'Hedonie und Eudaimonie im Vergleich: beide bereichern das Leben, aber Eudaimonie trägt durch Stürme.',
              diagram: {
                type: 'compare',
                title: 'Hedonie vs. Eudaimonie',
                columns: [
                  {
                    title: 'Hedonie (Genuss & Wohlgefühl)',
                    items: ['Angenehme Gefühle im Moment', 'Entspannung, Musik, gutes Essen', 'Wichtig für Regeneration (P)', 'Allein anfällig für Adaptation'],
                  },
                  {
                    title: 'Eudaimonie (Sinn & Stimmigkeit)',
                    items: ['Handeln nach eigenen Werten', 'Wachstum, Flow & Charakterstärken', 'Beitrag für andere (M & R)', 'Trägt auch durch schwierige Phasen'],
                  },
                ],
              },
            },
            {
              caption: 'Dein komplettes Wohlbefindens-System vereint alle vier Kursstufen im persönlichen Person-Activity Fit.',
              diagram: {
                type: 'concept',
                title: 'Dein Wohlbefindens-System (4 Stufen)',
                center: 'Person-Activity Fit',
                branches: [
                  'PERMA & Anti-Adaptation',
                  'Flow, VIA-Stärken & SDT',
                  'Resilienz, Growth & Selbstmitgefühl',
                  'WOOP, ACR-Beziehungen & Sinn',
                ],
                highlight: 'WOOP, ACR-Beziehungen & Sinn',
              },
            },
          ],
          example: {
            problem: 'Miriam hat unseren Kurs abgeschlossen und ist begeistert — aber sie hasst Tagebuchschreiben, liebt Bewegung, hat die Signaturstärke „Freundlichkeit“ und kämpft bei Fehlern oft mit hartem Selbstkritiker. Wie sieht ein realistisches System mit hohem **Person-Activity Fit** für sie aus?',
            steps: [
              'Passende Dankbarkeits-Form wählen: Statt Tagebuch schickt sie jeden Sonntag nach dem Frühstück einer Person eine kurze, konkrete Dankes-Nachricht (Dankbarkeit + Social Fitness + Stärke Freundlichkeit!).',
              'Bewegungs-Achtsamkeit statt starrem Sitzen: Zweimal pro Woche 20 Minuten zügiges Gehen ohne Podcast als präsente Achtsamkeits- & Savoring-Pause.',
              'Wenn-Dann-Anker gegen den Selbstkritiker: „Wenn ich nach einem Fehler merke, dass ich mich beschimpfe, dann atme ich einmal tief aus und spreche mit mir wie mit meiner besten Freundin (Neff).“',
              'Monatlicher 10-Minuten-PERMA-Check: Prüfen, welche Säule gerade Aufmerksamkeit braucht — flexibel statt perfektionistisch.',
            ],
            answer: 'Drei schlanke, passgenaue Gewohnheiten vereinen Dankbarkeit, Beziehungen, Achtsamkeit und Selbstmitgefühl — ohne ein einziges Pflicht-Tagebuch.',
            whatIf: {
              question: 'Was würde passieren, wenn Miriam sich stattdessen zwingt, jeden Morgen 30 Minuten Tagebuch zu schreiben, obwohl sie es hasst?',
              answer: 'Niedriger Person-Activity Fit erzeugt Widerstand und Schuldgefühle — nach zwei Wochen bricht sie ab und hält fälschlich die gesamte Methode für wirkungslos.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Aussage sauber ein: Hedonie, Eudaimonie, Evidenzbasierte Achtsamkeit oder Achtsamkeits-Mythos?',
              groups: ['Hedonie', 'Eudaimonie', 'Evidenzbasierte Achtsamkeit', 'Achtsamkeits-Mythos'],
              items: [
                { text: 'Bemerken, dass die Gedanken abgeschweift sind, und sie ohne Selbstkritik ruhig zum Atem zurückführen.', group: 2 },
                { text: 'Eine anspruchsvolle Mentoring-Aufgabe übernehmen, weil sie den eigenen Werten entspricht und anderen hilft.', group: 1 },
                { text: 'Bei einer Meditation keinen einzigen Gedanken haben dürfen — sonst war die Übung ein Misserfolg.', group: 3 },
                { text: 'Nach einer vollen Woche ein warmes Bad, Lieblingsschokolade und entspannte Musik genießen.', group: 0 },
              ],
              hints: ['Genuss im Moment = Hedonie; Werte & Beitrag = Eudaimonie; freundliches Bemerken = echte Achtsamkeit; Gedanken-Verbot = Mythos.'],
              explain: 'Wer die Begriffe sauber trennt, vermeidet Frust beim Meditieren und verbindet Genuss klug mit Sinn.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde den Konstruktionsfehler in diesem persönlichen „Glücksprogramm“.',
              steps: [
                'Patrick möchte die Erkenntnisse aus der Positiven Psychologie in seinen Alltag übertragen.',
                'Er macht einen ehrlichen PERMA-Check und erkennt, dass vor allem Beziehungen (R) und Erholung (P) zuletzt zu kurz kamen.',
                'Motiviert lädt er sich 10 Apps herunter und zwingt sich ab Montag zu täglich 60 Minuten Pflicht-Tagebuch, 45 Minuten stiller Meditation, Kaltduschen und 5 Dankbarkeits-Listen — obwohl er Tagebuchschreiben eigentlich verabscheut.',
                'Nach 9 Tagen bricht er erschöpft alles ab und denkt: „Positive Psychologie funktioniert bei mir wohl nicht.“',
              ],
              errorIndex: 2,
              fixes: [
                'Massiver Verstoß gegen Person-Activity Fit und Dosis-Prinzip: Statt 10 verhasster Pflicht-Rituale genügen 2–3 passgenaue, über WOOP verankerte Gewohnheiten (z. B. wöchentliche Freundschafts-Pflege + kurze Savoring-Pause)!',
                'Ein PERMA-Check ist vor der Planung grundsätzlich schädlich.',
                'Man braucht mindestens 15 tägliche Übungen, um überhaupt einen Effekt zu spüren.',
              ],
              correctFix: 0,
              hints: ['Warum scheitert Patricks Plan trotz guter Absicht schon nach 9 Tagen?'],
              explain: 'Nachhaltiges Wohlbefinden entsteht durch wenige, stimmige Routinen (Person-Activity Fit), nicht durch Selbstoptimierungs-Stress.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die drei Schlüsselkonzepte aus der Abschluss-Lektion.',
              text: 'Ein sinnvolles Leben im Einklang mit eigenen Werten und Potenzialen nennt man {{1}}. Bei der Übung {{2}} notiert man drei konkrete positive Ereignisse inklusive ihrer Ursache. Dass Übungen zu Charakter und Alltag der jeweiligen Person passen müssen, nennt Sonja Lyubomirsky {{3}}.',
              gaps: [['Eudaimonie'], ['Three Good Things', 'Drei gute Dinge'], ['Person-Activity Fit']],
              distractors: ['Junk Flow', 'Korrumpierungseffekt'],
              hints: ['Aristotelischer Gegenbegriff zu Hedonie + Seligmans Dankbarkeits-Übung + Lyubomirskys Passungs-Prinzip.'],
              explain: 'Eudaimonie, spezifische Dankbarkeit und Person-Activity Fit krönen ein alltagstaugliches Wohlbefindens-System.',
            },
            {
              type: 'connect',
              prompt: 'Gesamt-Überblick: Verbinde jede Alltags-Herausforderung mit dem jeweils wirksamsten evidenzbasierten Werkzeug aus allen 4 Kursstufen!',
              nodes: [
                { id: 'h1', label: 'Innerer Kritiker nach Fehler', role: 'Situation' },
                { id: 'h2', label: 'Vorsatz scheitert jeden Abend', role: 'Situation' },
                { id: 'h3', label: 'Freundin teilt tollen Erfolg', role: 'Situation' },
                { id: 'h4', label: 'Job langweilt oder überfordert', role: 'Situation' },
                { id: 'h5', label: 'Impuls für Status-Luxuskauf', role: 'Situation' },
                { id: 't1', label: 'Selbstmitgefühl (Neff) + Growth', role: 'Werkzeug' },
                { id: 't2', label: 'WOOP + Wenn-Dann + Reibung', role: 'Werkzeug' },
                { id: 't3', label: 'Active Constructive Responding', role: 'Werkzeug' },
                { id: 't4', label: 'Flow-Kalibrierung + VIA-Stärken', role: 'Werkzeug' },
                { id: 't5', label: 'Anti-Adaptation (Erlebnis/Zeit)', role: 'Werkzeug' },
              ],
              edgeKinds: [{ id: 'passt', label: 'löst am besten', tone: 'primary' }],
              expected: [
                { from: 'h1', to: 't1', kind: 'passt' },
                { from: 'h2', to: 't2', kind: 'passt' },
                { from: 'h3', to: 't3', kind: 'passt' },
                { from: 'h4', to: 't4', kind: 'passt' },
                { from: 'h5', to: 't5', kind: 'passt' },
              ],
              hints: ['Denke an jede der 4 Stufen: Selbstmitgefühl (St. 3), WOOP (St. 4), ACR (St. 4), Flow/VIA (St. 2), Adaptation (St. 1)!'],
              explain: 'Du verfügst jetzt über einen präzisen, wissenschaftlich geprüften Werkzeugkoffer für die wichtigsten Situationen des Alltags.',
            },
            {
              type: 'scenario',
              prompt: 'GROSSES FINALE: Eine echte turbulente Woche! Steuere dich souverän durch Rückschlag, Erfolgs-Anruf einer Freundin und Abend-Erschöpfung — mit deinem kompletten Wohlbefindens-System aus allen 4 Stufen.',
              start: 'w1',
              meters: [
                { id: 'perma', label: 'PERMA-Balance', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'resilienz', label: 'Resilienz & Klarheit', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'beziehung', label: 'Beziehungs-Qualität', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'w1',
                  text: 'Dienstagmorgen: Dein sorgfältig vorbereiteter Projekt-Antrag wird mit klarer Kritik zurückgewiesen. Dein Kopf dröhnt: „Ich bin einfach nicht gut genug — alles umsonst!“ Gleichzeitig rät ein Kollege flappsig: „Ach, denk einfach positiv!“ Wie reagierst du?',
                  choices: [
                    {
                      text: 'Emotionale Agilität + Selbstmitgefühl + Growth Mindset: Ich erkenne meine Enttäuschung an (keine toxische Positivität), stoppe das „alles“-Etikett mit Neffs 3 Schritten und lese die Kritik als präzise Strategie-Daten für den zweiten Wurf.',
                      next: 'w2_strong',
                      score: 2,
                      feedback: 'Grandioser Auftakt! Du verbindest Emotionale Agilität (St. 1), Selbstmitgefühl und Growth Mindset (St. 3) wie ein Profi.',
                      effects: { perma: 15, resilienz: 25, beziehung: 5 },
                    },
                    {
                      text: 'Ich lächle die Enttäuschung zwanghaft weg, schimpfe innerlich stundenlang auf mich und lege den Antrag frustriert für immer in die Schublade.',
                      next: 'w2_shaky',
                      score: 0,
                      feedback: 'Toxische Positivität nach außen + harter Selbstkritiker nach innen blockieren dein Lernen und zehren an deiner Energie.',
                      effects: { perma: -15, resilienz: -20, beziehung: -5 },
                    },
                  ],
                },
                {
                  id: 'w2_strong',
                  text: 'Donnerstagabend: Deine Überarbeitung kommt dank gezielter Flow-Blöcke gut voran! Plötzlich ruft dein enger Freund Tariq begeistert an: „Ich habe den Platz für mein Traum-Stipendium bekommen!!“ Du bist selbst müde — wie antwortest du?',
                  choices: [
                    {
                      text: 'Active Constructive Responding: Ich lege alles weg, freue mich ehrlich mit („Tariq, wie unfassbar stark!!“), frage neugierig nach Details und schlage direkt ein gemeinsames Feier-Abendessen vor (Erlebnis + R!).',
                      next: 'w3_close',
                      score: 2,
                      feedback: '10/10 für Social Fitness & Capitalization! Du teilst seine Freude echt — und tankst dabei selbst neue Energie.',
                      effects: { perma: 20, resilienz: 10, beziehung: 30 },
                    },
                    {
                      text: '„Glückwunsch, aber pass auf, die Prüfungen dort sollen extrem hart sein — übrigens war meine Woche echt anstrengend.“',
                      next: 'w3_mid',
                      score: 0,
                      feedback: 'Aktiv-Destruktiv + Themenwechsel dämpfen Tariqs Moment und kosten Verbindung.',
                      effects: { perma: -5, resilienz: 0, beziehung: -20 },
                    },
                  ],
                },
                {
                  id: 'w2_shaky',
                  text: 'Donnerstagabend fühlst du dich ausgelaugt und sinnlos. Dein Handy lockt mit 3 Stunden Online-Shopping (Status-Trost) und Kurzvideos. Wie drehst du die Woche noch herum?',
                  choices: [
                    {
                      text: 'WOOP + Person-Activity Fit: Ich stoppe den Konsum-Reflex, mache 15 Min. achtsamen Spaziergang ohne Handy, rufe einen vertrauten Freund an (Netzwerkorientierung) und notiere morgen früh genau EIN kleines Flow-Teilziel für den Antrag.',
                      next: 'w3_mid',
                      score: 2,
                      feedback: 'Beeindruckender Turnaround! Du entkommst Junk Flow und Konsum-Adaptation und aktivierst echte Schutzfaktoren.',
                      effects: { perma: 25, resilienz: 30, beziehung: 20 },
                    },
                    {
                      text: 'Ich bestelle mir zwei teure Gadgets als „Belohnung“ und scrolle bis 1 Uhr nachts durch Feeds.',
                      next: 'end_retry',
                      score: 0,
                      feedback: 'Hedonische Tretmühle + Junk Flow + Schlafmangel — am Freitagmorgen fühlst du dich noch leerer.',
                      effects: { perma: -15, resilienz: -15, beziehung: -10 },
                    },
                  ],
                },
                {
                  id: 'w3_close',
                  text: 'Sonntagmorgen: Du blickst auf die Woche zurück und möchtest dein Wohlbefindens-System langfristig im Alltag verankern — ohne Perfektionismus. Was wählst du?',
                  choices: [
                    {
                      text: 'Ich wähle 2–3 stimmige Kernroutinen (Person-Activity Fit): 2×/Woche konkrete „Three Good Things“ mit Ursache, 1 fester Social-Fitness-Termin und 1 Wenn-Dann-Plan für geschützte Flow-Blöcke.',
                      next: 'end_grand',
                      score: 2,
                      feedback: 'Meisterhaft! Schlank, evidenzbasiert, eudaimonisch und dauerhaft alltagstauglich!',
                      effects: { perma: 20, resilienz: 20, beziehung: 15 },
                    },
                    {
                      text: 'Ich erstelle eine starre 14-Punkte-Pflicht-Checkliste und nehme mir vor, 21 Tage lang keinen einzigen Fehler zu machen.',
                      next: 'end_good',
                      score: 1,
                      feedback: 'Gute Woche, aber ein überladener 21-Tage-Perfektionsplan verletzt Person-Activity Fit und Lallys 66-Tage-Realität.',
                      effects: { perma: -5, resilienz: -5, beziehung: 0 },
                    },
                  ],
                },
                {
                  id: 'w3_mid',
                  text: 'Sonntagmorgen: Die Woche war durchwachsen, aber du bist wieder handlungsfähig. Wie schließt du sie eudaimonisch und gestärkt ab?',
                  choices: [
                    {
                      text: 'Ich notiere drei konkrete gute Dinge dieser Woche inklusive ihrer Ursache, schreibe einer Vertrauensperson eine ehrliche Dankes-Nachricht und plane für Montag einen klaren WOOP-Flow-Start.',
                      next: 'end_good',
                      score: 2,
                      feedback: 'Stark abgeschlossen! Dankbarkeit, Beziehungspflege und WOOP geben dir ruhigen Rückenwind für die neue Woche.',
                      effects: { perma: 20, resilienz: 15, beziehung: 20 },
                    },
                    {
                      text: 'Ich grüble den ganzen Sonntag über Dienstag nach und nehme mir nichts Konkretes für Montag vor.',
                      next: 'end_retry',
                      score: 0,
                      feedback: 'Passives Grübeln ohne Handlungsplan verlängert den Stress in die neue Woche.',
                      effects: { perma: -10, resilienz: -15, beziehung: 0 },
                    },
                  ],
                },
                {
                  id: 'end_grand',
                  text: 'GRANDIOSES FINALE! Du hast alle vier Stufen — PERMA & Emotionale Agilität, Flow & Stärken, Resilienz & Selbstmitgefühl sowie WOOP, ACR & Eudaimonie — souverän in echtes Handeln übersetzt!',
                  choices: [],
                },
                {
                  id: 'end_good',
                  text: 'Starke Gesamtleistung! Du hast bewiesen, dass du nach Gegenwind ruhig umsteuern und evidenzbasierte Werkzeuge klug kombinieren kannst.',
                  choices: [],
                },
                {
                  id: 'end_retry',
                  text: 'Eine lehrreiche Probe-Woche! Starte das Finale noch einmal und verbinde Selbstmitgefühl, ACR, WOOP und Person-Activity Fit.',
                  choices: [],
                },
              ],
              hints: ['1) Emotionale Agilität + Selbstmitgefühl + Growth Mindset, 2) Active Constructive Responding bei Erfolgen, 3) Schlankes System mit Person-Activity Fit!'],
              explain: 'Positive Psychologie zeigt ihre volle Kraft genau dann, wenn der Alltag unperfekt ist: in der klugen Verbindung aus Mitgefühl, Beziehung, Fokus und realistischer Umsetzung.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sppo-st4-test', now, {
      kind: 'general',
      topic: 'Stufentest: Gewohnheiten, Beziehungen, Dankbarkeit & Sinn',
      intro: 'Abschluss-Prüfung für WOOP, Wenn-Dann-Pläne, Harvard-Beziehungsstudie, Active Constructive Responding, Eudaimonie und Person-Activity Fit!',
      labs: [],
      tasks: [
        {
          type: 'order',
          prompt: 'Bringe die 4 Schritte der WOOP-Methode nach Gabriele Oettingen in die richtige Reihenfolge.',
          items: [
            'Wish (konkreter Wunsch)',
            'Outcome (bestes vorstellbares Ergebnis)',
            'Obstacle (eigenes inneres Hindernis)',
            'Plan (konkreter Wenn-Dann-Plan)',
          ],
          hints: ['Die vier Anfangsbuchstaben W-O-O-P ergeben die exakte Abfolge!'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Aussage dem exakten psychologischen Prinzip aus Stufe 4 zu.',
          groups: ['Active Constructive Responding', 'Reibungsdesign', 'Eudaimonie', 'Person-Activity Fit'],
          items: [
            { text: '„Wie großartig, ich freue mich riesig für dich! Erzähl mir alles — wie hast du davon erfahren?“', group: 0 },
            { text: 'Wer Tagebuchschreiben nicht mag, übt Dankbarkeit stattdessen über kurze sonntägliche Dankes-Anrufe.', group: 3 },
            { text: 'Das Smartphone abends im Flur laden, damit das Buch am Bett leichter greifbar ist.', group: 1 },
            { text: 'Ein Projekt verfolgen, weil es mit den eigenen Werten übereinstimmt und anderen echten Nutzen bringt.', group: 2 },
          ],
          hints: ['Mitfreuen + Fragen = ACR; Umgebung anpassen = Reibung; Werte & Sinn = Eudaimonie; Übung an Person anpassen = Fit.'],
        },
        {
          type: 'spotError',
          prompt: 'Entlarve den Fehler in dieser Zusammenfassung zu Gewohnheiten und Dankbarkeit.',
          steps: [
            'Reines positives Fantasieren ohne Hindernis-Check senkt laut Gabriele Oettingen oft die Handlungsenergie.',
            'Wenn-Dann-Pläne (Peter Gollwitzer) verknüpfen einen festen Auslöser mit einer vorab gewählten Handlung.',
            'Laut Phillippa Lally et al. (2010) ist jede neue Gewohnheit exakt nach 21 Tagen automatisch — und wer nur einen einzigen Tag auslässt, muss komplett von vorn anfangen.',
            'Bei der Dankbarkeitsübung „Three Good Things“ verstärkt das Notieren der konkreten Ursache die Wirkung.',
          ],
          errorIndex: 2,
          fixes: [
            'Lally et al. (2010) fanden einen Durchschnitt von 66 Tagen (Spanne 18–254 Tage), und ein einzelner verpasster Tag zerstört die Gewohnheitsbildung nicht!',
            'Peter Gollwitzer lehnt Wenn-Dann-Pläne vollständig ab.',
            'Gabriele Oettingen empfiehlt, Hindernisse stets komplett zu ignorieren.',
          ],
          correctFix: 0,
          hints: ['Welche Zeile verbreitet den widerlegten 21-Tage-Mythos und das Alles-oder-Nichts-Denken?'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die zwei zentralen Fachbegriffe zu Beziehungen und Sinn.',
          text: 'Laut Shelly Gable ist {{1}} (begeistertes Mitfreuen plus interessierte Fragen) die einzige Reaktionsart auf gute Nachrichten, die Beziehungen stärkt. Im Gegensatz zur kurzfristigen Hedonie beschreibt {{2}} ein stimmiges, werte- und sinnorientiertes Leben.',
          gaps: [['Active Constructive Responding', 'ACR', 'Aktiv-Konstruktives Reagieren'], ['Eudaimonie']],
          distractors: ['Impact Bias', 'Overjustification'],
          hints: ['Gables 3-Wort-Begriff (oder Kürzel ACR) + Aristoteles’ Gegenbegriff zur Hedonie.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Befunde aus Stufe 4 sind wissenschaftlich gut belegt?',
          options: [
            'Die Harvard Study of Adult Development zeigt über 85 Jahre, dass warme, verlässliche Beziehungen der stärkste Schutzfaktor für Gesundheit und Lebensglück sind.',
            'Chronische Einsamkeit stellt einen erheblichen gesundheitlichen Risikofaktor dar (Holt-Lunstad).',
            'Konkrete, gut dosierte Dankbarkeit (z. B. 1–2× pro Woche tief) vermeidet Gewöhnung besser als lustloses mechanisches Abhaken.',
            'Bei evidenzbasierter Achtsamkeit (MBSR) muss der Geist komplett frei von jedem Gedanken sein.',
          ],
          correct: [0, 1, 2],
          hints: ['Achtsamkeit heißt freundliches Bemerken und Zurückkehren — niemals Gedanken-Verbot!'],
        },
      ],
    }),
    project: {
      title: 'Abschluss-Projekt: Dein persönliches evidenzbasiertes Wohlbefindens-System',
      brief: 'Entwirf dein schlankes, alltagstaugliches 1-Seiten-Playbook für dauerhaftes Wohlbefinden, Resilienz und starke Beziehungen — maßgeschneidert nach Person-Activity Fit.',
      steps: [
        'Sinn & PERMA-Anker: Formuliere in 2–3 Sätzen deinen persönlichen eudaimonischen Kompass (Werte & Beitrag) und benenne die 2 PERMA-Säulen, denen du diesen Monat besonders Raum gibst.',
        'WOOP- & Reibungs-Routine: Wähle GENAU EINE Wunsch-Gewohnheit für Wohlbefinden (z. B. Flow-Block, Bewegung, Achtsamkeit oder Dankbarkeit) und schreibe den vollständigen WOOP (Wish, Outcome, inneres Obstacle, Wenn-Dann-Plan) inkl. 1 Reibungs-Anpassung.',
        'Social-Fitness-Plan: Nenne 2 konkrete Menschen, in deren Verbindung du diesen Monat investierst (1 festes Ritual + dein bewusster Einsatz von Active Constructive Responding bei guten Nachrichten).',
        'Resilienz- & Rückfall-Schutz: Formuliere deinen persönlichen 3-Schritt-Reset für turbulente Tage (Emotionale Agilität + Neffs Selbstmitgefühl + freundliche Rückkehr nach einem verpassten Routinetag).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Klarer eudaimonischer Werte-/Sinn-Anker verknüpft mit dem eigenen PERMA-Fokus', points: 2 },
        { criterion: 'Vollständiger, konkreter WOOP inkl. innerem Hindernis, Wenn-Dann-Plan und Reibungsdesign', points: 3 },
        { criterion: 'Konkreter Social-Fitness-Plan inkl. Active Constructive Responding', points: 3 },
        { criterion: 'Realistischer Rückfall- & Resilienz-Reset mit Selbstmitgefühl und Person-Activity Fit', points: 2 },
      ],
      solution:
        'Mein evidenzbasiertes Wohlbefindens-System (Beispiel):\n1. Sinn & PERMA: Mir sind Neugier, ehrliche Verbundenheit und nützliches Weitergeben von Wissen wichtig (Eudaimonie). Diesen Monat stärke ich gezielt R (Beziehungen) und P/E (bewusstes Savoring & geschützter Flow).\n2. WOOP-Routine (Person-Activity Fit: Bewegung + Savoring statt langem Tagebuch):\n- W: 3× pro Woche 25 Min. achtsamer Abendspaziergang ohne Podcast.\n- O: Freier Kopf, ruhigerer Schlaf und spürbare Entlastung.\n- O (inneres Hindernis): Müdigkeit nach Feierabend und automatischer Griff zum Sofa/Handy.\n- P (Wenn-Dann + Reibung): „Wenn ich mo/mi/fr um 18:00 Uhr den Laptop schließe, dann ziehe ich sofort die im Flur bereitstehenden Schuhe an, lasse das Handy im Flugmodus und gehe mindestens 10 Minuten los.“\n3. Social Fitness: Jeden Sonntagabend eine konkrete Dankes- oder Nachfrage-Nachricht an zwei enge Freund:innen + 1 fester gemeinsamer Kochabend pro Monat; bei guten Nachrichten lege ich bewusst alles weg und frage mit ACR neugierig nach.\n4. Rückfall-Reset: An harten Tagen validiere ich Frust ehrlich, nutze Neffs 3 Schritte (Achtsamkeit, Menschlichkeit, Freundlichkeit) und weiß nach Lally et al.: Ein verpasster Tag ist kein Scheitern — morgen steige ich entspannt wieder ein.',
    },
  };

  return {
    id: 'starter-psych-positive',
    starterVersion: STARTER_VERSION,
    topic: 'Positive Psychologie, Wohlbefinden & Resilienz',
    title: 'Positive Psychologie, Wohlbefinden & Resilienz',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 3,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Psychologie, Kommunikation & Kritisches Denken', why: 'System 1 & 2, Biases, Gewaltfreie Kommunikation und Verhandlungspsychologie ergänzend meistern' },
      { title: 'Lernpsychologie & Merktechnik', why: 'Active Recall, Spaced Repetition & Fokusblöcke im kompakten Sprint vertiefen', mini: true },
      { title: 'Statistik & Wahrscheinlichkeit', why: 'Effektstärken, Kontrollstudien und Korrelation vs. Kausalität mathematisch sicher beurteilen' },
    ],
    plan: {
      approach:
        'In 4 Stufen (12 Lektionen) baust du evidenzbasiertes Wissen und alltagstaugliche Werkzeuge der Positiven Psychologie auf: von Seligmans PERMA-Modell, Emotionaler Agilität und Hedonischer Adaptation über Csikszentmihalyis Flow, VIA-Charakterstärken und die Selbstbestimmungstheorie (Deci & Ryan) bis zu Resilienz, Posttraumatischem Wachstum, Carol Dwecks Growth Mindset, Kristin Neffs Selbstmitgefühl, WOOP-Gewohnheiten, Active Constructive Responding und deinem persönlichen Wohlbefindens-System.',
      duration: 'ca. 3–4 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
