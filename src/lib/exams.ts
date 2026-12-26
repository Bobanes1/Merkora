/** Exam dates: countdown, readiness, daily plan and scheduling that never pushes a card past the exam. */
import { levelOf, type Srs } from './srs';
import { nextLesson, skillProgress, type Skill } from './skills';
import { masteryPercent } from './stats';
import type { Card, Data, Deck, Exam } from './store';
import { DAY, dayKey, startOfDay } from './util';

const MIN = 60_000;

/** Exam moment (without a time: 9:00). */
export function examAt(e: Pick<Exam, 'date' | 'time'>): number {
  const [y, m, d] = e.date.split('-').map(Number);
  const [hh, mm] = (e.time || '09:00').split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0).getTime();
}
/** End of the exam day – until then an exam counts as upcoming. */
const examDayEnd = (e: Exam) => startOfDay(examAt(e)) + DAY;

export const upcomingExams = (data: Pick<Data, 'exams'>, now = Date.now()) =>
  (data.exams ?? []).filter((e) => examDayEnd(e) > now).sort((a, b) => examAt(a) - examAt(b));
export const pastExams = (data: Pick<Data, 'exams'>, now = Date.now()) =>
  (data.exams ?? []).filter((e) => examDayEnd(e) <= now).sort((a, b) => examAt(b) - examAt(a));

/** Does the exam cover this deck – picked on its own, or as part of a whole course / folder (also decks added later)? */
export const examCovers = (e: Pick<Exam, 'deckIds' | 'courseIds' | 'folderIds'>, deck: Pick<Deck, 'id' | 'courseId' | 'folderId'>) =>
  e.deckIds.includes(deck.id) || !!e.courseIds?.includes(deck.courseId) || (!!deck.folderId && !!e.folderIds?.includes(deck.folderId));

export function examsForDeck(data: Pick<Data, 'exams' | 'decks'>, deckId: string, now = Date.now()) {
  const deck = data.decks.find((d) => d.id === deckId);
  if (deck?.archived) return [];
  return upcomingExams(data, now).filter((e) => (deck ? examCovers(e, deck) : e.deckIds.includes(deckId)));
}
export const nextExamForDeck = (data: Pick<Data, 'exams' | 'decks'>, deckId: string, now = Date.now()) => examsForDeck(data, deckId, now)[0];

/** Moment of the next exam of this deck that is still ahead (for scheduling), or undefined. */
export function nextExamAt(data: Pick<Data, 'exams' | 'decks'>, deckId: string, now = Date.now()): number | undefined {
  const e = examsForDeck(data, deckId, now).find((x) => examAt(x) > now);
  return e ? examAt(e) : undefined;
}

/**
 * Keeps the next review before the exam: a card whose due date would fall after "exam − 1 day"
 * is pulled to that moment (at least 10 minutes from now). The interval stays, so after the exam
 * the normal rhythm continues.
 */
export function capForExam(s: Srs, exam: number | undefined, now = Date.now()): Srs {
  if (!exam || exam <= now) return s;
  const latest = Math.max(now + 10 * MIN, exam - DAY);
  return s.due > latest ? { ...s, due: latest } : s;
}

export const examDecks = (data: Pick<Data, 'decks'>, e: Exam): Deck[] =>
  data.decks.filter((d) => !d.archived && examCovers(e, d));
export const examCards = (data: Pick<Data, 'decks'>, e: Exam): Card[] =>
  examDecks(data, e).flatMap((d) => d.cards.filter((c) => !c.suspended));

/** Whole days until the exam day (0 = today). */
export const daysUntil = (e: Exam, now = Date.now()) => Math.round((startOfDay(examAt(e)) - startOfDay(now)) / DAY);

export function countdownText(e: Exam, now = Date.now()) {
  const n = daysUntil(e, now);
  if (n < 0) return n === -1 ? 'gestern' : `vor ${-n} Tagen`;
  if (n === 0) return 'heute';
  if (n === 1) return 'morgen';
  if (n < 30) return `in ${n} Tagen`;
  const w = Math.round(n / 7);
  return n < 60 ? `in ${w} Wochen` : `in ${Math.round(n / 30)} Monaten`;
}

