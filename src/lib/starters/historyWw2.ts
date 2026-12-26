import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

// =====================================================================
// Der Zweite Weltkrieg (1939–1945) — Ursachen, Verlauf, Shoah & Lehren
// =====================================================================
export function buildHistoryWw2Skill(now: number): Skill {
  const s1: Stage = {
    id: 'sww2-st1',
    name: 'Stufe 1: Vom Zusammenbruch Weimars bis zum Kriegsausbruch (1919–1939)',
    goal: 'Die strukturelle Krise der Weimarer Republik, die schrittweise Errichtung der NS-Diktatur 1933/34, die eskalierende NS-Außenpolitik sowie den Weg in den Zweiten Weltkrieg am 1. September 1939 präzise erklären.',
    sheet: `# Der Zweite Weltkrieg – Stufe 1 Spickzettel (1919–1939)

- **Belastungen der Weimarer Republik (1919–1933):** **Versailler Vertrag** (1919, Gebietsverluste, Reparationen, Art. 231), antidemokratische **Dolchstoßlegende**, Krisenjahr **1923** (Ruhrbesetzung, Hyperinflation), strukturelle Schwächen wie **Art. 48 WRV** (Notverordnungen) und Zersplitterung des Reichstags
- **Weltwirtschaftskrise (ab Okt. 1929):** New Yorker Börsencrash → Abzug ausländischer Kredite → über **6 Mio. Arbeitslose** (1932), Ende der parlamentarischen Mehrheiten (Präsidialkabinette ab 1930), Massenaufstieg der NSDAP (37,3 % im Juli 1932)
- **Zerstörung der Demokratie 1933/34:** **30. Jan. 1933** Ernennung Hitlers zum Reichskanzler → **27./28. Feb. 1933** Reichstagsbrand & **Reichstagsbrandverordnung** (Aufhebung der Grundrechte) → **23./24. März 1933** **Ermächtigungsgesetz** (nur SPD stimmt dagegen, KPD ausgeschaltet) → **Gleichschaltung** von Ländern, Gewerkschaften, Parteien & Medien → **Aug. 1934** Zusammenlegung von Reichskanzler & Reichspräsident („Führer“)
- **NS-Außenpolitik & Appeasement (1933–1939):** Austritt aus dem **Völkerbund** (1933), **Wehrpflicht** (1935), **Rheinlandbesetzung** (1936), **„Anschluss“ Österreichs** (März 1938), **Münchner Abkommen** (Sept. 1938: Abtretung des Sudetenlands durch GB/FR/IT ohne Tschechoslowakei), **Zerschlagung der Rest-Tschechei** (März 1939) → Ende des Appeasements, britisch-französische Garantie für Polen
- **Hitler-Stalin-Pakt (23. Aug. 1939):** Deutsch-sowjetischer Nichtangriffspakt mit **geheimem Zusatzprotokoll** zur Aufteilung Polens und Osteuropas in Interessensphären
- **Kriegsbeginn in Europa:** **1. September 1939** deutscher Überfall auf Polen (vorgetäuschter „Überfall auf den Sender Gleiwitz“) → **3. September 1939** Kriegserklärung Großbritanniens und Frankreichs → **17. September 1939** Einmarsch der Roten Armee in Ostpolen`,
    lessons: [
      {
        id: 'sww2-l1',
        title: 'Krise der Weimarer Republik, Weltwirtschaftskrise & Machtergreifung 1933',
        goal: 'Verstehen, wie wirtschaftliche Krise, antidemokratische Eliten und gezielte Ausschaltung von Grundrechten 1933 die erste deutsche Demokratie zerstörten.',
        set: makeSet('sww2-l1-set', now, {
          kind: 'general',
          topic: 'Weimarer Republik, Weltwirtschaftskrise & Machtübertragung 1933',
          intro: 'Der Zweite Weltkrieg begann nicht im luftleeren Raum: Erst der Zusammenbruch der Weimarer Demokratie und die rasche Errichtung der NS-Diktatur ab Januar 1933 machten ein Regime möglich, das planmäßig auf Krieg und Vernichtung hinarbeitete.',
          style: 'discovery',
          format: 'detective',
          glossary: [
            { term: 'Dolchstoßlegende', def: 'Geschichtsfälschung rechter Eliten nach 1918, die die militärische Niederlage im Ersten Weltkrieg fälschlich Demokraten, Sozialisten und Juden anlastete.' },
            { term: 'Präsidialkabinett', def: 'Reichsregierung ab 1930 ohne Mehrheit im Reichstag, die gestützt auf Notverordnungen des Reichspräsidenten (Art. 48 WRV) regierte.' },
            { term: 'Ermächtigungsgesetz', def: 'Gesetz vom 24. März 1933, das die Regierung ermächtigte, Gesetze ohne Zustimmung von Reichstag und Reichsrat zu erlassen — faktische Selbstentmachtung des Parlaments.' },
            { term: 'Gleichschaltung', def: 'Systematische Ausschaltung und Unterordnung aller staatlichen, gesellschaftlichen und kulturellen Institutionen unter die NSDAP.' },
          ],
          hook: {
            title: 'Erst einschätzen: Wann erreichte die Arbeitslosigkeit ihren Höhepunkt?',
            text: 'Nach dem New Yorker Börsencrash im Oktober 1929 brachen im Deutschen Reich Produktion, Handel und Banken ein. Wie viele Menschen waren auf dem Höhepunkt der Weltwirtschaftskrise Anfang **1932** offiziell arbeitslos gemeldet?',
            analogy: 'Damals lebten rund 65 Millionen Menschen im Deutschen Reich — jede Million Arbeitslose bedeutete Millionen betroffene Familienangehörige ohne stabile Absicherung.',
            check: {
              type: 'estimate',
              q: 'Offiziell gemeldete Arbeitslose im Deutschen Reich Anfang 1932 (in Millionen):',
              min: 1,
              max: 12,
              step: 0.5,
              unit: 'Mio.',
              answer: 6,
              tolerance: 1,
              why: 'Im Februar 1932 erreichte die registrierte Arbeitslosigkeit über **6 Millionen** Menschen (mit verdeckter Arbeitslosigkeit noch deutlich mehr) — ein gewaltiger Nährboden für politische Radikalisierung.',
            },
          },
          bites: [
            {
              title: 'Hypotheken der Weimarer Republik & Weltwirtschaftskrise',
              text: 'Die **Weimarer Republik** (1919–1933) war die erste parlamentarische Demokratie in Deutschland, startete aber unter enormen Belastungen: Der **Versailler Vertrag** (1919) brachte Gebietsverluste, Rüstungsbeschränkungen und hohe Reparationen. Konservative Eliten in Militär, Justiz und Bürokratie blieben oft antidemokratisch und verbreiteten die **Dolchstoßlegende** — die Lüge, das deutsche Heer sei 1918 „im Felde unbesiegt“ und von der Heimat verraten worden. Nach den relativ stabilen Jahren 1924–1929 traf die **Weltwirtschaftskrise** ab Oktober 1929 Deutschland besonders hart, weil kurzfristige US-Kredite abgezogen wurden. Über **6 Millionen Arbeitslose**, der Zerfall der Großen Koalition (1930) und das Regieren per **Notverordnungen** nach **Artikel 48** der Weimarer Reichsverfassung (Präsidialkabinette) höhlten das Parlament aus.',
              contrast: {
                myth: 'Die Weimarer Republik scheiterte allein an ihrer Verfassung oder weil Hitler demokratisch eine absolute Mehrheit gewann.',
                reality: 'Die NSDAP erreichte in freien Reichstagswahlen nie die absolute Mehrheit (Maximum: 37,3 % im Juli 1932). Entscheidend war das Zusammenspiel aus schwerer Wirtschaftskrise, Straßenterror und dem Bündnis konservativer Eliten um Reichspräsident Hindenburg, die Hitler im Januar 1933 die Macht übertrugen.',
                why: 'Historiker sprechen daher präziser von „Machtübertragung“ statt nur von „Machtergreifung“.',
              },
              takeaway: 'Weltwirtschaftskrise, Präsidialkabinette (Art. 48) und antidemokratische Eliten bereiteten 1930–1933 den Boden für die Machtübertragung an Hitler.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Die NSDAP errang bei den freien Reichstagswahlen 1932 eine absolute Mehrheit von über 50 % der Stimmen.',
                answer: false,
                why: 'Selbst auf ihrem Höhepunkt in freien Wahlen (Juli 1932) kam die NSDAP auf 37,3 % — im November 1932 fiel sie sogar auf 33,1 % zurück.',
              },
            },
            {
              title: 'Vom 30. Januar zum Ermächtigungsgesetz: Terror unter legalem Deckmantel',
              text: 'Am **30. Januar 1933** ernannte Reichspräsident Paul von Hindenburg **Adolf Hitler** zum Reichskanzler einer Koalitionsregierung — konservative Politiker wie Franz von Papen glaubten fälschlich, sie könnten Hitler „einrahmen“. Binnen Wochen demontierten die Nationalsozialisten den Rechtsstaat: Direkt nach dem **Reichstagsbrand** (27. Februar 1933) setzte die **Reichstagsbrandverordnung** (28. Februar) zentrale Grundrechte wie Presse-, Meinungs- und Versammlungsfreiheit außer Kraft und erlaubte „Schutzhaft“ ohne Gerichtsurteil. Tausende politische Gegner (vor allem Kommunisten und Sozialdemokraten) wurden von SA und Polizei verschleppt und in erste Konzentrationslager wie **Dachau** (März 1933) eingeliefert. Unter diesem Einschüchterungsdruck verabschiedete der Reichstag am **23. März 1933** das **Ermächtigungsgesetz**: Die Regierung durfte nun Gesetze ohne Parlament und sogar verfassungsändernd erlassen. Nur die **SPD** (Otto Wels) stimmte dagegen; die Mandate der **KPD** waren bereits rechtswidrig annulliert.',
              pitfall: 'Oft werden Reichstagsbrandverordnung (28. Feb. 1933) und Ermächtigungsgesetz (23./24. März 1933) verwechselt: Erstere hob die **Grundrechte** auf, Letzteres schaltete die **Gewaltenteilung / das Parlament** aus.',
              takeaway: 'Reichstagsbrandverordnung (Ende der Grundrechte) und Ermächtigungsgesetz (Ende der Gewaltenteilung) zerstörten binnen zwei Monaten den Rechtsstaat.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche im Reichstag noch zugelassene Partei stimmte am 23. März 1933 geschlossen gegen das Ermächtigungsgesetz?',
                options: [
                  'Die SPD (Sozialdemokratische Partei Deutschlands)',
                  'Die Zentrumspartei',
                  'Die DNVP (Deutschnationale Volkspartei)',
                ],
                correct: 0,
                why: 'Alle 94 anwesenden **SPD**-Abgeordneten stimmten trotz SA-Bedrohung im Saal dagegen; die KPD-Abgeordneten waren bereits verhaftet oder auf der Flucht.',
              },
            },
            {
              title: 'Gleichschaltung, Terrorapparat & „Führerstaat“ (1933–1934)',
              text: 'Auf die Entmachtung des Parlaments folgte die systematische **Gleichschaltung** von Staat und Gesellschaft: Bis Sommer 1933 wurden Länderparlamente entmachtet, freie **Gewerkschaften** zerschlagen (2. Mai 1933) und durch die Deutsche Arbeitsfront (DAF) ersetzt, alle anderen **Parteien** verboten oder zur Selbstauflösung gezwungen (Juli 1933) sowie Presse, Rundfunk und Kultur über Joseph Goebbels’ **Reichspropagandaministerium** gesteuert. Mit der **Bücherverbrennung** (10. Mai 1933) und dem **Berufsbeamtengesetz** (April 1933, „Arierparagraph“) begann zugleich die staatliche Ausgrenzung jüdischer Bürger und Andersdenkender. Ende Juni 1934 ließ Hitler beim sogenannten **„Röhm-Putsch“** die SA-Führung sowie konservative Gegner ermorden, sicherte sich die Loyalität der Reichswehr und vereinigte nach Hindenburgs Tod im **August 1934** die Ämter von Reichskanzler und Reichspräsident auf seine Person — die Soldaten mussten nun ihren Eid persönlich auf Hitler leisten.',
              analogy: 'Die Gleichschaltung funktionierte wie das Ausschalten aller unabhängigen Sicherungen in einem Stromnetz: Länder, Gerichte, Medien, Vereine und Parteien verloren jede Gegenkontrolle.',
              takeaway: 'Bis August 1934 war aus der Demokratie eine totalitäre Einparteiendiktatur mit persönlichem Führereid des Militärs geworden.',
              check: {
                type: 'choice',
                q: 'Was bedeutete die **Gleichschaltung** im NS-Staat ab Frühjahr 1933?',
                options: [
                  'Die schrittweise Unterordnung von Ländern, Parteien, Gewerkschaften, Justiz und Medien unter die NSDAP',
                  'Die faire Aufteilung der Sitze im Reichstag auf alle demokratischen Parteien',
                  'Die wirtschaftliche Angleichung der Löhne zwischen Europa und den USA',
                ],
                correct: 0,
                why: '„Gleichschaltung“ war der NS-Begriff für die Beseitigung von Pluralismus, Föderalismus und unabhängigen Institutionen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Kettenreaktion vom Zusammenbruch der Wirtschaft bis zur Diktatur.',
              diagram: {
                type: 'flow',
                title: 'Erosion der Weimarer Republik (1929–1934)',
                steps: [
                  'Okt. 1929: Weltwirtschaftskrise & Massenarbeitslosigkeit',
                  '1930–1932: Präsidialkabinette & Notverordnungen (Art. 48)',
                  '30. Jan. 1933: Machtübertragung an Hitler durch Hindenburg',
                  'Feb./März 1933: Brandverordnung & Ermächtigungsgesetz',
                  '1933/34: Gleichschaltung, Terror & „Führerstaat“',
                ],
                highlight: 'Feb./März 1933: Brandverordnung & Ermächtigungsgesetz',
              },
            },
            {
              caption: 'Die beiden zentralen Rechtsinstrumente zur Zerstörung des Rechtsstaats 1933 im Vergleich.',
              diagram: {
                type: 'table',
                title: 'Zwei Schlüsselakte der NS-Machtsicherung 1933',
                headers: ['Instrument', 'Datum', 'Kernwirkung', 'Folge'],
                rows: [
                  ['Reichstagsbrandverordnung', '28. Feb. 1933', 'Aufhebung zentraler Grundrechte', 'Willkürliche „Schutzhaft“, Presse- & Versammlungsverbot'],
                  ['Ermächtigungsgesetz', '23./24. März 1933', 'Regierung erlässt Gesetze ohne Reichstag', 'Ende der Gewaltenteilung & Weg zur Einparteiendiktatur'],
                ],
              },
            },
          ],
          example: {
            problem: 'Warum sprechen Historiker beim 30. Januar 1933 oft von einer „Machtübertragung“ statt von einer rein revolutionären „Machtergreifung“?',
            steps: [
              'Hitler putschte sich im Januar 1933 nicht an die Macht und verfügte im Reichstag über keine eigene Mehrheit (NSDAP: 33,1 % im Nov. 1932).',
              'Stattdessen ernannte Reichspräsident Hindenburg ihn formell verfassungsgemäß zum Kanzler — gedrängt von konservativen Beratern (u. a. Papen), die Hitler unterschätzten.',
              'Erst nach der Ernennung nutzten die Nationalsozialisten staatliche Polizeigewalt, SA-Terror und Ausnahmeverordnungen, um die Demokratie gezielt von innen zu zerschlagen.',
            ],
            answer: 'Die NS-Diktatur entstand durch das Zusammenwirken von **Massenmobilisierung/Terror** einerseits und **bewusster Machtübergabe durch konservative Eliten** andererseits.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Von Weimar zur NS-Diktatur (1919–1934)',
              mode: 'quiz',
              events: [
                { year: 1919, title: 'Versailler Vertrag & Weimarer Verfassung', summary: 'Gründung der ersten deutschen Demokratie unter schweren Nachkriegsbelastungen.' },
                { year: 1923, title: 'Krisenjahr: Ruhrbesetzung & Hyperinflation', summary: 'Geldentwertung und gescheiterter Hitler-Ludendorff-Putsch in München.' },
                { year: 1929, title: 'Beginn der Weltwirtschaftskrise', summary: 'New Yorker Börsencrash zieht Deutschland in Massenarbeitslosigkeit.' },
                { year: 1930, title: 'Übergang zu Präsidialkabinetten', summary: 'Regieren über Notverordnungen nach Art. 48 WRV ohne Parlamentsmehrheit.' },
                { year: 1933, title: 'Machtübertragung, Reichstagsbrand & Ermächtigungsgesetz', summary: 'Aufhebung der Grundrechte und Ausschaltung des Reichstags.' },
                { year: 1934, title: '„Röhm-Putsch“ & Tod Hindenburgs', summary: 'Hitler vereinigt Reichskanzler- und Reichspräsidentenamt; persönlicher Eid der Reichswehr.' },
              ],
              ask: 'Ordne die Stationen vom Beginn der Weimarer Republik bis zur vollständigen Errichtung des NS-Führerstaates chronologisch.',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die zentralen Schritte der Zerstörung der Weimarer Demokratie (1929–1934) in die richtige zeitliche Reihenfolge.',
              items: [
                'Beginn der Weltwirtschaftskrise nach dem New Yorker Börsencrash (Okt. 1929)',
                'Ernennung Hitlers zum Reichskanzler durch Hindenburg (30. Jan. 1933)',
                'Reichstagsbrandverordnung setzt zentrale Grundrechte außer Kraft (28. Feb. 1933)',
                'Ermächtigungsgesetz entmachtet den Reichstag (23./24. März 1933)',
                'Nach Hindenburgs Tod wird Hitler „Führer und Reichskanzler“ (Aug. 1934)',
              ],
              hints: ['Erst die Wirtschaftskrise, dann Ernennung, dann Grundrechte weg, dann Parlament weg, zuletzt Vereinigung der Ämter.'],
              explain: 'In nur 19 Monaten zwischen Januar 1933 und August 1934 wandelten die Nationalsozialisten die Republik Schritt für Schritt in eine totale Diktatur um.',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jeden historischen Faktor der passenden Ursachen-Kategorie für das Scheitern der Weimarer Republik zu.',
              groups: ['Wirtschaftliche & soziale Krisen', 'Institutionelle & politische Schwächen', 'Antidemokratische Ideologie & Terror'],
              items: [
                { text: 'Über 6 Millionen Arbeitslose Anfang 1932', group: 0 },
                { text: 'Abzug kurzfristiger US-Kredite ab 1929', group: 0 },
                { text: 'Dauerhaftes Regieren per Notverordnung (Art. 48 WRV)', group: 1 },
                { text: 'Fehlende Sperrklausel & zersplitterte Mehrheiten im Reichstag', group: 1 },
                { text: 'Verbreitung der Dolchstoßlegende durch rechte Eliten', group: 2 },
                { text: 'Gewalt der SA auf Straßen und gegen politische Gegner', group: 2 },
              ],
              hints: ['Trenne materielle Not (Wirtschaft), Verfassungs-/Regierungsmechanik und gezielte antidemokratische Propaganda/Gewalt.'],
              explain: 'Erst das Zusammentreffen ökonomischer Not, institutioneller Erosion und aggressiver antidemokratischer Kräfte ließ Weimar scheitern.',
            },
            {
              type: 'cloze',
              afterBite: 1,
              prompt: 'Ergänze die Schlüsselbegriffe zur Zerstörung der Demokratie 1933.',
              text: 'Nach dem Reichstagsbrand setzte die {{1}} am 28. Februar 1933 zentrale Grundrechte außer Kraft. Einen Monat später übertrug das {{2}} der Regierung die Gesetzgebung ohne Parlament — nur die {{3}} stimmte dagegen.',
              gaps: [
                ['Reichstagsbrandverordnung'],
                ['Ermächtigungsgesetz'],
                ['SPD', 'Sozialdemokratische Partei Deutschlands'],
              ],
              distractors: ['Weimarer Verfassung', 'NSDAP'],
              hints: ['Notverordnung nach dem Brand; Gesetz vom 23./24. März 1933; Partei von Otto Wels.'],
              explain: 'Reichstagsbrandverordnung (Grundrechte), Ermächtigungsgesetz (Gewaltenteilung) und der mutige Widerstand der SPD-Fraktion bilden zentrale Wegmarken von 1933.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Kurztext zum Jahr 1933 steckt eine sachlich falsche Behauptung. Entlarve sie!',
              steps: [
                'Am 30. Januar 1933 ernannte Reichspräsident Hindenburg Adolf Hitler zum Reichskanzler einer Koalitionsregierung.',
                'Im Frühjahr 1933 nutzte die NS-Führung Terror und Ausnahmeverordnungen, um politische Gegner auszuschalten und erste KZ wie Dachau einzurichten.',
                'Da die NSDAP bereits 1932 über 60 % der Stimmen in freien Wahlen gewonnen hatte, brauchte Hitler für das Ermächtigungsgesetz keine Zustimmung bürgerlicher Parteien.',
              ],
              errorIndex: 2,
              fixes: [
                'Die NSDAP erreichte in freien Wahlen nie die absolute Mehrheit (max. 37,3 % im Juli 1932) — für die Zweidrittelmehrheit beim Ermächtigungsgesetz brauchte sie Terror, den Ausschluss der KPD und die Zustimmung bürgerlicher Parteien wie Zentrum und DNVP.',
                'Hitler wurde erst 1935 zum Reichskanzler ernannt.',
                'Das Konzentrationslager Dachau wurde erst nach 1945 errichtet.',
              ],
              correctFix: 0,
              hints: ['Wie hoch war das beste freie Wahlergebnis der NSDAP tatsächlich, und welche Mehrheit erforderte eine Verfassungsänderung?'],
              explain: 'Auch bei der bereits unfreien Wahl am 5. März 1933 erreichte die NSDAP nur 43,9 % — die Zweidrittelmehrheit für das Ermächtigungsgesetz kam erst durch Ausschaltung der KPD und Zustimmung bürgerlicher Parteien zustande.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über die „Gleichschaltung“ und Machtsicherung 1933/34 sind historisch korrekt?',
              options: [
                'Im Mai 1933 wurden die freien Gewerkschaften zerschlagen und ihr Vermögen beschlagnahmt',
                'Ab Juli 1933 war die NSDAP die einzige legal zugelassene Partei im Deutschen Reich',
                'Das Reichspropagandaministerium unter Joseph Goebbels kontrollierte Presse, Rundfunk und Kultur',
                'Die Reichswehr blieb nach Hindenburgs Tod auf die Weimarer Verfassung vereidigt',
              ],
              correct: [0, 1, 2],
              hints: ['Auf wen mussten die Soldaten im August 1934 ihren neuen Eid schwören?'],
              explain: 'Nach Hindenburgs Tod am 2. August 1934 leistete die Reichswehr den Eid persönlich auf Adolf Hitler, nicht mehr auf die Verfassung.',
            },
          ],
        }),
      },
      {
        id: 'sww2-l2',
        title: 'NS-Außenpolitik, Appeasement & Münchner Abkommen 1938',
        goal: 'Die schrittweise Eskalation der NS-Außenpolitik von scheinbaren „Friedensreden“ über Aufrüstung und „Anschluss“ bis zum Scheitern des Appeasements nachvollziehen.',
        set: makeSet('sww2-l2-set', now, {
          kind: 'general',
          topic: 'NS-Außenpolitik, Aufrüstung, Appeasement & Münchner Abkommen',
          intro: 'Nach außen inszenierte sich das NS-Regime anfangs als friedliebende Macht, die bloß „Ungerechtigkeiten von Versailles“ korrigieren wolle — im Inneren liefen jedoch von Beginn an massive Aufrüstung und Expansion auf einen großen Eroberungskrieg hinaus.',
          style: 'classic',
          format: 'story',
          glossary: [
            { term: 'Revisionspolitik', def: 'Politik zur schrittweisen Aufhebung der Bestimmungen des Versailler Vertrags (Rüstung, Grenzen, Reparationen).' },
            { term: 'Appeasement', def: 'Beschwichtigungspolitik Großbritanniens (v. a. Neville Chamberlain) und Frankreichs in den 1930er Jahren, um durch Zugeständnisse einen neuen Weltkrieg zu verhindern.' },
            { term: 'Lebensraum-Ideologie', def: 'Rassistisch-imperialistisches Kernziel Hitlers, durch Eroberungskrieg in Osteuropa Siedlungs- und Ausbeutungsraum auf Kosten slawischer und jüdischer Bevölkerung zu gewinnen.' },
          ],
          bites: [
            {
              title: 'Doppelstrategie: Friedensrhetorik nach außen, Aufrüstung nach innen',
              text: 'Hitlers langfristiges Programm — bereits in „Mein Kampf“ formuliert — zielte nicht auf dauerhaften Frieden, sondern auf die Zerstörung der Versailler Ordnung und einen rassistischen Eroberungskrieg um **„Lebensraum im Osten“**. Solange die Wehrmacht aber noch im Aufbau war, setzte das Regime auf eine **Doppelstrategie**: Nach außen betonte Hitler Friedenswillen und schloss Einzelabkommen (z. B. deutsch-polnischer Nichtangriffspakt 1934, deutsch-britisches Flottenabkommen 1935), während Deutschland im Oktober **1933** den **Völkerbund** verließ und massiv aufrüstete (finanziert u. a. über verdeckte **Mefo-Wechsel**). **1935** führte das Regime offen die **allgemeine Wehrpflicht** wieder ein; im März **1936** marschierte die Wehrmacht vertragswidrig ins **entmilitarisierte Rheinland** ein — ohne militärische Gegenreaktion der Westmächte.',
              analogy: 'Die NS-Außenpolitik der Jahre 1933–1937 wirkte wie ein Schachspieler, der lautstark versichert, nur freundlich testen zu wollen, während er Zug um Zug sämtliche Figuren in Angriffsposition schiebt.',
              takeaway: 'Zwischen 1933 und 1936 brach NS-Deutschland schrittweise zentrale Verträge (Völkerbund, Wehrpflicht, Rheinland), während die Aufrüstung auf Hochtouren lief.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher Schritt von März 1936 testete die Entschlossenheit Frankreichs und Großbritanniens unmittelbar an der Westgrenze?',
                options: [
                  'Der vertragswidrige Einmarsch deutscher Truppen ins entmilitarisierte Rheinland',
                  'Die Besetzung Islands durch die Kriegsmarine',
                  'Der Beitritt Deutschlands zum Völkerbund',
                ],
                correct: 0,
                why: 'Die **Rheinlandbesetzung** am 7. März 1936 brach sowohl den Versailler Vertrag als auch den Locarno-Pakt — das Ausbleiben einer Gegenreaktion bestärkte Hitler in seiner Risikobereitschaft.',
              },
            },
            {
              title: 'Warum die Westmächte auf Appeasement setzten',
              text: 'Warum griffen Großbritannien und Frankreich nicht früher militärisch ein? Ihre **Appeasement-Politik** (Beschwichtigungspolitik, besonders verbunden mit dem britischen Premierminister **Neville Chamberlain**) hatte nachvollziehbare, wenn auch tragische Gründe: Die Erinnerungen an die Millionen Toten des **Ersten Weltkriegs** saßen tief, die Öffentlichkeit war kriegsmüde, die eigene Aufrüstung hinkte hinterher, und viele britische Politiker hielten Teile des Versailler Vertrags selbst für zu hart. Zudem fürchteten konservative Kreise in Westeuropa die kommunistische **Sowjetunion** oft stärker als das NS-Regime. Gleichzeitig schmiedete Deutschland neue Bündnisse: die **Achse Berlin–Rom** mit dem faschistischen Italien unter Benito Mussolini (1936) und den **Antikominternpakt** mit Japan (1936).',
              pitfall: 'Appeasement war keine blinde Sympathie für Hitler, sondern der Versuch, Zeit zu gewinnen und einen neuen Weltkrieg zu vermeiden — allerdings auf Basis einer fatalen Fehleinschätzung von Hitlers Kriegswillen.',
              takeaway: 'Kriegstrauma von 1914–1918, militärische Rückstände und die Hoffnung auf einen „sättigbaren“ Hitler prägten die Appeasement-Politik.',
              check: {
                type: 'tf',
                statement: 'Die britische Appeasement-Politik unter Neville Chamberlain entstand vor allem aus der Angst vor einem neuen verheerenden Weltkrieg und wegen militärischer Rückstände.',
                answer: true,
                why: 'Genau: Das Trauma des Ersten Weltkriegs, unzureichende eigene Rüstung und die irrige Hoffnung auf vertragliche Einbindung bestimmten das Appeasement.',
              },
            },
            {
              title: '1938/39: „Anschluss“, Münchner Abkommen & Ende der Beschwichtigung',
              text: 'Ab **1938** ging das NS-Regime offen zur territorialen Expansion über: Im **März 1938** erzwang Hitler den **„Anschluss“ Österreichs** an das Deutsche Reich — von vielen Österreichern begrüßt, während Gegner und jüdische Bürger sofort brutaler Verfolgung ausgesetzt waren. Danach inszenierte Hitler die **Sudetenkrise** gegen die demokratische **Tschechoslowakei**. Auf der **Münchner Konferenz** (29./30. September **1938**) stimmten Großbritannien, Frankreich und Italien — **ohne Beteiligung der Tschechoslowakei** — der Abtretung des Sudetenlands zu. Chamberlain hoffte auf „Peace for our time“, doch bereits am **15. März 1939** ließ Hitler auch den tschechischen Reststaat besetzen („Protektorat Böhmen und Mähren“). Damit war endgültig klar: Hitler ging es nicht um „Selbstbestimmung deutschsprachiger Minderheiten“, sondern um schrankenlose Eroberung. Großbritannien und Frankreich beendeten das Appeasement und gaben Ende März 1939 eine **Beistandsgarantie für Polen** ab.',
              analogy: 'Das Münchner Abkommen war wie das Aufgeben einer Bergfestung für ein bloßes Versprechen — denn im Sudetenland lagen die wichtigsten Grenzbefestigungen der Tschechoslowakei.',
              takeaway: 'Spätestens der Einmarsch in Prag (März 1939) entlarvte Hitlers Eroberungsziele und zwang London und Paris zur Abkehr vom Appeasement.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welches Ereignis im März 1939 bewies den Westmächten endgültig, dass das Appeasement gescheitert war?',
                options: [
                  'Die völkerrechtswidrige Zerschlagung und Besetzung der Rest-Tschechoslowakei trotz Münchner Abkommen',
                  'Die Olympischen Spiele in Berlin',
                  'Die Unterzeichnung des Versailler Vertrags',
                ],
                correct: 0,
                why: 'Mit der Besetzung Prags am **15. März 1939** brach Hitler das Münchner Abkommen offen und unterwarf erstmals mehrheitlich nicht-deutsche Bevölkerung.',
              },
            },
          ],
          figures: [
            {
              caption: 'Schrittweise Eskalation der NS-Außenpolitik von 1933 bis Frühjahr 1939.',
              diagram: {
                type: 'timeline',
                title: 'NS-Außenpolitik: Vom Vertragsbruch zur Expansion',
                events: [
                  { when: 'Okt. 1933', label: 'Austritt aus dem Völkerbund' },
                  { when: 'März 1935', label: 'Wiedereinführung der Wehrpflicht' },
                  { when: 'März 1936', label: 'Besetzung des Rheinlands' },
                  { when: 'März 1938', label: '„Anschluss“ Österreichs' },
                  { when: 'Sept. 1938', label: 'Münchner Abkommen (Sudetenland)' },
                  { when: 'März 1939', label: 'Besetzung der Rest-Tschechei' },
                ],
              },
            },
            {
              caption: 'Vergleich der Erwartungen der Westmächte mit den tatsächlichen Zielen der NS-Führung 1938/39.',
              diagram: {
                type: 'compare',
                title: 'Appeasement vs. NS-Expansionskurs (1938/39)',
                columns: [
                  {
                    title: 'Westmächte (GB / FR)',
                    items: [
                      'Ziel: neuen Weltkrieg vermeiden & Zeit für Rüstung gewinnen',
                      'Annahme: Hitler wolle nur Revision von Versailles',
                      'Bruchpunkt: Besetzung Prags (März 1939) → Garantie für Polen',
                    ],
                  },
                  {
                    title: 'NS-Führung (Hitler)',
                    items: [
                      'Ziel: Hegemonie & Eroberungskrieg im Osten',
                      'Taktik: Verträge als Zeitgewinn, Gegner spalten',
                      'Folge: Aufrüstung belastet Finanzen, Kriegskurs eskaliert',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum war die Abtretung des Sudetenlands im Münchner Abkommen (Sept. 1938) für die Tschechoslowakei strategisch so verheerend?',
            steps: [
              'Im gebirgigen Sudetenland entlang der Grenze zu Deutschland hatte die Tschechoslowakei moderne Verteidigungsanlagen und Bunker errichtet.',
              'Mit dem Verlust dieser Gebiete und wichtiger Industriezentren war der Reststaat militärisch kaum noch zu verteidigen.',
              'Zugleich schlossen die Westmächte die Tschechoslowakei von den Verhandlungen aus — und isolierten zudem die Sowjetunion, was Stalins Misstrauen massiv verstärkte.',
            ],
            answer: 'Das Münchner Abkommen lieferte die Tschechoslowakei wehrlos aus und zerstörte Vertrauen in eine gemeinsame antihitlerische Front — ein halbes Jahr später folgte der Einmarsch in Prag.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'explore',
              focus: 'DE,AT,CZ,SK,PL,FR,GB,IT',
              ask: 'Erkunde die zentraleuropäische Lage Deutschlands, Österreichs, Tschechiens/der Slowakei und Polens — warum geriet Polen nach dem März 1939 in eine strategische Zange?',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Ordne die Stationen der eskalierenden NS-Außenpolitik von 1933 bis März 1939 chronologisch.',
              items: [
                'Austritt des Deutschen Reiches aus dem Völkerbund (Okt. 1933)',
                'Wiedereinführung der allgemeinen Wehrpflicht (März 1935)',
                'Einmarsch der Wehrmacht ins entmilitarisierte Rheinland (März 1936)',
                '„Anschluss“ Österreichs an das Deutsche Reich (März 1938)',
                'Münchner Abkommen über das Sudetenland (Sept. 1938)',
                'Besetzung der Rest-Tschechoslowakei und britische Garantie für Polen (März 1939)',
              ],
              hints: ['Völkerbund → Wehrpflicht → Rheinland → Österreich → München → Prag/Polen-Garantie.'],
              explain: 'Jeder widerspruchslos hingenommene Vertragsbruch bereitete den nächsten, aggressiveren Schritt der NS-Expansion vor.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes Ereignis bzw. Konzept der passenden Seite zu: NS-Vertragsbruch/Expansion oder Reaktion/Bündnispolitik.',
              groups: ['NS-Aufrüstung & Expansion', 'Appeasement & westliche Wende', 'Achsen-Bündnisse (DE–IT–JP)'],
              items: [
                { text: 'Wiedereinführung der Wehrpflicht 1935', group: 0 },
                { text: 'Zerschlagung der Rest-Tschechoslowakei (März 1939)', group: 0 },
                { text: 'Münchner Abkommen unter Neville Chamberlain (Sept. 1938)', group: 1 },
                { text: 'Britisch-französische Beistandsgarantie für Polen (März 1939)', group: 1 },
                { text: 'Achse Berlin–Rom mit Mussolini (1936)', group: 2 },
                { text: 'Antikominternpakt mit Japan (1936)', group: 2 },
              ],
              hints: ['Unterscheide deutsche Alleingänge, britisch-französische Reaktionen und Bündnisse mit Italien/Japan.'],
              explain: 'Während Deutschland aufrüstete und Bündnisse mit Italien und Japan schloss, wechselten Großbritannien und Frankreich erst im März 1939 vom Appeasement zur Abschreckung.',
            },
            {
              type: 'cloze',
              prompt: 'Fülle die Lücken zur Außenpolitik 1936–1939.',
              text: 'Die Beschwichtigungspolitik Großbritanniens und Frankreichs gegenüber Hitler heißt {{1}}. Auf der Konferenz in {{2}} im September 1938 wurde die Abtretung des Sudetenlands ohne Beteiligung der {{3}} beschlossen.',
              gaps: [['Appeasement', 'Appeasement-Politik'], ['München'], ['Tschechoslowakei']],
              distractors: ['Potsdam', 'Schweiz'],
              hints: ['Englischer Fachbegriff für Beschwichtigung; bayerische Hauptstadt; betroffener demokratischer Nachbarstaat.'],
              explain: 'Das Münchner Abkommen war der Höhepunkt — und wenig später das offensichtliche Scheitern — der Appeasement-Politik.',
            },
            {
              type: 'multi',
              prompt: 'Welche Motive erklären die britisch-französische Appeasement-Politik der 1930er Jahre zutreffend?',
              options: [
                'Tiefes Trauma durch die Millionen Toten des Ersten Weltkriegs',
                'Eigene militärische Rückstände, die Zeit zur Aufrüstung nötig machten',
                'Die Fehleinschätzung, Hitler lasse sich durch begrenzte Revisionen von Versailles sättigen',
                'Ein bestehendes Militärbündnis zwischen Großbritannien und der NSDAP',
              ],
              correct: [0, 1, 2],
              hints: ['Ein Militärbündnis zwischen London und Hitler gab es nie — wohl aber schmerzhafte Erinnerungen an 1914–1918.'],
              explain: 'Appeasement war Ausdruck von Kriegsangst, Rüstungsrückstand und strategischer Fehleinschätzung — nicht eines Bündnisses mit dem NS-Regime.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 2,
              sourceTitle: 'Quellenanalyse: Strategische Muster der NS-Außenpolitik 1933–1939 (Lehrtext)',
              prompt: 'Seziere diese historische Kurzanalyse: Markiere **Schein-Friedenssignal**, **Vertragsbruch** und **Wende der Westmächte**.',
              tags: [
                { id: 'signal', label: 'Schein-Friedenssignal', color: '#0284c7' },
                { id: 'bruch', label: 'Vertragsbruch', color: '#e11d48' },
                { id: 'wende', label: 'Wende der Westmächte', color: '#059669' },
              ],
              markup:
                'Um Zeit für die Aufrüstung zu gewinnen, schloss das NS-Regime [[1934 einen Nichtangriffspakt mit Polen und betonte in Reden seinen Friedenswillen|signal|Taktisches Beruhigungssignal nach außen]]. Zugleich erfolgte [[1936 der vertragswidrige Einmarsch in das entmilitarisierte Rheinland|bruch|Offener Bruch von Versailles und Locarno]]. Nach der Zerschlagung der Rest-Tschechoslowakei im März 1939 vollzogen London und Paris schließlich die Kehrtwende und gaben [[eine formelle militärische Beistandsgarantie für Polen ab|wende|Ende des Appeasements und klare rote Linie]].',
              hints: ['Polen-Pakt 1934 = taktisches Signal; Rheinland 1936 = Vertragsbruch; Garantie für Polen = Ende des Appeasements.'],
              explain: 'Quellenkritik trennt propagandistische Absichtserklärungen klar von realen Macht- und Vertragsbrüchen.',
            },
          ],
        }),
      },
      {
        id: 'sww2-l3',
        title: 'Hitler-Stalin-Pakt & Überfall auf Polen am 1. September 1939',
        goal: 'Die zynische Logik des Hitler-Stalin-Pakts, den inszenierten Kriegsausbruch am 1. September 1939 und die doppelte Besetzung Polens geografisch und historisch erfassen.',
        set: makeSet('sww2-l3-set', now, {
          kind: 'general',
          topic: 'Hitler-Stalin-Pakt & Überfall auf Polen (1939)',
          intro: 'Am 23. August 1939 schockierte ein Bündnis zweier ideologischer Todfeinde die Welt: NS-Deutschland und die Sowjetunion teilten Osteuropa geheim unter sich auf — neun Tage später begann mit dem deutschen Überfall auf Polen der Zweite Weltkrieg in Europa.',
          style: 'classic',
          format: 'workshop',
          glossary: [
            { term: 'Hitler-Stalin-Pakt', def: 'Deutsch-sowjetischer Nichtangriffspakt vom 23. August 1939 (Molotow-Ribbentrop-Pakt) inklusive geheimem Zusatzprotokoll zur Teilung Osteuropas.' },
            { term: 'Überfall auf den Sender Gleiwitz', def: 'Von der SS am 31. August 1939 inszenierter Scheinangriff („False Flag“), den Hitler als Vorwand für den Angriff auf Polen nutzte.' },
            { term: 'Sitzkrieg', def: 'Phase von September 1939 bis Frühjahr 1940 an der Westfront, in der trotz Kriegserklärung Großbritanniens und Frankreichs kaum große Bodenoffensiven stattfanden.' },
          ],
          bites: [
            {
              title: '23. August 1939: Der Hitler-Stalin-Pakt & sein geheimes Zusatzprotokoll',
              text: 'Im Sommer 1939 drängte Hitler auf den Krieg gegen **Polen** (offiziell unter dem Vorwand von Danzig und dem „Polnischen Korridor“). Um einen **Zweifrontenkrieg** gegen die Westmächte *und* die Sowjetunion zu vermeiden, überraschte die NS-Führung die Welt am **23. August 1939** mit dem **deutsch-sowjetischen Nichtangriffspakt** (**Hitler-Stalin-Pakt**, unterzeichnet von Joachim von Ribbentrop und Wjatscheslaw Molotow). Entscheidend war das **geheime Zusatzprotokoll**: Beide Diktaturen teilten Ostmitteleuropa in Interessensphären auf — West- und Zentralpolen für Deutschland, Ostpolen, Finnland, Estland, Lettland und Bessarabien (später auch Litauen) für die **Sowjetunion**. Stalin gewann damit Zeit und Territorium nach dem Scheitern seiner Gespräche mit den Westmächten; Hitler erhielt freie Hand im Osten und wichtige sowjetische Rohstofflieferungen.',
              analogy: 'Der Pakt war keine ideologische Freundschaft, sondern ein zynisches Zweckgeschäft auf Zeit: Beide Diktatoren wussten, dass ein späterer Zusammenstoß wahrscheinlich war, nutzten aber den Moment auf Kosten ihrer Nachbarstaaten.',
              takeaway: 'Der Hitler-Stalin-Pakt sicherte Hitler den Rücken gegen die UdSSR und teilte Polen sowie das Baltikum im geheimen Zusatzprotokoll zwischen beiden Diktaturen auf.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was vereinbarten NS-Deutschland und die Sowjetunion im **geheimen Zusatzprotokoll** vom 23. August 1939?',
                options: [
                  'Die Aufteilung Polens und weiter Teile Ostmitteleuropas in eine deutsche und eine sowjetische Interessensphäre',
                  'Die sofortige gemeinsame Demokratisierung Osteuropas',
                  'Den sofortigen Beitritt der Sowjetunion zur Achse Berlin–Rom',
                ],
                correct: 0,
                why: 'Im geheimen Zusatzprotokoll zogen beide Diktaturen buchstäblich eine Demarkationslinie quer durch souveräne Nachbarstaaten — insbesondere Polen und das Baltikum.',
              },
            },
            {
              title: '1. September 1939: Inszenierter Vorwand & Beginn des Weltkriegs',
              text: 'In den frühen Morgenstunden des **1. September 1939** griffen deutsche Streitkräfte — beginnend mit dem Beschuss der polnischen **Westerplatte** bei Danzig durch das Linienschiff *Schleswig-Holstein* sowie Luftangriffen auf Städte wie Wieluń — ohne Kriegserklärung Polen an. Als propagandistischen Vorwand hatte die SS am Abend zuvor den **Überfall auf den Sender Gleiwitz** inszeniert und dabei sogar einen ermordeten KZ-Häftling als angeblichen Beweis zurückgelassen („Seit 5:45 Uhr wird jetzt zurückgeschossen“ — eine offene Propagandalüge Hitlers). Am **3. September 1939** lösten **Großbritannien** und **Frankreich** ihre Beistandsgarantie ein und erklärten dem Deutschen Reich den Krieg. Der **Zweite Weltkrieg in Europa** hatte begonnen (in Ostasien tobte bereits seit 1937 der Zweite Japanisch-Chinesische Krieg).',
              pitfall: 'Obwohl Großbritannien und Frankreich am 3. September den Krieg erklärten, kam es im Westen zunächst zu keiner großen Entlastungsoffensive für Polen — diese Monate heißen **„Sitzkrieg“** (französisch *drôle de guerre*).',
              takeaway: 'Am 1. September 1939 begann mit dem deutschen Überfall auf Polen der Zweite Weltkrieg in Europa; am 3. September erklärten Großbritannien und Frankreich Deutschland den Krieg.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Hitlers berühmter Satz vom 1. September 1939 („Seit 5:45 Uhr wird jetzt zurückgeschossen“) beruhte auf einem realen polnischen Großangriff auf Deutschland.',
                answer: false,
                why: 'Es war eine gezielte Propagandalüge: Der „Überfall auf den Sender Gleiwitz“ war von der SS selbst inszeniert worden, um einen geplanten Angriffskrieg als Verteidigung zu tarnen.',
              },
            },
            {
              title: 'Doppelte Besetzung Polens & Beginn des Vernichtungsterrors',
              text: 'Die polnische Armee leistete erbitterten Widerstand, war aber den mobilen deutschen Panzer- und Luftwaffenverbänden sowie der strategischen Umklammerung unterlegen. Am **17. September 1939** marschierte vertragsgemäß auch die **Rote Armee** in Ostpolen ein — die polnische Führung musste ins Exil fliehen, Warschau kapitulierte Ende September, die letzten Einheiten Anfang Oktober. Schon im Herbst 1939 zeigte sich der verbrecherische Charakter des Krieges: Deutsche **Einsatzgruppen** von SS und Polizei ermordeten systematisch Zehntausende polnische Intellektuelle, Priester, Lehrer und Juden („Intelligenzaktion“), um Polen dauerhaft zu enthaupten; weite Teile wurden als **Generalgouvernement** brutal ausgebeutet. Auch im sowjetisch besetzten Ostpolen folgten Massendeportationen und im Frühjahr 1940 die Ermordung von rund **22.000 polnischen Offizieren** und Intellektuellen durch den sowjetischen Geheimdienst NKWD (Massaker von **Katyn**).',
              analogy: 'Polen wurde im September 1939 nicht bloß militärisch besiegt, sondern von zwei totalitären Diktaturen von Westen und Osten zerrissen und systematisch terrorisiert.',
              takeaway: 'Polen wurde im September 1939 doppelt besetzt (1.9. Deutschland, 17.9. UdSSR) und sofort Schauplatz massiver Besatzungs- und Mordverbrechen.',
              check: {
                type: 'choice',
                q: 'Was geschah am **17. September 1939** im Osten Polens?',
                options: [
                  'Die sowjetische Rote Armee marschierte gemäß dem geheimen Zusatzprotokoll des Hitler-Stalin-Pakts in Ostpolen ein',
                  'Britische und französische Truppen landeten in Warschau',
                  'Deutschland zog seine Truppen hinter die Oder zurück',
                ],
                correct: 0,
                why: 'Am **17. September 1939** besetzte die Sowjetunion den ihr im geheimen Zusatzprotokoll zugesprochenen Ostteil Polens.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die beiderseitigen Kalküle hinter dem Hitler-Stalin-Pakt vom 23. August 1939.',
              diagram: {
                type: 'compare',
                title: 'Kalkül im Hitler-Stalin-Pakt (August 1939)',
                columns: [
                  {
                    title: 'NS-Deutschland (Hitler)',
                    items: [
                      'Vermeidung eines Zweifrontenkrieges 1939',
                      'Freie Hand für den Überfall auf Polen',
                      'Sowjetische Rohstofflieferungen (Öl, Getreide)',
                    ],
                  },
                  {
                    title: 'Sowjetunion (Stalin)',
                    items: [
                      'Zeitgewinn zur Aufrüstung der Roten Armee',
                      'Territoriale Pufferzone: Ostpolen & Baltikum',
                      'Hoffnung auf gegenseitige Schwächung von DE und Westmächten',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Eskalationskette vom Pakt bis zur vollständigen Besetzung Polens innerhalb von sechs Wochen.',
              diagram: {
                type: 'timeline',
                title: 'August–Oktober 1939: Ausbruch des Zweiten Weltkriegs',
                events: [
                  { when: '23. Aug. 1939', label: 'Hitler-Stalin-Pakt + Geheimprotokoll' },
                  { when: '31. Aug. 1939', label: 'Inszenierter „Sender Gleiwitz“-Vorfall' },
                  { when: '1. Sept. 1939', label: 'Deutscher Überfall auf Polen' },
                  { when: '3. Sept. 1939', label: 'Kriegserklärung von GB & Frankreich' },
                  { when: '17. Sept. 1939', label: 'Sowjetischer Einmarsch in Ostpolen' },
                  { when: 'Anf. Okt. 1939', label: 'Ende der Kämpfe; doppelte Besetzung' },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum war der „Sender Gleiwitz“-Vorfall am 31. August 1939 ein klassisches Beispiel für NS-Kriegspropaganda?',
            steps: [
              'Die NS-Führung wollte den längst festgelegten Angriffskrieg gegen Polen vor der eigenen Bevölkerung und der Weltöffentlichkeit als „Notwehr“ darstellen.',
              'SS-Männer in Zivilkleidung stürmten den deutschen Radiosender Gleiwitz nahe der polnischen Grenze, sendeten einen kurzen Aufruf auf Polnisch und legten einen ermordeten Häftling als angeblichen „Angreifer“ ab.',
              'Bereits Stunden später nutzte Hitler diese Fälschung in seiner Reichstagsrede am 1. September als vorgebliche Rechtfertigung des Überfalls.',
            ],
            answer: 'Der inszenierte Zwischenfall zeigt, wie systematisch das NS-Regime **Lüge und Gewalt** verknüpfte, um einen geplanten Angriffskrieg propagandistisch zu verschleiern.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'DE,PL,RU,GB,FR,LT,LV,EE,FI',
              ask: 'Verorte auf der Europakarte die Hauptakteure und betroffenen Staaten des Herbstes 1939 (Deutschland, Polen, Russland/UdSSR, Großbritannien, Frankreich, das Baltikum und Finnland).',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Ordne die Ereignisse von August bis September 1939 in exakter zeitlicher Abfolge.',
              items: [
                'Unterzeichnung des Hitler-Stalin-Pakts mit geheimem Zusatzprotokoll (23. Aug. 1939)',
                'Inszenierter Scheinüberfall auf den Sender Gleiwitz durch die SS (31. Aug. 1939)',
                'Deutscher Überfall auf Polen am frühen Morgen (1. Sept. 1939)',
                'Kriegserklärung Großbritanniens und Frankreichs an Deutschland (3. Sept. 1939)',
                'Einmarsch der Roten Armee in Ostpolen (17. Sept. 1939)',
              ],
              hints: ['Pakt → Gleiwitz → 1. September → 3. September → 17. September.'],
              explain: 'In weniger als vier Wochen kippte Europa durch den Pakt und die doppelte Invasion Polens in den Zweiten Weltkrieg.',
            },
            {
              type: 'connect',
              afterBite: 0,
              prompt: 'Verbinde jeden Akteur des Sommers/Herbstes 1939 mit seiner historischen Handlung.',
              nodes: [
                { id: 'de', label: 'NS-Deutschland', role: 'Aggressor' },
                { id: 'su', label: 'Sowjetunion', role: 'Paktpartner 1939' },
                { id: 'west', label: 'Großbritannien & Frankreich', role: 'Westmächte' },
                { id: 'pl_west', label: 'Überfall auf Polen (1. Sept.)', role: 'Ereignis' },
                { id: 'pl_ost', label: 'Besetzung Ostpolens (17. Sept.)', role: 'Ereignis' },
                { id: 'decl', label: 'Kriegserklärung (3. Sept.)', role: 'Ereignis' },
              ],
              edgeKinds: [{ id: 'act', label: 'führt aus', tone: 'primary' }],
              expected: [
                { from: 'de', to: 'pl_west', kind: 'act' },
                { from: 'su', to: 'pl_ost', kind: 'act' },
                { from: 'west', to: 'decl', kind: 'act' },
              ],
              hints: ['1. September = Deutschland; 3. September = GB/FR; 17. September = Sowjetunion.'],
              explain: 'Die drei Daten 1., 3. und 17. September 1939 markieren den Beginn des Krieges in Europa und die doppelte Besetzung Polens.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Kerndaten zum Ausbruch des Zweiten Weltkriegs in Europa.',
              text: 'Am 23. August 1939 schlossen NS-Deutschland und die Sowjetunion den {{1}}. Am {{2}} überfiel Deutschland Polen; zwei Tage später erklärten Großbritannien und {{3}} dem Deutschen Reich den Krieg.',
              gaps: [
                ['Hitler-Stalin-Pakt', 'Molotow-Ribbentrop-Pakt', 'deutsch-sowjetischen Nichtangriffspakt'],
                ['1. September 1939', '1.9.1939'],
                ['Frankreich'],
              ],
              distractors: ['Münchner Abkommen', 'Italien'],
              hints: ['Pakt der beiden Diktatoren; genaues Datum des Überfalls; westlicher Verbündeter Großbritanniens.'],
              explain: 'Der 1. September 1939 gilt als Beginn des Zweiten Weltkriegs in Europa — vorbereitet durch den Hitler-Stalin-Pakt.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den historischen Irrtum in dieser Beschreibung des Jahres 1939.',
              steps: [
                'Im geheimen Zusatzprotokoll des Hitler-Stalin-Pakts teilten Deutschland und die UdSSR Ostmitteleuropa in Interessensphären auf.',
                'Großbritannien und Frankreich erklärten dem Deutschen Reich am 3. September 1939 den Krieg.',
                'Die Sowjetunion trat im September 1939 sofort an der Seite Polens in den Krieg ein, um Warschau gegen die Wehrmacht zu verteidigen.',
              ],
              errorIndex: 2,
              fixes: [
                'Genau umgekehrt: Die Rote Armee marschierte am 17. September 1939 in Ostpolen ein und besetzte gemeinsam mit NS-Deutschland das polnische Staatsgebiet.',
                'Großbritannien erklärte erst 1941 den Krieg.',
                'Der Hitler-Stalin-Pakt wurde erst nach dem Ende des Krieges 1945 geschlossen.',
              ],
              correctFix: 0,
              hints: ['Auf wessen Seite stand die Sowjetunion im September 1939 aufgrund des geheimen Zusatzprotokolls?'],
              explain: 'Erst nach dem deutschen Überfall auf die Sowjetunion im Juni 1941 wurde die UdSSR Teil der Anti-Hitler-Koalition; 1939 kooperierte sie noch mit NS-Deutschland bei der Teilung Polens.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über die Besetzung Polens ab Herbst 1939 sind zutreffend?',
              options: [
                'Deutsche Einsatzgruppen ermordeten schon 1939 systematisch Teile der polnischen Bildungselite und jüdische Bürger',
                'Im sowjetisch besetzten Ostpolen ermordete der NKWD im Frühjahr 1940 rund 22.000 polnische Offiziere und Intellektuelle (Katyn)',
                'Ein Teil Polens wurde annektiert, ein anderer Teil als „Generalgouvernement“ rücksichtslos ausgebeutet',
                'Nach dem 3. September 1939 startete Frankreich sofort eine Großoffensive bis nach Berlin',
              ],
              correct: [0, 1, 2],
              hints: ['Erinnere dich an den Begriff „Sitzkrieg“ an der Westfront im Herbst/Winter 1939/40.'],
              explain: 'An der Westfront herrschte monatelang „Sitzkrieg“, während Polen sofort der brutalen doppelten Besatzungsherrschaft ausgesetzt war.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sww2-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest 1: Von Weimar bis zum 1. September 1939',
      intro: 'Prüfe dein Wissen über das Scheitern der Weimarer Republik, die Errichtung der NS-Diktatur, das Appeasement und den Kriegsausbruch 1939.',
      labs: [],
      tasks: [
        {
          type: 'order',
          prompt: 'Ordne diese fünf Schlüsseljahr-Ereignisse zwischen 1929 und 1939 chronologisch.',
          items: [
            'Weltwirtschaftskrise nach dem New Yorker Börsencrash (1929)',
            'Ernennung Hitlers zum Reichskanzler & Ermächtigungsgesetz (1933)',
            'Einmarsch der Wehrmacht ins entmilitarisierte Rheinland (1936)',
            'Münchner Abkommen über das Sudetenland (1938)',
            'Hitler-Stalin-Pakt & Überfall auf Polen (Aug./Sept. 1939)',
          ],
          hints: ['1929 → 1933 → 1936 → 1938 → 1939.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Instrument bzw. Ereignis der richtigen Phase (1933/34 Innenpolitik vs. 1935–1939 Außenpolitik) zu.',
          groups: ['Machtsicherung & Diktatur im Inneren (1933/34)', 'Expansion & Weg in den Krieg (1935–1939)'],
          items: [
            { text: 'Reichstagsbrandverordnung (28. Feb. 1933)', group: 0 },
            { text: 'Ermächtigungsgesetz & Verbot anderer Parteien', group: 0 },
            { text: 'Gleichschaltung von Ländern, Gewerkschaften & Medien', group: 0 },
            { text: '„Anschluss“ Österreichs (März 1938)', group: 1 },
            { text: 'Zerschlagung der Rest-Tschechoslowakei (März 1939)', group: 1 },
            { text: 'Hitler-Stalin-Pakt & Überfall auf Polen (1939)', group: 1 },
          ],
          hints: ['Innenpolitische Ausschaltung der Demokratie vs. außenpolitische Expansion.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei Schlüsselbegriffe aus Stufe 1.',
          text: 'Die Lüge rechter Eliten, das deutsche Heer sei 1918 „im Felde unbesiegt“ und verraten worden, heißt {{1}}. Mit dem {{2}} vom März 1933 entmachtete sich der Reichstag selbst. Die Beschwichtigungspolitik Londons und Paris’ bis März 1939 nennt man {{3}}.',
          gaps: [['Dolchstoßlegende'], ['Ermächtigungsgesetz'], ['Appeasement', 'Appeasement-Politik']],
          distractors: ['Blitzkrieg', 'Sitzkrieg'],
          hints: ['Geschichtsmythos nach 1918; Gesetz vom 23./24. März 1933; englischer Fachbegriff für Beschwichtigung.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu den Ereignissen von 1933 bis 1939 sind historisch richtig?',
          options: [
            'Bei der Abstimmung über das Ermächtigungsgesetz 1933 stimmte die SPD als einzige anwesende Partei geschlossen dagegen',
            'Nach der Besetzung der Rest-Tschechoslowakei im März 1939 gaben Großbritannien und Frankreich eine Garantie für Polen ab',
            'Im geheimen Zusatzprotokoll des Hitler-Stalin-Pakts wurde Ostmitteleuropa zwischen Deutschland und der Sowjetunion aufgeteilt',
            'Die NSDAP gewann 1932 in freien Wahlen über 55 % der Stimmen',
          ],
          correct: [0, 1, 2],
          hints: ['Wie hoch war das Maximum der NSDAP in freien Wahlen 1932?'],
        },
        {
          type: 'spotError',
          prompt: 'Entlarve den sachlichen Fehler in dieser Zusammenfassung des Jahres 1939.',
          steps: [
            'Am 23. August 1939 unterzeichneten NS-Deutschland und die Sowjetunion den Hitler-Stalin-Pakt.',
            'Am 1. September 1939 überfiel NS-Deutschland Polen unter dem Vorwand des inszenierten Überfalls auf den Sender Gleiwitz.',
            'Daraufhin erklärten die USA und die Sowjetunion am 3. September 1939 dem Deutschen Reich den Krieg.',
          ],
          errorIndex: 2,
          fixes: [
            'Am 3. September 1939 erklärten **Großbritannien und Frankreich** Deutschland den Krieg — die Sowjetunion marschierte am 17. September selbst in Ostpolen ein, und die USA traten erst im Dezember 1941 ein.',
            'Der Hitler-Stalin-Pakt wurde 1933 geschlossen.',
            'Der Überfall auf Polen begann am 17. September 1939.',
          ],
          correctFix: 0,
          hints: ['Welche beiden europäischen Mächte hatten Polen im März 1939 eine Beistandsgarantie gegeben?'],
        },
      ],
    }),
    project: {
      title: 'Historische Ursachen-Analyse: Wie konnte aus einer Demokratie binnen sechs Jahren ein Weltkriegs-Regime werden?',
      brief: 'Verfasse eine strukturierte historische Analyse (ca. 12–16 Sätze), die die drei Etappen **Weimarer Krise (1929–1932)**, **Errichtung der NS-Diktatur (1933/34)** und **außenpolitische Eskalation (1935–1939)** kausal miteinander verknüpft.',
      steps: [
        'Weimarer Krise: Erkläre das Zusammenspiel aus Weltwirtschaftskrise, Präsidialkabinetten (Art. 48) und antidemokratischen Eliten — und widerlege den Mythos einer „absoluten freien Mehrheit“ der NSDAP.',
        'Machtsicherung 1933/34: Zeige die Funktion von Reichstagsbrandverordnung, Ermächtigungsgesetz und Gleichschaltung.',
        'Weg in den Krieg 1935–1939: Erkläre, warum Appeasement (Münchner Abkommen) Hitler nicht stoppte und welche Schlüsselrolle der Hitler-Stalin-Pakt für den 1. September 1939 spielte.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Präzise Erklärung des Scheiterns Weimars (Wirtschaft, Art. 48, Eliten, keine freie NSDAP-Mehrheit)', points: 3 },
        { criterion: 'Saubere Unterscheidung von Reichstagsbrandverordnung, Ermächtigungsgesetz und Gleichschaltung', points: 3 },
        { criterion: 'Schlüssige Darstellung von Appeasement, Münchner Abkommen und Prag (März 1939)', points: 2 },
        { criterion: 'Treffende Einordnung des Hitler-Stalin-Pakts und des 1./3./17. September 1939', points: 2 },
      ],
      solution:
        'Die Weimarer Republik scheiterte nicht an einem einzelnen Ereignis, sondern an der Kumulation aus den Nachwirkungen von Versailles, antidemokratischen Eliten (Dolchstoßlegende) und der Weltwirtschaftskrise ab 1929 mit über sechs Millionen Arbeitslosen. Da demokratische Mehrheiten zerbrachen, regierten ab 1930 Präsidialkabinette per Notverordnungen (Art. 48 WRV). Obwohl die NSDAP in freien Wahlen nie die absolute Mehrheit erreichte (maximal 37,3 % im Juli 1932), übertrug Reichspräsident Hindenburg Hitler am 30. Januar 1933 auf Drängen konservativer Berater das Kanzleramt. Binnen weniger Monate zerstörte das Regime den Rechtsstaat: Die Reichstagsbrandverordnung (28. Feb. 1933) hob die Grundrechte auf, das Ermächtigungsgesetz (23./24. März 1933, gegen die Stimmen der SPD) beseitigte die Gewaltenteilung, und die Gleichschaltung unterwarf Länder, Gewerkschaften, Parteien und Medien der NSDAP. Außenpolitisch verband Hitler Friedensrhetorik mit schneller Aufrüstung, dem Bruch des Versailler Vertrags (Wehrpflicht 1935, Rheinland 1936) und Expansion („Anschluss“ Österreichs 1938). Großbritannien und Frankreich versuchten zunächst durch Appeasement (Münchner Abkommen im Sept. 1938), einen neuen Weltkrieg zu verhindern; erst Hitlers Bruch dieses Abkommens durch die Besetzung der Rest-Tschechoslowakei im März 1939 führte zur Garantie für Polen. Um einen Zweifrontenkrieg zu vermeiden, schloss Hitler am 23. August 1939 den Hitler-Stalin-Pakt, dessen geheimes Zusatzprotokoll Ostmitteleuropa aufteilte. So begann am 1. September 1939 der deutsche Überfall auf Polen, gefolgt von den Kriegserklärungen Großbritanniens und Frankreichs (3. Sept.) und dem sowjetischen Einmarsch in Ostpolen (17. Sept.).',
    },
  };

  const s2: Stage = {
    id: 'sww2-st2',
    name: 'Stufe 2: Blitzkrieg, Westfeldzug & Vernichtungskrieg im Osten (1940–1942)',
    goal: 'Den schnellen deutschen Sieg im Westen 1940, die britische Behauptung in der Luftschlacht um England, den Charakter des Vernichtungskriegs gegen die Sowjetunion sowie die Schlüsselrolle von Logistik, Atlantikschlacht und Enigma verstehen.',
    sheet: `# Der Zweite Weltkrieg – Stufe 2 Spickzettel (1940–1942)

- **Nord- & Westfeldzug 1940:** April 1940 Besetzung Dänemarks & Norwegens → **10. Mai 1940** Angriff auf Niederlande, Belgien, Luxemburg & Frankreich → **Sichelschnittplan** durch die Ardennen umgeht die **Maginot-Linie** → **Dünkirchen** (Mai/Juni 1940: Rettung von ~338.000 alliierten Soldaten) → **22. Juni 1940** Waffenstillstand von Compiègne → Nordfrankreich besetzt, Südfrankreich = **Vichy-Regime** (Kollaboration), Exilwiderstand unter **Charles de Gaulle**
- **Luftschlacht um England (Sommer–Herbst 1940):** Premier **Winston Churchill** lehnt Frieden mit Hitler ab · Royal Air Force (RAF) nutzt **Radar** (*Chain Home*) & zentrale Luftraumkoordination (*Dowding-System*) → Scheitern der deutschen Luftüberlegenheit → „Unternehmen Seelöwe“ (Invasion) verschoben/abgesagt; „The Blitz“ bombardiert britische Städte
- **Unternehmen Barbarossa (22. Juni 1941):** Vertragsbruch gegen die UdSSR mit über **3 Millionen Soldaten** → von Beginn an geplanter **ideologischer Vernichtungskrieg** (Kommissarbefehl, Kriegsgerichtsbarkeitserlass, „Hungerplan“, Massenmord durch Einsatzgruppen) → Vorstoß bis vor **Moskau** & Belagerung **Leningrads** (ca. 900 Tage, über 1 Mio. zivile Tote) → **Dez. 1941** sowjetische Gegenoffensive vor Moskau: Scheitern des Blitzkrieg-Konzepts
- **Nordafrika & Atlantikschlacht:** Kampf um Nordafrika & den **Suezkanal** (italienischer Vorstoß, deutsches Afrikakorps unter Rommel vs. britische Truppen; Nachschub als Hauptproblem) · **Atlantikschlacht** = Ringen um britische Lebensadern (Konvois aus USA/Kanada vs. deutsche U-Boote / „Rudeltaktik“)
- **Bletchley Park & Enigma:** Britische Kryptoanalytiker (aufbauend auf polnischer Vorarbeit durch Marian Rejewski; **Alan Turing** & die elektromechanische **Bombe**) entschlüsseln verschlüsselte Wehrmachts- und Marinefunksprüche (**Ultra**) → entscheidender Vorsprung bei Konvoi-Umleitung, Nordafrika & Invasion`,
    lessons: [
      {
        id: 'sww2-l4',
        title: 'Westfeldzug 1940, Dünkirchen, Fall Frankreichs & Luftschlacht um England',
        goal: 'Verstehen, wie der Sichelschnittplan Frankreich überraschte, welche Bedeutung Dünkirchen und Vichy hatten und warum Großbritannien 1940 standhielt.',
        set: makeSet('sww2-l4-set', now, {
          kind: 'general',
          topic: 'Westfeldzug 1940, Dünkirchen, Vichy & Luftschlacht um England',
          intro: 'Innerhalb von sechs Wochen brach im Frühsommer 1940 die französische Verteidigung zusammen — doch über den Ärmelkanal hinweg scheiterte Hitlers Versuch, Großbritannien zur Aufgabe zu zwingen.',
          style: 'classic',
          format: 'story',
          glossary: [
            { term: 'Maginot-Linie', def: 'Stark ausgebaute französische Festungslinie entlang der deutsch-französischen Grenze (ohne vollständige Fortsetzung bis zur Nordsee).' },
            { term: 'Sichelschnittplan', def: 'Deutscher Operationsplan 1940: Panzervorstoß durch die bewaldeten Ardennen Richtung Ärmelkanal, um die nach Belgien eingerückten alliierten Truppen abzuschneiden.' },
            { term: 'Vichy-Regime', def: 'Autoritäre, mit NS-Deutschland kollaborierende französische Regierung im unbesetzten Süden (1940–1944) unter Marschall Philippe Pétain.' },
            { term: 'Chain Home', def: 'Britisches Frühwarn-Radarsystem an der Südküste, das anfliegende deutsche Flugzeuge frühzeitig ortete.' },
          ],
          bites: [
            {
              title: 'Frühjahr 1940: Skandinavien & der Sichelschnitt durch die Ardennen',
              text: 'Nach dem monatelangen „Sitzkrieg“ besetzte die Wehrmacht im **April 1940** **Dänemark** und **Norwegen** (vor allem zur Sicherung schwedischer Eisenerzlieferungen über Narvik und atlantischer Stützpunkte). Am **10. Mai 1940** begann der **Westfeldzug** gegen die neutralen **Niederlande**, **Belgien**, **Luxemburg** und **Frankreich**. Die französische Führung erwartete einen Hauptstoß wie 1914 durch Mittelbelgien und vertraute im Süden auf die stark befestigte **Maginot-Linie**. Doch die deutschen Panzerverbände brachen überraschend durch die hügeligen, als „panzerungängig“ eingeschätzten **Ardennen** (Sedan) Richtung Ärmelkanal durch (**Sichelschnittplan**). Durch eng koordinierte Panzer-, Funk- und Luftwaffeneinsätze (**Bewegungskrieg**, populär oft „Blitzkrieg“ genannt) wurden starke französische und britische Verbände in Nordfrankreich und Belgien eingekesselt.',
              analogy: 'Während die Alliierten ihre starke Deckung nach vorne in Richtung Belgien schoben, traf der Vorstoß durch die Ardennen genau in die ungeschützte Flanke.',
              takeaway: 'Der überraschende Panzervorstoß durch die Ardennen (Sichelschnittplan) umging die Maginot-Linie und schnitt die alliierten Hauptkräfte ab.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie umging die Wehrmacht im Mai 1940 die stark befestigte französische Maginot-Linie?',
                options: [
                  'Durch den Angriff über Benelux und den überraschenden Panzervorstoß durch die Ardennen (Sichelschnittplan)',
                  'Durch eine Seelandung an der französischen Mittelmeerküste',
                  'Durch einen Marsch über die Schweiz',
                ],
                correct: 0,
                why: 'Der **Sichelschnittplan** führte mobile Panzerdivisionen durch die Ardennen bis an den Ärmelkanal und machte die statische Maginot-Linie wirkungslos.',
              },
            },
            {
              title: 'Dünkirchen, Waffenstillstand & die Spaltung Frankreichs (Vichy vs. Freies Frankreich)',
              text: 'Eingeschlossen am Strand von **Dünkirchen** gelang den Briten zwischen Ende Mai und 4. Juni 1940 eine erstaunliche Rettungsaktion (**Operation Dynamo**): Mit Kriegsschiffen und Hunderten zivilen Booten wurden rund **338.000 britische und französische Soldaten** über den Ärmelkanal evakuiert — ihr schweres Gerät ging verloren, doch der Kern der britischen Armee überlebte. Frankreich brach militärisch zusammen; am **22. Juni 1940** unterzeichnete es in **Compiègne** (im selben Eisenbahnwagen wie 1918) den Waffenstillstand. Das Land wurde geteilt: Norden und Atlantikküste kamen unter direkte deutsche Besatzung, im Süden regierte das autoritäre **Vichy-Regime** unter Marschall **Philippe Pétain**, das mit NS-Deutschland kollaborierte und später auch an der Deportation von Juden mitwirkte. Von London aus rief General **Charles de Gaulle** dagegen über die BBC zum Weiterkämpfen auf (**Freies Frankreich**).',
              pitfall: 'Dünkirchen war kein militärischer Sieg, sondern eine geordnete Evakuierung nach einer schweren Niederlage — politisch und moralisch aber entscheidend, weil Großbritannien dadurch weiterkämpfen konnte.',
              takeaway: 'Bei Dünkirchen wurden ~338.000 Soldaten gerettet; Frankreich spaltete sich nach dem Waffenstillstand in besetzte Zone, Vichy-Kollaboration und de Gaulles Exilwiderstand.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Das französische Vichy-Regime unter Marschall Pétain leitete von London aus den bewaffneten Widerstand gegen NS-Deutschland.',
                answer: false,
                why: 'Genau umgekehrt: **Vichy** (Pétain) war das kollaborierende Regime in Südfrankreich, während **Charles de Gaulle** von London aus das „Freie Frankreich“ aufbaute.',
              },
            },
            {
              title: 'Luftschlacht um England (1940): Churchill, Radar & die erste deutsche Niederlage',
              text: 'Hitler erwartete nach dem Fall Frankreichs ein Einlenken Großbritanniens. Doch der neue Premierminister **Winston Churchill** lehnte jeden Verhandlungsfrieden mit der NS-Diktatur ab. Um eine geplante Landung (**Unternehmen Seelöwe**) vorzubereiten, versuchte die deutsche **Luftwaffe** von Juli bis Oktober 1940 die Lufthoheit über Südengland zu erringen (**Luftschlacht um England** / *Battle of Britain*). Die britische **Royal Air Force (RAF)** siegte vor allem aus vier Gründen: (1) Das Küsten-**Radar** (*Chain Home*) und das integrierte Leitsystem (*Dowding-System*) führten Jäger präzise an die Bomber heran, (2) britische Piloten kämpften über eigenem Gebiet (gerettete Piloten konnten weiterfliegen, deutsche gerieten in Gefangenschaft), (3) deutsche Begleitjäger hatten über England nur wenige Minuten Flugzeit, und (4) die Luftwaffe wechselte im September verhängnisvoll von Flugplätzen auf Terrorangriffe gegen London und andere Städte (**„The Blitz“**). Im Herbst 1940 musste Hitler die Invasion auf unbestimmte Zeit verschieben.',
              analogy: 'Das britische Radar- und Leitsystem wirkte wie ein Frühwarn-Nervensystem: Statt blind zu patrouillieren, schickte die RAF ihre begrenzten Jäger genau dorthin, wo die Gefahr anflog.',
              takeaway: 'Radar, kluge Luftverteidigung und Churchills Entschlossenheit verhinderten 1940 die Invasion Großbritanniens — NS-Deutschland erlitt seinen ersten strategischen Rückschlag.',
              check: {
                type: 'choice',
                q: 'Welcher technische und organisatorische Vorteil half der britischen RAF 1940 entscheidend gegen die deutsche Luftwaffe?',
                options: [
                  'Die Kombination aus Frühwarn-Radar (Chain Home) und zentraler Jäger-Leitung (Dowding-System)',
                  'Eine massive Überzahl britischer Landungsschiffe im Ärmelkanal',
                  'Die vollständige Zerstörung der deutschen Industrie bereits im Sommer 1940',
                ],
                correct: 0,
                why: 'Das integrierte **Radar- und Leitsystem** erlaubte es der RAF, ihre Kräfte punktgenau einzusetzen, statt ständig Treibstoff auf Patrouillen zu verbrauchen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Der operative Ablauf des Westfeldzugs und der Luftschlacht um England 1940.',
              diagram: {
                type: 'flow',
                title: 'Kriegsjahr 1940 im Westen',
                steps: [
                  'April 1940: Besetzung Dänemarks & Norwegens',
                  '10. Mai 1940: Sichelschnitt durch die Ardennen',
                  'Ende Mai 1940: Evakuierung bei Dünkirchen (~338.000)',
                  '22. Juni 1940: Waffenstillstand & Teilung (Vichy)',
                  'Juli–Okt. 1940: RAF gewinnt Luftschlacht um England',
                ],
                highlight: 'Juli–Okt. 1940: RAF gewinnt Luftschlacht um England',
              },
            },
            {
              caption: 'Die drei politischen Realitäten Frankreichs nach dem Waffenstillstand vom Juni 1940.',
              diagram: {
                type: 'compare',
                title: 'Frankreich nach dem 22. Juni 1940',
                columns: [
                  {
                    title: 'Besetzte Zone (Nord & West)',
                    items: ['Direkte deutsche Militärverwaltung', 'Umfasste Paris & Atlantikküste', 'Hohe Besatzungskosten & Zwangsarbeit'],
                  },
                  {
                    title: 'Vichy-Regime (Süden)',
                    items: ['Autoritärer Staat unter Marschall Pétain', 'Kollaboration mit NS-Deutschland', 'Ab Nov. 1942 ebenfalls deutsch besetzt'],
                  },
                  {
                    title: 'Freies Frankreich (Exil)',
                    items: ['Geführt von Charles de Gaulle (London)', 'Aufruf zum Widerstand über BBC', 'Aufbau freier Streitkräfte & Kolonialbasen'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum erwies sich der Wechsel der deutschen Luftwaffe von Angriffen auf RAF-Flugplätze hin zu Bombardierungen Londons („The Blitz“) im September 1940 als strategischer Fehler?',
            steps: [
              'Bis Anfang September standen britische Flugplätze und Bodenstationen unter schwerstem Druck; die RAF verlor viele Piloten und Maschinen.',
              'Als die Luftwaffe ab dem 7. September stattdessen großflächig London bombardierte, erhielten die RAF-Basen dringend benötigte Atempause zur Reparatur.',
              'Zugleich brach die Moral der britischen Bevölkerung trotz schwerer ziviler Opfer nicht zusammen — die Lufthoheit für „Unternehmen Seelöwe“ blieb unerreicht.',
            ],
            answer: 'Der Wechsel auf Terrorangriffe gegen Städte kostete Tausende Zivilisten das Leben, rettete der RAF aber ihre Einsatzbasen und besiegelte das Scheitern der deutschen Invasionspläne.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'quiz',
              focus: 'DE,NL,BE,LU,FR,GB,DK,NO',
              ask: 'Verorte die Staaten des Nord- und Westfeldzugs 1940 (Dänemark, Norwegen, Benelux, Frankreich, Großbritannien) und betrachte die strategische Barriere des Ärmelkanals.',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die zentralen Ereignisse des Kriegsjahres 1940 in West- und Nordeuropa in die richtige Reihenfolge.',
              items: [
                'Deutsche Besetzung Dänemarks und Norwegens (April 1940)',
                'Beginn des Westfeldzugs und Panzervorstoß durch die Ardennen (10. Mai 1940)',
                'Evakuierung alliierter Truppen bei Dünkirchen (Ende Mai/Anfang Juni 1940)',
                'Waffenstillstand von Compiègne und Entstehung des Vichy-Regimes (22. Juni 1940)',
                'Scheitern der deutschen Luftwaffe in der Luftschlacht um England (Herbst 1940)',
              ],
              hints: ['Skandinavien → Ardennen → Dünkirchen → Compiègne → Luftschlacht um England.'],
              explain: 'Auf scheinbar unaufhaltsame Siege auf dem Festland folgte noch im selben Jahr die erste strategische Grenze über dem Ärmelkanal.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Person, Maßnahme oder Technik dem richtigen Themenfeld von 1940 zu.',
              groups: ['Westfeldzug & Fall Frankreichs', 'Luftschlacht um England'],
              items: [
                { text: 'Sichelschnittplan durch die Ardennen', group: 0 },
                { text: 'Umgehung der französischen Maginot-Linie', group: 0 },
                { text: 'Kollaborationsregime von Vichy unter Pétain', group: 0 },
                { text: 'Frühwarn-Radar „Chain Home“ & Dowding-System', group: 1 },
                { text: 'Absage von „Unternehmen Seelöwe“', group: 1 },
                { text: 'Abwehrkampf der Royal Air Force unter Winston Churchill', group: 1 },
              ],
              hints: ['Festland-Feldzug bis Juni 1940 vs. Luftkrieg über Großbritannien ab Juli 1940.'],
              explain: 'Während die Wehrmacht im Bewegungskrieg zu Lande dominierte, fehlten ihr gegen eine Seemacht mit moderner Radar-Luftverteidigung die Mittel zur Invasion.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zum Kriegsjahr 1940.',
              text: 'Bei der Evakuierung von {{1}} retteten die Alliierten rund 338.000 Soldaten über den Ärmelkanal. Im unbesetzten Südfrankreich kollaborierte das {{2}} mit NS-Deutschland, während in London Premierminister {{3}} jeden Frieden mit Hitler ablehnte.',
              gaps: [['Dünkirchen', 'Dunkirk'], ['Vichy-Regime', 'Regime von Vichy'], ['Winston Churchill', 'Churchill']],
              distractors: ['Stalingrad', 'Neville Chamberlain'],
              hints: ['Hafenstadt am Ärmelkanal; Kurort-Name der Pétain-Regierung; Nachfolger Chamberlains ab Mai 1940.'],
              explain: 'Dünkirchen, Vichy und Churchills kompromissloser Kurs prägten die strategische Lage in Westeuropa ab Sommer 1940.',
            },
            {
              type: 'multi',
              prompt: 'Welche Faktoren trugen 1940 zum Sieg der Royal Air Force in der Luftschlacht um England bei?',
              options: [
                'Das britische Frühwarn-Radar (Chain Home) und die zentrale Luftraumkoordination',
                'Der Kampf über eigenem Gebiet, sodass abgesprungene britische Piloten gerettet werden konnten',
                'Die geringe Reichweite deutscher Begleitjäger über Südengland',
                'Die vorherige Landung sowjetischer Truppen in Frankreich',
              ],
              correct: [0, 1, 2],
              hints: ['Die Sowjetunion befand sich 1940 nicht im Krieg mit Deutschland.'],
              explain: 'Technik (Radar), Heimvorteil, begrenzte deutsche Jägerreichweite und falsche Zielwahl der Luftwaffe entschieden die Luftschlacht.',
            },
            {
              type: 'spotError',
              prompt: 'Entdecke den Fehler in diesem kurzen Überblick zum Jahr 1940.',
              steps: [
                'Im Mai 1940 durchbrachen deutsche Panzerverbände die alliierten Linien über die Ardennen.',
                'Nach dem Waffenstillstand von Compiègne im Juni 1940 rief Charles de Gaulle von London aus zum Widerstand auf.',
                'Im Oktober 1940 landete die Wehrmacht im Rahmen des „Unternehmens Seelöwe“ erfolgreich in Südengland und besetzte London.',
              ],
              errorIndex: 2,
              fixes: [
                '„Unternehmen Seelöwe“ fand nie statt — weil die Luftwaffe die Lufthoheit gegen die RAF nicht erringen konnte, verschob und strich Hitler die Invasion Großbritanniens.',
                'Charles de Gaulle war der Chef des Vichy-Regimes.',
                'Die Ardennen liegen an der Grenze zwischen Deutschland und Polen.',
              ],
              correctFix: 0,
              hints: ['Gelang Deutschland jemals eine erfolgreiche Invasion der britischen Hauptinsel?'],
              explain: 'Großbritannien blieb das ganze Kriegsgeschehen hindurch unbesetzt und diente später als unverzichtbare Basis für den Luftkrieg und den D-Day 1944.',
            },
          ],
        }),
      },
      {
        id: 'sww2-l5',
        title: 'Unternehmen Barbarossa (1941): Der ideologische Vernichtungskrieg im Osten',
        goal: 'Erkennen, warum der Überfall auf die Sowjetunion kein „normaler“ Krieg war, sondern ein geplanter rassistischer Vernichtungskrieg, der bereits vor Moskau militärisch ins Stocken geriet.',
        set: makeSet('sww2-l5-set', now, {
          kind: 'general',
          topic: 'Unternehmen Barbarossa (1941): Vernichtungskrieg gegen die Sowjetunion',
          intro: 'Am 22. Juni 1941 brach NS-Deutschland den Hitler-Stalin-Pakt und überfiel die Sowjetunion mit über drei Millionen Soldaten. Dieser Krieg war von Anfang an als rassistischer Weltanschauungs- und Vernichtungskrieg geplant — und wurde zum blutigsten Schauplatz der Menschheitsgeschichte.',
          style: 'discovery',
          format: 'deepdive',
          glossary: [
            { term: 'Kommissarbefehl', def: 'Verbrecherischer Befehl der Wehrmachtsführung vom 6. Juni 1941, politische Kommissare der Roten Armee nach Gefangennahme sofort zu erschießen.' },
            { term: 'Hungerplan', def: 'NS-Planung zur gezielten Ernährung von Wehrmacht und Deutschem Reich aus sowjetischen Agrargebieten unter bewusster Inkaufnahme des Hungertods von Millionen sowjetischen Zivilisten.' },
            { term: 'Einsatzgruppen', def: 'Mobile Mordkommandos von SS und Polizei hinter der Ostfront, die ab Juni 1941 Massenerschießungen an Juden, Roma, Sinti, Funktionären und Zivilisten verübten.' },
          ],
          hook: {
            title: 'Erst schätzen: Wie lange dauerte die Blockade von Leningrad?',
            text: 'Ab September 1941 schlossen die Wehrmacht und finnische Truppen die Millionenstadt **Leningrad** (heute St. Petersburg) ein. Die NS-Führung wollte die Stadt gezielt aushungern. Wie viele Tage dauerte diese Blockade bis zu ihrer vollständigen Aufhebung im Januar 1944?',
            analogy: 'Überlege, wie viele Tage zwischen September 1941 und Januar 1944 liegen — mehr als zwei volle, eisige russische Winter.',
            check: {
              type: 'estimate',
              q: 'Dauer der Leningrader Blockade (Sept. 1941 bis Jan. 1944) in Tagen:',
              min: 100,
              max: 1500,
              step: 50,
              unit: 'Tage',
              answer: 872,
              tolerance: 120,
              why: 'Die Blockade dauerte **872 Tage** (oft gerundet als „900-Tage-Belagerung“ bezeichnet). Über **eine Million Zivilisten** verhungerten oder starben durch Beschuss und Kälte.',
            },
          },
          bites: [
            {
              title: '22. Juni 1941: Der größte Angriff der Kriegsgeschichte',
              text: 'Unter dem Decknamen **Unternehmen Barbarossa** überfielen NS-Deutschland und seine Verbündeten (u. a. Rumänien, Finnland, Ungarn, Italien) am **22. Juni 1941** die Sowjetunion auf einer rund 1.600 km breiten Front mit über **3 Millionen Soldaten**. Obwohl Geheimdienste Stalin mehrfach gewarnt hatten, traf der Angriff die Rote Armee unvorbereitet — auch weil Stalins Säuberungen der 1930er Jahre Tausende erfahrene Offiziere beseitigt hatten. Drei deutsche Heeresgruppen stießen Richtung **Leningrad** (Nord), **Moskau** (Mitte) und **Ukraine/Kaukasus** (Süd) vor und schlossen in riesigen Kesselschlachten (u. a. Minsk, Smolensk, Kiew) Hunderttausende sowjetische Soldaten ein. Doch der erhoffte rasche Zusammenbruch der Sowjetunion in wenigen Monaten blieb aus.',
              contrast: {
                myth: 'Der Angriff auf die Sowjetunion sei ein „Präventivkrieg“ gewesen, um einem unmittelbar bevorstehenden Angriff Stalins zuvorzukommen.',
                reality: 'Die internationale Geschichtswissenschaft hat die „Präventivkriegsthese“ eindeutig widerlegt: Hitler plante die Eroberung von „Lebensraum im Osten“ seit den 1920er Jahren, befahl die konkrete Planung bereits im Sommer 1940 und griff eine defensiv völlig unvorbereitete Rote Armee an.',
                why: 'Die Präventivkriegsthese war bereits 1941 ein zentrales Element der NS-Kriegspropaganda.',
              },
              takeaway: 'Unternehmen Barbarossa war ein langfristig geplanter Eroberungskrieg — trotz enormer Anfangsgewinne gelang der rasche Zusammenbruch der UdSSR nicht.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Die seriöse Geschichtsforschung bestätigt heute die Behauptung der NS-Propaganda, Unternehmen Barbarossa sei bloß ein notwendiger „Präventivkrieg“ gewesen.',
                answer: false,
                why: 'Im Gegenteil: Die Quellen belegen eindeutig, dass es sich um einen langfristig geplanten ideologischen Eroberungs- und Vernichtungskrieg handelte.',
              },
            },
            {
              title: 'Vernichtungskrieg: Verbrecherische Befehle, Hungerplan & Mord an Kriegsgefangenen',
              text: 'Anders als im Westen war der Krieg im Osten von vornherein als **rassistischer Vernichtungskrieg** angelegt — unter bewusstem Bruch des Kriegsvölkerrechts. Schon vor dem Angriff erließ die Wehrmachtsführung verbrecherische Befehle: Der **Kommissarbefehl** ordnete die sofortige Erschießung gefangener sowjetischer Politkommissare an; der **Kriegsgerichtsbarkeitserlass** stellte Wehrmachtssoldaten bei Straftaten gegen sowjetische Zivilisten weitgehend straffrei. Gleichzeitig folgten hinter der Front die **Einsatzgruppen** von SS und Polizei — oft logistisch unterstützt von der Wehrmacht — und erschossen Hunderttausende jüdische Männer, Frauen und Kinder (z. B. **Babi Jar** bei Kiew, Sept. 1941). Von rund **5,7 Millionen sowjetischen Kriegsgefangenen** starben etwa **3,3 Millionen** durch gezieltes Verhungernlassen, Kälte, Seuchen und Erschießungen in deutschen Lagern. Der **„Hungerplan“** kalkulierte den Tod von Millionen Zivilisten kaltblütig ein.',
              pitfall: 'Verbrechen im Osten wurden nicht „nur von der SS“ begangen: Die reguläre **Wehrmacht** war an Hungerpolitik, Massensterben sowjetischer Kriegsgefangener, Partisanen-Vergeltungsmassakern und der logistischen Unterstützung der Einsatzgruppen aktiv beteiligt.',
              takeaway: 'Kommissarbefehl, Hungerplan, Massenmord an 3,3 Mio. sowjetischen Kriegsgefangenen und Einsatzgruppen-Massaker machten Barbarossa zum beispiellosen Vernichtungskrieg.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was zeigt das Schicksal der sowjetischen Kriegsgefangenen im Zweiten Weltkrieg besonders drastisch?',
                options: [
                  'Rund 3,3 Millionen von etwa 5,7 Millionen sowjetischen Kriegsgefangenen starben in deutschem Gewahrsam durch Hunger, Gewalt und Erschießungen',
                  'Sie wurden fast alle nach den Regeln der Genfer Konvention geschützt und frühzeitig ausgetauscht',
                  'Die Wehrmacht machte im Osten grundsätzlich keine Gefangenen',
                ],
                correct: 0,
                why: 'Die rassistische NS-Ideologie entzog sowjetischen Soldaten bewusst den Schutz des Kriegsvölkerrechts — mit rund 3,3 Millionen Todesopfern eine der größten Einzelgruppen der NS-Verbrechen.',
              },
            },
            {
              title: 'Leningrad, Schlacht vor Moskau & Partisanenkrieg: Das Scheitern des Blitzkriegs',
              text: 'Im Herbst 1941 stieß der deutsche Vormarsch an harte Grenzen: Die Nachschublinien über Hunderte Kilometer zerstörter Straßen und andersspuriger Eisenbahnen waren überdehnt, die herbstliche Schlammperiode (**Rasputiza**) und anschließend extremer Frost legten nicht winterfeste Fahrzeuge und Truppen lahm, und der erbitterte Widerstand der Roten Armee — samt Verlegung ganzer Rüstungsfabriken hinter den Ural — überraschte die NS-Führung. Während **Leningrad** in eine 872-tägige Hungerblockade geriet, blieben deutsche Spitzen im **Dezember 1941** wenige Dutzend Kilometer vor **Moskau** stecken. Am **5. Dezember 1941** startete die Rote Armee (verstärkt durch wintererprobte Divisionen aus Sibirien) eine Gegenoffensive und drängte die Wehrmacht zurück. Hinter der Front entwickelte sich zugleich ein brutaler **Partisanenkrieg**, auf den die Besatzer mit verheerenden „Vergeltungsaktionen“ gegen ganze Dörfer (v. a. in Belarus) reagierten. Das **Blitzkrieg-Konzept war gescheitert** — Deutschland stand vor einem langen Abnutzungskrieg.',
              analogy: 'Je tiefer die Wehrmacht in den riesigen Raum der Sowjetunion vordrang, desto dünner wurde ihr Nachschub — wie ein Gummiband, das vor Moskau unter Kälte und Gegenstößen riss.',
              takeaway: 'Die Gegenoffensive vor Moskau im Dezember 1941 beendete den Traum vom schnellen Sieg und leitete einen mörderischen Abnutzungskrieg ein.',
              check: {
                type: 'choice',
                q: 'Welche strategische Bedeutung hatte die sowjetische Gegenoffensive vor Moskau im Dezember 1941?',
                options: [
                  'Sie stoppte den deutschen Vormarsch und bewies das Scheitern der deutschen Blitzkrieg-Strategie im Osten',
                  'Sie führte sofort zur deutschen Kapitulation noch im Jahr 1941',
                  'Sie beendete den Krieg im Pazifik',
                ],
                correct: 0,
                why: 'Vor Moskau scheiterte erstmals eine deutsche Großoffensive zu Lande endgültig — der Krieg im Osten wurde zum langen Abnutzungskrieg.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei Stoßrichtungen von Unternehmen Barbarossa und warum der Vorstoß Ende 1941 festlief.',
              diagram: {
                type: 'table',
                title: 'Unternehmen Barbarossa (Juni–Dez. 1941): Drei Heeresgruppen',
                headers: ['Heeresgruppe', 'Zielrichtung', 'Verlauf 1941'],
                rows: [
                  ['Nord', 'Baltikum → Leningrad', 'Einschließung Leningrads (872 Tage Hungerblockade)'],
                  ['Mitte', 'Belarus → Smolensk → Moskau', 'Im Dez. 1941 vor Moskau gestoppt & zurückgedrängt'],
                  ['Süd', 'Ukraine → Kiew → Rostow', 'Hohe Kesselgewinne, dann Überdehnung & Rückschläge'],
                ],
              },
            },
            {
              caption: 'Warum die Geschichtswissenschaft beim Ostkrieg präzise von einem „Vernichtungskrieg“ spricht.',
              diagram: {
                type: 'hierarchy',
                title: 'Dimensionen des NS-Vernichtungskriegs im Osten',
                root: 'Ideologischer Vernichtungskrieg (ab Juni 1941)',
                children: [
                  { label: 'Verbrecherische Befehle', children: ['Kommissarbefehl', 'Kriegsgerichtsbarkeitserlass'] },
                  { label: 'Massenmord & Shoah', children: ['Einsatzgruppen-Erschießungen', 'z. B. Babi Jar (Sept. 1941)'] },
                  { label: 'Hunger & Zwangsarbeit', children: ['Hungerplan & Leningrad-Blockade', '~3,3 Mio. tote sowj. Gefangene'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum verfehlte NS-Deutschland 1941 sein strategisches Ziel in der Sowjetunion, obwohl die Wehrmacht in den ersten Monaten enorme Geländegewinne erzielte?',
            steps: [
              'Die NS-Führung hatte die wirtschaftliche, demografische und moralische Widerstandskraft der Sowjetunion aus rassistischer Arroganz massiv unterschätzt.',
              'Tausende Industriebetriebe wurden nach Osten hinter den Ural verlagert und produzierten weiter Panzer (wie den T-34) und Flugzeuge.',
              'Überdehnte Nachschubwege, fehlende Winterausrüstung, Schlamm und Frost schwächten die Wehrmacht, bis die sowjetische Gegenoffensive im Dezember 1941 das Blitzkrieg-Konzept zerschlug.',
            ],
            answer: 'Taktische Anfangserfolge konnten strategische Fehleinschätzung, logistische Überdehnung und die riesigen Ressourcen der Sowjetunion nicht ausgleichen.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'explore',
              focus: 'DE,PL,BY,UA,RU,EE,LV,LT,RO,FI',
              ask: 'Betrachte die gewaltigen Entfernungen von Polen über das Baltikum, Belarus und die Ukraine bis nach Moskau und zum Kaukasus — sie verdeutlichen das logistische Problem der Wehrmacht.',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jeden Begriff der passenden Dimension von Unternehmen Barbarossa zu.',
              groups: ['Militärischer Verlauf & Logistik', 'Ideologischer Vernichtungskrieg'],
              items: [
                { text: 'Überdehnte Nachschublinien & Schlammperiode (Rasputiza)', group: 0 },
                { text: 'Sowjetische Gegenoffensive vor Moskau (Dez. 1941)', group: 0 },
                { text: 'Verlagerung sowjetischer Fabriken hinter den Ural', group: 0 },
                { text: 'Kommissarbefehl & Kriegsgerichtsbarkeitserlass', group: 1 },
                { text: 'Massenerschießungen durch Einsatzgruppen (z. B. Babi Jar)', group: 1 },
                { text: 'Gezieltes Verhungernlassen von ~3,3 Mio. sowjetischen Kriegsgefangenen', group: 1 },
              ],
              hints: ['Trenne operative/logistische Faktoren von den rassistisch-verbrecherischen Befehlen und Massenmorden.'],
              explain: 'Unternehmen Barbarossa verband militärische Fehlplanung mit staatlich organisiertem Massenmord von einem bis dahin unvorstellbaren Ausmaß.',
            },
            {
              type: 'cloze',
              afterBite: 0,
              prompt: 'Ergänze die zentralen Fakten zum deutschen Überfall auf die Sowjetunion.',
              text: 'Am {{1}} begann das „Unternehmen Barbarossa“. Mit dem {{2}} befahl die Wehrmachtsführung die sofortige Erschießung gefangener sowjetischer Politkommissare. Im Dezember 1941 scheiterte der deutsche Blitzkrieg schließlich vor {{3}}.',
              gaps: [['22. Juni 1941', '22.6.1941'], ['Kommissarbefehl'], ['Moskau']],
              distractors: ['1. September 1939', 'London'],
              hints: ['Genaues Startdatum im Juni 1941; Befehl gegen politische Offiziere; sowjetische Hauptstadt.'],
              explain: 'Der 22. Juni 1941, die verbrecherischen Befehle und das Scheitern vor Moskau prägten den Beginn des Ostkrieges.',
            },
            {
              type: 'spotError',
              prompt: 'In diesem Text über die Ostfront 1941 hat sich ein bekannter historischer Mythos eingeschlichen. Finde ihn!',
              steps: [
                'Am 22. Juni 1941 überfiel NS-Deutschland mit über drei Millionen Soldaten vertragswidrig die Sowjetunion.',
                'Die 872-tägige Blockade Leningrads forderte über eine Million zivile Todesopfer, überwiegend durch Hunger und Kälte.',
                'Die reguläre Wehrmacht führte im Osten einen rein ritterlichen Krieg nach Völkerrecht und war an den Verbrechen gegen Gefangene und Zivilisten nicht beteiligt.',
              ],
              errorIndex: 2,
              fixes: [
                'Das ist der widerlegte Mythos der „sauberen Wehrmacht“: Die Wehrmacht erließ verbrecherische Befehle (Kommissarbefehl, Kriegsgerichtsbarkeitserlass), ließ Millionen sowjetische Gefangene verhungern und kooperierte eng mit den Einsatzgruppen.',
                'Unternehmen Barbarossa begann erst im Jahr 1943.',
                'Leningrad wurde nie von deutschen Truppen belagert.',
              ],
              correctFix: 0,
              hints: ['Wer trug Verantwortung für die Kriegsgefangenenlager, den Kommissarbefehl und den Hungerplan?'],
              explain: 'Die historische Forschung hat eindeutig belegt, dass die Wehrmacht tief in die Verbrechen des Vernichtungskrieges verstrickt war.',
            },
            {
              type: 'multi',
              prompt: 'Welche Faktoren erklärten das Scheitern des deutschen Blitzkriegs vor Moskau im Winter 1941?',
              options: [
                'Überdehnte Nachschublinien, Schlamm (Rasputiza) und mangelnde Winterausrüstung',
                'Hoher Widerstand der Roten Armee und Heranführung frischer Divisionen aus Sibirien',
                'Erfolgreiche Verlagerung wichtiger sowjetischer Rüstungsbetriebe nach Osten',
                'Ein freiwilliger Friedensvertrag zwischen Hitler und Stalin im November 1941',
              ],
              correct: [0, 1, 2],
              hints: ['Gab es im November 1941 einen Friedensvertrag?'],
              explain: 'Logistik, Wetter, sowjetische Mobilisierung und die Gegenoffensive vom 5. Dezember 1941 beendeten den Blitzkrieg-Traum.',
            },
            {
              type: 'explain',
              prompt: 'Erkläre in eigenen Worten, warum die Geschichtswissenschaft den Krieg gegen die Sowjetunion ab Juni 1941 als „ideologischen Vernichtungskrieg“ bezeichnet.',
              concept: 'Ideologischer Vernichtungskrieg im Osten (1941–1945)',
              audience: 'eine historisch interessierte Lerngruppe',
              keyPoints: [
                { criterion: 'Nennung der rassistischen NS-Ziele („Lebensraum“, Entmenschlichung slawischer & jüdischer Bevölkerung)', points: 3 },
                { criterion: 'Konkrete Beispiele verbrecherischer Befehle/Praktiken (Kommissarbefehl, Einsatzgruppen, Hungerplan oder 3,3 Mio. tote Kriegsgefangene)', points: 4 },
                { criterion: 'Klare Abgrenzung von einem konventionellen Krieg nach Völkerrecht', points: 3 },
              ],
              solution:
                'Beim Überfall auf die Sowjetunion ab dem 22. Juni 1941 ging es dem NS-Regime nicht bloß um militärische Siege oder Grenzänderungen, sondern um die rassistische Eroberung von „Lebensraum“, die Ausbeutung Osteuropas und die Ermordung der jüdischen Bevölkerung sowie politischer Gegner. Schon vor Beginn des Angriffs hob die Wehrmachtsführung zentrale Regeln des Kriegsvölkerrechts bewusst auf, etwa durch den Kommissarbefehl und den Kriegsgerichtsbarkeitserlass. Hinter der Front ermordeten Einsatzgruppen Hunderttausende Juden und Zivilisten, der „Hungerplan“ und die Blockade Leningrads nahmen Millionen zivile Hungertote in Kauf, und rund 3,3 Millionen sowjetische Kriegsgefangene starben in deutscher Hand. Diese Verbindung aus Rassenideologie, staatlicher Planung und entgrenzter Gewalt macht ihn zu einem Vernichtungskrieg.',
              hints: [
                'Verbinde Rassenideologie („Lebensraum“), bewusste Aufhebung des Völkerrechts und konkrete Opfergruppen.',
              ],
            },
          ],
        }),
      },
      {
        id: 'sww2-l6',
        title: 'Nordafrika, Atlantikschlacht & Enigma-Entschlüsselung in Bletchley Park',
        goal: 'Die entscheidende Rolle von Seewegen, Nachschublogistik und moderner Kryptoanalyse (Bletchley Park / Alan Turing) für den Kriegsverlauf erfassen.',
        set: makeSet('sww2-l6-set', now, {
          kind: 'general',
          topic: 'Nordafrika, Atlantikschlacht & Bletchley Park (Enigma)',
          intro: 'Moderne Weltkriege werden nicht nur an der Front entschieden, sondern auf Seewegen, in Fabriken und in geheimen Dechiffrierzentren: Ohne den Sieg in der Atlantikschlacht und den Bruch der Enigma-Verschlüsselung wäre eine Befreiung Westeuropas kaum möglich gewesen.',
          style: 'classic',
          format: 'workshop',
          glossary: [
            { term: 'Konvoisystem', def: 'Zusammenfassung von Handelsschiffen in geschützten Geleitzügen mit Begleitkriegsschiffen und Luftüberwachung gegen U-Boot-Angriffe.' },
            { term: 'Enigma', def: 'Elektromechanische Rotor-Chiffriermaschine der deutschen Wehrmacht, deren tägliche Schlüsselwechsel den Funkverkehr sichern sollten.' },
            { term: 'Ultra', def: 'Geheimer alliierter Deckname für nachrichtendienstliche Erkenntnisse aus entschlüsseltem deutschem Funkverkehr in Bletchley Park.' },
          ],
          bites: [
            {
              title: 'Nordafrika & Mittelmeer: Ein Krieg der Nachschublinien',
              text: 'Im **Mittelmeerraum und Nordafrika** (1940–1943) ging es um ein geopolitisches Schlüsselziel: den **Suezkanal** in Ägypten — die Lebensader des Britischen Empire nach Indien und zu den Ölfeldern des Nahen Ostens. Nachdem italienische Truppen in Libyen und Ägypten schwere Rückschläge erlitten hatten, entsandte Hitler Anfang **1941** das deutsche **Afrikakorps** unter General **Erwin Rommel**. Über fast zwei Jahre hinweg wogte ein extremer Bewegungskrieg durch die libysche und ägyptische Wüste hin und her (u. a. Tobruk). Entscheidend war am Ende nicht allein Taktik, sondern **Logistik**: Britische See- und Luftstreitkräfte (u. a. von der strategischen Insel **Malta** aus) versenkten einen Großteil der deutsch-italienischen Nachschubschiffe im Mittelmeer — oft genau gelenkt durch entschlüsselte Funksprüche. Ohne Treibstoff und Ersatzteile konnte das Afrikakorps seine Anfangserfolge nie dauerhaft sichern.',
              analogy: 'Panzer in der Wüste ohne Treibstoff und Wasser sind wie Schachfiguren ohne Züge — der Nachschub über das Mittelmeer entschied den Feldzug stärker als jede Einzelattacke.',
              takeaway: 'In Nordafrika entschied der Kampf um Treibstoff und See-Nachschub (Malta, Mittelmeer) den Ausgang des Ringens um den Suezkanal.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches strategische Nadelöhr wollten die Achsenmächte in Nordafrika erreichen, um Großbritannien von Asien und Ölquellen abzuschneiden?',
                options: [
                  'Den Suezkanal in Ägypten',
                  'Den Panamakanal in Mittelamerika',
                  'Den Nord-Ostsee-Kanal in Deutschland',
                ],
                correct: 0,
                why: 'Der **Suezkanal** verband das Mittelmeer mit dem Roten Meer und war eine zentrale Lebensader des Britischen Empire.',
              },
            },
            {
              title: 'Die Atlantikschlacht (1939–1945): Kampf um Großbritanniens Lebensader',
              text: 'Winston Churchill schrieb später, das Einzige, was ihm im gesamten Krieg wirklich Angst gemacht habe, sei die **U-Boot-Gefahr** gewesen. Als Inselstaat war Großbritannien zwingend auf Lebensmittel, Treibstoff, Rohstoffe und Waffenlieferungen aus Nordamerika (USA & Kanada, u. a. über das US-**Lend-Lease**-Programm ab März 1941) angewiesen. Die deutsche Kriegsmarine unter Karl Dönitz setzte auf **U-Boote** in koordinierter **„Rudeltaktik“**, um Handelsschiffe im Nordatlantik zu versenken. Erst ab Frühjahr **1943** wendete sich die Atlantikschlacht dauerhaft zugunsten der Alliierten: durch eng geschützte **Konvois**, Langstreckenflugzeuge zur Schließung der mittelatlantischen Luftlücke, präziseres **Zentimeterwellen-Radar**, **Sonar (ASDIC)**, **Hochfrequenz-Peilung (Huff-Duff)** sowie die gigantische US-Schiffbaukapazität („Liberty-Schiffe“).',
              pitfall: 'Die Atlantikschlacht war keine einzelne Seeschlacht an einem Tag, sondern der längste durchgehende Feldzug des Zweiten Weltkriegs (Sept. 1939 bis Mai 1945).',
              takeaway: 'Konvois, Radar, Luftüberwachung, US-Industriekraft und Funkaufklärung sicherten ab 1943 die Atlantik-Lebensader für Großbritannien und die spätere Landung in Europa.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die Atlantikschlacht war für die Alliierten deshalb so überlebenswichtig, weil Großbritannien ohne See-Nachschub aus Nordamerika weder versorgt noch als Basis für eine spätere Befreiung Westeuropas genutzt werden konnte.',
                answer: true,
                why: 'Ohne sichere Nordatlantik-Konvois hätten Großbritannien Hunger, Rohstoffmangel und das Aus für jede spätere Westoffensive gedroht.',
              },
            },
            {
              title: 'Bletchley Park & Enigma: Mathematik als kriegsentscheidender Faktor',
              text: 'Im englischen **Bletchley Park** arbeiteten bis zu 10.000 Frauen und Männer — Mathematiker, Sprachwissenschaftler, Schachspieler und Ingenieure — an der Entschlüsselung deutscher Funksprüche. Die deutsche **Enigma**-Maschine erzeugte durch austauschbare Rotoren und ein Steckerbrett astronomisch viele mögliche Einstellungen. Doch der Durchbruch gelang in Teamarbeit: Zunächst knackten **polnische Mathematiker** (Marian Rejewski, Jerzy Różycki, Henryk Zygalski) bereits in den 1930er Jahren frühe Enigma-Varianten und übergaben 1939 ihr Wissen an Briten und Franzosen. In Bletchley Park entwickelten **Alan Turing**, Gordon Welchman und Kollegen elektromechanische Entschlüsselungsmaschinen (die **„Bombe“**) — und später gegen die noch komplexere **Lorenz**-Chiffre den frühen elektronischen Computer **Colossus** (Tommy Flowers). Die streng geheimen **Ultra**-Informationen halfen, Konvois um U-Boot-Rudel herumzulenken, Rommels Tanker im Mittelmeer abzufangen und Täuschungsmanöver vor dem D-Day abzusichern.',
              analogy: 'Die „Bombe“ prüfte nicht blind alle Trillionen Möglichkeiten, sondern nutzte logische Widersprüche und wiederkehrende Klartext-Schnipsel („Cribs“ wie Wetterberichte), um unmögliche Einstellungen blitzschnell auszuschließen.',
              takeaway: 'Die Entschlüsselung der Enigma (polnische Vorarbeit + Bletchley Park um Alan Turing) verkürzte den Krieg erheblich und schuf zugleich Grundlagen der modernen Informatik.',
              check: {
                type: 'choice',
                q: 'Auf wessen entscheidende Vorarbeiten aus den 1930er Jahren konnten Alan Turing und das Team in Bletchley Park beim Bruch der Enigma aufbauen?',
                options: [
                  'Auf die mathematischen Durchbrüche polnischer Kryptoanalytiker (u. a. Marian Rejewski)',
                  'Auf einen freiwilligen Verkauf der Schlüssel durch die deutsche Reichsregierung',
                  'Auf Satellitenbilder aus dem Weltraum',
                ],
                correct: 0,
                why: 'Das polnische Chiffrierbüro (**Marian Rejewski**, Jerzy Różycki, Henryk Zygalski) brach die Enigma-Mathematik als Erstes und teilte seine Methoden im Juli 1939 mit Großbritannien und Frankreich.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wie Logistik und Aufklärung in Nordafrika und auf dem Atlantik ineinandergriffen.',
              diagram: {
                type: 'scene',
                title: 'Krieg der Logistik & Aufklärung (1940–1943)',
                actors: [
                  { id: 'usa', label: 'USA & Kanada', sub: 'Lend-Lease & Konvois' },
                  { id: 'bp', label: 'Bletchley Park', sub: 'Enigma / Ultra' },
                  { id: 'uk', label: 'Großbritannien', sub: 'Konvoi-Schutz & Malta' },
                  { id: 'axis', label: 'U-Boote & Afrikakorps', sub: 'Atlantik & Nordafrika' },
                ],
                arrows: [
                  { from: 'usa', to: 'uk', label: 'Schiffe, Nahrung & Waffen' },
                  { from: 'axis', to: 'uk', label: 'U-Boot-Angriffe', dashed: true },
                  { from: 'bp', to: 'uk', label: 'Entschlüsselte Positionen' },
                  { from: 'uk', to: 'axis', label: 'Radar, Sonar & Nachschub-Stopp' },
                ],
              },
            },
            {
              caption: 'Die wichtigsten technischen und organisatorischen Faktoren hinter dem Wendepunkt im Atlantik (1943).',
              diagram: {
                type: 'table',
                title: 'Technik & Taktik in der Atlantikschlacht',
                headers: ['Faktor', 'Rolle im Kampf', 'Strategische Wirkung'],
                rows: [
                  ['Konvoisystem', 'Geleitzüge mit Zerstörern & Korvetten', 'Senkt Versenkungen drastisch'],
                  ['Enigma / Ultra', 'Bletchley Park (Alan Turing, Bombe)', 'Konvois umfahren U-Boot-Rudel'],
                  ['Radar & Sonar', 'Ortung über & unter Wasser (ASDIC)', 'U-Boote verlieren Unsichtbarkeit'],
                  ['Langstreckenflugzeuge', 'Schließen der Mittelatlantik-Lücke', 'Dauerhafte Luftüberwachung ab 1943'],
                ],
              },
            },
          ],
          example: {
            problem: 'Warum durften die Alliierten ihre **Ultra**-Erkenntnisse aus Bletchley Park nicht sofort und offensichtlich bei jedem einzelnen Gefecht einsetzen?',
            steps: [
              'Hätten britische Schiffe plötzlich jeden einzelnen geheimen deutschen Tanker oder jedes U-Boot scheinbar „zufällig“ ohne sichtbare Aufklärung versenkt, hätte die Wehrmacht sofort gemerkt, dass die Enigma gebrochen war.',
              'Ein Wechsel auf ein völlig neues Chiffriersystem hätte die wichtigste Informationsquelle der Alliierten über Nacht zerstört.',
              'Deshalb schickten die Briten vor einem Angriff oft bewusst ein sichtbares Aufklärungsflugzeug ins Zielgebiet, damit der Erfolg wie normale Luftaufklärung aussah.',
            ],
            answer: 'Geheimhaltung hatte oberste Priorität: Nur durch plausible Tarnung („Cover Stories“) blieb der **Ultra**-Vorsprung über Jahre hinweg erhalten.',
          },
          labs: [
            {
              type: 'map',
              region: 'world',
              mode: 'explore',
              focus: 'DE,GB,IT,EG,LY,US,CA',
              ask: 'Verfolge auf der Weltkarte die beiden überlebenswichtigen See-Korridore: die Nordatlantik-Route (USA/Kanada → Großbritannien) und den Mittelmeer-Suezkanal-Korridor (Libyen/Ägypten).',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jeden Begriff dem passenden Schauplatz bzw. Arbeitsfeld zu.',
              groups: ['Nordafrika & Mittelmeer', 'Atlantikschlacht', 'Bletchley Park & Kryptoanalyse'],
              items: [
                { text: 'Kampf um den Suezkanal & Nachschub via Malta', group: 0 },
                { text: 'Deutsches Afrikakorps unter Erwin Rommel', group: 0 },
                { text: 'U-Boot-Rudeltaktik gegen Nordatlantik-Konvois', group: 1 },
                { text: 'Lend-Lease-Versorgung & Schließung der Luftlücke ab 1943', group: 1 },
                { text: 'Polnische Vorarbeit (Marian Rejewski) & Alan Turings „Bombe“', group: 2 },
                { text: 'Geheimstufe „Ultra“ & elektronischer Rechner Colossus', group: 2 },
              ],
              hints: ['Wüste/Mittelmeer vs. Nordatlantik-Seewege vs. Code-Knacker in England.'],
              explain: 'Alle drei Felder waren eng verzahnt: Bletchley Park lieferte den entscheidenden Informationsvorsprung für Mittelmeer und Atlantik.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              prompt: 'Vervollständige die Grundlagen zur Kryptoanalyse und Seekriegführung.',
              text: 'Die deutsche Chiffriermaschine {{1}} wurde in der britischen Zentrale {{2}} — aufbauend auf polnischer Vorarbeit — systematisch entschlüsselt. Die daraus gewonnenen streng geheimen Informationen trugen den Decknamen {{3}}.',
              gaps: [['Enigma'], ['Bletchley Park'], ['Ultra']],
              distractors: ['Barbarossa', 'Seelöwe'],
              hints: ['Rotor-Chiffriermaschine; englisches Anwesen nördlich von London; fünf Buchstaben als Geheimcode.'],
              explain: 'Enigma, Bletchley Park und Ultra bilden eines der wichtigsten Kapitel der modernen Technik- und Kriegsgeschichte.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Nordafrika, die Atlantikschlacht und Bletchley Park sind historisch korrekt?',
              options: [
                'Die Entschlüsselung der Enigma beruhte sowohl auf polnischer Vorkriegs-Mathematik als auch auf dem Team um Alan Turing in Bletchley Park',
                'In Nordafrika war die Zerstörung des deutsch-italienischen Nachschubs über das Mittelmeer ein zentraler Grund für das Scheitern des Afrikakorps',
                'Im Frühjahr 1943 gewannen die Alliierten dank Radar, Konvois, Luftüberwachung und Ultra die Oberhand im Nordatlantik',
                'Die Wehrmacht bemerkte schon 1940, dass die Enigma vollständig geknackt war, und schaffte sie sofort ab',
              ],
              correct: [0, 1, 2],
              hints: ['Blieb die deutsche Führung bis Kriegsende von der „Unknackbarkeit“ der Enigma überzeugt?'],
              explain: 'Die deutsche Führung hielt die Enigma bis 1945 für praktisch unknackbar — ein verhängnisvoller Irrtum.',
            },
            {
              type: 'scenario',
              prompt: 'Entscheidung im Hauptquartier der alliierten Atlantik-Aufklärung (Frühjahr 1943): Ein entschlüsselter Ultra-Funkspruch meldet ein deutsches U-Boot-Rudel genau auf dem Kurs eines großen Versorgungskonvois.',
              start: 'a1',
              meters: [
                { id: 'konvoi', label: 'Konvoi-Sicherheit', init: 50, min: 0, max: 100 },
                { id: 'geheim', label: 'Ultra-Geheimhaltung', init: 80, min: 0, max: 100 },
              ],
              nodes: [
                {
                  id: 'a1',
                  text: 'Der Konvoi transportiert dringend benötigten Treibstoff und Flugzeuge nach Großbritannien. Wie nutzt du den Ultra-Funkspruch?',
                  choices: [
                    {
                      text: 'Den Konvoi großräumig um das U-Boot-Gebiet herumleiten und gleichzeitig ein reguläres Aufklärungsflugzeug in Sichtweite der U-Boote entsenden, damit ein möglicher Angriff erklärbar bleibt.',
                      next: 'a2',
                      score: 2,
                      feedback: 'Strategisch optimal! Der Konvoi entkommt der Falle, und die deutsche Marine vermutet Luftaufklärung statt gebrochener Codes.',
                      effects: { konvoi: 30, geheim: 10 },
                    },
                    {
                      text: 'Sofort per unverschlüsseltem Funk allen Schiffen mitteilen, dass der deutsche Enigma-Schlüssel geknackt wurde und die exakten U-Boot-Koordinaten durchgeben.',
                      next: 'a2',
                      score: 0,
                      feedback: 'Fataler Sicherheitsbruch! Deutschland würde sofort das Chiffriersystem wechseln und Ultra wäre für den Rest des Krieges verloren.',
                      effects: { konvoi: 10, geheim: -70 },
                    },
                  ],
                },
                {
                  id: 'a2',
                  text: 'Wenige Tage später entdeckt ein Konvoi-Begleitzerstörer per Zentimeterwellen-Radar ein aufgetauchtes U-Boot bei Nacht. Welche Maßnahme stärkt die Atlantik-Route langfristig am besten?',
                  choices: [
                    {
                      text: 'Das Konvoisystem konsequent mit Langstreckenflugzeugen, Radar und Hochfrequenz-Peilung (Huff-Duff) verzahnen, um die Mittelatlantik-Lücke dauerhaft zu schließen.',
                      score: 2,
                      feedback: 'Genau diese Kombination aus Technik, Taktik und Industrie brachte im Mai 1943 die dauerhafte Wende in der Atlantikschlacht!',
                      effects: { konvoi: 20, geheim: 10 },
                    },
                    {
                      text: 'Alle Handelsschiffe künftig wieder einzeln und ohne Geleitschutz fahren lassen, um schneller zu sein.',
                      score: 0,
                      feedback: 'Einzelfahrer ohne Geleitschutz waren für U-Boote leichte Beute — das Konvoisystem war unverzichtbar.',
                      effects: { konvoi: -35, geheim: 0 },
                    },
                  ],
                },
              ],
              hints: ['Schütze sowohl die Schiffe als auch die Geheimhaltung von Ultra (plausible Tarnung!).'],
              explain: 'Der Sieg im Atlantik beruhte auf der klugen Verbindung von Geheimdienst-Disziplin (Ultra), Konvoisystem, moderner Ortungstechnik und Luftdeckung.',
            },
            {
              type: 'spotError',
              prompt: 'Finde die sachlich falsche Aussage in diesem Kurzporträt zu Bletchley Park und der Atlantikschlacht.',
              steps: [
                'Die britische Versorgungsroute über den Nordatlantik war dank US-Lend-Lease-Lieferungen lebenswichtig für Großbritannien.',
                'In Bletchley Park entwickelte Alan Turing zusammen mit Ingenieuren und Mathematikern die elektromechanische „Bombe“ gegen die Enigma.',
                'Alan Turing arbeitete dabei völlig allein ohne weibliche Mitarbeiterinnen und ohne jede Vorarbeit aus anderen Ländern.',
              ],
              errorIndex: 2,
              fixes: [
                'In Bletchley Park arbeiteten rund 10.000 Menschen — etwa drei Viertel davon Frauen (z. B. Bedienung der Bombes, Funkabhörung, Analyse) — und sie bauten direkt auf den Durchbrüchen polnischer Kryptoanalytiker auf.',
                'Lend-Lease war ein deutsches U-Boot-Programm.',
                'Die Enigma wurde von den USA zur Verschlüsselung im Pazifik genutzt.',
              ],
              correctFix: 0,
              hints: ['War Bletchley Park eine Ein-Mann-Aktion oder eine gewaltige kollektive Leistung?'],
              explain: 'Der Mythos des „einsamen Genies“ greift zu kurz: Polnische Pionierarbeit, Tausende meist weibliche Fachkräfte und interdisziplinäre Teams machten Bletchley Park erst möglich.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sww2-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest 2: Westfeldzug, Ostfront & Krieg der Logistik (1940–1942)',
      intro: 'Teste dein Verständnis der Jahre 1940 bis 1942 zwischen Atlantik, Nordafrika und Sowjetunion.',
      labs: [],
      tasks: [
        {
          type: 'order',
          prompt: 'Ordne diese fünf zentralen Ereignisse von 1940 bis 1943 chronologisch.',
          items: [
            'Deutscher Westfeldzug & Sichelschnitt durch die Ardennen (Mai 1940)',
            'Waffenstillstand von Compiègne & Teilung Frankreichs (Juni 1940)',
            'Luftschlacht um England scheitert für die deutsche Luftwaffe (Herbst 1940)',
            'Beginn des „Unternehmens Barbarossa“ gegen die Sowjetunion (22. Juni 1941)',
            'Sowjetische Gegenoffensive vor Moskau stoppt den deutschen Blitzkrieg (Dez. 1941)',
          ],
          hints: ['Mai 1940 → Juni 1940 → Herbst 1940 → Juni 1941 → Dezember 1941.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes historische Stichwort dem richtigen Kriegsschauplatz zu.',
          groups: ['Westeuropa & Luftkrieg (1940)', 'Ostfront / UdSSR (ab 1941)', 'Atlantik, Nordafrika & Aufklärung'],
          items: [
            { text: 'Sichelschnittplan, Dünkirchen & Vichy-Regime', group: 0 },
            { text: 'Chain-Home-Radar & Dowding-System der RAF', group: 0 },
            { text: 'Kommissarbefehl, Hungerplan & Einsatzgruppen', group: 1 },
            { text: '872-tägige Blockade Leningrads & Schlacht vor Moskau', group: 1 },
            { text: 'Kampf um den Suezkanal & Nachschub via Malta', group: 2 },
            { text: 'Bletchley Park, Enigma, Alan Turing & Ultra', group: 2 },
          ],
          hints: ['Westeuropa 1940 vs. Vernichtungskrieg im Osten vs. Seewege & Code-Entschlüsselung.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei Schlüsselbegriffe aus Stufe 2.',
          text: 'Mit dem {{1}} durch die Ardennen umging die Wehrmacht 1940 die Maginot-Linie. Am 22. Juni 1941 begann unter dem Decknamen {{2}} der Vernichtungskrieg gegen die Sowjetunion. In {{3}} entschlüsselten alliierte Spezialisten den Enigma-Funkverkehr.',
          gaps: [['Sichelschnittplan', 'Sichelschnitt'], ['Unternehmen Barbarossa', 'Barbarossa'], ['Bletchley Park']],
          distractors: ['Unternehmen Seelöwe', 'Compiègne'],
          hints: ['Operationsplan durch die Ardennen; Deckname des Ostfeldzugs; britisches Dechiffrierzentrum.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über die Kriegsjahre 1940–1942 sind historisch zutreffend?',
          options: [
            'Bei Dünkirchen konnten rund 338.000 alliierte Soldaten nach Großbritannien gerettet werden',
            'Rund 3,3 Millionen sowjetische Kriegsgefangene starben in deutscher Gefangenschaft',
            'Polnische Mathematiker legten entscheidende Grundlagen für die spätere Entschlüsselung der Enigma in Bletchley Park',
            'Die Wehrmacht eroberte Moskau im Dezember 1941 vollständig und zwang Stalin zur Kapitulation',
          ],
          correct: [0, 1, 2],
          hints: ['Konnte die Wehrmacht Moskau jemals einnehmen?'],
        },
        {
          type: 'spotError',
          prompt: 'Entlarve den Fehler in dieser Analyse des Ost- und Seekriegs.',
          steps: [
            'In der Luftschlacht um England nutzte die RAF Frühwarn-Radar und Heimvorteil, um eine deutsche Invasion zu verhindern.',
            'Im Nordatlantik gelang den Alliierten ab 1943 die Wende durch Konvois, Luftüberwachung, Ortungstechnik und Ultra.',
            'Der Überfall auf die Sowjetunion im Juni 1941 war ein normaler militärischer Konflikt, bei dem die Wehrmacht die Genfer Konventionen stets streng einhielt.',
          ],
          errorIndex: 2,
          fixes: [
            'Der Krieg gegen die Sowjetunion war ein geplanter rassistischer Vernichtungskrieg mit verbrecherischen Befehlen (Kommissarbefehl, Kriegsgerichtsbarkeitserlass), Hungerpolitik und aktivem Mitwirken der Wehrmacht.',
            'Großbritannien besaß 1940 noch kein Radar.',
            'Im Nordatlantik setzte Deutschland keine U-Boote ein.',
          ],
          correctFix: 0,
          hints: ['Denke an den Unterschied zwischen konventioneller Kriegführung und Vernichtungskrieg.'],
        },
      ],
    }),
    project: {
      title: 'Strategie- und Strukturvergleich: Warum entschied sich der Charakter des Krieges 1940–1942 nicht nur durch Panzer und Flugzeuge?',
      brief: 'Erstelle eine fundierte historische Ausarbeitung (ca. 14–18 Sätze), die den **Westkrieg 1940**, den **Vernichtungskrieg im Osten ab 1941** sowie **Logistik & Aufklärung (Atlantik, Nordafrika, Bletchley Park)** analytisch gegenüberstellt.',
      steps: [
        'Westeuropa 1940: Erkläre, warum die Wehrmacht Frankreich überraschend schnell besiegen konnte (Sichelschnitt), aber an Großbritannien (Ärmelkanal, Radar, Churchill) scheiterte.',
        'Ostfront ab 1941: Arbeite heraus, was den Überfall auf die Sowjetunion zum ideologischen Vernichtungskrieg machte (Befehle, Gefangene, Hungerplan, Einsatzgruppen) und warum der Blitzkrieg vor Moskau stecken blieb.',
        'Logistik & Information: Zeige am Beispiel von Atlantikschlacht, Nordafrika und Bletchley Park (Enigma/Ultra), warum Industrie, Nachschub und Entschlüsselung langfristig kriegsentscheidend wurden.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Treffender Kontrast zwischen Erfolg im Westfeldzug (Sichelschnitt) und Scheitern in der Luftschlacht um England', points: 3 },
        { criterion: 'Historisch präzise Charakterisierung des Vernichtungskriegs im Osten inkl. Widerlegung der „sauberen Wehrmacht“', points: 4 },
        { criterion: 'Überzeugende Einbindung von Logistik (Nordafrika/Atlantik) und Kryptoanalyse (Bletchley Park/Enigma)', points: 3 },
      ],
      solution:
        'Die Jahre 1940 bis 1942 zeigen eindrücklich, dass taktische Blitzkrieg-Erfolge allein keinen Weltkrieg entscheiden. Im Mai 1940 gelang der Wehrmacht zwar durch den überraschenden Sichelschnittplan durch die Ardennen die Umgehung der Maginot-Linie und binnen sechs Wochen der Sieg über Frankreich (Teilung in besetzte Zone und kollaborierendes Vichy-Regime). Doch schon die Rettung von rund 338.000 alliierten Soldaten bei Dünkirchen und vor allem der britische Sieg in der Luftschlacht um England (gestützt auf Chain-Home-Radar, das Dowding-System und Churchills Standhaftigkeit) zeigten die Grenzen der NS-Macht gegen eine Seemacht. Mit dem Unternehmen Barbarossa am 22. Juni 1941 verlieh Hitler dem Krieg zudem eine völlig neue verbrecherische Dimension: Es war ein langfristig geplanter rassistischer Vernichtungskrieg, in dem Wehrmacht und SS durch Kommissarbefehl, Kriegsgerichtsbarkeitserlass, Hungerplan, die Blockade Leningrads, Einsatzgruppen-Massaker und das Massensterben von rund 3,3 Millionen sowjetischen Kriegsgefangenen das Völkerrecht gezielt brachen. Militärisch scheiterte der Blitzkrieg im Dezember 1941 vor Moskau an überdehntem Nachschub, Winter, Verlagerung sowjetischer Fabriken und der Gegenoffensive der Roten Armee. Zugleich zeigten Nordafrika und die Atlantikschlacht, dass Nachschublinien, Industrieproduktion (US-Lend-Lease) und Informationsvorsprung entscheidend waren: In Bletchley Park brachen Teams um Alan Turing — aufbauend auf polnischer Vorarbeit — die deutsche Enigma-Verschlüsselung. Die streng geheimen Ultra-Informationen, gekoppelt mit Konvois, Radar und Luftdeckung, sicherten die Seewege und schufen die Basis für die spätere Niederlage NS-Deutschlands.',
    },
  };

  const s3: Stage = {
    id: 'sww2-st3',
    name: 'Stufe 3: Globaler Krieg, Shoah & Widerstand (1941–1944)',
    goal: 'Die Ausweitung zum echten Weltkrieg im Pazifik verstehen, den systematischen Völkermord der Shoah historisch präzise und respektvoll erfassen sowie die Vielfalt des europäischen Widerstands einordnen.',
    sheet: `# Der Zweite Weltkrieg – Stufe 3 Spickzettel (1941–1944)

- **Pazifikkrieg & globaler Krieg:** Japans Expansion in Ostasien (seit 1931 Mandschurei / 1937 Zweiter Japanisch-Chinesischer Krieg; Nanking-Massaker) → US-Ölembargo (1941) → **7. Dez. 1941** japanischer Überraschungsangriff auf **Pearl Harbor** (Hawaii) → USA treten in den Krieg ein, **11. Dez. 1941** Kriegserklärung Deutschlands & Italiens an die USA → **Anti-Hitler-Koalition** (USA, UdSSR, Großbritannien, China u. a.)
- **Wende im Pazifik:** **Juni 1942 Schlacht um Midway** (USA versenken 4 japanische Flugzeugträger dank Funkaufklärung *Magic*) → US-Strategie des **Island Hopping** (strategische Inseln erobern, andere isolieren: Guadalcanal, Iwo Jima, Okinawa) · globale Beteiligung von Soldaten & Ressourcen aus Kolonien (Indien, Afrika, Australien, Kanada)
- **Die Shoah / Der Holocaust:** Systematischer, staatlich organisierter Völkermord an **rund 6 Millionen europäischen Juden** sowie weiteren verfolgten Gruppen (u. a. **Sinti und Roma**, Menschen mit Behinderungen in der **„Aktion T4“**, politische Gefangene, Homosexuelle, Zeugen Jehovas, sowjetische Kriegsgefangene)
  - **Stufen:** Entrechtung (1933 Boykott/Berufsverbot, **1935 Nürnberger Gesetze**, **9./10. Nov. 1938 Novemberpogrome**) → **Ghettos** (z. B. Warschau, Łódź) & Massenerschießungen durch **Einsatzgruppen** ab 1941 → **20. Jan. 1942 Wannseekonferenz** (bürokratische Koordination der „Endlösung“) → industrielle Vernichtungslager (**Auschwitz-Birkenau, Treblinka, Belzec, Sobibor, Chelmno, Majdanek**)
  - **Klar gegen Mythen:** Keine „saubere Wehrmacht“, kein bloßes „Nichtwissen“ der Gesellschaft — Behörden, Reichsbahn, Polizei, Wehrmacht & Profiteure wirkten zusammen
- **Widerstand & Zivilcourage in Europa:** **Georg Elser** (Alleinattentat Nov. 1939), **Weiße Rose** (Sophie & Hans Scholl u. a., Flugblätter 1942/43), **20. Juli 1944** (Claus Schenk Graf von Stauffenberg & Kreisauer Kreis), **französische Résistance**, **Warschauer Ghettoaufstand** (1943) & **Warschauer Aufstand** (1944), **Rettung der dänischen Juden** (Okt. 1943: ~7.200 Menschen über den Öresund nach Schweden gerettet)`,
    lessons: [
      {
        id: 'sww2-l7',
        title: 'Pearl Harbor & der Pazifikkrieg: Die globale Dimension des Krieges',
        goal: 'Nachvollziehen, wie Japans Expansion und der Angriff auf Pearl Harbor den europäischen und asiatischen Krieg zu einem echten Weltkrieg verschmolzen und wie Midway und Island Hopping die Wende im Pazifik einleiteten.',
        set: makeSet('sww2-l7-set', now, {
          kind: 'general',
          topic: 'Pearl Harbor, Pazifikkrieg, Midway & globale Dimension',
          intro: 'Im Dezember 1941 verschmolzen die Konflikte in Europa, Nordafrika und Ostasien endgültig zu einem globalen Weltkrieg: Der Angriff auf Pearl Harbor brachte die industrielle Großmacht USA mit voller Kraft in die Anti-Hitler-Koalition.',
          style: 'discovery',
          format: 'story',
          glossary: [
            { term: 'Dreimächtepakt', def: 'Bündnis zwischen NS-Deutschland, Italien und dem Kaiserreich Japan vom 27. September 1940 (Achsenmächte).' },
            { term: 'Anti-Hitler-Koalition', def: 'Kriegsbündnis gegen die Achsenmächte, getragen vor allem von den USA, der Sowjetunion, Großbritannien und China (ab 1941/42).' },
            { term: 'Island Hopping', def: 'US-Strategie im Pazifik („Inselspringen“): Nur strategisch wichtige Inseln für Flugplätze und Nachschub werden erobert, stark befestigte japanische Nebenbasen werden abgeschnitten und umgangen.' },
          ],
          hook: {
            title: 'Erst einschätzen: Wie viele Flugzeugträger verlor Japan in der Schlacht um Midway?',
            text: 'Im Juni 1942 trafen die US-Pazifikflotte und die Kaiserlich Japanische Marine bei dem kleinen Atoll **Midway** aufeinander — eine reine Flugzeugträgerschlacht, bei der sich die Kriegsschiffe nie direkt sahen. Wie viele große japanische Flottenflugzeugträger wurden dabei versenkt?',
            analogy: 'Flugzeugträger waren das Herzstück der japanischen Angriffsflotte — ihr Verlust war industriell für Japan kaum noch zu ersetzen.',
            check: {
              type: 'estimate',
              q: 'Anzahl der bei Midway (Juni 1942) versenkten großen japanischen Flugzeugträger:',
              min: 0,
              max: 10,
              step: 1,
              unit: 'Träger',
              answer: 4,
              tolerance: 1,
              why: 'Die USA versenkten **4** japanische Flottenflugzeugträger (*Akagi, Kaga, Soryu, Hiryu*) bei Verlust nur eines US-Trägers (*Yorktown*) — der entscheidende Wendepunkt im Pazifik.',
            },
          },
          bites: [
            {
              title: 'Japans Expansion in Ostasien & der Angriff auf Pearl Harbor (7. Dez. 1941)',
              text: 'In Asien hatte der Krieg schon vor 1939 begonnen: Das militaristische **Kaiserreich Japan** besetzte **1931** die chinesische Mandschurei und entfesselte im **Juli 1937** den brutalen **Zweiten Japanisch-Chinesischen Krieg** (u. a. mit dem Massaker von **Nanking** Ende 1937). Um Rohstoffe wie Erdöl und Kautschuk in Südostasien zu erobern, schloss Japan 1940 den **Dreimächtepakt** mit Deutschland und Italien. Als die USA im Sommer **1941** wegen Japans Expansion ein strenges **Öl- und Rohstoffembargo** verhängten, entschied sich Tokio zum Risiko-Schlag: Am **7. Dezember 1941** griffen japanische Trägerflugzeuge überraschend den US-Flottenstützpunkt **Pearl Harbor** auf Hawaii an, zerstörten oder beschädigten mehrere Schlachtschiffe und töteten über 2.400 Amerikaner. Die US-Flugzeugträger lagen jedoch zufällig auf See. Tags darauf erklärten die USA Japan den Krieg; am **11. Dezember 1941** erklärten Hitler und Mussolini den USA den Krieg — die **Anti-Hitler-Koalition** (USA, Großbritannien, UdSSR, China) stand nun vereint gegen die Achsenmächte.',
              pitfall: 'Der Zweite Weltkrieg war kein rein europäischer Konflikt: Allein China trug über Jahre hinweg einen gewaltigen Teil der Kämpfe gegen Japan und band Hunderttausende japanische Soldaten — mit Millionen zivilen Opfern.',
              takeaway: 'Pearl Harbor (7. Dez. 1941) und Hitlers Kriegserklärung (11. Dez.) machten die USA zur vollwertigen Kriegspartei auf allen Weltmeeren.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum verhängten die USA im Sommer 1941 ein Ölembargo gegen Japan, was die Eskalation bis Pearl Harbor verschärfte?',
                options: [
                  'Als Reaktion auf Japans fortgesetzte militärische Expansion in China und Französisch-Indochina',
                  'Weil Japan zuvor Großbritannien besetzt hatte',
                  'Weil die USA keine eigenen Ölvorräte mehr besaßen',
                ],
                correct: 0,
                why: 'Japan war extrem abhängig von US-Ölimporten — das Embargo als Antwort auf die Expansion in Südostasien stellte Tokio vor die Wahl zwischen Rückzug oder Angriff.',
              },
            },
            {
              title: 'Schlacht um Midway (Juni 1942) & die Strategie des „Island Hopping“',
              text: 'In den ersten Monaten nach Pearl Harbor eroberte Japan rasch die **Philippinen**, **Singapur** (schwerste britische Niederlage im Osten), **Malaya**, **Burma** und **Niederländisch-Indien** (Indonesien). Doch schon nach sechs Monaten kippte das Kräfteverhältnis: Dank amerikanischer Funkaufklärung (**Magic / JN-25**-Entschlüsselung) kannte US-Admiral Chester Nimitz den japanischen Angriffsplan auf das Atoll **Midway**. In der **Schlacht um Midway** (4.–7. Juni **1942**) versenkten US-Sturzkampfbomber **vier japanische Flottenflugzeugträger** samt Hunderten erfahrenen Piloten. Danach gingen die USA — nach einer Grundsatzentscheidung für **„Germany First“** (Priorität Europa, aber parallele Offensive im Pazifik) — zum **Island Hopping** („Inselspringen“) über: Statt jede japanisch besetzte Insel blutig zu stürmen, eroberten US-Truppen (u. a. unter Nimitz und Douglas MacArthur) gezielt strategische Inseln für Flugplätze (z. B. **Guadalcanal**, Saipan, **Iwo Jima**, **Okinawa**) und schnitten übrige Garnisonen vom Nachschub ab.',
              analogy: 'Island Hopping funktioniert wie das Überqueren eines Flusses über ausgewählte Trittsteine statt jeden Stein im ganzen Flussbett umzudrehen.',
              takeaway: 'Midway (Juni 1942) brach Japans maritime Offensivkraft; Island Hopping und überlegene US-Industrieproduktion trieben Japan schrittweise zurück.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Beim „Island Hopping“ versuchten die USA, jede einzelne von Japan besetzte Pazifikinsel der Reihe nach frontal zu erobern.',
                answer: false,
                why: 'Genau das Gegenteil: Beim **Island Hopping** wurden nur strategisch wichtige Inseln (für Flugfelder/Häfen) erobert, während stark befestigte Nebenbasen umgangen und vom Nachschub abgeschnitten wurden.',
              },
            },
            {
              title: 'Die wirklich globale Dimension: Industrie, Kolonialtruppen & Heimatfronten',
              text: 'Erst der globale Blick zeigt, warum der Zweite Weltkrieg das ganze 20. Jahrhundert umwälzte: Die **USA** wurden zum „Arsenal der Demokratie“ — ihre Industrie produzierte Schiffe, Panzer, Flugzeuge und Lastwagen in einem Tempo, dem die Achsenmächte nichts Gleichwertiges entgegensetzen konnten (inklusive riesiger **Lend-Lease**-Lieferungen an Großbritannien und die Sowjetunion). Zugleich kämpften und litten Millionen Menschen weit außerhalb Europas: Über **2,5 Millionen Soldaten aus Britisch-Indien**, Hunderttausende Soldaten aus **Afrika** (z. B. britische Kolonialtruppen und französische *Tirailleurs*), **Australien**, **Neuseeland** und **Kanada** kämpften in Nordafrika, Italien, Burma und im Pazifik. In Asien (u. a. schwere Hungersnot in Bengalen 1943, japanische Zwangsarbeit und Kriegsverbrechen) und Afrika veränderte der Krieg das politische Bewusstsein tiefgreifend — und beschleunigte nach 1945 das Ende der europäischen Kolonialreiche (**Dekolonisation**).',
              analogy: 'Der Zweite Weltkrieg war wie ein globales Netz aus Ressourcen, Fronten und Gesellschaften — vom indischen Soldaten in Nordafrika über kanadische Konvoi-Seeleute bis zu Fabrikarbeiterinnen in Detroit und hinter dem Ural.',
              takeaway: 'Industrielle Überlegenheit der Anti-Hitler-Koalition und die weltweite Beteiligung von Kolonien, China und dem Commonwealth machten den Konflikt zu einem globalen Wendepunkt.',
              check: {
                type: 'choice',
                q: 'Welche langfristige politische Folge hatte die weltweite Beteiligung von Millionen Soldaten und Ressourcen aus Afrika und Asien im Zweiten Weltkrieg?',
                options: [
                  'Sie stärkte Unabhängigkeitsbewegungen und beschleunigte nach 1945 das Ende der europäischen Kolonialreiche (Dekolonisation)',
                  'Sie führte zur Gründung neuer europäischer Kolonien in Nordamerika',
                  'Sie beendete sofort jeden Handel über den Pazifik',
                ],
                correct: 0,
                why: 'Nach den Opfern im Kampf gegen Diktaturen forderten Menschen in Indien, Südostasien und Afrika mit neuem Nachdruck ihre eigene staatliche Unabhängigkeit.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Kettenreaktion vom Krieg in Ostasien bis zur globalen Anti-Hitler-Koalition.',
              diagram: {
                type: 'flow',
                title: 'Vom Konflikt in Ostasien zum globalen Weltkrieg',
                steps: [
                  '1937: Zweiter Japanisch-Chinesischer Krieg',
                  '1940: Dreimächtepakt (DE – IT – JP)',
                  'Sommer 1941: US-Ölembargo gegen Japan',
                  '7. Dez. 1941: Angriff auf Pearl Harbor (Hawaii)',
                  '11. Dez. 1941: DE/IT erklären USA den Krieg → Globale Front',
                ],
                highlight: '7. Dez. 1941: Angriff auf Pearl Harbor (Hawaii)',
              },
            },
            {
              caption: 'Die zwei großen strategischen Prinzipien der Alliierten ab Ende 1941.',
              diagram: {
                type: 'compare',
                title: 'Alliierte Globalstrategie (1942–1945)',
                columns: [
                  {
                    title: '„Germany First“ (Europa)',
                    items: [
                      'NS-Deutschland gilt als gefährlichster Hauptgegner',
                      'Lend-Lease an Großbritannien & Sowjetunion',
                      'Zuerst Atlantik sichern, dann Landungen in Europa',
                    ],
                  },
                  {
                    title: '„Island Hopping“ (Pazifik)',
                    items: [
                      'Wende bei Midway (Juni 1942, 4 jap. Träger versenkt)',
                      'Gezielte Eroberung von Luftwaffen- & Flottenbasen',
                      'Abschneiden isolierter japanischer Garnisonen',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum war Hitlers Kriegserklärung an die USA am 11. Dezember 1941 — vier Tage nach Pearl Harbor — ein schwerer strategischer Fehler für NS-Deutschland?',
            steps: [
              'Der Dreimächtepakt verpflichtete Deutschland eigentlich nur zu Beistand, falls Japan *angegriffen* worden wäre — nicht bei einem japanischen Erstschlag wie Pearl Harbor.',
              'US-Präsident Franklin D. Roosevelt konnte durch Hitlers Kriegserklärung sofort und ohne innenpolitischen Widerstand die „Germany First“-Strategie voll umsetzen.',
              'Damit stand NS-Deutschland nun im vollen Zweifronten- und Weltwirtschaftskrieg gleichzeitig gegen die drei stärksten Mächte der Erde: Sowjetunion, Britisches Empire und USA.',
            ],
            answer: 'Hitler unterschätzte das amerikanische Industriepotenzial massiv und vereinte selbst die übermächtige Anti-Hitler-Koalition gegen sein Regime.',
          },
          labs: [
            {
              type: 'map',
              region: 'world',
              mode: 'quiz',
              focus: 'US,JP,CN,AU,ID,IN,VN,TH,RU,GB',
              ask: 'Lokalisiere auf der Weltkarte die zentralen Schauplätze und Großmächte des Pazifik- und globalen Krieges (USA, Japan, China, Indonesien, Vietnam, Thailand, Indien, Australien, UdSSR/Russland, Großbritannien).',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Ordne die Meilensteine des Krieges in Asien und im Pazifik chronologisch.',
              items: [
                'Ausbruch des Zweiten Japanisch-Chinesischen Krieges (Juli 1937)',
                'Unterzeichnung des Dreimächtepakts zwischen Deutschland, Italien und Japan (Sept. 1940)',
                'US-Ölembargo gegen Japan nach dessen Vorstoß nach Indochina (Sommer 1941)',
                'Japanischer Überraschungsangriff auf Pearl Harbor (7. Dez. 1941)',
                'Kriegserklärung Deutschlands und Italiens an die USA (11. Dez. 1941)',
                'US-Sieg in der Flugzeugträgerschlacht um Midway (Juni 1942)',
              ],
              hints: ['1937 China → 1940 Pakt → Sommer 1941 Embargo → 7. Dez. → 11. Dez. → Juni 1942 Midway.'],
              explain: 'Innerhalb von sechs Monaten nach Pearl Harbor wendete Midway bereits die strategische Initiative im Pazifik.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jeden Staat bzw. jede Macht im Dezember 1941 dem richtigen Kriegsbündnis zu.',
              groups: ['Achsenmächte (Dreimächtepakt)', 'Anti-Hitler-Koalition (Alliierte)'],
              items: [
                { text: 'NS-Deutschland', group: 0 },
                { text: 'Faschistisches Italien', group: 0 },
                { text: 'Kaiserreich Japan', group: 0 },
                { text: 'USA & Großbritannien (samt Commonwealth/Indien)', group: 1 },
                { text: 'Sowjetunion (ab Juni 1941)', group: 1 },
                { text: 'Republik China', group: 1 },
              ],
              hints: ['Dreimächtepakt vs. globale Anti-Hitler-Koalition.'],
              explain: 'Die Anti-Hitler-Koalition vereinte sehr unterschiedliche politische Systeme (Demokratien & kommunistische UdSSR) gegen die gemeinsame Bedrohung durch die Achsenmächte.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zum Pazifikkrieg.',
              text: 'Am 7. Dezember 1941 griff Japan den US-Flottenstützpunkt {{1}} auf Hawaii an. Die entscheidende Wende im Pazifik brachte im Juni 1942 die Seeschlacht um {{2}}. Anschließend nutzten die USA die Strategie des {{3}}, um strategische Inselbasen Richtung Japan zu erobern.',
              gaps: [['Pearl Harbor'], ['Midway'], ['Island Hopping', 'Inselspringen', 'Inselspringens']],
              distractors: ['Dünkirchen', 'Blitzkrieg'],
              hints: ['US-Basis auf Hawaii; Atoll im Zentralpazifik; englischer Name der Insel-Strategie.'],
              explain: 'Pearl Harbor, Midway und Island Hopping bilden den strategischen roten Faden des Pazifikkriegs.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über die globale Dimension des Zweiten Weltkriegs sind historisch zutreffend?',
              options: [
                'Die US-Industrie versorgte über das Lend-Lease-Programm auch Großbritannien und die Sowjetunion mit enormen Mengen an Material',
                'Millionen Soldaten aus Britisch-Indien, Afrika, Kanada, Australien und Neuseeland kämpften an Fronten weltweit',
                'China führte bereits seit 1937 einen verlustreichen Abwehrkrieg gegen die japanische Besatzung',
                'Durch den Angriff auf Pearl Harbor wurden sämtliche US-Flugzeugträger vollständig zerstört',
              ],
              correct: [0, 1, 2],
              hints: ['Wo befanden sich die amerikanischen Flugzeugträger am Morgen des 7. Dezember 1941?'],
              explain: 'Die US-Flugzeugträger waren am 7. Dezember 1941 auf See — genau sie entschieden sechs Monate später die Schlacht um Midway!',
            },
            {
              type: 'spotError',
              prompt: 'Finde den sachlichen Fehler in dieser Darstellung des Pazifikkriegs.',
              steps: [
                'Vor Pearl Harbor verhängten die USA ein Ölembargo gegen Japan wegen dessen Expansion in Ost- und Südostasien.',
                'In der Schlacht um Midway im Juni 1942 spielte die amerikanische Funkaufklärung eine Schlüsselrolle beim Sieg über die japanische Trägerflotte.',
                'Gemäß der Strategie „Germany First“ stellten die USA im Pazifik sämtliche militärischen Operationen ein, bis Berlin im Mai 1945 erobert war.',
              ],
              errorIndex: 2,
              fixes: [
                '„Germany First“ bedeutete Schwerpunkt auf Europa, aber keinen Stillstand im Pazifik: Die USA führten bereits ab 1942 (Midway, Guadalcanal, Island Hopping) massive Offensiven im Pazifik.',
                'Pearl Harbor liegt an der Ostküste der USA bei New York.',
                'Japan und Deutschland waren im Zweiten Weltkrieg verfeindet.',
              ],
              correctFix: 0,
              hints: ['Warteten die USA mit Midway, Guadalcanal und Island Hopping wirklich bis Mai 1945?'],
              explain: 'Dank ihrer gewaltigen Industriekraft führten die USA einen echten Zweiozeankrieg — mit Priorität auf Europa, aber gleichzeitiger Rückeroberung des Pazifiks ab 1942.',
            },
          ],
        }),
      },
      {
        id: 'sww2-l8',
        title: 'Die Shoah / Der Holocaust: Entrechtung, Wannseekonferenz & Vernichtungslager',
        goal: 'Die Stufen des staatlich organisierten Völkermords an den europäischen Juden und weiteren verfolgten Gruppen sachlich, respektvoll und präzise verstehen sowie geschichtsrevisionistische Mythen widerlegen.',
        set: makeSet('sww2-l8-set', now, {
          kind: 'general',
          topic: 'Die Shoah / Der Holocaust (1933–1945)',
          intro: 'Im Zentrum der nationalsozialistischen Weltanschauung stand ein mörderischer Antisemitismus und Rassismus. Was 1933 mit schrittweiser Entrechtung und Ausgrenzung begann, steigerte sich im Zweiten Weltkrieg zur Shoah — dem bürokratisch organisierten, industriellen Völkermord an rund sechs Millionen europäischen Juden.',
          style: 'classic',
          format: 'deepdive',
          glossary: [
            { term: 'Shoah', def: 'Hebräischer Begriff („Katastrophe“, „Vernichtung“) für den nationalsozialistischen Völkermord an den europäischen Juden (auch Holocaust genannt).' },
            { term: 'Nürnberger Gesetze', def: 'Antisemitische Rassegesetze vom 15. September 1935, die jüdischen Deutschen die Staatsbürgerrechte entzogen und Ehen mit nichtjüdischen Deutschen verboten.' },
            { term: 'Aktion T4', def: 'Systematischer Massenmord an über 70.000 Menschen mit geistigen oder körperlichen Behinderungen und psychischen Erkrankungen (1940/41, danach dezentral fortgesetzt) — Vorläufer der Vergasungstechnik.' },
            { term: 'Wannseekonferenz', def: 'Geheimkonferenz von 15 hohen Vertretern aus SS, Ministerien und NS-Behörden am 20. Januar 1942 in Berlin zur bürokratischen Koordination der „Endlösung der Judenfrage“.' },
          ],
          bites: [
            {
              title: '1933–1939: Schrittweise Entrechtung, Ausgrenzung & Novemberpogrome',
              text: 'Die **Shoah** (hebräisch für „Katastrophe“) begann nicht erst mit den Gaskammern, sondern mit einer jahrelangen, öffentlich sichtbaren **Entrechtung** ab 1933. Auf den Boykott jüdischer Geschäfte (1. April 1933) und Berufsverbote (u. a. im Staatsdienst, später für Ärzte und Anwälte) folgten am **15. September 1935** die **Nürnberger Gesetze** („Reichsbürgergesetz“ & „Blutschutzgesetz“): Sie machten jüdische Deutsche rechtlos zu Bürgern zweiter Klasse und definierten „Jude“ pseudo-biologisch nach Abstammung der Großeltern. Durch die **„Arisierung“** wurden jüdische Betriebe und Vermögen systematisch geraubt. In der Nacht vom **9. auf den 10. November 1938** (**Novemberpogrome**, propagandistisch zynisch „Reichskristallnacht“ genannt) zerstörten SA, SS und Mitläufer im ganzen Reich über 1.400 Synagogen und Tausende Geschäfte, ermordeten Hunderte Menschen und verschleppten rund 30.000 jüdische Männer in Konzentrationslager. Spätestens jetzt war die Gewalt für alle sichtbar — doch viele Staaten schotteten sich zugleich gegen jüdische Flüchtlinge ab (Konferenz von Évian, Juli 1938).',
              pitfall: 'Verwende historisch präzise den Begriff **Novemberpogrome** statt des verharmlosenden NS-Propagandabegriffs „Reichskristallnacht“.',
              takeaway: 'Von 1933 bis 1938 zerstörte der NS-Staat Schritt für Schritt Rechte, Existenzgrundlagen und Sicherheit der jüdischen Bevölkerung — vor den Augen der Gesellschaft.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche zentrale Wirkung hatten die **Nürnberger Gesetze** vom September 1935?',
                options: [
                  'Sie entzogen jüdischen Deutschen die vollen Staatsbürgerrechte und schrieben die rassistische Ausgrenzung gesetzlich fest',
                  'Sie beendeten die Verfolgung religiöser Minderheiten im Deutschen Reich',
                  'Sie regelten nach 1945 die Prozesse gegen Hauptkriegsverbrecher',
                ],
                correct: 0,
                why: 'Die **Nürnberger Gesetze** von 1935 (nicht zu verwechseln mit den Nürnberger Prozessen ab 1945!) waren der juristische Kern der antisemitischen Entrechtung.',
              },
            },
            {
              title: '1939–1942: Ghettos, „Aktion T4“, Einsatzgruppen & Wannseekonferenz',
              text: 'Mit dem Kriegsbeginn 1939 gerieten Millionen osteuropäischer Juden unter deutsche Herrschaft. Im besetzten Polen zwangen die Besatzer die jüdische Bevölkerung in abgeriegelte **Ghettos** (u. a. **Warschau**, **Łódź**), in denen Zehntausende an Hunger und Seuchen starben. Parallel dazu ermordeten Ärzte, Pflegekräfte und NS-Bürokraten 1940/41 im Rahmen der **„Aktion T4“** über **70.000 Menschen mit Behinderungen** (später insgesamt weit über 200.000 Opfer) in Gaskammern mit Kohlenmonoxid — Personal und Technik wurden danach für die Vernichtungslager übernommen. Mit dem Überfall auf die Sowjetunion (Juni 1941) begannen die **Einsatzgruppen** mit dem offenen Massenmord durch Massenerschießungen („Holocaust durch Kugeln“, über 1,5 Mio. Opfer). Am **20. Januar 1942** lud SS-Obergruppenführer **Reinhard Heydrich** 15 hohe Beamte aus Ministerien, Polizei und Besatzungsbehörden zur **Wannseekonferenz** in Berlin: Dort wurde der bereits angelaufene Völkermord an rund **11 Millionen europäischen Juden** bürokratisch-arbeitsteilig koordiniert (Protokollführer: Adolf Eichmann).',
              analogy: 'Die Wannseekonferenz zeigt das Erschreckendste der Moderne im Nationalsozialismus: Nicht nur Fanatiker, sondern auch akademisch gebildete Ministerialbeamte organisierten den Massenmord wie ein Verwaltungsprojekt.',
              takeaway: 'Ghettos, „Aktion T4“ und Einsatzgruppen markierten den Übergang zum systematischen Massenmord; die Wannseekonferenz (Jan. 1942) koordinierte die europaweite Deportation und Vernichtung.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Auf der Wannseekonferenz am 20. Januar 1942 wurde der Massenmord an den Juden erstmals erfunden — zuvor waren noch keine Massenmorde geschehen.',
                answer: false,
                why: 'Wichtige historische Präzisierung: Massenerschießungen durch Einsatzgruppen und erste Vergasungen (Chelmno, Dez. 1941) liefen bereits; auf der **Wannseekonferenz** wurde die **bürokratische Zusammenarbeit** aller Staats- und SS-Stellen für die europaweite Vernichtung koordiniert.',
              },
            },
            {
              title: 'Vernichtungslager, weitere Opfergruppen & Widerlegung von Nachkriegsmythen',
              text: 'Ab Ende 1941/1942 errichtete das NS-Regime im besetzten Polen sechs **Vernichtungslager**, deren einziger oder zentraler Zweck der industrielle Massenmord in Gaskammern war: **Chelmno, Belzec, Sobibor, Treblinka, Majdanek** und **Auschwitz-Birkenau** (zugleich größter KZ- und Zwangsarbeitskomplex, über **1,1 Millionen Ermordete**, zumeist mit Zyklon B). Die Deutsche **Reichsbahn** deportierte Menschen in überfüllten Güterwaggons aus fast ganz Europa dorthin. Insgesamt wurden rund **6 Millionen europäische Juden** ermordet — zwei Drittel der jüdischen Bevölkerung Europas. Daneben fielen Millionen weitere Menschen dem NS-Terror zum Opfer: bis zu **500.000 Sinti und Roma** (**Porajmos**), rund **3,3 Millionen sowjetische Kriegsgefangene**, Millionen polnische und sowjetische Zivilisten, über 200.000 Menschen mit Behinderungen sowie politische Gefangene, Homosexuelle und Zeugen Jehovas. Historisch vollständig widerlegt sind zwei Nachkriegsmythen: die **„saubere Wehrmacht“** (Tausende Dokumente belegen ihre aktive Beteiligung) und die Ausrede **„Niemand hat etwas gewusst“** (Deportationen geschahen am helllichten Tag, geraubtes Eigentum wurde öffentlich versteigert, Frontbriefe berichteten von Massenerschießungen).',
              contrast: {
                myth: 'Die Vernichtung geschah im völligen Geheimen allein durch wenige SS-Fanatiker, während Wehrmacht und normale Behörden nichts damit zu tun hatten.',
                reality: 'Die Shoah war ein gesamtstaatliches Verbrechen: Finanzämter, Stadtverwaltungen, Reichsbahn, reguläre Ordnungspolizei, Wehrmacht, Industrieunternehmen (Zwangsarbeit) und kollaborierende Behörden in besetzten Ländern griffen arbeitsteilig ineinander.',
                why: 'Gerade diese bürokratische Normalität und Mitwisserschaft ist eine zentrale historische Lehre für Demokratie und Zivilcourage.',
              },
              takeaway: 'Rund 6 Millionen Juden und Millionen weitere Verfolgte wurden im arbeitsteiligen NS-System ermordet — die Mythen von der „sauberen Wehrmacht“ und dem „völligen Nichtwissen“ sind klar widerlegt.',
              check: {
                type: 'choice',
                q: 'Welche sechs Lager im besetzten Polen dienten im NS-System gezielt als Vernichtungslager?',
                options: [
                  'Auschwitz-Birkenau, Treblinka, Belzec, Sobibor, Chelmno und Majdanek',
                  'Dachau, Buchenwald, Sachsenhausen, Flossenbürg, Neuengamme und Bergen-Belsen',
                  'Verdun, Dünkirchen, El Alamein, Midway, Kursk und Arnheim',
                ],
                correct: 0,
                why: 'Auch in den Konzentrationslagern im Reichsgebiet (Dachau, Buchenwald usw.) starben Hunderttausende durch Terror, Hunger und Zwangsarbeit — die gezielten **Vernichtungslager** mit industriellen Gasanlagen lagen jedoch im besetzten Polen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die schrittweise Radikalisierung von der Ausgrenzung bis zum industriellen Völkermord.',
              diagram: {
                type: 'flow',
                title: 'Stufen der Verfolgung bis zur Shoah (1933–1945)',
                steps: [
                  '1933–1935: Boykott, Berufsverbote & Nürnberger Gesetze',
                  'Nov. 1938: Novemberpogrome & systematische „Arisierung“',
                  '1939–1941: Ghettos in Polen & „Aktion T4“ (Krankenmorde)',
                  'Ab Juni 1941: Massenerschießungen der Einsatzgruppen',
                  'Ab 1942: Wannseekonferenz, Deportationen & Vernichtungslager',
                ],
                highlight: 'Ab 1942: Wannseekonferenz, Deportationen & Vernichtungslager',
              },
            },
            {
              caption: 'Die Opfergruppen des nationalsozialistischen Massenmords (historische Forschungswerte).',
              diagram: {
                type: 'table',
                title: 'Opfergruppen des NS-Terrors (Überblick)',
                headers: ['Opfergruppe', 'Größenordnung', 'Zentrale Verbrechensformen'],
                rows: [
                  ['Europäische Juden (Shoah)', 'ca. 6 Millionen', 'Ghettos, Einsatzgruppen, Vernichtungslager'],
                  ['Sowjetische Kriegsgefangene', 'ca. 3,3 Millionen', 'Hunger, Kälte, Seuchen, Erschießungen'],
                  ['Nichtjüdische poln. & sowj. Zivilisten', 'mehrere Millionen', 'Besatzungsterror, Hungerplan, Zwangsarbeit'],
                  ['Sinti und Roma (Porajmos)', '220.000–500.000', 'Rassistische Erfassung, Lager, Auschwitz'],
                  ['Menschen mit Behinderungen', 'über 200.000', '„Aktion T4“ (Gaskammern), Hunger, Medikamente'],
                  ['Politische, Homosexuelle, Zeugen Jehovas', 'Hunderttausende', 'KZ-Haft, Folter, Zwangsarbeit, Hinrichtungen'],
                ],
              },
            },
          ],
          example: {
            problem: 'Warum ist die Unterscheidung zwischen **Konzentrationslagern** (z. B. Dachau, Buchenwald) und **Vernichtungslagern** (z. B. Treblinka, Belzec, Auschwitz-Birkenau) historisch wichtig — ohne das Leid in irgendeinem Lager zu relativieren?',
            steps: [
              'Alle Konzentrationslager waren Orte grausamen Terrors, der Folter, des Hungers und der Zwangsarbeit, in denen Hunderttausende Menschen ermordet wurden oder starben.',
              'Die sechs **Vernichtungslager** im besetzten Polen (wie Treblinka, Sobibor, Belzec, Chelmno) waren jedoch speziell als reine Tötungsfabriken gebaut: Fast alle Ankommenden wurden binnen Stunden nach Ankunft der Züge ermordet.',
              '**Auschwitz-Birkenau** nahm eine doppelte Rolle ein — es war zugleich größtes Vernichtungslager und riesiges Zwangsarbeitslager mit „Selektion“ an der Rampe.',
            ],
            answer: 'Die begriffliche Präzision macht sichtbar, wie das NS-Regime neben Terror- und Zwangsarbeitslagern ab Ende 1941 eine beispiellose industrielle Vernichtungsmaschinerie errichtete.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Stufen der Ausgrenzung bis zur Shoah (1933–1945)',
              mode: 'view',
              events: [
                { year: 1933, title: 'Boykott & Berufsbeamtengesetz', summary: 'Erste staatliche Ausgrenzung jüdischer Bürger und politischer Gegner.' },
                { year: 1935, title: 'Nürnberger Gesetze', summary: 'Verlust der Staatsbürgerrechte und rassistische Definitionen per Gesetz.' },
                { year: 1938, title: 'Novemberpogrome (9./10. Nov.)', summary: 'Reichweite Gewalt: zerstörte Synagogen, Morde, 30.000 Verschleppte in KZs.' },
                { year: 1940, title: '„Aktion T4“ & Ghettos in Polen', summary: 'Systematische Krankenmorde und Abriegelung großer Ghettos (z. B. Warschau).' },
                { year: 1941, title: 'Einsatzgruppen & Beginn der Vernichtungslager', summary: 'Massenerschießungen im Osten; erste Vergasungen in Chelmno (Dez. 1941).' },
                { year: 1942, title: 'Wannseekonferenz (20. Jan.) & „Aktion Reinhardt“', summary: 'Bürokratische Koordination; Hochphase der Vernichtungslager Treblinka, Belzec, Sobibor, Auschwitz.' },
                { year: 1945, title: 'Befreiung von Auschwitz (27. Jan.)', summary: 'Rote Armee befreit Auschwitz; heute Internationaler Holocaust-Gedenktag.' },
              ],
              ask: 'Verfolge auf der Zeitleiste die schrittweise Eskalation von der gesetzlichen Entrechtung 1933/35 bis zur Befreiung von Auschwitz am 27. Januar 1945.',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Ordne die historischen Stufen der NS-Verfolgung bis zur Shoah chronologisch.',
              items: [
                'Boykott jüdischer Geschäfte und „Arierparagraph“ im Berufsbeamtengesetz (April 1933)',
                'Verabschiedung der Nürnberger Gesetze (Sept. 1935)',
                'Novemberpogrome im gesamten Deutschen Reich (9./10. Nov. 1938)',
                'Massenerschießungen der Einsatzgruppen nach dem Überfall auf die UdSSR (ab Juni 1941)',
                'Wannseekonferenz zur Koordination der europaweiten Deportationen (20. Jan. 1942)',
                'Befreiung des Vernichtungslagers Auschwitz durch die Rote Armee (27. Jan. 1945)',
              ],
              hints: ['1933 → 1935 → 1938 → Juni 1941 → Jan. 1942 → Jan. 1945.'],
              explain: 'Die schrittweise Radikalisierung zeigt, wie Ausgrenzung, Entmenschlichung und staatliche Bürokratie den Weg in den Völkermord ebneten.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes historische Faktum der passenden Phase bzw. Ebene zu.',
              groups: ['Entrechtung im Reich (1933–1938)', 'Systematische Vernichtung (1939–1945)', 'Widerlegte Nachkriegsmythen'],
              items: [
                { text: 'Nürnberger Gesetze & „Arisierung“', group: 0 },
                { text: 'Novemberpogrome vom 9./10. November 1938', group: 0 },
                { text: '„Aktion T4“ gegen Menschen mit Behinderungen', group: 1 },
                { text: 'Wannseekonferenz & Vernichtungslager Auschwitz-Birkenau/Treblinka', group: 1 },
                { text: 'Behauptung einer „sauberen Wehrmacht“ ohne Verbrechen', group: 2 },
                { text: 'Ausrede, die deutsche Gesellschaft habe „überhaupt nichts gewusst“', group: 2 },
              ],
              hints: ['Trenne Vorkriegs-Entrechtung, Kriegs-Vernichtung und falsche Nachkriegslegenden.'],
              explain: 'Historische Aufklärung verbindet faktische Präzision über die Stufen des Verbrechens mit dem klaren Benennen von Mythen.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die präzisen historischen Schlüsselbegriffe zur Shoah.',
              text: 'Die antisemitischen {{1}} von 1935 machten jüdische Deutsche rechtlos. Am 20. Januar 1942 koordinierte die {{2}} die Zusammenarbeit von SS und Ministerien bei der „Endlösung“. Der 27. Januar erinnert an die Befreiung von {{3}} im Jahr 1945.',
              gaps: [['Nürnberger Gesetze'], ['Wannseekonferenz'], ['Auschwitz', 'Auschwitz-Birkenau']],
              distractors: ['Nürnberger Prozesse', 'Münchner Konferenz'],
              hints: ['Gesetze von 1935; Berliner Villa am Wannsee; größtes Vernichtungslager.'],
              explain: 'Der 27. Januar (Tag der Befreiung von Auschwitz 1945) ist heute der Internationale Tag des Gedenkens an die Opfer des Holocaust.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über die Shoah und weitere NS-Verbrechen sind historisch korrekt?',
              options: [
                'Neben rund 6 Millionen europäischen Juden ermordete das NS-Regime auch Hunderttausende Sinti und Roma sowie über 200.000 Menschen mit Behinderungen',
                'Nicht nur die SS, sondern auch Reichsbahn, Finanzbehörden, Polizei, Wehrmacht und Ministerien wirkten arbeitsteilig an Verfolgung und Deportation mit',
                'Die „Aktion T4“ (Krankenmorde) erprobte Tötungstechniken und Personal, die später in Vernichtungslagern eingesetzt wurden',
                'Die Shoah traf ausschließlich jüdische Bürger innerhalb der Grenzen Deutschlands von 1937',
              ],
              correct: [0, 1, 2],
              hints: ['Woher wurden die Millionen Opfer der Shoah deportiert?'],
              explain: 'Die Shoah war ein europäisches Verbrechen: Der weitaus größte Teil der rund 6 Millionen Ermordeten lebte in Polen, der Sowjetunion, Ungarn, Rumänien, Frankreich, den Niederlanden und vielen weiteren besetzten oder verbündeten Ländern.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den historisch falschen Satz in dieser sachlichen Zusammenfassung.',
              steps: [
                'Die Novemberpogrome vom 9./10. November 1938 zeigten den offenen Übergang von der Diskriminierung zur massenhaften, öffentlichen Gewalt.',
                'Auf der Wannseekonferenz im Januar 1942 stimmten 15 Spitzenvertreter von SS und Staatsbehörden die europaweite Deportation und Ermordung ab.',
                'Da alle Deportationen nachts und ohne Beteiligung ziviler Behörden erfolgten, hatte außer einer Handvoll SS-Führer niemand im Reichsgebiet Hinweise auf Verfolgung und Entrechtung.',
              ],
              errorIndex: 2,
              fixes: [
                'Deportationen fanden häufig tagsüber mitten in Städten statt, Reichsbahn, Finanzämter, Polizei und lokale Verwaltungen waren direkt beteiligt, und geraubter Hausrat wurde öffentlich verkauft.',
                'Die Novemberpogrome fanden erst 1945 statt.',
                'Die Wannseekonferenz tagte in London.',
              ],
              correctFix: 0,
              hints: ['Wie sichtbar waren Entrechtung, Pogrome, „Arisierung“ und Deportationen im Alltag wirklich?'],
              explain: 'Auch wenn nicht jeder jedes Detail der Vernichtungslager kannte, war die systematische Entrechtung, Beraubung und Verschleppung der Nachbarn weithin sichtbar.',
            },
          ],
        }),
      },
      {
        id: 'sww2-l9',
        title: 'Widerstand & Zivilcourage in Europa (1939–1945)',
        goal: 'Die verschiedenen Motive, Formen und Grenzen des Widerstands in Deutschland und dem besetzten Europa kennenlernen — von Einzeltätern und Studenten über Militärs bis zu Rettungsaktionen ganzer Gesellschaften.',
        set: makeSet('sww2-l9-set', now, {
          kind: 'general',
          topic: 'Widerstand & Zivilcourage gegen die NS-Herrschaft in Europa',
          intro: 'Trotz totalitärer Überwachung, Terror und Todesstrafe leisteten überall in Europa Menschen Widerstand gegen das NS-Regime: mit Flugblättern, Sabotage, Attentaten, bewaffneten Aufständen und lebensrettender Zivilcourage für Verfolgte.',
          style: 'classic',
          format: 'workshop',
          glossary: [
            { term: 'Weiße Rose', def: 'Studentische Widerstandsgruppe in München (u. a. Sophie & Hans Scholl, Christoph Probst, Alexander Schmorell, Willi Graf, Prof. Kurt Huber), die 1942/43 Flugblätter gegen das NS-Regime verteilte.' },
            { term: 'Résistance', def: 'Sammelbegriff für die vielfältigen politischen, publizistischen und bewaffneten französischen Widerstandsbewegungen gegen deutsche Besatzung und Vichy-Regime.' },
            { term: 'Gerechte unter den Völkern', def: 'Ehrentitel der Gedenkstätte Yad Vashem für nichtjüdische Menschen, die unter Lebensgefahr Juden vor der Shoah retteten.' },
          ],
          bites: [
            {
              title: 'Deutscher Widerstand von unten: Arbeiterbewegung, Georg Elser & Weiße Rose',
              text: 'In Deutschland war Widerstand unter ständiger Bedrohung durch **Gestapo**, Denunziation und Sondergerichte extrem riskant — und dennoch vielfältig. Schon ab 1933 leisteten **Kommunisten, Sozialdemokraten und Gewerkschafter** (sowie einzelne Christen wie **Dietrich Bonhoeffer** und Mitglieder der Bekennenden Kirche) unter enormen Opfern Untergrundarbeit. Am **8. November 1939** verübte der schwäbische Schreiner **Georg Elser** im Münchner Bürgerbräukeller als mutiger Einzeltäter ein Bombenattentat auf Hitler — „um den Krieg zu verhindern“. Hitler verließ den Saal 13 Minuten früher als geplant; Elser wurde kurz vor Kriegsende im KZ Dachau ermordet. 1942/43 rief die Münchner Studentengruppe **Weiße Rose** (u. a. **Sophie und Hans Scholl**, Christoph Probst, Alexander Schmorell, Willi Graf und Professor Kurt Huber) in sechs geheim gedruckten Flugblättern zu Gewissensfreiheit, Sabotage und dem Sturz Hitlers auf — und benannte darin ausdrücklich den Massenmord an den Juden. Im Februar 1943 wurden die Mitglieder gefasst und vom Volksgerichtshof zum Tode verurteilt.',
              analogy: 'Widerstand bedeutete nicht immer Waffen: Ein Flugblatt zu drucken, einen Verfolgten zu verstecken oder die Wahrheit auszusprechen, konnte in einer Diktatur bereits das eigene Leben kosten.',
              takeaway: 'Georg Elser (1939), die Arbeiterbewegung, kirchliche Stimmen und die studentische Weiße Rose (1942/43) handelten aus moralischer Verantwortung gegen Krieg und Mord.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wer verübte bereits am **8. November 1939** im Münchner Bürgerbräukeller allein ein Bombenattentat auf Hitler, um den Weltkrieg zu stoppen?',
                options: [
                  'Der Schreiner Georg Elser',
                  'Marschall Philippe Pétain',
                  'General Erwin Rommel',
                ],
                correct: 0,
                why: '**Georg Elser** handelte allein aus tiefer Überzeugung und verfehlte Hitler nur, weil dieser seine Rede 13 Minuten früher beendete.',
              },
            },
            {
              title: 'Militärischer & bürgerlicher Widerstand: Der 20. Juli 1944',
              text: 'Da nur das Militär Zugang zu Hitler und Befehlsstrukturen hatte, bildeten sich ab 1938 auch Kreise im Offizierskorps und der Verwaltung (u. a. Henning von Tresckow, Ludwig Beck, Carl Goerdeler sowie der zivile **Kreisauer Kreis** um Helmuth James Graf von Moltke, der eine demokratisch-europäische Nachkriegsordnung entwarf). Am **20. Juli 1944** zündete Oberst **Claus Schenk Graf von Stauffenberg** im Führerhauptquartier „Wolfsschanze“ eine Sprengstofftasche und löste in Berlin den Staatsstreichplan **„Operation Walküre“** aus. Doch Hitler überlebte leicht verletzt — das Attentat scheiterte, Stauffenberg und Mitverschwörer wurden noch in der Nacht erschossen, rund 200 weitere Beteiligte nach entwürdigenden Schauprozessen ermordet. Historisch gehört zur ehrlichen Einordnung beides: Viele Offiziere des 20. Juli hatten das NS-Regime anfangs mitgetragen und verstrickten sich teils im Ostkrieg; zugleich setzten sie schließlich ihr Leben aufs Spiel, um „vor der Welt und vor der Geschichte“ ein Zeichen gegen die Diktatur zu setzen (Tresckow).',
              pitfall: 'Verkläre den 20. Juli 1944 nicht unkritisch, aber werte ihn auch nicht pauschal ab: Die moderne Forschung würdigt den Mut zum Tyrannenmord ebenso wie sie die späte Abkehr vieler Beteiligter vom NS-Staat nüchtern benennt.',
              takeaway: 'Der 20. Juli 1944 scheiterte militärisch, zeigte aber — zusammen mit dem Kreisauer Kreis — den Versuch, die Diktatur von innen zu beenden.',
              check: {
                type: 'tf',
                statement: 'Die Verschwörer des 20. Juli 1944 um Stauffenberg wollten mit der „Operation Walküre“ nach einem Attentat auf Hitler die Macht im Reich übernehmen und den Krieg beenden.',
                answer: true,
                why: 'Genau: Der ursprüngliche Notfallplan „Walküre“ zur Niederschlagung innerer Unruhen wurde von den Verschwörern umfunktioniert, um SS und NSDAP zu entmachten.',
              },
            },
            {
              title: 'Europäischer Widerstand & Zivilcourage: Résistance, Warschau & Dänemark',
              text: 'In den besetzten Ländern entwickelte sich der Widerstand teils zu breiten Volksbewegungen: In Frankreich vereinte die **Résistance** (später koordiniert von **Jean Moulin**) Untergrundpresse, Geheimdienstinformationen für die Alliierten, Fluchthilfe und Sabotage — besonders wirksam rund um den D-Day 1944. In Polen entstand mit der **Heimatarmee (*Armia Krajowa*)** ein ganzer Untergrundstaat. Tief bewegend sind zwei Aufstände in **Warschau**: Im April/Mai **1943** erhoben sich die verzweifelten Überlebenden im **Warschauer Ghettoaufstand** (u. a. Mordechaj Anielewicz) gegen die drohende Deportation nach Treblinka; im August–Oktober **1944** kämpfte die polnische Heimatarmee im **Warschauer Aufstand** 63 Tage lang gegen die deutsche Besatzung — die Stadt wurde danach von der Wehrmacht und SS systematisch zerstört, rund 150.000–200.000 Zivilisten kamen um. Ein leuchtendes Beispiel erfolgreicher gesellschaftlicher Zivilcourage gelang im **Oktober 1943 in Dänemark**: Als deutsche Stellen die Deportation der dänischen Juden planten, warnte ein deutscher Diplomat (Georg Ferdinand Duckwitz) dänische Stellen — Fischer, Ärzte, Pastoren, Polizisten und normale Bürger brachten binnen Wochen über **7.200 jüdische Menschen** (rund 95 %) in Booten über den Öresund ins neutrale **Schweden** in Sicherheit.',
              analogy: 'Das Beispiel Dänemarks zeigt die Kraft breiter Zivilcourage: Wenn eine ganze Gesellschaft Solidarität praktiziert statt wegzusehen, schrumpft der Spielraum selbst einer brutalen Besatzungsmacht.',
              takeaway: 'Résistance, Warschauer Ghettoaufstand (1943), Warschauer Aufstand (1944) und die Rettung der dänischen Juden (1943) zeigen die Bandbreite europäischen Widerstands.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Wie rettete die dänische Gesellschaft im Oktober 1943 fast die gesamte jüdische Bevölkerung des Landes vor der Deportation?',
                options: [
                  'Durch eine blitzschnelle gemeinsame Hilfsaktion, bei der über 7.200 Menschen per Boot ins neutrale Schweden gebracht wurden',
                  'Durch ein formelles Friedensabkommen mit Berlin',
                  'Durch die Landung britischer Fallschirmjäger in Kopenhagen',
                ],
                correct: 0,
                why: 'In einer beispiellosen Aktion aus Vorwarnung, Verstecken und nächtlichen Überfahrten über den Öresund retteten Dänen fast alle jüdischen Mitbürger nach **Schweden**.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die verschiedenen Strömungen und Handlungsformen des Widerstands gegen den Nationalsozialismus.',
              diagram: {
                type: 'table',
                title: 'Formen des Widerstands in Deutschland & Europa',
                headers: ['Akteur / Bewegung', 'Zeitraum / Ort', 'Form des Widerstands'],
                rows: [
                  ['Arbeiterbewegung & Kirchen', 'ab 1933 (DE)', 'Untergrundnetze, illegale Schriften, Widerspruch'],
                  ['Georg Elser', '8. Nov. 1939 (München)', 'Alleinattentat im Bürgerbräukeller'],
                  ['Weiße Rose', '1942/43 (München)', '6 Flugblätter gegen Krieg, Diktatur & Judenmord'],
                  ['20. Juli 1944 / Kreisauer Kreis', '1944 (DE)', 'Attentat (Stauffenberg), Walküre, Neuordnungspläne'],
                  ['Résistance & Armia Krajowa', '1940–1944 (FR / PL)', 'Aufklärung, Sabotage, Untergrundstaat, Aufstände'],
                  ['Rettung dänischer Juden', 'Okt. 1943 (DK → SE)', 'Zivilcourage: ~7.200 Menschen nach Schweden gerettet'],
                ],
              },
            },
            {
              caption: 'Wichtige Unterscheidung zweier häufig verwechselter Aufstände in Warschau.',
              diagram: {
                type: 'compare',
                title: 'Zwei verschiedene Aufstände in Warschau',
                columns: [
                  {
                    title: 'Warschauer Ghettoaufstand (April/Mai 1943)',
                    items: [
                      'Getragen von jüdischen Untergrundkämpfern (ŻOB / ŻZW)',
                      'Verzweifelte Gegenwehr gegen Deportation nach Treblinka',
                      'Erster großer städtischer Aufstand im besetzten Europa',
                    ],
                  },
                  {
                    title: 'Warschauer Aufstand (Aug.–Okt. 1944)',
                    items: [
                      'Getragen von der polnischen Heimatarmee (Armia Krajowa)',
                      'Ziel: Befreiung Warschaus vor dem Einmarsch der Roten Armee',
                      'Nach 63 Tagen niedergeschlagen; Warschau zerstört',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum verwechseln viele Menschen den **Warschauer Ghettoaufstand (1943)** und den **Warschauer Aufstand (1944)** — und worin liegt ihr historischer Unterschied?',
            steps: [
              'Beide fanden in derselben Hauptstadt unter deutscher Besatzung statt und wurden von SS- und Wehrmachtsverbänden mit extremer Brutalität niedergeschlagen.',
              'Der **Ghettoaufstand (April/Mai 1943)** war jedoch der verzweifelte Kampf der noch im jüdischen Ghetto verbliebenen Menschen gegen ihre unmittelbar bevorstehende Vernichtung in Treblinka.',
              'Der **Warschauer Aufstand (August–Oktober 1944)** war dagegen die Großerhebung der gesamten polnischen Heimatarmee (*Armia Krajowa*) für ein freies Polen, während die Rote Armee am anderen Weichselufer stehen blieb.',
            ],
            answer: 'Beide Ereignisse stehen für außergewöhnlichen Mut — aber mit sehr verschiedenen Trägergruppen, Zeitpunkten und Ausgangslagen.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              mode: 'explore',
              focus: 'DE,FR,PL,DK,SE,NO,IT,NL',
              ask: 'Erkunde die Zentren des europäischen Widerstands — und schau dir die schmale Meerenge (Öresund) zwischen Dänemark und dem neutralen Schweden an, über die im Oktober 1943 über 7.200 Menschen gerettet wurden.',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede historische Aktion dem passenden Bereich des Widerstands zu.',
              groups: ['Ziviler & publizistischer Widerstand', 'Attentate & bewaffneter Widerstand', 'Rettung & Fluchthilfe (Zivilcourage)'],
              items: [
                { text: 'Flugblätter der Weißen Rose in München (1942/43)', group: 0 },
                { text: 'Neuordnungspläne des Kreisauer Kreises', group: 0 },
                { text: 'Georg Elsers Bombenattentat (8. Nov. 1939)', group: 1 },
                { text: 'Stauffenbergs Attentat vom 20. Juli 1944 & Warschauer Aufstand 1944', group: 1 },
                { text: 'Überfahrt von ~7.200 dänischen Juden nach Schweden (Okt. 1943)', group: 2 },
                { text: 'Verstecken Verfolgter durch „Gerechte unter den Völkern“ (z. B. Oskar Schindler, Miep Gies)', group: 2 },
              ],
              hints: ['Unterscheide Aufklärung/Texte, gewaltsame Aktionen gegen das Regime und unmittelbare Lebensrettung.'],
              explain: 'Widerstand hatte viele Gesichter — moralisch und menschlich waren auch stille Rettungsaktionen von unschätzbarem Wert.',
            },
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe diese fünf Wegmarken des Widerstands in die richtige zeitliche Reihenfolge.',
              items: [
                'Georg Elsers Alleinattentat im Münchner Bürgerbräukeller (Nov. 1939)',
                'Flugblattaktionen und Hinrichtung der Weißen Rose (Feb. 1943)',
                'Warschauer Ghettoaufstand gegen die Deportation (April/Mai 1943)',
                'Rettung von über 7.200 dänischen Juden nach Schweden (Okt. 1943)',
                'Attentat vom 20. Juli 1944 (Stauffenberg) und Warschauer Aufstand (Aug. 1944)',
              ],
              hints: ['1939 Elser → Feb. 1943 Weiße Rose → April 1943 Ghetto → Okt. 1943 Dänemark → Juli/Aug. 1944.'],
              explain: 'Vom frühesten Alleinattentat 1939 bis zu den großen Aufständen 1944 gab es über alle Kriegsjahre hinweg mutigen Widerstand.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zum europäischen Widerstand.',
              text: 'Die Münchner Studentengruppe {{1}} verteilte 1942/43 Flugblätter gegen das NS-Regime. Am {{2}} versuchte Claus Schenk Graf von Stauffenberg Hitler in der „Wolfsschanze“ zu töten. Die französische Widerstandsbewegung gegen Besatzung und Vichy heißt {{3}}.',
              gaps: [['Weiße Rose'], ['20. Juli 1944', '20.7.1944'], ['Résistance', 'Resistance']],
              distractors: ['Hitlerjugend', 'Vichy'],
              hints: ['Gruppe um Sophie und Hans Scholl; Datum im Sommer 1944; französisches Wort für Widerstand.'],
              explain: 'Weiße Rose, 20. Juli 1944 und Résistance gehören zu den bekanntesten Symbolen des Widerstands in Europa.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Widerstand und Zivilcourage im Zweiten Weltkrieg sind historisch zutreffend?',
              options: [
                'Georg Elser handelte bereits im November 1939 als Einzeltäter, um weiteres Blutvergießen zu verhindern',
                'In Dänemark gelang im Oktober 1943 dank breiter gesellschaftlicher Solidarität die Rettung von rund 95 % der jüdischen Bevölkerung nach Schweden',
                'Der Warschauer Ghettoaufstand (1943) und der Warschauer Aufstand (1944) waren zwei verschiedene historische Ereignisse',
                'Die Mitglieder der Weißen Rose blieben von der NS-Justiz unbehelligt und überlebten alle in München',
              ],
              correct: [0, 1, 2],
              hints: ['Welches Schicksal erlitten Sophie und Hans Scholl sowie Christoph Probst im Februar 1943?'],
              explain: 'Die führenden Mitglieder der Weißen Rose wurden nach einem Schauprozess vor dem Volksgerichtshof (Roland Freisler) hingerichtet.',
            },
            {
              type: 'connect',
              prompt: 'Verbinde jede Person oder Bewegung mit ihrem zentralen historischen Beitrag.',
              nodes: [
                { id: 'elser', label: 'Georg Elser', role: 'Einzeltäter' },
                { id: 'scholl', label: 'Weiße Rose (München)', role: 'Studenten' },
                { id: 'dk', label: 'Dänische Zivilgesellschaft', role: 'Rettung' },
                { id: 'stauf', label: '20. Juli 1944 (Stauffenberg)', role: 'Militär' },
                { id: 'a1', label: 'Bürgerbräukeller-Attentat (Nov. 1939)', role: 'Aktion' },
                { id: 'a2', label: '6 Flugblätter gegen Diktatur & Judenmord', role: 'Aktion' },
                { id: 'a3', label: 'Rettung von ~7.200 Juden nach Schweden', role: 'Aktion' },
                { id: 'a4', label: 'Sprengstoffattentat & „Operation Walküre“', role: 'Aktion' },
              ],
              edgeKinds: [{ id: 'did', label: 'steht für', tone: 'primary' }],
              expected: [
                { from: 'elser', to: 'a1', kind: 'did' },
                { from: 'scholl', to: 'a2', kind: 'did' },
                { from: 'dk', to: 'a3', kind: 'did' },
                { from: 'stauf', to: 'a4', kind: 'did' },
              ],
              hints: ['Elser → 1939; Weiße Rose → Flugblätter; Dänemark → Schweden; Stauffenberg → Walküre.'],
              explain: 'Diese vier Beispiele zeigen die Vielfalt von Gewissensentscheidungen unter Lebensgefahr.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sww2-st3-test', now, {
      kind: 'general',
      topic: 'Stufentest 3: Globaler Krieg, Shoah & Widerstand',
      intro: 'Prüfe dein Wissen über den Pazifikkrieg, die Stufen und Fakten der Shoah sowie den Widerstand in Deutschland und Europa.',
      labs: [],
      tasks: [
        {
          type: 'order',
          prompt: 'Ordne diese fünf Schlüsselereignisse zwischen 1935 und 1944 chronologisch.',
          items: [
            'Nürnberger Gesetze entziehen jüdischen Deutschen die Staatsbürgerrechte (Sept. 1935)',
            'Novemberpogrome im Deutschen Reich (9./10. Nov. 1938)',
            'Japanischer Angriff auf Pearl Harbor & Eintritt der USA (7. Dez. 1941)',
            'Wannseekonferenz (Jan. 1942) & Schlacht um Midway (Juni 1942)',
            'Attentat vom 20. Juli 1944 & Warschauer Aufstand (Aug. 1944)',
          ],
          hints: ['1935 → 1938 → Dez. 1941 → 1942 → Sommer 1944.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes historische Stichwort dem richtigen Themenkomplex aus Stufe 3 zu.',
          groups: ['Pazifikkrieg & globaler Krieg', 'Shoah & NS-Verfolgung', 'Widerstand & Zivilcourage'],
          items: [
            { text: 'Pearl Harbor, Midway & Island Hopping', group: 0 },
            { text: '„Germany First“ & Kolonialtruppen aus Indien/Afrika', group: 0 },
            { text: 'Nürnberger Gesetze, Novemberpogrome & „Aktion T4“', group: 1 },
            { text: 'Wannseekonferenz, Einsatzgruppen & Auschwitz-Birkenau', group: 1 },
            { text: 'Georg Elser, Weiße Rose & 20. Juli 1944', group: 2 },
            { text: 'Résistance, Warschauer Ghettoaufstand & Rettung in Dänemark', group: 2 },
          ],
          hints: ['Globale Fronten vs. Völkermord vs. mutige Gegenwehr und Rettung.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei Schlüsselbegriffe aus Stufe 3.',
          text: 'Die Seeschlacht um {{1}} im Juni 1942 leitete die Wende im Pazifik ein. Auf der {{2}} im Januar 1942 koordinierten SS und Ministerien die bürokratische Durchführung der Shoah. Im Oktober 1943 retteten dänische Bürger über 7.200 jüdische Menschen über den Öresund nach {{3}}.',
          gaps: [['Midway'], ['Wannseekonferenz'], ['Schweden']],
          distractors: ['Dünkirchen', 'Spanien'],
          hints: ['Pazifik-Atoll; Berliner Konferenzort; neutrales skandinavisches Nachbarland Dänemarks.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über Stufe 3 sind historisch präzise und korrekt?',
          options: [
            'Etwa 6 Millionen europäische Juden sowie Hunderttausende Sinti und Roma und über 200.000 Menschen mit Behinderungen wurden vom NS-Regime ermordet',
            'Die Wehrmacht, zivile Behörden und die Reichsbahn waren tief in Verfolgung, Deportation und Vernichtung eingebunden',
            'Bei Pearl Harbor entkamen die US-Flugzeugträger der Zerstörung, weil sie sich auf See befanden',
            'Der Warschauer Ghettoaufstand (1943) und der Warschauer Aufstand (1944) waren dasselbe Ereignis im selben Monat',
          ],
          correct: [0, 1, 2],
          hints: ['Trenne die beiden Warschauer Aufstände von April 1943 und August 1944!'],
        },
        {
          type: 'spotError',
          prompt: 'Entlarve den historischen Fehler in diesem kurzen Überblick.',
          steps: [
            'Mit Pearl Harbor (7. Dez. 1941) und Hitlers Kriegserklärung (11. Dez. 1941) wurden die USA vollwertige Kriegspartei in Asien und Europa.',
            'Im Vernichtungslager Auschwitz-Birkenau wurden über 1,1 Millionen Menschen ermordet; seine Befreiung am 27. Januar 1945 ist heute Internationaler Gedenktag.',
            'Die Nürnberger Gesetze von 1935 dienten der strafrechtlichen Verurteilung der nationalsozialistischen Hauptkriegsverbrecher nach dem Krieg.',
          ],
          errorIndex: 2,
          fixes: [
            'Verwechslung! Die **Nürnberger Gesetze (1935)** waren antisemitische NS-Rassegesetze zur Entrechtung — die strafrechtliche Verfolgung der NS-Täter nach dem Krieg waren die **Nürnberger Prozesse (1945/46)**.',
            'Auschwitz wurde im Juli 1940 befreit.',
            'Die USA blieben bis 1945 im Pazifik neutral.',
          ],
          correctFix: 0,
          hints: ['Achte genau auf den Unterschied zwischen „Nürnberger Gesetzen“ (1935) und „Nürnberger Prozessen“ (1945/46).'],
        },
      ],
    }),
    project: {
      title: 'Gedenk- & Aufklärungs-Dossier: Geschichte präzise darstellen und Mythen widerlegen',
      brief: 'Verfasse ein respektvolles, sachlich präzises Bildungs-Dossier (ca. 14–18 Sätze) für eine schulische Gedenkausstellung, das **die Stufen der Shoah**, **die Widerlegung von Nachkriegsmythen** und **zwei konkrete Beispiele von Widerstand/Zivilcourage** verbindet.',
      steps: [
        'Stufen der Ausgrenzung und Vernichtung: Zeichne den Weg von 1933/35 (Nürnberger Gesetze) über 1938 (Novemberpogrome) und 1939–1941 (Ghettos, Aktion T4, Einsatzgruppen) bis zur Wannseekonferenz (1942) und den Vernichtungslagern nach; nenne auch weitere Opfergruppen.',
        'Mythenkritik: Widerlege sachlich die Legenden der „sauberen Wehrmacht“ und des „völligen Nichtwissens“ anhand konkreter historischer Tatsachen.',
        'Widerstand & Zivilcourage: Stelle zwei unterschiedliche Beispiele gegenüber (z. B. Weiße Rose oder Georg Elser + Rettung der dänischen Juden 1943) und zeige, was sie über individuelle und gesellschaftliche Verantwortung lehren.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Historisch präzise, respektvolle Darstellung der Stufen der Shoah und weiterer Opfergruppen', points: 4 },
        { criterion: 'Klare, belegbare Widerlegung der Mythen („saubere Wehrmacht“, „Nichtwissen“)', points: 3 },
        { criterion: 'Stimmige Darstellung zweier konkreter Widerstands-/Zivilcourage-Beispiele samt Gegenwartsbezug', points: 3 },
      ],
      solution:
        'Die Shoah — der Völkermord an rund sechs Millionen europäischen Juden — war kein plötzlicher Ausbruch, sondern das Ergebnis einer systematischen, schrittweisen Radikalisierung. Ab 1933 schränkte das NS-Regime durch Boykotte, Berufsverbote und die Nürnberger Gesetze (1935) die Rechte jüdischer Bürger schrittweise ein, bevor die Novemberpogrome 1938 den Übergang zur offenen, reichsweiten Gewalt markierten. Mit dem Zweiten Weltkrieg folgten Ghettos im besetzten Polen, die Krankenmorde der „Aktion T4“ an über 70.000 (später über 200.000) Menschen mit Behinderungen sowie ab Juni 1941 Massenerschießungen durch Einsatzgruppen. Auf der Wannseekonferenz am 20. Januar 1942 koordinierten SS und Ministerien die arbeitsteilige Deportation in Vernichtungslager wie Auschwitz-Birkenau, Treblinka, Belzec und Sobibor; neben jüdischen Menschen wurden auch bis zu 500.000 Sinti und Roma, rund 3,3 Millionen sowjetische Kriegsgefangene sowie politische Gefangene, Homosexuelle und Zeugen Jehovas Opfer des NS-Terrors. Entgegen zäher Nachkriegsmythen gab es keine „saubere Wehrmacht“ — sie erließ verbrecherische Befehle und unterstützte den Vernichtungskrieg aktiv — und auch die Behauptung, niemand habe etwas gewusst, hält den Quellen nicht stand, da Entrechtung, „Arisierung“ und Deportationen mitten in der Gesellschaft und mit Hilfe normaler Behörden wie der Reichsbahn stattfanden. Dass Handlungsspielräume dennoch existierten, zeigen Menschen wie die Münchner Studentengruppe Weiße Rose, die 1942/43 in Flugblättern offen den Judenmord anprangerte und dafür mit dem Leben bezahlte, sowie die dänische Gesellschaft, die im Oktober 1943 über 7.200 jüdische Mitbürger vor der Deportation nach Schweden rettete. Beide Beispiele erinnern daran, dass Demokratie und Menschenwürde frühzeitige Zivilcourage brauchen.',
    },
  };

  const s4: Stage = {
    id: 'sww2-st4',
    name: 'Stufe 4: Wendepunkte, Befreiung & die neue Weltordnung (1943–1949)',
    goal: 'Die militärische Kriegswende 1942/43, den D-Day und die Befreiung 1944/45 sowie die historische Neuordnung nach 1945 (Nürnberger Prozesse, UNO, Menschenrechte, Grundgesetz) fundiert einordnen.',
    sheet: `# Der Zweite Weltkrieg – Stufe 4 Spickzettel (1943–1949)

- **Die Kriegswende 1942/43:**
  - **El Alamein (Okt./Nov. 1942):** Britischer Sieg (Montgomery) in Ägypten → Rückzug der Achsenmächte, **Operation Torch** (US/GB-Landung in Nordwestafrika) → Kapitulation in Tunesien (Mai 1943), Landung in Italien (Sommer 1943, Sturz Mussolinis)
  - **Stalingrad (Nov. 1942 – 2. Feb. 1943):** Sowjetische Zangenoperation (*Uranus*) kesselt 6. Armee (Paulus) ein; Hitler verbietet Ausbruch → ~91.000 Gefangene (nur ~6.000 kehren zurück), tiefster psychologischer & militärischer Wendepunkt
  - **„Totaler Krieg“:** **18. Feb. 1943** Goebbels’ Sportpalastrede in Berlin (Fanatisierung & restlose Mobilisierung der Heimatfront, Zwangsarbeit)
  - **Kursk (Juli 1943):** Letzte deutsche Großoffensive im Osten (*Zitadelle*) scheitert → endgültige Initiative bei der Roten Armee · **Konferenz von Casablanca** (Jan. 1943): Forderung nach **bedingungsloser Kapitulation**
- **Befreiung & Kriegsende 1944/45:**
  - **6. Juni 1944 (D-Day / Operation Overlord):** Alliierte Landung in der **Normandie** (Eisenhower) eröffnet zweite Front in Westeuropa · parallel **22. Juni 1944 Operation Bagration** (Rote Armee zerschlägt Heeresgruppe Mitte)
  - **27. Jan. 1945:** Befreiung von Auschwitz · **25. April 1945:** Treffen von US- und Sowjettruppen an der Elbe (Torgau) · **30. April 1945:** Suizid Hitlers · **8. Mai 1945:** Bedingungslose Kapitulation der Wehrmacht (Kriegsende in Europa)
  - **6. & 9. August 1945:** US-Atombomben auf **Hiroshima** und **Nagasaki** (+ sowj. Kriegseintritt gegen Japan) → **2. September 1945** formelle Kapitulation Japans (insgesamt ~60–70 Mio. Tote weltweit)
- **Nachkriegsordnung & Lehren für Demokratie:**
  - **„Stunde Null“?** Mythos des völligen Neuanfangs (personelle & geistige Kontinuitäten!) neben realer Zäsur durch Trümmer, Flucht/Vertreibung & vier Besatzungszonen (**Potsdamer Konferenz** Juli/Aug. 1945: 4 Ds)
  - **Nürnberger Prozesse (1945/46):** Erstmals persönliche völkerrechtliche Verantwortung für Angriffskrieg, Kriegsverbrechen & **Verbrechen gegen die Menschlichkeit** („Befehlsnotstand“ gilt nicht!)
  - **UNO (1945) & Allgemeine Erklärung der Menschenrechte (10. Dez. 1948):** Gewaltverbot & universelle Menschenrechte
  - **Grundgesetz (23. Mai 1949):** **Art. 1 GG** („Die Würde des Menschen ist unantastbar“), **wehrhafte Demokratie**, Ewigkeitsklausel (Art. 79 Abs. 3 GG), Verfassungsgericht, Föderalismus — direkte Antwort auf das Scheitern Weimars & die NS-Diktatur`,
    lessons: [
      {
        id: 'sww2-l10',
        title: 'Die Wende 1942/43: Stalingrad, Kursk, El Alamein & Totaler Krieg',
        goal: 'Verstehen, wie die Niederlagen bei El Alamein, Stalingrad und Kursk die strategische Initiative 1942/43 endgültig auf die Alliierten übertrugen und warum das NS-Regime den Krieg dennoch fanatisch eskalierte.',
        set: makeSet('sww2-l10-set', now, {
          kind: 'general',
          topic: 'Kriegswende 1942/43: El Alamein, Stalingrad, Kursk & Totaler Krieg',
          intro: 'Zwischen Herbst 1942 und Sommer 1943 verlor NS-Deutschland an allen Fronten die strategische Initiative: In Ägypten, an der Wolga und bei Kursk brach die Offensive der Achsenmächte — dennoch verlängerte das Regime den Krieg um zwei weitere verheerende Jahre.',
          style: 'classic',
          format: 'detective',
          glossary: [
            { term: 'Operation Uranus', def: 'Sowjetische Zangenoffensive ab 19. November 1942, die die deutsche 6. Armee im Raum Stalingrad vollständig einschloss.' },
            { term: 'Sportpalastrede', def: 'Propagandarede von Joseph Goebbels am 18. Februar 1943 im Berliner Sportpalast („Wollt ihr den totalen Krieg?“) kurz nach Stalingrad.' },
            { term: 'Bedingungslose Kapitulation', def: 'Auf der Konferenz von Casablanca (Januar 1943) vereinbarte Forderung der Alliierten, keinen Kompromissfrieden mit dem NS-Regime zu schließen.' },
          ],
          bites: [
            {
              title: 'El Alamein & Nordafrika (Herbst 1942 – Mai 1943): Das Aus im Süden',
              text: 'Im Herbst **1942** erreichte die Expansion der Achsenmächte ihre größte Ausdehnung — und kippte nahezu gleichzeitig an drei Schauplätzen (Pazifik/Midway, Nordafrika, Ostfront). In Ägypten besiegte die britische 8. Armee unter General **Bernard Montgomery** zwischen dem 23. Oktober und 4. November 1942 in der **Zweiten Schlacht von El Alamein** das schlecht versorgte deutsch-italienische Afrikakorps. Wenige Tage später (8. November 1942) landeten amerikanische und britische Truppen in **Marokko und Algerien** (**Operation Torch**). Eingeklemmt in der Zange kapitulierten die Achsentruppen im **Mai 1943 in Tunesien** (~250.000 Gefangene). Schon im **Juli 1943** landeten die Westalliierten auf **Sizilien**; Mussolini wurde gestürzt, Italien wechselte im September 1943 die Seiten (woraufhin die Wehrmacht Nord- und Mittelitalien besetzte).',
              analogy: 'Nordafrika wirkte 1942/43 wie eine Zange: Von Osten drückte Montgomery nach El Alamein, von Westen landete Operation Torch — und der Rückweg über das Mittelmeer war abgeschnitten.',
              takeaway: 'El Alamein (Okt./Nov. 1942) und Operation Torch beendeten die Achsenherrschaft in Nordafrika und öffneten den Weg zur Landung in Italien 1943.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche unmittelbare strategische Folge hatten der britische Sieg bei El Alamein und die alliierte Landung in Nordwestafrika (Operation Torch)?',
                options: [
                  'Die Einkesselung und Kapitulation der Achsentruppen in Tunesien (Mai 1943) sowie die anschließende alliierte Landung in Italien',
                  'Der sofortige Rückzug Großbritanniens aus dem Mittelmeer',
                  'Die Eroberung des Suezkanals durch die Wehrmacht',
                ],
                correct: 0,
                why: 'Mit dem Verlust Nordafrikas verloren die Achsenmächte ihre Südflanke; im Juli 1943 landeten die Alliierten bereits auf Sizilien.',
              },
            },
            {
              title: 'Stalingrad (Nov. 1942 – Feb. 1943): Militärischer & psychologischer Wendepunkt',
              text: 'Im Sommer 1942 startete die Wehrmacht im Süden der Sowjetunion eine Großoffensive Richtung **Kaukasus-Ölfelder** und zur Industriestadt **Stalingrad** an der Wolga. Im brutalen Häuserkampf verbluteten beide Seiten, während die langgezogenen deutschen Flanken nur schwach (oft von schlecht ausgerüsteten verbündeten Truppen) gesichert waren. Am **19. November 1942** schlug die Rote Armee mit der Zangenoperation **Uranus** zu und kesselte die deutsche **6. Armee** unter General **Friedrich Paulus** (~250.000–300.000 Soldaten) ein. Hitler verbot stur jeden Ausbruch, und Görings Versprechen einer ausreichenden Luftbrücke scheiterte kläglich. Bei minus 30 °C, Hunger und Munitionsmangel kapitulierten die Reste bis zum **2. Februar 1943**: Über 100.000 deutsche Soldaten waren im Kessel gefallen oder erfroren, rund **91.000** gingen in sowjetische Gefangenschaft — nur etwa **6.000** überlebten und kehrten Jahre später heim. Die sowjetischen Verluste bei der Verteidigung Stalingrads waren noch weit höher (über eine Million Tote, Verwundete und Vermisste).',
              pitfall: 'Stalingrad beendete den Krieg nicht sofort, zerstörte aber den propagandistischen Nimbus der „Unbesiegbarkeit“ der Wehrmacht in Deutschland und weltweit endgültig.',
              takeaway: 'Die Einkesselung und Kapitulation der 6. Armee in Stalingrad (2. Feb. 1943) markierte den tiefsten psychologischen und militärischen Wendepunkt des Krieges in Europa.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Hitler erlaubte der 6. Armee im November 1942 einen geordneten Ausbruch aus dem Kessel von Stalingrad, um die Truppen zu retten.',
                answer: false,
                why: 'Hitler verbot jeden Ausbruch kategorisch („Festung Stalingrad“) und opferte Hunderttausende Soldaten seiner Prestige- und Durchhalteideologie.',
              },
            },
            {
              title: '„Totaler Krieg“, Casablanca & die Schlacht im Kursker Bogen (1943)',
              text: 'Statt angesichts der aussichtslosen Lage einzulenken, reagierte das NS-Regime mit äußerster Radikalisierung: Auf der **Konferenz von Casablanca** (Januar 1943) hatten Roosevelt und Churchill klargemacht, dass nur die **bedingungslose Kapitulation** der Achsenmächte akzeptiert werde. Am **18. Februar 1943** inszenierte Propagandaminister **Joseph Goebbels** im Berliner Sportpalast seine berüchtigte **Sportpalastrede** („Wollt ihr den totalen Krieg?“) vor handverlesenem NS-Publikum — sie sollte die Heimatfront restlos für die Rüstung mobilisieren (begleitet von Millionen verschleppter **Zwangsarbeiter** aus ganz Europa und wachsendem Terror gegen Kriegsmüde). Im **Juli 1943** versuchte die Wehrmacht mit **Unternehmen Zitadelle** bei **Kursk** ein letztes Mal, im Osten die Initiative zurückzugewinnen. Die bestens vorbereitete Rote Armee (wiederum gestützt auf Aufklärung) wehrte die riesige Panzerschlacht ab und ging in dauerhafte Gegenoffensiven über. Gleichzeitig verschärften die Westalliierten den **Luftkrieg** über deutschen Städten (z. B. Hamburg, Juli 1943). Ab Sommer 1943 befand sich NS-Deutschland an jeder Front auf dem unaufhaltsamen Rückzug.',
              analogy: 'Nach Kursk war die Partie militärisch längst verloren — die Verlängerung um fast zwei Jahre kostete jedoch mehr Menschenleben als die gesamte erste Kriegshälfte zusammen.',
              takeaway: 'Goebbels’ „Totaler Krieg“ konnte die Wende nicht aufhalten: Nach dem Scheitern bei Kursk (Juli 1943) lag die strategische Initiative dauerhaft bei den Alliierten.',
              check: {
                type: 'choice',
                q: 'Was bedeutete das Scheitern des deutschen „Unternehmens Zitadelle“ bei **Kursk** im Juli 1943 für die Ostfront?',
                options: [
                  'Die Wehrmacht verlor endgültig die Fähigkeit zu strategischen Großoffensiven im Osten; die Rote Armee übernahm dauerhaft die Initiative',
                  'Die Sowjetunion musste einen Sonderfrieden mit Berlin unterzeichnen',
                  'Die USA traten aus der Anti-Hitler-Koalition aus',
                ],
                correct: 0,
                why: 'Nach der Schlacht im Kursker Bogen konnte die Wehrmacht an der Ostfront keine strategische Offensive mehr erzwingen — der Weg der Roten Armee nach Westen war unaufhaltsam.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die globale Kriegswende 1942/43 an vier Schauplätzen zugleich.',
              diagram: {
                type: 'table',
                title: 'Die vier Säulen der Kriegswende 1942/43',
                headers: ['Schauplatz', 'Schlüsselereignis', 'Datum', 'Strategische Folge'],
                rows: [
                  ['Pazifik', 'Schlacht um Midway', 'Juni 1942', 'Japan verliert 4 Träger; USA in der Offensive'],
                  ['Nordafrika', 'El Alamein & Op. Torch', 'Okt./Nov. 1942', 'Ende in Tunesien (Mai 1943) → Landung Italien'],
                  ['Ostfront', 'Stalingrad & Kursk', 'Nov. 42 – Juli 43', '6. Armee vernichtet; Rote Armee übernimmt Initiative'],
                  ['Atlantik', 'Konvois, Radar & Ultra', 'Frühjahr 1943', 'U-Boot-Krieg gebrochen; Nachschub gesichert'],
                ],
              },
            },
            {
              caption: 'Chronologischer Bogen der Kriegswende von Herbst 1942 bis Sommer 1943.',
              diagram: {
                type: 'flow',
                title: 'Abfolge der Kriegswende 1942/43',
                steps: [
                  'Okt./Nov. 1942: El Alamein & Operation Torch',
                  'Nov. 1942 – Feb. 1943: Kessel & Kapitulation in Stalingrad',
                  '18. Feb. 1943: Goebbels’ Sportpalastrede („Totaler Krieg“)',
                  'Mai 1943: Wende im Atlantik & Ende in Tunesien',
                  'Juli 1943: Scheitern bei Kursk & Landung auf Sizilien',
                ],
                highlight: 'Nov. 1942 – Feb. 1943: Kessel & Kapitulation in Stalingrad',
              },
            },
          ],
          example: {
            problem: 'Warum war die Zeit von **1943 bis 1945** noch tödlicher als die Jahre 1939–1942, obwohl der Krieg militärisch für NS-Deutschland bereits ab 1943 nicht mehr zu gewinnen war?',
            steps: [
              'Die NS-Führung lehnte jede Kapitulation fanatisch ab, steigerte den inneren Terror gegen „Wehrkraftzersetzung“ und mobilisierte bis zuletzt Jugendliche und Alte („Volkssturm“).',
              'Die industrielle Vernichtung in der Shoah erreichte 1942–1944 (bis zur Deportation der ungarischen Juden 1944 und den Todesmärschen 1945) furchtbare Höhepunkte.',
              'Gleichzeitig eskalierten die Großschlachten an der Ost- und Westfront sowie der alliierte Luftkrieg gegen deutsche Städte.',
            ],
            answer: 'Das fanatische Durchhalten einer verbrecherischen Diktatur nach der militärischen Wende forderte Millionen zusätzliche Opfer unter Soldaten, Zivilisten und Verfolgten.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Der Weg zur Wende im Zweiten Weltkrieg (1939–1945)',
              mode: 'quiz',
              events: [
                { year: 1939, title: 'Überfall auf Polen', summary: 'Ausbruch des Zweiten Weltkriegs in Europa (1. September).' },
                { year: 1940, title: 'Westfeldzug & Luftschlacht um England', summary: 'Fall Frankreichs; Großbritannien hält dank RAF und Radar stand.' },
                { year: 1941, title: 'Barbarossa & Pearl Harbor', summary: 'Vernichtungskrieg gegen die UdSSR (Juni) und Eintritt der USA (Dez.).' },
                { year: 1942, title: 'Midway, El Alamein & Beginn Kessel Stalingrad', summary: 'Beginn der globalen Kriegswende an drei Fronten.' },
                { year: 1943, title: 'Kapitulation Stalingrad, Totaler Krieg & Kursk', summary: 'Endgültige strategische Wende; Landung in Italien.' },
                { year: 1944, title: 'D-Day (Normandie) & Operation Bagration', summary: 'Zangenbewegung in West- und Osteuropa auf das Deutsche Reich.' },
              ],
              ask: 'Trainiere im Chronologie-Modus die zeitliche Abfolge der Kriegsjahre bis zur Wende 1942/43 und den Offensiven von 1944.',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Bringe diese fünf Schlüsselereignisse der Kriegswende 1942/43 in die exakte zeitliche Reihenfolge.',
              items: [
                'Britischer Sieg bei El Alamein und alliierte Landung Operation Torch (Okt./Nov. 1942)',
                'Sowjetische Zangenoperation „Uranus“ schließt die 6. Armee in Stalingrad ein (19. Nov. 1942)',
                'Kapitulation der deutschen 6. Armee in Stalingrad (2. Feb. 1943)',
                'Joseph Goebbels hält die Sportpalastrede zum „Totalen Krieg“ (18. Feb. 1943)',
                'Scheitern der deutschen Offensive bei Kursk und alliierte Landung auf Sizilien (Juli 1943)',
              ],
              hints: ['El Alamein → Einschließung Stalingrad → Kapitulation Stalingrad → Sportpalastrede → Kursk & Sizilien.'],
              explain: 'In nur neun Monaten zwischen Oktober 1942 und Juli 1943 kippte der Krieg in Nordafrika, im Osten und auf dem Atlantik unumkehrbar.',
            },
            makeLabelTask(
              'Beschrifte die verdeckten Stationen der Kriegswende 1942/43 im Ablaufdiagramm.',
              {
                type: 'flow',
                title: 'Kriegswende 1942/43',
                steps: [
                  'El Alamein (Okt./Nov. 1942)',
                  'Stalingrad (Feb. 1943)',
                  'Sportpalastrede („Totaler Krieg“)',
                  'Wende Atlantik & Tunesien (Mai 1943)',
                  'Kursk & Sizilien (Juli 1943)',
                ],
              },
              [0, 1, 2, 4],
              ['Verbinde die Monate Okt./Nov. 1942, Feb. 1943 und Juli 1943 mit dem jeweiligen Ereignis.'],
              'El Alamein, Stalingrad, Sportpalastrede und Kursk bilden die vier markanten Wegmarken der Kriegswende 1942/43.',
            ),
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes Ereignis bzw. Konzept der richtigen Front oder politischen Ebene von 1942/43 zu.',
              groups: ['Mittelmeer & Nordafrika', 'Ostfront (UdSSR)', 'Politik & Heimatfront'],
              items: [
                { text: 'Zweite Schlacht von El Alamein (Montgomery vs. Rommel)', group: 0 },
                { text: 'Operation Torch & Landung auf Sizilien (Juli 1943)', group: 0 },
                { text: 'Operation Uranus & Kessel von Stalingrad (6. Armee)', group: 1 },
                { text: 'Panzerschlacht im Kursker Bogen (Unternehmen Zitadelle)', group: 1 },
                { text: 'Konferenz von Casablanca („bedingungslose Kapitulation“)', group: 2 },
                { text: 'Goebbels’ Sportpalastrede & Einsatz von Millionen Zwangsarbeitern', group: 2 },
              ],
              hints: ['Südfront vs. Ostfront vs. politische Entscheidungen & Propaganda.'],
              explain: 'Militärische Niederlagen an Süd- und Ostfront sowie die Forderung nach bedingungsloser Kapitulation ließen dem NS-Regime keinen Ausweg — es reagierte mit Fanatisierung.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Schlüsselbegriffe zur Kriegswende 1942/43.',
              text: 'Im Februar 1943 kapitulierte die eingekesselte deutsche 6. Armee in {{1}}. Kurz darauf propagierte Joseph Goebbels in der Berliner {{2}} den „Totalen Krieg“. Nach der gescheiterten Offensive bei {{3}} im Juli 1943 ging die Initiative im Osten endgültig an die Rote Armee über.',
              gaps: [['Stalingrad'], ['Sportpalastrede'], ['Kursk']],
              distractors: ['Dünkirchen', 'Wannseekonferenz'],
              hints: ['Stadt an der Wolga; berühmte Propagandarede vom 18. Feb. 1943; große Panzerschlacht im Juli 1943.'],
              explain: 'Stalingrad, Sportpalastrede und Kursk markieren das Jahr 1943 als unumkehrbare Wende des Krieges in Europa.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zur Kriegswende 1942/43 sind historisch korrekt?',
              options: [
                'Auf der Konferenz von Casablanca (Jan. 1943) forderten die Westalliierten die bedingungslose Kapitulation der Achsenmächte',
                'Von den rund 91.000 in Stalingrad gefangen genommenen deutschen Soldaten überlebten nur etwa 6.000 die Gefangenschaft',
                'Im Juli 1943 landeten die Westalliierten auf Sizilien, was zum Sturz Mussolinis führte',
                'Nach der Sportpalastrede 1943 schlossen Deutschland und die USA sofort einen Waffenstillstand',
              ],
              correct: [0, 1, 2],
              hints: ['Was war das Ziel von Goebbels’ Sportpalastrede?'],
              explain: 'Die Sportpalastrede diente der fanatischen Mobilisierung zum Durchhalten — nicht dem Frieden.',
            },
          ],
        }),
      },
      {
        id: 'sww2-l11',
        title: 'D-Day (Normandie 1944), Befreiung, 8. Mai 1945 & Hiroshima/Nagasaki',
        goal: 'Die Zangenbewegung der Alliierten in West und Ost 1944/45, die Befreiung der Lager, die bedingungslose Kapitulation am 8. Mai 1945 und das nukleare Kriegsende im Pazifik präzise nachvollziehen.',
        set: makeSet('sww2-l11-set', now, {
          kind: 'general',
          topic: 'D-Day 1944, Befreiung Europas, 8. Mai 1945 & Hiroshima/Nagasaki',
          intro: 'Im Sommer 1944 schloss sich die Zange um NS-Deutschland aus Westen und Osten zugleich. Elf Monate später endete die NS-Herrschaft in Trümmern — und im August 1945 begann mit den Atombomben über Hiroshima und Nagasaki das Atomzeitalter.',
          style: 'discovery',
          format: 'story',
          glossary: [
            { term: 'D-Day / Operation Overlord', def: 'Alliierte Großlandung an fünf Stränden der Normandie (Nordfrankreich) am 6. Juni 1944 unter Oberbefehl von General Dwight D. Eisenhower.' },
            { term: 'Operation Bagration', def: 'Sowjetische Großoffensive ab 22. Juni 1944 in Belarus, die die deutsche Heeresgruppe Mitte zerschlug und die Rote Armee bis an die Weichsel führte.' },
            { term: 'Todesmärsche', def: 'Mörderische Zwangsmärsche ab Anfang 1945, bei denen die SS Hunderttausende KZ-Häftlinge vor den anrückenden Alliierten evakuierte — Zehntausende wurden dabei erschossen oder brachen zusammen.' },
          ],
          hook: {
            title: 'Erst einschätzen: Wie viele Menschen kostete der Zweite Weltkrieg weltweit?',
            text: 'Der Zweite Weltkrieg war der verlustreichste Konflikt der Menschheitsgeschichte — vor allem durch Vernichtungskrieg, Shoah, Hunger, Bombenkrieg und den Krieg in Asien. Wie hoch schätzt die moderne Geschichtswissenschaft die Gesamtzahl der Todesopfer weltweit (Soldaten und Zivilisten zusammen)?',
            analogy: 'Allein die Sowjetunion verlor rund 27 Millionen Menschen, China 15–20 Millionen, Polen knapp 6 Millionen (darunter ~3 Mio. polnische Juden), Deutschland rund 6–7 Millionen.',
            check: {
              type: 'estimate',
              q: 'Geschätzte Gesamtzahl der Todesopfer des Zweiten Weltkriegs weltweit (in Millionen):',
              min: 10,
              max: 120,
              step: 5,
              unit: 'Mio.',
              answer: 65,
              tolerance: 12,
              why: 'Historiker schätzen die weltweite Gesamtopferzahl auf rund **60 bis 70 Millionen Menschen** (teils bis über 70 Mio.) — die Mehrheit davon waren **Zivilisten**.',
            },
          },
          bites: [
            {
              title: 'Juni 1944: D-Day in der Normandie & Operation Bagration im Osten',
              text: 'Am **6. Juni 1944** (**D-Day**, **Operation Overlord**) eröffneten US-amerikanische, britische, kanadische und weitere alliierte Streitkräfte unter General **Dwight D. Eisenhower** die lange vorbereitete zweite Front in Westeuropa: Über 150.000 Soldaten landeten am ersten Tag per Luftlande- und Amphibienoperation an fünf Stränden der **Normandie** (Utah, Omaha, Gold, Juno, Sword) — abgesichert durch totale Luft- und Seeüberlegenheit sowie ein ausgeklügeltes Täuschungsmanöver (*Operation Fortitude*), das die deutsche Führung einen Hauptangriff bei Calais erwarten ließ. Nur 16 Tage später, am **22. Juni 1944**, startete die Rote Armee im Osten die **Operation Bagration**: Sie zerschlug die deutsche Heeresgruppe Mitte in Belarus binnen Wochen vollständig (größere Verluste als in Stalingrad!) und stieß bis an die Weichsel vor. Im August 1944 wurde **Paris** befreit — NS-Deutschland war militärisch unrettbar in der Zange.',
              analogy: 'D-Day im Westen und Operation Bagration im Osten wirkten wie zwei riesige Schraubstockbacken, die NS-Deutschland ab Juni 1944 unaufhaltsam zusammenpressten.',
              takeaway: 'Die doppelte Offensive im Juni 1944 (D-Day in der Normandie + Operation Bagration im Osten) leitete das endgültige Ende des NS-Reiches ein.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche beiden alliierten Großoffensiven im **Juni 1944** brachten NS-Deutschland endgültig in eine unauflösbare Zweifronten-Zange?',
                options: [
                  'Der D-Day (Operation Overlord) in der Normandie und die sowjetische Operation Bagration in Belarus',
                  'Die Schlacht um Midway und der Sichelschnittplan',
                  'Die Besetzung Dänemarks und das Münchner Abkommen',
                ],
                correct: 0,
                why: 'Am **6. Juni 1944** landeten die Westalliierten in der Normandie, am **22. Juni 1944** zerschlug die Rote Armee mit **Operation Bagration** die Heeresgruppe Mitte.',
              },
            },
            {
              title: 'Vorstoß ins Reich, Befreiung der Lager & Kapitulation am 8. Mai 1945',
              text: 'Trotz sinnloser letzter Gegenoffensiven (wie der **Ardennenoffensive** im Dezember 1944) und fanatischen Durchhaltebefehlen (Zerstörung der eigenen Infrastruktur per „Nero-Befehl“, der teils sabotiert wurde) rückten die Alliierten Anfang 1945 von Ost und West tief nach Deutschland vor. Dabei trafen sie auf das ganze Ausmaß der NS-Verbrechen: Am **27. Januar 1945** befreite die Rote Armee **Auschwitz**, im April 1945 befreiten US- und britische Truppen Lager wie **Buchenwald**, **Bergen-Belsen** und **Dachau** — doch noch in den letzten Wochen trieb die SS Hunderttausende Häftlinge auf mörderische **Todesmärsche**. Millionen Zivilisten im Osten flohen vor der Front oder wurden danach vertrieben; schwere Bombenangriffe (wie auf Dresden im Feb. 1945) legten Städte in Schutt und Asche. Am **25. April 1945** trafen US-amerikanische und sowjetische Soldaten bei **Torgau an der Elbe** aufeinander. Während die Rote Armee **Berlin** einnahm, beging Hitler am **30. April 1945** im Führerbunker Suizid. Mit der **bedingungslosen Kapitulation der Wehrmacht** (unterzeichnet in Reims am 7. Mai und ratifiziert in Berlin-Karlshorst in der Nacht zum 9. Mai, in Kraft ab **8. Mai 1945, 23:01 Uhr MEZ**) endete der Zweite Weltkrieg in Europa.',
              pitfall: 'In Westeuropa wird der **8. Mai** als Tag der Befreiung / des Kriegsendes begangen; wegen der Zeitverschiebung (Moskauer Zeit war bereits 0:01 Uhr am 9. Mai) gedenkt man in Osteuropa traditionell am **9. Mai**.',
              takeaway: 'Am 8. Mai 1945 kapitulierte die Wehrmacht bedingungslos — für Europa bedeutete dies das Ende von Krieg, NS-Diktatur und industriellem Massenmord.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Am 8. Mai 1945 trat die bedingungslose Kapitulation der deutschen Wehrmacht in Kraft und beendete den Zweiten Weltkrieg in Europa.',
                answer: true,
                why: 'Genau: Der **8. Mai 1945** (Tag der Befreiung) markiert das Ende des Krieges in Europa und der NS-Herrschaft.',
              },
            },
            {
              title: 'August 1945: Hiroshima, Nagasaki & das Ende des Krieges im Pazifik',
              text: 'Im Pazifik dauerte der extrem verlustreiche Krieg noch über den Mai 1945 hinaus an: Die Eroberung von **Iwo Jima** und **Okinawa** (Frühjahr 1945) forderte Zehntausende US-Soldaten sowie über 100.000 japanische Soldaten und Zivilisten; schwere US-Luftangriffe zerstörten japanische Großstädte (u. a. Tokio). Am **26. Juli 1945** forderten die Alliierten in der **Potsdamer Erklärung** Japans bedingungslose Kapitulation. US-Präsident **Harry S. Truman** genehmigte den Einsatz der im **Manhattan-Projekt** entwickelten Atombombe: Am **6. August 1945** zerstörte eine Uranbombe **Hiroshima**, am **9. August 1945** eine Plutoniumbombe **Nagasaki** — zusammen starben sofort und an Strahlenfolgen weit über **150.000–200.000 Menschen**, fast ausschließlich Zivilisten. Am selben Tag (8./9. August) trat auch die **Sowjetunion** gemäß der Jalta-Absprache in den Krieg gegen Japan ein und überrannte die japanische Armee in der Mandschurei. Am **15. August 1945** verkündete Kaiser Hirohito das Kriegsende; am **2. September 1945** unterzeichnete Japan an Bord der USS *Missouri* die Kapitulation. Der Zweite Weltkrieg war weltweit beendet — und die Menschheit stand erstmals vor der Gefahr nuklearer Selbstvernichtung.',
              analogy: 'Hiroshima und Nagasaki beendeten den blutigsten Krieg der Geschichte und eröffneten im selben Augenblick eine völlig neue Epoche: das Atomzeitalter.',
              takeaway: 'Die Atombomben auf Hiroshima (6. Aug.) und Nagasaki (9. Aug.) sowie der sowjetische Kriegseintritt führten zur Kapitulation Japans am 2. September 1945.',
              check: {
                type: 'choice',
                q: 'Welche Ereignisse im August 1945 führten unmittelbar zur Kapitulation Japans und damit zum weltweiten Ende des Zweiten Weltkriegs?',
                options: [
                  'Die US-Atombombenabwürfe auf Hiroshima (6. Aug.) und Nagasaki (9. Aug.) sowie der sowjetische Kriegseintritt in der Mandschurei',
                  'Die Landung in der Normandie im Juni 1944',
                  'Der Abschluss des Hitler-Stalin-Pakts',
                ],
                correct: 0,
                why: 'Die historische Forschung betont das Zusammenwirken beider Faktoren: die verheerenden **Atombomben** auf Hiroshima und Nagasaki sowie den **sowjetischen Angriff** in der Mandschurei.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die entscheidenden Stationen der letzten 15 Monate des Zweiten Weltkriegs.',
              diagram: {
                type: 'timeline',
                title: 'Juni 1944 – September 1945: Befreiung & Kriegsende',
                events: [
                  { when: '6. Juni 1944', label: 'D-Day: Landung in der Normandie' },
                  { when: '22. Juni 1944', label: 'Operation Bagration (Ostfront)' },
                  { when: '27. Jan. 1945', label: 'Befreiung von Auschwitz' },
                  { when: '25. April 1945', label: 'US- & Sowjettruppen an der Elbe' },
                  { when: '8. Mai 1945', label: 'Kapitulation Wehrmacht (Europa)' },
                  { when: '6./9. Aug. 1945', label: 'Atombomben Hiroshima & Nagasaki' },
                  { when: '2. Sept. 1945', label: 'Kapitulation Japans (Weltkriegsende)' },
                ],
              },
            },
            {
              caption: 'Kontroversen und Perspektiven zur Entscheidung über die Atombombenabwürfe im August 1945.',
              diagram: {
                type: 'compare',
                title: 'Historische Debatte um Hiroshima & Nagasaki (1945)',
                columns: [
                  {
                    title: 'Begründung der US-Führung 1945',
                    items: [
                      'Vermeidung einer verlustreichen Invasion Japans',
                      'Rasche Erzwingung bedingungsloser Kapitulation',
                      'Schockwirkung nach blutigen Kämpfen um Okinawa',
                    ],
                  },
                  {
                    title: 'Historische & ethische Kritik',
                    items: [
                      'Hunderttausende zivile Opfer & schwere Strahlenschäden',
                      'Japan war isoliert; UdSSR-Kriegseintritt wirkte stark mit',
                      'Machtdemonstration gegenüber Stalin (Beginn Kalter Krieg)',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum gilt der **8. Mai 1945** in Deutschland seit der berühmten Rede von Bundespräsident Richard von Weizsäcker (1985) ausdrücklich als **„Tag der Befreiung“**?',
            steps: [
              '1945 erlebten viele Deutsche das Kriegsende zunächst ambivalent: zwischen Erleichterung über das Ende von Bomben und Tod, Trauer über Verluste, Flucht/Vertreibung und Angst vor der Zukunft.',
              'Historisch-moralisch brachte der 8. Mai jedoch das Ende eines menschenverachtenden Terrorregimes, die Befreiung der Überlebenden der Konzentrationslager und die Voraussetzung für Frieden und Demokratie in Deutschland und Europa.',
              'Richard von Weizsäcker brachte diesen Perspektivwechsel am 8. Mai 1985 auf die prägnante Formel: „Der 8. Mai war ein Tag der Befreiung. Er hat uns alle befreit von dem menschenverachtenden System der nationalsozialistischen Gewaltherrschaft.“',
            ],
            answer: 'Die Einordnung als „Tag der Befreiung“ trennt das Schicksal der Menschen klar vom Untergang der verbrecherischen NS-Diktatur.',
          },
          labs: [
            {
              type: 'timeline',
              title: 'Befreiung & globales Kriegsende (1944–1945)',
              mode: 'view',
              events: [
                { year: 1944, title: 'D-Day (6. Juni) & Operation Bagration (22. Juni)', summary: 'Zangenbewegung in Westeuropa und Belarus bricht die deutsche Verteidigung.' },
                { year: 1945, title: 'Befreiung von Auschwitz (27. Januar)', summary: 'Die Rote Armee befreit die rund 7.000 verbliebenen Häftlinge in Auschwitz.' },
                { year: 1945, title: 'Treffen an der Elbe (25. April) & Kapitulation (8. Mai)', summary: 'Ende der NS-Herrschaft und des Zweiten Weltkriegs in Europa.' },
                { year: 1945, title: 'Hiroshima & Nagasaki (6./9. Aug.) & Kapitulation Japans (2. Sept.)', summary: 'Erster Einsatz von Kernwaffen und weltweites Ende des Zweiten Weltkriegs.' },
              ],
              ask: 'Betrachte die gedrängte Abfolge von Befreiung, Kapitulation in Europa und dem nuklearen Kriegsende im Pazifik.',
            },
            {
              type: 'map',
              region: 'europe',
              mode: 'explore',
              focus: 'FR,GB,DE,PL,RU,IT,NL,BE',
              ask: 'Verfolge die Zangenbewegung 1944/45 auf der Europakarte: von Großbritannien über Nordfrankreich (Normandie) und Benelux nach Westen sowie von Polen/Ostfront nach Berlin.',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Ordne diese sechs Meilensteine von Juni 1944 bis September 1945 exakt chronologisch.',
              items: [
                'D-Day: Alliierte Landung in der Normandie (6. Juni 1944)',
                'Operation Bagration: Sowjetische Großoffensive zerschlägt Heeresgruppe Mitte (22. Juni 1944)',
                'Befreiung des Vernichtungslagers Auschwitz (27. Jan. 1945)',
                'Treffen von US- und Sowjettruppen an der Elbe bei Torgau (25. April 1945)',
                'Bedingungslose Kapitulation der Wehrmacht in Europa (8. Mai 1945)',
                'Atombomben auf Hiroshima/Nagasaki (Aug. 1945) & Kapitulation Japans (2. Sept. 1945)',
              ],
              hints: ['Juni 1944 West → Juni 1944 Ost → Jan. 1945 → April 1945 → 8. Mai 1945 → Aug./Sept. 1945.'],
              explain: 'In nur 15 Monaten zwischen D-Day und dem 2. September 1945 brach die Herrschaft der Achsenmächte weltweit zusammen.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes Ereignis dem richtigen Kriegsschauplatz der Endphase 1944/45 zu.',
              groups: ['Westfront & Westeuropa', 'Ostfront & Lagerbefreiung', 'Pazifik & Asien'],
              items: [
                { text: 'D-Day (Operation Overlord) & Befreiung von Paris', group: 0 },
                { text: 'Ardennenoffensive (Dez. 1944) & Rheinübergang', group: 0 },
                { text: 'Operation Bagration & Schlacht um Berlin', group: 1 },
                { text: 'Befreiung von Auschwitz (27. Jan. 1945)', group: 1 },
                { text: 'Kämpfe um Iwo Jima & Okinawa (Frühjahr 1945)', group: 2 },
                { text: 'Hiroshima, Nagasaki & Kapitulation an Bord der USS Missouri', group: 2 },
              ],
              hints: ['Normandie/Paris vs. Belarus/Auschwitz/Berlin vs. Pazifikinseln/Japan.'],
              explain: 'Erst das gleichzeitige Vorrücken aller Alliierten in West, Ost und im Pazifik beendete den Weltkrieg.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die zentralen Daten und Begriffe zum Kriegsende 1944/45.',
              text: 'Am {{1}} eröffneten die Westalliierten mit der Landung in der Normandie („D-Day“) die zweite Front. Am {{2}} trat die bedingungslose Kapitulation der Wehrmacht in Europa in Kraft. Nach den Atombombenabwürfen auf Hiroshima und {{3}} kapitulierte Japan am 2. September 1945.',
              gaps: [['6. Juni 1944', '6.6.1944'], ['8. Mai 1945', '8.5.1945'], ['Nagasaki']],
              distractors: ['1. September 1939', 'Tokio'],
              hints: ['Datum des D-Day; Tag der Befreiung im Mai 1945; zweite japanische Stadt vom 9. August 1945.'],
              explain: '6. Juni 1944, 8. Mai 1945 und August/September 1945 sind zentrale Schlüsselfixpunkte der Weltgeschichte.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über die letzte Phase des Zweiten Weltkriegs (1944/45) sind historisch richtig?',
              options: [
                'Die sowjetische Operation Bagration im Juni 1944 fügte der Wehrmacht im Osten verheerende Verluste zu',
                'Trotz absehbarer Niederlage trieb die SS 1945 Hunderttausende KZ-Häftlinge auf tödliche „Todesmärsche“',
                'Der Zweite Weltkrieg kostete weltweit geschätzt 60 bis 70 Millionen Menschen das Leben, überwiegend Zivilisten',
                'Japan kapitulierte bereits vor Deutschland im Februar 1945',
              ],
              correct: [0, 1, 2],
              hints: ['Welches Land kapitulierte zuletzt — Deutschland (Mai 1945) oder Japan (September 1945)?'],
              explain: 'Japan kämpfte fast vier Monate länger als NS-Deutschland und kapitulierte formell am 2. September 1945.',
            },
            {
              type: 'spotError',
              prompt: 'Entlarve den sachlichen Fehler in dieser Darstellung des Kriegsendes 1945.',
              steps: [
                'Am 25. April 1945 trafen amerikanische und sowjetische Soldaten bei Torgau an der Elbe aufeinander.',
                'Am 30. April 1945 beging Adolf Hitler im Berliner Führerbunker Suizid; am 8. Mai 1945 trat die bedingungslose Kapitulation in Kraft.',
                'Die Atombomben über Hiroshima und Nagasaki wurden bereits 1943 eingesetzt, bevor die USA in der Normandie landeten.',
              ],
              errorIndex: 2,
              fixes: [
                'Die Atombomben wurden erst im **August 1945** (6. und 9. August) über Hiroshima und Nagasaki abgeworfen — drei Monate nach dem Kriegsende in Europa!',
                'Hitler starb 1943 in Stalingrad.',
                'US-amerikanische und sowjetische Truppen trafen sich nie in Deutschland.',
              ],
              correctFix: 0,
              hints: ['Wann fand der erste Atomwaffeneinsatz der Geschichte statt — vor oder nach dem 8. Mai 1945?'],
              explain: 'Der erste Atomtest (Trinity) fand erst im Juli 1945 statt, die Abwürfe auf Hiroshima und Nagasaki folgten am 6. und 9. August 1945.',
            },
          ],
        }),
      },
      {
        id: 'sww2-l12',
        title: 'Stunde Null, Nürnberger Prozesse, UNO, Menschenrechte & Grundgesetz',
        goal: 'Die historische Neuordnung nach 1945 verstehen — von Völkerstrafrecht und UNO über Menschenrechte und das deutsche Grundgesetz bis zu konkreten Lehren für eine wehrhafte Demokratie heute.',
        set: makeSet('sww2-l12-set', now, {
          kind: 'general',
          topic: 'Nachkriegsordnung, Nürnberger Prozesse, UNO, Menschenrechte & Grundgesetz',
          intro: 'Aus den Trümmern von 1945 erwuchs eine neue rechtliche und politische Weltordnung: Völkerstrafrecht, Vereinte Nationen, universelle Menschenrechte und das Grundgesetz sind direkte Antworten auf Zivilisationsbruch, Diktatur und Weltkrieg.',
          style: 'classic',
          format: 'deepdive',
          glossary: [
            { term: 'Stunde Null', def: 'Schlagwort der Nachkriegszeit für einen vermeintlich völligen Neuanfang 1945 — historisch kritisch hinterfragt wegen starker personeller, wirtschaftlicher und mentaler Kontinuitäten.' },
            { term: 'Nürnberger Prinzipien', def: 'Grundsätze des Völkerstrafrechts aus den Nürnberger Prozessen: persönliche Strafbarkeit auch für Staatsoberhäupter, keine Straffreiheit durch „Befehl von oben“.' },
            { term: 'Wehrhafte Demokratie', def: 'Verfassungsprinzip des Grundgesetzes: Die Demokratie schützt ihre Grundwerte aktiv gegen Feinde, die demokratische Freiheiten zu ihrer eigenen Abschaffung missbrauchen wollen.' },
            { term: 'Ewigkeitsklausel', def: 'Art. 79 Abs. 3 GG: Bestimmt, dass Menschenwürde (Art. 1), Demokratie-, Rechtsstaats- und Bundesstaatsprinzip (Art. 20) selbst mit Zweidrittelmehrheit nie abgeschafft werden dürfen.' },
          ],
          bites: [
            {
              title: '1945: „Stunde Null“ als Mythos, Potsdamer Konferenz & beginnende Teilung',
              text: 'Im Mai 1945 lag Europa in Trümmern: Millionen Menschen waren tot, entwurzelt, ausgebombt oder auf der Flucht (u. a. Displaced Persons, befreite Zwangsarbeiter sowie rund 12–14 Millionen deutsche Flüchtlinge und Vertriebene aus den Ostgebieten). Auf der **Potsdamer Konferenz** (Juli/August **1945**) teilten die Siegermächte (USA, UdSSR, Großbritannien, später auch Frankreich) Deutschland und Berlin in **vier Besatzungszonen** und vereinbarten die „vier Ds“: **Denazifizierung, Demilitarisierung, Demokratisierung und Dezentralisierung**. Der beliebte Begriff **„Stunde Null“** täuscht jedoch: Zwar brach das NS-Regime zusammen, doch in Justiz, Verwaltung, Polizei, Medizin und Wirtschaft blieben zahllose frühere NS-Beamte und Profiteure im Amt (die Entnazifizierung blieb im Kalten Krieg oft oberflächlich). Zudem zerbrach die Anti-Hitler-Koalition rasch am Ost-West-Konflikt (**Kalter Krieg**), was **1949** zur Gründung zweier deutscher Staaten (**BRD** und **DDR**) führte.',
              contrast: {
                myth: 'Am 8. Mai 1945 gab es eine „Stunde Null“, nach der die NS-Vergangenheit sofort überwunden war.',
                reality: 'Die Gesellschaft, Verwaltungen, Gerichte und Familien bestanden am 9. Mai aus denselben Menschen wie am 7. Mai — eine echte, selbstkritische Aufarbeitung der NS-Verbrechen begann in Deutschland erst über Jahrzehnte hinweg (u. a. ab den Auschwitz-Prozessen in den 1960er Jahren).',
                why: 'Erinnerungskultur entsteht nicht automatisch, sondern muss in jeder Generation neu erarbeitet werden.',
              },
              takeaway: '1945 war ein tiefer politischer Bruch (vier Besatzungszonen, Potsdamer Konferenz), aber keine „Stunde Null“ ohne Kontinuitäten.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Mit dem 8. Mai 1945 waren sämtliche personellen und geistigen Kontinuitäten aus der NS-Zeit in Justiz, Verwaltung und Gesellschaft sofort verschwunden.',
                answer: false,
                why: 'Genau deshalb kritisieren Historiker den Begriff „Stunde Null“: Viele ehemalige NS-Juristen, Beamte und Mitläufer blieben in der Nachkriegszeit aktiv.',
              },
            },
            {
              title: 'Nürnberger Prozesse, UNO & Allgemeine Erklärung der Menschenrechte',
              text: 'Zum ersten Mal in der Geschichte zogen internationale Richter die Spitzen eines verbrecherischen Regimes vor ein geordnetes Gericht: Im **Nürnberger Hauptkriegsverbrecherprozess** (November **1945** bis Oktober **1946**) klagten die vier Siegermächte 24 führende NS-Größen (darunter Göring, Ribbentrop, Keitel, Speer) wegen vier Tatbeständen an: **Verschwörung**, **Verbrechen gegen den Frieden (Angriffskrieg)**, **Kriegsverbrechen** und — als Meilenstein des Völkerrechts — **Verbrechen gegen die Menschlichkeit**. Zentrales Vermächtnis der **Nürnberger Prinzipien**: „Ich habe nur Befehle befolgt“ schützt nicht vor Strafe! Parallel dazu gründeten 51 Staaten am **24. Oktober 1945** die **Vereinten Nationen (UNO)** mit dem völkerrechtlichen **Gewaltverbot** in der UN-Charta. Am **10. Dezember 1948** verabschiedete die UN-Generalversammlung die **Allgemeine Erklärung der Menschenrechte** (maßgeblich mitgeprägt von Eleanor Roosevelt): Alle Menschen sind frei und gleich an Würde und Rechten geboren — und am Tag zuvor die **UN-Völkermordkonvention** (beeinflusst vom Juristen Raphael Lemkin, der den Begriff „Genozid“ prägte).',
              analogy: 'Nürnberg, UNO und Menschenrechtserklärung waren der Versuch der Weltgemeinschaft, nach der größten Katastrophe der Geschichte feste juristische Leitplanken gegen staatliche Willkür einzuziehen.',
              takeaway: 'Nürnberger Prozesse (persönliche Verantwortung trotz Befehl), UNO (1945) und Menschenrechtserklärung (1948) begründeten das moderne Völker- und Menschenrecht.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welches grundlegende Rechtsprinzip wurde durch die **Nürnberger Prozesse** (1945/46) erstmals dauerhaft im Völkerstrafrecht verankert?',
                options: [
                  'Individuelle strafrechtliche Verantwortung für Angriffskrieg, Kriegsverbrechen und Verbrechen gegen die Menschlichkeit — auch gegenüber „Befehlen von oben“',
                  'Die völlige strafrechtliche Immunität von Regierungsmitgliedern im Krieg',
                  'Die Abschaffung aller nationalen Gerichte in Europa',
                ],
                correct: 0,
                why: 'Die **Nürnberger Prinzipien** schufen das Fundament des modernen Völkerstrafrechts bis hin zum heutigen Internationalen Strafgerichtshof (IStGH) in Den Haag.',
              },
            },
            {
              title: 'Das Grundgesetz (1949) & Lehren für eine wehrhafte Demokratie heute',
              text: 'Als der Parlamentarische Rat 1948/49 das **Grundgesetz für die Bundesrepublik Deutschland** (verkündet am **23. Mai 1949**) ausarbeitete, zog er gezielt Lehren aus dem Scheitern Weimars und der NS-Barbarei: (1) **Artikel 1 Abs. 1 GG** stellt die unantastbare **Menschenwürde** als verbindliches Recht (nicht bloß als unverbindliches Ziel!) an die Spitze und bindet Gesetzgebung, Verwaltung und Gerichte unmittelbar an die Grundrechte. (2) Die **Ewigkeitsklausel** (**Art. 79 Abs. 3 GG**) verbietet es selbst einer parlamentarischen Mehrheit, Menschenwürde, Demokratie, Rechtsstaat und Föderalismus abzuschaffen — ein zweites „Ermächtigungsgesetz“ ist verfassungsrechtlich unmöglich. (3) Eine **wehrhafte Demokratie** (starkes **Bundesverfassungsgericht**, konstruktives Misstrauensvotum, 5-%-Hürde im Wahlrecht, kein diktatorischer Notverordnungs-Art. 48) schützt vor Selbstzerstörung. Und dennoch gilt die wohl wichtigste Lehre aus 1919–1945 bis heute: **Keine Verfassung schützt sich allein.** Demokratie lebt von wachen Bürgerinnen und Bürgern, unabhängiger Presse, Zivilcourage gegen Antisemitismus und Rassismus sowie lebendiger Erinnerungskultur — und von der europäischen Einigung als historischem Friedensprojekt.',
              analogy: 'Das Grundgesetz ist wie ein hochmodernes Sicherheitskonzept nach einem Großbrand — aber Rauchmelder und Brandschutztüren ersetzen niemals wache Menschen, die im Ernstfall handeln.',
              takeaway: 'Menschenwürde (Art. 1 GG), Ewigkeitsklausel (Art. 79 Abs. 3 GG), wehrhafte Demokratie und europäische Einigung sind die konkreten Antworten auf Weimar und NS-Diktatur.',
              check: {
                type: 'choice',
                q: 'Welche konkrete Lehre aus dem **Ermächtigungsgesetz von 1933** verankerte das Grundgesetz von 1949 in **Artikel 79 Absatz 3** (Ewigkeitsklausel)?',
                options: [
                  'Menschenwürde, Grundrechte-Kern, Demokratie-, Rechtsstaats- und Bundesstaatsprinzip dürfen selbst mit verfassungsändernder Mehrheit niemals abgeschafft werden',
                  'Der Reichspräsident darf jederzeit ohne Parlament alle Grundrechte per Notverordnung aufheben',
                  'Alle Gesetze werden künftig ohne Parlament von der Regierung allein beschlossen',
                ],
                correct: 0,
                why: 'Die **Ewigkeitsklausel** verhindert eine scheinlegale Selbstabschaffung der Demokratie nach dem Muster des Ermächtigungsgesetzes von 1933.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wie das Grundgesetz von 1949 gezielt strukturelle Schwächen von Weimar und NS-Mechanismen korrigierte.',
              diagram: {
                type: 'table',
                title: 'Lehren aus Weimar & NS-Zeit im Grundgesetz (1949)',
                headers: ['Problem 1919–1933', 'Antwort im Grundgesetz (1949)'],
                rows: [
                  ['Ermächtigungsgesetz (1933)', 'Ewigkeitsklausel (Art. 79 Abs. 3 GG) schützt Verfassungskern'],
                  ['Reichstagsbrandverordnung (Grundrechte ausgesetzt)', 'Unantastbare Menschenwürde & bindende Grundrechte (Art. 1–19 GG)'],
                  ['Präsidial-Notverordnungen (Art. 48 WRV)', 'Starke Rolle des Parlaments, repräsentativer Bundespräsident'],
                  ['Ständige Regierungsstürze ohne Mehrheit', 'Konstruktives Misstrauensvotum & 5-%-Sperrklausel (Wahlrecht)'],
                  ['Gleichschaltung von Justiz & Ländern', 'Unabhängiges Bundesverfassungsgericht & geschützter Föderalismus'],
                ],
              },
            },
            {
              caption: 'Die Säulen der internationalen und deutschen Neuordnung nach 1945.',
              diagram: {
                type: 'timeline',
                title: '1945–1949: Fundament der modernen Friedens- & Rechtsordnung',
                events: [
                  { when: 'Juli/Aug. 1945', label: 'Potsdamer Konferenz (4 Zonen, 4 Ds)' },
                  { when: '24. Okt. 1945', label: 'Gründung der Vereinten Nationen (UNO)' },
                  { when: 'Nov. 45 – Okt. 46', label: 'Nürnberger Hauptkriegsverbrecherprozess' },
                  { when: '10. Dez. 1948', label: 'Allgemeine Erklärung der Menschenrechte' },
                  { when: '23. Mai 1949', label: 'Verkündung des Grundgesetzes (BRD)' },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum war die **Europäische Einigung** (beginnend mit dem Schuman-Plan 1950 und der Montanunion 1951) eine direkte historische Lehre aus dem Zweiten Weltkrieg?',
            steps: [
              'Kohle und Stahl waren die beiden kriegswichtigen Schlüsselindustrien, über die Deutschland und Frankreich in drei Kriegen (1870/71, 1914–1918, 1939–1945) gerungen hatten.',
              'Indem Frankreich, Westdeutschland, Italien und die Benelux-Staaten diese Industrien 1951 einer gemeinsamen supranationalen Kontrolle (EGKS / Montanunion) unterstellten, wurde ein neuer Krieg zwischen ihnen materiell praktisch unmöglich.',
              'Aus dieser Friedensidee erwuchs schrittweise die heutige Europäische Union — der längste Friedensraum in der neueren europäischen Geschichte.',
            ],
            answer: 'Dauerhafter Frieden in Europa entstand nach 1945 nicht durch Vergeltung wie nach 1918, sondern durch demokratische Bindung, Menschenrechte und enge europäische Verflechtung.',
          },
          labs: [
            {
              type: 'map',
              region: 'europe',
              preset: 'kalter-krieg',
              ask: 'Bewege den Zeitregler durch 1949, 1960 und 1991: Sieh, wie aus den Trümmern von 1945 zunächst die Teilung Europas im Kalten Krieg entstand und 1989/91 überwunden wurde.',
            },
          ],
          tasks: [
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 2,
              sourceTitle: 'Verfassungs- & Völkerrechtsauszüge nach 1945 (Sinngemäße Schlüsselpassagen)',
              prompt: 'Seziere diese vier Grundprinzipien der Nachkriegsordnung: Markiere **Menschenwürde**, **Völkerstrafrecht (Nürnberg)**, **UN-Gewaltverbot** und **Ewigkeitsklausel (wehrhafte Demokratie)**.',
              tags: [
                { id: 'wuerde', label: 'Menschenwürde', color: '#0284c7' },
                { id: 'nuernberg', label: 'Völkerstrafrecht', color: '#d97706' },
                { id: 'uno', label: 'UN-Gewaltverbot', color: '#059669' },
                { id: 'ewig', label: 'Ewigkeitsklausel', color: '#7c3aed' },
              ],
              markup:
                'Nach dem Zivilisationsbruch von 1933–1945 stellten internationale und deutsche Rechtsordnungen klare Schranken auf: [[Die Würde des Menschen ist unantastbar; alle Menschen sind frei und gleich an Würde und Rechten geboren.|wuerde|Art. 1 GG & Art. 1 Allgemeine Erklärung der Menschenrechte (1948)]] Zugleich gilt im Völkerstrafrecht seither: [[Wer Verbrechen gegen die Menschlichkeit begeht, bleibt persönlich strafbar — auch wenn er auf Befehl einer Regierung handelte.|nuernberg|Kern der Nürnberger Prinzipien (1945/46)]] Zwischen Staaten schreibt die UN-Charta vor: [[Alle Mitglieder unterlassen in ihren internationalen Beziehungen jede gegen die Unabhängigkeit eines Staates gerichtete Gewaltanwendung.|uno|Gewaltverbot der UN-Charta (Art. 2 Nr. 4, 1945)]] Und im deutschen Grundgesetz sichert eine unantastbare Sperre: [[Eine Änderung der Grundsätze von Menschenwürde, Demokratie und Rechtsstaat ist selbst durch Parlamentsmehrheit unzulässig.|ewig|Ewigkeitsklausel in Art. 79 Abs. 3 GG — Lehre aus 1933]]',
              hints: ['Art. 1 = Menschenwürde; persönliche Strafbarkeit trotz Befehl = Nürnberg; Staaten-Gewaltverbot = UNO; unänderbarer Kern = Ewigkeitsklausel.'],
              explain: 'Diese vier Grundsätze bilden zusammen das rechtliche Sicherheitsnetz, das die Welt und Deutschland aus den Katastrophen des Zweiten Weltkriegs geschaffen haben.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Institution bzw. jedes Rechtsprinzip der richtigen Ebene der Neuordnung nach 1945 zu.',
              groups: ['Aufarbeitung & Völkerstrafrecht', 'Internationale Friedensordnung (UNO)', 'Deutsche Demokratie (Grundgesetz 1949)'],
              items: [
                { text: 'Nürnberger Hauptkriegsverbrecherprozess (1945/46)', group: 0 },
                { text: 'Tatbestand „Verbrechen gegen die Menschlichkeit“ & Ablehnung von „Befehlsnotstand“', group: 0 },
                { text: 'UN-Charta (1945) & völkerrechtliches Gewaltverbot', group: 1 },
                { text: 'Allgemeine Erklärung der Menschenrechte (10. Dez. 1948) & Genozid-Konvention', group: 1 },
                { text: 'Art. 1 GG (Menschenwürde) & Ewigkeitsklausel (Art. 79 Abs. 3 GG)', group: 2 },
                { text: 'Wehrhafte Demokratie & starkes Bundesverfassungsgericht', group: 2 },
              ],
              hints: ['Nürnberg vs. globale UN-Ordnung vs. deutsche Verfassung von 1949.'],
              explain: 'Völkerstrafrecht, Vereinte Nationen und das Grundgesetz greifen als Lehren aus der NS-Zeit auf nationaler und internationaler Ebene ineinander.',
            },
            {
              type: 'scenario',
              prompt: 'Demokratie-Werkstatt heute: In einer öffentlichen Schuldebatte behauptet jemand, „die Wehrmacht habe nur ihre Pflicht getan“, und schlägt vor, den Geschichtsunterricht über die NS-Zeit zu streichen, weil 1945 doch eine „Stunde Null“ gewesen sei. Wie reagierst du fundiert und respektvoll?',
              start: 'd1',
              meters: [
                { id: 'fakten', label: 'Historische Präzision', init: 50, min: 0, max: 100 },
                { id: 'demokratie', label: 'Demokratie-Kompetenz', init: 50, min: 0, max: 100 },
              ],
              nodes: [
                {
                  id: 'd1',
                  text: 'Zuerst geht es um die Behauptung der „sauberen Wehrmacht“ und des „Befehlsnotstands“. Welcher Redebeitrag überzeugt mit historischen Fakten?',
                  choices: [
                    {
                      text: 'Sachlich belegen: Kommissarbefehl, Hungerplan, ~3,3 Mio. tote sowjetische Kriegsgefangene und Kooperation mit Einsatzgruppen widerlegen den Mythos; zudem stellten die Nürnberger Prozesse klar, dass verbrecherische Befehle keine Straffreiheit geben.',
                      next: 'd2',
                      score: 2,
                      feedback: 'Präzise, sachlich und historisch unangreifbar! Konkrete Quellen und die Nürnberger Prinzipien entkräften Mythen am wirksamsten.',
                      effects: { fakten: 30, demokratie: 25 },
                    },
                    {
                      text: 'Ohne historische Belege einfach zustimmen, dass damals wohl alle nur Befehle befolgt hätten, um Streit zu vermeiden.',
                      next: 'd2',
                      score: 0,
                      feedback: 'Schweigendes Zustimmen lässt widerlegte Geschichtsmythen unwidersprochen stehen.',
                      effects: { fakten: -25, demokratie: -20 },
                    },
                  ],
                },
                {
                  id: 'd2',
                  text: 'Als Nächstes fragt jemand: „Warum sollen wir heute — über 80 Jahre später — noch über Weimar, die Shoah und das Grundgesetz sprechen?“ Welche Antwort trifft den Kern moderner Erinnerungskultur?',
                  choices: [
                    {
                      text: 'Erklären: Es geht nicht um persönliche Schuld heutiger Generationen, sondern um Verantwortung für heute — weil wir an Weimar und 1933 sehen, wie Demokratien zerbrechen, wie Ausgrenzung beginnt und warum Menschenwürde (Art. 1 GG) und Zivilcourage geschützt werden müssen.',
                      score: 2,
                      feedback: 'Ausgezeichnet! Genau diese Unterscheidung zwischen historischer Schuld und heutiger demokratischer Verantwortung trägt eine lebendige Erinnerungskultur.',
                      effects: { fakten: 20, demokratie: 25 },
                    },
                    {
                      text: 'Antworten, dass Gesetze und Verfassungen sich völlig automatisch schützen und Bürger deshalb nichts wissen müssen.',
                      score: 0,
                      feedback: 'Fehlschluss: Keine Verfassung schützt sich ohne wache, informierte Bürgerinnen und Bürger allein.',
                      effects: { fakten: -15, demokratie: -25 },
                    },
                  ],
                },
              ],
              hints: ['Verbinde historische Fakten mit respektvoller Sachlichkeit und dem Unterschied zwischen Schuld und Verantwortung heute.'],
              explain: 'Demokratische Bildung nutzt präzises historisches Wissen, um Mythen sachlich zu widerlegen und Verantwortung für Menschenwürde und Rechtsstaat heute zu stärken.',
            },
            {
              type: 'order',
              prompt: 'Ordne die Stationen der Neuordnung von 1945 bis 1951 chronologisch.',
              items: [
                'Potsdamer Konferenz beschließt Besatzungszonen und die „vier Ds“ (Juli/Aug. 1945)',
                'Gründung der Vereinten Nationen (24. Okt. 1945)',
                'Urteile im Nürnberger Hauptkriegsverbrecherprozess (Okt. 1946)',
                'Allgemeine Erklärung der Menschenrechte durch die UN (10. Dez. 1948)',
                'Verkündung des Grundgesetzes der Bundesrepublik Deutschland (23. Mai 1949)',
              ],
              hints: ['Potsdam → UNO → Nürnberger Urteile → Menschenrechte 1948 → Grundgesetz 1949.'],
              explain: 'Binnen vier Jahren entstanden zwischen 1945 und 1949 die wichtigsten völkerrechtlichen und verfassungsrechtlichen Grundlagen unserer Gegenwart.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die zentralen Lehren der Nachkriegsordnung.',
              text: 'In den {{1}} (1945/46) wurde erstmals der Tatbestand der „Verbrechen gegen die Menschlichkeit“ geahndet. Am 10. Dezember 1948 verabschiedete die UNO die Allgemeine Erklärung der {{2}}. Im deutschen Grundgesetz von 1949 schützt die {{3}} (Art. 79 Abs. 3 GG) Menschenwürde und Demokratie dauerhaft vor Abschaffung.',
              gaps: [['Nürnberger Prozessen', 'Nürnberger Prozesse'], ['Menschenrechte'], ['Ewigkeitsklausel']],
              distractors: ['Nürnberger Gesetzen', 'Notverordnung'],
              hints: ['Gerichtsverfahren 1945/46; universelle Rechte jedes Menschen; Verfassungssperre in Art. 79 Abs. 3 GG.'],
              explain: 'Nürnberger Prozesse, Allgemeine Erklärung der Menschenrechte und Ewigkeitsklausel sind Kernbausteine der modernen Rechtsstaatlichkeit.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sww2-st4-test', now, {
      kind: 'general',
      topic: 'Stufentest 4: Kriegswende, Befreiung & Neuordnung nach 1945',
      intro: 'Prüfe dein Abschlusswissen über die Kriegswende 1942/43, D-Day & 8. Mai 1945, Hiroshima/Nagasaki sowie die Lehren nach 1945.',
      labs: [],
      tasks: [
        {
          type: 'order',
          prompt: 'Ordne diese fünf Schlüsselmomente von 1943 bis 1949 chronologisch.',
          items: [
            'Kapitulation der 6. Armee in Stalingrad & Goebbels’ Sportpalastrede (Feb. 1943)',
            'D-Day in der Normandie & sowjetische Operation Bagration (Juni 1944)',
            'Bedingungslose Kapitulation der Wehrmacht in Europa (8. Mai 1945)',
            'Atombomben auf Hiroshima/Nagasaki & Kapitulation Japans (Aug./Sept. 1945)',
            'Allgemeine Erklärung der Menschenrechte (1948) & Grundgesetz (Mai 1949)',
          ],
          hints: ['Feb. 1943 → Juni 1944 → Mai 1945 → Aug./Sept. 1945 → 1948/49.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes historische Stichwort der richtigen Epoche bzw. Phase zu.',
          groups: ['Kriegswende 1942/43', 'Befreiung & Kriegsende 1944/45', 'Neuordnung & Lehren (1945–1949)'],
          items: [
            { text: 'El Alamein, Stalingrad, Kursk & Sportpalastrede', group: 0 },
            { text: 'Konferenz von Casablanca („bedingungslose Kapitulation“)', group: 0 },
            { text: 'D-Day (Normandie), Operation Bagration & Torgau an der Elbe', group: 1 },
            { text: '8. Mai 1945, Hiroshima, Nagasaki & 2. September 1945', group: 1 },
            { text: 'Potsdamer Konferenz, Nürnberger Prozesse & UNO-Gründung', group: 2 },
            { text: 'Allgemeine Erklärung der Menschenrechte & Grundgesetz (Art. 1 & 79 Abs. 3)', group: 2 },
          ],
          hints: ['Wende 1942/43 vs. Befreiung 1944/45 vs. rechtliche Neuordnung 1945–1949.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei Schlüsselbegriffe aus Stufe 4.',
          text: 'Mit dem {{1}} am 6. Juni 1944 eröffneten die Westalliierten die zweite Front in der Normandie. Am 8. Mai 1945 trat die {{2}} der Wehrmacht in Kraft. Artikel 1 des Grundgesetzes von 1949 erklärt die {{3}} für unantastbar.',
          gaps: [['D-Day', 'Operation Overlord'], ['bedingungslose Kapitulation', 'Kapitulation'], ['Würde des Menschen', 'Menschenwürde']],
          distractors: ['Sitzkrieg', 'Notverordnung'],
          hints: ['Bekannter Kurzname für den 6. Juni 1944; Art der Kapitulation; oberster Verfassungswert in Art. 1 GG.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über Kriegsende und Nachkriegsordnung sind historisch korrekt?',
          options: [
            'Die Nürnberger Prozesse etablierten die persönliche völkerstrafrechtliche Verantwortung für Verbrechen gegen die Menschlichkeit',
            'Die Ewigkeitsklausel (Art. 79 Abs. 3 GG) verhindert, dass Demokratie und Menschenwürde per Ermächtigungsgesetz abgeschafft werden können',
            'Der Begriff „Stunde Null“ wird von Historikern kritisch gesehen, weil es nach 1945 erhebliche personelle Kontinuitäten in Justiz und Verwaltung gab',
            'Die Vereinten Nationen (UNO) wurden erst nach dem Fall der Berliner Mauer 1990 gegründet',
          ],
          correct: [0, 1, 2],
          hints: ['Wann wurde die UNO gegründet — 1945 oder 1990?'],
        },
        {
          type: 'spotError',
          prompt: 'Entlarve den Fehler in dieser abschließenden Zusammenfassung der Nachkriegsordnung.',
          steps: [
            'Am 10. Dezember 1948 verabschiedete die UN-Generalversammlung die Allgemeine Erklärung der Menschenrechte.',
            'Das Grundgesetz vom 23. Mai 1949 stärkte Parlament, Grundrechte und ein unabhängiges Bundesverfassungsgericht als Antwort auf Weimar und NS-Zeit.',
            'In den Nürnberger Prozessen 1945/46 wurde beschlossen, dass Soldaten und Beamte bei Verbrechen gegen die Menschlichkeit immer straffrei bleiben, sobald ein Befehl von oben vorlag.',
          ],
          errorIndex: 2,
          fixes: [
            'Genau das Gegenteil: Die Nürnberger Prinzipien stellten verbindlich fest, dass ein Befehl von oben bei Kriegsverbrechen und Verbrechen gegen die Menschlichkeit **nicht** von persönlicher Strafbarkeit befreit!',
            'Das Grundgesetz trat erst 1990 erstmals in Kraft.',
            'Die Allgemeine Erklärung der Menschenrechte entstand 1919 in Versailles.',
          ],
          correctFix: 0,
          hints: ['Wie urteilte das Nürnberger Tribunal über die Ausrede „Ich habe nur Befehle befolgt“?'],
        },
      ],
    }),
    project: {
      title: 'Abschluss-Essay: Vom Zivilisationsbruch zur wehrhaften Demokratie — welche Lehren tragen bis heute?',
      brief: 'Verfasse ein abschließendes historisch-politisches Essay (ca. 16–20 Sätze), das **den Bogen von 1939–1945 bis zur modernen Rechts- und Friedensordnung** schlägt und konkret zeigt, wie Geschichte unser Demokratieverständnis heute schärft.',
      steps: [
        'Kriegswende & Befreiung (1942–1945): Skizziere knapp die globale Dimension des Kriegsendes (Stalingrad/Kursk, D-Day/Bagration, 8. Mai 1945 als Tag der Befreiung, Hiroshima/Nagasaki).',
        'Rechtliche Antworten nach 1945: Erkläre die Bedeutung der Nürnberger Prozesse (persönliche Verantwortung), der UNO (Gewaltverbot & Menschenrechte 1948) und des Grundgesetzes (Art. 1 GG, Ewigkeitsklausel, wehrhafte Demokratie).',
        'Kritischer Blick auf Kontinuitäten („Stunde Null“) & Verantwortung heute: Begründe, warum keine Verfassung allein reicht, sondern wache Bürger, Fakten gegen Mythen, europäische Zusammenarbeit und Zivilcourage dauerhaft nötig bleiben.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Präzise Synthese von Kriegswende (1942/43) und doppeltem Kriegsende (8. Mai & Aug./Sept. 1945)', points: 3 },
        { criterion: 'Fundierte Einordnung von Nürnberger Prozessen, UNO/Menschenrechten und Grundgesetz (Art. 1 & 79 Abs. 3)', points: 4 },
        { criterion: 'Differenzierte Kritik am Mythos „Stunde Null“ und überzeugende Aktualisierung für Demokratie & Zivilcourage heute', points: 3 },
      ],
      solution:
        'Der Zweite Weltkrieg — mit rund 60 bis 70 Millionen Toten und dem industriellen Völkermord der Shoah der tiefste Zivilisationsbruch der Moderne — endete erst nach einer globalen Anstrengung der Anti-Hitler-Koalition. Nach der militärischen Kriegswende 1942/43 bei Midway, El Alamein, Stalingrad, im Nordatlantik und bei Kursk erzwangen ab Juni 1944 der D-Day in der Normandie und die sowjetische Operation Bagration den Zusammenbruch des NS-Regimes bis zur bedingungslosen Kapitulation am 8. Mai 1945 — dem Tag der Befreiung von der nationalsozialistischen Gewaltherrschaft. Im Pazifik beendeten erst die verheerenden Atombomben auf Hiroshima und Nagasaki (6./9. August 1945) sowie der sowjetische Kriegseintritt den Krieg mit Japans Kapitulation am 2. September 1945. Aus den Trümmern zogen Weltgemeinschaft und demokratische Kräfte zentrale rechtliche Konsequenzen: Die Nürnberger Prozesse (1945/46) verankerten erstmals die persönliche strafrechtliche Verantwortung für Angriffskrieg und Verbrechen gegen die Menschlichkeit — „Befehl von oben“ gilt seither nicht mehr als Freibrief. Die Vereinten Nationen (1945) und die Allgemeine Erklärung der Menschenrechte (1948) formulierten völkerrechtliches Gewaltverbot und universelle Menschenwürde, während das Grundgesetz von 1949 mit Art. 1 GG, der Ewigkeitsklausel (Art. 79 Abs. 3 GG), dem Bundesverfassungsgericht und der wehrhaften Demokratie gezielt Lehren aus dem Scheitern Weimars und dem Ermächtigungsgesetz zog. Gleichwohl zeigt die Kritik am Begriff „Stunde Null“, dass Kontinuitäten in Gesellschaft und Behörden lange fortwirkten. Die wichtigste Lehre für heute lautet daher: Keine Verfassung schützt sich von selbst — Demokratie und Frieden in Europa verlangen in jeder Generation historische Aufklärung, Zivilcourage gegen Antisemitismus und Ausgrenzung sowie die aktive Verteidigung der Menschenwürde.',
    },
  };

  return {
    id: 'starter-ww2',
    starterVersion: STARTER_VERSION,
    topic: 'Der Zweite Weltkrieg (1939–1945)',
    title: 'Der Zweite Weltkrieg (1939–1945)',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 3,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Weltgeografie, Geschichte & Geopolitik', why: 'Den Kalten Krieg, die EU-Einigung und die Weltordnung bis ins 21. Jahrhundert weiterverfolgen' },
      { title: 'Kritisches Denken & Quellenanalyse', why: 'Propaganda, Geschichtsmythen und Argumentationsmuster systematisch durchschauen' },
    ],
    plan: {
      approach: 'In 4 Stufen mit 12 fundierten, sachlich präzisen Lektionen verfolgst du den Weg vom Zusammenbruch der Weimarer Republik über den Krieg in Europa, im Atlantik und im Pazifik, die Shoah und den europäischen Widerstand bis zur Befreiung 1945 und den demokratischen Lehren für heute — komplett offline mit interaktiven Karten-, Zeitleisten- und Quellenanalyse-Aufgaben.',
      duration: 'ca. 3,5–4,5 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
