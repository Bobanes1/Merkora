/**
 * Zero-boilerplate builders for Duolingo-style offline language starter courses (A1 -> B2).
 * Guarantees schema validity across all 7 `LangMode` types, auto-generates tip-drawer bites,
 * visual reference diagrams, worked examples, stage tests, stage projects, and cross-lesson
 * spaced-repetition `priorVocab` review pairs.
 * Pure & Node-safe.
 */

import { enrichDuolingoSet, type PriorVocabItem } from '../duolingoFlow';
import type {
  Bite,
  LessonFormat,
  LessonMission,
  PracticeFigure,
  PracticeSet,
  Task,
  VocabItem,
  WorkedExample,
} from '../practice';
import type { Lesson, Skill, Stage, StageProject } from '../skills';
import { LANG_LABELS, type SpeechLang } from '../speechLang';
import type { LangDialogTurn, LangTask } from '../tasks';
import type { Sentence, Table } from '../visuals';
import { LEVELS_CEFR, STARTER_VERSION, makeSet } from './common';

export type LangVocabSpec = {
  term: string;
  translation: string;
  example?: string;
  note?: string;
};

export type LangTipBiteSpec = {
  title: string;
  text: string;
  analogy?: string;
  takeaway?: string;
  pitfall?: string;
};

export type LangSentenceExercise = {
  mode: 'sentence';
  prompt?: string;
  sentence: string;
  translation: string;
  words?: string[];
  distractors?: string[];
  glossary?: Record<string, string>;
  hints?: string[];
  explain?: string;
};

export type LangListenExercise = {
  mode: 'listen';
  prompt?: string;
  sentence: string;
  translation?: string;
  words?: string[];
  distractors?: string[];
  accept?: string[];
  hints?: string[];
  explain?: string;
};

export type LangSpeakExercise = {
  mode: 'speak';
  prompt?: string;
  sentence: string;
  translation?: string;
  hints?: string[];
  explain?: string;
};

export type LangConjugateExercise = {
  mode: 'conjugate';
  prompt?: string;
  cloze: string;
  options?: string[];
  accept: string[];
  translation?: string;
  grammarNote?: string;
  hints?: string[];
  explain?: string;
};

export type LangDialogExercise = {
  mode: 'dialog';
  prompt?: string;
  turns: LangDialogTurn[];
  hints?: string[];
  explain?: string;
};

export type LangPairsExercise = {
  mode: 'pairs';
  prompt?: string;
  pairs: { term: string; match: string }[];
  hints?: string[];
  explain?: string;
};

export type LangHearChoiceExercise = {
  mode: 'hearChoice';
  prompt?: string;
  sentence: string;
  translation?: string;
  options: string[];
  correct: number;
  hints?: string[];
  explain?: string;
};

export type LangExerciseSpec =
  | LangSentenceExercise
  | LangListenExercise
  | LangSpeakExercise
  | LangConjugateExercise
  | LangDialogExercise
  | LangPairsExercise
  | LangHearChoiceExercise
  | Task;

export type DuolingoLessonSpec = {
  id: string;
  lang: SpeechLang;
  title: string;
  goal: string;
  topic?: string;
  intro?: string;
  format?: LessonFormat;
  mission?: LessonMission;
  /** Concise tip-drawer bites (padded automatically to >= 3 valid bites if shorter). */
  bites: LangTipBiteSpec[];
  /** Key vocabulary items with audio & translations. */
  vocab: LangVocabSpec[];
  /** Optional spaced-repetition review items from earlier lessons. */
  priorVocab?: PriorVocabItem[];
  tables?: Table[];
  syntax?: Sentence[];
  /** Optional custom figures (auto-generates a clean compare reference diagram if omitted). */
  figures?: PracticeFigure[];
  /** Optional custom worked example (auto-generated from lesson phrases if omitted). */
  example?: WorkedExample;
  /** Authored exercises; automatically curated & enriched to 6 crisp, non-overlapping exercises unless `skipEnrich` is true. */
  exercises: LangExerciseSpec[];
  skipEnrich?: boolean;
};

export type LessonVocabCoverageStats = {
  uniqueSentences: number;
  totalTasks: number;
  duplicateSentenceCount: number;
};

