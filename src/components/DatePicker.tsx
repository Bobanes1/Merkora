import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { dayKey } from '../lib/util';
import { IconCalendar, IconChevron, IconClose } from './Icons';

export type DatePickerProps = {
  value: string;
  onChange: (next: string) => void;
  min?: string;
  placeholder?: string;
  prefix?: string;
  id?: string;
  compact?: boolean;
  clearable?: boolean;
  className?: string;
  ariaLabel?: string;
  title?: string;
};

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const POPOVER_WIDTH = 276;
const POPOVER_EST_HEIGHT = 336;

export function parseIsoDate(s: string): { y: number; m: number; d: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return { y, m: mo, d };
}

export function toIsoDate(y: number, m1: number, d: number): string {
  const dt = new Date(y, m1 - 1, d);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function addDaysIso(baseIso: string, deltaDays: number): string {
  const p = parseIsoDate(baseIso);
  if (!p) return baseIso;
  return toIsoDate(p.y, p.m, p.d + deltaDays);
}

function addMonthsIso(baseIso: string, deltaMonths: number): string {
  const p = parseIsoDate(baseIso);
  if (!p) return baseIso;
  const targetMonth = new Date(p.y, p.m - 1 + deltaMonths, 1);
  const daysInTarget = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0).getDate();
  return toIsoDate(targetMonth.getFullYear(), targetMonth.getMonth() + 1, Math.min(p.d, daysInTarget));
}

export function formatPickerDate(iso: string, todayIso: string): string {
  const p = parseIsoDate(iso);
  if (!p) return iso;
  if (iso === todayIso) return 'Heute';
  if (iso === addDaysIso(todayIso, 1)) return 'Morgen';
  return new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(p.y, p.m - 1, p.d));
}

export function buildMonthGrid(year: number, month0: number): { iso: string; day: number; inMonth: boolean }[] {
  const firstOfMonth = new Date(year, month0, 1);
  const offset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
  const cells: { iso: string; day: number; inMonth: boolean }[] = [];
  for (let i = 0; i < 42; i++) {
    const dt = new Date(year, month0, 1 - offset + i);
    const y = dt.getFullYear();
    const m0 = dt.getMonth();
    const d = dt.getDate();
    cells.push({
      iso: `${y}-${String(m0 + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      day: d,
      inMonth: y === year && m0 === month0,
    });
  }
  return cells;
}

/** Custom theme-aware calendar date picker replacing native browser date inputs. */
export function DatePicker({
  value,
  onChange,
  min,
  placeholder = 'Datum wählen',
  prefix,
  id,
  compact = false,
  clearable = true,
  className = '',
  ariaLabel,
  title,
}: DatePickerProps) {
  const today = dayKey(Date.now());
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number }>({ left: 0, top: 0 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const initialAnchor = parseIsoDate(value) ?? parseIsoDate(min ?? '') ?? parseIsoDate(today)!;
  const [viewYear, setViewYear] = useState(initialAnchor.y);
  const [viewMonth0, setViewMonth0] = useState(initialAnchor.m - 1);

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
      if (next) {
        const anchor = parseIsoDate(value) ?? parseIsoDate(min ?? '') ?? parseIsoDate(today)!;
        setViewYear(anchor.y);
        setViewMonth0(anchor.m - 1);
      }
      return next;
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, viewYear, viewMonth0, updatePosition]);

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

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth0), [viewYear, viewMonth0]);
  const monthLabel = useMemo(
    () => new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' }).format(new Date(viewYear, viewMonth0, 1)),
    [viewYear, viewMonth0],
  );

  const quickOptions = useMemo(() => {
    const raw = [
      { label: 'Heute', iso: today },
      { label: 'Morgen', iso: addDaysIso(today, 1) },
      { label: '+1 W.', iso: addDaysIso(today, 7) },
      { label: '+2 W.', iso: addDaysIso(today, 14) },
      { label: '+1 Mon.', iso: addMonthsIso(today, 1) },
    ];
    return min ? raw.filter((o) => o.iso >= min) : raw;
  }, [today, min]);

  const selectDate = (iso: string) => {
    if (min && iso < min) return;
    onChange(iso);
    setOpen(false);
  };

  const stepMonth = (delta: number) => {
    const dt = new Date(viewYear, viewMonth0 + delta, 1);
    setViewYear(dt.getFullYear());
    setViewMonth0(dt.getMonth());
  };

  const hasValue = Boolean(value && parseIsoDate(value));
  const showClear = clearable && hasValue;

  return (
    <div ref={wrapRef} className={`dp-wrap ${compact ? 'compact' : ''} ${className}`.trim()}>
      <button
        id={id}
        ref={triggerRef}
        type="button"
        className={`dp-trigger ${compact ? 'compact' : ''} ${!hasValue ? 'is-empty' : ''} ${showClear ? 'has-clear' : ''}`.trim()}
        onClick={toggleOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel ?? (prefix ? `${prefix}: ${hasValue ? formatPickerDate(value, today) : placeholder}` : placeholder)}
        title={title}
      >
        <IconCalendar size={14} className="dp-icon" />
        {prefix && <span className="dp-prefix">{prefix}</span>}
        <span className="dp-val">{hasValue ? formatPickerDate(value, today) : placeholder}</span>
      </button>
      {showClear && (
        <button
          type="button"
          className="dp-clear"
          aria-label="Datum entfernen"
          title="Datum entfernen"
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
            className="dp-popover"
            role="dialog"
            aria-label="Kalender"
            style={{ left: `${pos.left}px`, top: `${pos.top}px` }}
          >
            {quickOptions.length > 0 && (
              <div className="dp-quick">
                {quickOptions.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`dp-qchip ${value === opt.iso ? 'on' : ''}`}
                    onClick={() => selectDate(opt.iso)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            <div className="dp-head">
              <button type="button" className="dp-nav" onClick={() => stepMonth(-1)} aria-label="Vorheriger Monat">
                <IconChevron size={15} style={{ transform: 'rotate(180deg)' }} />
              </button>
              <span className="dp-month-label">{monthLabel}</span>
              <button type="button" className="dp-nav" onClick={() => stepMonth(1)} aria-label="Nächster Monat">
                <IconChevron size={15} />
              </button>
            </div>

            <div className="dp-weekdays" aria-hidden="true">
              {WEEKDAYS.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>

            <div className="dp-grid">
              {cells.map((cell) => {
                const disabled = Boolean(min && cell.iso < min);
                const isToday = cell.iso === today;
                const isSelected = cell.iso === value;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={disabled}
                    className={`dp-day${!cell.inMonth ? ' out' : ''}${isToday ? ' today' : ''}${isSelected ? ' selected' : ''}`}
                    onClick={() => selectDate(cell.iso)}
                    aria-label={formatPickerDate(cell.iso, today)}
                    aria-pressed={isSelected}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            <div className="dp-foot">
              <button
                type="button"
                className="dp-foot-btn"
                disabled={Boolean(min && today < min)}
                onClick={() => selectDate(today)}
              >
                Heute
              </button>
              {clearable && hasValue && (
                <button
                  type="button"
                  className="dp-foot-btn muted"
                  onClick={() => {
                    onChange('');
                    setOpen(false);
                  }}
                >
                  Leeren
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
