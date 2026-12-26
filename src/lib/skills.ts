/**
 * Skills: learning by doing, without flashcards. A broad topic becomes a learning path in conversation:
 * questions → placement test → proposal with levels and lessons → adjust → learn lesson by lesson
 * (practice sets with active tasks), a test per level, mixed reviews.
 * Pure – tested in scripts/test-srs.mts. Running the AI requests: lib/skillRun.ts.
 */
import { FORMULA_RULE, LANG_RULE, type Prompt } from './aiRules';
import { cleanSolve, DOMAIN_TASKS, figureRuleFor, LESSON_FORMAT_META, problemCount, setFrame, settledCount, solvedCount, taskList, toDomain, type Domain, type LessonFormat, type LessonStyle, type PracticeSet, type ProblemProgress, type SetFrameOpts, type SkillDepth, type Task } from './practice';
import { DAY, dayKey, startOfDay } from './util';
import { spreadClip } from './sample';
import type { DeckFile } from './store';
import { MINI_IDEAS, SKILL_IDEAS } from './topicPool';
import { presetPromptHint } from './visualPresets';
import type { CaseGrade, CaseTask } from './tasks';
import { ALL_SPEECH_LANGS, type SpeechLang } from './speechLang';

export const CEFR_LEVELS = ['A1 Einstieg', 'A2 Alltag', 'B1 Sicher sprechen', 'B2 Fließend', 'C1 Nuancen'];

const LANG_DETECT_RULES: readonly [SpeechLang, RegExp][] = [
  // Explicit German-as-a-foreign-language markers win even if another language is mentioned ("DaF für Englischsprachige")
  ['de', /(?:^|[^\p{L}])(?:deutsch als fremdsprache|daf|daz)(?=$|[^\p{L}])/iu],
  ['es', /(?:^|[^\p{L}])(?:(?:\p{L}*)?spanisch(?:e[nrms]?|kurs)?|espa[nñ]ol|spanish|kastilisch(?:e[nrms]?)?|castellano)(?=$|[^\p{L}])/iu],
  ['fr', /(?:^|[^\p{L}])(?:(?:\p{L}*)?franz[öo]sisch(?:e[nrms]?|kurs)?|(?:\p{L}*)?franzoesisch(?:e[nrms]?|kurs)?|fran[cç]ais|french)(?=$|[^\p{L}])/iu],
  ['en', /(?:^|[^\p{L}])(?:(?:\p{L}*)?englisch(?:e[nrms]?|kurs)?|english|business english)(?=$|[^\p{L}])/iu],
  ['it', /(?:^|[^\p{L}])(?:(?:\p{L}*)?italienisch(?:e[nrms]?|kurs)?|italiano|italian)(?=$|[^\p{L}])/iu],
  ['pt', /(?:^|[^\p{L}])(?:(?:\p{L}*)?portugiesisch(?:e[nrms]?|kurs)?|portugu[eê]s|portuguese|brasilianisch(?:e[nrms]?)?)(?=$|[^\p{L}])/iu],
  ['nl', /(?:^|[^\p{L}])(?:(?:\p{L}*)?niederl[äa]ndisch(?:e[nrms]?|kurs)?|(?:\p{L}*)?niederlaendisch(?:e[nrms]?|kurs)?|holl[äa]ndisch(?:e[nrms]?|kurs)?|hollaendisch(?:e[nrms]?|kurs)?|nederlands|dutch|fl[äa]misch(?:e[nrms]?)?)(?=$|[^\p{L}])/iu],
  ['sv', /(?:^|[^\p{L}])(?:(?:\p{L}*)?schwedisch(?:e[nrms]?|kurs)?|svenska|swedish)(?=$|[^\p{L}])/iu],
  ['no', /(?:^|[^\p{L}])(?:(?:\p{L}*)?norwegisch(?:e[nrms]?|kurs)?|norsk|bokm[åa]l|nynorsk|norwegian)(?=$|[^\p{L}])/iu],
  ['da', /(?:^|[^\p{L}])(?:(?:\p{L}*)?d[äa]nisch(?:e[nrms]?|kurs)?|(?:\p{L}*)?daenisch(?:e[nrms]?|kurs)?|dansk|danish)(?=$|[^\p{L}])/iu],
  ['pl', /(?:^|[^\p{L}])(?:(?:\p{L}*)?polnisch(?:e[nrms]?|kurs)?|polski|polish)(?=$|[^\p{L}])/iu],
  ['cs', /(?:^|[^\p{L}])(?:(?:\p{L}*)?tschechisch(?:e[nrms]?|kurs)?|[cč]e[sš]tina|czech)(?=$|[^\p{L}])/iu],
  ['tr', /(?:^|[^\p{L}])(?:(?:\p{L}*)?t[üu]rkisch(?:e[nrms]?|kurs)?|(?:\p{L}*)?tuerkisch(?:e[nrms]?|kurs)?|t[üu]rk[cç]e|turkish)(?=$|[^\p{L}])/iu],
  ['ru', /(?:^|[^\p{L}])(?:(?:\p{L}*)?russisch(?:e[nrms]?|kurs)?|russian|russki[yj]?)(?=$|[^\p{L}])|русск/iu],
  ['ja', /(?:^|[^\p{L}])(?:(?:\p{L}*)?japanisch(?:e[nrms]?|kurs)?|japanese|nihongo|hiragana|katakana|romaji)(?=$|[^\p{L}])|日本語/iu],
  ['ko', /(?:^|[^\p{L}])(?:(?:\p{L}*)?koreanisch(?:e[nrms]?|kurs)?|korean|hangugeo|hangul)(?=$|[^\p{L}])|한국어/iu],
  ['zh', /(?:^|[^\p{L}])(?:(?:\p{L}*)?chinesisch(?:e[nrms]?|kurs)?|mandarin|chinese|putonghua|pinyin|kantonesisch(?:e[nrms]?)?)(?=$|[^\p{L}])|中文|汉语|漢語/iu],
  ['ar', /(?:^|[^\p{L}])(?:(?:\p{L}*)?arabisch(?:e[nrms]?|kurs)?|arabic|al-?arabiyya)(?=$|[^\p{L}])|العربية/iu],
  ['el', /(?:^|[^\p{L}])(?:(?:\p{L}*)?griechisch(?:e[nrms]?|kurs)?|greek|ellinika)(?=$|[^\p{L}])|ελληνικ/iu],
  ['fi', /(?:^|[^\p{L}])(?:(?:\p{L}*)?finnisch(?:e[nrms]?|kurs)?|suomi|suomea|finnish)(?=$|[^\p{L}])/iu],
  ['hu', /(?:^|[^\p{L}])(?:(?:\p{L}*)?ungarisch(?:e[nrms]?|kurs)?|magyar|hungarian)(?=$|[^\p{L}])/iu],
  ['ro', /(?:^|[^\p{L}])(?:(?:\p{L}*)?rum[äa]nisch(?:e[nrms]?|kurs)?|(?:\p{L}*)?rumaenisch(?:e[nrms]?|kurs)?|rom[âa]n[ăa]?|romanian)(?=$|[^\p{L}])/iu],
  ['la', /(?:^|[^\p{L}])(?:(?:schul|kirchen|k[üu]chen)?latein(?:kurs)?|lateinisch(?:e[nrms]?|kurs)?|latin|latina|latinum)(?=$|[^\p{L}])/iu],
  // Generic German checked last so "Japanisch auf Deutsch" resolves to 'ja', while "Deutsch A1" / "Deutschkurs" / "German B1" resolves to 'de'
  ['de', /(?:^|[^\p{L}])(?:(?:hoch|alltags|wirtschafts|gesch[äa]fts)?deutsch(?:e[nrms]?|kurs)?|german)(?=$|[^\p{L}])/iu],
];

/** Detects the target language of a language skill across all 23 supported languages from German, English, or native names. Pure – tested. */
export function detectTargetLang(text: string): SpeechLang | undefined {
  for (const [code, re] of LANG_DETECT_RULES) {
    if (re.test(text)) return code;
  }
  return undefined;
}

export type PlanQuestion = { q: string; options: string[]; multi?: boolean };
export type Lesson = {
  id: string;
  title: string;
  goal: string;
  known?: boolean;
  set?: PracticeSet;
  /** Minutes spent in this lesson (measured while it is open) – for the remaining-time estimate. */
  minutes?: number;
  /** When it was mastered for the first time (for when a review is due). */
  doneAt?: number;
  /** When this lesson was last reviewed/refreshed (for spaced-review decay). */
  lastReviewedAt?: number;
  /** Spaced-review stage: 0 → 3 days, 1 → 7 days, 2+ → 21 days. */
  reviewStage?: number;
  /** Personal lesson notes / scratchpad stored with the lesson. */
  note?: string;
};
/** A small hands-on project at the end of a stage: apply everything of the stage once. */
export type StageProject = {
  title: string;
  brief: string;
  steps: string[];
  deliverable: 'text' | 'code';
  rubric: { criterion: string; points: number }[];
  solution: string;
  starter?: string;
  submission?: string;
  grade?: CaseGrade;
  done?: boolean;
};
export type ChallengeQuestion = {
  prompt: string;
  options?: string[];
  correct?: number;
  /** Expected free-text or numeric answer when `options` is omitted. */
  answer?: string;
  /** Allowed numeric tolerance when `answer` is numeric (default 0.05). */
  tolerance?: number;
  /** Optional unit label displayed next to numeric input (e.g. "kJ", "m/s"). */
  unit?: string;
  explain: string;
};
export type StageChallenge = {
  id: string;
  tool: 'code' | 'logic' | 'trading' | 'math';
  title: string;
  goal: string;
  instructions: string;
  linkTab: string;
  /** 'tool' (legacy inline lab) or 'mission' (data-driven domain questions + practice checklist). */
  mode?: 'tool' | 'mission';
  domain?: string;
  tasks?: Task[];
  questions?: ChallengeQuestion[];
  checklist?: string[];
};
export type Stage = {
  id: string;
  name: string;
  goal: string;
  lessons: Lesson[];
  test?: PracticeSet;
  passed?: boolean;
  project?: StageProject;
  sheet?: string;
  challenge?: StageChallenge;
  /** the mini project was skipped – „Weiter“ no longer suggests it */
  projectSkipped?: boolean;
};
export type Jurisdiction = 'ch' | 'de' | 'at';
export const JURISDICTION_RULE: Record<Jurisdiction, string> = {
  ch: 'RECHTSORDNUNG: Schweiz – nur Schweizer Recht (ZGB, OR, StGB, SchKG, BV …), Normen als "Art. … ZGB/OR", Schweizer Begriffe (z. B. Besitz, Eigentum, Grundbuch nach ZGB). "law": "Schweizer Recht".',
  de: 'RECHTSORDNUNG: Deutschland – nur deutsches Recht (BGB, StGB, HGB, GG …), Normen als "§ … BGB". "law": "Deutsches Recht".',
  at: 'RECHTSORDNUNG: Österreich – nur österreichisches Recht (ABGB, StGB, UGB, B-VG …), Normen als "§ … ABGB". "law": "Österreichisches Recht".',
};
export type ScreenshotRegion = {
  id: string;
  label: string;
  note?: string;
  shortcut?: string;
  /** Normalized percentages (0–100) relative to screenshot dimensions. */
  x: number;
  y: number;
  w: number;
  h: number;
};

export type SkillScreenshotTour = {
  id: string;
  title: string;
  app?: string;
  mediaId: string;
  regions: ScreenshotRegion[];
  createdAt: number;
};

export type CachedProposal = {
  title?: string;
  stages: Stage[];
  approach?: string;
  duration?: string;
};
export type NextIdea = { title: string; why: string; mini?: boolean };
export type Skill = {
  id: string;
  /** What the person typed („Musiktheorie“). */
  topic: string;
  title: string;
  domain: Domain;
  /** Optional custom emblem ID (falls back to automatic topic/starter matching). */
  icon?: string;
  /** Levels from beginner to expert (named by the AI for this skill). */
  levels: string[];
  /** Starting level the learner already brings (index in `levels`, default 0 = beginner). */
  startLevel?: number;
  /** Up to which level (index in `levels`). */
  targetLevel: number;
  /** Education level of the person (school, university …). */
  level: string;
  material?: string;
  /** The original files of the material (PDF, Word, PowerPoint …), stored like deck files and shown under „Dein Material“. */
  files?: DeckFile[];
  /** Optional link to a course/module in the library (so skills, decks & module files live together). */
  courseId?: string;
  /** Optional target date (YYYY-MM-DD) – the lessons can be spread over the days until then. */
  targetDate?: string;
  /** Optional link to an exam in the app (targetDate follows that exam automatically). */
  examId?: string;
  /** Manual learning pace override ('auto' uses adaptive pace). */
  paceOverride?: 'auto' | 'gentle' | 'normal' | 'fast';
  /** When the completion was celebrated (once). */
  celebrated?: number;
  /** Solved tasks per day (dayKey → count) – for the daily goal and the streak of this skill. */
  activity?: Record<string, number>;
  /** Tasks per day for the daily goal (default 6 ≈ one lesson). */
  dailyGoal?: number;
  status: 'planning' | 'active';
  /** Law: the legal system the tasks use (from the topic, the material or the grade scale). */
  jurisdiction?: Jurisdiction;
  /** Languages: the target language code for TTS audio, STT pronunciation checks, and accent bars. */
  targetLang?: SpeechLang;
  /** A mini skill: a few short lessons just for fun – no planning, no stage test. */
  mini?: boolean;
  /** Curated starter skill content revision (for idempotent in-place upgrades of installed starters). */
  starterVersion?: number;
  /** Pinned to the top of the Skills overview. */
  pinned?: boolean;
  /** Automatically sync extracted flashcards from finished lessons to the linked deck. */
  autoSyncCards?: boolean;
  /** Suggestions for what to learn next (made once, near the end of the skill). */
  nextIdeas?: NextIdea[];
  plan: {
    questions?: PlanQuestion[];
    answers?: Record<number, string>;
    placement?: PracticeSet;
    placementNote?: string;
    approach?: string;
    duration?: string;
    /** Previously prepared proposals per "startLevel-targetLevel" key, for instant switching in the preview. */
    proposals?: Record<string, CachedProposal>;
    /** Range key ("startLevel-targetLevel") that the currently visible `stages` actually belong to. */
    proposalKey?: string;
  };
  stages: Stage[];
  /** When the last review and the last weak-spot training were started (for the smart „Weiter“). */
  lastReviewAt?: number;
  lastWeakAt?: number;
  /** The latest mixed review (tasks across finished lessons). */
  review?: PracticeSet;
  /** When the review is a training of weak topics: their titles. */
  reviewFocus?: string[];
  /** Completed deep lab challenges (StageChallenge.id). */
  completedChallenges?: string[];
  /** Real UI screenshots with annotated clickable hotspot regions for software/app learning. */
  uiHotspots?: SkillScreenshotTour[];
  createdAt: number;
  updatedAt: number;
};

const s = (v: unknown, max = 600) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim().slice(0, max) : '');
const arr = (v: unknown, max = 8, len = 200) => (Array.isArray(v) ? v : []).map((x) => s(x, len)).filter(Boolean).slice(0, max);
let counter = 0;
export const newId = () => Date.now().toString(36) + (counter++).toString(36) + Math.random().toString(36).slice(2, 6);

// ---------- step 1: questions ----------
const WEEKLY_TIME_Q =
  /(wie\s+viel\s+zeit|zeitaufwand|zeit\s+pro\s+woche|stunden\s+pro\s+woche|minuten\s+pro\s+tag|pro\s+woche\s+(?:investieren|aufwenden|lernen|üben|zeit)|how\s+much\s+time\s+per\s+week)/i;

export function questionsPrompt(topic: string, level: string, material?: string): Prompt {
  return {
    system: `Du bist ein erfahrener Lerncoach. Jemand möchte einen Skill lernen – aktiv, durch eigenes Tun (learning by doing). ${LANG_RULE}
Bevor du einen Lernpfad planst, stellst du 2–4 kurze, gezielte Fragen mit antippbaren Antworten (je 3–5 Optionen) zu konkreten Schwerpunkten, Teilgebieten, Anwendungsziel (Prüfung, Beruf, Projekt, Vertiefung) oder gewünschtem Praxis-Kontext. Frag NICHT nach dem aktuellen Niveau oder dem Zielniveau (beides wählt man über "levels") und NICHT nach dem Zeitaufwand pro Woche oder Lernzeiten.
Setze "multi": true bei Fragen, bei denen mehrere Antworten sinnvoll sein können (z. B. Teilgebiete/Interessen oder mehrere Lernziele), und "multi": false bei eindeutigen Fragen (z. B. Hauptziel oder bevorzugter Fokus).
"levels": 4–5 Niveaustufen dieses Skills vom Einstieg bis zur Meisterschaft, mit kurzen, konkreten Namen (z. B. "Einsteiger", "Grundlagen sicher", "Fortgeschritten", "Prüfungsniveau", "Experte"; bei einer Fremdsprache immer die GER-Stufen: ["A1 Einstieg","A2 Alltag","B1 Sicher sprechen","B2 Fließend","C1 Nuancen"]).
"domain": math | java | law | music | language | software | general (Programmieren = java; konkrete Programme/IDEs/Editoren/Tools wie VS Code, IntelliJ, RStudio, Blender, Figma, Git, Terminal, Excel, DAW = software).
Wenn "domain" = "software", frage unbedingt kurz nach Betriebssystem (Windows / macOS / Linux) und bevorzugtem Einsatzbereich bzw. Programmversion, damit Shortcuts und Menünamen exakt passen.
Format: {"title":"kurzer Name des Skills","domain":"…","levels":["…"],"questions":[{"q":"…","options":["…","…"],"multi":false}]}
Antworte ausschließlich mit gültigem JSON.`,
    user: `Skill: ${topic}\nBildungsniveau: ${level || 'unbekannt'}${material ? `\n\nMaterial, das die Person mitgebracht hat:\n${spreadClip(material, 6000)}` : ''}`,
    maxTokens: 1500,
    json: true,
  };
}

export function parseQuestions(raw: unknown): { title: string; domain: Domain; targetLang?: SpeechLang; levels: string[]; questions: PlanQuestion[] } | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  const levels = arr(r.levels, 6, 40);
  const questions = (Array.isArray(r.questions) ? r.questions : [])
    .map((q) => {
      const o = (q ?? {}) as Record<string, unknown>;
      return { q: s(o.q ?? o.question, 300), options: arr(o.options, 6, 120), ...(o.multi === true ? { multi: true } : {}) };
    })
    .filter((q) => q.q && q.options.length >= 2)
    .slice(0, 5);
  const filtered = questions.filter((q) => !WEEKLY_TIME_Q.test(q.q));
  const kept = filtered.length ? filtered : questions;
  if (levels.length < 2 || !kept.length) return null;
  const domain = toDomain(r.domain);
  const targetLang = domain === 'language' ? detectTargetLang(`${s(r.title, 80)} ${Array.isArray(r.questions) ? JSON.stringify(r.questions) : ''}`) : undefined;
  return { title: s(r.title, 80), domain, levels: domain === 'language' && !levels.some((l) => /\b[ABC][12]\b/.test(l)) ? [...CEFR_LEVELS] : levels, questions: kept, ...(targetLang ? { targetLang } : {}) };
}

