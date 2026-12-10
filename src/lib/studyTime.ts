import { useEffect, useRef } from 'react';
import { pomodoro } from './pomodoro';
import { addStudyMinutes } from './store';

const IDLE_LIMIT_MS = 90_000;
const TICK_MS = 5_000;
const MAX_TICK_MS = 30_000;
const PERIODIC_FLUSH_MS = 15_000;
const MIN_FLUSH_MS = 6_000;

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
  const mins = Math.round((pendingMs / 60_000) * 10) / 10;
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
