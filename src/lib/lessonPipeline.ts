/**
 * Two-phase lesson pipeline (ENGINE-01) & progressive JSON streaming parser (ENGINE-02).
 * Phase 1 builds the explanation (`mission`, `figures`, `hook`, `bites`, `example`, `glossary`, visuals/labs)
 * without `problems` so learners can start reading in ~3–6 s (even faster via live SSE `parsePartialTheory`).
 * Phase 2 builds the practice tasks directly against the finished Phase 1 explanation (`explanationOf(theorySet)`),
 * eliminating unexplained terms before verification.
 * Pure – Node-safe and testable without DOM/network.
 */
import { FORMULA_RULE, LANG_RULE, type Prompt } from './aiRules';
import { enrichDuolingoSet, type PriorVocabItem } from './duolingoFlow';
import { repairJsonInfo } from './jsonRepair';
import {
  ADVANCED_RULE,
  CREATIVE_TASK_RULE,
  figureRuleFor,
  INTERMEDIATE_RULE,
  labsRuleFor,
  parsePractice,
  parseTask,
  PLAIN_RULE,
  taskRules,
  VISUAL_RULES,
  type Domain,
  type LessonFormat,
  type LessonStyle,
  type PracticeSet,
  type ProblemProgress,
  type SkillDepth,
  type Task,
} from './practice';
import { spreadClip } from './sample';
import {
  answersText,
  beginnerRule,
  BITE_RULE,
  effectiveStartLevel,
  FAST_RULE,
  GENTLE_RULE,
  JURISDICTION_RULE,
  lessonTaskCount,
  lessonVariety,
  NO_NUMBERS_RULE,
  numericTopic,
  paceOf,
  skillDepth,
  type Lesson,
  type Skill,
  type Stage,
} from './skills';
import { explanationOf } from './taskCheck';
import { ALL_SPEECH_LANGS } from './speechLang';
import { presetPromptHint } from './visualPresets';

const JSON_ONLY = 'Antworte ausschließlich mit gültigem JSON, ohne Erklärtext und ohne Markdown-Codeblock.';
const CODE_FORMAT_RULE =
  'Programmcode als Markdown-Codeblock mit Sprache (z. B. ```java … ```, Zeilenumbrüche im JSON als \\n), kurze Bezeichner im Text als `name`.';

const BITE_DOMAIN_HINT: Record<Domain, string> = {
  math: 'Häppchen-Checks für Mathe: bevorzugt "gap", "reveal" und "estimate" (nur bei eingeordneter Größenordnung).',
  java: 'Häppchen-Checks für Programmieren: bevorzugt "gap" (Ausgabe/Codewort), "choice" und "reveal".',
  law: 'Häppchen-Checks für Recht: bevorzugt "choice", "reveal" (kurze Fallfrage) und "gap" (Tatbestandsmerkmal).',
  language: 'Häppchen-Checks für Sprachen: bevorzugt "gap" (Wort/Endung) und "reveal" – kein "tf".',
  music: 'Häppchen-Checks für Musik: bevorzugt "reveal", "choice" und "gap"; Häppchen mit Notenblatt brauchen keinen Check.',
  software: 'Häppchen-Checks für Software: bevorzugt "gap" (Befehl/Shortcut), "reveal" und "choice" – nur zu im Häppchen erklärten UI-Elementen.',
  general: 'Häppchen-Checks: bevorzugt "gap", "choice" oder "reveal" – kein blindes Zahlen-Raten.',
};

const ALL_LANG_CODES = ALL_SPEECH_LANGS.join('|');

