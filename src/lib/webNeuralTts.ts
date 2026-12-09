/**
 * Browser-native Offline Neural-TTS powered by lazy-loaded Piper ONNX models in OPFS (@diffusionstudio/vits-web).
 * Zero impact on initial page load: WASM & voice models are only fetched when the user clicks Download.
 */
import { useEffect, useState } from 'react';
import type { TtsProgress, TtsVoiceInfo } from './desktop';
import type { SpeechLang } from './speechLang';

export const WEB_TTS_CATALOG: TtsVoiceInfo[] = [
  {
    id: 'de_DE-thorsten-medium',
    lang: 'de',
    locale: 'de-DE',
    name: 'Thorsten',
    label: 'Deutsch · Thorsten (klar & ausgewogen)',
    quality: 'medium',
    sizeMb: 63,
    recommended: true,
  },
  {
    id: 'en_US-lessac-high',
    lang: 'en',
    locale: 'en-US',
    name: 'Lessac HD',
    label: 'Englisch (US) · Lessac HD (Studio-Qualität)',
    quality: 'high',
    sizeMb: 114,
    recommended: true,
  },
  {
    id: 'en_US-amy-medium',
    lang: 'en',
    locale: 'en-US',
    name: 'Amy',
    label: 'Englisch (US) · Amy',
    quality: 'medium',
    sizeMb: 63,
    recommended: false,
  },
  {
    id: 'fr_FR-siwis-medium',
    lang: 'fr',
    locale: 'fr-FR',
    name: 'Siwis',
    label: 'Französisch · Siwis',
    quality: 'medium',
    sizeMb: 63,
    recommended: true,
  },
  {
    id: 'es_ES-sharvard-medium',
    lang: 'es',
    locale: 'es-ES',
    name: 'Sharvard',
    label: 'Spanisch (Spanien) · Sharvard (klar & natürlich)',
    quality: 'medium',
    sizeMb: 77,
    recommended: true,
  },
  {
    id: 'es_MX-claude-high',
    lang: 'es',
    locale: 'es-MX',
    name: 'Claude HD',
    label: 'Spanisch (Mexiko) · Claude HD',
    quality: 'high',
    sizeMb: 114,
    recommended: false,
  },
  {
    id: 'es_ES-davefx-medium',
    lang: 'es',
    locale: 'es-ES',
    name: 'DaveFX',
    label: 'Spanisch (Spanien) · DaveFX',
    quality: 'medium',
    sizeMb: 63,
    recommended: false,
  },
  {
    id: 'it_IT-riccardo-x_low',
    lang: 'it',
    locale: 'it-IT',
    name: 'Riccardo',
    label: 'Italienisch · Riccardo (kompakt)',
    quality: 'low',
    sizeMb: 30,
    recommended: false,
  },
];

export type WebNeuralStatus = {
  supported: boolean;
  installedVoices: string[];
  catalog: TtsVoiceInfo[];
};

const WEB_TTS_SUPPORTED =
  typeof window !== 'undefined' &&
  typeof WebAssembly !== 'undefined' &&
  typeof navigator !== 'undefined' &&
  Boolean(navigator.storage?.getDirectory);

let vitsModPromise: Promise<typeof import('@diffusionstudio/vits-web')> | null = null;
function loadVits() {
  if (!vitsModPromise) vitsModPromise = import('@diffusionstudio/vits-web');
  return vitsModPromise;
}

let cachedWebStatus: WebNeuralStatus = {
  supported: WEB_TTS_SUPPORTED,
  installedVoices: [],
  catalog: WEB_TTS_CATALOG,
};
let webStatusLoaded = false;
const webListeners = new Set<() => void>();

function notifyWebStatus(next: WebNeuralStatus) {
  cachedWebStatus = next;
  webStatusLoaded = true;
  webListeners.forEach((fn) => fn());
}

/** Reads OPFS directly when available so stored voices are known without even loading the WASM module at startup. */
async function readStoredVoiceIdsQuick(): Promise<string[]> {
  if (!WEB_TTS_SUPPORTED) return [];
  try {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle('piper');
    const out: string[] = [];
    const iter = (dir as FileSystemDirectoryHandle & { keys?: () => AsyncIterable<string> }).keys?.();
    if (iter) {
      for await (const name of iter) {
        if (name.endsWith('.onnx')) {
          out.push(name.slice(0, -'.onnx'.length));
        }
      }
      return out;
    }
  } catch {
    /* piper directory does not exist yet or custom layout -> check via module */
  }
  try {
    const tts = await loadVits();
    return (await tts.stored()) as string[];
  } catch {
    return [];
  }
}

