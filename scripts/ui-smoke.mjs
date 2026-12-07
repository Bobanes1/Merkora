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

    // Complete initial Setup flow cleanly so IndexedDB is seeded and /dashboard loads real Dashboard + Cockpit
    await client.send('Page.navigate', { url: `http://127.0.0.1:${httpPort}/` });
    await new Promise((r) => setTimeout(r, 900));
    await client.send('Runtime.evaluate', {
      expression: `(() => {
        const btn = document.querySelector('button.btn.primary.block');
        if (btn) btn.click();
        return Boolean(btn);
      })()`,
      returnByValue: true,
    });
    await new Promise((r) => setTimeout(r, 1200));
    const dashCheck = await client.send('Runtime.evaluate', {
      expression: `(() => ({
        path: location.pathname,
        hasCockpit: Boolean(document.querySelector('.ck-launcher')),
        hasTour: Boolean(document.querySelector('.tour-back')),
        hasConsent: Boolean(document.querySelector('.consent')),
      }))()`,
      returnByValue: true,
    });
    const dcVal = dashCheck.result?.value || {};
    if (!String(dcVal.path || '').includes('/dashboard') || !dcVal.hasCockpit) {
      failures++;
      console.error('  FAIL Setup -> Dashboard / Cockpit check failed:', dcVal);
    } else if (dcVal.hasTour && dcVal.hasConsent) {
      failures++;
      console.error('  FAIL Erststart: Tour & ConsentBanner sind gleichzeitig sichtbar!', dcVal);
    } else {
      console.log(`  ok   Setup -> /dashboard & CockpitLauncher verified (tour=${dcVal.hasTour}, consent=${dcVal.hasConsent})`);
      // Dismiss Tour cleanly if open before modal check
      await client.send('Runtime.evaluate', {
        expression: `[...document.querySelectorAll('.tour-back button')].find((b) => b.textContent?.includes('Überspringen'))?.click()`,
      });
      await new Promise((r) => setTimeout(r, 150));
      // Verify Cockpit customizer modal opens without horizontal clipping
      await client.send('Runtime.evaluate', {
        expression: `(() => {
          const btn = [...document.querySelectorAll('.ck-launcher button')].find((b) => b.textContent?.includes('Anpassen'));
          if (btn) btn.click();
        })()`,
      });
      await new Promise((r) => setTimeout(r, 250));
      const modalRes = await client.send('Runtime.evaluate', {
        expression: `(() => {
          const m = document.querySelector('.ck-modal');
          if (!m) return { ok: false, reason: 'missing' };
          const r = m.getBoundingClientRect();
          const ok = r.width > 100 && r.left >= -2 && r.right <= window.innerWidth + 2;
          const done = [...document.querySelectorAll('.ck-modal button')].find((b) => b.textContent?.includes('Fertig'));
          if (done) done.click();
          return { ok, left: Math.round(r.left), right: Math.round(r.right), iw: window.innerWidth };
        })()`,
        returnByValue: true,
      });
      const mv = modalRes.result?.value || {};
      if (!mv.ok) {
        failures++;
        console.error('  FAIL Cockpit modal check failed:', mv);
      } else {
        console.log(`  ok   Cockpit Anpassen-Modal (${mv.left}..${mv.right} / ${mv.iw})`);
      }
    }
    const ligCheck = await client.send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        await document.fonts.ready;
        const box = document.createElement('div');
        box.style.cssText = 'position:fixed;left:-9999px;top:0;font-size:20px;visibility:hidden;white-space:nowrap;';
        box.innerHTML = '<span>(a)</span><span>(c)</span><span>©</span>';
        document.body.appendChild(box);
        const [a, c, copy] = [...box.querySelectorAll('span')].map((el) => Math.round(el.getBoundingClientRect().width * 10) / 10);
        const fvl = getComputedStyle(document.body).fontVariantLigatures;
        box.remove();
        return { a, c, copy, fvl, ok: fvl === 'none' && c > copy * 1.25 };
      })()`,
    });
    const lv = ligCheck.result?.value || {};
    if (!lv.ok) {
      failures++;
      console.error('  FAIL (c)-Ligatur-Regression:', lv);
    } else {
      console.log(`  ok   (c) ohne ©-Ligatur (fvl=${lv.fvl}, (c)=${lv.c}px > ©=${lv.copy}px, (a)=${lv.a}px)`);
    }
    client.drainEvents('Runtime.exceptionThrown');

    const routes = [
      '/dashboard',
      '/library',
      '/deck/d1',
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
      '/clavea',
      '/sketchcraft',
      '/keyflow',
      '/chesslab',
    ];
    const viewports = [
      { name: 'desktop', width: 1440, height: 900, mobile: false },
      { name: 'mobile-390', width: 390, height: 844, mobile: true },
      { name: 'mobile-360', width: 360, height: 780, mobile: true },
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
            let clips = 0;
            let fixedOverlap = false;
            let extraIssue = '';

            if (${vp.mobile}) {
              for (const el of document.querySelectorAll('button, a, input, select, [role="tab"]')) {
                const st = getComputedStyle(el);
                if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) continue;
                const r = el.getBoundingClientRect();
                if (r.width < 3 || r.height < 3) continue;
                let p = el.parentElement, inScroll = false;
                while (p && p !== document.body) {
                  const pst = getComputedStyle(p);
                  if ((pst.overflowX === 'auto' || pst.overflowX === 'scroll') && p.scrollWidth > p.clientWidth + 2) { inScroll = true; break; }
                  p = p.parentElement;
                }
                if (!inScroll && (r.right > iw + 2 || r.left < -2)) clips++;
              }
              const fixedEls = Array.from(document.querySelectorAll('.phone-nav, .phone-bar, .phone-learn, .consent, .pip-tip, .undo-toast, .toaster')).filter(el => {
                const st = getComputedStyle(el);
                return st.display !== 'none' && st.visibility !== 'hidden' && el.getBoundingClientRect().height > 5;
              });
              for (let i = 0; i < fixedEls.length; i++) {
                for (let j = i + 1; j < fixedEls.length; j++) {
                  const ra = fixedEls[i].getBoundingClientRect(), rb = fixedEls[j].getBoundingClientRect();
                  const ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
                  const oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
                  if (ox > 2 && oy > 2) fixedOverlap = true;
                }
              }
              if (${JSON.stringify(route)} === '/tools?tab=timeline') {
                const pins = Array.from(document.querySelectorAll('.tl-pin-card')).map(el => el.getBoundingClientRect());
                for (let i = 0; i < pins.length; i++) {
                  for (let j = i + 1; j < pins.length; j++) {
                    const ox = Math.min(pins[i].right, pins[j].right) - Math.max(pins[i].left, pins[j].left);
                    const oy = Math.min(pins[i].bottom, pins[j].bottom) - Math.max(pins[i].top, pins[j].top);
                    if (ox > 2 && oy > 2) extraIssue = 'tl-pin-overlap';
                  }
                }
              }
              if (${JSON.stringify(route)} === '/clavea') {
                const topH = document.querySelector('.cl-topbar')?.getBoundingClientRect().height || 0;
                if (topH > 115) extraIssue = 'cl-topbar-tall:' + Math.round(topH);
              }
              if (${JSON.stringify(route)} === '/sketchcraft') {
                const topH = document.querySelector('.sc-topbar')?.getBoundingClientRect().height || 0;
                if (topH > 110) extraIssue = 'sc-topbar-tall:' + Math.round(topH);
              }
              if (${JSON.stringify(route)} === '/keyflow') {
                const topH = document.querySelector('.kf-topbar')?.getBoundingClientRect().height || 0;
                if (topH > 115) extraIssue = 'kf-topbar-tall:' + Math.round(topH);
              }
              if (${JSON.stringify(route)} === '/chesslab') {
                const topH = document.querySelector('.ch-topbar')?.getBoundingClientRect().height || 0;
                if (topH > 115) extraIssue = 'ch-topbar-tall:' + Math.round(topH);
              }
            }
            return { textLen, sw, iw, clips, fixedOverlap, extraIssue };
          })()`,
          returnByValue: true,
        });
        const val = evalRes.result?.value || { textLen: 0, sw: 0, iw: 0, clips: 0, fixedOverlap: false, extraIssue: '' };
        let popIssue = '';
        if (vp.mobile && route === '/clavea') {
          for (const lbl of ['Metronom', 'MIDI / Setup']) {
            await client.send('Runtime.evaluate', {
              expression: `(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent?.includes('${lbl}')); if (b) b.click(); })()`,
            });
            await new Promise((r) => setTimeout(r, 150));
            const popRes = await client.send('Runtime.evaluate', {
              expression: `(() => {
                const p = document.querySelector('.cl-setup-popover'), t = document.querySelector('.cl-topbar');
                if (!p || !t) return 'missing';
                const pr = p.getBoundingClientRect(), tr = t.getBoundingClientRect();
                if (pr.top < tr.bottom - 1) return 'overlapsTopbar';
                if (pr.bottom > window.innerHeight + 1) return 'clipsBottom';
                return '';
              })()`,
              returnByValue: true,
            });
            if (popRes.result?.value) popIssue += `${lbl}:${popRes.result.value} `;
          }
        }
        const exceptions = client.drainEvents('Runtime.exceptionThrown');
        const noErrors = exceptions.length === 0;
        const rendered = val.textLen > 0;
        const noOverflow = val.sw <= val.iw + 2 && val.clips === 0 && !val.fixedOverlap && !val.extraIssue && !popIssue;
        const passed = noErrors && rendered && noOverflow;
        if (!passed) failures++;
        console.log(
          `${passed ? '  ok  ' : '  FAIL'} ${route} (text=${val.textLen}, scroll=${val.sw}/${val.iw}, clips=${val.clips}${val.fixedOverlap ? ', fixedOverlap!' : ''}${val.extraIssue ? ', ' + val.extraIssue : ''}${popIssue ? ', ' + popIssue.trim() : ''}, errors=${exceptions.length})`,
        );
        if (!noErrors) {
          console.error('   Exception:', JSON.stringify(exceptions[0]));
        }
      }
    }

    // Dark-mode verification pass across core routes (Desktop + Mobile 390)
    await client.send('Page.navigate', { url: `http://127.0.0.1:${httpPort}/settings` });
    await new Promise((r) => setTimeout(r, 800));
    await client.send('Runtime.evaluate', {
      expression: `(() => {
        const darkBtn = [...document.querySelectorAll('[role="radio"]')].find((b) => b.textContent?.trim() === 'Dunkel');
        if (darkBtn) darkBtn.click();
      })()`,
    });
    await new Promise((r) => setTimeout(r, 300));
    const darkViewports = [
      { name: 'dark-desktop', width: 1440, height: 900, mobile: false },
      { name: 'dark-mobile-390', width: 390, height: 844, mobile: true },
    ];
    for (const vp of darkViewports) {
      console.log(`\nViewport: ${vp.name} (${vp.width}x${vp.height})`);
      await client.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.mobile ? 2 : 1,
        mobile: vp.mobile,
      });
      for (const route of ['/dashboard', '/tools', '/stats', '/settings']) {
        client.drainEvents('Runtime.exceptionThrown');
        await client.send('Page.navigate', { url: `http://127.0.0.1:${httpPort}${route}` });
        await new Promise((r) => setTimeout(r, 800));
        const res = await client.send('Runtime.evaluate', {
          expression: `(() => {
            const theme = document.documentElement.dataset.theme;
            const sw = document.documentElement.scrollWidth;
            const iw = window.innerWidth;
            const textLen = (document.getElementById('root')?.innerText || '').trim().length;
            let clips = 0;
            if (${vp.mobile}) {
              for (const el of document.querySelectorAll('button, a, input, select, [role="tab"]')) {
                const st = getComputedStyle(el);
                if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) continue;
                const r = el.getBoundingClientRect();
                if (r.width < 3 || r.height < 3) continue;
                let p = el.parentElement, inScroll = false;
                while (p && p !== document.body) {
                  const pst = getComputedStyle(p);
                  if ((pst.overflowX === 'auto' || pst.overflowX === 'scroll') && p.scrollWidth > p.clientWidth + 2) { inScroll = true; break; }
                  p = p.parentElement;
                }
                if (!inScroll && (r.right > iw + 2 || r.left < -2)) clips++;
              }
            }
            return { theme, sw, iw, textLen, clips };
          })()`,
          returnByValue: true,
        });
        const v = res.result?.value || {};
        const exceptions = client.drainEvents('Runtime.exceptionThrown');
        const ok = exceptions.length === 0 && v.theme === 'dark' && v.textLen > 0 && v.sw <= v.iw + 2 && v.clips === 0;
        if (!ok) failures++;
        console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${route} (theme=${v.theme}, scroll=${v.sw}/${v.iw}, clips=${v.clips}, errors=${exceptions.length})`);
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
