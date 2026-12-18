import { useEffect, useMemo, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { PALETTES, renderDiagram } from '../../lib/diagram';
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

// ---------- 1. Hotspot Click Task (workspace / preset / illustration) ----------
export function HotspotTaskView({ ctx, task }: { ctx: TaskCtx; task: HotspotTask }) {
  const { prog, host, i } = ctx;
  const theme = useResolvedTheme();
  const parts = useMemo(() => diagramClickableParts(task.diagram), [task.diagram]);
  const [picked, setPicked] = useState<string>(() => (prog.solved ? task.targetId : ''));
  const [checked, setChecked] = useState<boolean>(!!prog.solved);

  const ok = checked && checkHotspot(task, picked);
  const focusId = checked && !ok ? task.targetId : picked || undefined;

  const svg = useMemo(
    () =>
      renderDiagram(task.diagram, PALETTES[theme], {
        ...(focusId ? { focus: focusId } : {}),
      }),
    [task.diagram, theme, focusId],
  );

  const choose = (partId: string) => {
    if (prog.solved) return;
    setPicked(partId);
    setChecked(false);
  };

  const onSvgClick = (e: MouseEvent<HTMLDivElement>) => {
    const hit = (e.target as Element | null)?.closest?.('[data-part]')?.getAttribute('data-part');
    if (hit) choose(hit);
  };

  const check = () => {
    if (!picked) return;
    const right = checkHotspot(task, picked);
    setChecked(true);
    const label = parts.find((p) => p.id.toLowerCase() === picked.toLowerCase())?.label ?? picked;
    host.progress(i, {
      tries: prog.tries + 1,
      ...(right ? { solved: true } : { last: label, mistake: undefined }),
    });
  };

  const targetLabel = parts.find((p) => p.id.toLowerCase() === task.targetId.toLowerCase())?.label ?? task.targetId;

  return (
    <div className="practice-task hotspot-task">
      <CardContent text={task.prompt} className="practice-problem" />
      <p className="muted small">Klicke direkt auf den gesuchten Bereich in der Grafik oder wähle unten den Namen:</p>
      <div className="hotspot-svg-wrap" onClick={onSvgClick} dangerouslySetInnerHTML={{ __html: sanitizeDiagramSvg(svg) }} />
      <div className="hotspot-chips" role="radiogroup" aria-label="Bereiche zur Auswahl">
        {parts.map((pt) => {
          const isPicked = picked.toLowerCase() === pt.id.toLowerCase();
          const isRightTarget = checkHotspot(task, pt.id);
          const stateCls = checked
            ? isPicked && ok
              ? ' ok'
              : isPicked && !ok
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
              disabled={!!prog.solved}
            >
              {pt.label}
            </button>
          );
        })}
      </div>
      <Verdict
        ok={checked ? ok : null}
        ctx={ctx}
        explain={checked && ok ? task.explain : undefined}
        text={checked && !ok ? 'Das ist ein anderer Bereich – probiere einen benachbarten Bereich oder schau dir die Grafik nochmal an.' : undefined}
      />
      {hintsOf(ctx, task.hints)}
      <div className="row-gap">
        <CheckButton ctx={ctx} right={!!prog.solved} onCheck={check} disabled={!picked} />
      </div>
      <TaskFooter
        ctx={ctx}
        solution={
          <div>
            <p>
              <b>Gesuchter Bereich:</b> {targetLabel}
            </p>
            <Explain text={task.explain} />
          </div>
        }
        card={() => [task.prompt, `Bereich: ${targetLabel}${task.explain ? `\n\n${task.explain}` : ''}`]}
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
      ...(right ? { solved: true } : { last: nextCombo.map((k) => formatShortcutKey(k, mac)).join(' + '), mistake: undefined }),
    });
  };

  const submitPalette = (cmd = pickedCmd) => {
    if (!cmd || prog.solved) return;
    setPickedCmd(cmd);
    const right = checkShortcut(task, cmd, mac);
    setChecked(true);
    host.progress(i, {
      tries: prog.tries + 1,
      ...(right ? { solved: true } : { last: `> ${cmd}`, mistake: undefined }),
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
      ...(res.ok ? { solved: true } : { last: ran, mistake: undefined }),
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
