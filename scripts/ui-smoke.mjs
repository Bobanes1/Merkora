// Automated Chromium/Edge CDP UI smoke test across desktop (1440x900) and mobile (390x844).
// Run after `npm run build`: `npm run test:ui`
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import { spawn } from 'node:child_process';

const DIST = path.resolve(process.cwd(), 'dist');
if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/index.html fehlt – bitte zuerst `npm run build` ausführen.');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.wasm': 'application/wasm',
  '.json': 'application/json; charset=utf-8',
};

function findBrowser() {
  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        ]
      : process.platform === 'darwin'
        ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
        : ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge'];
  for (const p of candidates) {
    if (p.includes('/') || p.includes('\\')) {
      if (fs.existsSync(p)) return p;
    } else {
      return p;
    }
  }
  throw new Error('Kein Chromium/Edge/Chrome gefunden.');
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

function startStaticServer(port) {
  const indexHtml = fs.readFileSync(path.join(DIST, 'index.html'));
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    let filePath = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, ''));
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      const idx = path.join(filePath, 'index.html');
      if (fs.existsSync(idx)) filePath = idx;
    }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(indexHtml);
    }
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

async function waitForCdp(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page;
      }
    } catch {
      /* retrying */
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('CDP-Endpoint antwortete nicht rechtzeitig.');
}

function createCdpClient(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();
    const events = [];

    ws.addEventListener('open', () =>
      resolve({
        send(method, params = {}) {
          const id = nextId++;
          return new Promise((res, rej) => {
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        drainEvents(type) {
          const matched = [];
          for (let i = events.length - 1; i >= 0; i--) {
            if (events[i].method === type) matched.push(events.splice(i, 1)[0]);
          }
          return matched;
        },
        close() {
          try {
            ws.close();
          } catch {
            /* ignore */
          }
        },
      }),
    );

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id) {
        const p = pending.get(msg.id);
        if (p) {
          pending.delete(msg.id);
          if (msg.error) p.rej(new Error(msg.error.message || JSON.stringify(msg.error)));
          else p.res(msg.result);
        }
      } else if (msg.method) {
        events.push(msg);
      }
    });
    ws.addEventListener('error', (err) => reject(err));
  });
}

const seedState = () => {
  const now = Date.now();
  return {
    version: 1,
    workspaces: [{ id: 'ws1', name: 'Studium', color: 1 }],
    courses: [{ id: 'c1', workspaceId: 'ws1', name: 'Informatik', color: 2, archived: false }],
    decks: [
      {
        id: 'd1',
        courseId: 'c1',
        name: 'Algorithmen',
        cards: [
          {
            id: 'card1',
            front: 'Was ist Quicksort?',
            back: 'Teile-und-herrsche Sortierverfahren',
            createdAt: now - 86400000,
            srs: { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: now - 1000, last: now - 86400000 },
          },
        ],
      },
    ],
    skills: [],
    homework: [
      {
        id: 'hw1',
        courseId: 'c1',
        title: 'Übungsblatt 1',
        due: now + 86400000,
        status: 'open',
        createdAt: now - 86400000,
        updatedAt: now,
      },
    ],
    reviews: [{ deckId: 'd1', cardId: 'card1', rating: 3, at: now - 86400000 }],
    exams: [{ id: 'ex1', title: 'Klausur Algorithmen', courseId: 'c1', date: '2026-12-20', createdAt: now }],
    todos: [{ id: 't1', title: 'Zusammenfassung lesen', done: false, createdAt: now }],
    game: { xp: 120, xpByDay: {}, minutesByDay: {}, dailyGoal: 50, streakFreezes: 1, pipName: 'Pip' },
    settings: {
      setupDone: true,
      goal: 'Studium',
      cardGoal: 50,
      minuteGoal: 60,
      newPerDay: 20,
      theme: 'light',
    },
    deleted: {},
  };
};

