/**
 * Pure Offline Interactive Linux / Bash Sandbox (Phase 5 of Merkora Add-ons):
 * Virtual in-memory POSIX-like filesystem, command parser (pipes `|`, `>`, `>>`, quotes),
 * core shell tools (`ls`, `cd`, `pwd`, `cat`, `grep`, `find`, `mkdir`, `touch`, `rm`, `cp`, `mv`,
 * `chmod`, `echo`, `head`, `tail`, `wc`, `sort`, `uniq`, `ps`, `ping`, `curl`, `git`), and
 * 5 verifiable Cybersecurity / DevOps terminal challenges.
 * 100% pure & Node-safe – tested in scripts/test-srs.mts.
 */

export type VfsNode = {
  type: 'dir' | 'file';
  mode: string; // e.g. 'rwxr-xr-x' or 'rw-r--r--'
  content?: string;
  children?: Record<string, VfsNode>;
};

export type GitRepoState = {
  branch: string;
  branches: string[];
  staged: string[];
  commits: { id: string; msg: string; files: string[] }[];
};

export type LinuxState = {
  cwd: string;
  user: string;
  host: string;
  root: VfsNode;
  history: string[];
  git?: GitRepoState;
};

export type TerminalCheck =
  | { kind: 'fileExists'; path: string; label?: string }
  | { kind: 'dirExists'; path: string; label?: string }
  | { kind: 'fileContains'; path: string; text: string; label?: string }
  | { kind: 'cwdIs'; path: string; label?: string }
  | { kind: 'commandRan'; pattern: string; label?: string }
  | { kind: 'outputContains'; text: string; label?: string };

export type LinuxCommandResult = {
  state: LinuxState;
  output: string;
  clear?: boolean;
  exitCode: number;
};

export type LinuxChallenge = {
  id: string;
  title: string;
  difficulty: 'basis' | 'mittel' | 'profi';
  brief: string;
  hint: string;
  verify: (state: LinuxState) => { ok: boolean; detail: string };
};

const HOME_PATH = '/home/learner';
const SOLVED_KEY = 'merkora.linuxSolved.v1';

function dir(children: Record<string, VfsNode>, mode = 'rwxr-xr-x'): VfsNode {
  return { type: 'dir', mode, children };
}

function file(content: string, mode = 'rw-r--r--'): VfsNode {
  return { type: 'file', mode, content };
}

export function createInitialLinuxState(): LinuxState {
  const root = dir({
    etc: dir({
      hosts: file('127.0.0.1 localhost\n10.0.2.15 api.internal.local\n93.184.216.34 portal.merkora.local\n'),
      'os-release': file('NAME="Merkora Linux"\nVERSION="24.04 LTS (Offline Sandbox)"\nID=merkora\n'),
    }),
    home: dir({
      learner: dir({
        '.env': file('API_ENV=sandbox\nJWT_SECRET=merkora-demo-key-42\nPORT=8080\n', 'rw-------'),
        notes: dir({
          'readme.txt': file(
            'Willkommen in der Merkora Linux-Sandbox!\nTeste ls -la, cat logs/auth.log, grep, Pipes | und Umleitung >.\n',
          ),
        }),
        logs: dir({
          'auth.log': file(
            [
              'Dec 03 08:11:04 srv sshd[1021]: Accepted publickey for deploy from 10.0.1.8 port 51204',
              'Dec 03 08:14:19 srv sshd[1044]: Failed password for invalid user admin from 203.0.113.77 port 49112',
              'Dec 03 08:14:22 srv sshd[1044]: Failed password for root from 203.0.113.77 port 49112',
              'Dec 03 08:14:25 srv sshd[1044]: Failed password for ubuntu from 203.0.113.77 port 49112',
              'Dec 03 08:20:01 srv cron[1102]: pam_unix(cron:session): session opened for user root',
            ].join('\n') + '\n',
          ),
          'access.log': file(
            [
              '10.0.1.5 - "GET /index.html HTTP/1.1" 200 1840',
              '10.0.1.9 - "GET /api/cards HTTP/1.1" 200 4120',
              '203.0.113.77 - "POST /wp-login.php HTTP/1.1" 404 312',
              '10.0.1.12 - "GET /api/broken HTTP/1.1" 500 98',
              '203.0.113.77 - "GET /.env HTTP/1.1" 403 185',
              '10.0.1.18 - "GET /api/timeout HTTP/1.1" 502 140',
            ].join('\n') + '\n',
          ),
        }),
        scripts: dir({
          'deploy.sh': file('#!/bin/bash\necho "Deploying Merkora service..."\n', 'rw-r--r--'),
        }),
        projects: dir({
          webapp: dir({
            'README.md': file('# WebApp Sandbox\nLokaler Service auf Port 3000.\n'),
            'app.ts': file('export const version = "1.2.0";\nconsole.log("ready");\n'),
          }),
        }),
      }),
    }),
    var: dir({
      tmp: dir({}),
    }),
  });

  return {
    cwd: HOME_PATH,
    user: 'learner',
    host: 'merkora',
    root,
    history: [],
  };
}

