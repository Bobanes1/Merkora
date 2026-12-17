/**
 * The counter-check of AI-made tasks before they are solved: first what can be checked without AI
 * (plausibility, running the AI's own code solution against its own tests), then one AI call that checks
 * every task like a careful tutor and repairs broken ones. Only untouched tasks are changed.
 * The pure parts are tested in scripts/test-srs.mts.
 */
import { LANG_RULE, type Prompt } from './ai';
import { parseTask, taskList, type Bite, type PracticeSet, type ProblemProgress, type Task } from './practice';

const TECH_ACRONYM_RE =
  /\b(IPv[46]|HTTPS?|DNS|DHCP|TCP|UDP|TLS|SSL|SQL|NoSQL|HTML|CSS|JSON|XML|YAML|DOM|URL|URI|API|REST|GraphQL|CPU|GPU|RAM|ROM|ALU|SMTP|IMAP|SSH|FTP|UML|ORM|FIFO|LIFO|BGB|ZGB|StGB|ABGB|SchKG)\b/g;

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
      return [t.title ?? '', t.task, t.starter, t.solution, ...t.tests.map((x) => x.call)];
    case 'calc':
      return [t.problem, t.answer.value, ...(t.answer.options ?? [])];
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
  }
}

const SKIP_QUALIFIED_TLDS = new Set(['de', 'ch', 'at', 'com', 'org', 'net', 'io', 'edu', 'pdf', 'png', 'jpg', 'svg', 'docx', 'pptx', 'txt', 'csv', 'json']);

/**
 * Extracts concrete code commands, imports, method calls, camelCase API identifiers, and technical acronyms
 * from a task without flagging ordinary prose words. Pure – tested.
 */
const SHORTCUT_MOD_WORD_RE =
  /(?:Strg|Ctrl|Cmd|Command|Control|Alt|Option|Shift)\s*\+\s*(?:(?:Strg|Ctrl|Cmd|Command|Control|Alt|Option|Shift)\s*\+\s*)*(?:[A-Za-z0-9]|F(?:1[0-2]|[1-9])|Enter|Return|Eingabe|Tab|Esc(?:ape)?|Space|Leertaste|[+\-.,/])/gi;
const SHORTCUT_CMD_SYMBOL_RE =
  /⌘\s*\+?\s*(?:(?:Shift|Alt|Option|Ctrl|Strg)\s*\+\s*)*(?:[A-Za-z0-9]|F(?:1[0-2]|[1-9])|Enter|Tab|[+\-.,/])/gi;

function normShortcutToken(tok: string): string {
  const k = tok.trim().toLowerCase();
  if (k === 'strg' || k === 'control' || k === 'ctrl' || k === 'cmd' || k === 'command' || k === '⌘') return 'ctrl';
  if (k === 'option' || k === 'alt' || k === '⌥') return 'alt';
  if (k === 'shift' || k === '⇧') return 'shift';
  if (k === 'eingabe' || k === 'return') return 'enter';
  return k;
}

function normShortcutCombo(raw: string): string {
  const cleaned = raw.replace(/⌘\s*(?=[A-Za-z0-9+\-])/g, '⌘+');
  const parts = cleaned
    .split(/\s*\+\s*/)
    .map(normShortcutToken)
    .filter(Boolean);
  // Preserve trailing '-' when the shortcut was e.g. 'Alt+-' -> ['alt', '-'] (Wait: '+' followed by '-')
  if (/\+\s*-$/.test(raw.trim())) parts.push('-');
  const mods: string[] = [];
  const rest: string[] = [];
  for (const p of parts) {
    if ((p === 'ctrl' || p === 'alt' || p === 'shift') && !mods.includes(p)) mods.push(p);
    else rest.push(p);
  }
  const modOrder = ['ctrl', 'alt', 'shift'];
  mods.sort((a, b) => modOrder.indexOf(a) - modOrder.indexOf(b));
  return [...mods, ...rest].join('+');
}

