import type { Diagram } from '../diagram';
import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeSet } from './common';

export function buildElectronicsSkill(now = Date.now()): Skill {
  /* ============================================================================
     SHARED DIAGRAMS
     ============================================================================ */

  const waterModelCompare: Diagram = {
    type: 'compare',
    title: 'Wasser-Modell vs. elektrischer Stromkreis',
    columns: [
      {
        title: 'Wasserkreislauf',
        items: [
          'Pumpe erzeugt Druckdifferenz',
          'Wassermenge (Liter) fließt durch das Rohr',
          'Durchfluss (Liter pro Sekunde)',
          'Engstelle bremst den Wasserfluss',
        ],
      },
      {
        title: 'Elektrischer Stromkreis',
        items: [
          'Quelle erzeugt Spannung U (Volt)',
          'Elektrische Ladung Q (Coulomb)',
          'Stromstärke I = Q / t (Ampere)',
          'Widerstand R (Ohm) bremst den Strom',
        ],
      },
    ],
  };

  const seriesVsParallelCompare: Diagram = {
    type: 'compare',
    title: 'Reihenschaltung vs. Parallelschaltung',
    columns: [
      {
        title: 'Reihenschaltung',
        items: [
          'Strom I überall gleich: I_ges = I₁ = I₂',
          'Spannung teilt sich auf: U_ges = U₁ + U₂',
          'Gesamtwiderstand wächst: R_ges = R₁ + R₂',
          'Ein Ausfall unterbricht den ganzen Kreis',
        ],
      },
      {
        title: 'Parallelschaltung (Haushalt)',
        items: [
          'Spannung überall gleich: U_ges = U₁ = U₂',
          'Strom teilt sich auf: I_ges = I₁ + I₂',
          'Gesamtwiderstand sinkt: 1/R_ges = 1/R₁ + 1/R₂',
          'Jeder Zweig arbeitet unabhängig weiter',
        ],
      },
    ],
  };

  const bjtVsMosfetCompare: Diagram = {
    type: 'compare',
    title: 'Bipolar-Transistor (NPN-BJT) vs. N-Kanal-MOSFET',
    columns: [
      {
        title: 'NPN-BJT (stromgesteuert)',
        items: [
          'Anschlüsse: Basis (B), Kollektor (C), Emitter (E)',
          'Steuergröße: Basisstrom I_B (ab U_BE ≈ 0,7 V)',
          'Verstärkung: I_C = β · I_B',
          'Braucht zwingend Basis-Vorwiderstand',
        ],
      },
      {
        title: 'N-Kanal-MOSFET (spannungsgesteuert)',
        items: [
          'Anschlüsse: Gate (G), Drain (D), Source (S)',
          'Steuergröße: Gate-Spannung U_GS (fast 0 mA)',
          'Extrem kleiner Durchlasswiderstand R_DS(on)',
          'Braucht Pull-Down-Widerstand gegen offenes Gate',
        ],
      },
    ],
  };

  const transistorSwitchFlow: Diagram = {
    type: 'flow',
    title: 'Transistor als elektronischer Schalter (Steuer- vs. Lastkreis)',
    steps: [
      'Steuersignal (3,3 V / 2 mA)',
      'Gate / Basis ansteuern',
      'Transistor schaltet voll durch',
      'Laststrom (12 V / 1 A) fließt',
      'Masse (GND)',
    ],
  };

  const safetyRulesFlow: Diagram = {
    type: 'flow',
    title: 'Die 5 Sicherheitsregeln der Elektrotechnik (VDE)',
    steps: [
      '1. Freischalten',
      '2. Gegen Wiedereinschalten sichern',
      '3. Spannungsfreiheit feststellen',
      '4. Erden und kurzschließen',
      '5. Nachbarteile abdecken',
    ],
  };

  /* ============================================================================
     STUFE 1: STROM, SPANNUNG, WIDERSTAND & OHMSCHES GESETZ
     ============================================================================ */

  const s1: Stage = {
    id: 'selk-st1',
    name: 'Stufe 1: Strom, Spannung, Widerstand & Ohmsches Gesetz',
    goal: 'Elektrische Ladung, Spannung, Stromstärke, Widerstand, das Ohmsche Gesetz sowie elektrische Leistung, Energie und Stromkosten sicher beherrschen.',
    sheet: `# Elektrotechnik Stufe 1 – Spickzettel

- **Grundgrößen & SI-Einheiten:**
  - **Ladung $Q$:** Coulomb ($\\text{C}$) · $1\\,\\text{A} = 1\\,\\text{C/s}$
  - **Stromstärke $I$:** Ampere ($\\text{A}$) · $I = \\frac{Q}{t}$ (Menge an Ladung pro Sekunde)
  - **Spannung $U$:** Volt ($\\text{V}$) · elektrischer „Antrieb“ (Potenzialdifferenz zwischen zwei Punkten)
  - **Widerstand $R$:** Ohm ($\\Omega$) · bremst den Stromfluss ($R = \\rho \\cdot \\frac{l}{A}$)
- **Stromrichtung:** Elektronen wandern real von **Minus (−) nach Plus (+)**; die **technische Stromrichtung** in Schaltplänen zeigt historisch von **Plus (+) nach Minus (−)**.
- **Ohmsches Gesetz:** $U = R \\cdot I \\iff I = \\frac{U}{R} \\iff R = \\frac{U}{I}$ (gilt für metallische Widerstände bei konstanter Temperatur).
- **Elektrische Leistung $P$ (Watt, $\\text{W}$):**
  - $P = U \\cdot I = I^2 \\cdot R = \\frac{U^2}{R}$
  - Belastbarkeit von Bauteilen beachten (typischer Standardwiderstand: $0{,}25\\,\\text{W}$!).
- **Elektrische Energie $E$ & Stromkosten:**
  - $E = P \\cdot t$ · $1\\,\\text{kWh} = 1.000\\,\\text{Wh} = 3{,}6\\,\\text{MJ}$
  - Kosten = Energie (in kWh) $\\times$ Strompreis (z. B. $0{,}35\\,\\text{€/kWh}$).`,
    lessons: [
      /* ---------- Lektion 1 ---------- */
      {
        id: 'selk-l1',
        title: 'Elektrische Ladung, Spannung (U), Stromstärke (I) & das Wasser-Modell',
        goal: 'Spannung, Stromstärke und Ladung sauber unterscheiden, mit dem Wasser-Modell veranschaulichen und I = Q / t sicher berechnen.',
        set: makeSet('selk-l1-set', now, {
          kind: 'math',
          topic: 'Ladung, Spannung, Stromstärke & Wasser-Modell',
          intro: 'Was genau steckt hinter 5 V und 2 A auf deinem Handy-Ladegerät — und warum „verbraucht“ eine Lampe keinen Strom?',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Erster Blick ins Elektronik-Labor',
            role: 'Elektronik-Einsteiger',
            setting: 'Du willst ein kleines USB-Projekt bauen und liest auf dem Netzteil „5 V · 2,5 A“. Bevor du das erste Kabel steckst, musst du sicher wissen, welche Größe antreibt und welche fließt.',
            goal: 'Spannung, Stromstärke und Ladung trennscharf unterscheiden und erste Ladezeiten berechnen.',
          },
          glossary: [
            { term: 'Elektrische Ladung Q', def: 'Grundlegende physikalische Eigenschaft von Elektronen und Protonen, gemessen in Coulomb (C).', example: '1 A über 10 s transportiert Q = 10 C.' },
            { term: 'Spannung U', def: 'Elektrische Potenzialdifferenz (Antrieb) zwischen zwei Punkten, gemessen in Volt (V).', example: 'Eine volle AA-Batterie liefert ca. 1,5 V.' },
            { term: 'Stromstärke I', def: 'Ladungsmenge pro Sekunde durch einen Leiterquerschnitt: I = Q / t, gemessen in Ampere (A).', example: 'USB-Schnellladung: 2 A bis 3 A.' },
            { term: 'Technische Stromrichtung', def: 'Vereinbarte Pfeilrichtung in Schaltplänen vom Pluspol (+) zum Minuspol (−), entgegengesetzt zur realen Elektronenbewegung.' },
          ],
          hook: {
            title: 'Erst schätzen: Wird Strom in einer Lampe „verbraucht“?',
            text: 'Eine Batterie treibt Strom über ein Kabel zu einer Glühlampe und über ein zweites Kabel zurück zum anderen Pol. Wenn **vor** der Lampe genau **0,5 A** fließen — wie viel Strom fließt auf dem Rückweg **hinter** der Lampe?',
            analogy: 'Denk an eine geschlossene Wassermühle: Das Wasser treibt das Rad an, aber hinter dem Rad fließt genauso viel Wasser im Bach weiter wie davor.',
            check: {
              type: 'choice',
              q: 'Wie groß ist die Stromstärke im Rückkabel hinter der Lampe?',
              options: ['Genau 0,5 A — Ladungen verschwinden nicht', '0 A — der gesamte Strom wurde zu Licht', '0,25 A — die Hälfte bleibt in der Lampe'],
              correct: 0,
              why: 'Ladungen bleiben erhalten! Im geschlossenen Kreis fließt überall exakt derselbe Strom (`0,5 A`). Umgewandelt wird die **elektrische Energie**, nicht die Elektronen.',
            },
          },
          bites: [
            {
              title: 'Ladung $Q$ & Stromstärke $I = Q / t$',
              text: 'In einem Metalldraht sitzen unzählige frei bewegliche Elektronen. Jedes trägt eine winzige **elektrische Ladung $Q$**, gemessen in **Coulomb ($\\text{C}$)**. Setzen sie sich gemeinsam in Bewegung, entsteht elektrischer Strom. Die **Stromstärke $I$** (in **Ampere, $\\text{A}$**) misst, wie viel Ladung pro Sekunde an einer Stelle vorbeifließt: $I = \\frac{Q}{t}$ (umgestellt: $Q = I \\cdot t$). Historisch wurde die **technische Stromrichtung** von **Plus (+) nach Minus (−)** festgelegt — obwohl sich die negativ geladenen Elektronen in Metallen real von **Minus (−) nach Plus (+)** bewegen.',
              analogy: 'Ladung $Q$ ist die Anzahl Liter Wasser, die insgesamt durch ein Rohr strömt; Stromstärke $I$ ist der Durchfluss in Litern pro Sekunde.',
              takeaway: '$1\\,\\text{A} = 1\\,\\text{C/s}$ — Stromstärke misst Fluss pro Zeit; Ladung bleibt im Stromkreis stets erhalten.',
              pitfall: 'Verwechsle niemals technische Stromrichtung (+ → −) und Elektronenfluss (− → +): Alle Schaltpläne, Diodenpfeile und Formeln nutzen die technische Stromrichtung!',
              check: {
                type: 'choice',
                q: 'Durch ein Kabel fließen $Q = 30\\,\\text{C}$ Ladung in $t = 10\\,\\text{s}$. Wie groß ist die Stromstärke $I$?',
                options: ['3 A', '0,33 A', '300 A'],
                correct: 0,
                why: 'Mit $I = Q / t = 30\\,\\text{C} / 10\\,\\text{s} = 3\\,\\text{A}$.',
              },
            },
            {
              title: 'Spannung $U$ & das Wasser-Modell',
              text: 'Ohne Antrieb schaukeln Elektronen im Draht nur ziellos hin und her. Erst eine **elektrische Spannung $U$** (in **Volt, $\\text{V}$**) schafft einen Unterschied an elektrischem Potenzial zwischen zwei Punkten — wie ein Höhen- oder Druckunterschied im Wassersystem. Eine Spannungsquelle (Batterie, Netzteil) „pumpt“ Ladungen auf ein höheres Potenzial, sodass sie durch den angeschlossenen Verbraucher zurückfließen können. Wichtig: **Spannung liegt immer *zwischen* zwei Punkten an**, während **Strom *durch* ein Bauteil fließt**.',
              analogy: 'Eine volle 9-V-Batterie auf dem Tisch hat zwar 9 V Spannung (Druck), aber solange kein Kabel angeschlossen ist, fließt 0 A Strom (geschlossener Wasserhahn).',
              takeaway: 'Spannung $U$ ist die Ursache (Antrieb zwischen zwei Punkten); Strom $I$ ist die Wirkung (Fluss durch den Leiter).',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'An einer unbenutzten Steckdose liegt Spannung (230 V) an, auch wenn kein Gerät eingesteckt ist und kein Strom fließt.',
                answer: true,
                why: 'Genau! Spannung ist der anliegende „Druck“ zwischen den Kontakten — Strom fließt erst, wenn ein Verbraucher den Kreis schließt.',
              },
            },
            {
              title: 'Geschlossener Stromkreis, Leiter & Alltagsspannungen',
              text: 'Damit dauerhaft Strom fließen kann, braucht es zwingend einen **geschlossenen Stromkreis** aus leitfähigen Materialien (z. B. Kupfer, Aluminium — sogenannte **Leiter**). **Isolatoren** wie Kunststoff, Glas oder Gummi lassen praktisch keine Elektronen durch und ummanteln Kabel sicher. Typische Alltagsspannungen reichen von **1,5 V** (AA-Batterie), **5 V** (USB) und **12 V** (Auto-Bordnetz) bis zu **230 V** (Haushaltssteckdose — bereits lebensgefährlich!).',
              analogy: 'Ein offener Lichtschalter schiebt eine Luftlücke (Isolator) in den Kupferweg — sofort stoppt die gesamte Elektronen-Kette.',
              takeaway: 'Kein geschlossener Kreis = kein Stromfluss ($I = 0$). Leiter führen den Strom, Isolatoren schützen uns.',
              contrast: {
                myth: 'Strom kommt nur aus dem Pluspol heraus und verschwindet im Verbraucher.',
                reality: 'Elektronen bewegen sich wie eine geschlossene Fahrradkette gleichzeitig im gesamten Kreis — unterbricht man ihn irgendwo, steht sofort alles still.',
                why: 'Darum braucht jedes Gerät mindestens zwei Leiter (Hin- und Rückleitung).',
              },
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Spannung liefert standardmäßig ein klassischer USB-A-Anschluss?',
                options: ['1,5 V', '5 V', '230 V'],
                correct: 1,
                why: 'Standard-USB arbeitet mit `5 V` Gleichspannung (moderne USB-PD-Netzteile können zusätzlich 9 V, 15 V oder 20 V aushandeln).',
              },
            },
          ],
          figures: [
            {
              caption: 'Das Wasser-Modell macht die drei abstrakten Grundgrößen Spannung, Strom und Widerstand sofort greifbar.',
              diagram: waterModelCompare,
            },
            {
              caption: 'Die vier fundamentalen elektrischen Größen mit Formelzeichen, Einheit und Bedeutung im Überblick.',
              diagram: {
                type: 'table',
                title: 'Basisgrößen der Elektrotechnik',
                headers: ['Größe', 'Symbol', 'Einheit', 'Rolle im Kreis'],
                rows: [
                  ['Ladung', 'Q', 'Coulomb (C)', 'Menge an Ladungsträgern'],
                  ['Spannung', 'U', 'Volt (V)', 'Antrieb / Potenzialdifferenz'],
                  ['Stromstärke', 'I', 'Ampere (A)', 'Fluss pro Zeit (I = Q / t)'],
                  ['Widerstand', 'R', 'Ohm (Ω)', 'Bremse im Leiter'],
                ],
              },
            },
          ],
          example: {
            problem: 'Eine Powerbank lädt ein Smartphone mit konstant $I = 2\\,\\text{A}$ über eine Zeit von $t = 5\\,\\text{Minuten}$. Wie viel elektrische Ladung $Q$ (in Coulomb) fließt in dieser Zeit?',
            steps: [
              'Zeit in die SI-Einheit Sekunden umrechnen: $t = 5 \\cdot 60\\,\\text{s} = 300\\,\\text{s}$.',
              'Formel $I = Q / t$ nach $Q$ umstellen: $Q = I \\cdot t$.',
              'Einsetzen: $Q = 2\\,\\text{A} \\cdot 300\\,\\text{s} = 600\\,\\text{C}$.',
            ],
            answer: 'Es fließen genau `600 C` elektrische Ladung durch das Kabel.',
            checkpoint: {
              afterStep: 0,
              question: 'Warum müssen die 5 Minuten vor dem Multiplizieren in Sekunden umgerechnet werden?',
              options: [
                'Weil 1 Ampere als 1 Coulomb pro Sekunde (C/s) definiert ist',
                'Weil Coulomb immer durch 60 geteilt wird',
                'Weil Stromstärke in Minuten gemessen wird',
              ],
              correct: 0,
              explain: 'SI-Einheiten passen direkt zusammen: $\\text{A} \\cdot \\text{s} = \\text{C}$.',
            },
            whatIf: {
              question: 'Was ändert sich, wenn die Powerbank statt 2 A nur noch 1 A liefert?',
              answer: 'Bei halber Stromstärke halbiert sich die transportierte Ladung in 5 Minuten auf `300 C` — das Laden dauert also doppelt so lange.',
            },
          },
          labs: [
            {
              type: 'formula',
              title: 'Stromstärke I = Q / t erkunden',
              expr: 'Q / t',
              vars: [
                { name: 'Q', label: 'Ladung Q', min: 10, max: 600, step: 10, value: 180, unit: 'C' },
                { name: 't', label: 'Zeit t', min: 5, max: 300, step: 5, value: 60, unit: 's' },
              ],
              plot: 't',
              result: { label: 'Stromstärke I', unit: 'A' },
              ask: 'Verdopple die Zeit t bei gleicher Ladung Q und beobachte, wie sich die Stromstärke I verhält.',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Durch ein Ladekabel fließen $Q = 180\\,\\text{C}$ elektrische Ladung in $t = 60\\,\\text{s}$. Wie groß ist die Stromstärke $I$ in Ampere (A)?',
              answer: { type: 'number', value: '3', tolerance: 0.05 },
              hints: ['Nutze die Grundformel $I = Q / t$.'],
              steps: ['$I = 180\\,\\text{C} / 60\\,\\text{s} = 3\\,\\text{A}$'],
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne Einheiten, Symbole und Wasser-Analogien der richtigen elektrischen Grundgröße zu.',
              groups: ['Spannung U (Antrieb)', 'Stromstärke I (Fluss)', 'Ladung Q (Menge)'],
              items: [
                { text: 'Einheit Volt (V)', group: 0 },
                { text: 'Wasserdruck / Höhenunterschied', group: 0 },
                { text: 'Einheit Ampere (A)', group: 1 },
                { text: 'Liter pro Sekunde im Rohr', group: 1 },
                { text: 'Einheit Coulomb (C)', group: 2 },
                { text: 'Gesamte Wassermenge in Litern', group: 2 },
              ],
              hints: ['Volt = Druck (Spannung), Ampere = Durchfluss pro Zeit (Strom), Coulomb = Menge (Ladung).'],
            },
            {
              type: 'calc',
              level: 2,
              problem: 'Ein USB-C-Netzteil lädt konstant mit $I = 2{,}5\\,\\text{A}$ über $t = 40\\,\\text{s}$. Wie viel Ladung $Q$ (in Coulomb) fließt insgesamt?',
              answer: { type: 'number', value: '100', tolerance: 0.2 },
              hints: ['Stelle $I = Q / t$ um zu $Q = I \\cdot t$.'],
              steps: ['$Q = 2{,}5\\,\\text{A} \\cdot 40\\,\\text{s} = 100\\,\\text{C}$'],
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Finde den physikalischen Denkfehler in dieser Erklärung eines einfachen Lampen-Stromkreises.',
              steps: [
                'Eine 12-V-Batterie ist über zwei Kupferkabel mit einer Glühlampe verbunden.',
                'Im Hin-Kabel fließen 0,4 A in die Lampe hinein.',
                'Da die Lampe den Strom in Licht umwandelt, fließen im Rück-Kabel nur noch 0,1 A zur Batterie zurück.',
              ],
              errorIndex: 2,
              fixes: [
                'Die Stromstärke bleibt im gesamten unverzweigten Kreis gleich (0,4 A hin und 0,4 A zurück) — umgewandelt wird elektrische Energie, nicht Ladung!',
                'Im Rück-Kabel fließt doppelt so viel Strom (0,8 A).',
                'Eine Glühlampe braucht nur ein einziges Kabel ohne Rückleitung.',
              ],
              correctFix: 0,
              hints: ['Bleibt elektrische Ladung im geschlossenen Stromkreis erhalten?'],
            },
            {
              type: 'cloze',
              level: 3,
              prompt: 'Boss-Check: Ergänze die präzisen Aussagen zu Stromrichtung und Stromkreis.',
              text: 'In einem Metalldraht bewegen sich die negativ geladenen Elektronen real vom {{1}} zum Pluspol. In Schaltplänen zeigt die technische Stromrichtung dagegen stets von {{2}} nach Minus. Damit überhaupt Strom fließen kann, muss der Stromkreis vollständig {{3}} sein.',
              gaps: [['Minuspol', 'Minus'], ['Plus', 'Pluspol'], ['geschlossen']],
              distractors: ['Isolator', 'offen', 'Volt'],
              hints: ['Elektronen sind negativ geladen (abgestoßen von Minus); Schaltplanpfeile zeigen von + nach −.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 2 ---------- */
      {
        id: 'selk-l2',
        title: 'Elektrischer Widerstand (R) & das Ohmsche Gesetz (U = R · I)',
        goal: 'Widerstände als Strombremse verstehen, U = R · I sicher umstellen und im Schaltungs-Labor live verifizieren.',
        set: makeSet('selk-l2-set', now, {
          kind: 'math',
          topic: 'Widerstand & Ohmsches Gesetz',
          intro: 'Das wichtigste Gesetz der gesamten Elektrotechnik besteht aus nur drei Buchstaben: U = R · I — probiere es direkt im Schaltungs-Labor aus!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Werkstatt-Eichung mit dem Ohmschen Gesetz',
            role: 'Labor-Techniker',
            setting: 'Auf dem Prüfstand liegt eine 12-V-Reihenschaltung. Du sollst den Stromfluss gezielt auf sichere Werte einstellen, ohne Bauteile zu überlasten.',
            goal: 'Das Ohmsche Gesetz sicher in alle drei Richtungen umstellen und im interaktiven Circuit-Lab live testen.',
          },
          glossary: [
            { term: 'Widerstand R', def: 'Maß dafür, wie stark ein Bauteil den elektrischen Strom bremst; Einheit Ohm (Ω).', example: 'R = 100 Ω lässt bei 12 V genau 120 mA durch.' },
            { term: 'Ohmsches Gesetz', def: 'Proportionaler Zusammenhang zwischen Spannung und Stromstärke: U = R · I.', example: 'Doppelte Spannung bei festem R → doppelter Strom.' },
            { term: 'Spezifischer Widerstand ρ', def: 'Materialkonstante: Kupfer hat extrem kleines ρ (guter Leiter), Konstantan oder Graphit ein deutlich größeres.' },
            { term: 'mA (Milliampere)', def: 'Tausendstel Ampere: 1 mA = 0,001 A, also 1.000 mA = 1 A.', example: '60 mA = 0,06 A.' },
          ],
          bites: [
            {
              title: 'Was bremst den Strom? Widerstand $R$ & Drahtgeometrie',
              text: 'Wenn Elektronen durch einen Leiter wandern, stoßen sie an die Atome des Kristallgitters — genau diese Bremswirkung ist der **elektrische Widerstand $R$** (Einheit **Ohm, $\\Omega$**). Bei einem homogenen Draht gilt $R = \\rho \\cdot \\frac{l}{A}$: Je **länger** der Draht ($l$), desto größer der Widerstand; je **dicker** sein Querschnitt ($A$), desto kleiner der Widerstand (mehr Platz für Elektronen). Außerdem zählt das Material ($\\rho$): Kupfer leitet hervorragend, Edelstahl oder Kohle bremsen deutlich stärker.',
              analogy: 'Ein langes, dünnes Trinkröhrchen leistet viel mehr Widerstand beim Durchpusten als ein kurzes, dickes Rohr.',
              takeaway: 'Längerer Draht → größerer Widerstand; dickerer Draht → kleinerer Widerstand.',
              pitfall: 'In der Praxis werden häufig **kΩ** ($1\\,\\text{k}\\Omega = 1.000\\,\\Omega$) und **mA** ($1\\,\\text{mA} = 0{,}001\\,\\text{A}$) genutzt — beim Rechnen immer sauber in $\\Omega$ und $\\text{A}$ umwandeln!',
              check: {
                type: 'choice',
                q: 'Du ersetzt ein Kupferkabel durch ein **doppelt so dickes** (doppelter Querschnitt $A$) derselben Länge. Was passiert mit dem Widerstand $R$?',
                options: ['Er halbiert sich', 'Er verdoppelt sich', 'Er bleibt exakt gleich'],
                correct: 0,
                why: 'Da $R = \\rho \\cdot l / A$ umgekehrt proportional zum Querschnitt $A$ ist, halbiert doppelte Fläche den Widerstand.',
              },
            },
            {
              title: 'Das Ohmsche Gesetz: $U = R \\cdot I$',
              text: 'Georg Simon Ohm entdeckte die goldene Regel der Elektrotechnik: **$U = R \\cdot I$**. Daraus folgen direkt alle drei Rechenwege: Spannung berechnen ($U = R \\cdot I$), Strom berechnen ($I = \\frac{U}{R}$) und Widerstand bestimmen ($R = \\frac{U}{I}$). Verdoppelst du bei festem Widerstand die Spannung, verdoppelt sich auch der Strom. Öffne direkt das **Schaltungs-Labor** darunter: Mit $U_0 = 12\\,\\text{V}$ sowie $R_1 = 100\\,\\Omega$ und $R_2 = 200\\,\\Omega$ in Reihe ($R_{\\text{ges}} = 300\\,\\Omega$) fließen exakt $I = 12 / 300 = 0{,}040\\,\\text{A} = 40\\,\\text{mA}$!',
              analogy: 'Doppelter Wasserdruck drückt doppelt so viel Wasser durch dieselbe Engstelle — doppelte Engstelle halbiert den Durchfluss.',
              takeaway: 'Merke das Dreieck: $U$ oben, $R$ und $I$ unten → deckst du die gesuchte Größe zu, bleibt die Formel stehen!',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'An einem Widerstand $R = 100\\,\\Omega$ liegt die Spannung $U = 12\\,\\text{V}$. Wie groß ist der Strom $I$?',
                options: ['120 mA (0,12 A)', '1,2 A', '8,3 mA'],
                correct: 0,
                why: '$I = U / R = 12\\,\\text{V} / 100\\,\\Omega = 0{,}12\\,\\text{A} = 120\\,\\text{mA}$.',
              },
            },
            {
              title: 'Ohmsche vs. Nicht-Ohmsche Bauteile',
              text: 'Das Ohmsche Gesetz gilt streng genommen dann, wenn der Widerstand $R$ bei steigender Spannung **konstant** bleibt — die $I$-$U$-Kennlinie ist dann eine **Gerade durch den Ursprung** (typisch für Metallschicht- und Kohleschicht-Widerstände bei konstanter Temperatur). Bei einer **Glühlampe** dagegen erhitzt sich der Wolframdraht stark, sodass sein Widerstand bei höherer Spannung ansteigt (Kaltleiter). Und bei einer **LED oder Diode** fließt erst ab einer bestimmten Schwellenspannung überhaupt nennenswert Strom — ihre Kennlinie ist stark gekrümmt!',
              analogy: 'Ein Ohmscher Widerstand ist wie eine feste Autobahn-Maut pro Kilometer; eine Glühlampe wird umso enger, je heißer sie läuft.',
              takeaway: 'Konstantes $R$ = gerade $I$-$U$-Kennlinie durch (0|0); Glühlampen und Halbleiter sind nicht-ohmsch.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Eine steilere gerade $I$-$U$-Kennlinie (mehr Strom $I$ pro Volt $U$) gehört zu einem **kleineren** elektrischen Widerstand $R$.',
                answer: true,
                why: 'Genau! Die Steigung im $I(U)$-Diagramm ist $1/R$: Kleinerer Widerstand lässt bei gleicher Spannung mehr Strom durch.',
              },
            },
          ],
          figures: [
            {
              caption: 'I-U-Kennlinien zweier Ohmscher Widerstände: Je kleiner R, desto steiler steigt der Strom I mit der Spannung U.',
              diagram: {
                type: 'plot',
                title: 'Ohmsches Gesetz: Strom I(U) in mA',
                x: { label: 'Spannung U (V)', min: 0, max: 12 },
                y: { label: 'Strom I (mA)', min: 0, max: 140 },
                functions: [
                  { label: 'R = 100 Ω', expr: '10 * x' },
                  { label: 'R = 200 Ω', expr: '5 * x' },
                ],
                points: [{ x: 12, label: '12 V → 120 mA' }],
              },
            },
            {
              caption: 'Abgrenzung zwischen linearen (Ohmschen) Widerständen und nichtlinearen Bauteilen.',
              diagram: {
                type: 'compare',
                title: 'Ohmscher Widerstand vs. Nicht-Ohmscher Verbraucher',
                columns: [
                  {
                    title: 'Ohmscher Widerstand',
                    items: ['R bleibt konstant (bei fester Temperatur)', 'I-U-Kennlinie ist eine Gerade durch 0', 'Beispiel: Metallschicht-Widerstand'],
                  },
                  {
                    title: 'Nicht-Ohmscher Verbraucher',
                    items: ['R ändert sich mit Temperatur oder Spannung', 'I-U-Kennlinie ist gekrümmt', 'Beispiel: Glühlampe (heiß), Diode / LED'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Durch einen Widerstand fließt bei $U = 9\\,\\text{V}$ ein Strom von $I = 30\\,\\text{mA}$. Berechne den Widerstandswert $R$ in Ohm.',
            steps: [
              'Stromstärke sauber in Ampere umrechnen: $I = 30\\,\\text{mA} = 0{,}03\\,\\text{A}$.',
              'Ohmsches Gesetz nach $R$ umstellen: $R = \\frac{U}{I}$.',
              'Einsetzen: $R = \\frac{9\\,\\text{V}}{0{,}03\\,\\text{A}} = 300\\,\\Omega$.',
            ],
            answer: 'Der Widerstand beträgt exakt `300 Ω`.',
          },
          labs: [
            {
              type: 'circuit',
              preset: 'series',
              mode: 'dc',
              voltage: 12,
              resistance: 100,
              ask: 'Teste das Ohmsche Gesetz live: Stelle im Schaltungs-Labor U₀, R1 und R2 ein und prüfe, wann genau I_ges = 60 mA (0,06 A) fließen (z. B. U₀ = 12 V, R1 = 100 Ω, R2 = 100 Ω).',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'An einem Widerstand $R = 240\\,\\Omega$ liegt eine Spannung von $U = 12\\,\\text{V}$. Wie groß ist der Strom $I$ in **Milliampere (mA)**?',
              answer: { type: 'number', value: '50', tolerance: 0.5 },
              hints: ['Rechne zuerst $I = U / R$ in Ampere und multipliziere dann mit `1.000` für mA.'],
              steps: ['$I = 12 / 240 = 0{,}05\\,\\text{A} = 50\\,\\text{mA}$'],
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Regle Spannung `U` und Widerstand `R` so ein, dass exakt der Zielstrom **I = 60 mA** fließt!',
              expr: 'U / R * 1000',
              vars: [
                { name: 'U', label: 'Spannung U', min: 2, max: 24, step: 1, init: 12, unit: 'V' },
                { name: 'R', label: 'Widerstand R', min: 50, max: 600, step: 10, init: 300, unit: 'Ω' },
              ],
              result: { label: 'Strom I', unit: 'mA' },
              plot: { xVar: 'R' },
              goal: { kind: 'target', value: 60, tolerance: 3, claim: 'Stelle 60 mA ein (±3 mA).' },
              predictFirst: {
                q: 'Bei $U = 12\\,\\text{V}$ und $R = 300\\,\\Omega$ fließen $40\\,\\text{mA}$. In welche Richtung musst du $R$ verschieben, um auf $60\\,\\text{mA}$ zu kommen?',
                options: ['R verkleinern (auf 200 Ω)', 'R vergrößern (auf 450 Ω)', 'R ändert den Strom nicht'],
                correct: 0,
              },
              hints: ['Bei $U = 12\\,\\text{V}$ ergibt $R = 200\\,\\Omega$ genau $12 / 200 = 0{,}06\\,\\text{A} = 60\\,\\text{mA}$.'],
              explain: 'Nach $I = U / R$ braucht mehr Strom bei gleicher Spannung einen kleineren Widerstand ($R = 12 / 0{,}06 = 200\\,\\Omega$).',
            },
            {
              type: 'calc',
              level: 2,
              problem: 'Durch einen kleinen Heizdraht fließen bei $U = 9\\,\\text{V}$ genau $I = 0{,}5\\,\\text{A}$. Wie groß ist sein Widerstand $R$ in Ohm ($\\Omega$)?',
              answer: { type: 'number', value: '18', tolerance: 0.1 },
              hints: ['Nutze $R = U / I$.'],
              steps: ['$R = 9\\,\\text{V} / 0{,}5\\,\\text{A} = 18\\,\\Omega$'],
            },
            {
              type: 'multi',
              level: 2,
              prompt: 'Welche Aussagen zum elektrischen Widerstand eines Metalldrahts sind richtig?',
              options: [
                'Ein doppelt so langer Draht hat (bei gleichem Querschnitt) den doppelten Widerstand',
                'Ein dickerer Draht (größerer Querschnitt) hat einen kleineren Widerstand',
                'Kupfer hat einen kleineren spezifischen Widerstand als Gummi',
                'Ein längerer Draht lässt immer mehr Strom durch',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe $R = \\rho \\cdot l / A$: $l$ steht im Zähler, $A$ im Nenner.'],
            },
            {
              type: 'calc',
              level: 3,
              problem: 'Boss-Aufgabe: Ein Widerstand mit $R = 150\\,\\Omega$ darf höchstens von $I = 80\\,\\text{mA}$ ($0{,}08\\,\\text{A}$) durchflossen werden. Wie hoch darf die anliegende Spannung $U$ (in Volt) maximal sein?',
              answer: { type: 'number', value: '12', tolerance: 0.1 },
              hints: ['Rechne $80\\,\\text{mA} = 0{,}08\\,\\text{A}$ und nutze $U = R \\cdot I$.'],
              steps: ['$U = 150\\,\\Omega \\cdot 0{,}08\\,\\text{A} = 12\\,\\text{V}$'],
            },
          ],
        }),
      },

      /* ---------- Lektion 3 ---------- */
      {
        id: 'selk-l3',
        title: 'Elektrische Leistung (P = U · I), Energie (Wh/kWh) & Stromkosten im Haushalt',
        goal: 'Leistung mit P = U·I, I²·R und U²/R berechnen, kWh und Stromkosten abschätzen und Bauteile vor Überhitzung schützen.',
        set: makeSet('selk-l3-set', now, {
          kind: 'math',
          topic: 'Elektrische Leistung, Energie & Stromkosten',
          intro: 'Warum wird ein dünner Widerstand bei zu hohem Strom glühend heiß, und wie viel kostet dich ein Dauerläufer-Router wirklich im Jahr?',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Energie- & Wärmecheck im Haushalt und Labor',
            role: 'Energie- & Elektronik-Berater',
            setting: 'Du prüfst gleichzeitig eine Elektronik-Platine auf Bauteil-Überhitzung (0,25-W-Grenze) und entlarvst versteckte Stromfresser auf der Stromrechnung.',
            goal: 'Leistung, Energie in kWh und Jahreskosten sicher berechnen und thermische Überlast verhindern.',
          },
          glossary: [
            { term: 'Elektrische Leistung P', def: 'Umgewandelte Energie pro Sekunde: P = U · I, gemessen in Watt (W).', example: '230 V · 10 A = 2.300 W (Wasserkocher).' },
            { term: 'Kilowattstunde (kWh)', def: 'Alltagseinheit für elektrische Energie: 1 kWh = 1.000 W über 1 Stunde (= 3,6 MJ).', example: '1 kWh kostet im Haushalt typischerweise ca. 0,30–0,40 €.' },
            { term: 'Verlustleistung (P = I²·R)', def: 'Leistung, die an einem Widerstand als Wärme frei wird; sie wächst quadratisch mit dem Strom!' },
            { term: 'Nennbelastbarkeit', def: 'Maximale Dauerleistung, die ein Bauteil (z. B. 0,25-W-Widerstand) abführen kann, ohne Schaden zu nehmen.' },
          ],
          bites: [
            {
              title: 'Elektrische Leistung: $P = U \\cdot I$, $I^2 \\cdot R$ und $U^2 / R$',
              text: 'Die **elektrische Leistung $P$** (in **Watt, $\\text{W}$**) gibt an, wie viel Energie pro Sekunde in Licht, Bewegung oder Wärme umgewandelt wird: **$P = U \\cdot I$**. Setzt man das Ohmsche Gesetz ($U = R \\cdot I$ bzw. $I = U / R$) ein, entstehen zwei extrem nützliche Varianten: **$P = I^2 \\cdot R$** und **$P = \\frac{U^2}{R}$**. Beachte das Quadrat bei $I^2$: Verdoppelt sich der Strom durch einen Widerstand oder ein Kabel, **vervierfacht** sich die entstehende Wärme!',
              analogy: 'Wie bei einem Wasserfall: Die Leistung hängt von Fallhöhe (Spannung $U$) **und** Wassermenge pro Sekunde (Strom $I$) ab.',
              takeaway: '$P = U \\cdot I = I^2 \\cdot R = U^2 / R$ — doppelter Strom erzeugt die vierfache Wärme am selben Widerstand!',
              pitfall: 'Ein Standard-Steckbrett-Widerstand verträgt meist nur **$0{,}25\\,\\text{W}$** ($\\frac{1}{4}\\,\\text{W}$). Schon $12\\,\\text{V}$ an $100\\,\\Omega$ erzeugen $P = 12^2 / 100 = 1{,}44\\,\\text{W}$ — fast 6-mal zu viel (er beginnt zu rauchen)!',
              check: {
                type: 'choice',
                q: 'Durch einen Widerstand fließt plötzlich der **doppelte** Strom $I$. Auf das Wievielfache steigt seine Wärmeleistung $P = I^2 \\cdot R$?',
                options: ['2-fach', '4-fach', '8-fach'],
                correct: 1,
                why: 'Wegen des Quadrats in $P = I^2 \\cdot R$ gilt: $(2I)^2 \\cdot R = 4 \\cdot I^2 \\cdot R$.',
              },
            },
            {
              title: 'Leistung vs. Energie: Watt (W) und Kilowattstunde (kWh)',
              text: '**Leistung $P$** (in W oder kW) ist ein Momentanwert (wie das Tempo auf dem Tacho). **Energie $E$** (in Joule $\\text{J} = \\text{W}\\cdot\\text{s}$ oder alltagsnah in **Wattstunden $\\text{Wh}$ / Kilowattstunden $\\text{kWh}$**) misst den gesamten Verbrauch über die Zeit: **$E = P \\cdot t$**. Ein 2.000-W-Wasserkocher ($2\\,\\text{kW}$) verbraucht in 3 Minuten ($0{,}05\\,\\text{h}$) nur $0{,}1\\,\\text{kWh}$ — ein 10-W-Router im 24/7-Dauerbetrieb dagegen $87{,}6\\,\\text{kWh}$ pro Jahr!',
              analogy: 'Watt entspricht „Liter pro Stunde“, Kilowattstunden entsprechen den tatsächlich getankten „Litern im Tank“.',
              takeaway: 'Energie = Leistung × Zeit ($E = P \\cdot t$). Hohe Leistung über kurze Zeit kann günstiger sein als kleine Dauerlast!',
              contrast: {
                myth: 'Der 2.200-W-Wasserkocher ist der größte Kostentreiber auf der Stromrechnung.',
                reality: 'Er läuft nur wenige Minuten am Tag. Kleine 24/7-Dauerverbraucher (Router, alte Kühlschränke, Standby) summieren sich über 8.760 Jahresstunden oft deutlich stärker!',
                why: 'Auf der Rechnung steht immer Arbeit $E = P \\cdot t$ in kWh, niemals nur die Wattzahl $P$.',
              },
              figure: 0,
              check: {
                type: 'choice',
                q: 'Ein Heizlüfter mit $P = 1.500\\,\\text{W}$ ($1{,}5\\,\\text{kW}$) läuft exakt $2\\,\\text{Stunden}$. Wie viel Energie verbraucht er?',
                options: ['3 kWh', '0,75 kWh', '3.000 kWh'],
                correct: 0,
                why: '$E = 1{,}5\\,\\text{kW} \\cdot 2\\,\\text{h} = 3\\,\\text{kWh}$.',
              },
            },
            {
              title: 'Stromkosten kalkulieren & Steckdosen-Limit kennen',
              text: 'Für die Stromkosten multiplizierst du einfach die Kilowattstunden mit dem Tarif (z. B. $0{,}35\\,\\text{€/kWh}$): $\\text{Kosten} = \\frac{P\\text{ (in W)}}{1.000} \\cdot t\\text{ (in h)} \\cdot \\text{Preis}$. Eine nützliche Faustregel für 24/7-Geräte: **1 Watt Dauerlast ≈ 8,76 kWh/Jahr ≈ 3 € pro Jahr** (bei 35 ct/kWh). Gleichzeitig gilt im Haushalt das Sicherheitslimit pro Stromkreis: Bei $230\\,\\text{V}$ und $16\\,\\text{A}$ Sicherung beträgt die maximale Gesamtleistung $P_{\\max} = 230 \\cdot 16 = 3.680\\,\\text{W}$!',
              analogy: 'Die 1-Watt-Dauerlast-Regel (ca. 3 €/Jahr) ist dein Schnell-Taschenrechner im Kopf gegen Standby-Stromfresser.',
              takeaway: 'Stromkosten = $E\\text{ (kWh)} \\cdot \\text{ct/kWh}$; ein typischer 16-A-Haushaltskreis trägt maximal $3.680\\,\\text{W}$.',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Eine 10-W-LED-Lampe und ein 2.000-W-Wasserkocher lassen sich problemlos gleichzeitig an einer 3.680-W-Steckdose betreiben.',
                answer: true,
                why: 'Zusammen sind es `2.010 W`, also deutlich unter dem 16-A-Limit von `3.680 W` (kritisch wird es erst bei zwei Großheizgeräten wie Wasserkocher + Föhn gleichzeitig!).',
              },
            },
          ],
          figures: [
            {
              caption: 'Typische Leistungsaufnahme alltäglicher Geräte in Watt (W) — Heizgeräte liegen ganz oben.',
              diagram: {
                type: 'bars',
                title: 'Typische elektrische Leistung im Haushalt',
                unit: 'W',
                bars: [
                  { label: 'LED-Lampe', value: 10 },
                  { label: 'Laptop-Netzteil', value: 65 },
                  { label: 'Gaming-PC', value: 400 },
                  { label: 'Föhn', value: 1800 },
                  { label: 'Wasserkocher', value: 2200 },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein moderner Kühlschrank benötigt im Jahresschnitt dauerhaft $P = 20\\,\\text{W}$ (8.760 Stunden/Jahr). Berechne Jahresverbrauch (kWh) und Stromkosten bei $0{,}35\\,\\text{€/kWh}$.',
            steps: [
              'Leistung in kW umrechnen: $P = 20\\,\\text{W} = 0{,}02\\,\\text{kW}$.',
              'Jahresenergie: $E = 0{,}02\\,\\text{kW} \\cdot 8.760\\,\\text{h} = 175{,}2\\,\\text{kWh}$.',
              'Jahreskosten: $175{,}2\\,\\text{kWh} \\cdot 0{,}35\\,\\text{€/kWh} \\approx 61{,}32\\,\\text{€}$.',
            ],
            answer: 'Der Kühlschrank verbraucht `175,2 kWh` und kostet etwa `61,32 €` im Jahr.',
          },
          labs: [
            {
              type: 'formula',
              title: 'Jahres-Stromkosten-Rechner (€/Jahr)',
              expr: 'P / 1000 * h * 365 * c',
              vars: [
                { name: 'P', label: 'Leistung P', min: 1, max: 2500, step: 5, value: 10, unit: 'W' },
                { name: 'h', label: 'Stunden / Tag', min: 0.5, max: 24, step: 0.5, value: 24, unit: 'h' },
                { name: 'c', label: 'Strompreis', min: 0.2, max: 0.6, step: 0.01, value: 0.35, unit: '€/kWh' },
              ],
              plot: 'h',
              result: { label: 'Kosten pro Jahr', unit: '€' },
              ask: 'Vergleiche einen 10-W-Router (24 h/Tag) mit einem 2.000-W-Wasserkocher (0,5 h/Tag)!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Ein Laptop-Netzteil liefert $U = 20\\,\\text{V}$ bei einem Strom von $I = 3{,}25\\,\\text{A}$. Wie hoch ist die abgegebene Leistung $P$ in Watt (W)?',
              answer: { type: 'number', value: '65', tolerance: 0.2 },
              hints: ['Nutze $P = U \\cdot I$.'],
              steps: ['$P = 20\\,\\text{V} \\cdot 3{,}25\\,\\text{A} = 65\\,\\text{W}$'],
            },
            {
              type: 'tune',
              afterBite: 0,
              level: 2,
              prompt: 'Hitzeschutz-Mission: Ein Standardwiderstand darf höchstens **0,25 W** verheizen! Regle Strom `I` oder Widerstand `R` so herunter, dass die Verlustleistung $P = I^2 \\cdot R$ sicher **unter 0,25 W** fällt.',
              expr: 'I * I * R',
              vars: [
                { name: 'I', label: 'Strom I', min: 0.01, max: 0.1, step: 0.005, init: 0.08, unit: 'A' },
                { name: 'R', label: 'Widerstand R', min: 40, max: 400, step: 10, init: 100, unit: 'Ω' },
              ],
              result: { label: 'Wärmeleistung P', unit: 'W' },
              plot: { xVar: 'I' },
              goal: { kind: 'below', value: 0.25, claim: 'Bringe die Verlustleistung unter 0,25 W!' },
              predictFirst: {
                q: 'Am Start ($I = 0{,}08\\,\\text{A}$, $R = 100\\,\\Omega$) liegt $P$ bei $0{,}64\\,\\text{W}$. Welcher Regler senkt $P$ besonders drastisch?',
                options: ['Strom I verkleinern (wirkt quadratisch!)', 'Widerstand R vergrößern', 'Beide erhöhen'],
                correct: 0,
              },
              hints: ['Senkst du `I` von `0,08 A` auf `0,04 A`, fällt $P$ auf ein Viertel (`0,16 W`)!'],
              explain: 'In $P = I^2 \\cdot R$ wirkt der Strom quadratisch: Halber Strom bedeutet nur noch ein Viertel der Wärme.',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Ein Gaming-PC zieht $P = 400\\,\\text{W}$ und läuft $t = 5\\,\\text{Stunden}$. Wie viele **Kilowattstunden (kWh)** verbraucht er?',
              answer: { type: 'number', value: '2', tolerance: 0.05 },
              hints: ['Rechne $400\\,\\text{W} = 0{,}4\\,\\text{kW}$ und multipliziere mit $5\\,\\text{h}$.'],
              steps: ['$E = 0{,}4\\,\\text{kW} \\cdot 5\\,\\text{h} = 2\\,\\text{kWh}$'],
            },
            {
              type: 'estimate',
              afterBite: 2,
              level: 2,
              prompt: 'Ein WLAN-Router läuft das ganze Jahr durch ($24\\,\\text{h/Tag} \\cdot 365 = 8.760\\,\\text{h}$) mit $P = 10\\,\\text{W}$. Wie viel Euro kostet er pro Jahr bei $0{,}35\\,\\text{€/kWh}$?',
              min: 5,
              max: 80,
              step: 1,
              unit: '€',
              answer: 31,
              tolerance: 4,
              hints: ['Faustregel: 1 W Dauerlast ≈ 3 €/Jahr → bei 10 W also rund `30 €` (exakt $87{,}6 \\cdot 0{,}35 = 30{,}66\\,\\text{€}$).'],
              explain: '$0{,}01\\,\\text{kW} \\cdot 8.760\\,\\text{h} = 87{,}6\\,\\text{kWh}$; mal $0{,}35\\,\\text{€}$ ergibt `30,66 €`.',
            },
            {
              type: 'calc',
              level: 3,
              problem: 'Boss-Check: Ein Widerstand $R = 100\\,\\Omega$ wird direkt an $U = 10\\,\\text{V}$ angeschlossen. Wie viel Watt Leistung $P = U^2 / R$ muss er aushalten (reicht ein 0,25-W-Typ?)?',
              answer: { type: 'number', value: '1', tolerance: 0.05 },
              hints: ['Nutze $P = U^2 / R = 10^2 / 100$.'],
              steps: ['$P = 100 / 100 = 1\\,\\text{W}$ (ein 0,25-W-Widerstand würde überhitzen — nötig ist mindestens ein 2-W-Typ!)'],
            },
          ],
        }),
      },
    ],
    test: makeSet('selk-st1-test', now, {
      kind: 'math',
      topic: 'Stufentest 1: Strom, Spannung, Widerstand & Leistung',
      intro: 'Beweise, dass du Ladung, Ohmsches Gesetz, elektrische Leistung und Energie sicher im Griff hast.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Durch einen Leiter fließen $Q = 240\\,\\text{C}$ in $t = 80\\,\\text{s}$. Wie groß ist die Stromstärke $I$ in Ampere (A)?',
          answer: { type: 'number', value: '3', tolerance: 0.05 },
          hints: ['$I = Q / t$'],
          steps: ['$240 / 80 = 3\\,\\text{A}$'],
        },
        {
          type: 'calc',
          problem: 'An einem Widerstand $R = 400\\,\\Omega$ liegt $U = 24\\,\\text{V}$. Wie groß ist der Strom $I$ in **mA**?',
          answer: { type: 'number', value: '60', tolerance: 0.5 },
          hints: ['$I = U / R$ in A, dann mal `1.000`.'],
          steps: ['$24 / 400 = 0{,}06\\,\\text{A} = 60\\,\\text{mA}$'],
        },
        {
          type: 'calc',
          problem: 'Ein Wasserkocher arbeitet an $U = 230\\,\\text{V}$ mit $I = 10\\,\\text{A}$ für $t = 0{,}5\\,\\text{h}$ (Gesamtlaufzeit einer Woche). Wie viele **kWh** verbraucht er?',
          answer: { type: 'number', value: '1.15', tolerance: 0.03 },
          hints: ['Erst $P = U \\cdot I$ in kW, dann mal $0{,}5\\,\\text{h}$.'],
          steps: ['$P = 2.300\\,\\text{W} = 2{,}3\\,\\text{kW}$; $E = 2{,}3 \\cdot 0{,}5 = 1{,}15\\,\\text{kWh}$'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Formel bzw. Aussage der passenden Größe zu.',
          groups: ['Spannung U (V)', 'Widerstand R (Ω)', 'Leistung P (W)'],
          items: [
            { text: 'U = R · I', group: 0 },
            { text: 'Potenzialdifferenz zwischen zwei Punkten', group: 0 },
            { text: 'R = U / I', group: 1 },
            { text: 'Wächst mit Drahtlänge l', group: 1 },
            { text: 'P = I² · R', group: 2 },
            { text: 'Bestimmt Wärmeentwicklung pro Sekunde', group: 2 },
          ],
          hints: ['Prüfe Formelzeichen links vom Gleichheitszeichen und physikalische Bedeutung.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Bauteil-Auswahl für eine 12-V-Schaltung.',
          steps: [
            'Ein Bastler legt 12 V direkt an einen 100-Ω-Widerstand.',
            'Nach dem Ohmschen Gesetz fließt ein Strom von I = 12 V / 100 Ω = 0,12 A (120 mA).',
            'Weil 0,12 A sehr wenig klingen, reicht ein normaler 0,25-W-Widerstand problemlos aus.',
          ],
          errorIndex: 2,
          fixes: [
            'Die Leistung beträgt $P = U \\cdot I = 12 \\cdot 0{,}12 = 1{,}44\\,\\text{W}$ — fast 6-mal höher als $0{,}25\\,\\text{W}$! Der Widerstand überhitzt.',
            'Bei 12 V an 100 Ω fließen 1.200 A.',
            'Widerstände erzeugen grundsätzlich keine Wärme.',
          ],
          correctFix: 0,
          hints: ['Berechne $P = U \\cdot I$ und vergleiche mit $0{,}25\\,\\text{W}$.'],
        },
      ],
    }),
    project: {
      title: 'Praxisprojekt Stufe 1: Leistungs- & Kosten-Audit für Küche und Werkbank',
      brief: 'Prüfe eine Küchen-Mehrfachsteckdose (230 V, maximal 16 A = 3.680 W) für drei Geräte gleichzeitig (Wasserkocher 2.200 W, Toaster 900 W, Kaffeemaschine 1.100 W) und berechne zusätzlich einen geeigneten Lastwiderstand für ein 12-V-Netzteil.',
      steps: [
        'Addiere die Leistungen der drei Küchengeräte, berechne den Gesamtstrom $I = P / U$ bei 230 V und begründe, welche Kombinationen das 16-A-Limit überschreiten.',
        'Berechne die jährlichen Stromkosten eines 15-W-Dauerverbrauchers (24 h/Tag, 365 Tage) bei $0{,}35\\,\\text{€/kWh}$.',
        'Für einen 12-V-Test willst du genau $I = 100\\,\\text{mA}$ ziehen: Berechne den nötigen Widerstand $R$ und die mindestens erforderliche Belastbarkeit $P$ in Watt.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Summenleistung (4.200 W), Strom (18,26 A > 16 A) und sichere Geräte-Kombinationen', points: 4 },
        { criterion: 'Korrekte Berechnung der Jahresenergie (131,4 kWh) und Jahreskosten (~46 €)', points: 3 },
        { criterion: 'Korrekter Widerstand (120 Ω) und richtige Leistungsdimensionierung (1,2 W → mind. 2-W-Typ)', points: 3 },
      ],
      solution: `1. **Steckdosen-Check (230 V / 16 A → max. 3.680 W):**
   - Alle drei zusammen: $2.200 + 900 + 1.100 = 4.200\\,\\text{W}$ → $I = 4.200 / 230 \\approx 18{,}26\\,\\text{A} > 16\\,\\text{A}$ (Überlast!).
   - Sicher gleichzeitig: Wasserkocher + Toaster ($3.100\\,\\text{W}$, $13{,}5\\,\\text{A}$) ODER Wasserkocher + Kaffeemaschine ($3.300\\,\\text{W}$, $14{,}3\\,\\text{A}$) ODER Toaster + Kaffeemaschine ($2.000\\,\\text{W}$, $8{,}7\\,\\text{A}$).
2. **Dauerverbraucher (15 W, 8.760 h/Jahr):**
   - $E = 0{,}015\\,\\text{kW} \\cdot 8.760\\,\\text{h} = 131{,}4\\,\\text{kWh}$ → Kosten $\\approx 131{,}4 \\cdot 0{,}35\\,\\text{€} = 45{,}99\\,\\text{€}$/Jahr.
3. **12-V-Prüfwiderstand für 100 mA (0,1 A):**
   - $R = U / I = 12\\,\\text{V} / 0{,}1\\,\\text{A} = 120\\,\\Omega$.
   - $P = U \\cdot I = 12 \\cdot 0{,}1 = 1{,}2\\,\\text{W}$ → ein 0,25-W-Widerstand würde verbrennen; nötig ist mindestens ein **2-W-Leistungswiderstand**.`,
    },
  };

  /* ============================================================================
     STUFE 2: SCHALTUNGEN, SPANNUNGSTEILER & KIRCHHOFF
     ============================================================================ */

  const s2: Stage = {
    id: 'selk-st2',
    name: 'Stufe 2: Schaltungen, Spannungsteiler & Kirchhoff',
    goal: 'Reihen-, Parallel- und gemischte Schaltungen im Schaltungs-Labor analysieren, Spannungsteiler berechnen und die Kirchhoffschen Regeln anwenden.',
    sheet: `# Elektrotechnik Stufe 2 – Spickzettel

- **Reihenschaltung:**
  - Ein einziger Strompfad → **$I_{\\text{ges}} = I_1 = I_2$**
  - Gesamtwiderstand: **$R_{\\text{ges}} = R_1 + R_2 + \\dots$**
  - Spannungsaufteilung: **$U_{\\text{ges}} = U_1 + U_2$**, am größeren Widerstand fällt die größere Spannung ab ($\\frac{U_1}{U_2} = \\frac{R_1}{R_2}$).
- **Parallelschaltung (Standard im Haushalt):**
  - Jeder Zweig liegt an voller Spannung → **$U_{\\text{ges}} = U_1 = U_2$**
  - Stromaufteilung: **$I_{\\text{ges}} = I_1 + I_2$** (kleinerer Widerstand zieht größeren Strom!)
  - Gesamtwiderstand: **$\\frac{1}{R_{\\text{ges}}} = \\frac{1}{R_1} + \\frac{1}{R_2}$** · für 2 Widerstände **$R_{\\text{ges}} = \\frac{R_1 \\cdot R_2}{R_1 + R_2}$** · bei $n$ gleichen Widerständen **$R_{\\text{ges}} = \\frac{R}{n}$**.
  - Merke: $R_{\\text{ges}}$ ist immer **kleiner** als der kleinste Einzelwiderstand!
- **Kirchhoffsche Regeln:**
  - **1. Knotenregel (KCL):** $\\sum I_{\\text{zu}} = \\sum I_{\\text{ab}}$ (Ladungserhaltung an jeder Verzweigung).
  - **2. Maschenregel (KVL):** $\\sum U = 0$ in jeder geschlossenen Schleife ($U_0 = U_1 + U_2 + \\dots$).
- **Unbelasteter Spannungsteiler:** **$U_{\\text{out}} = U_0 \\cdot \\frac{R_2}{R_1 + R_2}$** (unter Last $R_L \\parallel R_2$ bricht $U_{\\text{out}}$ etwas ein!).`,
    lessons: [
      /* ---------- Lektion 4 ---------- */
      {
        id: 'selk-l4',
        title: 'Reihenschaltung: Gesamtwiderstand & Spannungsabfall',
        goal: 'Reihenschaltungen im Circuit-Lab erforschen, Gesamtwiderstand und Teilspannungen exakt berechnen und typische Denkfehler aufspüren.',
        set: makeSet('selk-l4-set', now, {
          kind: 'math',
          topic: 'Reihenschaltung & Spannungsabfall',
          intro: 'Wenn eine einzige Lampe in einer alten Lichterkette durchbrennt, wird es komplett dunkel — warum eigentlich, und wie teilen sich zwei Widerstände die Spannung?',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Prüfstand: Zwei Lampen hintereinander',
            role: 'Schaltungs-Entwickler',
            setting: 'Im Labor hängen zwei unterschiedliche Lampen (100 Ω und 200 Ω) hintereinander an 12 V. Du misst, warum eine doppelt so viel Spannung abbekommt wie die andere.',
            goal: 'Gesamtwiderstand, Strom und Spannungsabfälle jeder Reihenschaltung exakt vorhersagen.',
          },
          glossary: [
            { term: 'Reihenschaltung', def: 'Schaltung ohne Verzweigungen: Alle Bauteile liegen nacheinander im selben Strompfad.' },
            { term: 'Spannungsabfall', def: 'Die Teilspannung U_k = R_k · I, die über einem einzelnen Bauteil abfällt.' },
            { term: 'Gesamtwiderstand R_ges', def: 'Ersatzwiderstand einer Schaltung aus Sicht der Quelle; in Reihe gilt R_ges = R₁ + R₂ + …' },
          ],
          bites: [
            {
              title: 'Ein einziger Weg: Überall derselbe Strom $I$',
              text: 'In einer **Reihenschaltung** liegen alle Bauteile (z. B. Widerstände $R_1$ und $R_2$ in Ohm, $\\Omega$) wie Perlen auf einer Schnur hintereinander. Da es keine Verzweigung gibt, muss jedes Elektron nacheinander durch jedes Bauteil: **$I_{\\text{ges}} = I_1 = I_2$**. Öffnest du den Schalter $S_1$ oder fällt eine einzelne Lampe aus, ist der ganze Weg unterbrochen — sofort fällt der Strom überall auf **0 A**!',
              analogy: 'Wie eine einspurige Baustelle: Alle Autos fahren mit demselben Durchsatz hintereinander — blockiert ein Fahrzeug die Spur, steht die gesamte Kolonne.',
              takeaway: 'In einer Reihenschaltung ist die Stromstärke $I$ an jeder Stelle exakt gleich groß.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'In einer Reihenschaltung aus $R_1 = 100\\,\\Omega$ und $R_2 = 200\\,\\Omega$ fließt durch $R_1$ ein doppelt so großer Strom wie durch $R_2$.',
                answer: false,
                why: 'Falsch! Es gibt nur einen einzigen Weg — durch beide Widerstände fließt derselbe Strom $I$.',
              },
            },
            {
              title: 'Widerstände addieren sich: $R_{\\text{ges}} = R_1 + R_2$',
              text: 'Weil der Strom nacheinander durch jede Engstelle muss, addieren sich alle Einzelwiderstände einfach zum **Gesamtwiderstand**: **$R_{\\text{ges}} = R_1 + R_2 + \\dots$** Je mehr Bauteile du in Reihe hängst, desto größer wird $R_{\\text{ges}}$ und desto **kleiner** wird der Strom $I = U_0 / R_{\\text{ges}}$. Prüfe es direkt im **Schaltungs-Labor**: Bei $U_0 = 12\\,\\text{V}$, $R_1 = 100\\,\\Omega$ und $R_2 = 200\\,\\Omega$ gilt $R_{\\text{ges}} = 300\\,\\Omega$ und $I = 12 / 300 = 40\\,\\text{mA}$!',
              analogy: 'Zwei enge Rohrstücke hintereinander bremsen das Wasser doppelt so stark wie eines allein.',
              takeaway: 'In Reihe addieren sich Widerstände: $R_{\\text{ges}} = R_1 + R_2$. Mehr Widerstände in Reihe → weniger Strom.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Du schaltest $R_1 = 100\\,\\Omega$ und $R_2 = 200\\,\\Omega$ in Reihe an $U_0 = 12\\,\\text{V}$. Welcher Strom fließt?',
                options: ['40 mA', '120 mA', '180 mA'],
                correct: 0,
                why: '$R_{\\text{ges}} = 100 + 200 = 300\\,\\Omega$, also $I = 12\\,\\text{V} / 300\\,\\Omega = 0{,}04\\,\\text{A} = 40\\,\\text{mA}$.',
              },
            },
            {
              title: 'Spannungsabfall: Der größere Widerstand bekommt mehr Volt',
              text: 'Die Quellspannung $U_0$ teilt sich auf die Bauteile auf: **$U_0 = U_1 + U_2$**. Da $I$ überall gleich ist, gilt nach dem Ohmschen Gesetz $U_1 = R_1 \\cdot I$ und $U_2 = R_2 \\cdot I$. Das bedeutet: **Am größeren Widerstand fällt die größere Spannung ab!** Im Labor mit $100\\,\\Omega$ und $200\\,\\Omega$ an $12\\,\\text{V}$ teilt sich die Spannung exakt im Verhältnis 1:2 → $U_1 = 4{,}0\\,\\text{V}$ und $U_2 = 8{,}0\\,\\text{V}$ ($4 + 8 = 12\\,\\text{V}$).',
              analogy: 'Auf einer Wanderung mit zwei steilen Stufen verbrauchst du für die doppelt so hohe Stufe auch doppelt so viel Höhenmeter (Spannung).',
              takeaway: 'Spannungen in Reihe addieren sich zur Quellspannung ($U_0 = U_1 + U_2$) und sind proportional zu den Widerständen.',
              pitfall: 'Schalte niemals verschieden große Verbraucher einfach in Reihe an 230 V — der hochohmigere bekäme viel zu viel Spannung ab, der andere zu wenig!',
              check: {
                type: 'choice',
                q: 'In einer Reihenschaltung an $12\\,\\text{V}$ gilt $R_1 = 100\\,\\Omega$ und $R_2 = 200\\,\\Omega$. Wie viel Spannung fällt an $R_2$ ab?',
                options: ['4 V', '6 V', '8 V'],
                correct: 2,
                why: '$R_2$ macht zwei Drittel des Gesamtwiderstands ($200 / 300$) aus → zwei Drittel von $12\\,\\text{V} = 8\\,\\text{V}$ ($I = 40\\,\\text{mA} \\cdot 200\\,\\Omega = 8\\,\\text{V}$).',
              },
            },
          ],
          figures: [
            {
              caption: 'Unverzweigter Strompfad einer Reihenschaltung: Überall fließt derselbe Strom I, die Spannungen addieren sich.',
              diagram: {
                type: 'flow',
                title: 'Reihenschaltung (U₀ = U₁ + U₂, I überall gleich)',
                steps: [
                  'Quelle U₀ (12 V)',
                  'Schalter S1 (zu)',
                  'R1 = 100 Ω (U₁ = 4 V)',
                  'R2 = 200 Ω (U₂ = 8 V)',
                  'Masse GND (0 V)',
                ],
              },
            },
          ],
          example: {
            problem: 'Zwei Widerstände $R_1 = 80\\,\\Omega$ und $R_2 = 120\\,\\Omega$ liegen in Reihe an $U_0 = 10\\,\\text{V}$. Berechne $R_{\\text{ges}}$, $I$, $U_1$ und $U_2$.',
            steps: [
              'Gesamtwiderstand: $R_{\\text{ges}} = 80 + 120 = 200\\,\\Omega$.',
              'Stromstärke: $I = U_0 / R_{\\text{ges}} = 10\\,\\text{V} / 200\\,\\Omega = 0{,}05\\,\\text{A} = 50\\,\\text{mA}$.',
              'Teilspannungen: $U_1 = 80 \\cdot 0{,}05 = 4{,}0\\,\\text{V}$ und $U_2 = 120 \\cdot 0{,}05 = 6{,}0\\,\\text{V}$.',
              'Probe: $U_1 + U_2 = 4{,}0 + 6{,}0 = 10{,}0\\,\\text{V} = U_0$ ✓',
            ],
            answer: '$R_{\\text{ges}} = 200\\,\\Omega$, $I = 50\\,\\text{mA}$, $U_1 = 4\\,\\text{V}$, $U_2 = 6\\,\\text{V}$.',
          },
          labs: [
            {
              type: 'circuit',
              preset: 'series',
              mode: 'dc',
              voltage: 12,
              resistance: 100,
              ask: 'Klicke im Schaltungs-Labor erst auf R1 (100 Ω) und dann auf R2 (200 Ω): Prüfe U₁ = 4,0 V, U₂ = 8,0 V und öffne danach Schalter S1!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Zwei Widerstände $R_1 = 150\\,\\Omega$ und $R_2 = 250\\,\\Omega$ sind in Reihe an $U_0 = 12\\,\\text{V}$ geschaltet. Wie groß ist der Gesamtwiderstand $R_{\\text{ges}}$ in Ohm ($\\Omega$)?',
              answer: { type: 'number', value: '400', tolerance: 0.5 },
              hints: ['In der Reihenschaltung werden alle Widerstände addiert: $R_{\\text{ges}} = R_1 + R_2$.'],
              steps: ['$R_{\\text{ges}} = 150 + 250 = 400\\,\\Omega$'],
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 2,
              problem: 'Bei derselben Schaltung ($R_1 = 150\\,\\Omega$, $R_2 = 250\\,\\Omega$, $U_0 = 12\\,\\text{V}$): Welche Spannung $U_2$ (in Volt) fällt an $R_2$ ab?',
              answer: { type: 'number', value: '7.5', tolerance: 0.1 },
              hints: ['Berechne zuerst $I = 12 / 400 = 0{,}03\\,\\text{A}$ und dann $U_2 = R_2 \\cdot I$.'],
              steps: ['$I = 12 / 400 = 0{,}03\\,\\text{A}$; $U_2 = 250 \\cdot 0{,}03 = 7{,}5\\,\\text{V}$'],
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Finde den Fehler in dieser Auswertung einer Reihenschaltung.',
              steps: [
                'Zwei Lampen mit R₁ = 100 Ω und R₂ = 200 Ω hängen in Reihe an 12 V.',
                'Der Gesamtwiderstand beträgt R_ges = 300 Ω, also startet ein Strom von 40 mA aus der Quelle.',
                'Nach der ersten Lampe (R₁) ist bereits ein Drittel des Stroms verbraucht, sodass durch R₂ nur noch 26,7 mA fließen.',
              ],
              errorIndex: 2,
              fixes: [
                'In einer Reihenschaltung fließt durch beide Lampen exakt derselbe Strom (40 mA) — aufgeteilt wird die Spannung (4 V an R₁, 8 V an R₂), nicht der Strom!',
                'Der Gesamtwiderstand beträgt 66,7 Ω statt 300 Ω.',
                'An beiden Lampen liegen jeweils volle 12 V an.',
              ],
              correctFix: 0,
              hints: ['Was teilt sich in einer Reihenschaltung auf — Strom oder Spannung?'],
            },
            {
              type: 'multi',
              level: 2,
              prompt: 'Welche Aussagen treffen auf jede unverzweigte Reihenschaltung zu?',
              options: [
                'Durch jedes Bauteil fließt dieselbe Stromstärke I',
                'Die Summe aller Teilspannungen ergibt die Quellspannung U₀',
                'Ein zusätzlicher Widerstand in Reihe verkleinert den Gesamtstrom',
                'Fällt ein Bauteil aus (Unterbrechung), leuchten die anderen heller weiter',
              ],
              correct: [0, 1, 2],
              hints: ['Denk an die alte Weihnachts-Lichterkette: Ein Defekt unterbricht den einzigen Pfad.'],
            },
            {
              type: 'calc',
              level: 3,
              problem: 'Boss-Aufgabe: Drei identische Widerstände liegen in Reihe an $U_0 = 18\\,\\text{V}$. Es fließt ein Strom von $I = 50\\,\\text{mA}$ ($0{,}05\\,\\text{A}$). Wie groß ist ein einzelner Widerstand $R$ in Ohm ($\\Omega$)?',
              answer: { type: 'number', value: '120', tolerance: 0.5 },
              hints: ['Ermittle erst $R_{\\text{ges}} = U_0 / I$ und teile dann durch `3`.'],
              steps: ['$R_{\\text{ges}} = 18 / 0{,}05 = 360\\,\\Omega$; ein Widerstand: $360 / 3 = 120\\,\\Omega$.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 5 ---------- */
      {
        id: 'selk-l5',
        title: 'Parallelschaltung: Stromaufteilung & warum Steckdosen parallel hängen',
        goal: 'Parallelschaltungen im Circuit-Lab testen, Ersatzwiderstand und Zweigströme berechnen und die Haushalts-Verdrahtung verstehen.',
        set: makeSet('selk-l5-set', now, {
          kind: 'math',
          topic: 'Parallelschaltung & Stromaufteilung',
          intro: 'Warum brennt im Wohnzimmer das Licht ruhig weiter, wenn du den Toaster aussteckst — und warum sinkt der Gesamtwiderstand, wenn du noch ein Gerät anschließt?',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Das Geheimnis der Mehrfachsteckdose',
            role: 'Haus-Elektriker',
            setting: 'Jede Steckdose im Haus liefert 230 V — aber schließt man zu viele Geräte parallel an, fliegt die Sicherung raus. Im Parallel-Labor deckst du auf, warum!',
            goal: 'Zweigströme und Ersatzwiderstand von Parallelschaltungen sicher berechnen.',
          },
          glossary: [
            { term: 'Parallelschaltung', def: 'Alle Bauteile liegen direkt an denselben zwei Knoten und erhalten dieselbe Spannung U.' },
            { term: 'Zweigstrom', def: 'Der Teilstrom I_k = U / R_k, der durch einen einzelnen Parallelzweig fließt.' },
            { term: 'Leitwert G', def: 'Kehrwert des Widerstands (G = 1/R in Siemens, S); bei Parallelschaltung addieren sich die Leitwerte: G_ges = G₁ + G₂.' },
          ],
          hook: {
            title: 'Erst schätzen: Zwei 120-Ω-Lampen parallel — größer oder kleiner als 120 Ω?',
            text: 'Eine einzelne Lampe hat $R_1 = 120\\,\\Omega$. Jetzt schaltest du eine zweite identische Lampe ($R_2 = 120\\,\\Omega$) **parallel** dazu an dieselbe 12-V-Quelle. Wie groß ist der neue Gesamtwiderstand $R_{\\text{ges}}$?',
            analogy: 'Öffnest du an der Supermarkt-Kasse eine zweite identische Kasse parallel zur ersten, fließt doppelt so viel Kundschaft durch — der „Stau-Widerstand“ halbiert sich!',
            check: {
              type: 'choice',
              q: 'Welchen Gesamtwiderstand haben zwei parallele 120-Ω-Lampen?',
              options: ['60 Ω (halb so groß)', '120 Ω (gleich groß)', '240 Ω (doppelt so groß)'],
              correct: 0,
              why: 'Zwei parallele Wege lassen doppelt so viel Strom durch → halber Gesamtwiderstand: $120 / 2 = 60\\,\\Omega$!',
            },
          },
          bites: [
            {
              title: 'Gleiche Spannung an jedem Zweig: Warum Steckdosen parallel liegen',
              text: 'In einer **Parallelschaltung** ist jeder Verbraucher direkt mit Plus und Minus der Quelle verbunden. Deshalb liegt an jedem Zweig exakt dieselbe volle Quellspannung an: **$U_{\\text{ges}} = U_1 = U_2$**. Schaltest du einen Zweig ab (z. B. Schalter $S_2$ öffnen oder Lampe defekt), bleibt die Spannung im anderen Zweig völlig unberührt — genau deshalb sind alle Lampen und Steckdosen im Haus parallel verdrahtet!',
              analogy: 'Wie Wasserhähne im Haus: Jeder hängt an derselben Hauptdruckleitung und lässt sich unabhängig auf- und zudrehen.',
              takeaway: 'In der Parallelschaltung ist die Spannung $U$ an allen Zweigen gleich; jeder Zweig arbeitet unabhängig.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Schaltet man in einer Parallelschaltung an einer idealen 12-V-Quelle einen Zweig ab, erlischt auch die andere Lampe.',
                answer: false,
                why: 'Nein! Der andere Zweig liegt weiterhin an vollen 12 V und leuchtet unverändert weiter.',
              },
            },
            {
              title: 'Strom teilt sich auf: Kleinerer Widerstand zieht mehr Strom',
              text: 'Jeder Zweig zieht seinen eigenen Strom nach dem Ohmschen Gesetz: $I_1 = U_0 / R_1$ und $I_2 = U_0 / R_2$. An der Verzweigung addieren sich beide zum Gesamtstrom: **$I_{\\text{ges}} = I_1 + I_2$**. Dabei gilt: **Der kleinere Widerstand zieht den größeren Strom** (Strom bevorzugt den leichteren Weg!). Prüfe das im **Schaltungs-Labor**: Bei $12\\,\\text{V}$ zieht $R_1 = 120\\,\\Omega$ exakt $100\\,\\text{mA}$, während $R_2 = 240\\,\\Omega$ genau $50\\,\\text{mA}$ zieht → $I_{\\text{ges}} = 150\\,\\text{mA}$!',
              analogy: 'Von zwei parallelen Autobahnen (4-spurig vs. 2-spurig) trägt die breitere Spur mit geringerem Widerstand doppelt so viele Autos.',
              takeaway: '$I_{\\text{ges}} = I_1 + I_2$ — je kleiner der Zweigwiderstand, desto größer sein Teilstrom.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'An $12\\,\\text{V}$ liegen $R_1 = 120\\,\\Omega$ und $R_2 = 240\\,\\Omega$ parallel. Wie groß ist der Gesamtstrom $I_{\\text{ges}}$?',
                options: ['50 mA', '100 mA', '150 mA'],
                correct: 2,
                why: '$I_1 = 12/120 = 100\\,\\text{mA}$, $I_2 = 12/240 = 50\\,\\text{mA}$ → $I_{\\text{ges}} = 100 + 50 = 150\\,\\text{mA}$.',
              },
            },
            {
              title: 'Ersatzwiderstand $R_{\\text{ges}}$: Immer kleiner als der kleinste Zweig!',
              text: 'Jeder zusätzliche Parallelzweig eröffnet dem Strom einen weiteren Weg — darum **sinkt** der Gesamtwiderstand! Die allgemeine Kehrwert-Formel lautet **$\\frac{1}{R_{\\text{ges}}} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\dots$**. Für genau zwei Widerstände gilt die schnelle Produkt-durch-Summe-Formel: **$R_{\\text{ges}} = \\frac{R_1 \\cdot R_2}{R_1 + R_2}$**. Und für $n$ **gleiche** Widerstände $R$ einfach **$R_{\\text{ges}} = \\frac{R}{n}$**. Mit jedem Gerät an der Mehrfachsteckdose sinkt $R_{\\text{ges}}$, der Gesamtstrom steigt — bis bei $> 16\\,\\text{A}$ die Sicherung abschaltet!',
              analogy: 'Jede zusätzlich geöffnete Supermarkt-Kasse senkt den Gesamt-Stauwiderstand unter den einer einzelnen Kasse.',
              takeaway: 'Merke die Schnell-Probe: $R_{\\text{ges}}$ einer Parallelschaltung muss **immer kleiner** sein als der kleinste Einzelwiderstand!',
              pitfall: 'Häufigster Rechenfehler: Man rechnet $\\frac{1}{R_1} + \\frac{1}{R_2}$ aus und vergisst am Ende den **Kehrwert** zu bilden!',
              check: {
                type: 'choice',
                q: 'Welche Größe hat $R_{\\text{ges}}$ bei $R_1 = 60\\,\\Omega$ parallel zu $R_2 = 30\\,\\Omega$?',
                options: ['20 Ω', '45 Ω', '90 Ω'],
                correct: 0,
                why: '$R_{\\text{ges}} = (60 \\cdot 30) / (60 + 30) = 1.800 / 90 = 20\\,\\Omega$ (kleiner als der kleinste Zweig 30 Ω!).',
              },
            },
          ],
          figures: [
            {
              caption: 'Direkter Vergleich der Gesetze von Reihen- und Parallelschaltung.',
              diagram: seriesVsParallelCompare,
            },
          ],
          example: {
            problem: 'Berechne $R_{\\text{ges}}$, $I_1$, $I_2$ und $I_{\\text{ges}}$ für $R_1 = 120\\,\\Omega$ und $R_2 = 240\\,\\Omega$ parallel an $U_0 = 12\\,\\text{V}$ (exakt die Startwerte des Labors!).',
            steps: [
              'Produkt-durch-Summe: $R_{\\text{ges}} = \\frac{120 \\cdot 240}{120 + 240} = \\frac{28.800}{360} = 80\\,\\Omega$ (kleiner als 120 Ω ✓).',
              'Zweigströme: $I_1 = 12 / 120 = 0{,}10\\,\\text{A} = 100\\,\\text{mA}$; $I_2 = 12 / 240 = 0{,}05\\,\\text{A} = 50\\,\\text{mA}$.',
              'Gesamtstrom: $I_{\\text{ges}} = 100 + 50 = 150\\,\\text{mA}$ (Probe: $12\\,\\text{V} / 80\\,\\Omega = 0{,}15\\,\\text{A} = 150\\,\\text{mA}$ ✓).',
            ],
            answer: '$R_{\\text{ges}} = 80\\,\\Omega$, $I_1 = 100\\,\\text{mA}$, $I_2 = 50\\,\\text{mA}$, $I_{\\text{ges}} = 150\\,\\text{mA}$.',
          },
          labs: [
            {
              type: 'circuit',
              preset: 'parallel',
              mode: 'dc',
              voltage: 12,
              resistance: 120,
              ask: 'Öffne im Parallel-Labor erst Schalter S2 (Zweig B) und beobachte L1! Stelle danach R2 auf 120 Ω und prüfe R_ges = 60 Ω sowie I_ges = 200 mA.',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 2,
              level: 1,
              problem: 'Zwei Widerstände $R_1 = 120\\,\\Omega$ und $R_2 = 240\\,\\Omega$ sind parallel geschaltet. Wie groß ist der Gesamtwiderstand $R_{\\text{ges}}$ in Ohm ($\\Omega$)?',
              answer: { type: 'number', value: '80', tolerance: 0.5 },
              hints: ['Nutze $R_{\\text{ges}} = (R_1 \\cdot R_2) / (R_1 + R_2)$.'],
              steps: ['$R_{\\text{ges}} = (120 \\cdot 240) / (120 + 240) = 28.800 / 360 = 80\\,\\Omega$'],
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Dieselben beiden Zweige ($R_1 = 120\\,\\Omega$, $R_2 = 240\\,\\Omega$) liegen parallel an $U_0 = 12\\,\\text{V}$. Wie groß ist der Gesamtstrom $I_{\\text{ges}}$ in **mA**?',
              answer: { type: 'number', value: '150', tolerance: 1 },
              hints: ['Berechne $I_1 = 12 / 120$ und $I_2 = 12 / 240$ und addiere beide (in mA).'],
              steps: ['$I_1 = 100\\,\\text{mA}$, $I_2 = 50\\,\\text{mA}$ → $I_{\\text{ges}} = 150\\,\\text{mA}$'],
            },
            {
              type: 'classify',
              level: 2,
              prompt: 'Ordne jede Eigenschaft eindeutig der Reihenschaltung oder der Parallelschaltung zu.',
              groups: ['Reihenschaltung', 'Parallelschaltung'],
              items: [
                { text: 'Durch jedes Bauteil fließt derselbe Strom I', group: 0 },
                { text: 'Gesamtwiderstand wächst mit jedem Bauteil', group: 0 },
                { text: 'Alte Weihnachts-Lichterkette (alle aus bei 1 Defekt)', group: 0 },
                { text: 'Jeder Zweig liegt an der vollen Quellspannung U₀', group: 1 },
                { text: 'Gesamtwiderstand ist kleiner als der kleinste Einzelwiderstand', group: 1 },
                { text: 'Steckdosen und Deckenlampen im Haushalt', group: 1 },
              ],
              hints: ['Frage dich jeweils: Gleicher Strom (Reihe) oder gleiche Spannung (Parallel)?'],
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Finde den Denkfehler in dieser Erklärung zur überlasteten Mehrfachsteckdose.',
              steps: [
                'Alle Steckplätze einer Mehrfachsteckdose sind parallel an 230 V angeschlossen.',
                'Du steckst nacheinander Wasserkocher, Toaster und Föhn ein.',
                'Durch die zusätzlichen Geräte wird der Gesamtwiderstand immer größer, sodass die Sicherung wegen Überspannung auslöst.',
              ],
              errorIndex: 2,
              fixes: [
                'Durch jedes weitere Parallelgerät **sinkt** der Gesamtwiderstand, sodass der **Gesamtstrom** immer weiter steigt — bis die Sicherung bei Überstrom (> 16 A) auslöst!',
                'Die Steckplätze einer Mehrfachsteckdose sind in Reihe geschaltet.',
                'Die Netzspannung verdoppelt sich mit jedem eingesteckten Gerät.',
              ],
              correctFix: 0,
              hints: ['Steigt oder sinkt $R_{\\text{ges}}$, wenn du weitere Parallelzweige hinzufügst?'],
            },
            {
              type: 'calc',
              level: 3,
              problem: 'Boss-Aufgabe: Drei identische Widerstände von je $R = 90\\,\\Omega$ liegen parallel zueinander. Wie groß ist der Gesamtwiderstand $R_{\\text{ges}}$ in Ohm ($\\Omega$)?',
              answer: { type: 'number', value: '30', tolerance: 0.2 },
              hints: ['Bei $n$ gleichen Parallelwiderständen gilt $R_{\\text{ges}} = R / n$.'],
              steps: ['$R_{\\text{ges}} = 90\\,\\Omega / 3 = 30\\,\\Omega$'],
            },
          ],
        }),
      },

      /* ---------- Lektion 6 ---------- */
      {
        id: 'selk-l6',
        title: 'Spannungsteiler, gemischte Netzwerke & die Kirchhoffschen Regeln',
        goal: 'Knoten- und Maschenregel anwenden, unbelastete vs. belastete Spannungsteiler sowie gemischte Schaltungen im Circuit-Lab meistern.',
        set: makeSet('selk-l6-set', now, {
          kind: 'math',
          topic: 'Spannungsteiler, gemischte Netze & Kirchhoff',
          intro: 'Wie machst du aus 12 V sauber 4 V für einen Sensor — und wie löst du Netzwerke, die Reihe und Parallel kombinieren?',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Netzwerk-Analyse mit Kirchhoff & Doppel-Labor',
            role: 'Schaltungs-Ingenieur',
            setting: 'Du hast zwei Prüfstände vor dir: einen Spannungsteiler mit zuschaltbarer Last-Lampe und ein gemischtes Netzwerk aus Vorwiderstand und zwei parallelen Lampen.',
            goal: 'Knotenregel (KCL), Maschenregel (KVL), Spannungsteiler-Formel und schrittweise Netzwerk-Vereinfachung sicher beherrschen.',
          },
          glossary: [
            { term: 'Knotenregel (KCL)', def: '1. Kirchhoffsche Regel: Die Summe aller in einen Knoten hineinfließenden Ströme ist gleich der Summe aller herausfließenden Ströme.' },
            { term: 'Maschenregel (KVL)', def: '2. Kirchhoffsche Regel: In jeder geschlossenen Leiterschleife (Masche) addieren sich alle Spannungen zu 0 (U₀ = U₁ + U₂ + …).' },
            { term: 'Spannungsteiler', def: 'Zwei Widerstände R₁ und R₂ in Reihe mit Mittelabgriff OUT: U_out = U₀ · R₂ / (R₁ + R₂).' },
            { term: 'Belasteter Spannungsteiler', def: 'Wird eine Last R_L parallel zu R₂ angeschlossen, sinkt der untere Ersatzwiderstand und U_out bricht etwas ein.' },
          ],
          bites: [
            {
              title: '1. Kirchhoffsche Regel (Knotenregel / KCL)',
              text: 'An jeder Leitungsverzweigung — einem **Knoten** — können weder Elektronen entstehen noch verschwinden. Deshalb gilt die **Knotenregel (KCL)**: **$\\sum I_{\\text{zu}} = \\sum I_{\\text{ab}}$**. Fließen zum Beispiel $100\\,\\text{mA}$ in Knoten `N3` hinein und $60\\,\\text{mA}$ über Zweig A heraus, müssen zwingend exakt $40\\,\\text{mA}$ über Zweig B abfließen!',
              analogy: 'Wie bei einer Flussgabelung: Das Wasser, das oberhalb der Insel ankommt, muss exakt der Summe der beiden Flussarme entsprechen.',
              takeaway: 'An jedem Knoten gilt: Summe hinein = Summe heraus ($\\sum I_{\\text{zu}} = \\sum I_{\\text{ab}}$).',
              check: {
                type: 'choice',
                q: 'In einen Knoten fließen $I_1 = 90\\,\\text{mA}$ hinein. Zwei Zweige führen heraus; einer misst $I_2 = 35\\,\\text{mA}$. Wie groß ist $I_3$?',
                options: ['55 mA', '125 mA', '35 mA'],
                correct: 0,
                why: 'Nach der Knotenregel gilt $90 = 35 + I_3 \\implies I_3 = 55\\,\\text{mA}$.',
              },
            },
            {
              title: '2. Kirchhoffsche Regel (Maschenregel) & der Spannungsteiler',
              text: 'Läufst du einmal rundherum durch eine geschlossene Schleife (**Masche**), landest du wieder auf demselben Potenzial: **$U_0 - U_1 - U_2 = 0$** (also $U_0 = U_1 + U_2$). Genau das nutzt der **Spannungsteiler**: Zwei Widerstände $R_1$ (oben) und $R_2$ (unten) teilen $U_0$ am Mittelabgriff `OUT` im Verhältnis **$U_{\\text{out}} = U_0 \\cdot \\frac{R_2}{R_1 + R_2}$**. Probiere das erste **Schaltungs-Labor (Spannungsteiler)** aus: Mit $R_1 = 100\\,\\Omega$, $R_2 = 100\\,\\Omega$ und offenem $S_1$ liegen exakt **$6{,}0\\,\\text{V}$** an `OUT`. Schließt du den Last-Schalter $S_1$ ($R_L = 200\\,\\Omega$ parallel zu $R_2$), sinkt $R_{2\\parallel L}$ auf $66{,}7\\,\\Omega$ — und $U_{\\text{out}}$ bricht auf **$4{,}8\\,\\text{V}$** ein!',
              analogy: 'Ein Spannungsteiler ohne Last ist wie ein ruhiger Wasserturm; zapfst du kräftig Wasser ab (Last $R_L$), fällt der Druck am Abgriff ab.',
              takeaway: 'Unbelastet: $U_{\\text{out}} = U_0 \\cdot \\frac{R_2}{R_1 + R_2}$. Für stabile Spannung unter Last muss $R_L \\gg R_2$ sein!',
              pitfall: 'Spannungsteiler eignen sich prima für Messsignale und Sensoren (winziger Strom), aber **nicht** als Netzteil für stromhungrige Motoren oder Lampen!',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Bei einem unbelasteten Spannungsteiler an $U_0 = 12\\,\\text{V}$ gilt $R_1 = 100\\,\\Omega$ und $R_2 = 100\\,\\Omega$. Wie groß ist $U_{\\text{out}}$?',
                options: ['4 V', '6 V', '12 V'],
                correct: 1,
                why: '$U_{\\text{out}} = 12 \\cdot \\frac{100}{100 + 100} = 12 \\cdot 0{,}5 = 6\\,\\text{V}$.',
              },
            },
            {
              title: 'Gemischte Netzwerke Schritt für Schritt knacken',
              text: 'In echten Schaltungen treten Reihe und Parallel kombiniert auf — wie im zweiten **Schaltungs-Labor (Gemischte Schaltung)**: Ein Vorwiderstand $R_1 = 60\\,\\Omega$ liegt in Reihe mit zwei parallelen Lampen $R_2 = 120\\,\\Omega$ und $R_3 = 120\\,\\Omega$. Die Lösungsstrategie klappt immer: (1) Zuerst die Parallelgruppe zusammenfassen ($R_{23} = 120 / 2 = 60\\,\\Omega$), (2) dann die Reihensumme bilden ($R_{\\text{ges}} = 60 + 60 = 120\\,\\Omega$), (3) Gesamtstrom berechnen ($I_{\\text{ges}} = 12 / 120 = 100\\,\\text{mA}$) und (4) rückwärts Teilspannungen & Zweigströme via Kirchhoff prüfen ($U_{R1} = 6\\,\\text{V}$, $U_{L1} = U_{L2} = 6\\,\\text{V}$, $I_{L1} = I_{L2} = 50\\,\\text{mA}$)!',
              analogy: 'Wie beim Ausklammern in Mathe: Erst die innere Klammer (Parallelgruppe) zusammenfassen, dann die äußere Reihe addieren.',
              takeaway: 'Von innen nach außen zusammenfassen → $I_{\\text{ges}}$ bestimmen → rückwärts mit Knoten- & Maschenregel alle Teilwerte finden!',
              figure: 0,
              labIndex: 1,
              check: {
                type: 'tf',
                statement: 'Öffnet man in der gemischten Schaltung ($R_1$ in Reihe zu $L_1 \\parallel L_2$) den Schalter von $L_2$, steigt die Spannung an $L_1$ und $L_1$ leuchtet heller.',
                answer: true,
                why: 'Genau! Ohne $L_2$ steigt der Ersatzwiderstand unten von $60\\,\\Omega$ auf $120\\,\\Omega$ — dadurch fällt weniger Spannung an $R_1$ ab und $L_1$ bekommt statt $6\\,\\text{V}$ plötzlich $8\\,\\text{V}$!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 4-Schritte-Methode löst jedes gemischte Widerstandsnetzwerk systematisch.',
              diagram: {
                type: 'flow',
                title: 'Rezept für gemischte Netzwerke',
                steps: [
                  '1. Parallelgruppen zu R_p zusammenfassen',
                  '2. Reihensumme R_ges bilden',
                  '3. Gesamtstrom I_ges = U₀ / R_ges',
                  '4. Teilspannungen & Zweigströme prüfen (KVL/KCL)',
                ],
              },
            },
          ],
          example: {
            problem: 'Gegeben ist ein unbelasteter Spannungsteiler mit $U_0 = 12\\,\\text{V}$. Du möchtest am Ausgang `OUT` genau $U_{\\text{out}} = 4\\,\\text{V}$ erhalten und wählst $R_2 = 100\\,\\Omega$. Wie groß muss $R_1$ sein?',
            steps: [
              'Nach der Maschenregel muss an $R_1$ der Rest abfallen: $U_1 = U_0 - U_{\\text{out}} = 12 - 4 = 8\\,\\text{V}$.',
              'Das Verhältnis der Spannungen ist $U_1 : U_2 = 8 : 4 = 2 : 1$.',
              'Also muss auch $R_1 : R_2 = 2 : 1$ sein → $R_1 = 2 \\cdot 100\\,\\Omega = 200\\,\\Omega$.',
              'Probe: $U_{\\text{out}} = 12 \\cdot \\frac{100}{200 + 100} = 12 \\cdot \\frac{1}{3} = 4{,}0\\,\\text{V}$ ✓',
            ],
            answer: 'Mit `R1 = 200 Ω` und `R2 = 100 Ω` erhältst du exakt `4,0 V` (probiere es im Labor!).',
          },
          labs: [
            {
              type: 'circuit',
              preset: 'divider',
              mode: 'divider',
              voltage: 12,
              resistance: 100,
              ask: 'Spannungsteiler-Labor: Stelle zuerst R1 = 200 Ω (bei R2 = 100 Ω) ein für U_out = 4,0 V. Schließe danach Last-Schalter S1 und beobachte den Spannungseinbruch!',
            },
            {
              type: 'circuit',
              preset: 'mixed',
              mode: 'dc',
              voltage: 12,
              resistance: 60,
              ask: 'Gemischtes Labor: Prüfe die Kirchhoff-Bilanz im Live-Anzeigefeld und öffne dann Zweigschalter S2 — warum leuchtet Lampe L1 plötzlich heller?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Ein unbelasteter Spannungsteiler hängt an $U_0 = 12\\,\\text{V}$ mit $R_1 = 200\\,\\Omega$ und $R_2 = 100\\,\\Omega$. Wie groß ist die Ausgangsspannung $U_{\\text{out}}$ in Volt (V)?',
              answer: { type: 'number', value: '4', tolerance: 0.05 },
              hints: ['Nutze $U_{\\text{out}} = U_0 \\cdot R_2 / (R_1 + R_2)$.'],
              steps: ['$U_{\\text{out}} = 12 \\cdot 100 / (200 + 100) = 12 / 3 = 4\\,\\text{V}$'],
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Knotenregel (KCL): In einen Knoten fließen $I_1 = 120\\,\\text{mA}$ und $I_2 = 80\\,\\text{mA}$ hinein. Ein Zweig führt $I_3 = 50\\,\\text{mA}$ heraus. Wie groß ist der Strom $I_4$ (in mA) im zweiten abgehenden Zweig?',
              answer: { type: 'number', value: '150', tolerance: 0.5 },
              hints: ['$\\sum I_{\\text{zu}} = \\sum I_{\\text{ab}} \\implies 120 + 80 = 50 + I_4$.'],
              steps: ['$I_4 = 120 + 80 - 50 = 150\\,\\text{mA}$'],
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 2,
              problem: 'Gemischte Schaltung (wie im Labor): $R_1 = 60\\,\\Omega$ liegt in Reihe mit zwei parallelen Lampen $R_2 = 120\\,\\Omega$ und $R_3 = 120\\,\\Omega$. Wie groß ist $R_{\\text{ges}}$ in Ohm ($\\Omega$)?',
              answer: { type: 'number', value: '120', tolerance: 0.5 },
              hints: ['Erst $R_2 \\parallel R_3 = 120 / 2 = 60\\,\\Omega$, dann plus $R_1$.'],
              steps: ['$R_{23} = 60\\,\\Omega$; $R_{\\text{ges}} = 60 + 60 = 120\\,\\Omega$'],
            },
            {
              type: 'multi',
              level: 2,
              prompt: 'Was passiert im Spannungsteiler ($R_1 = 100\\,\\Omega$, $R_2 = 100\\,\\Omega$, $U_0 = 12\\,\\text{V}$), wenn du eine Last-Lampe $R_L = 200\\,\\Omega$ parallel zu $R_2$ zuschaltest?',
              options: [
                'Der Ersatzwiderstand im unteren Zweig sinkt von 100 Ω auf 66,7 Ω',
                'Die Ausgangsspannung U_out sinkt unter 6 V (auf 4,8 V)',
                'Der Gesamtstrom durch R₁ steigt an',
                'Die Ausgangsspannung U_out steigt auf 12 V',
              ],
              correct: [0, 1, 2],
              hints: ['Parallel zu $R_2$ macht den unteren Teil niederohmiger → weniger Anteil an der Gesamtspannung!'],
            },
            {
              type: 'calc',
              level: 3,
              problem: 'Boss-Check (Maschenregel): Eine Quelle $U_0 = 15\\,\\text{V}$ speist eine geschlossene Masche mit drei in Reihe geschalteten Verbrauchern. Du misst $U_1 = 4{,}5\\,\\text{V}$ und $U_2 = 6{,}2\\,\\text{V}$. Welche Spannung $U_3$ (in Volt) liegt am dritten Verbraucher an?',
              answer: { type: 'number', value: '4.3', tolerance: 0.05 },
              hints: ['Nach der Maschenregel gilt $U_0 = U_1 + U_2 + U_3$.'],
              steps: ['$U_3 = 15 - 4{,}5 - 6{,}2 = 4{,}3\\,\\text{V}$'],
            },
          ],
        }),
      },
    ],
    test: makeSet('selk-st2-test', now, {
      kind: 'math',
      topic: 'Stufentest 2: Schaltungen, Spannungsteiler & Kirchhoff',
      intro: 'Zeige, dass du Reihen-, Parallel-, gemischte Netzwerke sowie Knoten- und Maschenregel sicher löst.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'In einer Reihenschaltung liegen $R_1 = 30\\,\\Omega$ und $R_2 = 70\\,\\Omega$ an $U_0 = 20\\,\\text{V}$. Welche Spannung $U_2$ (in Volt) fällt an $R_2$ ab?',
          answer: { type: 'number', value: '14', tolerance: 0.1 },
          hints: ['$R_{\\text{ges}} = 100\\,\\Omega$, $I = 0{,}2\\,\\text{A}$, $U_2 = 70 \\cdot 0{,}2$.'],
          steps: ['$U_2 = 20 \\cdot (70 / 100) = 14\\,\\text{V}$'],
        },
        {
          type: 'calc',
          problem: 'Zwei Widerstände $R_1 = 60\\,\\Omega$ und $R_2 = 120\\,\\Omega$ liegen parallel. Wie groß ist $R_{\\text{ges}}$ in Ohm ($\\Omega$)?',
          answer: { type: 'number', value: '40', tolerance: 0.2 },
          hints: ['Produkt durch Summe: $(60 \\cdot 120) / (60 + 120)$.'],
          steps: ['$7.200 / 180 = 40\\,\\Omega$'],
        },
        {
          type: 'calc',
          problem: 'Ein unbelasteter Spannungsteiler an $U_0 = 10\\,\\text{V}$ hat $R_1 = 300\\,\\Omega$ und $R_2 = 200\\,\\Omega$. Wie groß ist $U_{\\text{out}}$ in Volt (V)?',
          answer: { type: 'number', value: '4', tolerance: 0.05 },
          hints: ['$U_{\\text{out}} = U_0 \\cdot R_2 / (R_1 + R_2)$'],
          steps: ['$10 \\cdot 200 / 500 = 4\\,\\text{V}$'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Regel bzw. Gleichung dem passenden Prinzip zu.',
          groups: ['Knotenregel (KCL)', 'Maschenregel (KVL)'],
          items: [
            { text: 'Summe aller zufließenden Ströme = Summe aller abfließenden Ströme', group: 0 },
            { text: 'I_ges = I₁ + I₂ an einer Verzweigung', group: 0 },
            { text: 'Folgt aus der Erhaltung elektrischer Ladung', group: 0 },
            { text: 'Summe aller Spannungen in einer geschlossenen Schleife ist 0', group: 1 },
            { text: 'U₀ = U₁ + U₂ + U₃ in einer Reihenschaltung', group: 1 },
            { text: 'Grundlage für die Spannungsteiler-Formel', group: 1 },
          ],
          hints: ['Knoten = Ströme (A); Masche = Spannungen (V).'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Rechenfehler bei dieser Parallelschaltung aus $R_1 = 100\\,\\Omega$ und $R_2 = 100\\,\\Omega$.',
          steps: [
            'Die Kehrwertformel lautet 1 / R_ges = 1 / R₁ + 1 / R₂.',
            'Einsetzen ergibt 1 / 100 + 1 / 100 = 2 / 100 = 0,02.',
            'Also beträgt der Gesamtwiderstand R_ges = 0,02 Ω.',
          ],
          errorIndex: 2,
          fixes: [
            '0,02 ist erst der Leitwert 1 / R_ges — am Ende muss noch der Kehrwert gebildet werden: $R_{\\text{ges}} = 1 / 0{,}02 = 50\\,\\Omega$!',
            'Man muss 100 + 100 = 200 Ω rechnen.',
            '1 / 100 + 1 / 100 ergibt 1 / 200.',
          ],
          correctFix: 0,
          hints: ['Vergleiche mit der Kontrollregel: Zwei gleiche 100-Ω-Widerstände parallel ergeben $100 / 2 = 50\\,\\Omega$.'],
        },
      ],
    }),
    project: {
      title: 'Praxisprojekt Stufe 2: Batteriespannungs-Messung mit Spannungsteiler (12 V → 3,3 V)',
      brief: 'Ein Mikrocontroller (Eingangsspannung maximal 3,3 V, Eingangswiderstand praktisch unendlich ≈ 10 MΩ) soll eine Autobatterie mit bis zu 15 V messen. Entwirf einen sauberen Spannungsteiler und prüfe Strom, Leistung und Last-Verhalten.',
      steps: [
        'Wähle ein konkretes Widerstandspaar ($R_1$ oben, $R_2$ unten im kΩ-Bereich), sodass bei $U_0 = 15\\,\\text{V}$ am Ausgang $U_{\\text{out}} \\le 3{,}3\\,\\text{V}$ anliegt (z. B. exakt $3{,}0\\,\\text{V}$ bei 15 V).',
        'Berechne den Querstrom $I = U_0 / (R_1 + R_2)$ und die Verlustleistung an $R_1$ und $R_2$ (warum wählt man hier kΩ statt 10 Ω?).',
        'Erkläre mit den Kirchhoffschen Regeln, warum der Mikrocontroller-Eingang ($10\\,\\text{M}\\Omega$) den Teiler kaum verfälscht, eine angeschlossene 100-Ω-Lampe die Spannung jedoch sofort einbrechen ließe.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekt berechnetes Teilerverhältnis (U_out ≤ 3,3 V bei 15 V, z. B. R₁ = 40 kΩ, R₂ = 10 kΩ → 3,0 V)', points: 4 },
        { criterion: 'Korrekter Querstrom (z. B. 0,3 mA) & überzeugende Begründung für kΩ-Werte (Batterie schonen, winzige Verlustleistung)', points: 3 },
        { criterion: 'Saubere Erklärung des belasteten vs. unbelasteten Spannungsteilers (10 MΩ vs. 100 Ω parallel zu R₂)', points: 3 },
      ],
      solution: `1. **Dimensionierung (Ziel: 3,0 V bei 15 V → Faktor 1/5):**
   - Wähle z. B. $R_2 = 10\\,\\text{k}\\Omega$ und $R_1 = 40\\,\\text{k}\\Omega$ (oder Normwerte $R_1 = 39\\,\\text{k}\\Omega$, $R_2 = 10\\,\\text{k}\\Omega \\implies U_{\\text{out}} = 15 \\cdot 10/49 \\approx 3{,}06\\,\\text{V} < 3{,}3\\,\\text{V}$).
   - Bei 12 V Nennspannung liegen $12 \\cdot 10/50 = 2{,}4\\,\\text{V}$ an — perfekt messbar!
2. **Querstrom & Verlustleistung (für 40 kΩ / 10 kΩ bei 15 V):**
   - $R_{\\text{ges}} = 50\\,\\text{k}\\Omega \\implies I = 15 / 50.000 = 0{,}3\\,\\text{mA}$.
   - Gesamtleistung $P = 15 \\cdot 0{,}0003 = 4{,}5\\,\\text{mW}$ (winzig — Batterie wird nicht entladen; bei 40 Ω / 10 Ω würden 300 mA und 4,5 W verheizt!).
3. **Belastungseffekt:**
   - Der Mikrocontroller-Eingang ($10\\,\\text{M}\\Omega$) liegt parallel zu $R_2 = 10\\,\\text{k}\\Omega$ ($1.000\\times$ größer) → $R_{2\\parallel\\text{ADC}} \\approx 9{,}99\\,\\text{k}\\Omega$ (Fehler $< 0{,}1\\,\\%$).
   - Eine 100-Ω-Lampe parallel zu $10\\,\\text{k}\\Omega$ drückt den unteren Widerstand auf $\\approx 99\\,\\Omega$ → $U_{\\text{out}}$ bricht auf $0{,}037\\,\\text{V}$ zusammen!`,
    },
  };

  /* ============================================================================
     STUFE 3: BAUTEILE & HALBLEITER IN DER PRAXIS
     ============================================================================ */

  const s3: Stage = {
    id: 'selk-st3',
    name: 'Stufe 3: Bauteile & Halbleiter in der Praxis',
    goal: 'Kondensatoren, Spulen und RC-Ladekurven verstehen, LEDs mit Vorwiderstand korrekt auslegen und Transistoren (BJT & MOSFET) als elektronische Schalter einsetzen.',
    sheet: `# Elektrotechnik Stufe 3 – Spickzettel

- **Kondensator ($C$ in Farad, $\\text{F}$; Praxis: $\\mu\\text{F}, \\text{nF}, \\text{pF}$):**
  - Speichert Energie im **elektrischen Feld**: $Q = C \\cdot U$, $E = \\frac{1}{2} C U^2$.
  - **RC-Glied:** Zeitkonstante **$\\tau = R \\cdot C$** (in Sekunden). Ladekurve: $u_C(t) = U_0 \\cdot (1 - e^{-t/\\tau})$.
  - Merke: Nach **$1\\tau$** sind ca. **63 %** erreicht, nach **$5\\tau$** gilt der Kondensator als voll geladen (**> 99 %**).
- **Spule ($L$ in Henry, $\\text{H}$):**
  - Speichert Energie im **Magnetfeld**: $E = \\frac{1}{2} L I^2$.
  - Wehrt sich gegen plötzliche **Stromänderungen** (Selbstinduktion → beim Abschalten von Relais/Motoren immer eine **Freilaufdiode** einsetzen!).
- **Diode & LED:**
  - Einbahnstraße für Strom: leitet in **Durchlassrichtung** (Anode + → Kathode −, abgeflachte Seite / kurzes Beinchen), sperrt in Sperrrichtung.
  - Flussspannung $U_F$: Si-Diode $\\approx 0{,}7\\,\\text{V}$ · rote LED $\\approx 2{,}0\\,\\text{V}$ · blaue/weiße LED $\\approx 3{,}0\\text{–}3{,}2\\,\\text{V}$.
  - **LED-Vorwiderstand:** **$R_V = \\frac{U_0 - U_F}{I_F}$** (Standard-LED: $I_F = 20\\,\\text{mA} = 0{,}02\\,\\text{A}$; immer den **nächstgrößeren** Normwert wählen!).
- **Transistoren (elektronische Schalter & Verstärker):**
  - **NPN-BJT (B, C, E):** **stromgesteuert**, $I_C = \\beta \\cdot I_B$, schaltet ab $U_{BE} \\approx 0{,}7\\,\\text{V}$ (braucht Basis-Vorwiderstand!).
  - **N-Kanal-MOSFET (G, D, S):** **spannungsgesteuert**, nahezu 0 mA Gatestrom, winziger $R_{DS(\\text{on})}$ (braucht Pull-Down-Widerstand nach GND!).`,
    lessons: [
      /* ---------- Lektion 7 ---------- */
      {
        id: 'selk-l7',
        title: 'Kondensatoren & Spulen: Energie speichern, RC-Glied & Ladekurve',
        goal: 'Kondensatoren und Spulen als Energiespeicher unterscheiden, Zeitkonstante τ = R · C und die exponentielle Ladekurve sicher beherrschen.',
        set: makeSet('selk-l7-set', now, {
          kind: 'math',
          topic: 'Kondensatoren, Spulen & RC-Ladekurve',
          intro: 'Warum leuchtet die kleine grüne LED an deinem Laptop-Netzteil noch zwei Sekunden weiter, nachdem du den Stecker gezogen hast?',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Energiespeicher im Zeitverlauf',
            role: 'Elektronik-Entwickler',
            setting: 'Du entwirfst eine sanfte Ein-/Ausschaltverzögerung mit RC-Glied und schützt deine Schaltung vor gefährlichen Spannungsspitzen einer Relais-Spule.',
            goal: 'Kondensator vs. Spule sicher abgrenzen und die 1τ/5τ-Regel auf reale Zeitglieder anwenden.',
          },
          glossary: [
            { term: 'Kapazität C', def: 'Speichervermögen eines Kondensators für elektrische Ladung pro Volt: C = Q / U, gemessen in Farad (F).' },
            { term: 'Zeitkonstante τ (Tau)', def: 'Charakteristische Lade-/Entladezeit eines RC-Glieds: τ = R · C (in Sekunden). Nach 1τ sind 63 % erreicht.' },
            { term: 'Induktivität L', def: 'Maß für das Magnetfeld-Speichervermögen einer Spule, gemessen in Henry (H).' },
            { term: 'Freilaufdiode', def: 'Schutzdiode antiparallel zu einer Spule (Relais/Motor), die den Induktionsstrom beim Abschalten sicher ableitet.' },
          ],
          bites: [
            {
              title: 'Der Kondensator: Energie im elektrischen Feld',
              text: 'Ein **Kondensator** besteht aus zwei leitenden Platten getrennt durch einen Isolator (Dielektrikum). Legt man Spannung an, sammeln sich auf einer Platte positive und auf der anderen negative Ladungen — die Energie steckt im **elektrischen Feld**: **$Q = C \\cdot U$** und **$E = \\frac{1}{2} C U^2$**. Die **Kapazität $C$** wird in **Farad ($\\text{F}$)** gemessen (in der Elektronik meist Mikrofarad $1\\,\\mu\\text{F} = 10^{-6}\\,\\text{F}$). Ist ein Kondensator voll aufgeladen, fließt bei Gleichspannung (DC) **kein Strom mehr**; er glättet Spannungseinbrüche wie ein kleiner Wasser-Pufferbehälter.',
              analogy: 'Wie ein Druckspeicher in einer Wasserleitung: Er füllt sich rasch und überbrückt kurze Druckabfälle, lässt aber keinen Dauerstrom durch seine Membran.',
              takeaway: 'Kondensatoren speichern Energie im elektrischen Feld ($E = \\frac{1}{2} C U^2$) und wirken gegen plötzliche **Spannungssprünge**.',
              pitfall: 'Achtung bei **Elektrolytkondensatoren (Elkos)**: Sie sind gepolt (+ und −)! Falsch herum angeschlossen können sie platzen.',
              check: {
                type: 'choice',
                q: 'Welche Energie speichert ein Kondensator, wenn man seine Spannung $U$ verdoppelt ($E = \\frac{1}{2} C U^2$)?',
                options: ['Doppelte Energie', 'Vierfache Energie', 'Halbe Energie'],
                correct: 1,
                why: 'Die Spannung steht im Quadrat ($U^2$): Doppelte Spannung bedeutet **vierfache** gespeicherte Energie!',
              },
            },
            {
              title: 'Das RC-Glied, Zeitkonstante $\\tau = R \\cdot C$ & Ladekurve',
              text: 'Lädt man einen Kondensator $C$ über einen Vorwiderstand $R$ (in Ohm, $\\Omega$) an einer Spannung $U_0$, steigt seine Spannung $u_C(t)$ nicht linear, sondern **exponentiell**: **$u_C(t) = U_0 \\cdot (1 - e^{-t/\\tau})$**. Am Anfang ist der Kondensator leer und der Ladestrom maximal — je voller er wird, desto kleiner der Strom und desto flacher die Kurve! Das Tempo bestimmt allein die **Zeitkonstante $\\tau = R \\cdot C$** (in Sekunden). Merke zwei goldene Marken: Nach **$t = 1\\tau$** erreicht die Spannung ca. **63 %** von $U_0$ ($1 - e^{-1} \\approx 0{,}632$); nach **$t = 5\\tau$** liegt sie bei **> 99 %** — praktisch voll geladen!',
              analogy: 'Wie das Aufpumpen eines Fahrradreifens: Am Anfang geht die Luft mühelos rein, kurz vor dem Enddruck wird jeder Pumpenstoß zäher.',
              takeaway: '$\\tau = R \\cdot C$ → nach $1\\tau$ ca. **63 %**, nach $5\\tau$ praktisch **100 %** (> 99 %) geladen (und beim Entladen nach $1\\tau$ noch **37 %**).',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Ein RC-Glied besteht aus $R = 1\\,\\text{k}\\Omega$ ($1.000\\,\\Omega$) und $C = 1.000\\,\\mu\\text{F}$ ($0{,}001\\,\\text{F}$). Wie groß ist $\\tau = R \\cdot C$?',
                options: ['0,1 s', '1 s', '10 s'],
                correct: 1,
                why: '$\\tau = 1.000\\,\\Omega \\cdot 0{,}001\\,\\text{F} = 1\\,\\text{s}$ (nach $5\\,\\text{s}$ ist er praktisch voll geladen).',
              },
            },
            {
              title: 'Die Spule: Magnetfeld, Trägheit & Freilaufdiode',
              text: 'Die **Spule** (aufgewickelter Draht, **Induktivität $L$** in **Henry, $\\text{H}$**) ist das perfekte Gegenstück zum Kondensator: Sie speichert Energie im **Magnetfeld** (**$E = \\frac{1}{2} L I^2$**). Bei konstantem Gleichstrom wirkt eine ideale Spule wie ein einfacher Draht (fast 0 Ω). Aber sie **wehrt sich vehement gegen jede schnelle Stromänderung** (Selbstinduktion)! Schaltest du den Strom durch eine Relais- oder Motorspule abrupt ab, will die Spule den Strom weiterdrücken und erzeugt eine enorme **Spannungsspitze** (oft > 100 V!), die Transistoren zerstört. Lösung: Eine **Freilaufdiode** antiparallel zur Spule!',
              analogy: 'Wie ein schweres Schwungrad: Es braucht Schwung beim Anlaufen — und wenn du es schlagartig blockierst, reißt es das Getriebe kaputt.',
              takeaway: 'Spulen speichern Energie im Magnetfeld und wehren sich gegen **Stromsprünge** → induktive Lasten immer mit Freilaufdiode schützen!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Eine Freilaufdiode schützt Transistoren vor gefährlichen Induktions-Spannungsspitzen beim Abschalten einer Spule (Relais/Motor).',
                answer: true,
                why: 'Genau! Die Freilaufdiode gibt dem weiterfließenden Spulenstrom beim Abschalten einen sicheren Kreis zum Abklingen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Ladekurve (steigend) und Entladekurve (fallend) eines Kondensators an U₀ = 12 V über der Zeit in Einheiten von τ.',
              diagram: {
                type: 'plot',
                title: 'RC-Lade- & Entladekurve (U₀ = 12 V, x = t / τ)',
                x: { label: 'Zeit t / τ', min: 0, max: 5 },
                y: { label: 'Spannung u_C (V)', min: 0, max: 13 },
                functions: [
                  { label: 'Laden: 12·(1-e^-x)', expr: '12 * (1 - exp(-x))' },
                  { label: 'Entladen: 12·e^-x', expr: '12 * exp(-x)' },
                ],
                points: [
                  { x: 1, label: '1τ ≈ 63 % (7,6 V)' },
                  { x: 5, label: '5τ > 99 %' },
                ],
              },
            },
            {
              caption: 'Kondensator und Spule sind duale Energiespeicher — alles spiegelt sich zwischen Spannung und Strom.',
              diagram: {
                type: 'compare',
                title: 'Kondensator (C) vs. Spule (L)',
                columns: [
                  {
                    title: 'Kondensator (C in Farad)',
                    items: ['Speichert im elektrischen Feld', 'Energie: E = ½ · C · U²', 'Wehrt sich gegen Spannungssprünge', 'Blockiert Gleichstrom (voll geladen)'],
                  },
                  {
                    title: 'Spule (L in Henry)',
                    items: ['Speichert im Magnetfeld', 'Energie: E = ½ · L · I²', 'Wehrt sich gegen Stromsprünge', 'Leitet Gleichstrom nahezu ungehindert'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein RC-Zeitglied besteht aus $R = 47\\,\\text{k}\\Omega$ und $C = 100\\,\\mu\\text{F}$. Berechne die Zeitkonstante $\\tau$ und die Zeit bis zur praktisch vollständigen Ladung ($5\\tau$).',
            steps: [
              'In SI-Einheiten umrechnen: $R = 47.000\\,\\Omega$, $C = 100 \\cdot 10^{-6}\\,\\text{F} = 0{,}0001\\,\\text{F}$.',
              'Zeitkonstante: $\\tau = R \\cdot C = 47.000 \\cdot 0{,}0001 = 4{,}7\\,\\text{s}$.',
              'Praktisch voll geladen (> 99 %) nach $5\\tau = 5 \\cdot 4{,}7\\,\\text{s} = 23{,}5\\,\\text{s}$.',
            ],
            answer: '$\\tau = 4{,}7\\,\\text{s}$ (63 %); praktisch voll geladen nach `23,5 s`.',
          },
          labs: [
            {
              type: 'formula',
              title: 'RC-Zeitkonstante τ = R · C (in ms)',
              expr: 'R * C / 1000',
              vars: [
                { name: 'R', label: 'Widerstand R', min: 100, max: 10000, step: 100, value: 1000, unit: 'Ω' },
                { name: 'C', label: 'Kapazität C', min: 10, max: 1000, step: 10, value: 100, unit: 'µF' },
              ],
              plot: 'C',
              result: { label: 'Zeitkonstante τ', unit: 'ms' },
              ask: 'Stelle R = 10.000 Ω und C = 100 µF ein und lies τ = 1.000 ms (= 1,0 s) ab!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Ein RC-Glied besteht aus $R = 10\\,\\text{k}\\Omega$ ($10.000\\,\\Omega$) und $C = 100\\,\\mu\\text{F}$ ($0{,}0001\\,\\text{F}$). Wie groß ist die Zeitkonstante $\\tau = R \\cdot C$ in **Sekunden (s)**?',
              answer: { type: 'number', value: '1', tolerance: 0.02 },
              hints: ['Multipliziere $10.000\\,\\Omega \\cdot 0{,}0001\\,\\text{F}$.'],
              steps: ['$\\tau = 10.000 \\cdot 0{,}0001 = 1\\,\\text{s}$'],
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 2,
              problem: 'Ein Glättungskondensator mit $C = 2.000\\,\\mu\\text{F}$ ($0{,}002\\,\\text{F}$) wird auf $U = 10\\,\\text{V}$ aufgeladen. Wie groß ist die gespeicherte Energie $E = \\frac{1}{2} C U^2$ in **Joule (J)**?',
              answer: { type: 'number', value: '0.1', tolerance: 0.005 },
              hints: ['Rechne $0{,}5 \\cdot 0{,}002 \\cdot 10^2$.'],
              steps: ['$E = 0{,}5 \\cdot 0{,}002 \\cdot 100 = 0{,}1\\,\\text{J}$'],
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jede Eigenschaft eindeutig dem Kondensator oder der Spule zu.',
              groups: ['Kondensator (C)', 'Spule (L)'],
              items: [
                { text: 'Speichert Energie im elektrischen Feld', group: 0 },
                { text: 'Einheit Farad (F / µF)', group: 0 },
                { text: 'Wehrt sich gegen plötzliche Spannungssprünge', group: 0 },
                { text: 'Speichert Energie im Magnetfeld', group: 1 },
                { text: 'Einheit Henry (H / mH)', group: 1 },
                { text: 'Braucht beim Abschalten oft eine Freilaufdiode', group: 1 },
              ],
              hints: ['Kondensator = elektrisches Feld & Spannung; Spule = Magnetfeld & Strom.'],
            },
            {
              type: 'estimate',
              level: 2,
              prompt: 'Ein leerer Kondensator wird in einem RC-Glied ($\\tau = 2\\,\\text{s}$) an $U_0 = 10\\,\\text{V}$ geladen. Wie viel Volt liegen nach exakt $t = 2\\,\\text{s}$ (also nach $1\\tau$) an ihm an?',
              min: 0,
              max: 10,
              step: 0.1,
              unit: 'V',
              answer: 6.3,
              tolerance: 0.4,
              hints: ['Nach $1\\tau$ sind ca. `63 %` der Endspannung $U_0 = 10\\,\\text{V}$ erreicht.'],
              explain: '$u_C(1\\tau) = 10\\,\\text{V} \\cdot (1 - e^{-1}) \\approx 6{,}32\\,\\text{V}$.',
            },
            {
              type: 'spotError',
              level: 3,
              prompt: 'Boss-Check: Finde den kritischen Fehler in dieser Beschreibung einer Relais-Schaltung.',
              steps: [
                'Ein kleiner Transistor schaltet eine 12-V-Relais-Spule ein und aus.',
                'Im eingeschalteten Zustand fließt ein konstanter Gleichstrom durch die Spule und baut ein Magnetfeld auf.',
                'Wenn der Transistor plötzlich sperrt, fällt die Spannung an der Spule sanft auf 0 V ab — zusätzliche Schutzbauteile sind nicht nötig.',
              ],
              errorIndex: 2,
              fixes: [
                'Beim abrupten Abschalten bricht das Magnetfeld zusammen und induziert eine hohe Spannungsspitze, die den Transistor zerstören kann — eine Freilaufdiode parallel zur Spule ist Pflicht!',
                'Bei Gleichstrom baut eine Spule gar kein Magnetfeld auf.',
                'Ein Relais darf nur mit Wechselspannung betrieben werden.',
              ],
              correctFix: 0,
              hints: ['Was tut eine Spule, wenn man ihren Strom schlagartig unterbricht?'],
            },
          ],
        }),
      },

      /* ---------- Lektion 8 ---------- */
      {
        id: 'selk-l8',
        title: 'Halbleiter, Dioden & LEDs mit Vorwiderstand richtig berechnen',
        goal: 'Den pn-Übergang als elektrische Einbahnstraße verstehen und den Vorwiderstand für jede LED sicher berechnen und prüfen.',
        set: makeSet('selk-l8-set', now, {
          kind: 'math',
          topic: 'Dioden & LED-Vorwiderstand',
          intro: 'Schließt du eine LED direkt an eine 5-V-Batterie an, leuchtet sie genau einmal kurz — und ist sofort tot. Hier lernst du, wie du sie perfekt schützt!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'LED-Werkstatt ohne Rauchwolken',
            role: 'Elektronik-Maker',
            setting: 'Du bestückst eine Status-Anzeige mit roten und weißen LEDs an 5 V und 12 V. Jede LED braucht den exakt passenden Vorwiderstand aus der E12-Normreihe.',
            goal: 'Dioden-Polung, Flussspannung U_F und die Vorwiderstands-Formel fehlerfrei anwenden.',
          },
          glossary: [
            { term: 'Diode', def: 'Halbleiter-Bauteil mit pn-Übergang, das Strom fast nur in einer Richtung (Anode → Kathode) durchlässt.' },
            { term: 'Flussspannung U_F', def: 'Mindestspannung, die an einer Diode/LED in Durchlassrichtung abfällt (Si-Diode ≈ 0,7 V; rote LED ≈ 2,0 V; weiße/blaue LED ≈ 3,0–3,2 V).' },
            { term: 'Anode / Kathode', def: 'Anode = Plus-Anschluss (langes Beinchen der LED), Kathode = Minus-Anschluss (kurzes Beinchen, abgeflachte Kante am Gehäuse).' },
            { term: 'E12-Normreihe', def: 'Standard-Widerstandswerte (100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820 Ω …).' },
          ],
          bites: [
            {
              title: 'Halbleiter, pn-Übergang & die Diode als Einbahnstraße',
              text: 'Reines Silizium leitet schlecht. Durch gezieltes Einbringen von Fremdatomen (**Dotierung**) entstehen eine elektronenreiche **n-Schicht** und eine elektronenarme **p-Schicht**. Wo beide aneinanderstoßen (der **pn-Übergang**), entsteht eine **Diode**: Polt man sie in **Durchlassrichtung** (Plus an **Anode**, Minus an **Kathode**), öffnet sie ab ihrer **Flussspannung $U_F$** (bei Silizium-Dioden ca. **$0{,}7\\,\\text{V}$**) und lässt den Strom fließen. Polt man sie andersherum (**Sperrrichtung**), verbreitert sich die Sperrschicht — der Strom wird blockiert!',
              analogy: 'Wie ein Rückschlagventil in einer Wasserleitung: In einer Richtung öffnet die Klappe ab einem kleinen Mindestdruck ($U_F$), rückwärts schließt sie dicht.',
              takeaway: 'Diode = elektrische Einbahnstraße: leitet von Anode (+) zu Kathode (−) ab $U_F$, sperrt in Gegenrichtung.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie polt man eine LED korrekt, damit sie leuchtet?',
                options: [
                  'Pluspol an die Anode (langes Beinchen), Minuspol an die Kathode (kurzes Beinchen / abgeflachte Kante)',
                  'Pluspol an die Kathode, Minuspol an die Anode',
                  'Die Polung ist bei LEDs völlig egal',
                ],
                correct: 0,
                why: 'Eselsbrücke: **K**athode = **K**urzes Beinchen / **K**ante = Minus (−). Strom fließt von Anode (+) zu Kathode (−).',
              },
            },
            {
              title: 'Warum LEDs einen Vorwiderstand brauchen: $R_V = \\frac{U_0 - U_F}{I_F}$',
              text: 'Eine **LED** (Leuchtdiode) ist eine spezielle Diode, deren Flussspannung $U_F$ von ihrer Lichtfarbe abhängt: **Rot** ca. $1{,}8\\text{–}2{,}0\\,\\text{V}$, **Grün** ca. $2{,}1\\text{–}2{,}2\\,\\text{V}$, **Blau/Weiß** ca. $3{,}0\\text{–}3{,}2\\,\\text{V}$. Oberhalb von $U_F$ steigt der Strom lawinenartig an — ohne Strombegrenzung zerstört sich die LED in Millisekunden! Deshalb schaltet man immer einen **Vorwiderstand $R_V$** in Reihe. Nach der Maschenregel fällt am Widerstand genau die Restspannung $U_0 - U_F$ ab, also gilt: **$R_V = \\frac{U_0 - U_F}{I_F}$** (Standard-LED: $I_F = 20\\,\\text{mA} = 0{,}02\\,\\text{A}$).',
              analogy: 'Die LED schnappt sich ihre feste Flussspannung $U_F$ — der Vorwiderstand übernimmt den Rest und begrenzt den Strom wie ein Sicherheitsventil.',
              takeaway: 'Immer $U_F$ zuerst von $U_0$ abziehen: $R_V = (U_0 - U_F) / I_F$ — niemals eine LED ohne Vorwiderstand an eine feste Spannungsquelle hängen!',
              pitfall: 'Häufiger Anfängerfehler: $R_V = U_0 / I_F$ rechnen und $U_F$ vergessen — dann stimmt der Strom nicht!',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Eine rote LED ($U_F = 2{,}0\\,\\text{V}$, $I_F = 20\\,\\text{mA}$) soll an $U_0 = 5\\,\\text{V}$ betrieben werden. Welche Spannung muss am Vorwiderstand abfallen?',
                options: ['2 V', '3 V', '5 V'],
                correct: 1,
                why: 'Maschenregel: $U_R = U_0 - U_F = 5\\,\\text{V} - 2\\,\\text{V} = 3\\,\\text{V}$ → $R_V = 3 / 0{,}02 = 150\\,\\Omega$.',
              },
            },
            {
              title: 'Normwerte (E12) & Verlustleistung am Vorwiderstand',
              text: 'Widerstände gibt es in festen Normreihen (z. B. **E12**: 100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820 Ω). Ergibt deine Rechnung z. B. $R_V = 440\\,\\Omega$, wählst du in der Praxis den **nächstgrößeren** Normwert ($470\\,\\Omega$): Dadurch fließt minimal weniger Strom ($18{,}7\\,\\text{mA}$ statt $20\\,\\text{mA}$), die LED leuchtet praktisch genauso hell und lebt deutlich länger! Prüfe außerdem die Leistung am Widerstand: **$P_R = (U_0 - U_F) \\cdot I_F$** — bei $12\\,\\text{V}$ und $20\\,\\text{mA}$ sind das $(12 - 3{,}2) \\cdot 0{,}02 = 0{,}176\\,\\text{W} < 0{,}25\\,\\text{W}$ (Standardwiderstand reicht!).',
              analogy: 'Lieber eine Nummer sicherer beim Vorwiderstand als ein Millimeter über dem Limit.',
              takeaway: 'Immer auf den **nächstgrößeren** Normwiderstand aufrunden und $P_R = (U_0 - U_F) \\cdot I_F \\le 0{,}25\\,\\text{W}$ checken!',
              check: {
                type: 'tf',
                statement: 'Ergibt die Berechnung $R_V = 350\\,\\Omega$, schützt der nächstgrößere E12-Wert ($390\\,\\Omega$) die LED sicherer als der nächstkleinere ($330\\,\\Omega$).',
                answer: true,
                why: 'Genau! Größerer Widerstand → etwas kleinerer Strom → die LED bleibt sicher unter ihrem Maximalstrom von 20 mA.',
              },
            },
          ],
          figures: [
            {
              caption: 'Verhalten einer Diode bzw. LED je nach Polung der angelegten Spannung.',
              diagram: {
                type: 'compare',
                title: 'Diode: Durchlass- vs. Sperrrichtung',
                columns: [
                  {
                    title: 'Durchlassrichtung (+ an Anode)',
                    items: ['Sperrschicht wird abgebaut', 'Ab U_F (0,7 V Si / 2–3,2 V LED) fließt Strom', 'Vorwiderstand begrenzt den Strom sicher'],
                  },
                  {
                    title: 'Sperrrichtung (+ an Kathode)',
                    items: ['Sperrschicht wird breiter', 'Praktisch kein Strom (I ≈ 0)', 'Schützt z. B. vor Verpolung der Batterie'],
                  },
                ],
              },
            },
            {
              caption: 'Richtwerte der Flussspannung U_F typischer Standard-LEDs bei I_F = 20 mA.',
              diagram: {
                type: 'table',
                title: 'Typische LED-Flussspannungen (U_F)',
                headers: ['Farbe / Typ', 'Flussspannung U_F', 'Typischer Strom I_F'],
                rows: [
                  ['Silizium-Diode (1N4148)', 'ca. 0,7 V', 'Signal / Schutz'],
                  ['LED Rot', 'ca. 1,8 – 2,0 V', '10 – 20 mA'],
                  ['LED Grün / Gelb', 'ca. 2,0 – 2,2 V', '10 – 20 mA'],
                  ['LED Blau / Weiß', 'ca. 3,0 – 3,2 V', '10 – 20 mA'],
                ],
              },
            },
          ],
          example: {
            problem: 'Eine blaue LED ($U_F = 3{,}0\\,\\text{V}$, $I_F = 20\\,\\text{mA}$) soll an einem $9\\,\\text{V}$-Block betrieben werden. Berechne $R_V$, wähle den E12-Wert und prüfe die Leistung $P_R$.',
            steps: [
              'Restspannung am Widerstand: $U_R = U_0 - U_F = 9{,}0 - 3{,}0 = 6{,}0\\,\\text{V}$.',
              'Vorwiderstand: $R_V = 6{,}0\\,\\text{V} / 0{,}02\\,\\text{A} = 300\\,\\Omega$.',
              'Nächstgrößerer E12-Normwert: **$330\\,\\Omega$** (ergibt $I = 6 / 330 \\approx 18{,}2\\,\\text{mA}$ — ideal!).',
              'Leistung am Widerstand: $P_R = 6{,}0\\,\\text{V} \\cdot 0{,}0182\\,\\text{A} \\approx 0{,}11\\,\\text{W} < 0{,}25\\,\\text{W}$ ✓',
            ],
            answer: 'Rechnerisch `300 Ω` → in der Praxis **`330 Ω` (0,25 W)** verwenden.',
          },
          labs: [
            {
              type: 'formula',
              title: 'LED-Vorwiderstands-Rechner R_V (in Ω)',
              expr: '(U - Uf) / (If / 1000)',
              vars: [
                { name: 'U', label: 'Quelle U₀', min: 3.5, max: 24, step: 0.5, value: 5, unit: 'V' },
                { name: 'Uf', label: 'LED U_F', min: 1.8, max: 3.4, step: 0.1, value: 2.0, unit: 'V' },
                { name: 'If', label: 'Strom I_F', min: 5, max: 30, step: 1, value: 20, unit: 'mA' },
              ],
              plot: 'U',
              result: { label: 'Vorwiderstand R_V', unit: 'Ω' },
              ask: 'Teste eine rote LED (2,0 V) an 5 V (= 150 Ω) und eine weiße LED (3,2 V) an 12 V (= 440 Ω)!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Eine rote LED ($U_F = 2{,}0\\,\\text{V}$, $I_F = 20\\,\\text{mA} = 0{,}02\\,\\text{A}$) wird an $U_0 = 5\\,\\text{V}$ angeschlossen. Welcher Vorwiderstand $R_V$ in Ohm ($\\Omega$) wird benötigt?',
              answer: { type: 'number', value: '150', tolerance: 1 },
              hints: ['$R_V = (U_0 - U_F) / I_F = (5 - 2) / 0{,}02$.'],
              steps: ['$R_V = 3\\,\\text{V} / 0{,}02\\,\\text{A} = 150\\,\\Omega$'],
            },
            {
              type: 'tune',
              afterBite: 1,
              level: 2,
              prompt: 'Rette die rote LED ($U_F = 2{,}0\\,\\text{V}$)! Am Start fließen gefährliche 70 mA — stelle `U` und `R` so ein, dass exakt der gesunde Nennstrom **20 mA** fließt!',
              expr: '(U - 2) / R * 1000',
              vars: [
                { name: 'U', label: 'Quelle U₀', min: 3, max: 12, step: 1, init: 9, unit: 'V' },
                { name: 'R', label: 'Vorwiderstand R', min: 100, max: 700, step: 10, init: 100, unit: 'Ω' },
              ],
              result: { label: 'LED-Strom I_F', unit: 'mA' },
              plot: { xVar: 'R' },
              goal: { kind: 'target', value: 20, tolerance: 1.5, claim: 'Triff 20 mA (±1,5 mA)!' },
              predictFirst: {
                q: 'Bei $U_0 = 9\\,\\text{V}$ und $U_F = 2\\,\\text{V}$ bleiben $7\\,\\text{V}$ für den Widerstand. Welcher Wert von $R$ liefert genau $20\\,\\text{mA}$?',
                options: ['350 Ω', '450 Ω', '100 Ω'],
                correct: 0,
              },
              hints: ['Rechne $(U - 2) / 0{,}02$ — bei $U = 9\\,\\text{V}$ sind das $7 / 0{,}02 = 350\\,\\Omega$.'],
              explain: 'Bei $U = 9\\,\\text{V}$ und $R = 350\\,\\Omega$ gilt $I_F = (9 - 2) / 350 = 0{,}020\\,\\text{A} = 20\\,\\text{mA}$.',
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Finde den Fehler in dieser Vorwiderstands-Rechnung für eine blaue LED.',
              steps: [
                'Eine blaue LED hat U_F = 3,0 V und soll mit I_F = 20 mA (0,02 A) an 12 V betrieben werden.',
                'Der Bastler rechnet den Vorwiderstand mit R_V = 12 V / 0,02 A = 600 Ω aus.',
                'Dadurch fließen real nur 15 mA statt der gewünschten 20 mA.',
              ],
              errorIndex: 1,
              fixes: [
                'Es wurde vergessen, die Flussspannung $U_F = 3{,}0\\,\\text{V}$ abzuziehen! Richtig ist $R_V = (12 - 3) / 0{,}02 = 450\\,\\Omega$ (Normwert 470 Ω).',
                'Man muss die Flussspannung addieren: $(12 + 3) / 0{,}02 = 750\\,\\Omega$.',
                'Blaue LEDs brauchen bei 12 V gar keinen Vorwiderstand.',
              ],
              correctFix: 0,
              hints: ['Welche Spannung fällt wirklich am Widerstand ab: die vollen 12 V oder $U_0 - U_F$?'],
            },
            {
              type: 'calc',
              level: 2,
              problem: 'Eine weiße LED ($U_F = 3{,}2\\,\\text{V}$, $I_F = 20\\,\\text{mA}$) soll an $U_0 = 12\\,\\text{V}$ leuchten. Wie groß ist der rechnerische Vorwiderstand $R_V$ in Ohm ($\\Omega$)?',
              answer: { type: 'number', value: '440', tolerance: 1 },
              hints: ['$R_V = (12 - 3{,}2) / 0{,}02 = 8{,}8 / 0{,}02$.'],
              steps: ['$R_V = 8{,}8 / 0{,}02 = 440\\,\\Omega$ (Praxis-Normwert: `470 Ω`).'],
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Praxisregeln für Dioden und LEDs stimmen?',
              options: [
                'Das lange Beinchen einer LED ist die Anode (+), die abgeflachte Kante markiert die Kathode (−)',
                'Zwischen zwei Normwerten wählt man für die LED den nächstgrößeren Widerstand',
                'Eine Silizium-Diode in Reihe zur Batterie kann eine Schaltung vor Verpolung schützen',
                'Zwei identische LEDs an 5 V brauchen niemals einen Vorwiderstand',
              ],
              correct: [0, 1, 2],
              hints: ['Auch bei zwei roten LEDs in Reihe (4 V) an 5 V bleibt 1 V Restspannung → ohne Vorwiderstand droht Zerstörung!'],
            },
          ],
        }),
      },

      /* ---------- Lektion 9 ---------- */
      {
        id: 'selk-l9',
        title: 'Transistoren (BJT & MOSFET) als elektronische Schalter & Verstärker',
        goal: 'Das Prinzip der elektronischen Steuerung verstehen, BJT und MOSFET sicher unterscheiden und Lasten sauber schalten.',
        set: makeSet('selk-l9-set', now, {
          kind: 'math',
          topic: 'Transistoren (BJT & MOSFET)',
          intro: 'Ein Mikrocontroller-Pin schafft gerade einmal 20 mA — wie schaltet er trotzdem mühelos einen 12-V-Motor oder einen hellen LED-Streifen?',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Winziges Signal, große Last',
            role: 'Embedded-Entwickler',
            setting: 'Dein kleiner 3,3-V-Mikrocontroller soll einen 12-V-Lüfter (1 A) einschalten, sobald es warm wird. Direkt am Pin würde der Chip sofort durchbrennen — ein Transistor löst das Problem!',
            goal: 'BJT (stromgesteuert) und MOSFET (spannungsgesteuert) treffsicher auswählen und fehlerfrei beschalten.',
          },
          glossary: [
            { term: 'Transistor', def: 'Aktives Halbleiter-Bauteil, das mit einem kleinen Steuersignal einen großen Laststrom schaltet oder verstärkt.' },
            { term: 'BJT (Bipolar-Transistor)', def: 'Stromgesteuerter Transistor mit Basis (B), Kollektor (C) und Emitter (E); Verstärkung I_C = β · I_B.' },
            { term: 'MOSFET', def: 'Spannungsgesteuerter Feldeffekt-Transistor mit Gate (G), Drain (D) und Source (S); extrem energieeffizienter Schalter.' },
            { term: 'Pull-Down-Widerstand', def: 'Widerstand (z. B. 10 kΩ) vom Gate nach GND, damit der MOSFET bei offenem Steuereingang zuverlässig ausgeschaltet bleibt.' },
          ],
          bites: [
            {
              title: 'Die Idee hinter dem Transistor: Klein steuert Groß',
              text: 'Ein **Transistor** ist der wichtigste Baustein der gesamten modernen Elektronik — in einem einzigen Smartphone-Prozessor sitzen Milliarden davon! Seine Aufgabe ist genial einfach: Mit einem winzigen Steuersignal (z. B. 3,3 V / 1 mA vom Mikrocontroller) öffnet oder schließt er blitzschnell einen großen Lastkreis (z. B. 12 V / 2 A für Motor oder LED-Streifen) — ganz ohne mechanische Kontakte oder Verschleiß. Im **Schaltbetrieb** kennt er zwei Zustände: **Sperrend** (Schalter offen, $I = 0$) und **voll durchgesteuert / Sättigung** (Schalter zu, kaum Wärmeverlust!). Im Bereich dazwischen arbeitet er als **Verstärker** (z. B. für Audiosignale).',
              analogy: 'Wie ein servounterstütztes Schleusentor: Ein leichter Fingerdruck am Steuerhebel öffnet ein riesiges Tor für tausende Liter Wasser.',
              takeaway: 'Ein Transistor trennt schwachen Steuerkreis und starken Lastkreis — im Schaltbetrieb ist er entweder ganz AUS oder ganz EIN.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum sollte ein Transistor als Schalter möglichst **vollständig** durchgesteuert werden (statt nur „halb offen“)?',
                options: [
                  'Weil im halb offenen Zustand gleichzeitig Spannung abfällt und Strom fließt — der Transistor wird sehr heiß ($P = U \\cdot I$)',
                  'Weil Transistoren im voll offenen Zustand gar keinen Strom leiten',
                  'Weil nur halb offene Transistoren als Schalter gelten',
                ],
                correct: 0,
                why: 'Genau! Ganz AUS ($I = 0$) oder ganz EIN ($U \\approx 0$) ergibt jeweils minimale Verlustleistung $P = U \\cdot I$.',
              },
            },
            {
              title: 'Der Bipolar-Transistor (NPN-BJT): Stromgesteuert ($I_C = \\beta \\cdot I_B$)',
              text: 'Der klassische **NPN-Bipolar-Transistor (BJT)** besitzt drei Anschlüsse: **Basis (B)** (Steuereingang), **Kollektor (C)** (Stromeingang der Last) und **Emitter (E)** (meist an Masse GND). Er ist **stromgesteuert**: Sobald zwischen Basis und Emitter ca. **$U_{BE} \\approx 0{,}7\\,\\text{V}$** anliegen, fließt ein kleiner Basisstrom $I_B$ — und der Transistor lässt einen um den Verstärkungsfaktor $\\beta$ (typisch 100 bis 300) größeren Kollektorstrom zu: **$I_C = \\beta \\cdot I_B$**. Weil die Basis-Emitter-Strecke wie eine Diode wirkt, braucht die Basis zwingend einen **Basis-Vorwiderstand**!',
              analogy: 'Ein Wasserventil, bei dem ein kleiner dauerhafter Steuerstrahl ($I_B$) den großen Hauptstrom ($I_C$) im Verhältnis 1:100 aufdrückt.',
              takeaway: 'NPN-BJT (B, C, E): stromgesteuert ($I_C = \\beta \\cdot I_B$), braucht Basis-Vorwiderstand.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Ein NPN-Transistor hat $\\beta = 200$ und erhält $I_B = 0{,}5\\,\\text{mA}$. Welcher Kollektorstrom $I_C$ ist maximal möglich?',
                options: ['100 mA', '400 mA', '20 mA'],
                correct: 0,
                why: '$I_C = \\beta \\cdot I_B = 200 \\cdot 0{,}5\\,\\text{mA} = 100\\,\\text{mA}$.',
              },
            },
            {
              title: 'Der N-Kanal-MOSFET: Spannungsgesteuert & hocheffizient',
              text: 'Für größere Lasten und moderne Digitaltechnik ist der **N-Kanal-MOSFET** der Favorit. Seine drei Anschlüsse heißen **Gate (G)**, **Drain (D)** und **Source (S)**. Das Gate ist elektrisch isoliert (wie ein winziger Kondensator) — daher ist der MOSFET **spannungsgesteuert**! Liegt die Gate-Source-Spannung $U_{GS}$ über der Schwellenspannung (bei „Logic-Level“-MOSFETs ab ~2–3 V), sinkt sein Durchlasswiderstand $R_{DS(\\text{on})}$ auf wenige Milliohm (kaum Wärme, fast 0 mA dauerhafter Steuerstrom!). Wichtig: Ein nicht angeschlossenes („schwebendes“) Gate fängt Störungen auf und schaltet zufällig — deshalb gehört immer ein **Pull-Down-Widerstand** (z. B. $10\\,\\text{k}\\Omega$) von Gate nach GND!',
              analogy: 'Wie ein extrem leichtgängiger elektrischer Lichtschalter, der keinen Dauerstrom zum Halten braucht — aber eine kleine Rückstellfeder (Pull-Down), damit er sicher aus bleibt.',
              takeaway: 'MOSFET (G, D, S): spannungsgesteuert, extrem geringer $R_{DS(\\text{on})}$, Pull-Down-Widerstand am Gate verhindert zufälliges Schalten!',
              pitfall: 'Verwende für 3,3-V- oder 5-V-Mikrocontroller unbedingt einen **Logic-Level-MOSFET** (z. B. IRLZ44N), da Standard-MOSFETs erst bei 10 V vollständig durchschalten!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Ein MOSFET benötigt zum Halten des eingeschalteten Zustands einen hohen dauerhaften Gleichstrom in das Gate.',
                answer: false,
                why: 'Nein! Das Gate ist isoliert — zum Halten der Spannung fließt praktisch kein Gleichstrom (spannungsgesteuert).',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufgabenteilung beim Transistorschalter: Der schwache Steuerkreis bedient den starken Lastkreis.',
              diagram: transistorSwitchFlow,
            },
            {
              caption: 'NPN-Bipolar-Transistor und N-Kanal-MOSFET im direkten Praxisvergleich.',
              diagram: bjtVsMosfetCompare,
            },
          ],
          example: {
            problem: 'Ein NPN-Transistor ($\\beta = 100$) soll eine 12-V-Last mit $I_C = 200\\,\\text{mA}$ sicher einschalten. Wie groß muss der Basisstrom $I_B$ mindestens sein, und welchen Basiswiderstand wählst du bei 5 V Steuerspannung?',
            steps: [
              'Mindest-Basisstrom: $I_B = I_C / \\beta = 200\\,\\text{mA} / 100 = 2\\,\\text{mA}$ (für sichere Sättigung wählt man in der Praxis oft das 2-Fache → $4\\,\\text{mA}$).',
              'Spannung am Basiswiderstand: $U_R = U_{\\text{Steuer}} - U_{BE} = 5{,}0 - 0{,}7 = 4{,}3\\,\\text{V}$.',
              'Basiswiderstand (für 4 mA): $R_B = 4{,}3\\,\\text{V} / 0{,}004\\,\\text{A} = 1.075\\,\\Omega \\to$ Normwert **`1 kΩ`**.',
            ],
            answer: 'Mindestens `2 mA` Basisstrom; mit einem `1 kΩ`-Basiswiderstand (ca. `4,3 mA`) schaltet der Transistor zuverlässig voll durch.',
          },
          labs: [
            {
              type: 'formula',
              title: 'BJT-Stromverstärkung I_C = β · I_B (in mA)',
              expr: 'Ib * B',
              vars: [
                { name: 'Ib', label: 'Basisstrom I_B', min: 0.1, max: 3, step: 0.1, value: 1.5, unit: 'mA' },
                { name: 'B', label: 'Verstärkung β', min: 50, max: 300, step: 10, value: 100, unit: '×' },
              ],
              plot: 'Ib',
              result: { label: 'Kollektorstrom I_C', unit: 'mA' },
              ask: 'Prüfe, wie ein winziger Basisstrom von 1,5 mA bei β = 100 einen Laststrom von 150 mA steuert!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              level: 1,
              prompt: 'Ordne Begriffe, Anschlüsse und Eigenschaften dem BJT oder dem MOSFET zu.',
              groups: ['Bipolar-Transistor (BJT)', 'MOSFET'],
              items: [
                { text: 'Anschlüsse: Basis (B), Kollektor (C), Emitter (E)', group: 0 },
                { text: 'Stromgesteuert (I_C = β · I_B)', group: 0 },
                { text: 'Benötigt Basis-Vorwiderstand (U_BE ≈ 0,7 V)', group: 0 },
                { text: 'Anschlüsse: Gate (G), Drain (D), Source (S)', group: 1 },
                { text: 'Spannungsgesteuert (nahezu 0 mA Dauer-Gatestrom)', group: 1 },
                { text: 'Besonders kleiner Durchlasswiderstand R_DS(on)', group: 1 },
              ],
              hints: ['BJT = Basis/Strom; MOSFET = Gate/Spannung.'],
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Ein NPN-Transistor mit Stromverstärkung $\\beta = 100$ wird mit $I_B = 1{,}5\\,\\text{mA}$ angesteuert. Wie groß ist der maximale Kollektorstrom $I_C$ in **mA**?',
              answer: { type: 'number', value: '150', tolerance: 1 },
              hints: ['Nutze $I_C = \\beta \\cdot I_B$.'],
              steps: ['$I_C = 100 \\cdot 1{,}5\\,\\text{mA} = 150\\,\\text{mA}$'],
            },
            {
              type: 'order',
              level: 2,
              prompt: 'Bringe den Ablauf beim Einschalten einer 12-V-Last über einen N-Kanal-MOSFET in die richtige Reihenfolge.',
              items: [
                'Mikrocontroller schaltet seinen Steuerpin auf HIGH (3,3 V / 5 V)',
                'Spannung U_GS am isolierten Gate steigt über die Schwellenspannung',
                'Leitfähiger Kanal zwischen Drain und Source öffnet mit winzigem R_DS(on)',
                'Der starke 12-V-Laststrom fließt von der Quelle durch die Last nach GND',
              ],
              hints: ['Starte beim Steuerpin und ende beim Laststrom nach Masse.'],
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Finde die Ursache für das seltsame Flackern in dieser MOSFET-Schaltung.',
              steps: [
                'Ein N-Kanal-MOSFET schaltet eine 12-V-LED-Leiste über einen Taster am Gate ein.',
                'Drückt man den Taster (5 V ans Gate), leuchtet die LED-Leiste hell auf.',
                'Lässt man den Taster los, ist das Gate nirgendwo mehr angeschlossen — deshalb muss die LED-Leiste sofort sauber ausgehen.',
              ],
              errorIndex: 2,
              fixes: [
                'Das isolierte Gate hält seine Ladung wie ein Kondensator („schwebendes Gate“) — erst ein Pull-Down-Widerstand (z. B. 10 kΩ nach GND) entlädt das Gate zuverlässig und schaltet sicher aus!',
                'Ein MOSFET funktioniert nur mit Wechselspannung.',
                'Die LED-Leiste gehört an das Gate statt an Drain.',
              ],
              correctFix: 0,
              hints: ['Wie verhält sich ein isoliertes Gate, wenn es nicht nach GND entladen wird?'],
            },
            {
              type: 'cloze',
              level: 3,
              prompt: 'Boss-Check: Ergänze die Schlüsselbegriffe der Transistor-Praxis.',
              text: 'Ein Bipolar-Transistor (BJT) wird über den {{1}} gesteuert, ein MOSFET dagegen über die {{2}} am Gate. Im Schaltbetrieb sollte der Transistor entweder komplett sperren oder vollständig durchgesteuert sein, damit seine {{3}} minimal bleibt.',
              gaps: [['Basisstrom', 'Strom'], ['Spannung', 'Gate-Spannung'], ['Verlustleistung', 'Wärme', 'Erwärmung']],
              distractors: ['Kapazität', 'Frequenz', 'Induktivität'],
              hints: ['BJT = Strom; MOSFET = Spannung; warum nicht „halb offen“ betreiben?'],
            },
          ],
        }),
      },
    ],
    test: makeSet('selk-st3-test', now, {
      kind: 'math',
      topic: 'Stufentest 3: Kondensatoren, Spulen, LEDs & Transistoren',
      intro: 'Prüfe dein Praxiswissen zu Energiespeichern, RC-Gliedern, LED-Vorwiderständen und Transistoren.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Ein RC-Glied hat $R = 5\\,\\text{k}\\Omega$ ($5.000\\,\\Omega$) und $C = 400\\,\\mu\\text{F}$ ($0{,}0004\\,\\text{F}$). Wie groß ist $\\tau = R \\cdot C$ in **Sekunden (s)**?',
          answer: { type: 'number', value: '2', tolerance: 0.05 },
          hints: ['$5.000 \\cdot 0{,}0004$'],
          steps: ['$\\tau = 2\\,\\text{s}$'],
        },
        {
          type: 'calc',
          problem: 'Eine grüne LED ($U_F = 2{,}2\\,\\text{V}$, $I_F = 20\\,\\text{mA}$) wird an $U_0 = 5\\,\\text{V}$ betrieben. Wie groß ist der rechnerische Vorwiderstand $R_V$ in Ohm ($\\Omega$)?',
          answer: { type: 'number', value: '140', tolerance: 1 },
          hints: ['$R_V = (5 - 2{,}2) / 0{,}02$'],
          steps: ['$2{,}8 / 0{,}02 = 140\\,\\Omega$ (Normwert: `150 Ω`)'],
        },
        {
          type: 'calc',
          problem: 'Ein NPN-Transistor ($\\beta = 150$) erhält $I_B = 0{,}8\\,\\text{mA}$. Wie groß ist der maximale Kollektorstrom $I_C$ in **mA**?',
          answer: { type: 'number', value: '120', tolerance: 1 },
          hints: ['$I_C = \\beta \\cdot I_B$'],
          steps: ['$150 \\cdot 0{,}8 = 120\\,\\text{mA}$'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Bauteil seiner typischen Hauptaufgabe in einer Schaltung zu.',
          groups: ['Kondensator', 'Diode / LED', 'MOSFET'],
          items: [
            { text: 'Glättet Spannungseinbrüche und bildet RC-Zeitglieder', group: 0 },
            { text: 'Speichert Energie im elektrischen Feld', group: 0 },
            { text: 'Schützt als Freilaufdiode vor Induktionsspitzen', group: 1 },
            { text: 'Leitet Strom nur von Anode zu Kathode ab U_F', group: 1 },
            { text: 'Schaltet 12-V-Lasten nahezu leistungslos per Gate-Spannung', group: 2 },
            { text: 'Besitzt die Anschlüsse Gate, Drain und Source', group: 2 },
          ],
          hints: ['Ordne Funktion und Anschlüsse den drei Bauteilen zu.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Planung einer LED-Anzeige.',
          steps: [
            'Eine rote LED (U_F = 2,0 V, max. 20 mA) soll an 9 V betrieben werden.',
            'Die Rechnung liefert R_V = (9 - 2) / 0,02 = 350 Ω.',
            'Da es keinen 350-Ω-Widerstand in der E12-Reihe gibt, lässt man den Widerstand einfach weg, weil 9 V nah an 2 V liegen.',
          ],
          errorIndex: 2,
          fixes: [
            'Ohne Vorwiderstand brennt die LED an 9 V sofort durch — richtig ist der nächstgrößere E12-Normwert (`390 Ω`), der den Strom sicher auf `17,9 mA` begrenzt!',
            'Man muss stattdessen einen 10-Ω-Widerstand nehmen.',
            'Rote LEDs vertragen direkt bis zu 12 V.',
          ],
          correctFix: 0,
          hints: ['Was passiert ohne Vorwiderstand, und in welche Richtung rundet man bei der E12-Reihe?'],
        },
      ],
    }),
    project: {
      title: 'Praxisprojekt Stufe 3: Mikrocontroller schaltet 12-V-LED-Modul (Schaltplan-Konzept)',
      brief: 'Du möchtest ein 12-V-LED-Modul (3 weiße LEDs in Reihe, je $U_F = 3{,}0\\,\\text{V}$, Sollstrom $I_F = 20\\,\\text{mA}$) über einen 3,3-V-Mikrocontroller-Pin ein- und ausschalten. Entwirf die komplette Bauteil-Auswahl.',
      steps: [
        'Berechne den gemeinsamen Vorwiderstand $R_V$ für die 3 in Reihe geschalteten weißen LEDs an 12 V (Gesamt-$U_F = 9{,}0\\,\\text{V}$) und wähle den passenden E12-Normwert inkl. Leistungsprüfung.',
        'Begründe, ob du einen Logic-Level-N-Kanal-MOSFET oder einen NPN-BJT wählst, und benenne alle nötigen Hilfswiderstände (Pull-Down / Gate- oder Basiswiderstand).',
        'Ergänze, welches Schutzbauteil zwingend hinzukäme, wenn du statt der LEDs eine 12-V-Relais-Spule schalten würdest, und wo ein kleiner Stütz-Kondensator sinnvoll ist.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekter LED-Vorwiderstand: (12 - 9) / 0,02 = 150 Ω (E12-Normwert 150 Ω oder 180 Ω; P = 0,06 W < 0,25 W)', points: 4 },
        { criterion: 'Schlüssige Transistor-Wahl (z. B. Logic-Level-N-Kanal-MOSFET + 10 kΩ Pull-Down + ca. 220 Ω Gate-Schutzwiderstand)', points: 3 },
        { criterion: 'Freilaufdiode für induktive Last (Relais) korrekt benannt + Stütz-/Glättungskondensator an der Versorgung sinnvoll erklärt', points: 3 },
      ],
      solution: `1. **LED-Vorwiderstand (3 weiße LEDs in Reihe → $U_{F,\\text{ges}} = 3 \\cdot 3{,}0 = 9{,}0\\,\\text{V}$):**
   - $U_R = 12 - 9 = 3{,}0\\,\\text{V} \\implies R_V = 3{,}0 / 0{,}02 = 150\\,\\Omega$ (exakter E12-Wert! Alternativ $180\\,\\Omega$ für sanfte $16{,}7\\,\\text{mA}$).
   - Verlustleistung: $P_R = 3{,}0 \\cdot 0{,}02 = 0{,}06\\,\\text{W} \\ll 0{,}25\\,\\text{W}$ ✓
2. **Transistor-Stufe:**
   - Ideal ist ein **Logic-Level-N-Kanal-MOSFET** (Low-Side zwischen LED-Kathode und GND, Source an GND, Drain an LED-Strang): schaltet schon bei 3,3 V voll durch, zieht praktisch keinen Dauerstrom vom Pin.
   - Hilfswiderstände: **10 kΩ Pull-Down** von Gate nach GND (verhindert Einschalten beim Booten/offenen Pin) + kleiner Gate-Serienwiderstand (z. B. **220 Ω**) zum Schutz des Pins vor Umladestromspitzen.
3. **Schutz & Entstörung:**
   - Bei einer Relais-Spule ist zwingend eine **Freilaufdiode** (z. B. 1N4007, Kathode an +12 V, Anode an Drain) antiparallel zur Spule nötig, um die Abschalt-Spannungsspitze abzufangen.
   - Ein **100-nF-/100-µF-Kondensator** parallel zur 12-V-Versorgung puffert Schaltspitzen ab.`,
    },
  };

  /* ============================================================================
     STUFE 4: WECHSELSTROM, NETZTEILE & SICHERE PRAXIS
     ============================================================================ */

  const s4: Stage = {
    id: 'selk-st4',
    name: 'Stufe 4: Wechselstrom, Netzteile & Sichere Praxis',
    goal: 'Wechselstrom (50 Hz, 230 V Effektivwert) und Transformatoren verstehen, Fehler mit dem Multimeter diagnostizieren sowie Schutzorgane und Sicherheitsregeln anwenden.',
    sheet: `# Elektrotechnik Stufe 4 – Spickzettel

- **DC vs. AC & 50-Hz-Netz:**
  - **Gleichstrom (DC):** konstante Polarität (Batterien, USB, Platinen).
  - **Wechselstrom (AC):** sinusförmiger Richtungswechsel; Europa: **$f = 50\\,\\text{Hz}$** → Periodendauer **$T = \\frac{1}{f} = 20\\,\\text{ms}$** (100 Nulldurchgänge/Sekunde).
  - **Effektivwert vs. Scheitelwert:** $230\\,\\text{V}$ ist der **Effektivwert** ($U_{\\text{eff}}$); die echte Spitze liegt bei **$\\hat{u} = U_{\\text{eff}} \\cdot \\sqrt{2} \\approx 325\\,\\text{V}$**!
- **Transformator & Netzteil:**
  - **$\\frac{U_2}{U_1} = \\frac{N_2}{N_1}$** — funktioniert **nur mit Wechselspannung** (sich änderndes Magnetfeld!).
  - Netzteil-Kette: Transformieren → Gleichrichten (Diodenbrücke) → Glätten (Kondensator) → Regeln (stabile DC).
- **Messen mit dem Multimeter:**
  - **Spannung (V):** immer **PARALLEL** (sehr hoher Innenwiderstand).
  - **Strom (A):** immer **IN REIHE** (Stromkreis auftrennen! Niemals parallel an eine Quelle → Kurzschluss!).
  - **Widerstand (Ω) / Durchgang:** immer **SPANNUNGSFREI**!
  - **Reale Quelle:** $U_{\\text{Klemm}} = U_0 - I \\cdot R_i$ (schwache Batterie bricht unter Last ein!).
- **Elektrische Sicherheit:**
  - **Leitungsschutzschalter (LS, z. B. B16):** schützt Kabel vor Überlast/Kurzschluss (Brand).
  - **FI-Schalter (RCD, 30 mA):** vergleicht Hin- & Rückstrom (L vs. N) und trennt bei Fehlerstrom in $< 40\\,\\text{ms}$ (**Personenschutz**!).
  - **Schutzleiter (PE, grün-gelb):** erdet Metallgehäuse, damit im Fehlerfall sofort Sicherung/FI auslöst.
  - **5 Sicherheitsregeln (VDE):** 1. Freischalten · 2. Gegen Wiedereinschalten sichern · 3. Spannungsfreiheit feststellen · 4. Erden & kurzschließen · 5. Benachbarte Teile abdecken.`,
    lessons: [
      /* ---------- Lektion 10 ---------- */
      {
        id: 'selk-l10',
        title: 'Gleichstrom (DC) vs. Wechselstrom (AC), 50 Hz, Effektivwert (230 V) & Transformator',
        goal: 'DC und AC sicher abgrenzen, Frequenz/Periode, Scheitelwert und Transformator-Gleichung berechnen und den Netzteil-Aufbau verstehen.',
        set: makeSet('selk-l10-set', now, {
          kind: 'math',
          topic: 'DC vs. AC, 50 Hz, Effektivwert & Transformator',
          intro: 'Aus der Steckdose kommen 230 V — doch in Wahrheit schnellt die Spannung 100-mal pro Sekunde auf 325 V hoch! Warum nutzen wir überhaupt Wechselstrom?',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Vom Kraftwerk bis zum 5-V-USB-Anschluss',
            role: 'Energie-Techniker',
            setting: 'Du verfolgst die Energie auf ihrem Weg von der 230-V-Steckdose über Transformator, Gleichrichter und Glättung bis zur sauberen Gleichspannung im Smartphone.',
            goal: '50-Hz-Sinus, Effektiv-/Scheitelwert, Transformator-Übersetzung und Netzteil-Stufen sicher beherrschen.',
          },
          glossary: [
            { term: 'Wechselstrom (AC)', def: 'Strom, dessen Richtung und Stärke periodisch (meist sinusförmig) wechseln; im europäischen Netz mit f = 50 Hz.' },
            { term: 'Effektivwert U_eff', def: 'Diejenige Gleichspannung, die an einem Widerstand dieselbe Wärmeleistung erzeugt wie die Wechselspannung (Steckdose: 230 V).' },
            { term: 'Scheitelwert û', def: 'Maximale Spitzenamplitude der Sinuswelle: û = U_eff · √2 ≈ U_eff · 1,414 (bei 230 V also ca. 325 V!).' },
            { term: 'Transformator', def: 'Zwei magnetisch gekoppelte Spulen auf einem Eisenkern, die Wechselspannungen verlustarm hoch- oder heruntersetzen: U₂/U₁ = N₂/N₁.' },
          ],
          bites: [
            {
              title: 'Gleichstrom (DC) vs. Wechselstrom (AC) & die 50-Hz-Welle',
              text: 'Bei **Gleichstrom (DC)** fließen Ladungen stets in derselben Richtung bei fester Spannung — perfekt für Batterien, LEDs und Chips. Im öffentlichen Stromnetz fließt dagegen **Wechselstrom (AC)**: Spannung und Stromrichtung wechseln sinusförmig im Takt der **Netzfrequenz $f = 50\\,\\text{Hz}$** (50 volle Schwingungen pro Sekunde). Eine volle Periode dauert **$T = \\frac{1}{f} = \\frac{1}{50}\\,\\text{s} = 0{,}02\\,\\text{s} = 20\\,\\text{ms}$** — dabei passiert die Spannung 100-mal pro Sekunde den Nullpunkt! Hauptgrund für AC im Netz: Wechselspannung lässt sich mit Transformatoren mühelos auf Hunderttausende Volt hochspannen, wodurch die Übertragungsverluste ($P = I^2 \\cdot R$) über lange Strecken winzig bleiben.',
              analogy: 'DC ist wie eine Einbahnstraße; AC wie eine Säge, die 50-mal pro Sekunde blitzschnell vor- und zurückzieht und dabei zuverlässig Arbeit verrichtet.',
              takeaway: 'Europa-Netz: $f = 50\\,\\text{Hz}$, Periodendauer $T = 20\\,\\text{ms}$. AC macht verlustarme Fernübertragung per Transformator erst möglich!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie viele Millisekunden dauert eine vollständige Schwingung einer 50-Hz-Wechselspannung?',
                options: ['2 ms', '20 ms', '50 ms'],
                correct: 1,
                why: '$T = 1 / f = 1 / 50\\,\\text{s} = 0{,}02\\,\\text{s} = 20\\,\\text{ms}$.',
              },
            },
            {
              title: 'Effektivwert (230 V) vs. Scheitelwert (325 V)',
              text: 'Da eine Sinusspannung dauernd zwischen $+\\hat{u}$ und $-\\hat{u}$ pendelt, gibt man den **Effektivwert $U_{\\text{eff}}$** an: Er entspricht genau der Gleichspannung, die an einer Heizspirale dieselbe Wärmeleistung abgibt. Für jede reine Sinuskurve gilt der Umrechnungsfaktor $\\sqrt{2} \\approx 1{,}414$: **$\\hat{u} = U_{\\text{eff}} \\cdot \\sqrt{2}$**. Bei unserer Steckdose ($U_{\\text{eff}} = 230\\,\\text{V}$) liegt die reale Spitzenspannung also bei **$230 \\cdot 1{,}414 \\approx 325\\,\\text{V}$** — entscheidend für die Spannungsfestigkeit von Isolierungen und Kondensatoren!',
              analogy: 'Der Effektivwert ist die gleichmäßige „Durchschnitts-Heizwirkung“ — aber die Isolierung muss immer die volle Spitzenwelle ($325\\,\\text{V}$) aushalten.',
              takeaway: 'Sinus-Spitze = Effektivwert × $\\sqrt{2}$ ($230\\,\\text{V} \\to \\approx 325\\,\\text{V}$)!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die tatsächliche maximale Spannungsspitze an einer 230-V-Steckdose überschreitet 300 V.',
                answer: true,
                why: 'Ja! $\\hat{u} = 230\\,\\text{V} \\cdot \\sqrt{2} \\approx 325\\,\\text{V}$ (von Spitze zu Spitze sogar $650\\,\\text{V}$!).',
              },
            },
            {
              title: 'Transformator ($U_2 / U_1 = N_2 / N_1$) & die Netzteil-Kette',
              text: 'Ein **Transformator** koppelt eine Primärspule ($N_1$ Windungen) über einen Eisenkern magnetisch mit einer Sekundärspule ($N_2$ Windungen). Das Übersetzungsverhältnis lautet: **$\\frac{U_2}{U_1} = \\frac{N_2}{N_1}$** (doppelt so viele Windungen = doppelte Spannung, halber Strom!). Entscheidend nach Faradays Induktionsgesetz: **Ein Transformator funktioniert NUR mit Wechselspannung** — Gleichspannung erzeugt ein starres Magnetfeld, induziert $0\\,\\text{V}$ und überhitzt die Spule! Ein klassisches Netzteil macht dann aus 230 V AC saubere Gleichspannung in 4 Stufen: **1. Transformieren** (Spannung senken) → **2. Gleichrichten** (Diodenbrücke klappt negative Halbwellen hoch) → **3. Glätten** (Elko bügelt die Wellen aus) → **4. Regeln** (feste z. B. 5 V DC).',
              analogy: 'Der Transformator ist wie ein Zahnradgetriebe für elektrische Spannung — es dreht sich aber nur, wenn sich das Magnetfeld ständig bewegt (AC)!',
              takeaway: '$U_2 = U_1 \\cdot (N_2 / N_1)$ gilt nur bei AC! Netzteil-Kette: Transformieren → Gleichrichten → Glätten → Regeln.',
              pitfall: 'Schließe niemals eine Batterie (DC) an einen Netztransformator an — ohne Wechselwirkung wirkt die Primärspule fast wie ein Kurzschluss!',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Ein Transformator hat $N_1 = 500$ und $N_2 = 50$ Windungen an $U_1 = 230\\,\\text{V}$ AC. Welche Sekundärspannung $U_2$ entsteht idealerweise?',
                options: ['23 V', '2.300 V', '0 V'],
                correct: 0,
                why: '$U_2 = 230 \\cdot (50 / 500) = 230 / 10 = 23\\,\\text{V}$.',
              },
            },
          ],
          figures: [
            {
              caption: 'Gleichstrom (DC) und Wechselstrom (AC) im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Gleichstrom (DC) vs. Wechselstrom (AC)',
                columns: [
                  {
                    title: 'Gleichstrom (DC)',
                    items: ['Feste Richtung & Polarität (+ / −)', 'Batterien, Solarzellen, USB, Platinen', 'Direkt speicherbar in Akkus', 'Nicht direkt transformierbar'],
                  },
                  {
                    title: 'Wechselstrom (AC)',
                    items: ['Sinusförmiger Richtungswechsel (50 Hz)', 'Steckdose & Stromnetz (230 V eff.)', 'Einfach per Transformator wandelbar', 'Für Elektronik erst gleichrichten'],
                  },
                ],
              },
            },
            {
              caption: 'Sinusförmige 50-Hz-Wechselspannung: Eine volle Periode dauert T = 20 ms, die Spitze erreicht 325 V.',
              diagram: {
                type: 'wave',
                title: '50-Hz-Sinuswelle (U_eff = 230 V, û ≈ 325 V)',
                x: 'Zeit t (1 Periode = 20 ms)',
                y: 'Spannung u(t)',
                waves: [{ label: '230 V AC (50 Hz)', freq: 2, amp: 0.9 }],
                showLength: true,
                showAmp: true,
              },
            },
          ],
          example: {
            problem: 'Ein Klingeltransformator reduziert $U_1 = 230\\,\\text{V}$ AC mit $N_1 = 2.300$ Primär- auf $N_2 = 120$ Sekundärwindungen. Berechne $U_2$ (effektiv) und den zugehörigen Scheitelwert $\\hat{u}_2$.',
            steps: [
              'Transformator-Gleichung: $U_2 = U_1 \\cdot \\frac{N_2}{N_1} = 230 \\cdot \\frac{120}{2.300} = 12\\,\\text{V}$ (Effektivwert).',
              'Scheitelwert: $\\hat{u}_2 = U_2 \\cdot \\sqrt{2} \\approx 12 \\cdot 1{,}414 \\approx 17{,}0\\,\\text{V}$.',
            ],
            answer: 'Der Transformator liefert `12 V` AC effektiv (Spitze ca. `17 V`).',
          },
          labs: [
            {
              type: 'formula',
              title: 'Transformator-Rechner U₂ = U₁ · (N₂ / N₁)',
              expr: 'U * Nb / Na',
              vars: [
                { name: 'U', label: 'Primärspannung U₁', min: 12, max: 400, step: 1, value: 230, unit: 'V' },
                { name: 'Na', label: 'Windungen N₁', min: 100, max: 2000, step: 50, value: 1000, unit: '' },
                { name: 'Nb', label: 'Windungen N₂', min: 10, max: 1000, step: 10, value: 50, unit: '' },
              ],
              plot: 'Nb',
              result: { label: 'Sekundärspannung U₂', unit: 'V' },
              ask: 'Verändere die Sekundärwindungen N₂ und prüfe, wann aus 230 V exakt 11,5 V (N₂ = 50) oder 23 V (N₂ = 100) entstehen!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Das europäische Stromnetz schwingt mit $f = 50\\,\\text{Hz}$. Wie lang ist eine volle Periodendauer $T = 1 / f$ in **Millisekunden (ms)**?',
              answer: { type: 'number', value: '20', tolerance: 0.2 },
              hints: ['$T = 1 / 50 = 0{,}02\\,\\text{s}$; für Millisekunden mal `1.000`.'],
              steps: ['$T = 0{,}02\\,\\text{s} = 20\\,\\text{ms}$'],
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Eine sinusförmige Wechselspannung hat den Effektivwert $U_{\\text{eff}} = 10\\,\\text{V}$. Wie hoch ist ihr Scheitelwert $\\hat{u} = U_{\\text{eff}} \\cdot \\sqrt{2}$ in Volt (rechne mit $\\sqrt{2} \\approx 1{,}414$)?',
              answer: { type: 'number', value: '14.14', tolerance: 0.2 },
              hints: ['Multipliziere $10\\,\\text{V} \\cdot 1{,}414$.'],
              steps: ['$\\hat{u} = 10 \\cdot 1{,}414 = 14{,}14\\,\\text{V}$'],
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 2,
              problem: 'Ein Transformator hat $N_1 = 1.000$ Primär- und $N_2 = 50$ Sekundärwindungen an $U_1 = 230\\,\\text{V}$ AC. Welche Sekundärspannung $U_2$ (in Volt) liegt an?',
              answer: { type: 'number', value: '11.5', tolerance: 0.1 },
              hints: ['$U_2 = 230 \\cdot (50 / 1.000)$.'],
              steps: ['$U_2 = 230 \\cdot 0{,}05 = 11{,}5\\,\\text{V}$'],
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Finde den physikalischen Denkfehler in diesem Bastel-Vorhaben.',
              steps: [
                'Ein Bastler möchte aus einer 12-V-Autobatterie (Gleichspannung) unterwegs 120 V erzeugen.',
                'Er schließt die 12-V-Batterie direkt an die Primärspule eines Transformators mit dem Verhältnis 1:10 an.',
                'Er erwartet, dass am Ausgang dauerhaft stabile 120 V erscheinen.',
              ],
              errorIndex: 2,
              fixes: [
                'Ein Transformator braucht ein sich zeitlich änderndes Magnetfeld (Wechselspannung)! Mit Gleichstrom entsteht keine dauerhafte Ausgangsspannung (0 V) und die Primärspule überhitzt.',
                'Ein Transformator kann Spannungen immer nur verkleinern, niemals vergrößern.',
                'Autobatterien liefern bereits 50-Hz-Wechselspannung.',
              ],
              correctFix: 0,
              hints: ['Funktioniert magnetische Induktion im Transformator mit konstanter Gleichspannung?'],
            },
            {
              type: 'order',
              level: 3,
              prompt: 'Boss-Check: Bringe die 4 Stufen eines klassischen Netzteils (von 230 V AC zu sauberer 5 V DC) in die richtige Reihenfolge.',
              items: [
                '1. Transformieren: Wechselspannung von 230 V auf z. B. 9 V AC absenken',
                '2. Gleichrichten: Diodenbrücke macht aus beiden Halbwellen pulsierende Gleichspannung',
                '3. Glätten: Großer Elektrolytkondensator füllt die Spannungstäler auf',
                '4. Regeln: Spannungsregler liefert konstante, lastunabhängige 5,0 V DC',
              ],
              hints: ['Starte bei 230 V AC am Netz und ende bei der glatten 5-V-Gleichspannung.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 11 ---------- */
      {
        id: 'selk-l11',
        title: 'Messen mit dem Multimeter & Fehlersuche (Kurzschluss, Unterbrechung, Innenwiderstand)',
        goal: 'Spannung, Strom und Widerstand sicher messen, Kurzschluss vs. Unterbrechung systematisch diagnostizieren und Innenwiderstand berechnen.',
        set: makeSet('selk-l11-set', now, {
          kind: 'math',
          topic: 'Multimeter-Messung & Fehlersuche',
          intro: 'Eine einzige falsche Steckbuchse am Multimeter lässt sofort die interne Sicherung durchbrennen — hier lernst du, wie Profis sicher messen und Fehler in Sekunden finden!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Werkstatt-Diagnose: Warum bleibt die Schaltung tot?',
            role: 'Mess- & Service-Techniker',
            setting: 'Auf deiner Werkbank liegt eine 12-V-Lampenschaltung, die plötzlich nicht mehr leuchtet. Mit Multimeter und Schaltungs-Labor spürst du den Fehler systematisch auf.',
            goal: 'Alle drei Multimeter-Modi sicher anwenden, Unterbrechung von Kurzschluss unterscheiden und Klemmenspannung unter Last berechnen.',
          },
          glossary: [
            { term: 'Voltmeter (Spannungsmessung)', def: 'Wird immer PARALLEL zum Bauteil gehalten; hat sehr hohen Innenwiderstand (~10 MΩ), um die Schaltung kaum zu beeinflussen.' },
            { term: 'Amperemeter (Strommessung)', def: 'Wird immer IN REIHE in den aufgetrennten Stromkreis geschaltet; sehr kleiner Innenwiderstand (Kurzschlussgefahr bei Parallelanschluss!).' },
            { term: 'Unterbrechung (Open Circuit)', def: 'Unterbrochener Leiter (Kabelbruch, offener Schalter): R → ∞, I = 0, volle Quellspannung liegt über der offenen Stelle an.' },
            { term: 'Innenwiderstand R_i', def: 'Unvermeidlicher Eigenwiderstand realer Batterien/Quellen: Unter Last sinkt die Klemmenspannung auf U_Klemm = U₀ − I · R_i.' },
          ],
          bites: [
            {
              title: 'Die drei goldenen Multimeter-Regeln (V, A, Ω)',
              text: 'Ein **Multimeter** vereint drei Messgeräte — mit völlig unterschiedlichen Anschlussregeln! **1. Spannung (V)** misst du immer **PARALLEL** zu zwei Punkten (das Gerät hat ca. $10\\,\\text{M}\\Omega$ Innenwiderstand, es fließt praktisch kein Strom). **2. Strom (A)** misst du immer **IN REIHE**: Stromkreis auftrennen und das Messgerät dazwischen schalten! Weil ein Amperemeter fast $0\\,\\Omega$ Widerstand hat, erzeugt paralleles Anlegen an eine Spannungsquelle sofort einen **Kurzschluss**! **3. Widerstand ($\\Omega$) & Durchgang** misst du immer **SPANNUNGSFREI** (Quelle vorher trennen, sonst verfälscht fremde Spannung das Ergebnis oder beschädigt das Gerät).',
              analogy: 'Spannung messen = Druckmesser seitlich ans Rohr halten (parallel); Strom messen = Wasseruhr direkt ins aufgeschnittene Rohr einsetzen (in Reihe)!',
              takeaway: 'Spannung = PARALLEL · Strom = IN REIHE (Kreis öffnen!) · Widerstand = SPANNUNGSFREI!',
              pitfall: 'Steckt die rote Messstrippe noch in der `10A`-Buchse und du misst versehentlich „Spannung“ an einer Batterie, knallt sofort die Gerätesicherung!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie schließt man ein Multimeter an, um die **Stromstärke** durch eine Lampe zu messen?',
                options: [
                  'Parallel direkt an beide Kontakte der Lampe',
                  'In Reihe, indem man die Leitung auftrennt und das Messgerät dazwischen schaltet',
                  'Spannungsfrei im Ohm-Bereich bei abgeklemmter Batterie',
                ],
                correct: 1,
                why: 'Für Strom muss derselbe Strom durch das Messgerät fließen → immer **in Reihe**!',
              },
            },
            {
              title: 'Unterbrechung vs. Kurzschluss sicher erkennen',
              text: 'Fast jeder Defekt in Gleichstromschaltungen fällt in eine von zwei Kategorien: Bei einer **Unterbrechung** (Kabelbruch, durchgebrannte Sicherung, offener Schalter) ist der Widerstand unendlich ($R \\to \\infty$), der Strom ist **$0\\,\\text{A}$** — und überraschenderweise misst das Voltmeter **über der offenen Bruchstelle die volle Quellspannung $U_0$**, während am Verbraucher $0\\,\\text{V}$ anliegen! Bei einem **Kurzschluss** (versehentliche Drahtbrücke, defekte Isolierung) fällt der Widerstand nahe **$0\\,\\Omega$**: Es fließt extrem hoher Strom, Sicherungen lösen aus und die Spannung an der kurzgeschlossenen Stelle bricht auf **$\\approx 0\\,\\text{V}$** ein.',
              analogy: 'Unterbrechung = geschlossenes Ventil (voller Druck steht genau am Ventil an, dahinter 0); Kurzschluss = geplatztes Rohr (alles strömt vorbei, Druck bricht zusammen).',
              takeaway: 'Unterbrechung: $I = 0$, volle Spannung über der Bruchstelle. Kurzschluss: extremer Strom, Spannung bricht auf $\\approx 0\\,\\text{V}$ ein.',
              check: {
                type: 'tf',
                statement: 'Misst man bei einem geschlossenen Stromkreis direkt über einem geöffneten (defekten) Schalter die volle Quellspannung (12 V), deutet das auf eine Unterbrechung an genau diesem Schalter hin.',
                answer: true,
                why: 'Genau! Da kein Strom fließt, fällt an den übrigen Bauteilen 0 V ab — die gesamte Quellspannung steht über der offenen Stelle an.',
              },
            },
            {
              title: 'Reale Spannungsquellen & Innenwiderstand ($R_i$)',
              text: 'Warum zeigt eine fast leere AA-Batterie am Multimeter oft noch stolze $1{,}45\\,\\text{V}$ an — aber die Taschenlampe geht trotzdem nicht an? Jede reale Quelle verhält sich wie eine ideale Quelle $U_0$ in Reihe mit einem **Innenwiderstand $R_i$**. Im Leerlauf ($I = 0$) misst du volle $U_0$. Sobald aber Laststrom $I$ fließt, fällt Spannung im Inneren der Batterie ab: **$U_{\\text{Klemm}} = U_0 - I \\cdot R_i$**. Alte Batterien bekommen einen hohen Innenwiderstand — ihre Klemmenspannung bricht unter Last sofort zusammen! Teste genau dieses Prinzip im **Schaltungs-Labor**: Der Vorwiderstand $R_1$ spielt dort den Innenwiderstand der Quelle — schaltest du die zweite Lampe ($S_2$) dazu, steigt der Strom und die Spannung am Knoten `N3` fällt von $8{,}0\\,\\text{V}$ auf $6{,}0\\,\\text{V}$ ab!',
              analogy: 'Ein alter Gartenschlauch mit Kalkablagerungen zeigt bei geschlossenem Hahn vollen Druck — aber sobald du den Hahn aufdrehst, kommt nur ein schwaches Rinnsal.',
              takeaway: 'Batterien immer **unter Last** prüfen! Reale Klemmenspannung: $U_{\\text{Klemm}} = U_0 - I \\cdot R_i$.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Eine Batterie hat $U_0 = 12\\,\\text{V}$ und $R_i = 0{,}5\\,\\Omega$. Welche Klemmenspannung misst du bei einem Laststrom von $I = 4\\,\\text{A}$?',
                options: ['12 V', '10 V', '14 V'],
                correct: 1,
                why: '$U_{\\text{Klemm}} = U_0 - I \\cdot R_i = 12 - 4 \\cdot 0{,}5 = 10\\,\\text{V}$.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei Betriebsarten des Multimeters im sicheren Praxis-Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Multimeter richtig anschließen',
                columns: [
                  {
                    title: 'Spannung (V)',
                    items: ['Anschluss: PARALLEL', 'Schaltung bleibt eingeschaltet', 'Sehr hoher Innenwiderstand (~10 MΩ)', 'Sicherster Standard-Messmodus'],
                  },
                  {
                    title: 'Strom (A / mA)',
                    items: ['Anschluss: IN REIHE (Kreis öffnen)', 'Rote Leitung in mA/10A-Buchse', 'Sehr kleiner Innenwiderstand', 'NIEMALS parallel an Quelle!'],
                  },
                  {
                    title: 'Widerstand (Ω)',
                    items: ['Schaltung SPANNUNGSFREI!', 'Bauteil ggf. einseitig auslöten', 'Multimeter nutzt eigene Prüfspannung', 'Ideal für Durchgangs-/Kabelbruch-Test'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Eine ältere 12-V-Batterie ($U_0 = 12{,}0\\,\\text{V}$) bricht beim Einschalten eines 2-A-Verbrauchers auf $U_{\\text{Klemm}} = 10{,}4\\,\\text{V}$ ein. Wie groß ist ihr Innenwiderstand $R_i$?',
            steps: [
              'Innerer Spannungsabfall: $\\Delta U = U_0 - U_{\\text{Klemm}} = 12{,}0 - 10{,}4 = 1{,}6\\,\\text{V}$.',
              'Nach dem Ohmschen Gesetz: $R_i = \\Delta U / I = 1{,}6\\,\\text{V} / 2\\,\\text{A} = 0{,}8\\,\\Omega$.',
            ],
            answer: 'Der Innenwiderstand beträgt `0,8 Ω` (für eine gesunde Autobatterie viel zu hoch — sie ist verschlissen!).',
          },
          labs: [
            {
              type: 'circuit',
              preset: 'mixed',
              mode: 'dc',
              voltage: 12,
              resistance: 60,
              ask: 'Nutze die Messspitzen im Schaltungs-Labor! Klicke R1, R2, S1 und S2 an: Simuliere eine Unterbrechung (S1 öffnen → volle 12 V über S1!) und prüfe den Spannungseinbruch an N3 beim Zuschalten von S2 (R1 als Innenwiderstand)!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Messregel der richtigen Betriebsart des Multimeters zu.',
              groups: ['Spannung (V)', 'Strom (A)', 'Widerstand (Ω)'],
              items: [
                { text: 'Immer parallel zum Bauteil anlegen', group: 0 },
                { text: 'Sehr hoher Innenwiderstand (~10 MΩ)', group: 0 },
                { text: 'Stromkreis auftrennen und in Reihe schalten', group: 1 },
                { text: 'Parallelanschluss an eine Batterie löst die Gerätesicherung aus', group: 1 },
                { text: 'Nur an komplett spannungsfreier Schaltung messen', group: 2 },
                { text: 'Deckt Kabelbrüche über Durchgangsprüfung auf', group: 2 },
              ],
              hints: ['V = parallel, A = in Reihe, Ω = spannungsfrei.'],
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Warum brennt bei diesem Messversuch sofort die interne Sicherung des Multimeters durch?',
              steps: [
                'Ein Schüler möchte testen, wie stark eine volle 12-V-Batterie ist.',
                'Er steckt das rote Messkabel in die 10-A-Strombuchse und stellt den Drehschalter auf Gleichstrom (A).',
                'Dann hält er beide Messspitzen direkt parallel an den Plus- und Minuspol der Batterie.',
              ],
              errorIndex: 2,
              fixes: [
                'Ein Amperemeter hat fast 0 Ω Widerstand — direkt parallel an einer Batterie erzeugt es einen Kurzschluss! Strom darf immer nur **in Reihe** zu einer Last gemessen werden.',
                'Für 12 V Gleichspannung muss man die 230-V-Wechselstrom-Buchse nehmen.',
                'Eine 12-V-Batterie kann gar keinen Strom durch ein Multimeter schicken.',
              ],
              correctFix: 0,
              hints: ['Was passiert, wenn du einen nahezu 0-Ω-Messshunt direkt zwischen + und − einer Batterie klemmst?'],
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 2,
              problem: 'Eine 9-V-Blockbatterie ($U_0 = 9{,}0\\,\\text{V}$) hat einen Innenwiderstand von $R_i = 2\\,\\Omega$. Welche Klemmenspannung $U_{\\text{Klemm}} = U_0 - I \\cdot R_i$ (in Volt) liegt bei $I = 0{,}5\\,\\text{A}$ noch an?',
              answer: { type: 'number', value: '8', tolerance: 0.05 },
              hints: ['Rechne $9{,}0 - (0{,}5 \\cdot 2)$.'],
              steps: ['$U_{\\text{Klemm}} = 9{,}0 - 1{,}0 = 8{,}0\\,\\text{V}$'],
            },
            {
              type: 'multi',
              level: 2,
              prompt: 'Woran erkennst du bei einer Fehlersuche eine **Unterbrechung** (z. B. Kabelbruch oder defekter Schalter) in einem einfachen 12-V-Stromkreis?',
              options: [
                'Der Strom im Kreis beträgt 0 A',
                'Am Verbraucher fallen 0 V ab',
                'Über der offenen Bruchstelle misst das Voltmeter die vollen 12 V',
                'Die Zuleitung wird wegen extrem hohem Strom glühend heiß',
              ],
              correct: [0, 1, 2],
              hints: ['Glühende Leitungen sind das Zeichen eines Kurzschlusses — bei einer Unterbrechung fließt gar kein Strom!'],
            },
            {
              type: 'scenario',
              level: 3,
              prompt: 'Boss-Diagnose: Deine 12-V-Werkstattlampe bleibt dunkel! Führe eine sichere, systematische Fehlersuche mit dem Multimeter durch.',
              start: 's1',
              meters: [
                { id: 'sicherheit', label: 'Geräteschutz', init: 100, min: 0, max: 100, unit: '%' },
                { id: 'diagnose', label: 'Diagnose-Tempo', init: 0, min: 0, max: 100 },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Die 12-V-Arbeitslampe (Netzteil → Schalter → Lampe → GND) leuchtet nicht. Dein Multimeter liegt bereit. Was ist dein erster sicherer Messschritt?',
                  choices: [
                    {
                      text: 'Multimeter auf Gleichspannung (20 V DC) stellen und parallel an den Ausgang des Netzteils messen.',
                      next: 's2',
                      score: 2,
                      feedback: 'Perfekt! Erst prüfen, ob die Quelle überhaupt 12 V liefert — im sicheren Volt-Modus passiert nichts.',
                      effects: { diagnose: 35 },
                    },
                    {
                      text: 'Multimeter im 10-A-Strommodus direkt an Plus und Minus des Netzteils halten.',
                      next: 's2',
                      score: 0,
                      feedback: 'Achtung, Kurzschluss! Ein Amperemeter gehört niemals parallel an eine Quelle — die Gerätesicherung fliegt.',
                      effects: { sicherheit: -45, diagnose: 5 },
                    },
                    {
                      text: 'Im Ohm-Modus bei eingeschaltetem 12-V-Netzteil den Widerstand der Lampe messen.',
                      next: 's2',
                      score: 1,
                      feedback: 'Unsauber: Widerstände misst man nur spannungsfrei, sonst verfälscht fremde Spannung die Messung.',
                      effects: { sicherheit: -15, diagnose: 15 },
                    },
                  ],
                },
                {
                  id: 's2',
                  text: 'Das Netzteil liefert saubere 12,0 V. Du schaltest den Schalter auf EIN, misst direkt an der Lampe **0,0 V**, aber direkt über den beiden Kontakten des Schalters **12,0 V**! Was sagt dir dieses Messbild?',
                  choices: [
                    {
                      text: 'Der Schalter hat eine innere Unterbrechung — obwohl er auf EIN steht, schließt er den Kontakt nicht!',
                      next: 's3',
                      score: 2,
                      feedback: 'Volltreffer! Volle 12 V über einem geschlossenen Schalter beweisen eindeutig eine Unterbrechung im Schalter.',
                      effects: { diagnose: 35 },
                    },
                    {
                      text: 'Die Lampe hat einen Kurzschluss und zieht zu viel Strom.',
                      next: 's3',
                      score: 0,
                      feedback: 'Bei einem Kurzschluss in der Lampe wäre die Spannung über einem intakten geschlossenen Schalter 0 V und das Netzteil ginge in Überlast.',
                      effects: { diagnose: 5 },
                    },
                  ],
                },
                {
                  id: 's3',
                  text: 'Du willst deinen Verdacht gegen den Schalter per Durchgangs-/Widerstandsmessung (Ω) endgültig bestätigen. Wie gehst du vor?',
                  choices: [
                    {
                      text: 'Netzteil zuerst abschalten/trennen, dann im Ω-Bereich über den Schalter messen (OL / ∞ Ω trotz EIN bestätigt Defekt) und Schalter tauschen.',
                      score: 2,
                      feedback: 'Vorbildlich! Spannungsfrei gemessen, Defekt eindeutig bewiesen und sicher behoben — die Lampe leuchtet wieder!',
                      effects: { diagnose: 30 },
                    },
                    {
                      text: 'Netzteil eingeschaltet lassen und mit einer Büroklammer direkt am Netzteil-Ausgang testen.',
                      score: 0,
                      feedback: 'Gefährlich! Ungesicherte Brücken am Netzteil provozieren Kurzschlüsse; Widerstandsmessung immer spannungsfrei!',
                      effects: { sicherheit: -40 },
                    },
                  ],
                },
              ],
              hints: ['Denk an die 3 Regeln: Spannung parallel, Strom in Reihe, Widerstand spannungsfrei — und volle Spannung an einem geschlossenen Schalter = Unterbrechung!'],
              explain: 'Systematische Fehlersuche startet mit Spannungsmessung (parallel), erkennt Unterbrechungen an 12 V über offenen Kontakten und prüft Widerstände immer spannungsfrei.',
            },
          ],
        }),
      },

      /* ---------- Lektion 12 ---------- */
      {
        id: 'selk-l12',
        title: 'Elektrische Sicherheit (FI-Schalter, Sicherung, Erdung) & eigene Schaltung planen',
        goal: 'Wirkung von Strom auf den Körper, FI-Schalter, Sicherung, Schutzleiter und die 5 Sicherheitsregeln anwenden und eigene 12-V-Projekte sicher planen.',
        set: makeSet('selk-l12-set', now, {
          kind: 'math',
          topic: 'Elektrische Sicherheit & Projektplanung',
          intro: 'Schützt eine 16-A-Sicherung dein Leben — oder brauchst du dafür zwingend den FI-Schalter? Das Finale macht dich fit für sichere Elektronik-Praxis!',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Finale: Sicherheits-Profi & eigenes Elektronik-Projekt',
            role: 'Verantwortlicher Elektronik-Projektleiter',
            setting: 'In deiner Werkstatt löst plötzlich der FI-Schalter aus, und gleichzeitig steht die Planung deiner eigenen 12-V-Steuerschaltung an. Sicherheit geht immer vor!',
            goal: 'Schutzorgane (LS, FI, PE) und die 5 Sicherheitsregeln souverän beherrschen und eine eigene Kleinspannungsschaltung sauber planen.',
          },
          glossary: [
            { term: 'FI-Schalter (RCD)', def: 'Fehlerstrom-Schutzschalter (typ. 30 mA): Vergleicht Hin- und Rückstrom (L vs. N) und trennt bei Abweichung in < 40 ms (Personenschutz!).' },
            { term: 'Leitungsschutzschalter (LS)', def: '„Sicherung“ (z. B. B16 = 16 A): Schützt Leitungen vor Überhitzung und Brand durch Überlast oder Kurzschluss — KEIN Personenschutz!' },
            { term: 'Schutzleiter (PE)', def: 'Grün-gelb isolierter Leiter, der leitfähige Metallgehäuse mit Erde verbindet, damit bei Isolationsfehler sofort FI oder Sicherung auslöst.' },
            { term: 'SELV (Kleinspannung)', def: 'Sicherheitskleinspannung (≤ 50 V AC oder ≤ 120 V DC, z. B. 5 V / 12 V Batterie/Steckernetzteil) — sicher für eigenes Basteln.' },
          ],
          hook: {
            title: 'Erst schätzen: Rettet dich eine 16-A-Sicherung vor einem tödlichen Stromschlag?',
            text: 'Ein Haushalts-Stromkreis ist mit einer ganz normalen **16-A-Sicherung** (Leitungsschutzschalter) abgesichert. Ab etwa **30–50 mA** (0,03–0,05 A) Wechselstrom durch den menschlichen Körper droht bereits lebensgefährliches Herzkammerflimmern! Löst die 16-A-Sicherung rechtzeitig aus, wenn jemand eine defekte 230-V-Leitung berührt?',
            analogy: 'Eine 16-A-Sicherung ist wie eine Schranke, die erst bei einem 16-Tonnen-LKW schließt — ein 50-Gramm-Stromschlag durch einen Menschen bemerkt sie gar nicht!',
            check: {
              type: 'choice',
              q: 'Reicht eine normale 16-A-Sicherung als Personenschutz gegen Stromschlag?',
              options: [
                'Nein! 16 A sind über 300-mal höher als ein lebensgefährlicher Körperstrom — Personenschutz leistet der FI-Schalter (30 mA)!',
                'Ja, sie trennt sofort bei 1 mA.',
                'Ja, solange man trockene Socken trägt.',
              ],
              correct: 0,
              why: 'Der Leitungsschutzschalter (16 A) schützt **Kabel vor Brand**; erst der **FI-Schalter (30 mA)** rettet Menschenleben!',
            },
          },
          bites: [
            {
              title: 'Wirkung auf den Körper & die 5 Sicherheitsregeln',
              text: 'Entscheidend für die Gefahr eines Stromschlags ist die **Stromstärke $I$** durch den Körper (und die Einwirkdauer): Ab ca. **10–15 mA AC** verkrampfen Muskeln (Loslassgrenze), ab ca. **30–50 mA AC** droht **Herzkammerflimmern**! Weil der Körperwiderstand (typisch ~1.000 Ω, bei nasser Haut deutlich geringer!) begrenzt ist, gelten Spannungen über **50 V AC** bzw. **120 V DC** als lebensgefährlich. Für eigene Experimente arbeitest du deshalb immer mit **Schutzkleinspannung (SELV, z. B. 5 V–12 V)**! Arbeiten am 230-V-Netz gehören ausschließlich in die Hände von Elektrofachkräften — dort gelten strikt die **5 Sicherheitsregeln (VDE)**: 1. Freischalten, 2. Gegen Wiedereinschalten sichern, 3. Spannungsfreiheit feststellen, 4. Erden und kurzschließen, 5. Benachbarte unter Spannung stehende Teile abdecken.',
              analogy: '5 V oder 12 V sind wie ein seichter Bach; 230 V Netzspannung ist ein reißender Strom — Respekt und klare Regeln sind Pflicht.',
              takeaway: 'Ab ~30 mA AC besteht Lebensgefahr! Selber basteln immer mit Kleinspannung (≤ 12 V / 24 V DC); am Netz nur Fachkräfte nach den 5 Sicherheitsregeln.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Größe entscheidet unmittelbar darüber, ob ein Stromschlag durch den menschlichen Körper lebensgefährlich wird?',
                options: [
                  'Die Stromstärke durch den Körper (insb. Herz) und die Einwirkdauer',
                  'Die Farbe der Kabelisolierung',
                  'Die Länge der Verlängerungsschnur',
                ],
                correct: 0,
                why: 'Die durch den Körper fließende Stromstärke (getrieben von der Spannung über den Körperwiderstand) und die Dauer bestimmen die Gefahr.',
              },
            },
            {
              title: 'Sicherung (LS), FI-Schalter (RCD) & Schutzleiter (PE)',
              text: 'Im modernen Sicherungskasten arbeiten drei Schutzmechanismen als Team zusammen: Der **Leitungsschutzschalter (LS, z. B. B16)** überwacht die maximale Stromstärke ($16\\,\\text{A} \\implies 3.680\\,\\text{W}$ bei $230\\,\\text{V}$) und schützt Kabel vor **Überlast und Kurzschluss** (Brandschutz). Der **FI-Schalter (RCD, 30 mA)** misst laufend, ob exakt derselbe Strom über den Außenleiter (**L**, braun/schwarz) hinein- und über den Neutralleiter (**N**, blau) zurückfließt: Fehlt auch nur $30\\,\\text{mA}$ (weil Strom über einen Menschen oder ein Gehäuse zur Erde abfließt!), trennt er in **unter 40 Millisekunden**! Der **Schutzleiter (PE, grün-gelb)** verbindet Metallgehäuse (Waschmaschine, Toaster) fest mit Erde — berührt innen ein loses Kabel das Gehäuse, löst der FI sofort aus, bevor du das Gehäuse überhaupt anfasst!',
              analogy: 'Der FI-Schalter ist ein ultra-schneller Türsteher, der am Eingang und Ausgang exakt nachzählt: Geht drinnen auch nur ein winziger Teil „verloren“, reißt er sofort die Stromzufuhr weg!',
              takeaway: 'LS (16 A) = Kabel-/Brandschutz · FI/RCD (30 mA) = Lebensretter (Personenschutz) · PE (grün-gelb) = Gehäuse-Erdung.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Der FI-Schalter vergleicht den Strom im Hinleiter (L) mit dem Rückleiter (N) und schaltet bei einem Differenzstrom ab ca. 30 mA blitzschnell ab.',
                answer: true,
                why: 'Genau so arbeitet das Summenstromwandler-Prinzip eines FI-Schalters (RCD)!',
              },
            },
            {
              title: 'Von der Idee zur eigenen sicheren Schaltung',
              text: 'Du hast jetzt das gesamte Rüstzeug, um eigene 5-V- oder 12-V-Schaltungen zu entwerfen! Geh dabei immer nach einem klaren **4-Schritte-Bauplan** vor: **(1) Anforderungen klären** (Spannung $U_0$, benötigte Ströme, Lastart: LED, Motor, Sensor), **(2) Bauteile berechnen** ($U = R \\cdot I$, LED-Vorwiderstand, Transistor + Pull-Down / Freilaufdiode, Verlustleistung $P$ mit Faktor 2 Reserve!), **(3) Schutz & Sicherheit einbauen** (Verpolungsschutz-Diode, passende Sicherung, saubere Kleinspannung) und **(4) Erst trocken prüfen, dann messen** (Sichtprüfung gegen Kurzschlüsse → Multimeter parallel an Versorgung → erst dann Last testen).',
              analogy: 'Wie beim Fliegen: Eine kurze Vorflug-Checkliste verhindert 99 % aller Kurzschlüsse und kaputten Bauteile.',
              takeaway: 'Erst rechnen (Strom & Leistung!), dann sauber aufbauen, vor dem Einschalten prüfen und mit dem Multimeter messen!',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Was solltest du bei einer selbst gebauten 12-V-Steckbrett-Schaltung **vor** dem ersten Einschalten unbedingt tun?',
                options: [
                  'Sichtprüfung auf Kurzschlüsse, korrekte Polung (Elkos/LEDs/Dioden) und richtige Widerstandswerte',
                  'Erst einmal 230 V direkt anlegen, um die Festigkeit zu prüfen',
                  'Alle Widerstände weglassen, damit sie heller leuchtet',
                ],
                correct: 0,
                why: 'Eine 30-sekündige Sichtprüfung (Polung + keine Kurzschlüsse zwischen + und GND) rettet Bauteile und Netzteile!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei Säulen der elektrischen Sicherheit im Haushalt — jede schützt vor einer anderen Gefahr.',
              diagram: {
                type: 'compare',
                title: 'LS-Schalter vs. FI-Schalter vs. Schutzleiter (PE)',
                columns: [
                  {
                    title: 'Leitungsschutz (LS 16 A)',
                    items: ['Schützt Leitungen vor Brand', 'Löst bei Überlast & Kurzschluss aus', 'Limit bei 230 V: 3.680 W', 'Kein ausreichender Personenschutz'],
                  },
                  {
                    title: 'FI-Schalter (RCD 30 mA)',
                    items: ['Lebensretter (Personenschutz)', 'Vergleicht Hin- & Rückstrom (L vs. N)', 'Trennt in < 40 ms bei 30 mA Fehler', 'Regelmäßig mit Prüftaste T testen'],
                  },
                  {
                    title: 'Schutzleiter (PE grün-gelb)',
                    items: ['Verbindet Metallgehäuse mit Erde', 'Leitet Fehlerstrom sicher ab', 'Löst FI/Sicherung sofort aus', 'Darf niemals abgeklemmt werden!'],
                  },
                ],
              },
            },
            {
              caption: 'Die 5 verbindlichen VDE-Sicherheitsregeln vor jeder Arbeit an elektrischen Anlagen.',
              diagram: safetyRulesFlow,
            },
          ],
          example: {
            problem: 'Du planst eine kleine 12-V-Werkstatt-Anzeige mit einer weißen LED ($U_F = 3{,}0\\,\\text{V}$, $20\\,\\text{mA}$) und einem 12-V-Signalgeber ($100\\,\\text{mA}$) parallel am selben Schalter. Prüfe Strom, Vorwiderstand, Leistung und Absicherung.',
            steps: [
              'LED-Vorwiderstand: $R_V = (12 - 3) / 0{,}02 = 450\\,\\Omega \\to$ Normwert **$470\\,\\Omega$** ($P_R \\approx 0{,}17\\,\\text{W} < 0{,}25\\,\\text{W}$ ✓).',
              'Gesamtstrom (Parallelschaltung): $I_{\\text{ges}} \\approx 19\\,\\text{mA} + 100\\,\\text{mA} = 119\\,\\text{mA}$.',
              'Sicherheit: Versorgung über geschütztes 12-V-SELV-Steckernetzteil (z. B. 500 mA), optional 250-mA-Feinsicherung in der Plusleitung + Verpolungsschutzdiode.',
            ],
            answer: 'Saubere 12-V-Kleinspannungsschaltung mit `470 Ω` (0,25 W), `119 mA` Gesamtstrom und klarer Absicherung.',
          },
          labs: [
            {
              type: 'circuit',
              preset: 'divider',
              mode: 'divider',
              voltage: 12,
              resistance: 200,
              ask: 'Abschluss-Check im Schaltungs-Labor: Entwirf deine eigene sichere 12-V-Schaltung (z. B. Spannungsteiler auf 4,0 V) und prüfe bei jedem Bauteil, dass keine Überlast-Warnung erscheint!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Bringe die **5 Sicherheitsregeln der Elektrotechnik (VDE)** in die exakt richtige, verbindliche Reihenfolge!',
              items: [
                'Freischalten (allpolig vom Netz trennen)',
                'Gegen Wiedereinschalten sichern',
                'Spannungsfreiheit feststellen (mit geeignetem Spannungsprüfer)',
                'Erden und kurzschließen',
                'Benachbarte, unter Spannung stehende Teile abdecken oder abschranken',
              ],
              hints: ['Erst abschalten, dann sichern, dann messen (prüfen), dann erden, zuletzt Nachbarteile abdecken.'],
            },
            {
              type: 'multi',
              afterBite: 1,
              level: 2,
              prompt: 'Welche Aussagen zu FI-Schalter, Leitungsschutzschalter und Schutzleiter sind fachlich richtig?',
              options: [
                'Der FI-Schalter (30 mA) dient dem Personenschutz und vergleicht Hin- und Rückstrom',
                'Der Leitungsschutzschalter (z. B. B16) schützt Kabel vor Überlast und Kurzschluss',
                'Der Schutzleiter (PE) ist zwingend grün-gelb gekennzeichnet und erdet Metallgehäuse',
                'Ein 16-A-Leitungsschutzschalter ersetzt den FI-Schalter vollständig',
              ],
              correct: [0, 1, 2],
              hints: ['Denk an die Trennung zwischen Brandschutz (LS 16 A) und Personenschutz (FI 30 mA).'],
            },
            {
              type: 'classify',
              level: 2,
              prompt: 'Ordne jede Funktion und jedes Szenario dem zuständigen Schutzorgan zu.',
              groups: ['FI-Schalter (RCD 30 mA)', 'Leitungsschutz (LS 16 A)', 'Schutzleiter (PE)'],
              items: [
                { text: 'Erkennt 30 mA Fehlerstrom Richtung Erde in < 40 ms', group: 0 },
                { text: 'Rettet Menschenleben bei Berührung spannungsführender Teile', group: 0 },
                { text: 'Schaltet ab, wenn Wasserkocher + Föhn + Toaster > 16 A ziehen', group: 1 },
                { text: 'Verhindert Kabelbrand bei Kurzschluss zwischen L und N', group: 1 },
                { text: 'Grün-gelber Leiter an Metallgehäusen von Haushaltsgeräten', group: 2 },
                { text: 'Führt Gehäuseschluss kontrolliert zur Erde ab', group: 2 },
              ],
              hints: ['Fehlerstrom/Mensch = FI; Überstrom/Kabel = LS; Metallgehäuse/Erde = PE.'],
            },
            {
              type: 'calc',
              level: 2,
              problem: 'Ein 230-V-Haushaltsstromkreis ist mit einem `16 A`-Leitungsschutzschalter abgesichert. Wie hoch ist die maximal zulässige Gesamtleistung $P_{\\max}$ in **Watt (W)**?',
              answer: { type: 'number', value: '3680', tolerance: 1 },
              hints: ['Nutze $P = U \\cdot I = 230\\,\\text{V} \\cdot 16\\,\\text{A}$.'],
              steps: ['$P_{\\max} = 230 \\cdot 16 = 3.680\\,\\text{W}$'],
            },
            {
              type: 'scenario',
              level: 3,
              prompt: 'Kurs-Finale: Bewähre dich in einer realen Werkstatt-Situation — von der FI-Auslösung bis zur sicheren Inbetriebnahme deiner eigenen 12-V-Schaltung!',
              start: 'f1',
              meters: [
                { id: 'sicherheit', label: 'Sicherheit', init: 100, min: 0, max: 100, unit: '%' },
                { id: 'praxis', label: 'Meister-Punkte', init: 0, min: 0, max: 100 },
              ],
              nodes: [
                {
                  id: 'f1',
                  text: 'Station 1 (Notfall in der Werkstatt): Sobald du deinen alten Metall-Toaster einsteckst, fliegt sofort der **FI-Schalter (30 mA)** heraus! Wie reagierst du?',
                  choices: [
                    {
                      text: 'Toaster sofort ausstecken, als defekt markieren (Isolationsfehler ans Metallgehäuse!) und nicht wieder verwenden, bevor eine Fachkraft ihn prüft.',
                      next: 'f2',
                      score: 2,
                      feedback: 'Goldrichtig! Der Schutzleiter (PE) und der FI haben dich gerade vor einem gefährlichen Stromschlag gerettet!',
                      effects: { praxis: 25 },
                    },
                    {
                      text: 'FI-Schalter einfach mit Klebeband festklemmen oder den grün-gelben Schutzleiter abklemmen, damit er nicht mehr nervt.',
                      next: 'f2',
                      score: 0,
                      feedback: 'Lebensgefährlich! Schutzorgane dürfen niemals überbrückt oder abgeklemmt werden — dann steht das Metallgehäuse unter 230 V!',
                      effects: { sicherheit: -60, praxis: 0 },
                    },
                  ],
                },
                {
                  id: 'f2',
                  text: 'Station 2 (Sichere Planung): Jetzt baust du dein eigenes Projekt — eine automatisch geschaltete 12-V-LED-Beleuchtung per Mikrocontroller. Welche Spannungsversorgung wählst du?',
                  choices: [
                    {
                      text: 'Ein geprüftes 12-V-Steckernetzteil (Schutzkleinspannung SELV) mit passender Strombegrenzung — komplett getrennt von 230 V.',
                      next: 'f3',
                      score: 2,
                      feedback: 'Perfekte Wahl! Mit 12 V SELV arbeitest du gefahrlos und normgerecht.',
                      effects: { praxis: 25 },
                    },
                    {
                      text: 'Direkt 230 V aus der Steckdose über einen offenen Spannungsteiler auf dem Steckbrett herunterteilen.',
                      next: 'f3',
                      score: 0,
                      feedback: 'Lebensgefahr! Offene 230-V-Schaltungen ohne galvanische Trennung sind extrem gefährlich und verbrennen zudem riesige Leistung.',
                      effects: { sicherheit: -50, praxis: 0 },
                    },
                  ],
                },
                {
                  id: 'f3',
                  text: 'Station 3 (Schaltungs-Design): Dein 3,3-V-Mikrocontroller soll die 12-V-LED-Leiste (300 mA) schalten. Welche Treiberstufe wählst du?',
                  choices: [
                    {
                      text: 'Logic-Level-N-Kanal-MOSFET in der Masseleitung + 10-kΩ-Pull-Down am Gate + korrekt berechneter LED-Vorwiderstand.',
                      next: 'f4',
                      score: 2,
                      feedback: 'Meisterhaft! Saubere Trennung von Steuer- und Lastkreis, kein schwebendes Gate und exakte Strombegrenzung.',
                      effects: { praxis: 25 },
                    },
                    {
                      text: 'Die 12-V-LED-Leiste direkt an den 3,3-V-Pin des Mikrocontrollers anschließen.',
                      next: 'f4',
                      score: 0,
                      feedback: 'Das zerstört den Mikrocontroller sofort: 300 mA und 12 V sprengen die Grenzen eines 3,3-V-Pins (max. ~20 mA).',
                      effects: { sicherheit: -15, praxis: 5 },
                    },
                  ],
                },
                {
                  id: 'f4',
                  text: 'Station 4 (Inbetriebnahme): Alles ist sauber auf dem Steckbrett aufgebaut. Was tust du als Letztes, bevor du die LED-Leiste zuschaltest?',
                  choices: [
                    {
                      text: 'Sichtprüfung auf Kurzschlüsse & Polung (LED/Elko), dann im Volt-Modus parallel die 12 V und 3,3 V Versorgung prüfen.',
                      score: 2,
                      feedback: 'Kurs gemeistert! Strukturierte Kontrolle, sichere Messung und null Rauchwolken — dein erstes eigenes Elektronik-Projekt läuft perfekt!',
                      effects: { praxis: 25 },
                    },
                    {
                      text: 'Multimeter im 10-A-Modus parallel an das 12-V-Netzteil klemmen und sofort einschalten.',
                      score: 0,
                      feedback: 'Kurzschluss im letzten Moment! Spannung immer parallel im V-Modus messen, niemals im A-Modus.',
                      effects: { sicherheit: -30, praxis: 0 },
                    },
                  ],
                },
              ],
              hints: ['Sicherheit zuerst: FI & PE ernst nehmen, SELV-Kleinspannung nutzen, MOSFET sauber ansteuern und vor dem Start prüfen!'],
              explain: 'Sichere Elektrotechnik verbindet fundierte Berechnungen mit konsequentem Respekt vor Netzspannung, sauberer Kleinspannung und systematischer Prüfung.',
            },
          ],
        }),
      },
    ],
    test: makeSet('selk-st4-test', now, {
      kind: 'math',
      topic: 'Stufentest 4: Wechselstrom, Messen & Elektrische Sicherheit',
      intro: 'Abschlusstest über 50-Hz-AC, Transformator, Multimeter-Regeln und elektrische Sicherheit.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Ein Transformator hat $N_1 = 800$ Primär- und $N_2 = 80$ Sekundärwindungen bei $U_1 = 230\\,\\text{V}$ AC. Wie groß ist $U_2$ in Volt (V)?',
          answer: { type: 'number', value: '23', tolerance: 0.1 },
          hints: ['$U_2 = 230 \\cdot (80 / 800)$'],
          steps: ['$U_2 = 230 / 10 = 23\\,\\text{V}$'],
        },
        {
          type: 'calc',
          problem: 'Eine reale Batterie ($U_0 = 12{,}0\\,\\text{V}$, $R_i = 0{,}5\\,\\Omega$) liefert $I = 2\\,\\text{A}$ Laststrom. Wie groß ist die Klemmenspannung $U_{\\text{Klemm}}$ in Volt (V)?',
          answer: { type: 'number', value: '11', tolerance: 0.05 },
          hints: ['$U_{\\text{Klemm}} = U_0 - I \\cdot R_i$'],
          steps: ['$12{,}0 - (2 \\cdot 0{,}5) = 11{,}0\\,\\text{V}$'],
        },
        {
          type: 'order',
          prompt: 'Bringe die ersten vier VDE-Sicherheitsregeln in die richtige Reihenfolge.',
          items: [
            'Freischalten',
            'Gegen Wiedereinschalten sichern',
            'Spannungsfreiheit feststellen',
            'Erden und kurzschließen',
          ],
          hints: ['Abschalten → sichern → prüfen → erden.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Wechselstrom, Multimeter und Sicherheit sind richtig?',
          options: [
            'Der Scheitelwert von 230 V AC liegt bei ca. 325 V',
            'Spannung wird parallel gemessen, Strom immer in Reihe',
            'Der FI-Schalter (30 mA) bietet Personenschutz bei Fehlerströmen zur Erde',
            'Ein Transformator funktioniert auch mit Gleichstrom aus einer Batterie',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe, welche Stromart ein Transformator zwingend benötigt!'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den gefährlichen Fehler in dieser Aussage zur Hausinstallation.',
          steps: [
            'Im Sicherungskasten sitzen ein 30-mA-FI-Schalter und mehrere 16-A-Leitungsschutzschalter.',
            'Die 16-A-Schalter verhindern, dass zu viele Geräte gleichzeitig die Kabel in der Wand überhitzen.',
            'Wenn ein defektes Gerät immer wieder den FI-Schalter auslöst, klemmt man am besten den grün-gelben Schutzleiter ab, damit es weiterläuft.',
          ],
          errorIndex: 2,
          fixes: [
            'Der Schutzleiter (PE) darf niemals abgeklemmt werden! Ein auslösender FI meldet einen gefährlichen Isolationsfehler — das Gerät muss außer Betrieb genommen und geprüft werden.',
            '16-A-Schalter lösen bereits bei 30 mA aus.',
            'Der grün-gelbe Leiter ist der stromführende Außenleiter.',
          ],
          correctFix: 0,
          hints: ['Was passiert mit einem Metallgehäuse bei Isolationsfehler, wenn der Schutzleiter fehlt?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 4: Vollständiger Entwurf deiner eigenen 12-V-Elektronikschaltung',
      brief: 'Plane eine komplette, praxistaugliche 12-V-Steuerschaltung deiner Wahl (z. B. temperaturgesteuerter Lüfter, Nachtlicht mit LED-Strang oder Werkstatt-Statusanzeige) — von der Stromversorgung über alle Bauteilwerte bis zur Mess- und Sicherheits-Checkliste.',
      steps: [
        'Systemüberblick & Stromversorgung: Beschreibe die 12-V-SELV-Quelle, die Last (Spannung/Strom) und die Gesamt-Leistungsbilanz ($P = U \\cdot I$).',
        'Schaltungs- & Bauteilberechnung: Berechne mindestens zwei konkrete Werte (z. B. LED-Vorwiderstand inkl. E12-Normwert & $P_R$, Spannungsteiler oder RC-Glied sowie Transistor-Ansteuerung mit Pull-Down / ggf. Freilaufdiode).',
        'Mess- & Fehlersuche-Plan: Nenne 3 konkrete Messpunkte mit dem Multimeter (wo misst du V parallel, wo A in Reihe, wo Ω spannungsfrei?) und welche Sollwerte du erwartest.',
        'Sicherheits-Checkliste: Begründe, warum deine Schaltung sicher vor Kurzschluss, Überhitzung, Verpolung und elektrischem Schlag ist.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Klarer Systemüberblick mit sicherer SELV-Versorgung und korrekter Leistungsbilanz', points: 2 },
        { criterion: 'Rechnerisch korrekte Bauteilwerte (inkl. Normwert, Leistungsgrenze & Transistor-/Schutzbauteile)', points: 4 },
        { criterion: 'Konkreter, fehlerfreier Multimeter-Messplan (V parallel, A in Reihe, Ω spannungsfrei + Sollwerte)', points: 2 },
        { criterion: 'Überzeugende Sicherheitsmaßnahmen gegen Kurzschluss, Verpolung und thermische Überlast', points: 2 },
      ],
      solution: `**Musterentwurf: 12-V-Werkstatt-Statusleuchte & Lüfter-Steuerung**
1. **Versorgung & Leistungsbilanz:**
   - Geprüftes 12-V-SELV-Steckernetzteil (1 A max.).
   - Last 1: 12-V-DC-Lüfter ($150\\,\\text{mA}$, $1{,}8\\,\\text{W}$).
   - Last 2: 2 weiße Status-LEDs in Reihe ($U_{F,\\text{ges}} = 6{,}0\\,\\text{V}$, $20\\,\\text{mA}$).
   - Gesamtstrom im Betrieb: $170\\,\\text{mA}$ ($P_{\\text{ges}} = 12 \\cdot 0{,}17 = 2{,}04\\,\\text{W}$, reichlich Reserve!).
2. **Bauteilberechnung:**
   - LED-Vorwiderstand: $R_V = (12 - 6) / 0{,}02 = 300\\,\\Omega \\to$ E12-Wert **$330\\,\\Omega$** ($I \\approx 18{,}2\\,\\text{mA}$, $P_R = 6 \\cdot 0{,}0182 = 0{,}11\\,\\text{W} < 0{,}25\\,\\text{W}$ ✓).
   - Schaltung per **Logic-Level-N-Kanal-MOSFET** (Low-Side) + **$10\\,\\text{k}\\Omega$ Pull-Down** (Gate → GND) + **$220\\,\\Omega$ Gate-Widerstand**.
   - **Freilaufdiode** (1N4007) antiparallel zum Lüftermotor gegen Abschalt-Spannungsspitzen + **$100\\,\\mu\\text{F}$-Elko** parallel zur 12-V-Schiene.
3. **Multimeter-Messplan:**
   - **Ω spannungsfrei:** Vor dem Einschalten zwischen +12 V und GND messen (kein Kurzschluss, $> 1\\,\\text{k}\\Omega$).
   - **V parallel:** Am eingeschalteten Netzteil $12{,}0\\,\\text{V}$ prüfen; am LED-Vorwiderstand ca. $6{,}0\\,\\text{V}$ prüfen.
   - **A in Reihe:** Plusleitung kurz auftrennen und Gesamtstrom ($\\approx 170\\,\\text{mA}$) verifizieren.
4. **Sicherheit:**
   - Schutzkleinspannung (12 V SELV, galvanisch getrennt von 230 V), 500-mA-Feinsicherung in der Plusleitung, Verpolungsschutz-Diode (1N4007), alle Widerstände mind. 2× Leistungsreserve.`,
    },
  };

  return {
    id: 'starter-electronics',
    starterVersion: STARTER_VERSION,
    topic: 'Elektrotechnik & Schaltungen verstehen',
    title: 'Elektrotechnik & Schaltungen verstehen',
    domain: 'math',
    levels: LEVELS_STD,
    targetLevel: 2,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Physik: Mechanik, Wellen & Optik', why: 'Energie, Wellen und Magnetismus noch tiefer physikalisch durchdringen' },
      { title: 'Digitaltechnik & Logikgatter', why: 'Aus Transistoren Logikgatter, Addierer und eine eigene CPU bauen' },
    ],
    plan: {
      approach: 'In 4 praxisnahen Stufen mit 12 Lektionen lernst du Elektrotechnik von Grund auf: vom Wasser-Modell und Ohmschen Gesetz über Reihen-, Parallel- und Spannungsteiler-Schaltungen im interaktiven Circuit-Lab bis zu Kondensatoren, LEDs, Transistoren, Wechselstrom, Multimeter-Diagnose und elektrischer Sicherheit — komplett offline.',
      duration: 'ca. 3–4 Stunden',
    },
    stages: [s1, s2, s3, s4],
    createdAt: now,
    updatedAt: now,
  };
}
