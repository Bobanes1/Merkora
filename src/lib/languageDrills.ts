/**
 * 100% Offline Language & Grammar Drills (Conjugations, Articles/Gender, Cloze & Hear->Type).
 * Pure & Node-safe.
 */

import type { SpeechLang } from './speechLang';

export type DrillLang = 'en' | 'fr' | 'es' | 'it' | 'la';

export const DRILL_LANG_LABEL: Record<DrillLang, string> = {
  en: 'Englisch',
  fr: 'Französisch',
  es: 'Spanisch',
  it: 'Italienisch',
  la: 'Latein',
};

export type VerbEntry = {
  id: string;
  lang: DrillLang;
  infinitive: string;
  meaning: string;
  tenses: Record<string, { pronouns: string[]; forms: string[] }>;
};

export type ArticleItem = {
  id: string;
  lang: 'de' | 'fr' | 'es' | 'it';
  article: string;
  noun: string;
  meaning?: string;
  options: string[];
};

export const VERB_BANK: VerbEntry[] = [
  // Englisch
  {
    id: 'en-be',
    lang: 'en',
    infinitive: 'to be',
    meaning: 'sein',
    tenses: {
      Present: { pronouns: ['I', 'you', 'he/she/it', 'we', 'they'], forms: ['am', 'are', 'is', 'are', 'are'] },
      Past: { pronouns: ['I', 'you', 'he/she/it', 'we', 'they'], forms: ['was', 'were', 'was', 'were', 'were'] },
    },
  },
  {
    id: 'en-have',
    lang: 'en',
    infinitive: 'to have',
    meaning: 'haben',
    tenses: {
      Present: { pronouns: ['I', 'you', 'he/she/it', 'we', 'they'], forms: ['have', 'have', 'has', 'have', 'have'] },
      Past: { pronouns: ['I', 'you', 'he/she/it', 'we', 'they'], forms: ['had', 'had', 'had', 'had', 'had'] },
    },
  },
  {
    id: 'en-go',
    lang: 'en',
    infinitive: 'to go',
    meaning: 'gehen',
    tenses: {
      Present: { pronouns: ['I', 'you', 'he/she/it', 'we', 'they'], forms: ['go', 'go', 'goes', 'go', 'go'] },
      Past: { pronouns: ['I', 'you', 'he/she/it', 'we', 'they'], forms: ['went', 'went', 'went', 'went', 'went'] },
    },
  },
  {
    id: 'en-take',
    lang: 'en',
    infinitive: 'to take',
    meaning: 'nehmen',
    tenses: {
      Present: { pronouns: ['I', 'you', 'he/she/it', 'we', 'they'], forms: ['take', 'take', 'takes', 'take', 'take'] },
      Past: { pronouns: ['I', 'you', 'he/she/it', 'we', 'they'], forms: ['took', 'took', 'took', 'took', 'took'] },
    },
  },
  {
    id: 'en-write',
    lang: 'en',
    infinitive: 'to write',
    meaning: 'schreiben',
    tenses: {
      Present: { pronouns: ['I', 'you', 'he/she/it', 'we', 'they'], forms: ['write', 'write', 'writes', 'write', 'write'] },
      Past: { pronouns: ['I', 'you', 'he/she/it', 'we', 'they'], forms: ['wrote', 'wrote', 'wrote', 'wrote', 'wrote'] },
    },
  },
  {
    id: 'en-make',
    lang: 'en',
    infinitive: 'to make',
    meaning: 'machen',
    tenses: {
      Present: { pronouns: ['I', 'you', 'he/she/it', 'we', 'they'], forms: ['make', 'make', 'makes', 'make', 'make'] },
      Past: { pronouns: ['I', 'you', 'he/she/it', 'we', 'they'], forms: ['made', 'made', 'made', 'made', 'made'] },
    },
  },
  // Französisch
  {
    id: 'fr-etre',
    lang: 'fr',
    infinitive: 'être',
    meaning: 'sein',
    tenses: {
      Présent: { pronouns: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'] },
      'Passé composé': { pronouns: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['ai été', 'as été', 'a été', 'avons été', 'avez été', 'ont été'] },
      Futur: { pronouns: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['serai', 'seras', 'sera', 'serons', 'serez', 'seront'] },
    },
  },
  {
    id: 'fr-avoir',
    lang: 'fr',
    infinitive: 'avoir',
    meaning: 'haben',
    tenses: {
      Présent: { pronouns: ['j’', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['ai', 'as', 'a', 'avons', 'avez', 'ont'] },
      Imparfait: { pronouns: ['j’', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['avais', 'avais', 'avait', 'avions', 'aviez', 'avaient'] },
      Futur: { pronouns: ['j’', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['aurai', 'auras', 'aura', 'aurons', 'aurez', 'auront'] },
    },
  },
  {
    id: 'fr-aller',
    lang: 'fr',
    infinitive: 'aller',
    meaning: 'gehen',
    tenses: {
      Présent: { pronouns: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'] },
      Futur: { pronouns: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['irai', 'iras', 'ira', 'irons', 'irez', 'iront'] },
    },
  },
  {
    id: 'fr-faire',
    lang: 'fr',
    infinitive: 'faire',
    meaning: 'machen / tun',
    tenses: {
      Présent: { pronouns: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'] },
      Futur: { pronouns: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['ferai', 'feras', 'fera', 'ferons', 'ferez', 'feront'] },
    },
  },
  {
    id: 'fr-prendre',
    lang: 'fr',
    infinitive: 'prendre',
    meaning: 'nehmen',
    tenses: {
      Présent: { pronouns: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'] },
      Imparfait: { pronouns: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['prenais', 'prenais', 'prenait', 'prenions', 'preniez', 'prenaient'] },
    },
  },
  {
    id: 'fr-parler',
    lang: 'fr',
    infinitive: 'parler',
    meaning: 'sprechen',
    tenses: {
      Présent: { pronouns: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['parle', 'parles', 'parle', 'parlons', 'parlez', 'parlent'] },
      Imparfait: { pronouns: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], forms: ['parlais', 'parlais', 'parlait', 'parlions', 'parliez', 'parlaient'] },
    },
  },
  // Spanisch
  {
    id: 'es-ser',
    lang: 'es',
    infinitive: 'ser',
    meaning: 'sein (dauerhaft)',
    tenses: {
      Presente: { pronouns: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], forms: ['soy', 'eres', 'es', 'somos', 'sois', 'son'] },
      Indefinido: { pronouns: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], forms: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'] },
    },
  },
  {
    id: 'es-estar',
    lang: 'es',
    infinitive: 'estar',
    meaning: 'sein (Zustand/Ort)',
    tenses: {
      Presente: { pronouns: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], forms: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'] },
      Indefinido: { pronouns: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], forms: ['estuve', 'estuviste', 'estuvo', 'estuvimos', 'estuvisteis', 'estuvieron'] },
    },
  },
  {
    id: 'es-tener',
    lang: 'es',
    infinitive: 'tener',
    meaning: 'haben',
    tenses: {
      Presente: { pronouns: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], forms: ['tengo', 'tienes', 'tiene', 'tenemos', 'tenéis', 'tienen'] },
      Indefinido: { pronouns: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], forms: ['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvisteis', 'tuvieron'] },
    },
  },
  {
    id: 'es-ir',
    lang: 'es',
    infinitive: 'ir',
    meaning: 'gehen',
    tenses: {
      Presente: { pronouns: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], forms: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'] },
      Indefinido: { pronouns: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], forms: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'] },
    },
  },
  {
    id: 'es-hacer',
    lang: 'es',
    infinitive: 'hacer',
    meaning: 'machen',
    tenses: {
      Presente: { pronouns: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], forms: ['hago', 'haces', 'hace', 'hacemos', 'hacéis', 'hacen'] },
      Indefinido: { pronouns: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], forms: ['hice', 'hiciste', 'hizo', 'hicimos', 'hicisteis', 'hicieron'] },
    },
  },
  {
    id: 'es-hablar',
    lang: 'es',
    infinitive: 'hablar',
    meaning: 'sprechen',
    tenses: {
      Presente: { pronouns: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], forms: ['hablo', 'hablas', 'habla', 'hablamos', 'habláis', 'hablan'] },
      Indefinido: { pronouns: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], forms: ['hablé', 'hablaste', 'habló', 'hablamos', 'hablasteis', 'hablaron'] },
    },
  },
  // Italienisch
  {
    id: 'it-essere',
    lang: 'it',
    infinitive: 'essere',
    meaning: 'sein',
    tenses: {
      Presente: { pronouns: ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'], forms: ['sono', 'sei', 'è', 'siamo', 'siete', 'sono'] },
      Imperfetto: { pronouns: ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'], forms: ['ero', 'eri', 'era', 'eravamo', 'eravate', 'erano'] },
    },
  },
  {
    id: 'it-avere',
    lang: 'it',
    infinitive: 'avere',
    meaning: 'haben',
    tenses: {
      Presente: { pronouns: ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'], forms: ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno'] },
      Imperfetto: { pronouns: ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'], forms: ['avevo', 'avevi', 'aveva', 'avevamo', 'avevate', 'avevano'] },
    },
  },
  {
    id: 'it-andare',
    lang: 'it',
    infinitive: 'andare',
    meaning: 'gehen',
    tenses: {
      Presente: { pronouns: ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'], forms: ['vado', 'vai', 'va', 'andiamo', 'andate', 'vanno'] },
    },
  },
  {
    id: 'it-fare',
    lang: 'it',
    infinitive: 'fare',
    meaning: 'machen',
    tenses: {
      Presente: { pronouns: ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'], forms: ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno'] },
    },
  },
  {
    id: 'it-parlare',
    lang: 'it',
    infinitive: 'parlare',
    meaning: 'sprechen',
    tenses: {
      Presente: { pronouns: ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'], forms: ['parlo', 'parli', 'parla', 'parliamo', 'parlate', 'parlano'] },
    },
  },
  {
    id: 'it-prendere',
    lang: 'it',
    infinitive: 'prendere',
    meaning: 'nehmen',
    tenses: {
      Presente: { pronouns: ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'], forms: ['prendo', 'prendi', 'prende', 'prendiamo', 'prendete', 'prendono'] },
    },
  },
  // Latein
  {
    id: 'la-esse',
    lang: 'la',
    infinitive: 'esse',
    meaning: 'sein',
    tenses: {
      Präsens: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['sum', 'es', 'est', 'sumus', 'estis', 'sunt'] },
      Imperfekt: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['eram', 'eras', 'erat', 'eramus', 'eratis', 'erant'] },
      Perfekt: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['fui', 'fuisti', 'fuit', 'fuimus', 'fuistis', 'fuerunt'] },
    },
  },
  {
    id: 'la-amare',
    lang: 'la',
    infinitive: 'amare',
    meaning: 'lieben (a-Konj.)',
    tenses: {
      Präsens: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['amo', 'amas', 'amat', 'amamus', 'amatis', 'amant'] },
      Perfekt: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['amavi', 'amavisti', 'amavit', 'amavimus', 'amavistis', 'amaverunt'] },
    },
  },
  {
    id: 'la-monere',
    lang: 'la',
    infinitive: 'monere',
    meaning: 'mahnen (e-Konj.)',
    tenses: {
      Präsens: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['moneo', 'mones', 'monet', 'monemus', 'monetis', 'monent'] },
      Perfekt: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['monui', 'monuisti', 'monuit', 'monuimus', 'monuistis', 'monuerunt'] },
    },
  },
  {
    id: 'la-regere',
    lang: 'la',
    infinitive: 'regere',
    meaning: 'lenken (kons. Konj.)',
    tenses: {
      Präsens: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['rego', 'regis', 'regit', 'regimus', 'regitis', 'regunt'] },
      Perfekt: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['rexi', 'rexisti', 'rexit', 'reximus', 'rexistis', 'rexerunt'] },
    },
  },
  {
    id: 'la-audire',
    lang: 'la',
    infinitive: 'audire',
    meaning: 'hören (i-Konj.)',
    tenses: {
      Präsens: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['audio', 'audis', 'audit', 'audimus', 'auditis', 'audiunt'] },
      Perfekt: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['audivi', 'audivisti', 'audivit', 'audivimus', 'audivistis', 'audiverunt'] },
    },
  },
  {
    id: 'la-ferre',
    lang: 'la',
    infinitive: 'ferre',
    meaning: 'tragen / bringen',
    tenses: {
      Präsens: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['fero', 'fers', 'fert', 'ferimus', 'fertis', 'ferunt'] },
      Perfekt: { pronouns: ['ego', 'tu', 'is/ea', 'nos', 'vos', 'ii/eae'], forms: ['tuli', 'tulisti', 'tulit', 'tulimus', 'tulistis', 'tulerunt'] },
    },
  },
];

