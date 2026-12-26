/**
 * 100% offline "Heute zählt" Study Autopilot planner.
 * Combines exam urgency, FSRS forgetting risk R(t_exam), leeches, closed-loop exam retest boosts,
 * open skill lessons, and time-of-day strengths into one focused 15 / 30 / 60 minute session.
 * Pure – tested in scripts/test-srs.mts.
 */
import { timeOfDayStats } from './appExtras';
import { isLeech } from './cardLinks';
import { estimateSecondsPerCard, estimateStudyMinutes } from './deckTools';
import { countdownText, examAt, examDecks, upcomingExams } from './exams';
import { cardRetrievability } from './interference';
import { DEFAULT_NEW_PER_DAY, pickDue } from './newCards';
import { nextLesson, skillProgress } from './skills';
import { levelOf } from './srs';
import type { Card, Data, Deck, Exam } from './store';
import { DAY } from './util';

export type AutopilotBudget = 15 | 30 | 60;

export type AutopilotCardItem = {
  deckId: string;
  cardId: string;
  reason: 'exam' | 'retest' | 'leech' | 'due';
  priority: number;
};

export type AutopilotPlan = {
  budget: AutopilotBudget;
  cards: AutopilotCardItem[];
  counts: { exam: number; retest: number; leech: number; due: number };
  examMix?: { examId: string; title: string; cards: number; daysLeft: number }[];
  nextSkill?: { skillId: string; title: string; lessonTitle: string; pct: number };
  feynmanDeck?: { deckId: string; deckName: string; url: string };
  headline: string;
  rationale: string;
  timeHint?: string;
  estMinutes: number;
};

function cardPriority(card: Card, _deck: Deck, isExamDeck: boolean, examTimestamp: number | null, now: number): { reason: AutopilotCardItem['reason']; priority: number } {
  const isDue = card.srs.due <= now;
  const leech = isLeech(card);
  const recentRetest = !!card.retestBoostAt && now - card.retestBoostAt < 7 * DAY;
  const rNow = cardRetrievability(card, now);
  const rTarget = examTimestamp ? cardRetrievability(card, examTimestamp) : rNow;

  if (recentRetest) return { reason: 'retest', priority: 100 + (1 - rNow) * 40 };
  if (isExamDeck && examTimestamp) {
    const daysLeft = Math.max(1, (examTimestamp - now) / DAY);
    const urgency = Math.min(40, 120 / daysLeft);
    return { reason: 'exam', priority: 70 + urgency + (1 - rTarget) * 50 + (isDue ? 15 : 0) };
  }
  if (leech) return { reason: 'leech', priority: 60 + card.srs.lapses * 4 + (isDue ? 20 : 0) };
  return { reason: 'due', priority: (isDue ? 45 : 10) + (1 - rNow) * 35 };
}

/**
 * Builds a balanced, zero-API-cost study plan for `budget` minutes (15, 30 or 60).
 */
