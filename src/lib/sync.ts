/**
 * Online sync of the learning data (decks, cards, progress, pictures) with Dropbox or Google Drive.
 * Everything lives in the person's own cloud storage: Dropbox "App folder" or Google Drive's hidden app data.
 * Two copies are merged card by card, so learning on two devices doesn't lose progress.
 */
import type { Skill } from './skills';
import type { PracticeSet } from './practice';
import { useSyncExternalStore } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { mediaGet, mediaKeys, mediaPutMany } from './db';
import { applySynced, getState, normalize, stripExportSecrets, subscribe, type Card, type Data, type Deck } from './store';
import { mergeQuickLinks } from './quickLinks';
import { mergeTodos } from './todos';
import { dropboxCodeBody, dropboxCodeUrl } from './dropboxAuth';
import { createSnapshot } from './snapshots';
import {
  inTauri,
  lanSyncTakeIncoming,
  lanSyncUpdateSnapshot,
  onLanSyncIncoming,
  syncFolderMediaGet,
  syncFolderMediaList,
  syncFolderMediaPut,
  syncFolderRead,
  syncFolderWrite,
} from './desktop';

export type SyncProvider = 'dropbox' | 'gdrive' | 'folder';
export type SyncConf = {
  provider: SyncProvider | null;
  auto: boolean;
  dropboxAppKey: string;
  dropboxRefresh?: string;
  dropboxAccess?: string;
  dropboxExp?: number;
  googleClientId: string;
  googleToken?: string;
  googleExp?: number;
  folderPath?: string;
  lanLastUrl?: string;
  lastSync?: number;
  device: string;
};
export type SyncStatus = { state: 'off' | 'idle' | 'syncing' | 'ok' | 'error' | 'login'; text: string; at?: number };

const CONF_KEY = 'merkora.sync';
const MAIN = 'merkora-sync.json';
const DROPBOX_TOKEN = 'https://api.dropboxapi.com/oauth2/token';

// ---------- config & status (small external store) ----------
function loadConf(): SyncConf {
  const base: SyncConf = { provider: null, auto: true, dropboxAppKey: '', googleClientId: '', device: Math.random().toString(36).slice(2, 8) };
  try {
    return { ...base, ...JSON.parse(localStorage.getItem(CONF_KEY) || '{}') };
  } catch {
    return base;
  }
}
let conf = loadConf();
let status: SyncStatus = conf.provider ? { state: 'idle', text: 'Bereit', at: conf.lastSync } : { state: 'off', text: 'Nicht verbunden' };
let snap = { conf, status };
const listeners = new Set<() => void>();
const emit = () => {
  snap = { conf, status };
  listeners.forEach((l) => l());
};
export function setConf(p: Partial<SyncConf>) {
  conf = { ...conf, ...p };
  try {
    localStorage.setItem(CONF_KEY, JSON.stringify(conf));
  } catch {
    /* ignore */
  }
  emit();
}
function setStatus(s: SyncStatus) {
  status = s;
  emit();
}
export const useSync = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => snap,
  );
export const getConf = () => conf;
export const redirectUri = () => `${location.origin}/sync-callback`;

// ---------- helpers ----------
const b64url = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
function randomString(n = 64) {
  const a = new Uint8Array(n);
  crypto.getRandomValues(a);
  return b64url(a).slice(0, n);
}
class SyncError extends Error {}
/** Readable text of any error (Tauri rejects with plain strings, not Error objects). */
export const errorText = (e: unknown) => (e instanceof Error ? e.message : typeof e === 'string' ? e : '') || '';
class NeedsLogin extends SyncError {}
class SyncConflict extends SyncError {}

async function check(res: Response, what: string) {
  if (res.ok) return res;
  if (res.status === 401) throw new NeedsLogin('Die Anmeldung ist abgelaufen. Bitte verbinde dich neu.');
  let msg = `${res.status}`;
  try {
    msg = (await res.text()).slice(0, 200) || msg;
  } catch {
    /* keep */
  }
  throw new SyncError(`${what} fehlgeschlagen (${msg}).`);
}

// ---------- Dropbox (OAuth with PKCE, refresh token; no secret needed) ----------
export async function dropboxConnect() {
  if (!conf.dropboxAppKey.trim()) throw new SyncError('Bitte zuerst den App-Key eintragen.');
  const verifier = randomString(64);
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  const state = randomString(16);
  const pkce = JSON.stringify({ verifier, state });
  sessionStorage.setItem('merkora.pkce', pkce);
  localStorage.setItem('merkora.pkce', pkce);
  const u = new URL('https://www.dropbox.com/oauth2/authorize');
  u.search = new URLSearchParams({
    client_id: conf.dropboxAppKey.trim(),
    response_type: 'code',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    token_access_type: 'offline',
    redirect_uri: redirectUri(),
    state,
  }).toString();
  // In the app the sign-in opens in the normal browser (Google refuses sign-ins inside app windows);
  // Merkora's local server catches the return and hands it over (event "oauth-callback").
  const { inTauri, openExternal } = await import('./desktop');
  if (inTauri) {
    await listenForBrowserSignIn();
    await openExternal(u.toString());
    setStatus({ state: 'login', text: 'Warte auf die Anmeldung im Browser …' });
    return;
  }
  location.assign(u.toString());
}

let browserSignIn = false;
async function listenForBrowserSignIn() {
  if (browserSignIn) return;
  browserSignIn = true;
  const { listen } = await import('@tauri-apps/api/event');
  await listen<string>('oauth-callback', (e) => {
    void dropboxFinish(new URLSearchParams(e.payload))
      .then(() => syncNow())
      .catch((err: Error) => setStatus({ state: 'error', text: err.message }));
  });
}

