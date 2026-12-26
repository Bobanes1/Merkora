/**
 * „Liebes Zukunfts-Ich“ Voice Time Capsules & Exam-Eve Mixtape:
 * - Stores 15-second personal "Aha!" audio memos per flashcard in IndexedDB (`mediaPutMany` + durable `kvSet` backup)
 *   and a lightweight metadata index in `localStorage['merkora.voiceCapsules.v1']`.
 * - Unlocks automatically when FSRS recall probability R(t) drops below `unlockR` (default 0.65)
 *   or an exam for that deck is within 48 hours (or when manually played).
 * - Stitches all deck capsules into one seamless downloadable Exam-Eve WAV Mixtape via `concatWavPcm`.
 */
import { kvDel, kvGet, kvSet, mediaDeleteMany, mediaGet, mediaPutMany, type MediaRecord } from './db';
import { cardFrontText } from './content';
import { cardRetrievability } from './interference';
import { concatWavPcm, encodeWavPcm16, generateChimeWav } from './podcast';
import type { Card } from './store';

export const VOICE_CAPSULE_STORAGE_KEY = 'merkora.voiceCapsules.v1';
export const VOICE_CAPSULE_MAX_SEC = 15;
export const VOICE_CAPSULE_DEFAULT_UNLOCK_R = 0.65;
export const EXAM_EVE_WINDOW_MS = 48 * 60 * 60 * 1000;

export type VoiceCapsuleMeta = {
  cardId: string;
  deckId: string;
  mediaId: string;
  createdAt: number;
  durationSec: number;
  note?: string;
  unlockR: number;
};

export type ExamEveMixtapeTrack = {
  cardId: string;
  deckId: string;
  label: string;
  startSec: number;
  durationSec: number;
  createdAt: number;
  note?: string;
};

export type ExamEveMixtape = {
  url: string;
  blob: Blob;
  totalDurationSec: number;
  tracks: ExamEveMixtapeTrack[];
  revoke: () => void;
};

type CapsuleIndex = Record<string, VoiceCapsuleMeta>;

const listeners = new Set<() => void>();
const KV_PREFIX = 'voiceCapsule:';

function notifyCapsuleChange() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* ignore listener errors */
    }
  });
}

export function subscribeVoiceCapsules(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Loads all voice capsule metadata entries indexed by `cardId`. */
export function loadVoiceCapsules(): CapsuleIndex {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(VOICE_CAPSULE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: CapsuleIndex = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (!v || typeof v !== 'object') continue;
      const o = v as Partial<VoiceCapsuleMeta>;
      if (
        typeof o.cardId === 'string' &&
        typeof o.deckId === 'string' &&
        typeof o.mediaId === 'string' &&
        typeof o.createdAt === 'number' &&
        typeof o.durationSec === 'number'
      ) {
        out[k] = {
          cardId: o.cardId,
          deckId: o.deckId,
          mediaId: o.mediaId,
          createdAt: o.createdAt,
          durationSec: Math.max(0.5, Math.min(VOICE_CAPSULE_MAX_SEC, o.durationSec)),
          ...(typeof o.note === 'string' && o.note.trim() ? { note: o.note.trim() } : {}),
          unlockR: typeof o.unlockR === 'number' && o.unlockR > 0 && o.unlockR <= 1 ? o.unlockR : VOICE_CAPSULE_DEFAULT_UNLOCK_R,
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}

function persistVoiceCapsules(index: CapsuleIndex): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (Object.keys(index).length === 0) localStorage.removeItem(VOICE_CAPSULE_STORAGE_KEY);
    else localStorage.setItem(VOICE_CAPSULE_STORAGE_KEY, JSON.stringify(index));
  } catch {
    /* ignore storage quota errors */
  }
  notifyCapsuleChange();
}

export function getVoiceCapsule(cardId: string): VoiceCapsuleMeta | null {
  return loadVoiceCapsules()[cardId] ?? null;
}

export function listDeckVoiceCapsules(deckId: string): VoiceCapsuleMeta[] {
  return Object.values(loadVoiceCapsules())
    .filter((c) => c.deckId === deckId)
    .sort((a, b) => a.createdAt - b.createdAt);
}

export function listDecksVoiceCapsules(deckIds: string[]): VoiceCapsuleMeta[] {
  const set = new Set(deckIds);
  return Object.values(loadVoiceCapsules())
    .filter((c) => set.has(c.deckId))
    .sort((a, b) => a.createdAt - b.createdAt);
}

/**
 * Pure trigger check: returns `true` when FSRS recall probability drops below `capsule.unlockR` (default 0.65),
 * OR an upcoming exam for that deck is within 48 hours (`<= 48h`), OR the user manually taps "Anhören".
 */
export function shouldUnlockCapsule(
  capsule: Pick<VoiceCapsuleMeta, 'unlockR'>,
  card: Card,
  upcomingExamMs?: number,
  now = Date.now(),
  manual = false,
): boolean {
  if (manual) return true;
  if (upcomingExamMs !== undefined && Number.isFinite(upcomingExamMs) && upcomingExamMs >= now && upcomingExamMs - now <= EXAM_EVE_WINDOW_MS) {
    return true;
  }
  const threshold =
    typeof capsule.unlockR === 'number' && capsule.unlockR > 0 && capsule.unlockR <= 1
      ? capsule.unlockR
      : VOICE_CAPSULE_DEFAULT_UNLOCK_R;
  return cardRetrievability(card, now) < threshold;
}

export function capsuleUnlockReason(
  capsule: Pick<VoiceCapsuleMeta, 'unlockR'>,
  card: Card,
  upcomingExamMs?: number,
  now = Date.now(),
): 'exam' | 'fading' | 'locked' {
  if (upcomingExamMs !== undefined && Number.isFinite(upcomingExamMs) && upcomingExamMs >= now && upcomingExamMs - now <= EXAM_EVE_WINDOW_MS) {
    return 'exam';
  }
  const threshold =
    typeof capsule.unlockR === 'number' && capsule.unlockR > 0 && capsule.unlockR <= 1
      ? capsule.unlockR
      : VOICE_CAPSULE_DEFAULT_UNLOCK_R;
  if (cardRetrievability(card, now) < threshold) return 'fading';
  return 'locked';
}

/** True when this browser/WebView supports microphone voice capsule recording. */
export function canRecordVoiceCapsule(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.mediaDevices?.getUserMedia === 'function' &&
    typeof MediaRecorder !== 'undefined'
  );
}

/** Picks the best supported audio MIME type for compact 15-second voice memos. */
export function pickCapsuleMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return '';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) ?? '';
}

