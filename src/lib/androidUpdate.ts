/**
 * In-app updates for the Android app: look for a newer release on GitHub, download its APK (Rust core)
 * and hand it to the phone's installer (MerkoraAndroid bridge in MainActivity). The person confirms "Installieren".
 */
import { invoke } from '@tauri-apps/api/core';
import { useSyncExternalStore } from 'react';
import { APP_VERSION } from '../config';
import { openExternal } from './desktop';

const LATEST = 'https://github.com/Bobanes1/Merkora/releases/latest/download/latest.json';
const GITHUB_API_LATEST = 'https://api.github.com/repos/Bobanes1/Merkora/releases/latest';
export const apkUrl = (v: string) => `https://github.com/Bobanes1/Merkora/releases/download/v${v}/Merkora_${v}_android.apk`;
const CHECK_EVERY = 6 * 60 * 60 * 1000;
const LAST_CHECK = 'merkora.apkCheck';

/** Is version a newer than b? ("0.9.10" > "0.9.9"; a leading "v" is ignored.) Pure – tested. */
export function isNewerVersion(a: string, b: string): boolean {
  const parts = (v: string) => v.trim().replace(/^v/i, '').split(/[.-]/).map((x) => parseInt(x, 10) || 0);
  const x = parts(a), y = parts(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  }
  return false;
}

export type ApkState = {
  status: 'idle' | 'checking' | 'none' | 'available' | 'downloading' | 'installing' | 'ready' | 'permission' | 'error';
  /** Fine-grained installation phase reported by MainActivity / PackageInstaller. */
  stage?: 'preparing' | 'prompt' | 'done';
  version?: string;
  notes?: string;
  /** Optional expected SHA-256 checksum from release metadata for download verification. */
  sha256?: string;
  progress?: number;
  error?: string;
  hidden?: boolean;
  /** Back from Android's installer and still the old version: the update did not go through. */
  retried?: boolean;
};

/** Extracts an optional valid 64-hex SHA-256 checksum for the Android APK from release metadata. Pure – tested. */
export function extractApkSha256(meta: unknown, version?: string): string | undefined {
  const cleanHex = (raw: unknown): string | undefined => {
    if (typeof raw !== 'string') return undefined;
    const hex = raw.trim().replace(/^sha256:/i, '').trim().toLowerCase();
    return /^[0-9a-f]{64}$/.test(hex) ? hex : undefined;
  };
  if (!meta || typeof meta !== 'object') return undefined;
  const obj = meta as {
    androidSha256?: unknown;
    apkSha256?: unknown;
    sha256?: unknown;
    platforms?: Record<string, { sha256?: unknown; digest?: unknown } | undefined>;
    assets?: { name?: string; digest?: unknown }[];
  };
  const direct =
    cleanHex(obj.androidSha256) ??
    cleanHex(obj.apkSha256) ??
    cleanHex(obj.platforms?.android?.sha256) ??
    cleanHex(obj.platforms?.android?.digest) ??
    cleanHex(obj.platforms?.['android-aarch64']?.sha256) ??
    cleanHex(obj.sha256);
  if (direct) return direct;
  if (Array.isArray(obj.assets)) {
    const exactName = version ? `Merkora_${version}_android.apk` : '';
    const exact = exactName ? obj.assets.find((a) => a?.name === exactName) : undefined;
    const anyApk = exact ?? obj.assets.find((a) => typeof a?.name === 'string' && a.name.toLowerCase().endsWith('.apk'));
    return cleanHex(anyApk?.digest);
  }
  return undefined;
}
let state: ApkState = { status: 'idle' };
const subs = new Set<() => void>();
const set = (p: Partial<ApkState>) => {
  state = { ...state, ...p };
  subs.forEach((f) => f());
};
export const useApkUpdate = () =>
  useSyncExternalStore(
    (cb) => (subs.add(cb), () => subs.delete(cb)),
    () => state,
    () => state,
  );
export const hideApkNotice = () => set({ hidden: true });

