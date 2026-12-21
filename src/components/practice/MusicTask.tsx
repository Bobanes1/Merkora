import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { CardContent } from '../CardContent';
import {
  CHORDS,
  INTERVALS,
  applyPianoInput,
  checkChord,
  checkChordInput,
  checkNoteName,
  checkRhythm,
  checkScale,
  checkSequence,
  KEY_CODES,
  keyToMidi,
  pianoFrom,
  chordNotes,
  findInterval,
  midiOf,
  noteName,
  parseNote,
  scaleNotes,
  spell,
  staffStep,
  transpose,
  type Note,
} from '../../lib/music';
import { playNote, playNotes, playRhythm } from '../../lib/musicAudio';
import type { MusicTask } from '../../lib/tasks';
import { shuffled } from '../../lib/tasks';
import { CheckButton, Hints, TaskFooter, Verdict, type TaskCtx } from './TaskPrimitives';
import { IconSpeaker } from '../Icons';

const PC_NAMES = ['C', 'Cis', 'D', 'Dis', 'E', 'F', 'Fis', 'G', 'Gis', 'A', 'B', 'H'];
const seedOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const KB_HELP = 'merkora.pianoKeys';
/** Letters printed on the keys: the real layout where the browser tells it, otherwise QWERTZ. */
function useKeyLabels() {
  const [labels, setLabels] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = {};
    for (const code of Object.keys(KEY_CODES)) out[code] = code === 'KeyZ' ? 'Y' : code === 'KeyY' ? 'Z' : code.replace(/^Key|^Digit/, '');
    return out;
  });
  useEffect(() => {
    const kb = (navigator as Navigator & { keyboard?: { getLayoutMap?: () => Promise<Map<string, string>> } }).keyboard;
    kb?.getLayoutMap?.()
      .then((m) => setLabels((old) => {
        const out = { ...old };
        for (const code of Object.keys(KEY_CODES)) if (m.get(code)) out[code] = m.get(code)!.toUpperCase();
        return out;
      }))
      .catch(() => undefined);
  }, []);
  return labels;
}

/**
 * A two-octave piano: tap, click or play with the computer keyboard (bottom letter row = lower octave,
 * top letter row = upper octave). Only the keys held right now light up; the played notes are passed on.
 */