/** Saves (or replaces) a 15-second voice capsule for `cardId` in IndexedDB and updates the metadata index. */
export async function saveVoiceCapsule(input: {
  cardId: string;
  deckId: string;
  blob: Blob;
  durationSec: number;
  note?: string;
  unlockR?: number;
}): Promise<VoiceCapsuleMeta> {
  const index = loadVoiceCapsules();
  const prev = index[input.cardId];
  const createdAt = Date.now();
  const mediaId = `vc_${input.cardId}_${createdAt}`;
  const mime = input.blob.type || 'audio/webm';
  const ext = mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : mime.includes('wav') ? 'wav' : 'webm';
  const rec: MediaRecord = { blob: input.blob, name: `${mediaId}.${ext}`, type: mime };

  // Store in media store AND mirror in kv store so startup media garbage collection cannot orphan-purge capsules
  await mediaPutMany([{ id: mediaId, rec }]);
  try {
    await kvSet(`${KV_PREFIX}${mediaId}`, rec);
  } catch {
    /* media store already holds the blob */
  }

  if (prev && prev.mediaId !== mediaId) {
    void mediaDeleteMany([prev.mediaId]).catch(() => undefined);
    void kvDel(`${KV_PREFIX}${prev.mediaId}`).catch(() => undefined);
  }

  const meta: VoiceCapsuleMeta = {
    cardId: input.cardId,
    deckId: input.deckId,
    mediaId,
    createdAt,
    durationSec: Math.max(0.5, Math.min(VOICE_CAPSULE_MAX_SEC, Math.round(input.durationSec * 10) / 10)),
    ...(input.note?.trim() ? { note: input.note.trim() } : {}),
    unlockR: input.unlockR ?? VOICE_CAPSULE_DEFAULT_UNLOCK_R,
  };
  index[input.cardId] = meta;
  persistVoiceCapsules(index);
  return meta;
}

/** Retrieves the stored audio Blob for a capsule (checking both media store and durable kv mirror). */
export async function getVoiceCapsuleBlob(meta: Pick<VoiceCapsuleMeta, 'mediaId'>): Promise<Blob | null> {
  try {
    const rec = await mediaGet(meta.mediaId);
    if (rec?.blob) return rec.blob;
  } catch {
    /* fall through to kv mirror */
  }
  try {
    const backup = await kvGet<MediaRecord>(`${KV_PREFIX}${meta.mediaId}`);
    if (backup?.blob) {
      // Re-hydrate media store opportunistically
      void mediaPutMany([{ id: meta.mediaId, rec: backup }]).catch(() => undefined);
      return backup.blob;
    }
  } catch {
    /* ignore */
  }
  return null;
}

