import type { MouseEvent as ReactMouseEvent } from 'react';

export type BurstKind = 'sparks' | 'bubbles' | 'combo';

export type BurstOrigin =
  | { x: number; y: number }
  | MouseEvent
  | ReactMouseEvent<Element>
  | HTMLElement
  | Element
  | null
  | undefined;

export type BurstParticle = {
  id: number;
  dx: number;
  dy: number;
  rot: number;
  size: number;
  color: string;
  shape: 'star' | 'dot' | 'bubble';
  delay: number;
  dur: number;
};

export type BurstEvent = {
  id: number;
  x: number;
  y: number;
  kind: BurstKind;
  particles: BurstParticle[];
};

const listeners = new Set<(b: BurstEvent) => void>();
const BURST_COOLDOWN_MS = 350;
let nextBurstId = 1;
let lastBurstAt = 0;

const PALETTES: Record<BurstKind, string[]> = {
  sparks: ['var(--accent, #0ea5a4)', '#f59e0b', '#38bdf8', '#fbbf24'],
  bubbles: ['#38bdf8', '#7dd3fc', '#bae6fd', 'var(--accent, #0ea5a4)'],
  combo: ['#f59e0b', '#fbbf24', 'var(--accent, #0ea5a4)', '#38bdf8', '#f472b6'],
};

export function canPlayfulMotion(): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const root = document.documentElement;
  if (root.dataset.experience !== 'playful') return false;
  if (root.classList.contains('no-anim')) return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  return true;
}

function resolveOrigin(origin: BurstOrigin): { x: number; y: number } {
  const fallback = {
    x: typeof window !== 'undefined' ? Math.round(window.innerWidth * 0.5) : 0,
    y: typeof window !== 'undefined' ? Math.round(window.innerHeight * 0.32) : 0,
  };
  if (!origin) return fallback;
  if ('x' in origin && 'y' in origin && typeof origin.x === 'number' && typeof origin.y === 'number') {
    return { x: origin.x, y: origin.y };
  }
  if ('clientX' in origin && 'clientY' in origin) {
    if (origin.clientX === 0 && origin.clientY === 0 && 'currentTarget' in origin && origin.currentTarget instanceof Element) {
      const r = origin.currentTarget.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    return { x: origin.clientX, y: origin.clientY };
  }
  if (typeof Element !== 'undefined' && origin instanceof Element) {
    const r = origin.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return fallback;
}

/**
 * Emits a subtle milestone particle burst (6–10 particles, 450–600ms).
 * Strictly gated behind `canPlayfulMotion()` with a 350ms safety cooldown against spam.
 */
export function emitBurst(origin: BurstOrigin, kind: BurstKind = 'sparks'): void {
  if (!canPlayfulMotion() || listeners.size === 0) return;
  const now = Date.now();
  if (now - lastBurstAt < BURST_COOLDOWN_MS) return;
  lastBurstAt = now;

  const { x, y } = resolveOrigin(origin);
  const count = kind === 'combo' ? 10 : kind === 'bubbles' ? 8 : 7;
  const colors = PALETTES[kind];
  const particles: BurstParticle[] = Array.from({ length: count }, (_, i) => {
    const baseAngle =
      kind === 'bubbles'
        ? -Math.PI / 2 + ((i / (count - 1)) - 0.5) * 1.45
        : (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const dist = kind === 'combo' ? 36 + Math.random() * 34 : 26 + Math.random() * 28;
    const shape: BurstParticle['shape'] =
      kind === 'bubbles'
        ? i % 4 === 0
          ? 'dot'
          : 'bubble'
        : kind === 'combo'
          ? i % 3 === 0
            ? 'star'
            : i % 3 === 1
              ? 'dot'
              : 'bubble'
          : i % 2 === 0
            ? 'star'
            : 'dot';
    return {
      id: i,
      dx: Math.round(Math.cos(baseAngle) * dist),
      dy: Math.round(Math.sin(baseAngle) * dist - (kind === 'bubbles' ? 14 : 6)),
      rot: Math.round((Math.random() - 0.5) * 280),
      size: shape === 'star' ? 9 + Math.round(Math.random() * 4) : 6 + Math.round(Math.random() * 4),
      color: colors[i % colors.length],
      shape,
      delay: Math.round(Math.random() * 55),
      dur: 450 + Math.round(Math.random() * 150),
    };
  });

  const event: BurstEvent = { id: nextBurstId++, x, y, kind, particles };
  listeners.forEach((fn) => fn(event));
}

export function subscribeBursts(fn: (b: BurstEvent) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
