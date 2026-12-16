import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { createLinuxStateWithFiles, execLinuxCommand, type LinuxState } from '../../lib/linuxSim';
import type { LabSpec } from '../../lib/practice';
import { IconRefresh, IconSend } from '../Icons';

type LogEntry = { kind: 'cmd' | 'out' | 'err'; cwd?: string; text: string };

function splitSequentialAnds(raw: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      if (ch === quote) quote = null;
      cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === '&' && raw[i + 1] === '&') {
      if (cur.trim()) parts.push(cur.trim());
      cur = '';
      i++;
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

export function TerminalShell({
  initialFiles,
  initialCwd,
  starter,
  quickCommands = ['ls -la', 'pwd', 'git status', 'help'],
  onStateChange,
  disabled,
}: {
  initialFiles?: Record<string, string>;
  initialCwd?: string;
  starter?: string;
  quickCommands?: string[];
  onStateChange?: (state: LinuxState, outputs: string[]) => void;
  disabled?: boolean;
}) {
  const [sim, setSim] = useState<LinuxState>(() => createLinuxStateWithFiles(initialFiles, initialCwd));
  const [log, setLog] = useState<LogEntry[]>(() => [
    {
      kind: 'out',
      text: `Offline-Sandbox bereit in ${initialCwd || '/home/learner'} · Gib 'ls', 'git status' oder 'help' ein.`,
    },
  ]);
  const [outputs, setOutputs] = useState<string[]>([]);
  const [input, setInput] = useState(starter ?? '');
  const [histIdx, setHistIdx] = useState<number>(-1);
  const screenRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (screenRef.current) screenRef.current.scrollTop = screenRef.current.scrollHeight;
  }, [log]);

  const runLine = (rawLine: string) => {
    const line = rawLine.trim();
    if (!line || disabled) return;
    const cmds = splitSequentialAnds(line);
    let cur = sim;
    const nextEntries: LogEntry[] = [{ kind: 'cmd', cwd: cur.cwd, text: line }];
    const newOutputs: string[] = [];
    let cleared = false;

    for (const c of cmds) {
      const res = execLinuxCommand(cur, c);
      cur = res.state;
      if (res.clear) {
        cleared = true;
        break;
      }
      if (res.output) {
        newOutputs.push(res.output);
        nextEntries.push({ kind: res.exitCode === 0 ? 'out' : 'err', text: res.output });
      }
      if (res.exitCode !== 0) break;
    }

    const mergedOutputs = [...outputs, ...newOutputs];
    setSim(cur);
    setOutputs(mergedOutputs);
    setLog((prev) => (cleared ? [] : [...prev, ...nextEntries].slice(-80)));
    setInput('');
    setHistIdx(-1);
    onStateChange?.(cur, mergedOutputs);
  };

  const reset = () => {
    const fresh = createLinuxStateWithFiles(initialFiles, initialCwd);
    setSim(fresh);
    setOutputs([]);
    setLog([{ kind: 'out', text: `Zurückgesetzt (${fresh.cwd}).` }]);
    setInput(starter ?? '');
    setHistIdx(-1);
    onStateChange?.(fresh, []);
    inputRef.current?.focus();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    runLine(input);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      if (!sim.history.length) return;
      e.preventDefault();
      const nextIdx = histIdx < 0 ? sim.history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(nextIdx);
      setInput(sim.history[nextIdx] ?? '');
    } else if (e.key === 'ArrowDown') {
      if (histIdx < 0) return;
      e.preventDefault();
      if (histIdx >= sim.history.length - 1) {
        setHistIdx(-1);
        setInput('');
      } else {
        const nextIdx = histIdx + 1;
        setHistIdx(nextIdx);
        setInput(sim.history[nextIdx] ?? '');
      }
    }
  };

  const shortCwd = sim.cwd.replace('/home/learner', '~');

  return (
    <div className="term-lab">
      <div className="term-toolbar">
        <div className="term-quick-row">
          {quickCommands.map((cmd) => (
            <button
              key={cmd}
              type="button"
              className="btn ghost sm term-quick-chip"
              disabled={disabled}
              onClick={() => {
                setInput(cmd);
                inputRef.current?.focus();
              }}
            >
              <code>{cmd}</code>
            </button>
          ))}
        </div>
        <button type="button" className="btn ghost sm" onClick={reset} title="Sandbox zurücksetzen">
          <IconRefresh size={13} /> Reset
        </button>
      </div>
      <div
        ref={screenRef}
        className="term-screen"
        onClick={() => inputRef.current?.focus()}
        role="log"
        aria-live="polite"
      >
        {log.map((entry, idx) => (
          <div key={idx} className={`term-line ${entry.kind}`}>
            {entry.kind === 'cmd' ? (
              <>
                <span className="term-user">
                  {sim.user}@{sim.host}:{entry.cwd?.replace('/home/learner', '~') ?? shortCwd}$
                </span>{' '}
                <span>{entry.text}</span>
              </>
            ) : (
              <pre>{entry.text}</pre>
            )}
          </div>
        ))}
        <form className="term-prompt-row" onSubmit={onSubmit}>
          <span className="term-user">
            {sim.user}@{sim.host}:{shortCwd}$
          </span>
          <input
            ref={inputRef}
            type="text"
            className="term-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={disabled}
            placeholder="Befehl eingeben (z. B. ls, git status) …"
            aria-label="Terminal-Befehl"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="btn primary sm term-run-btn" disabled={disabled || !input.trim()} aria-label="Befehl ausführen">
            <IconSend size={13} />
          </button>
        </form>
      </div>
    </div>
  );
}

export function TerminalLabView({ spec }: { spec: Extract<LabSpec, { type: 'terminal' }> }) {
  return (
    <TerminalShell
      initialFiles={spec.files}
      initialCwd={spec.cwd}
      starter={spec.starter}
    />
  );
}