export function extractShortcutCombos(text: string): string[] {
  if (!text) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const re of [SHORTCUT_MOD_WORD_RE, SHORTCUT_CMD_SYMBOL_RE]) {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) {
      const raw = m[0].trim();
      const norm = normShortcutCombo(raw);
      if (!norm || seen.has(norm)) continue;
      seen.add(norm);
      out.push(raw.replace(/\s*\+\s*/g, '+'));
    }
  }
  return out;
}

export function extractSymbolsFromText(raw: string, opts?: { includeShortcuts?: boolean }): string[] {
  if (!raw) return [];
  const found: string[] = [];
  const seen = new Set<string>();
  const add = (sym: string) => {
    const clean = sym.trim();
    if (clean.length < 2) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    found.push(clean);
  };

  if (opts?.includeShortcuts) {
    for (const sc of extractShortcutCombos(raw)) add(sc);
  }

  // 1) import statements (e.g. "import iip.*", "import java.util.Scanner")
  for (const m of raw.matchAll(/\bimport\s+[A-Za-z_][\w.*]*/g)) {
    add(m[0].replace(/\s+/g, ' '));
  }

  // 2) qualified identifiers / method calls (e.g. "Studio.open", "scene.fillRectangle")
  for (const m of raw.matchAll(/\b([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)+)\b/g)) {
    const segs = m[1].split('.');
    const tail = segs[segs.length - 1].toLowerCase();
    if (SKIP_QUALIFIED_TLDS.has(tail)) continue;
    if (!segs.some((seg) => seg.length >= 3)) continue;
    add(m[1]);
  }

  // 3) lowercase method/function calls without space before '(' (e.g. "setColor(", "fillRectangle(", "println(")
  for (const m of raw.matchAll(/\b([a-z_][A-Za-z0-9_]{2,})\(/g)) {
    const name = m[1];
    // avoid duplicate if already covered by an Obj.name match
    if (!found.some((existing) => existing.toLowerCase().endsWith('.' + name.toLowerCase()))) {
      add(name);
    }
  }

  // 4) camelCase identifiers (e.g. "setColor", "fillRectangle") even without parentheses
  for (const m of raw.matchAll(/\b([a-z]+[A-Z][A-Za-z0-9_]*)\b/g)) {
    const name = m[1];
    if (!found.some((existing) => existing.toLowerCase().endsWith('.' + name.toLowerCase()))) {
      add(name);
    }
  }

  // 5) explicit backtick-quoted commands/methods like `setColor(255, 0, 0)` or `Studio.open`
  for (const m of raw.matchAll(/`([^`\n]{3,60})`/g)) {
    const inner = m[1].trim();
    if (!inner || /^[0-9.,\s+\-*/=<>]+$/.test(inner)) continue;
    if (/^[A-Za-z_][\w.*]*\s*\(/.test(inner)) {
      const fn = inner.slice(0, inner.indexOf('(')).trim();
      if (fn.includes('.') || /^[a-z_][A-Za-z0-9_]{2,}$/.test(fn)) {
        if (!found.some((existing) => existing.toLowerCase().endsWith('.' + fn.toLowerCase()))) {
          add(fn);
        }
      }
    } else if (/^import\s+[A-Za-z_][\w.*]*$/i.test(inner)) {
      add(inner.replace(/\s+/g, ' '));
    }
  }

  // 6) known technical & legal acronyms
  for (const m of raw.matchAll(TECH_ACRONYM_RE)) {
    add(m[1]);
  }

  return found;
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

/** Joins the learner-facing explanation strings of a single bite. */
export function biteTextOf(b: Bite): string {
  return [b.title, b.text, b.analogy ?? '', b.takeaway ?? '', b.pitfall ?? '']
    .map((x) => x.trim())
    .filter(Boolean)
    .join('\n');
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

/** Checks case-insensitively whether a symbol/command or acronym was actually mentioned in `haystack`. Pure – tested. */
export function symbolPresentInText(symbol: string, haystack: string): boolean {
  const s = symbol.trim().toLowerCase();
  const h = haystack.toLowerCase();
  if (!s || !h) return false;
  if (s.includes('+') || /^f(?:1[0-2]|[1-9])$/.test(s)) {
    const targetNorm = normShortcutCombo(symbol);
    if (targetNorm.includes('+')) {
      const hayCombos = extractShortcutCombos(haystack).map(normShortcutCombo);
      if (hayCombos.includes(targetNorm)) return true;
      // Also accept macOS alias without explicit '+' match or reversed modifier spacing
      const altForm = targetNorm.replace(/^ctrl\+/, 'strg+');
      if (h.includes(targetNorm) || h.includes(altForm)) return true;
    } else if (new RegExp(`\\b${s}\\b`, 'i').test(haystack)) {
      return true;
    }
  }
  if (s.startsWith('import ')) {
    const pkg = s.slice(7).trim().replace(/\.\*$/, '');
    return h.includes(s) || (h.includes('import') && !!pkg && h.includes(pkg));
  }
  if (/^[A-Za-z0-9]+$/.test(symbol) && symbol === symbol.toUpperCase()) {
    // Acronym boundary check so "OR" doesn't match inside "order"
    const esc = symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${esc}\\b`, 'i').test(haystack);
  }
  if (h.includes(s)) return true;
  // For camelCase/method names (e.g. `scene.fillRectangle` in explanation vs `fillRectangle` or vice versa),
  // match qualified method when both parts or exact tail appear only if symbol itself isn't already qualified with a distinct class (`Studio.open`).
  if (s.includes('.')) {
    const [head, ...rest] = s.split('.');
    const tail = rest.join('.');
    return h.includes(s) || (head === 'scene' && !!tail && h.includes(tail));
  }
  return false;
}

