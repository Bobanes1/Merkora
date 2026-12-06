/**
 * Clavea Studio – Responsive Multi-Touch & Hardware-Aligned Piano Keyboard (25 / 49 / 61 / 88 keys).
 * Exports `keyRangeForCount` and `computeKeyGeometry` so FallingNotesStage aligns pixel-for-pixel.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyCount, KeyLabelMode } from './claveaStore';
import { pcName, type NotationStyle } from './musicTheory';

const BLACK_SET = new Set([1, 3, 6, 8, 10]);

export function isBlackKey(midi: number): boolean {
  return BLACK_SET.has(((midi % 12) + 12) % 12);
}

export function keyRangeForCount(count: KeyCount): [number, number] {
  if (count === 25) return [48, 72]; // C3..C5
  if (count === 49) return [36, 84]; // C2..C6
  if (count === 88) return [21, 108]; // A0..C8
  return [36, 96]; // 61 keys: C2..C7
}

export type KeyGeom = {
  midi: number;
  black: boolean;
  xPct: number; // left edge % of total width
  wPct: number; // width % of total width
};

/** Computes exact horizontal % geometry for every key in [minMidi, maxMidi] so Canvas & DOM stay 100% synced. */
export function computeKeyGeometry(minMidi: number, maxMidi: number): Map<number, KeyGeom> {
  const whites: number[] = [];
  for (let m = minMidi; m <= maxMidi; m++) {
    if (!isBlackKey(m)) whites.push(m);
  }
  const whiteW = 100 / Math.max(1, whites.length);
  const blackW = whiteW * 0.62;
  const whiteIndexMap = new Map<number, number>();
  whites.forEach((m, i) => whiteIndexMap.set(m, i));

  const map = new Map<number, KeyGeom>();
  for (let m = minMidi; m <= maxMidi; m++) {
    if (!isBlackKey(m)) {
      const idx = whiteIndexMap.get(m)!;
      map.set(m, { midi: m, black: false, xPct: idx * whiteW, wPct: whiteW });
    } else {
      // Position relative to the preceding white key
      const prevWhiteIdx = whiteIndexMap.get(m - 1);
      const xPct =
        prevWhiteIdx !== undefined ? (prevWhiteIdx + 1) * whiteW - blackW / 2 : 0;
      map.set(m, { midi: m, black: true, xPct, wPct: blackW });
    }
  }
  return map;
}

const PC_KEYS_MAP: Record<string, number> = {
  a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11,
  k: 12, o: 13, l: 14, p: 15, ';': 16,
};

export type KeyboardTarget = {
  midi: number;
  hand?: 'right' | 'left';
  finger?: number;
};

type Props = {
  keyCount: KeyCount;
  notation: NotationStyle;
  labelMode: KeyLabelMode;
  activeMidis: Set<number>;
  sustainDown: boolean;
  targets?: KeyboardTarget[];
  scalePcs?: number[];
  chordTonePcs?: number[];
  keyRootPc?: number;
  onPress: (midi: number, vel?: number) => void;
  onRelease: (midi: number) => void;
  onSustainToggle?: (down: boolean) => void;
};

