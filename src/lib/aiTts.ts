/**
 * Studio-quality AI Text-to-Speech (OpenAI & Google Gemini) with persistent IndexedDB WAV/MP3 cache.
 * Zero extra npm dependencies; falls back cleanly on offline/error to local Piper Neural-TTS or System TTS.
 */
import { aiConfig } from './ai';
import { netFetch } from './desktop';
import type { SpeechLang } from './speechLang';
import { getState, type Settings } from './store';

export type AiTtsVoiceOption = {
  id: string;
  label: string;
};

export const OPENAI_TTS_VOICES: AiTtsVoiceOption[] = [
  { id: 'coral', label: 'Coral (warm & klar)' },
  { id: 'nova', label: 'Nova (lebendig & natürlich)' },
  { id: 'alloy', label: 'Alloy (ausgewogen)' },
  { id: 'sage', label: 'Sage (ruhig & deutlich)' },
  { id: 'onyx', label: 'Onyx (tief & ruhig)' },
];

export const GEMINI_TTS_VOICES: AiTtsVoiceOption[] = [
  { id: 'Kore', label: 'Kore (klar & natürlich)' },
  { id: 'Aoede', label: 'Aoede (warm)' },
  { id: 'Puck', label: 'Puck (lebendig)' },
  { id: 'Fenrir', label: 'Fenrir (tief)' },
];

export type AiTtsProviderInfo = {
  provider: 'openai' | 'gemini';
  key: string;
  baseUrl: string;
};

