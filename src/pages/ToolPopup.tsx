import { useState, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useAmbient } from '../lib/ambient';
import { closeDesktopToolWindow, inTauri, isAndroid, setDesktopToolWindowPin } from '../lib/desktop';
import { fmtClock, usePomodoro } from '../lib/pomodoro';
import { remaining } from '../lib/pomodoroRule';
import { useStore } from '../lib/store';
import { TOOL_WINDOW_META, type ToolWindowId } from '../lib/toolWindows';
import { IconChecklist, IconClose, IconHeadphones, IconLock, IconNote, IconTarget, IconTimer } from '../components/Icons';
import { CalculatorTool } from '../components/tools/CalculatorTool';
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
};

/**
 * Standalone mini tool popup route rendered inside an independent Desktop OS window (or browser popup window)
 * so Pomodoro Timer, To-dos, Sounds, Notes & Calculator stay visible even when Merkora's main window is minimized.
 */
export default function ToolPopup() {
  const { toolId } = useParams<{ toolId: string }>();
  const id: ToolWindowId =
    toolId && toolId in TOOL_WINDOW_META ? (toolId as ToolWindowId) : 'pomodoro';
  const meta = TOOL_WINDOW_META[id];

  const [pinned, setPinned] = useState(true);
  const p = usePomodoro();
  const amb = useAmbient();
  const openTodos = useStore((s) => (s.data.todos ?? []).filter((t) => !t.doneAt).length);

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

  const togglePin = () => {
    const next = !pinned;
    setPinned(next);
    if (isDesktopWin) void setDesktopToolWindowPin(id, next);
  };

  const closeSelf = () => {
    if (isDesktopWin) {
      void closeDesktopToolWindow(id);
    } else {
      window.close();
    }
  };

  const startDrag = (e: ReactMouseEvent<HTMLElement>) => {
    if (!isDesktopWin || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button, input, select, textarea, a')) return;
    void import('@tauri-apps/api/window')
      .then(({ getCurrentWindow }) => getCurrentWindow().startDragging())
      .catch(() => undefined);
  };

  return (
    <div className="native-tool-popup" data-mode={id}>
      <header className="tool-win-head native-tool-popup-head" data-tauri-drag-region onMouseDown={startDrag}>
        <span className="tool-win-title" data-tauri-drag-region>
          <span className="tool-win-ico" aria-hidden="true" data-tauri-drag-region>
            {TOOL_ICONS[id]}
          </span>
          <b data-tauri-drag-region>{meta.title}</b>
          {badge && <span className="tool-win-badge">{badge}</span>}
        </span>
        <span className="tool-win-actions">
          {isDesktopWin && (
            <button
              type="button"
              className={`icon-btn sm tool-win-pin-btn${pinned ? ' on' : ''}`}
              aria-pressed={pinned}
              aria-label={pinned ? 'Nicht mehr im Vordergrund halten' : 'Immer im Vordergrund halten'}
              title={pinned ? 'Immer im Vordergrund (aktiv)' : 'Immer im Vordergrund'}
              onClick={togglePin}
            >
              <IconLock size={13} />
            </button>
          )}
          <button
            type="button"
            className="icon-btn sm"
            aria-label="Fenster schließen"
            title="Schließen"
            onClick={closeSelf}
          >
            <IconClose size={14} />
          </button>
        </span>
      </header>
      <div className="native-tool-popup-body">
        {id === 'pomodoro' && <PomodoroTool compact />}
        {id === 'todos' && <TodoTool compact />}
        {id === 'sounds' && <SoundsTool compact />}
        {id === 'notes' && <ScratchpadTool compact />}
        {id === 'calc' && <CalculatorTool compact />}
      </div>
    </div>
  );
}
