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
  chromeless?: boolean;
  renderContent?: (ctx: {
    detach: () => void;
    close: () => void;
    isPip: boolean;
    dockFromPip: () => void;
  }) => ReactNode;
  children?: ReactNode;
};

/**
 * Draggable, minimizable floating popup window for Merkora Tools.
 * Supports floating above other apps/minimized browser via Document Picture-in-Picture (Chromium)
 * or standalone popup window fallback, and hides in-app when Desktop OS window mode (`win.detached`) is active.
 */
export function FloatingWindow({
  id,
  win,
  title,
  badge,
  icon,
  defaultPos,
  width = 340,
  chromeless = false,
  renderContent,
  children,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ dx: number; dy: number; startX: number; startY: number } | null>(null);
  const lastMovedRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [pipWin, setPipWin] = useState<Window | null>(null);

  // Global window pointer listeners during drag so fast mouse moves, re-renders, or capture loss never drop the drag
  useEffect(() => {
    if (!dragging) return;
    const prevSelect = document.body.style.userSelect;
    document.body.style.userSelect = 'none';

    const onMove = (e: PointerEvent) => {
      const d = drag.current;
      const el = ref.current;
      if (!d || !el) return;
      if (e.pointerType === 'mouse' && e.buttons === 0) {
        drag.current = null;
        setDragging(false);
        return;
      }
      if (!lastMovedRef.current && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) >= 4) {
        lastMovedRef.current = true;
      }
      const rect = el.getBoundingClientRect();
      const p = clampPos(e.clientX - d.dx, e.clientY - d.dy, rect.width, window.innerWidth, window.innerHeight);
      toolWindows.move(id, p.x, p.y);
    };

    const onEnd = () => {
      drag.current = null;
      setDragging(false);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    window.addEventListener('blur', onEnd);
    return () => {
      document.body.style.userSelect = prevSelect;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      window.removeEventListener('blur', onEnd);
    };
  }, [dragging, id]);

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
    const measuredRect = chromeless && ref.current ? ref.current.getBoundingClientRect() : null;
    const popW = measuredRect ? Math.max(216, Math.ceil(measuredRect.width)) : meta.width;
    const popH = measuredRect ? Math.max(96, Math.ceil(measuredRect.height)) : meta.height;
    // Prefer a real second browser/OS window with native titlebar, minimize & taskbar entry
    const pop = window.open(
      `/popup/${id}`,
      `merkora-popup-${id}`,
      `popup=yes,width=${popW},height=${popH},resizable=yes,menubar=no,toolbar=no,location=no,status=no`,
    );
    if (pop) {
      pop.focus();
      toolWindows.close(id);
      return;
    }
    // Fallback to Document Picture-in-Picture if browser popup was blocked
    const pipApi = (window as unknown as { documentPictureInPicture?: DocPipApi }).documentPictureInPicture;
    if (pipApi?.requestWindow) {
      try {
        const w = await pipApi.requestWindow({ width: popW, height: popH });
        copyStylesToPopup(w.document);
        w.document.title = `${title} – Merkora`;
        w.document.body.style.margin = '0';
        w.document.body.style.overflow = 'hidden';
        setPipWin(w);
      } catch {
        /* stay in-app if both are blocked */
      }
    }
  };

  const content = renderContent
    ? renderContent({
        detach: () => void detachToFloatingWindow(),
        close: () => {
          if (pipWin) {
            pipWin.close();
            setPipWin(null);
          }
          toolWindows.close(id);
        },
        isPip: !!pipWin,
        dockFromPip: () => {
          if (pipWin) {
            pipWin.close();
            setPipWin(null);
          }
        },
      })
    : children;

  if (pipWin) {
    if (chromeless) {
      return createPortal(
        <div className="native-tool-popup pip-tool-popup chromeless" data-mode={id}>
          <div className="native-tool-popup-body">{content}</div>
        </div>,
        pipWin.document.body,
      );
    }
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
        <div className="native-tool-popup-body">{content}</div>
      </div>,
      pipWin.document.body,
    );
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (
      (e.target as HTMLElement).closest('button, input, select, textarea, a, [role="slider"], .snd-radio-dial') ||
      (e.pointerType === 'mouse' && e.button !== 0)
    ) {
      return;
    }
    toolWindows.focus(id);
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    lastMovedRef.current = false;
    drag.current = {
      dx: e.clientX - rect.left,
      dy: e.clientY - rect.top,
      startX: e.clientX,
      startY: e.clientY,
    };
    setDragging(true);
    e.preventDefault();
  };

  const onHeaderClick = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (win.minimized && !lastMovedRef.current) {
      toolWindows.toggleMinimize(id);
    }
  };

  const onHeaderDoubleClick = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    toolWindows.toggleMinimize(id);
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
      className={`tool-win${chromeless ? ' chromeless' : ''}${win.minimized ? ' minimized' : ''}${dragging ? ' dragging' : ''}`}
      data-mode={id}
      style={style}
      aria-label={title}
      onMouseDown={() => toolWindows.focus(id)}
      onPointerDown={chromeless ? onPointerDown : undefined}
    >
      {!chromeless && (
        <header
          className="tool-win-head"
          onPointerDown={onPointerDown}
          onClick={onHeaderClick}
          onDoubleClick={onHeaderDoubleClick}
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
              aria-label="Als eigenes Merkora-Fenster öffnen"
              title="Als eigenes Merkora-Fenster öffnen (mit Taskleisten-Eintrag & freiem Verschieben)"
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
      )}
      {(!win.minimized || chromeless) && <div className="tool-win-body">{content}</div>}
    </section>
  );
}
