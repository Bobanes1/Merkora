import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeLabelTask, makeSet } from './common';

export function buildVsCodeGitSkill(now: number): Skill {
  const gitZonesDiagram = {
    type: 'flow' as const,
    title: 'Vom Editieren zum gesicherten Commit',
    steps: [
      'Working Tree (Dateien bearbeiten)',
      'git add (Staging Area)',
      'git commit -m (Snapshot)',
      'Historie (git log)',
    ],
  };

  const mergeConflictDiagram = {
    type: 'flow' as const,
    title: 'Merge-Konflikt sauber lösen',
    steps: [
      'Konflikt-Marker lesen',
      'Ziel-Code wählen',
      'Marker entfernen & testen',
      'git add & git commit',
    ],
  };

  const s1: Stage = {
    id: 'sv-st1',
    name: 'Stufe 1: VS Code Workbench & Tempo',
    goal: 'Oberfläche, Command Palette, Mini-Debugger, Multi-Cursor und Refactoring sicher beherrschen.',
    sheet: `# VS Code Stufe 1 – Spickzettel

- **Activity Bar (ganz links):** schaltet Explorer (\`Strg+Shift+E\`), Suche (\`Strg+Shift+F\`), Source Control (Git) & Extensions um
- **Sidebar & Terminal:** \`Strg+B\` blendet den Explorer ein/aus; \`Strg+J\` (oder \`Strg+\`\`) öffnet/schließt das integrierte Terminal; \`Strg+\\\` teilt den Editor (Split View)
- **Command Palette:** \`Strg+Shift+P\` (macOS: \`⌘+Shift+P\`, mit \`>\`) für alle Befehle; \`Strg+P\` (ohne \`>\`) öffnet blitzschnell Dateien
- **Debugger:** \`F9\` setzt einen roten Breakpoint im Gutter; \`F5\` startet/fortsetzt; \`F10\` = Step Over (nächste Zeile); \`F11\` = Step Into (in Funktion hinein)
- **Multi-Cursor & Refactoring:** \`Strg+D\` markiert das nächste gleiche Wort; \`Alt+Klick\` setzt weitere Cursor; \`F2\` benennt Symbole projektweit sicher um; \`Alt+↑/↓\` verschiebt Zeilen`,
    lessons: [
      {
        id: 'sv-l1',
        title: 'Die VS Code Oberfläche meistern',
        goal: 'Alle sechs Arbeitsbereiche von VS Code erkennen, gezielt umschalten und Split View produktiv nutzen.',
        set: makeSet('sv-l1-set', now, {
          kind: 'software',
          topic: 'VS Code Workbench & Panels',
          intro: 'VS Code teilt sich in wenige klare Bereiche: Navigation links, Code in der Mitte, Shell unten und Status ganz am Rand.',
          style: 'classic',
          format: 'workshop',
          commands: [
            { cmd: 'Explorer ein-/ausblenden', shortcut: 'Ctrl+B', where: 'Ansicht → Explorer', desc: 'Schafft blitzschnell Platz für den Code-Editor.' },
            { cmd: 'Integriertes Terminal', shortcut: 'Ctrl+J', where: 'Ansicht → Terminal', desc: 'Blendet den unteren Bereich mit Terminal & Problemen ein/aus.' },
            { cmd: 'Editor teilen (Split View)', shortcut: 'Ctrl+\\', where: 'Ansicht → Editor-Layout', desc: 'Zeigt zwei Dateien nebeneinander zum Vergleichen.' },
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
              analogy: 'Wie eine gut sortierte Werkbank: links das Werkzeugregal (Activity Bar & Explorer), in der Mitte die Arbeitsfläche (Editor) und darunter die Prüfstation (Terminal).',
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
              text: 'Links neben den Zeilennummern im Editor liegt der Klick-Rand (**Gutter**): Ein Klick setzt dort einen roten **Breakpoint** für den Debugger. Mit `Strg+B` blendest du die linke Seitenleiste (Explorer) blitzschnell ein oder aus, mit `Strg+J` öffnest du das Terminal unten. Oben in der Mitte sitzt die **Command Palette** (`Strg+Shift+P`), über die du jeden Befehl per Tastatur startest.',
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
            {
              title: 'Editor-Tabs, Split View & Probleme-Tab nutzen',
              text: 'Ein kleiner Punkt neben dem Dateinamen im **Editor-Tab** warnt dich, dass noch ungespeicherte Änderungen offen sind (`Strg+S` speichert sofort). Wenn du Code und Tests gleichzeitig sehen willst, teilst du den Editor mit **Split View** (Symbol oben rechts im Tab-Balken oder `Strg+\\`). Ein Klick auf die Fehlerzahl in der **Statusleiste** springt direkt in den **Probleme-Tab** unten, der jede fehlerhafte Zeile auflistet.',
              pitfall: 'Wer ungespeicherte Dateien (Punkt am Tab) im Terminal ausführt, testet noch die alte Version auf der Festplatte – `Auto Save` im Datei-Menü verhindert diese Falle!',
              takeaway: 'Punkt im Tab = ungespeichert (`Strg+S`); Split View zeigt zwei Dateien parallel; Klick auf Warnungen öffnet den Probleme-Tab.',
              check: {
                type: 'tf',
                statement: 'Ein Punkt neben dem Dateinamen im Editor-Tab bedeutet, dass die Datei noch ungespeicherte Änderungen enthält.',
                answer: true,
                why: 'Erst nach `Strg+S` (oder aktiviertem Auto Save) verschwindet der Punkt und das Terminal sieht die neue Fassung.',
              },
            },
          ],
          example: {
            problem: 'Schnell eine Datei bearbeiten, Platz schaffen und Tests im integrierten Terminal starten',
            steps: [
              'Im Explorer (`app.ts`) die gewünschte Datei öffnen und bei Bedarf eine Testdatei per Split View danebenlegen',
              'Mit `Strg+B` den Explorer ausblenden, um volle Editorbreite zu haben, und mit `Strg+S` speichern',
              'Mit `Strg+J` unten das integrierte Terminal öffnen und `npm test` ausführen',
            ],
            answer: 'Code bleibt gespeichert im Blick und Terminalausgaben sowie Probleme-Tab stehen direkt darunter.',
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
                'Datei im Editor bearbeiten und mit Strg+S speichern',
                'Integriertes Terminal unten öffnen',
                'Branch und Fehlerzahl in der Statusleiste prüfen',
              ],
              hints: ['Erst Datei wählen, dann ändern & speichern, testen, Status checken.'],
              explain: 'Von der Dateiwahl im Explorer über Bearbeitung/Speichern und Terminal-Test bis zur Branch-Kontrolle.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Aufgabe dem passenden Bereich in VS Code zu.',
              groups: ['Activity Bar & Explorer', 'Editor (Mitte)', 'Terminal & Statusleiste (unten)'],
              items: [
                { text: 'Zwischen Dateibaum, Suche und Git-Ansicht umschalten', group: 0 },
                { text: 'Zwei Dateien nebeneinander im Split View vergleichen', group: 1 },
                { text: 'Roten Breakpoint links neben einer Zeilennummer setzen', group: 1 },
                { text: 'Aktiven Git-Branch und Warnungszahl ablesen', group: 2 },
                { text: 'Befehl `git status` oder `npm test` ausführen', group: 2 },
              ],
              hints: ['Navigation links, Code-Arbeit in der Mitte, Shell & Diagnose unten.'],
              explain: 'Jede Zone hat eine klare Rolle – so findest du jede Funktion ohne Suchen.',
            },
          ],
        }),
      },
      {
        id: 'sv-l2',
        title: 'Command Palette & Mini-Debugger',
        goal: 'Befehle über die Command Palette auslösen und Fehler Schritt für Schritt mit dem Debugger finden.',
        set: makeSet('sv-l2-set', now, {
          kind: 'software',
          topic: 'Command Palette & Debugging in VS Code',
          intro: 'Die Command Palette ersetzt langes Klicken, und Breakpoints halten deinen Code an exakten Stellen an.',
          style: 'classic',
          format: 'detective',
          commands: [
            { cmd: 'Command Palette öffnen', shortcut: 'Ctrl+Shift+P', where: 'Ansicht → Befehlspalette', desc: 'Alle VS-Code-Befehle sofort suchen und starten' },
            { cmd: 'Dokument formatieren', shortcut: 'Shift+Alt+F', where: 'Command Palette: Format Document', desc: 'Rückt Code sauber ein' },
            { cmd: 'Breakpoint umschalten', shortcut: 'F9', where: 'Editor-Gutter links', desc: 'Pausiert den Debugger genau in dieser Zeile' },
            { cmd: 'Step Over / Step Into', shortcut: 'F10 / F11', where: 'Debug-Toolbar', desc: 'Zeile überspringen (F10) oder in Funktion hineinspringen (F11)' },
          ],
          figures: [
            {
              caption: 'Der systematische Debug-Zyklus in VS Code: anhalten, prüfen, schrittweise weitergehen.',
              diagram: {
                type: 'flow',
                title: 'Debug-Zyklus in VS Code',
                steps: [
                  'Breakpoint setzen (F9)',
                  'Debugger starten (F5)',
                  'Variablen & Call Stack prüfen',
                  'Step Over (F10) / Step Into (F11)',
                ],
              },
            },
          ],
          bites: [
            {
              title: 'Ein Kürzel für hunderte Funktionen',
              text: 'Statt verschachtelte Menüs auswendig zu lernen, öffnest du mit `Strg+Shift+P` die **Command Palette** (erkennbar am `>` ganz links für Befehle – ohne `>` suchst du mit `Strg+P` nur Dateien). Tippst du `format`, schlägt VS Code sofort **`Format Document`** vor; `wrap` schaltet Zeilenumbruch um (**`Toggle Word Wrap`**).',
              analogy: 'Wie die Spotlight- oder Windows-Suche – nur speziell für jeden Knopf in VS Code.',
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
              text: 'Statt überall `console.log` einzufügen und später wieder löschen zu müssen, setzt du im Editor links einen **Breakpoint** (`F9`) und startest den Debugger mit `F5`. Der Debugger stoppt genau **vor** dieser Zeile und zeigt im Variablen-Inspektor alle aktuellen Werte live an.',
              pitfall: 'Der Breakpoint pausiert *bevor* die markierte Zeile ausgeführt wird – die neue Variable aus genau dieser Zeile existiert also erst einen Schritt später.',
              takeaway: 'Breakpoints (`F9`) + Start (`F5`) zeigen dir jeden Variablenwert live, ohne den Code umzuschreiben.',
              figure: 0,
            },
            {
              title: 'Step Over (F10), Step Into (F11) & Call Stack',
              text: 'Steht der Debugger am Breakpoint, steuerst du den Ablauf gezielt: **Step Over** (`F10`) führt die aktuelle Zeile komplett aus und springt zur nächsten Zeile. **Step Into** (`F11`) taucht in eine aufgerufene Funktion hinein, wenn du den Fehler dort vermutest. Im **Call Stack** links siehst du dabei genau, welche Funktion deine aktuelle Stelle aufgerufen hat.',
              takeaway: '`F10` (Step Over) geht eine Zeile weiter; `F11` (Step Into) steigt in die aufgerufene Funktion ein; der Call Stack zeigt die Aufrufkette.',
              check: {
                type: 'choice',
                q: 'Du stehst auf einem Funktionsaufruf und willst direkt zur nächsten Zeile weitergehen, OHNE in die Funktion hineinzuspringen. Welche Taste nutzt du?',
                options: ['F10 (Step Over)', 'F11 (Step Into)', 'F9 (Breakpoint)'],
                correct: 0,
                why: 'Step Over (`F10`) führt den Funktionsaufruf komplett aus und hält direkt auf der nächsten Zeile.',
              },
            },
          ],
          example: {
            problem: 'Summe in einer Schleife prüfen, wenn `i` den Wert 2 hat',
            steps: [
              'Klicke links neben Zeile 3 (`sum = sum + i`) oder drücke `F9`, um dort einen Breakpoint zu setzen',
              'Starte mit `F5`, bis der Debugger bei Zeile 3 hält, und geh per `F10` (Step Over) weiter',
              'Lies im Variablen-Inspektor ab, wie `sum` Schritt für Schritt von `0` auf `1`, `3` und `6` steigt',
            ],
            answer: 'Du erkennst Rechenfehler genau in dem Schleifendurchlauf, in dem sie entstehen.',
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
              prompt: 'Lukas möchte den Befehl „Format Document“ aufrufen, aber es klappt nicht. Wo liegt der Fehler?',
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
            {
              type: 'cloze',
              prompt: 'Ergänze die passenden Funktionstasten für den Debugger.',
              text: 'Mit {{1}} pausierst du eine Zeile per Breakpoint, {{2}} geht per Step Over zur nächsten Zeile und {{3}} taucht per Step Into in eine Funktion hinein.',
              gaps: [['F9'], ['F10'], ['F11']],
              distractors: ['F2', 'F1'],
              hints: ['Die drei direkt aufeinanderfolgenden Tasten F9, F10 und F11.'],
              explain: 'F9 setzt den Breakpoint, F10 springt eine Zeile weiter (Step Over) und F11 steigt in Funktionen ein (Step Into).',
            },
          ],
        }),
      },
      {
        id: 'sv-l1c',
        title: 'Multi-Cursor, Suche & Refactoring-Shortcuts',
        goal: 'Mit Multi-Cursor, projektweiter Suche und F2-Umbenennung blitzschnell und fehlerfrei Code ändern.',
        set: makeSet('sv-l1c-set', now, {
          kind: 'software',
          topic: 'Multi-Cursor, Suche & Refactoring in VS Code',
          intro: 'Statt zehn Zeilen von Hand abzutippen oder per Copy-Paste Fehler einzubauen, lässt du VS Code mehrere Stellen gleichzeitig bearbeiten.',
          style: 'classic',
          format: 'workshop',
          commands: [
            { cmd: 'Nächstes gleiches Wort markieren', shortcut: 'Ctrl+D', where: 'Editor', desc: 'Fügt dem Multi-Cursor das nächste identische Vorkommen hinzu' },
            { cmd: 'Im gesamten Projekt suchen', shortcut: 'Ctrl+Shift+F', where: 'Activity Bar → Suche', desc: 'Durchsucht alle Dateien im offenen Workspace' },
            { cmd: 'Symbol sicher umbenennen', shortcut: 'F2', where: 'Editor (Rename Symbol)', desc: 'Benennt Variablen/Funktionen semantisch über alle Dateien um' },
            { cmd: 'Zeile verschieben', shortcut: 'Alt+ArrowUp / Alt+ArrowDown', where: 'Editor', desc: 'Verschiebt die aktuelle Zeile ohne Ausschneiden hoch oder runter' },
          ],
          figures: [
            {
              caption: 'Wann welches Werkzeug in VS Code? Datei-Suche, Projekt-Suche und semantisches Refactoring im Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Suche & Refactoring in VS Code',
                columns: [
                  {
                    title: 'In einer Datei',
                    items: ['Strg+F: Suchen', 'Strg+H: Ersetzen', 'Strg+D: Multi-Cursor'],
                  },
                  {
                    title: 'Im ganzen Projekt',
                    items: ['Strg+Shift+F: Alle Dateien', 'Strg+Shift+H: Projekt-Ersetzen', 'Filter: z. B. *.ts'],
                  },
                  {
                    title: 'Sicher umbenennen',
                    items: ['F2: Rename Symbol', 'Kennt Scope & Imports', 'Zerstört keine Teilwörter'],
                  },
                ],
              },
            },
          ],
          bites: [
            {
              title: 'Multi-Cursor: Mehrfach gleichzeitig tippen',
              text: 'Setze den Cursor auf ein Wort und drücke `Strg+D` (macOS: `⌘+D`): VS Code markiert das Wort. Jeder weitere Druck auf `Strg+D` schnappt sich das **nächste identische Vorkommen**, sodass du mehrere Stellen gleichzeitig überschreibst! Für beliebige andere Zeilen setzt du mit `Alt+Klick` zusätzliche Cursor – und `Esc` kehrt wieder zu einem einzelnen Cursor zurück.',
              analogy: 'Wie ein Mehrfachstempel: Du änderst fünf Zeilen mit einem einzigen Tastendruck statt fünfmal Copy-Paste.',
              takeaway: '`Strg+D` wählt Schritt für Schritt identische Wörter; `Alt+Klick` setzt freie Cursor; `Esc` beendet Multi-Cursor.',
              check: {
                type: 'choice',
                q: 'Du willst das Wort `preis` dreimal hintereinander im selben Codeblock gleichzeitig in `netto` ändern. Was ist am schnellsten?',
                options: ['Wort markieren und zweimal Strg+D drücken, dann tippen', 'Das gesamte Projekt neu anlegen', 'Jede Zeile einzeln löschen und im Terminal neu schreiben'],
                correct: 0,
                why: 'Mit `Strg+D` erweiterst du die Auswahl gezielt um das nächste Vorkommen und bearbeitest alle drei gleichzeitig.',
              },
            },
            {
              title: 'Suchen & Ersetzen: Aktuelle Datei vs. ganzes Projekt',
              text: 'Mit `Strg+F` suchst du in der aktuellen Datei, mit `Strg+H` ersetzt du darin. Brauchst du eine Stelle irgendwo im gesamten Projekt, öffnet `Strg+Shift+F` (macOS: `⌘+Shift+F`) die **projektweite Suche** links in der Sidebar. Dort kannst du sogar Dateifilter wie `*.ts` setzen oder „Ganzes Wort“ aktivieren.',
              pitfall: 'Blindes „Alle ersetzen“ von kurzen Wörtern wie `id` verwandelt auch `width` in `wuserIdth` oder `valid` in `valuserId` – nutze deshalb die Option „Ganzes Wort“ oder direkt `F2`!',
              takeaway: '`Strg+F` sucht in der Datei; `Strg+Shift+F` sucht im gesamten Projekt.',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Um einen Funktionsnamen in allen Dateien deines Projekts zu finden, drückst du ___ + Shift + F.',
                answer: ['Strg', 'Ctrl'],
                options: ['Strg', 'Alt', 'Tab'],
                why: '`Strg+Shift+F` (macOS: `⌘+Shift+F`) öffnet die globale Projekt-Suche in der Sidebar.',
              },
            },
            {
              title: 'Sauberes Refactoring mit F2 & Zeilen-Bewegung',
              text: 'Wenn du eine Funktion, Variable oder Klasse wirklich **sicher umbenennen** willst, drückst du `F2` (*Rename Symbol*). VS Code versteht die Programmiersprache und passt nur echte Verwendungen samt Imports über alle Dateien an – Kommentare und Teilwörter bleiben heil. Und für schnelle Umbauten im Editor verschiebst du mit `Alt+↑` / `Alt+↓` die ganze Zeile ohne Ausschneiden, während `Shift+Alt+↓` sie sofort dupliziert.',
              takeaway: '`F2` benennt Symbole sprachbewusst um; `Alt+↑/↓` verschiebt Zeilen blitzschnell.',
              check: {
                type: 'tf',
                statement: 'Mit `F2` (Rename Symbol) benennt VS Code nur echte Verwendungen des Symbols um statt blind Teilwörter in Texten zu ersetzen.',
                answer: true,
                why: 'Rename Symbol nutzt den Sprachserver und kennt Gültigkeitsbereiche (Scopes) sowie Imports.',
              },
            },
          ],
          example: {
            problem: 'Eine Funktion `calc()` projektweit in `calculateTotal()` umbenennen und drei Zeilen im Objekt sortieren',
            steps: [
              'Cursor auf `calc` setzen, `F2` drücken, `calculateTotal` eintippen und mit `Enter` bestätigen',
              'Per `Strg+Shift+F` kurz kontrollieren, ob nirgends veraltete Aufrufe übrig sind',
              'Im Konfigurationsobjekt die Zeile `tax` per `Alt+↑` sauber nach oben schieben',
            ],
            answer: 'Alle Aufrufe und Imports sind fehlerfrei aktualisiert, ohne eine einzige Zeile von Hand abzutippen.',
          },
          tasks: [
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Markiere das nächste identische Vorkommen des aktuellen Worts für Multi-Cursor-Bearbeitung.',
              keys: ['Ctrl', 'D'],
              macKeys: ['Cmd', 'D'],
              context: 'VS Code Editor',
              hints: ['Strg + D (wie Duplicate selection).'],
              explain: 'Strg+D (⌘+D) fügt das nächste identische Vorkommen als weiteren Cursor hinzu.',
            },
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Öffne die projektweite Suche über alle Dateien im Workspace.',
              keys: ['Ctrl', 'Shift', 'F'],
              macKeys: ['Cmd', 'Shift', 'F'],
              context: 'VS Code',
              hints: ['Wie Strg+F, nur zusätzlich mit Shift für das gesamte Projekt.'],
              explain: 'Strg+Shift+F (⌘+Shift+F) durchsucht sämtliche Dateien des Projekts.',
            },
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Benenne eine Funktion oder Variable sprachbewusst über alle betroffenen Dateien um (Rename Symbol).',
              keys: ['F2'],
              context: 'VS Code Refactoring',
              hints: ['Dieselbe Funktionstaste wie beim Umbenennen von Dateien im Dateimanager.'],
              explain: 'F2 startet Rename Symbol und aktualisiert Definition, Aufrufe und Imports sicher.',
            },
            {
              type: 'spotError',
              prompt: 'Warum hat Jonas nach einer scheinbar simplen Umbenennung plötzlich 14 Syntaxfehler im Projekt?',
              steps: [
                'Jonas möchte die Variable `id` in `userId` umbenennen.',
                'Er nutzt „Alle ersetzen“ im Projekt ohne „Ganzes Wort“ und ersetzt blind `id` durch `userId`.',
                'Plötzlich heißen Eigenschaften wie `width` und `valid` jetzt `wuserIdth` und `valuserId`.',
              ],
              errorIndex: 1,
              fixes: [
                'Für Variablen- und Funktionsnamen sollte er `F2` (Rename Symbol) nutzen – dann werden nur echte Symbole geändert.',
                'Variablennamen dürfen in TypeScript maximal 2 Buchstaben lang sein.',
                'Er hätte erst den Explorer schließen müssen.',
              ],
              correctFix: 0,
              hints: ['Welcher VS-Code-Befehl kennt den Unterschied zwischen dem Symbol `id` und dem Wort `width`?'],
              explain: 'Textersetzung kennt keinen Code-Kontext; `F2` (Rename Symbol) benennt exakt das gemeinte Symbol um.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Aufgabe dem schnellsten VS-Code-Kürzel zu.',
              groups: ['Strg+D (Multi-Cursor)', 'Strg+Shift+F (Projekt-Suche)', 'F2 (Rename Symbol)'],
              items: [
                { text: 'Vier direkt untereinanderstehende Strings gleichzeitig editieren', group: 0 },
                { text: 'Nachschauen, in welchen Dateien die Route `/login` vorkommt', group: 1 },
                { text: 'Eine exportierte Funktion samt aller Imports im Repo umbenennen', group: 2 },
                { text: 'Alle `TODO`-Kommentare im ganzen Repository auflisten', group: 1 },
                { text: 'Eine lokale Konstante sicher umbenennen, ohne ähnliche Wörter zu treffen', group: 2 },
              ],
              hints: ['Direkt im Block = Multi-Cursor; Finden im Repo = Projekt-Suche; Sicher umbenennen = F2.'],
              explain: 'Die Kombination aus Strg+D, Strg+Shift+F und F2 deckt 90 % aller alltäglichen Editor-Aufgaben ab.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sv-st1-test', now, {
      kind: 'software',
      topic: 'Stufentest: VS Code Workbench, Debugger & Shortcuts',
      intro: 'Zeig, dass du Oberfläche, Command Palette, Debugger und Multi-Cursor sicher beherrschst.',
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
        {
          type: 'shortcut',
          mode: 'keys',
          prompt: 'Mit welchem Kürzel wählst du das nächste identische Vorkommen eines Worts als Multi-Cursor aus?',
          keys: ['Ctrl', 'D'],
          macKeys: ['Cmd', 'D'],
          hints: ['Strg + D'],
          explain: 'Strg+D (⌘+D) fügt das nächste identische Wort direkt zur Auswahl hinzu.',
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'sv-st2',
    name: 'Stufe 2: Git-Workflows im Terminal',
    goal: 'Repository anlegen, sauber committen, auf Branches arbeiten sowie mit Diff, Log & Restore/Revert sicher rückgängig machen.',
    sheet: `# Git im Terminal – Spickzettel

- **\`git init\`**: neues lokales Git-Repository im aktuellen Ordner starten (\`.git\`)
- **\`git status\`**: zeigt aktiven Branch, ungetrackte, geänderte & vorgemerkte (staged) Dateien
- **\`git add <datei>\`** / **\`git add .\`**: merkt Änderungen für den nächsten Commit vor
- **\`git commit -m "Nachricht"\`**: speichert einen dauerhaften Snapshot im Verlauf
- **\`git switch -c <branch>\`** / **\`git switch <branch>\`**: neuen Branch anlegen & wechseln bzw. zu bestehendem wechseln; **\`git branch\`** listet alle Branches
- **\`git diff\`** & **\`git log --oneline\`**: zeilenweise Änderungen vor dem Staging bzw. kompakte Commit-Historie ansehen
- **Sicher rückgängig:** \`git restore --staged <datei>\` (aus Staging nehmen, Datei bleibt!), \`git restore <datei>\` (lokale Änderungen verwerfen), \`git revert <hash>\` (sicherer Gegen-Commit für geteilte Historie)`,
    lessons: [
      {
        id: 'sv-l3',
        title: 'Repository starten & erster Commit',
        goal: 'Mit git init, git status, git add und git commit Änderungen sauber und nachvollziehbar speichern.',
        set: makeSet('sv-l3-set', now, {
          kind: 'software',
          topic: 'Git Basis-Workflow im Terminal',
          intro: 'Ein Commit entsteht in zwei klaren Schritten: erst bewusst vormerken (add), dann mit klarer Nachricht sichern (commit).',
          style: 'classic',
          format: 'workshop',
          commands: [
            { cmd: 'git init', where: 'Terminal', desc: 'Initialisiert ein neues Repository (.git Ordner)' },
            { cmd: 'git status', where: 'Terminal', desc: 'Zeigt Branch, untracked & vorgemerkte Dateien' },
            { cmd: 'git add .', where: 'Terminal', desc: 'Legt alle geänderten Dateien in die Staging Area' },
            { cmd: 'git commit -m "…"', where: 'Terminal', desc: 'Erstellt einen Snapshot mit Beschreibung' },
          ],
          figures: [
            {
              caption: 'Jede Änderung wandert in Git geordnet durch drei Stationen bis in die Historie.',
              diagram: gitZonesDiagram,
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Git-Spielwiese',
              cwd: '/home/learner/projekt',
              files: { 'README.md': '# Mein Projekt\n', 'app.ts': 'console.log("Hallo");\n' },
              starter: 'git status',
              ask: 'Probiere hier erst `git init`, danach `git status`, `git add app.ts` und `git commit -m "init"` aus.',
            },
          ],
          bites: [
            {
              title: 'Working Tree → Staging Area → Commit',
              text: 'Mit `git init` wird aus einem normalen Ordner ein Repository (erkennbar am versteckten `.git`-Ordner). Bevor `git commit -m "Nachricht"` einen dauerhaften Speicherpunkt (Snapshot) anlegt, wählst du mit `git add datei` (oder `git add .`) bewusst aus, was genau in die **Staging Area** kommt.',
              analogy: 'Wie ein Umzugskarton: Mit `git add` packst du gezielt Gegenstände in die Kiste (Staging), mit `git commit` klebst du das Paket zu und beschriftest es.',
              takeaway: 'Immer zuerst `git add …`, dann `git commit -m "…"`.',
              figure: 0,
              labIndex: 0,
            },
            {
              title: 'Mit `git status` nie blind arbeiten',
              text: '`git status` verändert nichts, sondern sagt dir jederzeit genau, auf welchem Branch du stehst und welche Dateien noch **untracked** (Git kennt sie noch nicht), **modified** (geändert, aber noch nicht vorgemerkt) oder schon **staged** (bereit für den Commit) sind.',
              takeaway: 'Wenn du unsicher bist: erst `git status` eintippen.',
              check: {
                type: 'tf',
                statement: '`git status` verändert Dateien im Projekt und legt automatisch einen Commit an.',
                answer: false,
                why: '`git status` ist ein reiner Lese-Befehl, der nur den aktuellen Zustand anzeigt.',
              },
            },
            {
              title: 'Gute Commit-Nachrichten & `.gitignore`',
              text: 'Statt vager Texte wie `"update"` oder `"fix"` beschreibst du im Commit kurz **was** und **warum** geändert wurde, z. B. `"feat: login form validation"` oder `"docs: setup steps"`. Halte Commits klein und thematisch sauber! Dateien, die nie ins Repo gehören (Passwörter in `.env`, riesige `node_modules/`), listest du in einer **`.gitignore`**-Datei auf.',
              pitfall: 'Einmal committete Passwörter oder API-Keys bleiben selbst nach späterem Löschen in der Git-Historie sichtbar – deshalb `.env` immer sofort in `.gitignore` eintragen!',
              takeaway: 'Kleine, klare Commits + `.gitignore` für Geheimnisse & Build-Ordner halten dein Repo sauber.',
              check: {
                type: 'choice',
                q: 'Welche Commit-Nachricht hilft dir und deinem Team drei Wochen später am meisten weiter?',
                options: [
                  '"fix: prevent negative cart quantity"',
                  '"stuff"',
                  '"update 2"',
                ],
                correct: 0,
                why: 'Eine präzise Commit-Nachricht erklärt sofort, welches Problem gelöst oder welches Feature ergänzt wurde.',
              },
            },
          ],
          example: {
            problem: 'README.md in einem neuen Repository committen',
            steps: [
              '`git init` legt das Repository im Projektordner an',
              '`git add README.md` legt die Datei in die Staging Area',
              '`git commit -m "docs: readme"` speichert den ersten Commit',
            ],
            answer: 'Der Commit erscheint dauerhaft in `git log`.',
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
            makeLabelTask(
              'Ordne die vier Stationen im Git-Commit-Ablauf den richtigen Feldern im Diagramm zu.',
              gitZonesDiagram,
              [0, 1, 2, 3],
              ['Von der bearbeiteten Datei über Staging und Snapshot bis zur Historie.'],
              'Working Tree → `git add` (Staging Area) → `git commit -m` (Snapshot) → Historie (`git log`).',
            ),
          ],
        }),
      },
      {
        id: 'sv-l4',
        title: 'Branches nutzen & sauber wechseln',
        goal: 'Mit git branch und git switch parallel an Features arbeiten, ohne main zu gefährden.',
        set: makeSet('sv-l4-set', now, {
          kind: 'software',
          topic: 'Git Branching im Team',
          intro: 'Branches trennen neue Features und Bugfixes sicher vom stabilen Hauptzweig (`main`).',
          style: 'classic',
          format: 'story',
          commands: [
            { cmd: 'git switch -c feature/login', where: 'Terminal', desc: 'Erstellt einen neuen Branch und wechselt sofort darauf' },
            { cmd: 'git switch main', where: 'Terminal', desc: 'Wechselt zurück auf den bestehenden Branch main' },
            { cmd: 'git branch', where: 'Terminal', desc: 'Listet alle lokalen Branches mit `*` beim aktiven' },
          ],
          figures: [
            {
              caption: 'Branches teilen Entwicklungsstränge sauber voneinander und lassen sich später wieder mergen.',
              diagram: { type: 'preset', preset: 'git_branching', title: 'Git Branching' },
            },
          ],
          bites: [
            {
              title: 'Warum nicht alles direkt auf `main`?',
              text: 'Der Branch `main` soll immer lauffähig bleiben. Für ein neues Feature oder einen Bugfix legst du deshalb mit `git switch -c feature/name` (oder klassisch `git checkout -b feature/name`) eine eigene Arbeitslinie an, auf der du gefahrlos experimentierst.',
              analogy: 'Wie ein separates Arbeitsblatt im Kopierer: Du skizzierst auf der Kopie und übernimmst erst das saubere Ergebnis ins Original.',
              takeaway: '`git switch -c <name>` erstellt den Branch und wechselt in einem Zug.',
              figure: 0,
            },
            {
              title: 'Wo bin ich gerade?',
              text: 'Der Befehl `git branch` (ohne Namen) zeigt alle lokalen Branches und markiert den aktiven mit `*`. In VS Code siehst du den aktiven Branch außerdem dauerhaft unten links in der **Statusleiste** – ein Klick darauf öffnet sogar ein schnelles Branch-Auswahlmenü.',
              takeaway: 'Ein Blick in die Statusleiste oder `git branch` verhindert Commits auf dem falschen Zweig.',
              check: {
                type: 'choice',
                q: 'Woran erkennst du in der Ausgabe von `git branch`, auf welchem Branch du gerade bist?',
                options: ['Am Sternchen `*` vor dem Branch-Namen', 'Der aktive Branch steht immer ganz unten', 'Der aktive Branch wird automatisch gelöscht'],
                correct: 0,
                why: '`git branch` markiert genau den aktuell ausgecheckten Branch mit `*`.',
              },
            },
            {
              title: 'Sicher zwischen bestehenden Branches wechseln',
              text: 'Um auf einen schon vorhandenen Branch zurückzukehren, tippst du `git switch main` (ohne `-c`, denn `-c` erstellt nur neue Branches). Prüfe vor dem Wechsel immer kurz `git status`: Sind noch ungespeicherte Änderungen offen, committe sie zuerst sauber auf deinem aktuellen Branch, damit sie nicht versehentlich mitwandern.',
              pitfall: 'Wer mitten in halbfertigen Änderungen den Branch wechselt, bekommt entweder eine Git-Fehlermeldung oder trägt versehentlich Feature-Code auf `main` hinüber.',
              takeaway: 'Vor `git switch main` immer erst `git status` prüfen und offene Arbeit sauber committen.',
              check: {
                type: 'tf',
                statement: 'Um auf einen bereits existierenden Branch `main` zurückzuwechseln, nutzt du `git switch main` (ohne `-c`).',
                answer: true,
                why: '`-c` steht für „create“ – für schon vorhandene Branches lässt du `-c` weg.',
              },
            },
          ],
          example: {
            problem: 'Auf einem frischen Feature-Branch arbeiten und danach sauber zu `main` zurückkehren',
            steps: [
              'Mit `git switch -c feat/header` neuen Branch anlegen und darauf wechseln',
              'In der Statusleiste bzw. per `git branch` prüfen, dass `* feat/header` aktiv ist',
              'Änderungen per `git add .` und `git commit -m "feat: header"` auf diesem Branch sichern und bei Bedarf mit `git switch main` zurückkehren',
            ],
            answer: '`main` bleibt sauber, bis das Feature fertig geprüft und gemerged wird.',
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
            {
              type: 'order',
              prompt: 'Bringe den sauberen Feature-Branch-Zyklus von Anfang bis Rückkehr auf `main` in die richtige Reihenfolge.',
              items: [
                'git switch -c feat/navbar',
                'Code ändern und mit git status prüfen',
                'git add . und git commit -m "feat: navbar"',
                'git switch main',
              ],
              hints: ['Erst neuen Branch erstellen, dann ändern, sichern, zurück zu main.'],
              explain: 'Erst nach dem Commit auf dem Feature-Branch wechselst du sauber zurück auf `main`.',
            },
          ],
        }),
      },
      {
        id: 'sv-l2c',
        title: 'Git Diff, Log & Änderungen sicher rückgängig machen',
        goal: 'Änderungen vor dem Commit mit git diff & git log prüfen und Fehler sicher per restore oder revert zurücknehmen.',
        set: makeSet('sv-l2c-set', now, {
          kind: 'software',
          topic: 'Git Diff, Log, Restore & Revert',
          intro: 'Fehler passieren jedem – mit `git diff`, `git log`, `git restore` und `git revert` behältst du jederzeit volle Kontrolle, ohne Arbeit zu verlieren.',
          style: 'classic',
          format: 'detective',
          commands: [
            { cmd: 'git diff', where: 'Terminal', desc: 'Zeigt zeilenweise Änderungen im Working Tree vor dem Staging' },
            { cmd: 'git log --oneline', where: 'Terminal', desc: 'Kompakte Commit-Historie mit Kurz-Hash und Nachricht' },
            { cmd: 'git restore --staged <datei>', where: 'Terminal', desc: 'Nimmt eine Datei aus der Staging Area zurück (Änderungen bleiben erhalten)' },
            { cmd: 'git restore <datei>', where: 'Terminal', desc: 'Verwirft lokale ungestagte Änderungen an einer Datei' },
            { cmd: 'git revert <hash>', where: 'Terminal', desc: 'Erstellt einen sicheren Gegen-Commit für bereits geteilte Commits' },
          ],
          figures: [
            {
              caption: 'Welcher Rückgängig-Befehl passt zu welcher Situation? Entscheidend ist, ob die Änderung schon committet und geteilt wurde.',
              diagram: {
                type: 'compare',
                title: 'Sicher rückgängig machen in Git',
                columns: [
                  {
                    title: 'Noch nicht committet',
                    items: ['git diff: erst genau prüfen', 'git restore --staged <datei>: aus Staging nehmen', 'git restore <datei>: lokale Editierung verwerfen'],
                  },
                  {
                    title: 'Bereits committet / geteilt',
                    items: ['git log --oneline: Commit-Hash finden', 'git revert <hash>: neuen Gegen-Commit bauen', 'Kein git reset --hard auf Team-Branches!'],
                  },
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Log- & Diff-Inspektor',
              cwd: '/home/learner/audit',
              files: { '.git/HEAD': 'main', 'app.ts': 'export const port = 3000;\n' },
              starter: 'git log',
              ask: 'Schau dir hier mit `git log`, `git status` und `git diff` den Zustand des Repositories an.',
            },
          ],
          bites: [
            {
              title: 'Änderungen prüfen mit `git diff` und `git log`',
              text: 'Bevor du committest, zeigt dir `git diff` zeilenweise genau, was du geändert hast: rot mit `-` für entfernte Zeilen, grün mit `+` für neue Zeilen. Mit `git log` (oder kompakt `git log --oneline`) siehst du die bisherige Commit-Historie samt eindeutigem Kurz-Hash (z. B. `82b1e04`), auf den du später gezielt verweisen kannst.',
              analogy: '`git diff` ist das Korrekturlesen vor dem Abschicken; `git log` ist das Logbuch aller bisherigen Speicherpunkte.',
              takeaway: '`git diff` prüft offene Zeilenänderungen; `git log --oneline` zeigt jeden Commit mit Kurz-Hash.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welcher Befehl zeigt dir vor dem Staging genau an, welche einzelnen Codezeilen du seit dem letzten Commit verändert hast?',
                options: ['git diff', 'git init', 'git branch'],
                correct: 0,
                why: '`git diff` vergleicht deinen aktuellen Working Tree zeilenweise mit dem letzten gespeicherten Stand.',
              },
            },
            {
              title: 'Lokal zurückrudern: `git restore --staged` vs. `git restore`',
              text: 'Hast du versehentlich die falsche Datei gestaged (z. B. eine unfertige Testdatei), holst du sie mit `git restore --staged datei.ts` aus der Staging Area zurück – dein Code in der Datei bleibt dabei **komplett erhalten**. Willst du hingegen alle ungesicherten Änderungen an einer Datei komplett verwerfen, setzt `git restore datei.ts` sie auf den letzten Commit zurück.',
              pitfall: '`git restore datei.ts` (ohne `--staged`) löscht lokale ungesicherte Änderungen unwiderruflich – im Zweifel immer erst `git diff` lesen!',
              takeaway: '`git restore --staged <datei>` = nur aus Staging holen (sicher); `git restore <datei>` = lokale Änderungen verwerfen.',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Um eine versehentlich mit `git add` vorgemerkte Datei wieder aus der Staging Area zu nehmen, ohne deinen Code zu löschen, nutzt du `git restore ___ datei.ts`.',
                answer: ['--staged'],
                options: ['--staged', '--hard', '--init'],
                why: 'Mit `--staged` wird nur das Vormerken rückgängig gemacht; deine Datei auf der Festplatte bleibt unberührt.',
              },
            },
            {
              title: 'Geteilte Commits sicher rückgängig: `git revert` statt `git reset --hard`',
              text: 'Ist ein fehlerhafter Commit bereits erstellt (und vielleicht sogar schon mit dem Team geteilt), nimmst du ihn mit `git revert <hash>` sauber zurück. Git löscht dabei **keine** Historie, sondern erstellt einen neuen Gegen-Commit, der exakt das Gegenteil tut. Finger weg von `git reset --hard` auf gemeinsamen Branches: Es radiert Commits aus der Geschichte und sorgt beim nächsten Synchronisieren im Team für Chaos.',
              takeaway: 'Für geteilte Commits immer `git revert <hash>` nutzen – es erhält eine ehrliche, konfliktfreie Historie.',
              check: {
                type: 'tf',
                statement: '`git revert <hash>` erstellt einen neuen Gegen-Commit und lässt die bisherige Git-Historie intakt.',
                answer: true,
                why: 'Genau deshalb ist `git revert` für gemeinsame Branches im Team die sichere Wahl.',
              },
            },
          ],
          example: {
            problem: 'Versehentlich `debug.log` gestaged und später einen fehlerhaften Commit `a4f9c21` auf `main` sicher rückgängig machen',
            steps: [
              'Mit `git status` erkennen, dass `debug.log` in der Staging Area liegt, und per `git restore --staged debug.log` wieder herausnehmen',
              'Mit `git log --oneline` den Kurz-Hash `a4f9c21` des fehlerhaften Commits ablesen',
              'Mit `git revert a4f9c21` einen sauberen Gegen-Commit erstellen, ohne die Team-Historie umzuschreiben',
            ],
            answer: 'Keine ungewollte Datei im Commit und der Fehler auf `main` ist nachvollziehbar behoben.',
          },
          tasks: [
            {
              type: 'terminal',
              prompt: 'Prüfe im Repository `/home/learner/loglab` zuerst mit `git status` den aktuellen Stand und sieh dir danach mit `git log` die bisherigen Commits an.',
              cwd: '/home/learner/loglab',
              files: { '.git/HEAD': 'main', 'server.ts': 'export const ok = true;\n' },
              checks: [
                { kind: 'commandRan', pattern: 'git status', label: 'Status geprüft (git status)' },
                { kind: 'commandRan', pattern: 'git log', label: 'Historie geprüft (git log)' },
              ],
              solution: 'git status && git log',
              hints: ['Tippe nacheinander `git status` und `git log` ein.'],
              explain: 'Mit `git status` und `git log` hast du in zwei Sekunden das komplette Lagebild.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Situation dem passenden Git-Befehl zu.',
              groups: ['git diff', 'git log --oneline', 'git restore --staged', 'git revert'],
              items: [
                { text: 'Vor dem Staging genau sehen, welche Codezeilen neu oder gelöscht sind', group: 0 },
                { text: 'Kompakte Liste aller bisherigen Commits und Kurz-Hashes anzeigen', group: 1 },
                { text: 'Eine zu früh per `git add` vorgemerkte Datei aus der Staging Area nehmen', group: 2 },
                { text: 'Einen bereits gepushten Bug-Commit sicher durch einen Gegen-Commit aufheben', group: 3 },
              ],
              hints: ['Prüfen = diff/log; Staging zurück = restore --staged; geteilten Commit aufheben = revert.'],
              explain: 'Jeder Befehl deckt genau eine Phase im Lebenszyklus einer Änderung ab.',
            },
            {
              type: 'spotError',
              prompt: 'Warum hat Saras Team nach ihrem Rückgängig-Versuch auf `main` plötzlich kaputte Historien?',
              steps: [
                'Auf dem gemeinsamen Branch `main` wurde gestern ein fehlerhafter Commit gepusht.',
                'Sara löscht diesen Commit heute auf `main` mit `git reset --hard HEAD~1` statt `git revert`.',
                'Bei allen anderen Teammitgliedern weicht die lokale `main`-Historie jetzt vom Server ab.',
              ],
              errorIndex: 1,
              fixes: [
                'Auf gemeinsamen Branches nutzt man `git revert <hash>`, damit ein sauberer Gegen-Commit entsteht, statt Historie zu löschen.',
                'Sie hätte `git init` neu ausführen müssen.',
                '`git log` löscht fehlerhafte Commits automatisch.',
              ],
              correctFix: 0,
              hints: ['Welcher Befehl macht Commits rückgängig, OHNE die Historie umzuschreiben?'],
              explain: '`git revert` fügt einen neuen Gegen-Commit hinzu und bricht die Historie anderer Teammitglieder nicht.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die beiden wichtigsten Sicherheitsregeln fürs Rückgängigmachen.',
              text: 'Um eine Datei aus der Staging Area zu holen, ohne Änderungen zu verlieren, tippst du {{1}} `datei.ts`; für einen bereits geteilten Commit nutzt du {{2}} `<hash>`.',
              gaps: [['git restore --staged'], ['git revert']],
              distractors: ['git reset --hard', 'git init'],
              hints: ['Erst Staging zurücknehmen, dann Gegen-Commit für geteilte Historie.'],
              explain: '`git restore --staged` schützt lokale Arbeit; `git revert` schützt die Team-Historie.',
            },
            {
              type: 'scenario',
              prompt: 'Du hast versehentlich `test-secret.txt` mit `git add .` gestaged und merkst gleichzeitig, dass der gestrige Commit auf `main` einen Rechenfehler enthält.',
              start: 's0',
              nodes: [
                {
                  id: 's0',
                  text: 'Zuerst liegt `test-secret.txt` noch in der Staging Area (noch nicht committet). Wie nimmst du sie sicher raus?',
                  choices: [
                    { text: '`git restore --staged test-secret.txt` ausführen', next: 's1', score: 2, feedback: 'Perfekt – sie ist raus aus dem Commit, ohne dass du etwas verlierst.' },
                    { text: 'Einfach trotzdem committen und später ignorieren', next: 's1', score: 0, feedback: 'Schlechte Idee: Geheimnisse gehören gar nicht erst in die Git-Historie!' },
                  ],
                },
                {
                  id: 's1',
                  text: 'Jetzt willst du den gestrigen, schon geteilten Commit `c91ab02` auf `main` rückgängig machen. Welcher Befehl ist sicher?',
                  choices: [
                    { text: '`git revert c91ab02` für einen sauberen Gegen-Commit', next: 'end', score: 2, feedback: 'Genau richtig – so bleibt die Historie fürs ganze Team stabil!' },
                    { text: '`git reset --hard` auf dem geteilten `main`', next: 'end', score: 0, feedback: 'Riskant: Das löscht gemeinsame Historie und verursacht Konflikte im Team.' },
                  ],
                },
                { id: 'end', text: 'Beide Probleme sauber gelöst, ohne Daten oder Historie zu zerstören!', choices: [] },
              ],
              hints: ['Ungesichertes aus Staging mit `--staged`, geteilte Commits mit `revert`.'],
              explain: 'Klares Trennen von Staging-Korrektur und historienfreundlichem `git revert` verhindert Panikmomente.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sv-st2-test', now, {
      kind: 'software',
      topic: 'Stufentest: Git, Branches, Diff & Rückgängig',
      intro: 'Zeig, dass du Repo-Start, Commits, Branch-Wechsel sowie Diff/Log/Restore/Revert sicher beherrschst.',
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
        {
          type: 'classify',
          prompt: 'Ordne jeden Git-Befehl seinem genauen Einsatzzweck zu.',
          groups: ['git diff', 'git restore --staged', 'git revert'],
          items: [
            { text: 'Zeilenweise Änderungen vor dem Commit anzeigen', group: 0 },
            { text: 'Datei wieder aus der Staging Area entfernen (Code bleibt)', group: 1 },
            { text: 'Bereits geteilten Commit durch neuen Gegen-Commit rückgängig machen', group: 2 },
          ],
          hints: ['Diff = prüfen; restore --staged = unstage; revert = sicherer Gegen-Commit.'],
          explain: 'Diese drei Befehle machen deinen Git-Alltag entspannt und fehlertolerant.',
        },
      ],
    }),
  };

  const s3: Stage = {
    id: 'sv-s3',
    name: 'Stufe 3: Team-Workflows, Merge-Konflikte & Extensions',
    goal: 'Merge-Konflikte souverän auflösen, über Remotes & Pull Requests im Team arbeiten und VS Code professionell konfigurieren.',
    sheet: `# VS Code & Git Stufe 3 – Spickzettel

- **Merge-Konflikte:** Marker \`<<<<<<< HEAD\` (dein Stand), \`=======\` (Trennlinie), \`>>>>>>> branch\` (eingehender Stand) → Code bereinigen, Marker löschen, testen, \`git add <datei>\`, \`git commit\` (Notausgang: \`git merge --abort\`)
- **Remote & Team:** \`git clone <url>\` (erstmalig holen), \`git fetch\` (nur herunterladen/prüfen), \`git pull\` (fetch + merge), \`git push -u origin <branch>\` (hochladen & Upstream merken)
- **Pull Requests (PR):** Feature-Branch pushen → PR öffnen → Code Review & automatische Tests → erst nach Freigabe in \`main\` mergen
- **VS Code Profi-Setup:** \`Strg+Shift+X\` (Extensions), \`Strg+,\` (Settings: User vs. Workspace \`.vscode/settings.json\`), \`.vscode/tasks.json\` & \`.vscode/launch.json\`, **Conditional Breakpoints** (Rechtsklick im Gutter) & **Watch**-Panel`,
    lessons: [
      {
        id: 'sv-l5',
        title: 'Merge-Konflikte sauber verstehen & lösen',
        goal: 'Konflikt-Marker sicher lesen, Änderungen gezielt kombinieren und den Merge fehlerfrei abschließen.',
        set: makeSet('sv-l5-set', now, {
          kind: 'software',
          topic: 'Git Merge-Konflikte in VS Code lösen',
          intro: 'Ein Merge-Konflikt ist kein Absturz, sondern nur Gits höfliche Frage: „Beide Branches haben dieselbe Zeile geändert – welche Fassung willst du?“',
          style: 'discovery',
          format: 'detective',
          hook: {
            title: 'Erst einschätzen: Wann streikt Git beim Mergen?',
            text: 'Zwei Teammitglieder arbeiten auf getrennten Branches. Person A bearbeitet Zeile 5 in `header.ts`, Person B bearbeitet Zeile 40 in `footer.ts`. Entsteht beim Zusammenführen (`git merge`) automatisch ein Merge-Konflikt?',
            analogy: 'Solange zwei Personen an völlig verschiedenen Seiten eines Buches schreiben, lassen sich die Seiten mühelos zusammenheften.',
            check: {
              type: 'tf',
              statement: 'Änderungen in zwei völlig verschiedenen Dateien (`header.ts` und `footer.ts`) lösen beim Mergen automatisch einen Merge-Konflikt aus.',
              answer: false,
              why: 'Git kombiniert Änderungen in verschiedenen Dateien oder weit getrennten Zeilen vollautomatisch – ein Konflikt entsteht nur bei widersprüchlichen Änderungen an derselben Stelle.',
            },
          },
          commands: [
            { cmd: 'git merge <branch>', where: 'Terminal', desc: 'Führt die Commits eines anderen Branches in den aktuellen Branch ein' },
            { cmd: 'git merge --abort', where: 'Terminal', desc: 'Bricht einen laufenden Merge ab und stellt den Stand davor wieder her' },
            { cmd: 'Accept Current / Incoming / Both', where: 'VS Code Editor / Merge Editor', desc: 'Übernimmt per Klick eine oder beide Varianten im Konfliktblock' },
          ],
          figures: [
            {
              caption: 'In vier ruhigen Schritten löst du jeden Merge-Konflikt – ganz ohne Panik.',
              diagram: mergeConflictDiagram,
            },
          ],
          bites: [
            {
              title: 'Wann entsteht ein Merge-Konflikt überhaupt?',
              text: 'Wenn du per `git merge feat/preis` zwei Branches zusammenführst, verbindet Git fast alles automatisch. Ein **Merge-Konflikt** entsteht erst dann, wenn beide Branches exakt **dieselbe Zeile** unterschiedlich geändert haben (oder einer eine Datei gelöscht hat, die der andere noch bearbeitet). Git pausiert den Merge dann gezielt, damit kein Code stillschweigend verloren geht.',
              analogy: 'Wie zwei Redakteure, die denselben Satz im Manuskript auf zwei verschiedene Arten umformuliert haben – ein Mensch muss kurz entscheiden.',
              takeaway: 'Ein Merge-Konflikt schützt dich vor Datenverlust, wenn dieselbe Stelle zweimal anders geändert wurde.',
              check: {
                type: 'tf',
                statement: 'Ein Merge-Konflikt bedeutet, dass dein Repository kaputt ist und neu geklont werden muss.',
                answer: false,
                why: 'Git hält lediglich an der betroffenen Datei an, bis du entschieden hast, welcher Code bleiben soll.',
              },
            },
            {
              title: 'Konflikt-Marker lesen: `<<<<<<<`, `=======`, `>>>>>>>`',
              text: 'In einer Konfliktdatei setzt Git drei klare Textmarker: Zwischen `<<<<<<< HEAD` und `=======` steht deine aktuelle Version (*Current Change*). Zwischen `=======` und `>>>>>>> feature` steht die hereinkommende Version (*Incoming Change*). In VS Code erscheinen darüber bequeme Klick-Links (*Accept Current*, *Accept Incoming*, *Accept Both*) – oder du öffnest den dreispaltigen **Merge Editor**.',
              pitfall: 'Wenn auch nur eine einzige Marker-Zeile wie `=======` oder `>>>>>>>` in der Datei stehen bleibt, bricht der Compiler bzw. Build sofort mit einem Syntaxfehler ab!',
              takeaway: 'Oben (`<<<<<<< HEAD`) = dein aktueller Branch; unten (`>>>>>>> branch`) = hereinkommender Branch; alle Marker müssen am Ende weg.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher Code steht in einem Git-Konfliktblock zwischen `<<<<<<< HEAD` und `=======`?',
                options: [
                  'Die Version deines aktuell ausgecheckten Branches (Current Change)',
                  'Die gelöschte Datei aus `.gitignore`',
                  'Die Version des hereinkommenden Branches (Incoming Change)',
                ],
                correct: 0,
                why: '`HEAD` zeigt immer auf deinen aktuellen Branch (Current Change); der eingehende Branch steht unterhalb von `=======`.',
              },
            },
            {
              title: 'Auflösen, testen & abschließen (oder abbrechen)',
              text: 'Hast du den gewünschten Code gewählt (oft auch eine sinnvolle Kombination aus beiden) und **alle Marker entfernt**, prüfst du die Datei kurz mit Tests oder im Editor. Danach meldest du Git mit `git add <datei>`, dass der Konflikt gelöst ist, und schließt den Vorgang mit `git commit` ab. Bist du mitten drin unsicher, bringt dich `git merge --abort` jederzeit sauber auf den Ausgangszustand zurück.',
              takeaway: 'Lösen → Marker weg → testen → `git add <datei>` → `git commit` (Notausgang: `git merge --abort`).',
              check: {
                type: 'gap',
                prompt: 'Wenn du einen laufenden Merge mit Konflikten komplett abbrechen und zum sauberen Ausgangsstand zurückkehren willst, tippst du `git merge ___`.',
                answer: ['--abort'],
                options: ['--abort', '--staged', '--init'],
                why: '`git merge --abort` bricht den laufenden Merge sauber ab und stellt alle Dateien wieder her.',
              },
            },
          ],
          example: {
            problem: 'Merge-Konflikt in `config.ts` zwischen `HEAD` (`port = 3000`) und `feat/docker` (`port = 8080`) lösen',
            steps: [
              'In `config.ts` die Marker `<<<<<<< HEAD`, `=======`, `>>>>>>> feat/docker` prüfen',
              'Auf `const port = Number(process.env.PORT ?? 8080);` einigen und sämtliche Marker-Zeilen löschen',
              'Kurz testen, dann `git add config.ts` und `git commit` ausführen',
            ],
            answer: 'Der Merge-Commit ist abgeschlossen, `config.ts` kompiliert sauber und beide Anforderungen sind erfüllt.',
          },
          tasks: [
            {
              type: 'order',
              prompt: 'Bringe die Schritte zum Lösen eines Merge-Konflikts in die richtige Reihenfolge.',
              items: [
                'Konfliktdatei öffnen und beide Varianten (Current vs. Incoming) verstehen',
                'Gewünschten Code behalten und alle Marker (<<<, ===, >>>) restlos entfernen',
                'Datei speichern und kurz testen',
                'git add <datei> und git commit ausführen',
              ],
              hints: ['Erst verstehen & bereinigen, dann testen, erst danach stagen und committen.'],
              explain: 'Erst wenn alle Marker entfernt sind und der Code läuft, schließt du mit `git add` + `git commit` ab.',
            },
            {
              type: 'spotError',
              prompt: 'Warum startet die App nach dem Lösen eines Merge-Konflikts mit einem Syntaxfehler?',
              steps: [
                'Tim öffnet `config.ts` mit einem Merge-Konflikt und löscht die alte Zeile unter `<<<<<<< HEAD`.',
                'Er vergisst jedoch die Trennzeile `=======` und `>>>>>>> feat/api` zu löschen und führt direkt `git add config.ts` und `git commit` aus.',
                'Beim nächsten Build meldet TypeScript sofort `Expression expected` in `config.ts`.',
              ],
              errorIndex: 1,
              fixes: [
                'Alle drei Konflikt-Marker (`<<<<<<<`, `=======`, `>>>>>>>`) müssen vor dem Speichern, Testen und Committen vollständig entfernt werden.',
                'Merge-Konflikte dürfen niemals mit `git add` gestaged werden.',
                'Man muss nach jedem Merge `git init` neu ausführen.',
              ],
              correctFix: 0,
              hints: ['Schau genau, welche Textzeilen in `config.ts` zurückgeblieben sind!'],
              explain: 'Git-Konfliktmarker sind normaler Text in der Datei – vergessene Marker brechen jede Programmiersprache.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die fehlenden Elemente rund um Merge-Konflikte.',
              text: 'Unter {{1}} steht dein aktueller Branch-Stand; nach dem Bereinigen markierst du die Datei mit {{2}} als gelöst, oder brichst im Notfall mit {{3}} ab.',
              gaps: [['<<<<<<< HEAD'], ['git add'], ['git merge --abort']],
              distractors: ['git branch', 'git init'],
              hints: ['HEAD-Marker, Staging-Befehl und Merge-Abbruch.'],
              explain: '`<<<<<<< HEAD` zeigt deinen Stand, `git add` bestätigt die Lösung und `git merge --abort` setzt alles zurück.',
            },
            makeLabelTask(
              'Ordne die vier Phasen der Konfliktlösung den richtigen Boxen im Ablaufdiagramm zu.',
              mergeConflictDiagram,
              [0, 1, 2, 3],
              ['Von den Markern über die Code-Auswahl bis zum Abschluss-Commit.'],
              'Konflikt-Marker lesen → Ziel-Code wählen → Marker entfernen & testen → `git add & git commit`.',
            ),
            {
              type: 'scenario',
              prompt: 'Beim `git merge feat/rabatt` meldet Git einen Konflikt in `preis.ts`. Du siehst eine neue Rabattzeile im eingehenden Branch und eine neue Steuerzeile in deinem aktuellen Branch.',
              start: 's0',
              nodes: [
                {
                  id: 's0',
                  text: 'Beide Änderungen (Steuer UND Rabatt) werden im Produkt gebraucht. Wie gehst du in VS Code vor?',
                  choices: [
                    { text: 'Beide sinnvollen Änderungen kombinieren (Accept Both / manuell zusammenführen) und alle Marker entfernen', next: 's1', score: 2, feedback: 'Stark! Konfliktlösung heißt oft: beide sinnvollen Teile sauber verbinden.' },
                    { text: 'Blind „Accept Current“ klicken, damit der Konflikt schnell verschwindet', next: 's1', score: 0, feedback: 'Achtung: Dann geht die Rabattfunktion deines Teammitglieds spurlos verloren!' },
                  ],
                },
                {
                  id: 's1',
                  text: 'Die Datei `preis.ts` ist sauber bereinigt und alle Tests laufen grün. Wie beendest du den Merge?',
                  choices: [
                    { text: '`git add preis.ts` und danach `git commit`', next: 'end', score: 2, feedback: 'Perfekt abgeschlossen – sauberer Merge-Commit!' },
                    { text: '`git merge --abort` ausführen', next: 'end', score: 0, feedback: '`--abort` verwirft deine ganze gerade erledigte Lösung wieder!' },
                  ],
                },
                { id: 'end', text: 'Konflikt professionell ohne Funktionsverlust gelöst!', choices: [] },
              ],
              hints: ['Prüfe immer, ob beide Änderungen zusammen gebraucht werden, und schließe erst nach Tests per `add` + `commit` ab.'],
              explain: 'Ruhiges Lesen beider Seiten, vollständiges Entfernen der Marker, Testen und `git add` + `git commit` lösen jeden Konflikt sicher.',
            },
          ],
        }),
      },
      {
        id: 'sv-l6',
        title: 'Remote, Push, Pull & Pull Requests',
        goal: 'Lokale Repos mit einem Remote (origin) synchronisieren und Änderungen sicher über Pull Requests ins Team bringen.',
        set: makeSet('sv-l6-set', now, {
          kind: 'software',
          topic: 'Git Remote-Workflow & Pull Requests',
          intro: 'Allein auf dem Laptop reicht lokales Git – im Team verbindest du dein Repository über `origin` mit GitHub/GitLab und Pull Requests.',
          style: 'classic',
          format: 'story',
          commands: [
            { cmd: 'git clone <url>', where: 'Terminal', desc: 'Lädt ein bestehendes Remote-Repository komplett lokal herunter' },
            { cmd: 'git fetch', where: 'Terminal', desc: 'Holt neue Stände vom Server, ohne deinen lokalen Branch zu verändern' },
            { cmd: 'git pull', where: 'Terminal', desc: 'Holt neue Remote-Commits (fetch) und führt sie direkt lokal zusammen' },
            { cmd: 'git push -u origin <branch>', where: 'Terminal', desc: 'Lädt deinen Branch hoch und verknüpft ihn mit dem Remote-Zweig' },
          ],
          figures: [
            {
              caption: 'Zusammenspiel von lokalem Repository, Remote-Server (`origin`) und Team-Review per Pull Request.',
              diagram: {
                type: 'scene',
                title: 'Lokal ↔ Remote (origin) & Pull Request',
                actors: [
                  { id: 'local', label: 'Dein Laptop (Lokal)', sub: 'main & feat/login' },
                  { id: 'remote', label: 'Remote (origin)', sub: 'GitHub / GitLab' },
                  { id: 'pr', label: 'Pull Request', sub: 'Review & CI-Tests' },
                ],
                arrows: [
                  { from: 'local', to: 'remote', label: 'git push -u origin' },
                  { from: 'remote', to: 'local', label: 'git fetch / pull' },
                  { from: 'remote', to: 'pr', label: 'Review → Merge in main' },
                ],
              },
            },
          ],
          bites: [
            {
              title: 'Lokal vs. Remote (`origin`) & `git clone`',
              text: 'Git ist verteilt: Auf deinem Rechner liegt ein vollwertiges **lokales Repository** mit eigener Historie. Der zentrale Server (z. B. GitHub oder GitLab) heißt standardmäßig **`origin`** (*Remote*). Steigst du neu in ein bestehendes Projekt ein, holst du dir mit `git clone <url>` eine komplette Arbeitskopie inklusive Verknüpfung zu `origin`.',
              analogy: 'Dein lokales Repo ist dein persönliches Notizbuch am Schreibtisch; `origin` ist das gemeinsame Team-Archiv, über das alle ihre Ergebnisse austauschen.',
              takeaway: '`origin` ist der Standardname fürs Remote-Repo; `git clone <url>` lädt ein Projekt beim ersten Mal herunter.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welchen Befehl nutzt du, wenn du ein bestehendes Team-Repository zum allerersten Mal von GitHub auf deinen Laptop holen willst?',
                options: ['git clone <url>', 'git push', 'git restore'],
                correct: 0,
                why: '`git clone <url>` lädt Code, Historie und die `origin`-Verbindung in einem Zug herunter.',
              },
            },
            {
              title: '`git fetch`, `git pull` und `git push` sauber unterscheiden',
              text: 'Mit `git fetch` lädst du neue Commits vom Server herunter, **ohne** deinen aktuellen Branch anzufassen – ideal, um erst in Ruhe zu schauen, was passiert ist. `git pull` kombiniert `git fetch` + direktes Zusammenführen in deinen Branch. Umgekehrt lädt `git push -u origin feat/login` deinen neuen Feature-Branch hoch; dank `-u` (Upstream) reicht danach auf diesem Branch ein kurzes `git push`.',
              pitfall: 'Bevor du einen neuen Feature-Branch startest, aktualisiere immer zuerst `main` mit `git pull` – sonst baust du auf veraltetem Code auf und riskierst unnötige Merge-Konflikte!',
              takeaway: '`fetch` = nur holen; `pull` = holen + einbauen; `push -u origin <branch>` = hochladen & verknüpfen.',
              check: {
                type: 'gap',
                prompt: 'Um neue Änderungen vom Server herunterzuladen, OHNE sie sofort in deinen lokalen Branch einzubauen, nutzt du `git ___`.',
                answer: ['fetch'],
                options: ['fetch', 'push', 'init'],
                why: '`git fetch` aktualisiert nur die Remote-Tracking-Infos, während `git pull` zusätzlich direkt mergt.',
              },
            },
            {
              title: 'Pull Requests (PR) & Code Review im Team',
              text: 'In professionellen Teams pusht niemand ungeprüft direkt auf `main`. Stattdessen lädst du deinen Feature-Branch hoch und eröffnest auf GitHub/GitLab einen **Pull Request** (auch *Merge Request*). Dort sieht das Team übersichtlich dein Diff, automatische Tests (CI) laufen durch, Kollegen hinterlassen gezielte Zeilen-Kommentare, und erst nach dem grünen Haken wird dein Branch sauber in `main` gemerged.',
              takeaway: 'Feature-Branch → `git push -u origin` → Pull Request → Review & Tests → Merge in `main`.',
              check: {
                type: 'tf',
                statement: 'Ein Pull Request ermöglicht Code Review und automatische Tests, bevor ein Feature-Branch in `main` übernommen wird.',
                answer: true,
                why: 'So landen Bugs und Stilfehler gar nicht erst auf dem stabilen Hauptzweig.',
              },
            },
          ],
          example: {
            problem: 'Ein neues Feature sicher auf dem aktuellen Team-Stand entwickeln und zur Prüfung einreichen',
            steps: [
              'Auf `main` wechseln (`git switch main`) und mit `git pull` den neuesten Team-Stand holen',
              'Neuen Branch starten (`git switch -c feat/suche`), Änderungen testen und sauber committen',
              'Mit `git push -u origin feat/suche` hochladen und im Browser einen Pull Request mit kurzer Beschreibung öffnen',
            ],
            answer: 'Das Team kann dein Diff prüfen, Tests laufen grün und `main` bleibt jederzeit stabil.',
          },
          tasks: [
            {
              type: 'order',
              prompt: 'Ordne den kompletten Team-Workflow vom aktuellen `main` bis zum geprüften Pull Request.',
              items: [
                'Auf main mit git pull den neuesten Stand holen',
                'Feature-Branch mit git switch -c feat/profil anlegen',
                'Änderungen per git add und git commit sichern',
                'Branch mit git push -u origin feat/profil hochladen',
                'Pull Request für Code Review & automatische Tests öffnen',
              ],
              hints: ['Erst lokal aktualisieren, dann verzweigen, committen, pushen, PR öffnen.'],
              explain: 'Diese fünf Schritte sind der weltweite Standard-Workflow in Software-Teams.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Aufgabe dem passenden Remote-Befehl zu.',
              groups: ['git clone', 'git fetch', 'git pull', 'git push -u origin'],
              items: [
                { text: 'Ein fremdes Projekt zum ersten Mal komplett herunterladen', group: 0 },
                { text: 'Neue Server-Commits herunterladen, ohne den eigenen Branch zu verändern', group: 1 },
                { text: 'Aktuelle Team-Änderungen herunterladen und sofort in `main` einbauen', group: 2 },
                { text: 'Einen frisch erstellten Feature-Branch erstmals auf den Server laden', group: 3 },
              ],
              hints: ['Erstkopie = clone; nur schauen = fetch; holen+einbauen = pull; hochladen = push.'],
              explain: 'Wer `fetch`, `pull`, `push` und `clone` sauber trennt, verliert nie die Übersicht über Lokal vs. Remote.',
            },
            {
              type: 'multi',
              prompt: 'Welche Vorteile bringt ein Pull Request gegenüber direktem Pushen auf `main`?',
              options: [
                'Teammitglieder können Zeilen kommentieren und Bugs vor dem Merge entdecken',
                'Automatische Tests und Builds können vor der Freigabe geprüft werden',
                'Man braucht nie wieder `git commit` auszuführen',
                'Änderungen bleiben als nachvollziehbare Diskussion dokumentiert',
              ],
              correct: [0, 1, 3],
              hints: ['3 von 4 Aussagen sind echte Stärken von Pull Requests.'],
              explain: 'Pull Requests verbessern Codequalität, Wissensaustausch und Stabilität von `main`.',
            },
            {
              type: 'spotError',
              prompt: 'Warum hat Ben beim Eröffnen seines Pull Requests plötzlich 18 unnötige Merge-Konflikte?',
              steps: [
                'Ben startet Montagfrüh ein neues Feature auf seinem lokalen `main`-Branch.',
                'Er legt direkt `git switch -c feat/filter` an, ohne `main` seit zwei Wochen per `git pull` aktualisiert zu haben.',
                'Als er Freitag pusht, überschneiden sich viele Dateien mit längst gemergten Team-Änderungen.',
              ],
              errorIndex: 1,
              fixes: [
                'Vor jedem neuen Feature-Branch sollte man auf `main` zuerst `git pull` ausführen, um auf dem aktuellsten Stand zu starten.',
                'Er hätte `git init` auf `main` ausführen müssen.',
                'Feature-Branches dürfen maximal 1 Datei ändern.',
              ],
              correctFix: 0,
              hints: ['Auf welchem zeitlichen Stand lag Bens lokales `main`?'],
              explain: 'Ein kurzes `git pull` auf `main` vor dem Abzweigen spart Stunden an vermeidbaren Konflikten.',
            },
            {
              type: 'explain',
              prompt: 'Erkläre einer neuen Kollegin kurz den Unterschied zwischen `git fetch` und `git pull` und warum Teams Pull Requests nutzen.',
              concept: 'git fetch vs. git pull & Zweck von Pull Requests',
              audience: 'eine neue Entwicklerin im Team',
              keyPoints: [
                { criterion: 'Unterscheidet `git fetch` (nur herunterladen ohne lokalen Branch zu ändern) von `git pull` (fetch + direktes Zusammenführen)', points: 2 },
                { criterion: 'Erklärt, dass Pull Requests Code Review, Diskussion und Tests vor dem Merge in `main` ermöglichen', points: 2 },
              ],
              solution: '`git fetch` holt neue Stände vom Server (`origin`) nur zur Ansicht herunter, ohne deinen lokalen Branch anzufassen; `git pull` führt sie zusätzlich sofort in deinen Branch zusammen. Über einen Pull Request lädst du deinen Feature-Branch hoch, sodass das Team das Diff prüfen, kommentieren und automatische Tests abwarten kann, bevor `main` verändert wird.',
              hints: ['Denk an „nur schauen vs. sofort einbauen“ und an das Vier-Augen-Prinzip vor `main`.'],
            },
          ],
        }),
      },
      {
        id: 'sv-l7',
        title: 'Extensions, Settings, Tasks & Profi-Debugging',
        goal: 'VS Code mit Extensions, Workspace-Settings, Tasks und Conditional Breakpoints professionell einrichten.',
        set: makeSet('sv-l7-set', now, {
          kind: 'software',
          topic: 'Extensions, Settings, Tasks & Profi-Debugging in VS Code',
          intro: 'Mit dem richtigen Setup formatiert VS Code automatisch im Team-Stil, startet Build-Tasks per Tastendruck und stoppt im Debugger exakt am fehlerhaften Schleifenwert.',
          style: 'classic',
          format: 'workshop',
          commands: [
            { cmd: 'Extensions öffnen', shortcut: 'Ctrl+Shift+X', where: 'Activity Bar → Extensions', desc: 'Installiert gezielt Sprachpakete, Linter und Formatter' },
            { cmd: 'Einstellungen öffnen', shortcut: 'Ctrl+,', where: 'Datei → Einstellungen', desc: 'Öffnet User Settings und Workspace Settings' },
            { cmd: '.vscode/settings.json', where: 'Projektordner', desc: 'Teilt einheitliche Editor-Regeln mit dem gesamten Team' },
            { cmd: '.vscode/tasks.json & launch.json', where: 'Projektordner', desc: 'Definiert Build-/Test-Tasks und fertige F5-Debug-Profile' },
          ],
          figures: [
            {
              caption: 'Persönliche Vorlieben gehören in die User Settings – verbindliche Projektregeln ins gemeinsame `.vscode/`-Verzeichnis.',
              diagram: {
                type: 'compare',
                title: 'User Settings vs. Workspace Settings',
                columns: [
                  {
                    title: 'User Settings (persönlich)',
                    items: ['Gelten für alle deine Projekte', 'Farbtheme & Schriftgröße', 'Eigene Tastenkürzel'],
                  },
                  {
                    title: 'Workspace (.vscode/settings.json)',
                    items: ['Liegen direkt im Git-Repo', 'Einrückung & Formatter-Regeln', 'Für das ganze Team identisch'],
                  },
                ],
              },
            },
          ],
          bites: [
            {
              title: 'Extensions gezielt wählen & Settings sauber trennen',
              text: 'Mit `Strg+Shift+X` (macOS: `⌘+Shift+X`) öffnest du das **Extensions**-Panel für Sprachunterstützung, Linter (z. B. ESLint) oder Formatter (z. B. Prettier). Mit `Strg+,` (macOS: `⌘+,`) öffnest du die **Einstellungen**: **User Settings** gelten nur für dich über alle Projekte (z. B. Farbtheme, Schriftgröße), während **Workspace Settings** in `.vscode/settings.json` liegen, mit ins Git-Repo wandern und für das ganze Team gelten.',
              pitfall: 'Zu viele ungenutzte Extensions machen VS Code träge – installiere nur geprüfte Erweiterungen mit guten Bewertungen und deaktiviere projektfremde Extensions je Workspace.',
              takeaway: '`Strg+Shift+X` = Extensions; `Strg+,` = Settings (persönlich = User, Team-Regeln = `.vscode/settings.json`).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wo speicherst du die Regel „2 Leerzeichen Einrückung & Format on Save“, damit automatisch alle Teammitglieder im Projekt sie nutzen?',
                options: [
                  'In den Workspace Settings (`.vscode/settings.json`)',
                  'Nur in deinem persönlichen Farbtheme',
                  'In einer `.gitignore`-Datei',
                ],
                correct: 0,
                why: 'Workspace Settings in `.vscode/settings.json` gelten gezielt fürs Projekt und werden über Git mit dem Team geteilt.',
              },
            },
            {
              title: 'Automatisierung mit `tasks.json` und `launch.json`',
              text: 'Im selben `.vscode/`-Ordner legst du zwei weitere Profi-Dateien ab: `.vscode/tasks.json` definiert wiederkehrende Build-, Lint- oder Test-Befehle (z. B. per `Strg+Shift+B` für den Standard-Build). `.vscode/launch.json` speichert fertige **Debug-Profile** (Startdatei, Argumente, Umgebung), damit jeder im Team sofort mit `F5` debuggen kann, ohne Parameter abzutippen.',
              takeaway: '`tasks.json` automatisiert Build-/Test-Läufe; `launch.json` macht `F5`-Debugging für das ganze Team sofort startklar.',
              check: {
                type: 'gap',
                prompt: 'Projektweite Startprofile für den VS-Code-Debugger (Start per `F5`) werden im Ordner `.vscode/` in der Datei ___ gespeichert.',
                answer: ['launch.json'],
                options: ['launch.json', 'README.md', 'index.html'],
                why: '`.vscode/launch.json` konfiguriert Debugger-Ziele, Argumente und Startbefehle.',
              },
            },
            {
              title: 'Profi-Debugging: Conditional Breakpoints & Watch-Panel',
              text: 'Tritt ein Bug erst im 85. Durchlauf einer Schleife auf, klickst du nicht 85-mal auf `F10`! Per Rechtsklick in den Gutter setzt du einen **Conditional Breakpoint** mit einer Bedingung wie `i === 85` (oder `preis < 0`) – der Debugger hält erst an, wenn sie wahr wird. Im **Watch**-Panel beobachtest du zusätzlich gezielte Ausdrücke wie `cart.items.length` über alle Schritte hinweg.',
              analogy: 'Wie ein Blitzer auf der Autobahn: Er fotografiert nicht jedes Auto, sondern löst erst genau beim Tempo-Verstoß aus.',
              takeaway: 'Conditional Breakpoints stoppen nur bei deiner Bedingung; Watch-Ausdrücke behalten Kennzahlen live im Blick.',
              check: {
                type: 'tf',
                statement: 'Ein Conditional Breakpoint pausiert den Debugger erst dann, wenn deine festgelegte Bedingung (z. B. `i === 85`) erfüllt ist.',
                answer: true,
                why: 'So sparst du dir dutzende unnötige Einzelschritte in langen Schleifen.',
              },
            },
          ],
          example: {
            problem: 'Team-Formatierung vereinheitlichen und einen Fehler ab Schleifenindex 50 gezielt abfangen',
            steps: [
              'In `.vscode/settings.json` `"editor.formatOnSave": true` hinterlegen und per Git mit dem Team teilen',
              'Im `.vscode/launch.json` das Startprofil prüfen und per Rechtsklick im Gutter einen Conditional Breakpoint `i === 50` setzen',
              'Mit `F5` starten und im Watch-Panel `items[i]` direkt beim 50. Element inspizieren',
            ],
            answer: 'Einheitlicher Code im gesamten Team und Fehlerdiagnose in Sekunden statt Minuten.',
          },
          tasks: [
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Öffne das Extensions-Panel in VS Code, um nach einem Formatter oder Sprachpaket zu suchen.',
              keys: ['Ctrl', 'Shift', 'X'],
              macKeys: ['Cmd', 'Shift', 'X'],
              context: 'VS Code',
              hints: ['X wie eXtensions, kombiniert mit Strg und Shift.'],
              explain: 'Strg+Shift+X (⌘+Shift+X) öffnet direkt den Extensions-Marktplatz links.',
            },
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Öffne die VS-Code-Einstellungen (Settings) per Tastenkürzel.',
              keys: ['Ctrl', ','],
              macKeys: ['Cmd', ','],
              context: 'VS Code',
              hints: ['Strg + Komma (das universelle Settings-Kürzel vieler Apps).'],
              explain: 'Strg+, (⌘+,) öffnet sofort die User- und Workspace-Einstellungen.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Konfiguration dem richtigen Speicherort in VS Code zu.',
              groups: ['User Settings (persönlich)', '.vscode/settings.json (Workspace)', '.vscode/launch.json (Debugger)'],
              items: [
                { text: 'Dein bevorzugtes dunkles Farbtheme und große Schriftart', group: 0 },
                { text: 'Einheitliche Tab-Breite und Format-on-Save fürs ganze Team', group: 1 },
                { text: 'Startdatei und Debug-Argumente für den F5-Debug-Start', group: 2 },
                { text: 'Projektweite Linter-Regeln, die per Git geteilt werden', group: 1 },
              ],
              hints: ['Persönlicher Geschmack = User; Team-Editorregeln = settings.json; Debug-Startprofil = launch.json.'],
              explain: 'Saubere Trennung verhindert unnötige Diffs und macht Projekte sofort startklar.',
            },
            {
              type: 'spotError',
              prompt: 'Warum verschwendet Lena beim Debuggen einer Schleife mit 500 Datensätzen viel Zeit?',
              steps: [
                'Ein Fehler tritt erst bei Datensatz `id === 412` in einer `for`-Schleife auf.',
                'Lena setzt einen normalen Breakpoint in der Schleife und drückt über 400-mal `F5` bzw. `F10`.',
                'Kurz vor 412 verklickt sie sich und muss die gesamte Debug-Session von vorn starten.',
              ],
              errorIndex: 1,
              fixes: [
                'Sie sollte per Rechtsklick im Gutter einen Conditional Breakpoint mit der Bedingung `id === 412` setzen.',
                'Sie muss die Schleife auf maximal 10 Elemente kürzen.',
                'Sie sollte erst alle Extensions deinstallieren.',
              ],
              correctFix: 0,
              hints: ['Welcher Breakpoint-Typ hält nur bei einer ganz bestimmten Bedingung an?'],
              explain: 'Mit einem Conditional Breakpoint (`id === 412`) landet der Debugger beim ersten Lauf punktgenau auf dem fehlerhaften Element.',
            },
            {
              type: 'scenario',
              prompt: 'Du richtest ein neues TypeScript-Teamprojekt in VS Code ein und musst einen seltenen Fehler bei `preis < 0` finden.',
              start: 's0',
              nodes: [
                {
                  id: 's0',
                  text: 'Alle im Team sollen beim Speichern automatisch dieselbe Formatierung nutzen. Wo trägst du das ein?',
                  choices: [
                    { text: 'In `.vscode/settings.json` im Repository (Workspace Settings)', next: 's1', score: 2, feedback: 'Genau richtig – so übernimmt jedes Teammitglied die Regel automatisch.' },
                    { text: 'Nur in deinen lokalen User Settings', next: 's1', score: 0, feedback: 'User Settings gelten nur auf deinem Rechner, nicht für das Team.' },
                  ],
                },
                {
                  id: 's1',
                  text: 'In einer Preisliste mit 1.000 Artikeln schleicht sich irgendwo ein negativer Preis ein. Wie fängst du ihn im Debugger?',
                  choices: [
                    { text: 'Conditional Breakpoint mit `preis < 0` setzen und mit `F5` starten', next: 'end', score: 2, feedback: 'Punktlandung – der Debugger stoppt exakt beim ersten fehlerhaften Artikel!' },
                    { text: 'Alle 1.000 Durchläufe einzeln mit `F10` abklicken', next: 'end', score: 0, feedback: 'Viel zu langsam und fehleranfällig – dafür gibt es Conditional Breakpoints.' },
                  ],
                },
                { id: 'end', text: 'Profi-Setup steht und der Bug ist sofort isoliert!', choices: [] },
              ],
              hints: ['Teamregeln in `.vscode/settings.json`, gezielte Schleifenfehler per Conditional Breakpoint.'],
              explain: 'Workspace-Dateien und Conditional Breakpoints heben deinen VS-Code-Alltag auf Profi-Niveau.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sv-s3-test', now, {
      kind: 'software',
      topic: 'Stufentest: Merge-Konflikte, Remotes & Profi-Setup',
      intro: 'Zeig, dass du Team-Workflows mit Git und fortgeschrittene VS-Code-Werkzeuge souverän beherrschst.',
      tasks: [
        {
          type: 'order',
          prompt: 'Ordne die vier Schritte zur sicheren Auflösung eines Merge-Konflikts.',
          items: [
            'Konflikt-Marker (<<<, ===, >>>) in der Datei analysieren',
            'Ziel-Code festlegen und alle Marker restlos entfernen',
            'Änderung speichern und testen',
            'git add <datei> und git commit ausführen',
          ],
          hints: ['Erst lesen & bereinigen, dann testen, zuletzt stagen und committen.'],
          explain: 'Erst nach vollständigem Entfernen der Marker und erfolgreichem Test wird der Merge committet.',
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die passenden Remote-Befehle.',
          text: 'Mit {{1}} holst du Remote-Änderungen nur zur Vorschau herunter, während {{2}} sie direkt einbaut; deinen neuen Branch lädst du erstmals mit {{3}} `feat/ui` hoch.',
          gaps: [['git fetch'], ['git pull'], ['git push -u origin']],
          distractors: ['git init', 'git restore'],
          hints: ['Vorschau = fetch, direkt einbauen = pull, erstmals hochladen = push -u origin.'],
          explain: 'Diese drei Befehle bilden das Rückgrat jeder Zusammenarbeit über GitHub/GitLab.',
        },
        {
          type: 'shortcut',
          mode: 'keys',
          prompt: 'Öffne das Extensions-Panel in VS Code per Tastenkürzel.',
          keys: ['Ctrl', 'Shift', 'X'],
          macKeys: ['Cmd', 'Shift', 'X'],
          hints: ['Strg + Shift + X'],
          explain: 'Strg+Shift+X (⌘+Shift+X) wechselt direkt in die Extensions-Ansicht.',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu `.vscode/`-Konfigurationen und Profi-Debugging treffen zu?',
          options: [
            '`.vscode/settings.json` teilt projektweite Formatierungsregeln mit dem ganzen Team',
            '`.vscode/launch.json` speichert fertige Debug-Startprofile für `F5`',
            'Ein Conditional Breakpoint stoppt den Debugger nur, wenn eine Bedingung wahr ist',
            'User Settings überschreiben immer das Git-Repository der Kollegen',
          ],
          correct: [0, 1, 2],
          hints: ['3 von 4 Aussagen sind korrekt – User Settings bleiben lokal auf deinem Gerät.'],
          explain: 'Workspace-Dateien liegen im Repo fürs Team; User Settings bleiben persönlich.',
        },
        {
          type: 'spotError',
          prompt: 'Warum scheitert die Build-Pipeline direkt nach einem scheinbar gelösten Merge-Konflikt?',
          steps: [
            'Im Merge-Konflikt von `app.ts` übernimmt der Entwickler die Zeilen aus `feat/nav`.',
            'Er lässt dabei versehentlich die Zeile `>>>>>>> feat/nav` am Blockende stehen und committet.',
            'Der TypeScript-Compiler bricht sofort mit einem Syntaxfehler ab.',
          ],
          errorIndex: 1,
          fixes: [
            'Vor `git add` und `git commit` müssen alle Konflikt-Marker restlos entfernt und der Code kurz getestet werden.',
            'Man hätte `git clone` neu ausführen müssen.',
            'TypeScript unterstützt keine Branches.',
          ],
          correctFix: 0,
          hints: ['Achte auf die vergessene Marker-Zeile in Schritt 2.'],
          explain: 'Vergessene `<<<<<<<`, `=======` oder `>>>>>>>` führen immer zu Syntaxfehlern.',
        },
      ],
    }),
    challenge: {
      id: 'ch-vscode-debug-test',
      tool: 'code',
      mode: 'mission',
      domain: 'software',
      title: 'Praxis-Mission: Profi-Workflow in VS Code & Git vor dem Pull Request',
      goal: 'Meistere Merge-Konflikt, gezieltes Debugging und sichere Git-Korrekturen genau wie vor einem echten Team-PR.',
      instructions: 'Entscheide in drei realen VS-Code- & Git-Situationen richtig und gehe danach deine Pre-PR-Checkliste Punkt für Punkt durch.',
      linkTab: 'code',
      questions: [
        {
          prompt: 'Nach `git merge main` meldet VS Code einen Konflikt in `cart.ts` mit `<<<<<<< HEAD`, `=======` und `>>>>>>> main`. Was ist der einzige sichere Ablauf bis zum Abschluss?',
          options: [
            'Ziel-Code wählen, ALLE Konflikt-Marker restlos entfernen, lokal testen, dann `git add cart.ts` & `git commit`',
            'Sofort `git commit -m "merged"` ausführen – Git löscht die Marker beim Push selbst',
            'Die Datei lokal löschen und `git init` neu starten',
          ],
          correct: 0,
          explain: 'Bleibt auch nur eine `>>>>>>>`-Zeile stehen, bricht der Build mit einem Syntaxfehler ab. Erst bereinigen und testen, dann stagen und committen!',
        },
        {
          prompt: 'In einer Schleife über 2.000 Produkte tritt ein Bug nur bei `preis < 0` auf – und danach willst du die Variable `id` projektweit in `productId` umbenennen. Welche Kombination ist Profi-Standard in VS Code?',
          options: [
            'Conditional Breakpoint (`preis < 0`) + `F5` zum Debuggen, danach `F2` (Rename Symbol) zum sprachbewussten Umbenennen',
            '2.000× `F10` klicken und dann blind „Alle ersetzen“ ohne Ganzes-Wort-Option über das ganze Repo',
            'Überall `console.log` einbauen und `width` von Hand wieder reparieren',
          ],
          correct: 0,
          explain: 'Conditional Breakpoints stoppen punktgenau am fehlerhaften Eintrag, und `F2` benennt nur echte Symbol-Referenzen um (ohne `width` oder `valid` zu beschädigen).',
        },
        {
          prompt: 'Ein fehlerhafter Commit wurde bereits auf den gemeinsamen Team-Branch `main` gepusht, und du hast aus Versehen auch `.env` lokal gestaged. Wie korrigierst du beides sauber?',
          options: [
            '`git restore --staged .env` (nimmt `.env` aus dem Staging, Datei bleibt erhalten) und `git revert <hash>` (sicherer Gegen-Commit auf `main`)',
            '`git reset --hard` auf `main` und Force-Push, ohne das Team zu fragen',
            '`.env` einmal committen und im nächsten Commit wieder löschen, dann ist sie komplett weg',
          ],
          correct: 0,
          explain: '`git restore --staged` schützt deine lokale Datei, und `git revert` korrigiert geteilte Historie sauber ohne Force-Push. Einmal committete Secrets bleiben sonst in der Historie!',
        },
      ],
      checklist: [
        '`git status` und `git diff` vor dem Commit auf unbeabsichtigte Dateien (z. B. `.env`) geprüft',
        'Alle Merge-Marker entfernt und Formatierung über `.vscode/settings.json` einheitlich gehalten',
        'Kritischen Pfad mit Breakpoint (`F9`/`F5`) oder lokalen Tests erfolgreich verifiziert',
      ],
    },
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
        'In 3 aufbauenden Stufen meisterst du zuerst VS Code Workbench, Command Palette, Debugger und Multi-Cursor, trainierst danach komplette Git-Workflows samt Branching, Diff, Log & sicherem Rückgängigmachen im Offline-Terminal und schließt mit Merge-Konflikten, Pull Requests und Profi-Setup ab.',
      duration: 'ca. 2–3 Stunden',
    },
    stages: [s1, s2, s3],
    createdAt: now,
    updatedAt: now,
  };
}

export function buildRStudioSkill(now: number): Skill {
  const dataInspectFlow = {
    type: 'flow' as const,
    title: 'Neuen Datensatz in R prüfen',
    steps: [
      'c() baut Vektor',
      'data.frame bündelt Spalten',
      'str() prüft Typen',
      'summary() zeigt Kennzahlen',
    ],
  };

  const rprojHierarchy = {
    type: 'hierarchy' as const,
    title: 'Reproduzierbare RStudio-Projektstruktur',
    root: 'projekt.Rproj',
    children: [
      { label: 'data/', children: ['umfrage_raw.csv'] },
      { label: 'scripts/', children: ['01_analyse.R'] },
      { label: 'output/', children: ['plot.png'] },
    ],
  };

  const dplyrPipeFlow = {
    type: 'flow' as const,
    title: 'Typische dplyr-Analyse-Pipeline',
    steps: [
      'grades (Rohdaten)',
      'filter(punkte >= 50)',
      'mutate(quote = punkte/100)',
      'group_by(kurs) |> summarise()',
    ],
  };

  const s1: Stage = {
    id: 'sr-st1',
    name: 'Stufe 1: Die 4 RStudio-Quadranten & Datenobjekte',
    goal: 'Source-Skript, Console, Environment und Plots sicher steuern, Tempo-Kürzel nutzen und Vektoren sowie Data Frames inspizieren.',
    sheet: `# RStudio Stufe 1 – Spickzettel

- **Oben links (Source):** \`.R\`-Skripte zum Speichern & Reproduzieren (\`Strg+Enter\` führt aktuelle Zeile aus; \`#\` für Kommentare)
- **Unten links (Console):** Direkt-Ausführung und Ergebnisse (\`[1] ...\`; \`+\`-Prompt = fehlende Klammer → \`Esc\` bricht ab; \`Strg+L\` räumt Anzeige auf)
- **Oben rechts (Environment):** Alle geladenen Datensätze (*Data*) und Variablen (*Values*)
- **Unten rechts (Files/Plots/Help):** Arbeitsordner, Grafiken und Hilfe (\`F1\` oder \`?mean\`)
- **Turbo-Shortcuts:** \`Alt+-\` = Zuweisungspfeil \` <- \`; \`Strg+Shift+M\` = Pipe \`|>\` / \`%>%\`; \`Strg+Shift+C\` = Zeilen auskommentieren
- **Daten prüfen:** \`c(...)\` (Vektor), \`df$spalte\` (Spaltenzugriff), \`head(df)\`, \`str(df)\` (Datentypen: \`numeric\`, \`character\`, \`logical\`, \`factor\`), \`summary(df)\`, \`View(df)\``,
    lessons: [
      {
        id: 'sr-l1',
        title: 'Die 4 Quadranten verstehen',
        goal: 'Jeden Bereich von RStudio sofort erkennen und Code sauber reproduzierbar im Source-Skript statt nur in der Console schreiben.',
        set: makeSet('sr-l1-set', now, {
          kind: 'software',
          topic: 'RStudio Oberfläche (4 Quadranten)',
          intro: 'RStudio ordnet alles, was du für Datenanalyse brauchst, fest in vier Quadranten an.',
          style: 'classic',
          format: 'workshop',
          commands: [
            { cmd: 'Zeile / Auswahl ausführen', shortcut: 'Ctrl+Enter', where: 'Source-Editor', desc: 'Schickt die aktuelle Codezeile in die Console' },
            { cmd: 'Zuweisungspfeil <-', shortcut: 'Alt+-', where: 'Source / Console', desc: 'Tippt sofort „ <- “ mit Leerzeichen' },
            { cmd: 'Ganzes Skript ausführen', shortcut: 'Ctrl+Shift+Enter', where: 'Source-Editor (Source)', desc: 'Führt das gesamte .R-Skript von Zeile 1 bis zum Ende aus' },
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
              analogy: 'Wie ein Kochrezept und der Herd: Oben links schreibst du das Rezept auf (Source), unten links kochst du jeden Schritt aus (Console).',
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
              text: 'Oben rechts zeigt **Environment** live, welche Data Frames und Variablen gerade im Arbeitsspeicher liegen (inkl. Zeilen- und Spaltenzahl). Unten rechts unter **Files / Plots / Packages / Help** liegen dein Arbeitsordner, fertige Diagramme, installierte Pakete und `?befehl`-Hilfeseiten.',
              takeaway: 'Rechts oben prüfst du geladene Objekte, rechts unten erscheinen Dateien, Plots und Hilfe.',
              check: {
                type: 'tf',
                statement: 'Im Environment-Quadranten oben rechts siehst du direkt, wie viele Beobachtungen (Zeilen) und Variablen (Spalten) ein geladener Datensatz hat.',
                answer: true,
                why: 'RStudio zeigt neben jedem Data Frame sofort z. B. `120 obs. of 6 var.` an.',
              },
            },
            {
              title: 'Kommentare, ganzes Skript & das `+`-Zeichen in der Console',
              text: 'Mit `#` am Zeilenanfang schreibst du **Kommentare**, die R ignoriert, dir aber nächste Woche erklären, was jeder Abschnitt tut. Ein ganzes Skript startest du oben rechts im Source-Tab über **Source** (`Strg+Shift+Enter`). Achte unten in der Console auf das Eingabezeichen: `>` heißt „bereit“; erscheint stattdessen ein **`+`**, fehlt noch eine schließende Klammer `)` oder ein Anführungszeichen – mit `Esc` brichst du sofort ab.',
              pitfall: 'Viele wundern sich, warum R nach einem Tippfehler scheinbar „hängt“ – schau auf das `+` ganz links in der Console und drücke einfach `Esc`!',
              takeaway: '`#` dokumentiert dein Skript; `>` = Console bereit; `+` = unvollständiger Befehl (`Esc` bricht ab).',
              check: {
                type: 'choice',
                q: 'In deiner R-Console steht plötzlich ein `+` statt `>`, weil eine Klammer fehlt. Wie kommst du sofort wieder zum normalen `>`-Prompt?',
                options: ['`Esc` drücken', 'RStudio deinstallieren', 'Einen neuen Plot öffnen'],
                correct: 0,
                why: '`Esc` bricht die unvollständige Eingabe ab und stellt den normalen `>`-Prompt wieder her.',
              },
            },
          ],
          example: {
            problem: 'Notenvektor im Skript kommentiert anlegen und als Histogramm ansehen',
            steps: [
              'Im Source-Editor `# Noten einlesen` und `noten <- c(5.5, 4.5, 6.0)` eintragen und mit `Strg+Enter` senden',
              'Oben rechts im Environment kontrollieren, ob `noten` erschienen ist',
              '`hist(noten)` ausführen und die Grafik rechts unten unter Plots prüfen',
            ],
            answer: 'Code bleibt dokumentiert gespeichert, Variable sichtbar, Diagramm sofort gerendert.',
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
            {
              type: 'order',
              prompt: 'Ordne den sauberen Einstiegs-Workflow für eine kleine Auswertung in RStudio.',
              items: [
                'Neues .R-Skript im Source-Editor anlegen und mit # kommentieren',
                'Befehle mit Strg+Enter zeilenweise an die Console senden',
                'Im Environment prüfen, ob die Variablen angelegt wurden',
                'Erzeugtes Diagramm im Plots-Tab unten rechts begutachten',
              ],
              hints: ['Erst schreiben, dann ausführen, dann Daten prüfen, dann Grafik ansehen.'],
              explain: 'Dieser Rhythmus nutzt alle vier RStudio-Quadranten genau wofür sie gedacht sind.',
            },
          ],
        }),
      },
      {
        id: 'sr-l2',
        title: 'Turbo-Shortcuts im Skript',
        goal: 'Mit Zuweisungspfeil, Pipe-Operator, Auskommentieren und Hilfe-Tab schnell und sauber arbeiten.',
        set: makeSet('sr-l2-set', now, {
          kind: 'software',
          topic: 'Wichtige RStudio-Kürzel & Hilfe',
          intro: 'Vier Kürzel sparen beim R-Programmieren die meiste Tippzeit: Ausführen, Zuweisen, Pipe und Auskommentieren.',
          style: 'classic',
          format: 'workshop',
          commands: [
            { cmd: 'Zuweisungspfeil <-', shortcut: 'Alt+-', where: 'Editor / Console', desc: 'Fügt automatisch „ <- “ ein' },
            { cmd: 'Pipe-Operator %>% / |>', shortcut: 'Ctrl+Shift+M', where: 'Editor / Console', desc: 'Leitet Daten direkt an den nächsten Schritt' },
            { cmd: 'Zeile auskommentieren', shortcut: 'Ctrl+Shift+C', where: 'Source-Editor', desc: 'Setzt oder entfernt # am Zeilenanfang' },
            { cmd: 'Console-Anzeige leeren', shortcut: 'Ctrl+L', where: 'Console', desc: 'Räumt alten Text in der Console weg (Variablen bleiben erhalten!)' },
          ],
          figures: [
            {
              caption: 'Alle RStudio-Bereiche greifen beim Ausführen per Shortcut nahtlos ineinander.',
              diagram: { type: 'preset', preset: 'rstudio-ui', highlight: 'console' },
            },
          ],
          bites: [
            {
              title: 'Nicht mühsam „<-“ eintippen',
              text: 'Statt `<`, `-` und Leerzeichen einzeln zu tippen, drückst du in RStudio einfach `Alt + -` (auf macOS `Option + -`). RStudio fügt sofort sauber ` <- ` inklusive Abständen ein – so sparst du nicht nur Zeit, sondern verhinderst auch Verwechslungen mit `x < -5` (kleiner als minus fünf).',
              takeaway: '`Alt+-` erzeugt den Zuweisungspfeil ` <- ` mit sauberen Leerzeichen in einem Tastendruck.',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'In RStudio erzeugt die Tastenkombination ___ + - automatisch den Zuweisungspfeil ` <- `.',
                answer: ['Alt', 'Option'],
                options: ['Alt', 'Tab', 'Esc'],
                why: '`Alt+-` (macOS: `Option+-`) ist der schnellste Shortcut für ` <- `.',
              },
            },
            {
              title: 'Daten-Pipelines & schnelle Hilfe',
              text: 'Mit `Strg+Shift+M` (macOS: `⌘+Shift+M`) fügst du die **Pipe** (`%>%` bzw. `|>`) ein, die Daten lesbar von oben nach unten durchreicht. Und steht der Cursor auf einer Funktion wie `mean`, öffnet `F1` (oder `?mean` in der Console) sofort ihre Dokumentation samt Beispielen im **Help-Tab** unten rechts.',
              takeaway: '`Strg+Shift+M` = Pipe; `F1` (oder `?funktion`) = Hilfe unten rechts.',
              check: {
                type: 'choice',
                q: 'Du willst schnell nachsehen, welche Argumente die Funktion `mean` akzeptiert. Was hilft sofort?',
                options: ['Cursor auf `mean` setzen und `F1` drücken (oder `?mean` tippen)', 'Den gesamten Datensatz löschen', '`Alt+-` drücken'],
                correct: 0,
                why: '`F1` und `?mean` öffnen die offizielle R-Hilfeseite direkt im Help-Tab unten rechts.',
              },
            },
            {
              title: 'Auskommentieren, Tab-Autovervollständigung & Console leeren',
              text: 'Willst du mehrere Testzeilen vorübergehend deaktivieren, markierst du sie und drückst `Strg+Shift+C` – RStudio setzt oder entfernt `#` an jeder Zeile. Beim Tippen ergänzt `Tab` Funktions-, Datei- und Spaltennamen ohne Tippfehler. Und `Strg+L` räumt eine unübersichtliche **Console** optisch frei, ohne dass dabei Variablen im Environment verloren gehen.',
              pitfall: 'Viele haben Angst vor `Strg+L`, weil sie denken, ihre Daten würden gelöscht – tatsächlich putzt `Strg+L` nur den Bildschirm der Console!',
              takeaway: '`Strg+Shift+C` kommentiert Blöcke aus; `Tab` verhindert Tippfehler; `Strg+L` leert nur die Console-Ansicht.',
              check: {
                type: 'tf',
                statement: 'Wenn du in der Console `Strg+L` drückst, bleiben alle deine Variablen im Environment vollständig erhalten.',
                answer: true,
                why: '`Strg+L` leert nur die Textausgabe der Console, nicht den Arbeitsspeicher.',
              },
            },
          ],
          example: {
            problem: 'Neues Analyse-Skript schnell tippen, ausführen und eine Testzeile auskommentieren',
            steps: [
              'Schreibe `schnitt`, drücke `Alt+-` für ` <- ` und tippe `mean(noten)` + `Strg+Enter`',
              'Bei Unsicherheit zu Parametern: Cursor auf `mean` und `F1` drücken',
              'Eine nicht mehr benötigte Debug-Zeile markieren und mit `Strg+Shift+C` sauber auskommentieren',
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
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Kommentiere eine oder mehrere markierte Zeilen im RStudio Source-Editor per Shortcut aus (`#`).',
              keys: ['Ctrl', 'Shift', 'C'],
              macKeys: ['Cmd', 'Shift', 'C'],
              context: 'RStudio Source-Editor',
              hints: ['C wie Comment, zusammen mit Strg und Shift.'],
              explain: 'Strg+Shift+C (⌘+Shift+C) schaltet `#`-Kommentare für alle markierten Zeilen um.',
            },
          ],
        }),
      },
      {
        id: 'sr-l1c',
        title: 'Vektoren, Data Frames & Datentypen inspizieren',
        goal: 'Vektoren mit c() anlegen, R-Datentypen erkennen und Data Frames mit str(), head(), summary() & $ sicher prüfen.',
        set: makeSet('sr-l1c-set', now, {
          kind: 'software',
          topic: 'Vektoren, Data Frames & Datentypen in R',
          intro: 'Bevor du eine Statistik berechnest, musst du wissen, wie R deine Daten speichert – sonst scheitert schon ein simples `mean()`.',
          style: 'classic',
          format: 'workshop',
          commands: [
            { cmd: 'c(5.5, 4.5, 6.0)', where: 'Source / Console', desc: 'Kombiniert einzelne Werte zu einem Vektor' },
            { cmd: 'df$spalte', where: 'Source / Console', desc: 'Greift auf genau eine Spalte eines Data Frames zu' },
            { cmd: 'str(df)', where: 'Console', desc: 'Zeigt Zeilen-/Spaltenzahl und den Datentyp jeder Spalte' },
            { cmd: 'head(df) / summary(df) / View(df)', where: 'Console', desc: 'Erste 6 Zeilen, Kennzahlen-Überblick bzw. Tabellenansicht' },
          ],
          figures: [
            {
              caption: 'Ein Data Frame verbindet gleich lange Vektoren als Spalten – jede Spalte hat genau einen Datentyp.',
              diagram: {
                type: 'table',
                title: 'Data Frame: grades (4 Beobachtungen × 4 Variablen)',
                headers: ['name (chr)', 'punkte (num)', 'bestanden (logi)', 'kurs (factor)'],
                rows: [
                  ['"Anna"', '84', 'TRUE', 'Statistik'],
                  ['"Ben"', '42', 'FALSE', 'Statistik'],
                  ['"Clara"', '91', 'TRUE', 'Methoden'],
                  ['"David"', '67', 'TRUE', 'Methoden'],
                ],
              },
            },
            {
              caption: 'Vom einzelnen Vektor über den Data Frame bis zur schnellen Dateninspektion.',
              diagram: dataInspectFlow,
            },
          ],
          bites: [
            {
              title: 'Vektoren & die vier wichtigsten Datentypen',
              text: 'Ein **Vektor** ist die Grundzutat in R und bündelt Werte mit `c(...)` (*combine*), z. B. `punkte <- c(84, 42, 91)`. Die vier wichtigsten Datentypen sind **`numeric`** (Zahlen wie `5.5`), **`character`** (Text in Anführungszeichen wie `"Anna"`), **`logical`** (`TRUE` / `FALSE`) und **`factor`** (feste Kategorien wie `"Statistik"`, `"Methoden"`).',
              pitfall: 'Alle Elemente eines Vektors müssen denselben Typ haben! Mischst du Zahl und Text wie `c(21, 23, "25")`, wandelt R heimlich **alle** Werte in Text (`character`) um – danach schlägt `mean()` fehl!',
              takeaway: '`c(...)` erstellt einen Vektor; mische niemals Zahlen und Text im selben Vektor.',
              check: {
                type: 'choice',
                q: 'Welchen Datentyp erhält der Vektor `x <- c(10, 20, "30")` in R?',
                options: ['character (alles wird zu Text)', 'numeric (Text wird ignoriert)', 'logical'],
                correct: 0,
                why: 'Ein Vektor hat immer nur einen Typ – sobald ein Text-Element dabei ist, macht R alle Elemente zu `character`.',
              },
            },
            {
              title: 'Data Frames & der `$`-Spaltenzugriff',
              text: 'Ein **Data Frame** ist R’s klassische Datentabelle: Die Funktion `data.frame(name = ..., punkte = ...)` verbindet gleich lange Vektoren zu Spalten (wie beim Einlesen einer CSV), und jede **Zeile** ist eine Beobachtung (z. B. eine Person). Auf eine einzelne Spalte greifst du mit dem Dollarzeichen **`$`** zu, etwa `grades$punkte` – tippst du `grades$`, schlägt RStudio per `Tab` sofort alle Spaltennamen vor.',
              analogy: 'Wie ein aufgeräumtes Excel-Blatt, bei dem jede Spalte streng festlegt: hier nur Zahlen, dort nur Namen.',
              takeaway: 'Data Frame = Tabelle aus gleich langen Vektoren; `df$spalte` holt genau eine Spalte heraus.',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Um aus dem Data Frame `grades` gezielt die Spalte `punkte` auszulesen, schreibst du `grades___punkte`.',
                answer: ['$'],
                options: ['$', '->', '#'],
                why: 'Der `$`-Operator wählt eine benannte Spalte direkt aus einem Data Frame aus.',
              },
            },
            {
              title: 'Neue Datensätze in 10 Sekunden inspizieren',
              text: 'Bevor du rechnest, durchleuchtest du jeden neuen Data Frame mit vier Standard-Befehlen: `head(grades)` zeigt die ersten 6 Zeilen, `str(grades)` (*structure*) enthüllt exakt Dimensionen und Datentypen jeder Spalte, `summary(grades)` liefert sofort Min, Median, Mittelwert und Anzahl fehlender Werte (`NA`), und `View(grades)` (großes `V`!) öffnet die Tabelle zum Scrollen oben im Source-Bereich.',
              takeaway: 'Erst `head()`, `str()` und `summary()` prüfen – dann rechnen!',
              figure: 1,
              check: {
                type: 'tf',
                statement: '`str(grades)` zeigt dir für jede Spalte des Data Frames direkt den Datentyp (z. B. `num`, `chr`, `logi`) an.',
                answer: true,
                why: '`str()` (structure) ist der schnellste Check, ob Zahlen wirklich als `num` und nicht versehentlich als Text geladen wurden.',
              },
            },
          ],
          example: {
            problem: 'Neuen Datensatz `grades` inspizieren und den Punktedurchschnitt berechnen',
            steps: [
              '`str(grades)` ausführen und prüfen, ob `punkte` wirklich vom Typ `num` (nicht `chr`) ist',
              '`summary(grades)` ausführen, um Wertebereich und eventuelle `NA`-Werte zu erkennen',
              '`mean(grades$punkte)` über den `$`-Spaltenzugriff berechnen',
            ],
            answer: 'Du entdeckst falsche Spaltentypen oder fehlende Werte, bevor sie deine Statistik verfälschen.',
          },
          tasks: [
            {
              type: 'classify',
              prompt: 'Ordne jeden R-Wert dem richtigen Basis-Datentyp zu.',
              groups: ['numeric', 'character', 'logical'],
              items: [
                { text: '5.5', group: 0 },
                { text: '"Statistik"', group: 1 },
                { text: 'TRUE', group: 2 },
                { text: '42', group: 0 },
                { text: '"42"', group: 1 },
                { text: 'FALSE', group: 2 },
              ],
              hints: ['Anführungszeichen bedeuten immer Text (`character`) – auch bei `"42"`!'],
              explain: 'Ohne Anführungszeichen ist `42` numerisch, mit Anführungszeichen `"42"` ist es Text; `TRUE`/`FALSE` sind logische Werte.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den Inspektions-Check für einen Data Frame `grades`.',
              text: 'Mit {{1}} prüfst du die Datentypen aller Spalten, mit {{2}} siehst du Min/Median/Mittelwert, und über {{3}} greifst du gezielt auf die Spalte `punkte` zu.',
              gaps: [['str(grades)'], ['summary(grades)'], ['grades$punkte']],
              distractors: ['c(grades)', 'mean(grades)'],
              hints: ['Struktur, Zusammenfassung und Dollar-Zugriff.'],
              explain: '`str()`, `summary()` und `df$spalte` sind das Basis-Werkzeug für jeden Datensatz in R.',
            },
            {
              type: 'spotError',
              prompt: 'Warum liefert `mean(alter)` in diesem kurzen R-Skript eine Warnung und `NA` statt 23?',
              steps: [
                'alter <- c(21, 23, "25")',
                'mean(alter)',
                'Warnmeldung: argument is not numeric or logical: returning NA',
              ],
              errorIndex: 0,
              fixes: [
                'Durch die Anführungszeichen um `"25"` wird der ganze Vektor zu Text (`character`) – richtig ist `c(21, 23, 25)`.',
                'Man muss `c()` groß schreiben (`C(...)`).',
                '`mean()` funktioniert erst ab 10 Zahlen.',
              ],
              correctFix: 0,
              hints: ['Schau auf das letzte Element im Vektor `alter`!'],
              explain: 'Ein einziger Textwert in `c(...)` zwingt den kompletten Vektor in den Typ `character`.',
            },
            {
              type: 'multi',
              prompt: 'Welche Befehle eignen sich in R ideal, um einen frisch geladenen Data Frame `df` schnell zu prüfen?',
              options: [
                'str(df)',
                'head(df)',
                'summary(df)',
                'View(df)',
                'rm(df)',
              ],
              correct: [0, 1, 2, 3],
              hints: ['4 von 5 inspizieren den Datensatz – einer löscht ihn!'],
              explain: '`str()`, `head()`, `summary()` und `View()` zeigen Struktur, Anfang, Kennzahlen und Tabelle; `rm(df)` würde `df` löschen.',
            },
            makeLabelTask(
              'Ordne die vier Schritte vom Vektor zur Dateninspektion den richtigen Feldern im Diagramm zu.',
              dataInspectFlow,
              [0, 1, 2, 3],
              ['Erst Vektor bauen, dann Tabelle bündeln, dann Typen und Kennzahlen prüfen.'],
              '`c()` → `data.frame` → `str()` → `summary()` bildet den typischen Einstieg in jeden R-Datensatz.',
            ),
          ],
        }),
      },
    ],
    test: makeSet('sr-st1-test', now, {
      kind: 'software',
      topic: 'Stufentest: RStudio Oberfläche, Kürzel & Datenobjekte',
      intro: 'Prüfe dein Wissen zu Quadranten, Shortcuts, Vektoren und Data Frames.',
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
        {
          type: 'cloze',
          prompt: 'Ergänze die beiden wichtigsten Befehle zur Data-Frame-Inspektion.',
          text: 'Mit {{1}} prüfst du die Datentypen aller Spalten von `grades`, und mit {{2}} greifst du gezielt auf die Spalte `noten` zu.',
          gaps: [['str(grades)'], ['grades$noten']],
          distractors: ['rm(grades)', 'grades#noten'],
          hints: ['Structure-Funktion und `$`-Operator.'],
          explain: '`str(grades)` listet jeden Spaltentyp; `grades$noten` liefert den Vektor der Spalte.',
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'sr-st2',
    name: 'Stufe 2: Working Directory, Projekte & Fehlerdiagnose',
    goal: 'Daten sicher laden, RStudio-Projekte (.Rproj) sauber strukturieren und typische Fehlermeldungen sofort lösen.',
    sheet: `# RStudio Stufe 2 – Spickzettel

- **Working Directory:** Der Standardordner, in dem RStudio nach \`load("daten.RData")\` oder \`read.csv(...)\` sucht (\`getwd()\` zeigt ihn an)
- **Schnell-Fix:** *Session → Set Working Directory → To Source File Location* (keine festen \`C:/Users/...\`-Pfade!)
- **Daten einlesen:** \`df <- read.csv("daten.csv")\` (Komma), \`df <- read.csv2("daten.csv")\` (deutsches Semikolon \`;\`), \`load("daten.RData")\` (lädt gespeicherte R-Objekte direkt)
- **RStudio-Projekte (\`.Rproj\`):** *File → New Project* setzt das Working Directory automatisch auf den Projektordner; saubere Struktur: \`data/\`, \`scripts/\`, \`output/\`
- **Pakete:** \`install.packages("dplyr")\` **einmalig** installieren; \`library(dplyr)\` in jedem Skript laden
- **Sauberer Neustart & Diagnose:** \`Strg+Shift+F10\` (Restart R), \`rm(list = ls())\`, \`mean(x, na.rm = TRUE)\` bei fehlenden Werten`,
    lessons: [
      {
        id: 'sr-l3',
        title: 'Working Directory & Daten laden',
        goal: '„Cannot open file“-Fehler sicher vermeiden und CSV- sowie RData-Dateien portabel einlesen.',
        set: makeSet('sr-l3-set', now, {
          kind: 'software',
          topic: 'Working Directory & Datenimport in RStudio',
          intro: '90 % aller Ladefehler in R entstehen nur dadurch, dass R im falschen Ordner sucht oder das falsche CSV-Trennzeichen erwartet.',
          style: 'classic',
          format: 'detective',
          commands: [
            { cmd: 'Session → Set Working Directory → To Source File Location', where: 'Menüleiste oben', desc: 'Richtet den Suchordner am Speicherort deines Skripts aus' },
            { cmd: 'getwd()', where: 'Console', desc: 'Zeigt den aktuellen Arbeitsordner an' },
            { cmd: 'df <- read.csv("daten.csv")', where: 'Source-Skript', desc: 'Liest kommagetrennte CSV-Dateien ein (read.csv2 für Semikolon ;)' },
          ],
          figures: [
            {
              caption: 'Session-Menü → Files-Tab: So finden Skript und Datensatz zuverlässig zusammen.',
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
              text: 'Wenn dein Skript `load("grades.RData")` oder `read.csv("umfrage.csv")` ohne kompletten Ordnerpfad aufruft, sucht R nur in einem einzigen Ordner – dem **Working Directory** (jederzeit abfragbar mit `getwd()`). Liegt die Datei woanders, meldet R sofort `cannot open file: No such file or directory`.',
              analogy: 'Wie ein Postbote, der einen Brief ohne Straße nur in genau seinem Heimatdorf sucht.',
              takeaway: 'Datensatz und Working Directory müssen auf denselben Ordner zeigen.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Mit `getwd()` kannst du in der R-Console sofort prüfen, in welchem Ordner R gerade nach Dateien sucht.',
                answer: true,
                why: '`getwd()` steht für „get working directory“ und gibt den aktuellen Suchpfad aus.',
              },
            },
            {
              title: 'Der 2-Sekunden-Fix in RStudio',
              text: 'Liegen dein `.R`-Skript und `grades.RData` im selben Ordner, wählst du oben im Menü **Session → Set Working Directory → To Source File Location**. Danach findet `load("grades.RData")` die Datei sofort – auch ohne festen `C:\\Users\\...`-Pfad!',
              pitfall: 'Hart eingetippte absolute Pfade wie `C:/Users/Max/...` funktionieren auf anderen PCs (z. B. beim Prof oder Team) nicht.',
              takeaway: 'Nutze „To Source File Location“ (oder ein `.Rproj`) statt fest verdrahteter Benutzerpfade.',
              check: {
                type: 'choice',
                q: 'Warum solltest du in R-Skripten keine festen Pfade wie `C:/Users/Max/Desktop/daten.csv` schreiben?',
                options: [
                  'Weil genau dieser Benutzerordner auf anderen Computern nicht existiert',
                  'Weil R unter Windows keine Ordner lesen kann',
                  'Weil CSV-Dateien nur im Plots-Tab geladen werden',
                ],
                correct: 0,
                why: 'Relative Dateinamen funktionieren auf jedem Computer, sobald das Working Directory stimmt.',
              },
            },
            {
              title: 'CSV vs. RData sauber einlesen',
              text: 'Für Tabellen im CSV-Format weist du das Ergebnis immer per `<-` einem Namen zu: `df <- read.csv("daten.csv")` liest kommagetrennte Dateien (`,` als Trenner, `.` als Dezimalpunkt), während **`read.csv2("daten.csv")`** speziell für deutsche Excel-CSVs mit **Semikolon `;`** und Dezimalkomma `,` gedacht ist. `load("grades.RData")` dagegen braucht **keinen** Pfeil `<-`, weil `.RData` die R-Objekte direkt unter ihren gespeicherten Namen ins Environment lädt.',
              pitfall: 'Wenn nach `read.csv()` alle Spalten in einer einzigen Spalte kleben, wurde die CSV wahrscheinlich mit Semikolon `;` gespeichert → einfach `read.csv2()` nutzen!',
              takeaway: '`df <- read.csv()` (Komma) / `df <- read.csv2()` (Semikolon `;`); `load()` ohne `<-` für `.RData`.',
              check: {
                type: 'gap',
                prompt: 'Für eine deutsche Excel-CSV-Datei mit Semikolon `;` als Spaltentrenner nutzt du in Base-R die Funktion ___ für `"daten.csv"`.',
                answer: ['read.csv2', 'read.csv2()'],
                options: ['read.csv2', 'getwd', 'load'],
                why: '`read.csv2()` erwartet standardmäßig `;` als Trennzeichen und `,` als Dezimaltrennzeichen.',
              },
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
            {
              type: 'classify',
              prompt: 'Ordne jede Import- oder Pfad-Aufgabe dem richtigen R-Befehl zu.',
              groups: ['getwd()', 'read.csv()', 'read.csv2()', 'load()'],
              items: [
                { text: 'Aktuelles Working Directory in der Console anzeigen', group: 0 },
                { text: 'Internationale CSV mit Komma als Trenner einlesen', group: 1 },
                { text: 'Deutsche Excel-CSV mit Semikolon `;` als Trenner einlesen', group: 2 },
                { text: 'Gespeicherte `.RData`-Datei direkt ins Environment laden', group: 3 },
              ],
              hints: ['Pfad = getwd; Komma-CSV = read.csv; Semikolon-CSV = read.csv2; .RData = load.'],
              explain: 'Mit der richtigen Import-Funktion sparst du dir zerschossene Spalten und Ladefehler.',
            },
          ],
        }),
      },
      {
        id: 'sr-l4',
        title: 'Sauberer Neustart & Fehlerdiagnose',
        goal: 'Alte Variablen im Environment erkennen, Skripte frisch testen und die drei häufigsten R-Fehlermeldungen sicher deuten.',
        set: makeSet('sr-l4-set', now, {
          kind: 'software',
          topic: 'Typische RStudio-Fallen & Fehlerdiagnose',
          intro: 'Veraltete Variablen im Environment täuschen oft funktionierenden Code vor – und fast jede R-Fehlermeldung verrät dir direkt ihre Lösung.',
          style: 'classic',
          format: 'detective',
          commands: [
            { cmd: 'Session → Restart R', shortcut: 'Ctrl+Shift+F10', where: 'Session-Menü', desc: 'Startet eine frische, saubere R-Sitzung' },
            { cmd: 'rm(list = ls())', where: 'Skript-Anfang', desc: 'Löscht alle selbst angelegten Variablen aus dem Environment' },
            { cmd: 'mean(x, na.rm = TRUE)', where: 'Source / Console', desc: 'Berechnet den Mittelwert trotz fehlender Werte (NA)' },
          ],
          figures: [
            {
              caption: 'Das Environment rechts oben hält angelegte Objekte gespeichert – bis du aufräumst oder R neu startest.',
              diagram: { type: 'preset', preset: 'rstudio-ui', title: 'RStudio Environment & Neustart', highlight: 'environment' },
            },
          ],
          bites: [
            {
              title: 'Die „Ghost Variable“-Falle',
              text: 'Hast du vorhin in der Console `x <- 10` getestet und später aus deinem Skript gelöscht, bleibt `x` trotzdem oben rechts im **Environment** liegen! Dein Skript klappt dann heute – scheitert aber morgen nach dem Neustart bei der Korrektur.',
              analogy: 'Wie ein Taschenrechner mit altem Zwischenergebnis im Speicher: Wer ihn vor der Prüfung nicht löscht, rechnet unbemerkt mit alten Zahlen weiter.',
              takeaway: 'Ein Skript ist erst fertig, wenn es in einer frisch geleerten Session fehlerfrei durchläuft.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Wenn du eine Zeile `x <- 10` aus deinem Source-Skript löschst, verschwindet `x` sofort automatisch aus dem Environment.',
                answer: false,
                why: 'Bereits ausgeführte Objekte bleiben im Environment liegen, bis du sie löschst oder R neu startest.',
              },
            },
            {
              title: 'Besen-Symbol oder Neustart (`Strg+Shift+F10`)',
              text: 'Im Environment rechts oben löscht das Besen-Symbol (entspricht `rm(list = ls())`) alle Variablen; mit `getwd()` prüfst du bei Bedarf sofort dein aktuelles Working Directory. Noch gründlicher ist **Session → Restart R** (`Strg+Shift+F10`), weil es zusätzlich vergessene `library(...)`-Pakete zurücksetzt.',
              takeaway: '`rm(list = ls())` leert Variablen, `getwd()` prüft den Arbeitsordner, `Strg+Shift+F10` startet R komplett sauber neu.',
              check: {
                type: 'choice',
                q: 'Warum ist `Session → Restart R` (`Strg+Shift+F10`) vor der Abgabe noch gründlicher als nur `rm(list = ls())`?',
                options: [
                  'Weil ein Neustart auch geladene Pakete zurücksetzt und fehlende `library()`-Zeilen sofort aufdeckt',
                  'Weil es dein gesamtes Projekt löscht',
                  'Weil es automatisch Diagramme in PDF umwandelt',
                ],
                correct: 0,
                why: '`rm(list = ls())` lässt geladene Pakete im Hintergrund aktiv – `Restart R` prüft wirklich ab Null.',
              },
            },
            {
              title: 'Die 3 häufigsten R-Fehlermeldungen entschlüsseln',
              text: 'Fast jede R-Fehlermeldung folgt drei klaren Mustern: 1) **`object \'x\' not found`** heißt: Tippfehler (Groß-/Kleinschreibung!) oder die Definitionszeile wurde noch nicht ausgeführt. 2) **`could not find function "filter"`** heißt: das zugehörige Paket wurde in dieser Session noch nicht mit `library(...)` geladen. 3) Liefert `mean(x)` plötzlich **`NA`**, stecken fehlende Werte im Vektor – die Lösung heißt `mean(x, na.rm = TRUE)`.',
              takeaway: '`object not found` = Name/Ausführung prüfen; `could not find function` = `library()` fehlt; `NA` = `na.rm = TRUE`.',
              check: {
                type: 'gap',
                prompt: 'Wenn ein Vektor `noten` fehlende Werte (`NA`) enthält, berechnest du den Durchschnitt sauber mit `mean(noten, ___ = TRUE)`.',
                answer: ['na.rm'],
                options: ['na.rm', 'getwd', 'header'],
                why: '`na.rm = TRUE` (NA remove) weist R an, fehlende Werte bei der Berechnung zu ignorieren.',
              },
            },
          ],
          example: {
            problem: 'Skript vor Abgabe auf Reproduzierbarkeit testen',
            steps: [
              'Mit `Strg+Shift+F10` R sauber neu starten (oder `rm(list = ls())` laufen lassen)',
              'Den gesamten Code im Source-Editor markieren (`Strg+A`)',
              'Mit `Strg+Enter` alles von oben nach unten ausführen und fehlende `library()`- oder Definitionszeilen sofort bemerken',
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
            {
              type: 'classify',
              prompt: 'Ordne jede typische R-Fehlermeldung der wahrscheinlichsten Ursache zu.',
              groups: ['Name/Zeile fehlt (object not found)', 'Paket nicht geladen (library fehlt)', 'Fehlende Werte (na.rm = TRUE nötig)'],
              items: [
                { text: 'Error: object "Noten" not found (Variable heißt klein `noten`)', group: 0 },
                { text: 'Error: could not find function "ggplot"', group: 1 },
                { text: 'mean(grades$punkte) gibt einfach `[1] NA` zurück', group: 2 },
                { text: 'Error: could not find function "filter"', group: 1 },
              ],
              hints: ['Object = Variable; Function = Paket; NA = fehlende Daten.'],
              explain: 'Wer diese drei Muster erkennt, löst 80 % aller R-Fehlermeldungen in Sekunden.',
            },
          ],
        }),
      },
      {
        id: 'sr-l2c',
        title: 'RStudio-Projekte (.Rproj) & reproduzierbare Ordnerstruktur',
        goal: 'Projekte über .Rproj sauber kapseln, Rohdaten von Skripten trennen und Pakete richtig installieren vs. laden.',
        set: makeSet('sr-l2c-set', now, {
          kind: 'software',
          topic: 'RStudio-Projekte (.Rproj) & Ordnerstruktur',
          intro: 'Statt jeden Tag neu das Working Directory einzustellen, packt ein RStudio-Projekt (`.Rproj`) alle Pfade und Dateien in einen portablen Ordner.',
          style: 'classic',
          format: 'workshop',
          commands: [
            { cmd: 'File → New Project', where: 'Menüleiste oben', desc: 'Erstellt einen Projektordner samt `.Rproj`-Datei' },
            { cmd: 'read.csv("data/umfrage_raw.csv")', where: 'Source-Skript', desc: 'Lädt Dateien relativ zum Projekt-Wurzelordner' },
            { cmd: 'install.packages("dplyr")', where: 'Console (einmalig)', desc: 'Installiert ein Paket einmalig auf dem Computer' },
            { cmd: 'library(dplyr)', where: 'Skript-Anfang', desc: 'Lädt ein installiertes Paket für die aktuelle R-Session' },
          ],
          figures: [
            {
              caption: 'Eine klare Ordnerstruktur trennt unveränderte Rohdaten, Skripte und erzeugte Ausgaben.',
              diagram: rprojHierarchy,
            },
          ],
          bites: [
            {
              title: 'Warum ein `.Rproj` dein Working Directory automatisch rettet',
              text: 'Öffnest du deine Analyse per Doppelklick auf die **`.Rproj`**-Datei (z. B. `projekt.Rproj`, erstellt über **File → New Project**), setzt RStudio das Working Directory vollautomatisch auf den Projekt-Hauptordner und startet eine eigene, frische Session. Dadurch funktionieren kurze relative Pfade wie `read.csv("data/umfrage_raw.csv")` auf jedem Rechner – ganz ohne `setwd("C:/Users/...")`!',
              analogy: 'Wie ein eigener Projektkoffer: Sobald du ihn aufklappst, liegen Werkzeug und Material immer exakt am erwarteten Platz.',
              takeaway: 'Ein Projekt pro Thema mit `.Rproj` = automatisches Working Directory und portable Pfade.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was passiert automatisch, wenn du ein RStudio-Projekt über seine `.Rproj`-Datei öffnest?',
                options: [
                  'RStudio setzt das Working Directory automatisch auf den Projektordner',
                  'Alle Daten im Ordner `data/` werden gelöscht',
                  'R installiert automatisch alle Pakete aus dem Internet neu',
                ],
                correct: 0,
                why: 'Genau dafür existiert die `.Rproj`-Datei: Sie verankert den Projektordner als sauberes Working Directory.',
              },
            },
            {
              title: 'Die goldene Ordnerstruktur: `data/`, `scripts/`, `output/`',
              text: 'Teile jedes Projekt in drei klare Unterordner: **`data/`** für unveränderte Rohdaten (z. B. `umfrage_raw.csv`), **`scripts/`** für nummerierte `.R`-Dateien (`01_clean.R`, `02_analyse.R`) und **`output/`** für exportierte Grafiken (`plot.png`) oder Berichte (`bericht.html`). Rohdaten in `data/` fasst du niemals von Hand an – jede Bereinigung passiert nachvollziehbar im Skript!',
              pitfall: 'Wer Rohdaten „schnell mal in Excel“ von Hand korrigiert, kann später nicht mehr nachweisen, welche Zahlen verändert wurden.',
              takeaway: 'Rohdaten (`data/`) bleiben unberührt; Code liegt in `scripts/`; Ergebnisse landen in `output/`.',
              check: {
                type: 'tf',
                statement: 'Rohdaten im Ordner `data/` sollten niemals von Hand überschrieben werden – alle Bereinigungen gehören in ein R-Skript.',
                answer: true,
                why: 'Nur so bleibt jeder Schritt vom Rohdatensatz bis zur Grafik vollständig reproduzierbar.',
              },
            },
            {
              title: 'Pakete richtig trennen: `install.packages()` vs. `library()`',
              text: 'R-Zusatzpakete wie `dplyr` oder `ggplot2` funktionieren genau wie Apps auf dem Handy: **`install.packages("dplyr")`** (mit Anführungszeichen!) führst du **einmalig** in der Console aus, um die App herunterzuladen. **`library(dplyr)`** (ohne Anführungszeichen) schreibst du ganz oben in jedes Skript, das das Paket nutzt, um die App in jeder neuen R-Session zu öffnen.',
              pitfall: 'Schreibst du `install.packages(...)` in ein Abgabe-Skript, lädt R beim Korrigieren jedes Mal das Paket neu aus dem Internet (oder bricht offline ab)!',
              takeaway: '`install.packages("pkg")` = einmalig in der Console; `library(pkg)` = oben in jedem Skript.',
              check: {
                type: 'gap',
                prompt: 'Um ein bereits installiertes Paket wie `dplyr` zu Beginn deines R-Skripts für die aktuelle Sitzung zu aktivieren, schreibst du ___.',
                answer: ['library(dplyr)', 'library'],
                options: ['library(dplyr)', 'install.packages("dplyr")', 'setwd("dplyr")'],
                why: '`library(dplyr)` lädt das installierte Paket in die laufende R-Session.',
              },
            },
          ],
          example: {
            problem: 'Ein neues Uni-Seminarprojekt sauber und auf jedem PC lauffähig anlegen',
            steps: [
              'In RStudio `File → New Project → New Directory → New Project` wählen und `seminar.Rproj` erstellen',
              'Die Unterordner `data/`, `scripts/` und `output/` anlegen und `umfrage_raw.csv` in `data/` kopieren',
              'In `scripts/01_analyse.R` oben `library(dplyr)` und `df <- read.csv("data/umfrage_raw.csv")` schreiben',
            ],
            answer: 'Wenn du den gesamten Projektordner als ZIP weitergibst, läuft das Skript sofort fehlerfrei.',
          },
          tasks: [
            {
              type: 'order',
              prompt: 'Bringe den Aufbau eines reproduzierbaren RStudio-Projekts in eine sinnvolle Reihenfolge.',
              items: [
                'Über File → New Project ein neues Projekt mit .Rproj erstellen',
                'Unterordner data/, scripts/ und output/ anlegen',
                'Unveränderte Rohdaten in data/ ablegen',
                'Skript in scripts/ mit library(...) und relativem Pfad starten',
              ],
              hints: ['Erst Projekt-Rahmen, dann Ordner, dann Rohdaten, dann Code.'],
              explain: 'Mit diesem Grundgerüst ist jedes Statistikprojekt vom ersten Tag an aufgeräumt und portabel.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Datei dem passenden Projekt-Unterordner zu.',
              groups: ['data/', 'scripts/', 'output/'],
              items: [
                { text: 'umfrage_raw.csv (Originaldaten aus dem Fragebogen)', group: 0 },
                { text: '01_daten_bereinigen.R', group: 1 },
                { text: 'ergebnis_plot.png', group: 2 },
                { text: '02_regression.R', group: 1 },
                { text: 'bericht.html', group: 2 },
              ],
              hints: ['Rohdaten = data/, Code = scripts/, fertige Dateien = output/.'],
              explain: 'Die klare Trennung verhindert Dateichaos und schützt Originaldaten.',
            },
            {
              type: 'spotError',
              prompt: 'Warum beschwert sich der Dozent über die ersten beiden Zeilen in Toms Abgabe-Skript?',
              steps: [
                'Tom packt seinen Projektordner als ZIP und schickt ihn zur Bewertung.',
                'Ganz oben in `analyse.R` steht: `install.packages("ggplot2")` und `setwd("C:/Users/Tom/Desktop/Uni")`.',
                'Auf dem Offline-Prüfrechner des Dozenten bricht das Skript schon in Zeile 1 und 2 ab.',
              ],
              errorIndex: 1,
              fixes: [
                '`install.packages()` gehört nicht in normale Analyse-Skripte (dort steht `library(ggplot2)`), und statt `setwd("C:/Users/...")` nutzt man ein `.Rproj` mit relativen Pfaden.',
                'Man muss `ggplot2` in jeder zweiten Zeile neu installieren.',
                'R-Skripte dürfen nicht als ZIP versendet werden.',
              ],
              correctFix: 0,
              hints: ['Schau genau auf beide Befehle in Zeile 2: Paket-Installation und absoluter Pfad!'],
              explain: 'Ein sauberes Skript lädt Pakete mit `library()` und nutzt relative Pfade im `.Rproj`.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Regeln zu Paketen und RStudio-Projekten.',
              text: 'Ein Paket installierst du einmalig per {{1}}, lädst es aber oben in jedem Skript mit {{2}}; durch eine {{3}}-Datei stimmt dein Working Directory automatisch.',
              gaps: [['install.packages("dplyr")'], ['library(dplyr)'], ['.Rproj']],
              distractors: ['setwd("C:/Users/...")', 'read.csv("data/...")'],
              hints: ['Einmalig installieren, in jeder Session laden, Projekt-Datei.'],
              explain: 'App installieren = `install.packages()`; App öffnen = `library()`; Projekt-Anker = `.Rproj`.',
            },
            makeLabelTask(
              'Ordne die Bestandteile der sauberen RStudio-Projektstruktur den Feldern im Baumdiagramm zu.',
              rprojHierarchy,
              [0, 1, 2, 3],
              ['Wurzeldatei oben und die drei Standard-Ordner darunter.'],
              'Die `.Rproj`-Datei verankert den Ordner mit den drei klaren Bereichen `data/`, `scripts/` und `output/`.',
            ),
          ],
        }),
      },
    ],
    test: makeSet('sr-st2-test', now, {
      kind: 'software',
      topic: 'Stufentest: Daten laden, Projekte & Diagnose in RStudio',
      intro: 'Zeig, dass du Working Directory, .Rproj-Struktur und saubere Fehlerdiagnose sicher beherrschst.',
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
            'Ein RStudio-Projekt (.Rproj) oder relative Pfade nutzen',
          ],
          correct: [0, 1, 3],
          hints: ['3 von 4 Antworten sind echte Best Practices.'],
          explain: 'Relative Pfade im `.Rproj` + Source-Skript + Test im frischen RStudio garantieren Portabilität.',
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Aktion dem richtigen Werkzeug bzw. Ordner zu.',
          groups: ['install.packages() (einmalig)', 'library() (im Skript)', 'data/ (Rohdaten-Ordner)'],
          items: [
            { text: 'Paket `dplyr` zum ersten Mal auf den PC herunterladen', group: 0 },
            { text: 'Paket `dplyr` zu Beginn jeder neuen Analyse-Session aktivieren', group: 1 },
            { text: 'Original-CSV aus einer Umfrage unverändert aufbewahren', group: 2 },
          ],
          hints: ['Herunterladen = install.packages; Aktivieren = library; Originaldaten = data/.'],
          explain: 'Diese drei Regeln trennen Installation, Analyse-Code und Rohdaten sauber voneinander.',
        },
      ],
    }),
  };

  const s3: Stage = {
    id: 'sr-s3',
    name: 'Stufe 3: Datenanalyse mit dplyr, ggplot2 & Berichten',
    goal: 'Datensätze mit Pipes & dplyr transformieren, klare ggplot2-Diagramme bauen und Ergebnisse mit Quarto/R Markdown teilen.',
    sheet: `# RStudio Stufe 3 – Spickzettel

- **Pipe (\`|>\` / \`%>%\`, Shortcut \`Strg+Shift+M\`):** reicht das Ergebnis links als erstes Argument an den nächsten Schritt weiter
- **dplyr-Verben:** \`filter()\` (Zeilen wählen, Achtung: \`==\`!), \`select()\` (Spalten wählen), \`mutate()\` (neue Spalte berechnen), \`group_by() |> summarise()\` (Gruppen-Kennzahlen), \`arrange(desc(...))\` (sortieren)
- **ggplot2-Schichten (mit \`+\` am Zeilenende!):** \`ggplot(df, aes(x = ..., y = ...)) + geom_point() + labs(title = ..., x = ..., y = ...) + theme_minimal()\`
- **aes()-Regel:** Spaltenabhängige Farbe/Größe **in** \`aes(color = kurs)\`; feste Farbe **außerhalb** (\`geom_point(color = "steelblue")\`)
- **Export & Quarto/R Markdown:** \`ggsave("output/plot.png", width = 7, height = 4, dpi = 300)\`, \`write.csv(res, "output/tab.csv", row.names = FALSE)\`; Quarto (\`.qmd\`) kombiniert **YAML-Kopf**, **Markdown-Text** & **R-Chunks** (\`Strg+Alt+I\`) → **Render** (\`Strg+Shift+K\`) läuft immer in einer frischen Session!`,
    lessons: [
      {
        id: 'sr-l5',
        title: 'Daten filtern & zusammenfassen mit Pipes & dplyr',
        goal: 'Lesbare Daten-Pipelines mit Pipe, filter(), select(), mutate(), group_by() und summarise() aufbauen.',
        set: makeSet('sr-l5-set', now, {
          kind: 'software',
          topic: 'Datentransformation mit Pipes & dplyr',
          intro: 'Mit fünf klaren Verben aus dem Paket `dplyr` und der Pipe liest sich deine Datenauswertung fast wie ein deutscher Satz.',
          style: 'discovery',
          format: 'workshop',
          hook: {
            title: 'Erst vergleichen: Welcher Code ist auf einen Blick lesbar?',
            text: 'Vergleiche zwei Schreibweisen für dieselbe Aufgabe: `head(arrange(filter(grades, punkte >= 50), desc(punkte)))` versus `grades |> filter(punkte >= 50) |> arrange(desc(punkte)) |> head()`. Welche Richtung liest du beim zweiten Code mit der Pipe `|>`?',
            analogy: 'Wie ein Fließband von links nach rechts statt russischer Matrjoschka-Puppen von innen nach außen.',
            check: {
              type: 'choice',
              q: 'In welcher Reihenfolge liest du eine Pipe-Kette wie `grades |> filter(...) |> head()`?',
              options: ['Natürlich von links nach rechts (Schritt für Schritt)', 'Von ganz innen nach außen', 'Zufällig'],
              correct: 0,
              why: 'Die Pipe `|>` leitet den Datensatz Schritt für Schritt von links nach rechts (bzw. oben nach unten) weiter.',
            },
          },
          commands: [
            { cmd: 'filter(df, bedingung)', where: 'dplyr', desc: 'Behält nur Zeilen, die deine Bedingung erfüllen (Vergleich mit ==)' },
            { cmd: 'select(df, spalte1, spalte2)', where: 'dplyr', desc: 'Wählt gezielt bestimmte Spalten aus' },
            { cmd: 'mutate(df, neu = ...)', where: 'dplyr', desc: 'Ergänzt eine neu berechnete Spalte' },
            { cmd: 'group_by(...) |> summarise(...)', where: 'dplyr', desc: 'Fasst Kennzahlen wie Mittelwert oder Anzahl pro Gruppe zusammen' },
          ],
          figures: [
            {
              caption: 'Schritt für Schritt durch das Fließband: von den Rohdaten zur Gruppen-Auswertung.',
              diagram: dplyrPipeFlow,
            },
          ],
          bites: [
            {
              title: 'Lesbare Daten-Ketten mit der Pipe (`|>` / `%>%`)',
              text: 'Statt verschachtelter Klammern reicht die **Pipe** (`|>` in modernem Base-R oder `%>%` im Tidyverse – eingefügt per `Strg+Shift+M`) das Ergebnis links einfach als erstes Argument an die nächste Funktion rechts weiter. Du liest `|>` im Kopf schlicht als **„und dann“**: „Nimm `grades`, *und dann* filtere, *und dann* berechne den Schnitt.“',
              takeaway: 'Die Pipe `|>` („und dann“) macht komplexe Datenverarbeitung Schritt für Schritt lesbar.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie lässt sich der Pipe-Operator `|>` beim Lesen einer `dplyr`-Kette am besten übersetzen?',
                options: ['„und dann“ (reicht das Ergebnis an den nächsten Schritt weiter)', '„lösche die Datei“', '„ist genau gleich“'],
                correct: 0,
                why: '`grades |> filter(...)` bedeutet: Nimm `grades`, und dann filtere es.',
              },
            },
            {
              title: 'Zeilen, Spalten & neue Variablen: `filter`, `select`, `mutate`',
              text: 'Die drei wichtigsten Umbau-Verben aus `library(dplyr)` sind: **`filter()`** wählt **Zeilen** nach Bedingungen (z. B. `filter(punkte >= 50)` oder `filter(kurs == "Statistik")`), **`select()`** wählt **Spalten** aus (z. B. `select(name, punkte)`), und **`mutate()`** erzeugt eine neue Spalte (z. B. `mutate(prozent = punkte / 100)`).',
              pitfall: 'In `filter()` prüfst du Gleichheit immer mit **doppeltem `==`** (`kurs == "Statistik"`), niemals mit einfachem `=`!',
              takeaway: '`filter()` = Zeilen; `select()` = Spalten; `mutate()` = neue Spalten (Vergleich immer mit `==`).',
              check: {
                type: 'gap',
                prompt: 'Um in `dplyr` nur die Zeilen zu behalten, bei denen `kurs` gleich `"Statistik"` ist, schreibst du `filter(kurs ___ "Statistik")`.',
                answer: ['=='],
                options: ['==', '=', '<-'],
                why: 'Doppeltes `==` vergleicht Werte auf Gleichheit; einfaches `=` ist für Funktionsargumente reserviert.',
              },
            },
            {
              title: 'Gruppen vergleichen: `group_by()` + `summarise()`',
              text: 'Willst du Kennzahlen **pro Gruppe** (z. B. je Kurs oder Semester), kombinierst du zwei Verben: **`group_by(kurs)`** teilt die Tabelle unsichtbar in Gruppen, und **`summarise(schnitt = mean(punkte, na.rm = TRUE), anzahl = n())`** verdichtet jede Gruppe auf genau eine Ergebniszeile. Mit **`arrange(desc(schnitt))`** sortierst du die beste Gruppe direkt nach oben.',
              takeaway: '`group_by()` + `summarise()` liefert Gruppen-Kennzahlen; `arrange(desc(...))` sortiert absteigend.',
              check: {
                type: 'tf',
                statement: 'Die Kombination `group_by(kurs) |> summarise(schnitt = mean(punkte, na.rm = TRUE))` berechnet für jeden Kurs genau eine eigene Durchschnittszahl.',
                answer: true,
                why: '`group_by()` gruppiert die Zeilen und `summarise()` verdichtet jede Gruppe auf eine Kennzahlen-Zeile.',
              },
            },
          ],
          example: {
            problem: 'Durchschnittspunktzahl aller bestandenen Klausuren (`punkte >= 50`) je Kurs berechnen und absteigend sortieren',
            steps: [
              '`library(dplyr)` laden und mit `grades |>` starten',
              '`filter(punkte >= 50) |> group_by(kurs)` wählt bestandene Zeilen und gruppiert nach Kurs',
              '`summarise(schnitt = mean(punkte, na.rm = TRUE), n = n()) |> arrange(desc(schnitt))` fasst zusammen und sortiert',
            ],
            answer: 'Eine kompakte Ergebnistabelle mit Kurs, Durchschnitt und Teilnehmerzahl – bestes Ergebnis ganz oben.',
          },
          tasks: [
            {
              type: 'order',
              prompt: 'Bringe die `dplyr`-Pipeline für bestandene Klausuren je Kurs in eine logische Reihenfolge.',
              items: [
                'grades |>',
                'filter(punkte >= 50) |>',
                'group_by(kurs) |>',
                'summarise(schnitt = mean(punkte, na.rm = TRUE)) |>',
                'arrange(desc(schnitt))',
              ],
              hints: ['Erst Datensatz, dann filtern, gruppieren, zusammenfassen, zuletzt sortieren.'],
              explain: 'Erst filterst du irrelevante Zeilen weg, gruppierst dann nach Kurs, berechnest den Schnitt und sortierst das Ergebnis.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Daten-Aufgabe dem richtigen `dplyr`-Verb zu.',
              groups: ['filter()', 'select()', 'mutate()', 'summarise()'],
              items: [
                { text: 'Nur Studierende aus dem 2. Semester behalten', group: 0 },
                { text: 'Nur die zwei Spalten `name` und `punkte` behalten', group: 1 },
                { text: 'Neue Spalte `bestanden = punkte >= 50` anhängen', group: 2 },
                { text: 'Mittelwert und Anzahl pro Gruppe auf je eine Zeile verdichten', group: 3 },
              ],
              hints: ['Zeilen = filter; Spalten = select; neue Spalte = mutate; verdichten = summarise.'],
              explain: 'Diese vier Verben lösen den Großteil aller tabellarischen Datenanalysen in R.',
            },
            {
              type: 'spotError',
              prompt: 'Warum bricht diese `dplyr`-Pipeline sofort mit einer Fehlermeldung ab?',
              steps: [
                'grades |>',
                '  filter(kurs = "Statistik") |>',
                '  summarise(schnitt = mean(punkte, na.rm = TRUE))',
              ],
              errorIndex: 1,
              fixes: [
                'In `filter()` muss ein doppeltes Gleichheitszeichen stehen: `filter(kurs == "Statistik")`.',
                'In `filter()` dürfen keine Anführungszeichen verwendet werden.',
                '`summarise()` muss vor `grades` stehen.',
              ],
              correctFix: 0,
              hints: ['Vergleich vs. Zuweisung in Zeile 2 prüfen!'],
              explain: 'R unterscheidet strikt zwischen Argument-Zuweisung (`=`) und Vergleich (`==`).',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Gruppen-Auswertung mit `dplyr`.',
              text: 'Um den Schnitt je Kurs trotz fehlender Werte zu berechnen, schreibst du: `grades |> {{1}}(kurs) |> {{2}}(schnitt = mean(punkte, {{3}}))`.',
              gaps: [['group_by'], ['summarise', 'summarize'], ['na.rm = TRUE']],
              distractors: ['select', 'read.csv'],
              hints: ['Gruppieren, zusammenfassen und fehlende Werte ignorieren.'],
              explain: '`group_by()` + `summarise()` mit `na.rm = TRUE` ist das Standardmuster für Gruppenstatistiken.',
            },
            makeLabelTask(
              'Ordne die vier Schritte der `dplyr`-Pipeline den richtigen Boxen im Ablaufdiagramm zu.',
              dplyrPipeFlow,
              [0, 1, 2, 3],
              ['Von den Rohdaten über Filter und neue Spalte bis zur Gruppierung.'],
              'Jeder Schritt im Fließband transformiert den Data Frame sauber für den nächsten Schritt.',
            ),
          ],
        }),
      },
      {
        id: 'sr-l6',
        title: 'Klare Diagramme bauen mit ggplot2',
        goal: 'Diagramme schichtweise mit ggplot(), aes(), dem passenden geom_*() und labs() erstellen.',
        set: makeSet('sr-l6-set', now, {
          kind: 'software',
          topic: 'Datenvisualisierung mit ggplot2',
          intro: 'Statt für jeden Diagrammtyp eine neue Syntax zu lernen, baust du in `ggplot2` jede Grafik nach derselben klaren Schicht-Logik.',
          style: 'classic',
          format: 'story',
          commands: [
            { cmd: 'ggplot(df, aes(x = ..., y = ...))', where: 'ggplot2', desc: 'Startet den Plot mit Datensatz und Achsen-Zuordnung' },
            { cmd: '+ geom_point() / + geom_col()', where: 'ggplot2', desc: 'Zeichnet Punkte (Streudiagramm) bzw. Balken für fertige Werte' },
            { cmd: '+ geom_histogram() / + geom_boxplot()', where: 'ggplot2', desc: 'Zeigt Verteilungen bzw. Gruppenvergleiche' },
            { cmd: '+ labs(title = ..., x = ..., y = ...) + theme_minimal()', where: 'ggplot2', desc: 'Ergänzt Titel, Achsenbeschriftung und aufgeräumtes Design' },
          ],
          figures: [
            {
              caption: 'Wie transparente Folien übereinander: Jede Schicht erweitert dein Diagramm mit `+`.',
              diagram: {
                type: 'layers',
                title: 'Die 4 Schichten von ggplot2',
                layers: [
                  { label: '4. Beschriftung & Design', note: '+ labs(title, x, y) + theme_minimal()' },
                  { label: '3. Geometrie (Diagrammform)', note: '+ geom_point() / geom_boxplot() / geom_col()' },
                  { label: '2. Zuordnung (Aesthetics)', note: 'aes(x = stunden, y = punkte, color = kurs)' },
                  { label: '1. Datensatz (Basis)', note: 'ggplot(data = grades)' },
                ],
              },
            },
          ],
          bites: [
            {
              title: 'Die Grammatik der Grafik: Schicht für Schicht mit `+`',
              text: 'In `library(ggplot2)` beginnt jedes Diagramm mit `ggplot(df, aes(x = ..., y = ...))` – das legt Datensatz und Achsen fest, zeichnet aber noch eine leere Leinwand. Erst die nächste Schicht (z. B. `geom_point()`) malt echte Formen darauf. Wichtig: Schichten in `ggplot2` verbindest du mit **`+`** am **Ende** der Zeile – nicht mit der Pipe `|>`!',
              analogy: 'Wie ein Overhead-Projektor mit Klarsichtfolien: Unten die Datenfolie, darüber das Koordinatensystem, dann Punkte, dann Titel.',
              pitfall: 'Zwei Klassiker-Fehler in `ggplot2`: `|>` statt `+` zwischen den Schichten schreiben, oder das `+` an den Anfang der neuen Zeile setzen!',
              takeaway: '`ggplot(df, aes(...))` + Geometrie + Beschriftung – immer verbunden mit `+` am Zeilenende.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Mit welchem Zeichen verbindest du die einzelnen Schichten (z. B. `ggplot(...)` und `geom_point()`) in `ggplot2`?',
                options: ['Mit `+` am Zeilenende', 'Mit `<-`', 'Mit `$`'],
                correct: 0,
                why: '`ggplot2` addiert grafische Schichten immer mit `+` am Ende der jeweiligen Zeile.',
              },
            },
            {
              title: 'Das richtige `geom_*()` für deine Frage wählen',
              text: 'Je nach Datentyp und Fragestellung tauschst du einfach die Geometrie-Schicht aus: **`geom_point()`** für den Zusammenhang zweier Zahlen (Streudiagramm), **`geom_histogram()`** für die Verteilung einer einzelnen Zahl, **`geom_boxplot()`** für den Verteilungsvergleich zwischen Gruppen und **`geom_col()`** für Balken zu bereits berechneten Gruppenwerten.',
              takeaway: '2 Zahlen = `geom_point()`; 1 Verteilung = `geom_histogram()`; Gruppenvergleich = `geom_boxplot()`; fertige Balkenwerte = `geom_col()`.',
              check: {
                type: 'gap',
                prompt: 'Um den Zusammenhang zwischen Lernstunden (Zahl) und Klausurpunkten (Zahl) als Streudiagramm darzustellen, ergänzt du `+ ___`.',
                answer: ['geom_point()', 'geom_point'],
                options: ['geom_point()', 'geom_histogram()', 'geom_col()'],
                why: '`geom_point()` zeichnet für jede Zeile einen Punkt im x/y-Koordinatensystem.',
              },
            },
            {
              title: 'Farbe innerhalb vs. außerhalb von `aes()` & saubere Labels',
              text: 'Merk dir die goldene `aes()`-Regel: Hängt eine Farbe von einer **Datenspalte** ab (z. B. jeder Kurs eine eigene Farbe), steht `color = kurs` **innerhalb** von `aes(...)`. Soll dagegen jeder Punkt einfach fest blau sein, steht `color = "steelblue"` **außerhalb** von `aes(...)` direkt in `geom_point(color = "steelblue")`. Zum Schluss machen `+ labs(title = ..., x = ..., y = ...)` und `+ theme_minimal()` das Diagramm sofort präsentationsreif.',
              pitfall: 'Schreibst du `aes(color = "blue")`, hält ggplot `"blue"` für eine Kategorie und färbt die Punkte trotzdem rot mit einer Legende „blue“!',
              takeaway: 'Spalte → in `aes()`; feste Farbe → außerhalb von `aes()`; Titel & Achsen über `labs()`.',
              check: {
                type: 'tf',
                statement: 'Wenn alle Punkte im Streudiagramm einheitlich blau sein sollen (unabhängig von einer Spalte), schreibst du `color = "steelblue"` außerhalb von `aes()`.',
                answer: true,
                why: 'Innerhalb von `aes()` werden nur Datenspalten abgebildet; feste Gestaltungswerte gehören direkt ins `geom_*()`.',
              },
            },
          ],
          example: {
            problem: 'Streudiagramm von Lernzeit (`stunden`) vs. `punkte`, farblich nach `kurs` getrennt und sauber beschriftet',
            steps: [
              '`ggplot(grades, aes(x = stunden, y = punkte, color = kurs)) +` legt Daten, Achsen und Gruppenfarbe fest',
              '`geom_point(size = 2.5) +` zeichnet die Punkte mit fester Punktgröße außerhalb von `aes()`',
              '`labs(title = "Lernzeit vs. Klausurpunkte", x = "Lernstunden", y = "Punkte") + theme_minimal()` rundet die Grafik ab',
            ],
            answer: 'Ein sofort verständlicher, sauber beschrifteter Plot im Plots-Tab unten rechts.',
          },
          tasks: [
            {
              type: 'classify',
              prompt: 'Ordne jede Analysefrage dem passendsten `ggplot2`-Geom zu.',
              groups: ['geom_point()', 'geom_histogram()', 'geom_boxplot()', 'geom_col()'],
              items: [
                { text: 'Zusammenhang zwischen Lernstunden und Klausurpunkten', group: 0 },
                { text: 'Verteilung der Körpergrößen in einer Stichprobe', group: 1 },
                { text: 'Notenverteilung zwischen drei verschiedenen Kursen vergleichen', group: 2 },
                { text: 'Balkendiagramm aus bereits berechneten Durchschnittswerten je Kurs', group: 3 },
              ],
              hints: ['Streudiagramm = point; Häufigkeitsverteilung = histogram; Gruppenboxen = boxplot; fertige Balken = col.'],
              explain: 'Weil alle Geoms derselben Grundsyntax folgen, kannst du Diagrammtypen in Sekunden wechseln.',
            },
            {
              type: 'spotError',
              prompt: 'Warum erzeugt dieser `ggplot2`-Code eine Fehlermeldung statt eines blauen Streudiagramms?',
              steps: [
                'ggplot(grades, aes(x = stunden, y = punkte)) |>',
                '  geom_point(color = "steelblue") +',
                '  labs(title = "Lernzeit")',
              ],
              errorIndex: 0,
              fixes: [
                'Zwischen `ggplot(...)` und `geom_point(...)` muss ein `+` stehen, keine Pipe `|>`.',
                '`labs()` darf niemals zusammen mit `geom_point()` verwendet werden.',
                '`x` und `y` dürfen nicht in `aes()` stehen.',
              ],
              correctFix: 0,
              hints: ['Schau ans Ende von Zeile 1: Welcher Operator verbindet ggplot-Schichten?'],
              explain: 'In `dplyr` nutzt man `|>`, aber innerhalb eines `ggplot2`-Aufbaus verbindet man Schichten immer mit `+`.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den sauberen `ggplot2`-Aufbau.',
              text: 'Die Achsen definierst du in `ggplot(grades, {{1}}(x = stunden, y = punkte))`, verbindest die nächste Schicht mit {{2}} `geom_point()`, und setzt Titel sowie Achsentexte per {{3}}(title = "Ergebnis").',
              gaps: [['aes'], ['+'], ['labs']],
              distractors: ['|>', 'filter'],
              hints: ['Aesthetics, Plus-Operator und Labels.'],
              explain: '`aes()`, `+` und `labs()` bilden das Grundgerüst jedes professionellen ggplots.',
            },
            {
              type: 'order',
              prompt: 'Setze die vier `ggplot2`-Zeilen in der richtigen Reihenfolge zusammen.',
              items: [
                'ggplot(grades, aes(x = kurs, y = punkte)) +',
                'geom_boxplot(fill = "lightblue") +',
                'labs(title = "Punkte nach Kurs", x = "Kurs", y = "Punkte") +',
                'theme_minimal()',
              ],
              hints: ['Erst ggplot-Basis, dann Geom, dann Beschriftung, zuletzt Theme (ohne + am Schluss!).'],
              explain: 'Nur die letzte Zeile steht ohne `+` am Ende.',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über `ggplot2` sind richtig?',
              options: [
                'Schichten werden mit `+` am Ende der jeweiligen Zeile verbunden',
                'Eine farbliche Trennung nach einer Datenspalte gehört in `aes(color = spalte)`',
                'Eine feste Farbe für alle Punkte gehört außerhalb von `aes()` ins `geom_*()`',
                'Ohne `geom_*()`-Schicht zeichnet `ggplot(df, aes(x, y))` bereits automatisch Balken',
              ],
              correct: [0, 1, 2],
              hints: ['3 von 4 Aussagen stimmen – ohne Geom bleibt die Fläche leer.'],
              explain: '`ggplot()` baut die Leinwand; erst `+ geom_*()` malt die gewünschte Diagrammform.',
            },
          ],
        }),
      },
      {
        id: 'sr-l7',
        title: 'Ergebnisse teilen: Quarto/R Markdown & Export',
        goal: 'Grafiken & Tabellen reproduzierbar exportieren und fertige HTML-/PDF-Berichte mit Quarto/R Markdown rendern.',
        set: makeSet('sr-l7-set', now, {
          kind: 'software',
          topic: 'Export, Quarto (.qmd) & R Markdown (.Rmd)',
          intro: 'Statt unscharfer Screenshots und manuellem Copy-Paste erzeugst du aus RStudio direkt druckreife Grafiken und vollautomatische Berichte.',
          style: 'classic',
          format: 'workshop',
          commands: [
            { cmd: 'ggsave("output/plot.png", width = 7, height = 4, dpi = 300)', where: 'Source-Skript', desc: 'Speichert den letzten ggplot scharf und reproduzierbar' },
            { cmd: 'write.csv(res, "output/tab.csv", row.names = FALSE)', where: 'Source-Skript', desc: 'Exportiert einen Data Frame ohne unnötige Zeilennummern-Spalte' },
            { cmd: 'R-Code-Chunk einfügen', shortcut: 'Ctrl+Alt+I', where: 'Quarto / R Markdown', desc: 'Fügt einen neuen ausführbaren R-Codeblock ein' },
            { cmd: 'Render / Knit ausführen', shortcut: 'Ctrl+Shift+K', where: 'Quarto / R Markdown', desc: 'Baut den kompletten HTML- oder PDF-Bericht in einer frischen Session' },
          ],
          figures: [
            {
              caption: 'Ein Quarto- (`.qmd`) oder R-Markdown-Dokument (`.Rmd`) vereint Metadaten, Text und ausführbaren Code in einer einzigen Datei.',
              diagram: {
                type: 'compare',
                title: 'Aufbau eines Quarto / R Markdown Berichts',
                columns: [
                  {
                    title: '1. YAML-Kopf (---)',
                    items: ['title: "Analyse"', 'author: "Name"', 'format: html / pdf'],
                  },
                  {
                    title: '2. Markdown-Text',
                    items: ['# Überschriften', '**Fett** & Listen', 'Interpretation der Zahlen'],
                  },
                  {
                    title: '3. R-Code-Chunks',
                    items: ['Einfügen: Strg+Alt+I', '#| echo: false (Code ausblenden)', 'Bettet Plots & Tabellen ein'],
                  },
                ],
              },
            },
          ],
          bites: [
            {
              title: 'Grafiken & Tabellen sauber per Code exportieren',
              text: 'Statt Plots per Hand abzufotografieren, speicherst du dein letztes `ggplot2`-Diagramm per Code mit **`ggsave("output/plot.png", width = 7, height = 4, dpi = 300)`** – immer exakt gleich groß und gestochen scharf. Berechnete Ergebnistabellen exportierst du mit **`write.csv(ergebnis, "output/tabelle.csv", row.names = FALSE)`**; das Argument `row.names = FALSE` verhindert eine störende leere Extra-Spalte `1, 2, 3` ganz links.',
              takeaway: '`ggsave(..., dpi = 300)` für scharfe Grafiken; `write.csv(..., row.names = FALSE)` für saubere Tabellen.',
              check: {
                type: 'choice',
                q: 'Warum ergänzt man bei `write.csv(ergebnis, "output/tabelle.csv", row.names = FALSE)` fast immer `row.names = FALSE`?',
                options: [
                  'Damit R keine unnötige Extra-Spalte mit Zeilennummern (1, 2, 3 …) in die CSV schreibt',
                  'Damit die CSV-Datei verschlüsselt wird',
                  'Damit die Spaltenüberschriften gelöscht werden',
                ],
                correct: 0,
                why: 'Standardmäßig schreibt `write.csv()` sonst eine unbenannte Nummerierungsspalte als erste Spalte mit.',
              },
            },
            {
              title: 'Reproduzierbare Berichte mit Quarto (`.qmd`) & R Markdown (`.Rmd`)',
              text: 'In einem **Quarto**-Dokument (`.qmd`, moderner Nachfolger von R Markdown `.Rmd`) stecken Text und Analyse in einer einzigen Datei: Ganz oben steht der **YAML-Kopf** zwischen `---` mit Titel und Ausgabeformat (`format: html` oder `pdf`). Darunter folgen normaler **Markdown-Text** (Überschriften `#`, Aufzählungen) und ausführbare **R-Code-Chunks** (schnell eingefügt mit `Strg+Alt+I`). Ändern sich später die Rohdaten, aktualisieren sich alle Zahlen und Plots im Bericht automatisch!',
              analogy: 'Wie ein lebendiges Word-Dokument, das seine eigenen Tabellen und Diagramme direkt aus den Rohdaten neu berechnet.',
              takeaway: 'YAML-Kopf + Markdown-Text + R-Code-Chunks (`Strg+Alt+I`) = ein sich selbst aktualisierender Bericht.',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Oben zwischen `---` legst du in einer Quarto-Datei Titel und Ausgabeformat im sogenannten ___-Kopf fest.',
                answer: ['YAML'],
                options: ['YAML', 'CSV', 'SQL'],
                why: 'Der YAML-Header am Dokumentanfang steuert Titel, Autor und Zielformat (`html`, `pdf`, `docx`).',
              },
            },
            {
              title: 'Render (`Strg+Shift+K`) & Chunk-Optionen verstehen',
              text: 'Ein Klick auf **Render** (bzw. Knit, Shortcut **`Strg+Shift+K`**) führt dein Dokument von oben bis unten in einer komplett **frischen, leeren R-Session** aus und erzeugt das fertige HTML/PDF. Mit der Chunk-Option **`#| echo: false`** in Quarto blendest du den R-Code für Leser aus, sodass im Bericht nur die fertige Grafik erscheint.',
              pitfall: 'Der Klassiker beim Rendern: `grades` liegt zwar im Environment, aber im `.qmd`-Dokument fehlt `load(...)` oder `library(...)` – beim Render bricht es sofort ab, weil Render in einer neuen leeren Session läuft!',
              takeaway: '`Strg+Shift+K` rendert in einer frischen Session – alle `library()`- und Ladebefehle müssen im Dokument stehen; `#| echo: false` versteckt Code.',
              check: {
                type: 'tf',
                statement: 'Beim Rendern (`Strg+Shift+K`) greift Quarto/R Markdown automatisch auf alle alten Variablen aus deinem RStudio-Environment zu.',
                answer: false,
                why: 'Render startet bewusst eine komplett frische R-Session, damit dein Bericht zu 100 % eigenständig und reproduzierbar ist.',
              },
            },
          ],
          example: {
            problem: 'Einen kurzen, eigenständigen Quarto-Bericht (`bericht.qmd`) mit Grafik-Export erstellen',
            steps: [
              'YAML-Kopf mit `title: "Klausurauswertung"` und `format: html` oben zwischen `---` anlegen',
              'Im ersten R-Chunk (`Strg+Alt+I`) `library(dplyr)`, `library(ggplot2)` und `read.csv("data/grades.csv")` eintragen',
              'Plot-Chunk mit `#| echo: false` und `ggsave("output/plot.png", width = 7, height = 4, dpi = 300)` ergänzen und mit `Strg+Shift+K` rendern',
            ],
            answer: 'Ein sauberer HTML-Bericht ohne Code-Ballast plus hochauflösende PNG-Grafik im Ordner `output/`.',
          },
          tasks: [
            {
              type: 'shortcut',
              mode: 'keys',
              prompt: 'Starte das Rendern (bzw. Knitten) deines Quarto- oder R-Markdown-Berichts per Tastenkürzel.',
              keys: ['Ctrl', 'Shift', 'K'],
              macKeys: ['Cmd', 'Shift', 'K'],
              context: 'RStudio Quarto / R Markdown',
              hints: ['K wie Knit, zusammen mit Strg und Shift.'],
              explain: 'Strg+Shift+K (⌘+Shift+K) führt alle Chunks frisch aus und erzeugt den fertigen Bericht.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jedes Element dem richtigen Baustein einer Quarto-Datei (`.qmd`) zu.',
              groups: ['YAML-Kopf (oben zwischen ---)', 'Markdown-Text', 'R-Code-Chunk'],
              items: [
                { text: '`format: html` und `title: "Umfrage 2026"`', group: 0 },
                { text: 'Überschriften (`## Fazit`) und Interpretation der Ergebnisse', group: 1 },
                { text: '`library(ggplot2)` und der Plot-Code', group: 2 },
                { text: '`#| echo: false` zum Ausblenden des Codes im fertigen Bericht', group: 2 },
              ],
              hints: ['Metadaten = YAML; Prosa = Markdown; Ausführung = R-Chunk.'],
              explain: 'Diese klare Dreiteilung macht Quarto-Dokumente lesbar und vollständig automatisiert.',
            },
            {
              type: 'spotError',
              prompt: 'Warum scheitert Pauls Quarto-Bericht beim Klick auf „Render“, obwohl der Plot vorher im RStudio-Editor lief?',
              steps: [
                'Paul hat `grades <- read.csv("data/grades.csv")` vorhin einmal in der Console ausgeführt.',
                'In seiner Datei `bericht.qmd` steht nur der Diagramm-Befehl für `grades`, ohne dass `grades` oder `library(ggplot2)` im Dokument geladen werden.',
                'Beim Klick auf Render (`Strg+Shift+K`) meldet Quarto: `Error: object "grades" not found`.',
              ],
              errorIndex: 1,
              fixes: [
                'Render läuft in einer frischen R-Session – `library(ggplot2)` und `read.csv(...)` müssen direkt in einem R-Chunk im Dokument stehen.',
                'Quarto kann keine Diagramme darstellen.',
                'Man muss vor dem Rendern erst den Plots-Tab schließen.',
              ],
              correctFix: 0,
              hints: ['Greift Render auf das aktuelle Environment zu oder startet es frisch?'],
              explain: 'Nur was direkt im `.qmd`/`.Rmd`-Dokument geladen und berechnet wird, existiert beim Rendern.',
            },
            {
              type: 'scenario',
              prompt: 'Du gibst morgen eine Statistik-Auswertung als HTML-Bericht plus druckreife Grafik und saubere CSV-Ergebnistabelle ab.',
              start: 's0',
              nodes: [
                {
                  id: 's0',
                  text: 'Wie exportierst du dein fertiges `ggplot2`-Diagramm für die Präsentation?',
                  choices: [
                    { text: 'Mit `ggsave("output/plot.png", width = 7, height = 4, dpi = 300)` im Skript', next: 's1', score: 2, feedback: 'Perfekt – reproduzierbare Maße und 300 dpi Druckqualität!' },
                    { text: 'Kleines Screenshot-Fenster im Plots-Tab abfotografieren', next: 's1', score: 0, feedback: 'Oft unscharf und bei Datenupdates musst du jedes Mal neu knipsen.' },
                  ],
                },
                {
                  id: 's1',
                  text: 'In deinem Quarto-Bericht sollen Leser nur das fertige Diagramm sehen, aber nicht die 10 Zeilen ggplot-Code. Was ergänzt du im Chunk?',
                  choices: [
                    { text: '`#| echo: false` oben im R-Chunk und anschließend mit `Strg+Shift+K` rendern', next: 'end', score: 2, feedback: 'Sauber gelöst – der Code läuft, bleibt aber im Bericht elegant ausgeblendet!' },
                    { text: 'Den gesamten Plot-Code aus dem Dokument löschen', next: 'end', score: 0, feedback: 'Ohne Code wird im Bericht gar kein Diagramm mehr erzeugt.' },
                  ],
                },
                { id: 'end', text: 'Reproduzierbarer Bericht, scharfe Grafik und saubere Tabelle – abgabebereit!', choices: [] },
              ],
              hints: ['Code-basierter Export mit `ggsave()` und Chunk-Option `#| echo: false`.'],
              explain: 'Mit `ggsave()`, `write.csv(..., row.names = FALSE)` und Quarto-Render liefest du reproduzierbare Profi-Qualität.',
            },
            {
              type: 'explain',
              prompt: 'Erkläre einer Kommilitonin kurz, warum ein Quarto-Bericht + `ggsave()` dem manuellen Kopieren von Zahlen und Screenshots nach Word überlegen ist.',
              concept: 'Reproduzierbares Reporting mit Quarto/R Markdown & ggsave()',
              audience: 'eine Kommilitonin vor der Bachelorarbeit',
              keyPoints: [
                { criterion: 'Erklärt, dass bei Datenänderungen alle Zahlen, Tabellen und Plots beim Rendern automatisch ohne Copy-Paste-Fehler aktualisiert werden', points: 2 },
                { criterion: 'Nennt, dass Render in einer frischen Session Reproduzierbarkeit prüft und `ggsave()` konsistente, hochauflösende Grafiken liefert', points: 2 },
              ],
              solution: 'Wenn kurz vor Abgabe ein Messfehler in den Rohdaten korrigiert wird, musst du in Word alle Zahlen, Tabellen und Screenshots fehleranfällig von Hand austauschen. In einem Quarto-Dokument stehen Text und R-Code zusammen: Ein Klick auf Render (`Strg+Shift+K`) berechnet alles in einer frischen Session automatisch neu, und `ggsave()` exportiert Grafiken immer in identischer, scharfer Auflösung.',
              hints: ['Denk an späte Datenkorrekturen, Copy-Paste-Fehler und die frische Render-Session.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sr-s3-test', now, {
      kind: 'software',
      topic: 'Stufentest: dplyr, ggplot2 & Quarto-Berichte',
      intro: 'Zeig, dass du moderne Datenanalyse, Visualisierung und reproduzierbares Reporting in RStudio beherrschst.',
      tasks: [
        {
          type: 'order',
          prompt: 'Ordne die typische `dplyr`-Pipeline von den Rohdaten bis zur sortierten Gruppentabelle.',
          items: [
            'grades |>',
            'filter(semester == 2) |>',
            'group_by(kurs) |>',
            'summarise(schnitt = mean(punkte, na.rm = TRUE)) |>',
            'arrange(desc(schnitt))',
          ],
          hints: ['Daten → filtern → gruppieren → zusammenfassen → sortieren.'],
          explain: 'Die Pipe führt deinen Datensatz klar von oben nach unten durch alle Transformationsschritte.',
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in diesem `ggplot2`-Code.',
          steps: [
            'ggplot(grades, aes(x = stunden, y = punkte)) |>',
            '  geom_point(color = "steelblue") +',
            '  theme_minimal()',
          ],
          errorIndex: 0,
          fixes: [
            'In `ggplot2` verbindet man Schichten mit `+` statt mit der Pipe `|>`.',
            '`theme_minimal()` muss in `aes()` stehen.',
            '`geom_point()` akzeptiert keine Farbnamen.',
          ],
          correctFix: 0,
          hints: ['Achte auf den Operator am Ende von Zeile 1.'],
          explain: 'Innerhalb von `ggplot2` werden alle Schichten mit `+` kombiniert.',
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die beiden sauberen Export-Befehle in R.',
          text: 'Ein hochauflösendes Diagramm speicherst du per {{1}}("output/plot.png", dpi = 300); beim Tabellen-Export verhindert {{2}} eine unnötige Zeilennummern-Spalte.',
          gaps: [['ggsave'], ['row.names = FALSE']],
          distractors: ['getwd', 'rm(list = ls())'],
          hints: ['ggplot save und Argument gegen Zeilennummern in `write.csv()`.'],
          explain: '`ggsave()` und `write.csv(..., row.names = FALSE)` machen Exporte sauber und wiederholbar.',
        },
        {
          type: 'shortcut',
          mode: 'keys',
          prompt: 'Mit welchem Shortcut renderst (knittest) du einen Quarto- oder R-Markdown-Bericht in RStudio?',
          keys: ['Ctrl', 'Shift', 'K'],
          macKeys: ['Cmd', 'Shift', 'K'],
          hints: ['Strg + Shift + K'],
          explain: 'Strg+Shift+K baut dein Dokument komplett neu in einer sauberen Session.',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Quarto (`.qmd`) / R Markdown (`.Rmd`) treffen zu?',
          options: [
            'Render führt alle R-Chunks in einer komplett frischen R-Session aus',
            'Alle benötigten `library()`- und Ladebefehle müssen direkt im Dokument stehen',
            'Mit `#| echo: false` lässt sich der R-Code ausblenden, während das Diagramm sichtbar bleibt',
            'YAML-Kopf, Text und Code müssen immer in drei getrennten Dateien liegen',
          ],
          correct: [0, 1, 2],
          hints: ['3 von 4 Aussagen stimmen – der Clou von Quarto ist gerade, dass alles in einer Datei liegt.'],
          explain: 'Eigenständige frische Ausführung und flexible Chunk-Optionen machen Quarto ideal für Berichte.',
        },
      ],
    }),
    challenge: {
      id: 'ch-rstudio-stats-check',
      tool: 'math',
      mode: 'mission',
      domain: 'software',
      title: 'Praxis-Mission: Reproduzierbare Datenpipeline in RStudio',
      goal: 'Prüfe eine komplette R-Analyse von `dplyr`-Pipeline über `ggplot2`-Export bis zum sauberen Quarto-Bericht.',
      instructions: 'Löse die drei typischen RStudio-Praxisfälle aus Datenbereinigung, Visualisierung und Reporting und hake die Reproduzierbarkeits-Checkliste ab.',
      linkTab: 'calc',
      questions: [
        {
          prompt: 'Deine Spalte `punkte` enthält zwei fehlende Werte (`NA`). Warum liefert `summarise(schnitt = mean(punkte))` plötzlich nur `NA` – und wie behebst du es sauber?',
          options: [
            '`mean()` propagiert `NA` standardmäßig – `mean(punkte, na.rm = TRUE)` ignoriert fehlende Werte explizit',
            'Man muss die Pipe `|>` durch `+` ersetzen',
            'Man löscht im Environment-Tab alle Variablen mit `rm(list = ls())`',
          ],
          correct: 0,
          explain: 'In R ist `NA` ansteckend, damit fehlende Daten nicht still untergehen. Erst `na.rm = TRUE` (oder gezieltes `filter(!is.na(punkte))`) berechnet den Mittelwert bewusst ohne `NA`.',
        },
        {
          prompt: 'Du möchtest ein `ggplot2`-Streudiagramm für deine Arbeit reproduzierbar in 300 dpi exportieren. Welcher Code ist syntaktisch und fachlich korrekt?',
          options: [
            '`ggplot(df, aes(x = zeit, y = punkte)) + geom_point() + theme_minimal()` gefolgt von `ggsave("output/plot.png", width = 7, height = 4, dpi = 300)`',
            '`ggplot(df, aes(x = zeit, y = punkte)) |> geom_point() |> theme_minimal()` und Screenshot vom Plots-Tab',
            '`write.csv(plot, "plot.png")` ohne `row.names`',
          ],
          correct: 0,
          explain: '`ggplot2`-Schichten werden immer mit `+` (nicht `|>`) verbunden, und `ggsave()` garantiert feste Maße und 300 dpi bei jedem Datenupdate.',
        },
        {
          prompt: 'Dein Quarto-Bericht (`.qmd`) soll bei Kommilitoninnen auf jedem Rechner per `Strg+Shift+K` laufen und beim Diagramm nur die Grafik (ohne R-Code) zeigen. Was brauchst du?',
          options: [
            'Arbeiten im `.Rproj`-Projekt mit relativen Pfaden, alle `library()`-Aufrufe im Dokument und `#| echo: false` im Plot-Chunk',
            'Absoluten Pfad `C:/Users/Ich/Desktop/daten.csv` und Pakete nur einmal vorher in der Konsole laden',
            'Den Plot-Code aus dem `.qmd`-Dokument komplett löschen',
          ],
          correct: 0,
          explain: 'Quarto rendert immer in einer frischen R-Session: `.Rproj` + relative Pfade + vollständige `library()`-Zeilen sichern Reproduzierbarkeit, und `#| echo: false` blendet nur den Code aus.',
        },
      ],
      checklist: [
        'Analyse in einem RStudio-Projekt (`.Rproj`) mit relativen Dateipfaden aufgebaut',
        'Fehlende Werte (`NA`) geprüft und Tabellen sauber mit `row.names = FALSE` exportiert',
        'Quarto-Bericht (`Strg+Shift+K`) in einer frischen Session fehlerfrei gerendert',
      ],
    },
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
        'In 3 Stufen beherrschst du zuerst die 4 RStudio-Quadranten, Tempo-Kürzel und Datenobjekte (Vektoren & Data Frames), sicherst danach deine Reproduzierbarkeit mit Working Directory, `.Rproj`-Projekten & Fehlerdiagnose und analysierst & teilst schließlich echte Daten mit `dplyr`, `ggplot2` und Quarto-Berichten.',
      duration: 'ca. 2–3 Stunden',
    },
    stages: [s1, s2, s3],
    createdAt: now,
    updatedAt: now,
  };
}
