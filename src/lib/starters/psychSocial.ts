import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeSet } from './common';

export function buildPsychSocialSkill(now: number): Skill {
  // =========================================================================
  // STUFE 1: Kommunikation & Missverständnisse entschlüsseln
  // =========================================================================
  const s1: Stage = {
    id: 'spso-st1',
    name: 'Stufe 1: Kommunikation & Missverständnisse entschlüsseln',
    goal: 'Nachrichten auf allen vier Ebenen dekodieren, Vorwürfe in Gewaltfreie Kommunikation übersetzen sowie aktiv zuhören und klares SBI-Feedback geben.',
    sheet: `# Sozialpsychologie & Kommunikation – Stufe 1 Spickzettel

- **4-Ohren-Modell (Friedemann Schulz von Thun):** Jede Äußerung enthält **4 Seiten** (4 Schnäbel beim Sender, 4 Ohren beim Empfänger):
  - **Sachebene (Blau):** Daten, Fakten, überprüfbare Informationen (*„Worüber informiere ich?“*).
  - **Selbstkundgabe (Grün):** Gefühle, Werte, Bedürfnisse des Senders (*„Was gebe ich von mir preis?“*).
  - **Beziehungsebene (Gelb):** Haltung zum Gegenüber, Tonfall, Mimik (*„Wie stehe ich zu dir?“*) — häufigste Streitquelle!
  - **Appellseite (Rot):** Wunsch, Bitte oder Handlungsaufforderung (*„Wozu möchte ich dich bewegen?“*).
  - **Deeskalations-Trick:** Vom überempfindlichen **Beziehungsohr** bewusst aufs **Selbstkundgabe-Ohr** umschalten („Was braucht mein Gegenüber gerade?“) und per **Metakommunikation** klären.
- **Gewaltfreie Kommunikation (GFK nach Marshall Rosenberg):** 4 Schritte von der „Wolfssprache“ (Urteil) zur „Giraffensprache“ (Verbindung):
  1. **Beobachtung** ohne Bewertung (kameratauglich, ohne „immer“/„nie“).
  2. **Gefühl** (echter eigener Zustand statt **Pseudogefühl** wie „ausgenutzt“ oder „ignoriert“).
  3. **Bedürfnis** (universeller Wert wie Verlässlichkeit, Respekt, Ruhe — nie eine bestimmte Person).
  4. **Bitte** (konkret, positiv formuliert, zeitnah machbar — keine versteckte Forderung/Drohung).
- **Aktives Zuhören (Carl Rogers):** Paraphrasieren (Inhalt in eigenen Worten), Gefühle spiegeln, offene W-Fragen — statt sofort Ratschläge, Übertrumpfen oder Kleinreden.
- **Körpersprache & Mehrabian-Mythos:** Die berühmte **7-38-55-Regel** (7 % Worte, 38 % Stimme, 55 % Mimik) gilt **nur**, wenn Worte und Gefühlsausdruck sich widersprechen — nicht für Sachvorträge! Entscheidend ist **Kongruenz** (Stimmigkeit von Inhalt, Ton und Haltung).
- **Konstruktives Feedback (SBI-Modell + Ich-Botschaften):** **S**ituation (wann/wo konkret) → **B**ehavior (beobachtbares Verhalten, kein Charakter-Urteil) → **I**mpact (Wirkung auf mich/das Ziel) + gemeinsame Frage nach vorn — statt künstlichem „Sandwich-Lob“.`,
    lessons: [
      {
        id: 'spso-l1',
        title: 'Das 4-Ohren-Modell (Schulz von Thun): Sache, Selbstkundgabe, Beziehung & Appell',
        goal: 'Jede Äußerung auf allen vier Kanälen entschlüsseln, typische Beziehungs-Fallen erkennen und per Ohren-Wechsel entspannt reagieren.',
        set: makeSet('spso-l1-set', now, {
          kind: 'general',
          topic: '4-Ohren-Modell nach Friedemann Schulz von Thun',
          intro: 'Ein einziger Satz von fünf Wörtern kann im Auto binnen Sekunden einen handfesten Streit auslösen — warum? Weil wir niemals nur auf einem Kanal senden und hören.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Code-Knacker im Alltag',
            role: 'Kommunikations-Analyst:in',
            setting: 'Im Auto, im Büro und im Projekt-Chat prallen unausgesprochene Erwartungen auf gereizte Ohren.',
            goal: 'Trenne Sache, Selbstkundgabe, Beziehung und Appell messerscharf und verwandle gereizte Spitzen in klare Gespräche.',
          },
          hook: {
            title: 'Erst spontan tippen: Warum kracht es wegen einer Ampel?',
            text: 'Ein Paar sitzt im Auto. Sie sitzt am Steuer, er auf dem Beifahrersitz. Die Ampel springt um und er sagt kurz: **„Du, da vorne ist grün.“** Sie reagiert sofort genervt: **„Fährst du oder fahre ich?!“** — Was ist hier eigentlich passiert?',
            analogy: 'Wie zwei Funkgeräte, die auf unterschiedlichen Frequenzen senden und empfangen: Ein kurzer Hinweis kommt als Bevormundung an.',
            check: {
              type: 'choice',
              q: 'Auf welchem „Ohr“ hat die Fahrerin den Satz „Da vorne ist grün“ vor allem empfangen?',
              options: [
                'Auf dem Sachohr (reine Information über die Ampelfarbe)',
                'Auf dem Beziehungs- und Appellohr („Du traust mir das Fahren nicht zu und kommandierst mich herum!“)',
                'Auf dem Selbstkundgabe-Ohr („Er hat es heute besonders eilig“)',
              ],
              correct: 1,
              why: 'Die Fahrerin hört eine Abwertung ihrer Fahrkompetenz (Beziehung) plus ein Kommando (Appell) — schon eskaliert eine simple Sach-Info!',
            },
          },
          glossary: [
            { term: 'Sachebene', def: 'Die blaue Seite der Nachricht: überprüfbare Daten, Fakten und Sachverhalte.', example: '„Die Ampel zeigt grünes Licht.“' },
            { term: 'Selbstkundgabe', def: 'Die grüne Seite: was der Sender bewusst oder unbewusst über Gefühle, Werte und Bedürfnisse verrät.', example: '„Ich habe es eilig und bin unruhig.“' },
            { term: 'Beziehungsebene', def: 'Die gelbe Seite: wie der Sender zum Empfänger steht — oft über Tonfall, Mimik und Wortwahl transportiert.', example: '„Ich halte dich für unaufmerksam.“' },
            { term: 'Appellseite', def: 'Die rote Seite: wozu der Sender das Gegenüber veranlassen möchte (Wunsch, Bitte, Befehl).', example: '„Gib jetzt bitte Gas!“' },
            { term: 'Metakommunikation', def: 'Über die Art der Kommunikation selbst sprechen, statt im Streit-Inhalt stecken zu bleiben.', example: '„Ich merke, wir reden gerade gereizt aneinander vorbei — kurz Stopp?“' },
          ],
          bites: [
            {
              title: 'Vier Schnäbel, vier Ohren: Das Kommunikationsquadrat',
              text: 'Der Hamburger Psychologe **Friedemann Schulz von Thun** (1981) zeigte: Jede menschliche Äußerung ist gleichzeitig ein vierfaches Signal — **Sachebene** (Blau: Fakten), **Selbstkundgabe** (Grün: Ich-Zustand), **Beziehungsebene** (Gelb: Haltung zum Gegenüber) und **Appellseite** (Rot: gewünschte Handlung). Der Sender spricht also mit „vier Schnäbeln“, und der Empfänger entscheidet — meist blitzschnell und unbewusst — mit welchem seiner „vier Ohren“ er zuhört.',
              analogy: 'Wie ein Musikstück mit vier Spuren (Melodie, Bass, Rhythmus, Gesang): Wenn du nur auf eine Spur fokussierst, hörst du einen völlig anderen Song.',
              takeaway: 'Nicht die gesendete Absicht bestimmt die Wirkung einer Nachricht, sondern das Ohr, auf dem sie beim Gegenüber landet.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Im Seminarraum sagt ein Kommilitone: „Hier drin ist es ganz schön stickig.“ Welche Interpretation gehört zur **Selbstkundgabe (Grün)**?',
                options: [
                  'Der CO2-Gehalt im Raum ist erhöht.',
                  'Mir fällt das Konzentrieren gerade schwer und ich brauche frische Luft.',
                  'Mach sofort das Fenster auf!',
                ],
                correct: 1,
                why: 'Selbstkundgabe beschreibt immer den inneren Zustand oder das Bedürfnis der sprechenden Person.',
              },
            },
            {
              title: 'Die Streit-Falle: Überempfindliches Beziehungsohr & implizite Appelle',
              text: 'Warum eskalieren harmlose Sätze so schnell? Viele Menschen haben ein besonders großes **Beziehungsohr**: Sie filtern jede Rückmeldung nach der Frage *„Mag er mich? Kritisiert sie mich?“*. Kommt dazu ein **verdeckter Appell** (z. B. „Der Müll ist voll“ statt „Bringst du bitte den Müll raus?“), fühlt sich das Gegenüber manipuliert oder belehrt — und schießt auf der Beziehungsebene zurück.',
              contrast: {
                myth: '„Wenn ich meine Kritik nur diplomatisch genug andeute, vermeide ich Konflikte.“',
                reality: 'Indirekte Spitzen („Interessant, wie locker du Fristen nimmst“) lassen enorm viel Raum fürs gereizte Beziehungsohr — klare, freundliche Appelle verhindern Streit viel zuverlässiger.',
                why: 'Offene Kommunikation nimmt dem Gegenüber das Rätselraten und reduziert Misstrauen.',
              },
              takeaway: 'Die meisten Alltagsstreits sind keine Sachkonflikte, sondern unbemerkte Kollisionen auf der Beziehungsebene.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Auf der Beziehungsebene spielen neben den Wörtern vor allem Tonfall, Mimik und Körpersprache eine zentrale Rolle.',
                answer: true,
                why: 'Exakt! Derselbe Satz („Super gemacht“) klingt je nach Tonfall herzlich anerkennend oder bissig sarkastisch.',
              },
            },
            {
              title: 'Souverän umschalten & live dekodieren im 4-Ohren-Labor',
              text: 'Dein mächtigster Hebel gegen Missverständnisse ist der bewusste **Ohren-Wechsel**: Wenn dich ein Satz triggert, prüfe zuerst kurz auf dem **Selbstkundgabe-Ohr** (*„Unter welchem Druck steht die Person gerade?“*) und kläre per **Metakommunikation** (*„Bei mir kam gerade Kritik an — wolltest du nur sicherstellen, dass wir pünktlich fertig werden?“*). Trainiere das Entschlüsseln jetzt direkt im interaktiven 4-Ohren-Dekoder!',
              analogy: 'Wie ein Übersetzer-Knopf im Kopf: Statt den Angriff zurückzuschicken, übersetzt du die Spannung in ein klares Anliegen.',
              takeaway: 'Vom Beziehungs- aufs Selbstkundgabe-Ohr umschalten + kurz nachfragen entschärft Konflikte in Sekunden.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Deine Projektpartnerin sagt gereizt: „Das Protokoll ist immer noch nicht hochgeladen!“ Welche Antwort nutzt den klugen Ohren-Wechsel am besten?',
                options: [
                  '„Du bist auch nicht perfekt, lass mich in Ruhe!“',
                  '„Klingt, als wärst du wegen des Termins angespannt — ich lade es bis 17 Uhr hoch, passt das?“',
                  '„Stimmt nicht, ich hab es doch schon fast fertig getippt.“',
                ],
                correct: 1,
                why: 'Du hörst ihre Anspannung (Selbstkundgabe) und beantwortest den Appell konkret auf der Sachebene — ohne dich auf dem Beziehungsohr zu verhaken.',
              },
            },
          ],
          figures: [
            {
              caption: 'Das Kommunikationsquadrat nach Friedemann Schulz von Thun (1981): Jede Botschaft hat vier Seiten.',
              diagram: {
                type: 'concept',
                title: 'Die 4 Seiten einer Nachricht',
                center: 'Äußerung',
                branches: [
                  'Sachebene (Blau): Fakten & Daten',
                  'Selbstkundgabe (Grün): Gefühle & Ich',
                  'Beziehung (Gelb): Haltung & Tonfall',
                  'Appell (Rot): Wunsch & Handlung',
                ],
                highlight: 'Beziehung (Gelb): Haltung & Tonfall',
              },
            },
            {
              caption: 'Typische Empfangs-Verzerrung: Wenn Sender und Empfänger auf unterschiedlichen Kanälen funken.',
              diagram: {
                type: 'compare',
                title: 'Sender-Absicht vs. Empfänger-Ohr',
                columns: [
                  { title: 'Gesendeter Schwerpunkt', items: ['Sach-Info („Ampel ist grün“)', 'Selbstkundgabe („Ich bin im Zeitdruck“)', 'Kooperativer Hinweis'] },
                  { title: 'Gereiztes Empfänger-Ohr', items: ['Beziehungs-Ohr („Du hältst mich für blind!“)', 'Appell-Ohr („Du kommandierst herum!“)', 'Reflexhafte Gegenwehr'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Bei einer WG-Besprechung sagt dein Mitbewohner mit knapper Stimme: „In der Küche stapelt sich schon wieder das Geschirr.“ Zerlege den Satz in alle 4 Seiten und formuliere eine deeskalierende Antwort.',
            steps: [
              'Sachebene (Blau): Auf der Arbeitsfläche steht benutztes Geschirr.',
              'Selbstkundgabe (Grün): Ich fühle mich in einer unordentlichen Küche unwohl und bin gerade genervt.',
              'Beziehungsebene (Gelb): Riskant! Mein Beziehungsohr könnte hören: „Du bist faul und respektlos!“',
              'Appellseite (Rot): Räum bitte dein Geschirr zeitnah weg (oder lass uns klare Regeln finden).',
              'Deeskalierende Antwort: „Stimmt, das war von meinem schnellen Mittagessen — ich mach es gleich nach meinem Call weg. Wollen wir kurz klären, bis wann wir abends klar Schiff machen?“',
            ],
            answer: 'Durch das bewusste Trennen der vier Seiten reagierst du sachlich auf das Anliegen statt beleidigt auf den Unterton.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum wäre „Du hast letzte Woche auch deine Pfanne stehen lassen!“ eine schlechte Antwort?',
              options: [
                'Weil sie den Konflikt vollständig auf die Beziehungsebene zieht und das Sachproblem ungelöst lässt',
                'Weil man in einer WG grundsätzlich nie über die Vergangenheit sprechen darf',
              ],
              correct: 0,
              explain: 'Gegenangriffe bestätigen nur den Konflikt auf der Beziehungsebene — das Geschirr steht danach immer noch da.',
            },
          },
          labs: [
            {
              type: 'psychLab',
              preset: '4ears',
              experiment: '4-Ohren-Modell (Schulz von Thun)',
              ask: 'Dekodiere mindestens zwei Alltags-Szenarien („Hier zieht es!“, „Du bist schon wieder zu spät!“ oder „Die Folien sehen noch dünn aus“) auf allen vier Kanälen und wähle die konstruktivste Antwort!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ein Kollege schaut auf deinen Bericht und sagt: „Das Dokument hat ja stolze 18 Seiten.“ Ordne jede mögliche Deutung dem richtigen Ohr zu!',
              groups: ['Sachebene (Blau)', 'Selbstkundgabe (Grün)', 'Beziehungsebene (Gelb)', 'Appellseite (Rot)'],
              items: [
                { text: 'Der Bericht umfasst insgesamt 18 beschriebene Seiten.', group: 0 },
                { text: 'Mir fehlt heute die Zeit und Energie, so viel Text durchzuarbeiten.', group: 1 },
                { text: 'Du kannst dich wohl nicht kurzfassen und raubst mir meine Zeit.', group: 2 },
                { text: 'Erstelle bitte eine einseitige Management-Zusammenfassung!', group: 3 },
              ],
              hints: ['Reine Zahl = Sache; eigener Zeitdruck = Selbstkundgabe; Vorwurf = Beziehung; konkrete Bitte = Appell.'],
              explain: 'Derselbe harmlose Satz enthält vier völlig verschiedene Botschaften — je nachdem, welches Ohr aktiv ist.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              sourceTitle: 'Nachricht vor einem wichtigen Kundentermin',
              prompt: 'Seziere diese Nachricht nach dem 4-Ohren-Modell! Markiere **Sachebene**, **Selbstkundgabe**, **Beziehungsebene** und **Appellseite**.',
              tags: [
                { id: 'sache', label: 'Sachebene', color: '#2563eb' },
                { id: 'selbst', label: 'Selbstkundgabe', color: '#059669' },
                { id: 'beziehung', label: 'Beziehungsebene', color: '#d97706' },
                { id: 'appell', label: 'Appellseite', color: '#e11d48' },
              ],
              markup:
                'Hallo Jonas, [[der Kundentermin wurde auf morgen 10 Uhr vorverlegt|sache|Überprüfbare Termin-Tatsache]]. [[Ich bin gerade ziemlich angespannt, weil unsere Zahlen noch nicht gegengeprüft sind|selbst|Ehrlicher Einblick in den eigenen inneren Zustand]]. [[Auf deine Sorgfalt bei den Budgets konnte ich mich bisher immer verlassen|beziehung|Wertschätzende Haltung zum Gegenüber]] — [[kannst du die Kalkulation bitte heute bis 18 Uhr final prüfen?|appell|Klarer, konkreter Handlungswunsch]]',
              hints: ['Terminänderung = Sache; Anspannung = Selbstkundgabe; Wertschätzung = Beziehung; Bitte um Prüfung = Appell.'],
              explain: 'Transparente Nachrichten mit klarer Selbstkundgabe und direktem Appell lassen dem Beziehungsohr keinen Raum für Fehlalarme.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den Kommunikationsfehler, der ein harmloses Familien-Abendessen kippen lässt.',
              steps: [
                'Vater probiert die neue Gemüsesuppe und fragt neugierig: „Was ist denn das Grüne da in der Suppe?“',
                'Sohn hat den ganzen Nachmittag gekocht und hört sofort auf dem Beziehungsohr: „Ihm schmeckt es nicht, er mäkelt schon wieder herum!“',
                'Sohn kontert verletzt: „Wenn es dir nicht passt, kannst du ja nächstes Mal selbst kochen!“',
                'Der Vater wollte tatsächlich nur wissen, ob es Bärlauch oder Basilikum ist, weil es ihm super geschmeckt hat.',
              ],
              errorIndex: 1,
              fixes: [
                'Der Sohn hat eine offene Sachfrage ungeprüft durch sein überempfindliches Beziehungsohr als Abwertung interpretiert — ein kurzes Nachfragen („Bärlauch — schmeckt es dir?“) hätte den Streit verhindert.',
                'Man darf beim Essen grundsätzlich keine Fragen zu Zutaten stellen.',
                'Der Vater hätte zuerst eine schriftliche Bewertung abgeben müssen.',
              ],
              correctFix: 0,
              hints: ['An welchem Schritt entsteht die Fehlinterpretation der eigentlich neugierigen Frage?'],
              explain: 'Das berühmte „Grüne in der Soße“-Beispiel von Schulz von Thun zeigt: Ein kurzes Nachfragen schützt vor Phantom-Beleidigungen.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die zwei zentralen Fachbegriffe des 4-Ohren-Modells.',
              text: 'Während die {{1}} offenbart, wie es dem Sender innerlich geht, hilft {{2}} dabei, ein verfahrenes Gespräch anzuhalten und über die Art des Miteinanders zu sprechen.',
              gaps: [['Selbstkundgabe'], ['Metakommunikation']],
              distractors: ['Sachebene', 'Konformität'],
              hints: ['Grüne Seite = Selbstkundgabe; „Kommunikation über Kommunikation“ beginnt mit Meta-.'],
              explain: 'Selbstkundgabe-Ohr und Metakommunikation sind die beiden stärksten Werkzeuge gegen eskalierende Missverständnisse.',
            },
            {
              type: 'scenario',
              prompt: 'Praxis-Einsatz: Kurz vor der Projekt-Abgabe knistert es im Team-Chat. Steuere alle vier Ohren klug!',
              start: 'm1',
              meters: [
                { id: 'vertrauen', label: 'Team-Vertrauen', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'klarheit', label: 'Sach-Klarheit', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'm1',
                  text: 'Deine Kollegin Lea schreibt im Projekt-Chat: „Interessant, dass Kapitel 3 immer noch leer ist — morgen früh ist Abgabe.“ Du hast Kapitel 3 bereits lokal auf deinem Laptop fast fertig.',
                  choices: [
                    {
                      text: 'Ich höre ihre Nervosität (Selbstkundgabe) und antworte sachlich + klar: „Ich merke, der Termin drückt — ich hab Kapitel 3 lokal fast fertig und lade es um 19:30 Uhr hoch. Passt das für dein Gegenlesen?“',
                      next: 'm2_calm',
                      score: 2,
                      feedback: 'Volltreffer! Du nimmst die Spannung raus, statt auf den spitzen Tonfall anzuspringen.',
                      effects: { vertrauen: 25, klarheit: 30 },
                    },
                    {
                      text: 'Ich reagiere direkt auf dem Beziehungsohr: „Kein Grund, hier passiv-aggressiv zu werden — ich mache meine Arbeit schon!“',
                      next: 'm2_tense',
                      score: 0,
                      feedback: 'Eskalation auf der Beziehungsebene! Jetzt verteidigt ihr eure Egos, während Lea immer noch nicht weiß, wann der Text kommt.',
                      effects: { vertrauen: -25, klarheit: -15 },
                    },
                  ],
                },
                {
                  id: 'm2_calm',
                  text: 'Lea schreibt erleichtert zurück: „Oh super, danke! Sorry für den schroffen Ton, ich hatte Panik.“ Danach merkst du beim Gegenlesen, dass in Leas Teil zwei Quellen fehlen. Wie sendest du deinen Appell sauber?',
                  choices: [
                    {
                      text: 'Klar auf Sach- und Appellebene mit Wertschätzung: „Dein Teil liest sich richtig rund! Bei Absatz 2 fehlen noch zwei Quellenlinks — ergänzt du sie kurz bis 21 Uhr oder soll ich suchen helfen?“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Perfekte vierseitige Klarheit: warm auf Beziehungsebene, präzise auf Sach- und Appellebene.',
                      effects: { vertrauen: 25, klarheit: 20 },
                    },
                    {
                      text: 'Mit verstecktem Appell und Spitze: „Übrigens spannend, dass bei dir auch noch Quellen fehlen …“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Schade — die Retourkutsche triggert sofort Leas Beziehungsohr.',
                      effects: { vertrauen: -20, klarheit: 0 },
                    },
                  ],
                },
                {
                  id: 'm2_tense',
                  text: 'Lea kontert: „Ich bin nicht passiv-aggressiv, ich will nur nicht wieder um Mitternacht deinen Teil retten!“ Wie holst du das Gespräch jetzt per Metakommunikation zurück?',
                  choices: [
                    {
                      text: '„Kurzer Stopp — ich merke, wir geraten gerade aneinander, obwohl wir beide eine starke Abgabe wollen. Mein Text ist fast fertig, um 19:30 Uhr ist er online. Einverstanden?“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Starker Reset! Metakommunikation holt euch aus der Beziehungsspirale zurück auf die gemeinsame Sache.',
                      effects: { vertrauen: 20, klarheit: 25 },
                    },
                    {
                      text: '„Dann such dir beim nächsten Mal halt ein anderes Team!“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Totalschaden auf der Beziehungsebene — das Projekt leidet massiv.',
                      effects: { vertrauen: -25, klarheit: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Meisterhaft kommuniziert! Ihr gebt entspannt, pünktlich und mit gestärktem Vertrauen ab.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gerettet! Du hast erlebt, wie stark ein einziger Wechsel vom Beziehungs- aufs Selbstkundgabe-Ohr oder eine kurze Metakommunikation wirkt.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Das Gespräch ist völlig auf der Beziehungsebene festgefahren. Starte den Durchlauf noch einmal und nutze Ohren-Wechsel & Metakommunikation!',
                  choices: [],
                },
              ],
              hints: ['Nimm gereizte Spitzen zuerst als Selbstkundgabe (Stress/Angst) wahr und formuliere Appelle offen und konkret.'],
              explain: 'Wer alle vier Seiten bewusst steuert, verhindert 80 % der unnötigen Team- und Alltagskonflikte.',
            },
          ],
        }),
      },
      {
        id: 'spso-l2',
        title: 'Gewaltfreie Kommunikation (GFK nach Rosenberg): Beobachtung, Gefühl, Bedürfnis, Bitte',
        goal: 'Bewertungen und Pseudogefühle entlarven, Vorwürfe in die 4 GFK-Schritte umschreiben und erfüllbare Bitten statt Forderungen stellen.',
        set: makeSet('spso-l2-set', now, {
          kind: 'general',
          topic: 'Gewaltfreie Kommunikation (GFK) nach Marshall Rosenberg',
          intro: 'Du willst ein Problem klären, aber nach dem ersten Satz macht dein Gegenüber komplett dicht. Die Gewaltfreie Kommunikation zeigt dir den 4-Schritt-Bauplan für Ehrlichkeit ohne Verletzung.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Die Giraffen-Werkstatt',
            role: 'Konflikt-Übersetzer:in',
            setting: 'Ob WG-Küche, Partnerschaft oder Projektgruppe: Vorwürfe („Wolfssprache“) erzeugen Reflex-Abwehr.',
            goal: 'Übersetze harte Urteile und Pseudogefühle präzise in Beobachtung, echtes Gefühl, Bedürfnis und konkrete Bitte.',
          },
          hook: {
            title: 'Welcher Satz hält das Gegenüber im Gespräch?',
            text: 'Ein Kollege hat zum zweiten Mal vergessen, die Kundennotizen im gemeinsamen Ordner abzulegen. Zwei Eröffnungen stehen zur Wahl — welche löst **weniger Abwehr** aus?',
            check: {
              type: 'choice',
              q: 'Welche Formulierung ist eine reine, wertfreie **Beobachtung** im Sinne der GFK?',
              options: [
                '„Du bist total schlampig und hältst dich nie an Team-Absprachen!“',
                '„Bei den letzten beiden Terminen am Dienstag und Donnerstag lagen die Notizen nicht im gemeinsamen Ordner.“',
                '„Ich merke, dass dir unsere gemeinsame Arbeit völlig egal ist.“',
              ],
              correct: 1,
              why: 'Eine GFK-Beobachtung beschreibt nur, was eine Videokamera hätte filmen können — ohne Etiketten („schlampig“), Verallgemeinerungen („nie“) oder Unterstellungen („egal“).',
            },
          },
          glossary: [
            { term: 'GFK', def: 'Gewaltfreie Kommunikation nach Marshall B. Rosenberg: 4-Schritt-Prozess aus Beobachtung, Gefühl, Bedürfnis und Bitte.' },
            { term: 'Beobachtung', def: 'Konkrete, überprüfbare Wahrnehmung ohne Urteil, Etikett oder „immer/nie“-Verallgemeinerung.' },
            { term: 'Pseudogefühl', def: 'Scheinbares Gefühl, das eigentlich einen Vorwurf an jemand anderen versteckt.', example: '„Ich fühle mich ignoriert / ausgenutzt / hintergangen.“' },
            { term: 'Bedürfnis', def: 'Universeller menschlicher Wert (z. B. Klarheit, Respekt, Verlässlichkeit, Ruhe) — unabhängig von einer bestimmten Person.' },
            { term: 'Bitte vs. Forderung', def: 'Eine echte Bitte ist konkret, positiv formuliert und akzeptiert ein „Nein“ ohne Bestrafung.' },
          ],
          bites: [
            {
              title: 'Wolfssprache vs. Giraffensprache: Beobachtung ohne Urteil',
              text: 'Der US-Psychologe **Marshall B. Rosenberg** unterscheidet bildhaft zwischen **Wolfssprache** (bewertend, anklagend, „du bist immer …“) und **Giraffensprache** (empathisch, klar, mit Weitblick). Der erste Schritt der **Gewaltfreien Kommunikation (GFK)** ist die **Beobachtung**: Beschreibe exakt, was gesehen oder gehört wurde — wie eine neutrale Kamera. Sobald Wörter wie *„immer“, „nie“, „faul“* oder *„rücksichtslos“* auftauchen, schaltet das Gegenüber auf Gegenangriff.',
              analogy: '„Beobachten ohne zu bewerten ist die höchste Form menschlicher Intelligenz“ (Krishnamurti, oft von Rosenberg zitiert).',
              takeaway: 'Kameratest für Schritt 1: Würde eine Videoaufnahme genau diese Fakten zeigen — ohne dein Urteil?',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Aussage besteht den **Kameratest** als reine GFK-Beobachtung?',
                options: [
                  '„Du redest im Meeting immer viel zu aggressiv.“',
                  '„In der Besprechung heute hast du dreimal lauter gesprochen, während ich noch meinen Satz beendet habe.“',
                  '„Du respektierst meine Ideen überhaupt nicht.“',
                ],
                correct: 1,
                why: '„Aggressiv“ und „nicht respektieren“ sind Deutungen; dreimaliges Lautersprechen während des Satzes ist konkret beobachtbar.',
              },
            },
            {
              title: 'Echte Gefühle vs. Pseudogefühle & universelle Bedürfnisse',
              text: 'Im zweiten Schritt benennst du dein **echtes Gefühl** (*traurig, angespannt, frustriert, erleichtert*). Achtung vor **Pseudogefühlen**! Sätze wie *„Ich fühle mich **im Stich gelassen**“* oder *„Ich habe das Gefühl, **dass du mich nicht ernst nimmst**“* sind getarnte Vorwürfe — sie klagen das Gegenüber an! Im dritten Schritt nennst du das dahinterliegende **Bedürfnis** (*Planbarkeit, Wertschätzung, Ruhe, Fairness*): Bedürfnisse sind immer allgemein menschlich und nennen **keine** bestimmte Person.',
              pitfall: '„Ich brauche, dass DU endlich pünktlich bist!“ ist KEIN Bedürfnis, sondern eine festgelegte Strategie/Forderung. Das dahinterliegende Bedürfnis lautet: „Verlässlichkeit“ oder „Planbarkeit“!',
              takeaway: 'Pseudogefühl-Test: Steckt ein heimlicher Täter im Wort („ausgenutzt“, „übergangen“)? Dann übersetze es in dein echtes Gefühl + dein Bedürfnis!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die Aussage „Ich fühle mich von dir manipuliert“ ist im Sinne der GFK ein echtes Gefühl.',
                answer: false,
                why: 'Falsch! „Manipuliert“ unterstellt dem Gegenüber eine böse Absicht und ist deshalb ein klassisches **Pseudogefühl** (echtes Gefühl wäre z. B. „unsicher“ oder „verärgert“).',
              },
            },
            {
              title: 'Die konkrete Bitte — und Live-Training im GFK-Dekoder',
              text: 'Schritt 4 schließt die Brücke zur Lösung: Eine **GFK-Bitte** ist (1) **positiv** formuliert (was du möchtest, nicht nur „hör auf zu …“), (2) **konkret & zeitnah machbar** („Schickst du mir bis 18 Uhr eine kurze Info?“) und (3) wirklich **freiwillig** (keine getarnte Drohung). Woran du den Unterschied zwischen Bitte und Forderung erkennst? An deiner Reaktion auf ein „Nein“: Bei einer Bitte suchst du gemeinsam weiter; bei einer Forderung bestrafst du oder schmollst! Übe alle 4 Schritte jetzt im interaktiven **GFK-Dekoder**.',
              analogy: '„Sei endlich ordentlicher!“ ist wie ein Navi ohne Zieladresse — „Stellst du abends deine Tassen in die Spülmaschine?“ liefert exakte Koordinaten.',
              takeaway: 'Konkret + positiv + offen fürs Gespräch = echte Bitte statt machtloser Forderung.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche Formulierung ist eine mustergültige **GFK-Bitte**?',
                options: [
                  '„Sei ab sofort einfach mal zuverlässiger!“',
                  '„Lass mich nie wieder so hängen!“',
                  '„Wärst du bereit, mir ab sofort 30 Minuten vorher kurz zu schreiben, falls du dich verspätest?“',
                ],
                correct: 2,
                why: 'Positiv, konkret, überprüfbar und lässt dem Gegenüber echten Spielraum für eine ehrliche Zusage oder Gegenvorschlag.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier aufeinander aufbauenden Schritte der Gewaltfreien Kommunikation (B-G-B-B).',
              diagram: {
                type: 'flow',
                title: 'GFK-Bauplan nach Marshall Rosenberg',
                steps: ['1. Beobachtung (neutral)', '2. Echtes Gefühl (Ich)', '3. Bedürfnis (Wert)', '4. Konkrete Bitte (positiv)'],
                highlight: '3. Bedürfnis (Wert)',
              },
            },
            {
              caption: 'Direkter Kontrast: Wie aus eskalierender Wolfssprache verbindende Giraffensprache wird.',
              diagram: {
                type: 'compare',
                title: 'Wolfssprache vs. Giraffensprache (GFK)',
                columns: [
                  { title: 'Wolfssprache (Abwehr)', items: ['„Nie räumst du auf!“ (Urteil)', '„Ich fühle mich ausgenutzt!“ (Pseudogefühl)', '„Reiß dich zusammen!“ (Forderung)'] },
                  { title: 'Giraffensprache (Verbindung)', items: ['„Heute blieben 3 Töpfe stehen.“ (Beobachtung)', '„Ich bin erschöpft …“ (Gefühl)', '„… mir ist Fairness wichtig. Räumst du sie bis 20 Uhr weg?“'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Verwandle diesen hitzigen Satz im Lernteam in eine vollständige 4-Schritt-GFK-Aussage: „Du unterbrichst mich ständig und tust so, als wären nur deine Ideen wichtig!“',
            steps: [
              'Beobachtung: „In der letzten halben Stunde hast du zweimal eingesetzt, während ich meinen Vorschlag noch nicht zu Ende erklärt hatte.“',
              'Gefühl: „Ich bin gerade frustriert und etwas angespannt …“',
              'Bedürfnis: „… weil mir gegenseitiges Ausredenlassen und gleichberechtigter Raum für alle Ideen wichtig sind.“',
              'Bitte: „Wärst du einverstanden, dass wir jeder Idee erst 2 Minuten ohne Unterbrechung geben und danach direkt diskutieren?“',
            ],
            answer: 'Klar, ehrlich, ohne Charakter-Angriff — das Gegenüber kann zustimmen, ohne das Gesicht zu verlieren.',
          },
          labs: [
            {
              type: 'psychLab',
              preset: 'gfk',
              experiment: 'Gewaltfreie Kommunikation (GFK)',
              ask: 'Übersetze den Projekt-Vorwurf im GFK-Dekoder Schritt für Schritt in Beobachtung, Gefühl, Bedürfnis und konkrete Bitte!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'annotate',
              mode: 'rewrite',
              afterBite: 1,
              sourceTitle: 'Konflikt-Nachricht im Projektteam umschreiben (GFK-Werkstatt)',
              prompt: 'Verwandle diese vorwurfsvolle Nachricht in echte **Gewaltfreie Kommunikation**! Klicke jede markierte Stelle an und wähle die sauberste GFK-Formulierung.',
              tags: [{ id: 'gfk', label: 'GFK-Übersetzung', color: '#059669' }],
              markup:
                '[[Nie hältst du dich an unsere Abmachungen!|gfk|*Deine Analyse war gestern um 18 Uhr noch nicht im Projektordner.|Du bist einfach unzuverlässig bei allen Terminen!]] [[Ich fühle mich total im Stich gelassen,|gfk|*Ich war heute Morgen ziemlich gestresst und besorgt,|Ich habe das Gefühl, dass ich dir völlig egal bin,]] [[weil du endlich mal erwachsen arbeiten solltest.|gfk|*weil mir Planbarkeit und Verlässlichkeit vor der Abgabe wichtig sind.|weil man sich auf niemanden mehr verlassen kann.]] [[Lass mich nie wieder so hängen!|gfk|*Kannst du mir künftig bis mittags kurz schreiben, falls es knapp wird?|Mach ab jetzt einfach keine Fehler mehr!]]',
              hints: ['Ersetze der Reihe nach: Urteil → Beobachtung, Pseudogefühl → echtes Gefühl, Vorwurf → Bedürfnis, Drohung → konkrete Bitte.'],
              explain: 'Jede einzelne Ersetzung nimmt den Vorwurf raus und macht genau sichtbar, was passiert ist, wie es dir geht und was konkret hilft.',
            },
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Bringe diese vier Aussagen in die exakte 4-Schritt-Reihenfolge der Gewaltfreien Kommunikation.',
              items: [
                '„Während unseres Gesprächs heute hast du viermal auf dein Smartphone geschaut und Nachrichten beantwortet.“',
                '„Ich bin dabei etwas traurig und irritiert geworden …“',
                '„… weil mir ungeteilte Aufmerksamkeit und echte Verbindung wichtig sind, wenn wir etwas Persönliches besprechen.“',
                '„Magst du das Handy für die nächsten 15 Minuten auf lautlos legen — oder sollen wir reden, wenn du fertig getippt hast?“',
              ],
              hints: ['Merke B-G-B-B: Beobachtung → Gefühl → Bedürfnis → Bitte.'],
              explain: 'Erst die gemeinsame Faktenbasis, dann dein inneres Erleben, schließlich die konkrete, respektvolle Bitte.',
            },
            {
              type: 'classify',
              prompt: 'Schärfe dein GFK-Gehör! Ordne jede Aussage der exakt passenden Kategorie zu.',
              groups: ['Echtes Gefühl', 'Pseudogefühl', 'Universelles Bedürfnis', 'Vage Forderung'],
              items: [
                { text: '„Ich bin nervös und überfordert.“', group: 0 },
                { text: '„Ich fühle mich von dir abgewertet.“', group: 1 },
                { text: '„Verlässlichkeit und Klarheit“', group: 2 },
                { text: '„Benimm dich endlich mal professionell!“', group: 3 },
                { text: '„Ich fühle mich ausgenutzt.“', group: 1 },
                { text: '„Ich bin erleichtert und neugierig.“', group: 0 },
              ],
              hints: ['Steckt eine Anklage gegen andere im Wort („abgewertet“, „ausgenutzt“)? Dann ist es ein Pseudogefühl!'],
              explain: 'Die Trennung von echten Gefühlen, Pseudogefühlen, Bedürfnissen und konkreten Bitten ist das Herzstück der GFK.',
            },
            {
              type: 'spotError',
              prompt: 'Jemand will GFK anwenden — doch in einem Schritt schleicht sich heimlich die Wolfssprache zurück. Finde den Fehler!',
              steps: [
                'Beobachtung: „Am Montag und Mittwoch hast du Musik über Lautsprecher gehört, während ich im Nebenzimmer gelernt habe.“',
                'Gefühl: „Ich bin angespannt und unkonzentriert …“',
                'Bedürfnis: „… weil ich brauche, dass du nicht so egoistisch bist und endlich Rücksicht lernst.“',
                'Bitte: „Wärst du bereit, zwischen 18 und 20 Uhr Kopfhörer zu tragen?“',
              ],
              errorIndex: 2,
              fixes: [
                'Schritt 3 enthält kein universelles Bedürfnis, sondern ein Charakter-Urteil („egoistisch“). Ein echtes Bedürfnis wäre: „weil mir Ruhe und Konzentration beim Lernen wichtig sind“.',
                'In Schritt 1 dürfen keine Wochentage genannt werden.',
                'In Schritt 4 sollte man stattdessen sagen: „Hör auf, mich zu nerven!“',
              ],
              correctFix: 0,
              hints: ['Achte darauf, ob ein Schritt eine andere Person bewertet statt einen eigenen Wert zu benennen.'],
              explain: 'Bedürfnisse sind immer personenfrei (Ruhe, Fairness, Fokus) — sobald „dass du nicht so…“ auftaucht, kippt der Satz in einen Angriff.',
            },
            {
              type: 'scenario',
              prompt: 'GFK-Praxis: Dein Lernpartner hat zum zweiten Mal sein Kapitel nicht vorbereitet — die Prüfung ist in 5 Tagen. Kläre das Gespräch ohne Bruch!',
              start: 'g1',
              meters: [
                { id: 'verbindung', label: 'Verbindung', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'loesung', label: 'Verbindliche Lösung', init: 40, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'g1',
                  text: 'Ihr trefft euch in der Bibliothek. Dein Lernpartner Tom klappt seinen leeren Ordner auf und murmelt: „Sorry, ich hab Kapitel 4 schon wieder nicht geschafft.“ In dir kocht der Frust.',
                  choices: [
                    {
                      text: 'Mit GFK starten: „Das ist jetzt das zweite Mal, dass Kapitel 4 offen ist. Ich bin gerade ziemlich angespannt, weil mir Verlässlichkeit kurz vor der Prüfung wichtig ist. Was hat dich diese Woche gebremst?“',
                      next: 'g2_open',
                      score: 2,
                      feedback: 'Stark! Klare Beobachtung, ehrliches Gefühl, Bedürfnis — plus eine empathische Frage statt Anklage.',
                      effects: { verbindung: 25, loesung: 20 },
                    },
                    {
                      text: 'Frust direkt abladen: „Typisch! Ich fühle mich total ausgenutzt — dir ist die Prüfung wohl komplett egal!“',
                      next: 'g2_block',
                      score: 0,
                      feedback: 'Pseudogefühl + Unterstellung: Tom geht sofort in Abwehr und schaltet auf stur.',
                      effects: { verbindung: -25, loesung: -15 },
                    },
                  ],
                },
                {
                  id: 'g2_open',
                  text: 'Tom atmet aus und wird ehrlich: „Mein Nebenjob hat kurzfristig Doppelschichten draufgepackt, ich hab mich gar nicht getraut es zu sagen.“ Wie schließt du jetzt mit einer konkreten GFK-Bitte ab?',
                  choices: [
                    {
                      text: '„Danke für deine Offenheit! Mir hilft Planbarkeit extrem: Schickst du mir ab sofort einen Tag vorher kurz Bescheid, wenn es eng wird — und teilen wir Kapitel 4 heute in zwei klare Hälften bis morgen 18 Uhr auf?“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Perfekte GFK-Bitte: positiv, realistisch, zeitnah und partnerschaftlich!',
                      effects: { verbindung: 25, loesung: 35 },
                    },
                    {
                      text: '„Okay, aber lass mich ab jetzt einfach nie wieder hängen, sonst lern ich allein!“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Guter Einstieg, aber am Ende wieder eine vage Drohung statt einer machbaren Vereinbarung.',
                      effects: { verbindung: -15, loesung: 5 },
                    },
                  ],
                },
                {
                  id: 'g2_block',
                  text: 'Tom wird wütend: „Mir ist es gar nicht egal, ich hab halt nicht so viel Freizeit wie du!“ Wie korrigierst du mit GFK?',
                  choices: [
                    {
                      text: 'Reset in Giraffensprache: „Stopp, mein Vorwurf war unfair. Ich hab selbst Prüfungsstress und brauche Planungssicherheit. Wie viel Zeit hast du bis morgen realistisch für Kapitel 4?“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Starke Wende! Ehrliche Selbstverantwortung holt Tom wieder ins Boot.',
                      effects: { verbindung: 25, loesung: 30 },
                    },
                    {
                      text: '„Ausreden bringen uns auch nicht durch die Klausur!“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Die Lerngruppe zerbricht im Streit — niemand profitiert.',
                      effects: { verbindung: -25, loesung: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Vorbildliche GFK-Lösung! Ihr seid ehrlich zueinander, habt einen realistischen Plan und besteht die Prüfung als Team.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gerettet! Du hast gespürt, wie schnell Beobachtung, echtes Gefühl und konkrete Bitte verhärtete Fronten aufweichen.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Die Wolfssprache hat das Gespräch gesprengt. Probier es noch einmal mit Kameratest, echtem Gefühl und konkreter Bitte!',
                  choices: [],
                },
              ],
              hints: ['Vermeide „immer/nie“ und „ausgenutzt“ — benenne erst Fakten, dann Gefühl + Bedürfnis, und schließe mit einer konkreten Bitte ab.'],
              explain: 'GFK heißt nicht, Konflikte weichzuspülen — sondern klar und mutig zu sagen, was wichtig ist, ohne andere abzuwerten.',
            },
          ],
        }),
      },
      {
        id: 'spso-l3',
        title: 'Aktiv zuhören, Körpersprache & konstruktives Feedback (SBI-Modell, Ich-Botschaften)',
        goal: 'Aktiv zuhören nach Carl Rogers anwenden, den Mehrabian-Mythos zur Körpersprache entzaubern und Feedback klar nach SBI + Ich-Botschaften geben.',
        set: makeSet('spso-l3-set', now, {
          kind: 'general',
          topic: 'Aktives Zuhören, Körpersprache & SBI-Feedback',
          intro: 'Gute Kommunikator:innen reden nicht am meisten — sie hören so zu, dass andere sich öffnen, achten auf stimmige Körpersprache und geben Feedback, das wirklich ankommt.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Das Feedback-Studio',
            role: 'Gesprächs-Coach',
            setting: 'Nach einer holprigen Präsentation steht ein heikles Vier-Augen-Gespräch an: Wie sagst du die Wahrheit, ohne zu demotivieren?',
            goal: 'Entlarve Gesprächs-Killer, trenne Körpersprache-Fakten von Pop-Mythen und meistere das SBI-Feedback.',
          },
          hook: {
            title: 'Pop-Psychologie-Check: Machen Worte wirklich nur 7 % aus?',
            text: 'In zahllosen Rhetorik-Seminaren heißt es: „Laut einer Studie zählen Worte nur 7 %, die Stimme 38 % und die Körpersprache 55 %!“ — Klingt beeindruckend. Stimmt diese pauschale Behauptung?',
            check: {
              type: 'choice',
              q: 'Was hat Albert Mehrabian (1967) in seinen Experimenten tatsächlich herausgefunden?',
              options: [
                'Bei jedem Vortrag und Fachgespräch ist der Inhalt fast egal (nur 7 %)',
                'Die 7-38-55-Formel galt nur für einzelne Wörter bei widersprüchlichen Gefühlsbotschaften (z. B. „Ich freue mich“ mit wütendem Blick)',
                'Körpersprache spielt in der Kommunikation überhaupt keine Rolle',
              ],
              correct: 1,
              why: 'Mehrabian selbst hat jahrelang vor der Fehlinterpretation gewarnt! Bei Fachinhalten zählen Worte massiv — nur wenn Tonfall/Mimik der Aussage **widersprechen**, trauen wir dem nonverbalen Signal stärker.',
            },
          },
          glossary: [
            { term: 'Aktives Zuhören', def: 'Gesprächshaltung nach Carl Rogers: volle Präsenz, Paraphrasieren, Spiegeln von Gefühlen und offene Rückfragen.' },
            { term: 'Paraphrasieren', def: 'Den Kern der Aussage des Gegenübers knapp in eigenen Worten wiederholen, um Verständnis zu sichern.' },
            { term: 'Kongruenz', def: 'Übereinstimmung von gesagten Worten, Stimmlage und Körpersprache — Grundlage für Glaubwürdigkeit.' },
            { term: 'SBI-Modell', def: 'Feedback-Struktur: Situation (wann/wo) – Behavior (konkretes Verhalten) – Impact (beobachtete Wirkung).' },
            { term: 'Ich-Botschaft', def: 'Wahrnehmung und Wirkung aus der eigenen Perspektive schildern („Mir fiel auf…“), statt Du-Vorwürfe zu senden.' },
          ],
          bites: [
            {
              title: 'Aktives Zuhören (Carl Rogers): Erst verstehen, dann beraten',
              text: 'Wenn jemand ein Problem schildert, schnappen wir oft reflexartig in den **Reparatur-Modus** (*„Mach doch einfach …“*, *„Bei mir war das noch schlimmer …“*, *„Halb so wild!“*). Der Psychologe **Carl Rogers** nannte den Gegenentwurf **Aktives Zuhören**: (1) **Paraphrasieren** (Inhalt kurz zusammenfassen), (2) **Gefühle spiegeln** (*„Das klingt richtig ermüdend“*) und (3) **offene W-Fragen** stellen (*„Was belastet dich daran gerade am meisten?“*). Erst wenn sich jemand wirklich gehört fühlt, ist das Gehirn offen für Lösungen.',
              analogy: 'Wie beim Arzt: Erst gründliche Diagnose, dann das Rezept — wer nach 10 Sekunden Tabletten verschreibt, weckt Misstrauen.',
              takeaway: 'Die drei häufigsten Zuhör-Killer sind ungebetene Sofort-Tipps, Übertrumpfen („Bei mir …“) und Kleinreden („Wird schon“).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Dein Freund sagt erschöpft: „Ich komme mit der Abschlussarbeit einfach nicht voran, jeden Abend starre ich nur auf das leere Dokument.“ Welche Reaktion ist echtes **Aktives Zuhören**?',
                options: [
                  '„Mach dir halt einfach mal einen Zeitplan mit 25-Minuten-Blöcken!“',
                  '„Ach, bei meiner Hausarbeit damals war ich noch viel später dran.“',
                  '„Das klingt ziemlich zermürbend, wenn du abends davor sitzt und blockiert bist — an welchem Punkt hakt es gerade am stärksten?“',
                ],
                correct: 2,
                why: 'Du spiegelst das Gefühl („zermürbend“), paraphrasierst die Situation und öffnest mit einer W-Frage Raum fürs eigene Denken.',
              },
            },
            {
              title: 'Körpersprache & Kongruenz: Jenseits simpler Gesten-Lexika',
              text: 'Verschränkte Arme bedeuten „Abwehr“, Blick nach links oben bedeutet „Lüge“? **Mythos!** Moderne Sozialpsychologie zeigt: Einzelne Gesten sind **mehrdeutig** (verschränkte Arme heißen oft einfach „Mir ist kalt“ oder „bequem“). Entscheidend sind **Kontext**, **Basisverhalten** (Veränderung gegenüber dem Normalzustand) und **Kongruenz**: Passen Worte, Stimmlage und Haltung zusammen? Wenn jemand mit gepresster Stimme „Alles super!“ sagt, spürt dein Gegenüber sofort die Inkongruenz — genau hier greift Mehrabians Befund!',
              contrast: {
                myth: '„An einer einzelnen Geste wie verschränkten Armen oder Blickrichtung erkenne ich sofort Lüge oder Ablehnung.“',
                reality: 'Es gibt kein universelles Gesten-Wörterbuch! Verlässliche Hinweise ergeben sich nur aus Clustern, Kontext und Abweichungen vom üblichen Verhalten.',
                why: 'Seriöse Kommunikation beobachtet Stimmung und Kongruenz — und fragt im Zweifel kurz nach, statt blind zu deuten.',
              },
              takeaway: 'Nicht einzelne Gesten „entlarven“, sondern auf Stimmigkeit (Kongruenz) achten und bei Unklarheit offen nachfragen!',
              check: {
                type: 'tf',
                statement: 'Die bekannte 7-38-55-Regel von Albert Mehrabian beweist, dass der gesprochene Inhalt bei einem Fachvortrag nur 7 % der Wirkung ausmacht.',
                answer: false,
                why: 'Falsch! Mehrabians Daten bezogen sich ausschließlich auf inkongruente emotionale Einzelwörter — für Fachvorträge und Sachgespräche gilt diese Formel nicht.',
              },
            },
            {
              title: 'Konstruktives Feedback: SBI-Modell & Ich-Botschaften statt Sandwich',
              text: 'Lange galt die **Sandwich-Methode** (Lob – Kritik – Lob) als Goldstandard. Das Problem: Empfänger merken das Muster sofort, halten das Lob für unehrlich und warten nur noch verkrampft auf das „Aber …“! Viel wirksamer ist das **SBI-Modell** (Center for Creative Leadership) kombiniert mit **Ich-Botschaften**: (1) **S – Situation** (konkreter Zeitpunkt & Ort), (2) **B – Behavior** (beobachtbares Verhalten, kein Charakter-Etikett), (3) **I – Impact** (Wirkung auf mich/das Team) — gefolgt von einer gemeinsamen Frage nach dem nächsten Schritt.',
              analogy: 'SBI richtet den Scheinwerfer auf eine einzelne, änderbare Szene — statt das ganze Gegenüber als Person abzustempeln.',
              takeaway: 'Zeitnah + unter vier Augen + Situation, Verhalten, Wirkung (SBI) = Feedback, das Entwicklung statt Abwehr auslöst.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welcher Baustein fehlt in diesem Feedback: „Im Kundencall heute Morgen (S) hast du dreimal ins Wort geredet (B) — lass uns das künftig anders machen“?',
                options: [
                  'Die Situation (S)',
                  'Der Impact (I) — also welche konkrete Wirkung das Verhalten auf dich oder die Kundin hatte',
                  'Ein künstliches Lob vorweg (Sandwich)',
                ],
                correct: 1,
                why: 'Ohne den **Impact** („dadurch wirkte die Kundin verunsichert und hat ihre eigentliche Anforderung nicht mehr fertig erzählt“) bleibt unklar, *warum* das Verhalten problematisch war.',
              },
            },
          ],
          figures: [
            {
              caption: 'Aktives Zuhören nach Carl Rogers im direkten Kontrast zu typischen Gesprächs-Killern.',
              diagram: {
                type: 'compare',
                title: 'Aktives Zuhören vs. Gesprächs-Killer',
                columns: [
                  { title: 'Aktives Zuhören (Öffnet)', items: ['Gefühle spiegeln („Klingt anstrengend“)', 'Paraphrasieren (Kern prüfen)', 'Offene W-Fragen stellen', 'Kurze Pausen aushalten'] },
                  { title: 'Gesprächs-Killer (Blockiert)', items: ['Sofort-Ratschläge („Mach doch…“)', 'Übertrumpfen („Bei mir war’s…“)', 'Bagatellisieren („Stell dich nicht an“)', 'Abwerten oder Unterbrechen'] },
                ],
              },
            },
            {
              caption: 'Das SBI-Modell strukturiert jedes Feedback klar, fair und ohne Charakter-Urteil.',
              diagram: {
                type: 'flow',
                title: 'Konstruktives Feedback nach SBI',
                steps: ['S: Situation (Wann/Wo?)', 'B: Behavior (Was beobachtet?)', 'I: Impact (Welche Wirkung?)', 'Dialog: „Wie siehst du das?“'],
                highlight: 'I: Impact (Welche Wirkung?)',
              },
            },
          ],
          example: {
            problem: 'Dein Teammitglied Jonas war im Sprint-Review sehr kurz angebunden und hat die Fragen der Designerin abgewürgt. Formuliere ein klares SBI-Feedback mit Ich-Botschaft.',
            steps: [
              'Rahmen sichern: Unter vier Augen, zeitnah am selben Tag: „Jonas, hast du kurz 3 Minuten für eine Rückmeldung zum Review heute?“',
              'Situation (S): „Heute im Sprint-Review um 11 Uhr, als Mira ihre Rückfrage zur Navigation gestellt hat …“',
              'Behavior (B): „… hast du mitten im Satz gesagt ‚Dafür haben wir keine Zeit‘ und direkt zur nächsten Folie geklickt.“',
              'Impact (I) als Ich-Botschaft: „Auf mich wirkte das ziemlich schroff, und ich hatte den Eindruck, dass Mira danach keine weiteren Hinweise mehr teilen wollte — dabei brauchen wir ihre Perspektive für die Usability.“',
              'Dialog öffnen: „Wie hast du die Situation selbst erlebt — warst du wegen der Zeit unter Druck?“',
            ],
            answer: 'Sachlich, respektvoll, konkret — Jonas versteht sofort die Wirkung, ohne als „unhöflicher Mensch“ abgestempelt zu werden.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Reaktion darauf, dass eine Kollegin über Überlastung klagt, sauber zu!',
              groups: ['Aktives Zuhören (förderlich)', 'Gesprächs-Killer (blockierend)'],
              items: [
                { text: '„Das klingt nach enormem Druck — welche Aufgabe saugt dir gerade am meisten Energie?“', group: 0 },
                { text: '„Also letztes Quartal hatte ich 60-Stunden-Wochen, da war es viel schlimmer!“', group: 1 },
                { text: '„Wenn ich dich richtig verstehe, fehlt dir gerade vor allem Klarheit über die Prioritäten — stimmt das?“', group: 0 },
                { text: '„Lad dir einfach mal eine To-do-App runter, dann löst sich das sofort.“', group: 1 },
                { text: '„Ach, nächste Woche wird es bestimmt ruhiger, Kopf hoch!“', group: 1 },
              ],
              hints: ['Spiegeln + Paraphrasieren + offene Frage = Aktives Zuhören; Übertrumpfen, Sofort-Tipp, Kleinreden = Killer.'],
              explain: 'Erst durch echtes Zuhören entsteht die psychologische Sicherheit, in der dein Gegenüber eigene Lösungen entwickelt.',
            },
            {
              type: 'annotate',
              mode: 'rewrite',
              afterBite: 2,
              sourceTitle: 'Feedback-Entwurf verbessern (SBI-Werkstatt)',
              prompt: 'Optimiere dieses verunglückte Feedback-Gespräch! Klicke jede markierte Passage an und wähle die stärkste **SBI- & Ich-Botschaft**.',
              tags: [{ id: 'sbi', label: 'SBI-Feinschliff', color: '#09817e' }],
              markup:
                '[[Du bist eigentlich total engagiert, aber|sbi|*Hast du kurz 3 Minuten für Feedback zu unserem Kunden-Pitch heute Vormittag?|Ich muss dir jetzt mal die Meinung geigen, denn]] [[du bist beim Präsentieren viel zu hektisch und unstrukturiert.|sbi|*bei den Folien 3 bis 5 hast du sehr schnell gesprochen und zwei Zahlen-Tabellen übersprungen.|du hast heute wieder gar kein Talent fürs Reden gezeigt.]] [[Das war echt unprofessionell vor dem Kunden!|sbi|*Dadurch fiel es mir schwer, dem roten Faden zu folgen, und die Kundin wirkte bei den Preisen kurz verunsichert.|Jeder im Raum hat gesehen, wie chaotisch das war.]]',
              hints: ['Weg mit Sandwich-Lob, Charakter-Etiketten und Beschämung — hin zu Einverständnis, beobachtbarem Verhalten und sachlichem Impact!'],
              explain: 'Gutes SBI-Feedback trennt die Person vom konkreten Verhalten und beschreibt ehrlich die beobachtete Wirkung.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den psychologischen Fehler in diesem Vorgehen einer Teamleiterin.',
              steps: [
                'Die Teamleiterin bemerkt im Februar, Mai und August jeweils kleine Ungenauigkeiten in den Berichten eines Mitarbeiters.',
                'Sie sagt monatelang nichts, um „die Stimmung nicht zu stören“, und notiert alles heimlich in einer Liste.',
                'Im Jahresgespräch im Dezember rahmt sie die gesamte Liste mit „Du bist ein toller Kollege!“ davor und danach ein — perfektes Sandwich-Feedback!',
              ],
              errorIndex: 2,
              fixes: [
                'Fehler monatelang zu horten und dann in künstliches Sandwich-Lob zu verpacken zerstört Vertrauen und verhindert rechtzeitiges Lernen — SBI-Feedback gehört zeitnah an die konkrete Situation!',
                'Sie hätte die Kritik lieber per Rundmail an die gesamte Abteilung schicken sollen.',
                'Man darf positive Leistungen generell niemals ansprechen.',
              ],
              correctFix: 0,
              hints: ['Warum sind „Fehler-Horten“ und künstliches Sandwich-Feedback doppelt schädlich?'],
              explain: 'Zeitnahes, konkretes SBI-Feedback erlaubt sofortige Korrektur — gehortete Kritik wirkt wie ein Hinterhalt.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Aktives Zuhören, Körpersprache und Feedback sind wissenschaftlich zutreffend?',
              options: [
                'Einzelne Gesten wie verschränkte Arme sind mehrdeutig und lassen sich nur im Kontext und im Vergleich zum Basisverhalten deuten.',
                'Mehrabians 7-38-55-Regel gilt nur bei widersprüchlichen Gefühlsbotschaften, nicht pauschal für Sachtexte oder Vorträge.',
                'Beim SBI-Modell ersetzt man pauschale Charakter-Etiketten durch konkretes Verhalten (Behavior) und beobachtete Wirkung (Impact).',
                'Wenn jemand beim Sprechen nach links oben blickt, ist wissenschaftlich bewiesen, dass die Person lügt.',
              ],
              correct: [0, 1, 2],
              hints: ['Die „Blickrichtung = Lüge“-Behauptung (NLP-Mythos) wurde in Studien klar widerlegt!'],
              explain: 'Kontext, Kongruenz, echtes Zuhören und klare SBI-Struktur schlagen jeden Körpersprache-Mythos.',
            },
            {
              type: 'scenario',
              prompt: 'Feedback-Finale: Nach einer wichtigen Probe-Präsentation ist dein Kollege Lukas verunsichert — gleichzeitig waren seine Daten-Folien wirklich zu überladen. Führe das Vier-Augen-Gespräch!',
              start: 's1',
              meters: [
                { id: 'vertrauen', label: 'Vertrauen & Offenheit', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'wirkung', label: 'Konkreter Fortschritt', init: 40, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Nach dem Probelauf sitzt ihr zu zweit im Besprechungsraum. Lukas seufzt: „Puh, irgendwie war die Luft raus heute, oder? Ich hab da echt viel Arbeit reingesteckt …“',
                  choices: [
                    {
                      text: 'Erst aktiv zuhören: „Man merkt, wie viel Herzblut du reingesteckt hast, und es ist frustrierend, wenn der Funke dann nicht ganz überspringt. Welche Stelle fühlte sich für dich selbst am schwersten an?“',
                      next: 's2_open',
                      score: 2,
                      feedback: 'Stark! Du spiegelst seinen Einsatz, vermeidest sofortige Belehrung und holst zuerst seine Selbstwahrnehmung ab.',
                      effects: { vertrauen: 25, wirkung: 15 },
                    },
                    {
                      text: 'Sofort ins Sandwich-Feedback springen: „Du bist ein super Typ, aber deine Folien waren total chaotisch — das kriegst du aber bestimmt noch hin!“',
                      next: 's2_def',
                      score: 0,
                      feedback: 'Das Pflicht-Lob wirkt aufgesetzt, „chaotisch“ ist ein Etikett, und Lukas geht in Abwehr.',
                      effects: { vertrauen: -20, wirkung: -10 },
                    },
                  ],
                },
                {
                  id: 's2_open',
                  text: 'Lukas entspannt sich: „Ab der Mitte hatte ich das Gefühl, die Leute hören nicht mehr richtig zu.“ Jetzt ist der ideale Moment für dein klares SBI-Feedback!',
                  choices: [
                    {
                      text: '„Genau da ist mir etwas Konkretes aufgefallen: Bei Folie 6 und 7 (S) standen drei Tabellen gleichzeitig auf einer Seite (B). Mir fiel es schwer, die Kernaussage sofort zu erfassen, und einige Zuhörer haben angefangen zu lesen statt dir zuzuhören (I). Wollen wir pro Folie eine Hauptzahl groß ziehen?“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Lehrbuchreifes SBI-Feedback! Konkret, respektvoll, sofort umsetzbar — Lukas ist begeistert.',
                      effects: { vertrauen: 25, wirkung: 40 },
                    },
                    {
                      text: '„Ja, du überforderst halt immer alle mit deinen Datenwüsten.“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Verallgemeinerung („immer“) und Abwertung machen das gerade aufgebaute Vertrauen zunichte.',
                      effects: { vertrauen: -20, wirkung: 5 },
                    },
                  ],
                },
                {
                  id: 's2_def',
                  text: 'Lukas verschränkt verletzt die Arme: „Chaotisch? Die Daten sind alle korrekt!“ Wie wendest du das Blatt mit Ich-Botschaft & SBI?',
                  choices: [
                    {
                      text: '„Sorry, ‚chaotisch‘ war das falsche Wort — deine Zahlen sind top! Mir ging es konkret um Folie 6 und 7: Durch drei Tabellen gleichzeitig konnte ich die Kernaussage nicht schnell genug greifen. Wie können wir dein starkes Ergebnis sichtbarer machen?“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Sehr souverän korrigiert! Du nimmst das Etikett zurück, trennst Qualität von Darstellung und landest bei SBI.',
                      effects: { vertrauen: 25, wirkung: 30 },
                    },
                    {
                      text: '„Siehst du, man kann dir einfach kein Feedback geben!“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Vorwurf auf Beziehungsebene — das Gespräch endet im Frust.',
                      effects: { vertrauen: -25, wirkung: -15 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Perfektes Coaching-Gespräch! Aktives Zuhören + SBI-Feedback haben Vertrauen UND Präsentationsqualität enorm gesteigert.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gut gedreht! Du hast direkt erlebt, warum konkretes Verhalten + Wirkung (SBI) Welten besser ankommt als Etiketten oder Sandwich-Lob.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Das Gespräch ist in Abwehr erstarrt. Probier es noch einmal: erst aktiv zuhören, dann konkretes Verhalten & Wirkung nach SBI schildern!',
                  choices: [],
                },
              ],
              hints: ['Erst aktiv zuhören (Gefühl spiegeln + offene Frage), dann konkretes SBI-Feedback ohne Etiketten!'],
              explain: 'Wer erst zuhört und dann präzise Situation, Verhalten und Wirkung schildert, macht Kritik zum echten Geschenk.',
            },
          ],
        }),
      },
    ],
    test: makeSet('spso-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest: Kommunikation & Missverständnisse',
      intro: 'Prüfe dein Können zu 4-Ohren-Modell, Gewaltfreier Kommunikation, Aktivem Zuhören, Körpersprache und SBI-Feedback.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jede Aussage dem passenden Fachkonzept aus Stufe 1 zu.',
          groups: ['Selbstkundgabe (4-Ohren)', 'Beziehungsohr-Falle', 'Pseudogefühl (GFK)', 'Konkrete GFK-Bitte'],
          items: [
            { text: '„Ich bin gerade angespannt, weil uns nur noch zwei Stunden bleiben.“', group: 0 },
            { text: '„Er fragt, was das Grüne in der Suppe ist — bestimmt findet er mein Kochen schrecklich!“', group: 1 },
            { text: '„Ich fühle mich von dir hintergangen und im Stich gelassen.“', group: 2 },
            { text: '„Schickst du mir bis 16 Uhr kurz die aktualisierte Tabelle?“', group: 3 },
          ],
          hints: ['Eigener Zustand = Selbstkundgabe; Unterstellung im Gefühlswort = Pseudogefühl; konkrete Handlung = Bitte.'],
        },
        {
          type: 'order',
          prompt: 'Bringe die vier Schritte der Gewaltfreien Kommunikation (Marshall Rosenberg) in die richtige Reihenfolge.',
          items: [
            'Wertfreie Beobachtung (kameratauglich)',
            'Echtes eigenes Gefühl benennen',
            'Dahinterliegendes universelles Bedürfnis klären',
            'Konkrete, positiv formulierte Bitte stellen',
          ],
          hints: ['Merke B-G-B-B: Beobachtung → Gefühl → Bedürfnis → Bitte.'],
        },
        {
          type: 'annotate',
          mode: 'mark',
          sourceTitle: 'Konflikt-Mail nach einer Team-Präsentation',
          prompt: 'Markiere in dieser Nachricht die **Beobachtung**, das **Pseudogefühl** und den **konkreten Impact (Wirkung)**!',
          tags: [
            { id: 'beob', label: 'Beobachtung', color: '#2563eb' },
            { id: 'pseudo', label: 'Pseudogefühl', color: '#e11d48' },
            { id: 'impact', label: 'Wirkung (Impact)', color: '#059669' },
          ],
          markup:
            'Hi Sam, [[im Meeting heute um 10 Uhr hast du meinen Vorschlag nach dem ersten Satz abgebrochen.|beob|Überprüfbare Tatsache mit Zeitangabe]] [[Ich fühlte mich von dir komplett übergangen|pseudo|Versteckter Vorwurf statt echtem Gefühl wie „frustriert“]] — [[dadurch blieb unser wichtigstes Risiko-Argument im Team unbesprochen.|impact|Konkrete sachliche Wirkung auf das Ergebnis]]',
          hints: ['Zeit/Fakt = Beobachtung; „übergangen“ = Pseudogefühl; Folge fürs Team = Impact.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Kommunikations-Analyse.',
          steps: [
            'Bei einem widersprüchlichen Satz wie „Super!“ in eisigem Tonfall achten Zuhörer stark auf Stimme und Mimik.',
            'Aktives Zuhören nach Carl Rogers nutzt Paraphrasieren, Spiegeln von Gefühlen und offene Fragen.',
            'Laut Mehrabians 7-38-55-Regel spielt der sachliche Inhalt in einem Fachvortrag fast keine Rolle (nur 7 %), weshalb man vor allem auf Arm-Gesten achten muss.',
          ],
          errorIndex: 2,
          fixes: [
            'Mehrabians Zahlen gelten nur für widersprüchliche Gefühlsbotschaften — in Fachvorträgen ist der Inhalt zentral, und einzelne Gesten sind ohne Kontext mehrdeutig.',
            'Carl Rogers hat das Paraphrasieren strikt verboten.',
            'Tonfall spielt bei Sarkasmus überhaupt keine Rolle.',
          ],
          correctFix: 0,
          hints: ['Welcher bekannte Pop-Psychologie-Mythos wird in einem der Schritte verbreitet?'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die zwei zentralen Fachbegriffe für Feedback und Konfliktklärung.',
          text: 'Beim {{1}}-Modell benennt man Situation, beobachtbares Verhalten und Wirkung; wenn ein Gespräch festfährt, hilft {{2}}, um kurz über die Art des Miteinanders zu sprechen.',
          gaps: [['SBI'], ['Metakommunikation']],
          distractors: ['Sandwich', 'Pseudogefühl'],
          hints: ['Drei Buchstaben für Situation-Behavior-Impact + „Kommunikation über Kommunikation“.'],
        },
      ],
    }),
    project: {
      title: 'Praxis-Projekt Stufe 1: Kommunikations-Werkzeugkasten für einen echten Konflikt',
      brief: 'Wähle eine reale (oder realistische) angespannte Situation aus Studium, Job oder WG und bearbeite sie mit allen drei Werkzeugen aus Stufe 1.',
      steps: [
        '4-Ohren-Dekodierung: Zitiere einen heiklen Satz (z. B. „Du meldest dich ja auch nur, wenn du was brauchst“) und zerlege ihn in Sache, Selbstkundgabe, Beziehung und Appell. Formuliere eine Antwort über das Selbstkundgabe-Ohr.',
        'GFK-Übersetzung: Formuliere ein eigenes Anliegen aus derselben Situation sauber in allen 4 GFK-Schritten (Beobachtung ohne Urteil, echtes Gefühl ohne Pseudogefühl, universelles Bedürfnis, konkrete positive Bitte).',
        'SBI-Feedback: Schreibe eine 3-Satz-Rückmeldung nach Situation – Behavior – Impact plus eine offene Dialog-Frage (ohne Sandwich-Lob).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Saubere 4-Ohren-Analyse inkl. deeskalierender Antwort über Selbstkundgabe/Sache', points: 3 },
        { criterion: 'Vollständige 4-Schritt-GFK ohne Bewertungen, Pseudogefühle oder vage Forderungen', points: 4 },
        { criterion: 'Konkretes SBI-Feedback (Situation, Verhalten, Wirkung) mit offener Dialogfrage', points: 3 },
      ],
      solution:
        'Beispiel-Lösung (WG-/Projekt-Konflikt):\n1. 4-Ohren zu „Du meldest dich ja auch nur, wenn du was brauchst!“:\n- Sache: Ich rufe heute wegen einer konkreten Bitte an.\n- Selbstkundgabe: Mir fehlt persönlicher Kontakt und ich fühle mich wenig gesehen.\n- Beziehung: Du nutzt mich nur aus.\n- Appell: Melde dich auch mal einfach so!\n- Antwort (Selbstkundgabe-Ohr): „Klingt, als hättest du dir in letzter Zeit mehr echten Austausch gewünscht — stimmt, die letzten Wochen war ich voll im Stress. Wollen wir erst mal entspannt einen Kaffee planen?“\n2. GFK-Anliegen:\n- Beobachtung: „Auf meine letzten beiden Nachrichten zur Aufgabenverteilung kam drei Tage lang keine Antwort.“\n- Gefühl: „Ich war ziemlich unruhig und gestresst …“\n- Bedürfnis: „… weil mir Verlässlichkeit und Planbarkeit wichtig sind.“\n- Bitte: „Kannst du mir künftig innerhalb von 24 Stunden kurz schreiben, ob du es schaffst?“\n3. SBI-Feedback:\n- S/B/I: „In unserem Meeting gestern (S) hast du alle offenen Punkte in einer klaren Liste zusammengefasst (B). Dadurch wusste jeder sofort seine nächsten Schritte und wir waren 15 Minuten früher fertig (I). Wollen wir das Format für alle Sprints beibehalten?“',
    },
  };

  // =========================================================================
  // STUFE 2: Gruppendynamik, Konformität & Autorität
  // =========================================================================
  const s2: Stage = {
    id: 'spso-st2',
    name: 'Stufe 2: Gruppendynamik, Konformität & Autorität',
    goal: 'Die psychologischen Mechanismen hinter Gruppendruck, Autoritätsgehorsam, Verantwortungsdiffusion, Social Loafing und Groupthink durchschauen — und im Alltag wirksam brechen.',
    sheet: `# Sozialpsychologie & Kommunikation – Stufe 2 Spickzettel

- **Konformität (Solomon Asch, 1951):** Im Linien-Experiment stimmten **~75 %** der Teilnehmenden mindestens einmal einer offensichtlich falschen Mehrheit zu (rund **37 %** aller kritischen Durchgänge).
  - **Informativer sozialer Einfluss (Sherif, 1935):** Bei Unsicherheit nutzen wir die Gruppe als Informationsquelle (*„Die wissen es wohl besser“* → oft echte Überzeugungsänderung).
  - **Normativer sozialer Einfluss (Asch, 1951):** Wir passen uns an, um Zugehörigkeit zu sichern und Ausgrenzung zu vermeiden (*„Lieber nicht auffallen“* → äußere Anpassung).
  - **Macht des einen Verbündeten:** Sobald auch nur **eine einzige** andere Person abweicht, stürzt die Konformitätsquote bei Asch von **~37 % auf ~5 %** ab!
- **Gehorsam & Autorität (Stanley Milgram, 1963):** In der Standardbedingung gingen **65 %** der Teilnehmenden bis zur höchsten Stufe (450 V) — nicht aus Sadismus, sondern durch schrittweise Eskalation, legitime Autorität und Verantwortungsabgabe (**Agentischer Zustand**). Nähe zum Opfer oder zwei verweigernde Kollegen senkten den Gehorsam drastisch (bis auf 10 %).
- **Stanford-Prison-Experiment (Zimbardo, 1971) — moderne Neubewertung:** Neuere Archivanalysen (Thibault Le Texier, 2018; Haslam & Reicher) zeigen: Wärter wurden **nicht** automatisch durch Uniformen grausam — die Versuchsleitung gab aktive Regieanweisungen, Gefangene simulierten teils Ausbrüche, und die Stichprobe war selbstselektiert. Heutiger Konsens: **Engagierte Gefolgschaft** entsteht, wenn Menschen sich mit einer Autorität und deren Ziel identifizieren — nicht durch blinde „Rollen-Magie“.
- **Verantwortung in Gruppen:**
  - **Bystander-Effekt (Darley & Latané, 1968):** Je mehr Zeugen, desto geringer die individuelle Hilfsbereitschaft wegen **Verantwortungsdiffusion**, **Pluralistischer Ignoranz** (alle schauen ruhig → „wohl kein Notfall“) und Bewertungsangst. *Ausweg:* Eine Person **direkt** ansprechen („Sie in der blauen Jacke, rufen Sie 112!“).
  - **Social Loafing (Ringelmann-Effekt):** Wenn Einzelleistungen in der Gruppe unsichtbar bleiben, sinkt der persönliche Einsatz. *Ausweg:* Klare, sichtbare Teilverantwortung.
  - **Groupthink (Irving Janis):** Übermäßiges Harmoniestreben unterdrückt Kritik und führt zu fatalen Fehlentscheidungen. *Ausweg:* **Advocatus Diaboli**, anonyme Vorab-Abstimmung, **Premortem-Analyse** und späte Meinungsäußerung der Leitung.`,
    lessons: [
      {
        id: 'spso-l4',
        title: 'Konformität & Gruppendruck (Solomon Asch Linien-Experiment, informativer vs. normativer Einfluss)',
        goal: 'Erklären, warum vernünftige Menschen offensichtlich falschen Mehrheiten zustimmen, informativen von normativem Einfluss trennen und Konformitätsdruck gezielt durchbrechen.',
        set: makeSet('spso-l4-set', now, {
          kind: 'general',
          topic: 'Konformität, Asch-Experiment & Sozialer Einfluss',
          intro: 'Du siehst mit eigenen Augen, welche Linie länger ist — doch sieben Menschen vor dir nennen alle dieselbe falsche Antwort. Widersprichst du wirklich, oder schluckst du deine Wahrnehmung herunter?',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Das Rätsel der drei Linien',
            role: 'Sozialpsycholog:in im Labor',
            setting: 'In einem schlichten Universitätsraum sitzen 8 Personen — 7 sind eingeweihte Schauspieler, nur 1 ist ahnungslose Versuchsperson.',
            goal: 'Entschlüssele die zwei Motoren des Gruppendrucks und lerne den simpelsten Trick, der Einstimmigkeit sofort sprengt.',
          },
          hook: {
            title: 'Erst schätzen: Wie standhaft sind Menschen gegen 7 falsche Stimmen?',
            text: 'In **Solomon Aschs Linien-Experiment (1951)** mussten Versuchspersonen eine Referenzlinie mit drei Vergleichslinien (A, B, C) abgleichen — so leicht, dass Einzelpersonen zu **99 %** richtiglagen. Doch sieben eingeweihte „Mitspieler“ vor ihnen nannten einstimmig die **offensichtlich falsche** Linie. Was glaubst du: Wie viel Prozent der echten Versuchspersonen gaben mindestens einmal die falsche Mehrheitsantwort?',
            analogy: 'Alle kennen das Gefühl im Meeting: Eigentlich siehst du einen Denkfehler, aber alle nicken begeistert — also bleibst du still.',
            check: {
              type: 'choice',
              q: 'Wie viele der echten Versuchspersonen stimmten bei Asch mindestens einmal der offensichtlich falschen Mehrheit zu?',
              options: [
                'Nur etwa 5 % — bei klaren Sinneseindrücken lassen sich Erwachsene kaum beeinflussen',
                'Rund 75 % (drei von vier Personen!)',
                '100 % — niemand wagte jemals Widerspruch',
              ],
              correct: 1,
              why: 'Rund **75 %** passten sich mindestens einmal an (über alle kritischen Durchgänge lag die Konformitätsquote bei ca. 37 %)! Nur rund 25 % blieben in jeder einzelnen Runde standhaft.',
            },
          },
          glossary: [
            { term: 'Konformität', def: 'Anpassung des eigenen Urteils oder Verhaltens an eine echte oder wahrgenommene Gruppennorm.' },
            { term: 'Informativer Einfluss', def: 'Anpassung in mehrdeutigen Situationen, weil man glaubt, die Gruppe besitze bessere Informationen (Sherif, 1935).' },
            { term: 'Normativer Einfluss', def: 'Anpassung trotz besseren Wissens, um akzeptiert zu werden und Spott oder Ausgrenzung zu vermeiden (Asch, 1951).' },
            { term: 'Autokinetischer Effekt', def: 'Optische Täuschung (Sherif): Ein ruhender Lichtpunkt im dunklen Raum wirkt bewegt; Gruppen bilden spontan eine gemeinsame Schätznorm.' },
            { term: 'Verbündeten-Effekt', def: 'Bereits eine einzige abweichende Stimme bricht den Einstimmigkeitsdruck und senkt Konformität drastisch.' },
          ],
          bites: [
            {
              title: 'Das Asch-Experiment (1951): Wenn sieben Augenpaare deine Wahrnehmung biegen',
              text: '**Solomon Asch** wollte eigentlich zeigen, dass Menschen bei klaren Fakten *unabhängig* bleiben — und war selbst verblüfft vom Ergebnis: In Kontrollgruppen ohne Gruppendruck lagen die Teilnehmenden in weniger als **1 %** der Fälle falsch. Sobald aber 7 Vertraute einstimmig die falsche Linie nannten, stimmten **rund 75 %** der echten Proband:innen mindestens einmal zu (insgesamt **~37 %** falsche Antworten in kritischen Runden)! In Nachbefragungen sagten die meisten: *„Ich wusste, dass es falsch war — aber ich wollte nicht komisch auffallen.“*',
              analogy: 'Gruppendruck wirkt wie ein unsichtbarer Seitenwind: Man merkt erst, wie stark er drückt, wenn man allein gegen ihn anläuft.',
              takeaway: 'Selbst glasklare Fakten schützen nicht vor sozialer Anpassung — der Schmerz drohender Ausgrenzung ist evolutionär tief verankert.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum passten sich die meisten Versuchspersonen in Aschs Experiment an die falsche Mehrheit an?',
                options: [
                  'Weil die Linien absichtlich fast ununterscheidbar kurz waren',
                  'Vor allem aus Angst vor Ablehnung, Spott oder dem Gefühl, als einziger „falsch“ zu liegen',
                  'Weil ihnen Geldstrafen für Abweichungen angedroht wurden',
                ],
                correct: 1,
                why: 'Die Aufgabe war kinderleicht (99 % korrekt allein) und es gab keinerlei Strafe — allein der soziale Druck einer einstimmigen Mehrheit reichte aus!',
              },
            },
            {
              title: 'Zwei Motoren der Konformität: Informativer vs. Normativer Einfluss',
              text: 'Die Sozialpsychologie (Deutsch & Gerard, 1955) unterscheidet zwei grundverschiedene Gründe für Anpassung: (1) **Informativer sozialer Einfluss** entsteht bei **Unsicherheit** — wie in **Muzafer Sherifs** (1935) Experiment zum *autokinetischen Effekt* (Bewegung eines Lichtpunkts im Dunkeln): Man orientiert sich an anderen, weil man *richtig liegen* will (*Private Akzeptanz*). (2) **Normativer sozialer Einfluss** entsteht selbst bei klaren Fakten — wie bei **Asch**: Man passt sich äußerlich an (*Public Compliance*), weil man *dazugehören* will.',
              contrast: {
                myth: '„Konformität ist immer reine Feigheit oder Herdentrieb.“',
                reality: 'Informativer Einfluss ist im Alltag oft klug (wenn du in einem fremden Bahnhof der Menge zum Ausgang folgst). Problematisch wird es, wenn normativer Druck echte Warnsignale zum Schweigen bringt.',
                why: 'Erst die Unterscheidung zeigt, ob die Gruppe echtes Wissen liefert oder nur Anpassungsdruck erzeugt.',
              },
              takeaway: 'Unsicher & richtig liegen wollen = **informativer Einfluss**; sicher sein, aber dazugehören wollen = **normativer Einfluss**.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Wenn du in einem schicken Restaurant unsicher bist, welche Gabel zum ersten Gang gehört, und deshalb unauffällig die anderen Gäste beobachtest, wirkt vor allem informativer sozialer Einfluss.',
                answer: true,
                why: 'Genau! Du nutzt das Verhalten der anderen als Informationsquelle in einer für dich mehrdeutigen Situation.',
              },
            },
            {
              title: 'Wie man den Gruppendruck bricht: Die Macht eines einzigen Verbündeten',
              text: 'Die wichtigste praktische Entdeckung machte Asch in einer genialen Abwandlung: Sobald auch nur **ein einziger** Mitspieler von der einstimmigen Mehrheit abwich (selbst wenn er eine *andere* falsche Linie nannte!), stürzte die Konformitätsquote der Versuchsperson von **~37 % auf nur noch ~5 %** ab! Ebenso drastisch sank die Anpassung, wenn die Versuchsperson ihre Antwort **schriftlich und anonym** statt laut abgeben durfte. Im Team bedeutet das: **Einstimmigkeit ist der wahre Druckverstärker — eine mutige erste Stimme befreit alle anderen!**',
              analogy: 'Wie im Märchen von des Kaisers neuen Kleidern: Erst wenn eine Person laut ausspricht, was alle sehen, bricht der Bann sofort.',
              takeaway: 'Gegen Konformitätsdruck wirken zwei Hebel sofort: (1) anonyme Vorab-Abstimmung und (2) mindestens einen Verbündeten vorab gewinnen.',
              check: {
                type: 'choice',
                q: 'Was geschah in Aschs Experiment, als ein einziger eingeweihter Mitspieler die korrekte Linie statt der Mehrheitsantwort nannte?',
                options: [
                  'Die Konformitätsquote stieg noch weiter an, weil der Druck größer wurde',
                  'Die Konformitätsquote sank dramatisch von rund 37 % auf etwa 5 %',
                  'Es änderte sich nichts, solange 6 Personen weiter falsch antworteten',
                ],
                correct: 1,
                why: 'Nicht die schiere Gruppengröße (ab 3–4 Personen flacht der Effekt ab), sondern die **Einstimmigkeit** erzeugt den stärksten Druck — ein einziger Verbündeter bricht ihn!',
              },
            },
          ],
          figures: [
            {
              caption: 'Fehlerquoten im Asch-Linien-Experiment (1951): Einstimmigkeit erzeugt starken Druck, ein einzelner Verbündeter bricht ihn fast komplett.',
              diagram: {
                type: 'bars',
                title: 'Konformitätsquote im Asch-Experiment (%)',
                unit: '%',
                bars: [
                  { label: 'Allein (Kontrolle)', value: 1 },
                  { label: 'Einstimmige Mehrheit', value: 37 },
                  { label: 'Mit 1 Verbündetem', value: 5 },
                  { label: 'Mind. 1× konform (Anteil TN)', value: 75 },
                ],
              },
            },
            {
              caption: 'Die zwei Motoren sozialer Konformität nach Deutsch & Gerard (1955).',
              diagram: {
                type: 'compare',
                title: 'Informativer vs. Normativer Einfluss',
                columns: [
                  { title: 'Informativer Einfluss', items: ['Auslöser: Unsicherheit & Mehrdeutigkeit', 'Motiv: Richtig liegen wollen', 'Folge: Oft echte Meinungsänderung', 'Klassiker: Sherif (1935) Lichtpunkt'] },
                  { title: 'Normativer Einfluss', items: ['Auslöser: Einstimmige Gruppennorm', 'Motiv: Zugehörigkeit & kein Spott', 'Folge: Äußere Anpassung trotz Zweifel', 'Klassiker: Asch (1951) Linien-Test'] },
                ],
              },
            },
          ],
          example: {
            problem: 'In deinem 8-köpfigen Projektteam schwärmen die ersten fünf Personen lautstark für einen riskanten Marketing-Slogan, der offensichtlich missverständlich ist. Du bist als Sechster dran. Wie nutzt du Aschs Erkenntnisse klug?',
            steps: [
              'Mechanismus erkennen: Alle reden nacheinander laut — normativer Konformitätsdruck sorgt dafür, dass kritische Stimmen sich kaum noch trauen.',
              'Einstimmigkeit freundlich brechen: Statt frontal anzugreifen, stellst du eine sachliche Prüf-Frage: „Bevor wir festlegen: Mir fiel eine riskante Doppeldeutigkeit auf — darf ich die kurz teilen?“',
              'Struktur verbessern: Du schlägst für die finale Bewertung eine 2-minütige **anonyme Punkte-Abstimmung** vor, damit alle stillen Zweifler frei votieren können.',
              'Effekt: Sobald die erste Gegenstimme im Raum steht, melden sich erfahrungsgemäß sofort 2–3 weitere Personen, die denselben Zweifel hatten!',
            ],
            answer: 'Sachlich die Einstimmigkeit brechen + anonyme Bewertung vorschlagen neutralisiert normativen Gruppendruck sofort.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'estimate',
              afterBite: 0,
              prompt: 'Wie viel **Prozent** der echten Versuchspersonen gaben in Solomon Aschs klassischem Linien-Experiment (1951) mindestens einmal die offensichtlich falsche Mehrheitsantwort?',
              min: 0,
              max: 100,
              step: 5,
              unit: '%',
              answer: 75,
              tolerance: 10,
              hints: ['Es waren deutlich mehr als die Hälfte — ungefähr drei von vier Teilnehmenden!'],
              explain: 'Rund 75 % der Versuchspersonen passten sich mindestens einmal an; nur rund 25 % widerstanden in allen Durchgängen.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Informativer oder normativer Einfluss? Ordne jedes Alltagsbeispiel der treibenden Kraft zu!',
              groups: ['Informativer sozialer Einfluss', 'Normativer sozialer Einfluss'],
              items: [
                { text: 'Auf einer völlig fremden Wanderroute im Nebel folgst du einer Gruppe mit professionellen Karten, weil du den Weg nicht kennst.', group: 0 },
                { text: 'Du findest den neuen Film langweilig, sagst im Freundeskreis aber trotzdem „Mega gut!“, um nicht als Spielverderber zu gelten.', group: 1 },
                { text: 'Im neuen Job beobachtest du, wie erfahrene Kolleg:innen das komplizierte Buchungstool bedienen, und übernimmst ihr Vorgehen.', group: 0 },
                { text: 'In der Vorlesung hast du eine wichtige Rückfrage, hebst aber nicht die Hand, weil niemand sonst fragt.', group: 1 },
                { text: 'Du hörst im Zug plötzlich alle aufspringen und aussteigen und gehst vorsichtshalber mit, weil du eine Durchsage verpasst hast.', group: 0 },
              ],
              hints: ['Fehlendes Wissen/Orientierung = informativ; Angst vor Ausgrenzung trotz eigenem Urteil = normativ.'],
              explain: 'Informativer Einfluss nutzt andere als Kompass bei Unsicherheit; normativer Einfluss schützt unsere soziale Zugehörigkeit.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den sozialpsychologischen Denkfehler in der Auswertung dieses Team-Workshops.',
              steps: [
                'Die Geschäftsführerin präsentiert eine neue Strategie und fragt direkt reihum per Handzeichen: „Wer ist noch kritisch?“',
                'Niemand meldet sich — alle 12 Teammitglieder nicken.',
                'Die Geschäftsführerin schließt daraus: „Großartig! Da absolut niemand Einwände hatte, sind alle 12 Personen innerlich zu 100 % überzeugt!“',
              ],
              errorIndex: 2,
              fixes: [
                'Offenes Handzeichen vor einer Gruppe und Leitung erzeugt starken normativen Konformitätsdruck (Public Compliance) — Schweigen beweist keine echte Überzeugung! Anonyme Rückmeldung hätte verborgene Zweifel sichtbar gemacht.',
                'In Gruppen ab 10 Personen entsteht niemals Konformität.',
                'Nur Kinder unter 12 Jahren passen sich Mehrheiten an.',
              ],
              correctFix: 0,
              hints: ['Unterscheide äußere Anpassung (Public Compliance) von echter innerer Zustimmung!'],
              explain: 'Scheinbare Einstimmigkeit bei offener Abfrage ist oft nur das Produkt von normativem Einfluss, nicht von echtem Konsens.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Kernaussagen zu Aschs Konformitätsforschung.',
              text: 'Wenn Menschen einer falschen Mehrheit zustimmen, um nicht ausgegrenzt zu werden, spricht man von {{1}} sozialem Einfluss; schon ein einziger {{2}} in der Gruppe senkt diese Anpassung drastisch.',
              gaps: [['normativem', 'normativen'], ['Verbündeter', 'Abweichler', 'Verbündete']],
              distractors: ['informativem', 'Beobachter'],
              hints: ['Gruppennorm = normativ; eine zweite Person an deiner Seite = Verbündeter.'],
              explain: 'Einstimmigkeit ist der Haupttreiber normativen Drucks — ein einziger Verbündeter nimmt der Gruppe fast die gesamte Wucht.',
            },
            {
              type: 'scenario',
              prompt: 'Praxis-Einsatz: Im Planungsmeeting droht dein Team blind einem fehlerhaften Zeitplan zuzustimmen. Nutze Aschs Erkenntnisse, ohne dich ins Abseits zu schießen!',
              start: 'a1',
              meters: [
                { id: 'qualitaet', label: 'Entscheidungsqualität', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'standing', label: 'Team-Akzeptanz', init: 55, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'a1',
                  text: 'Die ersten fünf Personen loben den super-knappen 2-Wochen-Launchplan. Du hast aber gesehen, dass die gesetzliche Datenschutzprüfung allein 10 Werktage dauert. Alle schauen erwartungsvoll zu dir.',
                  choices: [
                    {
                      text: 'Ich breche die Einstimmigkeit sachlich und frage nach Verbündeten: „Ich mag das Tempo! Mir ist nur ein harter Fakt aufgefallen: Die Datenschutzprüfung braucht 10 Werktage — wie schätzt das unsere Rechts-Kollegin Mira ein?“',
                      next: 'a2_ally',
                      score: 2,
                      feedback: 'Genial! Du bleibst konstruktiv, lieferst einen klaren Fakt und holst sofort eine kompetente Verbündete ins Boot.',
                      effects: { qualitaet: 30, standing: 20 },
                    },
                    {
                      text: 'Ich passe mich an und sage: „Ja, klingt super, packen wir schon!“ — will jetzt nicht als Bedenkenträger dastehen.',
                      next: 'a2_conform',
                      score: 0,
                      feedback: 'Normativer Einfluss hat gewonnen — der ganze Launch läuft sehenden Auges vor die Wand.',
                      effects: { qualitaet: -25, standing: 5 },
                    },
                  ],
                },
                {
                  id: 'a2_ally',
                  text: 'Mira atmet sichtbar erleichtert auf: „Danke! Ich wollte es gerade nicht ansprechen, weil alle so euphorisch waren — unter 3 Wochen ist das rechtlich unmöglich!“ Wie schützt du das Team künftig vor diesem Einstimmigkeitsdruck?',
                  choices: [
                    {
                      text: 'Ich schlage vor: „Lasst uns künftig bei großen Entscheidungen erst 3 Minuten anonym Risiken auf Karten schreiben, bevor wir laut abstimmen!“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Weltklasse! Anonyme Vorab-Sammlung schaltet normativen Druck systematisch aus.',
                      effects: { qualitaet: 30, standing: 25 },
                    },
                    {
                      text: '„Nächstes Mal sollten sich halt alle einfach mal mehr trauen!“',
                      next: 'end_mid',
                      score: 1,
                      feedback: 'Die aktuelle Entscheidung ist gerettet, aber Appelle allein ändern die Gruppendynamik selten dauerhaft.',
                      effects: { qualitaet: 10, standing: 5 },
                    },
                  ],
                },
                {
                  id: 'a2_conform',
                  text: 'Nach dem Meeting flüstert Mira dir auf dem Flur zu: „Puh, 2 Wochen schaffen wir wegen Datenschutz niemals — warum hat keiner was gesagt?“ Was tust du jetzt?',
                  choices: [
                    {
                      text: '„Du hast recht, ich hatte denselben Zweifel und bin eingeknickt — lass uns jetzt zu zweit kurz der Projektleitung schreiben und den Fakt auf den Tisch legen!“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Starke späte Korrektur! Zu zweit (Verbündeten-Effekt!) habt ihr sofort Gewicht.',
                      effects: { qualitaet: 25, standing: 15 },
                    },
                    {
                      text: '„Egal, wenn die Mehrheit es so wollte, ist es nicht unsere Schuld.“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Schweigende Konformität führt zwei Wochen später zum peinlichen Projekt-Abbruch.',
                      effects: { qualitaet: -20, standing: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Perfekt gemeistert! Du hast die Einstimmigkeit sachlich gebrochen, Verbündete aktiviert und eine dauerhafte Schutzregel gegen Gruppendruck etabliert.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gerettet! Du hast erlebt, wie stark schon eine zweite Stimme wirkt — und warum anonyme Vorab-Checks noch sicherer sind.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Normativer Gruppendruck hat die Fakten überrollt. Probier es noch einmal und nutze Verbündete + anonyme Checks!',
                  choices: [],
                },
              ],
              hints: ['Hol eine zweite sachkundige Stimme dazu (Verbündeten-Effekt) und baue anonyme Vorab-Abstimmungen ein!'],
              explain: 'Wer Einstimmigkeit früh und konstruktiv bricht, gibt stillen Zweiflern die Erlaubnis, ebenfalls ehrlich zu sprechen.',
            },
          ],
        }),
      },
      {
        id: 'spso-l5',
        title: 'Gehorsam, Autorität & Rollen (Milgram-Experiment, kritische Einordnung Stanford-Prison-Experiment)',
        goal: 'Die Ergebnisse und situativen Treiber des Milgram-Experiments verstehen, das Stanford-Prison-Experiment nach aktuellem Forschungsstand kritisch einordnen und Schutzmechanismen gegen blinden Gehorsam nutzen.',
        set: makeSet('spso-l5-set', now, {
          kind: 'general',
          topic: 'Autoritätsgehorsam (Milgram) & Kritisches Update zum Stanford-Prison-Experiment',
          intro: 'Zwei der berühmtesten Experimente der Psychologiegeschichte werfen eine unbequeme Frage auf: Wie weit folgen ganz normale Menschen Befehlen — und was davon ist Mythos?',
          style: 'discovery',
          format: 'deepdive',
          mission: {
            title: 'Akte Autorität: Mythos & Wahrheit',
            role: 'Forschungs-Redakteur:in',
            setting: 'Du prüfst Originaldaten aus New Haven (1963) und Stanford (1971) und trennst harte psychologische Befunde von vereinfachten Lehrbuch-Legenden.',
            goal: 'Verstehe Milgrams situative Hebel, entlarve die Fehler des Stanford-Prison-Experiments und stärke Zivilcourage im Alltag.',
          },
          hook: {
            title: 'Erst schätzen: Was tippten 40 Psychiater vor Milgrams Experiment?',
            text: '1961/1963 bat **Stanley Milgram** 40 Psychiater um eine Prognose: In einem scheinbaren Lernexperiment an der Yale University sollten normale Bürger einem „Schüler“ bei Fehlern angeblich immer stärkere Elektroschocks (15 V bis **450 V**) verabreichen — auf ruhige Anweisung eines Versuchsleiters im grauen Kittel. Die Psychiater schätzten, nur rund **0,1 bis 1 %** würden bis 450 Volt gehen. Wie hoch war der echte Anteil?',
            check: {
              type: 'choice',
              q: 'Wie viel Prozent der Teilnehmenden gingen in Milgrams Standardbedingung tatsächlich bis zur Höchststufe von 450 Volt?',
              options: [
                'Etwa 3 % — die Psychiater lagen fast punktgenau richtig',
                '65 % (26 von 40 Teilnehmenden!)',
                '100 % — alle führten jeden Befehl widerspruchslos aus',
              ],
              correct: 1,
              why: '**65 %** gingen bis 450 Volt — obwohl viele zitterten, schwitzten und protestierten! Es waren keine „Monster“, sondern gewöhnliche Menschen in einer geschickt gestuften Autoritätssituation.',
            },
          },
          glossary: [
            { term: 'Gehorsam (Obedience)', def: 'Ausführen einer direkten Anweisung einer als legitim wahrgenommenen Autoritätsperson.' },
            { term: 'Agentischer Zustand', def: 'Milgrams Erklärung: Menschen sehen sich nicht mehr als selbstverantwortlich, sondern als ausführendes „Werkzeug“ der Autorität.' },
            { term: 'Engagierte Gefolgschaft', def: 'Moderne Erklärung (Haslam & Reicher): Gehorsam steigt besonders, wenn Teilnehmende sich mit der Autorität und ihrem „edlen Ziel“ (z. B. Wissenschaft) identifizieren.' },
            { term: 'Stanford-Prison-Experiment', def: 'Zimbardos 1971 abgebrochene Gefängnissimulation; heute wissenschaftlich stark kritisiert wegen aktiver Regieanweisungen und fehlender Replizierbarkeit.' },
            { term: 'Zivilcourage', def: 'Mutiges, wertegeleitetes Einstehen und Widersprechen gegenüber unfairem Autoritäts- oder Gruppendruck.' },
          ],
          bites: [
            {
              title: 'Stanley Milgram (1963): Nicht Sadismus, sondern schrittweise Situation',
              text: 'Die Schocks bei Milgram waren unecht (der „Schüler“ war Schauspieler) — doch für die Versuchspersonen wirkten sie erschreckend real. Warum gingen dennoch **65 %** bis 450 V? Vier psychologische Hebel griffen ineinander: (1) **Legitime Autorität** (Yale University, weißer/grauer Kittel), (2) **Schrittweise Eskalation** (in winzigen 15-Volt-Schritten — „Salamitaktik“), (3) **Verantwortungsabgabe** („Ich übernehme die volle Verantwortung“ → *Agentischer Zustand*) und (4) **räumliche Distanz** zum Opfer. Als Milgram die Bedingungen veränderte, brachen die Zahlen massiv ein: Befehle per Telefon → **21 %**; zwei andere Teilnehmende verweigerten → nur noch **10 %**!',
              analogy: 'Wie ein Frosch auf einer schrittweisen Rampe: Niemand wäre sofort bei 450 V eingestiegen — aber jeder nächste 15-Volt-Schritt schien kaum größer als der vorige.',
              takeaway: 'Milgrams wichtigste Botschaft ist nicht „Alle Menschen gehorchen blind“, sondern: **Situative Rahmenbedingungen** (Distanz, Autoritäts-Symbole, kleine Schritte, Vorbilder) entscheiden massiv mit!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Veränderung in Milgrams Experiment senkte die Gehorsamsrate am dramatischsten (auf nur noch 10 %)?',
                options: [
                  'Wenn das Experiment im Sommer statt im Winter stattfand',
                  'Wenn zwei eingeweihte Mitspieler neben der Versuchsperson offen den Gehorsam verweigerten',
                  'Wenn die Versuchspersonen besonders hohe Schulabschlüsse hatten',
                ],
                correct: 1,
                why: 'Genau wie bei Asch wirken mutige Vorbilder befreiend: Sobald zwei andere „Nein!“ sagten, stiegen 90 % der Teilnehmenden ebenfalls aus!',
              },
            },
            {
              title: 'Das Stanford-Prison-Experiment (1971) — und seine moderne Entzauberung',
              text: 'Jahrzehntelang galt **Philip Zimbardos Stanford-Prison-Experiment (SPE)** als Beweis, dass normale Studierende allein durch Uniformen und Rollen („Wärter“ vs. „Gefangene“) binnen Tagen automatisch zu Sadisten würden. Doch Archivfunde von **Thibault Le Texier (2018)** sowie Replikationsversuche (**BBC Prison Study**, Haslam & Reicher) haben dieses Bild grundlegend korrigiert: (1) Zimbardo und sein Team **coachten** die Wärter aktiv, „hart und einschüchternd“ zu sein (kein spontanes Verhalten!), (2) mindestens ein „Nervenzusammenbruch“ eines Gefangenen war laut Interview gespielt, um früher für eine Prüfung nach Hause zu dürfen, und (3) die Ausschreibung zog gezielt Personen an, die an einer „Gefängnisstudie“ interessiert waren (Selbstselektion).',
              contrast: {
                myth: '„Gib einem normalen Menschen eine Uniform und Macht — und er wird automatisch und hilflos zum Tyrannen (Luzifer-Effekt).“',
                reality: 'Rollen allein machen niemanden automatisch grausam! Erst aktive Ermutigung durch Führungskräfte, fehlende Kontrolle und die Identifikation mit einer Gruppe/Ideologie (**Engagierte Gefolgschaft**) enthemmen Verhalten.',
                why: 'Die kritische Einordnung des SPE ist ein Paradebeispiel für echte Wissenschaft: Fehlerhafte Klassiker werden korrigiert, statt blind weiterzitiert.',
              },
              takeaway: 'Rollen sind keine willenlose Magie — Menschen bleiben moralisch handlungsfähig, werden aber stark durch aktive Führung, Normen und fehlende Aufsicht geprägt.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Neuere Archivauswertungen zum Stanford-Prison-Experiment zeigen, dass die Versuchsleitung die „Wärter“ aktiv zu hartem Verhalten anleitete, statt nur neutral zuzuschauen.',
                answer: true,
                why: 'Richtig! Tonbandaufnahmen aus dem Stanford-Archiv belegen klare Regieanweisungen — das entkräftet die These einer rein automatischen „Rollen-Verwandlung“.',
              },
            },
            {
              title: 'Schutz vor fragwürdiger Autorität: Engagierte Gefolgschaft & Zivilcourage',
              text: 'In einer ethisch entschärften Teilreplikation (bis 150 V) fand **Jerry Burger (2009)** immer noch eine erschreckend ähnliche Quote wie Milgram (70 % vs. 82,5 % bis 150 V). Neuere Forscher (**Alex Haslam & Stephen Reicher**) zeigten jedoch: Bei Milgram wirkte der vierte Satz (*„Sie haben keine andere Wahl, Sie MÜSSEN weitermachen!“*) **nicht** — dann brachen fast alle ab! Wirksam waren nur die Sätze, die an das **gemeinsame edle Ziel** (*„Das Experiment verlangt es“*) appellierten (**Engagierte Gefolgschaft**). Wie schützt du dich im Job und Alltag? (1) **Stopp-Kriterium vorab definieren** (gegen Salamitaktik), (2) **Verantwortung nie wegdelegieren**, (3) **4-Augen-Prinzip / unabhängigen Zeugen** hinzuziehen.',
              analogy: 'Wie die Checkliste im Cockpit: Auch der Co-Pilot hat die ausdrückliche Pflicht, dem Kapitän zu widersprechen, wenn Instrumente Gefahr zeigen (**Crew Resource Management**).',
              takeaway: 'Blinde Autorität bricht zusammen, sobald wir unsere eigene Verantwortung behalten, frühe Grenzen ziehen und Widerspruch zur Kultur machen.',
              check: {
                type: 'choice',
                q: 'Was überraschte Forschende bei der genauen Auswertung von Milgrams vier Standard-Aufforderungen an die Versuchspersonen?',
                options: [
                  'Der schärfste Befehl („Sie haben keine andere Wahl, Sie müssen weitermachen!“) führte fast immer zum sofortigen Abbruch statt zu Gehorsam',
                  'Je lauter der Versuchsleiter schrie, desto höher war der Gehorsam',
                  'Alle vier Aufforderungen wirkten exakt gleich stark',
                ],
                correct: 0,
                why: 'Reiner Zwang löst Widerstand (Reaktanz) aus! Gefährlich ist vor allem **engagierte Gefolgschaft**, wenn man sich mit dem vermeintlich „höheren Zweck“ der Autorität identifiziert.',
              },
            },
          ],
          figures: [
            {
              caption: 'Milgrams Gehorsamsraten (Anteil bis 450 V) hängen extrem von den situativen Bedingungen ab.',
              diagram: {
                type: 'bars',
                title: 'Milgram-Experiment: Gehorsam bis 450 V (%)',
                unit: '%',
                bars: [
                  { label: 'Standard (Yale)', value: 65 },
                  { label: 'Schlichtes Bürogebäude', value: 48 },
                  { label: 'Opfer im selben Raum', value: 40 },
                  { label: 'Befehle per Telefon', value: 21 },
                  { label: '2 Verweigerer dabei', value: 10 },
                ],
              },
            },
            {
              caption: 'Wissenschaftlicher Fortschritt: Wie die moderne Psychologie Milgram und das Stanford-Prison-Experiment heute einordnet.',
              diagram: {
                type: 'compare',
                title: 'Altes Lehrbuchbild vs. Moderne Einordnung',
                columns: [
                  { title: 'Vereinfachter Mythos', items: ['„Menschen gehorchen blind wie Roboter“', '„Uniform/Rolle macht automatisch böse“', '„SPE war ein neutrales Natur-Experiment“'] },
                  { title: 'Aktueller Forschungsstand', items: ['Engagierte Gefolgschaft statt blindem Reflex', 'SPE-Wärter wurden aktiv angeleitet (Le Texier)', 'Vorbilder & Nähe senken Gehorsam massiv'] },
                ],
              },
            },
          ],
          example: {
            problem: 'In einem Praktikum bittet dich dein sehr angesehener Abteilungsleiter freundlich: „Für den wichtigen Förderantrag runden wir die Umfragewerte leicht nach oben — machen alle so, ich übernehme natürlich die volle Verantwortung!“ Welche zwei Milgram-Mechanismen wirken hier und wie reagierst du?',
            steps: [
              'Mechanismen erkennen: (1) Legitime Autorität + „höherer Zweck“ (Förderantrag fürs Team → Engagierte Gefolgschaft), (2) Verantwortungsabgabe („ich übernehme die Verantwortung“) + (3) kleiner Einstiegsschritt („nur leicht runden“).',
              'Eigene Verantwortung behalten: Du erkennst, dass „nur leicht runden“ der erste 15-Volt-Schritt auf einer schiefen Ebene ist.',
              'Sachlich & klar abgrenzen (ohne persönlichen Angriff): „Mir ist wichtig, dass der Förderantrag jeder späteren Prüfung standhält. Ich trage die originalen Zahlen ein und füge eine transparente Fußnote zur Methodik hinzu — dann sind wir beide rechtlich und fachlich auf der sicheren Seite.“',
              'Absicherung: Falls Druck bleibt, zweites Paar Augen (z. B. Compliance/Projektleitung) hinzuziehen.',
            ],
            answer: 'Früh beim ersten kleinen Schritt stoppen, eigene Verantwortung behalten und sachlich auf Integrität bestehen!',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'estimate',
              afterBite: 0,
              prompt: 'Wie viel **Prozent** der Teilnehmenden gingen in Stanley Milgrams klassischer Yale-Standardbedingung (1963) bis zur maximalen Stufe von 450 Volt?',
              min: 0,
              max: 100,
              step: 5,
              unit: '%',
              answer: 65,
              tolerance: 8,
              hints: ['Es waren 26 von 40 Teilnehmenden — also fast zwei Drittel!'],
              explain: '65 % (26 von 40) gingen in der Standardbedingung bis 450 V — weit über der Prognose der Psychiater (~1 %).',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Was verstärkt problematischen Autoritätsgehorsam — und was schwächt ihn deutlich ab? Ordne zu!',
              groups: ['Verstärkt Gehorsam', 'Schwächt Gehorsam ab'],
              items: [
                { text: 'Winzige, schrittweise Eskalation (z. B. 15-Volt-Schritte / Salamitaktik)', group: 0 },
                { text: 'Zwei Kolleg:innen im Raum verweigern offen die fragwürdige Anweisung', group: 1 },
                { text: 'Die Autoritätsperson sagt beruhigend: „Ich übernehme die alleinige Verantwortung.“', group: 0 },
                { text: 'Direkter Blickkontakt und räumliche Nähe zu der betroffenen Person', group: 1 },
                { text: 'Die Autoritätsperson ist nicht physisch anwesend, sondern ruft nur an', group: 1 },
                { text: 'Starkes Gefühl, für ein „höheres Ziel“ einer angesehenen Institution zu handeln', group: 0 },
              ],
              hints: ['Nähe zum Opfer, Ferne zur Autorität und mutige Vorbilder brechen Gehorsam!'],
              explain: 'Milgrams Variationen beweisen, dass kleine situative Änderungen die Gehorsamsrate von 65 % auf bis zu 10 % drücken können.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              sourceTitle: 'Magazin-Kommentar zum Stanford-Prison-Experiment (Faktencheck)',
              prompt: 'Prüfe diesen kurzen Artikel! Markiere die **widerlegten Mythen** und die **wissenschaftlich belegten Kritikpunkte** am Stanford-Prison-Experiment.',
              tags: [
                { id: 'mythos', label: 'Widerlegter Mythos', color: '#e11d48' },
                { id: 'kritik', label: 'Belegte Kritik (Fakt)', color: '#059669' },
              ],
              markup:
                'Lange hieß es, [[jede normale Person verwandle sich allein durch eine Uniform automatisch in einen grausamen Tyrannen|mythos|Die „automatische Rollen-Magie“ ist empirisch nicht haltbar]]. Neuere Archivfunde von Thibault Le Texier belegen jedoch: [[Die Versuchsleitung instruierte die Wärter aktiv, streng und einschüchternd aufzutreten|kritik|Durch Original-Tonbänder belegte Regieanweisungen]]. Zudem [[meldeten sich über die Zeitungsanzeige vor allem Personen mit spezifischer Neigung für eine Gefängnisstudie|kritik|Selbstselektion verzerrte die Stichprobe]]. Trotzdem behaupten manche Blogs noch heute, [[das Experiment sei völlig ohne Einflussnahme der Forschenden abgelaufen|mythos|Widerlegt: Zimbardo spielte selbst die Rolle des Gefängnisdirektors und griff aktiv ein]].',
              hints: ['Automatische Rollen-Magie & Neutralität der Leitung = Mythos; aktive Anleitung & Selbstselektion = belegte Kritik.'],
              explain: 'Gute Psychologie unterscheidet sorgfältig zwischen dramatischen Anekdoten und sauber replizierbaren Befunden.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den wissenschaftlichen Fehlschluss in diesem Vortrag über Autorität und Rollen.',
              steps: [
                'Stanley Milgram zeigte 1963, dass situative Faktoren wie schrittweise Eskalation und Verantwortungsabgabe extremen Einfluss auf Gehorsam haben.',
                'In einer Teilreplikation bis 150 Volt fand Jerry Burger (2009) immer noch ähnlich hohe Gehorsamswerte.',
                'Daraus und aus dem Stanford-Prison-Experiment folgt unausweichlich: Menschen haben in Rollen keinen freien Willen mehr und verwandeln sich bei jedem Befehl sofort in willenlose Werkzeuge.',
              ],
              errorIndex: 2,
              fixes: [
                'Falscher Fatalismus! Auch bei Milgram verweigerten 35 % (und mit Vorbildern sogar 90 %), reiner Befehlszwang löste Abbrüche aus, und beim SPE gab es aktive Regieanweisungen statt automatischer Rollen-Magie.',
                'Milgram hat sein Experiment in Wirklichkeit nie durchgeführt.',
                'Jerry Burger untersuchte 2009 ausschließlich Grundschulkinder.',
              ],
              correctFix: 0,
              hints: ['Überprüfe, ob „kein freier Wille“ und „sofort willenlos“ zu den echten Zahlen und modernen Erkenntnissen passen!'],
              explain: 'Sozialer Druck ist mächtig, aber niemals schicksalhaft — genau deshalb sind Zivilcourage, klare Grenzen und Kontrollstrukturen so wirksam.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Milgram, das Stanford-Prison-Experiment und Zivilcourage sind wissenschaftlich fundiert?',
              options: [
                'Bei Milgram sank die Gehorsamsrate deutlich, sobald das Opfer näher rückte oder andere Teilnehmende offen verweigerten.',
                'Das Konzept der „Engagierten Gefolgschaft“ (Haslam & Reicher) erklärt Gehorsam stärker über Identifikation mit einer Autorität und ihrem Ziel als über blindes Befolgen.',
                'Archivanalysen (Le Texier) zeigen, dass das Stanford-Prison-Experiment methodisch stark verzerrt war (u. a. durch aktive Anleitung der Wärter).',
                'Da 65 % bei Milgram bis 450 V gingen, hat Widerspruch gegen Vorgesetzte in Organisationen keinerlei Wirkung.',
              ],
              correct: [0, 1, 2],
              hints: ['Gerade die Vorbild-Bedingung (nur 10 % Gehorsam!) beweist, wie enorm wirksam offener Widerspruch ist!'],
              explain: 'Wissenschaftliche Genauigkeit schützt vor Zynismus — und zeigt konkrete Hebel für ethisches Handeln in Organisationen.',
            },
          ],
        }),
      },
      {
        id: 'spso-l6',
        title: 'Verantwortung in Gruppen: Bystander-Effekt, Social Loafing & Groupthink',
        goal: 'Verantwortungsdiffusion und pluralistische Ignoranz in Notfällen durchbrechen, Social Loafing im Team stoppen und Groupthink mit klaren Entscheidungsregeln verhindern.',
        set: makeSet('spso-l6-set', now, {
          kind: 'general',
          topic: 'Bystander-Effekt, Social Loafing & Groupthink',
          intro: '„Viele Köche verderben den Brei“ — oder lassen in einem echten Notfall einfach alle den anderen den Vortritt. Warum Gruppen manchmal überraschend träge oder blind werden, und wie du das umdrehst!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Alarm im Team & auf dem Platz',
            role: 'Gruppendynamik-Retter:in',
            setting: 'Zuerst bricht jemand auf einem vollen Bahnhofsvorplatz zusammen — und eine Stunde später steuert dein Projektteam blind in eine Fehlentscheidung.',
            goal: 'Entschärfe Bystander-Effekt, Social Loafing und Groupthink mit präzisen sozialpsychologischen Gegenmitteln.',
          },
          hook: {
            title: 'Das Rauch-im-Raum-Experiment (Latané & Darley, 1968)',
            text: 'Studierende füllten in einem Raum Fragebögen aus. Plötzlich drang dichter weißer Rauch durch einen Lüftungsschlitz! Wenn eine Person **allein** im Raum war, meldeten **75 %** den Rauch binnen Minuten. Wie viel Prozent meldeten den Rauch, als zwei unbeteiligte (ruhig bleibende) Mitspieler mit im Raum saßen?',
            check: {
              type: 'choice',
              q: 'Wie viel Prozent der Versuchspersonen meldeten den Rauch, wenn zwei weitere Personen ruhig sitzen blieben?',
              options: [
                'Fast 100 % — in einer Gruppe ist man mutiger',
                'Ebenfalls rund 75 % — Rauch ist schließlich eindeutig gefährlich',
                'Nur noch 10 % — neun von zehn blieben im verrauchten Raum sitzen!',
              ],
              correct: 2,
              why: 'Nur **10 %**! Weil die anderen ruhig blieben, deutete jeder die Lage als harmlos (**Pluralistische Ignoranz**) — ein erschreckender Beleg für den **Bystander-Effekt**.',
            },
          },
          glossary: [
            { term: 'Bystander-Effekt', def: 'Zuschauereffekt: Je mehr unbeteiligte Personen bei einem Notfall anwesend sind, desto geringer ist die Wahrscheinlichkeit, dass eine einzelne Person hilft.' },
            { term: 'Verantwortungsdiffusion', def: 'Das Gefühl von Zuständigkeit verteilt sich auf alle Anwesenden („Irgendjemand wird schon anrufen“).' },
            { term: 'Pluralistische Ignoranz', def: 'Alle beobachten die ruhigen Gesichter der anderen und schließen fälschlich: „Wenn keiner reagiert, ist es wohl kein echter Notfall.“' },
            { term: 'Social Loafing', def: 'Soziales Faulenzen (Ringelmann-Effekt): Geringerer individueller Einsatz, wenn die eigene Leistung in einer Gruppenleistung untergeht.' },
            { term: 'Groupthink', def: 'Gruppendenken (Irving Janis): Übertriebenes Harmonie- und Einigkeitsstreben unterdrückt realistische Kritik und führt zu schweren Fehlentscheidungen.' },
          ],
          bites: [
            {
              title: 'Der Bystander-Effekt (Darley & Latané): 5 Schritte zur Hilfe — und der 1-Satz-Ausweg',
              text: 'Nach dem Rauch- und dem Epilepsie-Experiment (1968) beschrieben **John Darley & Bibb Latané** drei Bremsen in Menschenmengen: (1) **Pluralistische Ignoranz** (alle schauen cool, also denkt jeder „falscher Alarm“), (2) **Verantwortungsdiffusion** („jemand anderes ruft sicher 112“) und (3) **Bewertungsangst** (Angst, sich zu blamieren). Damit Hilfe gelingt, müssen **5 Schritte** durchlaufen werden: Bemerken → als Notfall deuten → Verantwortung übernehmen → Wissen, wie man hilft → Handeln. *Hinweis aus moderner Forschung (Philpot et al., 2020):* Bei klaren, gefährlichen Konflikten in der Öffentlichkeit greift meist mindestens *eine* Person aus einer großen Menge ein — doch für **dich** als Einzelperson bleibt der goldene Notfall-Satz unverzichtbar: **„Sie in der roten Jacke — rufen Sie jetzt bitte 112!“**',
              analogy: '„Kann mal irgendwer helfen?“ verpufft im Nebel — eine direkte Ansprache mit Blickkontakt schaltet Verantwortungsdiffusion sofort ab!',
              takeaway: 'In jedem Notfall die Diffusion sofort brechen: Blickkontakt, Kleidung nennen, konkreten Einzelauftrag geben!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Jemand sackt am Bahnsteig zusammen, 15 Menschen stehen unsicher herum. Welcher Satz durchbricht den Bystander-Effekt am wirksamsten?',
                options: [
                  '„Hallo, kann hier vielleicht irgendjemand mal den Notarzt rufen?“',
                  '„Sie mit dem grünen Rucksack, wählen Sie bitte jetzt 112 und sagen Sie mir Bescheid, wenn Sie durchgekommen sind!“',
                  'Erst still abwarten, ob jemand anderes medizinische Erfahrung hat',
                ],
                correct: 1,
                why: 'Direkte, persönliche Adressierung hebt die Verantwortungsdiffusion sofort auf und signalisiert allen anderen eindeutig: Das ist ein echter Notfall!',
              },
            },
            {
              title: 'Social Loafing (Ringelmann-Effekt): Wenn Leistung in der Gruppe versickert',
              text: 'Schon 1913 maß der Agraringenieur **Max Ringelmann** beim Tauziehen: Zogen 8 Menschen zusammen an einem Seil, brachte jede einzelne Person im Schnitt nur noch rund die Hälfte ihrer Einzelkraft auf! Spätere Experimente (Ingham et al., 1974 — mit verbundenen Augen, als Teilnehmende nur *glaubten*, andere zögen mit) bewiesen: Es war nicht nur schlechte Koordination, sondern **Social Loafing** (soziales Faulenzen). Sobald der eigene Beitrag im Gesamtergebnis anonym untergeht, fahren Menschen unbewusst ihre Anstrengung herunter. Das Gegenmittel ist simpel: **Individuelle Beiträge sichtbar machen**, klare Zuständigkeiten vergeben und sinnvolle, kleine Teams (3–5 Personen) bilden!',
              pitfall: 'Social Loafing ist oft keine bewusste „Faulheit“ — viele fürchten auch den „Sucker-Effekt“ (nicht der einzige Dumme sein zu wollen, der schuftet, während andere sich ausruhen).',
              takeaway: 'Sichtbare Einzelverantwortung + kleine Teams + klare Teilziele machen Social Loafing praktisch unmöglich.',
              check: {
                type: 'tf',
                statement: 'Social Loafing tritt besonders stark auf, wenn individuelle Beiträge in einer Gruppenaufgabe nicht einzeln erkennbar sind.',
                answer: true,
                why: 'Exakt! Sobald jede Person ein klar sichtbares Arbeitspaket trägt, verschwindet der Social-Loafing-Effekt weitgehend.',
              },
            },
            {
              title: 'Groupthink (Irving Janis): Wenn Harmonie-Sucht Katastrophen erzeugt',
              text: 'Der Sozialpsychologe **Irving Janis** (1972) analysierte historische Fehlentscheidungen (z. B. Schweinebucht-Invasion, später auch die Challenger-Katastrophe) und prägte den Begriff **Groupthink**: In stark zusammengeschweißten, isolierten Gruppen mit dominanter Führung wird **Einigkeit wichtiger als Wahrheit**. Typische Symptome: Unverwundbarkeits-Illusion, Abwertung von Kritikern, **Selbstzensur** und „Gedankenwächter“, die Warnungen abblocken. Die vier bewährten Gegenmittel: (1) **Führung nennt ihre Meinung erst ganz zum Schluss**, (2) ein rotierender **Advocatus Diaboli** (Teufelsadvokat) sucht gezielt Gegenargumente, (3) **Premortem-Analyse** („Stellt euch vor, das Projekt ist in 6 Monaten krachend gescheitert — warum?“), (4) **anonyme Vorab-Abstimmung**.',
              analogy: 'Groupthink ist wie eine Echokammer im eigenen Konferenzraum — der Advocatus Diaboli öffnet gezielt ein Fenster nach draußen.',
              takeaway: 'Harmonie ohne Widerspruch ist kein Zeichen für ein starkes Team, sondern ein Frühwarnsignal für Groupthink!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was ist das Ziel einer **Premortem-Analyse** gegen Groupthink?',
                options: [
                  'Erst nach einem Scheitern einen Schuldigen zu finden',
                  'Vor der Entscheidung so zu tun, als sei das Projekt bereits gescheitert, damit alle angstfrei mögliche Fehlerquellen benennen',
                  'Alle kritischen Stimmen vorab aus dem Meeting auszuschließen',
                ],
                correct: 1,
                why: 'Die Premortem-Technik (Gary Klein) macht Kritik sozial erwünscht — plötzlich ist das Finden von Risiken ein Gewinn fürs Team statt Nestbeschmutzung!',
              },
            },
          ],
          figures: [
            {
              caption: 'Das 5-Stufen-Interventionsmodell nach Latané & Darley (1970): An jeder Schwelle kann Hilfe scheitern.',
              diagram: {
                type: 'flow',
                title: 'Latané & Darley: 5 Schritte bis zur Hilfe',
                steps: ['1. Ereignis bemerken', '2. Als Notfall deuten', '3. Verantwortung übernehmen', '4. Hilfe-Weg wissen', '5. Konkret handeln'],
                highlight: '3. Verantwortung übernehmen',
              },
            },
            {
              caption: 'Die drei großen Gruppen-Fallen und ihr jeweils wirksamstes Gegenmittel.',
              diagram: {
                type: 'compare',
                title: '3 Gruppen-Fallen & Gegenmittel',
                columns: [
                  { title: 'Bystander-Effekt', items: ['Diffusion & pluralist. Ignoranz', 'Keiner macht den 1. Schritt', 'Fix: 1 Person direkt ansprechen'] },
                  { title: 'Social Loafing', items: ['Anonyme Gruppenleistung', 'Einsatz sinkt unbewusst', 'Fix: Sichtbare Teilpakete'] },
                  { title: 'Groupthink', items: ['Harmonie > Realitätscheck', 'Selbstzensur bei Kritik', 'Fix: Advocatus Diaboli & Premortem'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Du leitest ein 6-köpfiges Produktteam, das bisher immer super harmonisch war. Morgen entscheidet ihr über ein großes, teures Feature, das du selbst toll findest. Wie gestaltest du das Meeting, um sowohl **Social Loafing** als auch **Groupthink** zu verhindern?',
            steps: [
              'Vorab gegen Groupthink: Du hältst deine eigene Begeisterung bewusst zurück, bis alle anderen gesprochen haben.',
              'Premortem + Advocatus Diaboli: Jedes Teammitglied schreibt zuerst 3 Minuten still auf, warum das Feature scheitern könnte; eine Person übernimmt rotierend die Rolle des Advocatus Diaboli.',
              'Anonyme Bewertung: Vor der offenen Diskussion schätzt jeder anonym die Erfolgschance (1–10) ein.',
              'Gegen Social Loafing in der Umsetzung: Falls das Feature beschlossen wird, erhält jede Person ein klar abgegrenztes, sichtbares Teilpaket mit eigenem Namen und Termin.',
            ],
            answer: 'Späte Chef-Meinung + Premortem + Advocatus Diaboli stoppen Groupthink; klare Einzelpakete verhindern Social Loafing.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe die 5 Schritte des Notfall-Interventionsmodells nach Latané & Darley in die richtige Reihenfolge.',
              items: [
                'Das ungewöhnliche Ereignis überhaupt bemerken',
                'Die Situation eindeutig als echten Notfall interpretieren',
                'Persönliche Verantwortung für Hilfe übernehmen',
                'Entscheiden, welche konkrete Hilfe möglich und sinnvoll ist',
                'Die Entscheidung tatsächlich in Handlung umsetzen',
              ],
              hints: ['Vom ersten Wahrnehmen über Deuten und Verantwortung bis zum konkreten Tun.'],
              explain: 'An jedem der 5 Schritte kann der Bystander-Effekt blockieren — gezieltes Ansprechen überwindet Schritt 2 und 3 sofort.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Welches Gruppenphänomen wirkt hier? Ordne jede Alltagsszene exakt zu!',
              groups: ['Bystander-Effekt', 'Social Loafing', 'Groupthink'],
              items: [
                { text: 'Auf einer belebten Einkaufsstraße liegt ein Mann reglos auf einer Bank; 20 Passanten schauen kurz und gehen weiter, weil niemand stehen bleibt.', group: 0 },
                { text: 'Bei einer Gruppen-Hausarbeit ohne klare Kapitel-Zuordnung recherchiert ein Mitglied nur halb so gründlich wie bei Einzelarbeiten.', group: 1 },
                { text: 'Ein eingeschworenes Vorstandsteam winkt eine riskante Übernahme begeistert durch und tut Bedenken der Finanzprüfer als „Pessimismus“ ab.', group: 2 },
                { text: 'Im Seminar schrillt ein leiser Feueralarm; weil alle anderen entspannt weiterschreiben, bleibt auch Clara sitzen.', group: 0 },
                { text: 'Beim gemeinsamen Brainstorming-Dokument ohne Namenszuordnung tragen drei Personen deutlich weniger Ideen bei als allein.', group: 1 },
              ],
              hints: ['Notfall + viele Zeugen = Bystander; weniger Einsatz bei anonymer Teamarbeit = Social Loafing; blinde Harmonie = Groupthink.'],
              explain: 'Sobald du das Muster benennen kannst, hast du das passende Gegenmittel sofort griffbereit.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den fatalen Fehler in der Planung dieses strategischen Entscheider-Meetings.',
              steps: [
                'Ein Start-up plant einen riskanten Markteintritt in drei neue Länder gleichzeitig.',
                'Zu Beginn verkündet der charismatische Gründer: „Ich bin 100 % überzeugt, das wird unser Durchbruch — wer Zweifel hat, glaubt wohl nicht an unsere Vision!“',
                'Um Zeit zu sparen, lädt er keine externen Berater ein und bittet um sofortige offene Zustimmung — ein super-effizientes Meeting ohne lästige Diskussionen!',
              ],
              errorIndex: 2,
              fixes: [
                'Das ist ein Lehrbuch-Rezept für Groupthink! Vorab-Festlegung der Leitung, moralischer Druck gegen Zweifler und Ausschluss externer Kritik produzieren gefährliche Blindflüge.',
                'Gründer sollten Entscheidungen immer ganz ohne Team treffen.',
                'Externe Perspektiven erhöhen grundsätzlich das Risiko von Groupthink.',
              ],
              correctFix: 0,
              hints: ['Welche drei klassischen Zutaten von Groupthink kommen in Schritt 2 und 3 zusammen?'],
              explain: 'Starke Führungskräfte schätzen unbequeme Fragen früh — denn teure Fehler nach dem Launch sind weit schmerzhafter als 20 Minuten kritische Debatte.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die drei zentralen Fachbegriffe zu Gruppendynamik und Verantwortung.',
              text: 'Wenn bei einem Notfall jeder denkt „Jemand anderes hilft schon“, wirkt {{1}}; schauen alle ruhig weg und deuten es deshalb als harmlos, spricht man von {{2}}; im Team hilft ein rotierender {{3}} gegen Groupthink.',
              gaps: [['Verantwortungsdiffusion'], ['pluralistischer Ignoranz', 'pluralistische Ignoranz'], ['Advocatus Diaboli', 'Teufelsadvokat']],
              distractors: ['Social Loafing', 'Selbstkundgabe'],
              hints: ['Diffusion der Verantwortung + „Ignoranz“ vieler + lateinischer Begriff für den „Anwalt des Teufels“.'],
              explain: 'Wer diese drei Begriffe kennt, durchschaut träge Mengen und blinde Konferenzräume sofort.',
            },
            {
              type: 'scenario',
              prompt: 'Doppel-Einsatz: Erst Notfall auf dem vollen Campus-Platz, dann drohendes Groupthink im Projekt-Ausschuss. Handle klug!',
              start: 'b1',
              meters: [
                { id: 'sicherheit', label: 'Hilfe & Risikoklarheit', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'fuehrung', label: 'Soziale Wirksamkeit', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'b1',
                  text: 'Auf dem belebten Bahnhofsvorplatz stürzt ein Radfahrer heftig und bleibt benommen liegen. Etwa 15 Passanten bleiben zögernd stehen, schauen sich gegenseitig an — niemand bewegt sich.',
                  choices: [
                    {
                      text: 'Ich gehe sofort hin, schaue eine Person gezielt an und sage klar: „Sie in der gelben Jacke, rufen Sie bitte jetzt 112 an und nennen Sie den Bahnhofsvorplatz — ich kümmere mich um den Verletzten!“',
                      next: 'b2_meeting',
                      score: 2,
                      feedback: 'Perfekt! Du durchbrichst Pluralistische Ignoranz UND Verantwortungsdiffusion in einem einzigen Satz!',
                      effects: { sicherheit: 35, fuehrung: 25 },
                    },
                    {
                      text: 'Ich rufe vage in die Menge: „Hey, könnte bitte irgendwer mal schauen, ob man einen Krankenwagen braucht?“ und warte erst mal ab.',
                      next: 'b2_late',
                      score: 0,
                      feedback: 'Niemand fühlt sich persönlich angesprochen — kostbare Minuten verstreichen durch Verantwortungsdiffusion.',
                      effects: { sicherheit: -15, fuehrung: -15 },
                    },
                  ],
                },
                {
                  id: 'b2_meeting',
                  text: 'Der Rettungsdienst trifft schnell ein — großartig! Eine Stunde später im Projekt-Ausschuss will dein sehr harmonisches Team ohne Prüfung 50.000 € in eine einzige Werbeagentur stecken. Der Leiter sagt begeistert: „Sind wir uns alle einig? Super!“ Wie verhinderst du Groupthink?',
                  choices: [
                    {
                      text: 'Ich schlage ein kurzes 5-Minuten-Premortem vor: „Super Energie! Bevor wir 50.000 € freigeben: Spielen wir kurz durch, woran der Deal in 6 Monaten scheitern könnte — ich übernehme gern den Advocatus Diaboli!“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Genial! Du schützt das Team vor Groupthink, ohne gegen Personen zu schießen — zwei versteckte Vertragsklauseln fallen sofort auf!',
                      effects: { sicherheit: 30, fuehrung: 25 },
                    },
                    {
                      text: 'Ich nicke einfach mit, weil der Leiter so überzeugt ist und ich die gute Stimmung nicht gefährden will.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Im Notfall super reagiert, aber im Meeting hat Groupthink durch Selbstzensur zugeschlagen.',
                      effects: { sicherheit: -20, fuehrung: -10 },
                    },
                  ],
                },
                {
                  id: 'b2_late',
                  text: 'Erst nach zwei langen Minuten geht endlich jemand hin und wählt 112. Aufgewühlt gehst du in dein Projekt-Meeting, wo alle ohne Risikoprüfung 50.000 € freigeben wollen. Was tust du jetzt?',
                  choices: [
                    {
                      text: 'Diesmal handle ich sofort aktiv: Ich bitte um eine anonyme 2-Minuten-Risikoabfrage und übernehme freiwillig die Rolle des Advocatus Diaboli.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Stark dazugelernt! Deine Intervention rettet das Projekt vor einem teuren Schnellschuss.',
                      effects: { sicherheit: 30, fuehrung: 25 },
                    },
                    {
                      text: 'Ich bleibe auch hier still — die anderen werden schon geprüft haben.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Zweimal Verantwortungsdiffusion & Groupthink — beides hätte durch eine klare Einzelinitiative verhindert werden können.',
                      effects: { sicherheit: -20, fuehrung: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Herausragend! Du hast sowohl auf offener Straße als auch im Konferenzraum die unsichtbaren Fallen der Gruppendynamik souverän geknackt.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Lernerfahrung: Ein klarer Satz mit direkter Ansprache und ein kurzes Premortem bewirken in Gruppen wahre Wunder.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Verantwortungsdiffusion und Groupthink haben übernommen. Starte noch einmal und ergreife in beiden Szenen gezielt die Initiative!',
                  choices: [],
                },
              ],
              hints: ['Notfall: Eine Person konkret mit Blickkontakt/Kleidung ansprechen! Meeting: Premortem + Advocatus Diaboli statt schweigendem Nicken!'],
              explain: 'Ob Bahnhofsvorplatz oder Meetingraum: Eine einzelne Person, die Verantwortung übernimmt oder klug Kritik strukturiert, verändert das ganze System.',
            },
          ],
        }),
      },
    ],
    test: makeSet('spso-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest: Gruppendynamik, Konformität & Autorität',
      intro: 'Überprüfe dein Wissen zu Asch, Sherif, Milgram, dem Stanford-Prison-Experiment, Bystander-Effekt, Social Loafing und Groupthink.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes Experiment oder Phänomen dem exakten sozialpsychologischen Konzept zu.',
          groups: ['Normativer Einfluss (Asch)', 'Bystander-Effekt (Latané & Darley)', 'Social Loafing (Ringelmann)', 'Groupthink (Janis)'],
          items: [
            { text: 'Eine Person nennt eine offensichtlich falsche Linie, um vor sieben anderen nicht als Außenseiter zu gelten.', group: 0 },
            { text: 'Neun von zehn Personen bleiben trotz Rauch im Raum sitzen, weil zwei andere ruhig weiterarbeiten.', group: 1 },
            { text: 'Im großen Seilzieh-Team bringt jede Person pro Kopf deutlich weniger Zugkraft auf als allein.', group: 2 },
            { text: 'Ein eingeschworenes Gremium schließt kritische Stimmen aus, um seine einmütige Entscheidung nicht zu gefährden.', group: 3 },
          ],
          hints: ['Linien = Asch; Rauch/Notfall = Bystander; Seilziehen = Ringelmann/Social Loafing; Harmonie-Blindflug = Groupthink.'],
        },
        {
          type: 'order',
          prompt: 'Sortiere diese Bedingungen aus dem Milgram-Experiment von der **höchsten** bis zur **niedrigsten** Gehorsamsrate (Anteil bis 450 V).',
          items: [
            'Standardbedingung an der Yale University (65 %)',
            'Versuch in einem schlichten Bürogebäude (48 %)',
            'Autoritätsperson gibt Anweisungen nur per Telefon (21 %)',
            'Zwei Mitspieler verweigern offen den Gehorsam (10 %)',
          ],
          hints: ['Je mehr Status/Nähe der Autorität, desto höher; mutige Vorbilder drücken den Gehorsam am tiefsten!'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den sachlichen Fehler in dieser Zusammenfassung zu Konformität und Autorität.',
          steps: [
            'Bei Asch senkte schon ein einziger Verbündeter die Konformitätsquote von etwa 37 % auf rund 5 %.',
            'Neuere Archivfunde (Le Texier) zeigen, dass Wärter im Stanford-Prison-Experiment aktiv von der Versuchsleitung angeleitet wurden.',
            'Im Notfall durchbricht man den Bystander-Effekt am besten, indem man laut „Kann bitte irgendjemand helfen?“ in die Menge ruft.',
          ],
          errorIndex: 2,
          fixes: [
            'Ein allgemeines „Irgendjemand“ verstärkt sogar die Verantwortungsdiffusion — wirksam ist nur die direkte, persönliche Ansprache einer konkreten Person („Sie in der blauen Jacke, wählen Sie 112!“).',
            'Bei Asch erhöhte ein Verbündeter den Konformitätsdruck.',
            'Im Stanford-Prison-Experiment griff die Versuchsleitung zu keinem Zeitpunkt ein.',
          ],
          correctFix: 0,
          hints: ['Wie bricht man Verantwortungsdiffusion in einer Menschenmenge wirklich?'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die zwei zentralen Fachbegriffe gegen Gruppendenken und für Autoritätsforschung.',
          text: 'Gegen Groupthink hilft eine {{1}}-Analyse, bei der das Team vorab durchspielt, woran das Projekt gescheitert sein könnte; moderne Forschende wie Haslam und Reicher erklären Gehorsam bei Milgram als {{2}} Gefolgschaft.',
          gaps: [['Premortem', 'Pre-Mortem'], ['engagierte', 'engagierter']],
          distractors: ['Sunk-Cost', 'automatische'],
          hints: ['„Vor dem Tod“ (Lateinisch) + Gegenteil von „blinder“ Gefolgschaft.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Maßnahmen schützen Teams und Organisationen nachweislich vor Gruppendruck, Social Loafing und Groupthink?',
          options: [
            'Führungskräfte äußern ihre eigene Meinung bei wichtigen Entscheidungen erst ganz zum Schluss',
            'Anonyme Vorab-Abstimmungen oder schriftliches Risiko-Sammeln vor der offenen Debatte',
            'Klar sichtbare, individuell zugeordnete Teilverantwortungen statt anonymer Gruppenarbeit',
            'Alle abweichenden Meinungen als mangelnde Loyalität rügen, damit Entscheidungen schneller fallen',
          ],
          correct: [0, 1, 2],
          hints: ['Druck gegen Abweichler erzeugt genau das gefährliche Groupthink, das verhindert werden soll!'],
        },
      ],
    }),
    project: {
      title: 'Praxis-Projekt Stufe 2: Anti-Groupthink- & Zivilcourage-Playbook für dein Team',
      brief: 'Entwirf ein kompaktes, sofort nutzbares 1-Seiten-Regelwerk für ein reales Team (Studium, Verein oder Beruf), das Gruppendruck, Social Loafing und Groupthink systematisch verhindert.',
      steps: [
        'Entscheidungs-Protokoll gegen Konformität & Groupthink: Lege 4 verbindliche Spielregeln für wichtige Meetings fest (z. B. Reihenfolge der Meinungsäußerung, anonyme Vorab-Abfrage, rotierender Advocatus Diaboli, 5-Minuten-Premortem).',
        'Anti-Social-Loafing-Design: Beschreibe anhand eines konkreten Gruppenprojekts, wie du Aufgaben so zuschneidest, dass Einzelleistungen fair und sichtbar bleiben.',
        'Notfall- & Zivilcourage-Karte: Formuliere (a) deinen exakten 1-Satz-Spruch gegen den Bystander-Effekt im öffentlichen Raum und (b) deinen professionellen Widerspruchs-Satz gegenüber einer fragwürdigen Autoritäts-Anweisung.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: '4 konkret umsetzbare Meeting-Regeln gegen Konformität und Groupthink', points: 4 },
        { criterion: 'Durchdachte Aufgabenstruktur zur Vermeidung von Social Loafing', points: 3 },
        { criterion: 'Konkrete Wortlaute für Bystander-Intervention und sachliche Zivilcourage', points: 3 },
      ],
      solution:
        'Beispiel-Playbook:\n1. Meeting-Regeln gegen Groupthink & Konformität:\n- Erst 3 Min. stilles Risiko-Schreiben (anonym/Karten), bevor gesprochen wird.\n- Projektleitung äußert ihre Präferenz immer als Letzte.\n- Pro wichtigem Beschluss übernimmt jemand rotierend den Advocatus Diaboli.\n- Bei Budgets/Fristen: 5-Minuten-Premortem („Angenommen, wir scheitern im Herbst — woran lag es?“).\n2. Anti-Social-Loafing:\n- Statt „Wir recherchieren gemeinsam“ erhält jedes Mitglied ein benanntes Teilkapitel mit klarem Zwischentermin und kurzem 2-Minuten-Status im Weekly.\n3. Notfall & Zivilcourage:\n- Bystander-Ausweg: „Sie im dunkelblauen Mantel, wählen Sie bitte jetzt 112 und geben Sie mir kurz Handzeichen!“\n- Autoritäts-Grenze: „Mir ist ein sauberes, prüfbares Ergebnis wichtig — ich kann die Zahlen nicht schönen, schlage aber vor, dass wir die Abweichung transparent mit Lösungsplan dokumentieren.“',
    },
  };

  // =========================================================================
  // STUFE 3: Soziale Wahrnehmung, Vorurteile & Dissonanz
  // =========================================================================
  const s3: Stage = {
    id: 'spso-st3',
    name: 'Stufe 3: Soziale Wahrnehmung, Vorurteile & Dissonanz',
    goal: 'Attributionsfehler entlarven, kognitive Dissonanz an eigenen Entscheidungen erkennen und durchschauen, wie In-Group-Denken, Halo-Effekt und Allports Kontakthypothese funktionieren.',
    sheet: `# Sozialpsychologie & Kommunikation – Stufe 3 Spickzettel

- **Attribution & Fundamentaler Attributionsfehler (Lee Ross, 1977):** Wir neigen systematisch dazu, das Verhalten **anderer** über ihren Charakter (**intern/dispositional**) zu erklären und die Umstände (**extern/situativ**) zu unterschätzen — selbst wenn wir wissen, dass sie keinen Spielraum hatten (Jones & Harris, 1967).
  - **Akteur-Beobachter-Asymmetrie:** Andere beurteilen wir streng nach ihrem Verhalten (*„er ist unzuverlässig“*), uns selbst nach unseren Absichten und Umständen (*„meine Bahn fiel aus“*).
  - **Selbstwertdienliche Verzerrung (Self-Serving Bias):** Eigene Erfolge schreiben wir intern zu (*Talent, Fleiß*), eigene Misserfolge extern (*Pech, unfaire Prüfung*).
  - **Kelleys Kovariationsmodell:** Um fair zu urteilen, prüfe drei Fragen: **Konsens** (verhalten sich viele so?), **Distinktheit** (nur in dieser Situation?) und **Konsistenz** (passiert es immer wieder?).
- **Kognitive Dissonanz (Leon Festinger, 1957):** Unangenehme innere Spannung, wenn zwei Kognitionen (z. B. Überzeugung und eigenes Verhalten) kollidieren.
  - **3 Wege zur Dissonanzreduktion:** (1) Verhalten ändern, (2) Einstellung anpassen, (3) neue Rechtfertigung/Ausrede hinzufügen.
  - **1-Dollar-vs.-20-Dollar-Experiment (Festinger & Carlsmith, 1959):** Wer für nur **1 $** über eine langweilige Aufgabe log, fand sie danach *wirklich* interessanter als die 20-$-Gruppe — weil 1 $ als äußere Rechtfertigung nicht reichte!
  - **Post-Decision-Dissonanz & Effort Justification:** Nach schweren Entscheidungen oder hohem Aufwand reden wir unsere Wahl nachträglich schön (und die verworfene Option schlecht).
- **In-Group/Out-Group, Halo-Effekt & Kontakthypothese:**
  - **Soziale Identität (Tajfel & Turner):** Schon minimale, willkürliche Gruppenzuordnungen (*Minimal-Group-Paradigma*) erzeugen **In-Group-Favoritismus** und **Out-Group-Homogenität** (*„die anderen sind alle gleich, wir sind individuell“*).
  - **Halo-Effekt:** Ein einziges starkes Merkmal (z. B. Attraktivität, Sprachgewandtheit) überstrahlt das Gesamturteil über völlig andere Eigenschaften (z. B. Fachkompetenz).
  - **Allports Kontakthypothese (1954; bestätigt durch Pettigrew & Tropp, 515 Studien):** Kontakt baut Vorurteile besonders nachhaltig ab bei (1) **gleichem Status**, (2) **gemeinsamen Zielen**, (3) **Kooperation statt Wettbewerb** und (4) **institutioneller Unterstützung** (sowie Muzafer Sherifs *Räuberhöhlen-Experiment*).`,
    lessons: [
      {
        id: 'spso-l7',
        title: 'Attribution & der Fundamentale Attributionsfehler (Warum wir Fehler anderer ihrem Charakter zuschreiben — und unsere den Umständen!)',
        goal: 'Interne und externe Attributionen sauber trennen, den Fundamentalen Attributionsfehler und den Self-Serving Bias erkennen und mit Kelleys Kovariationsmodell fairer urteilen.',
        set: makeSet('spso-l7-set', now, {
          kind: 'general',
          topic: 'Attribution, Fundamentaler Attributionsfehler & Self-Serving Bias',
          intro: 'Schneidet dich jemand im Verkehr, ist er ein „rücksichtsloser Idiot“. Schneidest du selbst jemanden, war es „ein blöder toter Winkel und Stress“. Willkommen in der größten Wahrnehmungs-Asymmetrie der Sozialpsychologie!',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Der Doppelte Maßstab',
            role: 'Wahrnehmungs-Detektiv:in',
            setting: 'Im Straßenverkehr, im Büro und in Freundschaften verteilen wir blitzschnell Urteile — doch wir messen andere und uns selbst mit völlig verschiedenen Maßbändern.',
            goal: 'Enttarne den Fundamentalen Attributionsfehler, nutze Kelleys Drei-Fragen-Check und verhindere voreilige Charakter-Urteile.',
          },
          hook: {
            title: 'Erst spontan einschätzen: Was verriet das berühmte Aufsatz-Experiment?',
            text: 'In einem Klassiker von **Edward Jones & Victor Harris (1967)** lasen Studierende einen politischen Aufsatz (pro oder contra Fidel Castro). Einer Gruppe wurde **ausdrücklich gesagt**, der Autor habe das Thema per Münzwurf **vorgeschrieben bekommen** und hatte keine Wahl. Glaubten die Lesenden trotzdem, der Aufsatz spiegele die *echte persönliche Meinung* des Autors wider?',
            analogy: 'Fast so, als würden wir eine Schauspielerin auf der Straße für böse halten, weil sie im Film die Schurkin spielt.',
            check: {
              type: 'choice',
              q: 'Was zeigte das Experiment von Jones & Harris selbst dann, wenn die Wahlfreiheit nachweislich gleich null war?',
              options: [
                'Die Lesenden ignorierten den Aufsatz komplett, weil er ja vorgeschrieben war',
                'Die Lesenden schlossen trotzdem deutlich stärker auf eine echte persönliche Einstellung des Autors',
                'Die Lesenden vermuteten genau das Gegenteil der Aufsatz-These',
              ],
              correct: 1,
              why: 'Selbst wenn wir *wissen*, dass die Situation das Verhalten erzwungen hat, klebt unser Gehirn das Verhalten reflexartig am Charakter der Person fest (**Korrespondenzverzerrung / Fundamentaler Attributionsfehler**)!',
            },
          },
          glossary: [
            { term: 'Attribution', def: 'Zuschreibung von Ursachen für eigenes oder fremdes Verhalten (intern/dispositional vs. extern/situativ).' },
            { term: 'Fundamentaler Attributionsfehler', def: 'Tendenz (Lee Ross, 1977), bei anderen innere Charaktereigenschaften zu überschätzen und situative Umstände zu unterschätzen.' },
            { term: 'Akteur-Beobachter-Effekt', def: 'Das Verhalten anderer erklären wir eher über deren Persönlichkeit, unser eigenes dagegen über die konkreten Umstände.' },
            { term: 'Self-Serving Bias', def: 'Selbstwertdienliche Verzerrung: Eigene Erfolge werden intern (Fähigkeit), Misserfolge extern (Pech, schwere Aufgaben) erklärt.' },
            { term: 'Kovariationsmodell', def: 'Fairness-Check nach Harold Kelley anhand von Konsens, Distinktheit und Konsistenz.' },
          ],
          bites: [
            {
              title: 'Intern vs. Extern: Der Fundamentale Attributionsfehler',
              text: 'Unser Gehirn sucht ununterbrochen nach Ursachen (**Attribution**): Warum kam Kollegin Mara zu spät? Liegt es an ihr (**interne / dispositionale Attribution**: *„Sie ist unorganisiert“*) oder an den Umständen (**externe / situative Attribution**: *„Der Zug hatte Oberleitungsschaden“*)? **Lee Ross (1977)** prägte den Begriff **Fundamentaler Attributionsfehler (FAE)**: Bei anderen Menschen sehen wir die Person groß im Vordergrund — die unsichtbaren Umstände im Hintergrund blenden wir aus! *(Interessante kulturpsychologische Nuance: In stark individualistischen westlichen Kulturen ist der FAE im Schnitt noch ausgeprägter als in stärker kontextorientierten ostasiatischen Kulturen.)*',
              analogy: 'Wenn wir andere beobachten, leuchtet unser Scheinwerfer direkt auf die Person — der stressige Kontext liegt im Dunkeln.',
              takeaway: 'Frag bei fremden Fehlern immer zuerst: „Welche unsichtbaren Umstände könnten dieses Verhalten gerade ausgelöst haben?“',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Ein neuer Mitarbeiter antwortet in seiner ersten Woche sehr einsilbig. Seine Kollegin denkt sofort: „Der ist aber arrogant und unfreundlich!“ — ohne zu wissen, dass er gerade starke Migräne hat. Was liegt vor?',
                options: [
                  'Fundamentaler Attributionsfehler (dispositionale statt situative Erklärung)',
                  'Informativer sozialer Einfluss',
                  'Gewaltfreie Kommunikation',
                ],
                correct: 0,
                why: 'Sie überspringt mögliche situative Ursachen (Migräne, Aufregung in Woche 1) und klebt ihm sofort ein Charakter-Etikett („arrogant“) an.',
              },
            },
            {
              title: 'Akteur-Beobachter-Asymmetrie & Selbstwertdienlicher Bias',
              text: 'Noch spannender wird es im Vergleich zwischen **anderen** und **uns selbst**: Bei der **Akteur-Beobachter-Asymmetrie** kennen wir bei uns selbst den ganzen Film im Kopf (Schlafmangel, Zeitdruck, gute Absichten) — bei anderen sehen wir nur die 3-Sekunden-Szene von außen! Dazu kommt der **Self-Serving Bias** (selbstwertdienliche Verzerrung): Bestehen wir eine schwere Prüfung mit 1,3, waren wir *„klug und top vorbereitet“* (intern). Fallen wir durch, war *„die Prüfung völlig unfair gestellt“* (extern). Das schützt kurzfristig das Selbstwertgefühl — blockiert aber echtes Lernen aus Fehlern!',
              contrast: {
                myth: '„Ich beurteile mich selbst genauso streng und objektiv wie alle anderen.“',
                reality: 'Wir vergeben uns selbst großzügig situative Entschuldigungen („war halt Stress“), ziehen bei anderen aber blitzschnell auf den Charakter („typisch rücksichtslos“).',
                why: 'Diesen doppelten Maßstab zu kennen ist einer der stärksten Empathie-Booster im Alltag.',
              },
              takeaway: 'Gewinne ehrlich teilen, eigene Fehler auch intern prüfen — und anderen im Zweifel zuerst situative Gründe zugestehen!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Wenn ein Fußballspieler nach einem Sieg sagt „Ich war heute einfach eiskalt vorm Tor“, nach einer Niederlage aber „Der Rasen und der Schiedsrichter waren katastrophal“, zeigt das einen klassischen Self-Serving Bias.',
                answer: true,
                why: 'Genau! Erfolg wird intern (eigenes Können), Misserfolg extern (Rasen, Schiedsrichter) zugeschrieben.',
              },
            },
            {
              title: 'Fairer urteilen mit Kelleys Kovariationsmodell',
              text: 'Wie unterscheidest du im echten Leben, ob ein Problem tatsächlich an der **Person** oder an der **Situation** liegt? Der Sozialpsychologe **Harold Kelley** entwickelte das **Kovariationsmodell** mit drei klaren Prüffragen: (1) **Konsens** (Verhalten sich *auch andere* in derselben Situation so?), (2) **Distinktheit** (Zeigt die Person das *nur* bei diesem einen Thema/Kunden oder überall?) und (3) **Konsistenz** (Passiert es *immer wieder*?). Beispiel: Wenn *alle* Mitarbeitenden mit der neuen Software Fehler machen (**hoher Konsens**), die Person sonst super genau arbeitet (**hohe Distinktheit**), liegt die Ursache klar im **System/Tool** (extern) — nicht im Charakter!',
              analogy: 'Wie ein Arzt, der nicht nach einem einzigen Husten eine chronische Krankheit diagnostiziert, sondern fragt: Haben das gerade alle (Konsens)? Nur im staubigen Raum (Distinktheit)? Schon seit Wochen (Konsistenz)?',
              takeaway: 'Hoher Konsens + hohe Distinktheit = fast immer ein **Situations- oder Systemproblem**; niedriger Konsens + niedrige Distinktheit + hohe Konsistenz = eher ein **Personen-Muster**.',
              check: {
                type: 'choice',
                q: 'In einer Firma verpassen fast **alle** Teams (hoher Konsens) die Abgabefrist bei einem bestimmten neuen Reporting-Tool, liefern sonst aber alle Projekte pünktlich ab (hohe Distinktheit). Worauf deutet Kelleys Modell hin?',
                options: [
                  'Alle Mitarbeitenden sind plötzlich faul geworden (intern)',
                  'Das neue Reporting-Tool oder der Prozess hat ein klares Designproblem (extern/situativ)',
                  'Konsens spielt für eine Ursachenanalyse keine Rolle',
                ],
                correct: 1,
                why: 'Wenn fast alle Betroffenen genau an derselben Stelle stolpern, liegt die Ursache fast sicher in der Situation/Aufgabe (extern) — nicht im Charakter der Menschen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Akteur-Beobachter-Asymmetrie: Derselbe Fehler wird bei anderen völlig anders erklärt als bei uns selbst.',
              diagram: {
                type: 'compare',
                title: 'Akteur-Beobachter-Asymmetrie im Alltag',
                columns: [
                  { title: 'Wenn ANDERE einen Fehler machen', items: ['Fokus liegt auf der Person', 'Unsichtbarer Kontext wird ignoriert', 'Urteil: „Unzuverlässig / rücksichtslos!“', '→ Interne (dispositionale) Attribution'] },
                  { title: 'Wenn WIR einen Fehler machen', items: ['Fokus liegt auf dem eigenen Druck', 'Alle Umstände sind glasklar bewusst', 'Erklärung: „Stau / Stress / Missverständnis!“', '→ Externe (situative) Attribution'] },
                ],
              },
            },
            {
              caption: 'Die vier klassischen Attributionsfelder nach Ort (intern/extern) und Stabilität (stabil/variabel).',
              diagram: {
                type: 'matrix',
                title: 'Attributions-Matrix (Weiner)',
                x: 'Intern (Person)  ↔  Extern (Umstände)',
                y: 'Variabel  ↔  Stabil',
                cells: [
                  'Intern & Stabil: Begabung / Charakter',
                  'Extern & Stabil: Dauerhaft schlechtes System',
                  'Intern & Variabel: Tagesform / Vorbereitung',
                  'Extern & Variabel: Zufall / Stau / Pech',
                ],
              },
            },
          ],
          example: {
            problem: 'Dein Kollege Ben hat im Kundentermin eine wichtige Kennzahl vergessen. Sofort schießt dir durch den Kopf: „Ben nimmt seine Vorbereitung einfach nie ernst!“ Prüfe dieses Urteil mit Kelleys 3 Fragen.',
            steps: [
              'Stopp beim Fundamentalen Attributionsfehler: Erkenne den Impuls, sofort auf Bens Charakter („nimmt es nie ernst“) zu schließen.',
              'Konsens prüfen: Hatten auch andere Kolleg:innen Mühe mit dem neuen Zahlen-Dashboard? (Ja, das Dashboard wurde erst gestern Abend umgestellt!)',
              'Distinktheit prüfen: Vergisst Ben Zahlen überall oder nur bei diesem neuen Report? (Sonst ist Ben extrem präzise → hohe Distinktheit!)',
              'Konsistenz prüfen: Ist das schon oft passiert oder ein Einzelfall? (Erstes Mal → niedrige Konsistenz!)',
              'Faires Urteil: Situative Ursache (kurzfristige Dashboard-Umstellung) statt Charakter-Etikett — du fragst Ben kollegial, was ihm beim neuen Tool gefehlt hat.',
            ],
            answer: 'Kelleys Drei-Fragen-Check entlarvt ein voreiliges Charakter-Urteil und lenkt den Blick auf die echte System-Ursache.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Alltags-Aussage exakt dem passenden Attributions-Phänomen zu!',
              groups: ['Fundamentaler Attributionsfehler', 'Self-Serving Bias', 'Faire situative Analyse'],
              items: [
                { text: '„Die Kellnerin hat nicht gelächelt — die ist einfach eine unfreundliche Person!“ (obwohl das Lokal völlig unterbesetzt ist)', group: 0 },
                { text: '„Dass mein Vortrag top lief, lag an meinem Talent; dass die Mathe-Klausur schlecht war, lag nur an den fiesen Fragen.“', group: 1 },
                { text: '„Drei verschiedene Teams haben an derselben Schnittstelle Fehler gemacht — wir sollten die Dokumentation verbessern.“', group: 2 },
                { text: '„Er kam 10 Minuten zu spät zum Interview, also fehlt ihm grundsätzlich Respekt vor der Zeit anderer.“', group: 0 },
                { text: '„Gewonnen habe ich durch harte Arbeit; verloren nur wegen des schlechten Wetters.“', group: 1 },
              ],
              hints: ['Charakter-Urteil über andere = FAE; Erfolg=Ich / Misserfolg=Umstände = Self-Serving Bias; Systemblick = situative Analyse.'],
              explain: 'Wer diese drei Muster trennt, reagiert gelassener auf andere und lernt schneller aus eigenen Fehlern.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              sourceTitle: 'Interne Projekt-Auswertung einer Teamleiterin',
              prompt: 'Seziere diese E-Mail! Markiere **dispositionale Charakter-Urteile (FAE)** und **beobachtbare situative Faktoren**.',
              tags: [
                { id: 'fae', label: 'Charakter-Urteil (FAE)', color: '#e11d48' },
                { id: 'sit', label: 'Situativer Faktor', color: '#059669' },
              ],
              markup:
                'Rückblick auf den Produkt-Launch: [[Die Kundenanfragen haben sich innerhalb von 24 Stunden verdreifacht, während zwei Support-Kräfte krankheitsbedingt ausfielen.|sit|Klarer äußerer Überlastungsfaktor]] Dennoch finde ich, [[dass das Support-Team schlicht zu träge und unmotiviert gearbeitet hat.|fae|Pauschales Charakter-Urteil trotz extremer Umstände]] Außerdem [[wurde das neue Ticket-System erst zwei Stunden vor dem Start freigeschaltet.|sit|System- und Prozessursache]] Bei der Nachbesprechung wirkte Lukas sehr still — [[offenbar interessiert er sich überhaupt nicht für Kundenzufriedenheit.|fae|Voreilige innere Zuschreibung ohne nachzufragen]]',
              hints: ['Zahlen/Ausfälle/Systemstart = situativ; „träge“, „unmotiviert“, „interessiert sich nicht“ = Charakter-Urteil (FAE).'],
              explain: 'Erst wenn man situative Überlastung und Charakter-Unterstellungen sauber trennt, lassen sich echte Ursachen beheben.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehlschluss in dieser Leistungsbeurteilung anhand von Kelleys Kovariationsmodell.',
              steps: [
                'In einer Klinik unterlaufen im letzten Monat 8 von 10 Pflegekräften beim neuen Medikamenten-Scanner kleine Eingabefehler (hoher Konsens).',
                'Pflegerin Sara macht im gesamten sonstigen Stationsalltag praktisch keine Fehler (hohe Distinktheit).',
                'Die Klinikleitung schließt daraus: „Sara ist persönlich unkonzentriert und braucht dringend eine persönliche Abmahnung statt einer Überprüfung des Scanners!“',
              ],
              errorIndex: 2,
              fixes: [
                'Hoher Konsens (8 von 10!) plus hohe Distinktheit (sonst fehlerfrei) zeigen eindeutig eine **externe/situative Ursache** — das Scanner-Design oder die Schulung muss behoben werden, nicht Sara abgemahnt!',
                'Hoher Konsens bedeutet immer, dass nur eine einzige Person schuld ist.',
                'Kelleys Modell darf im Gesundheitswesen nicht verwendet werden.',
              ],
              correctFix: 0,
              hints: ['Was bedeuten hoher Konsens (8 von 10!) und hohe Distinktheit laut Kelley?'],
              explain: 'Wenn fast alle an derselben Stelle scheitern, bestraft der Fundamentale Attributionsfehler Menschen für schlechtes Systemdesign.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die zwei zentralen Fachbegriffe zur sozialen Ursachenzuschreibung.',
              text: 'Während der {{1}} Attributionsfehler das Verhalten anderer vorschnell inneren Charaktereigenschaften zuschreibt, prüft Kelleys Kovariationsmodell neben Distinktheit und Konsistenz vor allem den {{2}} (ob auch andere sich so verhalten).',
              gaps: [['Fundamentale', 'fundamentale'], ['Konsens']],
              distractors: ['Normative', 'Appell'],
              hints: ['Name des bekanntesten Attributionsfehlers + Fachwort für „alle anderen reagieren genauso“.'],
              explain: 'Fundamentaler Attributionsfehler + Kelleys Konsens-Frage sind der direkte Gegenpol zueinander.',
            },
            {
              type: 'scenario',
              prompt: 'Praxis-Einsatz: Ein wichtiges Kunden-Briefing geht schief, weil dein Kollege David unvorbereitet wirkt. Meide den Fundamentalen Attributionsfehler und löse die echte Ursache!',
              start: 't1',
              meters: [
                { id: 'fairness', label: 'Diagnose-Fairness', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'team', label: 'Team-Vertrauen', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 't1',
                  text: 'Nach dem Kundentermin bist du genervt: David kannte drei neue Produktpreise nicht und geriet ins Stocken. Dein erster Gedanke: „Der bereitet sich einfach nie vor!“ Wie gehst du in das Nachgespräch?',
                  choices: [
                    {
                      text: 'Ich bremse mein Charakter-Urteil und prüfe erst situative Umstände (Kelley): „Hey David, bei den drei neuen Preisen hat es vorhin gehakt — lag dir die aktualisierte Liste überhaupt rechtzeitig vor? Wie lief das bei den anderen?“',
                      next: 't2_check',
                      score: 2,
                      feedback: 'Stark! Du stellst offene Ursachenfragen statt David als „faul“ abzustempeln.',
                      effects: { fairness: 30, team: 25 },
                    },
                    {
                      text: 'Ich sage ihm direkt meine erste Deutung ins Gesicht: „Ganz ehrlich David, du bist einfach unzuverlässig — so eine Schlamperei geht vor Kunden nicht!“',
                      next: 't2_blame',
                      score: 0,
                      feedback: 'Klassischer Fundamentaler Attributionsfehler! Du greifst Davids Charakter an, ohne die Umstände zu kennen.',
                      effects: { fairness: -25, team: -25 },
                    },
                  ],
                },
                {
                  id: 't2_check',
                  text: 'Es stellt sich heraus: Der Vertrieb hat die Preisliste erst heute früh um 08:50 Uhr in einen neuen Ordner gelegt — zwei andere Kolleg:innen hatten sie ebenfalls nicht gesehen (hoher Konsens!). Wie schließt du das Thema sauber ab?',
                  choices: [
                    {
                      text: '„Ah, klarer Systemfehler bei der Verteilung — gut, dass wir nachgefragt haben! Lass uns direkt vorschlagen, dass Preis-Updates künftig automatisch im Team-Kanal gepostet werden.“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Perfekt! Statt Schuldzuweisung habt ihr einen echten Prozessfehler behoben, von dem das ganze Team profitiert.',
                      effects: { fairness: 25, team: 25 },
                    },
                    {
                      text: '„Trotzdem hättest du morgens alle neuen Ordner absuchen müssen — ein bisschen schuld bist du schon.“',
                      next: 'end_mid',
                      score: 1,
                      feedback: 'Die Systemursache wurde zwar erkannt, aber das Nachtreten hinterlässt unnötige Bitterkeit.',
                      effects: { fairness: 5, team: -10 },
                    },
                  ],
                },
                {
                  id: 't2_blame',
                  text: 'David zeigt dir verletzt sein Postfach: Die neue Preisliste wurde nie angekündigt, und zwei andere Teams hatten dasselbe Problem. Wie reagierst du jetzt?',
                  choices: [
                    {
                      text: 'Ehrlich entschuldigen (Self-Serving Bias vermeiden!): „Tut mir leid David, mein Urteil war völlig voreilig — das war klar ein Prozessfehler, nicht deine Schuld. Lass uns das beim Vertrieb melden!“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Starker Charakterzug! Du korrigierst deinen Attributionsfehler offen und stellst Vertrauen wieder her.',
                      effects: { fairness: 25, team: 25 },
                    },
                    {
                      text: '„Na gut, aber trotzdem wirkt es nach außen halt unvorbereitet!“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Stures Festhalten am Fehlurteil — David zieht sich innerlich komplett zurück.',
                      effects: { fairness: -20, team: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Vorbildlich! Durch deinen Kelley-Check habt ihr das echte Prozessproblem gelöst und das Vertrauen im Team gestärkt.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gut korrigiert! Du hast erlebt, wie viel Konflikt entsteht, wenn wir situative Ursachen übersehen — und wie klärend offenes Nachfragen wirkt.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Der Fundamentale Attributionsfehler hat das Vertrauen beschädigt und das eigentliche Systemproblem ungelöst gelassen. Probier es noch einmal!',
                  choices: [],
                },
              ],
              hints: ['Frage erst nach Umständen und Konsens („Hatten andere das auch?“), bevor du über den Charakter eines Menschen urteilst!'],
              explain: 'Das Prinzip der wohlwollenden Deutung + Kelleys Kovariationsmodell schützt Teams vor ungerechten Schuldzuweisungen.',
            },
          ],
        }),
      },
      {
        id: 'spso-l8',
        title: 'Kognitive Dissonanz (Festinger): Warum wir schlechte Entscheidungen nachträglich schönreden',
        goal: 'Festingers Dissonanztheorie und das 1$-vs.-20$-Experiment verstehen, Strategien der Selbstrechtfertigung entlarven und Fehlentscheidungen ehrlich korrigieren.',
        set: makeSet('spso-l8-set', now, {
          kind: 'general',
          topic: 'Kognitive Dissonanz nach Leon Festinger',
          intro: 'Du hast 400 € für eine Jacke bezahlt, die eigentlich drückt — und plötzlich schwörst du dir, dass sie „einen super festen Schnitt“ hat. Warum unser Gehirn lieber die Realität verbiegt, als einen Irrtum zuzugeben!',
          style: 'discovery',
          format: 'deepdive',
          mission: {
            title: 'Das 1-Dollar-Paradox',
            role: 'Entscheidungs-Psycholog:in',
            setting: 'Nach einem Fehlkauf, einer harten Aufnahmeprüfung oder einer Lüge arbeitet unser Gehirn auf Hochtouren, um unser Selbstbild „Ich bin vernünftig!“ zu retten.',
            goal: 'Durchschaue die drei Auswege aus kognitiver Dissonanz, entlarve Schönreden und bleibe auch nach Fehlentscheidungen ehrlich zu dir selbst.',
          },
          hook: {
            title: 'Erst tippen: Welche Gruppe fand die todlangweilige Aufgabe plötzlich „echt spannend“?',
            text: 'In **Leon Festingers & James Carlsmiths Klassiker (1959)** mussten Studierende eine Stunde lang sinnlos Holzpflöcke um eine Vierteldrehung drehen — extrem öde! Danach wurden sie gebeten, der nächsten Person zu **lügen**, die Aufgabe sei super interessant gewesen. Gruppe A bekam dafür **20 Dollar**, Gruppe B nur **1 Dollar**. Am Ende wurden beide Gruppen vertraulich gefragt, wie spannend sie die Aufgabe *wirklich* fanden.',
            check: {
              type: 'choice',
              q: 'Welche Gruppe bewertete die öde Aufgabe am Ende tatsächlich als deutlich interessanter?',
              options: [
                'Die 20-Dollar-Gruppe — viel Geld macht jede Aufgabe sofort sympathischer',
                'Die 1-Dollar-Gruppe — sie redete sich die Aufgabe tatsächlich schön!',
                'Beide Gruppen bewerteten die Aufgabe exakt gleich langweilig',
              ],
              correct: 1,
              why: 'Geniales Paradox! Die 20-$-Gruppe hatte eine klare Ausrede (*„Für 20 $ hab ich halt geflunkert“* → wenig Dissonanz). Die 1-$-Gruppe konnte ihre Lüge kaum mit 1 $ rechtfertigen — also änderte ihr Gehirn die **Einstellung**: *„So langweilig war es eigentlich gar nicht!“*',
            },
          },
          glossary: [
            { term: 'Kognitive Dissonanz', def: 'Unangenehme innere Spannung (Festinger, 1957), wenn zwei Überzeugungen oder Einstellung und Verhalten sich widersprechen.' },
            { term: 'Dissonanzreduktion', def: 'Abbau der inneren Spannung durch (1) Verhaltensänderung, (2) Einstellungsänderung oder (3) Hinzufügen neuer Rechtfertigungen.' },
            { term: 'Post-Decision-Dissonanz', def: 'Zweifel nach einer schwierigen Wahl („Kaufreue“), die oft dazu führen, die gewählte Option auf- und die verworfene abzuwerten (Brehm, 1956).' },
            { term: 'Effort Justification', def: 'Rechtfertigung von Aufwand: Je mehr Mühe, Geld oder Schmerz wir in etwas gesteckt haben, desto wertvoller reden wir es uns.' },
            { term: 'Heuchelei-Methode', def: 'Konstruktive Nutzung von Dissonanz: Erst ein eigenes Prinzip öffentlich bekennen, dann eigenes Fehlverhalten bewusst machen → motiviert echte Verhaltensänderung.' },
          ],
          bites: [
            {
              title: 'Leon Festinger (1957): Der innere Konflikt — und seine 3 Auswege',
              text: '**Leon Festinger** formulierte eine der mächtigsten Theorien der Psychologie: Menschen streben nach innerer Stimmigkeit (*„Ich bin klug, ehrlich und vernünftig“*). Wenn unser **Verhalten** unserer **Überzeugung** widerspricht (z. B. *„Ich weiß, Rauchen ist schädlich“* vs. *„Ich rauche täglich“*), entsteht **kognitive Dissonanz** — ein unangenehmer Spannungszustand wie Hunger oder Durst. Unser Gehirn will ihn sofort loswerden und hat dafür genau **drei Auswege**: (1) **Verhalten ändern** (*mit dem Rauchen aufhören* — am schwersten!), (2) **Einstellung ändern** (*„So gefährlich ist es wohl gar nicht“*), oder (3) **neue Rechtfertigungen hinzufügen** (*„Mein Opa wurde damit auch 90, und es hilft mir gegen Stress“*).',
              analogy: 'Kognitive Dissonanz ist wie ein schiefer Bilderrahmen im Wohnzimmer: Entweder du hängst das Bild gerade (Verhalten ändern) — oder du redest dir ein, schief sei „moderne Kunst“ (Einstellung verbiegen)!',
              takeaway: 'Wenn wir unser Verhalten nicht ändern wollen, erfindet unser Gehirn automatisch Ausreden oder biegt unsere Meinung passend hin.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Jemand hält sich für sehr umweltbewusst, fliegt aber doch für ein kurzes Wochenende in den Urlaub und denkt dann: „Das Flugzeug wäre sowieso geflogen — mein Platz macht keinen Unterschied!“ Welcher Ausweg der Dissonanzreduktion wirkt hier?',
                options: [
                  'Verhaltensänderung (Flug stornieren)',
                  'Hinzufügen einer entlastenden Rechtfertigung (Kognition hinzufügen)',
                  'Fundamentaler Attributionsfehler',
                ],
                correct: 1,
                why: 'Statt Verhalten oder Grundwert zu ändern, ergänzt das Gehirn eine beruhigende Zusatz-Ausrede, um die innere Spannung zu senken.',
              },
            },
            {
              title: '1 $ vs. 20 $, Post-Decision-Dissonanz & Rechtfertigung von Aufwand',
              text: 'Festingers Theorie erklärt drei verblüffende Alltagsphänomene: (1) **Unzureichende Rechtfertigung** (*1 $-vs.-20 $-Experiment*): Je kleiner der äußere Druck/Lohn, desto stärker verändern wir unsere innere Einstellung, um unser Tun sinnvoll zu finden! (2) **Post-Decision-Dissonanz** (Jack Brehm, 1956): Direkt nach einer knappen Wahl (z. B. Auto A vs. Auto B) werten wir unsere gewählte Option hoch und die abgelehnte ab, um Zweifel zu ersticken. (3) **Effort Justification** (Aronson & Mills, 1959): Wer eine peinliche oder harte Aufnahmeprüfung durchlitten hat, findet danach selbst eine todlangweilige Gruppe fantastisch — *„Sonst hätte ich mich ja umsonst gequält!“*',
              pitfall: 'Genau deshalb halten Menschen so stur an schlechten Abos, toxischen Projekten oder Fehlinvestitionen fest: Aufgeben hieße zuzugeben „Ich lag falsch“ — das löst akute Dissonanz aus!',
              takeaway: 'Hoher vergangener Aufwand (Geld, Stolz, Mühe) macht eine schlechte Sache nicht besser — er macht nur unsere Selbsttäuschung kreativer!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im Experiment von Festinger & Carlsmith (1959) empfand die 1-Dollar-Gruppe größere kognitive Dissonanz als die 20-Dollar-Gruppe, weil 1 Dollar als äußere Rechtfertigung für die Lüge nicht ausreichte.',
                answer: true,
                why: 'Exakt! Die große Dissonanz zwang die 1-$-Gruppe dazu, ihre eigene Meinung über die langweilige Aufgabe nach oben zu korrigieren.',
              },
            },
            {
              title: 'Dissonanz souverän nutzen statt schönreden',
              text: 'Wie schützt du dich vor Selbstrechtfertigung? Entkopple **Irrtum** von **Selbstwert**: Ein Fehler bedeutet nicht *„Ich bin dumm“*, sondern *„Ich habe heute neue Daten gewonnen“*! Nutze den **Außenperspektiven-Test**: *„Würde ich dieses Projekt/Abo heute noch einmal neu beginnen, wenn ich bisher 0 € und 0 Stunden investiert hätte?“* Und positiv eingesetzt? Mit der **Heuchelei-Methode (Hypocrisy Paradigm, Aronson et al.)** lässt sich Dissonanz sogar für gute Gewohnheiten nutzen: Wenn Menschen erst laut begründen, warum Wassersparen oder Lern-Konstanz wichtig ist, und dann an ihre eigenen Lücken erinnert werden, ändern sie tatsächlich ihr **Verhalten**, statt sich herauszureden!',
              analogy: 'Ein guter Pilot schämt sich nicht, wenn der Wind dreht — er korrigiert den Kurs, statt den falschen Kurs schönzureden.',
              takeaway: 'Die Befreiungsfrage gegen Dissonanz-Blindheit: „Würde ich mich heute mit meinem jetzigen Wissen noch einmal genauso entscheiden?“',
              check: {
                type: 'choice',
                q: 'Welche innere Haltung schützt am besten davor, eine offensichtliche Fehlentscheidung aus Dissonanz schönzureden?',
                options: [
                  '„Kluge Menschen machen nie Fehler — also muss meine damalige Wahl richtig gewesen sein!“',
                  '„Ein erkannter Irrtum ist kein Charakterfehler, sondern ein Daten-Update: Würde ich das heute wieder neu wählen?“',
                  'Nach jeder Entscheidung sofort alle kritischen Testberichte konsequent ignorieren',
                ],
                correct: 1,
                why: 'Sobald Irrtümer nicht dein Selbstbild bedrohen, sinkt die Dissonanz-Abwehr — du kannst klar und rechtzeitig den Kurs korrigieren!',
              },
            },
          ],
          figures: [
            {
              caption: 'So entsteht kognitive Dissonanz — und welche drei Wege das Gehirn wählt, um die Spannung abzubauen.',
              diagram: {
                type: 'cycle',
                title: 'Dynamik der Kognitiven Dissonanz',
                steps: [
                  'Widerspruch: Einstellung ≠ Verhalten',
                  'Unangenehme innere Spannung',
                  'Ausweg wählen (Verhalten / Meinung / Ausrede)',
                  'Innere Stimmigkeit wiederhergestellt',
                ],
                highlight: 'Unangenehme innere Spannung',
              },
            },
            {
              caption: 'Das 1-Dollar-vs.-20-Dollar-Experiment (Festinger & Carlsmith, 1959) im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Festinger & Carlsmith (1959): 1 $ vs. 20 $',
                columns: [
                  { title: '20-Dollar-Gruppe', items: ['Große äußere Rechtfertigung', '„Für 20 $ hab ich halt geflunkert“', 'Wenig kognitive Dissonanz', 'Urteil bleibt ehrlich: „Öde!“'] },
                  { title: '1-Dollar-Gruppe', items: ['Kaum äußere Rechtfertigung', '„Warum lüge ich für nur 1 $?“', 'Hohe kognitive Dissonanz', 'Einstellung kippt: „War echt cool!“'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Jonas hat 600 € für ein Online-Coaching bezahlt, merkt aber nach 4 Wochen, dass die Videos veraltet sind und ihm nichts bringen. Trotzdem sagt er seinen Freunden: „Eigentlich ist der Kurs super, ich muss mich nur mehr reinhängen — und immerhin war er richtig teuer!“ Analysiere, was hier passiert.',
            steps: [
              'Dissonanz erkennen: Überzeugung („Ich treffe kluge Kaufentscheidungen“) kollidiert mit der Realität („Ich habe 600 € für schlechte Videos ausgegeben“).',
              'Effort Justification / Post-Decision-Dissonanz: Statt den Fehlkauf zuzugeben, wertet Jonas den Kurs nachträglich auf und schiebt die Schuld auf sich selbst.',
              'Außenperspektiven-Test anwenden: „Wenn mir heute jemand diesen Kurs kostenlos oder neu anbieten würde — würde ich noch 10 weitere Stunden Lebenszeit hineinwerfen?“ → Nein!',
              'Konstruktiver Ausweg: Verhalten ändern (Kündigung/Rückerstattung prüfen oder Zeit sofort in besseres Lernmaterial umlenken) und die 600 € als ehrliches Lehrgeld abhaken.',
            ],
            answer: 'Jonas reduziert seine Dissonanz durch Schönreden (Effort Justification) — der Außenperspektiven-Test stoppt die Selbsttäuschung.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Jemand möchte eigentlich gesünder leben, isst aber doch eine ganze Tafel Schokolade. Ordne jede Reaktion der passenden Dissonanzreduktions-Strategie zu!',
              groups: ['Verhalten ändern', 'Einstellung ändern', 'Neue Rechtfertigung hinzufügen'],
              items: [
                { text: '„Ich verschenke die übrigen Tafeln im Schrank und kaufe künftig Obst für abends ein.“', group: 0 },
                { text: '„Ach, streng gesunde Ernährung wird ohnehin total überbewertet!“', group: 1 },
                { text: '„Dunkle Schokolade enthält Antioxidantien — außerdem war ich heute viel zu Fuß unterwegs!“', group: 2 },
                { text: '„Ich melde mich morgen mit meiner Freundin fest für drei Sporttermine pro Woche an.“', group: 0 },
                { text: '„Wer sagt überhaupt, dass man auf Zucker verzichten sollte? Genuss ist doch das Wichtigste.“', group: 1 },
              ],
              hints: ['Konkrete Tat = Verhalten ändern; Grundüberzeugung umdrehen = Einstellung ändern; Ausrede ergänzen = Rechtfertigung.'],
              explain: 'Unser Gehirn bevorzugt oft Weg 2 und 3, weil sie sofort schmerzfrei wirken — doch nur Weg 1 verbessert die Realität.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              prompt: 'Finde den klassischen Dissonanz-Denkfehler in diesem Tagebuch-Eintrag nach einem teuren Fehlkauf!',
              context: 'Mila hat ein teures Fitness-Abo mit 24 Monaten Laufzeit abgeschlossen, war aber wegen langer Anfahrt in 3 Monaten nur zweimal dort.',
              steps: [
                '„Ich merke ehrlich, dass das Studio 45 Minuten entfernt liegt und ich abends kaum dorthin komme.“',
                '„Das kleinere Studio 5 Minuten von meiner Wohnung wäre halb so teuer und ich würde dreimal pro Woche trainieren.“',
                '„Aber weil ich für das Luxus-Studio schon so viel bezahlt habe und die Anmeldung so mühsam war, muss es eigentlich viel besser für mich sein — ich behalte es und zwinge mich irgendwie weiter!“',
                '„Vielleicht prüfe ich stattdessen erst einmal, ob ich den Vertrag per Sonderkündigung oder Übertragung abgeben kann.“',
              ],
              errorIndex: 2,
              fixes: [
                'Klassische Effort Justification + Post-Decision-Dissonanz! Hoher bezahlter Preis und Mühe machen das unpassende Studio nicht besser — wer den Fehler ehrlich akzeptiert, spart Zeit und trainiert im nahen Studio wirklich.',
                'Je länger die Anfahrt ist, desto wirksamer ist das Training automatisch.',
                'Verträge darf man aus psychologischen Gründen niemals hinterfragen.',
              ],
              correctFix: 0,
              hints: ['In welchem Schritt redet sich Mila das offensichtlich unpassende Studio wegen der bisherigen Kosten schön?'],
              explain: 'Aufwand rechtfertigt keine Fehlentscheidung — echtes Wachstum beginnt genau da, wo wir Dissonanz aushalten statt sie wegzulügen.',
            },
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe den psychologischen Ablauf im 1-Dollar-Experiment von Festinger & Carlsmith (1959) in die richtige Reihenfolge.',
              items: [
                'Teilnehmende erledigen eine Stunde lang eine extrem langweilige Dreh-Aufgabe.',
                'Sie erzählen der nächsten Person für nur 1 Dollar, die Aufgabe sei sehr spannend gewesen.',
                'Hohe kognitive Dissonanz entsteht: „Ich bin ehrlich — warum lüge ich für läppische 1 Dollar?“',
                'Um die Spannung abzubauen, passen sie ihre innere Einstellung an: „Eigentlich war die Aufgabe gar nicht so öde!“',
              ],
              hints: ['Aufgabe → Lüge gegen Mini-Lohn → innere Spannung → Einstellungsänderung.'],
              explain: 'Weil 1 $ nicht als äußere Entschuldigung reichte, blieb dem Gehirn nur die Korrektur der eigenen Überzeugung.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Kognitive Dissonanz sind wissenschaftlich korrekt?',
              options: [
                'Je kleiner die äußere Belohnung für ein einstellungswidriges Verhalten ist, desto stärker kann sich die innere Einstellung verändern.',
                'Post-Decision-Dissonanz führt oft dazu, dass Menschen nach einem Kauf gezielt nach positiven Bewertungen für ihr gewähltes Produkt suchen.',
                'Bei der „Heuchelei-Methode“ wird Dissonanz bewusst genutzt, um Menschen zu echter Verhaltensänderung statt zu Ausreden zu bewegen.',
                'Kognitive Dissonanz tritt ausschließlich bei unsicheren Menschen auf — logische Denker erleben sie nie.',
              ],
              correct: [0, 1, 2],
              hints: ['Kognitive Dissonanz ist ein universelles menschliches Grundprinzip — gerade Menschen mit starkem Selbstbild „Ich bin rational“ rationalisieren oft besonders kreativ!'],
              explain: 'Niemand ist immun gegen Dissonanz — der Unterschied liegt darin, ob man sie erkennt und ehrlich handelt.',
            },
            {
              type: 'scenario',
              prompt: 'Dissonanz-Test: Du hast dich vor 3 Monaten stolz für ein teures Zusatz-Zertifikat angemeldet und allen davon erzählt — doch die Inhalte sind veraltet und rauben dir jede Woche 8 Stunden. Wie entscheidest du?',
              start: 'd1',
              meters: [
                { id: 'ehrlichkeit', label: 'Selbst-Ehrlichkeit', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'zeitgewinn', label: 'Zukunfts-Nutzen', init: 40, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'd1',
                  text: 'Du hast schon 900 € bezahlt und allen im Freundeskreis begeistert erzählt, wie exklusiv das 12-Monats-Zertifikat sei. Jetzt nach 3 Monaten merkst du glasklar: Der Stoff ist 10 Jahre alt und kein Arbeitgeber fragt danach. Ein Freund fragt: „Und, lohnt sich der Kurs?“',
                  choices: [
                    {
                      text: 'Ich halte die Dissonanz aus und bleibe ehrlich: „Ganz ehrlich? Ich hatte große Erwartungen, aber inhaltlich ist er veraltet. Ich prüfe gerade, ob ich aussteige und meine 8 Stunden pro Woche lieber in ein modernes Praxisprojekt stecke.“',
                      next: 'd2_honest',
                      score: 2,
                      feedback: 'Mutig und klar! Du trennst deinen Selbstwert von einer Fehlentscheidung und stoppst das Schönreden.',
                      effects: { ehrlichkeit: 30, zeitgewinn: 25 },
                    },
                    {
                      text: 'Ich rette mein Gesicht vor mir und dem Freund: „Mega anspruchsvoll! Klar, etwas trocken, aber genau das unterscheidet halt Profis — durchziehen zahlt sich immer aus!“',
                      next: 'd2_rationalize',
                      score: 0,
                      feedback: 'Klassische Effort Justification! Du fütterst deine eigene Selbsttäuschung und machst den Ausstieg noch schwerer.',
                      effects: { ehrlichkeit: -25, zeitgewinn: -20 },
                    },
                  ],
                },
                {
                  id: 'd2_honest',
                  text: 'Der Anbieter antwortet: Die 900 € werden nicht erstattet, aber du kannst den Kurs jederzeit abbrechen und sparst ab sofort 9 Monate × 32 Stunden (= fast 300 Stunden Lebenszeit!). Wie nutzt du den Außenperspektiven-Test?',
                  choices: [
                    {
                      text: '„Die 900 € sind so oder so weg. Würde ich heute 300 Stunden in veraltetes Material stecken? Nein! Ich breche sauber ab, buche die 900 € als Lehrgeld ab und baue stattdessen ein starkes Portfolio-Projekt.“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Weltklasse! Du hast Dissonanz UND Sunk-Cost-Selbsttäuschung komplett durchschaut und 300 wertvolle Stunden gerettet!',
                      effects: { ehrlichkeit: 25, zeitgewinn: 35 },
                    },
                    {
                      text: '„Wenn ich die 900 € nicht zurückkriege, muss ich die 300 Stunden wohl doch absitzen, sonst war das Geld ja umsonst!“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Gute Einsicht am Anfang, aber dann hat der Schmerz der verlorenen 900 € dich doch 300 zusätzliche Stunden gekostet.',
                      effects: { ehrlichkeit: -10, zeitgewinn: -20 },
                    },
                  ],
                },
                {
                  id: 'd2_rationalize',
                  text: 'Zwei Monate später quälst du dich jeden Abend durch die veralteten PDFs und hast null Energie mehr für echte Bewerbungen. Dein innerer Prüfer meldet sich doch noch einmal. Was tust du?',
                  choices: [
                    {
                      text: 'Ich stoppe die Selbstrechtfertigung mit der Befreiungsfrage („Würde ich heute neu anfangen? Nein!“), beende den Kurs und akzeptiere den Irrtum gelassen als Lernerfahrung.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Starke späte Wende! Lieber nach 5 Monaten ehrlich korrigieren als 12 Monate im Schönreden versenken.',
                      effects: { ehrlichkeit: 25, zeitgewinn: 25 },
                    },
                    {
                      text: 'Ich lese nur noch die positiven Werbebewertungen auf der Kurs-Website, um mich wieder zu motivieren, und ziehe alle 12 Monate durch.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Selektive Informationssuche zur Dissonanzreduktion — du opferst ein ganzes Jahr, nur um keinen Irrtum zuzugeben.',
                      effects: { ehrlichkeit: -20, zeitgewinn: -25 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Meisterhaft! Wer kognitive Dissonanz erkennt und Irrtümer gelassen korrigiert, trifft lebenslang klügere Entscheidungen.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Erkenntnis: Schönreden fühlt sich 5 Minuten angenehmer an, kostet aber Monate. Ehrliche Kurskorrektur befreit!',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Die Dissonanz-Abwehr hat dich das ganze Jahr gekostet. Probier es noch einmal mit Selbst-Ehrlichkeit und dem Außenperspektiven-Test!',
                  choices: [],
                },
              ],
              hints: ['Trenne deinen Selbstwert von einer Fehlentscheidung und stell die Frage: „Würde ich das heute neu wählen?“'],
              explain: 'Echte Stärke heißt nicht, niemals danebenzuliegen — sondern Fehlentscheidungen ohne Schönreden korrigieren zu können.',
            },
          ],
        }),
      },
      {
        id: 'spso-l9',
        title: 'In-Group/Out-Group, Stereotype, Halo-Effekt & wie Kontakt Vorurteile abbaut (Allports Kontakthypothese)',
        goal: 'Verstehen, wie schnell „Wir gegen Die“-Denken, Out-Group-Homogenität und Halo-Effekt entstehen — und unter welchen vier Bedingungen Kontakt Vorurteile nachhaltig abbaut.',
        set: makeSet('spso-l9-set', now, {
          kind: 'general',
          topic: 'In-Group/Out-Group, Halo-Effekt & Allports Kontakthypothese',
          intro: 'Ein schlichter Münzwurf genügt, damit Menschen „ihre“ Gruppe bevorzugen und „die anderen“ über einen Kamm scheren. Wie entstehen Vorurteile im Kopf — und was baut sie wirklich ab?',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Brückenbauer statt Lagerdenken',
            role: 'Organisations-Psycholog:in',
            setting: 'Zwei fusionierte Abteilungen beäugen sich misstrauisch („Wir sind präzise, die drüben sind alle chaotisch!“).',
            goal: 'Entlarve In-Group-Bias, Halo-Effekt und selbsterfüllende Prophezeiungen — und nutze Allports Kontakthypothese als Bauplan für echte Zusammenarbeit.',
          },
          hook: {
            title: 'Das Minimal-Group-Paradigma (Henri Tajfel, 1971)',
            text: 'Der Sozialpsychologe **Henri Tajfel** zeigte Jugendlichen kurz Gemälde von Paul Klee und Wassily Kandinsky und teilte sie danach (tatsächlich per Zufall!) in „Gruppe Klee“ und „Gruppe Kandinsky“ ein. Niemand kannte die anderen Mitglieder. Danach durften sie anonym Geldpunkte verteilen. Was geschah?',
            check: {
              type: 'choice',
              q: 'Wie verteilten die Jugendlichen das Geld trotz völlig bedeutungsloser Gruppen-Etiketten?',
              options: [
                'Völlig fair 50:50 — ein Kunst-Etikett hat keine emotionale Bedeutung',
                'Sie bevorzugten systematisch ihre eigene Gruppe — und nahmen teils sogar weniger Gesamtgewinn in Kauf, nur um VOR der anderen Gruppe zu liegen!',
                'Sie gaben der fremden Gruppe deutlich mehr Geld aus Höflichkeit',
              ],
              correct: 1,
              why: 'Selbst eine völlig willkürliche Minimal-Gruppe reicht aus, um sofort **In-Group-Favoritismus** auszulösen — die Wurzel der **Sozialen Identitätstheorie** (Tajfel & Turner)!',
            },
          },
          glossary: [
            { term: 'In-Group / Out-Group', def: 'Eigengruppe („Wir“), mit der man sich identifiziert, vs. Fremdgruppe („Die anderen“).' },
            { term: 'Out-Group-Homogenität', def: 'Wahrnehmungsverzerrung: Die fremde Gruppe wirkt „alle gleich“, während die eigene Gruppe als vielfältig wahrgenommen wird.' },
            { term: 'Halo-Effekt', def: 'Überstrahlungsfehler: Ein einziges hervorstechendes Merkmal (z. B. Charisma, Aussehen) färbt unbewusst das Urteil über völlig andere Kompetenzen.' },
            { term: 'Selbsterfüllende Prophezeiung', def: 'Erwartungen an eine Person beeinflussen unser Verhalten ihr gegenüber so, dass sie genau das erwartete Verhalten zeigt (Rosenthal-Effekt).' },
            { term: 'Kontakthypothese', def: 'Gordon Allports Theorie (1954): Kontakt baut Vorurteile ab, besonders bei gleichem Status, gemeinsamen Zielen, Kooperation und institutioneller Unterstützung.' },
          ],
          bites: [
            {
              title: 'Wir vs. Die: Soziale Identität, Stereotype & Out-Group-Homogenität',
              text: 'Laut der **Sozialen Identitätstheorie** (Henri Tajfel & John Turner) ziehen wir einen Teil unseres Selbstwerts aus den Gruppen, zu denen wir gehören (**In-Group**). Daraus entstehen zwei schnelle Automatismen: (1) **In-Group-Favoritismus** (die eigene Gruppe wird wohlwollender beurteilt) und (2) der **Out-Group-Homogenitätseffekt**: Während wir in unserer eigenen Gruppe tausend feine Unterschiede sehen, wirken Menschen einer fremden Gruppe (**Out-Group**) schnell wie eine einzige Masse (*„Die Marketing-Leute sind alle oberflächlich!“*). **Stereotype** sind dabei kognitive Schubladen (System 1), **Vorurteile** die emotionale Bewertung und **Diskriminierung** das konkrete benachteiligende Handeln.',
              analogy: 'Die eigene Gruppe sehen wir in 4K-Auflösung voller Individuen — die fremde Gruppe oft nur in verschwommenen Pixeln.',
              takeaway: 'Sobald ein Satz mit „Die [Gruppe X] sind alle …“ beginnt, hat der Out-Group-Homogenitätseffekt die Auflösung heruntergedreht!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was beschreibt der **Out-Group-Homogenitätseffekt** am treffendsten?',
                options: [
                  'Die Tendenz, Mitglieder einer fremden Gruppe als deutlich ähnlicher („alle gleich“) wahrzunehmen als Mitglieder der eigenen Gruppe',
                  'Die Vorliebe, nur mit Menschen desselben Alters zusammenzuarbeiten',
                  'Die Neigung, Fremde grundsätzlich klüger einzuschätzen als sich selbst',
                ],
                correct: 0,
                why: 'Mit der eigenen Gruppe haben wir vielfältige Einzelerfahrungen; bei der Out-Group übernimmt das pauschale Schubladen-Bild.',
              },
            },
            {
              title: 'Halo-Effekt & Selbsterfüllende Prophezeiung (Rosenthal-Effekt)',
              text: 'Nicht nur Gruppenzugehörigkeit verzerrt unser Urteil — auch einzelne Eindrücke strahlen ab: Beim **Halo-Effekt** („Heiligenschein-Effekt“, Thorndike 1920; Nisbett & Wilson 1977) führt ein einzelnes positives Merkmal (z. B. gewinnendes Lächeln, schicker Anzug, prestigeträchtige Uni) dazu, dass wir der Person unbewusst auch höhere Ehrlichkeit und Fachkompetenz zuschreiben — umgekehrt wirkt der **Horn-Effekt** bei einem einzelnen Makel. Noch weiter geht die **Selbsterfüllende Prophezeiung** (**Rosenthal & Jacobson, 1968**, *Pygmalion im Klassenzimmer*): Als Lehrkräften fälschlich gesagt wurde, zufällig ausgewählte Kinder seien „hochbegabte Spätstarter“, förderten sie diese unbewusst wärmer und geduldiger — und diese Kinder zeigten tatsächlich stärkere Lernzuwächse!',
              pitfall: 'In Bewerbungsgesprächen überstrahlt ein sympathischer Smalltalk oft echte Fachlücken (Halo-Effekt) — deshalb nutzen faire Firmen **strukturierte Interviews** mit vorab festgelegten Bewertungsrastern!',
              takeaway: 'Schutz gegen Halo-Effekt & Stereotype: Kriterien **vorher** festlegen, anonymisiert prüfen und Bewertungen Punkt für Punkt trennen!',
              check: {
                type: 'tf',
                statement: 'Strukturierte Bewerbungsgespräche mit einheitlichen Fragen und Bewertungsrastern senken den Einfluss des Halo-Effekts deutlich.',
                answer: true,
                why: 'Genau! Statt aus einem Bauchgefühl heraus alles zu überstrahlen, zwingt ein festes Raster zur getrennten Bewertung einzelner Kompetenzen.',
              },
            },
            {
              title: 'Was Vorurteile wirklich abbaut: Allports Kontakthypothese & Sherifs Räuberhöhle',
              text: 'Reicht es, zwei verfeindete Gruppen einfach in denselben Raum zu setzen? **Nein — bloßer Kontakt ohne Rahmen kann Vorurteile sogar verschärfen!** Das zeigte **Muzafer Sherifs Räuberhöhlen-Experiment (1954)**: Zwei Gruppen von Jungen in einem Ferienlager bekämpften sich nach Wettbewerben heftig; gemeinsames Essen brachte nur Essensschlachten! Erst als ein **übergeordnetes gemeinsames Ziel** auftrat (gemeinsam die blockierte Wasserversorgung reparieren und den steckengebliebenen Essens-LKW anschieben), schmolz die Feindschaft zu echten Freundschaften! **Gordon Allport (1954)** fasste genau diese **4 Bedingungen der Kontakthypothese** zusammen — bestätigt in einer gigantischen Metaanalyse von **Pettigrew & Tropp (2006) über 515 Studien**: (1) **Gleicher Status**, (2) **Gemeinsame Ziele**, (3) **Kooperation (kein Wettbewerb)** und (4) **Unterstützung durch Autoritäten/Institutionen**.',
              analogy: 'Konkurrenz macht aus Nachbarn Gegner — ein gemeinsames Problem, das man nur zusammen lösen kann, macht aus „Wir vs. Die“ ein neues gemeinsames „Wir“!',
              takeaway: 'Vorurteile schmelzen nicht durch Vorträge oder Konkurrenzspiele, sondern durch gleichberechtigte Kooperation an einem gemeinsamen Ziel!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche der folgenden Bedingungen gehört **NICHT** zu Gordon Allports vier optimalen Voraussetzungen der Kontakthypothese?',
                options: [
                  'Gleicher Status der beteiligten Gruppen in der Begegnung',
                  'Harter Wettbewerb zwischen den Gruppen um einen einzigen Hauptpreis',
                  'Kooperation an einem gemeinsamen, übergeordneten Ziel',
                ],
                correct: 1,
                why: 'Harter Wettbewerb schürt Konflikte und In-Group-Abgrenzung (wie bei Sherif)! Für den Abbau von Vorurteilen braucht es echte **Kooperation** statt Konkurrenz.',
              },
            },
          ],
          figures: [
            {
              caption: 'So verzerrt die soziale Kategorisierung unseren Blick auf „Wir“ (In-Group) und „Die“ (Out-Group).',
              diagram: {
                type: 'compare',
                title: 'In-Group vs. Out-Group Wahrnehmung',
                columns: [
                  { title: 'Eigengruppe (In-Group)', items: ['Hohe wahrgenommene Vielfalt', 'Fehler werden situativ entschuldigt', 'Wohlwollen & Vertrauensvorschuss', 'Stärkt soziale Identität'] },
                  { title: 'Fremdgruppe (Out-Group)', items: ['Out-Group-Homogenität („alle gleich“)', 'Fehler werden Charakter zugeschrieben', 'Schnellere Aktivierung von Stereotypen', 'Wettbewerb verstärkt Abgrenzung'] },
                ],
              },
            },
            {
              caption: 'Gordon Allports Kontakthypothese (1954): Die 4 Bedingungen für wirksamen Vorurteilsabbau.',
              diagram: {
                type: 'concept',
                title: 'Allports Kontakthypothese (4 Säulen)',
                center: 'Vorurteilsabbau',
                branches: [
                  '1. Gleicher Status',
                  '2. Gemeinsame Ziele',
                  '3. Echte Kooperation',
                  '4. Institutionelle Stütze',
                ],
                highlight: '3. Echte Kooperation',
              },
            },
          ],
          example: {
            problem: 'Nach einer Firmenfusion gibt es starke Spannungen zwischen dem alten „Team Nord“ und dem übernommenen „Team Süd“. Die Geschäftsführung plant ein „Teambuilding-Fußballturnier: Nord gegen Süd!“ Warum ist diese Idee psychologisch riskant — und wie gestaltest du es nach Allport besser?',
            steps: [
              'Fehler erkennen: „Nord gegen Süd“ zementiert die alten Gruppen-Grenzen und erzeugt direkten Wettbewerb — genau wie in Phase 1 von Sherifs Räuberhöhlen-Experiment!',
              'Status angleichen: Beide Teams erhalten gleichberechtigte Rollen in gemischten Tandems (kein „Übernehmer vs. Übernommene“).',
              'Übergeordnetes Ziel + Kooperation: Gemischte Nord-Süd-Kleinteams lösen gemeinsam eine echte Kunden-Challenge (nur gemeinsam lösbar!).',
              'Institutionelle Unterstützung: Die Geschäftsführung belohnt ausdrücklich abteilungsübergreifende Erfolge und lebt selbst gemischte Zusammenarbeit vor.',
            ],
            answer: 'Gemischte Teams auf Augenhöhe mit gemeinsamem Ziel statt „Nord gegen Süd“-Wettbewerb setzen alle vier Allport-Bedingungen um.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes Alltagsbeispiel dem exakten sozialpsychologischen Effekt zu!',
              groups: ['In-Group-Bias', 'Out-Group-Homogenität', 'Halo-Effekt', 'Selbsterfüllende Prophezeiung'],
              items: [
                { text: '„Der Bewerber hat so eine warme Stimme und einen tollen Anzug — bestimmt ist er auch in Datenanalyse brillant!“', group: 2 },
                { text: '„Bei uns in der IT sind alle total unterschiedlich, aber die Jurist:innen im 3. Stock ticken doch alle genau gleich.“', group: 1 },
                { text: 'Eine Trainerin hält eine Spielerin für besonders talentiert, gibt ihr mehr Feedback und Einsatzzeit — am Saisonende ist sie tatsächlich Top-Scorerin.', group: 3 },
                { text: 'Nach zufälliger Einteilung in „Team Blau“ und „Team Rot“ bewerten beide Lager die exakt gleiche Idee ihrer eigenen Farbe deutlich kreativer.', group: 0 },
              ],
              hints: ['Ein Merkmal überstrahlt alles = Halo; „die sind alle gleich“ = Out-Group-Homogenität; Erwartung schafft Realität = Prophezeiung.'],
              explain: 'Diese vier Mechanismen laufen täglich unbewusst mit — wer sie beim Namen nennt, urteilt fairer und klarer.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              sourceTitle: 'Notizen nach einem unstrukturierten Bewerbungsgespräch',
              prompt: 'Entlarve die Urteilsfehler! Markiere im Protokoll den **Halo-Effekt**, die **Out-Group-Homogenität** und den **In-Group-Favoritismus**.',
              tags: [
                { id: 'halo', label: 'Halo-Effekt', color: '#d97706' },
                { id: 'homog', label: 'Out-Group-Homogenität', color: '#e11d48' },
                { id: 'ingroup', label: 'In-Group-Favoritismus', color: '#7c3aed' },
              ],
              markup:
                'Kandidat A hat zwar zwei Fachfragen nicht beantwortet, aber [[er hat an meiner eigenen alten Hochschule studiert — da weiß man einfach, dass die Leute passen!|ingroup|Bevorzugung durch geteilte Eigengruppe]] Außerdem [[trat er so charmant und rhetorisch glänzend auf, dass seine Programmierkenntnisse bestimmt ebenfalls erstklassig sind.|halo|Sympathie überstrahlt ungeprüfte Fachkompetenz]] Bei Kandidatin B aus der Nachbarbranche bin ich skeptisch: [[Leute aus Behörden sind doch alle völlig unflexibel und langsam.|homog|Pauschale Gleichmacherei einer Fremdgruppe]]',
              hints: ['Eigene Uni = In-Group; Charme → Fachkompetenz = Halo; „sind doch alle…“ = Out-Group-Homogenität.'],
              explain: 'Genau solche Sätze fallen in unstrukturierten Interviews — ein objektiver Kriterienkatalog schützt davor zuverlässig.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde den gravierenden psychologischen Planungsfehler in diesem Integrations-Programm.',
              steps: [
                'Zwei Schulen mit langjähriger Rivalität sollen ein besseres Verhältnis aufbauen.',
                'Die Organisatoren holen die Schulleitungen beider Seiten als aktive Unterstützer mit ins Boot (institutionelle Stütze).',
                'Als Hauptprogrammpunkt treten „Schule A“ gegen „Schule B“ in einem harten Quiz-Wettbewerb an, bei dem nur die Siegermannschaft ein Preisgeld gewinnt — denn Hauptsache, sie sind im selben Raum!',
              ],
              errorIndex: 2,
              fixes: [
                'Bloße räumliche Nähe plus direkter Wettbewerb zwischen getrennten Gruppen verstärkt Feindschaft statt sie abzubauen! Nach Allport & Sherif braucht es **gemischte Teams**, gleichen Status und **Kooperation** für ein gemeinsames Ziel.',
                'Unterstützung durch die Schulleitung ist schädlich für die Kontakthypothese.',
                'Vorurteile lassen sich grundsätzlich niemals durch Kontakt beeinflussen.',
              ],
              correctFix: 0,
              hints: ['Prüfe Schritt 3 gegen Allports vier Bedingungen und Sherifs Räuberhöhlen-Experiment!'],
              explain: 'Kontakt wirkt nicht magisch durch bloße Anwesenheit — erst gleiche Augenhöhe und gemeinsame Kooperation bauen Grenzen ab.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die zwei zentralen Fachbegriffe zu Stereotypen und Vorurteilsabbau.',
              text: 'Wenn ein einzelner positiver Eindruck (z. B. Attraktivität) das Urteil über völlig andere Fähigkeiten überstrahlt, wirkt der {{1}}-Effekt; laut Gordon Allports {{2}} bauen Begegnungen Vorurteile besonders bei gleichem Status und Kooperation ab.',
              gaps: [['Halo'], ['Kontakthypothese']],
              distractors: ['Stroop', 'Dissonanz'],
              hints: ['Englisches Wort für „Heiligenschein“ + Allports berühmte Hypothese zum Kontakt zwischen Gruppen.'],
              explain: 'Halo-Effekt und Kontakthypothese gehören zu den meistreplizierten Konzepten der Sozialpsychologie.',
            },
            {
              type: 'scenario',
              prompt: 'Organisations-Mission: Zwei verfeindete Abteilungen (Entwicklung vs. Vertrieb) werfen sich gegenseitig Fehler vor. Wende Allports Kontakthypothese und Anti-Halo-Regeln an!',
              start: 'k1',
              meters: [
                { id: 'zusammenhalt', label: 'Gemeinsames „Wir“', init: 35, min: 0, max: 100, unit: '%' },
                { id: 'fairness', label: 'Urteils-Objektivität', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'k1',
                  text: 'Entwicklung lästert: „Die Vertriebler versprechen doch alle das Blaue vom Himmel!“ Vertrieb kontert: „Die Entwickler sitzen alle im Elfenbeinturm!“ Die Geschäftsführung bittet dich um ein Workshop-Konzept. Was schlägst du vor?',
                  choices: [
                    {
                      text: 'Gemischte 4er-Teams (je 2 Entwicklung + 2 Vertrieb) auf Augenhöhe lösen gemeinsam eine echte Top-Kunden-Aufgabe, die keine Seite allein schafft — ausdrücklich unterstützt von beiden Abteilungsleitungen.',
                      next: 'k2_coop',
                      score: 2,
                      feedback: 'Alle 4 Allport-Bedingungen sitzen! Gleicher Status, gemeinsames Ziel, Kooperation und Rückhalt von oben.',
                      effects: { zusammenhalt: 35, fairness: 20 },
                    },
                    {
                      text: 'Ein offenes Streit-Duell „Entwicklung gegen Vertrieb“ mit anschließendem Firmen-Bowling der beiden Abteilungen gegeneinander.',
                      next: 'k2_rival',
                      score: 0,
                      feedback: 'Wettbewerb zwischen bestehenden Gruppen vertieft das Lagerdenken (wie in Sherifs Räuberhöhle!).',
                      effects: { zusammenhalt: -20, fairness: -10 },
                    },
                  ],
                },
                {
                  id: 'k2_coop',
                  text: 'Die gemischten Teams arbeiten überraschend gut zusammen — alte Schubladen bröckeln! Zum Schluss sollen die Team-Ideen prämiert werden. Ein extrem charismatischer Vertriebs-Kollege präsentiert super charmant, aber ohne technische Prüfung. Wie schützt du die Jury vor dem Halo-Effekt?',
                  choices: [
                    {
                      text: 'Wir bewerten alle Vorschläge nach einer vorab festgelegten, getrennten Punkte-Matrix (Kundennutzen, technische Machbarkeit, Aufwand) — unabhängig vom Präsentations-Charme!',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Perfekt! Strukturierte Kriterien neutralisieren den Halo-Effekt und stärken das Vertrauen in faire Entscheidungen.',
                      effects: { zusammenhalt: 25, fairness: 35 },
                    },
                    {
                      text: 'Wir lassen einfach spontan per Applauslautstärke abstimmen — wer am sympathischsten auftritt, gewinnt!',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Die Kooperation war stark, aber die Applaus-Wahl belohnt den Halo-Effekt und frustriert die Fachleute.',
                      effects: { zusammenhalt: -10, fairness: -25 },
                    },
                  ],
                },
                {
                  id: 'k2_rival',
                  text: 'Nach dem Streit-Duell und Bowling-Wettkampf sind die Fronten verhärteter denn je. Wie korrigierst du das Konzept nach Allport?',
                  choices: [
                    {
                      text: 'Ich breche die Lager auf: Gemischte Tandems arbeiten ab morgen auf Augenhöhe an einem gemeinsamen Pilotkunden, mit messbarer gemeinsamer Zielprämie.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Guter Kurswechsel! Übergeordnete gemeinsame Ziele bauen endlich Brücken statt Mauern.',
                      effects: { zusammenhalt: 35, fairness: 20 },
                    },
                    {
                      text: 'Ich halte einen 90-minütigen Moralvortrag, dass Vorurteile schlecht sind.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Belehrungen ohne echte Kooperation verändern das Lagerdenken im Alltag kaum.',
                      effects: { zusammenhalt: -15, fairness: -5 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Brillant umgesetzt! Durch Allports Kontakthypothese und strukturierte Bewertung ist aus „Wir gegen Die“ ein echtes gemeinsames Team geworden.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Stark gelernt: Kooperation an gemeinsamen Zielen + objektive Kriterien schlagen sowohl Lagerdenken als auch den Halo-Effekt.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Die Gräben blieben bestehen. Starte den Durchlauf noch einmal und nutze gemischte Kooperation statt Wettbewerb!',
                  choices: [],
                },
              ],
              hints: ['Allport: Gleicher Status + gemeinsames Ziel + Kooperation + Rückhalt! Gegen Halo-Effekt: vorab definierte Bewertungskriterien!'],
              explain: 'Sozialpsychologie wird erst durch gutes Design wirksam: Rahmenbedingungen verändern Verhalten nachhaltiger als reine Appelle.',
            },
          ],
        }),
      },
    ],
    test: makeSet('spso-st3-test', now, {
      kind: 'general',
      topic: 'Stufentest: Wahrnehmung, Dissonanz & Vorurteile',
      intro: 'Prüfe dein Verständnis zu Attributionsfehlern, Festingers kognitiver Dissonanz, In-Group/Out-Group, Halo-Effekt und Allports Kontakthypothese.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes Beispiel dem exakt passenden sozialpsychologischen Konzept aus Stufe 3 zu.',
          groups: ['Fundamentaler Attributionsfehler', 'Kognitive Dissonanz / Effort Justification', 'Halo-Effekt', 'Out-Group-Homogenität'],
          items: [
            { text: '„Die neue Kollegin war heute kurz angebunden — sie ist bestimmt eine herzlose Person!“', group: 0 },
            { text: '„Der teure Kurs war echt zäh, aber weil ich 800 € bezahlt habe, muss er eigentlich super wertvoll sein!“', group: 1 },
            { text: '„Weil der Kandidat so gepflegt und redegewandt wirkt, ist er sicher auch extrem zuverlässig bei Buchhaltungsdetails.“', group: 2 },
            { text: '„Wir in unserem Studiengang sind total bunt gemischt — aber die Leute aus Fachbereich B sind doch alle völlig gleich.“', group: 3 },
          ],
          hints: ['Charakter statt Umstand = FAE; teures schönreden = Dissonanz; 1 Eindruck überstrahlt alles = Halo; „alle gleich“ = Homogenität.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Auswertung des 1-Dollar-vs.-20-Dollar-Experiments (Festinger & Carlsmith, 1959).',
          steps: [
            'Versuchspersonen führten eine Stunde lang eine extrem eintönige Aufgabe durch und sollten danach der nächsten Person sagen, sie habe Spaß gemacht.',
            'Die 20-Dollar-Gruppe hatte eine klare äußere Rechtfertigung für die kleine Lüge und erlebte daher wenig innere Spannung.',
            'Deshalb bewertete die 20-Dollar-Gruppe die Aufgabe am Ende deutlich spannender als die 1-Dollar-Gruppe.',
          ],
          errorIndex: 2,
          fixes: [
            'Genau umgekehrt! Die **1-Dollar-Gruppe** erlebte hohe kognitive Dissonanz (zu wenig äußere Rechtfertigung) und redete sich die langweilige Aufgabe deshalb tatsächlich interessanter!',
            'Es gab im Experiment überhaupt keine Geldzahlung.',
            'Beide Gruppen verweigerten das Experiment komplett.',
          ],
          correctFix: 0,
          hints: ['Welche Gruppe musste ihre eigene Einstellung verbiegen, weil der Lohn als Ausrede nicht ausreichte?'],
        },
        {
          type: 'order',
          prompt: 'Bringe die Schritte einer fairen Ursachen- und Urteilsprüfung in die sinnvollste Reihenfolge.',
          items: [
            'Ersten Reflex („Charakter-Etikett!“ oder „Halo-Eindruck!“) bewusst bemerken und kurz stoppen',
            'Situative Faktoren und Konsens prüfen („Hatten andere in derselben Lage dasselbe Problem?“)',
            'Vorab definierte, beobachtbare Kriterien statt Bauchgefühl anlegen',
            'Urteil fair treffen und bei Bedarf gemeinsam das System statt die Person verbessern',
          ],
          hints: ['Erst innehalten → Kontext/Kelley prüfen → objektive Kriterien → faire Konsequenz.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die zwei zentralen Fachbegriffe zu Selbstwert und Vorurteilsabbau.',
          text: 'Wer eigene Erfolge seinem Talent und eigene Misserfolge nur dem Pech zuschreibt, zeigt den {{1}} Bias; laut Gordon Allports {{2}} baut Begegnung Vorurteile vor allem durch Kooperation an gemeinsamen Zielen ab.',
          gaps: [['Self-Serving', 'selbstwertdienlichen'], ['Kontakthypothese']],
          distractors: ['Bystander', 'Stroop'],
          hints: ['Englisch für „selbstwertdienlich“ + Allports berühmte Hypothese.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Bedingungen gehören zu Gordon Allports Kontakthypothese (1954) für den nachhaltigen Abbau von Vorurteilen?',
          options: [
            'Gleicher Status der beteiligten Gruppen in der Kontaktsituation',
            'Gemeinsame, übergeordnete Ziele',
            'Echte Kooperation statt Konkurrenz',
            'Institutionelle Unterstützung durch Normen oder Führung',
          ],
          correct: [0, 1, 2, 3],
          hints: ['Alle vier Bedingungen zusammen bilden das klassische Allport-Quartett!'],
        },
      ],
    }),
    project: {
      title: 'Praxis-Projekt Stufe 3: Dein Wahrnehmungs- & Debiasing-Spiegel',
      brief: 'Untersuche anhand dreier kurzer Alltagssituationen deine eigenen Urteilsmuster — und baue konkrete Gegenmaßnahmen für fairere Entscheidungen.',
      steps: [
        'FAE-Check (Kelley): Beschreibe eine Situation, in der dich das Verhalten einer anderen Person genervt hat. Notiere (a) dein erstes Charakter-Urteil, (b) 2 plausible situative Erklärungen und (c) das Ergebnis der drei Kelley-Fragen (Konsens, Distinktheit, Konsistenz).',
        'Dissonanz-Audit: Nenne eine vergangene Entscheidung (z. B. Abo, Anschaffung, Projekt), die du dir anfangs schöngeredet hast. Wende die Befreiungsfrage („Würde ich das heute neu wählen?“) an und formuliere eine ehrliche Konsequenz.',
        'Allport-Design: Skizziere für zwei Gruppen mit Vorurteilen (z. B. zwei Abteilungen, Generationen oder Fachbereiche) ein konkretes Begegnungs-Format, das alle 4 Bedingungen von Allports Kontakthypothese erfüllt.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Sauberer Perspektivwechsel vom FAE zur situativen Kelley-Prüfung', points: 3 },
        { criterion: 'Ehrliche Dissonanz-Analyse mit konkretem Außenperspektiven-Test', points: 3 },
        { criterion: 'Praxistaugliches Kontakt-Format mit allen 4 Allport-Bedingungen', points: 4 },
      ],
      solution:
        'Beispiel-Lösung:\n1. FAE-Check:\n- Situation: Kommilitone antwortet 4 Tage nicht auf Projekt-Nachrichten.\n- Erster Impuls (FAE): „Unzuverlässig und faul!“\n- Situative Alternativen: Krankheitsfall, Prüfungs-Überschneidung, Benachrichtigungen stummgeschaltet.\n- Kelley: Sonst immer pünktlich (hohe Distinktheit, niedrige Konsistenz) → erst freundlich nachfragen statt vorverurteilen!\n2. Dissonanz-Audit:\n- Entscheidung: Teure Lern-App mit Jahresabo, die ich seit 2 Monaten nicht nutze, mir aber mit „Ich starte nächsten Montag voll durch!“ schönrede.\n- Außenperspektiven-Test: Würde ich sie heute neu abonnieren? Nein! → Sofort kündigen, keine weitere Zeit/Aufmerksamkeit verschwenden.\n3. Allport-Format (Studierende & Berufserfahrene im Verein):\n- Gleicher Status: Gemischte Tandems ohne „Chef/Azubi“-Rollen.\n- Gemeinsames Ziel: Gemeinsam ein lokales Sommer-Event organisieren.\n- Kooperation: Jedes Tandem löst Aufgaben, die Erfahrung UND digitale Tools verbinden.\n- Institutionelle Stütze: Vorstand lobt und unterstützt ausdrücklich die Tandem-Arbeit.',
    },
  };

  // =========================================================================
  // STUFE 4: Überzeugung, Konflikte & Ethisch Verhandeln
  // =========================================================================
  const s4: Stage = {
    id: 'spso-st4',
    name: 'Stufe 4: Überzeugung, Konflikte & Ethisch Verhandeln',
    goal: 'Cialdinis 6+1 Überzeugungsprinzipien ethisch anwenden und Manipulation durchschauen, Konflikte auf Glasls Eskalationsstufen sicher deeskalieren und nach dem Harvard-Konzept souverän verhandeln.',
    sheet: `# Sozialpsychologie & Kommunikation – Stufe 4 Spickzettel

- **Die 6+1 Prinzipien der Überzeugung (Robert Cialdini):**
  1. **Reziprozität:** Wer zuerst aufrichtig gibt, weckt das Bedürfnis nach Gegenleistung (*Schutz:* Geschenke von Verkaufsabsicht trennen).
  2. **Commitment & Konsistenz:** Wer klein „Ja“ sagt (*Foot-in-the-Door*), bleibt später eher konsistent dabei (*Schutz:* Alte Zusagen bei neuen Fakten mutig revidieren).
  3. **Soziale Bewährtheit (Social Proof):** In Unsicherheit folgen wir dem Verhalten vieler ähnlicher Menschen (*Schutz:* Echte Bewertungen vs. gekaufte/künstliche Zahlen prüfen).
  4. **Sympathie:** Wir sagen leichter „Ja“ zu Menschen, die uns ähnlich sind, zuhören und ehrlich wertschätzen.
  5. **Autorität:** Echte Expertise und Transparenz schaffen Vertrauen (*Schutz:* Titel/Kittel von echter Fachkompetenz trennen).
  6. **Knappheit:** Was selten oder befristet ist, wirkt begehrlicher (Verlustaversion & Reaktanz) (*Schutz:* Künstliche Countdowns entlarven!).
  7. **Einheit (Unity):** Geteilte Identität („Wir gehören zusammen“ — Familie, Gemeinschaft, geteilte Werte).
- **Konflikteskalation (Friedrich Glasl — 9 Stufen in 3 Phasen):**
  - **Phase 1 (Stufen 1–3 · Win-Win):** 1 Verhärtung → 2 Debatte & Polemik → 3 Taten statt Worte *(noch selbst lösbar oder mit Moderation)*.
  - **Phase 2 (Stufen 4–6 · Win-Lose):** 4 Images & Koalitionen → 5 **Gesichtsverlust** → 6 Drohstrategien *(ab hier meist externe Mediation nötig!)*.
  - **Phase 3 (Stufen 7–9 · Lose-Lose):** 7 Begrenzte Vernichtung → 8 Zersplitterung → 9 Gemeinsam in den Abgrund *(Machteingriff nötig)*.
  - **Deeskalations-Hebel:** Taktische Pause, **Gesichtswahrung** („goldene Brücke“ bauen), Metakommunikation & zurück zur gemeinsamen Sache.
- **Das Harvard-Verhandlungskonzept (Fisher, Ury & Patton — „Getting to Yes“):**
  1. **Menschen und Probleme trennen** (hart in der Sache, weich zum Menschen).
  2. **Interessen statt Positionen** klären (*Orangen-Dilemma:* Schale vs. Saft!).
  3. **Optionen zum beiderseitigen Vorteil** entwickeln (Kuchen vergrößern statt stur halbieren).
  4. **Objektive Kriterien** nutzen (Marktpreise, Tarifspiegel, Gutachten, Standards).
  - **BATNA** (*Best Alternative to a Negotiated Agreement*): Deine beste Alternative bei Scheitern = wahre Verhandlungsmacht!
  - **ZOPA** (*Zone of Possible Agreement*): Einigungsbereich zwischen dem Limit der einen und dem Limit der anderen Seite.`,
    lessons: [
      {
        id: 'spso-l10',
        title: 'Die 6+1 Prinzipien der Überzeugung (Cialdini: Reziprozität, Knappheit, Social Proof, Konsistenz — nutzen & durchschauen!)',
        goal: 'Alle sieben Überzeugungshebel von Robert Cialdini sicher erkennen, ethisch für eigene Ideen nutzen und manipulative Dark Patterns im Alltag abwehren.',
        set: makeSet('spso-l10-set', now, {
          kind: 'general',
          topic: 'Die 6+1 Prinzipien der Überzeugung nach Robert Cialdini',
          intro: 'Ein einziges Minzbonbon zur Restaurantrechnung steigert das Trinkgeld um über 14 % — zwei Bonbons mit persönlichem Blick um über 20 %. Warum wir oft „Ja“ sagen, bevor unser Verstand es merkt!',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Einfluss-Detektiv: Überzeugen vs. Manipulieren',
            role: 'Verhaltens-Strateg:in',
            setting: 'Von Buchungsportalen („Nur noch 1 Zimmer verfügbar!“) bis zum Pitch vor deinem Team: Überall wirken sieben mächtige psychologische Abkürzungen.',
            goal: 'Enttarne jeden Cialdini-Hebel in Sekunden, durchschaue künstlichen Druck und nutze die Prinzipien fair für deine eigenen Projekte.',
          },
          hook: {
            title: 'Das Minzbonbon-Experiment (Strohmetz et al., 2002)',
            text: 'In einer Feldstudie gaben Kellner:innen einem Teil der Gäste zur Rechnung ein kleines Minzbonbon dazu. In einer dritten Gruppe gaben sie ein Bonbon, gingen kurz weg, drehten sich dann noch einmal um und sagten lächelnd: *„Für so nette Gäste noch ein zweites!“* Wie stark stieg das Trinkgeld?',
            analogy: 'Ein winziges, unerwartetes Geschenk löst ein tief verankertes menschliches Ur-Programm aus: „Ich möchte mich revanchieren!“',
            check: {
              type: 'choice',
              q: 'Welches Überzeugungsprinzip nach Robert Cialdini löste den Trinkgeld-Sprung (+23 %!) aus?',
              options: [
                'Knappheit (es gab kaum noch Minzbonbons im Lager)',
                'Reziprozität (Geben weckt das Bedürfnis nach Gegenleistung — besonders wenn es persönlich und unerwartet ist)',
                'Autorität (die Kellner:innen trugen besonders edle Uniformen)',
              ],
              correct: 1,
              why: '**Reziprozität** ist eines der universellsten Sozialgesetze: Eine kleine, persönliche Vorleistung erzeugt ein starkes Bedürfnis, sich erkenntlich zu zeigen.',
            },
          },
          glossary: [
            { term: 'Reziprozität', def: 'Soziale Norm der Gegenseitigkeit: Wer zuerst etwas Wertvolles gibt, erhält deutlich häufiger Zustimmung oder Hilfe zurück.' },
            { term: 'Commitment & Konsistenz', def: 'Menschen wollen zu ihren einmal getroffenen (besonders öffentlichen/schriftlichen) Zusagen stehen (Foot-in-the-Door).' },
            { term: 'Social Proof', def: 'Soziale Bewährtheit: In Unsicherheit orientieren wir uns daran, was viele (uns ähnliche) Menschen tun oder empfehlen.' },
            { term: 'Knappheit', def: 'Begrenzte Stückzahl oder Zeit steigert den wahrgenommenen Wert und weckt Verlustangst (Reaktanz).' },
            { term: 'Einheit (Unity)', def: 'Cialdinis 7. Prinzip: Das Gefühl einer geteilten Identität („Wir“ — z. B. gemeinsame Herkunft, Berufsgruppe, Wertegemeinschaft).' },
          ],
          bites: [
            {
              title: 'Die ersten 4 Hebel: Reziprozität, Konsistenz, Social Proof & Sympathie',
              text: 'Der Sozialpsychologe **Robert Cialdini** arbeitete jahrelang verdeckt bei Verkäufern, Spendensammlern und Werbeprofis mit und destillierte zunächst 6 (später 7) universelle Prinzipien: (1) **Reziprozität** (zuerst echten Nutzen geben — z. B. hilfreiche Checkliste teilen), (2) **Commitment & Konsistenz** (kleiner erster Schritt erhöht große spätere Bereitschaft — **Foot-in-the-Door**, Freedman & Fraser 1966), (3) **Soziale Bewährtheit (Social Proof)** (Goldstein et al. 2008: Hotelschild *„75 % der Gäste in DIESEM Zimmer nutzen ihr Handtuch mehrfach“* schlug allgemeine Umweltschilder um über 30 %!), und (4) **Sympathie** (Ähnlichkeit, echtes Interesse, aufrichtige Anerkennung).',
              analogy: 'Cialdinis Prinzipien sind wie mentale Abkürzungen (Heuristiken) von System 1 — sie sparen uns Prüf-Zeit, wenn sie ehrlich sind, und kosten uns Geld, wenn sie gefälscht sind.',
              takeaway: 'Social Proof wirkt am stärksten, wenn die Vergleichsgruppe uns **möglichst ähnlich** ist („Gäste in genau diesem Zimmer“).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Eine Umwelt-Initiative bittet Bürger erst, einen winzigen Aufkleber ins Fenster zu kleben. Zwei Wochen später sagen genau diese Haushalte viermal häufiger „Ja“ zu einem großen Gartenschild. Welches Prinzip greift?',
                options: [
                  'Commitment & Konsistenz (Foot-in-the-Door)',
                  'Knappheit',
                  'Autorität',
                ],
                correct: 0,
                why: 'Der kleine erste Schritt verändert das Selbstbild („Ich bin jemand, der so etwas unterstützt!“) — um konsistent zu bleiben, folgt das große „Ja“!',
              },
            },
            {
              title: 'Autorität, Knappheit & das 7. Prinzip: Einheit (Unity) — Ethisch vs. Dark Pattern',
              text: 'Drei weitere Hebel vervollständigen das System: (5) **Autorität** (glaubwürdige Expertise — besonders überzeugend, wenn man kleine Schwächen *zuerst* transparent nennt!), (6) **Knappheit** (Verlustangst + psychologische **Reaktanz**: Was bald weg ist, wollen wir erst recht!), und (7) **Einheit (Unity)** — Cialdinis siebtes Prinzip: gemeinsame Identität (*„Wir als Eltern / wir als Ingenieur:innen / wir aus derselben Stadt“*). Wo liegt die rote Linie zwischen **ethischer Überzeugung** und **Manipulation (Dark Patterns)**? Ethisches Überzeugen nutzt **echte** Fakten (z. B. echte Fachkompetenz, wirklich begrenzte Seminarplätze); Manipulation **erfindet** sie (Fake-Countdowns, gekaufte 5-Sterne-Reviews, gespielte Geschenke).',
              contrast: {
                myth: '„Wer Cialdinis Prinzipien nutzt, manipuliert automatisch andere Menschen.“',
                reality: 'Die Prinzipien sind Werkzeuge wie Sprache selbst: Echte Referenzen, hilfreiche Vorleistungen und transparente Expertise helfen dem Gegenüber bei einer guten Entscheidung — erst Täuschung macht sie zu Manipulation!',
                why: 'Wer die Grenze kennt, kommuniziert wirkungsvoll UND bleibt 100 % integer.',
              },
              takeaway: 'Die Ethik-Regel: Niemals Knappheit, Referenzen oder Expertise erfinden — sondern echte Stärken klar sichtbar machen!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Eine Webseite, deren „Nur noch 04:59 Minuten gültig!“-Timer nach jedem Neuladen der Seite wieder von vorn startet, ist ein manipulatives Dark Pattern auf Basis falscher Knappheit.',
                answer: true,
                why: 'Genau! Künstlich vorgetäuschte Knappheit nutzt unsere Verlustaversion unethisch aus — ein klares Warnsignal zum Wegklicken.',
              },
            },
            {
              title: 'Selbstverteidigung gegen Druck-Taktiken & Framing-Check im Labor',
              text: 'Ein beliebter Verkaufstrick kombiniert Reziprozität mit Kontrast — die **Door-in-the-Face-Technik** (Cialdini et al., 1975): Erst kommt eine absurd hohe Forderung (*„Kaufst du 10 Lose für 50 €?“ → Nein!*), dann ein „Entgegenkommen“ (*„Okay, dann wenigstens 1 Schokoriegel für 5 €?“ → Ja!*). Weil der Verkäufer „nachgegeben“ hat, fühlen wir uns zu einer Gegenleistung verpflichtet! Dein Schutz-Dreiklang gegen jeden Cialdini-Trick: (1) **Gefühlte Eile sofort als Alarm deuten**, (2) **Trick vom echten Produktnutzen trennen** (*„Will ich das Ding auch ohne Rabatt-Countdown und Geschenk?“*), (3) **24-Stunden-Puffer** einlegen. Teste im Labor zusätzlich, wie **Framing** (Gewinn vs. Verlust) deine Entscheidung lenkt!',
              analogy: 'Wie ein Werbeblocker im Kopf: Sobald du das Label „künstliche Knappheit“ oder „Door-in-the-Face“ draufklebst, verliert der Zauber sofort seine Kraft.',
              takeaway: 'Den psychologischen Trigger beim Namen nennen („Aha, Door-in-the-Face!“) holt sofort dein kritisches Denken zurück ans Steuer.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Woran unterscheidet sich **Door-in-the-Face** klar von **Foot-in-the-Door**?',
                options: [
                  'Door-in-the-Face startet mit einer überzogenen großen Bitte (Ablehnung erwartet) und weicht dann auf die eigentliche kleinere Bitte zurück; Foot-in-the-Door startet klein und steigert danach',
                  'Foot-in-the-Door arbeitet mit Drohungen, Door-in-the-Face mit Gesetzen',
                  'Beide Begriffe bedeuten exakt dasselbe',
                ],
                correct: 0,
                why: 'Foot-in-the-Door nutzt **Konsistenz** (klein → groß); Door-in-the-Face nutzt **Reziprozität** des gegenseitigen Nachgebens + Kontrasteffekt (riesig → kleiner)!',
              },
            },
          ],
          figures: [
            {
              caption: 'Kompakt-Übersicht über Robert Cialdinis 6+1 Prinzipien der Überzeugung.',
              diagram: {
                type: 'table',
                title: 'Cialdinis 6+1 Prinzipien im Überblick',
                headers: ['Prinzip', 'Psychologischer Motor', 'Schutz-Frage'],
                rows: [
                  ['Reziprozität', 'Geben verpflichtet innerlich', 'Geschenk oder Köder?'],
                  ['Konsistenz', 'Zu Zusagen stehen wollen', 'Stimmt es noch heute?'],
                  ['Social Proof', 'Mehrheit als Kompass', 'Echte oder Fake-Reviews?'],
                  ['Sympathie', 'Ähnlichkeit & Wärme', 'Mag ich Mensch oder Deal?'],
                  ['Autorität', 'Vertrauen in Experten', 'Echte Kompetenz geprüft?'],
                  ['Knappheit', 'Angst etwas zu verpassen', 'Echt knapp oder Timer-Trick?'],
                  ['Einheit (Unity)', 'Geteilte „Wir“-Identität', 'Teilen wir echte Fakten?'],
                ],
              },
            },
            {
              caption: 'Die klare Grenze zwischen ethischem Überzeugen und manipulativen Dark Patterns.',
              diagram: {
                type: 'compare',
                title: 'Ethische Überzeugung vs. Manipulation',
                columns: [
                  { title: 'Ethisch (Aufklärung)', items: ['Echter Nutzen vorab (Reziprozität)', 'Echte, verifizierte Referenzen', 'Transparente Vor- & Nachteile', 'Zeit für freie Entscheidung'] },
                  { title: 'Manipulation (Dark Pattern)', items: ['Fake-Countdowns (falsche Knappheit)', 'Gekaufte 5-Sterne-Bewertungen', 'Künstlicher Druck & Schuldgefühle', 'Widerruf & Kosten versteckt'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Du möchtest dein Team ethisch für ein neues, besseres Dokumentations-Tool gewinnen — ganz ohne Druck oder Manipulation. Wie nutzt du 3 Cialdini-Prinzipien sauber?',
            steps: [
              'Reziprozität (echter Vorab-Nutzen): Du baust vorab eine fertige Vorlage für den mühsamsten Wochenbericht des Teams, sodass alle sofort 20 Minuten sparen.',
              'Soziale Bewährtheit (ähnliche Gruppe): Du bittest zwei respektierte Kolleg:innen aus dem eigenen Team, das Tool eine Woche zu testen und ehrlich ihre Erfahrungen zu berichten.',
              'Commitment (kleiner freiwilliger Schritt): Statt sofort einen verbindlichen Jahreswechsel durchzudrücken, schlägst du einen unverbindlichen 2-Wochen-Pilot vor — plus ehrliche Nennung einer Schwäche (stärkt Autorität/Vertrauen!).',
            ],
            answer: 'Vorab-Nutzen + Pilot-Erfahrung von Kolleg:innen + kleiner freiwilliger Test überzeugen nachhaltig und 100 % ethisch.',
          },
          labs: [
            {
              type: 'psychLab',
              mode: 'bias',
              preset: 'framing',
              experiment: 'Framing & Überzeugungs-Labor',
              ask: 'Teste alle 4 Entscheidungs-Szenarien und beobachte an dir selbst, wie Verlust-Framing (verwandt mit Knappheit!) deine Wahl dreht!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Welches Cialdini-Prinzip wird hier eingesetzt? Ordne jedes Beispiel exakt zu!',
              groups: ['Reziprozität', 'Social Proof', 'Knappheit', 'Einheit (Unity)'],
              items: [
                { text: '„Über 4.200 Studierende deiner Universität nutzen diese Vorlage bereits für ihre Abschlussarbeit.“', group: 1 },
                { text: 'Ein Berater teilt zuerst eine kostenlose, individuell angepasste Fehleranalyse, bevor er sein Paket vorstellt.', group: 0 },
                { text: '„Für den Praxis-Workshop sind wegen der Laborplätze nur noch 3 Plätze verfügbar.“', group: 2 },
                { text: '„Als ehemalige Absolventinnen derselben Fakultät wissen wir beide, wie anspruchsvoll der Berufseinstieg ist.“', group: 3 },
                { text: '„Letzte Chance: Die Sonderedition wird nach heute Abend nie wieder produziert!“', group: 2 },
              ],
              hints: ['Vorab-Gabe = Reziprozität; Mehrheit = Social Proof; Begrenzung = Knappheit; gemeinsame „Wir“-Identität = Einheit.'],
              explain: 'Sobald du das aktive Prinzip erkennst, kannst du prüfen, ob dahinter echter Wert oder nur ein Verkaufstrick steckt.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              sourceTitle: 'Werbe-E-Mail eines Online-Seminars (Trigger-Analyse)',
              prompt: 'Seziere diese Verkaufs-Mail! Markiere **Reziprozität**, **Autorität**, **Social Proof** und **Knappheit**.',
              tags: [
                { id: 'rezip', label: 'Reziprozität', color: '#059669' },
                { id: 'autor', label: 'Autorität', color: '#2563eb' },
                { id: 'proof', label: 'Social Proof', color: '#7c3aed' },
                { id: 'knapp', label: 'Knappheit', color: '#e11d48' },
              ],
              markup:
                'Hallo! Als kleines Dankeschön [[schenken wir dir vorab unser 25-seitiges E-Book völlig gratis zum Download.|rezip|Vorab-Geschenk weckt Gegenseitigkeitsgefühl]] Der Kurs wurde [[von zwei promovierten Wirtschaftspsychologen mit 15 Jahren Forschungserfahrung entwickelt.|autor|Verweis auf Titel und Fach-Expertise]] Bereits [[über 12.800 Teilnehmende haben den Kurs mit 4,9 Sternen weiterempfohlen.|proof|Soziale Bewährtheit durch große Nutzerzahl]] Achtung: [[Nur noch für die nächsten 2 Stunden sind die letzten 4 Plätze zum Aktionspreis freigeschaltet!|knapp|Zeit- und Mengenbegrenzung erzeugt Dringlichkeit]]',
              hints: ['Gratis-E-Book = Reziprozität; Titel/Forschung = Autorität; 12.800 Nutzer = Social Proof; 2 Stunden / 4 Plätze = Knappheit.'],
              explain: 'In fast jeder starken Marketing-Mail greifen 3 bis 5 Cialdini-Hebel gleichzeitig ineinander — wer sie markieren kann, entscheidet wieder frei!',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde den Fehler in dieser Analyse von Einfluss-Techniken.',
              steps: [
                'Bei Foot-in-the-Door startet man mit einer kleinen Bitte und steigert später, weil Menschen konsistent bleiben wollen.',
                'Bei Door-in-the-Face startet man mit einer sehr großen Bitte (die abgelehnt wird) und weicht dann auf die eigentliche kleinere Bitte zurück.',
                'Ein Onlineshop, der einen künstlichen „Nur noch 3 Minuten!“-Countdown einblendet, welcher sich bei jedem Browser-Refresh zurücksetzt, betreibt völlig ethische, faktenbasierte Knappheit.',
              ],
              errorIndex: 2,
              fixes: [
                'Ein zurücksetzbarer Fake-Countdown ist ein klassisches manipulatives **Dark Pattern** (erfundene Knappheit), das Verlustangst täuschend ausnutzt — das Gegenteil ethischer Überzeugung!',
                'Door-in-the-Face startet immer mit der allerkleinsten Bitte.',
                'Foot-in-the-Door hat nichts mit Konsistenz zu tun.',
              ],
              correctFix: 0,
              hints: ['Prüfe, ob ein Fake-Countdown ethisch ist oder ein manipulatives Dark Pattern!'],
              explain: 'Echte Knappheit informiert ehrlich über knappe Kapazitäten; Fake-Timer täuschen und zerstören langfristig Vertrauen.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die drei zentralen Fachbegriffe aus Robert Cialdinis Überzeugungsforschung.',
              text: 'Die Norm, eine Vorleistung zu erwidern, heißt {{1}}; das Prinzip, dass wir uns in Unsicherheit am Verhalten vieler ähnlicher Menschen orientieren, heißt {{2}}; und Cialdinis siebtes Prinzip über geteilte „Wir“-Identität lautet {{3}}.',
              gaps: [['Reziprozität'], ['Social Proof', 'Soziale Bewährtheit'], ['Einheit', 'Unity']],
              distractors: ['Groupthink', 'Halo-Effekt'],
              hints: ['Gegenseitigkeit + engl. „Sozialer Beweis“ + das 7. Prinzip (Unity).'],
              explain: 'Mit diesen 6+1 Prinzipien erkennst du fast jede Überzeugungsstrategie in Sekunden.',
            },
            {
              type: 'scenario',
              prompt: 'Einfluss-Praxis: Zuerst musst du einen aggressiven Vertriebler durchschauen, dann dein eigenes Team ethisch überzeugen!',
              start: 'p1',
              meters: [
                { id: 'autonomie', label: 'Selbstschutz & Klarheit', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'vertrauen', label: 'Ethische Glaubwürdigkeit', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'p1',
                  text: 'Auf einer Messe schenkt dir ein Software-Verkäufer erst einen edlen Kaffee, schlägt dann ein 4.800-€-Jahrespaket vor („Normalerweise 9.000 €!“) — und als du zögerst, sagt er: „Okay, nur für dich heute 1.200 €, aber der Preis gilt nur noch 10 Minuten!“',
                  choices: [
                    {
                      text: 'Ich benenne im Kopf Reziprozität (Kaffee) + Door-in-the-Face + künstliche Knappheit und sage freundlich: „Danke für den Kaffee! Solche Beträge entscheide ich grundsätzlich erst nach 24 Stunden und Produktvergleich — schicken Sie mir gern das Angebot per Mail.“',
                      next: 'p2_pitch',
                      score: 2,
                      feedback: 'Souverän abgewehrt! Du trennst Höflichkeit vom Kaufzwang und brichst den künstlichen Zeitdruck.',
                      effects: { autonomie: 30, vertrauen: 15 },
                    },
                    {
                      text: 'Ich unterschreibe schnell für 1.200 € — der Kaffee war nett, und er ist mir ja von 4.800 € so großzügig entgegengekommen!',
                      next: 'p2_trapped',
                      score: 0,
                      feedback: 'Dreifach-Treffer des Verkäufers: Reziprozität, Door-in-the-Face und falscher Countdown haben ohne Bedarfsprüfung gewonnen.',
                      effects: { autonomie: -25, vertrauen: -10 },
                    },
                  ],
                },
                {
                  id: 'p2_pitch',
                  text: 'Zurück im Büro möchtest du dein eigenes Team für einen neuen Wissens-Wiki-Prozess gewinnen. Viele sind skeptisch wegen des Aufwands. Wie überzeugst du 100 % ethisch?',
                  choices: [
                    {
                      text: 'Echter Vorab-Nutzen + Social Proof + kleiner Schritt: Ich richte vorab 3 hilfreiche Vorlagen ein, zeige ehrliche Erfahrungen aus dem Nachbarteam (inkl. einer kleinen Schwäche) und schlage einen freiwilligen 14-Tage-Test vor.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Meisterhaft ethisch überzeugt! Ehrliche Transparenz + Vorab-Nutzen + kleiner Pilot bauen echtes Vertrauen auf.',
                      effects: { autonomie: 20, vertrauen: 35 },
                    },
                    {
                      text: 'Ich erfinde Zeitdruck: „Wenn wir bis heute 16 Uhr nicht wechseln, streicht die Leitung alle Lizenzen!“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Du hast dich selbst geschützt, aber im Team manipulativ falsche Knappheit genutzt — sobald das auffliegt, ist dein Vertrauen weg.',
                      effects: { autonomie: 0, vertrauen: -30 },
                    },
                  ],
                },
                {
                  id: 'p2_trapped',
                  text: 'Am nächsten Tag merkst du, dass die Software online regulär 990 € kostet — der „Messe-Rabatt“ war ein Trick. Immerhin kannst du widerrufen. Jetzt willst du dein Team ethisch für ein anderes Tool begeistern. Wie gehst du vor?',
                  choices: [
                    {
                      text: 'Ohne Druck, mit echtem Nutzen: Ich bereite ein kurzes Praxisbeispiel vor, nenne transparent Vor- und Nachteile und bitte um einen unverbindlichen 1-Wochen-Test.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Stark gelernt! Ethisches Überzeugen funktioniert dauerhaft viel besser als Druck-Tricks.',
                      effects: { autonomie: 20, vertrauen: 30 },
                    },
                    {
                      text: 'Ich wende einfach dieselben Druck-Tricks vom Messe-Verkäufer auf meine Kolleg:innen an.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Manipulation im eigenen Team zerstört langfristig jede Zusammenarbeit.',
                      effects: { autonomie: -10, vertrauen: -25 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: '10/10 Einfluss-Kompetenz! Du durchschaust manipulative Druck-Tricks mühelos und überzeugst selbst integer, transparent und wirksam.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gute Erkenntnis: Wer die 6+1 Prinzipien kennt, erkennt künstlichen Druck rechtzeitig — und nutzt selbst nur echte Fakten und freien Raum.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Vorsicht vor Dark Patterns! Starte noch einmal und verbinde klaren Selbstschutz mit 100 % ethischer Überzeugung.',
                  choices: [],
                },
              ],
              hints: ['Beim Kauf: 24-Stunden-Regel gegen künstliche Knappheit & Door-in-the-Face! Im Team: echter Vorab-Nutzen + Transparenz + kleiner Pilot!'],
              explain: 'Nachhaltiger Einfluss entsteht nicht durch Tricks, sondern durch echten Nutzen, Transparenz und respektierte Entscheidungsfreiheit.',
            },
          ],
        }),
      },
      {
        id: 'spso-l11',
        title: 'Konflikteskalation (Glasl-Stufen) & Deeskalation in schwierigen Gesprächen',
        goal: 'Konflikte präzise in Friedrich Glasls 9 Eskalationsstufen (Win-Win, Win-Lose, Lose-Lose) einordnen, kritische Kipppunkte erkennen und hitzige Gespräche professionell deeskalieren.',
        set: makeSet('spso-l11-set', now, {
          kind: 'general',
          topic: 'Konflikteskalation nach Friedrich Glasl & Deeskalation',
          intro: 'Aus einer harmlosen Meinungsverschiedenheit wird erst ein Wortgefecht, dann Lagerbildung — und plötzlich geht es nicht mehr um die Lösung, sondern nur noch darum, wer verliert. Wie stoppt man diese Abwärtsspirale?',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Stufe 5 stoppen, bevor es kippt',
            role: 'Konflikt-Moderator:in',
            setting: 'In einem Schlüsselprojekt droht ein Streit zwischen zwei erfahrenen Fachleuten von der sachlichen Debatte in persönlichen Gesichtsverlust abzurutschen.',
            goal: 'Diagnostiziere die exakte Glasl-Stufe, baue goldene Brücken zur Gesichtswahrung und führe beide Parteien zurück ins Win-Win.',
          },
          hook: {
            title: 'Der gefährlichste Wendepunkt in jedem Konflikt',
            text: 'Der österreichische Konfliktforscher **Friedrich Glasl** beschrieb 9 Stufen der Konflikteskalation wie eine **Abwärtstreppe** in drei großen Phasen: **Win-Win** (Stufen 1–3), **Win-Lose** (Stufen 4–6) und **Lose-Lose** (Stufen 7–9). Ab welcher Schwelle glauben die Streitparteien **nicht mehr**, dass beide gewinnen können?',
            check: {
              type: 'choice',
              q: 'Was verändert sich grundlegend beim Übergang von Phase 1 (Stufen 1–3) zu Phase 2 (Stufen 4–6) nach Glasl?',
              options: [
                'Es geht nicht mehr um das gemeinsame Sachproblem (Win-Win), sondern um Sieg oder Niederlage, Koalitionen und das Gesicht der Personen (Win-Lose)',
                'Der Konflikt löst sich auf Stufe 4 immer automatisch durch Zeitablauf',
                'Ab Stufe 4 sprechen die Parteien besonders höflich und rein sachlich',
              ],
              correct: 0,
              why: 'Sobald der Konflikt Stufe 4 (*Images & Koalitionen*) und vor allem Stufe 5 (*Gesichtsverlust*) erreicht, wird das Gegenüber selbst als „das Problem“ wahrgenommen!',
            },
          },
          glossary: [
            { term: 'Glasl-Stufenmodell', def: '9-stufiges Modell der Konflikteskalation (Friedrich Glasl, 1980) in 3 Phasen: Win-Win (1–3), Win-Lose (4–6) und Lose-Lose (7–9).' },
            { term: 'Gesichtsverlust (Stufe 5)', def: 'Kritischer Eskalationspunkt: Öffentliche Bloßstellung oder moralische Entlarvung des Gegenübers zerstört die Vertrauensbasis massiv.' },
            { term: 'Mediation', def: 'Strukturierte Konfliktklärung durch eine allparteiliche dritte Person — besonders sinnvoll ab Glasl-Stufe 4 bis 6.' },
            { term: 'Goldene Brücke', def: 'Deeskalationstechnik: Dem Gegenüber einen gesichtswahrenden Ausweg ermöglichen, statt es in die Ecke zu drängen.' },
            { term: 'Taktische Pause', def: 'Bewusstes Unterbrechen eines erhitzten Gesprächs (z. B. 10–20 Minuten), damit Stresshormone abklingen und das präfrontale Denken zurückkehrt.' },
          ],
          bites: [
            {
              title: 'Friedrich Glasls 9 Stufen: Die Abwärtstreppe von Win-Win zu Lose-Lose',
              text: '**Friedrich Glasl** zeichnete Eskalation bewusst als **Abstieg** — weil wir mit jeder Stufe mehr Selbstkontrolle verlieren: **Phase 1 (Win-Win, Stufen 1–3):** *1. Verhärtung* (Standpunkte prallen aufeinander), *2. Debatte & Polemik* (Schwarz-Weiß-Denken, Recht haben wollen), *3. Taten statt Worte* („Reden bringt nichts mehr“ — vollendete Tatsachen schaffen!). **Phase 2 (Win-Lose, Stufen 4–6):** *4. Images & Koalitionen* (Verbündete suchen, Schubladen), *5. Gesichtsverlust* (öffentliche Bloßstellung, Moral-Keule!), *6. Drohstrategien* (Ultimaten und Gegendrohungen). **Phase 3 (Lose-Lose, Stufen 7–9):** *7. Begrenzte Vernichtungsschläge*, *8. Zersplitterung*, *9. Gemeinsam in den Abgrund* (eigener Schaden wird in Kauf genommen, Hauptsache der Gegner fällt mit!).',
              analogy: 'Wie eine steile Rutsche: Auf den Stufen 1–3 kannst du noch allein abbremsen; ab Stufe 5–6 zieht die Schwerkraft so stark, dass fast immer externe Hilfe (Mediation) nötig ist.',
              takeaway: 'Je früher du die Stufe erkennst, desto leichter ist die Umkehr — ab Stufe 4–5 reicht „einfach noch länger diskutieren“ oft nicht mehr!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Zwei Teammitglieder reden nicht mehr direkt miteinander, sondern lästern in der Kaffeeküche, um Kolleg:innen auf ihre jeweilige Seite zu ziehen. Welche Glasl-Stufe ist hier erreicht?',
                options: [
                  'Stufe 1: Verhärtung (Win-Win)',
                  'Stufe 4: Images & Koalitionen (Beginn von Win-Lose)',
                  'Stufe 9: Gemeinsam in den Abgrund (Lose-Lose)',
                ],
                correct: 1,
                why: 'Verbündete sammeln und feste Feindbilder („Images“) zeichnen sind das Markenzeichen von **Stufe 4** — dem Eintritt in die Win-Lose-Phase!',
              },
            },
            {
              title: 'Wann hilft welche Hilfe? Kipppunkte & die Gefahr des Gesichtsverlusts',
              text: 'Glasl ordnete jeder Phase passende **Interventionsformen** zu: Auf **Stufe 1–3** können die Parteien den Konflikt meist **selbst** klären (mit 4-Ohren, GFK, gutem Zuhören) oder mit leichter **Moderation**. Auf **Stufe 4–6** wird **Stufe 5 (Gesichtsverlust)** zum brandgefährlichen Sprengsatz: Wer jemanden vor versammeltem Team demütigt (*„Das war ja wohl der Beweis Ihrer Unfähigkeit!“*), löst jahrelange Blockaden aus — hier hilft professionelle **Mediation** durch eine neutrale Person. Auf **Stufe 7–9** (Lose-Lose) scheitert freiwillige Mediation oft: Jetzt braucht es einen klaren **Machteingriff** (z. B. Schiedsspruch, Leitung, Gericht), um weiteren Schaden zu stoppen.',
              pitfall: 'Einer der größten Fehler im Konflikt: Einen Stufe-5-Streit (mit verletztem Stolz) rein mit noch mehr Sach-Argumenten „niederzudebattieren“ — das treibt das Gegenüber direkt in Drohstrategien (Stufe 6)!',
              takeaway: 'Nie vor Publikum bloßstellen! Gesichtswahrung ist kein Zeichen von Schwäche, sondern die Voraussetzung dafür, dass jemand überhaupt einlenken kann.',
              check: {
                type: 'tf',
                statement: 'Auf Glasl-Stufe 8 oder 9 (Lose-Lose) reicht ein kurzes informelles Gespräch ohne dritte Instanz in der Regel völlig aus, um den Konflikt harmonisch zu lösen.',
                answer: false,
                why: 'Falsch! In Phase 3 (Stufen 7–9) nehmen beide Parteien sogar eigenen Schaden in Kauf — hier ist ein klarer Machteingriff oder formale Schlichtung nötig.',
              },
            },
            {
              title: 'Das 4-Schritt-Deeskalations-Protokoll in hitzigen Gesprächen',
              text: 'Wie holst du ein eskalierendes Gespräch (Stufe 2–5) konkret zurück auf sicheren Boden? Nutze vier präzise Schritte: (1) **Hitze rausnehmen (Taktische Pause & Ruhe)**: Stimme senken, langsamer sprechen, ggf. 15 Minuten Pause vereinbaren (*„Mir ist eine gute Lösung zu wichtig, als dass wir im Ärger reden — lass uns kurz durchatmen“*). (2) **Emotion anerkennen & Gesicht wahren** („Goldene Brücke“): *„Ich sehe, wie viel Verantwortung du hier trägst — dein Anliegen für Qualität teile ich voll.“* (3) **Metakommunikation & Gemeinsamkeit**: *„Wir wollen beide, dass der Release stabil läuft.“* (4) **Kleinen, konkreten nächsten Schritt vereinbaren** — unter vier Augen, ohne Zuschauer!',
              analogy: 'Wenn Öl in der Pfanne brennt, schüttet man kein Wasser drauf (Gegenangriff), sondern nimmt erst die Hitze weg und legt den Deckel auf (Pause + Gesichtswahrung)!',
              takeaway: 'Leiser werden + Gesicht wahren + gemeinsames Ziel benennen = schnellster Weg aus der Eskalationsspirale.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was meint man in der Konfliktpsychologie mit dem Bau einer **„goldenen Brücke“**?',
                options: [
                  'Dem Gegenüber viel Geld zu bezahlen, damit es schweigt',
                  'Einen gesichtswahrenden Ausweg anzubieten, damit das Gegenüber einlenken kann, ohne sich als Verlierer bloßgestellt zu fühlen',
                  'Alle Konfliktparteien sofort aus dem Projekt zu entfernen',
                ],
                correct: 1,
                why: 'Menschen kämpfen oft verbissen weiter, nur um nicht das Gesicht zu verlieren — eine „goldene Brücke“ macht das Einlenken ehrenvoll und leicht.',
              },
            },
          ],
          figures: [
            {
              caption: 'Friedrich Glasls 9 Eskalationsstufen gegliedert in die 3 großen Hauptphasen (Abstieg von Win-Win zu Lose-Lose).',
              diagram: {
                type: 'layers',
                title: 'Konflikteskalation nach Friedrich Glasl',
                layers: [
                  { label: 'Phase 1 · Win-Win (Stufen 1–3)', note: 'Verhärtung · Debatte · Taten statt Worte → Selbsthilfe / Moderation' },
                  { label: 'Phase 2 · Win-Lose (Stufen 4–6)', note: 'Koalitionen · Gesichtsverlust · Drohungen → Mediation nötig!' },
                  { label: 'Phase 3 · Lose-Lose (Stufen 7–9)', note: 'Vernichtung · Zersplitterung · Abgrund → Machteingriff nötig' },
                ],
              },
            },
            {
              caption: 'Dein sofort anwendbares 4-Schritt-Protokoll zum Deeskalieren hitziger Gespräche.',
              diagram: {
                type: 'flow',
                title: '4-Schritt-Deeskalations-Protokoll',
                steps: ['1. Hitze raus (Pause / Tempo)', '2. Gesicht wahren & anerkennen', '3. Gemeinsames Ziel betonen', '4. Kleiner Sach-Schritt (4 Augen)'],
                highlight: '2. Gesicht wahren & anerkennen',
              },
            },
          ],
          example: {
            problem: 'Im Team-Meeting wirft dir ein Kollege lautstark vor allen vor: „Deine ganze Zeitplanung ist völlig naiv — wenn wir das so machen, fahren wir komplett gegen die Wand!“ (Stufe 4–5 droht!). Wie deeskalierst du in 3 Sätzen?',
            steps: [
              'Hitze rausnehmen & keine Retourkutsche: Ruhig atmen, Stimme etwas senken — nicht „Du hast selbst keine Ahnung!“ kontern.',
              'Gesicht wahren & Bedürfnis anerkennen: „Danke, dass du das Risiko so deutlich ansprichst — ich weiß, wie wichtig dir ein stabiler Ablauf ohne Überstunden ist.“',
              'Aus der Öffentlichkeit nehmen & gemeinsamen nächsten Schritt setzen: „Lass uns direkt nach dem Meeting 10 Minuten zu zweit auf deine beiden kritischsten Meilensteine schauen und den Plan realistisch anpassen — passt dir das?“',
            ],
            answer: 'Ruhiger Ton + Anerkennung der Sorge + Vier-Augen-Klärung zieht den Konflikt sofort von Stufe 5 zurück in kooperatives Win-Win!',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe diese fünf Eskalationsstufen nach Friedrich Glasl in die richtige Abfolge von früh (Stufe 1) bis extrem (Stufe 9).',
              items: [
                'Stufe 1: Verhärtung (erste Spannungen prallen aufeinander)',
                'Stufe 3: Taten statt Worte (einseitige Fakten schaffen)',
                'Stufe 5: Gesichtsverlust (öffentliche Bloßstellung)',
                'Stufe 6: Drohstrategien (Ultimaten und Druck)',
                'Stufe 9: Gemeinsam in den Abgrund (Total-Schaden in Kauf nehmen)',
              ],
              hints: ['Vom ersten Sach-Reiben über einseitige Taten, Gesichtsverlust und Drohungen bis zum Lose-Lose-Abgrund.'],
              explain: 'Glasls Stufen zeigen genau, wie aus einem kleinen Missverständnis Schritt für Schritt ein zerstörerischer Kampf wird.',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Konflikt-Aussage der passenden Hauptphase nach Friedrich Glasl zu!',
              groups: ['Phase 1: Win-Win (Stufen 1–3)', 'Phase 2: Win-Lose (Stufen 4–6)', 'Phase 3: Lose-Lose (Stufen 7–9)'],
              items: [
                { text: '„Wir sehen den Zeitplan unterschiedlich — lass uns die Argumente noch mal scharf vergleichen.“', group: 0 },
                { text: '„Wenn du bis Freitag nicht einlenkst, blockiere ich ab Montag dein komplettes Budget!“', group: 1 },
                { text: '„Mir ist völlig egal, ob das ganze Projekt scheitert — Hauptsache, er kommt damit nicht durch!“', group: 2 },
                { text: '„Ich habe schon mit drei anderen Abteilungen gesprochen — alle finden deinen Ansatz unmöglich!“', group: 1 },
                { text: '„Mir reicht das Gerede, ich ändere die Datei jetzt einfach selbst ohne weitere Abstimmung.“', group: 0 },
              ],
              hints: ['Argumente/Taten = Phase 1; Koalitionen/Drohungen = Phase 2; eigener Schaden egal = Phase 3!'],
              explain: 'Die schnelle Einordnung in Win-Win, Win-Lose oder Lose-Lose zeigt dir sofort, ob du selbst klären kannst oder externe Hilfe brauchst.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              prompt: 'Finde den eskalierenden Fehler in diesem scheinbaren „Deeskalations-Versuch“ einer Projektleiterin.',
              steps: [
                'Zwischen den beiden Entwicklern Nina und Paul brodelt ein Konflikt auf Stufe 4 (Koalitionen, gegenseitige Vorwürfe).',
                'Die Projektleiterin beruft ein Meeting mit allen 15 Mitarbeitenden der Abteilung ein.',
                'Vor der gesamten Runde liest sie Pauls fehlerhafte E-Mails laut vor und fragt ihn streng: „Willst du jetzt endlich vor allen zugeben, dass du den Fehler gemacht hast, damit wieder Frieden herrscht?“',
              ],
              errorIndex: 2,
              fixes: [
                'Öffentliche Bloßstellung treibt den Konflikt gezielt auf **Stufe 5 (Gesichtsverlust)** und zerstört jede Kooperationsbereitschaft! Richtig wäre ein geschütztes Gespräch (Moderation/Mediation) unter Ausschluss der Öffentlichkeit mit Gesichtswahrung für beide.',
                'Sie hätte zusätzlich noch die Kundschaft in das Meeting einladen sollen.',
                'Auf Stufe 4 sollte man Konflikte grundsätzlich komplett ignorieren.',
              ],
              correctFix: 0,
              hints: ['Welche extrem gefährliche Glasl-Stufe löst eine öffentliche Bloßstellung vor 15 Kollegen aus?'],
              explain: 'Wer jemanden öffentlich zum Schuldeingeständnis zwingt, erntet keinen Frieden, sondern maximale Gegenwehr (Stufe 5 → 6)!',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Glasls Eskalationsmodell und Deeskalation treffen zu?',
              options: [
                'Ab etwa Stufe 4–6 (Win-Lose) ist häufig eine neutrale Moderation oder professionelle Mediation sinnvoll.',
                'Eine kurze taktische Pause hilft, akute Stressreaktionen abzubauen, bevor unumkehrbare Worte fallen.',
                'Gesichtswahrung („goldene Brücke“) erleichtert es dem Gegenüber enorm, aus einer festgefahrenen Position herauszukommen.',
                'Je höher ein Konflikt eskaliert, desto lauter und schneller sollte man sprechen, um Autorität zu zeigen.',
              ],
              correct: [0, 1, 2],
              hints: ['Lautes, schnelles Sprechen spiegelt Eskalation und heizt den Konflikt weiter an — ruhiges Tempo deeskaliert!'],
              explain: 'Ruhe, geschützter Rahmen, Gesichtswahrung und passende Hilfe zur richtigen Stufe sind die Säulen wirksamer Konfliktkompetenz.',
            },
            {
              type: 'scenario',
              prompt: 'Deeskalations-Einsatz: Ein Teamkonflikt steht kurz vor Stufe 5 (Gesichtsverlust) und droht das ganze Quartalsprojekt zu sprengen. Hole beide Seiten zurück ins Win-Win!',
              start: 'e1',
              meters: [
                { id: 'ruhe', label: 'Deeskalation & Klima', init: 35, min: 0, max: 100, unit: '%' },
                { id: 'loesung', label: 'Win-Win-Fortschritt', init: 35, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'e1',
                  text: 'Im 10-köpfigen Team-Meeting platzt deinem Kollegen Markus der Kragen. Er ruft laut über den Tisch: „Dein neues Konzept ist kompletter Murks! Ich habe schon mit dem Vertrieb geredet — wenn du das so abgibst, blamierst du uns alle!“ (Glasl-Stufe 4 → 5!). Alle im Raum halten den Atem an.',
                  choices: [
                    {
                      text: 'Hitze rausnehmen + Gesicht wahren + Öffentlichkeit verlassen: Ich bleibe ruhig, senke leicht die Stimme und sage: „Markus, ich höre, dass dir die Kundentauglichkeit echt am Herzen liegt und du da ein großes Risiko siehst. Das ist zu wichtig für eine kurze Runde — lass uns direkt um 11 Uhr 20 Minuten zu zweit alle kritischen Punkte durchgehen!“',
                      next: 'e2_calm',
                      score: 2,
                      feedback: 'Gänsehaut-Souveränität! Du wehrst Stufe 5 ab, gibst Markus keine Bühne für weiteres Eskalieren und baust sofort eine goldene Brücke.',
                      effects: { ruhe: 35, loesung: 25 },
                    },
                    {
                      text: 'Vor allen zurückschießen: „Unverschämtheit! Wer im letzten Quartal selbst zwei Deadlines gerissen hat, sollte hier ganz still sein!“',
                      next: 'e2_clash',
                      score: 0,
                      feedback: 'Voller Einschlag auf Stufe 5 (Gesichtsverlust)! Jetzt geht es nicht mehr ums Konzept, sondern um verletzten Stolz — Stufe 6 (Drohungen) startet!',
                      effects: { ruhe: -25, loesung: -20 },
                    },
                  ],
                },
                {
                  id: 'e2_calm',
                  text: 'Um 11 Uhr sitzt ihr zu zweit im ruhigen Raum. Markus ist deutlich ruhiger, aber noch leicht verlegen wegen seines Ausbruchs. Wie eröffnest du das Vier-Augen-Gespräch, damit er ohne Gesichtsverlust konstruktiv mitarbeitet?',
                  choices: [
                    {
                      text: 'Goldene Brücke + gemeinsames Ziel: „Gut, dass wir in Ruhe draufschauen — wir wollen ja beide, dass der Kunde nächste Woche begeistert ist. Welche zwei Stellen im Konzept haben dir und dem Vertrieb die größten Sorgen gemacht?“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Perfekt! Markus entspannt sich völlig, entschuldigt sich sogar von selbst für seinen Ton und liefert zwei extrem wertvolle Hinweise!',
                      effects: { ruhe: 30, loesung: 40 },
                    },
                    {
                      text: '„Bevor wir über irgendwas reden, erwarte ich erst mal eine förmliche Entschuldigung für deinen Tonfall vorhin!“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Verständlicher Impuls, aber er drängt Markus wieder in die Defensive — erst das gemeinsame Ziel klären öffnet meist viel leichter echte Einsicht.',
                      effects: { ruhe: -15, loesung: 5 },
                    },
                  ],
                },
                {
                  id: 'e2_clash',
                  text: 'Markus knallt seinen Block zu und droht: „Dann arbeite ich ab sofort keinen Handschlag mehr an deinem Teil!“ Die Projektleiterin unterbricht das Meeting. Wie kannst du den Stufe-6-Konflikt jetzt noch retten?',
                  choices: [
                    {
                      text: 'Taktische Pause nutzen + Reset per Metakommunikation & optional neutraler Moderation: „Sorry für meinen persönlichen Konter vorhin, das war drüber. Mir ist wichtig, dass wir nicht als Gegner dastehen — wollen wir morgen mit unserer Projekt-Moderatorin 30 Minuten sachlich deine Kritik am Konzept prüfen?“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Starker Reset! Einsicht + neutrale Moderation holen einen festgefahrenen Stufe-5/6-Konflikt wieder auf den Boden.',
                      effects: { ruhe: 30, loesung: 30 },
                    },
                    {
                      text: '„Mir egal, ich schicke jetzt eine Beschwerde-Mail an die Geschäftsführung mit allen im CC!“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Willkommen in Phase 3 (Lose-Lose) — jetzt verlieren beide Teams und das Projekt scheitert.',
                      effects: { ruhe: -20, loesung: -25 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Meisterhaft deeskaliert! Du hast Stufe 5 abgefangen, Gesicht gewahrt und aus einem scharfen Angriff eine echte Qualitätsverbesserung gemacht.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Erfahrung: Wer Hitze rausnimmt, Zuschauer wegnimmt und eine goldene Brücke baut, holt selbst verfahrene Konflikte zurück ins Win-Win.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Der Konflikt ist in Phase 3 (Lose-Lose) abgestürzt. Starte noch einmal und nutze Taktische Pause, Gesichtswahrung und Vier-Augen-Klärung!',
                  choices: [],
                },
              ],
              hints: ['Nie vor Publikum zurückschießen! Erst ruhig bleiben, Sorge anerkennen, aus der Öffentlichkeit gehen und eine goldene Brücke bauen.'],
              explain: 'Wahre Stärke im Konflikt zeigt sich nicht im härtesten Konter, sondern darin, einen Streit von Stufe 5 zurück auf Stufe 1 zu lenken.',
            },
          ],
        }),
      },
      {
        id: 'spso-l12',
        title: 'Das Harvard-Verhandlungskonzept (Interessen statt Positionen, BATNA, objektive Kriterien — Verhandlungs-Finale!)',
        goal: 'Alle vier Prinzipien des Harvard-Konzepts anwenden, BATNA und ZOPA strategisch nutzen, harte Verhandlungstaktiken kontern und im großen Verhandlungs-Finale ein faires Win-Win-Paket schnüren.',
        set: makeSet('spso-l12-set', now, {
          kind: 'general',
          topic: 'Harvard-Verhandlungskonzept (BATNA, ZOPA, Interessen & Objektive Kriterien)',
          intro: 'Verhandeln muss kein zermürbendes Feilschen sein, bei dem eine Seite verliert. Das weltberühmte Harvard-Konzept zeigt, wie du gleichzeitig klar für deine Interessen einstehst UND den Kuchen für beide vergrößerst!',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: 'Das große Verhandlungs-Finale',
            role: 'Chef-Verhandler:in',
            setting: 'Ob Gehaltsgespräch, Mietvertrag oder Projektbudget: Du trittst vorbereitet mit starker BATNA, objektiven Marktdaten und kreativen Paket-Optionen an den Tisch.',
            goal: 'Trenne Menschen von Problemen, decke verborgene Interessen auf, bestimme deine ZOPA und kontere unfaire Anker souverän.',
          },
          hook: {
            title: 'Das berühmte Orangen-Dilemma (Fisher & Ury)',
            text: 'Zwei Schwestern streiten erbittert um die **letzte Orange** in der Küche. Beide beharren auf der Position: *„Ich will die Orange!“* Schließlich schließen sie einen „fairen Kompromiss“ und schneiden sie genau in der Mitte durch — 50 % für jede. Warum haben am Ende **beide verloren**?',
            analogy: 'Positionen sind nur die Spitze des Eisbergs — erst unter der Oberfläche liegen die echten Interessen!',
            check: {
              type: 'choice',
              q: 'Was hätten die beiden Schwestern entdeckt, wenn sie nach ihren **Interessen („Warum brauchst du die Orange?“)** gefragt hätten?',
              options: [
                'Dass die eine nur den Saft trinken wollte und die andere nur die abgeriebene Schale zum Backen brauchte — jede hätte 100 % statt 50 % bekommen!',
                'Dass Teilen immer schlechter ist als Wegwerfen',
                'Dass man über Orangen niemals verhandeln sollte',
              ],
              correct: 0,
              why: 'Klassischer Win-Win-Aha-Moment: Ein blinder 50:50-Kompromiss bei Positionen verschenkt Wert — erst die Frage nach den **Interessen** ermöglicht 100 % für beide!',
            },
          },
          glossary: [
            { term: 'Harvard-Konzept', def: 'Sachbezogenes Verhandlungsmodell (Fisher, Ury & Patton, „Getting to Yes“) mit 4 Prinzipien: Menschen/Problem trennen, Interessen, Optionen, objektive Kriterien.' },
            { term: 'Position vs. Interesse', def: 'Position = starre Forderung („5.500 €!“); Interesse = das eigentliche Motiv dahinter („finanzielle Sicherheit, Wertschätzung, Entwicklung“).' },
            { term: 'BATNA', def: 'Best Alternative to a Negotiated Agreement — deine beste realistische Alternative, falls die Verhandlung scheitert.' },
            { term: 'ZOPA', def: 'Zone of Possible Agreement — der Überlappungsbereich zwischen den beiden Schmerzgrenzen (Reservationspreisen), in dem eine Einigung möglich ist.' },
            { term: 'Objektive Kriterien', def: 'Unabhängige, faire Maßstäbe (Marktspiegel, Tarifverträge, Gutachten, Branchenstandards) statt bloßem Machtkampf.' },
          ],
          bites: [
            {
              title: 'Die 4 Säulen des Harvard-Konzepts (Fisher, Ury & Patton)',
              text: 'Statt zwischen „weichem Nachgeben“ und „hartem Machtkampf“ zu wählen, entwickelte das Harvard Negotiation Project vier goldene Prinzipien: (1) **Menschen und Probleme getrennt behandeln** (*hart in der Sache, wertschätzend zum Menschen*), (2) **Auf Interessen konzentrieren, nicht auf Positionen** (*immer „Worum geht es dir eigentlich?“ fragen*), (3) **Optionen zum beiderseitigen Vorteil entwickeln** (*erst kreativ den Kuchen vergrößern — z. B. Gehalt + Weiterbildung + Flexibilität — statt sofort starr zu feilschen*), und (4) **Auf objektiven Kriterien bestehen** (*Gehaltsspiegel, Marktpreise, unabhängige Daten statt „Ich will aber!“*).',
              analogy: 'Beim Positions-Feilschen sitzen sich zwei Gegner gegenüber; beim Harvard-Verhandeln setzen sich beide *nebeneinander* und lösen gemeinsam das Problem auf dem Tisch!',
              takeaway: 'Hart in der Sache, fair zum Menschen — und hinter jeder starren Position immer nach dem echten Interesse bohren!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Ein Vermieter sagt starr: „Keine Haustiere, basta!“ (Position). Welche Frage wendet das zweite Harvard-Prinzip (**Interessen statt Positionen**) optimal an?',
                options: [
                  '„Sie sind einfach extrem unflexibel — dann zieh ich halt vor Gericht!“',
                  '„Darf ich fragen, welche Sorge dahintersteckt — geht es eher um mögliche Kratzer im Parkett oder um Lärm für die Nachbarn?“',
                  '„Okay, ich zahle einfach 300 € mehr Miete pro Monat ohne zu fragen!“',
                ],
                correct: 1,
                why: 'Sobald du das Interesse kennst (z. B. Schutz des neuen Parketts), lassen sich kreative Win-Win-Optionen bauen (z. B. Haftpflicht-Nachweis + Teppichschutz)!',
              },
            },
            {
              title: 'BATNA, Reservationspreis & ZOPA: Woher echte Verhandlungsmacht kommt',
              text: 'Warum knicken Menschen in Verhandlungen oft unter Wert ein? Weil sie keine Alternative vorbereitet haben! **BATNA** (*Best Alternative to a Negotiated Agreement*) ist dein konkretes Plan-B-Szenario, falls heute **kein** Deal zustande kommt (z. B. ein zweites Jobangebot, ein anderes Lieferanten-Angebot, oder einfach weiter suchen). Deine BATNA bestimmt deinen **Reservationspreis** (Schmerzgrenze): Unterhalb deiner BATNA sagst du gelassen „Nein, danke!“ Zwischen dem Minimum des Verkäufers (z. B. 4.400 €) und dem Maximum des Käufers (z. B. 5.000 €) liegt die **ZOPA** (*Zone of Possible Agreement*: 4.400 € – 5.000 €). Gibt es keine Überlappung, lohnt sich ein Deal nicht — dann greift deine BATNA!',
              pitfall: 'Verwechsle niemals dein **Wunschziel** mit deiner **BATNA** — und verrate deine Schmerzgrenze nicht leichtfertig, aber verbessere deine BATNA *vor* dem Gespräch aktiv!',
              takeaway: 'Die beste Vorbereitung vor jeder Verhandlung: (1) BATNA stärken, (2) objektive Vergleichsdaten sammeln, (3) 3 kreative Paket-Optionen mitbringen!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Ein Freelancer hat eine sichere BATNA von **3.800 €** für ein Monatsprojekt. Ein neuer Kunde kann maximal **4.500 €** zahlen. Wie groß ist die **ZOPA** (möglicher Einigungsbereich)?',
                options: [
                  'Zwischen 3.800 € und 4.500 € (jeder Preis dazwischen stellt beide besser als ohne Deal)',
                  'Unter 3.800 €',
                  'Es gibt gar keine ZOPA',
                ],
                correct: 0,
                why: 'Beide Grenzen überlappen sich sauber zwischen 3.800 € und 4.500 € — das ist genau der Spielraum für eine für beide Seiten gewinnbringende Einigung!',
              },
            },
            {
              title: 'Harte Tricks kontern & Anker-Check im Psychologie-Labor',
              text: 'Was, wenn die Gegenseite nicht nach Harvard spielt, sondern schmutzige Tricks auspackt — z. B. einen **extremen Erst-Anker** (*„Mehr als die Hälfte des Marktpreises zahlen wir nie!“*) oder ein **„Friss-oder-stirb“-Ultimatum**? Drei souveräne Konter (nach William Urys *„Getting Past No“*): (1) **Nicht am fremden Anker kleben bleiben!** Wische extreme Zahlen freundlich vom Tisch und setze deinen eigenen, durch **objektive Kriterien** begründeten Anker. (2) **Taktik benennen statt zurückschlagen**: *„Ich merke, wir sind gerade beim Druckmachen — lassen Sie uns lieber schauen, auf welcher Marktgrundlage dieser Preis steht.“* (3) **Gelassen auf deine BATNA bauen** — wer gehen kann, verhandelt frei! Teste die Macht des Ankers noch einmal live im Labor.',
              analogy: 'Wie Aikido statt Boxen: Du nimmst die Wucht des unfairen Angriffs auf und lenkst sie ruhig auf objektive Fakten und gemeinsame Interessen um.',
              takeaway: 'Wer seinen eigenen objektiven Zielwert + BATNA kennt, prallt an extremen Ankern und Bluff-Ultimaten souverän ab!',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Wenn die Gegenseite einen absurd extremen Erst-Anker nennt, sollte man direkt in der Mitte zwischen ihrem Anker und dem eigenen Wunschpreis teilen.',
                answer: false,
                why: 'Falsch! Genau darauf zielt der Extrem-Anker ab! Statt die Mitte zu teilen, ignoriere den unrealistischen Anker, begründe deinen eigenen Maßstab über objektive Kriterien und verhandle auf faktenbasierter Basis neu.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier Grundprinzipien des Harvard-Verhandlungskonzepts (Fisher, Ury & Patton).',
              diagram: {
                type: 'concept',
                title: 'Das Harvard-Verhandlungskonzept',
                center: 'Win-Win-Einigung',
                branches: [
                  '1. Menschen & Problem trennen',
                  '2. Interessen statt Positionen',
                  '3. Optionen (Kuchen vergrößern)',
                  '4. Objektive Kriterien nutzen',
                ],
                highlight: '2. Interessen statt Positionen',
              },
            },
            {
              caption: 'ZOPA (Zone of Possible Agreement): Nur wo sich beide Grenzen überlappen, ist eine faire Einigung möglich.',
              diagram: {
                type: 'numberline',
                title: 'ZOPA am Beispiel Gehaltsverhandlung (Tsd. €/Jahr)',
                min: 46,
                max: 64,
                unit: 'k €',
                marks: [
                  { value: 52, label: 'Deine BATNA (52k)' },
                  { value: 58, label: 'Firma Max (58k)' },
                  { value: 60, label: 'Dein Ziel (60k)' },
                ],
                ranges: [{ from: 52, to: 58, label: 'ZOPA: 52k – 58k €' }],
              },
            },
          ],
          example: {
            problem: 'Du verhandelst dein Jahresgehalt. Du wünschst dir 58.000 € (Marktmedian laut Gehaltsreport: 56.000–59.000 €, deine BATNA bei einer anderen Firma liegt bei 53.000 €). Die Personalerin sagt: „Unser festes Fixgehalt-Budget liegt leider bei maximal 54.000 €.“ Wie wendest du Harvard-Verhandeln an?',
            steps: [
              'Menschen & Problem trennen: Nicht verärgert abbrechen, sondern kooperative Haltung zeigen („Danke für die offene Budget-Transparenz!“).',
              'Interessen klären: Firma will Fixkosten-Deckel einhalten (Budget-Regel), du willst marktgerechte Vergütung + schnelle Weiterentwicklung.',
              'Objektive Kriterien einbringen: Verweis auf den aktuellen Branchen-Gehaltsreport (56–59k) plus deine messbaren Erfolge im letzten Jahr.',
              'Kuchen vergrößern (Paket-Optionen!): „Wenn das Fixgehalt in diesem Jahr bei 54.500 € gedeckelt ist — wie können wir das Gesamtpaket auf Marktniveau heben? Zum Beispiel über 2.500 € Weiterbildungsbudget, 1 Tag mehr Homeoffice plus eine verbindliche Gehaltsstufe auf 58.000 € nach Erreichen von Meilenstein X in 6 Monaten?“',
            ],
            answer: 'Durch Paket-Denken (Optionen) + objektive Marktdaten + klare BATNA entsteht ein Win-Win-Deal, der beide Interessen erfüllt!',
          },
          labs: [
            {
              type: 'psychLab',
              mode: 'bias',
              preset: 'anchor',
              experiment: 'Anker-Effekt in Verhandlungen',
              ask: 'Teste im Anker-Labor, wie stark vorgegebene Zahlen Urteile ziehen — und nimm die goldene Verhandlungsregel mit: Erst eigenen Zielwert & BATNA festlegen!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Aussage aus einer Gehalts- und Vertragsverhandlung dem exakten Harvard-Baustein zu!',
              groups: ['Starre Position', 'Dahinterliegendes Interesse', 'Objektives Kriterium', 'BATNA'],
              items: [
                { text: '„Ich akzeptiere keinen Cent unter 4.900 € Brutto — Punkt!“', group: 0 },
                { text: '„Mir ist wichtig, meine gestiegene Teamverantwortung fair abgebildet zu sehen und Planungssicherheit zu haben.“', group: 1 },
                { text: '„Laut aktuellem Branchen-Entgeltatlas liegt der Median für diese Rolle bei 4.850 €.“', group: 2 },
                { text: '„Ich habe bereits ein schriftliches Angebot eines anderen Arbeitgebers über 4.650 € vorliegen.“', group: 3 },
                { text: '„Unser jährlicher Mietspiegel weist für diese Lage 13,20 €/m² aus.“', group: 2 },
              ],
              hints: ['Feste Forderung = Position; echtes Motiv = Interesse; unabhängiger Maßstab = Objektives Kriterium; Plan B = BATNA.'],
              explain: 'Wer diese vier Ebenen im Kopf blitzschnell trennt, verhandelt um Klassen entspannter und erfolgreicher.',
            },
            {
              type: 'annotate',
              mode: 'rewrite',
              afterBite: 1,
              sourceTitle: 'Harte Positions-Mail in Harvard-Verhandlungssprache umschreiben',
              prompt: 'Verwandle diese konfrontative Positions-Nachricht in souveränes **Harvard-Verhandeln**! Klicke jede markierte Stelle an und wähle die stärkste Formulierung.',
              tags: [{ id: 'harvard', label: 'Harvard-Stil', color: '#09817e' }],
              markup:
                '[[Ihr Angebot ist völlig respektlos und zeigt, dass Sie unsere Arbeit nicht schätzen!|harvard|*Danke für Ihren ersten Entwurf — in der Zusammenarbeit schätzen wir Sie sehr, bei den Konditionen liegen wir aber noch auseinander.|Sie versuchen mal wieder, uns über den Tisch zu ziehen!]] [[Unter 12.000 € mache ich keinen Finger krumm — friss oder stirb!|harvard|*Laut aktuellem Branchen-Honorarspiegel liegt ein Projekt dieses Umfangs bei 11.500 bis 13.000 € — worauf basiert Ihr aktueller Budgetrahmen?|Ich verlange einfach 15.000 € aus Prinzip!]] [[Entweder Sie zahlen sofort alles oder wir brechen komplett ab!|harvard|*Falls das Quartalsbudget bei 10.000 € gedeckelt ist: Wollen wir den Umfang in Phase 1 (9.800 €) und ein optionales Erweiterungspaket im nächsten Quartal aufteilen?|Dann nehmen wir halt blind 50 % weniger, Hauptsache Frieden.]]',
              hints: ['1) Mensch & Problem trennen, 2) Objektive Kriterien + Interessen erfragen, 3) Kreative Win-Win-Optionen statt Ultimatum!'],
              explain: 'Jeder Harvard-Satz hält die Beziehung warm, bleibt in der Sache glasklar und öffnet neue Lösungsräume.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde den gravierenden strategischen Fehler in dieser Verhandlungsvorbereitung.',
              steps: [
                'Sina bereitet eine wichtige Honorar-Verhandlung vor und recherchiert zuerst unabhängige Branchen-Tagessätze (objektive Kriterien).',
                'Sie überlegt sich drei kreative Paket-Varianten (z. B. Fixpreis, Staffelpaket, schneller Pilot), um Interessen beider Seiten zu verbinden.',
                'Im Gespräch nennt der Einkäufer sofort einen extrem niedrigen Anker (40 % unter Marktpreis); Sina hat keine BATNA vorbereitet und schlägt aus Angst vor dem Abbruch sofort vor, „einfach fair in der Mitte zu teilen“!',
              ],
              errorIndex: 2,
              fixes: [
                'Ohne vorbereitete BATNA + blindes „In-der-Mitte-Teilen“ auf einen Extrem-Anker verschenkt Sina massiv Wert! Richtig: BATNA vorab klären, Extrem-Anker sachlich vom Tisch wischen und eigene objektive Kriterien als neuen Anker setzen.',
                'Objektive Marktdaten dürfen in Verhandlungen niemals genannt werden.',
                'Kreative Paket-Varianten sind beim Harvard-Konzept verboten.',
              ],
              correctFix: 0,
              hints: ['Warum ist „in der Mitte teilen“ bei einem absurd niedrigen Erst-Anker eine klassische Verhandlungsfalle?'],
              explain: 'Extrem-Anker spekulieren genau auf das unbedachte „In-der-Mitte-Teilen“ — objektive Kriterien und deine BATNA sind der beste Schutz!',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die drei unverzichtbaren Fachbegriffe des Harvard-Verhandlungskonzepts.',
              text: 'Statt auf starren Positionen zu beharren, fragt das Harvard-Konzept nach den dahinterliegenden {{1}}; deine beste Alternative bei Scheitern der Verhandlung heißt {{2}}, und der mögliche Einigungsbereich zwischen beiden Schmerzgrenzen heißt {{3}}.',
              gaps: [['Interessen'], ['BATNA'], ['ZOPA']],
              distractors: ['GFK', 'Reaktanz'],
              hints: ['Motive hinter Positionen + zwei berühmte englische Abkürzungen aus 5 und 4 Buchstaben.'],
              explain: 'Interessen, BATNA und ZOPA bilden das strategische Fundament jeder professionellen Verhandlung.',
            },
            {
              type: 'scenario',
              prompt: 'GROSSES VERHANDLUNGS-FINALE: Du verhandelst deinen neuen Arbeits- & Projektvertrag! Vereine 4-Ohren, GFK, Cialdini-Schutz, Deeskalation und das Harvard-Konzept!',
              start: 'v1',
              meters: [
                { id: 'paket', label: 'Verhandlungs-Ergebnis', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'beziehung', label: 'Partnerschaft & Klima', init: 55, min: 0, max: 100, unit: '%' },
                { id: 'klarheit', label: 'Strategische Souveränität', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'v1',
                  text: 'Dein Wunsch-Arbeitgeber will dich unbedingt einstellen! Du hast deine Hausaufgaben gemacht: Marktmedian laut Entgeltreport = **58.000 €**, deine konkrete **BATNA** (schriftliches Alternativ-Angebot) = **54.000 €**. Der Bereichsleiter eröffnet mit einem harten Tief-Anker und Druck: „Unser Start-Angebot sind 48.000 € — wenn Sie bis heute 17 Uhr zusagen, legen wir noch einen kleinen Bonus drauf!“ Wie reagierst du?',
                  choices: [
                    {
                      text: 'Tief-Anker & Zeitdruck ruhig abblocken, Beziehung warm halten & objektive Kriterien setzen: „Ich freue mich riesig über das Vertrauen und die spannende Rolle! 48.000 € liegen deutlich unter dem aktuellen Marktmedian von 58.000 € für dieses Profil — und eine wichtige Entscheidung treffe ich nicht unter Zeitdruck. Lassen Sie uns kurz klären, welche Rahmenbedingungen Ihnen beim Budget wichtig sind!“',
                      next: 'v2_harvard',
                      score: 2,
                      feedback: 'Weltklasse-Eröffnung! Extrem-Anker neutralisiert, künstliche Knappheit abgewehrt, Mensch & Problem sauber getrennt!',
                      effects: { paket: 20, beziehung: 20, klarheit: 25 },
                    },
                    {
                      text: '„48.000 € sind eine Frechheit — unter 60.000 € stehe ich gar nicht erst auf!“',
                      next: 'v2_hard',
                      score: 0,
                      feedback: 'Harter persönlicher Angriff + starre Position: Der Bereichsleiter geht sofort auf Glasl-Stufe 4/5 in die Abwehr.',
                      effects: { paket: -10, beziehung: -30, klarheit: -15 },
                    },
                    {
                      text: '„Oh, dann treffen wir uns doch einfach fair in der Mitte bei 53.000 € — ich unterschreibe bis 17 Uhr!“',
                      next: 'v2_weak',
                      score: 0,
                      feedback: 'Achtung! 53.000 € liegt sogar UNTER deiner eigenen BATNA (54.000 €) — der Extrem-Anker + Zeitdruck haben dich überrumpelt!',
                      effects: { paket: -25, beziehung: 5, klarheit: -25 },
                    },
                  ],
                },
                {
                  id: 'v2_harvard',
                  text: 'Der Bereichsleiter entspannt sich und wird transparent: „Ehrlich gesagt: Mein Fixgehalt-Budget ist in dieser Gehaltsstufe dieses Jahr strikt bei **55.500 €** gedeckelt — da komme ich nicht drüber. Gleichzeitig brauchen wir jemanden, der die neue KI-Automatisierung schnell voranbringt.“ Jetzt siehst du das echte Interesse UND die ZOPA (54k–55,5k Fix + Extras)! Wie vergrößerst du den Kuchen?',
                  choices: [
                    {
                      text: 'Kreatives Win-Win-Paket schnüren: „Verstanden — wenn das Fixgehalt dieses Jahr bei 55.500 € liegt, passen wir das Gesamtpaket an den Marktwert an: 55.500 € Fix + 3.000 € garantiertes Weiterbildungs- & Zertifizierungsbudget + 2 feste Remote-Tage + schriftlich vereinbarter Sprung auf 59.000 € nach erfolgreichem Pilot-Abschluss in 9 Monaten!“',
                      next: 'v3_close',
                      score: 2,
                      feedback: 'Meisterstück des Harvard-Konzepts! Fixbudget respektiert, Gesamtwert über 58.500 €, messbare Erfolgsbrücke — der Bereichsleiter strahlt!',
                      effects: { paket: 30, beziehung: 20, klarheit: 20 },
                    },
                    {
                      text: '„Mir egal, welche Budgetregeln Sie haben — entweder 58.000 € Fix oder ich gehe zur Konkurrenz!“',
                      next: 'v3_mid',
                      score: 1,
                      feedback: 'Du kennst deinen Wert, verschenkst aber unnötig kreative Win-Win-Optionen, obwohl eine starke Paket-Lösung greifbar war.',
                      effects: { paket: 5, beziehung: -15, klarheit: 0 },
                    },
                  ],
                },
                {
                  id: 'v2_hard',
                  text: 'Die Stimmung ist eisig. Der Bereichsleiter klappt die Mappe halb zu: „Mit diesem Tonfall bezweifle ich, ob wir zusammenpassen.“ Wie deeskalierst du (Glasl/GFK) und lenkst zurück zu Harvard?',
                  choices: [
                    {
                      text: 'Sofort Gesicht wahren & Sach-Reset: „Stopp — meine Formulierung war zu scharf, dafür entschuldige ich mich! Ich schätze Ihr Team sehr. Mir geht es rein um eine faire, marktgerechte Lösung: Laut Branchenreport liegt die Rolle bei ~58.000 €. Welche Spielräume sehen Sie beim Gesamtpaket?“',
                      next: 'v3_mid',
                      score: 2,
                      feedback: 'Beeindruckender Reset! Du trennst Mensch & Problem, nimmst die Hitze raus und öffnest das Gespräch über objektive Kriterien neu.',
                      effects: { paket: 20, beziehung: 30, klarheit: 25 },
                    },
                    {
                      text: '„Dann beenden wir das halt — andere Firmen wissen wenigstens, was ich wert bin!“',
                      next: 'end_retry',
                      score: 0,
                      feedback: 'Unnötiger Abbruch durch Eskalation, bevor die echten Interessen überhaupt auf dem Tisch lagen.',
                      effects: { paket: -20, beziehung: -25, klarheit: -15 },
                    },
                  ],
                },
                {
                  id: 'v2_weak',
                  text: 'Kurz vor dem Unterschreiben fällt dir ein: „Moment — mein anderes Angebot (BATNA) liegt bei 54.000 €!“ Wie korrigierst du noch rechtzeitig?',
                  choices: [
                    {
                      text: 'Taktische Pause ziehen & BATNA/Kriterien nachlegen: „Einen kurzen Moment — ich möchte fair und realistisch starten: Ich habe ein alternatives Angebot bei 54.000 € und der Marktmedian liegt bei 58.000 €. Lassen Sie uns morgen in Ruhe über ein Gesamtpaket aus Fixgehalt, Weiterbildung und Meilenstein-Stufe sprechen!“',
                      next: 'v3_mid',
                      score: 2,
                      feedback: 'Stark gerettet! Du stoppst die vorschnelle Zusage, schützt deine BATNA und holst Zeit für echtes Harvard-Verhandeln zurück.',
                      effects: { paket: 25, beziehung: 15, klarheit: 25 },
                    },
                    {
                      text: 'Aus Verlegenheit bleibe ich trotzdem bei den 53.000 € — zurückrudern wäre mir jetzt zu peinlich.',
                      next: 'end_retry',
                      score: 0,
                      feedback: 'Falsche Konsistenz (Cialdini-Falle!) hat dich Tausende Euro pro Jahr gekostet.',
                      effects: { paket: -20, beziehung: 0, klarheit: -20 },
                    },
                  ],
                },
                {
                  id: 'v3_close',
                  text: 'Letzter Schritt: Der Bereichsleiter stimmt deinem Paket begeistert zu! Wie sicherst du die Vereinbarung professionell ab (ohne Missverständnisse auf einem der 4 Ohren)?',
                  choices: [
                    {
                      text: '„Wunderbar, ich freue mich sehr auf die Zusammenarbeit! Ich fasse alle vier Punkte (55,5k Fix, 3k Weiterbildung, 2 Remote-Tage, 59k-Meilenstein in 9 Monaten) heute noch kurz schriftlich zusammen, damit wir beide exakt dasselbe Bild im Vertrag haben.“',
                      next: 'end_grand',
                      score: 2,
                      feedback: '10/10 Abschluss! Warm auf Beziehungsebene, glasklar auf Sachebene, 100 % verbindlich dokumentiert!',
                      effects: { paket: 15, beziehung: 15, klarheit: 15 },
                    },
                    {
                      text: '„Super, Handschlag reicht mir — die Meilenstein-Erhöhung merken wir uns einfach mündlich!“',
                      next: 'end_good',
                      score: 1,
                      feedback: 'Tolle Verhandlung, aber mündliche Nebenabreden sorgen 9 Monate später sehr oft für Missverständnisse und Enttäuschung.',
                      effects: { paket: -5, beziehung: 5, klarheit: -10 },
                    },
                  ],
                },
                {
                  id: 'v3_mid',
                  text: 'Ihr habt eine konstruktive Basis zurückgewonnen: 55.000 € Fix + ein jährliches Entwicklungsgespräch stehen im Raum. Wie machst du den Abschluss rund und konkret?',
                  choices: [
                    {
                      text: 'Ich vereinbare konkrete, objektive Erfolgskriterien für das Entwicklungsgespräch in 6 Monaten und halte alles kurz schriftlich fest.',
                      next: 'end_good',
                      score: 2,
                      feedback: 'Stark zu Ende gebracht! Klare, messbare Kriterien schützen beide Seiten.',
                      effects: { paket: 15, beziehung: 15, klarheit: 15 },
                    },
                    {
                      text: 'Ich lasse das Gespräch einfach vage enden: „Schauen wir dann in einem Jahr mal irgendwie weiter.“',
                      next: 'end_retry',
                      score: 0,
                      feedback: 'Ohne konkrete objektive Kriterien verpufft die Zusage später oft im Nichts.',
                      effects: { paket: -10, beziehung: 0, klarheit: -10 },
                    },
                  ],
                },
                {
                  id: 'end_grand',
                  text: 'GRANDIOSES FINALE! Du hast alle 4 Stufen dieses Kurses — 4-Ohren, GFK, Gruppendynamik, Dissonanz-/Bias-Schutz, Cialdini, Glasl-Deeskalation und Harvard-Verhandeln — meisterhaft vereint!',
                  choices: [],
                },
                {
                  id: 'end_good',
                  text: 'Starke Gesamtleistung! Du bist strategisch klar geblieben, hast die Beziehung geschützt und ein solides, faires Verhandlungspaket erreicht.',
                  choices: [],
                },
                {
                  id: 'end_retry',
                  text: 'Lehrreicher Durchlauf — starte das Verhandlungs-Finale noch einmal und nutze BATNA, objektive Marktdaten, kreative Paket-Optionen und klare Deeskalation!',
                  choices: [],
                },
              ],
              hints: ['1) Extrem-Anker & Zeitdruck ruhig abweisen, 2) Über objektive Marktdaten + Interessen ein kreatives Win-Win-Paket schnüren, 3) Alles klar schriftlich festhalten!'],
              explain: 'Exzellente Verhandler:innen verbinden strategische Klarheit (BATNA, ZOPA, Kriterien) mit menschlicher Wärme und präziser Kommunikation.',
            },
          ],
        }),
      },
    ],
    test: makeSet('spso-st4-test', now, {
      kind: 'general',
      topic: 'Stufentest: Überzeugung, Konflikteskalation & Verhandlung',
      intro: 'Abschluss-Check für Cialdinis 6+1 Prinzipien, Glasls 9 Konfliktstufen, Deeskalation und das Harvard-Verhandlungskonzept.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes Praxisbeispiel dem exakten Fachkonzept aus Stufe 4 zu.',
          groups: ['Reziprozität (Cialdini)', 'Glasl Phase 2 (Win-Lose)', 'Interesse statt Position (Harvard)', 'BATNA (Harvard)'],
          items: [
            { text: 'Vor dem Angebot erhält der Kunde eine individuell ausgearbeitete kostenlose Checkliste.', group: 0 },
            { text: 'Im Streit werden Koalitionen geschmiedet, Ultimaten gestellt und das Gegenüber öffentlich bloßgestellt.', group: 1 },
            { text: 'Statt starr „die ganze Orange“ zu fordern, klären beide: eine braucht den Saft, die andere die Schale.', group: 2 },
            { text: 'Ein bereits vorliegendes schriftliches Alternativangebot sorgt dafür, dass man unter Wert gelassen ablehnen kann.', group: 3 },
          ],
          hints: ['Vorab-Nutzen = Reziprozität; Koalitionen/Drohung = Glasl Phase 2; Motiv = Interesse; Plan B = BATNA.'],
        },
        {
          type: 'order',
          prompt: 'Bringe diese vier Eskalations-Meilensteine nach Friedrich Glasl vom frühesten (Stufe 1) bis zum schwersten (Stufe 9) in die richtige Reihenfolge.',
          items: [
            'Stufe 1–2: Verhärtung & sachlich-scharfe Debatte (Win-Win)',
            'Stufe 4: Images & Koalitionen bilden (Übergang zu Win-Lose)',
            'Stufe 5–6: Gesichtsverlust & Drohstrategien (Mediation nötig)',
            'Stufe 7–9: Vernichtungsschläge bis „Gemeinsam in den Abgrund“ (Lose-Lose)',
          ],
          hints: ['Win-Win → Koalitionen → Gesichtsverlust/Drohung → Lose-Lose.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den strategischen Fehler in dieser Verhandlungs- und Konfliktstrategie.',
          steps: [
            'Vor der Gehaltsverhandlung recherchiert Leon objektive Branchen-Vergleichswerte und stärkt seine BATNA.',
            'Im Gespräch trennt er Mensch und Problem und fragt nach den Budget-Interessen der Führungskraft.',
            'Als die Gegenseite plötzlich mit einem extrem niedrigen Anker und einem 10-Minuten-Ultimatum Druck macht, knickt er ein und teilt „fair in der Mitte“, um bloß nicht unhöflich zu wirken.',
          ],
          errorIndex: 2,
          fixes: [
            'Blindes „In-der-Mitte-Teilen“ auf einen Extrem-Anker unter künstlichem Zeitdruck ist genau die Falle, vor der objektive Kriterien, Taktische Pause und BATNA schützen!',
            'Objektive Vergleichswerte schwächen immer die eigene Verhandlungsposition.',
            'Man darf niemals nach den Interessen der Gegenseite fragen.',
          ],
          correctFix: 0,
          hints: ['Wie kontert man Extrem-Anker und künstlichen Zeitdruck im Harvard-Konzept richtig?'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die zwei zentralen Fachbegriffe zu Verhandlung und Überzeugung.',
          text: 'Der Überlappungsbereich zwischen den Schmerzgrenzen beider Verhandlungsparteien heißt {{1}}; und Robert Cialdinis siebtes Überzeugungsprinzip über geteilte „Wir“-Identität heißt {{2}}.',
          gaps: [['ZOPA'], ['Einheit', 'Unity']],
          distractors: ['SBI', 'Groupthink'],
          hints: ['4-Buchstaben-Abkürzung für „Zone of Possible Agreement“ + das 7. Cialdini-Prinzip.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Grundsätze sind zentrale Säulen des Harvard-Verhandlungskonzepts und wirksamer Deeskalation?',
          options: [
            'Menschen und Probleme getrennt behandeln (wertschätzend zur Person, klar in der Sache)',
            'Optionen zum beiderseitigen Vorteil entwickeln (Kuchen vergrößern statt starr halbieren)',
            'Dem Gegenüber bei Konflikten eine gesichtswahrende „goldene Brücke“ bauen statt es öffentlich bloßzustellen',
            'Konflikte ab Glasl-Stufe 5 am besten vor möglichst großem Publikum ausfechten, um Druck aufzubauen',
          ],
          correct: [0, 1, 2],
          hints: ['Publikum verschärft Gesichtsverlust (Stufe 5) dramatisch — Konflikte gehören in einen geschützten Rahmen!'],
        },
      ],
    }),
    project: {
      title: 'Abschluss-Projekt: Dein persönliches Verhandlungs- & Konflikt-Playbook',
      brief: 'Bereite eine reale bevorstehende Verhandlung (z. B. Gehalt, Miete, Projektbudget, Honorar oder Team-Aufteilung) vollständig mit den Werkzeugen aus Stufe 4 und dem gesamten Kurs vor.',
      steps: [
        'Harvard-Vorbereitungsblatt: Notiere für deinen konkreten Fall (a) deine Position vs. deine 3 wahren Interessen, (b) die vermuteten 3 Interessen der Gegenseite, (c) deine konkrete BATNA & geschätzte ZOPA, (d) mindestens 2 objektive Kriterien und (e) 2 kreative Paket-Optionen (Kuchen vergrößern).',
        'Cialdini-Check: Beschreibe 2 ethische Überzeugungshebel, die du fair einsetzt (z. B. echter Vorab-Nutzen, transparente Referenzen) — und 1 manipulativen Trick, auf den du vorbereitet bist inkl. deinem Konter-Satz.',
        'Glasl- & Kommunikations-Notfallplan: Formuliere deinen persönlichen 3-Satz-Plan für den Fall, dass das Gespräch emotional eskaliert (Taktische Pause + 4-Ohren/GFK-Brücke + Gesichtswahrung).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Vollständiges Harvard-Blatt mit Interessen-Matrix, BATNA, ZOPA, objektiven Kriterien & Paket-Optionen', points: 4 },
        { criterion: 'Ethische Cialdini-Nutzung + konkreter Konter gegen einen manipulativen Druck-Trick', points: 3 },
        { criterion: 'Umsetzbarer Deeskalations- & Kommunikationsplan (Glasl + 4-Ohren/GFK)', points: 3 },
      ],
      solution:
        'Beispiel-Playbook (Gehalts- & Rollenverhandlung):\n1. Harvard-Blatt:\n- Eigene Interessen: Marktgerechte Bezahlung, fachliches Wachstum (Budget/Kurse), 2 Tage mobiles Arbeiten.\n- Gegenseite-Interessen: Planbare Fixkosten, verlässliche Projektleitung, langfristige Bindung.\n- BATNA: Aktives Zweitgespräch / marktgerechte Wechseloption (~54.000 €); geschätzte ZOPA: 54.000–58.000 €.\n- Objektive Kriterien: Aktueller Branchen-Entgeltatlas + 3 dokumentierte Projekterfolge des letzten Jahres.\n- Paket-Optionen: (A) 57.500 € Fixgehalt oder (B) 55.500 € Fix + 2.500 € Weiterbildungsbudget + schriftliche Zielstufe 59.000 € nach 9 Monaten.\n2. Cialdini-Check:\n- Ethisch: Vorab eine kompakte 1-Seiten-Erfolgs- & Zielübersicht teilen (Reziprozität/Klarheit) + echte Kundenrückmeldungen beilegen (Social Proof).\n- Konter gegen künstlichen Zeitdruck: „Wichtige Vertragsfragen entscheide ich grundsätzlich erst nach einer Nacht Bedenkzeit.“\n3. Deeskalations-Plan:\n- Wenn Tonfall scharf wird: Aufs Selbstkundgabe-Ohr schalten („Budgetdruck“), Stimme senken, Gesicht wahren („Ich sehe Ihren engen Rahmen — lassen Sie uns 10 Minuten Pause machen und dann gemeinsam ein passendes Paket bauen“).',
    },
  };

  return {
    id: 'starter-psych-social',
    starterVersion: STARTER_VERSION,
    topic: 'Sozialpsychologie, Kommunikation & Verhandlung',
    title: 'Sozialpsychologie, Kommunikation & Verhandlung',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 3,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Psychologie, Kommunikation & Kritisches Denken', why: 'System 1 & 2, Stroop-, Framing- und Anker-Labor sowie kognitive Verzerrungen & Stressregulation vertiefen' },
      { title: 'Logik, Argumentation & Fehlschlüsse', why: 'Strohmann, falsche Dilemmata und saubere Beweisführung für Debatten und Verhandlungen schärfen' },
      { title: 'Wirtschaft, Verträge & Recht', why: 'Rechtliche Grundlagen, Vertragsklauseln und ökonomische Anreize sicher beherrschen' },
    ],
    plan: {
      approach:
        'In 4 Stufen (12 Lektionen) verbindest du bahnbrechende Sozialpsychologie mit sofort einsetzbaren Kommunikations- und Verhandlungswerkzeugen: vom 4-Ohren-Modell, Gewaltfreier Kommunikation und SBI-Feedback über Asch, Milgram, das kritisch eingeordnete Stanford-Prison-Experiment, Bystander-Effekt, Social Loafing und Groupthink bis zu Attributionsfehlern, Festingers kognitiver Dissonanz, Allports Kontakthypothese, Cialdinis 6+1 Prinzipien, Glasls Eskalationsstufen und dem Harvard-Verhandlungskonzept.',
      duration: 'ca. 3–4 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