export const PHASE_1_DOMAIN_HINTS: Partial<Record<Domain, string>> = {
  language:
    `SPRACHMODUS-RUNDE (SCHLANKE PHASE 1 FÜR AUDIO-EINSTIEG & TIPP-DRAWER): Spiele die Lektion in EINER konkreten Alltagssituation. Liefere 6–8 klar eingeführte "vocab"-Einträge ("term","translation","example","note") als Basis für den Audio-Einstieg (in Phase 2 dürfen keine uneingeführten Wörter überraschend abgefragt werden!), 1–2 ultra-kompakte Tipp-Häppchen in "bites" (kurzer Grammatik-/Alltagstipp + Merksatz statt langer Theorie-Aufsätze), setze "targetLang" (beliebiger Code aus: ${ALL_LANG_CODES}) sowie optional kompakte Konjugations-/Muster-"tables" und "syntax". Bei nicht-lateinischen Schriften ("ja","ko","zh","ru","ar","el") IMMER lesbare Lautschrift/Romanisierung (z. B. Romaji, Pinyin, Umschrift) in "vocab[].note" und "glossary" angeben!`,
  software:
    'SOFTWARE-DIDAKTIK: Zeige die Oberfläche als "workspace"-Diagramm in "figures" und sammle neue Befehle/Shortcuts in "commands". Erkläre JEDES UI-Panel, JEDES Tastenkürzel und JEDEN Befehl im "text" oder "takeaway" der "bites".',
  music:
    'MUSIK-PRAXIS: PFLICHT-NOTENBLATT – gib in jeder Musik-Lektion das Feld "score" an (4–12 Noten/Akkorde mit "clef","key","time","items","caption"). Für Tasten, Töne, Halbtöne, Intervalle, Akkorde & Tonleitern in "figures" IMMER "type":"piano" (echte spielbare Klaviatur) statt Text-Flussdiagramm nutzen!',
};

const PHASE_2_LANGUAGE_RULE = `SPRACHMODUS-RUNDE (7–8 progressive "lang"-Übungen · echtes Anfänger-Scaffolding!):
- PROGRESSIVES SCAFFOLDING (PFLICHT): Teste NIEMALS ein fremdsprachiges Wort, das nicht zuerst in "vocab" eingeführt wurde (oder aus einer früheren Lektion stammt)!
- Erstelle 7–8 abwechslungsreiche "type":"lang"-Aufgaben (verschiedene "lang"-Modi zählen als unterschiedliche Formate und DÜRFEN direkt aufeinander folgen!) mit "lang" passend zu "targetLang" (alle 23 Codes: ${ALL_LANG_CODES}):
  1) "hearChoice": Hör-Auswahl ("sentence" + 3–4 "options" + "correct")
  2) "pairs": 4–5 Wortpaare {"term":"…","match":"…"} aus den Vokabeln der Lektion
  3) "sentence": Wortbank ("words" + 1–2 plausible "distractors")
  4) "listen": Hörverstehen (gehörten Satz bauen/tippen)
  5) "speak": Nachsprechen & Aussprache-Coach ("sentence" + "translation")
  6) "conjugate": Grammatik-Lücke ___ im Satz ("cloze" + "options"/"accept" + "grammarNote")
  7) "dialog": Mini-Gespräch über 2–3 Runden ("turns") als Finale ("bossIndex")
- Nutze "glossary" für einzelne Wörter im Satz. Bei nicht-lateinischen Schriften ("ja","ko","zh","ru","ar","el") IMMER lesbare Lautschrift/Romanisierung (z. B. Romaji, Pinyin, Umschrift) in "glossary" angeben!`;

function compactSkillContext(skill: Skill, materialBudget = 12000): string {
  const levels = skill.levels ?? [];
  const start = effectiveStartLevel(skill);
  const startLine = start > 0 ? `\nEinstiegsniveau (bereits sicher vorhanden): ${levels[start] ?? levels[0] ?? `Stufe ${start + 1}`}` : '';
  return (
    (skill.domain === 'law' && skill.jurisdiction ? JURISDICTION_RULE[skill.jurisdiction] + '\n' : '') +
    (skill.domain === 'language' && skill.targetLang
      ? `ZIELSPRACHE-CODE: "${skill.targetLang}" (Audio, "lang"-Aufgaben und Vokabeln nutzen konsequent "${skill.targetLang}").\n`
      : '') +
    `Skill: ${skill.title || skill.topic}\nFach: ${skill.domain}\nBildungsniveau: ${skill.level || 'unbekannt'}\nNiveaustufen: ${levels.join(' → ')}${startLine}\nZielniveau: ${levels[skill.targetLevel] ?? levels[levels.length - 1] ?? ''}\nAntworten der Person:\n${answersText(skill)}${skill.plan?.placementNote ? `\nEinstufung: ${skill.plan.placementNote}` : ''}${skill.material ? `\n\nMATERIAL:\n${spreadClip(skill.material, materialBudget)}` : ''}`
  );
}

