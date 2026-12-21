/**
 * Combines due flashcards, due/weak Skill checks, and due/overdue Homework into a calm daily playlist
 * tailored to a chosen time budget (15, 30, or 45 minutes).
 * Pure – tested in scripts/test-srs.mts.
 */
import { buildAutopilotPlan, type AutopilotBudget } from './autopilot';
import { estimateSecondsPerCard, estimateStudyMinutes } from './deckTools';
import { countdownText, examDecks, examSkills, upcomingExams } from './exams';
import { dueBucket, type HomeworkDoc } from './homework';
import { pickDue } from './newCards';
import { STUDY_BLOCK_KIND_LABEL, type StudyBlock, type StudyBlockKind } from './planner';
import { lessonDone, nextLesson, skillProgress, weakLessons, type Skill } from './skills';
import type { Data, Deck } from './store';
import { fmtMin } from './timetable';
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
      /** Set when this step comes from a scheduled StudyBlock for today. */
      blockId?: string;
      deckId?: string;
      examId?: string;
      timeRange?: string;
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
      blockId?: string;
      timeRange?: string;
    }
  | {
      id: string;
      kind: 'homework';
      title: string;
      subtitle: string;
      estMinutes: number;
      hwId: string;
      to: string;
      blockId?: string;
      timeRange?: string;
    }
  | {
      id: string;
      kind: 'block';
      title: string;
      subtitle: string;
      estMinutes: number;
      blockId: string;
      blockKind: StudyBlockKind;
      deckId?: string;
      skillId?: string;
      examId?: string;
      todoId?: string;
      homeworkId?: string;
      courseId?: string;
      timeRange?: string;
      to: string;
    };

