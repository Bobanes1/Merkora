import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE_SEL =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export type FocusTrapOptions = {
  /** Return false to ignore key events (e.g. when another modal sits above this one). */
  isTop?: () => boolean;
  /** Which element receives initial focus when activated ('first' by default). */
  initialFocus?: 'first' | 'container' | 'none';
  /** Register keydown listener in the capture phase (default false). */
  capture?: boolean;
};

/**
 * Reusable accessible focus trap for dialogs, sheets, drawers and full-screen overlays:
 * - Moves focus into the container on activation
 * - Cycles Tab / Shift+Tab within visible focusable elements
 * - Handles Escape cleanly with preventDefault() + stopPropagation()
 * - Restores focus to the previously focused element on close/unmount
 */
export function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  active: boolean,
  onEscape?: (e: KeyboardEvent) => void,
  options?: FocusTrapOptions,
) {
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;
  const isTopRef = useRef(options?.isTop);
  isTopRef.current = options?.isTop;
  const initialFocus = options?.initialFocus ?? 'first';
  const capture = options?.capture ?? false;

  useEffect(() => {
    if (!active) return;
    const prevFocus = document.activeElement as HTMLElement | null;

    let raf = 0;
    if (initialFocus !== 'none') {
      raf = requestAnimationFrame(() => {
        const el = containerRef.current;
        if (!el || el.contains(document.activeElement)) return;
        if (initialFocus === 'container') {
          el.focus();
          return;
        }
        const first = el.querySelector<HTMLElement>(FOCUSABLE_SEL);
        (first ?? el).focus();
      });
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTopRef.current && !isTopRef.current()) return;
      if (e.key === 'Escape') {
        if (!onEscapeRef.current || e.defaultPrevented) return;
        e.preventDefault();
        e.stopPropagation();
        onEscapeRef.current(e);
        return;
      }
      if (e.key !== 'Tab') return;
      const el = containerRef.current;
      if (!el) return;
      const focusable = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE_SEL)).filter(
        (node) => node.offsetParent !== null || node === document.activeElement,
      );
      if (!focusable.length) {
        e.preventDefault();
        el.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !el.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown, capture);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown, capture);
      try {
        if (prevFocus?.isConnected) prevFocus.focus();
      } catch {
        /* ignore detached focus target */
      }
    };
  }, [active, containerRef, initialFocus, capture]);
}
