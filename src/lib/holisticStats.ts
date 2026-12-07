/**
 * Holistic activity, skills progress, and studio log aggregators for Merkora's Statistics page.
 * Pure & Node-safe (uses guarded localStorage access) – tested in scripts/test-srs.mts.
 */
import { skillProgress, skillStreak, weakLessons, type Skill } from './skills';
import type { Data } from './store';
import { dayKey } from './util';

export type StudioId = 'clavea' | 'sketchcraft' | 'keyflow' | 'chesslab';

export type StudioLogSummary = {
  id: StudioId;
  label: string;
  to: string;
  lastDate: string;
  streakDays: number;
  metricText: string;
  active: boolean;
};

type RawStudio = {
  id: StudioId;
  key: string;
  label: string;
  to: string;
  format: (log: Record<string, unknown>) => { metricText: string; hasActivity: boolean };
};

const STUDIOS: RawStudio[] = [
  {
    id: 'clavea',
    key: 'clavea.v1',
    label: 'Clavea Studio',
    to: '/clavea',
    format: (log) => {
      const mins = Math.round(Number(log.totalMinutes) || 0);
      return { metricText: mins > 0 ? `${mins} Min.` : 'Aktiv', hasActivity: mins > 0 };
    },
  },
  {
    id: 'sketchcraft',
    key: 'sketchcraft.v1',
    label: 'Sketchcraft',
    to: '/sketchcraft',
    format: (log) => {
      const strokes = Math.round(Number(log.totalStrokes) || 0);
      return { metricText: strokes > 0 ? `${strokes} Striche` : 'Aktiv', hasActivity: strokes > 0 };
    },
  },
  {
    id: 'keyflow',
    key: 'keyflow.v1',
    label: 'Keyflow',
    to: '/keyflow',
    format: (log) => {
      const runs = Math.round(Number(log.totalRuns) || 0);
      return { metricText: runs > 0 ? `${runs} Runden` : 'Aktiv', hasActivity: runs > 0 };
    },
  },
  {
    id: 'chesslab',
    key: 'chesslab.v1',
    label: 'ChessLab',
    to: '/chesslab',
    format: (log) => {
      const puzzles = Math.round(Number(log.puzzlesSolved) || 0);
      const games = Math.round(Number(log.gamesPlayed) || 0);
      const parts: string[] = [];
      if (puzzles > 0) parts.push(`${puzzles} Taktiken`);
      if (games > 0) parts.push(`${games} Partien`);
      return { metricText: parts.join(' · ') || 'Aktiv', hasActivity: puzzles > 0 || games > 0 };
    },
  },
];

/**
 * Safely reads practice logs across Clavea, Sketchcraft, Keyflow, and ChessLab.
 * Returns only studios that have recorded at least one activity or streak.
 */
export function readAllStudioLogs(storage?: Pick<Storage, 'getItem'>): StudioLogSummary[] {
  const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!store) return [];
  const out: StudioLogSummary[] = [];
  for (const s of STUDIOS) {
    try {
      const raw = store.getItem(s.key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as { practiceLog?: Record<string, unknown> } | null;
      const log = parsed?.practiceLog;
      if (!log || typeof log !== 'object') continue;
      const lastDate = typeof log.lastDate === 'string' ? log.lastDate : '';
      const streakDays = Math.max(0, Math.round(Number(log.streakDays) || 0));
      const { metricText, hasActivity } = s.format(log);
      const active = hasActivity || streakDays > 0 || Boolean(lastDate);
      if (!active) continue;
      out.push({
        id: s.id,
        label: s.label,
        to: s.to,
        lastDate,
        streakDays,
        metricText,
        active: true,
      });
    } catch {
      // Ignore malformed localStorage payloads
    }
  }
  return out;
}

export type DayActivity = {
  cards: number;
  skillTasks: number;
  xp: number;
  total: number;
};

/**
 * Combines flashcard reviews, Skill task completions (`skill.activity`), and daily XP
 * into a unified `YYYY-MM-DD -> DayActivity` lookup map for heatmaps and streaks.
 */
export function collectHolisticActivity(
  data: Pick<Data, 'reviews' | 'game'> & { skills?: Skill[] },
): Map<string, DayActivity> {
  const map = new Map<string, DayActivity>();
  const ensure = (k: string): DayActivity => {
    let cur = map.get(k);
    if (!cur) {
      cur = { cards: 0, skillTasks: 0, xp: 0, total: 0 };
      map.set(k, cur);
    }
    return cur;
  };

  for (const r of data.reviews) {
    const k = dayKey(r.at);
    const entry = ensure(k);
    entry.cards += 1;
    entry.total += 1;
  }

  for (const sk of data.skills ?? []) {
    for (const [k, count] of Object.entries(sk.activity ?? {})) {
      const n = Math.max(0, Math.round(Number(count) || 0));
      if (!n) continue;
      const entry = ensure(k);
      entry.skillTasks += n;
      entry.total += n;
    }
  }

  for (const [k, xp] of Object.entries(data.game.xpByDay ?? {})) {
    const n = Math.max(0, Math.round(Number(xp) || 0));
    if (!n) continue;
    ensure(k).xp = n;
  }

  return map;
}

export type SkillStatsItem = {
  id: string;
  title: string;
  done: number;
  total: number;
  share: number;
  streak: number;
  weakCount: number;
};

export type SkillStatsSummary = {
  totalSkills: number;
  masteredLessons: number;
  totalLessons: number;
  solvedTasks: number;
  bestStreak: number;
  items: SkillStatsItem[];
};

/** Summarizes progress, solved tasks, streaks, and weak lessons across all Skills. */
export function summarizeSkillsStats(skills: Skill[] = [], now = Date.now()): SkillStatsSummary {
  let masteredLessons = 0;
  let totalLessons = 0;
  let solvedTasks = 0;
  let bestStreak = 0;

  const items: SkillStatsItem[] = skills.map((sk) => {
    const prog = skillProgress(sk);
    const streak = skillStreak(sk, now);
    const weakCount = weakLessons(sk, 10).length;
    masteredLessons += prog.done;
    totalLessons += prog.total;
    bestStreak = Math.max(bestStreak, streak);
    for (const n of Object.values(sk.activity ?? {})) {
      solvedTasks += Math.max(0, Math.round(Number(n) || 0));
    }
    return {
      id: sk.id,
      title: sk.title,
      done: prog.done,
      total: prog.total,
      share: prog.share,
      streak,
      weakCount,
    };
  });

  return {
    totalSkills: skills.length,
    masteredLessons,
    totalLessons,
    solvedTasks,
    bestStreak,
    items: items.sort((a, b) => b.streak - a.streak || b.share - a.share),
  };
}