export function readiness(data: Pick<Data, 'decks'>, e: Exam) {
  const cards = examCards(data, e);
  const open = cards.filter((c) => levelOf(c.srs) !== 'mastered');
  return { percent: masteryPercent(cards), total: cards.length, open: open.length, fresh: cards.filter((c) => !c.srs.last).length };
}

/** Cards to work on today so that every not-yet-mastered card is seen before the exam. */
export function dailyPlan(data: Pick<Data, 'decks' | 'reviews'>, e: Exam, now = Date.now()) {
  const cards = examCards(data, e);
  const ids = new Set(cards.map((c) => c.id));
  const today = dayKey(now);
  const doneToday = new Set(data.reviews.filter((r) => ids.has(r.cardId) && dayKey(r.at) === today).map((r) => r.cardId)).size;
  const open = cards.filter((c) => levelOf(c.srs) !== 'mastered').length;
  // already learned cards that are due now; new cards are spread over the days until the exam
  const due = cards.filter((c) => c.srs.last && c.srs.due <= now).length;
  const days = Math.max(1, daysUntil(e, now));
  const target = Math.max(due, Math.ceil((open + doneToday) / days));
  return { target, doneToday, left: Math.max(0, target - doneToday), due };
}

// ---------- calendar file (.ics) ----------
const icsEscape = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const pad = (n: number) => String(n).padStart(2, '0');
const icsDate = (t: number) => {
  const d = new Date(t);
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
};

