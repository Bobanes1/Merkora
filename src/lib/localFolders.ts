/**
 * Device-local folder linking for lecture slides and homework worksheets:
 * - Desktop (Tauri): persistent native folder picker + Rust `scan_local_folder` / `read_local_file`
 * - Browser (Chromium): File System Access API (`showDirectoryPicker`) + IndexedDB handle persistence
 * - Other browsers: graceful `supportsLiveFolders() === false` check for webkitdirectory fallback
 */
import { useSyncExternalStore } from 'react';
import { kvDel, kvGet, kvSet } from './db';
import {
  inTauri,
  isAndroid,
  pickLocalFolder,
  readLocalFile,
  scanLocalFolder,
  type LocalDiskEntry,
} from './desktop';
import { fileKind, mimeOf } from './fileKind';

export type LocalFolderRole = 'materials' | 'homework' | 'both';

export type LocalFolderLink = {
  id: string;
  /** Course ID (`Course.id`), or `'__global__'` for unattached general homework folders. */
  courseId: string;
  name: string;
  role: LocalFolderRole;
  recursive: boolean;
  /** Automatically import missing/updated files into the course Materialbox (default true). */
  autoSync?: boolean;
  /** Desktop only: absolute path on disk (device-local, never cloud-synced). */
  path?: string;
  mode: 'tauri' | 'web-fsa';
  linkedAt: number;
  lastScannedAt?: number;
  /** Last acknowledged entries (`relPath` -> `mtimeMs`) used to flag newly arrived / updated files. */
  seenFiles?: Record<string, number>;
};

export type ScannedLocalFile = {
  linkId: string;
  relPath: string;
  name: string;
  size: number;
  mtimeMs: number;
  status: 'new' | 'updated' | 'seen';
};

export type FolderScanResult = {
  entries: ScannedLocalFile[];
  needsPermission?: boolean;
  error?: string;
};

type WebDirHandle = {
  name: string;
  queryPermission?: (opts: { mode: 'read' }) => Promise<'granted' | 'denied' | 'prompt'>;
  requestPermission?: (opts: { mode: 'read' }) => Promise<'granted' | 'denied' | 'prompt'>;
  values?: () => AsyncIterable<WebFsHandle>;
  getDirectoryHandle?: (name: string) => Promise<WebDirHandle>;
  getFileHandle?: (name: string) => Promise<WebFileHandle>;
};

type WebFileHandle = {
  kind: 'file' | 'directory';
  name: string;
  getFile: () => Promise<File>;
};

type WebFsHandle = (WebDirHandle & { kind: 'directory' }) | (WebFileHandle & { kind: 'file' });

const STORAGE_KEY = 'merkora.localFolders.v1';
const HANDLE_PREFIX = 'dir-handle:';
const SKIP_DIRS = new Set(['node_modules', 'target', '__MACOSX', '$RECYCLE.BIN', 'System Volume Information']);

/** True when file name is supported for live preview / AI import and not a hidden or Office lock file. */
export function isSupportedFolderFile(name: string): boolean {
  const clean = name.trim();
  if (!clean || clean.startsWith('.') || clean.startsWith('~$')) return false;
  return fileKind(clean) !== 'other';
}

/** Diffs freshly scanned disk entries against the folder's previously acknowledged `seenFiles` map. */
export function diffFolderEntries(
  entries: LocalDiskEntry[],
  seenFiles?: Record<string, number>,
): Omit<ScannedLocalFile, 'linkId'>[] {
  const seen = seenFiles ?? {};
  return entries.map((e) => {
    let status: 'new' | 'updated' | 'seen';
    if (!(e.relPath in seen)) {
      status = 'new';
    } else if (e.mtimeMs > (seen[e.relPath] ?? 0) + 1000) {
      status = 'updated';
    } else {
      status = 'seen';
    }
    return {
      relPath: e.relPath,
      name: e.name,
      size: e.size,
      mtimeMs: e.mtimeMs,
      status,
    };
  });
}

export const AUTO_SYNC_MAX_BATCH = 40;

