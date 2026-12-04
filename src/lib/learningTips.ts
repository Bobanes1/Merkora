/**
 * Curated, science-backed learning tips shown calmly during AI waiting screens (100% offline).
 * Pure – tested in scripts/test-srs.mts.
 */
export type LearningTip = {
  tag: string;
  title: string;
  text: string;
};

export const LEARNING_TIPS: LearningTip[] = [
  {
    tag: 'Active Recall',
    title: 'Erst raten, dann nachschauen',
    text: 'Das Gehirn knüpft stärkere Verbindungen, wenn du zuerst aktiv eine Antwort formulierst — selbst wenn sie noch nicht perfekt sitzt.',
  },
  {
    tag: 'Feynman-Prinzip',
    title: 'In einfachen Worten erklären',
    text: 'Wenn du ein Thema in drei klaren Alltagssätzen erklären kannst, hast du die Mechanik dahinter wirklich verstanden.',
  },
  {
    tag: 'Spacing-Effekt',
    title: 'Lieber kurz & oft als einmal lang',
    text: '15 Minuten verteilt über mehrere Tage verankern Wissen deutlich stabiler als eine einmalige 2-Stunden-Nachtschicht.',
  },
  {
    tag: 'Fehlermuster',
    title: 'Fehler sind das stärkste Signal',
    text: 'Eine falsche Antwort plus kurze Begründung („Warum falsch?“) senkt die Verwechslungsgefahr beim nächsten Mal um ein Vielfaches.',
  },
  {
    tag: 'Alltagsbilder',
    title: 'Abstraktes an Bekanntes heften',
    text: 'Verbinde Fachbegriffe mit einem konkreten Bild (z. B. Firewall wie ein Türsteher mit Gästeliste) — Bilder merkt sich das Gehirn automatisch.',
  },
  {
    tag: 'Interleaving',
    title: 'Aufgabentypen bunt mischen',
    text: 'Wer zwischen Rechnen, Fehlersuche und Entscheidungsfällen wechselt, trainiert nicht nur Formeln, sondern auch die richtige Methodenwahl.',
  },
  {
    tag: '2-Minuten-Regel',
    title: 'Klein starten schlägt Aufschieben',
    text: 'Starte an zähen Tagen einfach mit einer einzigen Aufgabe oder 3 Karten — sobald der Anfang gemacht ist, fließt es meistens von selbst.',
  },
  {
    tag: 'Praxis-Transfer',
    title: 'Immer nach dem „Wozu?“ fragen',
    text: 'Frag dich bei jeder Formel oder Regel sofort: Welche echte Situation im Beruf, Alltag oder Labor lässt sich genau damit lösen?',
  },
  {
    tag: 'Kontrast-Lernen',
    title: 'Ähnliche Begriffe direkt abgrenzen',
    text: 'Lege häufig verwechselte Konzepte direkt nebeneinander und notiere genau den einen Unterschied, an dem du sie sofort erkennst.',
  },
  {
    tag: 'Fokus-Blöcke',
    title: 'Handy weg in 20-Minuten-Sprints',
    text: 'Eine einzige kurze Nachricht kostet im Schnitt mehrere Minuten Wiedereinstiegszeit — lieber 20 Minuten komplett ungestört lernen.',
  },
  {
    tag: 'Dual Coding',
    title: 'Text + Skizze kombinieren',
    text: 'Schaubilder, Fließdiagramme oder eigene Skizzen aktivieren sowohl Sprach- als auch Raumgedächtnis gleichzeitig.',
  },
  {
    tag: 'Eigener Takt',
    title: 'Schwierige Stellen sofort laut denken',
    text: 'Laut oder stichwortartig mitzusprechen legt Lücken in der Argumentationskette in Sekunden offen.',
  },
  {
    tag: 'Schlaf-Boost',
    title: 'Vor dem Schlafen kurz wiederholen',
    text: 'Im Tiefschlaf festigt das Gehirn frische Eindrücke — ein kurzer 10-Minuten-Überblick am Abend zahlt direkt auf morgen ein.',
  },
  {
    tag: 'Mini-Ziele',
    title: 'Auf Verständnis statt Stunden optimieren',
    text: 'Zähle nicht abgesessene Zeit, sondern welche konkrete Frage oder Aufgabe du nach dieser Einheit allein lösen kannst.',
  },
];

export function pickTipIndex(seed: number, length = LEARNING_TIPS.length): number {
  if (length <= 0) return 0;
  return Math.abs(Math.floor(seed)) % length;
}
