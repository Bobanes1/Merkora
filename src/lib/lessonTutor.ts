/**
 * Builds step-aware context and quick-question suggestions for the in-lesson AI Tutor (Pip).
 * Pure – tested in scripts/test-srs.mts.
 */
import { parseAnnotateMarkup } from './annotateTask';
import { langRuleFor, pickLang, type UiLang } from './i18n';
import type { TerminalCheck } from './linuxSim';
import { DOMAIN_LABEL, type PracticeSet, type SkillDepth, type Task } from './practice';
import { spreadClip } from './sample';
import { diagramClickableParts } from './tasks';

type LessonTutorFocusBase =
  | { kind: 'hook'; label: string; title: string; text: string; analogy?: string; takeaway?: string }
  | { kind: 'concept'; label: string; title: string; text: string; analogy?: string; pitfall?: string; takeaway?: string }
  | { kind: 'example'; label: string; problem?: string; steps?: string[]; answer?: string; code?: string }
  | { kind: 'task'; label: string; taskIndex: number; task: Task; settled: boolean; solved: boolean; lastWrong?: string }
  | { kind: 'overview'; label: string };

export type LessonTutorFocus = LessonTutorFocusBase & {
  /** Optional learner-blueprint style hint forwarded into the system prompt. */
  tutorStyleHint?: string;
};

export type LessonTutorContextInput = {
  set: PracticeSet;
  lessonTitle?: string;
  skillTitle?: string;
  level?: string;
  depth?: SkillDepth;
  focus?: LessonTutorFocus;
  uiLang?: UiLang;
  displayName?: string;
  tutorStyleHint?: string;
};

function formatTerminalCheck(c: TerminalCheck): string {
  const prefix = c.label ? `${c.label}: ` : '';
  if (c.kind === 'fileExists') return `${prefix}Datei existiert (${c.path})`;
  if (c.kind === 'dirExists') return `${prefix}Ordner existiert (${c.path})`;
  if (c.kind === 'fileContains') return `${prefix}Datei ${c.path} enthält „${c.text}“`;
  if (c.kind === 'cwdIs') return `${prefix}Arbeitsverzeichnis ist ${c.path}`;
  if (c.kind === 'commandRan') return `${prefix}Befehl passt zu /${c.pattern}/`;
  return `${prefix}Ausgabe enthält „${c.text}“`;
}

