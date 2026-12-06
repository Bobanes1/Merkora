/**
 * Isolated State Store for Keyflow Studio (`localStorage`: `keyflow.v1`).
 * Completely independent from Merkora core stores.
 */
import { useEffect, useState } from 'react';
import type { KeyboardLayoutId } from './keyflowEngine';

export type KeyStatEntry = { hits: number; miss: number };

export type KeyflowRunEntry = {
  at: number;
  wpm: number;
  accuracyPct: number;
  chars: number;
};

export type KeyflowSettings = {
  layout: KeyboardLayoutId;
  soundOn: boolean;
  showFingerColors: boolean;
};

export type KeyflowPracticeLog = {
  lastDate: string;
  streakDays: number;
  totalChars: number;
  totalRuns: number;
};

export type KeyflowState = {
  settings: KeyflowSettings;
  lessonStars: Record<string, number>;
  bestWpm: number;
  history: KeyflowRunEntry[];
  keyStats: Record<string, KeyStatEntry>;
  practiceLog: KeyflowPracticeLog;
};

const STORAGE_KEY = 'keyflow.v1';

const DEFAULT_STATE: KeyflowState = {
  settings: {
    layout: 'qwertz',
    soundOn: false,
    showFingerColors: true,
  },
  lessonStars: {},
  bestWpm: 0,
  history: [],
  keyStats: {},
  practiceLog: { lastDate: '', streakDays: 0, totalChars: 0, totalRuns: 0 },
};

const listeners = new Set<() => void>();
let memState: KeyflowState = readInitial();

function readInitial(): KeyflowState {
  try {
    if (typeof localStorage === 'undefined') return structuredClone(DEFAULT_STATE);
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_STATE);
    return {
      settings: { ...DEFAULT_STATE.settings, ...(raw.settings ?? {}) },
      lessonStars: { ...(raw.lessonStars ?? {}) },
      bestWpm: typeof raw.bestWpm === 'number' ? raw.bestWpm : 0,
      history: Array.isArray(raw.history) ? raw.history.slice(0, 20) : [],
      keyStats: raw.keyStats && typeof raw.keyStats === 'object' ? { ...raw.keyStats } : {},
      practiceLog:
        raw.practiceLog && typeof raw.practiceLog === 'object'
          ? { ...DEFAULT_STATE.practiceLog, ...raw.practiceLog }
          : { ...DEFAULT_STATE.practiceLog },
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function commit(next: KeyflowState) {
  memState = next;
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  listeners.forEach((fn) => fn());
}

export function useKeyflowStore(): KeyflowState {
  const [snap, setSnap] = useState<KeyflowState>(memState);
  useEffect(() => {
    const fn = () => setSnap(memState);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return snap;
}

export function updateKeyflowSettings(patch: Partial<KeyflowSettings>) {
  commit({ ...memState, settings: { ...memState.settings, ...patch } });
}

function nextPracticeLog(charsAdded: number): KeyflowPracticeLog {
  const today = new Date().toISOString().slice(0, 10);
  const prev = memState.practiceLog;
  let streakDays = prev.streakDays;
  if (prev.lastDate !== today) {
    const yest = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    streakDays = prev.lastDate === yest ? prev.streakDays + 1 : 1;
  }
  return {
    lastDate: today,
    streakDays,
    totalChars: prev.totalChars + Math.max(0, charsAdded),
    totalRuns: prev.totalRuns + 1,
  };
}

export function recordKeyflowLesson(lessonId: string, stars: number) {
  const prev = memState.lessonStars[lessonId] ?? 0;
  if (stars <= prev) return;
  commit({
    ...memState,
    lessonStars: { ...memState.lessonStars, [lessonId]: stars },
  });
}

export function recordKeyflowRun(
  wpm: number,
  accuracyPct: number,
  chars: number,
  keyTallies: Record<string, KeyStatEntry>,
) {
  const mergedKeys: Record<string, KeyStatEntry> = { ...memState.keyStats };
  for (const [ch, t] of Object.entries(keyTallies)) {
    const cur = mergedKeys[ch] ?? { hits: 0, miss: 0 };
    mergedKeys[ch] = { hits: cur.hits + t.hits, miss: cur.miss + t.miss };
  }
  const entry: KeyflowRunEntry = { at: Date.now(), wpm, accuracyPct, chars };
  commit({
    ...memState,
    bestWpm: Math.max(memState.bestWpm, wpm),
    history: [entry, ...memState.history].slice(0, 20),
    keyStats: mergedKeys,
    practiceLog: nextPracticeLog(chars),
  });
}
