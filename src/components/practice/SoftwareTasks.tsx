import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { PALETTES, renderDiagram, type Diagram } from '../../lib/diagram';
import { createLinuxStateWithFiles, verifyTerminalChecks, type LinuxState } from '../../lib/linuxSim';
import {
  checkHotspot,
  checkShortcut,
  diagramClickableParts,
  formatShortcutKey,
  normalizeKeyToken,
  normalizeShortcut,
  shuffled,
  type HotspotTask,
  type ShortcutTask,
  type TerminalTask,
} from '../../lib/tasks';
import { useResolvedTheme } from '../../lib/theme';
import { playUi } from '../../lib/uiSound';
import { resolveVisualPreset } from '../../lib/visualPresets';
import { CardContent, sanitizeDiagramSvg } from '../CardContent';
import { IconCheck, IconClose, IconSearch } from '../Icons';
import { TerminalShell } from '../labs/TerminalLabView';
import { CheckButton, Hints, TaskFooter, Verdict, type TaskCtx } from './TaskPrimitives';

const seedOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const Explain = ({ text }: { text?: string }) => (text ? <CardContent text={text} className="practice-explain" /> : null);
const hintsOf = (ctx: TaskCtx, hints: string[]) => (
  <Hints hints={hints} used={ctx.prog.hints} onMore={() => ctx.host.progress(ctx.i, { hints: ctx.prog.hints + 1 })} />
);

function diagramStateCount(d: Diagram): number {
  if (d.type === 'forces' || d.type === 'balance' || d.type === 'segments' || d.type === 'memory') {
    return d.states?.length ?? 0;
  }
  if (d.type === 'preset') {
    return resolveVisualPreset(d.preset)?.states?.length ?? 0;
  }
  return 0;
}

