import { useSyncExternalStore } from 'react';
import type { LocalAiProgress, LocalAiStatus } from './addons';
import {
  inTauri,
  localAiCancel,
  localAiImportGguf,
  localAiInstall,
  localAiInstallUrl,
  localAiRemove,
  localAiStatus,
  localAiStop,
  localAiUninstallAll,
  onLocalAiProgress,
  pickLocalGgufFile,
} from './desktop';
import { isAndroid } from './store';
import { notify } from './undo';

export type LocalAiStoreState = {
  status: LocalAiStatus | null;
  busyId: string | null;
  progress: LocalAiProgress | null;
  message: { ok: boolean; text: string } | null;
};

let state: LocalAiStoreState = {
  status: null,
  busyId: null,
  progress: null,
  message: null,
};

const listeners = new Set<() => void>();
let inFlightInstall: Promise<void> | null = null;
let eventUnlisten: (() => void) | null = null;
let eventPromise: Promise<void> | null = null;

const errMsg = (e: unknown, fallback: string) =>
  typeof e === 'string' && e.trim() ? e : e instanceof Error && e.message ? e.message : fallback;

function setState(patch: Partial<LocalAiStoreState> | ((prev: LocalAiStoreState) => LocalAiStoreState)) {
  state = typeof patch === 'function' ? patch(state) : { ...state, ...patch };
  listeners.forEach((fn) => fn());
}

/** Reconciles a freshly fetched `LocalAiStatus` with in-memory download progress. Pure – tested in test-srs.mts. */
export function reconcileLocalAiStatus(
  prev: LocalAiStoreState,
  next: LocalAiStatus,
  hasInFlight: boolean,
): LocalAiStoreState {
  if (next.downloadingModelId) {
    return {
      ...prev,
      status: next,
      busyId: next.downloadingModelId,
      progress: next.downloadProgress ?? (prev.busyId === next.downloadingModelId ? prev.progress : null),
    };
  }
  if (!hasInFlight) {
    return {
      ...prev,
      status: next,
      busyId: null,
      progress: null,
    };
  }
  return {
    ...prev,
    status: next,
  };
}

function applyProgressEvent(p: LocalAiProgress) {
  if (p.stage === 'done' && !inFlightInstall) {
    setState({
      busyId: null,
      progress: null,
      message: { ok: true, text: 'Modell bereit! Jetzt komplett offline nutzbar.' },
    });
    notify('Lokales KI-Modell heruntergeladen & einsatzbereit!');
    void refreshLocalAiStatus();
    return;
  }
  setState((prev) => ({
    ...prev,
    busyId: p.modelId,
    progress: p,
  }));
}

function ensureProgressListener() {
  if (!inTauri || isAndroid || eventUnlisten || eventPromise) return;
  eventPromise = onLocalAiProgress(applyProgressEvent)
    .then((unlisten) => {
      eventUnlisten = unlisten;
    })
    .catch(() => undefined)
    .finally(() => {
      eventPromise = null;
    });
}