function cloneGit(g?: GitRepoState): GitRepoState | undefined {
  if (!g) return undefined;
  return {
    branch: g.branch,
    branches: [...g.branches],
    staged: [...g.staged],
    commits: g.commits.map((c) => ({ ...c, files: [...c.files] })),
  };
}

function ensureDirPath(root: VfsNode, absPath: string) {
  const parts = absPath.split('/').filter(Boolean);
  let cur = root;
  for (const seg of parts) {
    if (cur.type !== 'dir') return null;
    if (!cur.children) cur.children = {};
    if (!cur.children[seg]) cur.children[seg] = dir({});
    cur = cur.children[seg];
  }
  return cur;
}

/**
 * Builds an isolated virtual filesystem for skill terminal tasks & embedded labs,
 * populating custom starter files and starting working directory. Pure – tested.
 */
export function createLinuxStateWithFiles(files?: Record<string, string>, cwd = HOME_PATH): LinuxState {
  const root = dir({
    etc: dir({
      hosts: file('127.0.0.1 localhost\n'),
    }),
    home: dir({
      learner: dir({}),
    }),
    var: dir({
      tmp: dir({}),
    }),
  });
  const startCwd = cwd.startsWith('/') || cwd.startsWith('~') ? resolvePath(HOME_PATH, cwd) : resolvePath(HOME_PATH, cwd);
  ensureDirPath(root, startCwd);

  if (files) {
    for (const [rawPath, content] of Object.entries(files)) {
      const abs = resolvePath(startCwd, rawPath);
      const { parentPath, name } = splitParent(abs);
      if (!name) continue;
      ensureDirPath(root, parentPath);
      writeVfsFile(root, abs, String(content ?? ''), false);
    }
  }

  return {
    cwd: startCwd,
    user: 'learner',
    host: 'merkora',
    root,
    history: [],
    git: files && Object.keys(files).some((k) => k.startsWith('.git/') || k === '.git')
      ? { branch: 'main', branches: ['main'], staged: [], commits: [{ id: '82b1e04', msg: 'init: project start', files: [] }] }
      : undefined,
  };
}

/** Checks a terminal state and command/output history against `TerminalCheck` criteria. Pure – tested. */
export function verifyTerminalChecks(
  state: LinuxState,
  outputs: string[],
  checks: TerminalCheck[],
  baseCwd = HOME_PATH,
): { ok: boolean; passed: number; total: number; details: { label: string; ok: boolean }[] } {
  const base = resolvePath(HOME_PATH, baseCwd);
  const defaultLabel = (c: TerminalCheck): string => {
    switch (c.kind) {
      case 'fileExists':
        return `Datei ${c.path} vorhanden`;
      case 'dirExists':
        return `Ordner ${c.path} vorhanden`;
      case 'fileContains':
        return `${c.path} enthält „${c.text}“`;
      case 'cwdIs':
        return `Aktuelles Verzeichnis ist ${c.path}`;
      case 'commandRan':
        return `Befehl „${c.pattern}“ ausgeführt`;
      case 'outputContains':
        return `Ausgabe enthält „${c.text}“`;
    }
  };

  const details = checks.map((c) => {
    const label = c.label || defaultLabel(c);
    let ok = false;
    switch (c.kind) {
      case 'fileExists': {
        const abs = resolvePath(base, c.path);
        const n = getVfsNode(state.root, abs);
        ok = !!n && n.type === 'file';
        break;
      }
      case 'dirExists': {
        const abs = resolvePath(base, c.path);
        const n = getVfsNode(state.root, abs);
        ok = !!n && n.type === 'dir';
        break;
      }
      case 'fileContains': {
        const abs = resolvePath(base, c.path);
        const n = getVfsNode(state.root, abs);
        ok = !!n && n.type === 'file' && (n.content ?? '').toLowerCase().includes(c.text.toLowerCase());
        break;
      }
      case 'cwdIs': {
        ok = state.cwd === resolvePath(base, c.path);
        break;
      }
      case 'commandRan': {
        const pat = c.pattern.trim();
        ok = state.history.some((cmd) => {
          if (cmd.toLowerCase().includes(pat.toLowerCase())) return true;
          try {
            return new RegExp(pat, 'i').test(cmd);
          } catch {
            return false;
          }
        });
        break;
      }
      case 'outputContains': {
        const needle = c.text.toLowerCase();
        ok = outputs.some((o) => o.toLowerCase().includes(needle));
        break;
      }
    }
    return { label, ok };
  });

  const passed = details.filter((d) => d.ok).length;
  return { ok: details.length > 0 && passed === details.length, passed, total: details.length, details };
}

function cloneNode(n: VfsNode): VfsNode {
  if (n.type === 'file') return { ...n };
  const children: Record<string, VfsNode> = {};
  for (const [k, v] of Object.entries(n.children ?? {})) children[k] = cloneNode(v);
  return { ...n, children };
}

export function resolvePath(cwd: string, raw = '~'): string {
  let p = raw.trim();
  if (!p || p === '~') return HOME_PATH;
  if (p.startsWith('~/')) p = `${HOME_PATH}/${p.slice(2)}`;
  const combined = p.startsWith('/') ? p : `${cwd}/${p}`;
  const out: string[] = [];
  for (const seg of combined.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') out.pop();
    else out.push(seg);
  }
  return '/' + out.join('/');
}

