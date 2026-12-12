import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  buildHomeWidgetPatch,
  HOME_PRESETS,
  homeWidgetCopy,
  moveHomeWidget,
  reorderHomeWidget,
  resolveHomeLayout,
  type HomeWidgetId,
} from '../lib/homeLayout';
import { setSettings, useStore } from '../lib/store';
import { useT } from '../lib/i18n';
import { Modal } from './Modal';

/** Modal for showing/hiding and reordering Dashboard sections plus 1-click presets. */
export function HomeCustomizeModal({ onClose }: { onClose: () => void }) {
  const settings = useStore((s) => s.data.settings);
  const { lang, l, t } = useT();
  const { order, hidden } = resolveHomeLayout(settings);
  const [dragId, setDragId] = useState<HomeWidgetId | null>(null);
  const [settlingId, setSettlingId] = useState<HomeWidgetId | null>(null);
  const settlingRef = useRef(false);
  const listRef = useRef<HTMLUListElement | null>(null);
  const cleanupDragRef = useRef<(() => void) | null>(null);

  useEffect(() => () => cleanupDragRef.current?.(), []);

  const applyPreset = (presetId: (typeof HOME_PRESETS)[number]['id']) => {
    const p = HOME_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setSettings({
      homeHidden: p.hidden.length ? [...p.hidden] : undefined,
      homeOrder: [...p.order],
      cockpitHidden: p.hidden.includes('cockpit'),
    });
  };

  const resetAll = () => {
    setSettings({
      homeHidden: undefined,
      homeOrder: undefined,
      cockpitHidden: false,
    });
  };

  const toggleWidget = (id: HomeWidgetId, visible: boolean) => {
    setSettings(buildHomeWidgetPatch(settings, id, visible));
  };

  const move = (id: HomeWidgetId, dir: -1 | 1) => {
    setSettings({ homeOrder: moveHomeWidget(order, id, dir) });
  };

  const startDrag = (e: ReactPointerEvent<HTMLSpanElement>, id: HomeWidgetId) => {
    if (settlingRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();

    const listEl = listRef.current;
    const rows = Array.from(listEl?.querySelectorAll<HTMLLIElement>('[data-widget-id]') ?? []);
    const fromIdx = order.indexOf(id);
    const draggedEl = rows[fromIdx];
    if (!listEl || !draggedEl || fromIdx < 0) return;

    cleanupDragRef.current?.();
    const listRect = listEl.getBoundingClientRect();
    const baseRects = rows.map((r) => r.getBoundingClientRect());
    const draggedRect = baseRects[fromIdx];
    const gapPx = rows.length > 1 ? Math.max(0, baseRects[1].top - baseRects[0].bottom) : 8;
    const shiftPx = draggedRect.height + gapPx;
    const minDy = listRect.top - draggedRect.top - 8;
    const maxDy = listRect.bottom - draggedRect.bottom + 8;
    const startY = e.clientY;
    const pointerId = e.pointerId;
    let currentTarget = fromIdx;
    let lastDy = 0;
    let settleTimer: number | null = null;

    const applySiblingShifts = (targetIdx: number) => {
      for (let i = 0; i < rows.length; i++) {
        if (i === fromIdx) continue;
        if (targetIdx > fromIdx && i > fromIdx && i <= targetIdx) {
          rows[i].style.transform = `translate3d(0, -${shiftPx}px, 0)`;
        } else if (targetIdx < fromIdx && i >= targetIdx && i < fromIdx) {
          rows[i].style.transform = `translate3d(0, ${shiftPx}px, 0)`;
        } else {
          rows[i].style.transform = '';
        }
      }
    };

    const clearRowStyles = () => {
      for (const r of rows) {
        r.style.transition = '';
        r.style.transform = '';
      }
    };

    setDragId(id);
    setSettlingId(null);

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      lastDy = Math.max(minDy, Math.min(maxDy, ev.clientY - startY));
      draggedEl.style.transform = `translate3d(0, ${lastDy}px, 0) scale(1.015)`;

      const draggedCenterY = draggedRect.top + draggedRect.height / 2 + lastDy;
      let nextTarget = fromIdx;
      for (let i = 0; i < baseRects.length; i++) {
        const mid = baseRects[i].top + baseRects[i].height / 2;
        if (i < fromIdx && draggedCenterY < mid) nextTarget = Math.min(nextTarget, i);
        else if (i > fromIdx && draggedCenterY > mid) nextTarget = Math.max(nextTarget, i);
      }
      if (nextTarget !== currentTarget) {
        currentTarget = nextTarget;
        applySiblingShifts(currentTarget);
      }
    };

    const detachListeners = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
    };

    const fullCleanup = () => {
      detachListeners();
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
        settleTimer = null;
      }
      settlingRef.current = false;
      clearRowStyles();
      if (cleanupDragRef.current === fullCleanup) cleanupDragRef.current = null;
    };

    const finish = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      detachListeners();
      const commitIdx = ev.type === 'pointerup' ? currentTarget : fromIdx;
      if (ev.type === 'pointercancel') applySiblingShifts(fromIdx);

      const finalDy =
        commitIdx > fromIdx
          ? baseRects[commitIdx].bottom - draggedRect.height - draggedRect.top
          : commitIdx < fromIdx
            ? baseRects[commitIdx].top - draggedRect.top
            : 0;

      if (Math.abs(lastDy - finalDy) < 1 && commitIdx === fromIdx) {
        clearRowStyles();
        setDragId(null);
        setSettlingId(null);
        if (cleanupDragRef.current === fullCleanup) cleanupDragRef.current = null;
        return;
      }

      settlingRef.current = true;
      setSettlingId(id);
      draggedEl.style.transition =
        'transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease, border-color 180ms ease';
      draggedEl.style.transform = `translate3d(0, ${finalDy}px, 0) scale(1)`;

      settleTimer = window.setTimeout(() => {
        settleTimer = null;
        for (const r of rows) {
          r.style.transition = 'none';
          r.style.transform = '';
        }
        if (commitIdx !== fromIdx) {
          setSettings({ homeOrder: reorderHomeWidget(order, id, commitIdx) });
        }
        settlingRef.current = false;
        setDragId(null);
        setSettlingId(null);
        if (cleanupDragRef.current === fullCleanup) cleanupDragRef.current = null;
        requestAnimationFrame(() => {
          for (const r of rows) r.style.transition = '';
        });
      }, 185);
    };

    cleanupDragRef.current = fullCleanup;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  };

  return (
    <Modal
      title={l('Startseite anpassen', 'Customize Home', 'Personnaliser l’accueil')}
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn ghost sm" style={{ marginRight: 'auto' }} onClick={resetAll}>
            {l('Zurücksetzen', 'Reset', 'Réinitialiser')}
          </button>
          <button type="button" className="btn primary" onClick={onClose}>
            {t('act.done')}
          </button>
        </>
      }
    >
      <p className="muted small" style={{ marginTop: 0 }}>
        {l(
          'Wähle eine Vorlage, schalte Bereiche links ein oder aus und verschiebe sie rechts per Drag & Drop.',
          'Pick a preset, toggle widgets on the left, or drag & drop to reorder on the right.',
          'Choisissez un modèle, activez les sections ou glissez pour réorganiser.',
        )}
      </p>

      <div className="home-cust-presets" role="group" aria-label={l('Vorlagen für die Startseite', 'Home presets', 'Modèles d’accueil')}>
        {HOME_PRESETS.map((p) => (
          <button key={p.id} type="button" className="chip sm" onClick={() => applyPreset(p.id)}>
            {p.id === 'default' ? l('Standard · Alle', 'Default · All', 'Défaut · Tout') : p.id === 'focus' ? l('Fokus & Planung', 'Focus & Planning', 'Focus & Planif.') : l('Minimalistisch', 'Minimal', 'Minimaliste')}
          </button>
        ))}
      </div>

      <ul ref={listRef} className={`home-cust-list${dragId ? ' is-dragging' : ''}`}>
        {order.map((id, idx) => {
          const meta = homeWidgetCopy(id, lang);
          const visible = !hidden.has(id);
          const isDragging = dragId === id;
          const isSettling = settlingId === id;
          return (
            <li
              key={id}
              data-widget-id={id}
              className={`home-cust-row${visible ? '' : ' is-off'}${isDragging ? ' is-dragging' : ''}${isSettling ? ' is-settling' : ''}`}
            >
              <label className="home-cust-toggle">
                <input
                  type="checkbox"
                  checked={visible}
                  onChange={(e) => toggleWidget(id, e.target.checked)}
                />
                <span>
                  <b>{meta.label}</b>
                  <small className="muted">{meta.desc}</small>
                </span>
              </label>
              <div className="home-cust-move">
                <button
                  type="button"
                  className="btn ghost sm"
                  disabled={idx === 0}
                  aria-label={`${meta.label} nach oben`}
                  title="Nach oben"
                  onClick={() => move(id, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn ghost sm"
                  disabled={idx === order.length - 1}
                  aria-label={`${meta.label} nach unten`}
                  title="Nach unten"
                  onClick={() => move(id, 1)}
                >
                  ↓
                </button>
                <span
                  className="home-cust-grip"
                  role="button"
                  tabIndex={-1}
                  aria-label={`${meta.label} ziehen`}
                  title="Zum Sortieren ziehen"
                  onPointerDown={(e) => startDrag(e, id)}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                    <circle cx="4.5" cy="3" r="1.2" />
                    <circle cx="9.5" cy="3" r="1.2" />
                    <circle cx="4.5" cy="7" r="1.2" />
                    <circle cx="9.5" cy="7" r="1.2" />
                    <circle cx="4.5" cy="11" r="1.2" />
                    <circle cx="9.5" cy="11" r="1.2" />
                  </svg>
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}
