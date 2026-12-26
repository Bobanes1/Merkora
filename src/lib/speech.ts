/**
 * Unified 4-tier Text-to-Speech pipeline:
 * 1. Optional Studio AI TTS (OpenAI / Gemini) with persistent IndexedDB audio cache (highest fidelity for languages)
 * 2. Desktop: Local Offline Neural-TTS (Piper ONNX) with native `--length_scale`, lookahead pre-fetch & disk cache
 * 3. Browser: Local Offline Neural-TTS (Piper WASM in OPFS via lazy-loaded `@diffusionstudio/vits-web`)
 * 4. System fallback: Web SpeechSynthesis without cross-language voice mismatches (e.g. never German Hedda for Spanish)
 */
import { useEffect, useState } from 'react';
import {
  aiTtsModeOf,
  detectAiTtsProvider,
  shouldUseAiTts,
  synthesizeAiSpeechUrl,
} from './aiTts';
import { duckAmbient } from './ambient';
import {
  registerFsrsVocabProvider,
  selectDueHardVocabFromCards,
  vocabDeckNameForLang,
} from './duolingoFlow';
import {
  isAndroid,
  isDesktop,
  ttsCancel,
  ttsInstallVoice,
  ttsRemoveVoice,
  ttsSpeakWavB64,
  ttsStatus,
  ttsUninstallAll,
  type TtsProgress,
  type TtsStatus,
  type TtsVoiceInfo,
} from './desktop';
import {
  bcp47ForLang,
  detectSpeechLang,
  hasMatchingSystemVoice,
  LANG_LABELS,
  pickBestSystemVoice,
  pickPiperVoiceForLang,
  scoreSystemVoice,
  type SpeechLang,
} from './speechLang';
import { getState, useStore } from './store';
import { splitSpeechSentences } from './ttsHighlight';
import {
  clearWebWavCache,
  getCachedWebNeuralStatus,
  installWebNeuralVoice,
  recommendedNeuralVoiceForLang,
  refreshWebNeuralTts,
  removeWebNeuralVoice,
  synthesizeWebNeuralWavUrl,
  uninstallAllWebNeuralTts,
  useWebNeuralTtsStatus,
  WEB_TTS_CATALOG,
} from './webNeuralTts';

const DESKTOP_NEURAL_ONLY = isDesktop && !isAndroid;
const synth = !DESKTOP_NEURAL_ONLY && typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

// ---------- reactive live speech state (for in-text speaker highlighting) ----------
export type SpeechState = {
  active: boolean;
  scope?: string;
  partIndex: number;
  sentenceIndex: number;
  text: string;
  progress: number;
};

const IDLE_SPEECH: SpeechState = { active: false, partIndex: -1, sentenceIndex: -1, text: '', progress: 0 };
let currentSpeech: SpeechState = IDLE_SPEECH;
const speechListeners = new Set<() => void>();

function emitSpeech(next: SpeechState) {
  currentSpeech = next;
  speechListeners.forEach((fn) => fn());
}

/** Subscribes to live TTS playback state (optionally filtered to a specific `scope`). */
export function useSpeechState(scope?: string): SpeechState {
  const [st, setSt] = useState<SpeechState>(() =>
    !scope || currentSpeech.scope === scope ? currentSpeech : IDLE_SPEECH,
  );
  useEffect(() => {
    const onChange = () => {
      if (!scope || currentSpeech.scope === scope) setSt(currentSpeech);
      else setSt((prev) => (prev.active ? IDLE_SPEECH : prev));
    };
    speechListeners.add(onChange);
    onChange();
    return () => {
      speechListeners.delete(onChange);
    };
  }, [scope]);
  return st;
}

// ---------- reactive Piper Neural-TTS status (Desktop Tauri + Browser WASM) ----------
let cachedStatus: TtsStatus | null = null;
let statusLoaded = false;
const statusListeners = new Set<() => void>();

