/**
 * Isolated State Store for Clavea Studio (`localStorage`: `clavea.v1`).
 * Completely separate from Merkora's `merkora.v1` store, XP, cards, or skills.
 */
import { useEffect, useState } from 'react';
import type { NotationStyle, ProgChord, ScaleMode, VoicingStyle } from './musicTheory';

export type StudioVoice = 'grand' | 'felt' | 'rhodes' | 'synth' | 'pad';
export type KeyCount = 25 | 49 | 61 | 88;
export type KeyLabelMode = 'all' | 'c' | 'degrees' | 'none';
export type VelocityCurve = 'linear' | 'soft' | 'hard' | 'fixed';

export type SavedProgression = {
  id: string;
  name: string;
  keyRoot: number;
  keyMode: ScaleMode;
  bpm: number;
  voicing: VoicingStyle;
  chords: ProgChord[];
};

export type MetronomeTimeSig = '4/4' | '3/4' | '6/8';
export type MetronomeSubdiv = 1 | 2 | 3;

export type NoteStatEntry = { ok: number; miss: number };

export type PracticeLog = {
  lastDate: string;
  streakDays: number;
  totalMinutes: number;
};

export type ClaveaSettings = {
  notation: NotationStyle;
  keyCount: KeyCount;
  labelMode: KeyLabelMode;
  instrument: StudioVoice;
  volume: number; // 0..1
  reverbMix: number; // 0..0.85
  localAudio: boolean; // turn off when digital piano speakers handle audio
  velocityCurve: VelocityCurve;
  splitMidi: number; // default 60 (C4)
  transpose: number; // -12..+12
  metronomeBpm: number;
  metronomeTimeSig: MetronomeTimeSig;
  metronomeSubdiv?: MetronomeSubdiv;
  selectedMidiId: string;
  keyboardCollapsed: boolean;
  handsFree: boolean;
};

export type ClaveaState = {
  settings: ClaveaSettings;
  lessonStars: Record<string, number>; // lessonId -> 1..3
  synthStars: Record<string, number>; // synth lessonId -> 1..3
  djStars: Record<string, number>; // dj lessonId -> 1..3
  songBestPct: Record<string, number>; // songId -> 0..100
  savedProgressions: SavedProgression[];
  noteStats: Record<number, NoteStatEntry>;
  practiceLog: PracticeLog;
};

const STORAGE_KEY = 'clavea.v1';

const DEFAULT_STATE: ClaveaState = {
  settings: {
    notation: 'int',
    keyCount: 61,
    labelMode: 'all',
    instrument: 'grand',
    volume: 0.85,
    reverbMix: 0.22,
    localAudio: true,
    velocityCurve: 'linear',
    splitMidi: 60,
    transpose: 0,
    metronomeBpm: 100,
    metronomeTimeSig: '4/4',
    metronomeSubdiv: 1,
    selectedMidiId: '',
    keyboardCollapsed: false,
    handsFree: true,
  },
  lessonStars: {},
  synthStars: {},
  djStars: {},
  songBestPct: {},
  savedProgressions: [],
  noteStats: {},
  practiceLog: { lastDate: '', streakDays: 0, totalMinutes: 0 },
};

const listeners = new Set<() => void>();
let memState: ClaveaState = readInitial();

