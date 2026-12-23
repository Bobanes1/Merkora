/**
 * TOOL-05: Offline Writing & Essay Analyzer (DE / EN / FR, 0 AI tokens, 100% local).
 * Computes word/char/sentence metrics, reading time, language-calibrated Flesch readability
 * (DE Amstad, EN Flesch, FR Kandel-Moles), sentence-length heatmap classes, passive-voice
 * matches, filler words, top non-stopword repetitions, actionable tips, and 4 essay scaffolds.
 */

export type WritingLang = 'de' | 'en' | 'fr';

export type SentenceLengthClass = 'short' | 'medium' | 'long' | 'veryLong';

export type WritingMatch = {
  text: string;
  start: number;
  end: number;
  kind: 'passive' | 'filler';
};

export type SentenceAnalysis = {
  index: number;
  text: string;
  start: number;
  end: number;
  wordCount: number;
  lengthClass: SentenceLengthClass;
  hasPassive: boolean;
  passiveMatches: WritingMatch[];
  fillerMatches: WritingMatch[];
};

export type WordRepetition = {
  word: string;
  count: number;
  ratio: number;
};

export type FillerSummary = {
  phrase: string;
  count: number;
};

export type WritingTip = {
  id: string;
  severity: 'ok' | 'info' | 'warn';
  title: string;
  detail: string;
};

export type WritingAnalysis = {
  lang: WritingLang;
  wordCount: number;
  charCount: number;
  charCountNoSpaces: number;
  sentenceCount: number;
  paragraphCount: number;
  avgWordsPerSentence: number;
  avgSyllablesPerWord: number;
  readingTimeMinutes: number;
  readingTimeSeconds: number;
  fleschScore: number;
  fleschLabel: string;
  fleschLevel: 'easy' | 'medium' | 'hard';
  sentences: SentenceAnalysis[];
  lengthDistribution: Record<SentenceLengthClass, number>;
  passiveMatches: WritingMatch[];
  passiveSentenceCount: number;
  passiveRatio: number;
  fillerMatches: WritingMatch[];
  fillerSummary: FillerSummary[];
  topRepetitions: WordRepetition[];
  tips: WritingTip[];
};

export type WritingTemplateId = 'eroerterung' | 'imrad' | 'textanalyse' | 'gutachten';

export type WritingTemplate = {
  id: WritingTemplateId;
  title: string;
  subtitle: string;
  badge: string;
  suggestedWords: number;
  skeleton: string;
};

