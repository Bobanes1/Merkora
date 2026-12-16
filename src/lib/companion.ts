/**
 * Cross-window Live Companion session store (`merkora.companion.v1`): allows a Skill lesson
 * or Stage Project to drive an independent Always-on-Top checklist + app launcher + Pip screen-help
 * window side by side with any external software on desktop or browser.
 */
import { useSyncExternalStore } from 'react';
import type { PracticeSet } from './practice';

export type CompanionStep = { text: string; done: boolean };
export type CompanionShortcut = { label: string; keys: string };
export type CompanionSession = {
  id: string;
  skillId?: string;
  skillTitle: string;
  title: string;
  brief?: string;
  steps: CompanionStep[];
  appName?: string;
  appTarget?: string;
  shortcuts?: CompanionShortcut[];
  updatedAt: number;
};

export const COMPANION_KEY = 'merkora.companion.v1';

let cachedRaw: string | null = null;
let cachedSession: CompanionSession | null = null;
const listeners = new Set<() => void>();

function readRaw(): CompanionSession | null {
  if (typeof localStorage === 'undefined') return cachedSession;
  try {
    const raw = localStorage.getItem(COMPANION_KEY);
    if (raw === cachedRaw) return cachedSession;
    cachedRaw = raw;
    cachedSession = raw ? (JSON.parse(raw) as CompanionSession) : null;
    return cachedSession;
  } catch {
    return null;
  }
}

function writeSession(next: CompanionSession | null) {
  cachedSession = next;
  if (typeof localStorage !== 'undefined') {
    try {
      if (next) {
        const json = JSON.stringify(next);
        cachedRaw = json;
        localStorage.setItem(COMPANION_KEY, json);
      } else {
        cachedRaw = null;
        localStorage.removeItem(COMPANION_KEY);
      }
    } catch {
      /* ignore storage errors */
    }
  }
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === COMPANION_KEY) {
      cachedRaw = null;
      cachedSession = null;
      listeners.forEach((l) => l());
    }
  });
}

export function getCompanionSession(): CompanionSession | null {
  return readRaw();
}

export function setCompanionSession(next: Omit<CompanionSession, 'updatedAt'>) {
  writeSession({ ...next, updatedAt: Date.now() });
}

export function toggleCompanionStep(idx: number) {
  const cur = readRaw();
  if (!cur || idx < 0 || idx >= cur.steps.length) return;
  const steps = cur.steps.map((s, i) => (i === idx ? { ...s, done: !s.done } : s));
  writeSession({ ...cur, steps, updatedAt: Date.now() });
}

export function setCompanionApp(appName?: string, appTarget?: string) {
  const cur = readRaw();
  if (!cur) return;
  writeSession({
    ...cur,
    ...(appName ? { appName } : { appName: undefined }),
    ...(appTarget ? { appTarget } : { appTarget: undefined }),
    updatedAt: Date.now(),
  });
}

export function resetCompanionSteps() {
  const cur = readRaw();
  if (!cur) return;
  writeSession({ ...cur, steps: cur.steps.map((s) => ({ ...s, done: false })), updatedAt: Date.now() });
}

export function addCompanionStep(text: string) {
  const clean = text.trim().slice(0, 240);
  if (!clean) return;
  const cur = readRaw();
  if (!cur) return;
  writeSession({ ...cur, steps: [...cur.steps, { text: clean, done: false }], updatedAt: Date.now() });
}

export function removeCompanionStep(idx: number) {
  const cur = readRaw();
  if (!cur || idx < 0 || idx >= cur.steps.length) return;
  writeSession({
    ...cur,
    steps: cur.steps.filter((_, i) => i !== idx),
    updatedAt: Date.now(),
  });
}

/** Builds a ready-to-launch Live-Begleiter session from any lesson `PracticeSet`. Pure. */
export function buildLessonCompanionSession(
  set: PracticeSet,
  skillTitle = '',
  lessonTitle = '',
): Omit<CompanionSession, 'updatedAt'> {
  const rawSteps: string[] = [];
  if (set.example?.steps?.length) {
    for (const s of set.example.steps) rawSteps.push(s);
  } else if (set.bites?.length) {
    for (const b of set.bites) {
      rawSteps.push(b.takeaway ? `${b.title}: ${b.takeaway}` : b.title);
    }
  }
  if (!rawSteps.length && set.commands?.length) {
    for (const c of set.commands.slice(0, 5)) rawSteps.push(`${c.cmd} — ${c.desc}`);
  }
  if (!rawSteps.length) {
    rawSteps.push('Programm öffnen und Lektions-Schritte aktiv nachbauen');
  }
  const shortcuts: CompanionShortcut[] = (set.commands ?? [])
    .slice(0, 10)
    .map((c) => ({ label: c.cmd, keys: c.shortcut || c.where || c.desc }));
  return {
    id: `lesson-${set.id}`,
    skillTitle: skillTitle || set.topic,
    title: lessonTitle || set.topic,
    ...(set.mission?.goal ? { brief: set.mission.goal } : set.intro ? { brief: set.intro } : {}),
    steps: rawSteps.slice(0, 8).map((text) => ({ text, done: false })),
    ...(shortcuts.length ? { shortcuts } : {}),
  };
}

export function useCompanionSession(): CompanionSession | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => readRaw(),
    () => null,
  );
}