function splitParent(absPath: string): { parentPath: string; name: string } {
  if (absPath === '/') return { parentPath: '/', name: '' };
  const idx = absPath.lastIndexOf('/');
  return {
    parentPath: idx <= 0 ? '/' : absPath.slice(0, idx),
    name: absPath.slice(idx + 1),
  };
}

export function getVfsNode(root: VfsNode, absPath: string): VfsNode | null {
  if (absPath === '/') return root;
  const parts = absPath.split('/').filter(Boolean);
  let cur: VfsNode = root;
  for (const seg of parts) {
    if (cur.type !== 'dir' || !cur.children || !cur.children[seg]) return null;
    cur = cur.children[seg];
  }
  return cur;
}

function tokenizeSegment(input: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  let hasToken = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
      hasToken = true;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      hasToken = true;
    } else if (/\s/.test(ch)) {
      if (hasToken) {
        out.push(cur);
        cur = '';
        hasToken = false;
      }
    } else {
      cur += ch;
      hasToken = true;
    }
  }
  if (hasToken) out.push(cur);
  return out;
}

function splitPipesOutsideQuotes(line: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote) quote = null;
      cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === '|') {
      parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function parseRedirection(tokens: string[]): { args: string[]; redirect?: { mode: '>' | '>>'; target: string } } {
  const args: string[] = [];
  let redirect: { mode: '>' | '>>'; target: string } | undefined;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if ((t === '>' || t === '>>') && tokens[i + 1]) {
      redirect = { mode: t, target: tokens[i + 1] };
      i++;
    } else {
      args.push(t);
    }
  }
  return { args, redirect };
}

function writeVfsFile(root: VfsNode, absPath: string, content: string, append: boolean): boolean {
  const { parentPath, name } = splitParent(absPath);
  if (!name) return false;
  const parent = getVfsNode(root, parentPath);
  if (!parent || parent.type !== 'dir' || !parent.children) return false;
  const existing = parent.children[name];
  if (existing && existing.type === 'dir') return false;
  const prev = existing?.content ?? '';
  parent.children[name] = {
    type: 'file',
    mode: existing?.mode ?? 'rw-r--r--',
    content: append ? prev + content : content,
  };
  return true;
}

