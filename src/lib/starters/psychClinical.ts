import type { Diagram } from '../diagram';
import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

export function buildPsychClinicalSkill(now: number): Skill {
  // Wiederverwendete Diagramme für Label-Aufgaben (garantiert konsistente Indizes via makeLabelTask)
  const bioPsychoDiagram: Diagram = {
    type: 'concept',
    title: 'Biopsychosoziales Modell',
    center: 'Psychische Gesundheit',
    branches: [
      'Biologisch: Genetik, Schlaf, Hormone',
      'Psychologisch: Bewertungen, Coping',
      'Sozial: Beziehungen, Arbeit, Halt',
      'Wechselwirkung aller drei Ebenen',
    ],
    highlight: 'Psychische Gesundheit',
  };

  const panicCycleDiagram: Diagram = {
    type: 'cycle',
    title: 'Teufelskreis der Angst',
    steps: [
      'Auslöser (Reiz oder Körpergefühl)',
      'Wahrnehmung (Herzklopfen, Enge)',
      'Katastrophengedanke („Ich kollabiere!“)',
      'Angst steigt & Adrenalin flutet',
      'Körpersymptome verstärken sich',
    ],
    highlight: 'Katastrophengedanke („Ich kollabiere!“)',
  };

  const beckTriadDiagram: Diagram = {
    type: 'concept',
    title: 'Kognitive Triade nach Aaron Beck',
    center: 'Depressive Sichtweise',
    branches: [
      'Negatives Selbstbild („Ich bin wertlos“)',
      'Negatives Weltbild („Alles ist feindselig“)',
      'Negatives Zukunftsbild („Es wird nie besser“)',
    ],
    highlight: 'Depressive Sichtweise',
  };

  // =========================================================================
  // STUFE 1: Grundlagen der Klinischen Psychologie & Diagnostik
  // =========================================================================
  const s1: Stage = {
    id: 'spcl-st1',
    name: 'Stufe 1: Grundlagen der Klinischen Psychologie & Diagnostik',
    goal: 'Psychische Gesundheit als Kontinuum verstehen, das biopsychosoziale Modell und das Vulnerabilitäts-Stress-Modell anwenden sowie seriöse ICD-11-/DSM-5-Diagnostik von Selbstdiagnosen im Internet abgrenzen.',
    sheet: `# Klinische Psychologie Stufe 1 – Spickzettel

> **Hinweis:** Dieser Kurs vermittelt evidenzbasierte Psychoedukation — er ersetzt keine ärztliche oder psychotherapeutische Diagnostik oder Behandlung.

- **Psychische Gesundheit als Kontinuum:** Gesundheit und Krankheit sind keine starren Schubladen („gesund vs. verrückt“), sondern ein fließendes Spektrum zwischen Wohlbefinden, vorübergehender Belastung und behandlungsbedürftiger psychischer Störung.
- **Biopsychosoziales Modell (George Engel):** Psychische Gesundheit entsteht im dynamischen Zusammenspiel aus **biologischen** (Genetik, Neurobiologie, Schlaf, körperliche Gesundheit), **psychologischen** (Denkmuster, Emotionsregulation, Coping, Lerngeschichte) und **sozialen** Faktoren (Beziehungen, Sicherheit, Arbeit, Armut, Stigma).
- **Vulnerabilitäts-Stress-Modell (Diathese-Stress):** Eine psychische Störung entsteht meist erst, wenn individuelle **Vulnerabilität** (Verletzlichkeit) und akute oder chronische **Stressoren** zusammen die persönliche Belastungsschwelle überschreiten. **Schutzfaktoren** (sozialer Rückhalt, Selbstwirksamkeit, Erholung, Problemlösekompetenz) heben diese Schwelle an und stärken **Resilienz**.
- **ICD-11 (WHO) & DSM-5 (APA):** Internationale, deskriptive Klassifikationssysteme für psychische Störungen. Eine Diagnose erfordert stets das Zusammenspiel aus **Symptomkriterien**, **Mindestdauer**, **Leidensdruck / Funktionsbeeinträchtigung** und **Differenzialdiagnostik** (Ausschluss körperlicher oder anderer psychischer Ursachen).
- **Komorbidität:** Das gleichzeitige Auftreten von zwei oder mehr Störungen (z. B. Angststörung und Depression) ist in der Klinik eher die Regel als die Ausnahme.
- **Warum Internet-Selbstdiagnosen täuschen:** Kurze Social-Media-Clips nutzen oft vage **Barnum-Aussagen**, verstärken den **Bestätigungsfehler** und blenden Dauer, Schweregrad, Differenzialdiagnosen (z. B. Schilddrüse, Schlafmangel, Eisenmangel) sowie Alltagseinschränkungen aus.`,
    lessons: [
      {
        id: 'spcl-l1',
        title: 'Was ist psychische Gesundheit? Das Kontinuum & das Biopsychosoziale Modell',
        goal: 'Psychische Gesundheit als dynamisches Kontinuum begreifen und das biopsychosoziale Modell sicher vom rein biomedizinischen Denken abgrenzen.',
        set: makeSet('spcl-l1-set', now, {
          kind: 'general',
          topic: 'Kontinuum & Biopsychosoziales Modell',
          intro: 'Psychische Gesundheit bedeutet nicht, immer gut gelaunt zu sein — sondern flexibel mit Belastungen umgehen zu können. In dieser Lektion lernst du die zwei wichtigsten Grundmodelle der modernen Klinischen Psychologie kennen (rein edukativ, kein Ersatz für Therapie).',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Das Rätsel um zwei erschöpfte Studierende',
            role: 'Psychoedukations-Coach',
            setting: 'Zwei Personen erleben denselben Prüfungsmonat völlig unterschiedlich — warum reicht ein einzelner Faktor nie als Erklärung aus?',
            goal: 'Ordne psychisches Erleben auf dem Kontinuum ein und verknüpfe biologische, psychologische und soziale Einflüsse im biopsychosozialen Modell.',
          },
          hook: {
            title: 'Erst spontan einschätzen: Gesund oder schon krank?',
            text: 'Nora hat nach dem Tod ihrer Großmutter zwei Wochen lang wenig Appetit, weint abends oft und schläft unruhig. Gleichzeitig kann sie mit Freunden sprechen und fühlt zwischendurch Dankbarkeit für schöne Erinnerungen. Ist das automatisch eine psychische Störung?',
            analogy: 'Wie Fieber nach einem Infekt eine sinnvolle Reaktion des Körpers ist, gehört Trauer schmerzhaft, aber gesund zum menschlichen Erleben.',
            check: {
              type: 'choice',
              q: 'Wie ordnet die moderne Klinische Psychologie Noras Reaktion ein?',
              options: [
                'Als schwere psychische Erkrankung, weil man im gesunden Zustand nie weint',
                'Als normale, schmerzhafte Trauerreaktion auf dem Kontinuum — psychische Gesundheit schließt echte Trauer nicht aus',
                'Als Zeichen mangelnder Willenskraft',
              ],
              correct: 1,
              why: 'Psychische Gesundheit ist nicht die Abwesenheit unangenehmer Gefühle! Akute Trauer ist eine normale, sinnvolle Anpassungsreaktion.',
            },
          },
          glossary: [
            { term: 'Kontinuum-Modell', def: 'Betrachtet psychische Gesundheit und psychische Störungen als fließendes Spektrum statt als starre Entweder-oder-Grenze.', example: 'Zwischen Wohlbefinden, vorübergehender Krise und klinischer Depression liegen viele Übergänge.' },
            { term: 'Biopsychosoziales Modell', def: 'Erklärungsmodell nach George Engel (1977): Gesundheit und Krankheit entstehen durch das Zusammenspiel biologischer, psychologischer und sozialer Faktoren.' },
            { term: 'Biomedizinisches Modell', def: 'Älteres, engeres Modell, das Krankheit fast ausschließlich auf rein körperliche Defekte reduziert und Psyche sowie Umfeld ausblendet.' },
            { term: 'Psychoedukation', def: 'Wissenschaftlich fundierte, verständliche Vermittlung von Wissen über psychische Prozesse, Belastungen und Hilfsmöglichkeiten.' },
            { term: 'Stigmatisierung', def: 'Abwertung oder Ausgrenzung von Menschen aufgrund psychischer Belastungen — einer der größten Gründe, warum Betroffene zu spät Hilfe suchen.' },
          ],
          bites: [
            {
              title: 'Mehr als „nicht krank“: Das Kontinuum psychischer Gesundheit',
              text: 'Die **Weltgesundheitsorganisation (WHO)** beschreibt psychische Gesundheit als Zustand des Wohlbefindens, in dem ein Mensch seine Fähigkeiten ausschöpfen, alltägliche Lebensbelastungen bewältigen, produktiv arbeiten und zur Gemeinschaft beitragen kann. Entscheidend ist das **Kontinuum-Modell**: Zwischen stabilem Wohlbefinden, vorübergehender Überlastung (z. B. Trauer, Prüfungsdruck) und einer behandlungsbedürftigen **psychischen Störung** gibt es fließende Übergänge — und jeder Mensch bewegt sich im Laufe seines Lebens auf dieser Achse.',
              analogy: 'Wie bei der körperlichen Fitness: Zwischen „Marathon-fit“, „erkältet“ und „Lungenentzündung“ gibt es viele Abstufungen — und man kann sich in beide Richtungen bewegen.',
              contrast: {
                myth: '„Entweder ist jemand komplett normal oder psychisch gestört — das sind zwei völlig verschiedene Welten.“',
                reality: 'Psychisches Erleben liegt auf einem Kontinuum. Wann eine Belastung klinisch relevant wird, hängt von **Intensität**, **Dauer**, **Leidensdruck** und **Alltagseinschränkung** ab.',
                why: 'Das Kontinuum-Denken baut Stigmatisierung ab und erleichtert es, frühzeitig Unterstützung zu suchen.',
              },
              takeaway: 'Psychische Gesundheit heißt nicht Dauer-Glück, sondern innere Beweglichkeit und die Fähigkeit, Belastungen zu bewältigen.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Im Kontinuum-Modell schließt psychische Gesundheit aus, jemals Angst, Wut oder tiefe Trauer zu empfinden.',
                answer: false,
                why: 'Falsch! Auch gesunde Menschen erleben Angst, Trauer und Krisen. Entscheidend sind Dauer, Ausmaß, Leidensdruck und die Fähigkeit zur Bewältigung.',
              },
            },
            {
              title: 'Das Biopsychosoziale Modell: Drei Ebenen im Wechselspiel',
              text: 'Warum entwickelt ein Mensch eine anhaltende Erschöpfung oder Angststörung? Das ältere **biomedizinische Modell** suchte nur nach einem einzigen körperlichen Defekt. **George Engel (1977)** prägte deshalb das **biopsychosoziale Modell**: Psychische Gesundheit und Krankheit entstehen immer durch die **Wechselwirkung** dreier Ebenen:\n- **Biologisch:** Genetik, Neurotransmitter-Regulation, Schlaf, Hormone, körperliche Erkrankungen.\n- **Psychologisch:** Denkmuster, Bewertungen, Selbstwert, Emotionsregulation, Coping-Strategien, frühe Lernerfahrungen.\n- **Sozial:** Verlässliche Beziehungen, Arbeitsbedingungen, finanzielle Sicherheit, Diskriminierung, kultureller Rückhalt.',
              analogy: 'Wie eine Pflanze: Ihre Gesundheit hängt gleichzeitig vom Saatgut (biologisch), der eigenen Anpassungsfähigkeit (psychologisch) und Boden, Licht sowie Wasser (sozial) ab.',
              takeaway: 'Monokausale Erklärungen („nur die Gene“ oder „nur mangelnde Disziplin“) greifen fast immer zu kurz — alle drei Ebenen beeinflussen sich wechselseitig.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Eine Person schläft seit Monaten schlecht, grübelt abends katastrophisierend über Fehler und arbeitet in einem stark konfliktbeladenen Team. Welches Modell bildet alle drei Einflüsse ab?',
                options: [
                  'Das rein biomedizinische Modell',
                  'Das biopsychosoziale Modell (Schlaf = biologisch, Grübeln = psychologisch, Teamkonflikt = sozial)',
                  'Ein rein moralisches Willenskraft-Modell',
                ],
                correct: 1,
                why: 'Genau! Erst das biopsychosoziale Modell verbindet körperliche, kognitive und zwischenmenschliche Faktoren zu einem stimmigen Gesamtbild.',
              },
            },
            {
              title: 'Wechselwirkung statt Einbahnstraße — und warum Entstigmatisierung schützt',
              text: 'Die drei Ebenen im biopsychosozialen Modell wirken **bidirektional** aufeinander ein: Ein **sozialer** Konflikt am Arbeitsplatz kann **psychologisches** Grübeln auslösen, das wiederum **biologisch** den Tiefschlaf stört und Stresshormone erhöht — wodurch man am nächsten Tag gereizter reagiert und neue Konflikte entstehen. Gleichzeitig liegt genau darin die **Chance**: Wer an einer Ebene ansetzt (z. B. Schlaf stabilisieren, hilfreichere Bewertungen üben oder soziale Unterstützung holen), entlastet oft das gesamte System!',
              pitfall: 'Vorsicht vor „Selbst-Schuld“-Schlüssen! Wenn psychologische Faktoren eine Rolle spielen, bedeutet das **nicht**, dass Betroffene sich ihre Erkrankung „ausgesucht“ hätten.',
              takeaway: 'Veränderung kann an jeder der drei Ebenen beginnen — biologisch, psychologisch und sozial greifen wie Zahnräder ineinander.',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Was ist ein zentraler Vorteil des biopsychosozialen Modells für Prävention und Therapie?',
                options: [
                  'Es beweist, dass nur Medikamente jemals wirken können',
                  'Es zeigt mehrere Ansatzpunkte (Körper/Schlaf, Denken/Verhalten, soziales Umfeld), die sich gegenseitig positiv verstärken können',
                  'Es macht professionelle Diagnostik überflüssig',
                ],
                correct: 1,
                why: 'Weil alle drei Ebenen zusammenhängen, lassen sich sowohl medizinische, psychotherapeutische als auch soziale Hilfen sinnvoll kombinieren.',
              },
            },
          ],
          figures: [
            {
              caption: 'Psychische Gesundheit verläuft auf einem dynamischen Kontinuum — Übergänge sind fließend und veränderbar.',
              diagram: {
                type: 'numberline',
                title: 'Kontinuum psychischer Gesundheit',
                min: 0,
                max: 100,
                unit: '',
                marks: [
                  { value: 15, label: 'Stabiles Wohlbefinden' },
                  { value: 45, label: 'Akute Belastung / Krise' },
                  { value: 78, label: 'Klinische Störung (Hilfe nötig)' },
                ],
                ranges: [
                  { from: 0, to: 33, label: 'Gesund & belastbar' },
                  { from: 33, to: 65, label: 'Übergang / Prävention' },
                  { from: 65, to: 100, label: 'Behandlungsbedarf' },
                ],
              },
            },
            {
              caption: 'Das biopsychosoziale Modell nach George Engel verbindet biologische, psychologische und soziale Faktoren.',
              diagram: bioPsychoDiagram,
            },
            {
              caption: 'Vergleich: Warum das biopsychosoziale Modell das klassische biomedizinische Modell erweitert.',
              diagram: {
                type: 'compare',
                title: 'Biomedizinisch vs. Biopsychosozial',
                columns: [
                  {
                    title: 'Biomedizinisches Modell',
                    items: ['Fokus fast nur auf körperliche Ursachen', 'Trennung von Körper und Seele', 'Umfeld & Bewertungen bleiben ausgeblendet', 'Oft rein symptombezogene Sicht'],
                  },
                  {
                    title: 'Biopsychosoziales Modell',
                    items: ['Verbindet Bio, Psycho & Soziales', 'Wechselwirkung in beide Richtungen', 'Erfasst Ressourcen & Lebensumstände', 'Basis moderner Leitlinien-Therapie'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Lukas (29) arbeitet seit 6 Monaten im Schichtdienst, schläft oft nur 5 Stunden, ist neu in eine fremde Stadt gezogen und denkt bei kleinen Fehlern sofort: „Ich schaffe hier gar nichts.“ Wie ordnest du seine Situation biopsychosozial ein?',
            steps: [
              'Biologische Ebene erfassen: Chronischer Schlafmangel und gestörter Tag-Nacht-Rhythmus durch Schichtdienst belasten Nerven- und Hormonsystem.',
              'Psychologische Ebene erfassen: Sehr strenge Selbstbewertung („Ich schaffe gar nichts“) erzeugt Druck und emotionale Erschöpfung.',
              'Soziale Ebene erfassen: Umzug in eine neue Stadt bedeutet vorübergehend weniger vertraute Kontakte und geringeren sozialen Rückhalt.',
              'Wechselwirkung & Ansatzpunkte erkennen: Alle drei Ebenen schaukeln sich gegenseitig hoch — erste Entlastung kann bei Schlafschutz, realistischer Selbstbewertung und dem Aufbau sozialer Kontakte (plus ggf. ärztlicher/psychologischer Abklärung) ansetzen.',
            ],
            answer: 'Schichtdienst/Schlafmangel (biologisch), harsche Selbstkritik (psychologisch) und fehlendes lokales Netz (sozial) greifen ineinander.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum wäre es zu kurz gegriffen, Lukas einfach zu sagen: „Reiß dich zusammen, denk positiver!“?',
              options: [
                'Weil chronischer Schlafmangel und soziale Isolation reale biologische und soziale Belastungsfaktoren sind, die reine Willenskraft nicht wegzaubert',
                'Weil Gedanken überhaupt keinen Einfluss auf Gefühle haben',
              ],
              correct: 0,
              explain: 'Genau! Eine ganzheitliche Sicht nimmt alle drei Ebenen ernst, statt Betroffene mit platten Sprüchen allein zu lassen.',
            },
            whatIf: {
              question: 'Was ändert sich, wenn Lukas eine regelmäßige Schlaferholung etabliert und eine Sportgruppe in der neuen Stadt findet?',
              answer: 'Biologische Erholung und sozialer Rückhalt stärken die Belastbarkeit — dadurch lassen sich auch strenge Denkmuster spürbar leichter korrigieren.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jeden Einflussfaktor der passenden Ebene im biopsychosozialen Modell zu.',
              groups: ['Biologisch', 'Psychologisch', 'Sozial'],
              items: [
                { text: 'Anhaltender Schlafmangel und eine unbehandelte Schilddrüsenunterfunktion', group: 0 },
                { text: 'Perfektionistische Grundannahme: „Nur ohne Fehler bin ich etwas wert.“', group: 1 },
                { text: 'Verlässlicher Freundeskreis und wertschätzendes Arbeitsklima', group: 2 },
                { text: 'Familiäre genetische Veranlagung für erhöhte Stressreaktivität', group: 0 },
                { text: 'Mobbing am Arbeitsplatz und akute finanzielle Existenzangst', group: 2 },
                { text: 'Gelernte Fähigkeit, schwierige Gefühle zu benennen und zu regulieren', group: 1 },
              ],
              hints: ['Körper/Gene/Schlaf = biologisch; Denken/Gefühle/Coping = psychologisch; Umfeld/Beziehungen/Lebenslage = sozial.'],
              explain: 'Jede Ebene umfasst sowohl belastende Faktoren als auch wertvolle Ressourcen.',
            },
            makeLabelTask(
              'Beschrifte die Bausteine des biopsychosozialen Modells in der Grafik.',
              bioPsychoDiagram,
              [0, 1, 2, 3],
              ['In der Mitte steht das Gesamtergebnis, außen die drei Ebenen Bio, Psycho und Sozial.'],
              'Biologische, psychologische und soziale Einflüsse stehen rund um die psychische Gesundheit in ständiger Wechselwirkung.',
            ),
            {
              type: 'spotError',
              afterBite: 0,
              prompt: 'Finde den fachlichen Denkfehler in diesem Gespräch über psychische Gesundheit.',
              context: 'Zwei Kolleginnen sprechen über psychische Belastungen im Team.',
              steps: [
                'Psychische Gesundheit bewegt sich bei jedem Menschen über das Leben hinweg auf einem Kontinuum.',
                'Wenn jemand nach einem schweren Verlust vorübergehend traurig und erschöpft ist, gehört das oft zu einer normalen Trauerreaktion.',
                'Echte psychische Gesundheit bedeutet aber, dass man im Alltag überhaupt keinen Stress, keine Angst und keine Traurigkeit mehr spürt.',
                'Bei anhaltendem Leidensdruck über Wochen und deutlichen Alltagseinschränkungen ist professionelle Abklärung sinnvoll.',
              ],
              errorIndex: 2,
              fixes: [
                'Psychische Gesundheit bedeutet nicht dauerhafte Gefühlsfreiheit von Stress oder Trauer, sondern die Fähigkeit, mit Belastungen flexibel umzugehen und sich zu erholen.',
                'Trauer ist immer eine schwere psychische Erkrankung.',
                'Professionelle Hilfe sollte man erst nach mehreren Jahren suchen.',
              ],
              correctFix: 0,
              hints: ['Prüfe, ob das WHO-Verständnis von psychischer Gesundheit ein Leben ohne unangenehme Gefühle verlangt.'],
              explain: 'Unangenehme Gefühle sind normale Signale — psychische Gesundheit zeigt sich in Belastbarkeit, Flexibilität und Lebensqualität.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen treffen auf das Kontinuum-Modell und das biopsychosoziale Modell zu?',
              options: [
                'Übergänge zwischen Wohlbefinden, Belastungskrise und psychischer Störung sind fließend.',
                'Biologische, psychologische und soziale Faktoren beeinflussen sich gegenseitig in beide Richtungen.',
                'Entstigmatisierung hilft, weil psychische Belastungen als verstehbare menschliche Phänomene statt als „Charakterschwäche“ gesehen werden.',
                'Wenn ein Problem soziale Ursachen hat, spielen Schlaf und Denkmuster überhaupt keine Rolle mehr.',
              ],
              correct: [0, 1, 2],
              hints: ['Im biopsychosozialen Modell schließt eine Ebene die anderen niemals aus.'],
              explain: 'Alle drei Ebenen greifen zusammen, und das Kontinuum-Verständnis ersetzt abwertendes Schubladendenken.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Dein Bekannter Jonas fragt dich um deine nüchterne, einfühlsame Einschätzung zu seiner aktuellen Lebensphase. Nutze das Kontinuum- & biopsychosoziale Modell!',
              start: 's1',
              meters: [
                { id: 'verstaendnis', label: 'Fachklarheit', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'empathie', label: 'Entstigmatisierung', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Jonas erzählt: „Seit mein Vater krank ist und ich zusätzlich Überstunden mache, schlafe ich miserabel und fühle mich oft überfordert. Bin ich jetzt automatisch psychisch krank — oder einfach zu schwach?“',
                  choices: [
                    {
                      text: '„Weder ‚schwach‘ noch automatisch krank: Psychische Gesundheit ist ein Kontinuum. Gerade wirken bei dir Schlafmangel, Sorge und hoher Arbeitsdruck zusammen — lass uns genau hinschauen, wie lange das anhält und was dich entlasten kann.“',
                      next: 's2_good',
                      score: 2,
                      feedback: 'Wunderbar! Du entstigmatisierst, erklärst das Kontinuum und benennst direkt das biopsychosoziale Zusammenspiel.',
                      effects: { verstaendnis: 25, empathie: 25 },
                    },
                    {
                      text: '„Entweder du bist gesund oder krank — reiß dich einfach zusammen, andere schaffen Überstunden ja auch.“',
                      next: 's2_bad',
                      score: 0,
                      feedback: 'Schubladendenken und Druck verstärken Scham und übersehen reale biologische und soziale Belastungen.',
                      effects: { verstaendnis: -20, empathie: -25 },
                    },
                  ],
                },
                {
                  id: 's2_good',
                  text: 'Jonas atmet auf: „Danke, das nimmt mir gerade richtig Druck. Aber wenn es so viele Faktoren sind — wo soll ich überhaupt anfangen? Ich kann die Krankheit meines Vaters ja nicht wegzaubern.“',
                  choices: [
                    {
                      text: '„Genau da hilft das biopsychosoziale Modell: Du musst nicht alles auf einmal lösen. Schon Schlafschutz (Bio), Entlastung beim Grübeln (Psycho) und konkrete Hilfe im Umfeld oder hausärztliche Abklärung (Sozial/Medizin) entlasten das ganze System.“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Stark! Du zeigst realistische Hebel auf allen drei Ebenen und bleibst klar im edukativen Rahmen.',
                      effects: { verstaendnis: 25, empathie: 25 },
                    },
                    {
                      text: '„Dann bringt gar nichts etwas — solange dein Vater krank ist, kannst du an deiner Psyche null ändern.“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Zu fatalistisch: Auch wenn ein Stressor bleibt, stärken Schlaf, Coping und sozialer Halt spürbar die Stabilität.',
                      effects: { verstaendnis: -10, empathie: -10 },
                    },
                  ],
                },
                {
                  id: 's2_bad',
                  text: 'Jonas zieht sich gekränkt zurück: „Vergiss es, ich hätte nichts sagen sollen.“ Wie korrigierst du das Gespräch jetzt noch sinnvoll?',
                  choices: [
                    {
                      text: '„Entschuldige, das war unsensibel von mir. Überlastung bei Schlafmangel und Familiensorgen hat nichts mit Schwäche zu tun. Magst du erzählen, was dich gerade am meisten belastet — und ob wir nach Unterstützung schauen wollen?“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Gute Kurskorrektur! Offenheit und Entstigmatisierung stellen Vertrauen wieder her.',
                      effects: { verstaendnis: 15, empathie: 25 },
                    },
                    {
                      text: '„War doch nur ehrlich gemeint, du bist halt zu empfindlich.“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Abwertung verschärft Rückzug — genau so verhindert Stigmatisierung rechtzeitige Hilfe.',
                      effects: { verstaendnis: -15, empathie: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Großartig! Du hast das Kontinuum-Modell und die biopsychosoziale Sichtweise wissenschaftlich präzise und menschlich warm vermittelt.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Solide reflektiert: Du hast gesehen, wie wichtig Entstigmatisierung und mehrdimensionale Hebel sind.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Stigmatisierung und Schwarz-Weiß-Denken haben das Gespräch blockiert. Starte das Szenario gern noch einmal mit dem Kontinuum-Blick!',
                  choices: [],
                },
              ],
              hints: ['Nutze das Kontinuum (keine harte Schublade) und zeige realistische Ansatzpunkte auf Bio-, Psycho- und Sozial-Ebene.'],
              explain: 'Das biopsychosoziale Kontinuum-Modell entlastet von Schuldgefühlen und macht konkrete, machbare Schritte sichtbar.',
            },
          ],
        }),
      },
      {
        id: 'spcl-l2',
        title: 'Vulnerabilitäts-Stress-Modell: Risiko- vs. Schutzfaktoren & Resilienz',
        goal: 'Verstehen, warum Menschen auf ähnliche Belastungen sehr unterschiedlich reagieren, und gezielt zwischen Vulnerabilität, Stressoren, Risiko- und Schutzfaktoren unterscheiden.',
        set: makeSet('spcl-l2-set', now, {
          kind: 'general',
          topic: 'Vulnerabilitäts-Stress-Modell & Resilienz',
          intro: 'Zwei Menschen erleben dieselbe Kündigung oder Trennung: Eine Person fängt sich nach einigen Wochen wieder, die andere rutscht in eine schwere Krise. Das Vulnerabilitäts-Stress-Modell erklärt diesen Unterschied — ohne Schuldzuweisung.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Die persönliche Belastungsschwelle verstehen',
            role: 'Präventions-Berater:in',
            setting: 'Ein hochbelastetes Projektteam fragt sich, warum Stress bei manchen zu körperlicher und seelischer Erschöpfung führt und was Resilienz wirklich bedeutet.',
            goal: 'Trenne Prädisposition, akute Stressoren und schützende Ressourcen sauber voneinander.',
          },
          glossary: [
            { term: 'Vulnerabilität (Diathese)', def: 'Individuelle, teils angeborene und teils erworbene Verletzlichkeit bzw. Empfindlichkeit gegenüber psychischen Belastungen.' },
            { term: 'Stressor', def: 'Äußere oder innere Belastung, die Anpassung erfordert — z. B. Trennung, Dauerlärm, Jobverlust, Pflege von Angehörigen oder anhaltende Konflikte.' },
            { term: 'Risikofaktor', def: 'Merkmal oder Lebensumstand, der die statistische Wahrscheinlichkeit einer psychischen Störung erhöht (aber sie nicht garantiert!).' },
            { term: 'Schutzfaktor', def: 'Internale oder externale Ressource, die Stress abpuffert und die individuelle Belastungsschwelle anhebt.' },
            { term: 'Resilienz', def: 'Psychische Widerstandsfähigkeit: die dynamische Fähigkeit, Krisen durch Rückgriff auf persönliche und soziale Ressourcen zu bewältigen.' },
          ],
          bites: [
            {
              title: 'Diathese trifft Stressor: Das Vulnerabilitäts-Stress-Modell',
              text: 'Das **Vulnerabilitäts-Stress-Modell** (auch **Diathese-Stress-Modell**, u. a. Zubin & Spring) beschreibt, wie psychische Störungen entstehen: Jeder Mensch bringt eine individuelle **Vulnerabilität** (Verletzlichkeit) mit — geprägt durch Genetik, frühe Bindungserfahrungen, körperliche Konstitution oder belastende Prägungen. Erst wenn **akute oder chronische Stressoren** (z. B. Verlust, Dauerüberlastung, Mobbing) auf diese Verletzlichkeit treffen und die individuelle **Belastungsschwelle** überschreiten, brechen klinische Symptome aus.',
              analogy: 'Wie ein Regenfass: Die Vulnerabilität bestimmt, wie hoch der Grundwasserstand schon ist; Stressoren sind der Regen. Läuft das Fass über, entstehen Symptome — doch Schutzfaktoren bauen ein größeres Fass und ein Ablaufventil!',
              takeaway: 'Hohe Vulnerabilität allein macht noch nicht krank — erst das Zusammenspiel mit Stress und fehlenden Puffern lässt das Fass überlaufen.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Aussage beschreibt das Vulnerabilitäts-Stress-Modell korrekt?',
                options: [
                  'Wer eine genetische Vulnerabilität hat, wird zwangsläufig psychisch krank, egal was passiert',
                  'Bei höherer Grundvulnerabilität reicht oft schon ein geringerer Stressor zum Überschreiten der Schwelle — bei geringer Vulnerabilität braucht es sehr starken oder chronischen Stress',
                  'Stress spielt bei psychischen Störungen gar keine Rolle',
                ],
                correct: 1,
                why: 'Genau das ist die Kernidee des Modells: Verletzlichkeit und Stressor wirken multiplikativ zusammen — und sind kein starres Schicksal.',
              },
            },
            {
              title: 'Risikofaktoren vs. Schutzfaktoren: Waagschale statt Schicksal',
              text: 'Wichtig in der Klinischen Psychologie ist das **Wahrscheinlichkeitsdenken**: **Risikofaktoren** (z. B. frühe Vernachlässigung, chronischer Schlafmangel, Substanzkonsum, soziale Isolation, familiäre Vorbelastung) erhöhen das Risiko, sind aber **keine Garantie** für eine Erkrankung. Ihnen stehen **Schutzfaktoren** gegenüber:\n- **Internale Schutzfaktoren:** Selbstwirksamkeit („Ich kann etwas bewirken“), realistischer Optimismus, flexible Emotionsregulation, Problemlösekompetenz.\n- **Externale Schutzfaktoren:** Verlässliche Bezugspersonen, stabile Alltagsstruktur, sicherer Wohn- und Arbeitsplatz, Zugang zu guter Gesundheitsversorgung.',
              contrast: {
                myth: '„Resilienz ist ein angeborenes Superhelden-Gen: Entweder man ist knallhart oder eben zerbrechlich.“',
                reality: 'Resilienz ist **kein starres Persönlichkeitsmerkmal**, sondern ein veränderbarer Prozess, der maßgeblich von sozialen Bindungen, Lebensbedingungen und erlernbaren Strategien abhängt.',
                why: 'Auch sehr belastbare Menschen können bei extremem Dauerstress an ihre Grenzen kommen — und Schutzfaktoren lassen sich gezielt aufbauen.',
              },
              takeaway: 'Risikofaktoren sind Wahrscheinlichkeiten, keine Urteile — Schutzfaktoren wirken wie Stoßdämpfer für die Psyche.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Sozialer Rückhalt durch mindestens eine verlässliche Bezugsperson zählt zu den am besten belegten Schutzfaktoren für psychische Gesundheit.',
                answer: true,
                why: 'Richtig! Längsschnittstudien (z. B. Kauai-Studie von Emmy Werner) zeigen eindrucksvoll, wie stark verlässliche Bindungen vor psychischer Überlastung schützen.',
              },
            },
            {
              title: 'Kompetenz-Erweiterung: Kritische Lebensereignisse vs. Daily Hassles',
              text: 'Nicht nur dramatische **kritische Lebensereignisse** (Todesfall, Scheidung, Unfall) belasten die Psyche. Die Stressforschung zeigt, dass gerade **chronische Alltagsbelastungen** (**Daily Hassles**) — ständiger Lärm, unklare Erwartungen, Pflege-Doppelbelastung, Geldnot oder permanentes Erreichbarsein — das Stresssystem schleichend erschöpfen, wenn echte Regenerationsphasen fehlen. Prävention heißt deshalb: Stressoren realistisch reduzieren **und** das eigene „Ventil“ (Erholung, Hilfe annehmen, Grenzen setzen) aktiv pflegen.',
              pitfall: 'Viele übersehen die leisen Dauer-Stressoren („Es ist doch gar nichts Schlimmes passiert!“) und wundern sich dann über plötzliche Erschöpfung.',
              takeaway: 'Oft bringt nicht ein einzelner großer Schlag das Fass zum Überlaufen, sondern Monate voller kleiner, unbemerkter Dauer-Tropfen.',
              check: {
                type: 'choice',
                q: 'Warum können sogenannte „Daily Hassles“ psychisch so belastend sein?',
                options: [
                  'Weil sie sich über Wochen und Monate aufsummieren und ohne Erholungsphasen das Stresssystem dauerhaft aktiv halten',
                  'Weil sie schlimmer sind als schwere Traumata',
                  'Weil nur Menschen ohne Beruf darunter leiden',
                ],
                correct: 0,
                why: 'Chronische kleine Belastungen ohne Regeneration zehren die Ressourcen schleichend auf und senken die Belastbarkeit für zusätzliche Stressoren.',
              },
            },
          ],
          figures: [
            {
              caption: 'Vulnerabilität und Stressoren bestimmen gemeinsam, ob die persönliche Belastungsschwelle überschritten wird.',
              diagram: {
                type: 'flow',
                title: 'Weg über die Belastungsschwelle',
                steps: [
                  'Individuelle Vulnerabilität (Gene, Biografie)',
                  '+ Akute / chronische Stressoren',
                  '− Schutzfaktoren & Coping (Puffer)',
                  'Schwelle überschritten → Symptome',
                ],
                highlight: '− Schutzfaktoren & Coping (Puffer)',
              },
            },
            {
              caption: 'Wie eine Waage: Risiko- und Schutzfaktoren bestimmen die Stabilität unter Belastung.',
              diagram: {
                type: 'balance',
                title: 'Risiko- vs. Schutzfaktoren',
                fulcrum: 'Resilienz & Belastungsschwelle',
                left: {
                  label: 'Risikofaktoren & Stressoren',
                  items: ['Dauerstress & Daily Hassles', 'Schlafmangel & Isolation', 'Frühe Belastungen', 'Grübeln & Vermeidung'],
                  weight: 5,
                },
                right: {
                  label: 'Schutzfaktoren & Ressourcen',
                  items: ['Verlässliche Beziehungen', 'Selbstwirksamkeit', 'Erholung & Bewegung', 'Aktive Problemlösung'],
                  weight: 6,
                },
              },
            },
          ],
          example: {
            problem: 'Warum kann eine Person mit familiärer Vorbelastung für Depressionen jahrzehntelang stabil bleiben, während eine Person ohne familiäre Vorbelastung nach einer langen Pflege- und Überlastungsphase erkrankt?',
            steps: [
              'Person A prüfen: Sie hat zwar eine erhöhte biologische Vulnerabilität, verfügt aber über starke Schutzfaktoren (feste Beziehungen, guten Schlaf, klare Grenzen) und vermeidet chronische Überlastung — das „Regenfass“ bleibt unter dem Rand.',
              'Person B prüfen: Sie startet mit niedriger Grundvulnerabilität, erlebt aber über Monate extreme Dauer-Stressoren (Pflege, Schlafdefizit, soziale Isolation) ohne Ausgleich — die enorme Regenmenge lässt selbst ein tiefes Fass überlaufen.',
              'Fazit ziehen: Weder familiäre Vorbelastung allein noch „mangelnde Stärke“ erklären eine Erkrankung — entscheidend ist das dynamische Verhältnis von Vulnerabilität, Stressoren und Puffern.',
            ],
            answer: 'Schutzfaktoren können erhöhte Vulnerabilität abpuffern; umgekehrt kann extremer Dauerstress auch bei niedriger Grundvulnerabilität die Schwelle überschreiten.',
            checkpoint: {
              afterStep: 1,
              question: 'Welchen Trugschluss widerlegt der Vergleich von Person A und Person B?',
              options: [
                'Den Trugschluss, dass nur „vorbelastete“ Menschen psychisch erkranken können — und dass Vorbelastung automatisch Krankheit bedeutet',
                'Dass Schlaf überhaupt einen Einfluss auf die Psyche hat',
              ],
              correct: 0,
              explain: 'Beide Extreme sind falsch: Vulnerabilität ist kein Automatismus, und fehlende Vorbelastung ist keine Unverwundbarkeit.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Sortiere die Merkmale in **Risikofaktoren / Stressoren**, **Internale Schutzfaktoren** und **Externale Schutzfaktoren**.',
              groups: ['Risikofaktor / Stressor', 'Internaler Schutzfaktor', 'Externaler Schutzfaktor'],
              items: [
                { text: 'Überzeugung: „Auch für schwierige Probleme finde ich Schritt für Schritt eine Lösung“ (Selbstwirksamkeit)', group: 1 },
                { text: 'Langfristige soziale Isolation und ständiger Lärm in der Wohnung', group: 0 },
                { text: 'Ein verlässlicher Freundeskreis, der in Krisen praktisch hilft', group: 2 },
                { text: 'Fähigkeit, starke Gefühle zu regulieren und rechtzeitig Pausen zu machen', group: 1 },
                { text: 'Chronischer Schlafmangel und unsichere Arbeitsverhältnisse', group: 0 },
                { text: 'Niedrigschwelliger Zugang zu Beratung und guter medizinischer Versorgung', group: 2 },
              ],
              hints: ['Internal = in der Person selbst; External = im Umfeld / den Lebensbedingungen.'],
              explain: 'Resilienz wächst am stärksten, wenn persönliche Kompetenzen und ein tragfähiges Umfeld zusammenspielen.',
            },
            {
              type: 'connect',
              afterBite: 0,
              prompt: 'Verbinde die Bausteine des Vulnerabilitäts-Stress-Modells mit ihrer jeweiligen Wirkung auf die Belastungsschwelle.',
              nodes: [
                { id: 'vuln', label: 'Hohe Vulnerabilität', role: 'Prädisposition' },
                { id: 'stress', label: 'Chronische Daily Hassles', role: 'Stressor' },
                { id: 'schutz', label: 'Sozialer Rückhalt & Erholung', role: 'Schutzfaktor' },
                { id: 'schwelle', label: 'Klinische Symptom-Schwelle', role: 'Kipppunkt' },
              ],
              edgeKinds: [
                { id: 'erhoeht_risiko', label: 'drückt Richtung Kipppunkt', tone: 'warn' },
                { id: 'puffert', label: 'puffert ab / hebt Schwelle', tone: 'ok' },
              ],
              expected: [
                { from: 'vuln', to: 'schwelle', kind: 'erhoeht_risiko' },
                { from: 'stress', to: 'schwelle', kind: 'erhoeht_risiko' },
                { from: 'schutz', to: 'schwelle', kind: 'puffert' },
              ],
              hints: ['Zwei Faktoren erhöhen die Gefahr des Überlaufens, einer wirkt als schützender Puffer.'],
              explain: 'Vulnerabilität und Stressoren summieren sich in Richtung Kipppunkt, während Schutzfaktoren die Schwelle anheben.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Kernaussage zum Vulnerabilitäts-Stress-Modell.',
              text: 'Im Vulnerabilitäts-Stress-Modell treffen eine individuelle {{1}} und akute oder chronische {{2}} aufeinander; die Fähigkeit, Krisen mit inneren und äußeren Ressourcen zu bewältigen, nennt man {{3}}.',
              gaps: [['Vulnerabilität', 'Verletzlichkeit', 'Diathese'], ['Stressoren', 'Belastungen'], ['Resilienz', 'Widerstandsfähigkeit']],
              distractors: ['Komorbidität', 'Stigmatisierung'],
              hints: ['1: Fachwort für Grundverletzlichkeit; 2: belastende Auslöser; 3: psychische Widerstandskraft.'],
              explain: 'Vulnerabilität + Stressoren bestimmen die Belastung; Schutzfaktoren fördern Resilienz.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den wissenschaftlichen Irrtum in diesem Coaching-Statement über Resilienz.',
              steps: [
                'Resilienz beschreibt die Fähigkeit, mit Krisen und anhaltenden Belastungen flexibel umzugehen.',
                'Feste Beziehungen, Selbstwirksamkeit und gute Erholung wirken als zentrale Schutzfaktoren.',
                'Da Resilienz eine rein angeborene Eigenschaft ist, kann man sie im Erwachsenenalter weder stärken noch durch bessere Arbeitsbedingungen beeinflussen.',
                'Auch sonst sehr belastbare Menschen können bei extremem Dauerstress Unterstützung benötigen.',
              ],
              errorIndex: 2,
              fixes: [
                'Resilienz ist kein starres angeborenes Merkmal, sondern ein dynamischer Prozess — persönliche Bewältigungsstrategien und gesunde Umweltbedingungen können sie lebenslang stärken.',
                'Gute Beziehungen spielen für Resilienz keine Rolle.',
                'Nur Kinder besitzen überhaupt Schutzfaktoren.',
              ],
              correctFix: 0,
              hints: ['Ist Resilienz unveränderlich angeboren oder ein veränderbarer Prozess aus Person und Umwelt?'],
              explain: 'Resilienz hängt sowohl von erlernbaren Strategien als auch von fairen, unterstützenden Lebens- und Arbeitsbedingungen ab.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: In deinem Umfeld häufen sich Daily Hassles nach einem Jobwechsel. Steuere Risiko- und Schutzfaktoren so, dass das „Regenfass“ stabil bleibt!',
              start: 'n1',
              meters: [
                { id: 'puffer', label: 'Schutzpuffer', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'stress', label: 'Fass-Füllstand', init: 65, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'n1',
                  text: 'Seit 6 Wochen häufen sich kleine Dauerbelastungen: langer Pendelweg, neue Software, ständige E-Mails abends und kaum noch Zeit für Freunde. Du merkst, dass du immer dünnhäutiger wirst.',
                  choices: [
                    {
                      text: 'Ich nehme die Daily Hassles als echte Stressoren ernst, schalte Dienst-Mails ab 19 Uhr stumm und plane wieder zwei feste Treffen mit Vertrauten ein.',
                      next: 'n2_good',
                      score: 2,
                      feedback: 'Stark! Du drehst gleichzeitig am Stressor-Zufluss und öffnest dein soziales Ablaufventil.',
                      effects: { puffer: 25, stress: -20 },
                    },
                    {
                      text: '„Es ist ja nichts Dramatisches passiert — ich ignoriere die Erschöpfung und streiche lieber noch Schlaf und Hobbys, um alles wegzuarbeiten.“',
                      next: 'n2_bad',
                      score: 0,
                      feedback: 'Genau so baut sich die Überlastungs-Spirale auf: Schutzfaktoren abbauen, während der Dauerstress weiterläuft.',
                      effects: { puffer: -20, stress: 20 },
                    },
                  ],
                },
                {
                  id: 'n2_good',
                  text: 'Eine Woche später fällt zusätzlich ein Projekttermin vorverlegt an (akuter Stressor). Wie nutzt du deine Schutzfaktoren jetzt?',
                  choices: [
                    {
                      text: 'Ich nutze aktive Problemlösung (Prioritäten mit der Leitung klären, Aufgaben abgeben) statt alles still allein zu tragen, und schütze meinen Schlaf.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Vorbildlich! Selbstwirksamkeit, klare Kommunikation und biologische Erholung halten das System stabil.',
                      effects: { puffer: 25, stress: -15 },
                    },
                    {
                      text: 'Ich arbeite drei Nächte durch — für ein paar Tage wird das schon egal sein.',
                      next: 'end_mid',
                      score: 1,
                      feedback: 'Dein Grundpuffer war gut aufgebaut, aber Schlafentzug senkt die Belastungsschwelle wieder unnötig ab.',
                      effects: { puffer: -10, stress: 15 },
                    },
                  ],
                },
                {
                  id: 'n2_bad',
                  text: 'Nach zwei weiteren Wochen ohne Ausgleich wachst du morgens erschöpft auf und grübelst ständig. Wie stoppst du den Abwärtstrend?',
                  choices: [
                    {
                      text: 'Ich hole mir Rückhalt im Umfeld, bespreche die Überlastung offen mit meiner Vorgesetzten und baue wieder tägliche Erholungsanker ein.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Wichtige Kehrtwende! Rechtzeitig gegensteuern verhindert, dass chronische Belastung in eine Krise kippt.',
                      effects: { puffer: 25, stress: -20 },
                    },
                    {
                      text: 'Ich ziehe mich komplett zurück, weil ich niemanden belasten will.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Rückzug kappt den stärksten externalen Schutzfaktor — genau dann, wenn du ihn am meisten brauchst.',
                      effects: { puffer: -20, stress: 15 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Stark gesteuert! Du hast Daily Hassles ernst genommen, Stressoren begrenzt und innere wie äußere Schutzfaktoren aktiv gepflegt.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gute Einsicht: Du siehst jetzt klar, wie empfindlich die Balance zwischen Dauerstress und Erholungs-Puffern ist.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Das Fass ist fast übergelaufen: Rückzug und Schlafverzicht bauen Schutzfaktoren ab. Probier die Schutz-Strategien direkt noch einmal!',
                  choices: [],
                },
              ],
              hints: ['Daily Hassles ernst nehmen, Erholung und soziale Bindungen schützen, statt sie unter Stress als Erstes zu streichen.'],
              explain: 'Resilienz entsteht im Zusammenspiel aus Stressor-Begrenzung, Problemlösung, Erholung und sozialem Halt.',
            },
          ],
        }),
      },
      {
        id: 'spcl-l3',
        title: 'Diagnostik verstehen: ICD-11 & DSM-5, Komorbidität & Grenzen von Selbstdiagnosen',
        goal: 'Verstehen, wie professionelle klinische Diagnostik nach ICD-11 und DSM-5 arbeitet, was Komorbidität bedeutet und warum Social-Media-Checklisten so leicht in die Irre führen.',
        set: makeSet('spcl-l3-set', now, {
          kind: 'general',
          topic: 'ICD-11, DSM-5, Komorbidität & Selbstdiagnosen',
          intro: '„5 Anzeichen, dass du XY hast!“ — kurze Clips über psychische Störungen erreichen Millionen. Sie können enttabuisieren, führen aber oft zu voreiligen Selbstdiagnosen. Hier lernst du, wie echte klinische Diagnostik funktioniert.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Akte Selbstdiagnose: Viral vs. Klinisch',
            role: 'Diagnostik-Detektiv:in',
            setting: 'Ein virales Video listet alltägliche Eigenheiten als „sicheren Beweis“ für eine psychische Störung auf.',
            goal: 'Wende die Kriterien von ICD-11 & DSM-5 an, durchschaue den Barnum-Effekt und erkenne, warum Differenzialdiagnostik unverzichtbar ist.',
          },
          glossary: [
            { term: 'ICD-11', def: '11. Revision der „International Classification of Diseases“ der Weltgesundheitsorganisation (WHO) — das im DACH-Raum maßgebliche medizinisch-psychologische Diagnosesystem.' },
            { term: 'DSM-5-TR', def: '„Diagnostic and Statistical Manual of Mental Disorders“ der American Psychiatric Association (APA) — vor allem in Forschung und USA verbreitet.' },
            { term: 'Komorbidität', def: 'Das gleichzeitige Vorliegen von zwei oder mehr abgrenzbaren Störungen bei derselben Person (z. B. Angststörung + Depression).' },
            { term: 'Differenzialdiagnostik', def: 'Systematisches Abwägen und Ausschließen alternativer psychischer oder körperlicher Ursachen (z. B. Schilddrüse, Schlafapnoe, Medikamente).' },
            { term: 'Barnum-Effekt', def: 'Psychologisches Phänomen, vage, auf fast jeden Menschen zutreffende Aussagen für hochgradig individuell zutreffend zu halten.' },
          ],
          bites: [
            {
              title: 'ICD-11 & DSM-5: Landkarten statt Stempel',
              text: 'In der Klinischen Psychologie und Medizin schaffen **ICD-11** (WHO, weltweit und im DACH-Raum für das Gesundheitssystem verbindlich) und **DSM-5** (APA, wichtig in der internationalen Forschung) eine gemeinsame Fachsprache. Sie beschreiben **beobachtbare Symptomcluster**, ohne vorschnell über die Ursache zu spekulieren. Ganz wichtig: Ein einzelnes Symptom macht **nie** eine Diagnose! Fachleute prüfen immer vier Säulen gemeinsam:\n1. **Art & Anzahl der Symptome**\n2. **Zeitdauer** (z. B. mindestens 2 Wochen bei Depression, Monate bei vielen Angststörungen)\n3. **Klinisch bedeutsamer Leidensdruck oder Funktionsbeeinträchtigung** (in Beruf, Studium, Beziehungen, Alltag)\n4. **Ausschluss anderer Ursachen** (Differenzialdiagnostik).',
              analogy: 'Husten allein ist keine Diagnose — er kann von trockenem Raumklima, einer harmlosen Erkältung, Asthma oder einer Allergie kommen. Erst Untersuchung, Dauer und Begleitsymptome klären das Bild.',
              takeaway: 'Eine seriöse Diagnose ist kein Etikett für einen Menschen, sondern eine fachliche Arbeitsgrundlage für gezielte Hilfe.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche vier Elemente prüft eine professionelle klinische Diagnostik nach ICD-11 / DSM-5 immer zusammen?',
                options: [
                  'Nur ein kurzes Bauchgefühl im Erstgespräch',
                  'Symptomkriterien, Mindestdauer, Leidensdruck/Funktionsbeeinträchtigung und Differenzialdiagnostik',
                  'Ausschließlich einen Online-Fragebogen mit 5 Fragen',
                ],
                correct: 1,
                why: 'Erst das Zusammenspiel aus Symptomen, Zeitverlauf, realer Alltagseinschränkung und Ausschluss anderer Ursachen erlaubt eine verlässliche Einordnung.',
              },
            },
            {
              title: 'Komorbidität & Differenzialdiagnostik: Warum genaues Hinsehen zählt',
              text: 'In der Realität treten psychische Störungen selten wie im Lehrbuch isoliert auf. **Komorbidität** — also das gleichzeitige Vorliegen mehrerer Störungen, etwa einer Sozialen Angststörung und einer depressiven Episode — ist klinisch sehr häufig. Ebenso wichtig ist die **Differenzialdiagnostik**: Konzentrationsprobleme, Unruhe oder Erschöpfung können von ADHS, Depression, chronischem Schlafmangel, Eisen- oder Vitamin-B12-Mangel oder einer **Schilddrüsenstörung** stammen! Deshalb gehört zu einer gründlichen Abklärung oft auch ein hausärztlicher Check.',
              pitfall: 'Wer ein einzelnes Symptom (z. B. Vergesslichkeit oder Müdigkeit) sofort einer einzigen Störung zuordnet, übersieht leicht körperliche Ursachen oder Begleitbelastungen.',
              takeaway: 'Gleiche Symptome können ganz unterschiedliche Ursachen haben — genau das klärt die Differenzialdiagnostik.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Unter Komorbidität versteht man, dass eine Person niemals zwei psychische Störungen gleichzeitig haben kann.',
                answer: false,
                why: 'Genau umgekehrt! Komorbidität bezeichnet das gleichzeitige Auftreten von zwei oder mehr Störungen — das kommt in der Praxis sogar sehr häufig vor.',
              },
            },
            {
              title: 'Warum Social-Media-Selbstdiagnosen so überzeugend wirken — und oft täuschen',
              text: 'Kurzvideos auf TikTok oder Instagram können Scham abbauen und einen ersten Impuls geben, sich professionell beraten zu lassen. Als Diagnose-Ersatz sind sie jedoch trügerisch:\n- **Barnum-Effekt:** Sätze wie „Du vergisst manchmal, warum du einen Raum betreten hast“ treffen auf fast alle Menschen zu.\n- **Bestätigungsfehler & Algorithmus:** Wer zwei Clips zu einer Störung schaut, bekommt sofort Dutzende weitere ausgespielt — der eigene Eindruck wirkt künstlich bestätigt.\n- **Fehlende Differenzialdiagnostik & Zeitkriterien:** Normale Stressreaktionen werden pathologisiert, während echte körperliche oder andere psychische Ursachen übersehen werden.\nTeste im **Psychologie-Labor (Framing)** auch kurz selbst, wie stark die Verpackung von Aussagen unser Urteil lenkt!',
              contrast: {
                myth: '„Wenn 4 von 5 Punkten aus einem viralen Video auf mich zutreffen, habe ich diese Störung sicher.“',
                reality: 'Virale Checklisten sind keine validierten diagnostischen Interviews. Ein wiederholter Leidensdruck ist ein guter Anlass für ein **professionelles Abklärungsgespräch**, aber kein Beweis für eine bestimmte Diagnose.',
                why: 'Professionelle Diagnostik schützt sowohl vor unnötiger Pathologisierung als auch vor der falschen Behandlung.',
              },
              takeaway: 'Internet-Infos dürfen ein Startpunkt für Neugier und Hilfesuche sein — die Diagnose gehört in qualifizierte Hände.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Was beschreibt der Barnum-Effekt im Zusammenhang mit Online-Symptombeschreibungen?',
                options: [
                  'Dass vage, allgemeinmenschliche Aussagen (z. B. „manchmal gestresst oder abgelenkt sein“) als hochspezifischer Beweis für eine eigene Störung erlebt werden',
                  'Dass ICD-11 und DSM-5 genau identisch aufgebaut sind',
                  'Dass man Symptome grundsätzlich ignorieren sollte',
                ],
                correct: 0,
                why: 'Je vager und alltäglicher eine Beschreibung ist, desto mehr Menschen nicken spontan — obwohl sie kaum zwischen gesund und krank unterscheidet.',
              },
            },
          ],
          figures: [
            {
              caption: 'Professionelle klinische Diagnostik folgt einem strukturierten Prüfprozess statt schneller Checklisten.',
              diagram: {
                type: 'flow',
                title: 'Weg zur seriösen Diagnose',
                steps: [
                  'Ausführliche Anamnese & Gespräch',
                  'Symptome, Dauer & Leidensdruck prüfen',
                  'Differenzialdiagnostik (inkl. Körper-Check)',
                  'Komorbiditäten & Therapieplan ableiten',
                ],
                highlight: 'Differenzialdiagnostik (inkl. Körper-Check)',
              },
            },
            {
              caption: 'ICD-11, DSM-5 und Social-Media-Checklisten im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Klinische Diagnostik vs. Social-Media-Clip',
                columns: [
                  {
                    title: 'ICD-11 & DSM-5 (Fachlich)',
                    items: ['Validierte Kriterien & Zeitdauer', 'Prüft Leidensdruck & Funktion', 'Schließt körperliche Ursachen aus', 'Erfasst Komorbiditäten sauber'],
                  },
                  {
                    title: 'Social-Media-Checkliste',
                    items: ['Oft vage Barnum-Aussagen', 'Kein Kontext, keine Dauerprüfung', 'Algorithmus verstärkt Bias', 'Risiko von Fehleinschätzung'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Mia (22) sieht mehrere Kurzvideos über ADHS („Du prokrastinierst, vergisst Schlüssel und bist abends müde? Dann hast du ADHS!“). Sie erkennt sich wieder und überlegt, ob sie sich jetzt selbst als ADHS-Betroffene einordnen soll. Wie gehst du das Schritt für Schritt an?',
            steps: [
              'Anliegen ernst nehmen: Mias Erschöpfung und Konzentrationsprobleme sind real — es ist gut, dass sie hinschaut.',
              'Video-Kriterien kritisch prüfen: Schlüssel vergessen, abends müde sein und Prokrastinieren sind unspezifische Barnum-Alltagsphänomene ohne Prüfung von Beginn in der Kindheit, Schweregrad und Funktionsbeeinträchtigung.',
              'Differenzialdiagnostik bedenken: Konzentrationsprobleme können ebenso von Schlafmangel, Prüfungsstress, Eisen-/Schilddrüsenwerten, Angst oder Depression stammen.',
              'Konstruktiver nächster Schritt: Beobachtungen (seit wann, in welchen Lebensbereichen, wie stark belastend) notieren und hausärztlich sowie bei einer psychotherapeutischen oder psychiatrischen Fachstelle abklären lassen.',
            ],
            answer: 'Das Video als Anlass zum Beobachten nutzen, aber erst durch professionelle Differenzialdiagnostik (inkl. körperlicher Abklärung & Lebensgeschichte) Klarheit gewinnen.',
          },
          labs: [
            {
              type: 'psychLab',
              mode: 'bias',
              preset: 'framing',
              experiment: 'Framing-Effekt',
              ask: 'Erlebe kurz im Labor, wie stark schon die reine sprachliche Verpackung derselben Fakten dein Urteil beeinflusst — ein Grund, warum suggestive Social-Media-Clips so überzeugend wirken!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'spotError',
              afterBite: 0,
              prompt: 'Finde den entscheidenden diagnostischen Fehler in diesem Gedankengang.',
              context: 'Leon möchte herausfinden, warum er seit drei Wochen antriebslos und unkonzentriert ist.',
              steps: [
                'Leon bemerkt, dass seine Erschöpfung schon über zwei Wochen anhält und ihn im Studium deutlich einschränkt.',
                'Er notiert seine Symptome und fragt sich, ob dahinter eine psychische oder körperliche Ursache stecken könnte.',
                'Nach einem 45-Sekunden-Video mit 4 allgemeinen Aussagen steht für ihn fest: „Damit ist die Diagnose eindeutig bewiesen — ein Arzt- oder Erstgespräch brauche ich nicht.“',
                'Für eine fundierte Einordnung sind Zeitverlauf, Differenzialdiagnostik und ein fachliches Gespräch entscheidend.',
              ],
              errorIndex: 2,
              fixes: [
                'Ein kurzes Video liefert keine valide Diagnose: Es prüft weder Schweregrad noch körperliche Ursachen (z. B. Schilddrüse/Eisen) oder Komorbiditäten — dafür ist ein fachliches Erstgespräch nötig.',
                'Man sollte Erschöpfung grundsätzlich gar nicht beachten.',
                'Diagnosen stellt man nur anhand eines einzigen Symptoms.',
              ],
              correctFix: 0,
              hints: ['Welche Schritte der klinischen Diagnostik überspringt Leon in Schritt 3 komplett?'],
              explain: 'Erst Anamnese, Kriterienprüfung, Leidensdruck und Differenzialdiagnostik ergeben eine belastbare Diagnose.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Aussage dem passenden diagnostischen Konzept zu.',
              groups: ['ICD-11 / DSM-5 Kriterium', 'Komorbidität', 'Differenzialdiagnostik', 'Barnum- / Bias-Falle'],
              items: [
                { text: 'Vor einer psychischen Diagnose per Blutbild prüfen, ob eine Schilddrüsenunterfunktion die Müdigkeit erklärt', group: 2 },
                { text: 'Eine Patientin erfüllt gleichzeitig die Kriterien einer Panikstörung und einer mittelgradigen Depression', group: 1 },
                { text: 'Prüfen, ob Symptome über die erforderliche Mindestdauer anhalten und den Alltag spürbar beeinträchtigen', group: 0 },
                { text: '„Wenn du manchmal zu viel nachdenkst und dir Sorgen machst, hast du definitiv diese Störung!“', group: 3 },
                { text: 'Sorgfältig abgrenzen, ob Schlafstörungen Folge von Stress, Koffein, Schichtdienst oder einer Depression sind', group: 2 },
                { text: 'Nach zwei Likes zeigt der Feed 20 weitere Videos derselben Diagnose, was die eigene Vermutung scheinbar bestätigt', group: 3 },
              ],
              hints: ['Ausschließen anderer Ursachen = Differenzialdiagnostik; gleichzeitiges Auftreten = Komorbidität.'],
              explain: 'Wer diese vier Konzepte trennt, kann seriöse Gesundheitsinfos sicher von irreführenden Trends unterscheiden.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 2,
              sourceTitle: 'Social-Media-Post: „5 geheime Zeichen, dass du sicher eine Angststörung hast!“',
              prompt: 'Seziere diesen viralen Post! Markiere Textstellen mit **Barnum-Aussage**, **fehlender Differenzialdiagnostik** oder **voreiliger Diagnose**.',
              tags: [
                { id: 'barnum', label: 'Barnum-Aussage', color: '#d97706' },
                { id: 'diff', label: 'Fehlende Abgrenzung', color: '#0284c7' },
                { id: 'rush', label: 'Voreilige Diagnose', color: '#e11d48' },
              ],
              markup:
                'Achtung, mach den Schnelltest: [[Du machst dir vor wichtigen Terminen manchmal Gedanken|barnum|Völlig normale, allgemeinmenschliche Aufregung]] und [[hast nach drei Tassen Kaffee schon mal Herzklopfen gespürt|diff|Koffein oder körperliche Ursachen werden gar nicht ausgeschlossen]]? Und [[du fühlst dich nach einer stressigen Woche abends erschöpft|barnum|Trifft auf fast alle Menschen zu]]? Wenn mindestens zwei Punkte zutreffen, [[hast du zu 100 Prozent eine klinische Angststörung und brauchst keinen Arzt mehr|rush|Weder Dauer, Leidensdruck noch fachliche Diagnostik wurden geprüft]].',
              hints: ['Suche nach sehr allgemeinen Alltagsgefühlen (Barnum), ignorierten körperlichen Faktoren (Kaffee) und der absoluten 100-%-Diagnose.'],
              explain: 'Typische Online-Schnelltests mischen normale Alltagsgefühle mit fehlender Ursachenprüfung und ziehen unzulässige 100-%-Schlüsse.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über ICD-11, DSM-5 und klinische Diagnostik sind fachlich richtig?',
              options: [
                'Im deutschsprachigen Gesundheitssystem ist die ICD-Klassifikation der WHO (Übergang von ICD-10 auf ICD-11) die verbindliche Grundlage.',
                'Eine Diagnose beschreibt ein klinisches Muster, um passende Hilfe zu finden — sie definiert nicht den Wert eines Menschen.',
                'Online-Informationen können hilfreich sein, um Worte für eigenes Erleben zu finden und ein professionelles Gespräch vorzubereiten.',
                'Wenn zwei Störungen gleichzeitig auftreten, hat der Diagnostiker automatisch einen Fehler gemacht.',
              ],
              correct: [0, 1, 2],
              hints: ['Denk an den Begriff Komorbidität — ist gleichzeitiges Auftreten ein Fehler oder klinisch häufig?'],
              explain: 'Komorbidität ist klinisch sehr häufig; ICD-11 und DSM-5 liefern strukturierte Kriterien, ersetzen aber nie den Menschen hinter der Diagnose.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Deine Freundin Clara schickt dir einen viralen „Selbsttest“ und ist völlig aufgelöst, weil sie sich darin wiedererkennt. Begleite sie sachlich und einfühlsam!',
              start: 'c1',
              meters: [
                { id: 'sicherheit', label: 'Diagnostische Klarheit', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'vertrauen', label: 'Vertrauen', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'c1',
                  text: 'Clara schreibt: „Ich habe gerade 5 Videos geschaut — ich bin oft müde, vergesse ständig Termine und kann abends nicht abschalten. Ich habe jetzt garantiert diese Störung! Was soll ich nur tun?“',
                  choices: [
                    {
                      text: '„Erst mal gut, dass du mir sagst, wie belastet du gerade bist! Solche kurzen Videos können aber keine Diagnose stellen, weil Müdigkeit und Unruhe viele Ursachen haben können — lass uns kurz sortieren, seit wann das so ist und was ein sinnvoller nächster Schritt wäre.“',
                      next: 'c2_good',
                      score: 2,
                      feedback: 'Perfekte Mischung aus Empathie und fachlicher Ruhe! Du nimmst ihren Leidensdruck ernst, ohne die Selbstdiagnose zu bestätigen.',
                      effects: { sicherheit: 25, vertrauen: 25 },
                    },
                    {
                      text: '„Ach Quatsch, du bildest dir das nur ein, lösch einfach die App und stell dich nicht so an.“',
                      next: 'c2_bad',
                      score: 0,
                      feedback: 'Du entwertest ihre echte Erschöpfung — selbst wenn das Video nicht diagnostisch ist, bleibt ihr Leidensdruck real.',
                      effects: { sicherheit: 0, vertrauen: -25 },
                    },
                  ],
                },
                {
                  id: 'c2_good',
                  text: 'Clara antwortet: „Das stimmt, es geht mir tatsächlich schon seit zwei Monaten so und ich schaffe mein Studium kaum noch. Aber wo fängt man überhaupt an?“',
                  choices: [
                    {
                      text: '„Schreib dir kurz auf, welche Beschwerden du seit wann hast und wie sie dich im Alltag einschränken. Ein guter erster Schritt ist ein hausärztlicher Check (z. B. Blutwerte/Schilddrüse) plus eine psychotherapeutische Sprechstunde — wenn du magst, suchen wir gemeinsam Nummern heraus.“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Hervorragend! Du verbindest Differenzialdiagnostik, konkrete Vorbereitung und empathische Unterstützung.',
                      effects: { sicherheit: 25, vertrauen: 25 },
                    },
                    {
                      text: '„Mach einfach noch drei Online-Tests aus dem Internet — wenn alle dasselbe sagen, wissen wir es sicher.“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Mehrere unvalidierte Online-Tests verstärken nur den Bestätigungsfehler und ersetzen keine Differenzialdiagnostik.',
                      effects: { sicherheit: -20, vertrauen: 0 },
                    },
                  ],
                },
                {
                  id: 'c2_bad',
                  text: 'Clara reagiert verletzt: „Ich bilde mir das nicht ein, ich bin wirklich am Ende.“ Wie lenkst du das Gespräch hilfreich um?',
                  choices: [
                    {
                      text: '„Tut mir leid, ich wollte deine Erschöpfung nicht kleinreden! Ich meinte nur, dass ein Kurzvideo nicht klären kann, was dahintersteckt — ein hausärztlicher Check und eine professionelle Sprechstunde bringen dir echte Klarheit.“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Gute Reparatur! Du trennst sauber zwischen echtem Leidensdruck und der fehlenden Aussagekraft von Social-Media-Clips.',
                      effects: { sicherheit: 20, vertrauen: 20 },
                    },
                    {
                      text: '„Na dann hast du die Störung wohl wirklich, ich bin ja kein Arzt.“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Weder Abwertung noch blinde Bestätigung helfen Clara weiter.',
                      effects: { sicherheit: -15, vertrauen: -10 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Top gelöst! Du hast Clara ernst genommen, vor vorschneller Selbstdiagnose geschützt und den Weg zu seriöser Differenzialdiagnostik geebnet.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtiger Lernpunkt: Echte Belastung immer ernst nehmen, aber die diagnostische Einordnung stets Profis überlassen.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Das Gespräch blieb zwischen Abwertung und Verunsicherung hängen — probier noch einmal die Balance aus Empathie und klarer Diagnostik-Einordnung!',
                  choices: [],
                },
              ],
              hints: ['Leidensdruck immer anerkennen, aber statt Online-Test zu medizinischer & psychotherapeutischer Abklärung ermutigen.'],
              explain: 'Gute Psychoedukation validiert das Erleben („Es ist gut, dass du hinschaust“) und trennt es sauber von einer fachlichen Diagnose.',
            },
          ],
        }),
      },
    ],
    test: makeSet('spcl-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest 1: Grundlagen & Diagnostik',
      intro: 'Prüfe dein Verständnis zu Kontinuum-Modell, Biopsychosozialem Modell, Vulnerabilität & Resilienz sowie ICD-11-/DSM-5-Diagnostik.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jeden Faktor der richtigen Kategorie im biopsychosozialen Modell zu.',
          groups: ['Biologisch', 'Psychologisch', 'Sozial'],
          items: [
            { text: 'Chronischer Schlafmangel und hormonelle Dysbalance', group: 0 },
            { text: 'Katastrophisierendes Grübeln und niedrige Selbstwirksamkeit', group: 1 },
            { text: 'Unterstützender Freundeskreis und sicherer Arbeitsplatz', group: 2 },
            { text: 'Genetische Veranlagung für hohe Stresssensitivität', group: 0 },
          ],
          hints: ['Körper = Bio; Denken/Fühlen = Psycho; Umfeld/Beziehungen = Sozial.'],
        },
        {
          type: 'order',
          prompt: 'Bringe die Schritte einer professionellen klinischen Diagnostik in die logischste Reihenfolge.',
          items: [
            'Ausführliche Anamnese (aktuelle Beschwerden & Lebensgeschichte erfassen)',
            'Symptomkriterien, Mindestdauer und Leidensdruck / Alltagseinschränkung prüfen',
            'Differenzialdiagnostik durchführen (körperliche & andere psychische Ursachen ausschließen)',
            'Mögliche Komorbiditäten klären und individuellen Behandlungsplan ableiten',
          ],
          hints: ['Erst breit zuhören, dann Kriterien & Dauer prüfen, dann Alternativen ausschließen, zuletzt Gesamtplan erstellen.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde die fachlich falsche Aussage über das Vulnerabilitäts-Stress-Modell.',
          steps: [
            'Eine individuelle Vulnerabilität beschreibt eine erhöhte Empfindlichkeit gegenüber Belastungen.',
            'Schutzfaktoren wie verlässliche Beziehungen und gute Erholung heben die Belastungsschwelle an.',
            'Wer familiär vorbelastet ist, wird zwangsläufig psychisch erkranken — Schutzfaktoren können daran nichts ändern.',
            'Auch anhaltende Alltagsbelastungen (Daily Hassles) können ohne Regeneration das Stresssystem überfordern.',
          ],
          errorIndex: 2,
          fixes: [
            'Vulnerabilität ist eine Wahrscheinlichkeit, kein Schicksal: Starke Schutzfaktoren und gute Lebensbedingungen können sie wirksam abpuffern.',
            'Daily Hassles haben überhaupt keinen Einfluss auf die Psyche.',
            'Soziale Beziehungen gelten als Risikofaktor.',
          ],
          correctFix: 0,
          hints: ['Gibt es im Vulnerabilitäts-Stress-Modell einen unausweichlichen Automatismus?'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei zentralen Fachbegriffe aus Stufe 1.',
          text: 'Das gleichzeitige Vorliegen zweier psychischer Störungen nennt man {{1}}; das systematische Ausschließen anderer körperlicher oder psychischer Ursachen heißt {{2}}; vage Aussagen, in denen sich fast jeder wiederfindet, nutzen den {{3}}.',
          gaps: [['Komorbidität'], ['Differenzialdiagnostik', 'Differentialdiagnostik'], ['Barnum-Effekt', 'Barnum Effekt']],
          distractors: ['Resilienz', 'Psychoedukation'],
          hints: ['1: Co- + Morbidität; 2: Abgrenzungs-Diagnostik; 3: benannt nach einem Zirkus-Showmaster.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über psychische Gesundheit und Diagnostik sind wissenschaftlich korrekt?',
          options: [
            'Psychische Gesundheit liegt auf einem Kontinuum und schließt normale Trauer oder vorübergehenden Stress nicht aus.',
            'ICD-11 (WHO) und DSM-5 (APA) sind internationale deskriptive Klassifikationssysteme.',
            'Online-Clips können zur Enttabuisierung beitragen, ersetzen aber niemals eine professionelle Diagnostik.',
            'Eine psychische Diagnose beweist automatisch, dass ein Mensch schwach oder selbst schuld ist.',
          ],
          correct: [0, 1, 2],
          hints: ['Drei Aussagen entsprechen moderner klinischer Psychologie, eine ist reines Stigma.'],
        },
      ],
    }),
    project: {
      title: 'Stufen-Projekt 1: Biopsychosoziale Fallanalyse & Check-Guide',
      brief: 'Erstelle eine strukturierte, entstigmatisierende Orientierungshilfe für eine fiktive (oder eigene alltägliche) Belastungssituation — streng edukativ, ohne Selbstdiagnose.',
      steps: [
        'Biopsychosoziale Landkarte: Beschreibe für eine konkrete Belastungsphase je 2 mögliche Faktoren auf der biologischen, psychologischen und sozialen Ebene und erkläre eine Wechselwirkung dazwischen.',
        'Waagschale Risiko vs. Schutz: Liste 3 realistische Stressoren (inkl. Daily Hassles) und mindestens 3 stärkende Schutzfaktoren (internal & external), die das „Regenfass“ entlasten.',
        'Faktencheck gegen Selbstdiagnose: Formuliere 3 Prüffragen, mit denen man ein virales Social-Media-Video über psychische Störungen kritisch hinterfragt (Dauer, Leidensdruck, Differenzialdiagnostik/Barnum-Effekt).',
        'Klare Grenze & nächster Schritt: Notiere einen kurzen, respektvollen Satz, der klarstellt, wann und wo professionelle Abklärung sinnvoll ist.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Saubere Zuordnung auf Bio-, Psycho- und Sozial-Ebene inkl. Wechselwirkung', points: 3 },
        { criterion: 'Konkrete Trennung von Stressoren und internalen/externalen Schutzfaktoren', points: 3 },
        { criterion: 'Drei treffende Prüffragen gegen voreilige Internet-Selbstdiagnosen', points: 2 },
        { criterion: 'Empathischer, entstigmatisierender Ton mit klarer Abgrenzung zu professioneller Diagnostik', points: 2 },
      ],
      solution:
        'Beispiel-Orientierungshilfe (Belastungsphase im Prüfungssemester):\n1. Biopsychosoziale Landkarte:\n- Biologisch: Nur 5,5 Stunden Schlaf pro Nacht, hoher Koffeinkonsum abends.\n- Psychologisch: Strenger Perfektionismus („Eine 2 ist ein Versagen“), abendliches Grübeln.\n- Sozial: Kaum Kontakt zum Freundeskreis, WG-Konflikt wegen Lärm.\n- Wechselwirkung: Der WG-Konflikt (sozial) verstärkt Grübeln (psychologisch), was den Schlaf stört (biologisch) und tagsüber gereizter macht.\n2. Waagschale Risiko vs. Schutz:\n- Stressoren/Daily Hassles: Lärm, Zeitdruck, ständige Handy-Nachrichten.\n- Schutzfaktoren: Internal (realistischer Lernplan, kurze Atem-Pausen); External (fester wöchentlicher Spaziergang mit einer Freundin, Lernen in der ruhigen Bibliothek).\n3. 3 Prüffragen für virale Clips:\n- Beschreibt das Video spezifische Symptome oder nur allgemeine Barnum-Alltagsgefühle?\n- Werden Mindestdauer (Wochen/Monate) und echte Alltagseinschränkungen berücksichtigt?\n- Wurden körperliche oder andere psychische Ursachen (Differenzialdiagnostik) bedacht?\n4. Klare Grenze: Wenn Erschöpfung, Schlafprobleme oder Niedergeschlagenheit länger als 2 Wochen anhalten oder den Alltag stark einschränken, ist ein Check bei Hausarztpraxis oder psychotherapeutischer Sprechstunde der richtige nächste Schritt.',
    },
  };

  // =========================================================================
  // STUFE 2: Angststörungen, Phobien & Zwang
  // =========================================================================
  const s2: Stage = {
    id: 'spcl-st2',
    name: 'Stufe 2: Angststörungen, Phobien & Zwang',
    goal: 'Schützende Realangst von klinischen Angststörungen abgrenzen, den Teufelskreis der Angst und Panik verstehen, die Vermeidungsfalle und Exposition (Habituation / Erwartungsverletzung) durchschauen sowie Zwangsstörungen (OCD) samt ERP-Prinzip entmystifizieren.',
    sheet: `# Klinische Psychologie Stufe 2 – Spickzettel

- **Normale Angst vs. Angststörung:** Angst ist ein lebenswichtiges Frühwarnsystem (**Sympathikus** aktiviert Kampf/Flucht: schneller Puls, flachere Atmung, Schweiß, Muskelspannung; **Parasympathikus** bremst danach wieder ab). Eine **Angststörung** liegt vor, wenn der Alarm unverhältnismäßig stark, zu häufig oder ohne reale Gefahr auslöst, über Monate anhält und durch Vermeidung den Alltag stark einschränkt.
- **Teufelskreis der Angst (Margraf & Schneider):** Auslöser / harmloses Körpergefühl → Fokussierte Wahrnehmung (Herzklopfen, Schwindel) → **Katastrophengedanke** („Ich ersticke / bekomme einen Herzinfarkt!“) → Angst schießt hoch → noch mehr Adrenalin → noch stärkere Körpersymptome.
- **Panikattacke:** Plötzliche, intensive Angstwelle (Höhepunkt meist innerhalb von Minuten). Sie fühlt sich extrem bedrohlich an, ist aber **körperlich ungefährlich** und flacht von selbst wieder ab — denn der Körper kann maximalen Adrenalin-Alarm nicht endlos aufrechterhalten.
- **Phobien & die Vermeidungsfalle:** Bei **Spezifischen Phobien** (z. B. Höhe, Spinnen, Blut/Spritzen) oder der **Sozialen Angststörung** (intensive Angst vor negativer Bewertung) bringt **Vermeidung** oder **Sicherheitsverhalten** zwar sofort kurze Erleichterung (**negative Verstärkung**), verhindert aber die korrigierende Erfahrung — langfristig wächst die Angst.
- **Exposition & Habituation / Erwartungsverletzung:** In der **Expositionstherapie** (gestuft oder konfrontativ, ohne Sicherheitsverhalten) bleibt man so lange in der Situation, bis die Angst von selbst abklingt (**Habituation**) und das Gehirn neu lernt: „Die befürchtete Katastrophe tritt nicht ein, und ich halte die Angst aus“ (**inhibitorisches Lernen / Erwartungsverletzung**).
- **Zwangsstörungen (OCD) — Mythen vs. Realität:** OCD ist keine harmlose „Ordnungsliebe“, sondern eine sehr belastende Störung aus **Zwangsgedanken** (aufdringliche, **ich-dystone** Intrusionen — dem eigenen Willen widersprechend) und **Zwangshandlungen** (offene Rituale wie Waschen/Prüfen oder verdeckte mentale Rituale wie Zählen/Neutralisieren).
- **ERP-Prinzip (Exposition mit Reaktionsverhinderung):** Goldstandard bei OCD: sich dem Auslöser/Zwangsgedanken stellen, **ohne** die Zwangshandlung oder Rückversicherung auszuführen — so verliert der Gedanke Schritt für Schritt seine Alarmkraft.`,
    lessons: [
      {
        id: 'spcl-l4',
        title: 'Normale Angst vs. Angststörung: Der Teufelskreis der Angst & Panikattacken',
        goal: 'Die biologische Schutzfunktion der Angst verstehen, den Teufelskreis der Angst erklären und eine Panikattacke sachlich einordnen.',
        set: makeSet('spcl-l4-set', now, {
          kind: 'general',
          topic: 'Angst, Teufelskreis der Angst & Panikattacken',
          intro: 'Angst ist kein Konstruktionsfehler unseres Gehirns, sondern ein uralter Schutzmechanismus. Warum schlägt dieser Rauchmelder manchmal mitten in der harmlosen U-Bahn Alarm — und wie dreht sich der Teufelskreis der Angst?',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Fehlalarm im Körper: Den Rauchmelder verstehen',
            role: 'Psychoedukations-Guide',
            setting: 'Mitten im Supermarkt rast plötzlich das Herz, die Hände kribbeln, Luft scheint knapp — ist das ein medizinischer Notfall oder der Teufelskreis der Angst?',
            goal: 'Entschlüssele die Sympathikus-Reaktion, durchschaue den Angstkreislauf und trenne Realangst sauber von einer klinischen Angststörung.',
          },
          hook: {
            title: 'Erst kurz überlegen: Warum rast dein Herz bei Angst?',
            text: 'Stell dir vor, du springst im letzten Moment vor einem heranrasenden Fahrrad zur Seite. Sofort rast dein Herz, die Atmung wird schneller, deine Muskeln spannen sich an. Warum macht dein Körper das?',
            analogy: 'Wie ein perfekt eingestellter Rauchmelder plus Notstromaggregat: Maximale Energie in Sekundenbruchteilen für Kampf oder Flucht.',
            check: {
              type: 'choice',
              q: 'Was ist der biologische Sinn von Herzrasen und schnellerer Atmung bei akuter Angst?',
              options: [
                'Der Körper kollabiert sofort und verliert jede Kraft',
                'Der Sympathikus pumpt mehr Sauerstoff und Blut in große Muskeln, um dich blitzschnell vor Gefahr zu schützen',
                'Das Gehirn schaltet das Bewusstsein aus',
              ],
              correct: 1,
              why: 'Genau! Herzrasen und flachere Atmung sind Überlebens-Hilfen des Sympathikus — bei einer Panikattacke läuft genau dieses gesunde Programm nur ohne reale äußere Gefahr ab!',
            },
          },
          glossary: [
            { term: 'Sympathikus', def: 'Aktivierender Teil des vegetativen Nervensystems (Gaspedal): löst bei Gefahr die Kampf-oder-Flucht-Reaktion aus (Puls↑, Atmung↑, Adrenalin↑).' },
            { term: 'Parasympathikus', def: 'Beruhigender Teil des vegetativen Nervensystems (Bremse): fährt Puls und Erregung nach dem Alarm wieder herunter.' },
            { term: 'Teufelskreis der Angst', def: 'Psychophysiologisches Modell (Margraf & Schneider): Harmlose Körperempfindungen werden katastrophisierend gedeutet → Angst & Adrenalin steigen → stärkere Symptome.' },
            { term: 'Panikattacke', def: 'Plötzlicher, intensiver Angstschub mit starken Körpersymptomen, der binnen Minuten seinen Höhepunkt erreicht und von selbst wieder abklingt.' },
            { term: 'Erwartungsangst', def: 'Die „Angst vor der Angst“ — anhaltende Sorge vor der nächsten Panikattacke, die oft zu sozialem Rückzug und Vermeidung führt.' },
          ],
          bites: [
            {
              title: 'Schützende Realangst vs. Klinische Angststörung',
              text: 'Ohne Angst hätte die Menschheit kaum überlebt: Sie warnt uns am steilen Abgrund oder im Straßenverkehr. Biologisch schaltet dabei der **Sympathikus** (unser inneres Gaspedal) Adrenalin frei; danach bremst der **Parasympathikus** den Körper wieder herunter. Von einer **Angststörung** spricht man nach ICD-11 erst, wenn der innere Rauchmelder **unverhältnismäßig stark oder ohne reale Gefahr** anspringt, die Angst über längere Zeit (meist Monate) wiederkehrt, erheblichen **Leidensdruck** auslöst und durch Vermeidung Beruf, Beziehungen oder Bewegungsfreiheit einschränkt.',
              analogy: 'Ein gesunder Rauchmelder piept bei echtem Feuer; bei einer Angststörung schlägt er schon beim Wasserdampf einer heißen Dusche vollen Alarm.',
              takeaway: 'Ziel in der Klinischen Psychologie ist nie „null Angst“ — sondern ein gut kalibrierter Alarm, der das Leben nicht einengt.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Woran lässt sich eine klinische Angststörung am ehesten von normaler Realangst unterscheiden?',
                options: [
                  'Bei normaler Angst spürt man niemals Herzklopfen',
                  'Bei einer Angststörung ist die Angst dauerhaft unverhältnismäßig zur realen Gefahr und schränkt durch Leidensdruck und Vermeidung den Alltag deutlich ein',
                  'Eine Angststörung tritt ausschließlich nachts auf',
                ],
                correct: 1,
                why: 'Körpersymptome sind bei beiden ähnlich — entscheidend sind Verhältnismäßigkeit, Dauer, Leidensdruck und Alltagseinschränkung.',
              },
            },
            {
              title: 'Der Teufelskreis der Angst: Wenn Gedanken das Gaspedal durchdrücken',
              text: 'Wie wird aus normalem Herzklopfen (z. B. nach Treppensteigen, wenig Schlaf oder Kaffee) eine volle Panikwelle? Das berühmte Modell von **Margraf & Schneider** zeigt den **Teufelskreis der Angst**:\n1. **Auslöser** (innerer Reiz wie Herzstolpern oder äußerer Reiz wie volle U-Bahn)\n2. **Wahrnehmung** von Körperempfindungen (Puls steigt, Enge in der Brust, leichter Schwindel)\n3. **Katastrophengedanke** („Das ist ein Herzinfarkt! Ich ersticke oder falle gleich in Ohnmacht!“)\n4. **Angst steigt sprunghaft** → das Gehirn meldet echte Lebensgefahr → **mehr Adrenalin**\n5. **Körpersymptome verstärken sich** → scheinbarer „Beweis“ für die Katastrophe!',
              contrast: {
                myth: '„Bei einer Panikattacke steigt die Angst immer weiter an, bis ich irgendwann ohnmächtig werde oder einen Herzinfarkt bekomme.“',
                reality: 'Eine Panikattacke ist **extrem unangenehm, aber körperlich ungefährlich**. Bei Panik steigt der Blutdruck leicht an — für eine Ohnmacht müsste er jedoch abfallen (Ausnahme: spezifische Blut-Spritzen-Verletzungs-Phobie!). Zudem regelt der Parasympathikus den Alarm nach dem Höhepunkt zuverlässig wieder herunter.',
                why: 'Erst die katastrophisierende Bewertung („Lebensgefahr!“) hält das Gaspedal gedrückt — wer den Mechanismus kennt, nimmt der Spirale den Brennstoff.',
              },
              takeaway: 'Zwischen Körpergefühl und Panik liegt immer die Bewertung — der Katastrophengedanke ist das Zündholz im Teufelskreis.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im Teufelskreis der Angst verstärkt erst die katastrophisierende Bewertung harmloser Körpersignale die Adrenalinausschüttung und damit die Symptome.',
                answer: true,
                why: 'Genau! Die körperlichen Empfindungen selbst sind harmlos, doch der Gedanke „Lebensgefahr!“ feuert den Sympathikus immer weiter an.',
              },
            },
            {
              title: 'Panikattacke & Erwartungsangst: Was im Akutfall wirklich hilft',
              text: 'Nach einer ersten heftigen Panikattacke entsteht oft **Erwartungsangst** („Angst vor der Angst“): Betroffene scannen ständig ihren Puls (**Hypervigilanz**) und meiden Orte, an denen Flucht schwer scheint (z. B. Züge, Supermärkte — dies kann in eine **Agoraphobie** münden). Wichtig: Bei erstmaligen Brustschmerzen oder Atemnot gehört immer eine **einmalige ärztliche Abklärung** dazu, um körperliche Ursachen sicher auszuschließen! Steht fest, dass das Herz gesund ist, helfen im Akutfall:\n- **Benennen statt bekämpfen:** „Das ist eine Panikwelle, ein Fehlalarm des Sympathikus — unangenehm, aber ungefährlich und vorübergehend.“\n- **Ruhiges, längeres Ausatmen** (gegen Hyperventilation, aktiviert den Parasympathikus).\n- **Im Hier und Jetzt bleiben** (z. B. Boden unter den Füßen spüren, Gegenstände im Raum benennen) statt panisch zu fliehen.',
              pitfall: 'Schnelles, heftiges Luftholen (**Hyperventilation**) senkt das CO₂ im Blut und löst dadurch erst recht Schwindel, Kribbeln und Luftnot-Gefühl aus — ruhiges, langsames Ausatmen beruhigt den Kreislauf wieder!',
              takeaway: 'Eine Panikwelle ist wie eine Meereswelle: Wer dagegen ankämpft, gerät außer Atem — wer sie benennt und ruhig ausatmet, spürt, wie sie abflacht.',
              check: {
                type: 'choice',
                q: 'Warum verstärkt hastiges, übermäßiges Tief-Einatmen (Hyperventilation) bei einer Panikattacke oft Schwindel und Kribbeln?',
                options: [
                  'Weil dabei zu viel CO₂ abgeatmet wird, was harmloses, aber unangenehmes Kribbeln und Benommenheit auslöst',
                  'Weil die Lunge bei Angst gar keinen Sauerstoff mehr aufnehmen kann',
                  'Weil der Parasympathikus dadurch sofort zu stark bremst',
                ],
                correct: 0,
                why: 'Genau! Hyperventilation verschiebt kurzfristig das CO₂-Gleichgewicht im Blut — langsames, verlängertes Ausatmen normalisiert Atmung und Schwindel.',
              },
            },
          ],
          figures: [
            {
              caption: 'Normale Realangst schützt — eine Angststörung schlägt unverhältnismäßig Alarm und engt das Leben ein.',
              diagram: {
                type: 'compare',
                title: 'Schützende Realangst vs. Angststörung',
                columns: [
                  {
                    title: 'Normale Realangst',
                    items: ['Angemessen zur realen Gefahr', 'Klingt ab, sobald Gefahr vorbei ist', 'Schützt & fokussiert Handeln', 'Alltag bleibt frei gestaltbar'],
                  },
                  {
                    title: 'Klinische Angststörung',
                    items: ['Fehlalarm ohne reale Gefahr', 'Anhaltend über Monate', 'Starker Leidensdruck & Erwartungsangst', 'Vermeidung schränkt Alltag stark ein'],
                  },
                ],
              },
            },
            {
              caption: 'Der Teufelskreis der Angst nach Margraf & Schneider: Katastrophengedanken verstärken die Körperreaktion.',
              diagram: panicCycleDiagram,
            },
          ],
          example: {
            problem: 'Timo (ärztlich rundum herzgesund) trinkt zwei starke Espressi und spürt in der vollen S-Bahn deutliches Herzklopfen. Sofort schießt ihm der Gedanke ein: „Mein Herz rast — gleich kippe ich um!“ Wie lässt sich der Teufelskreis Schritt für Schritt unterbrechen?',
            steps: [
              'Körpersignal realistisch einordnen: „Ich habe zwei Espressi getrunken und es ist warm hier — Herzklopfen ist ein ganz normales Körpersignal, kein Herzinfarkt.“',
              'Katastrophengedanken entlarven: Erkennen, dass der Gedanke „Gleich kippe ich um!“ der eigentliche Adrenalin-Verstärker ist.',
              'Parasympathikus aktivieren: Nicht flach hecheln, sondern ruhig ein- und bewusst länger ausatmen (z. B. 4 Sekunden ein, 6 Sekunden aus) und beide Füße fest am Boden spüren.',
              'Welle abwarten statt fluchtartig auszusteigen: Die S-Bahn-Fahrt bis zur geplanten Station beenden, damit das Gehirn erlebt, dass die Angst von selbst abklingt.',
            ],
            answer: 'Harmlose Ursache benennen, Katastrophengedanken stoppen, ruhig verlängert ausatmen und in der Situation bleiben, bis die Welle abflacht.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum ist es langfristig so wertvoll, dass Timo (sofern gesundheitlich abgeklärt) in der S-Bahn bleibt, statt an der nächsten Haltestelle hinauszustürzen?',
              options: [
                'Weil sein Gehirn sonst lernt: „Nur die Flucht hat mich gerettet!“ — beim Bleiben erlebt er, dass die Welle von allein abebbt',
                'Weil Aussteigen verboten ist',
              ],
              correct: 0,
              explain: 'Genau! Wer die Welle abwartet, sammelt die entlastende Erfahrung: „Es passiert keine Katastrophe — mein Körper regelt das selbst.“',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die 5 Stationen im **Teufelskreis der Angst** (nach Margraf & Schneider) in die richtige Reihenfolge.',
              items: [
                'Auslöser (z. B. Koffein, Wärme oder volle U-Bahn)',
                'Wahrnehmung einer Körperempfindung (z. B. schnellerer Puls, Enge)',
                'Katastrophengedanke („Ich bekomme einen Herzinfarkt / ich ersticke!“)',
                'Angst schießt hoch und der Sympathikus schüttet noch mehr Adrenalin aus',
                'Körpersymptome verstärken sich und wirken wie ein Beweis für die Gefahr',
              ],
              hints: ['Starte beim Auslöser → Wahrnehmung → Bewertung → Angstreaktion → verstärkte Symptome.'],
              explain: 'Die katastrophisierende Bewertung in Schritt 3 verwandelt eine harmlose Körperempfindung in eine sich selbst verstärkende Panikspirale.',
            },
            makeLabelTask(
              'Beschrifte die Stationen im Teufelskreis der Angst.',
              panicCycleDiagram,
              [0, 2, 3, 4],
              ['Achte auf den Übergang von Wahrnehmung zu Katastrophengedanke und der nachfolgenden Adrenalin-Steigerung.'],
              'Sobald der Katastrophengedanke erkannt wird, verliert der Kreislauf seine Kraft.',
            ),
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Aussage zu: **Sympathikus (Alarm)**, **Parasympathikus (Beruhigung)** oder **Klinische Angststörung**.',
              groups: ['Sympathikus (Alarmreaktion)', 'Parasympathikus (Bremse)', 'Hinweis auf Angststörung'],
              items: [
                { text: 'Puls steigt, Pupillen weiten sich, Muskeln werden für Kampf oder Flucht durchblutet', group: 0 },
                { text: 'Nach dem Höhepunkt sinkt die Herzfrequenz allmählich wieder ab und die Atmung wird ruhiger', group: 1 },
                { text: 'Aus Angst vor der nächsten Panikattacke meidet jemand seit 8 Monaten jeden Supermarkt und jede Zugfahrt', group: 2 },
                { text: 'Adrenalin mobilisiert kurzfristig Energie, als auf der Straße plötzlich ein Auto bremst', group: 0 },
                { text: 'Langsames, verlängertes Ausatmen unterstützt die körperliche Gegenregulation', group: 1 },
                { text: 'Anhaltender, unverhältnismäßiger Alarm ohne reale Gefahr mit starkem Leidensdruck im Alltag', group: 2 },
              ],
              hints: ['Gaspedal = Sympathikus; Bremse = Parasympathikus; monatelange Einschränkung/Vermeidung = Hinweis auf Angststörung.'],
              explain: 'Sympathikus und Parasympathikus sind beide gesunde Schutzsysteme; problematisch wird erst anhaltender Fehlalarm mit Vermeidung.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde die fachlich falsche Behauptung über Panikattacken.',
              steps: [
                'Bei erstmaligen starken Brustschmerzen oder Atemnot sollte man immer ärztlich abklären lassen, dass organisch alles in Ordnung ist.',
                'Eine Panikattacke erreicht ihren Höhepunkt meist innerhalb weniger Minuten und fühlt sich extrem bedrohlich an.',
                'Wenn man eine Panikattacke nicht sofort durch Flucht abbricht, steigt die Angst stundenlang weiter an, bis das Herz stehen bleibt.',
                'Ruhiges, verlängertes Ausatmen und realistische Einordnung helfen dem Körper, den Fehlalarm schneller abzubauen.',
              ],
              errorIndex: 2,
              fixes: [
                'Eine Panikattacke steigt nicht endlos an und lässt ein gesundes Herz nicht stehen bleiben — der Parasympathikus fährt die Adrenalinwelle von selbst wieder herunter.',
                'Eine ärztliche Abklärung bei erstmaligen Brustschmerzen ist unnötig.',
                'Ruhiges Ausatmen verstärkt Hyperventilation.',
              ],
              correctFix: 0,
              hints: ['Kann der Körper maximalen Adrenalin-Alarm endlos steigern — oder gibt es eine biologische Bremse?'],
              explain: 'Das Wissen, dass Panikwellen begrenzt und körperlich ungefährlich sind, ist einer der wirksamsten Hebel der Psychoedukation.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Dein Bekannter Ben (ärztlich abgeklärt und gesund) spürt in einer vollen Straßenbahn plötzlich Herzrasen und Enge. Hilf ihm, den Teufelskreis zu durchbrechen!',
              start: 'p1',
              meters: [
                { id: 'ruhe', label: 'Körperruhe', init: 35, min: 0, max: 100, unit: '%' },
                { id: 'zuversicht', label: 'Selbstwirksamkeit', init: 40, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'p1',
                  text: 'Ben flüstert blass: „Mein Herz schlägt wie verrückt, meine Finger kribbeln — ich bekomme keine Luft, wir müssen sofort raus, gleich falle ich um!“',
                  choices: [
                    {
                      text: 'Ruhig sprechen: „Ich bin da, Ben. Dein Herz ist laut Arzt gesund — das ist eine Panikwelle, ein Fehlalarm deines Sympathikus. Lass uns zusammen langsam länger ausatmen und beide Füße fest auf dem Boden spüren.“',
                      next: 'p2_calm',
                      score: 2,
                      feedback: 'Hervorragend! Ruhige Stimme, realistische Benennung, Ausatmen gegen Hyperventilation und Bodenkontakt nehmen den Druck raus.',
                      effects: { ruhe: 25, zuversicht: 25 },
                    },
                    {
                      text: 'Hektisch rufen: „Oh Gott, atme ganz schnell und tief ein! Los, wir springen sofort raus, bevor noch etwas Schlimmes passiert!“',
                      next: 'p2_panic',
                      score: 0,
                      feedback: 'Hektisches Tief-Einatmen verstärkt Hyperventilation und Kribbeln, und deine Panik bestätigt seinen Katastrophengedanken.',
                      effects: { ruhe: -20, zuversicht: -20 },
                    },
                  ],
                },
                {
                  id: 'p2_calm',
                  text: 'Nach zwei Minuten langsamen Ausatmens sagt Ben: „Das Kribbeln lässt schon etwas nach, aber mein Puls ist noch bei 110 — soll ich lieber doch gleich aussteigen?“',
                  choices: [
                    {
                      text: '„Du bestimmst dein Tempo — und schau mal: Die Welle flacht schon ab, weil dein Parasympathikus übernimmt! Wenn du magst, bleiben wir noch zwei Stationen bis zu deinem Ziel, damit dein Gehirn merkt: Du schaffst das ohne Flucht.“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Perfekt! Wertschätzend, ohne Zwang, und mit genau der korrigierenden Erfahrung, die Erwartungsangst abbaut.',
                      effects: { ruhe: 30, zuversicht: 30 },
                    },
                    {
                      text: '„Ja, steig lieber nie wieder in eine Straßenbahn, das ist sicherer für dich.“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Kurzfristig beruhigend, aber genau so beginnt der Teufelskreis aus Vermeidung und Erwartungsangst.',
                      effects: { ruhe: 5, zuversicht: -15 },
                    },
                  ],
                },
                {
                  id: 'p2_panic',
                  text: 'Auf dem Bahnsteig zittert Ben noch stärker und schämt sich: „Ich werde nie wieder Bahn fahren können.“ Wie fängst du ihn jetzt konstruktiv auf?',
                  choices: [
                    {
                      text: '„Es ist dir nichts passiert — das Zittern baut gerade nur Adrenalin ab. Eine Panikwelle ist ein Fehlalarm, kein Versagen. Wenn die Wellen häufiger kommen, lohnt sich ein Gespräch in einer psychotherapeutischen Sprechstunde.“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Gute Stabilisierung nach dem holprigen Start! Du normalisierst das Adrenalin-Zittern und nennst professionelle Hilfe.',
                      effects: { ruhe: 25, zuversicht: 20 },
                    },
                    {
                      text: '„Stimmt, vielleicht solltest du dich ab jetzt wirklich nur noch fahren lassen.“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Totale Vermeidung zementiert die Angststörung langfristig.',
                      effects: { ruhe: -10, zuversicht: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Stark begleitet! Ben erlebt am eigenen Körper, dass die Panikwelle ohne Katastrophe abflacht — der Teufelskreis wurde durchbrochen.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Erfahrung: Ruhe, langsames Ausatmen und Vermeidung nicht zu bestärken machen langfristig den größten Unterschied.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Hektik und Vermeidung haben den Alarm bestätigt — probiere den Durchlauf noch einmal mit ruhigem Ausatmen und Entkatastrophisierung!',
                  choices: [],
                },
              ],
              hints: ['Ruhig bleiben, Fehlalarm benennen, langsam länger ausatmen und nach Möglichkeit die Welle abwarten statt panisch zu fliehen.'],
              explain: 'Panik verliert ihre Macht, wenn Betroffene erleben, dass die Welle von selbst abflacht und keine Katastrophe eintritt.',
            },
          ],
        }),
      },
      {
        id: 'spcl-l5',
        title: 'Spezifische Phobien, Soziale Angst & warum Vermeidung Angst verstärkt',
        goal: 'Spezifische Phobien und Soziale Angststörung verstehen, den Mechanismus der negativen Verstärkung durchschauen und das Prinzip von Exposition, Habituation und Erwartungsverletzung erklären.',
        set: makeSet('spcl-l5-set', now, {
          kind: 'general',
          topic: 'Phobien, Vermeidung, Exposition & Habituation',
          intro: 'Vermeidung fühlt sich im ersten Moment wunderbar erleichternd an — und genau das macht sie zur geschicktesten Falle der Angst! Erfahre, wie Phobien entstehen und warum schrittweise Exposition das wirksamste Gegenmittel ist.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Die Vermeidungsfalle knacken',
            role: 'Angst-Versteher:in',
            setting: 'Wer vor einer Präsentation absagt oder die Brücke meidet, spürt sofort Erleichterung — doch beim nächsten Mal ist die Angst noch größer. Warum?',
            goal: 'Vergleiche die Angstkurve bei Vermeidung und Exposition und baue eine sinnvolle Expositionshierarchie.',
          },
          glossary: [
            { term: 'Spezifische Phobie', def: 'Ausgeprägte, anhaltende Angst vor klar umgrenzten Objekten oder Situationen (z. B. Höhe, Spinnen, Fliegen, Spritzen, enge Räume).' },
            { term: 'Soziale Angststörung', def: 'Intensive Angst vor kritischer Bewertung, Blamage oder Ablehnung in sozialen Situationen oder Leistungssituationen (früher: Soziale Phobie).' },
            { term: 'Negative Verstärkung', def: 'Lernprinzip: Ein Verhalten (Vermeidung) wird häufiger, weil es sofort einen unangenehmen Zustand (Angst) beendet.' },
            { term: 'Sicherheitsverhalten', def: 'Subtile Tricks in gefürchteten Situationen (z. B. Blickkontakt meiden, Rede Wort für Wort ablesen, immer Beruhigungsmittel in der Tasche), die unbewusst echte Angstlösung blockieren.' },
            { term: 'Exposition & Habituation', def: 'Gezielte Konfrontation mit dem Angstauslöser ohne Flucht oder Sicherheitsverhalten, bis die Erregung abflacht (Habituation) und neue Sicherheitserfahrungen (Erwartungsverletzung) entstehen.' },
          ],
          bites: [
            {
              title: 'Spezifische Phobien & Soziale Angststörung: Häufig, aber gut behandelbar',
              text: 'Angststörungen gehören weltweit zu den häufigsten — und zugleich zu den **am besten behandelbaren** — psychischen Störungen! Zwei besonders verbreitete Formen sind:\n- **Spezifische Phobien:** Klar umgrenzte Auslöser wie Höhe, Fliegen, enge Räume, Tiere (z. B. Spinnen/Hunde) oder Blut-Spritzen-Verletzungen. Betroffene wissen rational meist genau, dass die Gefahr klein ist — dennoch feuert das Alarmsystem massiv.\n- **Soziale Angststörung:** Im Kern steht die intensive Angst vor **negativer Bewertung, Blamage oder Peinlichkeit** (z. B. vor anderen sprechen, essen, telefonieren oder neue Menschen treffen). Typisch ist eine starke **Selbstfokussierung**: Die Aufmerksamkeit klebt am eigenen Erröten, Zittern oder Stottern statt am Gegenüber.',
              analogy: 'Bei Sozialer Angst richtet man innerlich einen grellen Bühnenscheinwerfer auf jedes eigene Zittern — und glaubt, alle im Raum starrten genauso kritisch darauf.',
              takeaway: 'Phobien und Soziale Angst haben nichts mit fehlender Vernunft zu tun — die emotionale Alarmanlage überstimmt schlicht die Logik.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was steht bei einer Sozialen Angststörung typischerweise im Mittelpunkt der Befürchtung?',
                options: [
                  'Die Angst vor Höhen oder offenen Plätzen',
                  'Die intensive Angst, von anderen negativ bewertet, beobachtet oder bloßgestellt zu werden',
                  'Das vollständige Desinteresse an anderen Menschen',
                ],
                correct: 1,
                why: 'Menschen mit Sozialer Angst wünschen sich oft sehr wohl Kontakt — sie fürchten jedoch schmerzhaft Kritik, Peinlichkeit und Ablehnung.',
              },
            },
            {
              title: 'Die Vermeidungsfalle: Kurzfristige Erleichterung, langfristige Angst',
              text: 'Warum verschwindet eine Phobie selten von allein? Durch **negative Verstärkung** (Zwei-Faktoren-Theorie nach Mowrer): Sobald man eine gefürchtete Situation **vermeidet** (z. B. die Präsentation absagt oder den Aufzug nicht betritt), fällt die Angst blitzartig ab. Diese sofortige Erleichterung belohnt das Gehirn enorm! Doch gleichzeitig bezahlt man einen hohen Preis: Das Gehirn lernt **nicht**, dass die Situation harmlos wäre — es speichert vielmehr: „Puh, nur weil ich geflohen bin, bin ich heil davongekommen!“ Beim nächsten Mal springt der Alarm noch früher und stärker an. Auch subtiles **Sicherheitsverhalten** (z. B. nur auf den Boden schauen, den Text krampfhaft umklammern) hält diesen Kreislauf am Laufen.',
              contrast: {
                myth: '„Wenn ich meine Angstauslöser konsequent meide, beruhigt sich meine Angst mit der Zeit von selbst.“',
                reality: 'Konsequente Vermeidung **verstärkt** Angst langfristig und lässt die eigene Komfortzone immer kleiner werden.',
                why: 'Ohne neue Erfahrung bleibt das alte Gefahren-Urteil im Gehirn unkorrigiert gespeichert.',
              },
              takeaway: 'Vermeidung ist ein Kredit mit extrem hohen Zinsen: 5 Minuten Erleichterung heute, doppelte Angst morgen.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Sicherheitsverhalten (z. B. beim Vortrag keinen Blickkontakt zulassen und jedes Wort starr ablesen) hilft langfristig dabei, Soziale Angst dauerhaft abzubauen.',
                answer: false,
                why: 'Falsch! Sicherheitsverhalten verhindert die wichtige Erfahrung „Auch ohne meinen Schutztrick passiert keine Katastrophe“ und hält die Angst aufrecht.',
              },
            },
            {
              title: 'Exposition, Habituation & Erwartungsverletzung: Wie das Gehirn umlernt',
              text: 'Das wirksamste, wissenschaftlich bestbelegte Verfahren gegen Phobien und Soziale Angst ist die **Expositionstherapie** (Konfrontation — idealerweise therapeutisch begleitet und im vereinbarten Tempo). Dabei stellt man sich dem Auslöser **ohne Flucht und ohne Sicherheitsverhalten**. Zwei Prozesse wirken zusammen:\n1. **Habituation (Gewöhnung):** Bleibt man lange genug in der Situation, steigt die Angst zunächst an, erreicht ein Plateau und fällt dann von selbst wieder ab.\n2. **Inhibitorisches Lernen / Erwartungsverletzung (Craske):** Noch entscheidender als bloßes Abflachen ist die Überraschung für das Gehirn: Die befürchtete Katastrophe („Alle lachen mich aus!“) tritt **nicht** ein — oder falls eine kleine Panne passiert (z. B. ein Versprecher), ist sie gut aushaltbar! Über eine gestufte **Expositionshierarchie** (von leicht bis schwer) wächst das Vertrauen Schritt für Schritt.',
              pitfall: 'Exposition bedeutet **nicht**, jemanden gegen seinen Willen zu überrumpeln! In seriöser Psychotherapie wird jeder Schritt transparent erklärt, gemeinsam geplant und selbstbestimmt vereinbart.',
              takeaway: 'Mut heißt nicht, keine Angst zu haben — sondern mit der Angst in der Situation zu bleiben, bis das Gehirn neue Sicherheit lernt.',
              check: {
                type: 'choice',
                q: 'Was beschreibt der moderne Begriff „Erwartungsverletzung“ (inhibitorisches Lernen) in der Expositionstherapie?',
                options: [
                  'Das Gehirn macht gezielt die neue Erfahrung, dass die befürchtete Katastrophe nicht eintritt oder deutlich besser aushaltbar ist als gedacht',
                  'Die Therapeutin überrascht die Person unangekündigt mit ihrer größten Angst',
                  'Man lenkt sich während der gesamten Übung maximal mit Musik ab',
                ],
                correct: 0,
                why: 'Genau! Eine neue, sicherheitsstiftende Lernspur („Ich habe kurz gestottert und niemand hat mich ausgelacht“) überschreibt die alte Katastrophenerwartung.',
              },
            },
          ],
          figures: [
            {
              caption: 'Spezifische Phobie, Soziale Angststörung und Agoraphobie im klaren Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Drei zentrale Angstformen',
                columns: [
                  {
                    title: 'Spezifische Phobie',
                    items: ['Klar umgrenzter Reiz (Höhe, Spinnen, Spritzen)', 'Sofortige Angstreaktion', 'Oft starke Vermeidung des Reizes'],
                  },
                  {
                    title: 'Soziale Angststörung',
                    items: ['Angst vor Bewertung & Blamage', 'Starke Selbstfokussierung', 'Häufiges Sicherheitsverhalten'],
                  },
                  {
                    title: 'Agoraphobie',
                    items: ['Angst vor Orten ohne schnelle Flucht/Hilfe', 'Z. B. Bus, Zug, Menschenmengen', 'Oft Folge von Panikattacken'],
                  },
                ],
              },
            },
            {
              caption: 'Verlauf der Angstkurve: Exposition lässt die Angst erst steigen und dann nachhaltig abflachen (umgekehrtes U), während Vermeidung die Basisangst hochhält.',
              diagram: {
                type: 'axes',
                title: 'Angstverlauf bei Exposition (Habituation)',
                x: 'Zeit in der Situation (ohne Flucht)',
                y: 'Angstintensität (0–100)',
                shape: 'umgekehrtes-u',
                label: 'Exposition: Anstieg → Plateau → Habituation',
                marks: [
                  { at: 0.25, label: 'Anstieg (Fluchtimpuls)' },
                  { at: 0.5, label: 'Plateau (Aushalten)' },
                  { at: 0.85, label: 'Abfall & Neulernen' },
                ],
              },
            },
          ],
          example: {
            problem: 'Hanna hat starke Höhenangst (Spezifische Phobie) und meidet Balkone, Aussichtstürme und Glasaufzüge. Wie könnte eine gestufte Expositionshierarchie (von leicht nach schwer) aussehen — und welches Sicherheitsverhalten sollte sie dabei schrittweise weglassen?',
            steps: [
              'Stufe 1 (leicht, Angst ~30/100): Auf einer niedrigen Fußgängerbrücke stehen und 5 Minuten bewusst hinunterschauen, ohne sich panisch am Geländer festzukrallen.',
              'Stufe 2 (mittel, Angst ~50/100): Auf einem Balkon im 2. Stock stehen bleiben, bis die innere Anspannung deutlich nachlässt.',
              'Stufe 3 (mittel-hoch, Angst ~70/100): Eine Etage mit einem Glasaufzug fahren und bewusst nach draußen blicken, statt auf die Schuhe zu starren.',
              'Stufe 4 (schwer, Angst ~85/100): Eine Aussichtsplattform besuchen, dort 15 Minuten verweilen und die Erwartung „Ich verliere sofort die Kontrolle“ direkt überprüfen.',
            ],
            answer: 'Gestuft vom leichten zum schweren Auslöser, ohne Sicherheitsverhalten (kein Wegschauen/Festkrallen), bis Habituation und Erwartungsverletzung eintreten.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Sortiere jedes Beispiel in **Spezifische Phobie**, **Soziale Angststörung** oder **Sicherheitsverhalten**.',
              groups: ['Spezifische Phobie', 'Soziale Angststörung', 'Sicherheitsverhalten'],
              items: [
                { text: 'Intensive Angst beim Anblick von Blut und Impfspritzen', group: 0 },
                { text: 'Quälende Furcht, im Meeting beim Sprechen zu erröten und als inkompetent bewertet zu werden', group: 1 },
                { text: 'Während der ganzen Präsentation starr auf die Karteikarten schauen und jedes Wort ablesen, um keinen Blickkontakt auszuhalten', group: 2 },
                { text: 'Konsequentes Meiden von Flugzeugen trotz dringender Dienstreisen', group: 0 },
                { text: 'In der Kantine aus Angst vor kritischen Blicken nicht vor Kolleg:innen essen können', group: 1 },
                { text: 'Immer eine Flasche Wasser und Beruhigungstropfen fest in der Hand halten, „falls ich gleich versage“', group: 2 },
              ],
              hints: ['Umrissener Reiz = Spezifische Phobie; Bewertungsangst = Soziale Angst; heimliche Schutztricks = Sicherheitsverhalten.'],
              explain: 'Erst wenn auch das subtile Sicherheitsverhalten abgebaut wird, kann Exposition ihre volle Wirkung entfalten.',
            },
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Bringe diese 4 Schritte einer gestuften Expositionshierarchie bei **Sozialer Angst** (Angst vor Redebeiträgen) von **leicht** nach **schwer** in die richtige Reihenfolge.',
              items: [
                'Einer vertrauten Person zu zweit 2 Minuten frei von einem Hobby erzählen',
                'In einer kleinen Seminargruppe (6 Personen) eine kurze Rückfrage stellen',
                'Im Team-Meeting (15 Personen) einen 3-Minuten-Update-Punkt mit nur 3 Stichwörtern vortragen',
                'Vor einer großen Runde (40 Personen) frei präsentieren und eine bewusste kurze Sprechpause aushalten',
              ],
              hints: ['Steigere schrittweise Gruppengröße, Freiheitsgrad und Sichtbarkeit.'],
              explain: 'Eine gestufte Hierarchie ermöglicht frühe Erfolgserlebnisse und baut das Vertrauen für schwierigere Situationen systematisch auf.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die drei Schlüsselbegriffe zum Aufrechterhalten und Überwinden von Ängsten.',
              text: 'Weil Vermeidung die Angst kurzfristig beendet, wird sie durch {{1}} immer weiter verstärkt; in der {{2}} bleibt man ohne Sicherheitsverhalten in der Situation, bis die Erregung abflacht ({{3}}) und das Gehirn neue Sicherheit lernt.',
              gaps: [['negative Verstärkung', 'negativen Verstärkung'], ['Exposition', 'Expositionstherapie', 'Konfrontation'], ['Habituation', 'Gewöhnung']],
              distractors: ['Barnum-Effekt', 'Komorbidität'],
              hints: ['1: Lernprinzip aus zwei Wörtern; 2: gezielte Konfrontation; 3: Abflachen der Erregung durch Gewöhnung.'],
              explain: 'Negative Verstärkung hält Vermeidung fest — Exposition durchbricht sie über Habituation und Erwartungsverletzung.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in diesem Expositions-Plan bei Sozialer Angst.',
              steps: [
                'David möchte seine Angst vor kurzen Wortmeldungen im Seminar schrittweise abbauen.',
                'Er prüft vorher seine Katastrophenerwartung: „Wenn ich kurz stocke, lachen alle über mich.“',
                'Um sicherzugehen, bricht er seinen Satz sofort ab, sobald sein Herz schneller schlägt, und verlässt den Raum, damit die Angst gar nicht erst spürbar wird.',
                'Danach will er prüfen, wie realistisch seine ursprüngliche Befürchtung tatsächlich war.',
              ],
              errorIndex: 2,
              fixes: [
                'Sofortiges Abbrechen bei Herzklopfen ist wieder Flucht/Vermeidung — genau dadurch bleibt die Angst bestehen. Stattdessen kurz innehalten, den Satz ruhig beenden und die reale Reaktion der Gruppe erleben!',
                'Seine Katastrophenerwartung vorher aufzuschreiben ist schädlich.',
                'Schrittweises Vorgehen funktioniert bei Sozialer Angst nie.',
              ],
              correctFix: 0,
              hints: ['Welcher Schritt macht aus der geplanten Exposition unbemerkt wieder eine Vermeidungs-Schleife?'],
              explain: 'Wer beim ersten Angstgefühl flieht, bestätigt das Gefahren-Signal statt es durch Erwartungsverletzung zu korrigieren.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Du begleitest dich selbst durch eine gefürchtete 5-Minuten-Präsentation im Team (Soziale Angst). Durchbrich die Vermeidungsfalle!',
              start: 'e1',
              meters: [
                { id: 'mut', label: 'Expositions-Erfolg', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'angst', label: 'Langfristige Angst', init: 75, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'e1',
                  text: 'Am Vorabend deines 5-Minuten-Updates im Team spürst du starkes Bauchgrummeln. Dein Kopf flüstert: „Meld dich krank oder sag, die Folien seien nicht fertig — dann ist der Druck sofort weg!“',
                  choices: [
                    {
                      text: 'Ich durchschaue die negative Verstärkung: Absagen bringt nur kurze Erleichterung, vergrößert aber die Angst vor dem nächsten Meeting. Ich gehe hin und schreibe meine genaue Befürchtung vorher auf.',
                      next: 'e2_go',
                      score: 2,
                      feedback: 'Stark! Du erkennst die Vermeidungsfalle und machst aus dem Termin ein echtes Lernexperiment.',
                      effects: { mut: 25, angst: -20 },
                    },
                    {
                      text: 'Ich sage kurzfristig per E-Mail ab und schiebe die Präsentation auf einen Kollegen ab.',
                      next: 'e2_avoid',
                      score: 0,
                      feedback: 'Sofort 10 Minuten Erleichterung — aber dein Gehirn speichert: „Präsentieren ist wirklich zu gefährlich für mich.“',
                      effects: { mut: -15, angst: 15 },
                    },
                  ],
                },
                {
                  id: 'e2_go',
                  text: 'Du stehst vorne. In Minute 1 zittert deine Stimme kurz und du spürst Hitze im Gesicht. Dein Impuls: Kopf runter und den Text ultraschnell Wort für Wort ablesen (Sicherheitsverhalten).',
                  choices: [
                    {
                      text: 'Ich lasse das Sicherheitsverhalten bewusst weg: kurz ausatmen, Blickkontakt zu zwei freundlichen Gesichtern halten, langsam weitersprechen und beobachten, wie die Leute wirklich reagieren.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Volle Erwartungsverletzung! Zwei Kolleginnen nicken interessiert, niemand lacht, und ab Minute 3 sinkt deine Anspannung spürbar.',
                      effects: { mut: 35, angst: -30 },
                    },
                    {
                      text: 'Ich starre komplett aufs Papier und rattere alles doppelt so schnell herunter, um nach 90 Sekunden fertig zu sein.',
                      next: 'end_mid',
                      score: 1,
                      feedback: 'Super, dass du angetreten bist! Durch das Sicherheitsverhalten konntest du allerdings kaum sehen, dass die Gruppe eigentlich wohlwollend war.',
                      effects: { mut: 10, angst: -5 },
                    },
                  ],
                },
                {
                  id: 'e2_avoid',
                  text: 'Zwei Wochen später steht das nächste Meeting an — und die Angst ist jetzt noch höher als zuvor. Wie steigst du aus der Vermeidungs-Spirale aus?',
                  choices: [
                    {
                      text: 'Ich baue eine gestufte Expositionshierarchie: Zuerst stelle ich im Meeting eine kurze Frage, nächste Woche halte ich ein 2-Minuten-Update ohne Ablesen.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Sehr kluger Wiedereinstieg! Kleine, machbare Schritte ohne Flucht drehen die Kurve um.',
                      effects: { mut: 25, angst: -20 },
                    },
                    {
                      text: 'Ich meide ab jetzt alle Meetings mit mehr als zwei Personen.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Die Komfortzone schrumpft immer weiter — genau so chronifiziert sich Soziale Angst.',
                      effects: { mut: -20, angst: 15 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Hervorragend! Du hast Vermeidung und Sicherheitsverhalten durchbrochen und sowohl Habituation als auch Erwartungsverletzung erlebt.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Guter Fortschritt: Je öfter du ohne Sicherheitsverhalten dranbleibst, desto zuverlässiger korrigiert dein Gehirn die alte Alarm-Erwartung.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Die Vermeidungsfalle hat gewonnen — starte noch einmal und teste, was passiert, wenn du gestuft in der Situation bleibst!',
                  choices: [],
                },
              ],
              hints: ['Vermeidung bringt nur kurz Ruhe; für echte Besserung braucht es Präsenz ohne Sicherheitsverhalten.'],
              explain: 'Exposition mit Verzicht auf Sicherheitsverhalten zeigt dem Gehirn direkt: Die befürchtete Blamage bleibt aus.',
            },
          ],
        }),
      },
      {
        id: 'spcl-l6',
        title: 'Zwangsstörungen (OCD): Zwangsgedanken vs. Zwangshandlungen & ERP-Prinzip',
        goal: 'Verbreitete Mythen über OCD entlarven, Zwangsgedanken und Zwangshandlungen (offen & verdeckt) sicher unterscheiden und das ERP-Prinzip verstehen.',
        set: makeSet('spcl-l6-set', now, {
          kind: 'general',
          topic: 'Zwangsstörungen (OCD), Intrusionen & ERP',
          intro: '„Ich ordne meine Bücher nach Farben, ich bin total OCD!“ — kaum eine psychische Erkrankung wird im Alltag so verharmlost und missverstanden wie die Zwangsstörung. Hier lernst du die klinische Realität und die wirksamste Behandlung kennen.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Mythen-Check: Was OCD wirklich ist',
            role: 'Klinische:r Aufklärer:in',
            setting: 'Viele Betroffene schämen sich jahrelang für aufdringliche Zwangsgedanken, weil in Medien fast nur „Putz- und Ordnungs-Klischees“ vorkommen.',
            goal: 'Trenne Zwangsgedanken von Zwangshandlungen, entlarve OCD-Mythen und verstehe, warum ERP (Exposition mit Reaktionsverhinderung) den Zwangskreislauf durchbricht.',
          },
          glossary: [
            { term: 'Zwangsgedanken (Obsessionen)', def: 'Wiederkehrende, aufdringliche, unerwünschte Gedanken, Impulse oder Bilder (Intrusionen), die starke Angst, Ekel oder Schuld auslösen.' },
            { term: 'Ich-Dystonie', def: 'Betroffene erleben die Zwangsgedanken als fremd und im Widerspruch zu ihren eigenen Werten und Wünschen stehend — gerade deshalb leiden sie so stark darunter.' },
            { term: 'Zwangshandlungen (Kompulsionen)', def: 'Wiederholte offene Handlungen (z. B. Waschen, Kontrollieren) oder verdeckte mentale Rituale (z. B. Zählen, Beten, Gedanken neutralisieren, Rückversicherung suchen), um Angst kurzfristig zu senken.' },
            { term: 'ERP (Exposition mit Reaktionsverhinderung)', def: 'Evidenzbasierter Goldstandard in der OCD-Therapie: Konfrontation mit Auslösern/Zwangsgedanken bei bewusstem Verzicht auf die Zwangshandlung.' },
            { term: 'Gedanken-Handlungs-Fusion', def: 'Typische kognitive Verzerrung bei OCD: der Irrglaube, allein ein unangenehmer Gedanke mache ein Ereignis wahrscheinlicher oder sei moralisch so schlimm wie die Tat selbst.' },
          ],
          bites: [
            {
              title: 'Mythen entlarven: Warum OCD keine „niedliche Ordnungsliebe“ ist',
              text: 'Eine **Zwangsstörung** (engl. *Obsessive-Compulsive Disorder*, **OCD**) ist keine schrullige Vorliebe für aufgeräumte Schreibtische. Wer einfach gern Ordnung hält, empfindet dabei Freude oder Ruhe (**ich-synton**). Bei einer klinischen Zwangsstörung hingegen sind die Gedanken **ich-dyston** — sie widersprechen den eigenen Werten zutiefst, rauben oft Stunden pro Tag und verursachen massiven **Leidensdruck**. Überraschend für viele: Rund **80–90 % aller gesunden Menschen** kennen gelegentliche schräge, aufdringliche Gedanken (**Intrusionen**, z. B. „Was wäre, wenn ich auf der Brücke mein Handy fallen lasse?“). Der Unterschied bei OCD liegt nicht im Auftauchen des Gedankens — sondern in der **katastrophisierenden Bewertung** („Wenn ich so etwas denke, bin ich ein schlechter Mensch oder gefährlich!“).',
              contrast: {
                myth: '„Menschen mit OCD lieben Sauberkeit und Symmetrie — und wer aggressive Zwangsgedanken hat, will sie heimlich ausführen.“',
                reality: 'Zwangsgedanken sind **ich-dyston**: Gerade besonders gewissenhafte, fürsorgliche Menschen erschrecken sich über aggressive, moralische oder schädliche Intrusionen am stärksten — sie führen sie **nicht** aus!',
                why: 'Die Aufklärung über Ich-Dystonie und normale Intrusionen nimmt Betroffenen oft eine enorme Last an Scham.',
              },
              takeaway: 'Ein Gedanke ist kein Wunsch, keine Tat und kein Charakterbeweis — bei OCD ist der innere Gefahren- und Verantwortungs-Filter überempfindlich eingestellt.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was bedeutet es, dass Zwangsgedanken bei einer Zwangsstörung typischerweise „ich-dyston“ sind?',
                options: [
                  'Die Betroffenen finden die Gedanken angenehm und wünschen sie sich herbei',
                  'Die Gedanken widersprechen den eigenen Werten und Absichten und werden deshalb als quälend und fremd erlebt',
                  'Die Gedanken treten nur bei sehr ordentlichen Menschen auf',
                ],
                correct: 1,
                why: 'Genau diese Ich-Dystonie unterscheidet OCD von Hobbys oder Vorlieben — und erklärt, warum Betroffene unter ihren Gedanken so stark leiden.',
              },
            },
            {
              title: 'Zwangsgedanken vs. Zwangshandlungen: Offen und verdeckt im Kreislauf',
              text: 'Im **Zwangskreislauf** greifen zwei Teile eng ineinander:\n- **Zwangsgedanken (Obsessionen)** lösen akute Angst, Ekel, Zweifel oder Schuld aus (z. B. „Habe ich den Herd wirklich ausgemacht? Was, wenn das ganze Haus abbrennt?“ oder „Meine Hände sind kontaminiert!“).\n- **Zwangshandlungen (Kompulsionen)** sollen diese Anspannung sofort neutralisieren. Sie können **offen sichtbar** sein (10× Herd prüfen, 30 Minuten Hände waschen) — oder **verdeckt mental** ablaufen (innerlich „gute“ Sätze aufsagen, endlos im Kopf prüfen, oder Angehörige immer wieder um **Rückversicherung** bitten: „Bist du ganz sicher, dass ich niemanden verletzt habe?“).\nDas Tückische: Genau wie Vermeidung bei Phobien bringt die Zwangshandlung nur Minuten der Erleichterung (**negative Verstärkung**) — und trainiert das Gehirn, beim nächsten Mal noch lauter Alarm zu schlagen!',
              analogy: 'Zwangshandlungen sind wie Salzwasser gegen Durst: Im ersten Moment benetzt es die Lippen, aber zehn Minuten später ist der Durst noch größer.',
              takeaway: 'Nicht nur Waschen und Prüfen sind Zwangshandlungen — auch mentales Neutralisieren und ständiges Rückversichern füttern den Zwangskreislauf!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Wenn eine Person nach einem quälenden Zwangsgedanken innerlich immer zehnmal einen „Schutzsatz“ zählt oder Freunde fünfmal fragt „Ist wirklich alles sicher?“, zählt das ebenfalls zu Zwangshandlungen bzw. Neutralisierungsritualen.',
                answer: true,
                why: 'Ja! Verdeckte mentale Rituale und wiederholte Rückversicherung folgen exakt demselben Prinzip der kurzfristigen Angstreduktion wie offenes Prüfen oder Waschen.',
              },
            },
            {
              title: 'Das ERP-Prinzip: Exposition mit Reaktionsverhinderung',
              text: 'Die weltweit bestbelegte psychotherapeutische Behandlung bei OCD ist **ERP** (**Exposition mit Reaktionsverhinderung**, engl. *Exposure and Response Prevention*) — bei schweren Verläufen oft sinnvoll kombiniert mit ärztlich begleiteten Medikamenten (v. a. SSRI). Das Prinzip ist klar und mutig:\n1. **Exposition (E):** Sich gezielt und schrittweise dem Auslöser oder dem Zwangsgedanken stellen (z. B. den Herd genau **einmal** normal ausschalten und die Wohnung verlassen).\n2. **Reaktionsverhinderung (RP):** Die übliche Zwangshandlung (zurückgehen, fotografieren, zehnmal im Kopf durchgehen, Partner:in um Rückversicherung fragen) bewusst **weglassen**.\nSo erlebt das Gehirn: Die quälende Ungewissheit und Anspannung sind **aushaltbar** und flachen ab — ganz ohne Ritual! Auch Angehörige lernen dabei liebevoll, keine endlosen Rückversicherungen mehr zu geben, sondern den gesunden Anteil zu stärken.',
              pitfall: 'Gedanken gewaltsam zu unterdrücken („Denk bloß nicht an den weißen Bären!“) erzeugt den gegenteiligen **Rebound-Effekt** — der Gedanke drängt sich noch stärker auf. ERP übt stattdessen, den Gedanken da sein zu lassen, ohne das Ritual zu bedienen.',
              takeaway: 'ERP bricht den Zwangskreislauf am einzigen Punkt, den wir direkt steuern können: nicht beim Auftauchen des Gedankens, sondern beim Weglassen des Rituals.',
              check: {
                type: 'choice',
                q: 'An welcher Stelle greift das ERP-Prinzip (Exposition mit Reaktionsverhinderung) gezielt in den Zwangskreislauf ein?',
                options: [
                  'Es verbietet der Person, jemals wieder unangenehme Gedanken zu haben',
                  'Es konfrontiert gestuft mit dem Auslöser/Zweifel und verzichtet bewusst auf die Zwangshandlung bzw. das Neutralisieren',
                  'Es ersetzt einen Waschzwang durch noch häufigeres Rückversichern bei Freunden',
                ],
                correct: 1,
                why: 'Gedanken lassen sich nicht per Knopfdruck abschalten — das Weglassen der Zwangshandlung (Reaktionsverhinderung) entzieht dem Zwang jedoch dauerhaft seine Verstärkung.',
              },
            },
          ],
          figures: [
            {
              caption: 'Klare Entmystifizierung: Alltags-Klischees über OCD vs. klinische Wirklichkeit.',
              diagram: {
                type: 'compare',
                title: 'OCD-Mythen vs. Klinische Realität',
                columns: [
                  {
                    title: 'Verbreitete Mythen',
                    items: ['„OCD = gern ordentlich & sauber“', '„Schlimme Gedanken = böser Charakter“', '„Mehr Rückversicherung heilt Zweifel“', '„Gedanken einfach wegdrücken“'],
                  },
                  {
                    title: 'Klinische Realität',
                    items: ['Hoher Leidensdruck & Stunden Verlust', 'Ich-dyston: gegen eigene Werte!', 'Rückversicherung verstärkt Zwang', 'ERP: da sein lassen & Ritual stoppen'],
                  },
                ],
              },
            },
            {
              caption: 'Der Zwangskreislauf: Kurze Erleichterung durch Rituale verstärkt die nächste Intrusion.',
              diagram: {
                type: 'cycle',
                title: 'Der Zwangskreislauf (OCD)',
                steps: [
                  'Aufdringlicher Zwangsgedanke (Intrusion)',
                  'Hohe Angst, Ekel oder Schuld',
                  'Zwangshandlung / Neutralisieren',
                  'Kurze Erleichterung (Negative Verstärkung)',
                  'Alarm-Sensibilität steigt weiter',
                ],
                highlight: 'Zwangshandlung / Neutralisieren',
              },
            },
          ],
          example: {
            problem: 'Jonas kontrolliert abends 25 Minuten lang alle Herdplatten, fotografiert sie zur Sicherheit und fragt dann noch dreimal seine Partnerin: „Sind wir sicher, dass nichts brennt?“ Wie ordnest du Gedanken, Handlungen und einen ersten ERP-Schritt ein?',
            steps: [
              'Zwangsgedanke (Obsession): „Ich könnte den Herd angelassen haben und wäre schuld an einem Hausbrand.“',
              'Zwangshandlungen (Kompulsionen): 25 Minuten wiederholtes Prüfen (offen), Handyfoto als Beweis (Sicherheitsverhalten) und dreifaches Fragen der Partnerin (Rückversicherung).',
              'Aufrechterhaltung erkennen: Jedes Prüfen und jedes „Ja, ist wirklich aus!“ senkt den Zweifel für 2 Minuten, lehrt das Gehirn aber: „Ohne 25-Minuten-Check bin ich unsicher.“',
              'ERP-Prinzip (therapeutisch abgestuft): Den Herd genau einmal normal ausschalten, kein Foto machen, keine Rückversicherung erfragen — und den unangenehmen Zweifel bewusst aushalten, bis er abklingt.',
            ],
            answer: 'Zwangsgedanke = Brand-Zweifel; Zwangshandlungen = Mehrfach-Prüfen, Foto, Rückversicherung; ERP = normal ausschalten und alle Rituale bewusst weglassen.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes Beispiel korrekt ein: **Zwangsgedanke**, **Zwangshandlung (offen/verdeckt)** oder **Gesunde Vorliebe (kein OCD)**.',
              groups: ['Zwangsgedanke (Obsession)', 'Zwangshandlung / Neutralisieren', 'Gesunde Vorliebe (kein OCD)'],
              items: [
                { text: 'Aufdringliches, schockierendes Bild, man könnte beim Kochen versehentlich jemanden verletzen (ich-dyston)', group: 0 },
                { text: 'Bücher am Wochenende entspannt nach Farben sortieren, weil es einem Spaß macht und keinen Druck erzeugt', group: 2 },
                { text: 'Sich nach jedem Türgriff nach einer starren Regel 15 Minuten die Hände waschen, bis die Haut wund ist', group: 1 },
                { text: 'Innerlich zwanzigmal eine Glückszahl zählen, um einen unangenehmen Gedanken „ungültig“ zu machen', group: 1 },
                { text: 'Wiederkehrender quälender Zweifel: „Habe ich vorhin beim Ausparken unbemerkt jemanden gestreift?“', group: 0 },
                { text: 'Die Partnerin fünfmal am Abend fragen, ob sie garantieren kann, dass die Tür wirklich abgeschlossen ist', group: 1 },
              ],
              hints: ['Ohne Leidensdruck & angenehm = Vorliebe; aufdringlicher Zweifel/Impuls = Zwangsgedanke; Handlung/Mentales Ritual/Rückversicherung = Zwangshandlung.'],
              explain: 'Erst die klare Trennung von Gedanke, Ritual und harmloser Vorliebe ermöglicht Verständnis und wirksame ERP.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              sourceTitle: 'Klinische Fallvignette: Abends vor dem Schlafengehen',
              prompt: 'Seziere die Fallvignette! Markiere **Zwangsgedanke**, **Zwangshandlung / Ritual** und **kurzfristige negative Verstärkung**.',
              tags: [
                { id: 'obs', label: 'Zwangsgedanke', color: '#7c3aed' },
                { id: 'comp', label: 'Zwangshandlung', color: '#e11d48' },
                { id: 'relief', label: 'Kurze Erleichterung', color: '#d97706' },
              ],
              markup:
                'Sobald Paul im Bett liegt, schießt ihm der Gedanke ein: [[„Wenn ich die Haustür nicht perfekt verriegelt habe, bricht jemand ein und es ist allein meine Schuld.“|obs|Ich-dystoner Zwangsgedanke mit überhöhter Verantwortung]] Sein Herz rast. Also steht er wieder auf, [[drückt die Klinke genau zwölfmal herunter und sagt innerlich dreimal „Sicher, sicher, sicher“|comp|Offenes Kontroll-Ritual + verdecktes mentales Neutralisieren]]. Für zwei Minuten [[fällt die Anspannung spürbar ab und er atmet erleichtert auf|relief|Negative Verstärkung — belohnt das Ritual kurzfristig]] — doch schon im Flur fragt der Zweifel wieder: [[„Hast du beim zwölften Mal wirklich richtig hingeschaut?“|obs|Der Zwangszweifel kehrt sofort zurück]]',
              hints: ['Suche nach den aufdringlichen Zweifels-Gedanken, dem 12×-Ritual + inneren Satz und der kurzen Erleichterung danach.'],
              explain: 'Genau diese Abfolge aus Zweifel → Ritual → 2-Minuten-Erleichterung → neuem Zweifel macht den Zwangskreislauf aus.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              prompt: 'Entlarve den gefährlichen Mythos in diesem Gespräch über Zwangsgedanken.',
              steps: [
                'Gelegentliche schräge oder erschreckende Blitzgedanken (Intrusionen) kommen bei den allermeisten gesunden Menschen vor.',
                'Bei einer Zwangsstörung werden solche Gedanken übermäßig ernst genommen und lösen große Angst oder Schuld aus.',
                'Wenn jemand wiederholt aggressive Zwangsgedanken gegenüber geliebten Menschen hat, bedeutet das, dass die Person tief im Inneren gewalttätig ist und sie bald ausführen wird.',
                'Eine evidenzbasierte Behandlung (v. a. ERP) hilft Betroffenen, den Gedanken ihre Bedrohlichkeit zu nehmen.',
              ],
              errorIndex: 2,
              fixes: [
                'Aggressive Zwangsgedanken bei OCD sind ich-dyston — sie stehen im krassen Widerspruch zu den Werten der Person und sind gerade KEIN Wunsch und keine Gewaltabsicht!',
                'Gesunde Menschen haben niemals seltsame Blitzgedanken.',
                'ERP ist bei Zwangsgedanken wirkungslos.',
              ],
              correctFix: 0,
              hints: ['Was sagt das Konzept der Ich-Dystonie über aggressive oder tabuisierte Zwangsgedanken aus?'],
              explain: 'Dieses Wissen rettet Betroffene oft aus tiefster Scham und ermutigt sie, endlich professionelle Hilfe aufzusuchen.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Zwangsstörungen (OCD) und ERP stimmen wissenschaftlich?',
              options: [
                'Zwangshandlungen können sowohl sichtbar (Waschen, Prüfen) als auch rein mental (Zählen, gedankliches Neutralisieren) ablaufen.',
                'Bei ERP stellt man sich gestuft dem Auslöser und verzichtet bewusst auf die Zwangshandlung bzw. Rückversicherung.',
                'Ständiges gewaltsames Wegdrücken von Gedanken verstärkt sie oft (Rebound-Effekt).',
                'Wer gern seinen Schreibtisch aufräumt und sich daran erfreut, hat automatisch eine klinische Zwangsstörung.',
              ],
              correct: [0, 1, 2],
              hints: ['Freudige Ordnungsliebe ist ich-synton und ohne Leidensdruck — also kein OCD!'],
              explain: 'OCD definiert sich über quälende, ich-dystone Zwänge und hohen Zeit-/Leidensdruck — und spricht gut auf ERP an.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Dein Bruder Tom befindet sich in einer ERP-Therapie wegen Kontrollzwangs (Haustür/Herd) und bittet dich beim Verlassen der Wohnung um Rückversicherung. Wie verhältst du dich liebevoll und ERP-konform?',
              start: 'o1',
              meters: [
                { id: 'erp', label: 'ERP-Unterstützung', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'beziehung', label: 'Wertschätzung', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'o1',
                  text: 'Ihr geht zusammen los. Tom hat die Tür einmal normal abgeschlossen (wie in seiner Therapie geübt), dreht sich aber nach 20 Metern angespannt um: „Bitte sag mir noch ein einziges Mal ehrlich — war die Tür wirklich zu? Ich halte diese Ungewissheit kaum aus!“',
                  choices: [
                    {
                      text: 'Warm, aber klar (wie mit ihm abgesprochen): „Ich sehe, wie unangenehm dieser Zweifel gerade für dich ist, Tom. Aber ich unterstütze dich gegen den Zwang, nicht den Zwang selbst — ich gebe keine Rückversicherung. Lass uns weitergehen und zusammen 5 Minuten aushalten.“',
                      next: 'o2_good',
                      score: 2,
                      feedback: 'Weltklasse! Volle Empathie für Tom, aber null Futter für das Rückversicherungs-Ritual.',
                      effects: { erp: 30, beziehung: 25 },
                    },
                    {
                      text: '„Ja klar, ich schwöre zu 1000 %, sie war absolut fest verschlossen — soll ich schnell zurücklaufen und ein Foto machen?“',
                      next: 'o2_reassure',
                      score: 0,
                      feedback: 'Gut gemeint, aber Rückversicherung und Foto füttern genau den Zwangskreislauf (negative Verstärkung).',
                      effects: { erp: -25, beziehung: 5 },
                    },
                  ],
                },
                {
                  id: 'o2_good',
                  text: 'Tom atmet schwer: „Boah, mein Kopf schreit gerade ‚Lauf zurück!‘ — wie soll ich das nur wegbekommen?“',
                  choices: [
                    {
                      text: '„Du musst den Gedanken gar nicht wegdrücken — lass ihn wie ein Hintergrundrauschen mitlaufen. Wir laufen einfach weiter zum Café und schauen in 10 Minuten, was die Anspannung macht.“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Genau das ist ERP in Reinform: kein Wegdrücken, kein Ritual — nach 10 Minuten spürt Tom, wie der Druck merklich abnimmt!',
                      effects: { erp: 25, beziehung: 25 },
                    },
                    {
                      text: '„Zähl einfach innerlich bis 50 und sag dir jedes Mal ‚Alles ist gut‘, dann geht der Gedanke weg!“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Zählen und feste Beruhigungs-Mantras werden leicht zu einem neuen verdeckten mentalen Ritual!',
                      effects: { erp: -15, beziehung: 5 },
                    },
                  ],
                },
                {
                  id: 'o2_reassure',
                  text: 'Zwei Minuten später schaut Tom wieder unruhig aufs Handyfoto: „Und was, wenn der Riegel danach doch aufgesprungen ist? Kannst du mir das auch noch versichern?“ Du merkst, dass die Rückversicherung endlos weitergeht.',
                  choices: [
                    {
                      text: '„Tom, merkst du, wie der Zwang trotz Foto sofort nachlegt? Lass uns das Handy jetzt einstecken, ich mache ab hier wie in deinem Therapieplan keine Rückversicherung mehr — ich bin an deiner Seite, während wir die Ungewissheit aushalten.“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Super erkannt und liebevoll korrigiert! Genau so wird der Mechanismus der Rückversicherungsfalle spürbar.',
                      effects: { erp: 25, beziehung: 20 },
                    },
                    {
                      text: '„Na gut, dann fahren wir eben noch mal zurück und schauen gemeinsam nach.“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Das Zurückfahren bestätigt den Zwang maximal — beim nächsten Mal ist der Impuls noch stärker.',
                      effects: { erp: -20, beziehung: -5 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Stark unterstützt! Du hast Empathie und ERP-Klarheit perfekt vereint — Tom sammelt eine echte Erfolgserfahrung gegen den Zwang.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Lektion: Rückversicherung und mentale Zähl-Rituale lindern nur kurz — echte Hilfe heißt, die Person beim Aushalten der Ungewissheit zu begleiten.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Der Zwang hat das Steuer übernommen — starte noch einmal und begleite Tom liebevoll ohne Rückversicherung!',
                  choices: [],
                },
              ],
              hints: ['Gefühl anerkennen („Ich sehe, wie schwer das gerade ist“), aber keine Rückversicherung und kein Ersatz-Ritual anbieten.'],
              explain: 'Reaktionsverhinderung gelingt am besten mit warmer, urteilsfreier Begleitung — gegen den Zwang, niemals gegen den Menschen.',
            },
          ],
        }),
      },
    ],
    test: makeSet('spcl-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest 2: Angststörungen, Phobien & Zwang',
      intro: 'Prüfe dein Wissen zu Teufelskreis der Angst, Panik, Phobien, Exposition & Habituation sowie Zwangsstörungen (OCD) und ERP.',
      labs: [],
      tasks: [
        {
          type: 'order',
          prompt: 'Bringe die Stationen des Teufelskreises der Angst in die richtige Reihenfolge.',
          items: [
            'Auslöser oder harmlose Körperempfindung (z. B. schnellerer Puls)',
            'Fokussierte Wahrnehmung des Symptoms',
            'Katastrophengedanke („Ich kollabiere / bekomme einen Herzinfarkt!“)',
            'Angst schießt hoch und der Sympathikus schüttet mehr Adrenalin aus',
            'Körpersymptome verstärken sich scheinbar als Beweis für Gefahr',
          ],
          hints: ['Vom Körpergefühl über die katastrophisierende Deutung zur Adrenalin-Verstärkung.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Beispiel dem passenden klinischen Konzept zu.',
          groups: ['Soziale Angststörung', 'Sicherheitsverhalten', 'Zwangsgedanke (ich-dyston)', 'ERP-Prinzip'],
          items: [
            { text: 'Quälende Furcht, im Seminar beim Sprechen als unfähig bewertet zu werden', group: 0 },
            { text: 'Aufdringliches, den eigenen Werten widersprechendes Schreckensbild, das große Scham auslöst', group: 2 },
            { text: 'Die Haustür einmal normal abschließen und trotz Unruhe auf jedes Nachprüfen und Rückversichern verzichten', group: 3 },
            { text: 'Beim Vortrag starr aufs Blatt schauen und doppelt so schnell lesen, um Bloßstellung zu verhindern', group: 1 },
          ],
          hints: ['Bewertungsangst = Soziale Angst; Schutztrick = Sicherheitsverhalten; gegen eigene Werte = ich-dyston; Ritual weglassen = ERP.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde die fachlich falsche Aussage zu Vermeidung und Exposition.',
          steps: [
            'Vermeidung senkt Angst kurzfristig und wird deshalb durch negative Verstärkung belohnt.',
            'Langfristig vergrößert Vermeidung die Angst und engt den Alltag immer weiter ein.',
            'Bei wirksamer Exposition sollte man die Situation sofort verlassen, sobald der Puls ansteigt, und möglichst viele Beruhigungs-Sicherheits tricks einsetzen.',
            'Durch Habituation und Erwartungsverletzung lernt das Gehirn, dass die befürchtete Katastrophe ausbleibt.',
          ],
          errorIndex: 2,
          fixes: [
            'Sofortiges Verlassen und Sicherheitsverhalten blockieren das Neulernen — bei Exposition bleibt man (im vereinbarten Rahmen) ohne Sicherheitsverhalten, bis die Angst abflacht und Erwartungen korrigiert werden.',
            'Vermeidung senkt Angst langfristig auf null.',
            'Erwartungsverletzung spielt bei Exposition keine Rolle.',
          ],
          correctFix: 0,
          hints: ['Was passiert, wenn man bei Exposition sofort flieht oder Sicherheitsverhalten nutzt?'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei zentralen Begriffe aus Stufe 2.',
          text: 'Vermeidung verfestigt Ängste über {{1}}; bei einer Zwangsstörung werden Zwangsgedanken als den eigenen Werten fremd ({{2}}) erlebt; die evidenzbasierte Goldstandard-Therapie heißt Exposition mit {{3}} (ERP).',
          gaps: [['negative Verstärkung', 'negativen Verstärkung'], ['ich-dyston', 'ichdyston'], ['Reaktionsverhinderung']],
          distractors: ['Barnum-Effekt', 'ich-synton'],
          hints: ['1: Lernprinzip (kurzfristige Entlastung); 2: Gegenteil von ich-synton; 3: das „R“ in ERP.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über Panikattacken, Phobien und OCD sind korrekt?',
          options: [
            'Eine Panikattacke ist extrem unangenehm, aber bei einem organisch gesunden Herzen ungefährlich und zeitlich begrenzt.',
            'Bei OCD gibt es sowohl offene Zwangshandlungen (z. B. Waschen, Prüfen) als auch verdeckte mentale Rituale (z. B. Zählen, Neutralisieren).',
            'Gelegentliche schräge Blitzgedanken (Intrusionen) kommen auch bei den allermeisten gesunden Menschen vor.',
            'Wer gern aufräumt und Freude an Ordnung hat, erfüllt damit bereits die Diagnose einer Zwangsstörung.',
          ],
          correct: [0, 1, 2],
          hints: ['Drei Aussagen sind evidenzbasiert, eine ist ein klassischer Alltagsmythos.'],
        },
      ],
    }),
    project: {
      title: 'Stufen-Projekt 2: Angst- & Zwangskreislauf-Kompass',
      brief: 'Entwirf ein klares, alltagsverständliches Aufklärungsblatt (Psychoedukation) für eine selbst gewählte Angst- oder Zwangssituation.',
      steps: [
        'Kreislauf skizzieren: Wähle entweder (A) eine Paniksituation, (B) eine Soziale-Angst-Situation oder (C) eine typische OCD-Kontrollsituation und beschreibe den genauen 4- bis 5-stufigen Kreislauf (Auslöser → Gedanke → Gefühl/Körper → Vermeidung/Ritual → kurzfristige vs. langfristige Folge).',
        'Mythos knacken: Formuliere 2 verbreitete Mythen zu deinem gewählten Thema und stelle jedem Mythos eine knappe, wissenschaftlich korrekte Richtigstellung gegenüber.',
        'Gestufter Ausstieg: Skizziere eine kleine 4-stufige Expositionshierarchie (von leicht bis schwer) UND nenne 2 typische Sicherheitsverhalten oder Rückversicherungen, die dabei bewusst weggelassen werden.',
        'Akut-Anker: Notiere 2 hilfreiche Sätze für den Moment, in dem die Anspannung steigt (ohne Bagatellisierung und ohne Ritual).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Präzise Darstellung des Angst- oder Zwangskreislaufs inkl. kurz- vs. langfristiger Wirkung', points: 3 },
        { criterion: 'Zwei klar korrigierte Mythen mit wissenschaftlich sauberer Begründung', points: 2 },
        { criterion: 'Sinnvolle 4-stufige Expositionshierarchie inkl. Benennung von Sicherheitsverhalten/Reaktionsverhinderung', points: 3 },
        { criterion: 'Realistische, empathische Akut-Sätze für den Umgang mit Anspannung', points: 2 },
      ],
      solution:
        'Beispiel-Kompass (Soziale Angst vor Redebeiträgen):\n1. Kreislauf:\n- Auslöser: Team-Meeting, Frage in die Runde.\n- Gedanke: „Wenn meine Stimme zittert, denken alle, ich bin völlig inkompetent.“\n- Körper/Gefühl: Herzklopfen, Hitze im Gesicht, Scham/Angst.\n- Vermeidung/Sicherheitsverhalten: Schweigen oder Blick starr auf den Laptop.\n- Folge: Kurzfristig Erleichterung (negative Verstärkung), langfristig wächst die Angst vor dem nächsten Meeting.\n2. Zwei Mythen korrigiert:\n- Mythos 1: „Wenn ich mich aus Meetings heraushalte, beruhigt sich meine Angst irgendwann.“ → Realität: Vermeidung hält die Katastrophenerwartung am Leben und verstärkt die Angst.\n- Mythos 2: „Sichtbare Nervosität ruiniert meinen Ruf sofort.“ → Realität: Die meisten Zuhörer:innen bemerken leichtes Zittern kaum oder finden es menschlich.\n3. Gestufte Expositionshierarchie (ohne Wegschauen & ohne stummes Auswendiglernen):\n- Stufe 1: Einer Kollegin im 2er-Gespräch eine eigene Idee vorstellen.\n- Stufe 2: In kleiner Runde (5 Personen) eine kurze Rückfrage mit Blickkontakt stellen.\n- Stufe 3: Im 12er-Meeting einen 2-Minuten-Punkt anhand von 3 Stichworten vortragen.\n- Stufe 4: Frei eine kurze Zusammenfassung geben und eine 2-Sekunden-Denkpause aushalten.\n4. Akut-Anker:\n- „Herzklopfen heißt nur, mein Körper gibt Energie — ich darf nervös sein und trotzdem sprechen.“\n- „Ich bleibe im Kontakt mit dem Raum und teste, wie die Gruppe tatsächlich reagiert.“',
    },
  };

  // =========================================================================
  // STUFE 3: Depression, Burnout, Trauma & Schlaf
  // =========================================================================
  const s3: Stage = {
    id: 'spcl-st3',
    name: 'Stufe 3: Depression, Burnout, Trauma & Schlaf',
    goal: 'Klinische Depression nach ICD-11 und Aaron Becks Kognitive Triade verstehen, chronischen Stress, HPA-Achse und Burnout sauber von Depression abgrenzen sowie Trauma, PTBS, Flashbacks und die Wechselwirkung zwischen Schlaf und Psyche fundiert einordnen.',
    sheet: `# Klinische Psychologie Stufe 3 – Spickzettel

- **Depressive Episode (ICD-11):** Mehr als bloße Traurigkeit — anhaltend über **mindestens 2 Wochen**, die meiste Zeit des Tages.
  - **Kernsymptome (mind. 1 erforderlich):** (1) Anhaltend gedrückte Stimmung oder (2) Deutlich vermindertes Interesse / Freudlosigkeit (**Anhedonie**).
  - **Zusatzsymptome (u. a.):** Antriebsmangel/Erschöpfung, Konzentrations-/Entscheidungsprobleme, Schlafstörungen (z. B. Früherwachen), Appetit-/Gewichtsveränderung, Wertlosigkeits-/Schuldgefühle, Hoffnungslosigkeit, psychomotorische Verlangsamung/Unruhe, wiederkehrende Todes- oder Suizidgedanken.
- **Kognitive Triade nach Aaron Beck:** In einer Depression färbt eine dunkle Brille drei Bereiche gleichzeitig negativ ein: **Selbstbild** („Ich bin unfähig“), **Weltbild** („Niemand versteht mich / alles ist feindselig“) und **Zukunftsbild** („Es wird niemals besser“).
- **Typische kognitive Verzerrungen:** **Alles-oder-Nichts-Denken**, **Übergeneralisierung**, **Katastrophisieren**, **Gedankenlesen**, **Mentaler Filter** (nur Fehler zählen, Erfolge abwerten).
- **HPA-Achse & Chronischer Stress:** Stressor → **Hypothalamus** (CRH) → **Hypophyse** (ACTH) → **Nebennierenrinde** (**Cortisol**). Kurzfristig hilfreich; chronisch erhöhtes Cortisol ohne Regeneration stört Schlaf, Immunsystem, Konzentration und Stimmung.
- **Burnout (ICD-11 QD85) vs. Depression:** Burnout ist im ICD-11 **keine eigenständige psychische Erkrankung**, sondern ein **berufsbezogenes Phänomen** (3 Dimensionen: emotionale/körperliche Erschöpfung, mentale Distanz/Zynismus gegenüber dem Job, reduzierte berufliche Wirksamkeit). Eine **Depression** hingegen erfasst meist **alle Lebensbereiche** (auch Freizeit, Familie, Hobbies) und geht oft mit tiefer Hoffnungslosigkeit und Selbstabwertung einher — unbehandelter Dauerstress/Burnout kann jedoch in eine Depression übergehen!
- **Trauma & PTBS (ICD-11):** Ein Trauma ist ein extrem bedrohliches oder entsetzliches Ereignis. Viele Betroffene verarbeiten es mit sozialem Halt; eine **PTBS** entsteht bei anhaltendem Symptomkomplex über mehrere Wochen: (1) **Wiedererleben im Hier und Jetzt** (Flashbacks, Albträume, Trigger), (2) **Vermeidung** von Erinnerungen/Orten, (3) **anhaltende Bedrohungswahrnehmung / Hyperarousal** (Schreckhaftigkeit, Wachsamkeit). **Grounding (5-4-3-2-1)** holt bei Triggern zurück in die Gegenwart.
- **Schlaf & Psyche (bidirektional):** Psychische Belastung stört den Schlaf — und chronischer Schlafmangel schwächt umgekehrt die Emotionsregulation und erhöht das Risiko für Depression & Angst. Evidenzbasierte Hilfe: **KVT-I** (regelmäßige Aufstehzeit, Bett nur für Schlaf, Stimuluskontrolle, Abendschutz).`,
    lessons: [
      {
        id: 'spcl-l7',
        title: 'Depression verstehen: Haupt- & Zusatzsymptome & Kognitive Triade nach Aaron Beck',
        goal: 'Vorübergehende Traurigkeit von einer depressiven Episode nach ICD-11 unterscheiden, Becks Kognitive Triade erklären und typische kognitive Verzerrungen sicher im Text erkennen.',
        set: makeSet('spcl-l7-set', now, {
          kind: 'general',
          topic: 'Depression, ICD-11-Symptome & Kognitive Triade (Beck)',
          intro: '„Jeder ist doch mal schlecht drauf!“ — genau dieses Missverständnis macht Betroffenen das Leben so schwer. Eine Depression ist keine Laune, sondern eine ernsthafte, aber gut behandelbare Erkrankung, die Stimmung, Körper, Antrieb und Denken gleichzeitig verändert.',
          style: 'discovery',
          format: 'deepdive',
          mission: {
            title: 'Die dunkle Brille durchschauen',
            role: 'Psychoedukations-Coach',
            setting: 'Warum fühlt sich in einer Depression selbst ein kleiner Fehler wie ein endgültiger Beweis des eigenen Versagens an?',
            goal: 'Unterscheide Kern- und Zusatzsymptome nach ICD-11, verstehe Aaron Becks Kognitive Triade und markiere kognitive Verzerrungen direkt im inneren Monolog.',
          },
          hook: {
            title: 'Erst kurz prüfen: Traurigkeit oder depressive Episode?',
            text: 'Nach einer enttäuschenden Note ist Lea drei Tage lang niedergeschlagen, schaut aber am Wochenende mit ihrer besten Freundin einen Film, kann dabei lachen und startet Montag wieder motiviert. Ganz anders bei Jonas: Seit vier Wochen empfindet er bei gar nichts mehr Freude, wacht täglich um 4 Uhr auf, fühlt sich bleiern erschöpft und denkt „Ich bin für alle nur eine Last“.',
            analogy: 'Traurigkeit ist wie ein heftiger Regenschauer — eine Depression wie wochenlanger dichter Nebel, der Farben, Energie und Perspektive verschluckt.',
            check: {
              type: 'choice',
              q: 'Was ist der zentrale Unterschied zwischen Leas Traurigkeit und Jonas’ Erleben?',
              options: [
                'Lea weint lauter als Jonas',
                'Bei Jonas halten gedrückte Stimmung, Freudlosigkeit (Anhedonie), Schlafstörung und tiefe Selbstabwertung über mehr als 2 Wochen hinweg und kontextübergreifend an',
                'Jonas hat einfach zu wenig Sport gemacht',
              ],
              correct: 1,
              why: 'Zeitdauer (≥ 2 Wochen), Verlust der Schwingungsfähigkeit/Freude (Anhedonie) und das Ausmaß körperlich-kognitiver Symptome trennen klinische Depression klar von normaler Traurigkeit.',
            },
          },
          glossary: [
            { term: 'Anhedonie', def: 'Deutlich verminderte oder fehlende Fähigkeit, Freude, Interesse oder Vergnügen an sonst angenehmen Aktivitäten zu empfinden — ein Kernsymptom der Depression.' },
            { term: 'Depressive Episode (ICD-11)', def: 'Mindestens 2 Wochen anhaltende Phase mit gedrückter Stimmung und/oder Anhedonie plus weiteren kognitiven, körperlichen und emotionalen Symptomen.' },
            { term: 'Kognitive Triade (Aaron Beck)', def: 'Typisches negatives Deutungsmuster in der Depression in Bezug auf drei Bereiche: sich selbst, die Welt/andere und die Zukunft.' },
            { term: 'Kognitive Verzerrungen', def: 'Systematisch einseitige Denkfehler (z. B. Alles-oder-Nichts, Übergeneralisierung, Katastrophisieren, Gedankenlesen), die negative Stimmung aufrechterhalten.' },
            { term: 'Verhaltensaktivierung', def: 'Evidenzbasiertes Grundprinzip der Depressionstherapie: kleine, machbare Aktivitäten trotz Antriebsmangel wieder einbauen, weil Aktivität oft VOR neuer Motivation kommt.' },
          ],
          bites: [
            {
              title: 'Mehr als Traurigkeit: Kern- & Zusatzsymptome nach ICD-11',
              text: 'Nach **ICD-11** liegt eine **depressive Episode** vor, wenn die Symptome **mindestens 2 Wochen lang** nahezu täglich und die meiste Zeit des Tages bestehen und den Alltag deutlich beeinträchtigen. Unterschieden werden:\n- **Kernsymptome (mindestens eines muss vorliegen):** (1) Anhaltend gedrückte, leere Stimmung oder (2) ausgeprägter Interessenverlust bzw. Freudlosigkeit (**Anhedonie** — selbst Lieblingsmusik oder Freunde fühlen sich „taub“ an).\n- **Zusatzsymptome:** Bleierner Antriebsmangel, Konzentrations- und Entscheidungsprobleme, Schlafstörungen (oft frühes Erwachen mit Morgentief), Appetitverlust oder Heißhunger, übermäßige Schuld- oder Wertlosigkeitsgefühle, Hoffnungslosigkeit sowie wiederkehrende Todes- oder Suizidgedanken.\nWichtig: Depression ist **nicht** bloß „traurig sein“ — viele Betroffene beschreiben vor allem eine quälende **Gefühllosigkeit („Gefühl der Gefühllosigkeit“)** und körperliche Schwere.',
              contrast: {
                myth: '„Wer wirklich depressiv ist, weint den ganzen Tag im dunklen Zimmer — wer im Büro noch lächelt, kann gar keine Depression haben.“',
                reality: 'Depression zeigt sich sehr unterschiedlich: Manche wirken äußerlich noch „funktionierend“, kämpfen aber innerlich mit schwerer Erschöpfung, Leere, Gereiztheit, Schlafverlust und tiefer Selbstabwertung.',
                why: 'Gerade weil Depression oft unsichtbar bleibt, sind Aufklärung und offenes Nachfragen so wichtig.',
              },
              takeaway: 'Eine Depression betrifft Gefühl, Denken, Körper und Antrieb gleichzeitig — sie ist eine anerkannte Erkrankung und kein Mangel an Disziplin.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche zwei Symptome zählen im ICD-11 zu den Kernsymptomen einer depressiven Episode (Zeitdauer mindestens 2 Wochen)?',
                options: [
                  'Höhenangst und Waschzwang',
                  'Anhaltend gedrückte Stimmung und/oder deutlicher Verlust von Interesse und Freude (Anhedonie)',
                  'Vorübergehender Muskelkater und ein einzelner schlechter Tag',
                ],
                correct: 1,
                why: 'Gedrückte Stimmung und/oder Anhedonie über mindestens 2 Wochen bilden das klinische Kernkriterium im ICD-11 (ergänzt durch mehrere Zusatzsymptome).',
              },
            },
            {
              title: 'Aaron Becks Kognitive Triade: Die drei Seiten der dunklen Brille',
              text: 'Der Pionier der kognitiven Therapie, **Aaron T. Beck**, entdeckte ein typisches Muster im Denken depressiver Menschen — die **Kognitive Triade**. Wie eine grau getönte Sonnenbrille färbt die Depression drei Bereiche gleichzeitig negativ ein:\n1. **Negatives Selbstbild:** „Ich bin wertlos, schwach und mache alles falsch.“\n2. **Negatives Weltbild:** „Die Welt ist überfordernd und andere Menschen lehnen mich ab.“\n3. **Negatives Zukunftsbild:** „Es wird niemals besser werden — jede Mühe ist sinnlos.“\nDieses dritte Element — die **Hoffnungslosigkeit** — ist klinisch besonders bedeutsam, weil sie Betroffene davon abhalten kann, Hilfe zu suchen, obwohl Depressionen heute sehr gut behandelbar sind!',
              analogy: 'Wenn du eine grau getönte Brille trägst, sieht selbst ein sonniger Park trüb aus — die Trübheit liegt aber in den Gläsern der Depression, nicht in der objektiven Wirklichkeit.',
              takeaway: 'Die Depression flüstert „Es bleibt für immer so“ — das ist ein **Symptom** der Erkrankung, keine objektive Zukunftsprognose!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Zur Kognitiven Triade nach Aaron Beck gehören das negative Bild von sich selbst, von der Welt/Umgebung und von der eigenen Zukunft.',
                answer: true,
                why: 'Genau! Selbst, Welt und Zukunft bilden die drei Ecken der Kognitiven Triade.',
              },
            },
            {
              title: 'Kognitive Verzerrungen: Wie automatische Denkfehler das Tief verstärken',
              text: 'Innerhalb der Kognitiven Triade arbeiten blitzschnelle **kognitive Verzerrungen** (automatische Gedanken):\n- **Alles-oder-Nichts-Denken (Schwarz-Weiß):** „Wenn ich nicht perfekt bin, bin ich ein totaler Versager.“\n- **Übergeneralisierung:** Aus einem einzelnen Rückschlag wird „Immer scheitere ich bei allem!“\n- **Katastrophisieren:** Sofort das schlimmstmögliche Szenario als sicher annehmen („Nach diesem Fehler werde ich garantiert gekündigt und stehe auf der Straße“).\n- **Gedankenlesen:** Ohne Beleg unterstellen, was andere negativ denken („Sie hat nicht gelächelt — sicher hasst sie mich“).\n- **Mentaler Filter:** Neun Komplimente überhören und den einzigen Kritikpunkt zehnfach vergrößern.\nWer diese Muster beim Namen nennt („Aha, das ist gerade Übergeneralisierung!“), schafft einen ersten, heilsamen Abstand zwischen **sich selbst** und **dem depressiven Gedanken**.',
              pitfall: 'Gedanken als Verzerrung zu erkennen heißt **nicht**, sich selbst zu beschimpfen („Schon wieder falsch gedacht!“) — sondern sie neugierig und freundlich zu prüfen.',
              takeaway: 'Ein Gedanke fühlt sich in der Depression wie eine 100-%-Tatsache an — dabei ist er oft nur eine überprüfbare Hypothese.',
              check: {
                type: 'choice',
                q: 'Nach einer kritischen Rückmeldung zu einer Folie denkt jemand: „Niemand im Team respektiert mich, und ich werde sowieso bei jedem Projekt scheitern.“ Welche Verzerrungen stecken darin?',
                options: [
                  'Realistische Faktenanalyse',
                  'Gedankenlesen („Niemand respektiert mich“) und Übergeneralisierung („bei jedem Projekt scheitern“)',
                  'Ausschließlich der Barnum-Effekt',
                ],
                correct: 1,
                why: 'Aus einer einzigen Folien-Rückmeldung wird pauschal auf die Gedanken aller anderen und auf jedes künftige Projekt geschlossen.',
              },
            },
          ],
          figures: [
            {
              caption: 'ICD-11-Überblick: Kernsymptome und häufige Zusatzsymptome einer depressiven Episode (≥ 2 Wochen).',
              diagram: {
                type: 'compare',
                title: 'Depressive Episode (ICD-11 · ≥ 2 Wochen)',
                columns: [
                  {
                    title: 'Kernsymptome (mind. 1)',
                    items: ['Anhaltend gedrückte / leere Stimmung', 'Interessenverlust & Freudlosigkeit (Anhedonie)', 'Fast täglich, die meiste Zeit des Tages'],
                  },
                  {
                    title: 'Häufige Zusatzsymptome',
                    items: ['Antriebsmangel & bleierne Müdigkeit', 'Schlaf- & Appetitveränderungen', 'Konzentrations- & Entscheidungsnot', 'Wertlosigkeit, Schuld, Hoffnungslosigkeit'],
                  },
                ],
              },
            },
            {
              caption: 'Die Kognitive Triade nach Aaron Beck: Drei negative Sichtweisen verstärken sich wechselseitig.',
              diagram: beckTriadDiagram,
            },
          ],
          example: {
            problem: 'Sarah hat heute verschlafen und kam 15 Minuten zu spät ins Seminar. Ihr automatischer Gedanke: „Ich bekomme wirklich gar nichts mehr auf die Reihe — alle halten mich für faul, und das ganze Semester ist jetzt gelaufen.“ Wie zerlegst du diesen Satz mithilfe von Beck?',
            steps: [
              'Kognitive Triade erkennen: Selbst („Ich bekomme gar nichts auf die Reihe“), Welt/Andere („Alle halten mich für faul“), Zukunft („Das ganze Semester ist gelaufen“).',
              'Konkrete Verzerrungen benennen: Übergeneralisierung („gar nichts mehr“), Gedankenlesen („alle halten mich für faul“) und Katastrophisieren („ganzes Semester gelaufen“).',
              'Realitätscheck ansetzen: „Ich bin heute einmal 15 Minuten zu spät gekommen. Das ist ärgerlich, aber ich habe letzte Woche alle Aufgaben abgegeben — und ich weiß gar nicht, was die anderen denken.“',
            ],
            answer: 'In einem einzigen Satz zeigen sich alle drei Ecken der Kognitiven Triade plus Übergeneralisierung, Gedankenlesen und Katastrophisieren.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum entlastet es oft schon, einem solchen Satz ein Label wie „Aha, das ist Katastrophisieren“ zu geben?',
              options: [
                'Weil Abstand entsteht: Man sieht den Satz als gefärbten Gedanken statt als unumstößliche Wahrheit',
                'Weil man danach nie wieder Fehler macht',
              ],
              correct: 0,
              explain: 'Diese Distanzierung (kognitive Defusion / Metakognition) ist der erste Schritt aus der Grübelspirale.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 2,
              sourceTitle: 'Gedankenprotokoll: Nach einem kleinen Fehler bei einer Gruppenabgabe',
              prompt: 'Entlarve die **kognitiven Verzerrungen** im inneren Monolog! Markiere **Alles-oder-Nichts**, **Gedankenlesen**, **Übergeneralisierung** und **Katastrophisieren**.',
              tags: [
                { id: 'allnone', label: 'Alles-oder-Nichts', color: '#7c3aed' },
                { id: 'mindread', label: 'Gedankenlesen', color: '#0284c7' },
                { id: 'overgen', label: 'Übergeneralisierung', color: '#d97706' },
                { id: 'catast', label: 'Katastrophisieren', color: '#e11d48' },
              ],
              markup:
                'In unserer Präsentation hatte meine Tabelle einen Tippfehler. [[Entweder liefere ich fehlerfreie Arbeit ab oder ich bin komplett unfähig|allnone|Typisches Schwarz-Weiß- / Alles-oder-Nichts-Denken]]. Als die Dozentin kurz die Stirn runzelte, war mir sofort klar: [[Sie denkt bestimmt, dass ich überhaupt nicht ins Studium gehöre|mindread|Ungeprüfte Unterstellung fremder Gedanken]]. Eigentlich ist es ja immer so: [[Mir gelingt grundsätzlich nie etwas richtig|overgen|Einzelereignis wird auf das gesamte Leben ausgedehnt]]. Wahrscheinlich [[falle ich jetzt durch das gesamte Modul und verliere am Ende meinen ganzen Abschluss|catast|Schlimmstes Extrem-Szenario ohne reale Belege]].',
              hints: ['Achte auf Signalwörter: „Entweder … oder komplett“ (Alles-oder-Nichts), „Sie denkt bestimmt“ (Gedankenlesen), „grundsätzlich nie“ (Übergeneralisierung), „verliere am Ende alles“ (Katastrophisieren).'],
              explain: 'Alle vier Verzerrungen treten in depressiven Grübelphasen extrem häufig auf und lassen sich durch gezieltes Benennen entkräften.',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Beschreibung korrekt ein: **ICD-11 Kernsymptom**, **ICD-11 Zusatzsymptome** oder **Normale Alltagsschwankung**.',
              groups: ['Kernsymptom (Depression)', 'Zusatzsymptome (Depression)', 'Normale Alltagsschwankung'],
              items: [
                { text: 'Seit 4 Wochen keine Freude mehr an Hobbys, Musik oder Treffen (Anhedonie)', group: 0 },
                { text: 'Einen Abend lang enttäuscht sein, weil der Lieblingsverein verloren hat, am nächsten Tag wieder munter', group: 2 },
                { text: 'Anhaltendes Früherwachen um 4 Uhr, Appetitverlust und quälende Konzentrationsstörungen', group: 1 },
                { text: 'Seit 3 Wochen fast durchgängig tiefe gedrückte Stimmung und innere Leere', group: 0 },
                { text: 'Wiederkehrende Gefühle von Wertlosigkeit, unbegründeter Schuld und tiefer Hoffnungslosigkeit', group: 1 },
                { text: 'Nach einem langen Arbeitstag erschöpft sein und sich nach einer guten Nacht wieder fit fühlen', group: 2 },
              ],
              hints: ['Gedrückte Stimmung & Anhedonie = Kernsymptome; Schlaf/Appetit/Konzentration/Wertlosigkeit = Zusatzsymptome.'],
              explain: 'Erst Dauer (≥ 2 Wochen) und Bündelung aus Kern- und Zusatzsymptomen kennzeichnen eine klinische depressive Episode.',
            },
            makeLabelTask(
              'Beschrifte die drei Ecken und das Zentrum von Aaron Becks Kognitiver Triade.',
              beckTriadDiagram,
              [0, 1, 2, 3],
              ['In der Mitte steht die depressive Sichtweise; die drei Zweige betreffen Selbst, Welt und Zukunft.'],
              'Die Kognitive Triade umfasst negative Überzeugungen über sich selbst, die Welt und die Zukunft.',
            ),
            {
              type: 'spotError',
              prompt: 'Finde die fachlich falsche Aussage über Depressionen.',
              steps: [
                'Nach ICD-11 müssen Symptome einer depressiven Episode mindestens 2 Wochen lang anhalten.',
                'Anhedonie (Verlust von Freude und Interesse) ist neben gedrückter Stimmung ein zentrales Kernsymptom.',
                'Wenn eine depressive Person wieder mehr Freude spüren will, sollte sie unbedingt warten, bis die volle Motivation von selbst zurückkommt, bevor sie kleine Aktivitäten startet.',
                'Depressionen sind gut erforscht und lassen sich durch Psychotherapie (und je nach Schweregrad auch medikamentös) wirksam behandeln.',
              ],
              errorIndex: 2,
              fixes: [
                'In der Depression kommt Motivation selten vor dem Handeln — deshalb setzt die Verhaltensaktivierung bewusst auf winzige, machbare Schritte (z. B. 10 Minuten Spaziergang), durch die positive Erfahrungen erst wieder möglich werden.',
                'Eine depressive Episode dauert definitionsgemäß höchstens 2 Tage.',
                'Depressionen sind grundsätzlich nicht behandelbar.',
              ],
              correctFix: 0,
              hints: ['Was lehrt das Prinzip der Verhaltensaktivierung über das Verhältnis von Motivation und kleinen Handlungen?'],
              explain: 'Auf Motivation zu warten füttert den Rückzug — kleine, druckfreie Aktivitäten durchbrechen die Abwärtsspirale sanft.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Ein Freund steckt seit 4 Wochen in einer tiefen Antriebslosigkeit und schaut durch Becks „dunkle Brille“. Begleite ihn klug, warm und wissenschaftlich fundiert!',
              start: 'd1',
              meters: [
                { id: 'hoffnung', label: 'Entlastung & Hoffnung', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'klarheit', label: 'Fachliche Klarheit', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'd1',
                  text: 'Dein Freund Felix sagt leise: „Seit einem Monat freue ich mich über gar nichts mehr, schlafe ab 4 Uhr nicht mehr und kriege einfach nichts hin. Ich bin total wertlos — das wird doch nie wieder anders.“',
                  choices: [
                    {
                      text: '„Es tut mir sehr leid, dass du dich gerade so schwer fühlst, Felix. Was du beschreibst — über Wochen Freudlosigkeit, Früherwachen, diese Hoffnungslosigkeit — klingt nach typischen Symptomen einer Depression, nicht nach persönlichem Versagen. Dass die Zukunft hoffnungslos wirkt, gehört leider zur Erkrankung selbst.“',
                      next: 'd2_good',
                      score: 2,
                      feedback: 'Wunderbar! Du validierst sein Leid, entlastest ihn von Schuld und entlarvst die Hoffnungslosigkeit als Teil der Kognitiven Triade.',
                      effects: { hoffnung: 25, klarheit: 25 },
                    },
                    {
                      text: '„Ach komm, anderen geht es doch viel schlechter! Lächle mal mehr und denk einfach positiv, dann geht das weg.“',
                      next: 'd2_bad',
                      score: 0,
                      feedback: 'Vergleiche und „Denk positiv!“-Druck verstärken Schuldgefühle („Ich kriege nicht mal Positivdenken hin“) und Isolation.',
                      effects: { hoffnung: -25, klarheit: -20 },
                    },
                  ],
                },
                {
                  id: 'd2_good',
                  text: 'Felix schaut dich überrascht an: „Meinst du wirklich, das ist nicht einfach Faulheit? Aber ich habe kaum Kraft, jetzt einen ganzen Therapieplatz zu suchen.“',
                  choices: [
                    {
                      text: '„Absolut nicht Faulheit! Und wir müssen heute keinen Berg besteigen: Ein winziger erster Schritt reicht — wollen wir morgen gemeinsam kurz bei deiner Hausärztin oder der 116 117 für eine Erstsprechstunde anrufen, und heute nur 10 Minuten frische Luft schnappen?“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Hervorragend! Du senkst die Hürde, nutzt kleine machbare Schritte und bahnst professionelle Hilfe an.',
                      effects: { hoffnung: 30, klarheit: 25 },
                    },
                    {
                      text: '„Warte einfach erst mal ab, bis du dich wieder topfit fühlst, dann meldest du dich irgendwann bei einem Arzt.“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Auf spontane Energie zu warten verzögert Hilfe unnötig — genau dafür gibt es niedrigschwellige Begleitung.',
                      effects: { hoffnung: -10, klarheit: -10 },
                    },
                  ],
                },
                {
                  id: 'd2_bad',
                  text: 'Felix verstummt und schaut zu Boden: „Siehst du, ich wusste, dass ich nur nerve.“ Wie fängst du das Gespräch jetzt respektvoll auf?',
                  choices: [
                    {
                      text: '„Stopp, Felix — das war ein blöder Spruch von mir, tut mir echt leid! Du nervst überhaupt nicht. Vier Wochen Freudlosigkeit und Schlafverlust sind ernst und kein Charakterfehler. Ich bin da — wollen wir gemeinsam nach einer ersten ärztlichen oder psychotherapeutischen Anlaufstelle schauen?“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Ehrliche Entschuldigung und klare fachliche Korrektur öffnen die Tür wieder!',
                      effects: { hoffnung: 25, klarheit: 20 },
                    },
                    {
                      text: '„Na ja, ein bisschen mehr Mühe musst du dir schon geben.“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Moralischer Druck verschärft Selbstabwertung und Rückzug.',
                      effects: { hoffnung: -20, klarheit: -15 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Einfühlsam und fachlich stark! Du hast Schuld genommen, die Kognitive Triade durchschaut und einen machbaren ersten Schritt in Richtung professioneller Hilfe gestaltet.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Erkenntnis: Bei Depression helfen keine Durchhalteparolen, sondern Entlastung, kleine Schritte und der Weg zu professioneller Unterstützung.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Druck und Vergleiche verschließen Betroffene. Probiere das Gespräch noch einmal mit warmem Verständnis und klinischem Wissen!',
                  choices: [],
                },
              ],
              hints: ['Keine „Reiß dich zusammen“-Floskeln — stattdessen Symptome normalisieren, Hoffnungslosigkeit als Teil der Erkrankung einordnen und bei einem kleinen ersten Schritt helfen.'],
              explain: 'Wer Depression als behandelbare Erkrankung statt als Faulheit benennt, nimmt Betroffenen oft den schwersten Stein von der Seele.',
            },
          ],
        }),
      },
      {
        id: 'spcl-l8',
        title: 'Chronischer Stress, HPA-Achse & Burnout (Abgrenzung zu Depression & Regeneration)',
        goal: 'Die Stresskaskade der HPA-Achse verstehen, Burnout (ICD-11 QD85) sauber von einer Depression abgrenzen und echte Regeneration von Schein-Erholung unterscheiden.',
        set: makeSet('spcl-l8-set', now, {
          kind: 'general',
          topic: 'HPA-Achse, Chronischer Stress & Burnout',
          intro: 'Kurzfristiger Stress macht uns wach und leistungsfähig — doch wenn der innere Alarm monatelang durchläuft, kippt das System. Wie arbeitet unsere biologische Stressachse, was genau ist Burnout laut ICD-11, und wie sieht echte Regeneration aus?',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Dauerstress stoppen, bevor der Akku tiefentladen ist',
            role: 'Gesundheits-Navigator:in',
            setting: 'Hoher Druck, Zynismus im Job und abends trotz Erschöpfung hellwach im Bett — ist das „nur Stress“, Burnout oder schon eine Depression?',
            goal: 'Verfolge die HPA-Achse vom Gehirn bis zum Cortisol, trenne Burnout (QD85) von Depression und erlebe im Stroop-Labor kognitive Ermüdung.',
          },
          glossary: [
            { term: 'HPA-Achse', def: 'Hypothalamus-Hypophysen-Nebennierenrinden-Achse: zentrale hormonelle Stressachse, die über CRH und ACTH die Ausschüttung von Cortisol steuert.' },
            { term: 'Cortisol', def: 'Wichtigstes Stresshormon der Nebennierenrinde: mobilisiert kurzfristig Glukose und Energie, schadet aber bei chronischer Dauererhöhung Schlaf, Gedächtnis und Immunabwehr.' },
            { term: 'Burnout (ICD-11 QD85)', def: 'Im ICD-11 ausdrücklich keine psychische Krankheit, sondern ein arbeitsbezogenes Phänomen infolge nicht erfolgreich bewältigten chronischen Arbeitsstresses.' },
            { term: 'Psychologisches Detachment', def: 'Inneres Abschalten von Arbeitsgedanken in der Freizeit — einer der stärksten wissenschaftlich belegten Faktoren für echte Regeneration.' },
            { term: 'Allostatische Last', def: 'Körperlicher und psychischer „Verschleiß“, der entsteht, wenn Stresssysteme über lange Zeit ohne ausreichende Erholungsphasen im Dauerbetrieb laufen.' },
          ],
          bites: [
            {
              title: 'Die HPA-Achse: Von akutem Energieschub zu chronischer Dauerlast',
              text: 'Wenn wir eine Bedrohung oder Überforderung erleben, aktiviert der Körper zwei Stress-Systeme: Blitzschnell feuert der Sympathikus (Adrenalin) — und wenige Minuten später die **HPA-Achse** (*Hypothalamus-Pituitary-Adrenal*):\n1. Der **Hypothalamus** im Gehirn schüttet **CRH** aus.\n2. Die **Hypophyse** (Hirnanhangdrüse) reagiert mit **ACTH** ins Blut.\n3. Die **Nebennierenrinde** produziert **Cortisol**.\nKurzfristig ist Cortisol genial: Es stellt Energie bereit und dämpft Entzündungen. Über eine **negative Rückkopplung** bremst Cortisol die Achse normalerweise wieder ab. Bei **chronischem Dauerstress** ohne Erholung steigt jedoch die **allostatische Last**: Das Rückkopplungs-System gerät aus dem Takt — Folgen sind oft Einschlaf-/Durchschlafstörungen, geschwächte Immunabwehr, Konzentrationsabfall (exekutive Kontrolle leidet — teste es im **Stroop-Labor**!) und emotionale Erschöpfung.',
              analogy: 'Wie ein Auto im ersten Gang auf der Autobahn: Für einen kurzen steilen Hügel sinnvoll, aber wer 400 Kilometer im roten Drehzahlbereich fährt, riskiert einen Motorschaden.',
              takeaway: 'Nicht Stress an sich macht krank — sondern fehlende Erholung zwischen den Stressspitzen.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'In welcher Reihenfolge läuft die hormonelle Stresskaskade der HPA-Achse ab?',
                options: [
                  'Nebennierenrinde → Hypothalamus → Hypophyse',
                  'Hypothalamus (CRH) → Hypophyse (ACTH) → Nebennierenrinde (Cortisol)',
                  'Hypophyse → Schilddrüse → Adrenalin',
                ],
                correct: 1,
                why: 'H = Hypothalamus (CRH), P = Pituitary/Hypophyse (ACTH), A = Adrenal/Nebennierenrinde (Cortisol)!',
              },
            },
            {
              title: 'Burnout (ICD-11 QD85) vs. Depression: Ähnlich, aber nicht identisch',
              text: 'Die WHO definiert **Burnout** im **ICD-11 (Code QD85)** sehr präzise — als **berufsbezogenes Phänomen** durch chronischen, nicht erfolgreich bewältigten Arbeitsstress, ausdrücklich **nicht** als eigenständige medizinische Krankheit. Drei Dimensionen kennzeichnen Burnout (nach Maslach):\n1. **Gefühl der Energieerschöpfung** (ausgebrannt, leer).\n2. **Zunehmende mentale Distanz, Negativismus oder Zynismus** gegenüber dem eigenen Job.\n3. **Reduzierte berufliche Leistungsfähigkeit / Wirksamkeit.**\n**Entscheidende Abgrenzung zur Depression:** Burnout ist zunächst **kontextgebunden an die Arbeit** — im Urlaub oder bei Freunden können Betroffene oft noch Aufatmen und Freude spüren. Eine **Depression** hingegen durchdringt **alle Lebensbereiche** (inkl. Hobbys, Familie) und bringt oft tiefe Wertlosigkeit, Schuld und Hoffnungslosigkeit mit sich. Wichtig: Ein schwerer, unbehandelter Burnout ist ein **hoher Risikofaktor**, in eine klinische Depression überzugehen!',
              contrast: {
                myth: '„Burnout ist einfach nur ein vornehmeres, moderneres Wort für genau dasselbe wie eine Depression.“',
                reality: 'Es gibt große Überschneidungen (z. B. Erschöpfung), aber einen wichtigen klinischen Unterschied: **Kontextgebundener Arbeitsstress (Burnout QD85)** vs. **kontextübergreifende psychische Erkrankung (Depression)** — beides muss sauber ärztlich/psychotherapeutisch abgeklärt werden!',
                why: 'Bei reinem Urlaub verschwindet eine klinische Depression meist nicht — und bei Burnout braucht es neben persönlicher Erholung fast immer auch Veränderungen an den Arbeitsbedingungen.',
              },
              takeaway: 'Burnout startet im Arbeitskontext (Erschöpfung, Zynismus, Leistungsabfall) — wer Warnsignale ignoriert, riskiert den Übergang in eine Depression.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im ICD-11 wird Burnout (QD85) als arbeitsbezogenes Phänomen mit Erschöpfung, mentaler Distanz/Zynismus und verminderter beruflicher Wirksamkeit beschrieben — nicht als eigenständige psychische Erkrankung.',
                answer: true,
                why: 'Exakt so definiert es die WHO im ICD-11 — und betont zugleich, dass vor der Einordnung Depression und Angststörungen ausgeschlossen werden müssen.',
              },
            },
            {
              title: 'Frühwarnsignale & echte Regeneration: Warum „Sofa + Grübeln“ nicht erholt',
              text: 'Frühwarnsignale chronischer Überlastung zeigen sich auf vier Ebenen: **körperlich** (Verspannung, Schlafprobleme, häufige Infekte), **kognitiv** (Vergesslichkeit, Konzentrationslücken), **emotional** (Reizbarkeit, Zynismus, innere Leere) und **im Verhalten** (Pausen streichen, sozialer Rückzug, abends noch Dienst-Mails checken). Arbeits- und Gesundheitspsychologin **Sabine Sonnentag** zeigte, was **echte Regeneration** ausmacht:\n- **Psychologisches Detachment:** Mental wirklich abschalten (Feierabend-Ritual, Handy-Grenzen).\n- **Entspannung & Schlaf:** Parasympathikus aktivieren, Schlafzeiten schützen.\n- **Mastery-Erlebnisse:** Kleine außerberufliche Aktivitäten, die Freude und Können vermitteln (Sport, Musik, Kochen, Natur).\n- **Kontrolle & Arbeitsgestaltung:** Grenzen kommunizieren, Aufgaben priorisieren — denn strukturelle Überlastung lässt sich nicht allein durch Atemübungen wegmeditieren!',
              pitfall: 'Drei Stunden erschöpft auf dem Sofa durch News und Arbeits-Chats zu scrollen fühlt sich nach Pause an, verhindert aber echtes **psychologisches Detachment** — das Gehirn bleibt im Alarmmodus.',
              takeaway: 'Echte Regeneration braucht mentale Distanz von der Arbeit — und langfristig auch faire, realistische Arbeitsbedingungen.',
              check: {
                type: 'choice',
                q: 'Was bezeichnet der Begriff „Psychologisches Detachment“ in der Erholungsforschung?',
                options: [
                  'Die körperliche und vor allem gedankliche Distanzierung von der Arbeit in der Freizeit',
                  'Die dauerhafte Gleichgültigkeit gegenüber Freunden und Familie',
                  'Das Erledigen von E-Mails spät abends im Bett',
                ],
                correct: 0,
                why: 'Erst wenn das Gehirn in der Freizeit nicht weiter über offene Aufgaben kreist, fährt die HPA-Achse zuverlässig herunter.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die HPA-Achse steuert unsere hormonelle Stressantwort — bei Dauerstress ohne Pause steigt die allostatische Last.',
              diagram: {
                type: 'flow',
                title: 'Stresskaskade: HPA-Achse',
                steps: [
                  'Stressor wahrgenommen',
                  'Hypothalamus → CRH',
                  'Hypophyse → ACTH',
                  'Nebennierenrinde → Cortisol',
                  'Normal: Rückkopplung bremst (Dauerstress stört)',
                ],
                highlight: 'Nebennierenrinde → Cortisol',
              },
            },
            {
              caption: 'Saubere klinische Abgrenzung zwischen Burnout (ICD-11 QD85) und Depressiver Episode.',
              diagram: {
                type: 'compare',
                title: 'Burnout (QD85) vs. Depression',
                columns: [
                  {
                    title: 'Burnout (ICD-11 QD85)',
                    items: ['Berufsbezogenes Phänomen', 'Erschöpfung, Zynismus, Leistungsabfall', 'Freude außerhalb der Arbeit oft noch möglich', 'Braucht Entlastung & Job-Anpassung'],
                  },
                  {
                    title: 'Depressive Episode (ICD-11)',
                    items: ['Anerkannte psychische Erkrankung', 'Erfasst alle Lebensbereiche', 'Anhedonie, Wertlosigkeit, Hoffnungslosigkeit', 'Braucht professionelle Therapie / Medizin'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Nadine arbeitet seit 14 Monaten 55 Stunden pro Woche in einer unterbesetzten Abteilung. Sie ist chronisch müde, macht zynische Bemerkungen über Kund:innen und vergisst einfache Termine. Am Wochenende beim Wandern mit Freundinnen kann sie jedoch noch lachen und schöpft etwas Luft. Wie ordnest du das ein — und was braucht sie?',
            steps: [
              'Warnsignale erkennen: Erschöpfung, Zynismus gegenüber dem Job und kognitive Vergesslichkeit sind klassische Anzeichen chronischer Überlastung / eines Burnout-Prozesses.',
              'Kontext prüfen (Abgrenzung): Da sie außerhalb der Arbeit noch Freude erleben kann, spricht das Bild eher für arbeitsbezogene Überlastung (Burnout-Risiko) als für eine voll ausgeprägte Depression — eine ärztliche/fachliche Abklärung bleibt dennoch wichtig, weil die Grenze fließend ist!',
              'Zwei Hebel kombinieren: (1) Individuell: echtes psychologisches Detachment, Schlafschutz, keine Dienst-Mails abends; (2) Strukturell: Überlastungsgespräch mit der Leitung / Aufgabenpriorisierung statt nur „mehr Yoga“.',
            ],
            answer: 'Starkes arbeitsbezogenes Burnout-Risiko mit Übergangsgefahr — braucht sowohl persönliche Regeneration (Detachment) als auch strukturelle Entlastung im Job + ggf. ärztlichen Check.',
          },
          labs: [
            {
              type: 'psychLab',
              mode: 'stroop',
              preset: 'stroop',
              experiment: 'Stroop-Effekt',
              ask: 'Teste deine exekutive Kontrolle im Stroop-Labor! Unter chronischem Stress und Schlafmangel steigt diese kognitive Interferenz deutlich an — Fehler und Vergesslichkeit nehmen zu.',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe die 4 Stationen der hormonellen Stresskaskade (**HPA-Achse**) in die richtige biologische Reihenfolge.',
              items: [
                'Wahrnehmung eines anhaltenden Stressors im Gehirn',
                'Hypothalamus schüttet CRH aus',
                'Hypophyse setzt ACTH in den Blutkreislauf frei',
                'Nebennierenrinde schüttet das Stresshormon Cortisol aus',
              ],
              hints: ['H-P-A von oben (Gehirn) nach unten (Nebenniere): Hypothalamus → Hypophyse → Nebennierenrinde.'],
              explain: 'Diese Kaskade mobilisiert kurzfristig Energie, belastet aber bei chronischer Daueraktivierung Schlaf, Gedächtnis und Stimmung.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Aussage zu: **Typisch für Burnout (ICD-11 QD85)**, **Typisch für Depression** oder **Echte Regeneration**.',
              groups: ['Burnout (arbeitsbezogen)', 'Depression (kontextübergreifend)', 'Echte Regeneration'],
              items: [
                { text: 'Zunehmender Zynismus gegenüber Kund:innen und Projekten, während im Urlaub noch echte Freude spürbar ist', group: 0 },
                { text: 'Seit 4 Wochen tiefe Freudlosigkeit (Anhedonie) in Beruf, Familie und Hobbys samt Wertlosigkeitsgefühlen', group: 1 },
                { text: 'Nach Feierabend bewusst Dienst-Handy ausschalten und beim Sport oder Kochen geistig abschalten (Detachment)', group: 2 },
                { text: 'Gefühl, trotz 55-Stunden-Woche beruflich immer weniger wirksam zu sein und emotional auszubrennen', group: 0 },
                { text: 'Anhaltende Hoffnungslosigkeit, Früherwachen und Gefühl der völligen inneren Leere in allen Lebensbereichen', group: 1 },
                { text: 'Feste Schlafenszeiten schützen und kleine erholsame Pausen ohne Bildschirm einhalten', group: 2 },
              ],
              hints: ['Arbeitsbezogen + Zynismus = Burnout; alle Lebensbereiche + Wertlosigkeit/Anhedonie = Depression; Detachment/Schlafschutz = Regeneration.'],
              explain: 'Die saubere Unterscheidung hilft, sowohl Arbeitsbedingungen anzupassen als auch bei Bedarf frühzeitig medizinisch-therapeutische Hilfe zu suchen.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den Merksatz zu Stressachse, Burnout und Erholung.',
              text: 'Am Ende der HPA-Achse schüttet die Nebennierenrinde das Stresshormon {{1}} aus; im ICD-11 gilt Burnout als {{2}} Phänomen, und für nachhaltige Erholung in der Freizeit ist mentales Abschalten ({{3}}) entscheidend.',
              gaps: [['Cortisol', 'Kortisol'], ['arbeitsbezogenes', 'berufsbezogenes', 'arbeitsbezogen'], ['Detachment', 'Psychologisches Detachment']],
              distractors: ['Anhedonie', 'Adrenalin'],
              hints: ['1: Hormon der Nebennierenrinde; 2: bezieht sich auf den Job; 3: engl. Fachwort aus der Erholungsforschung.'],
              explain: 'Cortisol, der arbeitsbezogene Kontext des Burnouts und psychologisches Detachment bilden die drei Pfeiler dieser Lektion.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde den Fehlschluss in diesem betrieblichen „Anti-Burnout-Konzept“.',
              steps: [
                'In einer Abteilung fallen durch Dauerüberlastung, Überstunden und ständige Abend-E-Mails mehrere Mitarbeitende erschöpft aus.',
                'Die Beschäftigten klagen über Schlafprobleme, Konzentrationsfehler und wachsenden Zynismus.',
                'Die Leitung beschließt: „Die Überstunden und die 24/7-Erreichbarkeit bleiben unverändert, aber alle bekommen eine verpflichtende 10-Minuten-Atem-App — Burnout ist schließlich ein reines Problem mangelnder individueller Resilienz.“',
                'Wirksame Burnout-Prävention kombiniert individuelle Erholung mit gesunden, realistischen Arbeitsbedingungen.',
              ],
              errorIndex: 2,
              fixes: [
                'Burnout entsteht aus chronischem Arbeitsstress — wenn strukturelle Überlastung und Dauererreichbarkeit bestehen bleiben, reicht eine Atem-App allein niemals aus; Arbeitsmenge und Grenzen müssen ebenfalls verändert werden.',
                'Atemübungen sind grundsätzlich gesundheitsschädlich.',
                'Schlafprobleme haben nichts mit chronischem Stress zu tun.',
              ],
              correctFix: 0,
              hints: ['Reicht reine individuelle Optimierung, wenn die strukturellen Arbeitsbedingungen dauerhaft überfordern?'],
              explain: 'Verhältnisprävention (faire Arbeitslast, klare Erreichbarkeitsgrenzen) und Verhaltensprävention (Detachment, Erholung) gehören immer zusammen.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Du bist mitten in einer heißen Projektphase und spürst deutliche Burnout-Frühwarnsignale. Triff kluge Entscheidungen für HPA-Achse, Grenzen und Regeneration!',
              start: 'b1',
              meters: [
                { id: 'akku', label: 'Energie-Akku', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'cortisol', label: 'Dauerstress-Level', init: 75, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'b1',
                  text: 'Seit 8 Wochen arbeitest du abends noch Mails ab, schläfst unruhig und merkst, dass du über Kolleg:innen plötzlich zynisch denkst. Heute Abend um 20:30 Uhr ploppt wieder eine „dringende“ Mail auf.',
                  choices: [
                    {
                      text: 'Ich erkenne Schlafverlust + Zynismus als Frühwarnsignale, schalte die Dienst-Benachrichtigungen ab 19 Uhr aus und schaffe bewusst psychologisches Detachment (Spaziergang ohne Handy).',
                      next: 'b2_good',
                      score: 2,
                      feedback: 'Stark! Du unterbrichst die Daueraktivierung der HPA-Achse und schützt deinen Feierabend.',
                      effects: { akku: 25, cortisol: -20 },
                    },
                    {
                      text: 'Ich beantworte die Mail sofort auf dem Sofa und scrolle danach noch zwei Stunden angespannt durch Arbeits-Chats.',
                      next: 'b2_bad',
                      score: 0,
                      feedback: 'Schein-Erholung auf dem Sofa ohne Detachment hält Cortisol und innere Unruhe bis tief in die Nacht hoch.',
                      effects: { akku: -15, cortisol: 15 },
                    },
                  ],
                },
                {
                  id: 'b2_good',
                  text: 'Am nächsten Tag merkst du: Die Arbeitslast im Team ist objektiv 30 % zu hoch für eine Person. Was ist jetzt der nachhaltigste Schritt?',
                  choices: [
                    {
                      text: 'Ich bereite eine sachliche Aufgabenliste vor und führe ein Priorisierungsgespräch mit meiner Leitung (Verhältnisprävention) — und achte weiter auf feste Pausen und Schlaf.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Perfekt! Du verbindest individuelle Erholung mit struktureller Klärung statt dich still aufzureiben.',
                      effects: { akku: 30, cortisol: -25 },
                    },
                    {
                      text: 'Ich sage nichts, arbeite aber ab jetzt heimlich in der Mittagspause durch, um niemanden zu enttäuschen.',
                      next: 'end_mid',
                      score: 1,
                      feedback: 'Dein Abend-Detachment war gut, aber ohne strukturelle Entlastung und echte Pausen läuft der Akku weiter leer.',
                      effects: { akku: -10, cortisol: 10 },
                    },
                  ],
                },
                {
                  id: 'b2_bad',
                  text: 'Vier Wochen später kannst du selbst am Wochenende kaum noch Freude spüren und wachst jeden Morgen mit Herzrasen und Hoffnungslosigkeit auf. Wie reagierst du jetzt verantwortungsvoll?',
                  choices: [
                    {
                      text: 'Ich nehme ernst, dass die Belastung nun alle Lebensbereiche erfasst, vereinbare zeitnah einen ärztlichen & psychotherapeutischen Abklärungstermin und setze sofort klare Grenzen im Job.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Richtige und mutige Konsequenz! Bei kontextübergreifender Erschöpfung und Hoffnungslosigkeit gehört professionelle Abklärung (Abgrenzung Depression!) unbedingt dazu.',
                      effects: { akku: 25, cortisol: -20 },
                    },
                    {
                      text: 'Ich beiße einfach noch 6 Monate die Zähne zusammen — nach dem Projekt wird alles von selbst gut.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Chronisches Ignorieren erhöht das Risiko für einen schweren Zusammenbruch oder eine manifeste Depression massiv.',
                      effects: { akku: -20, cortisol: 20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Nachhaltig gemeistert! Du hast Warnsignale früh erkannt, Detachment geschützt und strukturelle Entlastung eingefordert.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtiger Lernpunkt: Dauerstress verlangt sowohl echte mentale Pausen als auch strukturelle Grenzen — und bei Übergang in alle Lebensbereiche rasche fachliche Abklärung.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Der Akku ist tiefentladen: Ohne Detachment, Grenzen und rechtzeitige Hilfe kippt Dauerstress leicht in eine ernste Krise. Versuch es noch einmal!',
                  choices: [],
                },
              ],
              hints: ['Frühwarnsignale ernst nehmen, echtes Detachment schaffen und strukturelle Überlastung offen ansprechen!'],
              explain: 'Gesunde Leistungsfähigkeit braucht Wechsel aus Anspannung und echter Regeneration — kein permanentes Fahren im roten Bereich.',
            },
          ],
        }),
      },
      {
        id: 'spcl-l9',
        title: 'Trauma & PTBS, Flashbacks, Trigger & Schlaf-Psyche-Wechselwirkung',
        goal: 'Trauma und Posttraumatische Belastungsstörung (PTBS nach ICD-11) sachlich und sensibel verstehen, Flashbacks, Trigger und Grounding einordnen sowie die bidirektionale Verbindung von Schlaf und Psyche anwenden.',
        set: makeSet('spcl-l9-set', now, {
          kind: 'general',
          topic: 'Trauma, PTBS, Trigger & Schlaf-Psyche-Wechselwirkung',
          intro: 'Extrem belastende Ereignisse können das Alarmsystem des Gehirns so stark prägen, dass sich Erinnerungen an „Damals“ plötzlich wie „Jetzt“ anfühlen. Und gleichzeitig ist guter Schlaf einer der mächtigsten, oft unterschätzten Schutzfaktoren unserer Psyche.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Gegenwart zurückholen & Schlaf schützen',
            role: 'Trauma-sensible:r Begleiter:in',
            setting: 'Ein lautes Bremsgeräusch löst Monate nach einem Autounfall plötzlich heftige Panik aus, und schlechte Nächte verstärken die Dünnhäutigkeit am Tag.',
            goal: 'Verstehe die PTBS-Kerncluster nach ICD-11, wende Reorientierung (Grounding) an und durchbreche die Schlaf-Psyche-Abwärtsspirale.',
          },
          glossary: [
            { term: 'Psychisches Trauma', def: 'Ein extrem bedrohliches oder entsetzliches Ereignis (oder eine Serie von Ereignissen), das die normalen Bewältigungsmöglichkeiten überwältigt (z. B. Unfall, Gewalt, Katastrophe).' },
            { term: 'PTBS (ICD-11)', def: 'Posttraumatische Belastungsstörung: anhaltende Traumafolgestörung mit (1) Wiedererleben im Hier und Jetzt, (2) Vermeidung und (3) anhaltender Übererregung/Bedrohungswahrnehmung.' },
            { term: 'Trigger & Flashback', def: 'Ein Trigger ist ein Sinnesreiz (Geräusch, Geruch, Ort), der unwillkürlich ein Flashback auslöst — das plötzliche Wiedererleben der traumatischen Erinnerung, als geschähe sie gerade jetzt.' },
            { term: 'Hyperarousal (Übererregung)', def: 'Dauerhaft hochgefahrene Wachsamkeit, starke Schreckhaftigkeit, Reizbarkeit und Schlafstörungen — das Nervensystem bleibt im Gefahrenmodus.' },
            { term: 'KVT-I', def: 'Kognitive Verhaltenstherapie für Insomnie: evidenzbasierte Erstlinien-Behandlung chronischer Schlafstörungen (Schlafhygiene, Stimuluskontrolle, Rhythmus, Grübelstopp).' },
          ],
          bites: [
            {
              title: 'Trauma & PTBS (ICD-11): Nicht jede schlimme Erfahrung wird zur Störung',
              text: 'Ein **psychisches Trauma** entsteht durch ein extrem bedrohliches oder entsetzliches Ereignis (z. B. schwerer Unfall, Gewalt, Überfall, Naturkatastrophe). Eine enorm wichtige, ermutigende Erkenntnis der Forschung: Akute Schock-, Angst- oder Schlafreaktionen in den ersten Tagen danach sind **normale Reaktionen auf ein unnormales Ereignis** — die **Mehrheit** der Betroffenen verarbeitet das Erlebte mit Zeit und sozialem Halt ohne dauerhafte Störung! Erst wenn ein klares Muster über mehrere Wochen anhält und den Alltag stark beeinträchtigt, spricht der **ICD-11** von einer **Posttraumatischen Belastungsstörung (PTBS)** mit drei Kernclustern:\n1. **Wiedererleben im Hier und Jetzt** (lebhafte Flashbacks, Intrusionen, Albträume).\n2. **Vermeidung** von Gedanken, Gesprächen, Orten oder Menschen, die an das Ereignis erinnern.\n3. **Anhaltendes Gefühl akuter Bedrohung / Übererregung (Hyperarousal):** ständige Wachsamkeit, extreme Schreckhaftigkeit, Schlaf- und Konzentrationsprobleme.',
              contrast: {
                myth: '„Jeder Mensch, der etwas Traumatisches erlebt, bekommt zwangsläufig eine lebenslange, unheilbare PTBS.“',
                reality: 'Die meisten Menschen erholen sich mithilfe von Sicherheit und sozialer Unterstützung — und wenn sich eine PTBS entwickelt, ist sie mit spezialisierter **Traumatherapie** (z. B. traumafokussierte KVT, EMDR) heute **sehr wirksam behandelbar**!',
                why: 'Zu wissen, dass Traumafolgen verstehbar und behandelbar sind, gibt Betroffenen Orientierung und Hoffnung.',
              },
              takeaway: 'PTBS-Symptome sind kein Zeichen von Schwäche, sondern ein im Gefahrenmodus „hängengebliebenes“ Schutzprogramm des Gehirns.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche drei zentralen Symptomcluster kennzeichnen eine PTBS im ICD-11 (zusätzlich zur Funktionsbeeinträchtigung)?',
                options: [
                  'Waschzwang, Höhenangst und Zynismus im Büro',
                  'Wiedererleben (Flashbacks/Albträume), Vermeidung von Erinnerungsreizen und anhaltende Bedrohungswahrnehmung/Übererregung (Hyperarousal)',
                  'Ausschließlich gelegentliche Müdigkeit nach Sport',
                ],
                correct: 1,
                why: 'Wiedererleben im Hier und Jetzt, Vermeidung und anhaltende Übererregung bilden die drei Kerncluster der PTBS im ICD-11.',
              },
            },
            {
              title: 'Flashbacks, Trigger & Grounding: Zurück ins Hier und Jetzt',
              text: 'Warum fühlt sich ein **Flashback** so erschreckend real an? Unter extremer Todesangst speichert das Gehirn Sinnesfetzen (Geräusche, Gerüche, Bilder, Körpergefühle) stark in der **Amygdala** (Alarmsystem), während der **Hippocampus** (zuständig für Zeitstempel wie „Das war 2022 und ist vorbei“) unter Stress gedrosselt wird. Trifft später ein ähnlicher Reiz — ein **Trigger** (z. B. quietschende Reifen, ein bestimmter Geruch) — feuert die Amygdala so, als wäre die Gefahr **genau jetzt** wieder da! Im akuten Moment hilft **Reorientierung / Grounding** (statt Drängen auf Details zum Trauma!):\n- **5-4-3-2-1-Übung:** 5 Dinge sehen, 4 Dinge spüren (z. B. kühle Tischplatte, Füße am Boden), 3 Geräusche hören, 2 Gerüche wahrnehmen, 1 Geschmack.\n- **Klare Gegenwarts-Anker:** Heutiges Datum, aktueller sicherer Ort, ruhige Stimme („Du bist heute im Jahr …, hier im Wohnzimmer, du bist jetzt in Sicherheit“).',
              analogy: 'Wie eine Datei im Archiv ohne Datumsstempel: Sobald der Trigger sie öffnet, springt sie auf den Hauptbildschirm — Grounding setzt den klaren Stempel „Heute bin ich sicher“ wieder davor.',
              pitfall: 'Frage Menschen in einem akuten Flashback **nicht** neugierig nach Details des traumatischen Erlebnisses und berühre sie nicht überraschend! Fokus ist immer Sicherheit und Gegenwart.',
              takeaway: 'Bei einem Trigger oder Flashback zählt vor allem eins: behutsam ins sichere Hier und Jetzt zurückorientieren.',
              check: {
                type: 'tf',
                statement: 'Wenn eine Person gerade einen Flashback erlebt, sollte man sie sofort bitten, das traumatische Ereignis möglichst detailliert nachzuerzählen.',
                answer: false,
                why: 'Falsch! Details abzufragen kann das Wiedererleben akut verstärken. Im Akutfall helfen ruhige Stimme, Sicherheit und sanftes Grounding ins Hier und Jetzt (z. B. 5-4-3-2-1); Traumaverarbeitung gehört in geschützte Traumatherapie.',
              },
            },
            {
              title: 'Schlaf & Psyche: Eine zweispurige Autobahn — und was KVT-I empfiehlt',
              text: 'Lange hielt man Schlafstörungen bloß für eine Nebenwirkung psychischer Erkrankungen. Heute wissen wir: Der Zusammenhang ist **bidirektional**! Angst, Grübeln, Depression und PTBS rauben Tief- und REM-Schlaf — und umgekehrt schwächt anhaltender Schlafmangel direkt die **Emotionsregulation** im präfrontalen Kortex, sodass die Amygdala deutlich überreagiert und das Risiko für Depressionen und Angststörungen messbar steigt. Deshalb ist die **Kognitive Verhaltenstherapie für Insomnie (KVT-I)** die evidenzbasierte Erstlinien-Therapie bei chronischer Schlaflosigkeit:\n- **Feste Aufstehzeit** (wichtiger als krampfhaftes Zu-Bett-Gehen — stabilisiert die innere Uhr).\n- **Stimuluskontrolle:** Das Bett nur für Schlaf (und Intimität) nutzen — wer 20–30 Minuten hellwach grübelt, steht kurz ruhig auf, statt das Bett mit Stress zu verknüpfen!\n- **Pufferzone vor dem Schlaf:** Kein Koffein am späten Nachmittag, kein Alkohol als „Schlaftrunk“ (zerstört REM- und Tiefschlaf in der zweiten Nachthälfte!), gedimmtes Licht und Grübel-Notizblock vorab.',
              pitfall: 'Alkohol macht zwar kurz müde, zerhackt aber die zweite Nachthälfte massiv und verstärkt am nächsten Tag Angst und Niedergeschlagenheit.',
              takeaway: 'Schlaf ist kein Luxus, sondern nächtliche Emotions-Wartung — wer seinen Schlafrhythmus schützt, stärkt direkt seine psychische Widerstandskraft.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Maßnahme entspricht dem evidenzbasierten Prinzip der Stimuluskontrolle (KVT-I) bei Einschlafproblemen?',
                options: [
                  'Drei Stunden lang angespannt im Bett liegen bleiben, auf die Uhr starren und arbeiten',
                  'Bei anhaltendem Hellwachsein und Grübeln nach ca. 20–30 Minuten kurz ruhig aufstehen, etwas Ruhiges bei gedimmtem Licht tun und erst bei Schläfrigkeit zurück ins Bett gehen',
                  'Abends zwei Gläser Wein trinken, weil Alkohol den Tiefschlaf verbessert',
                ],
                correct: 1,
                why: 'Stimuluskontrolle verhindert, dass das Gehirn „Bett = Wachliegen & Grübel-Stress“ lernt — und Alkohol verschlechtert die Schlafarchitektur deutlich.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Kernbereiche der Posttraumatischen Belastungsstörung (PTBS) nach ICD-11.',
              diagram: {
                type: 'concept',
                title: 'PTBS-Kerncluster (ICD-11)',
                center: 'PTBS (anhaltend > Wochen)',
                branches: [
                  'Wiedererleben im Hier & Jetzt (Flashbacks, Albträume)',
                  'Vermeidung von Erinnerungen, Orten & Reizen',
                  'Übererregung / Hyperarousal (Schreckhaftigkeit)',
                  'Deutliche Beeinträchtigung im Alltag',
                ],
                highlight: 'PTBS (anhaltend > Wochen)',
              },
            },
            {
              caption: 'Bidirektionale Wechselwirkung zwischen Schlafstörung und psychischer Belastung.',
              diagram: {
                type: 'cycle',
                title: 'Wechselwirkung Schlaf & Psyche',
                steps: [
                  'Stress / Grübeln / Alarm abends',
                  'Weniger Tief- & REM-Schlaf',
                  'Geschwächte Emotionsregulation am Tag',
                  'Höhere Reizbarkeit & Angstempfindlichkeit',
                ],
                highlight: 'Weniger Tief- & REM-Schlaf',
              },
            },
          ],
          example: {
            problem: 'Nach einem schweren Fahrradunfall vor 4 Monaten schreckt Tobias bei jedem quietschenden Bremsgeräusch zusammen, sieht für Sekunden die Kreuzung vor sich (Herzrasen) und liegt nachts oft zwei Stunden grübelnd im Bett, während er ständig auf den Wecker starrt. Was greift hier ineinander?',
            steps: [
              'PTBS-Zeichen erkennen: Quietschende Reifen wirken als Trigger und lösen ein kurzes Flashback (Wiedererleben) plus Schreckhaftigkeit (Hyperarousal) aus; bei 4 Monaten Dauer und Leidensdruck ist professionelle Abklärung sinnvoll.',
              'Akute Reorientierung: Bei einem Trigger hilft Grounding (5-4-3-2-1, Füße fest auf dem Boden, „Heute ist Dienstag, ich stehe sicher auf dem Gehweg“).',
              'Schlaf-Kreislauf durchbrechen: Uhr wegdrehen, feste Aufstehzeit halten und bei längerem Wachliegen kurz ruhig aufstehen (Stimuluskontrolle) — plus fachliche Beratung (z. B. traumafokussierte Therapie) wahrnehmen.',
            ],
            answer: 'Trigger-Flashback + Übererregung treffen auf eine Schlaf-Grübel-Spirale; Grounding, Stimuluskontrolle und professionelle Abklärung greifen sinnvoll ineinander.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jedes Beispiel dem passenden PTBS-Cluster (ICD-11) oder der passenden Stabilisierungs-Maßnahme zu.',
              groups: ['Wiedererleben', 'Vermeidung', 'Hyperarousal (Übererregung)', 'Grounding / Stabilisierung'],
              items: [
                { text: 'Durch einen bestimmten Geruch plötzlich das Gefühl haben, das Ereignis finde genau jetzt wieder statt (Flashback)', group: 0 },
                { text: 'Weite Umwege fahren, um niemals an der Unfall-Kreuzung vorbeizukommen oder darüber sprechen zu müssen', group: 1 },
                { text: 'Im Café immer mit dem Rücken zur Wand sitzen, ständig Ausgänge scannen und bei kleinsten Geräuschen zusammenzucken', group: 2 },
                { text: '5 Dinge im Raum benennen, kühles Wasser über die Hände laufen lassen und das heutige Datum laut aussprechen', group: 3 },
                { text: 'Wiederkehrende, quälende Albträume, die Szenen des Erlebnisses realistisch zurückbringen', group: 0 },
                { text: 'Anhaltende innere Anspannung, Schlafstörungen und erhöhte Schreckhaftigkeit über Wochen', group: 2 },
              ],
              hints: ['Hier-und-Jetzt-Zurückholen = Grounding; Ausweichen = Vermeidung; Flashbacks/Albträume = Wiedererleben; Dauer-Alarm = Hyperarousal.'],
              explain: 'Die klare Zuordnung macht verständlich, warum PTBS sowohl das Gedächtnis als auch das Alarmsystem betrifft — und warum Grounding akut stabilisiert.',
            },
            {
              type: 'connect',
              afterBite: 2,
              prompt: 'Verbinde die neuropsychologischen Mechanismen von Trauma, Trigger und Schlaf richtig miteinander.',
              nodes: [
                { id: 'trigger', label: 'Trigger (Sinnesreiz)', role: 'Auslöser' },
                { id: 'flashback', label: 'Flashback (Wiedererleben)', role: 'Reaktion' },
                { id: 'grounding', label: '5-4-3-2-1 Grounding', role: 'Akut-Hilfe' },
                { id: 'schlaf', label: 'Chronischer Schlafmangel', role: 'Belastung' },
                { id: 'emoreg', label: 'Emotionsregulation am Tag', role: 'Schutz' },
              ],
              edgeKinds: [
                { id: 'loest_aus', label: 'löst aus', tone: 'warn' },
                { id: 'schwaecht', label: 'schwächt', tone: 'bad' },
                { id: 'stabilisiert', label: 'holt zurück / beruhigt', tone: 'ok' },
              ],
              expected: [
                { from: 'trigger', to: 'flashback', kind: 'loest_aus' },
                { from: 'grounding', to: 'flashback', kind: 'stabilisiert' },
                { from: 'schlaf', to: 'emoreg', kind: 'schwaecht' },
              ],
              hints: ['Trigger → Flashback; Grounding beruhigt Flashback; chronischer Schlafmangel schwächt die Emotionsregulation.'],
              explain: 'Trigger feuern das Gefahrennetzwerk, Grounding holt in die sichere Gegenwart zurück, und guter Schlaf schützt die Emotionsregulation.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde den fachlichen Fehler in diesen Schlaftipps bei psychischer Belastung.',
              steps: [
                'Eine regelmäßige Aufstehzeit — auch am Wochenende — stabilisiert den Schlaf-Wach-Rhythmus.',
                'Wenn man nachts über 25 Minuten hellwach grübelt, hilft kurzes ruhiges Aufstehen (Stimuluskontrolle), statt das Bett mit Stress zu verbinden.',
                'Ein großes Glas Rotwein direkt vor dem Schlafen ist das beste Hausmittel für erholsamen Tief- und REM-Schlaf.',
                'Die Kognitive Verhaltenstherapie für Insomnie (KVT-I) gilt als evidenzbasierte Erstlinien-Behandlung bei chronischer Schlaflosigkeit.',
              ],
              errorIndex: 2,
              fixes: [
                'Alkohol erleichtert zwar kurz das Wegdämmern, zerstört aber Tief- und REM-Schlaf in der zweiten Nachthälfte und führt zu unruhigem Früherwachen.',
                'Eine regelmäßige Aufstehzeit schadet dem Schlafrhythmus.',
                'KVT-I wirkt nur bei körperlichen Verletzungen.',
              ],
              correctFix: 0,
              hints: ['Welcher scheinbar beruhigende „Schlaftrunk“ verschlechtert die Schlafqualität in Wirklichkeit massiv?'],
              explain: 'Alkohol ist einer der häufigsten Schlaf-Saboteure — echte Schlafhygiene setzt auf Rhythmus, Ruhe und Stimuluskontrolle.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Trauma, PTBS und Schlaf sind wissenschaftlich korrekt?',
              options: [
                'Die Mehrheit der Menschen, die ein traumatisches Ereignis erleben, entwickelt keine chronische PTBS, besonders wenn Sicherheit und sozialer Rückhalt bestehen.',
                'PTBS ist mit evidenzbasierten traumafokussierten Therapien (z. B. traumafokussierte KVT, EMDR) wirksam behandelbar.',
                'Schlafstörungen und psychische Belastungen beeinflussen sich bidirektional in beide Richtungen.',
                'Wenn jemand einen Flashback hat, hilft es am meisten, die Person überraschend festzuhalten und nach allen Details des Traumas auszufragen.',
              ],
              correct: [0, 1, 2],
              hints: ['Bei Flashbacks gilt: keine plötzliche Berührung ohne Zustimmung und kein Ausfragen — sondern Ruhe, Sicherheit und Grounding!'],
              explain: 'Traumasensible Begleitung gibt immer Kontrolle, Vorhersehbarkeit und Gegenwartsorientierung zurück.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Deine Kommilitonin Elena erschrickt nach einem zurückliegenden Unfall plötzlich bei einem lauten Knall auf dem Flur und wirkt kurz völlig weggetreten (Trigger/Flashback-Anzeichen). Begleite sie traumasensibel!',
              start: 't1',
              meters: [
                { id: 'sicherheit', label: 'Sicherheitsgefühl', init: 35, min: 0, max: 100, unit: '%' },
                { id: 'gegenwart', label: 'Gegenwarts-Anker', init: 30, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 't1',
                  text: 'Elena starrt blass ins Leere, atmet flach und zittert leicht. Sie scheint im Moment gar nicht richtig im Uni-Flur anwesend zu sein.',
                  choices: [
                    {
                      text: 'Mit ruhiger, klarer Stimme und respektvollem Abstand sprechen (ohne sie plötzlich anzufassen): „Elena, ich bin es. Du bist heute am Donnerstag sicher hier im Uni-Gebäude — der Knall war nur eine zugefallene Tür. Magst du kurz deine Füße auf dem Boden spüren und mir 3 blaue Dinge hier im Flur nennen?“',
                      next: 't2_good',
                      score: 2,
                      feedback: 'Vorbildlich traumasensibel! Du gibst Kontrolle, benennst die harmlose Gegenwart, fässt sie nicht überraschend an und startest sanftes Grounding.',
                      effects: { sicherheit: 35, gegenwart: 35 },
                    },
                    {
                      text: 'Sie schnell von hinten an beiden Schultern packen und rütteln: „Hey, wach auf! Erzähl mir sofort genau, was damals bei dem Unfall passiert ist!“',
                      next: 't2_bad',
                      score: 0,
                      feedback: 'Plötzliches Anfassen von hinten und Nachfragen nach Trauma-Details verstärken das akute Bedrohungsgefühl massiv!',
                      effects: { sicherheit: -25, gegenwart: -20 },
                    },
                  ],
                },
                {
                  id: 't2_good',
                  text: 'Elena fokussiert langsam wieder deinen Blick, benennt drei Dinge im Flur und atmet aus: „Danke … das war gerade furchtbar real. Und weil ich seit Wochen nachts kaum noch durchschlafe, passiert mir das gefühlt noch schneller.“',
                  choices: [
                    {
                      text: '„Kein Wunder — schlechter Schlaf macht das Alarmsystem noch dünnhäutiger, das hängt in beide Richtungen zusammen. Lass uns kurz an einen ruhigen Ort mit Wasser gehen; und wenn das schon Wochen anhält, kann eine traumafokussierte psychotherapeutische Sprechstunde wirklich gut entlasten.“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Einfühlsam, sachlich und stärkend! Du verbindest Schlaf-Psyche-Wissen mit einem respektvollen Hinweis auf spezialisierte Hilfe.',
                      effects: { sicherheit: 30, gegenwart: 30 },
                    },
                    {
                      text: '„Ach, trink abends einfach zwei Gläser Wein, dann schläfst du durch und vergisst die ganze Sache schnell.“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Alkohol als Selbstmedikation verschlechtert Schlafarchitektur und Traumaverarbeitung massiv.',
                      effects: { sicherheit: -10, gegenwart: -5 },
                    },
                  ],
                },
                {
                  id: 't2_bad',
                  text: 'Elena zuckt heftig zusammen und weicht an die Wand zurück. Du merkst sofort, dass die plötzliche Berührung und die Frage zu viel waren. Wie korrigierst du das jetzt?',
                  choices: [
                    {
                      text: 'Einen Schritt zurücktreten, Hände ruhig sichtbar lassen, sanft sprechen: „Entschuldige, ich fasse dich nicht an und du musst nichts erzählen. Du bist hier sicher im Uni-Flur. Wenn du magst, schau auf meine Stimme und spüre einfach den Boden unter deinen Schuhen.“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Gute Deeskalation! Abstand, Kontrolle zurückgeben und klare Gegenwarts-Orientierung beruhigen das Alarmsystem.',
                      effects: { sicherheit: 30, gegenwart: 30 },
                    },
                    {
                      text: '„Stell dich nicht so an, es war doch nur eine Tür!“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Abwertung verschärft Scham und Unsicherheit — ein Flashback ist keine bewusste Übertreibung.',
                      effects: { sicherheit: -20, gegenwart: -15 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Hervorragend begleitet! Ruhige Stimme, kein ungefragtes Berühren, klares Grounding und Verständnis für Schlaf & professionelle Traumahilfe.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Erfahrung: Bei Triggern zählen immer Sicherheit, Kontrolle, Gegenwart und der Verzicht auf ungeeignete Selbstmedikation.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Überraschende Berührung und Druck verstärken das Bedrohungsgefühl. Starte noch einmal mit traumasensiblem Grounding!',
                  choices: [],
                },
              ],
              hints: ['Nie überraschend berühren, nie nach Trauma-Details bohren — sondern ruhige Stimme, sichere Gegenwart und 5-4-3-2-1-Grounding anbieten!'],
              explain: 'Traumasensible Erste Hilfe stabilisiert durch Vorhersehbarkeit, Kontrolle und Reorientierung ins Hier und Jetzt.',
            },
          ],
        }),
      },
    ],
    test: makeSet('spcl-st3-test', now, {
      kind: 'general',
      topic: 'Stufentest 3: Depression, Burnout, Trauma & Schlaf',
      intro: 'Teste dein Verständnis zu Depression & Becks Kognitiver Triade, HPA-Achse & Burnout (ICD-11 QD85), PTBS, Grounding und Schlaf-Psyche-Wechselwirkung.',
      labs: [],
      tasks: [
        {
          type: 'order',
          prompt: 'Bringe die Stationen der hormonellen Stressachse (**HPA-Achse**) in die richtige Reihenfolge.',
          items: [
            'Stressor aktiviert Stresszentren im Gehirn',
            'Hypothalamus schüttet CRH aus',
            'Hypophyse gibt ACTH ins Blut ab',
            'Nebennierenrinde schüttet Cortisol aus',
          ],
          hints: ['Hypothalamus → Hypophyse → Nebennierenrinde (Cortisol).'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Merkmal dem passenden klinischen Konzept zu.',
          groups: ['Depressive Episode (ICD-11)', 'Burnout (ICD-11 QD85)', 'PTBS (ICD-11)', 'KVT-I (Schlaf)'],
          items: [
            { text: 'Seit 3 Wochen anhaltende Anhedonie, gedrückte Stimmung und Wertlosigkeitsgefühle in allen Lebensbereichen', group: 0 },
            { text: 'Arbeitsbezogene Erschöpfung, Zynismus gegenüber dem Job und reduzierte berufliche Wirksamkeit', group: 1 },
            { text: 'Trigger-ausgelöste Flashbacks, Vermeidung von Unfallorten und anhaltende Schreckhaftigkeit (Hyperarousal)', group: 2 },
            { text: 'Feste Aufstehzeit und bei über 25 Minuten Wachliegen kurz ruhig aufstehen (Stimuluskontrolle)', group: 3 },
          ],
          hints: ['Alle Bereiche = Depression; Job-Phänomen = Burnout; Flashbacks/Hyperarousal = PTBS; Stimuluskontrolle = KVT-I.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde die fachlich falsche Aussage über Burnout und Depression.',
          steps: [
            'Im ICD-11 wird Burnout unter QD85 als berufsbezogenes Phänomen und nicht als eigenständige psychische Erkrankung geführt.',
            'Chronischer, unbehandelter Arbeitsstress kann jedoch das Risiko für eine depressive Episode deutlich erhöhen.',
            'Burnout und Depression sind exakt identisch — deshalb reicht bei einer schweren Depression immer ein zweiwöchiger Strandurlaub als alleinige Behandlung aus.',
            'In der Depression färbt Aaron Becks Kognitive Triade das Bild von sich selbst, der Welt und der Zukunft negativ ein.',
          ],
          errorIndex: 2,
          fixes: [
            'Burnout und Depression sind nicht identisch — eine klinische Depression erfasst alle Lebensbereiche, verschwindet durch bloßen Urlaub meist nicht und braucht fachliche Abklärung und Behandlung.',
            'Burnout hat überhaupt nichts mit der Arbeit zu tun.',
            'Becks Kognitive Triade beschreibt ausschließlich Schlafstörungen.',
          ],
          correctFix: 0,
          hints: ['Vergleiche die Kontextgebundenheit von Burnout mit einer kontextübergreifenden depressiven Episode.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei Schlüsselbegriffe aus Stufe 3.',
          text: 'Die Unfähigkeit, bei sonst schönen Dingen Freude zu empfinden, heißt {{1}}; bei einer Depression färbt die {{2}} nach Aaron Beck Selbstbild, Weltbild und Zukunft negativ ein; bei akuten Flashbacks holt die 5-4-3-2-1-Übung ({{3}}) zurück in die sichere Gegenwart.',
          gaps: [['Anhedonie'], ['Kognitive Triade', 'kognitive Triade'], ['Grounding', 'Reorientierung']],
          distractors: ['Habituation', 'Barnum-Effekt'],
          hints: ['1: Freudlosigkeit (Fachwort); 2: Dreiklang nach Beck; 3: engl. Wort für Erden/Reorientieren.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu kognitiven Verzerrungen, PTBS und Schlaf sind wissenschaftlich korrekt?',
          options: [
            'Alles-oder-Nichts-Denken, Übergeneralisierung, Katastrophisieren und Gedankenlesen verstärken depressive Tiefs.',
            'Schlafmangel und psychische Belastung wirken bidirektional aufeinander ein.',
            'Die meisten Menschen, die ein traumatisches Ereignis erleben, entwickeln mit sozialem Halt keine chronische PTBS — und eine PTBS ist gut behandelbar.',
            'Alkohol vor dem Schlafengehen verbessert die nächtliche Tief- und REM-Schlaf-Qualität zuverlässig.',
          ],
          correct: [0, 1, 2],
          hints: ['Alkohol zerhackt den Schlaf in der zweiten Nachthälfte!'],
        },
      ],
    }),
    project: {
      title: 'Stufen-Projekt 3: Persönlicher Belastungs-, Gedanken- & Schlaf-Check',
      brief: 'Erstelle ein strukturiertes Psychoedukations-Handout, das drei alltagsnahe Schutzsysteme vereint: Denkfehler erkennen, Regeneration planen und Schlafhygiene nach KVT-I umsetzen.',
      steps: [
        'Gedanken-Check (Beck): Formuliere 2 realistische belastende Alltagsgedanken, benenne jeweils die konkrete kognitive Verzerrung (z. B. Übergeneralisierung, Gedankenlesen, Katastrophisieren) und schreibe eine sachliche, freundliche Gegenprüfung dazu.',
        'Burnout-Frühwarn-Radar: Nenne je 1 persönliches Frühwarnsignal aus den 4 Bereichen (Körper, Denken, Gefühl, Verhalten) und plane 2 konkrete Maßnahmen für echtes psychologisches Detachment im Alltag.',
        'KVT-I-Schlafplan: Formuliere 4 konkrete, evidenzbasierte Schlafregeln (inkl. fester Aufstehzeit, Stimuluskontrolle und Umgang mit Koffein/Alkohol/Bildschirmen).',
        'Grounding-Karte: Erstelle eine kompakte 5-4-3-2-1-Notizkarte für Momente starker Übererregung oder Überforderung (inkl. Hinweis, wann professionelle Hilfe gefragt ist).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Zwei klar identifizierte kognitive Verzerrungen mit realistischer Gegenprüfung', points: 3 },
        { criterion: 'Vierstufiges Frühwarn-Radar + konkret umsetzbares psychologisches Detachment', points: 2 },
        { criterion: 'Vier evidenzbasierte KVT-I-Schlafregeln ohne Mythen', points: 3 },
        { criterion: 'Klare, praxistaugliche Grounding-Anleitung und Grenze zu professioneller Hilfe', points: 2 },
      ],
      solution:
        'Beispiel-Handout:\n1. Gedanken-Check:\n- Gedanke A: „Ich habe diese eine Frage nicht gewusst — ich blamiere mich immer komplett!“ (Übergeneralisierung + Alles-oder-Nichts) → Gegenprüfung: „Ich wusste eine Detailfrage nicht, habe aber den Rest souverän beantwortet. Niemand weiß alles.“\n- Gedanke B: „Mein Kollege hat kurz angebunden geantwortet — bestimmt ist er wütend auf mich.“ (Gedankenlesen) → Gegenprüfung: „Er hat vielleicht gerade Termindruck; ich habe keinen Beleg für Ärger auf mich.“\n2. Burnout-Radar & Detachment:\n- Signale: Nackenverspannung (Körper), Vergesslichkeit (Denken), Gereiztheit/Zynismus (Gefühl), Mittagspausen streichen (Verhalten).\n- Detachment: Dienst-Apps ab 19 Uhr automatisch stumm; 15-Minuten-Feierabend-Spaziergang als klare Trennlinie zwischen Job und Freizeit.\n3. KVT-I-Schlafplan:\n- Jeden Tag (auch am Wochenende) innerhalb eines 30-Minuten-Fensters aufstehen.\n- Kein Koffein nach 14 Uhr und kein Alkohol als Einschlafhilfe.\n- 15 Minuten vor dem Schlaf offene To-dos auf einen Zettel auslagern („Grübel-Parkplatz“).\n- Stimuluskontrolle: Wenn nach ~25 Minuten kein Schlaf kommt, kurz ruhig aufstehen, bei warmem Licht etwas Unaufgeregtes lesen und erst bei Müdigkeit zurück ins Bett.\n4. Grounding-Karte: 5 Dinge sehen, 4 spüren (Füße am Boden), 3 hören, 2 riechen, 1 schmecken + Satz „Heute ist [Datum], ich bin hier sicher.“ Bei anhaltender Belastung > 2 Wochen oder Flashbacks: hausärztliche oder psychotherapeutische Sprechstunde aufsuchen.',
    },
  };

  // =========================================================================
  // STUFE 4: Evidenzbasierte Therapie & Erste Hilfe für die Psyche
  // =========================================================================
  const s4: Stage = {
    id: 'spcl-st4',
    name: 'Stufe 4: Evidenzbasierte Therapie & Erste Hilfe für die Psyche',
    goal: 'Das ABC-Modell und Verhaltensexperimente der KVT anwenden, die vier anerkannten Psychotherapie-Verfahren und Pharmakotherapie sachlich vergleichen sowie psychische Erste Hilfe samt seriösen DACH-Hilfsangeboten sicher beherrschen.',
    sheet: `# Klinische Psychologie Stufe 4 – Spickzettel

- **KVT & ABC-Modell (Albert Ellis / Aaron Beck):**
  - **A (Activating Event):** Auslösende Situation (objektiver Fakt).
  - **B (Belief / Bewertung):** Automatischer Gedanke oder Grundannahme („Ich blamiere mich sicher!“).
  - **C (Consequence):** Emotionale, körperliche und Verhaltensfolge (Angst, Rückzug).
  - **D (Disputation / Neubewertung):** Realistische, faire Prüfung statt „toxischer Positivität“!
  - **Verhaltensexperiment:** Eine belastende Vorhersage wie eine wissenschaftliche Hypothese konkret im Alltag überprüfen und aus dem realen Ergebnis lernen.
- **Die 4 anerkannten Richtlinienverfahren (DE, Kassenleistung) & DACH-Überblick:**
  - **Kognitive Verhaltenstherapie (KVT):** Gegenwartsorientiert, transparent, übungs- & zielorientiert (Gedanken, Verhalten, Exposition, Verhaltensexperimente).
  - **Tiefenpsychologisch fundierte Psychotherapie (TP):** Fokus auf innere Konflikte, Beziehungsmuster und biografische Prägungen im aktuellen Lebenskontext.
  - **Analytische Psychotherapie (Psychoanalyse):** Intensive, langfristige Arbeit an unbewussten Konflikten, frühen Bindungsmustern und Übertragungsprozessen.
  - **Systemische Therapie:** Betrachtet Symptome im Beziehungs- und Lebenssystem (Familie, Paar, Arbeit), stärkt Ressourcen, Perspektivwechsel und Lösungen.
- **Gemeinsame Wirkfaktoren (Grawe / Wampold):** Neben der Methode wirkt besonders eine tragfähige **therapeutische Beziehung (Allianz)**, Ressourcenaktivierung, Klärung und konkrete Bewältigungserfahrung.
- **Pharmakotherapie sachlich eingeordnet:** Psychopharmaka (z. B. Antidepressiva wie SSRI, ärztlich verordnet) machen **nicht süchtig** und verändern keine Persönlichkeit; ihre Wirkung baut sich oft erst über **2–4 Wochen** auf. Bei mittelgradigen bis schweren Störungen ist die **Kombination aus Psychotherapie und Medikation** oft besonders wirksam.
- **Erste Hilfe für die Psyche (5 Schritte):** (1) Warnsignale wahrnehmen → (2) Ruhig, respektvoll unter vier Augen ansprechen → (3) Aktiv und urteilsfrei zuhören (keine Ratschläge/Bagatellisierung) → (4) Zu professioneller Hilfe ermutigen → (5) **Eigene Grenzen schützen** (du bist Freund:in, kein Ersatz für Therapie!).
- **Wichtige Anlaufstellen im DACH-Raum (kostenlos / vertraulich):**
  - **DE:** TelefonSeelsorge **0800 111 0 111** / **0800 111 0 222** (24/7) · Terminservice psychotherapeutische Sprechstunde **116 117** · Kinder/Jugendliche **116 111** · Notfall **112**
  - **AT:** TelefonSeelsorge **142** (24/7) · Rat auf Draht **147** · Notfall **144 / 112**
  - **CH:** Die Dargebotene Hand **143** (24/7) · Pro Juventute **147** · Notfall **144 / 112**`,
    lessons: [
      {
        id: 'spcl-l10',
        title: 'Kognitive Verhaltenstherapie (KVT): ABC-Modell & Verhaltensexperimente',
        goal: 'Das ABC-Modell von Albert Ellis sicher anwenden, realistische kognitive Umstrukturierung von toxischer Positivität trennen und Verhaltensexperimente planen.',
        set: makeSet('spcl-l10-set', now, {
          kind: 'general',
          topic: 'KVT, ABC-Modell & Verhaltensexperimente',
          intro: 'Zwei Menschen bekommen exakt dieselbe knappe E-Mail vom Chef („Bitte morgen kurz um 10 Uhr vorbeikommen“). Eine Person schläft seelenruhig, die andere bekommt Bauchschmerzen. Warum? Das ABC-Modell der KVT lüftet das Geheimnis.',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: 'Hypothesen statt Urteile: Denken & Handeln prüfen',
            role: 'KVT-Entdecker:in',
            setting: 'Automatische Bewertungen fühlen sich wie unumstößliche Fakten an — bis man sie überprüft und in einem kleinen Experiment testet.',
            goal: 'Trenne Auslöser (A), Bewertung (B) und Gefühl/Verhalten (C), formuliere realistische Alternativgedanken und gestalte ein Verhaltensexperiment.',
          },
          hook: {
            title: 'Dieselbe Nachricht, zwei völlig verschiedene Gefühle!',
            text: 'Ein Freund liest deine Nachricht (blauer Haken), antwortet aber vier Stunden lang nicht. Person 1 denkt: „Der steckt sicher in einem Meeting.“ Person 2 denkt: „Ich habe etwas Dummes geschrieben, er will nichts mehr mit mir zu tun haben!“ Was erzeugt hier eigentlich das Gefühl?',
            analogy: 'Das Ereignis (A) ist wie eine neutrale Bühne — erst unsere Brille (B) bestimmt die Beleuchtung und das Gefühl (C).',
            check: {
              type: 'choice',
              q: 'Was zeigt dieses Beispiel im Sinne des ABC-Modells?',
              options: [
                'Das Ereignis (4 Stunden keine Antwort) zwingt jeden Menschen automatisch zu Panik',
                'Nicht das Ereignis A allein, sondern vor allem die innere Bewertung B bestimmt maßgeblich das Gefühl und Verhalten C',
                'Man sollte Gefühle komplett abschalten',
              ],
              correct: 1,
              why: 'Genau das ist der Kern des ABC-Modells (Albert Ellis): A (Ereignis) → B (Bewertung/Belief) → C (Gefühl & Verhalten).',
            },
          },
          glossary: [
            { term: 'KVT (Kognitive Verhaltenstherapie)', def: 'Wissenschaftlich am umfassendsten erforschte Psychotherapieform, die das Zusammenspiel von Gedanken, Gefühlen, Körperreaktionen und Verhalten aktiv bearbeitet.' },
            { term: 'ABC-Modell (Albert Ellis)', def: 'A = Activating Event (Auslöser), B = Belief (Bewertung/Gedanke), C = Consequence (Gefühl, Körperreaktion & Verhalten); erweitert um D = Disputation (Überprüfung).' },
            { term: 'Kognitive Umstrukturierung', def: 'Systematisches Überprüfen einseitiger automatischer Gedanken auf Fakten, Gegenbelege und realistische, hilfreiche Alternativen.' },
            { term: 'Toxische Positivität', def: 'Unrealistisches Schönreden („Alles ist super, hab einfach gute Laune!“), das echte Belastungen abwertet — das genaue Gegenteil von seriöser KVT!' },
            { term: 'Verhaltensexperiment', def: 'Geplante Alltagsübung, mit der eine belastende Befürchtung wie eine wissenschaftliche Hypothese konkret getestet wird, um neue emotionale Erfahrungen zu sammeln.' },
          ],
          bites: [
            {
              title: 'Das ABC-Modell & Kognitive Dreieck: Wie Gedanken, Gefühle & Verhalten sich steuern',
              text: 'In der **Kognitiven Verhaltenstherapie (KVT)** stehen **Gedanken, Gefühle, Körperempfindungen und Verhalten** in enger Wechselwirkung (das **Kognitive Dreieck**). Das berühmte **ABC-Modell** nach **Albert Ellis** macht das greifbar:\n- **A (Auslöser / Activating Event):** Was objektiv passiert ist (wie eine Videokamera es filmen würde, z. B. „Kollegin grüßt im Flur nicht“).\n- **B (Bewertung / Belief):** Wie ich es deute („Sie ist sauer auf mich — ich mache alles falsch“).\n- **C (Konsequenz / Consequence):** Welches Gefühl (Unsicherheit, Traurigkeit) und Verhalten (Rückzug, Ausweichen) daraus entsteht.\n**Entscheidend:** Wir können A oft nicht sofort ändern — aber wir können lernen, B zu bemerken, zu prüfen (**D = Disputation**) und unser Verhalten neu auszuprobieren!',
              analogy: 'Wie ein Übersetzer im Kopf: Wenn der Übersetzer jedes neutrale Schweigen als „Ablehnung“ übersetzt, schickt er das Gefühlssystem dauerhaft in Alarm.',
              takeaway: 'Zwischen Auslöser (A) und Gefühl (C) liegt fast immer eine blitzschnelle Bewertung (B) — und genau dort beginnt dein Handlungsspielraum.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher Bestandteil gehört im ABC-Modell zu **A** (Auslösendes Ereignis), nicht zu **B** oder **C**?',
                options: [
                  '„Ich bin völlig unfähig und werde das nie lernen!“',
                  'Bauchschmerzen und der Impuls, den Termin abzusagen',
                  'Die Dozentin markiert drei Sätze im Textentwurf mit Verbesserungsvorschlägen',
                ],
                correct: 2,
                why: 'A beschreibt nur den neutral beobachtbaren Fakt („wie eine Kamera es filmt“). Deutungen sind B, Gefühle/Verhalten sind C.',
              },
            },
            {
              title: 'Kognitive Umstrukturierung: Realitätscheck statt „toxischer Positivität“',
              text: 'Ein häufiges Missverständnis über KVT lautet: „Da redet man sich einfach alles schön!“ Genau das Gegenteil stimmt! **Toxische Positivität** („Alles ist wunderbar, ich bin der Beste!“) glaubt das eigene Gehirn ohnehin nicht — und sie entwertet reale Schwierigkeiten. **Kognitive Umstrukturierung (D = Disputation)** arbeitet wie ein fairer, freundlicher Wissenschaftler mit drei **Sokratischen Prüffragen**:\n1. *Belege-Check:* Welche harten Fakten sprechen **für** meinen Gedanken — und welche **dagegen**?\n2. *Freundes-Perspektive:* Was würde ich meiner besten Freundin sagen, wenn ihr genau dasselbe passiert wäre?\n3. *Realistische Balance:* Wie lautet ein **wahrer, ausgewogener und hilfreicher** Gedanke?\nAus „Ich habe alles ruiniert“ wird nicht „Es war perfekt!“, sondern: „Ein Abschnitt war schwach — das ist ärgerlich, aber ich kann ihn überarbeiten, und der Rest war solide.“',
              contrast: {
                myth: '„KVT bedeutet, jeden negativen Gedanken durch künstlich fröhliche ‚Alles ist super!‘-Sprüche zu ersetzen.“',
                reality: 'KVT sucht keine rosarote Illusion, sondern **realistische, faire und flexible Bewertungen**, die sowohl Schwierigkeiten als auch eigene Stärken sehen.',
                why: 'Nur ein realistischer Gedanke fühlt sich innerlich glaubwürdig an und beruhigt das Nervensystem nachhaltig.',
              },
              takeaway: 'Gute KVT ersetzt Schwarzmalen nicht durch Schönreden — sondern durch faire, realistische Klarheit.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Kognitive Umstrukturierung zielt darauf ab, alle unangenehmen Fakten wegzureden und sich einzureden, dass immer alles perfekt läuft.',
                answer: false,
                why: 'Falsch! Das wäre toxische Positivität. Kognitive Umstrukturierung prüft Belege fair und formuliert realistische, hilfreiche Sichtweisen.',
              },
            },
            {
              title: 'Verhaltensexperimente: Vom Kopf in die echte Erfahrung',
              text: 'Manchmal weiß man im Kopf längst, dass ein Gedanke übertrieben ist — doch im Bauch fühlt er sich trotzdem wahr an. Genau dafür nutzt die KVT **Verhaltensexperimente**! Statt nur im Stuhl zu diskutieren, behandelt man die Befürchtung wie eine **testbare Hypothese**:\n1. **Vorhersage konkret formulieren:** „Wenn ich heute im Seminar eine einfache Frage stelle, verdrehen mindestens drei Leute die Augen und niemand findet die Frage sinnvoll“ (Überzeugung vorher: 85 %).\n2. **Experiment planen & durchführen:** Eine konkrete Frage stellen — ohne Sicherheitsverhalten!\n3. **Neutral beobachten:** Was ist tatsächlich passiert? (Zwei nicken erleichtert, Dozentin dankt für die gute Frage.)\n4. **Auswerten & Neues speichern:** Wie hoch ist meine Überzeugung jetzt noch? (20 %!) Eine gelebte Erfahrung überzeugt das emotionale Gehirn zehnmal stärker als bloßes Grübeln.',
              analogy: 'Statt stundenlang zu streiten, ob der Boden im Nebenraum trägt, macht man einen bewussten Schritt hinein und spürt es selbst.',
              takeaway: 'Denken öffnet die Tür — aber erst neue, konkrete Erfahrungen im Verhalten überzeugen das Bauchgefühl dauerhaft.',
              check: {
                type: 'choice',
                q: 'Warum sind Verhaltensexperimente in der KVT oft noch wirksamer als reines Nachdenken über einen Gedanken?',
                options: [
                  'Weil das Gehirn durch direkte, gelebte Realitätsprüfung emotionale Vorhersagen viel nachhaltiger korrigiert',
                  'Weil man dabei gar keine Gedanken mehr hat',
                  'Weil Verhaltensexperimente nur aus dem Auswendiglernen von Tabellen bestehen',
                ],
                correct: 0,
                why: 'Direkte Erfahrung liefert dem emotionalen Gedächtnis unwiderlegbare Daten („Es ist wirklich gut gegangen!“).',
              },
            },
          ],
          figures: [
            {
              caption: 'Das ABC(D)-Modell nach Albert Ellis: Die Bewertung B ist die entscheidende Schaltstelle zwischen Auslöser und Folge.',
              diagram: {
                type: 'flow',
                title: 'Das ABC(D)-Modell der KVT',
                steps: [
                  'A: Auslöser (objektiver Fakt)',
                  'B: Bewertung / automatischer Gedanke',
                  'C: Gefühl, Körper & Verhalten',
                  'D: Realitätscheck & neue Erfahrung',
                ],
                highlight: 'B: Bewertung / automatischer Gedanke',
              },
            },
            {
              caption: 'Das Kognitive Dreieck: Gedanken, Gefühle, Körper und Verhalten beeinflussen sich gegenseitig.',
              diagram: {
                type: 'model',
                title: 'Wechselwirkung im Kognitiven Dreieck',
                nodes: ['Gedanken (B)', 'Gefühle', 'Verhalten', 'Körperreaktion'],
                links: [
                  { from: 'Gedanken (B)', to: 'Gefühle', both: true },
                  { from: 'Gefühle', to: 'Verhalten', both: true },
                  { from: 'Verhalten', to: 'Gedanken (B)', both: true },
                  { from: 'Gefühle', to: 'Körperreaktion', both: true },
                ],
                highlight: 'Gedanken (B)',
              },
            },
          ],
          example: {
            problem: 'Mark hat eine Absage nach einem Vorstellungsgespräch erhalten (A). Sein Gedanke (B): „Ich werde nie wieder einen Job finden, ich tauge einfach nichts.“ Gefühl/Verhalten (C): tiefe Niedergeschlagenheit, er bricht alle weiteren Bewerbungen ab. Wie arbeiten D (Umstrukturierung) und ein Verhaltensexperiment?',
            steps: [
              'A, B und C sauber trennen: A = eine konkrete Absage; B = Übergeneralisierung („nie wieder“, „tauge nichts“); C = Niedergeschlagenheit & Rückzug.',
              'D (Sokratischer Realitätscheck): „Fakt ist: Auf diese eine Stelle gab es viele Bewerbungen. Gegenbeleg: Ich wurde zum Gespräch eingeladen und habe frühere Projekte erfolgreich abgeschlossen. Fairer Gedanke: Eine Absage tut weh, sagt aber nur etwas über diese eine Passung aus — nicht über meinen ganzen Wert.“',
              'Verhaltensexperiment planen: Vorhersage „Wenn ich freundlich nach kurzem Feedback frage, bekomme ich eine schroffe Abfuhr“ → kurze, höfliche Mail schreiben → Rückmeldung zeigt meist sachliche Gründe (z. B. interne Besetzung) statt persönlicher Abwertung!',
            ],
            answer: 'Aus der lähmenden Übergeneralisierung wird eine faire Bewertung plus ein konkretes Verhaltensexperiment, das Rückzug durchbricht.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'annotate',
              mode: 'rewrite',
              afterBite: 1,
              sourceTitle: 'Gedankenprotokoll: Kognitive Umstrukturierung (ohne toxische Positivität!)',
              prompt: 'Ersetze die drei verzerrten automatischen Gedanken im Text jeweils durch die **realistischste, ausgewogenste KVT-Alternative** (nicht durch Schönreden!).',
              tags: [{ id: 'cbt', label: 'Realistische Neubewertung', color: '#09817e' }],
              markup:
                'Heute habe ich bei einer Frage im Meeting kurz gestockt. Mein erster Impuls war: [[Ich habe mich komplett blamiert und bin für diesen Job völlig ungeeignet|*Ich war bei einer Detailfrage kurz unsicher — unangenehm, aber die übrigen Punkte habe ich klar erklärt, und Nachliefern ist normal|Es war ein absolut perfekter Auftritt ohne jeden Makel|Ich kündige am besten sofort, bevor alle merken, wie schlecht ich bin|note:Realistische Balance statt Katastrophisieren oder Schönreden]]. Als meine Teamleiterin danach schnell in den nächsten Termin ging, dachte ich: [[Sie ist garantiert wütend auf mich und wird mich nächste Woche abmahnen|*Sie hatte gleich den nächsten Termin — ich habe keinen Beleg für Ärger, und falls etwas offen ist, kann ich morgen kurz nachfragen|Alle im Unternehmen lieben mich bedingungslos und finden alles genial|Ich werde bestimmt bald entlassen|note:Faktenprüfung statt Gedankenlesen]]. Und für den nächsten Vortrag schoss mir durch den Kopf: [[Wenn ich nervös bin, scheitere ich sowieso wieder total|*Nervosität ist unangenehm, aber sie hindert mich nicht am Sprechen — ich teste beim nächsten Mal bewusst einen kurzen Beitrag|Ich darf ab jetzt niemals wieder auch nur einen Hauch von Nervosität spüren|Ich melde mich ab jetzt einfach nie wieder zu Wort|note:Flexibler, lernorientierter Blick statt Vermeidung oder Perfektionismus]].',
              hints: ['Wähle jeweils die Formulierung, die das Unangenehme ehrlich anerkennt, Fakten prüft und handlungsfähig bleibt — weder Katastrophe noch künstliches „Alles perfekt!“.'],
              explain: 'Genau diese ausgewogene Mitte unterscheidet seriöse kognitive Umstrukturierung von sowohl Grübeln als auch toxischer Positivität.',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Notiz im Tagebuch dem passenden Baustein im **ABC(D)-Modell** zu.',
              groups: ['A: Auslöser (Fakt)', 'B: Bewertung (Gedanke)', 'C: Gefühl / Verhalten', 'D: Realitätscheck'],
              items: [
                { text: 'Eine gute Freundin sagt das Abendessen zwei Stunden vorher per Nachricht ab', group: 0 },
                { text: '„Sie mag mich gar nicht mehr — niemand will wirklich Zeit mit mir verbringen!“', group: 1 },
                { text: 'Traurigkeit, Kloß im Hals und der Impuls, alle weiteren Treffen für den Monat abzusagen', group: 2 },
                { text: '„Sie hat geschrieben, sie hat Migräne, und letzte Woche hatten wir einen tollen Abend — ich habe keinen Beleg für Ablehnung.“', group: 3 },
                { text: 'Bei einer Präsentation funktioniert der Beamer in den ersten 30 Sekunden nicht', group: 0 },
                { text: '„Wenn eine Technikpanne passiert, denken sofort alle, ich sei völlig unprofessionell.“', group: 1 },
              ],
              hints: ['Neutraler Fakt = A; Deutung/Gedanke = B; Emotion/Handlung = C; Gegenbelege/faire Prüfung = D.'],
              explain: 'Erst die saubere Trennung von A, B und C macht sichtbar, wie stark unsere Deutungen Gefühle und Handlungen steuern.',
            },
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Bringe die 4 Schritte eines **KVT-Verhaltensexperiments** in die richtige wissenschaftliche Reihenfolge.',
              items: [
                'Konkrete Befürchtung als prüfbare Hypothese formulieren (inkl. Überzeugungsgrad 0–100 %)',
                'Sicheres, alltagsnahes Experiment planen und Sicherheitsverhalten bewusst weglassen',
                'Experiment durchführen und die tatsächlichen Reaktionen neutral beobachten',
                'Ergebnis mit der Vorhersage vergleichen und den neuen, realistischeren Schluss festhalten',
              ],
              hints: ['Wie in der Forschung: Hypothese → Versuchsplan → Durchführung & Beobachtung → Auswertung.'],
              explain: 'Verhaltensexperimente bringen kognitive Erkenntnisse direkt ins emotionale Erleben.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den Denkfehler in diesem angeblichen „KVT-Tipp“.',
              steps: [
                'Nach einer harten Kündigung ist Leon traurig und macht sich Sorgen um seine Zukunft.',
                'Im ABC-Modell ist die Kündigung das reale auslösende Ereignis (A).',
                'Ein Bekannter rät ihm als „KVT“: „Sag dir einfach 20× vor dem Spiegel ‚Die Kündigung ist das Beste, was mir je passiert ist, ich bin total glücklich!‘ — negative Gefühle darfst du gar nicht zulassen.“',
                'Hilfreicher wäre es, die reale Enttäuschung anzuerkennen, Katastrophengedanken („Ich finde nie wieder Arbeit“) auf Belege zu prüfen und nächste konkrete Schritte zu planen.',
              ],
              errorIndex: 2,
              fixes: [
                'Erzwungene „Alles ist super!“-Sprüche sind toxische Positivität, keine KVT — realistische KVT anerkennt echten Schmerz über A und prüft nur überzogene, lähmende Bewertungen (B) fair auf Fakten.',
                'Das ABC-Modell kennt kein auslösendes Ereignis A.',
                'Trauer nach einer Kündigung ist immer eine schwere Störung.',
              ],
              correctFix: 0,
              hints: ['Was unterscheidet echte kognitive Umstrukturierung von toxischer Positivität?'],
              explain: 'Glaubwürdige KVT arbeitet mit realistischem Mitgefühl und Fakten, nie mit erzwungenem Dauerlächeln.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Ein Freund fürchtet, im neuen Verein beim ersten Treffen „garantiert als Außenseiter abgelehnt zu werden“. Wende ABC(D) und ein Verhaltensexperiment an!',
              start: 'k1',
              meters: [
                { id: 'realismus', label: 'KVT-Realismus', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'handeln', label: 'Handlungsfähigkeit', init: 45, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'k1',
                  text: 'Dein Freund Nico will ein Schnuppertraining im Laufverein absagen: „Alle dort kennen sich bestimmt schon seit Jahren und lachen über mich, weil ich langsamer bin — ich bleibe lieber zu Hause!“',
                  choices: [
                    {
                      text: '„Lass uns das kurz nach ABC sortieren: A ist das erste Training, B ist deine Vorhersage ‚Alle lachen über mich‘ (Überzeugung 85 %?). Welche Belege gibt es dafür — und was wäre eine realistischere Sicht, die du heute testen könntest?“',
                      next: 'k2_good',
                      score: 2,
                      feedback: 'Stark! Du wertest seine Angst nicht ab, trennst A von B und weckst wissenschaftliche Neugier.',
                      effects: { realismus: 25, handeln: 25 },
                    },
                    {
                      text: '„Ach Quatsch, sag dir einfach ‚Ich bin der schnellste und beliebteste Läufer dort!‘, dann hast du gar keine Angst mehr.“',
                      next: 'k2_toxic',
                      score: 0,
                      feedback: 'Unrealistische toxische Positivität — Nico glaubt diesen Satz innerlich null und bleibt misstrauisch.',
                      effects: { realismus: -15, handeln: -10 },
                    },
                  ],
                },
                {
                  id: 'k2_good',
                  text: 'Nico schmunzelt: „Na ja, im Internet steht ausdrücklich ‚Anfängergruppe willkommen‘ — echte Belege für Auslachen habe ich also eigentlich nicht. Trotzdem grummelt mein Bauch noch.“ Wie machst du daraus ein gutes Verhaltensexperiment?',
                  choices: [
                    {
                      text: '„Perfekt für ein Mini-Experiment: Geh heute hin, grüße zwei Leute kurz ohne Kopfhörer als Schutzschild und beobachte nüchtern, wie viele wirklich lachen vs. freundlich reagieren — danach werten wir deine 85-%-Hypothese aus!“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Volltreffer! Konkrete Hypothese, kein Sicherheitsverhalten, offene Beobachtung — nach dem Training sinkt Nicos Befürchtung von 85 % auf 15 %!',
                      effects: { realismus: 30, handeln: 30 },
                    },
                    {
                      text: '„Dann denk lieber noch drei Wochen zu Hause drüber nach, bis das Bauchgrummeln komplett verschwunden ist.“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Ohne neue Erfahrung im Verhalten bleibt das Bauchgefühl meist unverändert.',
                      effects: { realismus: 0, handeln: -15 },
                    },
                  ],
                },
                {
                  id: 'k2_toxic',
                  text: 'Nico schüttelt den Kopf: „Das stimmt doch gar nicht, ich bin nicht der Schnellste — du nimmst mich nicht ernst.“ Wie schwenkst du jetzt auf echte KVT um?',
                  choices: [
                    {
                      text: '„Du hast recht, das war plattes Schönreden! Klar ist man beim ersten Mal nervös. Realistisch ist: Es ist eine Anfängergruppe, und wir wissen gar nicht, wie die Leute reagieren — wollen wir heute einfach ein 30-Minuten-Test-Experiment daraus machen?“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Super Kurskorrektur! Ehrlichkeit plus machbares Verhaltensexperiment überzeugen sofort.',
                      effects: { realismus: 25, handeln: 25 },
                    },
                    {
                      text: '„Na dann bleib halt daheim, Vereine sind eh nichts für dich.“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Vermeidung verfestigt nur die Vorhersage.',
                      effects: { realismus: -15, handeln: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Lehrbuchreife KVT! Aus einem lähmenden Gedanken wurde eine faire Neubewertung und ein mutiges, korrigierendes Verhaltensexperiment.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gute Einsicht: Realistische Prüfung statt Schönreden — und dann die Hypothese im echten Leben testen!',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Weder toxische Positivität noch Rückzug helfen weiter. Starte noch einmal mit ABC(D) und einem klugen Mini-Experiment!',
                  choices: [],
                },
              ],
              hints: ['A (Fakt) von B (Vorhersage) trennen, toxische Positivität vermeiden und ein konkretes Mini-Verhaltensexperiment planen!'],
              explain: 'Die Kombination aus fairem Realitätscheck und gelebtem Verhaltensexperiment macht die KVT so praxisnah und wirksam.',
            },
          ],
        }),
      },
      {
        id: 'spcl-l11',
        title: 'Psychotherapie-Verfahren im Vergleich: KVT, Tiefenpsychologie, Systemische & Pharmakotherapie',
        goal: 'Die vier anerkannten Richtlinienverfahren sowie zentrale Wirkfaktoren und moderne Pharmakotherapie sachlich vergleichen und qualifizierte Behandler:innen von ungeschützten Titeln unterscheiden.',
        set: makeSet('spcl-l11-set', now, {
          kind: 'general',
          topic: 'Psychotherapie-Verfahren & Pharmakotherapie im Vergleich',
          intro: 'Wer professionelle Unterstützung sucht, stößt schnell auf verwirrende Begriffe: KVT, Tiefenpsychologie, Psychoanalyse, Systemisch, Psychiater:in, Psychotherapeut:in, Coach. Diese Lektion bringt glasklare Orientierung.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Durchblick im Therapie-Dschungel',
            role: 'Gesundheits-Lotsin / Lotse',
            setting: 'Verschiedene wissenschaftliche Verfahren helfen auf unterschiedlichen Wegen — doch welches passt wozu, und wer darf eigentlich therapieren oder Medikamente verschreiben?',
            goal: 'Vergleiche die 4 Richtlinienverfahren, verstehe gemeinsame Wirkfaktoren und kläre gängige Mythen über Psychopharmaka auf.',
          },
          glossary: [
            { term: 'Richtlinienverfahren', def: 'Wissenschaftlich geprüfte Psychotherapieformen, deren Kosten in Deutschland von den gesetzlichen Krankenkassen übernommen werden: KVT, Tiefenpsychologie, Psychoanalyse und Systemische Therapie.' },
            { term: 'Therapeutische Allianz', def: 'Vertrauensvolle, wertschätzende Arbeitsbeziehung zwischen Klient:in und Therapeut:in mit gemeinsamen Zielen — einer der stärksten Wirkfaktoren über alle Verfahren hinweg.' },
            { term: 'Psychologische:r Psychotherapeut:in', def: 'Staatlich approbierte Fachperson (Psychologie-Studium + mehrjährige klinische Weiterbildung bzw. Psychotherapie-Studium). Führt Psychotherapie durch, verschreibt keine Medikamente.' },
            { term: 'Psychiater:in (Fachärzt:in)', def: 'Mediziner:in mit Facharztausbildung für Psychiatrie & Psychotherapie. Kann körperliche Diagnostik durchführen, Psychopharmaka verordnen und psychotherapeutisch behandeln.' },
            { term: 'SSRI (Antidepressiva)', def: 'Selektive Serotonin-Wiederaufnahmehemmer: häufig eingesetzte, ärztlich verordnete Medikamente bei Depressionen, Angst- und Zwangsstörungen; nicht abhängig machend, Wirkeintritt meist nach 2–4 Wochen.' },
          ],
          bites: [
            {
              title: 'Die 4 anerkannten Richtlinienverfahren im Überblick',
              text: 'In Deutschland erkennen die gesetzlichen Krankenkassen vier wissenschaftlich fundierte **Richtlinienverfahren** an (auch in Österreich und der Schweiz sind diese Hauptströmungen zentral vertreten, teils ergänzt um weitere staatlich anerkannte Methoden wie Gesprächs- oder Gestalttherapie):\n- **Kognitive Verhaltenstherapie (KVT):** Gegenwartsorientiert, strukturiert, transparent. Arbeitet aktiv an Denkmustern, Verhalten, Exposition und Alltagsübungen (oft 12–60 Sitzungen).\n- **Tiefenpsychologisch fundierte Psychotherapie (TP):** Blickt auf aktuelle innere Konflikte, Gefühle und Beziehungsmuster vor dem Hintergrund der Lebensgeschichte — im Sitzen, fokussiert auf konkrete Themen.\n- **Analytische Psychotherapie (Psychoanalyse):** Sehr intensive, längerfristige Arbeit (oft 2–3×/Woche) an tief verwurzelten, teils unbewussten Konflikten, frühen Bindungserfahrungen und der Beziehung zur Therapeut:in (Übertragung).\n- **Systemische Therapie:** Sieht Symptome nicht isoliert „in einer Person“, sondern im Zusammenspiel von Beziehungen (Familie, Partnerschaft, Arbeit) — stark ressourcen-, perspektiv- und lösungsorientiert.',
              analogy: 'Wie vier erfahrene Bergführer:innen: Alle führen sicher ins Tal der Besserung — eine trainiert konkrete Tritttechnik am Hang (KVT), eine schaut auf die Karte bisheriger Wege (TP/Analyse), eine betrachtet die ganze Seilschaft (Systemisch).',
              takeaway: 'Es gibt nicht „die einzig wahre Therapie für alle“ — Verfahren, Fragestellung und vor allem die menschliche Passung zählen gemeinsam!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches Richtlinienverfahren betrachtet psychische Symptome vorrangig im Wechselspiel von Beziehungen, Kommunikationsmustern und Ressourcen im Umfeld (Familie, Paar, Team)?',
                options: [
                  'Systemische Therapie',
                  'Reine Pharmakotherapie',
                  'Strenge Psychoanalyse auf der Couch',
                ],
                correct: 0,
                why: 'Die Systemische Therapie fokussiert das gesamte soziale System, nutzt Perspektivwechsel (z. B. zirkuläre Fragen) und aktiviert Ressourcen.',
              },
            },
            {
              title: 'Gemeinsame Wirkfaktoren & wer darf was? (Titel-Check)',
              text: 'Die Psychotherapieforschung (u. a. **Klaus Grawe**, **Bruce Wampold**) zeigt ein beruhigendes Ergebnis: Neben der spezifischen Methode erklären **gemeinsame Wirkfaktoren** einen riesigen Teil des Therapieerfolgs — allen voran eine gute **therapeutische Beziehung (Allianz)**! Deshalb gibt es im DACH-Raum ausdrücklich **probatorische Sitzungen** (Kennenlerntermine), um zu prüfen: *Fühle ich mich hier sicher, ernst genommen und verstanden?*\nEbenso wichtig ist der **Titel-Check**:\n- **Approbierte Psychotherapeut:innen** (psychologisch oder ärztlich) sind gesetzlich geschützte Berufe mit strenger klinischer Ausbildung und Schweigepflicht.\n- **Psychiater:innen** sind Fachärzt:innen und dürfen zusätzlich **Medikamente verordnen** und krankschreiben.\n- **„Coach“ oder „Lebensberater:in“** sind **keine geschützten Heilberufe** — sie können bei gesunden Berufszielen helfen, dürfen aber **keine psychischen Störungen diagnostizieren oder behandeln**!',
              pitfall: 'Wenn die Chemie in den probatorischen Sitzungen überhaupt nicht stimmt, ist ein Wechsel **kein Scheitern**, sondern kluge Selbstfürsorge!',
              takeaway: 'Achte auf geschützte Berufsbezeichnungen (Approbation/Fachärzt:in) und nutze die Probatorik bewusst für die Frage: „Passt die Vertrauensbasis?“',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Begriffe wie „Mental Coach“ sind gesetzlich geschützte klinische Heilberufe, die genauso wie approbierte Psychotherapeut:innen schwere Depressionen behandeln dürfen.',
                answer: false,
                why: 'Falsch! „Coach“ ist rechtlich nicht geschützt und ersetzt niemals eine approbierte Psychotherapie oder psychiatrische Behandlung.',
              },
            },
            {
              title: 'Pharmakotherapie sachlich verstehen: Mythen über Psychopharmaka entlarven',
              text: 'Rund um **Psychopharmaka** (z. B. moderne **Antidepressiva** wie **SSRI**) halten sich hartnäckige Ängste. Ein nüchterner, wissenschaftlicher Blick hilft enorm:\n- **Kein „Glückspillen“-Effekt & keine Persönlichkeitsänderung:** Antidepressiva machen nicht künstlich euphorisch und ändern nicht deinen Charakter — sie helfen dem neurochemischen Gleichgewicht, damit quälende Schwere, Angst oder Zwangsgedanken wieder beherrschbarer werden.\n- **Keine Sucht bei Antidepressiva:** Moderne Antidepressiva machen **nicht abhängig** (im Gegensatz zu bestimmten schnellen Beruhigungsmitteln wie Benzodiazepinen, die nur sehr kurzfristig ärztlich eingesetzt werden!). Beim Absetzen werden sie dennoch stets **langsam ärztlich ausgeschlichen**, um unangenehme Absetzsymptome zu vermeiden.\n- **Wirkverzögerung (2–4 Wochen):** Die volle Wirkung setzt meist erst nach einigen Wochen ein — zu frühes eigenmächtiges Absetzen ist ein häufiger Fehler.\n- **Kombinationstherapie:** Leitlinien zeigen, dass bei mittelgradigen bis schweren Depressionen oder Zwangsstörungen die **Kombination aus Psychotherapie und ärztlich begleiteter Medikation** oft die besten Langzeiterfolge erzielt.',
              contrast: {
                myth: '„Antidepressiva machen sofort süchtig, betäuben die Persönlichkeit und wirken wie ein sofortiger Stimmungs-Knopf.“',
                reality: 'Antidepressiva machen **nicht süchtig**, verändern die Persönlichkeit nicht und entfalten ihre stabilisierende Wirkung typischerweise erst nach **2–4 Wochen** — immer in ärztlicher Begleitung!',
                why: 'Sachliche Aufklärung ermöglicht eine freie, informierte Entscheidung gemeinsam mit Ärzt:in und Therapeut:in.',
              },
              takeaway: 'Psychotherapie und (wo indiziert) ärztlich begleitete Pharmakotherapie sind keine Gegensätze — sondern oft starke Partner.',
              check: {
                type: 'choice',
                q: 'Welche Aussage über moderne Antidepressiva (z. B. SSRI) ist medizinisch-wissenschaftlich korrekt?',
                options: [
                  'Sie machen innerhalb weniger Tage schwer körperlich abhängig',
                  'Sie machen nicht süchtig, bauen ihre Wirkung meist über 2–4 Wochen auf und sollten nie abrupt ohne ärztliche Rücksprache abgesetzt werden',
                  'Sie ersetzen grundsätzlich jedes psychotherapeutische Gespräch',
                ],
                correct: 1,
                why: 'Keine Suchtgefahr, verzögerter Wirkeintritt (2–4 Wochen) und langsames Ausschleichen nur in ärztlicher Begleitung — das sind die drei zentralen Fakten.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier anerkannten Richtlinienverfahren im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: '4 Psychotherapie-Verfahren im Vergleich',
                columns: [
                  {
                    title: 'KVT',
                    items: ['Gegenwarts- & zielorientiert', 'Gedanken, Verhalten, Exposition', 'Aktive Alltagsübungen'],
                  },
                  {
                    title: 'Tiefenpsychologie (TP)',
                    items: ['Aktuelle innere Konflikte', 'Biografie & Beziehungsmuster', 'Fokussiert im Sitzen'],
                  },
                  {
                    title: 'Psychoanalyse',
                    items: ['Langfristig & hochfrequent', 'Unbewusste Konflikte & Bindung', 'Tiefe Selbsterforschung'],
                  },
                  {
                    title: 'Systemische Therapie',
                    items: ['Fokus auf Beziehungen & Kontext', 'Ressourcen & Perspektivwechsel', 'Oft Einbezug wichtiger Bezugspersonen'],
                  },
                ],
              },
            },
            {
              caption: 'Wer darf was? Klare Orientierung bei den Berufsgruppen rund um mentale Gesundheit.',
              diagram: {
                type: 'compare',
                title: 'Berufsgruppen: Wer darf was?',
                columns: [
                  {
                    title: 'Psycholog. Psychotherapeut:in',
                    items: ['Staatliche Approbation (geschützt)', 'Diagnostik & Psychotherapie', 'Keine Medikamente / keine AU'],
                  },
                  {
                    title: 'Psychiater:in (Fachärzt:in)',
                    items: ['Medizinstudium + Facharzt', 'Körper-Check, Medikation & AU', 'Kann auch Psychotherapie anbieten'],
                  },
                  {
                    title: 'Coach / Lebensberater:in',
                    items: ['Kein geschützter Heilberuf', 'Begleitung gesunder Ziele (Job)', 'KEINE Behandlung von Krankheiten'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Tanja leidet seit Monaten unter einer mittelgradigen Depression mit Schlafstörungen. Eine Freundin rät ihr zu einem teuren „Online-Mindset-Coach“, ein anderer sagt „Nimm bloß keine Tabletten, die machen sofort süchtig!“. Wie sortierst du ihre Optionen fachlich sauber?',
            steps: [
              'Titel prüfen: Eine seit Monaten bestehende Depression gehört in qualifizierte klinische Hände (approbierte Psychotherapie und/oder Psychiatrie/Hausarztpraxis) — nicht zu einem ungeschützten Coach.',
              'Verfahren & Probatorik erklären: Tanja kann in probatorischen Sitzungen prüfen, ob z. B. KVT (aktiv, strukturiert) oder Tiefenpsychologie/Systemische Therapie besser zu ihr passt — die gute therapeutische Beziehung ist zentral.',
              'Pharmakotherapie entmystifizieren: Ob ein Antidepressivum (SSRI) ergänzend sinnvoll ist, bespricht sie in Ruhe mit Ärzt:in/Psychiater:in — es macht nicht süchtig und kann bei Bedarf die Basis schaffen, um Psychotherapie gut zu nutzen.',
            ],
            answer: 'Geschützte klinische Fachhilfe statt Coach; Probatorik für die passende Methode & Beziehung nutzen; Medikation sachlich und angstfrei ärztlich abwägen.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Beschreibung dem passenden **Psychotherapie-Verfahren** zu.',
              groups: ['KVT', 'Tiefenpsychologie (TP)', 'Psychoanalyse', 'Systemische Therapie'],
              items: [
                { text: 'Arbeitet transparent an ABC-Gedankenprotokollen, Expositionshierarchien und konkreten Verhaltensexperimenten im Alltag', group: 0 },
                { text: 'Betrachtet das Symptom im Zusammenspiel von Familie, Partnerschaft und Kommunikation und nutzt Perspektivwechsel sowie Ressourcen', group: 3 },
                { text: 'Erforscht im Sitzen aktuelle Beziehungsmuster und innere Konflikte, die in der eigenen Lebensgeschichte wurzeln', group: 1 },
                { text: 'Langfristige, hochfrequente Arbeit (oft 2–3× pro Woche) an tiefen unbewussten Konflikten und Übertragungsprozessen', group: 2 },
                { text: 'Setzt bei Angst- und Zwangsstörungen gezielt ERP und Verhaltensaktivierung als zentrale Bausteine ein', group: 0 },
                { text: 'Fragt zirkulär: „Was würde deine Schwester sagen, woran sie merkt, dass es dir wieder ein Stück besser geht?“', group: 3 },
              ],
              hints: ['Übungen/ABC/ERP = KVT; Beziehungen/Ressourcen/zirkuläre Fragen = Systemisch; fokussierte biografische Konflikte = TP; hochfrequent & langfristig = Psychoanalyse.'],
              explain: 'Alle vier Richtlinienverfahren sind wissenschaftlich anerkannt und setzen unterschiedliche, wertvolle Schwerpunkte.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde die fachlich falsche Aussage über Psychopharmaka und Psychotherapie.',
              steps: [
                'Eine vertrauensvolle therapeutische Allianz zählt verfahrensübergreifend zu den stärksten Wirkfaktoren.',
                'Psychologische Psychotherapeut:innen besitzen eine staatliche Approbation, verschreiben aber keine Medikamente — dafür sind Ärzt:innen / Psychiater:innen zuständig.',
                'Wenn ein ärztlich verordnetes Antidepressivum nach 5 Tagen noch keine spürbare Besserung zeigt, beweist das, dass es nicht wirkt, und man sollte es am besten sofort über Nacht absetzen.',
                'Bei mittelgradigen bis schweren Störungen wirkt die Kombination aus Psychotherapie und Medikation oft besonders gut.',
              ],
              errorIndex: 2,
              fixes: [
                'Antidepressiva brauchen typischerweise 2–4 Wochen bis zum Wirkeintritt — und sollten niemals eigenmächtig abrupt, sondern immer nach ärztlicher Rücksprache angepasst oder ausgeschlichen werden!',
                'Psychologische Psychotherapeut:innen dürfen alle Medikamente selbst verschreiben.',
                'Die therapeutische Beziehung spielt für den Erfolg keine Rolle.',
              ],
              correctFix: 0,
              hints: ['Wie lange dauert der Wirkeintritt von Antidepressiva, und wie geht man beim Absetzen vor?'],
              explain: 'Geduld in den ersten 2–4 Wochen und enge ärztliche Begleitung sind entscheidend für eine sichere Pharmakotherapie.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die drei Schlüsselbegriffe rund um Therapie und Qualifikation.',
              text: 'Die vertrauensvolle Arbeitsbeziehung in der Therapie heißt therapeutische {{1}}; Kennenlerntermine vor dem offiziellen Therapieantrag nennt man {{2}} Sitzungen; nur Ärzt:innen bzw. {{3}} dürfen Psychopharmaka verordnen.',
              gaps: [['Allianz', 'Beziehung'], ['probatorische', 'probatorischen'], ['Psychiater', 'Psychiaterinnen', 'Psychiater:innen', 'Fachärzte']],
              distractors: ['Coaches', 'Exposition'],
              hints: ['1: Fachwort für tragfähige Therapiebeziehung; 2: von „probieren“; 3: Fachärzt:innen für psychische Erkrankungen.'],
              explain: 'Allianz, Probatorik und die klare Trennung der Berufsgruppen sichern eine seriöse Behandlung.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Psychotherapie-Verfahren und Behandler:innen sind korrekt?',
              options: [
                'KVT, Tiefenpsychologisch fundierte Psychotherapie, Psychoanalyse und Systemische Therapie sind in Deutschland anerkannte Richtlinienverfahren.',
                'Wenn man sich in den probatorischen Sitzungen nicht sicher oder verstanden fühlt, darf und sollte man eine andere Therapeut:in ausprobieren.',
                'Moderne Antidepressiva (z. B. SSRI) machen nicht körperlich abhängig und verändern nicht die Persönlichkeit.',
                'Ein nicht geschützter „Life Coach“ ist rechtlich und fachlich gleichwertig zu einer approbierten Psychotherapeutin.',
              ],
              correct: [0, 1, 2],
              hints: ['Drei Aussagen entsprechen den klinischen Leitlinien; prüfe die letzte Aussage zum Titel „Coach“.'],
              explain: 'Seriöse Hilfe erkennt man an geschützter Qualifikation, Transparenz und einer respektvollen therapeutischen Allianz.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Dein Kollege Martin sucht nach monatelanger Angst- und Schlafbelastung erstmals professionelle Hilfe und ist vom Angebot völlig überfordert. Hilf ihm als sachlicher Lotse!',
              start: 'm1',
              meters: [
                { id: 'orientierung', label: 'Orientierung', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'mut', label: 'Zuversicht', init: 45, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'm1',
                  text: 'Martin fragt: „Auf Instagram bietet ein ‚Trauma- & Angst-Coach‘ ein 2.000-€-Wochenendpaket an und verspricht 100 % Heilung. Gleichzeitig habe ich Angst, bei einer richtigen Therapeutin jahrelang nur auf der Couch zu liegen oder Tabletten aufgezwungen zu bekommen.“',
                  choices: [
                    {
                      text: '„Gute Warnsignale, dass du skeptisch bist! ‚Coach‘ ist kein geschützter Heilberuf, und 100-%-Heilungsversprechen sind unseriös. Eine approbierte Psychotherapie ist transparent, Kassenleistung, und du entscheidest immer selbst über Verfahren (z. B. KVT, TP, Systemisch) und ob überhaupt Medikation infrage kommt.“',
                      next: 'm2_good',
                      score: 2,
                      feedback: 'Glasklar und beruhigend! Du schützt Martin vor unseriösen Angeboten und räumst falsche Therapie-Klischees aus.',
                      effects: { orientierung: 30, mut: 25 },
                    },
                    {
                      text: '„Nimm lieber den Coach, die Krankenkassen-Therapie dauert eh immer zehn Jahre und man bekommt sofort süchtig machende Pillen.“',
                      next: 'm2_bad',
                      score: 0,
                      feedback: 'Gleich drei Mythen auf einmal: ungeschützter Coach, verzerrtes Therapiebild und falsches Sucht-Vorurteil!',
                      effects: { orientierung: -25, mut: -20 },
                    },
                  ],
                },
                {
                  id: 'm2_good',
                  text: 'Martin wirkt deutlich erleichtert: „Verstehe! Aber was, wenn ich bei der ersten Therapeutin merke, dass ich mich gar nicht öffnen kann?“',
                  choices: [
                    {
                      text: '„Genau dafür gibt es die probatorischen Sitzungen! Die therapeutische Beziehung ist einer der wichtigsten Wirkfaktoren — wenn die Chemie nicht stimmt, ist ein Wechsel völlig normal und sogar sehr klug.“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Perfekt! Martin kennt jetzt Probatorik, Wirkfaktoren und seine eigene Entscheidungsfreiheit.',
                      effects: { orientierung: 25, mut: 30 },
                    },
                    {
                      text: '„Da musst du einfach durch — wechseln darf man bei der ersten Person niemals.“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Falsch! Probatorische Sitzungen existieren ausdrücklich, um die Passung frei zu prüfen.',
                      effects: { orientierung: -10, mut: -15 },
                    },
                  ],
                },
                {
                  id: 'm2_bad',
                  text: 'Martin zögert: „Hmm, 2.000 € ohne Ausbildung klingt mir doch riskant — gibt es nicht einen seriösen, unverbindlichen Einstieg im Gesundheitssystem?“',
                  choices: [
                    {
                      text: '„Ja! Eine psychotherapeutische Sprechstunde (z. B. über 116 117 in DE oder Hausarztpraxis) plus probatorische Sitzungen bei approbierten Fachleuten — komplett seriös, vertraulich und ohne Zwang.“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Wichtige Korrektur! Genau dieser reguläre Weg schützt Gesundheit und Geldbeutel.',
                      effects: { orientierung: 25, mut: 20 },
                    },
                    {
                      text: '„Nein, da gibt es leider keine offiziellen Stellen.“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Das stimmt nicht — im DACH-Raum gibt es gut ausgebaute seriöse Erstzugänge!',
                      effects: { orientierung: -15, mut: -15 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Souverän gelotst! Martin kennt den Unterschied zwischen approbierten Fachleuten und ungeschützten Coaches, weiß um Probatorik und ist angstfrei informiert.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gute Orientierung: Geschützte Qualifikation, Probatorik und sachliche Fakten statt Mythen sind die beste Grundlage für den Therapiestart.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Mythen haben Martin verunsichert — probiere das Gespräch noch einmal mit klarem Faktenwissen zu Verfahren, Approbation und Probatorik!',
                  choices: [],
                },
              ],
              hints: ['Ungeschützte 100-%-Versprechen entlarven, Approbation & Probatorik erklären und klarstellen, dass niemand zu Medikamenten gezwungen wird.'],
              explain: 'Informierte Patient:innen finden schneller sichere, wirksame Hilfe und fühlen sich im Prozess selbstbestimmt.',
            },
          ],
        }),
      },
      {
        id: 'spcl-l12',
        title: 'Erste Hilfe für die Psyche: Warnsignale, respektvolles Ansprechen & DACH-Hilfsangebote',
        goal: 'Psychische Warnsignale bei sich und anderen früh erkennen, einfühlsam und urteilsfrei ansprechen, verlässliche Hilfsangebote im DACH-Raum kennen und eigene Grenzen als Helfer:in gesund wahren.',
        set: makeSet('spcl-l12-set', now, {
          kind: 'general',
          topic: 'Erste Hilfe für die Psyche & DACH-Hilfsangebote',
          intro: 'Für körperliche Notfälle lernen wir Erste Hilfe ganz selbstverständlich — für seelische Krisen oft nie. Dabei können schon ein ruhiges Gespräch, echtes Zuhören und die richtige Telefonnummer im DACH-Raum entscheidend entlasten.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Da sein, ohne dich selbst zu überfordern',
            role: 'Ersthelfer:in für die Psyche',
            setting: 'Ein enger Freund zieht sich seit Wochen zurück, schläft kaum und wirkt hoffnungslos. Wie sprichst du ihn respektvoll an — und wann sind Krisendienste oder Notruf gefragt?',
            goal: 'Beherrsche die 5 Schritte psychischer Erster Hilfe, ersetze verletzende Floskeln durch echte Empathie, nutze DACH-Anlaufstellen und wahre gesunde Grenzen.',
          },
          glossary: [
            { term: 'Psychische Erste Hilfe (MHFA)', def: 'Strukturiertes, laienverständliches Vorgehen bei seelischen Krisen: wahrnehmen, ansprechen, urteilsfrei zuhören, zu professioneller Hilfe ermutigen und eigene Grenzen schützen.' },
            { term: 'Validierung', def: 'Das ehrliche Anerkennen der Gefühle des Gegenübers als nachvollziehbar und wichtig („Ich sehe, wie schwer das gerade für dich ist“), ohne sofort Lösungen überzustülpen.' },
            { term: 'Akute Krise / Suizidalität', def: 'Notfallsituation mit unmittelbarer Selbst- oder Fremdgefährdung — erfordert sofortige professionelle Hilfe (Notruf 112/144, Krisendienst, psychiatrische Notfallambulanz) und Person nicht allein lassen!' },
            { term: '116 117 (DE)', def: 'Patientenservice / Terminservicestelle in Deutschland: vermittelt u. a. zeitnahe Termine für eine psychotherapeutische Sprechstunde.' },
            { term: 'Helfer-Grenzen', def: 'Klare Selbstfürsorge von Angehörigen und Freund:innen: Brücke zu professioneller Hilfe bauen, aber niemals versuchen, allein Therapeut:in zu ersetzen.' },
          ],
          bites: [
            {
              title: 'Warnsignale früh erkennen — bei anderen und bei sich selbst',
              text: 'Psychische Krisen kündigen sich oft über Wochen an. Typische **Warnsignale** sind:\n- **Deutlicher Rückzug:** Absagen von Treffen, kaum noch Antworten, Verlust von Interesse an sonst geliebten Aktivitäten.\n- **Anhaltende Stimmungs- oder Wesensveränderung:** Traurigkeit, Reizbarkeit, innere Leere, starke Unruhe oder Ängstlichkeit über mehr als zwei Wochen.\n- **Alltags- & Körpersignale:** Schwere Schlafstörungen, starke Erschöpfung, Konzentrationsabfall, vernachlässigte Selbstfürsorge oder stark steigender Alkohol-/Substanzkonsum.\n- **Alarmzeichen für akute Krise:** Äußerungen von tiefer Hoffnungslosigkeit, „Allen wäre es ohne mich besser“, „Ich kann und will nicht mehr“, Verschenken persönlicher Dinge oder konkrete Suizidgedanken.\n**Lebenswichtiger Mythos-Check:** Ruhiges, direktes und einfühlsames Nachfragen bei Sorge („Hast du manchmal Gedanken, nicht mehr leben zu wollen?“) **pflanzt niemandem Suizidgedanken ein** — die Forschung zeigt eindeutig: Es **entlastet** Betroffene oft enorm und öffnet die Tür zu Hilfe!',
              contrast: {
                myth: '„Wenn ich jemanden direkt frage, ob er Suizidgedanken hat, bringe ich ihn erst auf die Idee.“',
                reality: 'Wissenschaftlich eindeutig widerlegt! Offenes, ruhiges Nachfragen erhöht das Risiko **nicht** — im Gegenteil: Es nimmt die tödliche Einsamkeit und ermöglicht rechtzeitige Krisenhilfe.',
                why: 'Tabuisieren lässt Betroffene allein; ruhiges Nachfragen zeigt: „Du musst das nicht allein tragen.“',
              },
              takeaway: 'Hinschauen und ruhig nachfragen rettet Vertrauen — und in akuten Krisen manchmal sogar Leben.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Ruhiges, einfühlsames Nachfragen, ob ein stark belasteter Mensch Lebensmüdigkeit oder Suizidgedanken erlebt, bringt die Person laut Forschung erst auf diese Idee.',
                answer: false,
                why: 'Falsch! Zahlreiche Studien belegen das Gegenteil: Ruhiges, direktes Nachfragen senkt den inneren Druck und erleichtert den Weg zu professioneller Hilfe.',
              },
            },
            {
              title: 'Respektvoll ansprechen & zuhören: Was hilft — und was ungewollt verletzt',
              text: 'Viele Menschen schweigen aus Angst, „etwas Falsches zu sagen“. Dabei braucht psychische Erste Hilfe keine perfekten Fachbegriffe, sondern fünf klare Haltungen (angelehnt an **MHFA** & **GFK** — teste empathisches Kommunizieren gern auch im **GFK-Labor**!):\n1. **Ruhiger Rahmen & Ich-Beobachtung:** „Mir ist aufgefallen, dass du in letzter Zeit sehr erschöpft wirkst und oft absagst. Ich mache mir Gedanken um dich — wie geht es dir wirklich?“\n2. **Urteilsfrei zuhören & validieren:** Pausen aushalten, nicht unterbrechen, Gefühle ernst nehmen („Danke, dass du mir das anvertraust. Das klingt wirklich schwer“).\n3. **Verletzende Floskeln weglassen:** Kein „Reiß dich zusammen!“, kein „Anderen geht es viel schlechter!“, kein „Mir hat einfach Joggen geholfen!“.\n4. **Keine Küchen-Diagnosen stellen:** Nicht „Du hast bestimmt Borderline/Depression“, sondern bei Beobachtung und Fürsorge bleiben.\n5. **Konkrete, kleine Hilfe anbieten:** „Soll ich mit dir zusammen bei der Hausärztin oder einer Beratungsstelle anrufen?“',
              analogy: 'Wenn jemand in ein tiefes Loch gefallen ist, hilft es nicht, von oben herunterzurufen „Lach doch mal!“ — sondern sich hinzusetzen, die Leiter zu holen und gemeinsam den ersten Schritt zu sichern.',
              takeaway: 'Zuhören und Validieren wirken zehnmal stärker als ungebetene Tipps oder Vergleiche.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche Eröffnung ist beim respektvollen Ansprechen einer belasteten Freundin am hilfreichsten?',
                options: [
                  '„Stell dich nicht so an, jeder hat mal Stress — mach einfach mehr Sport!“',
                  '„Mir fällt auf, dass du dich seit Wochen zurückziehst und sehr müde wirkst. Ich bin gern für dich da — magst du erzählen, wie es dir gerade geht?“',
                  '„Ich habe im Internet gelesen, du hast eindeutig eine schwere psychische Störung.“',
                ],
                correct: 1,
                why: 'Konkrete, wertfreie Ich-Beobachtung plus offene Einladung ohne Druck und ohne Hobby-Diagnose öffnet den Raum am besten.',
              },
            },
            {
              title: 'Hilfsangebote im DACH-Raum & gesunde Grenzen als Helfer:in',
              text: 'Als Freundin, Kollege oder Familienmitglied bist du eine wertvolle **Brücke zur Hilfe** — **aber niemals allein für Heilung oder Rettung verantwortlich**! Kenne die wichtigsten kostenlosen, vertraulichen Anlaufstellen im DACH-Raum:\n- **Deutschland (DE):** **TelefonSeelsorge** `0800 111 0 111` oder `0800 111 0 222` (24/7, kostenlos, anonym, auch Chat/Mail); **116 117** (Terminservice für psychotherapeutische Sprechstunde); Kinder & Jugendliche **116 111**; Sozialpsychiatrischer Dienst der Kommune.\n- **Österreich (AT):** **TelefonSeelsorge** `142` (24/7); Kinder & Jugendliche **Rat auf Draht** `147`; Psychosoziale Dienste (PSD).\n- **Schweiz (CH):** **Die Dargebotene Hand** `143` (24/7, Telefon & Chat); Kinder & Jugendliche **Pro Juventute** `147`.\n- **Akute Notfälle / unmittelbare Lebensgefahr:** Sofort Notruf **112** (AT/CH Rettung auch **144**) oder die nächste psychiatrische Notfallambulanz — und die Person bis zum Eintreffen von Hilfe möglichst **nicht allein lassen**!\n**Und vergiss dich selbst nicht:** Wer dauerhaft rund um die Uhr „Therapeut:in“ spielt, brennt selbst aus. Klare, liebevolle Grenzen („Ich bin sehr gern dein Freund, und genau weil du mir wichtig bist, wünsche ich mir, dass wir jetzt Profis dazuholen“) schützen **beide** Seiten.',
              pitfall: 'Versprich in einer akuten Suizidkrise **niemals absolute Geheimhaltung** („Ich sag es niemandem!“), wenn unmittelbare Lebensgefahr besteht — Leben schützen hat immer Vorrang!',
              takeaway: 'Du musst niemanden allein retten: Brücke zu professioneller Hilfe bauen, DACH-Nummern kennen und die eigenen Grenzen liebevoll schützen.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Aussage beschreibt die Rolle von Freund:innen und Angehörigen bei anhaltender psychischer Krise korrekt?',
                options: [
                  'Sie müssen die volle Rolle einer Therapeutin übernehmen und rund um die Uhr erreichbar sein',
                  'Sie können zuhören, entlasten, auf professionelle DACH-Hilfsangebote hinweisen und dabei klar ihre eigenen Grenzen wahren',
                  'Sie sollten bei akuter Lebensgefahr unbedingt Stillschweigen versprechen und niemanden hinzuziehen',
                ],
                correct: 1,
                why: 'Genau! Empathische Brücke zu Profis + Selbstschutz der eigenen Grenzen — und bei unmittelbarer Gefahr immer professionelle Notfallhilfe hinzuziehen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 5 Schritte der Ersten Hilfe für die Psyche — vom Hinschauen bis zum Schutz der eigenen Grenzen.',
              diagram: {
                type: 'flow',
                title: '5 Schritte: Erste Hilfe für die Psyche',
                steps: [
                  '1. Warnsignale wahrnehmen',
                  '2. Ruhig & respektvoll ansprechen',
                  '3. Urteilsfrei zuhören & validieren',
                  '4. Zu professioneller Hilfe ermutigen',
                  '5. Eigene Grenzen schützen',
                ],
                highlight: '3. Urteilsfrei zuhören & validieren',
              },
            },
            {
              caption: 'Verlässliche, kostenlose & vertrauliche Hilfsangebote im DACH-Raum auf einen Blick.',
              diagram: {
                type: 'table',
                title: 'Wichtige Anlaufstellen & Krisennummern (DACH)',
                headers: ['Region', '24/7 Krisen- & Gesprächshilfe', 'Jugend / Fachzugang', 'Akuter Notfall'],
                rows: [
                  ['Deutschland (DE)', 'TelefonSeelsorge: 0800 111 0 111 / 222', '116 117 (Sprechstunde) · 116 111 (Jugend)', '112 / Psychiatr. Ambulanz'],
                  ['Österreich (AT)', 'TelefonSeelsorge: 142', 'Rat auf Draht: 147 · PSD', '144 / 112'],
                  ['Schweiz (CH)', 'Die Dargebotene Hand: 143', 'Pro Juventute: 147', '144 / 112'],
                ],
              },
            },
          ],
          example: {
            problem: 'Seit vier Wochen wirkt dein Mitbewohner Sam völlig erschöpft, isst kaum noch und sagt leise: „Manchmal wünschte ich einfach, morgens nicht mehr aufzuwachen.“ Wie reagierst du sicher, respektvoll und richtig?',
            steps: [
              'Ruhe bewahren & Präsenz zeigen: Nicht erschreckt weglaufen und nicht bagatellisieren („Ach, das meinst du nicht so!“).',
              'Validieren & direkt, ruhig klären: „Danke, dass du so ehrlich bist, Sam. Es tut mir leid, dass es gerade so unerträglich schwer ist. Hast du konkrete Gedanken oder Pläne, dir etwas anzutun?“',
              'Hilfe nach Dringlichkeit aktivieren: Wenn akute Gefahr besteht → nicht allein lassen, gemeinsam Notruf `112`/`144` oder psychiatrische Notfallambulanz kontaktieren. Wenn keine akute Handlungsabsicht, aber tiefer Leidensdruck → gemeinsam noch heute Krisendienst / TelefonSeelsorge (`0800 111 0 111`, AT `142`, CH `143`) oder Hausarzt/Sprechstunde (`116 117`) anrufen.',
              'Eigene Grenzen & Rückhalt sichern: Keine lebensgefährliche Geheimhaltung versprechen und nach dem Gespräch selbst kurz durchatmen und dir bei Bedarf eigene Entlastung holen.',
            ],
            answer: 'Ernst nehmen, ruhig nachfragen, sofort passende professionelle Krisenhilfe (oder Notruf bei Akutgefahr) einschalten und sich selbst nicht isoliert überfordern.',
          },
          labs: [
            {
              type: 'psychLab',
              mode: 'bias',
              preset: 'gfk',
              experiment: 'GFK-Kommunikation',
              ask: 'Trainiere im GFK-Labor, Beobachtung, Gefühl, Bedürfnis und offene Bitte sauber zu trennen — genau diese wertfreie Sprache macht einfühlsame Gespräche in Krisen so viel sicherer!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'annotate',
              mode: 'rewrite',
              afterBite: 1,
              sourceTitle: 'Gesprächs-Werkstatt: Verletzende Floskeln in echte Empathie umschreiben',
              prompt: 'Ersetze die drei gut gemeinten, aber kontraproduktiven Sätze durch die **einfühlsamste und fachlich hilfreichste** Formulierung.',
              tags: [{ id: 'empathy', label: 'Hilfreiche Erste Hilfe', color: '#059669' }],
              markup:
                'Eine Freundin vertraut dir an, dass sie sich seit Wochen leer und überfordert fühlt. Statt zu sagen: [[Ach komm, anderen geht es viel schlechter, du hast doch eigentlich ein super Leben!|*Danke, dass du mir das anvertraust — es klingt, als trügst du gerade eine riesige Last. Ich höre dir gern zu.|Du bist einfach zu verwöhnt und solltest dankbarer sein|Trink einfach einen Tee, dann ist es morgen weg|note:Validierung statt Vergleich und Schuldgefühle]], bleib ruhig an ihrer Seite. Statt zu drängen: [[Ich habe gegoogelt, du hast ganz sicher eine schwere Depression — mach einfach täglich eine Stunde Sport!|*Wenn das schon Wochen anhält, musst du da nicht allein durch: Magst du, dass wir gemeinsam schauen, ob eine hausärztliche oder psychotherapeutische Sprechstunde gut täte?|Sport heilt jede psychische Krise zu 100 Prozent|Ich stelle dir jetzt erst mal eine komplette Diagnose|note:Keine Laien-Diagnose und kein Tipp-Druck, sondern sanftes Angebot professioneller Hilfe]]. Und wenn du merkst, dass es dich selbst überfordert, sag klar statt abzutauchen: [[Entweder schaffst du das jetzt allein oder ich breche den Kontakt ab|*Du bist mir sehr wichtig und ich bleibe gern als Freundin an deiner Seite — aber ich kann keine Therapie ersetzen, deshalb lass uns gemeinsam professionelle Hilfe dazuholen.|Ich bin ab jetzt 24 Stunden am Tag deine persönliche Therapeutin|Ich will davon nichts mehr hören|note:Liebevolle, klare Helfer-Grenze schützt beide Seiten]].',
              hints: ['Suche jeweils nach Validierung ohne Vergleich, Ermutigung zu Profis ohne Laien-Diagnose und einer warmen, klaren Grenze.'],
              explain: 'Schon kleine Wortwechsel verwandeln ungewollten Druck in spürbare, sichere Unterstützung.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Aussage zu: **Hilfreiche Erste Hilfe**, **Kontraproduktive Floskel / Fehler** oder **Akute Notfall-Indikation (sofort 112/144 & nicht allein lassen)**.',
              groups: ['Hilfreiche Erste Hilfe', 'Kontraproduktiver Fehler', 'Akute Notfall-Indikation'],
              items: [
                { text: 'Ruhig unter vier Augen eine wertfreie Beobachtung teilen und ohne Unterbrechen zuhören', group: 0 },
                { text: 'Eine Person äußert konkrete Absichten und einen Plan, sich heute das Leben zu nehmen', group: 2 },
                { text: 'Sagen: „Reiß dich einfach zusammen — mir ging es auch mal schlecht und ich habe nicht gejammert!“', group: 1 },
                { text: 'Anbieten, gemeinsam bei der 116 117, der Hausarztpraxis oder der TelefonSeelsorge (DE 0800 111 0 111 / AT 142 / CH 143) anzurufen', group: 0 },
                { text: 'Bei konkreter Suizidgefahr versprechen: „Ich schwöre, ich sage niemandem ein Wort davon!“', group: 1 },
                { text: 'Unmittelbare Selbst- oder Fremdgefährdung in einer schweren akuten Krise', group: 2 },
              ],
              hints: ['Konkrete akute Gefahr = Notfall (112/144); Druck/Geheimhaltung bei Lebensgefahr = Fehler; Zuhören & Brücke zu Profis = Erste Hilfe.'],
              explain: 'Zu wissen, wann ruhiges Zuhören reicht und wann sofortige Notfallhilfe nötig ist, gibt enorme Handlungssicherheit.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              prompt: 'Finde den gravierenden Irrtum in diesem Leitfaden zur psychischen Ersten Hilfe.',
              steps: [
                'Anhaltender Rückzug, Schlafverlust und tiefe Hoffnungslosigkeit über Wochen sind wichtige Warnsignale.',
                'In einem ruhigen Gespräch helfen wertfreie Ich-Beobachtungen und urteilsfreies Zuhören.',
                'Wenn man befürchtet, dass jemand Suizidgedanken hat, darf man das Thema niemals offen ansprechen, weil die Frage die Person erst auf die Idee bringt.',
                'Im DACH-Raum stehen rund um die Uhr kostenlose, anonyme Hilfen (DE 0800 111 0 111, AT 142, CH 143) sowie im Notfall 112/144 bereit.',
              ],
              errorIndex: 2,
              fixes: [
                'Ruhiges, einfühlsames Nachfragen bei Sorge um Suizidgedanken erhöht das Risiko NICHT — im Gegenteil: Es entlastet Betroffene und ermöglicht rechtzeitige professionelle Hilfe.',
                'Rückzug über Wochen ist niemals ein Warnsignal.',
                'Die TelefonSeelsorge ist kostenpflichtig und nur montags erreichbar.',
              ],
              correctFix: 0,
              hints: ['Welcher bekannte Mythos rund um Suizidgedanken wurde durch Forschung klar widerlegt?'],
              explain: 'Das Tabu zu brechen und ruhig nachzufragen ist ein zentraler Pfeiler moderner Suizidprävention.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Erste Hilfe für die Psyche und DACH-Hilfsangebote stimmen?',
              options: [
                'In Deutschland ist die TelefonSeelsorge rund um die Uhr unter 0800 111 0 111 oder 0800 111 0 222 erreichbar; die 116 117 hilft bei Terminen für eine psychotherapeutische Sprechstunde.',
                'In Österreich erreicht man die TelefonSeelsorge unter 142 und in der Schweiz Die Dargebotene Hand unter 143 — beide rund um die Uhr und anonym.',
                'Als Ersthelfer:in darf und sollte man die eigenen Grenzen wahren und professionelle Hilfe dazuholen, statt selbst Therapie zu spielen.',
                'Ein Online-Lernkurs über Klinische Psychologie ersetzt bei anhaltender psychischer Erkrankung eine professionelle Diagnostik und Behandlung.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe die letzte Aussage sorgfältig: Kann ein Bildungskurs jemals eine echte Therapie ersetzen?'],
              explain: 'Psychoedukation stärkt Wissen und Mut — doch bei anhaltenden Beschwerden bleibt professionelle Hilfe im Gesundheitssystem unverzichtbar.',
            },
            {
              type: 'scenario',
              prompt: 'Abschluss-Finale des Kurses: Dein langjähriger Freund Lukas wirkt seit Wochen erschöpft, sagt alle Treffen ab und deutet tiefe Hoffnungslosigkeit an. Wende alle 5 Schritte psychischer Erster Hilfe souverän an!',
              start: 'f1',
              meters: [
                { id: 'vertrauen', label: 'Vertrauen & Sicherheit', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'hilfe', label: 'Weg zu Profis', init: 35, min: 0, max: 100, unit: '%' },
                { id: 'grenzen', label: 'Eigene Grenzen', init: 55, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'f1',
                  text: 'Du triffst Lukas kurz allein beim Spaziergang. Er sieht übernächtigt aus und murmelt: „Sorry, dass ich mich seit einem Monat nicht gemeldet habe. Irgendwie ist alles nur noch bleiern grau und sinnlos … ich funktioniere einfach nicht mehr.“',
                  choices: [
                    {
                      text: 'Ruhig stehen bleiben, validieren & offen zuhören: „Danke, dass du mir das ehrlich sagst, Lukas. Mir war schon aufgefallen, dass du dich zurückziehst, und ich habe mir Gedanken gemacht. Das klingt unglaublich schwer — magst du erzählen, wie es dir in den letzten Wochen ergangen ist?“',
                      next: 'f2_open',
                      score: 2,
                      feedback: 'Wunderbare Eröffnung! Ich-Beobachtung, Validierung und druckfreies Zuhören schaffen sofort Sicherheit.',
                      effects: { vertrauen: 25, hilfe: 15, grenzen: 10 },
                    },
                    {
                      text: '„Ach komm, jeder hat mal ein Tief! Geh mal wieder feiern und lach ein bisschen, dann geht das weg.“',
                      next: 'f2_closed',
                      score: 0,
                      feedback: 'Bagatellisierung lässt Lukas sich unverstanden und noch einsamer fühlen.',
                      effects: { vertrauen: -25, hilfe: -10, grenzen: 0 },
                    },
                  ],
                },
                {
                  id: 'f2_open',
                  text: 'Lukas blickt auf den Boden und sagt sehr leise: „Ehrlich gesagt weiß ich morgens manchmal gar nicht mehr, wofür ich überhaupt aufstehen soll.“ In dir regt sich die Sorge, ob er vielleicht Lebensmüdigkeit oder Suizidgedanken hat.',
                  choices: [
                    {
                      text: 'Ruhig, direkt und warm nachfragen: „Ich bin froh, dass du mir das anvertraust, Lukas. Wenn du sagst, du weißt nicht wofür — hast du manchmal Gedanken, dass du gar nicht mehr leben möchtest?“',
                      next: 'f3_safe',
                      score: 2,
                      feedback: 'Sehr mutig und fachlich genau richtig! Dein ruhiges Nachfragen nimmt enormen Druck — Lukas atmet aus und sagt: „Manchmal wünschte ich Ruhe, aber ich will mir nichts antun.“',
                      effects: { vertrauen: 25, hilfe: 25, grenzen: 10 },
                    },
                    {
                      text: 'Aus Angst schnell das Thema wechseln: „Lass uns lieber über Fußball reden, damit du nicht auf dumme Gedanken kommst!“',
                      next: 'f3_dodge',
                      score: 0,
                      feedback: 'Themenwechsel aus Angst verstärkt das Tabu — das ernste Warnsignal bleibt ungeklärt.',
                      effects: { vertrauen: -15, hilfe: -15, grenzen: -5 },
                    },
                  ],
                },
                {
                  id: 'f2_closed',
                  text: 'Lukas zieht den Kopf ein: „Vergiss es, dir kann man das wohl nicht erklären.“ Wie rettest du das Gespräch noch wertschätzend?',
                  choices: [
                    {
                      text: '„Stopp, Lukas — tut mir echt leid, das war total unsensibel von mir! Ich wollte deinen Schmerz nicht kleinreden. Wenn seit Wochen alles grau ist, ist das ernst. Ich höre dir jetzt wirklich zu, ohne blöde Tipps.“',
                      next: 'f3_safe',
                      score: 2,
                      feedback: 'Ehrliche Entschuldigung öffnet die Tür wieder — Lukas fasst erneut Vertrauen.',
                      effects: { vertrauen: 25, hilfe: 15, grenzen: 10 },
                    },
                    {
                      text: '„Na dann zieh dich halt weiter in deine Höhle zurück.“',
                      next: 'end_retry',
                      score: 0,
                      feedback: 'Vorwürfe verschärfen den Rückzug massiv.',
                      effects: { vertrauen: -20, hilfe: -15, grenzen: -10 },
                    },
                  ],
                },
                {
                  id: 'f3_safe',
                  text: 'Lukas meint erleichtert, aber erschöpft: „Es tut gut, das mal auszusprechen. Kann ich dich ab jetzt einfach jeden Abend um 23 Uhr anrufen, wenn das Grübeln losgeht? Eine Therapie traue ich mir allein noch nicht zu.“',
                  choices: [
                    {
                      text: 'Brücke zu Profis + liebevolle eigene Grenze: „Ich bin sehr gern als Freund für dich da, Lukas — und genau weil du mir wichtig bist, kann und möchte ich keine Therapie ersetzen, und spät nachts brauche ich selbst Schlaf. Lass uns morgen gemeinsam bei deiner Hausärztin oder der 116 117 anrufen — und für späte Abende speichern wir dir auch die kostenlose 24/7-TelefonSeelsorge (DE 0800 111 0 111 / AT 142 / CH 143) ein!“',
                      next: 'end_grand',
                      score: 2,
                      feedback: '10/10 psychische Erste Hilfe! Maximale Wärme, konkreter nächster Schritt zu Profis, DACH-Krisennummern UND gesunde eigene Grenze.',
                      effects: { vertrauen: 20, hilfe: 35, grenzen: 25 },
                    },
                    {
                      text: '„Klar, ruf mich ruhig jede Nacht um 2 Uhr an — wir brauchen keine Ärzte oder Therapeuten, ich kriege dich schon allein wieder hin!“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Überfordert dich selbst massiv und verhindert professionelle Hilfe, die Lukas eigentlich braucht!',
                      effects: { vertrauen: 5, hilfe: -20, grenzen: -35 },
                    },
                  ],
                },
                {
                  id: 'f3_dodge',
                  text: 'Auf dem Rückweg bleibt es bedrückend still. Du spürst, dass Lukas wirklich Hilfe braucht. Wie wendest du das Gespräch am Ende doch noch gut?',
                  choices: [
                    {
                      text: '„Lukas, vorhin habe ich aus Unsicherheit das Thema gewechselt — das war nicht fair. Ich nehme ernst, wie schwer es dir gerade geht. Wenn du magst, suchen wir morgen gemeinsam eine ärztliche oder psychotherapeutische Sprechstunde (z. B. 116 117) raus, und für akute Abende gibt es rund um die Uhr die 0800 111 0 111 (AT 142 / CH 143).“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Starke, ehrliche Korrektur! Du übernimmst Verantwortung, zeigst Präsenz und öffnest den Weg zu professioneller Hilfe.',
                      effects: { vertrauen: 20, hilfe: 30, grenzen: 15 },
                    },
                    {
                      text: 'Gar nichts mehr sagen und hoffen, dass es von selbst verschwindet.',
                      next: 'end_retry',
                      score: 0,
                      feedback: 'Wegschauen lässt Betroffene mit schweren Warnsignalen allein.',
                      effects: { vertrauen: -15, hilfe: -20, grenzen: 0 },
                    },
                  ],
                },
                {
                  id: 'end_grand',
                  text: 'GROSSARTIGER KURSABSCHLUSS! Du hast alle 5 Schritte der Ersten Hilfe für die Psyche gemeistert: wahrnehmen, respektvoll ansprechen, mutig nachfragen, zu DACH-Profis begleiten und deine eigenen Grenzen gesund schützen!',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wertvoller Durchlauf! Du hast gespürt, wie wichtig sowohl ehrliches Nachfragen als auch der Schutz deiner eigenen Helfer-Grenzen sind.',
                  choices: [],
                },
                {
                  id: 'end_retry',
                  text: 'Bagatellisieren oder Wegschauen blockieren Hilfe — starte das Finale gern noch einmal und begleite Lukas mit Empathie, Klarheit und DACH-Hilfsangeboten!',
                  choices: [],
                },
              ],
              hints: ['1) Ich-Beobachtung & Validierung, 2) ruhig direkt nachfragen bei Sorge, 3) gemeinsam Brücke zu Profis/DACH-Nummern bauen UND eigene Grenzen klar schützen!'],
              explain: 'Psychische Erste Hilfe verbindet Mitgefühl mit Klarheit: Du bist eine wertvolle Brücke — und professionelle Hilfe steht im DACH-Raum rund um die Uhr bereit.',
            },
          ],
        }),
      },
    ],
    test: makeSet('spcl-st4-test', now, {
      kind: 'general',
      topic: 'Stufentest 4: Evidenzbasierte Therapie & Erste Hilfe für die Psyche',
      intro: 'Abschluss-Check für ABC-Modell & Verhaltensexperimente, die 4 Richtlinienverfahren, Pharmakotherapie sowie Erste Hilfe für die Psyche und DACH-Hilfsangebote.',
      labs: [],
      tasks: [
        {
          type: 'order',
          prompt: 'Bringe die 5 Schritte der **Ersten Hilfe für die Psyche** in die sinnvollste Reihenfolge.',
          items: [
            'Warnsignale (Rückzug, Erschöpfung, Hoffnungslosigkeit) aufmerksam wahrnehmen',
            'Ruhig unter vier Augen mit wertfreier Ich-Beobachtung ansprechen',
            'Urteilsfrei zuhören und Gefühle validieren (ohne Floskeln oder Laien-Diagnosen)',
            'Zu professioneller Hilfe und seriösen DACH-Anlaufstellen ermutigen',
            'Eigene Grenzen als Helfer:in klar und liebevoll schützen',
          ],
          hints: ['Vom Wahrnehmen über Ansprechen und Zuhören zur Brücke zu Profis bis zum Selbstschutz.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Beschreibung dem passenden Therapieverfahren oder der passenden Berufsgruppe zu.',
          groups: ['KVT', 'Systemische Therapie', 'Psychiater:in (Fachärzt:in)', 'Ungeschützter Coach'],
          items: [
            { text: 'Arbeitet strukturiert mit ABC-Modell, kognitiver Umstrukturierung, Exposition und Verhaltensexperimenten', group: 0 },
            { text: 'Darf körperliche Diagnostik durchführen, Psychopharmaka verordnen und arbeitsunfähig schreiben', group: 2 },
            { text: 'Betrachtet Symptome im Beziehungs- und Familiensystem und nutzt Perspektivwechsel sowie Ressourcen', group: 1 },
            { text: 'Kein gesetzlich geschützter Heilberuf — darf keine psychischen Erkrankungen behandeln', group: 3 },
          ],
          hints: ['ABC/Exposition = KVT; Beziehungen/System = Systemisch; Medikamente/Arzt = Psychiater:in; kein Heilberuf = Coach.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den fachlichen Fehler in diesen Aussagen über Therapie und Erste Hilfe.',
          steps: [
            'Im ABC-Modell bestimmt nicht nur das Ereignis A, sondern wesentlich unsere Bewertung B das resultierende Gefühl und Verhalten C.',
            'Moderne Antidepressiva (z. B. SSRI) machen nicht süchtig und brauchen meist 2–4 Wochen bis zum Wirkeintritt.',
            'In der kognitiven Umstrukturierung zwingt man sich zu toxischer Positivität („Alles ist perfekt!“), und bei Suizidgedanken darf man niemals offen nachfragen.',
            'Im akuten Notfall mit unmittelbarer Lebensgefahr wählt man 112 (AT/CH auch 144) und lässt die Person nicht allein.',
          ],
          errorIndex: 2,
          fixes: [
            'Gleich doppelt falsch: KVT setzt auf realistische Faktenprüfung statt toxischer Positivität — und bei Sorge um Suizidgedanken entlastet ruhiges, direktes Nachfragen statt das Risiko zu erhöhen!',
            'Antidepressiva wirken immer innerhalb von 30 Minuten.',
            'Im akuten Notfall sollte man niemals den Notruf wählen.',
          ],
          correctFix: 0,
          hints: ['Prüfe Schritt 3 sowohl auf toxische Positivität als auch auf den Mythos zum Nachfragen bei Suizidgedanken.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei Schlüsselbegriffe aus Stufe 4.',
          text: 'Im ABC-Modell steht B für die innere {{1}}; die vertrauensvolle Arbeitsbeziehung in der Psychotherapie nennt man therapeutische {{2}}; in Deutschland vermittelt die Servicenummer {{3}} Termine für eine psychotherapeutische Erstsprechstunde.',
          gaps: [['Bewertung', 'Belief', 'Gedanken', 'Deutung'], ['Allianz', 'Beziehung'], ['116 117', '116117']],
          distractors: ['143', 'Anhedonie'],
          hints: ['1: Gedanke/Deutung; 2: verfahrensübergreifender Hauptwirkfaktor; 3: sechsstellige Nummer des Patientenservice in DE.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Psychotherapie, Pharmakotherapie und DACH-Hilfsangeboten sind korrekt?',
          options: [
            'TelefonSeelsorge DE (0800 111 0 111 / 222), TelefonSeelsorge AT (142) und Die Dargebotene Hand CH (143) sind rund um die Uhr kostenlos und anonym erreichbar.',
            'Probatorische Sitzungen dienen ausdrücklich dazu, Verfahren und menschliche Passung (therapeutische Allianz) in Ruhe zu prüfen.',
            'Verhaltensexperimente überprüfen belastende Vorhersagen konkret im Alltag, damit das emotionale Gedächtnis neue Erfahrungen speichert.',
            'Als gute Freundin muss man rund um die Uhr als Therapeutin einspringen und bei akuter Lebensgefahr strikte Geheimhaltung wahren.',
          ],
          correct: [0, 1, 2],
          hints: ['Drei Aussagen sind evidenzbasierte Praxis; prüfe die letzte auf Helfer-Grenzen und Lebensschutz.'],
        },
      ],
    }),
    project: {
      title: 'Abschluss-Projekt: Mein persönlicher Mentale-Gesundheit- & Erste-Hilfe-Leitfaden',
      brief: 'Führe das Wissen aller vier Stufen in einem kompakten, alltagstauglichen 1-Seiten-Leitfaden für dich selbst und für Gespräche im Freundes- oder Familienkreis zusammen (rein edukativ — kein Therapie-Ersatz).',
      steps: [
        'ABC(D) + Verhaltensexperiment: Wähle eine realistische Alltagssituation (A), notiere einen typischen belastenden Gedanken (B) samt Gefühl/Verhalten (C), formuliere eine faire KVT-Neubewertung (D, ohne toxische Positivität!) und entwirf ein kleines 10-Minuten-Verhaltensexperiment.',
        'Therapie- & Qualitäts-Kompass: Fasse in 4 kurzen Stichpunkten zusammen, wie sich KVT, Tiefenpsychologie, Psychoanalyse und Systemische Therapie unterscheiden — plus 2 Kriterien, woran man seriöse Behandler:innen erkennt.',
        'Gesprächs-Leitfaden (Erste Hilfe): Formuliere je einen eigenen, authentischen Satz für (a) respektvolles Ansprechen per Ich-Beobachtung, (b) Validierung ohne Tipps, (c) Ermutigung zu professioneller Hilfe und (d) liebevolle eigene Helfer-Grenze.',
        'DACH-Notfall- & Hilfekarte: Notiere kompakt die wichtigsten Nummern für deine Region (DE/AT/CH: Krisentelefon, Sprechstunde/Beratung und Notfall 112/144) samt klarem Hinweis, wann sofortige Notfallhilfe nötig ist.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Sauberes ABC(D)-Beispiel ohne toxische Positivität + konkretes Verhaltensexperiment', points: 3 },
        { criterion: 'Korrekter Kurzvergleich der 4 Richtlinienverfahren & Seriösitäts-Kriterien', points: 2 },
        { criterion: 'Vier empathische, praxisnahe Sätze für psychische Erste Hilfe inkl. eigener Grenze', points: 3 },
        { criterion: 'Korrekte DACH-Hilfs- und Notfallnummern mit klarer Abgrenzung zu professioneller Therapie', points: 2 },
      ],
      solution:
        'Mein Mentale-Gesundheit-Leitfaden (Beispiel):\n1. ABC(D) & Experiment:\n- A: Kollegin antwortet auf meine Rückfrage nur mit „Okay.“\n- B: „Sie ist genervt von mir und hält mich für inkompetent.“\n- C: Anspannung, Grübeln, keine weiteren Fragen mehr stellen.\n- D (realistisch): „Ein kurzes ‚Okay‘ bedeutet meist einfach Zeitmangel — ich habe keinen Beleg für Ärger.“\n- Experiment: Am nächsten Tag kurz persönlich nachfragen, ob die Übergabe gepasst hat, und die echte Reaktion beobachten.\n2. Therapie-Kompass:\n- KVT: Gegenwart, Gedanken/Verhalten, Exposition & Übungen.\n- TP: Aktuelle innere Konflikte & biografische Beziehungsmuster im Sitzen.\n- Psychoanalyse: Langfristige, hochfrequente Arbeit an tiefen unbewussten Konflikten.\n- Systemisch: Symptome im Beziehungssystem, Ressourcen & Perspektivwechsel.\n- Seriösitäts-Check: Staatliche Approbation / Facharzttitel (keine ungeschützten 100-%-Heilungsversprechen), transparente Probatorik.\n3. Erste-Hilfe-Sätze:\n- Ansprechen: „Mir fällt auf, dass du in letzter Zeit sehr erschöpft wirkst — wie geht es dir wirklich?“\n- Validieren: „Danke für dein Vertrauen, das klingt wirklich schwer.“\n- Profis: „Wollen wir morgen zusammen bei deiner Hausärztin oder einer Sprechstunde anrufen?“\n- Grenze: „Ich bin gern als Freund für dich da, kann aber keine Therapie ersetzen — lass uns Fachhilfe dazuholen.“\n4. DACH-Hilfekarte (Psychoedukation ersetzt keine Therapie!):\n- DE: TelefonSeelsorge 0800 111 0 111 / 222 · Sprechstunde 116 117 · Jugend 116 111 · Notfall 112.\n- AT: TelefonSeelsorge 142 · Rat auf Draht 147 · Notfall 144 / 112.\n- CH: Die Dargebotene Hand 143 · Pro Juventute 147 · Notfall 144 / 112.\n- Bei akuter Selbst- oder Fremdgefährdung: Sofort 112/144 rufen und Person nicht allein lassen.',
    },
  };

  return {
    id: 'starter-psych-clinical',
    starterVersion: STARTER_VERSION,
    topic: 'Klinische Psychologie & Mentale Gesundheit',
    title: 'Klinische Psychologie & Mentale Gesundheit',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 3,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      {
        title: 'Psychologie, Kommunikation & Kritisches Denken',
        why: 'System 1 & 2, kognitive Verzerrungen, GFK und Stressregulation im Alltag vertiefen',
      },
      {
        title: 'Lernpsychologie & Merktechnik',
        why: 'Fokus, Schlaf-Konsolidierung, Active Recall und nachhaltige Lernroutinen trainieren',
        mini: true,
      },
      {
        title: 'Statistik & Wahrscheinlichkeit',
        why: 'Basisraten, Sensitivität/Spezifität und klinische Studien kritisch lesen lernen',
      },
    ],
    plan: {
      approach:
        'In 4 Stufen (12 Lektionen) vermittelt dieser rein edukative Kurs fundiertes, entstigmatisierendes Wissen der Klinischen Psychologie (nach ICD-11 und evidenzbasierten Leitlinien — ausdrücklich kein Ersatz für ärztliche oder psychotherapeutische Diagnostik/Behandlung): vom Kontinuum- und biopsychosozialen Modell über Vulnerabilität, Diagnostik, Angst, Phobien, Exposition und Zwang (OCD/ERP) bis zu Depression, Burnout, HPA-Achse, Trauma/PTBS, Schlaf, KVT, Psychotherapie-Verfahren und Erster Hilfe für die Psyche im DACH-Raum.',
      duration: 'ca. 3,5–4,5 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