export const ARTICLE_BANK: ArticleItem[] = [
  { id: 'de-1', lang: 'de', article: 'der', noun: 'Tisch', meaning: 'table', options: ['der', 'die', 'das'] },
  { id: 'de-2', lang: 'de', article: 'die', noun: 'Universität', meaning: 'university', options: ['der', 'die', 'das'] },
  { id: 'de-3', lang: 'de', article: 'das', noun: 'Mädchen', meaning: 'girl', options: ['der', 'die', 'das'] },
  { id: 'de-4', lang: 'de', article: 'das', noun: 'Museum', meaning: 'museum', options: ['der', 'die', 'das'] },
  { id: 'de-5', lang: 'de', article: 'die', noun: 'Freiheit', meaning: 'freedom', options: ['der', 'die', 'das'] },
  { id: 'de-6', lang: 'de', article: 'der', noun: 'Bahnhof', meaning: 'station', options: ['der', 'die', 'das'] },
  { id: 'fr-1', lang: 'fr', article: 'le', noun: 'livre', meaning: 'Buch', options: ['le', 'la'] },
  { id: 'fr-2', lang: 'fr', article: 'la', noun: 'maison', meaning: 'Haus', options: ['le', 'la'] },
  { id: 'fr-3', lang: 'fr', article: 'le', noun: 'problème', meaning: 'Problem', options: ['le', 'la'] },
  { id: 'fr-4', lang: 'fr', article: 'la', noun: 'voiture', meaning: 'Auto', options: ['le', 'la'] },
  { id: 'fr-5', lang: 'fr', article: 'la', noun: 'mer', meaning: 'Meer', options: ['le', 'la'] },
  { id: 'fr-6', lang: 'fr', article: 'le', noun: 'temps', meaning: 'Zeit', options: ['le', 'la'] },
  { id: 'es-1', lang: 'es', article: 'el', noun: 'problema', meaning: 'Problem', options: ['el', 'la'] },
  { id: 'es-2', lang: 'es', article: 'la', noun: 'mano', meaning: 'Hand', options: ['el', 'la'] },
  { id: 'es-3', lang: 'es', article: 'el', noun: 'día', meaning: 'Tag', options: ['el', 'la'] },
  { id: 'es-4', lang: 'es', article: 'la', noun: 'ciudad', meaning: 'Stadt', options: ['el', 'la'] },
  { id: 'es-5', lang: 'es', article: 'el', noun: 'mapa', meaning: 'Karte', options: ['el', 'la'] },
  { id: 'it-1', lang: 'it', article: 'il', noun: 'libro', meaning: 'Buch', options: ['il', 'la', 'lo'] },
  { id: 'it-2', lang: 'it', article: 'la', noun: 'casa', meaning: 'Haus', options: ['il', 'la', 'lo'] },
  { id: 'it-3', lang: 'it', article: 'lo', noun: 'studente', meaning: 'Student', options: ['il', 'la', 'lo'] },
  { id: 'it-4', lang: 'it', article: 'lo', noun: 'zaino', meaning: 'Rucksack', options: ['il', 'la', 'lo'] },
];