export function buildAutopilotPlan(
  data: Data,
  budget: AutopilotBudget = 30,
  now = Date.now(),
  opts?: { maxCards?: number },
): AutopilotPlan {
  const activeDecks = data.decks.filter((d) => !d.archived && d.cards.some((c) => !c.suspended));
  const exams = upcomingExams(data, now);
  const nextExam = exams[0];

  type ExamInfo = {
    exam: Exam;
    examTime: number;
    daysLeft: number;
    deckIds: Set<string>;
    openWork: number;
    weight: number;
  };

  // Analyze ALL upcoming parallel exams and compute each exam's proportional workload (openWork / daysLeft)
  const examInfos: ExamInfo[] = exams.map((ex) => {
    const examTime = examAt(ex);
    const daysLeft = Math.max(1, (examTime - now) / DAY);
    const decks = examDecks(data, ex);
    const deckIds = new Set(decks.map((d) => d.id));
    let openWork = 0;
    for (const d of decks) {
      for (const c of d.cards) {
        if (c.suspended) continue;
        if (levelOf(c.srs) !== 'mastered' || cardRetrievability(c, examTime) < 0.8) {
          openWork++;
        }
      }
    }
    const weight = openWork > 0 ? openWork / daysLeft : 0;
    return { exam: ex, examTime, daysLeft, deckIds, openWork, weight };
  });

  const deckToExams = new Map<string, ExamInfo[]>();
  for (const info of examInfos) {
    for (const dId of info.deckIds) {
      const list = deckToExams.get(dId);
      if (list) list.push(info);
      else deckToExams.set(dId, [info]);
    }
  }

  // Scale card count with the learner's real review cadence (4–25 s/card, default 10 s)
  const secPerCard = estimateSecondsPerCard(data.reviews);
  const defaultCap = Math.max(
    budget === 15 ? 20 : budget === 30 ? 40 : 75,
    Math.min(budget === 15 ? 60 : budget === 30 ? 120 : 200, Math.round((budget * 60) / secPerCard)),
  );
  const cardCap = opts?.maxCards !== undefined ? Math.max(1, Math.round(opts.maxCards)) : defaultCap;

  type CandidateItem = AutopilotCardItem & { examId?: string };
  const retestItems: CandidateItem[] = [];
  const examItemsByExamId = new Map<string, CandidateItem[]>();
  const otherItems: CandidateItem[] = [];
  const defaultNew = data.settings.newPerDay ?? DEFAULT_NEW_PER_DAY;

  for (const deck of activeDecks) {
    const dueSet = new Set(pickDue(deck.cards, now, deck.newPerDay ?? defaultNew).map((c) => c.id));
    const linkedExams = deckToExams.get(deck.id) ?? [];
    const isExamDeck = linkedExams.length > 0;
    // Exams are sorted soonest-first, so linkedExams[0] is the most urgent exam covering this deck
    const primaryExam = linkedExams[0] ?? null;
    const deckExamTime = primaryExam ? primaryExam.examTime : null;

    for (const card of deck.cards) {
      if (card.suspended) continue;
      const include =
        dueSet.has(card.id) ||
        (!!card.retestBoostAt && now - card.retestBoostAt < 7 * DAY) ||
        (isExamDeck && deckExamTime !== null && cardRetrievability(card, deckExamTime) < 0.8) ||
        (isLeech(card) && cardRetrievability(card, now) < 0.78);
      if (!include) continue;
      const { reason, priority } = cardPriority(card, deck, isExamDeck, deckExamTime, now);
      const item: CandidateItem = {
        deckId: deck.id,
        cardId: card.id,
        reason,
        priority,
        ...(reason === 'exam' && primaryExam ? { examId: primaryExam.exam.id } : {}),
      };
      if (reason === 'retest') {
        retestItems.push(item);
      } else if (reason === 'exam' && primaryExam) {
        const bucket = examItemsByExamId.get(primaryExam.exam.id);
        if (bucket) bucket.push(item);
        else examItemsByExamId.set(primaryExam.exam.id, [item]);
      } else {
        otherItems.push(item);
      }
    }
  }

  retestItems.sort((a, b) => b.priority - a.priority);
  otherItems.sort((a, b) => b.priority - a.priority);
  for (const list of examItemsByExamId.values()) list.sort((a, b) => b.priority - a.priority);

  // 1) Closed-loop retest boosts come first
  const picked: CandidateItem[] = retestItems.slice(0, cardCap);

  // 2) Distribute remaining exam budget proportionally (openWork / daysLeft) across ALL upcoming parallel exams
  const examPickedCounts = new Map<string, number>();
  let examBudget = Math.max(0, cardCap - picked.length);
  if (examBudget > 0 && examItemsByExamId.size > 0) {
    const activeExamStates = examInfos
      .filter((info) => (examItemsByExamId.get(info.exam.id)?.length ?? 0) > 0)
      .map((info) => ({
        info,
        items: examItemsByExamId.get(info.exam.id)!,
        cursor: 0,
        weight: info.weight > 0 ? info.weight : (examItemsByExamId.get(info.exam.id)!.length / info.daysLeft),
      }));

    // Ensure every parallel exam gets at least 1 card when budget allows
    if (examBudget >= activeExamStates.length) {
      for (const st of activeExamStates) {
        if (st.cursor < st.items.length && examBudget > 0) {
          picked.push(st.items[st.cursor++]);
          examBudget--;
        }
      }
    }

    // Water-filling proportional allocation by (openWork / daysLeft)
    while (examBudget > 0) {
      const eligible = activeExamStates.filter((st) => st.cursor < st.items.length);
      if (!eligible.length) break;
      const totalWeight = eligible.reduce((s, st) => s + st.weight, 0);
      const exactShares = eligible.map((st) => ({
        st,
        exact: totalWeight > 0 ? (examBudget * st.weight) / totalWeight : examBudget / eligible.length,
      }));
      const alloc = exactShares.map((x) => ({
        st: x.st,
        take: Math.min(x.st.items.length - x.st.cursor, Math.floor(x.exact)),
        frac: x.exact - Math.floor(x.exact),
      }));
      let taken = 0;
      for (const a of alloc) {
        for (let k = 0; k < a.take; k++) {
          picked.push(a.st.items[a.st.cursor++]);
          taken++;
        }
      }
      examBudget -= taken;
      if (examBudget <= 0) break;

      // Distribute rounding remainder to exams with largest fractional part
      alloc.sort((a, b) => b.frac - a.frac || b.st.weight - a.st.weight);
      let progress = taken > 0;
      for (const a of alloc) {
        if (examBudget <= 0) break;
        if (a.st.cursor < a.st.items.length) {
          picked.push(a.st.items[a.st.cursor++]);
          examBudget--;
          progress = true;
        }
      }
      if (!progress) break;
    }

    for (const st of activeExamStates) {
      if (st.cursor > 0) examPickedCounts.set(st.info.exam.id, st.cursor);
    }
  }

  // 3) Fill remaining budget with leeches & due cards
  if (picked.length < cardCap) {
    picked.push(...otherItems.slice(0, cardCap - picked.length));
  }

  picked.sort((a, b) => b.priority - a.priority);
  const pickedClean: AutopilotCardItem[] = picked.map(({ deckId, cardId, reason, priority }) => ({
    deckId,
    cardId,
    reason,
    priority,
  }));

  const counts = { exam: 0, retest: 0, leech: 0, due: 0 };
  for (const item of pickedClean) counts[item.reason]++;

  const examMix = examInfos
    .map((info) => ({
      examId: info.exam.id,
      title: info.exam.title,
      cards: examPickedCounts.get(info.exam.id) ?? 0,
      daysLeft: Math.round(info.daysLeft),
    }))
    .filter((x) => x.cards > 0);

  // Pick next active skill lesson if any exists
  const activeSkill = [...(data.skills ?? [])]
    .filter((s) => s.status === 'active')
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  const nl = activeSkill ? nextLesson(activeSkill) : null;
  const nextSkill =
    activeSkill && nl
      ? {
          skillId: activeSkill.id,
          title: activeSkill.title,
          lessonTitle: nl.lesson.title,
          pct: Math.round(skillProgress(activeSkill).share * 100),
        }
      : undefined;

  // Recommend a Feynman explanation deck (preferring highest-workload exam deck or most-lapsed active deck)
  const heaviestExam = [...examInfos].sort((a, b) => b.weight - a.weight || a.examTime - b.examTime)[0];
  const feynmanTarget =
    (heaviestExam && activeDecks.find((d) => heaviestExam.deckIds.has(d.id))) ||
    activeDecks.find((d) => deckToExams.has(d.id)) ||
    [...activeDecks].sort((a, b) => b.cards.filter(isLeech).length - a.cards.filter(isLeech).length)[0];
  let feynmanDeck: AutopilotPlan['feynmanDeck'];
  if (feynmanTarget) {
    const course = data.courses.find((c) => c.id === feynmanTarget.courseId);
    const ws = course ? data.workspaces.find((w) => w.id === course.workspaceId) : undefined;
    const url = ws && course ? `/library/${ws.slug}/${course.slug}/${feynmanTarget.slug}?tab=feynman` : '/library';
    feynmanDeck = { deckId: feynmanTarget.id, deckName: feynmanTarget.name, url };
  }

  // Time-of-day strength hint from user's real review history
  const tod = timeOfDayStats(data.reviews).filter((x) => x.total >= 8 && x.percent !== null);
  const bestTod = tod.length ? [...tod].sort((a, b) => (b.percent ?? 0) - (a.percent ?? 0))[0] : null;
  const timeHint = bestTod ? `Deine stärkste Lernzeit: ${bestTod.label} (${bestTod.percent} % richtig)` : undefined;

  // Human-readable headline & rationale
  let headline = 'Heute zählt: dein fokussierter Lern-Mix';
  const parts: string[] = [];
  if (nextExam) {
    const parallelExtras = examMix.filter((x) => x.examId !== nextExam.id).length;
    headline =
      parallelExtras > 0
        ? `Fokus auf „${nextExam.title}“ (${countdownText(nextExam, now)}) + ${parallelExtras} weitere ${parallelExtras === 1 ? 'Prüfung' : 'Prüfungen'}`
        : `Fokus auf „${nextExam.title}“ (${countdownText(nextExam, now)})`;
    if (counts.exam > 0) parts.push(`${counts.exam} Prüfungs-Karten`);
  }
  if (counts.retest > 0) parts.push(`${counts.retest} aus letzter Probeprüfung`);
  if (counts.leech > 0) parts.push(`${counts.leech} Problemkarten`);
  if (counts.due > 0) parts.push(`${counts.due} fällige Wiederholungen`);
  if (nextSkill) parts.push(`1 Skill-Lektion`);

  const rationale = parts.length
    ? parts.join(' · ')
    : 'Alles aktuell im grünen Bereich – ideal für eine kurze Feynman-Erklärung oder neue Karten.';

  const cardMin = pickedClean.length ? estimateStudyMinutes(pickedClean.length, data.reviews) : 0;
  const estMinutes = Math.min(budget, cardMin + (nextSkill ? 6 : 0));

  return {
    budget,
    cards: pickedClean,
    counts,
    ...(examMix.length ? { examMix } : {}),
    nextSkill,
    feynmanDeck,
    headline,
    rationale,
    timeHint,
    estMinutes,
  };
}