/** Encodes raw 16-bit signed little-endian PCM bytes into a standard 44-byte RIFF/WAVE byte array. */
export function pcm16ToWavBytes(pcmBytes: Uint8Array, sampleRate = 24000, channels = 1): Uint8Array {
  const byteLength = pcmBytes.byteLength;
  const wav = new Uint8Array(44 + byteLength);
  const view = new DataView(wav.buffer);
  const blockAlign = channels * 2;
  const byteRate = sampleRate * blockAlign;

  // "RIFF"
  wav[0] = 0x52;
  wav[1] = 0x49;
  wav[2] = 0x46;
  wav[3] = 0x46;
  view.setUint32(4, 36 + byteLength, true);
  // "WAVE"
  wav[8] = 0x57;
  wav[9] = 0x41;
  wav[10] = 0x56;
  wav[11] = 0x45;
  // "fmt "
  wav[12] = 0x66;
  wav[13] = 0x6d;
  wav[14] = 0x74;
  wav[15] = 0x20;
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // IEEE / PCM format = 1
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // bits per sample
  // "data"
  wav[36] = 0x64;
  wav[37] = 0x61;
  wav[38] = 0x74;
  wav[39] = 0x61;
  view.setUint32(40, byteLength, true);
  wav.set(pcmBytes, 44);
  return wav;
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/** Detects whether the user has an OpenAI or Google Gemini key configured (for either `gen` or `chat`). */
export function detectAiTtsProvider(): AiTtsProviderInfo | null {
  for (const purpose of ['gen', 'chat'] as const) {
    const c = aiConfig(purpose);
    if ((c.provider === 'openai' || c.provider === 'gemini') && c.key.trim()) {
      return {
        provider: c.provider,
        key: c.key.trim(),
        baseUrl: c.baseUrl,
      };
    }
  }
  return null;
}

export function resolveAiVoice(provider: 'openai' | 'gemini', configured?: string): string {
  const list = provider === 'openai' ? OPENAI_TTS_VOICES : GEMINI_TTS_VOICES;
  if (configured && list.some((v) => v.id === configured)) return configured;
  return list[0].id;
}

export function aiTtsModeOf(settings: Settings): 'off' | 'languages' | 'always' {
  return settings.speechAiMode ?? 'languages';
}

export function shouldUseAiTts(lang: SpeechLang, explicitLang: boolean): boolean {
  const info = detectAiTtsProvider();
  if (!info) return false;
  const mode = aiTtsModeOf(getState().data.settings);
  if (mode === 'off') return false;
  if (mode === 'always') return true;
  // 'languages' mode: use Studio TTS automatically whenever learning or speaking non-German text
  return lang !== 'de' || (explicitLang && lang !== 'de');
}

// ---------- persistent IndexedDB + in-memory ObjectURL cache ----------
const IDB_NAME = 'merkora-tts-audio-v1';
const IDB_STORE = 'clips';
const MAX_IDB_ENTRIES = 150;
const MAX_URL_ENTRIES = 80;

type CachedClip = {
  key: string;
  blob: Blob;
  at: number;
};

const memUrlCache = new Map<string, string>();
const inflightAi = new Map<string, Promise<{ url: string; appliedNativeSpeed: boolean }>>();

function rememberMemUrl(key: string, blob: Blob): string {
  const existing = memUrlCache.get(key);
  if (existing) return existing;
  if (memUrlCache.size >= MAX_URL_ENTRIES) {
    const oldest = memUrlCache.keys().next().value;
    if (oldest) {
      URL.revokeObjectURL(memUrlCache.get(oldest)!);
      memUrlCache.delete(oldest);
    }
  }
  const url = URL.createObjectURL(blob);
  memUrlCache.set(key, url);
  return url;
}

function openAudioDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readIdbClip(key: string): Promise<Blob | null> {
  const db = await openAudioDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => {
        const row = req.result as CachedClip | undefined;
        resolve(row?.blob ?? null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeIdbClip(key: string, blob: Blob): Promise<void> {
  const db = await openAudioDb();
  if (!db) return;
  try {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    store.put({ key, blob, at: Date.now() } satisfies CachedClip);
    const countReq = store.count();
    countReq.onsuccess = () => {
      if (countReq.result <= MAX_IDB_ENTRIES) return;
      const allReq = store.getAll();
      allReq.onsuccess = () => {
        const rows = (allReq.result as CachedClip[]).sort((a, b) => a.at - b.at);
        const drop = rows.length - MAX_IDB_ENTRIES + 20;
        for (let i = 0; i < drop; i++) {
          store.delete(rows[i].key);
        }
      };
    };
  } catch {
    /* ignore quota/IDB errors */
  }
}

export async function clearAiTtsCache(): Promise<void> {
  for (const url of memUrlCache.values()) URL.revokeObjectURL(url);
  memUrlCache.clear();
  inflightAi.clear();
  const db = await openAudioDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

const LANG_NAME_EN: Record<SpeechLang, string> = {
  de: 'clear standard German (de-DE)',
  en: 'clear natural English',
  fr: 'natural Parisian French (fr-FR)',
  es: 'authentic European Spanish (es-ES)',
  it: 'natural standard Italian (it-IT)',
  pt: 'natural European Portuguese (pt-PT)',
  nl: 'natural standard Dutch (nl-NL)',
  sv: 'natural standard Swedish (sv-SE)',
  no: 'natural Norwegian Bokmål (nb-NO)',
  da: 'natural standard Danish (da-DK)',
  pl: 'natural standard Polish (pl-PL)',
  cs: 'natural standard Czech (cs-CZ)',
  tr: 'natural standard Turkish (tr-TR)',
  ru: 'natural standard Russian (ru-RU)',
  ja: 'natural standard Japanese (ja-JP)',
  ko: 'natural standard Korean (ko-KR)',
  zh: 'natural Mandarin Chinese (zh-CN)',
  ar: 'clear Modern Standard Arabic (ar-SA)',
  el: 'natural Modern Greek (el-GR)',
  fi: 'natural standard Finnish (fi-FI)',
  hu: 'natural standard Hungarian (hu-HU)',
  ro: 'natural standard Romanian (ro-RO)',
  la: 'clear classical Latin',
};

function openAiInstructions(lang: SpeechLang, rate: number): string {
  const slow = rate <= 0.84 ? ' Speak slowly, calmly, and articulate every syllable clearly for a beginner learner.' : '';
  return `Speak in ${LANG_NAME_EN[lang]} with natural native intonation and crisp pronunciation.${slow}`;
}

async function fetchOpenAiAudio(
  info: AiTtsProviderInfo,
  text: string,
  lang: SpeechLang,
  rate: number,
  voice: string,
  signal?: AbortSignal,
): Promise<Blob> {
  const speed = Math.max(0.5, Math.min(2, Number(rate.toFixed(2))));
  const post = (body: Record<string, unknown>) =>
    netFetch(`${info.baseUrl}/audio/speech`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${info.key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal,
    });

  let res = await post({
    model: 'gpt-4o-mini-tts',
    input: text,
    voice,
    response_format: 'mp3',
    speed,
    instructions: openAiInstructions(lang, rate),
  });

  if (!res.ok && (res.status === 400 || res.status === 404)) {
    const legacyVoice = ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'].includes(voice) ? voice : 'nova';
    res = await post({
      model: 'tts-1',
      input: text,
      voice: legacyVoice,
      response_format: 'mp3',
      speed,
    });
  }

  if (!res.ok) {
    throw new Error(`OpenAI TTS ${res.status}`);
  }
  const ab = await res.arrayBuffer();
  return new Blob([ab], { type: 'audio/mpeg' });
}

async function fetchGeminiAudio(
  info: AiTtsProviderInfo,
  text: string,
  lang: SpeechLang,
  rate: number,
  voiceName: string,
  signal?: AbortSignal,
): Promise<Blob> {
  const pace = rate <= 0.84 ? 'slowly and very clearly' : 'naturally and clearly';
  const prompt = `Read ONLY the following phrase aloud ${pace} in ${LANG_NAME_EN[lang]}. Do not add any commentary or translation:\n\n${text}`;
  const res = await netFetch(`${info.baseUrl}/models/gemini-2.5-flash-preview-tts:generateContent`, {
    method: 'POST',
    headers: {
      'x-goog-api-key': info.key,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    }),
    signal,
  });

  if (!res.ok) {
    throw new Error(`Gemini TTS ${res.status}`);
  }
  const json = (await res.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          inlineData?: { mimeType?: string; data?: string };
        }>;
      };
    }>;
  };
  const inline = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
  if (!inline?.data) throw new Error('Gemini TTS returned no audio');

  const rawBytes = base64ToBytes(inline.data);
  const mime = (inline.mimeType || '').toLowerCase();
  if (mime.includes('wav') || (rawBytes.length > 4 && rawBytes[0] === 0x52 && rawBytes[1] === 0x49)) {
    return new Blob([rawBytes as BlobPart], { type: 'audio/wav' });
  }
  const rateMatch = /rate=(\d+)/i.exec(mime);
  const sampleRate = rateMatch ? Math.max(8000, Math.min(48000, Number(rateMatch[1]))) : 24000;
  const wav = pcm16ToWavBytes(rawBytes, sampleRate, 1);
  return new Blob([wav as BlobPart], { type: 'audio/wav' });
}

/**
 * Synthesizes `text` via the configured Studio AI TTS provider (OpenAI or Gemini),
 * returning an ObjectURL backed by a persistent IndexedDB cache.
 */
export async function synthesizeAiSpeechUrl(
  text: string,
  lang: SpeechLang,
  rate: number,
  signal?: AbortSignal,
): Promise<{ url: string; appliedNativeSpeed: boolean }> {
  const info = detectAiTtsProvider();
  if (!info) throw new Error('Kein OpenAI- oder Gemini-Key für KI-Stimme vorhanden.');

  const settings = getState().data.settings;
  const voice = resolveAiVoice(info.provider, settings.speechAiVoice);
  const rateBucket = rate <= 0.84 ? 'slow' : rate >= 1.15 ? 'fast' : 'norm';
  const appliedNativeSpeed = info.provider === 'openai';
  const cacheKey = `${info.provider}|${voice}|${lang}|${appliedNativeSpeed ? Number(rate.toFixed(2)) : rateBucket}|${text.trim()}`;

  const memHit = memUrlCache.get(cacheKey);
  if (memHit) return { url: memHit, appliedNativeSpeed };

  const idbHit = await readIdbClip(cacheKey);
  if (idbHit) {
    return { url: rememberMemUrl(cacheKey, idbHit), appliedNativeSpeed };
  }

  if (signal?.aborted) throw new DOMException('Abgebrochen', 'AbortError');
  const existing = inflightAi.get(cacheKey);
  if (existing) return existing;

  const job = (async () => {
    const blob =
      info.provider === 'openai'
        ? await fetchOpenAiAudio(info, text.trim(), lang, rate, voice, signal)
        : await fetchGeminiAudio(info, text.trim(), lang, rate, voice, signal);
    void writeIdbClip(cacheKey, blob);
    return { url: rememberMemUrl(cacheKey, blob), appliedNativeSpeed };
  })().finally(() => {
    inflightAi.delete(cacheKey);
  });

  inflightAi.set(cacheKey, job);
  return job;
}
