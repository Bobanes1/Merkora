/**
 * Active task types for practice sets and skills: put in order, sort into groups, fill gaps, several right
 * answers, case studies (graded by the AI with a scheme) and music tasks. Merkora checks all of them itself
 * except free text. Pure – tested in scripts/test-srs.mts.
 */
import type { MusicSpec } from './music';
import { parseMusic } from './music';
import { diagramLabels, parseDiagram, upgradeSizedLayers, type Diagram } from './diagram';
import { compileExpr } from './plotExpr';
import { cellName, cellPos, evalSheet, extractFormulaRefs, isErr, sheetNumber, type CellValue } from './sheet';
import { isSpeechLang, type SpeechLang } from './speechLang';
import { resolveVisualPreset } from './visualPresets';
import type { TerminalCheck } from './linuxSim';
import { parseAnnotateMarkup, type AnnotateMode, type AnnotateTag } from './annotateTask';

export type OrderTask = { type: 'order'; prompt: string; items: string[]; hints: string[]; explain?: string };
export type ClassifyTask = { type: 'classify'; prompt: string; groups: string[]; items: { text: string; group: number }[]; hints: string[]; explain?: string };
export type ClozeTask = { type: 'cloze'; prompt: string; text: string; gaps: string[][]; hints: string[]; explain?: string; /** extra wrong words for the word bank */ distractors?: string[] };
export type MultiTask = { type: 'multi'; prompt: string; options: string[]; correct: number[]; hints: string[]; explain?: string };
export type CaseTask = {
  type: 'case';
  facts: string;
  question: string;
  rubric: { criterion: string; points: number }[];
  solution: string;
  hints: string[];
  /** Law: which legal system („Schweizer Recht“) and the relevant articles to look up (open book). */
  law?: string;
  norms?: string[];
};
export type MusicTask = { type: 'music'; prompt: string; music: MusicSpec; hints: string[]; explain?: string };
/** Guess a value with a slider; points by how close you are. */
export type EstimateTask = { type: 'estimate'; prompt: string; min: number; max: number; step: number; unit: string; answer: number; tolerance: number; hints: string[]; explain?: string };
/** A graphic with numbered covered labels: choose the right term for each number. */
export type LabelTask = { type: 'label'; prompt: string; diagram: Diagram; hide: number[]; labels: string[]; hints: string[]; explain?: string };
/** A small spreadsheet: fill the empty cells (numbers or formulas); checked by the computed values. */
export type SheetTask = { type: 'sheet'; prompt: string; rows: string[][]; expect: Record<string, string>; hints: string[]; explain?: string };
/** A branching story: choices with consequences; points per choice. */
export type ScenarioMeter = { id: string; label: string; init: number; min?: number; max?: number; unit?: string };
export type ScenarioNode = { id: string; text: string; choices: { text: string; next?: string; score: number; feedback: string; effects?: Record<string, number> }[] };
export type ScenarioTask = { type: 'scenario'; prompt: string; start: string; nodes: ScenarioNode[]; meters?: ScenarioMeter[]; hints: string[]; explain?: string };
/** A conversation with an AI character; graded with a scheme at the end. */
export type RoleplayTask = { type: 'roleplay'; prompt: string; scenario: string; persona: string; goal: string; opening: string; turns: number; rubric: { criterion: string; points: number }[]; solution: string; hints: string[] };
/** „Erklär es mir“ (Feynman): explain a concept in your own words; the AI checks the key points. */
export type ExplainTwist = 'taboo' | 'pitch' | 'devil' | 'eli5';
export type ExplainTask = {
  type: 'explain';
  prompt: string;
  concept: string;
  audience?: string;
  keyPoints: { criterion: string; points: number }[];
  solution: string;
  forbiddenWords?: string[];
  maxWords?: number;
  twist?: ExplainTwist;
  hints: string[];
};
/** „Finde den Fehler“ (Error Analysis): pick the faulty step/line and optionally explain or pick the fix. */
export type SpotErrorTask = {
  type: 'spotError';
  prompt: string;
  context?: string;
  steps: string[];
  errorIndex: number;
  fixes?: string[];
  correctFix?: number;
  hints: string[];
  explain?: string;
};
export type LangMode = 'sentence' | 'listen' | 'speak' | 'conjugate' | 'dialog' | 'pairs' | 'hearChoice';
export type LangPair = { term: string; match: string };
export type LangDialogTurn = {
  speaker: string;
  line: string;
  translation?: string;
  options?: string[];
  correct?: number;
  accept?: string[];
  replyHint?: string;
};
/** Dedicated language task: word-bank sentence building, listening, speaking, grammar-in-context, pairs matching, hear-and-choose, or guided dialog. */
export type LangTask = {
  type: 'lang';
  mode: LangMode;
  lang: SpeechLang;
  prompt: string;
  sentence?: string;
  translation?: string;
  glossary?: Record<string, string>;
  words?: string[];
  distractors?: string[];
  accept?: string[];
  cloze?: string;
  options?: string[];
  correct?: number;
  pairs?: { term: string; match: string }[];
  grammarNote?: string;
  turns?: LangDialogTurn[];
  hints: string[];
  explain?: string;
};
/** Click the matching panel/part directly inside an interactive SVG diagram. */
export type HotspotTask = {
  type: 'hotspot';
  prompt: string;
  diagram: Diagram;
  targetId: string;
  acceptIds?: string[];
  mode?: 'find' | 'bug' | 'path';
  targetPath?: string[];
  hideChips?: boolean;
  fixes?: string[];
  correctFix?: number;
  hints: string[];
  explain?: string;
};
/** Press a real keyboard shortcut (with OS adaptation) or pick a command in a Command Palette. */
export type ShortcutTask = {
  type: 'shortcut';
  mode: 'keys' | 'palette';
  prompt: string;
  keys?: string[];
  macKeys?: string[];
  altKeys?: string[][];
  command?: string;
  paletteOptions?: string[];
  context?: string;
  hints: string[];
  explain?: string;
};
/** Solve a task inside the offline Linux/Git sandbox and verify against terminal state checks. */
export type TerminalTask = {
  type: 'terminal';
  prompt: string;
  cwd?: string;
  files?: Record<string, string>;
  checks: TerminalCheck[];
  solution: string;
  hints: string[];
  explain?: string;
};
/** Interactive slider mission: tune formula variables until the live result enters the target zone. */
export type TuneVar = { name: string; label?: string; min: number; max: number; step?: number; init: number; unit?: string };
export type TuneGoal = { kind: 'target' | 'above' | 'below'; value: number; tolerance?: number; claim?: string };
export type TuneTask = {
  type: 'tune';
  prompt: string;
  expr: string;
  vars: TuneVar[];
  result: { label: string; unit?: string };
  plot?: { xVar: string; min?: number; max?: number };
  goal: TuneGoal;
  predictFirst?: { q: string; options: string[]; correct: number };
  hints?: string[];
  explain?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  afterBite?: number;
};
/** Step-by-step code trace oracle: predict the next executed line or variable value at checkpoints. */
export type TraceTaskStep = {
  line: number;
  vars: Record<string, string | number | boolean>;
  output?: string;
  note?: string;
};
export type TraceCheckpoint = {
  stepIndex: number;
  ask: 'nextLine' | 'varValue';
  varName?: string;
  expected: string;
  options?: string[];
};
export type TraceTask = {
  type: 'trace';
  prompt: string;
  lang?: string;
  code: string;
  steps: TraceTaskStep[];
  checkpoints: TraceCheckpoint[];
  hints?: string[];
  explain?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  afterBite?: number;
};
/** Counterexample hunt: find an input where buggyCode disagrees with solutionCode. */
export type BreakCodeTask = {
  type: 'breakCode';
  prompt: string;
  lang: 'javascript' | 'python';
  buggyCode: string;
  solutionCode: string;
  callTemplate: string;
  inputHint?: string;
  exampleInput?: string;
  hints?: string[];
  explain?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  afterBite?: number;
};
/** Interactive relationship board: connect nodes with typed directed arrows. */
export type ConnectNode = { id: string; label: string; role?: string };
export type ConnectEdgeKind = { id: string; label: string; tone?: string };
export type ConnectEdge = { from: string; to: string; kind: string };
export type ConnectTask = {
  type: 'connect';
  prompt: string;
  nodes: ConnectNode[];
  edgeKinds: ConnectEdgeKind[];
  expected: ConnectEdge[];
  hints?: string[];
  explain?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  afterBite?: number;
};
/** Text-Sezierer & Stil-Werkstatt: inline `[[passage|tagId]]` markup without brittle char indices. */
export type AnnotateTask = {
  type: 'annotate';
  mode: AnnotateMode;
  prompt: string;
  sourceTitle?: string;
  markup: string;
  tags: AnnotateTag[];
  hints: string[];
  explain?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  afterBite?: number;
};
export type ActiveTask =
  | OrderTask
  | ClassifyTask
  | ClozeTask
  | MultiTask
  | CaseTask
  | MusicTask
  | EstimateTask
  | LabelTask
  | SheetTask
  | ScenarioTask
  | RoleplayTask
  | ExplainTask
  | SpotErrorTask
  | LangTask
  | HotspotTask
  | ShortcutTask
  | TerminalTask
  | TuneTask
  | TraceTask
  | BreakCodeTask
  | ConnectTask
  | AnnotateTask;
export const ACTIVE_TYPES = [
  'order',
  'classify',
  'cloze',
  'multi',
  'case',
  'music',
  'estimate',
  'label',
  'sheet',
  'scenario',
  'roleplay',
  'explain',
  'spoterror',
  'spotError',
  'lang',
  'hotspot',
  'shortcut',
  'terminal',
  'tune',
  'trace',
  'breakcode',
  'breakCode',
  'connect',
  'annotate',
  'highlight',
  'markup',
];

const s = (v: unknown, max = 4000) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim().slice(0, max) : '');
const arr = (v: unknown, max = 12, len = 2000) => (Array.isArray(v) ? v : []).map((x) => s(x, len)).filter(Boolean).slice(0, max);

