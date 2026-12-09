/**
 * Reading aloud:
 * - On Desktop: 100% local Offline Neural-TTS (Piper ONNX voices) with sentence chunking,
 *   lookahead pre-fetching, WAV caching, instant process cancellation (zero freezes), and live speech progress state.
 * - On Android / Web: silent fallback to device SpeechSynthesis when Piper is not available.
 */
import { useEffect, useState } from 'react';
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
} from './desktop';
import {
  detectSpeechLang,
  pickBestSystemVoice,
  pickPiperVoiceForLang,
  scoreSystemVoice,
  type SpeechLang,
} from './speechLang';
import { getState } from './store';
import { splitSpeechSentences } from './ttsHighlight';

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

// ---------- reactive Piper Neural-TTS status ----------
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

// ---------- system voices (mobile/web fallback only; never loaded on Desktop) ----------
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

// ---------- audio playback & in-memory WAV cache ----------
let playToken = 0;
let activeAudio: HTMLAudioElement | null = null;
let activeOnEnd: (() => void) | null = null;
const wavUrlCache = new Map<string, string>();
const inflightWav = new Map<string, Promise<string>>();

function clearAudioCache() {
  for (const url of wavUrlCache.values()) URL.revokeObjectURL(url);
  wavUrlCache.clear();
  inflightWav.clear();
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

async function fetchWavUrl(voiceId: string, text: string): Promise<string> {
  const key = `${voiceId}\n${text}`;
  const hit = wavUrlCache.get(key);
  if (hit) return hit;
  const pending = inflightWav.get(key);
  if (pending) return pending;

  const job = (async () => {
    const b64 = await ttsSpeakWavB64(voiceId, text);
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

function speakSystemOne(text: string, lang: SpeechLang, rate: number, token: number, preferredURI?: string, autoLang = true): Promise<void> {
  return new Promise((resolve) => {
    if (!synth || token !== playToken) return resolve();
    const all = synth.getVoices();
    const voice = pickBestSystemVoice(
      all,
      lang,
      preferredURI,
      !autoLang || !preferredURI || (all.find((v) => v.voiceURI === preferredURI)?.lang.toLowerCase().startsWith(lang) ?? false),
    );
    const u = new SpeechSynthesisUtterance(text);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    } else {
      u.lang = lang === 'en' ? 'en-US' : lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : lang === 'it' ? 'it-IT' : 'de-DE';
    }
    u.rate = rate;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    synth.speak(u);
  });
}

export type SpeakOverride = {
  neuralVoiceId?: string;
  lang?: SpeechLang;
  /** Optional playback speed override (e.g. 0.7 for slow language playback). */
  rate?: number;
  /** Optional scope ID so only the matching view highlights the currently spoken text. */
  scope?: string;
};

/**
 * Reads parts sentence-by-sentence (stops whatever was being read). Calls `onEnd` when done or stopped.
 * Desktop: strictly uses local Piper Neural-TTS with lookahead pre-fetching and zero UI freezes.
 * Android/Web: silently falls back to device SpeechSynthesis.
 */
export function speak(parts: string | string[], onEnd?: () => void, override?: SpeakOverride) {
  stopSpeaking();
  const rawList = (Array.isArray(parts) ? parts : [parts]).map((p) => p.trim()).filter(Boolean);
  if (!rawList.length) return onEnd?.();

  // Build sentence-level queue while remembering original part index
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
  const settings = getState().data.settings;
  const rawRate = override?.rate ?? settings.speechRate ?? 1;
  const rate = Math.max(0.5, Math.min(2, Number.isFinite(rawRate) ? rawRate : 1));
  const autoLang = settings.speechAutoLang !== false;
  const installed = cachedStatus?.installedVoices ?? [];
  const hasNeural = Boolean(cachedStatus?.engineInstalled && installed.length > 0);
  const defaultLang: SpeechLang = (settings.speechNeuralVoice?.slice(0, 2).toLowerCase() as SpeechLang) || 'de';

  // Desktop without any installed Piper voice: exit cleanly without touching system voices
  if (DESKTOP_NEURAL_ONLY && !hasNeural) {
    activeOnEnd = null;
    onEnd?.();
    return;
  }

  const resolvePiperId = (text: string): { piperId?: string; lang: SpeechLang } => {
    const lang: SpeechLang = override?.lang ?? (autoLang ? detectSpeechLang(text, defaultLang) : defaultLang);
    if (!hasNeural) return { lang };
    const piperId =
      override?.neuralVoiceId && installed.includes(override.neuralVoiceId)
        ? override.neuralVoiceId
        : pickPiperVoiceForLang(installed, lang, settings.speechNeuralVoice, autoLang);
    return { piperId, lang };
  };

  void (async () => {
    try {
      let prefetched: { idx: number; promise: Promise<string> } | null = null;

      for (let qIdx = 0; qIdx < queue.length; qIdx++) {
        if (token !== playToken) return;
        const item = queue[qIdx];
        const { piperId, lang } = resolvePiperId(item.text);

        if (piperId) {
          try {
            // Use already pre-fetched WAV or fetch now
            const urlPromise = prefetched && prefetched.idx === qIdx ? prefetched.promise : fetchWavUrl(piperId, item.text);
            prefetched = null;

            // Show highlight right away while synthesizing/playing so user sees where the speaker is
            emitSpeech({
              active: true,
              scope: override?.scope,
              partIndex: item.partIndex,
              sentenceIndex: item.sentenceIndex,
              text: item.text,
              progress: 0,
            });

            const url = await urlPromise;
            if (token !== playToken) return;

            // Pre-fetch the next sentence in the background while this sentence plays
            if (qIdx + 1 < queue.length) {
              const nextItem = queue[qIdx + 1];
              const nextResolved = resolvePiperId(nextItem.text);
              if (nextResolved.piperId) {
                const p = fetchWavUrl(nextResolved.piperId, nextItem.text);
                p.catch(() => undefined);
                prefetched = { idx: qIdx + 1, promise: p };
              }
            }

            await playUrl(url, rate, token, (progress) => {
              if (token !== playToken) return;
              emitSpeech({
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
            // On Desktop never fall back to System TTS; skip failed chunk cleanly
            if (DESKTOP_NEURAL_ONLY) continue;
          }
        }

        if (!DESKTOP_NEURAL_ONLY && synth) {
          emitSpeech({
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
        emitSpeech(IDLE_SPEECH);
        const done = activeOnEnd;
        activeOnEnd = null;
        done?.();
      }
    }
  })();
}

export function stopSpeaking() {
  playToken++;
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
  synth?.cancel();
  if (currentSpeech.active) emitSpeech(IDLE_SPEECH);
  const prev = activeOnEnd;
  activeOnEnd = null;
  prev?.();
}

/**
 * Can this device read aloud?
 * Desktop: true only when Piper Neural-TTS + at least one neural voice is installed.
 * Android/Web: true when at least one device voice is available.
 */
export function useCanSpeak(): boolean {
  const sysVoices = useVoices();
  const neural = useNeuralTtsStatus();
  if (DESKTOP_NEURAL_ONLY) {
    return Boolean(neural?.engineInstalled && neural.installedVoices.length > 0);
  }
  return sysVoices.length > 0;
}

const wavBytesCache = new Map<string, { bytes: Uint8Array; url: string }>();

/**
 * Synthesizes a single line to WAV bytes + ObjectURL using a specific Piper voice (cached in memory).
 * Used by the Offline 2-Voice Learning Podcast for seamless pre-buffering and local WAV export.
 */
export async function synthesizeLineWav(text: string, voiceId: string): Promise<{ bytes: Uint8Array; url: string }> {
  const key = `${voiceId}\n${text.trim()}`;
  const hit = wavBytesCache.get(key);
  if (hit) return hit;
  const b64 = await ttsSpeakWavB64(voiceId, text.trim());
  let bytes: Uint8Array;
  let blob: Blob;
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
