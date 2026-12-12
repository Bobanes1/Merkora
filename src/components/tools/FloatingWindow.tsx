import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { clampPos, TOOL_WINDOW_META, toolWindows, type ToolWindowId, type ToolWindowState } from '../../lib/toolWindows';
import { IconClose, IconMinus, IconPopout } from '../Icons';

type DocPipApi = {
  requestWindow: (opts?: { width?: number; height?: number }) => Promise<Window>;
};

function syncDocumentThemeToPopup(targetDoc: Document) {
  const srcRoot = document.documentElement;
  const dstRoot = targetDoc.documentElement;
  dstRoot.className = srcRoot.className;
  dstRoot.style.colorScheme = srcRoot.style.colorScheme;
  for (const attr of ['data-theme', 'data-accent', 'data-palette', 'data-experience']) {
    const val = srcRoot.getAttribute(attr);
    if (val !== null) dstRoot.setAttribute(attr, val);
    else dstRoot.removeAttribute(attr);
  }
  if (targetDoc.body) targetDoc.body.style.background = '';
}

function copyStylesToPopup(targetDoc: Document) {
  syncDocumentThemeToPopup(targetDoc);
  for (const node of Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))) {
    targetDoc.head.appendChild(node.cloneNode(true));
  }
}

type Props = {
  id: ToolWindowId;
  win: ToolWindowState;
  title: string;
  badge?: string;
  icon?: ReactNode;
  defaultPos: { right: number; bottom?: number; top?: number };
  width?: number;
  children: ReactNode;
};

/**
 * Draggable, minimizable floating popup window for Merkora Tools.
 * Supports floating above other apps/minimized browser via Document Picture-in-Picture (Chromium)
 * or standalone popup window fallback, and hides in-app when Desktop OS window mode (`win.detached`) is active.
 */
