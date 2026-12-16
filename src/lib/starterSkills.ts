import { taskList } from './practice';
import { mastered, type NextIdea, type Skill } from './skills';
import { STARTER_VERSION, type StarterSkillMeta } from './starters/common';
import { buildFinanceSkill } from './starters/finance';
import { buildLogicSkill } from './starters/logic';
import {
  buildHistoryMini,
  buildLearningMini,
  buildMusicMini,
  buildNetworkMini,
  buildSqlMini,
} from './starters/minis';
import { buildPythonSkill } from './starters/python';
import { buildStatsSkill } from './starters/stats';
import { buildBiologySkill, buildChemistrySkill, buildPhysicsSkill } from './starters/stem';
import { buildEnglishSkill, buildFrenchSkill, buildSpanishSkill } from './starters/language';
import { buildRStudioSkill, buildVsCodeGitSkill } from './starters/software';

export type { StarterSkillMeta };
export { STARTER_VERSION };

export const STARTER_SKILLS: StarterSkillMeta[] = [
  {
    id: 'starter-python',
    title: 'Python & Programmier-Grundlagen',
    domain: 'java',
    minutes: 'ca. 40 Min.',
    badge: 'Interaktiver Code',
    desc: 'Variablen, Operatoren, if/else, for-Schleifen & Listen – mit Live-Traces und Python-Tests.',
    highlights: ['2 Stufen · 4 Lektionen', 'Echte Code-Tests & Traces', '4-Aufgaben-Stufentests'],
    build: (now = Date.now()) => buildPythonSkill(now),
  },
  {
    id: 'starter-logic',
    title: 'Digitaltechnik & Logikgatter',
    domain: 'java',
    minutes: 'ca. 40 Min.',
    badge: 'Logik-Labor',
    desc: 'Binärzahlen, AND/OR/XOR/NAND, Halb- & Volladdierer sowie CPU-Befehlszyklus mit Labor & Grafiken.',
    highlights: ['2 Stufen · 4 Lektionen', 'Eingebautes Logik-Labor', 'CPU-Zyklus live testen'],
    build: (now = Date.now()) => buildLogicSkill(now),
  },
  {
    id: 'starter-stats',
    title: 'Statistik & Wahrscheinlichkeit',
    domain: 'math',
    minutes: 'ca. 40 Min.',
    badge: 'Mathe-Labore',
    desc: 'Laplace, Baumdiagramm, Bayes-Falle, Vierfeldertafel, Binomial- & Normalverteilung mit Laboren.',
    highlights: ['2 Stufen · 4 Lektionen', 'Würfel-, Bayes- & Gauß-Labor', 'Rechen- & Tabellen-Tasks'],
    build: (now = Date.now()) => buildStatsSkill(now),
  },
  {
    id: 'starter-finance',
    title: 'Börse & Finanzen verstehen',
    domain: 'general',
    minutes: 'ca. 35 Min.',
    badge: 'Praxis & Formel-Labor',
    desc: 'Aktien, ETFs & TER, Orderbuch-Spread, Limit/Stop-Loss, Zinseszins-Kurve und Börsenpsychologie.',
    highlights: ['2 Stufen · 4 Lektionen', 'Spread- & Zinseszins-Labor', 'Mehrstufige Szenarien'],
    build: (now = Date.now()) => buildFinanceSkill(now),
  },
  {
    id: 'starter-physics',
    title: 'Physik: Mechanik, Wellen & Optik',
    domain: 'math',
    minutes: 'ca. 40 Min.',
    badge: 'Physik-Labor',
    desc: 'Schiefer Wurf, Fadenpendel, kinetische Energie, Welleninterferenz & dünne Linsen direkt testen.',
    highlights: ['2 Stufen · 4 Lektionen', 'Wurf-, Pendel-, Wellen- & Optik-Labor', 'Sofortige Rechenprüfung'],
    build: (now = Date.now()) => buildPhysicsSkill(now),
  },
  {
    id: 'starter-chemistry',
    title: 'Chemie: Moleküle, Gleichungen & pH',
    domain: 'general',
    minutes: 'ca. 40 Min.',
    badge: 'Chemie-Labor & 3D',
    desc: 'VSEPR-Dipole in 3D, Molmasse, Reaktionsgleichungen ausgleichen & Säure-Base-Titration.',
    highlights: ['2 Stufen · 4 Lektionen', '3D-Moleküle & Titrations-Labor', 'Gleichungs-Ausgleicher'],
    build: (now = Date.now()) => buildChemistrySkill(now),
  },
  {
    id: 'starter-biology',
    title: 'Humanbiologie & Genetik in 3D',
    domain: 'general',
    minutes: 'ca. 40 Min.',
    badge: '3D-Modelle',
    desc: 'Eukaryotische Zelle, DNA-Basenpaarung (Chargaff), Herz-Kreislauf & Gedächtnis-Areale in 3D.',
    highlights: ['2 Stufen · 4 Lektionen', 'Interaktive 3D-Anatomie', 'Praxis-Szenario & Chargaff'],
    build: (now = Date.now()) => buildBiologySkill(now),
  },
  {
    id: 'starter-spanish',
    title: 'Spanisch A1 — Alltag, Café & Reise',
    domain: 'language',
    minutes: 'ca. 35 Min.',
    badge: 'A1 · Audio & Dialog',
    desc: 'Vorstellen (ser vs. estar), Café bestellen, nach dem Weg fragen & Einkaufen — mit Wortbank, 0,7×-Audio & Mini-Dialogen.',
    highlights: ['2 Stufen · 4 Lektionen', 'Satzbau, Hören & Sprechen', 'Vokabel-Sync als Karten'],
    build: (now = Date.now()) => buildSpanishSkill(now),
  },
  {
    id: 'starter-french',
    title: 'Französisch A1 — Bistro, Alltag & Unterwegs',
    domain: 'language',
    minutes: 'ca. 35 Min.',
    badge: 'A1 · Audio & Dialog',
    desc: 'Bonjour & être, im Bistro bestellen (Je voudrais…), aller, Artikel & Verneinung (ne … pas) — mit Audio & Dialogen.',
    highlights: ['2 Stufen · 4 Lektionen', 'Satzbau, Hören & Sprechen', 'Vokabel-Sync als Karten'],
    build: (now = Date.now()) => buildFrenchSkill(now),
  },
  {
    id: 'starter-english',
    title: 'Englisch — Sicher im Alltag & Beruf',
    domain: 'language',
    minutes: 'ca. 35 Min.',
    badge: 'B1–B2 · Audio & Dialog',
    desc: 'Höflich bitten, False Friends meiden, Past vs. Present Perfect, Meetings & Business-E-Mails — aktiv statt Schulbuch.',
    highlights: ['2 Stufen · 4 Lektionen', 'False-Friend-Checks & Audio', 'Meeting- & E-Mail-Dialoge'],
    build: (now = Date.now()) => buildEnglishSkill(now),
  },
  {
    id: 'mini-sql',
    title: 'SQL in 15 Minuten',
    domain: 'java',
    mini: true,
    minutes: 'ca. 15 Min.',
    badge: 'Mini-Starter',
    desc: 'SELECT, WHERE, ORDER BY & GROUP BY direkt auf einer echten Mini-Datenbank testen.',
    highlights: ['3 Lektionen · 9 Aufgaben', 'Echtes SQLite im Browser'],
    build: (now = Date.now()) => buildSqlMini(now),
  },
  {
    id: 'mini-learning',
    title: 'Lernpsychologie & Merktechnik',
    domain: 'general',
    mini: true,
    minutes: 'ca. 15 Min.',
    badge: 'Mini-Starter',
    desc: 'Active Recall, Vergessenskurve (FSRS), Interleaving und Fokusblöcke kompakt verstanden.',
    highlights: ['3 Lektionen · 9 Aufgaben', 'Praxisszenarien & Diagramme'],
    build: (now = Date.now()) => buildLearningMini(now),
  },
  {
    id: 'mini-network',
    title: 'Wie das Internet funktioniert',
    domain: 'java',
    mini: true,
    minutes: 'ca. 15 Min.',
    badge: 'Mini-Starter',
    desc: 'DNS-Abfrage, IP & Ports, TCP/TLS und HTTP-Statuscodes in 3 kompakten Schritten.',
    highlights: ['3 Lektionen · 9 Aufgaben', 'Grafik-Beschriftung & Debugging'],
    build: (now = Date.now()) => buildNetworkMini(now),
  },
  {
    id: 'mini-history',
    title: 'Weltgeschichte im Überblick',
    domain: 'general',
    mini: true,
    minutes: 'ca. 15 Min.',
    badge: 'Zeitleisten-Labor',
    desc: 'Von der attischen Demokratie über Gutenberg & Aufklärung bis 1989 — mit Chronologie-Quiz.',
    highlights: ['3 Lektionen · 9 Aufgaben', 'Interaktive Zeitleiste'],
    build: (now = Date.now()) => buildHistoryMini(now),
  },
  {
    id: 'mini-music',
    title: 'Musiktheorie & Gehör in 15 Minuten',
    domain: 'music',
    mini: true,
    minutes: 'ca. 15 Min.',
    badge: 'Noten & Audio',
    desc: 'Violinschlüssel lesen, Intervalle anhören & erkennen, Dur- & Moll-Dreiklänge am Klavier bauen.',
    highlights: ['3 Lektionen · 9 Aufgaben', 'Echte Noten & Gehörtraining'],
    build: (now = Date.now()) => buildMusicMini(now),
  },
  {
    id: 'starter-vscode-git',
    title: 'VS Code, Debugger & Git',
    domain: 'software',
    minutes: 'ca. 2–3 Std.',
    badge: 'Software & IDE',
    desc: 'VS-Code-Oberfläche sicher beherrschen, Shortcuts & Terminal nutzen, Breakpoints im Debugger setzen und Git-Branches ohne Konflikt-Chaos führen.',
    highlights: ['2 Stufen · 4 Lektionen · Stufen-Tests', 'VS-Code-Hotspots, Debugger & Git-Graph'],
    build: (now = Date.now()) => buildVsCodeGitSkill(now),
  },
  {
    id: 'starter-rstudio',
    title: 'RStudio & Statistik-Workflow',
    domain: 'software',
    minutes: 'ca. 2–3 Std.',
    badge: 'Data & R',
    desc: 'Die 4 RStudio-Fenster verstehen, sauber mit Projekten und Scripts arbeiten, Data Frames inspizieren und Pipelines mit dplyr & ggplot2 bauen.',
    highlights: ['2 Stufen · 4 Lektionen · Stufen-Tests', 'RStudio-Hotspots, Pipes & Workshop'],
    build: (now = Date.now()) => buildRStudioSkill(now),
  },
];