export const WRITING_TEMPLATES: WritingTemplate[] = [
  {
    id: 'eroerterung',
    title: 'Erörterung',
    subtitle: 'These · Argument · Beispiel · Fazit',
    badge: 'Deutsch / Politik',
    suggestedWords: 450,
    skeleton: [
      '## Einleitung & Fragestellung',
      'Aktueller Anlass oder Problemaufriss. Zentrale Leitfrage klar benennen.',
      '',
      '## Hauptteil – Argument 1 (Pro / These)',
      '**These:** Formuliere deinen ersten zentralen Standpunkt.',
      '**Begründung:** Erkläre logisch, warum diese These trägt.',
      '**Beispiel / Beleg:** Stütze dein Argument durch ein konkretes Beispiel oder eine Quelle.',
      '',
      '## Hauptteil – Argument 2 (Gegenposition & Abwägung)',
      '**Gegenthese:** Stelle die wichtigste Gegenposition fair dar.',
      '**Entkräftung / Einordnung:** Wiege beide Perspektiven gegeneinander ab.',
      '',
      '## Fazit & begründetes Urteil',
      'Fasse die stärksten Argumente zusammen und beantworte die Leitfrage mit einem klaren eigenen Urteil.',
    ].join('\n'),
  },
  {
    id: 'imrad',
    title: 'Wissenschaftlicher Bericht',
    subtitle: 'IMRaD · Abstract · Methode · Diskussion',
    badge: 'Studium / MINT',
    suggestedWords: 600,
    skeleton: [
      '## Abstract',
      'Prägnante Zusammenfassung in 3–4 Sätzen: Forschungsfrage, Methode, Hauptergebnis und Bedeutung.',
      '',
      '## 1. Einleitung (Introduction)',
      'Forschungsstand, relevante Wissenslücke und konkrete Hypothese bzw. Zielsetzung.',
      '',
      '## 2. Methodik (Methods)',
      'Untersuchungsdesign, Stichprobe/Datenquelle, Messverfahren und Auswertungsmethode nachvollziehbar beschreiben.',
      '',
      '## 3. Ergebnisse (Results)',
      'Zentrale Befunde sachlich und ohne Bewertung darstellen (Kennzahlen, Trends, Abweichungen).',
      '',
      '## 4. Diskussion & Ausblick (Discussion)',
      'Ergebnisse im Licht der Hypothese interpretieren, Limitationen benennen und weiterführende Fragen skizzieren.',
    ].join('\n'),
  },
  {
    id: 'textanalyse',
    title: 'Textanalyse',
    subtitle: 'Einleitung · Deutung · Stilmittel · Fazit',
    badge: 'Literatur / Sprachen',
    suggestedWords: 500,
    skeleton: [
      '## Einleitung & Deutungshypothese',
      'Autor, Titel, Textsorte, Erscheinungsjahr und zentrales Thema. Schließe mit einer präzisen Deutungshypothese.',
      '',
      '## Aufbau & Inhaltsverlauf',
      'Gliedere den Text in sinnvolle Sinnabschnitte und zeige Wendepunkte oder Entwicklungen auf.',
      '',
      '## Sprachliche Gestaltung & Stilmittel',
      'Untersuche Wortwahl, Satzbau (Parataxe/Hypotaxe), Erzählperspektive und rhetorische Mittel – verknüpfe jedes Mittel direkt mit seiner Wirkung.',
      '',
      '## Fazit & Rückbezug',
      'Überprüfe deine Deutungshypothese, ordne den Text kurz historisch/epochal ein und runde deine Analyse ab.',
    ].join('\n'),
  },
  {
    id: 'gutachten',
    title: 'Gutachtenstil',
    subtitle: 'Obersatz · Definition · Subsumtion · Ergebnis',
    badge: 'Jura / Recht',
    suggestedWords: 400,
    skeleton: [
      '## Obersatz (Fragestellung)',
      'A könnte gegen B einen Anspruch auf … aus § … haben. Voraussetzung dafür ist, dass …',
      '',
      '## Definition (Abstrakter Maßstab)',
      'Unter [Tatbestandsmerkmal] versteht man nach Gesetz und Rechtsprechung …',
      '',
      '## Subsumtion (Anwendung auf den Sachverhalt)',
      'Vorliegend hat A … Damit liegt [Tatbestandsmerkmal] im konkreten Fall vor / nicht vor, weil …',
      '',
      '## Ergebnis (Zwischen- / Endergebnis)',
      'Folglich ist [Tatbestandsmerkmal] erfüllt. A hat (keinen) Anspruch gegen B auf … aus § …',
    ].join('\n'),
  },
];

const FILLERS: Record<WritingLang, string[]> = {
  de: [
    'eigentlich',
    'halt',
    'irgendwie',
    'quasi',
    'sozusagen',
    'gewissermaßen',
    'praktisch',
    'buchstäblich',
    'einfach',
    'eben',
    'vielleicht',
    'ziemlich',
    'relativ',
    'eventuell',
    'natürlich',
    'selbstverständlich',
    'bekanntlich',
    'letztendlich',
    'im grunde',
    'an sich',
    'mehr oder weniger',
    'total',
    'echt',
    'wirklich',
    'sehr',
    'überhaupt',
    'grundsätzlich',
  ],
  en: [
    'basically',
    'actually',
    'very',
    'just',
    'really',
    'literally',
    'sort of',
    'kind of',
    'quite',
    'pretty',
    'maybe',
    'perhaps',
    'somehow',
    'obviously',
    'simply',
    'totally',
    'honestly',
    'arguably',
    'essentially',
    'virtually',
  ],
  fr: [
    'en fait',
    'du coup',
    'genre',
    'vraiment',
    'très',
    'plutôt',
    'simplement',
    'juste',
    'en quelque sorte',
    'peut-être',
    'évidemment',
    'franchement',
    'bref',
    'quasiment',
    'pratiquement',
    'assez',
    'carrément',
    'finalement',
  ],
};

