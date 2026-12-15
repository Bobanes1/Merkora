import { useEffect, useRef } from 'react';
import { pomodoro } from './pomodoro';
import { addStudyMinutes, type Data } from './store';
import { dayKey } from './util';

const IDLE_LIMIT_MS = 90_000;
const TICK_MS = 5_000;
const MAX_TICK_MS = 30_000;
const PERIODIC_FLUSH_MS = 10_000;
const MIN_FLUSH_MS = 1_000;
const FIRST_CARD_MS = 8_000;
const MIN_REVIEW_GAP_MS = 3_000;

/**
 * Pure active-time delta calculation between two ticks.
 * Only counts time while the tab is visible, Pomodoro is not already counting study time,
 * and the user interacted within the idle window.
 */
export function accumulateActiveMs(
  prevTickMs: number,
  nowMs: number,
  lastActivityMs: number,
  visible: boolean,
  pomodoroStudying: boolean,
  idleLimitMs = IDLE_LIMIT_MS,
): number {
  if (!visible || pomodoroStudying || nowMs <= prevTickMs) return 0;
  const activeEnd = Math.min(nowMs, lastActivityMs + idleLimitMs);
  if (activeEnd <= prevTickMs) return 0;
  return Math.max(0, Math.min(activeEnd - prevTickMs, MAX_TICK_MS));
}

let activeSessions = 0;
let pendingMs = 0;
let lastTick = 0;
let lastActivity = 0;
let lastAnswerAt = 0;
let timerId: number | null = null;
let listenersAttached = false;
const flushCallbacks = new Set<(minutes: number) => void>();

export function isStudyTrackingActive(): boolean {
  return activeSessions > 0;
}

/** Resets the idle timer on meaningful study interactions (answering, stepping, clicking). */
export function noteStudyActivity(now = Date.now()): void {
  if (now > lastActivity) lastActivity = now;
}

/**
 * Safety-net tracker for card/exercise answers: always refreshes the active-time idle window,
 * and if neither `useTrackStudyTime` nor Pomodoro is currently active, credits the elapsed
 * answer interval directly so recorded reviews can never leave study time at 0 minutes.
 */
export function recordAnswerStudyTime(now = Date.now()): void {
  noteStudyActivity(now);
  if (!isStudyTrackingActive() && !pomodoro.isStudying()) {
    const gap = lastAnswerAt > 0 ? now - lastAnswerAt : 0;
    const creditMs = gap > 0 && gap <= IDLE_LIMIT_MS ? Math.max(4_000, gap) : FIRST_CARD_MS;
    const mins = Math.round((creditMs / 60_000) * 100) / 100;
    if (mins > 0) addStudyMinutes(mins);
  }
  if (now > lastAnswerAt) lastAnswerAt = now;
}

/**
 * Estimates elapsed study minutes for a single day's recorded card reviews using actual inter-review
 * timestamps (capped at IDLE_LIMIT_MS per card). Synthetic fixtures where multiple reviews share the
 * exact same timestamp return 0 so explicit `minutesByDay` values remain untouched.
 */
export function estimateReviewMinutesForDay(reviewsOnDay: readonly { at: number }[]): number {
  const n = reviewsOnDay.length;
  if (n === 0) return 0;
  if (n === 1) return Math.round((FIRST_CARD_MS / 60_000) * 100) / 100;
  const ts = reviewsOnDay.map((r) => r.at).sort((a, b) => a - b);
  let elapsedMs = 0;
  let hasPositiveGap = false;
  for (let i = 1; i < ts.length; i++) {
    const gap = ts[i] - ts[i - 1];
    if (gap > 0) {
      hasPositiveGap = true;
      elapsedMs += gap <= IDLE_LIMIT_MS ? Math.max(MIN_REVIEW_GAP_MS, gap) : FIRST_CARD_MS;
    }
  }
  if (!hasPositiveGap) return 0;
  const totalMs = elapsedMs + FIRST_CARD_MS;
  return Math.round((totalMs / 60_000) * 100) / 100;
}

/**
 * Effective study minutes for a given `YYYY-MM-DD` day: uses the higher of explicitly recorded
 * foreground/Pomodoro minutes (`minutesByDay`) and real elapsed review timestamps on that day.
 */
export function studyMinutesForDay(d: Pick<Data, 'reviews' | 'game'>, dk: string): number {
  const recorded = d.game.minutesByDay?.[dk] ?? 0;
  const dayReviews = d.reviews.filter((r) => dayKey(r.at) === dk);
  const inferred = estimateReviewMinutesForDay(dayReviews);
  return Math.round(Math.max(recorded, inferred) * 100) / 100;
}