/** One active task from the AI's JSON; null if it is not usable. */
export function parseActive(raw: unknown): ActiveTask | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  const hints = arr(r.hints, 5);
  const explain = s(r.explain ?? r.explanation, 2000) || undefined;
  const prompt = s(r.prompt ?? r.problem ?? r.task, 3000);
  const rawDiff = String(r.difficulty ?? '').toLowerCase();
  const difficulty: 'easy' | 'medium' | 'hard' | undefined =
    rawDiff === 'easy' || rawDiff === 'medium' || rawDiff === 'hard' ? rawDiff : undefined;
  const rawAb = r.afterBite === undefined || r.afterBite === null || r.afterBite === '' ? NaN : Number(r.afterBite);
  const afterBite = Number.isInteger(rawAb) && rawAb >= 0 && rawAb < 6 ? rawAb : undefined;
  const meta = { ...(difficulty ? { difficulty } : {}), ...(afterBite !== undefined ? { afterBite } : {}) };
  switch (String(r.type ?? '').toLowerCase()) {
    case 'order': {
      let items = arr(r.items ?? r.steps, 10, 300);
      if (items.length < 3 || new Set(items).size !== items.length) return null;
      // Some AI models pre-shuffle `items` and emit a separate `correctOrder`/`order`/`solution`/`answer` array:
      // detect index permutations (0-based or 1-based) or string permutations and restore the true correct order.
      const ordRaw = r.correctOrder ?? r.order ?? r.solution ?? r.answer;
      if (Array.isArray(ordRaw) && ordRaw.length === items.length) {
        if (ordRaw.every((v) => typeof v === 'number' && Number.isInteger(v))) {
          const nums = ordRaw as number[];
          const zeroBased = nums.every((n) => n >= 0 && n < items.length) && new Set(nums).size === items.length;
          const oneBased = !zeroBased && nums.every((n) => n >= 1 && n <= items.length) && new Set(nums).size === items.length;
          if (zeroBased) items = nums.map((idx) => items[idx]);
          else if (oneBased) items = nums.map((idx) => items[idx - 1]);
        } else if (ordRaw.every((v) => typeof v === 'string')) {
          const strs = (ordRaw as string[]).map((v) => v.trim());
          const itemSet = new Set(items);
          if (new Set(strs).size === items.length && strs.every((v) => itemSet.has(v))) items = strs;
        }
      }
      return { type: 'order', prompt: prompt || 'Bringe in die richtige Reihenfolge.', items, hints, explain };
    }
    case 'classify': {
      const groups = arr(r.groups, 5, 80);
      const items = (Array.isArray(r.items) ? r.items : [])
        .map((it) => {
          const o = (it ?? {}) as Record<string, unknown>;
          const g = typeof o.group === 'number' ? o.group : groups.findIndex((x) => x.toLowerCase() === s(o.group).toLowerCase());
          return { text: s(o.text ?? o.item, 300), group: g };
        })
        .filter((it) => it.text && it.group >= 0 && it.group < groups.length)
        .slice(0, 12);
      return groups.length >= 2 && items.length >= 3 ? { type: 'classify', prompt: prompt || 'Ordne zu.', groups, items, hints, explain } : null;
    }
    case 'cloze': {
      const text = s(r.text, 4000);
      const gaps = (Array.isArray(r.gaps) ? r.gaps : []).map((g) => (Array.isArray(g) ? arr(g, 6, 120) : arr([g], 1, 120))).filter((g) => g.length);
      const marks = (text.match(/\{\{\d+\}\}/g) ?? []).length;
      const distractors = arr(r.distractors ?? r.wrong, 4, 120).filter((d) => !gaps.some((g) => g.some((a) => a.toLowerCase() === d.toLowerCase())));
      return text && gaps.length && marks === gaps.length ? { type: 'cloze', prompt: prompt || 'Fülle die Lücken.', text, gaps, hints, explain, ...(distractors.length ? { distractors } : {}) } : null;
    }
    case 'multi': {
      const options = arr(r.options, 8, 300);
      const correct = (Array.isArray(r.correct) ? r.correct : []).map(Number).filter((i) => Number.isInteger(i) && i >= 0 && i < options.length);
      return options.length >= 3 && correct.length ? { type: 'multi', prompt, options, correct: [...new Set(correct)].sort((a, b) => a - b), hints, explain } : null;
    }
    case 'case': {
      const facts = s(r.facts ?? r.sachverhalt, 6000);
      const question = s(r.question ?? r.task, 1500);
      const rubric = (Array.isArray(r.rubric) ? r.rubric : [])
        .map((c) => {
          const o = (c ?? {}) as Record<string, unknown>;
          const points = Math.round(Number(o.points ?? 1));
          return { criterion: s(o.criterion ?? o.name ?? c, 400), points: Number.isFinite(points) && points > 0 ? Math.min(points, 20) : 1 };
        })
        .filter((c) => c.criterion)
        .slice(0, 10);
      const law = s(r.law ?? r.rechtsordnung, 40);
      const norms = arr(r.norms ?? r.normen, 8, 300);
      return facts && question && rubric.length >= 2
        ? { type: 'case', facts, question, rubric, solution: s(r.solution, 8000), hints, ...(law ? { law } : {}), ...(norms.length ? { norms } : {}) }
        : null;
    }
    case 'explain': {
      const concept = s(r.concept ?? r.term ?? r.begriff, 200);
      const keyPoints = (Array.isArray(r.keyPoints ?? r.keypoints ?? r.rubric) ? ((r.keyPoints ?? r.keypoints ?? r.rubric) as unknown[]) : [])
        .map((c) => {
          const o = (c ?? {}) as Record<string, unknown>;
          const points = Math.round(Number(o.points ?? 2));
          return { criterion: s(typeof c === 'string' ? c : o.criterion ?? o.point ?? o.text, 300), points: Number.isFinite(points) && points > 0 ? Math.min(points, 10) : 2 };
        })
        .filter((c) => c.criterion)
        .slice(0, 6);
      const solution = s(r.solution ?? r.sample, 3000);
      const audience = s(r.audience, 120) || undefined;
      const forbiddenWords = [...new Set(arr(r.forbiddenWords ?? r.forbidden_words ?? r.tabooWords ?? r.taboo, 8, 40))];
      const rawMaxW = r.maxWords ?? r.max_words;
      const maxWordsNum = rawMaxW === undefined || rawMaxW === null || rawMaxW === '' ? NaN : Math.round(Number(rawMaxW));
      const maxWords = Number.isInteger(maxWordsNum) && maxWordsNum >= 10 && maxWordsNum <= 400 ? maxWordsNum : undefined;
      const rawTwist = String(r.twist ?? '').trim().toLowerCase();
      const twist: ExplainTwist | undefined =
        rawTwist === 'taboo' || rawTwist === 'pitch' || rawTwist === 'devil' || rawTwist === 'eli5' ? rawTwist : undefined;
      return concept && keyPoints.length >= 2 && solution
        ? {
            type: 'explain',
            prompt: prompt || `Erkläre „${concept}“ in eigenen Worten.`,
            concept,
            ...(audience ? { audience } : {}),
            keyPoints,
            solution,
            ...(forbiddenWords.length ? { forbiddenWords } : {}),
            ...(maxWords !== undefined ? { maxWords } : {}),
            ...(twist ? { twist } : {}),
            hints,
          }
        : null;
    }
    case 'music': {
      const music = parseMusic(r.music ?? r);
      return music ? { type: 'music', prompt: prompt || '', music, hints, explain } : null;
    }
    case 'estimate': {
      const n = (v: unknown) => {
        const x = Number(String(v ?? '').replace(',', '.'));
        return Number.isFinite(x) ? x : NaN;
      };
      const answer = n(r.answer), lo = n(r.min), hi = n(r.max);
      if (![answer, lo, hi].every(Number.isFinite) || lo >= hi || answer < lo || answer > hi || !prompt) return null;
      const span = hi - lo;
      const tol = n(r.tolerance);
      const step = n(r.step);
      return {
        type: 'estimate',
        prompt,
        min: lo,
        max: hi,
        step: Number.isFinite(step) && step > 0 && step <= span / 4 ? step : niceStep(span),
        unit: s(r.unit, 20),
        answer,
        tolerance: Number.isFinite(tol) && tol > 0 ? Math.min(tol, span / 4) : span / 20,
        hints,
        explain,
      };
    }
    case 'label': {
      const diagram = parseDiagram(r.diagram);
      if (!diagram) return null;
      const all = diagramLabels(diagram);
      const want = (Array.isArray(r.hide) ? r.hide : []).map(Number).filter((k) => Number.isInteger(k) && k >= 0 && k < all.length);
      const hide = [...new Set(want.length ? want : all.map((_, k) => k))].slice(0, 6);
      return hide.length >= 2 ? { type: 'label', prompt: prompt || 'Beschrifte die Grafik.', diagram, hide, labels: hide.map((k) => all[k]), hints, explain } : null;
    }
    case 'sheet': {
      const rows = (Array.isArray(r.rows) ? r.rows : []).slice(0, 10).map((row) => (Array.isArray(row) ? row : []).slice(0, 6).map((c) => s(c, 120)));
      const width = Math.max(0, ...rows.map((x) => x.length));
      rows.forEach((x) => {
        while (x.length < width) x.push('');
      });
      const expect: Record<string, string> = {};
      for (const [k, v] of Object.entries((r.expect ?? {}) as Record<string, unknown>)) {
        const pos = cellPos(k);
        if (pos && pos[0] < width && pos[1] < rows.length && s(v, 200)) expect[k.toUpperCase()] = s(v, 200);
      }
      if (!rows.length || !Object.keys(expect).length || !prompt) return null;
      // the cells to fill start empty; the expected solution must compute without errors
      for (const k of Object.keys(expect)) rows[cellPos(k)![1]][cellPos(k)![0]] = '';
      const solved = evalSheet(fillSheet(rows, expect));
      if (Object.keys(expect).some((k) => isErr(solved[cellPos(k)![1]][cellPos(k)![0]]))) return null;
      return { type: 'sheet', prompt, rows, expect, hints, explain };
    }
    case 'scenario': {
      const meterSeen = new Set<string>();
      const meters: ScenarioMeter[] = (Array.isArray(r.meters) ? r.meters : [])
        .slice(0, 5)
        .map((m): ScenarioMeter | null => {
          const o = (m ?? {}) as Record<string, unknown>;
          const id = s(o.id ?? o.name, 32);
          const label = s(o.label ?? o.name ?? o.id, 48);
          const init = Number(String(o.init ?? o.value ?? '').replace(',', '.'));
          if (!id || !label || !Number.isFinite(init) || meterSeen.has(id.toLowerCase())) return null;
          meterSeen.add(id.toLowerCase());
          const minRaw = o.min === undefined || o.min === null || o.min === '' ? NaN : Number(String(o.min).replace(',', '.'));
          const maxRaw = o.max === undefined || o.max === null || o.max === '' ? NaN : Number(String(o.max).replace(',', '.'));
          const hasMin = Number.isFinite(minRaw);
          const hasMax = Number.isFinite(maxRaw);
          const validRange = hasMin && hasMax ? minRaw < maxRaw : true;
          const clampedInit =
            validRange && hasMin && hasMax
              ? Math.min(maxRaw, Math.max(minRaw, init))
              : hasMin
                ? Math.max(minRaw, init)
                : hasMax
                  ? Math.min(maxRaw, init)
                  : init;
          const unit = s(o.unit, 16) || undefined;
          return {
            id,
            label,
            init: clampedInit,
            ...(validRange && hasMin ? { min: minRaw } : {}),
            ...(validRange && hasMax ? { max: maxRaw } : {}),
            ...(unit ? { unit } : {}),
          };
        })
        .filter((x): x is ScenarioMeter => !!x);
      const meterIdByLower = new Map(meters.map((m) => [m.id.toLowerCase(), m.id]));
      const nodes: ScenarioNode[] = (Array.isArray(r.nodes) ? r.nodes : [])
        .slice(0, 20)
        .map((x) => {
          const o = (x ?? {}) as Record<string, unknown>;
          return {
            id: s(o.id, 40),
            text: s(o.text, 1500),
            choices: (Array.isArray(o.choices) ? o.choices : [])
              .slice(0, 4)
              .map((c) => {
                const q = (c ?? {}) as Record<string, unknown>;
                const score = Math.round(Number(q.score ?? 0));
                const effects: Record<string, number> = {};
                if (q.effects && typeof q.effects === 'object' && !Array.isArray(q.effects)) {
                  for (const [ek, ev] of Object.entries(q.effects as Record<string, unknown>).slice(0, 6)) {
                    const key = s(ek, 32);
                    const delta = Number(String(ev ?? '').replace(',', '.'));
                    if (!key || !Number.isFinite(delta)) continue;
                    const canon = meterIdByLower.get(key.toLowerCase()) ?? (meters.length ? undefined : key);
                    if (canon) effects[canon] = delta;
                  }
                }
                return {
                  text: s(q.text, 300),
                  next: s(q.next, 40) || undefined,
                  score: Number.isFinite(score) ? Math.max(0, Math.min(2, score)) : 0,
                  feedback: s(q.feedback, 600),
                  ...(Object.keys(effects).length ? { effects } : {}),
                };
              })
              .filter((c) => c.text),
          };
        })
        .filter((n) => n.id && n.text);
      const start = s(r.start, 40) || nodes[0]?.id || '';
      const task: ScenarioTask = {
        type: 'scenario',
        prompt: prompt || 'Entscheide dich – jede Wahl hat Folgen.',
        start,
        nodes,
        ...(meters.length ? { meters } : {}),
        hints,
        explain,
      };
      return scenarioOk(task) ? task : null;
    }
    case 'roleplay': {
      const rubric = (Array.isArray(r.rubric) ? r.rubric : [])
        .map((c) => {
          const o = (c ?? {}) as Record<string, unknown>;
          const points = Math.round(Number(o.points ?? 1));
          return { criterion: s(o.criterion ?? o.name ?? c, 400), points: Number.isFinite(points) && points > 0 ? Math.min(points, 10) : 1 };
        })
        .filter((c) => c.criterion)
        .slice(0, 6);
      const scenario = s(r.scenario ?? r.facts, 2000);
      const persona = s(r.persona ?? r.role, 600);
      const goal = s(r.goal ?? r.question, 600);
      const opening = s(r.opening, 800);
      const turns = Math.round(Number(r.turns ?? 5));
      return scenario && persona && goal && opening && rubric.length >= 2
        ? { type: 'roleplay', prompt: prompt || 'Führe das Gespräch.', scenario, persona, goal, opening, turns: Number.isFinite(turns) ? Math.max(3, Math.min(8, turns)) : 5, rubric, solution: s(r.solution, 3000), hints }
        : null;
    }
    case 'spoterror':
    case 'spot_error':
    case 'finderror':
    case 'debug': {
      const steps = arr(r.steps ?? r.lines ?? r.items, 8, 400);
      const errorIndex = Math.round(Number(r.errorIndex ?? r.error_index ?? r.wrongIndex ?? r.bugLine));
      if (steps.length < 3 || !Number.isInteger(errorIndex) || errorIndex < 0 || errorIndex >= steps.length) return null;
      const context = s(r.context ?? r.problem, 1200) || undefined;
      const fixes = arr(r.fixes ?? r.reasons ?? r.options, 5, 300);
      const correctFix = Math.round(Number(r.correctFix ?? r.correct_fix ?? r.correct));
      const hasFixes = fixes.length >= 2 && Number.isInteger(correctFix) && correctFix >= 0 && correctFix < fixes.length;
      return {
        type: 'spotError',
        prompt: prompt || 'Finde den Fehler im Ablauf oder Code.',
        ...(context ? { context } : {}),
        steps,
        errorIndex,
        ...(hasFixes ? { fixes, correctFix } : {}),
        hints,
        explain,
      };
    }
    case 'lang':
    case 'language': {
      const rawMode = String(r.mode ?? 'sentence').trim().toLowerCase();
      const mode: LangMode =
        rawMode === 'listen' || rawMode === 'speak' || rawMode === 'conjugate' || rawMode === 'dialog' || rawMode === 'pairs'
          ? rawMode
          : rawMode === 'hearchoice' || rawMode === 'hear_choice' || rawMode === 'hear-choice'
            ? 'hearChoice'
            : 'sentence';
      const rawLang = String(r.lang ?? 'en').trim().toLowerCase().slice(0, 2);
      const lang: SpeechLang = isSpeechLang(rawLang) ? rawLang : 'en';
      const sentence = s(r.sentence ?? r.target ?? r.answer, 400) || undefined;
      const translation = s(r.translation ?? r.de, 400) || undefined;
      const words = arr(r.words, 16, 80);
      const distractors = arr(r.distractors, 4, 80);
      const accept = arr(r.accept, 8, 200);
      const cloze = s(r.cloze ?? r.text, 400) || undefined;
      const options = arr(r.options, 6, 160);
      const rawCorrect = r.correct === undefined || r.correct === null || r.correct === '' ? NaN : Number(r.correct);
      const correct =
        Number.isInteger(rawCorrect) && rawCorrect >= 0 && rawCorrect < options.length
          ? rawCorrect
          : undefined;
      const pairs: { term: string; match: string }[] = (Array.isArray(r.pairs) ? r.pairs : [])
        .map((p) => {
          const o = (p ?? {}) as Record<string, unknown>;
          const term = s(o.term ?? o.left ?? o.word, 160);
          const match = s(o.match ?? o.right ?? o.translation, 160);
          return term && match ? { term, match } : null;
        })
        .filter((x): x is { term: string; match: string } => !!x)
        .slice(0, 8);
      const grammarNote = s(r.grammarNote ?? r.rule, 240) || undefined;
      const glossaryRaw = r.glossary && typeof r.glossary === 'object' && !Array.isArray(r.glossary)
        ? Object.entries(r.glossary as Record<string, unknown>)
            .slice(0, 16)
            .map(([k, v]) => [s(k, 60), s(v, 140)] as const)
            .filter(([k, v]) => k && v)
        : [];
      const glossary = glossaryRaw.length ? Object.fromEntries(glossaryRaw) : undefined;
      const turns: LangDialogTurn[] = (Array.isArray(r.turns) ? r.turns : [])
        .map((t) => {
          const o = (t ?? {}) as Record<string, unknown>;
          const speaker = s(o.speaker, 50) || 'Partner';
          const line = s(o.line ?? o.text, 300);
          if (!line) return null;
          const opts = arr(o.options, 5, 180);
          const corrRaw = Number(o.correct);
          const acc = arr(o.accept, 6, 180);
          const tr = s(o.translation, 300) || undefined;
          const rh = s(o.replyHint, 160) || undefined;
          return {
            speaker,
            line,
            ...(tr ? { translation: tr } : {}),
            ...(opts.length >= 2 ? { options: opts, correct: Number.isInteger(corrRaw) && corrRaw >= 0 && corrRaw < opts.length ? corrRaw : 0 } : {}),
            ...(acc.length ? { accept: acc } : {}),
            ...(rh ? { replyHint: rh } : {}),
          } satisfies LangDialogTurn;
        })
        .filter((x): x is LangDialogTurn => !!x)
        .slice(0, 5);

      if (mode === 'sentence' && !sentence && words.length < 2) return null;
      if ((mode === 'listen' || mode === 'speak') && !sentence) return null;
      if (mode === 'conjugate' && (!cloze || (!accept.length && options.length < 2))) return null;
      if (mode === 'dialog' && !turns.length) return null;
      if (mode === 'pairs' && pairs.length < 3) return null;
      if (mode === 'hearChoice' && (!sentence || options.length < 2 || correct === undefined)) return null;

      return {
        type: 'lang',
        mode,
        lang,
        prompt:
          prompt ||
          (mode === 'listen'
            ? 'Höre genau zu und gib den Satz wieder.'
            : mode === 'speak'
              ? 'Sprich den Satz laut nach.'
              : mode === 'conjugate'
                ? 'Setze die passende Form ein.'
                : mode === 'dialog'
                  ? 'Antworte im Mini-Dialog.'
                  : mode === 'pairs'
                    ? 'Verbinde die passenden Wortpaare.'
                    : mode === 'hearChoice'
                      ? 'Höre genau zu und wähle die passende Bedeutung.'
                      : 'Baue den Satz in der richtigen Reihenfolge.'),
        ...(sentence ? { sentence } : {}),
        ...(translation ? { translation } : {}),
        ...(glossary ? { glossary } : {}),
        ...(words.length ? { words } : {}),
        ...(distractors.length ? { distractors } : {}),
        ...(accept.length ? { accept } : {}),
        ...(cloze ? { cloze } : {}),
        ...(options.length ? { options } : {}),
        ...(correct !== undefined ? { correct } : {}),
        ...(pairs.length ? { pairs } : {}),
        ...(grammarNote ? { grammarNote } : {}),
        ...(turns.length ? { turns } : {}),
        hints,
        explain,
      };
    }
    case 'hotspot':
    case 'clickspot': {
      const diagram = parseDiagram(r.diagram);
      if (!diagram) return null;
      const parts = diagramClickableParts(diagram);
      if (parts.length < 2) return null;
      const matchPart = (v: string) => {
        const needle = v.trim().toLowerCase();
        if (!needle) return undefined;
        return parts.find((pt) => pt.id.toLowerCase() === needle || pt.label.toLowerCase() === needle);
      };
      const rawMode = String(r.mode ?? '').trim().toLowerCase();
      const mode: 'find' | 'bug' | 'path' | undefined =
        rawMode === 'bug' || rawMode === 'path' || rawMode === 'find' ? rawMode : undefined;
      const targetPath = (Array.isArray(r.targetPath ?? r.path) ? ((r.targetPath ?? r.path) as unknown[]) : [])
        .map((x) => matchPart(s(x, 80))?.id)
        .filter((x): x is string => !!x)
        .slice(0, 10);
      const rawTarget = s(r.targetId ?? r.target ?? r.answer, 80);
      const target = matchPart(rawTarget);
      if (mode === 'path') {
        if (targetPath.length < 2) return null;
      } else if (!target) {
        return null;
      }
      const targetId = target?.id ?? targetPath[targetPath.length - 1];
      const acceptIds = (Array.isArray(r.acceptIds ?? r.accept) ? ((r.acceptIds ?? r.accept) as unknown[]) : [])
        .map((x) => matchPart(s(x, 80))?.id)
        .filter((x): x is string => !!x && x !== targetId);
      const hideChips = typeof r.hideChips === 'boolean' ? r.hideChips : undefined;
      const fixes = arr(r.fixes ?? r.reasons ?? r.options, 5, 300);
      const correctFix = Math.round(Number(r.correctFix ?? r.correct_fix ?? r.correct));
      const hasFixes = fixes.length >= 2 && Number.isInteger(correctFix) && correctFix >= 0 && correctFix < fixes.length;
      return {
        type: 'hotspot',
        prompt:
          prompt ||
          (mode === 'bug'
            ? 'Klicke das fehlerhafte Bauteil in der Grafik an.'
            : mode === 'path'
              ? 'Klicke die Stationen in der richtigen Reihenfolge in der Grafik an.'
              : 'Klicke auf den passenden Bereich in der Oberfläche.'),
        diagram,
        targetId,
        ...(acceptIds.length ? { acceptIds: [...new Set(acceptIds)] } : {}),
        ...(mode ? { mode } : {}),
        ...(targetPath.length >= 2 ? { targetPath } : {}),
        ...(hideChips !== undefined ? { hideChips } : {}),
        ...(hasFixes ? { fixes, correctFix } : {}),
        hints,
        explain,
      };
    }
    case 'shortcut':
    case 'hotkey':
    case 'palette': {
      const rawMode = String(r.mode ?? (r.type === 'palette' || r.command ? 'palette' : 'keys')).toLowerCase();
      const mode: 'keys' | 'palette' = rawMode === 'palette' || rawMode === 'command' ? 'palette' : 'keys';
      const context = s(r.context ?? r.app, 120) || undefined;
      if (mode === 'palette') {
        const command = s(r.command ?? r.answer, 140);
        if (!command) return null;
        const opts = arr(r.paletteOptions ?? r.options, 8, 140);
        if (!opts.some((o) => o.toLowerCase() === command.toLowerCase())) opts.unshift(command);
        const paletteOptions = [...new Set(opts)].slice(0, 8);
        if (paletteOptions.length < 2) return null;
        return {
          type: 'shortcut',
          mode: 'palette',
          prompt: prompt || 'Führe den passenden Befehl in der Command Palette aus.',
          command,
          paletteOptions,
          ...(context ? { context } : {}),
          hints,
          explain,
        };
      }
      const parseKeyList = (v: unknown): string[] => {
        if (Array.isArray(v)) return v.map((x) => s(x, 24)).filter(Boolean).slice(0, 5);
        if (typeof v === 'string') return v.split('+').map((x) => x.trim()).filter(Boolean).slice(0, 5);
        return [];
      };
      const keys = parseKeyList(r.keys ?? r.shortcut ?? r.answer);
      const macKeys = parseKeyList(r.macKeys);
      const altKeys = (Array.isArray(r.altKeys) ? r.altKeys : []).map(parseKeyList).filter((k) => k.length > 0).slice(0, 4);
      if (!keys.length) return null;
      return {
        type: 'shortcut',
        mode: 'keys',
        prompt: prompt || 'Drücke das passende Tastenkürzel.',
        keys,
        ...(macKeys.length ? { macKeys } : {}),
        ...(altKeys.length ? { altKeys } : {}),
        ...(context ? { context } : {}),
        hints,
        explain,
      };
    }
    case 'terminal':
    case 'shell':
    case 'cli': {
      const cwd = s(r.cwd, 120) || undefined;
      const files: Record<string, string> = {};
      if (r.files && typeof r.files === 'object' && !Array.isArray(r.files)) {
        for (const [k, v] of Object.entries(r.files as Record<string, unknown>).slice(0, 12)) {
          const fk = s(k, 120);
          if (fk) files[fk] = typeof v === 'string' ? v.slice(0, 4000) : String(v ?? '').slice(0, 4000);
        }
      }
      const checks: TerminalCheck[] = [];
      for (const rawC of Array.isArray(r.checks) ? (r.checks as unknown[]) : []) {
        const o = (rawC ?? {}) as Record<string, unknown>;
        const kind = String(o.kind ?? o.type ?? '').trim();
        const label = s(o.label, 120) || undefined;
        if (kind === 'fileExists' && s(o.path, 120)) checks.push({ kind: 'fileExists', path: s(o.path, 120), ...(label ? { label } : {}) });
        else if (kind === 'dirExists' && s(o.path, 120)) checks.push({ kind: 'dirExists', path: s(o.path, 120), ...(label ? { label } : {}) });
        else if (kind === 'fileContains' && s(o.path, 120) && s(o.text, 200)) checks.push({ kind: 'fileContains', path: s(o.path, 120), text: s(o.text, 200), ...(label ? { label } : {}) });
        else if (kind === 'cwdIs' && s(o.path, 120)) checks.push({ kind: 'cwdIs', path: s(o.path, 120), ...(label ? { label } : {}) });
        else if (kind === 'commandRan' && s(o.pattern ?? o.command, 120)) checks.push({ kind: 'commandRan', pattern: s(o.pattern ?? o.command, 120), ...(label ? { label } : {}) });
        else if (kind === 'outputContains' && s(o.text, 200)) checks.push({ kind: 'outputContains', text: s(o.text, 200), ...(label ? { label } : {}) });
      }
      const solution = s(r.solution ?? r.command ?? r.answer, 300);
      if (!checks.length && solution) checks.push({ kind: 'commandRan', pattern: solution });
      if (!prompt || !checks.length || !solution) return null;
      return {
        type: 'terminal',
        prompt,
        ...(cwd ? { cwd } : {}),
        ...(Object.keys(files).length ? { files } : {}),
        checks,
        solution,
        hints,
        explain,
      };
    }
    case 'tune': {
      const expr = s(r.expr ?? r.formula, 160);
      if (!expr) return null;
      const toNum = (v: unknown) => {
        if (v === undefined || v === null || v === '') return NaN;
        const x = Number(String(v).replace(',', '.'));
        return Number.isFinite(x) ? x : NaN;
      };
      const varSeen = new Set<string>();
      const vars: TuneVar[] = (Array.isArray(r.vars) ? r.vars : [])
        .slice(0, 5)
        .map((rawV): TuneVar | null => {
          const v = (rawV ?? {}) as Record<string, unknown>;
          const name = s(v.name, 12);
          if (!/^[A-Za-z][A-Za-z0-9_]{0,11}$/.test(name) || TUNE_FN_NAMES.has(name.toLowerCase()) || varSeen.has(name)) return null;
          const min = toNum(v.min);
          const max = toNum(v.max);
          if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return null;
          varSeen.add(name);
          const span = max - min;
          const stepRaw = toNum(v.step);
          const step = Number.isFinite(stepRaw) && stepRaw > 0 && stepRaw <= span ? stepRaw : niceStep(span);
          const initRaw = toNum(v.init ?? v.value);
          const init = Number.isFinite(initRaw) ? Math.min(max, Math.max(min, initRaw)) : (min + max) / 2;
          const label = s(v.label, 40) || undefined;
          const unit = s(v.unit, 16) || undefined;
          return { name, ...(label ? { label } : {}), min, max, step, init, ...(unit ? { unit } : {}) };
        })
        .filter((x): x is TuneVar => !!x);
      if (!vars.length) return null;
      const initVals = Object.fromEntries(vars.map((v) => [v.name, v.init]));
      if (evalTune({ expr, vars }, initVals) === null) return null;
      const resObj = (r.result ?? {}) as Record<string, unknown>;
      const resUnit = s(resObj.unit ?? r.unit, 16) || undefined;
      const result = { label: s(resObj.label ?? r.resultLabel, 40) || 'Ergebnis', ...(resUnit ? { unit: resUnit } : {}) };
      let plot: TuneTask['plot'] | undefined;
      if (typeof r.plot === 'string') {
        const xv = s(r.plot, 12);
        if (vars.some((v) => v.name === xv)) plot = { xVar: xv };
      } else if (r.plot && typeof r.plot === 'object') {
        const po = r.plot as Record<string, unknown>;
        const xv = s(po.xVar ?? po.var ?? po.x, 12);
        if (vars.some((v) => v.name === xv)) {
          const pMin = toNum(po.min);
          const pMax = toNum(po.max);
          const validBounds = Number.isFinite(pMin) && Number.isFinite(pMax) ? pMax > pMin : true;
          plot = {
            xVar: xv,
            ...(validBounds && Number.isFinite(pMin) ? { min: pMin } : {}),
            ...(validBounds && Number.isFinite(pMax) ? { max: pMax } : {}),
          };
        }
      }
      const g = (r.goal ?? {}) as Record<string, unknown>;
      const gVal = toNum(g.value);
      if (!Number.isFinite(gVal)) return null;
      const rawKind = String(g.kind ?? 'target').trim().toLowerCase();
      const kind: TuneGoal['kind'] =
        rawKind === 'above' || rawKind === 'gt' || rawKind === 'min'
          ? 'above'
          : rawKind === 'below' || rawKind === 'lt' || rawKind === 'max'
            ? 'below'
            : 'target';
      const gTol = toNum(g.tolerance);
      const tolerance =
        Number.isFinite(gTol) && gTol > 0
          ? gTol
          : kind === 'target'
            ? Math.max(0.05, Number((Math.abs(gVal) * 0.05).toPrecision(2)))
            : undefined;
      const claim = s(g.claim, 240) || undefined;
      const goal: TuneGoal = { kind, value: gVal, ...(tolerance !== undefined ? { tolerance } : {}), ...(claim ? { claim } : {}) };
      let predictFirst: TuneTask['predictFirst'] | undefined;
      if (r.predictFirst && typeof r.predictFirst === 'object') {
        const pf = r.predictFirst as Record<string, unknown>;
        const q = s(pf.q ?? pf.question, 300);
        const options = arr(pf.options, 4, 200);
        let correct = Number(pf.correct);
        if (!Number.isInteger(correct) && typeof pf.correct === 'string') correct = options.indexOf(pf.correct.trim());
        if (q && options.length >= 2 && Number.isInteger(correct) && correct >= 0 && correct < options.length) {
          predictFirst = { q, options, correct };
        }
      }
      return {
        type: 'tune',
        prompt: prompt || 'Stelle die Regler so ein, dass der Zielbereich getroffen wird.',
        expr,
        vars,
        result,
        ...(plot ? { plot } : {}),
        goal,
        ...(predictFirst ? { predictFirst } : {}),
        hints,
        explain,
        ...meta,
      };
    }
    case 'trace': {
      const code = s(r.code, 4000);
      if (!code) return null;
      const lineCount = code.split('\n').length;
      if (lineCount < 2) return null;
      const lang = s(r.lang ?? r.language, 24) || undefined;
      const steps: TraceTaskStep[] = (Array.isArray(r.steps) ? r.steps : [])
        .slice(0, 30)
        .map((rawS): TraceTaskStep | null => {
          const st = (rawS ?? {}) as Record<string, unknown>;
          const line = Math.round(Number(st.line));
          if (!Number.isInteger(line) || line < 1 || line > lineCount) return null;
          const vars: Record<string, string | number | boolean> = {};
          if (st.vars && typeof st.vars === 'object' && !Array.isArray(st.vars)) {
            for (const [k, v] of Object.entries(st.vars as Record<string, unknown>).slice(0, 10)) {
              const vk = s(k, 24);
              if (!vk) continue;
              if (typeof v === 'number' && Number.isFinite(v)) vars[vk] = v;
              else if (typeof v === 'boolean') vars[vk] = v;
              else if (typeof v === 'string') vars[vk] = v.slice(0, 80);
              else if (v !== undefined) vars[vk] = (JSON.stringify(v) ?? '').slice(0, 80);
            }
          }
          const output = s(st.output, 400) || undefined;
          const note = s(st.note, 300) || undefined;
          return { line, vars, ...(output ? { output } : {}), ...(note ? { note } : {}) };
        })
        .filter((x): x is TraceTaskStep => !!x);
      if (steps.length < 2) return null;
      const checkpoints: TraceCheckpoint[] = (Array.isArray(r.checkpoints) ? r.checkpoints : [])
        .slice(0, 8)
        .map((rawC): TraceCheckpoint | null => {
          const cp = (rawC ?? {}) as Record<string, unknown>;
          const stepIndex = Math.round(Number(cp.stepIndex ?? cp.step_index ?? cp.step));
          if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex >= steps.length) return null;
          const rawAsk = String(cp.ask ?? '').trim().toLowerCase();
          const ask: TraceCheckpoint['ask'] =
            rawAsk === 'nextline' || rawAsk === 'next_line' || rawAsk === 'line' ? 'nextLine' : 'varValue';
          const stepVars = steps[stepIndex].vars;
          const varName =
            ask === 'varValue'
              ? s(cp.varName ?? cp.var_name ?? cp.var, 30) || Object.keys(stepVars)[0] || undefined
              : undefined;
          let expected = s(cp.expected ?? cp.answer, 120);
          if (!expected) {
            if (ask === 'nextLine' && steps[stepIndex + 1]) expected = String(steps[stepIndex + 1].line);
            else if (ask === 'varValue' && varName && varName in stepVars) expected = String(stepVars[varName]);
          }
          if (!expected) return null;
          if (ask === 'varValue' && !varName) return null;
          let options = arr(cp.options, 6, 120);
          if (options.length >= 2) {
            if (!options.some((o) => o.toLowerCase() === expected.toLowerCase())) options = [expected, ...options].slice(0, 6);
          } else {
            options = [];
          }
          return {
            stepIndex,
            ask,
            ...(varName ? { varName } : {}),
            expected,
            ...(options.length >= 2 ? { options } : {}),
          };
        })
        .filter((x): x is TraceCheckpoint => !!x)
        .sort((a, b) => a.stepIndex - b.stepIndex);
      if (!checkpoints.length) return null;
      return {
        type: 'trace',
        prompt: prompt || 'Verfolge den Code Schritt für Schritt und sage die Checkpoints voraus.',
        ...(lang ? { lang } : {}),
        code,
        steps,
        checkpoints,
        hints,
        explain,
        ...meta,
      };
    }
    case 'breakcode':
    case 'break_code': {
      const rawLang = String(r.lang ?? r.language ?? 'javascript').trim().toLowerCase();
      const lang: 'javascript' | 'python' = /^(py|python)/.test(rawLang) ? 'python' : 'javascript';
      const buggyCode = s(r.buggyCode ?? r.buggy_code ?? r.buggy ?? r.code, 4000);
      const solutionCode = s(r.solutionCode ?? r.solution_code ?? r.solution, 4000);
      const callTemplate = s(r.callTemplate ?? r.call_template ?? r.call, 300);
      if (!buggyCode || !solutionCode || !callTemplate || buggyCode === solutionCode) return null;
      const inputHint = s(r.inputHint ?? r.input_hint, 200) || undefined;
      const exampleInput = s(r.exampleInput ?? r.example_input, 200) || undefined;
      return {
        type: 'breakCode',
        prompt: prompt || 'Finde eine Eingabe, bei der die Funktion ein falsches Ergebnis liefert.',
        lang,
        buggyCode,
        solutionCode,
        callTemplate,
        ...(inputHint ? { inputHint } : {}),
        ...(exampleInput ? { exampleInput } : {}),
        hints,
        explain,
        ...meta,
      };
    }
    case 'connect':
    case 'wiring': {
      const nodeSeen = new Set<string>();
      const nodes: ConnectNode[] = (Array.isArray(r.nodes) ? r.nodes : [])
        .slice(0, 10)
        .map((rawN): ConnectNode | null => {
          if (typeof rawN === 'string' || typeof rawN === 'number') {
            const label = s(rawN, 80);
            if (!label || nodeSeen.has(label.toLowerCase())) return null;
            nodeSeen.add(label.toLowerCase());
            return { id: label, label };
          }
          const o = (rawN ?? {}) as Record<string, unknown>;
          const id = s(o.id ?? o.label, 40);
          const label = s(o.label ?? o.id, 80);
          if (!id || !label || nodeSeen.has(id.toLowerCase())) return null;
          nodeSeen.add(id.toLowerCase());
          const role = s(o.role, 40) || undefined;
          return { id, label, ...(role ? { role } : {}) };
        })
        .filter((x): x is ConnectNode => !!x);
      if (nodes.length < 2) return null;
      const findNodeId = (v: string) => {
        const needle = v.trim().toLowerCase();
        if (!needle) return undefined;
        return nodes.find((n) => n.id.toLowerCase() === needle || n.label.toLowerCase() === needle)?.id;
      };
      const kindSeen = new Set<string>();
      const edgeKinds: ConnectEdgeKind[] = (Array.isArray(r.edgeKinds ?? r.edge_kinds ?? r.kinds) ? ((r.edgeKinds ?? r.edge_kinds ?? r.kinds) as unknown[]) : [])
        .slice(0, 5)
        .map((rawK): ConnectEdgeKind | null => {
          if (typeof rawK === 'string') {
            const label = s(rawK, 48);
            if (!label || kindSeen.has(label.toLowerCase())) return null;
            kindSeen.add(label.toLowerCase());
            return { id: label, label };
          }
          const o = (rawK ?? {}) as Record<string, unknown>;
          const id = s(o.id ?? o.label, 32);
          const label = s(o.label ?? o.id, 48);
          if (!id || !label || kindSeen.has(id.toLowerCase())) return null;
          kindSeen.add(id.toLowerCase());
          const tone = s(o.tone, 24) || undefined;
          return { id, label, ...(tone ? { tone } : {}) };
        })
        .filter((x): x is ConnectEdgeKind => !!x);
      const rawExpected = Array.isArray(r.expected ?? r.edges ?? r.links) ? ((r.expected ?? r.edges ?? r.links) as unknown[]) : [];
      if (!edgeKinds.length) {
        for (const rawE of rawExpected) {
          const o = (rawE ?? {}) as Record<string, unknown>;
          const k = s(o.kind ?? o.label, 32);
          if (k && !kindSeen.has(k.toLowerCase()) && edgeKinds.length < 5) {
            kindSeen.add(k.toLowerCase());
            edgeKinds.push({ id: k, label: k });
          }
        }
        if (!edgeKinds.length) edgeKinds.push({ id: 'link', label: 'Verbindung' });
      }
      const findKindId = (v: string) => {
        const needle = v.trim().toLowerCase();
        if (!needle) return edgeKinds.length === 1 ? edgeKinds[0].id : undefined;
        return edgeKinds.find((k) => k.id.toLowerCase() === needle || k.label.toLowerCase() === needle)?.id ?? (edgeKinds.length === 1 ? edgeKinds[0].id : undefined);
      };
      const edgeSeen = new Set<string>();
      const expected: ConnectEdge[] = rawExpected
        .slice(0, 15)
        .map((rawE): ConnectEdge | null => {
          const o = (rawE ?? {}) as Record<string, unknown>;
          const from = findNodeId(s(o.from, 80));
          const to = findNodeId(s(o.to, 80));
          const kind = findKindId(s(o.kind ?? o.label, 48));
          if (!from || !to || !kind || from === to) return null;
          const ek = `${from}|${to}|${kind}`;
          if (edgeSeen.has(ek)) return null;
          edgeSeen.add(ek);
          return { from, to, kind };
        })
        .filter((x): x is ConnectEdge => !!x);
      if (!expected.length) return null;
      return {
        type: 'connect',
        prompt: prompt || 'Verbinde die passenden Elemente mit der richtigen Beziehungsart.',
        nodes,
        edgeKinds,
        expected,
        hints,
        explain,
        ...meta,
      };
    }
    case 'annotate':
    case 'highlight':
    case 'markup': {
      const rawMode = String(r.mode ?? 'mark').trim().toLowerCase();
      const mode: AnnotateMode = rawMode === 'rewrite' || rawMode === 'style' || rawMode === 'stil' ? 'rewrite' : 'mark';
      const markup = s(r.markup ?? r.text ?? r.passage, 5000);
      if (!markup) return null;
      const sourceTitle = s(r.sourceTitle ?? r.source_title ?? r.source, 120) || undefined;
      const tagSeen = new Set<string>();
      const tags: AnnotateTag[] = (Array.isArray(r.tags) ? r.tags : [])
        .slice(0, 8)
        .map((rawT): AnnotateTag | null => {
          if (typeof rawT === 'string') {
            const id = s(rawT, 40);
            if (!id || tagSeen.has(id.toLowerCase())) return null;
            tagSeen.add(id.toLowerCase());
            return { id, label: id };
          }
          const o = (rawT ?? {}) as Record<string, unknown>;
          const id = s(o.id ?? o.tag ?? o.label, 40);
          const label = s(o.label ?? o.name ?? o.id, 60);
          if (!id || !label || tagSeen.has(id.toLowerCase())) return null;
          tagSeen.add(id.toLowerCase());
          const color = s(o.color, 20) || undefined;
          return { id, label, ...(color ? { color } : {}) };
        })
        .filter((x): x is AnnotateTag => !!x);
      const parsed = parseAnnotateMarkup(markup, tags, mode);
      if (parsed.spans.length < 1) return null;
      return {
        type: 'annotate',
        mode,
        prompt:
          prompt ||
          (mode === 'rewrite'
            ? 'Verbessere die markierten Textstellen stilistisch.'
            : 'Markiere die passenden Textstellen mit den richtigen Kategorien.'),
        ...(sourceTitle ? { sourceTitle } : {}),
        markup,
        tags: parsed.tags,
        hints,
        explain,
        ...meta,
      };
    }
  }
  return null;
}


