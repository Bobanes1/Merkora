import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { swipeRating as rawRating } from '../lib/phone';

export type SwipeRatingValue = 1 | 2 | 3 | 4;

export type SwipeOptions = {
  /** Enable 4-way / 2-stage swipe ratings (Nochmal / Schwer / Gut / Einfach). Default: true. */
  fourWay?: boolean;
};

type SwipeBadge = '' | 'left' | 'hard' | 'right' | 'easy' | 'up';
type SwipeAxis = null | 'horizontal' | 'up' | 'scroll';

type SwipeState = {
  x: number;
  y: number;
  id: number;
  dx: number;
  dy: number;
  axis: SwipeAxis;
  rating: 0 | SwipeRatingValue;
  badge: SwipeBadge;
  canSwipeUp: boolean;
};

type SwipeHandlers = {
  'data-swipeable': 'true' | undefined;
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => void;
};

const vibe = (ms: number) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* ignore */
  }
};

function resolveHorizontal(dx: number, width: number, fourWay: boolean): { rating: 0 | SwipeRatingValue; badge: SwipeBadge } {
  if (!fourWay) {
    const r = rawRating(dx, 0, Math.max(70, width * 0.28)) ?? 0;
    return { rating: r, badge: r === 3 ? 'right' : r === 1 ? 'left' : '' };
  }
  const t1 = Math.max(64, width * 0.22);
  const t2 = Math.max(142, width * 0.46);
  if (dx >= t2) return { rating: 4, badge: 'easy' };
  if (dx >= t1) return { rating: 3, badge: 'right' };
  if (dx <= -t2) return { rating: 1, badge: 'left' };
  if (dx <= -t1) return { rating: 2, badge: 'hard' };
  return { rating: 0, badge: '' };
}

function resolveUpward(dy: number, height: number): { rating: 0 | 4; badge: SwipeBadge } {
  const tUp = Math.max(84, height * 0.24);
  return dy <= -tUp ? { rating: 4, badge: 'up' } : { rating: 0, badge: '' };
}

/**
 * 4-way / 2-stage flashcard swipe on touch & pen:
 * - Short left = „Schwer“ (2), deep left = „Nochmal“ (1)
 * - Short right = „Gut“ (3), deep right or upward flick = „Einfach“ (4)
 * Pointer-captured with in-flight & unmount guards so cards never freeze tilted or double-rate.
 */