function locateLesson(skill: Skill, stage: Stage, lesson: Lesson) {
  const all = skill.stages.flatMap((st) => st.lessons);
  const i = Math.max(0, all.findIndex((l) => l.id === lesson.id));
  const stageIndex = Math.max(0, skill.stages.findIndex((st) => st.id === stage.id));
  const inStageIndex = Math.max(0, stage.lessons.findIndex((l) => l.id === lesson.id));
  const before = all.slice(0, i).map((l) => l.title);
  const variety = lessonVariety(skill, stageIndex, i, inStageIndex);
  const depth = skillDepth(skill, stageIndex);
  return { all, lessonIndex: i, stageIndex, inStageIndex, before, variety, depth };
}

function theoryDepthRule(skill: Skill, stageIndex: number, lessonIndex: number, depth: SkillDepth): string {
  const pace = paceOf(skill);
  if (depth === 'advanced') {
    const startLabel = skill.levels[effectiveStartLevel(skill)] ?? 'Fortgeschritten';
    return `${ADVANCED_RULE}\nHOHES EINSTIEGSNIVEAU („${startLabel}“): 3–4 substanzielle Häppchen (80–120 Wörter) zu Mechanismen, Modellen, Trade-offs und Experten-Fallen.${pace === 'gentle' ? `\n${GENTLE_RULE}` : ''}`;
  }
  if (depth === 'intermediate') {
    const startLabel = skill.levels[effectiveStartLevel(skill)] ?? 'Aufbau';
    return `${INTERMEDIATE_RULE}\nFORTGESCHRITTENES NIVEAU („${startLabel}“): Basisbegriffe voraussetzen, Fokus auf Zusammenhänge, Abgrenzungen und Stolperfallen (65–95 Wörter je Häppchen).${pace === 'gentle' ? `\n${GENTLE_RULE}` : ''}`;
  }
  const extra =
    pace === 'fast'
      ? FAST_RULE
      : pace === 'gentle'
        ? `${GENTLE_RULE}\n${beginnerRule(skill, stageIndex, lessonIndex)}`
        : beginnerRule(skill, stageIndex, lessonIndex);
  return `${PLAIN_RULE}${extra ? `\n${extra}` : ''}`;
}

/**
 * Phase 1 prompt (~4 000 tokens): generates ONLY the lesson's explanation (`mission`, `figures`, `hook`,
 * `bites`, `example`, `glossary`, visuals & labs) WITHOUT `problems`.
 * Ordered for progressive JSON streaming: `mission` → `figures` → `hook` → `bites` → `example` → `glossary`.
 */
