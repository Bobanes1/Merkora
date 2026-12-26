import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconClose } from './Icons';
import { useFocusTrap } from './useFocusTrap';

export function Modal({
  title,
  onClose,
  children,
  wide,
  footer,
  className = '',
  backdropClassName = '',
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  footer?: ReactNode;
  /** extra class for the window, e.g. a fixed size */
  className?: string;
  /** extra class for the backdrop, e.g. top-anchored command palette */
  backdropClassName?: string;
}) {
  const backdrop = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Lock background page scroll while any modal or sheet is open (ref-counted across stacked overlays).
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

  // Only the top-most window/sheet reacts to Escape or traps Tab focus (overlays can stack).
  useFocusTrap(dialogRef, true, onClose, {
    isTop: () => {
      const all = document.querySelectorAll('.modal-backdrop, .sheet-backdrop');
      return all[all.length - 1] === backdrop.current && !document.querySelector('.mk-select-menu');
    },
  });

  return createPortal(
    <div ref={backdrop} className={`modal-backdrop${backdropClassName ? ` ${backdropClassName}` : ''}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} tabIndex={-1} className={`modal ${wide ? 'wide' : ''} ${className}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Schließen">
            <IconClose />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

/** Small text prompt dialog (name a workspace, rename a deck...). */
export function PromptModal({
  title,
  label,
  initial = '',
  confirm = 'Speichern',
  onSubmit,
  onClose,
}: {
  title: string;
  label: string;
  initial?: string;
  confirm?: string;
  onSubmit: (v: string) => void;
  onClose: () => void;
}) {
  const [v, setV] = useState(initial);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  const submit = () => {
    if (!v.trim()) return;
    onSubmit(v.trim());
    onClose();
  };
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onClose}>
            Abbrechen
          </button>
          <button type="button" className="btn primary" onClick={submit} disabled={!v.trim()}>
            {confirm}
          </button>
        </>
      }
    >
      <label className="field-label" htmlFor="prompt-input">
        {label}
      </label>
      <input
        id="prompt-input"
        ref={ref}
        className="input"
        value={v}
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
      />
    </Modal>
  );
}

export function ConfirmModal({
  title,
  text,
  confirm = 'Löschen',
  onConfirm,
  onClose,
}: {
  title: string;
  text: string;
  confirm?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onClose}>
            Abbrechen
          </button>
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirm}
          </button>
        </>
      }
    >
      <p className="muted">{text}</p>
    </Modal>
  );
}
