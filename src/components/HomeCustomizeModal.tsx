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
  const visibleIds = order.filter((id) => !hidden.has(id));
  const hiddenIds = order.filter((id) => hidden.has(id));
  const activePresetId =
    HOME_PRESETS.find((p) => {
      if (p.hidden.length !== hidden.size || !p.hidden.every((id) => hidden.has(id))) return false;
      const presetVisible = p.order.filter((id) => !p.hidden.includes(id));
      return presetVisible.length === visibleIds.length && presetVisible.every((id, idx) => id === visibleIds[idx]);
    })?.id ?? null;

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
      homeHidden: [...p.hidden],
      homeOrder: [...p.order],
      cockpitHidden: p.hidden.includes('cockpit'),
    });
  };

  const resetAll = () => {
    setSettings({
      homeHidden: undefined,
      homeOrder: undefined,
      cockpitHidden: undefined,
      hideHomeReef: undefined,
    });
  };

  const toggleWidget = (id: HomeWidgetId, visible: boolean) => {
    setSettings(buildHomeWidgetPatch(settings, id, visible));
  };

  const moveVisible = (id: HomeWidgetId, dir: -1 | 1) => {
    const nextVisible = moveHomeWidget(visibleIds, id, dir);
    setSettings({ homeOrder: [...nextVisible, ...hiddenIds] });
  };

  const startDrag = (e: ReactPointerEvent<HTMLLIElement>, id: HomeWidgetId) => {
    if (settlingRef.current || visibleIds.length < 2) return;
    const target = e.target as HTMLElement;
    if (target.closest('input, button, a')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const viaGrip = !!target.closest('.home-cust-grip');
    if (e.pointerType !== 'mouse' && !viaGrip) return;
    e.preventDefault();

    const listEl = listRef.current;
    const rows = Array.from(listEl?.querySelectorAll<HTMLLIElement>('[data-widget-id]') ?? []);
    const fromIdx = visibleIds.indexOf(id);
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
    let engaged = viaGrip;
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

    if (engaged) {
      setDragId(id);
      setSettlingId(null);
    }

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      if (!engaged) {
        if (Math.abs(ev.clientY - startY) < 4) return;
        engaged = true;
        setDragId(id);
        setSettlingId(null);
      }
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
      if (!engaged) {
        if (cleanupDragRef.current === fullCleanup) cleanupDragRef.current = null;
        return;
      }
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
          const nextVisible = reorderHomeWidget(visibleIds, id, commitIdx);
          setSettings({ homeOrder: [...nextVisible, ...hiddenIds] });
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
          'Wähle eine Vorlage, aktiviere Bereiche links und ziehe Einträge per Drag & Drop an die gewünschte Position.',
          'Pick a preset, toggle sections on the left, and drag & drop rows anywhere to reorder.',
          'Choisissez un modèle, activez les sections à gauche et glissez-déposez les éléments pour les réorganiser.',
        )}
      </p>

      <div className="home-cust-presets" role="group" aria-label={l('Vorlagen für die Startseite', 'Home presets', 'Modèles d’accueil')}>
        {HOME_PRESETS.map((p) => {
          const isActive = activePresetId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={isActive}
              className={`chip sm${isActive ? ' on' : ''}`}
              onClick={() => applyPreset(p.id)}
            >
              {p.id === 'default'
                ? l('Standard · Ruhig', 'Default · Calm', 'Défaut · Calme')
                : p.id === 'all'
                  ? l('Cockpit · Alle', 'Cockpit · All', 'Cockpit · Tout')
                  : p.id === 'focus'
                    ? l('Fokus & Planung', 'Focus & Planning', 'Focus & Planif.')
                    : p.id === 'minimal'
                      ? l('Minimalistisch', 'Minimal', 'Minimaliste')
                      : p.label}
            </button>
          );
        })}
      </div>

      <div className="home-cust-section-head">
        <span>{l('Start-Banner', 'Start Banner', 'Bannière d’accueil')}</span>
      </div>
      <ul className="home-cust-list" style={{ marginBottom: 14 }}>
        <li className={`home-cust-row is-static${settings.hideHomeReef ? ' is-off' : ''}`}>
          <label className="home-cust-toggle">
            <input
              type="checkbox"
              checked={!settings.hideHomeReef}
              aria-label={l('Korallenriffe im Start-Banner', 'Coral reefs in start banner', 'Récifs coralliens dans la bannière')}
              onChange={(e) => setSettings({ hideHomeReef: !e.target.checked })}
            />
            <span>
              <b>{l('Korallenriffe im Start-Banner', 'Coral reefs in start banner', 'Récifs coralliens dans la bannière')}</b>
              <small className="muted">
                {l(
                  'Zeigt deine Kurse als leuchtende Gedächtnis-Korallenriffe mit Vergessens-Nebel im Meeres-Banner',
                  'Shows your courses as glowing memory coral reefs with forgetting mist in the ocean banner',
                  'Affiche tes cours en récifs lumineux avec brume d’oubli dans la bannière marine',
                )}
              </small>
            </span>
          </label>
        </li>
      </ul>

      <div className="home-cust-section-head">
        <span>{l('Auf deiner Startseite', 'On your home page', 'Sur votre accueil')}</span>
        <small className="muted">{visibleIds.length}</small>
      </div>
      {visibleIds.length > 0 ? (
        <ul ref={listRef} className={`home-cust-list${dragId ? ' is-dragging' : ''}`}>
          {visibleIds.map((id) => {
            const meta = homeWidgetCopy(id, lang);
            const isDragging = dragId === id;
            const isSettling = settlingId === id;
            return (
              <li
                key={id}
                data-widget-id={id}
                tabIndex={0}
                aria-label={`${meta.label} (${l('Zum Sortieren ziehen oder Pfeiltasten nutzen', 'Drag to reorder or use arrow keys', 'Glisser pour réorganiser')})`}
                onPointerDown={(e) => startDrag(e, id)}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    moveVisible(id, -1);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    moveVisible(id, 1);
                  }
                }}
                className={`home-cust-row${isDragging ? ' is-dragging' : ''}${isSettling ? ' is-settling' : ''}`}
              >
                <div className="home-cust-toggle">
                  <input
                    type="checkbox"
                    checked
                    aria-label={meta.label}
                    onChange={(e) => toggleWidget(id, e.target.checked)}
                  />
                  <span>
                    <b>{meta.label}</b>
                    <small className="muted">{meta.desc}</small>
                  </span>
                </div>
                <div className="home-cust-move">
                  <span className="home-cust-grip" aria-hidden="true" title={l('Zum Sortieren ziehen', 'Drag to reorder', 'Glisser pour réorganiser')}>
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
      ) : (
        <p className="muted small" style={{ margin: '4px 0 12px' }}>
          {l('Alle Bereiche sind ausgeblendet – aktiviere unten mindestens einen Bereich.', 'All sections are hidden – enable at least one below.', 'Toutes les sections sont masquées.')}
        </p>
      )}

      {hiddenIds.length > 0 && (
        <>
          <div className="home-cust-section-head is-hidden">
            <span>{l('Ausgeblendet', 'Hidden', 'Masqués')}</span>
            <small className="muted">{hiddenIds.length}</small>
          </div>
          <ul className="home-cust-list home-cust-list-hidden">
            {hiddenIds.map((id) => {
              const meta = homeWidgetCopy(id, lang);
              return (
                <li key={id} className="home-cust-row is-off is-static">
                  <label className="home-cust-toggle">
                    <input
                      type="checkbox"
                      checked={false}
                      aria-label={meta.label}
                      onChange={(e) => toggleWidget(id, e.target.checked)}
                    />
                    <span>
                      <b>{meta.label}</b>
                      <small className="muted">{meta.desc}</small>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Modal>
  );
}