/**
 * Installs a curated offline starter skill (or reuses an existing copy so clicking twice never duplicates).
 * Pure helper; caller persists `res.skill` via `addSkill(res.skill)` if `!res.reused`.
 */
export function installStarterSkill(
  starterId: string,
  existingSkills: Skill[],
  opts?: { courseId?: string; now?: number },
): { id: string; skill?: Skill; reused: boolean } {
  const existing = existingSkills.find((s) => s.id === starterId);
  if (existing) return { id: existing.id, reused: true };
  const meta = STARTER_SKILLS.find((m) => m.id === starterId);
  if (!meta) throw new Error(`Unbekannter Starter-Skill: ${starterId}`);
  const built = meta.build(opts?.now ?? Date.now());
  const nextIdeas: NextIdea[] | undefined = built.nextIdeas;
  return {
    id: built.id,
    reused: false,
    skill: {
      ...built,
      ...(opts?.courseId ? { courseId: opts.courseId } : {}),
      ...(nextIdeas ? { nextIdeas } : {}),
    },
  };
}

function mergeProgressForSet(oldProgress: { tries: number; hints: number; solved?: boolean }[], newTaskCount: number) {
  return Array.from({ length: newTaskCount }, (_, i) =>
    i < oldProgress.length ? oldProgress[i] : { tries: 0, hints: 0 },
  );
}