/** Obvious mistakes a task can have, found without AI (null = nothing noticed). Pure – tested. */
export function plausibility(t: Task): string | null {
  switch (t.type) {
    case 'estimate':
      if (!(t.answer >= t.min && t.answer <= t.max)) return `Die Lösung ${t.answer} liegt außerhalb des Schiebereglers (${t.min}–${t.max}).`;
      return null;
    case 'calc':
      if (t.answer.type === 'choice' && t.answer.options?.length && !t.answer.options.some((o) => o.trim().toLowerCase() === t.answer.value.trim().toLowerCase()))
        return 'Die richtige Antwort steht nicht unter den Auswahlmöglichkeiten.';
      return null;
    case 'case':
      if (!t.solution.trim()) return 'Die Musterlösung fehlt.';
      return null;
    case 'explain':
      if (!t.solution.trim()) return 'Die Mustererklärung fehlt.';
      if (t.keyPoints.length < 2) return 'Es gibt zu wenige Kernpunkte.';
      return null;
    case 'spotError':
      if (t.steps.length < 3) return 'Es braucht mindestens 3 Schritte für die Fehlersuche.';
      if (!Number.isInteger(t.errorIndex) || t.errorIndex < 0 || t.errorIndex >= t.steps.length) return 'Der fehlerhafte Schritt (errorIndex) liegt außerhalb der Schritte.';
      if (t.fixes?.length && (!Number.isInteger(t.correctFix) || (t.correctFix ?? -1) < 0 || (t.correctFix ?? 0) >= t.fixes.length))
        return 'Die richtige Korrektur (correctFix) liegt außerhalb der Optionen.';
      return null;
    case 'code':
      if (!t.solution.trim()) return 'Die Musterlösung fehlt.';
      if (t.lang !== 'sql' && !t.tests.length) return 'Es gibt keine Tests.';
      return null;
    default:
      return null;
  }
}

