/**
 * The counter-check of AI-made tasks before they are solved: first what can be checked without AI
 * (plausibility, running the AI's own code solution against its own tests), then one AI call that checks
 * every task like a careful tutor and repairs broken ones. Only untouched tasks are changed.
 * The pure parts are tested in scripts/test-srs.mts.
 */
import { LANG_RULE, type Prompt } from './aiRules';
import {
  biteTextOf,
  extractMathNotation,
  extractShortcutCombos,
  extractSymbolsFromText,
  normShortcutCombo,
  sanitizeBiteChecks,
  symbolExplainedInText,
  symbolPresentInText,
  unexplainedBiteCheck,
} from './biteCheck';
import { parseNumber, parseTask, taskList, type PracticeSet, type ProblemProgress, type Task } from './practice';
import { compileExpr } from './plotExpr';
import { checkTune, diagramClickableParts, evalTune, scenarioOk, type TuneTask } from './tasks';
import { parseAnnotateMarkup } from './annotateTask';

export {
  biteTextOf,
  extractMathNotation,
  extractShortcutCombos,
  extractSymbolsFromText,
  sanitizeBiteChecks,
  symbolExplainedInText,
  symbolPresentInText,
  unexplainedBiteCheck,
};

/** Collects the visible/prompt text fragments of a task across all supported task types. Pure – tested. */
export function taskTexts(t: Task): string[] {
  switch (t.type) {
    case 'order':
      return [t.prompt, ...t.items];
    case 'cloze':
      return [t.prompt, t.text, ...t.gaps.flat(), ...(t.distractors ?? [])];
    case 'spotError':
      return [t.prompt, t.context ?? '', ...t.steps, ...(t.fixes ?? [])];
    case 'code':
      return [t.title ?? '', t.task, t.starter, t.solution, ...(t.hints ?? []), ...t.tests.map((x) => x.call)];
    case 'calc':
      return [t.problem, t.answer.value, ...(t.answer.options ?? []), ...(t.hints ?? []), ...(t.steps ?? [])];
    case 'scenario':
      return [t.prompt, ...t.nodes.flatMap((n) => [n.text, ...n.choices.map((c) => c.text)])];
    case 'label':
      return [t.prompt, ...t.labels];
    case 'classify':
      return [t.prompt, ...t.groups, ...t.items.map((i) => i.text)];
    case 'case':
      return [t.facts, t.question, t.solution, ...(t.norms ?? [])];
    case 'explain':
      return [t.prompt, t.concept, t.solution];
    case 'multi':
      return [t.prompt, ...t.options];
    case 'estimate':
      return [t.prompt];
    case 'roleplay':
      return [t.prompt, t.scenario, t.goal, t.opening, t.solution];
    case 'lang':
      return [t.prompt, t.sentence ?? '', t.cloze ?? '', ...(t.options ?? [])];
    case 'sheet':
    case 'music':
      return [t.prompt];
    case 'hotspot':
      return [t.prompt, ...(t.diagram.type === 'workspace' ? t.diagram.regions.flatMap((rg) => [rg.label, rg.note ?? '']) : [])];
    case 'shortcut':
      return [t.prompt, ...(t.keys ?? []), ...(t.macKeys ?? []), t.command ?? '', ...(t.paletteOptions ?? []), t.context ?? ''];
    case 'terminal':
      return [t.prompt, t.solution, ...t.checks.map((c) => c.label ?? '')];
    case 'tune':
      return [
        t.prompt,
        t.expr,
        ...t.vars.map((v) => v.label ?? v.name),
        t.result.label,
        t.goal.claim ?? '',
        t.predictFirst?.q ?? '',
        ...(t.predictFirst?.options ?? []),
        ...(t.hints ?? []),
      ];
    case 'trace':
      return [
        t.prompt,
        t.code,
        ...t.steps.map((st) => st.note ?? ''),
        ...t.checkpoints.flatMap((c) => [c.varName ?? '', c.expected, ...(c.options ?? [])]),
        ...(t.hints ?? []),
      ];
    case 'breakCode':
      return [
        t.prompt,
        t.buggyCode,
        t.solutionCode,
        t.callTemplate,
        t.inputHint ?? '',
        t.exampleInput ?? '',
        ...(t.hints ?? []),
      ];
    case 'connect':
      return [
        t.prompt,
        ...t.nodes.flatMap((n) => [n.label, n.role ?? '']),
        ...t.edgeKinds.map((k) => k.label),
        ...(t.hints ?? []),
      ];
    case 'annotate':
      return [
        t.prompt,
        t.sourceTitle ?? '',
        t.markup,
        ...t.tags.map((tg) => tg.label),
        ...(t.hints ?? []),
      ];
  }
}

/**
 * Extracts concrete code commands, imports, method calls, camelCase API identifiers, keyboard shortcuts,
 * and technical acronyms from a task without flagging ordinary prose words. Pure – tested.
 */
export function extractTaskCodeSymbols(t: Task): string[] {
  const raw = taskTexts(t).filter(Boolean).join('\n');
  const found = extractSymbolsFromText(raw, { includeShortcuts: true });
  if (t.type === 'shortcut' && t.mode === 'keys' && t.keys?.length) {
    const joined = t.keys.join('+');
    if (t.keys.length > 1 || /^F(?:1[0-2]|[1-9])$/i.test(joined)) {
      if (!found.some((x) => normShortcutCombo(x) === normShortcutCombo(joined))) {
        found.push(joined);
      }
    }
  }
  return found;
}