/** The answers given so far as readable text for the AI. */
export function answersText(skill: Skill): string {
  const qs = skill.plan.questions ?? [];
  return qs.map((q, i) => `- ${q.q} → ${skill.plan.answers?.[i] || '(keine Angabe)'}`).join('\n');
}

/**
 * Which law a law skill is about: named in title, topic or material (ZGB/OR/Schweiz, BGB/Deutschland, ABGB/Österreich),
 * else the country of the grade scale the person chose; else unknown. Pure – tested.
 */
export function jurisdictionOf(skill: Pick<Skill, 'title' | 'topic' | 'material'>, gradeScale?: string): Jurisdiction | undefined {
  const text = `${skill.title} ${skill.topic} ${(skill.material ?? '').slice(0, 20000)}`;
  const count = (re: RegExp) => (text.match(re) ?? []).length;
  // country words in any case, law abbreviations only in capitals (so "or" in a text does not count)
  const ch = count(/schweiz|bundesgericht/gi) + count(/\bZGB\b|\bOR\b|\bSchKG\b|\bBGE\b/g);
  const de = count(/deutschland|deutsches recht/gi) + count(/\bBGB\b|\bHGB\b|\bGG\b|\bBGH\b/g);
  const at = count(/österreich/gi) + count(/\bABGB\b|\bOGH\b|\bUGB\b/g);
  const best = Math.max(ch, de, at);
  if (best > 0) return ch === best ? 'ch' : de === best ? 'de' : 'at';
  return gradeScale === 'ch' || gradeScale === 'de' || gradeScale === 'at' ? gradeScale : undefined;
}

export const proposalCacheKey = (startLevel: number, targetLevel: number) => `${Math.max(0, startLevel)}-${Math.max(0, targetLevel)}`;

export function effectiveStartLevel(skill: Pick<Skill, 'startLevel' | 'targetLevel' | 'levels'>): number {
  const levels = skill.levels ?? [];
  const maxIdx = levels.length ? levels.length - 1 : Math.max(0, skill.targetLevel ?? 0);
  const target = Math.max(0, Math.min(maxIdx, skill.targetLevel ?? 0));
  return Math.max(0, Math.min(skill.startLevel ?? 0, target));
}

const context = (skill: Skill) => {
  const levels = skill.levels ?? [];
  const start = effectiveStartLevel(skill);
  const startLine = start > 0 ? `\nEinstiegsniveau (bereits sicher vorhanden): ${levels[start] ?? levels[0] ?? `Stufe ${start + 1}`}` : '';
  return (
    (skill.domain === 'law' && skill.jurisdiction ? JURISDICTION_RULE[skill.jurisdiction] + '\n' : '') +
    (skill.domain === 'language' && skill.targetLang ? `ZIELSPRACHE-CODE: "${skill.targetLang}" (Audio, "lang"-Aufgaben und Vokabeln nutzen konsequent "${skill.targetLang}").\n` : '') +
    `Skill: ${skill.title || skill.topic}\nFach: ${skill.domain}\nBildungsniveau: ${skill.level || 'unbekannt'}\nNiveaustufen: ${levels.join(' → ')}${startLine}\nZielniveau: ${levels[skill.targetLevel] ?? levels[levels.length - 1] ?? ''}${skill.targetDate ? `\nZieldatum / Prüfungstermin: ${skill.targetDate}` : ''}\nAntworten der Person:\n${answersText(skill)}${skill.plan?.placementNote ? `\nEinstufung: ${skill.plan.placementNote}` : ''}${skill.material ? `\n\nMATERIAL:\n${spreadClip(skill.material, 20000)}` : ''}`
  );
};

/**
 * Computes the true pedagogical depth ('beginner' | 'intermediate' | 'advanced') from explicit `startLevel`,
 * fallback prior-knowledge answers for older skills, and optional `stageIndex`. Pure – tested.
 */
export function skillDepth(
  skill: Pick<Skill, 'startLevel' | 'targetLevel' | 'levels' | 'plan' | 'stages'>,
  stageIndex?: number,
): SkillDepth {
  const levels = skill.levels ?? [];
  const maxIdx = Math.max(1, levels.length - 1);
  const start = Math.max(0, Math.min(maxIdx, skill.startLevel ?? 0));
  if (start > 0) {
    const ratio = start / maxIdx;
    if (start >= 2 || ratio >= 0.5 || (stageIndex !== undefined && stageIndex >= 2)) return 'advanced';
    return 'intermediate';
  }
  const qs = skill.plan?.questions ?? [];
  const strongLegacy = qs.some((q, i) => {
    if (!/vorwissen|vorkenntnis|erfahrung|kennst du|kannst du schon|bisher/i.test(q.q)) return false;
    const ans = skill.plan?.answers?.[i] ?? '';
    return (
      /(fortgeschritten|sehr gut|experte|profi|studium|sicher|erfahren)/i.test(ans) &&
      !/keine?s?\b|nichts|gar nicht|null/i.test(ans)
    );
  });
  if (strongLegacy) return stageIndex !== undefined && stageIndex >= 2 ? 'advanced' : 'intermediate';
  if (stageIndex !== undefined) {
    if (stageIndex >= 2) return 'advanced';
    if (stageIndex === 1) return 'intermediate';
  }
  return 'beginner';
}

/**
 * Does the topic deal with numbers (calculating, statistics, money, physics …)? Only then do spreadsheet and
 * calculation tasks fit – a PR, history or language topic gets no invented numbers. Pure – tested.
 */
export function numericTopic(skill: Pick<Skill, 'domain' | 'title' | 'topic' | 'material'>): boolean {
  if (skill.domain === 'math') return true;
  if (skill.domain !== 'general') return false;
  const text = `${skill.title} ${skill.topic} ${(skill.material ?? '').slice(0, 4000)}`.toLowerCase();
  return /statisti|mathe|rechn|finanz|buchhalt|bilanz|wirtschaft|ökonom|kalkulation|controlling|kosten|budget|steuer|excel|tabellenkalk|physik|chemie|elektro|zins|aktie|invest|prozent|datenanalyse|ernährung.*kalorien|kalorien/.test(text);
}
/** No numbers in the topic: no spreadsheet tasks and no invented statistics. */
export const NO_NUMBERS_RULE =
  'Das Thema handelt NICHT von Zahlen: keine Rechen- oder Tabellenaufgaben und keine erfundenen Zahlen, Studien oder Statistiken. "estimate" nur bei echten, bekannten Größen (z. B. Jahreszahlen); "calc" nur als Auswahl- oder Textantwort.';
const CODE_FORMAT_RULE = 'Programmcode als Markdown-Codeblock mit Sprache (z. B. ```java … ```, Zeilenumbrüche im JSON als \\n), kurze Bezeichner im Text als `name`.';

const kindRule = (skill: Skill, depth: SkillDepth = skillDepth(skill), opts?: SetFrameOpts) => {
  const plain = skill.domain === 'general' && !numericTopic(skill);
  const fmt = skill.domain === 'math' || skill.domain === 'general' ? FORMULA_RULE : skill.domain === 'java' || skill.domain === 'software' ? CODE_FORMAT_RULE : '';
  const frame = setFrame(skill.domain, plain ? ['sheet'] : [], depth, {
    ...opts,
    topicHint: opts?.topicHint ?? `${skill.title} ${skill.topic}`,
  });
  return [LANG_RULE, fmt, frame, plain ? NO_NUMBERS_RULE : ''].filter(Boolean).join('\n');
};
const JSON_ONLY = 'Antworte ausschließlich mit gültigem JSON, ohne Erklärtext und ohne Markdown-Codeblock.';

// ---------- step 2: placement test ----------
export function placementPrompt(skill: Skill): Prompt {
  return {
    system: `Du erstellst einen kurzen Einstufungstest, um herauszufinden, was jemand bei einem Skill schon kann. ${kindRule(skill)}
Erstelle 5 abwechslungsreiche, praxisnahe Aufgaben von der niedrigsten bis zur höchsten Niveaustufe in möglichst 5 VERSCHIEDENEN aktiven Formaten (z. B. Fehlersuche "spotError", Ablauf ordnen "order", Mini-Szenario "scenario", Lücke/Code/Rechnen und Fall/Begriffs-Check) – jede Aufgabe in einer konkreten Mini-Situation statt trockener Wissensabfrage. Keine Erklärung nötig ("intro" 1 Satz, kein "example"). ${JSON_ONLY}`,
    user: context(skill),
    maxTokens: 4200,
    json: true,
  };
}

/** What the placement test showed, as a note for the proposal („Teilgebiet: gekonnt / nicht gekonnt“). */
export function placementNote(set: PracticeSet, tasks: { label: string }[]): string {
  return tasks.map((t, i) => `${t.label}: ${set.progress[i]?.solved ? 'gekonnt' : set.progress[i]?.tries ? 'nicht gekonnt' : 'übersprungen'}`).join('; ');
}

// ---------- step 3: proposal ----------
export type ProposalBounds = {
  minStages: number;
  targetStageCount: number;
  minLessonsPerStage: number;
  minTotalLessons: number;
  stageLabels: string[];
};

/**
 * Expected breadth of a skill proposal based on `levels`, `startLevel`, and `targetLevel`.
 * Used both to instruct the AI clearly and to detect truncated/under-generated local-AI plans. Pure – tested.
 */
export function expectedProposalBounds(
  skill: Pick<Skill, 'levels' | 'startLevel' | 'targetLevel' | 'mini'>,
): ProposalBounds {
  if (skill.mini) {
    return {
      minStages: 1,
      targetStageCount: 1,
      minLessonsPerStage: 2,
      minTotalLessons: 2,
      stageLabels: ['Mini-Skill'],
    };
  }
  const levels = skill.levels ?? [];
  const start = effectiveStartLevel(skill);
  const maxIdx = Math.max(0, levels.length - 1);
  const target = Math.max(start, Math.min(maxIdx, skill.targetLevel ?? maxIdx));
  const spanLevels = levels.slice(start, target + 1).map((x) => x.trim()).filter(Boolean);
  let stageLabels: string[];
  if (spanLevels.length >= 3) {
    stageLabels = spanLevels.slice(0, 6);
  } else if (spanLevels.length === 2) {
    stageLabels = [spanLevels[0], `${spanLevels[0]} → ${spanLevels[1]} (Vertiefung)`, spanLevels[1]];
  } else if (spanLevels.length === 1) {
    stageLabels =
      start > 0
        ? [
            `${spanLevels[0]}: Kernmodelle & Theorie`,
            `${spanLevels[0]}: Grenzfälle & Fallstricke`,
            `${spanLevels[0]}: Komplexe Praxis & Transfer`,
          ]
        : [
            `${spanLevels[0]}: Grundlagen`,
            `${spanLevels[0]}: Anwendung`,
            `${spanLevels[0]}: Vertiefung`,
          ];
  } else {
    stageLabels = ['Stufe 1: Grundlagen', 'Stufe 2: Anwendung', 'Stufe 3: Vertiefung'];
  }
  const targetStageCount = Math.min(6, Math.max(3, stageLabels.length));
  const minStages = targetStageCount;
  const minLessonsPerStage = 3;
  return {
    minStages,
    targetStageCount,
    minLessonsPerStage,
    minTotalLessons: minStages * minLessonsPerStage,
    stageLabels: stageLabels.slice(0, targetStageCount),
  };
}

const PROPOSAL_FORMAT = `Format (immer ALLE Stufen mit jeweils mehreren Lektionen vollständig ausgeben!):
{"title":"…","approach":"So meisterst du den Skill: 3–5 Sätze zum Vorgehen ab deinem Einstiegsniveau und was man am Ende jeder Stufe kann","duration":"z. B. ca. 6–8 Stunden insgesamt","stages":[{"name":"Stufe 1: …","goal":"was man danach kann","lessons":[{"title":"Lektion 1.1 …","goal":"Lernziel in einem Satz","known":false},{"title":"Lektion 1.2 …","goal":"Lernziel in einem Satz","known":false},{"title":"Lektion 1.3 …","goal":"Lernziel in einem Satz","known":false}]},{"name":"Stufe 2: …","goal":"was man danach kann","lessons":[{"title":"Lektion 2.1 …","goal":"Lernziel in einem Satz","known":false},{"title":"Lektion 2.2 …","goal":"Lernziel in einem Satz","known":false},{"title":"Lektion 2.3 …","goal":"Lernziel in einem Satz","known":false}]}]}`;

function levelProgressionRule(skill: Skill): string {
  const levels = skill.levels ?? [];
  const start = effectiveStartLevel(skill);
  const target = Math.max(start, Math.min(Math.max(0, levels.length - 1), skill.targetLevel ?? 0));
  const startName = levels[start] ?? levels[0] ?? 'Einstieg';
  const targetName = levels[target] ?? levels[levels.length - 1] ?? startName;
  const bounds = expectedProposalBounds(skill);
  const stageList = bounds.stageLabels.map((l, i) => `${i + 1}. ${l}`).join(' | ');
  const strictRule = `PFLICHT-UMFANG (sehr wichtig): Erstelle zwingend ALLE ${bounds.targetStageCount} Stufen (${stageList}) mit jeweils 3–5 konkreten Lektionen (mindestens ${bounds.minTotalLessons} Lektionen insgesamt). Brich NIEMALS nach Stufe 1 ab und liefere KEINE Stufe mit nur 1–2 Lektionen!`;
  if (start <= 0) {
    return `NIVEAU-AUFBAU: Erstelle ${bounds.targetStageCount} aufeinander aufbauende Stufen (je 3–5 Lektionen) vom Einstieg („${startName}“) bis zum Ziel („${targetName}“). Setze alle Lektionen auf "known": false.\n${strictRule}`;
  }
  const skipped = levels.slice(0, start).join(', ');
  const sameLevelNote =
    start === target
      ? `Da Einstieg und Ziel beide auf „${startName}“ liegen, baust du 3 vollwertige Vertiefungsstufen genau auf diesem Niveau auf: 1. Tiefere Theorie & Kernmodelle, 2. Grenzfälle, Ausnahmen & Fallstricke, 3. Komplexe Praxis, Transfer & Synthese.`
      : `Führe in ${bounds.targetStageCount} vollwertigen, substanziellen Stufen (je 3–5 Lektionen) systematisch vom Einstieg „${startName}“ bis zum Ziel „${targetName}“.`;
  return `EINSTIEG AUF HÖHEREM NIVEAU (wichtig – KEINE Anfänger-Stufen streichen oder als "known": true markieren!):
- Die vorherigen Stufen (${skipped}) werden bereits sicher beherrscht und bekommen KEINE eigenen Anfänger-Stufen und KEINE Grundlageneinführung!
- Starte den gesamten Lernpfad sofort auf dem Niveau „${startName}“ mit anspruchsvoller Theorie, komplexeren Modellen, Spezialfällen und praxisnahen Transferthemen.
- ${sameLevelNote}
- ${strictRule}
- Jede Lektion bekommt "known": false (keine durchgestrichenen Platzhalter-Lektionen).`;
}

export function proposalPrompt(skill: Skill): Prompt {
  return {
    system: `Du planst einen ausführlichen, vollständigen Lernpfad, mit dem man einen Skill durch eigenes Tun meistert (learning by doing: jede Lektion besteht vor allem aus Aufgaben, die man selbst löst). ${LANG_RULE}
Ohne Material nutzt du dein Fachwissen – fachlich korrekt und passend zum Einstiegs- und Bildungsniveau.
${skill.domain === 'software' ? SOFTWARE_PEDAGOGY_RULE + '\n' : ''}${levelProgressionRule(skill)}
${PROPOSAL_FORMAT}
${JSON_ONLY}`,
    user: context(skill),
    maxTokens: 6000,
    json: true,
  };
}

/** Changing the proposal on request („mehr Praxis zu …“, „bis Stufe X“, „ab Einstiegsniveau Y“). */
export function revisePrompt(skill: Skill, request: string): Prompt {
  return {
    system: `Du passt einen Lernpfad nach dem Wunsch der Person an. Richte Niveau, Stufenanzahl und Komplexität konsequent am gewünschten Einstiegs- und Zielniveau aus. ${LANG_RULE}
${levelProgressionRule(skill)}
${PROPOSAL_FORMAT}
${JSON_ONLY}`,
    user: `${context(skill)}\n\nBISHERIGER LERNPFAD:\n${JSON.stringify({ stages: skill.stages.map((st) => ({ name: st.name, goal: st.goal, lessons: st.lessons.map((l) => ({ title: l.title, goal: l.goal, known: !!l.known })) })) })}\n\nWUNSCH DER PERSON: ${request}`,
    maxTokens: 6000,
    json: true,
  };
}

export type ProposalGaps = {
  incomplete: boolean;
  missingStageCount: number;
  thinStageIndices: number[];
  totalLessons: number;
  bounds: ProposalBounds;
};

/** Checks whether a generated proposal is missing stages or has under-populated stages (< minLessonsPerStage). Pure – tested. */
export function proposalGaps(
  proposal: { stages: Stage[] } | null,
  skill: Pick<Skill, 'levels' | 'startLevel' | 'targetLevel' | 'mini'>,
): ProposalGaps {
  const bounds = expectedProposalBounds(skill);
  const stages = proposal?.stages ?? [];
  const missingStageCount = Math.max(0, bounds.minStages - stages.length);
  const thinStageIndices = stages
    .map((st, i) => (st.lessons.length < bounds.minLessonsPerStage ? i : -1))
    .filter((i) => i >= 0);
  const totalLessons = stages.reduce((n, st) => n + st.lessons.length, 0);
  const incomplete =
    !proposal ||
    !stages.length ||
    missingStageCount > 0 ||
    thinStageIndices.length > 0 ||
    totalLessons < bounds.minTotalLessons;
  return { incomplete, missingStageCount, thinStageIndices, totalLessons, bounds };
}

/** Compact prompt targeting ONE stage (either filling a thin stage or adding a missing stage). Pure – tested. */
export function stageExpansionPrompt(
  skill: Skill,
  opts: {
    stageIndex: number;
    totalStages: number;
    stageLabel: string;
    existingStages: Stage[];
    existingStage?: Stage;
    userRequest?: string;
  },
): Prompt {
  const existingTitles = opts.existingStages
    .flatMap((st) => st.lessons.map((l) => l.title.trim()))
    .filter(Boolean);
  const existingStageInfo = opts.existingStage
    ? `Diese Stufe existiert bereits mit ${opts.existingStage.lessons.length} Lektion(en): ${opts.existingStage.lessons.map((l) => `„${l.title}“`).join(', ')}. Behalte diese Lektionen und ergänze 3–4 weitere sinnvolle, klar getrennte Lektionen genau auf demselben Niveau.`
    : `Erstelle für diese Stufe 4–5 aufeinander aufbauende, konkrete Lektionen (ohne Dopplungen zu den anderen Stufen).`;
  const avoidLine = existingTitles.length
    ? `\nBereits vergebene Lektionstitel (NICHT wiederholen): ${existingTitles.slice(0, 40).join(' | ')}`
    : '';
  const compactCtx =
    (skill.domain === 'law' && skill.jurisdiction ? JURISDICTION_RULE[skill.jurisdiction] + '\n' : '') +
    (skill.domain === 'language' && skill.targetLang ? `ZIELSPRACHE-CODE: "${skill.targetLang}".\n` : '') +
    `Skill: ${skill.title || skill.topic}\nFach: ${skill.domain}\nBildungsniveau: ${skill.level || 'unbekannt'}\nAntworten der Person:\n${answersText(skill)}${skill.material ? `\n\nMATERIAL (Auszug):\n${spreadClip(skill.material, 8000)}` : ''}`;
  return {
    system: `Du erstellst oder vervollständigst genau EINE Stufe (Stufe ${opts.stageIndex + 1} von ${opts.totalStages}: „${opts.stageLabel}“) eines Lernpfads (learning by doing). ${LANG_RULE}
${existingStageInfo}${avoidLine}${opts.userRequest ? `\nWUNSCH DER PERSON: ${opts.userRequest}` : ''}
Format: {"name":"${opts.stageLabel}","goal":"Was man am Ende dieser Stufe sicher kann","lessons":[{"title":"Konkreter Lektionstitel","goal":"Lernziel in einem Satz","known":false},{"title":"…","goal":"…","known":false},{"title":"…","goal":"…","known":false},{"title":"…","goal":"…","known":false}]}
${JSON_ONLY}`,
    user: compactCtx,
    maxTokens: 1800,
    json: true,
  };
}