export function lessonTheoryPrompt(
  skill: Skill,
  stage: Stage,
  lesson: Lesson,
  opts?: { compact?: boolean },
): Prompt {
  const { all, lessonIndex, stageIndex, before, variety, depth } = locateLesson(skill, stage, lesson);
  const plainNonNumeric = skill.domain === 'general' && !numericTopic(skill);
  const fmtRule =
    skill.domain === 'math' || skill.domain === 'general'
      ? FORMULA_RULE
      : skill.domain === 'java' || skill.domain === 'software'
        ? CODE_FORMAT_RULE
        : '';
  const visualRule = VISUAL_RULES[skill.domain];
  const topicHint = `${skill.title} ${skill.topic} ${stage.name} ${lesson.title} ${lesson.goal}`;
  const labRule = labsRuleFor(skill.domain, topicHint);
  const domainExtra = PHASE_1_DOMAIN_HINTS[skill.domain] ?? '';

  const extraFields =
    skill.domain === 'java'
      ? ',"program":{…},"commands":[…]'
      : skill.domain === 'software'
        ? ',"commands":[…]'
        : skill.domain === 'music'
          ? ',"score":{"clef":"treble","key":"C-Dur","time":"4/4","items":[{"notes":["C4"],"dur":1,"label":"C"}],"caption":"…"}'
          : skill.domain === 'law'
            ? ',"sketch":{…}'
            : skill.domain === 'language'
              ? ',"targetLang":"…","vocab":[…],"syntax":[…],"tables":[…]'
              : '';

  const system = [
    `## 1. Rolle & Niveau (Phase 1: NUR Erklärung, KEINE Aufgaben!)
Du bist ein geduldiger Tutor und erstellst die komplette, bildhafte Erklärung einer Lektion – OHNE das Feld "problems" (die Aufgaben folgen in Phase 2 auf Basis genau dieser Erklärung!).
${LANG_RULE}${fmtRule ? `\n${fmtRule}` : ''}${plainNonNumeric ? `\n${NO_NUMBERS_RULE}` : ''}
${theoryDepthRule(skill, stageIndex, lessonIndex, depth)}`,
    `## 2. Häppchen (bites) & Roter Faden
${BITE_RULE}
${BITE_DOMAIN_HINT[skill.domain]}${domainExtra ? `\n${domainExtra}` : ''}
${variety.formatRule}
${variety.styleRule}`,
    `## 3. Grafiken & Fach-Visuals
${figureRuleFor(skill.domain, { compact: opts?.compact })}
${presetPromptHint(skill.domain, `${skill.title} ${stage.name} ${lesson.title} ${lesson.goal}`)}${visualRule ? `\n${visualRule}` : ''}${labRule ? `\n${labRule}` : ''}`,
    `## 4. Harte Qualitätsregel (Erklärungs-Vollständigkeit)
- Erkläre JEDES neue Fachwort, Symbol (z. B. $\\bar{x}$, $\\mu$, $\\sigma$), jeden Befehl und jede Methode direkt verständlich mit Wirkung + kurzem Beispiel – niemals nur im Halbsatz nennen.
- Jeder "bites[].check" prüft NUR Inhalte, die bis einschließlich dieses Häppchens erklärt wurden.
- Liefere KEIN "problems"- oder "tasks"-Feld in dieser Phase!`,
    `## 5. JSON-Ausgabe (exakte Feldreihenfolge für schnelles Live-Aufblättern!)
Reihenfolge: "kind", "topic", "style", "format", "intro", "mission", "figures", "bites" (KEIN "hook"), "example", "glossary"${extraFields ? ', Fach-Visuals' : ''}, "labs":
{"kind":"${skill.domain}","topic":"…","style":"${variety.style}","format":"${variety.format}","intro":"1 Satz Zusammenfassung","mission":{"title":"…","role":"…","setting":"…","goal":"…"},"figures":[…],"bites":[…],"example":{"problem":"…","steps":["…"],"answer":"…"${skill.domain === 'java' ? ',"code":"…"' : ''},"whatIf":{"question":"Was wäre, wenn …?","answer":"1 Satz"}},"glossary":[{"term":"Begriff/Symbol","def":"1 Satz"}]${extraFields},"labs":[…]}
${JSON_ONLY}`,
  ].join('\n\n');

  const maxTokens = skill.domain === 'java' || skill.domain === 'law' || skill.domain === 'music' ? 4200 : 4000;
  return {
    system,
    user: `${compactSkillContext(skill, 12000)}\n\nSTUFE: ${stage.name} – ${stage.goal}\nLEKTION ${lessonIndex + 1} von ${all.length}: ${lesson.title} – Ziel: ${lesson.goal}${before.length ? `\nVorher gelernt: ${before.slice(-8).join('; ')}` : ''}`,
    maxTokens,
    json: true,
  };
}

/**
 * Phase 2 prompt (~4 500 tokens): generates ONLY `problems` + `bossIndex` directly from the finished
 * Phase 1 explanation (`explanationOf(theorySet)` + `bites` + `glossary` + `figures` + `lessonVariety.selectedTypes`),
 * ensuring zero unexplained technical terms ever leak into tasks.
 */