/** Joins the explanation text visible up to (and including) `maxBiteIndex`. */
export function explanationUpToBite(set: PracticeSet, maxBiteIndex: number): string {
  const parts: string[] = [];
  if (set.hook) parts.push(biteTextOf(set.hook));
  const bites = set.bites ?? [];
  for (let i = 0; i <= Math.min(maxBiteIndex, bites.length - 1); i++) {
    parts.push(biteTextOf(bites[i]));
  }
  if (!bites.length && set.intro) parts.push(set.intro);
  if (set.theory) parts.push(set.theory);
  return parts.join('\n');
}

function hasDuplicateStrings(list: string[]): boolean {
  const seen = new Set<string>();
  for (const item of list) {
    const k = item.trim().toLowerCase();
    if (seen.has(k)) return true;
    seen.add(k);
  }
  return false;
}

/** Deterministic sampling of a TuneTask variable space to verify the goal zone is actually reachable. */
function isTuneGoalReachable(t: TuneTask): boolean {
  if (!t.vars.length) return false;
  const initVals = Object.fromEntries(t.vars.map((v) => [v.name, v.init]));
  if (checkTune(t, initVals)) return true;

  const sampleAxis = (v: TuneTask['vars'][number], count: number): number[] => {
    const step = v.step && v.step > 0 ? v.step : (v.max - v.min) / Math.max(1, count - 1);
    const pts = new Set<number>([v.min, v.max, v.init]);
    for (let i = 0; i < count; i++) {
      const raw = v.min + ((v.max - v.min) * i) / Math.max(1, count - 1);
      const snapped = v.min + Math.round((raw - v.min) / step) * step;
      pts.add(Math.min(v.max, Math.max(v.min, Number(snapped.toPrecision(10)))));
      pts.add(raw);
    }
    return [...pts];
  };

  if (t.vars.length === 1) {
    const v = t.vars[0];
    return sampleAxis(v, 41).some((val) => checkTune(t, { [v.name]: val }));
  }

  if (t.vars.length === 2) {
    const [a, b] = t.vars;
    const ax = sampleAxis(a, 11);
    const bx = sampleAxis(b, 11);
    for (const va of ax) {
      for (const vb of bx) {
        if (checkTune(t, { [a.name]: va, [b.name]: vb })) return true;
      }
    }
    return false;
  }

  // 3+ vars: full corner + midpoint + 5-point grid on first 3 vars plus deterministic Halton samples across all vars
  const axes = t.vars.map((v) => [v.min, (v.min + v.max) / 2, v.max, v.init]);
  const totalCombos = Math.min(256, axes.reduce((acc, a) => acc * a.length, 1));
  for (let idx = 0; idx < totalCombos; idx++) {
    let rem = idx;
    const vals: Record<string, number> = {};
    for (let k = 0; k < t.vars.length; k++) {
      const ax = axes[k];
      vals[t.vars[k].name] = ax[rem % ax.length];
      rem = Math.floor(rem / ax.length);
    }
    if (checkTune(t, vals)) return true;
  }
  const primes = [2, 3, 5, 7, 11];
  const halton = (i: number, base: number) => {
    let f = 1;
    let r = 0;
    let n = i;
    while (n > 0) {
      f /= base;
      r += f * (n % base);
      n = Math.floor(n / base);
    }
    return r;
  };
  for (let i = 1; i <= 120; i++) {
    const vals: Record<string, number> = {};
    t.vars.forEach((v, k) => {
      const u = halton(i, primes[k % primes.length]);
      vals[v.name] = v.min + u * (v.max - v.min);
    });
    if (checkTune(t, vals)) return true;
  }
  return false;
}