/** Parses one expanded or newly generated stage, preserving existing lesson sets/flags and avoiding duplicate titles. Pure – tested. */
export function parseExpandedStage(
  raw: unknown,
  fallbackName: string,
  oldStages: Stage[] = [],
  existingStage?: Stage,
): Stage | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  const stageObj = (
    Array.isArray(r.stages) && r.stages.length && typeof r.stages[0] === 'object' && r.stages[0]
      ? r.stages[0]
      : r
  ) as Record<string, unknown>;

  const knownMap = new Map<string, Lesson>();
  for (const st of oldStages) {
    for (const l of st.lessons) knownMap.set(l.title.toLowerCase(), l);
  }
  if (existingStage) {
    for (const l of existingStage.lessons) knownMap.set(l.title.toLowerCase(), l);
  }

  const parsedLessons = (Array.isArray(stageObj.lessons) ? stageObj.lessons : [])
    .map((l) => {
      const x = (l ?? {}) as Record<string, unknown>;
      const title = s(x.title, 100);
      if (!title) return null;
      const prev = knownMap.get(title.toLowerCase());
      return {
        ...(prev ?? { id: newId() }),
        title,
        goal: s(x.goal, 300) || prev?.goal || '',
        ...(x.known === true ? { known: true } : prev?.known ? { known: true } : {}),
      } as Lesson;
    })
    .filter((l): l is Lesson => !!l);

  const merged: Lesson[] = [];
  const seen = new Set<string>();
  for (const l of [...(existingStage?.lessons ?? []), ...parsedLessons]) {
    const key = l.title.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push(l);
    if (merged.length >= 6) break;
  }

  const name = existingStage?.name || s(stageObj.name, 60) || s(fallbackName, 60);
  if (!name || !merged.length) return null;
  const prevStage = existingStage ?? oldStages.find((p) => p.name === name);
  return {
    id: prevStage?.id ?? newId(),
    name,
    goal: existingStage?.goal || s(stageObj.goal, 300) || prevStage?.goal || '',
    lessons: merged,
    ...(prevStage?.test ? { test: prevStage.test } : {}),
    ...(prevStage?.passed ? { passed: true } : {}),
  };
}

/** Reads a proposal; keeps lessons (with their sets) that already exist under the same title. */
export function parseProposal(raw: unknown, old: Stage[] = []): { title: string; approach: string; duration: string; stages: Stage[] } | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  const known = new Map(old.flatMap((st) => st.lessons).map((l) => [l.title.toLowerCase(), l]));
  const stages = (Array.isArray(r.stages) ? r.stages : [])
    .map((st) => {
      const o = (st ?? {}) as Record<string, unknown>;
      const lessons = (Array.isArray(o.lessons) ? o.lessons : [])
        .map((l) => {
          const x = (l ?? {}) as Record<string, unknown>;
          const title = s(x.title, 100);
          const prev = known.get(title.toLowerCase());
          return title ? { ...(prev ?? { id: newId() }), title, goal: s(x.goal, 300) || prev?.goal || '', ...(x.known === true ? { known: true } : prev?.known ? { known: true } : {}) } : null;
        })
        .filter((l): l is Lesson => !!l)
        .slice(0, 8);
      const name = s(o.name, 60);
      const prevStage = old.find((p) => p.name === name);
      return name && lessons.length ? { id: prevStage?.id ?? newId(), name, goal: s(o.goal, 300), lessons, ...(prevStage?.test ? { test: prevStage.test } : {}), ...(prevStage?.passed ? { passed: true } : {}) } : null;
    })
    .filter((st): st is Stage => !!st)
    .slice(0, 6);
  if (!stages.length) return null;
  return { title: s(r.title, 80), approach: s(r.approach, 1500), duration: s(r.duration, 120), stages };
}

/**
 * Switches between (startLevel, targetLevel) pairs in the skill preview while preserving prepared proposals
 * so returning to any already-prepared combination is instant without another AI call. Pure – tested.
 */
export function switchProposalLevel(
  skill: Skill,
  nextTargetLevel: number,
  nextStartLevel = skill.startLevel ?? 0,
): { patch: Partial<Skill>; hit: boolean } {
  const maxIdx = Math.max(0, (skill.levels ?? []).length - 1);
  const nextStart = Math.max(0, Math.min(nextStartLevel, maxIdx));
  const nextTarget = Math.max(nextStart, Math.min(nextTargetLevel, maxIdx));
  const curStart = Math.max(0, Math.min(skill.startLevel ?? 0, maxIdx));
  const nextProposals: Record<string, CachedProposal> = { ...(skill.plan.proposals ?? {}) };
  const ownerKey = skill.plan.proposalKey ?? proposalCacheKey(curStart, skill.targetLevel);
  if (skill.stages.length > 0) {
    nextProposals[ownerKey] = {
      title: skill.title,
      stages: skill.stages,
      approach: skill.plan.approach,
      duration: skill.plan.duration,
    };
  }
  const nextKey = proposalCacheKey(nextStart, nextTarget);
  const cached = nextProposals[nextKey] ?? (nextStart === 0 ? nextProposals[String(nextTarget)] : undefined);
  if (cached && cached.stages.length > 0) {
    return {
      hit: true,
      patch: {
        title: cached.title || skill.title,
        startLevel: nextStart,
        targetLevel: nextTarget,
        stages: cached.stages,
        plan: {
          ...skill.plan,
          approach: cached.approach,
          duration: cached.duration,
          proposals: nextProposals,
          proposalKey: nextKey,
        },
      },
    };
  }
  return {
    hit: false,
    patch: {
      startLevel: nextStart,
      targetLevel: nextTarget,
      plan: { ...skill.plan, proposals: nextProposals, proposalKey: ownerKey },
    },
  };
}

// ---------- adjusting by hand ----------
export function removeLesson(stages: Stage[], lessonId: string): Stage[] {
  return stages.map((st) => ({ ...st, lessons: st.lessons.filter((l) => l.id !== lessonId) })).filter((st) => st.lessons.length);
}
export function moveLesson(stages: Stage[], lessonId: string, by: -1 | 1): Stage[] {
  return stages.map((st) => {
    const i = st.lessons.findIndex((l) => l.id === lessonId);
    const j = i + by;
    if (i < 0 || j < 0 || j >= st.lessons.length) return st;
    const lessons = [...st.lessons];
    [lessons[i], lessons[j]] = [lessons[j], lessons[i]];
    return { ...st, lessons };
  });
}
export function addLesson(stages: Stage[], stageId: string, title: string, goal = ''): Stage[] {
  return stages.map((st) => (st.id === stageId ? { ...st, lessons: [...st.lessons, { id: newId(), title: title.trim().slice(0, 100), goal }] } : st));
}
export const toggleKnown = (stages: Stage[], lessonId: string): Stage[] =>
  stages.map((st) => ({ ...st, lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, known: !l.known } : l)) }));

/** Marks all lessons in one stage as known (`true`) or back to learn (`false`). Pure – tested. */
export const setStageKnown = (stages: Stage[], stageId: string, known: boolean): Stage[] =>
  stages.map((st) => (st.id === stageId ? { ...st, lessons: st.lessons.map((l) => ({ ...l, known })) } : st));

/** Renames a lesson in a stage list (empty titles keep the existing list untouched). Pure – tested. */
export function renameLesson(stages: Stage[], lessonId: string, title: string): Stage[] {
  const clean = title.trim().slice(0, 100);
  if (!clean) return stages;
  return stages.map((st) => ({
    ...st,
    lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, title: clean } : l)),
  }));
}

/**
 * Inserts 1–N custom lessons into a stage right after `afterLessonId` (or at the first open slot when `afterLessonId`
 * is `null`), preserving all existing lessons and progress. Pure – tested.
 */
export function insertLessonsAt(
  skill: Skill,
  stageId: string,
  afterLessonId: string | null,
  lessons: { title: string; goal: string; minutes?: number }[],
): { skill: Skill; insertedIds: string[] } {
  const clean = lessons
    .map((l) => ({
      title: (l.title ?? '').trim().slice(0, 100),
      goal: (l.goal ?? '').trim().slice(0, 300),
      ...(typeof l.minutes === 'number' && Number.isFinite(l.minutes) && l.minutes > 0 ? { minutes: Math.round(l.minutes) } : {}),
    }))
    .filter((l) => l.title.length > 0);
  if (!clean.length || !skill.stages.some((st) => st.id === stageId)) {
    return { skill, insertedIds: [] };
  }
  const insertedIds: string[] = [];
  const stages = skill.stages.map((st) => {
    if (st.id !== stageId) return st;
    const created: Lesson[] = clean.map((item) => {
      const id = newId();
      insertedIds.push(id);
      return { id, title: item.title, goal: item.goal, ...(item.minutes ? { minutes: item.minutes } : {}) };
    });
    let insertIdx: number;
    if (afterLessonId === null) {
      const firstOpen = st.lessons.findIndex((l) => !lessonDone(l));
      insertIdx = firstOpen >= 0 ? firstOpen : st.lessons.length;
    } else {
      const idx = st.lessons.findIndex((l) => l.id === afterLessonId);
      insertIdx = idx >= 0 ? idx + 1 : st.lessons.length;
    }
    const nextLessons = [...st.lessons.slice(0, insertIdx), ...created, ...st.lessons.slice(insertIdx)];
    return { ...st, lessons: nextLessons };
  });
  return { skill: { ...skill, stages, updatedAt: Date.now() }, insertedIds };
}

/**
 * Moves an open lesson forward to the next open slot within its stage without touching completed or known lessons.
 * Pure – tested.
 */
export function prioritizeLesson(skill: Skill, lessonId: string): Skill {
  let changed = false;
  const stages = skill.stages.map((st) => {
    const idx = st.lessons.findIndex((l) => l.id === lessonId);
    if (idx < 0) return st;
    const target = st.lessons[idx];
    if (lessonDone(target)) return st;
    const firstOpen = st.lessons.findIndex((l) => !lessonDone(l));
    if (firstOpen < 0 || idx <= firstOpen) return st;
    const nextLessons = [...st.lessons];
    nextLessons.splice(idx, 1);
    nextLessons.splice(firstOpen, 0, target);
    changed = true;
    return { ...st, lessons: nextLessons };
  });
  return changed ? { ...skill, stages, updatedAt: Date.now() } : skill;
}

/** Compact JSON prompt that generates 1–3 tailored focus lessons to weave into a live stage. Pure – tested. */
export function insertTopicPrompt(
  skill: Skill,
  stageTitle: string,
  topic: string,
  materialExcerpt?: string,
): Prompt {
  const existing = skill.stages
    .flatMap((st) => st.lessons.map((l) => l.title.trim()))
    .filter(Boolean)
    .slice(0, 40);
  const excerpt = materialExcerpt?.trim() ? spreadClip(materialExcerpt.trim(), 6000) : '';
  return {
    system: `Du ergänzt einen laufenden Lernpfad um 1–3 kompakte, maßgeschneiderte Fokus-Lektionen (learning by doing) zu einem konkreten Wunschthema oder neuen Unterlagen. ${LANG_RULE}
- Liefere je nach Themenumfang genau 1, 2 oder 3 klar abgegrenzte Lektionen, die nahtlos zur Stufe „${stageTitle}“ passen und keine vorhandenen Lektionen doppeln.
- Jede Lektion hat "title" (prägnant, max. 80 Zeichen), "goal" (konkretes Lernziel in 1 Satz) und "minutes" (realistische Dauer 8–20).
Format: {"lessons":[{"title":"…","goal":"…","minutes":12}]}
${JSON_ONLY}`,
    user: `Skill: ${skill.title || skill.topic} (${skill.domain})\nBildungsniveau: ${skill.level || 'unbekannt'}\nAktuelle Stufe: ${stageTitle}\nWunschthema / Fokus: ${topic.trim()}${existing.length ? `\nBereits vorhandene Lektionen (nicht doppeln): ${existing.join(' | ')}` : ''}${excerpt ? `\n\nNEUES MATERIAL (Auszug):\n${excerpt}` : ''}`,
    maxTokens: 900,
    json: true,
  };
}

/** Parses 1–3 generated focus lessons from `insertTopicPrompt`. Pure – tested. */
export function parseInsertedLessons(raw: unknown): { title: string; goal: string; minutes?: number }[] {
  const r = (raw ?? {}) as Record<string, unknown>;
  const list = Array.isArray(r.lessons) ? r.lessons : Array.isArray(raw) ? raw : [];
  return list
    .map((item) => {
      const o = (item ?? {}) as Record<string, unknown>;
      const title = s(o.title, 100);
      if (!title) return null;
      const goal = s(o.goal, 300);
      const rawMin = Number(o.minutes);
      const minutes = Number.isFinite(rawMin) && rawMin >= 3 && rawMin <= 90 ? Math.round(rawMin) : undefined;
      return { title, goal, ...(minutes ? { minutes } : {}) };
    })
    .filter((x): x is { title: string; goal: string; minutes?: number } => Boolean(x))
    .slice(0, 3);
}

/** Summarizes lesson selection counts and estimated study time for the proposal view. Pure – tested. */
export function proposalSummary(stages: Stage[], minutesEach = 10) {
  let total = 0;
  let toLearn = 0;
  for (const st of stages) {
    for (const l of st.lessons) {
      total++;
      if (!l.known) toLearn++;
    }
  }
  const known = total - toLearn;
  const estMinutes = toLearn * Math.max(1, minutesEach);
  let estLabel: string;
  if (toLearn === 0) estLabel = '0 Min.';
  else if (estMinutes < 60) estLabel = `~${estMinutes} Min.`;
  else {
    const halfHours = Math.round((estMinutes / 60) * 2) / 2;
    estLabel = `~${halfHours % 1 === 0 ? String(halfHours) : halfHours.toFixed(1).replace('.', ',')} Std.`;
  }
  return { total, toLearn, known, estMinutes, estLabel };
}

// ---------- learning ----------
/**
 * Beginner lessons (first stage, or the first three lessons): theory first, every term explained before it is used,
 * and – when programming – mostly small programs to write yourself instead of questions about tools.
 */
export function beginnerRule(skill: Skill, stageIndex: number, lessonIndex: number): string {
  if (skillDepth(skill, stageIndex) !== 'beginner') return '';
  const beginner = stageIndex === 0 || lessonIndex < 3;
  if (!beginner) return 'Wenn in dieser Lektion neue Grundbegriffe vorkommen, erkläre sie im ersten Häppchen kurz.';
  const code =
    skill.domain === 'java'
      ? `
PROGRAMMIER-ANFÄNGER: Die Person hat vielleicht noch nie programmiert. Werkzeuge (JDK, Compiler, IDE, Kommandozeile) höchstens kurz einordnen – NICHT abfragen. Code läuft direkt in Merkora – man muss nichts installieren.
Etwa 2–3 der Aufgaben sind "code"-Aufgaben (ganz klein anfangen, immer mit Startcode und klarer Anleitung), abgewechselt mit anderen erlaubten Typen ("spotError", "cloze", "order", "calc") – nie zwei "code"-Aufgaben direkt hintereinander.`
      : '';
  return `ANFÄNGER-LEKTION – setze KEIN Vorwissen voraus.
Erkläre jedes neue Fachwort und jedes Symbol (z. B. $\\bar{x}$, $\\mu$, $\\sigma$) zuerst im Häppchen oder nutze Klartext. Starte mit einer einfachen Alltagsidee, lebendigen Überschriften und einem schnellen Erfolgserlebnis.${code}`;
}

const DOMAIN_DEPTH_HINT: Record<Domain, string> = {
  java: 'PROGRAMMIER-TIEFE: Keine „Hallo Welt“-Spielereien. Fokussiere auf saubere Architektur, Datenstrukturen/Laufzeit-Komplexität, Objekt- & Speicherverhalten, Edge-Cases, Refactoring und anspruchsvolles Debugging.',
  law: 'JURA-TIEFE: Prüfe echte Meinungsstreite, Normensystematik, Anspruchskonkurrenzen, Beweislast und verschachtelte mehrpersonale Fallkonstellationen.',
  math: 'MINT-TIEFE: Zeige Herleitungen, formale Struktur, Beweisideen, Modellannahmen und kritische Grenzfälle statt reiner Routine-Rechnerei.',
  language: 'SPRACH-TIEFE (B2/C1): Register, feine Bedeutungsnuancen, Idiomatik, Konnektoren, komplexe Satzgefüge und pragmatische Stil-Abwägungen.',
  music: 'MUSIK-TIEFE: Funktions-/Stufentheorie, Stimmführung, Modulationen, Rhythmus-Komplexität und analytisches Hören.',
  software: 'SOFTWARE- & TOOL-TIEFE: Produktive Workflows, Tastenkürzel, Command Palette, Konfigurationsdateien, Debugging/Inspektoren, Automatisierung und saubere Projektstruktur statt Oberflächen-Klickerei.',
  general: 'FACH-TIEFE: Theoretische Modelle, Methodik & Methodenkritik, Kausalmechanik, Trade-offs zwischen Ansätzen, Ausnahmen und Evidenzbewertung.',
};