export function lessonTasksPrompt(
  skill: Skill,
  stage: Stage,
  lesson: Lesson,
  theorySet: PracticeSet,
  opts?: { count?: number; compact?: boolean },
): Prompt {
  const isLang = skill.domain === 'language';
  const count = isLang
    ? Math.max(7, Math.min(8, opts?.count ?? (skill.mini ? 7 : 8)))
    : Math.max(3, Math.min(6, opts?.count ?? lessonTaskCount(skill)));
  const { all, lessonIndex, stageIndex, variety, depth } = locateLesson(skill, stage, lesson);
  const plainNonNumeric = skill.domain === 'general' && !numericTopic(skill);
  const fmtRule =
    skill.domain === 'math' || skill.domain === 'general'
      ? FORMULA_RULE
      : skill.domain === 'java' || skill.domain === 'software'
        ? CODE_FORMAT_RULE
        : '';
  const pace = paceOf(skill);

  const rampRule = isLang
    ? 'AUFGABEN-BOGEN (Sprachmodus): Einstieg mit "hearChoice" & "pairs" ("level": 1) → Satzbau & Hören ("sentence", "listen", "level": 2) → Grammatik & Sprechen ("conjugate", "speak", "level": 2) → Mini-Gespräch ("dialog", "level": 3) als Boss-Finale.'
    : skill.mini || depth === 'advanced'
      ? 'AUFGABEN-BOGEN: KEINE leichten "level": 1-Aufwärmfragen! Starte direkt auf "level": 2 (echte Anwendung) und steigere auf "level": 3.'
      : depth === 'intermediate' || pace === 'fast'
        ? 'AUFGABEN-BOGEN: Starte solide auf "level": 2 und steigere auf "level": 3 (keine trivialen Aufwärmfragen).'
        : pace === 'gentle'
          ? 'AUFGABEN-BOGEN: Erste zwei Aufgaben leicht ("level": 1) mit je 2 hilfreichen Hinweisen, dann schrittweise auf "level": 2 → 3 steigern.'
          : 'AUFGABEN-BOGEN: Gestuft steigern ("level": 1 → 2 → 2 → 3). Hinweise helfen schrittweise, ohne die Lösung zu verraten.';

  const bites = theorySet.bites ?? [];
  const afterBiteRule = isLang
    ? '- Lass "afterBite" weg (Sprach-Lektionen starten mit dem Audio-Wörter-Einstieg direkt in die Sprachmodus-Übungsrunde; der Tipp ist im Tipp-Drawer abrufbar).'
    : bites.length >= 2 && theorySet.style !== 'sprint'
      ? `- Verzahnung ("afterBite"): Den ersten 1–2 schnellen Aufgaben optional "afterBite": 0 bis ${Math.min(1, bites.length - 1)} geben – NUR wenn die Aufgabe ausschließlich Wissen bis einschließlich dieses Häppchens nutzt (KEIN "afterBite" bei "order", "case", "explain" oder der Boss-Aufgabe!).`
      : '- Lass "afterBite" weg (alle Aufgaben kommen nach der Erklärung).';

  const system = [
    `## 1. Rolle (Phase 2: NUR Übungsaufgaben zur fertigen Erklärung!)
Du erstellst genau ${count} abwechslungsreiche, praxisnahe Übungsaufgaben ("problems") passend zur unten stehenden FERTIGEN ERKLÄRUNG der Lektion.
${LANG_RULE}${fmtRule ? `\n${fmtRule}` : ''}${plainNonNumeric ? `\n${NO_NUMBERS_RULE}` : ''}${skill.domain === 'law' && skill.jurisdiction ? `\n${JURISDICTION_RULE[skill.jurisdiction]}` : ''}
${CREATIVE_TASK_RULE}${isLang ? `\n${PHASE_2_LANGUAGE_RULE}` : ''}
${rampRule}`,
    `## 2. Erlaubte Aufgabentypen & Dramaturgie
${taskRules(skill.domain, {
      exclude: plainNonNumeric ? ['sheet'] : [],
      topicHint: `${skill.title} ${skill.topic} ${stage.name} ${lesson.title} ${lesson.goal}`,
      onlyTypes: variety.selectedTypes,
    })}
${variety.taskRule}
${afterBiteRule}
- BOSS-FINALE: Setze "bossIndex": ${Math.max(0, count - 1)} für die letzte Aufgabe ("level": 3), die genau das Missionsziel (${theorySet.mission?.goal || lesson.goal}) abschließt.`,
    `## 3. Harte Qualitätsregel (100 %-Abdeckungspflicht!)
- Jede Aufgabe – inklusive Musterlösung ("solution"), Tests ("tests") und Hinweisen ("hints") – darf AUSSCHLIESSLICH Fachbegriffe, Symbole, Formeln, Befehle, Bibliotheksfunktionen und Regeln verlangen, die in der unten stehenden FERTIGEN ERKLÄRUNG oder im GLOSSAR ausdrücklich erklärt wurden!
- Bei "order": "items" MÜSSEN in der exakt richtigen Reihenfolge stehen (Merkora mischt selbst).
- Bei "cloze": Anzahl der {{1}}, {{2}} … im Text muss exakt "gaps.length" entsprechen.
- Bei "multi"/"choice": keine doppelten Optionen, gültige Indizes.
- Bei "code": Musterlösung muss alle eigenen Tests exakt bestehen.`,
    `## 4. JSON-Ausgabe (NUR "bossIndex" und "problems" – KEINE Erklärung wiederholen!)
Format: {"bossIndex":${Math.max(0, count - 1)},"problems":[…genau ${count} Aufgaben…]}
${JSON_ONLY}`,
  ].join('\n\n');

  const explained = explanationOf(theorySet);
  const biteOutline = bites.length
    ? `\nHÄPPCHEN-INDEX (für "afterBite"):\n${bites.map((b, idx) => `- afterBite ${idx}: ${b.title || `Häppchen ${idx + 1}`}`).join('\n')}`
    : '';
  const glossaryBlock = theorySet.glossary?.length
    ? `\nGLOSSAR DER LEKTION:\n${theorySet.glossary.map((g) => `- ${g.term}: ${g.def}`).join('\n')}`
    : '';
  const figuresBlock = theorySet.figures?.length
    ? `\nGRAFIKEN DER LEKTION:\n${theorySet.figures.map((f, idx) => `- Grafik ${idx} (${f.diagram.type}): ${f.caption || ('title' in f.diagram && f.diagram.title ? f.diagram.title : 'Schaubild')}`).join('\n')}`
    : '';
  const commandsBlock = theorySet.commands?.length
    ? `\nEINGEFÜHRTE BEFEHLE / SHORTCUTS:\n${theorySet.commands.map((c) => `- ${c.cmd}${c.shortcut ? ` (${c.shortcut})` : ''}: ${c.desc}`).join('\n')}`
    : '';
  const resolvedTargetLang = theorySet.targetLang ?? skill.targetLang;
  const langLine = isLang && resolvedTargetLang ? `\nZIELSPRACHE-CODE: "${resolvedTargetLang}" (für alle "lang"-Aufgaben verwenden).` : '';
  const vocabBlock = theorySet.vocab?.length
    ? `\nVOKABELN DER LEKTION (${resolvedTargetLang ?? ''}):\n${theorySet.vocab
        .map((v) => `- ${v.term} = ${v.translation}${v.note ? ` (${v.note})` : ''}${v.example ? ` · Bsp: ${v.example}` : ''}`)
        .join('\n')}`
    : '';
  const tablesBlock =
    isLang && theorySet.tables?.length
      ? `\nGRAMMATIK- / KONJUGATIONSTABELLEN:\n${theorySet.tables
          .map((tb) => `- ${tb.title || 'Tabelle'}: ${tb.head.join(' | ')} → ${tb.rows.slice(0, 6).map((r) => r.join(' | ')).join(' ; ')}`)
          .join('\n')}`
      : '';
  const syntaxBlock =
    isLang && theorySet.syntax?.length
      ? `\nSATZMUSTER DER LEKTION:\n${theorySet.syntax
          .map((sx) => `- ${sx.sentence}${sx.translation ? ` = ${sx.translation}` : ''}`)
          .join('\n')}`
      : '';
  const missionBlock = theorySet.mission
    ? `\nMISSION / ROTER FADEN: „${theorySet.mission.title}“ · Rolle: ${theorySet.mission.role} · Schauplatz: ${theorySet.mission.setting} · Ziel: ${theorySet.mission.goal}`
    : '';

  const user = [
    `SKILL: ${skill.title || skill.topic} (${skill.domain}) · Niveau: ${skill.level || 'unbekannt'}`,
    `STUFE: ${stage.name} – ${stage.goal}`,
    `LEKTION ${lessonIndex + 1}/${all.length}: ${lesson.title} – Ziel: ${lesson.goal}`,
    langLine,
    missionBlock,
    `\nFERTIGE ERKLÄRUNG DER LEKTION (nur das wurde erklärt):\n${explained || theorySet.intro || lesson.goal}`,
    biteOutline,
    glossaryBlock,
    figuresBlock,
    commandsBlock,
    vocabBlock,
    tablesBlock,
    syntaxBlock,
  ]
    .filter(Boolean)
    .join('\n');

  const maxTokens = Math.min(
    isLang ? 6000 : 5200,
    3500 + count * (skill.domain === 'java' || skill.domain === 'law' ? 350 : isLang ? 300 : 250),
  );
  return { system, user, maxTokens, json: true };
}

