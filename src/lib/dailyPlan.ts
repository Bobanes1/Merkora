/**
 * Combines due flashcards, due/weak Skill checks, and due/overdue Homework into a calm daily playlist
 * tailored to a chosen time budget (15, 30, or 45 minutes).
 * Pure – tested in scripts/test-srs.mts.
 */
import { buildAutopilotPlan, type AutopilotBudget } from './autopilot';
import { estimateStudyMinutes } from './deckTools';
import { countdownText, examSkills, upcomingExams } from './exams';
import { dueBucket, type HomeworkDoc } from './homework';
import { nextLesson, skillProgress, weakLessons, type Skill } from './skills';
import type { Data } from './store';
import type { SessionItem } from '../components/StudySession';
import { DAY, dayKey } from '../lib/util';
import { pickLang, type UiLang } from './i18n';

export type DailyPlanBudget = 15 | 30 | 45;

export type SkillCheckHint = {
  skillId: string;
  title: string;
  kind: 'weak' | 'review' | 'next';
  lessonTitle?: string;
  examNote?: string;
  estMinutes: number;
};

export type DailyPlanStep =
  | {
      id: string;
      kind: 'cards';
      title: string;
      subtitle: string;
      estMinutes: number;
      cards: SessionItem[];
    }
  | {
      id: string;
      kind: 'skill';
      title: string;
      subtitle: string;
      estMinutes: number;
      skillId: string;
      to: string;
    }
  | {
      id: string;
      kind: 'homework';
      title: string;
      subtitle: string;
      estMinutes: number;
      hwId: string;
      to: string;
    };

export type DailyPlan = {
  budget: DailyPlanBudget;
  totalMinutes: number;
  steps: DailyPlanStep[];
};

const REVIEW_AGE_MS = 3 * DAY;

/** Finds active skills that have weak lessons, spaced review due (>3d since completion), or a next open lesson. */
export function dueSkillChecks(skills: Skill[], now = Date.now()): SkillCheckHint[] {
  const out: SkillCheckHint[] = [];
  for (const s of skills) {
    if (s.status !== 'active') continue;
    const weak = weakLessons(s, 1);
    if (weak.length > 0) {
      out.push({
        skillId: s.id,
        title: s.title,
        kind: 'weak',
        lessonTitle: weak[0].title,
        estMinutes: 6,
      });
      continue;
    }
    const staleDone = s.stages
      .flatMap((st) => st.lessons)
      .filter((l) => !l.known && l.doneAt && now - l.doneAt >= REVIEW_AGE_MS);
    if (staleDone.length > 0) {
      out.push({
        skillId: s.id,
        title: s.title,
        kind: 'review',
        lessonTitle: staleDone[0].title,
        estMinutes: 5,
      });
      continue;
    }
    const nxt = nextLesson(s);
    const prog = skillProgress(s);
    if (nxt && prog.done < prog.total) {
      out.push({
        skillId: s.id,
        title: s.title,
        kind: 'next',
        lessonTitle: nxt.lesson.title,
        estMinutes: 7,
      });
    }
  }
  // Weak & review items come before regular next lessons
  const prio: Record<SkillCheckHint['kind'], number> = { weak: 0, review: 1, next: 2 };
  return out.sort((a, b) => prio[a.kind] - prio[b.kind]);
}