/** A pleasant slider step for a range (…, 0.1, 0.5, 1, 5, 10, …) – about 100–200 steps. */
export function niceStep(span: number): number {
  const raw = span / 150;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const m of [1, 2, 5, 10]) if (raw <= m * pow) return m * pow;
  return 10 * pow;
}

// ---------- tune & connect helpers ----------
const TUNE_FN_NAMES = new Set(['sin', 'cos', 'tan', 'exp', 'ln', 'log', 'sqrt', 'abs', 'pi', 'e', 'min', 'max', 'asin', 'acos', 'atan']);

/** Substitutes TuneTask variables into `expr` (optionally leaving `plotVar` as `(x)`). Pure – tested. */
export function tuneWith(task: Pick<TuneTask, 'expr' | 'vars'>, values: Record<string, number>, plotVar?: string): string {
  const known = new Map(task.vars.map((v) => [v.name, v]));
  return task.expr.replace(/\b[A-Za-z][A-Za-z0-9_]*\b/g, (w) =>
    !known.has(w) ? w : w === plotVar ? '(x)' : `(${values[w] ?? known.get(w)!.init})`,
  );
}

/** Evaluates a TuneTask formula for the given variable values. Pure – tested. */
export function evalTune(task: Pick<TuneTask, 'expr' | 'vars'>, values: Record<string, number>): number | null {
  const fn = compileExpr(tuneWith(task, values));
  const v = fn ? fn(0) : NaN;
  return Number.isFinite(v) ? v : null;
}

