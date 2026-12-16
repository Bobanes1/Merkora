import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useAmbient } from '../lib/ambient';
import { inTauri, isAndroid, resizeDesktopToolWindow, setDesktopToolWindowPin } from '../lib/desktop';
import { fmtClock, usePomodoro } from '../lib/pomodoro';
import { remaining } from '../lib/pomodoroRule';
import { useStore } from '../lib/store';
import { TOOL_WINDOW_META, type ToolWindowId } from '../lib/toolWindows';
import { IconChecklist, IconHeadphones, IconLock, IconNote, IconSparkle, IconTarget, IconTimer } from '../components/Icons';
import { CalculatorTool } from '../components/tools/CalculatorTool';
import { CompanionTool } from '../components/tools/CompanionTool';
import { PomodoroTool } from '../components/tools/PomodoroTool';
import { ScratchpadTool } from '../components/tools/ScratchpadTool';
import { SoundsTool } from '../components/tools/SoundsTool';
import { TodoTool } from '../components/tools/TodoTool';

const TOOL_ICONS: Record<ToolWindowId, ReactNode> = {
  pomodoro: <IconTimer size={15} />,
  todos: <IconChecklist size={15} />,
  sounds: <IconHeadphones size={15} />,
  notes: <IconNote size={15} />,
  calc: <IconTarget size={15} />,
  companion: <IconSparkle size={15} />,
};

/**
 * Standalone secondary Merkora window rendered inside an independent Desktop OS window (or browser popup window)
 * with native OS titlebar, taskbar icon, minimize/restore, and optional always-on-top pinning.
 */
export default function ToolPopup() {
  const { toolId } = useParams<{ toolId: string }>();
  const id: ToolWindowId =
    toolId && toolId in TOOL_WINDOW_META ? (toolId as ToolWindowId) : 'pomodoro';
  const meta = TOOL_WINDOW_META[id];

  const [pinned, setPinned] = useState(() => id === 'companion' && inTauri && !isAndroid);
  const p = usePomodoro();
  const amb = useAmbient();
  const openTodos = useStore((s) => (s.data.todos ?? []).filter((t) => !t.doneAt).length);

  useEffect(() => {
    document.title = `${meta.title} – Merkora`;
  }, [meta.title]);

  const badge =
    id === 'pomodoro'
      ? p.running
        ? fmtClock(remaining(p, Date.now()))
        : undefined
      : id === 'todos'
        ? openTodos > 0
          ? String(openTodos)
          : undefined
        : id === 'sounds'
          ? (() => {
              const cnt = Object.keys(amb.playing).length;
              return cnt > 0 ? (amb.paused ? 'Pause' : `${cnt} aktiv`) : undefined;
            })()
          : undefined;

  const isDesktopWin = inTauri && !isAndroid;
  const isChromeless = id === 'sounds' || id === 'pomodoro';

  useEffect(() => {
    if (id === 'companion' && isDesktopWin) {
      void setDesktopToolWindowPin('companion', true);
    }
  }, [id, isDesktopWin]);
  const fitWrapRef = useRef<HTMLDivElement>(null);
  const lastSizedHeightRef = useRef<number>(0);

  const togglePin = () => {
    const next = !pinned;
    setPinned(next);
    if (isDesktopWin) void setDesktopToolWindowPin(id, next);
  };

  useEffect(() => {
    if (!isChromeless) return;
    const el = fitWrapRef.current;
    if (!el) return;

    const minW = id === 'pomodoro' ? 224 : 260;
    const minH = id === 'sounds' ? 92 : 196;

    const syncHeight = () => {
      const targetH = Math.min(540, Math.max(minH, Math.ceil(el.getBoundingClientRect().height)));
      if (Math.abs(targetH - lastSizedHeightRef.current) <= 2) return;
      lastSizedHeightRef.current = targetH;
      const targetW = Math.max(minW, window.innerWidth || minW);
      if (isDesktopWin) {
        void resizeDesktopToolWindow(id, targetW, targetH);
      } else if (typeof window !== 'undefined' && window.opener && !window.opener.closed) {
        try {
          const chromeW = Math.max(0, window.outerWidth - window.innerWidth);
          const chromeH = Math.max(0, window.outerHeight - window.innerHeight);
          window.resizeTo(targetW + chromeW, targetH + chromeH);
        } catch {
          /* ignore browser restrictions */
        }
      }
    };

    syncHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [id, isChromeless, isDesktopWin]);

  const pinActionBtn = isDesktopWin ? (
    <button
      type="button"
      className={`snd-mini-win-btn${pinned ? ' on' : ''}`}
      aria-pressed={pinned}
      aria-label={pinned ? 'Nicht mehr im Vordergrund halten' : 'Immer im Vordergrund halten'}
      title={pinned ? 'Fenster bleibt über anderen Apps (klicken zum Lösen)' : 'Fenster immer im Vordergrund halten'}
      onClick={togglePin}
    >
      <IconLock size={12} />
    </button>
  ) : undefined;

  return (
    <div className={`native-tool-popup${isChromeless ? ' chromeless' : ''}`} data-mode={id}>
      {!isChromeless && (
        <header className="tool-win-head native-tool-popup-head">
          <span className="tool-win-title">
            <span className="tool-win-ico" aria-hidden="true">
              {TOOL_ICONS[id]}
            </span>
            <b>{meta.title}</b>
            {badge && <span className="tool-win-badge">{badge}</span>}
          </span>
          {isDesktopWin && (
            <span className="tool-win-actions">
              <button
                type="button"
                className={`tool-win-pin-pill${pinned ? ' on' : ''}`}
                aria-pressed={pinned}
                aria-label={pinned ? 'Nicht mehr im Vordergrund halten' : 'Immer im Vordergrund halten'}
                title={pinned ? 'Fenster bleibt über anderen Apps (klicken zum Lösen)' : 'Fenster immer im Vordergrund halten'}
                onClick={togglePin}
              >
                <IconLock size={12} />
                <span>{pinned ? 'Angeheftet' : 'Vordergrund'}</span>
              </button>
            </span>
          )}
        </header>
      )}
      <div className="native-tool-popup-body">
        {id === 'pomodoro' && (
          <div ref={fitWrapRef} className="native-tool-popup-fit">
            <PomodoroTool compact popupActions={pinActionBtn} />
          </div>
        )}
        {id === 'todos' && <TodoTool compact />}
        {id === 'sounds' && (
          <div ref={fitWrapRef} className="native-tool-popup-fit">
            <SoundsTool compact popupActions={pinActionBtn} />
          </div>
        )}
        {id === 'notes' && <ScratchpadTool compact />}
        {id === 'calc' && <CalculatorTool compact />}
        {id === 'companion' && <CompanionTool />}
      </div>
    </div>
  );
}
