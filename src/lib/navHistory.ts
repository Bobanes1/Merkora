import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';

type HistoryEntry = { key: string; path: string };
type HistoryState = { entries: HistoryEntry[]; index: number };
export type NavHistorySnapshot = {
  canGoBack: boolean;
  canGoForward: boolean;
  previousPath: string | null;
};

let state: HistoryState = { entries: [], index: -1 };
let snapshot: NavHistorySnapshot = { canGoBack: false, canGoForward: false, previousPath: null };
const listeners = new Set<() => void>();

function refreshSnapshot() {
  const canGoBack = state.index > 0;
  const canGoForward = state.index >= 0 && state.index < state.entries.length - 1;
  const previousPath = canGoBack ? state.entries[state.index - 1]?.path ?? null : null;
  if (
    snapshot.canGoBack === canGoBack &&
    snapshot.canGoForward === canGoForward &&
    snapshot.previousPath === previousPath
  ) {
    return;
  }
  snapshot = { canGoBack, canGoForward, previousPath };
  listeners.forEach((l) => l());
}

function recordNavigation(key: string, path: string, navType: 'POP' | 'PUSH' | 'REPLACE') {
  const cur = state.entries[state.index];
  if (cur && cur.key === key && cur.path === path) return;

  if (state.entries.length === 0) {
    state = { entries: [{ key, path }], index: 0 };
    refreshSnapshot();
    return;
  }

  if (navType === 'PUSH') {
    const next = [...state.entries.slice(0, state.index + 1), { key, path }];
    state = { entries: next, index: next.length - 1 };
    refreshSnapshot();
    return;
  }

  if (navType === 'REPLACE') {
    const next = [...state.entries];
    next[state.index] = { key, path };
    state = { entries: next, index: state.index };
    refreshSnapshot();
    return;
  }

  const found = state.entries.findIndex((e) => e.key === key);
  if (found >= 0) {
    state = { entries: state.entries, index: found };
  } else {
    state = { entries: [{ key, path }], index: 0 };
  }
  refreshSnapshot();
}

export function canGoBackNow(): boolean {
  return snapshot.canGoBack;
}

export function canGoForwardNow(): boolean {
  return snapshot.canGoForward;
}

export function previousPathNow(): string | null {
  return snapshot.previousPath;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const getSnapshot = () => snapshot;

export function useNavHistory(): NavHistorySnapshot {
  return useSyncExternalStore(subscribe, getSnapshot);
}

/** Navigates back in app history if possible, otherwise falls back to `fallback`. */
export function useGoBack(fallback: string): () => void {
  const navigate = useNavigate();
  return useCallback(() => {
    if (canGoBackNow()) navigate(-1);
    else navigate(fallback);
  }, [navigate, fallback]);
}

/** Tracks router navigations once at the root so all Back/Forward controls stay in sync. */
export function HistoryTracker() {
  const location = useLocation();
  const navType = useNavigationType();
  const path = `${location.pathname}${location.search}`;
  useEffect(() => {
    recordNavigation(location.key, path, navType);
  }, [location.key, path, navType]);
  return null;
}
