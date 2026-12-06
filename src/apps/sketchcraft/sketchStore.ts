// Isolated state store for Sketchcraft Studio (`localStorage`: `sketchcraft.v1`).
// Completely separate from Merkora's `merkora.v1` store, XP, cards, or skills.
import { useEffect, useState } from 'react';
import type { BrushTool } from './strokeMath';

export type SymmetryAxis = 'none' | 'vertical' | 'horizontal';

export type SketchSettings = {
  tool: BrushTool;
  size: number;
  opacity: number;
  color: string;
  stabilizer: number;
  handsFree: boolean;
  showGhost: boolean;
  grayscaleCheck: boolean;
  symmetryAxis: SymmetryAxis;
};

export type SketchGalleryItem = {
  id: string;
  title: string;
  createdAt: string;
  dataUrl: string;
};

export type SketchState = {
  settings: SketchSettings;
  lessonStars: Record<string, number>;
  skillScores: {
    line: number[];
    ellipse: number[];
    perspective: number[];
    symmetry: number[];
  };
  practiceLog: {
    lastDate: string;
    streakDays: number;
    totalStrokes: number;
  };
  gallery: SketchGalleryItem[];
};

const STORAGE_KEY = 'sketchcraft.v1';

const DEFAULT_STATE: SketchState = {
  settings: {
    tool: 'pencil',
    size: 4,
    opacity: 0.9,
    color: '#f8fafc',
    stabilizer: 0.35,
    handsFree: true,
    showGhost: true,
    grayscaleCheck: false,
    symmetryAxis: 'none',
  },
  lessonStars: {},
  skillScores: { line: [], ellipse: [], perspective: [], symmetry: [] },
  practiceLog: { lastDate: '', streakDays: 0, totalStrokes: 0 },
  gallery: [],
};

const listeners = new Set<() => void>();
let memState: SketchState = readInitial();

function readInitial(): SketchState {
  try {
    if (typeof localStorage === 'undefined') return structuredClone(DEFAULT_STATE);
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_STATE);
    return {
      settings: { ...DEFAULT_STATE.settings, ...(raw.settings ?? {}) },
      lessonStars: { ...(raw.lessonStars ?? {}) },
      skillScores: {
        line: Array.isArray(raw.skillScores?.line) ? raw.skillScores.line : [],
        ellipse: Array.isArray(raw.skillScores?.ellipse) ? raw.skillScores.ellipse : [],
        perspective: Array.isArray(raw.skillScores?.perspective) ? raw.skillScores.perspective : [],
        symmetry: Array.isArray(raw.skillScores?.symmetry) ? raw.skillScores.symmetry : [],
      },
      practiceLog: { ...DEFAULT_STATE.practiceLog, ...(raw.practiceLog ?? {}) },
      gallery: Array.isArray(raw.gallery) ? raw.gallery : [],
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function commit(next: SketchState) {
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

function localDateKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function updateSketchSettings(patch: Partial<SketchSettings>) {
  commit({
    ...memState,
    settings: { ...memState.settings, ...patch },
  });
}

export function recordSketchLessonStars(lessonId: string, stars: number) {
  const prev = memState.lessonStars[lessonId] ?? 0;
  if (stars <= prev) return;
  commit({
    ...memState,
    lessonStars: { ...memState.lessonStars, [lessonId]: Math.max(1, Math.min(3, stars)) },
  });
}

export function recordSkillScore(
  kind: 'line' | 'ellipse' | 'perspective' | 'symmetry',
  score: number,
) {
  const today = localDateKey();
  const prevLog = memState.practiceLog;
  let streakDays = prevLog.streakDays;
  if (prevLog.lastDate !== today) {
    if (prevLog.lastDate) {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      streakDays = prevLog.lastDate === localDateKey(y) ? prevLog.streakDays + 1 : 1;
    } else {
      streakDays = 1;
    }
  }
  const list = [...memState.skillScores[kind], Math.round(score)].slice(-20);
  commit({
    ...memState,
    skillScores: { ...memState.skillScores, [kind]: list },
    practiceLog: {
      lastDate: today,
      streakDays,
      totalStrokes: prevLog.totalStrokes + 1,
    },
  });
}

export function saveGallerySketch(title: string, dataUrl: string) {
  const item: SketchGalleryItem = {
    id: `sk-${Date.now()}`,
    title: title.trim() || 'Skizze',
    createdAt: localDateKey(),
    dataUrl,
  };
  commit({
    ...memState,
    gallery: [item, ...memState.gallery].slice(0, 12),
  });
}

export function deleteGallerySketch(id: string) {
  commit({
    ...memState,
    gallery: memState.gallery.filter((g) => g.id !== id),
  });
}

export function useSketchStore(): SketchState {
  const [st, setSt] = useState<SketchState>(memState);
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