function runSingleCommand(state: LinuxState, tokens: string[], stdin: string | null): { output: string; clear?: boolean; exitCode: number } {
  if (!tokens.length) return { output: '', exitCode: 0 };
  const cmd = tokens[0];
  const args = tokens.slice(1);

  switch (cmd) {
    case 'help':
      return {
        exitCode: 0,
        output: [
          'Verfügbare Befehle:',
          '  Navigation & Dateien : pwd, ls [-la], cd, cat, head, tail, find, mkdir [-p], touch, rm [-r], cp, mv, chmod',
          '  Text & Analyse       : echo, grep [-i|-n|-c|-v], wc [-l|-w], sort, uniq',
          '  System & Netz/Git    : whoami, ps, ping, curl, git [status|log|diff], history, clear',
          '  Operatoren           : Pipes (cmd1 | cmd2) und Umleitung (> / >>)',
        ].join('\n'),
      };
    case 'clear':
      return { output: '', clear: true, exitCode: 0 };
    case 'pwd':
      return { output: state.cwd, exitCode: 0 };
    case 'whoami':
      return { output: state.user, exitCode: 0 };
    case 'history':
      return { output: state.history.map((h, i) => `  ${i + 1}  ${h}`).join('\n'), exitCode: 0 };
    case 'cd': {
      const target = resolvePath(state.cwd, args[0] ?? '~');
      const node = getVfsNode(state.root, target);
      if (!node) return { output: `cd: ${args[0] ?? ''}: Datei oder Verzeichnis nicht gefunden`, exitCode: 1 };
      if (node.type !== 'dir') return { output: `cd: ${args[0]}: Ist kein Verzeichnis`, exitCode: 1 };
      state.cwd = target;
      return { output: '', exitCode: 0 };
    }
    case 'ls': {
      let showAll = false;
      let longFmt = false;
      const paths: string[] = [];
      for (const a of args) {
        if (a.startsWith('-')) {
          if (a.includes('a')) showAll = true;
          if (a.includes('l')) longFmt = true;
        } else {
          paths.push(a);
        }
      }
      const targetPath = resolvePath(state.cwd, paths[0] ?? '.');
      const node = getVfsNode(state.root, targetPath);
      if (!node) return { output: `ls: Zugriff auf '${paths[0] ?? '.'}' nicht möglich: Datei oder Verzeichnis nicht gefunden`, exitCode: 2 };
      if (node.type === 'file') {
        const len = (node.content ?? '').length;
        return { output: longFmt ? `-${node.mode} 1 ${state.user} users ${String(len).padStart(5)} ${paths[0]}` : paths[0] ?? targetPath, exitCode: 0 };
      }
      const entries = Object.entries(node.children ?? {})
        .filter(([name]) => showAll || !name.startsWith('.'))
        .sort(([a], [b]) => a.localeCompare(b));
      if (!entries.length) return { output: '', exitCode: 0 };
      if (longFmt) {
        return {
          exitCode: 0,
          output: entries
            .map(([name, ch]) => {
              const prefix = ch.type === 'dir' ? 'd' : '-';
              const size = ch.type === 'dir' ? 4096 : (ch.content ?? '').length;
              return `${prefix}${ch.mode} 1 ${state.user} users ${String(size).padStart(5)} ${name}${ch.type === 'dir' ? '/' : ''}`;
            })
            .join('\n'),
        };
      }
      return {
        exitCode: 0,
        output: entries.map(([name, ch]) => (ch.type === 'dir' ? `${name}/` : name)).join('  '),
      };
    }
    case 'cat': {
      if (!args.length && stdin !== null) return { output: stdin, exitCode: 0 };
      if (!args.length) return { output: 'cat: Dateioperand fehlt', exitCode: 1 };
      const chunks: string[] = [];
      for (const a of args) {
        const p = resolvePath(state.cwd, a);
        const n = getVfsNode(state.root, p);
        if (!n) return { output: `cat: ${a}: Datei oder Verzeichnis nicht gefunden`, exitCode: 1 };
        if (n.type === 'dir') return { output: `cat: ${a}: Ist ein Verzeichnis`, exitCode: 1 };
        chunks.push(n.content ?? '');
      }
      return { output: chunks.join('').replace(/\n$/, ''), exitCode: 0 };
    }
    case 'head':
    case 'tail': {
      let nLines = 10;
      const files: string[] = [];
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-n' && args[i + 1]) {
          nLines = Math.max(1, Number(args[++i]) || 10);
        } else if (/^-\d+$/.test(args[i])) {
          nLines = Math.max(1, Number(args[i].slice(1)) || 10);
        } else {
          files.push(args[i]);
        }
      }
      let raw = stdin ?? '';
      if (files.length) {
        const node = getVfsNode(state.root, resolvePath(state.cwd, files[0]));
        if (!node || node.type !== 'file') return { output: `${cmd}: ${files[0]}: Datei nicht gefunden`, exitCode: 1 };
        raw = node.content ?? '';
      }
      const lines = raw.replace(/\n$/, '').split('\n');
      const slice = cmd === 'head' ? lines.slice(0, nLines) : lines.slice(-nLines);
      return { output: slice.join('\n'), exitCode: 0 };
    }
    case 'grep': {
      let ignoreCase = false;
      let showLineNum = false;
      let countOnly = false;
      let invert = false;
      const pos: string[] = [];
      for (const a of args) {
        if (a.startsWith('-')) {
          if (a.includes('i')) ignoreCase = true;
          if (a.includes('n')) showLineNum = true;
          if (a.includes('c')) countOnly = true;
          if (a.includes('v')) invert = true;
        } else {
          pos.push(a);
        }
      }
      const pattern = pos[0];
      if (!pattern) return { output: 'grep: Suchmuster fehlt', exitCode: 2 };
      let text = stdin ?? '';
      if (pos[1]) {
        const node = getVfsNode(state.root, resolvePath(state.cwd, pos[1]));
        if (!node || node.type !== 'file') return { output: `grep: ${pos[1]}: Datei nicht gefunden`, exitCode: 2 };
        text = node.content ?? '';
      }
      const needle = ignoreCase ? pattern.toLowerCase() : pattern;
      const lines = text.replace(/\n$/, '').split('\n');
      const hits: string[] = [];
      lines.forEach((line, idx) => {
        const hay = ignoreCase ? line.toLowerCase() : line;
        const matched = hay.includes(needle);
        if (invert ? !matched : matched) {
          hits.push(showLineNum ? `${idx + 1}:${line}` : line);
        }
      });
      if (countOnly) return { output: String(hits.length), exitCode: hits.length ? 0 : 1 };
      return { output: hits.join('\n'), exitCode: hits.length ? 0 : 1 };
    }
    case 'find': {
      const baseArg = args[0] && !args[0].startsWith('-') ? args[0] : '.';
      const baseAbs = resolvePath(state.cwd, baseArg);
      const startNode = getVfsNode(state.root, baseAbs);
      if (!startNode) return { output: `find: '${baseArg}': Datei oder Verzeichnis nicht gefunden`, exitCode: 1 };
      const nameIdx = args.indexOf('-name');
      const namePat = nameIdx >= 0 ? args[nameIdx + 1] : undefined;
      const rx = namePat
        ? new RegExp('^' + namePat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$')
        : null;
      const results: string[] = [];
      const walk = (n: VfsNode, p: string, basename: string) => {
        if (!rx || rx.test(basename)) results.push(p);
        if (n.type === 'dir' && n.children) {
          for (const [k, ch] of Object.entries(n.children)) {
            walk(ch, p === '/' ? `/${k}` : `${p}/${k}`, k);
          }
        }
      };
      walk(startNode, baseAbs, splitParent(baseAbs).name || '/');
      return { output: results.join('\n'), exitCode: 0 };
    }
    case 'mkdir': {
      const parents = args.includes('-p');
      const dirs = args.filter((a) => !a.startsWith('-'));
      if (!dirs.length) return { output: 'mkdir: Verzeichnisname fehlt', exitCode: 1 };
      for (const d of dirs) {
        const abs = resolvePath(state.cwd, d);
        if (parents) {
          let cur = state.root;
          for (const seg of abs.split('/').filter(Boolean)) {
            if (!cur.children) return { output: `mkdir: '${d}' fehlgeschlagen`, exitCode: 1 };
            if (!cur.children[seg]) cur.children[seg] = dir({});
            else if (cur.children[seg].type !== 'dir') return { output: `mkdir: '${seg}': Ist eine Datei`, exitCode: 1 };
            cur = cur.children[seg];
          }
        } else {
          const { parentPath, name } = splitParent(abs);
          const parent = getVfsNode(state.root, parentPath);
          if (!parent || parent.type !== 'dir' || !parent.children) return { output: `mkdir: '${d}': Übergeordnetes Verzeichnis fehlt`, exitCode: 1 };
          if (parent.children[name]) return { output: `mkdir: '${d}': Existiert bereits`, exitCode: 1 };
          parent.children[name] = dir({});
        }
      }
      return { output: '', exitCode: 0 };
    }
    case 'touch': {
      const targets = args.filter((a) => !a.startsWith('-'));
      if (!targets.length) return { output: 'touch: Dateioperand fehlt', exitCode: 1 };
      for (const t of targets) {
        const abs = resolvePath(state.cwd, t);
        if (!getVfsNode(state.root, abs)) {
          if (!writeVfsFile(state.root, abs, '', false)) return { output: `touch: '${t}' fehlgeschlagen`, exitCode: 1 };
        }
      }
      return { output: '', exitCode: 0 };
    }
    case 'rm': {
      const rec = args.some((a) => a.startsWith('-') && (a.includes('r') || a.includes('R')));
      const targets = args.filter((a) => !a.startsWith('-'));
      if (!targets.length) return { output: 'rm: Operand fehlt', exitCode: 1 };
      for (const t of targets) {
        const abs = resolvePath(state.cwd, t);
        const { parentPath, name } = splitParent(abs);
        const parent = getVfsNode(state.root, parentPath);
        const target = parent?.children?.[name];
        if (!parent || !parent.children || !target) return { output: `rm: '${t}': Nicht gefunden`, exitCode: 1 };
        if (target.type === 'dir' && !rec) return { output: `rm: '${t}' ist ein Verzeichnis (nutze -r)`, exitCode: 1 };
        delete parent.children[name];
      }
      return { output: '', exitCode: 0 };
    }
    case 'cp':
    case 'mv': {
      const pos = args.filter((a) => !a.startsWith('-'));
      if (pos.length < 2) return { output: `${cmd}: Quelle und Ziel angeben`, exitCode: 1 };
      const srcAbs = resolvePath(state.cwd, pos[0]);
      const srcNode = getVfsNode(state.root, srcAbs);
      if (!srcNode) return { output: `${cmd}: '${pos[0]}': Nicht gefunden`, exitCode: 1 };
      let dstAbs = resolvePath(state.cwd, pos[1]);
      const existingDst = getVfsNode(state.root, dstAbs);
      if (existingDst && existingDst.type === 'dir') {
        dstAbs = `${dstAbs}/${splitParent(srcAbs).name}`;
      }
      const { parentPath, name } = splitParent(dstAbs);
      const dstParent = getVfsNode(state.root, parentPath);
      if (!dstParent || dstParent.type !== 'dir' || !dstParent.children) {
        return { output: `${cmd}: Zielverzeichnis existiert nicht`, exitCode: 1 };
      }
      dstParent.children[name] = cloneNode(srcNode);
      if (cmd === 'mv') {
        const sp = splitParent(srcAbs);
        const srcParent = getVfsNode(state.root, sp.parentPath);
        if (srcParent?.children) delete srcParent.children[sp.name];
      }
      return { output: '', exitCode: 0 };
    }
    case 'chmod': {
      if (args.length < 2) return { output: 'chmod: Modus und Datei angeben (z. B. chmod +x scripts/deploy.sh)', exitCode: 1 };
      const [modeArg, fileArg] = args;
      const node = getVfsNode(state.root, resolvePath(state.cwd, fileArg));
      if (!node) return { output: `chmod: '${fileArg}': Nicht gefunden`, exitCode: 1 };
      if (modeArg === '+x' || modeArg === 'a+x' || modeArg === 'u+x') {
        node.mode = node.mode.slice(0, 2) + 'x' + node.mode.slice(3);
      } else if (modeArg === '-x') {
        node.mode = node.mode.slice(0, 2) + '-' + node.mode.slice(3);
      } else if (modeArg === '755') {
        node.mode = 'rwxr-xr-x';
      } else if (modeArg === '644') {
        node.mode = 'rw-r--r--';
      } else if (modeArg === '600') {
        node.mode = 'rw-------';
      } else {
        return { output: `chmod: Ungültiger Modus '${modeArg}' (unterstützt: +x, -x, 755, 644, 600)`, exitCode: 1 };
      }
      return { output: '', exitCode: 0 };
    }
    case 'echo':
      return { output: args.join(' '), exitCode: 0 };
    case 'wc': {
      const onlyLines = args.includes('-l');
      const onlyWords = args.includes('-w');
      const files = args.filter((a) => !a.startsWith('-'));
      let text = stdin ?? '';
      if (files.length) {
        const n = getVfsNode(state.root, resolvePath(state.cwd, files[0]));
        if (!n || n.type !== 'file') return { output: `wc: ${files[0]}: Nicht gefunden`, exitCode: 1 };
        text = n.content ?? '';
      }
      const trimmed = text.replace(/\n$/, '');
      const lines = trimmed ? trimmed.split('\n').length : 0;
      const words = trimmed ? trimmed.trim().split(/\s+/).filter(Boolean).length : 0;
      const bytes = text.length;
      if (onlyLines) return { output: String(lines), exitCode: 0 };
      if (onlyWords) return { output: String(words), exitCode: 0 };
      return { output: `  ${lines}  ${words}  ${bytes}`, exitCode: 0 };
    }
    case 'sort': {
      let text = stdin ?? '';
      const f = args.find((a) => !a.startsWith('-'));
      if (f) {
        const n = getVfsNode(state.root, resolvePath(state.cwd, f));
        if (!n || n.type !== 'file') return { output: `sort: ${f}: Nicht gefunden`, exitCode: 1 };
        text = n.content ?? '';
      }
      const lines = text.replace(/\n$/, '').split('\n').filter(Boolean).sort();
      return { output: lines.join('\n'), exitCode: 0 };
    }
    case 'uniq': {
      const text = stdin ?? '';
      const out: string[] = [];
      for (const l of text.replace(/\n$/, '').split('\n')) {
        if (!out.length || out[out.length - 1] !== l) out.push(l);
      }
      return { output: out.join('\n'), exitCode: 0 };
    }
    case 'ps':
      return {
        exitCode: 0,
        output: '  PID TTY          TIME CMD\n    1 ?        00:00:01 init\n 1021 ?        00:00:00 sshd\n 2048 pts/0    00:00:00 bash\n 2099 pts/0    00:00:00 merkora-sandbox',
      };
    case 'ping': {
      const host = args.find((a) => !a.startsWith('-')) ?? '127.0.0.1';
      return {
        exitCode: 0,
        output: `PING ${host}: 56 data bytes\n64 bytes from ${host}: icmp_seq=1 ttl=64 time=0.42 ms\n64 bytes from ${host}: icmp_seq=2 ttl=64 time=0.39 ms\n--- 2 packets transmitted, 2 received, 0% packet loss ---`,
      };
    }
    case 'curl': {
      const url = args.find((a) => !a.startsWith('-')) ?? 'http://localhost:3000/health';
      return {
        exitCode: 0,
        output: `{"status":"ok","service":"merkora-sandbox","url":"${url}"}`,
      };
    }
    case 'git': {
      const sub = args[0] ?? 'status';
      if (sub === 'init') {
        if (!state.git) {
          state.git = { branch: 'main', branches: ['main'], staged: [], commits: [] };
        }
        ensureDirPath(state.root, `${state.cwd}/.git`);
        return { exitCode: 0, output: `Leeres Git-Repository in ${state.cwd}/.git/ initialisiert (Branch: ${state.git.branch}).` };
      }
      if (!state.git && ['add', 'commit', 'branch', 'switch', 'checkout'].includes(sub)) {
        state.git = { branch: 'main', branches: ['main'], staged: [], commits: [] };
      }
      const g = state.git;
      if (sub === 'status') {
        if (!g) {
          return { exitCode: 0, output: 'On branch main\nYour branch is up to date with origin/main.\nnothing to commit, working tree clean' };
        }
        const cwdNode = getVfsNode(state.root, state.cwd);
        const untracked = Object.keys(cwdNode?.children ?? {}).filter((name) => name !== '.git' && !g.staged.includes(name) && !g.commits.some((c) => c.files.includes(name)));
        const lines = [`On branch ${g.branch}`];
        if (g.staged.length) lines.push(`Changes to be committed:\n  staged: ${g.staged.join(', ')}`);
        if (untracked.length) lines.push(`Untracked files:\n  ${untracked.join(', ')}`);
        if (!g.staged.length && !untracked.length) lines.push('nothing to commit, working tree clean');
        return { exitCode: 0, output: lines.join('\n') };
      }
      if (sub === 'add' && g) {
        const targets = args.slice(1).filter(Boolean);
        if (!targets.length) return { exitCode: 1, output: 'Nichts angegeben (z. B. git add . oder git add datei).' };
        const cwdNode = getVfsNode(state.root, state.cwd);
        if (targets.includes('.') || targets.includes('-A') || targets.includes('--all')) {
          const all = Object.keys(cwdNode?.children ?? {}).filter((name) => name !== '.git');
          for (const f of all) if (!g.staged.includes(f)) g.staged.push(f);
        } else {
          for (const t of targets) {
            const resolved = resolvePath(state.cwd, t);
            if (!getVfsNode(state.root, resolved)) return { exitCode: 128, output: `fatal: Pfad '${t}' stimmt mit keiner Datei überein.` };
            if (!g.staged.includes(t)) g.staged.push(t);
          }
        }
        return { exitCode: 0, output: g.staged.length ? `Vorgemerkt (staged): ${g.staged.join(', ')}` : 'Arbeitsverzeichnis vorgemerkt.' };
      }
      if (sub === 'commit' && g) {
        const mIdx = args.indexOf('-m');
        const msg = mIdx >= 0 ? args.slice(mIdx + 1).join(' ').trim() : args.slice(1).join(' ').trim();
        if (!msg) return { exitCode: 1, output: 'Bitte Commit-Nachricht angeben: git commit -m "Nachricht".' };
        if (!g.staged.length) return { exitCode: 1, output: 'Nichts zum Committen vorgemerkt (erst git add … ausführen).' };
        const hash = Math.abs(g.commits.length * 7919 + msg.length * 131 + 0x1a2b3c)
          .toString(16)
          .slice(0, 7)
          .padEnd(7, '0');
        g.commits.unshift({ id: hash, msg, files: [...g.staged] });
        const committedCount = g.staged.length;
        g.staged = [];
        return { exitCode: 0, output: `[${g.branch} ${hash}] ${msg}\n ${committedCount} Datei(en) übernommen` };
      }
      if (sub === 'branch' && g) {
        const name = args.find((a, idx) => idx > 0 && !a.startsWith('-'));
        if (!name) {
          return { exitCode: 0, output: g.branches.map((b) => (b === g.branch ? `* ${b}` : `  ${b}`)).join('\n') };
        }
        if (!g.branches.includes(name)) g.branches.push(name);
        return { exitCode: 0, output: `Branch '${name}' angelegt.` };
      }
      if ((sub === 'checkout' || sub === 'switch') && g) {
        const create = args.includes('-b') || args.includes('-c');
        const target = args.find((a, idx) => idx > 0 && !a.startsWith('-'));
        if (!target) return { exitCode: 1, output: `git ${sub}: Bitte Branch-Namen angeben.` };
        if (create) {
          if (!g.branches.includes(target)) g.branches.push(target);
          g.branch = target;
          return { exitCode: 0, output: `Switched to a new branch '${target}'` };
        }
        if (!g.branches.includes(target)) return { exitCode: 1, output: `error: Branch '${target}' nicht gefunden (nutze -b bzw. -c zum Anlegen).` };
        g.branch = target;
        return { exitCode: 0, output: `Switched to branch '${target}'` };
      }
      if (sub === 'log') {
        if (g && g.commits.length) {
          return {
            exitCode: 0,
            output: g.commits.map((c, idx) => `${c.id}${idx === 0 ? ` (HEAD -> ${g.branch})` : ''} ${c.msg}`).join('\n'),
          };
        }
        return {
          exitCode: 0,
          output: 'a4f9c21 (HEAD -> main) feat: harden sshd firewall config\n82b1e04 init: bootstrap merkora linux sandbox',
        };
      }
      if (sub === 'diff') {
        return { exitCode: 0, output: 'Keine ungestagten Änderungen im Arbeitsverzeichnis.' };
      }
      return { exitCode: 1, output: `git: '${sub}' ist in der Sandbox nicht unterstützt (init, status, add, commit, branch, switch, checkout, log, diff).` };
    }
    default:
      return { output: `bash: ${cmd}: Befehl nicht gefunden (gib 'help' ein)`, exitCode: 127 };
  }
}