const STOPWORDS: Record<WritingLang, Set<string>> = {
  de: new Set([
    'aber', 'alle', 'allem', 'allen', 'aller', 'alles', 'also', 'auch', 'auf', 'aus', 'bei', 'beim',
    'bereits', 'bin', 'bis', 'bist', 'dabei', 'dadurch', 'dafür', 'dagegen', 'daher', 'damit', 'dann',
    'daran', 'darauf', 'daraus', 'darin', 'darum', 'darunter', 'darüber', 'dass', 'davon', 'dazu',
    'dein', 'deine', 'deinem', 'deinen', 'deiner', 'dem', 'den', 'denn', 'der', 'deren', 'des',
    'dessen', 'dich', 'die', 'dies', 'diese', 'diesem', 'diesen', 'dieser', 'dieses', 'doch', 'dort',
    'durch', 'eine', 'einem', 'einen', 'einer', 'eines', 'euer', 'eure', 'für', 'gegen', 'gewesen',
    'habe', 'haben', 'hat', 'hatte', 'hatten', 'hier', 'hinter', 'ich', 'ihm', 'ihn', 'ihnen', 'ihr',
    'ihre', 'ihrem', 'ihren', 'ihrer', 'ihres', 'immer', 'indem', 'ins', 'ist', 'jede', 'jedem',
    'jeden', 'jeder', 'jedes', 'jedoch', 'jetzt', 'kann', 'kannst', 'kein', 'keine', 'keinem',
    'keinen', 'keiner', 'keines', 'konnte', 'konnten', 'können', 'könnte', 'machen', 'macht', 'man',
    'manche', 'manchen', 'mehr', 'mein', 'meine', 'meinem', 'meinen', 'meiner', 'mich', 'mir', 'mit',
    'muss', 'musste', 'müssen', 'nach', 'nicht', 'nichts', 'noch', 'nun', 'nur', 'oder', 'ohne',
    'sehr', 'sein', 'seine', 'seinem', 'seinen', 'seiner', 'seines', 'seit', 'selbst', 'sich', 'sie',
    'sind', 'so', 'sogar', 'solche', 'solchen', 'soll', 'sollen', 'sollte', 'sondern', 'sonst',
    'sowie', 'über', 'um', 'und', 'uns', 'unser', 'unsere', 'unserem', 'unseren', 'unter', 'vom',
    'von', 'vor', 'wann', 'war', 'waren', 'warum', 'was', 'weil', 'weiter', 'weitere', 'welche',
    'welchem', 'welchen', 'welcher', 'welches', 'wenn', 'wer', 'werde', 'werden', 'wie', 'wieder',
    'will', 'wir', 'wird', 'wirst', 'wohl', 'wollen', 'worden', 'wurde', 'wurden', 'während',
    'würde', 'würden', 'zum', 'zur', 'zwar', 'zwischen',
  ]),
  en: new Set([
    'about', 'above', 'after', 'again', 'against', 'all', 'also', 'am', 'an', 'and', 'any', 'are',
    'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can', 'could',
    'did', 'do', 'does', 'doing', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had',
    'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how',
    'into', 'is', 'it', 'its', 'itself', 'just', 'more', 'most', 'must', 'my', 'myself', 'no', 'nor',
    'not', 'now', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our', 'ours', 'out', 'over',
    'own', 'same', 'she', 'should', 'so', 'some', 'such', 'than', 'that', 'the', 'their', 'theirs',
    'them', 'themselves', 'then', 'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too',
    'under', 'until', 'up', 'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while',
    'who', 'whom', 'why', 'will', 'with', 'would', 'you', 'your', 'yours', 'yourself',
  ]),
  fr: new Set([
    'afin', 'ainsi', 'alors', 'après', 'assez', 'aucun', 'aussi', 'autre', 'autres', 'aux', 'avait',
    'avant', 'avec', 'avoir', 'car', 'ceci', 'cela', 'celle', 'celles', 'celui', 'cependant', 'ces',
    'cet', 'cette', 'ceux', 'chaque', 'chez', 'comme', 'comment', 'dans', 'depuis', 'des', 'deux',
    'doit', 'donc', 'dont', 'du', 'elle', 'elles', 'encore', 'entre', 'est', 'était', 'étaient',
    'être', 'eux', 'faire', 'fait', 'faut', 'ici', 'ils', 'jamais', 'leur', 'leurs', 'lors', 'mais',
    'même', 'mes', 'moins', 'mon', 'ne', 'nos', 'notre', 'nous', 'ont', 'ou', 'où', 'par', 'parce',
    'parmi', 'pas', 'pendant', 'peu', 'peut', 'plus', 'plusieurs', 'pour', 'pourquoi', 'puis',
    'quand', 'que', 'quel', 'quelle', 'quelles', 'quels', 'qui', 'quoi', 'sans', 'sauf', 'selon',
    'sera', 'seront', 'ses', 'seulement', 'si', 'sien', 'son', 'sont', 'sous', 'souvent', 'sur',
    'tandis', 'tant', 'tel', 'telle', 'telles', 'tels', 'ton', 'toujours', 'tous', 'tout', 'toute',
    'toutes', 'très', 'trop', 'une', 'unes', 'uns', 'vers', 'voici', 'voilà', 'vos', 'votre', 'vous',
  ]),
};