export function subscribeLocalAi(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getLocalAiState(): LocalAiStoreState {
  return state;
}

export function useLocalAiStore(): LocalAiStoreState {
  return useSyncExternalStore(subscribeLocalAi, getLocalAiState, getLocalAiState);
}

export async function refreshLocalAiStatus(): Promise<LocalAiStatus | null> {
  if (!inTauri || isAndroid) return null;
  const next = await localAiStatus();
  if (!next) return null;
  if (next.downloadingModelId) {
    ensureProgressListener();
  }
  setState((prev) => reconcileLocalAiStatus(prev, next, !!inFlightInstall));
  return next;
}

export async function installLocalAiModel(modelId: string): Promise<void> {
  if (!inTauri || isAndroid) return;
  if (inFlightInstall || state.busyId) return;

  ensureProgressListener();
  const modelMeta = state.status?.catalog.find((m) => m.id === modelId);
  const label = modelMeta?.label ?? modelId;

  setState({
    busyId: modelId,
    progress: {
      modelId,
      stage: 'starting',
      progress: 0,
      mbDone: 0,
      mbTotal: modelMeta?.sizeMb ?? 0,
    },
    message: null,
  });

  inFlightInstall = (async () => {
    try {
      const next = await localAiInstall(modelId, applyProgressEvent);
      setState({
        status: next,
        busyId: null,
        progress: null,
        message: { ok: true, text: 'Modell bereit! Jetzt komplett offline nutzbar.' },
      });
      notify(`${label} heruntergeladen & offline einsatzbereit!`);
    } catch (e) {
      const msg = errMsg(e, 'Download abgebrochen oder fehlgeschlagen.');
      const userStopped = msg.includes('pausiert') || msg.includes('komplett abgebrochen');
      setState({
        busyId: null,
        progress: null,
        message: { ok: userStopped, text: msg },
      });
      if (!userStopped) {
        notify(`Download fehlgeschlagen: ${msg}`);
      }
      await refreshLocalAiStatus();
    } finally {
      inFlightInstall = null;
    }
  })();

  return inFlightInstall;
}

export async function cancelLocalAiDownload(discard = false): Promise<void> {
  await localAiCancel(discard);
}

export async function removeLocalAiModel(modelId: string, label?: string): Promise<void> {
  try {
    const next = await localAiRemove(modelId);
    setState((prev) => ({
      ...prev,
      status: next,
      ...(label ? { message: { ok: true, text: `Download für ${label} abgebrochen und Teildatei entfernt.` } } : {}),
    }));
    if (label) notify(`Teildownload für ${label} gelöscht.`);
  } catch (e) {
    setState({
      message: { ok: false, text: errMsg(e, 'Modell konnte nicht gelöscht werden.') },
    });
  }
}

export async function installLocalAiUrl(url: string, label?: string): Promise<boolean> {
  if (!inTauri || isAndroid) return false;
  const trimmed = url.trim();
  if (!trimmed) {
    setState({ message: { ok: false, text: 'Bitte eine gültige HuggingFace- oder GGUF-URL eingeben.' } });
    return false;
  }
  if (inFlightInstall || state.busyId) return false;

  ensureProgressListener();
  const guessedLabel =
    label?.trim() ||
    decodeURIComponent(trimmed.split('/').pop()?.split('?')[0] ?? 'Eigenes GGUF-Modell').replace(/\.gguf$/i, '');

  setState({
    busyId: 'custom-url',
    progress: {
      modelId: 'custom-url',
      stage: 'starting',
      progress: 0,
      mbDone: 0,
      mbTotal: 0,
    },
    message: null,
  });

  let ok = false;
  inFlightInstall = (async () => {
    try {
      const next = await localAiInstallUrl(trimmed, guessedLabel, applyProgressEvent);
      setState({
        status: next,
        busyId: null,
        progress: null,
        message: { ok: true, text: `Modell „${guessedLabel}“ heruntergeladen & verknüpft.` },
      });
      notify(`${guessedLabel} heruntergeladen & offline einsatzbereit!`);
      ok = true;
    } catch (e) {
      const msg = errMsg(e, 'GGUF-Download von URL fehlgeschlagen.');
      setState({
        busyId: null,
        progress: null,
        message: { ok: false, text: msg },
      });
      notify(`Download fehlgeschlagen: ${msg}`);
      await refreshLocalAiStatus();
    } finally {
      inFlightInstall = null;
    }
  })();

  await inFlightInstall;
  return ok;
}

export async function importLocalAiGguf(): Promise<void> {
  try {
    const path = await pickLocalGgufFile();
    if (!path) return;
    const next = await localAiImportGguf(path);
    setState({
      status: next,
      message: { ok: true, text: 'Eigene .gguf-Modelldatei importiert & bereit.' },
    });
  } catch (e) {
    setState({
      message: { ok: false, text: errMsg(e, 'Eigene .gguf-Datei konnte nicht importiert werden.') },
    });
  }
}

export async function stopLocalAiServer(): Promise<void> {
  await localAiStop();
  await refreshLocalAiStatus();
}

export async function uninstallAllLocalAi(): Promise<void> {
  const next = await localAiUninstallAll();
  setState({ status: next });
}