/** Obvious mistakes a task can have, found without AI (null = nothing noticed). Pure – tested. */
export function plausibility(t: Task): string | null {
  switch (t.type) {
    case 'order': {
      if (t.items.length < 3) return 'Es braucht mindestens 3 Schritte zum Ordnen.';
      if (hasDuplicateStrings(t.items)) return 'Die Reihenfolge-Aufgabe enthält doppelte Schritte.';
      // 1) Detect explicit leading step numbers out of order (e.g. "2. ..." before "1. ...")
      const nums = t.items.map((it) => {
        const m = /^\s*(?:Schritt\s+)?(\d+)[.):]\s+/i.exec(it);
        return m ? Number(m[1]) : null;
      });
      if (nums.every((n): n is number => n !== null)) {
        for (let k = 1; k < nums.length; k++) {
          if (nums[k] < nums[k - 1]) {
            return 'Die Elemente in "items" sind laut eigener Nummerierung nicht in richtiger Reihenfolge – sortiere "items" in die exakt richtige Reihenfolge.';
          }
        }
      }
      // 2) Cross-check sequential `explain` text ("zuerst X, dann Y, dann Z") against `items` order
      if (t.explain && /\b(zuerst|erst|danach|dann|anschließend|anschliessend|schließlich|schliesslich|zuletzt|am ende)\b/i.test(t.explain)) {
        const fold = (s: string) =>
          s.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
        const expLow = fold(t.explain);
        const stop = new Set([
          'eine', 'einen', 'einem', 'einer', 'eines', 'dass', 'damit', 'nicht', 'wird', 'werden', 'sind', 'sein',
          'oder', 'aber', 'auch', 'noch', 'nach', 'uber', 'unter', 'durch', 'gegen', 'ohne', 'zwischen', 'genau',
          'sauber', 'richtig', 'schritt', 'schritte', 'variable', 'daten', 'werte', 'alle', 'jeder', 'jede', 'jedes',
        ]);
        // Build unique umlaut-folded 5-char keyword stems that belong to ONLY ONE item
        const itemStems = t.items.map((it) =>
          [...fold(it).matchAll(/[a-z]{5,}/g)]
            .map((m) => m[0])
            .filter((w) => !stop.has(w))
            .map((w) => w.slice(0, 5)),
        );
        const stemFreq = new Map<string, number>();
        itemStems.forEach((stems) => new Set(stems).forEach((st) => stemFreq.set(st, (stemFreq.get(st) ?? 0) + 1)));
        const expPos = itemStems.map((stems) => {
          let best = Infinity;
          for (const st of new Set(stems)) {
            if ((stemFreq.get(st) ?? 0) !== 1) continue;
            const idx = expLow.indexOf(st);
            if (idx >= 0 && idx < best) best = idx;
          }
          return Number.isFinite(best) ? best : -1;
        });
        // Check if at least 3 items appear unambiguously in `explain` and any adjacent pair is reversed
        const matched = expPos.map((pos, idx) => ({ idx, pos })).filter((x) => x.pos >= 0);
        if (matched.length >= 3) {
          for (let a = 0; a < matched.length - 1; a++) {
            if (matched[a].pos > matched[a + 1].pos) {
              return `Widerspruch zwischen "items" und "explain": Die Reihenfolge in "items" stimmt nicht mit der in "explain" beschriebenen Abfolge überein – sortiere "items" in die exakt richtige logische Reihenfolge (1. → 2. → …).`;
            }
          }
        }
      }
      return null;
    }
    case 'estimate':
      if (!(t.min < t.max)) return `Ungültiger Bereich beim Schieberegler (${t.min}–${t.max}).`;
      if (!(t.answer >= t.min && t.answer <= t.max)) return `Die Lösung ${t.answer} liegt außerhalb des Schiebereglers (${t.min}–${t.max}).`;
      return null;
    case 'calc': {
      if (t.answer.type === 'choice') {
        const opts = t.answer.options ?? [];
        if (opts.length < 2) return 'Eine Auswahl-Aufgabe braucht mindestens 2 Optionen.';
        if (hasDuplicateStrings(opts)) return 'Die Auswahl-Aufgabe enthält doppelte Antwortoptionen.';
        const val = t.answer.value.trim();
        const isIdx = /^\d+$/.test(val);
        const ok = isIdx
          ? Number(val) >= 0 && Number(val) < opts.length
          : opts.some((o) => o.trim().toLowerCase() === val.toLowerCase());
        if (!ok) return 'Die richtige Antwort steht nicht unter den Auswahlmöglichkeiten.';
      } else if (t.answer.type === 'expr') {
        const fn = compileExpr(t.answer.value);
        if (!fn) return `Der Formel-Ausdruck „${t.answer.value}“ ist syntaktisch ungültig.`;
        const samples = [-2, -0.5, 0, 0.5, 1, 2, 3.5];
        if (!samples.some((x) => Number.isFinite(fn(x)))) return `Der Formel-Ausdruck „${t.answer.value}“ liefert keinen endlichen Wert.`;
      } else if (t.answer.type === 'number' || t.answer.type === 'fraction') {
        const parsed = parseNumber(t.answer.value);
        if (parsed === null) {
          const fn = compileExpr(t.answer.value);
          if (!fn || !Number.isFinite(fn(0))) return `Die Zahlenlösung „${t.answer.value}“ ist keine gültige Zahl.`;
        }
      }
      return null;
    }
    case 'multi': {
      if (t.options.length < 2) return 'Die Mehrfachauswahl braucht mindestens 2 Optionen.';
      if (hasDuplicateStrings(t.options)) return 'Die Mehrfachauswahl enthält doppelte Antwortoptionen.';
      if (!t.correct.length) return 'Die Mehrfachauswahl hat keine richtige Antwort in "correct".';
      if (t.correct.some((idx) => !Number.isInteger(idx) || idx < 0 || idx >= t.options.length)) {
        return 'Mindestens ein Index in "correct" liegt außerhalb der Optionen.';
      }
      return null;
    }
    case 'cloze': {
      const marks = [...t.text.matchAll(/\{\{(\d+)\}\}/g)].map((m) => Number(m[1]));
      if (!t.gaps.length || marks.length !== t.gaps.length) {
        return `Anzahl der {{k}}-Lücken im Text (${marks.length}) stimmt nicht mit "gaps" (${t.gaps.length}) überein.`;
      }
      if (t.gaps.some((g) => !g.length || !g.some((a) => a.trim()))) {
        return 'Mindestens eine Lücke in "gaps" hat keine gültige Antwort.';
      }
      if (new Set(marks).size !== marks.length) {
        return 'Doppelte Lücken-Nummern {{k}} im Lückentext.';
      }
      return null;
    }
    case 'hotspot': {
      const parts = diagramClickableParts(t.diagram);
      if (parts.length < 2) return 'Die Hotspot-Grafik hat weniger als 2 anklickbare Elemente.';
      const validIds = new Set(parts.map((p) => p.id.toLowerCase()));
      if (t.mode === 'path') {
        if (!t.targetPath || t.targetPath.length < 2) return 'Eine Pfad-Hotspot-Aufgabe braucht mindestens 2 Stationen in "targetPath".';
        const missing = t.targetPath.filter((id) => !validIds.has(id.toLowerCase()));
        if (missing.length) return `Unbekannte targetPath-ID(s) im Diagramm: ${missing.join(', ')}.`;
      } else if (!validIds.has(t.targetId.toLowerCase())) {
        return `targetId „${t.targetId}“ existiert nicht in den anklickbaren Teilen der Grafik.`;
      }
      if (t.acceptIds?.some((id) => !validIds.has(id.toLowerCase()))) {
        return 'Mindestens eine acceptIds-Angabe existiert nicht in der Grafik.';
      }
      if (t.fixes?.length) {
        if (hasDuplicateStrings(t.fixes)) return 'Die Hotspot-Korrekturoptionen enthalten Dopplungen.';
        if (!Number.isInteger(t.correctFix) || (t.correctFix ?? -1) < 0 || (t.correctFix ?? 0) >= t.fixes.length) {
          return 'correctFix liegt außerhalb von "fixes".';
        }
      }
      return null;
    }
    case 'tune': {
      if (!t.vars.length) return 'Die Regler-Aufgabe braucht mindestens eine Variable.';
      const initVals = Object.fromEntries(t.vars.map((v) => [v.name, v.init]));
      if (evalTune(t, initVals) === null) return `Die Formel „${t.expr}“ lässt sich mit den Variablen nicht berechnen.`;
      if (t.predictFirst) {
        if (t.predictFirst.options.length < 2 || hasDuplicateStrings(t.predictFirst.options)) {
          return 'predictFirst enthält zu wenige oder doppelte Optionen.';
        }
        if (!Number.isInteger(t.predictFirst.correct) || t.predictFirst.correct < 0 || t.predictFirst.correct >= t.predictFirst.options.length) {
          return 'predictFirst.correct liegt außerhalb der Optionen.';
        }
      }
      if (!isTuneGoalReachable(t)) {
        return `Das Ziel der Regler-Aufgabe (${t.goal.kind} ${t.goal.value}) ist im gegebenen Variablen-Bereich per Stichprobe nicht erreichbar – prüfe Formel, Grenzen oder Zielwert.`;
      }
      return null;
    }
    case 'connect': {
      if (t.nodes.length < 2) return 'Die Verbindungs-Aufgabe braucht mindestens 2 Knoten.';
      if (!t.edgeKinds.length) return 'Es fehlt mindestens eine Beziehungsart in "edgeKinds".';
      if (!t.expected.length) return 'Es fehlt mindestens eine erwartete Verbindung in "expected".';
      const nodeIds = new Set(t.nodes.map((n) => n.id));
      const kindIds = new Set(t.edgeKinds.map((k) => k.id));
      for (const e of t.expected) {
        if (!nodeIds.has(e.from) || !nodeIds.has(e.to)) {
          return `Verbindung (${e.from} → ${e.to}) verweist auf eine unbekannte Knoten-ID.`;
        }
        if (e.from === e.to) return `Selbstschleife (${e.from} → ${e.to}) ist nicht erlaubt.`;
        if (!kindIds.has(e.kind)) return `Verbindungsart „${e.kind}“ existiert nicht in "edgeKinds".`;
      }
      return null;
    }
    case 'trace': {
      if (!t.code.trim()) return 'Der Code der Trace-Aufgabe fehlt.';
      if (t.steps.length < 2) return 'Die Trace-Aufgabe braucht mindestens 2 Ausführungsschritte.';
      if (!t.checkpoints.length) return 'Die Trace-Aufgabe braucht mindestens einen Checkpoint.';
      const lineCount = t.code.split('\n').length;
      if (t.steps.some((st) => !Number.isInteger(st.line) || st.line < 1 || st.line > lineCount)) {
        return `Mindestens ein Schritt in "steps" verweist auf eine ungültige Codezeile (1–${lineCount}).`;
      }
      for (const cp of t.checkpoints) {
        if (!Number.isInteger(cp.stepIndex) || cp.stepIndex < 0 || cp.stepIndex >= t.steps.length) {
          return `Checkpoint stepIndex (${cp.stepIndex}) liegt außerhalb von "steps" (0–${t.steps.length - 1}).`;
        }
        if (cp.ask === 'varValue' && !cp.varName?.trim()) return 'Checkpoint "varValue" ohne "varName".';
        if (!cp.expected.trim()) return 'Checkpoint ohne "expected"-Wert.';
        if (cp.options?.length) {
          if (hasDuplicateStrings(cp.options)) return 'Checkpoint-Optionen enthalten Dopplungen.';
          if (!cp.options.some((o) => o.trim().toLowerCase() === cp.expected.trim().toLowerCase())) {
            return 'Der erwartete Checkpoint-Wert fehlt in "options".';
          }
        }
      }
      return null;
    }
    case 'breakCode': {
      if (!t.buggyCode.trim() || !t.solutionCode.trim()) return 'buggyCode oder solutionCode fehlt.';
      if (t.buggyCode.trim() === t.solutionCode.trim()) return 'buggyCode und solutionCode sind identisch – es gibt keinen Bug.';
      if (!t.callTemplate.trim() || !t.callTemplate.includes('{{input}}')) {
        return 'callTemplate muss den Platzhalter "{{input}}" enthalten.';
      }
      return null;
    }
    case 'annotate': {
      const parsed = parseAnnotateMarkup(t.markup, t.tags, t.mode);
      if (!t.markup.trim() || parsed.spans.length < 1) {
        return 'Die Annotate-Aufgabe enthält keine gültige [[Textstelle|tagId]]-Markierung.';
      }
      if (t.mode === 'mark' && parsed.tags.length < 1) {
        return 'Es fehlt mindestens eine Markierungs-Kategorie in "tags".';
      }
      return null;
    }
    case 'case':
      if (!t.facts.trim() || !t.question.trim()) return 'Sachverhalt oder Fallfrage fehlt.';
      if (!t.solution.trim()) return 'Die Musterlösung fehlt.';
      if (t.rubric.length < 2) return 'Das Bewertungsschema braucht mindestens 2 Kriterien.';
      return null;
    case 'explain':
      if (!t.concept.trim()) return 'Der zu erklärende Begriff fehlt.';
      if (!t.solution.trim()) return 'Die Mustererklärung fehlt.';
      if (t.keyPoints.length < 2) return 'Es gibt zu wenige Kernpunkte.';
      return null;
    case 'spotError':
      if (t.steps.length < 3) return 'Es braucht mindestens 3 Schritte für die Fehlersuche.';
      if (!Number.isInteger(t.errorIndex) || t.errorIndex < 0 || t.errorIndex >= t.steps.length) return 'Der fehlerhafte Schritt (errorIndex) liegt außerhalb der Schritte.';
      if (t.fixes?.length) {
        if (hasDuplicateStrings(t.fixes)) return 'Die Korrektur-Optionen enthalten Dopplungen.';
        if (!Number.isInteger(t.correctFix) || (t.correctFix ?? -1) < 0 || (t.correctFix ?? 0) >= t.fixes.length)
          return 'Die richtige Korrektur (correctFix) liegt außerhalb der Optionen.';
      }
      return null;
    case 'code':
      if (!t.solution.trim()) return 'Die Musterlösung fehlt.';
      if (t.lang === 'sql' && !t.schema?.trim()) return 'Bei SQL-Aufgaben fehlt das Beispieldatenbank-Schema ("schema").';
      if (t.lang !== 'sql' && !t.tests.length) return 'Es gibt keine Tests.';
      return null;
    case 'classify':
      if (t.groups.length < 2) return 'Es braucht mindestens 2 Kategorien.';
      if (hasDuplicateStrings(t.groups)) return 'Die Kategorien enthalten Dopplungen.';
      if (t.items.length < 3) return 'Es braucht mindestens 3 Elemente zum Zuordnen.';
      if (t.items.some((it) => !Number.isInteger(it.group) || it.group < 0 || it.group >= t.groups.length)) {
        return 'Mindestens ein Element verweist auf eine ungültige Kategorie.';
      }
      return null;
    case 'label':
      if (t.hide.length < 2 || t.hide.length !== t.labels.length) return 'Beschriftungs-Aufgabe: "hide" und "labels" stimmen nicht überein.';
      return null;
    case 'sheet':
      if (!t.rows.length || !Object.keys(t.expect).length) return 'Tabellen-Aufgabe ohne Zeilen oder Zielzellen.';
      return null;
    case 'scenario':
      if (!scenarioOk(t)) return 'Das Entscheidungs-Szenario hat ungültige Sprungziele, Schleifen oder zu wenige Entscheidungen.';
      return null;
    case 'roleplay':
      if (!t.scenario.trim() || !t.persona.trim() || !t.goal.trim() || !t.opening.trim() || t.rubric.length < 2) {
        return 'Rollenspiel unvollständig (Szenario, Rolle, Ziel, Einstieg oder Schema fehlt).';
      }
      return null;
    case 'lang':
      if (t.mode === 'dialog') {
        if (!t.turns?.length) return 'Sprach-Dialog hat keine Runden.';
        for (const tr of t.turns) {
          if (tr.options?.length) {
            if (hasDuplicateStrings(tr.options)) return 'Dialog-Optionen enthalten Dopplungen.';
            if (tr.correct !== undefined && (tr.correct < 0 || tr.correct >= tr.options.length)) {
              return 'Dialog-Option: "correct"-Index liegt außerhalb der Optionen.';
            }
          }
        }
      } else if (t.mode === 'conjugate') {
        if (!t.cloze?.trim() || (!t.accept?.length && (t.options?.length ?? 0) < 2)) {
          return 'Konjugations-Aufgabe ohne Lückensatz oder Lösung.';
        }
        if (t.options?.length && hasDuplicateStrings(t.options)) return 'Konjugations-Optionen enthalten Dopplungen.';
      } else if (!t.sentence?.trim() && !(t.mode === 'sentence' && (t.words?.length ?? 0) >= 2)) {
        return 'Sprach-Aufgabe ohne Zielsatz.';
      }
      return null;
    case 'shortcut':
      if (t.mode === 'palette') {
        if (!t.command?.trim() || (t.paletteOptions?.length ?? 0) < 2) return 'Command-Palette-Aufgabe ohne Befehl oder Optionen.';
        if (hasDuplicateStrings(t.paletteOptions ?? [])) return 'Command-Palette-Optionen enthalten Dopplungen.';
        if (!(t.paletteOptions ?? []).some((o) => o.trim().toLowerCase() === t.command!.trim().toLowerCase())) {
          return 'Der gesuchte Befehl fehlt in "paletteOptions".';
        }
      } else if (!t.keys?.length) {
        return 'Tastenkürzel-Aufgabe ohne "keys".';
      }
      return null;
    case 'terminal':
      if (!t.solution.trim() || !t.checks.length) return 'Terminal-Aufgabe ohne Musterbefehl oder Checks.';
      return null;
    case 'music':
      return t.music ? null : 'Musik-Aufgabe ohne Musik-Spezifikation.';
  }
}