function readInitial(): ClaveaState {
  try {
    if (typeof localStorage === 'undefined') return structuredClone(DEFAULT_STATE);
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_STATE);
    return {
      settings: { ...DEFAULT_STATE.settings, ...(raw.settings ?? {}) },
      lessonStars: { ...(raw.lessonStars ?? {}) },
      synthStars: { ...(raw.synthStars ?? {}) },
      djStars: { ...(raw.djStars ?? {}) },
      songBestPct: { ...(raw.songBestPct ?? {}) },
      savedProgressions: Array.isArray(raw.savedProgressions) ? raw.savedProgressions : [],
      noteStats: raw.noteStats && typeof raw.noteStats === 'object' ? { ...raw.noteStats } : {},
      practiceLog:
        raw.practiceLog && typeof raw.practiceLog === 'object'
          ? { ...DEFAULT_STATE.practiceLog, ...raw.practiceLog }
          : { ...DEFAULT_STATE.practiceLog },
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function commit(next: ClaveaState) {
  memState = next;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    /* ignore */
  }
  for (const fn of listeners) fn();
}

export function getClaveaState(): ClaveaState {
  return memState;
}

export function updateClaveaSettings(patch: Partial<ClaveaSettings>) {
  commit({
    ...memState,
    settings: { ...memState.settings, ...patch },
  });
}

export function recordLessonStars(lessonId: string, stars: number) {
  const prev = memState.lessonStars[lessonId] ?? 0;
  if (stars <= prev) return;
  commit({
    ...memState,
    lessonStars: { ...memState.lessonStars, [lessonId]: Math.max(1, Math.min(3, stars)) },
  });
}

export function recordSynthLessonStars(lessonId: string, stars: number) {
  const prev = memState.synthStars[lessonId] ?? 0;
  if (stars <= prev) return;
  commit({
    ...memState,
    synthStars: { ...memState.synthStars, [lessonId]: Math.max(1, Math.min(3, stars)) },
  });
}

export function recordDjLessonStars(lessonId: string, stars: number) {
  const prev = memState.djStars[lessonId] ?? 0;
  if (stars <= prev) return;
  commit({
    ...memState,
    djStars: { ...memState.djStars, [lessonId]: Math.max(1, Math.min(3, stars)) },
  });
}

export function recordSongBest(songId: string, pct: number) {
  const prev = memState.songBestPct[songId] ?? 0;
  const rounded = Math.round(Math.max(0, Math.min(100, pct)));
  if (rounded <= prev) return;
  commit({
    ...memState,
    songBestPct: { ...memState.songBestPct, [songId]: rounded },
  });
}

export function saveProducerProgression(prog: SavedProgression) {
  const rest = memState.savedProgressions.filter((p) => p.id !== prog.id);
  commit({
    ...memState,
    savedProgressions: [prog, ...rest].slice(0, 20),
  });
}

export function deleteProducerProgression(id: string) {
  commit({
    ...memState,
    savedProgressions: memState.savedProgressions.filter((p) => p.id !== id),
  });
}

export function recordNoteAttempt(midi: number, ok: boolean) {
  if (midi < 21 || midi > 108) return;
  const cur = memState.noteStats[midi] ?? { ok: 0, miss: 0 };
  commit({
    ...memState,
    noteStats: {
      ...memState.noteStats,
      [midi]: {
        ok: cur.ok + (ok ? 1 : 0),
        miss: cur.miss + (ok ? 0 : 1),
      },
    },
  });
}

export function resetNoteStats() {
  commit({
    ...memState,
    noteStats: {},
  });
}

function localDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function recordPracticeMinute() {
  const today = localDateKey();
  const prev = memState.practiceLog;
  let streakDays = prev.streakDays;
  if (prev.lastDate !== today) {
    if (prev.lastDate) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      streakDays = prev.lastDate === localDateKey(yesterday) ? prev.streakDays + 1 : 1;
    } else {
      streakDays = 1;
    }
  }
  commit({
    ...memState,
    practiceLog: {
      lastDate: today,
      streakDays,
      totalMinutes: prev.totalMinutes + 1,
    },
  });
}

export function getWeakMidis(
  noteStats: Record<number, NoteStatEntry>,
  limit = 6,
): Array<{ midi: number; ok: number; miss: number; acc: number }> {
  const entries = Object.entries(noteStats)
    .map(([k, st]) => {
      const midi = Number(k);
      const total = st.ok + st.miss;
      const acc = total > 0 ? st.ok / total : 1;
      return { midi, ok: st.ok, miss: st.miss, acc };
    })
    .filter((x) => Number.isFinite(x.midi) && x.miss > 0);

  entries.sort((a, b) => a.acc - b.acc || b.miss - a.miss || a.midi - b.midi);
  return entries.slice(0, Math.max(1, limit));
}

export function useClaveaStore(): ClaveaState {
  const [st, setSt] = useState<ClaveaState>(memState);
  useEffect(() => {
    setSt(memState);
    const fn = () => setSt(memState);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return st;
}
