import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconCheck, IconChevronDown } from './Icons';

export type SelectOption = {
  value: string;
  label: string;
  sub?: string;
  dotColor?: string;
};

/** Accessible, portal-rendered dropdown replacing sharp native <select> popups. */
export function SelectMenu({
  value,
  options,
  onChange,
  placeholder = 'Auswählen …',
  ariaLabel,
  compact = false,
  className = '',
}: {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  compact?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number; width: number }>({ left: 0, top: 0, width: 220 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  const updatePos = useCallback(() => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(Math.max(rect.width, 196), vw - 16);
    const estH = Math.min(260, options.length * 38 + 16);
    const menuH = menuRef.current?.offsetHeight || estH;
    const spaceBelow = vh - rect.bottom - 8;
    const top =
      spaceBelow >= menuH || spaceBelow >= rect.top - 8
        ? Math.min(rect.bottom + 6, vh - menuH - 8)
        : Math.max(8, rect.top - menuH - 6);
    const left = Math.max(8, Math.min(rect.left, vw - width - 8));
    setPos({ left, top: Math.max(8, top), width });
  }, [options.length]);

  useLayoutEffect(() => {
    if (open) updatePos();
  }, [open, updatePos]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (btnRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        btnRef.current?.focus();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const curIdx = Math.max(0, options.findIndex((o) => o.value === value));
        const nextIdx =
          e.key === 'ArrowDown'
            ? (curIdx + 1) % Math.max(1, options.length)
            : (curIdx - 1 + options.length) % Math.max(1, options.length);
        const nextOpt = options[nextIdx];
        if (nextOpt) onChange(nextOpt.value);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    const onRepos = (e: Event) => {
      if (e.type === 'scroll' && menuRef.current?.contains(e.target as Node)) return;
      updatePos();
    };
    document.addEventListener('pointerdown', onDown, true);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onRepos);
    window.addEventListener('scroll', onRepos, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', onRepos);
      window.removeEventListener('scroll', onRepos, true);
    };
  }, [open, options, value, onChange, updatePos]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        className={`mk-select-trigger${open ? ' open' : ''}${compact ? ' compact' : ''} ${className}`.trim()}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="mk-select-value">
          {selected?.dotColor && <span className="mk-select-dot" style={{ background: selected.dotColor }} aria-hidden="true" />}
          <span className={selected ? 'mk-select-text' : 'mk-select-text placeholder'}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <IconChevronDown size={14} className="mk-select-chev" />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="mk-select-menu"
            role="listbox"
            aria-label={ariaLabel}
            style={{ left: `${pos.left}px`, top: `${pos.top}px`, width: `${pos.width}px` }}
          >
            {options.map((opt) => {
              const active = opt.value === value;
              return (
                <button
                  key={opt.value || '__empty'}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`mk-select-opt${active ? ' on' : ''}`}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    btnRef.current?.focus();
                  }}
                >
                  <span className="mk-select-opt-main">
                    {opt.dotColor && <span className="mk-select-dot" style={{ background: opt.dotColor }} aria-hidden="true" />}
                    <span className="mk-select-opt-copy">
                      <span>{opt.label}</span>
                      {opt.sub && <small className="muted">{opt.sub}</small>}
                    </span>
                  </span>
                  {active && <IconCheck size={14} className="mk-select-check" />}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