/** Checks whether the current slider values satisfy the TuneTask goal zone. Pure – tested. */
export function checkTune(task: TuneTask, values: Record<string, number>): boolean {
  const v = evalTune(task, values);
  if (v === null) return false;
  if (task.goal.kind === 'above') return v >= task.goal.value - 1e-9;
  if (task.goal.kind === 'below') return v <= task.goal.value + 1e-9;
  const tol = task.goal.tolerance ?? Math.max(0.05, Math.abs(task.goal.value) * 0.05);
  return Math.abs(v - task.goal.value) <= tol + 1e-9;
}

/** Checks ConnectTask edges deterministically against `expected`. Pure – tested. */
export function checkConnect(task: ConnectTask, given: ConnectEdge[]) {
  const key = (e: ConnectEdge) => `${e.from}|${e.to}|${e.kind}`;
  const want = new Set(task.expected.map(key));
  const got = new Set(given.map(key));
  const ok = given.filter((e) => want.has(key(e)));
  const wrong = given.filter((e) => !want.has(key(e)));
  const missing = task.expected.filter((e) => !got.has(key(e)));
  return { right: wrong.length === 0 && missing.length === 0 && ok.length === want.size, ok, wrong, missing };
}

// ---------- hotspot & diagram parts ----------
/** Extracts clickable parts from interactive diagrams (`workspace`, `preset`, `illustration`, `segments`, `memory`, `layers`, `scene`, `callout`, `flow`, `cycle`, `forces`, `model`). Pure – tested. */
export function diagramClickableParts(d: Diagram): { id: string; label: string; note?: string }[] {
  if (d.type === 'workspace') {
    return d.regions.map((rg) => ({ id: rg.id, label: rg.label, ...(rg.note ? { note: rg.note } : {}) }));
  }
  if (d.type === 'preset') {
    const pr = resolveVisualPreset(d.preset);
    return pr ? pr.parts.map((pt) => ({ id: pt.id, label: pt.label, ...(pt.note ? { note: d.notes?.[pt.id] ?? pt.note } : {}) })) : [];
  }
  if (d.type === 'illustration') {
    return (d.parts ?? []).map((pt) => ({ id: pt.id, label: pt.label, ...(pt.note ? { note: pt.note } : {}) }));
  }
  if (d.type === 'segments') {
    return d.segments.map((sg) => {
      const note = sg.note ?? (sg.range ? `${sg.range} · ${sg.size}${d.unit ? ` ${d.unit}` : ''}` : undefined);
      return { id: sg.id, label: sg.label, ...(note ? { note } : {}) };
    });
  }
  if (d.type === 'memory') {
    return d.cells.map((c, idx) => ({
      id: c.id,
      label: c.label ? `${c.label} [${c.index ?? idx}]` : `[${c.index ?? idx}] = ${c.value}`,
      ...(c.note ? { note: c.note } : {}),
    }));
  }
  if (d.type === 'piano') {
    const seen = new Set<string>();
    const all = [...d.highlight, ...(d.states?.flatMap((st) => st.highlight) ?? [])];
    return all
      .filter((h) => {
        if (seen.has(h.note)) return false;
        seen.add(h.note);
        return true;
      })
      .map((h) => ({
        id: h.note,
        label: h.label ? `${h.label} (${h.note})` : h.note,
        ...(h.noteText ? { note: h.noteText } : {}),
      }));
  }
  if (d.type === 'layers') {
    const up = upgradeSizedLayers(d);
    if (up) return diagramClickableParts(up);
    return d.layers.map((l, idx) => ({ id: `layer-${idx}`, label: l.label, ...(l.note ? { note: l.note } : {}) }));
  }
  if (d.type === 'scene') {
    return d.actors.map((a) => ({ id: a.id, label: a.label, ...(a.sub ? { note: a.sub } : {}) }));
  }
  if (d.type === 'callout') {
    return d.parts.map((pt, idx) => ({ id: `part-${idx}`, label: pt.label, ...(pt.note ? { note: pt.note } : {}) }));
  }
  if (d.type === 'flow' || d.type === 'cycle') {
    return d.steps.map((st, idx) => ({ id: `step-${idx}`, label: st }));
  }
  if (d.type === 'forces') {
    const counts = new Map<string, number>();
    for (const v of d.vectors) counts.set(v.dir, (counts.get(v.dir) ?? 0) + 1);
    return d.vectors.map((v, idx) => ({
      id: (counts.get(v.dir) ?? 0) > 1 ? `${v.dir}-${idx}` : v.dir,
      label: v.label,
      ...(v.note ? { note: v.note } : {}),
    }));
  }
  if (d.type === 'model') {
    return d.nodes.map((node, idx) => ({ id: `node-${idx}`, label: node }));
  }
  return [];
}