/** Finishes the Dropbox sign-in on /sync-callback. */
export async function dropboxFinish(params: URLSearchParams) {
  const saved = JSON.parse(sessionStorage.getItem('merkora.pkce') || localStorage.getItem('merkora.pkce') || 'null') as { verifier: string; state: string } | null;
  if (params.get('error')) throw new SyncError(params.get('error_description') || 'Anmeldung abgebrochen.');
  if (!saved || saved.state !== params.get('state')) throw new SyncError('Die Anmeldung passt nicht zu dieser Sitzung. Bitte noch einmal verbinden.');
  const res = await fetch(DROPBOX_TOKEN, {
    method: 'POST',
    body: new URLSearchParams({
      code: params.get('code') || '',
      grant_type: 'authorization_code',
      client_id: conf.dropboxAppKey.trim(),
      redirect_uri: redirectUri(),
      code_verifier: saved.verifier,
    }),
  });
  await check(res, 'Dropbox-Anmeldung');
  const j = await res.json();
  sessionStorage.removeItem('merkora.pkce');
  localStorage.removeItem('merkora.pkce');
  setConf({ provider: 'dropbox', dropboxAccess: j.access_token, dropboxRefresh: j.refresh_token, dropboxExp: Date.now() + (j.expires_in - 60) * 1000 });
  setStatus({ state: 'idle', text: 'Mit Dropbox verbunden' });
}

/**
 * Sign-in "mit Code" (phone, or when returning to Merkora fails): opens the Dropbox page in the browser;
 * after allowing access Dropbox shows a code that is pasted into Merkora (dropboxFinishCode).
 */
export async function dropboxConnectCode(): Promise<void> {
  if (!conf.dropboxAppKey.trim()) throw new SyncError('Bitte zuerst den App-Key eintragen.');
  const verifier = randomString(64);
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  localStorage.setItem('merkora.pkce.code', verifier);
  const url = dropboxCodeUrl(conf.dropboxAppKey, challenge);
  const { inTauri, openExternal } = await import('./desktop');
  if (inTauri) await openExternal(url);
  else window.open(url, '_blank', 'noopener');
}

export async function dropboxFinishCode(code: string): Promise<void> {
  const verifier = localStorage.getItem('merkora.pkce.code');
  if (!verifier) throw new SyncError('Starte zuerst „Mit Code anmelden“.');
  if (!code.trim()) throw new SyncError('Bitte den Code von Dropbox einfügen.');
  const res = await fetch(DROPBOX_TOKEN, { method: 'POST', body: dropboxCodeBody(conf.dropboxAppKey, code, verifier) });
  if (res.status === 400) throw new SyncError('Der Code passt nicht oder ist abgelaufen – öffne Dropbox noch einmal und kopiere den neuen Code.');
  await check(res, 'Dropbox-Anmeldung');
  const j = await res.json();
  localStorage.removeItem('merkora.pkce.code');
  setConf({ provider: 'dropbox', dropboxAccess: j.access_token, dropboxRefresh: j.refresh_token, dropboxExp: Date.now() + (j.expires_in - 60) * 1000 });
  setStatus({ state: 'idle', text: 'Mit Dropbox verbunden' });
}

async function dropboxToken(): Promise<string> {
  if (conf.dropboxAccess && (conf.dropboxExp ?? 0) > Date.now()) return conf.dropboxAccess;
  if (!conf.dropboxRefresh) throw new NeedsLogin('Bitte mit Dropbox verbinden.');
  const res = await fetch(DROPBOX_TOKEN, {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: conf.dropboxRefresh, client_id: conf.dropboxAppKey.trim() }),
  });
  if (res.status === 400 || res.status === 401) throw new NeedsLogin('Die Dropbox-Verbindung wurde aufgehoben. Bitte neu verbinden.');
  await check(res, 'Dropbox-Anmeldung erneuern');
  const j = await res.json();
  setConf({ dropboxAccess: j.access_token, dropboxExp: Date.now() + (j.expires_in - 60) * 1000 });
  return j.access_token;
}

const dbxArg = (o: object) => JSON.stringify(o).replace(/[\u007f-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

const dropbox: Remote = {
  async readMain() {
    const res = await fetch('https://content.dropboxapi.com/2/files/download', {
      method: 'POST',
      headers: { authorization: `Bearer ${await dropboxToken()}`, 'Dropbox-API-Arg': dbxArg({ path: '/' + MAIN }) },
    });
    if (res.status === 409) return { doc: null };
    await check(res, 'Laden aus Dropbox');
    let rev: string | undefined;
    try {
      const meta = JSON.parse(res.headers.get('dropbox-api-result') || '{}') as { rev?: string };
      if (typeof meta.rev === 'string' && meta.rev) rev = meta.rev;
    } catch {
      /* ignore missing metadata header */
    }
    return { doc: parseSyncDoc(await res.json()), rev };
  },
  async writeMain(doc, expectedRev) {
    const mode = expectedRev ? { '.tag': 'update', update: expectedRev } : 'add';
    const res = await fetch('https://content.dropboxapi.com/2/files/upload', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${await dropboxToken()}`,
        'Content-Type': 'application/octet-stream',
        'Dropbox-API-Arg': dbxArg({ path: '/' + MAIN, mode, mute: true }),
      },
      body: JSON.stringify(doc),
    });
    if (res.status === 409) {
      throw new SyncConflict('Dropbox-Stand wurde zwischenzeitlich von einem anderen Gerät aktualisiert.');
    }
    await check(res, 'Speichern in Dropbox');
  },
  async listMedia() {
    const out = new Map<string, string>();
    const token = await dropboxToken();
    let res = await fetch('https://api.dropboxapi.com/2/files/list_folder', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ path: '/media', limit: 2000 }),
    });
    if (res.status === 409) return out;
    for (;;) {
      await check(res, 'Bilderliste aus Dropbox');
      const j = await res.json();
      for (const e of j.entries || []) if (e['.tag'] === 'file') out.set(e.name, e.path_lower);
      if (!j.has_more) break;
      res = await fetch('https://api.dropboxapi.com/2/files/list_folder/continue', {
        method: 'POST',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify({ cursor: j.cursor }),
      });
    }
    return out;
  },
  async putMedia(id, blob) {
    const res = await fetch('https://content.dropboxapi.com/2/files/upload', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${await dropboxToken()}`,
        'Content-Type': 'application/octet-stream',
        'Dropbox-API-Arg': dbxArg({ path: `/media/${id}`, mode: 'overwrite', mute: true }),
      },
      body: blob,
    });
    await check(res, 'Bild hochladen');
  },
  async getMedia(id, ref) {
    const res = await fetch('https://content.dropboxapi.com/2/files/download', {
      method: 'POST',
      headers: { authorization: `Bearer ${await dropboxToken()}`, 'Dropbox-API-Arg': dbxArg({ path: ref || `/media/${id}` }) },
    });
    if (res.status === 409) return null;
    await check(res, 'Bild laden');
    return res.blob();
  },
};

