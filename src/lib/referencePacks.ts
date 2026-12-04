/**
 * Offline Reference Packs (Phase 3 of Merkora Add-ons):
 * - DE / CH / AT Key Exam Law Norms (BGB, StGB, GG, HGB, ZGB, OR, ABGB)
 * - Multilingual Study Dictionary (DE <-> EN / FR / ES / IT) with IPA & example sentences
 * Pure & Node-safe – tested in scripts/test-srs.mts.
 */

export type LawCountry = 'DE' | 'CH' | 'AT';

export type LawNorm = {
  id: string;
  country: LawCountry;
  code: 'BGB' | 'StGB' | 'GG' | 'HGB' | 'ZGB' | 'OR' | 'ABGB';
  section: string;
  title: string;
  text: string;
  tags: string[];
  examTip: string;
};

export type DictEntry = {
  id: string;
  de: string;
  en: string;
  fr: string;
  es: string;
  it: string;
  pos: 'Nomen' | 'Verb' | 'Adj.' | 'Phrase';
  ipaEn?: string;
  exampleDe: string;
  exampleEn: string;
};

export const LAW_CODES: LawNorm[] = [
  // ---- DE: BGB ----
  {
    id: 'bgb-119',
    country: 'DE',
    code: 'BGB',
    section: '§ 119',
    title: 'Anfechtbarkeit wegen Irrtums',
    text: '(1) Wer bei der Abgabe einer Willenserklärung über deren Inhalt im Irrtum war oder eine Erklärung dieses Inhalts überhaupt nicht abgeben wollte, kann die Erklärung anfechten, wenn anzunehmen ist, dass er sie bei Kenntnis der Sachlage und bei verständiger Würdigung des Falles nicht abgegeben haben würde. (2) Als Irrtum über den Inhalt der Erklärung gilt auch der Irrtum über solche Eigenschaften der Person oder der Sache, die im Verkehr als wesentlich angesehen werden.',
    tags: ['irrtum', 'anfechtung', 'inhaltsirrtum', 'erklärungsirrtum', 'eigenschaftsirrtum'],
    examTip: 'Dreiteilung merken: Inhaltsirrtum (Abs. 1 Alt. 1), Erklärungsirrtum/Vertippen (Abs. 1 Alt. 2), Eigenschaftsirrtum (Abs. 2). Schadensersatz nach § 122 prüfen!',
  },
  {
    id: 'bgb-123',
    country: 'DE',
    code: 'BGB',
    section: '§ 123',
    title: 'Anfechtbarkeit wegen Täuschung oder Drohung',
    text: '(1) Wer zur Abgabe einer Willenserklärung durch arglistige Täuschung oder widerrechtlich durch Drohung bestimmt worden ist, kann die Erklärung anfechten.',
    tags: ['täuschung', 'drohung', 'anfechtung', 'arglist'],
    examTip: 'Frist beträgt 1 Jahr (§ 124 BGB) statt unverzüglich (§ 121 BGB). Kein Ersatz nach § 122 BGB!',
  },
  {
    id: 'bgb-145',
    country: 'DE',
    code: 'BGB',
    section: '§ 145',
    title: 'Bindung an den Antrag',
    text: 'Wer einem anderen die Schließung eines Vertrags anträgt, ist an den Antrag gebunden, es sei denn, dass er die Gebundenheit ausgeschlossen hat.',
    tags: ['vertrag', 'antrag', 'angebot', 'bindungsfrist', 'invitatio'],
    examTip: 'Abgrenzen von „invitatio ad offerendum“ (Schaufenster, Katalog, Online-Shop ohne Rechtsbindungswillen).',
  },
  {
    id: 'bgb-147',
    country: 'DE',
    code: 'BGB',
    section: '§ 147',
    title: 'Annahmefrist',
    text: '(1) Der einem Anwesenden gemachte Antrag kann nur sofort angenommen werden. Dies gilt auch von einem mittels Fernsprechers von Person zu Person gemachten Antrag. (2) Der einem Abwesenden gemachte Antrag kann nur bis zu dem Zeitpunkt angenommen werden, in welchem der Antragende den Eingang der Antwort unter regelmäßigen Umständen erwarten darf.',
    tags: ['annahme', 'frist', 'anwesende', 'abwesende', 'vertragsschluss'],
    examTip: 'Verspätete Annahme gilt nach § 150 I BGB als neuer Antrag.',
  },
  {
    id: 'bgb-280',
    country: 'DE',
    code: 'BGB',
    section: '§ 280',
    title: 'Schadensersatz wegen Pflichtverletzung',
    text: '(1) Verletzt der Schuldner eine Pflicht aus dem Schuldverhältnis, so kann der Gläubiger Ersatz des hierdurch entstehenden Schadens verlangen. Dies gilt nicht, wenn der Schuldner die Pflichtverletzung nicht zu vertreten hat.',
    tags: ['schadensersatz', 'pflichtverletzung', 'leistungsstörung', 'vertretenmüssen'],
    examTip: 'Zentrale Generalnorm des Schuldrechts: 1. Schuldverhältnis · 2. Pflichtverletzung · 3. Vertretenmüssen (wird nach Abs. 1 S. 2 vermutet!) · 4. Schaden.',
  },
  {
    id: 'bgb-323',
    country: 'DE',
    code: 'BGB',
    section: '§ 323',
    title: 'Rücktritt wegen nicht oder nicht vertragsgemäß erbrachter Leistung',
    text: '(1) Erbringt bei einem gegenseitigen Vertrag der Schuldner eine fällige Leistung nicht oder nicht vertragsgemäß, so kann der Gläubiger, wenn er dem Schuldner erfolglos eine angemessene Frist zur Leistung oder Nacherfüllung bestimmt hat, vom Vertrag zurücktreten.',
    tags: ['rücktritt', 'nachfrist', 'mangel', 'kaufrecht', 'nacherfüllung'],
    examTip: 'Verschulden ist für den Rücktritt (anders als bei § 280) NICHT erforderlich!',
  },
  {
    id: 'bgb-433',
    country: 'DE',
    code: 'BGB',
    section: '§ 433',
    title: 'Vertragstypische Pflichten beim Kaufvertrag',
    text: '(1) Durch den Kaufvertrag wird der Verkäufer einer Sache verpflichtet, dem Käufer die Sache zu übergeben und das Eigentum an der Sache zu verschaffen. Der Verkäufer hat dem Käufer die Sache frei von Sach- und Rechtsmängeln zu verschaffen. (2) Der Käufer ist verpflichtet, dem Verkäufer den vereinbarten Kaufpreis zu zahlen und die gekaufte Sache abzunehmen.',
    tags: ['kaufvertrag', 'kaufpreis', 'übereignung', 'kaufrecht'],
    examTip: 'Trennungsprinzip: § 433 BGB begründet nur die Verpflichtung; das Eigentum geht erst über § 929 S. 1 BGB über!',
  },
  {
    id: 'bgb-434',
    country: 'DE',
    code: 'BGB',
    section: '§ 434',
    title: 'Sachmangel',
    text: '(1) Die Sache ist frei von Sachmängeln, wenn sie bei Gefahrübergang den subjektiven Anforderungen, den objektiven Anforderungen und den Montageanforderungen dieser Vorschrift entspricht.',
    tags: ['sachmangel', 'gefahrübergang', 'beschaffenheit', 'kaufrecht'],
    examTip: 'Seit Kaufrechtsreform 2022 müssen subjektive UND objektive Anforderungen kumulativ vorliegen (vorbehaltlich wirksamer negativer Beschaffenheitsvereinbarung).',
  },
  {
    id: 'bgb-437',
    country: 'DE',
    code: 'BGB',
    section: '§ 437',
    title: 'Rechte des Käufers bei Mängeln',
    text: 'Ist die Sache mangelhaft, kann der Käufer, wenn die Voraussetzungen der folgenden Vorschriften vorliegen: 1. nach § 439 Nacherfüllung verlangen, 2. nach den §§ 440, 323 und 326 Abs. 5 von dem Vertrag zurücktreten oder nach § 441 den Kaufpreis mindern und 3. nach den §§ 440, 280, 281, 283 und 311a Schadensersatz verlangen.',
    tags: ['mängelrechte', 'nacherfüllung', 'minderung', 'rücktritt', 'schadensersatz'],
    examTip: 'Reihenfolge beachten: Nr. 1 (Nacherfüllung) hat Vorrang vor Nr. 2 & Nr. 3!',
  },
  {
    id: 'bgb-812',
    country: 'DE',
    code: 'BGB',
    section: '§ 812',
    title: 'Herausgabeanspruch (Ungerechtfertigte Bereicherung)',
    text: '(1) Wer durch die Leistung eines anderen oder in sonstiger Weise auf dessen Kosten etwas ohne rechtlichen Grund erlangt, ist ihm zur Herausgabe verpflichtet.',
    tags: ['bereicherungsrecht', 'leistungskondiktion', 'rechtsgrund', 'abstraktionsprinzip'],
    examTip: 'Rückabwicklung nach Anfechtung oder nichtigem Vertrag: „etwas erlangt“ (Eigentum/Besitz) + „durch Leistung“ + „ohne Rechtsgrund“ (§ 142 I).',
  },
  {
    id: 'bgb-823',
    country: 'DE',
    code: 'BGB',
    section: '§ 823',
    title: 'Schadensersatzpflicht (Deliktsrecht)',
    text: '(1) Wer vorsätzlich oder fahrlässig das Leben, den Körper, die Gesundheit, die Freiheit, das Eigentum oder ein sonstiges Recht eines anderen widerrechtlich verletzt, ist dem anderen zum Ersatz des daraus entstehenden Schadens verpflichtet.',
    tags: ['delikt', 'unerlaubte handlung', 'rechtsgut', 'fahrlässigkeit', 'schaden'],
    examTip: 'Reine Vermögensschäden sind in Abs. 1 NICHT geschützt (nur über § 823 II mit Schutzgesetz oder § 826 BGB)!',
  },
  {
    id: 'bgb-985',
    country: 'DE',
    code: 'BGB',
    section: '§ 985',
    title: 'Herausgabeanspruch des Eigentümers',
    text: 'Der Eigentümer kann von dem Besitzer die Herausgabe der Sache verlangen.',
    tags: ['sachenrecht', 'vindikation', 'eigentümer', 'besitzer', 'ebv'],
    examTip: 'Drei-Schritt: 1. Anspruchsteller = Eigentümer · 2. Anspruchsgegner = Besitzer · 3. Kein Recht zum Besitz (§ 986 BGB).',
  },

  // ---- DE: StGB ----
  {
    id: 'stgb-32',
    country: 'DE',
    code: 'StGB',
    section: '§ 32',
    title: 'Notwehr',
    text: '(1) Wer eine Tat begeht, die durch Notwehr geboten ist, handelt nicht rechtswidrig. (2) Notwehr ist die Verteidigung, die erforderlich ist, um einen gegenwärtigen rechtswidrigen Angriff von sich oder einem anderen abzuwenden.',
    tags: ['notwehr', 'rechtfertigung', 'angriff', 'erforderlichkeit'],
    examTip: 'Bei § 32 gibt es grundsätzlich KEINE allgemeine Verhältnismäßigkeitsprüfung („Das Recht braucht dem Unrecht nicht zu weichen“), nur krasse Missverhältnisse über „Gebotenheit“ einschränken.',
  },
  {
    id: 'stgb-34',
    country: 'DE',
    code: 'StGB',
    section: '§ 34',
    title: 'Rechtfertigender Notstand',
    text: 'Wer in einer gegenwärtigen, nicht anders abwendbaren Gefahr für Leben, Leib, Freiheit, Ehre, Eigentum oder ein anderes Rechtsgut eine Tat begeht, um die Gefahr von sich oder einem anderen abzuwenden, handelt nicht rechtswidrig, wenn bei Abwägung der widerstreitenden Interessen das geschützte Interesse das beeinträchtigte wesentlich überwiegt.',
    tags: ['notstand', 'gefahr', 'interessenabwägung', 'rechtfertigung'],
    examTip: 'Im Gegensatz zur Notwehr (§ 32) richtet sich § 34 oft gegen Unbeteiligte → daher „wesentliches Überwiegen“ erforderlich!',
  },
  {
    id: 'stgb-223',
    country: 'DE',
    code: 'StGB',
    section: '§ 223',
    title: 'Körperverletzung',
    text: '(1) Wer eine andere Person körperlich misshandelt oder an der Gesundheit schädigt, wird mit Freiheitsstrafe bis zu fünf Jahren oder mit Geldstrafe bestraft.',
    tags: ['körperverletzung', 'misshandlung', 'gesundheitsschädigung', 'strafrecht'],
    examTip: 'Ärztlicher Heileingriff erfüllt tatbestandlich § 223 (str., h.M. Rspr.), wird aber durch wirksame Einwilligung (§ 228 StGB) gerechtfertigt.',
  },
  {
    id: 'stgb-242',
    country: 'DE',
    code: 'StGB',
    section: '§ 242',
    title: 'Diebstahl',
    text: '(1) Wer eine fremde bewegliche Sache einem anderen in der Absicht wegnimmt, die Sache sich oder einem Dritten rechtswidrig zuzueignen, wird mit Freiheitsstrafe bis zu fünf Jahren oder mit Geldstrafe bestraft.',
    tags: ['diebstahl', 'wegnahme', 'gewahrsam', 'zueignungsabsicht'],
    examTip: 'Wegnahme = Bruch fremden und Begründung neuen, nicht notwendig tätereigenen Gewahrsams.',
  },
  {
    id: 'stgb-263',
    country: 'DE',
    code: 'StGB',
    section: '§ 263',
    title: 'Betrug',
    text: '(1) Wer in der Absicht, sich oder einem Dritten einen rechtswidrigen Vermögensvorteil zu verschaffen, das Vermögen eines anderen dadurch beschädigt, dass er durch Vorspiegelung falscher oder durch Entstellung oder Unterdrückung wahrer Tatsachen einen Irrtum erregt oder unterhält, wird bestraft.',
    tags: ['betrug', 'täuschung', 'irrtum', 'vermögensverfügung', 'schaden'],
    examTip: 'Kausalkette: Täuschung → Irrtum → Vermögensverfügung (ungeschrieben!) → Vermögensschaden + Bereicherungsabsicht.',
  },

  // ---- DE: GG & HGB ----
  {
    id: 'gg-1',
    country: 'DE',
    code: 'GG',
    section: 'Art. 1',
    title: 'Menschenwürde · Grundrechtsbindung',
    text: '(1) Die Würde des Menschen ist unantastbar. Sie zu achten und zu schützen ist Verpflichtung aller staatlichen Gewalt. (3) Die nachfolgenden Grundrechte binden Gesetzgebung, vollziehende Gewalt und Rechtsprechung als unmittelbar geltendes Recht.',
    tags: ['grundrechte', 'menschenwürde', 'verfassung', 'staatsrecht'],
    examTip: 'Objektformel des BVerfG: Der Mensch darf nie zum bloßen Objekt staatlichen Handelns gemacht werden.',
  },
  {
    id: 'gg-5',
    country: 'DE',
    code: 'GG',
    section: 'Art. 5',
    title: 'Meinungs-, Informations-, Presse- & Wissenschaftsfreiheit',
    text: '(1) Jeder hat das Recht, seine Meinung in Wort, Schrift und Bild frei zu äußern und zu verbreiten und sich aus allgemein zugänglichen Quellen ungehindert zu unterrichten. Eine Zensur findet nicht statt. (2) Diese Rechte finden ihre Schranken in den Vorschriften der allgemeinen Gesetze.',
    tags: ['meinungsfreiheit', 'pressefreiheit', 'schranken', 'grundrecht'],
    examTip: 'Schutzbereich trennt Werturteil (Meinung, geschützt) und Tatsachenbehauptung (nur geschützt, soweit nicht erwiesen unwahr).',
  },
  {
    id: 'hgb-377',
    country: 'DE',
    code: 'HGB',
    section: '§ 377',
    title: 'Untersuchungs- und Rügeobliegenheit (Handelskauf)',
    text: '(1) Ist der Kauf für beide Teile ein Handelsgeschäft, so hat der Käufer die Ware unverzüglich nach der Ablieferung durch den Verkäufer, soweit dies nach ordnungsmäßigem Geschäftsgange tunlich ist, zu untersuchen und, wenn sich ein Mangel zeigt, dem Verkäufer unverzüglich Anzeige zu machen. (2) Unterlässt der Käufer die Anzeige, so gilt die Ware als genehmigt.',
    tags: ['handelsrecht', 'rügepflicht', 'handelskauf', 'kaufmann'],
    examTip: 'Wichtig für Klausuren: Beiderseitiges Handelsgeschäft (§ 343 HGB)! Bei Nichtrüge verliert Käufer alle Mängelrechte (§ 437 BGB).',
  },

  // ---- CH: OR & ZGB ----
  {
    id: 'or-1',
    country: 'CH',
    code: 'OR',
    section: 'Art. 1',
    title: 'Abschluss des Vertrages (Schweizer OR)',
    text: 'Zum Abschlusse eines Vertrages ist die übereinstimmende gegenseitige Willensäusserung der Parteien erforderlich. Sie kann eine ausdrückliche oder stillschweigende sein.',
    tags: ['schweiz', 'or', 'vertrag', 'konsens', 'antrag', 'annahme'],
    examTip: 'Im Schweizer Recht prüft man Konsens (natürlicher vs. normativer nach Vertrauensprinzip) direkt über Art. 1 OR.',
  },
  {
    id: 'or-41',
    country: 'CH',
    code: 'OR',
    section: 'Art. 41',
    title: 'Haftung aus unerlaubter Handlung',
    text: 'Wer einem andern widerrechtlich Schaden zufügt, sei es mit Absicht, sei es aus Fahrlässigkeit, wird ihm zum Ersatze verpflichtet.',
    tags: ['schweiz', 'or', 'delikt', 'schadenersatz', 'widerrechtlichkeit'],
    examTip: 'Vier Voraussetzungen: 1. Schaden · 2. Natürlicher & adäquater Kausalzusammenhang · 3. Widerrechtlichkeit · 4. Verschulden.',
  },
  {
    id: 'or-97',
    country: 'CH',
    code: 'OR',
    section: 'Art. 97',
    title: 'Nichterfüllung / Schlechterfüllung im Vertrag',
    text: 'Kann die Erfüllung der Verbindlichkeit überhaupt nicht oder nicht gehörig bewirkt werden, so hat der Schuldner für den daraus entstehenden Schaden Ersatz zu leisten, sofern er nicht beweist, dass ihm keinerlei Verschulden zur Last falle.',
    tags: ['schweiz', 'or', 'vertragsverletzung', 'schadenersatz', 'exkulpation'],
    examTip: 'Anders als bei Art. 41 OR wird das Verschulden bei Art. 97 OR vermutet (Beweislastumkehr)!',
  },
  {
    id: 'or-107',
    country: 'CH',
    code: 'OR',
    section: 'Art. 107',
    title: 'Schuldnerverzug: Fristansetzung & Rücktritt',
    text: 'Befindet sich der Schuldner bei zweiseitigen Verträgen im Verzuge, so ist der Gläubiger berechtigt, ihm eine angemessene Frist zur nachträglichen Erfüllung anzusetzen oder ansetzen zu lassen. Wird auch bis zum Ablaufe dieser Frist nicht erfüllt, so kann der Gläubiger auf Erfüllung klagen oder auf die nachträgliche Leistung verzichten und vom Vertrage zurücktreten.',
    tags: ['schweiz', 'or', 'verzug', 'nachfrist', 'rücktritt'],
    examTip: 'Wahlrechte nach erfolgloser Nachfrist (Art. 107 II): Erfüllung+Verspätungsschaden ODER Verzicht+positives Interesse ODER Rücktritt+negatives Interesse.',
  },
  {
    id: 'zgb-2',
    country: 'CH',
    code: 'ZGB',
    section: 'Art. 2',
    title: 'Handeln nach Treu und Glauben',
    text: '(1) Jedermann hat in der Ausübung seiner Rechte und in der Erfüllung seiner Pflichten nach Treu und Glauben zu handeln. (2) Der offenbare Missbrauch eines Rechtes findet keinen Rechtsschutz.',
    tags: ['schweiz', 'zgb', 'treu und glauben', 'rechtsmissbrauch'],
    examTip: 'Art. 2 ZGB ist das Fundament der gesamten Schweizer Rechtsordnung (u. a. Vertrauensprinzip & Culpa in contrahendo).',
  },

  // ---- AT: ABGB ----
  {
    id: 'abgb-861',
    country: 'AT',
    code: 'ABGB',
    section: '§ 861',
    title: 'Vertragsschluss (Österreichisches ABGB)',
    text: 'Wer sich erklärt, dass er jemandem sein Recht übertragen, ihm etwas gestatten oder leisten wolle, macht ein Versprechen; nimmt der andere Teil das Versprechen gültig an, so kommt durch den übereinstimmenden Willen beider Teile ein Vertrag zustande.',
    tags: ['österreich', 'abgb', 'vertrag', 'anbot', 'annahme'],
    examTip: 'Im ABGB unterscheidet man Titel (§ 861 Vertrag) und Modus (Übergabe/Eintragung) für den Eigentumserwerb (§ 425 ABGB).',
  },
  {
    id: 'abgb-1295',
    country: 'AT',
    code: 'ABGB',
    section: '§ 1295',
    title: 'Schadenersatzpflicht (Ex contractu & Ex delicto)',
    text: '(1) Jedermann ist berechtigt, von dem Beschädiger den Ersatz des Schadens, welchen dieser ihm aus Verschulden zugefügt hat, zu fordern; der Schade mag durch Übertretung einer Vertragspflicht oder ohne Beziehung auf einen Vertrag verursacht worden sein.',
    tags: ['österreich', 'abgb', 'schadenersatz', 'verschulden', 'delikt'],
    examTip: '§ 1295 I ABGB erfasst sowohl vertraglichen als auch deliktischen Schadenersatz einheitlich! Rechtswidrigkeitszusammenhang mitprüfen.',
  },
];