function notifyStatus(next: TtsStatus | null) {
  cachedStatus = next;
  statusLoaded = true;
  statusListeners.forEach((fn) => fn());
}

export async function refreshNeuralTts(): Promise<TtsStatus | null> {
  if (!DESKTOP_NEURAL_ONLY) {
    notifyStatus(null);
    return null;
  }
  const st = await ttsStatus();
  notifyStatus(st);
  return st;
}

if (typeof window !== 'undefined' && DESKTOP_NEURAL_ONLY) {
  void refreshNeuralTts();
}

// Feed due/hard FSRS vocabulary from language vocab decks back into Sprachmodus enrichment
if (typeof window !== 'undefined') {
  registerFsrsVocabProvider((lang) => {
    const expectedName = vocabDeckNameForLang(lang).toLowerCase();
    const decks = getState().data.decks;
    const deck =
      decks.find((d) => !d.archived && d.name.trim().toLowerCase() === expectedName) ??
      decks.find((d) => !d.archived && d.frontLang === lang && /vokabel/i.test(d.name));
    return deck ? selectDueHardVocabFromCards(deck.cards) : [];
  });
}

export function useNeuralTtsStatus(): TtsStatus | null {
  const [st, setSt] = useState<TtsStatus | null>(cachedStatus);
  useEffect(() => {
    const onChange = () => setSt(cachedStatus);
    statusListeners.add(onChange);
    if (!statusLoaded && DESKTOP_NEURAL_ONLY) void refreshNeuralTts();
    else setSt(cachedStatus);
    return () => {
      statusListeners.delete(onChange);
    };
  }, []);
  return st;
}

export async function installNeuralVoice(voiceId: string, onProgress?: (p: TtsProgress) => void): Promise<TtsStatus> {
  const st = await ttsInstallVoice(voiceId, onProgress);
  notifyStatus(st);
  return st;
}

export async function removeNeuralVoice(voiceId: string): Promise<TtsStatus> {
  const st = await ttsRemoveVoice(voiceId);
  notifyStatus(st);
  return st;
}

export async function uninstallAllNeuralTts(): Promise<TtsStatus> {
  clearAudioCache();
  const st = await ttsUninstallAll();
  notifyStatus(st);
  return st;
}

/** Installs an offline Piper neural voice on either Desktop (Tauri) or Web/PWA (Piper WASM). */
export async function installVoiceForPlatform(voiceId: string, onProgress?: (p: TtsProgress) => void): Promise<void> {
  if (DESKTOP_NEURAL_ONLY) {
    await installNeuralVoice(voiceId, onProgress);
  } else {
    await installWebNeuralVoice(voiceId, onProgress);
  }
}

export async function removeVoiceForPlatform(voiceId: string): Promise<void> {
  if (DESKTOP_NEURAL_ONLY) {
    await removeNeuralVoice(voiceId);
  } else {
    await removeWebNeuralVoice(voiceId);
  }
}

export async function uninstallAllVoicesForPlatform(): Promise<void> {
  if (DESKTOP_NEURAL_ONLY) {
    await uninstallAllNeuralTts();
  } else {
    clearWebWavCache();
    await uninstallAllWebNeuralTts();
  }
}

// ---------- system voices (mobile/web fallback) ----------
export function useVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => synth?.getVoices() ?? []);
  useEffect(() => {
    if (!synth) return;
    const load = () => setVoices(synth.getVoices());
    load();
    synth.addEventListener('voiceschanged', load);
    return () => synth.removeEventListener('voiceschanged', load);
  }, []);
  return voices;
}

