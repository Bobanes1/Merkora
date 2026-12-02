export type AcademyQuiz = {
  q: string;
  options: string[];
  answer: number;
  explain: string;
};

export type AcademyLesson = {
  id: string;
  title: string;
  subtitle: string;
  durationMin: number;
  keyTakeaway: string;
  interactiveOrderbook?: boolean;
  sections: { heading: string; body: string; tip?: string }[];
  quiz: AcademyQuiz[];
};

export type TradingMission = {
  id: string;
  title: string;
  desc: string;
  actionTab: 'trade' | 'portfolio';
};

export const ACADEMY_LESSONS: AcademyLesson[] = [
  {
    id: 'basics',
    title: 'Aktien, ETFs & die Börse verstehen',
    subtitle: 'Was du beim Kauf wirklich besitzt und wie sich Einzelaktien von ETFs unterscheiden',
    durationMin: 4,
    keyTakeaway:
      'Eine Aktie ist ein kleiner Unternehmensanteil; ein ETF bündelt hunderte Aktien auf einmal und senkt das Einzelrisiko stark.',
    sections: [
      {
        heading: 'Was ist eine Aktie?',
        body: 'Wer eine Aktie (z. B. Apple oder Nestlé) kauft, wird Miteigentümer eines Unternehmens. Du profitierst, wenn der Kurs steigt oder das Unternehmen Gewinne als Dividende ausschüttet – trägst aber auch das Verlustrisiko.',
      },
      {
        heading: 'Was ist ein ETF?',
        body: 'Ein ETF (Exchange Traded Fund, z. B. MSCI World `URTH` oder S&P 500 `SPY`) bildet automatisch einen ganzen Korb aus hunderten Firmen ab. Geht eine einzelne Firma pleite, fangen die anderen das auf.',
        tip: 'Für langfristigen Vermögensaufbau starten viele mit einem breiten Welt-ETF als Fundament („Core“) und ergänzen Einzelaktien nur gezielt.',
      },
    ],
    quiz: [
      {
        q: 'Warum schwankt ein MSCI-World-ETF meist weniger stark als eine einzelne Tech-Aktie?',
        options: [
          'Weil ETFs vom Staat garantiert werden',
          'Weil das Risiko auf über 1.400 Unternehmen weltweit verteilt ist',
          'Weil ETFs nur einmal im Jahr gehandelt werden',
        ],
        answer: 1,
        explain: 'Richtig! Durch die breite Streuung (Diversifikation) gleichen sich Schwankungen einzelner Firmen aus.',
      },
    ],
  },
  {
    id: 'orderbook',
    title: 'Preisbildung: Orderbuch, Bid/Ask & Spread',
    subtitle: 'Warum der Kaufpreis leicht über dem Verkaufspreis liegt',
    durationMin: 4,
    keyTakeaway:
      'Börsenkurse entstehen laufend aus Angebot (Ask) und Nachfrage (Bid) – der Abstand dazwischen heißt Spread.',
    interactiveOrderbook: true,
    sections: [
      {
        heading: 'Bid (Geld) und Ask (Brief)',
        body: 'Im Orderbuch stehen Käufer mit ihrem maximalen Gebot (**Bid**) auf der einen Seite und Verkäufer mit ihrer Mindestforderung (**Ask**) auf der anderen. Ein Handel kommt zustande, wenn beide Preise sich treffen.',
      },
      {
        heading: 'Der Spread als unsichtbare Gebühr',
        body: 'Bei viel gehandelten Titeln (z. B. `AAPL`, `SPY`) beträgt der Spread oft nur wenige Cent (0,01–0,05 %). Bei selten gehandelten Nebenwerten kann der Spread viel breiter sein.',
        tip: 'Schalte im Simulator im Depot-Tab testweise „Realistische Gebühren & Spread“ ein, um genau diesen Effekt zu spüren.',
      },
    ],
    quiz: [
      {
        q: 'Du drückst sofort auf „Kaufen“ (Market-Order). Zu welchem Preis wirst du bedient?',
        options: [
          'Zum günstigsten Ask-Kurs (Angebot der Verkäufer)',
          'Zum höchsten Bid-Kurs',
          'Zum gestrigen Schlusskurs',
        ],
        answer: 0,
        explain: 'Genau! Wer sofort kaufen will, greift auf die günstigsten vorliegenden Verkaufsangebote (Ask) zu.',
      },
    ],
  },
  {
    id: 'orders',
    title: 'Ordertypen: Market, Limit & Stop-Loss',
    subtitle: 'Das richtige Werkzeug für Einstieg, Preisdisziplin & Absicherung',
    durationMin: 5,
    keyTakeaway:
      'Market kauft sofort zum aktuellen Preis; Limit setzt deine Preisgrenze; Stop-Loss verkauft automatisch bei starkem Kursrutsch.',
    sections: [
      {
        heading: 'Market-Order vs. Limit-Order',
        body: 'Eine **Market-Order** wird sofort zum nächsten verfügbaren Kurs ausgeführt – praktisch bei ruhigen Standardwerten, gefährlich bei plötzlichen Sprüngen. Eine **Limit-Kauf-Order** (z. B. „Kaufe erst bei 215 USD statt 225 USD“) wartet geduldig, bis dein Wunschpreis erreicht ist.',
      },
      {
        heading: 'Stop-Loss als Sicherheitsnetz',
        body: 'Mit einem **Stop-Loss** (z. B. 10 % unter deinem Einstieg) definierst du vorab deine Schmerzgrenze. Fällt die Aktie bis dort hin, wird automatisch eine Verkaufsorder ausgelöst.',
        tip: 'Setze Stop-Losses nicht zu eng, sonst wirft dich normale Tagesschwankung unnötig aus der Position.',
      },
    ],
    quiz: [
      {
        q: 'Eine Aktie steht bei 100 CHF. Du willst sie erst kaufen, falls sie auf 92 CHF fällt. Was wählst du?',
        options: ['Market-Kauf', 'Limit-Kauf bei 92 CHF', 'Stop-Loss bei 92 CHF'],
        answer: 1,
        explain: 'Richtig! Ein Limit-Kauf bei 92 CHF wird nur ausgeführt, wenn der Kurs auf 92 CHF oder darunter fällt.',
      },
    ],
  },
  {
    id: 'charts',
    title: 'Charts & Kennzahlen: Kerzen, Volumen & SMA',
    subtitle: 'Kerzendiagramme (OHLC) schnell und sicher lesen lernen',
    durationMin: 5,
    keyTakeaway:
      'Jede Kerze zeigt Eröffnung, Hoch, Tief und Schluss (OHLC) eines Zeitraums; der SMA-20 glättet das Grundrauschen.',
    sections: [
      {
        heading: 'Grüne und rote Kerzen lesen',
        body: 'Der dicke **Kerzenkörper** liegt zwischen Eröffnungs- und Schlusskurs: **Grün** heißt höher geschlossen als eröffnet, **Rot** bedeutet tiefer geschlossen. Die dünnen Linien darüber/darunter (**Dochte/Schatten**) zeigen das jeweilige Perioden-Hoch und -Tief.',
      },
      {
        heading: 'Volumen & Gleitender Durchschnitt (SMA-20)',
        body: 'Hohes **Volumen** bei einem Ausbruch zeigt echtes Marktinteresse. Der **SMA-20** (Simple Moving Average über 20 Perioden) zeigt die mittlere Trendrichtung: Notiert ein Kurs klar darüber, dominiert kurzfristig Aufwärtstrend.',
      },
    ],
    quiz: [
      {
        q: 'Was zeigt der obere dünne Docht einer roten Kerze an?',
        options: [
          'Den Schlusskurs',
          'Dass der Kurs innerhalb dieser Periode zeitweise höher stand, bevor er wieder nachgab',
          'Die Höhe der Dividende',
        ],
        answer: 1,
        explain: 'Stimmt! Auch wenn die Periode tiefer schließt (rot), zeigt der obere Docht den zwischenzeitlichen Höchststand.',
      },
    ],
  },
  {
    id: 'diversification',
    title: 'Diversifikation, Risiko & Positionsgröße',
    subtitle: 'Warum „Alles auf eine Karte“ selbst bei guten Aktien schiefgehen kann',
    durationMin: 4,
    keyTakeaway:
      'Verteile dein Depot auf mehrere Branchen & Anlageklassen (Aktien, ETFs, Rohstoffe), sodass kein einzelner Titel das Depot kippt.',
    sections: [
      {
        heading: 'Klumpenrisiko vermeiden',
        body: 'Wenn du 60 % deines Geldes in nur eine einzelne Tech-Aktie steckst und diese schlechte Zahlen meldet (-25 %), reißt es dein gesamtes Depot -15 % nach unten. Bei maximal 10–15 % pro Einzelaktie bleibt ein Fehlschlag gut verkraftbar.',
      },
      {
        heading: 'Korrelation verstehen',
        body: 'Apple, Microsoft und NVIDIA bewegen sich oft in die gleiche Richtung (gleiche Branche: Tech). Echte Diversifikation mischt unabhängige Bereiche: z. B. Welt-ETF, Schweizer Defensive (Nestlé/Novartis) und etwas Gold (`GLD`).',
      },
    ],
    quiz: [
      {
        q: 'Welche Kombination bietet die beste Risikostreuung?',
        options: [
          'Apple, NVIDIA und Microsoft zu je 33 %',
          'Welt-ETF (URTH) + Gesundheitswesen (NOVN.SW) + Industrie/Software + Gold-Anteil',
          '100 % Bitcoin',
        ],
        answer: 1,
        explain: 'Perfekt! Unterschiedliche Branchen und Anlageklassen reagieren verschieden auf Zinsen und Konjunktur.',
      },
    ],
  },
  {
    id: 'psychology',
    title: 'Börsenpsychologie: FOMO, Panik & Disziplin',
    subtitle: 'Warum der größte Gegner vieler Anleger nicht der Markt ist, sondern Emotionen',
    durationMin: 4,
    keyTakeaway:
      'FOMO verleitet zum Kauf nach steilen Anstiegen; Panik zum Verkauf am Tiefpunkt. Ein kurzes Trade-Journal verhindert Impulsfehler.',
    sections: [
      {
        heading: 'FOMO vs. Panikverkauf',
        body: '**FOMO** („Fear of Missing Out“) entsteht, wenn ein Titel +30 % gestiegen ist und man unüberlegt hinterherspringt. **Panik** sorgt dafür, dass Anleger im Crash genau dann verkaufen, wenn Qualitätsaktien günstig sind.',
      },
      {
        heading: 'Das 1-Satz-Trade-Journal',
        body: 'Schreibe vor jedem Order-Klick im Simulator kurz auf, *warum* du kaufst und wann deine Idee falsch wäre. So handelst du nach Plan statt aus dem Bauch heraus.',
        tip: 'Probiere in Merkora Tools das Szenario „Zinsschock & Crash“ mit 5× Zeitraffer aus und beobachte deine eigenen Impulse.',
      },
    ],
    quiz: [
      {
        q: 'Wozu hilft ein kurzer Begründungs-Satz („Warum?“) vor dem Kauf?',
        options: [
          'Er erhöht automatisch den Gewinn',
          'Er bremst spontane FOMO-Käufe und macht spätere Auswertungen im Journal ehrlich',
          'Er reduziert die Ordergebühr',
        ],
        answer: 1,
        explain: 'Genau! Wer seinen Grund aufschreibt, erkennt sofort, ob echte Analyse oder nur Hype dahintersteckt.',
      },
    ],
  },
];