export function toIcs(exams: Exam[], decks: Deck[]): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Merkora//Pruefungskalender//DE', 'CALSCALE:GREGORIAN'];
  for (const e of exams) {
    const names = decks.filter((d) => !d.archived && examCovers(e, d)).map((d) => d.name);
    const desc = [names.length ? `Decks: ${names.join(', ')}` : '', e.note ?? ''].filter(Boolean).join('\n');
    lines.push('BEGIN:VEVENT', `UID:${e.id}@merkora`, `DTSTAMP:${icsDate(Date.now())}`);
    if (e.time) {
      lines.push(`DTSTART:${icsDate(examAt(e))}`, `DTEND:${icsDate(examAt(e) + 2 * 60 * MIN)}`);
    } else {
      const d = e.date.replace(/-/g, '');
      const next = new Date(examAt(e) + DAY);
      lines.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next.getFullYear()}${pad(next.getMonth() + 1)}${pad(next.getDate())}`);
    }
    lines.push(`SUMMARY:${icsEscape(`Prüfung: ${e.title}`)}`);
    if (desc) lines.push(`DESCRIPTION:${icsEscape(desc)}`);
    lines.push('BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(`Morgen: ${e.title}`)}`, 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

// ---------- forecast: when will all cards of an exam sit? ----------
/** Reviews a card still needs, by level (rough values from the scheduler's steps). */
const WORK = { new: 4, learning: 3, familiar: 2, mastered: 0 } as const;
const WINDOW = 14;

export type Forecast =
  | { kind: 'done' }
  | { kind: 'none' }
  | { kind: 'ok' | 'late'; at: number; perDay: number; needPerDay: number };

/**
 * Rough forecast from the recent pace: reviews of the exam's cards per day (last 14 days, or since the first
 * study day if that is more recent) against the reviews still needed. "late" when it ends after the exam.
 */
export function examForecast(
  cards: (Pick<Card, 'id' | 'srs'> & { suspended?: boolean })[],
  reviews: { cardId: string; at: number }[],
  examTime: number,
  now = Date.now(),
): Forecast {
  const activeCards = cards.filter((c) => !c.suspended);
  const work = activeCards.reduce((a, c) => a + WORK[levelOf(c.srs)], 0);
  if (!work) return { kind: 'done' };
  const ids = new Set(activeCards.map((c) => c.id));
  const from = startOfDay(now) - (WINDOW - 1) * DAY;
  const recent = reviews.filter((r) => ids.has(r.cardId) && r.at >= from && r.at <= now);
  if (!recent.length) return { kind: 'none' };
  const first = startOfDay(Math.min(...recent.map((r) => r.at)));
  const days = Math.max(1, Math.round((startOfDay(now) - first) / DAY) + 1);
  const perDay = recent.length / days;
  const at = startOfDay(now) + Math.ceil(work / perDay) * DAY;
  const left = Math.max(1, Math.round((startOfDay(examTime) - startOfDay(now)) / DAY));
  return { kind: at <= startOfDay(examTime) ? 'ok' : 'late', at, perDay: Math.round(perDay * 10) / 10, needPerDay: Math.ceil(work / left) };
}

/** The forecast as one sentence. */
export function forecastText(f: Forecast): string {
  const date = (t: number) => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
  if (f.kind === 'done') return 'Alle Karten sitzen schon.';
  if (f.kind === 'none') return 'Lerne ein paar Tage, dann zeigt Merkora hier eine Prognose.';
  if (f.kind === 'ok') return `Wenn du so weiterlernst wie bisher, kannst du alle Karten etwa am ${date(f.at)} – rechtzeitig vor der Prüfung.`;
  const need = `${f.needPerDay} ${f.needPerDay === 1 ? 'Wiederholung' : 'Wiederholungen'}`;
  const now = f.perDay < 1 ? 'weniger als 1' : String(Math.round(f.perDay));
  return `Achtung: Wenn du so weiterlernst wie bisher, kannst du erst etwa am ${date(f.at)} alle Karten – das ist nach der Prüfung. Damit es reicht, lerne täglich etwa ${need} (bisher ${now} pro Tag).`;
}

/** The forecast in a few words, for the start page (the full sentence goes into the tooltip). */
export function forecastShort(f: Forecast): string {
  const date = (t: number) => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
  if (f.kind === 'done') return 'Alles sitzt';
  if (f.kind === 'none') return 'Noch keine Prognose';
  if (f.kind === 'ok') return `Im Plan · fertig ca. ${date(f.at)}`;
  return `Zu langsam · ca. ${f.needPerDay} Wdh./Tag nötig`;
}

// ---------- Exam Autopilot: backward planning with cards + skills + traffic light ----------

export function examSkills(data: { skills?: Skill[] }, e: Pick<Exam, 'skillIds'> & { id?: string }): Skill[] {
  const ids = new Set(e.skillIds ?? []);
  const examId = e.id;
  if (!ids.size && !examId) return [];
  return (data.skills ?? []).filter((sk) => ids.has(sk.id) || (!!examId && sk.examId === examId));
}

export type ExamAutopilotStatus = 'green' | 'yellow' | 'red';

export type ExamMilestone = {
  label: string;
  date: number;
  summary: string;
};

export type ExamAutopilot = {
  daysLeft: number;
  cardsOpen: number;
  cardsTotal: number;
  cardsPerDay: number;
  cardsLeftToday: number;
  cardsDoneToday: number;
  skills: Skill[];
  skillLessonsOpen: number;
  skillLessonsTotal: number;
  skillLessonsPerDay: number;
  nextSkillLesson: { skill: Skill; stageTitle: string; lessonTitle: string } | null;
  percentReady: number;
  status: ExamAutopilotStatus;
  statusLabel: string;
  milestones: ExamMilestone[];
};

const STATUS_LABEL: Record<ExamAutopilotStatus, string> = {
  green: 'Im Plan',
  yellow: 'Tempo erhöhen',
  red: 'Rückstand',
};

/**
 * Combines deck readiness, open skill lessons, recent review pace, and days remaining
 * into an actionable traffic-light assessment and backward study milestones.
 */
export function buildExamAutopilot(
  data: Pick<Data, 'decks' | 'reviews'> & { skills?: Skill[] },
  e: Exam,
  now = Date.now(),
): ExamAutopilot {
  const daysLeft = Math.max(0, daysUntil(e, now));
  const span = Math.max(1, daysLeft);
  const r = readiness(data, e);
  const plan = dailyPlan(data, e, now);
  const forecast = examForecast(examCards(data, e), data.reviews, examAt(e), now);
  const skills = examSkills(data, e);

  let skillLessonsOpen = 0;
  let skillLessonsTotal = 0;
  let skillDone = 0;
  let nextSkillLesson: ExamAutopilot['nextSkillLesson'] = null;

  for (const sk of skills) {
    const p = skillProgress(sk);
    skillLessonsTotal += p.total;
    skillDone += p.done;
    skillLessonsOpen += Math.max(0, p.total - p.done);
    if (!nextSkillLesson) {
      const nxt = nextLesson(sk);
      if (nxt) {
        nextSkillLesson = { skill: sk, stageTitle: nxt.stage.name, lessonTitle: nxt.lesson.title };
      }
    }
  }

  const cardsPerDay = r.open > 0 || plan.doneToday > 0 ? Math.max(plan.due, Math.ceil((r.open + plan.doneToday) / span)) : 0;
  const skillLessonsPerDay = skillLessonsOpen > 0 ? Math.ceil(skillLessonsOpen / span) : 0;

  const totalUnits = r.total + skillLessonsTotal;
  const doneUnits = Math.max(0, r.total - r.open) + skillDone;
  const percentReady =
    r.total > 0 && skillLessonsTotal === 0
      ? r.percent
      : totalUnits > 0
        ? Math.round((doneUnits / totalUnits) * 100)
        : 0;

  const hasRemaining = r.open > 0 || skillLessonsOpen > 0;
  let status: ExamAutopilotStatus = 'green';
  if (hasRemaining) {
    const isRed =
      forecast.kind === 'late' ||
      cardsPerDay > 45 ||
      skillLessonsPerDay > 3 ||
      (daysLeft <= 2 && percentReady < 85) ||
      (daysLeft <= 5 && percentReady < 45);
    if (isRed) {
      status = 'red';
    } else if (
      plan.left > 0 ||
      skillLessonsPerDay >= 2 ||
      cardsPerDay >= 20 ||
      (daysLeft <= 7 && percentReady < 75)
    ) {
      status = 'yellow';
    }
  }

  const milestones: ExamMilestone[] = [];
  const todayStart = startOfDay(now);
  const examStart = startOfDay(examAt(e));

  if (daysLeft <= 1) {
    milestones.push({
      label: daysLeft === 0 ? 'Heute' : 'Morgen',
      date: examAt(e),
      summary: hasRemaining
        ? `Endspurt: ${r.open ? `${r.open} Karten` : ''}${r.open && skillLessonsOpen ? ' & ' : ''}${skillLessonsOpen ? `${skillLessonsOpen} Lektionen` : ''}`
        : 'Alles wiederholt – bereit für die Prüfung',
    });
  } else {
    const firstOffset = Math.max(1, Math.min(daysLeft - 1, Math.round(daysLeft * 0.55)));
    const reviewOffset = Math.max(1, daysLeft - Math.max(1, Math.floor(daysLeft * 0.2)));
    milestones.push({
      label: 'Stoff & Lektionen',
      date: todayStart + firstOffset * DAY,
      summary:
        skillLessonsOpen > 0
          ? `${skillLessonsOpen} Skill-${skillLessonsOpen === 1 ? 'Lektion' : 'Lektionen'}${r.open ? ` + ${r.open} offene Karten` : ''} abhaken`
          : r.open > 0
            ? `${r.open} offene Karten auf „Vertraut“ bringen`
            : 'Grundstoff abgeschlossen',
    });
    if (reviewOffset > firstOffset && reviewOffset < daysLeft) {
      milestones.push({
        label: 'Generalprobe',
        date: todayStart + reviewOffset * DAY,
        summary: 'Probeprüfung & schwache Karten festigen',
      });
    }
    milestones.push({
      label: 'Prüfungstag',
      date: examStart,
      summary: `${e.title} · locker wiederholen`,
    });
  }

  return {
    daysLeft,
    cardsOpen: r.open,
    cardsTotal: r.total,
    cardsPerDay,
    cardsLeftToday: plan.left,
    cardsDoneToday: plan.doneToday,
    skills,
    skillLessonsOpen,
    skillLessonsTotal,
    skillLessonsPerDay,
    nextSkillLesson,
    percentReady,
    status,
    statusLabel: STATUS_LABEL[status],
    milestones,
  };
}
