import { useEffect, useRef, useState } from 'react';
import { installPack } from '../../lib/addons';
import {
  createInitialLinuxState,
  execLinuxCommand,
  LINUX_CHALLENGES,
  loadSolvedLinuxIds,
  markLinuxSolved,
  type LinuxState,
} from '../../lib/linuxSim';
import { useInstalledPacks } from '../../lib/packHooks';
import { addXp } from '../../lib/store';
import { playUi } from '../../lib/uiSound';
import { IconCheck, IconPlay, IconRefresh, IconSparkle } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

type TermEntry = { kind: 'cmd' | 'out' | 'err'; prompt?: string; text: string };

const QUICK_CMDS = ['ls -la', 'cat logs/auth.log', 'grep Failed logs/auth.log', 'ps', 'git log', 'help'];

/**
 * Interactive Linux / Bash Sandbox Tool (Phase 5 of Merkora Add-ons):
 * Authentic terminal prompt, virtual filesystem, pipes & redirection, command history (Up/Down),
 * and 5 hands-on IT/Cybersecurity challenges with XP verification.
 */
export function LinuxSandboxTool() {
  const installedPacks = useInstalledPacks();
  const packInstalled = installedPacks.includes('pack-linux-sandbox');
  const [vm, setVm] = useState<LinuxState>(createInitialLinuxState);
  const [log, setLog] = useState<TermEntry[]>([
    {
      kind: 'out',
      text: 'Merkora Linux Sandbox v24.04 LTS (100 % offline)\nGib `help` ein oder starte eine Challenge rechts/unten.',
    },
  ]);
  const [cmdInput, setCmdInput] = useState('');
  const [histIdx, setHistIdx] = useState(-1);
  const [activeChallengeId, setActiveChallengeId] = useState(LINUX_CHALLENGES[0].id);
  const [solvedIds, setSolvedIds] = useState<string[]>(loadSolvedLinuxIds);
  const [checkMsg, setCheckMsg] = useState<{ ok: boolean; detail: string } | null>(null);
  const outRef = useRef<HTMLDivElement>(null);

  const activeChallenge = LINUX_CHALLENGES.find((c) => c.id === activeChallengeId) ?? LINUX_CHALLENGES[0];

  useEffect(() => {
    if (outRef.current) {
      outRef.current.scrollTop = outRef.current.scrollHeight;
    }
  }, [log]);

  const shortCwd = vm.cwd.startsWith('/home/learner') ? `~${vm.cwd.slice('/home/learner'.length)}` || '~' : vm.cwd;
  const promptText = `${vm.user}@${vm.host}:${shortCwd}$`;

  const runCmd = (raw: string) => {
    const line = raw.trim();
    const curPrompt = promptText;
    const res = execLinuxCommand(vm, line);
    setVm(res.state);
    setHistIdx(-1);
    setCmdInput('');
    if (res.clear) {
      setLog([]);
      return;
    }
    setLog((prev) => {
      const next: TermEntry[] = [...prev, { kind: 'cmd', prompt: curPrompt, text: raw }];
      if (res.output) {
        next.push({ kind: res.exitCode === 0 ? 'out' : 'err', text: res.output });
      }
      return next.slice(-120);
    });
  };

  const handleCheckChallenge = () => {
    const res = activeChallenge.verify(vm);
    setCheckMsg(res);
    if (res.ok) {
      playUi('level');
      if (!solvedIds.includes(activeChallenge.id)) {
        setSolvedIds(markLinuxSolved(activeChallenge.id));
        addXp(25);
      }
    } else {
      playUi('wrong');
    }
  };

  const resetSandbox = () => {
    setVm(createInitialLinuxState());
    setLog([{ kind: 'out', text: 'Sandbox zurückgesetzt. Dateisystem im Ausgangszustand.' }]);
    setCheckMsg(null);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!vm.history.length) return;
      const nextIdx = histIdx < 0 ? vm.history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(nextIdx);
      setCmdInput(vm.history[nextIdx] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx < 0) return;
      const nextIdx = histIdx + 1;
      if (nextIdx >= vm.history.length) {
        setHistIdx(-1);
        setCmdInput('');
      } else {
        setHistIdx(nextIdx);
        setCmdInput(vm.history[nextIdx] ?? '');
      }
    }
  };

  return (
    <section className="panel linux-sandbox-panel">
      <div className="panel-head">
        <div>
          <h2>Linux-Terminal &amp; Bash-Sandbox</h2>
          <p className="muted small">
            Virtuelles Dateisystem mit Pipes (`|`), Umleitung (`&gt;`), `grep`, `chmod`, `find`, `git` &amp; 5 Forensik-/DevOps-Challenges.
          </p>
        </div>
        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          {!packInstalled && (
            <button type="button" className="btn outline sm" onClick={() => installPack('pack-linux-sandbox')}>
              <IconSparkle size={13} /> Als Pack aktivieren
            </button>
          )}
          <span className="pill">
            {solvedIds.length} / {LINUX_CHALLENGES.length} Challenges
          </span>
          <button type="button" className="btn ghost sm" onClick={resetSandbox}>
            <IconRefresh size={13} /> FS-Reset
          </button>
        </div>
      </div>

      <div className="linux-layout">
        <div className="linux-term-wrap">
          <div className="linux-term-bar">
            <span className="linux-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <small>{promptText}</small>
          </div>
          <div className="linux-term-out" ref={outRef}>
            {log.map((item, idx) => (
              <div key={idx} className={`linux-line ${item.kind}`}>
                {item.prompt && <span className="linux-prompt">{item.prompt} </span>}
                <span>{item.text}</span>
              </div>
            ))}
          </div>
          <form
            className="linux-term-form"
            onSubmit={(e) => {
              e.preventDefault();
              runCmd(cmdInput);
            }}
          >
            <span className="linux-prompt">{promptText}</span>
            <input
              type="text"
              className="linux-term-input"
              aria-label="Linux Befehl"
              placeholder="Befehl eingeben (z. B. ls -la) …"
              autoComplete="off"
              spellCheck={false}
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              onKeyDown={onKeyDown}
            />
            <button type="submit" className="btn sm">
              <IconPlay size={12} /> Ausführen
            </button>
          </form>
          <div className="linux-quick-chips">
            {QUICK_CMDS.map((c) => (
              <button key={c} type="button" className="chip sm" onClick={() => runCmd(c)}>
                <code>{c}</code>
              </button>
            ))}
            {vm.history.length > 0 && (
              <SaveCardButton
                compact
                label="Befehl merken"
                front={`Linux-Befehl: \`${vm.history[vm.history.length - 1]}\``}
                back={
                  (() => {
                    const lastOut = [...log].reverse().find((e) => e.kind === 'out' || e.kind === 'err');
                    return lastOut
                      ? `Ausgabe:\n\`\`\`\n${lastOut.text.slice(0, 500)}\n\`\`\``
                      : `Ausgeführt in ${shortCwd}`;
                  })()
                }
              />
            )}
          </div>
        </div>

        <aside className="linux-challenges">
          <div className="linux-ch-tabs">
            {LINUX_CHALLENGES.map((c, idx) => {
              const done = solvedIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`chip sm${c.id === activeChallenge.id ? ' on' : ''}`}
                  onClick={() => {
                    setActiveChallengeId(c.id);
                    setCheckMsg(null);
                  }}
                >
                  {done && <IconCheck size={11} />} #{idx + 1}
                </button>
              );
            })}
          </div>
          <div className="linux-ch-card">
            <div className="row-gap between">
              <b>{activeChallenge.title}</b>
              <span className="mission-card-diff">{activeChallenge.difficulty}</span>
            </div>
            <p className="small muted">{activeChallenge.brief}</p>
            <small className="muted linux-ch-hint">{activeChallenge.hint}</small>
            <div className="row-gap" style={{ marginTop: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn sm" onClick={handleCheckChallenge}>
                <IconCheck size={13} /> Prüfen (+25 XP)
              </button>
              <SaveCardButton
                compact
                front={`Linux-Challenge: ${activeChallenge.title}\n${activeChallenge.brief}`}
                back={`${activeChallenge.hint}${vm.history.length ? `\n\nLetzter Befehl:\n\`${vm.history[vm.history.length - 1]}\`` : ''}`}
              />
            </div>
            {checkMsg && (
              <div className={checkMsg.ok ? 'form-ok' : 'form-error'} style={{ marginTop: 8 }}>
                {checkMsg.detail}
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}

export default LinuxSandboxTool;