function depthLessonRule(skill: Skill, stageIndex: number, lessonIndex: number): string {
  const depth = skillDepth(skill, stageIndex);
  const pace = paceOf(skill);
  if (depth === 'advanced') {
    const startLabel = skill.levels[effectiveStartLevel(skill)] ?? '';
    const extra = pace === 'gentle' ? `\n${GENTLE_RULE}` : '';
    return `HOHES EINSTIEGSNIVEAU („${startLabel || 'Fortgeschritten'}“):
- Setze die Grundlagen sicher voraus – KEINE Erklärungen für Einsteiger!
- Theorie-Häppchen: 3–4 substanzielle, gehaltvolle Abschnitte (je ca. 80–120 Wörter) zu komplexeren Theorien, Mechanismen, formalen Modellen, Trade-offs und Experten-Fallen („Viele denken X – tatsächlich greift hier Y, weil …“).
- ${DOMAIN_DEPTH_HINT[skill.domain]}
- AUFGABEN-NIVEAU: KEINE leichten "level": 1-Aufwärmfragen! Starte direkt auf "level": 2 und steigere auf "level": 3 (Bogen: 2 → 2 → 3 → 3 → 3).${extra}`;
  }
  if (depth === 'intermediate') {
    const startLabel = skill.levels[effectiveStartLevel(skill)] ?? '';
    const extra = pace === 'gentle' ? `\n${GENTLE_RULE}` : '';
    return `FORTGESCHRITTENES EINSTIEGSNIVEAU („${startLabel || 'Aufbau'}“):
- Setze Basisbegriffe und Grundprinzipien als bekannt voraus und gehe rasch in Zusammenhänge, Abgrenzungen und typische Stolperfallen (ca. 65–95 Wörter je Häppchen).
- ${DOMAIN_DEPTH_HINT[skill.domain]}
- AUFGABEN-NIVEAU: Starte direkt auf solidem Anwendungsniveau ("level": 2 → 2 → 2 → 3 → 3) ohne triviale Aufwärmfragen.${extra}`;
  }
  if (pace === 'fast') return FAST_RULE;
  if (pace === 'gentle') return `${GENTLE_RULE}\n${beginnerRule(skill, stageIndex, lessonIndex)}`;
  return beginnerRule(skill, stageIndex, lessonIndex);
}

/** With prior knowledge the lessons go faster: no basics, straight to the new part. */
export const FAST_RULE = 'TEMPO: Die Person hat Vorwissen. Keine Grundlagen, die sie schon kennt – direkt zum Neuen dieser Lektion. Nur 2–3 Häppchen, Kontrollfragen nur wo sie wirklich helfen, wenige Zwischenschritte. Schon die ersten Aufgaben verlangen Anwendung, keine sehr leichten Aufwärmaufgaben.';

/**
 * How fast to go: 'fast' when the person said they know something already (answer to a question about prior
 * knowledge), solved most of the placement test, or marked lessons as „kann ich schon“. Pure – tested.
 */
/** When the last lessons went badly: smaller steps. */
export const GENTLE_RULE = 'TEMPO: Die letzten Lektionen fielen der Person schwer. Kleinere Schritte: ein Häppchen mehr, die ersten zwei Aufgaben sehr leicht (Erfolgserlebnis), danach langsam steigern, zu jeder Aufgabe zwei hilfreiche Hinweise.';

/** Share of a lesson's core tasks solved cleanly (first try, no hints, no solution looked at). */
function cleanShare(l: Lesson): number | null {
  const set = l.set;
  if (!set) return null;
  const core = set.progress.filter((x) => !x.extra);
  const tried = core.filter((x) => x.solved || x.tries > 0 || x.dunno || x.shown);
  if (tried.length < 3) return null;
  return core.filter(cleanSolve).length / core.length;
}

/**
 * How fast to go: the last two lessons worked on decide first (clean ≥ 80 % → fast, below 50 % → gentle);
 * otherwise prior knowledge (answer to a question about it, a good placement test, lessons marked „kann ich schon“). Pure – tested.
 */
export function paceOf(skill: Skill): 'fast' | 'normal' | 'gentle' {
  if (skill.paceOverride && skill.paceOverride !== 'auto') return skill.paceOverride;
  const recent = skill.stages
    .flatMap((st) => st.lessons)
    .map(cleanShare)
    .filter((x): x is number => x !== null)
    .slice(-2);
  if (recent.length) {
    const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
    if (avg < 0.5) return 'gentle';
    if (recent.length === 2 && recent.every((x) => x >= 0.8)) return 'fast';
  }
  return priorPace(skill);
}

/** Pace-aware number of core tasks per lesson: crisp progress without repetitive drilling. */
export function lessonTaskCount(skill: Skill): number {
  if (skill.mini) return 4;
  const pace = paceOf(skill);
  if (pace === 'fast') return 3;
  if (pace === 'gentle') return 5;
  return 4;
}
function priorPace(skill: Skill): 'fast' | 'normal' {
  const qs = skill.plan.questions ?? [];
  const said = qs.some((q, i) => /vorwissen|vorkenntnis|erfahrung|kennst du|kannst du schon|bisher/i.test(q.q) && /etwas|viel|grundlagen|fortgeschritten|gut|sicher|einige|schon|mittel|erfahren/i.test(skill.plan.answers?.[i] ?? '') && !/keine?s?\b|nichts|gar nicht|null/i.test(skill.plan.answers?.[i] ?? ''));
  const pl = skill.plan.placement;
  const placed = !!pl && pl.progress.filter((x) => x.solved).length >= 3;
  const known = skill.stages.some((st) => st.lessons.some((l) => l.known));
  return (skill.startLevel ?? 0) > 0 || said || placed || known ? 'fast' : 'normal';
}

/** Whether a placement test is recommended based on the user's prior-knowledge answer. Pure – tested. */
export function suggestsPlacement(skill: Pick<Skill, 'plan'>): boolean {
  const qs = skill.plan.questions ?? [];
  const priorIdx = qs.findIndex((q) => /vorwissen|vorkenntnis|erfahrung|kennst du|kannst du schon|bisher/i.test(q.q));
  if (priorIdx < 0) return true;
  const ans = (skill.plan.answers?.[priorIdx] ?? '').trim();
  if (!ans) return true;
  return !/^(keine?s?\b|noch nichts\b|nichts\b|gar nicht|gar keine|null\b|anfänger\b|blutiger anfänger\b|einsteiger ohne)/i.test(ans);
}

/** Skill lessons explain in structured, memorable bites with varied mini-checks (concise, zero contradictions). */
export const BITE_RULE = `ERKLÄRUNG IN HÄPPCHEN (Brilliant-Stil: klar, bildhaft, keine Textwand):
- IMMER ZUERST THEORIE (KEIN "hook", kein „Erst mal tippen“ vorab): Starte direkt mit dem ersten klaren Theorie-Häppchen in "bites".
- Feld "bites": 3–4 klare Häppchen (55–95 Wörter; Fortgeschrittene 70–110 Wörter):
  [{"title":"Titel","text":"Markdown, ein Gedanke","analogy":"(opt.) Alltagsbild","takeaway":"(empf.) Merksatz","pitfall":"(opt.) Falle","contrast":{"myth":"Irrtum","reality":"Wirklichkeit","why":"1 Satz"},"figure":0,"labIndex":0,"check":{…}}]
  Bogen: 1. Grundidee + "analogy"/"takeaway" → 2. Kernmechanismus mit "figure": 0 (und ausdrücklich "labIndex": 0 sobald "labs" im Set vorkommt!) → 3. Grenzfälle/Falle ("pitfall" + opt. "contrast", gern "figure": 1) → opt. 4. Überblick ohne "check".
- Mindestens ein Häppchen zeigt eine Grafik ("figure": 0/1); keine Doppelung zwischen "text" und "analogy"/"takeaway"/"pitfall". "intro": 1 Satz; "theory" weglassen.
- Verzahnung ("afterBite"): Den ersten 1–2 schnellen Aufgaben optional "afterBite": 0/1 geben (nur bisher Erklärtes; KEIN "afterBite" bei Reihenfolge- ("order"), Fall- ("case") oder Erklär-Aufgaben ("explain")).
- Mini-Checks: Höchstens 1 Häppchen pro Lektion bekommt einen "check" (kein "check" vor "afterBite", kein "type":"tf" auf Theorie-Häppchen; höchstens 1× "choice"):
  • "gap": {"type":"gap","prompt":"Merksatz mit ___","answer":["Wort","Synonym"],"options":["Wort","Ablenker 1","Ablenker 2"],"why":"1 Satz"}
  • "reveal": {"type":"reveal","q":"Denkfrage","answer":"1–2 Sätze","why":"opt."}
  • "estimate" (nur bei erklärter Größenordnung): {"type":"estimate","q":"Schätzfrage","min":0,"max":100,"answer":37,"tolerance":5,"unit":"%","why":"1 Satz"}
  • "choice" (höchstens 1×): {"type":"choice","q":"Frage","options":["…","…","…"],"correct":1,"why":"1 Satz"}`;

const BITE_DOMAIN_HINT: Record<Domain, string> = {
  math: 'Häppchen-Checks für Mathe: bevorzugt "gap", "reveal" und "estimate" (nur bei eingeordneter Größenordnung).',
  java: 'Häppchen-Checks für Programmieren: bevorzugt "gap" (Ausgabe/Codewort), "choice" und "reveal".',
  law: 'Häppchen-Checks für Recht: bevorzugt "choice", "reveal" (kurze Fallfrage) und "gap" (Tatbestandsmerkmal).',
  language: 'Häppchen-Checks für Sprachen: bevorzugt "gap" (Wort/Endung) und "reveal" – kein "tf".',
  music: 'Häppchen-Checks für Musik: bevorzugt "reveal", "choice" und "gap"; Häppchen mit Notenblatt brauchen keinen Check.',
  software: 'Häppchen-Checks für Software: bevorzugt "gap" (Befehl/Shortcut), "reveal" und "choice" – nur zu im Häppchen erklärten UI-Elementen.',
  general: 'Häppchen-Checks: bevorzugt "gap", "choice" oder "reveal" – kein blindes Zahlen-Raten.',
};

const OPENERS: Record<Domain, string[]> = {
  math: ['calc', 'spotError', 'order', 'label', 'cloze', 'sheet', 'estimate'],
  java: ['code', 'spotError', 'cloze', 'order', 'calc'],
  law: ['scenario', 'spotError', 'order', 'cloze', 'case', 'multi'],
  music: ['music', 'music', 'label', 'order'],
  language: ['lang', 'lang', 'lang', 'roleplay', 'scenario'],
  software: ['hotspot', 'shortcut', 'terminal', 'spotError', 'order', 'scenario'],
  general: ['order', 'spotError', 'cloze', 'scenario', 'label', 'calc', 'case', 'roleplay', 'sheet'],
};

const TOPIC_FIT_HINT: Record<Domain, string> = {
  math: 'Mathe-Mix: verbinde Rechnen ("calc"), Fehlersuche im Rechenweg ("spotError"), Rechenwege ordnen ("order"), Formeltabellen ("sheet"), Grafik beschriften ("label") und Schätzen ("estimate", nur wenn vorher eingeordnet).',
  java: 'Programmier-Mix: Schwerpunkt auf eigenem "code", ergänzt durch Bug-/Fehlersuche ("spotError"), Code-Lücken ("cloze"), Programmablauf ordnen ("order") und Ausgabe vorhersagen ("calc").',
  law: 'Rechts-Mix: echte Fallarbeit ("case"), fehlerhafte Gutachten prüfen ("spotError"), Entscheidungs-Szenarien ("scenario"), Prüfungsschemata ("order"), Tatbestands-Lücken ("cloze") und Beratungs-Rollenspiel ("roleplay") sowie einen Begriff in eigenen Worten erklären ("explain").',
  music: 'Musik-Mix: Schwerpunkt auf interaktiven "music"-Aufgaben mit digitalem Klavier ("play-notes", "build-chord", "build-scale"), Notenblatt ("name-note"), Gehör ("interval-ear", "chord-ear") und Rhythmus ("rhythm"), höchstens 1–2 ergänzende "order"/"label"/"cloze"-Aufgaben.',
  language: 'Sprach-Mix (Sprachmodus): KEIN "calc"! Nutze vor allem abwechslungsreiche "lang"-Aufgaben über die Modi "hearChoice" (Hör-Auswahl), "pairs" (Wortpaare), "sentence" (Wortbank), "listen" (Hörverstehen), "speak" (Nachsprechen), "conjugate" (Grammatik-Lücke) und "dialog" (Mini-Gespräch) – verschiedene "lang"-Modi dürfen direkt aufeinander folgen!',
  software: 'Software-Mix: Zeige die Programmoberfläche mit "workspace"-Diagramm und prüfe Panels direkt per Klick ("hotspot"), trainiere Tasten/Befehle ("shortcut" Keys & Command Palette), nutze für CLI/Git das echte "terminal", prüfe Abläufe ("order") und Fehlersuche ("spotError"/"scenario").',
  general: 'Themen-Mix: wähle die Typen passend zum konkreten Thema – Fehlersuche/Fehlannahmen → "spotError"; Zahlen/Wirtschaft/Tabellen → "sheet", "calc"; Abläufe/Praxis/Erste Hilfe/Kochen → "order", "scenario", "label"; Kommunikation/Psychologie/Verhandeln → "roleplay", "scenario", "case"; Naturwissenschaft/Technik/Geschichte → "label", "order", "cloze"; Theorie-Begriffe → einmal "explain" (in eigenen Worten erklären).',
};

const SOFTWARE_PEDAGOGY_RULE = `SOFTWARE- & TOOL-DIDAKTIK (komplexe Programme wie IDEs, RStudio, Blender, Figma, Git/CLI verständlich meistern!):
- Baue komplexe Werkzeuge in 4 klaren Stufen auf: 1. Orientierung (Oberfläche, Panels, Arbeitsbereiche mit "workspace"-Schema & "hotspot"), 2. Kern-Workflows (Datei/Projekt öffnen, bearbeiten, ausführen/exportieren), 3. Tempo & Fehlersuche (Shortcuts, Command Palette, Debugger/Konsole, typische Fehler), 4. Praxis-Projekt.
- JEDES Panel, JEDES Tastenkürzel, JEDER Menüpfad und JEDER Terminalbefehl, der in "bites[].check", "hotspot", "shortcut", "terminal" oder "order" geprüft wird, MUSS zuvor ausdrücklich im "text" oder "takeaway" der "bites" erklärt worden sein (eine bloße Nennung in "commands" reicht nicht)!
- Berücksichtige das in den Antworten gewählte Betriebssystem (Windows Strg vs. macOS ⌘) bei Shortcuts.`;

const ALL_LANG_CODES = ALL_SPEECH_LANGS.join('|');

const LANGUAGE_PEDAGOGY_RULE = `SPRACHMODUS-RUNDE (echtes Anfänger-Scaffolding · erst Wörter hören, dann aktiv üben!):
- Jede Lektion spielt in EINER konkreten Alltagssituation (Café, Bahnhof, Reise, Meeting, Smalltalk) — keine lange Grammatik-Vorlesung!
- PROGRESSIVES SCAFFOLDING (PFLICHT): Teste NIEMALS ein fremdsprachiges Wort, das nicht zuerst in "vocab" eingeführt wurde (oder aus einer früheren Lektion stammt)! Alle "lang"-Übungen bauen strikt auf den eingeführten "vocab"-Einträgen auf.
- Feld "bites": genau 1 ultra-kompakter Grammatik-/Alltagstipp als Bite (für den Tipp-Drawer + 1-Zeilen-Merksatz beim Einstieg, max. 65 Wörter) statt langer Theorie-Abschnitte; optional 1 kompakte Konjugations-/Muster-Tabelle in "tables".
- Pflichtfelder: "targetLang" (exakter ISO-2-Code aus: ${ALL_LANG_CODES}) und "vocab" mit 6–8 Schlüsselvokabeln/Phrasen ("term", "translation", "example", "note").
- Aufgaben ("problems"): 7–8 abwechslungsreiche "lang"-Übungen (verschiedene "lang"-Modi zählen als verschiedene Formate und DÜRFEN direkt aufeinander folgen!), gemischt aus:
  • "hearChoice" (Hör-Auswahl: Satz hören & passende Bedeutung aus 3–4 Optionen wählen),
  • "pairs" (4–5 Wortpaare {"term":"…","match":"…"} aus den Lektionsvokabeln verbinden),
  • "sentence" (Wortbank mit 1–2 plausiblen "distractors"),
  • "listen" (Hörverstehen: gehörten Satz bauen/tippen),
  • "speak" (Nachsprechen & Aussprache-Coach),
  • "conjugate" (Grammatik-Lücke ___ im Satz mit "options"/"accept"),
  • "dialog" (Mini-Gespräch über 2–3 Runden als Finale) — je mit "glossary" für einzelne Wörter im Satz!
- NICHT-LATEINISCHE SCHRIFTEN ("ja", "ko", "zh", "ru", "ar", "el"): Füge IMMER eine gut lesbare Lautschrift/Romanisierung (z. B. Romaji, Pinyin, Rev. Romanisierung, Umschrift) in "vocab[].note" UND in "glossary" (z. B. "ありがとう": "arigatō – Danke") ein!`;

const MUSIC_PEDAGOGY_RULE = `MUSIK-PRAXIS (Notenblatt + Grafische Klaviatur + Digitales Klavier im Mittelpunkt!):
- PFLICHT-NOTENBLATT: Gib in JEDER Musik-Lektion das Feld "score" an (4–12 Noten/Akkorde passend zum Thema mit "clef", "key", "time", "items" und "caption"), damit man das Thema sofort als echtes Notenblatt sieht und anhören kann!
- KLAVIATUR-GRAFIK: Sobald es um Tasten, Töne, Halbtöne, Intervalle, Akkorde oder Tonleitern geht, nutze in "figures" IMMER "type": "piano" (echte spielbare Klaviatur mit markierten Tasten, optional "groups" & "states") — NIEMALS Text-Flussdiagramme ("flow") für die Klaviatur!
- KLAVIER & PRAXIS-PFLICHT: Mindestens 2–3 der Aufgaben MÜSSEN "type": "music" sein – davon mindestens 1 aktive KLAVIER-Aufgabe ("play-notes" Noten vom Blatt spielen, "build-chord" Akkord am Klavier bauen oder "build-scale" Tonleiter spielen) sowie z. B. "name-note" (Notenlesen), "interval-ear"/"chord-ear" (Gehör) oder "rhythm".
- WICHTIG: Verschiedene "music"-Modi (z. B. "name-note" → "play-notes" → "interval-ear" → "build-chord") zählen als VERSCHIEDENE Formate und DÜRFEN direkt aufeinander folgen!`;

/**
 * Chooses a lesson flow (`classic` or `sprint`) – always theory first, never a blind question before
 * the explanation. Pure – tested.
 */
export function lessonStyleOf(skill: Skill, stageIndex: number, lessonIndex: number, inStageIndex: number): LessonStyle {
  const pace = paceOf(skill);
  if (pace === 'gentle') return 'classic';
  if (skill.mini) return lessonIndex < 2 ? 'classic' : 'sprint';
  const all = skill.stages.flatMap((st) => st.lessons);
  const recent = all
    .slice(0, Math.max(0, lessonIndex))
    .map((l) => l.set?.style ?? (l.set ? 'classic' : undefined))
    .filter((x): x is LessonStyle => !!x)
    .slice(-2);
  const last = recent[recent.length - 1];
  if (lessonIndex === 0 || (inStageIndex === 0 && stageIndex > 0)) return 'classic';
  if (pace === 'fast') return last === 'sprint' ? 'classic' : 'sprint';
  if (inStageIndex >= 2 && last !== 'sprint' && !recent.includes('sprint')) return 'sprint';
  return 'classic';
}

const CREATIVE_ARC_NAMES = ['Detektiv-Mix', 'Werkstatt-Fokus', 'Entscheidungs-Labor', 'Transfer-Studio'] as const;