export function Piano({
  onPlay,
  onHeldChange,
  from = 60,
  highlight,
}: {
  onPlay?: (midi: number, source: 'pointer' | 'key') => void;
  onHeldChange?: (held: number[]) => void;
  from?: number;
  highlight?: number[];
}) {
  const [held, setHeld] = useState<number[]>([]);
  const [now, setNow] = useState<number | null>(null);
  const [help, setHelp] = useState(() => {
    try {
      return localStorage.getItem(KB_HELP) !== '0';
    } catch {
      return true;
    }
  });
  const labels = useKeyLabels();
  const clear = useRef<ReturnType<typeof setTimeout>>();
  const onPlayRef = useRef(onPlay);
  onPlayRef.current = onPlay;
  const onHeldChangeRef = useRef(onHeldChange);
  onHeldChangeRef.current = onHeldChange;
  const heldRef = useRef<number[]>([]);
  const down = (m: number, source: 'pointer' | 'key') => {
    playNote(m);
    onPlayRef.current?.(m, source);
    if (!heldRef.current.includes(m)) {
      const next = [...heldRef.current, m];
      heldRef.current = next;
      setHeld(next);
      onHeldChangeRef.current?.(next);
    }
    setNow(m);
    clearTimeout(clear.current);
  };
  const up = (m: number) => {
    if (heldRef.current.includes(m)) {
      const next = heldRef.current.filter((x) => x !== m);
      heldRef.current = next;
      setHeld(next);
      onHeldChangeRef.current?.(next);
    }
    clearTimeout(clear.current);
    clear.current = setTimeout(() => setNow(null), 1200);
  };
  useEffect(() => {
    const typing = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
    };
    const kd = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
      const m = keyToMidi(e.code, from);
      if (m === null) return;
      e.preventDefault();
      if (!e.repeat) down(m, 'key');
    };
    const ku = (e: KeyboardEvent) => {
      const m = keyToMidi(e.code, from);
      if (m !== null) up(m);
    };
    const blur = () => {
      if (heldRef.current.length) {
        heldRef.current = [];
        setHeld([]);
        onHeldChangeRef.current?.([]);
      }
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', blur);
      clearTimeout(clear.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from]);
  const codeOf = (m: number) => Object.keys(KEY_CODES).find((c) => from + KEY_CODES[c] === m);
  const kb = (m: number) => {
    const c = codeOf(m);
    return help && c ? <i className="kb">{labels[c]}</i> : null;
  };
  const toggleHelp = () =>
    setHelp((h) => {
      try {
        localStorage.setItem(KB_HELP, h ? '0' : '1');
      } catch {
        /* not remembered */
      }
      return !h;
    });
  const whites: number[] = [];
  for (let m = from; m < from + 24; m++) if (![1, 3, 6, 8, 10].includes(m % 12)) whites.push(m);
  const W = 100 / whites.length;
  const name = (m: number) => PC_NAMES[m % 12] + Math.floor(m / 12 - 1);
  const hlSet = highlight?.length ? new Set(highlight) : null;
  const keyProps = (m: number) => ({
    onPointerDown: (e: ReactPointerEvent) => (e.preventDefault(), (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId), down(m, 'pointer')),
    onPointerUp: () => up(m),
    onPointerCancel: () => up(m),
    onLostPointerCapture: () => up(m),
    'aria-label': name(m),
  });
  return (
    <div className="piano-wrap">
      <div className="piano-bar">
        <span className={'piano-now' + (now !== null ? ' on' : '')} aria-live="polite">
          {now !== null ? name(now) : '–'}
        </span>
        <button type="button" className="btn ghost sm" onClick={toggleHelp} aria-pressed={help} title="Mit der Tastatur spielen: untere Buchstabenreihe = tiefe Oktave, obere = hohe">
          Tastatur-Hilfe {help ? 'aus' : 'an'}
        </button>
      </div>
      <div className="piano" role="group" aria-label="Klavier">
        {whites.map((m, k) => (
          <button
            key={m}
            type="button"
            className={'pkey white' + (held.includes(m) ? ' held' : '') + (hlSet?.has(m) ? ' hl' : '')}
            style={{ left: `${k * W}%`, width: `${W}%` }}
            {...keyProps(m)}
          >
            {kb(m)}
            {m % 12 === 0 && <span>C{Math.floor(m / 12 - 1)}</span>}
          </button>
        ))}
        {whites.map((m, k) =>
          [0, 2, 5, 7, 9].includes(m % 12) && m + 1 < from + 24 ? (
            <button
              key={m + 1}
              type="button"
              className={'pkey black' + (held.includes(m + 1) ? ' held' : '') + (hlSet?.has(m + 1) ? ' hl' : '')}
              style={{ left: `${(k + 1) * W - W * 0.3}%`, width: `${W * 0.6}%` }}
              {...keyProps(m + 1)}
            >
              {kb(m + 1)}
            </button>
          ) : null,
        )}
      </div>
    </div>
  );
}