/** Checks whether the picked diagram region id matches `targetId` or `acceptIds`. Pure – tested. */
export function checkHotspot(task: HotspotTask, pickedId: string): boolean {
  const clean = pickedId.trim().toLowerCase();
  if (!clean) return false;
  if (clean === task.targetId.toLowerCase()) return true;
  return (task.acceptIds ?? []).some((id) => id.toLowerCase() === clean);
}

// ---------- shortcuts & command palette ----------
const MOD_ORDER = ['Ctrl', 'Cmd', 'Alt', 'Shift'] as const;

export function normalizeKeyToken(raw: string): string {
  const t = raw.trim();
  if (!t) return '';
  const low = t.toLowerCase();
  if (['ctrl', 'control', 'strg', '⌃'].includes(low)) return 'Ctrl';
  if (['cmd', 'meta', 'command', 'super', 'win', '⌘'].includes(low)) return 'Cmd';
  if (['alt', 'option', 'opt', '⌥'].includes(low)) return 'Alt';
  if (['shift', 'umschalt', '⇧'].includes(low)) return 'Shift';
  if (['enter', 'return', '↵'].includes(low)) return 'Enter';
  if (['escape', 'esc'].includes(low)) return 'Esc';
  if ([' ', 'space', 'leertaste', 'spacebar'].includes(low)) return 'Space';
  if (['tab', '⇥'].includes(low)) return 'Tab';
  if (['backspace', 'rueck', '⌫'].includes(low)) return 'Backspace';
  if (['delete', 'del', 'entf'].includes(low)) return 'Del';
  if (['arrowup', 'up', 'hoch'].includes(low)) return '↑';
  if (['arrowdown', 'down', 'runter'].includes(low)) return '↓';
  if (['arrowleft', 'left', 'links'].includes(low)) return '←';
  if (['arrowright', 'right', 'rechts'].includes(low)) return '→';
  if (/^f\d{1,2}$/i.test(t)) return t.toUpperCase();
  if (t.length === 1) return t.toUpperCase();
  return t[0].toUpperCase() + t.slice(1);
}