/**
 * Upgrades already-installed starter/mini skills in-place when curated theory, visuals, labs or tasks
 * were upgraded in a newer starterVersion, while keeping completed lessons & user progress intact.
 * Returns `null` when already up to date (strictly idempotent).
 */
export function hydrateStarterSkillContent(skill: Skill): Skill | null {
  const meta = STARTER_SKILLS.find((m) => m.id === skill.id);
  if (!meta) return null;
  const tpl = meta.build(skill.createdAt);
  const versionBump = (skill.starterVersion ?? 0) < STARTER_VERSION;
  let changed = versionBump;

  const stages = skill.stages.map((st, si) => {
    const tplStage = tpl.stages.find((x) => x.id === st.id) ?? tpl.stages[si];
    if (!tplStage) return st;

    let stageChanged = false;
    let sheet = st.sheet;
    if ((!sheet || versionBump) && tplStage.sheet && sheet !== tplStage.sheet) {
      sheet = tplStage.sheet;
      stageChanged = true;
    }
    let challenge = st.challenge;
    if (!challenge && tplStage.challenge) {
      challenge = tplStage.challenge;
      stageChanged = true;
    }

    let test = st.test;
    if (tplStage.test && !st.passed) {
      if (!test) {
        test = tplStage.test;
        stageChanged = true;
      } else if (versionBump && taskList(test).length < taskList(tplStage.test).length) {
        const nextCount = taskList(tplStage.test).length;
        test = {
          ...tplStage.test,
          id: test.id,
          createdAt: test.createdAt,
          progress: mergeProgressForSet(test.progress, nextCount),
        };
        stageChanged = true;
      }
    }

    const lessons = st.lessons.map((l, li) => {
      const tplLesson = tplStage.lessons.find((x) => x.id === l.id) ?? tplStage.lessons[li];
      if (!l.set || !tplLesson?.set) return l;

      const tplSet = tplLesson.set;
      let setChanged = false;
      const nextSet = { ...l.set };

      if ((versionBump || !nextSet.bites?.length) && tplSet.bites?.length && nextSet.bites !== tplSet.bites) {
        nextSet.bites = tplSet.bites;
        setChanged = true;
      }
      if ((versionBump || !nextSet.example) && tplSet.example && nextSet.example !== tplSet.example) {
        nextSet.example = tplSet.example;
        setChanged = true;
      }
      if ((versionBump || !nextSet.style) && tplSet.style && nextSet.style !== tplSet.style) {
        nextSet.style = tplSet.style;
        setChanged = true;
      }
      if ((versionBump || !nextSet.hook) && tplSet.hook && nextSet.hook !== tplSet.hook) {
        nextSet.hook = tplSet.hook;
        setChanged = true;
      }
      if ((versionBump || !nextSet.figures?.length) && tplSet.figures?.length && nextSet.figures !== tplSet.figures) {
        nextSet.figures = tplSet.figures;
        setChanged = true;
      }
      if ((versionBump || !nextSet.program) && tplSet.program && nextSet.program !== tplSet.program) {
        nextSet.program = tplSet.program;
        setChanged = true;
      }
      if ((versionBump || !nextSet.score) && tplSet.score && nextSet.score !== tplSet.score) {
        nextSet.score = tplSet.score;
        setChanged = true;
      }
      if ((versionBump || !nextSet.labs?.length) && tplSet.labs?.length && nextSet.labs !== tplSet.labs) {
        nextSet.labs = tplSet.labs;
        setChanged = true;
      }

      const lessonFinished = !!l.doneAt || mastered(l.set);
      if (!lessonFinished && versionBump && tplSet.tasks?.length) {
        nextSet.tasks = tplSet.tasks;
        nextSet.progress = mergeProgressForSet(l.set.progress, taskList(tplSet).length);
        setChanged = true;
      }

      if (!setChanged) return l;
      stageChanged = true;
      return { ...l, set: nextSet };
    });

    if (!stageChanged) return st;
    changed = true;
    return { ...st, ...(sheet ? { sheet } : {}), ...(challenge ? { challenge } : {}), ...(test ? { test } : {}), lessons };
  });

  if (!changed) return null;
  return {
    ...skill,
    starterVersion: STARTER_VERSION,
    ...(tpl.plan ? { plan: tpl.plan } : {}),
    ...(tpl.nextIdeas ? { nextIdeas: tpl.nextIdeas } : {}),
    stages,
  };
}

/**
 * Rebuilds an installed starter skill cleanly from the latest curated template, preserving organization links
 * (linked course/exam, targetDate, dailyGoal, paceOverride, pin). Useful to replay a finished starter from scratch.
 */
export function resetStarterSkillToLatest(skill: Skill, now = Date.now()): Skill | null {
  const meta = STARTER_SKILLS.find((m) => m.id === skill.id);
  if (!meta) return null;
  const fresh = meta.build(now);
  return {
    ...fresh,
    ...(skill.courseId ? { courseId: skill.courseId } : {}),
    ...(skill.examId ? { examId: skill.examId } : {}),
    ...(skill.targetDate ? { targetDate: skill.targetDate } : {}),
    ...(skill.dailyGoal ? { dailyGoal: skill.dailyGoal } : {}),
    ...(skill.paceOverride ? { paceOverride: skill.paceOverride } : {}),
    ...(skill.pinned ? { pinned: true } : {}),
  };
}
