import { useEffect, useRef, useState } from 'react';

function reducedMotion(): boolean {
  if (typeof document === 'undefined') return true;
  if (document.documentElement.classList.contains('no-anim')) return true;
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Smoothly animates an integer KPI toward `target` over `durationMs`.
 * Immediately snaps when `no-anim` or `prefers-reduced-motion: reduce` is active.
 */
export function useCountUp(target: number, durationMs = 420): number {
  const cleanTarget = Math.round(Number.isFinite(target) ? target : 0);
  const [val, setVal] = useState(() => (reducedMotion() || cleanTarget <= 0 ? cleanTarget : 0));
  const valRef = useRef(val);
  valRef.current = val;

  useEffect(() => {
    if (reducedMotion() || typeof requestAnimationFrame === 'undefined' || cleanTarget === valRef.current) {
      setVal(cleanTarget);
      return;
    }
    const from = valRef.current;
    const delta = cleanTarget - from;
    const t0 = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      if (reducedMotion()) {
        setVal(cleanTarget);
        return;
      }
      const p = Math.min(1, (now - t0) / Math.max(1, durationMs));
      const eased = 1 - Math.pow(1 - p, 3);
      const next = p >= 1 ? cleanTarget : Math.round(from + delta * eased);
      setVal(next);
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cleanTarget, durationMs]);

  return val;
}
