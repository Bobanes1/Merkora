import { Fragment, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { CardContent, sanitizeDiagramSvg } from '../CardContent';
import { IconCards, IconChevron, IconClose, IconPause, IconPlay, IconPopout, IconRefresh, IconSpeaker, IconSpeakerOff, IconStop } from '../Icons';
import { speak, stopSpeaking, useCanSpeak } from '../../lib/speech';
import { detectSpeechLang, type SpeechLang } from '../../lib/speechLang';
import { highlightCode } from '../../lib/javaHighlight';
import { playNote } from '../../lib/musicAudio';
import { pythonLoaded, runJs, runPython, runSql } from '../../lib/codeRun';
import { runJavaLocal } from '../../lib/javaRun';
import { diagramBoxCount, PALETTES, renderDiagram, upgradePianoFlowDiagram, upgradeSizedLayers, type Diagram } from '../../lib/diagram';
import { midiOf, parseNote } from '../../lib/music';
import { resolveVisualPreset } from '../../lib/visualPresets';
import { playUi } from '../../lib/uiSound';
import { useResolvedTheme } from '../../lib/theme';
import { CODE_LANG_LABEL } from '../../lib/practice';
import {
  changedVars,
  inspectProgramVars,
  layoutScore,
  markedParts,
  ROLE_LABEL,
  SYNTAX_ROLES,
  type Program,
  type Score,
  type Sentence,
  type Sketch,
  type SketchKind,
  type Table,
} from '../../lib/visuals';

/** Fires once when an explanation graphic scrolls into view (falls back to immediate true if IntersectionObserver is unavailable). */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    if (seen) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen] as const;
}

// ---------- sheet of music ----------
const GAP = 10, TOP = 34;
const yOf = (step: number) => TOP + 4 * GAP - (step * GAP) / 2;