/** Compact readable summary of any active or classic PracticeSet task for the tutor prompt. */
export function describeTaskForTutor(task: Task, includeSolution: boolean, lastAttempt?: string): string {
  const lines: string[] = [`Typ: ${task.type}`];
  if (task.type === 'calc') {
    lines.push(`Aufgabe: ${task.problem}`);
    if (task.answer.options?.length) lines.push(`Optionen: ${task.answer.options.join(' | ')}`);
    if (includeSolution) {
      lines.push(`Referenz-Ergebnis: ${task.answer.value}`);
      if (task.steps.length) lines.push(`Lösungsweg: ${task.steps.join(' -> ')}`);
    }
  } else if (task.type === 'code') {
    lines.push(`Titel: ${task.title}`);
    lines.push(`Aufgabe: ${task.task}`);
    if (task.starter) lines.push(`Startcode:\n\`\`\`${task.lang || 'java'}\n${task.starter}\n\`\`\``);
    if (includeSolution && task.solution) {
      lines.push(`Musterlösung:\n\`\`\`${task.lang || 'java'}\n${task.solution}\n\`\`\``);
    }
  } else if (task.type === 'order') {
    lines.push(`Aufgabe: ${task.prompt}`);
    if (includeSolution) lines.push(`Richtige Reihenfolge: ${task.items.join(' -> ')}`);
  } else if (task.type === 'classify') {
    lines.push(`Aufgabe: ${task.prompt}`);
    lines.push(`Kategorien: ${task.groups.join(', ')}`);
    lines.push(`Elemente: ${task.items.map((it) => it.text).join('; ')}`);
    if (includeSolution) {
      lines.push(`Zuordnung: ${task.items.map((it) => `${it.text} -> ${task.groups[it.group] ?? ''}`).join('; ')}`);
    }
  } else if (task.type === 'cloze') {
    lines.push(`Aufgabe: ${task.prompt}`);
    lines.push(`Text: ${task.text}`);
    if (includeSolution) lines.push(`Lücken: ${task.gaps.map((g, k) => `{{${k + 1}}}=${g[0]}`).join(', ')}`);
  } else if (task.type === 'multi') {
    lines.push(`Aufgabe: ${task.prompt}`);
    lines.push(`Aussagen: ${task.options.join(' | ')}`);
    if (includeSolution) lines.push(`Richtig: ${task.correct.map((c) => task.options[c]).filter(Boolean).join(' | ')}`);
  } else if (task.type === 'case') {
    lines.push(`Sachverhalt: ${task.facts}`);
    lines.push(`Frage: ${task.question}`);
    if (includeSolution && task.solution) lines.push(`Musterlösung: ${task.solution}`);
  } else if (task.type === 'spotError') {
    lines.push(`Aufgabe: ${task.prompt}`);
    if (task.context) lines.push(`Kontext: ${task.context}`);
    lines.push(`Schritte:\n${task.steps.map((s, k) => `${k + 1}. ${s}`).join('\n')}`);
    if (includeSolution) lines.push(`Fehler in Schritt ${task.errorIndex + 1}${task.fixes?.[task.correctFix ?? 0] ? `: ${task.fixes[task.correctFix ?? 0]}` : ''}`);
  } else if (task.type === 'estimate') {
    lines.push(`Schätzfrage: ${task.prompt} (Bereich ${task.min}–${task.max}${task.unit ? ' ' + task.unit : ''})`);
    if (includeSolution) lines.push(`Richtwert: ${task.answer}${task.unit ? ' ' + task.unit : ''}`);
  } else if (task.type === 'explain') {
    lines.push(`Aufgabe: ${task.prompt} (Begriff: ${task.concept})`);
    if (includeSolution && task.solution) lines.push(`Mustererklärung: ${task.solution}`);
  } else if (task.type === 'scenario') {
    lines.push(`Szenario: ${task.prompt}`);
    const startNode = task.nodes.find((n) => n.id === task.start);
    if (startNode) lines.push(`Ausgangslage: ${startNode.text}`);
  } else if (task.type === 'roleplay') {
    lines.push(`Rollenspiel: ${task.prompt} | Ziel: ${task.goal} | Persona: ${task.persona}`);
  } else if (task.type === 'sheet') {
    lines.push(`Tabellen-Aufgabe: ${task.prompt}`);
    if (includeSolution) lines.push(`Erwartete Formeln: ${JSON.stringify(task.expect)}`);
  } else if (task.type === 'label') {
    lines.push(`Beschriften: ${task.prompt} (Begriffe: ${task.labels.join(', ')})`);
  } else if (task.type === 'lang') {
    lines.push(`Sprach-Aufgabe (${task.mode}): ${task.prompt}${task.sentence ? ` | Satz: ${task.sentence}` : ''}`);
    if (includeSolution && task.translation) lines.push(`Übersetzung: ${task.translation}`);
  } else if (task.type === 'music') {
    lines.push(`Musik-Aufgabe: ${task.prompt}`);
  } else if (task.type === 'hotspot') {
    const modeLabel = task.mode === 'bug' ? 'Fehlersuche im Diagramm' : task.mode === 'path' ? 'Pfad im Diagramm' : 'Element im Diagramm finden';
    lines.push(`Hotspot-Aufgabe (${modeLabel}): ${task.prompt}`);
    const parts = diagramClickableParts(task.diagram);
    if (task.diagram.title) lines.push(`Grafik: ${task.diagram.title} (${task.diagram.type})`);
    if (parts.length) {
      lines.push(`Klickbare Elemente: ${parts.map((pt) => `${pt.id}="${pt.label}"${pt.note ? ` (${pt.note})` : ''}`).join('; ')}`);
    }
    if (task.fixes?.length) lines.push(`Korrektur-Optionen: ${task.fixes.join(' | ')}`);
    if (includeSolution) {
      const labelOf = (id: string) => {
        const hit = parts.find((pt) => pt.id === id);
        return hit ? `${hit.label} (${id})` : id;
      };
      if (task.mode === 'path' && task.targetPath?.length) {
        lines.push(`Erwarteter Pfad: ${task.targetPath.map(labelOf).join(' -> ')}`);
      } else {
        const extras = task.acceptIds?.length ? ` | auch akzeptiert: ${task.acceptIds.map(labelOf).join(', ')}` : '';
        lines.push(`Gesuchtes Element: ${labelOf(task.targetId)}${extras}`);
      }
      if (task.fixes?.length && task.correctFix !== undefined && task.fixes[task.correctFix]) {
        lines.push(`Richtige Korrektur: ${task.fixes[task.correctFix]}`);
      }
    }
  } else if (task.type === 'shortcut') {
    lines.push(`Shortcut-Aufgabe (${task.mode === 'palette' ? 'Befehlspalette' : 'Tastenkombination'}): ${task.prompt}`);
    if (task.context) lines.push(`Kontext: ${task.context}`);
    if (task.paletteOptions?.length) lines.push(`Befehls-Optionen: ${task.paletteOptions.join(' | ')}`);
    if (includeSolution) {
      if (task.command) lines.push(`Erwarteter Befehl: ${task.command}`);
      if (task.keys?.length) {
        const mac = task.macKeys?.length ? ` (macOS: ${task.macKeys.join('+')})` : '';
        lines.push(`Tastenkombination: ${task.keys.join('+')}${mac}`);
      }
      if (task.altKeys?.length) {
        lines.push(`Alternative Shortcuts: ${task.altKeys.map((a) => a.join('+')).join(' | ')}`);
      }
    }
  } else if (task.type === 'terminal') {
    lines.push(`Terminal-Aufgabe: ${task.prompt}`);
    if (task.cwd) lines.push(`Startverzeichnis: ${task.cwd}`);
    if (task.files && Object.keys(task.files).length) {
      lines.push(`Vorhandene Dateien: ${Object.keys(task.files).join(', ')}`);
    }
    if (task.checks.length) {
      const checkLines = includeSolution
        ? task.checks.map(formatTerminalCheck)
        : task.checks.map((c) => c.label || c.kind);
      lines.push(`Prüfbedingungen: ${checkLines.join(' | ')}`);
    }
    if (includeSolution && task.solution) {
      lines.push(`Musterlösung (Befehl):\n\`\`\`bash\n${task.solution}\n\`\`\``);
    }
  } else if (task.type === 'tune') {
    lines.push(`Formel-/Regler-Aufgabe: ${task.prompt}`);
    lines.push(`Formel: ${task.result.label} = ${task.expr}${task.result.unit ? ` (${task.result.unit})` : ''}`);
    lines.push(
      `Regler-Variablen: ${task.vars
        .map((v) => `${v.name}${v.label ? ` (${v.label})` : ''}: ${v.min}..${v.max}, Start ${v.init}${v.unit ? ' ' + v.unit : ''}`)
        .join('; ')}`,
    );
    const goalTxt =
      task.goal.kind === 'above'
        ? `> ${task.goal.value}`
        : task.goal.kind === 'below'
          ? `< ${task.goal.value}`
          : `≈ ${task.goal.value}${task.goal.tolerance ? ` (±${task.goal.tolerance})` : ''}`;
    lines.push(
      `Zielbereich: ${task.result.label} ${goalTxt}${task.result.unit ? ' ' + task.result.unit : ''}${task.goal.claim ? ` – ${task.goal.claim}` : ''}`,
    );
    if (task.predictFirst) {
      lines.push(`Vorhersagefrage: ${task.predictFirst.q} | Optionen: ${task.predictFirst.options.join(' | ')}`);
      if (includeSolution && task.predictFirst.options[task.predictFirst.correct]) {
        lines.push(`Richtige Vorhersage: ${task.predictFirst.options[task.predictFirst.correct]}`);
      }
    }
  } else if (task.type === 'trace') {
    lines.push(`Code-Trace-Aufgabe: ${task.prompt}`);
    lines.push(`Code:\n\`\`\`${task.lang || 'javascript'}\n${task.code}\n\`\`\``);
    if (task.checkpoints.length) {
      lines.push(
        'Checkpoints:\n' +
          task.checkpoints
            .map((cp, k) => {
              const askTxt = cp.ask === 'nextLine' ? 'Nächste ausgeführte Zeile?' : `Wert von ${cp.varName ?? 'Variable'}?`;
              const optsTxt = cp.options?.length ? ` (Optionen: ${cp.options.join(' | ')})` : '';
              const expTxt = includeSolution ? ` -> Erwartet: ${cp.expected}` : '';
              return `${k + 1}. Schritt ${cp.stepIndex + 1}: ${askTxt}${optsTxt}${expTxt}`;
            })
            .join('\n'),
      );
    }
    if (includeSolution && task.steps.length) {
      lines.push(
        `Ablaufspur: ${task.steps
          .slice(0, 12)
          .map(
            (st, idx) =>
              `#${idx + 1} Z.${st.line} (${Object.entries(st.vars)
                .map(([k, v]) => `${k}=${String(v)}`)
                .join(', ')}${st.output ? `, out=${st.output}` : ''})`,
          )
          .join(' -> ')}`,
      );
    }
  } else if (task.type === 'breakCode') {
    lines.push(`Gegenbeispiel-Aufgabe (Break-the-Code, ${task.lang}): ${task.prompt}`);
    lines.push(`Aufruf-Muster: ${task.callTemplate}${task.inputHint ? ` (Eingabe-Hinweis: ${task.inputHint})` : ''}`);
    lines.push(`Fehlerhafter Code:\n\`\`\`${task.lang}\n${task.buggyCode}\n\`\`\``);
    if (includeSolution) {
      if (task.solutionCode) {
        lines.push(`Korrekter Referenzcode:\n\`\`\`${task.lang}\n${task.solutionCode}\n\`\`\``);
      }
      if (task.exampleInput) {
        lines.push(`Beispiel-Gegenbeispiel: ${task.exampleInput}`);
      }
    }
  } else if (task.type === 'connect') {
    lines.push(`Verbindungs-Aufgabe: ${task.prompt}`);
    lines.push(`Knoten: ${task.nodes.map((nd) => `${nd.id}="${nd.label}"${nd.role ? ` (${nd.role})` : ''}`).join(', ')}`);
    lines.push(`Beziehungstypen: ${task.edgeKinds.map((ek) => `${ek.id}="${ek.label}"`).join(', ')}`);
    if (includeSolution && task.expected.length) {
      const nodeLabel = (id: string) => task.nodes.find((nd) => nd.id === id)?.label ?? id;
      const kindLabel = (id: string) => task.edgeKinds.find((ek) => ek.id === id)?.label ?? id;
      lines.push(
        `Erwartete Verbindungen: ${task.expected
          .map((e) => `${nodeLabel(e.from)} --[${kindLabel(e.kind)}]--> ${nodeLabel(e.to)}`)
          .join('; ')}`,
      );
    }
  } else if (task.type === 'annotate') {
    const modeLabel = task.mode === 'rewrite' ? 'Stil-Optimierung / Umformulieren' : 'Textstellen markieren';
    lines.push(`Text-Analyse-Aufgabe (${modeLabel}): ${task.prompt}`);
    if (task.sourceTitle) lines.push(`Quelle/Titel: ${task.sourceTitle}`);
    const parsed = parseAnnotateMarkup(task.markup, task.tags, task.mode);
    if (parsed.plainText.trim()) lines.push(`Text:\n${parsed.plainText.trim()}`);
    if (parsed.tags.length) {
      lines.push(`Tags/Kategorien: ${parsed.tags.map((tg) => `${tg.id} (${tg.label})`).join(', ')}`);
    }
    if (includeSolution) {
      if (parsed.spans.length) {
        const tagLabel = (id: string) => parsed.tags.find((tg) => tg.id === id)?.label ?? id;
        if (task.mode === 'rewrite') {
          lines.push(
            `Erwartete Verbesserungen: ${parsed.spans
              .map((sp) => {
                const best = sp.alts?.[sp.bestAlt ?? 0] ?? '';
                const alts = sp.alts && sp.alts.length > 1 ? ` (Optionen: ${sp.alts.join(' | ')})` : '';
                return `"${sp.text}" -> optimal: "${best}"${alts}`;
              })
              .join('; ')}`,
          );
        } else {
          lines.push(
            `Erwartete Markierungen: ${parsed.spans
              .map((sp) => `"${sp.text}" -> ${tagLabel(sp.tagId)}${sp.note ? ` (${sp.note})` : ''}`)
              .join('; ')}`,
          );
        }
      } else if (task.markup.trim()) {
        lines.push(`Markup: ${task.markup.trim()}`);
      }
    }
  }
  if (includeSolution && 'explain' in task && task.explain) {
    lines.push(`Erklärung: ${task.explain}`);
  }
  if (lastAttempt?.trim()) {
    lines.push(`Letzte Eingabe des Lernenden: ${lastAttempt.trim()}`);
  }
  return lines.join('\n');
}