async function runPythonWithBudget(code: string, calls: string[], budgetMs = 12_000) {
  if (typeof Worker === 'undefined') return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
  const { runPython } = await import('./codeRun');
  return Promise.race([
    runPython(code, calls),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), budgetMs)),
  ]);
}

/** Runs the AI's own solution in the real sandbox (JavaScript, SQL, local Java JDK, Python/Pyodide, and `breakCode`). Null = fine or sandbox unavailable. */
export async function codeSelfCheck(t: Task): Promise<string | null> {
  if (t.type === 'breakCode') {
    try {
      const probeCall = t.exampleInput !== undefined ? [t.callTemplate.replace(/\{\{input\}\}/g, t.exampleInput)] : [];
      if (t.lang === 'javascript') {
        if (typeof Worker === 'undefined') return null;
        const { runJs } = await import('./codeRun');
        const [bugRun, solRun] = await Promise.all([runJs(t.buggyCode, probeCall), runJs(t.solutionCode, probeCall)]);
        if (bugRun.compileError) return `breakCode (JavaScript) buggyCode hat einen Syntaxfehler: ${bugRun.compileError}`;
        if (solRun.compileError) return `breakCode (JavaScript) solutionCode hat einen Syntaxfehler: ${solRun.compileError}`;
        if (solRun.timedOut) return 'breakCode (JavaScript) solutionCode läuft in ein Timeout.';
        if (probeCall.length && solRun.results[0] && !solRun.results[0].ok) {
          return `breakCode (JavaScript) solutionCode wirft bei exampleInput einen Fehler: ${solRun.results[0].error}`;
        }
        return null;
      }
      if (t.lang === 'python') {
        const [bugRun, solRun] = await Promise.all([
          runPythonWithBudget(t.buggyCode, probeCall),
          runPythonWithBudget(t.solutionCode, probeCall),
        ]);
        if (!bugRun || !solRun) return null;
        if (bugRun.compileError) return `breakCode (Python) buggyCode hat einen Syntaxfehler: ${bugRun.compileError}`;
        if (solRun.compileError) return `breakCode (Python) solutionCode hat einen Syntaxfehler: ${solRun.compileError}`;
        if (solRun.timedOut) return 'breakCode (Python) solutionCode läuft in ein Timeout.';
        if (probeCall.length && solRun.results[0] && !solRun.results[0].ok) {
          return `breakCode (Python) solutionCode wirft bei exampleInput einen Fehler: ${solRun.results[0].error}`;
        }
        return null;
      }
    } catch {
      // sandbox not available: skip quietly
    }
    return null;
  }

  if (t.type !== 'code') return null;
  try {
    if (t.lang === 'javascript') {
      if (typeof Worker === 'undefined') return null;
      const { runJs, testResults } = await import('./codeRun');
      const run = await runJs(t.solution, t.tests.map((x) => x.call));
      if (run.timedOut) return 'Die Musterlösung (JavaScript) läuft in ein Zeitlimit (Endlosschleife?).';
      if (run.compileError) return `Die Musterlösung lässt sich nicht ausführen: ${run.compileError}`;
      const bad = testResults(t.tests, run).filter((r) => !r.ok);
      if (bad.length) return `Die Musterlösung besteht ${bad.length} von ${t.tests.length} eigenen Tests nicht (z. B. Test ${bad[0].n}: erwartet ${t.tests[bad[0].n - 1].expected}, bekommen ${'got' in bad[0] ? bad[0].got : bad[0].error}).`;
      return null;
    }
    if (t.lang === 'sql' && t.schema) {
      const { runSql } = await import('./codeRun');
      const r = await runSql(t.schema, t.solution);
      if ('error' in r) return `Die Musterlösung (SQL) läuft nicht: ${r.error}`;
      if (!r.rows.length) return 'Die Musterlösung (SQL) liefert keine einzige Zeile – die Beispieldaten passen vermutlich nicht.';
      return null;
    }
    if (!t.lang || t.lang === 'java') {
      const { buildHarness, harnessOffset, localJava, mapErrors, parseResults, runJavaLocal } = await import('./javaRun');
      const jdk = await localJava().catch(() => null);
      if (!jdk) return null;
      const run = await runJavaLocal(buildHarness(t.solution, t.tests));
      if (run === 'no-java') return null;
      if (run.timedOut) return 'Die Musterlösung (Java) bricht wegen Zeitüberschreitung ab (Endlosschleife?).';
      if (run.compileError) {
        const mapped = mapErrors(run.stderr, harnessOffset(t.tests)) || run.stderr.slice(0, 300);
        return `Die Musterlösung (Java) kompiliert nicht: ${mapped}`;
      }
      const parsed = parseResults(run.stdout, t.tests);
      const bad = parsed.results.filter((r) => !r.ok);
      if (bad.length) {
        return `Die Musterlösung (Java) besteht ${bad.length} von ${t.tests.length} eigenen Tests nicht (z. B. Test ${bad[0].n}: erwartet ${t.tests[bad[0].n - 1].expected}, bekommen ${bad[0].got ?? bad[0].error}).`;
      }
      return null;
    }
    if (t.lang === 'python') {
      const run = await runPythonWithBudget(t.solution, t.tests.map((x) => x.call));
      if (!run) return null;
      if (run.timedOut) return 'Die Musterlösung (Python) läuft in ein Zeitlimit (Endlosschleife?).';
      if (run.compileError) return `Die Musterlösung (Python) lässt sich nicht ausführen: ${run.compileError}`;
      const { testResults } = await import('./codeRun');
      const bad = testResults(t.tests, run).filter((r) => !r.ok);
      if (bad.length) {
        return `Die Musterlösung (Python) besteht ${bad.length} von ${t.tests.length} eigenen Tests nicht (z. B. Test ${bad[0].n}: erwartet ${t.tests[bad[0].n - 1].expected}, bekommen ${'got' in bad[0] ? bad[0].got : bad[0].error}).`;
      }
      return null;
    }
  } catch {
    // the check itself failed (e.g. no worker, no JDK, offline Pyodide): say nothing
  }
  return null;
}