/** Builds a balanced daily study plan within `budget` minutes (cards + skills + due homework). */
export function buildDailyPlan(data: Data, hwDocs: HomeworkDoc[] = [], budget: DailyPlanBudget = 30, now = Date.now(), lang: UiLang = 'de'): DailyPlan {
  const steps: DailyPlanStep[] = [];
  let usedMin = 0;

  // Reserve a slice for homework or skills if present so cards don't swallow 100% of the plan
  const today = dayKey(now);
  const dueHw = hwDocs.filter((h) => {
    const b = dueBucket(h, today);
    return b === 'overdue' || b === 'today';
  });

  // Prioritize skills linked to upcoming exams (nearest exam first)
  const examSkillInfo = new Map<string, { examTitle: string; countdown: string }>();
  for (const ex of upcomingExams(data, now)) {
    for (const sk of examSkills(data, ex)) {
      if (!examSkillInfo.has(sk.id)) {
        examSkillInfo.set(sk.id, { examTitle: ex.title, countdown: countdownText(ex, now) });
      }
    }
  }

  const baseChecks = dueSkillChecks(data.skills ?? [], now);
  const seenSkillIds = new Set(baseChecks.map((c) => c.skillId));
  for (const sk of data.skills ?? []) {
    if (seenSkillIds.has(sk.id) || !examSkillInfo.has(sk.id)) continue;
    const nxt = nextLesson(sk);
    const prog = skillProgress(sk);
    if (nxt && prog.done < prog.total) {
      baseChecks.push({ skillId: sk.id, title: sk.title, kind: 'next', lessonTitle: nxt.lesson.title, estMinutes: 7 });
      seenSkillIds.add(sk.id);
    }
  }

  const kindPrio: Record<SkillCheckHint['kind'], number> = { weak: 0, review: 1, next: 2 };
  const skillChecks = baseChecks
    .map((sc) => {
      const ex = examSkillInfo.get(sc.skillId);
      return ex ? { ...sc, examNote: `${ex.examTitle} (${ex.countdown})` } : sc;
    })
    .sort((a, b) => {
      const ae = a.examNote ? 0 : 1;
      const be = b.examNote ? 0 : 1;
      if (ae !== be) return ae - be;
      return kindPrio[a.kind] - kindPrio[b.kind];
    });

  const isShort = budget <= 15;
  const reserveForHw = dueHw.length > 0 ? (isShort ? 3 : Math.min(10, Math.floor(budget * 0.35))) : 0;
  const reserveForSkill = skillChecks.length > 0 ? (isShort ? 3 : Math.min(7, Math.floor(budget * 0.25))) : 0;
  // On a 15-minute budget, clearly prioritize due flashcards first so daily reviews always fit
  const cardBudget = isShort
    ? Math.max(10, budget - reserveForHw - reserveForSkill)
    : Math.max(5, budget - reserveForHw - reserveForSkill);
  const autopilotBudget: AutopilotBudget = cardBudget >= 45 ? 60 : cardBudget >= 25 ? 30 : 15;

  const cardPlan = buildAutopilotPlan(data, autopilotBudget, now);
  if (cardPlan.cards.length > 0) {
    const maxCards = isShort ? Math.max(12, Math.round(cardBudget * 2.5)) : Math.max(4, cardBudget * 2);
    const cards: SessionItem[] = cardPlan.cards.slice(0, maxCards).map(({ deckId, cardId }) => ({ deckId, cardId }));
    const est = Math.max(1, Math.min(cardBudget, Math.round(estimateStudyMinutes(cards.length, data.reviews)) || Math.ceil(cards.length * 0.25)));
    usedMin += est;
    steps.push({
      id: 'plan-cards',
      kind: 'cards',
      title: pickLang(lang, `${cards.length} fällige Karten wiederholen`, `Review ${cards.length} due cards`, `Réviser ${cards.length} cartes dues`),
      subtitle: pickLang(lang, 'Nach Prüfungstermin & Vergessensrisiko priorisiert', 'Prioritized by exam date & memory risk', 'Priorisé selon l’examen et l’oubli'),
      estMinutes: est,
      cards,
    });
  }

  for (const sc of skillChecks) {
    if (usedMin + sc.estMinutes > budget && steps.length > 0) break;
    usedMin += sc.estMinutes;
    steps.push({
      id: `plan-skill-${sc.skillId}`,
      kind: 'skill',
      title:
        sc.kind === 'weak'
          ? pickLang(lang, `Schwäche festigen: ${sc.title}`, `Strengthen weak spot: ${sc.title}`, `Renforcer : ${sc.title}`)
          : sc.kind === 'review'
            ? pickLang(lang, `Wiederholung: ${sc.title}`, `Review: ${sc.title}`, `Révision : ${sc.title}`)
            : pickLang(lang, `Weiterüben: ${sc.title}`, `Continue: ${sc.title}`, `Continuer : ${sc.title}`),
      subtitle: sc.examNote
        ? `${sc.examNote} · ${sc.lessonTitle ?? pickLang(lang, 'Skill-Lektion', 'Skill lesson', 'Leçon')}`
        : (sc.lessonTitle ?? pickLang(lang, 'Skill-Check', 'Skill check', 'Exercice')),
      estMinutes: sc.estMinutes,
      skillId: sc.skillId,
      to: `/skills/${sc.skillId}`,
    });
    if (steps.filter((s) => s.kind === 'skill').length >= (budget >= 45 ? 2 : 1)) break;
  }

  for (const hw of dueHw) {
    const est = 10;
    if (usedMin + est > budget + 3 && steps.length > 0) break;
    usedMin += est;
    const b = dueBucket(hw, today);
    steps.push({
      id: `plan-hw-${hw.id}`,
      kind: 'homework',
      title: hw.title,
      subtitle:
        b === 'overdue'
          ? pickLang(lang, 'Überfällige Aufgabe', 'Overdue assignment', 'Devoir en retard')
          : pickLang(lang, 'Heute fällig', 'Due today', 'Pour aujourd’hui'),
      estMinutes: est,
      hwId: hw.id,
      to: `/homework?doc=${encodeURIComponent(hw.id)}`,
    });
    if (steps.filter((s) => s.kind === 'homework').length >= 2) break;
  }

  return { budget, totalMinutes: usedMin, steps };
}