/** Selects folder files missing from `existingMaterials` or updated on disk (capped per pass). Pure – tested. */
export function selectFilesToAutoSync(
  entries: ScannedLocalFile[],
  existingMaterials: readonly { name: string; size?: number }[],
  maxBatch = AUTO_SYNC_MAX_BATCH,
): { batch: ScannedLocalFile[]; overflow: number } {
  const byName = new Map<string, number | undefined>();
  for (const m of existingMaterials) byName.set(m.name.toLowerCase(), m.size);
  const needed = entries.filter((e) => {
    const key = e.name.toLowerCase();
    if (!byName.has(key)) return true;
    const knownSize = byName.get(key);
    if (e.status === 'updated') return true;
    if (knownSize !== undefined && knownSize !== e.size) return true;
    return false;
  });
  return {
    batch: needed.slice(0, maxBatch),
    overflow: Math.max(0, needed.length - maxBatch),
  };
}

/** Safely parses and validates persisted folder link records. */
export function normalizeLocalFolderLinks(raw: unknown): LocalFolderLink[] {
  if (!Array.isArray(raw)) return [];
  const out: LocalFolderLink[] = [];
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Partial<LocalFolderLink>;
    if (typeof o.id !== 'string' || typeof o.courseId !== 'string' || typeof o.name !== 'string') continue;
    const role: LocalFolderRole = o.role === 'homework' || o.role === 'both' ? o.role : 'materials';
    const mode: 'tauri' | 'web-fsa' = o.mode === 'web-fsa' ? 'web-fsa' : 'tauri';
    if (mode === 'tauri' && typeof o.path !== 'string') continue;
    out.push({
      id: o.id,
      courseId: o.courseId,
      name: o.name,
      role,
      recursive: o.recursive !== false,
      ...(typeof o.autoSync === 'boolean' ? { autoSync: o.autoSync } : {}),
      ...(typeof o.path === 'string' ? { path: o.path } : {}),
      mode,
      linkedAt: typeof o.linkedAt === 'number' ? o.linkedAt : Date.now(),
      ...(typeof o.lastScannedAt === 'number' ? { lastScannedAt: o.lastScannedAt } : {}),
      ...(o.seenFiles && typeof o.seenFiles === 'object' ? { seenFiles: { ...o.seenFiles } } : {}),
    });
  }
  return out;
}

/** Selects linked folders matching an optional course scope and tab role (`materials` or `homework`). */
export function filterLinksForCourse(
  links: LocalFolderLink[],
  courseId?: string,
  role?: 'materials' | 'homework',
): LocalFolderLink[] {
  return links.filter((l) => {
    if (courseId && l.courseId !== courseId) return false;
    if (role === 'materials' && l.role === 'homework') return false;
    if (role === 'homework' && l.role === 'materials') return false;
    return true;
  });
}

export function joinLocalPath(folderPath: string, relPath: string): string {
  const sep = folderPath.includes('\\') && !folderPath.includes('/') ? '\\' : '/';
  const base = folderPath.replace(/[\\/]+$/, '');
  const cleanRel = relPath.split('/').filter(Boolean).join(sep);
  return cleanRel ? `${base}${sep}${cleanRel}` : base;
}

function loadFromStorage(): LocalFolderLink[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return normalizeLocalFolderLinks(raw);
  } catch {
    return [];
  }
}

let linksState: LocalFolderLink[] = loadFromStorage();
const listeners = new Set<() => void>();

function saveAndEmit(next: LocalFolderLink[]) {
  linksState = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota errors */
  }
  listeners.forEach((l) => l());
}

export function useLocalFolders(): LocalFolderLink[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => linksState,
  );
}

export const getLocalFolders = () => linksState;

export function addLocalFolderLink(link: LocalFolderLink) {
  saveAndEmit([...linksState, link]);
}

export function updateLocalFolderLink(id: string, patch: Partial<LocalFolderLink>) {
  saveAndEmit(linksState.map((l) => (l.id === id ? { ...l, ...patch } : l)));
}

export async function removeLocalFolderLink(id: string) {
  const target = linksState.find((l) => l.id === id);
  saveAndEmit(linksState.filter((l) => l.id !== id));
  if (target?.mode === 'web-fsa') {
    await kvDel(HANDLE_PREFIX + id).catch(() => undefined);
  }
}

/** Updates `seenFiles` baseline for a folder or merges newly acknowledged files into it. */
export function markFolderSeen(id: string, entries: Pick<ScannedLocalFile, 'relPath' | 'mtimeMs'>[], replaceAll = false) {
  const target = linksState.find((l) => l.id === id);
  if (!target) return;
  const nextSeen: Record<string, number> = replaceAll ? {} : { ...(target.seenFiles ?? {}) };
  for (const e of entries) {
    nextSeen[e.relPath] = Math.max(nextSeen[e.relPath] ?? 0, e.mtimeMs);
  }
  updateLocalFolderLink(id, { seenFiles: nextSeen, lastScannedAt: Date.now() });
}

