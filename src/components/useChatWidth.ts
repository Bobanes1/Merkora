import { useCallback, useEffect, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';

const STORAGE_KEY = 'merkora.chatWidth.v1';
const MIN_WIDTH = 300;
const MAX_WIDTH = 860;

function clampWidth(w: number, fallback: number): number {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const max = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, vw - 60));
  if (!Number.isFinite(w)) return Math.min(fallback, max);
  return Math.round(Math.max(MIN_WIDTH, Math.min(max, w)));
}

function readStoredWidth(fallback: number): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return clampWidth(fallback, fallback);
    return clampWidth(Number(raw), fallback);
  } catch {
    return clampWidth(fallback, fallback);
  }
}

/**
 * Persisted, drag-resizable width for right-docked Tutor Pip chat panels.
 * Supports pointer drag along the left border, double-click reset, and arrow keys.
 */
export function useChatWidth(defaultWidth = 420) {
  const [width, setWidth] = useState<number>(() => readStoredWidth(defaultWidth));
  const [resizing, setResizing] = useState(false);

  const commit = useCallback(
    (next: number) => {
      const clamped = clampWidth(next, defaultWidth);
      setWidth(clamped);
      try {
        localStorage.setItem(STORAGE_KEY, String(clamped));
      } catch {
        /* ignore storage quota errors */
      }
    },
    [defaultWidth],
  );

  // Re-clamp on window resize so the drawer never overflows a narrowed window
  useEffect(() => {
    const onWinResize = () => setWidth((cur) => clampWidth(cur, defaultWidth));
    window.addEventListener('resize', onWinResize);
    return () => window.removeEventListener('resize', onWinResize);
  }, [defaultWidth]);

  const onResizeStart = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const startX = e.clientX;
      const startW = width;
      let latest = startW;
      setResizing(true);
      document.body.classList.add('is-chat-resizing');

      const onMove = (ev: PointerEvent) => {
        latest = clampWidth(startW + (startX - ev.clientX), defaultWidth);
        setWidth(latest);
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        document.body.classList.remove('is-chat-resizing');
        setResizing(false);
        commit(latest);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    },
    [commit, defaultWidth, width],
  );

  const onResizeKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        commit(width + 28);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        commit(width - 28);
      } else if (e.key === 'Home') {
        e.preventDefault();
        commit(defaultWidth);
      }
    },
    [commit, defaultWidth, width],
  );

  const resetWidth = useCallback(() => commit(defaultWidth), [commit, defaultWidth]);

  return { width, resizing, onResizeStart, onResizeKeyDown, resetWidth };
}