/** What the lesson explained (hook, numbered bites, intro/theory, worked example, sample program) – so the check sees what may be asked. Pure – tested. */
export function explanationOf(set: PracticeSet): string {
  const parts = [
    set.hook ? `EINSTIEG: ${biteTextOf(set.hook)}` : '',
    ...(set.bites ?? []).map((b, i) => `HÄPPCHEN ${i + 1}${b.title ? ` (${b.title})` : ''}:\n${biteTextOf(b)}`),
    set.theory ?? '',
    set.bites?.length ? '' : set.intro,
    set.example ? `Beispiel: ${set.example.problem} ${set.example.steps.join(' ')}` : '',
    set.program
      ? `Beispielprogramm (${set.program.lang}):\n${set.program.code}${set.program.trace?.length ? '\nAblauf: ' + set.program.trace.map((tr) => tr.note).filter(Boolean).join('; ') : ''}`
      : '',
    ...(set.figures ?? [])
      .filter((f) => f.diagram.type === 'workspace')
      .map((f) => {
        const d = f.diagram as Extract<typeof f.diagram, { type: 'workspace' }>;
        return `Oberfläche (${d.app || d.title || 'App'}): ` + d.regions.map((rg) => `${rg.label}${rg.note ? ` (${rg.note})` : ''}`).join(', ');
      }),
  ].filter((x) => x && x.trim());
  return parts.join('\n').slice(0, 9000);
}

