/**
 * Local IndexedDB 5-snapshot rotation (works in Web, Desktop, and Android).
 * Automatically creates safety checkpoints before sync, imports, restore, and weekly.
 * Safe no-op in Node test environments without indexedDB/localStorage.
 */
import { getState, replaceAll, type Data } from './store';

export type SnapshotMeta = {
  id: string;
  at: number;
  reason: string;
  cards: number;
  decks: number;
  sizeBytes: number;
};

type SnapshotRecord = SnapshotMeta & {
  json: string;
};

const DB_NAME = 'merkora.snapshots.v1';
const STORE_NAME = 'snaps';
const MAX_SNAPSHOTS = 5;
const WEEKLY_KEY = 'merkora.snap.lastWeekly';
const WEEK_MS = 7 * 86_400_000;

function hasIdb(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Snapshot-DB konnte nicht geöffnet werden.'));
  });
}

function countCards(d: Data): number {
  return d.decks.reduce((sum, dk) => sum + dk.cards.length, 0);
}

/** Creates a local snapshot and prunes oldest snapshots beyond MAX_SNAPSHOTS (5). */
export async function createSnapshot(reason: string, data?: Data): Promise<SnapshotMeta | null> {
  if (!hasIdb()) return null;
  try {
    const d = data ?? getState().data;
    const json = JSON.stringify({ ...d, jobs: [] });
    const sizeBytes = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(json).length : json.length;
    const at = Date.now();
    const rec: SnapshotRecord = {
      id: `snap_${at}_${Math.random().toString(36).slice(2, 7)}`,
      at,
      reason,
      cards: countCards(d),
      decks: d.decks.length,
      sizeBytes,
      json,
    };
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(rec);
      const getAll = store.getAll();
      getAll.onsuccess = () => {
        const all = (getAll.result as SnapshotRecord[]).slice().sort((a, b) => b.at - a.at);
        for (const stale of all.slice(MAX_SNAPSHOTS)) {
          store.delete(stale.id);
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Snapshot konnte nicht gespeichert werden.'));
    });
    db.close();
    const { json: _drop, ...meta } = rec;
    return meta;
  } catch {
    return null;
  }
}

/** Lists all stored local snapshots sorted newest-first. */
export async function listSnapshots(): Promise<SnapshotMeta[]> {
  if (!hasIdb()) return [];
  try {
    const db = await openDb();
    const recs = await new Promise<SnapshotRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as SnapshotRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return recs
      .map(({ json: _drop, ...meta }) => meta)
      .sort((a, b) => b.at - a.at);
  } catch {
    return [];
  }
}

/** Restores a snapshot after saving a safety snapshot of the current state. */
export async function restoreSnapshot(id: string): Promise<boolean> {
  if (!hasIdb()) return false;
  const db = await openDb();
  const rec = await new Promise<SnapshotRecord | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result as SnapshotRecord | undefined);
    req.onerror = () => reject(req.error);
  });
  db.close();
  if (!rec) return false;
  await createSnapshot('Vor Wiederherstellung');
  return replaceAll(JSON.parse(rec.json));
}

/** Creates an automatic weekly snapshot if >= 7 days elapsed since the last one. */
export async function maybeWeeklySnapshot(): Promise<void> {
  if (!hasIdb() || typeof localStorage === 'undefined') return;
  try {
    const last = Number(localStorage.getItem(WEEKLY_KEY) || '0');
    const now = Date.now();
    if (last > 0 && now - last < WEEK_MS) return;
    const d = getState().data;
    if (d.decks.length === 0 && (d.skills?.length ?? 0) === 0) return;
    const created = await createSnapshot('Wöchentliche Sicherung', d);
    if (created) localStorage.setItem(WEEKLY_KEY, String(now));
  } catch {
    /* ignore */
  }
}