const stripThink = (raw: string) =>
  raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/\[THINK\][\s\S]*?\[\/THINK\]/gi, '')
    .replace(/<think>[\s\S]*$/i, '')
    .replace(/\[THINK\][\s\S]*$/i, '')
    .trim();

/**
 * Incrementally parses half-finished streamed Phase 1 JSON via `repairJsonInfo` into a renderable
 * `PracticeSet` (`streamingPartial: true, tasksPending: true`) as soon as at least 1 complete bite is ready.
 * Pure – tested.
 */
export function parsePartialTheory(
  acc: string,
  fallbackTitle: string,
  fallbackKind: Domain = 'general',
  id = 'streaming',
): PracticeSet | null {
  const cleaned = stripThink(acc);
  if (cleaned.length < 40) return null;
  const repaired = repairJsonInfo(cleaned);
  if (!repaired || !repaired.value || typeof repaired.value !== 'object' || Array.isArray(repaired.value)) {
    return null;
  }
  const raw = repaired.value as Record<string, unknown>;
  const seeded = {
    kind: raw.kind ?? raw.domain ?? fallbackKind,
    topic: raw.topic || fallbackTitle,
    ...raw,
  };
  const set = parsePractice(seeded, id, Date.now(), { allowNoTasks: true, partial: true });
  if (!set) return null;
  const bites = set.bites ?? [];
  const hasBite = bites.length >= 1 && bites.some((b) => b.text.trim().length >= 12);
  const hasLangVocab = set.kind === 'language' && (set.vocab?.length ?? 0) >= 3;
  if (!hasBite && !hasLangVocab) return null;
  return {
    ...set,
    topic: set.topic || fallbackTitle,
    tasks: [],
    progress: [],
    streamingPartial: true,
    tasksPending: true,
  };
}

