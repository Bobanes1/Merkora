import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeSet } from './common';

export function buildVsCodeGitSkill(now: number): Skill {
  const s1: Stage = {
    id: 'sv-st1',
    name: 'Stufe 1: VS Code Workbench & Tempo',
    goal: 'Oberfläche, Command Palette, Breakpoints und integriertes Terminal sicher beherrschen.',
    sheet: `# VS Code Stufe 1 – Spickzettel

- **Activity Bar (ganz links):** schaltet Explorer (\`Strg+Shift+E\`), Suche, Source Control (Git) & Extensions um
- **Command Palette:** \`Strg+Shift+P\` (macOS: \`⌘+Shift+P\`) – findet JEDEN Befehl ohne Menüsuche
- **Integriertes Terminal:** \`Strg+\`\` (oder \`Strg+J\`) öffnet/schließt die Shell direkt im Fenster
- **Debugger:** Klick links neben die Zeilennummer setzt einen roten Breakpoint (\`F9\`)`,
    lessons: [
      {
        id: 'sv-l1',
        title: 'Die VS Code Oberfläche meistern',
        goal: 'Alle sechs Arbeitsbereiche von VS Code erkennen und gezielt ansteuern.',
        set: makeSet('sv-l1-set', now, {
          kind: 'software',
          topic: 'VS Code Workbench & Panels',
          intro: 'VS Code teilt sich in wenige klare Bereiche: Navigation links, Code in der Mitte, Shell unten.',
          style: 'classic',
          commands: [
            { cmd: 'Explorer ein-/ausblenden', shortcut: 'Ctrl+B', where: 'Ansicht → Explorer', desc: 'Schafft blitzschnell Platz für den Code-Editor.' },
            { cmd: 'Integriertes Terminal', shortcut: 'Ctrl+J', where: 'Ansicht → Terminal', desc: 'Blendet den unteren Bereich mit Terminal & Problemen ein/aus.' },
          ],
          figures: [
            {
              caption: 'Klicke auf die Bereiche der VS Code Workbench oder starte den Rundgang.',
              diagram: {
                type: 'preset',
                preset: 'vscode-ui',
                title: 'VS Code Workbench',
                highlight: 'explorer',
              },
            },
          ],
          bites: [
            {
              title: 'Sechs feste Zonen im Fenster',
              text: 'Ganz links sitzt die schmale **Activity Bar** (Explorer, Suche, Git, Extensions). Daneben liegt der **Explorer** für Ordner & Dateien. In der Mitte arbeitest du im **Editor**, darunter öffnest du das **integrierte Terminal**, und ganz unten zeigt die **Statusleiste** auf einen Blick deinen aktiven Git-Branch, Fehler/Warnungen und die Cursorzeile.',
              takeaway: 'Activity Bar wählt die Ansicht, Explorer zeigt Dateien, Editor bearbeitet Code, Terminal führt Befehle aus und die Statusleiste ganz unten zeigt Git-Branch & Warnungen.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wo findest du den aktuellen Git-Branch und Warnungen auf einen Blick?',
                options: ['In der Statusleiste ganz unten', 'In der Activity Bar', 'Im Editor-Tab'],
                correct: 0,
                why: 'Die Statusleiste ganz unten zeigt Branch, Fehlerzahl, Zeile/Spalte und Dateikodierung.',
              },
            },
            {
              title: 'Breakpoint-Gutter, Sidebar-Kürzel & Command Palette',
              text: 'Links neben den Zeilennummern im Editor liegt der Klick-Rand (Gutter): Ein Klick setzt dort einen roten **Breakpoint** für den Debugger. Mit `Strg+B` blendest du die linke Seitenleiste (Explorer) blitzschnell ein oder aus, mit `Strg+J` öffnest du das Terminal unten. Oben in der Mitte sitzt die **Command Palette** (`Strg+Shift+P`), über die du jeden Befehl per Tastatur startest.',
              pitfall: 'Viele suchen ewig in Menüs – dabei findet `Strg+Shift+P` plus 2–3 Buchstaben jeden Befehl sofort.',
              takeaway: 'Klick links neben die Zeilennummer = Breakpoint; `Strg+B` = Sidebar ein/aus; `Strg+J` = Terminal; `Strg+Shift+P` = Alle Befehle.',
              check: {
                type: 'gap',
                prompt: 'Mit ___ + B blendest du die linke Seitenleiste blitzschnell ein oder aus.',
                answer: ['Strg', 'Ctrl'],
                options: ['Strg', 'Alt', 'Tab'],
                why: 'Strg+B (macOS: ⌘+B) versteckt die Sidebar für maximale Editorbreite.',
              },
            },
          ],
          example: {
            problem: 'Schnell eine Datei bearbeiten, Platz schaffen und Tests im integrierten Terminal starten',
            steps: [
              'Im Explorer (`app.ts`) die gewünschte Datei öffnen',
              'Mit `Strg+B` den Explorer ausblenden, um volle Editorbreite zu haben',
              'Mit `Strg+J` unten das integrierte Terminal öffnen und `npm test` ausführen',
            ],
            answer: 'Code bleibt im Blick und Terminalausgaben stehen direkt darunter.',
          },
          tasks: [
            {
              type: 'hotspot',
              prompt: 'Wo setzt du beim Debuggen in VS Code einen roten Breakpoint neben den Zeilennummern?',
              diagram: { type: 'preset', preset: 'vscode-ui', title: 'VS Code Workbench' },
              targetId: 'editor',
              hints: ['Schau in den Hauptbereich in der Mitte, in dem `app.ts` geöffnet ist.'],
              explain: 'Im Editor-Bereich (links neben den Zeilennummern im Gutter) setzt ein Klick den Breakpoint.',
            },
            {
              type: 'hotspot',
              prompt: 'Klicke auf die Leiste ganz links, mit der du zwischen Explorer, Suche und Git umschaltest.',
              diagram: { type: 'preset', preset: 'vscode-ui', title: 'VS Code Workbench' },
              targetId: 'activity',
              hints: ['Die schmale Icon-Leiste am äußersten linken Rand.'],
              explain: 'Die Activity Bar schaltet die linke Seitenleiste um (Explorer, Suche, Source Control, Extensions).',
            },
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Blende die linke Seitenleiste (Explorer) per Tastenkürzel aus.',
              keys: ['Ctrl', 'B'],
              macKeys: ['Cmd', 'B'],
              context: 'VS Code',
              hints: ['Denk an englisch „Toggle Side Bar Visibility“: B wie Bar.'],
              explain: 'Strg+B (macOS: ⌘+B) schaltet den Explorer sofort ein und aus.',
            },
            {
              type: 'order',
              prompt: 'Bringe den Einstiegs-Workflow in VS Code in eine sinnvolle Reihenfolge.',
              items: [
                'Projektordner im Explorer öffnen',
                'Datei im Editor bearbeiten',
                'Integriertes Terminal unten öffnen',
                'Branch in der Statusleiste prüfen',
              ],
              hints: ['Erst Datei wählen, dann ändern, testen, Status checken.'],
              explain: 'Von der Dateiwahl im Explorer über Bearbeitung und Terminal-Test bis zur Branch-Kontrolle.',
            },
          ],
        }),
      },
      {
        id: 'sv-l2',
        title: 'Command Palette & Mini-Debugger',
        goal: 'Befehle über die Command Palette auslösen und Breakpoints zum Fehlersuchen nutzen.',
        set: makeSet('sv-l2-set', now, {
          kind: 'software',
          topic: 'Command Palette & Debugging in VS Code',
          intro: 'Die Command Palette ersetzt langes Klicken, und Breakpoints halten deinen Code an exakten Stellen an.',
          style: 'classic',
          commands: [
            { cmd: 'Command Palette öffnen', shortcut: 'Ctrl+Shift+P', where: 'Ansicht → Befehlspalette', desc: 'Alle VS-Code-Befehle sofort suchen und starten' },
            { cmd: 'Dokument formatieren', shortcut: 'Shift+Alt+F', where: 'Command Palette: Format Document', desc: 'Rückt Code sauber ein' },
            { cmd: 'Breakpoint umschalten', shortcut: 'F9', where: 'Editor-Gutter links', desc: 'Pausiert den Debugger genau in dieser Zeile' },
          ],
          bites: [
            {
              title: 'Ein Kürzel für hunderte Funktionen',
              text: 'Statt verschachtelte Menüs auswendig zu lernen, öffnest du mit `Strg+Shift+P` die **Command Palette** (erkennbar am `>` ganz links für Befehle – ohne `>` suchst du mit `Strg+P` nur Dateien). Tippst du `format`, schlägt VS Code sofort **`Format Document`** vor; `wrap` schaltet Zeilenumbruch um (`Toggle Word Wrap`).',
              takeaway: '`Strg+Shift+P` (mit `>`) + Stichwort findet jeden Befehl; `Strg+P` (ohne `>`) sucht Dateien.',
              check: {
                type: 'reveal',
                q: 'Woran erkennst du, dass die Command Palette im Befehlsmodus statt in der Dateisuche ist?',
                answer: 'Am `>` ganz links im Eingabefeld (ohne `>` suchst du Dateien über Strg+P).',
                why: 'Strg+P öffnet Dateien; Strg+Shift+P setzt automatisch das `>` für Befehle voran.',
              },
            },
            {
              title: 'Debuggen statt console.log-Raten',
              text: 'Statt überall `console.log` einzufügen, setzt du im Editor links einen **Breakpoint** (`F9`). Der Debugger stoppt genau vor dieser Zeile und zeigt im Variablen-Inspektor alle aktuellen Werte – und mit **Step Over** gehst du Zeile für Zeile weiter.',
              takeaway: 'Breakpoints zeigen dir jeden Variablenwert live, ohne den Code umzuschreiben.',
            },
          ],
          example: {
            problem: 'Summe in einer Schleife prüfen, wenn `i` den Wert 2 hat',
            steps: [
              'Klicke links neben Zeile 3 (`sum = sum + i`), um dort einen Breakpoint zu setzen',
              'Klicke auf **Bis Breakpoint**, bis der Debugger bei Zeile 3 hält',
              'Lies im Debugger-Inspektor den aktuellen Wert von `sum` ab',
            ],
            answer: 'Du erkennst Rechenfehler genau in dem Schritt, in dem sie entstehen.',
          },
          program: {
            lang: 'javascript',
            code: 'let sum = 0;\nfor (let i = 1; i <= 3; i++) {\n  sum = sum + i;\n}\nconsole.log(sum);',
            output: '6',
            trace: [
              { line: 1, vars: { sum: '0' }, note: 'sum startet bei 0.' },
              { line: 3, vars: { i: '1', sum: '1' }, note: 'Erster Durchlauf: 0 + 1 = 1.' },
              { line: 3, vars: { i: '2', sum: '3' }, note: 'Zweiter Durchlauf: 1 + 2 = 3.' },
              { line: 3, vars: { i: '3', sum: '6' }, note: 'Dritter Durchlauf: 3 + 3 = 6.' },
              { line: 5, vars: { sum: '6' }, note: 'Endsumme 6 wird ausgegeben.' },
            ],
          },
          tasks: [
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Öffne die Command Palette in VS Code per Tastenkürzel.',
              keys: ['Ctrl', 'Shift', 'P'],
              macKeys: ['Cmd', 'Shift', 'P'],
              context: 'VS Code',
              hints: ['P wie Palette, kombiniert mit Strg und Shift.'],
              explain: 'Strg+Shift+P (macOS: ⌘+Shift+P) öffnet die Command Palette mit dem `>`-Prompt.',
            },
            {
              type: 'shortcut',
              mode: 'palette',
              prompt: 'Rücke eine unordentlich formatierte Datei über die Command Palette automatisch ein.',
              command: 'Format Document',
              paletteOptions: ['Format Document', 'Toggle Word Wrap', 'Open User Settings', 'Reload Window'],
              context: 'VS Code',
              hints: ['Der englische Befehl enthält „Format“.'],
              explain: 'Format Document formatiert die aktuelle Datei nach den Projektrichtlinien.',
            },
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Setze oder entferne einen Breakpoint auf der aktuellen Codezeile.',
              keys: ['F9'],
              context: 'VS Code Debugger',
              hints: ['Eine Funktionstaste zwischen F5 und F10.'],
              explain: 'F9 schaltet in VS Code (wie in vielen IDEs) den Breakpoint in der aktuellen Zeile um.',
            },
            {
              type: 'spotError',
              prompt: 'Lukas möchte im Befehl „Format Document“ aufrufen, aber es klappt nicht. Wo liegt der Fehler?',
              steps: [
                'Er drückt Strg+P und tippt „Format Document“ ohne führendes „>“.',
                'VS Code findet keine Datei namens „Format Document“.',
                'Er hätte Strg+Shift+P drücken (oder ein „>“ voranstellen) müssen.',
              ],
              errorIndex: 0,
              fixes: [
                'Strg+P ohne „>“ sucht nur Dateien – für Befehle braucht man Strg+Shift+P (mit „>“).',
                'Man muss VS Code erst neu starten.',
                'Format Document funktioniert nur im Terminal.',
              ],
              correctFix: 0,
              hints: ['Unterschied zwischen Strg+P und Strg+Shift+P beachten!'],
              explain: 'Nur mit `>` (direkt über Strg+Shift+P) befindet sich die Leiste im Befehlsmodus.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sv-st1-test', now, {
      kind: 'software',
      topic: 'Stufentest: VS Code Workbench',
      intro: 'Zeig, dass du Oberfläche, Shortcuts und Command Palette sicher nutzt.',
      tasks: [
        {
          type: 'hotspot',
          prompt: 'Klicke auf den Bereich, in dem Git-Status und Build-Befehle direkt in VS Code laufen.',
          diagram: { type: 'preset', preset: 'vscode-ui' },
          targetId: 'terminal',
          hints: ['Im unteren Drittel des Fensters.'],
          explain: 'Im integrierten Terminal führst du git, npm oder Python direkt aus.',
        },
        {
          type: 'shortcut',
          mode: 'keys',
          prompt: 'Welches Tastenkürzel öffnet die Command Palette?',
          keys: ['Ctrl', 'Shift', 'P'],
          macKeys: ['Cmd', 'Shift', 'P'],
          hints: ['Strg + Shift + P'],
          explain: 'Strg+Shift+P (⌘+Shift+P) öffnet jeden Befehl in VS Code.',
        },
        {
          type: 'shortcut',
          mode: 'palette',
          prompt: 'Lass lange Codezeilen im Editor optisch umbrechen, damit du nicht seitlich scrollen musst.',
          command: 'Toggle Word Wrap',
          paletteOptions: ['Toggle Word Wrap', 'Format Document', 'Close All Editors'],
          hints: ['„Word Wrap“ steht für Zeilenumbruch.'],
          explain: 'Toggle Word Wrap bricht lange Zeilen nur visuell um, ohne die Datei zu verändern.',
        },
        {
          type: 'hotspot',
          prompt: 'Wo erscheint in VS Code der Dateibaum deines Projekts?',
          diagram: { type: 'preset', preset: 'vscode-ui' },
          targetId: 'explorer',
          hints: ['Das breitere linke Panel neben der Activity Bar.'],
          explain: 'Der Explorer verwaltet Ordner und Dateien des Workspace.',
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'sv-st2',
    name: 'Stufe 2: Git-Workflows im Terminal',
    goal: 'Repository anlegen, Änderungen stagen, committen und sauber auf Branches arbeiten.',
    sheet: `# Git im Terminal – Spickzettel

- **\`git init\`**: neues lokales Git-Repository im aktuellen Ordner starten
- **\`git status\`**: zeigt aktiven Branch, geänderte & vorgemerkte (staged) Dateien
- **\`git add <datei>\`** / **\`git add .\`**: merkt Änderungen für den nächsten Commit vor
- **\`git commit -m "Nachricht"\`**: speichert einen dauerhaften Snapshot im Verlauf
- **\`git switch -c <branch>\`**: erstellt einen neuen Branch und wechselt sofort dorthin`,
    lessons: [
      {
        id: 'sv-l3',
        title: 'Repository starten & erster Commit',
        goal: 'Mit git init, git status, git add und git commit Änderungen sauber speichern.',
        set: makeSet('sv-l3-set', now, {
          kind: 'software',
          topic: 'Git Basis-Workflow im Terminal',
          intro: 'Ein Commit entsteht in zwei klaren Schritten: erst vormerken (add), dann sichern (commit).',
          style: 'classic',
          commands: [
            { cmd: 'git init', where: 'Terminal', desc: 'Initialisiert ein neues Repository (.git Ordner)' },
            { cmd: 'git add .', where: 'Terminal', desc: 'Legt alle geänderten Dateien in die Staging Area' },
            { cmd: 'git commit -m "…"', where: 'Terminal', desc: 'Erstellt einen Snapshot mit Beschreibung' },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Git-Spielwiese',
              cwd: '/home/learner/projekt',
              files: { 'README.md': '# Mein Projekt\n', 'app.ts': 'console.log("Hallo");\n' },
              starter: 'git status',
              ask: 'Probiere hier erst `git init` und danach `git status` aus.',
            },
          ],
          bites: [
            {
              title: 'Working Tree → Staging Area → Commit',
              text: 'Mit `git init` wird aus einem normalen Ordner ein Repository. Bevor `git commit -m "Nachricht"` einen Speicherpunkt anlegt, wählst du mit `git add datei` (oder `git add .`) bewusst aus, was genau in diesen Commit gehört.',
              analogy: 'Wie ein Umzugskarton: Mit `git add` packst du gezielt Gegenstände in die Kiste (Staging), mit `git commit` klebst du das Paket zu und beschriftest es.',
              takeaway: 'Immer zuerst `git add …`, dann `git commit -m "…"`.',
              labIndex: 0,
            },
            {
              title: 'Mit `git status` nie blind arbeiten',
              text: '`git status` sagt dir jederzeit, auf welchem Branch du stehst und welche Dateien noch untracked oder schon staged sind.',
              takeaway: 'Wenn du unsicher bist: erst `git status` eintippen.',
            },
          ],
          example: {
            problem: 'README.md in einem neuen Repository committen',
            steps: [
              '`git init` legt das Repository im Projektordner an',
              '`git add README.md` legt die Datei in die Staging Area',
              '`git commit -m "docs: readme"` speichert den ersten Commit',
            ],
            answer: 'Der Commit erscheint in `git log`.',
          },
          tasks: [
            {
              type: 'order',
              prompt: 'Bringe die Befehle für deinen allerersten Commit in die richtige Reihenfolge.',
              items: ['git init', 'git add .', 'git commit -m "init"'],
              hints: ['Erst Repository erstellen, dann vormerken, dann sichern.'],
              explain: 'Ohne `git init` gibt es kein Repo; ohne `git add` bleibt der Commit leer.',
            },
            {
              type: 'terminal',
              prompt: 'Initialisiere das Git-Repo in `/home/learner/repo`, stage `app.ts` und erstelle einen ersten Commit.',
              cwd: '/home/learner/repo',
              files: { 'app.ts': 'export const v = 1;\n' },
              checks: [
                { kind: 'dirExists', path: '.git', label: 'Repository initialisiert (git init)' },
                { kind: 'commandRan', pattern: 'git add', label: 'Datei gestaged (git add)' },
                { kind: 'commandRan', pattern: 'git commit', label: 'Commit erstellt (git commit)' },
              ],
              solution: 'git init && git add app.ts && git commit -m "init"',
              hints: ['Tippe nacheinander: git init, dann git add app.ts, dann git commit -m "init".'],
              explain: 'Nach init → add → commit ist `app.ts` dauerhaft in Git gesichert.',
            },
            {
              type: 'spotError',
              prompt: 'Warum schlägt dieser Workflow fehl?',
              steps: [
                'git init',
                'git commit -m "erste version"',
                'git status',
              ],
              errorIndex: 1,
              fixes: [
                'Es fehlt `git add …` vor dem Commit – es ist noch nichts zum Committen vorgemerkt.',
                'git init muss ganz am Ende stehen.',
                'Die Commit-Nachricht muss mindestens 20 Zeichen lang sein.',
              ],
              correctFix: 0,
              hints: ['Wurde schon etwas in den „Umzugskarton“ gepackt?'],
              explain: '`git commit` speichert nur Änderungen, die vorher mit `git add` gestaged wurden.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den Merksatz zur Staging Area.',
              text: 'Mit {{1}} prüfst du den aktuellen Zustand, und mit {{2}} legst du eine Datei in die Staging Area.',
              gaps: [['git status'], ['git add']],
              distractors: ['git log', 'git branch'],
              hints: ['Status-Abfrage und Hinzufügen.'],
              explain: '`git status` zeigt den Stand, `git add` legt Dateien für den nächsten Commit bereit.',
            },
          ],
        }),
      },
      {
        id: 'sv-l4',
        title: 'Branches nutzen & sauber wechseln',
        goal: 'Mit git branch und git switch -c parallel an Features arbeiten, ohne main zu gefährden.',
        set: makeSet('sv-l4-set', now, {
          kind: 'software',
          topic: 'Git Branching im Team',
          intro: 'Branches trennen neue Features sicher vom stabilen Hauptzweig (`main`).',
          style: 'sprint',
          commands: [
            { cmd: 'git switch -c feature/login', where: 'Terminal', desc: 'Erstellt einen neuen Branch und wechselt sofort darauf' },
            { cmd: 'git branch', where: 'Terminal', desc: 'Listet alle lokalen Branches mit `*` beim aktiven' },
          ],
          figures: [
            {
              caption: 'Branches teilen Entwicklungsstränge sauber voneinander.',
              diagram: { type: 'preset', preset: 'git_branching', title: 'Git Branching' },
            },
          ],
          bites: [
            {
              title: 'Warum nicht alles direkt auf `main`?',
              text: 'Der Branch `main` soll immer lauffähig bleiben. Für ein neues Feature legst du deshalb mit `git switch -c feature/name` (oder klassisch `git checkout -b feature/name`) eine eigene Arbeitslinie an.',
              takeaway: '`git switch -c <name>` erstellt den Branch und wechselt in einem Zug.',
              figure: 0,
            },
            {
              title: 'Wo bin ich gerade?',
              text: 'Der Befehl `git branch` (ohne Namen) zeigt alle Branches und markiert den aktiven mit `*`. In VS Code siehst du ihn außerdem dauerhaft unten links in der Statusleiste.',
              takeaway: 'Ein Blick in die Statusleiste oder `git branch` verhindert Commits auf dem falschen Zweig.',
            },
          ],
          example: {
            problem: 'Auf einem frischen Feature-Branch arbeiten',
            steps: [
              'Mit `git switch -c feat/header` neuen Branch anlegen und darauf wechseln',
              'In der Statusleiste bzw. per `git branch` prüfen, dass `* feat/header` aktiv ist',
              'Änderungen per `git add .` und `git commit -m "header"` auf diesem Branch sichern',
            ],
            answer: '`main` bleibt sauber, bis das Feature fertig ist.',
          },
          tasks: [
            {
              type: 'terminal',
              prompt: 'Erstelle in `/home/learner/app` den neuen Branch `feat/suche` und wechsle sofort dorthin.',
              cwd: '/home/learner/app',
              files: { '.git/HEAD': 'main', 'index.ts': 'console.log(1);\n' },
              checks: [
                { kind: 'outputContains', text: 'feat/suche', label: 'Branch feat/suche erstellt & gewechselt' },
              ],
              solution: 'git switch -c feat/suche',
              hints: ['Nutze `git switch -c feat/suche` (oder `git checkout -b feat/suche`).'],
              explain: 'Mit `-c` (create) bzw. `-b` legt Git den Branch an und aktiviert ihn direkt.',
            },
            {
              type: 'hotspot',
              prompt: 'Wo siehst du in VS Code beim Arbeiten jederzeit ohne Terminalbefehl, auf welchem Branch (`main*`) du bist?',
              diagram: { type: 'preset', preset: 'vscode-ui' },
              targetId: 'status',
              hints: ['Ganz unten am Fensterrand.'],
              explain: 'Unten links in der Statusleiste steht permanent der aktive Git-Branch.',
            },
            {
              type: 'multi',
              prompt: 'Welche beiden Befehle erstellen einen neuen Branch `bugfix` UND wechseln direkt dorthin?',
              options: [
                'git switch -c bugfix',
                'git checkout -b bugfix',
                'git branch bugfix',
                'git status bugfix',
              ],
              correct: [0, 1],
              hints: ['`git branch bugfix` legt ihn nur an, wechselt aber nicht automatisch!'],
              explain: '`git switch -c` und `git checkout -b` erstellen und wechseln in einem Schritt.',
            },
            {
              type: 'scenario',
              prompt: 'Du sollst kurz vor Abgabe noch ein riskantes Experiment testen. Wie gehst du in VS Code + Git vor?',
              start: 's0',
              nodes: [
                {
                  id: 's0',
                  text: 'Dein Team-Repo liegt stabil auf `main`. Was machst du vor der ersten Änderung?',
                  choices: [
                    { text: 'Neuen Branch mit `git switch -c test/experiment` anlegen', next: 's1', score: 2, feedback: 'Genau richtig – `main` bleibt jederzeit geschützt!' },
                    { text: 'Direkt auf `main` alles umbauen', next: 's1', score: 0, feedback: 'Riskant: Kaputte Experimente auf `main` blockieren den Rest des Teams.' },
                  ],
                },
                {
                  id: 's1',
                  text: 'Du hast eine kleine Verbesserung fertig und willst nur diese eine Datei `fix.ts` speichern. Nächster Schritt?',
                  choices: [
                    { text: '`git add fix.ts` und danach `git commit -m "fix"`', next: 'end', score: 2, feedback: 'Sauber und gezielt gestaged!' },
                    { text: 'Nur `git commit -m "fix"` ohne `git add`', next: 'end', score: 0, feedback: 'Ohne `git add` weiß Git nicht, welche Änderungen in den Commit sollen.' },
                  ],
                },
                { id: 'end', text: 'Sauberer Workflow! Dein Branch-Stand ist sicher gespeichert.', choices: [] },
              ],
              hints: ['Schütze `main` immer durch einen eigenen Branch.'],
              explain: 'Eigener Branch + gezieltes `git add` + klarer Commit hält das Projekt jederzeit rückrollbar.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sv-st2-test', now, {
      kind: 'software',
      topic: 'Stufentest: Git & Terminal-Workflow',
      intro: 'Zeig, dass du Repo-Start, Staging, Commits und Branch-Wechsel beherrschst.',
      tasks: [
        {
          type: 'order',
          prompt: 'Ordne den typischen Feature-Ablauf mit Git.',
          items: [
            'git switch -c feat/darkmode',
            'Datei im Editor ändern',
            'git add .',
            'git commit -m "darkmode"',
          ],
          hints: ['Erst Branch wechseln, dann ändern, stagen, committen.'],
          explain: 'Erst auf den Feature-Branch wechseln, danach ändern, vormerken und committen.',
        },
        {
          type: 'terminal',
          prompt: 'Lege im Ordner `/home/learner/web` per Terminal den Ordner `src` an.',
          cwd: '/home/learner/web',
          files: { 'README.md': '# Web\n' },
          checks: [{ kind: 'dirExists', path: 'src', label: 'Ordner src erstellt' }],
          solution: 'mkdir src',
          hints: ['Nutze den Linux-Befehl `mkdir`.'],
          explain: '`mkdir src` erstellt das neue Verzeichnis direkt im aktuellen Arbeitsordner.',
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die fehlenden Git-Befehle.',
          text: 'Mit {{1}} legst du ein neues Repository an, und {{2}} listet alle vorhandenen Branches.',
          gaps: [['git init'], ['git branch']],
          distractors: ['git log', 'git add'],
          hints: ['Initialisieren und Branch-Übersicht.'],
          explain: '`git init` startet das Repo; `git branch` zeigt alle lokalen Zweige.',
        },
        {
          type: 'multi',
          prompt: 'Wofür ist `git status` im Alltag besonders nützlich?',
          options: [
            'Zeigt an, welche Dateien geändert oder schon gestaged sind',
            'Zeigt den Namen des aktuell aktiven Branches',
            'Löscht automatisch alte Branches',
            'Lädt neue VS-Code-Extensions herunter',
          ],
          correct: [0, 1],
          hints: ['Es verändert nichts, sondern gibt nur eine sichere Diagnose.'],
          explain: '`git status` ist ein reiner Lese-Befehl für Branch, Staging Area und geänderte Dateien.',
        },
      ],
    }),
  };

  return {
    id: 'starter-vscode-git',
    starterVersion: STARTER_VERSION,
    topic: 'VS Code & Git sicher beherrschen',
    title: 'VS Code & Git sicher beherrschen',
    domain: 'software',
    levels: LEVELS_STD,
    targetLevel: 1,
    level: 'Allgemein · Kostenloser Offline-Starter',
    status: 'active',
    plan: {
      approach:
        'Du lernst zuerst alle Bereiche der VS Code Workbench per Klick-Schema und Shortcuts kennen, übst danach Command Palette & Mini-Debugger und trainierst anschließend echte Git-Workflows direkt im Offline-Terminal.',
      duration: 'ca. 35 Min.',
    },
    stages: [s1, s2],
    createdAt: now,
    updatedAt: now,
  };
}

export function buildRStudioSkill(now: number): Skill {
  const s1: Stage = {
    id: 'sr-st1',
    name: 'Stufe 1: Die 4 RStudio-Quadranten',
    goal: 'Source-Skript, Console, Environment und Plots sauber unterscheiden und per Shortcut steuern.',
    sheet: `# RStudio Stufe 1 – Spickzettel

- **Oben links (Source):** \`.R\`-Skripte zum Speichern & Reproduzieren (\`Strg+Enter\` führt aktuelle Zeile aus)
- **Unten links (Console):** Direkt-Ausführung und Ergebnisse (\`[1] ...\`)
- **Oben rechts (Environment):** Alle geladenen Datensätze (*Data*) und Variablen (*Values*)
- **Unten rechts (Files/Plots/Help):** Working Directory, Grafiken und Hilfe (\`?mean\`)`,
    lessons: [
      {
        id: 'sr-l1',
        title: 'Die 4 Quadranten verstehen',
        goal: 'Jeden Bereich von RStudio sofort erkennen und für die richtige Aufgabe wählen.',
        set: makeSet('sr-l1-set', now, {
          kind: 'software',
          topic: 'RStudio Oberfläche (4 Quadranten)',
          intro: 'RStudio ordnet alles, was du für Datenanalyse brauchst, fest in vier Quadranten an.',
          style: 'classic',
          commands: [
            { cmd: 'Zeile / Auswahl ausführen', shortcut: 'Ctrl+Enter', where: 'Source-Editor', desc: 'Schickt die aktuelle Codezeile in die Console' },
            { cmd: 'Zuweisungspfeil <-', shortcut: 'Alt+-', where: 'Source / Console', desc: 'Tippt sofort „ <- “ mit Leerzeichen' },
          ],
          figures: [
            {
              caption: 'Klicke in RStudio auf einen Quadranten oder starte den Rundgang.',
              diagram: {
                type: 'preset',
                preset: 'rstudio-ui',
                title: 'RStudio 4-Quadranten-Ansicht',
                highlight: 'source',
              },
            },
          ],
          bites: [
            {
              title: 'Linke Hälfte: Schreiben vs. Ausführen',
              text: 'Oben links im **Source-Editor** schreibst du dein `.R`-Skript, damit du es später speichern und erneut abspielen kannst. Mit `Strg+Enter` (macOS: `⌘+Enter`) schickst du die aktuelle Codezeile direkt nach unten links in die **Console**, die den Code sofort ausführt und das Ergebnis anzeigt.',
              pitfall: 'Wer Code nur direkt in die Console tippt, verliert ihn beim Schließen – alles Wichtige gehört zuerst ins **Source**-Skript!',
              takeaway: 'Links oben schreiben (Source), mit `Strg+Enter` links unten ausführen (Console).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wo schreibst du Code, wenn du deine Analyse morgen sauber reproduzieren willst?',
                options: ['Im Source-Skript oben links', 'Nur in der Console', 'Im Environment-Fenster'],
                correct: 0,
                why: 'Nur das Source-Skript lässt sich als `.R`-Datei abspeichern.',
              },
            },
            {
              title: 'Rechte Hälfte: Daten im Blick & Grafiken',
              text: 'Oben rechts zeigt **Environment** live, welche Data Frames und Variablen gerade im Arbeitsspeicher liegen (inkl. Zeilen- und Spaltenzahl). Unten rechts unter **Files / Plots / Help** liegen dein Arbeitsordner, fertige Diagramme und `?befehl`-Hilfeseiten.',
              takeaway: 'Rechts oben prüfst du geladene Objekte, rechts unten erscheinen deine Plots.',
            },
          ],
          example: {
            problem: 'Notenvektor im Skript anlegen und als Histogramm ansehen',
            steps: [
              'Im Source-Editor `noten <- c(5.5, 4.5, 6.0)` eintragen und mit `Strg+Enter` senden',
              'Oben rechts im Environment kontrollieren, ob `noten` erschienen ist',
              '`hist(noten)` ausführen und die Grafik rechts unten unter Plots prüfen',
            ],
            answer: 'Code bleibt gespeichert, Variable sichtbar, Diagramm sofort gerendert.',
          },
          tasks: [
            {
              type: 'hotspot',
              prompt: 'Klicke auf den Quadranten, in dem du sofort nachschaust, wie viele Zeilen dein geladener Datensatz hat.',
              diagram: { type: 'preset', preset: 'rstudio-ui' },
              targetId: 'environment',
              hints: ['Schau rechts oben nach Data Frames und Values.'],
              explain: 'Im Environment-Quadranten stehen alle Variablen und Data Frames samt Beobachtungen & Variablenzahl.',
            },
            {
              type: 'hotspot',
              prompt: 'In welchem Quadranten erscheint das Histogramm nach `hist(noten)`?',
              diagram: { type: 'preset', preset: 'rstudio-ui' },
              targetId: 'plots',
              hints: ['Rechts unten im Fenster.'],
              explain: 'Diagramme rendert RStudio im Tab „Plots“ unten rechts.',
            },
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Führe die aktuelle Zeile im RStudio Source-Editor direkt in der Console aus.',
              keys: ['Ctrl', 'Enter'],
              macKeys: ['Cmd', 'Enter'],
              context: 'RStudio',
              hints: ['Steuerung + Eingabetaste.'],
              explain: 'Strg+Enter (macOS: ⌘+Enter) sendet die aktuelle Zeile oder Markierung direkt in die Console.',
            },
            {
              type: 'spotError',
              prompt: 'Mia will morgen ihre gestrige R-Auswertung unverändert neu laufen lassen – findet aber keinen Code mehr. Warum?',
              steps: [
                'Sie hat ein leeres Skript im Source-Fenster geöffnet.',
                'Alle Berechnungen hat sie aber direkt unten in die Console getippt statt ins Source-Skript.',
                'Nach dem Neustart ist die Session leer und ihr Skript unvollständig.',
              ],
              errorIndex: 1,
              fixes: [
                'Code, den man behalten will, muss im Source-Editor stehen und mit Strg+Enter ausgeführt werden.',
                'Die Console speichert alle Befehle automatisch als PDF.',
                'Environment muss vor dem Schließen gelöscht werden.',
              ],
              correctFix: 0,
              hints: ['Wo wird Code dauerhaft als .R-Datei gespeichert?'],
              explain: 'Die Console ist nur für Testausgaben und Ergebnisse; reproduzierbarer Code gehört immer nach oben links in den Source-Editor.',
            },
          ],
        }),
      },
      {
        id: 'sr-l2',
        title: 'Turbo-Shortcuts im Skript',
        goal: 'Mit Zuweisungspfeil, Pipe-Operator und Hilfe-Tab schnell und sauber arbeiten.',
        set: makeSet('sr-l2-set', now, {
          kind: 'software',
          topic: 'Wichtige RStudio-Kürzel & Hilfe',
          intro: 'Drei Kürzel sparen beim R-Programmieren die meiste Tippzeit: Ausführen, Zuweisen und Pipe.',
          style: 'classic',
          commands: [
            { cmd: 'Zuweisungspfeil <-', shortcut: 'Alt+-', where: 'Editor / Console', desc: 'Fügt automatisch „ <- “ ein' },
            { cmd: 'Pipe-Operator %>% / |>', shortcut: 'Ctrl+Shift+M', where: 'Editor / Console', desc: 'Leitet Daten direkt an den nächsten Schritt' },
            { cmd: 'Zeile auskommentieren', shortcut: 'Ctrl+Shift+C', where: 'Source-Editor', desc: 'Setzt oder entfernt # am Zeilenanfang' },
          ],
          figures: [
            {
              caption: 'Alle RStudio-Bereiche greifen beim Ausführen per Shortcut ineinander.',
              diagram: { type: 'preset', preset: 'rstudio-ui', highlight: 'console' },
            },
          ],
          bites: [
            {
              title: 'Nicht mühsam „<-“ eintippen',
              text: 'Statt `<`, `-` und Leerzeichen einzeln zu tippen, drückst du in RStudio einfach `Alt + -` (auf macOS `Option + -`). RStudio fügt sofort sauber ` <- ` inklusive Abständen ein.',
              takeaway: '`Alt+-` erzeugt den Zuweisungspfeil ` <- ` in einem Tastendruck.',
              figure: 0,
            },
            {
              title: 'Daten-Pipelines & schnelle Hilfe',
              text: 'Mit `Strg+Shift+M` fügst du die **Pipe** (`%>%` bzw. `|>`) ein, die Daten von oben nach unten durchreicht. Und steht der Cursor auf einer Funktion wie `mean`, öffnet `F1` sofort ihre Dokumentation im Help-Tab unten rechts.',
              takeaway: '`Strg+Shift+M` = Pipe; `F1` (oder `?funktion`) = Hilfe unten rechts.',
            },
          ],
          example: {
            problem: 'Neues Analyse-Skript schnell tippen und ausführen',
            steps: [
              'Schreibe `schnitt` und drücke `Alt+-` für ` <- `',
              'Tippe `mean(noten)` und drücke `Strg+Enter` zum Ausführen',
              'Bei Unsicherheit zu Parametern: Cursor auf `mean` und `F1` drücken',
            ],
            answer: 'Sauberes Skript in wenigen Sekunden ohne lästiges Hin-und-Her-Klicken.',
          },
          tasks: [
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Füge in RStudio den Zuweisungspfeil ` <- ` per Shortcut ein.',
              keys: ['Alt', '-'],
              context: 'RStudio',
              hints: ['Alt (bzw. Option) plus Minus.'],
              explain: 'Alt+- fügt automatisch ` <- ` mit Leerzeichen ein.',
            },
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Füge den Pipe-Operator (`%>%` / `|>`) in deinem RStudio-Skript ein.',
              keys: ['Ctrl', 'Shift', 'M'],
              macKeys: ['Cmd', 'Shift', 'M'],
              context: 'RStudio',
              hints: ['Denk an „magrittr“-Pipe: M wie Magrittr.'],
              explain: 'Strg+Shift+M (⌘+Shift+M) schreibt den Pipe-Operator automatisch.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die beiden Hilfsmittel in RStudio.',
              text: 'Wenn du den Cursor auf `mean` setzt und {{1}} drückst (oder `{{2}}` in die Console tippst), erscheint die Dokumentation unten rechts.',
              gaps: [['F1'], ['?mean']],
              distractors: ['F5', 'mean!'],
              hints: ['Die klassische Hilfe-Funktionstaste und das Fragezeichen in der Console.'],
              explain: 'Beide öffnen die Hilfe-Seite direkt im rechten unteren Help-Bereich.',
            },
            {
              type: 'hotspot',
              prompt: 'In welchem Bereich erscheint die Antwort, nachdem du ein Kommando per Strg+Enter abgeschickt hast?',
              diagram: { type: 'preset', preset: 'rstudio-ui' },
              targetId: 'console',
              hints: ['Direkt unter deinem Source-Skript.'],
              explain: 'Die Console unten links empfängt alle Zeilen aus dem Source-Skript und gibt Werte wie `[1] 5.33` zurück.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sr-st1-test', now, {
      kind: 'software',
      topic: 'Stufentest: RStudio Oberfläche & Kürzel',
      intro: 'Prüfe dein Orientierungs- und Shortcut-Wissen zu RStudio.',
      tasks: [
        {
          type: 'hotspot',
          prompt: 'Wo schreibst du Skripte, die du als `.R`-Datei speichern willst?',
          diagram: { type: 'preset', preset: 'rstudio-ui' },
          targetId: 'source',
          hints: ['Links oben.'],
          explain: 'Der Source-Editor oben links ist dein fester Platz für `.R`-Skripte.',
        },
        {
          type: 'shortcut',
          mode: 'keys',
          prompt: 'Welche Kombination führt die aktuelle Zeile im Source-Editor direkt aus?',
          keys: ['Ctrl', 'Enter'],
          macKeys: ['Cmd', 'Enter'],
          hints: ['Strg + Enter'],
          explain: 'Strg+Enter sendet die aktuelle Zeile in die Console.',
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Aufgabe dem richtigen RStudio-Quadranten zu.',
          groups: ['Source (oben links)', 'Environment (oben rechts)', 'Plots / Help (unten rechts)'],
          items: [
            { text: 'Analyse-Code dauerhaft speichern', group: 0 },
            { text: 'Anzahl Zeilen im Data Frame prüfen', group: 1 },
            { text: 'Histogramm vergrößert ansehen', group: 2 },
            { text: 'Hilfeseite zu `seq()` nachlesen', group: 2 },
          ],
          hints: ['Skript = Source; Variablen/Daten = Environment; Grafik/Doku = unten rechts.'],
          explain: 'Jeder Bereich in RStudio hat eine feste Aufgabe.',
        },
        {
          type: 'shortcut',
          mode: 'keys',
          prompt: 'Mit welchem Kürzel fügst du den Pipe-Operator ein?',
          keys: ['Ctrl', 'Shift', 'M'],
          macKeys: ['Cmd', 'Shift', 'M'],
          hints: ['Strg + Shift + M'],
          explain: 'Strg+Shift+M steht in RStudio für die Pipe.',
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'sr-st2',
    name: 'Stufe 2: Working Directory & Fehler vermeiden',
    goal: 'Daten sicher laden, Pfade im Working Directory verstehen und typische RStudio-Fallen lösen.',
    sheet: `# RStudio Stufe 2 – Spickzettel

- **Working Directory:** Der Standardordner, in dem RStudio nach \`load("daten.RData")\` oder \`read.csv(...)\` sucht
- **Session → Set Working Directory → To Source File Location:** setzt den Arbeitsordner genau dahin, wo dein \`.R\`-Skript liegt
- **\`getwd()\`:** zeigt in der Console den aktuell eingestellten Arbeitsordner
- **Reproduzierbarer Skriptstart:** \`rm(list = ls())\` räumt alte Restvariablen im Environment auf`,
    lessons: [
      {
        id: 'sr-l3',
        title: 'Working Directory & Daten laden',
        goal: '„Cannot open file“-Fehler sicher vermeiden, indem das Working Directory passt.',
        set: makeSet('sr-l3-set', now, {
          kind: 'software',
          topic: 'Working Directory in RStudio',
          intro: '90 % aller Ladefehler in R entstehen nur dadurch, dass R im falschen Ordner sucht.',
          style: 'classic',
          commands: [
            { cmd: 'Session → Set Working Directory → To Source File Location', where: 'Menüleiste oben', desc: 'Richtet den Suchordner am Speicherort deines Skripts aus' },
            { cmd: 'getwd()', where: 'Console', desc: 'Zeigt den aktuellen Arbeitsordner an' },
          ],
          figures: [
            {
              caption: 'Session-Menü → Files-Tab: So finden Skript und Datensatz zusammen.',
              diagram: {
                type: 'workspace',
                title: 'Arbeitsordner & Datensatz',
                app: 'RStudio',
                regions: [
                  { id: 'menu', area: 'topbar', label: 'Session-Menü', note: 'Session → Set Working Directory → To Source File Location', items: ['Session → Set Working Directory'] },
                  { id: 'source', area: 'main', label: 'Source (analyse.R)', note: 'Hier steht load("grades.RData")', items: ['load("grades.RData")'] },
                  { id: 'files', area: 'right', label: 'Files-Tab', note: 'Zeigt, welche Dateien im Ordner liegen', items: ['analyse.R', 'grades.RData'] },
                ],
                highlight: 'menu',
              },
            },
          ],
          bites: [
            {
              title: 'Was ist das Working Directory?',
              text: 'Wenn dein Skript `load("grades.RData")` ohne kompletten Ordnerpfad aufruft, sucht R nur in einem einzigen Ordner – dem **Working Directory** (abfragbar mit `getwd()`).',
              analogy: 'Wie ein Postbote, der einen Brief ohne Straße nur in genau seinem Heimatdorf sucht.',
              takeaway: 'Datensatz und Working Directory müssen auf denselben Ordner zeigen.',
              figure: 0,
            },
            {
              title: 'Der 2-Sekunden-Fix in RStudio',
              text: 'Liegen dein `.R`-Skript und `grades.RData` im selben Ordner, wählst du oben im Menü **Session → Set Working Directory → To Source File Location**. Danach findet `load("grades.RData")` die Datei sofort – auch ohne festen `C:\\Users\\...`-Pfad!',
              pitfall: 'Hart eingetippte absolute Pfade wie `C:/Users/Max/...` funktionieren auf anderen PCs (z. B. beim Prof oder Team) nicht.',
              takeaway: 'Nutze „To Source File Location“ statt fest verdrahteter Benutzerpfade.',
            },
          ],
          example: {
            problem: 'Datensatz `grades.RData` portabel laden',
            steps: [
              'Skript `quiz.R` und `grades.RData` in denselben Projektordner legen',
              'Im Menü `Session → Set Working Directory → To Source File Location` wählen',
              '`load("grades.RData")` im Source-Skript per `Strg+Enter` ausführen',
            ],
            answer: 'Der Datensatz erscheint sofort im Environment oben rechts.',
          },
          tasks: [
            {
              type: 'order',
              prompt: 'Ordne die Schritte, um „cannot open file: grades.RData“ dauerhaft sauber zu beheben.',
              items: [
                'Skript und Datensatz in denselben Ordner legen',
                'Session → Set Working Directory → To Source File Location klicken',
                'load("grades.RData") per Strg+Enter ausführen',
                'Im Environment prüfen, ob der Datensatz erschienen ist',
              ],
              hints: ['Erst gleicher Ordner, dann Menüpfad setzen, dann laden, dann prüfen.'],
              explain: 'So bleibt dein Skript sauber und funktioniert auf jedem Computer.',
            },
            {
              type: 'shortcut',
              mode: 'palette',
              prompt: 'Welcher RStudio-Menübefehl stellt das Arbeitsverzeichnis exakt auf den Ordner deines Skripts?',
              command: 'Session → Set Working Directory → To Source File Location',
              paletteOptions: [
                'Session → Set Working Directory → To Source File Location',
                'File → New Project',
                'Tools → Global Options',
                'Session → Restart R',
              ],
              context: 'RStudio',
              hints: ['Suche nach „To Source File Location“.'],
              explain: 'Damit sucht R automatisch dort, wo deine `.R`-Datei gespeichert ist.',
            },
            {
              type: 'spotError',
              prompt: 'Warum funktioniert Annas R-Skript auf dem Laptop ihrer Kommilitonin nicht?',
              steps: [
                'Anna öffnet in RStudio ihr Skript und lädt den Datensatz.',
                'Im Skript steht: load("C:/Users/Anna/Desktop/Uni/grades.RData")',
                'Bei ihrer Kommilitonin meldet R: No such file or directory.',
              ],
              errorIndex: 1,
              fixes: [
                'Sie hat ihren eigenen Windows-Benutzerpfad fest eingebaut statt relativ über das Working Directory zu laden.',
                'load() funktioniert in RStudio nicht mit .RData-Dateien.',
                'RStudio braucht immer eine Internetverbindung zum Laden lokaler Dateien.',
              ],
              correctFix: 0,
              hints: ['Schau dir den Benutzernamen im Pfad in Zeile 2 an!'],
              explain: 'Mit relativem Dateinamen + „To Source File Location“ (oder RStudio Projects `.Rproj`) läuft das Skript überall.',
            },
            {
              type: 'hotspot',
              prompt: 'Wo kontrollierst du im Zweifel, ob `grades.RData` tatsächlich neben deiner `.R`-Datei im Ordner liegt?',
              diagram: { type: 'preset', preset: 'rstudio-ui' },
              targetId: 'plots',
              hints: ['Schau nach dem Files-Tab unten rechts.'],
              explain: 'Im Bereich Files / Plots / Help siehst du unter „Files“ den genauen Ordnerinhalt.',
            },
          ],
        }),
      },
      {
        id: 'sr-l4',
        title: 'Sauberer Neustart & Fehlerdiagnose',
        goal: 'Alte Variablen im Environment erkennen und Skripte sauber von oben bis unten testen.',
        set: makeSet('sr-l4-set', now, {
          kind: 'software',
          topic: 'Typische RStudio-Fallen vermeiden',
          intro: 'Veraltete Variablen im Environment täuschen oft funktionierenden Code vor.',
          style: 'sprint',
          commands: [
            { cmd: 'Session → Restart R', shortcut: 'Ctrl+Shift+F10', where: 'Session-Menü', desc: 'Startet eine frische, saubere R-Sitzung' },
            { cmd: 'rm(list = ls())', where: 'Skript-Anfang', desc: 'Löscht alle selbst angelegten Variablen aus dem Environment' },
          ],
          figures: [
            {
              caption: 'Das Environment rechts oben hält angelegte Objekte gespeichert',
              diagram: { type: 'preset', preset: 'rstudio-ui', title: 'RStudio Environment & Neustart', highlight: 'environment' },
            },
          ],
          bites: [
            {
              title: 'Die „Ghost Variable“-Falle',
              text: 'Hast du vorhin in der Console `x <- 10` getestet und später aus deinem Skript gelöscht, bleibt `x` trotzdem oben rechts im **Environment** liegen! Dein Skript klappt dann heute – scheitert aber morgen nach dem Neustart.',
              takeaway: 'Ein Skript ist erst fertig, wenn es in einer frisch geleerten Session fehlerfrei durchläuft.',
            },
            {
              title: 'Besen-Symbol oder Neustart',
              text: 'Im Environment rechts oben löscht das Besen-Symbol (entspricht `rm(list = ls())`) alle Variablen; mit `getwd()` prüfst du bei Bedarf sofort dein aktuelles Working Directory. Noch gründlicher ist **Session → Restart R** (`Strg+Shift+F10`), weil es auch alte geladene Pakete zurücksetzt.',
              takeaway: '`rm(list = ls())` leert Variablen, `getwd()` prüft den Arbeitsordner, `Strg+Shift+F10` startet R sauber neu.',
            },
          ],
          example: {
            problem: 'Skript vor Abgabe auf Reproduzierbarkeit testen',
            steps: [
              'Mit `Strg+Shift+F10` R sauber neu starten (oder `rm(list = ls())` laufen lassen)',
              'Den gesamten Code im Source-Editor markieren (`Strg+A`)',
              'Mit `Strg+Enter` alles von oben nach unten ausführen und fehlende Definitionen sofort bemerken',
            ],
            answer: 'Wenn das fehlerfrei klappt, läuft das Skript auch beim Dozenten.',
          },
          tasks: [
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Starte die R-Sitzung in RStudio direkt per Tastenkürzel neu (Session → Restart R).',
              keys: ['Ctrl', 'Shift', 'F10'],
              macKeys: ['Cmd', 'Shift', 'F10'],
              context: 'RStudio',
              hints: ['Strg + Shift + F10.'],
              explain: 'Strg+Shift+F10 startet den R-Prozess sauber neu, ohne das RStudio-Fenster zu schließen.',
            },
            {
              type: 'scenario',
              prompt: 'Du gibst gleich ein R-Skript ab. Dein Code läuft gerade, aber du hast vorher viel in der Console probiert. Was tust du?',
              start: 's0',
              nodes: [
                {
                  id: 's0',
                  text: 'Wie überprüfst du vor der Abgabe, ob keine versteckten „Geister-Variablen“ nötig sind?',
                  choices: [
                    { text: 'Environment leeren / Restart R (`Strg+Shift+F10`) und Skript ganz neu laufen lassen', next: 's1', score: 2, feedback: 'Top! Nur so prüfst du echte Reproduzierbarkeit.' },
                    { text: 'Nichts ändern – wenn es jetzt läuft, passt es schon', next: 's1', score: 0, feedback: 'Vorsicht: Verwaiste Variablen im Environment verschwinden bei der Korrektur!' },
                  ],
                },
                {
                  id: 's1',
                  text: 'R meldet plötzlich `object "grades" not found`. Wo prüfst du in 1 Sekunde nach?',
                  choices: [
                    { text: 'Im Environment rechts oben schauen, ob `grades` geladen wurde', next: 'end', score: 2, feedback: 'Genau dort siehst du sofort, welche Objekte existieren.' },
                    { text: 'Im Help-Tab rechts unten', next: 'end', score: 0, feedback: 'Im Help-Tab stehen Handbuchseiten, keine aktiven Datenobjekte.' },
                  ],
                },
                { id: 'end', text: 'Perfekt geprüft – dein Workflow ist komplett reproduzierbar.', choices: [] },
              ],
              hints: ['Immer im frischen Zustand von Zeile 1 an testen.'],
              explain: 'Restart R + Check im Environment fangen Abgabe-Fehler zuverlässig ab.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den Klassiker für den sauberen Skript-Start.',
              text: 'Mit {{1}} leerst du alle Variablen im Environment, und {{2}} gibt dir den aktuellen Arbeitsordner aus.',
              gaps: [['rm(list = ls())'], ['getwd()']],
              distractors: ['hist()', 'mean()'],
              hints: ['Remove list ls() und get working directory.'],
              explain: '`rm(list = ls())` räumt den Speicher auf; `getwd()` zeigt das Working Directory.',
            },
            {
              type: 'explain',
              prompt: 'Erkläre einem Studienfreund kurz, warum ein R-Skript trotzdem fehlschlagen kann, obwohl es eben noch funktioniert hat.',
              concept: 'Verwaiste Variablen im Environment (Reproduzierbarkeit)',
              audience: 'ein Kommilitone im R-Kurs',
              keyPoints: [
                { criterion: 'Erklärt, dass getestete oder gelöschte Variablen im Environment liegen bleiben können', points: 2 },
                { criterion: 'Nennt als Lösung Environment leeren (rm / Besen) oder R neu starten + Skript von Zeile 1 ausführen', points: 2 },
              ],
              solution: 'Wenn man im Source-Skript eine Zeile löscht oder Code außer der Reihe ausführt, bleibt die alte Variable trotzdem oben rechts im Environment gespeichert. Startet man R neu (`Strg+Shift+F10`), fehlt sie plötzlich – deshalb testet man ein Skript immer nach einem Neustart komplett von oben nach unten.',
              hints: ['Denk an die „Geister-Variablen“ im oberen rechten Quadranten.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sr-st2-test', now, {
      kind: 'software',
      topic: 'Stufentest: Daten laden & Diagnose in RStudio',
      intro: 'Zeig, dass du Working Directory und Reproduzierbarkeit sicher beherrschst.',
      tasks: [
        {
          type: 'shortcut',
          mode: 'palette',
          prompt: 'Wie setzt du in RStudio das Arbeitsverzeichnis auf den Ordner deiner `.R`-Datei?',
          command: 'Session → Set Working Directory → To Source File Location',
          paletteOptions: [
            'Session → Set Working Directory → To Source File Location',
            'Tools → Install Packages',
            'File → Save As',
          ],
          hints: ['Menü Session → Set Working Directory…'],
          explain: 'So findet R relative Dateipfade wie `"grades.RData"` zuverlässig.',
        },
        {
          type: 'shortcut',
          mode: 'keys',
          prompt: 'Starte die R-Sitzung über das Kürzel sauber neu.',
          keys: ['Ctrl', 'Shift', 'F10'],
          macKeys: ['Cmd', 'Shift', 'F10'],
          hints: ['Strg + Shift + F10'],
          explain: 'Ein schneller Neustart leert alle Altlasten der laufenden R-Session.',
        },
        {
          type: 'hotspot',
          prompt: 'In welchem Quadranten siehst du auf einen Blick alle noch aktiven Variablen im Speicher?',
          diagram: { type: 'preset', preset: 'rstudio-ui' },
          targetId: 'environment',
          hints: ['Oben rechts.'],
          explain: 'Das Environment listet alle aktiven Data Frames und Values.',
        },
        {
          type: 'multi',
          prompt: 'Welche Maßnahmen machen ein R-Skript sauber auf jedem PC lauffähig?',
          options: [
            'Keine festen Benutzerpfade wie C:/Users/Name/... verwenden',
            'Skript nach „Restart R“ von Zeile 1 bis zum Ende testen',
            'Alle Befehle nur noch direkt in die Console tippen',
            'Working Directory auf den Ordner der Skriptdatei legen',
          ],
          correct: [0, 1, 3],
          hints: ['3 von 4 Antworten sind echte Best Practices.'],
          explain: 'Relative Pfade + Source-Skript + Test im frischen RStudio garantieren Portabilität.',
        },
      ],
    }),
  };

  return {
    id: 'starter-rstudio',
    starterVersion: STARTER_VERSION,
    topic: 'RStudio-Oberfläche & Workflow',
    title: 'RStudio-Oberfläche & Workflow',
    domain: 'software',
    levels: LEVELS_STD,
    targetLevel: 1,
    level: 'Uni & Statistik · Kostenloser Offline-Starter',
    status: 'active',
    plan: {
      approach:
        'Du lernst die 4 Quadranten von RStudio visuell per Klick-Grafik kennen, trainierst die wichtigsten Tempo-Shortcuts und vermeidest mit sauberem Working Directory & Neustart-Checks die häufigsten Abgabefehler.',
      duration: 'ca. 35 Min.',
    },
    stages: [s1, s2],
    createdAt: now,
    updatedAt: now,
  };
}
