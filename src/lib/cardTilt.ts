import { useEffect } from 'react';
import { canPlayfulMotion } from './sparks';

const CARD_SELECTOR =
  '.course-card, .sk-showcase-card, .sk-mini-showcase-card, .skill-tile, .mini-card, .course-skill-card, .tool-card, .tools-card, .home-tiles > *';
const MAX_TILT_DEG = 2.2;

/**
 * Delegated, rAF-throttled gentle 3D tilt controller for premium cards.
 * Strictly active on hover-capable desktop devices in playful mode (`data-experience="playful"`).
 */
export function useInteractiveCards(): void {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (!window.matchMedia?.('(hover: hover)').matches) return;

    let activeEl: HTMLElement | null = null;
    let rafId = 0;
    let lastX = 0;
    let lastY = 0;

    const resetEl = (el: HTMLElement | null) => {
      if (!el) return;
      el.classList.remove('is-tilting');
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    };

    const applyFrame = () => {
      rafId = 0;
      if (!activeEl || !canPlayfulMotion()) {
        resetEl(activeEl);
        activeEl = null;
        return;
      }
      const r = activeEl.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const px = Math.max(0, Math.min(1, (lastX - r.left) / r.width));
      const py = Math.max(0, Math.min(1, (lastY - r.top) / r.height));
      const rx = (0.5 - py) * 2 * MAX_TILT_DEG;
      const ry = (px - 0.5) * 2 * MAX_TILT_DEG;
      activeEl.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      activeEl.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      if (!activeEl.classList.contains('is-tilting')) {
        activeEl.classList.add('is-tilting');
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!canPlayfulMotion()) {
        if (activeEl) {
          resetEl(activeEl);
          activeEl = null;
        }
        return;
      }
      const target = e.target instanceof Element ? (e.target.closest(CARD_SELECTOR) as HTMLElement | null) : null;
      if (target !== activeEl) {
        resetEl(activeEl);
        activeEl = target;
      }
      if (!activeEl) return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(applyFrame);
    };

    const onLeaveWindow = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      resetEl(activeEl);
      activeEl = null;
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onLeaveWindow);
    document.addEventListener('pointerleave', onLeaveWindow);

    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onLeaveWindow);
      document.removeEventListener('pointerleave', onLeaveWindow);
      if (rafId) window.cancelAnimationFrame(rafId);
      resetEl(activeEl);
    };
  }, []);
}