// ---------- 1. Hotspot Click Task (find / bug-finder / path-detective) ----------
export function HotspotTaskView({ ctx, task }: { ctx: TaskCtx; task: HotspotTask }) {
  const { prog, host, i } = ctx;
  const theme = useResolvedTheme();
  const mode = task.mode ?? 'find';
  const parts = useMemo(() => diagramClickableParts(task.diagram), [task.diagram]);
  const stateCount = useMemo(() => diagramStateCount(task.diagram), [task.diagram]);
  const hasFixes = mode === 'bug' && Boolean(task.fixes && task.fixes.length >= 2 && task.correctFix !== undefined);
  const targetPath = useMemo(
    () => (mode === 'path' && task.targetPath?.length ? task.targetPath : [task.targetId]),
    [mode, task.targetPath, task.targetId],
  );
  const hideChips = task.hideChips ?? (mode === 'bug' || mode === 'path');

  // Classic 'find' state
  const [picked, setPicked] = useState<string>(() => (prog.solved ? task.targetId : ''));
  const [checked, setChecked] = useState<boolean>(!!prog.solved);

  // 'bug' mode state
  const [bugFound, setBugFound] = useState<boolean>(!!prog.solved);
  const [repaired, setRepaired] = useState<boolean>(!!prog.solved);
  const [fixPick, setFixPick] = useState<number | null>(() => (prog.solved && hasFixes ? (task.correctFix ?? null) : null));
  const [wrongFixes, setWrongFixes] = useState<number[]>([]);

  // 'path' mode state
  const [pathDone, setPathDone] = useState<string[]>(() => (prog.solved ? targetPath : []));
  const [wrongPart, setWrongPart] = useState<string>('');
  const [pulseKey, setPulseKey] = useState<number>(0);
  const [badgeCoords, setBadgeCoords] = useState<{ id: string; step: number; xPct: number; yPct: number }[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPicked(prog.solved ? task.targetId : '');
    setChecked(!!prog.solved);
    setBugFound(!!prog.solved);
    setRepaired(!!prog.solved);
    setFixPick(prog.solved && hasFixes ? (task.correctFix ?? null) : null);
    setWrongFixes([]);
    setPathDone(prog.solved ? targetPath : []);
    setWrongPart('');
    setPulseKey(0);
  }, [task, prog.solved, hasFixes, targetPath]);

  const partLabel = (id: string) =>
    parts.find((p) => p.id.toLowerCase() === id.toLowerCase() || p.label.toLowerCase() === id.toLowerCase())?.label ?? id;

  const matchesTargetId = (expected: string, clicked: string) => {
    const c = clicked.trim().toLowerCase();
    const e = expected.trim().toLowerCase();
    if (!c || !e) return false;
    if (c === e) return true;
    const hitPart = parts.find((p) => p.id.toLowerCase() === c);
    return !!hitPart && hitPart.label.toLowerCase() === e;
  };

  const okFind = mode === 'find' && checked && checkHotspot(task, picked);
  const okBug = mode === 'bug' && (prog.solved || repaired);
  const okPath = mode === 'path' && (prog.solved || pathDone.length >= targetPath.length);
  const solved = prog.solved || okFind || okBug || okPath;

  const focusId =
    mode === 'path'
      ? pathDone[pathDone.length - 1] || (wrongPart && wrongPart !== '__repeat__' ? wrongPart : undefined)
      : mode === 'bug'
        ? bugFound
          ? task.targetId
          : wrongPart || undefined
        : checked && !okFind
          ? task.targetId
          : picked || undefined;

  const activeState =
    mode === 'bug' && stateCount >= 2 ? (repaired || prog.solved ? stateCount - 1 : 0) : undefined;

  const svg = useMemo(
    () =>
      renderDiagram(task.diagram, PALETTES[theme], {
        ...(focusId ? { focus: focusId } : {}),
        ...(activeState !== undefined ? { state: activeState } : {}),
      }),
    [task.diagram, theme, focusId, activeState],
  );

  // Measure [data-part] positions for glowing step badges (1, 2, 3…) in 'path' mode.
  useEffect(() => {
    if (mode !== 'path' || !pathDone.length) {
      setBadgeCoords([]);
      return;
    }
    const compute = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const stageRect = stage.getBoundingClientRect();
      if (!stageRect.width || !stageRect.height) return;
      const nodes = [...stage.querySelectorAll('[data-part]')];
      const next: { id: string; step: number; xPct: number; yPct: number }[] = [];
      pathDone.forEach((pid, idx) => {
        const el = nodes.find((n) => (n.getAttribute('data-part') ?? '').toLowerCase() === pid.toLowerCase());
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) return;
        next.push({
          id: `${pid}-${idx}`,
          step: idx + 1,
          xPct: ((r.left + r.width / 2 - stageRect.left) / stageRect.width) * 100,
          yPct: ((r.top + r.height / 2 - stageRect.top) / stageRect.height) * 100,
        });
      });
      setBadgeCoords(next);
    };
    const raf = window.requestAnimationFrame(compute);
    window.addEventListener('resize', compute);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', compute);
    };
  }, [mode, pathDone, svg]);

  const choose = (partId: string) => {
    if (solved) return;
    if (mode === 'bug') {
      if (bugFound) return;
      setPicked(partId);
      if (checkHotspot(task, partId)) {
        setBugFound(true);
        setWrongPart('');
        if (!hasFixes) {
          setRepaired(true);
          host.progress(i, { tries: prog.tries + 1, solved: true });
        } else {
          playUi('tick');
        }
      } else {
        setWrongPart(partId);
        host.progress(i, { tries: prog.tries + 1, last: partLabel(partId) });
      }
      return;
    }
    if (mode === 'path') {
      const expected = targetPath[pathDone.length];
      if (!expected) return;
      if (matchesTargetId(expected, partId)) {
        const next = [...pathDone, partId];
        setPathDone(next);
        setWrongPart('');
        setPulseKey((k) => k + 1);
        if (next.length >= targetPath.length) {
          host.progress(i, { tries: prog.tries + 1, solved: true });
        } else {
          playUi('step');
        }
      } else if (pathDone.some((p) => p.toLowerCase() === partId.toLowerCase())) {
        setWrongPart('__repeat__');
        playUi('tick');
      } else {
        setWrongPart(partId);
        playUi('wrong');
        host.progress(i, { tries: prog.tries + 1, last: `Schritt ${pathDone.length + 1}: ${partLabel(partId)}` });
      }
      return;
    }
    playUi('tick');
    setPicked(partId);
    setChecked(false);
  };

  const pickFix = (idx: number) => {
    if (solved || !hasFixes || !bugFound) return;
    setFixPick(idx);
    if (idx === task.correctFix) {
      setRepaired(true);
      host.progress(i, { tries: prog.tries + 1, solved: true });
    } else {
      if (!wrongFixes.includes(idx)) setWrongFixes((w) => [...w, idx]);
      host.progress(i, { tries: prog.tries + 1, last: task.fixes?.[idx] });
    }
  };

  const onSvgClick = (e: MouseEvent<HTMLDivElement>) => {
    const hit = (e.target as Element | null)?.closest?.('[data-part]')?.getAttribute('data-part');
    if (hit) choose(hit);
  };

  const checkFind = () => {
    if (!picked || mode !== 'find') return;
    const right = checkHotspot(task, picked);
    setChecked(true);
    host.progress(i, {
      tries: prog.tries + 1,
      ...(right ? { solved: true } : { last: partLabel(picked) }),
    });
  };

  const targetLabel = partLabel(task.targetId);
  const pathSolutionText = targetPath.map((id, idx) => `${idx + 1}. ${partLabel(id)}`).join(' → ');

  return (
    <div className={`practice-task hotspot-task hotspot-mode-${mode}`}>
      <div className="hotspot-head-row">
        {mode === 'bug' && <span className="hotspot-mode-badge bug">🐞 Grafik-Bug-Finder</span>}
        {mode === 'path' && <span className="hotspot-mode-badge path">🧭 Pfad-Detektiv</span>}
        {mode === 'bug' && repaired && (
          <span className="hotspot-repaired-pill">
            <IconCheck size={13} /> Repariert
          </span>
        )}
      </div>

      <CardContent text={task.prompt} className="practice-problem" />

      <p className="muted small">
        {mode === 'bug'
          ? !bugFound
            ? hasFixes
              ? 'Schritt 1 von 2: Suche und klicke das fehlerhafte Bauteil direkt im Schaubild an.'
              : 'Suche und klicke das fehlerhafte Bauteil direkt im Schaubild an.'
            : repaired
              ? 'Fehler behoben – die Grafik zeigt jetzt den reparierten Zustand.'
              : `Fehlerhaftes Bauteil „${targetLabel}“ gefunden! Wähle jetzt unten die passende Reparatur.`
          : mode === 'path'
            ? solved
              ? `Pfad vollständig verfolgt (${targetPath.length} Stationen)!`
              : `Klicke die ${targetPath.length} Stationen der Reihe nach direkt im Schaubild an (Schritt ${pathDone.length + 1} von ${targetPath.length}).`
            : hideChips
              ? 'Suche und klicke direkt auf den gesuchten Bereich in der Grafik:'
              : 'Klicke direkt auf den gesuchten Bereich in der Grafik oder wähle unten den Namen:'}
      </p>

      {mode === 'path' && (
        <div className="hotspot-path-trail" aria-label="Pfad-Fortschritt">
          {targetPath.map((pid, idx) => {
            const isDone = idx < pathDone.length;
            const isNow = !solved && idx === pathDone.length;
            return (
              <span key={`${pid}-${idx}`} className={'hotspot-path-pill' + (isDone ? ' done' : isNow ? ' now' : ' todo')}>
                <strong>{idx + 1}</strong>
                <span>{isDone ? partLabel(pathDone[idx]) : isNow ? 'Nächste Station?' : '…'}</span>
              </span>
            );
          })}
        </div>
      )}

      <div ref={stageRef} className="hotspot-svg-stage">
        <div
          className={'hotspot-svg-wrap' + (hideChips && !solved ? ' hotspot-inspect-cursor' : '')}
          onClick={onSvgClick}
          dangerouslySetInnerHTML={{ __html: sanitizeDiagramSvg(svg) }}
        />
        {mode === 'path' &&
          badgeCoords.map((b, idx) => {
            const isLatest = idx === badgeCoords.length - 1;
            return (
              <span
                key={isLatest ? `${b.id}-${pulseKey}` : b.id}
                className={'hotspot-step-badge' + (isLatest ? ' is-latest pulse' : '')}
                style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
                aria-hidden="true"
              >
                {b.step}
                {isLatest && <span className="hotspot-pulse-ring" />}
              </span>
            );
          })}
      </div>

      {hideChips ? (
        <div className="sr-only">
          {parts.map((pt) => (
            <button key={pt.id} type="button" onClick={() => choose(pt.id)} disabled={solved}>
              {pt.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="hotspot-chips" role="radiogroup" aria-label="Bereiche zur Auswahl">
          {parts.map((pt) => {
            const isPicked = picked.toLowerCase() === pt.id.toLowerCase();
            const isRightTarget = checkHotspot(task, pt.id);
            const stateCls = checked
              ? isPicked && okFind
                ? ' ok'
                : isPicked && !okFind
                  ? ' err'
                  : isRightTarget && (prog.shown || prog.dunno)
                    ? ' ok'
                    : ''
              : isPicked
                ? ' picked'
                : '';
            return (
              <button
                key={pt.id}
                type="button"
                role="radio"
                aria-checked={isPicked}
                className={'hotspot-chip' + stateCls}
                onClick={() => choose(pt.id)}
                disabled={solved}
              >
                {pt.label}
              </button>
            );
          })}
        </div>
      )}

      {mode === 'bug' && hasFixes && bugFound && (
        <div className="hotspot-fixes">
          <p className="muted small" style={{ margin: '2px 0 6px' }}>
            <b>Schritt 2 von 2:</b> Bauteil <b>{targetLabel}</b> erkannt – wie behebst du den Fehler?
          </p>
          <div className="choice-grid">
            {task.fixes!.map((fx, idx) => {
              const isRight = (solved || fixPick === task.correctFix) && idx === task.correctFix;
              const isWrong = wrongFixes.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  className={`choice-card spot-fix-btn${isRight ? ' right' : isWrong ? ' wrong' : ''}`}
                  disabled={solved || isWrong}
                  onClick={() => pickFix(idx)}
                >
                  <span className="choice-key">{idx + 1}</span>
                  <span className="grow">
                    <CardContent text={fx} className="inline" />
                  </span>
                  {isRight && <IconCheck size={15} className="choice-state-ico" />}
                  {isWrong && <IconClose size={15} className="choice-state-ico" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <Verdict
        ok={
          solved
            ? true
            : mode === 'find'
              ? checked
                ? okFind
                : null
              : mode === 'bug'
                ? (!bugFound && !!wrongPart) || (bugFound && wrongFixes.length > 0)
                  ? false
                  : null
                : wrongPart && wrongPart !== '__repeat__'
                  ? false
                  : null
        }
        ctx={ctx}
        explain={solved ? task.explain : undefined}
        text={
          solved
            ? mode === 'bug'
              ? 'Bug gefunden & repariert – das System läuft wieder!'
              : mode === 'path'
                ? `Stark! Alle ${targetPath.length} Stationen in der richtigen Reihenfolge gefunden.`
                : undefined
            : mode === 'bug' && !bugFound && wrongPart
              ? `„${partLabel(wrongPart)}“ funktioniert korrekt – suche weiter nach dem eigentlichen Fehler.`
              : mode === 'bug' && bugFound && wrongFixes.length > 0
                ? 'Diese Reparatur löst das Problem noch nicht – prüfe die anderen Optionen.'
                : mode === 'path' && wrongPart && wrongPart !== '__repeat__'
                  ? `„${partLabel(wrongPart)}“ ist noch nicht Station ${pathDone.length + 1} – verfolge den Ablauf genau.`
                  : mode === 'find' && checked && !okFind
                    ? 'Das ist ein anderer Bereich – probiere einen benachbarten Bereich oder schau dir die Grafik nochmal an.'
                    : undefined
        }
      />

      {mode === 'path' && wrongPart === '__repeat__' && !solved && (
        <p className="muted small">Diese Station hast du schon markiert – klicke jetzt auf die nächste Station im Ablauf.</p>
      )}

      {hintsOf(ctx, task.hints)}

      {mode === 'find' && (
        <div className="row-gap">
          <CheckButton ctx={ctx} right={solved} onCheck={checkFind} disabled={!picked} />
        </div>
      )}

      <TaskFooter
        ctx={ctx}
        solution={
          <div>
            {mode === 'path' ? (
              <p>
                <b>Richtiger Pfad:</b> {pathSolutionText}
              </p>
            ) : (
              <p>
                <b>{mode === 'bug' ? 'Fehlerhaftes Bauteil:' : 'Gesuchter Bereich:'}</b> {targetLabel}
              </p>
            )}
            {hasFixes && task.fixes?.[task.correctFix!] && (
              <p>
                <b>Reparatur:</b> <CardContent text={task.fixes[task.correctFix!]} className="inline" />
              </p>
            )}
            <Explain text={task.explain} />
          </div>
        }
        card={() => [
          task.prompt,
          mode === 'path'
            ? `Pfad: ${pathSolutionText}${task.explain ? `\n\n${task.explain}` : ''}`
            : `Bereich: ${targetLabel}${hasFixes && task.fixes?.[task.correctFix!] ? `\nReparatur: ${task.fixes[task.correctFix!]}` : ''}${task.explain ? `\n\n${task.explain}` : ''}`,
        ]}
      />
    </div>
  );
}

// ---------- 2. Shortcut & Command-Palette Task ----------
const IS_MAC_DEFAULT = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);
const KEY_DISTRACTORS = ['P', 'K', 'B', 'F', 'S', 'D', 'Z', 'Enter', 'Space', 'F5', 'F9', '/'];

export function ShortcutTaskView({ ctx, task }: { ctx: TaskCtx; task: ShortcutTask }) {
  const { prog, host, i } = ctx;
  const [mac, setMac] = useState(IS_MAC_DEFAULT);

  // Mode B: Command Palette
  const options = useMemo(() => shuffled(task.paletteOptions ?? [], seedOf(task.prompt + (task.command ?? ''))), [task]);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [pickedCmd, setPickedCmd] = useState(() => (prog.solved ? (task.command ?? '') : ''));
  const [checked, setChecked] = useState(!!prog.solved);

  // Mode A: Keyboard shortcut capture + clickable Tasten-Baukasten
  const [combo, setCombo] = useState<string[]>(() => (prog.solved ? ((mac && task.macKeys?.length ? task.macKeys : task.keys) ?? []) : []));
  const [listening, setListening] = useState(false);

  const filteredOpts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.toLowerCase().includes(q));
  }, [options, query]);

  const targetKeys = (mac && task.macKeys?.length ? task.macKeys : task.keys) ?? [];
  const mainKeyOptions = useMemo(() => {
    const targetMains = targetKeys.map(normalizeKeyToken).filter((k) => !['Ctrl', 'Cmd', 'Alt', 'Shift'].includes(k));
    const pool = [...new Set([...targetMains, ...KEY_DISTRACTORS])];
    return shuffled(pool, seedOf(task.prompt)).slice(0, 8);
  }, [targetKeys, task.prompt]);

  const ok =
    checked &&
    (task.mode === 'palette'
      ? checkShortcut(task, pickedCmd, mac)
      : checkShortcut(task, combo, mac));

  const submitKeys = (nextCombo = combo) => {
    if (!nextCombo.length || prog.solved) return;
    const right = checkShortcut(task, nextCombo, mac);
    setChecked(true);
    setListening(false);
    host.progress(i, {
      tries: prog.tries + 1,
      ...(right ? { solved: true } : { last: nextCombo.map((k) => formatShortcutKey(k, mac)).join(' + ') }),
    });
  };

  const submitPalette = (cmd = pickedCmd) => {
    if (!cmd || prog.solved) return;
    setPickedCmd(cmd);
    const right = checkShortcut(task, cmd, mac);
    setChecked(true);
    host.progress(i, {
      tries: prog.tries + 1,
      ...(right ? { solved: true } : { last: `> ${cmd}` }),
    });
  };

  const onPadKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (prog.solved) return;
    e.preventDefault();
    e.stopPropagation();
    const parts: string[] = [];
    if (e.ctrlKey) parts.push('Ctrl');
    if (e.metaKey) parts.push('Cmd');
    if (e.altKey) parts.push('Alt');
    if (e.shiftKey) parts.push('Shift');
    const normK = normalizeKeyToken(e.key);
    if (normK && !['Ctrl', 'Cmd', 'Alt', 'Shift'].includes(normK)) {
      parts.push(normK);
      const next = normalizeShortcut(parts).split('+').filter(Boolean);
      setCombo(next);
      setChecked(false);
    } else if (parts.length) {
      setCombo(parts);
      setChecked(false);
    }
  };

  const toggleKeyChip = (tok: string) => {
    if (prog.solved) return;
    const norm = normalizeKeyToken(tok);
    const isMod = ['Ctrl', 'Cmd', 'Alt', 'Shift'].includes(norm);
    setChecked(false);
    setCombo((cur) => {
      if (isMod) {
        return cur.includes(norm) ? cur.filter((x) => x !== norm) : [...cur, norm];
      }
      const modsOnly = cur.filter((x) => ['Ctrl', 'Cmd', 'Alt', 'Shift'].includes(x));
      return cur.includes(norm) ? modsOnly : [...modsOnly, norm];
    });
  };

  if (task.mode === 'palette') {
    const onPaletteKey = (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((x) => Math.min(Math.max(0, filteredOpts.length - 1), x + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((x) => Math.max(0, x - 1));
      } else if (e.key === 'Enter' && filteredOpts[activeIdx]) {
        e.preventDefault();
        submitPalette(filteredOpts[activeIdx]);
      }
    };
    return (
      <div className="practice-task shortcut-task">
        <div className="row-between" style={{ gap: 8 }}>
          <CardContent text={task.prompt} className="practice-problem" />
          {task.context && <span className="badge">{task.context}</span>}
        </div>
        <div className="cmd-palette">
          <div className="cmd-palette-input-row">
            <span className="cmd-palette-chevron">&gt;</span>
            <input
              type="text"
              className="cmd-palette-input"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIdx(0);
              }}
              onKeyDown={onPaletteKey}
              placeholder="Befehl eintippen oder unten anklicken …"
              disabled={!!prog.solved}
              aria-label="Command Palette"
            />
            <IconSearch size={14} className="muted" />
          </div>
          <div className="cmd-palette-list" role="listbox" aria-label="Befehlsauswahl">
            {filteredOpts.length === 0 ? (
              <div className="cmd-palette-empty muted small">Kein passender Befehl gefunden.</div>
            ) : (
              filteredOpts.map((opt, idx) => {
                const selected = pickedCmd === opt;
                const rightOpt = opt.toLowerCase() === (task.command ?? '').toLowerCase();
                const cls = [
                  'cmd-palette-item',
                  idx === activeIdx ? 'active' : '',
                  checked && selected && ok ? 'ok' : '',
                  checked && selected && !ok ? 'err' : '',
                  checked && !ok && prog.shown && rightOpt ? 'ok' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    key={opt}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={cls}
                    disabled={!!prog.solved}
                    onClick={() => submitPalette(opt)}
                  >
                    <span>{opt}</span>
                    {checked && selected && (ok ? <IconCheck size={14} /> : <IconClose size={14} />)}
                  </button>
                );
              })
            )}
          </div>
        </div>
        <Verdict
          ok={checked ? ok : null}
          ctx={ctx}
          explain={checked && ok ? task.explain : undefined}
          text={checked && !ok ? `„${pickedCmd}“ führt eine andere Aktion aus.` : undefined}
        />
        {hintsOf(ctx, task.hints)}
        <TaskFooter
          ctx={ctx}
          solution={
            <p>
              <b>Gesuchter Befehl:</b> <code>&gt; {task.command}</code>
              {task.explain ? <><br /><Explain text={task.explain} /></> : null}
            </p>
          }
          card={() => [task.prompt, `Command Palette: > ${task.command ?? ''}${task.explain ? `\n\n${task.explain}` : ''}`]}
        />
      </div>
    );
  }

  const solutionStr = targetKeys.map((k) => formatShortcutKey(k, mac)).join(' + ');

  return (
    <div className="practice-task shortcut-task">
      <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
        <CardContent text={task.prompt} className="practice-problem" />
        <div className="shortcut-os-toggle" role="group" aria-label="Tastaturlayout wählen">
          <button type="button" className={'btn sm ' + (!mac ? 'primary' : 'ghost')} onClick={() => setMac(false)}>
            Windows / Linux
          </button>
          <button type="button" className={'btn sm ' + (mac ? 'primary' : 'ghost')} onClick={() => setMac(true)}>
            macOS
          </button>
        </div>
      </div>

      <div
        tabIndex={prog.solved ? -1 : 0}
        role="textbox"
        aria-label="Tastenkürzel drücken"
        className={`shortcut-pad${listening ? ' listening' : ''}${checked ? (ok ? ' ok' : ' err') : ''}`}
        onFocus={() => !prog.solved && setListening(true)}
        onBlur={() => setListening(false)}
        onKeyDown={onPadKeyDown}
      >
        {combo.length > 0 ? (
          <div className="kbd-combo">
            {normalizeShortcut(combo)
              .split('+')
              .filter(Boolean)
              .map((tok, idx, arr) => (
                <span key={tok} className="kbd-seq">
                  <kbd className="kbd-cap">{formatShortcutKey(tok, mac)}</kbd>
                  {idx < arr.length - 1 && <span className="kbd-plus">+</span>}
                </span>
              ))}
          </div>
        ) : (
          <span className="muted">
            {listening ? 'Drücke jetzt deine Tastenkombination …' : 'Hier klicken & Tastenkürzel drücken – oder unten Tasten antippen'}
          </span>
        )}
        {combo.length > 0 && !prog.solved && (
          <button
            type="button"
            className="btn ghost sm"
            onClick={(e) => {
              e.stopPropagation();
              setCombo([]);
              setChecked(false);
            }}
          >
            Löschen
          </button>
        )}
      </div>

      {!prog.solved && (
        <div className="shortcut-builder">
          <small className="muted">Tasten-Baukasten (auch für reservierte Browser-Kürzel):</small>
          <div className="shortcut-chip-row">
            {(mac ? ['Cmd', 'Ctrl', 'Alt', 'Shift'] : ['Ctrl', 'Alt', 'Shift']).map((mod) => (
              <button
                key={mod}
                type="button"
                className={'kbd-chip mod' + (combo.includes(mod) ? ' on' : '')}
                onClick={() => toggleKeyChip(mod)}
              >
                {formatShortcutKey(mod, mac)}
              </button>
            ))}
            {mainKeyOptions.map((k) => (
              <button
                key={k}
                type="button"
                className={'kbd-chip' + (combo.includes(k) ? ' on' : '')}
                onClick={() => toggleKeyChip(k)}
              >
                {formatShortcutKey(k, mac)}
              </button>
            ))}
          </div>
        </div>
      )}

      <Verdict
        ok={checked ? ok : null}
        ctx={ctx}
        explain={checked && ok ? task.explain : undefined}
        text={checked && !ok ? 'Diese Kombination passt noch nicht ganz.' : undefined}
      />
      {hintsOf(ctx, task.hints)}
      <div className="row-gap">
        <CheckButton ctx={ctx} right={!!prog.solved} onCheck={() => submitKeys(combo)} disabled={!combo.length} />
      </div>
      <TaskFooter
        ctx={ctx}
        solution={
          <p>
            <b>Richtiges Kürzel ({mac ? 'macOS' : 'Windows/Linux'}):</b> <code>{solutionStr}</code>
            {task.explain ? <><br /><Explain text={task.explain} /></> : null}
          </p>
        }
        card={() => [task.prompt, `${solutionStr}${task.explain ? `\n\n${task.explain}` : ''}`]}
      />
    </div>
  );
}

// ---------- 3. Embedded Interactive Terminal Task ----------
export function TerminalTaskView({ ctx, task }: { ctx: TaskCtx; task: TerminalTask }) {
  const { prog, host, i } = ctx;
  const [simState, setSimState] = useState<LinuxState>(() => createLinuxStateWithFiles(task.files, task.cwd));
  const [outputs, setOutputs] = useState<string[]>([]);
  const [checked, setChecked] = useState(!!prog.solved);

  useEffect(() => {
    setSimState(createLinuxStateWithFiles(task.files, task.cwd));
    setOutputs([]);
    setChecked(!!prog.solved);
  }, [task]);

  const checkResult = useMemo(
    () => verifyTerminalChecks(simState, outputs, task.checks, task.cwd),
    [simState, outputs, task.checks, task.cwd],
  );

  const quick = useMemo(() => {
    const cmds = ['ls', 'pwd', 'git status'];
    if (task.solution) {
      const firstWord = task.solution.trim().split(/\s+/)[0];
      if (firstWord && !cmds.includes(firstWord)) cmds.push(firstWord);
    }
    return cmds;
  }, [task.solution]);

  const checkNow = (nextState = simState, nextOutputs = outputs) => {
    if (prog.solved) return;
    const res = verifyTerminalChecks(nextState, nextOutputs, task.checks, task.cwd);
    setChecked(true);
    const ran = nextState.history[nextState.history.length - 1] || '(kein Befehl)';
    host.progress(i, {
      tries: prog.tries + 1,
      ...(res.ok ? { solved: true } : { last: ran }),
    });
  };

  return (
    <div className="practice-task terminal-task">
      <CardContent text={task.prompt} className="practice-problem" />
      <TerminalShell
        initialFiles={task.files}
        initialCwd={task.cwd}
        quickCommands={quick}
        disabled={!!prog.solved}
        onStateChange={(st, out) => {
          setSimState(st);
          setOutputs(out);
          setChecked(false);
          const autoRes = verifyTerminalChecks(st, out, task.checks, task.cwd);
          if (autoRes.ok && !prog.solved) {
            setChecked(true);
            host.progress(i, { tries: prog.tries + 1, solved: true });
          }
        }}
      />
      <ul className="term-checks">
        {checkResult.details.map((d, idx) => (
          <li key={idx} className={d.ok ? 'ok' : ''}>
            {d.ok ? <IconCheck size={14} /> : <span className="term-check-dot" aria-hidden="true" />}
            <span>{d.label}</span>
          </li>
        ))}
      </ul>
      <Verdict
        ok={prog.solved ? true : checked ? checkResult.ok : null}
        ctx={ctx}
        explain={prog.solved ? task.explain : undefined}
        text={checked && !checkResult.ok ? `${checkResult.passed} von ${checkResult.total} Zielen erfüllt.` : undefined}
      />
      {hintsOf(ctx, task.hints)}
      <div className="row-gap">
        <CheckButton ctx={ctx} right={!!prog.solved} onCheck={() => checkNow()} />
      </div>
      <TaskFooter
        ctx={ctx}
        solution={
          <div>
            <pre className="code" dangerouslySetInnerHTML={{ __html: esc(task.solution) }} />
            <Explain text={task.explain} />
          </div>
        }
        card={() => [task.prompt, `${task.solution}${task.explain ? `\n\n${task.explain}` : ''}`]}
      />
    </div>
  );
}