// ---------- Google Drive (Google Identity Services token, hidden app-data folder) ----------
type TokenClient = { requestAccessToken: (o?: { prompt?: string }) => void };
declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (o: {
            client_id: string;
            scope: string;
            callback: (r: { access_token?: string; expires_in?: number; error?: string; error_description?: string }) => void;
            error_callback?: (e: { message?: string; type?: string }) => void;
          }) => TokenClient;
        };
      };
    };
  }
}
function loadGis(): Promise<void> {
  if (window.google?.accounts) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new SyncError('Google-Anmeldung konnte nicht geladen werden (keine Internetverbindung?).'));
    document.head.appendChild(s);
  });
}

/** Opens Google's sign-in window (must be called from a click). */
export async function googleConnect(prompt: '' | 'consent' = 'consent') {
  if (!conf.googleClientId.trim()) throw new SyncError('Bitte zuerst die Client-ID eintragen.');
  await loadGis();
  await new Promise<void>((resolve, reject) => {
    const client = window.google!.accounts.oauth2.initTokenClient({
      client_id: conf.googleClientId.trim(),
      scope: 'https://www.googleapis.com/auth/drive.appdata',
      callback: (r) => {
        if (r.error || !r.access_token) return reject(new SyncError(r.error_description || r.error || 'Anmeldung abgebrochen.'));
        setConf({ provider: 'gdrive', googleToken: r.access_token, googleExp: Date.now() + ((r.expires_in ?? 3600) - 60) * 1000 });
        setStatus({ state: 'idle', text: 'Mit Google Drive verbunden' });
        resolve();
      },
      error_callback: (e) => reject(new SyncError(e.message || 'Das Google-Fenster wurde geschlossen.')),
    });
    client.requestAccessToken({ prompt });
  });
}
function googleToken(): string {
  if (conf.googleToken && (conf.googleExp ?? 0) > Date.now()) return conf.googleToken;
  throw new NeedsLogin('Die Google-Anmeldung gilt eine Stunde. Klicke auf „Neu anmelden“, um weiter zu synchronisieren.');
}
const G = 'https://www.googleapis.com/drive/v3/files';
const GU = 'https://www.googleapis.com/upload/drive/v3/files';
async function gFind(name: string): Promise<{ id: string; rev?: string } | null> {
  const q = encodeURIComponent(`name='${name}' and trashed=false`);
  const res = await fetch(`${G}?spaces=appDataFolder&q=${q}&fields=files(id,version,md5Checksum,modifiedTime)&pageSize=1`, {
    headers: { authorization: `Bearer ${googleToken()}` },
  });
  await check(res, 'Suche in Google Drive');
  const file = (await res.json()).files?.[0] as { id?: string; version?: string; md5Checksum?: string; modifiedTime?: string } | undefined;
  if (!file?.id) return null;
  const rev = [file.version, file.md5Checksum, file.modifiedTime].filter(Boolean).join(':') || undefined;
  return { id: file.id, rev };
}
async function gUpload(name: string, body: Blob, existing?: string | null, ifMatchEtag?: string) {
  const auth: Record<string, string> = { authorization: `Bearer ${googleToken()}` };
  if (existing) {
    if (ifMatchEtag) auth['If-Match'] = ifMatchEtag;
    const res = await fetch(`${GU}/${existing}?uploadType=media`, { method: 'PATCH', headers: auth, body });
    if (res.status === 412) throw new SyncConflict('Google-Drive-Stand wurde zwischenzeitlich aktualisiert.');
    await check(res, 'Speichern in Google Drive');
    return;
  }
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify({ name, parents: ['appDataFolder'] })], { type: 'application/json' }));
  form.append('file', body);
  const res = await fetch(`${GU}?uploadType=multipart`, { method: 'POST', headers: auth, body: form });
  await check(res, 'Speichern in Google Drive');
}
let gMainId: string | null = null;
const gdrive: Remote = {
  async readMain() {
    const found = await gFind(MAIN);
    gMainId = found?.id ?? null;
    if (!found) return { doc: null };
    const res = await fetch(`${G}/${found.id}?alt=media`, { headers: { authorization: `Bearer ${googleToken()}` } });
    await check(res, 'Laden aus Google Drive');
    const etag = res.headers.get('etag') || undefined;
    const rev = etag ? `etag:${etag}` : found.rev;
    return { doc: parseSyncDoc(await res.json()), rev };
  },
  async writeMain(doc, expectedRev) {
    const current = await gFind(MAIN);
    gMainId = current?.id ?? gMainId;
    if (!expectedRev && current) {
      throw new SyncConflict('Google-Drive-Stand wurde inzwischen neu angelegt.');
    }
    if (expectedRev && !expectedRev.startsWith('etag:') && current?.rev && current.rev !== expectedRev) {
      throw new SyncConflict('Google-Drive-Stand wurde zwischenzeitlich aktualisiert.');
    }
    const ifMatch = expectedRev?.startsWith('etag:') ? expectedRev.slice(5) : undefined;
    await gUpload(MAIN, new Blob([JSON.stringify(doc)], { type: 'application/json' }), current?.id ?? gMainId, ifMatch);
  },
  async listMedia() {
    const out = new Map<string, string>();
    let page = '';
    do {
      const q = encodeURIComponent("name contains 'media-' and trashed=false");
      const res = await fetch(`${G}?spaces=appDataFolder&q=${q}&fields=nextPageToken,files(id,name)&pageSize=1000${page ? `&pageToken=${page}` : ''}`, {
        headers: { authorization: `Bearer ${googleToken()}` },
      });
      await check(res, 'Bilderliste aus Google Drive');
      const j = await res.json();
      for (const f of j.files || []) out.set(String(f.name).replace(/^media-/, ''), f.id);
      page = j.nextPageToken || '';
    } while (page);
    return out;
  },
  async putMedia(id, blob) {
    await gUpload(`media-${id}`, blob);
  },
  async getMedia(_id, ref) {
    if (!ref) return null;
    const res = await fetch(`${G}/${ref}?alt=media`, { headers: { authorization: `Bearer ${googleToken()}` } });
    if (res.status === 404) return null;
    await check(res, 'Bild laden');
    return res.blob();
  },
};

