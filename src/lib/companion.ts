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
  /** Whether to show the external app-launcher bar (default true for software/tool sessions). */
  showAppLauncher?: boolean;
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

const GENERIC_APP_TOKENS = new Set([
  // German & English stopwords / common learning words
  'und', 'oder', 'aber', 'auch', 'als', 'auf', 'aus', 'bei', 'bis', 'das', 'dem', 'den', 'der', 'des', 'die',
  'ein', 'eine', 'einem', 'einen', 'einer', 'eines', 'für', 'fuer', 'mit', 'nach', 'nicht', 'noch', 'nur',
  'sich', 'sind', 'über', 'ueber', 'unter', 'vom', 'von', 'vor', 'wie', 'wir', 'zum', 'zur', 'durch', 'gegen',
  'ohne', 'zwischen', 'versus', 'sicher', 'lernen', 'anwenden', 'verstehen', 'einführung', 'grundlagen',
  'lektion', 'kapitel', 'stufe', 'modul', 'kurs', 'übung', 'aufgabe', 'projekt', 'prüfung', 'theorie', 'praxis',
  'the', 'and', 'for', 'with', 'from', 'into', 'onto', 'over', 'under', 'lesson', 'module', 'course', 'basics',
  'intro', 'guide', 'practice', 'project', 'exam', 'uni', 'schule', 'studium', 'teil', 'schritt', 'schritte',
  // Generic app/vendor tokens that must NOT match by themselves
  'app', 'apps', 'application', 'program', 'programm', 'software', 'tool', 'tools', 'suite', 'studio', 'code',
  'desktop', 'client', 'server', 'service', 'manager', 'launcher', 'installer', 'updater', 'setup', 'uninstall',
  'helper', 'driver', 'viewer', 'reader', 'player', 'editor', 'browser', 'mail', 'email', 'chat', 'messenger',
  'office', 'home', 'pro', 'plus', 'lite', 'free', 'mini', 'max', 'edition', 'community', 'professional',
  'enterprise', 'standard', 'express', 'classic', 'legacy', 'beta', 'preview', 'nightly', 'canary', 'live',
  'online', 'cloud', 'web', 'local', 'system', 'settings', 'control', 'panel', 'center', 'hub', 'store',
  'microsoft', 'windows', 'apple', 'google', 'adobe', 'mozilla', 'meta', 'jetbrains', 'autodesk', 'oracle',
  'intel', 'nvidia', 'amd', 'asus', 'lenovo', 'dell', 'logitech', 'razer', 'corsair', 'realtek',
  'data', 'daten', 'file', 'files', 'datei', 'dateien', 'text', 'note', 'notes', 'notiz', 'media', 'audio',
  'video', 'photo', 'foto', 'image', 'bild', 'grafik', 'design', 'draw', 'paint', 'calc', 'math', 'mathe',
  'start', 'open', 'new', 'neu', 'quick', 'fast', 'easy', 'smart', 'super', 'ultra', 'mega', 'power',
]);

const SHORT_APP_TOKENS = new Set(['git', 'vim', 'obs', 'sql', 'cad', 'wsl', 'cmd', 'zsh', 'lua', 'php', 'r']);