/** Sorts system voices with German & highest-quality (Natural/Enhanced) voices first (mobile/web). */
export function sortSystemVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return [...voices].sort((a, b) => {
    const aDe = Number(a.lang.toLowerCase().startsWith('de'));
    const bDe = Number(b.lang.toLowerCase().startsWith('de'));
    if (aDe !== bDe) return bDe - aDe;
    const langA = (a.lang.slice(0, 2).toLowerCase() || 'de') as SpeechLang;
    const langB = (b.lang.slice(0, 2).toLowerCase() || 'de') as SpeechLang;
    const sa = scoreSystemVoice(a, langA);
    const sb = scoreSystemVoice(b, langB);
    if (sa !== sb) return sb - sa;
    return a.name.localeCompare(b.name);
  });
}

function waitForSystemVoices(maxWaitMs = 240): Promise<SpeechSynthesisVoice[]> {
  if (!synth) return Promise.resolve([]);
  const existing = synth.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      synth.removeEventListener('voiceschanged', onChange);
      resolve(synth.getVoices());
    };
    const onChange = () => finish();
    synth.addEventListener('voiceschanged', onChange);
    window.setTimeout(finish, maxWaitMs);
  });
}

// ---------- voice quality assessment for Language Lessons & Settings ----------
export type VoiceTier = 'ai' | 'neural' | 'system-good' | 'system-basic' | 'missing';

export type LangVoiceQuality = {
  tier: VoiceTier;
  engineLabel: string;
  recommendedVoiceId: string;
  recommendedVoiceName: string;
  recommendedSizeMb: number;
  canEnableAi: boolean;
  canInstallNeural: boolean;
};

/** Evaluates how well Merkora can pronounce `lang` on this device right now. */
export function useLangVoiceQuality(lang: SpeechLang): LangVoiceQuality {
  const sysVoices = useVoices();
  const desktopNeural = useNeuralTtsStatus();
  const webNeural = useWebNeuralTtsStatus();
  const aiMode = useStore((s) => s.data.settings.speechAiMode);
  const provider = useStore((s) => s.data.settings.provider);
  const chatProvider = useStore((s) => s.data.settings.chatProvider);
  const apiKey = useStore((s) => s.apiKey);
  const chatKey = useStore((s) => s.chatKey);

  // Trigger reactivity on key changes while reading resolved provider cleanly
  void provider;
  void chatProvider;
  void apiKey;
  void chatKey;
  const aiInfo = detectAiTtsProvider();
  const resolvedAiMode = aiMode ?? 'languages';
  const aiActiveForLang = Boolean(
    aiInfo && (resolvedAiMode === 'always' || (resolvedAiMode === 'languages' && lang !== 'de')),
  );
  const canEnableAi = Boolean(aiInfo && resolvedAiMode === 'off');

  const catalog: readonly TtsVoiceInfo[] = DESKTOP_NEURAL_ONLY
    ? desktopNeural?.catalog ?? WEB_TTS_CATALOG
    : webNeural.catalog;
  const rec = recommendedNeuralVoiceForLang(lang, catalog);
  const installedIds = DESKTOP_NEURAL_ONLY
    ? desktopNeural?.installedVoices ?? []
    : webNeural.installedVoices;
  const installedMatch = pickPiperVoiceForLang(installedIds, lang, undefined, true);
  const neuralSupported = DESKTOP_NEURAL_ONLY ? Boolean(desktopNeural?.supported) : webNeural.supported;

  if (aiActiveForLang && aiInfo) {
    return {
      tier: 'ai',
      engineLabel: `KI-Studio (${aiInfo.provider === 'openai' ? 'OpenAI' : 'Gemini'})`,
      recommendedVoiceId: rec?.id ?? '',
      recommendedVoiceName: rec?.name ?? '',
      recommendedSizeMb: rec?.sizeMb ?? 77,
      canEnableAi: false,
      canInstallNeural: neuralSupported && !installedMatch,
    };
  }

  if (installedMatch) {
    const info = catalog.find((v) => v.id === installedMatch);
    return {
      tier: 'neural',
      engineLabel: `Offline Neural (${info?.name ?? installedMatch})`,
      recommendedVoiceId: rec?.id ?? installedMatch,
      recommendedVoiceName: rec?.name ?? info?.name ?? installedMatch,
      recommendedSizeMb: rec?.sizeMb ?? info?.sizeMb ?? 77,
      canEnableAi,
      canInstallNeural: false,
    };
  }

  if (!DESKTOP_NEURAL_ONLY && hasMatchingSystemVoice(sysVoices, lang)) {
    const best = pickBestSystemVoice(sysVoices, lang, undefined, false, false);
    const sc = best ? scoreSystemVoice(best, lang) : 0;
    const isGood = sc >= 120;
    return {
      tier: isGood ? 'system-good' : 'system-basic',
      engineLabel: best ? best.name : `${LANG_LABELS[lang]} Systemstimme`,
      recommendedVoiceId: rec?.id ?? '',
      recommendedVoiceName: rec?.name ?? 'Neural',
      recommendedSizeMb: rec?.sizeMb ?? 77,
      canEnableAi,
      canInstallNeural: neuralSupported,
    };
  }

  return {
    tier: 'missing',
    engineLabel: DESKTOP_NEURAL_ONLY ? 'Offline-Stimme fehlt' : `Keine ${LANG_LABELS[lang]}-Stimme auf diesem Gerät`,
    recommendedVoiceId: rec?.id ?? '',
    recommendedVoiceName: rec?.name ?? 'Neural',
    recommendedSizeMb: rec?.sizeMb ?? 77,
    canEnableAi,
    canInstallNeural: neuralSupported,
  };
}

