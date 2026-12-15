import { useEffect, useState, type CSSProperties } from 'react';
import { subscribeBursts, type BurstEvent } from '../lib/sparks';

const MAX_ACTIVE_BURSTS = 4;
const BURST_TTL_MS = 780;

/**
 * Global zero-idle-cost micro-particle overlay (stars, dots & ocean bubbles).
 * Renders nothing unless a burst is actively flying; strictly playful-only.
 */
export function SparkLayer() {
  const [bursts, setBursts] = useState<BurstEvent[]>([]);

  useEffect(() => {
    const timers = new Map<number, number>();
    const unsub = subscribeBursts((b) => {
      setBursts((prev) => [...prev.slice(-(MAX_ACTIVE_BURSTS - 1)), b]);
      const t = window.setTimeout(() => {
        timers.delete(b.id);
        setBursts((prev) => prev.filter((item) => item.id !== b.id));
      }, BURST_TTL_MS);
      timers.set(b.id, t);
    });
    return () => {
      unsub();
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);

  if (!bursts.length) return null;

  return (
    <div className="spark-layer" aria-hidden="true">
      {bursts.map((b) => (
        <span key={b.id} className={`spark-burst k-${b.kind}`} style={{ left: b.x, top: b.y }}>
          {b.particles.map((p) => (
            <span
              key={p.id}
              className={`spark-p s-${p.shape}`}
              style={
                {
                  width: p.size,
                  height: p.size,
                  color: p.color,
                  '--dx': `${p.dx}px`,
                  '--dy': `${p.dy}px`,
                  '--rot': `${p.rot}deg`,
                  animationDelay: `${p.delay}ms`,
                  animationDuration: `${p.dur}ms`,
                } as CSSProperties
              }
            >
              {p.shape === 'star' ? (
                <svg viewBox="0 0 16 16" width={p.size} height={p.size}>
                  <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill="currentColor" />
                </svg>
              ) : null}
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}