const DISMISSED_AUTOSYNC_KEY = 'merkora.localFolders.dismissed.v1';

function loadDismissedMap(): Record<string, string[]> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = JSON.parse(localStorage.getItem(DISMISSED_AUTOSYNC_KEY) || '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    return raw as Record<string, string[]>;
  } catch {
    return {};
  }
}

function saveDismissedMap(map: Record<string, string[]>) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(DISMISSED_AUTOSYNC_KEY, JSON.stringify(map));
  } catch {
    /* ignore storage quota errors */
  }
}

/** Filenames explicitly deleted from a course Materialbox so auto-sync won't immediately re-import them. */
export function getDismissedAutoSyncSet(courseId: string): Set<string> {
  if (!courseId) return new Set();
  return new Set((loadDismissedMap()[courseId] ?? []).map((n) => n.toLowerCase()));
}

export function dismissAutoSyncFiles(courseId: string, names: string[]) {
  const clean = names.map((n) => n.trim().toLowerCase()).filter(Boolean);
  if (!courseId || !clean.length) return;
  const map = loadDismissedMap();
  const next = new Set([...(map[courseId] ?? []).map((n) => n.toLowerCase()), ...clean]);
  map[courseId] = [...next].slice(-300);
  saveDismissedMap(map);
}

export function clearDismissedAutoSyncFiles(courseId: string, names: string[]) {
  const drop = new Set(names.map((n) => n.trim().toLowerCase()).filter(Boolean));
  if (!courseId || !drop.size) return;
  const map = loadDismissedMap();
  const cur = map[courseId];
  if (!cur?.length) return;
  const remaining = cur.filter((n) => !drop.has(n.toLowerCase()));
  if (remaining.length) map[courseId] = remaining;
  else delete map[courseId];
  saveDismissedMap(map);
}

export function supportsLiveFolders(): boolean {
  if (inTauri && !isAndroid) return true;
  return typeof window !== 'undefined' && 'showDirectoryPicker' in window;
}

function folderBaseName(path: string): string {
  const parts = path.split(/[\\/]+/).filter(Boolean);
  return parts[parts.length - 1] || path;
}

/** Opens the native OS folder dialog (Desktop) or browser File System Access directory picker (Chromium). */
export async function pickAndLinkLocalFolder(
  courseId: string,
  role: LocalFolderRole = 'materials',
  recursive = true,
): Promise<LocalFolderLink | null> {
  if (inTauri && !isAndroid) {
    const picked = await pickLocalFolder(
      role === 'homework' ? 'Ordner mit Hausaufgaben / Übungen wählen' : 'Ordner mit Vorlesungsfolien / Material wählen',
    );
    if (!picked) return null;
    const existing = linksState.find((l) => l.courseId === courseId && l.mode === 'tauri' && l.path === picked);
    if (existing) return existing;
    const id = `lf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const link: LocalFolderLink = {
      id,
      courseId,
      name: folderBaseName(picked),
      role,
      recursive,
      path: picked,
      mode: 'tauri',
      linkedAt: Date.now(),
    };
    try {
      const initial = await scanLocalFolder(picked, recursive);
      const seenFiles: Record<string, number> = {};
      for (const e of initial) seenFiles[e.relPath] = e.mtimeMs;
      link.seenFiles = seenFiles;
      link.lastScannedAt = Date.now();
    } catch {
      /* scan will retry when rendered */
    }
    addLocalFolderLink(link);
    return link;
  }

  const picker = (window as unknown as { showDirectoryPicker?: (opts?: { mode?: 'read' }) => Promise<WebDirHandle> }).showDirectoryPicker;
  if (!picker) return null;
  try {
    const handle = await picker({ mode: 'read' });
    const id = `lf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    await kvSet(HANDLE_PREFIX + id, handle);
    const link: LocalFolderLink = {
      id,
      courseId,
      name: handle.name || 'Lokaler Ordner',
      role,
      recursive,
      mode: 'web-fsa',
      linkedAt: Date.now(),
    };
    const raw = await walkWebDirectory(handle, recursive);
    const seenFiles: Record<string, number> = {};
    for (const e of raw) seenFiles[e.relPath] = e.mtimeMs;
    link.seenFiles = seenFiles;
    link.lastScannedAt = Date.now();
    addLocalFolderLink(link);
    return link;
  } catch (e) {
    if ((e as DOMException)?.name === 'AbortError') return null;
    throw e;
  }
}