/**
 * Deterministic pre-check flagging tasks that reference commands, imports, methods, or technical terms
 * never explained (or only barely name-dropped without explanation) in `bites`/`example`/`program`
 * (or placed too early via `afterBite`). Pure – tested.
 */
export function unexplainedTaskTerms(task: Task, set: PracticeSet): string | null {
  const rawSymbols = extractTaskCodeSymbols(task);
  if (!rawSymbols.length) return null;
  // For code tasks, ignore identifiers already declared in the starter template (e.g. `Solution`, `lastDigit`, `Solution.lastDigit`)
  const starterLow = task.type === 'code' ? task.starter.toLowerCase() : '';
  const isInStarter = (sym: string) => {
    if (!starterLow) return false;
    const low = sym.toLowerCase();
    if (starterLow.includes(low)) return true;
    if (low.includes('.')) {
      const segs = low.split('.').filter(Boolean);
      if (segs.length >= 2 && segs.every((seg) => starterLow.includes(seg))) return true;
    }
    return false;
  };
  const symbols = starterLow ? rawSymbols.filter((sym) => !isInStarter(sym)) : rawSymbols;
  if (!symbols.length) return null;
  const fullText = explanationOf(set);
  if (!fullText.trim()) return null;

  const missingInLesson = symbols.filter((sym) => !symbolPresentInText(sym, fullText));
  if (missingInLesson.length > 0) {
    return `Unerklärte Befehle/Zeichen/Begriffe in der Aufgabe: ${missingInLesson.slice(0, 6).map((x) => `„${x}“`).join(', ')} kommen in keiner Erklärung (bites/example/program) vor – ersetze sie durch Klartext oder erkläre jedes Symbol direkt verständlich (Bedeutung in Worten) bzw. passe die Aufgabe streng an die tatsächlich erklärten Inhalte an.`;
  }

  // Catch bare name-dropping of qualified library APIs/constants (e.g. „Math.abs(n) % 10 tut es immer“ without explaining Math.abs)
  const barelyMentioned = symbols.filter(
    (sym) => sym.includes('.') && !symbolExplainedInText(sym, fullText, set.commands),
  );
  if (barelyMentioned.length > 0) {
    return `Nur beiläufig erwähnt, aber NICHT erklärt: ${barelyMentioned.slice(0, 6).map((x) => `„${x}“`).join(', ')} wird in den Häppchen nicht mit Wirkung/Beispiel erklärt – formuliere Aufgabe/Musterlösung/Hinweise entweder ohne diesen Befehl oder ergänze im Aufgabentext eine klare 1-Satz-Erklärung (Wirkung + Beispiel).`;
  }

  if (typeof task.afterBite === 'number' && (set.bites?.length ?? 0) > 0 && task.afterBite < set.bites!.length - 1) {
    const upToText = explanationUpToBite(set, task.afterBite);
    const tooEarly = symbols.filter((sym) => !symbolPresentInText(sym, upToText));
    if (tooEarly.length > 0) {
      return `Verfrühtes afterBite (${task.afterBite}): ${tooEarly.slice(0, 6).map((x) => `„${x}“`).join(', ')} werden erst nach Häppchen ${task.afterBite + 1} erklärt – Aufgabe erst nach der vollständigen Erklärung stellen (afterBite entfernen).`;
    }
  }

  return null;
}