// ---------- merging ----------
type SyncDoc = { app: 'merkora'; format: 1; savedAt: number; device: string; data: Data };
function parseSyncDoc(raw: unknown): SyncDoc | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<SyncDoc>;
  const normalized = normalize(obj.data);
  if (!normalized) return null;
  return {
    app: 'merkora',
    format: 1,
    savedAt: typeof obj.savedAt === 'number' && Number.isFinite(obj.savedAt) ? obj.savedAt : Date.now(),
    device: typeof obj.device === 'string' ? obj.device : '',
    data: normalized,
  };
}
type ReadMainResult = { doc: SyncDoc | null; rev?: string };
type Remote = {
  readMain(): Promise<ReadMainResult>;
  writeMain(doc: SyncDoc, expectedRev?: string): Promise<void>;
  /** media id → provider reference (path or file id) */
  listMedia(): Promise<Map<string, string>>;
  putMedia(id: string, blob: Blob): Promise<void>;
  getMedia(id: string, ref?: string): Promise<Blob | null>;
};

function itemUpdatedAt(obj: unknown): number {
  if (!obj || typeof obj !== 'object') return 0;
  const r = obj as { updatedAt?: number; createdAt?: number };
  return (typeof r.updatedAt === 'number' && Number.isFinite(r.updatedAt) ? r.updatedAt : 0) ||
    (typeof r.createdAt === 'number' && Number.isFinite(r.createdAt) ? r.createdAt : 0);
}

/**
 * Lossless per-card merge:
 * - Card text & metadata (`front`, `back`, `hint`, `note`, `tags`, ...) compare via `updatedAt` (fallback `createdAt`).
 * - FSRS / SRS review state (`srs`, `srs.mem`) compares independently via `srs.last` (fallback `srs.reps` / `srs.mem`).
 * Editing a typo on one device never wipes recent reviews from another device, and vice versa.
 */
export function mergeCard(a: Card, b: Card): Card {
  const contentA = a.updatedAt ?? a.createdAt ?? 0;
  const contentB = b.updatedAt ?? b.createdAt ?? 0;
  const contentWinner = contentB > contentA ? b : a;

  const srsLastA = a.srs?.last ?? 0;
  const srsLastB = b.srs?.last ?? 0;
  let srsWinner: Card;
  if (srsLastB !== srsLastA) {
    srsWinner = srsLastB > srsLastA ? b : a;
  } else if ((b.srs?.reps ?? 0) !== (a.srs?.reps ?? 0)) {
    srsWinner = (b.srs?.reps ?? 0) > (a.srs?.reps ?? 0) ? b : a;
  } else if (b.srs?.mem && !a.srs?.mem) {
    srsWinner = b;
  } else {
    srsWinner = a;
  }

  const createdAt = Math.min(a.createdAt, b.createdAt);
  const maxUpdated = Math.max(a.updatedAt ?? 0, b.updatedAt ?? 0);
  const maxRetest = Math.max(a.retestBoostAt ?? 0, b.retestBoostAt ?? 0);

  return {
    ...contentWinner,
    createdAt,
    ...(maxUpdated > 0 ? { updatedAt: maxUpdated } : {}),
    srs: srsWinner.srs,
    ...(maxRetest > 0 ? { retestBoostAt: maxRetest } : {}),
  };
}

function unionById<T extends { id: string }>(a: T[], b: T[], isDel: (id: string) => boolean, pick: (x: T, y: T) => T = (x) => x): T[] {
  const map = new Map<string, T>();
  for (const x of a) if (!isDel(x.id)) map.set(x.id, x);
  for (const y of b) {
    if (isDel(y.id)) continue;
    const x = map.get(y.id);
    map.set(y.id, x ? pick(x, y) : y);
  }
  return [...map.values()];
}
function mergeDeck(a: Deck, b: Deck, isDel: (id: string) => boolean): Deck {
  const newer = (b.updatedAt ?? 0) > (a.updatedAt ?? 0) ? b : a;
  const older = newer === a ? b : a;
  const cards = unionById(newer.cards, older.cards, isDel, mergeCard);
  const path = { ...(older.path ?? {}) };
  for (const [k, r] of Object.entries(newer.path ?? {})) {
    const o = path[k];
    path[k] = o ? { stars: Math.max(o.stars, r.stars), best: Math.max(o.best, r.best), at: Math.max(o.at, r.at) } : r;
  }
  // practice sets of both devices; progress per task: solved on either counts, the higher tries/hints stay
  const sets = new Map((older.practice ?? []).map((p) => [p.id, p]));
  for (const p of newer.practice ?? []) {
    const o = sets.get(p.id);
    sets.set(
      p.id,
      o
        ? {
            ...p,
            progress: p.progress.map((x, i) => {
              const y = o.progress[i];
              return y ? { solved: x.solved || y.solved, tries: Math.max(x.tries, y.tries), hints: Math.max(x.hints, y.hints), shown: x.shown || y.shown } : x;
            }),
          }
        : p,
    );
  }
  const practice = sets.size ? [...sets.values()].sort((x, y) => y.createdAt - x.createdAt) : undefined;
  return { ...newer, cards, path, ...(practice ? { practice } : {}), updatedAt: Math.max(a.updatedAt ?? 0, b.updatedAt ?? 0) || undefined };
}
/** Progress of the same practice set on two devices: solved on either counts, the higher tries/hints stay. */
function mergeSet(a?: PracticeSet, b?: PracticeSet): PracticeSet | undefined {
  if (!a || !b) return a ?? b;
  if (a.id !== b.id) return a.createdAt >= b.createdAt ? a : b;
  return { ...a, progress: a.progress.map((x, i) => { const y = b.progress[i]; return y ? { solved: x.solved || y.solved, tries: Math.max(x.tries, y.tries), hints: Math.max(x.hints, y.hints), shown: x.shown || y.shown } : x; }) };
}
/** A skill changed on two devices: the newer plan wins, lessons and tests keep the progress of both. */
const mergeDays = (a?: Record<string, number>, b?: Record<string, number>) => {
  if (!a && !b) return undefined;
  const out = { ...(a ?? {}) };
  for (const [k, n] of Object.entries(b ?? {})) out[k] = Math.max(n, out[k] ?? 0);
  return out;
};