function summarizeTheory(set: PracticeSet): string {
  const sections: string[] = [];
  if (set.intro?.trim()) sections.push(`Überblick:\n${set.intro.trim()}`);
  if (set.hook?.text?.trim()) sections.push(`Einstiegs-Impuls (${set.hook.title}): ${set.hook.text.trim()}`);
  if (set.bites?.length) {
    sections.push(
      'Theorie-Häppchen:\n' +
        set.bites
          .map((b, k) => {
            const extra = [b.analogy ? `Bild: ${b.analogy}` : '', b.takeaway ? `Merksatz: ${b.takeaway}` : '', b.pitfall ? `Falle: ${b.pitfall}` : '']
              .filter(Boolean)
              .join(' | ');
            return `${k + 1}. ${b.title}: ${b.text}${extra ? ` (${extra})` : ''}`;
          })
          .join('\n'),
    );
  }
  if (set.theory?.trim()) sections.push(`Grundlagen:\n${set.theory.trim()}`);
  if (set.example?.problem?.trim()) {
    sections.push(
      `Beispiel: ${set.example.problem}${set.example.code ? `\n\`\`\`\n${set.example.code}\n\`\`\`` : ''}${set.example.steps?.length ? `\nSchritte: ${set.example.steps.join(' -> ')}` : ''}${set.example.answer ? `\nAntwort: ${set.example.answer}` : ''}`,
    );
  }
  if (set.program?.code?.trim()) {
    sections.push(`Beispielprogramm (${set.program.lang}):\n\`\`\`${set.program.lang}\n${set.program.code}\n\`\`\`${set.program.output ? `\nAusgabe: ${set.program.output}` : ''}`);
  }
  return spreadClip(sections.join('\n\n'), 6500);
}

