/**
 * Sprachmodus language lesson orchestration (0 AI tokens):
 * deterministically curates & enriches language sets to 6 crisp, varied exercises (`hearChoice`,
 * `pairs` with 5–6 fresh terms + at most 1 spaced-repetition `priorVocab`, `sentence`,
 * `listen` or `conjugate`, `speak`, `dialog`), eliminates duplicate target sentences within the
 * same lesson, enforces smooth progression, auto-merges lesson vocabulary into every task's
 * inline glossary, and builds the 1-click "Tipp & Vokabeln" drawer summary.
 * Pure & Node-safe (no browser globals, no circular runtime imports).
 */

import type { Bite, PracticeSet, Task, VocabItem, WorkedExample } from './practice';
import { LANG_LABELS, type SpeechLang } from './speechLang';
import type { LangTask } from './tasks';
import type { Sentence, Table } from './visuals';

export type PriorVocabItem = {
  term: string;
  translation: string;
};

export type VocabDeckCardLike = {
  front: string;
  back: string;
  suspended?: boolean;
  createdAt?: number;
  srs?: {
    due?: number;
    lapses?: number;
    ease?: number;
    reps?: number;
    step?: number;
    mem?: { s?: number; d?: number };
  };
};

type FsrsVocabProvider = (lang: SpeechLang) => PriorVocabItem[];
let fsrsVocabProvider: FsrsVocabProvider | null = null;

/** Canonical FSRS vocabulary deck name for a target language (e.g. "Vokabeln: Spanisch"). */
export function vocabDeckNameForLang(lang: SpeechLang): string {
  return `Vokabeln: ${LANG_LABELS[lang] ?? lang.toUpperCase()}`;
}

/** Registers a runtime FSRS vocab reader (browser app) while keeping this module pure & Node-safe. */
export function registerFsrsVocabProvider(provider: FsrsVocabProvider | null): void {
  fsrsVocabProvider = provider;
}

/** Selects due or hard FSRS vocabulary cards from a language vocab deck for spaced-repetition reuse. */
export function selectDueHardVocabFromCards(
  cards: readonly VocabDeckCardLike[],
  now = Date.now(),
  limit = 12,
): PriorVocabItem[] {
  const scored: { term: string; translation: string; score: number; due: number }[] = [];
  const seen = new Set<string>();
  const cleanSide = (s: string) =>
    s
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  for (const c of cards) {
    if (c.suspended) continue;
    const term = cleanSide(c.front);
    const translation = cleanSide(c.back);
    const tk = normKey(term);
    if (!term || !translation || !tk || seen.has(tk)) continue;

    const srs = c.srs;
    const due = srs?.due ?? 0;
    const isDue = due <= now;
    const lapses = srs?.lapses ?? 0;
    const diff = srs?.mem?.d ?? 0;
    const ease = srs?.ease ?? 2.5;
    const isLearning = srs?.step !== undefined || (srs?.reps ?? 0) === 0;
    const isHard = lapses >= 1 || diff >= 6.5 || ease <= 2.1 || isLearning;
    if (!isDue && !isHard) continue;

    seen.add(tk);
    const score =
      (isDue ? 10 : 0) +
      Math.min(12, lapses * 4) +
      (diff >= 6.5 ? 5 : 0) +
      (ease <= 2.1 ? 3 : 0) +
      (isLearning ? 2 : 0);
    scored.push({ term, translation, score, due });
  }

  scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.due - b.due));
  return scored.slice(0, limit).map(({ term, translation }) => ({ term, translation }));
}

function mergePriorVocab(primary: PriorVocabItem[], secondary: PriorVocabItem[]): PriorVocabItem[] {
  if (!primary.length) return secondary;
  if (!secondary.length) return primary;
  const out: PriorVocabItem[] = [];
  const seen = new Set<string>();
  for (const item of [...primary, ...secondary]) {
    const tk = normKey(item.term);
    if (!tk || !item.translation?.trim() || seen.has(tk)) continue;
    seen.add(tk);
    out.push({ term: item.term.trim(), translation: item.translation.trim() });
  }
  return out;
}

export type LessonTipSummary = {
  topic: string;
  targetLang?: SpeechLang;
  intro: string;
  bites: Bite[];
  vocab: VocabItem[];
  tables: Table[];
  syntax: Sentence[];
  example?: WorkedExample;
  hasContent: boolean;
};

function tasksOfSet(set: PracticeSet): Task[] {
  if (set.tasks) return set.tasks;
  return [
    ...(set.math ?? []).map((m) => ({ type: 'calc' as const, ...m })),
    ...(set.java ?? []).map((j) => ({ type: 'code' as const, ...j })),
  ];
}