export async function refreshWebNeuralTts(): Promise<WebNeuralStatus> {
  if (!WEB_TTS_SUPPORTED) {
    notifyWebStatus({ supported: false, installedVoices: [], catalog: WEB_TTS_CATALOG });
    return cachedWebStatus;
  }
  const installedVoices = await readStoredVoiceIdsQuick();
  notifyWebStatus({ supported: true, installedVoices, catalog: WEB_TTS_CATALOG });
  return cachedWebStatus;
}

export function getCachedWebNeuralStatus(): WebNeuralStatus {
  return cachedWebStatus;
}

export function useWebNeuralTtsStatus(): WebNeuralStatus {
  const [st, setSt] = useState<WebNeuralStatus>(cachedWebStatus);
  useEffect(() => {
    const onChange = () => setSt(cachedWebStatus);
    webListeners.add(onChange);
    if (!webStatusLoaded && WEB_TTS_SUPPORTED) void refreshWebNeuralTts();
    else setSt(cachedWebStatus);
    return () => {
      webListeners.delete(onChange);
    };
  }, []);
  return st;
}

export async function installWebNeuralVoice(voiceId: string, onProgress?: (p: TtsProgress) => void): Promise<WebNeuralStatus> {
  if (!WEB_TTS_SUPPORTED) throw new Error('Dieser Browser unterstützt keinen lokalen OPFS-Offline-Speicher.');
  const tts = await loadVits();
  type VitsVoiceId = Parameters<typeof tts.download>[0];
  onProgress?.({ voiceId, progress: 0.02, stage: 'voice' });
  await tts.download(voiceId as VitsVoiceId, (p) => {
    const ratio = p.total > 0 ? Math.max(0.02, Math.min(0.98, p.loaded / p.total)) : 0.4;
    onProgress?.({ voiceId, progress: ratio, stage: 'voice' });
  });
  onProgress?.({ voiceId, progress: 1, stage: 'done' });
  const installedVoices = (await tts.stored()) as string[];
  notifyWebStatus({ supported: true, installedVoices, catalog: WEB_TTS_CATALOG });
  return cachedWebStatus;
}

export async function removeWebNeuralVoice(voiceId: string): Promise<WebNeuralStatus> {
  if (!WEB_TTS_SUPPORTED) return cachedWebStatus;
  clearWebWavCache();
  const tts = await loadVits();
  type VitsVoiceId = Parameters<typeof tts.remove>[0];
  await tts.remove(voiceId as VitsVoiceId);
  const installedVoices = (await tts.stored()) as string[];
  notifyWebStatus({ supported: true, installedVoices, catalog: WEB_TTS_CATALOG });
  return cachedWebStatus;
}

export async function uninstallAllWebNeuralTts(): Promise<WebNeuralStatus> {
  if (!WEB_TTS_SUPPORTED) return cachedWebStatus;
  clearWebWavCache();
  const tts = await loadVits();
  await tts.flush();
  notifyWebStatus({ supported: true, installedVoices: [], catalog: WEB_TTS_CATALOG });
  return cachedWebStatus;
}

const webWavCache = new Map<string, string>();
const webInflight = new Map<string, Promise<string>>();

export function clearWebWavCache() {
  for (const url of webWavCache.values()) URL.revokeObjectURL(url);
  webWavCache.clear();
  webInflight.clear();
}

export async function synthesizeWebNeuralWavUrl(voiceId: string, text: string): Promise<string> {
  const key = `${voiceId}\n${text.trim()}`;
  const hit = webWavCache.get(key);
  if (hit) return hit;
  const pending = webInflight.get(key);
  if (pending) return pending;

  const job = (async () => {
    const tts = await loadVits();
    type VitsPredictConfig = Parameters<typeof tts.predict>[0];
    const wavBlob = await tts.predict({
      text: text.trim(),
      voiceId: voiceId as VitsPredictConfig['voiceId'],
    });
    const url = URL.createObjectURL(wavBlob);
    if (webWavCache.size >= 80) {
      const oldest = webWavCache.keys().next().value;
      if (oldest) {
        URL.revokeObjectURL(webWavCache.get(oldest)!);
        webWavCache.delete(oldest);
      }
    }
    webWavCache.set(key, url);
    return url;
  })().finally(() => {
    webInflight.delete(key);
  });

  webInflight.set(key, job);
  return job;
}

export function recommendedNeuralVoiceForLang(lang: SpeechLang, catalog: readonly TtsVoiceInfo[]): TtsVoiceInfo | undefined {
  const matching = catalog.filter((v) => v.lang === lang);
  return matching.find((v) => v.recommended) ?? matching[0];
}