async function walkWebDirectory(
  root: WebDirHandle,
  recursive: boolean,
  prefix = '',
  depth = 0,
  out: LocalDiskEntry[] = [],
): Promise<LocalDiskEntry[]> {
  if (depth > 5 || out.length >= 1000 || !root.values) return out;
  for await (const entry of root.values()) {
    if (out.length >= 1000) break;
    if (entry.kind === 'directory') {
      if (recursive && !entry.name.startsWith('.') && !SKIP_DIRS.has(entry.name)) {
        const subPrefix = prefix ? `${prefix}/${entry.name}` : entry.name;
        await walkWebDirectory(entry, true, subPrefix, depth + 1, out);
      }
      continue;
    }
    if (!isSupportedFolderFile(entry.name)) continue;
    try {
      const f = await entry.getFile();
      out.push({
        relPath: prefix ? `${prefix}/${entry.name}` : entry.name,
        name: entry.name,
        size: f.size,
        mtimeMs: f.lastModified || 0,
      });
    } catch {
      /* ignore unreadable entries */
    }
  }
  if (depth === 0) {
    out.sort((a, b) => a.relPath.toLowerCase().localeCompare(b.relPath.toLowerCase()));
  }
  return out;
}

export async function scanFolderLink(link: LocalFolderLink, requestPermission = false): Promise<FolderScanResult> {
  try {
    if (link.mode === 'tauri') {
      if (!inTauri || isAndroid) {
        return { entries: [], error: 'Dieser Computer-Ordner ist nur in der Desktop-App auf diesem PC verfügbar.' };
      }
      if (!link.path) return { entries: [], error: 'Kein Ordnerpfad hinterlegt.' };
      const raw = await scanLocalFolder(link.path, link.recursive);
      return { entries: diffFolderEntries(raw, link.seenFiles).map((e) => ({ ...e, linkId: link.id })) };
    }

    const handle = await kvGet<WebDirHandle>(HANDLE_PREFIX + link.id);
    if (!handle) {
      return { entries: [], error: 'Ordner-Freigabe im Browser nicht mehr vorhanden – bitte neu verknüpfen.' };
    }
    const perm = (await handle.queryPermission?.({ mode: 'read' })) ?? 'granted';
    if (perm !== 'granted') {
      if (!requestPermission) return { entries: [], needsPermission: true };
      const nextPerm = (await handle.requestPermission?.({ mode: 'read' })) ?? 'denied';
      if (nextPerm !== 'granted') return { entries: [], needsPermission: true };
    }
    const raw = await walkWebDirectory(handle, link.recursive);
    return { entries: diffFolderEntries(raw, link.seenFiles).map((e) => ({ ...e, linkId: link.id })) };
  } catch (e) {
    return { entries: [], error: e instanceof Error ? e.message : String(e) };
  }
}

export async function loadLocalFileAsFile(link: LocalFolderLink, relPath: string, name: string): Promise<File> {
  if (link.mode === 'tauri') {
    if (!link.path) throw new Error('Ordnerpfad fehlt.');
    const buf = await readLocalFile(link.path, relPath);
    return new File([buf], name, { type: mimeOf(name) });
  }
  const handle = await kvGet<WebDirHandle>(HANDLE_PREFIX + link.id);
  if (!handle) throw new Error('Ordner-Freigabe abgelaufen.');
  const perm = (await handle.queryPermission?.({ mode: 'read' })) ?? 'granted';
  if (perm !== 'granted') {
    const req = (await handle.requestPermission?.({ mode: 'read' })) ?? 'denied';
    if (req !== 'granted') throw new Error('Lesezugriff auf den Ordner nicht erteilt.');
  }
  const segs = relPath.split('/').filter(Boolean);
  let dir = handle;
  for (let i = 0; i < segs.length - 1; i++) {
    if (!dir.getDirectoryHandle) throw new Error('Unterordner nicht lesbar.');
    dir = await dir.getDirectoryHandle(segs[i]);
  }
  const fileName = segs[segs.length - 1] || name;
  if (!dir.getFileHandle) throw new Error('Datei nicht lesbar.');
  const fh = await dir.getFileHandle(fileName);
  return fh.getFile();
}