export async function checkApkUpdate(manual = false): Promise<void> {
  if (!manual) {
    try {
      const last = Number(localStorage.getItem(LAST_CHECK) || 0);
      if (Date.now() - last < CHECK_EVERY) return;
    } catch {
      /* no storage: check anyway */
    }
  }
  set({ status: 'checking', error: undefined });
  try {
    const { netFetch } = await import('./desktop');
    let v = '';
    let notes: string | undefined;
    let sha256: string | undefined;
    try {
      const res = await netFetch(LATEST + '?t=' + Date.now());
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = (await res.json()) as {
        version?: string;
        notes?: string;
        androidSha256?: string;
        apkSha256?: string;
        sha256?: string;
        platforms?: Record<string, { sha256?: string; digest?: string }>;
      };
      v = String(j.version ?? '').replace(/^v/i, '');
      notes = j.notes;
      sha256 = extractApkSha256(j, v);
    } catch {
      const res = await netFetch(GITHUB_API_LATEST + '?t=' + Date.now(), {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) throw new Error(`GitHub antwortet nicht (${res.status}).`);
      const j = (await res.json()) as {
        tag_name?: string;
        body?: string;
        assets?: { name?: string; digest?: string }[];
      };
      v = String(j.tag_name ?? '').replace(/^v/i, '');
      notes = j.body;
      sha256 = extractApkSha256(j, v);
    }
    try {
      localStorage.setItem(LAST_CHECK, String(Date.now()));
    } catch {
      /* no storage */
    }
    if (v && isNewerVersion(v, APP_VERSION)) set({ status: downloadedFor(v) ? 'ready' : 'available', stage: undefined, version: v, notes, sha256, hidden: false });
    else {
      cleanupStaleDownload();
      set({ status: 'none', stage: undefined, sha256: undefined });
    }
  } catch (e) {
    set({ status: manual ? 'error' : 'idle', error: `Suche nach Updates fehlgeschlagen: ${(e as Error).message}` });
  }
}

type Bridge = {
  installApk: (path: string) => string;
  installDownloaded?: () => string;
  hasDownloaded?: () => boolean;
  canInstall?: () => boolean;
  clearDownloaded?: () => void;
};
const bridge = () => (window as unknown as { MerkoraAndroid?: Bridge }).MerkoraAndroid;
/** Which version's APK is already downloaded (so "Installieren" does not download it again). */
const DOWNLOADED = 'merkora.apkDownloaded';
function downloadedFor(v: string): boolean {
  try {
    return localStorage.getItem(DOWNLOADED) === v && !!bridge()?.hasDownloaded?.();
  } catch {
    return false;
  }
}

/** Delete leftover APK once the app has updated to that version (or newer). */
function cleanupStaleDownload() {
  try {
    const cached = localStorage.getItem(DOWNLOADED);
    if (cached && !isNewerVersion(cached, APP_VERSION)) {
      localStorage.removeItem(DOWNLOADED);
      bridge()?.clearDownloaded?.();
    }
  } catch {
    /* ignore */
  }
}

/** The answer of MainActivity / PackageInstaller ("preparing", "prompt", "ok", "cancelled", "permission" or "error: …"). */
function waitForInstaller(ms = 45000): Promise<string> {
  return new Promise((resolve) => {
    const w = window as unknown as { __merkoraInstallResult?: (r: string) => void };
    const t = setTimeout(() => {
      w.__merkoraInstallResult = laterAnswer;
      resolve('timeout');
    }, ms);
    w.__merkoraInstallResult = (r) => {
      if (r === 'preparing') {
        set(afterInstallAnswer(r));
        return;
      }
      clearTimeout(t);
      w.__merkoraInstallResult = laterAnswer;
      resolve(r);
    };
  });
}
/** Answers that come later – e.g. after "Aus dieser Quelle zulassen" MainActivity starts the installer by itself. */
const laterAnswer = (r: string) => set(afterInstallAnswer(r));
if (typeof window !== 'undefined') (window as unknown as { __merkoraInstallResult?: (r: string) => void }).__merkoraInstallResult = laterAnswer;

/** What the bridge answered → the next state of the banner. Pure – tested. */
export function afterInstallAnswer(r: string): Partial<ApkState> {
  if (r === 'preparing') return { status: 'installing', stage: 'preparing' };
  if (r === 'prompt' || r === 'timeout') return { status: 'installing', stage: 'prompt' };
  if (r === 'ok') return { status: 'installing', stage: 'done' };
  if (r === 'cancelled') return { status: 'ready', retried: false, stage: undefined };
  if (r === 'permission') return { status: 'permission', stage: undefined };
  const raw = r.replace(/^error:\s*/, '');
  // Only drop the cached APK when the file itself is missing or corrupt; keep it on permission/system/signature messages.
  if (!r.startsWith('error:') || /fehlt|beschädigt|ungültig|not allowed|not found|corrupt/i.test(raw)) {
    forgetDownload();
  }
  return { status: 'error', stage: undefined, error: 'Android konnte den Installer nicht öffnen: ' + raw };
}

/** The downloaded file is not used again (after a corrupt-file error a fresh download is safer). */
function forgetDownload() {
  try {
    localStorage.removeItem(DOWNLOADED);
    bridge()?.clearDownloaded?.();
  } catch {
    /* no storage */
  }
}

async function startInstaller(run: () => string) {
  const answer = waitForInstaller();
  const r = run();
  if (r === 'started') {
    set({ status: 'installing', stage: 'preparing' });
    set(afterInstallAnswer(await answer));
  } else {
    set(afterInstallAnswer(r));
  }
}

export async function installApkUpdate(): Promise<void> {
  if (!state.version) return;
  const v = state.version;
  const url = apkUrl(v);
  const b = bridge();
  if (!b) {
    // older app without the bridge: download in the browser
    openExternal(url);
    return;
  }
  const shouldRedownload = state.status === 'error' && (!b.hasDownloaded?.() || /fehlt|beschädigt|ungültig|not allowed|download/i.test(state.error ?? ''));
  if (shouldRedownload) forgetDownload();
  set({ error: undefined });
  try {
    if (!shouldRedownload && b.installDownloaded && downloadedFor(v)) {
      await startInstaller(() => b.installDownloaded!());
      return;
    }
    set({ status: 'downloading', stage: undefined, progress: 0 });
    const { listen } = await import('@tauri-apps/api/event');
    const off = await listen<number>('apk-progress', (e) => set({ progress: e.payload }));
    let path: string;
    try {
      path = await invoke<string>('download_apk', {
        url,
        ...(state.sha256 ? { expectedSha256: state.sha256 } : {}),
      });
    } finally {
      off();
    }
    try {
      localStorage.setItem(DOWNLOADED, v);
    } catch {
      /* no storage */
    }
    set({ status: 'installing', stage: 'preparing', progress: 1 });
    await startInstaller(() => b.installApk(path));
  } catch (e) {
    forgetDownload();
    set({ status: 'error', stage: undefined, error: String((e as Error)?.message ?? e) });
  }
}

/** The APK in the browser – when Android's installer cannot be opened from the app. */
export async function downloadApkInBrowser() {
  if (!state.version) return;
  const { openExternal } = await import('./desktop');
  openExternal(apkUrl(state.version));
}

// back in Merkora: without the update installed (installer closed, „Später“ or Android refused) offer it again –
// with the way through the browser; otherwise look for a new version (the app is rarely restarted on a phone)
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (state.status === 'permission' && bridge()?.canInstall?.() && state.version && downloadedFor(state.version)) {
      void installApkUpdate();
    } else if (state.status === 'installing' && state.stage !== 'preparing') {
      setTimeout(() => state.status === 'installing' && state.stage !== 'preparing' && set({ status: 'ready', retried: true, stage: undefined }), 1500);
    } else if (state.status === 'idle' || state.status === 'none') {
      void checkApkUpdate();
    }
  });

export function startApkUpdateChecks() {
  cleanupStaleDownload();
  setTimeout(() => void checkApkUpdate(), 4000);
}