async function main() {
  const browserBin = findBrowser();
  const httpPort = await getFreePort();
  const cdpPort = await getFreePort();
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'merkora-ui-smoke-'));
  const server = await startStaticServer(httpPort);

  const proc = spawn(
    browserBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-dev-shm-usage',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDir}`,
      `http://127.0.0.1:${httpPort}/dashboard`,
    ],
    { stdio: 'ignore' },
  );

  let client;
  let failures = 0;
  try {
    const target = await waitForCdp(cdpPort);
    client = await createCdpClient(target.webSocketDebuggerUrl);
    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.send('Emulation.enable').catch(() => undefined);

    // Seed localStorage before loading all routes
    await client.send('Page.navigate', { url: `http://127.0.0.1:${httpPort}/dashboard` });
    await new Promise((r) => setTimeout(r, 800));
    await client.send('Runtime.evaluate', {
      expression: `localStorage.setItem('merkora.v1', ${JSON.stringify(JSON.stringify(seedState()))});`,
    });
    client.drainEvents('Runtime.exceptionThrown');

    const routes = [
      '/dashboard',
      '/library',
      '/skills',
      '/tools',
      '/tools?tab=timetable',
      '/tools?tab=pdftools',
      '/tools?tab=physics',
      '/tools?tab=chemistry',
      '/tools?tab=missions',
      '/tools?tab=cases',
      '/tools?tab=timeline',
      '/tools?tab=diagrams',
      '/tools?tab=languages',
      '/tools?tab=linux',
      '/homework',
      '/stats',
      '/settings',
      '/settings#addons',
    ];
    const viewports = [
      { name: 'desktop', width: 1440, height: 900, mobile: false },
      { name: 'mobile', width: 390, height: 844, mobile: true },
    ];

    for (const vp of viewports) {
      console.log(`\nViewport: ${vp.name} (${vp.width}x${vp.height})`);
      await client.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.mobile ? 2 : 1,
        mobile: vp.mobile,
      });

      for (const route of routes) {
        client.drainEvents('Runtime.exceptionThrown');
        await client.send('Page.navigate', { url: `http://127.0.0.1:${httpPort}${route}` });
        await new Promise((r) => setTimeout(r, 900));

        const evalRes = await client.send('Runtime.evaluate', {
          expression: `(() => {
            const root = document.getElementById('root');
            const textLen = (root?.innerText || '').trim().length;
            const sw = document.documentElement.scrollWidth;
            const iw = window.innerWidth;
            return { textLen, sw, iw };
          })()`,
          returnByValue: true,
        });
        const val = evalRes.result?.value || { textLen: 0, sw: 0, iw: 0 };
        const exceptions = client.drainEvents('Runtime.exceptionThrown');
        const noErrors = exceptions.length === 0;
        const rendered = val.textLen > 0;
        const noOverflow = val.sw <= val.iw + 2;
        const passed = noErrors && rendered && noOverflow;
        if (!passed) failures++;
        console.log(
          `${passed ? '  ok  ' : '  FAIL'} ${route} (text=${val.textLen}, scroll=${val.sw}/${val.iw}, errors=${exceptions.length})`,
        );
        if (!noErrors) {
          console.error('   Exception:', JSON.stringify(exceptions[0]));
        }
      }
    }
  } finally {
    client?.close();
    try {
      if (process.platform === 'win32' && proc.pid) {
        spawn('taskkill', ['/F', '/PID', String(proc.pid), '/T'], { stdio: 'ignore' });
      } else {
        proc.kill('SIGKILL');
      }
    } catch {
      /* ignore */
    }
    await new Promise((r) => setTimeout(r, 250));
    server.close();
    try {
      fs.rmSync(userDir, { recursive: true, force: true });
    } catch {
      /* ignore locked files */
    }
  }

  console.log(failures ? `\n${failures} UI-Smoke-Check(s) fehlgeschlagen` : '\nAlle UI-Smoke-Checks bestanden');
  process.exit(failures ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