/** Canonicalizes a key combination (`Ctrl + Alt + Shift + Key`) so order and casing never matter. Pure – tested. */
export function normalizeShortcut(keys: string[]): string {
  const normList = [...new Set(keys.map(normalizeKeyToken).filter(Boolean))];
  const mods = MOD_ORDER.filter((m) => normList.includes(m));
  const rest = normList.filter((k) => !(MOD_ORDER as readonly string[]).includes(k));
  return [...mods, ...rest].join('+');
}

/** Formats a normalized key token for Windows/Linux (`Strg`) vs macOS (`⌘`). Pure – tested. */
export function formatShortcutKey(token: string, mac: boolean): string {
  const k = normalizeKeyToken(token);
  if (k === 'Ctrl') return mac ? '⌃' : 'Strg';
  if (k === 'Cmd') return mac ? '⌘' : 'Win';
  if (k === 'Alt') return mac ? '⌥' : 'Alt';
  if (k === 'Shift') return mac ? '⇧' : 'Shift';
  if (k === 'Space') return mac ? 'Space' : 'Leertaste';
  return k;
}

/** Checks a `ShortcutTask` answer (Win/Linux vs macOS equivalence when `macKeys` is omitted). Pure – tested. */
export function checkShortcut(task: ShortcutTask, input: string[] | string, mac: boolean): boolean {
  if (task.mode === 'palette') {
    const given = (Array.isArray(input) ? input.join(' ') : input).trim().toLowerCase();
    return !!given && given === (task.command ?? '').trim().toLowerCase();
  }
  const givenArr = Array.isArray(input) ? input : String(input).split('+');
  const givenNorm = normalizeShortcut(givenArr);
  if (!givenNorm) return false;
  const targets: string[][] = [
    ...(task.keys?.length ? [task.keys] : []),
    ...(task.macKeys?.length ? [task.macKeys] : []),
    ...(task.altKeys ?? []),
  ];
  for (const tgt of targets) {
    if (normalizeShortcut(tgt) === givenNorm) return true;
    // Allow Ctrl ↔ Cmd equivalence when OS-specific macKeys aren't explicitly provided (or on Mac)
    if (mac && !task.macKeys?.length) {
      const swapped = tgt.map((k) => (normalizeKeyToken(k) === 'Ctrl' ? 'Cmd' : k));
      if (normalizeShortcut(swapped) === givenNorm) return true;
    }
    if (!mac && !task.macKeys?.length) {
      const swapped = tgt.map((k) => (normalizeKeyToken(k) === 'Cmd' ? 'Ctrl' : k));
      if (normalizeShortcut(swapped) === givenNorm) return true;
    }
  }
  return false;
}

// ---------- estimate ----------
export function checkEstimate(task: EstimateTask, value: number): 'right' | 'close' | 'far' {
  const d = Math.abs(value - task.answer);
  return d <= task.tolerance + 1e-9 ? 'right' : d <= 3 * task.tolerance ? 'close' : 'far';
}

// ---------- label ----------
export function checkLabels(task: LabelTask, given: string[]) {
  const places = task.labels.map((l, i) => !!given[i] && norm(given[i]) === norm(l));
  return { right: places.every(Boolean), places };
}

