/**
 * Undo instead of „Wirklich löschen?“: an action runs at once, and for a few seconds a toast offers „Rückgängig“.
 * Undo brings back exactly what the action removed or changed – later changes elsewhere stay.
 */
import { useSyncExternalStore } from 'react';
import { getState, update, type Data } from './store';

type Item = Record<string, unknown>;
const LISTS = ['workspaces', 'courses', 'decks', 'reviews', 'jobs', 'exams', 'todos', 'skills', 'homework', 'courseNotes', 'studyBlocks'] as const;

/**
 * Pure: `before` and `after` are the data right before and after the action, `current` is the data now.
 * Items the action removed come back at their old place; items it changed get their old version back
 * (only if nobody changed them since); its deletion marks are dropped.
 */
export function restoreChange(before: Data, after: Data, current: Data): Data {
  const out: Data = { ...current };
  for (const key of LISTS) {
    const b = (before[key] ?? []) as Item[];
    const a = (after[key] ?? []) as Item[];
    if (b === a) continue;
    const afterSet = new Set(a);
    let cur = [...((current[key] ?? []) as Item[])];
    b.forEach((old, index) => {
      if (afterSet.has(old)) return; // untouched by the action
      const id = old.id as string | undefined;
      if (id === undefined) {
        if (!cur.includes(old)) cur.splice(Math.min(index, cur.length), 0, old);
        return;
      }
      const now = cur.findIndex((x) => x.id === id);
      const fresh = 'updatedAt' in old ? { ...old, updatedAt: Date.now() } : old;
      if (now < 0) cur.splice(Math.min(index, cur.length), 0, fresh);
      else if (cur[now] === a.find((x) => x.id === id)) cur[now] = fresh; // still the action's version
    });
    // items the action added (rare) are left alone
    cur = cur.filter(Boolean);
    (out as Record<string, unknown>)[key] = cur;
  }
  const marks = { ...(current.deleted ?? {}) };
  for (const k of Object.keys(after.deleted ?? {})) if (!(before.deleted ?? {})[k]) delete marks[k];
  out.deleted = marks;
  if (before.grades !== after.grades && before.grades) {
    if (current.grades === after.grades) {
      out.grades = { ...before.grades, updatedAt: Date.now() };
    } else if (current.grades && after.grades) {
      const afterItems = new Set(after.grades.items);
      const curItems = [...current.grades.items];
      before.grades.items.forEach((old, index) => {
        if (afterItems.has(old)) return;
        const idx = curItems.findIndex((x) => x.id === old.id);
        if (idx < 0) curItems.splice(Math.min(index, curItems.length), 0, old);
        else if (curItems[idx] === after.grades!.items.find((x) => x.id === old.id)) curItems[idx] = old;
      });
      const curSems = [...current.grades.semesters];
      if (before.grades.semesters.length > after.grades.semesters.length) {
        before.grades.semesters.forEach((s, index) => {
          if (!curSems.includes(s)) curSems.splice(Math.min(index, curSems.length), 0, s);
        });
      }
      out.grades = { ...current.grades, items: curItems, semesters: curSems, updatedAt: Date.now() };
    }
  }
  return out;
}

export type AppToast = {
  id: string;
  text: string;
  ok?: boolean;
  undo?: () => void;
  to?: string;
  toLabel?: string;
  jobId?: string;
  sticky?: boolean;
  durationMs?: number;
};

type Offer = { id: number; text: string; undo?: () => void };

let toasts: AppToast[] = [];
const timers = new Map<string, ReturnType<typeof setTimeout>>();
let offer: Offer | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const getAppToasts = () => toasts;

export function subscribeAppToasts(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function dismissAppToast(id: string) {
  const t = timers.get(id);
  if (t) {
    clearTimeout(t);
    timers.delete(id);
  }
  const prevLen = toasts.length;
  toasts = toasts.filter((x) => x.id !== id);
  if (offer && String(offer.id) === id) offer = null;
  if (toasts.length !== prevLen) emit();
}

export function pushAppToast(input: Omit<AppToast, 'id'> & { ms?: number }): string {
  const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const { ms, ...rest } = input;
  const wait = !rest.sticky ? (ms ?? (rest.undo ? 8000 : rest.jobId ? 9000 : 4000)) : undefined;
  const toast: AppToast = { ok: true, ...rest, id, durationMs: wait };
  // Keep stack tidy (max 4 non-sticky toasts visible)
  toasts = [...toasts.slice(-3), toast];
  emit();
  if (wait) {
    timers.set(
      id,
      setTimeout(() => dismissAppToast(id), wait),
    );
  }
  return id;
}

/** Shows a toast with a custom undo callback for a few seconds. */
export function undoableAction(text: string, onUndo: () => void, ms = 7500) {
  // Replace any previous ephemeral undo/notify toast so rapid edits stay calm
  for (const prev of toasts) {
    if (prev.undo && !prev.sticky) dismissAppToast(prev.id);
  }
  let done = false;
  const id = pushAppToast({
    text,
    ok: true,
    ms,
    undo: () => {
      if (done) return;
      done = true;
      onUndo();
      dismissAppToast(id);
    },
  });
}

/** Runs a (deleting) action now and offers „Rückgängig“ for 8 seconds. */
export function undoable(text: string, run: () => void) {
  const before = getState().data;
  run();
  const after = getState().data;
  if (before === after) return;
  clearTimeout(timer);
  const numId = Date.now();
  const undoFn = () => {
    update((d) => restoreChange(before, after, d));
    dismissUndo();
  };
  offer = { id: numId, text, undo: undoFn };
  undoableAction(text, undoFn, 8000);
}

/** Shows a quiet status confirmation toast for a few seconds. */
export function notify(text: string, ms = 3500) {
  clearTimeout(timer);
  const numId = Date.now();
  offer = { id: numId, text };
  pushAppToast({ text, ok: true, ms });
}

export function dismissUndo() {
  clearTimeout(timer);
  offer = null;
  for (const prev of toasts) {
    if (prev.undo && !prev.sticky) dismissAppToast(prev.id);
  }
  emit();
}

export const currentOffer = () => offer;

export function useAppToasts(): AppToast[] {
  return useSyncExternalStore(subscribeAppToasts, getAppToasts);
}

export function useUndoOffer() {
  return useSyncExternalStore(subscribeAppToasts, () => offer);
}
