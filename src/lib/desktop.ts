/**
 * Bridge to the Merkora desktop app (Tauri, Rust core): save file with backups, media files on disk,
 * Anki import, AI requests without browser restrictions and .apkg files opened with the app.
 * In the plain web version none of this exists and the app falls back to browser storage.
 */
import { convertFileSrc, invoke, isTauri } from '@tauri-apps/api/core';
import type { AnkiProgress } from './srs';
import type { LocalAiProgress, LocalAiReady, LocalAiStatus } from './addons';

export const inTauri = typeof window !== 'undefined' && isTauri();
/** The Merkora app on an Android phone (same core, no tray, autostart or in-app updates). */
export const isAndroid = inTauri && typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
/** Where a new Android version is downloaded (the APK is attached to every release). */
export const ANDROID_DOWNLOAD = 'https://github.com/Bobanes1/Merkora/releases/latest';

export type DesktopBridge = {
  loadData: () => Promise<string | null>;
  saveData: (json: string) => Promise<void>;
  /** Saves right away and waits for it (used when the window closes). */
  saveDataNow: (json: string) => Promise<void>;
  dataFolder: () => Promise<string>;
  openDataFolder: () => void;
  /** Calls back with paths of .apkg files opened with the app (double-click, "Öffnen mit", second start). */
  onOpenFile: (cb: (path: string) => void) => void;
  /** Runs before the window closes. */
  onClose: (cb: () => Promise<void> | void) => void;
};

let openFileCb: ((path: string) => void) | null = null;
let openFileWired = false;

function makeBridge(): DesktopBridge {
  return {
    loadData: () => invoke<string | null>('load_data'),
    saveData: (json) => invoke('save_data', { json }),
    saveDataNow: (json) => invoke('save_data_now', { json }),
    dataFolder: () => invoke<string>('data_folder'),
    openDataFolder: () => void invoke('open_data_folder'),
    onOpenFile: (cb) => {
      openFileCb = cb;
      const take = () =>
        invoke<string[]>('take_open_files')
          .then((paths) => paths.forEach((p) => openFileCb?.(p)))
          .catch(() => undefined);
      if (!openFileWired) {
        openFileWired = true;
        void import('@tauri-apps/api/event').then(({ listen }) => listen('open-file', take));
      }
      void take();
    },
    onClose: (cb) => {
      // The app asks the page to save before it closes (or hides in the tray); after 2 s it closes anyway.
      void import('@tauri-apps/api/event').then(({ listen }) =>
        listen('app-closing', async () => {
          try {
            await Promise.race([cb(), new Promise((r) => setTimeout(r, 2000))]);
          } catch {
            /* close anyway */
          }
          await invoke('finish_close').catch(() => undefined);
        }),
      );
    },
  };
}

export const desktop: DesktopBridge | undefined = inTauri ? makeBridge() : undefined;
export const isDesktop = !!desktop;

/** Opens a web address in the normal browser. */
export function openExternal(url: string) {
  if (inTauri) void invoke('open_external', { url });
  else window.open(url, '_blank', 'noopener');
}

// ---------- media ----------
export const mediaFileUrl = (id: string) => convertFileSrc(id, 'media');

/**
 * File bytes for a Tauri call. On the PC they go raw (fast); on Android every call is sent as JSON,
 * where raw bytes would arrive as a long number list – there they go as base64 text instead.
 */