// ---------- audio playback & in-memory WAV cache ----------
let playToken = 0;
let activeAudio: HTMLAudioElement | null = null;
let activeOnEnd: (() => void) | null = null;
let activeAbort: AbortController | null = null;
let speechDucked = false;
const wavUrlCache = new Map<string, string>();
const inflightWav = new Map<string, Promise<string>>();

function setSpeechDuck(active: boolean) {
  if (active === speechDucked) return;
  speechDucked = active;
  duckAmbient(active);
}

function clearAudioCache() {
  for (const url of wavUrlCache.values()) URL.revokeObjectURL(url);
  wavUrlCache.clear();
  inflightWav.clear();
  for (const entry of wavBytesCache.values()) URL.revokeObjectURL(entry.url);
  wavBytesCache.clear();
  inflightLineWav.clear();
}

/** Non-blocking base64 -> WAV Blob URL conversion using browser-native data URL decoding. */
async function b64WavToUrl(b64: string): Promise<string> {
  try {
    const resp = await fetch(`data:audio/wav;base64,${b64}`);
    const blob = await resp.blob();
    return URL.createObjectURL(blob);
  } catch {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
  }
}

async function fetchDesktopWavUrl(voiceId: string, text: string, lengthScale?: number): Promise<string> {
  const scaleKey = lengthScale && Math.abs(lengthScale - 1) >= 0.03 ? `@${lengthScale.toFixed(2)}` : '';
  const key = `${voiceId}${scaleKey}\n${text}`;
  const hit = wavUrlCache.get(key);
  if (hit) return hit;
  const pending = inflightWav.get(key);
  if (pending) return pending;

  const job = (async () => {
    const b64 = await ttsSpeakWavB64(voiceId, text, lengthScale);
    const url = await b64WavToUrl(b64);
    if (wavUrlCache.size >= 80) {
      const oldest = wavUrlCache.keys().next().value;
      if (oldest) {
        URL.revokeObjectURL(wavUrlCache.get(oldest)!);
        wavUrlCache.delete(oldest);
      }
    }
    wavUrlCache.set(key, url);
    return url;
  })().finally(() => {
    inflightWav.delete(key);
  });

  inflightWav.set(key, job);
  return job;
}

