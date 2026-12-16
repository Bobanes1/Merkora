/**
 * Floating popup window state for Merkora Tools (Pomodoro, To-do-Liste, Klänge, Notizen, Rechner).
 * Shared across the sidebar toolbar, /tools page, global ToolWindows overlay, and Desktop native OS windows.
 */
import { useSyncExternalStore } from 'react';
import { closeDesktopToolWindow, inTauri, isAndroid, onDesktopToolWindowClosed, openDesktopToolWindow } from './desktop';

export type ToolWindowId = 'pomodoro' | 'todos' | 'sounds' | 'notes' | 'calc' | 'companion';

export type ToolWindowState = {
  open: boolean;
  minimized: boolean;
  detached?: boolean;
  z: number;
  x?: number;
  y?: number;
};

export const TOOL_WINDOW_META: Record<ToolWindowId, { title: string; width: number; height: number }> = {
  pomodoro: { title: 'Pomodoro-Timer', width: 224, height: 220 },
  todos: { title: 'To-do-Liste', width: 420, height: 560 },
  sounds: { title: 'Lern-Klänge', width: 280, height: 96 },
  notes: { title: 'Notizblock', width: 320, height: 360 },
  calc: { title: 'Rechner & Einheiten', width: 296, height: 390 },
  companion: { title: 'Live-Begleiter', width: 360, height: 580 },
};

type WindowsMap = Record<ToolWindowId, ToolWindowState>;

let zCounter = 46;
let state: WindowsMap = {
  pomodoro: { open: false, minimized: false, z: 40 },
  todos: { open: false, minimized: false, z: 41 },
  sounds: { open: false, minimized: false, z: 42 },
  notes: { open: false, minimized: false, z: 43 },
  calc: { open: false, minimized: false, z: 44 },
  companion: { open: false, minimized: false, z: 45 },
};

const listeners = new Set<() => void>();
const emit = () => {
  state = { ...state };
  listeners.forEach((l) => l());
};

const useNativeToolWindows = () => typeof window !== 'undefined' && inTauri && !isAndroid;

if (typeof window !== 'undefined' && inTauri && !isAndroid) {
  void onDesktopToolWindowClosed((toolId) => {
    if (!(toolId in state)) return;
    const id = toolId as ToolWindowId;
    if (!state[id].open && !state[id].detached) return;
    state = { ...state, [id]: { ...state[id], open: false, minimized: false, detached: false } };
    emit();
  });
}

export const toolWindows = {
  open(id: ToolWindowId) {
    zCounter++;
    if (useNativeToolWindows()) {
      const meta = TOOL_WINDOW_META[id];
      const dark = typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark';
      state = { ...state, [id]: { ...state[id], open: true, minimized: false, detached: true, z: zCounter } };
      emit();
      void openDesktopToolWindow(id, meta.title, meta.width, meta.height, dark).catch(() => {
        // Fallback to in-app overlay if native window creation fails
        state = { ...state, [id]: { ...state[id], open: true, minimized: false, detached: false, z: zCounter } };
        emit();
      });
      return;
    }
    state = { ...state, [id]: { ...state[id], open: true, minimized: false, z: zCounter } };
    emit();
  },
  close(id: ToolWindowId) {
    if (useNativeToolWindows()) {
      void closeDesktopToolWindow(id);
    }
    if (!state[id].open && !state[id].detached) return;
    state = { ...state, [id]: { ...state[id], open: false, minimized: false, detached: false } };
    emit();
  },
  toggle(id: ToolWindowId) {
    if (state[id].open && !state[id].minimized) this.close(id);
    else this.open(id);
  },
  toggleMinimize(id: ToolWindowId) {
    zCounter++;
    state = { ...state, [id]: { ...state[id], minimized: !state[id].minimized, z: zCounter } };
    emit();
  },
  focus(id: ToolWindowId) {
    if (state[id].z === zCounter) return;
    zCounter++;
    state = { ...state, [id]: { ...state[id], z: zCounter } };
    emit();
  },
  move(id: ToolWindowId, x: number, y: number) {
    state = { ...state, [id]: { ...state[id], x, y } };
    emit();
  },
  get(): WindowsMap {
    return state;
  },
};

/** A window position kept on screen (8 px margin; the title bar always stays reachable). Pure – tested. */
export function clampPos(x: number, y: number, width: number, viewW: number, viewH: number): { x: number; y: number } {
  const maxX = Math.max(8, viewW - width - 8);
  const maxY = Math.max(8, viewH - 48);
  return { x: Math.min(Math.max(8, x), maxX), y: Math.min(Math.max(8, y), maxY) };
}

export function useToolWindows(): WindowsMap {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => state,
  );
}