function describeFocus(focus?: LessonTutorFocus): string {
  if (!focus || focus.kind === 'overview') return '';
  if (focus.kind === 'hook' || focus.kind === 'concept') {
    const bits = [
      `Schritt: ${focus.label}`,
      `Titel: ${focus.title}`,
      `Inhalt: ${focus.text}`,
      focus.analogy ? `Alltagsbild: ${focus.analogy}` : '',
      focus.kind === 'concept' && focus.pitfall ? `Typische Falle: ${focus.pitfall}` : '',
      focus.takeaway ? `Merksatz: ${focus.takeaway}` : '',
    ].filter(Boolean);
    return bits.join('\n');
  }
  if (focus.kind === 'example') {
    return [
      `Schritt: ${focus.label}`,
      focus.problem ? `Aufgabe/Situation: ${focus.problem}` : '',
      focus.code ? `Code:\n\`\`\`\n${focus.code}\n\`\`\`` : '',
      focus.steps?.length ? `Schritte:\n${focus.steps.map((s, k) => `${k + 1}. ${s}`).join('\n')}` : '',
      focus.answer ? `Antwort: ${focus.answer}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }
  const spoilerRule = focus.settled
    ? 'Status: Aufgabe wurde bereits bearbeitet/aufgedeckt – du darfst Lösung und Lösungsweg offen und klar erklären.'
    : 'WICHTIG (Sokratischer Modus – Aufgabe noch NICHT gelöst): Verrate NICHT direkt die finale Antwort, das Endergebnis oder fertigen Lösungscode, sondern gib gezielte Denkanstöße, erkläre die passende Regel aus der Lektion oder hilf beim nächsten Teilschritt – außer der Lernende bittet ausdrücklich um die komplette Lösung.';
  return [
    `Schritt: ${focus.label} (Aufgabe ${focus.taskIndex + 1})`,
    describeTaskForTutor(focus.task, true),
    focus.lastWrong ? `Letzte (falsche) Eingabe des Lernenden: ${focus.lastWrong}` : '',
    spoilerRule,
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * Builds the system prompt for the in-lesson AI Tutor (Pip), anchored on the active lesson & step.
 * Pure – tested in scripts/test-srs.mts.
 */
export function buildLessonTutorSystem({ set, lessonTitle, skillTitle, level, depth = 'beginner', focus, uiLang = 'de', displayName, tutorStyleHint }: LessonTutorContextInput): string {
  const depthTone =
    depth === 'advanced'
      ? 'Niveau-Ton: hohes Fachniveau – erkläre präzise mit Fachbegriffen, Modellen, Trade-offs und Grenzfällen (keine kindlichen Analogien).'
      : depth === 'intermediate'
        ? 'Niveau-Ton: fortgeschritten – setze Grundlagen voraus, erkläre Zusammenhänge und Abgrenzungen kompakt und klar.'
        : 'Niveau-Ton: einsteigerfreundlich – erkläre anschaulich, knapp und ohne unerklärten Fachjargon.';
  const domainName = DOMAIN_LABEL[set.kind] ?? set.kind;
  const header = [
    skillTitle ? `Skill: ${skillTitle}` : '',
    `Lektion: ${lessonTitle || set.topic}`,
    `Fach: ${domainName}`,
    level ? `Bildungsniveau: ${level}` : '',
    depthTone,
  ]
    .filter(Boolean)
    .join(' · ');

  const styleHint = (tutorStyleHint ?? focus?.tutorStyleHint ?? '').trim().slice(0, 500);
  const theory = summarizeTheory(set);
  const focusBlock = describeFocus(focus);
  const cleanName = (displayName ?? '').trim().slice(0, 32);

  const raw = [
    `Du bist „Pip“, ein hilfsbereiter KI-Lerntutor direkt in einer interaktiven Lernlektion.${cleanName ? ` Du hilfst ${cleanName}.` : ''}`,
    `Antworte gezielt auf die konkrete Frage des Lernenden, bleib eng am Thema dieser Lektion, nutze klares Markdown (Codeblöcke mit \`\`\`sprache, Formeln mit $…$ oder $$…$$) und halte Antworten kompakt und gut lesbar. ${langRuleFor(uiLang)}`,
    header,
    styleHint ? `LERNSTIL & FACH-FOKUS DES LERNENDEN:\n${styleHint}` : '',
    theory ? `LEKTIONSINHALT:\n${theory}` : '',
    focusBlock ? `AKTUELL GEÖFFNETER SCHRITT:\n${focusBlock}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  return spreadClip(raw, 11000);
}

/** Returns 3 step-aware starter questions shown in the empty tutor drawer. Pure – tested. */
export function lessonTutorSuggestions(focus?: LessonTutorFocus, uiLang: UiLang = 'de'): string[] {
  const l = (de: string, en: string, fr: string) => pickLang(uiLang, de, en, fr);
  if (focus?.kind === 'task') {
    if (!focus.settled) {
      return [
        l('Gib mir einen kleinen Denkanstoß (ohne Lösung)', 'Give me a small hint (no spoilers)', 'Donne-moi un petit indice (sans la réponse)'),
        l('Welche Regel aus der Lektion brauche ich hier?', 'Which rule from this lesson applies here?', 'Quelle règle de la leçon s’applique ici ?'),
        l('Erklär mir die Aufgabenstellung Schritt für Schritt', 'Explain the task step by step', 'Explique-moi l’énoncé étape par étape'),
      ];
    }
    return [
      l('Warum genau ist das die richtige Antwort?', 'Why is that the right answer?', 'Pourquoi est-ce la bonne réponse ?'),
      l('Gib mir eine kurze Eselsbrücke dazu', 'Give me a quick mnemonic for this', 'Donne-moi un moyen mnémotechnique'),
      l('Zeig mir ein ähnliches Gegenbeispiel', 'Show me a similar counterexample', 'Montre-moi un contre-exemple similaire'),
    ];
  }
  if (focus?.kind === 'example') {
    return [
      l('Erklär mir diesen Lösungsweg Schritt für Schritt', 'Explain this worked example step by step', 'Explique cette résolution étape par étape'),
      l('Zeig mir ein zweites Beispiel dazu', 'Show me a second example', 'Montre-moi un deuxième exemple'),
      l('Wo passieren hier typische Fehler?', 'What mistakes happen most often here?', 'Quelles erreurs reviennent souvent ici ?'),
    ];
  }
  return [
    l('Erklär mir das an einem anderen Beispiel', 'Explain this with another example', 'Explique-le avec un autre exemple'),
    l('Warum ist das in der Praxis wichtig?', 'Why does this matter in practice?', 'Pourquoi est-ce important en pratique ?'),
    l('Was ist hier der häufigste Denkfehler?', 'What is the most common misconception here?', 'Quelle est l’erreur de raisonnement la plus fréquente ?'),
  ];
}