/** Parses the completed Phase 1 theory JSON into a `PracticeSet` marked `tasksPending: true`. Pure – tested. */
export function parseTheorySet(
  raw: unknown,
  id: string,
  now: number,
  fallback: { kind: Domain; topic: string; style?: LessonStyle; format?: LessonFormat },
): PracticeSet | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const seeded = {
    kind: obj.kind ?? obj.domain ?? fallback.kind,
    topic: obj.topic || fallback.topic,
    ...(fallback.style && !obj.style ? { style: fallback.style } : {}),
    ...(fallback.format && !obj.format ? { format: fallback.format } : {}),
    ...obj,
  };
  const set = parsePractice(seeded, id, now, { allowNoTasks: true });
  if (!set) return null;
  const hasContent =
    (set.bites?.length ?? 0) >= 1 ||
    (set.kind === 'language' && (set.vocab?.length ?? 0) >= 3) ||
    set.intro.trim().length >= 20 ||
    !!set.example?.problem;
  if (!hasContent) return null;
  return {
    ...set,
    topic: set.topic || fallback.topic,
    tasks: [],
    progress: [],
    streamingPartial: false,
    tasksPending: true,
  };
}

/** Parses the Phase 2 tasks JSON (`problems` or `tasks`, plus optional `bossIndex`). Pure – tested. */
export function parseTasksPhase(raw: unknown): { tasks: Task[]; bossIndex?: number } | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const listRaw = Array.isArray(r.problems ?? r.tasks)
    ? ((r.problems ?? r.tasks) as unknown[])
    : Array.isArray(raw)
      ? (raw as unknown[])
      : [];
  const tasks = listRaw.map(parseTask).filter((t): t is Task => !!t).slice(0, 15);
  if (!tasks.length) return null;
  const bossRaw = typeof r.bossIndex === 'number' ? Math.round(r.bossIndex) : NaN;
  const bossIndex = Number.isInteger(bossRaw) && bossRaw >= 0 && bossRaw < tasks.length ? bossRaw : undefined;
  return { tasks, ...(bossIndex !== undefined ? { bossIndex } : {}) };
}

