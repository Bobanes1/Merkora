/**
 * Lightweight "Recently Opened" history for instant Cmd/Ctrl+K jump-back.
 * Pure & Node-safe – tested in scripts/test-srs.mts.
 */

export type RecentItemKind = 'deck' | 'skill' | 'course' | 'tool';

export type RecentItem = {
  kind: RecentItemKind;
  id: string;
  title: string;
  sub?: string;
  to: string;
  at: number;
};

const STORAGE_KEY = 'merkora.recent.v1';
const MAX_RECENT = 6;

type StoreLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStore(): StoreLike | undefined {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : undefined;
  } catch {
    return undefined;
  }
}

export function getRecentItems(storage?: StoreLike): RecentItem[] {
  const store = storage ?? defaultStore();
  if (!store) return [];
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x): x is RecentItem => !!x && typeof x.id === 'string' && typeof x.title === 'string' && typeof x.to === 'string' && typeof x.kind === 'string')
      .slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

export function recordRecentItem(
  item: Omit<RecentItem, 'at'>,
  storage?: StoreLike,
  now = Date.now(),
): RecentItem[] {
  const cur = getRecentItems(storage);
  const entry: RecentItem = { ...item, at: now };
  const next = [entry, ...cur.filter((x) => !(x.kind === item.kind && x.id === item.id))].slice(0, MAX_RECENT);
  const store = storage ?? defaultStore();
  if (store) {
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota / private mode */
    }
  }
  return next;
}

export function pruneRecentItems(
  items: RecentItem[],
  valid: { decks?: Set<string>; skills?: Set<string>; courses?: Set<string> },
): RecentItem[] {
  return items.filter((item) => {
    if (item.kind === 'deck' && valid.decks) return valid.decks.has(item.id);
    if (item.kind === 'skill' && valid.skills) return valid.skills.has(item.id);
    if (item.kind === 'course' && valid.courses) return valid.courses.has(item.id);
    return true;
  });
}

export function clearRecentItems(storage?: StoreLike) {
  const store = storage ?? defaultStore();
  if (!store) return;
  try {
    store.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