function arcFlowFor(domain: Domain, idx: number): { name: string; flow: string } {
  const name = CREATIVE_ARC_NAMES[Math.abs(idx) % CREATIVE_ARC_NAMES.length];
  if (domain === 'language') {
    const flows = [
      'Einstieg mit Hör-Auswahl & Wortpaaren ("lang": hearChoice, pairs), dann Satzbau & Hörverstehen ("lang": sentence, listen), danach Grammatik-Lücke & Nachsprechen ("lang": conjugate, speak) und als Finale ein Mini-Gespräch ("lang": dialog).',
      'Locker mit Wortpaaren & Hör-Check starten ("lang": pairs, hearChoice), dann aktiv sprechen & Sätze bauen ("lang": speak, sentence), Form/Endung festigen ("lang": conjugate, listen) und im Mini-Dialog abschließen ("lang": dialog).',
      'Direkt per Gehör einsteigen ("lang": hearChoice, listen), Vokabeln verknüpfen ("lang": pairs), Wortbank & Grammatik-Lücke kombinieren ("lang": sentence, conjugate), laut nachsprechen ("lang": speak) und im Dialog anwenden ("lang": dialog).',
      'Wortpaare & Hör-Auswahl zum Aufwärmen ("lang": pairs, hearChoice), dann Satz-Bausteine & Nachsprechen ("lang": sentence, speak), Hörverstehen & Konjugation ("lang": listen, conjugate) und als Boss ein 2–3-Runden-Gespräch ("lang": dialog).',
    ];
    return { name, flow: flows[Math.abs(idx) % flows.length] };
  }
  if (domain === 'music') {
    const flows = [
      'Erst am Notenblatt lesen ("music": name-note), dann am digitalen Klavier selbst spielen ("music": play-notes), per Gehör erkennen ("music": interval-ear/chord-ear) und im Finale einen Akkord oder eine Tonleiter spielen ("music": build-chord/build-scale).',
      'Direkt am digitalen Klavier starten ("music": play-notes), danach hören & erkennen ("music": interval-ear/chord-ear), Ablauf oder Struktur festigen ("order"/"cloze") und am Klavier abschließen ("music": build-chord/build-scale).',
      'Erst hören ("music": interval-ear/chord-ear), dann am Notenblatt prüfen ("music": name-note), am Klavier vom Blatt nachspielen ("music": play-notes) und im Finale kombinieren ("music": build-chord/rhythm).',
      'Am Notenblatt & Klavier üben ("music": play-notes & build-scale/build-chord), Rhythmus oder Gehör testen ("music": rhythm/interval-ear) und als Finale eine kleine Praxis-Passage spielen ("music": play-notes).',
    ];
    return { name, flow: flows[Math.abs(idx) % flows.length] };
  }
  if (domain === 'java') {
    const flows = [
      'Erst einen Bug im Code aufspüren ("spotError"), dann Ablauf/Syntax festigen ("order"/"cloze"), dann selbst programmieren ("code") und Ausgaben vorhersagen ("calc").',
      'Mit einer eigenen "code"-Aufgabe starten, über Fehlersuche ("spotError") und Code-Lücke ("cloze") vertiefen und mit einer anspruchsvollen "code"-Transfer-Aufgabe abschließen.',
      'Ausgabe/Verhalten analysieren ("calc"/"spotError"), Struktur zusammensetzen ("cloze"/"order") und im Finale eine knifflige "code"-Aufgabe lösen.',
      'Code-Lücke oder Ablauf prüfen ("cloze"/"order"), selbst implementieren ("code"), einen Randfall-Bug finden ("spotError") und im Finale kombinieren ("code").',
    ];
    return { name, flow: flows[Math.abs(idx) % flows.length] };
  }
  const flows = [
    'Erst einen Fehler aufspüren ("spotError"), dann Struktur zusammensetzen ("order"/"cloze"), danach anwenden und als Finale ein Transfer-Check.',
    'Mit direkter aktiver Anwendung starten, über eine Grafik oder Gegenüberstellung vertiefen und mit einer kniffligen Praxis-Falle abschließen.',
    'Mit einer realistischen Praxis-Entscheidung starten, die Regel per Lücke/Check festklopfen und am Ende vertiefen oder frei anwenden.',
    'Konkreten Praxis-Fall anpacken, eine fehlerhafte Lösung prüfen ("spotError"), sauber ordnen und auf ein neues Beispiel übertragen.',
  ];
  return { name, flow: flows[Math.abs(idx) % flows.length] };
}

const NON_SPRINT_FORMATS: Exclude<LessonFormat, 'sprint'>[] = ['story', 'detective', 'workshop', 'deepdive'];

const FORMAT_GUIDE: Record<LessonFormat, string> = {
  story:
    'Erfinde eine greifbare Alltags-/Berufsgeschichte als roten Faden („mission“). Theorie erklärt das Werkzeug für genau diese Lage, und die Aufgaben führen die Geschichte Schritt für Schritt zum Ziel.',
  detective:
    'Eröffne in „mission“ mit einer konkreten Fallakte / einem Störungsbild (z. B. Fehlermeldung, Konflikt, klinischer/rechtlicher Fall). Erkläre in den „bites“ zuerst gezielt die Methode zur Aufklärung und lasse die Aufgaben den Fall lösen.',
  workshop:
    'Gestalte die Lektion als Bau- & Experimentier-Werkstatt: erkläre zuerst den Kernmechanismus mit einer klaren Grafik, und lass den Lernenden dann direkt an konkreten Beispielen tüfteln, vergleichen und konstruieren.',
  deepdive:
    'Räume gezielt mit typischen Irrtümern & Stolperfallen auf: stelle in der Erklärung echte Fehlannahmen der Praxis gegenüber („Viele glauben X – tatsächlich passiert Y, weil …“) und prüfe genau diese Abgrenzung in den Aufgaben.',
  sprint:
    'Kompakter Praxis-Sprint mit klarem Überblick in 3 Abschnitten und zügig ansteigenden Transfer-Aufgaben entlang derselben „mission“.',
};

export type LessonVariety = {
  style: LessonStyle;
  format: LessonFormat;
  arcName: string;
  recentSettings: string[];
  preferredOpeners: string[];
  /** Concrete 4–5 target task types deterministically selected for this lesson (shrinks system prompt). */
  selectedTypes: Task['type'][];
  overused: string[];
  avoidClassify: boolean;
  styleRule: string;
  taskRule: string;
  formatRule: string;
};

/**
 * Plans task-type variety, cross-lesson format signature, and connected mission framing
 * from the skill's domain, position, and up to 3 recent lessons.
 * Pure – tested in scripts/test-srs.mts.
 */
export function lessonVariety(skill: Skill, stageIndex: number, lessonIndex: number, inStageIndex: number): LessonVariety {
  const style = lessonStyleOf(skill, stageIndex, lessonIndex, inStageIndex);
  const arc = arcFlowFor(skill.domain, lessonIndex);
  const all = skill.stages.flatMap((st) => st.lessons);
  const prevSets = all
    .slice(0, Math.max(0, lessonIndex))
    .map((l) => l.set)
    .filter((x): x is PracticeSet => !!x);
  const recentSets = prevSets.slice(-2);
  const lastThree = prevSets.slice(-3);
  const recentFormats = new Set<LessonFormat>(
    lastThree.map((s) => s.format).filter((f): f is LessonFormat => !!f),
  );
  const lastFormat = prevSets[prevSets.length - 1]?.format;
  const recentSettings = lastThree
    .map((s) => s.mission?.setting?.trim())
    .filter((x): x is string => !!x);

  let format: LessonFormat = 'sprint';
  if (style !== 'sprint') {
    const start = Math.abs(lessonIndex) % NON_SPRINT_FORMATS.length;
    const rotatedFmt = [...NON_SPRINT_FORMATS.slice(start), ...NON_SPRINT_FORMATS.slice(0, start)];
    format =
      rotatedFmt.find((f) => !recentFormats.has(f)) ??
      rotatedFmt.find((f) => f !== lastFormat) ??
      rotatedFmt[0];
  }

  const recentOpeners = new Set<string>(recentSets.map((s) => taskList(s)[0]?.type).filter((x): x is NonNullable<typeof x> => !!x));
  const counts = new Map<string, number>();
  for (const s of recentSets) {
    for (const t of taskList(s)) counts.set(t.type, (counts.get(t.type) ?? 0) + 1);
  }
  // a topic without numbers: no spreadsheet or calculation as a recommended start
  const pool = skill.domain === 'general' && !numericTopic(skill) ? OPENERS.general.filter((t) => t !== 'sheet' && t !== 'calc') : OPENERS[skill.domain];
  const shift = (lessonIndex * 2) % pool.length;
  const rotated = [...pool.slice(shift), ...pool.slice(0, shift)];
  const fresh = rotated.filter((t) => !recentOpeners.has(t));
  const preferredOpeners = (fresh.length >= 2 ? fresh : rotated).slice(0, 3);
  const avoidClassify = (counts.get('classify') ?? 0) >= 1;
  const overused = [...counts.entries()]
    .filter(([t, n]) => n >= 2 && t !== 'code' && t !== 'music' && t !== 'lang')
    .map(([t]) => t);

  // Deterministically pick 4–5 concrete task types for this lesson so taskRules() only emits needed schemas
  const plainNonNumeric = skill.domain === 'general' && !numericTopic(skill);
  const domainPool = DOMAIN_TASKS[skill.domain].filter(
    (t) => !(plainNonNumeric && t === 'sheet') && !(avoidClassify && t === 'classify'),
  ) as Task['type'][];
  const targetTypeCount = domainPool.length <= 6 ? 4 : 5;
  const domainAnchors: Record<Domain, Task['type'][]> = {
    math: ['calc', 'spotError'],
    java: ['code', 'spotError', 'cloze'],
    law: ['case', 'spotError'],
    music: ['music'],
    language: ['lang', 'spotError'],
    software: ['hotspot', 'shortcut'],
    general: plainNonNumeric ? ['cloze', 'spotError'] : ['sheet', 'calc', 'cloze'],
  };
  const selectedTypes: Task['type'][] = [];
  const pushType = (t: string) => {
    if (selectedTypes.length >= targetTypeCount) return;
    const typed = t as Task['type'];
    if (domainPool.includes(typed) && !selectedTypes.includes(typed)) selectedTypes.push(typed);
  };
  for (const t of domainAnchors[skill.domain]) pushType(t);
  for (const t of preferredOpeners) pushType(t);
  const nonOverused = domainPool.filter((t) => !overused.includes(t));
  const rotStart = nonOverused.length ? Math.abs(lessonIndex * 3) % nonOverused.length : 0;
  const rotFresh = [...nonOverused.slice(rotStart), ...nonOverused.slice(0, rotStart)];
  for (const t of rotFresh) pushType(t);
  for (const t of domainPool) pushType(t);

  const styleRule =
    skill.domain === 'language'
      ? `LEKTIONS-STIL: "style": "${style}" (Sprachmodus-Runde: 6–8 neue "vocab" für den Audio-Einstieg + 1–2 ultra-kompakte Tipp-Häppchen für den Tipp-Drawer → direkt 7–8 "lang"-Übungen ohne "hook" und ohne "afterBite").`
      : style === 'sprint'
      ? skill.mini
        ? `LEKTIONS-STIL: "style": "sprint" (Praxis-Höhepunkt: gehaltvoller Überblick auf einen Blick → anspruchsvoll üben, kein Frage-Einstieg).
- Gib "style": "sprint" an (KEIN "hook").
- Feld "bites": genau 3 gehaltvolle, vollständige Theorie-Abschnitte OHNE "check" (je ~90–120 Wörter, mit 2 verschiedenen Studyflix-Grafiken), die das neue Thema tief genug erklären, eine typische Falle beleuchten und den Bogen zu Lektion 1–2 schlagen. Ein konkretes "example" rundet die Theorie ab.`
        : `LEKTIONS-STIL: "style": "sprint" (Kompakt-Theorie auf einen Blick → direkt üben, kein Frage-Einstieg).
- Gib "style": "sprint" an (KEIN "hook").
- Feld "bites": genau 3 klare, vollständige Theorie-Abschnitte OHNE "check" (je ~60–90 Wörter, mit mindestens einer Studyflix-Grafik), die JEDEN neuen Begriff und Zusammenhang der Lektion sauber erklären, bevor die Aufgaben beginnen. Ein konkretes "example" rundet die Theorie ab.`
      : skill.mini
        ? `LEKTIONS-STIL: "style": "classic" (immer zuerst Theorie, KEIN "hook" → 3–4 bildhafte Theorie-Häppchen direkt verzahnt mit kleinen Übungen ("afterBite": 0/1) → Beispiel → Transfer-Aufgaben).`
        : `LEKTIONS-STIL: "style": "classic" (immer zuerst Theorie, KEIN "hook" → 3–4 kompakte Theorie-Häppchen direkt verzahnt mit Übungen ("afterBite": 0/1) → Beispiel → Transfer).`;

  const parts = [
    `ABWECHSLUNG & KREATIVITÄT BEI DEN AUFGABEN (${skill.domain} · Bogen „${arc.name}“):`,
    `- Dramaturgie dieser Lektion (${arc.name}): ${arc.flow}`,
    `- ${TOPIC_FIT_HINT[skill.domain]}`,
    `- Starte Aufgabe 1 NICHT mit "classify"${skill.mini ? ', NICHT mit einer bloßen Wissens-Auswahl ("choice")' : ''} und NICHT mit einer blinden Schätzfrage ("estimate"). Gute Einstiegs-Typen für Aufgabe 1 diesmal: ${preferredOpeners.map((t) => `"${t}"`).join(', ')} – wähle den, der inhaltlich am besten zum Erklärten passt.`,
    avoidClassify
      ? `- "classify" kam gerade erst vor: lass "classify" in dieser Lektion ganz weg.`
      : `- Wenn du "classify" überhaupt nutzt, dann erst später in der Lektion und mit 3–4 Kategorien statt nur 2.`,
  ];
  if (overused.length) {
    parts.push(`- Zuletzt schon häufig dran: ${overused.map((t) => `"${t}"`).join(', ')} – setze diesmal bevorzugt andere Typen aus der Liste ein.`);
  }

  const fmtMeta = LESSON_FORMAT_META[format];
  const avoidSettingsNote = recentSettings.length
    ? `\n- KEIN Déjà-vu: Diese Schauplätze kamen zuletzt schon vor – wähle eine SPÜRBAR ANDERE Welt & Situation: ${recentSettings.map((x) => `„${x}“`).join(', ')}.`
    : '';
  const formatRule = `LEKTIONS-SIGNATUR & ROTER FADEN ("format": "${format}" · ${fmtMeta.label}):
- ${FORMAT_GUIDE[format]}
- Pflichtfeld "format": "${format}" und "mission": {"title":"knackiger Missions-Titel (max. 7 Wörter)","role":"in welcher Rolle du handelst (z. B. IT-Administrator, Assistenzarzt, Gründerin)","setting":"konkreter Schauplatz & Ausgangslage (1–2 Sätze)","goal":"was am Ende der Lektion konkret gelöst/erreicht ist"} – Beispiel und Aufgaben greifen genau diese "mission" als roten Faden auf.${avoidSettingsNote}`;

  return {
    style,
    format,
    arcName: arc.name,
    recentSettings,
    preferredOpeners,
    selectedTypes,
    overused,
    avoidClassify,
    styleRule,
    taskRule: parts.join('\n'),
    formatRule,
  };
}

/** Richer theory input + stronger task start (level 2 → 3 instead of trivial warm-up) for mini skills. */
function miniLessonRule(style: LessonStyle): string {
  if (style === 'sprint') {
    return `${MINI_RULE}
MINI-SKILL-THEORIE (Lektion 3 – Höhepunkt):
- Genau 3 gehaltvolle Theorie-Abschnitte OHNE "check" (je ~90–120 Wörter, gesamt ~300–360 Wörter) mit 2 verschiedenen Studyflix-Grafiken ("figures") – erkläre Mechanismus, eine typische Falle („Viele denken X – tatsächlich gilt Y, weil …“) und verknüpfe mit den vorherigen Lektionen.
MINI-SKILL-AUFGABEN (anspruchsvoll statt Aufwärmen):
- Keine triviale level-1-Wiedererkennungsfrage! Starte direkt auf "level": 2 und steigere auf "level": 3 (Bogen: 2 → 3 → 3 → 3): praxisnahe Transfer- und Kombinationsaufgaben, die das Gelernte aus allen Lektionen verbinden.`;
  }
  return `${MINI_RULE}
MINI-SKILL-THEORIE (mehr Substanz vor dem Üben):
- Genau 4 tiefere, gut merkbare Erklär-Häppchen (je ~90–130 Wörter, gesamt ~380–500 Wörter) mit 2 verschiedenen Studyflix-Grafiken ("figures") und höchstens 1 kurzen Check (erst in Häppchen 2 oder 3, damit der Lesefluss bleibt):
  1. Alltagsbild & Grundidee (ohne Check): warum das Thema spannend ist, wozu es dient und der Kernbegriff klar erklärt.
  2. Kernmechanismus im Detail (mit Grafik "figure": 0): wie es wirklich funktioniert, Ursachen und Zusammenhänge statt nur Oberfläche.
  3. Zusammenhänge, Ausnahmen & typische Falle (mit Grafik "figure": 1): ausdrücklich eine typische Fehlannahme oder ein überraschender Grenzfall („Viele denken X – tatsächlich passiert aber Y, weil …“).
  4. Praxis-Regel / „So wendest du es an“ (ohne Check): kompakte Denk- oder Entscheidungsregel direkt vor dem Beispiel.
- Das "example" zeigt eine realistische Anwendung mit kurzer „warum“-Begründung je Schritt.
MINI-SKILL-AUFGABEN (direkt anspruchsvoller starten):
- Keine triviale level-1-Aufwärmfrage („Welcher Begriff stand im Text?“)! Da die Theorie ausführlich war, starte direkt mit echter Anwendung (Bogen: "level": 2 → 2 → 3 → 3):
  • Aufgabe 1 ("level": 2): direkte Anwendung des Erklärten auf einen neuen konkreten Mini-Fall.
  • Aufgabe 2 ("level": 2): Verknüpfung, Ursache-Wirkung oder die typische Falle aus Häppchen 3.
  • Aufgabe 3 ("level": 3): Transfer auf eine ungewohnte Situation oder knifflige Abwägung.
  • Aufgabe 4 ("level": 3): kleiner Höhepunkt / Synthese (z. B. "explain" in eigenen Worten, realistischer Fall, "scenario" oder "roleplay").`;
}