/** A line of music: clef, key, time, notes and chords with stems and flags; play it, the current note lights up. */
export function ScoreView({ score }: { score: Score }) {
  const L = useMemo(() => layoutScore(score), [score]);
  const [now, setNow] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setNow(null);
  };
  useEffect(() => stop, []);
  const play = () => {
    stop();
    const beat = 60 / 88;
    let t = 0;
    L.items.forEach((it, k) => {
      const at = t;
      timers.current.push(setTimeout(() => setNow(k), at * 1000));
      it.midis.forEach((m) => playNote(m, at, Math.min(2.4, it.dur * beat + 0.15), it.midis.length > 1 ? 0.16 : 0.22));
      t += it.dur * beat;
    });
    timers.current.push(setTimeout(() => setNow(null), t * 1000 + 200));
  };
  const H = 140;
  const right = L.width - 8;
  return (
    <figure className="score">
      <svg viewBox={`0 0 ${L.width} ${H}`} style={{ maxWidth: L.width * 1.5 }} role="img" aria-label="Notenblatt">
        {[0, 1, 2, 3, 4].map((l) => (
          <line key={l} x1={8} x2={right} y1={TOP + l * GAP} y2={TOP + l * GAP} className="staff-line" />
        ))}
        <line x1={right} x2={right} y1={TOP} y2={TOP + 4 * GAP} className="staff-line bar end" />
        <text x={12} y={score.clef === 'treble' ? TOP + 36 : TOP + 22} className="staff-clef">
          {score.clef === 'treble' ? '𝄞' : '𝄢'}
        </text>
        {L.keySteps.map((st, k) => (
          <text key={k} x={46 + k * 10} y={yOf(st) + 5} className="staff-acc">
            {L.sharps ? '♯' : '♭'}
          </text>
        ))}
        {score.time && (
          <g className="score-time">
            <text x={L.timeAt} y={TOP + 17}>
              {score.time.split('/')[0]}
            </text>
            <text x={L.timeAt} y={TOP + 37}>
              {score.time.split('/')[1]}
            </text>
          </g>
        )}
        {L.bars.map((x, k) => (
          <line key={k} x1={x} x2={x} y1={TOP} y2={TOP + 4 * GAP} className="staff-line bar" />
        ))}
        {L.items.map((it, k) => {
          const steps = it.notes.map((n) => n.step);
          const lowest = Math.min(...steps), highest = Math.max(...steps);
          const up = (lowest + highest) / 2 < 4;
          const hollow = it.dur >= 2;
          const ledgers = new Set<number>();
          for (const st of steps) {
            for (let s = -2; s >= st; s -= 2) ledgers.add(s);
            for (let s = 10; s <= st; s += 2) ledgers.add(s);
          }
          const stemX = up ? it.x + 6.5 : it.x - 6.5;
          const stemFrom = up ? yOf(lowest) : yOf(highest);
          const stemTo = up ? yOf(highest) - 32 : yOf(lowest) + 32;
          const flags = it.dur === 0.5 ? 1 : it.dur === 0.25 ? 2 : 0;
          const dotted = it.dur === 1.5 || it.dur === 3;
          return (
            <g key={k} className={'score-item' + (now === k ? ' now' : '')} onClick={() => it.midis.forEach((m) => playNote(m))}>
              <rect x={it.x - 14} y={TOP - 30} width={28} height={110} className="score-hit" />
              {[...ledgers].map((s) => (
                <line key={s} x1={it.x - 11} x2={it.x + 11} y1={yOf(s)} y2={yOf(s)} className="staff-line" />
              ))}
              {it.notes.map((n, j) => (
                <Fragment key={j}>
                  {n.acc && (
                    <text x={it.x - 22} y={yOf(n.step) + 5} className="staff-acc">
                      {n.acc}
                    </text>
                  )}
                  <ellipse cx={it.x} cy={yOf(n.step)} rx={6.6} ry={4.8} transform={`rotate(-20 ${it.x} ${yOf(n.step)})`} className={'staff-note' + (hollow ? ' hollow' : '')} />
                  {dotted && <circle cx={it.x + 11} cy={yOf(n.step) - (n.step % 2 === 0 ? 3 : 0)} r={1.8} className="staff-dot" />}
                </Fragment>
              ))}
              {it.dur < 4 && <line x1={stemX} x2={stemX} y1={stemFrom} y2={stemTo} className="staff-stem" />}
              {Array.from({ length: flags }, (_, f) => (
                <path key={f} d={up ? `M${stemX} ${stemTo + f * 7} q 9 8 8 18` : `M${stemX} ${stemTo - f * 7} q 9 -8 8 -18`} className="staff-flag" />
              ))}
              {it.label && (
                <text x={it.x} y={H - 8} className="score-label" textAnchor="middle">
                  {it.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="row-gap">
        {now === null ? (
          <button type="button" className="btn outline sm" onClick={play}>
            <IconPlay size={14} /> Abspielen
          </button>
        ) : (
          <button type="button" className="btn outline sm" onClick={stop}>
            <IconStop size={14} /> Stopp
          </button>
        )}
        <small className="muted">Tipp: Klick auf eine Note spielt sie einzeln.</small>
      </div>
      {score.caption && <figcaption>{score.caption}</figcaption>}
    </figure>
  );
}

// ---------- example program ----------
/** A small example program: run it, or go through it line by line (manually or animated auto-play) with the values of the variables. */
export function ProgramView({ program }: { program: Program }) {
  const [step, setStep] = useState<number | null>(null);
  const [auto, setAuto] = useState(false);
  const [out, setOut] = useState<{ text: string; error?: string; note?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [breakpoints, setBreakpoints] = useState<Set<number>>(() => new Set());
  const lines = program.code.split('\n');
  const cur = step !== null ? program.trace[step] : null;
  const changed = step !== null ? changedVars(program.trace, step) : [];
  const toggleBreakpoint = (ln: number) => {
    setBreakpoints((prev) => {
      const next = new Set(prev);
      if (next.has(ln)) next.delete(ln);
      else next.add(ln);
      return next;
    });
  };
  const runToBreakpoint = () => {
    if (!program.trace.length) return;
    setAuto(false);
    const startAt = step === null ? 0 : step + 1;
    const hitIdx = program.trace.findIndex((tr, idx) => idx >= startAt && breakpoints.has(tr.line));
    if (hitIdx >= 0) {
      setStep(hitIdx);
    } else if (breakpoints.size === 0) {
      const firstLine = program.trace[0]?.line;
      if (firstLine) setBreakpoints(new Set([firstLine]));
      setStep(0);
    } else {
      setStep(program.trace.length - 1);
    }
  };
  useEffect(() => {
    if (!auto || !program.trace.length) return;
    if (step !== null && step >= program.trace.length - 1) {
      setAuto(false);
      return;
    }
    const t = window.setTimeout(() => {
      setStep((s) => (s === null ? 0 : Math.min(program.trace.length - 1, s + 1)));
    }, 1400);
    return () => window.clearTimeout(t);
  }, [auto, step, program.trace.length]);
  const toggleAuto = () => {
    if (auto) return setAuto(false);
    if (step === null || step >= program.trace.length - 1) setStep(0);
    setAuto(true);
  };
  const run = async () => {
    setBusy(true);
    setOut(null);
    try {
      if (program.lang === 'javascript' || program.lang === 'python') {
        const vars = inspectProgramVars(program);
        const r = program.lang === 'python' ? await runPython(program.code, vars) : await runJs(program.code, vars);
        if (r.timedOut) {
          setOut({ text: '', error: 'Das Programm hat zu lange gebraucht und wurde gestoppt.' });
        } else if (r.compileError) {
          setOut({ text: r.logs.trim(), error: r.compileError });
        } else if (r.logs.trim()) {
          setOut({ text: r.logs.trim(), note: `Live in ${CODE_LANG_LABEL[program.lang]} ausgeführt` });
        } else {
          const varLines = vars
            .map((name, idx) => {
              const res = r.results[idx];
              return res?.ok && res.v !== undefined ? `${name} = ${res.v}` : null;
            })
            .filter((line): line is string => !!line);
          if (varLines.length > 0) {
            setOut({
              text: varLines.join('\n'),
              note: `Live in ${CODE_LANG_LABEL[program.lang]} ausgeführt (Ergebnis-Variablen)`,
            });
          } else {
            setOut({
              text: program.output?.trim() ?? '',
              note: 'Ohne Fehler ausgeführt (keine Konsolenausgabe).',
            });
          }
        }
      } else if (program.lang === 'sql') {
        const r = await runSql(program.schema ?? '', program.code);
        setOut(
          'error' in r
            ? { text: '', error: r.error }
            : {
                text: [r.columns.join(' | '), ...r.rows.map((x) => x.map((v) => (v === null ? 'NULL' : String(v))).join(' | '))].join('\n'),
                ...(r.rows.length === 0 ? { note: 'Abfrage ausgeführt (0 Zeilen).' } : {}),
              },
        );
      } else {
        const r = await runJavaLocal(program.code).catch(() => 'no-java' as const);
        if (r === 'no-java') setOut({ text: program.output, note: 'Kein Java auf diesem Gerät – das ist die Ausgabe laut Pip.' });
        else setOut({ text: r.stdout || program.output || '', error: r.stderr.trim() || undefined, ...(!r.stdout && !r.stderr.trim() ? { note: 'Ohne Fehler ausgeführt (keine Konsolenausgabe).' } : {}) });
      }
    } catch (e) {
      setOut({ text: program.output, note: (e as Error).message + ' – das ist die Ausgabe laut Pip.' });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="program">
      <div className="program-head">
        <b>Beispielprogramm &amp; Mini-Debugger</b>
        <span className="row-gap" style={{ gap: 6 }}>
          {program.trace.length > 0 && (
            <small className="muted">Klick auf Zeilennummer = Breakpoint</small>
          )}
          <span className="badge">{CODE_LANG_LABEL[program.lang]}</span>
        </span>
      </div>
      <pre className="program-code">
        {lines.map((l, k) => {
          const ln = k + 1;
          const hasBp = breakpoints.has(ln);
          return (
            <div key={k} className={'program-line' + (cur?.line === ln ? ' now' : '') + (hasBp ? ' has-bp' : '')}>
              <button
                type="button"
                className={`ln${program.trace.length ? ' bp-able' : ''}${hasBp ? ' bp-on' : ''}`}
                title={program.trace.length ? (hasBp ? 'Breakpoint entfernen' : 'Breakpoint setzen') : undefined}
                disabled={!program.trace.length}
                onClick={() => toggleBreakpoint(ln)}
              >
                {hasBp ? <span className="program-bp-dot" aria-label="Breakpoint" /> : ln}
              </button>
              <code dangerouslySetInnerHTML={{ __html: highlightCode(l, program.lang) || ' ' }} />
            </div>
          );
        })}
      </pre>
      <div className="row-gap program-actions">
        <button type="button" className="btn primary sm" onClick={() => void run()} disabled={busy}>
          <IconPlay size={14} /> {busy ? (program.lang === 'python' && !pythonLoaded() ? 'Python lädt …' : 'Läuft …') : 'Ausführen'}
        </button>
        {program.trace.length > 0 && (
          <>
            <button type="button" className={'btn sm ' + (auto ? 'primary' : 'outline')} onClick={toggleAuto}>
              {auto ? <IconPause size={14} /> : <IconPlay size={14} />} {auto ? 'Pause' : 'Ablauf abspielen'}
            </button>
            <button
              type="button"
              className="btn outline sm"
              onClick={runToBreakpoint}
              title={breakpoints.size ? 'Bis zum nächsten gesetzten Breakpoint springen' : 'Setzt Breakpoint auf erste ausgeführte Zeile und springt hin'}
            >
              Bis Breakpoint {breakpoints.size > 0 ? `(${breakpoints.size})` : ''}
            </button>
            {step === null ? (
              <button type="button" className="btn ghost sm" onClick={() => (setAuto(false), setStep(0))}>
                Schritt für Schritt
              </button>
            ) : (
              <>
                <button type="button" className="btn ghost sm" onClick={() => (setAuto(false), setStep(Math.max(0, step - 1)))} disabled={step === 0}>
                  ‹ Zurück
                </button>
                <span className="muted small">
                  Schritt {step + 1} von {program.trace.length}
                </span>
                <button type="button" className="btn primary sm" onClick={() => (setAuto(false), setStep(step + 1 < program.trace.length ? step + 1 : null))}>
                  {step + 1 < program.trace.length ? (
                    <>
                      Weiter <IconChevron size={13} />
                    </>
                  ) : (
                    'Fertig'
                  )}
                </button>
              </>
            )}
          </>
        )}
      </div>
      {cur && (
        <div key={step} className="program-trace program-inspector">
          <div className="program-inspector-head">
            <span className="badge">Zeile {cur.line}</span>
            {breakpoints.has(cur.line) && <span className="badge err">Breakpoint aktiv</span>}
            <small className="muted">Step {step! + 1}/{program.trace.length}</small>
          </div>
          <p>{cur.note}</p>
          {Object.keys(cur.vars).length > 0 && (
            <table className="trace-vars">
              <tbody>
                {Object.entries(cur.vars).map(([k, v]) => (
                  <tr key={k} className={changed.includes(k) ? 'changed' : ''}>
                    <th>{k}</th>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
      {busy && program.lang === 'python' && !pythonLoaded() && (
        <small className="muted program-loading">Python-Laufzeit wird beim ersten Start geladen …</small>
      )}
      {out && (out.text || out.error || out.note) && (
        <div className="code-output">
          {out.text && <pre>{out.text}</pre>}
          {out.error && <pre className="err">{out.error}</pre>}
          {out.note && <small className="muted">{out.note}</small>}
        </div>
      )}
    </div>
  );
}

// ---------- case sketch ----------
const KIND_LABEL: Record<SketchKind, string> = { vertrag: 'Vertrag', anspruch: 'Anspruch?', uebereignung: 'Übereignung', sonstiges: 'Beziehung' };
/** Who is involved, and who wants what from whom – drawn like a case sketch in a law course. */
export function SketchView({ sketch }: { sketch: Sketch }) {
  const [figRef, seen] = useInView<HTMLElement>();
  const [playKey, setPlayKey] = useState(0);
  const n = sketch.parties.length;
  const W = 520, H = n > 2 ? 300 : 190;
  // 2 → side by side, 3 → triangle, 4–5 → around a circle
  const pos = sketch.parties.map((_, k) => {
    if (n === 2) return [110 + k * 300, 95];
    if (n === 3) return [[260, 60], [100, 240], [420, 240]][k];
    const a = -Math.PI / 2 + (2 * Math.PI * k) / n;
    return [260 + 190 * Math.cos(a), 150 + 105 * Math.sin(a)];
  });
  const at = (id: string) => pos[sketch.parties.findIndex((p) => p.id === id)];
  const pairKey = (a: string, b: string) => [a, b].sort().join('|');
  const total = new Map<string, number>();
  for (const l of sketch.links) total.set(pairKey(l.from, l.to), (total.get(pairKey(l.from, l.to)) ?? 0) + 1);
  const pairs = new Map<string, number>();
  return (
    <figure ref={figRef} className={'sketch' + (seen ? ' sk-anim' : '')}>
      <button type="button" className="icon-btn figure-replay" title="Animation nochmal abspielen" aria-label="Animation nochmal abspielen" onClick={() => setPlayKey((x) => x + 1)}>
        <IconRefresh size={14} />
      </button>
      <svg key={`${seen ? 1 : 0}-${playKey}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Fallskizze">
        <defs>
          <marker id="sk-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 1 L10 5 L0 9 z" className="sk-head" />
          </marker>
        </defs>
        {sketch.links.map((l, k) => {
          const [x1, y1] = at(l.from), [x2, y2] = at(l.to);
          const key = pairKey(l.from, l.to);
          const nth = pairs.get(key) ?? 0;
          pairs.set(key, nth + 1);
          // several links between the same two people bend apart evenly (always to the same side for one direction)
          const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
          const flip = l.from < l.to ? 1 : -1;
          const off = (nth - ((total.get(key) ?? 1) - 1) / 2) * 44 * flip;
          const nx = (-dy / len) * off, ny = (dx / len) * off;
          const sx = x1 + (dx / len) * 62, sy = y1 + (dy / len) * 30;
          const ex = x2 - (dx / len) * 62, ey = y2 - (dy / len) * 30;
          const cx = (sx + ex) / 2 + nx * 1.6, cy = (sy + ey) / 2 + ny * 1.6;
          const dly = `${(0.22 + k * 0.14).toFixed(2)}s`;
          return (
            <g key={k} className={'sk-link ' + l.kind} style={{ animationDelay: dly }}>
              <path pathLength={100} style={{ animationDelay: dly }} d={`M${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`} markerEnd="url(#sk-a)" markerStart={l.kind === 'vertrag' ? 'url(#sk-a)' : undefined} />
              {l.kind === 'uebereignung' && <path pathLength={100} style={{ animationDelay: dly }} d={`M${sx + ny * 0.15} ${sy - nx * 0.15 + 5} Q ${cx} ${cy + 5} ${ex} ${ey + 5}`} markerEnd="url(#sk-a)" className="double" />}
              <text x={cx} y={cy - 6} textAnchor="middle" className="sk-label" style={{ animationDelay: `${(0.38 + k * 0.14).toFixed(2)}s` }}>
                {l.label || KIND_LABEL[l.kind]}
              </text>
            </g>
          );
        })}
        {sketch.parties.map((p, k) => (
          <g key={p.id} className="sk-party" style={{ animationDelay: `${(0.06 + k * 0.1).toFixed(2)}s` }}>
            <rect x={pos[k][0] - 58} y={pos[k][1] - 26} width={116} height={52} rx={12} />
            <text x={pos[k][0]} y={pos[k][1] - (p.role ? 3 : -5)} textAnchor="middle" className="sk-name">
              {p.name}
            </text>
            {p.role && (
              <text x={pos[k][0]} y={pos[k][1] + 15} textAnchor="middle" className="sk-role">
                {p.role}
              </text>
            )}
          </g>
        ))}
      </svg>
      <div className="sk-legend">
        {(['vertrag', 'anspruch', 'uebereignung'] as SketchKind[])
          .filter((k) => sketch.links.some((l) => l.kind === k))
          .map((k) => (
            <span key={k} className={'sk-key ' + k}>
              <i /> {KIND_LABEL[k]}
            </span>
          ))}
      </div>
      {sketch.question && <figcaption>{sketch.question}</figcaption>}
    </figure>
  );
}

// ---------- sentence parts, tables ----------
/** Sentences with their parts in colour (hover shows the part's name), with audio & legend. */
export function SyntaxView({ sentences, lang }: { sentences: Sentence[]; lang?: SpeechLang }) {
  const used = SYNTAX_ROLES.filter((r) => sentences.some((s) => s.parts.some((p) => p.role === r)));
  return (
    <div className="syntax">
      {sentences.map((s, k) => {
        const plain = s.sentence || s.parts.map((p) => p.text).join(' ');
        const spLang = lang ?? detectSpeechLang(plain);
        return (
          <div key={k} className="syntax-sentence">
            <div className="syntax-row-head">
              <p className="grow">
                {s.parts.map((p, j) => (
                  <span key={j} className={'sp ' + p.role} title={ROLE_LABEL[p.role]} style={{ animationDelay: `${Math.min(0.6, (k * 3 + j) * 0.065).toFixed(2)}s` }}>
                    {p.text}
                    <small>{ROLE_LABEL[p.role]}</small>
                  </span>
                ))}
              </p>
              <div className="syntax-audio-btns">
                <button type="button" className="btn ghost sm" title="Satz anhören" onClick={() => speak(plain, undefined, { lang: spLang })}>
                  <IconSpeaker size={13} />
                </button>
                <button type="button" className="btn ghost sm" title="Langsam anhören (0,7×)" onClick={() => speak(plain, undefined, { lang: spLang, rate: 0.72 })}>
                  0,7×
                </button>
              </div>
            </div>
            {s.translation && <small className="muted">{s.translation}</small>}
          </div>
        );
      })}
      <div className="syntax-legend">
        {used.map((r) => (
          <span key={r} className={'sp-key ' + r}>
            <i /> {ROLE_LABEL[r]}
          </span>
        ))}
      </div>
    </div>
  );
}
export function TablesView({ tables, lang }: { tables: Table[]; lang?: SpeechLang }) {
  const stripMarks = (s: string) => s.replace(/\[\[|\]\]/g, '').trim();
  const rowSpeechText = (row: string[]) => {
    const marked = row.filter((c) => /\[\[/.test(c)).map(stripMarks);
    if (marked.length) return marked.join(' ');
    return stripMarks(row.length >= 2 ? row.slice(0, 2).join(' ') : row[0] ?? '');
  };
  return (
    <div className="lang-tables">
      {tables.map((t, k) => (
        <table key={k} className="lang-table">
          {t.title && <caption>{t.title}</caption>}
          {t.head.length > 0 && (
            <thead>
              <tr>
                {t.head.map((h, j) => (
                  <th key={j}>{h}</th>
                ))}
                <th className="lang-table-audio-th" aria-label="Audio" />
              </tr>
            </thead>
          )}
          <tbody>
            {t.rows.map((r, j) => {
              const phrase = rowSpeechText(r);
              const spLang = lang ?? detectSpeechLang(phrase);
              return (
                <tr key={j} style={{ animationDelay: `${Math.min(0.55, j * 0.055).toFixed(2)}s` }}>
                  {r.map((c, i) => (
                    <td key={i}>
                      {markedParts(c).map((p, q) => (p.mark ? <mark key={q}>{p.text}</mark> : <Fragment key={q}>{p.text}</Fragment>))}
                    </td>
                  ))}
                  <td className="lang-table-audio-td">
                    {phrase && (
                      <button
                        type="button"
                        className="btn ghost sm"
                        title={`${phrase} anhören`}
                        onClick={() => speak(phrase, undefined, { lang: spLang })}
                      >
                        <IconSpeaker size={13} />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ))}
    </div>
  );
}

// ---------- interactive 8-bit twos-complement toy ----------
const BIT_WEIGHTS = [-128, 64, 32, 16, 8, 4, 2, 1] as const;
const byteToBits = (signedVal: number): number[] => {
  const u = ((signedVal % 256) + 256) % 256;
  return BIT_WEIGHTS.map((_, i) => (u >> (7 - i)) & 1);
};
const bitsToUnsigned = (bits: number[]): number => bits.reduce((acc, b, i) => acc + (b ? 1 << (7 - i) : 0), 0);
const bitsToSigned = (bits: number[]): number => bits.reduce((acc, b, i) => acc + (b ? BIT_WEIGHTS[i] : 0), 0);

function BitExplorer({ initial = -5 }: { initial?: number }) {
  const [bits, setBits] = useState<number[]>(() => byteToBits(initial));
  const [overflowFlash, setOverflowFlash] = useState(false);

  const signed = bitsToSigned(bits);
  const unsigned = bitsToUnsigned(bits);
  const activeTerms: number[] = BIT_WEIGHTS.filter((_, i) => bits[i] === 1);
  const equation = activeTerms.length
    ? `${activeTerms.map((w, idx) => (idx === 0 ? String(w) : `+ ${w}`)).join(' ')} = ${signed}`
    : '0 = 0';

  const toggleBit = (idx: number) => {
    playUi('tick');
    setOverflowFlash(false);
    setBits((prev) => prev.map((b, i) => (i === idx ? (b ? 0 : 1) : b)));
  };
  const stepValue = (delta: number) => {
    playUi('tick');
    const nextUnsigned = (unsigned + delta + 256) % 256;
    const wrapped = (signed === 127 && delta > 0) || (signed === -128 && delta < 0);
    setOverflowFlash(wrapped);
    setBits(byteToBits(nextUnsigned));
  };
  const pickPreset = (v: number) => {
    playUi('tick');
    setOverflowFlash(false);
    setBits(byteToBits(v));
  };

  return (
    <div className="bit-explorer" aria-label="Interaktiver 8-Bit-Rechner">
      <div className="bit-explorer-head">
        <div>
          <span className="bit-explorer-kicker">Selbst ausprobieren · 8-Bit byte</span>
          <small className="muted">Tippe Bits an (0 ↔ 1) oder klicke +1 bei 127 für den Überlauf</small>
        </div>
        <div className="bit-explorer-presets">
          {[5, -5, 127, -128, 0].map((v) => (
            <button
              key={v}
              type="button"
              className={'bit-preset-chip' + (signed === v ? ' on' : '')}
              onClick={() => pickPreset(v)}
            >
              {v > 0 ? `+${v}` : v}
            </button>
          ))}
        </div>
      </div>

      <div className="bit-cells" role="group" aria-label="8 Bits umschalten">
        {bits.map((b, i) => {
          const isSign = i === 0;
          const weight = BIT_WEIGHTS[i];
          return (
            <button
              key={i}
              type="button"
              className={'bit-cell' + (b ? ' on' : '') + (isSign ? ' sign' : '')}
              aria-pressed={b === 1}
              aria-label={`Bit ${7 - i}, Gewicht ${weight}, aktuell ${b}`}
              onClick={() => toggleBit(i)}
            >
              <span className="bit-weight">{isSign ? '−128' : `+${weight}`}</span>
              <span className="bit-digit">{b}</span>
              <span className="bit-idx">Bit {7 - i}</span>
            </button>
          );
        })}
      </div>

      <div className="bit-readout">
        <div className="bit-readout-vals">
          <span className={'bit-badge signed' + (overflowFlash ? ' flash' : '')}>
            signed byte: <strong>{signed}</strong>
          </span>
          <span className="bit-badge unsigned">
            unsigned: <strong>{unsigned}</strong>
          </span>
          <div className="bit-stepper">
            <button type="button" className="btn ghost sm" onClick={() => stepValue(-1)} title="Wert um 1 verringern">
              −1
            </button>
            <button type="button" className="btn outline sm" onClick={() => stepValue(1)} title="Wert um 1 erhöhen (teste 127 + 1!)">
              +1
            </button>
          </div>
        </div>
        <code className="bit-equation">{equation}</code>
        {overflowFlash && (
          <small className="bit-overflow-note">
            Überlauf! Das Vorzeichenbit (−128) ist gekippt – genau wie bei einem 8-Bit-Wrap-Around.
          </small>
        )}
      </div>
    </div>
  );
}

// ---------- a picture of the explanation ----------
export type FigurePartMeta = { id: string; label: string; note?: string };
export type FigureStateMeta = { name: string; note?: string };

export const normPartKey = (v: string) =>
  v.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9_-]/g, '');

/** Extracts interactive parts, states and step-by-step narration metadata for any Diagram (pure, 0 AI tokens). */
export function extractFigureMeta(
  diagram: Diagram,
  narration?: string[],
): {
  preset: ReturnType<typeof resolveVisualPreset>;
  parts: FigurePartMeta[];
  states?: FigureStateMeta[];
  boxTotal: number;
  storySteps?: string[];
} {
  const preset = diagram.type === 'preset' ? resolveVisualPreset(diagram.preset) : null;
  const pianoDiag = diagram.type === 'piano' ? diagram : upgradePianoFlowDiagram(diagram);
  const upgradedLayers = diagram.type === 'layers' ? upgradeSizedLayers(diagram) : null;
  let parts: FigurePartMeta[] = [];
  if (pianoDiag) {
    const seen = new Set<string>();
    const allHl = [
      ...pianoDiag.highlight,
      ...(pianoDiag.states?.flatMap((s) => s.highlight) ?? []),
    ];
    parts = allHl
      .filter((h) => {
        if (seen.has(h.note)) return false;
        seen.add(h.note);
        return true;
      })
      .map((h) => ({
        id: h.note,
        label: h.label ? `${h.label} (${h.note})` : h.note,
        note: h.noteText ?? `Taste ${h.note} — klicke eine beliebige Taste auf der Klaviatur, um ihren Ton zu hören.`,
      }));
  } else if (preset?.parts.length) {
    parts = preset.parts;
  } else if (diagram.type === 'illustration' && diagram.parts?.length) {
    parts = diagram.parts;
  } else if (diagram.type === 'workspace') {
    parts = diagram.regions.map((rg) => ({ id: rg.id, label: rg.label, note: rg.note }));
  } else if (diagram.type === 'segments') {
    parts = diagram.segments.map((sg) => ({
      id: sg.id,
      label: sg.label,
      note: sg.note ?? (sg.range ? `${sg.range} · ${sg.size}${diagram.unit ? ` ${diagram.unit}` : ''}` : undefined),
    }));
  } else if (upgradedLayers) {
    parts = upgradedLayers.segments.map((sg) => ({
      id: sg.id,
      label: sg.label,
      note: sg.note ?? (sg.range ? `${sg.range} · ${sg.size}${upgradedLayers.unit ? ` ${upgradedLayers.unit}` : ''}` : undefined),
    }));
  } else if (diagram.type === 'layers' && diagram.layers.length > 0) {
    parts = diagram.layers.map((l, idx) => ({ id: `layer-${idx}`, label: l.label, note: l.note }));
  } else if (diagram.type === 'memory') {
    parts = diagram.cells.map((c) => ({
      id: c.id,
      label: c.label ? `${c.label} [${c.index ?? ''}]` : `[${c.index ?? ''}] = ${c.value}`,
      note: c.note ?? `Speicherzelle [${c.index ?? ''}] enthält den Wert ${c.value}.`,
    }));
  }

  const states: FigureStateMeta[] | undefined =
    pianoDiag && pianoDiag.states?.length
      ? pianoDiag.states
      : diagram.type === 'forces' && diagram.states?.length
      ? diagram.states
      : diagram.type === 'balance' && diagram.states?.length
        ? diagram.states
        : diagram.type === 'segments' && diagram.states?.length
          ? diagram.states
          : diagram.type === 'memory' && diagram.states?.length
            ? diagram.states
            : preset?.states?.length
              ? preset.states
              : undefined;

  const boxTotal = narration && narration.length >= 2 ? diagramBoxCount(diagram) : 0;
  const storySteps = narration && narration.length >= 2 && boxTotal >= 2 ? narration : undefined;
  return { preset, parts, states, boxTotal, storySteps };
}

/** A Studyflix-style animated graphic of the explanation (with replay, state switches, interactive clickable parts + guided tour on `preset`/`illustration`/`segments`/`memory`/`layers`, step-by-step narration mode, and optional external sync props for synchronized speech/text highlighting). */
export function BuildFigure({
  diagram,
  caption,
  narration,
  onSaveCard,
  inLightbox = false,
  externalFocus,
  externalState,
  externalStoryStep,
  syncLabel,
  onFocusChange,
}: {
  diagram: Diagram;
  caption?: string;
  narration?: string[];
  onSaveCard?: () => string | void;
  inLightbox?: boolean;
  externalFocus?: string | null;
  externalState?: number | null;
  externalStoryStep?: number | null;
  syncLabel?: string | null;
  onFocusChange?: (partId: string | undefined) => void;
}) {
  const theme = useResolvedTheme();
  const [figRef, seen] = useInView<HTMLElement>();
  const { preset, parts, states, boxTotal, storySteps } = useMemo(
    () => extractFigureMeta(diagram, narration),
    [diagram, narration],
  );
  const showBitExplorer = useMemo(() => {
    if (preset?.id === 'twos_complement') return true;
    const hay = `${diagram.title ?? ''} ${caption ?? ''}`.toLowerCase();
    return /zweierkomplement|two'?s\s*complement/.test(hay) || (/\bbyte\b/.test(hay) && /\b(bit|bits|vorzeichen|gewichte)\b/.test(hay));
  }, [preset, diagram.title, caption]);

  const [stateIdx, setStateIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [playKey, setPlayKey] = useState(0);
  const [skipIntro, setSkipIntro] = useState(false);
  const initialFocus =
    diagram.type === 'preset' ||
    diagram.type === 'illustration' ||
    diagram.type === 'workspace' ||
    diagram.type === 'segments' ||
    diagram.type === 'memory'
      ? diagram.highlight
      : undefined;
  const [focus, setFocus] = useState<string | undefined>(initialFocus);
  const [touring, setTouring] = useState(false);
  const [storyStep, setStoryStep] = useState<number | null>(null);
  const [storyPlaying, setStoryPlaying] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [speakingPart, setSpeakingPart] = useState(false);
  const [spotlightPulse, setSpotlightPulse] = useState(false);
  const speakingPartRef = useRef(false);
  speakingPartRef.current = speakingPart;
  const appliedExtFocusRef = useRef<string | null>(null);
  const appliedExtStoryRef = useRef<number | null>(null);
  const canSpeak = useCanSpeak();

  useEffect(
    () => () => {
      if (speakingPartRef.current) stopSpeaking();
    },
    [],
  );
  useEffect(() => {
    if (speakingPartRef.current) {
      setSpeakingPart(false);
      stopSpeaking();
    }
  }, [focus]);

  useEffect(() => {
    setFocus(initialFocus);
    setStateIdx(0);
    setPlaying(false);
    setTouring(false);
    setSkipIntro(false);
    setStoryStep(null);
    setStoryPlaying(false);
    setSavedMsg('');
    setSpotlightPulse(false);
    appliedExtFocusRef.current = null;
    appliedExtStoryRef.current = null;
    if (speakingPartRef.current) {
      setSpeakingPart(false);
      stopSpeaking();
    }
  }, [diagram, initialFocus]);

  // Synchronized external spotlight focus (does not block manual clicks)
  useEffect(() => {
    if (externalFocus === undefined) return;
    if (externalFocus === null || externalFocus === '') {
      if (appliedExtFocusRef.current !== null) {
        appliedExtFocusRef.current = null;
        setFocus(undefined);
      }
      return;
    }
    const fk = normPartKey(externalFocus);
    const matched = parts.find((pt) => normPartKey(pt.id) === fk || normPartKey(pt.label) === fk);
    const nextId = matched?.id ?? externalFocus;
    appliedExtFocusRef.current = nextId;
    setTouring(false);
    setSkipIntro(true);
    setFocus(nextId);
    setSpotlightPulse(true);
    const tmr = window.setTimeout(() => setSpotlightPulse(false), 950);
    return () => window.clearTimeout(tmr);
  }, [externalFocus, parts]);

  // Synchronized external diagram state switch
  useEffect(() => {
    if (externalState === undefined || externalState === null || !states?.length) return;
    const clamped = Math.max(0, Math.min(states.length - 1, Math.floor(externalState)));
    setPlaying(false);
    if (diagram.type !== 'forces') setSkipIntro(true);
    setStateIdx(clamped);
  }, [externalState, states, diagram.type]);

  // Synchronized external story-narration step
  useEffect(() => {
    if (externalStoryStep === undefined || !storySteps?.length) return;
    if (externalStoryStep === null) {
      if (appliedExtStoryRef.current !== null) {
        appliedExtStoryRef.current = null;
        setStoryPlaying(false);
        setStoryStep(null);
      }
      return;
    }
    const clamped = Math.max(0, Math.min(storySteps.length - 1, Math.floor(externalStoryStep)));
    appliedExtStoryRef.current = clamped;
    setStoryPlaying(false);
    setStoryStep(clamped);
  }, [externalStoryStep, storySteps]);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed]);

  const active = states ? Math.min(stateIdx, states.length - 1) : undefined;

  // Auto-cycle states (forces / balance / preset)
  useEffect(() => {
    if (!playing || !states || states.length < 2) return;
    if (diagram.type !== 'forces') setSkipIntro(true);
    const t = window.setInterval(() => {
      setStateIdx((s) => (s + 1) % states.length);
    }, 2400);
    return () => window.clearInterval(t);
  }, [playing, states, diagram.type]);

  // Guided spotlight tour through interactive parts (preset / illustration)
  useEffect(() => {
    if (!touring || parts.length < 2) return;
    setSkipIntro(true);
    const t = window.setInterval(() => {
      setFocus((cur) => {
        const idx = parts.findIndex((pt) => pt.id === cur);
        return parts[(idx + 1) % parts.length].id;
      });
    }, 2800);
    return () => window.clearInterval(t);
  }, [touring, parts]);

  // Auto-advance step-by-step narration
  useEffect(() => {
    if (!storyPlaying || !storySteps) return;
    if (storyStep !== null && storyStep >= storySteps.length - 1) {
      setStoryPlaying(false);
      return;
    }
    const t = window.setTimeout(() => {
      setStoryStep((s) => (s === null ? 0 : Math.min(storySteps.length - 1, s + 1)));
    }, 2200);
    return () => window.clearTimeout(t);
  }, [storyPlaying, storyStep, storySteps]);

  const upto =
    storySteps && storyStep !== null
      ? Math.max(1, Math.min(boxTotal, Math.round(((storyStep + 1) / storySteps.length) * boxTotal)))
      : undefined;

  const svg = useMemo(
    () =>
      renderDiagram(diagram, PALETTES[theme], {
        ...(active !== undefined ? { state: active } : {}),
        ...(focus ? { focus } : {}),
        ...(upto !== undefined ? { upto } : {}),
        animate: seen && upto === undefined && !skipIntro,
      }),
    [diagram, theme, active, focus, upto, seen, skipIntro],
  );
  const stateNote = states && active !== undefined ? states[active]?.note : undefined;
  const activePart = useMemo(() => {
    if (!parts.length || !focus) return undefined;
    const fk = normPartKey(focus);
    return parts.find((pt) => normPartKey(pt.id) === fk || normPartKey(pt.label) === fk);
  }, [parts, focus]);
  const activeIdx = activePart ? parts.findIndex((pt) => pt.id === activePart.id) : -1;
  const focusNote = activePart
    ? (diagram.type === 'preset' ? (diagram.notes?.[activePart.id] ?? diagram.notes?.[activePart.label]) : undefined) ?? activePart.note
    : undefined;
  const applyManualFocus = (next: string | undefined) => {
    setFocus(next);
    onFocusChange?.(next);
  };
  const stepPart = (delta: number) => {
    if (!parts.length) return;
    playUi('tick');
    setTouring(false);
    setSkipIntro(true);
    const cur = activeIdx >= 0 ? activeIdx : 0;
    const nextIdx = (cur + delta + parts.length) % parts.length;
    applyManualFocus(parts[nextIdx].id);
  };
  const toggleSpeakPart = () => {
    if (!activePart || !focusNote) return;
    if (speakingPart) {
      stopSpeaking();
      setSpeakingPart(false);
      return;
    }
    setSpeakingPart(true);
    speak(`${activePart.label}: ${focusNote}`, () => setSpeakingPart(false), { scope: `fig-${activePart.id}` });
  };
  const pianoDiag = useMemo(
    () => (diagram.type === 'piano' ? diagram : upgradePianoFlowDiagram(diagram)),
    [diagram],
  );
  const playPianoHighlighted = () => {
    if (!pianoDiag) return;
    const st = pianoDiag.states?.length
      ? pianoDiag.states[Math.max(0, Math.min(active ?? 0, pianoDiag.states.length - 1))]
      : undefined;
    const hls = st?.highlight ?? pianoDiag.highlight;
    const midis = hls
      .map((h) => {
        const n = parseNote(/-?\d$/.test(h.note) ? h.note : `${h.note}4`);
        return n ? midiOf(n) : null;
      })
      .filter((m): m is number => m !== null);
    midis.forEach((m, idx) => {
      playNote(m, idx * 0.36, 0.7, 0.22);
    });
  };
  const onDiagramClick = (e: MouseEvent<HTMLDivElement>) => {
    const targetEl = (e.target as Element | null)?.closest?.('[data-part]') as Element | null;
    const midiAttr = targetEl?.getAttribute('data-midi');
    if (midiAttr && Number.isFinite(Number(midiAttr))) {
      playNote(Number(midiAttr), 0, 0.75, 0.24);
    }
    if (!parts.length) return;
    const hit = targetEl?.getAttribute('data-part');
    if (!hit) return;
    if (!midiAttr) playUi('tick');
    setTouring(false);
    setSkipIntro(true);
    const next = focus === hit ? undefined : hit;
    applyManualFocus(next);
  };
  const toggleTour = () => {
    if (touring) {
      setTouring(false);
      return;
    }
    setSkipIntro(true);
    if (!focus && parts.length) setFocus(parts[0].id);
    setTouring(true);
  };
  const toggleStoryPlay = () => {
    if (!storySteps) return;
    if (storyPlaying) {
      setStoryPlaying(false);
      return;
    }
    if (storyStep === null || storyStep >= storySteps.length - 1) setStoryStep(0);
    setStoryPlaying(true);
  };
  const replay = () => {
    setPlaying(false);
    setTouring(false);
    setStoryPlaying(false);
    setStoryStep(null);
    setSkipIntro(false);
    setPlayKey((x) => x + 1);
  };
  const mountKey = `${seen ? 1 : 0}-${diagram.type === 'forces' ? (active ?? 0) : 0}-${playKey}`;
  const isSynced = Boolean(
    syncLabel ||
      (externalFocus !== undefined && externalFocus !== null && externalFocus !== '') ||
      (externalState !== undefined && externalState !== null) ||
      (externalStoryStep !== undefined && externalStoryStep !== null),
  );
  return (
    <figure
      ref={figRef}
      className={
        'practice-figure build-figure' +
        (isSynced ? ' is-synced' : '') +
        (spotlightPulse ? ' is-spotlight-pulse' : '')
      }
    >
      <div className="figure-bar">
        {syncLabel && (
          <span className="br-sync-pill" role="status" aria-live="polite">
            <span className="br-sync-dot" aria-hidden="true" />
            {syncLabel}
          </span>
        )}
        {states && (
          <div className="figure-states" role="tablist" aria-label="Zustand umschalten">
            {states.map((st, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === active}
                className={'btn sm ' + (idx === active ? 'primary' : 'outline')}
                onClick={() => (setPlaying(false), setSkipIntro(diagram.type !== 'forces'), setStateIdx(idx))}
              >
                {st.name}
              </button>
            ))}
            {states.length >= 2 && (
              <button
                type="button"
                className={'btn sm ' + (playing ? 'primary' : 'ghost')}
                onClick={() => setPlaying((p) => !p)}
                title={playing ? 'Zustands-Animation pausieren' : 'Zustände nacheinander abspielen'}
              >
                {playing ? <IconPause size={13} /> : <IconPlay size={13} />} {playing ? 'Pause' : 'Abspielen'}
              </button>
            )}
          </div>
        )}
        <div className="figure-actions">
          {pianoDiag && (
            <button
              type="button"
              className="figure-action-pill"
              title="Markierte Tasten auf der Klaviatur anhören"
              aria-label="Markierte Tasten anhören"
              onClick={playPianoHighlighted}
            >
              <IconSpeaker size={13} /> <span className="figure-action-lbl">Töne hören</span>
            </button>
          )}
          {!inLightbox && (
            <button
              type="button"
              className="figure-action-pill"
              title="Grafik groß anzeigen"
              aria-label="Grafik groß anzeigen"
              onClick={() => setZoomed(true)}
            >
              <IconPopout size={13} /> <span className="figure-action-lbl">Groß</span>
            </button>
          )}
          {onSaveCard && (
            <button
              type="button"
              className="figure-action-pill"
              title={savedMsg || 'Grafik als Karteikarte speichern'}
              aria-label="Grafik als Karteikarte speichern"
              onClick={() => {
                const res = onSaveCard();
                setSavedMsg(typeof res === 'string' && res ? res : 'Gespeichert');
                window.setTimeout(() => setSavedMsg(''), 2200);
              }}
            >
              <IconCards size={13} /> <span className="figure-action-lbl">Als Karte</span>
            </button>
          )}
          <button
            type="button"
            className="figure-action-pill figure-replay-pill"
            title="Animation nochmal abspielen"
            aria-label="Animation nochmal abspielen"
            onClick={replay}
          >
            <IconRefresh size={13} /> <span className="figure-action-lbl">Neu</span>
          </button>
        </div>
      </div>
      {savedMsg && <div className="figure-saved-toast">{savedMsg}</div>}
      {/* our own SVG with escaped labels / strictly sanitized illustration – safe to insert */}
      <div
        key={mountKey}
        className={'diagram' + (parts.length ? ' diagram-interactive' : '')}
        onClick={onDiagramClick}
        dangerouslySetInnerHTML={{ __html: sanitizeDiagramSvg(svg) }}
      />
      {parts.length > 0 && (
        <div className="figure-parts" role="group" aria-label="Bestandteile erkunden">
          {parts.length >= 2 && (
            <button
              type="button"
              className={'figure-part-chip figure-tour-btn' + (touring ? ' active' : '')}
              onClick={toggleTour}
              title={touring ? 'Rundgang stoppen' : 'Alle Bestandteile nacheinander hervorheben'}
            >
              {touring ? <IconPause size={11} /> : <IconPlay size={11} />} {touring ? 'Stopp' : 'Rundgang'}
            </button>
          )}
          {parts.map((pt) => {
            const on = activePart?.id === pt.id;
            return (
              <button
                key={pt.id}
                type="button"
                className={'figure-part-chip' + (on ? ' active' : '')}
                aria-pressed={on}
                onClick={() => (
                  playUi('tick'),
                  setTouring(false),
                  setSkipIntro(true),
                  applyManualFocus(focus === pt.id ? undefined : pt.id)
                )}
              >
                {pt.label}
              </button>
            );
          })}
        </div>
      )}
      {storySteps && (
        <div className="figure-story-bar">
          <button type="button" className={'btn sm ' + (storyPlaying ? 'primary' : 'outline')} onClick={toggleStoryPlay}>
            {storyPlaying ? <IconPause size={12} /> : <IconPlay size={12} />}{' '}
            {storyPlaying ? 'Pause' : storyStep === null ? 'Schritt für Schritt' : 'Weiter abspielen'}
          </button>
          {storyStep !== null && (
            <>
              <button
                type="button"
                className="btn sm ghost"
                disabled={storyStep <= 0}
                onClick={() => (setStoryPlaying(false), setStoryStep((s) => Math.max(0, (s ?? 0) - 1)))}
              >
                ←
              </button>
              <small className="muted">
                Schritt {storyStep + 1} / {storySteps.length}
              </small>
              <button
                type="button"
                className="btn sm ghost"
                disabled={storyStep >= storySteps.length - 1}
                onClick={() => (setStoryPlaying(false), setStoryStep((s) => Math.min(storySteps.length - 1, (s ?? 0) + 1)))}
              >
                →
              </button>
              <button type="button" className="btn sm ghost" onClick={() => (setStoryPlaying(false), setStoryStep(null))}>
                Alles zeigen
              </button>
            </>
          )}
        </div>
      )}
      {storySteps && storyStep !== null && storySteps[storyStep] && (
        <p key={`story-${storyStep}`} className="figure-state-note figure-part-note">
          <strong>Schritt {storyStep + 1}:</strong> <CardContent text={storySteps[storyStep]} className="inline" />
        </p>
      )}
      {focusNote && activePart ? (
        <div key={`part-${activePart.id}`} className="figure-inspector">
          <div className="figure-inspector-head">
            <div className="figure-inspector-title">
              <span className="figure-inspector-dot" aria-hidden="true" />
              <strong>{activePart.label}</strong>
              <span className="figure-inspector-count">
                {activeIdx + 1} / {parts.length}
              </span>
            </div>
            <div className="figure-inspector-nav">
              {parts.length >= 2 && (
                <>
                  <button
                    type="button"
                    className="btn ghost sm"
                    aria-label="Vorheriger Bestandteil"
                    title="Vorheriger Bestandteil"
                    onClick={() => stepPart(-1)}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="btn ghost sm"
                    aria-label="Nächster Bestandteil"
                    title="Nächster Bestandteil"
                    onClick={() => stepPart(1)}
                  >
                    →
                  </button>
                </>
              )}
              {canSpeak && (
                <button
                  type="button"
                  className={'btn sm ' + (speakingPart ? 'primary' : 'ghost')}
                  aria-label={speakingPart ? 'Vorlesen stoppen' : 'Erklärung vorlesen'}
                  title={speakingPart ? 'Stopp' : 'Anhören'}
                  onClick={toggleSpeakPart}
                >
                  {speakingPart ? <IconSpeakerOff size={13} /> : <IconSpeaker size={13} />}
                </button>
              )}
              <button
                type="button"
                className="btn ghost sm"
                aria-label="Auswahl schließen"
                title="Schließen"
                onClick={() => (setTouring(false), setSkipIntro(true), applyManualFocus(undefined))}
              >
                <IconClose size={13} />
              </button>
            </div>
          </div>
          <p className="figure-inspector-body">
            <CardContent text={focusNote} className="inline" />
          </p>
          {touring && (
            <div className="figure-tour-bar" aria-hidden="true">
              <i key={`bar-${activePart.id}`} />
            </div>
          )}
        </div>
      ) : (
        parts.length > 0 && (
          <p className="figure-interact-hint">
            Tipp: Klicke direkt auf ein Element in der Grafik oder starte den Rundgang.
          </p>
        )
      )}
      {stateNote && (
        <p key={`state-${active}`} className="figure-state-note">
          <CardContent text={stateNote} className="inline" />
        </p>
      )}
      {showBitExplorer && <BitExplorer />}
      {caption && <figcaption>{caption}</figcaption>}
      {zoomed &&
        !inLightbox &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="figure-lightbox-back" role="dialog" aria-modal="true" aria-label="Grafik vergrößert" onClick={() => setZoomed(false)}>
            <div className="figure-lightbox" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="icon-btn figure-lightbox-close"
                aria-label="Schließen"
                onClick={() => setZoomed(false)}
              >
                <IconClose size={18} />
              </button>
              <BuildFigure diagram={diagram} caption={caption} narration={narration} inLightbox />
            </div>
          </div>,
          document.body,
        )}
    </figure>
  );
}
