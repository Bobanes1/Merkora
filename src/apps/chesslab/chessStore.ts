/**
 * Isolated State Store for ChessLab (`localStorage`: `chesslab.v1`).
 * Completely independent from Merkora core stores.
 */
import { useEffect, useState } from 'react';
import type { Color } from './chessEngine';

export type BoardTheme = 'classic' | 'slate' | 'emerald';

export type ChessSettings = {
  boardTheme: BoardTheme;
  showCoords: boolean;
  aiLevel: 1 | 2 | 3;
  playAs: Color;
};

export type ChessPracticeLog = {
  lastDate: string;
  streakDays: number;
  puzzlesSolved: number;
  gamesPlayed: number;
};

export type ChessState = {
  settings: ChessSettings;
  lessonStars: Record<string, number>;
  solvedPuzzles: Record<string, boolean>;
  openingMastery: Record<string, boolean>;
  puzzleRating: number;
  practiceLog: ChessPracticeLog;
};

const STORAGE_KEY = 'chesslab.v1';

const DEFAULT_STATE: ChessState = {
  settings: {
    boardTheme: 'classic',
    showCoords: true,
    aiLevel: 2,
    playAs: 'w',
  },
  lessonStars: {},
  solvedPuzzles: {},
  openingMastery: {},
  puzzleRating: 800,
  practiceLog: { lastDate: '', streakDays: 0, puzzlesSolved: 0, gamesPlayed: 0 },
};

const listeners = new Set<() => void>();
let memState: ChessState = readInitial();

function readInitial(): ChessState {
  try {
    if (typeof localStorage === 'undefined') return structuredClone(DEFAULT_STATE);
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_STATE);
    return {
      settings: { ...DEFAULT_STATE.settings, ...(raw.settings ?? {}) },
      lessonStars: { ...(raw.lessonStars ?? {}) },
      solvedPuzzles: { ...(raw.solvedPuzzles ?? {}) },
      openingMastery: { ...(raw.openingMastery ?? {}) },
      puzzleRating: typeof raw.puzzleRating === 'number' ? raw.puzzleRating : 800,
      practiceLog:
        raw.practiceLog && typeof raw.practiceLog === 'object'
          ? { ...DEFAULT_STATE.practiceLog, ...raw.practiceLog }
          : { ...DEFAULT_STATE.practiceLog },
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function commit(next: ChessState) {
  memState = next;
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  listeners.forEach((fn) => fn());
}

export function useChessStore(): ChessState {
  const [snap, setSnap] = useState<ChessState>(memState);
  useEffect(() => {
    const fn = () => setSnap(memState);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return snap;
}

export function updateChessSettings(patch: Partial<ChessSettings>) {
  commit({ ...memState, settings: { ...memState.settings, ...patch } });
}

function bumpStreak(prev: ChessPracticeLog): ChessPracticeLog {
  const today = new Date().toISOString().slice(0, 10);
  let streakDays = prev.streakDays;
  if (prev.lastDate !== today) {
    const yest = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    streakDays = prev.lastDate === yest ? prev.streakDays + 1 : 1;
  }
  return { ...prev, lastDate: today, streakDays };
}

export function recordChessLesson(lessonId: string, stars: number) {
  const prev = memState.lessonStars[lessonId] ?? 0;
  commit({
    ...memState,
    lessonStars: { ...memState.lessonStars, [lessonId]: Math.max(prev, stars) },
    practiceLog: bumpStreak(memState.practiceLog),
  });
}

export function recordChessPuzzle(puzzleId: string, solvedFirstTry: boolean, ratingDelta: number) {
  const log = bumpStreak(memState.practiceLog);
  commit({
    ...memState,
    solvedPuzzles: { ...memState.solvedPuzzles, [puzzleId]: true },
    puzzleRating: Math.max(400, Math.min(2400, memState.puzzleRating + (solvedFirstTry ? ratingDelta : 4))),
    practiceLog: { ...log, puzzlesSolved: log.puzzlesSolved + 1 },
  });
}

export function recordChessOpening(openingId: string) {
  const log = bumpStreak(memState.practiceLog);
  commit({
    ...memState,
    openingMastery: { ...memState.openingMastery, [openingId]: true },
    practiceLog: log,
  });
}

export function recordChessGamePlayed() {
  const log = bumpStreak(memState.practiceLog);
  commit({
    ...memState,
    practiceLog: { ...log, gamesPlayed: log.gamesPlayed + 1 },
  });
}
