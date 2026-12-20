/**
 * Active task types for practice sets and skills: put in order, sort into groups, fill gaps, several right
 * answers, case studies (graded by the AI with a scheme) and music tasks. Merkora checks all of them itself
 * except free text. Pure – tested in scripts/test-srs.mts.
 */
import type { MusicSpec } from './music';
import { parseMusic } from './music';
import { diagramLabels, parseDiagram, type Diagram } from './diagram';
import { cellPos, evalSheet, isErr, type CellValue } from './sheet';
import type { SpeechLang } from './speechLang';
import { resolveVisualPreset } from './visualPresets';
import type { TerminalCheck } from './linuxSim';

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
export type ScenarioNode = { id: string; text: string; choices: { text: string; next?: string; score: number; feedback: string }[] };
export type ScenarioTask = { type: 'scenario'; prompt: string; start: string; nodes: ScenarioNode[]; hints: string[]; explain?: string };
/** A conversation with an AI character; graded with a scheme at the end. */
export type RoleplayTask = { type: 'roleplay'; prompt: string; scenario: string; persona: string; goal: string; opening: string; turns: number; rubric: { criterion: string; points: number }[]; solution: string; hints: string[] };
/** „Erklär es mir“ (Feynman): explain a concept in your own words; the AI checks the key points. */
export type ExplainTask = { type: 'explain'; prompt: string; concept: string; audience?: string; keyPoints: { criterion: string; points: number }[]; solution: string; hints: string[] };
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
export type LangMode = 'sentence' | 'listen' | 'speak' | 'conjugate' | 'dialog';
export type LangDialogTurn = {
  speaker: string;
  line: string;
  translation?: string;
  options?: string[];
  correct?: number;
  accept?: string[];
  replyHint?: string;
};
/** Dedicated language task: word-bank sentence building, listening, speaking, grammar-in-context, or guided dialog. */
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
  grammarNote?: string;
  turns?: LangDialogTurn[];
  hints: string[];
  explain?: string;
};
/** Click the matching panel/part directly inside a `workspace`, `preset`, or `illustration` SVG. */
export type HotspotTask = {
  type: 'hotspot';
  prompt: string;
  diagram: Diagram;
  targetId: string;
  acceptIds?: string[];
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
export type ActiveTask = OrderTask | ClassifyTask | ClozeTask | MultiTask | CaseTask | MusicTask | EstimateTask | LabelTask | SheetTask | ScenarioTask | RoleplayTask | ExplainTask | SpotErrorTask | LangTask | HotspotTask | ShortcutTask | TerminalTask;
export const ACTIVE_TYPES = ['order', 'classify', 'cloze', 'multi', 'case', 'music', 'estimate', 'label', 'sheet', 'scenario', 'roleplay', 'explain', 'spoterror', 'spotError', 'lang', 'hotspot', 'shortcut', 'terminal'];

const s = (v: unknown, max = 4000) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim().slice(0, max) : '');
const arr = (v: unknown, max = 12, len = 2000) => (Array.isArray(v) ? v : []).map((x) => s(x, len)).filter(Boolean).slice(0, max);

/** One active task from the AI's JSON; null if it is not usable. */
export function parseActive(raw: unknown): ActiveTask | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  const hints = arr(r.hints, 5);
  const explain = s(r.explain ?? r.explanation, 2000) || undefined;
  const prompt = s(r.prompt ?? r.problem ?? r.task, 3000);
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
      return concept && keyPoints.length >= 2 && solution
        ? { type: 'explain', prompt: prompt || `Erkläre „${concept}“ in eigenen Worten.`, concept, ...(audience ? { audience } : {}), keyPoints, solution, hints }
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
                return { text: s(q.text, 300), next: s(q.next, 40) || undefined, score: Number.isFinite(score) ? Math.max(0, Math.min(2, score)) : 0, feedback: s(q.feedback, 600) };
              })
              .filter((c) => c.text),
          };
        })
        .filter((n) => n.id && n.text);
      const start = s(r.start, 40) || nodes[0]?.id || '';
      const task: ScenarioTask = { type: 'scenario', prompt: prompt || 'Entscheide dich – jede Wahl hat Folgen.', start, nodes, hints, explain };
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
      const rawMode = String(r.mode ?? 'sentence').toLowerCase();
      const mode: LangMode =
        rawMode === 'listen' || rawMode === 'speak' || rawMode === 'conjugate' || rawMode === 'dialog'
          ? rawMode
          : 'sentence';
      const rawLang = String(r.lang ?? 'en').toLowerCase().slice(0, 2);
      const lang: SpeechLang = rawLang === 'de' || rawLang === 'en' || rawLang === 'fr' || rawLang === 'es' || rawLang === 'it' ? rawLang : 'en';
      const sentence = s(r.sentence ?? r.target ?? r.answer, 400) || undefined;
      const translation = s(r.translation ?? r.de, 400) || undefined;
      const words = arr(r.words, 16, 80);
      const distractors = arr(r.distractors, 4, 80);
      const accept = arr(r.accept, 8, 200);
      const cloze = s(r.cloze ?? r.text, 400) || undefined;
      const options = arr(r.options, 6, 160);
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
                  : 'Baue den Satz in der richtigen Reihenfolge.'),
        ...(sentence ? { sentence } : {}),
        ...(translation ? { translation } : {}),
        ...(glossary ? { glossary } : {}),
        ...(words.length ? { words } : {}),
        ...(distractors.length ? { distractors } : {}),
        ...(accept.length ? { accept } : {}),
        ...(cloze ? { cloze } : {}),
        ...(options.length ? { options } : {}),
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
      const rawTarget = s(r.targetId ?? r.target ?? r.answer, 80);
      const matchPart = (v: string) => {
        const needle = v.trim().toLowerCase();
        if (!needle) return undefined;
        return parts.find((pt) => pt.id.toLowerCase() === needle || pt.label.toLowerCase() === needle);
      };
      const target = matchPart(rawTarget);
      if (!target) return null;
      const acceptIds = (Array.isArray(r.acceptIds ?? r.accept) ? ((r.acceptIds ?? r.accept) as unknown[]) : [])
        .map((x) => matchPart(s(x, 80))?.id)
        .filter((x): x is string => !!x && x !== target.id);
      return {
        type: 'hotspot',
        prompt: prompt || 'Klicke auf den passenden Bereich in der Oberfläche.',
        diagram,
        targetId: target.id,
        ...(acceptIds.length ? { acceptIds: [...new Set(acceptIds)] } : {}),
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

// ---------- hotspot & diagram parts ----------
/** Extracts clickable parts from interactive diagrams (`workspace`, `preset`, `illustration`). Pure – tested. */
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
/** Per cell to fill: does what you typed compute to the same value as the solution? */
export function checkSheet(task: SheetTask, given: Record<string, string>) {
  const mine = evalSheet(fillSheet(task.rows, given));
  const want = evalSheet(fillSheet(task.rows, task.expect));
  const cells: Record<string, boolean> = {};
  for (const k of Object.keys(task.expect)) {
    const [c, r] = cellPos(k)!;
    cells[k] = !!given[k]?.trim() && sameValue(mine[r][c], want[r][c]);
  }
  return { right: Object.values(cells).every(Boolean), cells, values: mine };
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
  return {
    type: 'case',
    facts: `Die lernende Person soll den Begriff „${t.concept}“ in eigenen Worten erklären${t.audience ? ` – für: ${t.audience}` : ' – so, dass jemand ohne Vorwissen es versteht'}.`,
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
