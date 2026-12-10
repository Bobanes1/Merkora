import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconClock, IconClose } from './Icons';

export type TimePickerProps = {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  id?: string;
  compact?: boolean;
  clearable?: boolean;
  className?: string;
  ariaLabel?: string;
  title?: string;
};

const QUICK_TIMES = ['08:00', '12:00', '15:00', '18:00', '20:00'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);
const POPOVER_WIDTH = 248;
const POPOVER_EST_HEIGHT = 320;

export function parseTimeHm(s: string): { h: number; m: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return { h, m };
}

export function formatTimeHm(h: number, m: number): string {
  return `${String(Math.max(0, Math.min(23, h))).padStart(2, '0')}:${String(Math.max(0, Math.min(59, m))).padStart(2, '0')}`;
}

/** Custom theme-aware time picker replacing native browser `<input type="time">` popups. */
export function TimePicker({
  value,
  onChange,
  placeholder = 'Uhrzeit',
  id,
  compact = false,
  clearable = true,
  className = '',
  ariaLabel,
  title,
}: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [pos, setPos] = useState<{ left: number; top: number }>({ left: 0, top: 0 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const parsed = parseTimeHm(value);
  const hasValue = parsed !== null;
  const displayVal = parsed ? formatTimeHm(parsed.h, parsed.m) : '';

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(POPOVER_WIDTH, vw - 16);
    const popH = popRef.current?.offsetHeight ?? POPOVER_EST_HEIGHT;
    const spaceBelow = vh - rect.bottom - 8;
    const top =
      spaceBelow >= popH || spaceBelow >= rect.top - 8
        ? Math.min(rect.bottom + 6, vh - popH - 8)
        : Math.max(8, rect.top - popH - 6);
    const left = Math.max(8, Math.min(rect.left, vw - width - 8));
    setPos({ left, top: Math.max(8, top) });
  }, []);

  const toggleOpen = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) setDraft(displayVal);
      return next;
    });
  };

  useEffect(() => {
    if (open) setDraft(displayVal);
  }, [displayVal, open]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const raf = requestAnimationFrame(() => {
      updatePosition();
      popRef.current?.querySelectorAll<HTMLElement>('.tp-opt.on').forEach((el) => {
        el.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (wrapRef.current?.contains(target) || popRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onScrollOrResize = (e: Event) => {
      if (e.type === 'scroll' && popRef.current?.contains(e.target as Node)) return;
      updatePosition();
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
  }, [open, updatePosition]);

  const commitDraft = (closeAfter: boolean) => {
    const trimmed = draft.trim();
    if (!trimmed) {
      if (clearable) {
        onChange('');
        if (closeAfter) setOpen(false);
      } else {
        setDraft(displayVal);
      }
      return;
    }
    const p = parseTimeHm(trimmed);
    if (p) {
      const formatted = formatTimeHm(p.h, p.m);
      onChange(formatted);
      setDraft(formatted);
      if (closeAfter) setOpen(false);
    } else {
      setDraft(displayVal);
    }
  };

  const showClear = clearable && hasValue;

  return (
    <div ref={wrapRef} className={`dp-wrap tp-wrap ${compact ? 'compact' : ''} ${className}`.trim()}>
      <button
        id={id}
        ref={triggerRef}
        type="button"
        className={`dp-trigger ${compact ? 'compact' : ''} ${!hasValue ? 'is-empty' : ''} ${showClear ? 'has-clear' : ''}`.trim()}
        onClick={toggleOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel ?? (hasValue ? `${placeholder}: ${displayVal}` : placeholder)}
        title={title}
      >
        <IconClock size={14} className="dp-icon" />
        <span className="dp-val">{hasValue ? displayVal : placeholder}</span>
      </button>
      {showClear && (
        <button
          type="button"
          className="dp-clear"
          aria-label="Uhrzeit entfernen"
          title="Uhrzeit entfernen"
          onClick={() => {
            onChange('');
            setOpen(false);
          }}
        >
          <IconClose size={11} />
        </button>
      )}
      {open &&
        createPortal(
          <div
            ref={popRef}
            className="dp-popover tp-popover"
            role="dialog"
            aria-label="Uhrzeit wählen"
            style={{ left: `${pos.left}px`, top: `${pos.top}px` }}
          >
            <div className="dp-quick">
              {QUICK_TIMES.map((qt) => (
                <button
                  key={qt}
                  type="button"
                  className={`dp-qchip ${displayVal === qt ? 'on' : ''}`}
                  onClick={() => {
                    onChange(qt);
                    setOpen(false);
                  }}
                >
                  {qt}
                </button>
              ))}
            </div>

            <form
              className="tp-direct"
              onSubmit={(e) => {
                e.preventDefault();
                commitDraft(true);
              }}
            >
              <input
                type="text"
                inputMode="numeric"
                className="input sm tp-direct-input"
                placeholder="z. B. 14:30"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={() => {
                  if (parseTimeHm(draft)) commitDraft(false);
                }}
                aria-label="Uhrzeit direkt eingeben (HH:MM)"
              />
              <button
                type="submit"
                className="btn ghost sm"
                disabled={!parseTimeHm(draft) && !(clearable && !draft.trim())}
              >
                OK
              </button>
            </form>

            <div className="tp-cols">
              <div className="tp-col" role="listbox" aria-label="Stunde">
                <div className="tp-col-head">Std</div>
                <div className="tp-col-list">
                  {HOURS.map((h) => {
                    const active = parsed?.h === h;
                    return (
                      <button
                        key={h}
                        type="button"
                        role="option"
                        aria-selected={active}
                        className={`tp-opt${active ? ' on' : ''}`}
                        onClick={() => {
                          const nextM = parsed?.m ?? 0;
                          onChange(formatTimeHm(h, nextM));
                        }}
                      >
                        {String(h).padStart(2, '0')}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="tp-col" role="listbox" aria-label="Minute">
                <div className="tp-col-head">Min</div>
                <div className="tp-col-list">
                  {MINUTES.map((m) => {
                    const active = parsed?.m === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        role="option"
                        aria-selected={active}
                        className={`tp-opt${active ? ' on' : ''}`}
                        onClick={() => {
                          const nextH = parsed?.h ?? 9;
                          onChange(formatTimeHm(nextH, m));
                          setOpen(false);
                        }}
                      >
                        {String(m).padStart(2, '0')}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="dp-foot">
              {clearable && hasValue ? (
                <button
                  type="button"
                  className="dp-foot-btn muted"
                  onClick={() => {
                    onChange('');
                    setOpen(false);
                  }}
                >
                  Löschen
                </button>
              ) : (
                <span />
              )}
              <button type="button" className="dp-foot-btn" onClick={() => setOpen(false)}>
                Fertig
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