const ABBREVIATIONS_RE =
  /(?:\b(?:z\.\s*b|d\.\s*h|u\.\s*a|bzw|vgl|abs|nr|dr|prof|ca|etc|usw|ggf|evtl|sog|inkl|exkl|e\.\s*g|i\.\s*e|mr|mrs|ms|vs|fig|p\.\s*ex|mme|mlle|cf)\.|(?:\b\d+\.))$/i;

const WORD_RE = /[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;
const ALPHA_WORD_RE = /[\p{L}]+(?:['’\-][\p{L}]+)*/gu;

/** Strips Markdown syntax noise (headings, bold/italic markers) for linguistic metrics while preserving offsets when needed. */
function stripMarkdownNoise(s: string): string {
  return s
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+\[[ xX]\]\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/\*\*|__|~~/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

/** Language-aware syllable estimator for Flesch / Amstad / Kandel-Moles readability. */
export function countSyllables(rawWord: string, lang: WritingLang): number {
  const clean = rawWord
    .toLowerCase()
    .replace(/[^a-zäöüßàâéèêëîïôùûüœæç]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;

  let working = clean;
  if (lang === 'en') {
    working = working.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  } else if (lang === 'fr') {
    working = working.replace(/(?:es|ent|e)$/, '');
  }

  const vowelGroups = working.match(/[aeiouyäöüàâéèêëîïôùûüœæ]+/g);
  const count = vowelGroups ? vowelGroups.length : 1;
  return Math.max(1, count);
}

/** Splits text into sentences with exact character offsets `[start, end]`, respecting abbreviations & line breaks. */
function splitSentencesWithOffsets(text: string): { text: string; start: number; end: number }[] {
  const results: { text: string; start: number; end: number }[] = [];
  if (!text.trim()) return results;

  let segStart = 0;
  const len = text.length;

  const pushSegment = (rawStart: number, rawEnd: number) => {
    let s = rawStart;
    let e = rawEnd;
    while (s < e && /\s/.test(text[s])) s++;
    while (e > s && /\s/.test(text[e - 1])) e--;
    if (e > s) {
      results.push({ text: text.slice(s, e), start: s, end: e });
    }
  };

  for (let i = 0; i < len; i++) {
    const ch = text[i];

    // Double newline (paragraph / heading break) splits cleanly
    if (ch === '\n' && text[i + 1] === '\n') {
      pushSegment(segStart, i);
      while (i + 1 < len && text[i + 1] === '\n') i++;
      segStart = i + 1;
      continue;
    }

    // Markdown heading line ends at single newline
    if (ch === '\n') {
      const currentLine = text.slice(segStart, i).trim();
      if (currentLine.startsWith('#')) {
        pushSegment(segStart, i);
        segStart = i + 1;
        continue;
      }
    }

    if (ch === '.' || ch === '!' || ch === '?') {
      // Consume repeated punctuation like `...` or `?!`
      let endIdx = i;
      while (endIdx + 1 < len && (text[endIdx + 1] === '.' || text[endIdx + 1] === '!' || text[endIdx + 1] === '?')) {
        endIdx++;
      }
      // Consume closing quotes/parens attached to punctuation
      while (endIdx + 1 < len && /["'„“”»«)\]]/.test(text[endIdx + 1])) {
        endIdx++;
      }

      const nextChar = text[endIdx + 1];
      const atBoundary = nextChar === undefined || /\s/.test(nextChar);
      if (!atBoundary) {
        i = endIdx;
        continue;
      }

      const candidate = text.slice(segStart, endIdx + 1);
      if (ch === '.' && ABBREVIATIONS_RE.test(candidate.trim())) {
        i = endIdx;
        continue;
      }

      pushSegment(segStart, endIdx + 1);
      segStart = endIdx + 1;
      i = endIdx;
    }
  }

  if (segStart < len) {
    pushSegment(segStart, len);
  }

  return results;
}

function classifySentenceLength(words: number): SentenceLengthClass {
  if (words <= 10) return 'short';
  if (words <= 20) return 'medium';
  if (words <= 30) return 'long';
  return 'veryLong';
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findFillerMatches(sentence: string, baseOffset: number, lang: WritingLang): WritingMatch[] {
  const list = FILLERS[lang];
  const matches: WritingMatch[] = [];
  if (!list.length) return matches;

  // Match longest phrases first so multi-word fillers like "im Grunde" take priority
  const sorted = [...list].sort((a, b) => b.length - a.length);
  const pattern = sorted.map(escapeRegExp).join('|');
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${pattern})(?![\\p{L}\\p{N}])`, 'giu');
  let m: RegExpExecArray | null;
  while ((m = re.exec(sentence)) !== null) {
    matches.push({
      text: m[0],
      start: baseOffset + m.index,
      end: baseOffset + m.index + m[0].length,
      kind: 'filler',
    });
  }
  return matches;
}

const DE_PASSIVE_AUX_RE = /\b(wird|werden|wurde|wurden|werde|würde|würden|worden)\b/giu;
const DE_PARTICIPLE_RE =
  /(?<![\p{L}\p{N}])(?:(?:ab|an|auf|aus|bei|dar|ein|fort|her|hin|los|mit|nach|vor|weg|zu|zurück)?ge[\p{L}]{2,}(?:t|en)|[\p{L}]{3,}iert|(?:be|ver|er|ent|zer|miss|über|unter|um)[\p{L}]{3,}(?:t|en))(?![\p{L}\p{N}])/iu;

const EN_PASSIVE_RE =
  /\b(?:is|are|was|were|be|been|being)\s+(?:(?:not|never|always|often|usually|already|also|currently|widely|commonly|frequently|generally|easily|clearly)\s+)?(?:[a-z]{3,}ed|known|shown|given|taken|made|done|seen|written|found|built|sent|held|kept|left|brought|thought|told|said|used|drawn|chosen|driven|broken|spoken|grown|led|paid|met|lost|won|begun)\b/gi;

const FR_PASSIVE_RE =
  /\b(?:est|sont|était|étaient|fut|furent|sera|seront|serait|seraient|a\s+été|ont\s+été|être)\s+(?:(?:souvent|toujours|déjà|aussi|généralement|pas|plus|bien|mal|très)\s+)?[\p{L}]{2,}(?:é|ée|és|ées|i|ie|is|ies|u|ue|us|ues|it|ite|its|ites)(?![\p{L}\p{N}])/giu;

function findPassiveMatches(sentence: string, baseOffset: number, lang: WritingLang): WritingMatch[] {
  const matches: WritingMatch[] = [];

  if (lang === 'de') {
    const hasWorden = /\bworden\b/iu.test(sentence);
    const hasParticiple = DE_PARTICIPLE_RE.test(sentence);
    if (!hasWorden && !hasParticiple) return matches;

    DE_PASSIVE_AUX_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = DE_PASSIVE_AUX_RE.exec(sentence)) !== null) {
      const aux = m[0].toLowerCase();
      if (aux === 'worden' || hasParticiple) {
        matches.push({
          text: m[0],
          start: baseOffset + m.index,
          end: baseOffset + m.index + m[0].length,
          kind: 'passive',
        });
      }
    }
    return matches;
  }

  const re = lang === 'en' ? EN_PASSIVE_RE : FR_PASSIVE_RE;
  re.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(sentence)) !== null) {
    matches.push({
      text: m[0],
      start: baseOffset + m.index,
      end: baseOffset + m.index + m[0].length,
      kind: 'passive',
    });
  }
  return matches;
}

function fleschMeta(score: number): { label: string; level: 'easy' | 'medium' | 'hard' } {
  if (score >= 70) return { label: 'Leicht lesbar', level: 'easy' };
  if (score >= 55) return { label: 'Gut lesbar', level: 'easy' };
  if (score >= 40) return { label: 'Sachlich / Mittel', level: 'medium' };
  if (score >= 25) return { label: 'Anspruchsvoll', level: 'hard' };
  return { label: 'Sehr komplex', level: 'hard' };
}

function buildWritingTips(metrics: {
  wordCount: number;
  sentenceCount: number;
  avgWordsPerSentence: number;
  fleschScore: number;
  veryLongCount: number;
  longCount: number;
  passiveRatio: number;
  passiveSentenceCount: number;
  fillerCount: number;
  topRepetitions: WordRepetition[];
}): WritingTip[] {
  const tips: WritingTip[] = [];
  if (metrics.wordCount < 15) {
    tips.push({
      id: 'start',
      severity: 'info',
      title: 'Weiter schreiben für präzise Stilanalyse',
      detail: 'Ab ca. 2–3 Sätzen werden Lesbarkeit, Satzrhythmus und Wortwiederholungen besonders aussagekräftig.',
    });
    return tips;
  }

  if (metrics.veryLongCount > 0) {
    tips.push({
      id: 'very-long',
      severity: 'warn',
      title: `${metrics.veryLongCount} sehr ${metrics.veryLongCount === 1 ? 'langer Satz' : 'lange Sätze'} (> 30 Wörter)`,
      detail: 'Teile Schachtelsätze in zwei prägnante Sätze auf – das steigert sofort Klarheit und Lesefluss.',
    });
  } else if (metrics.avgWordsPerSentence > 22) {
    tips.push({
      id: 'avg-len',
      severity: 'info',
      title: `Hohe Satzlänge (Ø ${metrics.avgWordsPerSentence.toFixed(1)} Wörter)`,
      detail: 'Wechsle längere Erklärsätze mit kurzen Kernaussagen (8–14 Wörter) ab.',
    });
  } else {
    tips.push({
      id: 'good-rhythm',
      severity: 'ok',
      title: `Guter Satzrhythmus (Ø ${metrics.avgWordsPerSentence.toFixed(1)} Wörter)`,
      detail: 'Deine Satzlängen bleiben übersichtlich und angenehm lesbar.',
    });
  }

  if (metrics.passiveRatio >= 0.25 && metrics.passiveSentenceCount >= 2) {
    tips.push({
      id: 'passive',
      severity: 'warn',
      title: `Häufiges Passiv (${Math.round(metrics.passiveRatio * 100)} % der Sätze)`,
      detail: 'Prüfe, ob aktive Verben mit klarem Subjekt deine Argumentation direkter und lebendiger machen.',
    });
  }

  const fillerPer100 = (metrics.fillerCount / Math.max(1, metrics.wordCount)) * 100;
  if (metrics.fillerCount >= 3 && fillerPer100 >= 2.5) {
    tips.push({
      id: 'fillers',
      severity: 'warn',
      title: `${metrics.fillerCount} Füllwörter entdeckt`,
      detail: 'Wörter wie „eigentlich“, „irgendwie“ oder „sehr“ schwächen Aussagen ab – streiche sie probeweise.',
    });
  }

  const heavyRep = metrics.topRepetitions.find((r) => r.count >= 4 && r.ratio >= 0.035);
  if (heavyRep) {
    tips.push({
      id: 'rep',
      severity: 'info',
      title: `Häufige Wiederholung: „${heavyRep.word}“ (${heavyRep.count}×)`,
      detail: 'Nutze Synonyme, Oberbegriffe oder Pronomen, um Monotonie zu vermeiden (außer bei zentralen Fachbegriffen).',
    });
  }

  if (metrics.fleschScore < 35 && metrics.wordCount >= 40) {
    tips.push({
      id: 'readability',
      severity: 'info',
      title: `Hohe Textdichte (Flesch ${metrics.fleschScore})`,
      detail: 'Viele lange Wörter oder lange Sätze. Für Fachtexte okay – für Aufsätze helfen kürzere Verben statt Nominalstil.',
    });
  }

  return tips;
}

/** Runs a complete local offline writing analysis for DE, EN, or FR prose. */
export function analyzeWriting(text: string, lang: WritingLang = 'de'): WritingAnalysis {
  const raw = typeof text === 'string' ? text : '';
  const charCount = raw.length;
  const charCountNoSpaces = raw.replace(/\s+/g, '').length;

  const paragraphCount = raw
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean).length;

  const rawSentences = splitSentencesWithOffsets(raw);

  const lengthDistribution: Record<SentenceLengthClass, number> = {
    short: 0,
    medium: 0,
    long: 0,
    veryLong: 0,
  };

  const sentences: SentenceAnalysis[] = [];
  const allPassive: WritingMatch[] = [];
  const allFillers: WritingMatch[] = [];
  let passiveSentenceCount = 0;

  for (let idx = 0; idx < rawSentences.length; idx++) {
    const seg = rawSentences[idx];
    const cleanSentence = stripMarkdownNoise(seg.text);
    const words = cleanSentence.match(WORD_RE) ?? [];
    const wc = words.length;
    const lengthClass = classifySentenceLength(wc);
    if (wc > 0) lengthDistribution[lengthClass]++;

    const passiveMatches = findPassiveMatches(seg.text, seg.start, lang);
    const fillerMatches = findFillerMatches(seg.text, seg.start, lang);
    const hasPassive = passiveMatches.length > 0;
    if (hasPassive) passiveSentenceCount++;

    allPassive.push(...passiveMatches);
    allFillers.push(...fillerMatches);

    sentences.push({
      index: idx,
      text: seg.text,
      start: seg.start,
      end: seg.end,
      wordCount: wc,
      lengthClass,
      hasPassive,
      passiveMatches,
      fillerMatches,
    });
  }

  const cleanText = stripMarkdownNoise(raw);
  const allWords = cleanText.match(WORD_RE) ?? [];
  const wordCount = allWords.length;
  const effectiveSentences = sentences.filter((s) => s.wordCount > 0);
  const sentenceCount = effectiveSentences.length;

  const avgWordsPerSentence = sentenceCount > 0 ? wordCount / sentenceCount : 0;

  let totalSyllables = 0;
  for (const w of allWords) {
    totalSyllables += countSyllables(w, lang);
  }
  const avgSyllablesPerWord = wordCount > 0 ? totalSyllables / wordCount : 0;

  let rawFlesch = 0;
  if (wordCount > 0 && sentenceCount > 0) {
    if (lang === 'de') {
      // Amstad formula for German
      rawFlesch = 180 - avgWordsPerSentence - 58.5 * avgSyllablesPerWord;
    } else if (lang === 'fr') {
      // Kandel & Moles formula for French
      rawFlesch = 207 - 1.015 * avgWordsPerSentence - 73.6 * avgSyllablesPerWord;
    } else {
      // Standard Flesch Reading Ease for English
      rawFlesch = 206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;
    }
  }
  const fleschScore = wordCount > 0 ? Math.max(0, Math.min(100, Math.round(rawFlesch))) : 0;
  const fMeta = wordCount > 0 ? fleschMeta(fleschScore) : { label: 'Noch kein Text', level: 'medium' as const };

  const readingTimeSeconds = wordCount > 0 ? Math.max(1, Math.round((wordCount / 200) * 60)) : 0;
  const readingTimeMinutes = wordCount > 0 ? Math.max(1, Math.ceil(wordCount / 200)) : 0;

  // Filler frequency summary
  const fillerMap = new Map<string, number>();
  for (const f of allFillers) {
    const key = f.text.toLowerCase();
    fillerMap.set(key, (fillerMap.get(key) ?? 0) + 1);
  }
  const fillerSummary: FillerSummary[] = Array.from(fillerMap.entries())
    .map(([phrase, count]) => ({ phrase, count }))
    .sort((a, b) => b.count - a.count || a.phrase.localeCompare(b.phrase));

  // Top non-stopword repetitions
  const stop = STOPWORDS[lang];
  const repCounts = new Map<string, { display: string; count: number }>();
  const alphaWords = cleanText.match(ALPHA_WORD_RE) ?? [];
  for (const w of alphaWords) {
    const lower = w.toLowerCase();
    if (lower.length < 4 || stop.has(lower)) continue;
    const prev = repCounts.get(lower);
    if (prev) {
      prev.count++;
    } else {
      repCounts.set(lower, { display: lower, count: 1 });
    }
  }
  const topRepetitions: WordRepetition[] = Array.from(repCounts.values())
    .filter((entry) => entry.count >= 2)
    .sort((a, b) => b.count - a.count || a.display.localeCompare(b.display))
    .slice(0, 10)
    .map((entry) => ({
      word: entry.display,
      count: entry.count,
      ratio: wordCount > 0 ? entry.count / wordCount : 0,
    }));

  const passiveRatio = sentenceCount > 0 ? passiveSentenceCount / sentenceCount : 0;

  const tips = buildWritingTips({
    wordCount,
    sentenceCount,
    avgWordsPerSentence,
    fleschScore,
    veryLongCount: lengthDistribution.veryLong,
    longCount: lengthDistribution.long,
    passiveRatio,
    passiveSentenceCount,
    fillerCount: allFillers.length,
    topRepetitions,
  });

  return {
    lang,
    wordCount,
    charCount,
    charCountNoSpaces,
    sentenceCount,
    paragraphCount,
    avgWordsPerSentence,
    avgSyllablesPerWord,
    readingTimeMinutes,
    readingTimeSeconds,
    fleschScore,
    fleschLabel: fMeta.label,
    fleschLevel: fMeta.level,
    sentences,
    lengthDistribution,
    passiveMatches: allPassive,
    passiveSentenceCount,
    passiveRatio,
    fillerMatches: allFillers,
    fillerSummary,
    topRepetitions,
    tips,
  };
}