export function StudioKeyboard({
  keyCount,
  notation,
  labelMode,
  activeMidis,
  sustainDown,
  targets = [],
  scalePcs = [],
  chordTonePcs = [],
  keyRootPc = 0,
  onPress,
  onRelease,
  onSustainToggle,
}: Props) {
  const [minMidi, maxMidi] = useMemo(() => keyRangeForCount(keyCount), [keyCount]);
  const [pcOctaveBase, setPcOctaveBase] = useState(60); // C4
  const [isCompactWidth, setIsCompactWidth] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 680px)').matches,
  );
  const [mobileZoom, setMobileZoom] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(max-width: 680px)');
    const onChange = () => setIsCompactWidth(mql.matches);
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, []);

  const [viewMin, viewMax] = useMemo(() => {
    if (!isCompactWidth || !mobileZoom || keyCount <= 25) return [minMidi, maxMidi];
    const span = 24; // 2 octaves for comfortable mobile tap targets
    const start = Math.max(minMidi, Math.min(maxMidi - span, pcOctaveBase));
    return [start, Math.min(maxMidi, start + span)];
  }, [isCompactWidth, mobileZoom, keyCount, minMidi, maxMidi, pcOctaveBase]);

  const geom = useMemo(() => computeKeyGeometry(viewMin, viewMax), [viewMin, viewMax]);
  const octaveAnchors = useMemo(() => {
    const out: number[] = [];
    for (let c = 36; c <= 72; c += 12) {
      if (c >= minMidi && c <= maxMidi - 12) out.push(c);
    }
    return out;
  }, [minMidi, maxMidi]);
  const pointerNotes = useRef<Map<number, number>>(new Map());
  const pcHeld = useRef<Map<string, number>>(new Map());

  const targetMap = useMemo(() => {
    const m = new Map<number, KeyboardTarget>();
    for (const t of targets) m.set(t.midi, t);
    return m;
  }, [targets]);

  const scaleSet = useMemo(() => new Set(scalePcs), [scalePcs]);
  const chordToneSet = useMemo(() => new Set(chordTonePcs), [chordTonePcs]);

  // Laptop QWERTZ/QWERTY piano mapping + ArrowLeft/Right (and -/+) octave + Space sustain
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowLeft' || e.key === '-') {
        e.preventDefault();
        setPcOctaveBase((o) => Math.max(36, o - 12));
        return;
      }
      if (e.key === 'ArrowRight' || e.key === '+' || e.key === '=') {
        e.preventDefault();
        setPcOctaveBase((o) => Math.min(72, o + 12));
        return;
      }
      const k = e.key.toLowerCase();
      if (k === ' ') {
        e.preventDefault();
        onSustainToggle?.(true);
        return;
      }
      if (k in PC_KEYS_MAP) {
        e.preventDefault();
        const midi = pcOctaveBase + PC_KEYS_MAP[k];
        if (!pcHeld.current.has(k)) {
          pcHeld.current.set(k, midi);
          onPress(midi, 0.82);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === ' ') {
        onSustainToggle?.(false);
        return;
      }
      const heldMidi = pcHeld.current.get(k);
      if (heldMidi !== undefined) {
        pcHeld.current.delete(k);
        onRelease(heldMidi);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [pcOctaveBase, onPress, onRelease, onSustainToggle]);

  const keys = useMemo(() => Array.from(geom.values()), [geom]);
  const whiteKeys = keys.filter((k) => !k.black);
  const blackKeys = keys.filter((k) => k.black);

  const keyLabel = (midi: number) => {
    if (labelMode === 'none') return '';
    const pc = ((midi % 12) + 12) % 12;
    if (labelMode === 'c') return pc === 0 ? `C${Math.floor(midi / 12) - 1}` : '';
    if (labelMode === 'degrees') {
      const rel = (pc - keyRootPc + 12) % 12;
      const degs = ['1', '♭2', '2', '♭3', '3', '4', '♯4', '5', '♭6', '6', '♭7', '7'];
      return degs[rel];
    }
    return pc === 0 ? `C${Math.floor(midi / 12) - 1}` : pcName(pc, notation);
  };

  const handlePointerDown = (midi: number, e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    pointerNotes.current.set(e.pointerId, midi);
    onPress(midi, 0.86);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const m = pointerNotes.current.get(e.pointerId);
    if (m !== undefined) {
      pointerNotes.current.delete(e.pointerId);
      onRelease(m);
    }
  };

  const renderKey = (k: KeyGeom) => {
    const active = activeMidis.has(k.midi);
    const target = targetMap.get(k.midi);
    const pc = ((k.midi % 12) + 12) % 12;
    const isChordTone = chordToneSet.has(pc);
    const isScaleTone = scaleSet.has(pc);
    const lbl = keyLabel(k.midi);

    const cls = [
      'cl-key',
      k.black ? 'black' : 'white',
      active ? 'active' : '',
      target ? `target-${target.hand ?? 'right'}` : '',
      !target && isChordTone ? 'guide-chord' : !target && isScaleTone ? 'guide-scale' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        key={k.midi}
        type="button"
        className={cls}
        style={{ left: `${k.xPct}%`, width: `${k.wPct}%` }}
        aria-label={pcName(pc, notation)}
        onPointerDown={(e) => handlePointerDown(k.midi, e)}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {target?.finger && <span className="cl-key-finger">{target.finger}</span>}
        {!k.black && lbl && <span className="cl-key-lbl">{lbl}</span>}
      </button>
    );
  };

  return (
    <div className="cl-kb-shell">
      <div className="cl-kb-meta">
        <span className="cl-kb-hint">
          PC-Tasten: <code>A–L</code> · Halbton: <code>W E T Y U O P</code> · Oktave: <code>← / →</code> (C{Math.floor(pcOctaveBase / 12) - 1})
        </span>
        <div className="cl-kb-oct-strip" role="group" aria-label="Oktav-Schnellwahl">
          {octaveAnchors.map((cMidi) => {
            const octNum = Math.floor(cMidi / 12) - 1;
            return (
              <button
                key={cMidi}
                type="button"
                className={`cl-oct-pill${pcOctaveBase === cMidi ? ' active' : ''}`}
                onClick={() => setPcOctaveBase(cMidi)}
                aria-label={`Oktave C${octNum} wählen`}
              >
                C{octNum}
              </button>
            );
          })}
          {isCompactWidth && keyCount > 25 && (
            <button
              type="button"
              className={`cl-oct-pill${mobileZoom ? ' active' : ''}`}
              onClick={() => setMobileZoom((v) => !v)}
              aria-label="Klaviatur-Ausschnitt umschalten"
            >
              {mobileZoom ? '2 Okt.' : 'Alle'}
            </button>
          )}
        </div>
        <button
          type="button"
          className={`cl-sustain-led${sustainDown ? ' on' : ''}`}
          aria-pressed={sustainDown}
          title="Sustain-Pedal umschalten (Klick / Space / MIDI-Pedal)"
          onClick={() => onSustainToggle?.(!sustainDown)}
        >
          Sustain {sustainDown ? 'AN' : 'AUS'}
        </button>
      </div>
      <div className="cl-kb-surface" role="group" aria-label="Studio Klaviatur">
        {whiteKeys.map(renderKey)}
        {blackKeys.map(renderKey)}
      </div>
    </div>
  );
}
