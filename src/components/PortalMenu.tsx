import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export interface PortalMenuProps {
  className?: string;
  role?: string;
  ariaLabel?: string;
  align?: 'left' | 'right';
  preferAbove?: boolean;
  gap?: number;
  onClose?: () => void;
  children: ReactNode;
}

/**
 * Renders any dropdown/action menu into document.body with fixed viewport-clamped
 * coordinates so parent containers with overflow:hidden (headers, cards, toolbars)
 * can never clip it.
 */
export function PortalMenu({
  className = '',
  role = 'menu',
  ariaLabel,
  align = 'right',
  preferAbove = false,
  gap = 6,
  onClose,
  children,
}: PortalMenuProps) {
  const placeholderRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [pos, setPos] = useState<{ left: number; top: number; side: 'top' | 'bottom'; ready: boolean }>({
    left: 0,
    top: 0,
    side: 'bottom',
    ready: false,
  });

  useLayoutEffect(() => {
    const parent = placeholderRef.current?.parentElement ?? null;
    const anchor =
      parent?.querySelector<HTMLElement>('[aria-expanded="true"]') ??
      (placeholderRef.current?.previousElementSibling as HTMLElement | null) ??
      parent;
    anchorRef.current = anchor;

    const update = () => {
      const aEl = anchorRef.current;
      const mEl = menuRef.current;
      if (!aEl || !mEl || typeof window === 'undefined') return;
      const rect = aEl.getBoundingClientRect();
      const mr = mEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pad = 8;
      const maxW = Math.max(120, vw - 2 * pad);
      const mw = Math.min(mr.width || mEl.offsetWidth || 200, maxW);
      const mh = mr.height || mEl.offsetHeight || 200;

      const rawLeft = align === 'left' ? rect.left : rect.right - mw;
      const left = Math.round(Math.max(pad, Math.min(rawLeft, vw - mw - pad)));

      const spaceBelow = vh - rect.bottom - gap - pad;
      const spaceAbove = rect.top - gap - pad;
      const openAbove = preferAbove ? spaceAbove >= Math.min(mh, 160) || spaceAbove > spaceBelow : spaceBelow < mh && spaceAbove > spaceBelow;
      const rawTop = openAbove ? rect.top - gap - mh : rect.bottom + gap;
      const maxTop = Math.max(pad, vh - Math.min(mh, vh - 2 * pad) - pad);
      const top = Math.round(Math.max(pad, Math.min(rawTop, maxTop)));

      const side: 'top' | 'bottom' = openAbove ? 'top' : 'bottom';
      setPos((prev) =>
        prev.ready && prev.left === left && prev.top === top && prev.side === side
          ? prev
          : { left, top, side, ready: true },
      );
    };

    update();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (ro && menuRef.current) ro.observe(menuRef.current);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, { capture: true, passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [align, preferAbove, gap]);

  useLayoutEffect(() => {
    if (!onClose) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (menuRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      if (placeholderRef.current?.parentElement?.contains(target)) return;
      onCloseRef.current?.();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current?.();
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [Boolean(onClose)]);

  const portal =
    typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            data-portal-menu="1"
            data-side={pos.side}
            className={`${className} portal-menu`.trim()}
            role={role}
            aria-label={ariaLabel}
            style={{
              left: `${pos.left}px`,
              top: `${pos.top}px`,
              maxWidth: 'calc(100vw - 16px)',
              visibility: pos.ready ? 'visible' : 'hidden',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <span ref={placeholderRef} style={{ display: 'none' }} aria-hidden="true" />
      {portal}
    </>
  );
}