/** The AI check of a whole set; `notes` = what the checks without AI found per task number (from 1). */
export function verifyPrompt(set: PracticeSet, notes: Record<number, string> = {}, extraRule = ''): Prompt {
  const tasks = taskList(set);
  const explained = explanationOf(set);
  const hasNotes = Object.keys(notes).length > 0;
  const list = tasks.map((t, k) => `AUFGABE ${k + 1}${notes[k + 1] ? ` – BEFUND: ${notes[k + 1]}` : ''}:\n${JSON.stringify(t).slice(0, 4000)}`).join('\n\n');
  return {
    system: `Du prüfst Übungsaufgaben, bevor Lernende sie lösen – wie ein sorgfältiger Tutor. ${LANG_RULE}
${extraRule ? extraRule + '\n' : ''}Prüfe JEDE Aufgabe:
1. Ist die angegebene Lösung/Antwort wirklich richtig? Rechne bzw. löse sie selbst. Bei "order"-Aufgaben besonders genau prüfen: Steht "items[0]" → "items[1]" → … wirklich in der sachlich/zeitlich RICHTIGEN Reihenfolge (stimmig mit "explain", nicht versehentlich schon gemischt)? Falls nicht, sortiere "items" exakt richtig.
2. Enthält die Aufgabe alle Angaben, die man zum Lösen braucht?
3. Ist sie eindeutig – gibt es genau eine richtige Antwort (oder sind die Alternativen als richtig hinterlegt)?
4. Fallaufgaben: Erfüllt die Musterlösung jedes Kriterium des Schemas, und verlangt das Schema nichts, was nicht in der Musterlösung steht?
5. Code: Passen Tests, Startcode und Musterlösung zusammen? Ein BEFUND aus dem Ausführen ist verlässlich.
6. Passt der Aufgabentyp zum Thema? Eine unpassende Aufgabe (z. B. eine Rechentabelle mit erfundenen Zahlen zu einem Theorie-Thema) ersetzt du durch einen passenden Typ zum selben Inhalt.
${explained ? '7. Wurde alles, was die Aufgabe (inkl. Musterlösung und Hinweise „hints“!) verlangt, ausdrücklich UND verständlich in der ERKLÄRUNG DER LEKTION erklärt (insbesondere bei Reihenfolge-Aufgaben „order“, Lücken „cloze“, Fehlersuche „spotError“ und „code“)? Prüfe JEDEN Befehl, jeden Import, jede Bibliotheksfunktion/Konstante (z. B. „Math.abs“, „Integer.MIN_VALUE“, „Arrays.sort“), JEDES mathematische/statistische Symbol bzw. jeden griechischen Buchstaben (z. B. $\\bar{x}$, $\\mu$, $\\sigma$, $\\sum$, $\\hat{p}$, $\\alpha$) und jede Abkürzung bzw. jeden Fachbegriff (z. B. „IPv4“, „Orderbuch“)! ACHTUNG – bloßes Name-Dropping in einem Halbsatz (z. B. „Math.abs(n) % 10 tut es immer“ oder unerklärtes $\\bar{x}$ / $\\mu$) zählt NICHT als Erklärung! Wenn ein Befehl oder Symbol gar nicht oder nur beiläufig erwähnt wurde (oder per „afterBite“ zu früh kommt): (a) formuliere Aufgabe/Musterlösung/Hinweise so um, dass sie AUSSCHLIESSLICH mit den wirklich erklärten Mitteln bzw. verständlichem Klartext („Stichproben-Durchschnitt“ statt unerklärtem $\\bar{x}$) lösbar sind, ODER (b) ergänze direkt im Aufgabentext eine klare 1-Satz-Erklärung (z. B. „Hinweis: $\\bar{x}$ (sprich x-quer) steht für den Durchschnitt der Stichprobe.“), niemals erst in den Hinweisen verstecken!\n' : ''}
Liste NUR Aufgaben mit einem echten Fehler. Korrigiere sie so wenig wie nötig (gleicher Typ, gleiches Thema, gleiche Schwierigkeit) und gib die vollständige korrigierte Aufgabe im selben JSON-Format zurück. Eine Aufgabe, die sich nicht sinnvoll reparieren lässt, kommt in "drop".
Format: {"fixes":[{"task":3,"why":"kurzer Grund","fixed":{…vollständige Aufgabe…}}],"drop":[5]} – ist alles in Ordnung: {"fixes":[],"drop":[]}.
Antworte ausschließlich mit gültigem JSON.`,
    user: `THEMA: ${set.topic}${explained ? `\n\nERKLÄRUNG DER LEKTION (nur das wurde erklärt):\n${explained}` : ''}\n\n${list}`,
    maxTokens: hasNotes ? 6000 : 2200,
    json: true,
  };
}