function playUrl(url: string, rate: number, token: number, onProgress?: (p: number) => void): Promise<void> {
  return new Promise((resolve) => {
    if (token !== playToken) return resolve();
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.5, Math.min(2, rate));
    const pitched = audio as HTMLAudioElement & { preservesPitch?: boolean; webkitPreservesPitch?: boolean };
    if ('preservesPitch' in pitched) pitched.preservesPitch = true;
    if ('webkitPreservesPitch' in pitched) pitched.webkitPreservesPitch = true;
    activeAudio = audio;
    const done = () => {
      audio.ontimeupdate = null;
      audio.onended = null;
      audio.onerror = null;
      if (activeAudio === audio) activeAudio = null;
      resolve();
    };
    audio.ontimeupdate = () => {
      if (token !== playToken || !onProgress) return;
      if (audio.duration > 0 && Number.isFinite(audio.duration)) {
        onProgress(Math.max(0, Math.min(1, audio.currentTime / audio.duration)));
      }
    };
    audio.onended = () => {
      onProgress?.(1);
      done();
    };
    audio.onerror = done;
    audio.play().catch(done);
  });
}

async function speakSystemOne(
  text: string,
  lang: SpeechLang,
  rate: number,
  token: number,
  preferredURI?: string,
  autoLang = true,
): Promise<void> {
  if (!synth || token !== playToken) return;
  const all = await waitForSystemVoices();
  if (token !== playToken) return;

  const respectPreferred =
    !autoLang || !preferredURI || (all.find((v) => v.voiceURI === preferredURI)?.lang.toLowerCase().startsWith(lang) ?? false);
  const voice = pickBestSystemVoice(all, lang, preferredURI, respectPreferred, false);

  await new Promise<void>((resolve) => {
    if (token !== playToken) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    } else {
      // Never bind a wrong-language voice (e.g. German Hedda reading Spanish): pass target BCP-47 tag cleanly.
      u.lang = bcp47ForLang(lang);
    }
    u.rate = rate;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    synth.speak(u);
  });
}

export type SpeakOverride = {
  /** Preview a specific local Piper voice (Desktop or Browser WASM), bypassing Studio AI TTS. */
  neuralVoiceId?: string;
  lang?: SpeechLang;
  /** Optional playback speed override (e.g. 0.72 for slow language playback). */
  rate?: number;
  /** Optional scope ID so only the matching view highlights the currently spoken text. */
  scope?: string;
  /** Skip broadcasting speech state updates (prevents parent re-renders on quick single-word taps). */
  silentState?: boolean;
};

/**
 * Reads parts sentence-by-sentence (stops whatever was being read). Calls `onEnd` when done or stopped.
 */