export function lessonPrompt(
  skill: Skill,
  stage: Stage,
  lesson: Lesson,
  count = skill.domain === 'language' ? 7 : lessonTaskCount(skill),
  opts?: { compact?: boolean },
): Prompt {
  const all = skill.stages.flatMap((st) => st.lessons);
  const i = all.findIndex((l) => l.id === lesson.id);
  const stageIndex = Math.max(0, skill.stages.findIndex((st) => st.id === stage.id));
  const inStageIndex = Math.max(0, stage.lessons.findIndex((l) => l.id === lesson.id));
  const before = all.slice(0, Math.max(0, i)).map((l) => l.title);
  const variety = lessonVariety(skill, stageIndex, Math.max(0, i), inStageIndex);
  const depth = skillDepth(skill, stageIndex);
  const taskArc = skill.mini
    ? 'direkt mit echter Anwendung auf level 2 starten, dann Transfer auf level 3'
    : depth === 'advanced'
      ? 'direkt auf level 2 starten (Analyse/Anwendung) und auf level 3 steigern'
      : depth === 'intermediate'
        ? 'solider Einstieg auf level 2, dann vertiefen & Transfer auf level 3'
        : 'gestuft: sicherer Einstieg → anwenden → Transfer';
  const domainExtra =
    skill.domain === 'language'
      ? `\n${LANGUAGE_PEDAGOGY_RULE}`
      : skill.domain === 'software'
        ? `\n${SOFTWARE_PEDAGOGY_RULE}`
        : skill.domain === 'music'
          ? `\n${MUSIC_PEDAGOGY_RULE}`
          : '';
  const system = [
    `## 1. Rolle, Niveau & Rahmen\nDu bist ein geduldiger Tutor und erstellst eine Lektion: klare, bildhafte Theorie, dann ein konkretes Beispiel, dann ${count} Aufgaben (${taskArc}).\n${skill.mini ? miniLessonRule(variety.style) : depthLessonRule(skill, stageIndex, Math.max(0, i))}`,
    `## 2. Erklärung in Häppchen (bites) & Roter Faden\n${BITE_RULE}\n${BITE_DOMAIN_HINT[skill.domain]}${domainExtra}\n${variety.formatRule}\n${variety.styleRule}`,
    `## 3. Grafiken (figures)\n${figureRuleFor(skill.domain, { compact: opts?.compact })}\n${presetPromptHint(skill.domain, `${skill.title} ${stage.name} ${lesson.title} ${lesson.goal}`)}`,
    `## 4. Fach-Regeln & Aufgaben (problems)\n${kindRule(skill, depth, { forBites: true, omitRamp: true, onlyTypes: variety.selectedTypes, topicHint: `${skill.title} ${skill.topic} ${stage.name} ${lesson.title} ${lesson.goal}` })}\n${variety.taskRule}\nBOSS-FINALE: Setze "bossIndex": ${Math.max(0, count - 1)} für die letzte Aufgabe ("level": 3), die genau "mission.goal" abschließt.`,
    `## 5. Harte Qualitätsregeln (Pflicht!)\n- NUR ERKLÄRTES ABFRAGEN & KEIN NAME-DROPPING (100%-Abdeckungspflicht): Jede Aufgabe – inkl. Musterlösung ("solution") UND Hinweisen ("hints") – darf AUSSCHLIESSLICH Begriffe, Befehle, Bibliotheksfunktionen, Konstanten, Imports und Regeln nutzen, die vorher in "bites" oder "example" mit Wirkung + kurzem Beispiel erklärt wurden (oder aus einer früheren Lektion bekannt sind). Eine beiläufige Erwähnung im Halbsatz (z. B. „Math.abs(n) % 10 tut es immer“, ohne zu erklären, was Math.abs macht) zählt NICHT als Erklärung – entweder richtig erklären oder nicht verwenden!\n- Keine ungenutzten/kontextlosen Variablen in Code-Beispielen oder Aufgaben.\n- Jeder "bites[].check" und jede "afterBite"-Aufgabe nutzt nur Inhalte bis einschließlich dieses Häppchens.`,
    `## 6. JSON-Ausgabe\nReihenfolge im JSON: zuerst "figures", dann direkt "bites" (die vollständige Erklärung) – KEIN "hook" – mit "figure": 0/1${skill.domain === 'math' || skill.domain === 'general' || skill.domain === 'java' || skill.domain === 'software' ? ' und "labIndex": 0 sobald "labs" vorhanden' : ''}, "example" (optional mit "whatIf":{"question":"Was wäre, wenn …?","answer":"1 Satz"}), "glossary" (3–6 Schlüsselbegriffe/Symbole der Lektion), und ERST DANACH "problems":\n{"kind":"${skill.domain}","topic":"…","style":"${variety.style}","format":"${variety.format}","mission":{"title":"…","role":"…","setting":"…","goal":"…"},"bossIndex":${Math.max(0, count - 1)},"intro":"1 Satz Zusammenfassung","glossary":[{"term":"Begriff/Symbol","def":"1 Satz"}],"figures":[…],"bites":[…],"example":{"problem":"…","steps":["…"],"answer":"…"${skill.domain === 'java' ? ',"code":"…"' : ''},"whatIf":{"question":"…","answer":"…"}},${skill.domain === 'java' ? '"program":{…},"commands":[…],' : skill.domain === 'software' ? '"commands":[…],' : skill.domain === 'music' ? '"score":{"clef":"treble","key":"C-Dur","time":"4/4","items":[{"notes":["C4"],"dur":1,"label":"C"}],"caption":"…"},' : skill.domain === 'language' ? '"targetLang":"…","vocab":[…],"tables":[…],' : ''}"problems":[…],"labs":[…]}\n${JSON_ONLY}`,
  ].join('\n\n');
  return {
    system,
    user: `${context(skill)}\n\nSTUFE: ${stage.name} – ${stage.goal}\nLEKTION ${i + 1} von ${all.length}: ${lesson.title} – Ziel: ${lesson.goal}${before.length ? `\nVorher gelernt: ${before.slice(-8).join('; ')}` : ''}`,
    maxTokens: Math.min(16000, (skill.mini ? 9500 : 9200) + count * (skill.domain === 'java' || skill.domain === 'law' ? 900 : 700)),
    json: true,
  };
}

export function stageTestPrompt(skill: Skill, stage: Stage): Prompt {
  const stageIndex = Math.max(0, skill.stages.findIndex((st) => st.id === stage.id));
  const depth = skillDepth(skill, stageIndex);
  return {
    system: `Du erstellst einen Stufentest: gemischte, praxisnahe Transfer-Aufgaben quer durch alle Lektionen dieser Stufe, sodass man zeigt, dass man die Stufe wirklich anwenden kann. ${kindRule(skill, depth)}
Mische in den 6 Aufgaben mindestens 4 verschiedene Formate (z. B. "scenario", "spotError", "order", "case"/"explain", "cloze"/"calc"/"code") mit jeweils frischem Praxis-Kontext und ohne doppelte Themenabfrage. Keine Erklärung nötig ("intro" 1 Satz, kein "example"). 6 Aufgaben. ${JSON_ONLY}`,
    user: `${context(skill)}\n\nSTUFE: ${stage.name} – ${stage.goal}\nLektionen: ${stage.lessons.map((l) => `${l.title} (${l.goal})`).join('; ')}`,
    maxTokens: 9000,
    json: true,
  };
}

export function reviewPrompt(skill: Skill, focus?: Lesson[], count?: number): Prompt {
  const depth = skillDepth(skill);
  if (focus?.length)
    return {
      system: `Du erstellst ein Schwachstellen-Training: Aufgaben nur zu den Themen, bei denen die Person noch unsicher ist. Beginne mit einer ${depth === 'advanced' ? 'anspruchsvollen Anwendungsaufgabe' : 'etwas leichteren Aufgabe'}, steigere dann, und wähle für jedes Thema einen ANDEREN Blickwinkel & Aufgabentyp ("spotError", "scenario", "order", "cloze", "explain" …), damit sich nichts wiederholt. ${kindRule(skill, depth)}
Kein "example". ${count ?? 6} Aufgaben. ${JSON_ONLY}`,
      user: `${context(skill)}

UNSICHERE THEMEN: ${focus.map((l) => `${l.title} (${l.goal})`).join('; ')}`,
      maxTokens: 8000,
      json: true,
    };
  const done = skill.stages.flatMap((st) => st.lessons).filter(lessonDone);
  return {
    system: `Du erstellst eine gemischte Wiederholung: frische Aufgaben quer durch bereits gelernte Lektionen in neuen Mini-Szenarien und mindestens 4–5 unterschiedlichen Aufgabentypen, damit nichts vergessen wird (verteiltes Üben). ${kindRule(skill, depth)}
Kein "example". ${count ?? 8} Aufgaben. ${JSON_ONLY}`,
    user: `${context(skill)}\n\nGELERNTE LEKTIONEN: ${done.map((l) => `${l.title} (${l.goal})`).join('; ')}`,
    maxTokens: 9000,
    json: true,
  };
}

/** A set counts as mastered at 80 % solved (used for stage tests and star ratings). */
export const mastered = (set?: PracticeSet) => !!set && problemCount(set) > 0 && solvedCount(set) / problemCount(set) >= 0.8;
/** Every core task of the set has been worked through (solved or skipped with „Weiß nicht“). */
export const setFinished = (set?: PracticeSet) => !!set && problemCount(set) > 0 && settledCount(set) >= problemCount(set);
export const lessonDone = (l: Lesson) => !!l.known || mastered(l.set) || setFinished(l.set);
/** Stars for a finished lesson on the path: 3 = all solved (or „kannst du schon“), 2 = from 90 %, 1 = done (80 %). */
/** A lesson you said you already know: skipped – it does not count as learned. */
export const lessonSkipped = (l: Lesson) => !!l.known;
export function lessonStars(l: Lesson): number {
  if (l.known) return 0;
  if (!l.set || !problemCount(l.set)) return 0;
  const share = solvedCount(l.set) / problemCount(l.set);
  return share >= 1 ? 3 : share >= 0.9 ? 2 : share >= 0.8 ? 1 : 0;
}
/** The lesson that is next: the first one not done (lessons marked „kannst du schon“ are skipped). */
export function nextLesson(skill: Skill): { stage: Stage; lesson: Lesson } | null {
  for (const stage of skill.stages) for (const lesson of stage.lessons) if (!lessonDone(lesson)) return { stage, lesson };
  return null;
}
/** The lesson after this one (for preparing it in the background). */
export function lessonAfter(skill: Skill, lessonId: string): { stage: Stage; lesson: Lesson } | null {
  const all = skill.stages.flatMap((stage) => stage.lessons.map((lesson) => ({ stage, lesson })));
  const i = all.findIndex((x) => x.lesson.id === lessonId);
  return all.slice(i + 1).find((x) => !x.lesson.known && !x.lesson.set) ?? null;
}
export function skillProgress(skill: Skill) {
  const all = skill.stages.flatMap((st) => st.lessons);
  // skipped lessons („kannst du schon“) are neither learned nor still to do
  const skipped = all.filter(lessonSkipped).length;
  const done = all.filter((l) => !l.known && lessonDone(l)).length;
  const total = all.length - skipped;
  return { done, skipped, total, share: total ? done / total : skipped ? 1 : 0 };
}
/** A level test is open when every lesson of the level is done. */
export const stageReady = (st: Stage) => st.lessons.every(lessonDone);
/** Mixed review after at least two finished lessons (that were really practised; runs offline or with AI). */
export const canReview = (skill: Skill) => skill.stages.flatMap((st) => st.lessons).filter((l) => !l.known && lessonDone(l)).length >= 2;
/** The level reached so far (index in levels; −1 = none yet). */
export function reachedStage(skill: Skill): number {
  let n = -1;
  skill.stages.forEach((st, i) => {
    if (st.passed && n === i - 1) n = i;
  });
  return n;
}

// ---------- mini project per stage ----------
export function projectPrompt(skill: Skill, stage: Stage): Prompt {
  const code = skill.domain === 'java';
  const stageIndex = Math.max(0, skill.stages.findIndex((st) => st.id === stage.id));
  const depth = skillDepth(skill, stageIndex);
  const depthNote =
    depth === 'advanced'
      ? ' Anspruchsniveau: hoch – wähle ein anspruchsvolles, realistisches Projekt mit echten Architekturentscheidungen/Grenzfällen statt einer Anfängerübung.'
      : depth === 'intermediate'
        ? ' Anspruchsniveau: fortgeschritten – setze Grundlagen voraus und prüfe echte Zusammenhänge.'
        : '';
  return {
    system: `Du entwirfst ein kleines Praxisprojekt zum Abschluss einer Lernstufe: Die Person wendet alles an, was sie in dieser Stufe gelernt hat – an einer echten, kleinen Aufgabe (30–60 Minuten).${depthNote} ${LANG_RULE}
Beispiele: ein kurzes Programm, ein Brief oder Dialog in der Fremdsprache, eine kleine Datenanalyse, ein Gutachten zu einem Mini-Fall, eine kleine Komposition.
"brief": 3–5 Sätze, worum es geht und was am Ende herauskommt. "steps": 3–6 konkrete Schritte. "deliverable": "${code ? 'code' : 'text'}". "rubric": 3–5 Kriterien mit Punkten (zusammen 10). "solution": eine gute Musterlösung (nur für die Bewertung).${code ? ' "starter": Startcode (Java, class Solution mit main).' : ''}
Format: {"title":"…","brief":"…","steps":["…"],"deliverable":"${code ? 'code' : 'text'}","rubric":[{"criterion":"…","points":3}],"solution":"…"${code ? ',"starter":"…"' : ''}}
${JSON_ONLY}`,
    user: `${context(skill)}\n\nSTUFE: ${stage.name} – ${stage.goal}\nLektionen: ${stage.lessons.map((l) => l.title).join('; ')}`,
    maxTokens: 4000,
    json: true,
  };
}
export function parseProject(raw: unknown): StageProject | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  const str = (v: unknown, n = 4000) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
  const title = str(r.title, 120);
  const brief = str(r.brief, 2000);
  const steps = (Array.isArray(r.steps) ? r.steps : []).map((x) => str(x, 400)).filter(Boolean).slice(0, 8);
  const rubric = (Array.isArray(r.rubric) ? r.rubric : [])
    .map((x) => ({ criterion: str((x as Record<string, unknown>)?.criterion, 300), points: Math.max(1, Math.min(10, Math.round(Number((x as Record<string, unknown>)?.points) || 2))) }))
    .filter((x) => x.criterion)
    .slice(0, 6);
  if (!title || !brief || !rubric.length) return null;
  return { title, brief, steps, deliverable: r.deliverable === 'code' ? 'code' : 'text', rubric, solution: str(r.solution, 8000), ...(str(r.starter, 6000) ? { starter: str(r.starter, 6000) } : {}) };
}
/** The project as a case task, so the existing grading (caseGradePrompt / parseCaseGrade) can mark it. */
export const projectAsCase = (p: StageProject): CaseTask => ({
  type: 'case',
  facts: p.brief + (p.steps.length ? '\n\nSchritte:\n' + p.steps.map((x, i) => `${i + 1}. ${x}`).join('\n') : ''),
  question: p.title,
  rubric: p.rubric,
  solution: p.solution,
  hints: [],
});
/** A project counts as done from 70 % of the points. */
export const projectPassed = (g?: CaseGrade) => !!g && g.max > 0 && g.total / g.max >= 0.7;

// ---------- cheat sheet per stage ----------
export function sheetPrompt(skill: Skill, stage: Stage): Prompt {
  return {
    system: `Du schreibst einen Spickzettel für eine geschaffte Lernstufe: alles Wichtige auf einer Seite zum Nachschlagen und Wiederholen. ${LANG_RULE}
${FORMULA_RULE}
Markdown, höchstens etwa 350 Wörter, klar gegliedert:
"## Das Wichtigste" (3–6 Stichpunkte) · "## Begriffe" (Liste: **Begriff** – kurze Erklärung) · "## Regeln & Formeln" (wenn passend) · "## Beispiel" (ein kurzes, typisches) · "## Typische Fehler" (2–4 Stichpunkte).
Format: {"sheet":"…Markdown…"}
${JSON_ONLY}`,
    user: `${context(skill)}\n\nSTUFE: ${stage.name} – ${stage.goal}\nLektionen: ${stage.lessons.map((l) => `${l.title} (${l.goal})`).join('; ')}`,
    maxTokens: 2500,
    json: true,
  };
}

// ---------- remaining time, target date, completion ----------
/** Lessons still to learn (not done, not skipped). */
export const openLessons = (skill: Skill) => skill.stages.flatMap((st) => st.lessons).filter((l) => !l.known && !lessonDone(l));
/** Typical minutes per lesson: the average of measured ones (from two on), else 20. */
export function minutesPerLesson(skill: Skill): number {
  const m = skill.stages.flatMap((st) => st.lessons).map((l) => l.minutes ?? 0).filter((x) => x >= 3);
  return m.length >= 2 ? Math.round(m.reduce((a, b) => a + b, 0) / m.length) : 20;
}
/** „noch ca. 6 Std.“ – remaining lessons or pending stage tests / mini-projects when all lessons are done. Pure – tested. */
export function remainingText(skill: Skill, aiAvailable = false): string {
  const n = openLessons(skill).length;
  if (!n) {
    if (skill.mini) return 'Mini-Skill geschafft';
    const cp = skillCompletionProgress(skill, aiAvailable);
    if (cp.openTests > 0) return cp.openTests === 1 ? 'Stufentest noch offen' : `${cp.openTests} Stufentests noch offen`;
    if (cp.openProjects > 0) return cp.openProjects === 1 ? 'Mini-Projekt noch offen' : `${cp.openProjects} Mini-Projekte noch offen`;
    return 'komplett abgeschlossen';
  }
  const min = n * minutesPerLesson(skill);
  const h = Math.round(min / 30) / 2;
  const t = min < 90 ? `${Math.max(5, Math.round(min / 5) * 5)} Min.` : `${Number.isInteger(h) ? h : `${Math.floor(h)},5`} Std.`;
  return `noch ca. ${t} · ${n} ${n === 1 ? 'Lektion' : 'Lektionen'}`;
}
/**
 * Spreads `count` lessons evenly over the days from `from` to `until` (both YYYY-MM-DD, until included),
 * at most `perDay` a day; if there are too few days, the last day gets the rest. Returns one day per lesson. Pure – tested.
 */
export function planLessons(count: number, from: string, until: string, perDay = 3): string[] {
  const day = (k: string) => new Date(k + 'T12:00:00').getTime();
  const key = (t: number) => {
    const d = new Date(t);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const days = Math.max(1, Math.round((day(until) - day(from)) / 86400000) + 1);
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    let d = Math.floor((i * days) / Math.max(1, count));
    // not more than perDay on one day: move on while there are days left
    while (d < days - 1 && out.filter((x) => x === key(day(from) + d * 86400000)).length >= perDay) d++;
    out.push(key(day(from) + d * 86400000));
  }
  return out;
}
/** Whether a stage's mini project still needs to be completed (not done and not skipped). Pure – tested. */
export function stageProjectPending(st: Stage, aiAvailable = false): boolean {
  if (st.projectSkipped || st.project?.done) return false;
  return Boolean(st.project) || aiAvailable;
}

/** Overall completion across lessons, stage tests, and unskipped mini projects. Pure – tested. */
export function skillCompletionProgress(
  skill: Skill,
  aiAvailable = false,
): { done: number; total: number; share: number; openTests: number; openProjects: number } {
  const lp = skillProgress(skill);
  if (skill.mini || !skill.stages.length) {
    return { done: lp.done, total: lp.total, share: lp.share, openTests: 0, openProjects: 0 };
  }
  const openTests = skill.stages.filter((st) => !st.passed).length;
  const openProjects = skill.stages.filter((st) => stageProjectPending(st, aiAvailable)).length;
  const testTotal = skill.stages.length;
  const testDone = testTotal - openTests;
  const projTotal = skill.stages.filter((st) => !st.projectSkipped && (Boolean(st.project) || aiAvailable)).length;
  const projDone = projTotal - openProjects;
  const done = lp.done + testDone + projDone;
  const total = lp.total + testTotal + projTotal;
  return { done, total, share: total ? done / total : lp.share, openTests, openProjects };
}