export type VerifyResult = { fixes: { index: number; why: string; task: Task }[]; drop: number[] };

/** The AI's verdict, made safe: only valid repairs, at most half of the tasks changed, at least 3 core tasks left. Pure – tested. */
export function parseVerify(raw: unknown, set: PracticeSet): VerifyResult {
  const r = (raw ?? {}) as { fixes?: unknown; drop?: unknown };
  const n = taskList(set).length;
  const fixes: VerifyResult['fixes'] = [];
  for (const f of Array.isArray(r.fixes) ? r.fixes : []) {
    const o = (f ?? {}) as { task?: unknown; why?: unknown; fixed?: unknown };
    const index = Number(o.task) - 1;
    if (!Number.isInteger(index) || index < 0 || index >= n || fixes.some((x) => x.index === index)) continue;
    const task = parseTask(o.fixed);
    if (task) fixes.push({ index, why: String(o.why ?? '').slice(0, 300), task });
  }
  let drop = [...new Set((Array.isArray(r.drop) ? r.drop : []).map((x) => Number(x) - 1))].filter((k) => Number.isInteger(k) && k >= 0 && k < n && !fixes.some((f) => f.index === k));
  const core = set.progress.filter((p) => !p.extra).length || n;
  const max = Math.floor(n / 2);
  const keepFix = fixes.slice(0, max);
  drop = drop.slice(0, Math.max(0, Math.min(max - keepFix.length, core - 3)));
  return { fixes: keepFix, drop };
}

/** Not touched yet: no try, no hint, nothing looked at – only such tasks may be changed. */
export const untouched = (p?: ProblemProgress) => !p || (!p.solved && !p.tries && !p.hints && !p.shown && !p.dunno);

/** The set with the repairs applied – only to untouched tasks; tasks and progress stay in step. Pure – tested. */
export function applyVerify(set: PracticeSet, v: VerifyResult): { patch: Pick<PracticeSet, 'tasks' | 'progress'>; fixed: number; dropped: number } {
  const tasks = [...taskList(set)];
  const progress = [...set.progress];
  let fixed = 0;
  for (const f of v.fixes) {
    if (!untouched(progress[f.index])) continue;
    tasks[f.index] = { ...f.task, ...(tasks[f.index].level && !f.task.level ? { level: tasks[f.index].level } : {}) };
    progress[f.index] = { ...(progress[f.index] ?? { tries: 0, hints: 0 }), fixed: true };
    fixed++;
  }
  const gone = new Set(v.drop.filter((k) => untouched(progress[k])));
  return {
    patch: { tasks: tasks.filter((_, k) => !gone.has(k)), progress: progress.filter((_, k) => !gone.has(k)) },
    fixed,
    dropped: gone.size,
  };
}