export function speak(parts: string | string[], onEnd?: () => void, override?: SpeakOverride) {
  stopSpeaking();
  const rawList = (Array.isArray(parts) ? parts : [parts]).map((p) => p.trim()).filter(Boolean);
  if (!rawList.length) return onEnd?.();

  const queue: { partIndex: number; sentenceIndex: number; text: string }[] = [];
  rawList.forEach((part, partIndex) => {
    const sentences = splitSpeechSentences(part);
    sentences.forEach((text, sentenceIndex) => {
      queue.push({ partIndex, sentenceIndex, text });
    });
  });
  if (!queue.length) return onEnd?.();

  const token = ++playToken;
  activeOnEnd = onEnd ?? null;
  const abort = new AbortController();
  activeAbort = abort;
  setSpeechDuck(true);

  const settings = getState().data.settings;
  const rawRate = override?.rate ?? settings.speechRate ?? 1;
  const rate = Math.max(0.5, Math.min(2, Number.isFinite(rawRate) ? rawRate : 1));
  const autoLang = settings.speechAutoLang !== false;
  const installedDesktop = cachedStatus?.installedVoices ?? [];
  const hasDesktopNeural = Boolean(cachedStatus?.engineInstalled && installedDesktop.length > 0);
  const webInstalled = getCachedWebNeuralStatus().installedVoices;
  const defaultLang: SpeechLang = (settings.speechNeuralVoice?.slice(0, 2).toLowerCase() as SpeechLang) || 'de';

  const resolveVoice = (text: string): { desktopId?: string; webId?: string; lang: SpeechLang } => {
    const lang: SpeechLang = override?.lang ?? (autoLang ? detectSpeechLang(text, defaultLang) : defaultLang);
    const desktopId = hasDesktopNeural
      ? override?.neuralVoiceId && installedDesktop.includes(override.neuralVoiceId)
        ? override.neuralVoiceId
        : pickPiperVoiceForLang(installedDesktop, lang, settings.speechNeuralVoice, autoLang)
      : undefined;
    const webId =
      !DESKTOP_NEURAL_ONLY && webInstalled.length > 0
        ? override?.neuralVoiceId && webInstalled.includes(override.neuralVoiceId)
          ? override.neuralVoiceId
          : pickPiperVoiceForLang(webInstalled, lang, settings.speechNeuralVoice, autoLang)
        : undefined;
    return { desktopId, webId, lang };
  };

  const emitIfNeeded = (next: SpeechState) => {
    if (!override?.silentState) emitSpeech(next);
  };

  void (async () => {
    try {
      let prefetchedDesktop: { idx: number; promise: Promise<string> } | null = null;
      let prefetchedWeb: { idx: number; promise: Promise<string> } | null = null;
      let prefetchedAi: { idx: number; promise: Promise<{ url: string; appliedNativeSpeed: boolean }> } | null = null;

      for (let qIdx = 0; qIdx < queue.length; qIdx++) {
        if (token !== playToken) return;
        const item = queue[qIdx];
        const { desktopId, webId, lang } = resolveVoice(item.text);

        // 1. Studio AI TTS (OpenAI / Gemini) unless caller explicitly asked to preview a Piper voice
        if (!override?.neuralVoiceId && shouldUseAiTts(lang, Boolean(override?.lang))) {
          try {
            emitIfNeeded({
              active: true,
              scope: override?.scope,
              partIndex: item.partIndex,
              sentenceIndex: item.sentenceIndex,
              text: item.text,
              progress: 0,
            });
            const aiJob =
              prefetchedAi && prefetchedAi.idx === qIdx
                ? prefetchedAi.promise
                : synthesizeAiSpeechUrl(item.text, lang, rate, abort.signal);
            prefetchedAi = null;

            const { url, appliedNativeSpeed } = await aiJob;
            if (token !== playToken) return;

            if (qIdx + 1 < queue.length) {
              const nextItem = queue[qIdx + 1];
              const nextVoice = resolveVoice(nextItem.text);
              if (shouldUseAiTts(nextVoice.lang, Boolean(override?.lang))) {
                const p = synthesizeAiSpeechUrl(nextItem.text, nextVoice.lang, rate, abort.signal);
                p.catch(() => undefined);
                prefetchedAi = { idx: qIdx + 1, promise: p };
              }
            }

            const playRate = appliedNativeSpeed ? 1 : rate < 0.85 ? 0.92 : rate > 1.15 ? 1.1 : 1;
            await playUrl(url, playRate, token, (progress) => {
              if (token !== playToken) return;
              emitIfNeeded({
                active: true,
                scope: override?.scope,
                partIndex: item.partIndex,
                sentenceIndex: item.sentenceIndex,
                text: item.text,
                progress,
              });
            });
            continue;
          } catch {
            if (token !== playToken) return;
            // Fall through cleanly to local Offline Neural-TTS or System TTS
          }
        }

        // 2. Desktop: Piper ONNX with native `--length_scale`
        if (DESKTOP_NEURAL_ONLY && desktopId) {
          try {
            const lengthScale = Math.abs(rate - 1) >= 0.05 ? Number((1 / rate).toFixed(2)) : undefined;
            const urlPromise =
              prefetchedDesktop && prefetchedDesktop.idx === qIdx
                ? prefetchedDesktop.promise
                : fetchDesktopWavUrl(desktopId, item.text, lengthScale);
            prefetchedDesktop = null;

            emitIfNeeded({
              active: true,
              scope: override?.scope,
              partIndex: item.partIndex,
              sentenceIndex: item.sentenceIndex,
              text: item.text,
              progress: 0,
            });

            const url = await urlPromise;
            if (token !== playToken) return;

            if (qIdx + 1 < queue.length) {
              const nextItem = queue[qIdx + 1];
              const nextResolved = resolveVoice(nextItem.text);
              if (nextResolved.desktopId) {
                const p = fetchDesktopWavUrl(nextResolved.desktopId, nextItem.text, lengthScale);
                p.catch(() => undefined);
                prefetchedDesktop = { idx: qIdx + 1, promise: p };
              }
            }

            await playUrl(url, 1, token, (progress) => {
              if (token !== playToken) return;
              emitIfNeeded({
                active: true,
                scope: override?.scope,
                partIndex: item.partIndex,
                sentenceIndex: item.sentenceIndex,
                text: item.text,
                progress,
              });
            });
            continue;
          } catch {
            if (token !== playToken) return;
            continue;
          }
        }

        // 3. Browser / Web: Local Piper WASM in OPFS
        if (!DESKTOP_NEURAL_ONLY && webId) {
          try {
            const urlPromise =
              prefetchedWeb && prefetchedWeb.idx === qIdx
                ? prefetchedWeb.promise
                : synthesizeWebNeuralWavUrl(webId, item.text);
            prefetchedWeb = null;

            emitIfNeeded({
              active: true,
              scope: override?.scope,
              partIndex: item.partIndex,
              sentenceIndex: item.sentenceIndex,
              text: item.text,
              progress: 0,
            });

            const url = await urlPromise;
            if (token !== playToken) return;

            if (qIdx + 1 < queue.length) {
              const nextItem = queue[qIdx + 1];
              const nextResolved = resolveVoice(nextItem.text);
              if (nextResolved.webId) {
                const p = synthesizeWebNeuralWavUrl(nextResolved.webId, nextItem.text);
                p.catch(() => undefined);
                prefetchedWeb = { idx: qIdx + 1, promise: p };
              }
            }

            await playUrl(url, rate, token, (progress) => {
              if (token !== playToken) return;
              emitIfNeeded({
                active: true,
                scope: override?.scope,
                partIndex: item.partIndex,
                sentenceIndex: item.sentenceIndex,
                text: item.text,
                progress,
              });
            });
            continue;
          } catch {
            if (token !== playToken) return;
            // Fall through cleanly to system voice on WASM failure
          }
        }

        // 4. Web SpeechSynthesis fallback (never Desktop, and never binds wrong-language voices)
        if (!DESKTOP_NEURAL_ONLY && synth) {
          emitIfNeeded({
            active: true,
            scope: override?.scope,
            partIndex: item.partIndex,
            sentenceIndex: item.sentenceIndex,
            text: item.text,
            progress: 0.15,
          });
          await speakSystemOne(item.text, lang, rate, token, settings.speechVoice, autoLang);
        }
      }
    } finally {
      if (token === playToken) {
        if (activeAbort === abort) activeAbort = null;
        setSpeechDuck(false);
        if (!override?.silentState || currentSpeech.active) emitSpeech(IDLE_SPEECH);
        const done = activeOnEnd;
        activeOnEnd = null;
        done?.();
      }
    }
  })();
}

