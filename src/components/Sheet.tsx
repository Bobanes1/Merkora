import { useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconClose } from './Icons';
import { useFocusTrap } from './useFocusTrap';

/** A panel that slides up from the bottom (phone view): tap outside or Esc closes it. */
export function Sheet({ title, onClose, children }: { title?: string; onClose: () => void; children: ReactNode }) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useFocusTrap(sheetRef, true, onClose, {
    isTop: () => {
      const all = document.querySelectorAll('.sheet-backdrop');
      return all[all.length - 1] === backdropRef.current && !document.querySelector('.modal-backdrop, .mk-select-menu');
    },
  });

  return createPortal(
    <div ref={backdropRef} className="sheet-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={sheetRef} tabIndex={-1} className="sheet" role="dialog" aria-modal="true" aria-label={title || 'Menü'}>
        <span className="sheet-grip" aria-hidden="true" />
        <div className="sheet-head">
          {title ? <b className="sheet-title">{title}</b> : <span className="grow" />}
          <button type="button" className="icon-btn sm" onClick={onClose} aria-label="Schließen">
            <IconClose size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