export const TRADING_MISSIONS: TradingMission[] = [
  { id: 'first_trade', title: 'Ersten Trade ausführen', desc: 'Kaufe im Markt- oder Trainingsmodus deine erste Position.', actionTab: 'trade' },
  { id: 'first_etf', title: 'Breiten ETF ins Depot holen', desc: 'Kaufe einen Index-ETF (`URTH`, `SPY` oder `QQQ`) als stabiles Fundament.', actionTab: 'trade' },
  { id: 'limit_order', title: 'Mit Limit-Order arbeiten', desc: 'Lege eine Limit-Order an, um diszipliniert auf deinen Wunschpreis zu warten.', actionTab: 'trade' },
  { id: 'stop_loss', title: 'Position mit Stop-Loss absichern', desc: 'Setze bei einer gehaltenen Position eine Stop-Loss-Marke nach unten.', actionTab: 'trade' },
  { id: 'diversify_3', title: 'Über ≥ 3 Sektoren streuen', desc: 'Halte gleichzeitig Positionen aus mindestens 3 verschiedenen Bereichen.', actionTab: 'portfolio' },
  { id: 'journal_note', title: 'Trade-Begründung dokumentieren', desc: 'Begründe einen Kauf oder Verkauf im Feld „Warum mache ich diesen Trade?“.', actionTab: 'trade' },
];