export function mergeSkill(a: Skill, b: Skill): Skill {
  const newer = b.updatedAt > a.updatedAt ? b : a;
  const older = newer === a ? b : a;
  const oldLessons = new Map(older.stages.flatMap((st) => st.lessons).map((l) => [l.id, l]));
  const oldStages = new Map(older.stages.map((st) => [st.id, st]));
  return {
    ...newer,
    plan: { ...older.plan, ...newer.plan },
    review: mergeSet(newer.review, older.review),
    // solved tasks per day: the higher count of each day (learning on two devices loses nothing)
    activity: mergeDays(older.activity, newer.activity),
    stages: newer.stages.map((st) => ({
      ...st,
      test: mergeSet(st.test, oldStages.get(st.id)?.test),
      passed: st.passed || oldStages.get(st.id)?.passed || undefined,
      lessons: st.lessons.map((l) => ({ ...l, set: mergeSet(l.set, oldLessons.get(l.id)?.set) })),
    })),
  };
}

export function mergeData(local: Data, remote: Data): Data {
  const deleted: Record<string, number> = { ...(remote.deleted ?? {}) };
  for (const [id, ts] of Object.entries(local.deleted ?? {})) {
    deleted[id] = Math.max(ts, deleted[id] ?? 0);
  }
  const isDel = (id: string) => id in deleted;
  const seen = new Set<string>();
  const reviews = [...local.reviews, ...(remote.reviews ?? [])].filter((r) => {
    const k = `${r.deckId}|${r.cardId}|${r.at}`;
    if (seen.has(k) || isDel(r.deckId)) return false;
    seen.add(k);
    return true;
  });
  const xp = { ...(remote.game?.xpByDay ?? {}) };
  for (const [d, n] of Object.entries(local.game.xpByDay)) xp[d] = Math.max(n, xp[d] ?? 0);
  const minutes = { ...(remote.game?.minutesByDay ?? {}) };
  for (const [d, n] of Object.entries(local.game.minutesByDay ?? {})) minutes[d] = Math.max(n, minutes[d] ?? 0);
  const localAqua = local.game.aquarium;
  const remoteAqua = remote.game?.aquarium;
  let aquarium: Record<string, number> | undefined;
  if (localAqua || remoteAqua) {
    aquarium = {};
    for (const src of [remoteAqua, localAqua]) {
      if (!src) continue;
      for (const [k, ts] of Object.entries(src)) {
        if (typeof ts !== 'number' || !Number.isFinite(ts) || ts <= 0) continue;
        const prev = aquarium[k];
        aquarium[k] = prev && prev > 0 ? Math.min(prev, ts) : ts;
      }
    }
  }
  const bannerCreatures = local.game.bannerCreatures ?? remote.game?.bannerCreatures;
  const localG = local.grades;
  const remoteG = remote.grades;
  const grades =
    localG && remoteG
      ? (remoteG.updatedAt ?? 0) > (localG.updatedAt ?? 0)
        ? remoteG
        : localG
      : (localG ?? remoteG);
  const localT = local.trading;
  const remoteT = remote.trading;
  let trading =
    localT && remoteT
      ? (remoteT.updatedAt ?? 0) > (localT.updatedAt ?? 0)
        ? remoteT
        : localT
      : (localT ?? remoteT);
  if (trading) {
    // Never accept a remote finnhubKey and always preserve the device-local finnhubKey.
    const { finnhubKey: _remoteKey, ...rest } = trading;
    trading = localT?.finnhubKey ? { ...rest, finnhubKey: localT.finnhubKey } : rest;
  }
  return {
    ...local,
    workspaces: unionById(local.workspaces, remote.workspaces ?? [], isDel, (x, y) =>
      itemUpdatedAt(y) > itemUpdatedAt(x) ? y : x,
    ),
    courses: unionById(local.courses, remote.courses ?? [], isDel, (x, y) => {
      const newer = itemUpdatedAt(y) > itemUpdatedAt(x) ? y : x;
      const older = newer === x ? y : x;
      return {
        ...older,
        ...newer,
        ects: newer.ects ?? older.ects,
        semester: newer.semester ?? older.semester,
        moduleStatus: newer.moduleStatus ?? older.moduleStatus,
        targetGrade: newer.targetGrade ?? older.targetGrade,
        archiveSummary:
          newer.archiveSummary && older.archiveSummary
            ? newer.archiveSummary.archivedAt >= older.archiveSummary.archivedAt
              ? newer.archiveSummary
              : older.archiveSummary
            : (newer.archiveSummary ?? older.archiveSummary),
        folders: unionById(newer.folders ?? [], older.folders ?? [], isDel, (fx, fy) =>
          itemUpdatedAt(fy) > itemUpdatedAt(fx) ? fy : fx,
        ),
        materials: unionById(newer.materials ?? [], older.materials ?? [], isDel, (mx, my) =>
          my.addedAt > mx.addedAt ? my : mx,
        ),
      };
    }),
    decks: unionById(local.decks, remote.decks ?? [], isDel, (x, y) => mergeDeck(x, y, isDel)),
    skills: unionById(local.skills ?? [], remote.skills ?? [], isDel, mergeSkill),
    homework: unionById(local.homework ?? [], remote.homework ?? [], isDel, (x, y) => ((y.updatedAt ?? y.createdAt) > (x.updatedAt ?? x.createdAt) ? y : x)),
    ...(grades ? { grades } : {}),
    ...(trading ? { trading } : {}),
    timetable: unionById(local.timetable ?? [], remote.timetable ?? [], isDel, (x, y) => ((y.updatedAt ?? 0) > (x.updatedAt ?? 0) ? y : x)),
    studyBlocks: unionById(local.studyBlocks ?? [], remote.studyBlocks ?? [], isDel, (x, y) => ((y.updatedAt ?? 0) > (x.updatedAt ?? 0) ? y : x)),
    timelines: unionById(local.timelines ?? [], remote.timelines ?? [], isDel, (x, y) => ((y.updatedAt ?? 0) > (x.updatedAt ?? 0) ? y : x)),
    pdfAnnotations: unionById(local.pdfAnnotations ?? [], remote.pdfAnnotations ?? [], isDel, (x, y) => ((y.updatedAt ?? 0) > (x.updatedAt ?? 0) ? y : x)),
    courseNotes: unionById(local.courseNotes ?? [], remote.courseNotes ?? [], isDel, (x, y) => ((y.updatedAt ?? 0) > (x.updatedAt ?? 0) ? y : x)),
    scratchNotes: unionById(local.scratchNotes ?? [], remote.scratchNotes ?? [], isDel, (x, y) => ((y.updatedAt ?? 0) > (x.updatedAt ?? 0) ? y : x)),
    quickLinks: mergeQuickLinks(local.quickLinks ?? [], remote.quickLinks ?? [], isDel),
    reviews: reviews.sort((x, y) => x.at - y.at),
    exams: unionById(local.exams ?? [], remote.exams ?? [], isDel, (x, y) => ((y.updatedAt ?? y.createdAt) > (x.updatedAt ?? x.createdAt) ? y : x)),
    todos: mergeTodos(local.todos ?? [], remote.todos ?? [], isDel),
    game: {
      ...local.game,
      xpByDay: xp,
      minutesByDay: minutes,
      ...(aquarium ? { aquarium } : {}),
      ...(bannerCreatures !== undefined ? { bannerCreatures } : {}),
    },
    deleted,
  };
}
const shareable = (d: Data) => JSON.stringify({ ...stripExportSecrets(d), settings: undefined, jobs: undefined });