export function stopSpeaking() {
  playToken++;
  if (activeAbort) {
    try {
      activeAbort.abort();
    } catch {
      /* ignore */
    }
    activeAbort = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio.ontimeupdate = null;
      activeAudio.onended = null;
      activeAudio.onerror = null;
    } catch {
      /* ignore */
    }
    activeAudio = null;
  }
  if (DESKTOP_NEURAL_ONLY) void ttsCancel();
  if (synth && (synth.speaking || synth.pending)) synth.cancel();
  setSpeechDuck(false);
  if (currentSpeech.active) emitSpeech(IDLE_SPEECH);
  const prev = activeOnEnd;
  activeOnEnd = null;
  prev?.();
}

/**
 * Can this device read aloud?
 */
export function useCanSpeak(): boolean {
  const sysVoices = useVoices();
  const desktopNeural = useNeuralTtsStatus();
  const webNeural = useWebNeuralTtsStatus();
  const speechAiMode = useStore((s) => s.data.settings.speechAiMode);
  const hasAi = Boolean(detectAiTtsProvider() && speechAiMode !== 'off');

  if (DESKTOP_NEURAL_ONLY) {
    return Boolean((desktopNeural?.engineInstalled && desktopNeural.installedVoices.length > 0) || hasAi);
  }
  return sysVoices.length > 0 || webNeural.installedVoices.length > 0 || hasAi;
}