/** Total effective study minutes across all recorded days and review history. */
export function totalStudyMinutes(d: Pick<Data, 'reviews' | 'game'>): number {
  const byDay = new Map<string, { at: number }[]>();
  for (const r of d.reviews) {
    const dk = dayKey(r.at);
    const list = byDay.get(dk);
    if (list) list.push(r);
    else byDay.set(dk, [r]);
  }
  const keys = new Set<string>([...Object.keys(d.game.minutesByDay ?? {}), ...byDay.keys()]);
  let total = 0;
  for (const dk of keys) {
    const recorded = d.game.minutesByDay?.[dk] ?? 0;
    const inferred = estimateReviewMinutesForDay(byDay.get(dk) ?? []);
    total += Math.max(recorded, inferred);
  }
  return Math.round(total * 100) / 100;
}

function sample(now = Date.now()): void {
  if (lastTick <= 0) {
    lastTick = now;
    return;
  }
  const visible = typeof document === 'undefined' ? true : document.visibilityState === 'visible';
  const gained = accumulateActiveMs(lastTick, now, lastActivity, visible, pomodoro.isStudying());
  lastTick = now;
  pendingMs += gained;
}

function flush(minMs = PERIODIC_FLUSH_MS): number {
  sample(Date.now());
  if (pendingMs < minMs) return 0;
  const mins = Math.round((pendingMs / 60_000) * 100) / 100;
  if (mins <= 0) return 0;
  pendingMs = Math.max(0, pendingMs - mins * 60_000);
  addStudyMinutes(mins);
  flushCallbacks.forEach((cb) => {
    try {
      cb(mins);
    } catch {
      // Ignore individual subscriber errors so store time always persists
    }
  });
  return mins;
}

const onActivityEvent = () => noteStudyActivity();
const onVisibilityChange = () => {
  if (typeof document === 'undefined') return;
  if (document.visibilityState === 'hidden') {
    flush(MIN_FLUSH_MS);
  } else {
    const now = Date.now();
    lastTick = now;
    lastActivity = now;
  }
};
const onPageHide = () => {
  flush(MIN_FLUSH_MS);
};

function attachListeners(): void {
  if (listenersAttached || typeof window === 'undefined' || typeof document === 'undefined') return;
  listenersAttached = true;
  window.addEventListener('pointerdown', onActivityEvent, { passive: true, capture: true });
  window.addEventListener('keydown', onActivityEvent, { passive: true, capture: true });
  window.addEventListener('wheel', onActivityEvent, { passive: true, capture: true });
  window.addEventListener('touchstart', onActivityEvent, { passive: true, capture: true });
  window.addEventListener('input', onActivityEvent, { passive: true, capture: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', onPageHide);
  timerId = window.setInterval(() => {
    flush(PERIODIC_FLUSH_MS);
  }, TICK_MS);
}

function detachListeners(): void {
  if (!listenersAttached || typeof window === 'undefined' || typeof document === 'undefined') return;
  listenersAttached = false;
  window.removeEventListener('pointerdown', onActivityEvent, { capture: true });
  window.removeEventListener('keydown', onActivityEvent, { capture: true });
  window.removeEventListener('wheel', onActivityEvent, { capture: true });
  window.removeEventListener('touchstart', onActivityEvent, { capture: true });
  window.removeEventListener('input', onActivityEvent, { capture: true });
  document.removeEventListener('visibilitychange', onVisibilityChange);
  window.removeEventListener('pagehide', onPageHide);
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

/**
 * Automatically records active foreground study minutes across Skills, flashcards,
 * and practice views while avoiding idle inflation and Pomodoro double-counting.
 */
export function useTrackStudyTime(active: boolean, onFlush?: (minutes: number) => void): void {
  const flushRef = useRef(onFlush);
  flushRef.current = onFlush;

  useEffect(() => {
    if (!active) return;
    const now = Date.now();
    if (activeSessions === 0) {
      lastTick = now;
      lastActivity = now;
      attachListeners();
    } else {
      noteStudyActivity(now);
    }
    activeSessions += 1;

    const sub = onFlush ? (mins: number) => flushRef.current?.(mins) : null;
    if (sub) flushCallbacks.add(sub);

    return () => {
      flush(MIN_FLUSH_MS);
      if (sub) flushCallbacks.delete(sub);
      activeSessions = Math.max(0, activeSessions - 1);
      if (activeSessions === 0) {
        detachListeners();
        lastTick = 0;
      }
    };
  }, [active, Boolean(onFlush)]);
}
