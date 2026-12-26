import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildLinuxBashStagesA(now = Date.now()): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (reused in figures & makeLabelTask)
     ============================================================================ */

  const linuxTreeDiagram: Diagram = {
    type: 'hierarchy',
    title: 'Der Linux-Verzeichnisbaum ab Root (/)',
    root: '/ (Root)',
    children: [
      { label: '/home (Benutzerordner ~)', children: ['learner/notes', 'learner/logs'] },
      { label: '/etc (System-Konfiguration)', children: ['hosts', 'ssh'] },
      { label: '/var (Logs & variable Daten)', children: ['log', 'tmp'] },
      { label: '/usr (Programme & Bibliotheken)', children: ['bin', 'lib'] },
    ],
  };

  const streamsDiagram: Diagram = {
    type: 'flow',
    title: 'Die drei Standard-Streams eines Linux-Prozesses',
    steps: [
      'stdin (FD 0 · Eingabe)',
      'Programm / Befehl',
      'stdout (FD 1 · normale Ausgabe >)',
      'stderr (FD 2 · Fehlerausgabe 2>)',
    ],
  };

  const pipeFlowDiagram: Diagram = {
    type: 'flow',
    title: 'Unix-Pipe-Kette für schnelle Log-Analyse',
    steps: [
      'cat access.log (Rohdaten)',
      'grep 500 (Fehler filtern)',
      'sort (Zeilen ordnen)',
      'uniq (Duplikate entfernen)',
      'wc -l (Treffer zählen)',
    ],
  };

  /* ============================================================================
     STUFE 1: ORIENTIERUNG & DATEISYSTEM (Lektionen 1–4)
     ============================================================================ */

  const s1: Stage = {
    id: 'slnx-st1',
    name: 'Stufe 1: Orientierung & Dateisystem',
    goal: 'Das Terminal selbstsicher öffnen, den Linux-Verzeichnisbaum lesen, blitzschnell navigieren, Dateien und Ordner verwalten sowie Inhalte gefahrlos inspizieren.',
    sheet: `# Linux & Terminal Stufe 1 – Spickzettel

- **Prompt & Orientierung:** \`learner@merkora:~/projekte$\` zeigt **Benutzer**, **Hostname**, **aktuellen Ordner** und **Rechte-Symbol** (\`$\` normaler Nutzer, \`#\` root). \`pwd\` (*print working directory*) nennt deinen genauen Pfad.
- **Inhalte auflisten (\`ls\`):**
  - \`ls\` = sichtbare Dateien/Ordner
  - \`ls -l\` = Langformat (Rechte, Besitzer, Größe, Name)
  - \`ls -a\` = inkl. versteckter Dotfiles (\`.env\`, \`.gitignore\`)
  - \`ls -la\` = Langformat **und** versteckte Dateien (Standard-Profi-Befehl)
- **Verzeichnisbaum & Kürzel:** \`/\` = Root (oberste Wurzel, keine Laufwerksbuchstaben wie \`C:\\\`), \`~\` = Home-Verzeichnis (\`/home/learner\`), \`.\` = aktueller Ordner, \`..\` = eine Ebene höher.
- **Navigation & Erstellen:** \`cd <pfad>\` wechselt Ordner (\`cd ..\` hoch, \`cd ~\` oder \`cd\` nach Hause). **Absoluter Pfad** startet immer mit \`/\` (z. B. \`/etc/hosts\`); **relativer Pfad** startet ab dem aktuellen Ordner (z. B. \`logs/auth.log\`). \`mkdir -p a/b/c\` legt ganze Ordnerketten an; \`touch datei.txt\` erstellt leere Dateien.
- **Kopieren, Verschieben, Löschen:** \`cp quelle ziel\` (Ordner mit \`cp -r\`), \`mv alt neu\` (verschieben **oder** umbenennen!), \`rm datei\` löscht **sofort ohne Papierkorb** (\`rm -r ordner\` rekursiv; Vorsicht bei \`rm -rf\`!).
- **Lesen & Tempo:** \`cat\` für kleine Dateien, \`head -n 10\` / \`tail -n 10\` für Anfang/Ende, \`wc -l\` zählt Zeilen, \`less\` blättert große Logs seitenweise (\`q\` beendet). \`Tab\` vervollständigt Pfade, \`↑/↓\` blättert durch die History, \`Strg+R\` durchsucht alte Befehle.`,
    lessons: [
      /* ---------- Lektion 1 ---------- */
      {
        id: 'slnx-l1',
        title: 'Warum das Terminal? Prompt, pwd, ls & Verzeichnisbaum',
        goal: 'Den Shell-Prompt lesen, dich mit pwd und ls (-l, -a, -la) orientieren und den Linux-Verzeichnisbaum (/, ~, ., ..) sicher verstehen.',
        set: makeSet('slnx-l1-set', now, {
          kind: 'software',
          topic: 'Terminal-Einstieg, Prompt, pwd, ls & Verzeichnisbaum',
          intro: 'Auf Servern, in Docker-Containern und in der Entwicklung gibt es oft keine Maus – mit drei Basisbefehlen siehst du sofort mehr als in jedem Dateimanager.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Erster Login auf dem neuen Linux-Server',
            role: 'Junior-Sysadmin beim ersten Server-Check',
            setting: 'Du verbindest dich erstmals mit einem Linux-Projektserver (`srv`) und musst herausfinden, wo du stehst und ob eine versteckte `.env`-Konfiguration vorhanden ist.',
            goal: 'Prompt deuten, aktuellen Pfad bestimmen und mit `ls -la` alle sichtbaren wie versteckten Dateien aufdecken.',
          },
          glossary: [
            { term: 'Shell (z. B. Bash)', def: 'Der Kommandozeilen-Interpreter, der deine Befehle liest, ausführt und Ergebnisse zurückgibt.' },
            { term: 'Prompt', def: 'Die Eingabeaufforderung vor dem Cursor, z. B. `learner@merkora:~$`, die Nutzer, Rechner und aktuellen Ordner anzeigt.' },
            { term: 'Root (/)', def: 'Die einzige oberste Wurzel des gesamten Linux-Dateisystems – alle Ordner hängen darunter.' },
            { term: 'Dotfile (.datei)', def: 'Eine Datei oder ein Ordner, dessen Name mit einem Punkt beginnt (z. B. `.env`, `.bashrc`) und standardmäßig ausgeblendet ist.' },
          ],
          commands: [
            { cmd: 'pwd', where: 'Terminal', desc: 'Zeigt den vollständigen Pfad des aktuellen Arbeitsverzeichnisses' },
            { cmd: 'ls', where: 'Terminal', desc: 'Listet sichtbare Dateien und Unterordner im Verzeichnis auf' },
            { cmd: 'ls -l', where: 'Terminal', desc: 'Zeigt Details: Dateityp, Rechte, Besitzer, Größe und Namen' },
            { cmd: 'ls -a / ls -la', where: 'Terminal', desc: 'Zeigt auch versteckte Dotfiles (`.env`) – mit `-la` direkt als Detailtabelle' },
          ],
          figures: [
            {
              caption: 'Unter Linux gibt es kein C:\\ oder D:\\ – alles hängt an einem einzigen Baum unter Root (/).',
              diagram: linuxTreeDiagram,
            },
            {
              caption: 'Dieselbe Ordneransicht – aber je nach Option liefert `ls` völlig unterschiedliche Informationen.',
              diagram: {
                type: 'compare',
                title: 'Die wichtigsten `ls`-Varianten im Vergleich',
                columns: [
                  {
                    title: 'ls (Standard)',
                    items: ['Nur sichtbare Namen', 'Kompakt nebeneinander', 'Versteckt `.env` & `.git`'],
                  },
                  {
                    title: 'ls -l (Long)',
                    items: ['Eine Zeile pro Eintrag', 'Rechte (`-rw-r--r--`)', 'Besitzer & Dateigröße'],
                  },
                  {
                    title: 'ls -la (All + Long)',
                    items: ['Alle Details wie `-l`', 'Zeigt Dotfiles (`.env`)', 'Zeigt auch `.` und `..`'],
                  },
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Orientierungs-Sandbox',
              cwd: '/home/learner/server',
              files: {
                'README.txt': 'Merkora Webserver v2.4\n',
                '.env': 'PORT=8080\nENV=production\n',
                'logs/start.log': 'Server gestartet\n',
              },
              starter: 'pwd',
              ask: 'Probiere nacheinander `pwd`, `ls`, `ls -l` und `ls -la` aus – achte auf die versteckte `.env`-Datei!',
            },
          ],
          bites: [
            {
              title: 'Warum Profis das Terminal lieben – und was der Prompt verrät',
              text: 'Ein grafischer Dateimanager ist bequem für einzelne Klicks, aber das **Terminal** (mit einer **Shell** wie `bash` oder `zsh`) ist **präzise, blitzschnell, automatisierbar** und funktioniert sogar über schwache Fernverbindungen auf Servern ohne Bildschirm. Links vor dem Cursor steht der **Prompt**, z. B. `learner@merkora:~/projekte$`: Er nennt deinen Benutzernamen (`learner`), den Rechnernamen (`merkora`), das aktuelle Verzeichnis (`~/projekte`) und am Ende `$` (normaler Nutzer) oder `#` (Administrator `root`). Mit `pwd` (*print working directory*) gibst du jederzeit deinen exakten Standort aus.',
              analogy: 'Klicken in der Oberfläche ist wie ein Restaurant mit bunter Bilderkarte; das Terminal ist wie ein direktes Gespräch mit dem Küchenchef – exakt, wiederholbar und ohne Umwege.',
              takeaway: 'Der Prompt zeigt `user@host:ordner$`, und `pwd` liefert dir jederzeit deinen exakten absoluten Pfad.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Was bedeutet ein `#` statt eines `$` am Ende des Linux-Prompts?',
                options: [
                  'Du arbeitest mit vollen Administratorrechten als `root`',
                  'Das Terminal ist im schreibgeschützten Lesemodus',
                  'Im aktuellen Ordner gibt es keine Dateien',
                ],
                correct: 0,
                why: 'Das `$` steht für reguläre Benutzer, während `#` warnt, dass jeder Befehl mit vollen `root`-Rechten ausgeführt wird.',
              },
            },
            {
              title: 'Ein einziger Verzeichnisbaum: `/`, `~`, `.` und `..`',
              text: 'Anders als unter Windows gibt es unter Linux keine Laufwerksbuchstaben (`C:\\`, `D:\\`). Alle Dateien, Festplatten und Konfigurationen hängen an **einem einzigen Baum**, dessen Wurzel der Schrägstrich **`/` (Root)** ist. Wichtige Standardordner sind `/home` (persönliche Benutzerordner), `/etc` (Konfigurationsdateien), `/var` (Logs & veränderliche Daten) und `/usr` (Programme). Dazu kommen drei unverzichtbare Kürzel: **`~`** (Tilde) ist dein eigenes Home-Verzeichnis (z. B. `/home/learner`), **`.`** bezeichnet exakt das **aktuelle** Verzeichnis und **`..`** steht für das **übergeordnete** Elternverzeichnis.',
              analogy: 'Stell dir `/` als Stamm eines auf den Kopf gestellten Baums vor: `/home/learner` ist ein Ast, `.` ist der Zweig, auf dem du gerade sitzt, und `..` ist der nächsthöhere Ast Richtung Stamm.',
              takeaway: '`/` = Wurzel, `~` = eigenes Home-Verzeichnis, `.` = hier, `..` = eine Ebene nach oben.',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Das Kürzel ___ steht in der Linux-Shell immer für dein persönliches Home-Verzeichnis (z. B. `/home/learner`).',
                answer: ['~', 'Tilde'],
                options: ['~', '/', '..'],
                why: 'Die Tilde `~` wird von der Shell automatisch zu deinem Home-Pfad (hier `/home/learner`) erweitert.',
              },
            },
            {
              title: 'Sehen, was wirklich da ist: `ls`, `ls -l`, `ls -a` und `ls -la`',
              text: 'Mit `ls` (*list*) schaust du in ein Verzeichnis. Flags (Optionen mit `-`) schalten Zusatzinfos ein und lassen sich kombinieren: **`ls -l`** liefert das Langformat mit Dateityp (`d` = Ordner, `-` = Datei), Zugriffsrechten, Besitzer und Größe. **`ls -a`** (*all*) deckt **versteckte Dateien** auf – unter Linux beginnt deren Name einfach mit einem Punkt (sogenannte **Dotfiles** wie `.env`, `.gitignore` oder `.bashrc`). Im Alltag tippen Profis fast reflexartig **`ls -la`**, um nichts zu übersehen.',
              pitfall: 'Unter Linux gibt es kein spezielles „Versteckt“-Attribut im Dateisystem – allein der führende Punkt im Dateinamen blendet eine Datei bei normalem `ls` aus!',
              contrast: {
                myth: 'Wenn `ls` in einem Ordner nichts anzeigt, ist der Ordner garantiert komplett leer.',
                reality: 'Er kann voll mit Dotfiles wie `.env`, `.git/` oder `.ssh/` sein – erst `ls -a` oder `ls -la` zeigt die ganze Wahrheit.',
                why: 'Konfigurations- und Geheimnisdateien beginnen aus Konvention mit `.`, damit sie die normale Dateiliste nicht überladen.',
              },
              takeaway: '`ls -la` zeigt dir alle Details UND alle versteckten Punkt-Dateien auf einen Blick.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Mit `ls -l` (ohne `-a`) werden Dateien wie `.env` oder `.gitignore` ebenfalls automatisch angezeigt.',
                answer: false,
                why: '`-l` schaltet nur die Detailansicht ein; für Dateien mit führendem Punkt brauchst du zwingend `-a` (also `ls -a` oder `ls -la`).',
              },
            },
          ],
          example: {
            problem: 'Du loggst dich in ein Projektverzeichnis ein und willst prüfen, wo du genau bist und ob dort eine versteckte `.env`-Datei samt Dateigröße liegt.',
            steps: [
              'Tippe `pwd` ein → Ausgabe z. B. `/home/learner/webapp` (du kennst deinen exakten Standort).',
              'Tippe `ls` ein → du siehst `README.md  app.ts`, aber noch keine `.env`.',
              'Tippe `ls -la` ein → nun erscheint `-rw------- 1 learner users 48 .env` inklusive Rechten und Größe in Bytes.',
            ],
            answer: '`pwd` nennt den absoluten Pfad; `ls -la` enthüllt die versteckte `.env`-Datei samt Rechten und Größe.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum war `.env` nach dem bloßen `ls` im zweiten Schritt noch nicht sichtbar?',
              options: [
                'Weil Dateien mit führendem Punkt standardmäßig ausgeblendet werden, bis man `-a` angibt',
                'Weil `.env` im Ordner `/etc` liegt',
                'Weil `ls` nur Dateien über 1 KB anzeigt',
              ],
              correct: 0,
              explain: 'Erst `-a` (*all*) macht Dotfiles wie `.env` oder `.gitignore` sichtbar.',
            },
            whatIf: {
              question: 'Was passiert, wenn du in `ls -la` ganz links ein `d` statt eines `-` siehst (z. B. `drwxr-xr-x`)?',
              answer: 'Das führende `d` steht für *directory* (Verzeichnis/Ordner); ein `-` am Anfang markiert eine reguläre Datei.',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jedes Linux-Pfadsymbol und jeden Standardordner der richtigen Bedeutung zu.',
              groups: ['Pfad-Kürzel', 'System-Verzeichnis unter /'],
              items: [
                { text: '`~` (eigenes Home-Verzeichnis)', group: 0 },
                { text: '`..` (übergeordneter Ordner)', group: 0 },
                { text: '`.` (aktuelles Verzeichnis)', group: 0 },
                { text: '`/etc` (Konfigurationsdateien)', group: 1 },
                { text: '`/var` (Logs & veränderliche Daten)', group: 1 },
              ],
              hints: ['Kürzel stehen für relative/persönliche Positionen; `/etc` und `/var` sind feste Systemordner.'],
              explain: '`~`, `.` und `..` sind Navigationskürzel, während `/etc` und `/var` feste Zweige unter Root `/` sind.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 1,
              prompt: 'Ergänze die passenden Basisbefehle für die erste Orientierung im Terminal.',
              text: 'Mit {{1}} zeigst du deinen aktuellen Pfad an. Um Details wie Rechte und Größen inklusive versteckter Dateien wie `.env` zu sehen, nutzt du {{2}}. Die Wurzel des gesamten Dateisystems heißt {{3}}.',
              gaps: [['pwd'], ['ls -la', 'ls -al'], ['/']],
              distractors: ['ls -l', 'cd'],
              hints: ['*print working directory*, kombiniertes `ls`-Flag und das Root-Symbol.'],
              explain: '`pwd` nennt den Standort, `ls -la` zeigt Details plus Dotfiles, und `/` ist das Wurzelverzeichnis.',
            },
            {
              type: 'terminal',
              afterBite: 2,
              level: 2,
              prompt: 'Orientierungs-Check in `/home/learner/srv`: Gib zuerst mit `pwd` deinen aktuellen Pfad aus und mache danach mit `ls -la` die versteckte `.env`-Datei sichtbar.',
              cwd: '/home/learner/srv',
              files: {
                'index.html': '<h1>Merkora</h1>\n',
                '.env': 'APP_SECRET=demo42\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'pwd', label: 'Aktuellen Pfad mit `pwd` ausgegeben' },
                { kind: 'outputContains', text: '/home/learner/srv', label: 'Ausgabe zeigt `/home/learner/srv`' },
                { kind: 'outputContains', text: '.env', label: 'Versteckte Datei `.env` aufgedeckt' },
              ],
              solution: 'pwd\nls -la',
              hints: ['Führe zuerst `pwd` aus und danach `ls -la` (oder `ls -a`).'],
              explain: '`pwd` bestätigt den exakten Ordner `/home/learner/srv`, und `ls -la` macht die versteckte `.env` sichtbar.',
            },
            makeLabelTask(
              'Beschrifte die Hauptzweige des Linux-Verzeichnisbaums unterhalb von Root (`/`).',
              linuxTreeDiagram,
              [0, 1, 2, 3, 4],
              ['Ganz oben steht `/`, darunter folgen Benutzerordner, Konfigurationen, Logs und Programme.'],
              'Jedes Linux-System gliedert sich sauber unter `/` in `/home`, `/etc`, `/var` und `/usr`.',
            ),
            {
              type: 'spotError',
              level: 3,
              prompt: 'Ein Kollege behauptet, die Konfigurationsdatei `.env` sei auf dem Server gelöscht worden. Finde den Denkfehler in seiner Prüfung!',
              steps: [
                'Er wechselt in den Projektordner `/home/learner/app` und prüft mit `pwd` den Standort.',
                'Er tippt `ls -l` ein und sieht nur `README.md` und `server.js`.',
                'Er schließt daraus, dass `.env` nicht existiert, und legt versehentlich ein neues Projekt an.',
              ],
              errorIndex: 1,
              fixes: [
                '`ls -l` blendet Dateien mit führendem Punkt aus – er hätte `ls -la` nutzen müssen, um `.env` zu sehen.',
                '`pwd` löscht versteckte Dateien automatisch.',
                'Unter Linux dürfen Dateien niemals mit einem Punkt beginnen.',
              ],
              correctFix: 0,
              hints: ['Welches Flag fehlt bei `ls -l`, wenn man nach einer Dotfile sucht?'],
              explain: 'Ohne `-a` bleiben alle Dotfiles unsichtbar. `ls -la` ist für Projekt- und Server-Checks unverzichtbar.',
            },
          ],
        }),
      },

      /* ---------- Lektion 2 ---------- */
      {
        id: 'slnx-l2',
        title: 'Navigieren & Dateien erstellen: cd, mkdir -p, touch & Pfade',
        goal: 'Zwischen absoluten und relativen Pfaden sicher unterscheiden, mit cd navigieren sowie Ordnerketten (mkdir -p) und Dateien (touch) anlegen.',
        set: makeSet('slnx-l2-set', now, {
          kind: 'software',
          topic: 'cd, mkdir -p, touch & absolute vs. relative Pfade',
          intro: 'Wer absolute und relative Pfade verinnerlicht hat, bewegt sich im Terminal doppelt so schnell wie mit jedem Dateimanager.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Projektgerüst für die neue REST-API bauen',
            role: 'Backend-Entwickler beim Projekt-Kickoff',
            setting: 'Dein Team startet eine neue API in `/home/learner/work`. Du sollst ohne grafische Oberfläche eine saubere Ordnerhierarchie samt Startdateien aufbauen.',
            goal: 'Mit absoluten/relativen Pfaden navigieren, tief verschachtelte Ordner in einem Rutsch anlegen und leere Dateien erstellen.',
          },
          glossary: [
            { term: 'Absoluter Pfad', def: 'Ein eindeutiger Pfad, der immer bei Root `/` beginnt (z. B. `/etc/hosts` oder `/home/learner/work`) – unabhängig vom aktuellen Ordner.' },
            { term: 'Relativer Pfad', def: 'Ein Pfad ausgehend vom aktuellen Arbeitsverzeichnis (z. B. `api/v1` oder `../logs`), der ohne führendes `/` startet.' },
            { term: 'mkdir -p', def: 'Legt ein Verzeichnis samt aller noch fehlenden übergeordneten Ordner an (`-p` = *parents*) und wirft keinen Fehler, falls es schon existiert.' },
            { term: 'touch', def: 'Erstellt eine neue leere Datei (oder aktualisiert den Zeitstempel einer bereits bestehenden Datei).' },
          ],
          commands: [
            { cmd: 'cd <pfad>', where: 'Terminal', desc: 'Wechselt das Arbeitsverzeichnis (`cd ..` hoch, `cd ~` nach Hause)' },
            { cmd: 'mkdir <ordner>', where: 'Terminal', desc: 'Erstellt einen einzelnen neuen Ordner (Elternordner muss existieren)' },
            { cmd: 'mkdir -p a/b/c', where: 'Terminal', desc: 'Erstellt ganze Ordnerketten in einem Befehl ohne Fehlermeldung' },
            { cmd: 'touch <datei>', where: 'Terminal', desc: 'Erstellt eine neue leere Datei (oder erneuert ihren Zeitstempel)' },
          ],
          figures: [
            {
              caption: 'Die wichtigste Pfad-Regel: Startet der Pfad mit `/`, zählt er ab Root – sonst ab deinem aktuellen Ordner.',
              diagram: {
                type: 'compare',
                title: 'Absoluter vs. Relativer Pfad',
                columns: [
                  {
                    title: 'Absoluter Pfad',
                    items: [
                      'Startet immer mit `/` (z. B. `/etc/hosts`)',
                      'Funktioniert von JEDEM Standort aus gleich',
                      'Ideal in Skripten & Cronjobs',
                    ],
                  },
                  {
                    title: 'Relativer Pfad',
                    items: [
                      'Startet OHNE `/` (z. B. `src/index.ts`, `../logs`)',
                      'Hängt vom aktuellen `pwd` ab',
                      'Kürzer & bequemer bei interaktiver Arbeit',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'In drei präzisen Befehlen vom leeren Arbeitsordner zur fertigen Verzeichnisstruktur.',
              diagram: {
                type: 'flow',
                title: 'Projektgerüst per Terminal anlegen',
                steps: [
                  'Standort prüfen (pwd)',
                  'Ordnerkette anlegen (mkdir -p api/v1/routes)',
                  'Hineinwechseln (cd api/v1/routes)',
                  'Startdatei anlegen (touch index.txt)',
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Navigations- & Pfad-Labor',
              cwd: '/home/learner/sandbox',
              files: { 'info.txt': 'Startordner\n' },
              starter: 'mkdir -p app/src',
              ask: 'Erstelle mit `mkdir -p app/src` Unterordner, wechsle mit `cd app/src` hinein, prüfe `pwd` und kehre mit `cd ../..` zurück!',
            },
          ],
          bites: [
            {
              title: 'Absolut vs. Relativ: Wie Wegbeschreibungen funktionieren',
              text: 'Ein **absoluter Pfad** beginnt **immer** mit `/` (z. B. `/home/learner/logs/auth.log` oder `/etc/hosts`). Er zeigt von überall im System auf exakt dieselbe Datei – genau wie eine volle Postadresse mit Straße und Stadt. Ein **relativer Pfad** beginnt *ohne* `/` (z. B. `logs/auth.log` oder `../notes/readme.txt`) und gilt immer ab deinem aktuellen Standort (`pwd`). Die Abkürzung `~/logs` wird von der Shell automatisch zum absoluten Pfad `/home/learner/logs` aufgelöst.',
              analogy: 'Absolut = „Bahnhofstraße 12, Berlin“ (gilt von überall). Relativ = „zwei Straßen weiter links“ (funktioniert nur, wenn du weißt, wo du stehst).',
              takeaway: 'Führendes `/` = absoluter Pfad (ortsunabhängig); kein `/` am Anfang = relativer Pfad (ab `pwd`).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du befindest dich in `/home/learner/projekte/api`. Wohin führt dich der relative Befehl `cd ../web`?',
                options: [
                  '/home/learner/projekte/web',
                  '/web',
                  '/home/learner/projekte/api/web',
                ],
                correct: 0,
                why: '`..` geht eine Ebene hoch nach `/home/learner/projekte`, und `/web` steigt dort in den Nachbarordner `web` ab.',
              },
            },
            {
              title: 'Blitzschnell navigieren mit `cd`',
              text: 'Mit `cd` (*change directory*) bewegst du dich durch den Baum: `cd logs` steigt in einen Unterordner ab, `cd ..` springt eine Ebene nach oben, `cd ../..` sogar zwei Ebenen! `cd ~` (oder einfach nur `cd` ohne Argument) bringt dich sofort zurück in dein Home-Verzeichnis `/home/learner`, und `cd /` direkt zur Wurzel. Achte auf Groß- und Kleinschreibung: Linux unterscheidet strikt zwischen `Logs` und `logs` (**case-sensitive**)!',
              pitfall: 'Leerzeichen in Ordnernamen wie `cd Mein Projekt` zerlegen den Namen in zwei Argumente – setze Pfade mit Leerzeichen immer in Anführungszeichen (`cd "Mein Projekt"`) oder nutze Unterstriche/Bindestriche (`mein-projekt`).',
              takeaway: '`cd ..` geht hoch, `cd` / `cd ~` geht nach Hause – und Linux unterscheidet strikt zwischen Groß- und Kleinschreibung.',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Unter Linux verweisen die Pfade `Logs/app.txt` und `logs/app.txt` auf genau dieselbe Datei.',
                answer: false,
                why: 'Linux-Dateisysteme sind standardmäßig case-sensitive: `Logs` und `logs` sind zwei völlig verschiedene Ordner!',
              },
            },
            {
              title: 'Strukturen bauen mit `mkdir -p` und `touch`',
              text: 'Ein einfaches `mkdir api` legt genau **einen** Ordner an – existiert der Elternordner noch nicht (`mkdir api/v1/routes`), bricht `mkdir` mit einem Fehler ab. Die Lösung ist **`mkdir -p api/v1/routes`**: Die Option `-p` (*parents*) erzeugt automatisch alle fehlenden Zwischenordner und meckert nicht, falls der Pfad schon existiert (ideal für Skripte!). Mit **`touch datei.txt`** legst du eine oder mehrere leere Dateien an (`touch a.txt b.txt`); existiert die Datei schon, bleibt ihr Inhalt unberührt und nur der Zeitstempel wird aktualisiert.',
              takeaway: '`mkdir -p` baut beliebig tiefe Ordnerketten in einem Zug; `touch` erzeugt leere Dateien ohne bestehende Inhalte zu löschen.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Um `app/src/components` anzulegen, obwohl `app` und `src` noch gar nicht existieren, nutzt du `mkdir ___ app/src/components`.',
                answer: ['-p'],
                options: ['-p', '-a', '-l'],
                why: '`-p` (*parents*) erstellt alle fehlenden übergeordneten Verzeichnisse automatisch mit.',
              },
            },
          ],
          example: {
            problem: 'Du stehst in `/home/learner/work` und sollst den Ordner `docs/guides` samt der leeren Datei `start.md` darin anlegen und direkt in diesen Ordner wechseln.',
            steps: [
              '`mkdir -p docs/guides` legt beide Ordner in einem Schritt an.',
              '`cd docs/guides` wechselt relativ in das neue Unterverzeichnis.',
              '`touch start.md` erstellt dort die leere Datei; `pwd` bestätigt `/home/learner/work/docs/guides`.',
            ],
            answer: 'In drei kurzen Zeilen steht die komplette Struktur bereit.',
            checkpoint: {
              afterStep: 0,
              question: 'Was wäre passiert, wenn du statt `mkdir -p docs/guides` einfach `mkdir docs/guides` getippt hättest?',
              options: [
                'Fehlermeldung, weil der Elternordner `docs` noch nicht existiert',
                'Nur `guides` wäre direkt in `/home/learner/work` angelegt worden',
                'Es hätte eine Datei statt eines Ordners erstellt',
              ],
              correct: 0,
              explain: 'Ohne `-p` erwartet `mkdir`, dass alle übergeordneten Verzeichnisse bereits existieren.',
            },
            whatIf: {
              question: 'Was passiert, wenn du `touch start.md` später noch einmal ausführst, nachdem du schon 50 Zeilen in `start.md` geschrieben hast?',
              answer: 'Nichts geht verloren! `touch` überschreibt bestehende Dateien niemals, sondern aktualisiert lediglich ihren Änderungszeitstempel.',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jeden Pfad richtig zu: absoluter Pfad (ab `/`) oder relativer Pfad (ab aktuellem Ordner)?',
              groups: ['Absoluter Pfad', 'Relativer Pfad'],
              items: [
                { text: '`/etc/hosts`', group: 0 },
                { text: '`/home/learner/logs/auth.log`', group: 0 },
                { text: '`logs/auth.log`', group: 1 },
                { text: '`../notes/todo.txt`', group: 1 },
                { text: '`./scripts/deploy.sh`', group: 1 },
              ],
              hints: ['Schau auf das allererste Zeichen: beginnt der Pfad mit `/`?'],
              explain: 'Nur Pfade mit führendem `/` sind absolut; alles mit Namen, `.` oder `..` am Anfang ist relativ zu `pwd`.',
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 1,
              prompt: 'Fülle die passenden Navigations- und Erstellungsbefehle ein.',
              text: 'Um eine Ebene nach oben zu wechseln, tippst du {{1}}. Eine verschachtelte Ordnerkette `a/b/c` erzeugst du sicher mit {{2}}, und eine neue leere Datei `notes.md` legst du mit {{3}} an.',
              gaps: [['cd ..'], ['mkdir -p a/b/c', 'mkdir -p'], ['touch notes.md', 'touch']],
              distractors: ['cd .', 'ls -p'],
              hints: ['Elternordner ist `..`, Ordnerkette braucht `-p`, leere Datei geht mit `touch`.'],
              explain: '`cd ..` steigt eine Ebene hoch, `mkdir -p` baut komplette Ordnerpfade, `touch` legt leere Dateien an.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Nora will in einem leeren Ordner `work` schnell eine verschachtelte Struktur anlegen. Welcher Schritt scheitert?',
              steps: [
                'pwd  # Ausgabe: /home/learner/work',
                'mkdir api/v1/routes',
                'cd api/v1/routes',
                'touch health.txt',
              ],
              errorIndex: 1,
              fixes: [
                'Es fehlt `-p`: `mkdir -p api/v1/routes`, da `api` und `api/v1` noch nicht existieren.',
                '`touch` kann keine `.txt`-Dateien anlegen.',
                '`pwd` muss nach `cd` statt davor stehen.',
              ],
              correctFix: 0,
              hints: ['Schau genau auf die Optionen beim `mkdir`-Befehl!'],
              explain: 'Ohne `-p` scheitert `mkdir`, sobald auch nur ein übergeordneter Ordner im Pfad fehlt.',
            },
            {
              type: 'order',
              afterBite: 2,
              level: 2,
              prompt: 'Bringe die Schritte zum Anlegen eines neuen Unterprojekts in die richtige Reihenfolge.',
              items: [
                'Mit `pwd` prüfen, in welchem Verzeichnis man steht',
                'Mit `mkdir -p projekt/src` die Ordnerstruktur anlegen',
                'Mit `cd projekt/src` in das neue Verzeichnis wechseln',
                'Mit `touch main.sh` die Startdatei erzeugen',
              ],
              hints: ['Erst orientieren, dann Ordner bauen, hineinwechseln und Datei erstellen.'],
              explain: 'Erst wenn der Ordner existiert, kannst du hineinwechseln und darin deine Dateien anlegen.',
            },
            {
              type: 'terminal',
              level: 3,
              prompt: 'Boss-Mission in `/home/learner/work`: Lege in einem Zug die Ordnerkette `api/v1/routes` an, wechsle mit `cd` hinein und erstelle dort die leere Datei `index.txt`.',
              cwd: '/home/learner/work',
              files: { 'README.md': '# Work\n' },
              checks: [
                { kind: 'dirExists', path: 'api/v1/routes', label: 'Ordner `api/v1/routes` existiert' },
                { kind: 'fileExists', path: 'api/v1/routes/index.txt', label: 'Datei `index.txt` angelegt' },
                { kind: 'cwdIs', path: 'api/v1/routes', label: 'Aktuelles Verzeichnis ist `/home/learner/work/api/v1/routes`' },
              ],
              solution: 'mkdir -p api/v1/routes\ncd api/v1/routes\ntouch index.txt',
              hints: ['Nutze nacheinander `mkdir -p api/v1/routes`, dann `cd api/v1/routes`, dann `touch index.txt`.'],
              explain: 'Mit `mkdir -p`, `cd` und `touch` baust du komplexe Verzeichnisbäume in Sekunden ohne einen einzigen Mausklick.',
            },
          ],
        }),
      },

      /* ---------- Lektion 3 ---------- */
      {
        id: 'slnx-l3',
        title: 'Kopieren, Verschieben & Löschen: cp -r, mv, rm (kein Papierkorb!)',
        goal: 'Dateien und Ordner sauber kopieren (cp -r), verschieben oder umbenennen (mv) und die Gefahren von rm / rm -rf sicher beherrschen.',
        set: makeSet('slnx-l3-set', now, {
          kind: 'software',
          topic: 'cp, cp -r, mv & sicheres Löschen mit rm',
          intro: 'Im Terminal gibt es bei `rm` keinen Papierkorb und kein „Rückgängig“ – wer die drei Befehle `cp`, `mv` und `rm` genau versteht, arbeitet schnell UND sicher.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Sicherheits-Backup & Aufräumen auf dem Produktiv-Host',
            role: 'Operations-Engineer beim Release-Cleanup',
            setting: 'Vor einem Update musst du eine wichtige Konfigurationsdatei sichern, einen Entwurf final umbenennen und alte temporäre Dateien gefahrlos entfernen.',
            goal: 'Backups per `cp` anlegen, mit `mv` umbenennen und gezielt mit `rm` aufräumen, ohne Datenverlust zu riskieren.',
          },
          glossary: [
            { term: 'cp / cp -r', def: 'Kopiert Dateien (`cp`) oder ganze Ordner samt Inhalt rekursiv (`cp -r`). Das Original bleibt unverändert erhalten.' },
            { term: 'mv', def: 'Verschiebt Dateien/Ordner an einen anderen Ort ODER benennt sie im selben Ordner um.' },
            { term: 'rm / rm -r', def: 'Entfernt Dateien (`rm`) oder Verzeichnisse rekursiv (`rm -r`) dauerhaft – ohne Papierkorb!' },
            { term: 'Rekursiv (-r)', def: 'Bearbeitet ein Verzeichnis inklusive aller darin enthaltenen Unterordner und Dateien.' },
          ],
          commands: [
            { cmd: 'cp quelle ziel', where: 'Terminal', desc: 'Kopiert eine Datei (z. B. `cp .env .env.bak`)' },
            { cmd: 'cp -r ordner ziel/', where: 'Terminal', desc: 'Kopiert einen kompletten Ordner samt Inhalt rekursiv' },
            { cmd: 'mv alt neu', where: 'Terminal', desc: 'Verschiebt eine Datei/einen Ordner oder benennt sie um' },
            { cmd: 'rm datei / rm -r ordner', where: 'Terminal', desc: 'Löscht Dateien bzw. ganze Ordner dauerhaft ohne Papierkorb' },
          ],
          figures: [
            {
              caption: 'Auf einen Blick: Was passiert mit dem Original bei `cp`, `mv` und `rm`?',
              diagram: {
                type: 'compare',
                title: 'cp vs. mv vs. rm',
                columns: [
                  {
                    title: 'cp (Kopieren)',
                    items: ['Original bleibt erhalten', 'Erzeugt unabhängige Kopie', 'Für Ordner: `-r` nötig'],
                  },
                  {
                    title: 'mv (Bewegen/Umbenennen)',
                    items: ['Original wandert ans Ziel', 'Im selben Ordner = Umbenennen', 'Klappt für Dateien & Ordner'],
                  },
                  {
                    title: 'rm (Löschen)',
                    items: ['Sofort endgültig weg!', 'KEIN Papierkorb / Undo', 'Ordner nur mit `-r`'],
                  },
                ],
              },
            },
            {
              caption: 'Dein Sicherheits-Check, bevor du `rm -r` jemals mit Enter abschickst.',
              diagram: {
                type: 'decision',
                title: 'Sicherheits-Check vor rm -r',
                question: 'Hast du Pfad & Inhalt vorher per `ls` geprüft?',
                yes: {
                  question: 'Enthält der Pfad riskante Wildcards (`*`) oder `/`?',
                  yes: 'Erst mit `ls <muster>` testen, niemals blind `-rf`!',
                  no: 'Gezielt löschen (`rm -r <pfad>`)',
                },
                no: 'Stopp! Erst `pwd` und `ls <pfad>` ausführen.',
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Datei-Werkstatt (cp / mv / rm)',
              cwd: '/home/learner/release',
              files: {
                'config.env': 'PORT=8080\n',
                'entwurf.md': '# Release Notes\n',
                'temp.log': 'alter testlauf\n',
              },
              starter: 'ls -la',
              ask: 'Übe hier: Erstelle `mkdir backup`, kopiere `cp config.env backup/`, benenne `mv entwurf.md RELEASE.md` um und lösche `rm temp.log`.',
            },
          ],
          bites: [
            {
              title: 'Kopieren mit `cp` und `cp -r`',
              text: 'Die Syntax lautet immer **`cp <quelle> <ziel>`**. Ist `<ziel>` ein neuer Dateiname, entsteht eine Kopie unter diesem Namen (`cp config.env config.env.bak`). Ist `<ziel>` ein bereits bestehender Ordner, legt `cp` die Kopie unter dem Originalnamen *in* diesem Ordner ab (`cp config.env backup/`). Willst du einen kompletten Ordner samt Unterordnern kopieren, brauchst du das Flag **`-r`** (*recursive*): `cp -r projekt projekt_backup`.',
              analogy: 'Wie ein Kopierer im Büro: Das Original bleibt sicher auf dem Tisch liegen, während du das Duplikat in einen anderen Ordner legst.',
              takeaway: '`cp quelle ziel` lässt das Original unberührt; für Ordner ist `-r` (*recursive*) Pflicht.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du willst den Ordner `src` samt aller Unterordner in `src_backup` kopieren. Welcher Befehl ist richtig?',
                options: ['cp -r src src_backup', 'cp src src_backup', 'touch src src_backup'],
                correct: 0,
                why: 'Für Verzeichnisse benötigt `cp` zwingend das Flag `-r` (rekursiv), sonst bricht der Befehl ab.',
              },
            },
            {
              title: 'Ein Befehl für zwei Jobs: Verschieben & Umbenennen mit `mv`',
              text: 'Unter Linux gibt es keinen eigenen `rename`-Standardbefehl für einzelne Dateien – **`mv` (*move*) erledigt beides**: Verschiebst du eine Datei in einen anderen Ordner (`mv bericht.txt archiv/`), wechselt sie den Ort. Gibst du hingegen einen neuen Namen im selben Ordner an (`mv entwurf.md README.md`), wird sie **umbenannt**. Achtung: Existiert am Ziel bereits eine Datei mit demselben Namen, überschreibt `mv` sie standardmäßig ohne Nachfrage! (Auf echten Systemen warnt `-i` = *interactive* vorher.)',
              pitfall: 'Wenn der Zielordner `archiv` nicht existiert, benennt `mv bericht.txt archiv` deine Datei stillschweigend in eine Datei namens `archiv` um! Ein abschließender Schrägstrich (`mv bericht.txt archiv/`) schützt vor dieser Falle.',
              takeaway: '`mv` verschiebt in bestehende Ordner oder benennt Dateien/Ordner um – ein `/` am Zielordner verhindert versehentliches Umbenennen.',
              labIndex: 0,
              check: {
                type: 'gap',
                prompt: 'Um die Datei `entwurf.md` im aktuellen Ordner in `README.md` umzubenennen, tippst du `___ entwurf.md README.md`.',
                answer: ['mv'],
                options: ['mv', 'cp', 'rm'],
                why: '`mv` im selben Verzeichnis benennt die Datei um, statt eine zweite Kopie zu hinterlassen.',
              },
            },
            {
              title: 'Warum `rm -rf` keinen Papierkorb kennt',
              text: 'Anders als im Desktop-Dateimanager löscht **`rm`** (*remove*) Dateien **sofort und unwiderruflich** aus dem Dateisystem – es gibt keinen Papierkorb! Einzelne Dateien entfernst du mit `rm datei.tmp`. Ganze Verzeichnisse blockt `rm` zu deinem Schutz zunächst ab, bis du **`-r`** (*recursive*) angibst. Das berüchtigte **`-f`** (*force*) schaltet zusätzlich jede Sicherheitsabfrage und Warnung ab. Ein einziger Tippfehler wie ein versehentliches Leerzeichen in `rm -rf / tmp` statt `rm -rf /tmp` kann ein ganzes System zerstören!',
              contrast: {
                myth: 'Gelöschte Dateien von `rm` lassen sich im Notfall aus dem Linux-Papierkorb zurückholen.',
                reality: '`rm` entfernt den Dateieintrag direkt im Dateisystem – ohne Backup sind die Daten weg!',
                why: 'Genau deshalb prüfen Profis den Zielpfad vor jedem `rm -r` zuerst mit `pwd` und `ls`.',
              },
              takeaway: 'Kein Papierkorb bei `rm`! Vor jedem `rm -r` zuerst `ls` auf genau denselben Pfad ausführen.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Der Befehl `rm -rf` verschiebt Ordner zuerst sicherheitshalber in den Papierkorb.',
                answer: false,
                why: '`rm -rf` löscht rekursiv (`-r`) und ohne jede Rückfrage (`-f`) sofort und endgültig.',
              },
            },
          ],
          example: {
            problem: 'Im Ordner `/home/learner/app` liegt `settings.env`, `todo_old.md` und `cache.tmp`. Sichere `settings.env` in einen neuen Ordner `backup/`, benenne `todo_old.md` in `TODO.md` um und lösche `cache.tmp`.',
            steps: [
              '`mkdir backup` legt das Backup-Ziel an.',
              '`cp settings.env backup/settings.env.bak` erstellt eine unabhängige Sicherheitskopie.',
              '`mv todo_old.md TODO.md` benennt die Datei sauber um.',
              '`ls cache.tmp` prüft kurz das Ziel, dann entfernt `rm cache.tmp` die temporäre Datei.',
            ],
            answer: 'Original `settings.env` + Backup vorhanden, `TODO.md` umbenannt, `cache.tmp` rückstandsfrei entfernt.',
            checkpoint: {
              afterStep: 1,
              question: 'Was ist der Unterschied zwischen `cp settings.env backup/` und `mv settings.env backup/`?',
              options: [
                '`cp` belässt das Original im aktuellen Ordner; `mv` verschiebt es weg',
                '`mv` erzeugt zwei Kopien, `cp` nur eine',
                'Beide machen exakt dasselbe',
              ],
              correct: 0,
              explain: 'Für Backups brauchst du fast immer `cp`, damit deine laufende Anwendung weiterhin ihre Originaldatei findet.',
            },
            whatIf: {
              question: 'Was wäre passiert, wenn du `mkdir backup` vergessen und direkt `cp settings.env backup` getippt hättest?',
              answer: 'Statt eines Ordners hätte `cp` einfach eine neue Datei namens `backup` im selben Verzeichnis erstellt!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Aktion dem passenden Befehl (`cp`, `mv`, `rm`) zu.',
              groups: ['cp / cp -r', 'mv', 'rm / rm -r'],
              items: [
                { text: 'Sicherheitskopie von `.env` als `.env.bak` anlegen', group: 0 },
                { text: 'Kompletten Ordner `dist/` als `dist_old/` duplizieren', group: 0 },
                { text: '`notizen.txt` in `README.md` umbenennen', group: 1 },
                { text: '`report.pdf` in den Unterordner `archiv/` verschieben', group: 1 },
                { text: 'Alten Cache-Ordner `tmp_cache/` dauerhaft entfernen', group: 2 },
              ],
              hints: ['Duplizieren = `cp`, Ort oder Name ändern = `mv`, dauerhaft weg = `rm`.'],
              explain: '`cp` dupliziert, `mv` bewegt oder benennt um, `rm` löscht unwiderruflich.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Warum droht bei diesem Aufräum-Ablauf eine Katastrophe? Finde die brandgefährliche Zeile!',
              steps: [
                'cd /home/learner/app',
                'ls -la tmp_build',
                'rm -rf / tmp_build',
                'echo "Aufgeräumt"',
              ],
              errorIndex: 2,
              fixes: [
                'Das Leerzeichen nach `/` macht aus `/tmp_build` zwei Ziele: das gesamte Root-System `/` UND `tmp_build`!',
                '`ls -la` darf nicht vor `rm` stehen.',
                '`echo` löscht Ordner automatisch.',
              ],
              correctFix: 0,
              hints: ['Sieh dir den Pfad hinter `rm -rf` Zeichen für Zeichen an!'],
              explain: 'Ein einziges verrutschtes Leerzeichen hinter `/` bei `rm -rf` ist einer der berühmtesten Linux-Unfälle – nutze immer relative Pfade wie `rm -r ./tmp_build` und prüfe doppelt!',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Welche drei Sicherheitsregeln schützen dich im Alltag vor versehentlichem Datenverlust durch `rm`?',
              options: [
                'Vor `rm -r` zuerst mit `pwd` und `ls <pfad>` prüfen, was genau getroffen wird',
                'Wichtige Dateien vor großen Änderungen mit `cp` sichern (oder mit Git versionieren)',
                'Wildcards wie `*.log` erst mit `ls *.log` testen, bevor man `rm` ausführt',
                'Immer pauschal `rm -rf` mit `root`-Rechten ausführen, damit keine Warnungen stören',
              ],
              correct: [0, 1, 2],
              hints: ['Welche Maßnahmen verlangsamen einen Tippfehler rechtzeitig, und welche macht ihn maximal gefährlich?'],
              explain: 'Prüfen (`pwd`/`ls`), Backups und Trockentests mit `ls <muster>` verhindern 99 % aller `rm`-Unfälle.',
            },
            {
              type: 'scenario',
              afterBite: 2,
              level: 2,
              prompt: 'Du sollst auf einem Team-Server einen alten Build-Ordner `build_old` aufräumen und `config.env` sichern. Triff sichere Entscheidungen!',
              start: 's0',
              meters: [
                { id: 'safety', label: 'Datensicherheit', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's0',
                  text: 'Du hast dich gerade per SSH eingeloggt. Was machst du als Allererstes vor dem Löschen?',
                  choices: [
                    { text: '`pwd` und `ls -la` ausführen, um Standort und Inhalt exakt zu prüfen', next: 's1', score: 2, feedback: 'Top! Erst sehen, dann handeln.', effects: { safety: 25 } },
                    { text: 'Sofort `rm -rf build*` abfeuern', next: 's1', score: 0, feedback: 'Gefährlich! `build*` könnte auch den aktiven Ordner `build_live` mitlöschen.', effects: { safety: -30 } },
                  ],
                },
                {
                  id: 's1',
                  text: 'Jetzt soll `config.env` im Ordner `backup/` gesichert werden, aber im Projekt weiter funktionieren. Welcher Befehl?',
                  choices: [
                    { text: '`cp config.env backup/config.env.bak`', next: 'end', score: 2, feedback: 'Perfekt! Original bleibt aktiv, Backup liegt sicher in `backup/`.', effects: { safety: 25 } },
                    { text: '`mv config.env backup/`', next: 'end', score: 0, feedback: 'Achtung: `mv` nimmt dem laufenden Dienst seine `config.env` weg!', effects: { safety: -20 } },
                  ],
                },
                { id: 'end', text: 'Cleanup abgeschlossen! Mit `pwd`, `ls` und `cp` bleiben Server-Arbeiten stressfrei.', choices: [] },
              ],
              hints: ['Erst orientieren, dann kopieren statt wegbewegen.'],
              explain: 'Gute Admins prüfen erst Standort und Inhalt und sichern Dateien mit `cp`, bevor sie etwas verändern oder löschen.',
            },
            {
              type: 'terminal',
              level: 3,
              prompt: 'Boss-Mission in `/home/learner/app`: (1) Kopiere `config.env` in den vorhandenen Ordner `backup/` als `backup/config.env.bak`, (2) benenne `draft.md` mit `mv` in `README.md` um und (3) lösche `old.tmp` mit `rm`.',
              cwd: '/home/learner/app',
              files: {
                'config.env': 'PORT=8080\nMODE=prod\n',
                'draft.md': '# Merkora App\n',
                'old.tmp': 'veralteter cache\n',
                'backup/.keep': '',
              },
              checks: [
                { kind: 'fileExists', path: 'backup/config.env.bak', label: 'Backup `backup/config.env.bak` erstellt' },
                { kind: 'fileContains', path: 'backup/config.env.bak', text: 'PORT=8080', label: 'Backup enthält Inhalt von `config.env`' },
                { kind: 'fileExists', path: 'README.md', label: '`draft.md` in `README.md` umbenannt' },
                { kind: 'commandRan', pattern: 'rm old.tmp', label: '`old.tmp` mit `rm` gelöscht' },
              ],
              solution: 'cp config.env backup/config.env.bak\nmv draft.md README.md\nrm old.tmp',
              hints: ['Drei Befehle nacheinander: `cp config.env backup/config.env.bak`, `mv draft.md README.md`, `rm old.tmp`.'],
              explain: '`cp` sichert ohne Originalverlust, `mv` benennt um, und `rm` entfernt gezielt die überflüssige `.tmp`-Datei.',
            },
          ],
        }),
      },

      /* ---------- Lektion 4 ---------- */
      {
        id: 'slnx-l4',
        title: 'Dateien lesen & inspizieren: cat, head, tail, wc, less & History',
        goal: 'Textdateien und riesige Logs mit cat, head, tail, wc und less passend inspizieren und mit Tab-Completion sowie Bash-History Zeit sparen.',
        set: makeSet('slnx-l4-set', now, {
          kind: 'software',
          topic: 'cat, head, tail, wc, less, Tab-Completion & History',
          intro: 'Eine 2-GB-Logdatei mit `cat` ins Terminal zu kippen flutet deinen Bildschirm – Profis wählen je nach Größe genau das richtige Lesewerkzeug.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Schnell-Diagnose in einer wachsenden Server-Logdatei',
            role: 'Support-Engineer im Störungsdienst',
            setting: 'Ein Dienst meldet einen Fehler am Ende seiner Logdatei `logs/events.log`. Du musst Kopf, Ende und Zeilenzahl in Sekunden prüfen.',
            goal: 'Das passende Inspektionswerkzeug wählen, gezielt Zeilen zählen und per Tab & History tippfaul und fehlerfrei arbeiten.',
          },
          glossary: [
            { term: 'cat', def: 'Gibt den kompletten Inhalt einer oder mehrerer Dateien am Stück aus (*concatenate*) – ideal für kurze Dateien.' },
            { term: 'head / tail', def: 'Zeigt die ersten (`head`) oder letzten (`tail`) Zeilen einer Datei (Standard: 10; anpassbar mit `-n N`).' },
            { term: 'wc', def: '*Word Count*: zählt Zeilen (`-l`), Wörter (`-w`) und Bytes einer Datei oder Eingabe.' },
            { term: 'less', def: 'Interaktiver Pager zum flüssigen Blättern und Suchen (`/begriff`) in beliebig großen Textdateien (`q` zum Beenden).' },
          ],
          commands: [
            { cmd: 'cat <datei>', where: 'Terminal', desc: 'Gibt kurze Dateien komplett auf dem Bildschirm aus' },
            { cmd: 'head -n 5 / tail -n 5', where: 'Terminal', desc: 'Zeigt nur die ersten bzw. letzten 5 Zeilen einer Datei' },
            { cmd: 'wc -l <datei>', where: 'Terminal', desc: 'Zählt exakt die Anzahl der Zeilen (`-w` zählt Wörter)' },
            { cmd: 'less <datei>', where: 'Terminal', desc: 'Öffnet große Dateien seitenweise (`/` sucht, `q` beendet)' },
            { cmd: 'History-Suche', shortcut: 'Ctrl+R', where: 'Bash-Shell', desc: 'Durchsucht rückwärts alle früheren Befehle aus deiner `history`' },
          ],
          figures: [
            {
              caption: 'Welches Lesewerkzeug passt zu welcher Datei? Die Dateigröße entscheidet!',
              diagram: {
                type: 'compare',
                title: 'Dateien richtig inspizieren',
                columns: [
                  {
                    title: 'Kurze Dateien (< 50 Zeilen)',
                    items: ['`cat config.env`', 'Sofort alles sichtbar', 'Auch zum Zusammenfügen'],
                  },
                  {
                    title: 'Anfang, Ende & Umfang',
                    items: ['`head -n 10` (Kopf/CSV-Header)', '`tail -n 20` (neueste Logs)', '`wc -l` (Zeilenanzahl)'],
                  },
                  {
                    title: 'Riesige Logs (> 10.000 Zeilen)',
                    items: ['`less server.log`', 'Lädt nur sichtbare Seite', 'Suche mit `/`, Ende mit `q`'],
                  },
                ],
              },
            },
            {
              caption: 'Die vier wichtigsten Terminal-Turbo-Kürzel für den Alltag.',
              diagram: {
                type: 'table',
                title: 'Terminal-Tempo: Tab & History',
                headers: ['Taste / Befehl', 'Wirkung', 'Wann nutzen?'],
                rows: [
                  ['Tab (1× / 2×)', 'Vervollständigt Pfade & Befehle', 'Immer! Vermeidet Tippfehler'],
                  ['↑ / ↓', 'Blättert durch letzte Befehle', 'Befehl leicht angepasst wiederholen'],
                  ['Strg+R', 'Rückwärts-Suche in der History', 'Langen Befehl von gestern finden'],
                  ['history', 'Zeigt nummerierte Befehlsliste', 'Überblick über deine Sitzung'],
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Log-Inspektor',
              cwd: '/home/learner/app',
              files: {
                'logs/events.log': [
                  '09:00 BOOT_OK',
                  '09:05 DB_CONNECTED',
                  '09:10 CACHE_WARM',
                  '09:15 WORKER_READY',
                  '09:20 WARN_SLOW_QUERY',
                  '09:25 DEPLOY_DONE',
                ].join('\n') + '\n',
              },
              starter: 'head -n 2 logs/events.log',
              ask: 'Vergleiche hier `cat logs/events.log`, `head -n 2 logs/events.log`, `tail -n 2 logs/events.log` und `wc -l logs/events.log`.',
            },
          ],
          bites: [
            {
              title: '`cat`, `head` und `tail` – gezielt hineinschauen',
              text: '**`cat`** (*concatenate*) kippt eine Datei komplett ins Terminal – super für kleine Konfigurationsdateien wie `/etc/hosts` oder `.env`. Bei langen Logs oder CSV-Dateien willst du aber meist nur den Kopf (z. B. Spaltenüberschriften mit **`head -n 5 datei.csv`**) oder die **allerneuesten Einträge** am Ende mit **`tail -n 20 server.log`** (Standard ohne `-n` sind immer 10 Zeilen). Auf echten Servern verfolgt `tail -f server.log` (*follow*) neue Logzeilen sogar live in Echtzeit!',
              analogy: '`cat` liest ein ganzes Buch laut vor; `head` liest das Inhaltsverzeichnis, und `tail` blättert direkt auf die letzte Seite.',
              takeaway: '`cat` für kurze Dateien, `head -n N` für den Anfang, `tail -n N` für das Ende (und `tail -f` für Live-Logs).',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Du willst dir nur die allerletzten 5 Einträge einer 100.000-Zeilen-Logdatei ansehen. Welcher Befehl passt?',
                options: ['tail -n 5 server.log', 'head -n 5 server.log', 'cat server.log'],
                correct: 0,
                why: '`tail -n 5` springt direkt ans Ende und zeigt exakt die 5 neuesten Zeilen an.',
              },
            },
            {
              title: 'Umfang messen mit `wc` und sicher blättern mit `less`',
              text: 'Wie groß ist eine Logdatei überhaupt? **`wc`** (*word count*) liefert standardmäßig Zeilen, Wörter und Bytes – am häufigsten nutzt du **`wc -l datei`** (*lines*) für die exakte Zeilenzahl oder `wc -w` für Wörter. Willst du eine riesige Datei gemütlich lesen und durchsuchen, ohne dein Terminal zu überfluten, öffnest du sie mit **`less datei.log`**: `less` lädt die Datei nicht komplett in den Speicher, sondern blättert flüssig mit Pfeiltasten/`Leertaste`, sucht mit `/Suchwort` (weiter mit `n`) und schließt sauber mit **`q`** (*quit*).',
              pitfall: 'Viele Anfänger geraten in `less` in Panik, weil kein Prompt mehr da ist – merk dir einfach **`q`** wie *quit*!',
              takeaway: '`wc -l` zählt Zeilen blitzschnell; `less` liest riesige Dateien seitenweise (`/` sucht, `q` beendet).',
              check: {
                type: 'gap',
                prompt: 'Mit `wc ___ datei.log` zählst du ausschließlich die Anzahl der Zeilen in der Datei.',
                answer: ['-l'],
                options: ['-l', '-w', '-a'],
                why: '`-l` steht für *lines* (Zeilen), `-w` für *words* (Wörter).',
              },
            },
            {
              title: 'Nie mehr lange Pfade abtippen: Tab-Completion & History',
              text: 'Kein Profi tippt `/home/learner/projekte/webserver/config.json` Buchstabe für Buchstabe ab! Drücke nach den ersten 2–3 Zeichen die **Tab-Taste**: Die Shell vervollständigt Datei- und Befehlsnamen automatisch (zweimal `Tab` zeigt alle passenden Vorschläge). Genauso wertvoll ist die **Befehlshistorie**: `history` zeigt deine letzten Kommandos, `↑` / `↓` holt sie zurück, und **`Strg+R`** startet die geniale **Rückwärts-Suche** (*reverse-i-search*) – tippe ein Stichwort wie `ssh` oder `grep`, und Bash findet sofort deinen früheren Befehl.',
              takeaway: '`Tab` spart Tippzeit und verhindert Tippfehler; `↑`/`↓` und `Strg+R` holen alte Befehle in Sekunden zurück.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die Tab-Completion vervollständigt Pfade automatisch und hilft dadurch, Tippfehler bei Datei- und Ordnernamen zu vermeiden.',
                answer: true,
                why: 'Wenn `Tab` nicht vervollständigt, existiert der Pfad meistens anders oder gar nicht – sofortiges eingebautes Feedback!',
              },
            },
          ],
          example: {
            problem: 'Eine Logdatei `logs/events.log` soll geprüft werden: Wie viele Einträge gibt es insgesamt, und was waren die beiden letzten Ereignisse?',
            steps: [
              'Tippe `wc -l logs/ev` + `Tab` → Shell ergänzt automatisch zu `wc -l logs/events.log` → Ausgabe: `6`.',
              'Tippe `tail -n 2 logs/events.log` ein → zeigt nur die letzten zwei Zeilen (`WARN_SLOW_QUERY` und `DEPLOY_DONE`).',
              'Wäre die Datei 500 MB groß, würdest du sie zum Blättern statt mit `cat` mit `less logs/events.log` öffnen (und mit `q` verlassen).',
            ],
            answer: '6 Zeilen gesamt, die letzten 2 Zeilen sind sofort lesbar – ohne Bildschirm-Überflutung.',
            checkpoint: {
              afterStep: 1,
              question: 'Mit welcher Taste beendest du `less`, sobald du die gesuchte Logzeile gefunden hast?',
              options: ['q (quit)', 'x', 'Strg+S'],
              correct: 0,
              explain: '`q` beendet `less` sofort und bringt dich sauber zurück zum Shell-Prompt.',
            },
            whatIf: {
              question: 'Was zeigt `head -n 1 kunden.csv` bei einer großen CSV-Tabelle an?',
              answer: 'Genau die erste Zeile – also die Spaltenüberschriften (den Header) der Tabelle, ohne tausende Datenzeilen auszugeben!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Inspektionsaufgabe dem am besten geeigneten Linux-Werkzeug zu.',
              groups: ['cat', 'head / tail', 'wc -l', 'less'],
              items: [
                { text: 'Kurze 8-zeilige `/etc/hosts`-Datei komplett anzeigen', group: 0 },
                { text: 'Spaltenkopf einer CSV-Datei (erste 3 Zeilen) prüfen', group: 1 },
                { text: 'Neueste 15 Einträge am Ende einer Logdatei ansehen', group: 1 },
                { text: 'Exakte Anzahl aller Zeilen in `access.log` ermitteln', group: 2 },
                { text: 'In einer 800-MB-Logdatei vor- und zurückblättern und suchen', group: 3 },
              ],
              hints: ['Kurz = `cat`, Ausschnitt Anfang/Ende = `head`/`tail`, zählen = `wc -l`, riesige Datei blättern = `less`.'],
              explain: 'Die richtige Werkzeugwahl spart Zeit und verhindert, dass riesige Dateien das Terminal blockieren.',
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 1,
              prompt: 'Vervollständige die Befehle zum Lesen und Zählen von Dateien.',
              text: 'Die ersten 10 Zeilen zeigt {{1}}, die letzten 5 Zeilen liefert {{2}}, und die reine Zeilenzahl einer Datei misst {{3}}. Zum Blättern in riesigen Logs öffnest du sie mit {{4}}.',
              gaps: [['head', 'head -n 10'], ['tail -n 5'], ['wc -l'], ['less']],
              distractors: ['ls -l', 'touch'],
              hints: ['Kopf = `head`, Schwanz/Ende = `tail`, *word count lines* = `wc -l`, Pager = `less`.'],
              explain: '`head`, `tail -n 5`, `wc -l` und `less` bilden das Standard-Quartett der Datei-Inspektion.',
            },
            {
              type: 'shortcut',
              mode: 'keys',
              afterBite: 2,
              level: 2,
              prompt: 'Starte in der Bash-Shell die interaktive Rückwärts-Suche (reverse-i-search) in deiner Befehls-History.',
              keys: ['Ctrl', 'R'],
              macKeys: ['Ctrl', 'R'],
              context: 'Bash / Linux-Terminal',
              hints: ['Strg + R wie *Reverse search*.'],
              explain: '`Strg+R` durchsucht deine gesamte Shell-History sofort nach jedem getippten Stichwort.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Tim möchte schnell prüfen, welche Spaltenüberschriften in einer 4 GB großen Datei `export.csv` stehen. Wo liegt sein Fehler?',
              steps: [
                'Er wechselt mit `cd /var/data` in das Export-Verzeichnis.',
                'Er führt `cat export.csv` aus, um oben nach den Spaltennamen zu schauen.',
                'Sein Terminal scrollt minutenlang durch Millionen Zeilen und reagiert kaum noch.',
              ],
              errorIndex: 1,
              fixes: [
                'Für die ersten Zeilen einer Riesendatei nutzt man `head -n 5 export.csv` (oder `less export.csv`), niemals `cat`!',
                '`cd` funktioniert nicht für Ordner mit großen Dateien.',
                'CSV-Dateien können unter Linux grundsätzlich nicht im Terminal gelesen werden.',
              ],
              correctFix: 0,
              hints: ['Welcher Befehl liest nur die allerersten Zeilen statt aller 4 GB?'],
              explain: '`head -n 1 export.csv` (oder `head -n 5`) liefert den Tabellenkopf in Millisekunden.',
            },
            {
              type: 'terminal',
              level: 3,
              prompt: 'Boss-Mission in `/home/learner/app`: Ermittle mit `wc -l` die Zeilenzahl von `logs/events.log` und zeige danach mit `tail -n 2` nur die letzten beiden Zeilen der Datei an.',
              cwd: '/home/learner/app',
              files: {
                'logs/events.log': [
                  '09:00 BOOT_OK',
                  '09:05 DB_CONNECTED',
                  '09:10 CACHE_WARM',
                  '09:15 WORKER_READY',
                  '09:20 WARN_SLOW_QUERY',
                  '09:25 DEPLOY_DONE',
                ].join('\n') + '\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'wc -l', label: 'Zeilen mit `wc -l` gezählt' },
                { kind: 'outputContains', text: '6', label: 'Zeilenanzahl `6` ermittelt' },
                { kind: 'commandRan', pattern: 'tail', label: 'Ende der Datei mit `tail` geprüft' },
                { kind: 'outputContains', text: 'DEPLOY_DONE', label: 'Letzter Eintrag `DEPLOY_DONE` sichtbar' },
              ],
              solution: 'wc -l logs/events.log\ntail -n 2 logs/events.log',
              hints: ['Tippe `wc -l logs/events.log` und danach `tail -n 2 logs/events.log`.'],
              explain: 'Mit `wc -l` kennst du sofort den Umfang (6 Zeilen) und mit `tail -n 2` die aktuellsten Einträge.',
            },
          ],
        }),
      },
    ],
    test: makeSet('slnx-st1-test', now, {
      kind: 'software',
      topic: 'Stufentest 1: Orientierung, Dateisystem & Inspektion',
      intro: 'Beweise in 5 gemischten Praxisaufgaben, dass du Navigation, Dateioperationen und Inspektion im Linux-Terminal sicher beherrschst.',
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne die vier Befehle der passenden Aufgabe zu.',
          groups: ['Orientierung & Sichten', 'Ordner & Dateien ändern', 'Inhalte prüfen'],
          items: [
            { text: '`pwd` und `ls -la`', group: 0 },
            { text: '`mkdir -p` und `touch`', group: 1 },
            { text: '`cp -r` und `mv`', group: 1 },
            { text: '`tail -n 20` und `wc -l`', group: 2 },
            { text: '`less server.log`', group: 2 },
          ],
          hints: ['Wo bin ich? → Orientierung; Struktur verändern → ändern; Text lesen → prüfen.'],
          explain: 'Orientierung (`pwd`/`ls`), Manipulation (`mkdir`/`cp`/`mv`/`rm`) und Inspektion (`head`/`tail`/`wc`/`less`) sind die drei Säulen von Stufe 1.',
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige die wichtigsten Pfad- und Flag-Regeln.',
          text: 'Ein absoluter Pfad beginnt immer mit {{1}}. Versteckte Dateien wie `.env` macht {{2}} sichtbar, und verschachtelte Ordner legt {{3}} in einem Schritt an.',
          gaps: [['/'], ['ls -la', 'ls -a'], ['mkdir -p']],
          distractors: ['~', 'rm -r'],
          hints: ['Root-Zeichen, `ls` mit `-a`, `mkdir` mit `-p`.'],
          explain: '`/` startet jeden absoluten Pfad, `ls -a`/`ls -la` zeigt Dotfiles, und `mkdir -p` erzeugt Elternordner gleich mit.',
        },
        {
          type: 'spotError',
          prompt: 'Welcher Schritt in diesem Backup-Skript erzeugt einen Fehler oder Datenverlust?',
          steps: [
            'mkdir -p backups',
            'mv config.env backups/config.env.bak',
            'ls -la backups',
          ],
          errorIndex: 1,
          fixes: [
            '`mv` verschiebt das Original weg statt zu kopieren – für ein Backup braucht man `cp config.env backups/config.env.bak`!',
            '`mkdir -p` darf nicht für einzelne Ordner verwendet werden.',
            '`ls -la` funktioniert nicht auf Ordnernamen.',
          ],
          correctFix: 0,
          hints: ['Was passiert mit der ursprünglichen `config.env` nach `mv`?'],
          explain: 'Ein Backup lässt das Original an seinem Platz – daher immer `cp` (bzw. `cp -r` für Ordner) nutzen.',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über `rm`, `less` und Tab-Completion stimmen?',
          options: [
            '`rm` löscht Dateien sofort ohne Papierkorb',
            '`less` verlässt man mit der Taste `q`',
            '`Tab` vervollständigt Datei- und Ordnernamen und verhindert Tippfehler',
            '`rm ordner` (ohne `-r`) löscht gefüllte Verzeichnisse automatisch mit',
          ],
          correct: [0, 1, 2],
          hints: ['Wie verhält sich `rm` standardmäßig bei einem Verzeichnis?'],
          explain: '`rm` hat keinen Papierkorb und verweigert Ordner ohne `-r`; `less` endet mit `q`; `Tab` vervollständigt Pfade.',
        },
        {
          type: 'terminal',
          prompt: 'Abschluss-Check im Terminal (`/home/learner/exam1`): Lege `archive/logs` per `mkdir -p` an, kopiere `app.log` nach `archive/logs/app.log` und zähle mit `wc -l` die Zeilen von `app.log`.',
          cwd: '/home/learner/exam1',
          files: { 'app.log': 'INFO boot\nINFO ready\nWARN slow\nINFO ok\n' },
          checks: [
            { kind: 'dirExists', path: 'archive/logs', label: 'Ordner `archive/logs` erstellt' },
            { kind: 'fileExists', path: 'archive/logs/app.log', label: '`app.log` nach `archive/logs/` kopiert' },
            { kind: 'commandRan', pattern: 'wc -l', label: 'Zeilen mit `wc -l` gezählt' },
            { kind: 'outputContains', text: '4', label: 'Zeilenzahl `4` ausgegeben' },
          ],
          solution: 'mkdir -p archive/logs\ncp app.log archive/logs/app.log\nwc -l app.log',
          hints: ['Nutze `mkdir -p archive/logs`, dann `cp app.log archive/logs/app.log`, dann `wc -l app.log`.'],
          explain: 'Alle vier Kernfähigkeiten aus Stufe 1 sauber kombiniert: Ordnerkette, Backup-Kopie und Log-Inspektion.',
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 1: Projekt-Setup & Log-Check auf einem neuen Linux-Server',
      brief: 'Du übernimmst ein frisch aufgesetztes Linux-Verzeichnis `/home/learner/shop-api`, in dem eine alte Datei `draft_notes.txt`, eine versteckte `.env` und eine 50.000 Zeilen lange `logs/server.log` liegen. Entwirf eine saubere, sichere Befehlsfolge für Einrichtung, Backup und erste Log-Prüfung.',
      steps: [
        'Notiere die Befehle, um deinen aktuellen Standort zu prüfen und alle sichtbaren sowie versteckten Dateien mit Details anzuzeigen.',
        'Erstelle in einem einzigen Befehl die Struktur `backups/daily` sowie eine leere Datei `backups/daily/.keep`.',
        'Sichere die versteckte `.env` als Kopie in `backups/daily/.env.bak` und benenne `draft_notes.txt` in `README.md` um.',
        'Erkläre, mit welchen Befehlen du die Zeilenzahl und die letzten 25 Zeilen von `logs/server.log` prüfst (und warum du hier kein `cat` nutzt) sowie wie du vor einem `rm -r` vorgehst.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Orientierung mit `pwd` und `ls -la` (Dotfiles sichtbar)', points: 2 },
        { criterion: 'Saubere Ordner- und Dateierstellung mit `mkdir -p` und `touch`', points: 3 },
        { criterion: 'Korrekte Unterscheidung von `cp` (Backup) und `mv` (Umbenennen)', points: 2 },
        { criterion: 'Passende Log-Inspektion (`wc -l`, `tail -n 25`, `less` statt `cat`) und Sicherheitsregel vor `rm -r`', points: 3 },
      ],
      starter: '1. Orientierung:\n...\n\n2. Struktur anlegen:\n...\n\n3. Backup & Umbenennen:\n...\n\n4. Log-Inspektion & rm-Sicherheit:\n...',
      solution:
        '1. Orientierung: `pwd` bestätigt `/home/learner/shop-api`, und `ls -la` zeigt sowohl normale Dateien als auch die versteckte `.env` samt Rechten und Größe.\n2. Struktur anlegen: `mkdir -p backups/daily` legt beide Ebenen auf einmal an; `touch backups/daily/.keep` erzeugt die leere Platzhalterdatei.\n3. Backup & Umbenennen: `cp .env backups/daily/.env.bak` kopiert `.env`, ohne das Original zu entfernen; `mv draft_notes.txt README.md` benennt die Notizdatei sauber um.\n4. Log-Inspektion & rm-Sicherheit: `wc -l logs/server.log` zählt alle Zeilen, `tail -n 25 logs/server.log` zeigt die 25 neuesten Einträge, und zum Blättern dient `less logs/server.log` (`q` beendet) – kein `cat`, weil 50.000 Zeilen das Terminal überfluten. Vor jedem `rm -r` prüft man Pfad und Inhalt zuerst mit `pwd` und `ls`, da `rm` keinen Papierkorb besitzt.',
    },
  };

  /* ============================================================================
     STUFE 2: SUCHEN, PIPES & UMLEITUNGEN (DIE UNIX-PHILOSOPHIE) (Lektionen 5–8)
     ============================================================================ */

  const s2: Stage = {
    id: 'slnx-st2',
    name: 'Stufe 2: Suchen, Pipes & Umleitungen (Die Unix-Philosophie)',
    goal: 'Standard-Streams und Umleitungen beherrschen, Werkzeuge per Pipes zu mächtigen Datenketten kombinieren, mit grep & find blitzschnell suchen und Textdaten aus Logs gezielt aufbereiten.',
    sheet: `# Linux & Terminal Stufe 2 – Spickzettel

- **Standard-Streams (File Descriptors):**
  - \`0\` = **\`stdin\`** (Standardeingabe, meist Tastatur oder Pipe)
  - \`1\` = **\`stdout\`** (normale Ausgabe)
  - \`2\` = **\`stderr\`** (Fehlermeldungen)
- **Umleitungen (Redirection):**
  - \`cmd > datei\` überschreibt \`datei\` mit \`stdout\` (**Vorsicht: alter Inhalt wird gelöscht!**)
  - \`cmd >> datei\` hängt \`stdout\` unten an \`datei\` an (sicher für Logs)
  - \`cmd 2> fehler.log\` leitet nur \`stderr\` in eine Datei; \`2>&1\` führt Fehler und Ausgabe zusammen; \`/dev/null\` ist das schwarze Loch (verworfene Ausgabe).
- **Unix-Philosophie & Pipes (\`|\`):** „Mach eine Sache – und mach sie gut!“ Eine Pipe \`cmd1 | cmd2\` leitet \`stdout\` von \`cmd1\` direkt als \`stdin\` in \`cmd2\` (z. B. \`grep 500 access.log | wc -l\`).
- **Suchen:**
  - **\`grep\`** sucht *Text in Dateien*: \`-i\` (Groß/Klein ignorieren), \`-n\` (Zeilennummer), \`-c\` (nur zählen), \`-v\` (invertieren/ausschließen), \`-r\` (rekursiv durch Ordner).
  - **\`find\`** sucht *Dateien & Ordner im Baum*: \`find . -name "*.log" -type f\` (Muster immer in Anführungszeichen!).
- **Textverarbeitung:** \`sort\` sortiert Zeilen; \`uniq\` entfernt **benachbarte** Duplikate (deshalb fast immer \`sort | uniq\`!); \`cut -d ',' -f 2\` schneidet Spalten; \`tr 'a-z' 'A-Z'\` tauscht Zeichen; \`sed\` ersetzt Textmuster im Datenstrom; \`awk\` verarbeitet spaltenweise strukturierte Logs.`,
    lessons: [
      /* ---------- Lektion 5 ---------- */
      {
        id: 'slnx-l5',
        title: 'Standard-Streams (stdin, stdout, stderr) & Umleitung (>, >>, 2>)',
        goal: 'Die drei Standard-Streams (FD 0, 1, 2) verstehen und Ausgaben sowie Fehler gezielt mit >, >>, 2> und /dev/null steuern.',
        set: makeSet('slnx-l5-set', now, {
          kind: 'software',
          topic: 'stdin, stdout, stderr & Umleitungen (>, >>, 2>)',
          intro: 'Jedes Linux-Programm spricht über genau drei unsichtbare Kanäle – sobald du sie umlenken kannst, speicherst du Ergebnisse und Fehler automatisch sauber getrennt.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Sauberes Protokoll statt Bildschirm-Chaos',
            role: 'Automation-Engineer im Serverbetrieb',
            setting: 'Ein Wartungsjob soll Statusmeldungen zuverlässig in eine Protokolldatei `report.txt` schreiben, ohne ältere Einträge zu zerstören – und echte Fehlermeldungen getrennt erfassen.',
            goal: 'Zwischen `stdout` und `stderr` trennen sowie `>` (neu schreiben) und `>>` (anhängen) fehlerfrei einsetzen.',
          },
          glossary: [
            { term: 'stdin (FD 0)', def: 'Standardeingabe eines Programms – standardmäßig deine Tastatur, oder Daten aus einer Datei/Pipe.' },
            { term: 'stdout (FD 1)', def: 'Standardausgabe für normale Programmergebnisse – landet im Terminal oder wird per `>` / `>>` umgeleitet.' },
            { term: 'stderr (FD 2)', def: 'Standardfehlerkanal für Warnungen und Fehlermeldungen – getrennt von `stdout`, umleitbar mit `2>`.' },
            { term: '/dev/null', def: 'Das „schwarze Loch“ unter Linux: Alles, was dorthin umgeleitet wird (`2> /dev/null`), wird lautlos verworfen.' },
          ],
          commands: [
            { cmd: 'echo "Text" > datei', where: 'Terminal', desc: 'Schreibt `stdout` in eine Datei und überschreibt alten Inhalt!' },
            { cmd: 'echo "Mehr" >> datei', where: 'Terminal', desc: 'Hängt `stdout` am Ende der Datei an (alter Inhalt bleibt!)' },
            { cmd: 'cmd 2> fehler.log', where: 'Terminal', desc: 'Leitet nur den Fehlerkanal (`stderr`, FD 2) in eine Logdatei um' },
            { cmd: 'cmd > out.log 2>&1', where: 'Terminal', desc: 'Leitet sowohl `stdout` als auch `stderr` gemeinsam in `out.log` um' },
          ],
          figures: [
            {
              caption: 'Jeder Prozess besitzt genau drei Standardkanäle: 0 rein, 1 normal raus, 2 Fehler raus.',
              diagram: streamsDiagram,
            },
            {
              caption: 'Der entscheidende Unterschied zwischen einem `>` und zwei `>>` – plus Fehlerumleitung `2>`.',
              diagram: {
                type: 'compare',
                title: 'Umleitungs-Operatoren im Überblick',
                columns: [
                  {
                    title: '> (Überschreiben)',
                    items: ['Leitet `stdout` (FD 1) um', 'Erstellt Datei falls neu', 'LÖSCHT vorhandenen Inhalt!'],
                  },
                  {
                    title: '>> (Anhängen)',
                    items: ['Leitet `stdout` (FD 1) um', 'Hängt unten neue Zeilen an', 'Ideal für Logs & Reports'],
                  },
                  {
                    title: '2> & /dev/null',
                    items: ['`2>` lenkt nur Fehler (`stderr`)', '`2> /dev/null` blendet Fehler aus', '`2>&1` bündelt Fehler + Ausgabe'],
                  },
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Umleitungs-Labor (> vs. >>)',
              cwd: '/home/learner/streams',
              files: { 'log.txt': 'Zeile 1: Start\n' },
              starter: 'cat log.txt',
              ask: 'Teste `echo "Zeile 2" >> log.txt` und prüfe mit `cat log.txt`. Probiere danach `echo "Neu" > demo.txt` und schau dir an, was bei einem zweiten `>` passiert!',
            },
          ],
          bites: [
            {
              title: 'Die drei Kanäle: `stdin` (0), `stdout` (1) und `stderr` (2)',
              text: 'Sobald ein Linux-Befehl startet, öffnet das Betriebssystem drei nummerierte Datenkanäle (**File Descriptors**): Kanal **0 (`stdin`)** liefert Eingaben hinein. Kanal **1 (`stdout`)** trägt normale Nutzdaten heraus. Kanal **2 (`stderr`)** ist exklusiv für **Fehlermeldungen** reserviert! Warum sind `stdout` und `stderr` getrennt? Damit eine Fehlermeldung nicht unbemerkt deine mühsam erzeugte CSV- oder JSON-Ausgabedatei verunreinigt, sondern getrennt sichtbar bleibt.',
              analogy: 'Wie eine Fabrikhalle mit einem Wareneingang (`stdin`), einem Versandband für fertige Produkte (`stdout`) und einer separaten Ausschuss-Rutsche für Fehler (`stderr`).',
              takeaway: '`0 = stdin` (rein), `1 = stdout` (Ergebnis raus), `2 = stderr` (Fehler getrennt raus).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum trennt Linux `stdout` (FD 1) und `stderr` (FD 2) strikt voneinander?',
                options: [
                  'Damit Fehlermeldungen nicht in normale Ausgabedateien oder Daten-Pipelines rutschen',
                  'Weil `stderr` nur Zahlen und keinen Text ausgeben kann',
                  'Weil ein Terminal nur 10 Zeilen `stdout` anzeigen darf',
                ],
                correct: 0,
                why: 'Dank der Trennung kannst du saubere Daten in eine Datei schreiben, während Fehler weiter am Bildschirm erscheinen oder separat geloggt werden.',
              },
            },
            {
              title: '`>` überschreibt, `>>` hängt an – die klassische Anfängerfalle',
              text: 'Mit **`>`** leitest du `stdout` in eine Datei um: `echo "Hallo" > report.txt`. Existiert `report.txt` noch nicht, wird sie erzeugt. Existiert sie bereits, wird ihr **gesamter bisheriger Inhalt sofort geleert und überschrieben**! Willst du stattdessen neue Zeilen **unten anhängen** (wie bei Logbüchern), nimmst du immer das doppelte Zeichen **`>>`**: `echo "Schritt 2" >> report.txt`.',
              contrast: {
                myth: '`>` fügt neue Zeilen einfach ans Ende einer bestehenden Datei an.',
                reality: 'Ein einzelnes `>` leert eine bestehende Datei sofort auf 0 Bytes und ersetzt sie komplett! Nur `>>` hängt an.',
                why: 'Ein vergessenes zweites `>` hat schon ganze Logdateien in Sekundenbruchteilen geleert.',
              },
              takeaway: 'Ein `>` = neu schreiben (überschreibt!); zwei `>>` = sicher unten anhängen.',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Der Befehl `echo "Update" >> report.txt` behält alle bisherigen Zeilen in `report.txt` und fügt „Update“ am Ende hinzu.',
                answer: true,
                why: 'Das doppelte `>>` arbeitet im Append-Modus (Anhängen) und zerstört keinen bestehenden Inhalt.',
              },
            },
            {
              title: 'Fehler umlenken mit `2>`, `2>&1` und `/dev/null`',
              text: 'Da `>` standardmäßig nur Kanal 1 (`stdout`) umlenkt, erscheinen Fehlermeldungen (`stderr`, Kanal 2) trotzdem im Terminal. Mit **`2> errors.log`** schickst du nur die Fehler in eine eigene Datei. Willst du irrelevante „Zugriff verweigert“-Meldungen (z. B. bei einer Systemsuche) komplett stummschalten, leitest du sie ins schwarze Loch **`/dev/null`**: `find / -name "*.conf" 2> /dev/null`. Und wenn du *alles* (Ausgabe + Fehler) gemeinsam in einer Datei sammeln willst, verbindest du Kanal 2 mit Kanal 1: `befehl > alles.log 2>&1`.',
              takeaway: '`2> datei` fängt Fehler auf, `2> /dev/null` schluckt störende Fehler, `> all.log 2>&1` speichert alles zusammen.',
              check: {
                type: 'gap',
                prompt: 'Um störende Fehlermeldungen komplett lautlos zu verwerfen, leitest du `stderr` in das Gerät `2> ___` um.',
                answer: ['/dev/null'],
                options: ['/dev/null', '/etc/hosts', '/home/null'],
                why: '`/dev/null` verwirft alle hineingeschriebenen Daten sofort und spurlos.',
              },
            },
          ],
          example: {
            problem: 'Erstelle eine frische Protokolldatei `report.txt` mit dem Kopf `"BACKUP START"` und füge danach die zweite Zeile `"BACKUP OK"` hinzu, ohne die erste Zeile zu verlieren.',
            steps: [
              '`echo "BACKUP START" > report.txt` legt `report.txt` frisch an (oder leert einen alten Lauf).',
              '`echo "BACKUP OK" >> report.txt` hängt die Statuszeile mit doppeltem `>>` sauber darunter an.',
              '`cat report.txt` zeigt nun beide Zeilen nacheinander an.',
            ],
            answer: 'Erster Schritt mit `>` für den frischen Start, alle weiteren Zeilen zwingend mit `>>`!',
            checkpoint: {
              afterStep: 1,
              question: 'Was würde in `report.txt` stehen, wenn im zweiten Schritt versehentlich `>` statt `>>` stünde?',
              options: [
                'Nur noch `BACKUP OK` – die erste Zeile `BACKUP START` wäre gelöscht',
                'Beide Zeilen doppelt',
                'Eine Fehlermeldung, weil die Datei schon existiert',
              ],
              correct: 0,
              explain: 'Ein einzelnes `>` überschreibt die komplette Datei ohne Warnung.',
            },
            whatIf: {
              question: 'Wie leitest du bei `ls /nicht-existent > out.txt 2> err.txt` die beiden Kanäle auf?',
              answer: '`out.txt` bleibt leer (keine normale Ausgabe), und die Fehlermeldung landet sauber getrennt in `err.txt`!',
            },
          },
          bossIndex: 4,
          tasks: [
            makeLabelTask(
              'Ordne die vier Stationen im Standard-Stream-Modell den passenden Feldern zu.',
              streamsDiagram,
              [0, 1, 2, 3],
              ['Vorne geht `stdin` (0) hinein, in der Mitte arbeitet das Programm, hinten trennen sich `stdout` (1) und `stderr` (2).'],
              'FD 0 (`stdin`) → Programm → FD 1 (`stdout`, `>`) und FD 2 (`stderr`, `2>`).',
            ),
            {
              type: 'classify',
              afterBite: 2,
              level: 1,
              prompt: 'Ordne jeden Operator seiner exakten Wirkung zu.',
              groups: ['> (überschreiben)', '>> (anhängen)', '2> / /dev/null (Fehler)'],
              items: [
                { text: 'Neue Report-Datei anlegen und alten Inhalt ersetzen', group: 0 },
                { text: 'Neuen Zeitstempel unten an `deploy.log` anfügen', group: 1 },
                { text: 'Nur Fehlermeldungen in `errors.log` sichern', group: 2 },
                { text: 'Störende „Permission denied“-Meldungen verwerfen', group: 2 },
                { text: 'Datei `status.txt` komplett mit `"READY"` neu befüllen', group: 0 },
              ],
              hints: ['`>` ersetzt, `>>` ergänzt, `2>` steuert Fehler.'],
              explain: 'Mit `>`, `>>` und `2>` steuerst du exakt, wo normale Daten und wo Fehler landen.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Ein Cronjob sollte jeden Abend eine Zeile an `audit.log` anhängen – doch morgens steht immer nur eine einzige Zeile in der Datei. Wo ist der Bug?',
              steps: [
                'echo "=== Backup gestartet ===" >> audit.log',
                'cp -r /var/www /backups/www',
                'echo "=== Backup beendet ===" > audit.log',
              ],
              errorIndex: 2,
              fixes: [
                'In Schritt 3 steht `>` statt `>>` – dadurch löscht die Abschlusszeile alle vorherigen Einträge in `audit.log`!',
                'In Schritt 1 darf man `>>` nicht mit `echo` kombinieren.',
                '`cp -r` löscht automatisch alle `.log`-Dateien.',
              ],
              correctFix: 0,
              hints: ['Vergleiche die Umleitungszeichen in Schritt 1 und Schritt 3!'],
              explain: 'Ein einziges vergessenes `>` am Ende löscht die gesamte vorherige Log-Historie.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Ergänze die Fachbegriffe und Nummern der Linux-Standardkanäle.',
              text: 'Die Standardeingabe heißt {{1}} (FD 0), normale Programmausgaben laufen über {{2}} (FD 1) und Fehlermeldungen über {{3}} (FD 2). Letztere leitest du mit {{4}} gezielt in eine Datei um.',
              gaps: [['stdin'], ['stdout'], ['stderr'], ['2>']],
              distractors: ['1>', '>>'],
              hints: ['Standard *in*, *out*, *err* und File Descriptor 2.'],
              explain: '`stdin` (0), `stdout` (1) und `stderr` (2, umgeleitet per `2>`) sind das Fundament jeder Shell-Umleitung.',
            },
            {
              type: 'terminal',
              level: 3,
              prompt: 'Boss-Mission in `/home/learner/ops`: Schreibe zuerst mit `echo` und `>` den Text `START` in eine neue Datei `report.txt` und hänge danach mit `echo` und `>>` den Text `OK` als zweite Zeile an, sodass beide Wörter enthalten sind.',
              cwd: '/home/learner/ops',
              files: { 'readme.txt': 'Operations-Ordner\n' },
              checks: [
                { kind: 'fileExists', path: 'report.txt', label: 'Datei `report.txt` erstellt' },
                { kind: 'fileContains', path: 'report.txt', text: 'START', label: '`START` bleibt erhalten' },
                { kind: 'fileContains', path: 'report.txt', text: 'OK', label: '`OK` wurde angehängt' },
                { kind: 'commandRan', pattern: '>>', label: 'Anhängen mit `>>` genutzt' },
              ],
              solution: 'echo "START" > report.txt\necho "OK" >> report.txt',
              hints: ['Nutze `echo "START" > report.txt` und danach `echo "OK" >> report.txt` (mit Leerzeichen um `>` und `>>`).'],
              explain: 'Mit `>` erstellst du die frische Datei und mit `>>` ergänzt du sie, ohne die erste Zeile zu vernichten.',
            },
          ],
        }),
      },

      /* ---------- Lektion 6 ---------- */
      {
        id: 'slnx-l6',
        title: 'Pipes (|) — Kleine Werkzeuge zu mächtigen Ketten verbinden',
        goal: 'Die Unix-Philosophie anwenden und Einzelbefehle per Pipe (|) und Umleitung (>) zu präzisen Analyse-Ketten verknüpfen.',
        set: makeSet('slnx-l6-set', now, {
          kind: 'software',
          topic: 'Unix-Philosophie & Pipes (|)',
          intro: 'Das Geheimnis der Linux-Kommandozeile ist nicht ein gigantisches Programm – sondern der senkrechte Strich `|`, der kleine Spezialisten zu einem Fließband verbindet.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Fließband-Analyse für 500er-Serverfehler',
            role: 'Site Reliability Engineer (SRE) im Monitoring',
            setting: 'Das Dashboard meldet erhöhte Fehlerquoten. Statt die Logdatei von Hand durchzuscrollen, baust du eine Einzeiler-Pipe, die alle HTTP-500-Fehler filtert und zählt.',
            goal: 'Befehle per `|` sauber verketten und am Ende der Kette das Ergebnis direkt in eine Reportdatei umleiten.',
          },
          glossary: [
            { term: 'Pipe (|)', def: 'Verbindet zwei Befehle im Arbeitsspeicher: `stdout` des linken Befehls wird direkt zu `stdin` des rechten Befehls.' },
            { term: 'Unix-Philosophie', def: 'Gestaltungsprinzip: „Schreibe Programme, die EINE Aufgabe erledigen – aber perfekt – und über Textströme zusammenarbeiten.“' },
            { term: 'Filter-Befehl', def: 'Ein Werkzeug wie `grep`, `sort`, `uniq`, `head` oder `wc`, das Text von `stdin` liest, verarbeitet und auf `stdout` ausgibt.' },
          ],
          commands: [
            { cmd: 'cmd1 | cmd2', where: 'Terminal', desc: 'Leitet die Ausgabe von `cmd1` direkt als Eingabe in `cmd2`' },
            { cmd: 'ls | grep ".log"', where: 'Terminal', desc: 'Filtert aus der Dateiliste nur Einträge mit `.log`' },
            { cmd: 'grep 500 access.log | wc -l', where: 'Terminal', desc: 'Zählt alle Zeilen mit Statuscode `500` ohne Zwischendatei' },
            { cmd: 'cmd1 | cmd2 > out.txt', where: 'Terminal', desc: 'Verarbeitet Daten per Pipe und speichert das Endergebnis per `>`' },
          ],
          figures: [
            {
              caption: 'Jede Stufe der Pipe macht genau eine simple Aufgabe – zusammen entsteht eine mächtige Analyse.',
              diagram: pipeFlowDiagram,
            },
            {
              caption: 'Häufige Verwechslung klargestellt: `|` verbindet Programme, `>` schreibt in eine Datei!',
              diagram: {
                type: 'compare',
                title: 'Pipe (|) vs. Umleitung (>)',
                columns: [
                  {
                    title: 'Pipe: cmd1 | cmd2',
                    items: [
                      'Rechts steht ein BEFEHL',
                      'Daten fließen direkt im RAM',
                      'Keine temporäre Datei nötig',
                      'Beliebig lang verkettbar',
                    ],
                  },
                  {
                    title: 'Umleitung: cmd > datei',
                    items: [
                      'Rechts steht eine DATEI',
                      'Speichert Ergebnis auf Festplatte',
                      'Gehört ans ENDE einer Pipe-Kette',
                      'Mit `>>` wird angehängt',
                    ],
                  },
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Pipe-Fließband',
              cwd: '/home/learner/web',
              files: {
                'logs/access.log': [
                  '10.0.1.5 GET /index.html 200',
                  '10.0.1.8 GET /api/orders 500',
                  '10.0.1.9 GET /api/users 200',
                  '10.0.1.8 GET /api/pay 500',
                  '10.0.1.12 GET /api/cart 500',
                ].join('\n') + '\n',
              },
              starter: 'grep 500 logs/access.log | wc -l',
              ask: 'Teste die Pipe `grep 500 logs/access.log | wc -l` und speichere das Ergebnis danach mit `> fehlerzahl.txt`!',
            },
          ],
          bites: [
            {
              title: 'Die Unix-Philosophie: Lego statt Schweizer Taschenmesser',
              text: 'Statt ein riesiges Monolith-Programm zu bauen, das „Logs liest, filtert, sortiert, zählt und speichert“, verfolgt Linux seit den 1970ern die **Unix-Philosophie**: Jedes Werkzeug macht **eine einzige Sache richtig gut** – `grep` filtert, `sort` sortiert, `uniq` entfernt Duplikate, `wc` zählt. Weil alle Werkzeuge einfachen **Zeilentext** verstehen, kannst du sie wie Lego-Steine immer neu kombinieren!',
              analogy: 'Wie in einer Profiküche: Ein scharfes Messer schneidet, ein Sieb filtert, eine Waage misst – jedes Werkzeug ist simpel, aber kombiniert meisterst du jedes Rezept.',
              takeaway: 'Ein Werkzeug = eine Aufgabe; die Stärke entsteht durch das Kombinieren über Textströme.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was beschreibt den Kern der Unix-Philosophie am treffendsten?',
                options: [
                  'Kleine, spezialisierte Werkzeuge, die über einfache Textströme beliebig verkettet werden können',
                  'Ein einziges Riesenprogramm für alle Aufgaben im gesamten System',
                  'Möglichst viele grafische Dialogfenster statt Textausgaben',
                ],
                correct: 0,
                why: 'Genau durch kleine, kombinierbare Text-Tools lassen sich unzählige Aufgaben ohne eigene Software lösen.',
              },
            },
            {
              title: 'Wie die Pipe (`|`) Daten im Flug weitergibt',
              text: 'Der senkrechte Strich **`|`** (Pipe, auf deutschen Tastaturen `AltGr + <`, auf macOS `Option + 7`) verbindet die **Standardausgabe (`stdout`)** des linken Befehls direkt mit der **Standardeingabe (`stdin`)** des rechten Befehls – ganz ohne Zwischendateien auf der Festplatte! Beispiel: `ls logs | grep ".log" | wc -l` listet erst Dateien auf, filtert dann nur `.log`-Namen heraus und zählt am Ende die Treffer.',
              pitfall: 'Eine Pipe reicht standardmäßig nur `stdout` (Kanal 1) weiter – Fehlermeldungen auf `stderr` (Kanal 2) laufen an der Pipe vorbei direkt ins Terminal.',
              takeaway: '`cmd1 | cmd2` leitet `stdout` von links direkt als `stdin` nach rechts – ohne temporäre Dateien.',
              labIndex: 0,
              check: {
                type: 'gap',
                prompt: 'In `ls | grep ".sh" | wc -l` dient das Zeichen ___ dazu, die Ausgabe eines Befehls direkt als Eingabe an den nächsten weiterzureichen.',
                answer: ['|', 'Pipe'],
                options: ['|', '>', '>>'],
                why: 'Nur die Pipe `|` verbindet Befehle miteinander; `>` und `>>` schreiben in Dateien.',
              },
            },
            {
              title: 'Pipes und Umleitungen kombinieren – die häufigste Verwechslung',
              text: 'Eine eiserne Merkregel rettet dich vor der häufigsten Pipe-Falle: **Rechts von `|` steht immer ein BEFEHL; rechts von `>` oder `>>` steht immer ein DATEINAME!** Wenn du eine Pipe-Kette auswertest und das fertige Ergebnis abspeichern möchtest, setzt du die Umleitung ganz ans **Ende**: `grep 500 logs/access.log | wc -l > count.txt`. Umgekehrt erzeugt `cat app.log > grep 500` KEINE Suche, sondern überschreibt eine Datei namens `grep`!',
              takeaway: 'Befehl → `|` → Befehl → `>` → Datei. Umleitung immer ganz am Ende!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im Befehl `grep ERROR app.log | sort > sorted_errors.txt` werden erst alle ERROR-Zeilen gefiltert, dann sortiert und schließlich in `sorted_errors.txt` gespeichert.',
                answer: true,
                why: 'Die Daten laufen von links nach rechts durch alle Pipes und landen erst am Schluss über `>` in der Zieldatei.',
              },
            },
          ],
          example: {
            problem: 'Zähle in `logs/access.log` alle HTTP-500-Fehlerzeilen per Pipe und speichere die ermittelte Zahl in `count.txt`.',
            steps: [
              'Stufe 1: `grep 500 logs/access.log` liefert nur die drei Zeilen mit Status `500` auf `stdout`.',
              'Stufe 2: Per Pipe `| wc -l` werden genau diese gefilterten Zeilen gezählt → Ausgabe `3`.',
              'Stufe 3: Mit `> count.txt` am Ende landet die Zahl `3` direkt in `count.txt` (Prüfung per `cat count.txt`).',
            ],
            answer: '`grep 500 logs/access.log | wc -l > count.txt` löst alles in einer einzigen Zeile.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum brauchst du bei `grep 500 logs/access.log | wc -l` keinen Dateinamen hinter `wc -l` anzugeben?',
              options: [
                'Weil `wc -l` seine Eingabe direkt über `stdin` aus der Pipe erhält',
                'Weil `wc -l` immer automatisch alle Dateien im Ordner zählt',
                'Weil `wc` gar keine Dateinamen akzeptiert',
              ],
              correct: 0,
              explain: 'Unix-Filter lesen standardmäßig aus `stdin`, wenn kein Dateiname übergeben wird – genau das macht Pipes so elegant!',
            },
            whatIf: {
              question: 'Was passiert, wenn du zwischendurch sehen willst, welche Zeilen gezählt wurden?',
              answer: 'Lass einfach den letzten Teil `| wc -l > count.txt` weg (`grep 500 logs/access.log`) – so baust du jede Pipe-Kette Schritt für Schritt von links nach rechts auf und prüfst jede Stufe live!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              level: 1,
              prompt: 'Bringe die Stufen dieser Log-Analyse-Pipe in die logische Reihenfolge von links nach rechts.',
              items: [
                'cat logs/access.log',
                'grep 500',
                'sort',
                'wc -l',
              ],
              hints: ['Erst lesen, dann filtern, dann ordnen, ganz am Schluss zählen!'],
              explain: 'Würdest du zuerst `wc -l` ausführen, käme nur noch eine Zahl an – danach könnte `grep` keine Fehlerzeilen mehr finden!',
            },
            {
              type: 'connect',
              afterBite: 1,
              level: 2,
              prompt: 'Verbinde die Stationen der Pipe `grep 500 access.log | wc -l > fehler.txt` in der richtigen Datenfluss-Richtung.',
              nodes: [
                { id: 'n1', label: 'grep 500 access.log', role: 'Filter' },
                { id: 'n2', label: 'wc -l', role: 'Zähler' },
                { id: 'n3', label: 'fehler.txt', role: 'Zieldatei' },
              ],
              edgeKinds: [
                { id: 'pipe', label: 'Pipe (|)' },
                { id: 'redir', label: 'Umleitung (>)' },
              ],
              expected: [
                { from: 'n1', to: 'n2', kind: 'pipe' },
                { from: 'n2', to: 'n3', kind: 'redir' },
              ],
              hints: ['Befehl zu Befehl = Pipe (`|`), Befehl zu Datei = Umleitung (`>`).'],
              explain: '`grep` übergibt gefilterte Zeilen per Pipe (`|`) an `wc -l`, und `wc -l` speichert die Zahl per Umleitung (`>`) in `fehler.txt`.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Lukas möchte alle `ERROR`-Zeilen aus `app.log` filtern, aber danach ist plötzlich eine Datei namens `grep` in seinem Ordner aufgetaucht! Wo liegt der Fehler?',
              steps: [
                'cd /home/learner/logs',
                'cat app.log > grep ERROR',
                'ls -l',
              ],
              errorIndex: 1,
              fixes: [
                'Er hat `>` (Dateiumleitung) statt `|` (Pipe) verwendet – die Shell schrieb `app.log` in eine Datei namens `grep`!',
                '`cat` kann keine `.log`-Dateien öffnen.',
                '`ERROR` muss immer in Kleinbuchstaben stehen.',
              ],
              correctFix: 0,
              hints: ['Was steht zwischen `cat app.log` und `grep ERROR`?'],
              explain: 'Zwischen zwei Befehlen steht immer eine Pipe (`cat app.log | grep ERROR`), niemals `>`!',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Welche Aussagen zu Pipes (`|`) in Linux treffen zu?',
              options: [
                'Du kannst mehrere Pipes hintereinander schalten, z. B. `cat log | grep 500 | sort | wc -l`',
                'Die Daten fließen direkt von `stdout` links nach `stdin` rechts, ohne Zwischendateien',
                'Am Ende einer Pipe-Kette kannst du das Ergebnis mit `>` oder `>>` in eine Datei speichern',
                'Nach einem `|` muss immer ein Dateiname statt eines Befehls stehen',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Steht hinter `|` ein Dateiname oder ein Befehl?'],
              explain: 'Hinter `|` steht stets ein weiterverarbeitender Befehl – Dateinamen gehören hinter `>` oder `>>`.',
            },
            {
              type: 'terminal',
              level: 3,
              prompt: 'Boss-Mission in `/home/learner/web`: Zähle per Pipe (`|`), wie viele Zeilen in `logs/access.log` den Statuscode `500` enthalten, und speichere die ermittelte Zahl direkt per `>` in `count.txt`.',
              cwd: '/home/learner/web',
              files: {
                'logs/access.log': [
                  '10.0.1.5 GET /index.html 200',
                  '10.0.1.8 GET /api/orders 500',
                  '10.0.1.9 GET /api/users 200',
                  '10.0.1.8 GET /api/pay 500',
                  '10.0.1.12 GET /api/cart 500',
                ].join('\n') + '\n',
              },
              checks: [
                { kind: 'commandRan', pattern: '\\|', label: 'Pipe `|` eingesetzt' },
                { kind: 'fileExists', path: 'count.txt', label: 'Datei `count.txt` angelegt' },
                { kind: 'fileContains', path: 'count.txt', text: '3', label: 'Korrekte Fehlerzahl `3` in `count.txt` gespeichert' },
              ],
              solution: 'grep 500 logs/access.log | wc -l > count.txt',
              hints: ['Kombiniere `grep 500 logs/access.log`, `| wc -l` und `> count.txt` in einer Zeile.'],
              explain: '`grep 500 logs/access.log | wc -l > count.txt` filtert, zählt und speichert in einem einzigen flüssigen Datenstrom.',
            },
          ],
        }),
      },

      /* ---------- Lektion 7 ---------- */
      {
        id: 'slnx-l7',
        title: 'Suchen in Dateien & Ordnern: grep (-i, -n, -r, -v) & find',
        goal: 'Textmuster gezielt mit grep (-i, -n, -c, -v, -r) durchsuchen und Dateien im gesamten Verzeichnisbaum präzise mit find (-name, -type) aufspüren.',
        set: makeSet('slnx-l7-set', now, {
          kind: 'software',
          topic: 'grep (-i, -n, -c, -v, -r) & find (-name, -type)',
          intro: 'Suchen gehört zu den häufigsten Aufgaben überhaupt – mit `grep` findest du blitzschnell Inhalte *in* Dateien und mit `find` die Dateien *selbst*.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Fehlersuche im verschachtelten Projektbaum',
            role: 'Incident-Analyst auf Spurensuche',
            setting: 'In einem mehrstufigen Projektordner verstecken sich mehrere `.log`-Dateien, und in `logs/server.log` treten Fehlermeldungen in gemischter Groß-/Kleinschreibung auf.',
            goal: 'Zuerst alle `.log`-Dateien mit `find` lokalisieren und danach mit `grep -in` exakt die fehlerhaften Zeilen samt Zeilennummer sichern.',
          },
          glossary: [
            { term: 'grep', def: '*Global Regular Expression Print*: durchsucht Textzeilen nach einem Muster und gibt passende Zeilen aus.' },
            { term: 'grep -i / -n / -v / -r', def: '`-i` ignoriert Groß/Klein, `-n` zeigt Zeilennummern, `-v` invertiert (schließt aus), `-r` durchsucht ganze Ordner rekursiv.' },
            { term: 'find', def: 'Durchläuft einen Verzeichnisbaum rekursiv und findet Dateien/Ordner anhand von Name (`-name`), Typ (`-type f`/`d`), Größe oder Alter.' },
            { term: 'Globbing (*)', def: 'Wildcard-Muster wie `*.log` („beliebige Zeichen gefolgt von `.log`“), das in `find -name` immer in Anführungszeichen gehört.' },
          ],
          commands: [
            { cmd: 'grep -in "error" app.log', where: 'Terminal', desc: 'Sucht `error` unabhängig von Groß/Klein (`-i`) mit Zeilennummern (`-n`)' },
            { cmd: 'grep -v "DEBUG" app.log', where: 'Terminal', desc: 'Blendet alle Zeilen mit `DEBUG` aus (invertierte Suche)' },
            { cmd: 'grep -r "API_URL" src/', where: 'Terminal', desc: 'Durchsucht alle Dateien in `src/` rekursiv nach `API_URL` (auf echten Linux-Systemen)' },
            { cmd: 'find . -name "*.log"', where: 'Terminal', desc: 'Findet alle `.log`-Dateien ab dem aktuellen Verzeichnis (auf Linux optional `+ -type f`)' },
          ],
          figures: [
            {
              caption: 'Die wichtigste Unterscheidung: Suchst du *Dateinamen* (`find`) oder *Textzeilen darin* (`grep`)?',
              diagram: {
                type: 'compare',
                title: 'grep vs. find',
                columns: [
                  {
                    title: 'grep (IN Dateien suchen)',
                    items: [
                      'Durchsucht Textzeilen nach Mustern',
                      'Ideal für Logs, Code & Configs',
                      'Optionen: `-i`, `-n`, `-c`, `-v`, `-r`',
                      'Beispiel: `grep -in "error" app.log`',
                    ],
                  },
                  {
                    title: 'find (NACH Dateien suchen)',
                    items: [
                      'Durchläuft den gesamten Ordnerbaum',
                      'Filtert nach Name (`-name`) & Typ (`-type`)',
                      'Muster immer in `"..."` setzen!',
                      'Beispiel: `find . -name "*.log" -type f`',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Die fünf wichtigsten `grep`-Flags, die du fast täglich brauchst.',
              diagram: {
                type: 'table',
                title: 'Die wichtigsten grep-Optionen',
                headers: ['Flag', 'Merkwort', 'Wirkung'],
                rows: [
                  ['-i', 'ignore case', 'Findet `ERROR`, `Error` und `error` zugleich'],
                  ['-n', 'line number', 'Schreibt die exakte Zeilennummer vor jeden Treffer'],
                  ['-c', 'count', 'Gibt direkt die Anzahl der Trefferzeilen aus'],
                  ['-v', 'invert', 'Zeigt alle Zeilen, die das Muster NICHT enthalten'],
                  ['-r', 'recursive', 'Durchsucht ganze Ordnerbäume Datei für Datei'],
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Detektiv-Labor (find & grep)',
              cwd: '/home/learner/detective',
              files: {
                'logs/server.log': 'INFO Boot\nERROR Timeout DB\nINFO Retry\nWARN Latency\nerror Socket closed\n',
                'archive/old.log': 'INFO Archived\n',
                'notes/todo.txt': 'Logs prüfen\n',
              },
              starter: 'find . -name "*.log"',
              ask: 'Suche zuerst mit `find . -name "*.log"` alle Logs und teste danach `grep -in error logs/server.log` sowie `grep -v INFO logs/server.log`!',
            },
          ],
          bites: [
            {
              title: 'Textzeilen präzise filtern mit `grep` (`-i`, `-n`, `-c`, `-v`)',
              text: '**`grep muster datei`** durchsucht eine Datei (oder `stdin` aus einer Pipe) Zeile für Zeile und gibt alle Treffer aus. Mit kombinierten Optionen wird `grep` zum Skalpell: **`-i`** (*ignore case*) findet `ERROR`, `Error` und `error` gleichermaßen. **`-n`** (*number*) ergänzt jede Trefferzeile um ihre Zeilennummer (`2:ERROR ...`), was beim Debuggen Gold wert ist. **`-c`** (*count*) liefert sofort die Trefferzahl, und **`-v`** (*invert*) filtert alles *heraus*, was dich stört – z. B. blendet `grep -v "INFO" server.log` das gesamte Rauschen aus!',
              analogy: '`grep` ist wie ein Textmarker, der aus einem 500-Seiten-Ordner nur die markierten Sätze auf ein einziges Blatt kopiert.',
              takeaway: 'Kombiniere Flags nach Bedarf: `grep -in` für Groß/Klein + Zeilennummer, `grep -v` zum Ausblenden von Rauschen.',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Du willst alle Zeilen in `server.log` sehen, die KEIN `DEBUG` enthalten. Welches Flag brauchst du?',
                options: ['grep -v "DEBUG" server.log', 'grep -i "DEBUG" server.log', 'grep -n "DEBUG" server.log'],
                correct: 0,
                why: '`-v` invertiert die Suche und gibt exakt die Zeilen aus, in denen das Muster *nicht* vorkommt.',
              },
            },
            {
              title: 'Ganze Codebasen durchsuchen mit `grep -r`',
              text: 'Auf echten Linux- und macOS-Systemen durchsucht **`grep -r "TODO" src/`** (oft kombiniert als `grep -rn "TODO" src/`) automatisch **alle Dateien in sämtlichen Unterordnern** rekursiv und zeigt dir zu jedem Treffer Dateipfad plus Zeilennummer an! Das ist genau dasselbe Prinzip wie die projektweite Suche (`Strg+Shift+F`) in deiner IDE – nur direkt auf jedem Server per SSH verfügbar.',
              takeaway: '`grep -rn "muster" ordner/` durchsucht ganze Verzeichnisbäume nach Code- oder Log-Stellen.',
              check: {
                type: 'tf',
                statement: 'Mit `grep -rn "PORT" ./src` durchsuchst du auf einem Linux-Server rekursiv alle Dateien unter `./src` inklusive Zeilennummern.',
                answer: true,
                why: '`-r` steigt rekursiv in alle Unterordner hinab, und `-n` liefert jeweils die exakte Zeilennummer.',
              },
            },
            {
              title: 'Dateien im Baum aufspüren mit `find` (`-name`, `-type`)',
              text: 'Während `grep` *in* Dateien liest, sucht **`find`** *nach* den Dateien und Ordnern selbst! Syntax: **`find <startordner> -name "<muster>"`**, z. B. `find . -name "*.log"`. Auf Linux-Systemen schränkt **`-type f`** die Suche zusätzlich auf reguläre Dateien (*files*) und **`-type d`** auf Ordner (*directories*) ein. **Ganz wichtig:** Setze Wildcard-Muster wie `"*.log"` immer in **Anführungszeichen**, damit nicht schon die Shell vorab den Stern ersetzt, sondern `find` selbst jeden Unterordner prüft!',
              pitfall: 'Ohne Anführungszeichen (`find . -name *.log`) expandiert Bash `*.log` sofort auf Dateien im aktuellen Ordner – liegen dort schon zwei Logs, scheitert `find` mit einem Syntaxfehler!',
              takeaway: '`find <pfad> -name "*.log"` findet Dateien im ganzen Baum – Wildcards dabei immer in `"..."` setzen!',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Um ab dem aktuellen Ordner nur reguläre Dateien (keine Ordner) mit Endung `.sh` zu finden, nutzt du `find . -type ___ -name "*.sh"`.',
                answer: ['f'],
                options: ['f', 'd', 'r'],
                why: '`-type f` steht für *file* (Datei), `-type d` für *directory* (Verzeichnis).',
              },
            },
          ],
          example: {
            problem: 'Finde im Projekt zuerst alle `.log`-Dateien und filtere dann aus `logs/server.log` alle `error`-Zeilen (egal ob groß oder klein) mit Zeilennummer in `hits.txt`.',
            steps: [
              '`find . -name "*.log"` durchsucht den gesamten Baum und listet z. B. `logs/server.log` und `archive/auth.log` auf.',
              '`grep -in error logs/server.log` prüft `server.log` case-insensitiv (`-i`) und fügt Zeilennummern (`-n`) hinzu.',
              'Mit `> hits.txt` sicherst du die Treffer für deinen Fehlerbericht: `grep -in error logs/server.log > hits.txt`.',
            ],
            answer: 'Erst `find` für die Dateipfade, dann `grep -in` für die exakten Fehlerzeilen.',
            checkpoint: {
              afterStep: 1,
              question: 'Was würde passieren, wenn du bei `grep -n error logs/server.log` das `-i` weglässt?',
              options: [
                'Zeilen mit großgeschriebenem `ERROR` werden übersehen',
                'Es werden keine Zeilennummern mehr angezeigt',
                '`grep` durchsucht plötzlich alle Ordner',
              ],
              correct: 0,
              explain: 'Ohne `-i` arbeitet `grep` streng case-sensitive und ignoriert `ERROR` oder `Error`.',
            },
            whatIf: {
              question: 'Wie findest du schnell heraus, wie viele Zeilen in `server.log` NICHT `INFO` sind?',
              answer: 'Mit `grep -vc INFO logs/server.log` (oder `grep -v INFO logs/server.log | wc -l`) kombinierst du Invertieren (`-v`) und Zählen (`-c` / `wc -l`)!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              level: 1,
              prompt: 'Wofür nimmst du `grep`, und wofür `find`?',
              groups: ['grep (Text-Inhalt suchen)', 'find (Dateien/Ordner suchen)'],
              items: [
                { text: 'Alle Zeilen mit `Failed password` in `auth.log` anzeigen', group: 0 },
                { text: 'Alle Dateien mit Endung `.conf` im Baum unter `/etc` auflisten', group: 1 },
                { text: 'Herausfinden, in welcher Zeile von `app.ts` `PORT` steht', group: 0 },
                { text: 'Alle Unterordner namens `backup` aufspüren', group: 1 },
                { text: 'Aus einer Logdatei alle `DEBUG`-Zeilen ausblenden (`-v`)', group: 0 },
              ],
              hints: ['Geht es um Dateinamen/Ordnerstruktur (`find`) oder um Textzeilen im Inneren (`grep`)?'],
              explain: '`find` sucht Dateisystem-Objekte nach Namen/Typ, `grep` durchsucht Textzeilen nach Mustern.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 1,
              prompt: 'Ergänze die fehlenden Optionen bei `grep` und `find`.',
              text: 'Um Groß-/Kleinschreibung zu ignorieren nutzt `grep` {{1}}, für Zeilennummern {{2}}, zum Ausschließen von Treffern {{3}} und für ganze Ordnerbäume {{4}}. Bei `find` sucht man Dateien per `-name` und schränkt mit {{5}} auf reguläre Dateien ein.',
              gaps: [['-i'], ['-n'], ['-v'], ['-r'], ['-type f']],
              distractors: ['-p', '-type d'],
              hints: ['*ignore*, *number*, *invert*, *recursive* und *type file*.'],
              explain: 'Diese fünf Optionen decken 90 % aller Suchaufgaben auf Linux-Systemen ab.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Im aktuellen Ordner liegen bereits `a.log` und `b.log`. Warum meldet dieser `find`-Aufruf einen unerwarteten Fehler?',
              steps: [
                'cd /home/learner/projekt',
                'find . -name *.log',
                '# Fehler: find: paths must precede expression: b.log',
              ],
              errorIndex: 1,
              fixes: [
                'Das Muster `*.log` muss in Anführungszeichen (`find . -name "*.log"`), damit Bash es nicht vorab durch `a.log b.log` ersetzt!',
                '`find` unterstützt grundsätzlich keinen Stern `*`.',
                'Statt `.` muss immer `/` als Startpfad stehen.',
              ],
              correctFix: 0,
              hints: ['Wer ersetzt `*.log`, wenn keine Anführungszeichen darum stehen?'],
              explain: 'Ohne Anführungszeichen macht die Shell daraus `find . -name a.log b.log` – mit `"*.log"` bekommt `find` das Muster unverändert.',
            },
            {
              type: 'terminal',
              afterBite: 2,
              level: 2,
              prompt: 'Suche im Verzeichnis `/home/learner/proj` mit `find` nach allen Dateien mit der Endung `.log` (`-name "*.log"`).',
              cwd: '/home/learner/proj',
              files: {
                'logs/auth.log': 'Accepted login\n',
                'services/api/error.log': 'ERROR 500\n',
                'README.md': '# Projekt\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'find', label: '`find` ausgeführt' },
                { kind: 'outputContains', text: 'auth.log', label: '`auth.log` gefunden' },
                { kind: 'outputContains', text: 'error.log', label: '`error.log` gefunden' },
              ],
              solution: 'find . -name "*.log"',
              hints: ['Tippe `find . -name "*.log"` (Muster in Anführungszeichen!).'],
              explain: '`find . -name "*.log"` durchläuft alle Unterordner und findet beide Logdateien sofort.',
            },
            {
              type: 'terminal',
              level: 3,
              prompt: 'Boss-Mission in `/home/learner/incident`: Filtere aus `logs/server.log` alle Zeilen mit `error` unabhängig von Groß-/Kleinschreibung (`-i`), zeige die Zeilennummern an (`-n`) und speichere die Treffer in `hits.txt`.',
              cwd: '/home/learner/incident',
              files: {
                'logs/server.log': [
                  'INFO Server started',
                  'ERROR Database timeout',
                  'INFO Health check ok',
                  'WARN High memory',
                  'error Disk almost full',
                ].join('\n') + '\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'grep', label: '`grep` ausgeführt' },
                { kind: 'fileExists', path: 'hits.txt', label: 'Datei `hits.txt` erstellt' },
                { kind: 'fileContains', path: 'hits.txt', text: '2:ERROR', label: 'Zeile 2 (`2:ERROR...`) gefunden' },
                { kind: 'fileContains', path: 'hits.txt', text: '5:error', label: 'Zeile 5 (`5:error...`) gefunden' },
              ],
              solution: 'grep -in error logs/server.log > hits.txt',
              hints: ['Nutze `grep -in error logs/server.log > hits.txt` (oder `grep -i -n ...`).'],
              explain: '`-i` findet sowohl `ERROR` als auch `error`, `-n` liefert die exakten Zeilennummern 2 und 5, und `>` sichert das Ergebnis.',
            },
          ],
        }),
      },

      /* ---------- Lektion 8 ---------- */
      {
        id: 'slnx-l8',
        title: 'Textverarbeitung auf der Konsole: sort, uniq, cut, tr, sed & awk',
        goal: 'Textdaten und Logs mit sort und uniq bereinigen sowie die Einsatzgebiete von cut, tr, sed und awk für schnelle Konsolen-Analysen sicher unterscheiden.',
        set: makeSet('slnx-l8-set', now, {
          kind: 'software',
          topic: 'Textverarbeitung & Log-Analyse (sort, uniq, cut, tr, sed, awk)',
          intro: 'Für CSV-Tabellen und Webserver-Logs brauchst du oft weder Excel noch Python – sechs klassische Unix-Textwerkzeuge erledigen die Auswertung in Sekunden.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'IP-Adressen aus dem Angriffs-Log bereinigen',
            role: 'Security-Analyst bei der Log-Auswertung',
            setting: 'Aus einem Webserver-Log wurde eine Liste verdächtiger IP-Adressen (`ips.txt`) extrahiert – viele IPs tauchen mehrfach und unsortiert auf.',
            goal: 'Mit `sort | uniq` eine saubere, eindeutige IP-Liste erstellen und wissen, wie `cut`, `tr`, `sed` und `awk` Spalten und Texte umformen.',
          },
          glossary: [
            { term: 'sort', def: 'Sortiert Textzeilen alphabetisch (auf Linux optional `-n` numerisch, `-r` absteigend).' },
            { term: 'uniq', def: 'Entfernt direkt **aufeinanderfolgende** doppelte Zeilen (deshalb fast immer nach `sort` eingesetzt!).' },
            { term: 'cut / tr', def: '`cut` schneidet feste Spalten nach Trennzeichen (`-d`, `-f`) aus; `tr` übersetzt oder löscht einzelne Zeichen.' },
            { term: 'sed / awk', def: '`sed` (*stream editor*) ersetzt Textmuster zeilenweise; `awk` zerlegt Zeilen automatisch in Felder (`$1`, `$2`, …) und rechnet damit.' },
          ],
          commands: [
            { cmd: 'sort datei | uniq', where: 'Terminal', desc: 'Sortiert Zeilen und entfernt danach alle Duplikate zuverlässig' },
            { cmd: 'cut -d "," -f 2 data.csv', where: 'Terminal', desc: 'Schneidet Spalte 2 einer kommagetrennten Datei aus (Linux/macOS)' },
            { cmd: "tr 'a-z' 'A-Z'", where: 'Terminal', desc: 'Wandelt Zeichen im Datenstrom um, z. B. Klein- in Großbuchstaben' },
            { cmd: "sed 's/alt/neu/g'", where: 'Terminal', desc: 'Ersetzt im Textstrom jedes Vorkommen von `alt` durch `neu`' },
            { cmd: "awk '{print $1}' log", where: 'Terminal', desc: 'Gibt Spalte 1 jeder Zeile (z. B. IP-Adresse im Access-Log) aus' },
          ],
          figures: [
            {
              caption: 'Die klassische Log-Analyse-Pipeline: Spalte ziehen → sortieren → Duplikate entfernen → zählen.',
              diagram: {
                type: 'flow',
                title: 'Von rohen Logzeilen zur eindeutigen Statistik',
                steps: [
                  'Spalte extrahieren (cut / awk)',
                  'Zeilen ordnen (sort)',
                  'Benachbarte Duplikate entfernen (uniq)',
                  'Eindeutige Einträge zählen (wc -l)',
                ],
              },
            },
            {
              caption: 'Welches Textwerkzeug löst welches Problem auf der Kommandozeile?',
              diagram: {
                type: 'compare',
                title: 'Textwerkzeuge richtig wählen',
                columns: [
                  {
                    title: 'Ordnen & Entdoppeln',
                    items: ['`sort`: Zeilen sortieren', '`uniq`: Nachbar-Duplikate weg', 'Goldene Regel: `sort | uniq`'],
                  },
                  {
                    title: 'Schneiden & Zeichen',
                    items: ['`cut -d "," -f 2`: CSV-Spalte', "`tr 'a-z' 'A-Z'`: Groß/Klein", '`tr -d`: Zeichen löschen'],
                  },
                  {
                    title: 'Ersetzen & Rechnen',
                    items: ["`sed 's/a/b/g'`: Suchen/Ersetzen", "`awk '{print $1}'`: Felder", '`awk`: Bedingungen & Summen'],
                  },
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Sort- & Uniq-Labor',
              cwd: '/home/learner/analysis',
              files: {
                'ips.txt': '203.0.113.77\n10.0.1.5\n203.0.113.77\n10.0.1.9\n10.0.1.5\n203.0.113.77\n',
              },
              starter: 'cat ips.txt | uniq',
              ask: 'Vergleiche `cat ips.txt | uniq` (unsortiert!) mit `sort ips.txt | uniq` – erkennst du den Unterschied sofort?',
            },
          ],
          bites: [
            {
              title: 'Das Dream-Team `sort | uniq` – und die berühmte `uniq`-Falle',
              text: '**`sort`** bringt Textzeilen in alphabetische Ordnung. **`uniq`** entfernt doppelte Zeilen – aber **nur dann, wenn identische Zeilen direkt untereinander stehen!** Steht in einer Datei `A`, `B`, `A`, lässt `uniq` allein alle drei Zeilen stehen, weil sich die beiden `A`s nicht berühren. Erst wenn du **`sort datei | uniq`** verkettest, stehen alle gleichen Zeilen direkt beisammen und `uniq` schrumpft jede Gruppe auf genau einen Eintrag. (Auf Linux zählt `uniq -c` zusätzlich, wie oft jeder Eintrag vorkam – super für Top-10-Analysen!)',
              contrast: {
                myth: '`cat ips.txt | uniq` entfernt zuverlässig alle doppelten IP-Adressen in der Datei.',
                reality: '`uniq` vergleicht immer nur direkt benachbarte Zeilen! Ohne vorheriges `sort` bleiben verstreute Duplikate einfach stehen.',
                why: 'Genau darum prüft `uniq` extrem speichersparend im Vorbeifließen – und bildet mit `sort` ein unzertrennliches Paar.',
              },
              takeaway: 'Nie `uniq` auf unsortierte Daten anwenden – die goldene Kette lautet immer `sort | uniq`!',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Die Datei `tags.txt` enthält die vier Zeilen `linux`, `bash`, `linux`, `git`. Was gibt `cat tags.txt | uniq` (OHNE `sort`) aus?',
                options: [
                  'Alle 4 Zeilen unverändert (`linux`, `bash`, `linux`, `git`)',
                  'Nur 3 Zeilen (`linux`, `bash`, `git`)',
                  'Nur `linux`',
                ],
                correct: 0,
                why: 'Da die beiden `linux`-Zeilen nicht direkt nebeneinander stehen, erkennt `uniq` sie ohne vorheriges `sort` nicht als Duplikat!',
              },
            },
            {
              title: 'Spalten schneiden mit `cut` und Zeichen umformen mit `tr`',
              text: "Oft interessieren dich aus jeder Zeile nur bestimmte Spalten – z. B. der Benutzername in `/etc/passwd` (getrennt durch `:`) oder die 2. Spalte einer CSV-Datei. **`cut -d \",\" -f 2 kunden.csv`** setzt das Trennzeichen (`-d` = *delimiter*) auf `,` und schneidet Feld 2 (`-f 2`) aus! Brauchst du einfache Zeichen-Übersetzungen auf dem Datenstrom, erledigt **`tr`** (*translate*) das blitzschnell: `tr 'a-z' 'A-Z'` wandelt Text in Großbuchstaben um, `tr ',' ';'` tauscht Trennzeichen aus.",
              takeaway: '`cut -d "<trenner>" -f <spalte>` zieht Spalten aus Tabellen; `tr` übersetzt einzelne Zeichen im Strom.',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Um aus `users.csv` (kommagetrennt) nur die 3. Spalte auszuschneiden, nutzt du `cut -d "," ___ 3 users.csv`.',
                answer: ['-f'],
                options: ['-f', '-n', '-r'],
                why: '`-d` bestimmt das Trennzeichen (*delimiter*) und `-f` die gewünschte Spaltennummer (*field*).',
              },
            },
            {
              title: 'Ausblick auf die Power-Tools: `sed` und `awk` verstehen',
              text: "Wenn `cut` und `tr` nicht mehr reichen, kommen zwei Klassiker ins Spiel: **`sed`** (*stream editor*) ist der Meister für automatisches **Suchen & Ersetzen** im Textstrom – z. B. ersetzt `sed 's/http:/https:/g' urls.txt` jedes `http:` durch `https:` (`s` = *substitute*, `g` = *global*, also alle Treffer pro Zeile). **`awk`** ist eine kompakte Spalten-Sprache: Es teilt jede Zeile automatisch an Leerzeichen in `$1`, `$2`, `$3`, … auf – z. B. gibt `awk '{print $1, $4}' access.log` blitzschnell IP-Adresse und Statuscode aus oder filtert numerisch (`$4 >= 500`).",
              analogy: '`cut`/`tr` sind Schere und Stempel; `sed` ist automatisches Suchen-&-Ersetzen am Fließband; `awk` ist eine Mini-Tabellenkalkulation direkt im Terminal.',
              takeaway: '`sed` ersetzt Muster im Datenstrom (`s/alt/neu/g`); `awk` extrahiert, filtert und berechnet Spalten (`$1`, `$2`, …).',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im `sed`-Befehl `s/http/https/g` sorgt das `g` am Ende dafür, dass alle Vorkommen in einer Zeile ersetzt werden und nicht nur das allererste.',
                answer: true,
                why: 'Ohne `g` (*global*) ersetzt `sed` nur den ersten Treffer jeder Zeile; mit `g` alle Treffer in der Zeile.',
              },
            },
          ],
          example: {
            problem: 'Aus `ips.txt` (6 Zeilen mit wiederholten IPs in gemischter Reihenfolge) soll eine saubere, eindeutige IP-Liste in `unique_ips.txt` entstehen und deren Anzahl geprüft werden.',
            steps: [
              '`sort ips.txt` ordnet alle identischen IPs direkt untereinander (`10.0.1.5`, `10.0.1.5`, `10.0.1.9`, `203.0.113.77`, …).',
              '`sort ips.txt | uniq > unique_ips.txt` entfernt die benachbarten Duplikate und speichert genau 3 eindeutige IPs.',
              '`wc -l unique_ips.txt` bestätigt `3` – statt 6 Rohzeilen bleiben exakt 3 verschiedene Clients übrig.',
            ],
            answer: 'Erst `sort`, dann `uniq`, am Ende `>` – drei saubere, eindeutige IP-Adressen.',
            checkpoint: {
              afterStep: 0,
              question: 'Warum reicht `sort ips.txt` allein noch nicht, um Duplikate loszuwerden?',
              options: [
                '`sort` ordnet die Zeilen nur – doppelte Zeilen stehen danach noch alle nebeneinander in der Ausgabe',
                '`sort` löscht alle Zeilen mit Punkten',
                '`sort` kann maximal 3 Zeilen verarbeiten',
              ],
              correct: 0,
              explain: 'Standard-`sort` ordnet nur; erst das nachgeschaltete `uniq` (oder auf Linux `sort -u`) entfernt die doppelten Einträge.',
            },
            whatIf: {
              question: 'Wie würdest du auf einem Linux-Server zusätzlich herausfinden, welche IP am häufigsten vorkam?',
              answer: 'Mit `sort ips.txt | uniq -c | sort -rn` – `uniq -c` zählt jede Gruppe und `sort -rn` sortiert numerisch absteigend, sodass der Top-Aufrufer ganz oben steht!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'spotError',
              afterBite: 0,
              level: 1,
              prompt: 'Sarah wollte aus einer unsortierten Log-Spalte `ips.txt` alle doppelten IPs entfernen, aber `10.0.1.5` taucht am Ende immer noch dreimal auf! Wo liegt der Fehler?',
              steps: [
                'cat ips.txt | uniq > unique_ips.txt',
                'wc -l unique_ips.txt',
                'cat unique_ips.txt',
              ],
              errorIndex: 0,
              fixes: [
                'Es fehlt `sort` vor `uniq` (`sort ips.txt | uniq > unique_ips.txt`), da `uniq` nur direkt benachbarte Duplikate entfernt!',
                '`cat` verdreifacht Zeilen automatisch.',
                '`wc -l` schreibt Duplikate zurück in die Datei.',
              ],
              correctFix: 0,
              hints: ['Welche Voraussetzung braucht `uniq`, um alle Duplikate zu erkennen?'],
              explain: '`uniq` vergleicht immer nur aufeinanderfolgende Zeilen – ohne vorheriges `sort` bleiben verstreute Wiederholungen bestehen.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jede Textaufgabe dem passendsten Konsolen-Werkzeug zu.',
              groups: ['sort & uniq', 'cut & tr', 'sed & awk'],
              items: [
                { text: 'Alphabetisch ordnen und doppelte Zeilen entfernen', group: 0 },
                { text: 'Spalte 2 einer kommagetrennten CSV-Datei ausschneiden', group: 1 },
                { text: 'Alle Kleinbuchstaben im Textstrom in Großbuchstaben wandeln', group: 1 },
                { text: 'Jedes `http://` im Datenstrom durch `https://` ersetzen', group: 2 },
                { text: 'Aus einem Leerzeichen-Log gezielt Feld `$1` und `$4` ausgeben', group: 2 },
              ],
              hints: ['Ordnen/Entdoppeln = `sort`/`uniq`; Spalten/Zeichen = `cut`/`tr`; Ersetzen/Feldsprache = `sed`/`awk`.'],
              explain: 'Jedes der sechs Werkzeuge deckt eine klare Nische in der Unix-Textverarbeitung ab.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Ergänze die Bausteine für Spalten-Extraktion, Zeichen-Übersetzung und Entdoppelung.',
              text: 'Um in einer CSV-Datei das Trennzeichen `;` und Spalte 2 zu wählen, schreibst du `cut -d ";" {{1}} 2`. Klein- in Großbuchstaben wandelt {{2}} um, und für eine zuverlässige Duplikat-Bereinigung schaltest du immer {{3}} vor `uniq`.',
              gaps: [['-f'], ['tr', "tr 'a-z' 'A-Z'"], ['sort']],
              distractors: ['head', '-v'],
              hints: ['*field*, *translate* und das Sortier-Werkzeug.'],
              explain: '`cut -d ";" -f 2`, `tr` und `sort | uniq` sind tägliche Begleiter in der Daten- und Log-Analyse.',
            },
            {
              type: 'order',
              afterBite: 1,
              level: 2,
              prompt: 'Bringe die Stufen zum Ermitteln der Anzahl eindeutiger IP-Adressen aus einer CSV-Logdatei in die richtige Reihenfolge.',
              items: [
                'Spalte 1 (IP-Adresse) mit `cut -d "," -f 1 access.csv` herausschneiden',
                'Mit `sort` alle identischen IP-Adressen direkt untereinander ordnen',
                'Mit `uniq` benachbarte Duplikate entfernen',
                'Mit `wc -l` die Zahl der eindeutigen IPs ermitteln',
              ],
              hints: ['Erst Spalte isolieren, dann sortieren, dann entdoppeln, ganz am Ende zählen.'],
              explain: 'Diese Viererkette (`cut | sort | uniq | wc -l`) ist ein echter Unix-Klassiker für jede CSV- und Log-Analyse.',
            },
            {
              type: 'terminal',
              level: 3,
              prompt: 'Boss-Mission in `/home/learner/analysis`: Sortiere `ips.txt`, entferne alle Duplikate mit `uniq` und speichere die bereinigte Liste in `unique_ips.txt`.',
              cwd: '/home/learner/analysis',
              files: {
                'ips.txt': '203.0.113.77\n10.0.1.5\n203.0.113.77\n10.0.1.9\n10.0.1.5\n203.0.113.77\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'sort', label: 'Zeilen mit `sort` geordnet' },
                { kind: 'commandRan', pattern: 'uniq', label: 'Duplikate mit `uniq` entfernt' },
                { kind: 'fileExists', path: 'unique_ips.txt', label: 'Zieldatei `unique_ips.txt` erstellt' },
                { kind: 'fileContains', path: 'unique_ips.txt', text: '10.0.1.5', label: '`10.0.1.5` enthalten' },
                { kind: 'fileContains', path: 'unique_ips.txt', text: '203.0.113.77', label: '`203.0.113.77` enthalten' },
              ],
              solution: 'sort ips.txt | uniq > unique_ips.txt',
              hints: ['Verbinde `sort ips.txt | uniq > unique_ips.txt` in einer Pipe-Zeile.'],
              explain: 'Durch `sort ips.txt | uniq > unique_ips.txt` schrumpfen die 6 Rohzeilen zuverlässig auf genau 3 eindeutige IP-Adressen.',
            },
          ],
        }),
      },
    ],
    test: makeSet('slnx-st2-test', now, {
      kind: 'software',
      topic: 'Stufentest 2: Streams, Pipes, Suchen & Textverarbeitung',
      intro: 'Zeig in 5 praxisnahen Aufgaben, dass du Umleitungen, Pipes, `grep`, `find` und `sort | uniq` fehlerfrei kombinierst.',
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jeden Operator bzw. Befehl dem richtigen Zweck zu.',
          groups: ['Streams & Umleitung', 'Suchen', 'Textverarbeitung'],
          items: [
            { text: '`>>` (anhängen) und `2> /dev/null`', group: 0 },
            { text: '`grep -in` und `find . -name "*.log"`', group: 1 },
            { text: '`sort | uniq`', group: 2 },
            { text: '`cut -d "," -f 2` und `sed`', group: 2 },
            { text: '`stdin` (0), `stdout` (1), `stderr` (2)', group: 0 },
          ],
          hints: ['Kanäle/Dateiziele = Umleitung; Finden = Suchen; Umformen/Entdoppeln = Textverarbeitung.'],
          explain: 'Streams/Umleitungen, Suche und Textfilter greifen in Unix-Pipelines nahtlos ineinander.',
        },
        {
          type: 'spotError',
          prompt: 'Welche Zeile dieser Analyse-Kette verhindert das korrekte Ergebnis?',
          steps: [
            'grep "Failed" logs/auth.log > failed.txt',
            'cat failed.txt | uniq > unique_failed.txt',
            'wc -l unique_failed.txt',
          ],
          errorIndex: 1,
          fixes: [
            'Vor `uniq` fehlt `sort` (`sort failed.txt | uniq > unique_failed.txt`), sonst bleiben nicht benachbarte Duplikate erhalten!',
            '`grep` darf nicht mit `>` kombiniert werden.',
            '`wc -l` funktioniert nur in einer Pipe.',
          ],
          correctFix: 0,
          hints: ['Wurde `failed.txt` vor `uniq` jemals sortiert?'],
          explain: 'Ohne vorheriges `sort` übersieht `uniq` verstreute Duplikate.',
        },
        {
          type: 'cloze',
          prompt: 'Fülle die vier entscheidenden Operatoren und Optionen ein.',
          text: 'Ein einzelnes {{1}} überschreibt eine Datei, während {{2}} sicher anhängt. Fehlermeldungen (`stderr`) lenkst du mit {{3}} um, und zwei Befehle verbindest du mit der Pipe {{4}}.',
          gaps: [['>'], ['>>'], ['2>'], ['|']],
          distractors: ['<', '-v'],
          hints: ['Überschreiben, Anhängen, FD-2-Umleitung, senkrechter Strich.'],
          explain: 'Diese vier Zeichen sind die Grammatik der gesamten Unix-Kommandozeile.',
        },
        {
          type: 'order',
          prompt: 'Bringe die Schritte zum Finden, Filtern und Zählen von Fehlern in die logische Reihenfolge.',
          items: [
            'Mit `find . -name "*.log"` herausfinden, wo die Logdateien liegen',
            'Mit `grep -i error logs/api.log` alle Fehlerzeilen herausfiltern',
            'Mit `| sort | uniq` doppelte Meldungen zusammenfassen',
            'Mit `| wc -l > summary.txt` die Anzahl eindeutiger Fehler speichern',
          ],
          hints: ['Erst Datei finden, dann Inhalt filtern, dann entdoppeln, zuletzt zählen & speichern.'],
          explain: 'Vom Dateibaum (`find`) über Zeilenfilter (`grep`) und Bereinigung (`sort | uniq`) bis zur Kennzahl (`wc -l >`).',
        },
        {
          type: 'terminal',
          prompt: 'Praxis-Check in `/home/learner/exam2`: Filtere aus `logs/auth.log` alle Zeilen mit `Failed` (per `grep`), zähle sie über eine Pipe (`| wc -l`) und speichere die Anzahl in `alerts.txt`.',
          cwd: '/home/learner/exam2',
          files: {
            'logs/auth.log': [
              'Accepted publickey for deploy',
              'Failed password for root from 203.0.113.77',
              'Failed password for admin from 203.0.113.77',
              'Accepted publickey for ci',
            ].join('\n') + '\n',
          },
          checks: [
            { kind: 'commandRan', pattern: 'grep', label: '`grep` genutzt' },
            { kind: 'commandRan', pattern: '\\|', label: 'Pipe `|` genutzt' },
            { kind: 'fileExists', path: 'alerts.txt', label: '`alerts.txt` angelegt' },
            { kind: 'fileContains', path: 'alerts.txt', text: '2', label: 'Trefferzahl `2` gespeichert' },
          ],
          solution: 'grep Failed logs/auth.log | wc -l > alerts.txt',
          hints: ['Kombiniere `grep Failed logs/auth.log | wc -l > alerts.txt`.'],
          explain: 'Mit einer einzigen sauberen Pipe-Zeile filterst, zählst und archivierst du alle fehlgeschlagenen Login-Versuche.',
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 2: Incident-Forensik per Unix-Pipe-Kette',
      brief: 'Auf einem Webserver unter `/var/log/webapp` wurden über Nacht tausende Anfragen protokolliert. Du vermutest fehlgeschlagene Logins und HTTP-500-Fehler. Entwirf einen reproduzierbaren Terminal-Workflow aus Stufe 2, der Logs findet, Fehler isoliert, eindeutige Angreifer-IPs extrahiert und sauber protokolliert.',
      steps: [
        'Formuliere den `find`-Befehl, um alle `.log`-Dateien (nur reguläre Dateien!) unter `/var/log/webapp` aufzuspüren und „Permission denied“-Meldungen lautlos auszublenden.',
        'Schreibe einen `grep`-Befehl, der in `access.log` unabhängig von Groß-/Kleinschreibung alle Zeilen mit `error` samt Zeilennummer findet und in `incident.txt` speichert (ohne ältere Notizen zu überschreiben!).',
        'Baue eine Pipe-Kette mit `cut` (oder `awk`), `sort`, `uniq` und `wc -l`, um aus einem leerzeichengetrennten Access-Log (Spalte 1 = IP-Adresse) die Anzahl eindeutiger IPs zu bestimmen.',
        'Erkläre kurz, warum `uniq` ohne vorheriges `sort` fehlerhafte Zahlen liefern würde und wofür `sed` in der anschließenden Bericht-Aufbereitung nützlich ist.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekter `find`-Befehl mit `"-name \"*.log\""`, `-type f` und `2> /dev/null`', points: 3 },
        { criterion: 'Korrekter `grep -in` mit Anhänge-Umleitung `>>`', points: 2 },
        { criterion: 'Lauffähige Pipe-Kette (`cut`/`awk` → `sort` → `uniq` → `wc -l`)', points: 3 },
        { criterion: 'Klare Begründung zur `sort | uniq`-Regel und zum Nutzen von `sed`', points: 2 },
      ],
      starter: '1. Logs finden (ohne Fehler-Rauschen):\n...\n\n2. Fehlerzeilen anhängen:\n...\n\n3. Eindeutige IPs zählen:\n...\n\n4. Erklärung sort|uniq & sed:\n...',
      solution:
        '1. Logs finden: `find /var/log/webapp -type f -name "*.log" 2> /dev/null` – Anführungszeichen schützen `*.log` vor Shell-Expansion, `-type f` wählt nur Dateien, `2> /dev/null` unterdrückt `stderr`-Zugriffsfehler.\n2. Fehlerzeilen anhängen: `grep -in "error" /var/log/webapp/access.log >> incident.txt` – `-i` ignoriert Groß-/Kleinschreibung, `-n` liefert Zeilennummern, und `>>` hängt an, ohne bestehende Notizen in `incident.txt` zu löschen.\n3. Eindeutige IPs zählen: `cut -d " " -f 1 /var/log/webapp/access.log | sort | uniq | wc -l` (alternativ `awk \'{print $1}\' ... | sort | uniq | wc -l`).\n4. Erklärung: `uniq` vergleicht nur direkt benachbarte Zeilen; ohne `sort` würden verstreute identische IPs mehrfach gezählt. Mit `sed` (z. B. `sed \'s/203.0.113.77/[BLOCKED_IP]/g\'`) lassen sich IPs oder sensible Daten im Bericht automatisch anonymisieren oder vereinheitlichen.',
    },
  };

  /* ============================================================================
     STUFE 3: RECHTE, BENUTZER, PROZESSE & PAKETE (Lektionen 9–12)
     ============================================================================ */

  const s3: Stage = {
    id: 'slnx-st3',
    name: 'Stufe 3: Rechte, Benutzer, Prozesse & Pakete',
    goal: 'Das Linux-Rechtesystem (rwx & Oktalwerte) sicher konfigurieren, Least Privilege mit sudo & Umgebungsvariablen beherrschen, Prozesse mit Signalen steuern sowie Archive, Paketmanager und SSH souverän einsetzen.',
    sheet: `# Linux & Terminal Stufe 3 – Spickzettel

- **Rechte-String (\`ls -l\`):** \`-rwxr-xr--\` → Zeichen 1 = Typ (\`-\` Datei, \`d\` Ordner), dann 3 Blöcke à 3 Zeichen: **User (u)**, **Group (g)**, **Others (o)**.
- **Oktal-Werte:** **\`r\` = 4** (lesen), **\`w\` = 2** (schreiben), **\`x\` = 1** (ausführen / Ordner betreten). Summe pro Block:
  - \`755\` (\`rwxr-xr-x\`) = ausführbare Skripte & Ordner
  - \`644\` (\`rw-r--r--\`) = normale Text-/Konfigurationsdateien
  - \`600\` (\`rw-------\`) = geheime Dateien (\`.env\`, private SSH-Keys!)
  - **Niemals \`chmod 777\`** als Notlösung! Symbolisch: \`chmod +x deploy.sh\`.
- **Besitzer, \`sudo\` & Umgebung:** \`chown user:gruppe datei\` ändert Besitzer/Gruppe. **Least Privilege:** normal arbeiten, \`sudo\` nur gezielt für einzelne Admin-Befehle nutzen. \`env\` zeigt Umgebungsvariablen; \`export KEY=val\` gibt sie an Unterprozesse weiter; **\`$PATH\`** bestimmt, wo die Shell Befehle sucht (erweitern per \`export PATH="/neu:$PATH"\`!).
- **Prozesse & Signale:** \`ps\` / \`top\` / \`htop\` zeigen laufende Prozesse samt **PID**. Eskalationsleiter:
  1. \`Strg+C\` = **\`SIGINT (2)\`** (Vordergrund-Abbruch)
  2. \`kill <PID>\` = **\`SIGTERM (15)\`** (höfliches Beenden mit Aufräumen – Standard!)
  3. \`kill -9 <PID>\` = **\`SIGKILL (9)\`** (sofortiger Kernel-Abbruch – nur letzter Notnagel!)
  - \`befehl &\` startet einen Hintergrundjob.
- **Archive, Pakete & SSH:** \`tar -czf archiv.tar.gz ordner/\` (packen: *create, gzip, file*), \`tar -xzf archiv.tar.gz\` (entpacken: *extract*), \`zip -r\` / \`unzip\`. Paketmanager: \`sudo apt update && sudo apt install <pkg>\` (Debian/Ubuntu), \`brew\` (macOS), \`pacman\` (Arch). Fernzugriff: \`ssh user@host\` (sicher mit SSH-Schlüsselpaar statt Passwort!).`,
    lessons: [
      /* ---------- Lektion 9 ---------- */
      {
        id: 'slnx-l9',
        title: 'Linux-Rechte verstehen: rwx, Benutzer/Gruppe/Andere & chmod',
        goal: 'Rechte-Strings wie -rwxr-xr-x sicher entschlüsseln, Oktalwerte (755, 644, 600) berechnen und Rechte mit chmod korrekt setzen.',
        set: makeSet('slnx-l9-set', now, {
          kind: 'software',
          topic: 'Linux-Dateirechte (rwx), Oktalnotation & chmod',
          intro: '„Permission denied“ ist die berühmteste Linux-Meldung – mit der 4-2-1-Regel verstehst du jedes Dateirecht in drei Sekunden und vermeidest die gefährliche `777`-Falle.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Deploy-Skript freischalten & Geheimnisse abdichten',
            role: 'DevOps-Engineer vor dem Go-Live',
            setting: 'Im Ordner `/home/learner/app` ist das Backup-Skript `backup.sh` noch nicht ausführbar, während die sensible `.env`-Datei versehentlich für alle lesbar ist.',
            goal: 'Mit `chmod` exakt passende Rechte setzen (`755` fürs Skript, `600` für `.env`) und das Ergebnis über `ls -la` verifizieren.',
          },
          glossary: [
            { term: 'r / w / x', def: 'Die drei Grundrechte: `r` = *read* (4), `w` = *write* (2), `x` = *execute* (1, bei Ordnern: betreten dürfen).' },
            { term: 'u / g / o', def: 'Die drei Zielgruppen: **u**ser (Besitzer), **g**roup (Gruppe) und **o**thers (alle übrigen Systemnutzer).' },
            { term: 'chmod', def: '*Change mode*: ändert Dateirechte entweder symbolisch (`chmod +x`) oder oktal (`chmod 755`, `chmod 600`).' },
            { term: 'Oktalnotation', def: 'Dreistellige Ziffer (0–7 pro Block), gebildet durch Addition von `r=4`, `w=2`, `x=1` – z. B. `rwx` = 4+2+1 = `7`.' },
          ],
          commands: [
            { cmd: 'ls -la', where: 'Terminal', desc: 'Zeigt die 10-stellige Rechte-Spalte ganz links an' },
            { cmd: 'chmod +x script.sh', where: 'Terminal', desc: 'Fügt symbolisch das Execute-Recht (`x`) hinzu' },
            { cmd: 'chmod 755 script.sh', where: 'Terminal', desc: 'Setzt `rwxr-xr-x` (Standard für Skripte & Ordner)' },
            { cmd: 'chmod 644 config.txt', where: 'Terminal', desc: 'Setzt `rw-r--r--` (Standard für normale Dateien)' },
            { cmd: 'chmod 600 .env', where: 'Terminal', desc: 'Setzt `rw-------` (nur Besitzer darf lesen & schreiben!)' },
          ],
          figures: [
            {
              caption: 'Die 10 Zeichen links in `ls -l` zerfallen in genau 4 logische Blöcke: Typ + Besitzer + Gruppe + Andere.',
              diagram: {
                type: 'segments',
                title: 'Aufbau des Rechte-Strings `-rwxr-xr-x` (755)',
                unit: 'Zeichen',
                total: 10,
                segments: [
                  { id: 'type', label: 'Typ (- / d)', size: 1, note: '`-` = Datei, `d` = Ordner' },
                  { id: 'user', label: 'User (rwx = 7)', size: 3, note: 'Besitzer: lesen, schreiben, ausführen' },
                  { id: 'group', label: 'Group (r-x = 5)', size: 3, note: 'Gruppe: lesen & ausführen' },
                  { id: 'other', label: 'Others (r-x = 5)', size: 3, note: 'Alle anderen: lesen & ausführen' },
                ],
              },
            },
            {
              caption: 'Die 4-2-1-Rechenregel und die drei wichtigsten Praxis-Kombinationen.',
              diagram: {
                type: 'table',
                title: 'Oktal-Rechte im Praxis-Überblick',
                headers: ['Modus', 'Symbolisch', 'Rechnung', 'Typischer Einsatz'],
                rows: [
                  ['600', 'rw-------', '4+2 | 0 | 0', '`.env`, private SSH-Keys (streng geheim!)'],
                  ['644', 'rw-r--r--', '4+2 | 4 | 4', 'Textdateien, Quellcode, normale Configs'],
                  ['755', 'rwxr-xr-x', '4+2+1 | 4+1 | 4+1', 'Ausführbare Skripte & Verzeichnisse'],
                  ['777', 'rwxrwxrwx', '7 | 7 | 7', 'Jeder darf alles ändern – Sicherheitsrisiko!'],
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Rechte-Labor (chmod & ls -la)',
              cwd: '/home/learner/app',
              files: {
                'backup.sh': '#!/bin/bash\necho "Backup läuft"\n',
                '.env': 'DB_PASS=secret123\n',
              },
              starter: 'ls -la',
              ask: 'Schau dir erst `ls -la` an, führe dann `chmod 755 backup.sh` und `chmod 600 .env` aus und prüfe den neuen Zustand mit `ls -la`!',
            },
          ],
          bites: [
            {
              title: 'Die 10 Zeichen lesen: Typ + User + Group + Others',
              text: 'Ganz links in `ls -l` steht ein 10-stelliger Code wie **`-rwxr-xr--`**. Das erste Zeichen ist der **Dateityp** (`-` = Datei, `d` = Verzeichnis). Die restlichen 9 Zeichen bilden drei Dreierblöcke: **User (u)** = Dateibesitzer, **Group (g)** = zugeordnete Benutzergruppe, **Others (o)** = alle anderen Nutzer am System. Jeder Block zeigt drei Schalter: **`r`** (*read* = lesen), **`w`** (*write* = schreiben) und **`x`** (*execute* = Programm/Skript ausführen; bei einem Verzeichnis bedeutet `x`, dass man per `cd` hineinwechseln darf). Ein `-` bedeutet: Recht nicht vergeben.',
              analogy: 'Wie drei Schlüsselbunde für eine Wohnung: Besitzer (`u`), WG-Mitbewohner (`g`) und Gäste (`o`) – jeder bekommt exakt die Räume freigegeben, die er braucht.',
              takeaway: '1 Zeichen Typ + 3× `rwx` für User, Group und Others – das ist das gesamte Basis-Rechtesystem.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was bedeutet der Rechte-String `-rw-r-----` für „Others“ (alle übrigen Nutzer)?',
                options: [
                  'Sie haben gar keine Rechte (`---` – weder lesen, schreiben noch ausführen)',
                  'Sie dürfen die Datei lesen und ausführen',
                  'Sie dürfen die Datei verändern',
                ],
                correct: 0,
                why: 'Der letzte Dreierblock lautet `---`: Andere Benutzer dürfen diese Datei nicht einmal öffnen.',
              },
            },
            {
              title: 'Die 4-2-1-Regel: Oktalzahlen im Kopf berechnen',
              text: 'Statt neun Buchstaben auszuschreiben, rechnen Admins einfach mit drei Zweierpotenzen: **`r = 4`**, **`w = 2`**, **`x = 1`** (und `- = 0`). Pro Dreierblock addierst du die vergebenen Werte: `rwx` = $4+2+1 = 7$, `rw-` = $4+2 = 6$, `r-x` = $4+1 = 5$, `r--` = $4$, `---` = $0$. Damit ergeben sich drei goldene Standardmodi: **`755`** (`rwxr-xr-x`) für ausführbare Skripte und Ordner, **`644`** (`rw-r--r--`) für normale Dateien und **`600`** (`rw-------`) für Passwort- und Schlüsseldateien wie `.env` oder `~/.ssh/id_ed25519`.',
              takeaway: '`r=4, w=2, x=1` → `755` für Skripte, `644` für Dateien, `600` für Geheimnisse.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Eine private Konfigurationsdatei soll nur vom Besitzer gelesen und geschrieben werden (`rw-------`). Der passende Oktalmodus lautet `chmod ___ .env`.',
                answer: ['600'],
                options: ['600', '644', '755'],
                why: 'User = `rw-` ($4+2=6$), Group = `---` ($0$), Others = `---` ($0$) → `600`.',
              },
            },
            {
              title: 'Symbolisch vs. Oktal – und warum `chmod 777` ein No-Go ist',
              text: 'Mit **`chmod`** änderst du Rechte entweder **symbolisch** (relativ zum aktuellen Zustand, z. B. `chmod +x backup.sh` zum Hinzufügen oder `chmod -x` zum Entfernen des Ausführungsrechts) oder **oktal** (setzt alle 9 Bits exakt auf einen definierten Zielzustand wie `chmod 755 backup.sh`). Wenn ein Skript „Permission denied“ meldet, greifen Anfänger oft verzweifelt zu **`chmod 777`** – das erlaubt jedoch *jedem* Benutzer und jedem kompromittierten Dienst auf dem Server, beliebigen Schadcode in deine Datei zu schreiben!',
              contrast: {
                myth: 'Bei „Permission denied“ einfach `chmod 777` ausführen, dann funktioniert es wenigstens sofort.',
                reality: '`chmod 777` reißt alle Sicherheitsmauern ein – jeder Prozess auf dem System darf deine Dateien manipulieren! Prüfe stattdessen gezielt Besitzer und benötigte Minimalrechte (`755`, `644` oder `600`).',
                why: 'Viele Server-Hacks nutzen schreibbare Skripte oder lesbare `.env`-Dateien als Einfallstor.',
              },
              takeaway: '`chmod +x` oder `chmod 755` für Skripte, `chmod 600` für Secrets – niemals blind `777`!',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: '`chmod 777` ist eine sichere Standardeinstellung für Webserver-Konfigurationsdateien.',
                answer: false,
                why: 'Falsch! `777` gibt wirklich jedem Nutzer volle Schreib- und Ausführungsrechte – ein schweres Sicherheitsrisiko.',
              },
            },
          ],
          example: {
            problem: 'Berechne den Oktalwert für `rwxr-x---` und setze im Terminal die Rechte für `backup.sh` (`755`) und `.env` (`600`).',
            steps: [
              'Block 1 (User): `rwx` = $4 + 2 + 1 = 7$.',
              'Block 2 (Group): `r-x` = $4 + 0 + 1 = 5$.',
              'Block 3 (Others): `---` = $0 + 0 + 0 = 0$ → Oktalwert **`750`**.',
              'Im Terminal: `chmod 755 backup.sh`, `chmod 600 .env`, danach `ls -la` zur Sichtkontrolle (`-rwxr-xr-x` und `-rw-------`).',
            ],
            answer: '`rwxr-x---` = **`750`**; `backup.sh` ist ausführbar, `.env` ist für Fremde komplett gesperrt.',
            checkpoint: {
              afterStep: 1,
              question: 'Welchen Oktalwert hat ein einzelner Block `r--`?',
              options: ['4', '2', '1'],
              correct: 0,
              explain: 'Nur `r` ist gesetzt → $4 + 0 + 0 = 4$.',
            },
            whatIf: {
              question: 'Warum lehnt `ssh` eine Verbindung ab, wenn dein privater Schlüssel `~/.ssh/id_ed25519` die Rechte `644` hat?',
              answer: 'Weil `644` (`rw-r--r--`) anderen Benutzern Leserechte gibt! SSH weigert sich zu deinem Schutz, einen zu offenen Private Key zu verwenden, bis du ihn mit `chmod 600` absicherst.',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Berechne die dreistellige Oktalzahl für die Zugriffsrechte **`rwxr-x---`** (`r=4`, `w=2`, `x=1`).',
              answer: { type: 'number', value: '750', tolerance: 0 },
              hints: ['Rechne Block für Block: User `rwx` = 4+2+1, Group `r-x` = 4+1, Others `---` = 0.'],
              steps: ['User: `rwx` = $4+2+1 = 7$', 'Group: `r-x` = $4+0+1 = 5$', 'Others: `---` = $0$', 'Ergebnis: `750`.'],
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Datei bzw. Situation dem richtigen Oktalmodus zu.',
              groups: ['600 (streng privat)', '644 (normale Datei)', '755 (ausführbar / Ordner)'],
              items: [
                { text: 'Privater SSH-Schlüssel `~/.ssh/id_ed25519`', group: 0 },
                { text: 'Geheimnis-Datei `.env` mit Datenbank-Passwort', group: 0 },
                { text: 'Normale Markdown-Doku `README.md`', group: 1 },
                { text: 'Ausführbares Deploy-Skript `scripts/deploy.sh`', group: 2 },
                { text: 'Öffentliches Web-Verzeichnis `/var/www/html`', group: 2 },
              ],
              hints: ['Geheimnisse = `600`, lesbare Dateien = `644`, Skripte & Ordner = `755`.'],
              explain: 'Mit diesen drei Standardmodi (`600`, `644`, `755`) deckst du fast jede Linux-Datei sicher ab.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Nach dem Hochladen von `deploy.sh` und `.env` meldet Linux beim Start von `./deploy.sh` „Permission denied“. Was macht der Entwickler falsch?',
              steps: [
                'Er prüft mit `ls -la` und sieht `-rw-r--r--` für beide Dateien.',
                'Um das Problem „schnell zu lösen“, führt er `chmod 777 deploy.sh` und `chmod 777 .env` aus.',
                'Das Skript läuft zwar, aber nun kann jeder Benutzer am Server `.env` lesen und `deploy.sh` manipulieren.',
              ],
              errorIndex: 1,
              fixes: [
                'Statt `777` hätte er gezielt `chmod 755 deploy.sh` (oder `chmod +x deploy.sh`) und `chmod 600 .env` setzen müssen!',
                'Skripte brauchen unter Linux den Modus `600` ohne `x`.',
                '`.env`-Dateien müssen immer ausführbar sein (`+x`).',
              ],
              correctFix: 0,
              hints: ['Welche minimalen Rechte braucht ein Skript und welche eine Passwortdatei?'],
              explain: 'Minimalprinzip: Skripte bekommen `755` (oder `+x`), Geheimnisse bekommen `600` – niemals `777`!',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Ergänze die Werte und `chmod`-Befehle.',
              text: 'In der Oktalnotation zählt `r` = {{1}}, `w` = {{2}} und `x` = {{3}}. Um einem Skript symbolisch das Ausführungsrecht zu geben, nutzt du `chmod {{4}} deploy.sh`.',
              gaps: [['4'], ['2'], ['1'], ['+x']],
              distractors: ['8', '-r'],
              hints: ['Zweierpotenzen 4, 2, 1 und Plus-Symbol für *execute*.'],
              explain: '`4 + 2 + 1 = 7` für `rwx`, und `chmod +x` setzt gezielt das Execute-Bit.',
            },
            {
              type: 'terminal',
              level: 3,
              prompt: 'Boss-Mission in `/home/learner/app`: Setze `backup.sh` mit `chmod 755` auf ausführbar (`-rwxr-xr-x`), schütze `.env` mit `chmod 600` (`-rw-------`) und überprüfe beide Ergebnisse anschließend mit `ls -la`.',
              cwd: '/home/learner/app',
              files: {
                'backup.sh': '#!/bin/bash\necho "Backup gestartet"\n',
                '.env': 'API_TOKEN=topsecret\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'chmod 755', label: '`chmod 755` auf `backup.sh` ausgeführt' },
                { kind: 'commandRan', pattern: 'chmod 600', label: '`chmod 600` auf `.env` ausgeführt' },
                { kind: 'outputContains', text: '-rwxr-xr-x', label: '`ls -la` bestätigt `-rwxr-xr-x` für `backup.sh`' },
                { kind: 'outputContains', text: '-rw-------', label: '`ls -la` bestätigt `-rw-------` für `.env`' },
              ],
              solution: 'chmod 755 backup.sh\nchmod 600 .env\nls -la',
              hints: ['Führe nacheinander `chmod 755 backup.sh`, `chmod 600 .env` und danach `ls -la` aus.'],
              explain: 'Das Skript ist nun sauber ausführbar (`755`), die `.env` komplett abgedichtet (`600`), und `ls -la` bestätigt beide Modi.',
            },
          ],
        }),
      },

      /* ---------- Lektion 10 ---------- */
      {
        id: 'slnx-l10',
        title: 'Besitzer (chown), sudo-Prinzip & Umgebungsvariablen ($PATH)',
        goal: 'Dateibesitzer mit chown verwalten, das Least-Privilege-Prinzip mit sudo anwenden und Umgebungsvariablen (env, export, $PATH) sicher konfigurieren.',
        set: makeSet('slnx-l10-set', now, {
          kind: 'software',
          topic: 'chown, sudo (Least Privilege) & Umgebungsvariablen (env, export, $PATH)',
          intro: 'Wer gehört eine Datei, warum arbeiten Profis fast nie dauerhaft als `root`, und woher weiß die Shell überhaupt, wo `ls` oder `git` liegen?',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Sicherer Serverbetrieb nach dem Least-Privilege-Prinzip',
            role: 'Linux-Systemadministrator bei der Rechte-Auditing-Runde',
            setting: 'Ein neuer Webdienst benötigt passende Dateibesitzer, Admin-Befehle sollen protokolliert über `sudo` laufen und ein selbst installiertes CLI-Tool unter `/opt/tools/bin` soll überall aufrufbar sein.',
            goal: '`chown`, `sudo` und `$PATH` sauber auseinanderhalten und typische Fallen wie das Überschreiben von `$PATH` vermeiden.',
          },
          glossary: [
            { term: 'chown', def: '*Change owner*: ändert den besitzenden Benutzer und/oder die Gruppe einer Datei oder eines Ordners (`chown user:gruppe pfad`).' },
            { term: 'sudo', def: '*Superuser do*: führt genau EINEN Befehl mit Administratorrechten aus – nachvollziehbar protokolliert und zeitlich begrenzt.' },
            { term: 'Least Privilege', def: 'Sicherheitsprinzip der minimalen Rechte: Jeder Nutzer und Dienst erhält nur genau die Rechte, die er wirklich braucht.' },
            { term: '$PATH', def: 'Durch Doppelpunkte (`:`) getrennte Ordnerliste in der Umgebung, in der die Shell nach ausführbaren Befehlen wie `ls` oder `git` sucht.' },
          ],
          commands: [
            { cmd: 'sudo chown www-data:www-data /var/www', where: 'Terminal', desc: 'Übergibt Besitzer und Gruppe eines Ordners (rekursiv mit `-R`)' },
            { cmd: 'sudo <befehl>', where: 'Terminal', desc: 'Führt genau diesen einen Admin-Befehl erhöht und protokolliert aus' },
            { cmd: 'env', where: 'Terminal', desc: 'Listet alle aktiven Umgebungsvariablen der aktuellen Shell auf' },
            { cmd: 'export API_ENV=prod', where: 'Terminal', desc: 'Setzt eine Umgebungsvariable auch für alle gestarteten Unterprozesse' },
            { cmd: 'export PATH="/opt/bin:$PATH"', where: 'Terminal', desc: 'Ergänzt `$PATH` sicher um einen neuen Ordner (ohne alte Pfade zu löschen!)' },
          ],
          figures: [
            {
              caption: 'Warum `sudo` im Alltag die goldene Mitte zwischen Handlungsfähigkeit und Systemsicherheit ist.',
              diagram: {
                type: 'compare',
                title: 'Normaler Nutzer vs. sudo vs. dauerhaft root',
                columns: [
                  {
                    title: 'Normaler Nutzer ($)',
                    items: [
                      'Standard für 95 % der Arbeit',
                      'Schützt `/etc`, `/usr` & Systemdateien',
                      'Tippfehler bleiben auf Home begrenzt',
                    ],
                  },
                  {
                    title: 'Gezieltes sudo',
                    items: [
                      'Admin-Rechte nur für EINEN Befehl',
                      'Wird in `/var/log/auth.log` geloggt',
                      'Bewusste Denkpause durch Passwort',
                    ],
                  },
                  {
                    title: 'Dauerhaft als root (#)',
                    items: [
                      'Keine Schutzschranken im System',
                      'Ein falsches `rm` löscht alles',
                      'Neue Dateien gehören versehentlich `root`',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Was im Hintergrund passiert, sobald du einfach `ls` statt `/usr/bin/ls` eintippst.',
              diagram: {
                type: 'flow',
                title: 'Wie die Shell einen Befehl über $PATH findet',
                steps: [
                  'Eingabe: `ls -la` (kein `/` im Namen)',
                  'Shell liest `$PATH` von links nach rechts',
                  'Prüft `/usr/local/bin` → `/usr/bin` → `/bin`',
                  'Treffer: `/usr/bin/ls` wird ausgeführt!',
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Benutzer- & Host-Inspektor',
              cwd: '/home/learner',
              files: {
                '.bashrc': 'export EDITOR=nano\nexport PATH="$HOME/bin:$PATH"\n',
                'info.txt': 'Teste whoami und cat .bashrc\n',
              },
              starter: 'whoami',
              ask: 'Prüfe hier mit `whoami`, wer du bist, und lies mit `cat .bashrc` nach, wie dauerhafte Umgebungsvariablen und `$PATH` konfiguriert werden!',
            },
          ],
          bites: [
            {
              title: 'Besitzer wechseln mit `chown` – Abgrenzung zu `chmod`',
              text: 'Merke dir die scharfe Trennung: **`chmod`** ändert die *Rechte* (`rwx`), **`chown`** (*change owner*) ändert den **Besitzer** und optional die **Gruppe** (`chown user:gruppe datei`, für ganze Ordnerbäume mit großem `-R`: `sudo chown -R deploy:www-data /var/www/app`). Warum braucht man `chown` ständig? Wenn ein Webserver unter dem Systemkonto `www-data` läuft, aber Dateien versehentlich `root` gehören, kann der Dienst nicht schreiben – obwohl `chmod` scheinbar stimmt! Besitzwechsel auf fremde Benutzer darf nur `root` (also über `sudo`).',
              analogy: '`chmod` bestimmt, welche Schlüssel funktionieren; `chown` ändert den Namen auf dem Mietvertrag.',
              takeaway: '`chmod` = Zugriffsrechte (`rwx`), `chown user:gruppe` = Besitzer & Gruppe (rekursiv mit `-R`).',
              check: {
                type: 'choice',
                q: 'Du willst Besitzer und Gruppe des Ordners `/var/www/site` samt aller Unterordner auf `deploy:www-data` umstellen. Welcher Befehl passt?',
                options: [
                  'sudo chown -R deploy:www-data /var/www/site',
                  'chmod -R deploy:www-data /var/www/site',
                  'mv deploy:www-data /var/www/site',
                ],
                correct: 0,
                why: 'Besitzer und Gruppe ändert man mit `chown` (und `-R` für rekursive Ordnerbäume), wofür `sudo` nötig ist.',
              },
            },
            {
              title: 'Das `sudo`-Prinzip: Least Privilege statt Dauer-`root`',
              text: 'Das wichtigste Sicherheitsprinzip in der IT heißt **Least Privilege** (Prinzip der minimalen Rechte): Du arbeitest im Alltag als normaler Benutzer (`$`) und holst dir nur für den *einen* Systembefehl, der es wirklich braucht (z. B. Paket installieren oder Dienst neu starten), erhöhte Rechte per **`sudo`** (*superuser do*). Dadurch schützt dich das Betriebssystem vor Tippfehlern, jede Admin-Aktion landet nachvollziehbar im Audit-Log, und versehentlich heruntergeladener Code hat keine freien Systemrechte.',
              contrast: {
                myth: 'Auf dem eigenen Server direkt dauerhaft als `root` eingeloggt zu bleiben spart Zeit und ist harmlos.',
                reality: 'Als Dauer-`root` gibt es keinerlei Sicherheitsnetz: Ein Tippfehler in `rm` oder ein fehlerhaftes Installationsskript kann das gesamte Betriebssystem unbrauchbar machen.',
                why: 'Mit `sudo` bekommst du dieselbe Macht – aber gezielt, protokolliert und auf genau einen Befehl begrenzt.',
              },
              takeaway: 'Alltag als normaler Nutzer (`$`), Admin-Eingriffe gezielt per `sudo` (Least Privilege).',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Das Least-Privilege-Prinzip besagt, dass Benutzer und Dienste nur genau die minimalen Rechte erhalten sollen, die für ihre Aufgabe nötig sind.',
                answer: true,
                why: 'Minimale Rechte begrenzen den Schaden sowohl bei menschlichen Tippfehlern als auch bei Sicherheitslücken.',
              },
            },
            {
              title: 'Umgebungsvariablen (`env`, `export`) und die `$PATH`-Falle',
              text: 'Jede Shell besitzt **Umgebungsvariablen** (anzeigbar mit `env`), die Programmen wichtige Einstellungen mitteilen: `$HOME` (dein Home-Ordner), `$USER` (dein Name), `$EDITOR` oder App-Konfigurationen wie `NODE_ENV=production`. Mit **`export KEY=wert`** machst du eine Variable auch für alle gestarteten Programme sichtbar (dauerhaft über `~/.bashrc` oder `~/.zshrc`). Besonders wichtig ist **`$PATH`**: eine durch `:` getrennte Ordnerliste wie `/usr/local/bin:/usr/bin:/bin`, in der die Shell nach deinen Befehlen sucht! **Achtung:** Wenn du einen neuen Ordner ergänzt, hänge das alte `$PATH` *immer* mit an: **`export PATH="/opt/mytool/bin:$PATH"`**!',
              pitfall: 'Schreibst du `export PATH="/opt/mytool/bin"` (ohne `:$PATH`), überschreibst du die gesamte Suchliste – plötzlich meldet die Shell sogar für `ls` und `cat` „Befehl nicht gefunden“!',
              takeaway: '`env` zeigt Variablen, `export` vererbt sie an Unterprozesse, und `$PATH` wird immer mit `:$PATH` erweitert!',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'gap',
                prompt: 'Um `/opt/tools/bin` sicher zu deinem Suchpfad hinzuzufügen, ohne Standardbefehle wie `ls` zu verlieren, schreibst du `export PATH="/opt/tools/bin:___"`.',
                answer: ['$PATH'],
                options: ['$PATH', '$HOME', '$USER'],
                why: 'Nur durch Anhängen von `:$PATH` bleiben alle bisherigen Systemordner wie `/usr/bin` im Suchpfad erhalten.',
              },
            },
          ],
          example: {
            problem: 'Nach dem Entpacken eines neuen Tools nach `/opt/cli/bin` meldet die Shell `mycli: command not found`, und der Ordner `/var/www/app` gehört noch `root:root` statt `deploy:www-data`.',
            steps: [
              'Besitz korrigieren: `sudo chown -R deploy:www-data /var/www/app` übergibt Ordner und alle Dateien darin sauber an den Deployment-Nutzer.',
              'Suchpfad prüfen: `echo $PATH` zeigt, dass `/opt/cli/bin` noch nicht enthalten ist.',
              'Suchpfad sicher erweitern: `export PATH="/opt/cli/bin:$PATH"` (und für dauerhafte Wirkung genau diese Zeile ans Ende von `~/.bashrc` schreiben).',
            ],
            answer: 'Besitzer stimmt, `mycli` startet von überall, und alle Systembefehle bleiben intakt.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum schreibst du `export PATH="/opt/cli/bin:$PATH"` in `~/.bashrc` statt sie nur einmal im Terminal auszuführen?',
              options: [
                'Weil ein einzelnes `export` nur für die aktuelle Shell-Sitzung gilt und nach dem Schließen des Terminals weg ist',
                'Weil `export` im Terminal gar nicht funktioniert',
                'Weil `~/.bashrc` automatisch Admin-Rechte vergibt',
              ],
              correct: 0,
              explain: 'Umgebungsvariablen leben nur in der laufenden Shell; `~/.bashrc` lädt sie bei jeder neuen Bash-Sitzung automatisch erneut.',
            },
            whatIf: {
              question: 'Was passiert, wenn du in einem Terminal doch versehentlich `PATH="/opt/cli/bin"` getippt hast und `ls` nicht mehr geht?',
              answer: 'Kein Grund zur Panik! Entweder rufst du Befehle per absolutem Pfad (`/usr/bin/ls`) auf, setzt `export PATH="/usr/local/bin:/usr/bin:/bin"` zurück oder öffnest einfach ein neues Terminal.',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              level: 1,
              prompt: 'Ordne jeden Befehl der richtigen Aufgabe zu.',
              groups: ['chown (Besitzer)', 'chmod (Rechte)', 'sudo (Admin)', 'env / export (Umgebung)'],
              items: [
                { text: 'Ordner `/var/www` dem Benutzer `www-data` übereignen', group: 0 },
                { text: 'Skript ausführbar machen (`755` / `+x`)', group: 1 },
                { text: 'Einzelnen Systembefehl mit erhöhten Rechten protokolliert ausführen', group: 2 },
                { text: 'Variable `PORT=8080` an nachfolgende Programme weitergeben', group: 3 },
                { text: 'Alle aktuell gesetzten Umgebungsvariablen auflisten', group: 3 },
              ],
              hints: ['Wer besitzt es (`chown`)? Wer darf was (`chmod`)? Kurz Admin (`sudo`)? Shell-Variablen (`env`/`export`)?'],
              explain: 'Diese vier Werkzeuge greifen bei jedem Linux-Deployment sauber ineinander.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 1,
              prompt: 'Vervollständige die Befehle zu Besitz, Admin-Rechten und Umgebungsvariablen.',
              text: 'Um einen einzelnen Befehl als Administrator auszuführen, stellst du {{1}} voran. Den Besitzer änderst du mit {{2}}, und damit eine Variable wie `APP_ENV=prod` an gestartete Programme vererbt wird, nutzt du {{3}}. Den Suchpfad für Programme speichert {{4}}.',
              gaps: [['sudo'], ['chown'], ['export'], ['$PATH', 'PATH']],
              distractors: ['chmod', '$HOME'],
              hints: ['*superuser do*, *change owner*, vererben per `export`, Suchpfad `$PATH`.'],
              explain: '`sudo`, `chown`, `export` und `$PATH` bilden das Kernwissen der Systemkonfiguration.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Nach dem Einrichten eines neuen Tools funktionieren plötzlich nicht einmal mehr `ls`, `cat` oder `grep`! Finde die fehlerhafte Zeile.',
              steps: [
                'mkdir -p ~/tools/bin',
                'cp mytool ~/tools/bin/',
                'export PATH="/home/learner/tools/bin"',
                'ls -la',
              ],
              errorIndex: 2,
              fixes: [
                'Er hat `:$PATH` vergessen (`export PATH="/home/learner/tools/bin:$PATH"`) und damit `/usr/bin` und `/bin` aus dem Suchpfad gelöscht!',
                '`mkdir -p` darf nicht mit `~` kombiniert werden.',
                'Tools dürfen niemals in einem Ordner namens `bin` liegen.',
              ],
              correctFix: 0,
              hints: ['Sieh dir den rechten Teil der `PATH`-Zuweisung genau an!'],
              explain: 'Ohne `:$PATH` ersetzt du die gesamte Suchliste statt sie zu erweitern.',
            },
            {
              type: 'scenario',
              afterBite: 1,
              level: 2,
              prompt: 'Du administrierst einen neuen Webserver nach dem Least-Privilege-Prinzip. Triff sichere Entscheidungen!',
              start: 's0',
              meters: [
                { id: 'sec', label: 'Sicherheit', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's0',
                  text: 'Du musst im Alltag Code testen, Logs lesen und gelegentlich ein Systempaket aktualisieren. Wie loggst du dich ein?',
                  choices: [
                    { text: 'Als normaler Benutzer (`learner`) einloggen und nur für Updates `sudo` nutzen', next: 's1', score: 2, feedback: 'Vorbildlich! Least Privilege schützt dein System im Alltag.', effects: { sec: 25 } },
                    { text: 'Immer direkt als `root` arbeiten, damit man nie ein Passwort tippen muss', next: 's1', score: 0, feedback: 'Riskant: Jeder Tippfehler und jedes fremde Skript läuft sofort mit voller Systemmacht.', effects: { sec: -30 } },
                  ],
                },
                {
                  id: 's1',
                  text: 'Der Ordner `/var/www/shop` gehört versehentlich `root:root`, weshalb der Webdienst `www-data` keine Uploads schreiben kann. Was tust du?',
                  choices: [
                    { text: '`sudo chown -R www-data:www-data /var/www/shop` setzen', next: 'end', score: 2, feedback: 'Genau richtig! Der zuständige Dienst bekommt sauber den Besitz, ohne globale `777`-Lücken.', effects: { sec: 25 } },
                    { text: '`sudo chmod -R 777 /var/www/shop` für alle freigeben', next: 'end', score: 0, feedback: 'Falle! `777` macht den gesamten Webordner für jeden fremden Nutzer schreibbar.', effects: { sec: -25 } },
                  ],
                },
                { id: 'end', text: 'Sauber konfiguriert! Mit `sudo` und gezieltem `chown` bleibt der Server sicher.', choices: [] },
              ],
              hints: ['Minimale Rechte + korrekter Besitzer statt `root`-Dauerbetrieb oder `777`.'],
              explain: 'Least Privilege + gezieltes `chown` lösen Rechteprobleme an der Wurzel statt Sicherheitsmauern abzureißen.',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche drei Aussagen zu `sudo`, `chown` und Umgebungsvariablen sind fachlich korrekt?',
              options: [
                'Umgebungsvariablen wie `export PATH="/opt/bin:$PATH"` trägt man in `~/.bashrc` (oder `~/.zshrc`) ein, damit sie dauerhaft bei jedem Login gelten',
                '`sudo` führt gezielt einzelne Befehle mit Admin-Rechten aus und protokolliert sie im Systemlog',
                '`chown user:gruppe datei` ändert Besitzer und Gruppe, lässt aber die `rwx`-Rechte unverändert',
                'Wenn man `API_KEY=123` ohne `export` tippt, wird die Variable automatisch an alle gestarteten Unterprozesse vererbt',
              ],
              correct: [0, 1, 2],
              hints: ['Was genau ist der Unterschied zwischen `KEY=wert` und `export KEY=wert`?'],
              explain: 'Ohne `export` bleibt eine Variable nur lokal in der aktuellen Shell; erst `export` vererbt sie an gestartete Programme.',
            },
          ],
        }),
      },

      /* ---------- Lektion 11 ---------- */
      {
        id: 'slnx-l11',
        title: 'Prozesse & Ressourcen: ps, top/htop, Signale, kill & Jobs (&)',
        goal: 'Laufende Prozesse und PIDs inspizieren (ps, top/htop), Signale (SIGINT, SIGTERM, SIGKILL) sicher eskalieren und Hintergrundjobs (&) steuern.',
        set: makeSet('slnx-l11-set', now, {
          kind: 'software',
          topic: 'Prozesse, PIDs, ps, top/htop, Signale (SIGINT/SIGTERM/SIGKILL), kill & &',
          intro: 'Ein Server reagiert träge oder ein Skript hängt fest? Mit `ps`, `top`/`htop` und dem richtigen Signal stoppst du Prozesse sauber, ohne Daten zu beschädigen.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Hängenden Dienst sauber analysieren und kontrollieren',
            role: 'Linux-Operator im Live-Betrieb',
            setting: 'Auf einem Host laufen mehrere Hintergrundprozesse (`init`, `sshd`, `bash`, `merkora-sandbox`). Du musst den laufenden `sshd`-Prozess samt seiner PID aufspüren und die richtige Signal-Eskalation beherrschen.',
            goal: 'Prozesse per `ps | grep` lokalisieren und sauber zwischen `SIGINT`, `SIGTERM` und `SIGKILL` unterscheiden.',
          },
          glossary: [
            { term: 'PID (Process ID)', def: 'Eindeutige laufende Nummer jedes Prozesses im Linux-System (PID 1 ist der Startprozess `init`/`systemd`).' },
            { term: 'ps / top / htop', def: '`ps` liefert eine Momentaufnahme laufender Prozesse; `top` und das buntere `htop` zeigen CPU, RAM und Prozesse live.' },
            { term: 'SIGTERM (15) vs. SIGKILL (9)', def: '`SIGTERM` bittet den Prozess höflich, offen Daten zu speichern und sich sauber zu beenden; `SIGKILL` beendet ihn sofort hart durch den Kernel.' },
            { term: 'Hintergrundjob (&)', def: 'Ein `&` am Befehlsende startet den Prozess im Hintergrund, sodass dein Prompt sofort wieder frei bleibt.' },
          ],
          commands: [
            { cmd: 'ps / ps aux', where: 'Terminal', desc: 'Zeigt laufende Prozesse samt PID (`ps aux` auf Linux für alle Nutzer)' },
            { cmd: 'ps | grep sshd', where: 'Terminal', desc: 'Filtert gezielt nach einem Dienst, um seine PID abzulesen' },
            { cmd: 'top / htop', where: 'Terminal', desc: 'Live-Monitor für CPU-, RAM-Auslastung und laufende Prozesse (`q` beendet)' },
            { cmd: 'kill <PID> / kill -9 <PID>', where: 'Terminal', desc: 'Sendet Standard-`SIGTERM (15)` bzw. im Notfall hartes `SIGKILL (9)`' },
            { cmd: 'Vordergrund abbrechen (SIGINT)', shortcut: 'Ctrl+C', where: 'Terminal', desc: 'Sendet `SIGINT (2)` und stoppt den aktuell laufenden Vordergrundbefehl' },
          ],
          figures: [
            {
              caption: 'Die drei wichtigsten Linux-Signale – geordnet von freundlich bis endgültig.',
              diagram: {
                type: 'table',
                title: 'Signale im Vergleich: SIGINT, SIGTERM & SIGKILL',
                headers: ['Signal', 'Nummer', 'Auslöser', 'Verhalten'],
                rows: [
                  ['SIGINT', '2', 'Strg+C im Terminal', 'Unterbricht laufenden Vordergrundbefehl'],
                  ['SIGTERM', '15', '`kill <PID>` (Standard)', 'Höfliche Bitte: Daten sichern, sauber beenden'],
                  ['SIGKILL', '9', '`kill -9 <PID>`', 'Sofortiger Kernel-Abbruch (nicht abfangbar!)'],
                ],
              },
            },
            {
              caption: 'Die goldene Eskalationsleiter bei einem hängenden Prozess – erst prüfen, dann höflich stoppen, erst zuletzt hart abbrechen.',
              diagram: {
                type: 'flow',
                title: 'Eskalationsleiter für hängende Prozesse',
                steps: [
                  'Prozess & PID finden (ps / top)',
                  'Höflich beenden: kill <PID> (SIGTERM 15)',
                  'Kurz prüfen, ob Prozess noch läuft',
                  'Nur im Notfall: kill -9 <PID> (SIGKILL 9)',
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Prozess-Inspektor (ps & grep)',
              cwd: '/home/learner',
              files: { 'note.txt': 'Teste ps und ps | grep sshd\n' },
              starter: 'ps',
              ask: 'Führe `ps` aus, lies alle PIDs ab und filtere danach mit `ps | grep sshd` gezielt nach dem SSH-Daemon!',
            },
          ],
          bites: [
            {
              title: 'Was läuft gerade? Prozesse, PIDs, `ps` und `top`/`htop`',
              text: 'Jedes laufende Programm unter Linux ist ein **Prozess** mit einer eindeutigen Nummer – der **PID** (*Process ID*). **PID 1** ist stets der oberste Systemprozess (`init` oder `systemd`). Mit **`ps`** (*process status*, auf Servern oft `ps aux`) holst du eine schnelle **Momentaufnahme** – super kombinierbar per Pipe (`ps | grep sshd`). Willst du dagegen **live** beobachten, welcher Prozess gerade 100 % CPU oder den gesamten Arbeitsspeicher (RAM) auffrisst, öffnest du **`top`** oder das noch übersichtlichere **`htop`** (beide beendest du mit `q`).',
              analogy: '`ps` ist wie ein Foto vom Flughafen-Rollfeld; `top`/`htop` ist der Live-Monitor im Kontrollturm.',
              takeaway: '`ps` liefert die Momentaufnahme (ideal für `| grep`), `top`/`htop` zeigt CPU & RAM live.',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Dein Server ist plötzlich extrem langsam und du willst in Echtzeit sehen, welcher Prozess gerade die CPU blockiert. Welches Tool öffnest du?',
                options: ['top oder htop', 'touch', 'mkdir -p'],
                correct: 0,
                why: '`top` und `htop` aktualisieren CPU- und RAM-Werte laufend in Echtzeit und sortieren die größten Verbraucher nach oben.',
              },
            },
            {
              title: 'Signale verstehen: `SIGINT`, `SIGTERM` und warum `kill -9` nur Plan B ist',
              text: 'Der Befehl **`kill`** heißt zwar dramatisch, sendet aber einfach ein **Signal** an eine PID! Ohne Option schickt `kill 1021` immer **`SIGTERM` (Signal 15)**: eine höfliche Bitte an das Programm, offene Dateien zu schließen, Datenbank-Transaktionen sauber abzuschließen und sich geordnet zu beenden. Im Vordergrund des Terminals erledigt **`Strg+C`** Ähnliches mit **`SIGINT` (Signal 2, Interrupt)**. Reagiert ein völlig eingefrorener Prozess nicht mehr auf `SIGTERM`, bleibt als letzter Ausweg **`kill -9 1021` (`SIGKILL`, Signal 9)**: Der Linux-Kernel zieht sofort den Stecker – der Prozess kann nichts mehr speichern!',
              contrast: {
                myth: '`kill -9 <PID>` ist einfach die schnellere, bessere Version von `kill <PID>`.',
                reality: '`SIGKILL (-9)` gibt dem Prozess null Millisekunden zum Aufräumen – bei Datenbanken oder Schreibjobs drohen korrupte Dateien und verlorene Transaktionen!',
                why: 'Immer zuerst `kill <PID>` (`SIGTERM`) senden, kurz prüfen und erst bei völligem Stillstand zu `-9` greifen.',
              },
              takeaway: 'Erst `SIGTERM` (`kill <PID>`), nur im echten Notfall `SIGKILL` (`kill -9 <PID>`); im Vordergrund stoppt `Strg+C` (`SIGINT`).',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Ohne zusätzliche Nummer sendet `kill <PID>` standardmäßig das höfliche Beendigungs-Signal ___ (Nummer 15).',
                answer: ['SIGTERM'],
                options: ['SIGTERM', 'SIGKILL', 'SIGINT'],
                why: '`SIGTERM` (15) ist der Standard von `kill`, damit Prozesse sauber aufräumen können.',
              },
            },
            {
              title: 'Vordergrund vs. Hintergrundjobs (`&`, `jobs`, `fg`, `bg`)',
              text: 'Normalerweise blockiert ein gestarteter Befehl dein Terminal, bis er fertig ist. Hängst du ein kaufmännisches Und **`&`** an (`./backup.sh &`), startet der Prozess sofort im **Hintergrund** und gibt dir direkt wieder deinen Prompt frei! Auf echten Linux-Systemen pausiert **`Strg+Z`** einen laufenden Vordergrundjob, `jobs` listet alle Jobs deiner Shell auf, `bg` lässt einen pausierten Job im Hintergrund weiterlaufen und `fg` holt ihn wieder in den Vordergrund.',
              takeaway: '`befehl &` startet im Hintergrund; `Strg+C` bricht ab (`SIGINT`), `Strg+Z` pausiert, `fg`/`bg` holen Jobs vor oder zurück.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Ein `&` am Ende eines Befehls (`./backup.sh &`) startet den Prozess im Hintergrund, sodass das Terminal sofort für weitere Eingaben frei bleibt.',
                answer: true,
                why: 'Genau dafür dient `&` – es schickt den Job direkt in den Hintergrund.',
              },
            },
          ],
          example: {
            problem: 'Finde mit `ps` und `grep` die PID des laufenden SSH-Dienstes (`sshd`) heraus und beschreibe den korrekten Stopp-Ablauf für einen hängenden Dienst.',
            steps: [
              '`ps | grep sshd` filtert die Prozessliste gezielt → Ausgabe zeigt z. B. `1021 ? 00:00:00 sshd` (PID = `1021`).',
              'Auf einem echten Server würdest du bei einem hängenden Dienst zuerst `kill 1021` (`SIGTERM`, 15) senden.',
              'Danach erneut `ps | grep sshd` prüfen – erst wenn der Prozess nach mehreren Sekunden wirklich hängt, folgt `kill -9 1021` (`SIGKILL`, 9).',
            ],
            answer: 'PID per `ps | grep` ermitteln, zuerst höflich `SIGTERM`, nur als letzte Reserve `SIGKILL`!',
            checkpoint: {
              afterStep: 1,
              question: 'Warum prüfst du nach `kill 1021` kurz mit `ps`, bevor du überhaupt an `kill -9` denkst?',
              options: [
                'Weil ein Dienst oft 1–3 Sekunden braucht, um offene Dateien und Verbindungen sauber zu schließen',
                'Weil `kill 1021` immer erst beim zweiten Mal wirkt',
                'Weil `ps` den Prozess automatisch neu startet',
              ],
              correct: 0,
              explain: 'Gerade Datenbanken und Webserver flushen bei `SIGTERM` erst ihre offenen Puffer auf die Festplatte.',
            },
            whatIf: {
              question: 'Was ist der Unterschied zwischen `Strg+C` und `Strg+Z` bei einem laufenden Skript?',
              answer: '`Strg+C` sendet `SIGINT` und **beendet** das Programm. `Strg+Z` **pausiert** es nur (`SIGTSTP`), sodass es im Speicher bleibt und mit `fg` oder `bg` fortgesetzt werden kann!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'shortcut',
              mode: 'keys',
              afterBite: 1,
              level: 1,
              prompt: 'Ein Befehl im Vordergrund deines Terminals hängt in einer Endlosschleife. Mit welchem Tastenkürzel sendest du sofort `SIGINT` zum Abbrechen?',
              keys: ['Ctrl', 'C'],
              macKeys: ['Ctrl', 'C'],
              context: 'Linux-Terminal',
              hints: ['Strg + C (wie *Cancel* / Interrupt) – auch unter macOS im Terminal `Ctrl+C`!'],
              explain: '`Strg+C` sendet das Signal `SIGINT (2)` und beendet den laufenden Vordergrundprozess.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 1,
              prompt: 'Ordne jedes Signal bzw. jede Steuerung der passenden Wirkung zu.',
              groups: ['SIGINT (2 · Strg+C)', 'SIGTERM (15 · kill)', 'SIGKILL (9 · kill -9)', 'Hintergrund (&)'],
              items: [
                { text: 'Laufendes `ping` im aktiven Terminalfenster sofort abbrechen', group: 0 },
                { text: 'Datenbank-Dienst höflich zum sauberen Herunterfahren auffordern', group: 1 },
                { text: 'Völlig eingefrorenen Prozess als letztes Mittel hart durch den Kernel beenden', group: 2 },
                { text: 'Langes Backup-Skript starten, ohne das Terminal zu blockieren', group: 3 },
                { text: 'Standard-Signal, wenn du einfach `kill 2048` ohne Flag tippst', group: 1 },
              ],
              hints: ['Vordergrund = `SIGINT`, Standard-`kill` = `SIGTERM`, harter Notstopp = `SIGKILL`, parallel = `&`.'],
              explain: 'Jedes Signal hat seinen klaren Platz – wer sie kennt, hält Server stabil und schützt Daten vor Absturzschäden.',
            },
            {
              type: 'order',
              afterBite: 1,
              level: 2,
              prompt: 'Bringe die professionelle Eskalationsleiter für einen hängenden Webdienst in die richtige Reihenfolge.',
              items: [
                'PID des hängenden Dienstes mit `ps` oder `top` ermitteln',
                'Höfliches `kill <PID>` (`SIGTERM`, 15) senden, damit der Dienst sauber aufräumen kann',
                'Einige Sekunden warten und per `ps` prüfen, ob der Prozess beendet ist',
                'Nur falls der Prozess weiter hängt: `kill -9 <PID>` (`SIGKILL`, 9) als letztes Mittel',
              ],
              hints: ['Erst finden, dann freundlich bitten, prüfen, erst ganz am Ende hart abbrechen.'],
              explain: 'Nie mit `kill -9` anfangen – erst nach erfolglosem `SIGTERM` ist `SIGKILL` gerechtfertigt.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Nach einem Neustart meldet die PostgreSQL-Datenbank beschädigte Transaktions-Dateien. Wo hat der Admin einen folgenschweren Fehler gemacht?',
              steps: [
                'Er ermittelt mit `ps aux | grep postgres` die PID `3112`.',
                'Er beendet den Dienst sofort ohne Vorwarnung mit `sudo kill -9 3112`.',
                'Er startet die Datenbank neu und bemerkt Dateninkonsistenzen.',
              ],
              errorIndex: 1,
              fixes: [
                'Er hätte zuerst `SIGTERM` (`sudo kill 3112` oder `systemctl stop`) nutzen müssen, damit laufende Schreibvorgänge sauber abgeschlossen werden!',
                '`ps aux | grep postgres` beschädigt laufende Datenbanken.',
                'Man darf PIDs über 1000 nicht mit `kill` ansprechen.',
              ],
              correctFix: 0,
              hints: ['Welches Signal hat der Admin als allerersten Schritt geschickt?'],
              explain: '`kill -9` (`SIGKILL`) reißt den Prozess mitten im Schreiben ab; `SIGTERM` gibt der Datenbank Zeit für einen sauberen Shutdown.',
            },
            {
              type: 'terminal',
              level: 3,
              prompt: 'Boss-Mission in `/home/learner`: Liste die laufenden Prozesse mit `ps` auf und filtere per Pipe (`| grep`) gezielt nach dem `sshd`-Prozess, sodass seine PID (`1021`) in der Ausgabe erscheint.',
              cwd: '/home/learner',
              files: { 'notes.txt': 'SSH-Dienst prüfen\n' },
              checks: [
                { kind: 'commandRan', pattern: 'ps', label: 'Prozessliste mit `ps` abgefragt' },
                { kind: 'commandRan', pattern: 'grep', label: 'Mit `grep` gefiltert' },
                { kind: 'outputContains', text: '1021', label: 'PID `1021` von `sshd` gefunden' },
                { kind: 'outputContains', text: 'sshd', label: 'Dienst `sshd` in der Ausgabe bestätigt' },
              ],
              solution: 'ps | grep sshd',
              hints: ['Tippe `ps | grep sshd` ein, um nur die Zeile des SSH-Daemons samt PID anzuzeigen.'],
              explain: '`ps | grep <dienst>` ist der schnellste Weg im Linux-Alltag, um Status und PID eines laufenden Dienstes zu prüfen.',
            },
          ],
        }),
      },

      /* ---------- Lektion 12 ---------- */
      {
        id: 'slnx-l12',
        title: 'Archive (tar, gzip, zip), Paketmanager (apt/brew/pacman) & SSH',
        goal: 'Ordner mit tar/gzip und zip packen & entpacken, Software über Paketmanager installieren und sichere SSH-Verbindungen samt Netz-Checks beherrschen.',
        set: makeSet('slnx-l12-set', now, {
          kind: 'software',
          topic: 'Archive (tar/gzip/zip), Paketmanager (apt/brew/pacman) & SSH-Grundlagen',
          intro: 'Backups verpacken, Software sauber ohne Browser-Installer installieren und verschlüsselt auf entfernte Server zugreifen – damit schließt du die System-Grundlagen ab.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Deployment-Paket schnüren & Server-Erreichbarkeit prüfen',
            role: 'Release-Engineer beim Server-Rollout',
            setting: 'Du verpackst ein Release als `.tar.gz`-Archiv, hältst Pakete per Paketmanager aktuell und prüfst vor dem SSH-Login per `ping` und `curl` die Erreichbarkeit und den Health-Status des Servers.',
            goal: 'Archiv-, Paketmanager- und SSH-Grundlagen sicher anwenden und den Live-Erreichbarkeitscheck im Terminal bestehen.',
          },
          glossary: [
            { term: 'tar + gzip (.tar.gz)', def: '`tar` (*tape archive*) bündelt Dateien samt Rechten in ein Archiv; `gzip` (`-z`) komprimiert es zusätzlich platzsparend.' },
            { term: 'Paketmanager', def: 'Zentrales Systemwerkzeug (`apt`, `brew`, `pacman`), das Software aus geprüften Quellen installiert, aktualisiert und Abhängigkeiten automatisch auflöst.' },
            { term: 'SSH (Secure Shell)', def: 'Verschlüsseltes Netzwerkprotokoll (Standard-Port 22) für sicheren Fernzugriff auf Linux-Terminals (`ssh user@host`) und Dateitransfer (`scp`).' },
            { term: 'SSH-Schlüsselpaar', def: 'Asymmetrische Anmeldung aus öffentlichem Schlüssel (`.pub`, kommt auf den Server) und privatem Schlüssel (`chmod 600`, verlässt niemals deinen Rechner!).' },
          ],
          commands: [
            { cmd: 'tar -czf backup.tar.gz ordner/', where: 'Terminal', desc: 'Packt & komprimiert einen Ordner (`c` = create, `z` = gzip, `f` = file)' },
            { cmd: 'tar -xzf backup.tar.gz', where: 'Terminal', desc: 'Entpackt ein `.tar.gz`-Archiv (`x` = extract, `z` = gzip, `f` = file)' },
            { cmd: 'sudo apt update && sudo apt install <pkg>', where: 'Terminal (Ubuntu/Debian)', desc: 'Aktualisiert Paketlisten und installiert geprüfte Software samt Abhängigkeiten' },
            { cmd: 'ssh user@server.example', where: 'Terminal', desc: 'Öffnet eine verschlüsselte Remote-Shell auf dem Zielserver (Port 22)' },
            { cmd: 'ping <host> / curl <url>', where: 'Terminal', desc: 'Prüft Netzwerkerreichbarkeit (`ping`) und HTTP-Endpunkte (`curl`)' },
          ],
          figures: [
            {
              caption: 'Die bekanntesten Paketmanager je Betriebssystem – gleiche Idee, leicht andere Syntax.',
              diagram: {
                type: 'compare',
                title: 'Paketmanager im Vergleich',
                columns: [
                  {
                    title: 'apt (Debian / Ubuntu)',
                    items: ['`sudo apt update` (Index neu)', '`sudo apt install htop`', '`sudo apt upgrade` (Updates)'],
                  },
                  {
                    title: 'brew (macOS / Linux)',
                    items: ['`brew update`', '`brew install jq`', 'Läuft ohne `sudo` im User-Kontext'],
                  },
                  {
                    title: 'pacman (Arch Linux)',
                    items: ['`sudo pacman -Syu` (Vollupdate)', '`sudo pacman -S htop`', 'Extrem schnell & Rolling Release'],
                  },
                ],
              },
            },
            {
              caption: 'So funktioniert der sichere SSH-Login per Schlüsselpaar – ganz ohne anfällige Passwörter.',
              diagram: {
                type: 'flow',
                title: 'Sicherer SSH-Zugriff per Key-Authentifizierung',
                steps: [
                  'Schlüsselpaar erzeugen (ssh-keygen)',
                  'Public Key (.pub) auf Server kopieren',
                  'Private Key lokal schützen (chmod 600)',
                  'Verschlüsselt einloggen: ssh user@host',
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Netzwerk- & Health-Check-Labor',
              cwd: '/home/learner/deploy',
              files: { 'hosts.txt': 'portal.merkora.local\n' },
              starter: 'ping portal.merkora.local',
              ask: 'Prüfe hier die Erreichbarkeit mit `ping portal.merkora.local` und teste den lokalen Dienst mit `curl http://localhost:3000/health`!',
            },
          ],
          bites: [
            {
              title: 'Archive packen & entpacken: `tar`, `gzip` und `zip`',
              text: 'Unter Linux sind **`.tar.gz`**-Archive (auch `.tgz`) der Standard, weil `tar` Dateirechte (`chmod`), Besitzer und Ordnerstrukturen originalgetreu erhält und `gzip` das Paket komprimiert. Merke dir genau vier Buchstaben: **`-c`** (*create* = einpacken), **`-x`** (*extract* = auspacken), **`-z`** (*gzip*-Kompression) und **`-f`** (*file* = direkt dahinter steht der Archivname!). Also: **`tar -czf backup.tar.gz app/`** zum Packen und **`tar -xzf backup.tar.gz`** zum Entpacken. Für den Austausch mit Windows-Nutzern nutzt du klassisch **`zip -r archiv.zip ordner/`** und **`unzip archiv.zip`**.',
              pitfall: 'Hinter `-f` muss **sofort der Name des Archivs** stehen! Wer `tar -czf ordner/ backup.tar.gz` vertauscht, scheitert oder überschreibt das falsche Ziel!',
              takeaway: '`tar -czf ziel.tar.gz quelle/` packt ein; `tar -xzf ziel.tar.gz` packt aus (`c`=create, `x`=extract, `z`=gzip, `f`=file).',
              check: {
                type: 'choice',
                q: 'Welcher Befehl entpackt ein bestehendes Archiv `backup.tar.gz` im aktuellen Ordner?',
                options: ['tar -xzf backup.tar.gz', 'tar -czf backup.tar.gz', 'gzip -r backup.tar.gz'],
                correct: 0,
                why: '`-x` steht für *extract* (entpacken), `-z` für gzip und `-f` für die nachfolgende Archivdatei.',
              },
            },
            {
              title: 'Software sicher installieren: Paketmanager (`apt`, `brew`, `pacman`)',
              text: 'Statt im Browser dubiose `.exe`-Dateien herunterzuladen, nutzt du auf Linux und macOS **Paketmanager**: Sie laden signierte Pakete aus offiziellen Repositories, lösen automatisch alle Abhängigkeiten auf und halten das ganze System mit einem Befehl aktuell. Unter **Debian/Ubuntu** nutzt du **`apt`** – dabei immer zuerst **`sudo apt update`** (aktualisiert nur die Paketliste!) und erst danach **`sudo apt install <paket>`** (oder `sudo apt upgrade`). Unter **macOS** ist **Homebrew (`brew install …`)** der De-facto-Standard, unter **Arch Linux** **`pacman`** (`sudo pacman -S <paket>`).',
              takeaway: 'Paketmanager installieren geprüft & sauber: auf Ubuntu erst `sudo apt update`, dann `sudo apt install <paket>`.',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'Unter Debian/Ubuntu aktualisiert `sudo apt ___` zuerst die lokalen Paketlisten, bevor du neue Software installierst.',
                answer: ['update'],
                options: ['update', 'remove', 'tar'],
                why: '`apt update` holt den aktuellen Paketindex; erst `apt upgrade` oder `apt install` installiert die Pakete selbst.',
              },
            },
            {
              title: 'SSH-Grundlagen & Erreichbarkeits-Checks (`ping`, `curl`)',
              text: 'Mit **SSH** (*Secure Shell*) steuerst du entfernte Linux-Server verschlüsselt über Port 22, als säße dein Terminal direkt vor Ort: **`ssh deploy@10.0.1.8`** (und Dateien überträgst du verschlüsselt mit `scp datei deploy@10.0.1.8:/tmp/`). Profis melden sich nicht mit erratbaren Passwörtern an, sondern per **SSH-Schlüsselpaar** (`ssh-keygen`): Der **Public Key** (`.pub`) darf auf den Server, der **Private Key** bleibt streng geheim auf deinem Rechner (`chmod 600`)! Vor oder nach einem Deployment prüfst du Netz und Dienste blitzschnell mit **`ping <host>`** (Erreichbarkeit) und **`curl <url>`** (HTTP-Antwort/Health-Endpoint).',
              analogy: 'Public Key = ein Vorhängeschloss, das du an jede Server-Tür hängst; Private Key = der einzige physische Schlüssel dazu in deiner Hosentasche.',
              takeaway: '`ssh user@host` verbindet verschlüsselt; Private Key bleibt privat (`600`), Public Key kommt auf den Server; `ping` & `curl` prüfen Netz und Dienst.',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Beim Einrichten von SSH-Schlüsseln kopierst du deinen **öffentlichen** Schlüssel (`.pub`) auf den Zielserver und behältst den privaten Schlüssel streng geschützt (`chmod 600`) auf deinem eigenen Rechner.',
                answer: true,
                why: 'Der private Schlüssel verlässt deinen Computer niemals – nur der öffentliche Schlüssel wird auf dem Server in `~/.ssh/authorized_keys` hinterlegt.',
              },
            },
          ],
          example: {
            problem: 'Packe ein Verzeichnis `app/` als `app.tar.gz`, prüfe die Netzwerkerreichbarkeit von `portal.merkora.local` und sichere die Antwort des Health-Endpoints in `health.json`.',
            steps: [
              'Auf dem Linux-Host: `tar -czf app.tar.gz app/` bündelt und komprimiert den Ordner (zum Auspacken auf dem Zielserver: `tar -xzf app.tar.gz`).',
              'Erreichbarkeit testen: `ping portal.merkora.local` bestätigt 0 % Paketverlust.',
              'Service-Health abrufen & speichern: `curl http://localhost:3000/health > health.json` liefert `{"status":"ok",...}`.',
            ],
            answer: 'Archiv erstellt, Zielhost erreichbar und Health-Check sauber protokolliert.',
            checkpoint: {
              afterStep: 0,
              question: 'Wofür steht das `z` in `tar -czf app.tar.gz app/`?',
              options: [
                'Für die `gzip`-Kompression des Archivs',
                'Für das Löschen der Quelldateien nach dem Packen',
                'Für Windows-ZIP-Passwortschutz',
              ],
              correct: 0,
              explain: 'Ohne `-z` erzeugt `tar` nur ein unkomprimiertes `.tar`-Bündel; `-z` schaltet die `gzip`-Kompression hinzu.',
            },
            whatIf: {
              question: 'Warum bevorzugen Linux-Server `tar.gz` statt `zip` für System-Backups?',
              answer: 'Weil `tar` Unix-Metadaten wie Dateirechte (`chmod`), Besitzer (`chown`) und symbolische Links verlustfrei mitbewahrt!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              level: 1,
              prompt: 'Ordne jeden Befehl der passenden Kategorie zu.',
              groups: ['Archive', 'Paketmanager', 'Netzwerk & SSH'],
              items: [
                { text: '`tar -czf backup.tar.gz data/`', group: 0 },
                { text: '`zip -r export.zip docs/`', group: 0 },
                { text: '`sudo apt update` & `sudo apt install jq`', group: 1 },
                { text: '`brew install git` / `sudo pacman -S htop`', group: 1 },
                { text: '`ssh deploy@srv.local` & `curl http://localhost:3000/health`', group: 2 },
              ],
              hints: ['Packen = Archive; Installieren = Paketmanager; Fernzugriff/Checks = Netzwerk & SSH.'],
              explain: 'Archive, Paketmanager und SSH/Netzwerk-Checks gehören zum Pflicht-Werkzeugkasten jedes Linux-Anwenders.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 1,
              prompt: 'Ergänze die fehlenden Optionen und Befehle für Archive, Pakete und SSH.',
              text: 'Ein komprimiertes Archiv packst du mit `tar {{1}} backup.tar.gz app/` ein und mit `tar {{2}} backup.tar.gz` wieder aus. Auf Ubuntu aktualisierst du zuerst die Paketliste mit `sudo apt {{3}}`, und auf entfernte Linux-Server verbindest du dich verschlüsselt per {{4}}.',
              gaps: [['-czf'], ['-xzf'], ['update'], ['ssh']],
              distractors: ['-rf', 'chmod'],
              hints: ['*create-gzip-file*, *extract-gzip-file*, Listen-Update und Secure Shell.'],
              explain: '`-czf` (packen), `-xzf` (entpacken), `apt update` und `ssh` sind weltweite Linux-Standards.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Warum schlägt dieses Pack-Kommando fehl? Finde den Argument-Fehler!',
              steps: [
                'cd /home/learner/projekte',
                'tar -czf webapp/ webapp_backup.tar.gz',
                'ls -lh webapp_backup.tar.gz',
              ],
              errorIndex: 1,
              fixes: [
                'Direkt nach `-f` muss der **Archivname** stehen, nicht der Quellordner: `tar -czf webapp_backup.tar.gz webapp/`!',
                '`tar` darf niemals mit `-z` kombiniert werden.',
                'Archivnamen dürfen keinen Unterstrich enthalten.',
              ],
              correctFix: 0,
              hints: ['Welcher Parameter muss unmittelbar auf das Flag `-f` (*file*) folgen?'],
              explain: '`-f` erwartet sofort die Ziel-Archivdatei; erst danach kommen die einzupackenden Quellen.',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Welche drei Regeln gehören zu einer professionellen, sicheren SSH-Nutzung?',
              options: [
                'SSH-Schlüsselpaare (Key-Authentifizierung) statt schwacher Passwörter verwenden',
                'Den privaten Schlüssel lokal strikt mit `chmod 600` vor fremdem Zugriff schützen',
                'Nur den öffentlichen Schlüssel (`.pub`) auf den Zielserver kopieren – niemals den privaten',
                'Den privaten Schlüssel zusammen mit dem Quellcode ins öffentliche Git-Repository committen',
              ],
              correct: [0, 1, 2],
              hints: ['Welcher Schlüssel darf geteilt werden, und welcher NIEMALS?'],
              explain: 'Ein geleakter Private Key öffnet Angreifern sofort Tür und Tor zu allen Servern – er bleibt immer lokal mit `600`!',
            },
            {
              type: 'terminal',
              level: 3,
              prompt: 'Boss-Mission in `/home/learner/deploy`: Prüfe die Erreichbarkeit von `portal.merkora.local` mit `ping`, rufe danach per `curl` den lokalen Endpoint `http://localhost:3000/health` ab und speichere seine JSON-Antwort per `>` in `health.json`.',
              cwd: '/home/learner/deploy',
              files: { 'targets.txt': 'portal.merkora.local\n' },
              checks: [
                { kind: 'commandRan', pattern: 'ping', label: 'Netz-Check mit `ping` ausgeführt' },
                { kind: 'outputContains', text: 'portal.merkora.local', label: '`portal.merkora.local` erreicht' },
                { kind: 'commandRan', pattern: 'curl', label: 'HTTP-Endpoint mit `curl` abgefragt' },
                { kind: 'fileExists', path: 'health.json', label: 'Antwort in `health.json` gespeichert' },
                { kind: 'fileContains', path: 'health.json', text: '"status":"ok"', label: '`health.json` enthält `"status":"ok"`' },
              ],
              solution: 'ping portal.merkora.local\ncurl http://localhost:3000/health > health.json',
              hints: ['Führe zuerst `ping portal.merkora.local` aus und danach `curl http://localhost:3000/health > health.json`.'],
              explain: 'Mit `ping` prüfst du die Netzwerkebene und mit `curl ... > health.json` die laufende Web-Anwendung samt Protokollierung!',
            },
          ],
        }),
      },
    ],
    test: makeSet('slnx-st3-test', now, {
      kind: 'software',
      topic: 'Stufentest 3: Rechte, Benutzer, Prozesse, Archive & SSH',
      intro: 'Stelle in 5 vielseitigen Praxisaufgaben dein Wissen zu `chmod`, `sudo`/`$PATH`, Prozess-Signalen, `tar`, Paketmanagern und SSH unter Beweis.',
      tasks: [
        {
          type: 'calc',
          problem: 'Welcher dreistelligen Oktalzahl entspricht der Rechte-String **`rw-r--r--`** (`r=4`, `w=2`, `x=1`)?',
          answer: { type: 'number', value: '644', tolerance: 0 },
          hints: ['`rw-` = 4+2, `r--` = 4, `r--` = 4.'],
          steps: ['User: `rw-` = $4+2 = 6$', 'Group: `r--` = $4$', 'Others: `r--` = $4$', 'Ergebnis: `644`.'],
        },
        {
          type: 'spotError',
          prompt: 'Welcher Schritt in dieser Server-Einrichtung zerstört die Nutzbarkeit der Shell?',
          steps: [
            'sudo apt update',
            'export PATH="/opt/custom/bin"',
            'ssh deploy@10.0.1.8',
          ],
          errorIndex: 1,
          fixes: [
            'Es fehlt `:$PATH` (`export PATH="/opt/custom/bin:$PATH"`) – ohne `:$PATH` findet die Shell nicht einmal mehr `ssh` oder `ls`!',
            '`sudo apt update` muss nach `ssh` stehen.',
            '`export` funktioniert nicht mit Anführungszeichen.',
          ],
          correctFix: 0,
          hints: ['Was passiert mit `/usr/bin`, wenn du `PATH` ohne `:$PATH` neu zuweist?'],
          explain: 'Beim Erweitern von `$PATH` immer das bestehende `:$PATH` mitführen!',
        },
        {
          type: 'classify',
          prompt: 'Ordne die vier Signale und Kommandos ihrer exakten Rolle zu.',
          groups: ['SIGINT (Strg+C)', 'SIGTERM (kill)', 'SIGKILL (kill -9)'],
          items: [
            { text: 'Laufenden Vordergrundbefehl im Terminal abbrechen', group: 0 },
            { text: 'Standard-Signal (15), erlaubt sauberes Speichern & Schließen', group: 1 },
            { text: 'Harter Kernel-Abbruch (9), nur wenn ein Prozess völlig hängt', group: 2 },
            { text: 'Erste Wahl beim geordneten Stoppen einer Datenbank per PID', group: 1 },
          ],
          hints: ['Vordergrund = `SIGINT`, Standard/sauber = `SIGTERM`, Notfall = `SIGKILL`.'],
          explain: 'Sauberes Signal-Management schützt Daten vor Absturzschäden.',
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die vier System-Befehle aus Stufe 3.',
          text: 'Den Besitzer einer Datei änderst du mit {{1}}, ein `.tar.gz`-Archiv entpackst du mit `tar {{2}} archiv.tar.gz`, einen Prozess im Hintergrund startest du mit {{3}} am Ende, und verschlüsselte Server-Logins laufen über {{4}}.',
          gaps: [['chown'], ['-xzf'], ['&'], ['ssh']],
          distractors: ['chmod', '-czf'],
          hints: ['*change owner*, *extract-gzip-file*, kaufmännisches Und, Secure Shell.'],
          explain: '`chown`, `tar -xzf`, `&` und `ssh` gehören zu den Grundpfeilern der Linux-Administration.',
        },
        {
          type: 'terminal',
          prompt: 'Praxis-Check in `/home/learner/exam3`: Mache `run.sh` per `chmod +x` ausführbar, schütze `secret.key` per `chmod 600` und überprüfe die neuen Rechte mit `ls -l`.',
          cwd: '/home/learner/exam3',
          files: {
            'run.sh': '#!/bin/bash\necho "Run"\n',
            'secret.key': 'PRIVATE-KEY-DEMO\n',
          },
          checks: [
            { kind: 'commandRan', pattern: 'chmod', label: '`chmod` ausgeführt' },
            { kind: 'outputContains', text: '-rwx', label: '`run.sh` hat das Execute-Bit (`+x` / `755`)' },
            { kind: 'outputContains', text: '-rw-------', label: '`secret.key` ist mit `600` geschützt' },
          ],
          solution: 'chmod +x run.sh\nchmod 600 secret.key\nls -l',
          hints: ['Führe `chmod +x run.sh`, `chmod 600 secret.key` und anschließend `ls -l` aus.'],
          explain: 'Mit `chmod +x` (oder `755`) laufen Skripte, `chmod 600` schützt Schlüsseldateien, und `ls -l` verifiziert das Ergebnis sofort.',
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 3: Produktiv-Server härten, überwachen & sichern',
      brief: 'Du übernimmst einen frisch installierten Ubuntu-Server für eine Web-App unter `/var/www/merkora`. Entwickle eine praxisreife Admin-Checkliste mit konkreten Terminal-Befehlen für Rechte, Besitzer, Umgebungsvariablen, Prozesskontrolle, Backup-Archiv und SSH-Absicherung.',
      steps: [
        'Lege die passenden Besitz- und Dateirechte für `/var/www/merkora` (Besitzer `deploy:www-data`), das Startskript `start.sh` (`755`) und die Passwortdatei `.env` (`600`) fest – und begründe kurz, warum `777` tabu ist.',
        'Zeige, wie du unter Ubuntu per Paketmanager das Monitoring-Tool `htop` installierst und den benutzerdefinierten Ordner `/opt/merkora/bin` dauerhaft sicher zu `$PATH` hinzufügst.',
        'Beschreibe deine genaue Eskalationsleiter mit `ps`/`htop` und `kill`, falls ein Worker-Prozess (`PID 4821`) hängen bleibt.',
        'Formuliere den `tar`-Befehl für ein komprimiertes Backup `merkora_backup.tar.gz` sowie die zwei wichtigsten SSH-Sicherheitsregeln für den Fernzugriff.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Befehle für `sudo chown -R`, `chmod 755`, `chmod 600` + Begründung gegen `777`', points: 3 },
        { criterion: 'Korrekter `apt update` + `apt install` Ablauf und sicheres `export PATH="/opt/merkora/bin:$PATH"` in `~/.bashrc`', points: 2 },
        { criterion: 'Saubere Signal-Eskalation (`ps`/`htop` → `SIGTERM` / `kill 4821` → prüfen → notfalls `SIGKILL` / `kill -9 4821`)', points: 3 },
        { criterion: 'Korrekter `tar -czf`-Befehl (Archivname direkt nach `-f`) + SSH-Key-Prinzip (`chmod 600` für Private Key)', points: 2 },
      ],
      starter: '1. Besitzer & Rechte härten:\n...\n\n2. Paketmanager & $PATH:\n...\n\n3. Hängenden Prozess (PID 4821) stoppen:\n...\n\n4. Backup-Archiv & SSH-Sicherheit:\n...',
      solution:
        '1. Besitzer & Rechte: `sudo chown -R deploy:www-data /var/www/merkora`, `chmod 755 /var/www/merkora/start.sh` und `chmod 600 /var/www/merkora/.env`. `chmod 777` ist tabu, weil sonst jeder Systembenutzer Geheimnisse lesen und ausführbare Skripte manipulieren könnte.\n2. Paketmanager & `$PATH`: `sudo apt update && sudo apt install htop` aktualisiert erst die Paketliste und installiert dann geprüft `htop`. In `~/.bashrc` ergänzt man `export PATH="/opt/merkora/bin:$PATH"` (mit `:$PATH`, damit Standardbefehle wie `ls` erhalten bleiben).\n3. Prozess-Eskalation: Mit `ps aux | grep worker` oder `htop` PID `4821` verifizieren → zuerst höflich `kill 4821` (`SIGTERM`, 15) senden, damit offene Dateien/Transaktionen sauber abgeschlossen werden → kurz prüfen → erst bei komplettem Stillstand als letztes Mittel `kill -9 4821` (`SIGKILL`, 9).\n4. Backup & SSH: `tar -czf merkora_backup.tar.gz /var/www/merkora` (Archivname direkt hinter `-f`, entpacken via `tar -xzf`). Für SSH meldet man sich per `ssh deploy@host` mit Schlüsselpaar statt Passwort an: Nur der Public Key (`.pub`) kommt auf den Server, der Private Key bleibt lokal mit `chmod 600`.',
    },
  };

  return [s1, s2, s3];
}