/** The whole skill is done: every stage test is passed and every active mini project is done or skipped. */
export const skillComplete = (skill: Skill, aiAvailable = false) =>
  skill.status === 'active' &&
  skill.stages.length > 0 &&
  (skill.mini
    ? skill.stages.every((st) => st.lessons.every(lessonDone))
    : skill.stages.every((st) => !!st.passed && !stageProjectPending(st, aiAvailable)));

// ---------- daily goal and streak ----------
export const GOALS = [
  { n: 3, label: 'Locker' },
  { n: 6, label: 'Normal', hint: '≈ 1 Lektion' },
  { n: 12, label: 'Intensiv' },
];
export const goalOf = (skill: Skill) => Math.max(1, skill.dailyGoal ?? 6);

/** Counts a task as solved today – only when it was not solved before (no double counting). */
export function recordSolved(skill: Skill, before: PracticeSet | undefined, i: number, patch: Partial<ProblemProgress>, now = Date.now()): Partial<Skill> {
  if (!patch.solved || !before || before.progress[i]?.solved) return {};
  const k = dayKey(now);
  return { activity: { ...(skill.activity ?? {}), [k]: (skill.activity?.[k] ?? 0) + 1 } };
}
export function skillToday(skill: Skill, now = Date.now()) {
  const goal = goalOf(skill);
  const done = skill.activity?.[dayKey(now)] ?? 0;
  return { done, goal, reached: done >= goal };
}
/**
 * Days in a row with the daily goal reached, with fair streak protection (Serienschutz):
 * tolerates at most 1 rest day per 7-day week whenever at least 2 consecutive goal days
 * were earned right before that rest day. Today counts once reached; before that the streak runs from yesterday.
 * Pure – tested.
 */
export function skillStreakInfo(skill: Skill, now = Date.now()): { streak: number; graceUsed: boolean } {
  const goal = goalOf(skill);
  const has = (t: number) => (skill.activity?.[dayKey(t)] ?? 0) >= goal;
  const prev = (t: number) => startOfDay(t - DAY / 2);
  const dayCache: number[] = [startOfDay(now)];
  const dayAt = (offset: number) => {
    while (dayCache.length <= offset) {
      dayCache.push(prev(dayCache[dayCache.length - 1]));
    }
    return dayCache[offset];
  };

  let offset = has(dayAt(0)) ? 0 : 1;
  let streak = 0;
  let graceUsed = false;
  let lastGraceOffset = -999;

  while (offset < 4000) {
    if (has(dayAt(offset))) {
      streak++;
      offset++;
      continue;
    }
    // Fair rest day (Serienschutz): max 1 gap of 1 day per 7-day window, earned by >= 2 consecutive days before it
    const canGrace = offset - lastGraceOffset >= 7 && has(dayAt(offset + 1)) && has(dayAt(offset + 2));
    if (canGrace) {
      if (offset <= 6) graceUsed = true;
      lastGraceOffset = offset;
      offset++;
      continue;
    }
    break;
  }

  return { streak, graceUsed };
}

/** Days in a row with the daily goal reached (includes fair 1-day-per-week streak protection). Pure – tested. */
export function skillStreak(skill: Skill, now = Date.now()): number {
  return skillStreakInfo(skill, now).streak;
}
export const bestStreakAll = (skills: Skill[], now = Date.now()) => skills.reduce((m, sk) => Math.max(m, skillStreak(sk, now)), 0);
/** Solved skill tasks per day over the last n days (all skills together, oldest first). */
export function skillDays(skills: Skill[], n: number, now = Date.now()) {
  const out: { t: number; tasks: number }[] = [];
  let t = startOfDay(now);
  for (let k = 0; k < n; k++) {
    out.unshift({ t, tasks: skills.reduce((a, sk) => a + (sk.activity?.[dayKey(t)] ?? 0), 0) });
    t = startOfDay(t - DAY / 2);
  }
  return out;
}

// ---------- competence map ----------
/** How well one task went: first try without help 1, guessed 0.55, with retries/hints less, solution shown 0.2, unsolved 0. */
export function taskScore(p: ProblemProgress): number {
  if (p.solved) {
    if (p.shown) return 0.2;
    if (p.guessed) return 0.55;
    if (p.tries <= 1 && !p.hints) return 1;
    if (p.hints) return 0.5;
    return 0.7;
  }
  return p.shown ? 0.2 : 0;
}
const attempted = (p?: ProblemProgress) => !!p && (p.tries > 0 || p.solved || p.shown);
/** Competence of a set from the tasks you tried. */
export function setCompetence(set?: PracticeSet): { share: number; attempted: number } {
  const tried = (set?.progress ?? []).filter(attempted);
  if (!tried.length) return { share: 0, attempted: 0 };
  return { share: tried.reduce((a, p) => a + taskScore(p), 0) / tried.length, attempted: tried.length };
}
export type CompetenceState = 'good' | 'ok' | 'weak' | 'new' | 'skipped';
export type CompetenceRow = { lesson: Lesson; share: number; state: CompetenceState };
export function competenceState(share: number): CompetenceState {
  return share >= 0.8 ? 'good' : share >= 0.55 ? 'ok' : 'weak';
}
/** Per stage, per lesson: how well it sits. A stage test you took is averaged in (it covers the whole stage). */
export function competenceMap(skill: Skill): { stage: Stage; rows: CompetenceRow[] }[] {
  return skill.stages.map((stage) => {
    const test = setCompetence(stage.test);
    return {
      stage,
      rows: stage.lessons.map((lesson): CompetenceRow => {
        if (lesson.known) return { lesson, share: 1, state: 'skipped' };
        const c = setCompetence(lesson.set);
        if (!c.attempted) return { lesson, share: 0, state: 'new' };
        const share = test.attempted ? (c.share * 2 + test.share) / 3 : c.share;
        return { lesson, share, state: competenceState(share) };
      }),
    };
  });
}
/** The weakest lessons you already tried (for a focused training), at most 3. */
export function weakLessons(skill: Skill, max = 3): Lesson[] {
  return competenceMap(skill)
    .flatMap((g) => g.rows)
    .filter((r) => r.state === 'weak' || r.state === 'ok')
    .sort((a, b) => a.share - b.share)
    .slice(0, max)
    .map((r) => r.lesson);
}

// ---------- ideas: what to learn ----------
/** Topics for the suggestions on the skills page (a different few every day). */
export const TOPIC_POOL = SKILL_IDEAS.map((x) => x.t);

/** Small skills for fun – learned in about 20 minutes, to broaden the horizon. */
export const MINI_POOL = MINI_IDEAS.map((x) => x.t);

/**
 * n topics from a pool, the same for the same seed (e.g. the day) and different for another;
 * topics the person already has (as skill titles or topics) are left out. Pure – tested.
 */
export function pickTopics(pool: readonly string[], n: number, seed: number, exclude: string[] = []): string[] {
  const has = new Set(exclude.map((x) => x.trim().toLowerCase()));
  const free = pool.filter((t) => !has.has(t.toLowerCase()));
  // a small seeded shuffle (mulberry32)
  let a = (seed >>> 0) || 1;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const list = [...free];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.slice(0, n);
}

/**
 * Block `page` of n topics from a fixed shuffled order (same seed = same order): each click on „Andere“
 * shows the next block, so topics only come back once all were shown. `prefer` topics come first
 * (each group shuffled on its own). Pure – tested.
 */
export function pageTopics(pool: readonly string[], n: number, seed: number, page: number, exclude: string[] = [], prefer: readonly string[] = []): string[] {
  const all = pickTopics(pool, pool.length, seed, exclude);
  const pref = new Set(prefer);
  const order = [...all.filter((t) => pref.has(t)), ...all.filter((t) => !pref.has(t))];
  if (order.length <= n) return order;
  const blocks = Math.ceil(order.length / n);
  const start = ((page % blocks) + blocks) % blocks * n;
  const out = order.slice(start, start + n);
  // the last block is filled up from the start
  return out.length < n ? [...out, ...order.slice(0, n - out.length)] : out;
}

/** Mini skills: engaging, curious, with real depth and aha moments – 3 lessons with 4 tasks. */
export const MINI_RULE = 'MINI-SKILL: Ein kompaktes Thema zum Horizont-Erweitern. Locker und neugierig machend, aber mit echter inhaltlicher Tiefe, Aha-Momenten und einem überraschenden Fakt. Kein Vorwissen nötig, nichts Trockenes, aber auch nichts Oberflächliches.';

/** One call: a mini skill with one stage of 3 short lessons – no questions, no placement test. Supports optional lecture/note material. */
export function miniPrompt(topic: string, level = '', material?: string): Prompt {
  const mat = material?.trim();
  return {
    system: `Du planst einen Mini-Skill: etwas Kleines, das man in etwa 20 Minuten durch eigenes Tun lernt – zum Spaß und um den Horizont zu erweitern. ${LANG_RULE}
${MINI_RULE}
${mat ? 'MATERIAL-BEZUG: Leite die 3 kompakten Lektionen direkt aus den Kernkonzepten des mitgegebenen Materials (Vorlesung/Notizen) ab, sodass man die Vorlesung in ~20 Minuten aktiv durchdringt.\n' : ''}"domain": math | java | law | music | language | software | general (Programmieren = java; konkrete Programme/Tools = software).
Format: {"title":"kurzer, einladender Name","domain":"…","approach":"2 Sätze: was man in 20 Minuten lernt und warum es Spaß macht","stages":[{"name":"Mini-Skill","goal":"was man danach kann","lessons":[{"title":"…","goal":"Lernziel in einem Satz"}]}]}
Genau 1 Stufe mit genau 3 Lektionen, vom Einfachsten zum kleinen Höhepunkt.
${JSON_ONLY}`,
    user: `Thema: ${topic}${level ? `\nBildungsniveau: ${level}` : ''}${mat ? `\n\nMATERIAL (Vorlesung / Notiz):\n${spreadClip(mat, 14000)}` : ''}`,
    maxTokens: 1500,
    json: true,
  };
}

/** What could come next after this skill: 3 ideas (for a mini skill first the topic as a real skill). */
export function nextSkillsPrompt(skill: Skill, existing: string[] = []): Prompt {
  return {
    system: `Du bist ein Lerncoach. Jemand hat einen Skill (fast) geschafft. Schlage genau 3 passende nächste Skills vor, die darauf aufbauen oder den Horizont sinnvoll erweitern. ${LANG_RULE}
${skill.mini ? 'Es war ein Mini-Skill: Der ERSTE Vorschlag ist dasselbe Thema als richtiger Skill zum Vertiefen ("mini": false), die beiden anderen sind verwandte Mini-Skills ("mini": true).' : 'Mische: 2 richtige Skills ("mini": false) und 1 überraschender Mini-Skill zum Spaß ("mini": true).'}
Nicht vorschlagen, was die Person schon hat.
Format: {"ideas":[{"title":"kurzer Name","why":"ein Satz, warum das gut passt","mini":false}]}
${JSON_ONLY}`,
    user: `Geschafft: ${skill.title} (${skill.domain})\nLektionen: ${skill.stages.flatMap((st) => st.lessons.map((l) => l.title)).join('; ')}${existing.length ? `\nHat schon: ${existing.join('; ')}` : ''}`,
    maxTokens: 800,
    json: true,
  };
}

export function parseNextIdeas(raw: unknown): NextIdea[] {
  const r = (raw ?? {}) as Record<string, unknown>;
  return (Array.isArray(r.ideas) ? r.ideas : [])
    .map((x) => {
      const o = (x ?? {}) as Record<string, unknown>;
      return { title: s(o.title, 80), why: s(o.why, 240), ...(o.mini === true ? { mini: true } : {}) };
    })
    .filter((x) => x.title)
    .slice(0, 3);
}

/** Spaced-review intervals (days) for completed lessons: 3 → 7 → 21 days. */
export const LESSON_REVIEW_DAYS = [3, 7, 21] as const;

export type LessonFreshnessState = 'none' | 'fresh' | 'fading' | 'due';
export type LessonFreshness = {
  state: LessonFreshnessState;
  due: boolean;
  daysSince: number;
  intervalDays: number;
  label: string;
};

/**
 * Computes spaced-review freshness of a completed lesson (intervals 3 → 7 → 21 days).
 * Pure – tested.
 */
export function lessonFreshness(lesson: Lesson, now = Date.now()): LessonFreshness {
  const stage = Math.max(0, Math.min(LESSON_REVIEW_DAYS.length - 1, lesson.reviewStage ?? 0));
  const intervalDays = LESSON_REVIEW_DAYS[stage];
  if (lesson.known || !lessonDone(lesson)) {
    return { state: 'none', due: false, daysSince: 0, intervalDays, label: '' };
  }
  const anchor = lesson.lastReviewedAt ?? lesson.doneAt;
  if (!anchor) {
    return { state: 'fresh', due: false, daysSince: 0, intervalDays, label: 'Frisch' };
  }
  const daysSince = Math.max(0, Math.floor((now - anchor) / DAY));
  if (daysSince >= intervalDays) {
    return { state: 'due', due: true, daysSince, intervalDays, label: 'Auffrischen' };
  }
  if (daysSince >= Math.max(1, Math.ceil(intervalDays * 0.65))) {
    return { state: 'fading', due: false, daysSince, intervalDays, label: 'Bald auffrischen' };
  }
  return { state: 'fresh', due: false, daysSince, intervalDays, label: 'Frisch' };
}

/** Updates a lesson's spaced-review metadata after a refresh/review session. Pure. */
export function markLessonReviewed(lesson: Lesson, now = Date.now()): Lesson {
  if (lesson.known || !lessonDone(lesson)) return lesson;
  const fr = lessonFreshness(lesson, now);
  const nextStage = fr.state === 'due' || fr.state === 'fading' ? Math.min(LESSON_REVIEW_DAYS.length - 1, (lesson.reviewStage ?? 0) + 1) : (lesson.reviewStage ?? 0);
  return {
    ...lesson,
    lastReviewedAt: now,
    reviewStage: nextStage,
  };
}

export type NextStep =
  | { kind: 'lesson'; stage: Stage; lesson: Lesson }
  | { kind: 'review'; reason: string; focusIds?: string[] }
  | { kind: 'weak'; lesson: Lesson; reason: string }
  | { kind: 'test'; stage: Stage; reason: string }
  | { kind: 'project'; stage: Stage; reason: string };

/**
 * The smart „Weiter“: what is best now. A short mixed review after every two new lessons (at most once a day),
 * a weak spot (below 50 %) that was not trained for two days, a pending mini project or ready stage test,
 * an offline freshness refresh when completed lessons fade past their 3→7→21 day interval,
 * otherwise the next new lesson. Pure – tested.
 */
export function nextStep(skill: Skill, now = Date.now()): NextStep | null {
  const DAY = 86_400_000;
  const all = skill.stages.flatMap((st) => st.lessons);
  const learned = all.filter((l) => !l.known && lessonDone(l));
  const fresh = learned.filter((l) => (l.doneAt ?? 0) > (skill.lastReviewAt ?? 0)).length;
  if (!skill.mini && learned.length >= 2 && fresh >= 2 && now - (skill.lastReviewAt ?? 0) > DAY) return { kind: 'review', reason: 'damit nichts vergessen wird' };
  const weak = competenceMap(skill)
    .flatMap((g) => g.rows)
    .filter((r) => r.state === 'weak' && r.share < 0.5 && lessonDone(r.lesson))
    .sort((a, b) => a.share - b.share)[0];
  if (weak && now - (skill.lastWeakAt ?? 0) > 2 * DAY) return { kind: 'weak', lesson: weak.lesson, reason: 'da bist du noch unsicher' };
  // a passed stage: apply it once in the mini project (suggested once, can be skipped)
  const proj = skill.mini ? undefined : skill.stages.find((st) => st.passed && !st.project?.done && !st.projectSkipped);
  if (proj) return { kind: 'project', stage: proj, reason: 'wende die Stufe einmal praktisch an' };
  // a stage whose lessons are all done: prompt the stage test
  const readyTest = skill.mini ? undefined : skill.stages.find((st) => stageReady(st) && !st.passed);
  if (readyTest) return { kind: 'test', stage: readyTest, reason: 'schließe diese Stufe mit der Prüfung ab' };
  // forgetting-curve offline refresh: completed lessons past their 3 → 7 → 21 day interval
  if (!skill.mini && now - (skill.lastReviewAt ?? 0) > 3 * DAY) {
    const dueLessons = learned
      .map((l) => ({ lesson: l, fr: lessonFreshness(l, now) }))
      .filter((x) => x.fr.due)
      .sort((a, b) => b.fr.daysSince - a.fr.daysSince);
    if (dueLessons.length > 0) {
      const top = dueLessons.slice(0, 3);
      return {
        kind: 'review',
        reason:
          top.length === 1
            ? `Auffrischung fällig: „${top[0].lesson.title}“ (vor ${top[0].fr.daysSince} Tagen)`
            : `Auffrischung fällig (${dueLessons.length} Lektionen gegen das Vergessen)`,
        focusIds: top.map((x) => x.lesson.id),
      };
    }
  }
  const next = nextLesson(skill);
  return next ? { kind: 'lesson', ...next } : null;
}

/** Show „Wie geht's weiter?“ once the skill is done or most of it (80 % of the lessons). */
export const wantsNextIdeas = (skill: Skill) => skill.status === 'active' && (skillComplete(skill) || skillProgress(skill).share >= 0.8);

// ---------- Skills 2.0: offline drills, Integrations & linked exams ----------

/** Effective target date: linked exam date takes precedence over manual `skill.targetDate`. Pure – tested. */
export function effectiveTargetDate(skill: Pick<Skill, 'targetDate' | 'examId'>, exams: { id: string; date: string }[] = []): string | undefined {
  if (skill.examId) {
    const ex = exams.find((e) => e.id === skill.examId);
    if (ex?.date) return ex.date;
  }
  return skill.targetDate;
}

export type SkillSortMode = 'recent' | 'progress' | 'due' | 'title';

/** Sorts a skill list while keeping pinned skills at the top. Pure – tested. */
export function sortSkills(
  list: Skill[],
  mode: SkillSortMode,
  exams: { id: string; date: string }[] = [],
  aiOk = false,
): Skill[] {
  return [...list].sort((a, b) => {
    const pinDiff = Number(!!b.pinned) - Number(!!a.pinned);
    if (pinDiff) return pinDiff;
    if (mode === 'title') return a.title.localeCompare(b.title, 'de');
    if (mode === 'progress') {
      const diff = skillCompletionProgress(b, aiOk).share - skillCompletionProgress(a, aiOk).share;
      if (Math.abs(diff) > 0.001) return diff;
    }
    if (mode === 'due') {
      const da = effectiveTargetDate(a, exams);
      const db = effectiveTargetDate(b, exams);
      if (da && db && da !== db) return da.localeCompare(db);
      if (da && !db) return -1;
      if (!da && db) return 1;
    }
    return b.updatedAt - a.updatedAt;
  });
}