export function FloatingWindow({ id, win, title, badge, icon, defaultPos, width = 340, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const [pipWin, setPipWin] = useState<Window | null>(null);

  // safety net: releasing the mouse anywhere ends a drag
  useEffect(() => {
    const end = () => (drag.current = null);
    window.addEventListener('pointerup', end);
    window.addEventListener('blur', end);
    return () => {
      window.removeEventListener('pointerup', end);
      window.removeEventListener('blur', end);
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (win.x == null || win.y == null || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const maxX = Math.max(8, window.innerWidth - rect.width - 8);
      const maxY = Math.max(8, window.innerHeight - 48);
      const nx = Math.min(Math.max(8, win.x), maxX);
      const ny = Math.min(Math.max(8, win.y), maxY);
      if (nx !== win.x || ny !== win.y) toolWindows.move(id, nx, ny);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [id, win.x, win.y]);

  // Keep PiP window theme attributes in sync & clean up when FloatingWindow closes
  useEffect(() => {
    if (!pipWin) return;
    if (!win.open) {
      pipWin.close();
      setPipWin(null);
      return;
    }
    const obs = new MutationObserver(() => syncDocumentThemeToPopup(pipWin.document));
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme', 'data-accent', 'data-palette', 'data-experience'],
    });
    const onHide = () => setPipWin(null);
    pipWin.addEventListener('pagehide', onHide);
    return () => {
      obs.disconnect();
      pipWin.removeEventListener('pagehide', onHide);
    };
  }, [pipWin, win.open]);

  if (!win.open || win.detached) return null;

  const detachToFloatingWindow = async () => {
    if (pipWin) {
      pipWin.close();
      setPipWin(null);
      return;
    }
    const meta = TOOL_WINDOW_META[id];
    const pipApi = (window as unknown as { documentPictureInPicture?: DocPipApi }).documentPictureInPicture;
    if (pipApi?.requestWindow) {
      try {
        const w = await pipApi.requestWindow({ width: meta.width, height: meta.height });
        copyStylesToPopup(w.document);
        w.document.title = `${title} · Merkora`;
        w.document.body.style.margin = '0';
        w.document.body.style.overflow = 'hidden';
        setPipWin(w);
        return;
      } catch {
        /* fallback below if PiP blocked or unsupported */
      }
    }
    const pop = window.open(
      `/popup/${id}`,
      `merkora-popup-${id}`,
      `popup=yes,width=${meta.width},height=${meta.height},resizable=yes`,
    );
    if (pop) {
      pop.focus();
      toolWindows.close(id);
    }
  };

  if (pipWin) {
    return createPortal(
      <div className="native-tool-popup pip-tool-popup" data-mode={id}>
        <header className="tool-win-head native-tool-popup-head">
          <span className="tool-win-title">
            {icon && (
              <span className="tool-win-ico" aria-hidden="true">
                {icon}
              </span>
            )}
            <b>{title}</b>
            {badge && <span className="tool-win-badge">{badge}</span>}
          </span>
          <span className="tool-win-actions">
            <button
              type="button"
              className="icon-btn sm"
              aria-label="Zurück in die App andocken"
              title="Zurück in die App andocken"
              onClick={() => {
                pipWin.close();
                setPipWin(null);
              }}
            >
              <IconPopout size={13} />
            </button>
            <button
              type="button"
              className="icon-btn sm"
              aria-label="Schließen"
              title="Schließen"
              onClick={() => {
                pipWin.close();
                setPipWin(null);
                toolWindows.close(id);
              }}
            >
              <IconClose size={14} />
            </button>
          </span>
        </header>
        <div className="native-tool-popup-body">{children}</div>
      </div>,
      pipWin.document.body,
    );
  }

  // Dragging by the title bar. The pointer is captured by the title bar itself (not the whole window), so
  // move and release always reach these handlers; any end of the gesture stops dragging.
  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    toolWindows.focus(id);
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    drag.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* not supported: the window listener below still ends the drag */
    }
    e.preventDefault();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (!drag.current || !ref.current) return;
    // the button is no longer pressed (release happened outside the window): stop
    if (e.pointerType === 'mouse' && e.buttons === 0) return stopDrag();
    const rect = ref.current.getBoundingClientRect();
    const p = clampPos(e.clientX - drag.current.dx, e.clientY - drag.current.dy, rect.width, window.innerWidth, window.innerHeight);
    toolWindows.move(id, p.x, p.y);
  };

  const stopDrag = (e?: ReactPointerEvent<HTMLElement>) => {
    drag.current = null;
    if (e) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
    }
  };

  const style: React.CSSProperties =
    win.x != null && win.y != null
      ? { left: win.x, top: win.y, zIndex: win.z, width: win.minimized ? undefined : width }
      : {
          right: defaultPos.right,
          bottom: defaultPos.bottom,
          top: defaultPos.top,
          zIndex: win.z,
          width: win.minimized ? undefined : width,
        };

  return (
    <section
      ref={ref}
      className={`tool-win ${win.minimized ? 'minimized' : ''}`}
      data-mode={id}
      style={style}
      aria-label={title}
      onMouseDown={() => toolWindows.focus(id)}
    >
      <header
        className="tool-win-head"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onLostPointerCapture={() => (drag.current = null)}
      >
        <span className="tool-win-title">
          {icon && (
            <span className="tool-win-ico" aria-hidden="true">
              {icon}
            </span>
          )}
          <b>{title}</b>
          {badge && <span className="tool-win-badge">{badge}</span>}
        </span>
        <span className="tool-win-actions">
          <button
            type="button"
            className="icon-btn sm"
            aria-label="Immer sichtbar (als schwebendes Fenster abdocken)"
            title="Immer sichtbar (abdocken – bleibt beim Minimieren sichtbar)"
            onClick={() => void detachToFloatingWindow()}
          >
            <IconPopout size={13} />
          </button>
          <button
            type="button"
            className="icon-btn sm"
            aria-label={win.minimized ? 'Vergrößern' : 'Minimieren'}
            title={win.minimized ? 'Vergrößern' : 'Minimieren'}
            onClick={() => toolWindows.toggleMinimize(id)}
          >
            <IconMinus size={14} />
          </button>
          <button
            type="button"
            className="icon-btn sm"
            aria-label="Schließen"
            title="Schließen"
            onClick={() => toolWindows.close(id)}
          >
            <IconClose size={14} />
          </button>
        </span>
      </header>
      {!win.minimized && <div className="tool-win-body">{children}</div>}
    </section>
  );
}