/**
 * Atomically merges completed & verified Phase 2 tasks into the current live `PracticeSet`
 * without clobbering any reading progress (`step`, `seenSteps`, `bite`, `phase`, `chat`, `simple`, bite `simpler`).
 * For language sets, preserves `pairs` & `hearChoice` and cleanly enriches via `enrichDuolingoSet`
 * while keeping task-aligned progress intact. Pure – tested.
 */
export function mergeLessonTasks(
  current: PracticeSet,
  tasks: Task[],
  opts?: {
    bossIndex?: number;
    progress?: ProblemProgress[];
    checked?: PracticeSet['checked'];
    priorVocab?: PriorVocabItem[];
  },
): PracticeSet {
  const progress = opts?.progress && opts.progress.length === tasks.length ? opts.progress : tasks.map(() => ({ tries: 0, hints: 0 }));
  const bossIndex =
    opts?.bossIndex !== undefined && opts.bossIndex >= 0 && opts.bossIndex < tasks.length
      ? opts.bossIndex
      : tasks.length > 0
        ? tasks.length - 1
        : undefined;
  const merged: PracticeSet = {
    ...current,
    tasks,
    progress,
    ...(bossIndex !== undefined ? { bossIndex } : {}),
    ...(opts?.checked ? { checked: opts.checked } : {}),
    tasksPending: false,
    streamingPartial: false,
  };
  if (current.kind === 'language') {
    const enriched = enrichDuolingoSet(merged, opts?.priorVocab);
    const taskSig = (t: Task) =>
      t.type === 'lang'
        ? `${t.mode}|${t.prompt}|${t.sentence ?? t.cloze ?? ''}`
        : `${t.type}|${JSON.stringify(t).slice(0, 80)}`;
    const progByTask = new Map<Task, ProblemProgress>();
    const progBySig = new Map<string, ProblemProgress>();
    if (opts?.progress && opts.progress.length === tasks.length) {
      tasks.forEach((t, idx) => {
        progByTask.set(t, opts.progress![idx]);
        const sig = taskSig(t);
        if (!progBySig.has(sig)) progBySig.set(sig, opts.progress![idx]);
      });
    }
    return {
      ...enriched,
      progress: (enriched.tasks ?? []).map(
        (t) => progByTask.get(t) ?? progBySig.get(taskSig(t)) ?? { tries: 0, hints: 0 },
      ),
      tasksPending: false,
      streamingPartial: false,
    };
  }
  return merged;
}