const wavBytesCache = new Map<string, { bytes: Uint8Array; url: string }>();
const inflightLineWav = new Map<string, Promise<{ bytes: Uint8Array; url: string }>>();

/**
 * Synthesizes a single line to WAV bytes + ObjectURL using a specific Piper voice (cached in memory
 * with in-flight request deduplication so lookahead prefetching never spawns duplicate Piper processes).
 * Works on both Desktop (Tauri Piper ONNX) and Web/PWA (Piper WASM via webNeuralTts).
 */
export async function synthesizeLineWav(text: string, voiceId: string): Promise<{ bytes: Uint8Array; url: string }> {
  const trimmed = text.trim();
  const key = `${voiceId}\n${trimmed}`;
  const hit = wavBytesCache.get(key);
  if (hit) return hit;
  const pending = inflightLineWav.get(key);
  if (pending) return pending;

  const job = (async () => {
    let bytes: Uint8Array;
    let blob: Blob;
    if (DESKTOP_NEURAL_ONLY) {
      const b64 = await ttsSpeakWavB64(voiceId, trimmed);
      try {
        const resp = await fetch(`data:audio/wav;base64,${b64}`);
        const buf = await resp.arrayBuffer();
        bytes = new Uint8Array(buf);
        blob = new Blob([bytes as BlobPart], { type: 'audio/wav' });
      } catch {
        const bin = atob(b64);
        bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        blob = new Blob([bytes as BlobPart], { type: 'audio/wav' });
      }
    } else {
      const webUrl = await synthesizeWebNeuralWavUrl(voiceId, trimmed);
      const resp = await fetch(webUrl);
      const buf = await resp.arrayBuffer();
      bytes = new Uint8Array(buf);
      blob = new Blob([bytes as BlobPart], { type: 'audio/wav' });
    }
    const url = URL.createObjectURL(blob);
    if (wavBytesCache.size >= 120) {
      const oldest = wavBytesCache.keys().next().value;
      if (oldest) {
        URL.revokeObjectURL(wavBytesCache.get(oldest)!.url);
        wavBytesCache.delete(oldest);
      }
    }
    const entry = { bytes, url };
    wavBytesCache.set(key, entry);
    return entry;
  })().finally(() => {
    inflightLineWav.delete(key);
  });

  inflightLineWav.set(key, job);
  return job;
}

/** Picks two distinct installed Piper voices for Podcast Host A & B (falls back cleanly if < 2 installed). */
export function pickPodcastVoices(installed: string[], lang: SpeechLang): { voiceA?: string; voiceB?: string } {
  const sameLang = installed.filter((id) => id.toLowerCase().startsWith(lang));
  const pool = sameLang.length ? sameLang : installed;
  if (!pool.length) return {};
  if (pool.length === 1) return { voiceA: pool[0], voiceB: pool[0] };
  const voiceA = pool[0];
  const baseA = voiceA.split('-')[1] ?? voiceA;
  const distinct = pool.find((id) => (id.split('-')[1] ?? id) !== baseA) ?? pool[1];
  return { voiceA, voiceB: distinct };
}