/** Runs the AI's own solution of a JavaScript or SQL task: does it pass its own tests? Null = fine or not checkable. */
export async function codeSelfCheck(t: Task): Promise<string | null> {
  if (t.type !== 'code') return null;
  try {
    if (t.lang === 'javascript') {
      const { runJs, testResults } = await import('./codeRun');
      const run = await runJs(t.solution, t.tests.map((x) => x.call));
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
  } catch {
    // the check itself failed (e.g. no worker): say nothing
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

const GENERIC_CHECK_WORDS = new Set([
  'richtig', 'falsch', 'stimmt', 'beides', 'keines', 'allem', 'immer', 'niemals', 'später', 'sofort',
  'vorher', 'nachher', 'dadurch', 'deshalb', 'einfach', 'schneller', 'weniger', 'größer', 'kleiner',
  'unteren', 'oberen', 'linken', 'rechten', 'ganzen', 'einzelnen', 'automatisch', 'unterschied',
]);

/**
 * Checks whether an inline `bite.check` tests shortcuts, commands, acronyms, or domain UI nouns
 * that were never actually introduced in `bite` or `prevBites`. Pure – tested.
 */
export function unexplainedBiteCheck(bite: Bite, prevBites: Bite[] = []): string | null {
  const c = bite.check;
  if (!c) return null;
  const visible = [bite, ...prevBites].map(biteTextOf).join('\n');
  if (!visible.trim()) return null;

  let checkSurface = '';
  let answerText = '';
  if (c.type === 'estimate') return null;
  if (c.type === 'tf') {
    checkSurface = c.statement;
  } else if (c.type === 'reveal') {
    checkSurface = `${c.q}\n${c.answer}`;
    answerText = c.answer;
  } else if (c.type === 'gap') {
    const filled = c.prompt.replace(/_{2,}/g, c.answer[0] ?? '');
    checkSurface = `${c.prompt}\n${filled}\n${c.answer[0] ?? ''}`;
    answerText = c.answer[0] ?? '';
  } else {
    const opt = c.options[c.correct] ?? '';
    checkSurface = `${c.q}\n${opt}`;
    answerText = opt;
  }

  const syms = extractSymbolsFromText(checkSurface, { includeShortcuts: true });
  const missing = syms.filter((sym) => !symbolPresentInText(sym, visible));
  if (missing.length > 0) {
    return `Unerklärter Begriff/Shortcut im Häppchen-Check („${missing.join(', ')}“ nicht im Häppchen-Text erklärt).`;
  }

  // For concise choice answers naming a concrete UI element/domain term (e.g. "In der Statusleiste ganz unten"),
  // ensure at least one salient term from that option appears in the bite text.
  if ((c.type === undefined || c.type === 'choice') && answerText.trim().split(/\s+/).length <= 7) {
    const visLow = visible.toLowerCase();
    const nouns = [...answerText.matchAll(/\b([A-ZÄÖÜ][a-zäöüß-]{5,})\b/g)]
      .map((m) => m[1])
      .filter((w) => !GENERIC_CHECK_WORDS.has(w.toLowerCase()));
    const anyUIQuestion = /\b(wo\s+(?:find|sieh|steh|lieg)\w*|welch\w*\s+(?:leiste|bereich|fenster|panel|quadrant|menü|tab))/i.test(c.q);
    if (anyUIQuestion && nouns.length > 0) {
      const covered = nouns.some((w) => visLow.includes(w.slice(0, 6).toLowerCase()));
      if (!covered) {
        return `Unerklärtes UI-Element im Häppchen-Check („${nouns.join(', ')}“ nicht im Häppchen erklärt).`;
      }
    }
  }

  return null;
}

/** Drops inline `bite.check` blocks that ask about shortcuts, commands, or UI elements missing from `bites`. Pure – tested. */
export function sanitizeBiteChecks(bites: Bite[]): Bite[] {
  const out: Bite[] = [];
  for (const b of bites) {
    if (b.check && unexplainedBiteCheck(b, out) !== null) {
      const { check: _drop, ...rest } = b;
      void _drop;
      out.push(rest);
    } else {
      out.push(b);
    }
  }
  return out;
}

/**
 * Deterministic pre-check flagging tasks that reference commands, imports, methods, or technical terms
 * never explained in `bites`/`example`/`program` (or placed too early via `afterBite`). Pure – tested.
 */
export function unexplainedTaskTerms(task: Task, set: PracticeSet): string | null {
  const symbols = extractTaskCodeSymbols(task);
  if (!symbols.length) return null;
  const fullText = explanationOf(set);
  if (!fullText.trim()) return null;

  const missingInLesson = symbols.filter((sym) => !symbolPresentInText(sym, fullText));
  if (missingInLesson.length > 0) {
    return `Unerklärte Befehle/Begriffe in der Aufgabe: ${missingInLesson.slice(0, 6).map((x) => `„${x}“`).join(', ')} kommen in keiner Erklärung (bites/example/program) vor – ersetze oder passe die Aufgabe streng an die tatsächlich erklärten Inhalte an.`;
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
  const list = tasks.map((t, k) => `AUFGABE ${k + 1}${notes[k + 1] ? ` – BEFUND: ${notes[k + 1]}` : ''}:\n${JSON.stringify(t).slice(0, 4000)}`).join('\n\n');
  return {
    system: `Du prüfst Übungsaufgaben, bevor Lernende sie lösen – wie ein sorgfältiger Tutor. ${LANG_RULE}
${extraRule ? extraRule + '\n' : ''}Prüfe JEDE Aufgabe:
1. Ist die angegebene Lösung/Antwort wirklich richtig? Rechne bzw. löse sie selbst.
2. Enthält die Aufgabe alle Angaben, die man zum Lösen braucht?
3. Ist sie eindeutig – gibt es genau eine richtige Antwort (oder sind die Alternativen als richtig hinterlegt)?
4. Fallaufgaben: Erfüllt die Musterlösung jedes Kriterium des Schemas, und verlangt das Schema nichts, was nicht in der Musterlösung steht?
5. Code: Passen Tests, Startcode und Musterlösung zusammen? Ein BEFUND aus dem Ausführen ist verlässlich.
6. Passt der Aufgabentyp zum Thema? Eine unpassende Aufgabe (z. B. eine Rechentabelle mit erfundenen Zahlen zu einem Theorie-Thema) ersetzt du durch einen passenden Typ zum selben Inhalt.
${explained ? '7. Wurde alles, was die Aufgabe verlangt, ausdrücklich in der ERKLÄRUNG DER LEKTION behandelt (insbesondere bei Reihenfolge-Aufgaben „order“, Lücken „cloze“, Fehlersuche „spotError“ und „code“)? Prüfe JEDEN Befehl, jeden Import, jeden Methodennamen, jede Abkürzung (z. B. „IPv4“, „Orderbuch“) und jede Reihenfolge-Regel! Fragt eine Aufgabe etwas ab, das nicht ausdrücklich vorher erklärt wurde – oder steht sie per „afterBite“ zu früh – ersetze sie streng durch eine Aufgabe zum tatsächlich erklärten Inhalt (ggf. ohne „afterBite“) oder nimm sie in „drop“ auf!\n' : ''}
Liste NUR Aufgaben mit einem echten Fehler. Korrigiere sie so wenig wie nötig (gleicher Typ, gleiches Thema, gleiche Schwierigkeit) und gib die vollständige korrigierte Aufgabe im selben JSON-Format zurück. Eine Aufgabe, die sich nicht sinnvoll reparieren lässt, kommt in "drop".
Format: {"fixes":[{"task":3,"why":"kurzer Grund","fixed":{…vollständige Aufgabe…}}],"drop":[5]} – ist alles in Ordnung: {"fixes":[],"drop":[]}.
Antworte ausschließlich mit gültigem JSON.`,
    user: `THEMA: ${set.topic}${explained ? `\n\nERKLÄRUNG DER LEKTION (nur das wurde erklärt):\n${explained}` : ''}\n\n${list}`,
    maxTokens: 6000,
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