const APP_ALIASES: { pattern: RegExp; targets: string[] }[] = [
  { pattern: /\b(vs\s*code|vscode|visual\s+studio\s+code)\b/i, targets: ['visual studio code', 'vscode', 'code'] },
  { pattern: /\b(visual\s+studio)\b(?!\s+code)/i, targets: ['visual studio'] },
  { pattern: /\b(android\s+studio)\b/i, targets: ['android studio'] },
  { pattern: /\b(r\s*studio|rstudio)\b/i, targets: ['rstudio'] },
  { pattern: /\b(obs\s*studio|\bobs\b)\b/i, targets: ['obs studio'] },
  { pattern: /\b(fl\s*studio)\b/i, targets: ['fl studio'] },
  { pattern: /\b(intellij|idea)\b/i, targets: ['intellij'] },
  { pattern: /\b(pycharm)\b/i, targets: ['pycharm'] },
  { pattern: /\b(webstorm)\b/i, targets: ['webstorm'] },
  { pattern: /\b(power\s*bi|powerbi)\b/i, targets: ['power bi'] },
  { pattern: /\b(power\s*point|powerpoint)\b/i, targets: ['powerpoint'] },
  { pattern: /\b(photoshop)\b/i, targets: ['photoshop'] },
  { pattern: /\b(illustrator)\b/i, targets: ['illustrator'] },
  { pattern: /\b(premiere)\b/i, targets: ['premiere'] },
  { pattern: /\b(after\s+effects)\b/i, targets: ['after effects'] },
  { pattern: /\b(davinci\s+resolve|davinci)\b/i, targets: ['davinci resolve'] },
  { pattern: /\b(libreoffice\s+calc)\b/i, targets: ['libreoffice calc'] },
  { pattern: /\b(excel)\b/i, targets: ['excel'] },
  { pattern: /\b(word)\b/i, targets: ['microsoft word', 'word'] },
  { pattern: /\b(blender)\b/i, targets: ['blender'] },
  { pattern: /\b(figma)\b/i, targets: ['figma'] },
  { pattern: /\b(unity)\b/i, targets: ['unity hub', 'unity'] },
  { pattern: /\b(godot)\b/i, targets: ['godot'] },
  { pattern: /\b(unreal)\b/i, targets: ['unreal', 'epic games'] },
  { pattern: /\b(gimp)\b/i, targets: ['gimp'] },
  { pattern: /\b(krita)\b/i, targets: ['krita'] },
  { pattern: /\b(inkscape)\b/i, targets: ['inkscape'] },
  { pattern: /\b(audacity)\b/i, targets: ['audacity'] },
  { pattern: /\b(ableton)\b/i, targets: ['ableton'] },
  { pattern: /\b(postman)\b/i, targets: ['postman'] },
  { pattern: /\b(docker)\b/i, targets: ['docker desktop', 'docker'] },
  { pattern: /\b(matlab)\b/i, targets: ['matlab'] },
  { pattern: /\b(spss)\b/i, targets: ['spss'] },
  { pattern: /\b(stata)\b/i, targets: ['stata'] },
  { pattern: /\b(jasp)\b/i, targets: ['jasp'] },
  { pattern: /\b(jamovi)\b/i, targets: ['jamovi'] },
  { pattern: /\b(geogebra)\b/i, targets: ['geogebra'] },
  { pattern: /\b(kicad)\b/i, targets: ['kicad'] },
  { pattern: /\b(autocad)\b/i, targets: ['autocad'] },
  { pattern: /\b(fusion\s*360)\b/i, targets: ['fusion'] },
  { pattern: /\b(freecad)\b/i, targets: ['freecad'] },
  { pattern: /\b(obsidian)\b/i, targets: ['obsidian'] },
  { pattern: /\b(notion)\b/i, targets: ['notion'] },
  { pattern: /\b(anki)\b/i, targets: ['anki'] },
];

function tokenizeName(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9äöüß+#]+/i)
    .filter(Boolean);
}

/**
 * Matches a companion session to an actually relevant installed desktop app using whole-word
 * tokens and explicit software aliases (never raw substring matches like "und" -> "Thunderbird"). Pure.
 */
export function matchInstalledApp<T extends { name: string; path: string }>(
  session: Pick<CompanionSession, 'appName' | 'skillTitle' | 'title' | 'showAppLauncher'> | null | undefined,
  apps: T[],
): T | undefined {
  if (!session || !apps.length || session.showAppLauncher === false) return undefined;

  // 1. Explicit appName on the session takes priority (whole-token match)
  const explicit = session.appName?.trim().toLowerCase();
  if (explicit) {
    const expTokens = tokenizeName(explicit);
    const exact = apps.find((a) => a.name.trim().toLowerCase() === explicit);
    if (exact) return exact;
    if (expTokens.length) {
      const byTokens = apps.find((a) => {
        const appToks = new Set(tokenizeName(a.name));
        return expTokens.every((t) => appToks.has(t));
      });
      if (byTokens) return byTokens;
    }
  }

  const contextText = `${session.appName ?? ''} ${session.skillTitle} ${session.title}`;

  // 2. Known software aliases (handles multi-word names like "VS Code" -> "Visual Studio Code")
  for (const alias of APP_ALIASES) {
    if (!alias.pattern.test(contextText)) continue;
    for (const target of alias.targets) {
      const targetToks = tokenizeName(target);
      const hit = apps.find((a) => {
        const appToks = new Set(tokenizeName(a.name));
        return targetToks.every((t) => appToks.has(t));
      });
      if (hit) return hit;
    }
  }

  // 3. Exact whole-token match on distinctive app-name words (never substrings, never stopwords)
  const ctxTokens = new Set(
    tokenizeName(contextText).filter(
      (w) => !GENERIC_APP_TOKENS.has(w) && (w.length >= 4 || SHORT_APP_TOKENS.has(w)) && !/^\d+$/.test(w),
    ),
  );
  if (!ctxTokens.size) return undefined;

  return apps.find((a) => {
    const appToks = tokenizeName(a.name).filter(
      (w) => !GENERIC_APP_TOKENS.has(w) && (w.length >= 4 || SHORT_APP_TOKENS.has(w)) && !/^\d+$/.test(w),
    );
    return appToks.some((t) => ctxTokens.has(t));
  });
}

/** Builds a ready-to-launch Live-Begleiter session from any lesson `PracticeSet`. Pure. */
export function buildLessonCompanionSession(
  set: PracticeSet,
  skillTitle = '',
  lessonTitle = '',
): Omit<CompanionSession, 'updatedAt'> {
  const isSoftwareLesson = set.kind === 'software' || Boolean(set.commands?.length);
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
    showAppLauncher: isSoftwareLesson,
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