export type DailyStepLiveProgress = {
  done: boolean;
  doneCount?: number;
  totalCount?: number;
  label?: string;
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

function pureDeckLearnUrl(data: Pick<Data, 'courses' | 'workspaces'>, deck: Deck): string {
  const c = (data.courses ?? []).find((x) => x.id === deck.courseId);
  const w = c ? (data.workspaces ?? []).find((x) => x.id === c.workspaceId) : undefined;
  return w && c ? `/library/${w.slug}/${c.slug}/${deck.slug}?tab=learn` : '/library';
}

function pureCourseUrl(data: Pick<Data, 'courses' | 'workspaces'>, courseId: string): string {
  const c = (data.courses ?? []).find((x) => x.id === courseId);
  const w = c ? (data.workspaces ?? []).find((x) => x.id === c.workspaceId) : undefined;
  return w && c ? `/library/${w.slug}/${c.slug}` : '/library';
}

function blockTimeRange(blk: StudyBlock): string | undefined {
  if (blk.startMin === 0 && blk.endMin >= 23 * 60 + 50) return undefined;
  return `${fmtMin(blk.startMin)}–${fmtMin(blk.endMin)}`;
}

/**
 * Pure helper computing live progress & completion of a DailyPlanStep from real reviews,
 * completed skill lessons, homework status, todos, and study block completion today.
 */
export function dailyStepLiveProgress(
  step: DailyPlanStep,
  data: Pick<Data, 'decks' | 'reviews' | 'skills' | 'todos' | 'studyBlocks' | 'exams'>,
  todayYmd: string = dayKey(Date.now()),
  now: number = Date.now(),
  hwDocs?: HomeworkDoc[],
  lang: UiLang = 'de',
): DailyStepLiveProgress {
  const linkedBlock = step.blockId ? (data.studyBlocks ?? []).find((b) => b.id === step.blockId) : undefined;

  // Build map of latest rating today per (deckId:cardId)
  const latestRatingToday = new Map<string, number>();
  for (const r of data.reviews ?? []) {
    if (dayKey(r.at) !== todayYmd) continue;
    const key = `${r.deckId}:${r.cardId}`;
    latestRatingToday.set(key, r.rating);
  }
  const passedToday = new Set<string>();
  for (const [k, rating] of latestRatingToday) {
    if (rating >= 2) passedToday.add(k);
  }

  if (step.kind === 'cards') {
    const stepKeys = new Set(step.cards.map((c) => `${c.deckId}:${c.cardId}`));
    let remaining = 0;
    for (const c of step.cards) {
      if (!passedToday.has(`${c.deckId}:${c.cardId}`)) remaining++;
    }
    const doneInStep = step.cards.length - remaining;

    let doneOutsideStep = 0;
    if (step.id !== 'plan-cards-extra') {
      let scopeDeckIds: Set<string> | null = null;
      if (step.deckId) {
        scopeDeckIds = new Set([step.deckId]);
      } else if (step.examId) {
        const ex = (data.exams ?? []).find((e) => e.id === step.examId);
        scopeDeckIds = new Set(ex ? examDecks(data, ex).map((d) => d.id) : []);
      }
      for (const key of passedToday) {
        if (stepKeys.has(key)) continue;
        const deckId = key.split(':')[0];
        if (scopeDeckIds && !scopeDeckIds.has(deckId)) continue;
        doneOutsideStep++;
      }
    }

    const doneCount = doneInStep + doneOutsideStep;
    const totalCount = doneCount + remaining;
    const isDone = (totalCount > 0 && remaining === 0) || !!linkedBlock?.doneAt;
    if (isDone) {
      const doneShown = totalCount > 0 ? totalCount : doneCount;
      return {
        done: true,
        doneCount: doneShown,
        totalCount: doneShown,
        label:
          doneShown > 0
            ? pickLang(lang, `${doneShown}/${doneShown} Karten erledigt`, `${doneShown}/${doneShown} cards done`, `${doneShown}/${doneShown} cartes faites`)
            : pickLang(lang, 'Erledigt', 'Done', 'Terminé'),
      };
    }
    if (doneCount > 0) {
      return {
        done: false,
        doneCount,
        totalCount,
        label: pickLang(
          lang,
          `${doneCount}/${totalCount} Karten · fortsetzen`,
          `${doneCount}/${totalCount} cards · continue`,
          `${doneCount}/${totalCount} cartes · continuer`,
        ),
      };
    }
    return { done: false, doneCount: 0, totalCount };
  }

  if (step.kind === 'skill') {
    const sk = (data.skills ?? []).find((s) => s.id === step.skillId);
    const target = Math.max(1, step.lessonCount ?? 1);
    if (!sk) {
      const isDone = !!linkedBlock?.doneAt;
      return {
        done: isDone,
        doneCount: isDone ? target : 0,
        totalCount: target,
        ...(isDone ? { label: pickLang(lang, 'Erledigt', 'Done', 'Terminé') } : {}),
      };
    }
    const lessonsDoneToday = sk.stages
      .flatMap((st) => st.lessons)
      .filter((l) => l.doneAt && dayKey(l.doneAt) === todayYmd).length;
    const tasksToday = sk.activity?.[todayYmd] ?? 0;
    const isDone = !!linkedBlock?.doneAt || lessonsDoneToday >= target;
    if (isDone) {
      const shown = Math.max(lessonsDoneToday, target);
      return {
        done: true,
        doneCount: shown,
        totalCount: target,
        label:
          target === 1
            ? pickLang(lang, '1/1 Lektion erledigt', '1/1 lesson done', '1/1 leçon terminée')
            : pickLang(lang, `${Math.min(shown, target)}/${target} Lektionen erledigt`, `${Math.min(shown, target)}/${target} lessons done`, `${Math.min(shown, target)}/${target} leçons terminées`),
      };
    }
    if (lessonsDoneToday > 0) {
      return {
        done: false,
        doneCount: lessonsDoneToday,
        totalCount: target,
        label: pickLang(
          lang,
          `${lessonsDoneToday}/${target} Lektionen · fortsetzen`,
          `${lessonsDoneToday}/${target} lessons · continue`,
          `${lessonsDoneToday}/${target} leçons · continuer`,
        ),
      };
    }
    if (tasksToday > 0) {
      const goal = Math.max(tasksToday + 1, sk.dailyGoal ?? 6);
      return {
        done: false,
        doneCount: tasksToday,
        totalCount: goal,
        label: pickLang(
          lang,
          `${tasksToday} Aufgaben heute · fortsetzen`,
          `${tasksToday} tasks today · continue`,
          `${tasksToday} exercices · continuer`,
        ),
      };
    }
    return { done: false, doneCount: 0, totalCount: target };
  }

  if (step.kind === 'homework') {
    const hw = hwDocs?.find((h) => h.id === step.hwId);
    const isDone = hw?.status === 'done' || !!linkedBlock?.doneAt;
    return {
      done: isDone,
      doneCount: isDone ? 1 : 0,
      totalCount: 1,
      ...(isDone ? { label: pickLang(lang, 'Erledigt', 'Done', 'Terminé') } : {}),
    };
  }

  // step.kind === 'block'
  if (linkedBlock?.doneAt) {
    return { done: true, doneCount: 1, totalCount: 1, label: pickLang(lang, 'Erledigt', 'Done', 'Terminé') };
  }
  if (step.todoId) {
    const td = (data.todos ?? []).find((t) => t.id === step.todoId);
    const isDone = !!td?.doneAt;
    return {
      done: isDone,
      doneCount: isDone ? 1 : 0,
      totalCount: 1,
      ...(isDone ? { label: pickLang(lang, 'Erledigt', 'Done', 'Terminé') } : {}),
    };
  }
  if (step.homeworkId) {
    const hw = hwDocs?.find((h) => h.id === step.homeworkId);
    const isDone = hw?.status === 'done';
    return {
      done: isDone,
      doneCount: isDone ? 1 : 0,
      totalCount: 1,
      ...(isDone ? { label: pickLang(lang, 'Erledigt', 'Done', 'Terminé') } : {}),
    };
  }
  if (step.deckId) {
    const dk = (data.decks ?? []).find((d) => d.id === step.deckId);
    const revCount = [...passedToday].filter((k) => k.startsWith(`${step.deckId}:`)).length;
    const dueLeft = dk ? pickDue(dk.cards, now, Math.min(dk.newPerDay ?? 20, 20)).filter((c) => !passedToday.has(`${dk.id}:${c.id}`)).length : 0;
    const totalCount = revCount + dueLeft;
    if (revCount > 0 && dueLeft === 0) {
      return {
        done: true,
        doneCount: revCount,
        totalCount: revCount,
        label: pickLang(lang, `${revCount}/${revCount} Karten erledigt`, `${revCount}/${revCount} cards done`, `${revCount}/${revCount} cartes faites`),
      };
    }
    if (revCount > 0) {
      return {
        done: false,
        doneCount: revCount,
        totalCount,
        label: pickLang(lang, `${revCount}/${totalCount} Karten · fortsetzen`, `${revCount}/${totalCount} cards · continue`, `${revCount}/${totalCount} cartes · continuer`),
      };
    }
  }
  if (step.skillId) {
    const sk = (data.skills ?? []).find((s) => s.id === step.skillId);
    if (sk) {
      const doneToday = sk.stages.flatMap((st) => st.lessons).filter((l) => l.doneAt && dayKey(l.doneAt) === todayYmd).length;
      if (doneToday > 0) {
        return { done: true, doneCount: doneToday, totalCount: doneToday, label: pickLang(lang, 'Erledigt', 'Done', 'Terminé') };
      }
    }
  }
  return { done: false, doneCount: 0, totalCount: 1 };
}

/** Builds a balanced daily study plan within `budget` minutes (scheduled today's study blocks + cards + skills + due homework). */
export function buildDailyPlan(data: Data, hwDocs: HomeworkDoc[] = [], budget: DailyPlanBudget = 30, now = Date.now(), lang: UiLang = 'de'): DailyPlan {
  const steps: DailyPlanStep[] = [];
  let usedMin = 0;

  // Reserve a slice for homework or skills if present so cards don't swallow 100% of the plan
  const today = dayKey(now);
  const dueHw = hwDocs.filter((h) => {
    const b = dueBucket(h, today);
    return b === 'overdue' || b === 'today';
  });

  // Track entities already covered by today's scheduled StudyBlocks to avoid duplicates
  const scheduledDeckIds = new Set<string>();
  const scheduledSkillIds = new Set<string>();
  const scheduledHwIds = new Set<string>();
  const scheduledExamIds = new Set<string>();
  const scheduledTodoIds = new Set<string>();

  const todayBlocks = (data.studyBlocks ?? [])
    .filter((b) => b.date === today && b.endMin > b.startMin)
    .sort((a, b) => Number(!!a.doneAt) - Number(!!b.doneAt) || a.startMin - b.startMin);

  const deckById = new Map((data.decks ?? []).map((d) => [d.id, d]));
  const skillMap = new Map((data.skills ?? []).map((s) => [s.id, s]));
  const examMap = new Map((data.exams ?? []).map((e) => [e.id, e]));
  const hwMap = new Map(hwDocs.map((h) => [h.id, h]));

  const blockLabel = pickLang(lang, 'Geplanter Lernblock', 'Scheduled study block', 'Créneau planifié');

  for (const blk of todayBlocks.slice(0, 4)) {
    const tr = blockTimeRange(blk);
    const rawDur = tr ? Math.max(5, Math.min(180, blk.endMin - blk.startMin)) : 20;
    const subParts = [tr, blk.note?.trim() || blockLabel].filter(Boolean);
    const subText = subParts.join(' · ');

    // 1. Exam block (check before deckId because autoScheduleWeek attaches both examId and topDeck.id)
    if (blk.examId) {
      if (scheduledExamIds.has(blk.examId)) continue;
      scheduledExamIds.add(blk.examId);
      const ex = examMap.get(blk.examId);
      const exDecks = ex ? examDecks(data, ex).filter((d) => !d.archived) : [];
      for (const d of exDecks) scheduledDeckIds.add(d.id);
      const exCards: SessionItem[] = [];
      const perDay = data.settings?.newPerDay ?? 20;
      for (const d of exDecks) {
        const picked = pickDue(d.cards, now, Math.min(d.newPerDay ?? perDay, 20));
        const list = picked.length > 0 ? picked : d.cards.filter((c) => !c.suspended).slice(0, 15);
        for (const c of list) exCards.push({ deckId: d.id, cardId: c.id });
      }
      if (exCards.length > 0 && !blk.doneAt) {
        usedMin += rawDur;
        steps.push({
          id: `plan-block-${blk.id}`,
          kind: 'cards',
          title: blk.title,
          subtitle: subText,
          estMinutes: rawDur,
          cards: exCards.slice(0, 40),
          blockId: blk.id,
          examId: blk.examId,
          ...(tr ? { timeRange: tr } : {}),
        });
      } else {
        usedMin += rawDur;
        steps.push({
          id: `plan-block-${blk.id}`,
          kind: 'block',
          title: blk.title,
          subtitle: subText,
          estMinutes: rawDur,
          blockId: blk.id,
          blockKind: 'exam',
          examId: blk.examId,
          ...(blk.deckId ? { deckId: blk.deckId } : {}),
          ...(blk.courseId ? { courseId: blk.courseId } : {}),
          ...(tr ? { timeRange: tr } : {}),
          to: `/planner?tab=calendar&practiceExam=${encodeURIComponent(blk.examId)}`,
        });
      }
      continue;
    }

    // 2. Skill block
    if (blk.skillId) {
      if (scheduledSkillIds.has(blk.skillId)) continue;
      scheduledSkillIds.add(blk.skillId);
      const sk = skillMap.get(blk.skillId);
      const lessonCount = Math.max(1, Math.min(4, Math.round(rawDur / 10)));
      usedMin += rawDur;
      steps.push({
        id: `plan-skill-${blk.skillId}`,
        kind: 'skill',
        title: blk.title || sk?.title || STUDY_BLOCK_KIND_LABEL.skill,
        subtitle: subText,
        estMinutes: rawDur,
        skillId: blk.skillId,
        lessonCount,
        to: `/skills/${blk.skillId}`,
        blockId: blk.id,
        ...(tr ? { timeRange: tr } : {}),
      });
      continue;
    }

    // 3. Deck block
    if (blk.deckId) {
      if (scheduledDeckIds.has(blk.deckId)) continue;
      scheduledDeckIds.add(blk.deckId);
      const dk = deckById.get(blk.deckId);
      const perDay = data.settings?.newPerDay ?? 20;
      const dueInDeck = dk && !dk.archived ? pickDue(dk.cards, now, Math.min(dk.newPerDay ?? perDay, 20)) : [];
      usedMin += rawDur;
      if (dk && dueInDeck.length > 0 && !blk.doneAt) {
        steps.push({
          id: `plan-block-${blk.id}`,
          kind: 'cards',
          title: blk.title || dk.name,
          subtitle: subText,
          estMinutes: rawDur,
          cards: dueInDeck.map((c) => ({ deckId: dk.id, cardId: c.id })),
          blockId: blk.id,
          deckId: dk.id,
          ...(tr ? { timeRange: tr } : {}),
        });
      } else {
        steps.push({
          id: `plan-block-${blk.id}`,
          kind: 'block',
          title: blk.title || dk?.name || STUDY_BLOCK_KIND_LABEL.deck,
          subtitle: subText,
          estMinutes: rawDur,
          blockId: blk.id,
          blockKind: 'deck',
          deckId: blk.deckId,
          ...(blk.courseId ? { courseId: blk.courseId } : {}),
          ...(tr ? { timeRange: tr } : {}),
          to: dk ? pureDeckLearnUrl(data, dk) : '/library',
        });
      }
      continue;
    }

    // 4. Homework block
    if (blk.homeworkId) {
      if (scheduledHwIds.has(blk.homeworkId)) continue;
      scheduledHwIds.add(blk.homeworkId);
      const hw = hwMap.get(blk.homeworkId);
      usedMin += rawDur;
      steps.push({
        id: `plan-hw-${blk.homeworkId}`,
        kind: 'homework',
        title: blk.title || hw?.title || STUDY_BLOCK_KIND_LABEL.homework,
        subtitle: subText,
        estMinutes: rawDur,
        hwId: blk.homeworkId,
        to: `/homework?doc=${encodeURIComponent(blk.homeworkId)}`,
        blockId: blk.id,
        ...(tr ? { timeRange: tr } : {}),
      });
      continue;
    }

    // 5. Todo / Course / Custom block
    if (blk.todoId) {
      if (scheduledTodoIds.has(blk.todoId)) continue;
      scheduledTodoIds.add(blk.todoId);
    }
    usedMin += rawDur;
    const to = blk.todoId
      ? '/planner?tab=todos'
      : blk.courseId
        ? pureCourseUrl(data, blk.courseId)
        : '/planner?tab=calendar';
    steps.push({
      id: `plan-block-${blk.id}`,
      kind: 'block',
      title: blk.title,
      subtitle: subText,
      estMinutes: rawDur,
      blockId: blk.id,
      blockKind: blk.kind,
      ...(blk.todoId ? { todoId: blk.todoId } : {}),
      ...(blk.courseId ? { courseId: blk.courseId } : {}),
      ...(tr ? { timeRange: tr } : {}),
      to,
    });
  }

  // Prioritize skills linked to upcoming exams (nearest exam first)
  const examSkillInfo = new Map<string, { examTitle: string; countdown: string }>();
  for (const ex of upcomingExams(data, now)) {
    for (const sk of examSkills(data, ex)) {
      if (!examSkillInfo.has(sk.id)) {
        examSkillInfo.set(sk.id, { examTitle: ex.title, countdown: countdownText(ex, now) });
      }
    }
  }

  const baseChecks = dueSkillChecks(data.skills ?? [], now).filter((c) => !scheduledSkillIds.has(c.skillId));
  const seenSkillIds = new Set([...scheduledSkillIds, ...baseChecks.map((c) => c.skillId)]);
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

  const remainingDueHw = dueHw.filter((h) => !scheduledHwIds.has(h.id));
  const remBudget = Math.max(0, budget - usedMin);
  const isShort = budget <= 15;
  const secPerCard = estimateSecondsPerCard(data.reviews);
  const reserveForHw = remainingDueHw.length > 0 ? (isShort ? 3 : Math.min(10, Math.floor(remBudget * 0.3))) : 0;
  const reserveForSkill = skillChecks.length > 0 ? (isShort ? 5 : Math.min(14, Math.floor(remBudget * 0.4))) : 0;
  // On a 15-minute budget, clearly prioritize due flashcards first so daily reviews always fit
  const cardBudget =
    remBudget > 0
      ? isShort
        ? Math.max(8, remBudget - reserveForHw - reserveForSkill)
        : Math.max(6, remBudget - reserveForHw - reserveForSkill)
      : 0;
  const autopilotBudget: AutopilotBudget = budget >= 45 ? 60 : budget >= 30 ? 30 : 15;
  const fullBudgetMaxCards = Math.max(15, Math.min(220, Math.round((Math.max(remBudget, 10) * 60) / secPerCard)));
  const initialMaxCards = Math.max(10, Math.min(fullBudgetMaxCards, Math.round((Math.max(cardBudget, 6) * 60) / secPerCard)));

  const fullCardPlan = buildAutopilotPlan(data, autopilotBudget, now, { maxCards: fullBudgetMaxCards });
  const unscheduledPlanCards = fullCardPlan.cards.filter((c) => !scheduledDeckIds.has(c.deckId));
  const initialCards: SessionItem[] =
    cardBudget > 0 || steps.every((s) => s.kind !== 'cards')
      ? unscheduledPlanCards.slice(0, initialMaxCards).map(({ deckId, cardId }) => ({ deckId, cardId }))
      : [];
  let cardStep: Extract<DailyPlanStep, { kind: 'cards' }> | undefined;
  if (initialCards.length > 0 && (remBudget >= 3 || steps.length === 0)) {
    const est = Math.max(1, Math.min(Math.max(cardBudget, 5), estimateStudyMinutes(initialCards.length, data.reviews)));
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
    if (skillBlocks.length + scheduledSkillIds.size >= maxDistinctSkills) break;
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
  for (const hw of remainingDueHw) {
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
  if (cardStep && budget - usedMin >= 3 && unscheduledPlanCards.length > cardStep.cards.length) {
    const targetCardMin = cardStep.estMinutes + (budget - usedMin);
    const expandedCount = Math.min(unscheduledPlanCards.length, Math.max(cardStep.cards.length, Math.round((targetCardMin * 60) / secPerCard)));
    if (expandedCount > cardStep.cards.length) {
      const expandedCards: SessionItem[] = unscheduledPlanCards.slice(0, expandedCount).map(({ deckId, cardId }) => ({ deckId, cardId }));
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
    const alreadyPicked = new Set<string>();
    for (const s of steps) {
      if (s.kind === 'cards') {
        for (const c of s.cards) alreadyPicked.add(`${c.deckId}:${c.cardId}`);
      }
    }
    const horizon = now + 3 * DAY;
    const extras: { deckId: string; cardId: string; rank: number }[] = [];
    for (const deck of data.decks) {
      if (deck.archived || scheduledDeckIds.has(deck.id)) continue;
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