function bitesOfSet(set: Pick<PracticeSet, 'bites' | 'theory' | 'intro'>): Bite[] {
  if (set.bites?.length) return set.bites;
  const out: { title: string; lines: string[] }[] = [];
  for (const line of (set.theory ?? '').split('\n')) {
    const h = /^#{1,4}\s+(.*)$/.exec(line.trim());
    if (h) out.push({ title: h[1].trim(), lines: [] });
    else if (out.length) out[out.length - 1].lines.push(line);
    else out.push({ title: '', lines: [line] });
  }
  const bites: Bite[] = out
    .map((b) => ({ title: b.title, text: b.lines.join('\n').trim() }))
    .filter((b) => b.text);
  if (set.intro?.trim()) bites.push({ title: bites.length ? 'Kurz gesagt' : '', text: set.intro.trim() });
  return bites;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function normKey(s: string): string {
  return s
    .toLowerCase()
    .replace(/[¿¡.,!?;:"'„“‚‘()–—…«»]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normMeaningKey(s: string): string {
  return normKey(s.replace(/\([^)]*\)/g, ' '));
}

const TARGET_LESSON_TASKS = 6;
const TARGET_PAIRS_COUNT = 6;
const MAX_PRIOR_IN_PAIRS = 1;

/** Strips ellipsis/alternative-slash notation into a clean phrase suitable for TTS & exercises. */
function speakablePhrase(raw: string): string {
  const first = raw.split(/\s*\/\s*/)[0] ?? raw;
  return first.replace(/\s*…+\s*/g, ' ').replace(/\s*\.\.\.+\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

function isCleanSpeakable(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || /…|\.\.\./.test(trimmed)) return false;
  return speakablePhrase(trimmed).length >= 2;
}

function splitWords(sentence: string): string[] {
  return sentence
    .replace(/[¿¡.,!?;:„“"()–—…«»]+/g, ' ')
    .replace(/(^|\s)['’‘]+|['’‘]+(\s|$)/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const GLOSSARY_STOP_TOKENS = new Set([
  // Articles, prepositions & ultra-common short function words skipped when deriving single-word tokens from multi-word phrases
  'der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'und', 'oder', 'mit', 'von', 'für', 'auf', 'aus', 'bei',
  'the', 'and', 'for', 'you', 'are', 'with', 'from', 'this', 'that', 'not',
  'les', 'des', 'une', 'est', 'que', 'qui', 'pour', 'avec', 'dans', 'sur', 'par', 'pas', 'mais',
  'los', 'las', 'una', 'del', 'por', 'con', 'para', 'que', 'como', 'muy', 'son', 'está',
  'gli', 'del', 'nel', 'con', 'per', 'che', 'non', 'una', 'uno', 'sono', 'come', 'alla', 'dello', 'della',
  'das', 'dos', 'uma', 'com', 'por', 'para', 'que', 'não',
]);

const GLOSSARY_ARTICLES = new Set([
  'il', 'lo', 'la', 'le', 'gli', 'un', 'uno', 'una', "un'", "l'",
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas',
  'le', 'la', 'les', 'un', 'une', 'des', 'du',
  'the', 'a', 'an',
  'der', 'die', 'das', 'ein', 'eine',
  'o', 'a', 'os', 'as', 'um', 'uma',
  'de', 'het', 'een',
]);

/**
 * Builds a deterministic beginner lookup glossary from `vocab`:
 * - includes every full vocab term (and `/` alternatives) -> translation
 * - includes single-word vocab items directly
 * - extracts unambiguous individual content words from multi-word vocab entries so tapping any
 *   known word in a sentence shows its German meaning & audio.
 */
function buildVocabGlossary(vocab: VocabItem[]): Record<string, string> {
  const glossary: Record<string, string> = {};
  const takenNorm = new Set<string>();

  const setEntry = (rawKey: string, val: string) => {
    const k = rawKey.trim();
    const nk = normKey(k);
    const v = val.trim();
    if (!k || !nk || !v || takenNorm.has(nk)) return;
    takenNorm.add(nk);
    glossary[k] = v;
  };

  // Pass 1: exact single-word vocab items (and single-word `/` variants) get highest priority
  for (const v of vocab) {
    const tr = v.translation?.trim();
    if (!tr) continue;
    const alts = v.term.split(/\s*\/\s*/).map((part) => part.replace(/\s*…+\s*/g, ' ').replace(/\s*\.\.\.+\s*/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
    for (const alt of alts) {
      const ws = splitWords(alt);
      if (ws.length === 1) {
        setEntry(ws[0], tr);
      }
    }
  }

  // Pass 2: full phrases from vocab
  for (const v of vocab) {
    const tr = v.translation?.trim();
    if (!tr) continue;
    const phrase = speakablePhrase(v.term);
    if (phrase) setEntry(phrase, tr);
  }

  // Pass 3: unambiguous content word tokens from multi-word vocab entries (2–5 words)
  type TokenCand = { word: string; tr: string; phrase: string; directNoun: boolean; count: number; ambiguous: boolean };
  const cands = new Map<string, TokenCand>();
  for (const v of vocab) {
    const tr = v.translation?.trim();
    if (!tr) continue;
    const phrase = speakablePhrase(v.term);
    const ws = splitWords(phrase);
    if (ws.length < 2 || ws.length > 5) continue;
    const isArticlePlusWord = ws.length === 2 && GLOSSARY_ARTICLES.has(ws[0].toLowerCase());
    for (const w of ws) {
      const nk = normKey(w);
      if (!nk || takenNorm.has(nk)) continue;
      const isNonLatin = /[^\u0000-\u024F]/.test(w);
      if (!isNonLatin && (nk.length < 3 || GLOSSARY_STOP_TOKENS.has(nk))) continue;
      const existing = cands.get(nk);
      if (!existing) {
        cands.set(nk, { word: w, tr, phrase, directNoun: isArticlePlusWord, count: 1, ambiguous: false });
      } else if (normKey(existing.tr) !== normKey(tr)) {
        existing.ambiguous = true;
        existing.count += 1;
      } else {
        existing.count += 1;
      }
    }
  }

  for (const [nk, c] of cands.entries()) {
    if (c.ambiguous || takenNorm.has(nk)) continue;
    const val = c.directNoun ? c.tr : `${c.tr} (aus „${c.phrase}“)`;
    setEntry(c.word, val);
  }

  return glossary;
}

function mergeTaskGlossary(
  existing: Record<string, string> | undefined,
  vocabGlossary: Record<string, string>,
): Record<string, string> | undefined {
  const vocabEntries = Object.entries(vocabGlossary);
  const existingEntries = Object.entries(existing ?? {});
  if (!vocabEntries.length && !existingEntries.length) return existing;

  const merged: Record<string, string> = {};
  const seenNorm = new Set<string>();
  // Preserve explicit task glossary entries untouched (highest precedence)
  for (const [k, v] of existingEntries) {
    const nk = normKey(k);
    if (!nk || !v?.trim()) continue;
    seenNorm.add(nk);
    merged[k] = v;
  }
  for (const [k, v] of vocabEntries) {
    const nk = normKey(k);
    if (!nk || seenNorm.has(nk)) continue;
    seenNorm.add(nk);
    merged[k] = v;
  }
  return Object.keys(merged).length ? merged : undefined;
}

/** True when a practice set should run in the Sprachmodus language flow. */
export function isDuolingoLanguageSet(set: PracticeSet): boolean {
  return set.kind === 'language' && (tasksOfSet(set).length > 0 || (set.vocab?.length ?? 0) >= 4);
}

function taskPriority(t: Task): number {
  if (t.type === 'lang') {
    switch (t.mode) {
      case 'hearChoice':
        return 0;
      case 'pairs':
        return 1;
      case 'sentence':
        return 2;
      case 'listen':
        return 3;
      case 'conjugate':
        return 4;
      case 'speak':
        return 5;
      case 'dialog':
        return 6;
    }
  }
  if (t.type === 'roleplay' || t.type === 'scenario') return 7;
  return 5.5;
}

function taskModeTag(t: Task): string {
  return t.type === 'lang' ? `lang:${t.mode}` : t.type;
}

/**
 * Orders language tasks along a smooth Duolingo progression:
 * warm-up (`hearChoice`, `pairs`) -> guided build & listen (`sentence`, `listen`) ->
 * active grammar & speaking (`conjugate`, `speak`, other) -> conversation finale (`dialog`, `roleplay`).
 * Stable within equal priority and gently avoids back-to-back duplicate modes in the middle band.
 */
export function ensureDuolingoTaskOrder(tasks: Task[]): Task[] {
  if (tasks.length <= 1) return [...tasks];
  const indexed = tasks.map((task, idx) => ({ task, idx, prio: taskPriority(task) }));
  indexed.sort((a, b) => (a.prio !== b.prio ? a.prio - b.prio : a.idx - b.idx));
  const ordered = indexed.map((x) => x.task);

  // Gently de-clump consecutive identical modes within the middle practice band (prio 2..5.5)
  for (let i = 1; i < ordered.length; i++) {
    const pPrev = taskPriority(ordered[i - 1]);
    const pCur = taskPriority(ordered[i]);
    if (pCur < 2 || pCur >= 6 || pPrev < 2 || pPrev >= 6) continue;
    if (taskModeTag(ordered[i]) !== taskModeTag(ordered[i - 1])) continue;
    for (let j = i + 1; j < ordered.length; j++) {
      const pCand = taskPriority(ordered[j]);
      if (pCand < 2 || pCand >= 6) break;
      if (taskModeTag(ordered[j]) !== taskModeTag(ordered[i - 1])) {
        const [picked] = ordered.splice(j, 1);
        ordered.splice(i, 0, picked);
        break;
      }
    }
  }
  return ordered;
}

function promptSignature(t: Task): string {
  if (t.type === 'lang') {
    return `${t.mode}|${normKey(t.prompt)}|${normKey(t.sentence ?? t.cloze ?? '')}`;
  }
  if ('prompt' in t && typeof t.prompt === 'string') return `${t.type}|${normKey(t.prompt)}`;
  if (t.type === 'calc') return `calc|${normKey(t.problem)}`;
  return `${t.type}|${JSON.stringify(t).slice(0, 80)}`;
}

function buildHearChoiceTask(
  lang: SpeechLang,
  target: { term: string; translation: string; note?: string },
  distractorPool: { term: string; translation: string }[],
  seedStr: string,
  promptText: string,
): LangTask | null {
  const phrase = speakablePhrase(target.term);
  const correctTr = target.translation.trim();
  if (!phrase || !correctTr) return null;

  const wrong: string[] = [];
  const seenTr = new Set<string>([normKey(correctTr)]);
  for (const item of distractorPool) {
    const tr = item.translation.trim();
    const key = normKey(tr);
    if (!tr || !key || seenTr.has(key)) continue;
    seenTr.add(key);
    wrong.push(tr);
    if (wrong.length === 3) break;
  }
  if (wrong.length < 2) return null;

  const options = [...wrong];
  const insertAt = hashSeed(seedStr) % (options.length + 1);
  options.splice(insertAt, 0, correctTr);

  return {
    type: 'lang',
    mode: 'hearChoice',
    lang,
    prompt: promptText,
    sentence: phrase,
    translation: correctTr,
    options,
    correct: insertAt,
    hints: [
      'Höre den Satz erst normal und bei Bedarf langsam ab.',
      target.note ? `Hinweis: ${target.note}` : `Achte auf den Klang von „${phrase}“.`,
    ],
    explain: `„${phrase}“ bedeutet auf Deutsch: „${correctTr}“.`,
  };
}

function taskSentenceKey(t: Task): string | null {
  if (t.type !== 'lang' || !t.sentence) return null;
  const key = normKey(t.sentence);
  return key || null;
}

function taskTargetText(t: Task): string {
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

function extractContentTokens(text: string): Set<string> {
  const out = new Set<string>();
  for (const w of splitWords(text)) {
    const nk = normKey(w);
    if (!nk) continue;
    const isNonLatin = /[^\u0000-\u024F]/.test(w);
    if (!isNonLatin && (nk.length < 2 || GLOSSARY_STOP_TOKENS.has(nk) || GLOSSARY_ARTICLES.has(nk))) {
      continue;
    }
    out.add(nk);
  }
  return out;
}

function extractCoveredVocab(task: Task, vocabKeys: string[]): Set<string> {
  const covered = new Set<string>();
  if (!vocabKeys.length || task.type !== 'lang') return covered;
  if (task.mode === 'pairs' && task.pairs?.length) {
    const pairNorms = new Set<string>();
    for (const p of task.pairs) {
      const full = normKey(p.term);
      if (full) pairNorms.add(full);
      for (const part of p.term.split(/\s*\/\s*/)) {
        const pk = normKey(part);
        if (pk) pairNorms.add(pk);
      }
    }
    for (const vk of vocabKeys) {
      if (pairNorms.has(vk)) covered.add(vk);
    }
    return covered;
  }
  const padded = ` ${normKey(taskTargetText(task))} `;
  if (padded.trim().length === 0) return covered;
  for (const vk of vocabKeys) {
    if (vk.length >= 2 && padded.includes(` ${vk} `)) {
      covered.add(vk);
    }
  }
  return covered;
}

function sentenceKeepPriority(mode: LangTask['mode']): number {
  switch (mode) {
    case 'sentence':
      return 3;
    case 'listen':
      return 2;
    case 'hearChoice':
      return 1;
    case 'speak':
      return 0;
    default:
      return 2;
  }
}

function updateCountInText(text: string | undefined, oldCount: number, newCount: number): string | undefined {
  if (!text || oldCount === newCount) return text;
  const re = new RegExp(`\\b${oldCount}\\b(?=\\s+[A-Za-zÄÖÜäöüß])`, 'g');
  return text.replace(re, String(newCount));
}

function expandPairsTask(
  task: LangTask,
  lessonVocab: VocabItem[],
  priorVocab: PriorVocabItem[],
  coveredSentences: Set<string>,
): LangTask {
  if (task.mode !== 'pairs' || !task.pairs?.length) return task;
  const oldLen = task.pairs.length;
  const pairs: { term: string; match: string }[] = [];
  const seenTerm = new Set<string>();
  const seenMatch = new Set<string>();

  const recordTermKeys = (raw: string) => {
    const full = normKey(raw);
    if (full) seenTerm.add(full);
    for (const part of raw.split(/\s*\/\s*/)) {
      const pk = normKey(part);
      if (pk) seenTerm.add(pk);
    }
  };
  const hasAnyTermKey = (raw: string): boolean => {
    const full = normKey(raw);
    if (!full || seenTerm.has(full)) return true;
    for (const part of raw.split(/\s*\/\s*/)) {
      const pk = normKey(part);
      if (pk && seenTerm.has(pk)) return true;
    }
    return false;
  };

  for (const p of task.pairs) {
    const term = p.term.trim();
    const match = p.match.trim();
    const mk = normMeaningKey(match);
    if (!term || !match || !mk || hasAnyTermKey(term) || seenMatch.has(mk)) continue;
    recordTermKeys(term);
    seenMatch.add(mk);
    pairs.push({ term, match });
  }

  if (pairs.length >= TARGET_PAIRS_COUNT) {
    return pairs.length === oldLen ? task : { ...task, pairs };
  }

  const rankedVocab = lessonVocab
    .map((v, idx) => {
      const phrase = speakablePhrase(v.term);
      const pk = normKey(phrase);
      const isFreshUncovered = pk && !coveredSentences.has(pk) ? 0 : 1;
      const isClean = !/…|\.\.\./.test(v.term) ? 0 : 1;
      const isConcise = splitWords(phrase).length <= 4 ? 0 : 1;
      return { v, idx, rank: isFreshUncovered * 4 + isClean * 2 + isConcise };
    })
    .sort((a, b) => (a.rank !== b.rank ? a.rank - b.rank : a.idx - b.idx));

  for (const { v } of rankedVocab) {
    if (pairs.length >= TARGET_PAIRS_COUNT) break;
    const term = v.term.trim();
    const match = v.translation.trim();
    const mk = normMeaningKey(match);
    if (!term || !match || !mk || hasAnyTermKey(term) || seenMatch.has(mk)) continue;
    recordTermKeys(term);
    seenMatch.add(mk);
    pairs.push({ term, match });
  }

  // Only if lessonVocab could not fill at least 5 pairs, add at most 1 spaced-repetition prior item
  if (pairs.length < 5 && priorVocab.length > 0) {
    const priorKeys = new Set(priorVocab.map((p) => normKey(p.term)).filter(Boolean));
    const alreadyHasPrior = pairs.some((p) => priorKeys.has(normKey(p.term)));
    if (!alreadyHasPrior) {
      for (const p of priorVocab) {
        const term = p.term.trim();
        const match = p.translation.trim();
        const mk = normMeaningKey(match);
        if (!term || !match || !mk || hasAnyTermKey(term) || seenMatch.has(mk)) continue;
        recordTermKeys(term);
        seenMatch.add(mk);
        pairs.push({ term, match });
        break;
      }
    }
  }

  if (pairs.length === oldLen) return task;
  return {
    ...task,
    prompt: updateCountInText(task.prompt, oldLen, pairs.length) ?? task.prompt,
    pairs,
    ...(task.explain ? { explain: updateCountInText(task.explain, oldLen, pairs.length) } : {}),
  };
}

function buildPairsTask(
  lang: SpeechLang,
  lessonVocab: VocabItem[],
  priorVocab: PriorVocabItem[],
  promptText: string,
  skipTerms?: Set<string>,
  coveredSentences?: Set<string>,
): LangTask | null {
  const pairs: { term: string; match: string }[] = [];
  const seenTerm = new Set<string>();
  const seenMatch = new Set<string>();

  const tryAdd = (rawTerm: string, rawMatch: string) => {
    const term = rawTerm.trim();
    const match = rawMatch.trim();
    const tk = normKey(term);
    const mk = normMeaningKey(match);
    if (!term || !match || !tk || !mk) return false;
    if (seenTerm.has(tk) || seenMatch.has(mk)) return false;
    if (skipTerms?.has(tk)) return false;
    seenTerm.add(tk);
    seenMatch.add(mk);
    pairs.push({ term, match });
    return true;
  };

  // Prioritize FRESH lesson vocabulary (5–6 pairs from lessonVocab, at most 1 priorVocab item)
  const orderedVocab = [...lessonVocab]
    .map((v, idx) => {
      const phrase = speakablePhrase(v.term);
      const pk = normKey(phrase);
      const uncoveredBonus = coveredSentences && pk && !coveredSentences.has(pk) ? 0 : 1;
      const cleanBonus = !/…|\.\.\./.test(v.term) ? 0 : 1;
      return { v, idx, rank: uncoveredBonus * 2 + cleanBonus };
    })
    .sort((a, b) => (a.rank !== b.rank ? a.rank - b.rank : a.idx - b.idx))
    .map((x) => x.v);

  const cleanPrior = priorVocab.filter(
    (p) =>
      p.term.trim() &&
      p.translation.trim() &&
      !lessonVocab.some(
        (v) => normKey(v.term) === normKey(p.term) || normMeaningKey(v.translation) === normMeaningKey(p.translation),
      ),
  );
  const priorSlots = cleanPrior.length > 0 ? Math.min(MAX_PRIOR_IN_PAIRS, cleanPrior.length) : 0;
  const freshLimit = TARGET_PAIRS_COUNT - priorSlots;

  for (const v of orderedVocab) {
    if (pairs.length >= freshLimit) break;
    tryAdd(v.term, v.translation);
  }
  let addedPrior = 0;
  for (const p of cleanPrior) {
    if (addedPrior >= priorSlots || pairs.length >= TARGET_PAIRS_COUNT) break;
    if (tryAdd(p.term, p.translation)) addedPrior += 1;
  }
  // Fill any remaining slots up to TARGET_PAIRS_COUNT from fresh lessonVocab
  for (const v of orderedVocab) {
    if (pairs.length >= TARGET_PAIRS_COUNT) break;
    tryAdd(v.term, v.translation);
  }

  if (pairs.length < 3) return null;

  return {
    type: 'lang',
    mode: 'pairs',
    lang,
    prompt: promptText,
    pairs,
    hints: ['Beginne mit den eindeutigsten Begriffen, um die restlichen Paare einzugrenzen.'],
    explain:
      addedPrior > 0
        ? 'Alle Wortpaare (inkl. kurzer Wiederholung aus früheren Lektionen) sicher zugeordnet.'
        : 'Stark! Alle Wortpaare sitzen sicher.',
  };
}

function buildSpeakTaskFromCandidate(
  lang: SpeechLang,
  cand: { term: string; translation: string },
  promptText = 'Sprich diesen Ausdruck laut und deutlich nach:',
): LangTask | null {
  const phrase = speakablePhrase(cand.term);
  if (!phrase) return null;
  return {
    type: 'lang',
    mode: 'speak',
    lang,
    prompt: promptText,
    sentence: phrase,
    translation: cand.translation,
    hints: ['Höre dir das Vorbild erst an und sprich dann ruhig im gleichen Rhythmus nach.'],
    explain: `„${phrase}“ — ${cand.translation}`,
  };
}

function buildListenTaskFromCandidate(
  lang: SpeechLang,
  cand: { term: string; translation: string },
  pool: { term: string; translation: string }[],
  promptText = 'Höre genau hin und baue den gehörten Satz:',
): LangTask | null {
  const phrase = speakablePhrase(cand.term);
  const words = splitWords(phrase);
  if (words.length < 2) return null;
  const otherWords = pool
    .filter((c) => c !== cand)
    .flatMap((c) => splitWords(speakablePhrase(c.term)))
    .filter((w) => w.length >= 2 && !words.some((x) => normKey(x) === normKey(w)));
  const distractors = [...new Set(otherWords)].slice(0, 2);
  return {
    type: 'lang',
    mode: 'listen',
    lang,
    prompt: promptText,
    sentence: phrase,
    translation: cand.translation,
    words,
    ...(distractors.length ? { distractors } : {}),
    hints: ['Nutze bei Bedarf die langsame Wiedergabe (0,75×).'],
    explain: `Gehörter Satz: „${phrase}“ (${cand.translation}).`,
  };
}

function buildSentenceTaskFromCandidate(
  lang: SpeechLang,
  cand: { term: string; translation: string },
  pool: { term: string; translation: string }[],
  promptText = 'Setze den Ausdruck aus den Wort-Bausteinen zusammen:',
): LangTask | null {
  const phrase = speakablePhrase(cand.term);
  const words = splitWords(phrase);
  if (words.length < 2) return null;
  const otherWords = pool
    .filter((c) => c !== cand)
    .flatMap((c) => splitWords(speakablePhrase(c.term)))
    .filter((w) => w.length >= 2 && !words.some((x) => normKey(x) === normKey(w)));
  const distractors = [...new Set(otherWords)].slice(0, 2);
  return {
    type: 'lang',
    mode: 'sentence',
    lang,
    prompt: promptText,
    sentence: phrase,
    translation: cand.translation,
    words,
    ...(distractors.length ? { distractors } : {}),
    hints: [`Beginne mit „${words[0]}“.`],
    explain: `Richtig: „${phrase}“ — ${cand.translation}.`,
  };
}

/**
 * Curates an oversized (> `maxTasks`) language task list down to a crisp, high-variety set of
 * `maxTasks` (6) non-overlapping exercises: preserves 1× `pairs`, `hearChoice`, `sentence`,
 * `speak`, `dialog` (when authored) plus the highest-coverage `conjugate` or `listen` exercise,
 * maximizing distinct vocabulary coverage and avoiding sentence/word overlap.
 */
function curateVariedTasks(tasks: Task[], vocab: VocabItem[], setId: string, maxTasks = TARGET_LESSON_TASKS): Task[] {
  if (tasks.length <= maxTasks) return tasks;

  const vocabKeys = [
    ...new Set(
      vocab
        .flatMap((v) => [normKey(speakablePhrase(v.term)), normKey(v.term)])
        .filter((k) => k.length >= 2),
    ),
  ];

  const sentKeys = tasks.map(taskSentenceKey);
  const taskVocab = tasks.map((t) => extractCoveredVocab(t, vocabKeys));
  const taskTokens = tasks.map((t) => extractContentTokens(taskTargetText(t)));

  const pickedSet = new Set<number>();
  const usedSentences = new Set<string>();
  const coveredVocab = new Set<string>();
  const coveredTokens = new Set<string>();
  const usedModes = new Set<string>();

  const commit = (idx: number) => {
    pickedSet.add(idx);
    const sk = sentKeys[idx];
    if (sk) usedSentences.add(sk);
    for (const v of taskVocab[idx]) coveredVocab.add(v);
    for (const tok of taskTokens[idx]) coveredTokens.add(tok);
    usedModes.add(taskModeTag(tasks[idx]));
  };

  const preferListenTieBreak = hashSeed(setId) % 2 === 1;

  const scoreCandidate = (idx: number): number => {
    const t = tasks[idx];
    const sk = sentKeys[idx];
    let score = 0;
    if (sk && usedSentences.has(sk)) score -= 1000;
    let newVocab = 0;
    for (const v of taskVocab[idx]) {
      if (!coveredVocab.has(v)) newVocab += 1;
    }
    let newToks = 0;
    let dupToks = 0;
    for (const tok of taskTokens[idx]) {
      if (coveredTokens.has(tok)) dupToks += 1;
      else newToks += 1;
    }
    score += newVocab * 12 + newToks * 2.5 - dupToks * 2;
    const mTag = taskModeTag(t);
    if (!usedModes.has(mTag)) score += 8;
    if (t.type === 'lang') {
      if (t.mode === 'listen' && preferListenTieBreak) score += 0.5;
      if (t.mode === 'conjugate' && !preferListenTieBreak) score += 0.5;
    }
    return score;
  };

  const pickBest = (candidates: number[]): number | null => {
    let bestIdx: number | null = null;
    let bestScore = -Infinity;
    for (const idx of candidates) {
      if (pickedSet.has(idx)) continue;
      const sc = scoreCandidate(idx);
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = idx;
      }
    }
    return bestIdx;
  };

  // 1) Fill core distinct-mode anchor slots when present
  const anchorPredicates: ((t: Task) => boolean)[] = [
    (t) => t.type === 'lang' && t.mode === 'pairs',
    (t) => (t.type === 'lang' && t.mode === 'dialog') || t.type === 'roleplay' || t.type === 'scenario',
    (t) => t.type === 'lang' && t.mode === 'sentence',
    (t) => t.type === 'lang' && t.mode === 'speak',
    (t) => t.type === 'lang' && t.mode === 'hearChoice',
  ];

  for (const pred of anchorPredicates) {
    if (pickedSet.size >= maxTasks) break;
    const cands = tasks.map((_, i) => i).filter((i) => !pickedSet.has(i) && pred(tasks[i]));
    const best = pickBest(cands);
    if (best !== null) commit(best);
  }

  // 2) Fill remaining slot(s) up to maxTasks (typically picking the best of `conjugate` vs `listen`)
  while (pickedSet.size < maxTasks) {
    const remaining = tasks.map((_, i) => i).filter((i) => !pickedSet.has(i));
    if (!remaining.length) break;
    const best = pickBest(remaining);
    if (best === null) break;
    commit(best);
  }

  return tasks.filter((_, i) => pickedSet.has(i));
}

/**
 * Ensures no two `lang` exercises in the same lesson drill the exact same normalized `sentence`.
 * When a collision occurs, refreshes the lower-priority colliding task (`speak` < `hearChoice` <
 * `listen` < `sentence`) with an unused clean phrase from `speakableCandidates`, or drops the
 * redundant duplicate if no unused candidate exists.
 */
function deduplicateTaskSentences(
  tasks: Task[],
  lang: SpeechLang,
  speakableCandidates: { term: string; translation: string; note?: string }[],
  distractorPool: { term: string; translation: string }[],
  setId: string,
): Task[] {
  const result = [...tasks];
  // Collect all currently used sentences and locate colliding indices
  const keptBySentence = new Map<string, number>();
  const collidingIndices: number[] = [];

  for (let i = 0; i < result.length; i++) {
    const t = result[i];
    const sk = taskSentenceKey(t);
    if (!sk || t.type !== 'lang') continue;
    const prevIdx = keptBySentence.get(sk);
    if (prevIdx === undefined) {
      keptBySentence.set(sk, i);
    } else {
      const prevTask = result[prevIdx] as LangTask;
      if (sentenceKeepPriority(t.mode) > sentenceKeepPriority(prevTask.mode)) {
        collidingIndices.push(prevIdx);
        keptBySentence.set(sk, i);
      } else {
        collidingIndices.push(i);
      }
    }
  }

  if (!collidingIndices.length) return result;

  const allUsedSentences = new Set<string>(keptBySentence.keys());
  const dropIndices = new Set<number>();

  const pickUnusedCandidate = (minWords: number) =>
    speakableCandidates.find((c) => {
      const phrase = speakablePhrase(c.term);
      const nk = normKey(phrase);
      return !!nk && !allUsedSentences.has(nk) && splitWords(phrase).length >= minWords;
    });

  for (const idx of collidingIndices) {
    const t = result[idx];
    if (t.type !== 'lang') continue;
    let replacement: LangTask | null = null;
    if (t.mode === 'speak') {
      const cand = pickUnusedCandidate(2) ?? pickUnusedCandidate(1);
      if (cand) replacement = buildSpeakTaskFromCandidate(lang, cand, t.prompt);
    } else if (t.mode === 'hearChoice') {
      const cand = pickUnusedCandidate(2) ?? pickUnusedCandidate(1);
      if (cand) {
        replacement = buildHearChoiceTask(
          lang,
          cand,
          distractorPool,
          `${setId}:hc:dedup:${idx}:${cand.term}`,
          t.prompt,
        );
      }
    } else if (t.mode === 'listen') {
      const cand = pickUnusedCandidate(2);
      if (cand) replacement = buildListenTaskFromCandidate(lang, cand, speakableCandidates, t.prompt);
    } else if (t.mode === 'sentence') {
      const cand = pickUnusedCandidate(3) ?? pickUnusedCandidate(2);
      if (cand) replacement = buildSentenceTaskFromCandidate(lang, cand, speakableCandidates, t.prompt);
    }

    if (replacement && replacement.sentence) {
      allUsedSentences.add(normKey(replacement.sentence));
      result[idx] = replacement;
    } else {
      dropIndices.add(idx);
    }
  }

  return dropIndices.size ? result.filter((_, i) => !dropIndices.has(i)) : result;
}

/**
 * Deterministically curates and enriches a language practice set to 6 crisp, varied exercises (0 AI tokens):
 * - curates oversized (7–9+) task lists to the 6 highest-variety, non-overlapping exercises
 * - eliminates duplicate target sentences across all modes in the same lesson
 * - expands/generates `pairs` with 5–6 fresh `set.vocab` terms (at most 1 `priorVocab` review item)
 * - adds missing `hearChoice`, `pairs`, `speak`, `listen`, `sentence` rounds up to 6 without reusing sentences
 * - returns tasks ordered along the smooth Sprachmodus round curve with merged inline glossaries.
 */
export function enrichDuolingoTasks(set: PracticeSet, priorVocab: PriorVocabItem[] = []): Task[] {
  const base = [...tasksOfSet(set)];
  if (set.kind !== 'language') return base;

  const lang: SpeechLang =
    set.targetLang ?? base.find((t): t is LangTask => t.type === 'lang')?.lang ?? 'en';

  const vocab: VocabItem[] = [];
  const seenV = new Set<string>();
  for (const v of set.vocab ?? []) {
    const tk = normKey(v.term);
    if (!tk || !v.translation?.trim() || seenV.has(tk)) continue;
    seenV.add(tk);
    vocab.push(v);
  }

  const syntaxItems: { term: string; translation: string }[] = (set.syntax ?? [])
    .filter((sx) => sx.sentence?.trim() && sx.translation?.trim())
    .map((sx) => ({ term: sx.sentence.trim(), translation: sx.translation!.trim() }));

  // Clean phrase candidates (prefer clean speakable vocab, then syntax, then any vocab)
  const speakableCandidates: { term: string; translation: string; note?: string }[] = [
    ...vocab.filter((v) => isCleanSpeakable(v.term)),
    ...syntaxItems.filter((sx) => isCleanSpeakable(sx.term)),
    ...vocab.filter((v) => !isCleanSpeakable(v.term)),
  ];
  const distractorPool: { term: string; translation: string }[] = [
    ...vocab,
    ...syntaxItems,
    ...priorVocab,
  ];

  // 1) Curate oversized sets (7–9+ tasks) down to 6 highest-variety, non-overlapping exercises
  let tasks: Task[] =
    base.length > TARGET_LESSON_TASKS
      ? curateVariedTasks(base, vocab, set.id, TARGET_LESSON_TASKS)
      : [...base];

  // 2) Eliminate any remaining duplicate target sentences across all modes in the lesson
  tasks = deduplicateTaskSentences(tasks, lang, speakableCandidates, distractorPool, set.id);

  // 3) Expand any authored `pairs` task to 5–6 fresh vocab items
  const initialSentences = new Set<string>(
    tasks.map(taskSentenceKey).filter((k): k is string => !!k),
  );
  tasks = tasks.map((t) =>
    t.type === 'lang' && t.mode === 'pairs'
      ? expandPairsTask(t, vocab, priorVocab, initialSentences)
      : t,
  );

  // 4) Track signatures & cross-mode used sentences so top-ups NEVER duplicate a sentence
  const seenSig = new Set<string>(tasks.map(promptSignature));
  const usedSentences = new Set<string>(
    tasks.map(taskSentenceKey).filter((k): k is string => !!k),
  );

  const tryPush = (t: Task | null): boolean => {
    if (!t) return false;
    const sig = promptSignature(t);
    if (seenSig.has(sig)) return false;
    const sk = taskSentenceKey(t);
    if (sk) {
      if (usedSentences.has(sk)) return false;
      usedSentences.add(sk);
    }
    seenSig.add(sig);
    tasks.push(t);
    return true;
  };

  const hasMode = (mode: LangTask['mode']) => tasks.some((t) => t.type === 'lang' && t.mode === mode);

  const existingPairs = tasks.find((t): t is LangTask => t.type === 'lang' && t.mode === 'pairs');
  const pairsTerms = new Set<string>(
    (existingPairs?.pairs ?? []).map((p) => normKey(p.term)).filter(Boolean),
  );

  const findUnusedCandidate = (minWords = 1) =>
    speakableCandidates.find((c) => {
      const phrase = speakablePhrase(c.term);
      const nk = normKey(phrase);
      return !!nk && !usedSentences.has(nk) && !pairsTerms.has(nk) && splitWords(phrase).length >= minWords;
    }) ??
    speakableCandidates.find((c) => {
      const phrase = speakablePhrase(c.term);
      const nk = normKey(phrase);
      return !!nk && !usedSentences.has(nk) && splitWords(phrase).length >= minWords;
    });

  // 5) Warm-up hearChoice (picking a vocab item NOT already drilled as a sentence in any task)
  if (!hasMode('hearChoice') && tasks.length < TARGET_LESSON_TASKS && speakableCandidates.length > 0) {
    const target = findUnusedCandidate(1);
    if (target) {
      tryPush(
        buildHearChoiceTask(
          lang,
          target,
          distractorPool,
          `${set.id}:hc:0:${target.term}`,
          'Höre genau zu und wähle die passende Bedeutung:',
        ),
      );
    }
  }

  // 6) Pairs matching round (5–6 fresh lesson vocab + at most 1 spaced-repetition priorVocab)
  let primaryPairsTerms: Set<string> | undefined;
  if (existingPairs?.pairs) {
    primaryPairsTerms = new Set(existingPairs.pairs.map((p) => normKey(p.term)));
  } else if (tasks.length < TARGET_LESSON_TASKS && vocab.length + priorVocab.length >= 3) {
    const pairsTask = buildPairsTask(
      lang,
      vocab,
      priorVocab,
      'Verbinde die passenden Wortpaare:',
      undefined,
      usedSentences,
    );
    if (pairsTask && tryPush(pairsTask)) {
      primaryPairsTerms = new Set((pairsTask.pairs ?? []).map((p) => normKey(p.term)));
      for (const tk of primaryPairsTerms) pairsTerms.add(tk);
    }
  }

  // 7) Top up short sets up to TARGET_LESSON_TASKS (6) using distinct non-overlapping modes & sentences
  if (tasks.length < TARGET_LESSON_TASKS && !hasMode('speak')) {
    const cand = findUnusedCandidate(2) ?? findUnusedCandidate(1);
    if (cand) {
      tryPush(buildSpeakTaskFromCandidate(lang, cand));
    }
  }

  if (tasks.length < TARGET_LESSON_TASKS && !hasMode('listen')) {
    const cand = findUnusedCandidate(2);
    if (cand) {
      tryPush(buildListenTaskFromCandidate(lang, cand, speakableCandidates));
    }
  }

  if (tasks.length < TARGET_LESSON_TASKS && !hasMode('sentence')) {
    const cand = findUnusedCandidate(3) ?? findUnusedCandidate(2);
    if (cand) {
      tryPush(buildSentenceTaskFromCandidate(lang, cand, speakableCandidates));
    }
  }

  // Distinct hearChoice check on remaining unused vocab if still < TARGET_LESSON_TASKS
  if (tasks.length < TARGET_LESSON_TASKS && speakableCandidates.length >= 2) {
    const cand = findUnusedCandidate(1);
    if (cand) {
      tryPush(
        buildHearChoiceTask(
          lang,
          cand,
          distractorPool,
          `${set.id}:hc:1:${cand.term}`,
          'Hör-Check: Was bedeutet diese Wendung?',
        ),
      );
    }
  }

  // Review pairs round if still < TARGET_LESSON_TASKS and enough unused vocab remains
  if (tasks.length < TARGET_LESSON_TASKS && vocab.length + priorVocab.length >= 6) {
    const extraPairs = buildPairsTask(
      lang,
      vocab,
      priorVocab,
      'Wiederholungs-Paare: Verbinde die restlichen Begriffe:',
      primaryPairsTerms,
      usedSentences,
    );
    tryPush(extraPairs);
  }

  // Final distinct hearChoice checks on strictly unused sentences if still < TARGET_LESSON_TASKS
  if (tasks.length < TARGET_LESSON_TASKS && speakableCandidates.length >= 3) {
    for (let k = 0; k < speakableCandidates.length && tasks.length < TARGET_LESSON_TASKS; k++) {
      const cand = speakableCandidates[k];
      const nk = normKey(speakablePhrase(cand.term));
      if (!nk || usedSentences.has(nk)) continue;
      tryPush(
        buildHearChoiceTask(
          lang,
          cand,
          distractorPool,
          `${set.id}:hc:extra:${k}:${cand.term}`,
          'Schneller Hör-Check: Welche Übersetzung passt?',
        ),
      );
    }
  }

  const ordered = ensureDuolingoTaskOrder(tasks);
  const vocabGlossary = buildVocabGlossary(vocab);
  if (!Object.keys(vocabGlossary).length) return ordered;
  return ordered.map((t) => {
    if (t.type !== 'lang') return t;
    const mergedGlossary = mergeTaskGlossary(t.glossary, vocabGlossary);
    return mergedGlossary ? { ...t, glossary: mergedGlossary } : t;
  });
}

/**
 * Returns a copy of `set` with enriched, smoothly ordered Duolingo tasks, updated `bossIndex`,
 * and 100% index-aligned `progress` array.
 */
export function enrichDuolingoSet(set: PracticeSet, priorVocab: PriorVocabItem[] = []): PracticeSet {
  if (set.kind !== 'language') return set;
  const lang: SpeechLang =
    set.targetLang ?? tasksOfSet(set).find((t): t is LangTask => t.type === 'lang')?.lang ?? 'en';
  const fsrsPrior = fsrsVocabProvider ? fsrsVocabProvider(lang) : [];
  const mergedPrior = mergePriorVocab(fsrsPrior, priorVocab);
  const tasks = enrichDuolingoTasks(set, mergedPrior);
  let bossIndex = tasks.length >= 4 ? tasks.length - 1 : undefined;
  for (let i = tasks.length - 1; i >= 0; i--) {
    const t = tasks[i];
    if ((t.type === 'lang' && t.mode === 'dialog') || t.type === 'roleplay' || t.type === 'scenario') {
      bossIndex = i;
      break;
    }
  }
  return {
    ...set,
    tasks,
    ...(bossIndex !== undefined ? { bossIndex } : {}),
    progress: tasks.map(() => ({ tries: 0, hints: 0 })),
  };
}

/**
 * Bundles explanation bites, vocabulary, grammar tables, syntax patterns, and worked example
 * for the 1-click "Tipp & Vokabeln" drawer during a Duolingo language round.
 */
export function buildLessonTipSummary(set: PracticeSet): LessonTipSummary {
  const bites = bitesOfSet(set);
  const vocab = set.vocab ?? [];
  const tables = set.tables ?? [];
  const syntax = set.syntax ?? [];
  const example = set.example;
  const hasContent =
    bites.length > 0 || vocab.length > 0 || tables.length > 0 || syntax.length > 0 || !!example;
  return {
    topic: set.topic,
    ...(set.targetLang ? { targetLang: set.targetLang } : {}),
    intro: set.intro,
    bites,
    vocab,
    tables,
    syntax,
    ...(example ? { example } : {}),
    hasContent,
  };
}
