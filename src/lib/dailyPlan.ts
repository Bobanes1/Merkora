/**
 * Combines due flashcards, due/weak Skill checks, and due/overdue Homework into a calm daily playlist
 * tailored to a chosen time budget (15, 30, or 45 minutes).
 * Pure – tested in scripts/test-srs.mts.
 */
import { buildAutopilotPlan, type AutopilotBudget } from './autopilot';
import { estimateSecondsPerCard, estimateStudyMinutes } from './deckTools';
import { countdownText, examSkills, upcomingExams } from './exams';
import { dueBucket, type HomeworkDoc } from './homework';
import { lessonDone, nextLesson, skillProgress, weakLessons, type Skill } from './skills';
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
      lessonCount?: number;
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
  /** True when all available open cards, skill lessons & homework still total noticeably less than `budget`. */
  shortfall?: boolean;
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
  const secPerCard = estimateSecondsPerCard(data.reviews);
  const reserveForHw = dueHw.length > 0 ? (isShort ? 3 : Math.min(10, Math.floor(budget * 0.3))) : 0;
  const reserveForSkill = skillChecks.length > 0 ? (isShort ? 5 : Math.min(14, Math.floor(budget * 0.4))) : 0;
  // On a 15-minute budget, clearly prioritize due flashcards first so daily reviews always fit
  const cardBudget = isShort
    ? Math.max(8, budget - reserveForHw - reserveForSkill)
    : Math.max(6, budget - reserveForHw - reserveForSkill);
  const autopilotBudget: AutopilotBudget = budget >= 45 ? 60 : budget >= 30 ? 30 : 15;
  const fullBudgetMaxCards = Math.max(15, Math.min(220, Math.round((budget * 60) / secPerCard)));
  const initialMaxCards = Math.max(10, Math.min(fullBudgetMaxCards, Math.round((cardBudget * 60) / secPerCard)));

  const fullCardPlan = buildAutopilotPlan(data, autopilotBudget, now, { maxCards: fullBudgetMaxCards });
  const initialCards: SessionItem[] = fullCardPlan.cards.slice(0, initialMaxCards).map(({ deckId, cardId }) => ({ deckId, cardId }));
  let cardStep: Extract<DailyPlanStep, { kind: 'cards' }> | undefined;
  if (initialCards.length > 0) {
    const est = Math.max(1, Math.min(cardBudget, estimateStudyMinutes(initialCards.length, data.reviews)));
    usedMin += est;
    cardStep = {
      id: 'plan-cards',
      kind: 'cards',
      title: pickLang(lang, `${initialCards.length} fällige Karten wiederholen`, `Review ${initialCards.length} due cards`, `Réviser ${initialCards.length} cartes dues`),
      subtitle: pickLang(lang, 'Nach Prüfungstermin & Vergessensrisiko priorisiert', 'Prioritized by exam date & memory risk', 'Priorisé selon l’examen et l’oubli'),
      estMinutes: est,
      cards: initialCards,
    };
    steps.push(cardStep);
  }

  // Pass 1: Pick focused active skills (at most 1 on 15m, 2 on 30m, 3 on 45m) so the learner never ping-pongs
  const maxDistinctSkills = budget <= 15 ? 1 : budget <= 30 ? 2 : 3;
  const skillById = new Map((data.skills ?? []).map((s) => [s.id, s]));
  type SkillBlock = {
    sc: SkillCheckHint;
    step: Extract<DailyPlanStep, { kind: 'skill' }>;
    lessonTitles: string[];
    remainingLessons: { id: string; title: string }[];
  };
  const skillBlocks: SkillBlock[] = [];
  for (const sc of skillChecks) {
    if (skillBlocks.length >= maxDistinctSkills) break;
    if (usedMin + sc.estMinutes > budget + 2 && steps.length > 0) break;
    usedMin += sc.estMinutes;
    const sk = skillById.get(sc.skillId);
    const firstLesson = sk ? nextLesson(sk)?.lesson : undefined;
    const firstTitle = sc.lessonTitle ?? firstLesson?.title ?? pickLang(lang, 'Skill-Lektion', 'Skill lesson', 'Leçon');
    const remainingLessons = sk
      ? sk.stages
          .flatMap((st) => st.lessons)
          .filter((l) => !lessonDone(l) && l.id !== firstLesson?.id && l.title !== firstTitle)
          .map((l) => ({ id: l.id, title: l.title }))
      : [];
    const step: Extract<DailyPlanStep, { kind: 'skill' }> = {
      id: `plan-skill-${sc.skillId}`,
      kind: 'skill',
      title:
        sc.kind === 'weak'
          ? pickLang(lang, `Schwäche festigen: ${sc.title}`, `Strengthen weak spot: ${sc.title}`, `Renforcer : ${sc.title}`)
          : sc.kind === 'review'
            ? pickLang(lang, `Wiederholung: ${sc.title}`, `Review: ${sc.title}`, `Révision : ${sc.title}`)
            : pickLang(lang, `Weiterüben: ${sc.title}`, `Continue: ${sc.title}`, `Continuer : ${sc.title}`),
      subtitle: sc.examNote ? `${sc.examNote} · ${firstTitle}` : firstTitle,
      estMinutes: sc.estMinutes,
      skillId: sc.skillId,
      lessonCount: 1,
      to: `/skills/${sc.skillId}`,
    };
    steps.push(step);
    skillBlocks.push({ sc, step, lessonTitles: [firstTitle], remainingLessons });
  }

  // Pass 2: Due / overdue homework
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
    if (steps.filter((s) => s.kind === 'homework').length >= 3) break;
  }

  // Pass 3: If time remains and more priority/due cards were available beyond initial reserve, expand `plan-cards`
  if (cardStep && budget - usedMin >= 3 && fullCardPlan.cards.length > cardStep.cards.length) {
    const targetCardMin = cardStep.estMinutes + (budget - usedMin);
    const expandedCount = Math.min(fullCardPlan.cards.length, Math.max(cardStep.cards.length, Math.round((targetCardMin * 60) / secPerCard)));
    if (expandedCount > cardStep.cards.length) {
      const expandedCards: SessionItem[] = fullCardPlan.cards.slice(0, expandedCount).map(({ deckId, cardId }) => ({ deckId, cardId }));
      const newEst = Math.max(cardStep.estMinutes, Math.min(targetCardMin, estimateStudyMinutes(expandedCards.length, data.reviews)));
      usedMin += newEst - cardStep.estMinutes;
      cardStep.cards = expandedCards;
      cardStep.estMinutes = newEst;
      cardStep.title = pickLang(
        lang,
        `${expandedCards.length} fällige Karten wiederholen`,
        `Review ${expandedCards.length} due cards`,
        `Réviser ${expandedCards.length} cartes dues`,
      );
    }
  }

  // Pass 4: Grow existing skill blocks IN PLACE (e.g. 14 Min. Python in one block instead of ping-ponging!)
  const formatBlockCopy = (blk: SkillBlock) => {
    const count = blk.lessonTitles.length;
    if (count <= 1) return;
    blk.step.lessonCount = count;
    blk.step.title = pickLang(
      lang,
      `${blk.sc.title} (${count} Lektionen)`,
      `${blk.sc.title} (${count} lessons)`,
      `${blk.sc.title} (${count} leçons)`,
    );
    const lessonSummary =
      count === 2
        ? `${blk.lessonTitles[0]} → ${blk.lessonTitles[1]}`
        : pickLang(
            lang,
            `${blk.lessonTitles[0]} (+${count - 1} weitere)`,
            `${blk.lessonTitles[0]} (+${count - 1} more)`,
            `${blk.lessonTitles[0]} (+${count - 1} autres)`,
          );
    blk.step.subtitle = blk.sc.examNote ? `${blk.sc.examNote} · ${lessonSummary}` : lessonSummary;
  };
  if (budget - usedMin >= 6 && skillBlocks.length > 0) {
    const maxLessonsPerBlock = budget <= 15 ? 2 : budget <= 30 ? 4 : 5;
    let progressed = true;
    while (progressed && budget - usedMin >= 6) {
      progressed = false;
      for (const blk of skillBlocks) {
        if (budget - usedMin < 6) break;
        if (blk.lessonTitles.length >= maxLessonsPerBlock) continue;
        const nextL = blk.remainingLessons.shift();
        if (!nextL) continue;
        const addMin = 7;
        if (usedMin + addMin > budget + 2) break;
        blk.lessonTitles.push(nextL.title);
        blk.step.estMinutes += addMin;
        usedMin += addMin;
        formatBlockCopy(blk);
        progressed = true;
      }
    }
  }

  // Pass 5: If budget still has >= 5 min left, offer an extra practice round from upcoming (<= 3d) or unlearned cards
  if (budget - usedMin >= 5) {
    const alreadyPicked = new Set(cardStep?.cards.map((c) => `${c.deckId}:${c.cardId}`) ?? []);
    const horizon = now + 3 * DAY;
    const extras: { deckId: string; cardId: string; rank: number }[] = [];
    for (const deck of data.decks) {
      if (deck.archived) continue;
      for (const card of deck.cards) {
        if (card.suspended) continue;
        const k = `${deck.id}:${card.id}`;
        if (alreadyPicked.has(k)) continue;
        if (card.srs.reps > 0 && card.srs.due <= horizon) {
          extras.push({ deckId: deck.id, cardId: card.id, rank: card.srs.due });
        } else if (card.srs.reps === 0) {
          extras.push({ deckId: deck.id, cardId: card.id, rank: horizon + 1 });
        }
      }
    }
    if (extras.length > 0) {
      extras.sort((a, b) => a.rank - b.rank);
      const remainingMin = budget - usedMin;
      const wantCount = Math.max(5, Math.min(extras.length, Math.round((remainingMin * 60) / secPerCard)));
      const extraCards: SessionItem[] = extras.slice(0, wantCount).map(({ deckId, cardId }) => ({ deckId, cardId }));
      const est = Math.max(1, Math.min(remainingMin, estimateStudyMinutes(extraCards.length, data.reviews)));
      usedMin += est;
      steps.push({
        id: 'plan-cards-extra',
        kind: 'cards',
        title: pickLang(
          lang,
          `Extra-Runde: ${extraCards.length} neue/bald fällige Karten`,
          `Bonus round: ${extraCards.length} new/upcoming cards`,
          `Bonus : ${extraCards.length} cartes nouvelles/à venir`,
        ),
        subtitle: pickLang(lang, 'Füllt dein gewähltes Zeitbudget sinnvoll auf', 'Fills your remaining time budget', 'Complète votre budget temps'),
        estMinutes: est,
        cards: extraCards,
      });
    }
  }

  const shortfall = usedMin < budget - 5;
  return { budget, totalMinutes: usedMin, steps, ...(shortfall ? { shortfall: true } : {}) };
}