const ARTICLE_RULES: { lang: ArticleItem['lang']; re: RegExp; options: string[] }[] = [
  { lang: 'de', re: /^(der|die|das)\s+([A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]+)\b/, options: ['der', 'die', 'das'] },
  { lang: 'fr', re: /^(le|la)\s+([a-zàâçéèêëîïôûùüÿœæ'-]+)\b/i, options: ['le', 'la'] },
  { lang: 'es', re: /^(el|la)\s+([a-záéíóúñü-]+)\b/i, options: ['el', 'la'] },
  { lang: 'it', re: /^(il|la|lo)\s+([a-zàèéìòóù'-]+)\b/i, options: ['il', 'la', 'lo'] },
];

/** Extracts noun + article drills from flashcards whose front or back starts with an article. */
export function extractArticleItemsFromDeck(
  cards: { id: string; front: string; back: string }[],
): ArticleItem[] {
  const out: ArticleItem[] = [];
  for (const c of cards) {
    const cleanFront = c.front.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const cleanBack = c.back.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    let hit: ArticleItem | null = null;

    for (const [candidate, other] of [
      [cleanFront, cleanBack],
      [cleanBack, cleanFront],
    ] as const) {
      if (hit) break;
      for (const rule of ARTICLE_RULES) {
        const m = rule.re.exec(candidate);
        if (m && m[2].length >= 2) {
          hit = {
            id: `deck-${c.id}`,
            lang: rule.lang,
            article: m[1].toLowerCase(),
            noun: m[2],
            meaning: other.slice(0, 60),
            options: rule.options,
          };
          break;
        }
      }
    }
    if (hit) out.push(hit);
  }
  return out;
}

/** Builds a context cloze prompt by masking the longest meaningful word (>= 4 chars) in the answer. */
export function buildClozeDrillFromCard(
  front: string,
  back: string,
): { prompt: string; answer: string; hint: string } | null {
  const q = front.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const a = back.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!a || !q) return null;
  const words = [...a.matchAll(/\p{L}{4,}/gu)].map((m) => ({
    word: m[0],
    index: m.index ?? 0,
  }));
  if (!words.length) return null;
  words.sort((x, y) => y.word.length - x.word.length);
  const pick = words[0];
  const prompt = `${a.slice(0, pick.index)}_____${a.slice(pick.index + pick.word.length)}`;
  return {
    prompt,
    answer: pick.word,
    hint: q,
  };
}

function stripDiacritics(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

const LANG_PUNCT_RE = /[¿¡.,!?;:„“"()–—…«»]+/g;

/** Normalizes casing, outer/inline punctuation, typographic apostrophes, and whitespace for fair grading. */
function normalizeLanguageAnswer(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(LANG_PUNCT_RE, ' ')
    .replace(/(^|\s)'+|'+(\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Checks a learner's typed, chip-assembled, or spoken answer with punctuation-insensitive exact and accent/1-typo tolerance. */
export function checkLanguageAnswer(
  expected: string,
  actual: string,
): { ok: boolean; almost: boolean; expected: string } {
  const exp = expected.trim();
  const act = actual.trim();
  const normExp = normalizeLanguageAnswer(exp);
  const normAct = normalizeLanguageAnswer(act);
  if (!normAct) return { ok: false, almost: false, expected: exp };
  if (!normExp) {
    return { ok: act.toLowerCase() === exp.toLowerCase(), almost: false, expected: exp };
  }
  if (normAct === normExp) return { ok: true, almost: false, expected: exp };

  const foldExp = stripDiacritics(normExp);
  const foldAct = stripDiacritics(normAct);
  if (foldAct === foldExp) return { ok: true, almost: true, expected: exp };
  if (foldExp.length >= 5 && levenshtein(foldAct, foldExp) <= 1) {
    return { ok: true, almost: true, expected: exp };
  }
  return { ok: false, almost: false, expected: exp };
}

const ACCENT_BAR_CHARS: Partial<Record<SpeechLang, string[]>> = {
  es: ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'],
  fr: ['é', 'è', 'ê', 'ë', 'ç', 'à', 'ù', 'ô', 'î', 'œ'],
  it: ['à', 'è', 'é', 'ì', 'ò', 'ù'],
  de: ['ä', 'ö', 'ü', 'ß'],
  en: [],
  pt: ['á', 'à', 'â', 'ã', 'ç', 'é', 'ê', 'í', 'ó', 'ô', 'õ', 'ú'],
  nl: ['é', 'ë', 'ï', 'ö', 'ü'],
  sv: ['å', 'ä', 'ö'],
  no: ['æ', 'ø', 'å'],
  da: ['æ', 'ø', 'å'],
  pl: ['ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż'],
  cs: ['á', 'č', 'ď', 'é', 'ě', 'í', 'ň', 'ó', 'ř', 'š', 'ť', 'ú', 'ů', 'ý', 'ž'],
  tr: ['ç', 'ğ', 'ı', 'İ', 'ö', 'ş', 'ü'],
  fi: ['ä', 'ö', 'å'],
  hu: ['á', 'é', 'í', 'ó', 'ö', 'ő', 'ú', 'ü', 'ű'],
  ro: ['ă', 'â', 'î', 'ș', 'ț'],
};

/** Returns quick-insert diacritic/punctuation characters for interactive language inputs. Pure – tested. */
export function accentCharsFor(lang: SpeechLang): string[] {
  return ACCENT_BAR_CHARS[lang] ?? [];
}

function normSpeechToken(s: string): string {
  return stripDiacritics(s.toLowerCase())
    .replace(/[’']/g, "'")
    .replace(/[^\p{L}\p{N}'’-]/gu, '')
    .trim();
}

export type SpeakMatchWord = { word: string; hit: boolean; near?: boolean };

export type SpeakMatchResult = {
  ok: boolean;
  score: number;
  ratio: number;
  accuracyPct: number;
  words: SpeakMatchWord[];
};

function tokenizeSpeak(text: string): { raw: string; clean: string }[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  // Support CJK phrases without spaces by tokenizing per character
  if (!/\s/.test(trimmed) && /[\u3040-\u30ff\u4e00-\u9fff]/.test(trimmed)) {
    return [...trimmed]
      .map((ch) => ({ raw: ch, clean: normSpeechToken(ch) }))
      .filter((w) => w.clean.length > 0);
  }
  return trimmed
    .split(/\s+/)
    .map((w) => ({ raw: w, clean: normSpeechToken(w) }))
    .filter((w) => w.clean.length > 0);
}

/**
 * Compares spoken STT transcript against a target phrase, returning word-by-word hit/near feedback.
 * Tolerates punctuation, casing, diacritics, and minor STT filler words. Pure – tested.
 */
export function checkSpeakMatch(spoken: string, target: string): SpeakMatchResult {
  const targetTokens = tokenizeSpeak(target);
  if (!targetTokens.length) return { ok: false, score: 0, ratio: 0, accuracyPct: 0, words: [] };

  const spokenTokens = tokenizeSpeak(spoken).map((t) => t.clean);
  if (!spokenTokens.length) {
    return {
      ok: false,
      score: 0,
      ratio: 0,
      accuracyPct: 0,
      words: targetTokens.map((w) => ({ word: w.raw, hit: false })),
    };
  }

  const remaining = [...spokenTokens];
  let hits = 0;
  const words: SpeakMatchWord[] = targetTokens.map((t) => {
    const exactIdx = remaining.findIndex((s) => s === t.clean);
    if (exactIdx >= 0) {
      remaining.splice(exactIdx, 1);
      hits++;
      return { word: t.raw, hit: true };
    }
    const maxHitDist = t.clean.length >= 7 ? 2 : t.clean.length >= 4 ? 1 : 0;
    const nearHitIdx =
      maxHitDist > 0
        ? remaining.findIndex((s) => levenshtein(s, t.clean) <= maxHitDist)
        : -1;
    if (nearHitIdx >= 0) {
      remaining.splice(nearHitIdx, 1);
      hits++;
      return { word: t.raw, hit: true, near: true };
    }
    // Close miss (still not counted as a hit, but flagged `near: true` for gentle coaching)
    const closeMissIdx =
      t.clean.length >= 4
        ? remaining.findIndex((s) => levenshtein(s, t.clean) <= 2)
        : -1;
    if (closeMissIdx >= 0) {
      return { word: t.raw, hit: false, near: true };
    }
    return { word: t.raw, hit: false };
  });

  const score = hits / targetTokens.length;
  const accuracyPct = Math.round(score * 100);
  return { ok: score >= 0.72, score, ratio: score, accuracyPct, words };
}