/** Resets only faulty, helped, skipped or guessed core tasks in a set so cleanly solved ones stay done. Pure – tested. */
export function resetMistakeTasks(set: PracticeSet): { set: PracticeSet; resetCount: number } {
  let resetCount = 0;
  const progress = set.progress.map((p) => {
    if (p.extra || cleanSolve(p)) return p;
    resetCount++;
    return { tries: 0, hints: 0 };
  });
  return { set: { ...set, progress }, resetCount };
}

/**
 * Builds an offline review / mistake-drill set from existing lesson tasks – prioritizing guessed, unsolved/helped,
 * and older solved tasks while spreading across different lessons. Zero AI calls required. Pure – tested.
 */
export function buildOfflineReviewSet(
  skill: Skill,
  opts?: { focusIds?: string[]; count?: number; now?: number },
): { set: PracticeSet; focusTitles: string[] } | null {
  const now = opts?.now ?? Date.now();
  const limit = Math.max(1, opts?.count ?? 6);
  const focusSet = opts?.focusIds?.length ? new Set(opts.focusIds) : null;

  type Candidate = { lessonId: string; lessonTitle: string; task: Task; score: number };
  const pool: Candidate[] = [];
  const focusTitles: string[] = [];

  for (const st of skill.stages) {
    for (const l of st.lessons) {
      if (l.known || !l.set) continue;
      if (focusSet && !focusSet.has(l.id)) continue;
      if (focusSet) focusTitles.push(l.title);
      const tasks = taskList(l.set);
      const ageDays = l.doneAt ? Math.max(0, Math.floor((now - l.doneAt) / DAY)) : 0;
      const ageBonus = Math.min(30, ageDays * 2);
      for (let k = 0; k < tasks.length; k++) {
        const p = l.set.progress[k];
        if (p?.extra) continue;
        // Outside focused drills, include worked/done lessons; inside focus, include all core tasks
        if (!focusSet && !lessonDone(l) && !(p && (p.solved || p.tries > 0 || p.shown || p.dunno))) continue;
        let score = 10 + ageBonus;
        if (!p || !p.solved || p.shown || p.dunno) score += 100;
        else if (p.guessed) score += 85;
        else if (p.hints > 0 || p.tries > 1) score += 65;
        pool.push({ lessonId: l.id, lessonTitle: l.title, task: tasks[k], score });
      }
    }
  }

  if (!pool.length) return null;

  // Sort by priority descending, then interleave across lessons so not every task comes from one chapter
  pool.sort((a, b) => b.score - a.score);
  const picked: Candidate[] = [];
  const used = new Set<number>();
  const perLessonCount = new Map<string, number>();

  while (picked.length < limit && used.size < pool.length) {
    let bestIdx = -1;
    let bestEffective = -Infinity;
    for (let idx = 0; idx < pool.length; idx++) {
      if (used.has(idx)) continue;
      const c = pool[idx];
      const penalty = (perLessonCount.get(c.lessonId) ?? 0) * 18;
      const eff = c.score - penalty;
      if (eff > bestEffective) {
        bestEffective = eff;
        bestIdx = idx;
      }
    }
    if (bestIdx < 0) break;
    used.add(bestIdx);
    const chosen = pool[bestIdx];
    picked.push(chosen);
    perLessonCount.set(chosen.lessonId, (perLessonCount.get(chosen.lessonId) ?? 0) + 1);
  }

  const tasks = picked.map((p) => p.task);
  const set: PracticeSet = {
    id: newId(),
    createdAt: now,
    kind: skill.domain,
    topic: focusSet && focusTitles.length ? `Festigen: ${focusTitles.slice(0, 2).join(', ')}` : `Wiederholung · ${skill.title}`,
    intro: '',
    tasks,
    labs: [],
    checked: { at: now, fixed: 0, dropped: 0 },
    progress: tasks.map(() => ({ tries: 0, hints: 0 })),
  };
  return { set, focusTitles };
}

/** Extracts takeaways, pitfalls and quick checks from all lessons into deduplicated flashcards. Pure – tested. */
export function extractSkillFlashcards(skill: Skill): { front: string; back: string }[] {
  const seenFront = new Set<string>();
  const seenBack = new Set<string>();
  const cards: { front: string; back: string }[] = [];
  const push = (front: string, back: string, coreKey?: string) => {
    const f = front.trim();
    const b = back.trim();
    if (!f || !b) return;
    const fk = f.toLowerCase();
    const bk = (coreKey ?? b).trim().toLowerCase();
    if (seenFront.has(fk) || seenBack.has(bk)) return;
    seenFront.add(fk);
    seenBack.add(bk);
    cards.push({ front: f, back: b });
  };

  for (const st of skill.stages) {
    for (const l of st.lessons) {
      for (const b of l.set?.bites ?? []) {
        if (b.takeaway) {
          push(`Merksatz (${l.title}): ${b.title || l.title}`, b.takeaway + (b.pitfall ? `\n\nFalle: ${b.pitfall}` : ''), b.takeaway);
        } else if (b.pitfall) {
          push(`Typische Falle: ${b.title || l.title}`, b.pitfall);
        }
        const chk = b.check;
        if (chk) {
          if (chk.type === 'reveal') push(chk.q, chk.answer + (chk.why ? `\n\n${chk.why}` : ''));
          else if (chk.type === 'tf') push(`Stimmt oder Irrtum? ${chk.statement}`, (chk.answer ? 'Stimmt.' : 'Irrtum.') + (chk.why ? ` ${chk.why}` : ''));
          else if (chk.type === 'gap') push(`Lücke: ${chk.prompt}`, chk.answer[0] + (chk.why ? `\n\n${chk.why}` : ''));
          else if (chk.type === 'choice' && chk.options[chk.correct]) push(chk.q, chk.options[chk.correct] + (chk.why ? `\n\n${chk.why}` : ''));
        }
      }
    }
  }
  for (const r of collectSkillReferences(skill)) {
    if (r.kind === 'shortcut') {
      push(`Shortcut (${skill.title}): ${r.label}`, `${r.value}${r.note ? `\n\n${r.note}` : ''}`, `${r.kind}:${r.label}:${r.value}`);
    } else if (r.kind === 'command') {
      push(`Befehl / Aktion (${r.lessonTitle}): ${r.label}`, `${r.value}${r.note ? `\n\n${r.note}` : ''}`, `${r.kind}:${r.label}:${r.value}`);
    } else if (r.kind === 'panel' && r.note) {
      push(`Oberfläche (${skill.title}): Wofür ist „${r.label}“?`, r.note, `${r.kind}:${r.label}`);
    }
  }
  return cards;
}

export type SkillReferenceItem = {
  kind: 'shortcut' | 'command' | 'panel';
  label: string;
  value: string;
  macValue?: string;
  note?: string;
  lessonTitle: string;
  stageName: string;
};

/**
 * Extracts deduplicated shortcuts, commands, terminal solutions, and UI panel descriptions
 * across all unlocked lessons of a skill (Powers the Cheat-Sheet Compass). Pure – tested.
 */
export function collectSkillReferences(skill: Skill): SkillReferenceItem[] {
  const out: SkillReferenceItem[] = [];
  const seen = new Set<string>();
  const add = (item: SkillReferenceItem) => {
    const key = `${item.kind}|${item.label.trim().toLowerCase()}|${item.value.trim().toLowerCase()}`;
    if (!item.label.trim() || !item.value.trim() || seen.has(key)) return;
    seen.add(key);
    out.push(item);
  };

  for (const st of skill.stages) {
    for (const l of st.lessons) {
      const set = l.set;
      if (!set) continue;
      for (const cmd of set.commands ?? []) {
        add({
          kind: cmd.shortcut ? 'shortcut' : 'command',
          label: cmd.cmd,
          value: cmd.shortcut || cmd.where || cmd.cmd,
          note: [cmd.where && cmd.shortcut ? cmd.where : '', cmd.desc].filter(Boolean).join(' · ') || undefined,
          lessonTitle: l.title,
          stageName: st.name,
        });
      }
      for (const fig of set.figures ?? []) {
        if (fig.diagram.type === 'workspace') {
          for (const rg of fig.diagram.regions) {
            add({
              kind: 'panel',
              label: rg.label,
              value: fig.diagram.app || rg.area,
              note: rg.note || (rg.items?.length ? rg.items.join(', ') : undefined),
              lessonTitle: l.title,
              stageName: st.name,
            });
          }
        }
      }
      for (const t of taskList(set)) {
        if (t.type === 'shortcut') {
          if (t.mode === 'keys' && t.keys?.length) {
            add({
              kind: 'shortcut',
              label: t.prompt,
              value: t.keys.join(' + '),
              ...(t.macKeys?.length ? { macValue: t.macKeys.join(' + ') } : {}),
              note: t.context || t.explain,
              lessonTitle: l.title,
              stageName: st.name,
            });
          } else if (t.mode === 'palette' && t.command) {
            add({
              kind: 'command',
              label: t.prompt,
              value: `> ${t.command}`,
              note: t.context || t.explain,
              lessonTitle: l.title,
              stageName: st.name,
            });
          }
        } else if (t.type === 'terminal') {
          add({
            kind: 'command',
            label: t.prompt,
            value: t.solution,
            note: t.explain,
            lessonTitle: l.title,
            stageName: st.name,
          });
        } else if (t.type === 'hotspot' && t.diagram.type === 'workspace') {
          for (const rg of t.diagram.regions) {
            add({
              kind: 'panel',
              label: rg.label,
              value: t.diagram.app || rg.area,
              note: rg.note || (rg.items?.length ? rg.items.join(', ') : undefined),
              lessonTitle: l.title,
              stageName: st.name,
            });
          }
        }
      }
    }
  }
  for (const tour of skill.uiHotspots ?? []) {
    for (const rg of tour.regions ?? []) {
      add({
        kind: rg.shortcut ? 'shortcut' : 'panel',
        label: rg.label,
        value: rg.shortcut || tour.app || tour.title,
        note: rg.note,
        lessonTitle: tour.title,
        stageName: tour.app || 'Screenshot-Hotspots',
      });
    }
  }
  return out;
}

/** Builds clean structured Markdown from stage cheat sheets, lesson takeaways and personal notes. Pure – tested. */
export function buildSkillNotesMarkdown(skill: Skill): string {
  const parts: string[] = [`# ${skill.title}`, ''];
  if (skill.plan.approach) parts.push(skill.plan.approach, '');
  for (const st of skill.stages) {
    parts.push(`## ${st.name}`);
    if (st.goal) parts.push(`*${st.goal}*`);
    if (st.sheet?.trim()) parts.push('', st.sheet.trim());
    for (const l of st.lessons) {
      const takeaways = (l.set?.bites ?? []).map((b) => b.takeaway).filter(Boolean) as string[];
      const note = l.note?.trim();
      if (!takeaways.length && !note) continue;
      parts.push('', `### ${l.title}`);
      for (const tk of takeaways) parts.push(`- ${tk}`);
      if (note) parts.push('', `**Eigene Notiz:**`, note);
    }
    parts.push('');
  }
  return parts.join('\n').trim();
}

export type SkillHandbookEntry = {
  stageId: string;
  stageName: string;
  lessonId?: string;
  lessonTitle: string;
  summary?: string;
  takeaways: string[];
  pitfalls: string[];
  analogies: string[];
  vocab: { term: string; meaning: string }[];
  note?: string;
  sheet?: string;
};

export type WeakTaskSource = {
  stageId: string;
  lessonId: string;
  lessonTitle: string;
  taskIndex: number;
};

/** Collects tasks across all stages where the learner struggled, needed hints, guessed, or hasn't solved yet after trying. Pure – tested. */
export function collectWeakSkillTasks(skill: Skill): { tasks: Task[]; lessonTitles: string[]; sources: WeakTaskSource[] } {
  const tasks: Task[] = [];
  const sources: WeakTaskSource[] = [];
  const lessonSet = new Set<string>();
  for (const st of skill.stages) {
    for (const l of st.lessons) {
      const set = l.set;
      if (!set) continue;
      (set.tasks ?? []).forEach((task, idx) => {
        const p = set.progress[idx];
        if (!p) return;
        const struggled =
          (p.tries ?? 0) > 1 ||
          (p.hints ?? 0) > 0 ||
          Boolean(p.dunno) ||
          Boolean(p.shown) ||
          Boolean(p.guessed) ||
          (!p.solved && (p.tries ?? 0) > 0);
        if (struggled) {
          tasks.push(task);
          sources.push({ stageId: st.id, lessonId: l.id, lessonTitle: l.title, taskIndex: idx });
          lessonSet.add(l.title);
        }
      });
    }
  }
  return { tasks, lessonTitles: [...lessonSet], sources };
}

export type SkillDueSummary = {
  dueRefresh: number;
  weakCount: number;
  openCount: number;
  daysUntilExam: number | null;
  lessonsPerDay: number | null;
  nextLessonTitle?: string;
  dueLessonIds: string[];
};

/**
 * Summarizes what needs attention in a skill right now: due spaced-review lessons, weak tasks,
 * remaining open lessons, and daily pace toward a linked exam or target date. Zero AI calls. Pure – tested.
 */
export function skillDueSummary(
  skill: Skill,
  now = Date.now(),
  exams: { id: string; date: string }[] = [],
): SkillDueSummary {
  const dueEntries: { id: string; daysSince: number }[] = [];
  for (const st of skill.stages) {
    for (const l of st.lessons) {
      if (l.known || !lessonDone(l)) continue;
      const fr = lessonFreshness(l, now);
      if (fr.due) dueEntries.push({ id: l.id, daysSince: fr.daysSince });
    }
  }
  dueEntries.sort((a, b) => b.daysSince - a.daysSince);
  const dueLessonIds = dueEntries.map((d) => d.id);
  const weakCount = collectWeakSkillTasks(skill).tasks.length;
  const openCount = openLessons(skill).length;
  const next = nextLesson(skill);

  let daysUntilExam: number | null = null;
  const td = effectiveTargetDate(skill, exams);
  if (td && /^\d{4}-\d{2}-\d{2}$/.test(td)) {
    const targetMs = new Date(`${td}T12:00:00`).getTime();
    const todayMs = new Date(`${dayKey(now)}T12:00:00`).getTime();
    if (Number.isFinite(targetMs) && Number.isFinite(todayMs)) {
      daysUntilExam = Math.round((targetMs - todayMs) / DAY);
    }
  }

  let lessonsPerDay: number | null = null;
  if (daysUntilExam !== null && openCount > 0) {
    lessonsPerDay = daysUntilExam <= 0 ? openCount : Math.round((openCount / Math.max(1, daysUntilExam)) * 10) / 10;
  }

  return {
    dueRefresh: dueLessonIds.length,
    weakCount,
    openCount,
    daysUntilExam,
    lessonsPerDay,
    ...(next ? { nextLessonTitle: next.lesson.title } : {}),
    dueLessonIds,
  };
}

/**
 * Picks up to `max` (default 2) quick warmup tasks from due or fading completed lessons
 * (excluding the lesson about to be opened) via `lessonFreshness` + `buildOfflineReviewSet`.
 * Zero AI tokens. Pure – tested.
 */
export function buildWarmupTasks(
  skill: Skill,
  excludeLessonId: string,
  max = 2,
  now = Date.now(),
): { tasks: Task[]; sourceLessonIds: string[]; sourceTitles: string[] } {
  const limit = Math.max(1, Math.min(4, Math.round(max)));
  const candidates: { lesson: Lesson; rank: number; daysSince: number }[] = [];
  for (const st of skill.stages) {
    for (const l of st.lessons) {
      if (l.id === excludeLessonId || l.known || !l.set || !lessonDone(l)) continue;
      if (!taskList(l.set).length) continue;
      const fr = lessonFreshness(l, now);
      if (fr.state === 'due' || fr.state === 'fading') {
        candidates.push({ lesson: l, rank: fr.state === 'due' ? 2 : 1, daysSince: fr.daysSince });
      }
    }
  }
  if (!candidates.length) {
    return { tasks: [], sourceLessonIds: [], sourceTitles: [] };
  }
  candidates.sort((a, b) => b.rank - a.rank || b.daysSince - a.daysSince);
  const focusLessons = candidates.slice(0, Math.max(limit * 2, 4)).map((c) => c.lesson);
  const focusIds = focusLessons.map((l) => l.id);
  const built = buildOfflineReviewSet(skill, { focusIds, count: limit, now });
  if (!built) {
    return { tasks: [], sourceLessonIds: [], sourceTitles: [] };
  }
  const pickedTasks = taskList(built.set).slice(0, limit);
  const sourceLessonIds: string[] = [];
  const sourceTitles: string[] = [];
  const seenIds = new Set<string>();
  for (const t of pickedTasks) {
    const owner = focusLessons.find((l) => l.set && taskList(l.set).includes(t));
    if (owner && !seenIds.has(owner.id)) {
      seenIds.add(owner.id);
      sourceLessonIds.push(owner.id);
      sourceTitles.push(owner.title);
    }
  }
  if (!sourceLessonIds.length) {
    for (const l of focusLessons.slice(0, pickedTasks.length)) {
      sourceLessonIds.push(l.id);
      sourceTitles.push(l.title);
    }
  }
  return { tasks: pickedTasks, sourceLessonIds, sourceTitles };
}

/** Collects unlocked takeaways, pitfalls, analogies, vocab, lesson summaries, personal notes, and stage cheat sheets across a skill. Pure – tested. */
export function collectSkillHandbook(skill: Skill): SkillHandbookEntry[] {
  const out: SkillHandbookEntry[] = [];
  for (const st of skill.stages) {
    if (st.sheet?.trim()) {
      out.push({
        stageId: st.id,
        stageName: st.name,
        lessonTitle: `${st.name} · Spickzettel`,
        takeaways: [],
        pitfalls: [],
        analogies: [],
        vocab: [],
        sheet: st.sheet.trim(),
      });
    }
    for (const l of st.lessons) {
      const bites = l.set?.bites ?? [];
      const takeaways = bites.map((b) => b.takeaway).filter((x): x is string => Boolean(x && x.trim()));
      const pitfalls = bites.map((b) => b.pitfall).filter((x): x is string => Boolean(x && x.trim()));
      const analogies = bites.map((b) => b.analogy).filter((x): x is string => Boolean(x && x.trim()));
      const vocabSeen = new Set<string>();
      const vocab: { term: string; meaning: string }[] = [];
      const addVocab = (term?: string, meaning?: string) => {
        const t = term?.trim();
        const m = meaning?.trim();
        if (!t || !m) return;
        const k = t.toLowerCase();
        if (vocabSeen.has(k)) return;
        vocabSeen.add(k);
        vocab.push({ term: t, meaning: m });
      };
      for (const v of l.set?.vocab ?? []) addVocab(v.term, v.translation);
      for (const g of l.set?.glossary ?? []) addVocab(g.term, g.def);
      const summary = l.set?.intro?.trim() || undefined;
      const note = l.note?.trim() || undefined;
      if (!takeaways.length && !pitfalls.length && !analogies.length && !vocab.length && !note && !summary) continue;
      out.push({
        stageId: st.id,
        stageName: st.name,
        lessonId: l.id,
        lessonTitle: l.title,
        ...(summary ? { summary } : {}),
        takeaways,
        pitfalls,
        analogies,
        vocab,
        ...(note ? { note } : {}),
      });
    }
  }
  return out;
}
