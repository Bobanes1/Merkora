import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

// =====================================================================
// Aufklärung, Französische Revolution & Napoleon (1700–1815)
// =====================================================================
export function buildHistoryFrenchRevSkill(now: number): Skill {
  const s1: Stage = {
    id: 'sfrev-st1',
    name: 'Stufe 1: Absolutismus & das Zeitalter der Aufklärung',
    goal: 'Das Herrschafts- und Ständesystem des Ancien Régime durchschauen, die Schlüsselideen der Aufklärung sauber unterscheiden und erklären, warum Amerika und Frankreichs Finanz- und Hungerkrise 1788/89 zur Explosion führten.',
    sheet: `# Aufklärung & Vorabend der Revolution – Spickzettel (Stufe 1)

- **Absolutismus (Ludwig XIV., 1643–1715):** Alle Staatsgewalt liegt beim König (*Gottesgnadentum*, „L’État, c’est moi“). Machtstützen: **Versailles** (Bindung des Adels), **stehendes Heer**, **zentralisierte Bürokratie**, **Merkantilismus** (Jean-Baptiste Colbert) sowie Zensur & *Lettres de cachet*.
- **Ständegesellschaft (*Ancien Régime*):**
  - **1. Stand (Klerus, ~0,5 %):** ~10 % Landbesitz, steuerfrei, erhebt den kirchlichen *Zehnt*.
  - **2. Stand (Adel, ~1,5 %):** ~25–30 % Landbesitz, steuerfrei, Monopol auf Offiziers- & Spitzenämter, Feudalabgaben.
  - **3. Stand (~98 %):** Bauern (~80 %), städtische Handwerker & Arbeiter sowie aufsteigendes Bürgertum (*Bourgeoisie*). Trägt fast die gesamte Steuerlast (**Taille**, **Gabelle**) ohne politische Mitsprache.
- **Ideen der Aufklärung:**
  - **Immanuel Kant (1784):** *„Sapere aude!“* — Ausgang des Menschen aus seiner selbstverschuldeten Unmündigkeit durch Vernunft.
  - **Montesquieu (1748):** **Gewaltenteilung** (Legislative, Exekutive, Judikative kontrollieren sich gegenseitig).
  - **Jean-Jacques Rousseau (1762):** **Gesellschaftsvertrag** (*Du contrat social*) & **Volkssouveränität** (*Volonté générale* / Gemeinwille).
  - **Voltaire:** Religiöse Toleranz, Meinungsfreiheit, Kampf gegen Zensur & Justizwillkür.
  - **John Locke (1689):** Natürliche Grundrechte auf Leben, Freiheit und Eigentum.
- **Katalysatoren 1776–1789:**
  - **Amerikanische Unabhängigkeit (1776) & Verfassung (1787):** Aufklärung erstmals in staatlicher Praxis — Frankreichs Militärhilfe (Lafayette) kostet über **1 Mrd. Livres**.
  - **Staatskrise 1788/89:** Rund **50 %** des Haushalts gehen für Schuldendienst drauf; Adels-*Parlements* blockieren jede Steuerreform; **Hagelsturm 1788 & harter Winter 1788/89** treiben Brotpreise auf 50–80 % eines Handwerkerlohns.`,
    lessons: [
      {
        id: 'sfrev-l1',
        title: 'Absolutismus & Ständegesellschaft: Das System des Ancien Régime',
        goal: 'Verstehen, wie Ludwig XIV. seine Alleinherrschaft absicherte, wie die drei Stände verteilt waren und warum das System strukturell ungerecht und unreformierbar war.',
        set: makeSet('sfrev-l1-set', now, {
          kind: 'general',
          topic: 'Absolutismus, Versailles & die Drei-Stände-Gesellschaft',
          intro: 'Goldene Spiegelsäle in Versailles, hungergeplagte Dörfer im Land: Um zu begreifen, warum 1789 ganz Frankreich explodierte, müssen wir zuerst die Spielregeln des **Ancien Régime** (der alten Ordnung) kennen.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Akte Versailles 1788',
            role: 'Historischer Ermittler',
            setting: 'Königreich Frankreich am Vorabend der Revolution',
            goal: 'Entschlüssle, wie Macht, Boden und Steuern im Ancien Régime verteilt waren — und warum das System von innen heraus bankrottging.',
          },
          hook: {
            title: 'Erst schätzen: Wie groß war der Dritte Stand?',
            text: 'Im Frankreich des 18. Jahrhunderts teilte das Gesetz alle Menschen in drei feste **Stände**: Klerus (1. Stand), Adel (2. Stand) und alle übrigen Bürger, Handwerker und Bauern (3. Stand). Wie viel Prozent der rund 27 Millionen Franzosen gehörten 1789 zum **Dritten Stand**?',
            analogy: 'Denk an eine sehr spitze Pyramide: Eine winzige privilegierte Elite thront über fast der gesamten arbeitenden Bevölkerung.',
            check: {
              type: 'estimate',
              q: 'Bevölkerungsanteil des Dritten Standes in Frankreich um 1789:',
              min: 50,
              max: 100,
              step: 1,
              unit: '%',
              answer: 98,
              tolerance: 4,
              why: 'Rund **98 %** der Bevölkerung gehörten zum Dritten Stand — Klerus (~0,5 %) und Adel (~1,5 %) machten zusammen nur etwa 2 % aus, besaßen aber riesige Ländereien und Steuerprivilegien.',
            },
          },
          glossary: [
            { term: 'Ancien Régime', def: 'Die absolutistische und ständische Gesellschafts- und Herrschaftsordnung Frankreichs vor 1789.' },
            { term: 'Gottesgnadentum', def: 'Lehre, nach der der Monarch seine Herrschaft direkt von Gott erhält und keinem Parlament Rechenschaft schuldet.' },
            { term: 'Merkantilismus', def: 'Staatlich gelenkte Wirtschaftspolitik des Absolutismus (Zölle, Manufakturen, Exportüberschuss), geprägt von Jean-Baptiste Colbert.' },
            { term: 'Taille & Gabelle', def: 'Zentrale Steuern des Dritten Standes: die direkte Grund-/Einkommensteuer (Taille) und die verhasste Salzsteuer (Gabelle).' },
            { term: 'Lettres de cachet', def: 'Königliche Haftbefehle, mit denen Menschen ohne Gerichtsprozess auf unbestimmte Zeit eingesperrt werden konnten.' },
          ],
          bites: [
            {
              title: 'Der Sonnenkönig & das Uhrwerk des Absolutismus',
              text: 'Unter **Ludwig XIV.** (Regierungszeit 1643–1715) erreichte der **Absolutismus** in Frankreich seine Vollendung. Der Monarch verstand sich als alleiniger Gesetzgeber, oberster Richter und oberster Heerführer — legitimiert durch das **Gottesgnadentum**, nicht durch die Zustimmung der Beherrschten. Um seine Macht abzusichern, baute er fünf feste Säulen auf: ein **stehendes Heer**, eine dem König ergebene **zentrale Verwaltung** (*Intendanten*), die staatlich gelenkte Wirtschaft des **Merkantilismus** (unter Finanzminister Colbert), eine **staatsnahe Kirche** sowie strenge **Zensur** samt willkürlicher Haftbefehle (*Lettres de cachet*). Sein prächtiges Schloss **Versailles** war dabei weit mehr als Luxus: Es war ein raffinierter „goldener Käfig“, in dem der Hochadel durch Hofämter, Feste und Schulden an den König gebunden und politisch entmachtet wurde.',
              analogy: 'Versailles funktionierte wie ein riesiges Theater, in dem der König Regisseur, Hauptdarsteller und Kritiker zugleich war — wer im Publikum fehlte, verlor sofort Einfluss und Gunst.',
              takeaway: 'Absolutismus heißt ungeteilte Herrschaft aus Gottesgnadentum, gestützt auf Heer, Bürokratie, Merkantilismus und den Hof von Versailles.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welchen politischen Zweck verfolgte Ludwig XIV. mit der aufwendigen Hofhaltung in Versailles vor allem?',
                options: [
                  'Er wollte den mächtigen Hochadel an den Hof binden, kontrollieren und politisch entmachten.',
                  'Er wollte dort ein frei gewähltes Parlament der Provinzen einrichten.',
                  'Er wollte die Hauptstadt näher an die englische Küste verlegen.',
                ],
                correct: 0,
                why: 'In Versailles verwandelte Ludwig XIV. ehemals rebellische Provinzadlige in abhängige Höflinge, die um königliche Gunst und Pensionen wetteiferten.',
              },
            },
            {
              title: 'Die Ständepyramide: Zwei Prozent Privilegien, 98 Prozent Last',
              text: 'Die französische Gesellschaft war rechtlich in **drei Stände** gegliedert, die über Geburt oder Amt festgelegt waren — von Gleichheit vor dem Gesetz fehlte jede Spur. Der **1. Stand (Klerus, ca. 0,5 %)** besaß rund 10 % des Bodens, kassierte den kirchlichen **Zehnt** und zahlte statt regulärer Steuern nur freiwillige „Geschenke“ (*Don gratuit*). Der **2. Stand (Adel, ca. 1,5 %)** hielt rund 25–30 % des Landes, beanspruchte Offiziers- und Spitzenämter exklusiv für sich, erhob Feudalabgaben von den Bauern und war von der wichtigsten direkten Steuer befreit. Der **3. Stand (ca. 98 %)** umfasste eine extrem vielfältige Masse: über 80 % arme, oft landlose **Bauern**, städtische **Handwerker und Tagelöhner** sowie das wohlhabende, gebildete **Bürgertum (*Bourgeoisie*)** aus Kaufleuten, Ärzten und Juristen — und dieser Stand schulterte fast sämtliche Steuern (**Taille**, **Gabelle**) sowie Frondienste.',
              contrast: {
                myth: 'Der Dritte Stand bestand ausschließlich aus bitterarmen, ungebildeten Bauern.',
                reality: 'Er umfasste 98 % der Bevölkerung — von landlosen Bauern bis zu reichen Bankiers, Verlegern und Juristen der Bourgeoisie, die wirtschaftlich stark, aber politisch rechtlos waren.',
                why: 'Gerade das gebildete Bürgertum formulierte später die politischen Forderungen der Revolution.',
              },
              takeaway: 'Klerus und Adel (~2 %) hielten Boden, Ämter und Steuerfreiheit; der Dritte Stand (~98 %) finanzierte den Staat fast allein.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im Ancien Régime zahlten Adel und Klerus wegen ihres großen Grundbesitzes die höchsten direkten Steuern an den Staat.',
                answer: false,
                why: 'Genau das Gegenteil war der Fall: Die direkte Hauptsteuer (**Taille**) musste fast ausschließlich vom Dritten Stand bezahlt werden.',
              },
            },
            {
              title: 'Warum das System strukturell bankrott und unreformierbar war',
              text: 'Der Prunk von Versailles und vor allem Jahrzehnte teurer Großmachtkriege unter Ludwig XIV., Ludwig XV. und Ludwig XVI. verschlangen gigantische Summen. Dennoch hätte das reiche Frankreich seine Schulden bezahlen können — wenn jene Gruppen Steuern gezahlt hätten, die das Vermögen besaßen. Doch genau hier saß die **strukturelle Falle** des Ancien Régime: Immer wenn königliche Reformminister versuchten, eine allgemeine Grundsteuer für Adel und Klerus einzuführen, blockierten die von Adligen beherrschten obersten Gerichtshöfe (**Parlements**) die Gesetze und beriefen sich auf ihre „alten Freiheiten“. So schützte der Staat seine reichsten Schichten, presste die ärmsten bis an die Grenze der Existenz aus — und verlor gleichzeitig die Loyalität des aufsteigenden Bürgertums.',
              pitfall: 'Verwechsle die französischen **Parlements** des Ancien Régime nicht mit modernen Parlamenten! Es waren keine gewählten Volksvertretungen, sondern erbliche bzw. käufliche **Adelsgerichtshöfe**, die Steuerprivilegien verteidigten.',
              takeaway: 'Nicht Armut Frankreichs, sondern die Steuerprivilegien der Eliten und die Blockade der Adels-Parlements machten das Ancien Régime unreformierbar.',
              check: {
                type: 'gap',
                prompt: 'Wer blockierte im 18. Jahrhundert immer wieder die Steuerreformen der königlichen Minister?',
                answer: ['Parlements', 'Adelsgerichtshöfe', 'Adel'],
                options: ['Parlements', 'Sansculotten', 'Generalstände', 'Jakobiner'],
                why: 'Die von Adligen dominierten obersten Gerichtshöfe (**Parlements**) verweigerten die Registrierung neuer Steuergesetze, die ihre Privilegien angetastet hätten.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die fünf Machtstützen des französischen Absolutismus unter Ludwig XIV.',
              diagram: {
                type: 'hierarchy',
                title: 'Machtarchitektur des Absolutismus',
                root: 'König von Gottes Gnaden',
                children: [
                  { label: 'Militär & Zwang', children: ['Stehendes Heer', 'Lettres de cachet'] },
                  { label: 'Staat & Finanzen', children: ['Intendanten (Bürokratie)', 'Merkantilismus (Colbert)'] },
                  { label: 'Hof & Kontrolle', children: ['Versailles (Adelsbindung)', 'Zensur & Staatskirche'] },
                ],
              },
            },
            {
              caption: 'Die Drei-Stände-Pyramide im Ancien Régime (ca. 1789).',
              diagram: {
                type: 'pyramid',
                title: 'Gesellschaftsordnung im Ancien Régime',
                levels: [
                  'König (Absoluter Herrscher)',
                  '1. Stand: Klerus (~0,5 % | steuerfrei | Zehnt)',
                  '2. Stand: Adel (~1,5 % | steuerfrei | Ämtermonopol)',
                  '3. Stand: Bürger, Handwerker & Bauern (~98 % | Hauptsteuerlast)',
                ],
              },
            },
          ],
          example: {
            problem: 'Ein wohlhabender Kaufmann aus Lyon verdient zehnmal so viel wie ein verarmter Landadliger. Warum ist der Kaufmann 1788 dennoch tief unzufrieden mit dem Ancien Régime?',
            steps: [
              'Obwohl der Kaufmann über Steuern (Taille, Zölle) und Handel den Staat mitfinanziert, bleibt er rechtlich Teil des **Dritten Standes** ohne politische Mitsprache.',
              'Hohe Posten im Militär, in der Diplomatie und in der Regierung sind durch Geburt dem **Adel** vorbehalten — Leistung allein reicht nicht.',
              'Während er voll besteuert wird, genießen selbst reiche Hofadlige und Bischöfe umfangreiche **Steuerbefreiungen**.',
            ],
            answer: 'Das Bürgertum trug wirtschaftliche Leistung und Steuern, blieb aber von politischer Macht, Ämtern und rechtlicher Gleichheit ausgeschlossen.',
            whatIf: {
              question: 'Was wäre geschehen, wenn Adel und Klerus 1787 freiwillig einer allgemeinen Grundsteuer zugestimmt hätten?',
              answer: 'Die akute Finanzkrise hätte kurzfristig entschärft werden können — doch der grundsätzliche Konflikt um Rechtsgleichheit, Verfassung und politische Mitsprache des Dritten Standes war durch die Aufklärung bereits unaufhaltsam gewachsen.',
            },
          },
          labs: [
            {
              type: 'timeline',
              title: 'Vom Sonnenkönig zur Krise des Ancien Régime',
              mode: 'view',
              events: [
                { year: 1643, title: 'Thronbesteigung Ludwigs XIV.', summary: 'Beginn der längsten Regierungszeit Europas (72 Jahre).' },
                { year: 1661, title: 'Alleinregierung Ludwigs XIV.', summary: 'Kein Erster Minister mehr; Ausbau des Merkantilismus unter Colbert.' },
                { year: 1682, title: 'Umzug des Hofes nach Versailles', summary: 'Zentralisierung der Macht und Bindung des Hochadels an den Hof.' },
                { year: 1715, title: 'Tod Ludwigs XIV.', summary: 'Frankreich ist glanzvoll, aber durch Kriege bereits hoch verschuldet.' },
                { year: 1774, title: 'Regierungsantritt Ludwigs XVI.', summary: 'Er übernimmt leere Kassen und scheiternde Reformversuche.' },
                { year: 1789, title: 'Einberufung der Generalstände', summary: 'Das Ancien Régime bricht unter Finanz- und Legitimitätskrise zusammen.' },
              ],
              ask: 'Verfolge auf der Zeitleiste den Weg vom Höhepunkt des Absolutismus (1661/1682) bis zur tiefen Staatskrise 1789.',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes Merkmal und jede Bevölkerungsgruppe dem richtigen Stand im Ancien Régime zu.',
              groups: ['1. Stand (Klerus)', '2. Stand (Adel)', '3. Stand (Bürger & Bauern)'],
              items: [
                { text: 'Erhält den kirchlichen Zehnt und besitzt ca. 10 % des Landes', group: 0 },
                { text: 'Monopol auf Offiziersstellen und hohe Hofämter', group: 1 },
                { text: 'Kaufleute, Juristen und Ärzte der Bourgeoisie', group: 2 },
                { text: 'Trägt die Hauptlast von Taille, Gabelle und Frondiensten', group: 2 },
                { text: 'Bischöfe, Äbte und einfache Dorfpfarrer (~0,5 % der Bevölkerung)', group: 0 },
                { text: 'Erhebt Feudalabgaben von Bauern und verteidigt Privilegien in den Parlements', group: 1 },
              ],
              hints: ['Frage bei jedem Punkt: Geistlichkeit, Geburtsadel oder die steuerzahlenden 98 %?'],
              explain: 'Die Ständegesellschaft koppelte Landbesitz, Ämter und Steuerfreiheit starr an die ersten beiden Stände (~2 %).',
            },
            makeLabelTask(
              'Beschrifte die verdeckten Elemente in der Machtarchitektur des Absolutismus.',
              {
                type: 'hierarchy',
                title: 'Machtarchitektur des Absolutismus',
                root: 'König von Gottes Gnaden',
                children: [
                  { label: 'Militär & Zwang', children: ['Stehendes Heer', 'Lettres de cachet'] },
                  { label: 'Staat & Finanzen', children: ['Intendanten', 'Merkantilismus'] },
                  { label: 'Hof & Kontrolle', children: ['Versailles', 'Zensur'] },
                ],
              },
              [0, 2, 5, 8],
              ['Denk an das Legitimationsprinzip oben, das dauerhafte Militär, die Wirtschaftspolitik und das Schloss bei Paris.'],
              'Gottesgnadentum, stehendes Heer, Merkantilismus und Versailles bildeten das Rückgrat des französischen Absolutismus.',
            ),
            {
              type: 'cloze',
              afterBite: 2,
              prompt: 'Ergänze die zentralen Fachbegriffe zur Ordnung vor 1789.',
              text: 'Die absolutistische und ständische Ordnung Frankreichs vor 1789 nennt man {{1}}. Während der Monarch seine ungeteilte Macht aus dem {{2}} ableitete, musste fast allein der Dritte Stand die direkte Hauptsteuer, die {{3}}, sowie die verhasste Salzsteuer zahlen.',
              gaps: [['Ancien Régime', 'Ancien Regime'], ['Gottesgnadentum'], ['Taille']],
              distractors: ['Code Civil', 'Zehnt'],
              hints: ['Französischer Ausdruck für „alte Ordnung“; religiöse Herrschaftsbegründung; direkte Grundsteuer.'],
              explain: 'Das Ancien Régime stützte sich auf Gottesgnadentum und Steuerprivilegien — die Taille traf fast nur den Dritten Stand.',
            },
            {
              type: 'spotError',
              prompt: 'In dieser Beschreibung der französischen Ständegesellschaft steckt ein schwerer historischer Fehler. Entlarve ihn!',
              steps: [
                'Unter Ludwig XIV. entwickelte sich Versailles zum prunkvollen Zentrum, an dem der Hochadel politisch gezähmt wurde.',
                'Rund 98 % der Bevölkerung gehörten zum Dritten Stand, zu dem sowohl arme Bauern als auch reiche Bürger zählten.',
                'Die französischen Parlements waren frei gewählte Volksvertretungen des Dritten Standes, die für gleiche Steuern für alle kämpften.',
              ],
              errorIndex: 2,
              fixes: [
                'Die **Parlements** waren keine gewählten Volksvertretungen, sondern von **Adligen beherrschte Gerichtshöfe**, die Steuerreformen gerade blockierten!',
                'Ludwig XIV. regierte nicht in Versailles, sondern ausschließlich in London.',
                'Zum Dritten Stand gehörten weniger als 20 % der Franzosen.',
              ],
              correctFix: 0,
              hints: ['Was waren die „Parlements“ im 18. Jahrhundert wirklich?'],
              explain: 'Die Parlements waren erbliche/käufliche Adelsgerichtshöfe und verteidigten die Steuerprivilegien gegen königliche Reformen.',
            },
            {
              type: 'multi',
              prompt: 'Welche Faktoren machten das Ancien Régime am Ende des 18. Jahrhunderts strukturell krisenanfällig?',
              options: [
                'Die reichsten Gruppen (Adel und Klerus) waren von der wichtigsten direkten Steuer befreit',
                'Das wirtschaftlich starke Bürgertum blieb von politischer Mitbestimmung und hohen Ämtern ausgeschlossen',
                'Erbliche Adelsgerichtshöfe (Parlements) blockierten königliche Steuerreformen',
                'Bauern besaßen in Frankreich das alleinige Wahlrecht und überstimmten regelmäßig den König',
              ],
              correct: [0, 1, 2],
              hints: ['Gab es vor 1789 überhaupt ein allgemeines Wahlrecht für Bauern?'],
              explain: 'Steuerungerechtigkeit, politische Rechtlosigkeit des Bürgertums und Reformblockade bildeten den Sprengstoff des Systems.',
            },
          ],
        }),
      },
      {
        id: 'sfrev-l2',
        title: 'Sapere aude! Die Ideen der Aufklärung',
        goal: 'Die Leitideen von Kant, Montesquieu, Rousseau, Voltaire und Locke präzise unterscheiden und dem Absolutismus gegenüberstellen.',
        set: makeSet('sfrev-l2-set', now, {
          kind: 'general',
          topic: 'Aufklärung: Kant, Montesquieu, Rousseau & Voltaire',
          intro: 'Bevor 1789 die Steine der Bastille fielen, stürzte im 18. Jahrhundert das alte Weltbild in den Köpfen: Philosophen stellten Gottesgnadentum, Zensur und Standesprivilegien radikal vor den Richterstuhl der Vernunft.',
          style: 'classic',
          format: 'deepdive',
          glossary: [
            { term: 'Sapere aude!', def: 'Lateinischer Wahlspruch der Aufklärung (Kant 1784): „Habe Mut, dich deines eigenen Verstandes zu bedienen!“' },
            { term: 'Gewaltenteilung', def: 'Aufteilung der Staatsmacht auf Gesetzgebung (Legislative), Ausführung (Exekutive) und Gerichte (Judikative) nach Montesquieu.' },
            { term: 'Gesellschaftsvertrag', def: 'Staatstheorie (Locke, Rousseau), wonach politische Herrschaft auf der Zustimmung freier Bürger beruht, nicht auf Gottesgnadentum.' },
            { term: 'Volkssouveränität', def: 'Prinzip, dass alle Staatsgewalt vom Volk ausgeht (Rousseau).' },
            { term: 'Encyclopédie', def: '28-bändiges Wissenswerk von Diderot und d’Alembert (1751–1772), das kritisches Wissen gegen Zensur und Dogmen verbreitete.' },
          ],
          bites: [
            {
              title: '„Sapere aude!“ — Kants Weckruf zur Mündigkeit',
              text: '1784 brachte der Königsberger Philosoph **Immanuel Kant** die gesamte Bewegung in einem weltberühmten Satz auf den Punkt: *„Aufklärung ist der Ausgang des Menschen aus seiner selbstverschuldeten Unmündigkeit.“* Ihr Leitspruch lautete **„Sapere aude!“** — habe Mut, dich deines eigenen Verstandes zu bedienen! Statt blind auf König, Kirche oder alte Überlieferung zu vertrauen, sollten Vernunft, Beweise und Kritik entscheiden. In Frankreich verbreiteten **Denis Diderot** und **Jean-Baptiste d’Alembert** dieses Denken über die 28-bändige **Encyclopédie** (ab 1751), während Salons, Kaffeehäuser, Zeitungen und Lesegesellschaften erstmals eine kritische bürgerliche **Öffentlichkeit** schufen.',
              analogy: 'Die Aufklärung war wie das Aufziehen schwerer Vorhänge in einem abgedunkelten Raum: Plötzlich wurde sichtbar, dass Privilegien und Dogmen nicht „naturgegeben“, sondern von Menschen gemacht waren.',
              takeaway: 'Aufklärung bedeutet selbstständiges Denken (Kant: „Sapere aude!“) und kritische Prüfung jeder Autorität durch Vernunft.',
              check: {
                type: 'choice',
                q: 'Was meinte Immanuel Kant 1784 mit „selbstverschuldeter Unmündigkeit“?',
                options: [
                  'Es fehlt nicht am Verstand, sondern am Mut und der Entschlossenheit, selbstständig ohne fremde Anleitung zu denken.',
                  'Dass Kinder unter 18 Jahren keine Steuern zahlen dürfen.',
                  'Dass nur Philosophen das Recht haben sollten, Bücher zu lesen.',
                ],
                correct: 0,
                why: 'Für Kant liegt die Unmündigkeit an Bequemlichkeit und Feigheit — Aufklärung verlangt den Mut zum eigenen Denken.',
              },
            },
            {
              title: 'Montesquieu & Voltaire: Macht teilen, Denken befreien',
              text: 'Wenn absolute Macht zwangsläufig missbraucht wird, wie schützt man dann die Freiheit? **Charles de Montesquieu** lieferte 1748 in *Vom Geist der Gesetze* die wirkmächtigste Antwort der politischen Ideengeschichte: die **Gewaltenteilung**. Damit keine Person oder Gruppe alles kontrolliert, muss die Staatsmacht auf drei unabhängige Gewalten verteilt sein — **Legislative** (Gesetzgebung), **Exekutive** (Regierung/Verwaltung) und **Judikative** (unabhängige Gerichte), sodass „die Macht der Macht Schranken setzt“. Gleichzeitig stritt **Voltaire** mit scharfer Satire gegen **religiösen Fanatismus**, **Zensur**, Folter und Justizwillkür (wie im berühmten Justizmord an Jean Calas) und forderte **Glaubens- und Meinungsfreiheit**.',
              pitfall: 'Montesquieu war kein radikaler Republikaner — er bewunderte die englische **konstitutionelle Monarchie** als Gleichgewicht zwischen König, Parlament und Gerichten!',
              takeaway: 'Montesquieu will Macht durch Gewaltenteilung begrenzen; Voltaire kämpft für religiöse Toleranz, Meinungsfreiheit und faire Justiz.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche drei Staatsgewalten trennt Montesquieu in seinem Modell der Gewaltenteilung?',
                options: [
                  'Legislative (Gesetzgebung), Exekutive (Ausführung) und Judikative (Rechtsprechung)',
                  'Klerus, Adel und Dritter Stand',
                  'Militär, Kirche und Handelsgilden',
                ],
                correct: 0,
                why: 'Nur wenn Gesetzgebung, Regierung und Gerichte getrennt sind und sich gegenseitig bremsen, bleibt der Bürger vor Willkür geschützt.',
              },
            },
            {
              title: 'Locke & Rousseau: Naturrechte und Gesellschaftsvertrag',
              text: 'Woher darf ein Staat überhaupt das Recht nehmen, Gesetze zu erlassen? Schon der Engländer **John Locke** argumentierte 1689 gegen den Absolutismus: Jeder Mensch besitzt von Natur aus unveräußerliche Rechte auf **Leben, Freiheit und Eigentum** — bricht der Herrscher diesen Vertrag, darf das Volk Widerstand leisten. **Jean-Jacques Rousseau** ging 1762 in seinem **Gesellschaftsvertrag (*Du contrat social*)** noch weiter: „Der Mensch ist frei geboren, und überall liegt er in Ketten.“ Für Rousseau ist nur der Staat legitim, in dem die Bürger sich selbst Gesetze geben — geleitet vom **Gemeinwillen (*Volonté générale*)**. Nicht ein König ist der Souverän, sondern das gesamte Volk (**Volkssouveränität**).',
              contrast: {
                myth: 'Montesquieu und Rousseau wollten genau dasselbe Staatsmodell.',
                reality: 'Montesquieu setzte auf **Machtteilung** und Kontrolle (Gewaltenteilung, auch mit einem Monarchen); Rousseau setzte auf ungeteilte **Volkssouveränität** und direkte Demokratie nach dem Gemeinwillen.',
                why: 'Später beriefen sich gemäßigte Verfassungsfreunde (1791) stärker auf Montesquieu, radikale Republikaner und Jakobiner dagegen stark auf Rousseau!',
              },
              takeaway: 'Locke begründet unveräußerliche Naturrechte und Widerstandsrecht; Rousseau begründet direkte Volkssouveränität über den Gesellschaftsvertrag.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Nach Jean-Jacques Rousseaus „Gesellschaftsvertrag“ bleibt die höchste Staatsgewalt dauerhaft beim König von Gottes Gnaden.',
                answer: false,
                why: 'Bei Rousseau liegt die Souveränität unveräußerlich beim **Volk** (*Volkssouveränität*), nicht bei einem Monarchen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die großen Denker der Aufklärung und ihre Kernideen im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Leitideen der Aufklärung im Vergleich',
                columns: [
                  {
                    title: 'Montesquieu (1748)',
                    items: ['Vom Geist der Gesetze', 'Dreiteilung der Staatsgewalt', 'Legislative / Exekutive / Judikative', 'Macht bremst Macht'],
                  },
                  {
                    title: 'Rousseau (1762)',
                    items: ['Du contrat social', 'Gesellschaftsvertrag', 'Volkssouveränität', 'Gemeinwille (Volonté générale)'],
                  },
                  {
                    title: 'Voltaire & Kant',
                    items: ['Voltaire: Toleranz & Pressefreiheit', 'Kampf gegen Zensur & Justizwillkür', 'Kant (1784): „Sapere aude!“', 'Vernunft statt Unmündigkeit'],
                  },
                ],
              },
            },
            {
              caption: 'Montesquieus Gewaltenteilung: Keine Gewalt darf allein herrschen.',
              diagram: {
                type: 'model',
                title: 'Gewaltenteilung nach Montesquieu',
                nodes: ['Legislative (Parlament)', 'Exekutive (Regierung)', 'Judikative (Gerichte)'],
                links: [
                  { from: 'Legislative (Parlament)', to: 'Exekutive (Regierung)', label: 'bindet an Gesetze' },
                  { from: 'Exekutive (Regierung)', to: 'Legislative (Parlament)', label: 'Veto / Vollzug' },
                  { from: 'Judikative (Gerichte)', to: 'Exekutive (Regierung)', label: 'prüft Rechtmäßigkeit' },
                  { from: 'Legislative (Parlament)', to: 'Judikative (Gerichte)', label: 'schafft Rechtsgrundlage' },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein König erlässt ein Gesetz, verhaftet Kritiker persönlich und spricht im selben Fall das Urteil. Welche Aufklärungsprinzipien verletzt er gleichzeitig?',
            steps: [
              'Alle drei Staatsgewalten (Gesetzgebung, Vollzug, Rechtsprechung) liegen in **einer Hand** → direkter Verstoß gegen **Montesquieus Gewaltenteilung**.',
              'Kritiker werden für ihre Meinung ohne faires Verfahren bestraft → Verstoß gegen **Voltaires** Forderung nach Meinungsfreiheit und Rechtsstaatlichkeit.',
              'Das Volk hat an den Gesetzen keinerlei Anteil → Verstoß gegen **Rousseaus Volkssouveränität** und **Lockes** Naturrechte.',
            ],
            answer: 'Das Beispiel zeigt, warum die Aufklärung nicht nur einzelne Missstände kritisierte, sondern das gesamte Fundament absolutistischer Alleinherrschaft infrage stellte.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Schlüsselwerke der Aufklärung (1689–1784)',
              mode: 'quiz',
              events: [
                { year: 1689, title: 'John Locke: Zwei Abhandlungen über die Regierung', summary: 'Naturrechte auf Leben, Freiheit, Eigentum und Widerstandsrecht.' },
                { year: 1748, title: 'Montesquieu: Vom Geist der Gesetze', summary: 'Systematische Begründung der dreifachen Gewaltenteilung.' },
                { year: 1751, title: 'Erster Band der Encyclopédie', summary: 'Diderot und d’Alembert sammeln das kritische Wissen der Zeit.' },
                { year: 1762, title: 'Rousseau: Vom Gesellschaftsvertrag', summary: 'Volkssouveränität und Gemeinwille (Volonté générale).' },
                { year: 1784, title: 'Immanuel Kant: Was ist Aufklärung?', summary: '„Sapere aude!“ — Ausgang aus der selbstverschuldeten Unmündigkeit.' },
              ],
              ask: 'Ordne die fünf Schlüsselwerke der Aufklärung im Chronologie-Trainer zeitlich richtig ein.',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Aussage oder Forderung dem passenden Denker der Aufklärung zu.',
              groups: ['Montesquieu', 'Jean-Jacques Rousseau', 'Voltaire', 'Immanuel Kant'],
              items: [
                { text: 'Trennung von Legislative, Exekutive und Judikative', group: 0 },
                { text: '„Sapere aude!“ — Mut zum eigenen Verstand', group: 3 },
                { text: 'Gesellschaftsvertrag und Gemeinwille (Volonté générale)', group: 1 },
                { text: 'Kampf gegen religiösen Fanatismus, Zensur und Justizwillkür', group: 2 },
                { text: '„Die Macht muss die Macht in Schranken halten“ (Vom Geist der Gesetze)', group: 0 },
                { text: 'Unveräußerliche Volkssouveränität als Grundlage legitimer Gesetze', group: 1 },
                { text: 'Aufklärung als Ausgang aus der selbstverschuldeten Unmündigkeit', group: 3 },
                { text: 'Einsatz für Meinungsfreiheit und Glaubenstoleranz (Fall Jean Calas)', group: 2 },
              ],
              hints: ['Gewaltenteilung = Montesquieu; Gemeinwille = Rousseau; Toleranz/Satire = Voltaire; Mündigkeit = Kant.'],
              explain: 'Jeder dieser vier Denker steuerte einen eigenen Grundpfeiler zum modernen Verfassungs- und Rechtsstaat bei.',
            },
            {
              type: 'connect',
              afterBite: 1,
              prompt: 'Verknüpfe die drei Staatsgewalten nach Montesquieu mit ihrer jeweiligen Kernaufgabe!',
              nodes: [
                { id: 'leg', label: 'Legislative', role: 'Gewalt' },
                { id: 'exe', label: 'Exekutive', role: 'Gewalt' },
                { id: 'jud', label: 'Judikative', role: 'Gewalt' },
                { id: 'gesetze', label: 'Erlässt allgemeine Gesetze', role: 'Aufgabe' },
                { id: 'vollzug', label: 'Führt Gesetze aus (Regierung/Verwaltung)', role: 'Aufgabe' },
                { id: 'urteil', label: 'Spricht unabhängig Recht (Gerichte)', role: 'Aufgabe' },
              ],
              edgeKinds: [{ id: 'aufgabe', label: 'hat die Aufgabe', tone: 'primary' }],
              expected: [
                { from: 'leg', to: 'gesetze', kind: 'aufgabe' },
                { from: 'exe', to: 'vollzug', kind: 'aufgabe' },
                { from: 'jud', to: 'urteil', kind: 'aufgabe' },
              ],
              hints: ['Lex = Gesetz (Legislative), exsequi = ausführen (Exekutive), iudex = Richter (Judikative).'],
              explain: 'Legislative = Gesetzgebung, Exekutive = Ausführung/Regierung, Judikative = unabhängige Rechtsprechung.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe der Aufklärungsphilosophie.',
              text: 'Immanuel Kant wählte den lateinischen Leitspruch {{1}} als Motto der Aufklärung. Montesquieu forderte die {{2}}, damit keine Instanz allein herrscht, während Rousseau den Staat auf den {{3}} und die Souveränität des Volkes gründete.',
              gaps: [['Sapere aude', 'Sapere aude!'], ['Gewaltenteilung'], ['Gesellschaftsvertrag', 'Contrat social']],
              distractors: ['Gottesgnadentum', 'Merkantilismus'],
              hints: ['„Wage zu denken!“; Dreiteilung der Staatsmacht; Rousseaus Hauptwerk von 1762.'],
              explain: 'Sapere aude, Gewaltenteilung und Gesellschaftsvertrag bilden den gedanklichen Kern der politischen Aufklärung.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Lexikoneintrag zur Aufklärung hat sich ein inhaltlicher Fehler eingeschlichen. Finde ihn!',
              steps: [
                'Die Encyclopédie von Diderot und d’Alembert machte kritisches Wissen einem breiteren bürgerlichen Publikum zugänglich.',
                'John Locke betonte schon 1689, dass Menschen natürliche Rechte auf Leben, Freiheit und Eigentum besitzen.',
                'Jean-Jacques Rousseau forderte eine starke Erbmonarchie von Gottes Gnaden, weil das einfache Volk keine Gesetze beschließen könne.',
              ],
              errorIndex: 2,
              fixes: [
                'Rousseau lehnte das Gottesgnadentum ab und forderte stattdessen **Volkssouveränität** und den **Gesellschaftsvertrag**, in dem die Bürger selbst Gesetze beschließen!',
                'Die Encyclopédie erschien erst nach dem Zweiten Weltkrieg.',
                'John Locke war ein Verteidiger der Leibeigenschaft.',
              ],
              correctFix: 0,
              hints: ['Wer ist in Rousseaus „Contrat social“ der eigentliche Souverän?'],
              explain: 'Rousseau war der radikalste Vordenker der Volkssouveränität — nicht des Gottesgnadentums.',
            },
            {
              type: 'multi',
              prompt: 'Welche Grundideen der Aufklärung standen in direktem Gegensatz zum französischen Absolutismus?',
              options: [
                'Politische Herrschaft bedarf der Zustimmung der Bürger statt des Gottesgnadentums',
                'Meinungs-, Presse- und Religionsfreiheit statt staatlicher Zensur',
                'Gegenseitige Kontrolle getrennter Staatsgewalten statt königlicher Machtfülle',
                'Ausweitung erblicher Geburtsprivilegien für Adel und Klerus',
              ],
              correct: [0, 1, 2],
              hints: ['Welche Option stärkt die alte Ständeordnung statt sie zu überwinden?'],
              explain: 'Die Aufklärung bekämpfte gerade erbliche Geburtsprivilegien und forderte Rechtsgleichheit, Freiheitsrechte und Machtkontrolle.',
            },
          ],
        }),
      },
      {
        id: 'sfrev-l3',
        title: 'Das Vorbild Amerika (1776) & Frankreichs Staatskrise 1788/89',
        goal: 'Die wechselseitige Verstärkung von amerikanischem Vorbild, Staatsbankrott und Hungerkrise 1788/89 als Auslöser der Revolution erklären.',
        set: makeSet('sfrev-l3-set', now, {
          kind: 'general',
          topic: 'Amerikanische Revolution 1776 & Frankreichs Staatskrise 1788/89',
          intro: 'Aufklärungsbücher allein machen noch keine Revolution. Erst als die Ideen in Amerika Wirklichkeit wurden und Frankreich gleichzeitig in Schulden und Hunger versank, entzündete sich der Funke.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Krisenbericht 1788/89',
            role: 'Finanz- und Wirtschaftshistoriker',
            setting: 'Paris & Versailles im Hungerwinter 1788/89',
            goal: 'Rekonstruiere das Zusammenspiel aus Amerikakrieg, Zinsfalle, Missernte und Brotpreisexplosion.',
          },
          glossary: [
            { term: 'Unabhängigkeitserklärung (1776)', def: 'Am 4. Juli 1776 verkündeten die 13 nordamerikanischen Kolonien ihre Loslösung von Großbritannien unter Berufung auf Menschenrechte und Volkssouveränität.' },
            { term: 'Checks and Balances', def: 'System wechselseitiger Machtkontrolle in der US-Verfassung von 1787 (Kongress, Präsident, Oberster Gerichtshof).' },
            { term: 'Subsistenzkrise', def: 'Schwere Versorgungs- und Hungerkrise nach Missernten, bei der die Grundnahrungsmittel (v. a. Brot) für breite Schichten unbezahlbar werden.' },
            { term: 'Notabelnversammlung (1787)', def: 'Vom König einberufene Versammlung hoher Adliger und Geistlicher, die neue Steuern auf Privilegierte erneut ablehnte.' },
          ],
          bites: [
            {
              title: '1776 in Amerika: Die Aufklärung wird erstmals Verfassung',
              text: 'Als sich die 13 britischen Kolonien in Nordamerika gegen Steuern ohne Mitsprache (*„No taxation without representation“*) erhoben, wurde aus Philosophie plötzlich gelebte Politik: Die **Unabhängigkeitserklärung vom 4. Juli 1776** berief sich ausdrücklich auf angeborene Rechte auf Leben, Freiheit und das Streben nach Glück; die **US-Verfassung von 1787** setzte Montesquieus Gewaltenteilung als **Checks and Balances** in die Praxis um. Um den Erzfeind Großbritannien zu schwächen, griff ausgerechnet der absolutistische König **Ludwig XVI.** militärisch auf Seite der Amerikaner ein. Die Folge war doppelt brisant: Französische Freiwillige wie der junge **Marquis de Lafayette** kehrten begeistert von Freiheitsideen zurück — und der Krieg kostete Frankreich über **eine Milliarde Livres**.',
              analogy: 'Ludwig XVI. half dabei, in Amerika ein Freiheitsfeuer gegen England anzuzünden — und merkte zu spät, dass die Funken und die gigantische Rechnung direkt nach Paris zurückflogen.',
              takeaway: 'Die USA zeigten 1776–1787, dass eine Republik mit Verfassung funktioniert — und stürzten Frankreich durch die Kriegskosten endgültig in den Bankrott.',
              check: {
                type: 'choice',
                q: 'Welche doppelte Wirkung hatte Frankreichs Eingreifen im Amerikanischen Unabhängigkeitskrieg?',
                options: [
                  'Es riss ein gigantisches Loch in die Staatskasse und verbreitete Freiheits- und Verfassungsideen in Frankreich.',
                  'Es brachte Frankreich große Goldreserven ein und stärkte den Absolutismus dauerhaft.',
                  'Es führte zu einem sofortigen Bündnis zwischen Frankreich und Großbritannien.',
                ],
                correct: 0,
                why: 'Der Krieg gegen Großbritannien ruinierte die Staatsfinanzen (über 1 Mrd. Livres) und machte die US-Verfassung zum leuchtenden Vorbild französischer Reformer.',
              },
            },
            {
              title: 'Die Zinsfalle von 1788: Ein Staat am Rand der Zahlungsunfähigkeit',
              text: '1788 stand der französische Staat vor dem offenen **Staatsbankrott**. Nach dem Siebenjährigen Krieg (1756–1763) und dem Amerikanischen Unabhängigkeitskrieg verschlangen allein **Zinsen und Tilgung rund 50 %** des gesamten Staatshaushalts; weitere ca. 25 % gingen ins Militär, während der Hof von Versailles trotz seines schlechten Rufs nur etwa 6 % ausmachte. Weil die Kassen leer waren, schickte Ludwig XVI. nacheinander Reformminister wie **Turgot**, **Necker**, **Calonne** und **Brienne** ins Rennen, die eine allgemeine Grundsteuer für alle Stände vorschlugen. Doch 1787 verweigerte die **Notabelnversammlung** ihre Zustimmung, und die adligen **Parlements** forderten stattdessen die Einberufung der **Generalstände** — eine uralte Ständeversammlung, die seit **1614** nicht mehr getagt hatte.',
              figure: 1,
              contrast: {
                myth: 'Vor allem der persönliche Luxus von Königin Marie-Antoinette verursachte den französischen Staatsbankrott.',
                reality: 'Die Hofausgaben machten nur etwa 6 % des Budgets aus — die wahren Schuldenfresser waren kostspielige Kriege (~50 % Schuldendienst + ~25 % Militär) bei gleichzeitiger Steuerfreiheit der reichsten Stände.',
                why: 'Gerüchte über höfische Verschwendung verstärkten allerdings die moralische Empörung in der Bevölkerung enorm.',
              },
              takeaway: '1788 fraß der Schuldendienst rund 50 % des Haushalts; blockierte Steuerreformen zwangen den König zur Einberufung der Generalstände.',
              check: {
                type: 'estimate',
                q: 'Wie viel Prozent des französischen Staatshaushalts verschlangen 1788 allein Zinsen und Schuldendienst?',
                min: 10,
                max: 90,
                step: 5,
                unit: '%',
                answer: 50,
                tolerance: 8,
                why: 'Rund **50 %** der Staatseinnahmen mussten 1788 allein für Zinsen und Schulden aufgewendet werden — der Staat war faktisch handlungsunfähig.',
              },
            },
            {
              title: 'Hagel, Frost & Hunger: Die Subsistenzkrise 1788/89',
              text: 'Zur Finanz- und Verfassungskrise kam im Sommer 1788 eine verheerende Naturkatastrophe: Ein schwerer **Hagelsturm am 13. Juli 1788** vernichtete weite Teile der Getreideernte, gefolgt von einem eisigen **Jahrhundertwinter 1788/89**, in dem Flüsse zufroren und Wassermühlen stillstanden. Die Folgen trafen die Masse des Dritten Standes mit voller Wucht: Der **Brotpreis verdoppelte sich** binnen Monaten; ein einfacher städtischer Handwerker musste bis zu **50 bis 80 % seines Tageslohns** allein für Brot für seine Familie ausgeben. Weil niemand mehr Geld für Kleidung oder Möbel übrig hatte, brach zugleich das Textil- und Handwerksgewerbe ein, und die Arbeitslosigkeit schoss hoch. Als im Frühjahr 1789 die Abgeordneten gewählt wurden, traf politischer Zorn auf existenziellen Hunger.',
              analogy: 'Die Aufklärung lieferte den Plan, der Staatsbankrott zwang die Tür auf — aber der unbezahlbare Brotpreis brachte Hunderttausende Menschen auf die Straßen.',
              takeaway: 'Missernte (1788), Winterfrost und explodierende Brotpreise verbanden 1789 die politische Reformkrise mit existenzieller Existenzangst.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Die Hungerkrise 1788/89 betraf ausschließlich die Bauern auf dem Land und hatte kaum Folgen für städtische Handwerker.',
                answer: false,
                why: 'Gerade städtische Handwerker und Arbeiter mussten Brot bar kaufen — bei 50–80 % ihres Lohns für Brot brach zudem die Nachfrage nach Handwerkswaren ein, was Massenarbeitslosigkeit auslöste.',
              },
            },
          ],
          figures: [
            {
              caption: 'Vier Krisenstränge laufen 1788/89 wie in einem Brennglas zusammen.',
              diagram: {
                type: 'fishbone',
                effect: 'Revolutionäre Zuspitzung 1789',
                title: 'Ursachengeflecht der französischen Staatskrise',
                causes: [
                  { label: 'Finanzen & Kriege', items: ['Amerikakrieg (>1 Mrd. Livres)', '50 % Haushalt für Schuldendienst'] },
                  { label: 'Politisches System', items: ['Steuerfreiheit Adel/Klerus', 'Blockade durch Parlements'] },
                  { label: 'Wirtschaft & Klima', items: ['Hagelsturm Juli 1788', 'Brotpreis 50–80 % des Lohns'] },
                  { label: 'Ideen & Vorbild', items: ['Aufklärung & Öffentlichkeit', 'US-Unabhängigkeit (1776)'] },
                ],
              },
            },
            {
              caption: 'Struktur des französischen Staatshaushalts am Vorabend der Revolution (1788).',
              diagram: {
                type: 'pie',
                title: 'Ausgaben Frankreichs 1788 (ca. %)',
                unit: '%',
                slices: [
                  { label: 'Zinsen & Schuldendienst', value: 50 },
                  { label: 'Militär & Flotte', value: 25 },
                  { label: 'Zivilverwaltung & Justiz', value: 19 },
                  { label: 'Hof von Versailles', value: 6 },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum führte eine schwere Missernte 1788/89 in Frankreich zu einer politischen Revolution, während frühere Hungersnöte meist „nur“ lokale Brotunruhen auslösten?',
            steps: [
              '1788 fiel der Hunger zeitlich exakt mit dem **offenen Staatsbankrott** und der Blockade zwischen König und Adel zusammen.',
              'Der König sah sich gezwungen, die **Generalstände** einzuberufen — dadurch wurde plötzlich im ganzen Land politisch über Reformen diskutiert.',
              'Die **Aufklärung** und das **amerikanische Vorbild (1776)** gaben der Wut ein konkretes politisches Programm: Verfassung, Steuergleichheit und Menschenrechte.',
            ],
            answer: 'Erst das Zusammentreffen von langfristiger Strukturkrise (Ständesystem & Aufklärung), akutem Staatsbankrott und existenzieller Hungerkrise machte aus Unruhe eine Revolution.',
          },
          labs: [
            {
              type: 'map',
              region: 'world',
              mode: 'quiz',
              focus: 'US,GB,FR',
              ask: 'Verorte die drei Schlüsselstaaten der Atlantischen Revolutionen (1776–1789): die jungen USA, Großbritannien und Frankreich.',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die Eskalationskette bis zur Einberufung der Generalstände in die richtige zeitliche Reihenfolge.',
              items: [
                'Unabhängigkeitserklärung der 13 amerikanischen Kolonien (4. Juli 1776)',
                'Frankreichs teure Militärhilfe im Amerikanischen Unabhängigkeitskrieg (ab 1778)',
                'Scheitern der Steuerreformen in der Notabelnversammlung und Blockade der Parlements (1787/88)',
                'Verheerender Hagelsturm (Juli 1788) und Hungerwinter mit explodierenden Brotpreisen',
                'Einberufung der Generalstände durch den zahlungsunfähigen König Ludwig XVI. (Mai 1789)',
              ],
              hints: ['Erst Amerika 1776 → Kriegskosten → blockierte Reformen 1787 → Erntekatastrophe 1788 → Generalstände 1789.'],
              explain: 'Außenpolitische Kriegskosten, innenpolitische Reformblockade und klimatischer Schock verstärkten sich gegenseitig.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Unterscheide zwischen langfristigen Strukturursachen und akuten Auslösern der Krise von 1788/89.',
              groups: ['Langfristige Strukturursache', 'Akuter Auslöser (1787–1789)'],
              items: [
                { text: 'Steuerprivilegien von Adel und Klerus im Ancien Régime', group: 0 },
                { text: 'Verheerender Hagelsturm im Juli 1788 und Frostwinter 1788/89', group: 1 },
                { text: 'Verbreitung von Aufklärung, Gewaltenteilung und Menschenrechten', group: 0 },
                { text: 'Verdopplung der Brotpreise auf bis zu 50–80 % eines Handwerkerlohns', group: 1 },
                { text: 'Politische Rechtlosigkeit der wirtschaftlich starken Bourgeoisie', group: 0 },
                { text: 'Akute Zahlungsunfähigkeit und Einberufung der Generalstände nach 175 Jahren', group: 1 },
              ],
              hints: ['Was bestand schon seit Jahrzehnten, und was spitzte die Lage unmittelbar 1787–1789 zu?'],
              explain: 'Historiker trennen tiefe Strukturspannungen von akuten Schocks — erst ihr Zusammenspiel erklärt den Ausbruch 1789.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Fakten zum Atlantischen Vorbild und zur Krise 1788/89.',
              text: 'In der amerikanischen {{1}} vom 4. Juli 1776 wurden Menschenrechte und Volkssouveränität erstmals staatlich proklamiert. Frankreichs Hilfe gegen Großbritannien verschärfte den Staatshaushalt so sehr, dass 1788 rund {{2}} Prozent der Ausgaben in den Schuldendienst flossen. Nach der Missernte von 1788 folgte eine schwere {{3}} mit dramatischen Brotpreisen.',
              gaps: [['Unabhängigkeitserklärung'], ['50'], ['Subsistenzkrise', 'Hungerkrise']],
              distractors: ['Kontinentalsperre', '15'],
              hints: ['Gründungsdokument der USA; Hälfte des Budgets; Fachbegriff für Versorgungs- bzw. Hungerkrise.'],
              explain: 'US-Unabhängigkeitserklärung (1776), 50 % Schuldendienst und Subsistenzkrise (1788/89) schufen eine explosive Lage.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den sachlichen Fehler in dieser Analyse des französischen Staatshaushalts von 1788!',
              steps: [
                'Frankreichs militärische Unterstützung der amerikanischen Kolonien gegen Großbritannien kostete über eine Milliarde Livres.',
                'Allein Zinsen und Schuldendienst machten 1788 rund die Hälfte der gesamten Staatsausgaben aus.',
                'Der Hof von Versailles verschlang über 70 % des Budgets, während das Militär kaum Kosten verursachte.',
              ],
              errorIndex: 2,
              fixes: [
                'Der Hof machte nur etwa **6 %** der Ausgaben aus — die Hauptlasten waren **Schuldendienst (~50 %)** und **Militär (~25 %)**!',
                'Frankreich unterstützte im Unabhängigkeitskrieg Großbritannien statt der amerikanischen Kolonien.',
                'Die französischen Staatsfinanzen hatten 1788 einen großen Überschuss.',
              ],
              correctFix: 0,
              hints: ['Erinnere dich an das Kreisdiagramm der Staatsausgaben 1788!'],
              explain: 'Nicht der Hof allein, sondern Kriegsschulden (~50 %) und Militär (~25 %) bei Steuerfreiheit der Reichen ruinierten den Staat.',
            },
            {
              type: 'case',
              facts: 'Im Frühjahr 1789 versammelt sich in einem Pariser Stadtviertel eine aufgebrachte Menge vor einer Bäckerei: Ein Vier-Pfund-Laib Brot kostet plötzlich 14 bis 15 Sous — bei einem Tageslohn von rund 20 Sous. Gleichzeitig kursieren Flugschriften über die US-Verfassung und die bevorstehenden Generalstände.',
              question: 'Erkläre in 4–6 Sätzen, wie wirtschaftliche Not (Brotpreis) und politische Ideen (Aufklärung/Amerika) in dieser Szene ineinandergreifen und die Macht des Königs gefährden.',
              rubric: [
                { criterion: 'Erläutert die existenzielle Wirkung des Brotpreises (50–80 % des Lohns, Nachfragerückgang/Arbeitslosigkeit)', points: 3 },
                { criterion: 'Verbindet die Not mit dem Staatsbankrott und der Ungerechtigkeit der Ständesteuern', points: 3 },
                { criterion: 'Zeigt die Rolle von Aufklärung/US-Vorbild und Generalständen als politischer Kanal der Wut', points: 2 },
              ],
              solution:
                'Bei einem Brotpreis von 14–15 Sous bei 20 Sous Tageslohn geht fast das gesamte Einkommen eines Handwerkers allein fürs Überleben drauf; zugleich bricht die Nachfrage nach anderen Gütern ein und Arbeitslosigkeit entsteht. Diese existenzielle Not trifft auf das Wissen, dass der Staat durch Kriege bankrott ist, während Adel und Klerus kaum Steuern zahlen. Durch die Flugschriften über Aufklärung, amerikanische Freiheitsrechte und die Einberufung der Generalstände bleibt die Empörung kein bloßer Hungerkrawall mehr, sondern richtet sich politisch gegen das gesamte Ancien Régime.',
              hints: [
                'Rechne kurz nach: 15 von 20 Sous sind 75 % des Tageslohns!',
                'Warum bleibt es 1789 nicht bei einem einzelnen Bäckerei-Aufruhr?',
              ],
            },
          ],
        }),
      },
    ],
    test: makeSet('sfrev-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest 1: Absolutismus, Aufklärung & Staatskrise',
      intro: 'Zeige, dass du das Ständesystem, die großen Aufklärer und die Krisenfaktoren bis 1789 sicher beherrschst.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Welcher Aufklärer begründete 1748 in *Vom Geist der Gesetze* die klassische Dreiteilung in **Legislative, Exekutive und Judikative**?',
          answer: {
            type: 'choice',
            value: 'Montesquieu',
            options: ['Montesquieu', 'Jean-Baptiste Colbert', 'Ludwig XIV.', 'Kardinal Richelieu'],
          },
          hints: ['Sein Grundsatz lautete: „Die Macht muss die Macht in Schranken halten.“'],
          steps: ['Charles de Montesquieu entwickelte 1748 das Modell der Gewaltenteilung als Schutz vor absolutistischer Willkür.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne die historischen Begriffe dem richtigen Themenfeld zu.',
          groups: ['Absolutismus & Ständegesellschaft', 'Ideen der Aufklärung', 'Staatskrise 1776–1789'],
          items: [
            { text: 'Gottesgnadentum, Versailles & Lettres de cachet', group: 0 },
            { text: 'Taille, Gabelle & Steuerprivilegien von Adel/Klerus', group: 0 },
            { text: 'Sapere aude (Kant) & Gesellschaftsvertrag (Rousseau)', group: 1 },
            { text: 'Religiöse Toleranz (Voltaire) & Encyclopédie', group: 1 },
            { text: 'US-Unabhängigkeit 1776 & über 1 Mrd. Livres Kriegskosten', group: 2 },
            { text: 'Hagelsturm 1788, Brotpreisexplosion & 50 % Schuldendienst', group: 2 },
          ],
          hints: ['Ordne sauber nach alter Herrschaftsordnung, neuen Ideen und Krisenfaktoren.'],
        },
        {
          type: 'order',
          prompt: 'Ordne diese fünf Meilensteine chronologisch vom frühesten zum spätesten.',
          items: [
            'Umzug des Hofes Ludwigs XIV. nach Versailles (1682)',
            'Montesquieu veröffentlicht „Vom Geist der Gesetze“ (1748)',
            'Rousseau veröffentlicht „Vom Gesellschaftsvertrag“ (1762)',
            'Unabhängigkeitserklärung der USA (1776)',
            'Hagelsturm, Hungerwinter und Einberufung der Generalstände (1788/89)',
          ],
          hints: ['Spätes 17. Jh. → Mitte 18. Jh. → 1776 → 1788/89.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei Schlüsselbegriffe aus Stufe 1.',
          text: 'Rund {{1}} Prozent der französischen Bevölkerung gehörten 1789 zum Dritten Stand. Immanuel Kant definierte Aufklärung 1784 mit dem Wahlspruch {{2}}. Als Reformminister allgemeine Steuern vorschlugen, blockierten die adligen {{3}} die Gesetze.',
          gaps: [['98'], ['Sapere aude', 'Sapere aude!'], ['Parlements']],
          distractors: ['50', 'Jakobiner'],
          hints: ['Fast alle Franzosen minus 2 % Privilegierte; lateinisches Motto; Adelsgerichtshöfe.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über die Vorgeschichte der Französischen Revolution treffen zu?',
          options: [
            'Die Bourgeoisie gehörte rechtlich zum Dritten Stand, obwohl sie wirtschaftlich oft sehr erfolgreich war',
            'Die amerikanische Verfassung von 1787 setzte Montesquieus Gewaltenteilung erstmals in staatliche Praxis um',
            'Im Hungerwinter 1788/89 mussten städtische Arbeiter 50–80 % ihres Lohns für Brot aufwenden',
            'Adel und Klerus bezahlten im Ancien Régime die Hauptlast der direkten Grundsteuer (Taille)',
          ],
          correct: [0, 1, 2],
          hints: ['Wer war von der Taille gerade befreit?'],
        },
      ],
    }),
    project: {
      title: 'Krisen-Memorandum an Ludwig XVI. (Herbst 1788)',
      brief: 'Versetze dich in den Herbst 1788: Du bist ein aufgeklärter Berater am Hof von Versailles. Verfasse ein prägnantes Memorandum (ca. 12–16 Sätze) an König Ludwig XVI., das ungeschminkt erklärt, warum das alte System gescheitert ist und welche Reformen unvermeidlich sind.',
      steps: [
        'Diagnose der Staatsfinanzen: Nenne die Schuldenlast (~50 % Schuldendienst), die Folgen des Amerikakriegs und die Blockade durch Notabeln und Parlements.',
        'Soziale Lage: Beschreibe die Ungerechtigkeit der Drei-Stände-Ordnung (98 % vs. 2 % Privilegierte) sowie die akute Brot- und Hungerkrise 1788/89.',
        'Geistiges Klima: Erkläre, warum die Ideen der Aufklärung (Montesquieu, Rousseau, Voltaire) und das Vorbild der USA (1776) nicht mehr durch Zensur aufzuhalten sind.',
        'Konkreter Reformvorschlag: Schlage 2–3 mutige Schritte vor (Steuergleichheit für alle Stände, Mitbestimmung bei den Generalständen, Rechtssicherheit statt Lettres de cachet).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Präzise Analyse von Staatsschulden, Amerikakrieg und Reformblockade (Parlements)', points: 3 },
        { criterion: 'Treffende Darstellung von Ständeungerechtigkeit und Subsistenzkrise 1788/89', points: 3 },
        { criterion: 'Einbindung zentraler Aufklärungsideen und des amerikanischen Vorbilds', points: 2 },
        { criterion: 'Historisch schlüssige, adressatengerechte Reformempfehlungen', points: 2 },
      ],
      solution:
        'Sire, der Staat steht im Herbst 1788 unmittelbar vor der Zahlungsunfähigkeit: Rund die Hälfte Ihrer Staatseinnahmen fließt allein in Zinsen und Schuldendienst — maßgeblich verschärft durch über eine Milliarde Livres Kosten für den Amerikanischen Unabhängigkeitskrieg. Zwar ist Frankreich kein armes Land, doch die Steuerfreiheit von Klerus (1. Stand) und Adel (2. Stand) entzieht der Krone die leistungsfähigsten Steuerzahler, während die adligen Parlements und die Notabeln jede allgemeine Grundsteuer blockieren. Gleichzeitig trägt der Dritte Stand — rund 98 % Ihrer Untertanen, vom armen Bauern bis zum wohlhabenden Kaufmann — fast die gesamte Last von Taille, Gabelle und Frondiensten. Nach dem schweren Hagelsturm vom Juli droht ein Hungerwinter, in dem Arbeiter weit mehr als die Hälfte ihres Lohns allein für Brot aufbringen müssen. Hinzu kommt ein neues politisches Bewusstsein: Die Schriften Montesquieus, Voltaires und Rousseaus sowie die amerikanische Unabhängigkeitserklärung von 1776 haben die Forderung nach Gewaltenteilung, Rechtsgleichheit und Volkssouveränität tief im Bürgertum verankert. Weder Zensur noch Lettres de cachet können diese Bewegung aufhalten. Ich rate Eurer Majestät dringend, vor den kommenden Generalständen eine allgemeine Grundsteuer für alle drei Stände durchzusetzen, die Abstimmung nach Köpfen zu ermöglichen und dem Land eine verlässliche Verfassung mit Rechtssicherheit zu gewähren — sonst droht aus der Finanzkrise ein gewaltsamer Umsturz.',
    },
  };

  const s2: Stage = {
    id: 'sfrev-st2',
    name: 'Stufe 2: 1789 — Das Jahr, das Europa veränderte',
    goal: 'Die Verfassungsrevolution vom Ballhausschwur über Bastillesturm und Ende des Feudalismus bis zur Menschenrechtserklärung und Olympe de Gouges’ Kritik in Quellen und Chronologie sicher beherrschen.',
    sheet: `# 1789 — Das Revolutionsjahr – Spickzettel (Stufe 2)

- **Generalstände (5. Mai 1789, Versailles):** Erste Einberufung seit 1614. Konflikt um das Abstimmungsverfahren: **Nach Ständen** (2:1-Übermacht von Klerus & Adel) vs. **Nach Köpfen** (Reformmehrheit dank Verdopplung des Dritten Standes + liberaler Kleriker/Adliger).
- **Abbé Sieyès (Januar 1789):** Flugschrift *„Was ist der Dritte Stand? Alles. Was war er bisher? Nichts. Was verlangt er? Etwas zu werden.“* + **Cahiers de doléances** (Beschwerdehefte aus ganz Frankreich).
- **Selbstkonstituierung & Ballhausschwur:**
  - **17. Juni 1789:** Dritter Stand erklärt sich zur **Nationalversammlung** (*Assemblée nationale*).
  - **20. Juni 1789:** **Ballhausschwur** (*Jeu de Paume*) — Schwur, nicht auseinanderzugehen, bis Frankreich eine geschriebene Verfassung hat (**Konstituante**).
- **Volks- & Bauernrevolution im Sommer/Herbst 1789:**
  - **14. Juli 1789:** **Sturm auf die Bastille** (Suche nach Schießpulver nach Neckers Entlassung; nur 7 Gefangene, aber gewaltiges Symbol für das Ende königlicher Willkür).
  - **Juli/August 1789:** **Grande Peur** („Große Angst“) — Bauern verbrennen *Terriers* (Feudalurkunden).
  - **4./5. August 1789:** Nationalversammlung schafft **Feudalismus**, Zehnt, Leibeigenschaft und Steuerprivilegien ab.
  - **5./6. Oktober 1789:** **Zug der Pariser Marktfrauen** nach Versailles — Königsfamilie muss nach Paris in die Tuilerien ziehen.
- **Menschenrechte & ihre Grenzen:**
  - **26. August 1789:** *Erklärung der Menschen- und Bürgerrechte* (Art. 1 Freiheit & Gleichheit; Art. 2 Naturrechte; Art. 3 Volkssouveränität; Art. 11 Pressefreiheit; Art. 16 Gewaltenteilung).
  - **Ausgrenzungen:** Zensuswahlrecht (**Aktiv- vs. Passivbürger**), Ausschluss der Frauen, Fortbestand der Sklaverei in den Kolonien bis 1794.
  - **Olympe de Gouges (1791):** *Erklärung der Rechte der Frau und Bürgerin* („Die Frau wird frei geboren und bleibt dem Manne gleich an Rechten“ — 1793 guillotiniert).`,
    lessons: [
      {
        id: 'sfrev-l4',
        title: 'Generalstände, Ballhausschwur & Nationalversammlung',
        goal: 'Nachvollziehen, wie der Streit ums Abstimmungsverfahren aus einer ständischen Finanzversammlung die moderne Volksvertretung (Nationalversammlung) entstehen ließ.',
        set: makeSet('sfrev-l4-set', now, {
          kind: 'general',
          topic: 'Generalstände, Abbé Sieyès & Ballhausschwur (Mai–Juni 1789)',
          intro: 'Als Ludwig XVI. im Mai 1789 die Generalstände nach Versailles rief, wollte er eigentlich nur neue Steuern genehmigen lassen. Doch innerhalb von sechs Wochen entmachteten die Abgeordneten des Dritten Standes den Absolutismus — ohne einen einzigen Schuss.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Versailles, Juni 1789',
            role: 'Parlamentsberichterstatter',
            setting: 'Ballhaus (Jeu de Paume) in Versailles',
            goal: 'Dokumentiere, wie aus dem Dritten Stand die verfassunggebende Nationalversammlung hervorging.',
          },
          glossary: [
            { term: 'Generalstände (États généraux)', def: 'Alte Reichsversammlung der drei Stände Frankreichs; 1789 erstmals wieder seit 1614 einberufen.' },
            { term: 'Cahiers de doléances', def: 'Beschwerde- und Wunschhefte, die 1789 vor der Wahl in Städten und Dörfern ganz Frankreichs verfasst wurden.' },
            { term: 'Ballhausschwur', def: 'Am 20. Juni 1789 geschworener Eid der Nationalversammlung im Ballhaus von Versailles, bis zur Verabschiedung einer Verfassung zusammenzubleiben.' },
            { term: 'Konstituante', def: 'Verfassunggebende Nationalversammlung (*Assemblée nationale constituante*, ab 9. Juli 1789).' },
          ],
          bites: [
            {
              title: 'Die Schicksalsfrage im Mai 1789: Nach Ständen oder nach Köpfen?',
              text: 'Am **5. Mai 1789** eröffnete Ludwig XVI. in Versailles die **Generalstände** (*États généraux*) — zum ersten Mal seit **175 Jahren** (zuletzt 1614). Schon vorab hatte der König dem Dritten Stand zwar eine **Verdopplung seiner Abgeordneten** zugestanden (ca. 600 Abgeordnete gegenüber je ca. 300 für Klerus und Adel). Doch der entscheidende Trick blieb ungeklärt: Sollte traditionell **nach Ständen** abgestimmt werden (jeder Stand hat eine Gesamtstimme → Klerus + Adel überstimmen den Dritten Stand immer **2 : 1**), oder gemeinsam **nach Köpfen**? Nur bei der Abstimmung nach Köpfen konnten die 600 Abgeordneten des Dritten Standes gemeinsam mit reformbereiten Dorfpfarrern und liberalen Adligen eine Mehrheit erringen!',
              analogy: 'Verdoppelte Abgeordnetenzahl bei Abstimmung nach Ständen ist wie ein Klassensprecher-Gremium, in dem 28 Schüler zwar 28 Stühle bekommen, aber am Ende trotzdem nur eine Stimme gegen zwei Lehrerstimmen haben.',
              takeaway: 'Die Abstimmungsfrage (nach Köpfen statt nach Ständen) war kein Verfahrensdetail, sondern die Machtfrage zwischen Ständestaat und Volksvertretung.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum nützte dem Dritten Stand die Verdopplung seiner Abgeordneten (ca. 600) nichts, solange „nach Ständen“ abgestimmt wurde?',
                options: [
                  'Weil jeder Stand zusammen nur eine einzige Stimme hatte und Klerus und Adel den Dritten Stand stets 2 : 1 überstimmen konnten.',
                  'Weil der Dritte Stand überhaupt kein Rederecht in Versailles besaß.',
                  'Weil nur der König abstimmen durfte.',
                ],
                correct: 0,
                why: 'Erst die gemeinsame Abstimmung **nach Köpfen** verwandelte die 600 Abgeordneten des Dritten Standes zusammen mit verbündeten Reformern in eine reale Mehrheit.',
              },
            },
            {
              title: 'Abbé Sieyès & die Beschwerdehefte: „Was ist der Dritte Stand? Alles!“',
              text: 'Bereits im Vorfeld der Wahlen sammelten Städte und Dörfer in ganz Frankreich zehntausende **Cahiers de doléances** (Beschwerdehefte): Die Bevölkerung forderte darin Steuergleichheit, das Ende von Feudalabgaben, Pressefreiheit und eine Verfassung. Den zündenden Schlachtruf lieferte im Januar 1789 der Geistliche **Emmanuel-Joseph Sieyès** mit seiner berühmten Flugschrift *„Was ist der Dritte Stand?“*: **1. Was ist der Dritte Stand? Alles.** (Er leistet die gesamte Arbeit in Landwirtschaft, Handel, Handwerk und Wissenschaft.) **2. Was ist er bisher in der politischen Ordnung gewesen? Nichts.** **3. Was verlangt er? Etwas darin zu werden.** Mit einem einzigen Gedanken kehrte Sieyès das Weltbild um: Nicht der König und die Privilegierten bilden die **Nation**, sondern der Dritte Stand!',
              takeaway: 'Sieyès definierte den Dritten Stand als die eigentliche Nation und gab der bürgerlichen Reformbewegung ihr politisches Selbstbewusstsein.',
              check: {
                type: 'gap',
                prompt: 'Wie heißen die tausenden Beschwerde- und Wunschhefte, die 1789 im Vorfeld der Generalstände im ganzen Land verfasst wurden?',
                answer: ['Cahiers de doléances', 'Cahiers de doleances', 'Beschwerdehefte'],
                options: ['Cahiers de doléances', 'Lettres de cachet', 'Code Civil', 'Assignaten'],
                why: 'Die **Cahiers de doléances** machten die Reformwünsche fast aller Landesteile erstmals politisch sichtbar.',
              },
            },
            {
              title: '17. & 20. Juni 1789: Nationalversammlung und Ballhausschwur',
              text: 'Nach wochenlangem Stillstand wagte der Dritte Stand am **17. Juni 1789** den revolutionären Bruch mit der Ständeordnung: Da er 98 % der Bevölkerung repräsentierte, erklärte er sich selbst zur **Nationalversammlung** (*Assemblée nationale*) — und beanspruchte damit die Souveränität im Namen der gesamten Nation. Als die Abgeordneten am **20. Juni 1789** ihren Sitzungssaal verschlossen und von Soldaten bewacht vorfanden, zogen sie in ein nahegelegenes **Ballhaus (*Jeu de Paume*)**. Dort leisteten sie den berühmten **Ballhausschwur**: niemals auseinanderzugehen, bis Frankreich eine geschriebene **Verfassung** erhalten habe! Wenige Tage später gab Ludwig XVI. scheinbar nach und befahl Klerus und Adel den Beitritt — am **9. Juli 1789** benannte sich das Gremium in **Verfassunggebende Nationalversammlung (*Konstituante*)** um.',
              pitfall: 'Der Ballhausschwur war noch **kein** Aufruf zur Abschaffung der Monarchie! Die große Mehrheit der Abgeordneten wollte im Juni 1789 eine **konstitutionelle Monarchie** mit einem an die Verfassung gebundenen König.',
              takeaway: 'Mit Selbstkonstituierung (17. Juni) und Ballhausschwur (20. Juni 1789) entmachtete das Parlament friedlich den Absolutismus — die „Revolution der Juristen“.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im Ballhausschwur vom 20. Juni 1789 schwor die Nationalversammlung, sofort die Republik auszurufen und den König abzusetzen.',
                answer: false,
                why: 'Im Juni 1789 ging es um eine **geschriebene Verfassung** zur Begrenzung königlicher Macht — die Republik wurde erst über drei Jahre später (September 1792) ausgerufen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Warum das Abstimmungsverfahren bei den Generalständen über Reform oder Blockade entschied.',
              diagram: {
                type: 'balance',
                title: 'Abstimmung in Versailles 1789',
                fulcrum: 'Abstimmungsregel',
                left: { label: 'Nach Ständen (alt)', items: ['1. Stand: 1 Stimme', '2. Stand: 1 Stimme', 'Privilegierte siegen 2 : 1'], weight: 2 },
                right: { label: 'Nach Köpfen (neu)', items: ['3. Stand: ~600 Stimmen', '+ liberale Kleriker/Adlige', 'Reformmehrheit möglich'], weight: 3 },
                states: [
                  { name: 'Nach Ständen', tilt: -1, note: 'Adel und Klerus blockieren jede Steuerreform 2 : 1.' },
                  { name: 'Nach Köpfen', tilt: 1, note: 'Der Dritte Stand + Reformer erreichen die Mehrheit.' },
                ],
              },
            },
            {
              caption: 'Die friedliche Verfassungsrevolution von Mai bis Anfang Juli 1789.',
              diagram: {
                type: 'flow',
                title: 'Vom Ständestreit zur Konstituante (1789)',
                steps: [
                  '5. Mai: Eröffnung der Generalstände',
                  'Streit: Nach Ständen vs. nach Köpfen',
                  '17. Juni: Ausrufung der Nationalversammlung',
                  '20. Juni: Ballhausschwur für eine Verfassung',
                  '9. Juli: Verfassunggebende Versammlung (Konstituante)',
                ],
                highlight: '20. Juni: Ballhausschwur für eine Verfassung',
              },
            },
          ],
          example: {
            problem: 'Warum sprechen Historiker beim 17. und 20. Juni 1789 von einer echten Revolution, obwohl dabei noch kein Blut floss?',
            steps: [
              'Im Absolutismus durften die Generalstände nur auf Befehl des Königs tagen und beraten — Souverän blieb allein der Monarch.',
              'Indem der Dritte Stand sich selbst zur **Nationalversammlung** erklärte, verschob er den Ursprung politischer Legitimität vom **König** auf die **Nation**.',
              'Mit dem **Ballhausschwur** verweigerten die Abgeordneten den königlichen Auflösungsbefehl und banden die Zukunft Frankreichs an eine **geschriebene Verfassung**.',
            ],
            answer: 'Eine Revolution definiert sich nicht nur durch Gewalt, sondern durch den grundlegenden Wechsel des Legitimitätsprinzips: Vom Gottesgnadentum zur Souveränität der Nation.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Der Weg zur Volksvertretung (1614–1791)',
              mode: 'view',
              events: [
                { year: 1614, title: 'Letzte Generalstände vor dem Absolutismus', summary: 'Danach regieren die Könige 175 Jahre lang ohne Ständeversammlung.' },
                { year: 1787, title: 'Notabelnversammlung verweigert Steuerreform', summary: 'Die Krise der Staatsfinanzen wird unlösbar.' },
                { year: 1789, title: 'Generalstände, Nationalversammlung & Ballhausschwur', summary: 'Der Dritte Stand beansprucht die Souveränität der Nation.' },
                { year: 1791, title: 'Erste geschriebene Verfassung Frankreichs', summary: 'Einlösung des Ballhausschwurs: Konstitutionelle Monarchie.' },
              ],
              ask: 'Verfolge die historische Linie von 1614 über den revolutionären Durchbruch 1789 bis zur Erfüllung des Ballhausschwurs 1791.',
            },
          ],
          tasks: [
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              sourceTitle: 'Abbé Sieyès: „Was ist der Dritte Stand?“ (Januar 1789, gekürzt)',
              prompt: 'Analysiere diesen berühmten Auszug aus Sieyès’ Flugschrift! Markiere die Textstellen, die **Leistung des Dritten Standes**, **Kritik an den Privilegierten** und den **politischen Machtanspruch** zeigen.',
              markup:
                'Was ist eine Nation? Eine Gesamtheit von Gesellschaftern, die unter einem gemeinschaftlichen Gesetz leben. [[Der Dritte Stand umfasst alles, was zur Nation gehört|anspruch|Beansprucht volle Vertretung der Nation]], und alles, was nicht der Dritte Stand ist, kann sich nicht als Bestandteil der Nation ansehen. [[Er trägt allein alle beschwerlichen Arbeiten der Gesellschaft|leistung|Landwirtschaft, Handwerk, Handel und Verwaltung]] in Feldbau, Gewerbe und Handel. [[Der privilegierte Stand hingegen ist eine Last für die Nation|kritik|Verurteilung der steuerfreien Elite]], weil er die besten Ehrenstellen beansprucht, ohne die gemeinsamen Pflichten mitzutragen. Deshalb gilt: [[Der Dritte Stand war bisher nichts, und er verlangt nun, etwas zu werden|anspruch|Offene Forderung nach politischer Mitbestimmung]].',
              tags: [
                { id: 'leistung', label: 'Leistung des 3. Standes', color: '#059669' },
                { id: 'kritik', label: 'Kritik an Privilegierten', color: '#e11d48' },
                { id: 'anspruch', label: 'Politischer Machtanspruch', color: '#0284c7' },
              ],
              hints: [
                'Suche zuerst die Passage über die Arbeit in Feldbau, Gewerbe und Handel.',
                'Wo greift Sieyès die Privilegierten direkt an, und wo beansprucht er politische Macht für den Dritten Stand?',
              ],
              explain: 'Sieyès verband wirtschaftliche Leistung, scharfe Privilegienkritik und den Anspruch des Dritten Standes, selbst die Nation zu sein.',
            },
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Ordne die Ereignisse zwischen Januar und Juli 1789 in die exakte zeitliche Abfolge.',
              items: [
                'Abbé Sieyès veröffentlicht die Flugschrift „Was ist der Dritte Stand?“ (Januar 1789)',
                'Eröffnung der Generalstände durch Ludwig XVI. in Versailles (5. Mai 1789)',
                'Selbstkonstituierung des Dritten Standes zur Nationalversammlung (17. Juni 1789)',
                'Ballhausschwur im Jeu de Paume für eine geschriebene Verfassung (20. Juni 1789)',
                'Umbenennung in Verfassunggebende Nationalversammlung / Konstituante (9. Juli 1789)',
              ],
              hints: ['Flugschrift → Eröffnung → Nationalversammlung → Ballhausschwur → Konstituante.'],
              explain: 'Innerhalb weniger Wochen verwandelte sich eine ständische Finanzversammlung in ein souveränes Verfassungsparlament.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Position im Mai/Juni 1789 dem passenden Lager zu.',
              groups: ['König & konservativer Adel/Klerus', 'Dritter Stand & liberale Reformer'],
              items: [
                { text: 'Traditionelle Abstimmung nach Ständen (2 : 1 gegen Reformen)', group: 0 },
                { text: 'Gemeinsame Tagung und Abstimmung nach Köpfen', group: 1 },
                { text: 'Sperrung des Sitzungssaals am 20. Juni 1789', group: 0 },
                { text: 'Anspruch, als Nationalversammlung die ganze Nation zu vertreten', group: 1 },
                { text: 'Bewahrung von Steuerbefreiungen und Feudalrechten', group: 0 },
                { text: 'Forderung nach einer geschriebenen Verfassung im Ballhausschwur', group: 1 },
              ],
              hints: ['Wer wollte das alte Ständesystem retten, und wer wollte die Verfassungsreform?'],
              explain: 'In der Verfahrensfrage prallten Ständeprivilegien und moderne Repräsentation frontal aufeinander.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zur Parlamentsrevolution von Mai/Juni 1789.',
              text: 'Um bei den Generalständen nicht 2 : 1 überstimmt zu werden, forderte der Dritte Stand die Abstimmung nach {{1}}. Am 17. Juni erklärte er sich zur {{2}} und leistete am 20. Juni 1789 den berühmten {{3}} für eine geschriebene Verfassung.',
              gaps: [['Köpfen'], ['Nationalversammlung', 'Assemblée nationale'], ['Ballhausschwur']],
              distractors: ['Ständen', 'Wohlfahrtsausschuss'],
              hints: ['Einzelstimmen statt Standesstimmen; neue Volksvertretung; Eid im Jeu de Paume.'],
              explain: 'Abstimmung nach Köpfen, Nationalversammlung und Ballhausschwur markieren die Geburt des modernen Parlamentarismus in Frankreich.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Protokoll zu den Ereignissen im Juni 1789 steckt ein historischer Fehler. Finde ihn!',
              steps: [
                'In den Cahiers de doléances sammelten Städte und Dörfer vorab ihre Reformforderungen.',
                'Als der Sitzungssaal am 20. Juni 1789 verschlossen war, wichen die Abgeordneten ins Ballhaus aus.',
                'Im Ballhausschwur beschlossen sie, Ludwig XVI. sofort hinzurichten und eine militärische Diktatur zu errichten.',
              ],
              errorIndex: 2,
              fixes: [
                'Im Ballhausschwur schworen sie, **nicht auseinanderzugehen, bis Frankreich eine geschriebene Verfassung hat** — der König sollte 1789 zunächst im Amt bleiben!',
                'Die Cahiers de doléances waren Steuerlisten des Königs.',
                'Der Ballhausschwur fand erst 1815 in Wien statt.',
              ],
              correctFix: 0,
              hints: ['Was genau war das Ziel des Ballhausschwurs im Juni 1789?'],
              explain: '1789 wollten die Abgeordneten eine Verfassung (konstitutionelle Monarchie) — Hinrichtung und Republik folgten erst Jahre später.',
            },
          ],
        }),
      },
      {
        id: 'sfrev-l5',
        title: '14. Juli 1789: Sturm auf die Bastille & Ende des Feudalismus',
        goal: 'Die drei parallelen Revolutionen von 1789 (Parlament, Pariser Volk, Bauern) verbinden und die Bedeutung von Bastille, Grande Peur, 4. August und Frauenmarsch einordnen.',
        set: makeSet('sfrev-l5-set', now, {
          kind: 'general',
          topic: 'Bastillesturm, Grande Peur, 4. August & Frauenmarsch (1789)',
          intro: 'Ohne die Pariser Straße und die aufständischen Dörfer hätte der König die Nationalversammlung im Juli 1789 wohl mit Soldaten auseinandergejagt. Erst die Volks- und Bauernrevolution rettete die Verfassungsrevolution.',
          style: 'classic',
          format: 'workshop',
          glossary: [
            { term: 'Bastille', def: 'Mittelalterliche Pariser Stadtfestung und Staatsgefängnis; am 14. Juli 1789 auf der Suche nach Schießpulver erstürmt — Weltsymbol der Freiheit.' },
            { term: 'Grande Peur', def: '„Große Angst“ (Juli/August 1789): Welle von Bauernaufständen auf dem Land gegen adlige Schlösser und Urkundenbücher (*Terriers*).' },
            { term: 'Nacht des 4. August 1789', def: 'Historische Sitzung, in der die Nationalversammlung Feudalrechte, Leibeigenschaft, Zehnt und Steuerprivilegien abschaffte.' },
            { term: 'Trikolore', def: 'Blau-weiß-rote Revolutionsfahne: Pariser Stadtfarben (Blau und Rot) umschließen das königliche Weiß.' },
          ],
          bites: [
            {
              title: '14. Juli 1789: Warum Paris die Bastille stürmte',
              text: 'Anfang Juli 1789 zog Ludwig XVI. zehntausende Soldaten um Paris und Versailles zusammen — und entließ am **11. Juli** den bei der Bevölkerung beliebten Finanzminister **Jacques Necker**. In Paris, das unter explodierenden Brotpreisen litt, verbreitete sich Panik: Will der König die Nationalversammlung gewaltsam zerschlagen? Am Morgen des **14. Juli 1789** erbeuteten bewaffnete Bürger und Handwerker rund 30.000 Musketen im Invalidendom — doch ihnen fehlte **Schießpulver**. Also zogen sie vor die **Bastille**, eine düstere königliche Festung im Osten von Paris. Nach blutigen Gefechten kapitulierte Kommandant de Launay. Die Befreier fanden zwar nur **sieben Gefangene** (darunter Fälscher und Geisteskranke), doch die politische Wirkung war gewaltig: Der König zog die Truppen zurück, akzeptierte die **Nationalgarde** (unter Lafayette) und steckte die blau-weiß-rote **Trikolore** an seinen Hut.',
              contrast: {
                myth: 'Beim Sturm auf die Bastille befreiten die Pariser Tausende unschuldige politische Häftlinge aus überfüllten Kerkern.',
                reality: 'Am 14. Juli 1789 saßen tatsächlich nur **sieben Gefangene** in der Bastille — die Menge suchte vor allem Schießpulver, zerstörte aber das verhasste Symbol königlicher Willkür.',
                why: 'Genau diese Symbolkraft machte den 14. Juli zum französischen Nationalfeiertag.',
              },
              takeaway: 'Der Sturm auf die Bastille (14. Juli 1789) rettete die Nationalversammlung vor einem Militärschlag und brach die unumschränkte Macht des Königs.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was löste den bewaffneten Aufstand der Pariser Bevölkerung im Juli 1789 unmittelbar aus?',
                options: [
                  'Die Entlassung Finanzminister Neckers und der Aufmarsch königlicher Truppen um Paris bei gleichzeitigem Brotmangel.',
                  'Ein Angriff Preußens auf die Pariser Stadtmauern.',
                  'Die Krönung Napoleons in Notre-Dame.',
                ],
                correct: 0,
                why: 'Neckers Entlassung (11. Juli) und der Truppenaufmarsch nährten die Angst vor einem konterrevolutionären Staatsstreich des Hofes.',
              },
            },
            {
              title: 'Die „Große Angst“ (Grande Peur) & die Nacht des 4. August',
              text: 'Die Nachricht vom Fall der Bastille fegte wie ein Lauffeuer über das Land. Im Juli und August 1789 erfasste die **Grande Peur** („Große Angst“) weite Teile Frankreichs: Aus Furcht vor angeblichen adligen Rachetruppen bewaffneten sich Bauern, zogen vor die Schlösser ihrer Grundherren und verbrannten gezielt die **Terriers** — jene Rechtsbücher, in denen Frondienste, Abgaben und Feudalpflichten festgehalten waren. Um das Land vor dem völligen Chaos zu bewahren, reagierte die Nationalversammlung in der dramatischen **Nacht vom 4. auf den 5. August 1789**: In einem Rausch von Reden verzichteten liberale Adlige und Geistliche auf ihre Vorrechte. Die Versammlung erklärte das **Feudalsystem für „vollständig abgeschafft“** — Schluss mit Leibeigenschaft, Zehnt, Steuerprivilegien und Käuflichkeit von Ämtern!',
              analogy: 'Die Bauern verbrannten nicht blindlings Vorräte, sondern gezielt die *Terriers* — das war, als würde man heute sämtliche alten Schuldscheine vernichten, um ein ungerechtes System unumkehrbar zu löschen.',
              takeaway: 'Die Bauernrevolution der Grande Peur zwang die Nationalversammlung am 4. August 1789 zur rechtlichen Abschaffung des Feudalismus.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die Abschaffung des Feudalismus am 4. August 1789 geschah ohne Druck von außen allein aus spontaner Großzügigkeit des Hochadels.',
                answer: false,
                why: 'Entscheidend war der massive Druck der aufständischen Bauern während der **Grande Peur**, die Schlösser angriffen und Feudalurkunden verbrannten.',
              },
            },
            {
              title: '5./6. Oktober 1789: Der Zug der Marktfrauen nach Versailles',
              text: 'Trotz Bastille und 4. August zögerte Ludwig XVI., die neuen Gesetze und die Menschenrechtserklärung zu unterschreiben — und in Paris blieb das Brot knapp. Da marschierten am **5. Oktober 1789** rund **6.000 bis 7.000 Pariser Marktfrauen** — bewaffnet mit Piken, Messern und Kanonen — im strömenden Regen die 20 Kilometer nach Versailles. Sie riefen nach dem „Bäcker, der Bäckerin und dem kleinen Bäckerjungen“ (König, Königin und Thronfolger). Am nächsten Morgen erzwangen sie eine historische Wende: **Ludwig XVI. und die Nationalversammlung mussten ihren Sitz von Versailles nach Paris verlegen** (in den Tuilerienpalast). Fortan standen König und Parlament unter direkter Beobachtung und dem politischen Druck der Pariser Bevölkerung.',
              takeaway: 'Durch den Zug der Pariser Frauen nach Versailles (Oktober 1789) verlor der König seinen abgeschirmten Rückzugsort und geriet unter Kontrolle der Hauptstadt.',
              check: {
                type: 'choice',
                q: 'Welche dauerhafte politische Folge hatte der Zug der Pariser Marktfrauen nach Versailles im Oktober 1789?',
                options: [
                  'Königsfamilie und Nationalversammlung mussten nach Paris umziehen und standen fortan unter direktem Druck der Pariser Bevölkerung.',
                  'Der König floh erfolgreich nach England und beendete die Revolution.',
                  'Frauen erhielten ab sofort das allgemeine Wahlrecht in Frankreich.',
                ],
                correct: 0,
                why: 'In Paris (Tuilerien) war der König faktisch ein politischer Gefangener der Hauptstadt — ein entscheidender Schritt zur weiteren Radikalisierung.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Schlüsseldaten des Schicksalsjahres 1789 auf einen Blick.',
              diagram: {
                type: 'timeline',
                title: 'Chronologie des Revolutionsjahres 1789',
                events: [
                  { when: '5. Mai', label: 'Generalstände in Versailles' },
                  { when: '20. Juni', label: 'Ballhausschwur' },
                  { when: '14. Juli', label: 'Sturm auf die Bastille' },
                  { when: '4. Aug.', label: 'Abschaffung Feudalismus' },
                  { when: '26. Aug.', label: 'Menschen- & Bürgerrechte' },
                  { when: '5. Okt.', label: 'Frauenmarsch nach Versailles' },
                ],
              },
            },
            {
              caption: '1789 bestand aus drei ineinandergreifenden Teilrevolutionen.',
              diagram: {
                type: 'compare',
                title: 'Die drei Revolutionen von 1789',
                columns: [
                  {
                    title: 'Parlamentsrevolution',
                    items: ['Ort: Versailles (Juristen/Bürger)', '17. Juni Nationalversammlung', '20. Juni Ballhausschwur', 'Ziel: Verfassung & Rechtsgleichheit'],
                  },
                  {
                    title: 'Städtische Volksrevolution',
                    items: ['Ort: Paris (Handwerker, Frauen)', '14. Juli Sturm auf die Bastille', '5. Okt. Marsch nach Versailles', 'Ziel: Brot, Schutz vor Truppen'],
                  },
                  {
                    title: 'Bauernrevolution',
                    items: ['Ort: Französisches Land', 'Juli/Aug. Grande Peur', 'Verbrennung der Terriers', 'Folge: 4. Aug. Ende Feudalismus'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum veränderte die blau-weiß-rote Trikolore im Juli 1789 die politische Symbolsprache Frankreichs grundlegend?',
            steps: [
              'Bisher war das **reine Weiß** die alleinige Fahnenfarbe der Bourbonen-Monarchie.',
              'Nach dem 14. Juli 1789 verbanden die Pariser das königliche Weiß mit den beiden Stadtfarben von Paris — **Blau und Rot**.',
              'Indem Ludwig XVI. die Kokarde im Pariser Rathaus ansteckte, musste er symbolisch anerkennen, dass die Monarchie nun **von der Nation eingerahmt** und nicht mehr absolut war.',
            ],
            answer: 'Die Trikolore machte das neue Machtverhältnis sichtbar: Der König herrschte nicht mehr über, sondern nur noch im Verbund mit der Nation.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Revolutionsjahrzehnt 1788–1799 (Chronologie-Trainer)',
              mode: 'quiz',
              events: [
                { year: 1788, title: 'Hagelsturm & Staatsbankrott', summary: 'Finanzkrise und Missernte zwingen zur Einberufung der Generalstände.' },
                { year: 1789, title: 'Bastillesturm, Ende Feudalismus & Menschenrechte', summary: 'Das Ancien Régime zerbricht binnen weniger Monate.' },
                { year: 1791, title: 'Erste Verfassung & Konstitutionelle Monarchie', summary: 'Gewaltenteilung, Zensuswahlrecht und Flucht nach Varennes.' },
                { year: 1792, title: 'Ausrufung der Ersten Französischen Republik', summary: 'Nach Tuileriensturm und Valmy endet die Monarchie.' },
                { year: 1793, title: 'Hinrichtung Ludwigs XVI. & Beginn der Terreur', summary: 'Wohlfahrtsausschuss unter Robespierre übernimmt die Macht.' },
                { year: 1794, title: '9. Thermidor: Sturz Robespierres', summary: 'Ende der Schreckensherrschaft.' },
                { year: 1799, title: 'Staatsstreich Napoleons (18. Brumaire)', summary: 'Ende des Direktoriums, Beginn des Konsulats.' },
              ],
              ask: 'Trainiere im Zeitleisten-Labor die komplette Chronologie der Französischen Revolution von 1788 bis 1799.',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Bringe die sechs Schlüsselereignisse des Jahres 1789 in die exakte chronologische Reihenfolge!',
              items: [
                'Eröffnung der Generalstände in Versailles (5. Mai 1789)',
                'Ballhausschwur der Nationalversammlung (20. Juni 1789)',
                'Sturm auf die Bastille in Paris (14. Juli 1789)',
                'Abschaffung des Feudalismus in der Nacht des 4. August 1789',
                'Erklärung der Menschen- und Bürgerrechte (26. August 1789)',
                'Zug der Pariser Marktfrauen nach Versailles (5./6. Oktober 1789)',
              ],
              hints: ['Mai → Juni → Juli → Anfang August → Ende August → Oktober.'],
              explain: 'Diese sechs Daten bilden das Rückgrat des Revolutionsjahres 1789.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Aktion der passenden der drei Teilrevolutionen von 1789 zu.',
              groups: ['Parlamentsrevolution (Versailles)', 'Volksrevolution (Paris)', 'Bauernrevolution (Land)'],
              items: [
                { text: 'Ballhausschwur und Arbeit an einer Verfassung', group: 0 },
                { text: 'Sturm auf den Invalidendom und die Bastille am 14. Juli', group: 1 },
                { text: 'Verbrennung adliger Rechtsbücher (Terriers) während der Grande Peur', group: 2 },
                { text: 'Beschluss zur Abschaffung von Zehnt und Privilegien am 4. August', group: 0 },
                { text: 'Marsch von 6.000–7.000 Frauen nach Versailles im Oktober', group: 1 },
                { text: 'Sturm auf Gutshöfe aus Angst vor adligen Rachetruppen', group: 2 },
              ],
              hints: ['Achte auf die Akteure und Schauplätze: Abgeordnete, Pariser Straße oder Dörfer?'],
              explain: 'Erst das Zusammenspiel von bürgerlichem Parlament, Pariser Bevölkerung und aufständischen Bauern machte den Umsturz unumkehrbar.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die historischen Schlüsselbegriffe zum Sommer und Herbst 1789.',
              text: 'Am 14. Juli 1789 stürmten Pariser Bürger auf der Suche nach Schießpulver die {{1}}. Auf dem Land löste die sogenannte {{2}} Bauernaufstände gegen Schlösser und Urkundenbücher aus, woraufhin die Nationalversammlung in der Nacht des {{3}} 1789 den Feudalismus abschaffte.',
              gaps: [['Bastille'], ['Grande Peur', 'Große Angst'], ['4. August', '4./5. August']],
              distractors: ['Tuilerien', '9. Thermidor'],
              hints: ['Pariser Festung; französischer Begriff für „Große Angst“; historische Nacht Anfang August.'],
              explain: 'Bastillesturm, Grande Peur und 4. August 1789 zertrümmerten innerhalb weniger Wochen die alte Feudalordnung.',
            },
            {
              type: 'spotError',
              prompt: 'Prüfe diesen kurzen Geschichtsbericht zum 14. Juli 1789 und entlarve den historischen Mythos!',
              steps: [
                'Nach der Entlassung des beliebten Ministers Necker am 11. Juli befürchteten die Pariser einen Angriff königlicher Truppen.',
                'Am 14. Juli 1789 stürmte die Menge die Bastille und befreite dabei über 2.000 politische Gefangene aus ihren Kerkern.',
                'Nach dem Fall der Festung zog Ludwig XVI. Truppen zurück und erkannte faktisch die Pariser Nationalgarde an.',
              ],
              errorIndex: 1,
              fixes: [
                'In der Bastille befanden sich am 14. Juli 1789 tatsächlich nur **sieben Gefangene** — die Menge suchte Schießpulver, und die Bedeutung war vor allem politisch-symbolisch!',
                'Necker war der König von Preußen und wurde nicht entlassen.',
                'Die Bastille wurde erst 1815 unter Napoleon gestürmt.',
              ],
              correctFix: 0,
              hints: ['Wie viele Gefangene saßen am 14. Juli 1789 wirklich in der Bastille?'],
              explain: 'Die Bastille beherbergte nur sieben Häftlinge, aber ihr Fall zerbrach das Symbol der absolutistischen Willkürherrschaft.',
            },
            {
              type: 'multi',
              prompt: 'Welche Folgen hatten der 14. Juli, der 4. August und der 5./6. Oktober 1789?',
              options: [
                'Rechtliche Abschaffung von Leibeigenschaft, Zehnt und adligen Steuerprivilegien',
                'Umzug von Königsfamilie und Nationalversammlung von Versailles nach Paris',
                'Aufstellung einer bürgerlichen Nationalgarde und Einführung der Trikolore',
                'Wiedereinführung des unbeschränkten Gottesgnadentums ohne Verfassung',
              ],
              correct: [0, 1, 2],
              hints: ['Welche Option widerspricht der Entwicklung von 1789 komplett?'],
              explain: '1789 beseitigte den Feudalismus, schuf bürgerliche Selbstverteidigung und holte den König unter die Augen der Pariser Bevölkerung.',
            },
          ],
        }),
      },
      {
        id: 'sfrev-l6',
        title: 'Menschen- und Bürgerrechte (1789) & Olympe de Gouges’ Rechte der Frau',
        goal: 'Die Kernsätze der Erklärung vom 26. August 1789 quellenkritisch auswerten, ihre blinden Flecken erkennen und Olympe de Gouges’ Gegenentwurf von 1791 einordnen.',
        set: makeSet('sfrev-l6-set', now, {
          kind: 'general',
          topic: 'Menschen- und Bürgerrechte (1789) & Olympe de Gouges (1791)',
          intro: '„Die Menschen werden frei und gleich an Rechten geboren“ — dieser Satz vom 26. August 1789 veränderte die Welt. Doch schon zwei Jahre später stellte die Schriftstellerin Olympe de Gouges die unbequeme Frage: Meint „Mensch“ eigentlich auch die Frau?',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Quellen-Werkstatt 1789 vs. 1791',
            role: 'Quellenanalyst',
            setting: 'Archiv der Französischen Revolution',
            goal: 'Seziere die Originaltexte von 1789 und Olympe de Gouges (1791) und prüfe Anspruch gegen Wirklichkeit.',
          },
          glossary: [
            { term: 'Déclaration (26. August 1789)', def: 'Erklärung der Menschen- und Bürgerrechte: 17 Artikel zu Freiheit, Rechtsgleichheit, Volkssouveränität, Pressefreiheit und Gewaltenteilung.' },
            { term: 'Aktiv- & Passivbürger', def: 'Zensus-Trennung der Verfassung von 1791: Nur Männer ab einem bestimmten Steueraufkommen (Aktivbürger) durften wählen; ärmere Männer und alle Frauen blieben Passivbürger.' },
            { term: 'Olympe de Gouges (1748–1793)', def: 'Französische Schriftstellerin und Frauenrechtlerin; verfasste 1791 die „Erklärung der Rechte der Frau und Bürgerin“ und wurde 1793 unter der Terreur hingerichtet.' },
            { term: 'Saint-Domingue (Haiti)', def: 'Reichste französische Zucker-Kolonie in der Karibik; dort brach 1791 der größte erfolgreiche Sklavenaufstand der Geschichte aus.' },
          ],
          bites: [
            {
              title: '26. August 1789: Geburtsurkunde moderner Grundrechte',
              text: 'Mit der **Erklärung der Menschen- und Bürgerrechte (*Déclaration des droits de l’homme et du citoyen*)** vom **26. August 1789** goss die Nationalversammlung die gesamte Aufklärung in 17 knappe, weltverändernde Artikel. **Artikel 1** verkündet: *„Die Menschen werden frei und gleich an Rechten geboren und bleiben es.“* **Artikel 2** nennt die unveräußerlichen Naturrechte: **Freiheit, Eigentum, Sicherheit und Widerstand gegen Unterdrückung**. **Artikel 3** verankert die **Volkssouveränität** (alle Gewalt geht von der Nation aus), **Artikel 6** das Gesetz als Ausdruck des Gemeinwillens, **Artikel 11** die **Meinungs- und Pressefreiheit** — und **Artikel 16** stellt unmissverständlich klar: Eine Gesellschaft ohne Grundrechte und **Gewaltenteilung** besitzt überhaupt keine Verfassung!',
              analogy: 'Die Erklärung von 1789 war der Bauplan für den modernen Rechtsstaat: Statt „Untertan eines Königs“ entstand erstmals der gleichberechtigte **Staatsbürger (*Citoyen*)**.',
              takeaway: 'Die Erklärung vom 26. August 1789 verankert Freiheitsrechte, Rechtsgleichheit, Volkssouveränität, Pressefreiheit und Gewaltenteilung.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche zwei Voraussetzungen nennt Artikel 16 der Erklärung von 1789, ohne die eine Gesellschaft „keine Verfassung“ hat?',
                options: [
                  'Die Gewährleistung der Menschenrechte und die Festlegung der Gewaltenteilung.',
                  'Einen erblichen König und eine Staatsreligion.',
                  'Zensur der Presse und Vorrechte des Adels.',
                ],
                correct: 0,
                why: 'Artikel 16 verbindet Lockes Grundrechte direkt mit Montesquieus Gewaltenteilung als Doppelkriterium einer echten Verfassung.',
              },
            },
            {
              title: 'Die blinden Flecken von 1789: Wer blieb draußen?',
              text: 'So universal die Worte von 1789 klangen — in der politischen Praxis zogen die bürgerlichen Abgeordneten sofort harte Grenzen. Erstens trennte das Wahlrecht (1791) besitzende Männer als **Aktivbürger** (wahlberechtigt dank Steuerzahlung / **Zensuswahlrecht**) von ärmeren Männern als **Passivbürgern** (ohne Wahlrecht). Zweitens galten **Frauen** zwar privat als Menschen, blieben aber von Wahlrecht, politischen Ämtern und 1793 sogar von eigenen politischen Klubs ausgeschlossen — obwohl das französische Wort *homme* doppeldeutig sowohl „Mensch“ als auch „Mann“ bedeutet! Drittens tastete die Nationalversammlung 1789 zunächst die **Sklaverei** in den profitablen Karibikkolonien (vor allem **Saint-Domingue / Haiti**) nicht an — erst nach dem gewaltigen Sklavenaufstand ab 1791 schaffte der Nationalkonvent 1794 die Sklaverei offiziell ab.',
              pitfall: 'Verwechsle **Rechtsgleichheit** (gleiche Gesetze statt Ständeprivilegien) nicht mit sofortiger **politischer Gleichberechtigung** für alle! Frauen, ärmere Männer und Versklavte blieben 1789/91 vom Wahlrecht ausgeschlossen.',
              takeaway: 'Der Universalanspruch von 1789 hatte drei große Ausschlüsse: ärmere Männer (Zensus), Frauen und versklavte Menschen in den Kolonien.',
              check: {
                type: 'tf',
                statement: 'Durch die Erklärung der Menschen- und Bürgerrechte von 1789 erhielten sofort alle erwachsenen Frauen und Männer in Frankreich das gleiche Wahlrecht.',
                answer: false,
                why: '1791 galt ein Zensuswahlrecht nur für steuerzahlende Männer (Aktivbürger); Frauen erhielten das Wahlrecht in Frankreich sogar erst **1944**!',
              },
            },
            {
              title: 'Olympe de Gouges (1791): „Die Frau wird frei geboren“',
              text: 'Die mutigste Antwort auf diesen Widerspruch schrieb 1791 die Dramatikerin und politische Publizistin **Olympe de Gouges** mit ihrer **Erklärung der Rechte der Frau und Bürgerin (*Déclaration des droits de la femme et de la citoyenne*)**. Punkt für Punkt spiegelte sie die 17 Artikel von 1789 und forderte volle rechtliche und politische Gleichstellung: **Artikel 1** lautet bei ihr *„Die Frau wird frei geboren und bleibt dem Manne gleich an Rechten.“* In **Artikel 10** prägte sie ihren unvergesslichen Satz: *„Die Frau hat das Recht, das Schafott zu besteigen; sie muss gleichermaßen das Recht haben, die Rednertribüne zu besteigen.“* Außerdem forderte sie gleichen Zugang zu Ämtern, Bildung, Eigentums- und Scheidungsrecht sowie die Abschaffung der Sklaverei. Doch die Revolutionäre wollten sie nicht hören: 1793 wurde Olympe de Gouges unter der Schreckensherrschaft als Kritikerin Robespierres **guillotiniert**.',
              analogy: 'Olympe de Gouges hielt den Revolutionären ihren eigenen Text wie einen Spiegel vor: Wenn Rechte wirklich „natürlich und unveräußerlich“ sind, dürfen sie nicht an der Geschlechtergrenze enden.',
              takeaway: 'Olympe de Gouges (1791) entlarvte die Einseitigkeit von 1789 und formulierte das erste systematische Grundrechtsmanifest für Frauen.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was wollte Olympe de Gouges mit dem Satz „Die Frau hat das Recht, das Schafott zu besteigen; sie muss gleichermaßen das Recht haben, die Rednertribüne zu besteigen“ ausdrücken?',
                options: [
                  'Wenn Frauen vor Gericht genauso streng bestraft werden wie Männer, müssen sie auch dieselben politischen Mitbestimmungs- und Rederechte besitzen.',
                  'Frauen sollten ausschließlich als Zuschauerinnen bei Gerichtsprozessen zugelassen werden.',
                  'Die Todesstrafe sollte nur noch für Männer abgeschafft werden.',
                ],
                correct: 0,
                why: 'Sie deckte die doppelte Moral auf: Bei Pflichten und Strafen wurden Frauen voll belangt, aber bei politischen Rechten ausgeschlossen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Anspruch und Spiegelbild: 1789 versus Olympe de Gouges (1791).',
              diagram: {
                type: 'compare',
                title: '1789 vs. Olympe de Gouges (1791)',
                columns: [
                  {
                    title: 'Erklärung vom 26. Aug. 1789',
                    items: ['Art. 1: „Die Menschen (hommes) sind frei und gleich“', 'Abschaffung von Standesprivilegien', 'Volkssouveränität & Gewaltenteilung', 'Wahlrecht faktisch nur für Aktivbürger (Männer)'],
                  },
                  {
                    title: 'Olympe de Gouges (Sept. 1791)',
                    items: ['Art. 1: „Die Frau wird frei geboren & dem Manne gleich“', 'Volle politische Teilhabe (Rednertribüne & Ämter)', 'Recht auf Eigentum, Bildung & Scheidung', 'Kritik an Zensur, Terror & Sklaverei (1793 hingerichtet)'],
                  },
                ],
              },
            },
            {
              caption: 'Die zentralen Artikel der Erklärung vom 26. August 1789.',
              diagram: {
                type: 'table',
                title: 'Schlüsselartikel der Erklärung von 1789',
                headers: ['Artikel', 'Kernaussage', 'Aufklärerische Wurzel'],
                rows: [
                  ['Art. 1', 'Freiheit & Gleichheit an Rechten von Geburt', 'Naturrecht (Locke/Rousseau)'],
                  ['Art. 2', 'Freiheit, Eigentum, Sicherheit, Widerstand', 'John Locke (1689)'],
                  ['Art. 3', 'Alle Souveränität liegt bei der Nation', 'Volkssouveränität (Rousseau)'],
                  ['Art. 11', 'Freie Mitteilung von Gedanken & Meinungen', 'Toleranz & Pressefreiheit (Voltaire)'],
                  ['Art. 16', 'Ohne Grundrechte & Gewaltenteilung keine Verfassung', 'Gewaltenteilung (Montesquieu)'],
                ],
              },
            },
          ],
          example: {
            problem: 'Warum war die Erklärung von 1789 trotz ihrer großen blinden Flecken (Frauen, Arme, Versklavte) dennoch ein weltgeschichtlicher Durchbruch?',
            steps: [
              'Erstmals erklärte ein europäischer Großstaat feierlich, dass **Rechte nicht vom König verliehen**, sondern **angeboren und unveräußerlich** sind.',
              'Gerade weil der Text **universal** formuliert war („alle Menschen“), schuf er den moralischen Maßstab, an dem sich seine eigenen Autoren messen lassen mussten.',
              'Sowohl **Olympe de Gouges (1791)** als auch die Freiheitskämpfer in **Haiti (ab 1791)** konnten sich direkt auf 1789 berufen, um ihre eigene Gleichberechtigung einzuklagen.',
            ],
            answer: 'Die Erklärung von 1789 war kein fertiges Ziel, sondern ein kraftvolles Versprechen, auf das sich ausgeschlossene Gruppen weltweit berufen konnten.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Menschenrechte im globalen Umbruch (1776–1804)',
              mode: 'view',
              events: [
                { year: 1776, title: 'US-Unabhängigkeitserklärung', summary: 'Erste staatliche Berufung auf unveräußerliche Menschenrechte.' },
                { year: 1789, title: 'Erklärung der Menschen- und Bürgerrechte (Paris)', summary: '17 Artikel zu Freiheit, Gleichheit, Volkssouveränität und Gewaltenteilung.' },
                { year: 1791, title: 'Olympe de Gouges & Aufstand in Saint-Domingue', summary: 'Frauenrechte eingefordert; Beginn der Haitianischen Revolution.' },
                { year: 1794, title: 'Nationalkonvent schafft Sklaverei in Kolonien ab', summary: 'Erste formale Abschaffung durch eine europäische Großmacht (1802 von Napoleon wieder rückgängig gemacht).' },
                { year: 1804, title: 'Unabhängigkeit Haitis', summary: 'Erste aus einem Sklavenaufstand hervorgegangene unabhängige Republik.' },
              ],
              ask: 'Erkunde die Wechselwirkung zwischen 1789, Frauenrechten und dem Kampf gegen die Sklaverei.',
            },
          ],
          tasks: [
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 0,
              sourceTitle: 'Erklärung der Menschen- und Bürgerrechte (26. August 1789, Auszug)',
              prompt: 'Quellentext-Analyse: Markiere in diesem Originalauszug von 1789 die Passagen zu **Freiheit & Gleichheit**, **Volkssouveränität** und **Gewaltenteilung/Rechtsstaat**!',
              markup:
                'Art. 1: [[Die Menschen werden frei und gleich an Rechten geboren und bleiben es|freiheit|Bricht radikal mit erblichen Standesprivilegien]]. Gesellschaftliche Unterschiede dürfen nur im allgemeinen Nutzen begründet sein. Art. 3: [[Der Ursprung jeder Souveränität ruht ihrem Wesen nach in der Nation|souveraenitaet|Ersetzt das absolutistische Gottesgnadentum]]. Keine Körperschaft und kein Einzelner kann eine Gewalt ausüben, die nicht ausdrücklich von ihr ausgeht. Art. 11: [[Die freie Mitteilung der Gedanken und Meinungen ist eines der kostbarsten Rechte des Menschen|freiheit|Presse- und Meinungsfreiheit gegen Zensur]]. Art. 16: Eine Gesellschaft, in der weder die Gewährleistung der Rechte zugesichert noch [[die Gewaltenteilung festgelegt ist, hat keine Verfassung|gewaltenteilung|Montesquieus Prinzip als Verfassungsmaßstab]].',
              tags: [
                { id: 'freiheit', label: 'Freiheit & Gleichheit', color: '#059669' },
                { id: 'souveraenitaet', label: 'Volkssouveränität', color: '#0284c7' },
                { id: 'gewaltenteilung', label: 'Gewaltenteilung', color: '#7c3aed' },
              ],
              hints: [
                'Artikel 1 und Artikel 11 sichern individuelle Freiheits- und Gleichheitsrechte.',
                'Artikel 3 klärt, wem die Staatsgewalt gehört; Artikel 16 verankert Montesquieus Verfassungsprinzip.',
              ],
              explain: 'In nur vier Artikeln verschmolz 1789 Naturrecht (Locke), Volkssouveränität (Rousseau), Pressefreiheit (Voltaire) und Gewaltenteilung (Montesquieu).',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 2,
              sourceTitle: 'Olympe de Gouges: Erklärung der Rechte der Frau und Bürgerin (1791, Auszug)',
              prompt: 'Quellentext-Analyse: Markiere bei Olympe de Gouges (1791) den **Gleichheitsanspruch**, die **Kritik an der Männerherrschaft** und die Forderung nach **politischer Teilhabe**!',
              markup:
                'Art. 1: [[Die Frau wird frei geboren und bleibt dem Manne gleich an Rechten|gleichheit|Spiegelt wörtlich Art. 1 von 1789]]. Mann, bist du fähig, gerecht zu sein? Wer hat dir die souveräne Macht verliehen, [[mein Geschlecht zu unterdrücken|kritik|Entlarvt die Doppelmoral der männlichen Revolutionäre]]? Art. 10: [[Die Frau hat das Recht, das Schafott zu besteigen; sie muss gleichermaßen das Recht haben, die Rednertribüne zu besteigen|teilhabe|Gleiche politische Mitsprache statt bloßer Strafbarkeit]]. Art. 6: [[Alle Bürgerinnen und Bürger müssen zu allen Würden, Stellungen und öffentlichen Ämtern gleichmäßig zugelassen sein|teilhabe|Forderung nach offenem Ämterzugang]].',
              tags: [
                { id: 'gleichheit', label: 'Gleichheitsanspruch', color: '#09817e' },
                { id: 'kritik', label: 'Kritik an Ausgrenzung', color: '#e11d48' },
                { id: 'teilhabe', label: 'Politische Teilhabe', color: '#d97706' },
              ],
              hints: [
                'Artikel 1 formuliert den Grundsatz der Gleichheit; die rhetorische Frage an den Mann enthält die Kritik.',
                'Artikel 10 („Rednertribüne“) und Artikel 6 („öffentliche Ämter“) fordern politische Teilhabe.',
              ],
              explain: 'Olympe de Gouges übernahm bewusst die Sprache von 1789, um den Ausschluss der Frauen logisch unhaltbar zu machen.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Wer besaß nach den Regeln von 1789/1791 das politische Wahlrecht — und wer blieb ausgeschlossen?',
              groups: ['Politisch wahlberechtigt (Aktivbürger)', 'Vom Wahlrecht ausgeschlossen (Passivbürger / Rechtlos)'],
              items: [
                { text: 'Steuerzahlende männliche Bürger ab 25 Jahren mit Mindeststeuer', group: 0 },
                { text: 'Alle Frauen — unabhängig von Bildung oder Steuerzahlung', group: 1 },
                { text: 'Arme männliche Tagelöhner und Dienstboten ohne ausreichendes Steueraufkommen', group: 1 },
                { text: 'Wohlhabende Kaufleute, Ärzte und Landbesitzer (männlich)', group: 0 },
                { text: 'Versklavte Menschen in französischen Karibikkolonien wie Saint-Domingue', group: 1 },
              ],
              hints: ['Das Zensuswahlrecht von 1791 verknüpfte das Wahlrecht an Geschlecht (männlich) und Steuerleistung.'],
              explain: 'Erst durch das Zensuswahlrecht und den Ausschluss von Frauen und Versklavten wird die Spannung zwischen Anspruch und Praxis von 1789 sichtbar.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die vier Schlüsselbegriffe zur Grundrechtsdebatte 1789–1791.',
              text: 'Die Verfassung von 1791 teilte die Männer nach ihrer Steuerleistung in wahlberechtigte {{1}} und nicht wahlberechtigte {{2}}. Gegen den Ausschluss der Frauen verfasste {{3}} im Jahr 1791 die „Erklärung der Rechte der Frau und Bürgerin“. Nach Artikel {{4}} von 1789 hat eine Gesellschaft ohne Gewaltenteilung keine Verfassung.',
              gaps: [['Aktivbürger'], ['Passivbürger'], ['Olympe de Gouges'], ['16']],
              distractors: ['Sansculotten', '1'],
              hints: ['Steuerzahlende vs. ausgeschlossene Bürger; Autorin von 1791; Artikelnummer der Gewaltenteilung.'],
              explain: 'Aktiv-/Passivbürger, Olympe de Gouges und Artikel 16 sind Schlüsselbegriffe der frühen Menschenrechtsgeschichte.',
            },
            {
              type: 'multi',
              prompt: 'Welche Grundsätze der Erklärung vom 26. August 1789 prägen demokratische Verfassungen (z. B. Grundgesetz / Bundesverfassung) bis heute?',
              options: [
                'Alle Menschen sind von Geburt an frei und vor dem Gesetz gleich',
                'Meinungs- und Pressefreiheit gehören zu den zentralen Bürgerrechten',
                'Alle Staatsgewalt geht vom Volk bzw. der Nation aus, begrenzt durch Gewaltenteilung',
                'Das Wahlrecht muss zwingend an eine hohe Mindeststeuer (Zensus) gebunden sein',
              ],
              correct: [0, 1, 2],
              hints: ['Moderne Demokratien kennen das allgemeine und gleiche Wahlrecht — kein Zensuswahlrecht.'],
              explain: 'Freiheit, Rechtsgleichheit, Pressefreiheit, Volkssouveränität und Gewaltenteilung bilden bis heute das Herz moderner Demokratien.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sfrev-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest 2: Das Revolutionsjahr 1789 & die Menschenrechte',
      intro: 'Prüfe dein Wissen zu Generalständen, Ballhausschwur, Bastillesturm, Ende des Feudalismus, Menschenrechten und Olympe de Gouges.',
      labs: [],
      tasks: [
        {
          type: 'order',
          prompt: 'Ordne die Stationen von 1789 bis 1791 in die richtige chronologische Reihenfolge.',
          items: [
            'Generalstände & Streit um Abstimmung nach Köpfen (Mai 1789)',
            'Ballhausschwur der Nationalversammlung (20. Juni 1789)',
            'Sturm auf die Bastille in Paris (14. Juli 1789)',
            'Abschaffung des Feudalismus (4. August 1789) & Menschenrechtserklärung (26. August 1789)',
            'Olympe de Gouges veröffentlicht die „Erklärung der Rechte der Frau und Bürgerin“ (1791)',
          ],
          hints: ['Mai 1789 → Juni 1789 → Juli 1789 → August 1789 → 1791.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Dokument oder Ereignis seiner historischen Bedeutung zu.',
          groups: ['Machtwechsel & Verfassung', 'Volks- & Bauernbewegung', 'Grundrechte & Kritik'],
          items: [
            { text: 'Abbé Sieyès’ Flugschrift & Ballhausschwur (20. Juni 1789)', group: 0 },
            { text: 'Streit um Abstimmung nach Köpfen & Konstituante', group: 0 },
            { text: 'Sturm auf die Bastille (14. Juli) & Frauenmarsch nach Versailles (Oktober)', group: 1 },
            { text: 'Grande Peur & Verbrennung der Terriers auf dem Land', group: 1 },
            { text: 'Erklärung vom 26. August 1789 (Art. 1, 3, 11, 16)', group: 2 },
            { text: 'Olympe de Gouges’ Rechte der Frau (1791) & Kritik am Zensus', group: 2 },
          ],
          hints: ['Trenne sauber zwischen Parlamentsbeschlüssen, Straßen-/Bauernaktionen und Grundrechtstexten.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei zentralen Begriffe aus Stufe 2.',
          text: 'Am 20. Juni 1789 schwor die Nationalversammlung im {{1}}, bis zur Fertigstellung einer Verfassung zusammenzubleiben. Im Oktober 1789 zwangen Pariser Marktfrauen den König zum Umzug von Versailles in die {{2}} nach Paris. 1791 klagte {{3}} gleiche Bürgerrechte für Frauen ein.',
          gaps: [['Ballhausschwur', 'Ballhaus', 'Jeu de Paume'], ['Tuilerien', 'Tuilerienpalast'], ['Olympe de Gouges']],
          distractors: ['Bastille', 'Robespierre'],
          hints: ['Ort/Eid vom 20. Juni; Pariser Königspalast; Autorin der Frauenrechtserklärung.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den historischen Fehler in dieser Darstellung des Sommers 1789!',
          steps: [
            'Am 14. Juli 1789 stürmten Pariser Bürger auf der Suche nach Schießpulver die Bastille.',
            'Unter dem Druck der Grande Peur hob die Nationalversammlung am 4. August 1789 Feudalrechte und Zehnt auf.',
            'Mit der Erklärung vom 26. August 1789 wurden sofort auch das Frauenwahlrecht und die Abschaffung der Sklaverei in allen Kolonien beschlossen.',
          ],
          errorIndex: 2,
          fixes: [
            'Frauen blieben vom Wahlrecht ausgeschlossen (weshalb Olympe de Gouges 1791 protestierte) und die Sklaverei in den Kolonien wurde erst **1794** abgeschafft!',
            'Die Bastille wurde nie gestürmt, sondern vom König freiwillig gesprengt.',
            'Die Grande Peur fand ausschließlich im königlichen Schloss statt.',
          ],
          correctFix: 0,
          hints: ['Was waren die großen blinden Flecken der Erklärung von 1789?'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über das Revolutionsjahr 1789 sind historisch korrekt?',
          options: [
            'In den Cahiers de doléances sammelte die Bevölkerung vor den Generalständen ihre Reformwünsche',
            'Die blau-weiß-rote Trikolore verband die Pariser Stadtfarben mit dem königlichen Weiß',
            'Artikel 16 der Erklärung von 1789 macht Menschenrechte und Gewaltenteilung zur Bedingung jeder Verfassung',
            'Im Juni 1789 beschloss die Nationalversammlung sofort die Abschaffung der Monarchie',
          ],
          correct: [0, 1, 2],
          hints: ['Wann wurde die Monarchie tatsächlich abgeschafft — 1789 oder erst 1792?'],
        },
      ],
    }),
    project: {
      title: 'Quellenvergleich 1789 vs. 1791: Wie universal waren die Menschenrechte?',
      brief: 'Vergleiche in einer strukturierten historischen Stellungnahme (ca. 12–16 Sätze) die *Erklärung der Menschen- und Bürgerrechte* (26. August 1789) mit Olympe de Gouges’ *Erklärung der Rechte der Frau und Bürgerin* (1791) und urteile über ihre weltgeschichtliche Bedeutung.',
      steps: [
        'Kernaussagen von 1789: Fasse die revolutionären Neuerungen (Art. 1, 2, 3, 11, 16) gegenüber dem Ancien Régime zusammen.',
        'Blinde Flecken: Zeige konkret, wer 1789/91 ausgeschlossen blieb (Passivbürger durch Zensus, Frauen, Versklavte in den Kolonien).',
        'Olympe de Gouges’ Gegenentwurf: Erkläre ihre Argumentation („Schafott und Rednertribüne“) und warum ihre Schrift die Revolutionäre provozierte.',
        'Abgewogenes Urteil: Begründe, ob 1789 eher ein „halbes Versprechen“ oder trotz aller Grenzen ein unersetzlicher historischer Durchbruch war.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Präzise Darstellung zentraler Artikel von 1789 (Freiheit, Gleichheit, Volkssouveränität, Gewaltenteilung)', points: 3 },
        { criterion: 'Klare Benennung der Ausschlüsse (Zensuswahlrecht, Frauen, Sklaverei)', points: 3 },
        { criterion: 'Fundierte Einordnung von Olympe de Gouges (1791) und ihrem Schicksal', points: 2 },
        { criterion: 'Differenziertes, sachlich begründetes historisches Urteil', points: 2 },
      ],
      solution:
        'Die Erklärung der Menschen- und Bürgerrechte vom 26. August 1789 markiert einen radikalen Bruch mit dem Ancien Régime: Artikel 1 verkündet Freiheit und Rechtsgleichheit von Geburt, Artikel 3 verlegt die Souveränität vom König auf die Nation, Artikel 11 schützt die Meinungs- und Pressefreiheit und Artikel 16 knüpft jede legitime Verfassung an Grundrechte und Gewaltenteilung. Dennoch war dieser Universalismus 1789/91 in der Praxis stark begrenzt: Das Zensuswahlrecht trennte wahlberechtigte Aktivbürger von ärmeren Passivbürgern, die Sklaverei in Kolonien wie Saint-Domingue blieb zunächst bestehen und Frauen waren von politischer Mitbestimmung ausgeschlossen. Genau diesen Widerspruch legte Olympe de Gouges 1791 in ihrer „Erklärung der Rechte der Frau und Bürgerin“ offen: Indem sie Artikel für Artikel spiegelte und forderte, wer das Schafott besteigen dürfe, müsse auch die Rednertribüne besteigen dürfen, entlarvte sie die männliche Doppelmoral der Revolution — und bezahlte ihren Mut 1793 unter der Guillotine. Dennoch wäre es verkürzt, 1789 bloß als Heuchelei abzutun: Gerade die universale Formulierung der Menschenrechte lieferte Frauenrechtlerinnen, Arbeitern und Versklavten das entscheidende moralische und rechtliche Argument, ihre eigene Gleichberechtigung einzufordern — ein Prozess, der Europa und die Welt dauerhaft verändert hat.',
    },
  };

  const s3: Stage = {
    id: 'sfrev-st3',
    name: 'Stufe 3: Radikalisierung, Republik & Terrorherrschaft (1791–1795)',
    goal: 'Erklären, warum die Konstitutionelle Monarchie scheiterte, Girondisten, Jakobiner und Sansculotten präzise unterscheiden und die Mechanismen der Terreur bis zum 9. Thermidor kritisch beurteilen.',
    sheet: `# Radikalisierung, Republik & Terreur – Spickzettel (Stufe 3)

- **Verfassung vom September 1791 (Konstitutionelle Monarchie):**
  - Gewaltenteilung: **Gesetzgebende Versammlung** (Legislative), **unabhängige Richter** (Judikative), **König** als Chef der Exekutive mit **aufschiebendem Veto**.
  - **Zensuswahlrecht:** Trennung in Aktiv- und Passivbürger.
  - **Zivilverfassung des Klerus (1790):** Priester als Staatsbeamte → tiefster Riss durch die katholische Landbevölkerung.
- **Bruch mit dem König & Kriegsbeginn (1791/92):**
  - **20./21. Juni 1791:** **Flucht nach Varennes** — Ludwig XVI. wird nahe der Grenze gefasst; das Vertrauen ist zerstört.
  - **August 1791:** Pillnitzer Deklaration (Österreich & Preußen drohen Einmischung an).
  - **April 1792:** Kriegserklärung Frankreichs an Österreich (**Erster Koalitionskrieg**).
  - **Juli 1792:** **Braunschweiger Manifest** droht Paris mit Vernichtung → löst statt Angst Empörung und den **Tuileriensturm (10. August 1792)** aus.
- **Erste Republik & Politische Lager (1792/93):**
  - **20. Sept. 1792:** Kanonade von Valmy · **21./22. Sept. 1792:** **Nationalkonvent** ruft die **Erste Republik** aus.
  - **Girondisten (rechts im Konvent):** Gemäßigtes Wirtschaftsbürgertum, föderalistisch, gegen Pariser Straßengewalt, zögerlich bei der Hinrichtung des Königs.
  - **Jakobiner / Bergpartei (links):** Radikale Republikaner (Robespierre, Danton, Marat), zentralistisch, Bündnis mit den Sansculotten.
  - **Sansculotten:** Pariser Handwerker, Kleinhändler & Arbeiter („ohne Kniebundhosen“); fordern Brot-Höchstpreise (*Maximum*) und direkte Demokratie.
  - **21. Januar 1793:** Hinrichtung Ludwigs XVI. („Bürger Louis Capet“) → fast ganz Europa tritt der Koalition bei.
- **Schreckensherrschaft (*Terreur*, 1793–1794):**
  - Notstand (Koalitionsarmeen, **Vendée-Aufstand**, Inflation) → **Wohlfahrtsausschuss** um **Maximilien de Robespierre** regiert diktatorisch.
  - Instrumente: **Gesetz über die Verdächtigen**, **Revolutionstribunal**, **Prairial-Gesetz** (Juni 1794), **Levée en masse** (Massenaushebung), **Maximum** (Höchstpreise), **Guillotine** (~16.000–17.000 Todesurteile, gesamt ca. 35.000–40.000 Opfer — über 70 % aus dem Dritten Stand!).
  - **9. Thermidor (27. Juli 1794):** Sturz Robespierres nach Wegfall der äußeren Gefahr (Sieg bei Fleurus) → Übergang zum bürgerlichen **Direktorium (1795–1799)**.`,
    lessons: [
      {
        id: 'sfrev-l7',
        title: 'Konstitutionelle Monarchie, Flucht nach Varennes & Koalitionskriege',
        goal: 'Verstehen, wie die Verfassung von 1791 aufgebaut war und warum Kirchenkonflikt, Varennes und der Krieg ab April 1792 die Monarchie sprengten.',
        set: makeSet('sfrev-l7-set', now, {
          kind: 'general',
          topic: 'Verfassung 1791, Flucht nach Varennes & Erster Koalitionskrieg',
          intro: '1791 schien die Revolution fast am Ziel: Frankreich hatte eine geschriebene Verfassung und eine Gewaltenteilung. Warum brach dieses Experiment schon nach elf Monaten blutig zusammen?',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Akte Varennes 1791',
            role: 'Verfassungshistoriker',
            setting: 'Paris & die Ostgrenze Frankreichs (1790–1792)',
            goal: 'Finde heraus, wie Misstrauen, Kirchenspaltung und Krieg eine gemäßigte Verfassungsmonarchie zerstörten.',
          },
          glossary: [
            { term: 'Konstitutionelle Monarchie', def: 'Staatsform, in der die Macht des Königs durch eine geschriebene Verfassung und ein gewähltes Parlament begrenzt ist.' },
            { term: 'Aufschiebendes Veto', def: 'Recht Ludwigs XVI. in der Verfassung von 1791, Gesetze des Parlaments zeitlich zu verzögern, aber nicht endgültig zu verhindern.' },
            { term: 'Zivilverfassung des Klerus (1790)', def: 'Gesetz, das Kirchenbesitz verstaatlichte und Geistliche auf die Verfassung vereidigte — es spaltete Frankreich tief.' },
            { term: 'Braunschweiger Manifest (1792)', def: 'Droherklärung des preußisch-österreichischen Oberbefehlshabers, Paris bei Gefährdung des Königs zu zerstören.' },
          ],
          bites: [
            {
              title: 'Die Verfassung von 1791 & der Riss durch die Kirche',
              text: 'Im **September 1791** löste die Nationalversammlung ihren Ballhausschwur ein: Frankreich wurde eine **Konstitutionelle Monarchie** nach Montesquieus Vorbild. Die **Gesetzgebende Versammlung** (Legislative) erließ die Gesetze, **gewählte Richter** (Judikative) sprachen Recht, und **Ludwig XVI.** blieb Chef der **Exekutive** — allerdings nur noch mit einem **aufschiebenden Veto** und gebunden an die Verfassung („König der Franzosen“ statt „König von Frankreich“). Gleichzeitig belasteten zwei schwere Konflikte die neue Ordnung von Anfang an: das **Zensuswahlrecht** schloss Millionen ärmere Männer aus, und die **Zivilverfassung des Klerus (1790)** — die Kirchenland enteignete (als Deckung für das neue Papiergeld *Assignaten*) und Priester auf den Staat vereidigen wollte — trieb viele tiefgläubige Bauern gegen die Revolution auf.',
              analogy: 'Die Verfassung von 1791 war wie ein klug konstruiertes Haus auf einem zitternden Fundament: Der Bauplan (Gewaltenteilung) stimmte, aber der wichtigste Bewohner — der König — wollte gar nicht darin leben.',
              takeaway: 'Die Verfassung von 1791 schuf Gewaltenteilung und ein aufschiebendes königliches Veto, doch Zensuswahlrecht und Kirchenkonflikt spalteten das Land.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Rolle hatte Ludwig XVI. laut der Verfassung von 1791?',
                options: [
                  'Chef der Exekutive mit aufschiebendem Veto, rechtlich an die Verfassung gebunden.',
                  'Alleiniger Gesetzgeber ohne Parlament wie unter Ludwig XIV.',
                  'Er wurde bereits 1791 vollständig entmachtet und ins Exil geschickt.',
                ],
                correct: 0,
                why: 'In der Konstitutionellen Monarchie von 1791 teilte sich der König die Macht mit der Gesetzgebenden Versammlung und besaß nur noch ein aufschiebendes Veto.',
              },
            },
            {
              title: '20./21. Juni 1791: Die Flucht nach Varennes zerstört das Vertrauen',
              text: 'Schon drei Monate vor dem Inkrafttreten der Verfassung riss das letzte Band des Vertrauens: In der Nacht zum **21. Juni 1791** schlich sich die Königsfamilie verkleidet als bürgerliche Reisende aus den Pariser Tuilerien und floh in einer Kutsche Richtung österreichische Grenze (heutiges Belgien). Ludwig XVI. hinterließ ein Schreiben, in dem er die Revolution ablehnte — offenbar hoffte er auf militärische Unterstützung verbündeter Monarchen. Doch im kleinen Ort **Varennes** erkannte ein Postmeister den König (der Legende nach von seinem Porträt auf einem Geldschein) und stoppte die Kutsche. Als die Familie unter eisigem Schweigen der Menschenmassen nach Paris zurückeskortiert wurde, war die Fiktion vom „guten, verfassungstreuen König“ tot.',
              pitfall: 'Ludwig XVI. wurde nach der Flucht nach Varennes **nicht sofort abgesetzt**! Die gemäßigte Mehrheit der Nationalversammlung tat sogar so, als sei er „entführt“ worden, um die fertige Verfassung noch zu retten — doch in der Bevölkerung war sein Ansehen endgültig zerstört.',
              takeaway: 'Die gescheiterte Flucht nach Varennes (Juni 1791) entlarvte Ludwigs Ablehnung der Verfassung und gab den Republikanern gewaltigen Auftrieb.',
              check: {
                type: 'tf',
                statement: 'Nach der gescheiterten Flucht nach Varennes im Juni 1791 vertraute die Pariser Bevölkerung Ludwig XVI. als verfassungstreuem Monarchen noch mehr als zuvor.',
                answer: false,
                why: 'Im Gegenteil: Der Fluchtversuch ins Ausland und sein Abschiedsbrief machten den König in den Augen vieler Franzosen zum potenziellen Landesverräter.',
              },
            },
            {
              title: 'April 1792: Der Krieg als Brandbeschleuniger',
              text: 'Aus Angst vor einem Übergreifen der Revolution drohten Kaiser Leopold II. (Österreich) und König Friedrich Wilhelm II. (Preußen) im August 1791 in der **Pillnitzer Deklaration** mit Intervention. Im **April 1792** erklärte Frankreich Österreich den Krieg — Beginn der **Koalitionskriege**, die Europa über zwei Jahrzehnte erschüttern sollten. Das Paradoxe: Beide Seiten in Paris wollten diesen Krieg aus **völlig gegensätzlichen Motiven**! Revolutionäre Gruppen (v. a. die Girondisten) hofften, der Krieg werde die Nation einen und die Freiheit exportieren; Ludwig XVI. und Marie-Antoinette dagegen hofften insgeheim auf eine schnelle **Niederlage Frankreichs**, damit ausländische Heere die alte Monarchie wiederherstellten. Als der preußisch-österreichische Oberbefehlshaber im Juli 1792 im **Braunschweiger Manifest** drohte, Paris dem Erdboden gleichzumachen, falls der Königsfamilie ein Haar gekrümmt werde, schlug die Stimmung endgültig in offene Wut um.',
              analogy: 'Das Braunschweiger Manifest sollte Paris einschüchtern — wirkte aber wie Benzin auf ein offenes Feuer: Jetzt erschien der König endgültig als Verbündeter der einmarschierenden Feinde!',
              takeaway: 'Der Krieg ab April 1792 und das Braunschweiger Manifest radikalisierten die Revolution und machten das Überleben der Monarchie unmöglich.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum befürwortete ausgerechnet König Ludwig XVI. im April 1792 die Kriegserklärung an Österreich?',
                options: [
                  'Er hoffte insgeheim auf eine militärische Niederlage der Revolutionsarmee und die Wiederherstellung seiner alten Macht durch ausländische Monarchen.',
                  'Er wollte die Republik möglichst schnell in ganz Österreich einführen.',
                  'Er plante gemeinsam mit Robespierre eine Demokratisierung Preußens.',
                ],
                correct: 0,
                why: 'Während die Revolutionäre im Krieg die Freiheit verteidigen wollten, spekulierte der Hof heimlich auf die Rückkehr des Absolutismus durch fremde Armeen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Gewaltenteilung in der ersten französischen Verfassung (September 1791).',
              diagram: {
                type: 'model',
                title: 'Verfassung von 1791 (Konstitutionelle Monarchie)',
                nodes: ['Aktivbürger (Zensus)', 'Gesetzgebende Versammlung', 'König & Minister', 'Unabhängige Gerichte'],
                links: [
                  { from: 'Aktivbürger (Zensus)', to: 'Gesetzgebende Versammlung', label: 'wählen (über Wahlmänner)' },
                  { from: 'Aktivbürger (Zensus)', to: 'Unabhängige Gerichte', label: 'wählen Richter' },
                  { from: 'Gesetzgebende Versammlung', to: 'König & Minister', label: 'beschließt Gesetze & Budget' },
                  { from: 'König & Minister', to: 'Gesetzgebende Versammlung', label: 'aufschiebendes Veto' },
                ],
              },
            },
            {
              caption: 'Die Eskalationsspirale vom Kirchenkonflikt bis zum Zusammenbruch der Monarchie.',
              diagram: {
                type: 'flow',
                title: 'Warum die Verfassung von 1791 scheiterte',
                steps: [
                  '1790: Zivilverfassung des Klerus spaltet das Land',
                  'Juni 1791: Flucht nach Varennes zerstört Vertrauen',
                  'Aug. 1791: Pillnitzer Deklaration (AT & Preußen)',
                  'April 1792: Kriegserklärung an Österreich',
                  'Juli 1792: Braunschweiger Manifest schürt Verratsangst',
                  '10. Aug. 1792: Tuileriensturm & Ende der Monarchie',
                ],
                highlight: 'Juni 1791: Flucht nach Varennes zerstört Vertrauen',
              },
            },
          ],
          example: {
            problem: 'Warum war ein scheinbar gut gemeintes ausländisches Schutzschreiben — das Braunschweiger Manifest vom Juli 1792 — für Ludwig XVI. politisch tödlich?',
            steps: [
              'Nach der Flucht nach Varennes verdächtigten viele Pariser den König ohnehin, heimlich mit Österreich (der Heimat Königin Marie-Antoinettes) zusammenzuarbeiten.',
              'Das Manifest drohte ganz Paris mit „exemplarischer und für immer denkwürdiger Rache“, falls der Königsfamilie etwas geschehe.',
              'Für die Pariser war das der vermeintliche Beweis für Hochverrat im Palast: Nur wenige Tage später, am **10. August 1792**, stürmten bewaffnete Sansculotten die Tuilerien.',
            ],
            answer: 'Die ausländische Drohung bestätigte in den Augen der Bevölkerung den Verratsverdacht und beschleunigte genau jenen Sturz des Königs, den sie verhindern sollte.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'FR,AT,DE,BE,GB',
              ask: 'Verorte auf der Europakarte Frankreich, Österreich, Deutschland (damals u. a. Preußen), das heutige Belgien (Österreichische Niederlande) und Großbritannien — die Schauplätze des Ersten Koalitionskriegs!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Ordne die Stationen der Radikalisierung von 1790 bis August 1792 chronologisch.',
              items: [
                'Zivilverfassung des Klerus und Konflikt um den Priestereid (1790)',
                'Gescheiterte Flucht Ludwigs XVI. nach Varennes (Juni 1791)',
                'Inkrafttreten der ersten französischen Verfassung (September 1791)',
                'Kriegserklärung Frankreichs an Österreich (April 1792)',
                'Braunschweiger Manifest (Juli 1792) und Sturm auf die Tuilerien (10. August 1792)',
              ],
              hints: ['1790 Kirche → Juni 1791 Varennes → Sept. 1791 Verfassung → April 1792 Krieg → Sommer 1792 Tuilerien.'],
              explain: 'In nur zwei Jahren verwandelte das Zusammenspiel aus Vertrauensbruch und Krieg die Verfassungsmonarchie in eine offene Revolutionskrise.',
            },
            {
              type: 'connect',
              afterBite: 0,
              prompt: 'Verbinde die Organe der Verfassung von 1791 mit ihren exakten Befugnissen!',
              nodes: [
                { id: 'aktiv', label: 'Aktivbürger', role: 'Wähler' },
                { id: 'parl', label: 'Gesetzgebende Versammlung', role: 'Legislative' },
                { id: 'koenig', label: 'König Ludwig XVI.', role: 'Exekutive' },
                { id: 'gericht', label: 'Unabhängige Richter', role: 'Judikative' },
              ],
              edgeKinds: [
                { id: 'waehlt', label: 'wählt (mittelbar/direkt)', tone: 'ok' },
                { id: 'veto', label: 'hat aufschiebendes Veto gegen', tone: 'warn' },
                { id: 'gesetze', label: 'bindet an Gesetze', tone: 'primary' },
              ],
              expected: [
                { from: 'aktiv', to: 'parl', kind: 'waehlt' },
                { from: 'aktiv', to: 'gericht', kind: 'waehlt' },
                { from: 'koenig', to: 'parl', kind: 'veto' },
                { from: 'parl', to: 'koenig', kind: 'gesetze' },
              ],
              hints: ['Aktivbürger wählen Parlament und Richter; der König hat ein aufschiebendes Veto gegen das Parlament; das Parlament bindet die Exekutive an Gesetze.'],
              explain: 'Die Verfassung von 1791 setzte Montesquieus Gewaltenteilung konkret um — scheiterte aber an Misstrauen und Krieg.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zum Scheitern der Konstitutionellen Monarchie.',
              text: 'In der Verfassung von 1791 besaß Ludwig XVI. nur noch ein {{1}} Veto gegen Gesetze des Parlaments. Das Vertrauen in ihn zerbrach jedoch schon im Juni 1791 durch die gescheiterte Flucht nach {{2}}. Im Juli 1792 heizte das {{3}} die Angst vor Verrat so sehr an, dass die Tuilerien gestürmt wurden.',
              gaps: [['aufschiebendes', 'aufschiebende'], ['Varennes'], ['Braunschweiger Manifest']],
              distractors: ['absolutes', 'Waterloo'],
              hints: ['Zeitlich begrenztes Veto; Ort nahe der Grenze; Drohschrift des preußisch-österreichischen Kommandanten.'],
              explain: 'Aufschiebendes Veto, Varennes und das Braunschweiger Manifest markieren die drei Etappen des Untergangs der Monarchie.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den Fehler in dieser Zusammenfassung zu den Jahren 1791–1792!',
              steps: [
                'Die Zivilverfassung des Klerus (1790) führte zu tiefen Konflikten zwischen vereidigten und eidverweigernden Priestern.',
                'Im Juni 1791 versuchte die Königsfamilie verkleidet ins Ausland zu fliehen, wurde aber in Varennes gestoppt.',
                'Das Braunschweiger Manifest vom Juli 1792 beruhigte die Pariser Bevölkerung und sicherte Ludwig XVI. seinen Thron für weitere zehn Jahre.',
              ],
              errorIndex: 2,
              fixes: [
                'Das Braunschweiger Manifest erreichte genau das Gegenteil: Es schürte Panik und Verratsvorwürfe und löste wenige Tage später den **Sturm auf die Tuilerien (10. August 1792)** aus!',
                'Ludwig XVI. floh nie aus Paris.',
                'Die Zivilverfassung des Klerus wurde erst unter Napoleon erfunden.',
              ],
              correctFix: 0,
              hints: ['Welche Reaktion löste die Vernichtungsdrohung im Juli 1792 in Paris wirklich aus?'],
              explain: 'Die Drohung fremder Armeen im Braunschweiger Manifest machte Ludwig XVI. in Paris untragbar.',
            },
            {
              type: 'multi',
              prompt: 'Welche Faktoren trugen maßgeblich zum Scheitern der Konstitutionellen Monarchie (1791–1792) bei?',
              options: [
                'Der Vertrauensbruch durch die gescheiterte Flucht nach Varennes (Juni 1791)',
                'Der tiefe innenpolitische Riss durch die Zivilverfassung des Klerus und das Zensuswahlrecht',
                'Der Ausbruch des Ersten Koalitionskriegs (April 1792) samt Braunschweiger Manifest',
                'Eine friedliche Einigung zwischen Ludwig XVI. und dem Pariser Volk auf ein allgemeines Frauenwahlrecht',
              ],
              correct: [0, 1, 2],
              hints: ['Welche Option ist frei erfunden?'],
              explain: 'Vertrauensverlust, Kirchen-/Wahlrechtskonflikt und der Krieg ab April 1792 zerstörten die Verfassungsmonarchie binnen elf Monaten.',
            },
          ],
        }),
      },
      {
        id: 'sfrev-l8',
        title: 'Sturz des Königs, Erste Republik & politische Strömungen',
        goal: 'Den Übergang von der Monarchie zur Ersten Republik (1792/93) erklären und Girondisten, Jakobiner (Bergpartei) sowie Sansculotten trennscharf unterscheiden.',
        set: makeSet('sfrev-l8-set', now, {
          kind: 'general',
          topic: 'Erste Republik, Girondisten, Jakobiner & Sansculotten (1792/93)',
          intro: 'Am 21. September 1792 endet eine fast tausendjährige Monarchie — und aus der Sitzordnung des neuen Parlaments entsteht ein Begriffspaar, das unsere Politik bis heute prägt: **Links** und **Rechts**.',
          style: 'classic',
          format: 'workshop',
          glossary: [
            { term: 'Nationalkonvent (1792–1795)', def: 'Durch allgemeines Männerwahlrecht gewählte Versammlung, die die Monarchie abschaffte und die Erste Republik ausrief.' },
            { term: 'Girondisten', def: 'Gemäßigtere Republikaner (v. a. aus den Provinzen/Bordeaux): wirtschaftsliberal, föderalistisch, gegen die Herrschaft der Pariser Straße.' },
            { term: 'Jakobiner / Bergpartei (Montagnards)', def: 'Radikale Republikaner (u. a. Robespierre, Danton, Marat): zentralistisch, für staatliche Wirtschaftslenkung und Bündnis mit den Sansculotten.' },
            { term: 'Sansculotten', def: 'Radikale Pariser Kleinbürger, Handwerker und Arbeiter („ohne Kniebundhosen“ des Adels); trugen lange Hosen und rote Jakobinermützen.' },
          ],
          bites: [
            {
              title: '10. August & 21. September 1792: Sturz des Königs und Erste Republik',
              text: 'Am **10. August 1792** stürmten bewaffnete Pariser **Sansculotten** und Nationalgardisten den Tuilerienpalast; Ludwig XVI. wurde suspendiert und mit seiner Familie im Temple inhaftiert. Als kurz darauf preußische Truppen die Festung Verdun eroberten, ergriff panische Angst vor angeblichen Verrätern die Hauptstadt — in den blutigen **Septembermorden** töteten aufgebrachte Mengen über 1.100 Gefängnisinsassen. Die militärische Wende brachte die **Kanonade von Valmy (20. September 1792)**, bei der die französische Revolutionsarmee den preußischen Vormarsch stoppte (Goethe war Augenzeuge und schrieb: *„Von hier und heute geht eine neue Epoche der Weltgeschichte aus“*). Gleich am nächsten Tag, dem **21. September 1792**, schaffte der neu gewählte **Nationalkonvent** die Monarchie ab — die **Erste Französische Republik** war geboren!',
              analogy: 'Der 20. und 21. September 1792 bildeten einen Doppelschlag: Auf dem Schlachtfeld (Valmy) bewies das Bürgerheer, dass es Fürstenarmeen trotzen konnte — und im Parlament (Paris) beerdigte der Konvent die Monarchie.',
              takeaway: 'Nach Tuileriensturm (10. August) und Valmy (20. September) rief der Nationalkonvent am 21. September 1792 die Erste Französische Republik aus.',
              check: {
                type: 'choice',
                q: 'Welches Ereignis beendete am 21. September 1792 offiziell die französische Monarchie?',
                options: [
                  'Der Beschluss des neu gewählten Nationalkonvents zur Ausrufung der Ersten Französischen Republik.',
                  'Die freiwillige Übergabe der Krone an Napoleon Bonaparte.',
                  'Der Ballhausschwur im Jeu de Paume.',
                ],
                correct: 0,
                why: 'Nach dem Tuileriensturm und dem Abwehrerfolg bei Valmy hob der Nationalkonvent das Königtum auf und gründete die Erste Republik.',
              },
            },
            {
              title: 'Rechts, Mitte, Links: Girondisten vs. Jakobiner (Bergpartei)',
              text: 'Im **Nationalkonvent** waren sich fast alle einig, dass Frankreich Republik bleiben sollte — doch über das *Wie* entbrannte ein gnadenloser Machtkampf, aus dessen Sitzordnung (vom Präsidentenpult aus gesehen) unser heutiges politisches Vokabular entstand! **Rechts** saßen die **Girondisten** (benannt nach dem Département Gironde um Bordeaux): Vertreter des gehobenen Provinzbürgertums, die **Föderalismus**, **freie Marktwirtschaft** und Schutz des Eigentums befürworteten und die gewalttätige Pariser Straße fürchteten. Hoch **links** saß die **Bergpartei (*Montagnards*)**, der radikale Flügel der **Jakobiner** um **Maximilien de Robespierre**, **Georges Danton** und **Jean-Paul Marat**: Sie standen für einen **starken Zentralstaat** von Paris aus, staatliche Preiskontrollen für Arme und die rücksichtslose Verteidigung der Republik. Dazwischen saß die unentschlossene **Ebene (*Plaine / Marais*)** — die zunächst mit den Girondisten, später unter Druck der Straße mit den Jakobinern stimmte.',
              figure: 0,
              takeaway: 'Die Sitzordnung im Nationalkonvent prägte bis heute „Links“ (radikale Jakobiner/Bergpartei), „Mitte“ (Ebene) und „Rechts“ (gemäßigte Girondisten).',
              check: {
                type: 'choice',
                q: 'Woher stammen ursprünglich die politischen Richtungsbegriffe „links“ und „rechts“?',
                options: [
                  'Aus der Sitzordnung im französischen Parlament (ab 1789/1792): radikale Kräfte saßen links, gemäßigte bzw. konservative Kräfte rechts vom Präsidenten.',
                  'Aus der Richtung, in der die Bastille gestürmt wurde.',
                  'Aus einem Gesetz Napoleons im Code Civil von 1804.',
                ],
                correct: 0,
                why: 'Vom Sitzungspräsidenten aus gesehen saßen radikale Reformer/Bergpartei links und gemäßigtere/konservativere Abgeordnete rechts.',
              },
            },
            {
              title: 'Sansculotten & der Prozess gegen „Bürger Louis Capet“',
              text: 'Die entscheidende Kraft auf den Straßen von Paris waren die **Sansculotten** (wörtlich: „ohne Kniebundhosen“, die typische Kleidung von Adel und reichem Bürgertum; sie trugen stattdessen lange Arbeiterhosen und die rote Freiheitsmütze). Diese Handwerker, Kleinhändler und Arbeiter forderten **Höchstpreise für Brot**, Bestrafung von Spekulanten und direkte Volksdemokratie in ihren Stadtsektionen. Während die Girondisten sich vor den Sansculotten grausten, verbündeten sich die **Jakobiner** gezielt mit ihnen. Der erste große Kraftakt war der Hochverratsprozess gegen Ludwig XVI. — nun schlicht **„Bürger Louis Capet“** genannt — nachdem im Tuilerienpalast ein geheimer Eisenschrank mit Briefen an ausländische Höfe entdeckt worden war. Gegen den Widerstand vieler Girondisten, die das Volk befragen oder den König verschonen wollten, verurteilte der Konvent Ludwig XVI. knapp zum Tode: Am **21. Januar 1793** fiel sein Kopf unter der **Guillotine** — ein Schock für ganz Europa, der Großbritannien, Spanien, die Niederlande und weitere Staaten sofort in die **Erste Koalition** gegen Frankreich trieb.',
              figure: 1,
              contrast: {
                myth: 'Die Sansculotten waren identisch mit den bürgerlichen Jakobiner-Abgeordneten im Parlament.',
                reality: 'Die Jakobiner waren meist gebildete bürgerliche Juristen und Journalisten; die **Sansculotten** waren dagegen die radikalen Handwerker und Kleinhändler der Pariser Straßen, mit denen sich die Jakobiner 1793 strategisch verbündeten.',
                why: 'Als Robespierre später seine Macht gefestigt hatte, zerschlug er die eigenständige Bewegung der Sansculotten wieder.',
              },
              takeaway: 'Die Hinrichtung Ludwigs XVI. (21. Januar 1793) spaltete Girondisten und Jakobiner endgültig und vereinte fast ganz Europa militärisch gegen Frankreich.',
              check: {
                type: 'tf',
                statement: 'Die Hinrichtung Ludwigs XVI. am 21. Januar 1793 beruhigte die europäischen Nachbarstaaten und beendete den Krieg sofort.',
                answer: false,
                why: 'Genau das Gegenteil geschah: Der Königsmord schockierte alle europäischen Höfe und führte zum Beitritt Großbritanniens, Spaniens und der Niederlande zur **Ersten Koalition**.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei wichtigsten politischen Kräfte der Ersten Republik (1792/93) im Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Girondisten vs. Jakobiner vs. Sansculotten',
                columns: [
                  {
                    title: 'Girondisten (Rechts)',
                    items: ['Wirtschaftsbürgertum der Provinzen', 'Föderalistisch (gegen Pariser Dominanz)', 'Freie Wirtschaft, Eigentumsschutz', 'Gegen sofortige Hinrichtung des Königs'],
                  },
                  {
                    title: 'Jakobiner / Bergpartei (Links)',
                    items: ['Robespierre, Danton, Marat', 'Zentralstaat von Paris aus', 'Bündnis mit Sansculotten & Preiskontrolle', 'Für Hinrichtung Ludwigs XVI.'],
                  },
                  {
                    title: 'Sansculotten (Pariser Straße)',
                    items: ['Handwerker, Kleinhändler, Arbeiter', 'Lange Hosen & rote Freiheitsmütze', 'Forderung nach Brot-Höchstpreisen', 'Direkte Demokratie & radikaler Schutz der Republik'],
                  },
                ],
              },
            },
            {
              caption: 'Politische Kräfteverteilung im Nationalkonvent (Herbst 1792, ca. 749 Abgeordnete).',
              diagram: {
                type: 'segments',
                title: 'Sitzordnung im Nationalkonvent (1792/93)',
                unit: 'Sitze',
                total: 749,
                segments: [
                  { id: 'berg', label: 'Bergpartei / Jakobiner (Links)', size: 200, note: 'Radikale Republikaner (Robespierre, Danton)' },
                  { id: 'ebene', label: 'Ebene / Marais (Mitte)', size: 389, note: 'Unentschlossene Mehrheit, kippt 1793 nach links' },
                  { id: 'gironde', label: 'Girondisten (Rechts)', size: 160, note: 'Gemäßigte Provinzbürger, Juni 1793 gestürzt' },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum konnten die Jakobiner (Bergpartei) im Juni 1793 die Girondisten aus dem Nationalkonvent verdrängen, obwohl die Bergpartei allein gar keine absolute Mehrheit der Sitze hatte?',
            steps: [
              'Die große Mehrheit der Abgeordneten saß in der **Ebene (Mitte)** und schwankte zwischen beiden Lagern.',
              'Während die Girondisten auf freien Markt und Provinzautonomie pochten, litten die Pariser **Sansculotten** unter Inflation, Brotmangel und militärischen Rückschlägen.',
              'Die Jakobiner gingen auf die Forderungen der Sansculotten (Höchstpreise, radikale Kriegsführung) ein — als am **2. Juni 1793** bewaffnete Sansculotten den Konvent umstellten, gab die Mitte nach und ließ die Girondistenführer verhaften.',
            ],
            answer: 'Das taktische Bündnis zwischen Bergpartei und bewaffneten Pariser Sansculotten gab den Ausschlag und öffnete den Weg zur Jakobinerdiktatur.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Von der Verfassungsmonarchie zur Jakobinerrepublik (1791–1795)',
              mode: 'quiz',
              events: [
                { year: 1791, title: 'Verfassung & Flucht nach Varennes', summary: 'Versuch der Konstitutionellen Monarchie.' },
                { year: 1792, title: 'Tuileriensturm, Valmy & Erste Republik', summary: 'Ende der Monarchie durch den Nationalkonvent.' },
                { year: 1793, title: 'Hinrichtung Ludwigs XVI. & Sturz der Girondisten', summary: 'Beginn der Ersten Koalition und der Jakobinerherrschaft.' },
                { year: 1794, title: 'Sturz Robespierres (9. Thermidor)', summary: 'Ende der Schreckensherrschaft.' },
                { year: 1795, title: 'Verfassung des Direktoriums', summary: 'Rückkehr zu einer gemäßigt-bürgerlichen Republik.' },
              ],
              ask: 'Ordne die fünf Wendepunkte der Revolutionsjahre 1791–1795 chronologisch.',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Aussage, Forderung oder Gruppe dem richtigen politischen Lager 1792/93 zu!',
              groups: ['Girondisten (Rechts)', 'Jakobiner / Bergpartei (Links)', 'Sansculotten (Pariser Volk)'],
              items: [
                { text: 'Föderalistische Republik & Schutz der freien Marktwirtschaft', group: 0 },
                { text: 'Führung durch Robespierre, Danton und Marat im Parlament', group: 1 },
                { text: 'Lange Arbeiterhosen statt adliger Kniebundhosen, rote Freiheitsmütze', group: 2 },
                { text: 'Forderung nach verbindlichen Brot-Höchstpreisen und direkter Volksdemokratie', group: 2 },
                { text: 'Starker Pariser Zentralstaat & unbedingte Verteidigung der Republik', group: 1 },
                { text: 'Misstrauen gegen die Pariser Straße & Versuch, Ludwig XVI. vor der sofortigen Hinrichtung zu bewahren', group: 0 },
              ],
              hints: ['Unterscheide Parlaments-Provinzbürger (Girondisten), radikale Abgeordnete (Jakobiner) und Pariser Handwerker/Straße (Sansculotten).'],
              explain: 'Die Rivalität zwischen Girondisten und Jakobinern sowie der Druck der Sansculotten bestimmten die Dynamik der Ersten Republik.',
            },
            makeLabelTask(
              'Beschrifte die drei großen Blöcke der Sitzordnung im Nationalkonvent (1792/93).',
              {
                type: 'hierarchy',
                title: 'Sitzordnung im Nationalkonvent (1792/93)',
                root: 'Nationalkonvent (Erste Republik)',
                children: [
                  { label: 'Bergpartei / Jakobiner (Links)', children: ['Zentralstaat & Preiskontrolle'] },
                  { label: 'Ebene / Marais (Mitte)', children: ['Unentschlossene Mehrheit'] },
                  { label: 'Girondisten (Rechts)', children: ['Föderalismus & freie Wirtschaft'] },
                ],
              },
              [1, 3, 5],
              ['Links sitzen die radikalen Montagnards, in der Mitte die große unentschlossene Mehrheit, rechts die gemäßigten Provinzbürger.'],
              'Bergpartei (Links), Ebene/Marais (Mitte) und Girondisten (Rechts) prägten unser modernes Links-Rechts-Schema.',
            ),
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zum Sturz des Königs und zur Ersten Republik.',
              text: 'Am 21. September 1792 schaffte der neu gewählte {{1}} die Monarchie ab und rief die Erste Republik aus. Die radikalen Pariser Handwerker und Kleinhändler hießen {{2}} („ohne Kniebundhosen“). Am {{3}} wurde Ludwig XVI. in Paris guillotiniert.',
              gaps: [['Nationalkonvent'], ['Sansculotten'], ['21. Januar 1793']],
              distractors: ['Generalstände', '14. Juli 1789'],
              hints: ['Neues Parlament ab Herbst 1792; Name nach ihrer Kleidung; Hinrichtungsdatum Anfang 1793.'],
              explain: 'Nationalkonvent, Sansculotten und der 21. Januar 1793 markieren den radikalen Bruch mit der Monarchie.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Text über Girondisten und Jakobiner wurden die Lager vertauscht. Finde den Fehler!',
              steps: [
                'Bei der Kanonade von Valmy am 20. September 1792 stoppte die französische Revolutionsarmee den preußischen Vormarsch.',
                'Die Entdeckung geheimer Korrespondenz im Tuilerienpalast lieferte das Hauptbeweismittel im Prozess gegen „Bürger Louis Capet“.',
                'Die Girondisten saßen ganz links im Nationalkonvent, forderten strenge Brot-Höchstpreise und verbündeten sich im Juni 1793 mit den Sansculotten gegen Robespierre.',
              ],
              errorIndex: 2,
              fixes: [
                'Genau umgekehrt: Die **Jakobiner (Bergpartei)** um Robespierre saßen links und verbündeten sich mit den Sansculotten — die **Girondisten** saßen rechts und wurden im Juni 1793 gestürzt!',
                'Valmy war eine Niederlage der Franzosen gegen Großbritannien.',
                'Ludwig XVI. wurde nie vor Gericht gestellt, sondern durfte ausreisen.',
              ],
              correctFix: 0,
              hints: ['Wer saß im Konvent links und wer rechts?'],
              explain: 'Jakobiner/Bergpartei = links & Bündnis mit Sansculotten; Girondisten = rechts, wirtschaftsliberal & föderalistisch.',
            },
            {
              type: 'multi',
              prompt: 'Welche unmittelbaren Folgen hatte die Hinrichtung Ludwigs XVI. am 21. Januar 1793?',
              options: [
                'Großbritannien, Spanien, die Niederlande und weitere Mächte traten der Ersten Koalition gegen Frankreich bei',
                'Der Graben zwischen gemäßigten Girondisten und radikalen Jakobinern wurde unüberbrückbar',
                'Im Inneren wuchsen royalistische und katholische Widerstände (u. a. in der Vendée)',
                'Österreich und Preußen zogen sofort alle Truppen zurück und erkannten die Republik friedlich an',
              ],
              correct: [0, 1, 2],
              hints: ['Wie reagierten die europäischen Monarchen auf den Königsmord in Paris?'],
              explain: 'Die Hinrichtung Ludwigs XVI. machte die Republik für die europäischen Monarchien zum Todfeind und trieb Frankreich in eine existenzielle Belagerungslage.',
            },
          ],
        }),
      },
      {
        id: 'sfrev-l9',
        title: 'Die Schreckensherrschaft (Terreur): Robespierre, Guillotine & Thermidor 1794',
        goal: 'Die Eskalation von der Notstandsdiktatur zum Großen Terror analysieren, Robespierres Rechtfertigung von „Tugend und Terror“ quellenkritisch prüfen und den 9. Thermidor erklären.',
        set: makeSet('sfrev-l9-set', now, {
          kind: 'general',
          topic: 'Terreur, Wohlfahrtsausschuss, Robespierre & 9. Thermidor (1793–1795)',
          intro: '1789 versprach Freiheit, Gleichheit, Brüderlichkeit — doch vier Jahre später rollten in Paris täglich Köpfe unter der Guillotine. Wie konnte eine Freiheitsrevolution in die **Terreur** umschlagen?',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Entscheidung im Nationalkonvent 1794',
            role: 'Abgeordneter der Ebene (Marais)',
            setting: 'Paris während der Jakobinerherrschaft (Frühjahr/Sommer 1794)',
            goal: 'Durchschaue die Logik der Terreur — zwischen Rettung der Republik, Rechtsstaatlichkeit und eigenem Überleben.',
          },
          glossary: [
            { term: 'Wohlfahrtsausschuss', def: '12-köpfiges Exekutivgremium des Konvents (ab 1793 dominiert von Robespierre), das diktatorische Notstandsvollmachten ausübte.' },
            { term: 'Terreur (Schreckensherrschaft)', def: 'Phase der radikalen Jakobinerdiktatur (Sept. 1793 – Juli 1794) zur gewaltsamen Unterdrückung echter und vermeintlicher Revolutionsfeinde.' },
            { term: 'Levée en masse', def: 'Allgemeine Massenaushebung ab August 1793: erstmals wurde die gesamte Gesellschaft für den Krieg mobilisiert (~800.000 Soldaten).' },
            { term: '9. Thermidor (27. Juli 1794)', def: 'Sturz Maximilien de Robespierres durch bedrohte Konventsabgeordnete — Ende der Terreur.' },
            { term: 'Direktorium (1795–1799)', def: 'Gemäßigt-bürgerliche Fünf-Männer-Regierung nach dem Ende der Jakobinerherrschaft; politisch schwach und korruptionsanfällig.' },
          ],
          bites: [
            {
              title: '1793 in der Zange: Warum die Republik zur Notstandsdiktatur griff',
              text: 'Im Sommer 1793 schien die junge Republik verloren: Von außen drangen **Koalitionsarmeen** über Rhein, Alpen und Pyrenäen vor; im Inneren tobte ein blutiger Bürgerkrieg im katholisch-royalistischen Westen (**Vendée-Aufstand**) sowie Aufstände enttäuschter Provinzstädte wie Lyon und Marseille; zugleich fraß rasende Inflation die Löhne auf. In dieser Todesgefahr verabschiedeten die Jakobiner zwar eine sehr demokratische Verfassung (Juni 1793), **setzten sie aber sofort „bis zum Frieden“ außer Kraft**. Alle reale Macht bündelte sich im 12-köpfigen **Wohlfahrtsausschuss (*Comité de salut public*)** um den unbestechlich geltenden Juristen **Maximilien de Robespierre**. Mit der **Levée en masse** (Massenaushebung von rund 800.000 Soldaten) und dem **Großen Maximum** (staatliche Höchstpreise für Brot und Löhne) stellte der Ausschuss das gesamte Land auf eine Kriegswirtschaft um.',
              analogy: 'Die Jakobiner reagierten wie Kapitäne in einem sinkenden Schiff, die alle Freiheitsrechte der Mannschaft über Bord werfen, um das Leck zu stopfen — und am Ende niemanden mehr von der Brücke lassen.',
              takeaway: 'Äußerer Krieg, Bürgerkrieg (Vendée) und Wirtschaftskrise führten 1793 zur diktatorischen Machtkonzentration im Wohlfahrtsausschuss.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was geschah mit der sehr demokratischen Jakobiner-Verfassung vom Juni 1793?',
                options: [
                  'Sie wurde wegen der Kriegs- und Bürgerkriegslage sofort „bis zum Frieden“ ausgesetzt und trat nie in Kraft.',
                  'Sie galt unverändert bis zum Sturz Napoleons 1815.',
                  'Sie stellte das Ständesystem von vor 1789 wieder her.',
                ],
                correct: 0,
                why: 'Im Namen des revolutionären Notstands regierte statt einer Verfassung der diktatorische Wohlfahrtsausschuss.',
              },
            },
            {
              title: '„Tugend ohne Terror ist machtlos“: Die Maschine der Terreur',
              text: 'Für Robespierre war Gewalt kein bloßer Notbehelf mehr, sondern ein moralisches Erziehungsinstrument: In einer berühmten Rede vom **Februar 1794** erklärte er, das Leitprinzip der Republik in der Revolution sei **„Tugend und Terror zugleich“** — Tugend ohne Terror sei machtlos. Mit dem **Gesetz über die Verdächtigen (September 1793)** genügte schon mangelnde Begeisterung für die Republik zur Verhaftung. Das **Revolutionstribunal** urteilte ohne Berufung; nach dem **Prairial-Gesetz (Juni 1794)** wurden sogar Verteidiger und Zeugen gestrichen — es gab nur noch Freispruch oder Tod! Offiziell fielen rund **16.000–17.000 Menschen** unter der **Guillotine** (gesamt ca. **35.000–40.000 Opfer** inkl. Erschießungen und Hafttoden; hinzu kamen zehntausende Tote im Vendée-Bürgerkrieg). Besonders erschütternd: Über **70 % der Opfer stammten aus dem Dritten Stand** — Bauern, Handwerker, Bürger — sowie Frauen wie Marie-Antoinette und **Olympe de Gouges**, ja sogar ehemalige Weggefährten wie **Georges Danton**, als dieser Mäßigung forderte.',
              contrast: {
                myth: 'Unter der Guillotine starben während der Terreur fast ausschließlich reiche Adlige und Geistliche.',
                reality: 'Historische Auswertungen zeigen, dass nur etwa 8–9 % der offiziell Hingerichteten Adlige und ca. 6–7 % Geistliche waren — **über 70 % stammten aus dem Dritten Stand** (Bauern, Handwerker, Bürger)!',
                why: 'Der Terror richtete sich gegen jeden, der als „verdächtig“ oder zu gemäßigt galt — nicht nur gegen die alten Eliten.',
              },
              takeaway: 'Die Terreur setzte Rechtsstaat und Menschenrechte außer Kraft; über 70 % der Opfer stammten aus dem Dritten Stand, und selbst Revolutionäre wie Danton wurden hingerichtet.',
              check: {
                type: 'tf',
                statement: 'Während der Terreur schützte das Prairial-Gesetz vom Juni 1794 die Angeklagten vor dem Revolutionstribunal durch erweiterte Verteidigungsrechte.',
                answer: false,
                why: 'Das Prairial-Gesetz schaffte Verteidiger und Zeugen ab und ließ nur noch Freispruch oder Todesstrafe zu — Beginn des „Großen Terrors“.',
              },
            },
            {
              title: '9. Thermidor (27. Juli 1794): „Die Revolution frisst ihre Kinder“',
              text: 'Militärisch war die totale Mobilisierung erfolgreich: Im **Juni 1794** schlug die französische Armee die Koalition entscheidend bei **Fleurus** — die direkte Invasionsgefahr war gebannt! Damit verlor der Ausnahmezustand jede Rechtfertigung. Doch statt den Terror zu beenden, verschärfte Robespierre ihn noch — und trat am 26. Juli vor den Konvent mit der vagen Drohung, er habe eine neue Liste von „Verrätern“ im Parlament, weigerte sich aber, Namen zu nennen. Aus blanker Todesangst verbündeten sich bedrohte Abgeordnete quer durch alle Lager: Am **9. Thermidor II (27. Juli 1794)** ließen sie Robespierre nicht mehr zu Wort kommen und verhafteten ihn. Tags darauf starb er selbst unter der Guillotine. Die anschließende **Thermidor-Reaktion** beendete die Terreur, schloss den Jakobinerklub und schuf 1795 das bürgerlich-gemäßigte **Direktorium** (1795–1799) — ein politisch instabiles System, das zwischen Royalisten, Rest-Jakobinern und Wirtschaftskrisen zunehmend auf das Militär angewiesen war.',
              analogy: 'Wie ein Feuer, das erst die Feinde draußen vertreibt und dann den eigenen Dachstuhl erfasst, verzehrte der Terror am Ende seine eigenen Schöpfer — Georg Büchner nannte das später: „Die Revolution frisst ihre eigenen Kinder.“',
              takeaway: 'Nach dem militärischen Sieg bei Fleurus stürzten bedrohte Abgeordnete Robespierre am 9. Thermidor 1794; es folgte das instabile Direktorium (1795–1799).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum stürzte eine breite Koalition im Nationalkonvent Robespierre am 9. Thermidor (27. Juli 1794)?',
                options: [
                  'Nach dem Sieg bei Fleurus war die äußere Notlage vorbei, doch Robespierre drohte mit weiteren Säuberungen gegen Abgeordnete, sodass diese um ihr eigenes Leben fürchteten.',
                  'Weil Ludwig XVI. aus dem Gefängnis entkommen war und die Macht übernahm.',
                  'Weil Robespierre die Monarchie sofort wieder einführen wollte.',
                ],
                correct: 0,
                why: 'Die Angst, selbst auf Robespierres ungenannter Verräterliste zu stehen, einte selbst verfeindete Abgeordnete zum Sturz des Wohlfahrtsausschusses.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die innere Eskalationslogik der Schreckensherrschaft 1793–1794.',
              diagram: {
                type: 'cycle',
                title: 'Die Spirale der Terreur (1793–1794)',
                steps: [
                  '1. Krieg, Vendée & Inflation (Notstand)',
                  '2. Wohlfahrtsausschuss erhält Diktaturmacht',
                  '3. Verdächtigen- & Prairial-Gesetz (Terror)',
                  '4. Hinrichtung eigener Weggefährten (Danton)',
                  '5. Todesangst im Konvent → 9. Thermidor',
                ],
                highlight: '5. Todesangst im Konvent → 9. Thermidor',
              },
            },
            {
              caption: 'Die wichtigsten Machtinstrumente der Jakobinerdiktatur 1793/94.',
              diagram: {
                type: 'table',
                title: 'Instrumente der Schreckensherrschaft (1793/94)',
                headers: ['Instrument', 'Funktion', 'Wirkung'],
                rows: [
                  ['Wohlfahrtsausschuss', '12-köpfige Notstandsregierung', 'Entmachtet faktisch Parlament & Gewaltenteilung'],
                  ['Levée en masse', 'Allgemeine Massenaushebung', 'Armee von ~800.000 Mann → Sieg bei Fleurus'],
                  ['Großes Maximum', 'Höchstpreise für Brot & Güter', 'Sichert Versorgung, dämpft Unruhen der Sansculotten'],
                  ['Verdächtigen- / Prairial-Gesetz', 'Verhaftung auf bloßen Verdacht; keine Verteidiger', 'Massenhinrichtungen unter der Guillotine'],
                  ['Revolutionskalender & Kult', 'Neuer Kalender (Jahr I), Entchristianisierung', 'Bruch mit Kirche & Tradition'],
                ],
              },
            },
          ],
          example: {
            problem: 'Warum verknüpfen Historiker das Jahr 1793/94 oft mit der Frage nach dem Verhältnis von „Zweck und Mittel“ in der Politik?',
            steps: [
              'Das erklärte Ziel der Jakobiner war die Rettung der Republik, sozialer Ausgleich und eine „tugendhafte“ Gesellschaft ohne Privilegien.',
              'Als Mittel setzten sie jedoch genau jene **Grundrechte von 1789** außer Kraft (Meinungsfreiheit, faires Verfahren, Gewaltenteilung), die die Revolution überhaupt erst begründet hatten.',
              'Sobald jeder Zweifel als „Verrat“ gilt, zerstört das Mittel (Terror) das Ziel (Freiheit) — bis die Diktatur sich selbst verschlingt.',
            ],
            answer: 'Die Terreur ist die historische Warnung, dass ein politisches System, das Rechtsstaatlichkeit im Namen einer „höheren Tugend“ abschafft, zwangsläufig in Willkür abgleitet.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Aufstieg, Terror und Sturz der Jakobiner (1792–1799)',
              mode: 'view',
              events: [
                { year: 1792, title: 'Erste Republik (September)', summary: 'Abschaffung der Monarchie durch den Nationalkonvent.' },
                { year: 1793, title: 'Wohlfahrtsausschuss, Levée en masse & Terreur', summary: 'Verfassung ausgesetzt; Beginn der Schreckensherrschaft.' },
                { year: 1794, title: 'Prairial-Gesetz, Fleurus & 9. Thermidor', summary: 'Höhepunkt des Großen Terrors und Sturz Robespierres.' },
                { year: 1795, title: 'Beginn des Direktoriums', summary: 'Bürgerliche Fünf-Männer-Regierung mit Zensuswahlrecht.' },
                { year: 1799, title: 'Staatsstreich Napoleons', summary: 'Ende des instabilen Direktoriums.' },
              ],
              ask: 'Verfolge die dramatische Kurve von 1792 bis zum Ende des Direktoriums 1799.',
            },
          ],
          tasks: [
            {
              type: 'scenario',
              afterBite: 2,
              prompt: 'Historisches Dilemma (Paris, Frühjahr–Sommer 1794): Du bist ein gewählter Abgeordneter der Ebene (Mitte) im Nationalkonvent. Beurteile vier historische Schlüsselmomente der Terreur!',
              start: 'n1',
              meters: [
                { id: 'rechtsstaat', label: 'Rechtsstaatlichkeit', init: 45, min: 0, max: 100, unit: '%' },
                { id: 'stabilitaet', label: 'Stabilität der Republik', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'n1',
                  text: 'März 1794: Georges Danton — einst selbst Mitbegründer des Revolutionstribunals — fordert öffentlich ein Ende der maßlosen Hinrichtungen. Der Wohlfahrtsausschuss will ihn als „Nachsichtigen“ verhaften und ohne faire Anhörung anklagen lassen. Wie positionierst du dich?',
                  choices: [
                    {
                      text: 'Du forderst, dass Danton das volle Recht auf öffentliche Anhörung vor dem Konvent erhält.',
                      next: 'n2',
                      score: 2,
                      feedback: 'Mutige rechtsstaatliche Haltung! Historisch lehnte der eingeschüchterte Konvent dies ab — Dantons Hinrichtung (April 1794) zeigte, dass selbst Revolutionshelden nicht mehr sicher waren.',
                      effects: { rechtsstaat: 15, stabilitaet: 5 },
                    },
                    {
                      text: 'Du stimmst der sofortigen Ausschaltung Dantons ohne Anhörung zu, um „Einheit“ zu demonstrieren.',
                      next: 'n2',
                      score: 0,
                      feedback: 'Durch die Preisgabe der parlamentarischen Immunität liefert sich der Konvent dem Wohlfahrtsausschuss schutzlos aus.',
                      effects: { rechtsstaat: -20, stabilitaet: -10 },
                    },
                  ],
                },
                {
                  id: 'n2',
                  text: '10. Juni 1794 (22. Prairial): Robespierre legt das Prairial-Gesetz vor — vor dem Revolutionstribunal soll es künftig weder Verteidiger noch Zeugen geben, nur noch Freispruch oder Tod. Wie bewertest du dieses Gesetz?',
                  choices: [
                    {
                      text: 'Du warnst, dass ein Gericht ohne Verteidigung die Menschenrechte von 1789 endgültig vernichtet.',
                      next: 'n3',
                      score: 2,
                      feedback: 'Genau richtig analysiert: Nach dem Prairial-Gesetz explodierten die Hinrichtungszahlen im „Großen Terror“ — über 1.300 Menschen starben allein in sechs Wochen in Paris.',
                      effects: { rechtsstaat: 20, stabilitaet: 5 },
                    },
                    {
                      text: 'Du befürwortest schnelle Prozesse ohne Verteidiger als „effiziente Tugend-Justiz“.',
                      next: 'n3',
                      score: 0,
                      feedback: 'Ohne Verteidigung und Beweisprüfung wird Justiz zu reiner Willkür — die Gesellschaft erstarrt in Angst.',
                      effects: { rechtsstaat: -25, stabilitaet: -15 },
                    },
                  ],
                },
                {
                  id: 'n3',
                  text: 'Ende Juni 1794: Eilboten melden den großen Sieg der Revolutionsarmee bei Fleurus! Die feindlichen Truppen weichen über den Rhein zurück. Was folgt daraus für den Ausnahmezustand?',
                  choices: [
                    {
                      text: 'Die äußere Existenzbedrohung ist gebannt — der Notstand und die Terreur müssen jetzt beendet werden.',
                      next: 'n4',
                      score: 2,
                      feedback: 'Historischer Kernpunkt! Genau weil die äußere Gefahr nach Fleurus wegfiel, verlor die Terreur ihre letzte Legitimation.',
                      effects: { rechtsstaat: 15, stabilitaet: 15 },
                    },
                    {
                      text: 'Der Terror muss jetzt erst recht verschärft werden, um auch den letzten Zweifler zu beseitigen.',
                      next: 'n4',
                      score: 0,
                      feedback: 'Terror ohne äußere Krise wird zum reinen Selbstzweck und treibt selbst loyale Republikaner in den Widerstand.',
                      effects: { rechtsstaat: -15, stabilitaet: -20 },
                    },
                  ],
                },
                {
                  id: 'n4',
                  text: '9. Thermidor (27. Juli 1794): Robespierre hat neue „Verräter“ im Konvent angekündigt, ohne Namen zu nennen. Im Saal bricht ein Sturm los — eine Koalition aus Abgeordneten fordert seine sofortige Verhaftung. Deine finale Entscheidung:',
                  choices: [
                    {
                      text: 'Du stimmst für den Sturz Robespierres und die Rückkehr zu rechtsstaatlichen Verfahren im Parlament.',
                      score: 2,
                      feedback: 'Am 9. Thermidor endete die Schreckensherrschaft. Zwar folgten unruhige Jahre unter dem Direktorium, doch der Staatsterror der Guillotine war gebrochen.',
                      effects: { rechtsstaat: 25, stabilitaet: 15 },
                    },
                    {
                      text: 'Du bleibst passiv und überlässt Robespierre die alleinige Entscheidung über die neue Todesliste.',
                      score: 0,
                      feedback: 'Passivität verlängert die Willkürherrschaft — historisch einte genau die Erkenntnis der eigenen Bedrohung den Konvent am 9. Thermidor.',
                      effects: { rechtsstaat: -20, stabilitaet: -20 },
                    },
                  ],
                },
              ],
              hints: ['Prüfe in jedem Schritt: Schützt deine Entscheidung die Prinzipien von 1789 oder füttert sie die Eskalationsspirale?'],
              explain: 'Die vier Stationen — Danton, Prairial-Gesetz, Fleurus und 9. Thermidor — zeigen, wie sich die Terreur erst radikalisierte und dann selbst zerstörte.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              sourceTitle: 'Maximilien de Robespierre: Rede über die Prinzipien der politischen Moral (5. Februar 1794, gekürzt)',
              prompt: 'Quellentext-Analyse: Wie rechtfertigt Robespierre die Schreckensherrschaft? Markiere Stellen für **Tugend-Ideal**, **Rechtfertigung des Terrors** und **Ausgrenzung von Feinden**!',
              markup:
                'Welches ist die Triebkraft der demokratischen Regierung im Frieden? [[Die Tugend und die Liebe zum Vaterland|tugend|Beruft sich auf moralische Reinheit im Sinne Rousseaus]]. Doch in einer Revolution muss die Triebkraft der Volksregierung zugleich [[Tugend und Terror|terror|Verknüpft Moral direkt mit staatlicher Gewalt]] sein: die Tugend, ohne welche der Terror unheilvoll ist; [[der Terror, ohne welchen die Tugend machtlos ist|terror|Macht Gewalt zum unverzichtbaren Herrschaftsmittel]]. Der Terror ist nichts anderes als schnelle, strenge, unbeugsame Gerechtigkeit. [[Bändigt durch den Terror die Feinde der Freiheit|feindbild|Erklärt politische Gegner pauschal zu „Feinden der Freiheit“]], und ihr habt als Gründer der Republik recht! [[Den inneren Feinden der Republik schuldet die Regierung nur den Tod|feindbild|Schließt Kompromiss und Rechtsstaatlichkeit radikal aus]].',
              tags: [
                { id: 'tugend', label: 'Tugend-Ideal', color: '#059669' },
                { id: 'terror', label: 'Rechtfertigung von Terror', color: '#e11d48' },
                { id: 'feindbild', label: 'Feindbild / Ausgrenzung', color: '#7c3aed' },
              ],
              hints: [
                'Wo beruft sich Robespierre auf „Tugend“? Wo erklärt er Terror für notwendig? Wo spricht er Kritikern jedes Lebensrecht ab?',
              ],
              explain: 'Robespierre deutete staatlichen Terror in „strenge Gerechtigkeit“ um und erklärte Kritiker zu absoluten „Feinden der Freiheit“ — das klassische Muster ideologischer Diktaturen.',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jedes Instrument der Jakobinerherrschaft (1793/94) dem passenden Bereich zu.',
              groups: ['Militär & Kriegswirtschaft', 'Politische Verfolgung (Terreur)', 'Kultur & Ideologie'],
              items: [
                { text: 'Levée en masse (allgemeine Massenaushebung ~800.000 Soldaten)', group: 0 },
                { text: 'Großes Maximum (staatliche Höchstpreise für Brot & Waren)', group: 0 },
                { text: 'Gesetz über die Verdächtigen (September 1793)', group: 1 },
                { text: 'Prairial-Gesetz (Juni 1794: Prozesse ohne Verteidiger)', group: 1 },
                { text: 'Neuer Revolutionskalender mit „Jahr I“ und neuen Monatsnamen', group: 2 },
                { text: 'Entchristianisierung & „Kult des Höchsten Wesens“', group: 2 },
              ],
              hints: ['Trennt sauber zwischen Kriegsführung/Versorgung, Justizterror und kultureller Neugestaltung.'],
              explain: 'Die Jakobiner versuchten gleichzeitig, Krieg und Versorgung zu meistern, Gegner zu vernichten und die Gesellschaft kulturell komplett neu zu erfinden.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zur Schreckensherrschaft und ihrem Ende.',
              text: 'Ab 1793 lag die faktische Diktaturmacht beim zwölfköpfigen {{1}} um Maximilien de Robespierre. Durch die allgemeine Massenaushebung, die {{2}}, rettete Frankreich seine Grenzen. Am {{3}} (27. Juli 1794) wurde Robespierre gestürzt; ab 1795 regierte das bürgerliche {{4}}.',
              gaps: [['Wohlfahrtsausschuss'], ['Levée en masse', 'Levee en masse'], ['9. Thermidor'], ['Direktorium']],
              distractors: ['Ballhausschwur', 'Konsulat'],
              hints: ['12-köpfiges Gremium; französischer Begriff für Massenaushebung; Datum im Revolutionskalender; Fünf-Männer-Regierung 1795–1799.'],
              explain: 'Wohlfahrtsausschuss, Levée en masse, 9. Thermidor und Direktorium markieren Aufstieg und Ende der Terreur.',
            },
            {
              type: 'spotError',
              prompt: 'In dieser Einschätzung der Terreur steckt ein weit verbreiteter historischer Irrtum. Finde ihn!',
              steps: [
                'Im Sommer 1793 sah sich die junge Republik gleichzeitig ausländischen Armeen, dem Vendée-Aufstand und schwerer Inflation gegenüber.',
                'Unter der Guillotine starben während der Terreur fast ausschließlich Adlige und Bischöfe, während der Dritte Stand völlig verschont blieb.',
                'Nach dem militärischen Sieg bei Fleurus (Juni 1794) verlor der Notstand seine Begründung, und Robespierre wurde am 9. Thermidor gestürzt.',
              ],
              errorIndex: 1,
              fixes: [
                'Über **70 % der offiziell Hingerichteten** während der Terreur stammten aus dem **Dritten Stand** (Bauern, Handwerker, Bürger) — Adel und Klerus machten zusammen nur rund 15 % aus!',
                'Den Aufstand in der Vendée gab es erst nach 1815.',
                'Robespierre dankte 1794 freiwillig ab und wurde König.',
              ],
              correctFix: 0,
              hints: ['Aus welcher sozialen Schicht stammte die große Mehrheit der Opfer der Guillotine?'],
              explain: 'Die Terreur traf keineswegs nur die alte Elite: Über 70 % der Opfer gehörten zum Dritten Stand.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sfrev-st3-test', now, {
      kind: 'general',
      topic: 'Stufentest 3: Verfassungsmonarchie, Erste Republik & Terreur',
      intro: 'Teste dein Verständnis der Radikalisierung von 1791 bis zum Sturz Robespierres und dem Direktorium.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Welches Ereignis im **Juni 1791** zerstörte das Vertrauen in Ludwig XVI. als konstitutionellen Monarchen irreparabel?',
          answer: {
            type: 'choice',
            value: 'Die gescheiterte Flucht der Königsfamilie nach Varennes',
            options: [
              'Die gescheiterte Flucht der Königsfamilie nach Varennes',
              'Die Völkerschlacht bei Leipzig',
              'Der Staatsstreich des 18. Brumaire',
              'Die Unterzeichnung des Code Civil',
            ],
          },
          hints: ['Die Königsfamilie versuchte verkleidet an die österreichische Grenze zu entkommen.'],
          steps: ['In Varennes wurde der fliehende König erkannt und zurück nach Paris gebracht — ein schwerer Schlag gegen die Konstitutionelle Monarchie.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne die Merkmale den drei zentralen Gruppen der Jahre 1792–1794 zu.',
          groups: ['Girondisten', 'Jakobiner (Bergpartei)', 'Sansculotten'],
          items: [
            { text: 'Gemäßigte Republikaner, föderalistisch, rechts im Nationalkonvent', group: 0 },
            { text: 'Gegen Pariser Straßengewalt, im Juni 1793 gestürzt', group: 0 },
            { text: 'Radikale Abgeordnete (Robespierre, Danton), links im Konvent', group: 1 },
            { text: 'Träger des Wohlfahrtsausschusses und der Kriegswirtschaft', group: 1 },
            { text: 'Pariser Handwerker & Kleinhändler in langen Hosen', group: 2 },
            { text: 'Sturm auf die Tuilerien (10. Aug. 1792) & Forderung nach Brot-Höchstpreisen', group: 2 },
          ],
          hints: ['Verbinde jeweils soziale Herkunft, Sitzordnung und Hauptziele.'],
        },
        {
          type: 'order',
          prompt: 'Ordne diese fünf Wendepunkte von 1791 bis 1795 in die exakte zeitliche Abfolge.',
          items: [
            'Gescheiterte Flucht nach Varennes & erste Verfassung (1791)',
            'Kriegserklärung an Österreich (April 1792) & Ausrufung der Ersten Republik (September 1792)',
            'Hinrichtung Ludwigs XVI. (21. Januar 1793)',
            'Höhepunkt der Schreckensherrschaft (Terreur) unter dem Wohlfahrtsausschuss (1793/94)',
            'Sturz Robespierres am 9. Thermidor (Juli 1794) & Beginn des Direktoriums (1795)',
          ],
          hints: ['1791 → 1792 → Jan. 1793 → 1793/94 → Juli 1794/1795.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei Schlüsselbegriffe aus Stufe 3.',
          text: 'Nach dem {{1}} (Juli 1792) eskalierte die Angst vor Hochverrat und führte zum Sturm auf die Tuilerien. Während der Terreur mobilisierte die {{2}} rund 800.000 Soldaten für den Krieg. Am {{3}} (27. Juli 1794) stürzte der Nationalkonvent Robespierre.',
          gaps: [['Braunschweiger Manifest'], ['Levée en masse', 'Levee en masse'], ['9. Thermidor']],
          distractors: ['Wiener Kongress', 'Taille'],
          hints: ['Drohschrift von 1792; Massenaushebung; Datum im Revolutionskalender.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den historischen Fehler in dieser Bilanz der Jahre 1792–1794!',
          steps: [
            'Am 21. September 1792 schaffte der Nationalkonvent die Monarchie ab und gründete die Erste Französische Republik.',
            'Robespierre rechtfertigte die Terreur im Februar 1794 mit der Formel, Tugend sei ohne Terror machtlos.',
            'Die demokratische Jakobiner-Verfassung vom Juni 1793 garantierte während der gesamten Terreur volle Pressefreiheit und faire Geschworenengerichte mit Verteidigern.',
          ],
          errorIndex: 2,
          fixes: [
            'Die Verfassung von 1793 wurde sofort „bis zum Frieden“ **ausgesetzt** — statt fairer Prozesse strich das Prairial-Gesetz 1794 sogar Verteidiger und Zeugen!',
            'Die Erste Republik wurde erst 1815 ausgerufen.',
            'Robespierre war ein strikter Gegner jeder Gewalt.',
          ],
          correctFix: 0,
          hints: ['Trat die Verfassung vom Juni 1793 überhaupt jemals in Kraft?'],
        },
      ],
    }),
    project: {
      title: 'Historisches Urteil: Warum schlug 1789 in die Terreur von 1793/94 um?',
      brief: 'Verfasse ein differenziertes historisches Urteil (ca. 14–18 Sätze) zur wohl schwierigsten Streitfrage der Revolutionsforschung: War die Schreckensherrschaft (Terreur) eher eine **erzwungene Reaktion auf Krieg und Notstand** (Umstände-These) — oder war sie schon in der **radikalen Tugend-Ideologie** angelegt (Ideologie-These)?',
      steps: [
        'Argumente der „Umstände-These“: Benenne den Ersten Koalitionskrieg, die Flucht nach Varennes, das Braunschweiger Manifest, den Vendée-Bürgerkrieg und Inflation/Hunger.',
        'Argumente der „Ideologie-These“: Zeige an Robespierres Formel („Tugend und Terror“), dem Gesetz über die Verdächtigen, dem Prairial-Gesetz und der Hinrichtung Dantons, wo Gewalt über bloße Notwehr hinausging.',
        'Schlüsselbeweis Juni/Juli 1794: Erkläre, was der Anstieg der Hinrichtungen *nach* dem Sieg bei Fleurus über die beiden Thesen verrät.',
        'Eigenes abgewogenes Fazit: Verbinde beide Perspektiven zu einem begründeten Gesamturteil.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Fundierte Darstellung der äußeren und inneren Notlage (Krieg, Vendée, Wirtschaft, Vertrauensbruch)', points: 3 },
        { criterion: 'Präzise Analyse der ideologischen Radikalisierung (Robespierres Tugend/Terror, Prairial-Gesetz, Danton)', points: 3 },
        { criterion: 'Einordnung des Wendepunkts Fleurus / 9. Thermidor als Prüfstein beider Thesen', points: 2 },
        { criterion: 'Überzeugendes, differenziertes historisches Gesamturteil', points: 2 },
      ],
      solution:
        'Der Umschlag von den Menschenrechten 1789 in die Terreur 1793/94 lässt sich nicht eindimensional erklären. Für die „Umstände-These“ spricht, dass die Republik 1793 tatsächlich ums nackte Überleben kämpfte: Nach der Flucht nach Varennes (1791), dem Kriegsausbruch (April 1792), dem Braunschweiger Manifest und der Hinrichtung Ludwigs XVI. marschierten Koalitionsarmeen von allen Seiten ein, während im Inneren der blutige Bürgerkrieg in der Vendée und schwere Inflation das Land zerrissen. Maßnahmen wie die Levée en masse und das Große Maximum waren harte Kriegsinstrumente zur Rettung der Republik. Doch diese Notlage erklärt nicht alles — hier greift die „Ideologie-These“: Robespierre und der Wohlfahrtsausschuss sahen im Terror nicht nur ein zeitlich begrenztes Übel, sondern ein moralisches Werkzeug zur Erziehung „tugendhafter“ Bürger und erklärten selbst gemäßigte Republikaner wie Danton zu todeswürdigen Feinden. Spätestens nach dem Prairial-Gesetz (ohne Verteidiger) und dem militärischen Sieg bei Fleurus (Juni 1794) zeigte sich die Eigendynamik der Ideologie: Obwohl die äußere Invasionsgefahr gebannt war, eskalierte der Große Terror weiter, bis der Konvent am 9. Thermidor die Notbremse zog. Mein Fazit: Krieg und Krise öffneten 1793 die Tür zur Diktatur — doch erst der absolute Wahrheits- und Tugendanspruch ohne rechtsstaatliche Schranken verwandelte Notwehr in Terror.',
    },
  };

  const s4: Stage = {
    id: 'sfrev-st4',
    name: 'Stufe 4: Napoleon, Code Civil & Europas Neuordnung (1799–1815)',
    goal: 'Napoleons Doppelrolle zwischen Reformer (Code Civil) und Autokrat beurteilen, seine Feldzüge samt Kontinentalsperre, Ende des Alten Reiches und Russlandfeldzug 1812 auf der Europakarte verorten sowie Leipzig, Waterloo und den Wiener Kongress bis 1848 einordnen.',
    sheet: `# Napoleon & Europas Neuordnung (1799–1815) – Spickzettel (Stufe 4)

- **Aufstieg Napoleons:**
  - **9. November 1799 (18. Brumaire VIII):** Staatsstreich gegen das schwache Direktorium → **Erster Konsul** (abgesichert durch gelenkte **Plebiszite**).
  - **1801:** Konkordat mit Papst Pius VII. (Ausgleich mit der katholischen Kirche).
  - **2. Dezember 1804:** Selbstkrönung zum **Kaiser der Franzosen** in Notre-Dame.
- **Der Code Civil (1804) & Napoleons Ambivalenz:**
  - **Bewahrtes Erbe von 1789:** Rechtsgleichheit (für Männer), Ende aller Feudalprivilegien, Eigentums- & Gewerbefreiheit, Zivilehe, Leistung/Méritokratie, staatliche Gymnasien (*Lycées*).
  - **Zerstörte Freiheit / Rückschritte:** Strenge **Pressezensur**, Geheimpolizei (Fouché), entmachtete Parlamente, Unterordnung der **Frau** unter die Vormundschaft des Ehemanns, Wiedereinführung der **Sklaverei (1802)** in den Kolonien.
- **Napoleonische Kriege & Landkarte Europas (1803–1812):**
  - **1803:** Reichsdeputationshauptschluss (Säkularisation & Mediatisierung im Alten Reich).
  - **1805:** **Trafalgar** (Vernichtung der französisch-spanischen Flotte durch Admiral Nelson → England bleibt unbesiegbare Seemacht) & **Austerlitz** (Dreikaiserschlacht → Napoleon dominiert Kontinent).
  - **1806:** Gründung des **Rheinbundes** → **6. August 1806:** Ende des **Heiligen Römischen Reiches**; Sieg über Preußen (**Jena/Auerstedt**); Verhängung der **Kontinentalsperre** (Handelsboykott gegen Großbritannien).
  - **Ab 1808:** Blutiger **Spanischer Guerillakrieg**.
  - **1812:** **Russlandfeldzug** mit ~600.000 Mann (*Grande Armée*) → Taktik der **verbrannten Erde**, Brand Moskaus, Winterrückzug & Beresina → Katastrophe.
- **Sturz & Wiener Kongress (1813–1815 → 1848):**
  - **Okt. 1813:** **Völkerschlacht bei Leipzig** → 1814 Verbannung nach **Elba**.
  - **18. Juni 1815:** Endgültige Niederlage bei **Waterloo** (Wellington & Blücher) nach den „Hundert Tagen“ → Verbannung nach **St. Helena**.
  - **Wiener Kongress (1814/15, Fürst von Metternich):** Pentarchie (AT, Preußen, RU, GB, FR); Prinzipien **Restauration**, **Legitimität** und **Solidarität/Gleichgewicht**; Gründung des **Deutschen Bundes** (39 Einzelstaaten).
  - **Nachwirkung bis 1848:** Gegen Restauration und Karlsbader Beschlüsse (1819) wachsen **Liberalismus** & **Nationalismus** → Hambacher Fest (1832) & **Revolution 1848/49**.`,
    lessons: [
      {
        id: 'sfrev-l10',
        title: 'Vom General zum Kaiser: Staatsstreich 1799 & der Code Civil',
        goal: 'Napoleons Weg zur Alleinherrschaft nachzeichnen und präzise abwägen, welche Errungenschaften von 1789 er im Code Civil sicherte — und welche Freiheiten er zerstörte.',
        set: makeSet('sfrev-l10-set', now, {
          kind: 'general',
          topic: 'Staatsstreich 1799, Kaiserkrönung & der Code Civil (1804)',
          intro: 'Nach zehn Jahren Revolution, Terror und Chaos sehnten sich viele Franzosen nach Ordnung und Rechtssicherheit. Der junge General **Napoleon Bonaparte** versprach genau das — und fragte die Historiker bis heute vor ein Rätsel: Vollender oder Totengräber der Revolution?',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Bilanz des Code Civil (1804)',
            role: 'Rechtshistoriker',
            setting: 'Paris im Jahr der Kaiserkrönung (1804)',
            goal: 'Prüfe Napoleons Herrschaft und Gesetzbuch: Was rettete er von 1789, und was opferte er seiner Alleinherrschaft?',
          },
          glossary: [
            { term: '18. Brumaire VIII (9. Nov. 1799)', def: 'Militärischer Staatsstreich Napoleons gegen das Direktorium; Beginn des Konsulats und faktisches Ende der demokratischen Republik.' },
            { term: 'Plebiszit', def: 'Volksabstimmung, mit der Napoleon seine Machtschritte (Konsul, Konsul auf Lebenszeit, Kaiser) nachträglich ohne echte Gegenkandidaten absegnen ließ.' },
            { term: 'Code Civil (1804)', def: 'Napoleons bürgerliches Gesetzbuch: Rechtsgleichheit, Eigentumsfreiheit, Zivilehe, Abschaffung von Feudalrechten — prägte Rechtssysteme in ganz Europa.' },
            { term: 'Méritokratie', def: 'Leistungsprinzip statt Geburtsprivilegien („Freie Bahn dem Talent“) — von Napoleon in Verwaltung und Armee gefördert.' },
          ],
          bites: [
            {
              title: '18. Brumaire 1799 bis 1804: Vom Retter der Ordnung zum Kaiser',
              text: 'Das **Direktorium (1795–1799)** versank in Korruption, Geldentwertung und Putschversuchen von links und rechts. Im November 1799 nutzte der durch den Italien- und Ägyptenfeldzug populäre General **Napoleon Bonaparte** die Gunst der Stunde: Mit dem Staatsstreich vom **18. Brumaire VIII (9. November 1799)** entmachtete er das Direktorium und erklärte die Revolution für „beendet“. Als **Erster Konsul** bündelte er binnen kurzem alle Staatsgewalt in seiner Hand, schloss **1801 das Konkordat** mit Papst Pius VII. (Frieden mit der katholischen Kirche bei Anerkennung des revolutionären Kirchengutverkaufs) und ließ sich **1802 zum Konsul auf Lebenszeit** sowie **1804** zum erblichen **Kaiser der Franzosen** erheben — jedes Mal durch gelenkte **Plebiszite** (Volksabstimmungen) abgesegnet. Bei der pompösen Krönung in Notre-Dame am **2. Dezember 1804** setzte sich Napoleon die Krone selbst aufs Haupt: Er wollte sie nicht dem Papst verdanken.',
              analogy: 'Napoleon erfand eine neue Herrschaftsform: die **plebiszitäre Militärdiktatur** — kein altes Gottesgnadentum mehr, aber auch keine echte Demokratie, sondern Alleinherrschaft im Namen der Nation.',
              takeaway: 'Napoleon stürzte 1799 das schwache Direktorium, sicherte seine Alleinherrschaft über Plebiszite ab und krönte sich 1804 selbst zum Kaiser.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum setzte sich Napoleon am 2. Dezember 1804 in Notre-Dame die Kaiserkrone selbst auf den Kopf, obwohl der Papst anwesend war?',
                options: [
                  'Um zu demonstrieren, dass seine Macht nicht von der Kirche verliehen war, sondern auf eigener Stärke und dem Willen der Nation beruhte.',
                  'Weil der Papst während der Zeremonie krank geworden war.',
                  'Weil er damit das Heilige Römische Reich neu gründen wollte.',
                ],
                correct: 0,
                why: 'Die Selbstkrönung war ein bewusstes Machtsignal: Der neue Kaiser stand über Kirche und alter Dynastie.',
              },
            },
            {
              title: 'Der Code Civil (1804): Das langlebigste Erbe Napoleons',
              text: '„Mein wahrer Ruhm besteht nicht darin, vierzig Schlachten gewonnen zu haben — was ewig leben wird, ist mein **Code Civil**!“ Mit diesem Satz lag Napoleon historisch erstaunlich richtig. Das bürgerliche Gesetzbuch von **1804** machte mit dem Flickenteppich alter Feudalrechte endgültig Schluss und schrieb zentrale **soziale und rechtliche Errungenschaften von 1789** dauerhaft fest: **Gleichheit aller Bürger vor dem Gesetz**, **Abschaffung aller Adels- und Feudalprivilegien**, **Schutz des Privateigentums**, **Vertrags- und Gewerbefreiheit**, **Zivilehe** und strikte Trennung von Staat und Kirche. Doch der Code Civil hatte eine dunkle Kehrseite: **Frauen** verloren fast alle 1789–1792 errungenen Freiheiten und wurden rechtlich wieder der strengen Vormundschaft des Ehemanns unterstellt — und bereits **1802** hatte Napoleon die **Sklaverei** in den französischen Kolonien wieder eingeführt!',
              contrast: {
                myth: 'Der Code Civil verwirklichte alle Menschenrechte von 1789 vollständig für alle Menschen.',
                reality: 'Er sicherte bürgerliche Rechtsgleichheit und Eigentumsfreiheit für **Männer** — schränkte aber die Rechte von **Frauen** drastisch ein und lief parallel zur Wiedereinführung der Sklaverei in den Kolonien (1802).',
                why: 'Genau diese Mischung aus Modernität und Patriarchat prägte das bürgerliche 19. Jahrhundert in weiten Teilen Europas (u. a. im deutschen Rheinland!).',
              },
              takeaway: 'Der Code Civil (1804) verankerte Rechtsgleichheit, Eigentumsschutz und Ende des Feudalismus dauerhaft — war aber ein schwerer Rückschritt für Frauenrechte.',
              check: {
                type: 'tf',
                statement: 'Der Code Civil von 1804 stellte Ehefrauen rechtlich völlig gleichberechtigt neben ihre Ehemänner.',
                answer: false,
                why: 'Im Gegenteil: Der Code Civil unterstellte die Ehefrau wieder streng der Gehorsamspflicht und Vormundschaft des Ehemanns.',
              },
            },
            {
              title: 'Vollender oder Totengräber der Revolution?',
              text: 'Wie lässt sich Napoleons Herrschaft im Rückblick bilanzieren? Wer nur die **gesellschaftliche und rechtliche Modernisierung** betrachtet, sieht einen **Vollender**: Er beendete Adelsherrschaft und Feudalismus, öffnete Verwaltung, Militär und die neuen staatlichen Gymnasien (**Lycées**) nach dem **Leistungsprinzip (*Méritokratie*)**, schuf die **Banque de France** und brachte Rechtssicherheit. Wer jedoch auf **politische Freiheit und Gewaltenteilung** blickt, sieht den **Totengräber**: Napoleon unterwarf Zeitungen und Theater schärfster **Zensur**, baute unter Polizeiminister **Joseph Fouché** ein dichtes Überwachungsnetz auf, entmachtete die Parlamente, verbot Gewerkschaften und schuf sogar einen neuen Verdienst- und Hofadel. Kurz: Napoleon rettete die **bürgerliche Gleichheit**, zerstörte aber die **politische Freiheit**.',
              analogy: 'Napoleon handelte wie ein strenger Architekt, der das Fundament der Revolution (Rechtsgleichheit, Eigentum) mit Stahlbeton für Jahrhunderte befestigte — aber gleichzeitig alle demokratischen Fenster zumauerte.',
              takeaway: 'Napoleon war beides zugleich: Bewahrer der bürgerlichen Rechtsgleichheit (Code Civil) und Zerstörer politischer Freiheit (Zensur, Polizeistaat, Kaisertum).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Formel trifft Napoleons ambivalentes Verhältnis zur Französischen Revolution am präzisesten?',
                options: [
                  'Er sicherte bürgerliche Rechtsgleichheit und Eigentumsfreiheit, beseitigte aber politische Freiheit, Pressefreiheit und Gewaltenteilung.',
                  'Er stellte das gesamte Feudalsystem und die Steuerfreiheit des alten Adels vollständig wieder her.',
                  'Er führte das allgemeine Wahlrecht für Frauen und Männer sowie volle Pressefreiheit ein.',
                ],
                correct: 0,
                why: 'Genau diese Doppelgesichtigkeit (soziale/rechtliche Moderne + politische Autokratie) ist der Schlüssel zum Verständnis Napoleons.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die große historische Streitfrage: Was Napoleon von 1789 bewahrte — und was er zerstörte.',
              diagram: {
                type: 'compare',
                title: 'Napoleon: Vollender vs. Totengräber von 1789',
                columns: [
                  {
                    title: 'Bewahrt & modernisiert (Erbe von 1789)',
                    items: ['Code Civil: Rechtsgleichheit (für Männer)', 'Dauerhafte Abschaffung des Feudalismus', 'Schutz von Eigentum & Gewerbefreiheit', 'Leistungsprinzip (Méritokratie) & Lycées', 'Zivilehe & Konkordat (Religionsfrieden)'],
                  },
                  {
                    title: 'Zerstört & zurückgedreht (Autokratie)',
                    items: ['Strenge Pressezensur & Geheimpolizei (Fouché)', 'Entmachtung von Parlament & Gewaltenteilung', 'Erbliche Kaiserwürde (1804) & neuer Adel', 'Rechtlicher Rückschritt für Frauen im Code Civil', 'Wiedereinführung der Sklaverei (1802)'],
                  },
                ],
              },
            },
            {
              caption: 'Napoleons schneller Aufstieg vom Revolutionsgeneral zum Kaiser (1796–1804).',
              diagram: {
                type: 'flow',
                title: 'Napoleons Weg zur Alleinherrschaft',
                steps: [
                  '1796–98: Siege in Italien & Ägypten (Volksheld)',
                  '9. Nov. 1799: Staatsstreich (18. Brumaire) → Erster Konsul',
                  '1801/02: Konkordat & Konsul auf Lebenszeit (Plebiszit)',
                  'März 1804: Verkündung des Code Civil',
                  '2. Dez. 1804: Selbstkrönung zum Kaiser der Franzosen',
                ],
                highlight: 'März 1804: Verkündung des Code Civil',
              },
            },
          ],
          example: {
            problem: 'Warum begrüßten 1800 selbst viele überzeugte Anhänger von 1789 Napoleons Machtübernahme — und warum wandten sich manche von ihnen ab 1804 (wie Ludwig van Beethoven bei seiner „Eroica“-Sinfonie) enttäuscht ab?',
            steps: [
              '1799/1800 versprach Napoleon Frieden, Schutz der neu erworbenen bürgerlichen Güter, das Ende des Chaos und den Schutz der Revolution gegen eine Rückkehr der alten Bourbonen-Monarchie.',
              'Mit dem **Code Civil** und Reformen von Verwaltung und Bildung schien er tatsächlich der „Vollender“ der Vernunft zu sein.',
              'Als er sich jedoch **1804 zum erblichen Kaiser** krönte, die Presse knebelte und Europa mit Eroberungskriegen überzog, sahen Freiheitsfreunde wie Beethoven in ihm einen neuen Tyrannen.',
            ],
            answer: 'Napoleon gewann Unterstützung als Garant bürgerlicher Stabilität — und verlor liberale Bewunderer, als sein persönlicher Machthunger die Freiheitsideen erstickte.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Die Ära Napoleon im Überblick (1796–1815)',
              mode: 'quiz',
              events: [
                { year: 1796, title: 'Italienfeldzug Napoleons', summary: 'Der junge General wird zum gefeierten Volkshelden.' },
                { year: 1799, title: 'Staatsstreich des 18. Brumaire', summary: 'Ende des Direktoriums; Napoleon wird Erster Konsul.' },
                { year: 1801, title: 'Konkordat mit dem Papst', summary: 'Ausgleich zwischen französischem Staat und katholischer Kirche.' },
                { year: 1804, title: 'Code Civil & Kaiserkrönung', summary: 'Modernstes Gesetzbuch Europas und Beginn des Kaiserreichs.' },
                { year: 1806, title: 'Ende des Heiligen Römischen Reiches & Kontinentalsperre', summary: 'Umgestaltung Mitteleuropas und Handelskrieg gegen England.' },
                { year: 1812, title: 'Katastrophe des Russlandfeldzugs', summary: 'Untergang der Grande Armée.' },
                { year: 1815, title: 'Waterloo & Wiener Kongress', summary: 'Endgültiger Sturz Napoleons und Neuordnung Europas.' },
              ],
              ask: 'Ordne die sieben großen Meilensteine der Ära Napoleon von 1796 bis 1815 chronologisch.',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Maßnahme Napoleons richtig ein: Bewahrtes Erbe der Revolution vs. Zerstörung politischer Freiheit / Rückschritt!',
              groups: ['Bewahrtes Erbe von 1789', 'Zerstörte Freiheit / Rückschritt'],
              items: [
                { text: 'Rechtsgleichheit aller männlichen Bürger & Ende der Feudalprivilegien (Code Civil)', group: 0 },
                { text: 'Strenge Pressezensur und Überwachung durch Polizeiminister Fouché', group: 1 },
                { text: 'Leistungsprinzip (Méritokratie) in Armee, Verwaltung und Lycées', group: 0 },
                { text: 'Unterstellung der Ehefrau unter die Vormundschaft des Ehemanns', group: 1 },
                { text: 'Wiedereinführung der Sklaverei in französischen Kolonien (1802)', group: 1 },
                { text: 'Schutz von Eigentum, Vertragsfreiheit und Zivilehe', group: 0 },
              ],
              hints: ['Unterscheide zwischen moderner bürgerlicher Rechtsordnung und politischer/menschenrechtlicher Unfreiheit.'],
              explain: 'Gerade diese tiefe Ambivalenz macht Napoleon zur komplexesten Figur am Übergang vom 18. ins 19. Jahrhundert.',
            },
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe die Stationen von Napoleons Aufstieg zwischen 1796 und 1804 in die exakte Reihenfolge.',
              items: [
                'Militärischer Ruhm durch den Italienfeldzug (1796/97)',
                'Staatsstreich des 18. Brumaire gegen das Direktorium (November 1799)',
                'Konkordat mit Papst Pius VII. zur Beilegung des Kirchenkonflikts (1801)',
                'Ernennung zum Konsul auf Lebenszeit per Plebiszit (1802)',
                'Verkündung des Code Civil (März 1804) und Kaiserkrönung in Notre-Dame (Dezember 1804)',
              ],
              hints: ['1796 → 1799 → 1801 → 1802 → 1804.'],
              explain: 'Schritt für Schritt wandelte Napoleon die angeschlagene Republik in eine straff geführte erbliche Monarchie um.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zu Napoleons Machtübernahme und Reformwerk.',
              text: 'Am 9. November 1799 (18. Brumaire) stürzte Napoleon das {{1}} und wurde Erster Konsul. Seine Machtschritte ließ er durch gelenkte Volksabstimmungen, sogenannte {{2}}, bestätigen. Sein bürgerliches Gesetzbuch von 1804, der {{3}}, prägte Rechtssysteme in weiten Teilen Europas.',
              gaps: [['Direktorium'], ['Plebiszite', 'Plebiszit'], ['Code Civil', 'Code Napoléon', 'Code Napoleon']],
              distractors: ['Nationalkonvent', 'Gabelle'],
              hints: ['Regierung 1795–1799; Fachwort für Volksabstimmung; berühmtes Gesetzbuch von 1804.'],
              explain: 'Direktorium, Plebiszite und Code Civil sind die Kernbegriffe zum Übergang von der Republik ins Napoleonische Kaiserreich.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den historischen Fehler in dieser Beschreibung des Code Civil von 1804!',
              steps: [
                'Der Code Civil schaffte die alten Feudalprivilegien dauerhaft ab und sicherte Eigentums- und Vertragsfreiheit.',
                'Durch die Einführung der Zivilehe trennte er das bürgerliche Eherecht von der kirchlichen Kontrolle.',
                'Außerdem schrieb der Code Civil erstmals die volle rechtliche und politische Gleichberechtigung von Frauen sowie das endgültige weltweite Verbot der Sklaverei fest.',
              ],
              errorIndex: 2,
              fixes: [
                'Das Gegenteil traf zu: Der Code Civil schränkte **Frauenrechte** massiv ein (Vormundschaft des Ehemanns), und Napoleon hatte die **Sklaverei 1802** in den Kolonien sogar wieder eingeführt!',
                'Der Code Civil führte die Leibeigenschaft in Frankreich wieder ein.',
                'Die Zivilehe gab es im Code Civil nicht.',
              ],
              correctFix: 0,
              hints: ['Wie behandelte Napoleon Frauenrechte im Code Civil und die Sklaverei in den Kolonien?'],
              explain: 'So modern der Code Civil für männliche Bürger war — für Frauen und Versklavte bedeutete die napoleonische Ära einen herben Rückschritt.',
            },
            {
              type: 'multi',
              prompt: 'Welche Wirkungen und Merkmale kennzeichnen die Herrschaft Napoleons zwischen 1799 und 1804?',
              options: [
                'Der Code Civil galt später sogar in weiten Teilen Europas (u. a. im Rheinland) als Vorbild modernen Zivilrechts',
                'Das Konkordat von 1801 entschärfte den seit 1790 schwelenden Kirchenkonflikt',
                'Verwaltung, Bildung (Lycées) und Armee wurden nach Leistung statt adliger Herkunft organisiert',
                'Parlament und unabhängige Presse kontrollierten den Kaiser streng nach Montesquieus Gewaltenteilung',
              ],
              correct: [0, 1, 2],
              hints: ['Gab es unter Napoleon echte Pressefreiheit und Gewaltenteilung?'],
              explain: 'Napoleon modernisierte Recht, Verwaltung und Bildung massiv, setzte aber Gewaltenteilung und Pressefreiheit außer Kraft.',
            },
          ],
        }),
      },
      {
        id: 'sfrev-l11',
        title: 'Napoleonische Kriege, Kontinentalsperre, Ende des HRR & Russlandfeldzug 1812',
        goal: 'Die strategische Geografie der Napoleonischen Kriege auf der Europakarte verstehen — von Trafalgar und Austerlitz über das Ende des Alten Reiches und Spanien bis zur Katastrophe von 1812.',
        set: makeSet('sfrev-l11-set', now, {
          kind: 'general',
          topic: 'Napoleonische Kriege, Ende des HRR, Kontinentalsperre & Russland 1812',
          intro: 'Auf dem Höhepunkt seiner Macht 1810/11 beherrschte oder kontrollierte Napoleon fast ganz Kontinentaleuropa von Madrid bis Warschau. Doch gerade diese maßlose Expansion überdehnte sein Imperium — bis es im russischen Winter zerbrach.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Kartenzimmer der Grande Armée (1805–1812)',
            role: 'Historischer Strategiekartograf',
            setting: 'Europa zwischen London, Madrid, Wien, Berlin und Moskau',
            goal: 'Verorte die Schlüsselmächte und Krisenherde, an denen Napoleons Kontinentalherrschaft erst triumphierte und dann scheiterte.',
          },
          glossary: [
            { term: 'Reichsdeputationshauptschluss (1803)', def: 'Umfassende territoriale Neuordnung des Alten Reiches: Auflösung geistlicher Fürstentümer (Säkularisation) und kleiner Territorien (Mediatisierung).' },
            { term: 'Rheinbund (1806)', def: 'Bündnis zunächst 16 (später fast aller) deutscher Mittelstaaten unter dem Protektorat Napoleons — führte zum Ende des Heiligen Römischen Reiches.' },
            { term: 'Kontinentalsperre (1806)', def: 'Von Napoleon in Berlin verhängtes Handelsverbot zwischen Kontinentaleuropa und Großbritannien, um die unbesiegbare Seemacht wirtschaftlich in die Knie zu zwingen.' },
            { term: 'Taktik der verbrannten Erde', def: 'Russische Verteidigungsstrategie 1812: gezielter Rückzug unter Vernichtung von Vorräten und Unterkünften, um Napoleons Armee auszuhungern.' },
          ],
          bites: [
            {
              title: 'Austerlitz, Rheinbund & das Ende des Heiligen Römischen Reiches (1805/06)',
              text: 'Auf dem europäischen Festland schien Napoleon jahrelang unbesiegbar: In der **Dreikaiserschlacht bei Austerlitz (Dezember 1805)** zerschlug er Österreich und Russland; im Oktober **1806** demütigte er Preußen bei **Jena und Auerstedt** und zog triumphierend in Berlin ein. Schon **1803** hatte der **Reichsdeputationshauptschluss** auf französischen Druck hin die Landkarte Deutschlands radikal vereinfacht (Auflösung hunderter geistlicher Herrschaften und Kleinstaaten durch **Säkularisation** und **Mediatisierung**). Im Juli **1806** traten 16 deutsche Fürsten in den von Napoleon protegierten **Rheinbund** ein. Die historische Konsequenz folgte am **6. August 1806**: Kaiser **Franz II.** legte die römisch-deutsche Kaiserkrone nieder — das über 800 Jahre alte **Heilige Römische Reich** war endgültig erloschen!',
              analogy: 'Napoleon fegte den mittelalterlichen „Flickenteppich“ aus über 300 deutschen Territorien wie alte Kulissen von der Bühne — und schuf damit unfreiwillig die Grundlage für moderne deutsche Mittelstaaten und ein neues deutsches Nationalbewusstsein.',
              takeaway: 'Die Siege bei Austerlitz (1805) und Jena/Auerstedt (1806) sowie der Rheinbund besiegelten am 6. August 1806 das Ende des Heiligen Römischen Reiches.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches geschichtsträchtige Ereignis folgte am 6. August 1806 unmittelbar auf die Gründung des von Napoleon geführten Rheinbundes?',
                options: [
                  'Kaiser Franz II. legte die Krone nieder — das Heilige Römische Reich hörte auf zu bestehen.',
                  'Deutschland wurde sofort als demokratische Republik mit Hauptstadt Frankfurt geeint.',
                  'Napoleon trat freiwillig als Kaiser der Franzosen zurück.',
                ],
                correct: 0,
                why: 'Mit dem Austritt der Rheinbundstaaten verlor das Alte Reich seine Grundlage — Franz II. legte die Kaiserkrone nieder und regierte fortan als Kaiser Franz I. von Österreich.',
              },
            },
            {
              title: 'Trafalgar, Kontinentalsperre & die spanische Wunde (1805–1811)',
              text: 'Einen Gegner konnte Napoleon nie direkt bezwingen: **Großbritannien**. Am **21. Oktober 1805** vernichtete Admiral **Horatio Nelson** die französisch-spanische Flotte in der **Seeschlacht bei Trafalgar** — damit war jede Landung in England unmöglich. Napoleon antwortete mit Wirtschaftskrieg: Im November **1806** verhängte er in Berlin die **Kontinentalsperre**, die jedem europäischen Hafen den Handel mit britischen Waren verbot. Doch der Plan ging nach hinten los: Die Blockade ruinierte Hafenstädte auf dem Kontinent, löste massiven Schmuggel aus und zwang Napoleon, immer mehr Küsten und Länder militärisch zu besetzen. Als er 1808 seinen Bruder auf den spanischen Thron setzte, brach der blutige **Spanische Guerillakrieg** (Kleinkrieg bewaffneter Bürger und Bauern, unterstützt von britischen Truppen unter Wellington) los — eine offene Wunde, die Hunderttausende französische Soldaten band.',
              pitfall: 'Napoleon verhängte die Kontinentalsperre nicht aus bloßer Wirtschaftspolitik, sondern als **Ersatzwaffe nach der Seeniederlage bei Trafalgar (1805)** — und genau dieser Zwang zur lückenlosen Blockade trieb ihn später in den Krieg gegen Spanien und Russland!',
              takeaway: 'Nach der Niederlage bei Trafalgar (1805) sollte die Kontinentalsperre (1806) Großbritannien wirtschaftlich brechen — überdehnte aber Napoleons Imperium und entzündete den Guerillakrieg in Spanien.',
              check: {
                type: 'tf',
                statement: 'Die Kontinentalsperre von 1806 war ein militärischer Erfolg, durch den Großbritannien binnen eines Jahres kapitulieren musste.',
                answer: false,
                why: 'Großbritannien wich auf Überseemärkte und Schmuggel aus, während die Sperre Europas eigene Wirtschaft schädigte und Napoleon in Kriege gegen Spanien und Russland verstrickte.',
              },
            },
            {
              title: '1812: Die Katastrophe des Russlandfeldzugs',
              text: 'Als **Zar Alexander I.** die ruinöse Kontinentalsperre 1810 aufgab und wieder britische Schiffe zuließ, entschloss sich Napoleon zum verhängnisvollsten Feldzug seines Lebens. Im **Juni 1812** überschritt seine vielsprachige **Grande Armée** mit rund **600.000 Soldaten** (darunter auch zehntausende deutsche, polnische und italienische Verbündete) die russische Grenze. Doch die Russen wichen einer schnellen Entscheidungsschlacht aus, lockten Napoleon tief in die endlosen Weiten und wandten die **Taktik der verbrannten Erde** an: Dörfer, Ernten und Vorräte wurden vernichtet. Nach der extrem blutigen Schlacht bei **Borodino** zog Napoleon zwar im September 1812 ins menschenleere **Moskau** ein — doch die Stadt ging in Flammen auf, und der Zar verhandelte nicht. Beim viel zu späten Rückzug brachen Hunger, Kosakenangriffe und der eisige russische Winter über die Armee herein; beim verheerenden Übergang über die **Beresina** zerfiel die Streitmacht endgültig. Nur ein kleiner Bruchteil der 600.000 Mann kehrte kampffähig zurück: Der Mythos von Napoleons Unbesiegbarkeit war zerbrochen.',
              analogy: 'Napoleon gewann in Russland fast jedes Gefecht — und verlor dennoch den gesamten Krieg gegen Raum, Logistik, Hunger und Kälte.',
              takeaway: 'Der Russlandfeldzug 1812 (verbrannte Erde, Brand Moskaus, Winterrückzug) vernichtete die Grande Armée und leitete Napoleons Sturz ein.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum scheiterte Napoleons Russlandfeldzug 1812 trotz der Einnahme Moskaus katastrophal?',
                options: [
                  'Russland verweigerte den Frieden, nutzte die Weite des Landes samt Taktik der verbrannten Erde, und Hunger sowie Winter dezimierten die Grande Armée auf dem Rückzug.',
                  'Russland verfügte über eine stärkere Hochseeflotte als Großbritannien und eroberte Paris.',
                  'Die Grande Armée bestand nur aus 20.000 Soldaten ohne Artillerie.',
                ],
                correct: 0,
                why: 'Ohne Nachschub, ohne Friedensangebot des Zaren und bei eisiger Kälte zerbrach die überdehnte 600.000-Mann-Armee auf dem Rückmarsch.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die entscheidenden militärischen und politischen Wendepunkte der Napoleonischen Kriege (1805–1812).',
              diagram: {
                type: 'table',
                title: 'Schlüsselschlachten & Zäsuren (1805–1812)',
                headers: ['Jahr', 'Ereignis / Ort', 'Gegner', 'Historische Folge'],
                rows: [
                  ['1805', 'Seeschlacht bei Trafalgar', 'Großbritannien (Nelson)', 'Britische Seeherrschaft; keine Invasion Englands'],
                  ['1805', 'Dreikaiserschlacht bei Austerlitz', 'Österreich & Russland', 'Napoleon beherrscht Mitteleuropa'],
                  ['1806', 'Rheinbund & Jena/Auerstedt', 'Altes Reich / Preußen', 'Ende des HRR (6. Aug.); Preußen geschlagen; Kontinentalsperre'],
                  ['ab 1808', 'Spanischer Guerillakrieg', 'Spanische Aufständische & GB', 'Dauerhafte Bindung hunderttausender französischer Soldaten'],
                  ['1812', 'Russlandfeldzug (Borodino, Moskau, Beresina)', 'Russland (Zar Alexander I.)', 'Vernichtung der Grande Armée → Wende des Krieges'],
                ],
              },
            },
            {
              caption: 'Vier strukturelle Ursachen für die Überdehnung des Napoleonischen Imperiums bis 1812.',
              diagram: {
                type: 'fishbone',
                effect: 'Zusammenbruch der Kontinentalherrschaft',
                title: 'Warum Napoleons Imperium überdehnt war',
                causes: [
                  { label: 'Seemacht Großbritannien', items: ['Niederlage bei Trafalgar 1805', 'Britische Finanzkraft & Flotte'] },
                  { label: 'Wirtschaftskrieg', items: ['Kontinentalsperre ab 1806', 'Schmuggel & Wirtschaftskrise in Europa'] },
                  { label: 'Nationaler Widerstand', items: ['Guerillakrieg in Spanien (1808)', 'Reform- & Freiheitsbewegung in Deutschland'] },
                  { label: 'Russland 1812', items: ['600.000 Mann ohne Nachschub', 'Verbrannte Erde & Winterrückzug'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Welcher direkte Zusammenhang besteht zwischen der Seeschlacht bei Trafalgar (1805) und dem verheerenden Einmarsch in Russland (1812)?',
            steps: [
              'Durch die Niederlage bei **Trafalgar (1805)** verlor Napoleon die Möglichkeit, Großbritannien militärisch über den Ärmelkanal anzugreifen.',
              'Deshalb setzte er ab **1806** auf die **Kontinentalsperre** — die aber nur funktionieren konnte, wenn wirklich *alle* europäischen Staaten den Handel mit England abbrachen.',
              'Als **Zar Alexander I.** die für Russland schädliche Blockade ab 1810 nicht mehr mittrug, glaubte Napoleon, Russland militärisch zum Gehorsam zwingen zu müssen — und marschierte 1812 in die Katastrophe.',
            ],
            answer: 'Trafalgar → Kontinentalsperre → Bruch Russlands mit der Sperre → Russlandfeldzug 1812 bilden eine geschlossene strategische Ursache-Wirkungs-Kette.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'FR,GB,DE,AT,ES,RU,PL,IT',
              ask: 'Verorte auf der Europakarte die acht Schlüsselmächte und Kriegsschauplätze der Ära Napoleon (Frankreich, Großbritannien, Deutschland/Rheinbund, Österreich, Spanien, Russland, Polen und Italien)!',
            },
            {
              type: 'map',
              region: 'europe',
              mode: 'explore',
              focus: 'paris,london,madrid,berlin,wien,moskau',
              ask: 'Erkunde die riesigen Distanzen zwischen Paris, London, Madrid, Berlin, Wien und Moskau — und verstehe, warum Napoleons Nachschublinien 1812 überdehnt waren.',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Bringe die großen Etappen der Napoleonischen Kriege von 1803 bis 1812 in die exakte zeitliche Reihenfolge.',
              items: [
                'Reichsdeputationshauptschluss: Säkularisation & Mediatisierung im Alten Reich (1803)',
                'Seeschlacht bei Trafalgar (Okt. 1805) und Dreikaiserschlacht bei Austerlitz (Dez. 1805)',
                'Gründung des Rheinbundes, Ende des Heiligen Römischen Reiches & Kontinentalsperre (1806)',
                'Ausbruch des blutigen Spanischen Guerillakriegs (1808)',
                'Einmarsch der Grande Armée in Russland, Brand Moskaus & Katastrophe an der Beresina (1812)',
              ],
              hints: ['1803 → 1805 → 1806 → 1808 → 1812.'],
              explain: 'In nur neun Jahren stieg Napoleon zum Herrn fast ganz Europas auf — und überdehnte sein Imperium bis zum Zusammenbruch.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes historische Ereignis bzw. Merkmal dem richtigen europäischen Raum zu!',
              groups: ['Großbritannien', 'Deutscher Raum / Österreich', 'Spanien', 'Russland'],
              items: [
                { text: 'Seesieg bei Trafalgar (Admiral Nelson) & Ziel der Kontinentalsperre', group: 0 },
                { text: 'Rheinbund, Jena/Auerstedt & Ende des Heiligen Römischen Reiches (1806)', group: 1 },
                { text: 'Volksaufstand und zermürbender Guerillakrieg ab 1808', group: 2 },
                { text: 'Taktik der verbrannten Erde, Borodino, Brand Moskaus & Beresina (1812)', group: 3 },
                { text: 'Unbesiegbare Flotte und Finanzierung der europäischen Koalitionen', group: 0 },
                { text: 'Dreikaiserschlacht bei Austerlitz & Reichsdeputationshauptschluss', group: 1 },
              ],
              hints: ['Verknüpfe jeden Kriegsschauplatz mit seiner typischen Kampfform oder politischen Folge.'],
              explain: 'Jeder Raum Europas stellte Napoleon vor eine eigene Herausforderung: Seeherrschaft (GB), Reichsumbau (DE/AT), Guerilla (ES) und Raum/Winter (RU).',
            },
            {
              type: 'estimate',
              afterBite: 2,
              prompt: 'Wie groß war Napoleons **Grande Armée** ungefähr, als sie im Juni 1812 in Russland einmarschierte?',
              min: 100,
              max: 1000,
              step: 50,
              unit: 'Tsd. Mann',
              answer: 600,
              tolerance: 100,
              hints: ['Es war die größte Streitmacht, die Europa bis dahin je gesehen hatte — deutlich über einer halben Million Soldaten!'],
              explain: 'Rund **600.000 Soldaten** aus Frankreich und seinen verbündeten Staaten zogen 1812 nach Russland — nur ein kleiner Bruchteil überlebte den Winterrückzug.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die zentralen Fachbegriffe zu den Napoleonischen Kriegen.',
              text: 'Nach der Seeniederlage bei {{1}} (1805) verhängte Napoleon 1806 die {{2}}, um Großbritannien wirtschaftlich zu isolieren. Im selben Jahr {{3}} endete nach der Gründung des Rheinbundes das Heilige Römische Reich. 1812 zermürbte Russland die Grande Armée mit der Taktik der {{4}}.',
              gaps: [['Trafalgar'], ['Kontinentalsperre'], ['1806'], ['verbrannten Erde']],
              distractors: ['Waterloo', '1789'],
              hints: ['Seeschlacht gegen Nelson; europäischer Handelsboykott; Jahr des Endes des Alten Reiches; Vernichtung von Vorräten auf dem Rückzug.'],
              explain: 'Trafalgar, Kontinentalsperre, 1806 und verbrannte Erde bilden die strategischen Schlüsselbegriffe von 1805–1812.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem militärhistorischen Kurzbericht steckt ein grober Fehler. Finde ihn!',
              steps: [
                'Nach der Gründung des Rheinbundes legte Kaiser Franz II. am 6. August 1806 die Krone des Heiligen Römischen Reiches nieder.',
                'Durch seinen glänzenden Seesieg bei Trafalgar (1805) eroberte Napoleon im Folgejahr London und beendete den Krieg mit Großbritannien.',
                '1812 zwangen verbrannte Erde, fehlender Nachschub und eisige Kälte die Grande Armée zu einem katastrophalen Rückzug aus Russland.',
              ],
              errorIndex: 1,
              fixes: [
                'Bei **Trafalgar (1805)** siegte **Admiral Nelson für Großbritannien** — Napoleon konnte England nie erobern und griff stattdessen 1806 zur Kontinentalsperre!',
                'Das Heilige Römische Reich bestand bis 1918 fort.',
                'Napoleon marschierte nie nach Russland ein.',
              ],
              correctFix: 0,
              hints: ['Wer gewann die Seeschlacht bei Trafalgar 1805 wirklich?'],
              explain: 'Trafalgar besiegelte Großbritanniens Seeherrschaft für das gesamte 19. Jahrhundert und vereitelte jede Invasion Englands.',
            },
          ],
        }),
      },
      {
        id: 'sfrev-l12',
        title: 'Völkerschlacht bei Leipzig, Waterloo & Wiener Kongress 1815',
        goal: 'Napoleons endgültigen Sturz (1813–1815) mit den Prinzipien des Wiener Kongresses verknüpfen und beurteilen, wie das Erbe von 1789 bis zur Revolution 1848 fortwirkte.',
        set: makeSet('sfrev-l12-set', now, {
          kind: 'general',
          topic: 'Leipzig 1813, Waterloo & Wiener Kongress 1815 — Restauration vs. Freiheit bis 1848',
          intro: 'Nach Napoleons Sturz 1815 wollten Europas Fürsten in Wien die Uhr zurückdrehen. Doch lässt sich eine Idee wie Freiheit und Rechtsgleichheit einfach wieder einsperren? Die Antwort reicht bis 1848 — und bis heute.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Finale in Wien 1815',
            role: 'Europäischer Zeithistoriker',
            setting: 'Schlachtfelder von Leipzig & Waterloo bis zum Wiener Kongress',
            goal: 'Ziehe die Gesamtbilanz der Jahre 1700–1815: Was siegte 1815 kurzfristig — und was siegte langfristig?',
          },
          glossary: [
            { term: 'Preußische Reformen (ab 1807)', def: 'Modernisierung von Staat, Gesellschaft und Heer (Stein, Hardenberg, Scharnhorst): Bauernbefreiung, Städteordnung, Gewerbefreiheit, Bildungsreform.' },
            { term: 'Völkerschlacht bei Leipzig (Okt. 1813)', def: 'Größte Schlacht der europäischen Geschichte vor dem Ersten Weltkrieg (~600.000 Soldaten); entscheidende Niederlage Napoleons.' },
            { term: 'Waterloo (18. Juni 1815)', def: 'Endgültige Niederlage Napoleons im heutigen Belgien gegen britisch-alliierte (Wellington) und preußische Truppen (Blücher).' },
            { term: 'Wiener Kongress (1814/15)', def: 'Europäischer Friedenskongress unter Fürst von Metternich; Neuordnung Europas nach Restauration, Legitimität und Gleichgewicht.' },
            { term: 'Deutscher Bund (1815–1866)', def: 'Lockerer Staatenbund aus 39 souveränen deutschen Staaten statt eines einheitlichen deutschen Nationalstaats.' },
          ],
          bites: [
            {
              title: '1813–1815: Befreiungskriege, Leipzig und Waterloo',
              text: 'Nach dem Schock von Jena/Auerstedt (1806) hatte **Preußen** sich durch die **Preußischen Reformen** (Freiherr vom Stein, Hardenberg, Scharnhorst, Humboldt: Bauernbefreiung, Selbstverwaltung der Städte, Heeres- und Bildungsreform) von oben modernisiert, um Napoleon gewachsen zu sein. Nach dem Desaster in Russland erhoben sich 1813 die europäischen Mächte in den **Befreiungskriegen**. Vom **16. bis 19. Oktober 1813** trafen in der gewaltigen **Völkerschlacht bei Leipzig** rund 600.000 Soldaten (Preußen, Österreich, Russland, Schweden gegen Frankreich) aufeinander — Napoleon verlor entscheidend, dankte im April **1814** ab und wurde auf die Mittelmeerinsel **Elba** verbannt. Doch im Frühjahr **1815** gelang ihm eine spektakuläre Rückkehr nach Frankreich (**Herrschaft der Hundert Tage**), bis ihn britisch-verbündete Truppen unter **Wellington** und preußische Truppen unter **Blücher** am **18. Juni 1815 bei Waterloo** (im heutigen Belgien) endgültig schlugen. Diesmal gab es kein Zurück: Napoleon wurde auf die abgelegene Atlantikinsel **St. Helena** verbannt, wo er 1821 starb.',
              analogy: 'Leipzig (1813) brach Napoleons Macht über Deutschland und Europa; Waterloo (1815) setzte den endgültigen Schlusspunkt unter 23 Jahre europäischer Revolutions- und Eroberungskriege.',
              takeaway: 'Die Völkerschlacht bei Leipzig (1813) und Waterloo (18. Juni 1815) beendeten Napoleons Herrschaft endgültig — nach Elba folgte die Verbannung nach St. Helena.',
              check: {
                type: 'choice',
                q: 'Welche zwei Feldherren besiegten Napoleon am 18. Juni 1815 gemeinsam in der Entscheidungsschlacht bei Waterloo?',
                options: [
                  'Der britische Herzog von Wellington und der preußische Generalfeldmarschall Blücher.',
                  'Admiral Nelson und Zar Peter der Große.',
                  'Marquis de Lafayette und Maximilien de Robespierre.',
                ],
                correct: 0,
                why: 'Wellingtons Truppen hielten die Stellung, bis Blüchers preußische Armee rechtzeitig in Napoleons Flanke fiel — das Ende der „Hundert Tage“.',
              },
            },
            {
              title: 'Der Wiener Kongress (1814/15): Metternichs Friedens- und Fürstenordnung',
              text: 'Schon während Napoleon noch auf Elba war — und kurz unterbrochen von Waterloo — tagte von September 1814 bis Juni 1815 der **Wiener Kongress** unter der diplomatischen Regie des österreichischen Staatskanzlers **Fürst Klemens von Metternich**. Die fünf europäischen Großmächte — die **Pentarchie** aus **Österreich, Preußen, Russland, Großbritannien** und dem wieder aufgenommenen **Frankreich** (unter den zurückgekehrten Bourbonen) — zeichneten Europas Karte neu. Drei Leitprinzipien bestimmten den Kongress: **1. Restauration** (Wiederherstellung alter Dynastien und vorrevolutionärer Herrschaft), **2. Legitimität** (Rückkehr zum fürstlichen Gottesgnadentum statt Volkssouveränität) und **3. Solidarität & Gleichgewicht der Mächte** (kein Staat sollte Europa wieder allein dominieren — weshalb auch Frankreich nicht zerstückelt wurde). Für den deutschen Raum enttäuschte Wien jedoch alle Hoffnungen auf einen Nationalstaat: Statt eines vereinten Reiches entstand nur der lockere **Deutsche Bund** aus **39 souveränen Einzelstaaten** (mit dem Bundestag in Frankfurt unter österreichischem Vorsitz).',
              contrast: {
                myth: 'Der Wiener Kongress war ein vollständiger Misserfolg, der sofort neue Großkriege auslöste.',
                reality: 'Außenpolitisch war die **Gleichgewichtsordnung** erstaunlich stabil (fast 40 Jahre ohne Großmachtkrieg in Europa!) — **innenpolitisch** jedoch scheiterte die Unterdrückung von Freiheits- und Verfassungsforderungen langfristig.',
                why: 'Genau diese Trennung von außenpolitischer Stabilität und innenpolitischer Repression macht ein reifes historisches Urteil über 1815 aus.',
              },
              takeaway: 'Unter Metternich schuf der Wiener Kongress (1814/15) ein stabiles Mächtegleichgewicht nach Restauration und Legitimität — verweigerte aber Demokratie und deutschen Nationalstaat.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches politische Gebilde entstand 1815 auf dem Wiener Kongress für den deutschsprachigen Raum?',
                options: [
                  'Der Deutsche Bund — ein lockerer Staatenbund aus 39 souveränen Einzelstaaten unter österreichischem Vorsitz.',
                  'Eine zentralistische Deutsche Republik nach französischem Vorbild.',
                  'Die vollständige Wiederherstellung aller über 300 Territorien des Heiligen Römischen Reiches.',
                ],
                correct: 0,
                why: 'Das Alte Reich wurde nicht wiederbelebt; der Deutsche Bund (39 Staaten) schützte die Souveränität der Fürsten, enttäuschte aber die National- und Freiheitsbewegung.',
              },
            },
            {
              title: 'Das unzerstörbare Erbe von 1789: Von 1815 zur Revolution 1848',
              text: 'Die Fürsten von Wien konnten zwar Grenzen neu ziehen, doch die Ideen der Aufklärung und der Französischen Revolution ließen sich nicht mehr aus den Köpfen löschen! Obwohl Metternichs System mit den **Karlsbader Beschlüssen (1819)** Universitäten überwachen, Zeitungen zensieren und liberale Burschenschaften verbieten ließ, wuchsen zwei unaufhaltsame Bewegungen heran: der **Liberalismus** (Forderung nach geschriebener Verfassung, Grundrechten, Pressefreiheit und Parlament) und der **Nationalismus** (Forderung nach einem geeinten freien Nationalstaat). Auf dem **Hambacher Fest (1832)** wehte Schwarz-Rot-Gold als Zeichen von Einheit und Freiheit — und im Frühjahr **1848** brach eine Welle europäischer **Märzrevolutionen** von Paris über Wien und Berlin bis in die Frankfurter Paulskirche los. Am Ende siegte das Erbe von 1700–1815: Rechtsgleichheit, Menschenrechte, Gewaltenteilung und Volkssouveränität wurden zum Fundament unseres modernen demokratischen Europas.',
              analogy: 'Metternichs Restauration war wie ein Deckel auf einem kochenden Topf: Er hielt den Dampf drei Jahrzehnte zurück — doch 1848 flog der Deckel in ganz Europa gleichzeitig hoch.',
              takeaway: 'Trotz Restauration und Karlsbader Beschlüssen (1819) lebten die Ideen von 1789 in Liberalismus und Nationalbewegung fort und mündeten in die Revolutionen von 1848/49.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Durch den Wiener Kongress (1815) und die Karlsbader Beschlüsse (1819) verschwanden die Forderungen nach Verfassung, Pressefreiheit und Nationalstaat dauerhaft aus Europa.',
                answer: false,
                why: 'Die Ideen von 1789 überlebten im Untergrund und in der bürgerlichen Bewegung (Hambacher Fest 1832) und brachen 1848 europaweit erneut durch.',
              },
            },
          ],
          figures: [
            {
              caption: 'Der große Grundkonflikt des 19. Jahrhunderts: Fürstliche Restauration (1815) gegen das Erbe von 1789.',
              diagram: {
                type: 'compare',
                title: 'Wiener Kongress (1815) vs. Liberale Bewegung (bis 1848)',
                columns: [
                  {
                    title: 'Wiener System (Metternich)',
                    items: ['Restauration alter Dynastien', 'Legitimität (Gottesgnadentum)', 'Mächtegleichgewicht (Pentarchie)', 'Deutscher Bund (39 Fürstenstaaten)', 'Zensur & Karlsbader Beschlüsse (1819)'],
                  },
                  {
                    title: 'Erbe von 1789 (Liberalismus & Nation)',
                    items: ['Geschriebene Verfassung & Parlament', 'Menschen- & Bürgerrechte, Pressefreiheit', 'Volkssouveränität & Rechtsgleichheit', 'Wunsch nach freiem Nationalstaat', 'Hambacher Fest (1832) & Märzrevolution (1848)'],
                  },
                ],
              },
            },
            {
              caption: 'Die historische Brücke von Leipzig 1813 über den Wiener Kongress bis zur Revolution 1848.',
              diagram: {
                type: 'timeline',
                title: 'Von Napoleons Sturz zur Revolution 1848',
                events: [
                  { when: 'Okt. 1813', label: 'Völkerschlacht bei Leipzig' },
                  { when: '1814/15', label: 'Wiener Kongress (Metternich)' },
                  { when: '18. Juni 1815', label: 'Schlacht bei Waterloo' },
                  { when: '1819', label: 'Karlsbader Beschlüsse (Zensur)' },
                  { when: '1832', label: 'Hambacher Fest' },
                  { when: '1848/49', label: 'Europäische Märzrevolution' },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum gehörte das besiegte **Frankreich** auf dem Wiener Kongress 1814/15 dennoch gleichberechtigt zur Pentarchie der fünf Großmächte und wurde nicht zerstückelt?',
            steps: [
              'Metternich und die britische Diplomatie (Castlereagh) folgten dem Prinzip des **europäischen Gleichgewichts**.',
              'Hätte man Frankreich massiv verkleinert oder dauerhaft gedemütigt, wären **Russland oder Preußen** übermächtig geworden — und in Frankreich wäre sofort neuer Rache- und Revolutionsdrang entstanden.',
              'Durch die maßvolle Behandlung (Grenzen von 1790/92, Rückkehr der Bourbonen) stabilisierte der Kongress den Frieden zwischen den Großmächten für fast vier Jahrzehnte.',
            ],
            answer: 'Das Prinzip des Gleichgewichts stellte langfristige Stabilität über kurzfristige Rache — eine der erstaunlichsten diplomatischen Lehren des Wiener Kongresses.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'AT,DE,BE,FR,GB,RU',
              ask: 'Verorte die Kernstaaten von 1813–1815 auf der Europakarte: Österreich (Wiener Kongress), Deutschland (Leipzig / Deutscher Bund), Belgien (Waterloo) sowie Frankreich, Großbritannien und Russland!',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Ordne die sechs Meilensteine vom Beginn von Napoleons Niedergang bis zur Revolution 1848 chronologisch!',
              items: [
                'Katastrophe des Russlandfeldzugs (1812)',
                'Völkerschlacht bei Leipzig (Oktober 1813) und Verbannung nach Elba (1814)',
                'Schlacht bei Waterloo und Abschluss des Wiener Kongresses (Juni 1815)',
                'Karlsbader Beschlüsse: Zensur und Überwachung im Deutschen Bund (1819)',
                'Hambacher Fest für Einheit und Freiheit (1832)',
                'Europäische Märzrevolutionen und Frankfurter Paulskirche (1848/49)',
              ],
              hints: ['1812 → 1813/14 → 1815 → 1819 → 1832 → 1848.'],
              explain: 'Die Linie von 1812 bis 1848 zeigt, wie Napoleons Sturz zunächst die Restauration brachte, das Freiheitsversprechen von 1789 aber unaufhaltsam weiterwirkte.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Forderung und jedes Prinzip richtig zu: Wiener Kongress (Restauration) vs. Liberale & nationale Bewegung!',
              groups: ['Wiener System (Restauration)', 'Liberale & nationale Bewegung (Erbe von 1789)'],
              items: [
                { text: 'Legitimität der alten Fürstendynastien von Gottes Gnaden', group: 0 },
                { text: 'Geschriebene Verfassung, Gewaltenteilung und Pressefreiheit', group: 1 },
                { text: 'Karlsbader Beschlüsse (1819) gegen freie Presse und Burschenschaften', group: 0 },
                { text: 'Forderung nach einem geeinten Nationalstaat statt 39 Fürstenstaaten', group: 1 },
                { text: 'Solidarität der Monarchen gegen revolutionäre Umstürze', group: 0 },
                { text: 'Hambacher Fest (1832) und Märzrevolution (1848)', group: 1 },
              ],
              hints: ['Was schützte die alte Fürstenordnung, und was knüpfte an Aufklärung und 1789 an?'],
              explain: 'Der Gegensatz zwischen fürstlicher Restauration und bürgerlicher Freiheitsbewegung prägte ganz Europa zwischen 1815 und 1848.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zum Ende Napoleons und zum Wiener Kongress.',
              text: 'Im Oktober 1813 erlitt Napoleon in der {{1}} eine vernichtende Niederlage; endgültig geschlagen wurde er am 18. Juni 1815 bei {{2}} durch Wellington und Blücher. Auf dem Wiener Kongress lenkte der österreichische Staatskanzler {{3}} die Neuordnung und schuf im deutschen Raum den lockeren {{4}} aus 39 Staaten.',
              gaps: [['Völkerschlacht bei Leipzig', 'Schlacht bei Leipzig'], ['Waterloo'], ['Metternich', 'Fürst von Metternich', 'Klemens von Metternich'], ['Deutschen Bund', 'Deutscher Bund']],
              distractors: ['Austerlitz', 'Rheinbund'],
              hints: ['Große Schlacht in Sachsen 1813; Ort im heutigen Belgien 1815; österreichischer Diplomat; Staatenbund 1815–1866.'],
              explain: 'Leipzig, Waterloo, Metternich und der Deutsche Bund sind die vier Eckpfeiler der Zeitenwende 1813–1815.',
            },
            {
              type: 'connect',
              afterBite: 1,
              prompt: 'Verknüpfe jeden historischen Ort bzw. Akteur von 1813–1815 mit seiner exakten Rolle!',
              nodes: [
                { id: 'leipzig', label: 'Leipzig (1813)', role: 'Ereignis' },
                { id: 'waterloo', label: 'Waterloo (1815)', role: 'Ereignis' },
                { id: 'metternich', label: 'Fürst von Metternich', role: 'Akteur' },
                { id: 'dbund', label: 'Deutscher Bund', role: 'Ordnung' },
                { id: 'sturz1', label: 'Erste Abdankung & Verbannung nach Elba', role: 'Folge' },
                { id: 'sturz2', label: 'Ende der Hundert Tage & Verbannung nach St. Helena', role: 'Folge' },
                { id: 'kongress', label: 'Architekt von Restauration & Gleichgewicht in Wien', role: 'Folge' },
                { id: 'staaten39', label: 'Lockerer Bund aus 39 souveränen Einzelstaaten', role: 'Folge' },
              ],
              edgeKinds: [{ id: 'fuehrte', label: 'steht für', tone: 'primary' }],
              expected: [
                { from: 'leipzig', to: 'sturz1', kind: 'fuehrte' },
                { from: 'waterloo', to: 'sturz2', kind: 'fuehrte' },
                { from: 'metternich', to: 'kongress', kind: 'fuehrte' },
                { from: 'dbund', to: 'staaten39', kind: 'fuehrte' },
              ],
              hints: ['Leipzig → Elba; Waterloo → St. Helena; Metternich → Wien; Deutscher Bund → 39 Einzelstaaten.'],
              explain: 'Jeder dieser vier Knoten markiert eine zentrale Etappe vom Ende Napoleons bis zur neuen europäischen Ordnung.',
            },
            {
              type: 'case',
              facts: 'Im Juni 1815 feiern die Fürsten in Wien ihren Sieg: Die Bourbonen sitzen wieder auf dem französischen Thron, Napoleon wird nach St. Helena gebracht und der Deutsche Bund schützt die Macht der Monarchen. Doch im linksrheinischen Deutschland gilt der Code Civil weiter, in Preußen sind die Bauern befreit, und Studenten wie Bürger fordern offen Verfassungen.',
              question: 'Beurteile in 5–7 Sätzen: Gelang dem Wiener Kongress 1815 wirklich eine „Rückkehr ins 18. Jahrhundert“ vor 1789 — oder was war durch Aufklärung, Revolution und Napoleon unumkehrbar verändert?',
              rubric: [
                { criterion: 'Würdigt die tatsächlichen Restaurations- und Stabilitätserfolge von 1815 (Dynastien, Gleichgewicht, Pentarchie)', points: 2 },
                { criterion: 'Benennt konkret unumkehrbare Veränderungen (Ende HRR & Feudalismus, Code Civil, Preußische Reformen)', points: 3 },
                { criterion: 'Verbindet das Fortwirken der Ideen von 1789 (Liberalismus, Nationalismus) mit dem Weg bis 1848', points: 3 },
              ],
              solution:
                'Eine echte Rückkehr ins Ancien Régime des 18. Jahrhunderts gelang dem Wiener Kongress nicht. Zwar konnten Metternich und die Großmächte alte Dynastien wieder einsetzen, das Prinzip der Legitimität betonen und über die Pentarchie für Jahrzehnte ein stabiles außenpolitisches Gleichgewicht sichern. Doch die tiefen Umwälzungen seit 1789 waren unumkehrbar: Das alte Heilige Römische Reich mit seinen über 300 Territorien kehrte nicht zurück, Feudalismus und Leibeigenschaft blieben weitgehend beseitigt (in Frankreich, im Rheinland über den Code Civil und in Preußen durch die Reformen ab 1807), und das Bürgertum hatte ein neues politisches Selbstbewusstsein gewonnen. Auch Zensur und Karlsbader Beschlüsse (1819) konnten Liberalismus und Nationalbewegung nicht auslöschen — wie das Hambacher Fest (1832) und die Revolutionen von 1848/49 bewiesen, blieb das Versprechen von Menschenrechten und Verfassung die treibende Kraft Europas.',
              hints: [
                'Unterscheide zwischen dem, was 1815 tatsächlich restauriert wurde, und dem, was nie mehr zurückkehrte (Altes Reich, Feudalismus, alte Denkweise).',
                'Schlage den Bogen über Code Civil / Reformen bis zum Hambacher Fest 1832 und 1848.',
              ],
            },
          ],
        }),
      },
    ],
    test: makeSet('sfrev-st4-test', now, {
      kind: 'general',
      topic: 'Stufentest 4: Napoleon, Code Civil & Wiener Kongress (1799–1815)',
      intro: 'Prüfe dein Abschlusswissen zu Napoleons Herrschaft, dem Code Civil, seinen Feldzügen bis 1812 sowie Leipzig, Waterloo und dem Wiener Kongress.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes historische Faktum der passenden Phase der Jahre 1799–1848 zu.',
          groups: ['Aufstieg & Code Civil (1799–1804)', 'Imperium & Kriege (1805–1812)', 'Sturz & Wiener Ordnung (1813–1848)'],
          items: [
            { text: '18. Brumaire, Plebiszite, Konkordat & Kaiserkrönung', group: 0 },
            { text: 'Rechtsgleichheit, Zivilehe, aber Rückschritt für Frauenrechte', group: 0 },
            { text: 'Trafalgar, Austerlitz, Rheinbund & Ende des HRR (1806)', group: 1 },
            { text: 'Kontinentalsperre, Spanischer Guerillakrieg & Russlandfeldzug', group: 1 },
            { text: 'Völkerschlacht bei Leipzig, Elba & Waterloo (St. Helena)', group: 2 },
            { text: 'Metternich, Deutscher Bund, Karlsbader Beschlüsse & 1848', group: 2 },
          ],
          hints: ['Innenpolitik bis 1804 → Kriegsexpansion 1805–1812 → Sturz & Nachkriegsordnung ab 1813.'],
        },
        {
          type: 'order',
          prompt: 'Ordne diese fünf Schlüsselereignisse zwischen 1799 und 1815 chronologisch.',
          items: [
            'Staatsstreich Napoleons gegen das Direktorium (1799)',
            'Verkündung des Code Civil und Kaiserkrönung (1804)',
            'Ende des Heiligen Römischen Reiches & Kontinentalsperre (1806)',
            'Katastrophe des Russlandfeldzugs (1812)',
            'Schlacht bei Waterloo & Abschluss des Wiener Kongresses (1815)',
          ],
          hints: ['1799 → 1804 → 1806 → 1812 → 1815.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei Schlüsselbegriffe aus Stufe 4.',
          text: '1804 verkündete Napoleon sein bürgerliches Gesetzbuch, den {{1}}. Zwei Jahre später, am 6. August {{2}}, legte Franz II. die Krone des Heiligen Römischen Reiches nieder. Auf dem Wiener Kongress schufen die Großmächte unter {{3}} eine Gleichgewichts- und Restaurationsordnung.',
          gaps: [['Code Civil', 'Code Napoléon', 'Code Napoleon'], ['1806'], ['Metternich', 'Fürst von Metternich', 'Klemens von Metternich']],
          distractors: ['Ballhausschwur', '1793'],
          hints: ['Napoleons Gesetzbuch; Jahr des Rheinbunds; österreichischer Staatskanzler.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den sachlichen Fehler in dieser Abschluss-Zusammenfassung!',
          steps: [
            'Die Seeschlacht bei Trafalgar (1805) sicherte Großbritannien die unangefochtene Seeherrschaft.',
            'Im Russlandfeldzug 1812 zerbrach Napoleons Grande Armée an verbrannter Erde, Nachschubmangel und eisigem Winter.',
            'Auf dem Wiener Kongress 1815 gründeten die europäischen Fürsten sofort eine geeinte demokratische Deutsche Republik mit allgemeinem Wahlrecht.',
          ],
          errorIndex: 2,
          fixes: [
            'Der Wiener Kongress setzte auf **Restauration und Legitimität** und schuf für Deutschland nur den lockeren **Deutschen Bund aus 39 Fürstenstaaten** — ohne Nationalstaat und ohne Demokratie!',
            'Trafalgar fand 1815 in Russland statt.',
            'Napoleon kehrte 1812 ohne Verluste aus Moskau zurück.',
          ],
          correctFix: 0,
          hints: ['Was war das tatsächliche Ergebnis des Wiener Kongresses für Deutschland?'],
        },
        {
          type: 'multi',
          prompt: 'Welche langfristigen Folgen der Epoche 1700–1815 prägen Europa bis in die Gegenwart?',
          options: [
            'Menschenrechte, Rechtsgleichheit und Gewaltenteilung als Fundament demokratischer Verfassungen',
            'Modernes bürgerliches Zivilrecht nach dem Vorbild des Code Civil',
            'Das dauerhafte Ende der mittelalterlichen Stände- und Feudalordnung in West- und Mitteleuropa',
            'Die weltweite Rückkehr zum unbeschränkten absolutistischen Gottesgnadentum',
          ],
          correct: [0, 1, 2],
          hints: ['Welche Option wurde durch Aufklärung und Revolution dauerhaft überwunden?'],
        },
      ],
    }),
    project: {
      title: 'Epochen-Bilanz 1700–1815: Vom Untertan zum Staatsbürger?',
      brief: 'Ziehe eine fundierte Gesamtbilanz über das Jahrhundert des Umbruchs (ca. 16–20 Sätze): Verfolge den Weg vom absolutistischen Untertan unter Ludwig XIV. über Aufklärung, 1789, Terreur und Napoleon bis zum Wiener Kongress 1815.',
      steps: [
        'Ausgangspunkt (Ancien Régime & Aufklärung): Skizziere das alte Ständesystem und den gedanklichen Gegenentwurf von Kant, Montesquieu, Rousseau und Voltaire.',
        'Durchbruch und Grenzen (1789–1791): Erkläre die Bedeutung von Ballhausschwur, Bastille, 4. August und Menschenrechten — samt Olympe de Gouges’ Kritik.',
        'Absturz und Ambivalenz (1793–1812): Zeige, warum die Revolution in die Terreur abglitt und warum Napoleon gleichzeitig Bewahrer (Code Civil) und Zerstörer (Zensur, Kriege) war.',
        'Gesamtfazit ab 1815: Beurteile, warum der Wiener Kongress das Rad nicht zurückdrehen konnte und wie die Linie von 1789 bis 1848 (und heute) weiterläuft.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Klarer Kontrast zwischen Ancien Régime und Aufklärung (mit konkreten Denkern/Begriffen)', points: 2 },
        { criterion: 'Präzise Einordnung von 1789 (Verfassung, Feudalismus-Ende, Menschenrechte & Ausgrenzungen)', points: 3 },
        { criterion: 'Differenzierte Analyse von Terreur (Robespierre) und Napoleons Doppelrolle (Code Civil vs. Autokratie)', points: 3 },
        { criterion: 'Überzeugende Gesamtbilanz zum Wiener Kongress 1815 und dem langfristigen Erbe bis 1848/heute', points: 2 },
      ],
      solution:
        'Zwischen 1700 und 1815 vollzog Europa einen der tiefsten Umbrüche der Weltgeschichte — den mühsamen, oft widersprüchlichen Weg vom Untertan zum Staatsbürger. Im Ancien Régime herrschte der König aus Gottesgnadentum über eine starre Ständepyramide, in der 2 % Privilegierte (Klerus und Adel) Steuerfreiheit und Ämter genossen, während 98 % im Dritten Stand den Staat trugen. Gegen diese Ordnung formulierte die Aufklärung (Kant, Montesquieu, Rousseau, Voltaire) das Gegenprogramm aus Vernunft, Gewaltenteilung, Volkssouveränität und Toleranz. Als 1788/89 das amerikanische Vorbild (1776), Staatsbankrott und Hungerkrise zusammentrafen, sprengten Ballhausschwur, Bastillesturm, Abschaffung des Feudalismus (4. August) und die Erklärung der Menschen- und Bürgerrechte (26. August 1789) die alte Welt — auch wenn Zensuswahlrecht, Sklaverei und der Ausschluss der Frauen (den Olympe de Gouges 1791 mutig anprangerte) tiefe Lücken offenließen. Im Druck von Varennes, Koalitionskriegen und Bürgerkrieg schlug der Freiheitsaufbruch 1793/94 in die diktatorische Terreur Robespierres um, bis der 9. Thermidor dem Staatsterror ein Ende setzte. Napoleon Bonaparte sicherte ab 1799 zwar bürgerliche Rechtsgleichheit und das Ende des Feudalismus im Code Civil (1804) und fegte 1806 das alte Heilige Römische Reich hinweg — zerstörte aber Pressefreiheit und Frauenrechte und überdehnte sein Imperium bis in die Katastrophe von 1812 und die Niederlagen bei Leipzig (1813) und Waterloo (1815). Obwohl Metternichs Wiener Kongress 1815 Restauration und Fürstenmacht beschwor, blieben Feudalismus und Absolutismus langfristig gebrochen: Das Erbe von 1789 trieb Liberalismus und Nationalbewegung bis 1848 — und lebt heute in unseren Grundrechten und Verfassungen weiter.',
    },
  };

  return {
    id: 'starter-french-rev',
    starterVersion: STARTER_VERSION,
    topic: 'Aufklärung, Französische Revolution & Napoleon (1700–1815)',
    title: 'Aufklärung, Französische Revolution & Napoleon (1700–1815)',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 3,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Weltgeografie, Geschichte & Geopolitik', why: 'Europas Grenzen, Weltgeschichte und globale Machtverschiebungen bis heute verbinden' },
      { title: 'Wirtschaft & Recht', why: 'Eigentumsrechte, Zivilrecht (Code Civil/BGB) und moderne Staatsfinanzen vertiefen' },
    ],
    plan: {
      approach: 'In 4 Stufen mit 12 interaktiven Lektionen erlebst du den großen Systemwechsel von Ludwig XIV. über die Denker der Aufklärung, das Revolutionsjahr 1789, Republik und Terreur bis zu Napoleon, Code Civil und dem Wiener Kongress 1815 — komplett offline mit Quellen-Sezierer (Annotate), historischem Dilemma, interaktiven Zeitleisten und Europakarten.',
      duration: 'ca. 3–4 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