function referencedMedia(d: Data) {
  const ids = new Set<string>();
  const re = /data-media="([^"]+)"/g;
  for (const deck of d.decks)
    for (const c of deck.cards) if (c.html) for (const s of [c.front, c.back]) for (const m of s.matchAll(re)) ids.add(m[1]);
  for (const deck of d.decks) for (const f of deck.files ?? []) ids.add(f.id);
  // module-level materials travel along too
  for (const crs of d.courses) for (const m of crs.materials ?? []) if (m.isFile) ids.add(m.id);
  // the documents of skills travel along too
  for (const sk of d.skills ?? []) for (const f of sk.files ?? []) ids.add(f.id);
  // attached homework worksheets travel along too
  for (const hw of d.homework ?? []) if (hw.mediaId) ids.add(hw.mediaId);
  return ids;
}

// ---------- Cloud-folder sync (OneDrive / iCloud / Google Drive / Nextcloud local folder) ----------
function bytesToB64(bytes: Uint8Array): string {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function b64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function contentRev(raw: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < raw.length; i++) {
    const c = raw.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
  }
  return `${raw.length}:${(h1 >>> 0).toString(16)}:${(h2 >>> 0).toString(16)}`;
}

const folderRemote: Remote = {
  async readMain() {
    if (!conf.folderPath) throw new Error('Kein Cloud-Ordner gewählt.');
    const raw = await syncFolderRead(conf.folderPath);
    if (!raw) return { doc: null };
    return { doc: parseSyncDoc(JSON.parse(raw)), rev: contentRev(raw) };
  },
  async writeMain(doc, expectedRev) {
    if (!conf.folderPath) throw new Error('Kein Cloud-Ordner gewählt.');
    const cur = await syncFolderRead(conf.folderPath);
    if (expectedRev) {
      if (!cur || contentRev(cur) !== expectedRev) {
        throw new SyncConflict('Cloud-Ordner wurde zwischenzeitlich geändert.');
      }
    } else if (cur) {
      throw new SyncConflict('Cloud-Ordner enthält inzwischen einen neueren Stand.');
    }
    await syncFolderWrite(conf.folderPath, JSON.stringify(doc));
  },
  async listMedia() {
    if (!conf.folderPath) return new Map();
    const names = await syncFolderMediaList(conf.folderPath);
    return new Map(names.map((n) => [n, n]));
  },
  async putMedia(id, blob) {
    if (!conf.folderPath) throw new Error('Kein Cloud-Ordner gewählt.');
    const buf = new Uint8Array(await blob.arrayBuffer());
    await syncFolderMediaPut(conf.folderPath, id, bytesToB64(buf));
  },
  async getMedia(id) {
    if (!conf.folderPath) return null;
    const b64 = await syncFolderMediaGet(conf.folderPath, id);
    if (!b64) return null;
    return new Blob([b64ToBytes(b64)]);
  },
};

export function buildSyncDoc(d?: Data): SyncDoc {
  return {
    app: 'merkora',
    format: 1,
    savedAt: Date.now(),
    device: conf.device,
    data: { ...stripExportSecrets(d ?? getState().data), jobs: [] },
  };
}

