import { useMemo, useState } from 'react';
import type { Candle } from '../../lib/marketFeed';
import type { PendingOrder } from '../../lib/tradingEngine';

type Props = {
  candles: Candle[];
  avgEntry?: number;
  pendingOrders?: PendingOrder[];
  showSma?: boolean;
  currency?: string;
};

const W = 720;
const H = 320;
const PAD_L = 12;
const PAD_R = 64;
const PAD_T = 16;
const VOL_H = 42;
const PAD_B = 22;
const PLOT_H = H - PAD_T - VOL_H - PAD_B;
const PLOT_W = W - PAD_L - PAD_R;

const fmtNum = (n: number) =>
  n >= 1000 ? n.toLocaleString('de-DE', { maximumFractionDigits: 0 }) : n.toFixed(2);

/** Crisp SVG OHLC candlestick chart with volume, optional SMA-20, entry & pending order levels. */
export function MerkoraCandleChart({
  candles,
  avgEntry,
  pendingOrders = [],
  showSma = true,
  currency = 'USD',
}: Props) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const visible = useMemo(() => candles.slice(-70), [candles]);

  const stats = useMemo(() => {
    if (!visible.length) return null;
    let min = Infinity;
    let max = -Infinity;
    let maxVol = 1;
    for (const c of visible) {
      if (c.low < min) min = c.low;
      if (c.high > max) max = c.high;
      if (c.volume > maxVol) maxVol = c.volume;
    }
    if (avgEntry && avgEntry > 0) {
      min = Math.min(min, avgEntry);
      max = Math.max(max, avgEntry);
    }
    for (const o of pendingOrders) {
      if (o.triggerPrice > 0) {
        min = Math.min(min, o.triggerPrice);
        max = Math.max(max, o.triggerPrice);
      }
    }
    const span = Math.max(0.01, max - min);
    min -= span * 0.08;
    max += span * 0.08;

    const smaPts: string[] = [];
    if (showSma) {
      for (let i = 0; i < visible.length; i++) {
        if (i < 9) continue;
        const win = visible.slice(Math.max(0, i - 19), i + 1);
        const avg = win.reduce((s, x) => s + x.close, 0) / win.length;
        const x = PAD_L + ((i + 0.5) / visible.length) * PLOT_W;
        const y = PAD_T + ((max - avg) / (max - min)) * PLOT_H;
        smaPts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
    }

    return { min, max, maxVol, smaPts: smaPts.join(' ') };
  }, [visible, avgEntry, pendingOrders, showSma]);

  if (!visible.length || !stats) {
    return (
      <div className="ts-chart-empty muted small">
        Noch keine Kerzendaten für dieses Symbol geladen.
      </div>
    );
  }

  const yOf = (price: number) => PAD_T + ((stats.max - price) / (stats.max - stats.min)) * PLOT_H;
  const stepX = PLOT_W / visible.length;
  const bodyW = Math.max(2.5, Math.min(10, stepX * 0.62));
  const active = hoverIdx !== null && visible[hoverIdx] ? visible[hoverIdx] : visible[visible.length - 1];
  const activeChg = active.open > 0 ? ((active.close - active.open) / active.open) * 100 : 0;

  const gridPrices = [0, 0.33, 0.67, 1].map((t) => stats.max - t * (stats.max - stats.min));

  return (
    <div className="ts-chart-wrap">
      <div className="ts-ohlc-bar">
        <span>
          O <b>{fmtNum(active.open)}</b>
        </span>
        <span>
          H <b>{fmtNum(active.high)}</b>
        </span>
        <span>
          T <b>{fmtNum(active.low)}</b>
        </span>
        <span>
          S <b>{fmtNum(active.close)}</b>
        </span>
        <span className={activeChg >= 0 ? 'ts-up' : 'ts-down'}>
          {activeChg >= 0 ? '+' : ''}
          {activeChg.toFixed(2)} %
        </span>
        <span className="muted">{new Date(active.time).toLocaleDateString('de-DE')}</span>
        <span className="muted ts-ohlc-cur">{currency}</span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="ts-chart-svg"
        role="img"
        aria-label="Kerzenchart mit Volumen und Ordermarken"
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * W - PAD_L;
          const idx = Math.max(0, Math.min(visible.length - 1, Math.floor(relX / stepX)));
          setHoverIdx(idx);
        }}
      >
        {gridPrices.map((gp, gi) => {
          const gy = yOf(gp);
          return (
            <g key={gi}>
              <line x1={PAD_L} y1={gy} x2={W - PAD_R} y2={gy} className="ts-grid-line" />
              <text x={W - PAD_R + 6} y={gy + 4} className="ts-axis-text">
                {fmtNum(gp)}
              </text>
            </g>
          );
        })}

        {/* Volume bars */}
        {visible.map((c, i) => {
          const x = PAD_L + (i + 0.5) * stepX;
          const vh = Math.max(2, (c.volume / stats.maxVol) * (VOL_H - 6));
          const y = PAD_T + PLOT_H + VOL_H - vh;
          const up = c.close >= c.open;
          return (
            <rect
              key={`v-${i}`}
              x={x - bodyW / 2}
              y={y}
              width={bodyW}
              height={vh}
              rx={1}
              className={up ? 'ts-vol up' : 'ts-vol down'}
            />
          );
        })}

        {/* Candles */}
        {visible.map((c, i) => {
          const x = PAD_L + (i + 0.5) * stepX;
          const yHigh = yOf(c.high);
          const yLow = yOf(c.low);
          const yOpen = yOf(c.open);
          const yClose = yOf(c.close);
          const up = c.close >= c.open;
          const top = Math.min(yOpen, yClose);
          const bh = Math.max(1.8, Math.abs(yOpen - yClose));
          return (
            <g key={`c-${i}`} className={up ? 'ts-candle up' : 'ts-candle down'}>
              <line x1={x} y1={yHigh} x2={x} y2={yLow} strokeWidth={1.3} />
              <rect x={x - bodyW / 2} y={top} width={bodyW} height={bh} rx={1} />
            </g>
          );
        })}

        {/* SMA-20 overlay */}
        {showSma && stats.smaPts && (
          <polyline points={stats.smaPts} fill="none" className="ts-sma-line" />
        )}

        {/* Average entry price line */}
        {avgEntry && avgEntry > 0 && (
          <g className="ts-level entry">
            <line x1={PAD_L} y1={yOf(avgEntry)} x2={W - PAD_R} y2={yOf(avgEntry)} />
            <rect x={W - PAD_R + 2} y={yOf(avgEntry) - 9} width={58} height={18} rx={5} />
            <text x={W - PAD_R + 6} y={yOf(avgEntry) + 4}>
              Ø {fmtNum(avgEntry)}
            </text>
          </g>
        )}

        {/* Pending Limit & Stop-Loss lines */}
        {pendingOrders.map((o) => {
          const py = yOf(o.triggerPrice);
          const kindCls = o.type === 'stop_loss' ? 'stop' : 'limit';
          return (
            <g key={o.id} className={`ts-level ${kindCls}`}>
              <line x1={PAD_L} y1={py} x2={W - PAD_R} y2={py} />
              <rect x={W - PAD_R + 2} y={py - 9} width={58} height={18} rx={5} />
              <text x={W - PAD_R + 6} y={py + 4}>
                {o.type === 'stop_loss' ? 'SL ' : 'L '}
                {fmtNum(o.triggerPrice)}
              </text>
            </g>
          );
        })}

        {/* Hover crosshair */}
        {hoverIdx !== null && visible[hoverIdx] && (
          <line
            x1={PAD_L + (hoverIdx + 0.5) * stepX}
            y1={PAD_T}
            x2={PAD_L + (hoverIdx + 0.5) * stepX}
            y2={PAD_T + PLOT_H + VOL_H}
            className="ts-crosshair"
          />
        )}
      </svg>

      <div className="ts-chart-legend small muted">
        {showSma && (
          <span className="ts-leg-item">
            <i className="ts-leg-dot sma" /> SMA-20
          </span>
        )}
        {avgEntry && avgEntry > 0 && (
          <span className="ts-leg-item">
            <i className="ts-leg-dot entry" /> Dein Ø-Einstieg
          </span>
        )}
        {pendingOrders.some((o) => o.type === 'limit') && (
          <span className="ts-leg-item">
            <i className="ts-leg-dot limit" /> Limit-Order
          </span>
        )}
        {pendingOrders.some((o) => o.type === 'stop_loss') && (
          <span className="ts-leg-item">
            <i className="ts-leg-dot stop" /> Stop-Loss
          </span>
        )}
      </div>
    </div>
  );
}
