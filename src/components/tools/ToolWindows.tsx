import { useStore } from '../../lib/store';
import { useToolWindows } from '../../lib/toolWindows';
import { IconChecklist, IconClose, IconNote, IconPopout, IconSparkle, IconTarget } from '../Icons';
import { CalculatorTool } from './CalculatorTool';
import { CompanionTool } from './CompanionTool';
import { FloatingWindow } from './FloatingWindow';
import { PomodoroTool } from './PomodoroTool';
import { ScratchpadTool } from './ScratchpadTool';
import { SoundsTool } from './SoundsTool';
import { TodoTool } from './TodoTool';

/**
 * Global overlay that renders open floating tool popups
 * (Pomodoro, To-dos, Klänge, Notizblock, Rechner) across all pages of the app.
 */
export function ToolWindows() {
  const wins = useToolWindows();
  const openTodos = useStore((s) => (s.data.todos ?? []).filter((t) => !t.doneAt).length);

  return (
    <div className="tool-wins-layer">
      <FloatingWindow
        id="pomodoro"
        win={wins.pomodoro}
        title="Pomodoro-Timer"
        defaultPos={{ right: 24, bottom: 24 }}
        width={224}
        chromeless
        renderContent={({ detach, close, isPip, dockFromPip }) => (
          <PomodoroTool
            compact
            popupActions={
              <>
                <button
                  type="button"
                  className="snd-mini-win-btn"
                  aria-label={isPip ? 'Zurück in die App andocken' : 'Als eigenes Merkora-Fenster öffnen'}
                  title={
                    isPip
                      ? 'Zurück in die App andocken'
                      : 'Als eigenes Merkora-Fenster öffnen (mit Taskleisten-Eintrag & freiem Verschieben)'
                  }
                  onClick={isPip ? dockFromPip : detach}
                >
                  <IconPopout size={12} />
                </button>
                <button
                  type="button"
                  className="snd-mini-win-btn"
                  aria-label="Schließen"
                  title="Schließen"
                  onClick={close}
                >
                  <IconClose size={12} />
                </button>
              </>
            }
          />
        )}
      />

      <FloatingWindow
        id="todos"
        win={wins.todos}
        title="To-do-Liste"
        badge={openTodos > 0 ? String(openTodos) : undefined}
        icon={<IconChecklist size={15} />}
        defaultPos={{ right: 280, bottom: 24 }}
        width={380}
      >
        <TodoTool compact />
      </FloatingWindow>

      <FloatingWindow
        id="sounds"
        win={wins.sounds}
        title="Lern-Klänge"
        defaultPos={{ right: 24, bottom: 320 }}
        width={280}
        chromeless
        renderContent={({ detach, close, isPip, dockFromPip }) => (
          <SoundsTool
            compact
            popupActions={
              <>
                <button
                  type="button"
                  className="snd-mini-win-btn"
                  aria-label={isPip ? 'Zurück in die App andocken' : 'Als eigenes Merkora-Fenster öffnen'}
                  title={
                    isPip
                      ? 'Zurück in die App andocken'
                      : 'Als eigenes Merkora-Fenster öffnen (mit Taskleisten-Eintrag & freiem Verschieben)'
                  }
                  onClick={isPip ? dockFromPip : detach}
                >
                  <IconPopout size={12} />
                </button>
                <button
                  type="button"
                  className="snd-mini-win-btn"
                  aria-label="Schließen"
                  title="Schließen"
                  onClick={close}
                >
                  <IconClose size={12} />
                </button>
              </>
            }
          />
        )}
      />

      <FloatingWindow
        id="notes"
        win={wins.notes}
        title="Notizblock"
        icon={<IconNote size={15} />}
        defaultPos={{ right: 340, bottom: 80 }}
        width={320}
      >
        <ScratchpadTool compact />
      </FloatingWindow>

      <FloatingWindow
        id="calc"
        win={wins.calc}
        title="Rechner & Einheiten"
        icon={<IconTarget size={15} />}
        defaultPos={{ right: 60, bottom: 120 }}
        width={296}
      >
        <CalculatorTool compact />
      </FloatingWindow>

      <FloatingWindow
        id="companion"
        win={wins.companion}
        title="Live-Begleiter"
        icon={<IconSparkle size={15} />}
        defaultPos={{ right: 24, bottom: 64 }}
        width={350}
      >
        <CompanionTool />
      </FloatingWindow>
    </div>
  );
}