/** Executes a command line (with optional pipes `|` and redirection `>` / `>>`) immutably. */
export function execLinuxCommand(prev: LinuxState, rawLine: string): LinuxCommandResult {
  const trimmed = rawLine.trim();
  const next: LinuxState = {
    ...prev,
    root: cloneNode(prev.root),
    history: trimmed ? [...prev.history, trimmed].slice(-50) : [...prev.history],
    ...(prev.git ? { git: cloneGit(prev.git) } : {}),
  };
  if (!trimmed) return { state: next, output: '', exitCode: 0 };

  const stages = splitPipesOutsideQuotes(trimmed);
  let pipeData: string | null = null;
  let lastExit = 0;

  for (let i = 0; i < stages.length; i++) {
    const tokens = tokenizeSegment(stages[i]);
    const { args, redirect } = parseRedirection(tokens);
    const res = runSingleCommand(next, args, pipeData);
    if (res.clear) return { state: next, output: '', clear: true, exitCode: 0 };
    lastExit = res.exitCode;
    const textWithNewline = res.output ? `${res.output}\n` : '';
    if (redirect && i === stages.length - 1) {
      const targetAbs = resolvePath(next.cwd, redirect.target);
      const ok = writeVfsFile(next.root, targetAbs, textWithNewline, redirect.mode === '>>');
      if (!ok) return { state: next, output: `bash: ${redirect.target}: Konnte nicht schreiben`, exitCode: 1 };
      pipeData = '';
    } else {
      pipeData = res.output;
    }
  }

  return { state: next, output: pipeData ?? '', exitCode: lastExit };
}