export type LangStageSpec = {
  id: string;
  lang: SpeechLang;
  name: string;
  goal: string;
  sheet: string;
  lessons: DuolingoLessonSpec[];
  /** Optional review vocabulary carried over from the previous stage. */
  priorVocab?: PriorVocabItem[];
  test?: {
    topic?: string;
    intro?: string;
    exercises: LangExerciseSpec[];
  };
  project?: StageProject;
};

export type LangSkillSpec = {
  id: string;
  lang: SpeechLang;
  topic: string;
  title: string;
  icon?: string;
  targetLevel?: number;
  level?: string;
  approach?: string;
  duration?: string;
  stages: LangStageSpec[];
};

function splitSentenceTokens(sentence: string): string[] {
  return sentence
    .replace(/[¿¡.,!?;:„“"'()]+/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function normTextKey(s: string): string {
  return s
    .toLowerCase()
    .replace(/[¿¡.,!?;:"'„“‚‘()…]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normMeaningKey(s: string): string {
  return normTextKey(s.replace(/\([^)]*\)/g, ' '));
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const TARGET_LESSON_EXERCISES = 6;
const TARGET_PAIRS_ITEMS = 6;

/**
 * Pure coverage & repetition stats for a language practice set:
 * counts unique normalized `sentence` strings across `lang` tasks, total tasks,
 * and how many tasks repeat an already-drilled sentence in the same lesson.
 */
export function lessonVocabCoverageStats(set: PracticeSet): LessonVocabCoverageStats {
  const tasks = set.tasks ?? [];
  const seen = new Set<string>();
  let duplicateSentenceCount = 0;
  for (const t of tasks) {
    if (t.type !== 'lang' || !t.sentence) continue;
    const key = normTextKey(t.sentence);
    if (!key) continue;
    if (seen.has(key)) {
      duplicateSentenceCount += 1;
    } else {
      seen.add(key);
    }
  }
  return {
    uniqueSentences: seen.size,
    totalTasks: tasks.length,
    duplicateSentenceCount,
  };
}

function taskCoreText(t: Task): string {
  if (t.type !== 'lang') return '';
  switch (t.mode) {
    case 'pairs':
      return (t.pairs ?? []).map((p) => p.term).join(' ');
    case 'dialog':
      return (t.turns ?? [])
        .map((tu) => {
          const reply =
            typeof tu.correct === 'number' && tu.options?.[tu.correct]
              ? tu.options[tu.correct]
              : (tu.accept?.[0] ?? '');
          return `${tu.line ?? ''} ${reply}`;
        })
        .join(' ');
    case 'conjugate':
      return (t.cloze ?? '').replace(/_+/g, t.accept?.[0] ?? '');
    default:
      return t.sentence ?? '';
  }
}

function expandLessonPairs(tasks: Task[], specVocab: LangVocabSpec[]): Task[] {
  const drilledSentences = new Set<string>();
  for (const t of tasks) {
    if (t.type === 'lang' && t.sentence) {
      const k = normTextKey(t.sentence);
      if (k) drilledSentences.add(k);
    }
  }

  return tasks.map((t) => {
    if (t.type !== 'lang' || t.mode !== 'pairs' || !t.pairs?.length) return t;
    const oldLen = t.pairs.length;
    if (oldLen >= TARGET_PAIRS_ITEMS) return t;

    const pairs: { term: string; match: string }[] = [];
    const seenTerm = new Set<string>();
    const seenMatch = new Set<string>();

    const recordTerm = (raw: string) => {
      const full = normTextKey(raw);
      if (full) seenTerm.add(full);
      for (const part of raw.split(/\s*\/\s*/)) {
        const pk = normTextKey(part);
        if (pk) seenTerm.add(pk);
      }
    };
    const hasTerm = (raw: string): boolean => {
      const full = normTextKey(raw);
      if (!full || seenTerm.has(full)) return true;
      for (const part of raw.split(/\s*\/\s*/)) {
        const pk = normTextKey(part);
        if (pk && seenTerm.has(pk)) return true;
      }
      return false;
    };

    for (const p of t.pairs) {
      const term = p.term.trim();
      const match = p.match.trim();
      const mk = normMeaningKey(match);
      if (!term || !match || !mk || hasTerm(term) || seenMatch.has(mk)) continue;
      recordTerm(term);
      seenMatch.add(mk);
      pairs.push({ term, match });
    }

    const rankedFresh = specVocab
      .map((v, idx) => {
        const cleanTerm = v.term.split(/\s*\/\s*/)[0]?.replace(/\s*…+\s*/g, ' ').trim() ?? v.term;
        const ck = normTextKey(cleanTerm);
        const uncovered = ck && !drilledSentences.has(ck) ? 0 : 1;
        const noEllipsis = !/…|\.\.\./.test(v.term) ? 0 : 1;
        const concise = splitSentenceTokens(cleanTerm).length <= 4 ? 0 : 1;
        return { v, idx, rank: uncovered * 4 + noEllipsis * 2 + concise };
      })
      .sort((a, b) => (a.rank !== b.rank ? a.rank - b.rank : a.idx - b.idx));

    for (const { v } of rankedFresh) {
      if (pairs.length >= TARGET_PAIRS_ITEMS) break;
      const term = v.term.trim();
      const match = v.translation.trim();
      const mk = normMeaningKey(match);
      if (!term || !match || !mk || hasTerm(term) || seenMatch.has(mk)) continue;
      recordTerm(term);
      seenMatch.add(mk);
      pairs.push({ term, match });
    }

    if (pairs.length === oldLen) return t;
    const re = new RegExp(`\\b${oldLen}\\b(?=\\s+[A-Za-zÄÖÜäöüß])`, 'g');
    const prompt = t.prompt.replace(re, String(pairs.length));
    const explain = t.explain ? t.explain.replace(re, String(pairs.length)) : undefined;
    return {
      ...t,
      prompt,
      pairs,
      ...(explain ? { explain } : {}),
    };
  });
}

function selectVariedLessonExercises(tasks: Task[], specVocab: LangVocabSpec[], lessonId: string): Task[] {
  if (tasks.length <= TARGET_LESSON_EXERCISES) return tasks;

  const vocabKeys = [
    ...new Set(
      specVocab
        .flatMap((v) => {
          const first = v.term.split(/\s*\/\s*/)[0] ?? v.term;
          return [normTextKey(first), normTextKey(v.term)];
        })
        .filter((k) => k.length >= 2),
    ),
  ];

  const sentKeys = tasks.map((t) => (t.type === 'lang' && t.sentence ? normTextKey(t.sentence) || null : null));
  const taskVocab = tasks.map((t) => {
    const out = new Set<string>();
    if (t.type !== 'lang') return out;
    if (t.mode === 'pairs' && t.pairs?.length) {
      const pairKeys = new Set<string>();
      for (const p of t.pairs) {
        const fk = normTextKey(p.term);
        if (fk) pairKeys.add(fk);
        for (const part of p.term.split(/\s*\/\s*/)) {
          const pk = normTextKey(part);
          if (pk) pairKeys.add(pk);
        }
      }
      for (const vk of vocabKeys) if (pairKeys.has(vk)) out.add(vk);
      return out;
    }
    const padded = ` ${normTextKey(taskCoreText(t))} `;
    for (const vk of vocabKeys) {
      if (padded.includes(` ${vk} `)) out.add(vk);
    }
    return out;
  });
  const taskWords = tasks.map((t) => {
    const out = new Set<string>();
    for (const w of splitSentenceTokens(taskCoreText(t))) {
      const nk = normTextKey(w);
      if (nk.length >= 3) out.add(nk);
    }
    return out;
  });

  const picked = new Set<number>();
  const usedSentences = new Set<string>();
  const coveredVocab = new Set<string>();
  const coveredWords = new Set<string>();
  const usedModes = new Set<string>();

  const commit = (idx: number) => {
    picked.add(idx);
    const sk = sentKeys[idx];
    if (sk) usedSentences.add(sk);
    for (const v of taskVocab[idx]) coveredVocab.add(v);
    for (const w of taskWords[idx]) coveredWords.add(w);
    const t = tasks[idx];
    usedModes.add(t.type === 'lang' ? `lang:${t.mode}` : t.type);
  };

  const preferListen = hashSeed(lessonId) % 2 === 1;

  const score = (idx: number): number => {
    const t = tasks[idx];
    const sk = sentKeys[idx];
    let s = 0;
    if (sk && usedSentences.has(sk)) s -= 1000;
    let newVocab = 0;
    for (const v of taskVocab[idx]) if (!coveredVocab.has(v)) newVocab += 1;
    let newWords = 0;
    let dupWords = 0;
    for (const w of taskWords[idx]) {
      if (coveredWords.has(w)) dupWords += 1;
      else newWords += 1;
    }
    s += newVocab * 12 + newWords * 2.5 - dupWords * 2;
    const mTag = t.type === 'lang' ? `lang:${t.mode}` : t.type;
    if (!usedModes.has(mTag)) s += 8;
    if (t.type === 'lang') {
      if (t.mode === 'listen' && preferListen) s += 0.5;
      if (t.mode === 'conjugate' && !preferListen) s += 0.5;
    }
    return s;
  };

  const pickBest = (cands: number[]): number | null => {
    let best: number | null = null;
    let bestScore = -Infinity;
    for (const i of cands) {
      if (picked.has(i)) continue;
      const sc = score(i);
      if (sc > bestScore) {
        bestScore = sc;
        best = i;
      }
    }
    return best;
  };

  // Preserve 1× pairs, dialog, sentence, speak, hearChoice when authored
  const anchors: ((t: Task) => boolean)[] = [
    (t) => t.type === 'lang' && t.mode === 'pairs',
    (t) => (t.type === 'lang' && t.mode === 'dialog') || t.type === 'roleplay' || t.type === 'scenario',
    (t) => t.type === 'lang' && t.mode === 'sentence',
    (t) => t.type === 'lang' && t.mode === 'speak',
    (t) => t.type === 'lang' && t.mode === 'hearChoice',
  ];

  for (const pred of anchors) {
    if (picked.size >= TARGET_LESSON_EXERCISES) break;
    const cands = tasks.map((_, i) => i).filter((i) => !picked.has(i) && pred(tasks[i]));
    const best = pickBest(cands);
    if (best !== null) commit(best);
  }

  // Fill remaining slot(s) up to 6 — picking the highest-variety `conjugate` or `listen` exercise
  while (picked.size < TARGET_LESSON_EXERCISES) {
    const remaining = tasks.map((_, i) => i).filter((i) => !picked.has(i));
    if (!remaining.length) break;
    const best = pickBest(remaining);
    if (best === null) break;
    commit(best);
  }

  return tasks.filter((_, i) => picked.has(i));
}

/** Converts a compact `LangExerciseSpec` (or full `Task`) into a schema-valid `Task`. */
export function toLangTask(lang: SpeechLang, ex: LangExerciseSpec): Task {
  if ('type' in ex) return ex;
  switch (ex.mode) {
    case 'sentence': {
      const words = ex.words?.length ? ex.words : splitSentenceTokens(ex.sentence);
      return {
        type: 'lang',
        mode: 'sentence',
        lang,
        prompt: ex.prompt ?? 'Setze den Satz in die richtige Reihenfolge:',
        sentence: ex.sentence,
        translation: ex.translation,
        words,
        ...(ex.distractors?.length ? { distractors: ex.distractors } : {}),
        ...(ex.glossary ? { glossary: ex.glossary } : {}),
        hints: ex.hints?.length ? ex.hints : [`Achte auf die Wortstellung: „${words[0] ?? ''} …“`],
        ...(ex.explain ? { explain: ex.explain } : {}),
      } satisfies LangTask;
    }
    case 'listen': {
      const words = ex.words?.length ? ex.words : splitSentenceTokens(ex.sentence);
      return {
        type: 'lang',
        mode: 'listen',
        lang,
        prompt: ex.prompt ?? 'Hör zu und baue den gehörten Satz:',
        sentence: ex.sentence,
        ...(ex.translation ? { translation: ex.translation } : {}),
        ...(words.length >= 2 ? { words } : {}),
        ...(ex.distractors?.length ? { distractors: ex.distractors } : {}),
        ...(ex.accept?.length ? { accept: ex.accept } : {}),
        hints: ex.hints?.length ? ex.hints : ['Höre dir den Satz bei Bedarf langsam (0,75×) noch einmal an.'],
        ...(ex.explain ? { explain: ex.explain } : {}),
      } satisfies LangTask;
    }
    case 'speak':
      return {
        type: 'lang',
        mode: 'speak',
        lang,
        prompt: ex.prompt ?? 'Sprich den Satz laut und deutlich nach:',
        sentence: ex.sentence,
        ...(ex.translation ? { translation: ex.translation } : {}),
        hints: ex.hints?.length ? ex.hints : ['Erst anhören, dann im ruhigen Tempo nachsprechen.'],
        ...(ex.explain ? { explain: ex.explain } : {}),
      } satisfies LangTask;
    case 'conjugate':
      return {
        type: 'lang',
        mode: 'conjugate',
        lang,
        prompt: ex.prompt ?? 'Setze die passende Form in die Lücke ein:',
        cloze: ex.cloze,
        ...(ex.options?.length ? { options: ex.options } : {}),
        accept: ex.accept,
        ...(ex.translation ? { translation: ex.translation } : {}),
        ...(ex.grammarNote ? { grammarNote: ex.grammarNote } : {}),
        hints: ex.hints?.length ? ex.hints : [ex.grammarNote ?? 'Achte auf Person, Zeitform und Endung.'],
        ...(ex.explain ? { explain: ex.explain } : {}),
      } satisfies LangTask;
    case 'dialog':
      return {
        type: 'lang',
        mode: 'dialog',
        lang,
        prompt: ex.prompt ?? 'Führe den kurzen Alltagsdialog zu Ende:',
        turns: ex.turns,
        hints: ex.hints?.length ? ex.hints : ['Lies bzw. höre die Frage genau und antworte passend zur Situation.'],
        ...(ex.explain ? { explain: ex.explain } : {}),
      } satisfies LangTask;
    case 'pairs':
      return {
        type: 'lang',
        mode: 'pairs',
        lang,
        prompt: ex.prompt ?? 'Verbinde die passenden Wortpaare:',
        pairs: ex.pairs,
        hints: ex.hints?.length ? ex.hints : ['Ordne zuerst die Begriffe zu, die du sicher erkennst.'],
        ...(ex.explain ? { explain: ex.explain } : {}),
      } satisfies LangTask;
    case 'hearChoice':
      return {
        type: 'lang',
        mode: 'hearChoice',
        lang,
        prompt: ex.prompt ?? 'Höre genau zu und wähle die passende Bedeutung:',
        sentence: ex.sentence,
        ...(ex.translation ? { translation: ex.translation } : {}),
        options: ex.options,
        correct: ex.correct,
        hints: ex.hints?.length ? ex.hints : ['Höre genau auf Schlüsselwörter im Satz.'],
        ...(ex.explain ? { explain: ex.explain } : {}),
      } satisfies LangTask;
  }
}

function buildDefaultFigure(spec: DuolingoLessonSpec): PracticeFigure {
  const langLabel = LANG_LABELS[spec.lang] ?? spec.lang.toUpperCase();
  const sample = spec.vocab.slice(0, 4);
  const leftItems = sample.length ? sample.map((v) => v.term) : [spec.title];
  const rightItems = sample.length ? sample.map((v) => v.translation) : [spec.goal];
  return {
    caption: `Kernausdrücke dieser Lektion (${langLabel} ↔ Deutsch) auf einen Blick.`,
    diagram: {
      type: 'compare',
      title: spec.title,
      columns: [
        { title: langLabel, items: leftItems },
        { title: 'Deutsch', items: rightItems },
      ],
    },
  };
}

function buildDefaultBites(spec: DuolingoLessonSpec): Bite[] {
  const bites: Bite[] = spec.bites
    .filter((b) => b.title.trim() && b.text.trim())
    .map((b, idx) => ({
      title: b.title.trim(),
      text: b.text.trim(),
      ...(b.analogy ? { analogy: b.analogy } : {}),
      ...(b.takeaway ? { takeaway: b.takeaway } : {}),
      ...(b.pitfall ? { pitfall: b.pitfall } : {}),
      ...(idx === 0 ? { figure: 0 } : {}),
    }));

  if (bites.length < 3 && spec.vocab.length > 0) {
    const vocabLines = spec.vocab
      .slice(0, 6)
      .map((v) => `- **${v.term}** — ${v.translation}${v.note ? ` *(${v.note})*` : ''}`)
      .join('\n');
    bites.push({
      title: 'Schlüsselvokabeln auf einen Blick',
      text: `Diese Ausdrücke brauchst du in dieser Runde am häufigsten:\n${vocabLines}`,
      takeaway: spec.vocab[0] ? `Merke dir zuerst: ${spec.vocab[0].term} = ${spec.vocab[0].translation}.` : undefined,
    });
  }

  if (bites.length < 3) {
    const firstTable = spec.tables?.[0];
    const firstSyntax = spec.syntax?.[0];
    const extraText = firstSyntax
      ? `Beispielsatz: **${firstSyntax.sentence}** — *„${firstSyntax.translation ?? ''}“*. Achte beim Üben auf Satzmelodie und Wortstellung.`
      : firstTable
        ? `Schau dir die Übersicht **${firstTable.title}** an: Schon 3–4 feste Muster tragen die meisten Alltagssätze.`
        : `Lernziel dieser Runde: ${spec.goal} Nutze den Audio-Button bei jeder Karte und sprich die Sätze leise oder laut mit.`;
    bites.push({
      title: 'Praxis- & Aussprache-Tipp',
      text: extraText,
      takeaway: 'Erst hören, dann nachsprechen – so verankern sich Klang und Satzbau gleichzeitig.',
    });
  }

  while (bites.length < 3) {
    bites.push({
      title: `Überblick: ${spec.title}`,
      text: spec.intro || spec.goal,
    });
  }

  return bites;
}

function buildDefaultExample(spec: DuolingoLessonSpec, tasks: Task[]): WorkedExample {
  const firstSent = tasks.find(
    (t): t is LangTask => t.type === 'lang' && !!t.sentence && !!t.translation,
  );
  if (firstSent && firstSent.sentence && firstSent.translation) {
    return {
      problem: `Wie drückst du „${firstSent.translation}“ natürlich auf ${LANG_LABELS[spec.lang]} aus?`,
      steps: [
        `Kernausdruck abrufen: „${firstSent.sentence}“.`,
        firstSent.explain ?? 'Wortstellung und Betonung beim Mitsprechen prüfen.',
      ],
      answer: firstSent.sentence,
    };
  }
  const v0 = spec.vocab[0];
  return {
    problem: `Typische Wendung für „${spec.title}“:`,
    steps: [
      v0 ? `Merke: „${v0.term}“ bedeutet „${v0.translation}“.` : spec.goal,
      v0?.example ? `Im Kontext: ${v0.example}` : 'Im Alltag direkt im ganzen Satz anwenden.',
    ],
    answer: v0 ? `${v0.term} (${v0.translation})` : spec.title,
  };
}

/**
 * Builds a complete, schema-validated Sprachmodus `Lesson` wrapping `makeSet` and `enrichDuolingoSet`.
 * Guarantees >= 3 tip bites, >= 1 diagram figure, worked example, `targetLang`, `vocab`, and
 * 6 crisp, non-overlapping interactive exercises (with 5–6 fresh `pairs`) and 100% index-aligned `progress`.
 */
export function makeDuolingoLesson(spec: DuolingoLessonSpec, now: number): Lesson {
  const langLabel = LANG_LABELS[spec.lang] ?? spec.lang.toUpperCase();
  const rawTasks = spec.exercises.map((ex) => toLangTask(spec.lang, ex));
  const expandedTasks = expandLessonPairs(rawTasks, spec.vocab);
  const tasks = spec.skipEnrich
    ? expandedTasks
    : selectVariedLessonExercises(expandedTasks, spec.vocab, spec.id);
  const bites = buildDefaultBites(spec);
  const figures = spec.figures?.length ? spec.figures : [buildDefaultFigure(spec)];
  const example = spec.example ?? buildDefaultExample(spec, tasks);
  const vocab: VocabItem[] = spec.vocab.map((v) => ({
    term: v.term,
    translation: v.translation,
    ...(v.example ? { example: v.example } : {}),
    ...(v.note ? { note: v.note } : {}),
    lang: spec.lang,
  }));

  const rawSet = makeSet(`${spec.id}-set`, now, {
    kind: 'language',
    targetLang: spec.lang,
    topic: spec.topic ?? `${langLabel}: ${spec.title}`,
    intro: spec.intro ?? spec.goal,
    style: 'sprint',
    format: spec.format ?? 'story',
    ...(spec.mission ? { mission: spec.mission } : {}),
    bites,
    figures,
    ...(spec.syntax?.length ? { syntax: spec.syntax } : {}),
    ...(spec.tables?.length ? { tables: spec.tables } : {}),
    vocab,
    example,
    labs: [],
    tasks,
  });

  const finalSet = spec.skipEnrich ? rawSet : enrichDuolingoSet(rawSet, spec.priorVocab ?? []);

  return {
    id: spec.id,
    title: spec.title,
    goal: spec.goal,
    set: finalSet,
  };
}

function buildAutoStageTest(spec: LangStageSpec, lessons: Lesson[], now: number): PracticeSet {
  const langLabel = LANG_LABELS[spec.lang] ?? spec.lang.toUpperCase();
  const testTasks: Task[] = [];
  const usedPrompts = new Set<string>();

  const pushUnique = (t: Task) => {
    const key = t.type === 'lang' ? `${t.mode}|${t.sentence ?? t.cloze ?? t.prompt}` : JSON.stringify(t).slice(0, 80);
    if (usedPrompts.has(key)) return;
    usedPrompts.add(key);
    testTasks.push(t);
  };

  // Pick 1 representative non-speak task per lesson (preferring conjugate, sentence, hearChoice, dialog, pairs)
  for (const lesson of lessons) {
    const lt = lesson.set?.tasks ?? [];
    const pick =
      lt.find((t) => t.type === 'lang' && (t.mode === 'conjugate' || t.mode === 'sentence')) ??
      lt.find((t) => t.type === 'lang' && t.mode === 'hearChoice') ??
      lt.find((t) => t.type === 'lang' && t.mode === 'dialog') ??
      lt.find((t) => t.type === 'lang' && t.mode === 'pairs') ??
      lt[0];
    if (pick) pushUnique(pick);
    if (testTasks.length >= 6) break;
  }

  // Ensure at least 5 tasks by drawing secondary distinct tasks from lessons
  if (testTasks.length < 5) {
    for (const lesson of lessons) {
      for (const t of lesson.set?.tasks ?? []) {
        if (testTasks.length >= 6) break;
        if (t.type === 'lang' && t.mode === 'speak') continue;
        pushUnique(t);
      }
    }
  }

  const allVocab = lessons.flatMap((l) => l.set?.vocab ?? []).slice(0, 12);

  return makeSet(`${spec.id}-test`, now, {
    kind: 'language',
    targetLang: spec.lang,
    topic: `${langLabel} Stufentest: ${spec.name}`,
    intro: `Zeige, dass du alle Kernmuster aus „${spec.name}“ sicher anwenden kannst.`,
    vocab: allVocab,
    labs: [],
    tasks: testTasks,
  });
}

function buildAutoStageProject(spec: LangStageSpec): StageProject {
  const langLabel = LANG_LABELS[spec.lang] ?? spec.lang.toUpperCase();
  const samplePhrases = spec.lessons
    .flatMap((l) => l.vocab.slice(0, 2))
    .slice(0, 6)
    .map((v) => `${v.term} (${v.translation})`);

  return {
    title: `Praxis-Aufgabe: ${spec.name}`,
    brief: `Schreibe einen kurzen, realistischen Alltagsdialog oder 5–6 zusammenhängende Sätze auf ${langLabel} zum Ziel dieser Stufe: ${spec.goal}`,
    steps: [
      `Überlege dir eine konkrete Situation passend zu „${spec.name}“.`,
      `Baue mindestens 4 Ausdrücke aus dieser Stufe ein${samplePhrases.length ? ` (z. B. ${samplePhrases.slice(0, 3).join(', ')})` : ''}.`,
      'Lies deinen Text zum Schluss einmal laut vor und prüfe Verbformen sowie Höflichkeitsfloskeln.',
    ],
    deliverable: 'text',
    rubric: [
      { criterion: `Mindestens 4 Kernausdrücke aus „${spec.name}“ korrekt auf ${langLabel} verwendet`, points: 3 },
      { criterion: 'Natürlicher Gesprächs- oder Satzfluss ohne gravierende Bedeutungsfehler', points: 2 },
      { criterion: 'Passende Höflichkeitsform und klare Struktur', points: 1 },
    ],
    solution: samplePhrases.length
      ? `Beispiel-Bausteine für eine starke Lösung: ${samplePhrases.join(' · ')}.`
      : `Ein kurzer, klar gegliederter ${langLabel}-Dialog, der alle Kernwendungen aus „${spec.name}“ natürlich verbindet.`,
  };
}

/**
 * Builds a complete `Stage` with Duolingo lessons (chaining spaced-repetition `priorVocab` automatically
 * from lesson to lesson), a `sheet`, a schema-valid `test` (>= 5 tasks), and a `project`.
 */
export function makeLangStage(spec: LangStageSpec, now: number): Stage {
  const rollingPrior: PriorVocabItem[] = [...(spec.priorVocab ?? [])];
  const lessons: Lesson[] = [];

  for (const lessonSpec of spec.lessons) {
    const effectivePrior = lessonSpec.priorVocab ?? rollingPrior.slice(-6);
    lessons.push(
      makeDuolingoLesson(
        {
          ...lessonSpec,
          lang: lessonSpec.lang ?? spec.lang,
          priorVocab: effectivePrior,
        },
        now,
      ),
    );
    // Feed top 2 vocab items of this lesson into rolling spaced-repetition pool for subsequent lessons
    for (const v of lessonSpec.vocab.slice(0, 2)) {
      rollingPrior.push({ term: v.term, translation: v.translation });
    }
  }

  const langLabel = LANG_LABELS[spec.lang] ?? spec.lang.toUpperCase();
  const test: PracticeSet = spec.test
    ? makeSet(`${spec.id}-test`, now, {
        kind: 'language',
        targetLang: spec.lang,
        topic: spec.test.topic ?? `${langLabel} Stufentest: ${spec.name}`,
        intro: spec.test.intro ?? `Teste dein Wissen aus „${spec.name}“.`,
        vocab: lessons.flatMap((l) => l.set?.vocab ?? []).slice(0, 12),
        labs: [],
        tasks: spec.test.exercises.map((ex) => toLangTask(spec.lang, ex)),
      })
    : buildAutoStageTest(spec, lessons, now);

  const project = spec.project ?? buildAutoStageProject(spec);

  return {
    id: spec.id,
    name: spec.name,
    goal: spec.goal,
    sheet: spec.sheet,
    lessons,
    test,
    project,
  };
}

/**
 * Builds a full CEFR offline language `Skill` (A1 -> B2), automatically chaining spaced-repetition
 * vocabulary across all stages and lessons.
 */
export function makeLangSkill(spec: LangSkillSpec, now: number): Skill {
  const stagePrior: PriorVocabItem[] = [];
  const stages: Stage[] = [];

  for (const stSpec of spec.stages) {
    const stage = makeLangStage(
      {
        ...stSpec,
        lang: stSpec.lang ?? spec.lang,
        priorVocab: stSpec.priorVocab ?? stagePrior.slice(-6),
      },
      now,
    );
    stages.push(stage);
    for (const l of stSpec.lessons) {
      if (l.vocab[0]) stagePrior.push({ term: l.vocab[0].term, translation: l.vocab[0].translation });
    }
  }

  const totalLessons = stages.reduce((sum, st) => sum + st.lessons.length, 0);

  return {
    id: spec.id,
    topic: spec.topic,
    title: spec.title,
    domain: 'language',
    ...(spec.icon ? { icon: spec.icon } : {}),
    targetLang: spec.lang,
    levels: [...LEVELS_CEFR],
    targetLevel: spec.targetLevel ?? 3,
    level: spec.level ?? 'Alltag, Reise & Beruf',
    status: 'active',
    starterVersion: STARTER_VERSION,
    plan: {
      approach:
        spec.approach ??
        'Kurze Duolingo-artige 3-Minuten-Runden: Hören, Paare verbinden, Satzbau, Nachsprechen, Grammatik im Kontext und echte Alltagsdialoge mit 1-Klick-Tipp-Schublade.',
      duration: spec.duration ?? `${stages.length} Stufen · ${totalLessons} Lektionen (A1–B2)`,
    },
    stages,
    createdAt: now,
    updatedAt: now,
  };
}
