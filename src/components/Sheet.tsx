import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconClose } from './Icons';
import { useFocusTrap } from './useFocusTrap';

type DragState = {
  id: number;
  startY: number;
  lastY: number;
  lastTime: number;
  dy: number;
  vy: number;
};

/** A bottom sheet for phone view: tap outside, Esc, or drag the handle/header downward to dismiss. */
export function Sheet({ title, onClose, children }: { title?: string; onClose: () => void; children: ReactNode }) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const closingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Lock background page scroll while any modal or sheet is open (shared ref-count with Modal).
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const count = Number(root.dataset.overlayLock || '0') + 1;
    root.dataset.overlayLock = String(count);
    if (count === 1) {
      root.dataset.prevBodyOverflow = body.style.overflow;
      root.dataset.prevRootOverscroll = root.style.overscrollBehavior;
      body.style.overflow = 'hidden';
      root.style.overscrollBehavior = 'contain';
    }
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      const next = Math.max(0, Number(root.dataset.overlayLock || '1') - 1);
      if (next === 0) {
        body.style.overflow = root.dataset.prevBodyOverflow ?? '';
        root.style.overscrollBehavior = root.dataset.prevRootOverscroll ?? '';
        delete root.dataset.overlayLock;
        delete root.dataset.prevBodyOverflow;
        delete root.dataset.prevRootOverscroll;
      } else {
        root.dataset.overlayLock = String(next);
      }
    };
  }, []);

  useFocusTrap(sheetRef, true, onClose, {
    isTop: () => {
      const all = document.querySelectorAll('.modal-backdrop, .sheet-backdrop');
      return all[all.length - 1] === backdropRef.current && !document.querySelector('.mk-select-menu');
    },
  });

  const springBack = () => {
    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    if (sheet) {
      sheet.classList.remove('is-dragging');
      sheet.style.transition = 'transform 0.28s cubic-bezier(0.22, 1.25, 0.36, 1)';
      sheet.style.transform = '';
    }
    if (backdrop) {
      backdrop.style.transition = 'background-color 0.2s ease';
      backdrop.style.backgroundColor = '';
    }
  };

  const dismissAnimated = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    try {
      navigator.vibrate?.(10);
    } catch {
      /* ignore */
    }
    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    if (sheet) {
      sheet.classList.remove('is-dragging');
      sheet.style.transition = 'transform 0.19s cubic-bezier(0.22, 1, 0.36, 1)';
      sheet.style.transform = 'translate3d(0, 105%, 0)';
    }
    if (backdrop) {
      backdrop.style.transition = 'opacity 0.18s ease';
      backdrop.style.opacity = '0';
    }
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onCloseRef.current();
    }, 185);
  };

  const onDragStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (closingRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea')) return;
    const sheet = sheetRef.current;
    if (!sheet) return;
    const now = performance.now();
    dragRef.current = { id: e.pointerId, startY: e.clientY, lastY: e.clientY, lastTime: now, dy: 0, vy: 0 };
    sheet.classList.add('is-dragging');
    sheet.style.transition = 'none';
    if (backdropRef.current) backdropRef.current.style.transition = 'none';
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  const onDragMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    const sheet = sheetRef.current;
    if (!d || !sheet || d.id !== e.pointerId) return;
    const now = performance.now();
    const dt = Math.max(1, now - d.lastTime);
    const dy = e.clientY - d.startY;
    d.vy = (e.clientY - d.lastY) / dt;
    d.lastY = e.clientY;
    d.lastTime = now;
    d.dy = dy;

    const offset = dy >= 0 ? dy : Math.max(-18, dy * 0.18);
    sheet.style.transform = `translate3d(0, ${offset}px, 0)`;

    const backdrop = backdropRef.current;
    if (backdrop && dy >= 0) {
      const h = Math.max(200, sheet.offsetHeight || 360);
      const alpha = Math.max(0.08, 0.45 * (1 - Math.min(1, dy / h)));
      backdrop.style.backgroundColor = `rgba(0, 24, 23, ${alpha.toFixed(3)})`;
    }
  };

  const onDragEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    dragRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    if (!d) return;
    const h = Math.max(220, sheetRef.current?.offsetHeight || 360);
    const shouldDismiss = d.dy > Math.max(80, h * 0.28) || (d.dy > 32 && d.vy > 0.55);
    if (shouldDismiss) dismissAnimated();
    else springBack();
  };

  const onDragCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    springBack();
  };

  return createPortal(
    <div ref={backdropRef} className="sheet-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={sheetRef} tabIndex={-1} className="sheet" role="dialog" aria-modal="true" aria-label={title || 'Menü'}>
        <div
          className="sheet-drag-handle"
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragCancel}
        >
          <span className="sheet-grip" aria-hidden="true" />
          <div className="sheet-head">
            {title ? <b className="sheet-title">{title}</b> : <span className="grow" />}
            <button type="button" className="icon-btn sm" onClick={onClose} aria-label="Schließen">
              <IconClose size={18} />
            </button>
          </div>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
