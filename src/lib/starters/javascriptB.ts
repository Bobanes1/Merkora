import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildJavascriptStagesB(now: number): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask)
     ============================================================================ */

  const fetchLifecycleDiagram: Diagram = {
    type: 'flow',
    title: 'Lebenszyklus eines robusten fetch-Requests',
    steps: [
      'AbortController & Timeout anlegen',
      'fetch(url, { signal }) starten',
      'response.ok & HTTP-Status prüfen',
      'await response.json() auslesen',
      'Cleanup im finally & gezielter Retry',
    ],
  };

  const uniFlowDiagram: Diagram = {
    type: 'cycle',
    title: 'Unidirektionaler Datenfluss in reaktiven UIs',
    steps: [
      'State (Single Source of Truth)',
      'Pure Render erzeugt UI-Ansicht',
      'Nutzer-Event löst Action aus',
      'Reducer liefert neuen State',
    ],
  };

  const tsCompileFlowDiagram: Diagram = {
    type: 'flow',
    title: 'Vom TypeScript-Quellcode zur JavaScript-Laufzeit',
    steps: [
      'TypeScript-Code (.ts) schreiben',
      'Type-Checker prüft Typen statisch',
      'Transpiler entfernt alle Typ-Annotationen',
      'Reines JavaScript (.js) entsteht',
      'Browser oder Node führt JS aus',
    ],
  };

  /* ============================================================================
     STUFE 4: ASYNCHRONES JAVASCRIPT & EVENT LOOP
     ============================================================================ */

  const s4: Stage = {
    id: 'sjs-st4',
    name: 'Stufe 4: Asynchrones JavaScript & Event Loop',
    goal: 'Call Stack, Web APIs, Microtask- und Callback-Queue sicher durchblicken, Promises und async/await fehlerfrei steuern sowie robuste fetch-Requests mit AbortController und Backoff bauen.',
    sheet: `# JavaScript Stufe 4 – Spickzettel: Asynchronität & Event Loop

- **Event Loop & Reihenfolge:** JavaScript arbeitet single-threaded auf dem **Call Stack**. Erst wenn der Stack komplett leer ist, leert die Event Loop **alle Microtasks** (\`Promise.then\`, \`queueMicrotask\`, \`await\`-Fortsetzungen) — und erst danach **einen Macrotask** (\`setTimeout\`, DOM-Event, I/O) aus der Callback Queue.
- **Promises:** Zustände \`pending\` → einmalig \`fulfilled\` (via \`resolve\`) oder \`rejected\` (via \`reject\`). Verkettung mit \`.then()\`, Fehlerfang mit \`.catch()\`, Aufräumen mit \`.finally()\`. In \`.then()\` **immer \`return\`** schreiben, sonst erhält der nächste Schritt \`undefined\`.
- **Kombinatoren:**
  - \`Promise.all([...])\` — alle parallel; bricht beim **ersten** Fehler sofort ab (*Fail-Fast*).
  - \`Promise.allSettled([...])\` — wartet auf **alle** und liefert \`{ status: 'fulfilled', value }\` oder \`{ status: 'rejected', reason }\`.
  - \`Promise.race([...])\` — gewinnt das **allererste** erledigte oder abgelehnte Promise (z. B. Timeout-Wettrennen).
- **\`async / await\`:** Eine \`async\`-Funktion gibt **immer ein Promise** zurück. \`await\` pausiert nur die eigene Funktion (nicht den Browser!). Unabhängige Requests **parallel** mit \`Promise.all([f1(), f2()])\` laden statt nacheinander mit zwei \`await\`-Zeilen.
- **\`fetch\` & HTTP:** \`fetch()\` wirft **nur** bei Netzwerkfehlern oder Abbruch (\`AbortError\`) — bei HTTP \`404\` oder \`500\` bleibt das Promise **fulfilled**! Deshalb immer \`if (!res.ok) throw new Error(...)\` prüfen.
- **Timeout & Retry:** Mit \`AbortController\` + \`setTimeout(() => ctrl.abort(), ms)\` laufende Requests sauber abbrechen und Timer im \`finally\` löschen. Retries nur bei transienten Fehlern (\`5xx\`, Netzwerk) mit **exponentiellem Backoff** (\`base * 2 ** attempt\`, gedeckelt).`,
    lessons: [
      /* ---------- Lektion 13 ---------- */
      {
        id: 'sjs-l13',
        title: 'Call Stack, Web APIs, Callback Queue vs. Microtask Queue',
        goal: 'Die Ausführungsreihenfolge von synchronem Code, Promises und setTimeout über die Event Loop exakt vorhersagen.',
        set: makeSet('sjs-l13-set', now, {
          kind: 'java',
          topic: 'Event Loop, Microtasks & Callback Queue',
          intro: 'Warum läuft `Promise.resolve().then(...)` vor `setTimeout(..., 0)` — obwohl 0 Millisekunden angegeben sind? Hier knackst du das Herzstück von JavaScript.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Das Rätsel der vertauschten Logs',
            role: 'Frontend-Debuggerin im Performance-Team',
            setting: 'In einer Live-App erscheint ein Status-Update in falscher Reihenfolge, und ein Button friert für 2 Sekunden ein.',
            goal: 'Den genauen Ablauf von Call Stack, Web APIs, Microtask Queue und Callback Queue aufdecken.',
          },
          glossary: [
            { term: 'Call Stack', def: 'Der Stapel aktuell laufender synchroner Funktionsaufrufe (Last-In, First-Out). JavaScript hat pro Thread genau einen Call Stack.' },
            { term: 'Web APIs', def: 'Browser- bzw. Laufzeit-Schnittstellen außerhalb der JS-Engine (z. B. Timer, fetch, DOM-Events), die Wartezeiten nebenläufig übernehmen.' },
            { term: 'Microtask Queue', def: 'Hochpriorisierte Warteschlange für Promise-Reaktionen (.then/.catch/.finally) und queueMicrotask — wird vor jedem Macrotask vollständig geleert.' },
            { term: 'Callback Queue', def: 'Auch Task- oder Macrotask-Queue: Warteschlange für Timer-Callbacks (setTimeout), Klick-Events und I/O-Aufgaben.' },
          ],
          hook: {
            title: 'Erst tippen: Welche Reihenfolge erscheint in der Konsole?',
            text: 'Schau dir diese 4 Zeilen an:\n```js\nconsole.log("A");\nsetTimeout(() => console.log("B"), 0);\nPromise.resolve().then(() => console.log("C"));\nconsole.log("D");\n```\nIn welcher Reihenfolge erscheinen `A`, `B`, `C`, `D`?',
            analogy: 'Wie an einer Supermarktkasse mit VIP-Spur: Erst werden alle Kunden am Band bedient (synchron), dann alle VIPs (Microtasks) und erst danach der reguläre Nachrücker (Timer).',
            check: {
              type: 'choice',
              q: 'Was gibt das Snippet exakt aus?',
              options: ['A, D, C, B', 'A, B, C, D', 'A, C, D, B'],
              correct: 0,
              why: 'Zuerst laufen die synchronen Logs `A` und `D` auf dem Call Stack. Danach leert die Event Loop zuerst die Microtask Queue (`C`) und erst dann die Callback Queue (`B`).',
            },
          },
          bites: [
            {
              title: 'Ein einziger Call Stack & ausgelagerte Web APIs',
              text: 'JavaScript ist im Kern **single-threaded**: Es gibt genau einen **Call Stack**, der synchron Zeile für Zeile abarbeitet. Ruft dein Code `setTimeout(fn, 1000)` oder `fetch(...)` auf, wartet der Call Stack *nicht* still herum — er delegiert die Wartezeit an die **Web APIs** des Browsers (oder libuv in Node.js) und macht sofort mit der nächsten Zeile weiter. Läuft dagegen eine schwere synchrone `while`-Schleife auf dem Call Stack, blockiert sie alles: weder Klicks noch Timer noch Bildschirm-Rendering kommen dran.',
              analogy: 'Wie ein einziger Koch in einer Küche: Den Backofen (Web API) stellt er auf 10 Minuten ein und schneidet währenddessen weiter Gemüse — statt 10 Minuten vor die Ofentür zu starren.',
              takeaway: 'Synchroner Code blockiert den Call Stack; Wartezeiten übergeben Web APIs aus der Hand.',
              pitfall: 'Ein `setTimeout(fn, 100)` garantiert nur eine *Mindestwartezeit* von 100 ms — blockiert der Call Stack 500 ms lang, startet `fn` frühestens nach 500 ms!',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Mit `setTimeout(fn, 50)` wird `fn` exakt nach 50 ms ausgeführt, selbst wenn gerade eine 300 ms dauernde synchrone Schleife auf dem Call Stack läuft.',
                answer: false,
                why: 'Falsch! Die Event Loop schiebt Callbacks erst auf den Call Stack, wenn dieser komplett leer ist. `50 ms` ist immer nur eine Mindestverzögerung.',
              },
            },
            {
              title: 'Microtask Queue schlägt Callback Queue (Macrotasks)',
              text: 'Wenn Web APIs oder Promises fertig sind, landen ihre Callbacks nicht direkt auf dem Call Stack, sondern in zwei verschiedenen Warteschlangen. **Promise-Reaktionen** (`.then`, `.catch`, `.finally`, Code nach `await`, `queueMicrotask`) wandern in die **Microtask Queue**. Timer (`setTimeout`, `setInterval`) und Benutzer-Events wandern in die **Callback Queue** (auch **Macrotask Queue**). Sobald der Call Stack leer ist, führt die **Event Loop** *zuerst sämtliche* wartenden Microtasks aus — inklusive neuer Microtasks, die dabei entstehen — und holt erst danach den nächsten einzelnen Macrotask!',
              analogy: 'Nach jeder Aufgabe schaut die Event Loop zuerst ins Eil-Postfach (Microtask Queue) und leert es komplett, bevor sie genau einen Brief aus dem normalen Postfach (Callback Queue) öffnet.',
              takeaway: 'Reihenfolge jeder Runde: 1. Call Stack (synchron) → 2. gesamte Microtask Queue → 3. ein Macrotask aus der Callback Queue.',
              contrast: {
                myth: '`setTimeout(fn, 0)` führt `fn` sofort vor allen Promises aus, weil die Verzögerung 0 ms beträgt.',
                reality: '`setTimeout(..., 0)` landet immer in der Callback Queue (Macrotask) — Promises laufen in der höher priorisierten Microtask Queue stets davor.',
                why: 'Die Event Loop prüft nach dem leeren Call Stack zwingend zuerst die Microtask Queue.',
              },
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Warteschlange leert die Event Loop vollständig, sobald der Call Stack leer ist?',
                options: ['Die Microtask Queue (z. B. .then / queueMicrotask)', 'Die Callback Queue (z. B. setTimeout)', 'Beide abwechselnd nach Zufall'],
                correct: 0,
                why: 'Microtasks haben immer Vorrang vor Macrotasks und werden komplett abgearbeitet, bevor der nächste Timer-Callback startet.',
              },
            },
            {
              title: 'Starvation vermeiden & Rendering im Blick behalten',
              text: 'Da die Event Loop die **Microtask Queue vollständig leert**, bevor der Browser neu zeichnen (Repaint) oder den nächsten Macrotask bearbeiten darf, kann eine endlose Kette rekursiver Microtasks (`Promise.resolve().then(loop)`) die Oberfläche komplett einfrieren (**Microtask Starvation**). Willst du eine große Arbeit in Portionen aufteilen, damit der Browser zwischendurch Klicks und Animationen verarbeitet, gibst du die Kontrolle besser über einen Macrotask (`setTimeout(nextChunk, 0)`) oder `requestAnimationFrame` ab.',
              analogy: 'Wenn ständig neue VIP-Kunden an der Kasse vordrängeln, kommt die normale Schlange nie dran und der Laden verstopft.',
              takeaway: 'Microtasks für schnelle Folge-Schritte (Promises); Macrotasks / Chunking, um dem Browser Luft zum Rendern zu lassen.',
              pitfall: 'Rekursive `Promise.resolve().then(...)`-Schleifen ohne Abbruchbedingung blockieren Klicks und Rendering genauso wie `while (true)`.',
              check: {
                type: 'gap',
                prompt: 'Um den Browser bei großer Rechenarbeit zwischendurch rendern zu lassen, lagert man den nächsten Schritt über einen Macrotask wie `{{1}}` aus.',
                answer: ['setTimeout'],
                options: ['setTimeout', 'Promise.resolve', 'queueMicrotask', 'JSON.parse'],
                why: '`setTimeout(..., 0)` reiht den nächsten Chunk in die Callback Queue ein, sodass Microtasks und Browser-Rendering vorher zum Zug kommen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Zusammenspiel von Call Stack, Web APIs, Microtask Queue, Callback Queue und Event Loop.',
              diagram: {
                type: 'flow',
                title: 'Die JavaScript Event Loop',
                steps: [
                  '1. Call Stack (synchroner Code)',
                  '2. Web APIs (Timer, fetch, Events)',
                  '3. Microtask Queue (Promises — komplett!)',
                  '4. Browser Render & 1 Macrotask',
                  '5. Event Loop startet nächste Runde',
                ],
              },
            },
            {
              caption: 'Direkter Vergleich: Microtask Queue vs. Callback Queue (Macrotasks).',
              diagram: {
                type: 'compare',
                title: 'Microtask Queue vs. Callback Queue',
                columns: [
                  {
                    title: 'Microtask Queue (Vorrang)',
                    items: [
                      'Promise .then / .catch / .finally',
                      'Code direkt nach await',
                      'queueMicrotask(fn)',
                      'Wird nach jedem Task komplett geleert',
                    ],
                  },
                  {
                    title: 'Callback Queue (Macrotasks)',
                    items: [
                      'setTimeout & setInterval',
                      'DOM-Events (click, input)',
                      'Netzwerk-/I/O-Callbacks',
                      'Immer nur 1 Task pro Tick',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Bestimme die exakte Konsolen-Ausgabe dieses Event-Loop-Snippets.',
            code: 'console.log("Start");\nsetTimeout(() => console.log("Timer"), 0);\nPromise.resolve()\n  .then(() => console.log("Micro 1"))\n  .then(() => console.log("Micro 2"));\nconsole.log("Ende");',
            steps: [
              'Zeile 1 läuft synchron auf dem Call Stack → Ausgabe `"Start"`.',
              'Zeile 2 registriert den Timer bei der Web API → Callback `"Timer"` wandert in die Callback Queue.',
              'Zeile 3–5 erzeugt ein bereits erfülltes Promise → `"Micro 1"` wandert in die Microtask Queue.',
              'Zeile 6 läuft synchron → Ausgabe `"Ende"`. Jetzt ist der Call Stack leer!',
              'Event Loop leert die Microtask Queue komplett: `"Micro 1"` läuft und reiht `"Micro 2"` ein → `"Micro 2"` läuft sofort danach.',
              'Erst wenn kein Microtask mehr wartet, holt die Event Loop `"Timer"` aus der Callback Queue.',
            ],
            answer: 'Start → Ende → Micro 1 → Micro 2 → Timer',
            checkpoint: {
              afterStep: 3,
              question: 'Der Call Stack ist nach `"Ende"` leer. Was führt die Event Loop als Nächstes aus?',
              options: ['"Micro 1" aus der Microtask Queue', '"Timer" aus der Callback Queue', 'Beide gleichzeitig in zwei Threads'],
              correct: 0,
              explain: 'Die Microtask Queue hat strikten Vorrang vor der Callback Queue.',
            },
            whatIf: {
              question: 'Was passiert, wenn `"Micro 1"` innerhalb seines Callbacks noch einen weiteren `Promise.resolve().then(() => console.log("Micro 1b"))` startet?',
              answer: 'Auch `"Micro 1b"` wird noch vor `"Timer"` ausgeführt, weil die Event Loop die Microtask Queue komplett leer räumt, bevor der nächste Macrotask dran ist.',
            },
          },
          program: {
            lang: 'javascript',
            code: 'const log = [];\nlog.push("1:sync");\n// setTimeout -> Callback Queue\n// Promise.then -> Microtask Queue\nlog.push("2:sync");\nlog.push("3:micro");\nlog.push("4:macro");',
            output: '["1:sync","2:sync","3:micro","4:macro"]',
            trace: [
              { line: 1, vars: { log: '[]' }, note: 'Leeres Protokoll-Array anlegen.' },
              { line: 2, vars: { log: '["1:sync"]' }, note: 'Erster synchroner Schritt auf dem Call Stack.' },
              { line: 5, vars: { log: '["1:sync","2:sync"]' }, note: 'Zweiter synchroner Schritt läuft noch vor jeder Queue.' },
              { line: 6, vars: { log: '["1:sync","2:sync","3:micro"]' }, note: 'Call Stack leer → Microtask Queue wird zuerst abgearbeitet.' },
              { line: 7, vars: { log: '["1:sync","2:sync","3:micro","4:macro"]' }, note: 'Erst ganz am Ende kommt der Macrotask (Timer) dran.' },
            ],
          },
          bossIndex: 4,
          labs: [],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die vier Ausgaben in die exakte Reihenfolge, in der die JavaScript-Event-Loop sie ausführt.',
              items: [
                'console.log("1. Synchroner Start")',
                'console.log("2. Synchrones Ende")',
                'Promise.resolve().then(() => console.log("3. Microtask"))',
                'setTimeout(() => console.log("4. Macrotask"), 0)',
              ],
              hints: ['Erst der gesamte synchrone Call Stack, dann alle Microtasks, ganz zum Schluss Macrotasks.'],
              explain: 'Synchroner Code läuft komplett durch, bevor die Event Loop zuerst die Microtask Queue und danach die Callback Queue abarbeitet.',
            },
            {
              type: 'trace',
              lang: 'javascript',
              prompt: 'Verfolge diesen Event-Loop-Ablauf Schritt für Schritt und sage die nächsten ausgeführten Zeilen sowie den Zustand von `out` voraus.',
              code: 'let out = "";\nout += "S1,";\nsetTimeout(() => { out += "T1"; }, 0);\nPromise.resolve().then(() => { out += "P1,"; });\nout += "S2,";',
              steps: [
                { line: 1, vars: { out: '' }, note: 'Initialisierung von out auf dem Call Stack.' },
                { line: 2, vars: { out: 'S1,' }, note: 'Synchroner Aufruf hängt "S1," an.' },
                { line: 3, vars: { out: 'S1,' }, note: 'setTimeout registriert Callback "T1" in der Callback Queue (läuft noch nicht!).' },
                { line: 4, vars: { out: 'S1,' }, note: 'Promise.then registriert Callback "P1," in der Microtask Queue (läuft noch nicht!).' },
                { line: 5, vars: { out: 'S1,S2,' }, note: 'Synchrones Ende: "S2," wird angehängt. Call Stack ist jetzt leer.' },
                { line: 4, vars: { out: 'S1,S2,P1,' }, note: 'Event Loop leert zuerst die Microtask Queue: "P1," läuft.' },
                { line: 3, vars: { out: 'S1,S2,P1,T1' }, note: 'Microtask Queue leer → Event Loop holt Macrotask "T1" aus der Callback Queue.' },
              ],
              checkpoints: [
                { stepIndex: 4, ask: 'varValue', varName: 'out', expected: 'S1,S2,', options: ['S1,S2,', 'S1,T1,P1,S2,', 'S1,P1,S2,'] },
                { stepIndex: 4, ask: 'nextLine', expected: '4', options: ['4', '3', '1'] },
                { stepIndex: 6, ask: 'varValue', varName: 'out', expected: 'S1,S2,P1,T1', options: ['S1,S2,P1,T1', 'S1,S2,T1,P1,', 'S1,P1,T1,S2,'] },
              ],
              hints: ['Zeile 3 und 4 registrieren ihre Callbacks zunächst nur; ausgeführt werden sie erst nach Zeile 5 — und Zeile 4 (Microtask) vor Zeile 3 (Macrotask)!'],
              explain: 'Nach Zeile 5 ist der Call Stack leer. Deshalb springt die Event Loop zuerst zum Microtask in Zeile 4 und erst danach zum Timer-Callback in Zeile 3.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede JavaScript-Operation der passenden Station der Event Loop zu.',
              groups: ['Call Stack (synchron)', 'Microtask Queue', 'Callback Queue (Macrotask)'],
              items: [
                { text: 'const sum = a + b;', group: 0 },
                { text: 'Promise.resolve().then(fn)', group: 1 },
                { text: 'setTimeout(fn, 0)', group: 2 },
                { text: 'queueMicrotask(fn)', group: 1 },
                { text: 'button.addEventListener("click", fn)', group: 2 },
                { text: 'JSON.parse(rawText)', group: 0 },
              ],
              hints: ['Promise-Callbacks und `queueMicrotask` sind Microtasks; Timer und DOM-Events sind Macrotasks.'],
            },
            {
              type: 'spotError',
              prompt: 'Ein Entwickler will eine Ladeanzeige rendern und danach sofort 500 Mio. Schleifendurchläufe starten — doch der Lade-Spinner erscheint nie! Wo liegt der Fehler?',
              steps: [
                'spinner.textContent = "Lädt...";',
                'setTimeout(() => { spinner.textContent = "Fertig"; }, 0);',
                'for (let i = 0; i < 5e8; i++) { /* schwere Berechnung */ }',
                'console.log("Loop beendet");',
              ],
              errorIndex: 2,
              fixes: [
                'Die synchrone `for`-Schleife blockiert den Call Stack, sodass der Browser weder den Spinner rendern noch den Timer ausführen kann — schwere Arbeit gehört in Chunks oder einen Web Worker.',
                '`setTimeout` darf nicht mit `0` Millisekunden aufgerufen werden.',
                '`textContent` funktioniert nur innerhalb eines Promises.',
              ],
              correctFix: 0,
              hints: ['Wann darf der Browser überhaupt neu zeichnen (Repaint)? Nur wenn der Call Stack frei ist!'],
              explain: 'Solange die riesige `for`-Schleife synchron auf dem Call Stack läuft, friert die UI ein. Web Worker oder gechunkte Timer halten die Oberfläche flüssig.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Event-Loop-Scheduler simulieren',
              task: 'Schreibe `scheduleEventLoop(jobs)`. Jeder Job hat `{ name, queue }` mit `queue` aus `"sync"`, `"micro"` oder `"macro"`. Gib ein Array der Job-Namen in exakter Event-Loop-Ausführungsreihenfolge zurück: zuerst alle `"sync"`-Jobs, dann alle `"micro"`-Jobs, zuletzt alle `"macro"`-Jobs (innerhalb jeder Queue in Originalreihenfolge).',
              starter: 'function scheduleEventLoop(jobs) {\n  // Dein Code hier\n  return [];\n}\n',
              tests: [
                {
                  call: 'scheduleEventLoop([{name:"T",queue:"macro"},{name:"A",queue:"sync"},{name:"P",queue:"micro"},{name:"B",queue:"sync"}])',
                  expected: '["A","B","P","T"]',
                },
                {
                  call: 'scheduleEventLoop([{name:"P1",queue:"micro"},{name:"T1",queue:"macro"},{name:"P2",queue:"micro"}])',
                  expected: '["P1","P2","T1"]',
                },
                {
                  call: 'scheduleEventLoop([])',
                  expected: '[]',
                },
              ],
              hints: [
                'Filtere `jobs` dreimal nach `queue === "sync"`, `"micro"` und `"macro"` (oder sammle in drei Arrays) und füge die Namen mit `...` zusammen.',
              ],
              solution: 'function scheduleEventLoop(jobs) {\n  const sync = jobs.filter((j) => j.queue === "sync").map((j) => j.name);\n  const micro = jobs.filter((j) => j.queue === "micro").map((j) => j.name);\n  const macro = jobs.filter((j) => j.queue === "macro").map((j) => j.name);\n  return [...sync, ...micro, ...macro];\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 14 ---------- */
      {
        id: 'sjs-l14',
        title: 'Promises & Kombinatoren (.then, .catch, .finally, Promise.all/allSettled/race)',
        goal: 'Promise-Zustände sicher verketten, Fehler zentral mit .catch/.finally behandeln und den passenden Kombinator wählen.',
        set: makeSet('sjs-l14-set', now, {
          kind: 'java',
          topic: 'Promises & Promise-Kombinatoren',
          intro: 'Statt verschachtelter Callback-Pyramiden („Callback Hell“) machen Promises asynchrone Abläufe flach, komponierbar und sicher behandelbar.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Das Multi-Service-Dashboard',
            role: 'JavaScript-Entwickler im Plattform-Team',
            setting: 'Ein Dashboard lädt Profil, Benachrichtigungen und Wetterdaten aus drei APIs — wenn das Wetter-Widget ausfällt, darf nicht die ganze Seite abstürzen.',
            goal: 'Promise-Ketten sauber bauen und `Promise.all`, `Promise.allSettled` sowie `Promise.race` gezielt einsetzen.',
          },
          glossary: [
            { term: 'Promise', def: 'Ein Platzhalter-Objekt für ein künftiges Ergebnis mit drei Zuständen: pending (offen), fulfilled (erfüllt) oder rejected (abgelehnt).' },
            { term: 'Promise Chaining', def: 'Flaches Verketten mehrerer .then()-Schritte, bei dem jeder Schritt seinen Rückgabewert (oder ein neues Promise) per return weiterreicht.' },
            { term: 'Promise.all', def: 'Startet Promises parallel und erfüllt sich mit dem Ergebnis-Array — lehnt aber sofort ab, sobald auch nur ein Promise fehlschlägt (Fail-Fast).' },
            { term: 'Promise.allSettled', def: 'Wartet immer, bis alle Promises abgeschlossen sind, und liefert für jedes ein Status-Objekt ({ status, value | reason }).' },
          ],
          hook: {
            title: 'Erst tippen: Welcher Kombinator rettet dein Dashboard?',
            text: 'Du lädst 3 Widgets parallel: **Bestellungen** (wichtig), **Profil** (wichtig) und **Wetter** (optional). Der Wetter-Server ist heute offline. Was passiert, wenn du `Promise.all([orders, profile, weather])` verwendest?',
            analogy: 'Wie eine Bergseilschaft: Bei `Promise.all` reißt ein einziger Fehltritt das gesamte Team in den Abbruch.',
            check: {
              type: 'choice',
              q: 'Was passiert bei `Promise.all`, wenn nur `weather` fehlschlägt?',
              options: [
                'Das gesamte `Promise.all` wird abgelehnt (rejected) — auch die erfolgreichen Ergebnisse gehen in diesem Aufruf verloren',
                '`Promise.all` gibt einfach `[orders, profile, null]` zurück',
                '`Promise.all` wiederholt `weather` automatisch dreimal',
              ],
              correct: 0,
              why: '`Promise.all` ist Fail-Fast! Wenn Teilergebnisse überleben sollen, ist `Promise.allSettled` die richtige Wahl.',
            },
          },
          bites: [
            {
              title: 'Die 3 Zustände eines Promise & Einmal-Regel',
              text: 'Ein Promise startet im Zustand **pending** (wartend). Über die Executor-Funktion `new Promise((resolve, reject) => ...)` geht es **genau einmal** entweder in **fulfilled** (mit einem Wert) oder in **rejected** (mit einem Fehlergrund) über. Danach ist es **settled** (unveränderlich): Ein zweites `resolve()` oder `reject()` wird stillschweigend ignoriert.',
              analogy: 'Wie ein bestellter Paketschein: Entweder wird das Paket zugestellt (`fulfilled`) oder die Zustellung scheitert (`rejected`) — nachträglich ungeschehen machen lässt sich das Ergebnis nicht.',
              takeaway: 'Ein Promise wechselt höchstens einmal von `pending` zu `fulfilled` oder `rejected` und bleibt dann unveränderlich.',
              pitfall: 'In einem `.then(val => { ... })` unbedingt `return` schreiben! Vergisst du `return`, bekommt das nächste `.then()` automatisch `undefined`.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was geschieht, wenn im Executor zuerst `resolve("OK")` und direkt danach `reject(new Error("Fail"))` aufgerufen wird?',
                options: [
                  'Das Promise bleibt bei `"OK"` (fulfilled), weil der Zustand nach dem ersten Abschluss eingefroren ist',
                  'Das Promise wechselt nachträglich auf rejected',
                  'JavaScript wirft einen SyntaxError',
                ],
                correct: 0,
                why: 'Sobald ein Promise settled ist, haben weitere Aufrufe von `resolve` oder `reject` keinerlei Wirkung mehr.',
              },
            },
            {
              title: 'Flache Ketten mit .then(), .catch() und .finally()',
              text: 'Jeder Aufruf von `.then()` gibt **selbst ein neues Promise** zurück — dadurch entsteht eine lesbare, flache Kette statt tiefer Einrückung. Tritt irgendwo ein Fehler auf (oder ein `reject`), springt die Kette über alle dazwischenliegenden `.then()`-Blöcke hinweg direkt zum nächsten **`.catch(err => ...)`**. Der Block **`.finally(() => ...)`** läuft *immer* am Ende (egal ob Erfolg oder Fehler) — ideal zum Abschalten eines Lade-Spinners — und reicht Wert oder Fehler unverändert weiter.',
              analogy: 'Wie ein Fließband mit Notausgang: Ein Defekt an Station 1 überspringt Station 2 und 3 direkt zur Reparaturbucht (`.catch`), und am Schluss schaltet `.finally` immer das Licht aus.',
              takeaway: '`.then` transformiert Werte, `.catch` fängt Fehler aus allen Schritten davor, `.finally` räumt immer auf.',
              pitfall: '`.finally()` erhält keine Argumente — und ein `return` darin überschreibt den Wert der Kette nicht (außer man wirft einen Fehler).',
              check: {
                type: 'tf',
                statement: '`.finally()` wird nur dann ausgeführt, wenn das Promise erfolgreich (`fulfilled`) war.',
                answer: false,
                why: 'Falsch! `.finally()` läuft sowohl bei `fulfilled` als auch bei `rejected` — perfekt für Cleanup wie `isLoading = false`.',
              },
            },
            {
              title: 'Promise.all, Promise.allSettled & Promise.race gezielt wählen',
              text: 'Wenn mehrere asynchrone Aufgaben gleichzeitig laufen, wählst du den passenden Kombinator: **`Promise.all(list)`** ist ideal, wenn *alle* Ergebnisse zwingend nötig sind (Fail-Fast beim ersten Fehler). **`Promise.allSettled(list)`** wartet immer auf alle und gibt pro Eintrag `{ status: "fulfilled", value }` oder `{ status: "rejected", reason }` zurück — ideal für unabhängige Dashboard-Widgets oder Batch-Uploads. **`Promise.race(list)`** liefert das Ergebnis (oder den Fehler!) des **schnellsten** Promise — klassisch für ein Timeout-Rennen.',
              analogy: '`Promise.all` = „Alle müssen durchs Ziel“; `Promise.allSettled` = „Zeig mir am Ende die komplette Ergebnisliste aller Starter“; `Promise.race` = „Der Allererste entscheidet“.',
              takeaway: 'Alle Pflicht? `Promise.all`. Teilerfolge okay? `Promise.allSettled`. Schnellster gewinnt? `Promise.race`.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welchen Kombinator wählst du, wenn 5 unabhängige Promises parallel laufen sollen und du danach wissen willst, welche erfolgreich waren und welche fehlgeschlagen sind?',
                options: ['Promise.allSettled', 'Promise.all', 'Promise.race'],
                correct: 0,
                why: '`Promise.allSettled` bricht bei einzelnen Fehlern nicht ab, sondern liefert für jedes Promise ein Status-Objekt.',
              },
            },
          ],
          figures: [
            {
              caption: 'Zustandsübergänge eines JavaScript-Promise (einmalig & unumkehrbar).',
              diagram: {
                type: 'decision',
                title: 'Promise-Lebenszyklus (pending → settled)',
                question: 'Operation erfolgreich?',
                yes: 'resolve(wert) → fulfilled → .then() → .finally()',
                no: 'reject(fehler) → rejected → .catch() → .finally()',
              },
            },
            {
              caption: 'Die drei wichtigsten Promise-Kombinatoren im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Promise-Kombinatoren',
                columns: [
                  { title: 'Promise.all', items: ['Wartet auf alle Erfolge', 'Fail-Fast beim 1. Fehler', 'Ideal für Pflichtdaten'] },
                  { title: 'Promise.allSettled', items: ['Wartet immer auf alle', 'Lehnt selbst nie ab', 'Ideal für Teilergebnisse'] },
                  { title: 'Promise.race', items: ['Erstes settled gewinnt', 'Kann erfüllen oder ablehnen', 'Ideal für Timeouts'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Baue eine Promise-Kette, die einen Benutzer lädt, seinen Namen großschreibt, Fehler abfängt und immer das Lade-Flag beendet.',
            code: 'setLoading(true);\nfetchUser(42)\n  .then((user) => user.name)\n  .then((name) => name.toUpperCase())\n  .then((label) => renderName(label))\n  .catch((err) => renderError(err.message))\n  .finally(() => setLoading(false));',
            steps: [
              '`fetchUser(42)` startet die asynchrone Operation und liefert ein Promise.',
              'Das erste `.then` gibt `user.name` per `return` (Arrow-Kurzform) an den nächsten Schritt weiter.',
              'Das zweite `.then` wandelt den Text in Großbuchstaben um.',
              '`.catch` fängt Fehler sowohl aus `fetchUser` als auch aus jedem `.then`-Schritt davor ab.',
              '`.finally` schaltet den Ladezustand garantiert wieder auf `false`.',
            ],
            answer: 'Flache, fehlertolerante Promise-Kette mit garantiertem Cleanup.',
            checkpoint: {
              afterStep: 1,
              question: 'Was passiert, wenn im ersten `.then` geschweifte Klammern `{ user.name; }` ohne `return` geschrieben werden?',
              options: [
                'Das zweite `.then` erhält `undefined` und `name.toUpperCase()` wirft einen TypeError',
                'JavaScript gibt trotzdem automatisch `user.name` zurück',
                'Das Promise bleibt ewig im Zustand `pending`',
              ],
              correct: 0,
              explain: 'Ohne `return` gibt eine Block-Arrow-Funktion `undefined` zurück — der TypeError springt dann direkt ins `.catch`.',
            },
          },
          bossIndex: 4,
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes Praxisszenario dem passendsten Promise-Kombinator zu.',
              groups: ['Promise.all', 'Promise.allSettled', 'Promise.race'],
              items: [
                { text: 'Checkout braucht zwingend Warenkorb UND Preisliste gleichzeitig', group: 0 },
                { text: '10 Bilder hochladen und danach anzeigen, welche geklappt haben und welche nicht', group: 1 },
                { text: 'API-Request gegen einen 3-Sekunden-Timeout antreten lassen', group: 2 },
                { text: 'Dashboard-Widgets laden, bei denen ein kaputtes Widget die anderen nicht blockieren darf', group: 1 },
                { text: 'Drei Pflicht-Konfigurationsdateien parallel laden, bevor die App startet', group: 0 },
                { text: 'Schnellste Antwort aus zwei redundanten Mirror-Servern übernehmen', group: 2 },
              ],
              hints: ['Frag dich: Darf ein einzelner Fehler alles abbrechen (`all`), willst du den Gesamtbericht (`allSettled`) oder gewinnt der Erste (`race`)?'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Promise-Kette mit sauberer Rückgabe, Fehlerfang und Cleanup.',
              text: 'loadScore()\n  .{{1}}((pts) => pts * 2)\n  .{{2}}((err) => 0)\n  .{{3}}(() => console.log("Fertig"));',
              gaps: [['then'], ['catch'], ['finally']],
              distractors: ['await', 'resolve'],
              hints: ['Erfolg verarbeitet `.then`, Fehler fängt `.catch`, und `.finally` läuft immer.'],
              explain: '`.then` transformiert den Wert, `.catch` liefert im Fehlerfall den Fallback `0`, und `.finally` protokolliert immer den Abschluss.',
            },
            {
              type: 'spotError',
              prompt: 'Warum landet in `renderTotal` immer `undefined` statt des berechneten Preises?',
              steps: [
                'loadCart()',
                '  .then((cart) => { const sum = cart.net * 1.19; })',
                '  .then((total) => renderTotal(total))',
                '  .catch((err) => showError(err));',
              ],
              errorIndex: 1,
              fixes: [
                'Im ersten `.then`-Block fehlt `return sum;` — ohne `return` übergibt er automatisch `undefined` an das nächste `.then`.',
                '`.catch` muss immer vor `.then` stehen.',
                '`cart.net * 1.19` darf nicht mit `const` gespeichert werden.',
              ],
              correctFix: 0,
              hints: ['Schau genau auf den Rückgabewert der Arrow-Funktion in Zeile 2.'],
              explain: 'Sobald eine Arrow-Funktion geschweifte Klammern `{ ... }` hat, benötigt sie ein explizites `return sum;`.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              prompt: 'Markiere im Promise-Code den Executor, den Erfolgs-Handler, den Fehler-Handler und das Cleanup.',
              sourceTitle: 'Promise-Aufbau analysieren',
              markup:
                'const task = new Promise([[(resolve, reject) => { resolve(42); }|executor|Startet die asynchrone Arbeit und legt resolve/reject fest]]);\ntask.[[then((v) => v * 2)|success|Verarbeitet den erfüllten Wert]].[[catch((e) => 0)|error|Fängt Ablehnungen und Fehler ab]].[[finally(() => done = true)|cleanup|Läuft am Ende immer unabhängig vom Ausgang]];',
              tags: [
                { id: 'executor', label: 'Executor' },
                { id: 'success', label: 'Erfolgs-Handler' },
                { id: 'error', label: 'Fehler-Handler' },
                { id: 'cleanup', label: 'Cleanup' },
              ],
              hints: ['Der Executor steckt in `new Promise(...)`; danach folgen `then`, `catch` und `finally`.'],
              explain: 'Diese vier Bausteine bilden das Grundgerüst jeder sauberen Promise-Verarbeitung.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Promise.allSettled-Ergebnisse auswerten',
              task: 'Schreibe `summarizeSettled(results)`. `results` ist ein Array im Format von `Promise.allSettled`: jeder Eintrag hat entweder `{ status: "fulfilled", value }` oder `{ status: "rejected", reason }`. Gib ein Objekt `{ values: [...], errors: [...] }` zurück, das alle `value`-Werte und alle `reason`-Fehlertexte in Originalreihenfolge sammelt.',
              starter: 'function summarizeSettled(results) {\n  // Dein Code hier\n  return { values: [], errors: [] };\n}\n',
              tests: [
                {
                  call: 'summarizeSettled([{status:"fulfilled",value:10},{status:"rejected",reason:"Timeout"},{status:"fulfilled",value:25}])',
                  expected: '{"values":[10,25],"errors":["Timeout"]}',
                },
                {
                  call: 'summarizeSettled([{status:"rejected",reason:"404"},{status:"rejected",reason:"500"}])',
                  expected: '{"values":[],"errors":["404","500"]}',
                },
                {
                  call: 'summarizeSettled([])',
                  expected: '{"values":[],"errors":[]}',
                },
              ],
              hints: ['Prüfe in einer Schleife `item.status === "fulfilled"` → `values.push(item.value)`, sonst `errors.push(item.reason)`.'],
              solution: 'function summarizeSettled(results) {\n  const values = [];\n  const errors = [];\n  for (const r of results) {\n    if (r.status === "fulfilled") values.push(r.value);\n    else errors.push(r.reason);\n  }\n  return { values, errors };\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 15 ---------- */
      {
        id: 'sjs-l15',
        title: 'async / await, Fehlerbehandlung & paralleles vs. sequenzielles Laden',
        goal: 'Asynchronen Code mit async/await und try/catch lesbar schreiben und die häufigste Performance-Falle (unnötig sequenzielle awaits) vermeiden.',
        set: makeSet('sjs-l15-set', now, {
          kind: 'java',
          topic: 'async/await & Parallelität',
          intro: '`async / await` macht Promise-Code so lesbar wie synchronen Code — verführt aber schnell dazu, unabhängige Requests langsam hintereinander statt parallel zu laden!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Ladezeit halbiert: Der Wasserfall-Killer',
            role: 'Performance-Engineer',
            setting: 'Eine Produktseite lädt 4 API-Aufrufe nacheinander in 1.600 ms, obwohl sie unabhängig voneinander sind und in 450 ms fertig sein könnten.',
            goal: '`async/await` fehlerfrei handhaben und sequenzielle Wasserfälle durch echte Parallelität ersetzen.',
          },
          glossary: [
            { term: 'async-Funktion', def: 'Eine mit async markierte Funktion, die ihren Rückgabewert automatisch in ein Promise verpackt (und geworfene Fehler als rejected Promise zurückgibt).' },
            { term: 'await', def: 'Pausiert ausschließlich die aktuelle async-Funktion, bis das dahinterstehende Promise settled ist, und entpackt dessen Wert.' },
            { term: 'Request-Wasserfall', def: 'Performance-Falle, bei der unabhängige Requests unnötig nacheinander per await ausgeführt werden statt parallel.' },
            { term: 'try / catch / finally', def: 'Standard-Fehlerbehandlung für await-Aufrufe: fängt sowohl synchrone Fehler als auch abgelehnte Promises ab.' },
          ],
          hook: {
            title: 'Erst tippen: Wie lange warten die Nutzer?',
            text: 'Zwei unabhängige API-Calls dauern jeweils **300 ms**:\n```js\nconst user = await fetchUser();      // 300 ms\nconst posts = await fetchPosts();    // 300 ms\n```\nWie lange dauert diese Funktion insgesamt — und wie schnell wäre `Promise.all([fetchUser(), fetchPosts()])`?',
            analogy: 'Entweder kochst du erst die Nudeln fertig und setzt danach das Wasser für die Soße auf (600 ms) — oder du nutzt zwei Herdplatten gleichzeitig (300 ms).',
            check: {
              type: 'choice',
              q: 'Welche Gesamtdauer ergibt sich sequenziell vs. parallel?',
              options: ['Sequenziell ca. 600 ms, parallel ca. 300 ms', 'Beide Varianten dauern 300 ms', 'Parallel dauert 600 ms, sequenziell 300 ms'],
              correct: 0,
              why: 'Bei zwei `await`-Zeilen hintereinander startet `fetchPosts()` erst, wenn `fetchUser()` fertig ist! Mit `Promise.all` laufen beide gleichzeitig.',
            },
          },
          bites: [
            {
              title: 'Was async und await unter der Haube wirklich tun',
              text: '`async / await` ist eleganter **syntaktischer Zucker** über Promises. Eine `async`-Funktion gibt **immer ein Promise zurück** — selbst wenn du einfach `return 42;` schreibst, erhält der Aufrufer `Promise<42>`. Das Schlüsselwort `await` darf nur innerhalb einer `async`-Funktion (oder auf Top-Level in ES-Modulen) stehen und legt den Rest der Funktion als **Microtask** zurück, bis das Promise fertig ist.',
              analogy: 'Wie ein Lesezeichen im Buch: Bei `await` legst du das Lesezeichen ein, erledigst andere Aufgaben im Raum und liest exakt an dieser Zeile weiter, sobald die Antwort da ist.',
              takeaway: '`async` macht den Rückgabewert immer zum Promise; `await` pausiert nur diese eine Funktion, niemals den ganzen Browser.',
              contrast: {
                myth: '`await` friert den gesamten Browser-Thread ein, bis der Server antwortet.',
                reality: '`await` gibt den Call Stack sofort frei! Klicks, Animationen und andere Funktionen laufen während des Wartens völlig normal weiter.',
                why: 'Unter der Haube verwandelt JS den Code nach `await` in ein `.then()`-Callback in der Microtask Queue.',
              },
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was liefert eine `async`-Funktion mit `return 42;` beim Aufruf direkt zurück?',
                options: ['Ein erfülltes Promise mit dem Wert 42', 'Direkt die Zahl 42', 'undefined'],
                correct: 0,
                why: 'Jede `async`-Funktion verpackt ihren Rückgabewert automatisch in ein Promise — wer den Wert braucht, nutzt `await` oder `.then()`.',
              },
            },
            {
              title: 'Fehlerbehandlung mit try / catch / finally & vergessenes await',
              text: 'Schlägt ein `await`-Promise fehl (`rejected`), verhält es sich wie ein geworfener Fehler (`throw`) und springt direkt in den umgebenden `catch (err)`-Block. Ein klassischer Bug passiert beim Weiterreichen: `try { return fetchJson(); } catch (e) { ... }` **fängt den Fehler nicht ab**, weil die Funktion das Promise zurückgibt, *bevor* es fehlschlägt! Innerhalb von `try` musst du **`return await fetchJson()`** schreiben, damit der `catch`-Block überhaupt greift.',
              analogy: 'Ohne `await` gibst du dem Kunden ein verschlossenes Paket über den Tresen und schließt deine Werkstatt (`try`) — platzt das Paket draußen, merkst du es nicht mehr.',
              takeaway: 'Innerhalb von `try { ... }` immer `return await promise;` schreiben, wenn der eigene `catch`-Block Fehler abfangen soll.',
              pitfall: 'Ein `async`-Callback in `array.forEach(async (item) => ...)` wird von `forEach` **nicht** abgewartet — Fehler bleiben unbehandelt und die Schleife ist sofort „fertig“!',
              check: {
                type: 'tf',
                statement: 'Die Schleife `array.forEach(async (item) => await fetchJson())` wartet brav, bis alle Promises fertig sind, bevor die nächste Zeile läuft.',
                answer: false,
                why: 'Falsch! `forEach` ignoriert zurückgegebene Promises komplett. Nutze stattdessen `Promise.all` (parallel) oder `for..of` mit `await` (sequenziell).',
              },
            },
            {
              title: 'Sequenziell vs. Parallel: Wann welches Muster?',
              text: 'Hängt Schritt 2 vom Ergebnis von Schritt 1 ab (z. B. erst `user` laden, dann mit `user.teamId` das Team laden), **musst** du sequenziell `await`en. Sind zwei oder mehr Requests dagegen **unabhängig** (z. B. Profil, Benachrichtigungen und Einstellungen für dieselbe `userId`), starte sie gemeinsam über **`const [profile, alerts] = await Promise.all([loadProfile(id), loadAlerts(id)])`**. Die Ladezeit schrumpft von der **Summe** aller Zeiten auf das **Maximum** der langsamsten Anfrage!',
              analogy: 'Sequenziell = erst den Schlüssel holen, dann die Tür aufschließen. Parallel = gleichzeitig Kaffee aufbrühen und Toast rösten.',
              takeaway: 'Abhängig → sequenzielles `await`. Unabhängig → `Promise.all` (Zeit = Max statt Summe).',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Drei unabhängige Requests dauern 200 ms, 450 ms und 150 ms. Wie lange dauert `await Promise.all([...])` ungefähr?',
                options: ['ca. 450 ms (Maximum)', 'ca. 800 ms (Summe)', 'ca. 150 ms (Minimum)'],
                correct: 0,
                why: 'Alle drei laufen gleichzeitig; `Promise.all` ist fertig, sobald die langsamste Anfrage (450 ms) abgeschlossen ist.',
              },
            },
          ],
          figures: [
            {
              caption: 'Sequenzielles Wasserfall-Laden (Summe) vs. paralleles Laden mit Promise.all (Maximum).',
              diagram: {
                type: 'compare',
                title: 'Sequenziell vs. Parallel',
                columns: [
                  { title: 'Sequenziell (Wasserfall)', items: ['const a = await reqA(); // 300ms', 'const b = await reqB(); // 400ms', 'Gesamtzeit: 300 + 400 = 700 ms', 'Nur sinnvoll bei Daten-Abhängigkeit'] },
                  { title: 'Parallel (Promise.all)', items: ['const [a, b] = await Promise.all([', '  reqA(), reqB()', ']);', 'Gesamtzeit: max(300, 400) = 400 ms'] },
                ],
              },
            },
            {
              caption: 'Entscheidungsbaum für Schleifen und mehrere Promises mit async/await.',
              diagram: {
                type: 'decision',
                title: 'Wie mehrere Promises verarbeiten?',
                question: 'Hängt Schritt B vom Ergebnis von A ab?',
                yes: 'Sequenziell: for..of mit await',
                no: { question: 'Darf ein einzelner Fehler alles abbrechen?', yes: 'Promise.all(items.map(fn))', no: 'Promise.allSettled(items.map(fn))' },
              },
            },
          ],
          example: {
            problem: 'Lade erst den angemeldeten Benutzer (braucht man für `teamId`) und lade danach parallel das Team-Profil und die offenen Aufgaben.',
            code: 'async function loadWorkspace() {\n  try {\n    const user = await fetchCurrentUser();\n    const [team, tasks] = await Promise.all([\n      fetchTeam(user.teamId),\n      fetchTasks(user.teamId),\n    ]);\n    return { user, team, tasks };\n  } catch (err) {\n    console.error("Workspace-Fehler:", err.message);\n    return null;\n  }\n}',
            steps: [
              '`fetchCurrentUser()` muss zuerst laufen, weil wir `user.teamId` noch nicht kennen (echte Abhängigkeit).',
              'Sobald `user.teamId` vorliegt, starten `fetchTeam` und `fetchTasks` gleichzeitig per `Promise.all`.',
              'Destructuring `const [team, tasks]` entpackt die Ergebnisse direkt in zwei klare Variablen.',
              'Der `try / catch`-Block fängt Fehler sowohl aus Schritt 1 als auch aus `Promise.all` sicher ab.',
            ],
            answer: 'Optimale Mischung: sequenziell wo abhängig, parallel wo unabhängig.',
            whatIf: {
              question: 'Was passiert, wenn `fetchTasks` fehlschlägt, wir aber `team` trotzdem anzeigen wollen?',
              answer: 'Statt `Promise.all` nutzt man `Promise.allSettled([fetchTeam(...), fetchTasks(...)])` und prüft für beide Ergebnisse `status === "fulfilled"`.',
            },
          },
          bossIndex: 4,
          labs: [],
          tasks: [
            {
              type: 'trace',
              lang: 'javascript',
              prompt: 'Verfolge den Fehlerfluss mit `try / catch / finally` Schritt für Schritt.',
              code: 'let status = "init";\ntry {\n  status = "loading";\n  throw new Error("Offline");\n  status = "loaded";\n} catch (e) {\n  status = "error:" + e.message;\n} finally {\n  status += "|done";\n}',
              steps: [
                { line: 1, vars: { status: 'init' }, note: 'Startzustand setzen.' },
                { line: 3, vars: { status: 'loading' }, note: 'Beginn im try-Block.' },
                { line: 4, vars: { status: 'loading' }, note: 'Fehler wird geworfen (wie ein abgelehntes await) — Zeile 5 wird übersprungen!' },
                { line: 7, vars: { status: 'error:Offline' }, note: 'catch-Block fängt den Fehler ab.' },
                { line: 9, vars: { status: 'error:Offline|done' }, note: 'finally läuft immer am Schluss.' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'nextLine', expected: '7', options: ['7', '5', '9'] },
                { stepIndex: 4, ask: 'varValue', varName: 'status', expected: 'error:Offline|done', options: ['error:Offline|done', 'loaded|done', 'error:Offline'] },
              ],
              hints: ['Nach einem `throw` (oder einem rejected `await`) werden alle verbleibenden Zeilen im `try` übersprungen.'],
              explain: 'Zeile 5 wird nie erreicht; die Ausführung springt direkt in `catch` (Zeile 7) und anschließend immer in `finally` (Zeile 9).',
            },
            {
              type: 'spotError',
              prompt: 'Diese Dashboard-Funktion ist doppelt so langsam wie nötig. Welche Zeile verursacht den unnötigen Wasserfall?',
              steps: [
                'async function loadDashboard(userId) {',
                '  const profile = await fetchProfile(userId);',
                '  const notifications = await fetchNotifications(userId);',
                '  return { profile, notifications };',
                '}',
              ],
              errorIndex: 2,
              fixes: [
                '`fetchNotifications(userId)` hängt nicht von `profile` ab — beide sollten parallel mit `const [profile, notifications] = await Promise.all([fetchProfile(userId), fetchNotifications(userId)])` laufen.',
                '`async` darf nur ein einziges `await` pro Funktion enthalten.',
                '`return { profile, notifications }` muss ebenfalls mit `await` versehen werden.',
              ],
              correctFix: 0,
              hints: ['Prüfe, ob `fetchNotifications` irgendwelche Daten aus `profile` benötigt.'],
              explain: 'Beide Calls brauchen nur `userId`. Parallel mit `Promise.all` laufen sie gleichzeitig statt hintereinander.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu `async / await` sind richtig? (Wähle alle korrekten aus)',
              options: [
                'Eine `async`-Funktion gibt immer ein Promise zurück.',
                '`items.forEach(async fn)` wartet nicht auf die Promises in der Schleife.',
                'In einem `try`-Block braucht `return promise` ein `return await promise`, damit der eigene `catch`-Block Fehler fängt.',
                '`await` blockiert den gesamten Browser-Thread, sodass Nutzer nicht mehr scrollen können.',
              ],
              correct: [0, 1, 2],
              hints: ['Erinnere dich an den Mythos über `await` und das Verhalten von `forEach`.'],
              explain: 'Aussagen 1–3 sind zentrale `async/await`-Regeln; Aussage 4 ist falsch, weil `await` den Call Stack freigibt.',
            },
            {
              type: 'connect',
              prompt: 'Verbinde jedes Asynchron-Muster mit dem passenden Verhalten.',
              nodes: [
                { id: 'forof', label: 'for (const x of list) await fn(x)', role: 'Muster' },
                { id: 'all', label: 'await Promise.all(list.map(fn))', role: 'Muster' },
                { id: 'foreach', label: 'list.forEach(async (x) => await fn(x))', role: 'Muster' },
                { id: 'seq', label: 'Läuft sauber nacheinander (sequenziell)', role: 'Verhalten' },
                { id: 'par', label: 'Läuft gleichzeitig (parallel, Fail-Fast)', role: 'Verhalten' },
                { id: 'bug', label: 'Anti-Pattern: wartet gar nicht ab!', role: 'Verhalten' },
              ],
              edgeKinds: [{ id: 'bewirkt', label: 'bewirkt' }],
              expected: [
                { from: 'forof', to: 'seq', kind: 'bewirkt' },
                { from: 'all', to: 'par', kind: 'bewirkt' },
                { from: 'foreach', to: 'bug', kind: 'bewirkt' },
              ],
              hints: ['`for..of` pausiert pro Runde, `Promise.all` startet alle zugleich, `forEach` ignoriert Promises.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Ladezeit berechnen: Sequenziell vs. Parallel',
              task: 'Schreibe `calcLoadTime(durationsMs, parallel)`. Wenn `durationsMs` leer ist, gib `0` zurück. Ist `parallel` gleich `true`, gib die maximale Dauer zurück (alle laufen gleichzeitig). Ist `parallel` gleich `false`, gib die Summe aller Dauern zurück.',
              starter: 'function calcLoadTime(durationsMs, parallel) {\n  // Dein Code hier\n  return 0;\n}\n',
              tests: [
                { call: 'calcLoadTime([200, 450, 150], false)', expected: '800' },
                { call: 'calcLoadTime([200, 450, 150], true)', expected: '450' },
                { call: 'calcLoadTime([], true)', expected: '0' },
                { call: 'calcLoadTime([120], false)', expected: '120' },
              ],
              hints: ['Prüfe zuerst `if (!durationsMs.length) return 0;`, dann `Math.max(...durationsMs)` vs. `reduce((a, b) => a + b, 0)`.'],
              solution: 'function calcLoadTime(durationsMs, parallel) {\n  if (!durationsMs.length) return 0;\n  return parallel ? Math.max(...durationsMs) : durationsMs.reduce((sum, d) => sum + d, 0);\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 16 ---------- */
      {
        id: 'sjs-l16',
        title: 'fetch API, HTTP-Statuscodes, JSON, AbortController & Retry/Timeout',
        goal: 'HTTP-Antworten mit fetch korrekt prüfen, laufende Requests mit AbortController abbrechen und stabile Retry-Strategien mit Backoff entwerfen.',
        set: makeSet('sjs-l16-set', now, {
          kind: 'java',
          topic: 'fetch API, HTTP, AbortController & Retry',
          intro: 'Ein naives `await fetch(url).then(r => r.json())` bricht in Produktion schnell zusammen: 404-Fehler rutschen durch, hängende Requests laufen ewig und überlastete Server werden kaputt-retried.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Produktionsfester API-Client',
            role: 'Lead-Entwickler für eine mobile Web-App',
            setting: 'Nutzer im Zug haben wackeliges 4G-Netz: Requests hängen minutenlang, und ein HTTP 500 führt zu einem kryptischen JSON-SyntaxError.',
            goal: 'Einen widerstandsfähigen `fetch`-Ablauf mit Statusprüfung, `AbortController`-Timeout und exponentiellem Backoff bauen.',
          },
          glossary: [
            { term: 'response.ok', def: 'Boolean der Fetch-Response: true genau dann, wenn der HTTP-Statuscode im Erfolgsbereich 200–299 liegt.' },
            { term: 'AbortController', def: 'Browser-API, deren .signal an fetch() übergeben wird, um einen laufenden Netzwerk-Request per controller.abort() gezielt abzubrechen.' },
            { term: 'Exponentieller Backoff', def: 'Wiederholungs-Strategie, bei der sich die Wartezeit pro Fehlversuch verdoppelt (z. B. 200 ms → 400 ms → 800 ms), begrenzt durch ein Maximum.' },
            { term: 'Idempotenz', def: 'Eigenschaft einer Anfrage (z. B. GET, PUT), dass mehrfaches Ausführen denselben Endzustand erzeugt — sicher für automatische Retries.' },
          ],
          hook: {
            title: 'Erst tippen: Landet ein HTTP 404 im catch-Block?',
            text: 'Du rufst eine nicht existierende URL auf:\n```js\ntry {\n  const res = await fetch("/api/nicht-da"); // Server antwortet: 404 Not Found\n  console.log("Nach fetch:", res.status);\n} catch (err) {\n  console.log("Im catch!");\n}\n```\nWas wird ausgegeben?',
            analogy: 'Die Post hat deinen Brief erfolgreich zugestellt und eine Antwortkarte „Empfänger unbekannt (404)“ zurückgebracht — der Postweg selbst hat funktioniert!',
            check: {
              type: 'choice',
              q: 'Was passiert bei HTTP 404 in `fetch()`?',
              options: [
                'Es wird `"Nach fetch: 404"` ausgegeben — `fetch` wirft bei HTTP-Fehlercodes KEINEN Fehler',
                'Es springt sofort zu `"Im catch!"`',
                '`fetch` gibt `null` zurück',
              ],
              correct: 0,
              why: '`fetch()` lehnt nur ab, wenn überhaupt keine HTTP-Antwort ankam (z. B. Offline, DNS-Fehler, CORS-Blockade oder `AbortController`). Deshalb immer `res.ok` prüfen!',
            },
          },
          bites: [
            {
              title: 'Die größte fetch-Falle: Immer response.ok prüfen!',
              text: 'Anders als viele ältere Bibliotheken wirft `fetch()` bei **404 (Not Found)** oder **500 (Internal Server Error)** keinen Fehler! Das Promise wird trotzdem **fulfilled**, weil der Server technisch geantwortet hat. Erst deine Prüfung `if (!res.ok) throw new Error("HTTP " + res.status)` macht HTTP-Fehler zu echten Ausnahmen. Wichtig: `res.ok` ist genau für Statuscodes **200–299** wahr. Erst danach liest du den Body mit `await res.json()` (bei **204 No Content** gibt es keinen Body!).',
              analogy: 'Ein Paketbote klingelt und übergibt dir einen Brief mit der Aufschrift „Rechnung abgelehnt“ — erst beim Öffnen und Lesen (`res.ok`) merkst du, dass fachlich etwas schiefging.',
              takeaway: 'Nach jedem `await fetch(...)` als Erstes `if (!res.ok) throw ...` prüfen — niemals blind `res.json()` aufrufen!',
              contrast: {
                myth: '`try { await fetch(url); } catch (e) {}` fängt alle 404- und 500-Fehler automatisch ab.',
                reality: '`fetch` wirft nur bei Netzwerkabbrüchen oder `abort()`. HTTP 4xx/5xx sind aus Sicht von `fetch` gültige Server-Antworten.',
                why: 'Die Fetch-Spezifikation trennt Transport-Fehler (Netz) sauber von Anwendungs-Statuscodes (HTTP).',
              },
              figure: 0,
              check: {
                type: 'choice',
                q: 'Bei welchem HTTP-Statuscode ist `response.ok` gleich `true`?',
                options: ['201 (Created)', '404 (Not Found)', '503 (Service Unavailable)'],
                correct: 0,
                why: '`response.ok` ist genau für die 2xx-Erfolgscodes (200–299) `true`.',
              },
            },
            {
              title: 'POST mit JSON & Timeouts per AbortController',
              text: 'Beim Senden von Daten per `POST` setzt du `method: "POST"`, den Header `"Content-Type": "application/json"` und serialisierst den Body mit `JSON.stringify(payload)`. Damit ein hängender Server deine App nicht blockiert, legst du einen **`AbortController`** an, reichst `controller.signal` an `fetch(url, { signal })` weiter und brichst per `setTimeout(() => controller.abort(), timeoutMs)` ab — in modernen Browsern auch kurz via `AbortSignal.timeout(timeoutMs)`. Im `finally`-Block löschst du den Timer mit `clearTimeout(id)`!',
              analogy: 'Wie ein Anruf mit Eieruhr: Hebt nach 5 Sekunden niemand ab, legst du selbst auf (`abort()`), statt die Leitung ewig offen zu lassen.',
              takeaway: '`AbortController` bricht überfällige Requests (und veraltete Suchanfragen beim Tippen!) sauber ab.',
              pitfall: 'Vergisst du `clearTimeout(timerId)` im `finally`, bleibt der Timeout-Timer auch nach einem schnellen Request unnötig aktiv.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Welche Eigenschaft eines `AbortController` übergibst du im Options-Objekt an `fetch(url, { {{1}} })`?',
                answer: ['signal'],
                options: ['signal', 'abort', 'timeout', 'cancel'],
                why: 'Über `controller.signal` erfährt `fetch()`, sobald `controller.abort()` aufgerufen wird.',
              },
            },
            {
              title: 'Clever wiederholen: Wann Retry — und wie Backoff hilft',
              text: 'Nicht jeder Fehler darf automatisch wiederholt werden! Bei **4xx Client-Fehlern** (z. B. `400 Bad Request`, `401 Unauthorized`, `404 Not Found`) bringt ein Retry nichts — derselbe Fehler kommt sofort wieder (Ausnahme: `429 Too Many Requests` mit Wartezeit). Bei **5xx Server-Fehlern** (`502`, `503`) oder kurzen **Netzwerkabbrüchen** lohnt sich ein begrenzter Retry (z. B. max. 3 Versuche) für idempotente Anfragen (`GET`). Dabei nutzt man **exponentiellen Backoff**: Die Wartezeit wächst pro Versuch exponentiell (`baseMs * 2 ** attempt`) bis zu einer Obergrenze (`maxMs`), oft plus leichtem Zufalls-Jitter, um den Server nicht zu überfluten.',
              analogy: 'Wenn eine Tür klemmt oder ein Telefon besetzt ist, rufst du nicht 100-mal pro Sekunde an, sondern wartest erst 1 s, dann 2 s, dann 4 s.',
              takeaway: 'Retries nur begrenzt, bevorzugt bei `5xx`/Netzwerk (nicht bei `400`/`404`) und mit gedeckeltem exponentiellem Backoff.',
              pitfall: 'Unbegrenzte Sofort-Retries erzeugen eine „Retry-Lawine“ (Thundering Herd) und schießen einen angeschlagenen Server endgültig ab.',
              check: {
                type: 'tf',
                statement: 'Bei einem HTTP-Statuscode `400 Bad Request` (ungültige Formulardaten) sollte der Client den identischen Request fünfmal automatisch wiederholen.',
                answer: false,
                why: 'Falsch! `400` ist ein Client-Fehler in der Anfrage selbst — ein identischer Retry scheitert immer wieder und verschwendet Ressourcen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die fünf Stationen eines produktionsreifen fetch-Aufrufs.',
              diagram: fetchLifecycleDiagram,
            },
            {
              caption: 'HTTP-Statuscode-Familien und richtige Reaktion im Frontend.',
              diagram: {
                type: 'table',
                title: 'HTTP-Statuscodes & Frontend-Reaktion',
                headers: ['Bereich', 'Beispiele', 'Bedeutung', 'Retry?'],
                rows: [
                  ['2xx', '200 OK, 201 Created, 204 No Content', 'Erfolg (res.ok === true)', 'Nein'],
                  ['4xx', '400 Bad Req, 401 Unauth, 404 Not Found', 'Client-/Anfragefehler', 'Nein (außer 429)'],
                  ['5xx', '500 Server Error, 502, 503 Unavailable', 'Vorübergehender Serverfehler', 'Ja (Backoff, begrenzt)'],
                ],
              },
            },
          ],
          example: {
            problem: 'Schreibe eine Hilfsfunktion `fetchJsonWithTimeout(url, timeoutMs)`, die Timeout, `res.ok` und Timer-Cleanup sauber kombiniert.',
            code: 'async function fetchJsonWithTimeout(url, timeoutMs = 5000) {\n  const ctrl = new AbortController();\n  const timer = setTimeout(() => ctrl.abort(), timeoutMs);\n  try {\n    const res = await fetch(url, { signal: ctrl.signal });\n    if (!res.ok) throw new Error(`HTTP ${res.status}`);\n    return await res.json();\n  } finally {\n    clearTimeout(timer);\n  }\n}',
            steps: [
              '`AbortController` anlegen und Timeout-Timer starten, der nach `timeoutMs` abbricht.',
              '`fetch(url, { signal: ctrl.signal })` verbinden.',
              'HTTP-Status mit `if (!res.ok)` sofort prüfen und bei 4xx/5xx klaren Fehler werfen.',
              'JSON erst nach positivem `res.ok`-Check mit `return await res.json()` parsen.',
              'Im `finally`-Block `clearTimeout(timer)` garantiert ausführen.',
            ],
            answer: 'Kompakter, produktionssicherer Fetch-Wrapper mit Abbruch und sauberem Cleanup.',
          },
          bossIndex: 4,
          labs: [],
          tasks: [
            makeLabelTask(
              'Beschrifte die fehlenden Schritte im Lebenszyklus eines robusten `fetch`-Requests.',
              fetchLifecycleDiagram,
              [0, 2, 4],
              ['Vor `fetch` wird der `AbortController` angelegt, danach prüfst du `response.ok`, und am Ende folgt Cleanup/Retry.'],
              'Jeder dieser fünf Schritte schützt vor einer klassischen Produktionsfalle.',
            ),
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jeden HTTP-Statuscode der richtigen Kategorie und Retry-Empfehlung zu.',
              groups: ['Erfolg (res.ok === true)', 'Client-Fehler (kein Retry)', 'Server-Fehler (Backoff-Retry sinnvoll)'],
              items: [
                { text: '200 OK', group: 0 },
                { text: '201 Created', group: 0 },
                { text: '400 Bad Request', group: 1 },
                { text: '404 Not Found', group: 1 },
                { text: '502 Bad Gateway', group: 2 },
                { text: '503 Service Unavailable', group: 2 },
              ],
              hints: ['2xx = Erfolg, 4xx = Anfragefehler auf Client-Seite, 5xx = vorübergehendes Serverproblem.'],
            },
            {
              type: 'spotError',
              prompt: 'Bei einer 404-HTML-Fehlerseite stürzt diese Funktion mit `SyntaxError: Unexpected token <` ab statt einen klaren HTTP-Fehler zu melden. Wo fehlt die Prüfung?',
              steps: [
                'async function getUser(id) {',
                '  const res = await fetch(`/api/users/${id}`);',
                '  const data = await res.json();',
                '  return data;',
                '}',
              ],
              errorIndex: 2,
              fixes: [
                'Vor `await res.json()` fehlt `if (!res.ok) throw new Error(\`HTTP \${res.status}\`);` — sonst wird eine HTML-404-Seite als JSON geparst.',
                '`fetch` unterstützt keine Template-Strings mit Backticks.',
                '`res.json()` darf nicht mit `await` aufgerufen werden.',
              ],
              correctFix: 0,
              hints: ['Welche Eigenschaft von `res` prüft, ob der Statuscode im Bereich 200–299 liegt?'],
              explain: 'Erst `if (!res.ok)` prüfen, dann `res.json()` parsen — sonst knallt der JSON-Parser auf einer Fehlerseite.',
            },
            {
              type: 'order',
              prompt: 'Bringe die Schritte eines `fetch`-Aufrufs mit `AbortController`-Timeout in die richtige Reihenfolge.',
              items: [
                'const ctrl = new AbortController();',
                'const id = setTimeout(() => ctrl.abort(), 4000);',
                'const res = await fetch(url, { signal: ctrl.signal });',
                'if (!res.ok) throw new Error("HTTP " + res.status);',
                'clearTimeout(id); // im finally-Block',
              ],
              hints: ['Erst Controller + Timer, dann `fetch` mit `signal`, dann `res.ok`-Prüfung und ganz am Ende Cleanup.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Exponentieller Backoff mit Obergrenze',
              task: 'Schreibe `getRetryDelayMs(attempt, baseMs, maxMs)`. Für `attempt < 0` gib `0` zurück. Sonst berechne `baseMs * (2 ** attempt)` und deckele das Ergebnis nach oben mit `maxMs` (`Math.min`).',
              starter: 'function getRetryDelayMs(attempt, baseMs, maxMs) {\n  // Dein Code hier\n  return 0;\n}\n',
              tests: [
                { call: 'getRetryDelayMs(0, 200, 5000)', expected: '200' },
                { call: 'getRetryDelayMs(1, 200, 5000)', expected: '400' },
                { call: 'getRetryDelayMs(3, 200, 5000)', expected: '1600' },
                { call: 'getRetryDelayMs(6, 200, 5000)', expected: '5000' },
                { call: 'getRetryDelayMs(-1, 200, 5000)', expected: '0' },
              ],
              hints: ['Mit `Math.min(maxMs, baseMs * (2 ** attempt))` ist die Deckelung ein Einzeiler!'],
              solution: 'function getRetryDelayMs(attempt, baseMs, maxMs) {\n  if (attempt < 0) return 0;\n  return Math.min(maxMs, baseMs * (2 ** attempt));\n}',
            },
          ],
        }),
      },
    ],
    test: makeSet('sjs-st4-test', now, {
      kind: 'java',
      topic: 'Stufentest 4: Asynchrones JavaScript & Event Loop',
      intro: '5 praxisnahe Aufgaben zu Event Loop, Promises, async/await und robustem fetch-Handling.',
      labs: [],
      tasks: [
        {
          type: 'order',
          prompt: 'In welcher Reihenfolge erscheinen die Konsolen-Ausgaben dieses Programms?',
          items: [
            'Synchron: console.log("A")',
            'Synchron: console.log("B")',
            'Microtask: Promise.resolve().then(() => console.log("C"))',
            'Macrotask: setTimeout(() => console.log("D"), 0)',
          ],
          hints: ['Call Stack komplett → Microtask Queue komplett → Callback Queue.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne die Situationen dem passenden Werkzeug zu.',
          groups: ['Promise.all', 'Promise.allSettled', 'AbortController'],
          items: [
            { text: 'Zwei zwingende Basis-Daten parallel laden (Fail-Fast)', group: 0 },
            { text: 'Batch aus 8 optionalen API-Calls auswerten, ohne bei 1 Fehler abzubrechen', group: 1 },
            { text: 'Veraltete Suchanfrage abbrechen, sobald der Nutzer weiter tippt', group: 2 },
            { text: 'Hängenden fetch-Request nach 5 Sekunden beenden', group: 2 },
            { text: 'Alle 4 unabhängigen Widgets laden und pro Widget Erfolg/Fehler anzeigen', group: 1 },
            { text: 'Benutzer UND Berechtigungen gemeinsam vor Seitenstart abrufen', group: 0 },
          ],
          hints: ['Abbrechen = `AbortController`, alle Pflicht = `Promise.all`, Bericht trotz Teilfehlern = `Promise.allSettled`.'],
        },
        {
          type: 'spotError',
          prompt: 'Warum fängt der `catch`-Block in dieser Funktion Fehler aus `fetchData()` nicht ab?',
          steps: [
            'async function safeLoad(url) {',
            '  try {',
            '    return fetchData(url);',
            '  } catch (err) {',
            '    return { error: err.message };',
            '  }',
            '}',
          ],
          errorIndex: 2,
          fixes: [
            'Es fehlt `await`: Mit `return await fetchData(url);` wartet der `try`-Block das Promise ab und `catch` greift bei Ablehnung.',
            '`try / catch` funktioniert in `async`-Funktionen grundsätzlich nicht.',
            '`err.message` existiert bei Promises nicht.',
          ],
          correctFix: 0,
          hints: ['Ohne `await` verlässt `return` den `try`-Block sofort mit dem noch offenen Promise.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze den fehlenden Status-Check und die parallele Ausführung.',
          text: 'const res = await fetch(url);\nif (!res.{{1}}) throw new Error("HTTP " + res.status);\nconst [a, b] = await Promise.{{2}}([loadA(), loadB()]);',
          gaps: [['ok'], ['all']],
          distractors: ['status', 'race'],
          hints: ['`res.ok` prüft 200–299; `Promise.all` liefert beide Ergebnisse als Array.'],
        },
        {
          type: 'code',
          lang: 'javascript',
          title: 'HTTP-Retry-Entscheidung programmieren',
          task: 'Schreibe `shouldRetry(status, attempt, maxRetries)`. Gib `true` zurück, wenn `attempt < maxRetries` UND (`status === 429` oder `status >= 500` oder `status === 0` für Netzwerkfehler). Sonst `false`.',
          starter: 'function shouldRetry(status, attempt, maxRetries) {\n  // Dein Code hier\n  return false;\n}\n',
          tests: [
            { call: 'shouldRetry(503, 0, 3)', expected: 'true' },
            { call: 'shouldRetry(404, 0, 3)', expected: 'false' },
            { call: 'shouldRetry(429, 2, 3)', expected: 'true' },
            { call: 'shouldRetry(500, 3, 3)', expected: 'false' },
            { call: 'shouldRetry(0, 1, 2)', expected: 'true' },
          ],
          hints: ['Kombiniere `attempt < maxRetries && (status === 0 || status === 429 || status >= 500)`.'],
          solution: 'function shouldRetry(status, attempt, maxRetries) {\n  return attempt < maxRetries && (status === 0 || status === 429 || status >= 500);\n}',
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 4: Robuster Dashboard-Loader mit Timeout & Backoff',
      brief: 'Entwirf einen kleinen, produktionsreifen JS-Datenlader `loadDashboard(endpoints)`, der mehrere unabhängige API-Endpunkte parallel per `fetch` lädt — inklusive `AbortController`-Timeout, `response.ok`-Prüfung, exponentiellem Backoff bei 5xx-Fehlern und Teilergebnis-Auswertung via `Promise.allSettled`.',
      steps: [
        'Schreibe eine Hilfsfunktion `fetchWithTimeout(url, timeoutMs)` mit `AbortController`, `res.ok`-Prüfung und `clearTimeout` im `finally`.',
        'Erweitere sie um `fetchWithRetry(url, maxRetries = 2)` mit exponentiellem Backoff nur bei Netzwerkfehlern oder HTTP 5xx (nicht bei 400/404).',
        'Lade in `loadDashboard(urls)` alle Endpunkte parallel mit `Promise.allSettled` statt sequenziell.',
        'Liefere am Ende `{ data, errors }` zurück, damit das Dashboard erfolgreiche Widgets anzeigt und fehlgeschlagene sauber meldet.',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Korrekter AbortController-Timeout inkl. clearTimeout im finally', points: 3 },
        { criterion: 'Explizite response.ok-Prüfung mit Status-Erkennung (4xx vs. 5xx)', points: 3 },
        { criterion: 'Begrenzter Retry mit exponentiellem Backoff', points: 2 },
        { criterion: 'Paralleles Laden mit Promise.allSettled und sauberer Trennung von data/errors', points: 2 },
      ],
      starter: 'async function fetchWithTimeout(url, timeoutMs = 4000) {\n  // TODO: AbortController, fetch, res.ok, finally\n}\n\nasync function fetchWithRetry(url, maxRetries = 2) {\n  // TODO: Retry mit exponentiellem Backoff bei 5xx / Netz\n}\n\nasync function loadDashboard(urls) {\n  // TODO: Promise.allSettled -> { data, errors }\n}\n',
      solution:
        'const sleep = (ms) => new Promise((r) => setTimeout(r, ms));\n\nasync function fetchWithTimeout(url, timeoutMs = 4000) {\n  const ctrl = new AbortController();\n  const timer = setTimeout(() => ctrl.abort(), timeoutMs);\n  try {\n    const res = await fetch(url, { signal: ctrl.signal });\n    if (!res.ok) {\n      const err = new Error(`HTTP ${res.status}`);\n      err.status = res.status;\n      throw err;\n    }\n    return await res.json();\n  } finally {\n    clearTimeout(timer);\n  }\n}\n\nasync function fetchWithRetry(url, maxRetries = 2) {\n  for (let attempt = 0; attempt <= maxRetries; attempt++) {\n    try {\n      return await fetchWithTimeout(url, 4000);\n    } catch (err) {\n      const retryable = !err.status || err.status >= 500 || err.status === 429;\n      if (!retryable || attempt === maxRetries) throw err;\n      await sleep(Math.min(4000, 300 * 2 ** attempt));\n    }\n  }\n}\n\nasync function loadDashboard(urls) {\n  const settled = await Promise.allSettled(urls.map((u) => fetchWithRetry(u)));\n  return {\n    data: settled.filter((r) => r.status === "fulfilled").map((r) => r.value),\n    errors: settled.filter((r) => r.status === "rejected").map((r) => r.reason.message),\n  };\n}',
    },
  };

  /* ============================================================================
     STUFE 5: BROWSER, DOM, EVENTS & STATE
     ============================================================================ */

  const s5: Stage = {
    id: 'sjs-st5',
    name: 'Stufe 5: Browser, DOM, Events & State',
    goal: 'Das DOM sicher ohne XSS-Lücken manipulieren, Event Delegation sowie Debounce/Throttle anwenden, Browser-Speicher & Formular-Validierung beherrschen und reaktive UI-Architektur mit puren Reducern bauen.',
    sheet: `# JavaScript Stufe 5 – Spickzettel: Browser, DOM, Events & State

- **DOM sicher manipulieren:** Elemente per \`document.querySelector(".card")\` / \`querySelectorAll\` finden. Für Nutzereingaben **immer \`textContent\`** statt \`innerHTML\` nutzen — sonst droht **XSS** (\`<img onerror=...>\`). Viele Knoten zuerst in einem **\`DocumentFragment\`** sammeln und einmalig einhängen (weniger Reflows).
- **Event-Fluss:** Jedes DOM-Event durchläuft **Capturing** (außen → innen) → **Target** → **Bubbling** (innen → außen).
- **Event Delegation:** Einen einzelnen Listener am Eltern-Container registrieren und mit \`const btn = e.target.closest("button[data-id]")\` das geklickte Element erkennen — spart Speicher und klappt automatisch für dynamisch erzeugte Elemente.
- **\`preventDefault\` vs. \`stopPropagation\`:** \`e.preventDefault()\` stoppt die **Browser-Standardaktion** (z. B. Formular-Reload); \`e.stopPropagation()\` stoppt nur das **Weiterwandern (Bubbling)**.
- **Debounce vs. Throttle:** **Debounce** wartet, bis *Ruhe* einkehrt (Suchfeld, Resize-Ende). **Throttle** lässt höchstens *alle X ms* einen Aufruf durch (Scroll, Maus-Tracking, Klick-Schutz).
- **Browser-Speicher:** \`localStorage\` (persistent, nur Strings → \`JSON.stringify/parse\`, **niemals** für geheime Auth-Tokens wegen XSS!), \`sessionStorage\` (pro Tab), **\`HttpOnly\`-Cookies** (nicht für JS lesbar → sicher für Sessions), **\`IndexedDB\`** (große strukturierte Offline-Daten, asynchron).
- **Reaktive UI:** **Unidirektionaler Datenfluss**: \`State → Pure Render → UI → Event/Action → Reducer → neuer State\`. State immer **immutabel** aktualisieren (\`[...state, neu]\`, \`{ ...obj, key: val }\`), nie direkt mutieren (\`push\`).`,
    lessons: [
      /* ---------- Lektion 17 ---------- */
      {
        id: 'sjs-l17',
        title: 'Das DOM sicher manipulieren (querySelector, textContent vs. innerHTML, DocumentFragment)',
        goal: 'DOM-Elemente zielsicher selektieren, XSS-Angriffe über textContent/Escaping verhindern und Massen-Updates mit DocumentFragment flüssig halten.',
        set: makeSet('sjs-l17-set', now, {
          kind: 'java',
          topic: 'Sichere & performante DOM-Manipulation',
          intro: 'Das DOM (Document Object Model) ist die Live-Baumstruktur deiner Webseite. Wer es mit `innerHTML` füttert, öffnet Angreifern Tür und Tor — mit `textContent` und `DocumentFragment` bleibt deine App sicher und blitzschnell.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'XSS-Alarm im Kommentarbereich',
            role: 'Security-bewusste Frontend-Entwicklerin',
            setting: 'Ein Nutzer postet `<img src=x onerror=alert("XSS")>` in das Gästebuch — plötzlich läuft fremdes JavaScript im Browser aller Besucher!',
            goal: 'Die XSS-Lücke schließen, sicheres HTML-Escaping verstehen und das Rendering von 500 Kommentaren ruckelfrei machen.',
          },
          glossary: [
            { term: 'DOM (Document Object Model)', def: 'Die lebendige Baumstruktur aus JavaScript-Knoten, die der Browser aus dem HTML-Dokument aufbaut und über document.* zugänglich macht.' },
            { term: 'XSS (Cross-Site Scripting)', def: 'Sicherheitslücke, bei der ungeprüfte Nutzereingaben als HTML/JavaScript im Browser anderer Nutzer ausgeführt werden.' },
            { term: 'textContent', def: 'Setzt oder liest reinen Text eines DOM-Knotens ohne HTML-Parsing — schützt zuverlässig vor XSS.' },
            { term: 'DocumentFragment', def: 'Ein leichtgewichtiger, unsichtbarer Container außerhalb des Live-DOMs zum gebündelten Aufbau vieler Knoten vor einem einzigen Einhängen.' },
          ],
          hook: {
            title: 'Erst tippen: Welcher Code führt fremdes JavaScript aus?',
            text: 'Ein Angreifer tippt als Benutzernamen:\n```html\n<img src="x" onerror="stealSession()">\n```\nDu zeigst den Namen in einem `<span>` an:\n- Variante A: `span.textContent = userName;`\n- Variante B: `span.innerHTML = userName;`\nWelche Variante löst den Angriff aus?',
            analogy: '`textContent` klebt einen Zettel sicher hinter eine Glasscheibe (nur lesbar); `innerHTML` lässt den Zettel direkt Befehle an deiner Schaltzentrale drücken.',
            check: {
              type: 'choice',
              q: 'Bei welcher Variante wird `stealSession()` ausgeführt?',
              options: [
                'Nur bei Variante B (`innerHTML`), weil der Browser den String als echtes HTML parst',
                'Nur bei Variante A (`textContent`)',
                'Bei beiden Varianten gleichermaßen',
              ],
              correct: 0,
              why: '`innerHTML` aktiviert den HTML-Parser des Browsers, der das `<img>`-Tag anlegt und dessen `onerror`-Handler ausführt. `textContent` zeigt die Zeichen harmlos als Klartext an.',
            },
          },
          bites: [
            {
              title: 'Elemente finden mit querySelector & querySelectorAll',
              text: 'Mit `document.querySelector(".card > h2")` findest du das **erste** Element, das zu einem CSS-Selektor passt — oder `null`, wenn nichts gefunden wird. `document.querySelectorAll("li.active")` liefert eine statische **NodeList** aller Treffer, über die du direkt mit `for..of` oder `.forEach()` laufen kannst (für `.map()`/`.filter()` wandelst du sie mit `[...nodes]` oder `Array.from(nodes)` in ein Array um). Du kannst `querySelector` übrigens nicht nur auf `document`, sondern auch auf jedem einzelnen Container-Element aufrufen (`form.querySelector("input")`), um die Suche sauber einzugrenzen.',
              analogy: 'Wie eine präzise Suche in einem Ordner: Statt das ganze Haus (`document`) zu durchsuchen, öffnest du gezielt eine Schublade (`card.querySelector(...)`).',
              takeaway: '`querySelector` liefert das erste Element oder `null` — vor dem Zugriff immer auf `null` prüfen (`if (!el) return`).',
              pitfall: 'Eine `NodeList` von `querySelectorAll` ist kein echtes Array — `.map()` wirft darauf einen `TypeError`, wenn du nicht vorher `[...list]` nutzt.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was gibt `document.querySelector("#nicht-vorhanden")` zurück?',
                options: ['null', 'undefined', 'Ein leeres Array []'],
                correct: 0,
                why: '`querySelector` liefert genau `null`, wenn kein Element zum Selektor passt.',
              },
            },
            {
              title: 'textContent statt innerHTML: Dein wichtigster XSS-Schutz',
              text: 'Immer wenn Daten von Nutzern, aus URLs oder aus externen APIs stammen, gilt eine eiserne Regel: **Nutze `el.textContent = data`** statt `el.innerHTML = data`! `textContent` interpretiert niemals HTML-Tags, sondern schreibt reine Textknoten — selbst `<script>` oder `<img onerror=...>` erscheinen nur als harmlose Buchstaben. Musst du tatsächlich HTML-Strings zusammenbauen (z. B. beim Server-Rendering), müssen die fünf kritischen Zeichen `&`, `<`, `>`, `"` und `\'` konsequent **escaped** werden (`&amp;`, `&lt;`, `&gt;`, `&quot;`, `&#39;`) — und zwar **`&` immer zuerst**, damit die anderen Entities nicht doppelt escaped werden!',
              analogy: 'Beim Escaping entschärfst du gefährliche Steuerzeichen wie `<` zu harmlosen Buchstaben-Paketen `&lt;`, bevor sie den Browser erreichen.',
              takeaway: 'Standardmäßig immer `document.createElement` + `textContent`; `innerHTML` nur für vertrauenswürdiges oder strikt bereinigtes HTML.',
              contrast: {
                myth: '`innerHTML` ist sicher, solange man `<script>`-Tags aus dem Text entfernt.',
                reality: 'Angreifer nutzen dutzende andere Vektoren wie `<img onerror=...>`, `<svg onload=...>` oder `<a href="javascript:...">`!',
                why: 'Selbstgebaute Regex-Blacklist-Filter werden fast immer umgangen — `textContent` oder ein echter Sanitizer wie DOMPurify schließen die ganze Klasse.',
              },
              check: {
                type: 'tf',
                statement: 'Beim HTML-Escaping eines Strings muss das Zeichen `&` immer als Erstes ersetzt werden, noch vor `<` und `>`.',
                answer: true,
                why: 'Stimmt! Ersetzt man `<` zuerst durch `&lt;` und danach `&` durch `&amp;`, entsteht kaputtes `&amp;lt;`.',
              },
            },
            {
              title: 'Reflows minimieren mit DocumentFragment & classList',
              text: 'Jede Änderung am Live-DOM kann den Browser zwingen, das Layout neu zu berechnen (**Reflow / Layout Thrashing**). Hängst du 300 `<li>`-Elemente in einer Schleife einzeln direkt an `ul.appendChild(li)`, passiert die Arbeit unnötig oft. Eleganter ist ein **`DocumentFragment`** (`const frag = document.createDocumentFragment()`): Du fügst alle 300 Elemente im Arbeitsspeicher an `frag` an und hängst das Fragment am Schluss **in einem einzigen Schritt** mit `ul.append(frag)` ins Live-DOM! Für Klassen-Styling nutzt du `el.classList.add / remove / toggle` statt `el.style` zu verstreuen.',
              analogy: 'Statt 300 Teller einzeln aus der Küche ins Esszimmer zu tragen, belädst du ein Servierbrett (`DocumentFragment`) und gehst genau einmal.',
              takeaway: 'Viele neue DOM-Knoten zuerst im `DocumentFragment` sammeln, dann mit einem einzigen `append(frag)` einhängen.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Mit `document.{{1}}()` erzeugst du einen unsichtbaren Zwischen-Container, um viele DOM-Knoten gebündelt einzuhängen.',
                answer: ['createDocumentFragment'],
                options: ['createDocumentFragment', 'createShadowList', 'querySelectorAll', 'innerHTML'],
                why: '`document.createDocumentFragment()` sammelt Knoten außerhalb des Live-DOMs und fügt sie in einem Schritt ein.',
              },
            },
          ],
          figures: [
            {
              caption: 'Sicherer vs. unsicherer Weg zur DOM-Ausgabe von Nutzerdaten.',
              diagram: {
                type: 'compare',
                title: 'textContent vs. innerHTML',
                columns: [
                  { title: 'textContent (Sicher)', items: ['Kein HTML-Parsing', 'Schützt vor XSS', 'Schneller als innerHTML', 'Ideal für alle Nutzerdaten'] },
                  { title: 'innerHTML (Riskant)', items: ['Startet HTML-Parser', 'Führt onerror/onload aus', 'Zerstört bestehende Listener', 'Nur für vertrauenswürdiges/bereinigtes HTML'] },
                ],
              },
            },
            {
              caption: 'Gebündeltes DOM-Update mit DocumentFragment vermeidet unnötige Reflows.',
              diagram: {
                type: 'flow',
                title: 'Sicheres Batch-Rendering mit DocumentFragment',
                steps: [
                  'const frag = document.createDocumentFragment()',
                  'Schleife: li = document.createElement("li")',
                  'li.textContent = item.title (XSS-sicher!)',
                  'frag.append(li) (im Speicher)',
                  'ul.replaceChildren(frag) (1 DOM-Update)',
                ],
              },
            },
          ],
          example: {
            problem: 'Rendere eine Liste von Nutzerkommentaren XSS-sicher und performant in ein `<ul id="comments">`-Element.',
            code: 'function renderComments(listEl, comments) {\n  const frag = document.createDocumentFragment();\n  for (const text of comments) {\n    const li = document.createElement("li");\n    li.classList.add("comment-item");\n    li.textContent = text;\n    frag.append(li);\n  }\n  listEl.replaceChildren(frag);\n}',
            steps: [
              'Ein leeres `DocumentFragment` im Speicher anlegen.',
              'Pro Kommentar ein `<li>` mit `createElement` erzeugen und Klasse via `classList.add` setzen.',
              'Den Kommentartext strikt über `li.textContent = text` setzen (kein XSS möglich).',
              'Alle Knoten im Fragment sammeln und die Liste am Ende mit `listEl.replaceChildren(frag)` atomar aktualisieren.',
            ],
            answer: 'Vollständig XSS-sicheres Rendering mit genau einem Live-DOM-Eingriff.',
          },
          bossIndex: 4,
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede DOM-Operation als sicher gegen XSS oder XSS-anfällig ein.',
              groups: ['XSS-sicher', 'XSS-anfällig bei Nutzerdaten'],
              items: [
                { text: 'titleEl.textContent = userBio;', group: 0 },
                { text: 'box.innerHTML = `<p>${userBio}</p>`;', group: 1 },
                { text: 'box.insertAdjacentHTML("beforeend", comment);', group: 1 },
                { text: 'const li = document.createElement("li"); li.textContent = comment;', group: 0 },
                { text: 'link.setAttribute("href", userUrl); // ungeprüftes javascript:...', group: 1 },
                { text: 'badge.classList.toggle("active", isOnline);', group: 0 },
              ],
              hints: ['Alles, was Strings als HTML parst (`innerHTML`, `insertAdjacentHTML`) oder ungeprüfte `href`-URLs setzt, ist riskant.'],
            },
            {
              type: 'spotError',
              prompt: 'In diesem Suchergebnis-Renderer steckt eine gefährliche XSS-Sicherheitslücke. Welche Zeile ist betroffen?',
              steps: [
                'function showQuery(bannerEl, query) {',
                '  const clean = query.trim();',
                '  bannerEl.innerHTML = `Suchergebnisse für: <b>${clean}</b>`;',
                '  bannerEl.classList.remove("hidden");',
                '}',
              ],
              errorIndex: 2,
              fixes: [
                '`clean` wird ungeprüft in `innerHTML` eingesetzt — besser ein `<b>`-Element mit `createElement("b")` erzeugen und `b.textContent = clean` verwenden.',
                '`query.trim()` löscht gültige Suchbegriffe.',
                '`classList.remove` funktioniert nicht auf `bannerEl`.',
              ],
              correctFix: 0,
              hints: ['`trim()` entfernt nur Leerzeichen am Rand — HTML-Tags wie `<img onerror=...>` bleiben komplett erhalten!'],
              explain: 'Mit `createElement("b")` + `b.textContent = clean` bleibt das Wort fett formatiert, ohne dass fremdes HTML ausgeführt werden kann.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              prompt: 'Markiere im Code die DOM-Selektion, den Performance-Container (`DocumentFragment`) und die XSS-sichere Textausgabe.',
              sourceTitle: 'DOM-Rendering analysieren',
              markup:
                'const ul = [[document.querySelector("#tasks")|select|Sucht das Ziel-Element per CSS-Selektor]];\nconst frag = [[document.createDocumentFragment()|perf|Sammelt Knoten im Speicher vor einem einzigen DOM-Update]];\nconst li = document.createElement("li");\n[[li.textContent = userTask|safe|Verhindert XSS, weil kein HTML geparst wird]];\nfrag.append(li);\nul.append(frag);',
              tags: [
                { id: 'select', label: 'DOM-Selektion' },
                { id: 'perf', label: 'Batch-Performance' },
                { id: 'safe', label: 'XSS-Schutz' },
              ],
              hints: ['Selektor = `querySelector`, Performance = `createDocumentFragment`, Schutz = `textContent`.'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die sicheren DOM-Methoden für eine dynamische Liste.',
              text: 'const frag = document.{{1}}();\nconst item = document.createElement("li");\nitem.{{2}} = userInput;\nfrag.append(item);\nlistEl.{{3}}(frag);',
              gaps: [['createDocumentFragment'], ['textContent'], ['append', 'replaceChildren', 'appendChild']],
              distractors: ['innerHTML', 'querySelector'],
              hints: ['Fragment erstellen, Text sicher setzen, dann das Fragment ins `listEl` einhängen.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'HTML sicher escapen (XSS-Schutz)',
              task: 'Schreibe `escapeHtml(text)`. Ersetze in `String(text)` alle fünf kritischen Zeichen durch ihre HTML-Entities: `&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`, `\'` → `&#39;`. Achte auf die richtige Reihenfolge!',
              starter: 'function escapeHtml(text) {\n  // Dein Code hier\n  return "";\n}\n',
              tests: [
                { call: 'escapeHtml("<script>alert(1)</script>")', expected: '&lt;script&gt;alert(1)&lt;/script&gt;' },
                { call: 'escapeHtml(`A & B "test" \'ok\'`)', expected: 'A &amp; B &quot;test&quot; &#39;ok&#39;' },
                { call: 'escapeHtml("Hallo Welt")', expected: 'Hallo Welt' },
              ],
              hints: ['Beginne unbedingt mit `.replaceAll("&", "&amp;")` und hänge danach `<`, `>`, `"` und `\'` an.'],
              solution: 'function escapeHtml(text) {\n  return String(text)\n    .replaceAll("&", "&amp;")\n    .replaceAll("<", "&lt;")\n    .replaceAll(">", "&gt;")\n    .replaceAll(\'"\', "&quot;")\n    .replaceAll("\'", "&#39;");\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 18 ---------- */
      {
        id: 'sjs-l18',
        title: 'Events, Bubbling/Capturing, Event Delegation, preventDefault & Debounce/Throttle',
        goal: 'Event-Phasen meistern, dynamische Listen per Event Delegation steuern und hochfrequente Events mit Debounce/Throttle zähmen.',
        set: makeSet('sjs-l18-set', now, {
          kind: 'java',
          topic: 'DOM-Events, Delegation & Debounce/Throttle',
          intro: 'Ein Klick auf einen Button in einer Liste startet eine kleine Reise durch den ganzen DOM-Baum. Wer Bubbling, Event Delegation und Debounce/Throttle beherrscht, schreibt elegante, schnelle Interfaces.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Die 1.000-Artikel-Produktliste',
            role: 'UI-Architekt',
            setting: 'Eine Shopping-Liste bindet 1.000 einzelne Klick-Listener, verliert Klicks auf neu nachgeladene Karten und feuert beim Scrollen 60 API-Requests pro Sekunde.',
            goal: 'Mit Event Delegation auf einen einzigen Listener umstellen und Event-Fluten per Debounce und Throttle bändigen.',
          },
          glossary: [
            { term: 'Event Bubbling', def: 'Das standardmäßige Aufsteigen eines Events vom tatsächlich geklickten Ziel-Element (e.target) Schritt für Schritt über alle Eltern bis zu window.' },
            { term: 'Event Delegation', def: 'Technik, bei der ein einziger Event-Listener auf einem Eltern-Container sitzt und per e.target.closest(...) prüft, welches Kindelement gemeint ist.' },
            { term: 'Debounce', def: 'Verzögert die Ausführung einer Funktion solange, bis eine Ruhepause von X ms ohne erneuten Aufruf vergangen ist (ideal für Suchfelder).' },
            { term: 'Throttle', def: 'Begrenzt die Ausführung auf höchstens einmal pro Zeitfenster von X ms, auch bei Dauerfeuer (ideal für Scroll- und Resize-Events).' },
          ],
          hook: {
            title: 'Erst tippen: Wie viele Event-Listener braucht eine Liste mit 500 Lösch-Buttons?',
            text: 'Deine Todo-App rendert 500 Einträge — und ständig kommen neue hinzu. Du willst jeden Klick auf `<button class="delete">` abfangen. Wie viele `addEventListener`-Aufrufe brauchst du mit **Event Delegation**?',
            analogy: 'Statt vor jede der 500 Hotelzimmertüren einen eigenen Portier zu stellen, reicht ein einziger Empfang am Haupteingang (`<ul>`), der schaut, aus welchem Zimmer der Gast kommt.',
            check: {
              type: 'choice',
              q: 'Wie viele Event-Listener genügen mit Event Delegation für 500 (und künftige) Buttons?',
              options: ['Genau 1 Listener auf dem gemeinsamen Eltern-Element (z. B. `<ul>`)', 'Mindestens 500 Listener', '501 Listener (einer pro Button plus einer auf `window`)'],
              correct: 0,
              why: 'Da Klicks nach oben blubbern (Bubbling), fängt ein einziger Listener auf `<ul>` alle Klicks auf bestehende UND später eingefügte Buttons ab!',
            },
          },
          bites: [
            {
              title: 'Die 3 Event-Phasen: Capturing → Target → Bubbling',
              text: 'Klickst du auf einen `<button>` in einer `<ul>`, wandert das Event in drei Phasen durch den DOM-Baum: (1) **Capturing-Phase** von `window` nach unten bis zum Eltern-Element, (2) **Target-Phase** direkt am geklickten Element, (3) **Bubbling-Phase** wieder von innen nach oben bis zu `window`. Standardmäßig reagieren `addEventListener("click", fn)`-Handler in der **Bubbling-Phase** (für Capturing übergibt man `{ capture: true }`). Wichtig ist der Unterschied zwischen **`e.target`** (das innerste wirklich geklickte Element, z. B. ein `<svg>`-Icon im Button) und **`e.currentTarget`** (das Element, an dem der Listener hängt).',
              analogy: 'Wie ein Stein im Wasser: Erst sinkt der Impuls von der Oberfläche hinunter zum Grund (Capturing), trifft das Ziel (Target) und steigt dann als Blase wieder auf (Bubbling).',
              takeaway: '`e.target` = Ursprung des Klicks; `e.currentTarget` = Besitzer des Listeners.',
              pitfall: 'Verwechsle nicht `e.preventDefault()` (stoppt Browser-Standard wie Formular-Reload oder Link-Navigation) mit `e.stopPropagation()` (stoppt das Weiterblubbern an Eltern-Elemente)!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was verhindert `e.preventDefault()` im `submit`-Listener eines `<form>`-Elements?',
                options: [
                  'Das automatische Neuladen / Absenden der Seite durch den Browser',
                  'Das Ausführen des restlichen Codes im eigenen Listener',
                  'Das Tippen in Eingabefeldern',
                ],
                correct: 0,
                why: '`e.preventDefault()` unterdrückt nur die eingebaute Standardaktion des Browsers, sodass dein JS das Formular selbst verarbeiten kann.',
              },
            },
            {
              title: 'Event Delegation sauber mit e.target.closest()',
              text: 'Bei **Event Delegation** registrierst du genau **einen** Listener am Eltern-Container (`listEl.addEventListener("click", ...)`). Aber Achtung: Klickt der Nutzer auf das `<span>`-Icon *innerhalb* eines `<button data-delete="7">`, ist `e.target` das `<span>` und nicht der Button! Die elegante Lösung lautet **`const btn = e.target.closest("button[data-delete]")`** — `closest()` klettert ab `e.target` nach oben bis zum passenden Selektor (oder liefert `null`). Zur Sicherheit prüfst du noch `if (!btn || !listEl.contains(btn)) return;` und liest dann `btn.dataset.delete`.',
              analogy: '`closest("button")` fragt das geklickte Icon: „Zu welchem Button gehörst du eigentlich?“ — egal wie tief verschachtelt das Icon steckt.',
              takeaway: 'Event Delegation immer mit `e.target.closest(selector)` statt starrem `e.target.tagName === "BUTTON"` bauen.',
              pitfall: 'Direkte Prüfung `e.target.matches("button")` scheitert, sobald ein Icon oder `<span>` im Button angeklickt wird!',
              check: {
                type: 'gap',
                prompt: 'Um bei Event Delegation auch Klicks auf ein inneres `<span>`-Icon sicher dem umgebenden Button zuzuordnen, nutzt du `e.target.{{1}}("button")`.',
                answer: ['closest'],
                options: ['closest', 'querySelector', 'parentElement', 'matches'],
                why: '`closest("button")` prüft erst `e.target` selbst und steigt dann durch die Vorfahren auf, bis es den Button findet.',
              },
            },
            {
              title: 'Event-Fluten bändigen: Debounce vs. Throttle',
              text: 'Events wie `input`, `scroll` oder `mousemove` feuern dutzende Male pro Sekunde. Zwei Muster schützen CPU und Backend: **Debounce** startet bei jedem Event einen Timer neu und führt die Funktion erst aus, wenn **`waitMs` lang Ruhe** herrschte — perfekt für **Suchvorschläge** nach dem Tippen oder teure Resize-Neuberechnungen. **Throttle** führt die Funktion sofort aus und sperrt weitere Ausführungen für die nächsten **`waitMs`**, lässt also bei Dauer-Scrollen regelmäßig (z. B. alle 100 ms) ein Update durch — perfekt für **Scroll-Fortschrittsbalken**, Infinite-Scroll oder Schutz vor Doppelklicks.',
              analogy: '**Debounce** ist wie eine automatische Aufzugtür: Solange ständig jemand nachkommt, schließt sie nicht — erst nach 3 Sekunden Ruhe fährt der Aufzug los. **Throttle** ist wie ein Drehkreuz: Höchstens 1 Person alle 5 Sekunden darf durch, auch bei Dauerandrang.',
              takeaway: 'Erst nach Tipp-Pause reagieren → **Debounce**. Gleichmäßiger Takt bei Dauer-Event → **Throttle**.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Ein Suchfeld soll erst eine Suchanfrage ans Backend schicken, wenn der Nutzer 300 ms nicht weitergetippt hat. Welches Muster passt?',
                options: ['Debounce', 'Throttle', 'Event Capturing'],
                correct: 0,
                why: 'Debounce wartet auf das Ende einer Eingabeserie, statt während des Tippens unnötige Zwischen-Anfragen zu senden.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei Phasen eines DOM-Events und wie Delegation sie nutzt.',
              diagram: {
                type: 'flow',
                title: 'DOM Event-Fluss (Capturing → Target → Bubbling)',
                steps: [
                  '1. Capturing: window → document → ul',
                  '2. Target: geklicktes <button> / <span>',
                  '3. Bubbling: button → ul → document → window',
                  '4. Delegation-Listener auf <ul> prüft e.target.closest()',
                ],
              },
            },
            {
              caption: 'Debounce vs. Throttle bei schneller Event-Folge.',
              diagram: {
                type: 'compare',
                title: 'Debounce vs. Throttle',
                columns: [
                  { title: 'Debounce (nach Ruhepause)', items: ['Timer wird bei jedem Event zurückgesetzt', 'Läuft erst X ms nach dem letzten Event', 'Ideal: Suchfeld, Auto-Save, Resize-Ende'] },
                  { title: 'Throttle (fester Takt)', items: ['Lässt max. 1 Aufruf pro X ms durch', 'Bleibt auch bei Dauer-Events reaktiv', 'Ideal: Scroll-Spy, Drag/Mousemove, Klick-Sperre'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Implementiere Event Delegation für eine Todo-Liste mit Lösch-Buttons (inkl. innerem Icon) sowie eine kompakte `debounce(fn, waitMs)`-Funktion.',
            code: 'listEl.addEventListener("click", (e) => {\n  const delBtn = e.target.closest("button[data-delete]");\n  if (!delBtn || !listEl.contains(delBtn)) return;\n  deleteTodo(delBtn.dataset.delete);\n});\n\nfunction debounce(fn, waitMs) {\n  let timerId = null;\n  return (...args) => {\n    clearTimeout(timerId);\n    timerId = setTimeout(() => fn(...args), waitMs);\n  };\n}',
            steps: [
              'Ein einziger Klick-Listener sitzt am Container `listEl`.',
              '`e.target.closest("button[data-delete]")` findet den Button auch dann, wenn ein Icon darin geklickt wurde.',
              'In `debounce` merkt sich die Closure `timerId`, löscht bei jedem neuen Aufruf den alten Timer (`clearTimeout`) und plant `fn(...args)` nach `waitMs` neu ein.',
            ],
            answer: 'Speichersparende Event Delegation + wiederverwendbare Debounce-Closure.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum braucht `debounce` die Zeile `clearTimeout(timerId)` vor dem neuen `setTimeout`?',
              options: [
                'Um den vorherigen Timer abzubrechen, damit `fn` wirklich erst nach einer vollen Ruhepause einmalig läuft',
                'Um das DOM-Event am Bubbling zu hindern',
                'Weil `setTimeout` sonst nicht zweimal aufgerufen werden darf',
              ],
              correct: 0,
              explain: 'Ohne `clearTimeout` würde jeder einzelne Tastendruck trotzdem nach `waitMs` feuern — nur zeitversetzt!',
            },
          },
          bossIndex: 4,
          labs: [],
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe die Stationen eines Klicks auf ein `<button>` innerhalb von `<ul id="list">` in die chronologische Event-Reihenfolge.',
              items: [
                'Capturing auf window / document',
                'Capturing auf <ul id="list">',
                'Target-Phase direkt am <button>',
                'Bubbling zurück zu <ul id="list">',
                'Bubbling weiter bis window',
              ],
              hints: ['Erst von außen nach innen (Capturing), dann Ziel (Target), dann wieder von innen nach außen (Bubbling).'],
            },
            {
              type: 'classify',
              prompt: 'Entscheide für jeden Anwendungsfall: Passt **Debounce** oder **Throttle** besser?',
              groups: ['Debounce (nach Ruhepause)', 'Throttle (max. 1× pro Intervall)'],
              items: [
                { text: 'Live-Suchvorschläge beim Tippen ans Backend senden', group: 0 },
                { text: 'Scroll-Fortschrittsbalken beim schnellen Scrollen aktualisieren', group: 1 },
                { text: 'Entwurf eines Textfelds automatisch speichern, wenn der Nutzer pausiert', group: 0 },
                { text: 'Mauskoordinaten beim Drag-and-Drop alle 30 ms auswerten', group: 1 },
                { text: 'Teure Tabellen-Neuberechnung erst nach Abschluss des Fenster-Resizes', group: 0 },
                { text: 'Bezahl-Button gegen hektisches Mehrfachklicken pro Sekunde sperren', group: 1 },
              ],
              hints: ['Soll erst nach einer Pause gehandelt werden (Debounce) oder in regelmäßigem Takt während einer Bewegung (Throttle)?'],
            },
            {
              type: 'spotError',
              prompt: 'Beim Klick auf das `<span>🗑</span>`-Icon im Lösch-Button passiert nichts, obwohl Event Delegation eingerichtet ist. Welche Zeile ist zu eng geprüft?',
              steps: [
                'listEl.addEventListener("click", (e) => {',
                '  if (e.target.tagName !== "BUTTON") return;',
                '  const id = e.target.dataset.id;',
                '  removeItem(id);',
                '});',
              ],
              errorIndex: 1,
              fixes: [
                'Klickt man auf das `<span>` im Button, ist `e.target.tagName === "SPAN"` — stattdessen `const btn = e.target.closest("button[data-id]"); if (!btn) return;` nutzen.',
                '`addEventListener` funktioniert nicht mit Arrow-Funktionen.',
                '`dataset.id` gibt es nur bei `<div>`-Elementen.',
              ],
              correctFix: 0,
              hints: ['Welches Element ist `e.target`, wenn im Button noch ein `<span>`-Symbol liegt?'],
              explain: 'Mit `e.target.closest("button[data-id]")` werden Klicks auf den Button selbst UND alle seine Kindknoten sicher erkannt.',
            },
            {
              type: 'trace',
              lang: 'javascript',
              prompt: 'Verfolge den Throttle-Filter bei `waitMs = 100` über vier Event-Zeitstempel hinweg.',
              code: 'const times = [0, 40, 110, 180];\nlet last = -Infinity;\nconst fired = [];\nfor (const t of times) {\n  if (t - last >= 100) { fired.push(t); last = t; }\n}',
              steps: [
                { line: 2, vars: { last: '-Infinity', fired: '[]' }, note: 'Noch kein Event durchgelassen.' },
                { line: 5, vars: { t: 0, last: 0, fired: '[0]' }, note: 't=0: erster Aufruf darf sofort durch → last = 0.' },
                { line: 5, vars: { t: 40, last: 0, fired: '[0]' }, note: 't=40: 40 - 0 = 40 < 100 → verworfen! last bleibt 0.' },
                { line: 5, vars: { t: 110, last: 110, fired: '[0,110]' }, note: 't=110: 110 - 0 = 110 >= 100 → durchgelassen! last = 110.' },
                { line: 5, vars: { t: 180, last: 110, fired: '[0,110]' }, note: 't=180: 180 - 110 = 70 < 100 → verworfen!' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'varValue', varName: 'last', expected: '0', options: ['0', '40', '100'] },
                { stepIndex: 4, ask: 'varValue', varName: 'fired', expected: '[0,110]', options: ['[0,110]', '[0,110,180]', '[0,40,110]'] },
              ],
              hints: ['`last` wird NUR aktualisiert, wenn ein Event tatsächlich durchgelassen wurde (`t - last >= 100`).'],
              explain: 'Zwischen `110` und `180` liegen nur `70 ms` (< 100 ms), daher wird `180` gedrosselt.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Throttle-Zeitstempel-Filter implementieren',
              task: 'Schreibe `applyThrottle(timestamps, waitMs)`. Gegeben ist ein aufsteigend sortiertes Array von Event-Zeitstempeln in Millisekunden (z. B. `[0, 50, 100, 160, 210]`). Gib ein neues Array der Zeitstempel zurück, die nach dem Throttle-Prinzip ausgeführt werden: der erste Event läuft immer, jeder weitere nur, wenn seit dem **zuletzt ausgeführten** Event mindestens `waitMs` vergangen sind (`t - lastRun >= waitMs`).',
              starter: 'function applyThrottle(timestamps, waitMs) {\n  // Dein Code hier\n  return [];\n}\n',
              tests: [
                { call: 'applyThrottle([0, 50, 100, 160, 210], 100)', expected: '[0,100,210]' },
                { call: 'applyThrottle([10, 20, 30, 40], 50)', expected: '[10]' },
                { call: 'applyThrottle([], 100)', expected: '[]' },
                { call: 'applyThrottle([0, 100, 200], 100)', expected: '[0,100,200]' },
              ],
              hints: ['Starte mit `let lastRun = -Infinity;` und prüfe in einer Schleife `if (t - lastRun >= waitMs) { out.push(t); lastRun = t; }`.'],
              solution: 'function applyThrottle(timestamps, waitMs) {\n  const out = [];\n  let lastRun = -Infinity;\n  for (const t of timestamps) {\n    if (t - lastRun >= waitMs) {\n      out.push(t);\n      lastRun = t;\n    }\n  }\n  return out;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 19 ---------- */
      {
        id: 'sjs-l19',
        title: 'Browser-Speicher (localStorage, sessionStorage, Cookies, IndexedDB) & Formular-Validierung',
        goal: 'Für jeden Anwendungsfall den passenden Browser-Speicher wählen, JSON sicher persistieren und nutzerfreundliche Formular-Validierung bauen.',
        set: makeSet('sjs-l19-set', now, {
          kind: 'java',
          topic: 'Web Storage, Cookies, IndexedDB & Validierung',
          intro: 'Wo gehört das Dark-Mode-Theme hin, wo die Login-Session und wo eine 20-MB-Offline-Notizdatenbank? Und warum darf Client-Validierung niemals die einzige Kontrolle sein?',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Speicher-Audit & Registrierungsformular',
            role: 'Fullstack-Webentwicklerin',
            setting: 'Eine Web-App speichert Auth-Tokens im `localStorage`, stürzt bei kaputtem JSON beim Laden ab und lässt ungültige E-Mails ohne Rückmeldung durch.',
            goal: 'Speicherarten sauber zuordnen, defensiv parsen und eine klare Formular-Validierung programmieren.',
          },
          glossary: [
            { term: 'localStorage', def: 'Synchroner Key-Value-Speicher (ca. 5 MB pro Origin, nur Strings), der über Browser-Neustarts hinweg erhalten bleibt — für JS jederzeit lesbar.' },
            { term: 'sessionStorage', def: 'Wie localStorage, gilt aber ausschließlich für den aktuellen Browser-Tab und wird beim Schließen des Tabs gelöscht.' },
            { term: 'HttpOnly-Cookie', def: 'Vom Server gesetztes Cookie, das der Browser automatisch mitsendet, aber vor JavaScript (document.cookie) verbirgt — Standard für Session-Cookies.' },
            { term: 'IndexedDB', def: 'Asynchrone, transaktionale Objekt-Datenbank direkt im Browser für große Offline-Datenmengen, Indizes und Binärdateien (Blobs).' },
          ],
          hook: {
            title: 'Erst tippen: Was landet im localStorage?',
            text: 'Ein Entwickler schreibt:\n```js\nconst cart = { items: 3, total: 49 };\nlocalStorage.setItem("cart", cart);\nconsole.log(localStorage.getItem("cart"));\n```\nWas steht danach wirklich im `localStorage`?',
            analogy: '`localStorage` ist ein reines Text-Notizbuch: Schubst du ein Objekt direkt hinein, kritzelt JavaScript nur die Standard-Etikette `"[object Object]"` auf die Seite.',
            check: {
              type: 'choice',
              q: 'Was gibt `localStorage.getItem("cart")` zurück?',
              options: ['"[object Object]"', '{"items":3,"total":49}', 'Das originale cart-Objekt'],
              correct: 0,
              why: '`localStorage` speichert ausschließlich Strings! Objekte müssen vorher mit `JSON.stringify(cart)` serialisiert und beim Lesen mit `JSON.parse(...)` zurückverwandelt werden.',
            },
          },
          bites: [
            {
              title: 'Die 4 Browser-Speicher im direkten Vergleich',
              text: '**`localStorage`** (~5 MB, synchron, bleibt nach Neustart) eignet sich für harmlose UI-Einstellungen wie Theme, Sprache oder kleine Entwürfe. **`sessionStorage`** (~5 MB, synchron) lebt nur innerhalb **eines Tabs** — ideal für mehrstufige Formular-Assistenten. **Cookies** (~4 KB, werden bei Requests automatisch mitgesendet) gehören mit den Flags **`HttpOnly; Secure; SameSite=Lax`** dem Server für Authentifizierungs-Sessions. **`IndexedDB`** (hunderte MB+, asynchron, Indizes) speichert große Offline-Daten, Dokumente oder lokale Datenbanken (wie Merkora!).',
              analogy: '`localStorage` = Haftnotiz am Monitor, `sessionStorage` = Schmierblatt nur für heute, `HttpOnly`-Cookie = versiegelter Dienstausweis, `IndexedDB` = ganzes Aktenschrank-Archiv.',
              takeaway: 'UI-Settings → `localStorage`; Tab-Wizard → `sessionStorage`; Auth-Session → `HttpOnly`-Cookie; große Offline-Daten → `IndexedDB`.',
              contrast: {
                myth: '`localStorage` ist der sicherste Ort im Browser, um geheime Login-Tokens (JWTs) zu speichern.',
                reality: 'Jedes eingeschleuste XSS-Skript (oder kompromittierte Drittanbieter-Paket) kann `localStorage` in einer Zeile auslesen und stehlen!',
                why: 'Für Session-Tokens sind `HttpOnly`-Cookies deutlich robuster, weil JavaScript keinen Lesezugriff darauf hat.',
              },
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher Speicher passt für eine Offline-App, die 80 MB Lernkarten inkl. Bilder und Suchindex lokal speichern soll?',
                options: ['IndexedDB', 'Cookies', 'sessionStorage'],
                correct: 0,
                why: 'Nur `IndexedDB` bewältigt große Datenmengen und Binärdaten asynchron, ohne den Main-Thread zu blockieren.',
              },
            },
            {
              title: 'Defensiv speichern & laden: JSON.parse niemals ungeschützt!',
              text: 'Beim Arbeiten mit `localStorage` gibt es drei reale Alltags-Fallen: (1) Objekte ohne `JSON.stringify` werden zu `"[object Object]"`. (2) Ein fehlender Schlüssel liefert `null`. (3) Ist der gespeicherte String korrupt oder überschreitet der Speicher das Quota (~5 MB), werfen `JSON.parse()` bzw. `setItem()` einen **Laufzeitfehler**, der beim App-Start sofort zum weißen Bildschirm führen kann! Deshalb gehört jeder Storage-Zugriff in eine kleine Wrapper-Funktion mit **`try / catch`** und sauberem **Fallback-Wert**.',
              analogy: 'Wie eine Konservendose aus dem Keller: Vor dem Essen riechst du kurz daran (`try / catch`), und wenn sie verdorben ist, greifst du zum frischen Standard-Vorrat (Fallback).',
              takeaway: 'Nie nacktes `JSON.parse(localStorage.getItem(k))` im App-Start — immer `try / catch` mit Fallback!',
              pitfall: 'In manchen Safari-Privatmodi oder bei vollem Speicher wirft sogar `localStorage.setItem()` eine `QuotaExceededError`-Exception.',
              check: {
                type: 'tf',
                statement: 'Wenn im `localStorage` unter `"prefs"` der beschädigte Text `"{kaputt"` steht, liefert `JSON.parse(localStorage.getItem("prefs"))` einfach `null` zurück.',
                answer: false,
                why: 'Falsch! `JSON.parse` wirft sofort einen `SyntaxError` und bricht das Skript ab, wenn es nicht in `try / catch` abgesichert ist.',
              },
            },
            {
              title: 'Formular-Validierung: UX im Browser, Sicherheit am Server',
              text: 'Moderne Formulare verbinden **HTML5-Constraint-Validation** (`required`, `type="email"`, `minlength="8"`, `novalidate` für eigene Meldungen) mit **sauberer JavaScript-Prüfung**: Eingaben zuerst `.trim()`men, konkrete und verständliche Fehlermeldungen pro Feld sammeln (statt nur „Ungültig!“) und beim `submit` bei Fehlern `e.preventDefault()` aufrufen. Aber vergiss niemals die goldene Sicherheitsregel: **Client-Validierung dient nur der schnellen Nutzerführung (UX)** — jeder Nutzer kann DevTools öffnen oder `curl` nutzen, weshalb der **Server** alle Regeln zwingend erneut prüfen muss!',
              analogy: 'Client-Validierung ist wie die freundliche Checkliste am Flughafen-Schalter; Server-Validierung ist die echte Passkontrolle an der Grenze.',
              takeaway: 'Client-Validierung = sofortiges Feedback (UX); Server-Validierung = echte Sicherheit (Pflicht!).',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum reicht eine strenge JavaScript-Formularvalidierung im Browser allein für die Sicherheit nicht aus?',
                options: [
                  'Weil ein Angreifer das Frontend umgehen und beliebige Anfragen per `curl` direkt an den Server senden kann',
                  'Weil Browser keine `if`-Abfragen in Formularen erlauben',
                  'Weil `e.preventDefault()` nur in Chrome funktioniert',
                ],
                correct: 0,
                why: 'Alles im Browser liegt unter Kontrolle des Clients — echte Sicherheits- und Geschäftsregeln müssen immer auch serverseitig geprüft werden.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier Browser-Speicher im Vergleich nach Lebensdauer, Kapazität und Einsatzzweck.',
              diagram: {
                type: 'table',
                title: 'Browser-Speicher im Vergleich',
                headers: ['Speicher', 'Kapazität', 'Lebensdauer', 'Typischer Einsatz'],
                rows: [
                  ['localStorage', '~5 MB (String)', 'Persistent', 'Theme, Sprache, kleine Entwürfe'],
                  ['sessionStorage', '~5 MB (String)', 'Nur 1 Tab', 'Mehrstufige Formulare / Wizard'],
                  ['HttpOnly-Cookie', '~4 KB', 'Ablaufdatum / Session', 'Sichere Login-Session (Server)'],
                  ['IndexedDB', '100+ MB (async)', 'Persistent', 'Große Offline-Apps & Medien'],
                ],
              },
            },
            {
              caption: 'Zweistufige Validierung: sofortiges UX-Feedback im Browser + verbindliche Prüfung am Server.',
              diagram: {
                type: 'flow',
                title: 'Validierungs-Pipeline',
                steps: [
                  'Nutzer sendet Formular ab (submit)',
                  'e.preventDefault() + Werte trimmen',
                  'Client prüft Regeln → sofortiges Feld-Feedback',
                  'POST an API → Server validiert erneut!',
                  '201 Created oder 400 Bad Request',
                ],
              },
            },
          ],
          example: {
            problem: 'Schreibe eine absturzsichere Hilfsfunktion `readStorage(key, fallback)` zum Lesen von JSON aus `localStorage`.',
            code: 'function readStorage(key, fallback) {\n  try {\n    const raw = localStorage.getItem(key);\n    return raw === null ? fallback : JSON.parse(raw);\n  } catch {\n    return fallback;\n  }\n}',
            steps: [
              'Den gesamten Zugriff in `try / catch` kapseln (fängt Sicherheitsfehler und kaputtes JSON ab).',
              'Prüfen, ob `raw === null` (Schlüssel existiert noch nicht) → `fallback` zurückgeben.',
              'Sonst `JSON.parse(raw)` liefern; bei einem `SyntaxError` springt die Funktion sauber zum `fallback`.',
            ],
            answer: 'Absturzsicherer Storage-Wrapper in 7 Zeilen.',
          },
          bossIndex: 4,
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jeden Anwendungsfall dem am besten geeigneten Browser-Speicher zu.',
              groups: ['localStorage', 'sessionStorage', 'HttpOnly-Cookie', 'IndexedDB'],
              items: [
                { text: 'Gewähltes Farbschema ("dark" / "light") dauerhaft merken', group: 0 },
                { text: 'Zwischenstand eines 3-Schritte-Buchungsformulars nur für den aktuellen Tab', group: 1 },
                { text: 'Geheime Session-ID nach dem Login vor XSS geschützt transportieren', group: 2 },
                { text: '50 MB Offline-Lernkarten mit Suchindex lokal speichern', group: 3 },
                { text: 'Letzte ausgewählte UI-Sprache ("de") über Neustarts behalten', group: 0 },
                { text: 'Offline-Audio-Notizen (Blobs) asynchron zwischenspeichern', group: 3 },
              ],
              hints: ['Auth = `HttpOnly`-Cookie, große Offline-Daten = `IndexedDB`, Tab-only = `sessionStorage`, kleine dauerhafte UI-Settings = `localStorage`.'],
            },
            {
              type: 'spotError',
              prompt: 'Nach dem Neuladen der Seite wirft `saved.theme` plötzlich `undefined` statt `"dark"`. Wo liegt der Speicher-Fehler?',
              steps: [
                'const settings = { theme: "dark", fontSize: 16 };',
                'localStorage.setItem("prefs", settings);',
                'const raw = localStorage.getItem("prefs");',
                'const saved = JSON.parse(raw);',
              ],
              errorIndex: 1,
              fixes: [
                'Objekte müssen vor `setItem` mit `JSON.stringify(settings)` in einen JSON-String umgewandelt werden — sonst landet `"[object Object]"` im Speicher und `JSON.parse` scheitert.',
                '`localStorage` darf den Schlüssel `"prefs"` nicht verwenden.',
                '`JSON.parse` funktioniert nur mit Arrays, nicht mit Objekten.',
              ],
              correctFix: 0,
              hints: ['Welchen Datentyp akzeptiert `localStorage.setItem` ausschließlich als Wert?'],
              explain: '`localStorage.setItem("prefs", JSON.stringify(settings))` speichert gültiges JSON, das später wieder geparst werden kann.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen zu Browser-Speicher und Formular-Validierung sind korrekt?',
              options: [
                '`sessionStorage` bleibt beim Neuladen desselben Tabs erhalten, verschwindet aber beim Schließen des Tabs.',
                'Client-seitige Validierung verbessert die UX, ersetzt aber niemals die Server-Validierung.',
                'Geheime Auth-Tokens im `localStorage` sind bei einer XSS-Lücke direkt auslesbar.',
                'HTML-Attribute wie `required` verhindern sicher, dass manipulierte HTTP-Requests beim Server ankommen.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4 kritisch: Kann man HTML-Attribute in den DevTools einfach löschen oder per `curl` umgehen?'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den sicheren JSON-Storage-Helfer.',
              text: 'function loadJson(key, fallback) {\n  {{1}} {\n    const raw = localStorage.getItem(key);\n    return raw ? JSON.{{2}}(raw) : fallback;\n  } {{3}} {\n    return fallback;\n  }\n}',
              gaps: [['try'], ['parse'], ['catch']],
              distractors: ['stringify', 'finally'],
              hints: ['Fehlerblock mit `try / catch` und Rückwandlung aus String mit `JSON.parse`.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Formular-Validierung programmieren',
              task: 'Schreibe `validateSignup(email, password)`. Trimme `email` und sammle Fehler-Codes in einem Array `errors`: (1) Fehlt `@` oder enthält der Teil nach `@` keinen `.` (z. B. `a@b`), füge `"email"` hinzu. (2) Hat `password` weniger als 8 Zeichen, füge `"short"` hinzu. (3) Enthält `password` keine Ziffer (`0-9`), füge `"digit"` hinzu. Gib `{ valid: errors.length === 0, errors }` zurück.',
              starter: 'function validateSignup(email, password) {\n  // Dein Code hier\n  return { valid: false, errors: [] };\n}\n',
              tests: [
                { call: 'validateSignup(" ada@example.com ", "geheim99")', expected: '{"valid":true,"errors":[]}' },
                { call: 'validateSignup("ada@localhost", "kurz")', expected: '{"valid":false,"errors":["email","short","digit"]}' },
                { call: 'validateSignup("max@uni.de", "langespasswort")', expected: '{"valid":false,"errors":["digit"]}' },
                { call: 'validateSignup("ohne-at.de", "sicher123")', expected: '{"valid":false,"errors":["email"]}' },
              ],
              hints: [
                'Zerlege die getrimmte E-Mail am `@`: `const parts = clean.split("@");` — gültig ist `parts.length === 2 && parts[0].length > 0 && parts[1].includes(".")`. Für Ziffern: `/\\d/.test(password)`.',
              ],
              solution: 'function validateSignup(email, password) {\n  const errors = [];\n  const clean = String(email).trim();\n  const parts = clean.split("@");\n  if (parts.length !== 2 || !parts[0] || !parts[1].includes(".")) errors.push("email");\n  if (String(password).length < 8) errors.push("short");\n  if (!/\\d/.test(String(password))) errors.push("digit");\n  return { valid: errors.length === 0, errors };\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 20 ---------- */
      {
        id: 'sjs-l20',
        title: 'Reaktive UI-Konzepte: Komponenten, State, Unidirektionaler Datenfluss & Pure Render',
        goal: 'Das gemeinsame Denkmodell hinter React, Vue, Svelte und sauberem Vanilla-JS (State → Pure Render → Action → immutabler Reducer) meistern.',
        set: makeSet('sjs-l20-set', now, {
          kind: 'java',
          topic: 'Reaktive UI-Architektur & Unidirektionaler Datenfluss',
          intro: 'Wenn jede Schaltfläche wild im DOM herumschreibt, geraten Zähler, Listen und Badges blitzschnell aus dem Takt. Das Geheimnis moderner Frameworks ist ein simples Prinzip: **UI = f(State)**.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Spaghetti-DOM in saubere Architektur verwandeln',
            role: 'Frontend-Architekt',
            setting: 'In einer Warenkorb-App stimmen Artikel-Badge, Zwischensumme und Rabatt-Banner nach dem Löschen nicht mehr überein, weil 6 Funktionen direkt am DOM herumflicken.',
            goal: 'Eine Single Source of Truth mit unidirektionalem Datenfluss, puren Render-Funktionen und immutablen State-Übergängen aufbauen.',
          },
          glossary: [
            { term: 'UI = f(State)', def: 'Deklaratives Leitprinzip: Die Benutzeroberfläche ist jederzeit eine deterministische Funktion des aktuellen Zustands (State).' },
            { term: 'Unidirektionaler Datenfluss', def: 'Daten fließen stets in eine feste Richtung: State → View/Render → Event/Action → Reducer → neuer State.' },
            { term: 'Pure Function', def: 'Eine reine Funktion liefert für dieselbe Eingabe immer dasselbe Ergebnis und löst keine Seiteneffekte (kein fetch, keine Mutation) aus.' },
            { term: 'Immutability', def: 'Unveränderlichkeit: Statt bestehende Arrays/Objekte direkt zu ändern (push), erzeugt man per Spread/map/filter ein neues Objekt bzw. Array.' },
          ],
          hook: {
            title: 'Erst tippen: Warum merkt ein Framework diese Änderung oft nicht?',
            text: 'In einer reaktiven App aktualisiert jemand die Todo-Liste so:\n```js\nfunction addTodo(state, text) {\n  state.todos.push(text);\n  return state;\n}\n```\nWarum bleibt die Oberfläche danach in vielen Frameworks (wie React) einfach stehen?',
            analogy: 'Wenn du heimlich den Inhalt eines Umschlags austauschst, ohne einen neuen Umschlag zu nehmen, denkt der Postbote beim kurzen Blick aufs Etikett (`prevState === nextState`): „Nichts Neues!“',
            check: {
              type: 'choice',
              q: 'Warum erkennen viele reaktive Frameworks die direkte Mutation `state.todos.push(...)` nicht?',
              options: [
                'Weil die Objektreferenz identisch bleibt (`prev === next` ist `true`) — erst ein neues Objekt/Array signalisiert klar die Änderung',
                'Weil `.push()` in modernem JavaScript entfernt wurde',
                'Weil Arrays in JavaScript maximal 10 Einträge halten dürfen',
              ],
              correct: 0,
              why: 'Reaktive Systeme vergleichen blitzschnell Referenzen (`Object.is(oldState, newState)`). Immutables Kopieren (`{ ...state, todos: [...state.todos, text] }`) erzeugt eine neue Referenz und macht Änderungen sofort erkennbar.',
            },
          },
          bites: [
            {
              title: 'Deklarativ statt Imperativ: UI = f(State)',
              text: 'Im **imperativen** Stil pflegst du das DOM manuell an dutzenden Stellen (*„Lösche dieses `<li>`, ziehe 1 vom Badge ab, blende den Leer-Hinweis ein, wenn 0 übrig sind…“*) — eine vergessene Stelle erzeugt sofort widersprüchliche Zustände. Im **deklarativen / reaktiven** Stil gibt es genau **eine Datenquelle** (**Single Source of Truth = State**). Eine **Komponente** bzw. **Pure Render-Funktion** berechnet daraus deterministisch die Ansicht (`UI = f(State)`). Ändert sich der State, wird die Ansicht konsistent abgeleitet — Badge, Liste und Summe können gar nicht mehr auseinanderlaufen!',
              analogy: 'Wie eine Excel-Tabelle: Du änderst nur eine Zahl (State), und alle Summen, Diagramme und Farben (UI) berechnen sich automatisch konsistent neu.',
              takeaway: 'Nie „das DOM als Datenbank“ missbrauchen — der State ist die einzige Wahrheit, die UI nur seine Projektion.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was bedeutet „Single Source of Truth“ in einer Web-App?',
                options: [
                  'Jede Information (z. B. Warenkorb-Artikel) lebt an genau einer zentralen Stelle im State; abgeleitete Werte wie die Gesamtsumme werden daraus berechnet',
                  'Die gesamte App darf nur aus einer einzigen HTML-Datei bestehen',
                  'Alle Daten müssen doppelt im DOM und im `localStorage` gespeichert werden',
                ],
                correct: 0,
                why: 'Abgeleitete Werte wie die Summe gehören nicht als redundante Kopie in den State, sondern werden direkt aus dem State berechnet — so entstehen keine Widersprüche.',
              },
            },
            {
              title: 'Unidirektionaler Datenfluss & Pure Reducer',
              text: 'Statt dass jede Komponente kreuz und quer Variablen anderer Komponenten überschreibt, erzwingt der **unidirektionale Datenfluss** eine Einbahnstraße: (1) Der **State** wird nach unten in die **Komponenten/Render-Funktion** gereicht. (2) Klickt der Nutzer, erzeugt das Event eine beschreibende **Action** (z. B. `{ type: "TOGGLE", id: 3 }`). (3) Ein **Pure Reducer** `(state, action) => nextState` berechnet daraus einen **neuen, unveränderlichen State** — ganz ohne DOM-Zugriffe oder `fetch`. (4) Der neue State fließt wieder von oben in die UI. Dadurch sind Bugs blitzschnell reproduzierbar und Reducer lassen sich mit einfachsten Unit-Tests prüfen!',
              analogy: 'Wie ein Kreisverkehr mit Einbahnstraßen: Niemand fährt im Gegenverkehr, jeder Zustandswechsel passiert an genau einer übersichtlichen Schaltstelle (dem Reducer).',
              takeaway: 'Reducer sind reine Funktionen `(state, action) => newState`: kein `fetch`, kein `Math.random()`, keine Mutation.',
              pitfall: 'Seiteneffekte (Side Effects) wie `fetch()` oder `localStorage.setItem()` gehören **nicht** in den Reducer oder in die Pure Render-Funktion — sie laufen kontrolliert in Event-Handlern oder Effect-Hooks!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Eine Pure Render-Funktion oder ein Reducer sollte niemals direkt `fetch()` aufrufen oder den übergebenen `state` direkt mutieren.',
                answer: true,
                why: 'Genau! Pure Funktionen haben keine Seiteneffekte und mutieren ihre Eingaben nicht — genau das macht reaktive Apps stabil und leicht testbar.',
              },
            },
            {
              title: 'Immutability-Werkzeugkasten: Spread, map & filter',
              text: 'Wie änderst du Arrays und Objekte, **ohne** das Original zu verändern? Merk dir die drei Klassiker für Arrays: **Hinzufügen** mit `[...items, neu]`, **Entfernen** mit `items.filter((x) => x.id !== id)` und **Aktualisieren eines Eintrags** mit `items.map((x) => x.id === id ? { ...x, done: !x.done } : x)`. Für Objekte nutzt du `{ ...user, name: "Ada" }`. Vermeide im Reducer mutierende Methoden wie `.push()`, `.pop()`, `.splice()` oder `.sort()` auf dem Original-Array (modernes JS bietet sogar `.toSorted()` als immutable Alternative!).',
              analogy: 'Wie Fotokopien mit sauberer Korrektur: Das Original im Archiv bleibt unberührt, sodass man jeden Schritt (sogar Undo/Redo!) mühelos nachvollziehen kann.',
              takeaway: 'Hinzufügen: `[...a, x]` · Löschen: `filter` · Ändern: `map` + `{ ...item, ... }`.',
              check: {
                type: 'choice',
                q: 'Welche Methode entfernt ein Element mit bestimmter `id`, OHNE das ursprüngliche Array `items` zu mutieren?',
                options: ['items.filter((x) => x.id !== id)', 'items.splice(0, 1)', 'items.pop()'],
                correct: 0,
                why: '`filter` liefert immer ein brandneues Array zurück und lässt das Original unangetastet; `splice` und `pop` mutieren direkt in-place.',
              },
            },
          ],
          figures: [
            {
              caption: 'Der geschlossene Kreislauf des unidirektionalen Datenflusses.',
              diagram: uniFlowDiagram,
            },
            {
              caption: 'Mutierende Methoden (vermeiden im State) vs. immutable Alternativen.',
              diagram: {
                type: 'compare',
                title: 'Mutierend vs. Immutabel',
                columns: [
                  { title: 'Mutierend (State-Falle!)', items: ['arr.push(x)', 'arr.splice(i, 1)', 'arr.sort()', 'obj.count += 1'] },
                  { title: 'Immutabel (Sauber!)', items: ['[...arr, x]', 'arr.filter((el) => el.id !== id)', '[...arr].sort() / arr.toSorted()', '{ ...obj, count: obj.count + 1 }'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Entwirf einen puren Counter-Reducer für die Actions `INC`, `DEC` (nicht unter 0) und `RESET`.',
            code: 'function counterReducer(state, action) {\n  switch (action.type) {\n    case "INC":\n      return { ...state, count: state.count + 1 };\n    case "DEC":\n      return { ...state, count: Math.max(0, state.count - 1) };\n    case "RESET":\n      return { ...state, count: 0 };\n    default:\n      return state;\n  }\n}',
            steps: [
              'Der Reducer nimmt den aktuellen `state` und eine `action` entgegen.',
              'Jeder `case` gibt ein **neues** State-Objekt via `{ ...state, ... }` zurück.',
              'Unbekannte Actions landen im `default`-Zweig und liefern den unveränderten `state` zurück.',
            ],
            answer: 'Vorhersagbare, 100 % testbare Zustandsübergänge ohne DOM-Abhängigkeit.',
          },
          program: {
            lang: 'javascript',
            code: 'const s0 = { items: [{ id: 1, done: false }] };\nconst s1 = {\n  items: s0.items.map((t) => (t.id === 1 ? { ...t, done: true } : t)),\n};\nconst sameRef = s0.items === s1.items;',
            output: 'sameRef -> false (s0 bleibt unberührt)',
            trace: [
              { line: 1, vars: { 's0.done': 'false' }, note: 'Anfangszustand s0 mit einem offenen Todo.' },
              { line: 2, vars: { 's0.done': 'false', 's1.done': 'true' }, note: 'map + Spread erzeugt ein neues Array mit neuem Objekt.' },
              { line: 5, vars: { sameRef: 'false' }, note: 'Neue Referenz → Framework erkennt sofort die Änderung!' },
            ],
          },
          bossIndex: 4,
          labs: [],
          tasks: [
            makeLabelTask(
              'Beschrifte die Stationen des unidirektionalen Datenflusses.',
              uniFlowDiagram,
              [0, 1, 2, 3],
              ['Die Reihenfolge läuft im Kreis: State → Pure Render → Nutzer-Event/Action → Reducer.'],
            ),
            {
              type: 'trace',
              lang: 'javascript',
              prompt: 'Verfolge diesen immutablen State-Übergang und prüfe, ob `s0` unberührt bleibt.',
              code: 'const s0 = [10, 20];\nconst s1 = [...s0, 30];\nconst s2 = s1.filter((n) => n !== 20);\nconst len0 = s0.length;\nconst len2 = s2.length;',
              steps: [
                { line: 1, vars: { s0: '[10,20]' }, note: 'Ausgangs-Array s0 anlegen.' },
                { line: 2, vars: { s0: '[10,20]', s1: '[10,20,30]' }, note: 'Spread erzeugt neues Array s1; s0 bleibt unverändert.' },
                { line: 3, vars: { s1: '[10,20,30]', s2: '[10,30]' }, note: 'filter erzeugt neues Array s2 ohne 20.' },
                { line: 4, vars: { len0: 2 }, note: 's0 hat weiterhin Länge 2.' },
                { line: 5, vars: { len0: 2, len2: 2 }, note: 's2 hat ebenfalls Länge 2 ([10, 30]).' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'varValue', varName: 's2', expected: '[10,30]', options: ['[10,30]', '[10,20,30]', '[20]'] },
                { stepIndex: 3, ask: 'varValue', varName: 'len0', expected: '2', options: ['2', '3', '1'] },
              ],
              hints: ['Weder Spread (`[...]`) noch `.filter()` verändern das ursprüngliche Array `s0`.'],
            },
            {
              type: 'spotError',
              prompt: 'In diesem Reducer steckt eine versteckte Mutation, die zu kaputtem Re-Rendering führt. Welche Zeile ist falsch?',
              steps: [
                'function cartReducer(state, action) {',
                '  if (action.type === "ADD") {',
                '    state.items.push(action.item);',
                '    return { ...state };',
                '  }',
                '  return state;',
                '}',
              ],
              errorIndex: 2,
              fixes: [
                '`state.items.push(...)` mutiert das Original-Array direkt — richtig ist `return { ...state, items: [...state.items, action.item] };`.',
                '`return { ...state }` ist in JavaScript ungültige Syntax.',
                'Ein Reducer darf kein `if` verwenden, nur `switch`.',
              ],
              correctFix: 0,
              hints: ['Auch wenn `{ ...state }` eine flache Kopie des äußeren Objekts macht, zeigt `state.items` noch auf dasselbe mutierte Array!'],
              explain: 'Flaches Kopieren kopiert innere Arrays nicht automatisch mit — auch das veränderte innere Array muss per `[...state.items, action.item]` neu erzeugt werden.',
            },
            {
              type: 'classify',
              prompt: 'Was gehört in eine **Pure Render-/Reducer-Funktion** und was ist ein **Side Effect** (gehört nach außen)?',
              groups: ['Pure (im Render / Reducer okay)', 'Side Effect (gehört in Event-Handler / Effect)'],
              items: [
                { text: 'Gesamtpreis mit `items.reduce(...)` berechnen', group: 0 },
                { text: 'Offene Todos mit `todos.filter(t => !t.done)` zählen', group: 0 },
                { text: '`fetch("/api/orders")` aufrufen', group: 1 },
                { text: '`localStorage.setItem("todos", ...)` schreiben', group: 1 },
                { text: 'Neues State-Objekt `{ ...state, filter: "open" }` zurückgeben', group: 0 },
                { text: '`document.title = "Neue Nachricht"` ändern', group: 1 },
              ],
              hints: ['Alles, was mit der Außenwelt spricht (Netzwerk, Storage, DOM, Timer), ist ein Side Effect.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Immutablen Todo-Reducer schreiben',
              task: 'Schreibe `todoReducer(todos, action)`. `todos` ist ein Array von `{ id, text, done }`. Unterstütze drei Actions **rein immutabel** (das Eingabe-Array und seine Objekte dürfen NICHT mutiert werden!): (1) `{ type: "ADD", id, text }` hängt `{ id, text, done: false }` an. (2) `{ type: "TOGGLE", id }` invertiert `done` beim passenden Eintrag. (3) `{ type: "REMOVE", id }` entfernt den Eintrag. Bei unbekannter Action gib `todos` unverändert zurück.',
              starter: 'function todoReducer(todos, action) {\n  // Dein Code hier\n  return todos;\n}\n',
              tests: [
                {
                  call: 'todoReducer([{id:1,text:"JS",done:false}], {type:"ADD",id:2,text:"TS"})',
                  expected: '[{"id":1,"text":"JS","done":false},{"id":2,"text":"TS","done":false}]',
                },
                {
                  call: 'todoReducer([{id:1,text:"JS",done:false},{id:2,text:"TS",done:false}], {type:"TOGGLE",id:1})',
                  expected: '[{"id":1,"text":"JS","done":true},{"id":2,"text":"TS","done":false}]',
                },
                {
                  call: 'todoReducer([{id:1,text:"JS",done:false},{id:2,text:"TS",done:false}], {type:"REMOVE",id:2})',
                  expected: '[{"id":1,"text":"JS","done":false}]',
                },
                {
                  call: '(() => { const orig = [{id:1,text:"A",done:false}]; const next = todoReducer(orig, {type:"TOGGLE",id:1}); return orig[0].done === false && next[0].done === true; })()',
                  expected: 'true',
                },
              ],
              hints: ['Nutze `[...todos, { id: action.id, text: action.text, done: false }]` für `ADD`, `.map(t => t.id === action.id ? { ...t, done: !t.done } : t)` für `TOGGLE` und `.filter(...)` für `REMOVE`.'],
              solution: 'function todoReducer(todos, action) {\n  switch (action.type) {\n    case "ADD":\n      return [...todos, { id: action.id, text: action.text, done: false }];\n    case "TOGGLE":\n      return todos.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));\n    case "REMOVE":\n      return todos.filter((t) => t.id !== action.id);\n    default:\n      return todos;\n  }\n}',
            },
          ],
        }),
      },
    ],
    test: makeSet('sjs-st5-test', now, {
      kind: 'java',
      topic: 'Stufentest 5: Browser, DOM, Events & State',
      intro: '5 kompakte Prüfungsaufgaben zu XSS-sicherem DOM, Event Delegation, Storage und reaktivem State.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jede Technik dem richtigen Zweck im Browser zu.',
          groups: ['DOM-Sicherheit & Performance', 'Event-Steuerung', 'State & Speicher'],
          items: [
            { text: '`el.textContent = userInput` gegen XSS', group: 0 },
            { text: '`DocumentFragment` für 200 neue Listeneinträge', group: 0 },
            { text: '`e.target.closest("button[data-id]")` auf Eltern-Container', group: 1 },
            { text: 'Debounce für Suchfeld-Eingaben', group: 1 },
            { text: 'Immutabler Reducer mit Spread/map/filter', group: 2 },
            { text: '`HttpOnly`-Cookie für sichere Login-Sessions', group: 2 },
          ],
          hints: ['Ordne nach den drei Säulen von Stufe 5: DOM, Events, State/Storage.'],
        },
        {
          type: 'spotError',
          prompt: 'Warum lädt die Seite beim Klick auf „Speichern“ immer neu und löscht den gesamten JS-State?',
          steps: [
            'formEl.addEventListener("submit", (e) => {',
            '  e.stopPropagation();',
            '  saveProfile(formEl);',
            '});',
          ],
          errorIndex: 1,
          fixes: [
            '`e.stopPropagation()` stoppt nur das Bubbling, nicht das Absenden — nötig ist `e.preventDefault();`.',
            'Das Event heißt `"click"`, nicht `"submit"`.',
            '`formEl` unterstützt keine Event-Listener.',
          ],
          correctFix: 0,
          hints: ['Welche Event-Methode unterdrückt die Standardaktion des Browsers?'],
        },
        {
          type: 'order',
          prompt: 'Bringe den unidirektionalen Datenfluss einer reaktiven App in die richtige Reihenfolge.',
          items: [
            'Ausgangszustand (State) liegt zentral vor',
            'Pure Render-Funktion erzeugt daraus die UI',
            'Nutzer löst Event aus und erzeugt eine Action',
            'Pure Reducer berechnet immutabel den nächsten State',
          ],
          hints: ['Starte beim State und schließe den Kreis bis zum neuen State.'],
        },
        {
          type: 'cloze',
          prompt: 'Fülle die Lücken für sicheres DOM-Rendering und JSON-Storage.',
          text: 'li.{{1}} = commentText;\nlocalStorage.setItem("notes", JSON.{{2}}(notes));',
          gaps: [['textContent'], ['stringify']],
          distractors: ['innerHTML', 'parse'],
          hints: ['Reiner Text ohne XSS = `textContent`; Objekt zu String = `JSON.stringify`.'],
        },
        {
          type: 'code',
          lang: 'javascript',
          title: 'Sicheren JSON-Parser mit Fallback schreiben',
          task: 'Schreibe `parseStoredJson(raw, fallback)`. Wenn `raw` null, undefined oder leer (`""`) ist, gib `fallback` zurück. Sonst versuche `JSON.parse(raw)` in einem `try / catch`-Block; wirft es einen Fehler, gib ebenfalls `fallback` zurück.',
          starter: 'function parseStoredJson(raw, fallback) {\n  // Dein Code hier\n  return fallback;\n}\n',
          tests: [
            { call: 'parseStoredJson(\'{"dark":true}\', {dark:false})', expected: '{"dark":true}' },
            { call: 'parseStoredJson("{kaputt", {dark:false})', expected: '{"dark":false}' },
            { call: 'parseStoredJson(null, [])', expected: '[]' },
            { call: 'parseStoredJson("", 42)', expected: '42' },
          ],
          hints: ['Prüfe `if (!raw) return fallback;` und umschließe `return JSON.parse(raw);` mit `try / catch`.'],
          solution: 'function parseStoredJson(raw, fallback) {\n  if (!raw) return fallback;\n  try {\n    return JSON.parse(raw);\n  } catch {\n    return fallback;\n  }\n}',
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 5: Reaktive Offline-Notiz-App (Architektur & Code)',
      brief: 'Verbinde alle Bausteine aus Stufe 5 zu einem modularen Kern für eine Offline-Notiz-App: (1) ein immutabler `notesReducer`, (2) sicheres `renderNotes(ul, notes)` mit `DocumentFragment` & `textContent`, (3) Event Delegation mit `e.target.closest` und (4) absturzsichere `localStorage`-Persistenz.',
      steps: [
        'Implementiere `notesReducer(state, action)` immutabel für `ADD`, `DELETE` und `SET_QUERY`.',
        'Schreibe `renderNotes(listEl, notes)` mit `DocumentFragment`, `createElement` und `textContent` (null XSS-Risiko).',
        'Registriere genau einen delegierten Klick-Listener auf `listEl` mit `e.target.closest("button[data-delete]")`.',
        'Kapsele `loadNotes()` und `saveNotes(notes)` mit `try / catch` und `JSON.parse` / `JSON.stringify`.',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Rein immutabler Reducer ohne direkte Array-/Objekt-Mutation', points: 3 },
        { criterion: 'XSS-sicheres Rendering mit textContent & DocumentFragment', points: 3 },
        { criterion: 'Korrekte Event Delegation über e.target.closest()', points: 2 },
        { criterion: 'Absturzsichere localStorage-Wrapper mit try/catch & Fallback', points: 2 },
      ],
      starter: 'function notesReducer(state, action) {\n  // TODO: ADD, DELETE, SET_QUERY (immutabel)\n}\n\nfunction renderNotes(listEl, notes) {\n  // TODO: DocumentFragment + textContent\n}\n\nfunction loadNotes() {\n  // TODO: localStorage + JSON.parse + try/catch\n}\n',
      solution:
        'function notesReducer(state, action) {\n  switch (action.type) {\n    case "ADD":\n      return { ...state, notes: [...state.notes, { id: action.id, text: action.text.trim() }] };\n    case "DELETE":\n      return { ...state, notes: state.notes.filter((n) => n.id !== action.id) };\n    case "SET_QUERY":\n      return { ...state, query: action.query };\n    default:\n      return state;\n  }\n}\n\nfunction renderNotes(listEl, notes) {\n  const frag = document.createDocumentFragment();\n  for (const n of notes) {\n    const li = document.createElement("li");\n    const span = document.createElement("span");\n    span.textContent = n.text;\n    const btn = document.createElement("button");\n    btn.dataset.delete = String(n.id);\n    btn.textContent = "Löschen";\n    li.append(span, btn);\n    frag.append(li);\n  }\n  listEl.replaceChildren(frag);\n}\n\nfunction loadNotes() {\n  try {\n    const raw = localStorage.getItem("notes_v1");\n    return raw ? JSON.parse(raw) : [];\n  } catch {\n    return [];\n  }\n}\n\nfunction saveNotes(notes) {\n  try {\n    localStorage.setItem("notes_v1", JSON.stringify(notes));\n  } catch {\n    // Quota voll oder gesperrt\n  }\n}\n\n// Event Delegation:\n// listEl.addEventListener("click", (e) => {\n//   const btn = e.target.closest("button[data-delete]");\n//   if (!btn || !listEl.contains(btn)) return;\n//   dispatch({ type: "DELETE", id: Number(btn.dataset.delete) });\n// });',
    },
  };

  /* ============================================================================
     STUFE 6: TYPESCRIPT-BRÜCKE, TESTING, SICHERHEIT & ARCHITEKTUR
     ============================================================================ */

  const s6: Stage = {
    id: 'sjs-st6',
    name: 'Stufe 6: TypeScript-Brücke, Testing, Sicherheit & Architektur',
    goal: 'Sicher von JavaScript auf TypeScript wechseln (Union Types, Narrowing, Generics & Utility Types), Web-Sicherheit & Performance-Engpässe meistern sowie saubere, testbare Produktions-Architektur liefern.',
    sheet: `# JavaScript Stufe 6 – Spickzettel: TypeScript, Sicherheit, Performance & Testing

- **TypeScript-Grundprinzip:** Typen existieren **nur zur Entwicklungs-/Compile-Zeit** (Type Erasure) und werden im gebauten \`.js\` entfernt. Externe API-Daten brauchen daher weiterhin Laufzeit-Prüfungen!
- **\`interface\` vs. \`type\`:** \`interface\` beschreibt erweiterbare Objektformen (\`extends\`, Declaration Merging). \`type\` kann **alles** benennen: Objekte, **Union Types** (\`"idle" | "loading" | "error"\`), Tupel und Funktionssignaturen.
- **\`unknown\` statt \`any\` & Type Narrowing:** \`any\` schaltet die Typprüfung ab. \`unknown\` zwingt dich zum **Type Narrowing** per \`typeof\`, \`Array.isArray\`, \`in\`, \`instanceof\` oder **Discriminated Unions** (\`switch (res.kind)\`).
- **Generics & Utility Types:** \`function first<T>(list: T[]): T | undefined\` erhält den konkreten Typ. Wichtigste Helfer:
  - \`Partial<T>\` (alle Felder optional — ideal für PATCH-Updates)
  - \`Pick<T, K>\` (nur gewählte Felder) · \`Omit<T, K>\` (alle Felder außer K)
  - \`Record<K, V>\` (Dictionary/Map mit Schlüsseltyp K und Werttyp V)
- **Web-Sicherheit:**
  - **XSS** (fremdes JS im Browser): Schutz durch \`textContent\`, Escaping, URL-Prüfung (kein \`javascript:\`) und **CSP** (Content-Security-Policy).
  - **CSRF** (ungewollte Requests im Namen eingeloggter Nutzer): Schutz durch **\`SameSite=Lax/Strict\`**-Cookies + CSRF-Tokens.
  - **CORS** (Browser-Schutzgrenze bei Cross-Origin-Requests): wird **ausschließlich serverseitig** per \`Access-Control-Allow-Origin\` gesteuert!
- **Performance & Leaks:** Timer (\`clearInterval\`), Listener (\`removeEventListener\`) und Observer aufräumen (Memory Leaks vermeiden); **Code-Splitting** via \`import("./heavy.js")\` senkt Bundle-Größe; **Core Web Vitals** (LCP, INP, CLS) in Lighthouse messen.
- **Testpyramide & AAA:** Viele schnelle **Unit-Tests** (pure Logik, Dependency Injection), gezielte **Integrationstests**, wenige **E2E-Tests**. Struktur jedes Tests: **Arrange → Act → Assert**.`,
    lessons: [
      /* ---------- Lektion 21 ---------- */
      {
        id: 'sjs-l21',
        title: 'Von JavaScript zu TypeScript: Typ-Annotationen, interface vs. type, Union Types & Narrowing',
        goal: 'JavaScript-Code typ-sicher annotieren, interface vs. type abgrenzen und Union Types sowie unknown über Type Narrowing sauber eingrenzen.',
        set: makeSet('sjs-l21-set', now, {
          kind: 'java',
          topic: 'TypeScript-Einstieg, Unions & Type Narrowing',
          intro: 'TypeScript ist kein fremdes Ökosystem, sondern JavaScript mit einem Frühwarnsystem für Typfehler — das Tippfehler, `undefined`-Abstürze und kaputte Refactorings abfängt, *bevor* dein Code im Browser landet.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Migration eines fehleranfälligen API-Moduls nach TypeScript',
            role: 'JavaScript-Entwickler beim TS-Umstieg',
            setting: 'In Produktion knallt es ständig mit `Cannot read properties of undefined (reading "toUpperCase")`, weil API-Felder manchmal `null` oder eine Zahl sind.',
            goal: 'Klare Typen, Union Types und wasserdichtes Type Narrowing einführen — ohne faule `any`-Notlösungen.',
          },
          glossary: [
            { term: 'Type Erasure', def: 'Beim Kompilieren entfernt TypeScript sämtliche Typ-Annotationen und gibt reines JavaScript aus — zur Laufzeit im Browser existieren TS-Typen nicht mehr.' },
            { term: 'Union Type', def: 'Ein Wert darf einen von mehreren konkreten Typen annehmen, verbunden mit | (z. B. string | number | null).' },
            { term: 'Type Narrowing', def: 'Das gezielte Eingrenzen eines breiten Typs (z. B. string | null oder unknown) über Laufzeit-Prüfungen wie typeof, Array.isArray oder === null.' },
            { term: 'Discriminated Union', def: 'Eine Union aus Objekttypen mit gemeinsamem Erkennungsfeld (z. B. kind: "ok" | "error"), über das switch alle Fälle exakt typisiert.' },
          ],
          hook: {
            title: 'Erst tippen: Schützt TypeScript zur Laufzeit vor kaputten API-Daten?',
            text: 'Du schreibst in TypeScript:\n```ts\ntype User = { name: string };\nconst user: User = await res.json();\nconsole.log(user.name.toUpperCase());\n```\nDer Server liefert heute unerwartet `{}` (ohne `name`). Was passiert im Browser?',
            analogy: 'TypeScript ist wie ein strenger Bauprüfer für den Bauplan — aber ob der LKW auf der Baustelle wirklich Ziegel statt Sand ablädt, muss man beim Ausladen (zur Laufzeit) selbst prüfen!',
            check: {
              type: 'choice',
              q: 'Was geschieht zur Laufzeit, wenn der Server `{}` statt `{ name: "Ada" }` sendet?',
              options: [
                'Es kracht trotzdem mit einem Laufzeit-TypeError, weil TS-Typen beim Kompilieren entfernt werden und `res.json()` ungeprüft ist',
                'TypeScript fängt das JSON automatisch ab und ersetzt `name` durch `""`',
                'Der Browser lehnt die HTTP-Antwort automatisch ab',
              ],
              correct: 0,
              why: 'Typ-Annotationen existieren nur beim Kompilieren (Type Erasure). Externe Eingaben (API, Formular, Storage) brauchen echte Laufzeit-Checks (Narrowing / Schema-Validierung)!',
            },
          },
          bites: [
            {
              title: 'Typ-Annotationen, Type Inference & Type Erasure',
              text: 'In TypeScript annotierst du vor allem **Funktionsparameter**, Rückgabetypen und Datenstrukturen: `function greet(name: string, times: number): string`. Lokale Variablen erkennt TypeScript per **Type Inference** meist automatisch (`const count = 5` hat automatisch den Typ `number`). Beim Bauen prüft der **Type-Checker** deinen gesamten Code statisch und entfernt anschließend alle Typen (**Type Erasure**) — heraus kommt ganz normales, schnelles JavaScript ohne Laufzeit-Overhead.',
              analogy: 'Wie ein Rechtschreib- und Logikprüfer im Schreibprogramm: Er streicht Fehler rot an, bevor du das Buch druckst — im fertigen Buch selbst sind keine roten Wellenlinien mehr sichtbar.',
              takeaway: 'Parameter & Schnittstellen klar typisieren; Type Inference für lokale Variablen nutzen; an Systemgrenzen (API) zur Laufzeit prüfen.',
              contrast: {
                myth: 'TypeScript prüft alle Typen automatisch auch noch zur Laufzeit im Browser.',
                reality: 'Alle `: string`-, `interface`- und `type`-Definitionen verschwinden beim Transpilieren komplett (**Type Erasure**).',
                why: 'Das garantiert 0 % Laufzeitkosten, bedeutet aber: Unbekannte API-Daten immer als `unknown` entgegennehmen und per Narrowing prüfen!',
              },
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Im fertig kompilierten JavaScript-Bundle für den Browser sind alle TypeScript-`interface`- und Typ-Annotationen entfernt (Type Erasure).',
                answer: true,
                why: 'Stimmt! TypeScript prüft statisch vor der Ausführung und gibt reines JavaScript aus.',
              },
            },
            {
              title: 'interface vs. type & Union Types',
              text: 'Für Objektformen hast du in TypeScript zwei Werkzeuge: **`interface User { id: number; name: string; role?: string }`** eignet sich klassisch für erweiterbare Objekt-Verträge (`interface Admin extends User`). **`type`** ist noch flexibler: Damit definierst du nicht nur Objekte, sondern auch **Union Types** (`type Status = "idle" | "loading" | "error"`), Tupel (`[number, number]`) und Kombinationen (`type ApiUser = User & { token: string }`). Mit **`?`** markierst du optionale Felder (`role?: string`), mit **`readonly`** verhinderst du versehentliches Überschreiben.',
              analogy: '`interface` ist ein klassischer Bauplan speziell für Häuser (Objekte), der sich anbauen lässt; `type` ist ein universeller Etikettendrucker für alles — Häuser, Listen, Zustands-Auswahlen oder Funktionen.',
              takeaway: 'Objekt-Verträge oft als `interface`; Union Types (`"a" | "b"`), Tupel und komplexe Kombinationen immer als `type`.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Wie definierst du in TypeScript einen Typ, der genau die drei Zustände `"idle"`, `"loading"` oder `"error"` erlaubt?',
                options: [
                  'type Status = "idle" | "loading" | "error";',
                  'interface Status = "idle" | "loading" | "error";',
                  'const Status: "idle" && "loading" && "error";',
                ],
                correct: 0,
                why: 'Literal-Union-Types mit `|` lassen sich nur mit `type` (nicht mit `interface`) definieren.',
              },
            },
            {
              title: 'unknown statt any & sauberes Type Narrowing',
              text: 'Wenn du einen Typ noch nicht kennst (z. B. `JSON.parse()` oder `catch (err)`), greife **niemals zu `any`**, denn `any` schaltet TypeScript komplett stumm. Nutze stattdessen **`unknown`**! Auf einem `unknown`-Wert (oder einer Union wie `string | number | null`) verbietet TypeScript direkte Methodenaufrufe, bis du den Typ über **Type Narrowing** eingrenzt: per `if (val === null)`, `if (typeof val === "string")`, `if (Array.isArray(val))`, `if ("email" in obj)` oder per `switch (state.kind)` auf einer **Discriminated Union**. Innerhalb des `if`-Zweigs weiß TypeScript dann garantiert den exakten Typ!',
              analogy: '`any` ist ein Blindflug mit abgeschaltetem Radar; `unknown` ist ein verschlossenes Paket, das du erst öffnen und beschriften musst (`typeof`), bevor du es weiterverarbeitest.',
              takeaway: '`unknown` + Type Narrowing (`typeof`, `Array.isArray`, `=== null`, `in`) = maximale Sicherheit statt `any`-Blindflug.',
              pitfall: 'In JavaScript liefert `typeof null === "object"`! Prüfe daher immer zuerst `val === null` oder `val == null`, bevor du auf Objekt-Eigenschaften zugreifst.',
              check: {
                type: 'choice',
                q: 'Warum gilt `unknown` in TypeScript als deutlich sicherer als `any`?',
                options: [
                  '`unknown` zwingt dich vor der Verwendung zu einem Type-Narrowing-Check (z. B. `typeof`), während `any` jede Typprüfung abschaltet',
                  '`unknown` ist schneller in der CPU',
                  '`unknown` erlaubt automatisch jeden Methodenaufruf ohne Prüfung',
                ],
                correct: 0,
                why: 'Mit `unknown` bleibt der Compiler wachsam und verlangt nachvollziehbares Narrowing vor dem Zugriff.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wie TypeScript geprüft und anschließend durch Type Erasure zu normalem JavaScript wird.',
              diagram: tsCompileFlowDiagram,
            },
            {
              caption: 'Direkter Vergleich von interface und type in TypeScript.',
              diagram: {
                type: 'compare',
                title: 'interface vs. type',
                columns: [
                  { title: 'interface', items: ['Ideal für Objekt-Verträge & Klassen', 'Erweiterbar via extends', 'Unterstützt Declaration Merging', 'Keine Union-Primitives direkt möglich'] },
                  { title: 'type (Type Alias)', items: ['Objekte, Primitives, Tupel, Funktionen', 'Union Types: "ok" | "error"', 'Discriminated Unions & Utility Types', 'Kombination per & (Intersection)'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Grenze eine Discriminated Union `Result` per `switch` sicher ein, ohne `any` zu verwenden.',
            code: 'type Result =\n  | { kind: "ok"; data: string }\n  | { kind: "error"; message: string };\n\nfunction renderResult(res: Result): string {\n  switch (res.kind) {\n    case "ok":\n      return res.data.toUpperCase();\n    case "error":\n      return "Fehler: " + res.message;\n  }\n}',
            steps: [
              'Beide Varianten teilen das gemeinsame Feld `kind` mit unterschiedlichen Literal-Werten (`"ok"` vs. `"error"`).',
              'Im `case "ok":` weiß TypeScript automatisch, dass `res.data` sicher ein `string` ist.',
              'Im `case "error":` ist garantiert `res.message` vorhanden — ein Zugriff auf `res.data` wäre hier sofort ein Compile-Fehler!',
            ],
            answer: 'Vollständig typ-sichere Verzweigung mit automatischer Vervollständigung.',
          },
          bossIndex: 4,
          labs: [],
          tasks: [
            makeLabelTask(
              'Beschrifte die fehlenden Schritte vom TypeScript-Quellcode zur JavaScript-Laufzeit.',
              tsCompileFlowDiagram,
              [1, 2, 4],
              ['Nach dem Schreiben kommt die statische Prüfung, dann Type Erasure (Entfernen der Typen) und schließlich die JS-Ausführung.'],
            ),
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes TypeScript-Konzept der passenden Kategorie zu.',
              groups: ['Unsicher / vermeiden', 'Sicheres Type Narrowing', 'Typ-Definition (Compile-Zeit)'],
              items: [
                { text: 'const data: any = response;', group: 0 },
                { text: 'if (typeof val === "string") { ... }', group: 1 },
                { text: 'type Status = "open" | "closed";', group: 2 },
                { text: 'if (Array.isArray(input)) { ... }', group: 1 },
                { text: 'interface Product { id: number; price: number }', group: 2 },
                { text: 'return (x as any).foo();', group: 0 },
              ],
              hints: ['`any` schaltet Schutz ab; `typeof`/`Array.isArray` engen Typen ein; `type`/`interface` definieren Verträge.'],
            },
            {
              type: 'spotError',
              prompt: 'TypeScript meldet einen Fehler in dieser Funktion, weil `input` auch `number` oder `null` sein kann. Welche Zeile ist unsicher?',
              steps: [
                'function normalizeLabel(input: string | number | null): string {',
                '  if (input === null) return "LEER";',
                '  return input.trim().toUpperCase();',
                '}',
              ],
              errorIndex: 2,
              fixes: [
                'Nach dem `null`-Check kann `input` immer noch `number` sein — es fehlt `if (typeof input === "number") return String(input);` vor `input.trim()`.',
                'Union Types dürfen maximal zwei Typen enthalten.',
                '`null` darf nicht mit `===` verglichen werden.',
              ],
              correctFix: 0,
              hints: ['Welcher Typ aus `string | number | null` bleibt nach `if (input === null)` noch übrig?'],
              explain: 'Erst wenn sowohl `null` als auch `number` abgehandelt sind, ist `input` garantiert ein `string` mit `.trim()`.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              prompt: 'Markiere in dieser TypeScript-Funktion den Union Type, den Rückgabetyp und den Type-Narrowing-Guard.',
              sourceTitle: 'TypeScript-Funktion sezieren',
              markup:
                'function formatId(id: [[string | number|union|Erlaubt entweder Text oder Zahl]]): [[string|ret|Garantiert, dass immer ein String zurückkommt]] {\n  if ([[typeof id === "number"|guard|Engt den Union Type im if-Block exakt auf number ein]]) {\n    return "#" + id.toFixed(0);\n  }\n  return id.trim().toUpperCase();\n}',
              tags: [
                { id: 'union', label: 'Union Type' },
                { id: 'ret', label: 'Rückgabetyp' },
                { id: 'guard', label: 'Narrowing-Guard' },
              ],
              hints: ['Union = `string | number`, Rückgabetyp steht hinter `): `, Guard = `typeof ...`.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Laufzeit-Type-Narrowing implementieren',
              task: 'Schreibe `formatPayload(val)`, die einen unbekannten Wert (`unknown`) per sauberem Laufzeit-Narrowing in einen Text verwandelt: (1) `val === null || val === undefined` → `"leer"`, (2) `typeof val === "string"` → `val.trim().toUpperCase()`, (3) `typeof val === "number"` → `val.toFixed(1)`, (4) `Array.isArray(val)` → `"Liste:" + val.length`, (5) sonst → `"Objekt"`.',
              starter: 'function formatPayload(val) {\n  // Dein Code hier\n  return "";\n}\n',
              tests: [
                { call: 'formatPayload(null)', expected: 'leer' },
                { call: 'formatPayload("  hi ")', expected: 'HI' },
                { call: 'formatPayload(3.1415)', expected: '3.1' },
                { call: 'formatPayload([10, 20, 30])', expected: 'Liste:3' },
                { call: 'formatPayload({ a: 1 })', expected: 'Objekt' },
              ],
              hints: ['Prüfe `val === null || val === undefined` und `Array.isArray(val)` immer *vor* dem allgemeinen Objekt-Fallback!'],
              solution: 'function formatPayload(val) {\n  if (val === null || val === undefined) return "leer";\n  if (typeof val === "string") return val.trim().toUpperCase();\n  if (typeof val === "number") return val.toFixed(1);\n  if (Array.isArray(val)) return "Liste:" + val.length;\n  return "Objekt";\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 22 ---------- */
      {
        id: 'sjs-l22',
        title: 'Generics, Utility Types (Partial, Pick, Record, Omit) & typ-sichere APIs',
        goal: 'Wiederverwendbare generische Funktionen und API-Wrapper bauen und bestehende Typen mit Partial, Pick, Omit und Record elegant ableiten.',
        set: makeSet('sjs-l22-set', now, {
          kind: 'java',
          topic: 'Generics & Utility Types in TypeScript',
          intro: 'Statt denselben Typ fünfmal abzutippen oder vor lauter Wiederholung zu `any` zu greifen, geben dir **Generics (`<T>`)** und **Utility Types** die volle Power wiederverwendbarer Typ-Bausteine.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Typ-sichere REST-API ohne Copy-Paste-Typen',
            role: 'TypeScript-Library-Autorin',
            setting: 'Dein Team hat `User`, `UserCreate`, `UserPatch`, `UserPreview` alle von Hand kopiert — bei jeder Schema-Änderung driften die Typen auseinander.',
            goal: 'Einen generischen `ApiResponse<T>`-Wrapper bauen und alle abgeleiteten DTOs über `Partial`, `Pick`, `Omit` und `Record` aus genau einer Quelle erzeugen.',
          },
          glossary: [
            { term: 'Generic (<T>)', def: 'Ein Typ-Parameter (Platzhalter wie ein Funktionsparameter, nur für Typen), der erst beim Aufruf mit einem konkreten Typ gefüllt wird.' },
            { term: 'Partial<T>', def: 'Built-in Utility Type, der sämtliche Eigenschaften von T optional (?) macht — ideal für Update-/PATCH-Payloads.' },
            { term: 'Pick<T, K> / Omit<T, K>', def: 'Pick wählt nur die Schlüssel K aus T aus; Omit übernimmt alle Schlüssel von T außer K (z. B. Omit<User, "id"> beim Erstellen).' },
            { term: 'Record<K, V>', def: 'Beschreibt ein Schlüssel-Wert-Objekt (Dictionary), dessen Keys vom Typ K und dessen Werte vom Typ V sind.' },
          ],
          hook: {
            title: 'Erst tippen: Warum geht beim Rückgabewert mit `any` alles kaputt?',
            text: 'Vergleiche diese beiden Versionen einer Hilfsfunktion:\n```ts\n// A:\nfunction firstA(list: any[]): any { return list[0]; }\n// B:\nfunction firstB<T>(list: T[]): T | undefined { return list[0]; }\n```\nDu rufst beide mit `["Ada", "Linus"]` auf. Was ist der Unterschied für deinen Editor?',
            analogy: 'Version A steckt deine Daten in eine blickdichte graue Kiste (`any`); Version B (`<T>`) ist eine glasklare Kiste, bei der der Inhalt (`string`) jederzeit sichtbar bleibt!',
            check: {
              type: 'choice',
              q: 'Welchen Typ hat `const x = firstB(["Ada", "Linus"])`?',
              options: ['string | undefined (automatisch aus dem Argument abgeleitet!)', 'any', 'number'],
              correct: 0,
              why: 'TypeScript leitet `T = string` direkt aus dem übergebenen Array ab — du bekommst volle Autovervollständigung und `undefined`-Schutz kostenlos.',
            },
          },
          bites: [
            {
              title: 'Generics (<T>): Wiederverwendbar ohne Typverlust',
              text: 'Ein **Generic** wie `<T>` ist wie eine Funktions-Variable — nur auf der Typ-Ebene! Statt `getFirstString`, `getFirstNumber` und `getFirstUser` getrennt zu schreiben, definierst du einmal `function first<T>(items: T[]): T | undefined`. Noch mächtiger werden Generics bei API-Umschlägen: `type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: string }`. Jetzt kannst du `ApiResponse<User>` und `ApiResponse<Order[]>` mit identischer Fehler-Logik nutzen. Über **Constraints** (`<T extends { id: number }>`) stellst du sicher, dass `T` mindestens bestimmte Felder besitzt.',
              analogy: 'Wie ein genormter Versandkarton mit Sichtfenster (`Box<T>`): Derselbe Karton funktioniert für Bücher (`Box<Book>`) oder Schuhe (`Box<Shoe>`), ohne dass du vergisst, was drin liegt.',
              takeaway: 'Wenn eine Funktion ihren Eingabetyp mit dem Ausgabetyp verknüpfen soll, ist ein Generic `<T>` fast immer die richtige Wahl.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was bewirkt die Einschränkung `<T extends { id: string }>` an einer generischen Funktion?',
                options: [
                  'Jedes übergebene Objekt muss mindestens ein Feld `id` vom Typ `string` besitzen, darf aber beliebig viele weitere Felder haben',
                  '`T` darf ausschließlich das Feld `id` und keine weiteren Felder besitzen',
                  'Die Funktion akzeptiert nur noch Strings statt Objekte',
                ],
                correct: 0,
                why: '`extends` definiert eine Mindest-Anforderung (Constraint), sodass du innerhalb der Funktion sicher auf `item.id` zugreifen kannst.',
              },
            },
            {
              title: 'Die 4 wichtigsten Utility Types: Partial, Pick, Omit, Record',
              text: 'Statt Typen doppelt zu pflegen, leitest du Varianten direkt aus einem Basis-Typ (z. B. `interface User { id: number; name: string; email: string; passwordHash: string }`) ab:\n- **`Partial<User>`**: Macht alle Felder optional — perfekt für `patchUser(id, changes: Partial<User>)`.\n- **`Pick<User, "id" | "name">`**: Puzzelt nur die gewählten Felder heraus — ideal für schlanke Karten-/Vorschau-Komponenten.\n- **`Omit<User, "passwordHash">`**: Behält alle Felder *außer* den genannten — perfekt für sichere öffentliche API-Antworten oder Create-Payloads ohne `id`!\n- **`Record<string, number>`** (oder `Record<"de" | "en", string>`): Typisiert Nachschlage-Objekte (Maps/Dictionaries) sauber und lückenlos.',
              analogy: 'Basis-Typ `User` ist der Master-Schlüssel; `Partial`, `Pick`, `Omit` und `Record` sind Präzisions-Schablonen, die bei jeder Änderung am Master automatisch mitwachsen.',
              takeaway: 'Ein Master-Typ + Utility Types = null Typ-Drift bei Refactorings!',
              pitfall: 'Bei `Record<string, User>` denkt TypeScript oft, jeder beliebige String-Key existiere! Mit `Partial<Record<string, User>>` oder `noUncheckedIndexedAccess` vergisst du den `undefined`-Check nie.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welcher Utility Type entfernt das sensible Feld `"passwordHash"` aus einem `User`-Typ für eine öffentliche API-Antwort?',
                options: ['Omit<User, "passwordHash">', 'Partial<User>', 'Record<"passwordHash", User>'],
                correct: 0,
                why: '`Omit<T, K>` übernimmt alle Eigenschaften von `T` außer den angegebenen Schlüsseln `K`.',
              },
            },
            {
              title: 'Typ-sichere API-Helfer & keyof',
              text: 'Mit dem Operator **`keyof T`** gewinnst du automatisch eine Union aller Schlüsselnamen eines Typs — für `User` also `"id" | "name" | "email"`. Zusammen mit Generics entstehen extrem sichere Helfer: `function getProp<T, K extends keyof T>(obj: T, key: K): T[K]` verbietet Tippfehler im Schlüsselnamen schon beim Tippen und kennt sogar den exakten Typ des gelesenen Felds! Genauso baust du typisierte `fetchJson<T>(url: string): Promise<T>`-Wrapper (im besten Fall kombiniert mit Laufzeit-Prüfung an der API-Grenze).',
              analogy: '`keyof User` ist das automatisch aktualisierte Inhaltsverzeichnis eines Buches — du kannst keine Seitenzahl nachschlagen, die es nicht gibt.',
              takeaway: '`K extends keyof T` verhindert Tippfehler bei Objektschlüsseln schon zur Compile-Zeit.',
              check: {
                type: 'gap',
                prompt: 'Welcher TypeScript-Operator liefert alle Schlüsselnamen eines Objekttyps `T` als Union Type? `{{1}} T`',
                answer: ['keyof'],
                options: ['keyof', 'typeof', 'instanceof', 'extends'],
                why: '`keyof T` erzeugt die Union aller Property-Keys von `T`, z. B. `"id" | "name"`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wie ein Generic <T> den konkreten Typ vom Aufruf bis zum Rückgabewert durchreicht.',
              diagram: {
                type: 'flow',
                title: 'Typ-Fluss durch ein Generic <T>',
                steps: [
                  'Aufruf: wrap<User>(ada) oder wrap(ada)',
                  'TS bindet T := User',
                  'Parameter: value: User',
                  'Rückgabe: { ok: true; data: User }',
                ],
              },
            },
            {
              caption: 'Die vier wichtigsten TypeScript Utility Types auf einen Blick.',
              diagram: {
                type: 'table',
                title: 'Utility Types Cheat-Sheet',
                headers: ['Utility Type', 'Wirkung', 'Typischer Einsatz'],
                rows: [
                  ['Partial<T>', 'Alle Felder optional (?)', 'PATCH / Update-Formulare'],
                  ['Pick<T, K>', 'Nur gewählte Felder K', 'Vorschau-Karten / Minimal-Props'],
                  ['Omit<T, K>', 'Alle Felder außer K', 'Public-DTO ohne Passwort / Create ohne id'],
                  ['Record<K, V>', 'Objekt mit Keys K & Werten V', 'Übersetzungen, Zähler, Status-Labels'],
                ],
              },
            },
          ],
          example: {
            problem: 'Leite aus `interface User` drei saubere DTO-Typen ab: `PublicUser` (ohne `passwordHash`), `UserPreview` (nur `id` und `name`) und `UserPatch` (alle Felder außer `id` optional).',
            code: 'interface User {\n  id: number;\n  name: string;\n  email: string;\n  passwordHash: string;\n}\n\ntype PublicUser = Omit<User, "passwordHash">;\ntype UserPreview = Pick<User, "id" | "name">;\ntype UserPatch = Partial<Omit<User, "id">>;',
            steps: [
              '`Omit<User, "passwordHash">` schließt das geheime Feld dauerhaft aus dem öffentlichen Typ aus.',
              '`Pick<User, "id" | "name">` extrahiert genau die zwei Felder für eine kompakte Liste.',
              'Utility Types lassen sich sogar verschachteln: `Partial<Omit<User, "id">>` macht alle editierbaren Felder optional, verbietet aber das Überschreiben der `id`!',
            ],
            answer: 'Drei automatisch synchrone Typen aus einer einzigen Quelle.',
          },
          bossIndex: 4,
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Anforderung dem passenden TypeScript Utility Type zu.',
              groups: ['Partial<T>', 'Pick<T, K>', 'Omit<T, K>', 'Record<K, V>'],
              items: [
                { text: 'PATCH-Endpoint: Nutzer darf optional nur `name` oder `email` senden', group: 0 },
                { text: 'Kompakter Header braucht von `User` nur `id` und `avatarUrl`', group: 1 },
                { text: 'Beim Anlegen (`POST`) existiert noch keine servergenerierte `id`', group: 2 },
                { text: 'Zuordnung von jedem Status (`"ok" | "warn" | "err"`) auf eine CSS-Farbe', group: 3 },
                { text: 'Alle Felder eines Filter-Objekts sollen optional ausfüllbar sein', group: 0 },
                { text: 'Internes Feld `secretKey` vor der Rückgabe aus dem Typ entfernen', group: 2 },
              ],
              hints: ['Alle optional = `Partial`, Teilmenge wählen = `Pick`, einzelne streichen = `Omit`, Key-Value-Map = `Record`.'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den generischen API-Typ und die Patch-Funktion.',
              text: 'type ApiResult<{{1}}> = { ok: true; data: T } | { ok: false; error: string };\nfunction updateUser(id: number, patch: {{2}}<User>): Promise<ApiResult<User>> { ... }',
              gaps: [['T'], ['Partial']],
              distractors: ['any', 'Record'],
              hints: ['Der Typ-Parameter heißt hier `T`; für optionale Patch-Felder nutzt man `Partial<User>`.'],
            },
            {
              type: 'spotError',
              prompt: 'Warum verliert der Aufrufer von `lastItem(["a", "b"])` jegliche String-Autovervollständigung?',
              steps: [
                'function lastItem(items: any[]): any {',
                '  return items[items.length - 1];',
                '}',
                'const tail = lastItem(["a", "b"]);',
              ],
              errorIndex: 0,
              fixes: [
                '`any[]` und `: any` zerstören den Typ — richtig ist generisch `function lastItem<T>(items: T[]): T | undefined`.',
                '`items.length - 1` ist in TypeScript nicht erlaubt.',
                'Arrays dürfen in TypeScript nicht als Parameter übergeben werden.',
              ],
              correctFix: 0,
              hints: ['Ersetze `any` durch einen Typ-Parameter `<T>` und berücksichtige leere Arrays (`T | undefined`).'],
            },
            {
              type: 'connect',
              prompt: 'Verbinde jeden Utility-Type-Ausdruck (Basis: `type Item = { id: number; title: string; secret: string }`) mit dem resultierenden Objekttyp.',
              nodes: [
                { id: 'u1', label: 'Pick<Item, "id" | "title">', role: 'Ausdruck' },
                { id: 'u2', label: 'Omit<Item, "secret">', role: 'Ausdruck' },
                { id: 'u3', label: 'Partial<Pick<Item, "title">>', role: 'Ausdruck' },
                { id: 'u4', label: 'Record<"de" | "en", string>', role: 'Ausdruck' },
                { id: 'r1', label: '{ id: number; title: string }', role: 'Ergebnis' },
                { id: 'r2', label: '{ title?: string }', role: 'Ergebnis' },
                { id: 'r3', label: '{ de: string; en: string }', role: 'Ergebnis' },
              ],
              edgeKinds: [{ id: 'ergibt', label: 'ergibt' }],
              expected: [
                { from: 'u1', to: 'r1', kind: 'ergibt' },
                { from: 'u2', to: 'r1', kind: 'ergibt' },
                { from: 'u3', to: 'r2', kind: 'ergibt' },
                { from: 'u4', to: 'r3', kind: 'ergibt' },
              ],
              hints: ['Sowohl `Pick<Item, "id" | "title">` als auch `Omit<Item, "secret">` ergeben `{ id: number; title: string }`!'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Laufzeit-Pick implementieren (wie TS Pick<T, K>)',
              task: 'Schreibe `pickProps(obj, keys)`, das Laufzeit-Gegenstück zu TypeScripts `Pick<T, K>`: Gib ein **neues** Objekt zurück, das nur diejenigen Schlüssel aus dem Array `keys` enthält, die tatsächlich eigene Eigenschaften von `obj` sind (`Object.prototype.hasOwnProperty.call(obj, k)` bzw. `Object.hasOwn(obj, k)`). Das Original-Objekt darf nicht verändert werden.',
              starter: 'function pickProps(obj, keys) {\n  // Dein Code hier\n  return {};\n}\n',
              tests: [
                { call: 'pickProps({id:1,name:"Ada",secret:"xyz"}, ["id","name"])', expected: '{"id":1,"name":"Ada"}' },
                { call: 'pickProps({a:10,b:20}, ["b","missing"])', expected: '{"b":20}' },
                { call: 'pickProps({x:0,y:false}, ["x","y"])', expected: '{"x":0,"y":false}' },
                { call: 'pickProps({}, ["a"])', expected: '{}' },
              ],
              hints: ['Prüfe `if (Object.prototype.hasOwnProperty.call(obj, k)) result[k] = obj[k];` — nicht `if (obj[k])`, sonst gehen `0` und `false` verloren!'],
              solution: 'function pickProps(obj, keys) {\n  const out = {};\n  for (const k of keys) {\n    if (Object.prototype.hasOwnProperty.call(obj, k)) out[k] = obj[k];\n  }\n  return out;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 23 ---------- */
      {
        id: 'sjs-l23',
        title: 'Web-Sicherheit & Performance (XSS, CSRF, CORS, Memory Leaks, Bundle-Splitting & Lighthouse)',
        goal: 'XSS, CSRF und CORS sauber abgrenzen, typische JS-Memory-Leaks aufspüren und Web-Performance anhand von Bundle-Splitting und Core Web Vitals gezielt optimieren.',
        set: makeSet('sjs-l23-set', now, {
          kind: 'java',
          topic: 'Web-Sicherheit & Frontend-Performance',
          intro: 'Eine App ist erst dann produktionsreif, wenn sie sicher gegen Web-Angriffe ist, im Tab nicht schleichend Gigabyte an RAM frisst und auch auf mittelklasse Smartphones flott lädt.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Security- & Performance-Audit vor dem Launch',
            role: 'Senior Web-Security & Performance-Engineer',
            setting: 'Kurz vor dem Release zeigt Lighthouse einen Score von 38, ein Dashboard-Tab wächst jede Minute um 50 MB RAM und ein Entwickler will eine CORS-Meldung „im Frontend abstellen“.',
            goal: 'XSS/CSRF/CORS sicher beherrschen, Memory Leaks stopfen und das Bundle intelligent aufteilen.',
          },
          glossary: [
            { term: 'CSRF (Cross-Site Request Forgery)', def: 'Angriff, bei dem eine fremde Webseite den Browser des eingeloggten Opfers heimlich zu einer ungewollten Aktion (mit automatischen Session-Cookies) verleitet.' },
            { term: 'CORS (Cross-Origin Resource Sharing)', def: 'Vom Browser durchgesetzter Sicherheitsmechanismus: Ein Zielserver muss per HTTP-Header (Access-Control-Allow-Origin) ausdrücklich erlauben, dass eine andere Origin seine Antwort lesen darf.' },
            { term: 'Memory Leak', def: 'Speicherleck: Objekte werden nicht vom Garbage Collector freigegeben, weil z. B. vergessene Event-Listener, setInterval-Timer oder globale Caches weiter darauf zeigen.' },
            { term: 'Code-Splitting (Dynamic import)', def: 'Aufteilen großer JS-Bundles in kleine Chunks via import("./chart.js"), sodass selten genutzter Code erst bei Bedarf geladen wird.' },
          ],
          hook: {
            title: 'Erst tippen: Wo wird ein CORS-Fehler richtig behoben?',
            text: 'Deine App auf `https://app.example.com` ruft `fetch("https://api.example.com/data")` auf. Der Browser blockiert das Lesen der Antwort mit einem **CORS-Fehler**. Wo liegt die Lösung?',
            analogy: 'CORS ist wie die Gästeliste eines Türstehers (Browser): Du kannst dich nicht selbst auf die Liste schreiben — nur der Gastgeber (API-Server) trägt deine Domain per Header ein!',
            check: {
              type: 'choice',
              q: 'Wie behebt man einen CORS-Fehler in einer Web-App fachlich korrekt?',
              options: [
                'Auf dem API-Server passende `Access-Control-Allow-Origin`-Header für die erlaubte Frontend-Origin konfigurieren (oder einen eigenen Same-Origin-Proxy nutzen)',
                'Im Frontend-`fetch` einfach `mode: "no-cors"` setzen, um JSON trotzdem lesen zu können',
                'Im Browser-JS `window.disableCORS = true` setzen',
              ],
              correct: 0,
              why: '`mode: "no-cors"` liefert nur eine unlesbare „opaque“ Antwort! CORS wird ausschließlich über Server-Header (oder einen Server-Proxy) gesteuert.',
            },
          },
          bites: [
            {
              title: 'XSS, CSRF & CORS — nie wieder verwechseln!',
              text: 'Diese drei Akronyme begegnen dir in jedem Web-Interview und Produktions-Incident:\n- **XSS (Cross-Site Scripting)** = Fremder Code läuft *in deiner Seite* (z. B. über `innerHTML` oder `href="javascript:..."`). Schutz: **`textContent`**, Escaping, URL-Protokoll-Prüfung (`http:`/`https:`/`/`) und **Content-Security-Policy (CSP)**.\n- **CSRF (Cross-Site Request Forgery)** = Eine *fremde Seite* löst mit deinen automatisch mitgesendeten Session-Cookies eine ungewollte Überweisung/Änderung auf deiner API aus. Schutz: **`SameSite=Lax` oder `Strict`** auf Cookies + **CSRF-Token**.\n- **CORS** = Kein Angriff, sondern die **Schutzmauer** der Same-Origin-Policy, mit der ein Server ausdrücklich freigibt, welche fremden Origins (`Schema + Host + Port`) seine Antworten lesen dürfen.',
              analogy: '**XSS** = ein Einbrecher steckt in deinem Haus und spricht mit deiner Stimme. **CSRF** = ein Betrüger legt dir draußen einen vorbereiteten Überweisungsschein unter. **CORS** = der Türsteher, der fremde Besucher nach der Einladung des Servers fragt.',
              takeaway: 'XSS → Output sicher halten & CSP. CSRF → `SameSite`-Cookies & CSRF-Token. CORS → Server-Header (`Access-Control-Allow-Origin`).',
              contrast: {
                myth: 'CORS ist ein lästiger Frontend-Bug, den man per `fetch`-Option abschalten kann.',
                reality: 'CORS schützt die Nutzer davor, dass beliebige fremde Webseiten heimlich private Intranet- oder Bank-APIs auslesen — nur der Zielserver darf Origins freigeben.',
                why: 'Könnte der Client CORS selbst ausschalten, wäre die gesamte Same-Origin-Policy im Web wirkungslos.',
              },
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches Cookie-Attribut bildet heute den wichtigsten Basisschutz gegen CSRF-Angriffe?',
                options: ['SameSite=Lax (oder Strict)', 'Content-Type=json', 'localStorage=true'],
                correct: 0,
                why: '`SameSite=Lax` / `Strict` verhindert, dass Session-Cookies bei fremden Cross-Site-POST-Requests automatisch mitgesendet werden.',
              },
            },
            {
              title: 'Memory Leaks in Single-Page-Apps aufspüren & verhindern',
              text: 'JavaScripts **Garbage Collector** räumt automatisch alle Objekte weg, die nicht mehr erreichbar sind. Ein **Memory Leak** entsteht, wenn eigentlich geschlossene Ansichten heimlich **Referenzen** festhalten: Die Top-3-Verursacher sind (1) **`setInterval`-Timer**, die nie mit `clearInterval` gestoppt werden, (2) **globale Event-Listener** auf `window` / `document` ohne `removeEventListener` (oder ohne `AbortController`-`signal` beim Abbau), und (3) **unbegrenzt wachsende Caches/Arrays** oder abgehängte DOM-Knoten (**Detached DOM**). Jede Komponente braucht beim Abbau (Unmount/Cleanup) das Gegenstück zu allem, was sie gestartet hat!',
              analogy: 'Wie Abos, die du nach einem Umzug vergisst zu kündigen: Jedes einzelne wirkt klein, aber nach 100 Seitenwechseln stapeln sich die Pakete bis zur Decke.',
              takeaway: 'Zu jedem `addEventListener`, `setInterval` und `Observer` gehört zwingend ein Cleanup (`removeEventListener` / `clearInterval` / `disconnect`).',
              pitfall: 'Eine anonyme Arrow-Funktion `window.addEventListener("resize", () => ...)` lässt sich mit `removeEventListener` später **nicht** entfernen, weil du keine Referenz auf sie hast — nutze eine benannte Funktion oder `{ signal: ctrl.signal }`!',
              check: {
                type: 'tf',
                statement: 'Eine Komponente, die beim Öffnen `setInterval(poll, 1000)` startet und beim Schließen kein `clearInterval` aufruft, erzeugt ein klassisches Memory Leak.',
                answer: true,
                why: 'Stimmt! Der laufende Interval-Callback hält alle umschlossenen Closure-Variablen und DOM-Referenzen dauerhaft im Speicher fest.',
              },
            },
            {
              title: 'Bundle-Splitting & Lighthouse Core Web Vitals (LCP, INP, CLS)',
              text: 'Ein 3-MB-JavaScript-Bundle blockiert Handys sekundenlang, bevor der erste Klick überhaupt reagiert. Mit **Code-Splitting** über dynamisches **`const { renderChart } = await import("./chart.js")`** lädt der Browser schwere Module (Diagramme, PDF-Export, Editoren) erst dann, wenn der Nutzer sie tatsächlich öffnet. **Lighthouse** misst den realen Nutzer-Eindruck anhand der drei **Core Web Vitals**: **LCP** (*Largest Contentful Paint* — wann ist der Hauptinhalt sichtbar? Ziel ≤ 2,5 s), **INP** (*Interaction to Next Paint* — wie schnell reagiert die UI auf Klicks/Tippen? Ziel ≤ 200 ms) und **CLS** (*Cumulative Layout Shift* — springt das Layout beim Nachladen von Bildern? Ziel ≤ 0,1 — feste `width`/`height` helfen!).',
              analogy: 'Bundle-Splitting ist wie ein Rucksack für eine Wanderung: Du schleppst nicht den gesamten Kleiderschrank mit, sondern holst Regenjacke oder Zelt nur dann, wenn du sie wirklich brauchst.',
              takeaway: 'Kleinere Start-Bundles (`import()`), Bilder mit `loading="lazy"` + fester Größe (CLS) und kurzer Call-Stack-Arbeit (INP) bringen echte Geschwindigkeit.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Core-Web-Vital-Metrik misst, ob Elemente auf der Seite beim Laden unerwartet hin- und herspringen (z. B. fehlende Bildmaße)?',
                options: ['CLS (Cumulative Layout Shift)', 'LCP (Largest Contentful Paint)', 'CORS'],
                correct: 0,
                why: 'CLS misst visuelle Stabilität — feste Seitenverhältnisse (`width`/`height` oder `aspect-ratio`) verhindern Layout-Sprünge.',
              },
            },
          ],
          figures: [
            {
              caption: 'XSS, CSRF und CORS klar voneinander abgegrenzt.',
              diagram: {
                type: 'compare',
                title: 'XSS vs. CSRF vs. CORS',
                columns: [
                  { title: 'XSS (Angriff)', items: ['Fremdes JS läuft in deiner Seite', 'Ursache: innerHTML, javascript:-URL', 'Schutz: textContent, Escaping, CSP'] },
                  { title: 'CSRF (Angriff)', items: ['Fremde Seite nutzt deine Cookies aus', 'Ursache: automatischer Cookie-Versand', 'Schutz: SameSite-Cookie + CSRF-Token'] },
                  { title: 'CORS (Schutzgrenze)', items: ['Browser prüft fremde Origin-Reads', 'Kein JS-Bug, sondern Sicherheit', 'Steuerung: Server-Header Allow-Origin'] },
                ],
              },
            },
            {
              caption: 'Die drei Core Web Vitals in Lighthouse und ihre wichtigsten JS/HTML-Hebel.',
              diagram: {
                type: 'table',
                title: 'Core Web Vitals & Optimierungshebel',
                headers: ['Metrik', 'Misst', 'Guter Zielwert', 'Wichtigster Hebel'],
                rows: [
                  ['LCP', 'Ladegeschwindigkeit Hauptinhalt', '≤ 2,5 s', 'Kleines Initial-Bundle, optimiertes Hero-Bild'],
                  ['INP', 'Reaktionszeit auf Klick/Tippen', '≤ 200 ms', 'Keine langen Sync-Loops, Code-Splitting'],
                  ['CLS', 'Visuelle Layout-Stabilität', '≤ 0,1', 'Feste width/height auf Bildern & Platzhalter'],
                ],
              },
            },
          ],
          example: {
            problem: 'Behebe ein Event-Listener- & Timer-Leak mit einem gemeinsamen `AbortController` und `clearInterval`, und lade ein schweres Export-Modul per Code-Splitting nach.',
            code: 'function mountLiveWidget(el) {\n  const ctrl = new AbortController();\n  window.addEventListener("resize", () => updateLayout(el), { signal: ctrl.signal });\n  const timer = setInterval(() => refreshStats(el), 5000);\n\n  return function unmount() {\n    ctrl.abort();        // entfernt alle Listener mit diesem signal\n    clearInterval(timer); // stoppt den Timer sauber\n  };\n}\n\nexportBtn.addEventListener("click", async () => {\n  const { exportPdf } = await import("./pdfExport.js"); // Code-Splitting!\n  exportPdf();\n});',
            steps: [
              'Durch `{ signal: ctrl.signal }` genügt ein einziges `ctrl.abort()` im `unmount()`, um beliebig viele Listener restlos abzumelden.',
              '`clearInterval(timer)` verhindert, dass der Polling-Timer nach dem Entfernen des Widgets weiterläuft.',
              '`await import("./pdfExport.js")` lädt den schweren PDF-Code erst beim Klick auf den Export-Button.',
            ],
            answer: 'Leak-freier Lebenszyklus + schlankes Start-Bundle.',
          },
          bossIndex: 4,
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jedes Sicherheits-Merkmal eindeutig **XSS**, **CSRF** oder **CORS** zu.',
              groups: ['XSS', 'CSRF', 'CORS'],
              items: [
                { text: 'Angreifer schleust `<img onerror=...>` über ein Kommentarfeld ein', group: 0 },
                { text: 'Content-Security-Policy (CSP) & `textContent` als Hauptschutz', group: 0 },
                { text: 'Fremde Webseite löst heimlich einen POST-Request mit den Cookies des Opfers aus', group: 1 },
                { text: '`SameSite=Lax`-Cookies & geheime Request-Tokens als Gegenmaßnahme', group: 1 },
                { text: 'Server sendet `Access-Control-Allow-Origin: https://app.example.com`', group: 2 },
                { text: 'Browser-Schutzmechanismus für Cross-Origin-Antworten', group: 2 },
              ],
              hints: ['Code-Einschleusung = XSS, fremd ausgelöster Cookie-Request = CSRF, Origin-Freigabe per Server-Header = CORS.'],
            },
            {
              type: 'spotError',
              prompt: 'Dieses Modal wird 50-mal am Tag geöffnet und geschlossen — nach einer Stunde ist der Tab extrem träge. Welche Zeile verursacht das Memory Leak?',
              steps: [
                'function openModal(modalEl) {',
                '  const onKey = (e) => { if (e.key === "Escape") closeModal(modalEl); };',
                '  window.addEventListener("keydown", onKey);',
                '  modalEl.querySelector(".close").addEventListener("click", () => modalEl.remove());',
                '}',
              ],
              errorIndex: 3,
              fixes: [
                'Beim Schließen (`modalEl.remove()`) wird `window.removeEventListener("keydown", onKey)` nie aufgerufen — jeder Klick hinterlässt einen lebenden Listener samt Referenz auf `modalEl`!',
                '`window` unterstützt kein `"keydown"`-Event.',
                '`e.key === "Escape"` funktioniert nur mit `keyup`.',
              ],
              correctFix: 0,
              hints: ['Was passiert mit dem Listener auf `window`, wenn `modalEl` aus dem DOM entfernt wird?'],
              explain: 'Solange `window` den `onKey`-Handler festhält, bleibt auch das entfernte `modalEl` im Speicher (Detached DOM Leak).',
            },
            {
              type: 'multi',
              prompt: 'Welche Maßnahmen verbessern die Performance und Core Web Vitals (Lighthouse) wirklich?',
              options: [
                'Große, selten genutzte Features per dynamischem `import("./editor.js")` (Code-Splitting) nachladen',
                'Bildern feste `width`/`height`-Attribute (oder `aspect-ratio`) geben, um CLS zu senken',
                'Lange synchrone Berechnungen aufteilen oder in Web Worker auslagern, um INP zu verbessern',
                'Alle Drittanbieter-Bibliotheken synchron im `<head>` ohne `defer` laden',
              ],
              correct: [0, 1, 2],
              hints: ['Synchrones JS im `<head>` blockiert das HTML-Parsing und verschlechtert LCP drastisch!'],
            },
            {
              type: 'annotate',
              mode: 'mark',
              prompt: 'Markiere in diesem Code-Review-Ausschnitt die XSS-Lücke, den CORS-Irrtum und das Memory Leak.',
              sourceTitle: 'PR-Review: Security & Performance',
              markup:
                '// 1) Profil-Link:\nlink.href = [[userProfileUrl|xss|Ungeprüfte URL erlaubt javascript:alert(1)-Angriffe]];\n// 2) API-Abruf:\nfetch(apiUrl, { [[mode: "no-cors"|cors|Falscher Workaround: liefert unlesbare opaque Response statt Server-Header]] });\n// 3) Live-Ticker:\n[[setInterval(() => updateDom(widget), 1000)|leak|Timer ohne clearInterval hält das Widget ewig im Speicher]];',
              tags: [
                { id: 'xss', label: 'XSS-Risiko' },
                { id: 'cors', label: 'CORS-Irrtum' },
                { id: 'leak', label: 'Memory Leak' },
              ],
              hints: ['Ungeprüfte URL = XSS, `mode: "no-cors"` = CORS-Irrtum, ungestopptes `setInterval` = Memory Leak.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'URL-Sanitizer gegen javascript:-XSS',
              task: 'Schreibe `sanitizeUrl(url)`. Trimme `String(url)`. Lasse nur sichere Links durch: relative Pfade, die mit `"/"` beginnen (aber NICHT mit `"//"` für protokolllose Fremd-Domains!), sowie URLs mit `http://` oder `https://` (Groß-/Kleinschreibung egal, z. B. `HTTPS://...`). Alles andere (z. B. `javascript:alert(1)`, `data:text/html,...`, leerer String) soll sicher durch `"#"` ersetzt werden.',
              starter: 'function sanitizeUrl(url) {\n  // Dein Code hier\n  return "#";\n}\n',
              tests: [
                { call: 'sanitizeUrl("https://merkora.app/docs")', expected: 'https://merkora.app/docs' },
                { call: 'sanitizeUrl("  /profil/settings ")', expected: '/profil/settings' },
                { call: 'sanitizeUrl("javascript:alert(1)")', expected: '#' },
                { call: 'sanitizeUrl("  JaVaScRiPt:steal()")', expected: '#' },
                { call: 'sanitizeUrl("//evil.example/phish")', expected: '#' },
                { call: 'sanitizeUrl("data:text/html,<script>1</script>")', expected: '#' },
              ],
              hints: ['Prüfe auf dem getrimmten String `u`: `(u.startsWith("/") && !u.startsWith("//")) || /^https?:\\/\\//i.test(u)`.'],
              solution: 'function sanitizeUrl(url) {\n  const u = String(url).trim();\n  if ((u.startsWith("/") && !u.startsWith("//")) || /^https?:\\/\\//i.test(u)) return u;\n  return "#";\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 24 ---------- */
      {
        id: 'sjs-l24',
        title: 'Testing (Unit/Integration/E2E), Clean JS/TS-Architektur & Produktions-Debugging-Finale',
        goal: 'Eine ausgewogene Test-Strategie anwenden, pure Geschäftslogik von I/O trennen und komplexe Live-Produktionsfehler systematisch lösen.',
        set: makeSet('sjs-l24-set', now, {
          kind: 'java',
          topic: 'Testing, Clean Architektur & Produktions-Debugging',
          intro: 'Im großen Finale verbindest du alles aus dem gesamten Kurs: saubere modulare Architektur, zuverlässige Tests ohne Flakiness und kühler Kopf beim Live-Incident in Produktion!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Finale: Black-Friday-Incident im Checkout',
            role: 'Staff JavaScript / TypeScript Engineer',
            setting: 'Es ist Freitagabend, 19:00 Uhr: Der neue Checkout ist live — plötzlich melden Nutzer eingefrorene Buttons, doppelte Bestellungen und unklare Fehlermeldungen.',
            goal: 'Geschäftslogik sauber testbar schneiden und alle vier Produktions-Ursachen systematisch im Debugging-Finale beheben.',
          },
          glossary: [
            { term: 'Unit-Test', def: 'Blitzschneller, isolierter Test einer einzelnen reinen Funktion oder Klasse ohne echtes Netzwerk, DOM oder Datenbank.' },
            { term: 'Integrationstest', def: 'Prüft das Zusammenspiel mehrerer Module (z. B. Reducer + API-Adapter + Validierung) mit gemockten Außengrenzen.' },
            { term: 'E2E-Test (End-to-End)', def: 'Steuert einen echten Browser (z. B. Playwright), klickt sich wie ein Nutzer durch kritische Kernpfade (Login, Checkout) und prüft das Gesamtsystem.' },
            { term: 'Dependency Injection', def: 'Abhängigkeiten wie Uhrzeit (now), fetch oder Storage werden als Parameter übergeben statt hart verdrahtet — das eliminiert flaky Tests.' },
          ],
          hook: {
            title: 'Erst tippen: Warum scheitert dieser Test immer nur um Mitternacht?',
            text: 'Ein Test prüft eine Rabattfunktion:\n```js\nfunction isWeekendSale() {\n  const day = new Date().getDay();\n  return day === 0 || day === 6;\n}\n```\nAm Samstag wird der Test grün, am Montag rot — obwohl niemand Code geändert hat! Wie macht man ihn 100 % zuverlässig?',
            analogy: 'Wenn du eine Waage prüfen willst, stellst du ein bekanntes 1-kg-Prüfgewicht darauf — du wartest nicht darauf, ob heute zufällig jemand vorbeikommt, der 1 kg wiegt.',
            check: {
              type: 'choice',
              q: 'Wie wird `isWeekendSale` deterministisch und an jedem Wochentag testbar?',
              options: [
                'Das Datum als Parameter mit Default-Wert injizieren: `function isWeekendSale(date = new Date())`',
                'Den Test nur noch samstags ausführen',
                'Ein `setTimeout` von 24 Stunden in den Test einbauen',
              ],
              correct: 0,
              why: 'Mit Dependency Injection (`date = new Date()`) arbeitet der Produktionscode wie gewohnt, während der Test gezielt Samstag UND Montag prüfen kann!',
            },
          },
          bites: [
            {
              title: 'Die Testpyramide & das AAA-Muster (Arrange – Act – Assert)',
              text: 'Gute Teams verlassen sich weder nur auf manuelles Klicken noch auf 500 langsame Browser-Tests. Die **Testpyramide** sorgt für Tempo und Sicherheit: **Viele schnelle Unit-Tests** (Millisekunden!) sichern pure Geschäftslogik, Parser, Reducer und Randfälle (`0`, `""`, `null`, negative Zahlen). **Gezielte Integrationstests** prüfen das Zusammenspiel mehrerer Module. **Wenige E2E-Tests** (z. B. Playwright) sichern die wichtigsten Geld- und Nutzerpfade im echten Browser (Registrierung, Checkout). Jeder saubere Test folgt dem **AAA-Muster**: **Arrange** (Eingaben vorbereiten) → **Act** (Funktion ausführen) → **Assert** (Ergebnis prüfen).',
              analogy: 'Unit-Tests prüfen Zündkerzen und Bremsen einzeln auf dem Prüfstand; Integrationstests testen den Motorblock zusammen; der E2E-Test ist die echte Probefahrt auf der Straße.',
              takeaway: 'Viele pure Unit-Tests + gezielte Integrationstests + kritische E2E-Flows — alle im klaren AAA-Aufbau.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wofür steht das AAA-Muster beim Schreiben sauberer Tests?',
                options: ['Arrange – Act – Assert', 'Async – Await – Abort', 'Array – Assign – Append'],
                correct: 0,
                why: 'Arrange bereitet Testdaten vor, Act führt die zu prüfende Aktion aus und Assert vergleicht Ist- mit Soll-Ergebnis.',
              },
            },
            {
              title: 'Clean JS/TS-Architektur: Pure Core, Imperative Shell',
              text: 'Das wirkungsvollste Architekturmuster für wartbare JavaScript- und TypeScript-Projekte heißt **Functional Core, Imperative Shell** (auch *Pure Core + Thin Adapters*): Deine eigentliche **Fachlogik** (Preisberechnung, Rabattregeln, Validierung, Reducer, Daten-Transformation) liegt in **puren Funktionen** ohne `fetch`, ohne `document` und ohne `localStorage`. Außen herum liegt eine dünne **Shell**, die HTTP-Anfragen absetzt, DOM-Events verdrahtet und Ergebnisse in den Browser-Speicher schreibt. Ergebnis: Du kannst 90 % deiner App ohne Browser-Mocks in 50 Millisekunden testen — und ein Framework-Wechsel berührt deinen Kern nicht!',
              analogy: 'Wie ein präzises Uhrwerk (Pure Core) in einem austauschbaren Gehäuse (Imperative Shell): Ob Wanduhr oder Armbanduhr — das Uhrwerk im Inneren bleibt identisch und einfach prüfbar.',
              takeaway: 'Trenne pure Geschäftslogik strikt von I/O (`fetch`, DOM, Storage, `Date.now()`) und nutze Dependency Injection an den Grenzen.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Beim Muster „Functional Core, Imperative Shell“ liegen `fetch`-Aufrufe und DOM-Manipulationen idealerweise getrennt in der äußeren Shell, während Berechnungen und Validierungen im puren Kern stecken.',
                answer: true,
                why: 'Genau! So bleibt die Geschäftslogik deterministisch, wiederverwendbar und ohne komplexe Mocks testbar.',
              },
            },
            {
              title: 'Systematisches Produktions-Debugging statt blindem Raten',
              text: 'Wenn in Produktion etwas brennt, trennt systematisches Vorgehen Profis von Panik-Patches: (1) **Reproduzieren & Eingrenzen** — Netzwerk-Tab (Statuscode, Payload, CORS), Konsole (Stacktrace) und Performance-Profiler prüfen. (2) **Hypothese formulieren** — *warum* passiert das (z. B. fehlendes `res.ok`, doppelter Klick ohne Lock/Throttle, mutierter State, Memory Leak)? (3) **Minimalen Fix + Regressionstest** schreiben — erst einen Test bauen, der den Bug sicher nachstellt (rot), dann den Fix einspielen (grün), damit genau dieser Bug **nie wieder** zurückkehrt!',
              analogy: 'Ein guter Arzt verschreibt nicht auf Verdacht fünf Medikamente zugleich, sondern stellt erst eine saubere Diagnose (Logs/Profiler) und prüft danach gezielt die Wirkung.',
              takeaway: 'Messen → Hypothese → gezielter Fix → Regressionstest gegen Wiederkehr.',
              pitfall: 'Niemals zwei ungetestete Änderungen gleichzeitig auf Verdacht live schalten — und Fehler niemals mit leeren `catch {}`-Blöcken verschlucken!',
              check: {
                type: 'choice',
                q: 'Was gehört nach der Behebung eines Produktions-Bugs unbedingt in den Code, damit er bei künftigen Änderungen nie wieder unbemerkt auftaucht?',
                options: [
                  'Ein automatisierter Regressionstest, der exakt den fehlerhaften Fall abdeckt',
                  'Ein leerer `catch {}`-Block, der die Fehlermeldung versteckt',
                  'Ein `console.log("hoffentlich gefixt")` im Produktions-Bundle',
                ],
                correct: 0,
                why: 'Ein Regressionstest friert die Erkenntnis dauerhaft ein und schlägt sofort Alarm, falls jemand denselben Fehler Monate später erneut einbaut.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Testpyramide: viele blitzschnelle Unit-Tests als Fundament, wenige teure E2E-Tests an der Spitze.',
              diagram: {
                type: 'pyramid',
                title: 'Die Testpyramide in JS/TS-Projekten',
                levels: [
                  'E2E-Tests (wenige, echter Browser, Kernpfade)',
                  'Integrationstests (Module, API-Grenzen, State)',
                  'Unit-Tests (viele, blitzschnell, Pure Core)',
                ],
              },
            },
            {
              caption: 'Architekturprinzip „Functional Core, Imperative Shell“.',
              diagram: {
                type: 'compare',
                title: 'Functional Core vs. Imperative Shell',
                columns: [
                  { title: 'Functional Core (Innen)', items: ['Pure Funktionen & Reducer', 'Validierung, Preise, Parser', 'Kein fetch, kein DOM, kein Date.now()', '100 % deterministisch & blitzschnell testbar'] },
                  { title: 'Imperative Shell (Außen)', items: ['fetch / AbortController / Retries', 'DOM-Events, Delegation, Render', 'localStorage / IndexedDB', 'Dünne Schicht, delegiert Logik nach innen'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Trenne eine Rabatt-Prüfung sauber nach Functional Core + Dependency Injection und schreibe einen AAA-Unit-Test dafür.',
            code: '// Pure Core (injizierbare Uhrzeit):\nexport function isExpired(expiresAtMs, nowMs = Date.now()) {\n  return nowMs >= expiresAtMs;\n}\n\n// AAA Unit-Test:\nconst expiresAt = 1_700_000_000_000;          // Arrange\nconst expired = isExpired(expiresAt, expiresAt + 1); // Act\nif (expired !== true) throw new Error("Fail");       // Assert',
            steps: [
              'Arrange: Festes Ablaufdatum und künstlichen Zeitstempel (+1 ms) definieren.',
              'Act: `isExpired` mit beiden deterministischen Werten aufrufen.',
              'Assert: Prüfen, dass exakt `true` zurückkommt — unabhängig von der realen Systemuhr!',
            ],
            answer: '0 % Flakiness, klare Trennung und sofort ausführbar.',
          },
          bossIndex: 4,
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jedes Test-Szenario der passenden Ebene der Testpyramide zu.',
              groups: ['Unit-Test', 'Integrationstest', 'E2E-Test'],
              items: [
                { text: 'Prüfen, ob `calculateInvoice` 10 % Rabatt und Rundung korrekt rechnet', group: 0 },
                { text: 'Prüfen, ob `escapeHtml` alle 5 Sonderzeichen sauber entschärft', group: 0 },
                { text: 'Prüfen, ob Formular-Validator, Reducer und gemockter Storage-Adapter zusammenspielen', group: 1 },
                { text: 'Prüfen, ob der API-Client bei simuliertem HTTP 503 genau zweimal retried', group: 1 },
                { text: 'Im echten Browser einloggen, Produkt in den Warenkorb legen und Checkout abschließen', group: 2 },
                { text: 'Im echten Browser prüfen, ob das mobile Menü per Tastatur bedienbar bleibt', group: 2 },
              ],
              hints: ['Reine Einzelfunktion = Unit, Zusammenspiel mehrerer Module = Integration, echter Browser-Durchlauf = E2E.'],
            },
            {
              type: 'spotError',
              prompt: 'Warum ist dieser Unit-Test „flaky“ (fällt manchmal zufällig durch oder hängt vom Internet ab)?',
              steps: [
                'async function testPriceWithTax() {',
                '  const rate = await fetch("https://api.example.com/tax").then((r) => r.json());',
                '  const gross = calcGross(100, rate.mwst);',
                '  assertEqual(gross, 119);',
                '}',
              ],
              errorIndex: 1,
              fixes: [
                'Ein Unit-Test darf keinen echten Live-`fetch` ins Internet machen — der Steuersatz (`0.19`) gehört direkt als Arrange-Wert an `calcGross(100, 0.19)` übergeben (oder als Mock injiziert).',
                '`assertEqual` funktioniert nicht mit der Zahl `119`.',
                'Unit-Tests dürfen niemals `const` verwenden.',
              ],
              correctFix: 0,
              hints: ['Was passiert, wenn die Test-CI offline ist oder sich der Steuersatz auf dem Fremdserver ändert?'],
              explain: 'Unit-Tests testen deine Logik isoliert und deterministisch — niemals über wackelige Live-Netzwerkaufrufe.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              prompt: 'Markiere im folgenden Unit-Test die drei Phasen des AAA-Musters: Arrange, Act und Assert.',
              sourceTitle: 'AAA-Teststruktur erkennen',
              markup:
                'test("addiert Rabatt korrekt", () => {\n  [[const items = [{ price: 20, qty: 2 }]; const coupon = 10;|arrange|Bereitet Eingabedaten und Ausgangszustand vor]]\n  [[const total = calculateInvoice(items, coupon);|act|Führt exakt die zu prüfende Funktion aus]]\n  [[expect(total).toBe(36);|assert|Vergleicht das tatsächliche mit dem erwarteten Ergebnis]]\n});',
              tags: [
                { id: 'arrange', label: 'Arrange (Vorbereiten)' },
                { id: 'act', label: 'Act (Ausführen)' },
                { id: 'assert', label: 'Assert (Prüfen)' },
              ],
              hints: ['Vorbereiten = Arrange, Aufruf = Act, `expect(...).toBe(...)` = Assert.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Pure Rechnungs-Logik (Functional Core) implementieren',
              task: 'Schreibe `calculateInvoice(items, discountPct)`. Jedes Item hat `{ price, qty }`. Summiere alle gültigen Positionen mit `price > 0 && qty > 0`. Klemme `discountPct` sicher in den Bereich `0` bis `50` (`Math.min(50, Math.max(0, discountPct))`). Ziehe den Rabatt ab und runde kaufmännisch auf 2 Nachkommastellen (`Math.round(val * 100) / 100`).',
              starter: 'function calculateInvoice(items, discountPct) {\n  // Dein Code hier\n  return 0;\n}\n',
              tests: [
                { call: 'calculateInvoice([{price:20,qty:2},{price:10,qty:1}], 10)', expected: '45' },
                { call: 'calculateInvoice([{price:19.99,qty:3}], 15)', expected: '50.97' },
                { call: 'calculateInvoice([{price:100,qty:1},{price:-50,qty:2}], 80)', expected: '50' },
                { call: 'calculateInvoice([], 20)', expected: '0' },
              ],
              hints: ['`const pct = Math.min(50, Math.max(0, discountPct));`, dann `subtotal * (1 - pct / 100)` und mit `Math.round(x * 100) / 100` runden.'],
              solution: 'function calculateInvoice(items, discountPct) {\n  let subtotal = 0;\n  for (const it of items) {\n    if (it.price > 0 && it.qty > 0) subtotal += it.price * it.qty;\n  }\n  const pct = Math.min(50, Math.max(0, discountPct));\n  return Math.round(subtotal * (1 - pct / 100) * 100) / 100;\n}',
            },
            {
              type: 'scenario',
              prompt: 'Produktions-Debugging-Finale: Rette den Black-Friday-Checkout! Triff in 4 kritischen Momenten die richtige Diagnose- und Architektur-Entscheidung.',
              start: 'n1',
              meters: [
                { id: 'uptime', label: 'Stabilität', init: 60, min: 0, max: 100, unit: '%' },
                { id: 'trust', label: 'Kundenvertrauen', init: 65, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'n1',
                  text: 'Alarm 19:02 Uhr: Beim Klick auf „Jetzt kaufen“ bleibt der Lade-Spinner bei 503-Antworten ewig stehen, und Nutzer melden `SyntaxError: Unexpected token <` in der Konsole. Was prüfst du zuerst im `checkout()`-Fetch?',
                  choices: [
                    {
                      text: '`if (!res.ok)` ergänzen, `AbortController`-Timeout setzen und `setLoading(false)` in `finally` garantieren.',
                      next: 'n2',
                      score: 2,
                      feedback: 'Volltreffer! `fetch` wirft bei 503 nicht automatisch — erst `res.ok` + `AbortController` + `finally` machen den Checkout fehlertolerant.',
                      effects: { uptime: 15, trust: 10 },
                    },
                    {
                      text: 'Die Fehlermeldung mit einem leeren `catch {}` stummschalten, damit nichts mehr in der Konsole steht.',
                      next: 'n2',
                      score: 0,
                      feedback: 'Gefährlich! Leere `catch`-Blöcke verbergen den Fehler, der Spinner hängt weiter und Nutzer wissen nicht, ob bezahlt wurde.',
                      effects: { uptime: -15, trust: -15 },
                    },
                    {
                      text: 'Im Frontend `mode: "no-cors"` ergänzen.',
                      next: 'n2',
                      score: 0,
                      feedback: 'Das löst weder HTTP 503 noch den JSON-Fehler — im Gegenteil, `no-cors` macht die Antwort komplett unlesbar!',
                      effects: { uptime: -10, trust: -10 },
                    },
                  ],
                },
                {
                  id: 'n2',
                  text: 'Alarm 19:15 Uhr: Hektische Nutzer klicken dreimal schnell auf „Kaufen“ und lösen drei parallele Bestellungen aus — außerdem aktualisiert sich das Warenkorb-Badge nach dem Entfernen eines Artikels nicht mehr, weil `state.items.splice(i, 1)` direkt mutiert. Wie behebst du beides sauber?',
                  choices: [
                    {
                      text: 'Button während laufender Submission sperren (In-Flight-Guard / Throttle + Idempotency-Key) und im Reducer immutabel mit `items.filter(...)` arbeiten.',
                      next: 'n3',
                      score: 2,
                      feedback: 'Perfekt! Keine Doppelbuchungen mehr, und durch die neue Array-Referenz aktualisiert sich die gesamte UI sofort konsistent.',
                      effects: { uptime: 15, trust: 15 },
                    },
                    {
                      text: 'Nach jedem Klick `location.reload()` aufrufen, um die ganze Seite neu zu laden.',
                      next: 'n3',
                      score: 1,
                      feedback: 'Ein harter Reload kaschiert zwar das State-Problem, verliert aber Eingaben und verhindert schnelle Mehrfach-POSTs vor dem Reload nicht zuverlässig.',
                      effects: { uptime: 0, trust: -5 },
                    },
                  ],
                },
                {
                  id: 'n3',
                  text: 'Alarm 19:30 Uhr: Im Support-Ticket meldet ein Sicherheitsforscher, dass ein manipulierter Gutschein-Name `<img src=x onerror=...>` auf der Bestätigungsseite JavaScript ausführt! Wo liegt die Ursache und wie schließt du sie sofort?',
                  choices: [
                    {
                      text: 'Das unsichere `innerHTML` sofort durch `textContent` ersetzen (plus CSP prüfen) und einen Regressionstest für `<script>`/`<img onerror>` ergänzen.',
                      next: 'n4',
                      score: 2,
                      feedback: 'Exzellent! `textContent` schließt die XSS-Lücke vollständig, und der Regressionstest verhindert eine Rückkehr.',
                      effects: { uptime: 10, trust: 10 },
                    },
                    {
                      text: 'Nur das Wort `"<script>"` per `.replace("<script>", "")` entfernen und `innerHTML` behalten.',
                      next: 'n4',
                      score: 0,
                      feedback: 'Unwirksam! `<img onerror=...>` und `<svg onload=...>` umgehen diese simple Blacklist sofort.',
                      effects: { uptime: -10, trust: -15 },
                    },
                  ],
                },
                {
                  id: 'n4',
                  text: 'Nachlese 20:00 Uhr: Der Checkout läuft wieder stabil. Der Team-Lead fragt, wie ihr verhindert, dass solche Bugs vor dem nächsten Release wieder durchrutschen. Was schlägst du vor?',
                  choices: [
                    {
                      text: 'TypeScript ohne `any` aktivieren, Fachlogik im Pure Core mit AAA-Unit-Tests abdecken und einen kritischen E2E-Checkout-Flow in die CI hängen.',
                      score: 2,
                      feedback: 'Meisterhaft! Typ-Sicherheit + schnelle Unit-Tests + ein kritischer E2E-Checkout-Test fangen 95 % aller Produktionsfehler vor dem Deploy ab.',
                      effects: { uptime: 10, trust: 10 },
                    },
                    {
                      text: 'Alle Unit-Tests abschaffen und vor jedem Release 5 Minuten manuell klicken.',
                      score: 0,
                      feedback: 'Manuelles Klicken übersieht Randfälle wie 503-Antworten, XSS-Payloads oder Race Conditions zuverlässig.',
                      effects: { uptime: -10, trust: -10 },
                    },
                  ],
                },
              ],
              hints: ['Denk an alle drei Stufen: `res.ok` + `finally`, Immutability + In-Flight-Guard, `textContent` gegen XSS und Testpyramide + TS!'],
              explain: 'Produktionsreife Web-Apps verbinden fehlertolerantes Async-Handling, immutablen State, XSS-Schutz und automatisierte Regressionstests.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sjs-st6-test', now, {
      kind: 'java',
      topic: 'Stufentest 6: TypeScript, Sicherheit, Performance & Testing',
      intro: 'Die 5 abschließenden Prüfungsaufgaben zu TypeScript, Web-Security, Performance und sauberem Testing.',
      labs: [],
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jeden Fachbegriff der passenden Disziplin zu.',
          groups: ['TypeScript', 'Web-Sicherheit & Performance', 'Testing & Architektur'],
          items: [
            { text: '`Partial<User>` & `Omit<User, "id">`', group: 0 },
            { text: 'Type Narrowing über `typeof` & `Array.isArray`', group: 0 },
            { text: 'CORS-Header `Access-Control-Allow-Origin`', group: 1 },
            { text: 'Code-Splitting mit dynamischem `import()` für besseren LCP/INP', group: 1 },
            { text: 'AAA-Muster (Arrange – Act – Assert)', group: 2 },
            { text: 'Functional Core, Imperative Shell + Dependency Injection', group: 2 },
          ],
          hints: ['Trenne Typensystem (TS), Laufzeit-Schutz/Speed (Security/Perf) und Code-Qualität (Testing/Architektur).'],
        },
        {
          type: 'spotError',
          prompt: 'Welche Zeile hebelt in diesem TypeScript-Code die gesamte Typsicherheit aus?',
          steps: [
            'interface Order { id: number; total: number }',
            'function parseOrder(raw: unknown): Order {',
            '  return raw as any;',
            '}',
          ],
          errorIndex: 2,
          fixes: [
            '`raw as any` schaltet alle Prüfungen ab — stattdessen muss `raw` per Laufzeit-Narrowing (`typeof`, `in`, Zahlenprüfung) validiert werden.',
            '`unknown` darf nicht als Parameter-Typ verwendet werden.',
            '`interface Order` benötigt ein Semikolon hinter jeder Zeile.',
          ],
          correctFix: 0,
          hints: ['Welcher Cast umgeht die bewusste Sicherheit von `unknown`?'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze den Utility Type für optionale Patch-Felder und das Cookie-Attribut gegen CSRF.',
          text: 'type UserUpdate = {{1}}<User>;\n// Server-Header gegen CSRF:\n// Set-Cookie: sid=abc; HttpOnly; Secure; {{2}}=Lax',
          gaps: [['Partial'], ['SameSite']],
          distractors: ['Record', 'CORS'],
          hints: ['Alle Felder optional = `Partial`; CSRF-Cookie-Schutz = `SameSite`.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu TypeScript, Memory Leaks und Testing stimmen?',
          options: [
            'TypeScript-Typen werden beim Kompilieren entfernt (Type Erasure) und ersetzen keine Laufzeit-Prüfung externer API-Daten.',
            'Nicht bereinigte `setInterval`-Timer oder `window`-Listener verursachen Memory Leaks.',
            'Dependency Injection (z. B. `nowMs = Date.now()`) macht zeitabhängige Funktionen deterministisch testbar.',
            'CORS lässt sich durch `fetch(url, { mode: "no-cors" })` für JSON-APIs einfach umgehen.',
          ],
          correct: [0, 1, 2],
          hints: ['Aussage 4 ist der klassische CORS-Mythos!'],
        },
        {
          type: 'code',
          lang: 'javascript',
          title: 'Mini-Test-Runner (AAA-Auswertung) schreiben',
          task: 'Schreibe `runAssertions(cases)`. `cases` ist ein Array von `{ name, actual, expected }`. Vergleiche `actual === expected` und gib `{ passed, failed, failedNames }` zurück (`passed`: Anzahl bestandener Tests, `failed`: Anzahl fehlgeschlagener Tests, `failedNames`: Array der `name`-Strings aller fehlgeschlagenen Tests in Originalreihenfolge).',
          starter: 'function runAssertions(cases) {\n  // Dein Code hier\n  return { passed: 0, failed: 0, failedNames: [] };\n}\n',
          tests: [
            {
              call: 'runAssertions([{name:"sum",actual:5,expected:5},{name:"tax",actual:118,expected:119},{name:"empty",actual:0,expected:0}])',
              expected: '{"passed":2,"failed":1,"failedNames":["tax"]}',
            },
            {
              call: 'runAssertions([{name:"a",actual:"ok",expected:"ok"}])',
              expected: '{"passed":1,"failed":0,"failedNames":[]}',
            },
            {
              call: 'runAssertions([])',
              expected: '{"passed":0,"failed":0,"failedNames":[]}',
            },
          ],
          hints: ['Durchlaufe `cases`: bei `c.actual === c.expected` zähle `passed++`, sonst `failed++` und `failedNames.push(c.name)`.'],
          solution: 'function runAssertions(cases) {\n  let passed = 0;\n  let failed = 0;\n  const failedNames = [];\n  for (const c of cases) {\n    if (c.actual === c.expected) passed++;\n    else {\n      failed++;\n      failedNames.push(c.name);\n    }\n  }\n  return { passed, failed, failedNames };\n}',
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 6: Typ-sichere & getestete Checkout-Core-Bibliothek',
      brief: 'Entwirf das typ-sichere TypeScript-Modul für ein Warenkorb-Feature nach dem Muster „Functional Core, Imperative Shell“: inklusive Typen (`Product`, `PublicProduct`, `CartPatch`), URL-Sanitizer gegen XSS, purem `calculateTotal` mit injizierbarem Datum für Wochenend-Rabatt und 3 AAA-Unit-Tests.',
      steps: [
        'Definiere `interface Product` sowie abgeleitete Utility Types `PublicProduct = Omit<Product, "costPrice">` und `ProductPatch = Partial<Omit<Product, "id">>`.',
        'Schreibe einen generischen Typ `type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string }` samt Laufzeit-Type-Guard für externe API-Daten.',
        'Implementiere `calculateTotal(items, date = new Date())` als pure Funktion (10 % Wochenend-Rabatt am Samstag/Sonntag) plus `sanitizeProductUrl(url)` gegen `javascript:`-XSS.',
        'Schreibe mindestens 3 deterministische AAA-Unit-Tests (Werktag, Wochenende, XSS-URL-Abwehr).',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Saubere TypeScript-Typen mit Discriminated Union, Generic <T> und Utility Types (Omit/Partial)', points: 3 },
        { criterion: 'Sicherer XSS-URL-Schutz ohne any-Abkürzungen', points: 2 },
        { criterion: 'Pure Geschäftslogik mit Dependency Injection (date-Parameter)', points: 3 },
        { criterion: 'Mindestens 3 klare, deterministische AAA-Unit-Tests inkl. Randfall', points: 2 },
      ],
      starter: '// 1. Typen & Utility Types\ninterface Product { id: number; title: string; price: number; url: string; costPrice: number; }\n// TODO: PublicProduct, ProductPatch, ApiResult<T>\n\n// 2. Pure Core (calculateTotal mit date-Injection & sanitizeProductUrl)\n\n// 3. 3 AAA-Unit-Tests\n',
      solution:
        'interface Product {\n  id: number;\n  title: string;\n  price: number;\n  url: string;\n  costPrice: number;\n}\n\ntype PublicProduct = Omit<Product, "costPrice">;\ntype ProductPatch = Partial<Omit<Product, "id">>;\ntype ApiResult<T> =\n  | { ok: true; data: T }\n  | { ok: false; error: string };\n\nfunction sanitizeProductUrl(url: string): string {\n  const u = url.trim();\n  return (u.startsWith("/") && !u.startsWith("//")) || /^https?:\\/\\//i.test(u) ? u : "#";\n}\n\nfunction calculateTotal(items: { price: number; qty: number }[], now: Date = new Date()): number {\n  const sub = items.reduce((s, i) => (i.price > 0 && i.qty > 0 ? s + i.price * i.qty : s), 0);\n  const day = now.getDay();\n  const factor = day === 0 || day === 6 ? 0.9 : 1;\n  return Math.round(sub * factor * 100) / 100;\n}\n\n// AAA-Unit-Tests:\n// 1. Werktag (Montag) -> voller Preis:\nconst mon = new Date("2026-01-05T12:00:00Z"); // Arrange\nconst t1 = calculateTotal([{ price: 50, qty: 2 }], mon); // Act\nif (t1 !== 100) throw new Error("Werktag fehlgeschlagen"); // Assert\n\n// 2. Wochenende (Samstag) -> 10 % Rabatt:\nconst sat = new Date("2026-01-03T12:00:00Z");\nconst t2 = calculateTotal([{ price: 50, qty: 2 }], sat);\nif (t2 !== 90) throw new Error("Wochenende fehlgeschlagen");\n\n// 3. XSS-URL blockieren:\nconst bad = sanitizeProductUrl("javascript:alert(1)");\nif (bad !== "#") throw new Error("XSS-URL nicht blockiert");',
    },
  };

  return [s4, s5, s6];
}