// ---------- sheet ----------
/** The rows with the given entries put into their cells. */
export function fillSheet(rows: string[][], entries: Record<string, string>): string[][] {
  const out = rows.map((r) => [...r]);
  for (const [k, v] of Object.entries(entries)) {
    const pos = cellPos(k);
    if (pos && out[pos[1]] && pos[0] < out[pos[1]].length) out[pos[1]][pos[0]] = v;
  }
  return out;
}
const sameValue = (a: CellValue, b: CellValue) =>
  typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= Math.max(1e-6, Math.abs(b) * 1e-6) : !isErr(a) && !isErr(b) && norm(String(a)) === norm(String(b));
export const SHEET_CHEAT_HINT =
  'Fast! Dein Ergebnis stimmt zwar für diese Zahlen, aber deine Formel rechnet bei geänderten Eingabewerten nicht dynamisch mit (Schummel-Check). Nutze echte Zellbezüge statt fester Zahlen!';

/** Collects all non-formula numeric input cells (outside `expect`) transitively referenced by `startFormula`. */
function collectReferencedInputCells(
  rows: string[][],
  expect: Record<string, string>,
  startFormula: string,
): string[] {
  const expectSet = new Set(Object.keys(expect).map((k) => k.toUpperCase()));
  const seen = new Set<string>();
  const inputs: string[] = [];
  const queue = extractFormulaRefs(startFormula);

  while (queue.length) {
    const ref = queue.shift()!.toUpperCase();
    if (seen.has(ref)) continue;
    seen.add(ref);
    const pos = cellPos(ref);
    if (!pos) continue;
    const [c, r] = pos;
    const raw = (expectSet.has(ref) ? expect[ref] : rows[r]?.[c]) ?? '';
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith('=')) {
      for (const next of extractFormulaRefs(trimmed)) {
        if (!seen.has(next.toUpperCase())) queue.push(next.toUpperCase());
      }
    } else if (!expectSet.has(ref) && sheetNumber(trimmed) !== null) {
      inputs.push(cellName(c, r));
    }
  }
  return inputs;
}

/** Perturbs a numeric raw cell string gently (+11%..+23%, keeping percentages safe and non-zero). */
function perturbCellRaw(raw: string, idx: number): string {
  const trimmed = raw.trim();
  const n = sheetNumber(trimmed);
  if (n === null) return raw;
  if (trimmed.endsWith('%')) {
    const pct = n * 100;
    const nextPct = pct === 0 ? 5 + (idx % 3) : Number((pct + 2.5 + (idx % 4) * 0.7).toFixed(4));
    return `${nextPct}%`;
  }
  if (n === 0) return String(Number((1.37 + (idx % 5) * 0.23).toFixed(4)));
  const factor = 1.11 + (idx % 5) * 0.03;
  return String(Number((n * factor).toPrecision(8)));
}

/** Per cell to fill: does what you typed compute to the same value as the solution AND stay dynamic under What-If perturbation? */
export function checkSheet(task: SheetTask, given: Record<string, string>) {
  const mine = evalSheet(fillSheet(task.rows, given));
  const want = evalSheet(fillSheet(task.rows, task.expect));
  const cells: Record<string, boolean> = {};
  const cheated: Record<string, boolean> = {};

  for (const k of Object.keys(task.expect)) {
    const [c, r] = cellPos(k)!;
    const userRaw = (given[k] ?? '').trim();
    const expRaw = (task.expect[k] ?? '').trim();
    const valueMatches = !!userRaw && sameValue(mine[r][c], want[r][c]);
    let isCheat = false;

    if (valueMatches && expRaw.startsWith('=')) {
      if (!userRaw.startsWith('=')) {
        isCheat = true;
      } else {
        const inputRefs = collectReferencedInputCells(task.rows, task.expect, expRaw);
        if (inputRefs.length > 0) {
          const perturbedRows = task.rows.map((row) => [...row]);
          inputRefs.forEach((ref, idx) => {
            const pos = cellPos(ref);
            if (!pos) return;
            const [ic, ir] = pos;
            if (perturbedRows[ir] && ic < perturbedRows[ir].length) {
              perturbedRows[ir][ic] = perturbCellRaw(perturbedRows[ir][ic], idx);
            }
          });
          // Isolate cell `k` with expected formulas in sibling cells so one hardcoded sibling never falsely blames another formula cell
          const wantP = evalSheet(fillSheet(perturbedRows, task.expect))[r][c];
          const mineP = evalSheet(fillSheet(perturbedRows, { ...task.expect, [k]: given[k] }))[r][c];
          if (!isErr(wantP) && !sameValue(wantP, want[r][c])) {
            if (isErr(mineP) || !sameValue(mineP, wantP)) {
              isCheat = true;
            }
          }
        }
      }
    }

    cheated[k] = isCheat;
    cells[k] = valueMatches && !isCheat;
  }

  const anyCheat = Object.values(cheated).some(Boolean);
  return {
    right: Object.values(cells).every(Boolean),
    cells,
    values: mine,
    cheated,
    ...(anyCheat ? { cheatHint: SHEET_CHEAT_HINT } : {}),
  };
}

// ---------- scenario ----------
/** Usable: start exists, every "next" exists, no loops, at most 6 decisions deep, at least 2 decisions. */
export function scenarioOk(t: ScenarioTask): boolean {
  const byId = new Map(t.nodes.map((n) => [n.id, n]));
  if (!byId.has(t.start) || byId.size !== t.nodes.length) return false;
  let decisions = 0;
  const walk = (id: string, path: string[]): boolean => {
    if (path.includes(id) || path.length > 6) return false;
    const n = byId.get(id);
    if (!n) return false;
    if (n.choices.length) decisions++;
    return n.choices.every((c) => !c.next || walk(c.next, [...path, id]));
  };
  return walk(t.start, []) && decisions >= 2;
}
/** The most points one can get on the best way through. */
export function scenarioMax(t: ScenarioTask, id = t.start): number {
  const n = t.nodes.find((x) => x.id === id);
  if (!n || !n.choices.length) return 0;
  return Math.max(...n.choices.map((c) => c.score + (c.next ? scenarioMax(t, c.next) : 0)));
}
/** Points of a way through (choice indices from the start), and whether the end is reached. */
export function scenarioWalk(t: ScenarioTask, picks: number[]) {
  let id: string | undefined = t.start;
  let score = 0;
  const steps: { node: ScenarioNode; choice: ScenarioNode['choices'][number] }[] = [];
  for (const k of picks) {
    const n = t.nodes.find((x) => x.id === id);
    const c = n?.choices[k];
    if (!n || !c) break;
    steps.push({ node: n, choice: c });
    score += c.score;
    id = c.next;
  }
  const here = id ? t.nodes.find((x) => x.id === id) : undefined;
  return { score, steps, here, done: !here || !here.choices.length };
}
export const scenarioPassed = (t: ScenarioTask, score: number) => score >= 0.7 * Math.max(1, scenarioMax(t));

// ---------- role play ----------
export type ChatLine = { me: boolean; text: string };
/** The AI character answers (in its role, short, without breaking character). */
export function roleplayReplyPrompt(t: RoleplayTask, chat: ChatLine[], lang: string) {
  return {
    system: `Du spielst in einer Übung eine Rolle: ${t.persona}. ${lang}
Situation: ${t.scenario}
Bleib immer in der Rolle, antworte natürlich und kurz (1–4 Sätze), reagiere auf das, was die Person sagt, und mach es ihr nicht zu leicht, aber fair. Verrate nicht, wie bewertet wird.
Format: {"reply":"…"}`,
    user: chat.map((l) => (l.me ? 'LERNENDE PERSON: ' : 'DU: ') + l.text).join('\n'),
  };
}
/** A role play is graded like a case: the conversation is the material, the goal the task. */
export function roleplayAsCase(t: RoleplayTask, chat: ChatLine[]): CaseTask {
  return {
    type: 'case',
    facts: `${t.scenario}\n\nROLLE DES GEGENÜBERS: ${t.persona}\n\nGESPRÄCH:\n${chat.map((l) => (l.me ? 'Lernende Person: ' : 'Gegenüber: ') + l.text).join('\n')}`,
    question: `Ziel der lernenden Person: ${t.goal}. Bewerte NUR die Beiträge der lernenden Person.`,
    rubric: t.rubric,
    solution: t.solution || '(keine Musterlösung – bewerte nach dem Schema)',
    hints: [],
  };
}

// ---------- checking ----------
/** Words of an answer, lower case, without punctuation (for tolerant comparison). */
export const norm = (t: string) =>
  t
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** Is the order right? Returns per position whether it is in place. */
export function checkOrder(task: OrderTask, given: string[]) {
  const places = given.map((t, i) => t === task.items[i]);
  return { right: places.every(Boolean) && given.length === task.items.length, places };
}

/** Classification: per item whether the chosen group (index; -1 = none) is right. */
export function checkClassify(task: ClassifyTask, chosen: number[]) {
  const items = task.items.map((it, i) => chosen[i] === it.group);
  return { right: items.every(Boolean), items };
}

/** Umlauts written out (ae/oe/ue) count like ä/ö/ü. */
const plain = (t: string) => norm(t).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue');
/** The same word in singular and plural („Eiweiß/Eiweiße“, „Zelle/Zellen“, „Antigen/Antigene“). */
function sameWord(a: string, b: string): boolean {
  const [s, l] = a.length <= b.length ? [a, b] : [b, a];
  return s.length >= 4 && l.startsWith(s) && ['e', 'n', 'en', 's', 'es', 'er', 'nen'].includes(l.slice(s.length));
}

/** Normalize whitespace for literal/symbol comparisons. */
const symNorm = (t: string) => t.trim().replace(/\s+/g, ' ');
const HAS_CODE_OP = /(?:==|!=|<=|>=|=>|->|\+=|-=|\*=|\/=|\/\/|\*\*|&&|\|\||[=<>!*\/%&|^~;{}[\]()])/;

/** One gap: right if it matches one of the allowed answers (exact for symbols/operators; tolerant for prose words). */
export function gapRight(allowed: string[], given: string): boolean {
  const rawGiven = symNorm(given);
  if (!rawGiven) return false;
  const g = plain(given);
  return allowed.some((a) => {
    const rawA = symNorm(a);
    if (!rawA) return false;
    if (rawA === rawGiven) return true;
    const w = plain(a);
    // Pure symbols/operators (e.g. "=", "==", ">=", "[]", "->") strip to empty in plain() and must match strictly.
    if (!w || !g) return false;
    if (HAS_CODE_OP.test(rawA) || HAS_CODE_OP.test(rawGiven)) {
      const opsA = rawA.replace(/[\p{L}\p{N}\s]+/gu, '');
      const opsG = rawGiven.replace(/[\p{L}\p{N}\s]+/gu, '');
      return opsA === opsG && w === g;
    }
    if (w === g || sameWord(w, g)) return true;
    // one typo is fine in words of 6+ letters
    return w.length >= 6 && Math.abs(w.length - g.length) <= 1 && editDistance(w, g) <= 1;
  });
}