export const DICT_ENTRIES: DictEntry[] = [
  { id: 'd-01', de: 'die Hypothese', en: 'hypothesis', fr: 'l’hypothèse (f.)', es: 'la hipótesis', it: 'l’ipotesi (f.)', pos: 'Nomen', ipaEn: '/haɪˈpɒθəsɪs/', exampleDe: 'Wir testen die Hypothese im Experiment.', exampleEn: 'We test the hypothesis in the experiment.' },
  { id: 'd-02', de: 'beweisen', en: 'to prove', fr: 'prouver', es: 'demostrar / probar', it: 'dimostrare', pos: 'Verb', ipaEn: '/tuː pruːv/', exampleDe: 'Kannst du diesen Satz beweisen?', exampleEn: 'Can you prove this theorem?' },
  { id: 'd-03', de: 'vergleichen', en: 'to compare', fr: 'comparer', es: 'comparar', it: 'confrontare', pos: 'Verb', ipaEn: '/tuː kəmˈpeə/', exampleDe: 'Vergleiche beide Messwerte.', exampleEn: 'Compare both measurements.' },
  { id: 'd-04', de: 'die Ursache', en: 'cause', fr: 'la cause', es: 'la causa', it: 'la causa', pos: 'Nomen', ipaEn: '/kɔːz/', exampleDe: 'Die Ursache ist noch unklar.', exampleEn: 'The cause is still unclear.' },
  { id: 'd-05', de: 'die Auswirkung / Folge', en: 'impact / consequence', fr: 'la conséquence', es: 'la consecuencia', it: 'la conseguenza', pos: 'Nomen', ipaEn: '/ˈɪmpækt/', exampleDe: 'Das hat große Auswirkungen.', exampleEn: 'This has a major impact.' },
  { id: 'd-06', de: 'nachhaltig', en: 'sustainable', fr: 'durable', es: 'sostenible', it: 'sostenibile', pos: 'Adj.', ipaEn: '/səˈsteɪnəbl/', exampleDe: 'Nachhaltiges Lernen braucht Pausen.', exampleEn: 'Sustainable learning needs breaks.' },
  { id: 'd-07', de: 'die Gleichung', en: 'equation', fr: 'l’équation (f.)', es: 'la ecuación', it: 'l’equazione (f.)', pos: 'Nomen', ipaEn: '/ɪˈkweɪʒn/', exampleDe: 'Löse die Gleichung nach x auf.', exampleEn: 'Solve the equation for x.' },
  { id: 'd-08', de: 'der Durchschnitt', en: 'average / mean', fr: 'la moyenne', es: 'el promedio', it: 'la media', pos: 'Nomen', ipaEn: '/ˈævərɪdʒ/', exampleDe: 'Der Notendurchschnitt liegt bei 2,1.', exampleEn: 'The grade point average is 2.1.' },
  { id: 'd-09', de: 'die Zelle', en: 'cell', fr: 'la cellule', es: 'la célula', it: 'la cellula', pos: 'Nomen', ipaEn: '/sel/', exampleDe: 'Jede Zelle besitzt eine Membran.', exampleEn: 'Every cell has a membrane.' },
  { id: 'd-10', de: 'der Stoffwechsel', en: 'metabolism', fr: 'le métabolisme', es: 'el metabolismo', it: 'il metabolismo', pos: 'Nomen', ipaEn: '/məˈtæbəlɪzəm/', exampleDe: 'Enzyme steuern den Stoffwechsel.', exampleEn: 'Enzymes regulate metabolism.' },
  { id: 'd-11', de: 'die Atmung', en: 'respiration / breathing', fr: 'la respiration', es: 'la respiración', it: 'la respirazione', pos: 'Nomen', ipaEn: '/ˌrespəˈreɪʃn/', exampleDe: 'Die Atmung ist ruhig und regelmäßig.', exampleEn: 'Breathing is calm and regular.' },
  { id: 'd-12', de: 'der Blutdruck', en: 'blood pressure', fr: 'la tension artérielle', es: 'la presión arterial', it: 'la pressione sanguigna', pos: 'Nomen', ipaEn: '/blʌd ˈpreʃə/', exampleDe: 'Bitte messen Sie den Blutdruck.', exampleEn: 'Please measure the blood pressure.' },
  { id: 'd-13', de: 'der Vertrag', en: 'contract', fr: 'le contrat', es: 'el contrato', it: 'il contratto', pos: 'Nomen', ipaEn: '/ˈkɒntrækt/', exampleDe: 'Beide Parteien unterschreiben den Vertrag.', exampleEn: 'Both parties sign the contract.' },
  { id: 'd-14', de: 'die Haftung', en: 'liability', fr: 'la responsabilité', es: 'la responsabilidad', it: 'la responsabilità', pos: 'Nomen', ipaEn: '/ˌlaɪəˈbɪləti/', exampleDe: 'Die Haftung bei Fahrlässigkeit greift.', exampleEn: 'Liability for negligence applies.' },
  { id: 'd-15', de: 'die Frist', en: 'deadline', fr: 'le délai', es: 'el plazo', it: 'la scadenza', pos: 'Nomen', ipaEn: '/ˈdedlaɪn/', exampleDe: 'Die Frist endet am Freitag.', exampleEn: 'The deadline ends on Friday.' },
  { id: 'd-16', de: 'die Mehrwertsteuer', en: 'VAT / value-added tax', fr: 'la TVA', es: 'el IVA', it: 'l’IVA (f.)', pos: 'Nomen', ipaEn: '/viː eɪ tiː/', exampleDe: 'Preise inklusive Mehrwertsteuer.', exampleEn: 'Prices include VAT.' },
  { id: 'd-17', de: 'die Nachfrage', en: 'demand', fr: 'la demande', es: 'la demanda', it: 'la domanda', pos: 'Nomen', ipaEn: '/dɪˈmɑːnd/', exampleDe: 'Angebot und Nachfrage bestimmen den Preis.', exampleEn: 'Supply and demand set the price.' },
  { id: 'd-18', de: 'das Angebot', en: 'supply / offer', fr: 'l’offre (f.)', es: 'la oferta', it: 'l’offerta (f.)', pos: 'Nomen', ipaEn: '/səˈplaɪ/', exampleDe: 'Das Angebot steigt im Sommer.', exampleEn: 'Supply rises in summer.' },
  { id: 'd-19', de: 'der Algorithmus', en: 'algorithm', fr: 'l’algorithme (m.)', es: 'el algoritmo', it: 'l’algoritmo', pos: 'Nomen', ipaEn: '/ˈælɡərɪðəm/', exampleDe: 'Der Algorithmus läuft in O(n log n).', exampleEn: 'The algorithm runs in O(n log n).' },
  { id: 'd-20', de: 'die Verschlüsselung', en: 'encryption', fr: 'le chiffrement', es: 'el cifrado', it: 'la crittografia', pos: 'Nomen', ipaEn: '/ɪnˈkrɪpʃn/', exampleDe: 'Ende-zu-Ende-Verschlüsselung schützt Daten.', exampleEn: 'End-to-end encryption protects data.' },
  { id: 'd-21', de: 'der Fehler (Code)', en: 'bug / error', fr: 'l’erreur (f.) / bogue', es: 'el error / fallo', it: 'l’errore (m.)', pos: 'Nomen', ipaEn: '/bʌɡ/', exampleDe: 'Wir haben den Fehler im Log gefunden.', exampleEn: 'We found the bug in the log.' },
  { id: 'd-22', de: 'bestätigen', en: 'to confirm', fr: 'confirmer', es: 'confirmar', it: 'confermare', pos: 'Verb', ipaEn: '/kənˈfɜːm/', exampleDe: 'Bitte bestätigen Sie den Termin.', exampleEn: 'Please confirm the appointment.' },
  { id: 'd-23', de: 'beantragen', en: 'to apply for', fr: 'demander', es: 'solicitar', it: 'richiedere', pos: 'Verb', ipaEn: '/əˈplaɪ fɔː/', exampleDe: 'Ich möchte ein Stipendium beantragen.', exampleEn: 'I would like to apply for a scholarship.' },
  { id: 'd-24', de: 'die Reservierung', en: 'reservation / booking', fr: 'la réservation', es: 'la reserva', it: 'la prenotazione', pos: 'Nomen', ipaEn: '/ˌrezəˈveɪʃn/', exampleDe: 'Ich habe eine Reservierung auf meinen Namen.', exampleEn: 'I have a reservation under my name.' },
  { id: 'd-25', de: 'die Rechnung', en: 'bill / invoice', fr: 'l’addition (f.) / facture', es: 'la cuenta / factura', it: 'il conto / la fattura', pos: 'Nomen', ipaEn: '/bɪl/', exampleDe: 'Die Rechnung, bitte!', exampleEn: 'The bill, please!' },
  { id: 'd-26', de: 'der Bahnsteig / das Gleis', en: 'platform / track', fr: 'le quai / la voie', es: 'el andén / la vía', it: 'il binario', pos: 'Nomen', ipaEn: '/ˈplætfɔːm/', exampleDe: 'Von welchem Gleis fährt der Zug ab?', exampleEn: 'Which platform does the train leave from?' },
  { id: 'd-27', de: 'die Apotheke', en: 'pharmacy / chemist', fr: 'la pharmacie', es: 'la farmacia', it: 'la farmacia', pos: 'Nomen', ipaEn: '/ˈfɑːməsi/', exampleDe: 'Wo ist die nächste Apotheke?', exampleEn: 'Where is the nearest pharmacy?' },
  { id: 'd-28', de: 'die Kopfschmerzen', en: 'headache', fr: 'le mal de tête', es: 'el dolor de cabeza', it: 'il mal di testa', pos: 'Nomen', ipaEn: '/ˈhedeɪk/', exampleDe: 'Ich habe seit heute Morgen Kopfschmerzen.', exampleEn: 'I have had a headache since this morning.' },
  { id: 'd-29', de: 'empfehlen', en: 'to recommend', fr: 'recommander', es: 'recomendar', it: 'consigliare', pos: 'Verb', ipaEn: '/ˌrekəˈmend/', exampleDe: 'Was können Sie empfehlen?', exampleEn: 'What can you recommend?' },
  { id: 'd-30', de: 'unterscheiden', en: 'to distinguish', fr: 'distinguer', es: 'distinguir', it: 'distinguere', pos: 'Verb', ipaEn: '/dɪˈstɪŋɡwɪʃ/', exampleDe: 'Man muss beide Fälle unterscheiden.', exampleEn: 'One must distinguish both cases.' },
  { id: 'd-31', de: 'die Quelle (Text)', en: 'source', fr: 'la source', es: 'la fuente', it: 'la fonte', pos: 'Nomen', ipaEn: '/sɔːs/', exampleDe: 'Gib immer eine zuverlässige Quelle an.', exampleEn: 'Always cite a reliable source.' },
  { id: 'd-32', de: 'zusammenfassen', en: 'to summarize', fr: 'résumer', es: 'resumir', it: 'riassumere', pos: 'Verb', ipaEn: '/ˈsʌməraɪz/', exampleDe: 'Fasse das Kapitel kurz zusammen.', exampleEn: 'Summarize the chapter briefly.' },
  { id: 'd-33', de: 'das Beispiel', en: 'example', fr: 'l’exemple (m.)', es: 'el ejemplo', it: 'l’esempio (m.)', pos: 'Nomen', ipaEn: '/ɪɡˈzɑːmpl/', exampleDe: 'Nenne ein konkretes Beispiel.', exampleEn: 'Give a concrete example.' },
  { id: 'd-34', de: 'auswendig lernen', en: 'to memorize', fr: 'apprendre par cœur', es: 'memorizar', it: 'imparare a memoria', pos: 'Verb', ipaEn: '/ˈmeməraɪz/', exampleDe: 'Verstehen schlägt bloßes Auswendiglernen.', exampleEn: 'Understanding beats pure memorization.' },
  { id: 'd-35', de: 'erklären', en: 'to explain', fr: 'expliquer', es: 'explicar', it: 'spiegare', pos: 'Verb', ipaEn: '/ɪkˈspleɪn/', exampleDe: 'Kannst du das Schritt für Schritt erklären?', exampleEn: 'Can you explain that step by step?' },
  { id: 'd-36', de: 'allerdings / jedoch', en: 'however', fr: 'cependant / toutefois', es: 'sin embargo', it: 'tuttavia', pos: 'Phrase', ipaEn: '/haʊˈevə/', exampleDe: 'Der Ansatz ist gut, allerdings langsam.', exampleEn: 'The approach is good; however, it is slow.' },
  { id: 'd-37', de: 'deshalb / folglich', en: 'therefore', fr: 'donc / par conséquent', es: 'por lo tanto', it: 'pertanto', pos: 'Phrase', ipaEn: '/ˈðeəfɔː/', exampleDe: 'Die Bedingung fehlt, deshalb gilt das Gesetz nicht.', exampleEn: 'The condition is missing; therefore the rule does not apply.' },
  { id: 'd-38', de: 'im Gegensatz zu', en: 'in contrast to', fr: 'contrairement à', es: 'a diferencia de', it: 'a differenza di', pos: 'Phrase', ipaEn: '/ɪn ˈkɒntrɑːst tuː/', exampleDe: 'Im Gegensatz zu gestern ist alles ruhig.', exampleEn: 'In contrast to yesterday, everything is quiet.' },
  { id: 'd-39', de: 'zuverlässig', en: 'reliable', fr: 'fiable', es: 'fiable / confiable', it: 'affidabile', pos: 'Adj.', ipaEn: '/rɪˈlaɪəbl/', exampleDe: 'Die Messung ist sehr zuverlässig.', exampleEn: 'The measurement is very reliable.' },
  { id: 'd-40', de: 'wahrscheinlich', en: 'probably / likely', fr: 'probablement', es: 'probablemente', it: 'probabilmente', pos: 'Adj.', ipaEn: '/ˈprɒbəbli/', exampleDe: 'Das ist sehr wahrscheinlich richtig.', exampleEn: 'This is very likely correct.' },
  { id: 'd-41', de: 'unverzüglich', en: 'without undue delay / immediately', fr: 'sans délai', es: 'sin demora', it: 'senza indugio', pos: 'Adj.', ipaEn: '/ɪˈmiːdiətli/', exampleDe: 'Die Anfechtung muss unverzüglich erfolgen.', exampleEn: 'Rescission must be declared without undue delay.' },
  { id: 'd-42', de: 'die Geschwindigkeit', en: 'velocity / speed', fr: 'la vitesse', es: 'la velocidad', it: 'la velocità', pos: 'Nomen', ipaEn: '/vəˈlɒsəti/', exampleDe: 'Berechne die Anfangsgeschwindigkeit.', exampleEn: 'Calculate the initial velocity.' },
  { id: 'd-43', de: 'die Beschleunigung', en: 'acceleration', fr: 'l’accélération (f.)', es: 'la aceleración', it: 'l’accelerazione (f.)', pos: 'Nomen', ipaEn: '/əkˌseləˈreɪʃn/', exampleDe: 'Kraft ist Masse mal Beschleunigung.', exampleEn: 'Force equals mass times acceleration.' },
  { id: 'd-44', de: 'das Gleichgewicht', en: 'equilibrium / balance', fr: 'l’équilibre (m.)', es: 'el equilibrio', it: 'l’equilibrio', pos: 'Nomen', ipaEn: '/ˌiːkwɪˈlɪbriəm/', exampleDe: 'Das System erreicht ein chemisches Gleichgewicht.', exampleEn: 'The system reaches chemical equilibrium.' },
  { id: 'd-45', de: 'die Konzentration', en: 'concentration', fr: 'la concentration', es: 'la concentración', it: 'la concentrazione', pos: 'Nomen', ipaEn: '/ˌkɒnsnˈtreɪʃn/', exampleDe: 'Die Konzentration der Säure beträgt 0,1 mol/l.', exampleEn: 'The concentration of the acid is 0.1 mol/L.' },
  { id: 'd-46', de: 'das Dreieck', en: 'triangle', fr: 'le triangle', es: 'el triángulo', it: 'il triangolo', pos: 'Nomen', ipaEn: '/ˈtraɪæŋɡl/', exampleDe: 'Ein rechtwinkliges Dreieck hat einen 90°-Winkel.', exampleEn: 'A right triangle has a 90-degree angle.' },
  { id: 'd-47', de: 'die Steigung', en: 'slope / gradient', fr: 'la pente', es: 'la pendiente', it: 'la pendenza', pos: 'Nomen', ipaEn: '/sləʊp/', exampleDe: 'Die Ableitung gibt die Steigung an.', exampleEn: 'The derivative gives the slope.' },
  { id: 'd-48', de: 'das Netzwerk', en: 'network', fr: 'le réseau', es: 'la red', it: 'la rete', pos: 'Nomen', ipaEn: '/ˈnetwɜːk/', exampleDe: 'Der Router verbindet zwei Netzwerke.', exampleEn: 'The router connects two networks.' },
  { id: 'd-49', de: 'der Speicher', en: 'memory / storage', fr: 'la mémoire', es: 'la memoria', it: 'la memoria', pos: 'Nomen', ipaEn: '/ˈmeməri/', exampleDe: 'Die lokale KI benötigt genügend Arbeitsspeicher.', exampleEn: 'Local AI requires sufficient memory.' },
  { id: 'd-50', de: 'Entschuldigung / Entschuldigen Sie', en: 'Excuse me', fr: 'Excusez-moi', es: 'Disculpe / Perdón', it: 'Mi scusi', pos: 'Phrase', ipaEn: '/ɪkˈskjuːz miː/', exampleDe: 'Entschuldigen Sie, wo liegt der Hörsaal?', exampleEn: 'Excuse me, where is the lecture hall?' },
];