/** A note (or a few) on a five-line staff, treble or bass clef. Supports live active cursor and per-note ok/bad marks. */
export function Staff({
  notes,
  clef,
  activeIndex,
  marks,
}: {
  notes: Note[];
  clef: 'treble' | 'bass';
  activeIndex?: number;
  marks?: (boolean | null)[];
}) {
  const gap = 10, top = 30, left = 60;
  const width = Math.max(240, left + 50 + notes.length * 40 + 10);
  const y = (step: number) => top + 4 * gap - (step * gap) / 2;
  return (
    <svg className="staff" viewBox={`0 0 ${width} 110`} style={{ maxWidth: width * 1.6 }} role="img" aria-label="Notensystem">
      {[0, 1, 2, 3, 4].map((l) => (
        <line key={l} x1={10} x2={width - 10} y1={top + l * gap} y2={top + l * gap} className="staff-line" />
      ))}
      <text x={14} y={clef === 'treble' ? top + 36 : top + 22} className="staff-clef">
        {clef === 'treble' ? '𝄞' : '𝄢'}
      </text>
      {notes.map((n, k) => {
        const st = staffStep(n, clef);
        const x = left + 50 + k * 40;
        const ledgers: number[] = [];
        for (let s = -2; s >= st; s -= 2) ledgers.push(s);
        for (let s = 10; s <= st; s += 2) ledgers.push(s);
        const mark = marks?.[k];
        const isActive = activeIndex === k;
        const noteCls =
          'staff-note' +
          (mark === true ? ' is-ok' : mark === false ? ' is-bad' : isActive ? ' is-active' : '');
        const accCls =
          'staff-acc' +
          (mark === true ? ' is-ok' : mark === false ? ' is-bad' : isActive ? ' is-active' : '');
        return (
          <g key={k}>
            {isActive && (
              <rect x={x - 16} y={top - 14} width={32} height={4 * gap + 28} rx={8} className="staff-cursor" />
            )}
            {ledgers.map((s) => (
              <line key={s} x1={x - 11} x2={x + 11} y1={y(s)} y2={y(s)} className="staff-line" />
            ))}
            {n.acc !== 0 && (
              <text x={x - 22} y={y(st) + 5} className={accCls}>
                {n.acc > 0 ? '♯'.repeat(n.acc) : '♭'.repeat(-n.acc)}
              </text>
            )}
            <ellipse cx={x} cy={y(st)} rx={7} ry={5.2} transform={`rotate(-20 ${x} ${y(st)})`} className={noteCls} />
            {mark === true && (
              <text x={x} y={102} textAnchor="middle" className="staff-mark ok">
                ✓
              </text>
            )}
            {mark === false && (
              <text x={x} y={102} textAnchor="middle" className="staff-mark bad">
                ×
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const NOTE_LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'H'] as const;

function beatVisual(b: number): { glyph: string; name: string } {
  if (b === 4) return { glyph: '𝅝', name: 'Ganze' };
  if (b === 3) return { glyph: '𝅗𝅥.', name: 'Punkt. Halbe' };
  if (b === 2) return { glyph: '𝅗𝅥', name: 'Halbe' };
  if (b === 1.5) return { glyph: '♩.', name: 'Punkt. Viertel' };
  if (b === 1) return { glyph: '♩', name: 'Viertel' };
  if (b === 0.75) return { glyph: '♪.', name: 'Punkt. Achtel' };
  if (b === 0.5) return { glyph: '♪', name: 'Achtel' };
  if (b === 0.25) return { glyph: '𝅘𝅥𝅯', name: 'Sechzehntel' };
  return { glyph: '♩', name: `${b}×` };
}

function rhythmFeedbackText(offs: number[]): string {
  const issues: string[] = [];
  offs.forEach((off, idx) => {
    const abs = Math.abs(off);
    if (abs <= 0.2) return;
    const deg = abs > 0.45 ? 'deutlich' : 'etwas';
    issues.push(`Schlag ${idx + 2} ${deg} zu ${off < 0 ? 'früh' : 'spät'}`);
  });
  return issues.length ? issues.slice(0, 3).join(' · ') : '';
}

function OptionButtons({ options, onPick, disabled }: { options: string[]; onPick: (o: string) => void; disabled?: boolean }) {
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;
  useEffect(() => {
    if (disabled || !options.length) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (
        el?.closest?.('input, textarea, select, [contenteditable="true"], [contenteditable=""], .cheat-sheet, .modal-backdrop') ||
        el?.isContentEditable
      ) {
        return;
      }
      if (/^[1-4]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < options.length) {
          e.preventDefault();
          onPickRef.current(options[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [disabled, options]);
  return (
    <div className="practice-choices row">
      {options.map((o, idx) => (
        <button key={o} type="button" className="btn outline" onClick={() => onPick(o)} disabled={disabled}>
          {idx < 4 && (
            <span className="choice-key" aria-hidden="true">
              {idx + 1}
            </span>
          )}
          <CardContent text={o} className="inline" />
        </button>
      ))}
    </div>
  );
}

/** Music tasks: hear and name, play on the piano, name a note, tap a rhythm. */
export function MusicTaskView({ ctx, task }: { ctx: TaskCtx; task: MusicTask }) {
  const { prog, host, i } = ctx;
  const m = task.music;
  const [result, setResult] = useState<boolean | null>(prog.solved ? true : null);
  const [played, setPlayed] = useState<number[]>([]);
  const [seqMarks, setSeqMarks] = useState<(boolean | null)[] | null>(null);
  const [input, setInput] = useState('');
  const [accPick, setAccPick] = useState<-1 | 0 | 1>(0);
  const taps = useRef<number[]>([]);
  const [tapCount, setTapCount] = useState(0);
  const [rhythmOffs, setRhythmOffs] = useState<number[] | null>(null);
  const heldRef = useRef<number[]>([]);
  const resultRef = useRef(result);
  resultRef.current = result;
  const seed = seedOf(ctx.set.id) + i;

  useEffect(() => {
    const solved = prog.solved ? true : null;
    resultRef.current = solved;
    setResult(solved);
    setPlayed([]);
    setSeqMarks(null);
    setInput('');
    setAccPick(0);
    taps.current = [];
    setTapCount(0);
    setRhythmOffs(null);
    heldRef.current = [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.set.id, i]);

  const midiLabel = (x: number) => PC_NAMES[((x % 12) + 12) % 12] + Math.floor(x / 12 - 1);

  const root = 'root' in m ? (parseNote(m.root) ?? parseNote('C4')!) : parseNote('C4')!;
  const target = useMemo<Note[]>(() => {
    if (m.mode === 'interval-ear') {
      const iv = findInterval(m.interval)!;
      return [root, transpose(root, iv[1], iv[2])];
    }
    if (m.mode === 'chord-ear' || m.mode === 'build-chord') return chordNotes(root, m.chord);
    if (m.mode === 'build-scale') return scaleNotes(root, m.scale);
    if (m.mode === 'name-note') return [parseNote(m.note)!];
    if (m.mode === 'play-notes') return m.notes.map((x) => parseNote(x)!);
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task]);

  const options = useMemo(() => {
    if (m.mode === 'interval-ear') {
      const k = INTERVALS.findIndex(([n]) => n === m.interval);
      const near = INTERVALS.filter((_, j) => j !== k && Math.abs(j - k) <= 3).map(([n]) => n);
      return shuffled([m.interval, ...shuffled(near, seed).slice(0, 3)], seed);
    }
    if (m.mode === 'chord-ear') {
      const four = CHORDS[m.chord].length === 4;
      const pool = Object.keys(CHORDS).filter((c) => (CHORDS[c].length === 4) === four && c !== m.chord);
      return shuffled([m.chord, ...shuffled(pool, seed).slice(0, 3)], seed);
    }
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task]);

  const finish = (ok: boolean) => {
    setResult(ok);
    host.progress(i, { tries: prog.tries + 1, ...(ok ? { solved: true } : {}) });
  };
  const listen = () => {
    if (m.mode === 'interval-ear') playNotes(target.map(midiOf), !!m.harmonic);
    else if (m.mode === 'chord-ear') {
      playNotes(target.map(midiOf), false, 0.35);
      setTimeout(() => playNotes(target.map(midiOf), true), target.length * 350 + 250);
    } else if (m.mode === 'rhythm') playRhythm(m.beats, m.tempo);
  };
  const tap = () => {
    if (m.mode !== 'rhythm' || resultRef.current === true) return;
    const now = performance.now();
    if (!taps.current.length || now - taps.current[taps.current.length - 1] > 4000) {
      taps.current = [];
      setRhythmOffs(null);
      if (resultRef.current === false) {
        resultRef.current = null;
        setResult(null);
      }
    }
    taps.current.push(now);
    playNote(84, 0, 0.15, 0.15);
    setTapCount(taps.current.length);
    if (taps.current.length === m.beats.length) {
      const t0 = taps.current[0];
      const res = checkRhythm(m.beats, m.tempo, taps.current.map((t) => t - t0));
      setRhythmOffs(res.offs);
      finish(res.right);
      taps.current = [];
      setTapCount(0);
    }
  };
  const tapRef = useRef(tap);
  tapRef.current = tap;

  // Spacebar support for rhythm tapping without page scrolling
  useEffect(() => {
    if (m.mode !== 'rhythm') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.key !== ' ') return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest?.('input, textarea, select, [contenteditable="true"], .modal-backdrop, .cheat-sheet')) return;
      e.preventDefault();
      tapRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [m.mode]);

  const solutionText =
    m.mode === 'interval-ear'
      ? `${m.interval}: ${spell(target)}`
      : m.mode === 'chord-ear' || m.mode === 'build-chord'
        ? `${noteName(root)}-${m.chord}: ${spell(target)}`
        : m.mode === 'build-scale'
          ? `${noteName(root)} ${m.scale}: ${spell(target)}`
          : m.mode === 'name-note'
            ? noteName(target[0])
            : m.mode === 'play-notes'
              ? `Noten: ${target.map((n) => noteName(n) + n.octave).join(' – ')}`
              : `Rhythmus: ${m.beats.map((b) => (b === 1 ? '♩' : b === 0.5 ? '♪' : b === 2 ? '𝅗𝅥' : b === 0.25 ? '𝅘𝅥𝅯' : '♩.')).join(' ')}`;

  return (
    <div className="practice-task">
      {task.prompt && <CardContent text={task.prompt} className="practice-problem" />}
      {(m.mode === 'interval-ear' || m.mode === 'chord-ear') && (
        <>
          <button type="button" className="btn outline" onClick={listen}>
            <IconSpeaker size={15} /> Anhören
          </button>
          <OptionButtons
            options={options}
            disabled={result === true}
            onPick={(o) => finish(o === (m.mode === 'interval-ear' ? m.interval : m.chord))}
          />
        </>
      )}
      {(m.mode === 'build-chord' || m.mode === 'build-scale') && (
        <>
          <p className="muted small">
            {m.mode === 'build-chord' ? `Spiele den Akkord ${noteName(root)}-${m.chord} (alle Töne, Reihenfolge egal).` : `Spiele die Tonleiter ${noteName(root)} ${m.scale} aufwärts.`}
          </p>
          <Piano
            highlight={m.mode === 'build-chord' ? played : undefined}
            onHeldChange={(h) => (heldRef.current = h)}
            onPlay={(x, src) => {
              const statusForCall = resultRef.current;
              if (statusForCall === true) return;
              if (statusForCall === false) {
                resultRef.current = null;
                setResult(null);
              }
              setPlayed((prev) => applyPianoInput(m.mode, prev, x, statusForCall, src).played);
            }}
          />
          <div className="row-gap">
            {m.mode === 'build-chord' ? (
              played.length ? (
                <div className="played-notes" aria-label="Gewählte Akkordtöne">
                  {played.map((x) => (
                    <button
                      key={x}
                      type="button"
                      className="played-note-chip"
                      disabled={result === true}
                      title={result === true ? midiLabel(x) : `${midiLabel(x)} abwählen`}
                      onClick={() => result !== true && (setPlayed((p) => p.filter((v) => v !== x)), setResult(null), (resultRef.current = null))}
                    >
                      <span>{midiLabel(x)}</span>
                      {result !== true && <span aria-hidden="true">×</span>}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="played">Noch nichts gewählt</span>
              )
            ) : (
              <span className="played">
                {played.length ? `${played.map(midiLabel).join(' · ')} (${played.length})` : 'Noch nichts gespielt'}
              </span>
            )}
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => (setPlayed([]), setResult(null), (resultRef.current = null))}
              disabled={!played.length || result === true}
            >
              Zurücksetzen
            </button>
            {result !== true && (
              <CheckButton
                ctx={ctx}
                right={false}
                disabled={!played.length && !(m.mode === 'build-chord' && heldRef.current.length)}
                onCheck={() => finish(m.mode === 'build-chord' ? checkChordInput(target, played, heldRef.current) : checkScale(target, played))}
              />
            )}
          </div>
        </>
      )}
      {m.mode === 'name-note' && (() => {
        const parsed = parseNote(input.replace(/\d/g, ''));
        const activeLetter = parsed ? NOTE_LETTERS[parsed.letter] : null;
        const activeAcc: -1 | 0 | 1 = parsed ? (Math.max(-1, Math.min(1, parsed.acc)) as -1 | 0 | 1) : accPick;
        const tapLetter = (letter: (typeof NOTE_LETTERS)[number]) => {
          if (result === true) return;
          const idx = NOTE_LETTERS.indexOf(letter);
          const next = noteName({ letter: idx, acc: accPick });
          setInput(next);
          setResult(null);
        };
        const tapAcc = (acc: -1 | 1) => {
          if (result === true) return;
          const nextAcc: -1 | 0 | 1 = activeAcc === acc ? 0 : acc;
          setAccPick(nextAcc);
          if (parsed) {
            setInput(noteName({ letter: parsed.letter, acc: nextAcc }));
            setResult(null);
          }
        };
        return (
          <>
            <Staff notes={target} clef={m.clef} marks={result === null ? undefined : [result]} />
            <div className="note-pad" role="group" aria-label="Noten-Schnellauswahl">
              <div className="note-pad-letters">
                {NOTE_LETTERS.map((L) => (
                  <button
                    key={L}
                    type="button"
                    className={`note-pad-btn${activeLetter === L ? ' on' : ''}`}
                    aria-pressed={activeLetter === L}
                    disabled={result === true}
                    onClick={() => tapLetter(L)}
                  >
                    {L}
                  </button>
                ))}
              </div>
              <div className="note-pad-accs" role="group" aria-label="Vorzeichen">
                <button
                  type="button"
                  className={`note-pad-btn acc${activeAcc === 1 ? ' on' : ''}`}
                  aria-pressed={activeAcc === 1}
                  disabled={result === true}
                  title="Kreuz (♯, -is)"
                  onClick={() => tapAcc(1)}
                >
                  ♯
                </button>
                <button
                  type="button"
                  className={`note-pad-btn acc${activeAcc === -1 ? ' on' : ''}`}
                  aria-pressed={activeAcc === -1}
                  disabled={result === true}
                  title="Be (♭, -es / B)"
                  onClick={() => tapAcc(-1)}
                >
                  ♭
                </button>
              </div>
            </div>
            <div className="input-row">
              <input
                className="input"
                value={input}
                onChange={(e) => {
                  const val = e.target.value;
                  setInput(val);
                  setResult(null);
                  const p = parseNote(val.replace(/\d/g, ''));
                  if (p) setAccPick(Math.max(-1, Math.min(1, p.acc)) as -1 | 0 | 1);
                }}
                onKeyDown={(e) => e.key === 'Enter' && input.trim() && finish(checkNoteName(target[0], input))}
                placeholder="Name der Note, z. B. Fis oder oben antippen"
              />
              {result !== true && (
                <CheckButton ctx={ctx} right={false} disabled={!input.trim()} onCheck={() => finish(checkNoteName(target[0], input))} />
              )}
              <button type="button" className="btn ghost" onClick={() => playNote(midiOf(target[0]))} aria-label="Anhören">
                <IconSpeaker size={16} />
              </button>
            </div>
          </>
        );
      })()}
      {m.mode === 'play-notes' && (
        <>
          <Staff
            notes={target}
            clef={m.clef}
            activeIndex={result === null && played.length < target.length ? played.length : undefined}
            marks={result === true ? target.map(() => true) : seqMarks ?? undefined}
          />
          <p className="muted small">
            Spiele {target.length === 1 ? 'diese Note' : `diese ${target.length} Noten von links nach rechts`} auf dem Klavier.
          </p>
          <Piano
            from={pianoFrom(target.map(midiOf))}
            onPlay={(x) => {
              if (resultRef.current === true) return;
              const base = resultRef.current === false ? [] : played;
              const next = [...base, x].slice(0, target.length);
              const seq = checkSequence(target, next);
              const liveMarks = target.map((_, idx) => (idx < next.length ? seq.places[idx] : null));
              setPlayed(next);
              setSeqMarks(liveMarks);
              if (next.length === target.length) {
                finish(seq.right);
              } else {
                resultRef.current = null;
                setResult(null);
              }
            }}
          />
          {played.length > 0 && (
            <div className="played-notes" aria-label="Gespielte Notenfolge">
              {played.map((x, idx) => {
                const okMark = seqMarks?.[idx];
                return (
                  <span
                    key={`${idx}-${x}`}
                    className={`played-note-chip static${okMark === true ? ' ok' : okMark === false ? ' bad' : ''}`}
                  >
                    <small>{idx + 1}.</small> {midiLabel(x)} {okMark === true ? '✓' : okMark === false ? '×' : ''}
                  </span>
                );
              })}
            </div>
          )}
          <div className="row-gap">
            <span className="played">
              {result === true
                ? 'Richtig gespielt'
                : result === false && seqMarks
                  ? `${seqMarks.filter((v) => v === true).length} von ${target.length} richtig`
                  : `${played.length} von ${target.length} ${target.length === 1 ? 'Note' : 'Noten'}`}
            </span>
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => {
                setPlayed([]);
                setSeqMarks(null);
                setResult(null);
                resultRef.current = null;
              }}
              disabled={!played.length || result === true}
            >
              {result === false ? 'Nochmal spielen' : 'Zurücksetzen'}
            </button>
          </div>
        </>
      )}
      {m.mode === 'rhythm' && (() => {
        const fb = rhythmOffs && result === false ? rhythmFeedbackText(rhythmOffs) : '';
        return (
          <>
            <p className="muted small">
              Hör zu (erst 4 Klicks zum Einzählen), dann klopfe den Rhythmus nach: {m.beats.length} Schläge ({m.tempo} BPM) – per Klick oder <b>Leertaste</b>.
            </p>
            <div className="rhythm-strip" aria-label="Rhythmus-Notenwerte">
              {m.beats.map((b, idx) => {
                const vis = beatVisual(b);
                const off = idx > 0 && rhythmOffs ? rhythmOffs[idx - 1] : undefined;
                const beatState =
                  result === true
                    ? 'ok'
                    : off !== undefined
                      ? Math.abs(off) <= 0.2
                        ? 'ok'
                        : off < 0
                          ? 'early'
                          : 'late'
                      : idx === 0 && rhythmOffs
                        ? 'ok'
                        : tapCount > 0 && idx < tapCount
                          ? 'tapped'
                          : tapCount === idx && result === null
                            ? 'active'
                            : '';
                return (
                  <div
                    key={idx}
                    className={`rhythm-beat${beatState ? ` is-${beatState}` : ''}`}
                    style={{ flexGrow: Math.max(0.5, b) }}
                    title={`Schlag ${idx + 1}: ${vis.name}`}
                  >
                    <span className="rhythm-glyph" aria-hidden="true">
                      {vis.glyph}
                    </span>
                    <small className="rhythm-name">{vis.name}</small>
                    <span className="rhythm-num">
                      {idx + 1}
                      {beatState === 'early' ? ' · früh' : beatState === 'late' ? ' · spät' : beatState === 'ok' && rhythmOffs ? ' · ✓' : ''}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="row-gap">
              <button type="button" className="btn outline" onClick={listen}>
                <IconSpeaker size={15} /> Vorspielen
              </button>
              <button
                type="button"
                className="btn primary rhythm-tap"
                disabled={result === true}
                onPointerDown={(e) => (e.preventDefault(), tap())}
              >
                Klopfen {tapCount ? `(${tapCount}/${m.beats.length})` : ''} <kbd className="rhythm-kbd">Leertaste</kbd>
              </button>
            </div>
            {fb && <p className="muted small rhythm-feedback">{fb}</p>}
          </>
        );
      })()}
      <Verdict
        ok={result}
        ctx={ctx}
        text={
          result === false && (m.mode === 'build-chord' || m.mode === 'build-scale')
            ? 'Hör dir die Töne nochmal einzeln an.'
            : result === false && m.mode === 'play-notes'
              ? `${seqMarks ? `${seqMarks.filter((v) => v === true).length} von ${target.length} Noten passen – ` : ''}spiel einfach direkt neu los, um die roten Töne zu korrigieren.`
              : result === false && m.mode === 'rhythm'
                ? rhythmOffs && rhythmFeedbackText(rhythmOffs)
                  ? `Noch nicht ganz im Takt: ${rhythmFeedbackText(rhythmOffs)}.`
                  : 'Noch nicht ganz im Takt – hör nochmal rein und klopfe mit.'
                : ''
        }
        explain={result === true ? task.explain : undefined}
      />
      {result && <p className="muted small">{solutionText}</p>}
      <Hints hints={task.hints} used={prog.hints} onMore={() => host.progress(i, { hints: prog.hints + 1 })} />
      <TaskFooter
        noNext
        ctx={ctx}
        solution={
          <div className="practice-steps">
            <p>{solutionText}</p>
            {target.length > 0 && (
              <button type="button" className="btn ghost sm" onClick={() => playNotes(target.map(midiOf), m.mode === 'chord-ear' || m.mode === 'build-chord')}>
                <IconSpeaker size={14} /> Lösung anhören
              </button>
            )}
          </div>
        }
        card={() => [task.prompt || solutionText, solutionText]}
      />
    </div>
  );
}