/**
 * The AI looks once more when a gap answer is not in the list: is it right in content too (synonym, more
 * precise or equivalent term)? Strict – merely related answers stay wrong.
 */
export function gapCheckPrompt(sentence: string, allowed: string[], given: string, why = '') {
  return {
    system: `Du prüfst eine Lückenantwort fair, aber streng. Antwort RICHTIG ("ok": true) nur, wenn sie inhaltlich korrekt in die Lücke passt: ein Synonym, ein genauerer oder gleichwertiger Fachbegriff oder eine andere korrekte Schreibweise. Nur verwandt, zu allgemein, halb richtig oder falsch → "ok": false. Tippfehler sind egal.
Format: {"ok":true,"note":"ein kurzer Satz, warum"}`,
    user: `SATZ MIT LÜCKE: ${sentence}\nHINTERLEGTE LÖSUNG(EN): ${allowed.join(' | ')}${why ? `\nERKLÄRUNG: ${why}` : ''}\nANTWORT DER PERSON: ${given}`,
  };
}
export function parseGapCheck(raw: unknown): { ok: boolean; note: string } {
  const r = (raw ?? {}) as { ok?: unknown; note?: unknown };
  return { ok: r.ok === true, note: s(r.note, 300) };
}
const SYMMETRIC_SEP = /^\s*(?:,|und|oder|sowie|bzw\.?|als auch|&|\+)\s*$/i;

/**
 * Finds groups of adjacent cloze gaps separated only by symmetric enumeration connectors
 * (e.g. „{{2}}, {{3}} und Blau“ or „{{1}} oder {{2}}“), excluding parenthesized lists like „f({{1}}, {{2}})“.
 */
function clozeGroups(text: string, count: number): number[][] {
  const parts = clozeParts(text);
  const runs: { gaps: number[]; before: string; after: string }[] = [];
  let cur: { gaps: number[]; before: string; after: string } | null = null;
  for (let p = 1; p < parts.length; p += 2) {
    const g = parts[p] as number;
    const before = String(parts[p - 1] ?? '');
    const after = String(parts[p + 1] ?? '');
    if (cur && SYMMETRIC_SEP.test(before) && !cur.gaps.includes(g)) {
      cur.gaps.push(g);
      cur.after = after;
    } else {
      if (cur) runs.push(cur);
      cur = { gaps: [g], before, after };
    }
  }
  if (cur) runs.push(cur);
  const seen = new Set<number>();
  const groups: number[][] = [];
  for (const r of runs) {
    if (r.gaps.length < 2) continue;
    // Keep ordered when wrapped in parentheses/brackets (function calls, coordinates like „(x, y)“)
    if (/[(\[]\s*$/.test(r.before) && /^\s*[)\]]/.test(r.after)) continue;
    const valid = r.gaps.filter((g) => g >= 0 && g < count && !seen.has(g));
    if (valid.length >= 2) {
      valid.forEach((g) => seen.add(g));
      groups.push(valid);
    }
  }
  return groups;
}

export function checkCloze(task: ClozeTask, given: string[]) {
  const gaps = task.gaps.map((allowed, i) => gapRight(allowed, given[i] ?? ''));
  for (const group of clozeGroups(task.text, task.gaps.length)) {
    // 1-to-1 bipartite matching so „Grün, Rot“ counts like „Rot, Grün“, while „Rot, Rot“ only counts once
    const slotOwner = new Map<number, number>();
    const aug = (g: number, seen: Set<number>): boolean => {
      const val = given[g] ?? '';
      if (!val) return false;
      const order = [g, ...group.filter((t) => t !== g)];
      for (const t of order) {
        if (seen.has(t) || !gapRight(task.gaps[t], val)) continue;
        seen.add(t);
        const prev = slotOwner.get(t);
        if (prev === undefined || aug(prev, seen)) {
          slotOwner.set(t, g);
          return true;
        }
      }
      return false;
    };
    for (const g of group) aug(g, new Set());
    const matched = new Set(slotOwner.values());
    for (const g of group) gaps[g] = matched.has(g);
  }
  return { right: gaps.every(Boolean), gaps };
}

export function checkMulti(task: MultiTask, chosen: number[]) {
  const set = new Set(chosen);
  return { right: set.size === task.correct.length && task.correct.every((i) => set.has(i)) };
}

function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** The parts of a cloze text: plain text and gap numbers ("Ein {{1}} ist …" → ["Ein ", 0, " ist …"]). */
export function clozeParts(text: string): (string | number)[] {
  return text.split(/\{\{(\d+)\}\}/).map((p, i) => (i % 2 ? Number(p) - 1 : p));
}

/** A random order that is not already the right one (stable for one seed). */
export function shuffled<T>(items: T[], seed: number): T[] {
  const a = [...items];
  let x = seed || 1;
  const rnd = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.length > 1 && a.every((v, i) => v === items[i])) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

// ---------- case studies: grading by the AI ----------
/** Words with their counts (normalised: case, punctuation, ß). */
function wordCounts(t: string) {
  const m = new Map<string, number>();
  for (const w of norm(t).split(' ').filter(Boolean)) m.set(w, (m.get(w) ?? 0) + 1);
  return m;
}
/** An explanation is graded like a case: the key points are the scheme, the sample explanation the solution. Pure – tested. */
export function explainAsCase(t: ExplainTask): CaseTask {
  const twistExtra = [
    t.forbiddenWords?.length ? `Verbotene Tabu-Wörter (dürfen nicht benutzt werden): ${t.forbiddenWords.join(', ')}.` : '',
    t.maxWords ? `Maximal ${t.maxWords} Wörter.` : '',
  ]
    .filter(Boolean)
    .join(' ');
  return {
    type: 'case',
    facts: `Die lernende Person soll den Begriff „${t.concept}“ in eigenen Worten erklären${t.audience ? ` – für: ${t.audience}` : ' – so, dass jemand ohne Vorwissen es versteht'}.${twistExtra ? ` ${twistExtra}` : ''}`,
    question: `${t.prompt}
Bewerte, ob jeder Kernpunkt in eigenen Worten verständlich und richtig erklärt ist. Fachbegriffe allein oder auswendig gelernte Definitionen ohne Erklärung reichen nicht; ein gutes eigenes Beispiel zählt positiv. Sachliche Fehler kosten Punkte.`,
    rubric: t.keyPoints,
    solution: t.solution,
    hints: [],
  };
}

/**
 * Is the answer (nearly) the sample solution itself? At least 90 % of its words are there and the answer
 * is not much longer – then it gets full points without asking the AI. Pure – tested.
 */
export function matchesSolution(answer: string, solution: string): boolean {
  const want = wordCounts(solution), got = wordCounts(answer);
  const total = [...want.values()].reduce((a, b) => a + b, 0);
  const given = [...got.values()].reduce((a, b) => a + b, 0);
  if (total < 15 || !given || given > total * 1.3) return false;
  let hit = 0;
  for (const [w, n] of want) hit += Math.min(n, got.get(w) ?? 0);
  return hit / total >= 0.9;
}

/** Full points on every criterion – for an answer that is the sample solution. */
export function fullGrade(task: CaseTask): CaseGrade {
  const criteria = task.rubric.map((c) => ({ criterion: c.criterion, points: c.points, max: c.points, feedback: 'Erfüllt – entspricht der Musterlösung.' }));
  const max = criteria.reduce((n, c) => n + c.max, 0);
  return { criteria, total: max, max, summary: 'Deine Lösung entspricht der Musterlösung – volle Punktzahl.' };
}
export type CaseGrade = { criteria: { criterion: string; points: number; max: number; feedback: string }[]; total: number; max: number; summary: string };

/** The AI's grading, checked against the scheme (points never above the maximum). */
export function parseCaseGrade(task: CaseTask, raw: unknown): CaseGrade {
  const r = (raw ?? {}) as Record<string, unknown>;
  const list = Array.isArray(r.criteria) ? (r.criteria as Record<string, unknown>[]) : [];
  const criteria = task.rubric.map((c, i) => {
    const g = list[i] ?? {};
    const p = Number(g.points);
    return { criterion: c.criterion, max: c.points, points: Number.isFinite(p) ? Math.max(0, Math.min(c.points, Math.round(p * 2) / 2)) : 0, feedback: s(g.feedback, 800) };
  });
  const total = criteria.reduce((n, c) => n + c.points, 0);
  const max = criteria.reduce((n, c) => n + c.max, 0);
  return { criteria, total, max, summary: s(r.summary, 1200) };
}

/** The instruction for grading a case solution. */
export function caseGradePrompt(task: CaseTask, answer: string, lang: string) {
  return {
    system: `Du bewertest die Lösung eines Lernenden zu einer Fallaufgabe fair, genau und ermutigend. ${lang}
Bewerte jedes Kriterium des Bewertungsschemas einzeln (halbe Punkte erlaubt).
MASSSTAB: Bewerte den INHALT, nicht Wortlaut oder Form. Die Musterlösung ist eine Lösung mit voller Punktzahl: Was inhaltlich der Musterlösung entspricht, bekommt in jedem Kriterium die volle Punktzahl. Andere Formulierungen, ein anderer sinnvoller Aufbau oder andere vertretbare Begründungen sind genauso richtig. Ziehe nur ab, was das Kriterium verlangt und in der Lösung fehlt oder falsch ist – nie für Dinge, die auch die Musterlösung nicht enthält. "feedback": 1–2 Sätze, was erfüllt ist oder fehlt. "summary": 2–3 Sätze Gesamteindruck mit dem wichtigsten nächsten Schritt.
Format: {"criteria":[{"points":2,"feedback":"…"}],"summary":"…"} – genau so viele Einträge wie Kriterien, in derselben Reihenfolge.`,
    user: `SACHVERHALT:\n${task.facts}\n\nAUFGABE:\n${task.question}\n\nBEWERTUNGSSCHEMA:\n${task.rubric.map((c, i) => `${i + 1}. ${c.criterion} (max. ${c.points} P.)`).join('\n')}\n\nMUSTERLÖSUNG (nur für dich):\n${task.solution}\n\nLÖSUNG DES LERNENDEN:\n${answer || '(leer)'}`,
  };
}

/**
 * Where a dragged item lands: the place whose box the pointer is over; above the list → first place,
 * below it → last place, in a gap → the item just below the gap. Pure – tested.
 */
export function dropIndex(rects: { top: number; bottom: number }[], y: number): number {
  if (!rects.length) return 0;
  if (y < rects[0].top) return 0;
  for (let k = 0; k < rects.length; k++) if (y <= rects[k].bottom) return k;
  return rects.length - 1;
}

/**
 * Smooth dragging: the place of the dragged item = how many of the other items have their middle above
 * the dragged item's middle (`mids` in list order, without the dragged one). Pure – tested.
 */
export function slotFor(mids: number[], center: number): number {
  let n = 0;
  for (const m of mids) if (m < center) n++;
  return n;
}
