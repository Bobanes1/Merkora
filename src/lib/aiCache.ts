/**
 * Persistent local AI answer cache ("0-Cent-Wiederholung").
 * Stores deterministic single-card AI helper results (explanations, analogies, selection help,
 * mindmap term explanations, card diagrams) in IndexedDB with an in-memory LRU mirror.
 *
 * - Max 500 entries (LRU eviction)
 * - 0 ms & 0 € on cache hits, works 100% offline
 * - Safe no-op / memory-only fallback in environments without IndexedDB (e.g. Node tests)
 */

export type AiCacheKind =
  | 'explainCard'
  | 'quickAnalogy'
  | 'askPipSelection'
  | 'explainTerm'
  | 'diagramForCard';

export type AiCacheKeyParts = {
  kind: AiCacheKind;
  content: string;
  mode?: string;
  uiLang?: string;
};

export type AiCacheStats = {
  count: number;
  totalBytes: number;
  totalHits: number;
  maxEntries: number;
};

type CacheRecord = {
  key: string;
  kind: AiCacheKind;
  payload: string;
  createdAt: number;
  lastUsedAt: number;
  hits: number;
  sizeBytes: number;
};

const DB_NAME = 'merkora.aiCache.v1';
const STORE_NAME = 'entries';
export const AI_CACHE_MAX_ENTRIES = 500;

const memLru = new Map<string, CacheRecord>();
const listeners = new Set<() => void>();
let dbPromise: Promise<IDBDatabase> | null = null;

function hasIdb(): boolean {
  return typeof indexedDB !== 'undefined';
}

function emit() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* ignore */
    }
  });
}

export function subscribeAiCache(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (!hasIdb()) return reject(new Error('IndexedDB not available'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('AI-Cache DB konnte nicht geöffnet werden.'));
    });
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

/** Fast deterministic 64-bit hex hash (dual FNV-1a) – synchronous & pure (works in Browser + Node). */
function hash64(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x84222325;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + ((i & 0xff) << 8);
    h2 = Math.imul(h2, 0x01000193);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

function norm(s?: string): string {
  return (s ?? '').trim().replace(/\r\n/g, '\n');
}

/** Builds a deterministic cache key from `(kind, content, mode, uiLang)`. */
export function aiCacheKey(parts: AiCacheKeyParts): string {
  const mode = norm(parts.mode);
  const lang = norm(parts.uiLang) || 'de';
  const content = norm(parts.content);
  const sig = `${parts.kind}\0${mode}\0${lang}\0${content}`;
  return `${parts.kind}:${hash64(sig)}`;
}

function byteSize(str: string): number {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str).length;
  return str.length * 2;
}

function touchMem(rec: CacheRecord) {
  memLru.delete(rec.key);
  memLru.set(rec.key, rec);
  while (memLru.size > AI_CACHE_MAX_ENTRIES) {
    const oldest = memLru.keys().next().value;
    if (oldest === undefined) break;
    memLru.delete(oldest);
  }
}

function persistTouch(rec: CacheRecord) {
  if (!hasIdb()) return;
  void openDb()
    .then(
      (db) =>
        new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(rec);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        }),
    )
    .catch(() => {
      /* best-effort persistence */
    });
}

function decodePayload<T>(payload: string): T | null {
  try {
    const parsed = JSON.parse(payload) as { v: T };
    return parsed && typeof parsed === 'object' && 'v' in parsed ? parsed.v : null;
  } catch {
    return null;
  }
}

/**
 * Looks up a cached AI answer by key.
 * Returns the cached value immediately on memory hit (0 ms) or from IndexedDB on cold hit, or `null` on miss.
 */
export async function aiCacheGet<T = string>(key: string): Promise<T | null> {
  const mem = memLru.get(key);
  if (mem) {
    const val = decodePayload<T>(mem.payload);
    if (val !== null) {
      const updated: CacheRecord = { ...mem, lastUsedAt: Date.now(), hits: mem.hits + 1 };
      touchMem(updated);
      persistTouch(updated);
      emit();
      return val;
    }
    memLru.delete(key);
  }

  if (!hasIdb()) return null;
  try {
    const db = await openDb();
    const rec = await new Promise<CacheRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result as CacheRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    if (!rec) return null;
    const val = decodePayload<T>(rec.payload);
    if (val === null) return null;
    const updated: CacheRecord = { ...rec, lastUsedAt: Date.now(), hits: (rec.hits ?? 0) + 1 };
    touchMem(updated);
    persistTouch(updated);
    emit();
    return val;
  } catch {
    return null;
  }
}

/** Stores an AI answer in both the in-memory LRU mirror and IndexedDB, enforcing max 500 entries. */
export async function aiCacheSet<T = string>(key: string, kind: AiCacheKind, value: T): Promise<void> {
  const payload = JSON.stringify({ v: value });
  const now = Date.now();
  const prev = memLru.get(key);
  const rec: CacheRecord = {
    key,
    kind,
    payload,
    createdAt: prev?.createdAt ?? now,
    lastUsedAt: now,
    hits: prev?.hits ?? 0,
    sizeBytes: byteSize(payload),
  };
  touchMem(rec);

  if (hasIdb()) {
    try {
      const db = await openDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put(rec);
        const allReq = store.getAll();
        allReq.onsuccess = () => {
          const all = (allReq.result as CacheRecord[]) ?? [];
          if (all.length > AI_CACHE_MAX_ENTRIES) {
            all.sort((a, b) => (a.lastUsedAt ?? a.createdAt) - (b.lastUsedAt ?? b.createdAt));
            const drop = all.slice(0, all.length - AI_CACHE_MAX_ENTRIES);
            for (const item of drop) {
              store.delete(item.key);
              memLru.delete(item.key);
            }
          }
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      /* keep memory LRU entry even if IDB write fails */
    }
  }
  emit();
}

/** Returns current cache entry count, total stored bytes, and cumulative 0-cent cache hits. */
export async function aiCacheStats(): Promise<AiCacheStats> {
  if (!hasIdb()) {
    let totalBytes = 0;
    let totalHits = 0;
    for (const rec of memLru.values()) {
      totalBytes += rec.sizeBytes;
      totalHits += rec.hits;
    }
    return { count: memLru.size, totalBytes, totalHits, maxEntries: AI_CACHE_MAX_ENTRIES };
  }
  try {
    const db = await openDb();
    const all = await new Promise<CacheRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as CacheRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    let totalBytes = 0;
    let totalHits = 0;
    for (const rec of all) {
      totalBytes += rec.sizeBytes ?? byteSize(rec.payload ?? '');
      totalHits += rec.hits ?? 0;
    }
    return { count: all.length, totalBytes, totalHits, maxEntries: AI_CACHE_MAX_ENTRIES };
  } catch {
    let totalBytes = 0;
    let totalHits = 0;
    for (const rec of memLru.values()) {
      totalBytes += rec.sizeBytes;
      totalHits += rec.hits;
    }
    return { count: memLru.size, totalBytes, totalHits, maxEntries: AI_CACHE_MAX_ENTRIES };
  }
}

/** Clears all cached AI answers from memory and IndexedDB. */
export async function clearAiCache(): Promise<void> {
  memLru.clear();
  if (hasIdb()) {
    try {
      const db = await openDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      /* ignore */
    }
  }
  emit();
}
