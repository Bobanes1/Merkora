/**
 * Builds step-aware context and quick-question suggestions for the in-lesson AI Tutor (Pip).
 * Pure – tested in scripts/test-srs.mts.
 */
import { langRuleFor, pickLang, type UiLang } from './i18n';
import { DOMAIN_LABEL, type PracticeSet, type SkillDepth, type Task } from './practice';
import { spreadClip } from './sample';

export type LessonTutorFocus =
  | { kind: 'hook'; label: string; title: string; text: string; analogy?: string; takeaway?: string }
  | { kind: 'concept'; label: string; title: string; text: string; analogy?: string; pitfall?: string; takeaway?: string }
  | { kind: 'example'; label: string; problem?: string; steps?: string[]; answer?: string; code?: string }
  | { kind: 'task'; label: string; taskIndex: number; task: Task; settled: boolean; solved: boolean; lastWrong?: string }
  | { kind: 'overview'; label: string };

export type LessonTutorContextInput = {
  set: PracticeSet;
  lessonTitle?: string;
  skillTitle?: string;
  level?: string;
  depth?: SkillDepth;
  focus?: LessonTutorFocus;
  uiLang?: UiLang;
  displayName?: string;
};

/** Compact readable summary of any active or classic PracticeSet task for the tutor prompt. */
export function describeTaskForTutor(task: Task, includeSolution: boolean): string {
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
  }
  if (includeSolution && 'explain' in task && task.explain) {
    lines.push(`Erklärung: ${task.explain}`);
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
export function buildLessonTutorSystem({ set, lessonTitle, skillTitle, level, depth = 'beginner', focus, uiLang = 'de', displayName }: LessonTutorContextInput): string {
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

  const theory = summarizeTheory(set);
  const focusBlock = describeFocus(focus);
  const cleanName = (displayName ?? '').trim().slice(0, 32);

  const raw = [
    `Du bist „Pip“, ein hilfsbereiter KI-Lerntutor direkt in einer interaktiven Lernlektion.${cleanName ? ` Du hilfst ${cleanName}.` : ''}`,
    `Antworte gezielt auf die konkrete Frage des Lernenden, bleib eng am Thema dieser Lektion, nutze klares Markdown (Codeblöcke mit \`\`\`sprache, Formeln mit $…$ oder $$…$$) und halte Antworten kompakt und gut lesbar. ${langRuleFor(uiLang)}`,
    header,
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
