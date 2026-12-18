import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconCheck } from './Icons';

type ParsedItem =
  | { kind: 'group'; key: string; label: string }
  | { kind: 'option'; key: string; value: string; label: string; disabled: boolean };

function isEligibleSelect(el: EventTarget | null): el is HTMLSelectElement {
  return (
    el instanceof HTMLSelectElement &&
    !el.disabled &&
    !el.multiple &&
    el.size <= 1 &&
    !el.hasAttribute('data-native-select')
  );
}

function findTargetSelect(target: EventTarget | null): HTMLSelectElement | null {
  if (isEligibleSelect(target)) return target;
  if (!(target instanceof Element)) return null;
  // Don't hijack interactive controls (links, buttons, inputs) nested inside a <label>.
  if (target.closest('a, button, input, textarea, [role="button"], [role="option"]')) return null;
  const lbl = target.closest('label');
  if (lbl && isEligibleSelect(lbl.control)) return lbl.control;
  return null;
}

function readSelectItems(sel: HTMLSelectElement): ParsedItem[] {
  const out: ParsedItem[] = [];
  let idx = 0;
  for (const child of Array.from(sel.children)) {
    if (child instanceof HTMLOptGroupElement) {
      if (child.label) out.push({ kind: 'group', key: `g-${idx++}`, label: child.label });
      for (const opt of Array.from(child.children)) {
        if (opt instanceof HTMLOptionElement) {
          out.push({
            kind: 'option',
            key: `o-${idx++}`,
            value: opt.value,
            label: opt.textContent?.trim() || opt.label || opt.value,
            disabled: child.disabled || opt.disabled,
          });
        }
      }
    } else if (child instanceof HTMLOptionElement) {
      out.push({
        kind: 'option',
        key: `o-${idx++}`,
        value: child.value,
        label: child.textContent?.trim() || child.label || child.value,
        disabled: child.disabled,
      });
    }
  }
  return out;
}

function commitSelectValue(sel: HTMLSelectElement, nextValue: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
  if (setter) setter.call(sel, nextValue);
  else sel.value = nextValue;
  sel.dispatchEvent(new Event('input', { bubbles: true }));
  sel.dispatchEvent(new Event('change', { bubbles: true }));
}

/**
 * Global enhancer that replaces every ugly native OS <select> popup across the entire app
 * (including Settings, Modals, Tools, ChessLab, Clavea, Sketchcraft & Keyflow) with Merkora's sleek .mk-select-menu.
 */
