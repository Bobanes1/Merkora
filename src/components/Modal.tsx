import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconClose } from './Icons';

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

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => {
      const dlg = dialogRef.current;
      if (!dlg || dlg.contains(document.activeElement)) return;
      const first = dlg.querySelector<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      (first ?? dlg).focus();
    });

    // Only the top-most window reacts to Escape or traps Tab focus (windows can open on top of each other).
    const k = (e: KeyboardEvent) => {
      const all = document.querySelectorAll('.modal-backdrop');
      if (all[all.length - 1] !== backdrop.current) return;
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!focusable.length) {
        e.preventDefault();
        dialogRef.current.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', k);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', k);
      try {
        prevFocus?.focus?.();
      } catch {
        /* ignore detached focus target */
      }
    };
  }, [onClose]);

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