export async function bytesBody(data: Blob | Uint8Array): Promise<Uint8Array | { b64: string }> {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(await data.arrayBuffer());
  return isAndroid ? { b64: toBase64(bytes) } : bytes;
}
export function fromBase64(b64: string): Uint8Array<ArrayBuffer> {
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export function toBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export async function mediaPutFile(id: string, name: string, type: string, blob: Blob) {
  await invoke('media_put', await bytesBody(blob), { headers: { 'x-id': id, 'x-name': encodeURIComponent(name), 'x-type': type || '' } });
}
export async function mediaGetFile(id: string): Promise<{ blob: Blob; name: string; type: string } | undefined> {
  if (isAndroid) {
    // Android: raw bytes from the core do not arrive – the file comes as base64 text
    try {
      const r = await invoke<{ b64: string; type: string }>('media_get_b64', { id });
      const t = r.type || 'application/octet-stream';
      return { blob: new Blob([fromBase64(r.b64)], { type: t }), name: id, type: t };
    } catch {
      return undefined;
    }
  }
  try {
    const [buf, type] = await Promise.all([invoke<ArrayBuffer>('media_get', { id }), invoke<string | null>('media_type', { id })]);
    const t = type ?? 'application/octet-stream';
    return { blob: new Blob([buf], { type: t }), name: id, type: t };
  } catch {
    return undefined;
  }
}
export const mediaFileKeys = () => invoke<string[]>('media_keys');
export const mediaFileDelete = (ids: string[]) => invoke('media_delete', { ids });

// ---------- Anki ----------
export type RustAnkiResult = {
  decks: {
    name: string;
    cards: { front: string; back: string; styleId?: string; cardClass: string; tags?: string[]; progress?: AnkiProgress }[];
  }[];
  styles: Record<string, string>;
  media: number;
  missingMedia: number;
  skipped: number;
  crt: number;
  withProgress: number;
};
export async function importApkgBytes(bytes: Uint8Array) {
  return invoke<RustAnkiResult>('import_apkg', await bytesBody(bytes));
}
export function importApkgPath(path: string) {
  return invoke<RustAnkiResult>('import_apkg_path', { path });
}

// ---------- network (AI providers) ----------
type FetchRes = { status: number; statusText: string; contentType: string; body: string };

function b64ToBytes(b64: string) {
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export type NetFetchInit = RequestInit & { timeoutMs?: number };

let netReqSeq = 0;

/**
 * fetch() for AI requests. In the desktop app the request is sent by the Rust core,
 * so providers that block requests from browsers (CORS) and local servers work too.
 */
export async function netFetch(url: string, init: NetFetchInit = {}): Promise<Response> {
  if (!inTauri) return fetch(url, init);
  if (init.signal?.aborted) throw new DOMException('Abgebrochen', 'AbortError');
  const headers: Record<string, string> = {};
  new Headers(init.headers ?? {}).forEach((v, k) => (headers[k] = v));
  const body = typeof init.body === 'string' ? init.body : init.body == null ? undefined : String(init.body);
  const requestId = init.signal ? `req-${++netReqSeq}` : undefined;
  const timeoutSecs = init.timeoutMs ? Math.ceil(init.timeoutMs / 1000) : undefined;
  const call = invoke<FetchRes>('http_fetch', {
    req: { url, method: init.method ?? 'GET', headers, body, ...(timeoutSecs ? { timeoutSecs } : {}), ...(requestId ? { requestId } : {}) },
  }).then(
    (r) =>
      new Response(r.status === 204 || r.status === 304 ? null : b64ToBytes(r.body), {
        status: r.status,
        statusText: r.statusText,
        headers: r.contentType ? { 'content-type': r.contentType } : {},
      }),
    (e) => {
      throw new TypeError(String(e));
    },
  );
  if (!init.signal) return call;
  const signal = init.signal;
  return new Promise<Response>((resolve, reject) => {
    const onAbort = () => {
      if (requestId) void invoke('http_abort', { requestId }).catch(() => undefined);
      reject(new DOMException('Abgebrochen', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
    call.then(
      (res) => {
        signal.removeEventListener('abort', onAbort);
        resolve(res);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      },
    );
  });
}

// ---------- self-test used when building ----------
export async function smokeInfo() {
  if (!inTauri) return null;
  try {
    return await invoke<{ apkg: string | null; updateDownload: boolean } | null>('smoke_info');
  } catch {
    return null;
  }
}
export const smokeDone = (report: unknown, exit = true) => invoke('smoke_done', { report, exit });

// ---------- files for the user (Downloads folder) ----------
/** Saves a file into Downloads and shows it in the file manager. Returns the full path. */
export async function saveDownload(name: string, data: Blob | string): Promise<string> {
  const blob = typeof data === 'string' ? new Blob([data]) : data;
  return invoke<string>('save_download', await bytesBody(blob), { headers: { 'x-name': encodeURIComponent(name) } });
}
export type ExportDeckPayload = {
  name: string;
  cards: { front: string; back: string; tags?: string[]; styleId?: string }[];
  styles: Record<string, string>;
};
/** Writes the deck as Anki package (.apkg) into Downloads. Returns the full path. */
export const exportApkg = (deck: ExportDeckPayload) => invoke<string>('export_apkg', { deck });

// ---------- tray, autostart, notifications, full screen ----------
export const setTrayMode = (on: boolean) => (inTauri ? invoke('set_tray_mode', { on }).catch(() => undefined) : Promise.resolve());

export async function autostartEnabled(): Promise<boolean> {
  if (!inTauri) return false;
  try {
    return await (await import('@tauri-apps/plugin-autostart')).isEnabled();
  } catch {
    return false;
  }
}
export async function setAutostart(on: boolean) {
  const a = await import('@tauri-apps/plugin-autostart');
  if (on) await a.enable();
  else await a.disable();
}

/** System notification (desktop: Windows/macOS/Linux notification; browser: Notification API). */
export async function notify(title: string, body: string): Promise<boolean> {
  try {
    if (inTauri) {
      const n = await import('@tauri-apps/plugin-notification');
      let ok = await n.isPermissionGranted();
      if (!ok) ok = (await n.requestPermission()) === 'granted';
      if (ok) n.sendNotification({ title, body });
      return ok;
    }
    if (typeof Notification === 'undefined') return false;
    if (Notification.permission === 'default') await Notification.requestPermission();
    if (Notification.permission !== 'granted') return false;
    new Notification(title, { body, icon: '/favicon.svg' });
    return true;
  } catch {
    return false;
  }
}

export async function setFullscreen(on: boolean) {
  try {
    if (inTauri) {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().setFullscreen(on);
    } else if (on) await document.documentElement.requestFullscreen?.();
    else if (document.fullscreenElement) await document.exitFullscreen();
  } catch {
    /* full screen not available */
  }
}

// ---------- backups ----------
export type BackupInfo = { path: string; name: string; modified: number; size: number; place: string };
export const getBackupDir = () => invoke<string | null>('get_backup_dir');
export const setBackupDir = (dir: string | null) => invoke('set_backup_dir', { dir });
export const listBackups = () => invoke<BackupInfo[]>('list_backups');
export const readBackup = (path: string) => invoke<string>('read_backup', { path });
export const backupNow = () => invoke<string>('backup_now');
export async function pickFolder(): Promise<string | null> {
  const { open } = await import('@tauri-apps/plugin-dialog');
  const r = await open({ directory: true, multiple: false, title: 'Ordner für Sicherungen wählen' });
  return typeof r === 'string' ? r : null;
}

// ---------- offline Neural-TTS (Piper, desktop) ----------
export type TtsVoiceInfo = {
  id: string;
  lang: 'de' | 'en' | 'fr' | 'es' | 'it';
  locale: string;
  name: string;
  label: string;
  quality: 'low' | 'medium' | 'high';
  sizeMb: number;
  recommended: boolean;
};

export type TtsStatus = {
  supported: boolean;
  engineInstalled: boolean;
  installedVoices: string[];
  catalog: TtsVoiceInfo[];
};

export type TtsProgress = {
  voiceId: string;
  progress: number;
  stage: 'engine' | 'unpack' | 'voice' | 'done';
};

export async function ttsStatus(): Promise<TtsStatus | null> {
  if (!inTauri || isAndroid) return null;
  try {
    return await invoke<TtsStatus>('tts_status');
  } catch {
    return null;
  }
}

export async function ttsInstallVoice(voiceId: string, onProgress?: (p: TtsProgress) => void): Promise<TtsStatus> {
  const unlisten = onProgress
    ? await (await import('@tauri-apps/api/event')).listen<TtsProgress>('tts-progress', (e) => onProgress(e.payload))
    : undefined;
  try {
    return await invoke<TtsStatus>('tts_install_voice', { voiceId });
  } finally {
    unlisten?.();
  }
}

export const ttsRemoveVoice = (voiceId: string) => invoke<TtsStatus>('tts_remove_voice', { voiceId });
export const ttsUninstallAll = () => invoke<TtsStatus>('tts_uninstall_all');
export const ttsSpeakWavB64 = (voiceId: string, text: string, lengthScale?: number) =>
  invoke<string>('tts_speak', { voiceId, text, lengthScale });
export const ttsCancel = () => (isDesktop && !isAndroid ? invoke<void>('tts_cancel').catch(() => undefined) : Promise.resolve());

// ---------- linked local folders (desktop only) ----------
export type LocalDiskEntry = {
  relPath: string;
  name: string;
  size: number;
  mtimeMs: number;
};

export async function pickLocalFolder(title = 'Ordner mit Folien oder Aufgaben wählen'): Promise<string | null> {
  const { open } = await import('@tauri-apps/plugin-dialog');
  const r = await open({ directory: true, multiple: false, title });
  return typeof r === 'string' ? r : null;
}

export const scanLocalFolder = (path: string, recursive = true) =>
  invoke<LocalDiskEntry[]>('scan_local_folder', { path, recursive });

export const readLocalFile = (folderPath: string, relPath: string) =>
  invoke<ArrayBuffer>('read_local_file', { folderPath, relPath });

export const openLocalPath = (path: string) => invoke<void>('open_local_path', { path });

export type InstalledApp = { name: string; path: string };

export async function listInstalledApps(): Promise<InstalledApp[]> {
  if (!inTauri || isAndroid) return [];
  try {
    return await invoke<InstalledApp[]>('list_installed_apps');
  } catch {
    return [];
  }
}

export async function launchLocalApp(target: string): Promise<void> {
  if (!inTauri || isAndroid) {
    throw new Error('Laptop-Apps können nur in der Merkora Desktop-App geöffnet werden.');
  }
  await invoke<void>('launch_local_app', { target });
}

export async function pickLocalAppFile(): Promise<string | null> {
  if (!inTauri || isAndroid) return null;
  const { open } = await import('@tauri-apps/plugin-dialog');
  const r = await open({
    directory: false,
    multiple: false,
    title: 'App oder Verknüpfung wählen',
    filters: [{ name: 'Programme & Verknüpfungen', extensions: ['exe', 'lnk', 'app', 'bat', 'cmd', 'desktop'] }],
  });
  return typeof r === 'string' ? r : null;
}

// ---------- global quick-capture shortcut (desktop only) ----------
export async function setGlobalShortcut(shortcut: string | null): Promise<string> {
  if (!inTauri || isAndroid) return '';
  return invoke<string>('set_global_shortcut', { shortcut });
}

export async function onGlobalQuickCapture(cb: () => void): Promise<() => void> {
  if (!inTauri || isAndroid) return () => undefined;
  const { listen } = await import('@tauri-apps/api/event');
  return listen('global-quick-capture', () => cb());
}

// ---------- floating OS tool popups (desktop only) ----------
export async function openDesktopToolWindow(toolId: string, title: string, width: number, height: number, dark?: boolean): Promise<void> {
  if (!inTauri || isAndroid) return;
  await invoke<void>('open_tool_window', { toolId, title, width, height, dark: !!dark });
}

export async function closeDesktopToolWindow(toolId: string): Promise<void> {
  if (!inTauri || isAndroid) return;
  await invoke<void>('close_tool_window', { toolId }).catch(() => undefined);
}

export async function setDesktopToolWindowPin(toolId: string, pinned: boolean): Promise<void> {
  if (!inTauri || isAndroid) return;
  await invoke<void>('set_tool_window_pin', { toolId, pinned }).catch(() => undefined);
}

export async function resizeDesktopToolWindow(toolId: string, width: number, height: number): Promise<void> {
  if (!inTauri || isAndroid) return;
  await invoke<void>('resize_tool_window', { toolId, width, height }).catch(() => undefined);
}

export async function onDesktopToolWindowClosed(cb: (toolId: string) => void): Promise<() => void> {
  if (!inTauri || isAndroid) return () => undefined;
  const { listen } = await import('@tauri-apps/api/event');
  return listen<string>('tool-window-closed', (e) => {
    if (typeof e.payload === 'string') cb(e.payload);
  });
}

// ---------- LAN / QR sync ----------
export type LanSyncInfo = {
  url: string;
  ip: string;
  port: number;
  pin: string;
};

export const lanSyncStart = (snapshotJson: string) => invoke<LanSyncInfo>('lan_sync_start', { snapshotJson });
export const lanSyncUpdateSnapshot = (snapshotJson: string) => invoke<void>('lan_sync_update_snapshot', { snapshotJson });
export const lanSyncTakeIncoming = () => invoke<string | null>('lan_sync_take_incoming');
export const lanSyncStop = () => invoke<void>('lan_sync_stop');
export const lanSyncStatus = () => invoke<LanSyncInfo | null>('lan_sync_status');

export async function onLanSyncIncoming(cb: () => void): Promise<() => void> {
  if (!inTauri) return () => undefined;
  const { listen } = await import('@tauri-apps/api/event');
  return listen('lan-sync-incoming', () => cb());
}

// ---------- Cloud-folder sync (desktop only) ----------
export const syncFolderRead = (dir: string) => invoke<string | null>('sync_folder_read', { dir });
export const syncFolderWrite = (dir: string, json: string) => invoke<void>('sync_folder_write', { dir, json });
export const syncFolderMediaList = (dir: string) => invoke<string[]>('sync_folder_media_list', { dir });
export const syncFolderMediaPut = (dir: string, id: string, dataB64: string) =>
  invoke<void>('sync_folder_media_put', { dir, id, dataB64 });
export const syncFolderMediaGet = (dir: string, id: string) =>
  invoke<string | null>('sync_folder_media_get', { dir, id });

// ---------- Local AI (desktop only: llama.cpp server + GGUF models) ----------
export async function localAiStatus(): Promise<LocalAiStatus | null> {
  if (!inTauri || isAndroid) return null;
  try {
    return await invoke<LocalAiStatus>('local_ai_status');
  } catch {
    return null;
  }
}

export async function localAiInstall(modelId: string, onProgress?: (p: LocalAiProgress) => void): Promise<LocalAiStatus> {
  const unlisten = onProgress
    ? await (await import('@tauri-apps/api/event')).listen<LocalAiProgress>('local-ai-progress', (e) => onProgress(e.payload))
    : undefined;
  try {
    return await invoke<LocalAiStatus>('local_ai_install', { modelId });
  } finally {
    unlisten?.();
  }
}

export async function localAiInstallUrl(
  url: string,
  label?: string,
  onProgress?: (p: LocalAiProgress) => void,
): Promise<LocalAiStatus> {
  const unlisten = onProgress
    ? await (await import('@tauri-apps/api/event')).listen<LocalAiProgress>('local-ai-progress', (e) => onProgress(e.payload))
    : undefined;
  try {
    return await invoke<LocalAiStatus>('local_ai_install_url', { url, label: label || null });
  } finally {
    unlisten?.();
  }
}

export async function onLocalAiProgress(cb: (p: LocalAiProgress) => void): Promise<() => void> {
  if (!inTauri || isAndroid) return () => undefined;
  const { listen } = await import('@tauri-apps/api/event');
  return listen<LocalAiProgress>('local-ai-progress', (e) => cb(e.payload));
}

export const localAiCancel = (discard = false) =>
  isDesktop && !isAndroid ? invoke<void>('local_ai_cancel', { discard }).catch(() => undefined) : Promise.resolve();
export const localAiRemove = (modelId: string) => invoke<LocalAiStatus>('local_ai_remove', { modelId });
export const localAiUninstallAll = () => invoke<LocalAiStatus>('local_ai_uninstall_all');
export const localAiImportGguf = (path: string) => invoke<LocalAiStatus>('local_ai_import_gguf', { path });
export const localAiEnsureReady = (modelId: string) => invoke<LocalAiReady>('local_ai_ensure_ready', { modelId });
export const localAiStop = () =>
  isDesktop && !isAndroid ? invoke<void>('local_ai_stop').catch(() => undefined) : Promise.resolve();

export async function pickLocalGgufFile(): Promise<string | null> {
  const { open } = await import('@tauri-apps/plugin-dialog');
  const r = await open({
    directory: false,
    multiple: false,
    title: 'Vorhandene .gguf-Modelldatei verknüpfen',
    filters: [{ name: 'GGUF Modell', extensions: ['gguf'] }],
  });
  return typeof r === 'string' ? r : null;
}

