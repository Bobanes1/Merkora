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

export function canPlayfulMotion(): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const root = document.documentElement;
  if (root.dataset.experience !== 'playful') return false;
  if (root.classList.contains('no-anim')) return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  return true;
}

/** No-op: click particle/bubble bursts disabled per UX preference. */
export function emitBurst(_origin: BurstOrigin, _kind: BurstKind = 'sparks'): void {
  return;
}

export function subscribeBursts(fn: (b: BurstEvent) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