/** Deletes a saved voice capsule's audio and metadata entry. */
export async function deleteVoiceCapsule(cardId: string): Promise<void> {
  const index = loadVoiceCapsules();
  const existing = index[cardId];
  if (!existing) return;
  delete index[cardId];
  persistVoiceCapsules(index);
  await Promise.allSettled([mediaDeleteMany([existing.mediaId]), kvDel(`${KV_PREFIX}${existing.mediaId}`)]);
}

function audioBufferToMonoFloat32(buf: AudioBuffer): Float32Array {
  if (buf.numberOfChannels <= 1) return buf.getChannelData(0);
  const len = buf.length;
  const out = new Float32Array(len);
  const inv = 1 / buf.numberOfChannels;
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) out[i] += data[i] * inv;
  }
  return out;
}

function cleanTrackLabel(card: Card | undefined, fallbackId: string): string {
  if (!card) return `Karte ${fallbackId.slice(0, 6)}`;
  const raw = cardFrontText(card)
    .replace(/\{\{(?:c\d+::)?([^{}:]+?)(?:::[^{}]+?)?\}\}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (!raw) return `Karte ${fallbackId.slice(0, 6)}`;
  return raw.length > 72 ? `${raw.slice(0, 71).trimEnd()}…` : raw;
}

/**
 * Prüfungsabend-Mixtape Builder:
 * Decodes all saved voice capsules for `deckIds` into mono 16-bit PCM WAV buffers,
 * inserts a soft chime between clips via `concatWavPcm`, and produces ONE playable & downloadable
 * WAV mixtape (`Blob` URL + track list with exact start timestamps).
 */
export async function buildExamEveMixtape(deckIds: string[], cards: Card[]): Promise<ExamEveMixtape | null> {
  const capsules = listDecksVoiceCapsules(deckIds);
  if (!capsules.length) return null;

  const AudioCtx =
    typeof window !== 'undefined'
      ? window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined;
  if (!AudioCtx) throw new Error('Audio-Dekodierung wird in diesem Browser nicht unterstützt.');

  const cardMap = new Map(cards.map((c) => [c.id, c]));
  const ctx = new AudioCtx();
  const pauseMs = 340;
  const chimeMs = 300;

  try {
    const decoded: { cap: VoiceCapsuleMeta; wav: Uint8Array; durationSec: number; sampleRate: number }[] = [];
    for (const cap of capsules) {
      const blob = await getVoiceCapsuleBlob(cap);
      if (!blob) continue;
      try {
        const arr = await blob.arrayBuffer();
        const audioBuf = await ctx.decodeAudioData(arr.slice(0));
        const mono = audioBufferToMonoFloat32(audioBuf);
        const wav = encodeWavPcm16(mono, audioBuf.sampleRate);
        decoded.push({
          cap,
          wav,
          durationSec: audioBuf.duration || cap.durationSec,
          sampleRate: audioBuf.sampleRate,
        });
      } catch {
        /* skip unreadable clip rather than failing the whole mixtape */
      }
    }

    if (!decoded.length) return null;

    const targetRate = Math.max(...decoded.map((d) => d.sampleRate));
    const chimeWav = generateChimeWav(targetRate, chimeMs);
    const chimeSec = chimeMs / 1000;
    const pauseSec = pauseMs / 1000;

    const segments: Uint8Array[] = [];
    const tracks: ExamEveMixtapeTrack[] = [];
    let cursorSec = 0;

    for (let i = 0; i < decoded.length; i++) {
      const item = decoded[i];
      segments.push(chimeWav);
      cursorSec += chimeSec + pauseSec;
      tracks.push({
        cardId: item.cap.cardId,
        deckId: item.cap.deckId,
        label: cleanTrackLabel(cardMap.get(item.cap.cardId), item.cap.cardId),
        startSec: Math.round(cursorSec * 10) / 10,
        durationSec: Math.round(item.durationSec * 10) / 10,
        createdAt: item.cap.createdAt,
        ...(item.cap.note ? { note: item.cap.note } : {}),
      });
      segments.push(item.wav);
      cursorSec += item.durationSec + (i < decoded.length - 1 ? pauseSec : 0);
    }

    const merged = concatWavPcm(segments, pauseMs);
    if (!merged.byteLength) return null;
    const blob = new Blob([new Uint8Array(merged)], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    return {
      url,
      blob,
      totalDurationSec: Math.round(cursorSec * 10) / 10,
      tracks,
      revoke: () => URL.revokeObjectURL(url),
    };
  } finally {
    void ctx.close().catch(() => undefined);
  }
}