export function GlobalSelectEnhancer() {
  const listboxId = useId();
  const [activeSel, setActiveSel] = useState<HTMLSelectElement | null>(null);
  const [items, setItems] = useState<ParsedItem[]>([]);
  const [currentVal, setCurrentVal] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const [pos, setPos] = useState<{ left: number; top: number; width: number }>({ left: 0, top: 0, width: 220 });
  const activeSelRef = useRef<HTMLSelectElement | null>(null);
  const itemsRef = useRef<ParsedItem[]>(items);
  const highlightIdxRef = useRef<number>(highlightIdx);
  const handledDownSelRef = useRef<HTMLSelectElement | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  itemsRef.current = items;
  highlightIdxRef.current = highlightIdx;

  const clearAria = (sel: HTMLSelectElement) => {
    sel.removeAttribute('data-mk-open');
    sel.setAttribute('aria-expanded', 'false');
    sel.removeAttribute('aria-controls');
    sel.removeAttribute('aria-activedescendant');
  };

  const closeMenu = useCallback((refocus = false) => {
    const prev = activeSelRef.current;
    if (prev) clearAria(prev);
    activeSelRef.current = null;
    setActiveSel(null);
    if (refocus && prev?.isConnected) prev.focus();
  }, []);

  const openMenu = useCallback((sel: HTMLSelectElement) => {
    if (activeSelRef.current && activeSelRef.current !== sel) {
      clearAria(activeSelRef.current);
    }
    const parsed = readSelectItems(sel);
    if (!parsed.length) return;
    const selOptIdx = parsed.findIndex((it) => it.kind === 'option' && it.value === sel.value && !it.disabled);
    const firstEnabled = parsed.findIndex((it) => it.kind === 'option' && !it.disabled);
    const initialIdx = selOptIdx >= 0 ? selOptIdx : firstEnabled;
    sel.setAttribute('data-mk-open', '1');
    sel.setAttribute('aria-expanded', 'true');
    sel.setAttribute('aria-controls', listboxId);
    if (initialIdx >= 0) sel.setAttribute('aria-activedescendant', `${listboxId}-opt-${initialIdx}`);
    else sel.removeAttribute('aria-activedescendant');
    activeSelRef.current = sel;
    setItems(parsed);
    setCurrentVal(sel.value);
    setHighlightIdx(initialIdx);
    setActiveSel(sel);
  }, [listboxId]);

  const updatePos = useCallback(() => {
    const sel = activeSelRef.current;
    if (!sel || !sel.isConnected) {
      closeMenu(false);
      return;
    }
    const rect = sel.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(Math.max(rect.width, 196), vw - 16);
    const estH = Math.min(280, items.length * 36 + 14);
    const menuH = menuRef.current?.offsetHeight || estH;
    const spaceBelow = vh - rect.bottom - 8;
    const top =
      spaceBelow >= menuH || spaceBelow >= rect.top - 8
        ? Math.min(rect.bottom + 6, vh - menuH - 8)
        : Math.max(8, rect.top - menuH - 6);
    const left = Math.max(8, Math.min(rect.left, vw - width - 8));
    setPos({ left, top: Math.max(8, top), width });
  }, [closeMenu, items.length]);

  useLayoutEffect(() => {
    if (!activeSel) return;
    updatePos();
    const raf = requestAnimationFrame(() => {
      updatePos();
      menuRef.current?.querySelector<HTMLElement>('.mk-select-opt.on')?.scrollIntoView({ block: 'nearest' });
    });
    return () => cancelAnimationFrame(raf);
  }, [activeSel, updatePos]);

  // Keep highlighted option scrolled into view and synced with aria-activedescendant
  useEffect(() => {
    if (!activeSel) return;
    if (highlightIdx >= 0 && items[highlightIdx]?.kind === 'option') {
      activeSel.setAttribute('aria-activedescendant', `${listboxId}-opt-${highlightIdx}`);
      menuRef.current?.querySelector<HTMLElement>('.mk-select-opt.hl')?.scrollIntoView({ block: 'nearest' });
    } else {
      activeSel.removeAttribute('aria-activedescendant');
    }
  }, [activeSel, highlightIdx, items, listboxId]);

  // Capture pointer/mouse/click/keyboard triggers on any native <select> (or its <label>) in the app
  useEffect(() => {
    const toggleFromDown = (sel: HTMLSelectElement) => {
      handledDownSelRef.current = sel;
      sel.focus();
      if (activeSelRef.current === sel) closeMenu(false);
      else openMenu(sel);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const sel = findTargetSelect(e.target);
      if (!sel) return;
      e.preventDefault();
      toggleFromDown(sel);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      const sel = findTargetSelect(e.target);
      if (!sel) return;
      // Always preventDefault on mousedown so native OS <select> popup never opens
      e.preventDefault();
      if (handledDownSelRef.current !== sel) {
        toggleFromDown(sel);
      }
    };

    const onPointerCancel = () => {
      handledDownSelRef.current = null;
    };

    const onClick = (e: MouseEvent) => {
      const sel = findTargetSelect(e.target);
      if (!sel) {
        handledDownSelRef.current = null;
        return;
      }
      e.preventDefault();
      if (handledDownSelRef.current === sel) {
        // Already toggled in pointerdown/mousedown; swallow both label click and its synchronous synthetic <select> click.
        if (e.target === sel) {
          handledDownSelRef.current = null;
        } else {
          queueMicrotask(() => {
            if (handledDownSelRef.current === sel) handledDownSelRef.current = null;
          });
        }
        return;
      }
      handledDownSelRef.current = null;
      sel.focus();
      if (activeSelRef.current === sel) closeMenu(false);
      else openMenu(sel);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const cur = activeSelRef.current;
      const curItems = itemsRef.current;
      const curHighlight = highlightIdxRef.current;
      if (cur) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closeMenu(true);
          return;
        }
        if (e.key === 'Tab') {
          closeMenu(false);
          return;
        }
        const enabledIndices = curItems
          .map((it, idx) => (it.kind === 'option' && !it.disabled ? idx : -1))
          .filter((idx) => idx >= 0);
        if (!enabledIndices.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          const curPos = enabledIndices.indexOf(curHighlight);
          const nextPos =
            e.key === 'ArrowDown'
              ? (curPos + 1) % enabledIndices.length
              : (curPos - 1 + enabledIndices.length) % enabledIndices.length;
          setHighlightIdx(enabledIndices[nextPos]);
          return;
        }
        if (e.key === 'Home') {
          e.preventDefault();
          e.stopPropagation();
          setHighlightIdx(enabledIndices[0]);
          return;
        }
        if (e.key === 'End') {
          e.preventDefault();
          e.stopPropagation();
          setHighlightIdx(enabledIndices[enabledIndices.length - 1]);
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          const picked = curItems[curHighlight];
          if (picked && picked.kind === 'option' && !picked.disabled) {
            commitSelectValue(cur, picked.value);
          }
          closeMenu(true);
          return;
        }
      } else if (isEligibleSelect(e.target)) {
        if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          openMenu(e.target);
        }
      }
    };

    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('pointercancel', onPointerCancel, true);
    document.addEventListener('mousedown', onMouseDown, true);
    document.addEventListener('click', onClick, true);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('pointercancel', onPointerCancel, true);
      document.removeEventListener('mousedown', onMouseDown, true);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [closeMenu, openMenu]);

  // Outside click + resize/scroll repositioning while open
  useEffect(() => {
    if (!activeSel) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (menuRef.current?.contains(target) || activeSelRef.current?.contains(target) || findTargetSelect(target)) return;
      closeMenu(false);
    };
    const onRepos = (e: Event) => {
      if (e.type === 'scroll' && menuRef.current?.contains(e.target as Node)) return;
      updatePos();
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('resize', onRepos);
    window.addEventListener('scroll', onRepos, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('resize', onRepos);
      window.removeEventListener('scroll', onRepos, true);
    };
  }, [activeSel, closeMenu, updatePos]);

  useEffect(() => () => closeMenu(false), [closeMenu]);

  if (!activeSel) return null;

  return createPortal(
    <div
      id={listboxId}
      ref={menuRef}
      className="mk-select-menu"
      role="listbox"
      aria-label={activeSel.getAttribute('aria-label') ?? 'Auswahl'}
      style={{ left: `${pos.left}px`, top: `${pos.top}px`, width: `${pos.width}px` }}
      onMouseDown={(e) => e.preventDefault()}
    >
      {items.map((it, idx) => {
        if (it.kind === 'group') {
          return (
            <div key={it.key} className="mk-select-group-label" role="presentation">
              {it.label}
            </div>
          );
        }
        const selected = it.value === currentVal;
        const hl = idx === highlightIdx;
        return (
          <button
            id={`${listboxId}-opt-${idx}`}
            key={it.key}
            type="button"
            role="option"
            aria-selected={selected}
            disabled={it.disabled}
            className={`mk-select-opt${selected ? ' on' : ''}${hl ? ' hl' : ''}`}
            onMouseEnter={() => setHighlightIdx(idx)}
            onClick={() => {
              if (it.disabled) return;
              commitSelectValue(activeSel, it.value);
              closeMenu(true);
            }}
          >
            <span className="mk-select-opt-main">
              <span className="mk-select-opt-copy">
                <span>{it.label}</span>
              </span>
            </span>
            {selected && <IconCheck size={14} className="mk-select-check" />}
          </button>
        );
      })}
    </div>,
    document.body,
  );
}