/** Searches curated DE/CH/AT law norms by section (§), statute code, tag, or keyword. */
export function searchLawNorms(query: string, country: 'ALL' | LawCountry = 'ALL'): LawNorm[] {
  const q = query.trim().toLowerCase();
  return LAW_CODES.filter((n) => {
    if (country !== 'ALL' && n.country !== country) return false;
    if (!q) return true;
    const hay = `${n.code} ${n.section} ${n.title} ${n.text} ${n.tags.join(' ')} ${n.examTip}`.toLowerCase();
    return q.split(/\s+/).every((part) => hay.includes(part));
  });
}

export type DictLang = 'all' | 'en' | 'fr' | 'es' | 'it';

/** Searches the offline multilingual study dictionary across German and target languages. */
export function searchDictionary(query: string, lang: DictLang = 'all'): DictEntry[] {
  const q = query.trim().toLowerCase();
  return DICT_ENTRIES.filter((entry) => {
    if (!q) return true;
    const scope =
      lang === 'all'
        ? `${entry.de} ${entry.en} ${entry.fr} ${entry.es} ${entry.it} ${entry.exampleDe} ${entry.exampleEn}`
        : `${entry.de} ${entry[lang]} ${entry.exampleDe}`;
    const hay = scope.toLowerCase();
    return q.split(/\s+/).every((part) => hay.includes(part));
  });
}