/** Parses `merkora-sync://IP:PORT?pin=123456`, `http://IP:PORT#123456` or JSON `{ url, pin }`. */
export function parseLanQrPayload(raw: string): { url: string; pin: string } | null {
  const text = raw.trim();
  if (!text) return null;
  if (text.startsWith('{')) {
    try {
      const o = JSON.parse(text) as { url?: string; pin?: string };
      if (o.url && o.pin && /^\d{4,8}$/.test(String(o.pin).trim())) {
        return { url: String(o.url).replace(/\/+$/, ''), pin: String(o.pin).trim() };
      }
    } catch {
      return null;
    }
  }
  const normalized = text.startsWith('merkora-sync://') ? 'http://' + text.slice('merkora-sync://'.length) : text;
  try {
    const u = new URL(normalized);
    const pin = u.searchParams.get('pin') || u.hash.replace(/^#/, '');
    if (!u.hostname || !/^\d{4,8}$/.test(pin)) return null;
    const origin = `http://${u.hostname}${u.port ? ':' + u.port : ''}`;
    return { url: origin, pin };
  } catch {
    return null;
  }
}

export type LanSnapPayload = {
  deckId?: string;
  mime: string;
  dataBase64: string;
  caption?: string;
};

export type LanSnap = LanSnapPayload & {
  id: string;
  receivedAt: number;
};

let lanServerActive = false;

export function setLanServerActive(active: boolean) {
  lanServerActive = active;
}

/** Pushes the latest local state snapshot to the active LAN sync server (no-op if inactive). */
export async function updateLanState(d?: Data): Promise<void> {
  if (!inTauri) return;
  const snapshotJson = JSON.stringify(buildSyncDoc(d));
  try {
    await invoke<void>('update_lan_state', { snapshotJson });
  } catch {
    try {
      await lanSyncUpdateSnapshot(snapshotJson);
    } catch {
      /* ignore when server is stopped */
    }
  }
}

/** Polls and drains queued Snap-to-Desktop images received by the local LAN sync server. */
export async function pollLanSnaps(): Promise<LanSnap[]> {
  if (!inTauri) return [];
  try {
    return await invoke<LanSnap[]>('poll_lan_snaps');
  } catch {
    return [];
  }
}

/** Subscribes to live Snap-to-Desktop photos arriving via `POST /snap`. */
export async function onLanSnapReceived(cb: (snap: LanSnap) => void): Promise<() => void> {
  if (!inTauri) return () => undefined;
  const { listen } = await import('@tauri-apps/api/event');
  return listen<LanSnap>('merkora:snap-received', (e) => {
    if (e.payload) cb(e.payload);
  });
}

/** Sends a photo from phone/client directly to the desktop peer (`POST /snap`, PIN-authenticated). */
export async function sendSnapToLanPeer(
  rawUrl: string,
  pin: string,
  payload: LanSnapPayload,
): Promise<{ ok: boolean; id?: string }> {
  const base = rawUrl.trim().replace(/^merkora-sync:\/\//, 'http://').split(/[?#]/)[0].replace(/\/+$/, '');
  const cleanPin = pin.trim();
  if (!base || !cleanPin) throw new Error('Bitte Adresse und 6-stelligen PIN eingeben.');
  if (!payload.dataBase64 || !payload.mime) throw new Error('Kein gültiges Bild ausgewählt.');
  const res = await fetch(`${base}/snap`, {
    method: 'POST',
    headers: {
      'X-Merkora-Pin': cleanPin,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new Error('Falscher Sync-PIN.');
  if (res.status === 429) throw new Error('Zu viele falsche PIN-Versuche – Freigabe wurde gesperrt.');
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const j = (await res.json()) as { error?: string };
      if (j.error) msg = j.error;
    } catch {
      /* keep status */
    }
    throw new Error(`Foto konnte nicht gesendet werden (${msg}).`);
  }
  setConf({ lanLastUrl: base });
  try {
    return (await res.json()) as { ok: boolean; id?: string };
  } catch {
    return { ok: true };
  }
}

/** Direct peer-to-peer LAN sync over local Wi-Fi HTTP + 6-digit PIN. */
export async function syncWithLanPeer(rawUrl: string, pin: string): Promise<{ up: number; down: number }> {
  const base = rawUrl.trim().replace(/^merkora-sync:\/\//, 'http://').split(/[?#]/)[0].replace(/\/+$/, '');
  const cleanPin = pin.trim();
  if (!base || !cleanPin) throw new Error('Bitte Adresse und 6-stelligen PIN eingeben.');
  const headers = { 'X-Merkora-Pin': cleanPin };

  const getRes = await fetch(`${base}/sync/state`, { headers });
  if (getRes.status === 401) throw new Error('Falscher Sync-PIN.');
  if (!getRes.ok) throw new Error(`Verbindung fehlgeschlagen (HTTP ${getRes.status}).`);
  const remoteDoc = parseSyncDoc(await getRes.json());

  const local = getState().data;
  let merged = remoteDoc?.data ? mergeData(local, remoteDoc.data) : local;
  if (shareable(merged) !== shareable(local)) {
    await createSnapshot('Vor WLAN-Sync', local);
    const freshLocal = getState().data;
    merged = remoteDoc?.data ? mergeData(freshLocal, remoteDoc.data) : freshLocal;
    applySynced(merged);
  }

  // Bi-directional media exchange
  const want = referencedMedia(merged);
  let peerMedia = new Set<string>();
  try {
    const listRes = await fetch(`${base}/sync/media-list`, { headers });
    if (listRes.ok) peerMedia = new Set((await listRes.json()) as string[]);
  } catch {
    /* keep going with data sync */
  }
  const localMedia = new Set((await mediaKeys()).map(String));
  let up = 0;
  let down = 0;
  for (const id of want) {
    try {
      if (localMedia.has(id) && !peerMedia.has(id)) {
        const rec = await mediaGet(id);
        if (rec) {
          const putRes = await fetch(`${base}/sync/media/${encodeURIComponent(id)}`, {
            method: 'POST',
            headers: { ...headers, 'Content-Type': rec.blob.type || 'application/octet-stream' },
            body: rec.blob,
          });
          if (putRes.ok) up++;
        }
      } else if (!localMedia.has(id) && peerMedia.has(id)) {
        const mediaRes = await fetch(`${base}/sync/media/${encodeURIComponent(id)}`, { headers });
        if (mediaRes.ok) {
          const blob = await mediaRes.blob();
          await mediaPutMany([{ id, rec: { blob, name: id, type: blob.type || 'application/octet-stream' } }]);
          down++;
        }
      }
    } catch {
      /* individual media failure does not abort sync */
    }
  }

  const outDoc = buildSyncDoc(merged);
  const postRes = await fetch(`${base}/sync/state`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(outDoc),
  });
  if (!postRes.ok) throw new Error(`Gegenstelle konnte Stand nicht speichern (HTTP ${postRes.status}).`);
  setConf({ lanLastUrl: base, lastSync: Date.now() });
  return { up, down };
}

// ---------- running a sync ----------
const remote = (): Remote | null =>
  conf.provider === 'dropbox' ? dropbox : conf.provider === 'gdrive' ? gdrive : conf.provider === 'folder' ? folderRemote : null;
let running: Promise<void> | null = null;

export function syncNow(): Promise<void> {
  if (!running)
    running = doSync().finally(() => {
      running = null;
    });
  return running;
}

async function doSync() {
  const r = remote();
  if (!r) return;
  if (conf.provider !== 'folder' && !navigator.onLine) {
    setStatus({ state: 'error', text: 'Offline – wird synchronisiert, sobald du wieder online bist.', at: conf.lastSync });
    return;
  }
  setStatus({ state: 'syncing', text: 'Wird synchronisiert …', at: conf.lastSync });
  try {
    let read = await r.readMain();
    let doc = read.doc;
    let currentRev = read.rev;
    const local = getState().data;
    let merged = doc?.data ? mergeData(local, doc.data) : local;
    if (shareable(merged) !== shareable(local)) {
      await createSnapshot('Vor Sync', local);
      // Re-merge against fresh store state so user edits made during createSnapshot are preserved.
      const freshLocal = getState().data;
      merged = doc?.data ? mergeData(freshLocal, doc.data) : freshLocal;
      applySynced(merged);
    }

    // pictures and sounds
    const want = referencedMedia(merged);
    const remoteMedia = await r.listMedia();
    const localMedia = new Set((await mediaKeys()).map(String));
    let up = 0;
    let down = 0;
    // one picture that cannot be copied does not stop the whole sync (it is tried again next time)
    let failed = 0;
    let firstError = '';
    for (const id of want) {
      try {
        if (localMedia.has(id) && !remoteMedia.has(id)) {
          const rec = await mediaGet(id);
          if (rec) {
            await r.putMedia(id, rec.blob);
            up++;
          }
        } else if (!localMedia.has(id) && remoteMedia.has(id)) {
          const blob = await r.getMedia(id, remoteMedia.get(id));
          if (blob) {
            await mediaPutMany([{ id, rec: { blob, name: id, type: blob.type || 'application/octet-stream' } }]);
            down++;
          }
        }
      } catch (e) {
        if (e instanceof NeedsLogin) throw e;
        failed++;
        firstError ||= errorText(e);
      }
    }

    // Optimistic concurrency guard: re-pull & merge on ETag/rev conflict instead of blind clobber.
    for (let attempt = 0; attempt < 3; attempt++) {
      const latestLocal = getState().data;
      if (doc && shareable(doc.data) === shareable(latestLocal)) break;
      try {
        await r.writeMain(buildSyncDoc(latestLocal), currentRev);
        break;
      } catch (e) {
        if (!(e instanceof SyncConflict) || attempt === 2) throw e;
        read = await r.readMain();
        doc = read.doc;
        currentRev = read.rev;
        if (doc?.data) {
          const remerged = mergeData(getState().data, doc.data);
          if (shareable(remerged) !== shareable(getState().data)) {
            applySynced(remerged);
          }
        }
      }
    }
    setConf({ lastSync: Date.now() });
    setStatus({
      state: 'ok',
      text:
        `Synchronisiert${up || down ? ` (${up ? `${up} Bilder hochgeladen` : ''}${up && down ? ', ' : ''}${down ? `${down} Bilder geladen` : ''})` : ''}` +
        (failed ? ` – ${failed === 1 ? '1 Bild/Datei konnte' : `${failed} Bilder/Dateien konnten`} nicht übertragen werden (${firstError}), nächstes Mal neuer Versuch` : ''),
      at: Date.now(),
    });
  } catch (e) {
    if (e instanceof NeedsLogin) setStatus({ state: 'login', text: e.message, at: conf.lastSync });
    else setStatus({ state: 'error', text: errorText(e) || 'Synchronisieren fehlgeschlagen.', at: conf.lastSync });
  }
}

export function disconnect() {
  setConf({ provider: null, dropboxAccess: undefined, dropboxRefresh: undefined, dropboxExp: undefined, googleToken: undefined, googleExp: undefined });
  setStatus({ state: 'off', text: 'Nicht verbunden' });
}

/** Syncs on start, a little while after every change, when going online and when the window is hidden. */
let started = false;
export function startAutoSync() {
  if (started) return;
  started = true;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const soon = (ms: number) => {
    if (!conf.provider || !conf.auto) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => void syncNow(), ms);
  };
  soon(1500);
  let last = getState().data;
  let lanRefreshTimer: ReturnType<typeof setTimeout> | null = null;
  if (inTauri) {
    void invoke<unknown>('lan_sync_status')
      .then((info) => {
        if (info) lanServerActive = true;
      })
      .catch(() => undefined);
  }
  subscribe(() => {
    const now = getState().data;
    if (now !== last) {
      last = now;
      if (!running) soon(15000);
      if (inTauri && lanServerActive) {
        if (lanRefreshTimer) clearTimeout(lanRefreshTimer);
        lanRefreshTimer = setTimeout(() => void updateLanState(getState().data), 1200);
      }
    }
  });
  window.addEventListener('online', () => soon(1000));
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && soon(0));
  if (inTauri) {
    void onLanSyncIncoming(async () => {
      try {
        const raw = await lanSyncTakeIncoming();
        if (!raw) return;
        const doc = parseSyncDoc(JSON.parse(raw));
        if (!doc?.data) return;
        const local = getState().data;
        let merged = mergeData(local, doc.data);
        if (shareable(merged) !== shareable(local)) {
          await createSnapshot('Vor WLAN-Sync', local);
          const freshLocal = getState().data;
          merged = mergeData(freshLocal, doc.data);
          applySynced(merged);
        }
        await lanSyncUpdateSnapshot(JSON.stringify(buildSyncDoc(merged)));
        setConf({ lastSync: Date.now() });
      } catch {
        /* ignore malformed incoming sync */
      }
    });
  }
}