export const LINUX_CHALLENGES: LinuxChallenge[] = [
  {
    id: 'lx-forensic-ip',
    title: '1. Log-Forensik: Angreifer-IP sichern',
    difficulty: 'basis',
    brief: 'Filtere aus `logs/auth.log` die fehlgeschlagenen SSH-Logins (`grep "Failed" logs/auth.log > report.txt`) und speichere das Ergebnis in `~/report.txt`.',
    hint: 'Tipp: grep Failed logs/auth.log > ~/report.txt',
    verify: (s) => {
      const n = getVfsNode(s.root, `${HOME_PATH}/report.txt`);
      const ok = !!n && n.type === 'file' && (n.content ?? '').includes('203.0.113.77');
      return {
        ok,
        detail: ok
          ? 'Stark! ~/report.txt enthält die Angreifer-IP 203.0.113.77.'
          : '~/report.txt fehlt oder enthält die fehlgeschlagenen Logins (203.0.113.77) noch nicht.',
      };
    },
  },
  {
    id: 'lx-chmod-exec',
    title: '2. Deploy-Skript ausführbar machen',
    difficulty: 'basis',
    brief: 'Das Skript `scripts/deploy.sh` hat aktuell noch keine Ausführungsrechte. Vergib das Execute-Bit mit `chmod`.',
    hint: 'Tipp: chmod +x ~/scripts/deploy.sh (oder chmod 755 scripts/deploy.sh)',
    verify: (s) => {
      const n = getVfsNode(s.root, `${HOME_PATH}/scripts/deploy.sh`);
      const ok = !!n && n.type === 'file' && n.mode[2] === 'x';
      return {
        ok,
        detail: ok
          ? `Perfekt! scripts/deploy.sh hat nun den Modus -${n?.mode}.`
          : `Aktueller Modus von scripts/deploy.sh: -${n?.mode ?? '???'} (Execute-Bit fehlt).`,
      };
    },
  },
  {
    id: 'lx-hidden-backup',
    title: '3. Versteckte `.env` finden & sichern',
    difficulty: 'mittel',
    brief: 'Finde im Home-Verzeichnis die versteckte `.env`-Datei (`ls -la`), erstelle den Ordner `~/backup` und kopiere `.env` nach `~/backup/.env.bak`.',
    hint: 'Tipp: mkdir backup  und danach  cp .env backup/.env.bak',
    verify: (s) => {
      const n = getVfsNode(s.root, `${HOME_PATH}/backup/.env.bak`);
      const ok = !!n && n.type === 'file' && (n.content ?? '').includes('JWT_SECRET');
      return {
        ok,
        detail: ok
          ? 'Sauber gesichert! ~/backup/.env.bak enthält das vollständige Backup.'
          : '~/backup/.env.bak wurde noch nicht korrekt erstellt.',
      };
    },
  },
  {
    id: 'lx-pipe-errors',
    title: '4. Server-5xx-Fehler per Pipe herausfiltern',
    difficulty: 'mittel',
    brief: 'Filtere mit `grep` alle HTTP-500/502-Zeilen (`" 50"`) aus `logs/access.log` und speichere sie nach `~/errors.txt`.',
    hint: 'Tipp: grep " 50" logs/access.log > ~/errors.txt',
    verify: (s) => {
      const n = getVfsNode(s.root, `${HOME_PATH}/errors.txt`);
      const txt = n?.content ?? '';
      const ok = !!n && n.type === 'file' && txt.includes('/api/broken') && txt.includes('/api/timeout') && !txt.includes(' 200 ');
      return {
        ok,
        detail: ok
          ? 'Exakt gefiltert! ~/errors.txt enthält nur die beiden 5xx-Fehler.'
          : '~/errors.txt fehlt oder enthält noch nicht genau die 5xx-Zeilen.',
      };
    },
  },
  {
    id: 'lx-api-scaffold',
    title: '5. API-Verzeichnis & Config anlegen',
    difficulty: 'profi',
    brief: 'Erstelle `~/projects/api` und lege darin `config.json` mit Inhalt `{"port":8080}` an (z. B. mit `mkdir` und `echo`).',
    hint: 'Tipp: mkdir -p ~/projects/api  und  echo \'{"port":8080}\' > ~/projects/api/config.json',
    verify: (s) => {
      const n = getVfsNode(s.root, `${HOME_PATH}/projects/api/config.json`);
      const ok = !!n && n.type === 'file' && (n.content ?? '').includes('8080');
      return {
        ok,
        detail: ok
          ? 'Geschafft! ~/projects/api/config.json steht bereit.'
          : '~/projects/api/config.json fehlt oder enthält keinen Port.',
      };
    },
  },
];

export function loadSolvedLinuxIds(): string[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = JSON.parse(localStorage.getItem(SOLVED_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markLinuxSolved(id: string): string[] {
  const cur = loadSolvedLinuxIds();
  if (cur.includes(id)) return cur;
  const next = [...cur, id];
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(SOLVED_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}