export const ACADEMY_FLASHCARDS: { front: string; back: string }[] = [
  { front: 'Was ist der Unterschied zwischen einer **Aktie** und einem **ETF**?', back: 'Eine **Aktie** ist ein Anteil an einem einzelnen Unternehmen. Ein **ETF** bildet automatisch einen ganzen Index (oft hunderte Firmen) ab und senkt dadurch das Einzelrisiko.' },
  { front: 'Was bedeuten **Bid (Geldkurs)** und **Ask (Briefkurs)**?', back: '**Bid** ist der höchste Preis, den Käufer aktuell bieten. **Ask** ist der niedrigste Preis, zu dem Verkäufer abgeben.' },
  { front: 'Was ist der **Spread**?', back: 'Die Differenz zwischen **Ask** (Kaufkurs) und **Bid** (Verkaufskurs). Je liquider ein Wertpapier, desto kleiner der Spread.' },
  { front: 'Wie funktioniert eine **Market-Order**?', back: 'Sie kauft oder verkauft **sofort zum nächstbesten Marktpreis** — schnelle Ausführung, aber keine Preisgarantie bei starken Schwankungen.' },
  { front: 'Wie funktioniert eine **Limit-Kauf-Order**?', back: 'Du legst einen **Höchstpreis** fest. Die Order wird erst ausgeführt, wenn der Kurs auf oder unter dieses Limit fällt.' },
  { front: 'Wozu dient ein **Stop-Loss**?', back: 'Eine automatische **Verkaufs-Absicherung** unterhalb des aktuellen Kurses, um Verluste im Crashfall zu begrenzen.' },
  { front: 'Wofür stehen die 4 Werte einer Börsenkerze (**OHLC**)?', back: '**O**pen (Eröffnung), **H**igh (Hoch), **L**ow (Tief) und **C**lose (Schlusskurs) der jeweiligen Zeiteinheit.' },
  { front: 'Wann ist eine Candlestick-Kerze **grün** bzw. **rot**?', back: '**Grün:** Schlusskurs liegt über Eröffnungskurs (Anstieg). **Rot:** Schlusskurs liegt unter Eröffnungskurs (Rückgang).' },
  { front: 'Was zeigt der **SMA-20** im Chart?', back: 'Den **Simple Moving Average** (gleitenden Durchschnitt) der letzten 20 Kerzen-Schlusskurse — glättet Schwankungen und zeigt die Trendrichtung.' },
  { front: 'Was bedeutet **Diversifikation** im Depot?', back: 'Streuung auf verschiedene Unternehmen, Branchen, Länder und Anlageklassen, sodass einzelne Fehlschläge das Gesamtdepot nicht kippen.' },
  { front: 'Was ist ein **Klumpenrisiko**?', back: 'Wenn ein zu großer Anteil des Depots in einem einzigen Titel oder einer einzigen Branche steckt.' },
  { front: 'Was bedeutet **FOMO** an der Börse?', back: '**Fear of Missing Out** — die Angst, eine Rallye zu verpassen, was oft zu unüberlegten Käufen nach steilen Kursanstiegen führt.' },
  { front: 'Was ist der Unterschied zwischen **realisiertem** und **unrealisiertem Gewinn/Verlust**?', back: '**Unrealisiert** ist die reine Buchwert-Änderung laufender Positionen. **Realisiert** wird der Gewinn oder Verlust erst fest mit dem Verkauf.' },
  { front: 'Was bedeutet **Paper Trading**?', back: 'Übungshandel mit **virtuellem Spielgeld** unter echten oder simulierten Marktbedingungen, um Strategien ohne finanzielles Risiko zu lernen.' },
];
