import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeSet } from './common';

export function buildPsychCognitiveSkill(now: number): Skill {
  // =========================================================================
  // STUFE 1: Wahrnehmung, Aufmerksamkeit & System 1 vs. 2
  // =========================================================================
  const s1: Stage = {
    id: 'spcg-st1',
    name: 'Stufe 1: Wahrnehmung, Aufmerksamkeit & System 1 vs. 2',
    goal: 'Verstehen, wie unser Gehirn Realität aktiv konstruiert, warum Multitasking ein Mythos ist und wann System 1 oder System 2 das Ruder übernimmt.',
    sheet: `# Kognitive Psychologie Stufe 1 – Spickzettel

- **Wahrnehmung ist Konstruktion (keine Kamera):**
  - **Bottom-Up (datengeleitet):** Sinnesreize (Licht, Kanten, Töne) wandern von den Rezeptoren ins Gehirn.
  - **Top-Down (erwartungsgeleitet):** Vorwissen, Kontext und Erwartungen formen und ergänzen das Bild aktiv.
- **Gestaltgesetze:** Unser Gehirn gruppiert Reize automatisch nach **Nähe**, **Ähnlichkeit**, **Geschlossenheit**, **guter Fortsetzung** und **Figur-Grund-Trennung**.
- **Unaufmerksamkeitsblindheit (Gorilla-Experiment, Simons & Chabris 1999):** Wer stark auf eine Aufgabe fokussiert ist (z. B. Pässe zählen), übersieht selbst offensichtliche, unerwartete Reize direkt im Blickfeld.
- **Selektive Aufmerksamkeit & Multitasking-Mythos:**
  - **Cocktailparty-Effekt:** Trotz Lärm filtern wir ein Gespräch heraus — doch der eigene Name bricht die Dämpfung durch.
  - **Task-Switching & Attention Residue (Leroy 2009):** Zwei komplexe Aufgaben laufen nicht parallel; jeder Wechsel hinterlässt Aufmerksamkeitsrückstände und kostet Zeit sowie Genauigkeit.
- **Stroop-Effekt (1935):** Geübtes Lesen läuft vollautomatisch ab. Kollidieren Wort („BLAU“) und Tintenfarbe (Rot), muss die **exekutive Kontrolle** den Lese-Reflex bremsen → längere Reaktionszeit.
- **System 1 vs. System 2 (Kahneman):**
  - **System 1:** schnell, automatisch, assoziativ, mühelos — anfällig für **WYSIATI** (*What You See Is All There Is*) und **Attribut-Substitution** (schwere Frage heimlich durch leichte ersetzen).
  - **System 2:** langsam, bewusst, analytisch — schwach unter Müdigkeit, Stress und kognitiver Last.`,
    lessons: [
      {
        id: 'spcg-l1',
        title: 'Wahrnehmung ist Konstruktion: Top-Down, Gestaltgesetze & der unsichtbare Gorilla',
        goal: 'Bottom-Up- und Top-Down-Verarbeitung unterscheiden, Gestaltgesetze im Alltag erkennen und Unaufmerksamkeitsblindheit erklären.',
        set: makeSet('spcg-l1-set', now, {
          kind: 'general',
          topic: 'Wahrnehmung, Gestaltgesetze & Unaufmerksamkeitsblindheit',
          intro: 'Deine Augen liefern nur flackernde Lichtpunkte — erst dein Gehirn baut daraus in Millisekunden eine stabile Welt. Genau dabei entstehen verblüffende blinde Flecken.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Der unsichtbare Gorilla',
            role: 'Wahrnehmungs-Forscher:in',
            setting: 'Im Kognitionslabor analysierst du, warum über die Hälfte aller Testpersonen mitten im hellen Raum einen Mann im Gorillakostüm schlicht nicht sieht.',
            goal: 'Trenne Sinnesdaten von Erwartungen, nutze Gestaltgesetze gezielt und entlarve die Illusion der lückenlosen Beobachtung.',
          },
          hook: {
            title: 'Kurzer Realitätscheck vorab!',
            text: 'Im berühmten Experiment von **Daniel Simons & Christopher Chabris (1999)** zählten Versuchspersonen in einem Video, wie oft ein Team im weißen T-Shirt einen Basketball passte. Mitten im Video spazierte eine Person im **Gorillakostüm** ins Bild, blieb stehen, trommelte sich auf die Brust und ging wieder hinaus. Was glaubst du: Wie viele der Zählenden haben den Gorilla **komplett übersehen**?',
            analogy: 'Aufmerksamkeit ist kein Flutlicht, das den ganzen Raum ausleuchtet — sie ist ein enger Scheinwerferkegel.',
            check: {
              type: 'choice',
              q: 'Welcher Anteil der Versuchspersonen übersah den Gorilla mitten im Bild?',
              options: [
                'Weniger als 5 % — einen Gorilla mitten im Bild übersieht fast niemand',
                'Etwa die Hälfte (~50 %) bemerkte den Gorilla überhaupt nicht!',
                'Genau 100 % — niemand konnte ihn jemals sehen',
              ],
              correct: 1,
              why: 'Rund **50 %** übersahen den Gorilla komplett! Dieses Phänomen heißt **Unaufmerksamkeitsblindheit** (Inattentional Blindness).',
            },
          },
          glossary: [
            { term: 'Bottom-Up', def: 'Datengeleitete Verarbeitung: Einzelne Sinnesreize (Kanten, Farben, Frequenzen) werden zu einem Gesamteindruck zusammengesetzt.', example: 'Ein völlig unbekanntes fremdes Schriftzeichen Strich für Strich entziffern.' },
            { term: 'Top-Down', def: 'Erwartungsgeleitete Verarbeitung: Vorwissen, Kontext und Annahmen steuern, was wir zu sehen oder zu hören glauben.', example: 'Einen Tippfehler im eigenen Text überlesen, weil man weiß, was dort stehen soll.' },
            { term: 'Gestaltgesetze', def: 'Angeborene und gelernte Organisationsregeln, mit denen das Gehirn einzelne Elemente automatisch zu Gruppen und Formen ordnet.', example: 'Nah beieinander stehende Icons als zusammengehörige Menügruppe wahrnehmen.' },
            { term: 'Unaufmerksamkeitsblindheit', def: 'Das Übersehen unerwarteter, eigentlich gut sichtbarer Objekte, weil die Aufmerksamkeit an eine andere Aufgabe gebunden ist.', example: 'Beim Handy-Lesen im Gehen an einem auffälligen Hindernis vorbeilaufen.' },
          ],
          bites: [
            {
              title: 'Keine Videokamera im Kopf: Bottom-Up vs. Top-Down',
              text: 'Unser Gehirn speichert die Welt nicht passiv wie eine Kamera. Wahrnehmung entsteht im ständigen Zusammenspiel zweier Richtungen: **Bottom-Up** startet bei den Rohdaten der Sinne (Helligkeit, Linien, Töne). **Top-Down** steuert von oben nach unten mit Vorwissen, Sprache und Erwartungen. Weil Top-Down blitzschnell Lücken füllt, kannst du krakelige Handschrift im Kontext mühelos entziffern — aber auch Dinge „sehen“, die gar nicht da sind.',
              analogy: 'Bottom-Up liefert die Puzzleteile auf den Tisch; Top-Down ist das Bild auf dem Kartondeckel, das dir sofort zeigt, wohin jedes Teil gehört.',
              takeaway: 'Wir sehen nicht die Welt „wie sie ist“, sondern die beste Hypothese unseres Gehirns aus Sinnesdaten plus Erwartung.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du überliest beim Korrekturlesen deines eigenen Aufsatzes ein doppelt geschriebenes „die die“, weil dein Gehirn den korrekten Satz vorausahnt. Welche Verarbeitung dominiert hier?',
                options: [
                  'Reine Bottom-Up-Verarbeitung',
                  'Top-Down-Verarbeitung (Erwartung übersteuert die Rohdaten)',
                  'Unbewusste Motorik ohne Wahrnehmung',
                ],
                correct: 1,
                why: 'Genau! Dein Vorwissen über den beabsichtigten Satz (Top-Down) überschreibt die tatsächlich gedruckten Buchstaben.',
              },
            },
            {
              title: 'Ordnung aus dem Chaos: Die Gestaltgesetze',
              text: 'Schon Anfang des 20. Jahrhunderts zeigten die Gestaltpsychologen (Wertheimer, Koffka, Köhler): **Das Ganze ist anders als die Summe seiner Teile.** Unser visuelles System bündelt Reize blitzschnell nach festen Regeln: **Nähe** (was nah beieinander liegt, gehört zusammen), **Ähnlichkeit** (gleiche Farbe/Form bildet eine Gruppe), **Geschlossenheit** (offene Lücken in Umrissen werden ergänzt) und **Figur-Grund-Trennung** (Vordergrund hebt sich vom Hintergrund ab).',
              contrast: {
                myth: '„Erst erkennen wir alle Einzelteile, danach überlegen wir bewusst, wie sie zusammenhängen.“',
                reality: 'Die Gestaltgruppierung geschieht automatisch und vorbewusst in Sekundenbruchteilen — genau darauf basieren gute Benutzeroberflächen, Verkehrsschilder und Diagramme.',
                why: 'In der Evolution musste ein Raubtier hinter Zweigen (Geschlossenheit + Figur-Grund) sofort als Ganzes erkannt werden.',
              },
              takeaway: 'Nähe, Ähnlichkeit, Geschlossenheit und Figur-Grund bestimmen vorbewusst, was wir als Einheit wahrnehmen.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Wenn auf einer Website Überschrift und Absatz eng zusammenstehen und zum nächsten Abschnitt viel Weißraum bleibt, nutzt das Design das Gestaltgesetz der Nähe.',
                answer: true,
                why: 'Richtig! Räumliche Nähe signalisiert dem Gehirn sofort inhaltliche Zusammengehörigkeit.',
              },
            },
            {
              title: 'Unaufmerksamkeitsblindheit & Veränderungsblindheit',
              text: 'Da die Verarbeitungskapazität begrenzt ist, filtert das Gehirn brutal aus. Bei **Unaufmerksamkeitsblindheit** (Gorilla-Experiment) bemerken wir selbst auffällige neue Objekte nicht, wenn unser Fokus gebunden ist. Eng verwandt ist die **Veränderungsblindheit** (*Change Blindness*): Wird eine Szene kurz unterbrochen (z. B. durch einen Blinzler oder eine vorbeigetragene Tür im Experiment von Simons & Levin 1998), merken viele Menschen nicht einmal, dass ihr Gesprächspartner gegen eine völlig andere Person ausgetauscht wurde!',
              pitfall: 'Viele Augenzeugen sind felsenfest überzeugt: „Wenn da jemand vorbeigelaufen wäre, hätte ich das doch gemerkt!“ — genau diese Selbstüberschätzung macht die Blindheit im Straßenverkehr so gefährlich.',
              takeaway: 'Hinschauen heißt nicht automatisch Wahrnehmen: Ohne gerichtete Aufmerksamkeit bleiben selbst große Reize und Veränderungen unsichtbar.',
              check: {
                type: 'choice',
                q: 'Warum ist Telefonieren mit Freisprechanlage im Auto nachweislich fast genauso riskant wie das Halten des Handys?',
                options: [
                  'Weil die Ohren beim Sprechen das Sichtfeld mechanisch verkleinern',
                  'Weil das Gespräch die kognitive Aufmerksamkeit bindet und Unaufmerksamkeitsblindheit („Looked-but-failed-to-see“) auslöst',
                  'Weil Freisprechanlagen nur nachts funktionieren',
                ],
                correct: 1,
                why: 'Das Problem sind nicht nur die Hände, sondern die geteilte Aufmerksamkeit: Fahrer blicken auf Radfahrende oder Bremslichter, verarbeiten sie aber nicht bewusst.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wahrnehmung entsteht im ständigen Gegenstrom aus Sinnesdaten (Bottom-Up) und Erwartungen (Top-Down).',
              diagram: {
                type: 'compare',
                title: 'Bottom-Up vs. Top-Down',
                columns: [
                  { title: 'Bottom-Up (Daten)', items: ['Startet an Auge, Ohr, Haut', 'Baut Merkmale → Muster → Objekt', 'Wichtig bei völlig neuen Reizen', 'Langsamer, aber weniger voreingenommen'] },
                  { title: 'Top-Down (Erwartung)', items: ['Startet bei Vorwissen & Kontext', 'Füllt Lücken blitzschnell aus', 'Ermöglicht Lesen bei Tippfehlern', 'Kann zu Verlesern & Illusionen führen'] },
                ],
              },
            },
            {
              caption: 'Fünf zentrale Gestaltprinzipien, mit denen das Gehirn Reize vorbewusst ordnet.',
              diagram: {
                type: 'concept',
                title: 'Gestaltgesetze der Wahrnehmung',
                center: 'Gestalt-Wahrnehmung',
                branches: ['Nähe', 'Ähnlichkeit', 'Geschlossenheit', 'Gute Fortsetzung', 'Figur-Grund'],
                highlight: 'Geschlossenheit',
              },
            },
          ],
          example: {
            problem: 'Ein erfahrener Programmierer liest seine eigene Dokumentation dreimal Korrektur und übersieht dennoch das Wort „Stauts“ statt „Status“ sowie einen fehlenden Warnhinweis. Erkläre beide Fehler kognitionspsychologisch und nenne eine Gegenmaßnahme.',
            steps: [
              'Tippfehler „Stauts“: Starke Top-Down-Verarbeitung! Da der Autor seinen eigenen Text inhaltlich kennt, ergänzt das Gehirn automatisch „Status“ statt jeden Buchstaben Bottom-Up zu prüfen.',
              'Fehlender Warnhinweis: Unaufmerksamkeitsblindheit — wer gezielt nach Kommafehlern sucht, blendet strukturelle Lücken auf einer anderen Ebene leicht aus.',
              'Gegenmaßnahme (Top-Down bremsen): Text laut vorlesen, Schriftart/Layout kurz ändern oder eine zweite Person ohne Vorwissen prüfen lassen — so wird Bottom-Up-Lesen erzwungen.',
            ],
            answer: 'Top-Down-Autokorrektur und selektiver Suchfokus machen uns betriebsblind. Layout-Wechsel, Lautlesen oder Fremd-Review aktivieren wieder echte Bottom-Up-Prüfung.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum hilft es beim Korrekturlesen, den eigenen Text in einer anderen Schriftart auszudrucken oder laut vorzulesen?',
              options: [
                'Es bricht vertraute Top-Down-Muster auf und zwingt das Gehirn zu genauerer Bottom-Up-Analyse',
                'Weil Drucker keine Gestaltgesetze unterstützen',
              ],
              correct: 0,
              explain: 'Ungewohnte Darstellung bremst das automatische Drüberlesen und macht einzelne Buchstaben wieder sichtbar.',
            },
            whatIf: {
              question: 'Was wäre, wenn ein Arzt beim Betrachten eines Röntgenbildes nach einem ganz bestimmten Knochenbruch sucht?',
              answer: 'Genau das untersuchten Drew, Võ & Wolfe (2013): 83 % erfahrener Radiolog:innen übersahen ein kleines, ins Lungen-CT hineinmontiertes Gorilla-Bild! Selbst Expert:innen sind nicht immun gegen Unaufmerksamkeitsblindheit.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Wahrnehmungssituation der jeweils dominierenden Verarbeitungsrichtung zu.',
              groups: ['Vorwiegend Bottom-Up', 'Vorwiegend Top-Down'],
              items: [
                { text: 'Einen verwischten Satz auf einer Tafel anhand des Themas der Unterrichtsstunde richtig erraten', group: 1 },
                { text: 'In einem dunklen Keller eine völlig fremde, raue Oberfläche langsam mit den Fingern ertasten', group: 0 },
                { text: 'Im eigenen Text „im im Haus“ dreimal überlesen, ohne den doppelten Artikel zu bemerken', group: 1 },
                { text: 'Unbekannte japanische Schriftzeichen Strich für Strich abzeichnen', group: 0 },
                { text: 'Im verrauschten Telefonat ein fehlendes Wort aus dem Satzzusammenhang heraushören', group: 1 },
              ],
              hints: ['Nutzt die Person Vorwissen und Kontext (Top-Down) oder arbeitet sie an rohen, ungewohnten Reizen (Bottom-Up)?'],
              explain: 'Kontext-Ergänzungen und Überlesen zeigen Top-Down-Steuerung; unbekannte Formen und Rohreize fordern Bottom-Up-Verarbeitung.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Welches Gestaltgesetz wirkt in diesen Design- und Alltagsbeispielen am stärksten?',
              groups: ['Nähe', 'Ähnlichkeit', 'Geschlossenheit', 'Figur-Grund'],
              items: [
                { text: 'Das WWF-Logo zeigt nur schwarze Flecken ohne Umrisslinie, doch wir sehen sofort einen vollständigen Panda.', group: 2 },
                { text: 'In einem Stadion bilden alle Fans im gelben Trikot für das Auge sofort eine sichtbare Gruppe.', group: 1 },
                { text: 'Auf einer App-Karte erkennen wir Preis und Produktname als zusammengehörig, weil sie eng beieinander stehen.', group: 0 },
                { text: 'Bei einer optischen Täuschung kippt das Bild zwischen einer weißen Vase und zwei schwarzen Gesichtern.', group: 3 },
              ],
              hints: ['Fehlende Linien ergänzen = Geschlossenheit; gleiche Farbe = Ähnlichkeit; geringer Abstand = Nähe; Vorder-/Hintergrund-Kippbild = Figur-Grund.'],
              explain: 'Gestaltgesetze sind der Grund, warum wir Muster sofort gliedern — und das Fundament von Informationsdesign und UX.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den psychologischen Denkfehler in dieser Zeugenaussage nach einem Unfall.',
              context: 'An einer belebten Kreuzung kam es zu einem Beinahe-Zusammenstoß mit einer Radfahrerin.',
              steps: [
                'Der Autofahrer suchte intensiv nach einem freien Parkplatz auf der rechten Straßenseite.',
                'Dabei blickte er kurz geradeaus Richtung Kreuzung, während die Radfahrerin in leuchtender Jacke vorbeifuhr.',
                'Später sagt er vor Gericht: „Meine Augen sind gesund und haben geradeaus geschaut — wenn sie in meinem Blickfeld gewesen wäre, hätte ich sie garantiert bemerkt!“',
                'Die Auswertung der Dashcam zeigt jedoch, dass sie zwei volle Sekunden mitten im Sichtfeld war.',
              ],
              errorIndex: 2,
              fixes: [
                'Blickrichtung garantiert keine bewusste Wahrnehmung: Durch Unaufmerksamkeitsblindheit („Looked-but-failed-to-see“) kann ein gebundener Fokus selbst auffällige Objekte ausblenden.',
                'Menschen können beim Autofahren generell keine leuchtenden Farben sehen.',
                'Gestaltgesetze funktionieren nur bei unbewegten Objekten.',
              ],
              correctFix: 0,
              hints: ['Erinnere dich an das Gorilla-Experiment: Reicht es, dass ein Objekt auf der Netzhaut abgebildet wird?'],
              explain: 'Das Phänomen „Looked-but-failed-to-see“ ist ein klassischer Fall von Unaufmerksamkeitsblindheit im Straßenverkehr.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Kernerkenntnis moderner Wahrnehmungspsychologie.',
              text: 'Wenn Vorwissen unsere Deutung lenkt, sprechen wir von {{1}}-Verarbeitung; wenn wir trotz offenen Blicks ein unerwartetes Objekt übersehen, weil unser Fokus gebunden ist, nennt man das {{2}}.',
              gaps: [['Top-Down', 'Top-down'], ['Unaufmerksamkeitsblindheit', 'Inattentional Blindness']],
              distractors: ['Bottom-Up', 'Verlustaversion'],
              hints: ['Von oben nach unten (Erwartung) = Top-Down; Gorilla-Phänomen = Unaufmerksamkeitsblindheit.'],
            },
            {
              type: 'scenario',
              prompt: 'Finale: Als Wahrnehmungs-Berater:in triffst du drei Entscheidungen für Sicherheit, Design und Team-Reviews.',
              start: 's1',
              meters: [
                { id: 'treffer', label: 'Wahrnehmungs-Präzision', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'sicherheit', label: 'Fehler-Schutz', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Ein Krankenhaus-Team beklagt, dass auf einem neuen Patienten-Monitor kritische Alarmwerte oft übersehen werden. Alle 16 Zahlen stehen in identischem Grau dicht nebeneinander.',
                  choices: [
                    {
                      text: 'Gestaltgesetze nutzen: Vitalwerte nach Nähe gruppieren, kritische Grenzwerte durch Farbe/Kontrast (Ähnlichkeit & Figur-Grund) klar abheben.',
                      next: 's2_good',
                      score: 2,
                      feedback: 'Volltreffer! Gute Gestaltgruppierung entlastet das Gehirn und lenkt den Blick vorbewusst ans Wesentliche.',
                      effects: { treffer: 25, sicherheit: 20 },
                    },
                    {
                      text: 'Das Layout so lassen und das Personal einfach ermahnen, „konzentrierter hinzuschauen“.',
                      next: 's2_bad',
                      score: 0,
                      feedback: 'Appelle an den Willen lösen kein Wahrnehmungsproblem — im Stress siegt die Überlastung.',
                      effects: { treffer: -15, sicherheit: -20 },
                    },
                  ],
                },
                {
                  id: 's2_good',
                  text: 'Der Monitor funktioniert hervorragend! Als Nächstes prüfst du das Vier-Augen-Prinzip für Medikamentendosen. Eine Pflegekraft schlägt vor: „Ich überprüfe einfach meine eigene Liste direkt noch einmal.“',
                  choices: [
                    {
                      text: 'Ablehnen und eine zweite Person prüfen lassen, weil eigene Erwartungen (Top-Down) eigene Fehler leicht überlesen.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Genau! Eine fremde Person hat weniger Top-Down-Blindheit und prüft deutlich stärker Bottom-Up.',
                      effects: { treffer: 25, sicherheit: 25 },
                    },
                    {
                      text: 'Zustimmen — wer die Liste selbst geschrieben hat, kennt sie schließlich am besten.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Gerade weil man den eigenen Text kennt, ergänzt Top-Down das Erwartete statt das Geschriebene!',
                      effects: { treffer: -10, sicherheit: -15 },
                    },
                  ],
                },
                {
                  id: 's2_bad',
                  text: 'Nach einer Woche passiert tatsächlich ein Beinahe-Fehler, weil ein Alarmwert im Zahlenmeer unterging. Jetzt hast du noch eine Chance, den Kontrollprozess für die Nachtschicht zu retten.',
                  choices: [
                    {
                      text: 'Alarm-Gruppen visuell trennen UND eine kurze Check-Frage einführen, die vorab die Aufmerksamkeit auf Ausreißer lenkt.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Starke Korrektur! Klare Figur-Grund-Kontraste plus gezielte Aufmerksamkeitslenkung verhindern blinde Flecken.',
                      effects: { treffer: 20, sicherheit: 20 },
                    },
                    {
                      text: 'Noch 6 weitere Kennzahlen auf denselben Monitor packen, damit „nichts fehlt“.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Mehr Reize ohne Gestaltordnung verstärken die Unaufmerksamkeitsblindheit massiv.',
                      effects: { treffer: -20, sicherheit: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Mission erfüllt! Du hast Top-Down-Fallen, Gestaltgesetze und Unaufmerksamkeitsblindheit gemeistert — deine Systeme schützen selbst im Stress vor blinden Flecken.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Solide Arbeit: Du hast zentrale Wahrnehmungsprinzipien genutzt, siehst aber, wie schnell Top-Down-Blindheit oder reizüberflutete Layouts wieder zuschlagen.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Achtung: Unser Gehirn ist keine Kamera. Ohne klare Gestalt-Struktur und unabhängige Kontrolle bleiben selbst kritische Signale unsichtbar.',
                  choices: [],
                },
              ],
              hints: ['Denke an Gestaltgesetze (Nähe, Figur-Grund) und daran, dass Top-Down-Erwartungen Fehler im eigenen Text unsichtbar machen.'],
            },
          ],
        }),
      },
      {
        id: 'spcg-l2',
        title: 'Aufmerksamkeit, Multitasking-Mythos & der Stroop-Effekt',
        goal: 'Selektive Aufmerksamkeit erklären, Wechselkosten beim Task-Switching erkennen und den Stroop-Effekt live im Labor messen.',
        set: makeSet('spcg-l2-set', now, {
          kind: 'general',
          topic: 'Selektive Aufmerksamkeit, Task-Switching & Stroop-Effekt',
          intro: 'Jede Sekunde prasseln Millionen Sinnesdaten auf dich ein — doch dein Bewusstsein verarbeitet nur einen winzigen Bruchteil. Teste selbst, wo die Grenzen deiner Kontrolle liegen!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Das 20-Sekunden-Leck im Kopf',
            role: 'Aufmerksamkeits-Analyst:in',
            setting: 'Du misst im Experimentallabor, wie schnell automatische Reflexe dazwischenfunken und wie teuer ständiges Hin-und-Her-Schalten wirklich ist.',
            goal: 'Beherrsche Filtermodelle, entlarve den Multitasking-Mythos und erlebe deine eigene exekutive Kontrolle im Stroop-Test.',
          },
          glossary: [
            { term: 'Cocktailparty-Effekt', def: 'Fähigkeit, im Stimmengewirr ein Gespräch zu verfolgen und dennoch sofort auf den eigenen Namen aus einem anderen Gespräch zu reagieren.', example: 'Auf einer Party plötzlich aufhorchen, wenn jemand am Nebentisch deinen Namen nennt.' },
            { term: 'Task-Switching', def: 'Schnelles Hin- und Herschalten zwischen zwei kognitiv anspruchsvollen Aufgaben statt echtem parallelen Bearbeiten.', example: 'Zwischen Programmieren und Chat-Nachrichten wechseln.' },
            { term: 'Attention Residue', def: 'Aufmerksamkeitsrückstand (Sophie Leroy 2009): Ein Teil des Geistes klebt nach einem Aufgabenwechsel noch minutenlang an der vorherigen Aufgabe.', example: 'Nach einem kurzen Blick ins E-Mail-Postfach den Faden im Text verlieren.' },
            { term: 'Stroop-Effekt', def: 'Kognitiver Konflikt zwischen automatischem Lesen eines Farbworts und bewusstem Benennen einer abweichenden Tintenfarbe.', example: 'Bei „GELB“ in blauer Schrift verzögert sich die Antwort „Blau“ messbar.' },
          ],
          bites: [
            {
              title: 'Selektive Aufmerksamkeit & der Cocktailparty-Effekt',
              text: 'Auf einer lauten Feier kannst du dich ganz auf dein Gegenüber konzentrieren und alle anderen Stimmen ausblenden — doch fällt drei Meter weiter dein **eigener Name**, schnellt dein Kopf sofort herum! **Donald Broadbent (1958)** dachte noch an einen harten „Alles-oder-Nichts“-Filter. **Anne Treisman (1964)** bewies es präziser mit dem **Dämpfungsmodell**: Unbeachtete Kanäle werden nicht komplett abgeschaltet, sondern nur **leiser gedreht** — besonders bedeutsame Reize (Name, Gefahr, Babyweinen) schaffen es trotzdem durch die Schwelle.',
              analogy: 'Wie ein Mischpult im Tonstudio: Nebenspuren stehen nicht auf „Stumm“, sondern auf 10 % — ein lautes Signal schlägt trotzdem durch.',
              takeaway: 'Selektive Aufmerksamkeit dämpft unwichtige Reize statt sie völlig zu löschen — deshalb lenken relevante Signale (Handy-Ping!) sofort ab.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was zeigt der Cocktailparty-Effekt gegen ein strenges „Alles-oder-Nichts“-Filtermodell?',
                options: [
                  'Dass wir überhaupt keine Geräusche filtern können',
                  'Dass auch unbeachtete Kanäle noch grob auf Bedeutung (z. B. den eigenen Namen) mitverarbeitet werden',
                  'Dass wir fünf Gespräche gleichzeitig wortwörtlich verstehen',
                ],
                correct: 1,
                why: 'Genau! Treismans Dämpfungsmodell erklärt, warum bedeutungsstarke Wörter selbst aus einem gedämpften Kanal ins Bewusstsein dringen.',
              },
            },
            {
              title: 'Der Multitasking-Mythos: Task-Switching & Attention Residue',
              text: 'Können wir wirklich zwei anspruchsvolle Dinge gleichzeitig denken? Nein! Unser Gehirn kann nur dann parallel arbeiten, wenn mindestens eine Aufgabe **vollautomatisiert** ist (z. B. Gehen + Reden). Sobald zwei Aufgaben bewusste Kontrolle brauchen (z. B. Fachartikel lesen + Chat beantworten), schaltet der präfrontale Kortex nur hektisch hin und her (**Task-Switching**). Die Psychologin **Sophie Leroy (2009)** nannte die Folge **Attention Residue** (Aufmerksamkeitsrückstand): Selbst ein 10-Sekunden-Check am Handy lässt Gedankenfetzen im Kopf zurück und drückt die Denkleistung für Minuten.',
              contrast: {
                myth: '„Ich bin ein guter Multitasker — mit Musik mit Text, offenem Chat und Lern-PDF schaffe ich doppelt so viel.“',
                reality: 'Forschung (u. a. Ophir et al., Stanford 2009) zeigt: Selbsternannte „Heavy Multitasker“ schneiden bei Konzentrations- und Filtertests sogar **schlechter** ab als Menschen, die konzentriert eine Sache nach der anderen erledigen.',
                why: 'Jeder Wechsel erzeugt Wechselkosten (Switch Costs): Zielregeln müssen neu geladen werden.',
              },
              takeaway: 'Echtes Multitasking bei Denkarbeit gibt es nicht — Monotasking in klaren Fokusblöcken ist schneller und fehlerärmer.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Unter „Attention Residue“ versteht man, dass nach einem kurzen Aufgabenwechsel noch ein Teil der Aufmerksamkeit an der vorherigen Aufgabe hängen bleibt.',
                answer: true,
                why: 'Korrekt! Genau deshalb kosten selbst winzige Unterbrechungen überproportional viel Zeit und Tiefe.',
              },
            },
            {
              title: 'Live-Experiment: Der Stroop-Effekt & exekutive Kontrolle',
              text: 'Wie stark ein überlernter Automatismus unsere Aufmerksamkeit kapert, beweist das berühmteste Experiment der Kognitionspsychologie: der **Stroop-Effekt** (John Ridley Stroop, 1935). Wenn das Wort **GRÜN** in **roter** Farbe steht, musst du „Rot“ wählen — aber dein Gehirn liest blitzschnell „Grün“ mit. Der **anteriore cinguläre Kortex (ACC)** meldet den Konflikt, und der präfrontale Kortex muss den Lese-Impuls aktiv hemmen (**Inhibition**). Starte jetzt das Live-Labor und miss deine eigene Reaktionszeit!',
              analogy: 'Wie mit einem Auto auf vereister Straße scharf abzubiegen: Der geradeaus gerichtete Impuls (Lesen) ist so stark, dass das Gegenlenken (Farbe benennen) spürbare Kraft kostet.',
              takeaway: 'Exekutive Kontrolle bedeutet nicht, Reflexe abzuschaffen — sondern sie im Konfliktfall bewusst zu hemmen.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche Fähigkeit trainiert und misst der inkongruente Teil des Stroop-Tests vor allem?',
                options: [
                  'Farbsehschärfe der Netzhaut',
                  'Exekutive Kontrolle & Inhibition (einen starken automatischen Reflex bewusst bremsen)',
                  'Langzeitgedächtnis für Vokabeln',
                ],
                correct: 1,
                why: 'Genau! Die zusätzliche Zeit in inkongruenten Durchgängen spiegelt die nötige Hemmung (Inhibition) des automatischen Leseprozesses wider.',
              },
            },
          ],
          figures: [
            {
              caption: 'Nach Treismans Dämpfungsmodell werden Nebenreize nicht gelöscht, sondern abgeschwächt — Schlüsselreize passieren trotzdem.',
              diagram: {
                type: 'flow',
                title: 'Selektive Aufmerksamkeit (Dämpfungsmodell)',
                steps: ['Reizflut (alle Sinne)', 'Dämpfungs-Filter', 'Schwellen-Prüfung (Name / Gefahr)', 'Bewusster Fokus'],
                highlight: 'Dämpfungs-Filter',
              },
            },
            {
              caption: 'Richtwert aus Studien zu Switch Costs: Häufige Unterbrechungen halbieren die effektive Denkzeit schnell.',
              diagram: {
                type: 'bars',
                title: 'Effektive Fokus-Leistung im 60-Min-Block',
                unit: '%',
                bars: [
                  { label: 'Monotasking (0 Interrupts)', value: 95 },
                  { label: '1 Check alle 20 Min.', value: 78 },
                  { label: 'Chat alle 5 Min.', value: 48 },
                  { label: 'Dauer-Multitasking', value: 30 },
                ],
              },
            },
          ],
          example: {
            problem: 'Lukas hat 60 Minuten Zeit, um ein komplexes Konzeptpapier zu schreiben. Alle 6 Minuten vibriert sein Handy — er liest kurz (15 Sek.) und antwortet knapp. Warum braucht er am Ende fast doppelt so lange wie geplant?',
            steps: [
              'Anzahl der Wechsel zählen: In 60 Minuten entstehen rund 10 Unterbrechungen — das sind nur 2,5 Minuten reines Tippen am Handy.',
              'Switch Costs & Attention Residue addieren: Nach jeder Nachricht klebt das Arbeitsgedächtnis noch 1–3 Minuten am Chat-Thema, bevor die alte Argumentationsstruktur wieder im Kopf steht.',
              'Gesamtverlust berechnen: 10 Wechsel × ca. 2,5 Min. Wiedereinstieg = ~25 Minuten verlorene Tiefe plus spürbar mehr Schreibfehler.',
              'Lösung: Handy außer Sichtweite (schon ein sichtbares Handy auf dem Tisch senkt laut Ward et al., 2017 die verfügbare kognitive Kapazität — „Brain Drain“-Effekt!).',
            ],
            answer: 'Nicht die 15 Sekunden Lesen sind das Problem, sondern die kumulierten Wechselkosten und der Attention Residue nach jedem einzelnen Ping.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum reicht „Ich schaue ja nur 10 Sekunden drauf“ als Gegenargument nicht aus?',
              options: [
                'Weil der eigentliche Zeit- und Qualitätsverlust durch den kognitiven Wiedereinstieg (Attention Residue) entsteht',
                'Weil Smartphones die Bildschirmhelligkeit reduzieren',
              ],
              correct: 0,
              explain: 'Selbst winzige Unterbrechungen reißen den mentalen Kontext ab, der erst wieder mühsam rekonstruiert werden muss.',
            },
          },
          labs: [
            {
              type: 'psychLab',
              mode: 'stroop',
              preset: 'stroop',
              experiment: 'Stroop-Effekt',
              ask: 'Absolviere alle 8 Durchgänge und wähle so schnell wie möglich die TINTENFARBE (nicht das Wort). Vergleiche deine Reaktionszeit bei kongruenten vs. inkongruenten Reizen!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe den kognitiven Ablauf beim inkongruenten Stroop-Reiz („ROT“ in blauer Schrift) in die richtige zeitliche Reihenfolge.',
              items: [
                'Das Auge erfasst gleichzeitig die Buchstaben „ROT“ und die blaue Tintenfarbe.',
                'Der hochautomatisierte Leseprozess aktiviert blitzschnell die Wortbedeutung „Rot“.',
                'Der Konflikt zwischen Wort („Rot“) und Aufgabenregel (Tintenfarbe = „Blau“) wird registriert.',
                'Die exekutive Kontrolle hemmt den Lese-Impuls und gibt verzögert die richtige Antwort „Blau“ aus.',
              ],
              hints: ['Vom Sinneseindruck über den automatischen Reflex zum Konflikt bis zur bewussten Korrektur.'],
              explain: 'Genau dieser zusätzliche Hemmungsschritt erklärt die messbare Zeitverzögerung (Stroop-Interferenz).',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Entscheide: Was lässt sich wirklich parallel erledigen (Automatisierung) und was erzeugt teures Task-Switching?',
              groups: ['Echt parallel möglich (1 Routine vollautomatisch)', 'Teures Task-Switching (beide fordern bewusste Kontrolle)'],
              items: [
                { text: 'Auf einem bekannten Waldweg spazieren gehen und dabei ein Hörbuch hören', group: 0 },
                { text: 'Einem Online-Vortrag folgen und gleichzeitig eine komplexe E-Mail formulieren', group: 1 },
                { text: 'Wäsche zusammenlegen und ein vertrautes Lied mitsingen', group: 0 },
                { text: 'Matheaufgaben lösen und alle 3 Minuten Gruppenchat-Nachrichten beantworten', group: 1 },
                { text: 'Im unbekannten Stadtverkehr navigieren und ein emotionales Konfliktgespräch führen', group: 1 },
              ],
              hints: ['Sobald beide Tätigkeiten Sprache, Planung oder bewusste Entscheidungen brauchen, kollidieren sie im Arbeitsgedächtnis.'],
              explain: 'Nur hochgeübte motorische Routinen laufen parallel; zwei Denk- oder Sprachaufgaben kämpfen um denselben Engpass.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den Fehler in diesem Protokoll aus dem Psychologie-Praktikum zum Stroop-Effekt.',
              context: 'Eine Studierendengruppe wertet ihren eigenen Stroop-Versuch aus.',
              steps: [
                'Im Versuch sahen 20 Teilnehmende je 4 kongruente und 4 inkongruente Farbwörter.',
                'Bei kongruenten Reizen („BLAU“ in Blau) lag die mittlere Reaktionszeit bei 620 ms.',
                'Bei inkongruenten Reizen („BLAU“ in Rot) lag die mittlere Reaktionszeit bei 840 ms — also +220 ms Stroop-Effekt.',
                'Fazit der Gruppe: „Der Versuch beweist, dass Kinder in der 1. Klasse einen viel stärkeren Stroop-Effekt haben als geübte Erwachsene, weil sie langsamer lesen.“',
              ],
              errorIndex: 3,
              fixes: [
                'Genau umgekehrt! Wer noch nicht flüssig lesen kann (z. B. Vorschulkinder), hat kaum Lese-Automatismus — und deshalb einen deutlich **kleineren** oder gar keinen Stroop-Effekt!',
                'Der Stroop-Effekt beträgt immer exakt 0 ms.',
                'Inkongruente Reize sind schneller als kongruente Reize.',
              ],
              correctFix: 0,
              hints: ['Überlege: Wodurch entsteht die Störung beim Stroop-Effekt überhaupt erst?'],
              explain: 'Paradox, aber logisch: Erst weil Erwachsene so extrem gut und automatisch lesen können, stört die Wortbedeutung die Farbbenennung!',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Aufmerksamkeit, Brain Drain und Multitasking sind empirisch belegt?',
              options: [
                'Schon das bloße Sichtbar-Liegen des eigenen Smartphones auf dem Tisch kann die verfügbare Arbeitsgedächtnis-Kapazität senken.',
                'Nach einem kurzen Aufgabenwechsel bleibt oft ein Aufmerksamkeitsrückstand (Attention Residue) zurück.',
                'Der Cocktailparty-Effekt zeigt, dass gedämpfte Nebenkanäle noch auf Schlüsselreize wie den eigenen Namen geprüft werden.',
                'Menschen, die täglich extrem viel multitasken, sind im Labor nachweislich immun gegen Ablenkungen.',
              ],
              correct: [0, 1, 2],
              hints: ['Denke an die Stanford-Studie zu Heavy Multitaskern: Sind sie besser oder anfälliger für Ablenkung?'],
              explain: 'Heavy Multitasker lassen sich paradoxerweise sogar leichter von irrelevanten Reizen ablenken; alle anderen drei Aussagen sind sauber belegt.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: 90 Minuten bis zur Abgabe deiner Projekt-Analyse! Schütze deine Aufmerksamkeit gegen Dauerfeuer und Task-Switching.',
              start: 's1',
              meters: [
                { id: 'tiefe', label: 'Fokus-Tiefe', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'fortschritt', label: 'Qualität', init: 40, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Dein Laptop zeigt 14 offene Browser-Tabs, im Hintergrund blinkt Slack, und dein Smartphone liegt mit dem Display nach oben direkt neben der Tastatur.',
                  choices: [
                    {
                      text: 'Handy ins Nebenzimmer legen, Benachrichtigungen für 45 Minuten pausieren und nur das Arbeitsdokument offen lassen.',
                      next: 's2_deep',
                      score: 2,
                      feedback: 'Perfekt! Du eliminierst den Brain-Drain-Effekt und verhinderst kostspielige Switch Costs schon vorab.',
                      effects: { tiefe: 30, fortschritt: 25 },
                    },
                    {
                      text: 'Handy auf „Lautlos“ direkt neben dem Laptop liegen lassen — ich schaue einfach nur in Pausen drauf.',
                      next: 's2_leak',
                      score: 1,
                      feedback: 'Besser als Ton an, aber das sichtbare Handy bindet weiterhin unbewusste Kontrollkapazität.',
                      effects: { tiefe: 5, fortschritt: 5 },
                    },
                  ],
                },
                {
                  id: 's2_deep',
                  text: 'Du bist tief im Flow und löst den kniffligsten Teil. Plötzlich fällt dir eine völlig andere E-Mail ein, die du heute Nachmittag noch schreiben musst.',
                  choices: [
                    {
                      text: 'Stichwort in 3 Sekunden auf einen kleinen Park-Zettel neben dem Monitor schreiben und sofort im Hauptdokument bleiben.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Meisterhaft! Externes Parken verhindert Task-Switching und entlastet das Arbeitsgedächtnis sofort.',
                      effects: { tiefe: 25, fortschritt: 30 },
                    },
                    {
                      text: 'Schnell das Mail-Programm öffnen und die Nachricht sofort wegschicken, damit sie aus dem Kopf ist.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Im Posteingang warten drei neue Mails — Attention Residue reißt dich komplett aus dem Flow!',
                      effects: { tiefe: -25, fortschritt: -10 },
                    },
                  ],
                },
                {
                  id: 's2_leak',
                  text: 'Nach 12 Minuten leuchtet das Display kurz auf. Ein Kollege stellt eine kurze Frage im Chat. Wie reagierst du?',
                  choices: [
                    {
                      text: 'Gerät jetzt konsequent in die Tasche stecken und erst nach Abschluss dieses 30-Minuten-Blocks gebündelt antworten (Batching).',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Gute Rettung! Gebündelte Kommunikationsfenster (Batching) retten deine restliche Fokuszeit.',
                      effects: { tiefe: 20, fortschritt: 20 },
                    },
                    {
                      text: 'Kurz parallel antworten und währenddessen das nächste Kapitel lesen — das spart Zeit.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Doppeltes Task-Switching: Du liest den Absatz dreimal und verlierst 15 wertvolle Minuten.',
                      effects: { tiefe: -20, fortschritt: -15 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Fokus-Meister! Mit klarem Umgebungsdesign, Park-Zettel und Monotasking hast du die Analyse in Top-Qualität vor der Frist fertiggestellt.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Geschafft — mit kleinen Reibungsverlusten. Jede vermiedene Unterbrechung hat sich spürbar ausgezahlt!',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Knapp daneben: Ständiges Task-Switching hat deine Energie verbrannt. Beim nächsten Sprint gilt: erst Handy raus, dann ein einziger Fokusblock!',
                  choices: [],
                },
              ],
              hints: ['Schütze dich vor sichtbaren Ablenkungen (Brain Drain) und parke fremde Gedanken extern statt das Programm zu wechseln.'],
            },
          ],
        }),
      },
      {
        id: 'spcg-l3',
        title: 'Zwei Systeme im Kopf: Kahnemans System 1 vs. System 2',
        goal: 'Die Dual-Process-Theorie sicher anwenden, WYSIATI und Attribut-Substitution durchschauen und System 2 gezielt aktivieren.',
        set: makeSet('spcg-l3-set', now, {
          kind: 'general',
          topic: 'Dual-Process-Theorie: System 1 & System 2 (Kahneman)',
          intro: 'Warum geben selbst Mathematik-Studierende bei simplen Logikrätseln blitzschnell dieselbe falsche Antwort? Willkommen im Maschinenraum von System 1 und System 2.',
          style: 'discovery',
          format: 'deepdive',
          mission: {
            title: 'Autopilot & Kontrollturm',
            role: 'Kognitionspsycholog:in',
            setting: 'Du knackst die berühmten Aufgaben des Cognitive Reflection Tests (CRT) und lernst die heimlichen Abkürzungen von System 1 kennen.',
            goal: 'Enttarne WYSIATI und Attribut-Substitution — und installiere klare Stopp-Signale für System 2.',
          },
          hook: {
            title: 'Das Seerosen-Rätsel (Cognitive Reflection Test)',
            text: 'Auf einem Teich wächst ein Teppich aus Seerosen. Jeden Tag **verdoppelt** sich seine Fläche. Wenn es genau **48 Tage** dauert, bis der gesamte Teich bedeckt ist: Nach wie vielen Tagen war genau die **Hälfte** des Teichs bedeckt?',
            analogy: 'Hör genau auf die erste Zahl, die dir reflexartig in den Sinn schießt — genau das ist System 1 bei der Arbeit!',
            check: {
              type: 'choice',
              q: 'An welchem Tag war der Teich genau zur Hälfte mit Seerosen bedeckt?',
              options: ['An Tag 24 (die Hälfte von 48)', 'An Tag 47 (einen Tag vor dem vollen Teich!)', 'An Tag 36'],
              correct: 1,
              why: 'Wenn sich die Fläche jeden Tag verdoppelt, ist der Teich genau **einen Tag vor Tag 48** halb voll — also an **Tag 47**! System 1 ruft reflexartig „24“, weil es linear halbiert.',
            },
          },
          glossary: [
            { term: 'Dual-Process-Theorie', def: 'Kognitionsmodell (u. a. Daniel Kahneman, Keith Stanovich), das automatisches (System 1) und kontrolliertes (System 2) Denken unterscheidet.', example: 'Spontaner erster Eindruck vs. systematische Pro-Contra-Prüfung.' },
            { term: 'WYSIATI', def: '„What You See Is All There Is“: System 1 bastelt aus den wenigen gerade sichtbaren Informationen sofort eine stimmige Geschichte und ignoriert fehlende Daten.', example: 'Nach einem kurzen sympathischen Gespräch sofort glauben, jemand sei in jeder Hinsicht kompetent.' },
            { term: 'Attribut-Substitution', def: 'Wenn eine Frage schwer zu beantworten ist, tauscht System 1 sie unbemerkt gegen eine leichtere Ersatzfrage aus.', example: 'Statt „Wie realistisch ist dieses Geschäftsmodell?“ heimlich „Wie sympathisch finde ich die Gründerin?“ beantworten.' },
            { term: 'Kognitive Leichtigkeit', def: 'Gefühl, dass eine Information mühelos zu lesen, vertraut oder wiederholt gehört ist — wird oft fälschlich als Wahrheit interpretiert.', example: 'Ein oft wiederholter Slogan wirkt allein durch die Vertrautheit glaubwürdiger (Illusory Truth Effect).' },
          ],
          bites: [
            {
              title: 'Zwei Denkmodi — keine zwei Gehirnhälften!',
              text: '**Daniel Kahneman** prägte in *Schnelles Denken, langsames Denken* die Metapher zweier Figuren im Kopf: **System 1** arbeitet automatisch, parallel, assoziativ und emotional — ohne dass wir es abschalten können. **System 2** arbeitet seriell, regelgeleitet, bewusst und anstrengend. Wichtig für die Wissenschaft: System 1 und 2 sind **keine anatomischen Gehirnregionen** (und erst recht nicht „linke vs. rechte Hirnhälfte“!), sondern eine hilfreiche Funktionsbeschreibung zweier Verarbeitungsweisen.',
              analogy: 'System 1 ist wie die Autokorrektur auf deinem Smartphone: rasend schnell und meistens hilfreich — aber bei ungewöhnlichen Wörtern produziert sie absurde Fehler, wenn du nicht selbst drüberschaust.',
              takeaway: 'System 1 liefert pausenlos Vorschläge; System 2 ist der kritische Redakteur — doch oft nickt er müde ab.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Aussage über System 1 und System 2 ist wissenschaftlich korrekt?',
                options: [
                  'System 1 liegt in der rechten Gehirnhälfte, System 2 in der linken',
                  'Es handelt sich um zwei funktionale Verarbeitungsmodi (automatisch vs. kontrolliert), nicht um getrennte Organe',
                  'System 1 sollte im Alltag möglichst komplett abgeschaltet werden',
                ],
                correct: 1,
                why: 'Genau! Beide Begriffe beschreiben Verarbeitungsmodi, die über verteilte neuronale Netzwerke eng zusammenarbeiten — ohne System 1 wären wir völlig handlungsunfähig.',
              },
            },
            {
              title: 'WYSIATI & Attribut-Substitution: Die heimlichen Abkürzungen',
              text: 'Warum wirkt eine falsche Intuition oft so überzeugend? Wegen zweier Tricks von System 1: Erstens **WYSIATI** (*What You See Is All There Is*): System 1 baut aus den wenigen Infos, die gerade vorliegen, sofort eine lückenlose Geschichte — es fragt nicht, welche Daten **fehlen**. Zweitens **Attribut-Substitution**: Steht eine schwierige Frage im Raum („Wie erfolgreich wird diese Kandidatin in 2 Jahren sein?“), tauscht System 1 sie heimlich gegen eine einfache Ersatzfrage aus („Wie souverän wirkte sie in den ersten 3 Minuten?“).',
              takeaway: 'Ein stimmiges Bauchgefühl beweist nur, dass die bekannten Infos gut zusammenpassen — nicht, dass wichtige Infos vollständig sind!',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Wie nennt Kahneman die Neigung von System 1, aus wenigen vorliegenden Infos sofort ein vollständiges Urteil zu formen und fehlende Daten zu ignorieren?',
                answer: ['WYSIATI'],
                options: ['WYSIATI', 'Chunking', 'Inhibition', 'Interleaving'],
                why: 'WYSIATI steht für „What You See Is All There Is“ — die Qualität einer Geschichte zählt für System 1 mehr als die Menge fehlender Fakten.',
              },
            },
            {
              title: 'Kognitive Leichtigkeit, Illusory Truth & wie du System 2 weckst',
              text: 'Alles, was flüssig lesbar, gereimt oder vertraut ist, erzeugt **kognitive Leichtigkeit** — und fühlt sich dadurch automatisch wahrer und sicherer an (**Illusory Truth Effect**: Wiederholte Behauptungen werden selbst dann eher geglaubt, wenn man früher wusste, dass sie falsch sind!). Wann springt System 2 ein? Immer dann, wenn **kognitive Spannung** entsteht: eine unerwartete Zahl, eine explizite Checkfrage („Welche Infos fehlen mir gerade?“) oder eine bewusste Verzögerung vor wichtigen Urteilen.',
              contrast: {
                myth: '„Wenn eine Aussage mich sofort überzeugt und kristallklar klingt, ist sie wahrscheinlich gut durchdacht.“',
                reality: 'Leichtigkeit und Plausibilität sind oft nur ein Zeichen dafür, dass die Aussage vertraute Muster von System 1 bedient — kein Wahrheitsbeweis!',
                why: 'Ein kurzer Gegen-Check („Was müsste wahr sein, damit ich falschliege?“) erzeugt genau die kognitive Reibung, die System 2 einschaltet.',
              },
              takeaway: 'Wiederholung und Leichtigkeit erzeugen Vertrauen, aber keine Wahrheit — wecke System 2 durch gezielte Gegenfragen!',
              check: {
                type: 'tf',
                statement: 'Durch den Illusory Truth Effect kann eine falsche Behauptung allein durch häufige Wiederholung glaubwürdiger erscheinen.',
                answer: true,
                why: 'Ja! Häufige Wiederholung steigert die Verarbeitungsflüssigkeit (kognitive Leichtigkeit), und System 1 verwechselt Vertrautheit oft mit Wahrheit.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die zwei funktionalen Denkmodi der Dual-Process-Theorie im Überblick.',
              diagram: {
                type: 'compare',
                title: 'System 1 vs. System 2 im Detail',
                columns: [
                  { title: 'System 1 (Intuitiv)', items: ['Blitzschnell & parallel', 'Arbeitet über Assoziationen', 'Nutzt WYSIATI & Ersatzfragen', 'Reagiert stark auf Vertrautheit'] },
                  { title: 'System 2 (Analytisch)', items: ['Langsam & seriell', 'Prüft Regeln & Zahlen', 'Fragt nach fehlenden Daten', 'Ermüdet unter Zeitdruck & Stress'] },
                ],
              },
            },
            {
              caption: 'Bei der Attribut-Substitution ersetzt System 1 eine komplexe Zielfrage unbemerkt durch ein simples Bauchgefühl.',
              diagram: {
                type: 'flow',
                title: 'Mechanismus der Attribut-Substitution',
                steps: ['Schwere Zielfrage', 'System 1 sucht Abkürzung', 'Leichte Ersatzfrage (Gefühl)', 'Schnelles, sicheres Urteil'],
                highlight: 'Leichte Ersatzfrage (Gefühl)',
              },
            },
          ],
          example: {
            problem: 'Das 5-Maschinen-Rätsel (CRT): „Wenn 5 Maschinen 5 Minuten brauchen, um 5 Bauteile herzustellen — wie viele Minuten brauchen 100 Maschinen, um 100 Bauteile herzustellen?“ Analysiere den System-1-Reflex und den System-2-Rechenweg.',
            steps: [
              'System-1-Reflex bemerken: Das Gehirn sieht das Muster „5 – 5 – 5“ und ergänzt automatisch „100 – 100 – 100“ → spontane Antwort: 100 Minuten.',
              'System 2 einschalten (auf eine Einheit herunterbrechen): 5 Maschinen arbeiten gleichzeitig parallel. Wenn alle 5 zusammen in 5 Minuten 5 Bauteile schaffen, braucht **1 Maschine genau 5 Minuten für 1 Bauteil**.',
              'Hochskalieren: Arbeiten nun 100 Maschinen gleichzeitig parallel, stellt jede einzelne Maschine in denselben **5 Minuten** ihr 1 Bauteil her → insgesamt 100 Bauteile in genau **5 Minuten**!',
            ],
            answer: 'Genau **5 Minuten** (nicht 100 Minuten). Das Rätsel entlarvt, wie schnell Muster-Ergänzung von System 1 echte Logik überrollt.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum springt System 1 bei diesem Rätsel fast immer auf „100 Minuten“ an?',
              options: [
                'Wegen der flüssigen Muster-Assoziation „5–5–5 → 100–100–100“ (kognitive Leichtigkeit)',
                'Weil Menschen Zahlen über 50 grundsätzlich nicht dividieren können',
              ],
              correct: 0,
              explain: 'Das rhythmische Zahlenmuster erzeugt sofortige kognitive Leichtigkeit — System 2 prüft die Parallelität erst, wenn wir bewusst anhalten.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'estimate',
              afterBite: 0,
              prompt: 'Ein Seerosenteppich verdoppelt jeden Tag seine Größe. Nach 48 Tagen ist der gesamte See bedeckt. An welchem **Tag** war genau die Hälfte des Sees bedeckt?',
              min: 1,
              max: 48,
              step: 1,
              unit: 'Tag',
              answer: 47,
              tolerance: 0,
              hints: ['Wenn der See an Tag 48 voll ist und sich die Fläche pro Tag verdoppelt, wie groß war sie genau einen Tag vorher?'],
              explain: 'An Tag 47 ist die Hälfte bedeckt — eine einzige Verdopplung später (Tag 48) ist der gesamte See bedeckt!',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Alltagsszene dem passenden kognitiven Mechanismus zu.',
              groups: ['WYSIATI', 'Attribut-Substitution', 'Illusory Truth (Kognitive Leichtigkeit)'],
              items: [
                { text: 'Auf die Frage „Wie gut ist diese Anlage-Strategie?“ antwortet jemand aus dem Bauch heraus danach, wie sympathisch ihm der Berater war.', group: 1 },
                { text: 'Nach dem Lesen einer einzigen einseitigen Beschwerde-Mail ist ein Chef sofort sicher, den ganzen Fall komplett durchschaut zu haben.', group: 0 },
                { text: 'Ein fragwürdiger Ernährungs-Mythos wird in 12 Posts wiederholt — beim 13. Mal klingt er für viele plötzlich wie gesichertes Wissen.', group: 2 },
                { text: 'Statt die objektive Unfallstatistik zu prüfen, beurteilt jemand die Sicherheit eines Autos danach, wie „massiv“ die Tür beim Zuschlagen klingt.', group: 1 },
                { text: 'Ohne die Gegenseite oder fehlende Kennzahlen zu kennen, wirkt ein sauber erzählter Bericht sofort lückenlos überzeugend.', group: 0 },
              ],
              hints: ['Fehlende Infos ausblenden = WYSIATI; schwere Frage durch leichte ersetzen = Attribut-Substitution; Wiederholung erzeugt Wahrheitsgefühl = Illusory Truth.'],
              explain: 'Alle drei Abkürzungen sparen System 1 Energie — und lassen Urteile viel sicherer wirken, als die Datenlage erlaubt.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den logischen Fehler im schnellen System-1-Gedankengang.',
              context: 'Rechenrätsel aus dem Cognitive Reflection Test:',
              steps: [
                'Gegeben: 5 baugleiche 3D-Drucker drucken zusammen 5 Figuren in genau 5 Minuten.',
                'Daraus folgt: Jeder einzelne Drucker arbeitet 5 Minuten lang an seiner eigenen Figur.',
                'Wenn nun 100 baugleiche Drucker gleichzeitig starten, brauchen sie für 100 Figuren 100 Minuten, weil es 20-mal so viele Figuren sind.',
                'Tatsächlich arbeiten alle 100 Drucker parallel und sind gemeinsam nach 5 Minuten fertig.',
              ],
              errorIndex: 2,
              fixes: [
                'Da auch die Anzahl der Drucker auf 100 verzwanzigfacht wurde, druckt jeder Drucker parallel 1 Figur — die Zeit bleibt exakt 5 Minuten!',
                '5 Drucker können niemals parallel arbeiten.',
                '100 Drucker brauchen 20 Minuten für 100 Figuren.',
              ],
              correctFix: 0,
              hints: ['Vergiss nicht, dass nicht nur die Figuren, sondern auch die Drucker verzwanzigfacht wurden!'],
              explain: 'System 1 ignoriert beim schnellen Mustervergleich die Parallelität der Maschinen.',
            },
            {
              type: 'cloze',
              prompt: 'Fülle die Lücken mit den exakten Fachbegriffen aus Kahnemans Modell.',
              text: 'Ersetzt unser Kopf eine komplexe Frage unbemerkt durch eine leichtere Bauchreaktion, liegt eine {{1}} vor; baut er aus unvollständigen Infos eine scheinbar perfekte Geschichte, spricht Kahneman von {{2}}.',
              gaps: [['Attribut-Substitution', 'Attributsubstitution'], ['WYSIATI']],
              distractors: ['Gestaltgesetz', 'Inhibition'],
              hints: ['Ersatzfrage = Attribut-Substitution; „What You See Is All There Is“ = WYSIATI.'],
            },
            {
              type: 'connect',
              prompt: 'Finale: Vernetze jedes System-1-Problem mit seiner passenden System-2-Gegenmaßnahme!',
              nodes: [
                { id: 'wysiati', label: 'WYSIATI (fehlende Daten übersehen)', role: 'Falle' },
                { id: 'subst', label: 'Attribut-Substitution (Ersatzfrage)', role: 'Falle' },
                { id: 'truth', label: 'Illusory Truth (Vertrautheit = Wahrheit)', role: 'Falle' },
                { id: 'check_missing', label: 'Fragen: „Welche Daten fehlen hier?“', role: 'Bremse' },
                { id: 'check_target', label: 'Ursprüngliche Zielfrage aufschreiben', role: 'Bremse' },
                { id: 'check_source', label: 'Unabhängige Primärquelle prüfen', role: 'Bremse' },
              ],
              edgeKinds: [{ id: 'loest', label: 'entkräftet durch', tone: 'primary' }],
              expected: [
                { from: 'wysiati', to: 'check_missing', kind: 'loest' },
                { from: 'subst', to: 'check_target', kind: 'loest' },
                { from: 'truth', to: 'check_source', kind: 'loest' },
              ],
              hints: ['Ordne jeder Falle die exakt passende Gegenfrage von System 2 zu.'],
              explain: 'Jede System-1-Abkürzung lässt sich durch eine gezielte kognitive Stopp-Frage neutralisieren.',
            },
          ],
        }),
      },
    ],
    test: makeSet('spcg-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest: Wahrnehmung, Aufmerksamkeit & System 1 vs. 2',
      intro: 'Zeige, dass du Top-Down/Bottom-Up, Gestaltgesetze, Unaufmerksamkeitsblindheit, den Stroop-Effekt und Kahnemans Dual-Process-Modell sicher beherrschst.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes Phänomen dem richtigen Fachbegriff aus Stufe 1 zu.',
          groups: ['Top-Down-Verarbeitung', 'Unaufmerksamkeitsblindheit', 'Attention Residue', 'Attribut-Substitution'],
          items: [
            { text: 'Beim Basketball-Pässezählen einen Menschen im Gorillakostüm mitten im Bild komplett übersehen', group: 1 },
            { text: 'Nach einem kurzen Blick ins E-Mail-Postfach noch minutenlang gedanklich am alten Thema hängen', group: 2 },
            { text: 'Trotz verwischter Buchstaben ein Wort aus dem Satzzusammenhang mühelos lesen', group: 0 },
            { text: 'Die Sicherheit einer Investition nach dem freundlichen Lächeln des Beraters statt nach den Zahlen beurteilen', group: 3 },
          ],
          hints: ['Gorilla = Unaufmerksamkeitsblindheit; Rückstand nach Wechsel = Attention Residue; Kontext füllt Lücken = Top-Down; Ersatzfrage = Attribut-Substitution.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den inhaltlichen Fehler in dieser Zusammenfassung zu System 1, System 2 und dem Stroop-Effekt.',
          steps: [
            'System 1 und System 2 sind funktionale Modi der Informationsverarbeitung — keine zwei getrennten Gehirnhälften.',
            'Beim Stroop-Effekt dauert die Farbbenennung inkongruenter Wörter länger, weil das automatische Lesen aktiv gehemmt werden muss.',
            'Wer oft zwischen Chat, Lernstoff und E-Mails wechselt, trainiert echtes paralleles Multitasking von System 2 und macht langfristig weniger Fehler.',
            'Unter Zeitdruck und Müdigkeit übernimmt System 1 deutlich häufiger unkontrolliert das Urteil.',
          ],
          errorIndex: 2,
          fixes: [
            'Falsch: Ständiges Wechseln ist Task-Switching mit Attention Residue — Studien zeigen, dass Heavy Multitasker sogar schlechter filtern und mehr Fehler machen!',
            'System 1 ist immer langsamer als System 2.',
            'Beim Stroop-Effekt sind inkongruente Wörter schneller.',
          ],
          correctFix: 0,
          hints: ['Was sagen die Studien (z. B. Leroy, Ophir) über häufiges Multitasking bei anspruchsvollen Aufgaben?'],
        },
        {
          type: 'estimate',
          prompt: 'Ein Schläger und ein Ball kosten zusammen 2,20 €. Der Schläger kostet genau 2,00 € mehr als der Ball. Wie viele **Cent** kostet der Ball?',
          min: 0,
          max: 50,
          step: 1,
          unit: 'Cent',
          answer: 10,
          tolerance: 0,
          hints: ['Achtung vor System 1 („20 Cent“)! Prüfe die Summe: Ball + (Ball + 200 Cent) = 220 Cent.'],
          explain: '10 Cent + 210 Cent = 220 Cent (Differenz exakt 200 Cent = 2,00 €).',
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige den Merksatz zu Gestaltgesetzen und Aufmerksamkeit.',
          text: 'Wenn wir auf einer Party plötzlich unseren eigenen Namen aus dem Hintergrund heraushören, zeigt der {{1}}, dass unbeachtete Kanäle nach Treisman nur gedämpft statt gelöscht werden; wenn wir fehlende Linien eines Logos mental ergänzen, wirkt das Gestaltgesetz der {{2}}.',
          gaps: [['Cocktailparty-Effekt', 'Cocktail-Party-Effekt'], ['Geschlossenheit']],
          distractors: ['Verlustaversion', 'Veränderungsblindheit'],
          hints: ['Name im Stimmengewirr = Cocktailparty-Effekt; Lücken im Umriss schließen = Geschlossenheit.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 1 sind wissenschaftlich zutreffend?',
          options: [
            'Durch den Illusory Truth Effect wirken häufig wiederholte Aussagen allein durch ihre Vertrautheit glaubwürdiger.',
            'Das Gestaltgesetz der Nähe lässt räumlich nahe Elemente automatisch als zusammengehörige Gruppe erscheinen.',
            'WYSIATI beschreibt, dass System 1 aus wenigen sichtbaren Informationen rasch ein scheinbar vollständiges Bild konstruiert.',
            'Erfahrene Fachleute (wie Radiolog:innen) sind gegen Unaufmerksamkeitsblindheit vollständig immun.',
          ],
          correct: [0, 1, 2],
          hints: ['Erinnere dich an die Lungen-CT-Gorilla-Studie mit Radiolog:innen!'],
        },
      ],
    }),
    project: {
      title: 'Praxis-Projekt: Dein 48-Stunden-Wahrnehmungs- & Fokus-Protokoll',
      brief: 'Beobachte in den nächsten zwei Tagen drei echte Situationen aus deinem Alltag und analysiere sie mit den Werkzeugen aus Stufe 1 (Wahrnehmung, Aufmerksamkeit, System 1 vs. 2).',
      steps: [
        'Wahrnehmungs-Check: Dokumentiere ein Beispiel aus deinem Alltag für Top-Down-Verarbeitung oder Gestaltgesetze (z. B. ein gutes oder verwirrendes App-Layout, ein Überleser im eigenen Text).',
        'Fokus-Experiment: Arbeite einen 30-Minuten-Block strikt im Monotasking (Handy in anderem Raum, Benachrichtigungen aus) und vergleiche Tempo & Klarheit mit einem normalen Arbeitsblock.',
        'System-1-Catch: Ertappe dich selbst einmal bei einem vorschnellen Urteil (WYSIATI, Attribut-Substitution oder Illusory Truth) und notiere die System-2-Prüffrage, mit der du gegengesteuert hast.',
        'Fasse in 3 knappen Regeln zusammen, wie du deine Aufmerksamkeit diese Woche schützt.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Konkretes Alltagsbeispiel für Top-Down-Wahrnehmung oder Gestaltgesetze sauber erklärt', points: 2 },
        { criterion: 'Durchgeführter Monotasking-Vergleich mit Bezug auf Switch Costs / Attention Residue', points: 3 },
        { criterion: 'Eigener System-1-Moment identifiziert und mit konkreter System-2-Gegenfrage korrigiert', points: 3 },
        { criterion: 'Drei umsetzbare, konkrete Fokus-Regeln formuliert', points: 2 },
      ],
      solution:
        'Beispiel-Protokoll:\n1. Wahrnehmung: Auf einer Bahn-App standen Abfahrtszeit und Gleisnummer weit auseinander, während ein Werbebanner direkt neben der Uhrzeit klebte — Verletzung des Gestaltgesetzes der Nähe, die sofort zu Fehlklicks führte.\n2. Fokus-Experiment: 30 Min. Literaturrecherche mit Handy im Flur und Park-Zettel neben der Tastatur. Ergebnis: Ich schrieb eine komplette Seite am Stück statt sonst ständig wegen Chat-Pings den Satzanfang neu lesen zu müssen (kein Attention Residue).\n3. System-1-Catch: Ein oft geteilter Social-Media-Spruch über Schlaf klang sofort einleuchtend (Illusory Truth + WYSIATI). System-2-Frage: „Welche Primärstudie belegt das, und welche Daten fehlen?“ → Aussage war stark verkürzt.\n4. Meine 3 Fokus-Regeln: (1) Handy bei Denkarbeit außer Sichtweite; (2) Störgedanken auf Park-Zettel statt Tab-Wechsel; (3) Eigene wichtige Texte vor Abgabe laut vorlesen, um Top-Down-Blindheit zu brechen.',
    },
  };

  // =========================================================================
  // STUFE 2: Gedächtnis & wie wir wirklich lernen
  // =========================================================================
  const s2: Stage = {
    id: 'spcg-st2',
    name: 'Stufe 2: Gedächtnis & wie wir wirklich lernen',
    goal: 'Das Arbeitsgedächtnis entlasten, evidenzbasiert gegen die Vergessenskurve lernen und falsche Erinnerungen sowie Rückschaufehler durchschauen.',
    sheet: `# Kognitive Psychologie Stufe 2 – Spickzettel

- **Mehrspeichermodell (Atkinson & Shiffrin, 1968):**
  - **Sensorisches Register** (~0,2–3 Sek.) → **Kurzzeit-/Arbeitsgedächtnis** (sehr eng: **4 ± 1 Chunks** nach Cowan; 15–30 Sek. ohne Wiederholung) → **Langzeitgedächtnis** (praktisch unbegrenzt).
- **Baddeleys Arbeitsgedächtnismodell:**
  - **Zentrale Exekutive** (Steuerung & Fokus) koordiniert **Phonologische Schleife** (Sprache/Klang), **Visuell-räumlichen Notizblock** (Bilder/Raum) und **Episodischen Puffer** (Verknüpfung mit dem Langzeitgedächtnis).
  - **Chunking:** Sinnvolle Einheiten bündeln (z. B. „1989 · 2001 · 2026“ statt 12 Einzelziffern) vervielfacht die effektive Kapazität.
- **Cognitive Load Theory (Sweller):**
  - **Intrinsische Last:** Schwierigkeit des Stoffs selbst (durch Zerlegen reduzieren).
  - **Extrinsische Last:** Schlechtes Design, Deko, Ablenkung (radikal streichen!).
  - **Germane Last:** Produktive Denkarbeit beim Verknüpfen neuer Schemata (gezielt fördern!).
- **Ebbinghaus, Active Recall, Spacing, Interleaving & Schlaf:**
  - **Vergessenskurve:** Ohne Wiederholung fällt Wissen am ersten Tag extrem steil ab — jede aktive Wiederholung flacht die Kurve deutlich ab.
  - **Active Recall (Testing-Effekt):** Aus dem Kopf abrufen schlägt passives Wiederlesen & bunt Markieren (*Illusion of Competence*) haushoch.
  - **Spacing & Interleaving:** Verteilt über Tage lernen + verwandte Aufgabentypen mischen verbessert den Transfer massiv.
  - **Schlafkonsolidierung:** Im Schlaf überträgt das Gehirn Spuren vom **Hippocampus** in dauerhafte Netzwerke im **Neokortex**.
- **Falsche Erinnerungen (Elizabeth Loftus):**
  - Gedächtnis ist **Rekonstruktion**, kein Video! **Fehlinformationseffekt:** Schon ein Suggestivwort („ineinandergekracht“ statt „berührt“) verzerrt Erinnerungen nachhaltig.
  - **Quellenverwechslung** (Source Monitoring Error) & **Rückschaufehler** (*Hindsight Bias*: „Ich wusste es doch schon immer!“).`,
    lessons: [
      {
        id: 'spcg-l4',
        title: 'Mehrspeicher- & Arbeitsgedächtnismodell (Baddeley, Chunking & Cognitive Load)',
        goal: 'Atkinson-Shiffrin und Baddeleys Arbeitsgedächtnis erklären, Chunking anwenden und extrinsische kognitive Belastung gezielt abbauen.',
        set: makeSet('spcg-l4-set', now, {
          kind: 'general',
          topic: 'Arbeitsgedächtnis, Chunking & Cognitive Load Theory',
          intro: 'Dein Langzeitgedächtnis fasst gewaltige Wissensmengen — doch der Flaschenhals dorthin ist winzig. Wer versteht, wie der „Arbeitsspeicher“ im Kopf tickt, lernt plötzlich doppelt so leicht.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Der Arbeitsspeicher im Kopf',
            role: 'Lern-Architekt:in',
            setting: 'Du optimierst komplexe Lernmaterialien und deinen eigenen Lernworkflow anhand von Baddeleys Arbeitsgedächtnismodell und der Cognitive Load Theory.',
            goal: 'Nutze Chunking und beide Verarbeitungskanäle klug — und wirf extrinsischen Ballast aus deinem Kopf.',
          },
          glossary: [
            { term: 'Arbeitsgedächtnis', def: 'Aktiver mentaler Arbeitsplatz, in dem Informationen kurzzeitig gehalten und gleichzeitig verarbeitet werden (Kapazität ca. 4 ± 1 Chunks).', example: 'Eine Telefonnummer im Kopf behalten, während man eine Notiz-App öffnet.' },
            { term: 'Chunking', def: 'Zusammenfassen vieler Einzelinformationen zu wenigen bedeutungsvollen Paketen (Chunks) mithilfe von Vorwissen.', example: '„F-B-I-U-S-A-D-N-A“ als 3 Chunks („FBI – USA – DNA“) statt 9 einzelne Buchstaben merken.' },
            { term: 'Dual Coding', def: 'Gleichzeitige Nutzung von verbalem (Phonologische Schleife) und bildhaftem Kanal (Visuell-räumlicher Notizblock) zur Entlastung und tieferen Speicherung.', example: 'Ein klares Schaubild zusammen mit einem kurzen gesprochenen Satz lernen.' },
            { term: 'Extrinsische Belastung', def: 'Unnötige Belastung des Arbeitsgedächtnisses durch schlechtes Design, visuelle Unruhe oder ablenkende Details — kostet Energie ohne Lerneffekt.', example: 'Eine überladene Folie mit 180 Wörtern Fließtext, blinkenden Icons und Musik.' },
          ],
          bites: [
            {
              title: 'Der Flaschenhals: Vom Sinnesreiz ins Langzeitgedächtnis',
              text: 'Im klassischen **Mehrspeichermodell** von **Atkinson & Shiffrin (1968)** durchläuft Information drei Stationen: Das **sensorische Register** hält Sinneseindrücke nur für Sekundenbruchteile fest. Nur was deine **Aufmerksamkeit** passiert, landet im **Kurzzeit- bzw. Arbeitsgedächtnis** — dem engen Nadelöhr für alles bewusste Denken. Erst durch tiefe Verarbeitung (**Elaboration**) und Wiederholung werden dauerhafte Spuren im **Langzeitgedächtnis** aufgebaut.',
              analogy: 'Das Arbeitsgedächtnis ist wie eine kleine Werkbank mit Platz für 4 Kisten; das Langzeitgedächtnis ist das riesige Hochregallager dahinter.',
              takeaway: 'Ohne Aufmerksamkeit landet nichts auf der Werkbank — und wenn die Werkbank überläuft, geht selbst guter Stoff verloren.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was ist die entscheidende Eintrittskarte, damit eine Information vom sensorischen Register ins Arbeitsgedächtnis gelangt?',
                options: [
                  'Gerichtete Aufmerksamkeit',
                  'Mindestens acht Stunden Schlaf vor dem Reiz',
                  'Das laute Nachsprechen im Traum',
                ],
                correct: 0,
                why: 'Ohne Aufmerksamkeit zerfallen Reize im sensorischen Register innerhalb von Bruchteilen einer Sekunde bis wenigen Sekunden.',
              },
            },
            {
              title: 'Baddeleys Arbeitsgedächtnis & die Magie des Chunkings',
              text: '**Alan Baddeley** zeigte, dass unser Kurzzeitspeicher kein passiver Kasten ist, sondern ein aktives System mit zwei Spezialkanälen unter Leitung der **Zentralen Exekutive**: die **Phonologische Schleife** (Sprache, innere Stimme, Zahlen) und der **Visuell-räumliche Notizblock** (Bilder, Skizzen, Wege), verbunden durch den **Episodischen Puffer**. Nach **Nelson Cowan (2001)** fasst dieser Speicher ohne Tricks nur etwa **4 ± 1 Einheiten** gleichzeitig! Der Ausweg heißt **Chunking**: Statt 12 einzelne Ziffern (`1-9-8-9-2-0-0-1-2-0-2-6`) zu halten, schnürst du 3 sinnvolle Jahreszahlen (`1989 · 2001 · 2026`).',
              analogy: 'Auf der Werkbank ist Platz für 4 Kisten — aber ob in jeder Kiste eine einzelne Schraube oder ein fertig vormontiertes Modul liegt, bestimmt dein Chunking!',
              takeaway: 'Schachgroßmeister haben keinen größeren Arbeitsspeicher — sie erkennen ganze Spielstellungen als wenige große Chunks.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum können wir ein klares Diagramm (Bild) plus kurze gesprochene Erklärung besser verarbeiten als gleichzeitig Text lesen und jemandem zuhören?',
                options: [
                  'Weil Diagramm (visuell-räumlicher Notizblock) und Sprache (phonologische Schleife) zwei getrennte Kanäle nutzen — Lesen + Zuhören blockieren dagegen beide den Sprachkanal!',
                  'Weil die Zentrale Exekutive Bilder grundsätzlich ignoriert',
                  'Weil der visuell-räumliche Notizblock unendlich groß ist',
                ],
                correct: 0,
                why: 'Genau! Dual Coding verteilt die Last auf zwei Teilsysteme, während paralleles Lesen und Zuhören in der phonologischen Schleife kollidieren.',
              },
            },
            {
              title: 'Cognitive Load Theory: Drei Arten kognitiver Belastung',
              text: '**John Sweller** zerlegte die Belastung unseres Arbeitsgedächtnisses beim Lernen in drei Anteile: **1. Intrinsische Last** (die echte Komplexität des Themas selbst), **2. Extrinsische Last** (unnötiger Ballast durch unklare Texte, überladene Folien oder Ablenkung) und **3. Germane Last** (die wertvolle, lernbezogene Denkarbeit zum Verknüpfen neuer Muster). Da die Gesamtkapazität fest begrenzt ist, gilt die goldene Design-Regel: **Extrinsische Last radikal senken**, intrinsische Last in kleine Häppchen zerlegen, damit Platz für echtes Verstehen (germane Last) bleibt!',
              contrast: {
                myth: '„Je bunter, musikalischer und detailreicher eine Präsentation ist, desto motivierender und besser lernen die Zuhörer.“',
                reality: 'Überflüssige Deko, Musik mit Gesang und Textwüsten erzeugen hohe **extrinsische Last** — sie verstopfen das Arbeitsgedächtnis und drücken die Lernleistung messbar (**Seductive-Details-Effekt**).',
                why: 'Witzige, aber themenfremde Anekdoten oder Deko-Grafiken bleiben im Kopf, während das Kernkonzept verdrängt wird.',
              },
              takeaway: 'Reduziere extrinsischen Ballast, zerlege komplexe Inhalte in klare Chunks und kombiniere knappe Sprache mit aussagekräftigen Grafiken.',
              check: {
                type: 'tf',
                statement: 'Wenn du bei einer Vorlesungsfolie den vorgelesenen Fließtext durch ein klares Schaubild und drei prägnante Stichworte ersetzt, senkst du die extrinsische kognitive Belastung.',
                answer: true,
                why: 'Ja! Du vermeidest den Redundanz- und Split-Attention-Effekt und nutzt beide Kanäle von Baddeleys Modell optimal.',
              },
            },
          ],
          figures: [
            {
              caption: 'Das Mehrspeichermodell nach Atkinson & Shiffrin (1968): Vom kurzen Sinnesreiz bis zur dauerhaften Speicherung.',
              diagram: {
                type: 'flow',
                title: 'Mehrspeichermodell des Gedächtnisses',
                steps: ['Sensorisches Register (< 3 s)', 'Aufmerksamkeit (Filter)', 'Arbeitsgedächtnis (4 ± 1 Chunks)', 'Elaboration & Konsolidierung', 'Langzeitgedächtnis'],
                highlight: 'Arbeitsgedächtnis (4 ± 1 Chunks)',
              },
            },
            {
              caption: 'Baddeleys Arbeitsgedächtnismodell: Die Zentrale Exekutive koordiniert spezialisierte Teilsysteme.',
              diagram: {
                type: 'hierarchy',
                title: 'Baddeleys Arbeitsgedächtnismodell',
                root: 'Zentrale Exekutive (Steuerung)',
                children: [
                  { label: 'Phonologische Schleife', children: ['Sprache & innere Stimme', 'Zahlen kurz wiederholen'] },
                  { label: 'Visuell-räumlicher Notizblock', children: ['Bilder & Diagramme', 'Räumliche Wege'] },
                  { label: 'Episodischer Puffer', children: ['Verknüpft Kanäle', 'Brücke zum Langzeitgedächtnis'] },
                ],
                highlight: 'Phonologische Schleife',
              },
            },
          ],
          example: {
            problem: 'Ein Dozent projiziert eine Folie mit 140 Wörtern Fließtext, zwei unbeschrifteten Tabellen und einem lustigen Cartoon — und liest gleichzeitig den gesamten Text laut vor. Warum steigen fast alle Studierenden innerlich aus?',
            steps: [
              'Kanal-Kollision erkennen (Redundanz-Effekt): Die Augen lesen Text (aktiviert die phonologische Schleife) UND die Ohren hören gleichzeitig den vorgelesenen Text → die phonologische Schleife kollidiert mit sich selbst.',
              'Extrinsische Last identifizieren: Der themenfremde Cartoon wirkt als „Seductive Detail“ und frisst knappe Aufmerksamkeit.',
              'Split-Attention vermeiden: Unbeschriftete Tabellen zwingen zum ständigen Hin- und Herspringen zwischen Text und Zahlen.',
              'Umbau nach Cognitive Load Theory: Fließtext streichen, eine einzige beschriftete Kerngrafik zeigen (visuell-räumlicher Notizblock) und die Erklärung frei dazu sprechen (phonologische Schleife).',
            ],
            answer: 'Gleichzeitiges Text-Lesen + Vorlesen überlastet die phonologische Schleife; Deko erhöht die extrinsische Last. Lösung: klares Bild + freie mündliche Erklärung (Dual Coding).',
            checkpoint: {
              afterStep: 0,
              question: 'Warum schadet es dem Verstehen, wenn ein Vortragender dichten Fließtext Wort für Wort von der Folie abliest?',
              options: [
                'Lesen und Zuhören beanspruchen beide gleichzeitig die phonologische Schleife (Redundanz-Effekt)',
                'Weil Menschen beim Lesen nichts hören können',
              ],
              correct: 0,
              explain: 'Da man schneller liest als der Sprecher redet, entsteht ständige Interferenz im selben verbalen Kanal.',
            },
            whatIf: {
              question: 'Was ändert sich, wenn Lernende bereits Expert:innen in dem Gebiet sind?',
              answer: 'Dann tritt der **Expertise-Reversal-Effekt** auf: Hilfestellungen, die Anfänger entlasten (z. B. kleinschrittige Anleitungen), werden für Profis unnötig redundant — weil Profis bereits riesige Chunks im Langzeitgedächtnis besitzen!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe den Weg einer neuen Information nach dem Mehrspeichermodell in die richtige Reihenfolge.',
              items: [
                'Licht- und Schallreize treffen kurzzeitig im sensorischen Register ein.',
                'Gerichtete Aufmerksamkeit wählt die relevanten Informationen aus.',
                'Im Arbeitsgedächtnis werden die Daten aktiv gechunkt und mit Vorwissen verknüpft.',
                'Durch tiefe Elaboration und Konsolidierung entsteht eine stabile Spur im Langzeitgedächtnis.',
              ],
              hints: ['Vom Rohreiz über Aufmerksamkeit und Werkbank bis ins Langzeitlager.'],
              explain: 'Erst Aufmerksamkeit öffnet das Tor zum Arbeitsgedächtnis; erst aktive Verarbeitung (Elaboration) verankert Wissen langfristig.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Welcher Komponente von Baddeleys Arbeitsgedächtnis entspricht jede Aufgabe am besten?',
              groups: ['Phonologische Schleife', 'Visuell-räumlicher Notizblock', 'Zentrale Exekutive'],
              items: [
                { text: 'Eine neue 6-stellige TAN-Nummer innerlich leise vor sich hin sprechen, bis sie eingetippt ist', group: 0 },
                { text: 'Im Kopf mental drehen, ob das neue Sofa durch das enge Treppenhaus passt', group: 1 },
                { text: 'Zwischen zwei Teilaufgaben wechseln und irrelevante Ablenkungen bewusst ausblenden', group: 2 },
                { text: 'Den Weg vom Bahnhof zum Hotel auf einer inneren Stadtkarte ablaufen', group: 1 },
                { text: 'Sich einen unbekannten Fremdsprachen-Klang kurz merken, um ihn nachzusprechen', group: 0 },
              ],
              hints: ['Sprache/Klang = Phonologische Schleife; mentale Bilder/Raum = Visuell-räumlicher Notizblock; Steuern/Filtern = Zentrale Exekutive.'],
              explain: 'Die getrennten Speicher erklären, warum sich räumliches Vorstellen und verbales Wiederholen kaum gegenseitig stören.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes Beispiel der passenden Belastungsart aus der Cognitive Load Theory zu.',
              groups: ['Intrinsische Last', 'Extrinsische Last', 'Germane Last'],
              items: [
                { text: 'Ein völlig neues mathematisches Konzept mit fünf ineinandergreifenden Variablen verstehen', group: 0 },
                { text: 'Eine Lerngrafik, bei der die Legende erst drei Seiten weiter hinten steht (Split-Attention)', group: 1 },
                { text: 'Ein neues Prinzip in eigenen Worten mit einem Alltagsbeispiel verknüpfen', group: 2 },
                { text: 'Laute Popmusik mit Gesang während des Lesens eines schwierigen Fachtexts', group: 1 },
              ],
              hints: ['Stoff-Schwierigkeit = intrinsisch; schlechtes Design/Störung = extrinsisch; produktive Schema-Bildung = german.'],
              explain: 'Gutes Lernen minimiert extrinsische Last, dosiert intrinsische Last und maximiert germane Denkarbeit.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den lernpsychologischen Denkfehler in dieser Lern-Empfehlung.',
              context: 'Ein Ratgeber erklärt, wie man sich 16-stellige Ziffernfolgen oder Fachbegriffe einprägt.',
              steps: [
                'Das Arbeitsgedächtnis hat ohne Hilfsmittel nur Platz für etwa 4 ± 1 Einheiten gleichzeitig.',
                'Deshalb hilft Chunking: Wer sinnvolle Blöcke bildet, bringt viel mehr Rohdaten in denselben 4 Slots unter.',
                'Wenn man beim Auswendiglernen gleichzeitig eine lustige Comedy-Serie im Hintergrund laufen lässt, wird das Gehirn doppelt trainiert und baut tiefere Langzeitspuren auf.',
                'Langfristige Speicherung gelingt am besten, wenn neue Inhalte mit bestehendem Wissen im Langzeitgedächtnis verknüpft werden.',
              ],
              errorIndex: 2,
              fixes: [
                'Sprache aus der Comedy-Serie konkurriert direkt mit der phonologischen Schleife und erzeugt massive extrinsische Belastung — die Speicherung wird deutlich schlechter!',
                'Das Arbeitsgedächtnis fasst problemlos 40 unverbundene Ziffern gleichzeitig.',
                'Chunking funktioniert nur bei Musik, nicht bei Zahlen.',
              ],
              correctFix: 0,
              hints: ['Welchen Kanal im Baddeley-Modell blockiert gesprochener Text aus dem Fernseher?'],
              explain: 'Hintergrund-Sprache stört die phonologische Schleife massiv (Irrelevant Speech Effect).',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Du gestaltest einen 20-Minuten-Crashkurs für Einsteiger in ein komplexes Fachthema. Halte das Arbeitsgedächtnis im grünen Bereich!',
              start: 's1',
              meters: [
                { id: 'verstehen', label: 'Verständnis', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'load', label: 'Freie Kapazität', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Dein Thema umfasst 12 neue Fachbegriffe. Wie präsentierst du sie auf der Einstiegsfolie?',
                  choices: [
                    {
                      text: 'In 3 logische Ober-Gruppen à 4 Begriffe gliedern (Chunking) und erst eine Gruppe mit klarer Skizze einführen.',
                      next: 's2_chunk',
                      score: 2,
                      feedback: 'Perfekt! Du respektierst die 4-Chunk-Grenze und zerlegst die intrinsische Last klug.',
                      effects: { verstehen: 30, load: 25 },
                    },
                    {
                      text: 'Alle 12 Definitionen gleichzeitig als kompakten Fließtext zeigen, damit die Gruppe sofort das große Ganze sieht.',
                      next: 's2_overload',
                      score: 0,
                      feedback: 'Kognitiver Überlauf! Nach Begriff 5 schalten die meisten Köpfe ab.',
                      effects: { verstehen: -15, load: -30 },
                    },
                  ],
                },
                {
                  id: 's2_chunk',
                  text: 'Die erste Gruppe sitzt! Jetzt willst du ein Prozess-Diagramm erklären. Wie kombinierst du Folie und Sprache?',
                  choices: [
                    {
                      text: 'Beschriftungen direkt an die Pfeile des Diagramms setzen (kein Hin-und-Her-Suchen) und den Ablauf frei dazu erzählen (Dual Coding).',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Lehrbuchreif! Du vermeidest Split-Attention und nutzt Bild- und Sprachkanal parallel.',
                      effects: { verstehen: 25, load: 20 },
                    },
                    {
                      text: 'Neben dem Diagramm denselben Erklärungstext vollständig abdrucken und ihn Wort für Wort vorlesen.',
                      next: 'end_mid',
                      score: 1,
                      feedback: 'Das Diagramm war gut, aber der doppelte Text blockiert durch den Redundanz-Effekt die phonologische Schleife.',
                      effects: { verstehen: -5, load: -15 },
                    },
                  ],
                },
                {
                  id: 's2_overload',
                  text: 'Du merkst an den ratlosen Gesichtern, dass die Folie zu voll war. Wie rettest du den zweiten Teil des Crashkurses?',
                  choices: [
                    {
                      text: 'Textwüste ausblenden, die 3 Kern-Chunks an der Tafel skizzieren und die Gruppe ein eigenes Beispiel bilden lassen (germane Last).',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Super gerettet! Du senkst die extrinsische Last sofort und regst produktives Verknüpfen an.',
                      effects: { verstehen: 25, load: 20 },
                    },
                    {
                      text: 'Schneller sprechen und noch lustige GIFs einblenden, um die Stimmung zu lockern.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Seductive Details + höheres Tempo treiben die extrinsische Belastung ans Limit.',
                      effects: { verstehen: -20, load: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Lern-Architekt:in auf Profi-Niveau! Mit Chunking, Dual Coding und null extrinsischem Ballast blieb das Arbeitsgedächtnis frei für tiefes Verstehen.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gute Runde! Du siehst deutlich, wie stark kleine Design-Entscheidungen über Überlastung oder Aha-Erlebnis entscheiden.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Arbeitsgedächtnis überlastet! Merke: Weniger Ballast, klare Chunks und Bild + freie Sprache schlagen jede Textwüste.',
                  choices: [],
                },
              ],
              hints: ['Respektiere die 4-Chunk-Grenze, vermeide doppelten Fließtext (Redundanz) und fördere aktives Verknüpfen.'],
            },
          ],
        }),
      },
      {
        id: 'spcg-l5',
        title: 'Vergessen, Konsolidierung & Schlaf (Ebbinghaus, Active Recall, Spacing & Interleaving)',
        goal: 'Die Ebbinghaus-Vergessenskurve gezielt abflachen, Active Recall statt Wiederlesen nutzen und die Rolle von Schlaf für die Gedächtniskonsolidierung verstehen.',
        set: makeSet('spcg-l5-set', now, {
          kind: 'general',
          topic: 'Ebbinghaus-Kurve, Active Recall, Spacing, Interleaving & Schlaf',
          intro: 'Die beliebtesten Lernmethoden — mehrfaches Durchlesen und buntes Markieren — gehören laut Forschung zu den ineffektivsten! Entdecke, was dein Gedächtnis wirklich langfristig formt.',
          style: 'discovery',
          format: 'deepdive',
          mission: {
            title: 'Die Vergessenskurve knacken',
            role: 'Gedächtnis-Strateg:in',
            setting: 'Du stellst populäre Lernmythen gegen harte Daten aus über 100 Jahren Gedächtnisforschung auf die Probe.',
            goal: 'Ersetze die Vertrautheits-Illusion durch Active Recall, Spacing, Interleaving und strategischen Schlaf.',
          },
          hook: {
            title: 'Was schätzt du — wie schnell vergessen wir?',
            text: 'Der Pionier **Hermann Ebbinghaus (1885)** lernte im Selbstversuch Hunderte sinnlose Silben (wie *DAX*, *BOK*, *WUP*) fehlerfrei auswendig und testete sich danach ohne weitere Wiederholung. Wie viel Prozent davon waren bereits nach **24 Stunden** wieder verschwunden?',
            analogy: 'Neues Wissen ohne Abruf ist wie ein Trampelpfad im hohen Gras — schon nach einem Tag wächst er rasant wieder zu.',
            check: {
              type: 'choice',
              q: 'Etwa wie viel Prozent der sinnlosen Silben hatte Ebbinghaus ohne Wiederholung nach 24 Stunden vergessen?',
              options: ['Nur rund 10 %', 'Rund 65–70 % — zwei Drittel waren nach einem einzigen Tag weg!', 'Exakt 100 %'],
              correct: 1,
              why: 'Nach nur 24 Stunden lag die Behaltensleistung bei knapp **33 %** (rund 67 % vergessen)! Genau diesen extrem steilen Anfangsabfall zeigt die Ebbinghaus-Vergessenskurve.',
            },
          },
          glossary: [
            { term: 'Vergessenskurve', def: 'Von Hermann Ebbinghaus (1885) entdeckter exponentieller Abfall der Erinnerung ohne Wiederholung — am steilsten direkt nach dem Lernen.', example: 'Vokabeln, die am ersten Abend nicht wiederholt werden, sind am Folgetag größtenteils weg.' },
            { term: 'Active Recall', def: 'Aktives Abrufen von Wissen aus dem Gedächtnis ohne Vorlage (Testing-Effekt) — stärkt die Abrufpfade viel mehr als erneutes Lesen.', example: 'Buch zuklappen und die 3 Hauptargumente frei auf ein leeres Blatt schreiben.' },
            { term: 'Spacing Effect', def: 'Verteiltes Lernen über mehrere Tage schlägt dieselbe Lernzeit am Stück (Bulimielernen) für das Langzeitgedächtnis deutlich.', example: '4 × 25 Minuten über eine Woche statt 1 × 100 Minuten am Vorabend.' },
            { term: 'Interleaving', def: 'Verschachteltes Üben verwandter Aufgabentypen im Wechsel (A-B-C-B-A) statt stures Block-Üben (AAA-BBB-CCC).', example: 'Im Mathe-Training Gleichungen, Prozente und Geometrie gemischt lösen, um die Methodenwahl mitzutrainieren.' },
          ],
          bites: [
            {
              title: 'Hermann Ebbinghaus & die Macht des Spacings',
              text: 'Ebbinghaus entdeckte zwei Dinge zugleich: Erstens fällt unsere Erinnerung direkt nach dem Lernen **rasant** ab (Vergessenskurve). Zweitens flacht jede gezielte Wiederholung — idealerweise **kurz bevor** man es vergisst — die Kurve dramatisch ab (**Spacing Effect**). Verteilte Wiederholungen (z. B. nach 1 Tag, 3 Tagen, 7 Tagen, 21 Tagen) erzeugen in derselben Gesamt-Lernzeit ein vielfach stabileres Langzeitgedächtnis als stundenlanges Pauken am Stück (*Massed Practice*).',
              analogy: 'Wenn du eine Wand streichst, brauchst du 3 dünne Schichten mit Trockenzeit dazwischen — nicht 3 Liter Farbe in einer Minute auf denselben Fleck!',
              takeaway: 'Ein bisschen Vergessen zwischen den Einheiten ist kein Fehler — es macht den nächsten Abruf anstrengender und dadurch wirksamer (*Desirable Difficulty*)!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum wirkt verteiltes Lernen (Spacing) nachweislich besser als „Bulimielernen“ am Abend vor der Prüfung?',
                options: [
                  'Weil das Gehirn dazwischen ein wenig vergisst, den Stoff aktiv rekonstruieren muss und dazwischen Schlafkonsolidierung stattfindet',
                  'Weil man beim Spacing doppelt so viele Stunden lernt',
                  'Weil das Kurzzeitgedächtnis nur dienstags funktioniert',
                ],
                correct: 0,
                why: 'Genau! Die „wünschenswerte Erschwernis“ (Robert Bjork: *Desirable Difficulty*) plus Schlaf dazwischen verankert die Gedächtnisspur tief.',
              },
            },
            {
              title: 'Active Recall & Interleaving statt Vertrautheits-Illusion',
              text: 'In der berühmten Studie von **Roediger & Karpicke (2006)** las Gruppe A einen Sachtext viermal; Gruppe B las ihn einmal und rief ihn dreimal frei aus dem Kopf ab (**Active Recall / Testing-Effekt**). Nach 5 Minuten fühlte sich Gruppe A viel sicherer — doch nach **1 Woche** erinnerte sich die Abruf-Gruppe deutlich besser! Warum täuscht Wiederlesen? Wegen der **Vertrautheits-Illusion** (*Illusion of Competence*): Wiedererkennen im Text fühlt sich an wie Können, ist aber kein freier Abruf! Genauso wirkt **Interleaving** (gemischtes Üben): Es fühlt sich holpriger an als Block-Üben, trainiert aber die entscheidende Frage: *Welche Methode passt hier überhaupt?*',
              contrast: {
                myth: '„Wenn sich das Lernen leicht und flüssig anfühlt (z. B. beim 3. Durchlesen oder beim Block-Üben), lerne ich besonders effektiv.“',
                reality: 'Hohe Leichtigkeit beim Lernen signalisiert oft nur oberflächliche Vertrautheit. Produktive Anstrengung beim Abrufen (**Active Recall**) und Mischen (**Interleaving**) erzeugt echtes Langzeitkönnen.',
                why: 'Die Prüfung testet keinen Wiedererkennungs-Reflex, sondern freien Abruf und Methodenwahl.',
              },
              takeaway: 'Klapp das Skript zu! 10 Minuten aktives Abrufen schlagen 40 Minuten passives Textmarkern.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Interleaving (gemischtes Üben verschiedener Aufgabentypen) fühlt sich während des Übens oft anstrengender an als Block-Üben, führt aber in Prüfungen meist zu besserem Transfer.',
                answer: true,
                why: 'Richtig! Beim Mischen musst du bei jeder Aufgabe erst erkennen, welche Strategie überhaupt gilt — genau wie im echten Leben und in Klausuren.',
              },
            },
            {
              title: 'Konsolidierung im Schlaf: Warum Nachtschichten Wissen löschen',
              text: 'Lernen endet nicht, wenn du das Buch zuklappst! Neue Fakten liegen zunächst fragil im **Hippocampus** (wie eine Zwischenspeicherung). Erst im **Schlaf** — besonders im Tiefschlaf (*Slow-Wave Sleep*) — spielt das Gehirn die gelernten neuronalen Muster im Zeitraffer erneut ab (**Replay**) und überträgt sie in dauerhafte Netzwerke im **Neokortex** (**Systemkonsolidierung**). Der **REM-Schlaf** verknüpft das Neue zusätzlich kreativ mit älterem Wissen. Wer die Nacht vor der Prüfung durchmacht, streicht exakt diese Speicher-Phase — und senkt am nächsten Tag obendrein die Aufnahmefähigkeit des Hippocampus um rund 40 %!',
              pitfall: '„Ich lerne bis 4 Uhr morgens durch, schlafe 2 Stunden und trinke viel Kaffee“ — Koffein überdeckt zwar kurz die Müdigkeit, ersetzt aber niemals die Gedächtnis-Konsolidierung im Tiefschlaf.',
              takeaway: 'Schlaf ist keine Lernpause — Schlaf ist der wichtigste Speichervorgang deines Gehirns.',
              check: {
                type: 'gap',
                prompt: 'Wie nennt die Gedächtnisforschung den Prozess, bei dem fragile Erinnerungen (v. a. im Schlaf) vom Hippocampus in dauerhafte Netzwerke des Neokortex übertragen werden?',
                answer: ['Konsolidierung', 'Systemkonsolidierung', 'Gedächtniskonsolidierung'],
                options: ['Konsolidierung', 'Inhibition', 'Attribut-Substitution', 'Framing'],
                why: 'Während der Konsolidierung im Schlaf werden frische Gedächtnisspuren stabilisiert und langfristig ins bestehende Wissensnetz eingebaut.',
              },
            },
          ],
          figures: [
            {
              caption: 'Ohne Wiederholung stürzt die Ebbinghaus-Kurve steil ab; verteiltes Abrufen (Spacing) stabilisiert das Wissen.',
              diagram: {
                type: 'axes',
                title: 'Ebbinghaus-Vergessenskurve vs. Spacing',
                x: 'Zeit (Tage)',
                y: 'Behaltenes Wissen (%)',
                shape: 'fallend',
                label: 'Ohne Wiederholung',
                second: { shape: 'linear', label: 'Mit Spacing & Recall' },
                marks: [
                  { at: 0.15, label: 'Tag 1: steiler Abfall' },
                  { at: 0.5, label: 'Tag 3–7: Abruf-Boost' },
                  { at: 0.85, label: 'Langzeit-Stabilität' },
                ],
              },
            },
            {
              caption: 'Typisches Ergebnis aus Testing-Effekt-Studien (Roediger & Karpicke, 2006) eine Woche nach dem Lernen.',
              diagram: {
                type: 'bars',
                title: 'Erinnerte Inhalte nach 1 Woche',
                unit: '%',
                bars: [
                  { label: '4× Passiv wiederlesen', value: 40 },
                  { label: 'Bunt markieren + lesen', value: 42 },
                  { label: '1× Lesen + 3× Active Recall', value: 61 },
                  { label: 'Active Recall + Spacing', value: 78 },
                ],
              },
            },
          ],
          example: {
            problem: 'Nora hat 10 Tage Zeit für eine umfangreiche Psychologie-Klausur (4 Themenblöcke A, B, C, D). Bisher las sie das Skript an den letzten zwei Tagen viermal mit Textmarker durch. Entwirf ihren evidenzbasierten Gegenplan.',
            steps: [
              'Passives Markieren streichen: Statt 4× lesen schreibt Nora pro Thema nach 1× aufmerksamen Lesen 6–8 eigene Testfragen (oder nutzt die Feynman-Technik: laut aus dem Kopf erklären).',
              'Spacing einplanen: Block A & B an Tag 1–2 lernen, Tag 3 aktiver Abruf + Block C & D neu, Tag 5 & 8 gemischter Abruf aller Blöcke.',
              'Interleaving anwenden: Ab Tag 5 mischt sie Fragen aus A, B, C und D zufällig durcheinander, statt alle Fragen eines Kapitels am Stück zu beantworten.',
              'Schlaf priorisieren: Jeden Abend mindestens 7–8 Stunden Schlaf — besonders nach den schwierigen Abruf-Tagen und in der Nacht vor der Klausur.',
            ],
            answer: 'Kürzere, über 10 Tage verteilte Active-Recall-Blöcke mit gemischten Fragen (Interleaving) und vollem Schlaf schlagen die 2-Tage-Textmarker-Nachtschicht um Längen.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum fühlt sich Noras gemischtes Training ab Tag 5 zuerst schwerer an als das frühere Kapitel-für-Kapitel-Lesen?',
              options: [
                'Weil Active Recall und Interleaving „wünschenswerte Erschwernisse“ erzeugen — echtes Suchen im Gedächtnis strengt an, formt aber stabile Abrufpfade',
                'Weil ihr Gehirn nach 5 Tagen kein neues Wissen mehr aufnehmen kann',
              ],
              correct: 0,
              explain: 'Anstrengung beim Abruf ist ein direktes Zeichen dafür, dass das Gehirn gerade stabile Abrufspuren baut.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Trenne evidenzbasierte Hochleistungs-Lernstrategien von typischen Vertrautheits-Fallen.',
              groups: ['Hochwirksam (Evidenzbasiert)', 'Geringe Wirkung (Vertrautheits-Illusion)'],
              items: [
                { text: 'Nach dem Lesen das Buch zuklappen und die Kernideen auf ein leeres Blatt skizzieren', group: 0 },
                { text: 'Dasselbe Kapitel viermal hintereinander mit drei verschiedenen Textmarker-Farben durchlesen', group: 1 },
                { text: 'Übungsaufgaben aus vier verschiedenen Kapiteln gemischt durcheinander lösen (Interleaving)', group: 0 },
                { text: 'Den gesamten Stoff eines Monats erst in einer 9-Stunden-Nachtschicht vor der Klausur pauken', group: 1 },
                { text: 'Stoff nach 1 Tag, 3 Tagen und 7 Tagen jeweils kurz aktiv abfragen (Spacing)', group: 0 },
              ],
              hints: ['Frage dich immer: Muss mein Gehirn aktiv aus dem Gedächtnis abrufen oder nur passiv wiedererkennen?'],
              explain: 'Active Recall, Spacing und Interleaving zwingen das Gehirn zur aktiven Rekonstruktion — passives Lesen erzeugt nur das trügerische Gefühl von Können.',
            },
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe den optimalen Zyklus vom ersten Verstehen bis zum stabilen Langzeitwissen in die richtige Reihenfolge.',
              items: [
                'Neues Konzept konzentriert in kleinen Chunks erarbeiten (ohne Extrinsik-Ballast).',
                'Direkt danach ohne Vorlage die Kernpunkte aktiv aus dem Kopf abrufen (Active Recall).',
                'Eine volle Nacht schlafen, damit der Hippocampus die Spuren in den Neokortex konsolidiert.',
                'Nach 2–3 Tagen und erneut nach einer Woche gemischt mit anderen Themen (Spacing + Interleaving) abrufen.',
              ],
              hints: ['Verstehen → erster Abruf → Schlafkonsolidierung → verteilte, gemischte Abrufe.'],
              explain: 'Dieser 4-Schritt-Zyklus kombiniert Cognitive Load, Active Recall, Schlafkonsolidierung, Spacing und Interleaving.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den fatalen Lern-Trugschluss in Tims Prüfungsvorbereitung.',
              context: 'Tim lernt für eine schwierige Biologie-Klausur.',
              steps: [
                'Tim liest seine Mitschriften am Sonntag dreimal sorgfältig durch und unterstreicht alle Fachbegriffe neon-gelb.',
                'Beim dritten Durchgang kennt er jeden Satz schon beim Anblick und nickt zufrieden: „Ich erkenne alles sofort wieder — das sitzt zu 100 %!“',
                'Am Montag in der Klausur soll er den Prozess auf einem leeren Blatt frei zeichnen und bleibt plötzlich stecken.',
                'Ohne Abruftraining hatte er nur Wiedererkennen trainiert, nicht freien Abruf.',
              ],
              errorIndex: 1,
              fixes: [
                'Vertrautheits-Illusion (Fluency Illusion): Wiedererkennen beim Lesen ist extrem leicht, beweist aber nicht, dass das Wissen ohne Vorlage aktiv abgerufen werden kann!',
                'Neon-gelbe Textmarker werden vom Auge schlechter gespeichert als grüne.',
                'Man darf Mitschriften grundsätzlich nur einmal im Leben lesen.',
              ],
              correctFix: 0,
              hints: ['Was ist der Unterschied zwischen „Wiedererkennen auf dem Papier“ und „freiem Abruf aus dem Kopf“?'],
              explain: 'Die Illusion of Competence ist die Hauptursache für den Schock „Aber gestern beim Lesen konnte ich doch noch alles!“',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Vergessen, Schlaf und Lernen sind durch die Kognitionspsychologie belegt?',
              options: [
                'Die Ebbinghaus-Vergessenskurve fällt unmittelbar nach dem Lernen am steilsten ab.',
                'Im Tiefschlaf unterstützt das Gehirn die Übertragung frischer Gedächtnisspuren vom Hippocampus in den Neokortex.',
                'Desirable Difficulties (wünschenswerte Erschwernisse wie Active Recall und Interleaving) senken oft das sofortige Wohlgefühl, steigern aber das Langzeitbehalten.',
                'Eine durchwachte Lernnacht direkt vor einer Klausur ist ideal, weil der Stoff dann am frischesten im Langzeitgedächtnis konsolidiert ist.',
              ],
              correct: [0, 1, 2],
              hints: ['Überlege: Fördert oder sabotiert Schlafentzug die Konsolidierung?'],
              explain: 'Schlafentzug verhindert die Konsolidierung und schwächt zusätzlich Aufmerksamkeit und System 2 am Prüfungstag.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Noch 7 Tage bis zu deiner wichtigsten Fachprüfung! Steuere Lernmethode, Zeitverteilung und Schlaf optimal.',
              start: 's1',
              meters: [
                { id: 'langzeit', label: 'Langzeit-Abruf', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'frische', label: 'Mentale Frische', init: 65, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Tag 1 von 7: Du hast 2 Stunden Zeit für drei neue Kapitel. Wie startest du?',
                  choices: [
                    {
                      text: 'Kapitel knapp durcharbeiten, dann 60 % der Zeit das Skript zuklappen und eigene Fragen laut beantworten (Active Recall).',
                      next: 's2_recall',
                      score: 2,
                      feedback: 'Stark! Du baust sofort echte Abrufspuren statt einer bloßen Vertrautheits-Illusion.',
                      effects: { langzeit: 30, frische: 5 },
                    },
                    {
                      text: 'Alle drei Kapitel zweimal gemütlich durchlesen und die schönsten Sätze sauber abschreiben.',
                      next: 's2_passive',
                      score: 0,
                      feedback: 'Es fühlt sich angenehm fleißig an, aber ohne aktiven Abruf stürzt die Ebbinghaus-Kurve bis morgen ab.',
                      effects: { langzeit: 5, frische: -5 },
                    },
                  ],
                },
                {
                  id: 's2_recall',
                  text: 'Tag 6, 22:30 Uhr — morgen früh ist die Prüfung. Du hast bereits verteilt und gemischt (Interleaving) geübt, aber ein Neben-Thema ist noch etwas wackelig.',
                  choices: [
                    {
                      text: 'Noch 15 Minuten gezielt 5 Abruf-Fragen zu dem Thema lösen, dann konsequent 8 Stunden schlafen für die Konsolidierung.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Goldstandard! Kurzer letzter Abruf direkt vor dem Schlaf + volle Tiefschlaf-Konsolidierung!',
                      effects: { langzeit: 30, frische: 25 },
                    },
                    {
                      text: 'Bis 3:30 Uhr morgens mit Energy-Drinks alle alten Skripte nochmal komplett durchlesen.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Schade! Der Schlafmangel sabotiert genau die Konsolidierung und schaltet morgen früh System 2 halb ab.',
                      effects: { langzeit: -10, frische: -40 },
                    },
                  ],
                },
                {
                  id: 's2_passive',
                  text: 'Tag 4: Du testest dich kurz und merkst erschrocken, dass du vieles schon wieder vergessen hast. Wie steuerst du um?',
                  choices: [
                    {
                      text: 'Sofort auf gemischte Abruf-Karten (Active Recall + Interleaving) umsteigen und bis Tag 7 jeden Tag 45 Minuten verteilt trainieren.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Perfekte Kurskorrektur! Drei Tage konsequentes Spacing + Active Recall retten den Großteil des Stoffs.',
                      effects: { langzeit: 35, frische: 10 },
                    },
                    {
                      text: 'Noch öfter passiv durchlesen und am Abend vor der Prüfung eine Nachtschicht einlegen.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Vertrautheits-Illusion plus Schlafmangel — am Prüfungsmorgen bleibt das Blatt leer.',
                      effects: { langzeit: -10, frische: -35 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Prüfung mit Bravour bestanden! Du hast die Ebbinghaus-Kurve mit Active Recall, Spacing, Interleaving und Schlafkonsolidierung ausgehebelt.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Solide bestanden! Du hast direkt erlebt, wie stark aktiver Abruf und erholsamer Schlaf den Unterschied machen.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Wackelig: Passives Wiederlesen und Schlafentzug waren eine klassische Falle. Beim nächsten Mal direkt ab Tag 1 auf Active Recall & Spacing setzen!',
                  choices: [],
                },
              ],
              hints: ['Aktives Abrufen (Buch zu!) schlägt Wiederlesen, und 8 Stunden Schlaf vor der Prüfung schlagen jede Nachtschicht.'],
            },
          ],
        }),
      },
      {
        id: 'spcg-l6',
        title: 'Falsche Erinnerungen & Gedächtnistäuschungen (Loftus, Suggestivfragen & Rückschaufehler)',
        goal: 'Erinnerung als formbare Rekonstruktion verstehen, Elizabeth Loftus’ Fehlinformationseffekt erkennen und Suggestivfragen sowie Rückschaufehler entlarven.',
        set: makeSet('spcg-l6-set', now, {
          kind: 'general',
          topic: 'Falsche Erinnerungen, Elizabeth Loftus & Rückschaufehler',
          intro: '„Ich schwöre, ich erinnere mich noch genau daran!“ — Doch unsere sichersten Erinnerungen können völlig erfunden sein. Steige als Gedächtnis-Forensiker:in in die Fallakte ein!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Akte Gedächtnis-Spur',
            role: 'Forensische Kognitionspsycholog:in',
            setting: 'Du prüfst Zeugenaussagen nach einem Verkehrsunfall und deckst auf, wie winzige Worte im Verhör echte Erinnerungen umschreiben.',
            goal: 'Entlarve Suggestivfragen, Quellenverwechslungen und Rückschaufehler — und führe ein sauberes Kognitives Interview.',
          },
          glossary: [
            { term: 'Rekonstruktives Gedächtnis', def: 'Erinnerungen werden beim Abruf nicht unverändert abgespielt, sondern aus Fragmenten, Schemata und aktuellem Wissen neu zusammengesetzt.', example: 'Ein fehlendes Detail aus einem früheren Urlaub unbewusst aus Fotos ergänzen.' },
            { term: 'Fehlinformationseffekt', def: 'Nachträgliche falsche oder suggestive Informationen verändern die ursprüngliche Erinnerung an ein Ereignis (Elizabeth Loftus).', example: 'Nach dem Verb „ineinandergekracht“ erinnern sich Zeugen an Glasscherben, die es nie gab.' },
            { term: 'Quellenverwechslung', def: 'Source Monitoring Error: Man erinnert sich an einen Inhalt, verwechselt aber, woher er stammt (selbst erlebt vs. erzählt bekommen vs. geträumt).', example: 'Eine Anekdote aus dem Film für ein eigenes Kindheitserlebnis halten.' },
            { term: 'Rückschaufehler', def: 'Hindsight Bias: Sobald das Ergebnis bekannt ist, überschätzen wir massiv, wie vorhersehbar es angeblich war („Das war doch klar!“).', example: 'Nach einem Börsencrash fest glauben, man habe ihn schon Monate vorher genau kommen sehen.' },
          ],
          bites: [
            {
              title: 'Kein Videoarchiv: Gedächtnis ist lebendige Rekonstruktion',
              text: 'Schon **Frederic Bartlett (1932)** bewies mit dem Indianermärchen *The War of the Ghosts*: Wenn Menschen eine Geschichte mehrfach nacherzählen, glätten und verändern sie fremde Details automatisch passend zu ihren eigenen kulturellen **Schemata**. Jedes Mal, wenn wir eine Erinnerung abrufen, wird sie kurzzeitig wieder formbar (**Rekonsolidierung**) und mit neuen Eindrücken überschrieben. Ein häufiges Resultat ist die **Quellenverwechslung** (*Source Monitoring Error*): Ein Detail aus einem Zeitungsbericht oder Gespräch wandert unbemerkt in die „eigene“ Erinnerung.',
              contrast: {
                myth: '„Wenn eine Erinnerung extrem lebendig und emotional ist und ich zu 100 % sicher bin, dann ist sie garantiert wahr.“',
                reality: 'Die Forschung zu **Blitzlicht-Erinnerungen** (*Flashbulb Memories*, z. B. Neisser & Harsch 1992) zeigt: Subjektive Sicherheit bleibt über Jahre bei 90–100 %, während die faktische Genauigkeit dramatisch sinkt!',
                why: 'Überzeugung ist ein Gefühl von System 1 — kein verlässlicher Echtheits-Stempel der Erinnerung.',
              },
              takeaway: 'Hohe gefühlte Sicherheit beweist nicht, dass eine Erinnerung faktisch stimmt — jeder Abruf kann sie leicht umschreiben.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was passiert bei einer Quellenverwechslung (Source Monitoring Error)?',
                options: [
                  'Man vergisst alle Vokabeln einer Fremdsprache',
                  'Man erinnert sich an eine Information, schreibt sie aber fälschlich der falschen Quelle zu (z. B. selbst erlebt statt nur gehört)',
                  'Man verwechselt das Kurzzeitgedächtnis mit dem Schlaf',
                ],
                correct: 1,
                why: 'Genau! Der Inhalt ist da, aber das „Etikett“ der Herkunft geht verloren oder wird falsch neu verknüpft.',
              },
            },
            {
              title: 'Elizabeth Loftus & der Fehlinformationseffekt',
              text: '1974 zeigten **Elizabeth Loftus & John Palmer** Versuchspersonen denselben Film eines Autounfalls. Danach fragten sie: „Wie schnell fuhren die Autos, als sie …?“ — bei Gruppe A hieß das Verb **„sich berührten“** (*contacted*), bei Gruppe B **„ineinanderkrachten“** (*smashed*). Gruppe B schätzte die Geschwindigkeit deutlich höher ein! Eine Woche später kam der Knaller: Auf die Frage „Haben Sie zerbrochenes Glas gesehen?“ sagten in der *Smashed*-Gruppe **mehr als doppelt so viele „Ja“** — obwohl im Film **kein einziges Stück Glas** zerbrochen war! Später pflanzte Loftus sogar rund 25 % der Teilnehmenden im **„Lost in the Mall“-Experiment** eine komplette falsche Kindheitserinnerung ein.',
              analogy: 'Eine Erinnerung ist weniger wie eine beschriftete Steintafel und mehr wie ein Wikipedia-Artikel: Du kannst ihn bearbeiten — aber andere Leute (und Suggestivfragen) können ihn auch umschreiben!',
              takeaway: 'Schon ein einziges geladenes Verb in einer Suggestivfrage kann falsche Details dauerhaft in echte Erinnerungen einpflanzen.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im Auto-Unfall-Experiment von Loftus & Palmer (1974) veränderte allein das Verb in der Frage („berührten“ vs. „ineinanderkrachten“) nicht nur die Geschwindigkeitsschätzung, sondern erzeugte eine Woche später auch falsche Erinnerungen an zerbrochenes Glas.',
                answer: true,
                why: 'Genau das ist der berühmte Fehlinformationseffekt (Misinformation Effect)!',
              },
            },
            {
              title: 'Rückschaufehler (Hindsight Bias): „Ich wusste es doch schon immer!“',
              text: 'Kaum steht ein Wahlergebnis, ein Fußball-Endstand oder ein Projekt-Scheitern fest, passiert etwas Faszinierendes: Unser Gehirn aktualisiert die Erinnerung an unsere **frühere** Einschätzung heimlich Richtung Ergebnis! Dieser **Rückschaufehler** (*I-knew-it-all-along-Effekt*, Baruch Fischhoff 1975) hat zwei gefährliche Folgen: Erstens machen wir uns und anderen im Nachhinein unfaire Vorwürfe („Das hätte man doch sehen müssen!“). Zweitens lernen wir weniger aus Fehlern, weil wir unsere eigene Vorhersagefähigkeit überschätzen. Gegenmittel: **Entscheidungstagebuch** — Prognosen schriftlich festhalten, **bevor** das Ergebnis feststeht!',
              pitfall: 'In Unternehmen und vor Gericht verwechseln Menschen oft rückblickende Plausibilität mit damaliger Vorhersehbarkeit — das bestraft kluge Entscheidungen, die einfach Pech hatten.',
              takeaway: 'Die Welt wirkt im Rückspiegel immer viel offensichtlicher als durch die Windschutzscheibe — schreib deine Prognosen vorab auf!',
              check: {
                type: 'choice',
                q: 'Welches einfache Werkzeug schützt im Alltag am wirksamsten vor dem Rückschaufehler (Hindsight Bias)?',
                options: [
                  'Sich nach dem Ergebnis besonders stark anstrengen, die alte Meinung genau zu erinnern',
                  'Die eigene Einschätzung und Gründe schriftlich notieren, bevor das Ergebnis bekannt ist (Entscheidungstagebuch)',
                  'Niemals Prognosen abgeben',
                ],
                correct: 1,
                why: 'Eine vorab notierte Prognose kann vom Gehirn nicht heimlich umgeschrieben werden — sie liefert den unverfälschten Realitätscheck!',
              },
            },
          ],
          figures: [
            {
              caption: 'Jeder Abruf macht eine Erinnerung wieder veränderbar — Schemata und neue Fragen können sie unbemerkt umschreiben.',
              diagram: {
                type: 'cycle',
                title: 'Rekonstruktiver Erinnerungs-Kreislauf',
                steps: ['Erlebnis (Fragmente)', 'Abruf durch Frage', 'Ergänzung via Schemata / Fremdinfo', 'Neu abspeichern (Rekonsolidierung)'],
                highlight: 'Ergänzung via Schemata / Fremdinfo',
              },
            },
            {
              caption: 'Klassisches Muster aus Loftus & Palmer (1974): Das gewählte Verb verändert die geschätzte Unfallgeschwindigkeit (km/h-Äquivalent).',
              diagram: {
                type: 'bars',
                title: 'Loftus & Palmer (1974): Geschätzte Geschwindigkeit',
                unit: 'km/h',
                bars: [
                  { label: '„berührten“ (contacted)', value: 51 },
                  { label: '„stießen“ (hit)', value: 55 },
                  { label: '„prallten“ (collided)', value: 63 },
                  { label: '„krachten“ (smashed)', value: 66 },
                ],
              },
            },
          ],
          example: {
            problem: 'Nach einem Ladendiebstahl fragt ein Sicherheitsmitarbeiter eine Zeugin: „Hatte der aggressive Typ in der schwarzen Lederjacke ein Tattoo am Hals, als er rausrannte?“ Analysiere die Kontamination und formuliere die Frage nach dem Kognitiven Interview um.',
            steps: [
              'Versteckte Unterstellungen markieren: „aggressiv“, „schwarze Lederjacke“ und „Tattoo am Hals“ stecken bereits fertige Bilder in den Kopf der Zeugin (Fehlinformationseffekt).',
              'Risiko der Quellenverwechslung: Bei der späteren Polizeibefragung erinnert sich die Zeugin womöglich lebhaft an eine „schwarze Lederjacke“ — obwohl der Täter einen dunkelblauen Hoodie trug.',
              'Saubere Umformulierung (Kognitives Interview): Offene, neutrale Einladung zum freien Bericht: „Bitte schildern Sie in Ihren eigenen Worten alles, was Sie gesehen haben — auch kleine Details, ohne zu raten.“',
            ],
            answer: 'Geschlossene Suggestivfragen kontaminieren Spuren unwiderruflich. Neutrale, offene Fragen („Was haben Sie beobachtet?“) schützen das Originalgedächtnis.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum reicht es nicht, am Ende der Suggestivfrage kurz hinzuzufügen „… oder irre ich mich?“?',
              options: [
                'Weil das genannte Bild („schwarze Lederjacke“) bereits aktiviert wurde und sich per Quellenverwechslung trotzdem in die Erinnerung einbauen kann',
                'Weil Zeugen den zweiten Teil eines Satzes nie hören',
              ],
              correct: 0,
              explain: 'Einmal eingespielte Fehlinformationen lassen sich gedanklich kaum noch „löschen“.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              sourceTitle: 'Auszug aus einem fehlerhaften Befragungs- & Auswertungsprotokoll',
              prompt: 'Seziere das Protokoll! Markiere die Stellen für **Suggestivfrage**, **Quellenverwechslung** und **Rückschaufehler**.',
              tags: [
                { id: 'suggest', label: 'Suggestivfrage', color: '#e11d48' },
                { id: 'source', label: 'Quellenverwechslung', color: '#7c3aed' },
                { id: 'hindsight', label: 'Rückschaufehler', color: '#d97706' },
              ],
              markup:
                'Befrager: „[[Wie schnell raste der rücksichtslose Fahrer denn über das rote Stoppschild|suggest|Geladenes Verb „raste“ + unterstelltes Stoppschild pflanzen falsche Details ein]]?“ Zeuge: „Ziemlich schnell — und ich habe das rote Auto ganz klar selbst gesehen, [[obwohl ich es vielleicht eigentlich erst gestern auf dem Foto in der Lokalzeitung gesehen habe|source|Zeitungsbild verschmilzt mit eigener Beobachtung (Source Monitoring Error)]].“ Einsatzleiter im Abschlussbericht: „[[Dass an dieser Kreuzung genau heute ein Unfall passiert, war mir ohnehin schon letzte Woche völlig klar|hindsight|Nach Kenntnis des Ergebnisses wirkt es rückblickend scheinbar offensichtlich]].“',
              hints: ['Unterstellte Details in der Frage = Suggestivfrage; Zeitung vs. eigenes Erleben = Quellenverwechslung; „war mir schon klar“ = Rückschaufehler.'],
              explain: 'Alle drei Gedächtnisfallen verzerren Rekonstruktionen massiv — besonders in Ermittlungen, Medizin und Projekt-Nachbesprechungen.',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Alltagsszene der passenden Gedächtnistäuschung zu.',
              groups: ['Fehlinformationseffekt', 'Quellenverwechslung', 'Rückschaufehler', 'Blitzlicht-Überschätzung'],
              items: [
                { text: 'Nach dem überraschenden 3:0-Sieg des Außenseiters sagt ein Kommentator: „Ich habe von Anfang an gewusst, dass sie klar dominieren!“', group: 2 },
                { text: 'Nach der Frage „Wie groß war der Bart des Diebes?“ ist sich ein Zeuge plötzlich sicher, einen Vollbart gesehen zu haben — obwohl der Mann glattrasiert war.', group: 0 },
                { text: 'Jemand ist zu 100 % überzeugt, exakt zu wissen, wo er bei einer historischen Eilmeldung saß — obwohl sein Tagebuch vom selben Abend etwas ganz anderes zeigt.', group: 3 },
                { text: 'Zwei Geschwister streiten, wem das lustige Urlaubserlebnis eigentlich passiert ist — einer hat die Erzählung des anderen als eigene Erinnerung abgespeichert.', group: 1 },
              ],
              hints: ['„Wusste ich immer“ = Rückschaufehler; falsches Fragedetail eingebaut = Fehlinformation; fremde Story als eigene = Quellenverwechslung; 100 % sicher trotz Tagebuch-Widerspruch = Blitzlicht-Überschätzung.'],
              explain: 'Unser Gedächtnis ist brillant im Verallgemeinern, aber überraschend unzuverlässig als wortgetreues Protokoll.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den forensisch-psychologischen Denkfehler in dieser Urteilsbegründung.',
              context: 'Bewertung einer Zeugenaussage 6 Monate nach einem Vorfall.',
              steps: [
                'Die Zeugin wurde am Tatort zunächst von zwei Passanten aufgeregt befragt („Hast du den Typen mit der roten Mütze gesehen?“).',
                'Sechs Monate später sagt sie vor Gericht sehr emotional und ohne jedes Zögern aus: „Ich bin mir zu 100 Prozent sicher, er trug eine rote Mütze!“',
                'Der Beobachter folgert: „Da die Zeugin so extrem selbstsicher, emotional bewegt und detailreich aussagt, ist ihre Erinnerung an die rote Mütze praktisch unfehlbar.“',
                'Tatsächlich ist die Korrelation zwischen subjektiver Sicherheit und objektiver Genauigkeit nach wiederholten Befragungen überraschend schwach.',
              ],
              errorIndex: 2,
              fixes: [
                'Subjektive Überzeugung und Emotionalität sind kein Beweis für faktische Richtigkeit — wiederholtes Erzählen und Suggestivfragen steigern das Sicherheitsgefühl oft sogar bei falschen Erinnerungen!',
                'Zeugen erinnern sich nach 6 Monaten immer besser als nach 6 Minuten.',
                'Rote Gegenstände können im Gedächtnis grundsätzlich nicht gespeichert werden.',
              ],
              correctFix: 0,
              hints: ['Beweist 100 % Gefühlssicherheit, dass die Erinnerung nicht durch die Passanten kontaminiert wurde?'],
              explain: 'Deshalb legen moderne Ermittlungsrichtlinien höchsten Wert auf die allererste, unkontaminierte Befragung mit neutralen, offenen Fragen.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den Lehrsatz aus der Gedächtnisforschung von Loftus & Fischhoff.',
              text: 'Da unser Gedächtnis kein Videorekorder, sondern ein {{1}} Prozess ist, können nachträgliche Suggestivfragen den {{2}} auslösen und falsche Details fest einbauen.',
              gaps: [['rekonstruktiver', 'konstruktiver'], ['Fehlinformationseffekt', 'Misinformation Effect', 'Misinformation-Effekt']],
              distractors: ['fotografischer', 'Stroop-Effekt'],
              hints: ['Neu zusammensetzen = rekonstruktiver Prozess; Loftus’ Kernbefund = Fehlinformationseffekt.'],
            },
            {
              type: 'scenario',
              prompt: 'Finale: Als Ermittlungs-Leiter:in befragst du eine Hauptzeugin direkt nach einem Unfall und wertest später den Projektbericht aus. Schütze jede Erinnerung vor Verzerrung!',
              start: 's1',
              meters: [
                { id: 'spur', label: 'Erinnerungs-Reinheit', init: 60, min: 0, max: 100, unit: '%' },
                { id: 'fairness', label: 'Objektivität', init: 55, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Die Zeugin steht neben anderen Schaulustigen, die laut darüber diskutieren, ob der Lieferwagen „mindestens 70 km/h schnell war“. Wie startest du die Befragung?',
                  choices: [
                    {
                      text: 'Die Zeugin sofort ruhig beiseite bitten, getrennt von den anderen, und offen fragen: „Schildern Sie bitte alles, was Sie selbst gesehen haben.“',
                      next: 's2_clean',
                      score: 2,
                      feedback: 'Perfekt! Du verhinderst Co-Witness-Kontamination und startest ohne jedes Suggestivwort.',
                      effects: { spur: 25, fairness: 20 },
                    },
                    {
                      text: 'Vor der Gruppe fragen: „Stimmt es, dass der weiße Lieferwagen viel zu schnell in das Fahrrad gekracht ist?“',
                      next: 's2_dirty',
                      score: 0,
                      feedback: 'Gleich drei Fehler auf einmal: Gruppen-Kontamination, geladenes Verb („gekracht“) und vorgegebene Farbe!',
                      effects: { spur: -35, fairness: -20 },
                    },
                  ],
                },
                {
                  id: 's2_clean',
                  text: 'Die Zeugin liefert einen klaren, unverfälschten Bericht. Eine Woche später stellt sich heraus, dass ein seltener Bremsdefekt die Ursache war. Dein Teamleiter schimpft: „Das hätte der Fahrer doch morgens merken müssen — im Nachhinein war das völlig offensichtlich!“',
                  choices: [
                    {
                      text: 'Auf den Rückschaufehler hinweisen und sachlich prüfen, welche Signale vor der Fahrt tatsächlich objektiv erkennbar waren.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Herausragend! Du schützt das Team vor dem Hindsight Bias und trennst Vorhersehbarkeit von Rückblick.',
                      effects: { spur: 15, fairness: 25 },
                    },
                    {
                      text: 'Zustimmen: „Stimmt, wenn man das Ergebnis kennt, liegt es wirklich auf der Hand.“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Klassischer Rückschaufehler — die Perspektive vor dem Unfall wird komplett übersehen.',
                      effects: { spur: 0, fairness: -20 },
                    },
                  ],
                },
                {
                  id: 's2_dirty',
                  text: 'Du merkst, dass deine Suggestivfrage die Zeugin unsicher gemacht hat — plötzlich übernimmt sie das Wort „gekracht“ der Passanten. Wie begrenzt du den Schaden im Protokoll?',
                  choices: [
                    {
                      text: 'Die eigene Suggestivfrage transparent im Protokoll vermerken, damit das Gericht weiß, welche Details erst danach genannt wurden.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Sehr verantwortungsbewusst! Transparenz über die Entstehung einer Aussage schützt vor Fehlurteilen.',
                      effects: { spur: 10, fairness: 20 },
                    },
                    {
                      text: 'Die eigene Frage aus dem Protokoll streichen und nur die „sichere“ Antwort der Zeugin übernehmen.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Gefährlich! So wirkt eine kontaminierte Erinnerung später wie ein unabhängiger Beweis.',
                      effects: { spur: -20, fairness: -30 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Fall sauber aufgeklärt! Durch offenes Kognitives Interview, Trennung der Zeugen und Schutz vor dem Rückschaufehler bleibt dein Bericht forensisch wasserdicht.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Solide gelöst — du hast gesehen, wie dünn die Grenze zwischen echter Spur und Suggestiv-Kontamination ist.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Spur kontaminiert: Suggestivfragen und fehlende Dokumentation verfälschen Erinnerungen unwiderruflich. Beim nächsten Mal strikt offen und getrennt fragen!',
                  choices: [],
                },
              ],
              hints: ['Zeugen trennen, absolut offen ohne geladene Verben fragen und beim Rückblick den Hindsight Bias bremsen.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('spcg-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest: Gedächtnismodelle, Lernstrategien & Falsche Erinnerungen',
      intro: 'Prüfe dein Wissen zu Arbeitsgedächtnis, Cognitive Load, Ebbinghaus, Active Recall, Schlafkonsolidierung und Elizabeth Loftus.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes Beispiel dem passenden Gedächtnis- oder Lernkonzept aus Stufe 2 zu.',
          groups: ['Chunking', 'Extrinsische Belastung', 'Active Recall', 'Fehlinformationseffekt'],
          items: [
            { text: 'Die 12 Ziffern „191419451989“ als drei historische Jahreszahlen abspeichern', group: 0 },
            { text: 'Nach dem Lesen eines Kapitels das Buch schließen und die 5 Kernthesen frei aufschreiben', group: 2 },
            { text: 'Eine blinkende Deko-Animation neben einer komplexen Formel auf einer Lernfolie', group: 1 },
            { text: 'Nach einer Suggestivfrage ein zerbrochenes Fenster erinnern, das es im Video nie gab', group: 3 },
          ],
          hints: ['Pakete schnüren = Chunking; unnötiger Design-Ballast = extrinsisch; freier Abruf = Active Recall; Suggestion verändert Erinnerung = Fehlinformationseffekt.'],
        },
        {
          type: 'order',
          prompt: 'Ordne diese vier Gedächtnis- und Lernschritte in die neuropsychologisch sinnvollste Reihenfolge.',
          items: [
            'Sinneseindrücke durch gerichtete Aufmerksamkeit aus dem sensorischen Register filtern.',
            'Im Arbeitsgedächtnis durch Chunking und Dual Coding erste mentale Modelle bauen.',
            'Im Schlaf die frischen Spuren vom Hippocampus in den Neokortex konsolidieren.',
            'Über mehrere Tage hinweg verteilt und gemischt (Spacing & Interleaving) aktiv abrufen.',
          ],
          hints: ['Aufmerksamkeit → Arbeitsgedächtnis → Schlafkonsolidierung → langfristiges Spacing.'],
        },
        {
          type: 'annotate',
          mode: 'mark',
          sourceTitle: 'Lern- und Befragungs-Fallakte',
          prompt: 'Markiere in diesem kurzen Falltext die Stellen für **Vertrautheits-Illusion**, **Suggestivfrage** und **Rückschaufehler**.',
          tags: [
            { id: 'fluency', label: 'Vertrautheits-Illusion', color: '#0284c7' },
            { id: 'suggest', label: 'Suggestivfrage', color: '#e11d48' },
            { id: 'hindsight', label: 'Rückschaufehler', color: '#d97706' },
          ],
          markup:
            'Vor der Prüfung meinte Jonas: „[[Ich habe die Seiten viermal markiert und erkenne jedes Wort wieder, also sitze ich sicher im Sattel|fluency|Wiedererkennen täuscht freien Abruf vor]].“ Nach der verpatzten Klausur sagte sein Mitbewohner: „[[Dass genau diese schweren Transferfragen drankommen, war mir schon vor Wochen absolut klar|hindsight|Nachträgliche Schein-Vorhersehbarkeit]].“ In der Nachbesprechung fragte der Tutor zudem ungeschickt: „[[War die Aufgabe 3 für Sie auch so unfair und verwirrend formuliert|suggest|Lenkende Formulierung legt eine bestimmte Antwort nahe]]?“',
          hints: ['Wiedererkennen ≠ Können (Vertrautheits-Illusion); „war mir schon klar“ (Rückschaufehler); lenkende Frage (Suggestivfrage).'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Beschreibung von Baddeleys Arbeitsgedächtnismodell.',
          steps: [
            'Die Zentrale Exekutive steuert die Aufmerksamkeit und koordiniert die Teilsysteme.',
            'Die Phonologische Schleife verarbeitet sprachliche und lautliche Informationen kurzzeitig.',
            'Der Visuell-räumliche Notizblock hält Bilder, Formen und räumliche Anordnungen bereit.',
            'Deshalb lernt man am effektivsten, wenn man einen komplizierten Fließtext auf einer Folie selbst liest, während der Dozent denselben Text gleichzeitig laut vorliest.',
          ],
          errorIndex: 3,
          fixes: [
            'Falsch! Gleichzeitiges Lesen und Zuhören überlastet beide Male denselben Sprachkanal (phonologische Schleife) — Dual Coding braucht Bild + knappe Sprache!',
            'Die Zentrale Exekutive ist Teil des Langzeitgedächtnisses.',
            'Der Visuell-räumliche Notizblock speichert nur Musik.',
          ],
          correctFix: 0,
          hints: ['Welche Teilsysteme kollidieren beim gleichzeitigen Lesen und Zuhören von Fließtext?'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 2 sind wissenschaftlich korrekt?',
          options: [
            'Ohne gezielte Wiederholung verläuft die Ebbinghaus-Vergessenskurve in den ersten 24 Stunden am steilsten.',
            'Bei Blitzlicht-Erinnerungen (Flashbulb Memories) bleibt das subjektive Sicherheitsgefühl oft sehr hoch, obwohl Details sich über Jahre verändern.',
            'Interleaving verbessert in vielen Bereichen das Erkennen, welche Lösungsstrategie zu welcher Aufgabe passt.',
            'Das menschliche Arbeitsgedächtnis kann problemlos 15 bis 20 völlig unverbundene Zufallszahlen gleichzeitig verarbeiten.',
          ],
          correct: [0, 1, 2],
          hints: ['Denke an Cowans Grenze von etwa 4 ± 1 Chunks ohne Chunking-Trick!'],
        },
      ],
    }),
    project: {
      title: 'Praxis-Projekt: Dein evidenzbasierter 14-Tage-Lern- & Gedächtnis-Blueprint',
      brief: 'Wähle ein echtes Lernthema, das du in den nächsten zwei Wochen meistern möchtest (Prüfung, Fachbuch, Sprache oder Berufswissen), und baue einen kognitionspsychologisch optimierten Lernplan.',
      steps: [
        'Chunking & Cognitive Load: Zerlege deinen Stoff in 4–6 klare Themen-Chunks und nenne 2 konkrete extrinsische Störfaktoren, die du aus deiner Lernumgebung streichst.',
        'Active Recall statt Markieren: Formuliere für deinen ersten Chunk sofort 5 offene Abruf-Fragen (ohne Vorlage beantwortbar) oder eine Feynman-Kurzskizze.',
        'Spacing & Interleaving-Kalender: Plane konkrete Wiederholungstage (z. B. Tag 1, 2, 5, 9, 13) und lege fest, ab welchem Tag du Aufgaben aus verschiedenen Chunks mischst.',
        'Schlaf- & Hindsight-Schutz: Lege dein Schlaf-Minimum vor wichtigen Lerntagen fest und notiere vorab eine ehrliche Prognose (in %), wie gut du in 14 Tagen abschneiden wirst — als Schutz vor dem Rückschaufehler.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Sinnvolle Zerlegung in Chunks plus konkrete Reduktion extrinsischer Belastung', points: 2 },
        { criterion: 'Echte Active-Recall-Fragen statt passiver Lese-/Markier-Aufgaben', points: 3 },
        { criterion: 'Durchdachter Spacing- und Interleaving-Rhythmus über 14 Tage', points: 3 },
        { criterion: 'Schlafkonsolidierung und vorab fixierte Prognose (Hindsight-Schutz) integriert', points: 2 },
      ],
      solution:
        'Beispiel-Blueprint (Modul „Statistik-Grundlagen“ in 14 Tagen):\n1. Chunks & Load: 4 Chunks (1: Lage-/Streuungsmaße, 2: Wahrscheinlichkeit & Bayes, 3: Verteilungen, 4: Hypothesentests). Extrinsischer Ballast raus: Handy im Flur, nur 1 klares Formel-Schema statt 3 bunter Skripte.\n2. Active Recall (Chunk 1): (a) Wann verzerrt der Mittelwert die Realität stärker als der Median? (b) Zeichne aus dem Kopf eine rechtsschiefe Verteilung. (c) Erkläre Standardabweichung einem 12-Jährigen. (d) Nenne 2 Grenzen des Boxplots. (e) Berechne ein Beispiel ohne Vorlage.\n3. Spacing & Interleaving: Tag 1–2 Chunk 1+2; Tag 3 Recall 1+2 + neu Chunk 3; Tag 5 Recall 1–3 gemischt + neu Chunk 4; Tag 8, 11 & 13 jeweils 40 Min. gemischte Prüfungsaufgaben aus allen 4 Chunks (Interleaving).\n4. Schlaf & Prognose: Mindestens 7,5 h Schlaf nach jeder Lerneinheit; ehrliche Start-Prognose heute: 82 % Sicherheit im Endtest nach 14 Tagen.',
    },
  };

  // =========================================================================
  // STUFE 3: Heuristiken & Kognitive Verzerrungen (Biases)
  // =========================================================================
  const s3: Stage = {
    id: 'spcg-st3',
    name: 'Stufe 3: Heuristiken & Kognitive Verzerrungen (Biases)',
    goal: 'Verfügbarkeits- und Repräsentativitätsheuristik, Basisraten, Ankereffekt, Confirmation Bias, Dunning-Kruger, Verlustaversion, Framing und Sunk Costs souverän durchschauen.',
    sheet: `# Kognitive Psychologie Stufe 3 – Spickzettel

- **Verfügbarkeitsheuristik:** Ereignisse, die leicht, lebhaft oder medial präsent ins Gedächtnis springen (z. B. Flugzeugabsturz), werden als viel häufiger eingeschätzt als sie statistisch sind. *Gegenmittel:* Reale Basisraten und Fallzahlen prüfen!
- **Repräsentativitätsheuristik & Konjunktionsfehlschluss (Linda-Problem):**
  - Wir urteilen nach Stereotyp-Ähnlichkeit statt nach Mengenlogik und Basisrate.
  - **Mengenregel:** Eine Kombination $A \\cap B$ („Bankangestellte **und** Aktivistin“) kann **niemals** wahrscheinlicher sein als $A$ allein („Bankangestellte“): $P(A \\cap B) \\le P(A)$.
- **Basisratenvernachlässigung (Base Rate Fallacy):** Bei seltenen Ereignissen (z. B. 1 % Prävalenz) sind selbst bei einem 95-%-genauen Test die meisten positiven Treffer falsch-positiv!
- **Ankereffekt (Anchoring):** Selbst offensichtlich zufällige erste Zahlen (Glücksrad, UVP, Startgebot) verzerren spätere Schätzungen. *Gegenmittel:* Eigenen datenbasierten Anker vorab setzen.
- **Bestätigungsfehler (Confirmation Bias):** Wir suchen Bestätigung statt Widerlegung (**Wasons 2-4-6-Aufgabe**). *Gegenmittel:* Gezielt nach Falsifikation und Gegenbeispielen suchen.
- **Dunning-Kruger-Effekt:** Wer wenig über ein Gebiet weiß, dem fehlt auch die **Metakognition**, um die eigenen Fehler zu erkennen — Anfänger überschätzen sich relativ zu ihrer echten Leistung am stärksten.
- **Prospect Theory, Verlustaversion & Framing (Kahneman & Tversky):**
  - Verluste schmerzen psychologisch rund **doppelt so stark** ($\\lambda \\approx 2$) wie gleich große Gewinne (S-förmige Wertfunktion, steiler im Verlustbereich).
  - **Gewinn-Frame → risikoscheu** („200 sicher retten“); **Verlust-Frame → risikofreudig** („lieber zocken statt 400 sicher verlieren“).
- **Besitztumseffekt & Sunk-Cost-Fallacy:** Bereits versunkene Kosten (Zeit, Geld, Mühe) sind weg — kluge Entscheidungen prüfen mit der **Null-Basis-Frage** nur künftigen Nutzen und künftige Kosten.`,
    lessons: [
      {
        id: 'spcg-l7',
        title: 'Verfügbarkeits- & Repräsentativitätsheuristik (Basisraten & das Linda-Problem)',
        goal: 'Verfügbarkeits- und Repräsentativitätsheuristik erkennen, den Konjunktionsfehlschluss am Linda-Problem auflösen und Basisraten korrekt einrechnen.',
        set: makeSet('spcg-l7-set', now, {
          kind: 'general',
          topic: 'Verfügbarkeitsheuristik, Repräsentativität, Linda-Problem & Basisraten',
          intro: 'Warum haben viele Menschen panische Angst vor Haien und Flugzeugabstürzen, steigen aber entspannt ins Auto — und warum stolpern fast alle über das berühmte Linda-Problem?',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Das Linda-Problem im Labor',
            role: 'Wahrscheinlichkeits-Detektiv:in',
            setting: 'Du knackst die berühmtesten Urteils-Experimente von Amos Tversky und Daniel Kahneman und entlarvst, wie Stereotype die Mathematik überstimmen.',
            goal: 'Trenne lebendige Bilder von echter Statistik, löse das Linda-Problem und nutze Basisraten im interaktiven Bayes-Labor.',
          },
          hook: {
            title: 'Das berühmte Linda-Problem (Tversky & Kahneman, 1983)',
            text: '**Linda** ist 31 Jahre alt, ledig, offen und sehr klug. Sie studierte Philosophie. Als Studentin engagierte sie sich stark gegen Diskriminierung und nahm an Demonstrationen teil. **Was ist wahrscheinlicher?**',
            analogy: 'Fast 85 % aller Befragten — darunter sogar Statistik-Doktorand:innen — tappen hier in dieselbe Falle!',
            check: {
              type: 'choice',
              q: 'Welche Aussage über Linda hat die höhere Wahrscheinlichkeit?',
              options: [
                'Linda ist Bankangestellte.',
                'Linda ist Bankangestellte UND in der Frauenbewegung aktiv.',
              ],
              correct: 0,
              why: 'Jede Person, die „Bankangestellte **und** Aktivistin“ ist, ist automatisch auch „Bankangestellte“! Eine Teilmenge kann **niemals** größer sein als die Obermenge ($P(A \\cap B) \\le P(A)$).',
            },
          },
          glossary: [
            { term: 'Heuristik', def: 'Mentale Faustregel von System 1, die schnelle Urteile mit wenig Aufwand ermöglicht — im Alltag oft nützlich, in bestimmten Situationen aber systematisch verzerrt.', example: 'Häufigkeit danach schätzen, wie schnell Beispiele einfallen.' },
            { term: 'Verfügbarkeitsheuristik', def: 'Wir schätzen Ereignisse als wahrscheinlicher ein, wenn uns leicht lebhafte, emotionale oder aktuelle Beispiele dazu einfallen.', example: 'Nach einem dramatischen Medienbericht über einen Flugzeugabsturz das Risiko des Fliegens massiv überschätzen.' },
            { term: 'Konjunktionsfehlschluss', def: 'Fehlschluss, die Kombination zweier Bedingungen ($A$ und $B$) für wahrscheinlicher zu halten als eine einzelne Bedingung ($A$) allein.', example: 'Das Linda-Problem: „Bankangestellte UND Aktivistin“ für wahrscheinlicher halten als „Bankangestellte“.' },
            { term: 'Basisrate', def: 'Die Grundhäufigkeit eines Ereignisses oder einer Gruppe in der Gesamtbevölkerung, bevor man einzelne Merkmale betrachtet.', example: 'Anteil tatsächlich Erkrankter in einer Bevölkerung (Prävalenz) vor einem Schnelltest.' },
          ],
          bites: [
            {
              title: 'Verfügbarkeitsheuristik: Wenn Schlagzeilen die Statistik ersetzen',
              text: 'Stell dir die Frage: Kommen im Deutschen mehr Wörter mit dem Anfangsbuchstaben **K** vor oder mehr Wörter mit **K an dritter Stelle**? Die meisten tippen sofort auf den Anfangsbuchstaben — weil Wörter wie *Katze, Kino, Kaffee* mühelos einfallen! Tatsächlich gibt es deutlich mehr Wörter mit **K** an dritter Stelle (*Akte, Anker, Ecke, Paket …*). Genau das ist die **Verfügbarkeitsheuristik**: System 1 ersetzt die statistische Frage „Wie häufig ist das?“ durch „Wie leicht fällt mir ein Beispiel ein?“. Da Medien über seltene, spektakuläre Dramen (Flugzeugabstürze, Haiangriffe) viel lauter berichten als über stille Alltagstodesursachen (Herz-Kreislauf, Haushaltsstürze), verzerrt sich unser gefühltes Risiko massiv.',
              analogy: 'Dein Gehirn schätzt den Inhalt einer Bibliothek danach, welche Buchcover im Schaufenster liegen — statt im Katalog nachzusehen.',
              takeaway: 'Lebhafte Erinnerung und Medienpräsenz messen Drama, nicht Wahrscheinlichkeit — prüfe immer echte Fallzahlen!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Nach einem viralen Video über einen seltenen E-Bike-Akkubrand fürchten viele Menschen E-Bikes plötzlich stärker als ungeschützte Autofahrten ohne Gurt. Welche Heuristik wirkt hier?',
                options: [
                  'Verfügbarkeitsheuristik (dramatische Bilder sind im Kopf extrem leicht abrufbar)',
                  'Gestaltgesetz der Geschlossenheit',
                  'Sunk-Cost-Fallacy',
                ],
                correct: 0,
                why: 'Genau! Die spektakulären Bilder des einzelnen Vorfalls sind sofort mental verfügbar und überlagern die reale Unfallstatistik.',
              },
            },
            {
              title: 'Repräsentativitätsheuristik & das Linda-Problem',
              text: 'Bei der **Repräsentativitätsheuristik** schätzen wir eine Wahrscheinlichkeit danach, wie gut jemand oder etwas zu einem **Stereotyp** passt. Im **Linda-Problem** passt die Beschreibung (Philosophie, Demos) perfekt zum Stereotyp „Aktivistin“ — gar nicht zu „Bankangestellte“. Deshalb fühlt sich „Bankangestellte **und** Aktivistin“ viel stimmiger an als „Bankangestellte“ allein! Doch die Mengenlogik ist unerbittlich: Jede aktivistische Bankangestellte gehört bereits zur Gruppe aller Bankangestellten. Die Schnittmenge zweier Kreise ist immer höchstens so groß wie jeder einzelne Kreis — nie größer!',
              takeaway: 'Eine detailreiche, stimmige Geschichte wirkt oft plausibler, ist aber mathematisch immer **unwahrscheinlicher** als eine allgemeinere Aussage, in der sie enthalten ist.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die Aussage „Es regnet morgen“ ist mathematisch immer mindestens so wahrscheinlich wie „Es regnet morgen UND mein Zug hat Verspätung“.',
                answer: true,
                why: 'Richtig! Jede zusätzliche Bedingung („UND …“) verkleinert (oder belässt höchstens) die Schnittmenge — sie kann die Wahrscheinlichkeit niemals erhöhen.',
              },
            },
            {
              title: 'Basisratenvernachlässigung & das Bayes-Labor',
              text: 'Die Repräsentativitätsheuristik führt zu einem zweiten großen Fehler: der **Basisratenvernachlässigung** (*Base Rate Fallacy*). Angenommen, nur **1 %** der Bevölkerung hat eine seltene Erkrankung (Basisrate = 10 von 1.000 Personen). Ein Test ist zu **95 %** genau (95 % Sensitivität, 95 % Spezifität). Wenn dein Test positiv ausfällt: Wie wahrscheinlich bist du wirklich krank? Die meisten tippen sofort „95 %!“ — doch rechne mit **natürlichen Häufigkeiten**: Von 10 echten Kranken schlägt der Test bei ~9,5 richtig an; von den **990 Gesunden** schlägt er aber bei 5 % falsch-positiv an = **~50 Fehlalarme**! Von rund 60 positiven Tests sind also nur ~10 echt — rund **16 %**! Probier das sofort im interaktiven Bayes-Labor aus.',
              pitfall: 'In Medizin, IT-Sicherheit (Spam/Intrusion) und Bewerbungen werden seltene Basisraten ständig übersehen — wer die Grundhäufigkeit ignoriert, ertrinkt in Fehlalarmen.',
              takeaway: 'Prüfe vor jedem Detail-Indiz zuerst die Basisrate (Grundhäufigkeit) und rechne in natürlichen Zahlen („von 1.000 Personen“)!',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Warum führt ein 95-%-genauer Test bei einer sehr seltenen Krankheit (1 % Basisrate) trotzdem zu mehr Falsch-Positiven als echten Treffern?',
                options: [
                  'Weil der Test bei Gesunden gar nicht funktioniert',
                  'Weil die riesige Gruppe der 99 % Gesunden selbst bei kleiner 5-%-Fehlerquote absolut mehr Fehlalarme erzeugt als die winzige Gruppe der 1 % Kranken',
                  'Weil 95 % kleiner als 50 % ist',
                ],
                correct: 1,
                why: 'Genau! 5 % von 990 Gesunden (~50 Fehlalarme) sind viel mehr Menschen als 95 % von 10 Kranken (~9,5 echte Treffer)!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Verfügbarkeitsheuristik verwechselt mediale Sichtbarkeit mit realer statistischer Häufigkeit.',
              diagram: {
                type: 'compare',
                title: 'Mediale Verfügbarkeit vs. Reale Risiko-Statistik',
                columns: [
                  { title: 'Hoch verfügbar (dramatisch)', items: ['Flugzeugabstürze', 'Haiangriffe & Terror', 'Einzelne Lottogewinner', 'Virale Skandale'] },
                  { title: 'Statistisch viel häufiger', items: ['Unfälle im Auto & Haushalt', 'Herz-Kreislauf-Erkrankungen', 'Millionen Nieten im Lotto', 'Stille Alltagsrisiken'] },
                ],
              },
            },
            {
              caption: 'Mengenlogik beim Linda-Problem: Die Schnittmenge „Bankangestellte UND Aktivistin“ liegt komplett innerhalb von „Bankangestellte“.',
              diagram: {
                type: 'venn',
                title: 'Linda-Problem als Venn-Diagramm',
                sets: [
                  { label: 'Alle Bankangestellten (A)', items: ['Große Obermenge', 'Enthält alle Fälle aus A∩B'] },
                  { label: 'In Frauenbewegung aktiv (B)', items: ['Passt zum Stereotyp', 'Eigene Teilgruppe'] },
                ],
                shared: ['Bankangestellte UND aktiv (A∩B)', 'Immer ≤ A und ≤ B!'],
              },
            },
          ],
          example: {
            problem: 'Tom wird als schüchtern, ordentlich, hilfsbereit und detailverliebt beschrieben. Ist Tom eher ein **Bibliothekar** oder ein **Landwirt**, wenn es in einer Region 20-mal mehr Landwirte als Bibliothekare gibt?',
            steps: [
              'System-1-Stereotyp erkennen: Die Beschreibung klingt „typisch Bibliothekar“ (Repräsentativitätsheuristik).',
              'Basisrate einrechnen (natürliche Häufigkeiten auf 210 Personen): In der Region gibt es 10 Bibliothekare und 200 Landwirte.',
              'Anteile vergleichen: Selbst wenn **50 %** aller Bibliothekare (5 Personen) genau so schüchtern und detailverliebt sind, aber nur **10 %** aller Landwirte (20 Personen) dieses Profil erfüllen — dann gibt es **20 passende Landwirte gegenüber nur 5 passenden Bibliothekaren**!',
              'Urteil korrigieren: Tom ist mit **4-mal höherer Wahrscheinlichkeit (80 %)** ein Landwirt als ein Bibliothekar!',
            ],
            answer: 'Landwirt! Die 20-fach höhere Basisrate überwiegt die Stereotyp-Ähnlichkeit deutlich.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum lagen im Originalexperiment fast alle Teilnehmenden bei Tom falsch?',
              options: [
                'Sie richteten sich fast ausschließlich nach der Stereotyp-Ähnlichkeit und ignorierten die Basisrate (20× mehr Landwirte)',
                'Sie wussten nicht, was ein Landwirt ist',
              ],
              correct: 0,
              explain: 'Basisratenvernachlässigung ist einer der robustesten Effekte der Urteilspsychologie.',
            },
            whatIf: {
              question: 'Wann wäre Tom doch eher ein Bibliothekar?',
              answer: 'Erst wenn das Merkmal extrem trennscharf wäre (z. B. „Er katalogisiert täglich ISBN-Nummern“) — dann schlägt die hohe diagnostische Trennschärfe (Likelihood Ratio) auch eine kleine Basisrate.',
            },
          },
          labs: [
            {
              type: 'bayes',
              prevalence: 0.01,
              sensitivity: 0.95,
              specificity: 0.95,
              ask: 'Stelle 1 % Prävalenz (Basisrate), 95 % Sensitivität und 95 % Spezifität ein: Wie groß ist die echte Wahrscheinlichkeit bei einem positiven Test — und wie ändert sie sich bei 10 % Basisrate?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Welcher Urteilsfehler steckt in jedem dieser Beispiele?',
              groups: ['Verfügbarkeitsheuristik', 'Konjunktionsfehlschluss', 'Basisratenvernachlässigung'],
              items: [
                { text: 'Nach einem Dokumentarfilm über Haiangriffe traut sich jemand im Urlaub nicht mehr ins flache Meer, fährt aber unangeschnallt zum Strand.', group: 0 },
                { text: 'Eine Wetterprognose „Morgen gewittert es UND der Blitz trifft einen Baum im Park“ für wahrscheinlicher halten als „Morgen gewittert es“.', group: 1 },
                { text: 'Bei einem positiven Drogentest mit 2 % Fehlalarmrate und extrem seltener Häufigkeit (0,5 %) sofort an 98 % Schuld glauben.', group: 2 },
                { text: 'Einen sehr belesenen, ruhigen Mann automatisch für einen Literaturprofessor statt für einen Lkw-Fahrer halten, ohne die Berufs-Häufigkeiten zu bedenken.', group: 2 },
              ],
              hints: ['Lebendige Bilder = Verfügbarkeit; „A UND B > A“ = Konjunktionsfehlschluss; Grundhäufigkeit vergessen = Basisratenvernachlässigung.'],
              explain: 'Die drei Fehler treten oft zusammen auf, haben aber unterschiedliche logische Gegenmittel: Fallzahlen, Venn-Mengenlogik und Basisraten-Check.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den logischen Fehler in dieser Analyse des Linda-Problems.',
              context: 'Diskussion im Seminar über Wahrscheinlichkeiten.',
              steps: [
                'Linda studierte Philosophie und war politisch sehr engagiert.',
                'Aussage A lautet: „Linda arbeitet heute in einer Bank.“',
                'Aussage B lautet: „Linda arbeitet heute in einer Bank UND engagiert sich in einer Umweltinitiative.“',
                'Ein Student argumentiert: „Aussage B ist wahrscheinlicher, weil sie viel besser zu Lindas Persönlichkeit passt und zwei passende Hinweise kombiniert.“',
              ],
              errorIndex: 3,
              fixes: [
                'Konjunktionsfehlschluss! Jede Person, auf die Aussage B zutrifft, erfüllt automatisch auch Aussage A — daher kann B mathematisch niemals wahrscheinlicher sein als A!',
                'Aussage A und B haben immer exakt 50 % Wahrscheinlichkeit.',
                'Philosophie-Studierende arbeiten niemals in Banken.',
              ],
              correctFix: 0,
              hints: ['Kann die Schnittmenge zweier Eigenschaften jemals größer sein als eine der beiden Mengen allein?'],
              explain: 'Auch das plausibelste Detail macht eine Konjunktion („A UND B“) niemals wahrscheinlicher als einen ihrer Bausteine allein.',
            },
            {
              type: 'estimate',
              afterBite: 2,
              prompt: 'Basisraten-Rechnung mit natürlichen Häufigkeiten: Von **1.000** Personen haben **10** (1 %) eine seltene Eigenschaft. Ein Test erkennt **9** von den 10 richtig (90 %), gibt aber auch bei **10 % der 990 übrigen Personen** (~99 Personen) Fehlalarm. Etwa wie viel **Prozent** aller ~108 positiv Getesteten haben die Eigenschaft wirklich?',
              min: 0,
              max: 100,
              step: 1,
              unit: '%',
              answer: 8,
              tolerance: 3,
              hints: ['Teile die echten Treffer (9) durch alle positiven Tests insgesamt (9 + 99 = 108): 9 / 108 ≈ ? %'],
              explain: '9 von 108 positiven Ergebnissen sind echt: `9 / 108 ≈ 8,3 %`! Selbst ein 90-%-Test liegt bei 1 % Basisrate über 90 % der Zeit falsch-positiv.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Heuristiken und Basisraten stimmen?',
              options: [
                'Heuristiken sind nicht grundsätzlich schlecht — sie sparen im Alltag oft wertvolle Zeit, führen aber in bestimmten Situationen zu systematischen Biases.',
                'Das Rechnen in natürlichen Häufigkeiten („10 von 1.000“) hilft dem menschlichen Gehirn enorm beim korrekten Einbeziehen von Basisraten.',
                'Im Konjunktionsfehlschluss übertrumpft die gefühlte Stereotyp-Ähnlichkeit eine elementare Regel der Mengenlehre.',
                'Je mehr Details man einer Vorhersage hinzufügt, desto höher wird automatisch ihre mathematische Eintrittswahrscheinlichkeit.',
              ],
              correct: [0, 1, 2],
              hints: ['Macht jedes zusätzliche Detail („… und … und …“) eine Prognose wahrscheinlicher oder unwahrscheinlicher?'],
              explain: 'Mehr Bedingungen machen Geschichten lebendiger, senken aber mathematisch die Wahrscheinlichkeit!',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Du berätst eine Stadtverwaltung nach zwei aufsehenerregenden Zwischenfällen. Entscheide kühl auf Basis von Statistik und Basisraten statt Medien-Reflexen!',
              start: 's1',
              meters: [
                { id: 'evidenz', label: 'Evidenz-Qualität', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'budget', label: 'Wirkung pro Euro', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Ein einziger spektakulärer E-Scooter-Unfall dominiert seit drei Tagen alle Lokalzeitungen. Die Verwaltung will das gesamte Sicherheitsbudget (200.000 €) für ein E-Scooter-Sonderprogramm ausgeben — obwohl die Unfallstatistik zeigt, dass 85 % der schweren Verletzungen an drei unbeleuchteten Schulweg-Kreuzungen passieren.',
                  choices: [
                    {
                      text: 'Die Verfügbarkeitsheuristik offen benennen, die reale 5-Jahres-Unfallstatistik vorlegen und das Budget schwerpunktmäßig in die gefährlichen Kreuzungen lenken.',
                      next: 's2_data',
                      score: 2,
                      feedback: 'Stark! Du durchbrichst den Schlagzeilen-Reflex und investierst dort, wo echte Fallzahlen Leben retten.',
                      effects: { evidenz: 25, budget: 30 },
                    },
                    {
                      text: 'Dem öffentlichen Druck nachgeben und alles Geld in das medienwirksame E-Scooter-Programm stecken.',
                      next: 's2_panic',
                      score: 0,
                      feedback: 'Die Verfügbarkeitsheuristik hat gesiegt — die eigentliche Gefahrenquelle bleibt ungelöst.',
                      effects: { evidenz: -20, budget: -25 },
                    },
                  ],
                },
                {
                  id: 's2_data',
                  text: 'Als Nächstes bietet eine Firma einen automatischen Betrugs-Scanner an: „95 % Genauigkeit!“ Die echte Betrugsquote bei Anträgen liegt aber bei nur 0,5 % (5 von 1.000). Der Leiter will alle markierten Anträge sofort ohne Prüfung sperren.',
                  choices: [
                    {
                      text: 'Mit natürlichen Häufigkeiten vorrechnen: Bei 0,5 % Basisrate produziert 5 % Fehlalarm ~50 falsche Sperren gegenüber ~5 echten Fällen → menschliche Nachprüfung vorsehen!',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Brillant! Du hast hunderte unschuldige Bürger vor der Basisraten-Falle gerettet.',
                      effects: { evidenz: 25, budget: 20 },
                    },
                    {
                      text: 'Automatische Sperre freigeben — bei 95 % Genauigkeit werden ja wohl 95 % der Gesperrten wirklich Betrüger sein.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Klassische Basisratenvernachlässigung! Über 90 % der Gesperrten sind unschuldig.',
                      effects: { evidenz: -25, budget: -15 },
                    },
                  ],
                },
                {
                  id: 's2_panic',
                  text: 'Nach zwei Monaten fragt die Presse kritisch, warum die schweren Kreuzungsunfälle nicht sinken. Jetzt steht noch die Einführung eines 95-%-Betrugsscanners bei 0,5 % Basisrate an.',
                  choices: [
                    {
                      text: 'Jetzt konsequent Basisraten-Rechnung in natürlichen Zahlen vorlegen und sowohl den Scanner als auch das restliche Verkehrsbudget datenbasiert nachsteuern.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Wichtige Kehrtwende! Mit natürlichen Häufigkeiten überzeugst du das Gremium sofort.',
                      effects: { evidenz: 25, budget: 20 },
                    },
                    {
                      text: 'Den Scanner blind durchwinken, um schnell „Handlungsstärke“ zu zeigen.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Doppelter Bias-Schaden: erst Verfügbarkeit, dann Basisraten-Falle!',
                      effects: { evidenz: -20, budget: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Herausragend! Du hast sowohl die Verfügbarkeitsheuristik als auch die Basisratenvernachlässigung souverän mit natürlichen Zahlen geknackt.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Gute Rettung in Teilbereichen — du hast hautnah erlebt, wie mächtig dramatische Einzelfälle und versteckte Basisraten im Alltag sind.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Beide Heuristik-Fallen haben zugeschnappt! Merke: Immer zuerst echte Fallzahlen und Basisraten auf 1.000 Personen prüfen.',
                  choices: [],
                },
              ],
              hints: ['Vergleiche mediale Dramatik mit realen Fallzahlen und rechne Tests bei kleiner Basisrate immer auf 1.000 Personen durch!'],
            },
          ],
        }),
      },
      {
        id: 'spcg-l8',
        title: 'Ankereffekt, Bestätigungsfehler (Confirmation Bias) & Dunning-Kruger-Effekt',
        goal: 'Den Ankereffekt im Labor erleben, Confirmation Bias über Falsifikation (Wasons 2-4-6) brechen und den Dunning-Kruger-Effekt wissenschaftlich präzise verstehen.',
        set: makeSet('spcg-l8-set', now, {
          kind: 'general',
          topic: 'Ankereffekt, Bestätigungsfehler & Dunning-Kruger-Effekt',
          intro: 'Ein zufälliges Glücksrad verzerrt deine Schätzung, dein Kopf sucht heimlich nur nach Beweisen für seine Lieblingsmeinung — und ausgerechnet bei Wissenslücken fühlen wir uns am sichersten.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Die unsichtbaren Magneten im Urteil',
            role: 'Bias-Auditor:in',
            setting: 'Du testest den Ankereffekt im Live-Labor an dir selbst, knackst Wasons 2-4-6-Rätsel und entzauberst einen populären Mythos über den Dunning-Kruger-Effekt.',
            goal: 'Erkenne Anker, prüfe Hypothesen durch Falsifikation und schärfe deine eigene Metakognition.',
          },
          glossary: [
            { term: 'Ankereffekt', def: 'Systematische Verzerrung von Schätzungen und Preisen in Richtung eines zuvor genannten — selbst offensichtlich zufälligen — Ausgangswerts.', example: 'Ein durchgestrichener „UVP 499 €“ lässt 249 € sofort günstig wirken.' },
            { term: 'Confirmation Bias', def: 'Bestätigungsfehler: Neigung, Informationen so zu suchen, zu deuten und zu erinnern, dass sie bestehende Überzeugungen stützen.', example: 'Nur positive Erfahrungsberichte für das eigene Wunschprodukt anklicken.' },
            { term: 'Falsifikation', def: 'Gezieltes Prüfen, welche Beobachtung eine eigene Annahme widerlegen würde (statt nur nach bestätigenden Beispielen zu suchen).', example: 'Bei Wasons 2-4-6 bewusst „1 – 2 – 5“ testen, um die Vermutung „+2“ zu prüfen.' },
            { term: 'Dunning-Kruger-Effekt', def: 'Kognitive Verzerrung, bei der Menschen mit geringer Kompetenz in einem Bereich ihre eigene Leistung überschätzen, weil ihnen die Metakognition zur Fehlererkennung fehlt.', example: 'Nach einem 10-Minuten-Video glauben, man könne ein komplexes Fachgebiet problemlos bewerten.' },
          ],
          bites: [
            {
              title: 'Der Ankereffekt: Selbst ein Glücksrad zieht dein Urteil weg',
              text: 'In einem legendären Experiment von **Tversky & Kahneman (1974)** drehten Versuchspersonen ein gezinktes **Glücksrad**, das entweder auf **10** oder auf **65** stehen blieb. Danach sollten sie schätzen, wie viel Prozent der UN-Mitgliedstaaten in Afrika liegen. Obwohl jeder sah, dass die Zahl rein zufällig war, schätzte die „10“-Gruppe im Schnitt **25 %**, die „65“-Gruppe dagegen **45 %**! Zwei Mechanismen wirken zusammen: **unzureichende Anpassung** (System 2 stoppt zu früh beim Wegbewegen vom Anker) und **selektive Zugänglichkeit** (System 1 sucht spontan Argumente, die zur Ankerzahl passen). Probier es jetzt live an dir selbst im Anker-Labor aus!',
              analogy: 'Ein Anker im Kopf funktioniert wie ein schwerer Magnet auf dem Zahlenstrahl — selbst wenn du weißt, dass er da liegt, zieht er deine Schätzung still in seine Richtung.',
              takeaway: 'Gegen fremde Anker hilft kein „Ich ignoriere das einfach“ — sondern nur ein eigener, vorher recherchierter Referenzwert oder das bewusste Denken ans Gegenteil!',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Warum funktioniert der Ankereffekt selbst dann noch, wenn Menschen ausdrücklich wissen, dass die erste Zahl völlig zufällig entstand?',
                options: [
                  'Weil System 1 automatisch ankernahe Vorstellungen aktiviert und System 2 beim Korrigieren zu früh aufhört',
                  'Weil Menschen die Zufallszahl absichtlich abschreiben',
                  'Weil der Effekt nur bei Menschen unter 20 Jahren auftritt',
                ],
                correct: 0,
                why: 'Genau! Selektive Zugänglichkeit plus unzureichende Anpassung wirken selbst bei bewusster Warnung (sogar bei erfahrenen Richter:innen in Strafmaß-Studien!).',
              },
            },
            {
              title: 'Bestätigungsfehler & Wasons 2-4-6-Aufgabe',
              text: '1960 gab der Psychologe **Peter Wason** Versuchspersonen die Zahlenfolge **2 – 4 – 6** und sagte: „Sie folgt meiner geheimen Regel. Nennt weitere Dreierfolgen, um die Regel herauszufinden!“ Fast alle vermuteten „+2-Schritte“ und testeten **8 – 10 – 12**, **14 – 16 – 18** oder **20 – 22 – 24** — alle bekamen ein „Ja!“, also waren alle sicher, die Regel gelöst zu haben. Doch die wahre Regel war simpel: **„Jede streng aufsteigende Zahlenfolge“**! Nur wer aktiv **falsifizierte** (also ein Gegenbeispiel wie **1 – 2 – 10** oder **6 – 4 – 2** testete), knackte das Rätsel. Genau so arbeitet der **Bestätigungsfehler** (*Confirmation Bias*) im Alltag: Wir suchen Belege *für* unsere Meinung statt Tests, die sie *widerlegen* könnten.',
              takeaway: 'Echte Prüfung heißt nicht „Beweise sammeln, die passen“, sondern fragen: *Welcher Test würde meine Lieblings-Hypothese widerlegen?*',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Wer bei Wasons 2-4-6-Aufgabe die Folge „1 – 5 – 99“ testet, nutzt gezielt Falsifikation, um seine engere Hypothese („immer +2“) auf die Probe zu stellen.',
                answer: true,
                why: 'Genau! Wenn „1 – 5 – 99“ ein „Ja“ bekommt, ist die enge Hypothese „+2“ sofort widerlegt und man entdeckt die wahre, allgemeinere Regel.',
              },
            },
            {
              title: 'Der Dunning-Kruger-Effekt — und was die echte Forschung wirklich zeigt',
              text: '**David Dunning & Justin Kruger (1999)** entdeckten ein spannendes metakognitives Phänomen: Die Fähigkeiten, die man braucht, um eine Aufgabe **gut zu lösen**, sind oft genau dieselben Fähigkeiten, die man braucht, um **eigene Fehler zu erkennen** (*doppelte Last der Inkompetenz*). Wer in einem Feld noch ganz am Anfang steht, schätzt seine eigene Leistung deshalb überproportional zu hoch ein — während echte Könner oft sogar leicht untertreiben, weil sie sehen, wie viel komplexer das Fach wirklich ist (und annehmen, für andere sei es auch leicht).',
              contrast: {
                myth: '„Die bekannte ‚Mount-Stupid‘-Internetgrafik beweist: Wer am wenigsten weiß, hat ein höheres absolutes Selbstbewusstsein als echte Expert:innen!“',
                reality: 'Das ist ein verbreiteter Internet-Mythos! In den echten Daten von Kruger & Dunning schätzen sich Anfänger zwar stark **über ihrer echten Leistung** ein (große Lücke), liegen im absoluten Selbstvertrauen aber **meist immer noch leicht unter** den tatsächlichen Spitzenleuten!',
                why: 'Wissenschaftliche Genauigkeit schützt selbst vor Biases *über* Biases: Das Kernproblem ist mangelnde Metakognition, nicht pauschal „Dümmer = arroganter als Profis“.',
              },
              takeaway: 'Kompetenz schärft den Blick für eigene Wissenslücken — hol dir objektives Feedback und Tests von außen, um blinde Flecken aufzudecken!',
              check: {
                type: 'choice',
                q: 'Was ist die psychologische Hauptursache des Dunning-Kruger-Effekts laut Kruger & Dunning (1999)?',
                options: [
                  'Reine Böswilligkeit von Anfänger:innen',
                  'Die „doppelte Last“: Wer wenig Fachwissen hat, dem fehlt zugleich die Metakognition, um seine eigenen Fehler zu bemerken',
                  'Expert:innen überschätzen sich immer um 50 %',
                ],
                correct: 1,
                why: 'Genau! Erst wachsendes Fachwissen liefert den Maßstab, an dem man erkennt, was man zuvor übersehen hat.',
              },
            },
          ],
          figures: [
            {
              caption: 'Der Ankereffekt zieht Schätzungen deutlich weg vom wahren Wert in Richtung der vorgegebenen Startzahl.',
              diagram: {
                type: 'numberline',
                title: 'Ankereffekt am Beispiel Donau-Länge',
                min: 1000,
                max: 5000,
                unit: 'km',
                marks: [
                  { value: 1100, label: 'Niedriger Anker' },
                  { value: 2150, label: 'Ø Schätzung (tief)' },
                  { value: 2857, label: 'Wahrer Wert' },
                  { value: 3650, label: 'Ø Schätzung (hoch)' },
                  { value: 4900, label: 'Hoher Anker' },
                ],
              },
            },
            {
              caption: 'Confirmation Bias vs. wissenschaftliche Falsifikation (nach Peter Wason).',
              diagram: {
                type: 'compare',
                title: 'Bestätigen vs. Falsifizieren',
                columns: [
                  { title: 'Confirmation Bias', items: ['Sucht nur passende Fälle', 'Deutet Kritik weg', 'Testet „8 – 10 – 12“', 'Gefühlte Sicherheit steigt ohne echte Prüfung'] },
                  { title: 'Falsifikations-Check', items: ['Fragt: „Was widerlegt mich?“', 'Prüft Gegenbeispiele aktiv', 'Testet „1 – 2 – 9“ & „6 – 4 – 2“', 'Deckt falsche Annahmen früh auf'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Hobby-Anleger liest zwei Blogartikel über eine Trend-Aktie (aktuell 90 €, früheres Hoch „320 €“), klickt nur begeisterte YouTube-Videos an und erklärt im Freundeskreis selbstbewusst: „Nach drei Stunden Recherche habe ich den Markt komplett verstanden — bei 90 € statt 320 € ist das ein sicherer Gewinn!“ Zerlege alle drei Biases.',
            steps: [
              'Ankereffekt: Das alte Hoch von `320 €` dient als starker mentaler Anker — `90 €` wirkt reflexartig „billig“, obwohl die Firma heute fundamental vielleicht nur 40 € wert ist.',
              'Confirmation Bias: Nur positive Videos anzusehen und kritische Bilanz-Analysen auszublenden bestätigt die Wunsch-Hypothese ohne jede Falsifikation.',
              'Dunning-Kruger-Effekt: Nach 3 Stunden Oberflächlichkeits-Recherche fehlt die Metakognition über Bilanzrisiken, Branchenzyklen und Marktbewertung.',
              'Debiasing-Plan: Alten Höchstkurs komplett ausblenden (eigene Fundamental-Bewertung), gezielt die 3 stärksten Short-/Gegen-Argumente lesen und den eigenen Kenntnisstand nüchtern mit Fachliteratur abgleichen.',
            ],
            answer: 'Anker (`320 €`), Confirmation Bias (selektive Videos) und Dunning-Kruger (3h-Überschätzung) verstärken sich gegenseitig zu einer klassischen Fehlentscheidung.',
            checkpoint: {
              afterStep: 1,
              question: 'Was wäre der beste Falsifikations-Schritt für den Anleger?',
              options: [
                'Gezielt die drei stichhaltigsten Analysen suchen, die begründen, warum die Aktie trotz 90 € noch überbewertet sein könnte',
                'Noch fünf weitere begeisterte Fan-Foren lesen, um ganz sicher zu sein',
              ],
              correct: 0,
              explain: 'Aktive Gegen-Evidenz ist das wirksamste Gegenmittel gegen den Confirmation Bias.',
            },
          },
          labs: [
            {
              type: 'psychLab',
              mode: 'bias',
              preset: 'anchor',
              experiment: 'Anker-Effekt',
              ask: 'Absolviere beide Durchgänge (Donau & Mount Everest) und beobachte in der Auswertung, ob deine Schätzung vom vorgegebenen Anker angezogen wurde!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Situation dem passenden kognitiven Effekt zu.',
              groups: ['Ankereffekt', 'Bestätigungsfehler (Confirmation Bias)', 'Dunning-Kruger-Effekt'],
              items: [
                { text: 'Auf einer Spenden-Seite steht ganz links der Vorschlag „120 €“, wodurch die meisten Nutzer statt 15 € plötzlich 40 € spenden.', group: 0 },
                { text: 'Nach einem 15-minütigen Podcast über Medizin ist jemand überzeugt, die Diagnose seines Facharztes locker widerlegen zu können.', group: 2 },
                { text: 'Ein Projektleiter sucht nach Argumenten für sein Lieblings-Tool und überfliegt kritische Sicherheitsberichte nur flüchtig.', group: 1 },
                { text: 'Ein Gebrauchtwagen-Verkäufer startet absichtlich bei 19.500 €, damit 16.000 € im Gespräch wie ein faires Entgegenkommen wirken.', group: 0 },
                { text: 'Bei Wasons 2-4-6-Test prüft jemand ausschließlich Folgen wie 10-12-14 und 20-22-24 statt eines Gegenbeispiels.', group: 1 },
              ],
              hints: ['Startzahl zieht Schätzung = Anker; Gegenbeweise meiden = Confirmation Bias; Wissenslücken nicht erkennen = Dunning-Kruger.'],
              explain: 'Diese drei Biases sind die häufigste Ursache für überzahlte Preise, Echokammern und überschätzte Selbstsicherheit.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              prompt: 'Entlarve den Denkfehler in dieser Produkt-Entscheidung im Team.',
              context: 'Ein Team will eine teure Agentur für einen Website-Relaunch beauftragen.',
              steps: [
                'Die Agentur nennt im Erstgespräch eine „Enterprise-Referenz“ von 85.000 €, bietet dem Team aber „sonderrabattiert“ 42.000 € an.',
                'Der Projektleiter googelt anschließend „Warum Agentur X großartig ist“ und findet vier begeisterte Kundenstimmen auf deren eigener Website.',
                'Er schließt daraus: „42.000 € sind fast 50 % unter dem Richtwert und alle gefundenen Stimmen sind positiv — damit haben wir das Angebot objektiv und neutral geprüft!“',
                'Erst später erfährt das Team, dass vergleichbare Agenturen dieselbe Leistung für 22.000 € anbieten.',
              ],
              errorIndex: 2,
              fixes: [
                'Doppelte Bias-Falle: Die 85.000 € waren ein künstlicher Anker, und die einseitige Google-Suche bediente reinen Confirmation Bias statt unabhängiger Marktvergleiche und kritischer Referenzen!',
                'Website-Relaunches kosten immer exakt 85.000 €.',
                'Man darf im Internet niemals nach Agenturen suchen.',
              ],
              correctFix: 0,
              hints: ['Achte sowohl auf die erste große Zahl (85.000 €) als auch auf die Suchanfrage („Warum Agentur X großartig ist“).'],
              explain: 'Neutrales Prüfen erfordert unabhängige Vergleichsangebote (eigener Anker) plus gezielte Suche nach kritischen Erfahrungen (Falsifikation).',
            },
            {
              type: 'annotate',
              mode: 'mark',
              sourceTitle: 'Kommentar in einem Technik-Forum',
              prompt: 'Seziere den Forenbeitrag! Markiere die Stellen für **Ankereffekt**, **Bestätigungsfehler** und **Dunning-Kruger-Effekt**.',
              tags: [
                { id: 'anchor', label: 'Ankereffekt', color: '#d97706' },
                { id: 'confirm', label: 'Bestätigungsfehler', color: '#7c3aed' },
                { id: 'dk', label: 'Dunning-Kruger', color: '#09817e' },
              ],
              markup:
                'Die neue Profi-Kamera hat eine [[UVP von 3.200 Euro, daher sind 1.890 Euro heute ein absoluter Pflichtkauf|anchor|Hohe UVP zieht die Preisbewertung nach oben]]. [[Ich habe gestern zwei kurze Testvideos angeschaut und kenne mich jetzt besser mit Optik aus als die meisten Berufsfotografen|dk|Starke Selbstüberschätzung bei geringem Grundlagenwissen]]. Und kritische Labortests interessieren mich nicht — [[ich folge nur Kanälen, die meine Lieblingsmarke feiern, weil die anderen sowieso voreingenommen sind|confirm|Aktives Ausblenden von Gegenbeweisen]].',
              hints: ['UVP-Vergleich = Anker; 2 Videos → „besser als Profis“ = Dunning-Kruger; nur Jubelkanäle schauen = Bestätigungsfehler.'],
              explain: 'Wenn alle drei Verzerrungen zusammenkommen, fühlt sich eine unausgegorene Entscheidung subjektiv felsenfest an.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die beiden Grundprinzipien gegen Confirmation Bias und Dunning-Kruger.',
              text: 'Statt immer nur bestätigende Fälle zu sammeln, suchen kritische Denker wie bei Wasons 2-4-6-Aufgabe aktiv nach {{1}}; beim Dunning-Kruger-Effekt fehlt Anfängern vor allem die {{2}}, um eigene Fehler überhaupt zu erkennen.',
              gaps: [['Falsifikation', 'Widerlegung', 'Gegenbeispielen'], ['Metakognition']],
              distractors: ['Verlustaversion', 'Kognitive Leichtigkeit'],
              hints: ['Aktive Widerlegung = Falsifikation; Wissen über das eigene Wissen/Können = Metakognition.'],
            },
            {
              type: 'scenario',
              prompt: 'Finale: Du leitest eine Gehalts- und Strategie-Runde. Neutralisiere Anker, Bestätigungsfehler und Dunning-Kruger-Fallen!',
              start: 's1',
              meters: [
                { id: 'urteil', label: 'Urteils-Qualität', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'ergebnis', label: 'Verhandlungserfolg', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Ein Software-Anbieter eröffnet die Preisverhandlung mit: „Unser Standardpaket kostet 60.000 € im Jahr — für Sie könnten wir auf 48.000 € runtergehen.“ Du weißt noch keinen Marktpreis.',
                  choices: [
                    {
                      text: 'Nicht am 60.000-€-Anker verhandeln! Gespräch höflich vertagen, drei unabhängige Konkurrenzangebote einholen und einen eigenen datenbasierten Zielanker setzen.',
                      next: 's2_anchor',
                      score: 2,
                      feedback: 'Stark! Du entziehst dich dem fremden Erstanker komplett und setzt deinen eigenen Marktwert-Anker.',
                      effects: { urteil: 25, ergebnis: 30 },
                    },
                    {
                      text: 'Sofort auf 44.000 € herunterhandeln und stolz sein, 16.000 € unter dem Startpreis zu liegen.',
                      next: 's2_trapped',
                      score: 0,
                      feedback: 'Voller Ankereffekt! Du hast dich an der künstlichen 60.000-€-Zahl ausgerichtet statt am echten Marktwert.',
                      effects: { urteil: -20, ergebnis: -20 },
                    },
                  ],
                },
                {
                  id: 's2_anchor',
                  text: 'Deine Recherche zeigt: Der echte Marktpreis liegt bei 26.000 €! Nun schlägt ein Kollege nach einem 20-Minuten-Artikel eine radikale Umstellung der Datensicherheit vor und sammelt nur Blogposts, die seine Idee loben.',
                  choices: [
                    {
                      text: 'Falsifikations-Runde einführen („Was müsste schiefgehen, damit diese Idee scheitert?“) und eine echte Security-Spezialistin für objektives Feedback dazuholen.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Meisterklasse! Du konterst Confirmation Bias per Falsifikation und Dunning-Kruger per echter Expertise.',
                      effects: { urteil: 25, ergebnis: 20 },
                    },
                    {
                      text: 'Seine vier positiven Blogposts als Beweis akzeptieren — schließlich ist er sehr selbstsicher.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Selbstsicherheit ersetzt keine Fachkompetenz, und einseitige Blogposts sind purer Confirmation Bias.',
                      effects: { urteil: -20, ergebnis: -15 },
                    },
                  ],
                },
                {
                  id: 's2_trapped',
                  text: 'Nach der teuren Zusage will derselbe Kollege nach kurzer Lektüre eine riskante Architektur-Änderung durchdrücken und zeigt nur zustimmende Erfahrungsberichte.',
                  choices: [
                    {
                      text: 'Bremse ziehen: Aktive Gegenbeweise (Falsifikation) anfordern und einen objektiven Benchmark durch unabhängige Fachleute verlangen.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Starke Korrektur! Du stoppst sowohl den Bestätigungsfehler als auch die Dunning-Kruger-Überschätzung.',
                      effects: { urteil: 25, ergebnis: 15 },
                    },
                    {
                      text: 'Durchwinken, damit das Meeting pünktlich endet.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Anker + Confirmation Bias + unreflektierte Überschätzung führen ins Desaster.',
                      effects: { urteil: -20, ergebnis: -25 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Bias-Audit mit Bestnote bestanden! Eigene Markt-Anker, aktive Falsifikation und realistische Metakognition haben Zeit, Geld und Nerven gerettet.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Teilerfolg! Du siehst, wie subtil Anker und einseitige Recherchen wirken, sobald man nicht bewusst gegensteuert.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Die unsichtbaren Magneten haben zugeschlagen! Merke: Eigener Anker vor dem Gespräch, immer Gegenbeweise suchen und bei neuen Themen externe Expertise prüfen.',
                  choices: [],
                },
              ],
              hints: ['Ignoriere fremde Startzahlen durch eigene Vergleichsdaten und prüfe jede Lieblings-Idee aktiv auf Widerlegung!'],
            },
          ],
        }),
      },
      {
        id: 'spcg-l9',
        title: 'Verlustaversion, Prospect Theory, Framing & Sunk-Cost-Fallacy',
        goal: 'Die Wertfunktion der Prospect Theory interpretieren, den Framing-Effekt im Labor selbst erleben und Sunk Costs mit der Null-Basis-Frage auflösen.',
        set: makeSet('spcg-l9-set', now, {
          kind: 'general',
          topic: 'Verlustaversion, Prospect Theory, Framing & Sunk-Cost-Fallacy',
          intro: '100 € zu verlieren schmerzt etwa doppelt so stark, wie 100 € zu gewinnen Freude macht. Diese eine Asymmetrie erklärt Werbetricks, Risiko-Umkehrungen und warum wir schlechte Filme bis zum Abspann schauen.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Die asymmetrische Waage',
            role: 'Verhaltensökonom:in',
            setting: 'Im Entscheidungs-Labor von Kahneman & Tversky testest du deine eigene Verlustaversion und entlarvst, wie bloße Wortwahl Entscheidungen umkehrt.',
            goal: 'Beherrsche die Wertfunktion, durchschaue Framing im Live-Experiment und befreie dich von versunkenen Kosten.',
          },
          hook: {
            title: 'Würdest du diese faire Münze werfen?',
            text: 'Jemand bietet dir einen absolut fairen 50/50-Münzwurf an: Bei **Zahl** verlierst du **100 €**. Bei **Kopf** gewinnst du **120 €**. Mathematisch liegt dein Erwartungswert bei **+10 € pro Wurf** — doch die meisten Menschen lehnen ab! Welchen Gewinn verlangen Menschen im Schnitt mindestens, um ein 50-%-Risiko von −100 € einzugehen?',
            analogy: 'Verluste brennen sich tiefer ins emotionale Gedächtnis als gleich große Gewinne.',
            check: {
              type: 'choice',
              q: 'Wie hoch muss der mögliche Gewinn bei einer 50/50-Wette gegen −100 € Verlust im Durchschnitt etwa sein, damit die meisten mitspielen?',
              options: ['Etwa +105 € (knapp über 100 €)', 'Etwa +200 € (rund doppelt so hoch wie der mögliche Verlust!)', 'Mindestens +1.000 €'],
              correct: 1,
              why: 'Studien zur **Verlustaversion** zeigen einen typischen Faktor von etwa **2 : 1** ($\\lambda \\approx 2$): Ein Verlust von 100 € schmerzt rund doppelt so stark wie ein Gewinn von 100 € freut!',
            },
          },
          glossary: [
            { term: 'Prospect Theory', def: 'Von Daniel Kahneman & Amos Tversky (1979) entwickelte Entscheidungstheorie (Wirtschafts-Nobelpreis 2002): Wir bewerten Veränderungen relativ zu einem Referenzpunkt, nicht absolute Endstände.', example: '1.000 € Bonus fühlen sich als Gewinn toll an — 1.000 € weniger als die erhofften 2.000 € schmerzen als Verlust.' },
            { term: 'Verlustaversion', def: 'Psychologische Asymmetrie, bei der Verluste etwa doppelt so stark gewichtet werden wie gleich große Gewinne.', example: 'Angst vor 50 € Verlust wiegt schwerer als Freude über 50 € Rabatt.' },
            { term: 'Framing-Effekt', def: 'Mathematisch identische Sachverhalte führen zu gegensätzlichen Entscheidungen, je nachdem ob sie als Gewinn oder als Verlust formuliert sind.', example: '„90 % fettfrei“ verkauft sich deutlich besser als „10 % Fett“.' },
            { term: 'Sunk-Cost-Fallacy', def: 'Trugschluss der versunkenen Kosten: Weiteres Festhalten an einer schlechten Option, nur weil man schon Geld, Zeit oder Mühe hineingesteckt hat.', example: 'Einen furchtbaren Film im Kino zu Ende leiden, „weil das Ticket 14 € gekostet hat“.' },
          ],
          bites: [
            {
              title: 'Prospect Theory & die S-förmige Wertfunktion',
              text: 'Die klassische Ökonomie nahm an, Menschen bewerteten nur ihren rationalen Gesamtnutzen. **Kahneman & Tversky (1979)** bewiesen mit der **Prospect Theory** drei reale Gesetze: **1. Referenzpunkt:** Wir bewerten *Veränderungen* (Gewinne/Verluste relativ zum Status quo), nicht Endvermögen. **2. Verlustaversion:** Die Wertkurve fällt im Verlustbereich rund **doppelt so steil** ab wie sie im Gewinnbereich steigt! **3. Abnehmende Sensitivität:** Der Unterschied zwischen 0 € und 100 € fühlt sich riesig an — der Unterschied zwischen 1.000 € und 1.100 € winzig.',
              analogy: 'Vom 0-€-Startpunkt aus spürst du jeden Euro Verlust wie einen steilen Abhang, während Gewinne deutlich flacher ansteigen.',
              takeaway: 'Entscheidungen kippen nicht nur an den Zahlen, sondern daran, wo unser Kopf den Referenzpunkt setzt.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was zeigt die steilere Kurve im linken (Verlust-)Bereich der Prospect-Theory-Wertfunktion?',
                options: [
                  'Dass Verluste Menschen völlig kalt lassen',
                  'Dass ein Verlust von 100 € psychologisch deutlich schmerzhafter wirkt als ein Gewinn von 100 € erfreulich wirkt',
                  'Dass Gewinne immer linear unendlich stark wachsen',
                ],
                correct: 1,
                why: 'Genau! Die steile Neigung im Verlustbereich bildet die Verlustaversion ($\\lambda \\approx 2$) grafisch ab.',
              },
            },
            {
              title: 'Live-Experiment: Framing-Effekt (Gewinn- vs. Verlust-Frame)',
              text: 'Weil Verluste doppelt schmerzen, passiert beim **Framing** etwas Verblüffendes (**Asiatische-Krankheit-Problem**, Tversky & Kahneman 1981): Wenn dieselbe Krise mit 600 Betroffenen als **Gewinn** formuliert wird („200 werden sicher gerettet“ vs. „1/3 Chance auf alle 600“), wählen über 70 % die **sichere Option** (*Risikoscheu bei Gewinnen*). Wird exakt derselbe Sachverhalt als **Verlust** formuliert („400 sterben sicher“ vs. „2/3 Chance auf 600 Tote“), wechseln über 70 % plötzlich zur **riskanten Zockerei** (*Risikofreude bei drohendem sicheren Verlust*)! Teste diesen Effekt sofort an dir selbst im Framing-Labor!',
              takeaway: 'Übersetze jedes wichtige Angebot aktiv in beide Frames („Wie viel behalte ich?“ UND „Wie viel verliere ich?“), bevor du wählst (**Reframing**)!',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Menschen verhalten sich im Gewinn-Frame typischerweise risikoscheu („sicheren Gewinn mitnehmen“), im mathematisch identischen Verlust-Frame dagegen risikofreudig („lieber zocken als einen sicheren Verlust akzeptieren“).',
                answer: true,
                why: 'Exakt! Diesen klassischen Präferenzwechsel hast du (oder viele andere) gerade im Framing-Labor gesehen.',
              },
            },
            {
              title: 'Besitztumseffekt & Sunk-Cost-Fallacy: Die Vergangenheit ist bezahlt',
              text: 'Direkte Kinder der Verlustaversion sind zwei Alltagsfallen: Beim **Besitztumseffekt** (*Endowment Effect*, Richard Thaler) verlangen Menschen für eine Kaffeetasse, die sie gerade erst geschenkt bekamen, plötzlich **doppelt so viel Geld** beim Verkauf wie andere bereit sind zu zahlen — denn Hergeben fühlt sich wie ein Verlust an! Und bei der **Sunk-Cost-Fallacy** werfen wir schlechtem Geld gutes hinterher: Wir bleiben in kaputten Projekten, zähen Büchern oder teuren Fehlentscheidungen, „weil wir schon so viel investiert haben“. Gegenmittel ist die **Null-Basis-Frage**: *Wenn ich heute bei Null stünde und noch nichts investiert hätte — würde ich dieses Projekt mit dem Wissen von heute neu starten?*',
              contrast: {
                myth: '„Wenn ich das Projekt jetzt abbreche, waren die letzten 100 Arbeitsstunden umsonst!“',
                reality: 'Die 100 Stunden sind **in jedem Fall** vergangen — ob du abbrichst oder weitermachst! Die einzige freie Wahl lautet: Willst du die **nächsten** 100 Stunden sinnvoll nutzen oder ebenfalls verbrennen?',
                why: 'Vergangene Kosten sind irreversibel; nur zukünftige Kosten und zukünftiger Nutzen dürfen zählen.',
              },
              takeaway: 'Sunk Costs sind schon bezahlt! Nutze die Null-Basis-Frage, um mutig die Reißleine zu ziehen.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Du hast 45 € für ein Konzertticket bezahlt. Am Abend hast du Fieber und draußen stürmt es. Welche Überlegung ist frei von der Sunk-Cost-Fallacy?',
                options: [
                  '„Ich muss unbedingt hingehen, sonst habe ich die 45 € zum Fenster rausgeworfen!“',
                  '„Die 45 € sind ohnehin weg — entscheidend ist nur, ob es mir heute Abend im warmen Bett oder frierend mit Fieber im Stadion besser geht.“',
                  '„Ich kaufe noch ein zweites Ticket, damit sich der Aufwand lohnt.“',
                ],
                correct: 1,
                why: 'Genau! Die 45 € sind versunkene Kosten; rational zählt allein dein zukünftiges Wohlbefinden heute Abend.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die S-förmige Wertfunktion der Prospect Theory: steiler Verlust-Abfall links vom Referenzpunkt, flacherer Gewinn-Anstieg rechts.',
              diagram: {
                type: 'axes',
                title: 'Wertfunktion der Prospect Theory',
                x: 'Verlust ← Referenzpunkt → Gewinn',
                y: 'Subjektiver Wert (Schmerz / Freude)',
                shape: 's-kurve',
                label: 'Verlust wiegt ~2× stärker',
                marks: [
                  { at: 0.2, label: 'Steiler Verlust-Schmerz' },
                  { at: 0.5, label: 'Referenzpunkt (0)' },
                  { at: 0.82, label: 'Abflachender Gewinn' },
                ],
              },
            },
            {
              caption: 'Sunk-Cost-Falle vs. rationale Entscheidung: Vergangenheit gehört nicht in die Waagschale der Zukunft.',
              diagram: {
                type: 'balance',
                title: 'Sunk-Cost-Check: Was zählt wirklich?',
                left: { label: 'Versunkene Kosten (ignorieren)', items: ['Bereits gezahltes Geld', 'Vergangene Stunden', 'Stolz auf alten Plan'], weight: 2 },
                right: { label: 'Zukunft (entscheidend!)', items: ['Künftiger Nutzen', 'Künftige Kosten', 'Bessere Alternativen'], weight: 8 },
                fulcrum: 'Null-Basis-Frage',
              },
            },
          ],
          example: {
            problem: 'Ein Entwicklerteam hat bereits 8 Monate und 90.000 € in eine eigene Chat-App gesteckt. Ein frischer Markttest zeigt: Ein kostenloser Standard-Dienst löst das Problem besser, und Fertigstellung plus Wartung würden weitere 120.000 € kosten. Die Leitung sagt: „Abbruch bedeutet 90.000 € Verlust!“ Löse das Dilemma mit Prospect Theory & Reframing.',
            steps: [
              'Sunk Costs isolieren: Die 90.000 € und 8 Monate sind unwiederbringlich weg — egal, was das Team ab morgen tut.',
              'Verlust-Frame entlarven: „Abbruch = 90.000 € Verlust“ triggert die Verlustaversion und verleitet zum riskanten Weiterzocken.',
              'Reframing + Null-Basis-Frage: „Würden wir heute freiwillig 120.000 € für eine App ausgeben, die schwächer ist als die kostenlose Alternative?“ → klares Nein! Umformulierung als Gewinn: „Durch den Wechsel **sparen wir ab heute 120.000 €** und Monate an Wartungszeit!“',
            ],
            answer: 'Sofortiger Wechsel zur besseren Alternative — der Abbruch rettet 120.000 € zukünftige Mittel statt 90.000 € „zu verlieren“.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum zögern Führungskräfte bei solchen Projekten oft so extrem, die Reißleine zu ziehen?',
              options: [
                'Weil ein Abbruch den Verlust sofort „realisiert“ (Verlustaversion + Sunk Costs), während Weiterlaufen die Hoffnung am Leben hält',
                'Weil sie die Zahl 120.000 nicht addieren können',
              ],
              correct: 0,
              explain: 'In der Verlustzone gehen Menschen oft hohe Risiken ein, nur um einen sicheren Verlust nicht eingestehen zu müssen.',
            },
            whatIf: {
              question: 'Wie schützt man Teams schon beim Projektstart vor Sunk-Cost-Eskalation?',
              answer: 'Durch **Kill Criteria** vorab: Bevor Geld fließt, schriftlich festlegen („Wenn nach 8 Wochen weniger als 20 % der Testnutzer aktiv bleiben, stoppen wir automatisch“).',
            },
          },
          labs: [
            {
              type: 'psychLab',
              mode: 'bias',
              preset: 'framing',
              experiment: 'Framing-Effekt',
              ask: 'Absolviere beide Szenario-Paare (Medizinische Krise & Projekt-Budget) ehrlich nach Bauchgefühl und prüfe danach, ob der Wechsel vom Gewinn- zum Verlust-Frame deine Entscheidung umgedreht hat!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'estimate',
              afterBite: 0,
              prompt: 'Laut Prospect Theory (Kahneman & Tversky) wiegt ein Verlust psychologisch deutlich schwerer als ein gleich großer Gewinn. Bei wie viel **Prozent** (100 % = gleich stark, 200 % = doppelt so stark) liegt der klassische Richtwert der Verlustaversion?',
              min: 100,
              max: 400,
              step: 10,
              unit: '%',
              answer: 200,
              tolerance: 30,
              hints: ['Denke an den fairen 50/50-Münzwurf gegen −100 €: Wie viel Gewinn wollen Menschen im Schnitt?'],
              explain: 'Der klassische empirische Richtwert liegt bei rund **200 %** (Verlustaversions-Faktor $\\lambda \\approx 2$).',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              sourceTitle: 'Interne Verkaufs- und Projekt-Notiz',
              prompt: 'Seziere die Notiz! Markiere die Stellen für **Verlust-Frame**, **Sunk-Cost-Fallacy** und **Besitztumseffekt**.',
              tags: [
                { id: 'loss', label: 'Verlust-Frame', color: '#e11d48' },
                { id: 'sunk', label: 'Sunk-Cost-Fallacy', color: '#d97706' },
                { id: 'endow', label: 'Besitztumseffekt', color: '#7c3aed' },
              ],
              markup:
                'Abo-Angebot: „[[Wenn du dein kostenloses Testpaket heute nicht verlängerst, verlierst du alle deine bereits freigeschalteten Profi-Vorlagen unwiderruflich!|loss|Drohender Verlust statt neutraler Vorteil aktiviert Verlustaversion]]“ — und genau deshalb [[fällt es den Kunden so schwer, das bereits „eigene“ Paket wieder herzugeben, obwohl sie es neu gar nicht für diesen Preis kaufen würden|endow|Was man kurz besitzt, wird sofort höher bewertet (Endowment Effect)]]. Intern meint der Manager: „[[Wir müssen die alte Software unbedingt weiterpflegen, schließlich haben wir in den letzten drei Jahren schon 200.000 Euro hineingesteckt|sunk|Vergangene Ausgaben diktieren Zukunftsentscheidung]].“',
              hints: ['Drohender Verlust = Verlust-Frame; „eigenes“ nicht hergeben wollen = Besitztumseffekt; „schon investiert“ = Sunk-Cost-Fallacy.'],
              explain: 'Kostenlose Testmonate kombinieren geschickt Besitztumseffekt und Verlust-Frame — genau wie alte Investments die Sunk-Cost-Falle speisen.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den verhaltensökonomischen Denkfehler in dieser Alltagsentscheidung.',
              context: 'Mila hat ein 400-Seiten-Sachbuch gekauft, merkt aber nach 90 Seiten, dass es veraltet und zäh geschrieben ist.',
              steps: [
                'Mila hat 24 € für das Buch bezahlt und bereits 3 Stunden darin gelesen.',
                'Auf ihrem Nachttisch liegt ein deutlich besseres, aktuelles Buch zu demselben Thema.',
                'Mila denkt: „Ich muss das alte Buch jetzt erst zu Ende lesen, sonst waren meine 24 € und die 3 Stunden völlig umsonst!“',
                'Nach der Null-Basis-Frage sollte sie nur vergleichen, welches Buch ihr für die nächsten 6 Lese-Stunden mehr bringt.',
              ],
              errorIndex: 2,
              fixes: [
                'Sunk-Cost-Fallacy! Die 24 € und 3 Stunden sind in jedem Fall vergangen — Weiterlesen „rettet“ sie nicht, sondern opfert zusätzlich noch die nächsten 6 wertvollen Stunden!',
                'Bücher unter 30 € lösen keinen Ankereffekt aus.',
                'Man darf niemals zwei Bücher gleichzeitig besitzen.',
              ],
              correctFix: 0,
              hints: ['Werden die 24 € erstattet, wenn sie sich durch die restlichen 310 Seiten quält?'],
              explain: 'Abbrechen ist kein Versagen — es ist der kluge Schutz deiner zukünftigen Zeit.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Aussage dem passenden Effekt aus der Prospect Theory zu.',
              groups: ['Gewinn-Frame (risikoscheu)', 'Verlust-Frame (risikofreudig)', 'Besitztumseffekt', 'Sunk-Cost-Fallacy'],
              items: [
                { text: '„92 % Überlebensrate bei der Operation“ überzeugt Patienten viel stärker als „8 % Sterblichkeitsrate“.', group: 0 },
                { text: 'Um einen drohenden sicheren Verlust von 400 € abzuwenden, riskiert jemand lieber eine 2/3-Chance auf 600 € Totalverlust.', group: 1 },
                { text: 'Jemand verlangt für sein gebrauchtes Konzertticket 150 €, obwohl er selbst höchstens 80 € dafür bezahlen würde.', group: 2 },
                { text: 'Ein Verein renoviert ein marodes Gebäude immer teurer weiter, „weil man schon so viele Spenden reingesteckt hat“.', group: 3 },
              ],
              hints: ['Positiv verpackt = Gewinn-Frame; Zocken gegen sicheren Verlust = Verlust-Frame; eigenes Gut überbewerten = Besitztumseffekt; alte Kosten = Sunk Cost.'],
              explain: 'Alle vier Phänomene folgen direkt aus dem Referenzpunkt und der asymmetrischen Verlustaversion.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Dein Team steht vor drei kniffligen Weichenstellungen unter Verlustaversion, Framing-Druck und Sunk Costs. Steuere souverän!',
              start: 's1',
              meters: [
                { id: 'rational', label: 'Entscheidungs-Klarheit', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'wert', label: 'Zukunfts-Nutzen', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Dein Team arbeitet seit 5 Monaten an Funktion A. Neue Nutzerdaten zeigen eindeutig: Nur 3 % wollen Funktion A, aber 75 % brauchen dringend Funktion B. Ein Kollege warnt: „Wenn wir wechseln, schmeißen wir 5 Monate Arbeit weg!“',
                  choices: [
                    {
                      text: 'Die Null-Basis-Frage stellen („Wenn wir heute neu starteten — A oder B?“), die 5 Monate als bezahltes Lehrgeld verbuchen und sofort auf Funktion B schwenken.',
                      next: 's2_pivot',
                      score: 2,
                      feedback: 'Glasklar! Du trennst versunkene Vergangenheit von zukünftigem Wert und reframe-st die 5 Monate als Lernerfahrung.',
                      effects: { rational: 25, wert: 30 },
                    },
                    {
                      text: 'Funktion A erst noch 4 Monate fertigbauen, „damit die bisherige Arbeit nicht umsonst war“.',
                      next: 's2_sunk',
                      score: 0,
                      feedback: 'Volle Sunk-Cost-Falle! Du wirfst 4 weitere gute Monate einer verlorenen Idee hinterher.',
                      effects: { rational: -20, wert: -25 },
                    },
                  ],
                },
                {
                  id: 's2_pivot',
                  text: 'Funktion B wird ein Erfolg! Jetzt bietet dir ein Anbieter zwei Zahlungspläne an. Plan 1 wirbt: „Vermeide 120 € Verlust pro Jahr durch sofortige Bindung!“ Plan 2 ist flexibel monatlich kündbar. Wie prüfst du objektiv?',
                  choices: [
                    {
                      text: 'Reframing anwenden: Beide Pläne in neutralen Gesamtkosten pro Jahr plus Kündigungsrisiko nebeneinanderrechnen — unabhängig vom Verlust-Slogan.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Perfekt! Durch neutrales Umformulieren (Reframing) verliert die Verlust-Verpackung ihre hypnotische Wirkung.',
                      effects: { rational: 25, wert: 20 },
                    },
                    {
                      text: 'Sofort den Jahresvertrag unterschreiben, nur um das schmerzhafte Gefühl eines „120-€-Verlusts“ zu vermeiden.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Der Verlust-Frame hat deine Entscheidung getrieben, ohne dass du die Flexibilität bewertet hast.',
                      effects: { rational: -15, wert: -10 },
                    },
                  ],
                },
                {
                  id: 's2_sunk',
                  text: 'Nach 2 weiteren Monaten ist Funktion A immer noch unbeliebt, und das Geld wird knapp. Ein Berater schlägt vor, das restliche Budget auf eine riskante „Alles-oder-Nichts“-Werbekampagne zu setzen, um den sicheren Verlust doch noch abzuwenden.',
                  choices: [
                    {
                      text: 'Erkennen, dass du gerade im Verlust-Frame ins Zocken gerätst! Notbremse ziehen, Restbudget sichern und endlich auf Funktion B umsteuern.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Späte, aber starke Rettung! Du hast die Risikofreude im Verlustbereich rechtzeitig durchschaut.',
                      effects: { rational: 25, wert: 20 },
                    },
                    {
                      text: 'All-in gehen — einen sicheren Verlust eingestehen tut einfach zu weh!',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Doppelter Prospect-Theory-Crash: erst Sunk Costs, dann verzweifeltes Zocken in der Verlustzone.',
                      effects: { rational: -25, wert: -30 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Meisterhaft gesteuert! Mit Null-Basis-Frage und neutralem Reframing hast du Verlustaversion, Framing und Sunk Costs vollständig entschärft.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Solide Entscheidung! Du siehst deutlich, wie stark Verlust-Formulierungen und versunkene Kosten an unserem Bauchgefühl ziehen.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'In der Verlust-Spirale gefangen! Merke: Vergangene Kosten sind weg, und Verlust-Frames locken in schlechte Risiken — immer neutral reframen!',
                  choices: [],
                },
              ],
              hints: ['Nutze die Null-Basis-Frage gegen Sunk Costs und übersetze Verlust-Slogans in nüchterne Gesamtzahlen (Reframing).'],
            },
          ],
        }),
      },
    ],
    test: makeSet('spcg-st3-test', now, {
      kind: 'general',
      topic: 'Stufentest: Heuristiken, Biases & Prospect Theory',
      intro: 'Prüfe, ob du Verfügbarkeit, Linda-Problem, Basisraten, Anker, Confirmation Bias, Dunning-Kruger, Verlustaversion, Framing und Sunk Costs sicher beherrschst.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes Beispiel dem präzisen psychologischen Effekt aus Stufe 3 zu.',
          groups: ['Konjunktionsfehlschluss', 'Ankereffekt', 'Confirmation Bias', 'Sunk-Cost-Fallacy'],
          items: [
            { text: '„Anna ist Lehrerin UND spielt Cello“ für wahrscheinlicher halten als „Anna ist Lehrerin“', group: 0 },
            { text: 'Eine schlecht laufende Mitgliedschaft nicht kündigen, weil man schon 300 € Aufnahmegebühr bezahlt hat', group: 3 },
            { text: 'Nach dem Sehen einer 900-€-Uhr im Schaufenster die 390-€-Uhr daneben spontan für günstig halten', group: 1 },
            { text: 'In einer Debatte ausschließlich Quellen anklicken, die die eigene Anfangsmeinung stützen', group: 2 },
          ],
          hints: ['A UND B > A = Konjunktionsfehlschluss; alte Gebühr = Sunk Cost; Preisvergleich = Anker; einseitige Quellen = Confirmation Bias.'],
        },
        {
          type: 'annotate',
          mode: 'mark',
          sourceTitle: 'Werbe- und Entscheidungs-Analyse',
          prompt: 'Markiere in diesem kurzen Text die Stellen für **Verfügbarkeitsheuristik**, **Verlust-Frame** und **Basisratenvernachlässigung**.',
          tags: [
            { id: 'avail', label: 'Verfügbarkeitsheuristik', color: '#0284c7' },
            { id: 'loss', label: 'Verlust-Frame', color: '#e11d48' },
            { id: 'base', label: 'Basisratenvernachlässigung', color: '#7c3aed' },
          ],
          markup:
            '[[Gestern lief eine dramatische Reportage über einen seltenen Blitzschlag — deshalb traue ich mich bei leichtem Regen kaum noch vor die Tür|avail|Einzelnes dramatisches Medienbild verzerrt Risikogefühl]]. Dabei zeigt mein neuer Wetter-Detektor mit 90 % Genauigkeit heute Gefahr an — [[also besteht bei diesem extrem seltenen Phänomen bestimmt zu 90 % akute Lebensgefahr|base|Ignoriert die winzige Grundhäufigkeit (Prävalenz) des Ereignisses]]. Und der Hersteller warnt: [[Wer heute kein Pro-Abo abschließt, verliert sofort seinen persönlichen Schutzschild!|loss|Verlust-Formulierung triggert Verlustaversion]]',
          hints: ['Reportage-Bild = Verfügbarkeit; 90-%-Test ohne Grundhäufigkeit = Basisrate; „verliert sofort“ = Verlust-Frame.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Darstellung des Dunning-Kruger-Effekts und von Wasons 2-4-6-Test.',
          steps: [
            'Bei Wasons 2-4-6-Aufgabe neigen die meisten Menschen dazu, nur bestätigende Folgen wie 8-10-12 zu testen statt Gegenbeispiele.',
            'Aktive Falsifikation (z. B. 1-2-9 testen) hilft, falsche enge Hypothesen rasch zu entlarven.',
            'Beim Dunning-Kruger-Effekt überschätzen Menschen mit wenig Fachwissen ihre eigene Leistung relativ am stärksten, weil ihnen die Metakognition fehlt.',
            'Laut den Originaldaten von Kruger & Dunning (1999) glauben blutige Anfänger im Schnitt sogar, sie seien absolut kompetenter als die besten Top-Experten des jeweiligen Fachs.',
          ],
          errorIndex: 3,
          fixes: [
            'Internet-Mythos! In den Originaldaten überschätzen Anfänger sich zwar stark relativ zu ihrer echten Leistung, schätzen sich absolut aber meist immer noch etwas niedriger ein als echte Spitzen-Expert:innen!',
            'Wasons Aufgabe prüfte das Kurzzeitgedächtnis für Farben.',
            'Falsifikation bedeutet, immer nur zustimmende Beispiele zu sammeln.',
          ],
          correctFix: 0,
          hints: ['Erinnere dich an den Mythos-Check zur „Mount-Stupid“-Grafik in Lektion 8!'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige den Kern der Prospect Theory (Kahneman & Tversky).',
          text: 'Nach der Prospect Theory bewerten Menschen Ergebnisse relativ zu einem {{1}}; wegen der {{2}} schmerzt ein Verlust dabei rund doppelt so stark wie ein gleich großer Gewinn erfreut.',
          gaps: [['Referenzpunkt'], ['Verlustaversion']],
          distractors: ['Gestaltgesetz', 'Falsifikation'],
          hints: ['Startpunkt / Status quo = Referenzpunkt; 2:1-Asymmetrie = Verlustaversion.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Gegenmaßnahmen wirken nachweislich gegen die Biases aus Stufe 3?',
          options: [
            'Die Null-Basis-Frage stellen, um Sunk Costs konsequent auszublenden',
            'Wahrscheinlichkeiten bei seltenen Ereignissen in natürlichen Häufigkeiten („von 1.000 Personen“) durchrechnen',
            'Entscheidungen bewusst vom Verlust- in den Gewinn-Frame und zurück übersetzen (Reframing)',
            'In Verhandlungen das erstbeste hohe Angebot als fairen Ausgangspunkt akzeptieren, um Zeit zu sparen',
          ],
          correct: [0, 1, 2],
          hints: ['Welcher Punkt überlässt dem Gegenüber widerstandslos den Anker?'],
        },
      ],
    }),
    project: {
      title: 'Praxis-Projekt: Dein Bias-Tagebuch & persönlicher Debiasing-Kompass',
      brief: 'Sammle innerhalb einer Woche drei echte Alltagsmomente (Werbung, Nachrichten, Kauf- oder Projektentscheidung), in denen du kognitive Verzerrungen aus Stufe 3 beobachtest, und entschärfe sie methodisch.',
      steps: [
        'Fall 1 (Wahrscheinlichkeit/Risiko): Finde eine Schlagzeile oder ein Alltagsrisiko mit Verfügbarkeitsheuristik oder fehlender Basisrate und rechne die echte Grundhäufigkeit in natürlichen Zahlen nach.',
        'Fall 2 (Anker oder Confirmation Bias): Analysiere eine Preisverhandlung, Rabatt-Aktion oder Meinungssuche — setze einen eigenen unabhängigen Referenzwert oder formuliere einen echten Falsifikations-Test.',
        'Fall 3 (Framing oder Sunk Cost): Wähle eine laufende Verpflichtung (Abo, Buch, Projekt, Kauf) und wende sowohl Reframing (Gewinn-/Verlust-Umkehr) als auch die Null-Basis-Frage an.',
        'Formuliere deinen 4-Punkte-Debiasing-Kompass für künftige Entscheidungen über 100 € oder 5 Stunden Zeitaufwand.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Basisrate bzw. Verfügbarkeit an einem realen Beispiel sauber mit Zahlen korrigiert', points: 3 },
        { criterion: 'Anker oder Confirmation Bias identifiziert und mit eigenem Anker bzw. Falsifikation gekontert', points: 3 },
        { criterion: 'Reframing und Null-Basis-Frage konkret auf eine echte Sunk-Cost- oder Framing-Situation angewendet', points: 2 },
        { criterion: 'Kompakter, alltagstauglicher 4-Punkte-Kompass formuliert', points: 2 },
      ],
      solution:
        'Beispiel-Tagebuch:\n1. Verfügbarkeit & Basisrate: Ein News-Clip berichtete dramatisch über einen einzelnen Zwischenfall im Bahnverkehr. Realitäts-Check: Auf 1 Milliarde Personenkilometer ist die Bahn statistisch über 10-mal sicherer als der PKW.\n2. Anker & Confirmation Bias: Ein Online-Shop strich „UVP 299 €“ durch und bot Kopfhörer für „179 €“ an. Gegenmaßnahme: Preisvergleichsportal geöffnet (echter Marktpreis lag bei 149 €) und gezielt nach den drei häufigsten 2-Sterne-Kritiken (Falsifikation) gesucht.\n3. Sunk Cost & Reframing: Ich bezahlte seit 7 Monaten ein Fitness-Add-on (15 €/Monat), das ich nie nutzte. Null-Basis-Frage: „Würde ich es heute neu abschließen?“ → Nein! Reframing: „Mit 2 Minuten Kündigung gewinne ich 180 € pro Jahr zurück.“ Sofort gekündigt.\n4. Mein 4-Punkte-Kompass: (1) Erst Basisrate in natürlichen Zahlen prüfen; (2) Eigenen Markt-Anker vor jedem Deal recherchieren; (3) Mindestens 2 starke Gegenargumente lesen; (4) Bei alten Investments strikt die Null-Basis-Frage anwenden.',
    },
  };

  // =========================================================================
  // STUFE 4: Logisches & Kritisches Denken im Alltag
  // =========================================================================
  const s4: Stage = {
    id: 'spcg-st4',
    name: 'Stufe 4: Logisches & Kritisches Denken im Alltag',
    goal: 'Scheinargumente treffsicher sezieren, statistische Täuschungen in Medien durchschauen und mit Pre-Mortem, Steelmanning und probabilistischem Denken bessere Entscheidungen treffen.',
    sheet: `# Kognitive Psychologie Stufe 4 – Spickzettel

- **Logische Fehlschlüsse & Scheinargumente entlarven:**
  - **Strohmann (Straw Man):** Die Aussage der Gegenseite übertreiben oder verzerren und dann diese Karikatur angreifen. *Konter:* „Das habe ich so nicht gesagt — meine echte Position ist …“
  - **Ad hominem:** Die Person (Alter, Motiv, Charakter) angreifen statt ihr Argument zu widerlegen. *Konter:* „Zurück zur Sache: Welcher Beleg widerlegt mein Argument?“
  - **Falsches Dilemma:** Künstliche Entweder-oder-Falle („Entweder Maßnahme X oder Totalabsturz“), die mittlere Lösungen ausblendet.
  - **Korrelation ≠ Kausalität:** Zwei Größen laufen parallel (z. B. Eisverkauf & Sonnenbrand), weil eine **Drittvariable (Confounder)** beide antreibt (Sommerhitze) oder umgekehrte Kausalität vorliegt.
- **Statistik- & Medienkompetenz im Kopf:**
  - **Survivorship Bias (Abraham Wald):** Wir sehen nur die „Überlebenden“ (zurückgekehrte Flugzeuge, erfolgreiche Gründer) und vergessen den riesigen Friedhof der Ausgeschiedenen!
  - **Relative vs. absolute Risiken (Gigerenzer):** „+100 % höheres Risiko!“ klingt dramatisch, kann aber absolut nur von **1 auf 2 Fälle pro 1.000 Personen** bedeuten (+0,1 Prozentpunkte). Immer nach der **absoluten Basis** fragen!
  - **Simpson-Paradoxon:** Ein Trend kann in jeder einzelnen Teilgruppe in eine Richtung zeigen — und sich in der zusammengefassten Gesamtsumme komplett umkehren, wenn Gruppengrößen/Schweregrade ungleich verteilt sind!
- **Werkzeuge für überlegene Entscheidungen:**
  - **Pre-Mortem (Gary Klein):** Vor dem Start so tun, als sei das Projekt in einem Jahr krachend gescheitert — und alle Ursachen jetzt schon entschärfen!
  - **Checklisten (Atul Gawande):** Entlasten das Arbeitsgedächtnis und verhindern Routine-Blindheit unter Stress.
  - **Steelmanning:** Das stärkste mögliche Argument der Gegenseite formulieren, bevor man widerspricht.
  - **Probabilistisches Denken & Anti-Resulting (Annie Duke):** In Wahrscheinlichkeiten denken („70 % Chance“), **Außenperspektive (Basisraten)** nutzen und gute Entscheidungsqualität von zufälligem Glück/Pech im Ergebnis trennen!`,
    lessons: [
      {
        id: 'spcg-l10',
        title: 'Logische Fehlschlüsse & Scheinargumente entlarven',
        goal: 'Strohmann, Ad hominem, Falsches Dilemma und Scheinkausalität (Korrelation ≠ Kausalität) in echten Texten markieren, entschärfen und sachlich umformulieren.',
        set: makeSet('spcg-l10-set', now, {
          kind: 'general',
          topic: 'Logische Fehlschlüsse: Strohmann, Ad hominem, Falsches Dilemma & Scheinkausalität',
          intro: 'In hitzigen Debatten, Talkshows und Kommentarspalten gewinnen oft nicht die besten Belege, sondern die lautesten Scheinargumente. Schärfe jetzt deinen Röntgenblick für faule Logik!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Der Debatten-Sezierer',
            role: 'Faktenchecker:in & Logik-Coach',
            setting: 'Du analysierst einen aufgeheizten Debattenbeitrag zur Verkehrspolitik und eine fragwürdige Gesundheits-Schlagzeile — und zerlegst jedes Scheinargument sauber.',
            goal: 'Markiere Fehlschlüsse präzise im Text, formuliere sie fair um und bleib in einer Live-Debatte glasklar.',
          },
          glossary: [
            { term: 'Strohmann-Argument', def: 'Die Position der Gegenseite wird absichtlich oder unbewusst verzerrt/überzogen dargestellt, um sie leichter angreifen zu können.', example: 'A: „Wir sollten den Zucker in Softdrinks senken.“ → B: „Du willst den Leuten also jede Lebensfreude verbieten!“' },
            { term: 'Ad hominem', def: 'Angriff auf Person, Charakter, Alter oder Herkunft des Sprechers anstelle einer sachlichen Prüfung seines Arguments.', example: '„Du bist erst 21, also hast du gar kein Recht, über Rentenmathematik mitzureden.“' },
            { term: 'Falsches Dilemma', def: 'Künstliche Reduktion auf nur zwei extreme Optionen, obwohl vernünftige Mittelwege oder weitere Alternativen existieren.', example: '„Entweder wir schaffen alle Regeln sofort ab, oder die Wirtschaft bricht morgen zusammen!“' },
            { term: 'Drittvariable (Confounder)', def: 'Ein verborgener dritter Faktor, der zwei andere Größen gleichzeitig beeinflusst und dadurch eine direkte Ursache-Wirkung-Beziehung vortäuscht.', example: 'Schuhgröße und Leseleistung korrelieren bei Kindern — Confounder ist schlicht das Alter!' },
          ],
          bites: [
            {
              title: 'Angriff statt Argument: Strohmann & Ad hominem',
              text: 'Ein faires Argument greift die **Begründung** der Gegenseite an. Zwei der häufigsten Foulspiele weichen genau davor aus: Beim **Strohmann** (*Straw Man*) baut man eine übertriebene Pappfigur der Gegenthese („Du willst also alle Autos sofort verschrotten!“), statt auf den tatsächlichen Vorschlag („Eine Tempo-30-Zone vor der Grundschule“) einzugehen. Beim **Ad hominem** attackiert man die **Person** („Du fährst selbst ein altes Auto, also ist dein Vorschlag Unsinn!“). Wichtig: Selbst wenn eine Person unsympathisch oder inkonsequent ist (*Tu quoque*), bleibt die sachliche Richtigkeit eines Rechen- oder Studienbelegs davon logisch unabhängig!',
              analogy: 'Beim Strohmann boxt jemand gegen eine Vogelscheuche neben dem Ring und feiert sich als Sieger; beim Ad hominem beleidigt er den Schiedsrichter statt den Ball zu spielen.',
              takeaway: 'Trenne strikt **Wer spricht** von **Was sind die Belege** — und korrigiere jeden Strohmann ruhig auf deine echte Aussage zurück.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Person A sagt: „Wir sollten prüfen, ob unsere Meetings 30 statt 60 Minuten dauern können.“ Person B antwortet: „Typisch — du willst also jegliche Teamkommunikation abschaffen und alle isolieren!“ Welcher Fehlschluss liegt vor?',
                options: [
                  'Strohmann-Argument (Verzerrung ins Extreme)',
                  'Korrelation ≠ Kausalität',
                  'Basisratenvernachlässigung',
                ],
                correct: 0,
                why: 'Genau! Person B macht aus „kürzere Meetings prüfen“ die extreme Karikatur „jegliche Kommunikation abschaffen“.',
              },
            },
            {
              title: 'Falsches Dilemma, Dammbruch & Autoritäts-Falle',
              text: 'Noch raffinierter sind strukturelle Denkfehler: Das **Falsche Dilemma** (*False Dichotomy*) zwingt dich in eine Schwarz-Weiß-Wahl („Entweder du unterstützt mein Gesetz zu 100 %, oder dir ist die Sicherheit egal!“) und versteckt alle sinnvollen Mittelwege. Das **Dammbruch-Argument** (*Slippery Slope*) behauptet ohne Beleg eine unvermeidliche Katastrophenkette („Wenn wir heute Homeoffice am Freitag erlauben, arbeitet in einem Jahr niemand mehr!“). Und beim **falschen Autoritätsargument** wird Prominenz statt echter Fachexpertise zitiert (z. B. ein Filmstar als „Beweis“ für ein Medikament).',
              takeaway: 'Sobald jemand „Entweder … oder …!“ ruft, lautet deine beste Gegenfrage sofort: *„Welche dritte, vierte oder mittlere Lösung gibt es noch?“*',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die Aussage „Entweder wir verdoppeln sofort das Werbebudget, oder unser Unternehmen geht noch dieses Jahr pleite“ ist ein typisches Falsches Dilemma.',
                answer: true,
                why: 'Richtig! Sie blendet alle anderen realistischen Optionen aus (z. B. gezielte Kampagnen-Optimierung, Produktverbesserung, schrittweiser Test).',
              },
            },
            {
              title: 'Korrelation ≠ Kausalität: Drittvariablen & Post-hoc-Falle',
              text: 'Wenn zwei Dinge zusammen auftreten, schreit System 1 sofort „Ursache und Wirkung!“. Doch eine starke **Korrelation** beweist noch **keine Kausalität**. Drei alternative Erklärungen musst du immer mitprüfen: **1. Drittvariable (Confounder):** In Monaten mit hohem Eisverkauf steigen die Sonnenbrände — nicht weil Eis die Haut verbrennt, sondern wegen der Sommerhitze! **2. Umgekehrte Kausalität:** Haben Städte mit mehr Feuerwehrleuten größere Brände, weil Feuerwehrleute Feuer legen — oder schickt man einfach bei großen Bränden mehr Feuerwehrleute? **3. Zufall / Post hoc ergo propter hoc** („Danach, also deswegen“): Dass die Erkältung nach einem teuren Spezialtee abklang, liegt oft schlicht am natürlichen Verlauf des Immunsystems.',
              contrast: {
                myth: '„Die Studie fand einen klaren statistischen Zusammenhang ($r = 0{,}75$) zwischen Kaffeekonsum und Produktivität — also macht Kaffee nachweislich produktiver!“',
                reality: 'Eine reine Beobachtungs-Korrelation kann nicht ausschließen, dass produktive Menschen schlicht mehr arbeiten und deshalb mehr Kaffee trinken (umgekehrte Kausalität) oder andere Faktoren (Alter, Beruf) wirken. Echte Kausalität prüfen erst **randomisierte Kontrollstudien (RCTs)**!',
                why: 'Korrelation ist ein guter Start-Hinweis für Forschung — aber niemals allein ein Kausalbeweis.',
              },
              takeaway: 'Siehst du „X hängt mit Y zusammen“, frag immer zuerst nach Drittvariablen (Confoundern), umgekehrter Richtung und Kontrollgruppe!',
              check: {
                type: 'choice',
                q: 'Eine Studie zeigt: Kinder, in deren Elternhaus mehr als 100 Bücher stehen, erzielen im Schnitt bessere Schulnoten. Warum darf man daraus nicht blind schließen, dass bloßes Kaufen von 100 Büchern automatisch die Noten hebt?',
                options: [
                  'Weil Drittvariablen (Confounder) wie Bildungsnähe, Vorlesezeit und Einkommen der Eltern sowohl die Bücherzahl als auch die Schulnoten beeinflussen können',
                  'Weil 100 Bücher zu schwer für ein Regal sind',
                  'Weil Schulnoten niemals mit Lesen zusammenhängen',
                ],
                correct: 0,
                why: 'Exakt! Die Bücherzahl ist hier vor allem ein Indikator für verborgene Drittvariablen (Confounder) im häuslichen Umfeld.',
              },
            },
          ],
          figures: [
            {
              caption: 'Sachliches Gegenargument vs. die zwei häufigsten rhetorischen Foulspiele.',
              diagram: {
                type: 'compare',
                title: 'Fair debattieren vs. Scheinargumente',
                columns: [
                  { title: 'Faires Sachargument', items: ['Greift Belege & Logik an', 'Gibt Gegenthese präzise wieder', 'Prüft Mittelwege & Alternativen'] },
                  { title: 'Strohmann & Ad hominem', items: ['Verzerrt Aussage ins Extreme', 'Attackiert Charakter oder Alter', 'Lenkt von fehlenden Belegen ab'] },
                ],
              },
            },
            {
              caption: 'Kompakter Entlarvungs-Spickzettel für vier häufige Fehlschlüsse.',
              diagram: {
                type: 'table',
                title: 'Fehlschlüsse erkennen & kontern',
                headers: ['Fehlschluss', 'Warnsignal', 'Ruhige Konterfrage'],
                rows: [
                  ['Strohmann', '„Du willst also alles verbieten!“', '„Wo genau habe ich das gesagt?“'],
                  ['Ad hominem', '„Du bist zu jung / befangen!“', '„Welches Sachargument widerspricht den Daten?“'],
                  ['Falsches Dilemma', '„Entweder X oder Untergang!“', '„Welche dritte Option übersehen wir?“'],
                  ['Scheinkausalität', '„X korreliert, also bewirkt X Y!“', '„Welche Drittvariable könnte beides treiben?“'],
                ],
              },
            },
          ],
          example: {
            problem: 'In einer Kommentarspalte schreibt jemand über einen Vorschlag für einen autofreien Sonntag pro Monat: „Typisch für weltfremde Großstädter ohne echtes Leben — ihr wollt alle Handwerker ruinieren! Entweder freie Fahrt an 365 Tagen oder wirtschaftlicher Kollaps!“ Zerlege alle Fehlschlüsse und formuliere einen souveränen 3-Satz-Konter.',
            steps: [
              'Ad hominem markieren: „weltfremde Großstädter ohne echtes Leben“ greift die Personen an statt das Konzept.',
              'Strohmann markieren: Aus „1 autofreier Sonntag pro Monat“ wird „alle Handwerker ruinieren“ (Handwerker-Notdienste und Ausnahmen sind gar nicht verboten).',
              'Falsches Dilemma markieren: „Entweder 365 Tage freie Fahrt oder Kollaps“ ignoriert praxisbewährte Kompromisse (z. B. Liefer- und Notdienst-Ausnahmen, Pilotphase).',
              'Souveräner Konter ohne Gegen-Polemik: „Lass uns bei der Sache bleiben: Niemand will Handwerker oder Notdienste aussperren — es geht um einen einzigen verkehrsberuhigten Sonntag pro Monat mit klaren Ausnahmen. Schauen wir auf die Pilot-Zahlen aus Städten, die das getestet haben.“',
            ],
            answer: 'Drei Fehlschlüsse (Ad hominem, Strohmann, Falsches Dilemma) ruhig benennen, die eigene echte These klarstellen und auf empirische Pilotdaten zurückführen.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum wirkt ein ruhiges Zurückführen auf die Sache meistens stärker als selbst mit einem Ad hominem zurückzuschießen?',
              options: [
                'Weil ein Gegen-Angriff die Debatte in einen persönlichen Streit zieht, während ruhiges Entlarven den Fehlschluss für alle Mitlesenden sichtbar macht',
                'Weil man in Debatten niemals widersprechen darf',
              ],
              correct: 0,
              explain: 'Wer ruhig die Struktur des Fehlschlusses aufdeckt, behält die sachliche Deutungshoheit.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 0,
              sourceTitle: 'Leserbrief: „Gegen den neuen Radweg in der Hauptstraße“',
              prompt: 'Seziere den Leserbrief! Markiere alle Stellen für **Ad hominem**, **Strohmann**, **Falsches Dilemma** und **Scheinkausalität (Korrelation ≠ Kausalität)**.',
              tags: [
                { id: 'adhominem', label: 'Ad hominem', color: '#e11d48' },
                { id: 'strawman', label: 'Strohmann', color: '#d97706' },
                { id: 'dilemma', label: 'Falsches Dilemma', color: '#7c3aed' },
                { id: 'causal', label: 'Scheinkausalität', color: '#0284c7' },
              ],
              markup:
                'Die Planerin des neuen Radwegs sollte gar nicht erst gehört werden — [[sie fährt privat selbst kein Auto und versteht deshalb ohnehin nichts von Verkehr|adhominem|Angriff auf die Person statt auf die Verkehrsdaten]]. Ihre Gruppe behauptet zwar, es gehe um Sicherheit, doch in Wahrheit [[wollen sie alle Geschäfte in der Innenstadt absichtlich in den Bankrott treiben|strawman|Extreme Unterstellung statt realem Vorschlag]]. Hier gibt es nur zwei Wege: [[Entweder wir behalten jede einzelne Parkspur bei, oder unsere Innenstadt stirbt komplett aus|dilemma|Blendet Mittelwege wie Lieferzonen oder Seitenstraßen-Parkplätze aus]]. Schließlich zeigt die Statistik: [[Seit es im Sommer mehr Radfahrende gibt, steigen auch die Verkaufszahlen von Sonnencreme — Radwege sorgen also offenbar für gefährliche Sonnenstrahlung!|causal|Klassische Drittvariable Sommerwetter statt Ursache-Wirkung]]',
              hints: ['Persönlicher Angriff = Ad hominem; Karikatur-Unterstellung = Strohmann; „Entweder … oder stirbt aus“ = Falsches Dilemma; Radfahrende & Sonnencreme = Scheinkausalität.'],
              explain: 'Vier klassische Fehlschlüsse in einem einzigen kurzen Text — genau so tauchen sie in realen Kommentarspalten gehäuft auf!',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes Zitat dem exakten logischen Fehlschluss zu.',
              groups: ['Strohmann', 'Ad hominem', 'Falsches Dilemma', 'Korrelation ≠ Kausalität'],
              items: [
                { text: '„Immer wenn in unserem Dorf mehr Störche nisten, werden auch mehr Babys geboren — also bringen Störche die Kinder!“', group: 3 },
                { text: '„Du rauchst selbst ab und zu, also ist deine Warnung über die Schädlichkeit von Nikotin völlig falsch.“', group: 1 },
                { text: '„Entweder wir verbieten Smartphones an Schulen komplett, oder die Kinder verlernen das Lesen und Schreiben vollständig.“', group: 2 },
                { text: '„Du wünschst dir klarere Arbeitszeiten? Du willst also, dass ab 17 Uhr sofort die Lichter ausgehen und jeder Patient allein gelassen wird!“', group: 0 },
              ],
              hints: ['Störche/Babys = Confounder (ländliche Region/Wohnraum); „Du rauchst selbst“ = Tu-quoque-Ad-hominem; Schwarz-Weiß = Falsches Dilemma; Übertreibung = Strohmann.'],
              explain: 'Selbst ein berechtigter Hinweis auf Doppelmoral (Tu quoque) widerlegt logisch nicht die Sachbehauptung selbst!',
            },
            {
              type: 'annotate',
              mode: 'rewrite',
              afterBite: 2,
              sourceTitle: 'Argument-Werkstatt: Von Polemik zu fairer Sachkritik',
              prompt: 'Ersetze die markierten Scheinargumente durch die jeweils **sachlich stärkste, fehlschlussfreie Formulierung**!',
              tags: [{ id: 'rewrite', label: 'Sachlich umformulieren', color: '#09817e' }],
              markup:
                'Zum Vorschlag einer 4-Tage-Pilotphase: [[Du bist doch noch neu im Team und hast keine Ahnung, wie Arbeit wirklich läuft|*Ich habe fachliche Bedenken, ob unsere Kunden-Erreichbarkeit am Freitag gesichert bleibt|Kein vernünftiger Mensch würde jemals weniger arbeiten wollen|note:Ad hominem durch sachliche Frage ersetzen]]. Und überhaupt: [[Entweder wir arbeiten alle fünf Tage Vollzeit im Büro, oder die Firma geht sofort unter|*Lass uns prüfen, welche Abteilungen sich für einen 3-Monats-Test eignen und wo Präsenz nötig bleibt|Dann können wir den Laden ja gleich morgen zuschließen|note:Falsches Dilemma durch differenzierte Option ersetzen]].',
              hints: ['Wähle jeweils die sachliche, prüfbare Formulierung ohne persönlichen Angriff und ohne Schwarz-Weiß-Zwang.'],
              explain: 'Sachliche Kritik ist nicht schwächer als Polemik — sie ist im Gegenteil deutlich schwerer zu widerlegen und führt zu echten Lösungen.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den Kausalitäts-Trugschluss in dieser beliebten Gesundheits-Schlagzeile.',
              context: 'Pressemitteilung zu einer Beobachtungsstudie mit 50.000 Erwachsenen:',
              steps: [
                'Die Studie erfasste per Fragebogen, wie viele Tassen grünen Tee die Teilnehmenden tranken, und verfolgte ihre Gesundheit über 8 Jahre.',
                'Ergebnis: Menschen mit regelmäßigem Grüntee-Konsum hatten im Schnitt 18 % seltener Herz-Kreislauf-Probleme.',
                'Schlagzeile der Zeitschrift: „Bewiesen: Grüner Tee schützt das Herz — drei Tassen täglich verlängern das Leben!“',
                'In derselben Befragung rauchten Grüntee-Trinker jedoch deutlich seltener, trieben mehr Sport und verdienten im Schnitt mehr.',
              ],
              errorIndex: 2,
              fixes: [
                'Beobachtungsstudien zeigen Korrelation, keinen Kausalbeweis! Lebensstil-Confounder (weniger Rauchen, mehr Sport, höheres Einkommen) können den gesamten Effekt erklären.',
                '50.000 Personen sind eine viel zu kleine Stichprobe.',
                'Grüner Tee enthält überhaupt kein Wasser.',
              ],
              correctFix: 0,
              hints: ['Welche Drittvariablen (Confounder) stehen direkt in Schritt 4?'],
              explain: 'Dieser Effekt heißt in der Epidemiologie „Healthy User Bias“ — gesundheitsbewusste Menschen tun viele gute Dinge gleichzeitig.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Podiumsdiskussion Live! Dein Gegenüber feuert Strohmann, Ad hominem und Falsches Dilemma ab. Reagiere glasklar und sachlich!',
              start: 's1',
              meters: [
                { id: 'glaubw', label: 'Glaubwürdigkeit', init: 55, min: 0, max: 100, unit: '%' },
                { id: 'sach', label: 'Sachlichkeit', init: 55, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Du schlägst vor, KI-Tools im Unterricht gezielt mit Quellenprüfung zu lehren. Dein Gegenüber ruft ins Mikrofon: „Sie wollen also, dass Schüler gar nicht mehr selbst denken und nur noch Knöpfe drücken! Außerdem sind Sie selbst Software-Fan, da wundert mich nichts!“',
                  choices: [
                    {
                      text: 'Ruhig korrigieren: „Das war ein Strohmann plus persönlicher Angriff — ich fordere ausdrücklich *mehr* kritisches Prüfen, nicht blindes Knöpfedrücken. Prüfen wir die Pilotstudien!“',
                      next: 's2_calm',
                      score: 2,
                      feedback: 'Volltreffer! Du entlarvst Strohmann und Ad hominem elegant und holst das Publikum zurück zu den Fakten.',
                      effects: { glaubw: 25, sach: 25 },
                    },
                    {
                      text: 'Zurückschießen: „Typisch für jemanden aus dem letzten Jahrhundert — Sie haben ja selbst keine Ahnung von moderner Technik!“',
                      next: 's2_fight',
                      score: 0,
                      feedback: 'Gegen-Ad-hominem! Jetzt wirkt ihr beide unsachlich, und dein gutes Argument geht unter.',
                      effects: { glaubw: -20, sach: -25 },
                    },
                  ],
                },
                {
                  id: 's2_calm',
                  text: 'Das Publikum nickt beeindruckt. Dein Gegenüber versucht es noch einmal: „Entweder wir verbieten KI an Schulen komplett, oder unsere Bildung bricht zusammen — schließlich zeigen Zahlen, dass Schulen mit mehr Tablets schlechtere Handschrift-Tests haben!“',
                  choices: [
                    {
                      text: 'Falsches Dilemma + Scheinkausalität auflösen: „Es gibt klare Mittelwege wie analoge Übungsphasen PLUS KI-Kompetenz; und bei Tablet-Zahlen müssen wir Confounder wie Unterrichtsqualität prüfen.“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Brillantes Finale! Du öffnest die Schwarz-Weiß-Falle und prüfst die Statistik sauber auf Drittvariablen.',
                      effects: { glaubw: 20, sach: 20 },
                    },
                    {
                      text: 'Sagen: „Stimmt, dann müssen wir eben alle analogen Stifte abschaffen und nur noch digital arbeiten!“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Du bist in das Falsche Dilemma gesprungen und hast einfach das andere Extrem gewählt!',
                      effects: { glaubw: -10, sach: -15 },
                    },
                  ],
                },
                {
                  id: 's2_fight',
                  text: 'Die Moderatorin bittet um Ruhe. Dein Gegenüber setzt nach: „Entweder totales KI-Verbot oder totaler Bildungsabsturz!“ Wie rettest du deinen Auftritt?',
                  choices: [
                    {
                      text: 'Für den ruppigen Ton kurz entschuldigen, das Falsche Dilemma benennen und ein konkretes Stufenmodell (analoges Grundwissen + kritisches KI-Prüfen) vorstellen.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Starke Souveränität! Sachliche Rückkehr gewinnt das Vertrauen des Publikums zurück.',
                      effects: { glaubw: 20, sach: 25 },
                    },
                    {
                      text: 'Lauter werden und das Gegenüber unterbrechen.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Lautstärke ersetzt kein Argument — die Debatte entgleist endgültig.',
                      effects: { glaubw: -20, sach: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Debatte glasklar gewonnen! Ohne ein einziges Foulspiel hast du Strohmann, Ad hominem, Falsches Dilemma und Scheinkausalität souverän zerlegt.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Solider Auftritt! Sobald du ruhig bei den Fakten und Mittelwegen bleibst, verlieren Scheinargumente sofort ihre Kraft.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Ins rhetorische Foulspiel gezogen! Merke: Nie mit Gegen-Polemik antworten — Scheinargument ruhig benennen und zurück zu Belegen und Mittelwegen führen.',
                  choices: [],
                },
              ],
              hints: ['Entlarve Strohmann, Ad hominem und Falsches Dilemma ruhig, ohne selbst persönlich anzugreifen oder ein Extrem zu wählen.'],
            },
          ],
        }),
      },
      {
        id: 'spcg-l11',
        title: 'Statistik- & Medienkompetenz im Kopf (Survivorship Bias, Simpson-Paradoxon & Risiken)',
        goal: 'Survivorship Bias an unsichtbaren Daten erkennen, relative vs. absolute Risiken blitzschnell enttarnen und das Simpson-Paradoxon verstehen.',
        set: makeSet('spcg-l11-set', now, {
          kind: 'general',
          topic: 'Survivorship Bias, Relative vs. Absolute Risiken & Simpson-Paradoxon',
          intro: '„+100 % höheres Risiko!“ — „Alle Top-Gründer haben ihr Studium abgebrochen!“ — „Klinik A rettet mehr Patienten als Klinik B!“ Drei Sätze, die mathematisch stimmen können — und dich trotzdem komplett in die Irre führen.',
          style: 'discovery',
          format: 'deepdive',
          mission: {
            title: 'Die unsichtbaren Daten',
            role: 'Daten-Detektiv:in in der Wissenschaftsredaktion',
            setting: 'Du prüfst reißerische Schlagzeilen, Krankenhaus-Rankings und Erfolgsgeschichten — und deckst auf, was in den Tabellen fehlt.',
            goal: 'Sieh die fehlenden Daten beim Survivorship Bias, übersetze relative Prozente in absolute Zahlen und knacke das Simpson-Paradoxon.',
          },
          hook: {
            title: 'Abraham Walds Bomber-Rätsel (1943)',
            text: 'Im Zweiten Weltkrieg untersuchte das US-Militär heimkehrende Bomber und trug alle **Einschusslöcher** auf einer Skizze ein: Flügel und Rumpf waren übersät mit Treffern — **Motoren und Cockpit** hatten dagegen fast keine Löcher! Da zusätzliche Panzerung schwer war, fragten die Generäle den Statistiker **Abraham Wald**: *Wo müssen wir die Panzerung anbringen?*',
            analogy: 'Schau nicht nur auf die Daten, die auf deinem Tisch liegen — frag dich, welche Daten es gar nicht erst auf den Tisch geschafft haben!',
            check: {
              type: 'choice',
              q: 'Wo riet Abraham Wald dem Militär, die Panzerung anzubringen?',
              options: [
                'An Flügeln und Rumpf, weil dort die meisten Einschusslöcher gezählt wurden',
                'An Motoren und Cockpit — denn Flugzeuge mit Treffern dort stürzten ab und kehrten gar nicht erst zur Untersuchung zurück!',
                'Nirgends, weil Löcher keine Rolle spielen',
              ],
              correct: 1,
              why: 'Genial! Die zurückgekehrten Flugzeuge waren die **Überlebenden** — genau der **Survivorship Bias**! Treffer an Flügeln waren überlebbar; Treffer am Motor waren tödlich und fehlten deshalb in der Statistik.',
            },
          },
          glossary: [
            { term: 'Survivorship Bias', def: 'Überlebenden-Verzerrung: Systematischer Fehlschluss, weil man nur die sichtbaren „Überlebenden“ betrachtet und alle ausgeschiedenen/gescheiterten Fälle übersieht.', example: 'Nur berühmte Studienabbrecher (Gates, Jobs) zählen und Hunderttausende gescheiterte Abbrecher ignorieren.' },
            { term: 'Relatives Risiko', def: 'Prozentuale Veränderung eines Risikos im Vergleich zum Ausgangswert — wirkt bei winzigen Ausgangsrisiken oft extrem dramatisch.', example: 'Anstieg von 1 auf 2 Fälle pro 1.000 entspricht +100 % relativem Risiko!' },
            { term: 'Absolutes Risiko', def: 'Tatsächliche Wahrscheinlichkeit oder Differenz in natürlichen Häufigkeiten (z. B. +1 Fall pro 1.000 Personen = +0,1 Prozentpunkte).', example: 'Von 0,1 % auf 0,2 % ist nur ein absoluter Anstieg von 0,1 Prozentpunkten.' },
            { term: 'Simpson-Paradoxon', def: 'Statistischer Effekt, bei dem ein Trend in jeder einzelnen Teilgruppe in eine Richtung zeigt, sich aber beim Zusammenfassen der Daten komplett umkehrt.', example: 'Klinik A hat in leichten UND schweren Fällen bessere Quoten als Klinik B — insgesamt aber eine höhere Sterblichkeit, weil sie fast nur Schwerstfälle behandelt.' },
          ],
          bites: [
            {
              title: 'Survivorship Bias: Der Friedhof der stillen Daten',
              text: 'Abraham Walds Bomber-Analyse ist das Paradebeispiel für den **Survivorship Bias** (Überlebenden-Verzerrung): Unser Gehirn (WYSIATI!) wertet automatisch nur das aus, was **sichtbar übrig blieb**. Deshalb heißt es oft: „Früher wurden Waschmaschinen und Häuser viel robuster gebaut!“ — tatsächlich sehen wir heute nur die wenigen extrem robusten Exemplare von 1960, während die 95 % klapprigen Billiggeräte von damals längst verschrottet sind. Genauso in Wirtschaftsbüchern: „Erfolgreiche Gründer riskieren alles!“ — doch wer alles riskierte und pleiteging, schreibt keinen Bestseller.',
              analogy: 'Wenn du nur Delfin-Überlebende fragst, ob Delfine Menschen ans Ufer schieben, vergisst du die Menschen, die aufs offene Meer hinausgeschoben wurden!',
              takeaway: 'Stelle bei jeder Erfolgs-Story sofort Walds Frage: *„Wo sind die Daten derer, die es nicht ins Bild geschafft haben?“*',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Ein Finanzblog wirbt: „Die 10 erfolgreichsten Fonds der letzten 5 Jahre schlugen den Markt klar — aktives Management lohnt sich also!“ Welcher Denkfehler könnte hier zentral wirken?',
                options: [
                  'Survivorship Bias (hunderte schlecht laufende oder geschlossene Fonds fehlen in der Rückschau)',
                  'Gestaltgesetz der Ähnlichkeit',
                  'Cocktailparty-Effekt',
                ],
                correct: 0,
                why: 'Genau! Fonds, die schlecht liefen, werden häufig geschlossen oder verschmolzen und tauchen in Rückblick-Rankings gar nicht mehr auf.',
              },
            },
            {
              title: 'Relative vs. absolute Risiken: Der +100-%-Schlagzeilen-Trick',
              text: 'Der Risikoforscher **Gerd Gigerenzer** zeigt seit Jahrzehnten, wie Medien und Pharma-Werbung mit **relativen Risiken** Angst oder Euphorie erzeugen: Stell dir vor, eine Schlagzeile titelt **„Neuer Snack erhöht Risiko für Krankheit X um 100 %!“** Schockierend? Schau auf die **absoluten Zahlen**: Steigt das Risiko von **1 auf 2 von 1.000 Personen** (also von `0,1 %` auf `0,2 %`), ist das **mathematisch tatsächlich +100 % relativ** — aber absolut nur **+1 zusätzlicher Fall auf 1.000 Personen** (+0,1 Prozentpunkte)! Derselbe Trick wirkt andersherum bei Medikamenten: „Senkt Risiko um 50 %!“ klingt gewaltig, wenn dahinter real „von 2 auf 1 von 1.000 Personen“ steckt (man muss 1.000 Menschen behandeln, um 1 Fall zu verhindern).',
              contrast: {
                myth: '„Eine relative Risikosteigerung von +50 % bedeutet, dass jeder Zweite betroffen ist.“',
                reality: 'Eine relative Angabe sagt **nichts** über die tatsächliche Häufigkeit, solange du die **Ausgangs-Basisrate** nicht kennst! +50 % auf 2 von 1.000 ergibt 3 von 1.000 — nicht 500 von 1.000!',
                why: 'Übersetze Prozentsätze immer in **natürliche Häufigkeiten** (z. B. „von 1.000 Personen“ — probier es auch unten im Bayes-Labor!).',
              },
              takeaway: 'Nie von „+50 % Risiko“ oder „−40 % Gefahr“ beeindrucken lassen, bevor du die absolute Zahl („von X auf Y pro 1.000“) kennst!',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Ein Medikament senkt das Risiko eines Ereignisses von 4 auf 2 von 1.000 Personen. Wie lauten relative und absolute Risikoreduktion korrekt?',
                options: [
                  'Relativ: −50 % | Absolut: −2 von 1.000 Personen (−0,2 Prozentpunkte)',
                  'Relativ: −2 % | Absolut: −50 von 1.000 Personen',
                  'Beide Werte sind exakt −50 %',
                ],
                correct: 0,
                why: 'Perfekt gerechnet! Von 4 auf 2 ist eine Halbierung (−50 % relativ), absolut sind es genau 2 Personen pro 1.000 (−0,2 Prozentpunkte).',
              },
            },
            {
              title: 'Das Simpson-Paradoxon: Wenn der Gesamtdurchschnitt lügt',
              text: 'Klingt unmöglich, ist aber reine Mathematik: Beim **Simpson-Paradoxon** liegt Option A in **jeder einzelnen Untergruppe** vorn — und verliert trotzdem im **Gesamtdurchschnitt**! Beispiel aus der Medizin: **Klinik A** (Uniklinik für Schwerstfälle) rettet **98 %** der leichten Fälle (98/100) und **70 %** der schweren Fälle (700/1.000) → gesamt `798 / 1.100 = 72,5 %`. **Klinik B** (kleine Klinik) rettet nur **95 %** der leichten Fälle (950/1.000) und nur **60 %** der schweren Fälle (60/100) → gesamt `1.010 / 1.100 = 91,8 %`! Wer nur das Gesamt-Ranking liest („91,8 % > 72,5 %!“), geht ausgerechnet in die **schlechtere** Klinik! Die verborgene **Drittvariable (Confounder)** ist der Anteil schwerer Fälle.',
              pitfall: 'Auch im berühmten **UC-Berkeley-Zulassungsfall (1973)** schienen Frauen insgesamt benachteiligt — doch aufgeteilt nach einzelnen Fachbereichen lag die Zulassungsquote für Frauen in den meisten Fächern sogar leicht *höher* (sie hatten sich häufiger auf Fächer mit extrem begrenzten Plätzen beworben)!',
              takeaway: 'Traue keinem zusammengefassten Gesamt-Durchschnitt, bevor du nach wichtigen Teilgruppen (Schweregrad, Fachbereich, Alter) aufgeschlüsselt hast!',
              check: {
                type: 'tf',
                statement: 'Beim Simpson-Paradoxon kann eine Klinik sowohl bei leichten als auch bei schweren Patienten eine höhere Erfolgsquote haben als eine andere Klinik und dennoch im unbereinigten Gesamtdurchschnitt schlechter abschneiden.',
                answer: true,
                why: 'Ja! Genau dann, wenn die bessere Klinik einen viel größeren Anteil schwerer Fälle behandelt (Confounder Schweregrad).',
              },
            },
          ],
          figures: [
            {
              caption: 'Survivorship Bias: Wer nur das sichtbare Schaufenster betrachtet, übersieht die Masse der ausgeschiedenen Fälle.',
              diagram: {
                type: 'compare',
                title: 'Survivorship Bias: Sichtbar vs. Unsichtbar',
                columns: [
                  { title: 'Sichtbare „Überlebende“', items: ['Zurückgekehrte Bomber (Flügeltreffer)', '5 berühmte Studienabbrecher', 'Top-10-Fonds im Rückblick', 'Stabile 60er-Jahre-Möbel'] },
                  { title: 'Unsichtbare Ausgeschiedene', items: ['Abgestürzte Bomber (Motortreffer!)', 'Hunderttausende gescheiterte Abbrecher', 'Hunderte geschlossene Verlierer-Fonds', '95 % längst entsorgter Altgeräte'] },
                ],
              },
            },
            {
              caption: 'Wie ein minimaler absoluter Anstieg (+1 von 1.000) als gewaltige „+100 %“-Schlagzeile inszeniert wird.',
              diagram: {
                type: 'bars',
                title: 'Fälle pro 1.000 Personen (absolut vs. +100 % relativ)',
                unit: '/1000',
                bars: [
                  { label: 'Ausgangsrisiko (0,1 %)', value: 1 },
                  { label: 'Mit „+100 % Risiko“ (0,2 %)', value: 2 },
                  { label: 'Gesund geblieben (99,8 %)', value: 998 },
                ],
              },
            },
          ],
          example: {
            problem: 'Eine Gesundheits-Schlagzeile meldet: „Schock-Studie: Tägliches Getränk Z erhöht das Risiko für Krankheit K um **50 %**!“ Im Kleingedruckten der Originalstudie steht: Ohne Getränk Z erkranken **4 von 1.000** Menschen innerhalb von 10 Jahren; mit Getränk Z sind es **6 von 1.000**. Übersetze die Schlagzeile sauber in absolute Zahlen!',
            steps: [
              'Relativen Wert prüfen: Von 4 auf 6 sind `+2` bezogen auf `4` → `2 / 4 = +50 %` — die Schlagzeile ist mathematisch nicht gelogen, aber maximal dramatisiert.',
              'Absolutes Risiko berechnen: `4 / 1.000 = 0,4 %` gegenüber `6 / 1.000 = 0,6 %` → ein absoluter Anstieg von nur **+0,2 Prozentpunkten** (+2 Personen pro 1.000 über 10 Jahre).',
              'Gesunde Gegenprobe (Reframing): Ohne Getränk Z bleiben **996 von 1.000** gesund, mit Getränk Z bleiben **994 von 1.000** gesund.',
              'Zusatz-Check: War es eine Beobachtungsstudie (mögliche Confounder?) oder ein randomisiertes Experiment?',
            ],
            answer: 'Aus „+50 % Risiko!“ wird in der Realität: **+2 zusätzliche Fälle pro 1.000 Menschen** in 10 Jahren (994 statt 996 bleiben gesund).',
            checkpoint: {
              afterStep: 1,
              question: 'Warum bevorzugen Boulevard-Medien und Werbeanzeigen fast immer relative statt absolute Risikozahlen?',
              options: [
                'Weil relative Prozentzahlen („+50 %“, „−40 %“) bei kleinen Basisraten viel dramatischer klingen und stärkere Emotionen in System 1 auslösen',
                'Weil absolute Zahlen mathematisch verboten sind',
              ],
              correct: 0,
              explain: 'Relative Angaben maximieren Aufmerksamkeit (Klicks / Verkäufe) auf Kosten realer Risikokompetenz.',
            },
            whatIf: {
              question: 'Wann ist ein relativer Anstieg von +50 % tatsächlich sehr bedeutsam?',
              answer: 'Wenn die **Ausgangs-Basisrate bereits hoch** ist! Steigt ein Risiko von 200 auf 300 pro 1.000 (20 % → 30 %), sind es absolut +100 zusätzliche Fälle pro 1.000 — das ist enorm! Deshalb braucht man *immer* beide Zahlen.',
            },
          },
          labs: [
            {
              type: 'bayes',
              prevalence: 0.02,
              sensitivity: 0.9,
              specificity: 0.9,
              ask: 'Übersetze Prozentangaben in natürliche Häufigkeiten (von 1.000 Personen): Wie viele der positiv Getesteten sind bei 2 % Basisrate und 90 % Testgenauigkeit wirklich betroffen?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'estimate',
              afterBite: 1,
              prompt: 'Ein seltenes Risiko steigt von **2 pro 1.000** Personen auf **3 pro 1.000** Personen (absolut nur +0,1 Prozentpunkte). Wie hoch ist der dramatisch klingende **relative** Anstieg in Prozent?',
              min: 0,
              max: 150,
              step: 5,
              unit: '%',
              answer: 50,
              tolerance: 0,
              hints: ['Um wie viel Prozent steigt die Zahl 2, wenn sie auf 3 wächst? Rechnung: (3 − 2) / 2 × 100 %.'],
              explain: '`(3 − 2) / 2 = +50 %` relativ — obwohl absolut nur 1 Mensch mehr pro 1.000 betroffen ist!',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede statistische Falle dem passenden Phänomen zu.',
              groups: ['Survivorship Bias', 'Relatives vs. absolutes Risiko', 'Simpson-Paradoxon'],
              items: [
                { text: '„Ich habe alle 12 reichsten Musiker interviewt — jeder hat einfach sein Studium abgebrochen, also ist Abbrechen der sicherste Erfolgsweg!“', group: 0 },
                { text: '„Dieses Mittel halbiert Ihr Risiko (−50 %)!“ — dabei sinkt es real nur von 2 auf 1 von 10.000 Personen.', group: 1 },
                { text: 'Lern-App A hat sowohl bei Anfängern als auch bei Fortgeschrittenen bessere Noten als App B — im Gesamt-Schnitt aber schlechtere, weil App A fast nur von Anfängern genutzt wird.', group: 2 },
                { text: '„Alte Römer-Brücken stehen heute noch, moderne Bauten sind alle minderwertig!“ (ohne die tausenden eingestürzten Altbauten mitzuzählen).', group: 0 },
              ],
              hints: ['Gescheiterte ausgeblendet = Survivorship Bias; −50 % ohne Basis = Relatives Risiko; Trend dreht sich beim Zusammenfassen = Simpson-Paradoxon.'],
              explain: 'Diese drei statistischen Effekte erklären einen Großteil verzerrter Wirtschafts-, Medizin- und Medienberichte.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den statistischen Trugschluss im Krankenhaus-Vergleich.',
              context: 'Ein Patientenportal vergleicht zwei Kliniken für Herz-Operationen:',
              steps: [
                'Klinik Alpha (Spezialzentrum): 98 % Erfolg bei leichten Fällen (98/100) und 75 % Erfolg bei Hochrisiko-Fällen (750/1.000) → gesamt 77,1 %.',
                'Klinik Beta (kleine Klinik): 95 % Erfolg bei leichten Fällen (950/1.000) und 65 % Erfolg bei Hochrisiko-Fällen (65/100) → gesamt 92,3 %.',
                'Fazit des Portals: „Die Zahlen sind eindeutig: Mit 92,3 % gegenüber 77,1 % Gesamt-Erfolg ist Klinik Beta für jeden Patienten die deutlich bessere Wahl!“',
                'Tatsächlich schneidet Klinik Alpha in *beiden* Risikogruppen objektiv besser ab.',
              ],
              errorIndex: 2,
              fixes: [
                'Simpson-Paradoxon! Klinik Alpha ist sowohl für leichte (98 % > 95 %) als auch für schwere Fälle (75 % > 65 %) besser — der niedrigere Gesamtschnitt entsteht nur durch ihren riesigen Anteil an Hochrisiko-Patienten!',
                '92,3 % ist kleiner als 77,1 %.',
                'Krankenhäuser dürfen keine leichten Fälle behandeln.',
              ],
              correctFix: 0,
              hints: ['Vergleiche beide Kliniken getrennt für leichte Fälle und getrennt für Hochrisiko-Fälle!'],
              explain: 'Ein unbereinigtes Gesamt-Ranking kann dir genau die schlechtere Option empfehlen — immer nach Confoundern (hier Fallschwere) schichten!',
            },
            {
              type: 'annotate',
              mode: 'mark',
              sourceTitle: 'Virales Lifestyle- & Erfolgs-Posting',
              prompt: 'Seziere das Posting! Markiere die Stellen für **Survivorship Bias**, **Relatives Risiko ohne Basis** und **Fehlende Kontrollgruppe**.',
              tags: [
                { id: 'surv', label: 'Survivorship Bias', color: '#d97706' },
                { id: 'rel', label: 'Relatives Risiko ohne Basis', color: '#e11d48' },
                { id: 'ctrl', label: 'Fehlende Kontrollgruppe', color: '#7c3aed' },
              ],
              markup:
                'Willst du ein Milliarden-Startup gründen? Schau dir die Fakten an: [[Die fünf berühmtesten Tech-Milliardäre schliefen alle nur fünf Stunden — also macht Schlafmangel offenbar reich!|surv|Ignoriert Millionen übermüdete Gründer, die gescheitert sind]]. Außerdem warnen Forscher: [[Unser alter Kaffee-Konsum steigert ein seltenes Risiko um schockierende 80 Prozent!|rel|Ohne Ausgangs-Basisrate völlig nichtssagend]]. Deshalb trinke ich jetzt mein Spezial-Elixier: [[Seit ich es nehme, war ich vier Wochen nicht erkältet — der Beweis, dass es wirkt!|ctrl|Kein Vergleich mit einer Gruppe ohne Elixier (natürlicher Verlauf / Zufall)]].',
              hints: ['Nur die 5 Milliardäre zählen = Survivorship Bias; „80 %“ ohne Basis = Relatives Risiko; Selbstversuch ohne Vergleich = Fehlende Kontrollgruppe.'],
              explain: 'Mit diesen drei Filtern durchschaust du in 10 Sekunden fast jede irreführende Gesundheits- oder Erfolgs-Schlagzeile.',
            },
            {
              type: 'multi',
              prompt: 'Finale: Welche Grundsätze guter Statistik- und Medienkompetenz sind wissenschaftlich korrekt?',
              options: [
                'Bei jeder relativen Prozentzahl („+60 %“, „−30 %“) immer zuerst nach den absoluten Zahlen pro 1.000 Personen fragen.',
                'Bei Erfolgsgeschichten und Bestenlisten gezielt nach der unsichtbaren Gruppe der Ausgeschiedenen fragen (Survivorship Bias).',
                'Gesamt-Durchschnitte stets auf mögliche Confounder und das Simpson-Paradoxon prüfen, indem man nach sinnvollen Teilgruppen aufteilt.',
                'Wenn ein Trend im Gesamtdurchschnitt positiv ist, muss er mathematisch zwingend auch in jeder einzelnen Untergruppe positiv sein.',
              ],
              correct: [0, 1, 2],
              hints: ['Erinnere dich an das Simpson-Paradoxon: Gilt der Gesamttrend automatisch in jeder Teilgruppe?'],
              explain: 'Genau das widerlegt das Simpson-Paradoxon — Aggregieren kann Trends sogar vollständig ins Gegenteil verkehren!',
            },
          ],
        }),
      },
      {
        id: 'spcg-l12',
        title: 'Bessere Entscheidungen treffen (Pre-Mortem, Checklisten, Steelmanning & probabilistisches Denken)',
        goal: 'Pre-Mortem, Checklisten, Steelmanning, Außenperspektive und probabilistisches Denken (Anti-Resulting) in einem realistischen Entscheidungs-Finale verbinden.',
        set: makeSet('spcg-l12-set', now, {
          kind: 'general',
          topic: 'Pre-Mortem, Checklisten, Steelmanning & Probabilistisches Denken',
          intro: 'Zu wissen, *dass* Biases existieren, schützt allein fast gar nicht — selbst Kahneman tappte privat in seine eigenen Fallen! Was wirklich hilft, sind kluge **Entscheidungs-Werkzeuge**.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Das Entscheidungs-Cockpit (Kurs-Finale)',
            role: 'Chief Decision Officer',
            setting: 'Du verbindest alle Erkenntnisse des Kurses zu einem praxistauglichen Entscheidungs-System — und steuerst eine echte Lebens- und Karriere-Weichenstellung.',
            goal: 'Beherrsche Pre-Mortem, Checklisten, Steelmanning, Außenperspektive und probabilistisches Denken ohne Resulting-Falle.',
          },
          glossary: [
            { term: 'Pre-Mortem', def: 'Von Gary Klein entwickelte Methode: Vor Projektstart nimmt das Team an, das Projekt sei ein Jahr später gescheitert, und sammelt unabhängig alle möglichen Ursachen.', example: 'Vor einem Produkt-Launch 15 Minuten lang die 5 wahrscheinlichsten Absturzgründe aufschreiben und vorbeugen.' },
            { term: 'Steelmanning', def: 'Das faire Gegenstück zum Strohmann: Die stärkste, bestmögliche Version des Gegenarguments formulieren, bevor man es prüft oder kritisiert.', example: 'Vor der Ablehnung eines Teamvorschlags erst die zwei überzeugendsten Gründe *dafür* klar benennen.' },
            { term: 'Außenperspektive', def: 'Reference Class Forecasting (Kahneman): Nicht nur die eigene rosige Detailplanung (Innenperspektive) betrachten, sondern reale Basisraten ähnlicher früherer Projekte prüfen.', example: 'Prüfen, wie lange vergleichbare Hausrenovierungen im Schnitt dauerten (oft +40 % länger als geplant).' },
            { term: 'Resulting', def: 'Von Entscheidungsforscherin Annie Duke geprägter Fehler: Die Qualität einer Entscheidung allein am zufälligen Endergebnis zu messen statt an der Qualität des Prozesses.', example: 'Bei Rot über die Kreuzung rasen, zufällig heil ankommen und glauben, das sei eine „gute Entscheidung“ gewesen.' },
          ],
          bites: [
            {
              title: 'Pre-Mortem (Gary Klein) & Checklisten (Atul Gawande)',
              text: 'Kurz vor einem Start sind Teams oft voller Optimismus — wer Zweifel äußert, wirkt als Spielverderber (**Optimismus-Bias** + **Gruppendenken**). Der Psychologe **Gary Klein** erfand dafür das geniale **Pre-Mortem**: Statt erst *nach* dem Crash eine „Post-Mortem“-Autopsie zu machen, reist das Team vorab gedanklich 12 Monate in die Zukunft: *„Schaut in die Kristallkugel: Unser Projekt ist krachend gescheitert! Schreibt jeder 5 Minuten still für sich auf, warum!“* Plötzlich wird Kritik psychologisch sicher, blinde Flecken tauchen auf und lassen sich **vor** dem Start reparieren! Und im laufenden Betrieb sichern kurze **Checklisten** (Chirurg Atul Gawande: *The Checklist Manifesto*) das Arbeitsgedächtnis gegen Flüchtigkeitsfehler unter Stress.',
              analogy: 'Ein Pre-Mortem ist der Crashtest im Labor, bevor das Auto auf die Autobahn fährt — eine Checkliste ist das Cockpit-Protokoll vor jedem Start.',
              takeaway: 'Frage vor jedem wichtigen Start nicht „Wird das gut gehen?“, sondern: *„Angenommen, in einem Jahr ist es schiefgegangen — woran lag es?“*',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum deckt ein Pre-Mortem deutlich mehr Risiken auf als die übliche Frage „Hat noch jemand Bedenken?“?',
                options: [
                  'Weil es das Scheitern als gedankliche Tatsache voraussetzt — das durchbricht den Optimismus-Bias und macht ehrliche Risikohinweise im Team sozial erwünscht',
                  'Weil es alle Projekte grundsätzlich verbietet',
                  'Weil dabei nur die Führungskraft sprechen darf',
                ],
                correct: 0,
                why: 'Genau! Die Perspektivumkehr („Es *ist* bereits gescheitert — warum?“) schaltet den Rechtfertigungs-Modus ab und aktiviert gezielte Fehlersuche.',
              },
            },
            {
              title: 'Steelmanning & der Advokatus Diaboli gegen Confirmation Bias',
              text: 'In Lektion 10 hast du den **Strohmann** kennengelernt — das Verzerren der Gegenseite zur schwachen Karikatur. Sein intellektuelles Meister-Gegenstück heißt **Steelmanning**: Bevor du eine andere Meinung verwirfst oder eine große Entscheidung triffst, baust du die **stärkste, fairste und überzeugendste Version** des Gegenarguments auf — so stark, dass selbst die Gegenseite sagen würde: *„Ja, exakt so meine ich es!“* Erst wenn deine Entscheidung auch gegen diesen „Stahlmann“ besteht, ist sie wirklich belastbar. Im Team hilft zusätzlich ein rotierender **Advokatus Diaboli**, dessen ausdrücklicher Job es ist, die besten Gegenbelege zusammenzutragen.',
              takeaway: 'Wenn du die stärkste Version der Gegenseite nicht fair erklären kannst, hast du das Problem noch nicht tief genug verstanden.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Beim Steelmanning formuliert man absichtlich die stärkste und überzeugendste Fassung der Gegenposition, um den eigenen Bestätigungsfehler zu durchbrechen.',
                answer: true,
                why: 'Richtig! Wer gegen einen Strohmann gewinnt, hat nichts gelernt; wer einen Steelman prüft, schärft seine Urteilskraft massiv.',
              },
            },
            {
              title: 'Probabilistisches Denken, Außenperspektive & Anti-Resulting',
              text: 'Die reale Welt ist unsicher — gute Denker ersetzen Schwarz-Weiß („Klappt sicher!“ / „Klappt nie!“) durch **Wahrscheinlichkeiten** („Ich schätze 65 % Erfolgschance, 35 % Risiko“). Um diese Schätzung zu **kalibrieren**, nutzt du die **Außenperspektive** (*Reference Class Forecasting*): Statt nur deinen optimistischen Detailplan (Innenperspektive / Planungsfehlschluss) zu betrachten, fragst du: *Wie oft und wie schnell gelingen vergleichbare Vorhaben im Durchschnitt?* Und zuletzt warnt **Annie Duke** (*Thinking in Bets*) vor **Resulting**: Beurteile eine Entscheidung **nicht** allein am zufälligen Ausgang! Eine brillante 80-%-Entscheidung geht in 20 % der Fälle trotzdem schief (Pech), und eine dumme 10-%-Wette gewinnt manchmal durch reines Glück. Bewerte immer den **Entscheidungsprozess**, nicht nur das Ergebnis!',
              contrast: {
                myth: '„Am Ende zählt nur das Ergebnis: Wenn es geklappt hat, war die Entscheidung richtig; wenn es schiefging, war sie falsch.“',
                reality: 'Das ist klassisches **Resulting**! Weil Zufall und fehlende Information immer mitspielen, trennt kritisches Denken konsequent zwischen **Entscheidungsqualität** (Daten, Basisrate, Pre-Mortem) und **Ergebnisqualität** (inkl. Glück/Pech).',
                why: 'Wer nur nach Ergebnissen urteilt, belohnt leichtsinnige Zocker mit Glück und bestraft kluge Denker mit Pech.',
              },
              takeaway: 'Denke in Wahrscheinlichkeiten, prüfe die Außenperspektive — und trenne gute Entscheidungsqualität sauber von Glück oder Pech!',
              check: {
                type: 'choice',
                q: 'Ein Chirurg folgt nach sorgfältiger Diagnostik der nachweislich besten 85-%-Erfolgs-Therapie, doch wegen einer unvorhersehbaren Komplikation tritt das 15-%-Risiko ein. Ein Kritiker sagt: „Offensichtlich war die Entscheidung falsch!“ Welcher Denkfehler liegt beim Kritiker vor?',
                options: [
                  'Resulting (Entscheidungsqualität wird fälschlich allein am Pech-Ausgang gemessen)',
                  'Gestaltgesetz der Nähe',
                  'Active Recall',
                ],
                correct: 0,
                why: 'Exakt! Eine 85-%-Entscheidung war vorab optimal, selbst wenn in 15 % der Fälle das Risiko eintritt — das zu vermischen ist Resulting (oft gepaart mit Rückschaufehler).',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 4 Schritte einer wirksamen Pre-Mortem-Analyse nach Gary Klein.',
              diagram: {
                type: 'flow',
                title: 'Pre-Mortem in 4 Schritten',
                steps: ['1. Zeitreise: „1 Jahr später — gescheitert!“', '2. Stilles Einzel-Brainstorming (kein Gruppendenken)', '3. Ursachen bündeln & nach Risiko ordnen', '4. Konkrete Gegenmaßnahmen vor Start einbauen'],
                highlight: '2. Stilles Einzel-Brainstorming (kein Gruppendenken)',
              },
            },
            {
              caption: 'Strohmann-Denken bestätigt nur das eigene Ego — Steelmanning macht Entscheidungen robust.',
              diagram: {
                type: 'compare',
                title: 'Strohmann vs. Steelmanning',
                columns: [
                  { title: 'Strohmann (Falle)', items: ['Gegenthese schwach & extrem machen', 'Bestätigt eigenen Confirmation Bias', 'Schneller Ego-Sieg ohne Erkenntnis'] },
                  { title: 'Steelmanning (Meisterschaft)', items: ['Gegenthese bestmöglich stärken', 'Entdeckt echte blinde Flecken', 'Macht eigene Position maximal robust'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein dreiköpfiges Team will in genau 6 Wochen eine neue Lern-App launchen und ist sich zu „99 % sicher“, dass der Termin ohne Puffer klappt. Wende Außenperspektive, Pre-Mortem und Checkliste in 3 Minuten an.',
            steps: [
              'Außenperspektive (Reference Class): „Wie lange dauerten unsere letzten 5 ähnlichen Releases im Schnitt?“ → Ergebnis: im Mittel 9 Wochen (Planungsfehlschluss von +50 % aufgedeckt!).',
              'Pre-Mortem (5 Min. still aufschreiben): „Es ist in 6 Wochen — der Launch war ein Flop. Warum?“ → Top-Ursachen: (1) App-Store-Freigabe dauert 10 Tage statt 1 Tag; (2) Kritischer Login-Bug auf alten Geräten; (3) Schlüsselperson fällt 1 Woche krank aus.',
              'Probabilistische Anpassung + Checkliste: Realistische Prognose für 6 Wochen = 30 %, für 8 Wochen mit reduziertem Kernumfang = 80 %. Eine 6-Punkte-Launch-Checkliste (inkl. Test auf Altgeräten & Store-Einreichung 14 Tage vorab) schützt gegen Routinefehler.',
            ],
            answer: 'Außenperspektive korrigiert die 99-%-Illusion, Pre-Mortem fängt Store-Verzögerung und Testlücken vorab ab, und die Checkliste sichert die Umsetzung.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum lässt Gary Klein beim Pre-Mortem alle Teammitglieder zuerst **still für sich allein** schreiben, bevor diskutiert wird?',
              options: [
                'Um Anker-Effekte durch die erste laute Stimme (oft die Chefin) und Gruppendenken zu verhindern',
                'Weil Menschen beim Reden keine Fehler kennen',
              ],
              correct: 0,
              explain: 'Stilles unabhängiges Aufschreiben verhindert, dass die erste Meinung alle anderen sofort in eine Richtung ankert!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe die 4 Schritte einer professionellen Pre-Mortem-Sitzung nach Gary Klein in die richtige Reihenfolge.',
              items: [
                'Das Szenario ausrufen: „Stellt euch vor, unser Projekt ist in einem Jahr komplett gescheitert!“',
                'Jede Person notiert 5 Minuten still und unabhängig für sich die plausibelsten Gründe für das Scheitern.',
                'Alle gesammelten Risikogründe offen auf dem Board zusammentragen und nach Eintrittswahrscheinlichkeit sowie Schaden priorisieren.',
                'Für die Top-Risiken konkrete Vorbeugungs-Maßnahmen und klare Abbruch-Kriterien (Kill Criteria) in den Projektplan einbauen.',
              ],
              hints: ['Zeitreise ausrufen → erst still einzeln denken → gemeinsam priorisieren → Plan vor Start härten.'],
              explain: 'Erst durch das stille Einzel-Notieren vor der Diskussion umgehst du Ankereffekt und Gruppendenken.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Welches Entscheidungs-Werkzeug passt jeweils am besten zu dieser Situation?',
              groups: ['Pre-Mortem', 'Steelmanning', 'Außenperspektive (Reference Class)', 'Entscheidungs-Checkliste'],
              items: [
                { text: 'Vor einer großen Wohnungsrenovierung reale Dauer und Kosten von 10 ähnlichen Renovierungen recherchieren statt nur der eigenen Wunsch-Schätzung zu trauen', group: 2 },
                { text: 'Bevor du eine unbequeme Kritik im Team verwirfst, erst die zwei stärksten, fairsten Argumente *für* die Sicht deines Gegenübers formulieren', group: 1 },
                { text: 'Vor dem Start eines wichtigen Events gedanklich annehmen, es sei ein Desaster geworden, um verborgene Schwachstellen früh zu beheben', group: 0 },
                { text: 'Vor jeder wichtigen Server-Umstellung fünf feste Standard-Prüfschritte abhaken, damit unter Stress nichts Triviales vergessen wird', group: 3 },
              ],
              hints: ['Vergleichsdaten früherer Projekte = Außenperspektive; stärkste Gegenposition = Steelmanning; vorab Scheitern simulieren = Pre-Mortem; feste Routinepunkte = Checkliste.'],
              explain: 'Zusammen bilden diese vier Werkzeuge ein extrem starkes kognitives Sicherheitsnetz.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve die Resulting-Falle in dieser Rückschau eines Geschäftsführers.',
              context: 'Bewertung zweier vergangener Entscheidungen am Jahresende:',
              steps: [
                'Entscheidung A: Ohne Marktprüfung und gegen alle Warnungen setzte das Team alles auf eine ungetestete Idee — durch einen glücklichen viralen Zufall machte sie trotzdem Gewinn.',
                'Entscheidung B: Nach sauberer Basisraten-Prüfung, Pre-Mortem und 75-%-Erfolgschance scheiterte Projekt B an einer unvorhersehbaren Lieferanten-Insolvenz.',
                'Fazit des Geschäftsführers: „Entscheidung A war offensichtlich genial und Entscheidung B stümperhaft — ab sofort sparen wir uns Analysen und entscheiden immer nach Bauchgefühl!“',
                'Für nachhaltigen Erfolg muss man den Entscheidungsprozess unabhängig vom einmaligen Zufallsrauschen bewerten.',
              ],
              errorIndex: 2,
              fixes: [
                'Klassisches Resulting! Ein glücklicher Ausgang macht eine leichtsinnige Entscheidung nicht gut — und einmaliges Pech macht einen starken, kalibrierten 75-%-Prozess nicht schlecht!',
                'Eine 75-%-Chance bedeutet, dass ein Projekt niemals scheitern kann.',
                'Pre-Mortems funktionieren nur bei Software-Projekten.',
              ],
              correctFix: 0,
              hints: ['Denke an Annie Dukes Prinzip: Trenne Entscheidungsqualität von zufälligem Glück oder Pech!'],
              explain: 'Wer aus Resulting falsche Lehren zieht, zerstört genau die Prozesse, die langfristig den Erfolg sichern.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den Abschluss-Merksatz für souveränes kritisches Denken.',
              text: 'Um Optimismus-Bias vor dem Start auszuhebeln, nutzen wir das {{1}}; um Bestätigungsfehler in Debatten zu brechen, stärken wir die Gegenseite per {{2}}; und um nicht aus Zufall falsche Schlüsse zu ziehen, vermeiden wir {{3}}.',
              gaps: [['Pre-Mortem', 'Premortem'], ['Steelmanning'], ['Resulting']],
              distractors: ['WYSIATI', 'Chunking'],
              hints: ['Vorab-Scheiter-Analyse = Pre-Mortem; stärkste Gegenthese = Steelmanning; Urteil nur nach Ausgang = Resulting.'],
            },
            {
              type: 'scenario',
              prompt: 'Großes Kurs-Finale: Du stehst vor einer großen Berufs- und Projektentscheidung — gründen oder ein sicheres Jobangebot annehmen? Kombiniere alle Werkzeuge aus 4 Stufen!',
              start: 's1',
              meters: [
                { id: 'prozess', label: 'Entscheidungs-Qualität', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'robust', label: 'Zukunfts-Robustheit', init: 45, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Schritt 1 (Realitäts-Check): Ein Podcast über drei gefeierte Junggründer hat dich begeistert („Einfach kündigen und loslegen!“). Dein Bauch ruft: „Mein Produkt klappt zu 95 % in 3 Monaten!“ Wie kalibrierst du dich?',
                  choices: [
                    {
                      text: 'Survivorship Bias erkennen & Außenperspektive nutzen: Echte Basisraten junger Gründungen prüfen, die eigenen Chancen realistisch in Wahrscheinlichkeiten schätzen (z. B. 35 % im ersten Jahr) und ein 12-Monats-Pre-Mortem schreiben.',
                      next: 's2_steel',
                      score: 2,
                      feedback: 'Herausragend! Du schützt dich gegen Survivorship Bias, Optimismus-Bias und Planungsfehlschluss zugleich.',
                      effects: { prozess: 20, robust: 20 },
                    },
                    {
                      text: 'Dem 95-%-Bauchgefühl vertrauen — Zweifel ziehen nur die Motivation herunter.',
                      next: 's2_blind',
                      score: 0,
                      feedback: 'Voller WYSIATI- & Survivorship-Reflex: Du blendest Basisraten und Risiken komplett aus.',
                      effects: { prozess: -15, robust: -20 },
                    },
                  ],
                },
                {
                  id: 's2_steel',
                  text: 'Schritt 2 (Gegenprobe): Dein Pre-Mortem zeigt ein klares Hauptrisiko: fehlende zahlende Erstkunden. Eine gute Freundin rät dir eher zum festen Job. Dein Confirmation Bias will sie sofort abwimmeln.',
                  choices: [
                    {
                      text: 'Steelmanning anwenden: Ihre stärksten Gründe für den festen Job schriftlich ausarbeiten — und statt eines Falschen Dilemmas einen Mittelweg prüfen (z. B. 80-%-Job + 6 Monate zahlende Testkunden gewinnen, klare Kill Criteria).',
                      next: 's3_eval',
                      score: 2,
                      feedback: 'Meisterhaft! Steelmanning bricht deinen Confirmation Bias, und das Öffnen des Falschen Dilemmas senkt das Risiko drastisch.',
                      effects: { prozess: 20, robust: 25 },
                    },
                    {
                      text: 'Ihre Kritik ignorieren und nur noch Leute fragen, die deine Idee toll finden.',
                      next: 's3_eval_weak',
                      score: 0,
                      feedback: 'Echokammer! Ohne Steelmanning bleiben genau deine größten blinden Flecken unentdeckt.',
                      effects: { prozess: -15, robust: -10 },
                    },
                  ],
                },
                {
                  id: 's2_blind',
                  text: 'Schritt 2 (Rettungsanker): Vor der Unterschrift auf deiner Kündigung mahnt dich eine Freundin zur Vorsicht und nennt konkrete Finanzrisiken. Wie reagierst du?',
                  choices: [
                    {
                      text: 'Jetzt noch rechtzeitig System 2 wecken: Steelmanning ihrer Einwände schreiben, ein 15-Minuten-Pre-Mortem machen und einen risikoarmen Zwischentest (Teilzeit + echte Vorbestellungen) einbauen.',
                      next: 's3_eval',
                      score: 2,
                      feedback: 'Starke Kurve gekriegt! Ein kontrollierter Test schützt dich vor dem Blindflug.',
                      effects: { prozess: 20, robust: 20 },
                    },
                    {
                      text: 'Sofort kündigen: „Entweder All-in oder ich bleibe ewig unglücklich!“',
                      next: 's3_eval_weak',
                      score: 0,
                      feedback: 'Falsches Dilemma + volle Verlustaversion-Falle — ohne jedes Sicherheitsnetz.',
                      effects: { prozess: -15, robust: -20 },
                    },
                  ],
                },
                {
                  id: 's3_eval',
                  text: 'Schritt 3 (6 Monate später — Auswertung): Du hast deine Annahmen vorab im Entscheidungstagebuch notiert. Der Pilot zeigt: Die erste Produktidee kam trotz starker Umsetzung nur auf 10 % Nachfrage (unter deinem Kill Criterion von 30 %), dafür fragten Kunden begeistert nach einem anderen Teilmodul!',
                  choices: [
                    {
                      text: 'Kein Resulting, kein Hindsight Bias, keine Sunk Costs: Den starken Entscheidungsprozess anerkennen, das tote Feature per Null-Basis-Frage stoppen und das begehrte Teilmodul ausbauen!',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Absolute Spitzenklasse! Du kombinierst Anti-Resulting, Entscheidungstagebuch und Sunk-Cost-Immunität zu echtem Fortschritt.',
                      effects: { prozess: 15, robust: 15 },
                    },
                    {
                      text: 'Dich selbst verurteilen („Hätte ich doch vorher wissen müssen!“) und aus Trotz am alten Feature festhalten.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Rückschaufehler + Sunk-Cost-Fallacy am Zielstrich — schade nach dem starken Start!',
                      effects: { prozess: -15, robust: -15 },
                    },
                  ],
                },
                {
                  id: 's3_eval_weak',
                  text: 'Schritt 3 (6 Monate später): Deine Reserven schrumpfen, weil das Produkt nicht wie erhofft läuft. Wie entscheidest du jetzt über die nächsten 6 Monate?',
                  choices: [
                    {
                      text: 'Ehrlichen Cut machen: Sunk Costs abschreiben, Null-Basis-Frage stellen und künftig jede große Weichenstellung mit Außenperspektive, Pre-Mortem und Checkliste absichern.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Wichtige Lernkurve! Ein ehrlicher Neustart ohne Sunk-Cost-Falle spart die nächsten Jahre.',
                      effects: { prozess: 20, robust: 20 },
                    },
                    {
                      text: 'Noch einen hohen Privatkredit aufnehmen, „weil die letzten 6 Monate sonst umsonst waren“.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Sunk-Cost-Eskalation in der Verlustzone — der teuerste Fehler der Entscheidungspsychologie.',
                      effects: { prozess: -20, robust: -25 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Kurs-Finale mit Bravour gemeistert! Du denkst probabilistisch, nutzt Pre-Mortem, Steelmanning, Außenperspektive und Null-Basis-Frage — willkommen auf Meister-Niveau des kritischen Denkens!',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Stark durchgekämpft! Du siehst in Aktion, wie jede einzelne Methode — vom Pre-Mortem bis zur Null-Basis-Frage — teure Fehler abfedert.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Harte Lektion! Ohne Basisraten, Pre-Mortem und Sunk-Cost-Grenze übernimmt das Wunschdenken. Starte das Finale noch einmal und nutze dein volles Entscheidungs-Cockpit!',
                  choices: [],
                },
              ],
              hints: ['Kombiniere Außenperspektive + Pre-Mortem am Start, Steelmanning + Mittelwege in der Mitte und Null-Basis-Frage ohne Resulting am Ende!'],
            },
          ],
        }),
      },
    ],
    test: makeSet('spcg-st4-test', now, {
      kind: 'general',
      topic: 'Stufentest: Fehlschlüsse, Statistik-Kompetenz & Entscheidungs-Werkzeuge',
      intro: 'Abschluss-Check zu Scheinargumenten, Survivorship Bias, relativen vs. absoluten Risiken, Simpson-Paradoxon, Pre-Mortem, Steelmanning und Anti-Resulting.',
      labs: [],
      tasks: [
        {
          type: 'annotate',
          mode: 'mark',
          sourceTitle: 'Kurzer Meinungs- und Zahlen-Check',
          prompt: 'Markiere in diesem Text genau die Stellen für **Strohmann**, **Survivorship Bias** und **Relatives Risiko ohne Basis**.',
          tags: [
            { id: 'straw', label: 'Strohmann', color: '#d97706' },
            { id: 'surv', label: 'Survivorship Bias', color: '#09817e' },
            { id: 'rel', label: 'Relatives Risiko ohne Basis', color: '#e11d48' },
          ],
          markup:
            'Mein Vorredner fordert mehr Transparenz bei Daten — [[er will also den gesamten digitalen Fortschritt verbieten!|straw|Verzerrung ins Extreme]]. Schau dir doch die zehn reichsten Unternehmer an: [[Alle haben ohne Sicherheitsnetz gezockt, also ist blindes Risiko der perfekte Erfolgsweg|surv|Ausgeschiedene Gescheiterte fehlen komplett]]. Und laut einer Studie [[senkt unser neues Produkt ein Risiko um gigantische 60 Prozent|rel|Ohne absolute Ausgangsrate nicht beurteilbar]]!',
          hints: ['Extreme Verzerrung = Strohmann; nur Top-10-Gewinner = Survivorship Bias; „60 Prozent“ ohne Ausgangszahl = Relatives Risiko.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Beispiel dem passenden Konzept aus Stufe 4 zu.',
          groups: ['Korrelation ≠ Kausalität', 'Simpson-Paradoxon', 'Steelmanning', 'Resulting'],
          items: [
            { text: 'Vor der Kritik an einem Vorschlag zuerst dessen bestmögliche, fairste Begründung ausarbeiten', group: 2 },
            { text: 'Eine leichtsinnige Entscheidung ohne Prüfung nachträglich als „genial“ loben, nur weil sie durch Glück gut ausging', group: 3 },
            { text: 'Mehr Feuerwehrleute am Brandort hängen mit größerem Schaden zusammen — Ursache ist die Brandgröße als Drittvariable', group: 0 },
            { text: 'Verfahren X schlägt Verfahren Y sowohl in Gruppe 1 als auch in Gruppe 2, liegt aber in der zusammengefassten Gesamttabelle hinten', group: 1 },
          ],
          hints: ['Beste Gegenthese = Steelmanning; Urteil nur nach Glück/Pech = Resulting; Drittvariable = Korrelation ≠ Kausalität; Trendumkehr beim Aggregieren = Simpson-Paradoxon.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Auswertung einer Pre-Mortem-Sitzung und Risikostatistik.',
          steps: [
            'Im Pre-Mortem nimmt das Team vor Projektstart an, das Projekt sei ein Jahr später gescheitert, um Risiken früh aufzudecken.',
            'Jedes Mitglied schreibt seine Risikogründe zunächst still für sich auf, um Ankereffekte im Raum zu vermeiden.',
            'Wenn ein Medikament das Risiko von 1 auf 0,5 von 1.000 Personen senkt, beträgt die relative Risikoreduktion 50 % und die absolute Risikoreduktion ebenfalls genau 50 Prozentpunkte.',
            'Für faire Bewertungen sollte man die Außenperspektive (Basisraten ähnlicher Projekte) einbeziehen.',
          ],
          errorIndex: 2,
          fixes: [
            'Falsch! Relativ sind es zwar −50 %, aber absolut sinkt das Risiko nur um 0,5 Fälle pro 1.000 Personen — also genau **−0,05 Prozentpunkte**, niemals 50 Prozentpunkte!',
            'Pre-Mortems dürfen immer erst nach Projektende stattfinden.',
            'Stilles Aufschreiben verstärkt Gruppendenken.',
          ],
          correctFix: 0,
          hints: ['Prüfe den Unterschied zwischen 50 % relativ und 50 Prozentpunkten absolut in Schritt 3!'],
        },
        {
          type: 'order',
          prompt: 'Ordne diesen 4-Schritt-Faktencheck für eine reißerische Studien-Schlagzeile in die logischste Prüf-Reihenfolge.',
          items: [
            'Behauptung und genaue Zahlen aus der Originalquelle heraussuchen (statt nur die Überschrift zu lesen).',
            'Relative Prozentangaben in absolute Zahlen pro 1.000 Personen (natürliche Häufigkeiten) übersetzen.',
            'Prüfen, ob Daten fehlen (Survivorship Bias), Drittvariablen (Confounder / Simpson-Paradoxon) wirken oder eine Kontrollgruppe fehlt.',
            'Die stärkste Gegenerklärung (Steelmanning) prüfen und eine kalibrierte, probabilistische Einschätzung formulieren.',
          ],
          hints: ['Quelle prüfen → absolute Zahlen berechnen → fehlende Daten/Confounder checken → Gegenhypothese prüfen.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über kritisches Denken und gute Entscheidungen sind zutreffend?',
          options: [
            'Abraham Wald löste das Bomber-Problem, indem er die unsichtbare Gruppe der abgestürzten Flugzeuge mitdachte (Survivorship Bias).',
            'Entscheidungsqualität sollte am Prozess (Daten, Basisrate, Pre-Mortem) gemessen werden, nicht allein am einmaligen Zufalls-Ergebnis (Anti-Resulting).',
            'Gute Checklisten entlasten das Arbeitsgedächtnis und verhindern Routine-Übersehen gerade bei erfahrenen Profis unter Stress.',
            'Ein Ad-hominem-Angriff widerlegt eine mathematische Rechnung automatisch, wenn der Sprecher unsympathisch ist.',
          ],
          correct: [0, 1, 2],
          hints: ['Ändert die Sympathie einer Person etwas an der logischen Richtigkeit ihrer Rechnung?'],
        },
      ],
    }),
    project: {
      title: 'Abschluss-Projekt: Dein persönliches Entscheidungs- & Debiasing-Playbook',
      brief: 'Erstelle dein kompaktes 1-Seiten-Playbook für kluges Denken im Alltag, Studium und Beruf — angewendet auf eine echte, anstehende Entscheidung oder ein wichtiges Projekt.',
      steps: [
        'Entscheidung & Außenperspektive: Beschreibe dein Vorhaben in 3 Sätzen, formuliere deine Start-Prognose als konkrete Wahrscheinlichkeit (z. B. „65 % Erfolg“) und prüfe eine echte Basisrate (Reference Class).',
        'Pre-Mortem (5 Minuten): Stell dir vor, in 12 Monaten ist dein Vorhaben gescheitert — liste die 3 wahrscheinlichsten Ursachen und je eine konkrete Gegenmaßnahme plus ein klares Abbruch-Kriterium (Kill Criterion) auf.',
        'Steelmanning & Medien-Check: Formuliere das stärkste mögliche Gegenargument gegen deinen Plan (Steelman) und prüfe, ob du dich irgendwo auf relative Zahlen ohne Basis, anekdotische Verfügbarkeit oder Survivorship Bias gestützt hast.',
        'Meine 5-Punkte-Checkliste: Fasse deine persönlichen 5 Lieblings-Stoppfragen aus allen vier Stufen (Wahrnehmung/Fokus, Gedächtnis/Lernen, Biases/Prospect Theory, Logik/Statistik) als dauerhafte Checkkarte zusammen.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Probabilistische Startprognose inklusive realistischer Außenperspektive (Basisrate)', points: 2 },
        { criterion: 'Konkretes Pre-Mortem mit 3 realistischen Scheitergründen, Gegenmaßnahmen und Kill Criterion', points: 3 },
        { criterion: 'Faires Steelmanning der Gegenseite plus Prüfung auf statistische oder kognitive Verzerrungen', points: 3 },
        { criterion: 'Alltagstaugliche 5-Punkte-Checkliste über alle vier Kursstufen hinweg', points: 2 },
      ],
      solution:
        'Mein Entscheidungs-Playbook (Beispiel: Berufsbegleitende Weiterbildung über 12 Monate):\n1. Entscheidung & Außenperspektive: Ich plane eine 12-monatige Datenanalyse-Weiterbildung (8 h/Woche). Außenperspektive: Laut Anbieter schließen ca. 65 % berufsbegleitend erfolgreich ab — meine kalibrierte Start-Prognose liegt bei 70 %.\n2. Pre-Mortem („Nach 12 Monaten abgebrochen — warum?“):\n- Grund 1: Zeitdruck im Job frisst die 8 h → Gegenmaßnahme: 2 feste 90-Min.-Fokusblöcke vor Arbeitsbeginn (Monotasking, Handy im Flur) + 2× am Wochenende.\n- Grund 2: Passives Videoschauen ohne Behalten → Gegenmaßnahme: Nach jedem Modul Active Recall + Spacing-Karten.\n- Grund 3: Falscher Kursinhalt → Kill Criterion: Wenn ich nach 6 Wochen weniger als 50 % Praxisrelevanz sehe, kündige ich per Null-Basis-Frage ohne Sunk-Cost-Reue.\n3. Steelmanning & Statistik-Check: Stärkstes Gegenargument: „Die 2.400 € und 400 Stunden könnten auch in ein konkretes Praxis-Portfolio-Projekt im Job fließen, das schneller sichtbar wirkt.“ Zudem prüfe ich die „+40 % Gehalt“-Werbung des Anbieters auf Survivorship Bias und absolute Basisdaten.\n4. Meine 5-Punkte-Checkkarte: (1) Habe ich echte Fokuszeit statt Task-Switching? (2) Rufe ich aktiv ab statt nur zu lesen? (3) Was sagen Basisrate & absolute Zahlen pro 1.000? (4) Was ist das stärkste Gegenargument (Steelman)? (5) Würde ich das heute bei Null neu starten (Null-Basis-Frage)?',
    },
  };

  return {
    id: 'starter-psych-cognitive',
    starterVersion: STARTER_VERSION,
    topic: 'Kognitive Psychologie, Gedächtnis & Denkfehler',
    title: 'Kognitive Psychologie, Gedächtnis & Denkfehler',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 3,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Psychologie, Kommunikation & Kritisches Denken', why: '4-Ohren-Modell, Gewaltfreie Kommunikation, Verhandlung & Gewohnheiten direkt anwenden' },
      { title: 'Statistik & Wahrscheinlichkeit', why: 'Bayes, bedingte Wahrscheinlichkeiten und Hypothesentests mathematisch meistern' },
      { title: 'Formale Logik & Argumentation', why: 'Aussagenlogik, Beweisverfahren und Fehlschlüsse noch präziser formalisieren' },
    ],
    plan: {
      approach:
        'In 4 Stufen (12 Lektionen) erforschst du die faszinierende Architektur des menschlichen Denkens: von Wahrnehmungs-Konstruktion, Gestaltgesetzen, dem unsichtbaren Gorilla, Multitasking-Mythos, Stroop-Labor und Kahnemans System 1 & 2 über Baddeleys Arbeitsgedächtnis, Cognitive Load, Ebbinghaus, Active Recall, Schlafkonsolidierung und Elizabeth Loftus’ falsche Erinnerungen bis zu Linda-Problem, Basisraten, Anker- und Framing-Experimenten, Prospect Theory, logischen Fehlschlüssen, Survivorship Bias, Simpson-Paradoxon, Pre-Mortem, Steelmanning und probabilistischem Denken.',
      duration: 'ca. 3–4 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