export function useSwipe(enabled: boolean, onRate: (r: SwipeRatingValue) => void, opts?: SwipeOptions): SwipeHandlers;
export function useSwipe(enabled: boolean, onRate: (r: 1 | 3) => void, opts?: { fourWay?: false }): SwipeHandlers;
export function useSwipe(
  enabled: boolean,
  onRate: ((r: SwipeRatingValue) => void) | ((r: 1 | 3) => void),
  opts?: SwipeOptions,
): SwipeHandlers {
  const fourWay = opts?.fourWay !== false;
  const start = useRef<SwipeState | null>(null);
  const elRef = useRef<HTMLElement | null>(null);
  const inFlight = useRef(false);
  const timerRef = useRef<number | null>(null);
  const onRateRef = useRef(onRate);
  onRateRef.current = onRate;

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const reset = (el: HTMLElement | null, animate: boolean) => {
    if (!el) return;
    el.style.transition = animate ? 'transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)' : '';
    el.style.transform = '';
    delete el.dataset.swipe;
  };

  const releaseCapture = (el: HTMLElement, pointerId: number) => {
    try {
      if (el.hasPointerCapture?.(pointerId)) el.releasePointerCapture(pointerId);
    } catch {
      /* ignore */
    }
  };

  // Clear pending fly-out timer & any lingering transform if disabled or unmounted
  useEffect(() => {
    if (!enabled) {
      clearTimer();
      inFlight.current = false;
      start.current = null;
      reset(elRef.current, false);
    }
    return () => {
      clearTimer();
      inFlight.current = false;
      start.current = null;
      reset(elRef.current, false);
    };
  }, [enabled]);

  return {
    'data-swipeable': enabled ? 'true' : undefined,
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      if (!enabled || inFlight.current || e.pointerType === 'mouse') return;
      if ((e.target as HTMLElement).closest('button, a, input, textarea, select')) return;
      const el = e.currentTarget;
      elRef.current = el;
      const canSwipeUp =
        fourWay &&
        el.scrollHeight <= el.clientHeight + 4 &&
        (typeof window === 'undefined' || window.scrollY <= 4);
      start.current = {
        x: e.clientX,
        y: e.clientY,
        id: e.pointerId,
        dx: 0,
        dy: 0,
        axis: null,
        rating: 0,
        badge: '',
        canSwipeUp,
      };
      el.style.transition = 'none';
      try {
        el.setPointerCapture?.(e.pointerId);
      } catch {
        /* ignore unsupported pointer capture */
      }
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      const s = start.current;
      if (!s || inFlight.current || s.id !== e.pointerId) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      const el = e.currentTarget;

      // Decide gesture axis once after a small deadzone
      if (s.axis === null && Math.abs(dx) + Math.abs(dy) > 10) {
        if (Math.abs(dx) > Math.abs(dy)) {
          s.axis = 'horizontal';
        } else if (s.canSwipeUp && dy < -10 && Math.abs(dy) > Math.abs(dx) * 1.35) {
          s.axis = 'up';
        } else {
          s.axis = 'scroll';
          releaseCapture(el, e.pointerId);
          return;
        }
      }
      if (s.axis !== 'horizontal' && s.axis !== 'up') return;

      s.dx = dx;
      s.dy = dy;

      let resolved: { rating: 0 | SwipeRatingValue; badge: SwipeBadge };
      if (s.axis === 'up') {
        const clampedY = Math.min(0, dy);
        el.style.transform = `translate3d(${dx * 0.25}px, ${clampedY}px, 0) scale(${Math.max(0.95, 1 + clampedY / 1600)})`;
        resolved = resolveUpward(clampedY, el.offsetHeight || 280);
      } else {
        el.style.transform = `translate3d(${dx}px, 0, 0) rotate(${dx / 18}deg)`;
        resolved = resolveHorizontal(dx, el.offsetWidth || 320, fourWay);
      }

      if (resolved.rating !== s.rating) {
        s.rating = resolved.rating;
        s.badge = resolved.badge;
        if (resolved.rating !== 0) {
          const isDeep = resolved.rating === 1 || resolved.rating === 4;
          vibe(isDeep ? 25 : 10);
        }
      }

      if (resolved.badge) el.dataset.swipe = resolved.badge;
      else delete el.dataset.swipe;
    },
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => {
      const s = start.current;
      start.current = null;
      const el = e.currentTarget;
      releaseCapture(el, e.pointerId);
      if (!s || inFlight.current || (s.axis !== 'horizontal' && s.axis !== 'up')) return;

      const resolved =
        s.axis === 'up'
          ? resolveUpward(Math.min(0, s.dy), el.offsetHeight || 280)
          : resolveHorizontal(s.dx, el.offsetWidth || 320, fourWay);

      if (!resolved.rating) {
        reset(el, true);
        return;
      }

      const rating = resolved.rating;
      inFlight.current = true;
      vibe(rating === 1 || rating === 4 ? 25 : 14);
      el.style.transition = 'transform 0.17s ease-in';
      if (s.axis === 'up') {
        el.style.transform = 'translate3d(0, -135%, 0) scale(0.94)';
      } else {
        const right = rating === 3 || rating === 4;
        el.style.transform = `translate3d(${right ? 140 : -140}%, 0, 0) rotate(${right ? 16 : -16}deg)`;
      }

      clearTimer();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        inFlight.current = false;
        reset(el, false);
        (onRateRef.current as (r: SwipeRatingValue) => void)(rating);
      }, 165);
    },
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => {
      const s = start.current;
      start.current = null;
      if (s) releaseCapture(e.currentTarget, s.id);
      if (!inFlight.current) reset(e.currentTarget, true);
    },
  };
}
