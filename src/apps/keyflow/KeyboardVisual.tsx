/**
 * Keyflow Studio – Visual 10-Finger Keyboard & Heatmap Overlay:
 * - Highlights the target key + Shift modifier and shows tactile finger coaching hint
 * - Supports optional finger color zones or live error-rate heatmap mode
 */
import { FINGER_META, findKeyForChar, KEYBOARDS, type KeyboardLayoutId, type KeySpec } from './keyflowEngine';
import type { KeyStatEntry } from './keyflowStore';

type Props = {
  layout: KeyboardLayoutId;
  nextChar?: string;
  lastErrorChar?: string;
  showFingerColors?: boolean;
  heatmapStats?: Record<string, KeyStatEntry>;
  onVirtualKey?: (ch: string) => void;
};

function keyHeatmapBg(k: KeySpec, stats?: Record<string, KeyStatEntry>): string | undefined {
  if (!stats) return undefined;
  let hits = 0;
  let miss = 0;
  for (const ch of k.chars) {
    const s = stats[ch] ?? stats[ch.toLowerCase()];
    if (s) {
      hits += s.hits;
      miss += s.miss;
    }
  }
  const total = hits + miss;
  if (total < 3) return undefined;
  const errRate = miss / total;
  if (errRate >= 0.25) return 'rgba(239, 68, 68, 0.34)';
  if (errRate >= 0.12) return 'rgba(245, 158, 11, 0.30)';
  return 'rgba(16, 185, 129, 0.22)';
}

export function KeyboardVisual({
  layout,
  nextChar = '',
  lastErrorChar = '',
  showFingerColors = true,
  heatmapStats,
  onVirtualKey,
}: Props) {
  const rows = KEYBOARDS[layout];
  const target = nextChar ? findKeyForChar(nextChar, layout) : null;
  const activeFinger = target ? FINGER_META[target.keySpec.finger] : null;

  return (
    <div className="kf-kb-wrap">
      {activeFinger && target && !heatmapStats && (
        <div className="kf-finger-cue" role="status">
          <span className="kf-finger-dot" style={{ background: activeFinger.color }} />
          <span>
            <b>{activeFinger.label}</b> →{' '}
            <code>{nextChar === ' ' ? 'Leertaste' : nextChar}</code>
            {target.needsShift ? ' (+ Shift)' : ''}
          </span>
        </div>
      )}

      <div className="kf-kb-board" role="group" aria-label="Visuelle Tastatur">
        {rows.map((row, rIdx) => (
          <div key={rIdx} className="kf-kb-row">
            {row.map((k) => {
              const isTarget = target?.keySpec.code === k.code;
              const isShiftTarget =
                Boolean(target?.needsShift) &&
                ((k.code === 'ShiftRight' && target?.keySpec.finger.startsWith('L')) ||
                  (k.code === 'ShiftLeft' && target?.keySpec.finger.startsWith('R')));
              const isError = lastErrorChar && k.chars.includes(lastErrorChar);
              const fColor = FINGER_META[k.finger].color;
              const heatBg = keyHeatmapBg(k, heatmapStats);
              const isHome = k.code === 'KeyF' || k.code === 'KeyJ';

              return (
                <button
                  key={k.code}
                  type="button"
                  tabIndex={-1}
                  className={`kf-key${isTarget || isShiftTarget ? ' active' : ''}${isError ? ' err' : ''}${isHome ? ' home' : ''}`}
                  style={{
                    flex: k.widthU ?? 1,
                    borderBottomColor: showFingerColors ? fColor : undefined,
                    background: heatBg,
                  }}
                  onClick={() => {
                    if (onVirtualKey && k.chars.length > 0) {
                      onVirtualKey(k.chars[0]);
                    }
                  }}
                >
                  {k.shiftLabel && <small className="kf-key-shift">{k.shiftLabel}</small>}
                  <span>{k.label}</span>
                  {isHome && <i className="kf-home-bump" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
