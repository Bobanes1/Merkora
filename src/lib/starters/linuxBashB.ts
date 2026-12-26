import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildLinuxBashStagesB(now: number): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask)
     ============================================================================ */

  const bashScriptFlowDiagram: Diagram = {
    type: 'flow',
    title: 'Vom Entwurf zum ausführbaren Bash-Skript',
    steps: [
      'Shebang (#!/usr/bin/env bash)',
      'Variablen & Quoting ("$var")',
      'Ausführbar machen (chmod +x)',
      'Starten im Ordner (./script.sh)',
    ],
  };

  const exitCodeDecisionDiagram: Diagram = {
    type: 'decision',
    title: 'Exit-Code ($?) steuert && und ||',
    question: 'Liefert Befehl A Exit-Code 0 (Erfolg)?',
    yes: '&& führt Befehl B aus (|| wird übersprungen)',
    no: '|| führt Fallback B aus (&& bricht ab)',
  };

  const networkDiagFlowDiagram: Diagram = {
    type: 'flow',
    title: 'Systematische Netzwerk-Diagnose (Bottom-Up)',
    steps: [
      'Erreichbarkeit prüfen (ping)',
      'Namensauflösung testen (dig / /etc/hosts)',
      'Offene Ports & Dienste (ss -tulpen)',
      'HTTP-Antwort prüfen (curl -i)',
    ],
  };

  const sshKeyAuthDiagram: Diagram = {
    type: 'flow',
    title: 'SSH-Public-Key-Authentifizierung (Challenge-Response)',
    steps: [
      'Client schickt Verbindungsanfrage (User + Key-ID)',
      'Server prüft ~/.ssh/authorized_keys (.pub)',
      'Server sendet zufällige Challenge',
      'Client signiert lokal mit Private Key (chmod 600)',
      'Server verifiziert Signatur → Sitzung offen',
    ],
  };

  const systemdServiceCycleDiagram: Diagram = {
    type: 'flow',
    title: 'Lebenszyklus eines systemd-Dienstes',
    steps: [
      'Unit-Datei (/etc/systemd/system/*.service)',
      'systemctl daemon-reload',
      'systemctl enable --now (Autostart + Start)',
      'systemctl status & journalctl -u prüfen',
    ],
  };

  const dockerLayersDiagram: Diagram = {
    type: 'flow',
    title: 'Vom Dockerfile zum laufenden Container',
    steps: [
      'Dockerfile (Bauanleitung)',
      'docker build → Read-Only Image',
      'docker run -p -v → Isolierter Container',
      'Volume speichert dauerhafte Daten',
    ],
  };

  const gitBranchMergeDiagram: Diagram = {
    type: 'flow',
    title: 'Sicherer Git-Feature-Workflow im Terminal',
    steps: [
      'git switch -c feat/name',
      'Ändern & prüfen (git status / git diff)',
      'git add & git commit -m "…"',
      'git merge / Pull Request & Konflikt lösen',
    ],
  };

  const incidentTriageDiagram: Diagram = {
    type: 'flow',
    title: '5-Schritte-Incident-Diagnose bei Serverausfall',
    steps: [
      'Symptom messen (curl / HTTP-Code)',
      'Prozesse & Dienst prüfen (ps / systemctl)',
      'Ports & Netz checken (ss / ping)',
      'Logs gezielt filtern (journalctl / grep)',
      'Fix anwenden, verifizieren & dokumentieren',
    ],
  };

  /* ============================================================================
     STUFE 4: BASH-SCRIPTING & AUTOMATISIERUNG
     ============================================================================ */

  const s4: Stage = {
    id: 'slnx-st4',
    name: 'Stufe 4: Bash-Scripting & Automatisierung',
    goal: 'Wiederverwendbare, fehlerresistente Bash-Skripte mit sauberem Quoting, Exit-Codes, Bedingungen, Schleifen, Funktionen, Strict Mode und Cron-Automatisierung schreiben.',
    sheet: `# Linux & Bash Stufe 4 – Spickzettel

- **Skript-Grundgerüst:** Erste Zeile ist der **Shebang** \`#!/usr/bin/env bash\`. Ausführbar machen mit \`chmod +x script.sh\`, starten mit \`./script.sh\`.
- **Variablen & Quoting (Lebensversicherung!):**
  - Zuweisung **ohne Leerzeichen** um \`=\`: \`NAME="Merkora"\` (NICHT \`NAME = "Merkora"\`).
  - **Doppelte Anführungszeichen** \`"$var"\` expandieren Variablen und schützen Leerzeichen vor Word-Splitting.
  - **Einfache Anführungszeichen** \`'$var'\` behandeln alles buchstäblich (keine Expansion).
  - **Command Substitution:** \`TODAY=$(date +%F)\` speichert die Ausgabe eines Befehls.
- **Exit-Codes & Bedingungen:**
  - \`$?\` enthält den Exit-Code des letzten Befehls: **\`0\` = Erfolg**, **\`1–255\` = Fehler**.
  - Kurzschluss-Operatoren: \`cmd1 && cmd2\` (führe \`cmd2\` nur bei Erfolg aus) und \`cmd1 || cmd2\` (Fallback bei Fehler).
  - Test-Syntax: \`if [[ -f "$FILE" ]]; then … elif [[ -d "$DIR" ]]; then … else … fi\`.
  - Wichtige Tests: \`-f\` (Datei), \`-d\` (Ordner), \`-e\` (existiert), \`-z\` (String leer), \`-n\` (String nicht leer), \`-eq\`/\`-gt\` (Zahlen), \`==\`/\`!=\` (Strings).
- **Schleifen, Argumente & Funktionen:**
  - Argumente: \`$1\`, \`$2\` (Positionsargumente), \`$#\` (Anzahl), \`"$@"\` (alle Argumente sauber getrennt).
  - \`for f in *.log; do echo "$f"; done\` · Zeilenweise sicher lesen: \`while IFS= read -r line; do … done < datei.txt\`.
  - Funktionen mit \`local\`-Variablen kapseln wiederverwendbare Schritte.
- **Strict Mode & Cron:**
  - Produktions-Header: \`set -euo pipefail\` (\`-e\` Abbruch bei Fehler, \`-u\` Fehler bei unbekannter Variable, \`-o pipefail\` Fehler in Pipes nicht verschlucken).
  - Debugging: \`bash -x script.sh\` (Trace) und \`shellcheck script.sh\` (statische Prüfung).
  - **Cron-Format (5 Felder):** \`Minute Stunde Tag Monat Wochentag Befehl\` — z. B. \`30 2 * * * /usr/local/bin/backup.sh\` (täglich 02:30 Uhr).`,
    lessons: [
      /* ---------- Lektion 13 ---------- */
      {
        id: 'slnx-l13',
        title: 'Dein erstes Shell-Skript: Shebang, chmod +x, Variablen & Quoting',
        goal: 'Ein lauffähiges Bash-Skript mit Shebang und Ausführungsrechten erstellen sowie Variablen, Command Substitution und den Unterschied zwischen "$var" und \'$var\' fehlerfrei anwenden.',
        set: makeSet('slnx-l13-set', now, {
          kind: 'software',
          topic: 'Shell-Skripte, Shebang, Variablen & Quoting',
          intro: 'Statt zehn Befehle jeden Morgen neu einzutippen, packst du sie in ein Skript – aber ein einziges vergessenes Anführungszeichen kann Dateien zerreißen.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Das wiederholbare Backup-Skript',
            role: 'Junior-Sysadmin im Entwicklerteam',
            setting: 'Jeden Abend sichert das Team Projektdateien manuell per Hand. Dabei passiert ständig ein Tippfehler bei Ordnernamen mit Leerzeichen.',
            goal: 'Ein sauberes, ausführbares Bash-Skript `backup.sh` mit Shebang, Variablen und sicherem Quoting bauen.',
          },
          glossary: [
            { term: 'Shebang (#!)', def: 'Die erste Zeile eines Skripts (z. B. `#!/usr/bin/env bash`), die dem Linux-Kernel sagt, welcher Interpreter die Datei ausführen soll.' },
            { term: 'Quoting ("..." vs. \'...\')', def: 'Anführungszeichen steuern, ob Bash Variablen auflöst (`"$var"`) oder wörtlich stehen lässt (`\'$var\'`), und verhindern ungewolltes Zerlegen an Leerzeichen.' },
            { term: 'Word-Splitting', def: 'Verhalten der Shell, ungeschützte Variablenwerte wie `Mein Bericht.txt` an Leerzeichen in mehrere separate Argumente aufzuteilen.' },
            { term: 'Command Substitution $(...)', def: 'Führt einen Befehl in einer Subshell aus und setzt dessen Standardausgabe direkt als Text ein, z. B. `TODAY=$(date +%F)`.' },
          ],
          commands: [
            { cmd: '#!/usr/bin/env bash', where: 'Zeile 1 im Skript', desc: 'Portabler Shebang – findet Bash automatisch über `$PATH`' },
            { cmd: 'chmod +x script.sh', where: 'Terminal', desc: 'Setzt das Execute-Bit, damit die Datei direkt startbar ist' },
            { cmd: './script.sh', where: 'Terminal', desc: 'Startet ein Skript explizit im aktuellen Verzeichnis' },
            { cmd: 'TODAY=$(date +%F)', where: 'Bash-Skript', desc: 'Speichert Befehlsausgabe in einer Variable (Command Substitution)' },
          ],
          hook: {
            title: 'Erst tippen: Was passiert ohne Anführungszeichen?',
            text: 'In deinem Skript steht `FILE="Projekt Plan.txt"` und darunter `rm $FILE` (ohne Anführungszeichen um `$FILE`). Was versucht Bash auszuführen?',
            analogy: 'Wie eine Bestellung ohne Kommas: „Kaffee Kuchen“ klingt nach zwei getrennten Artikeln statt nach einem Kaffeekuchen.',
            check: {
              type: 'choice',
              q: 'Was übergibt Bash beim ungeschützten Befehl `rm $FILE` (mit `FILE="Projekt Plan.txt"`) an `rm`?',
              options: [
                'Zwei getrennte Dateinamen: `Projekt` und `Plan.txt`',
                'Exakt eine Datei namens `Projekt Plan.txt`',
                'Gar nichts – Bash korrigiert fehlende Anführungszeichen automatisch',
              ],
              correct: 0,
              why: 'Ohne doppelte Anführungszeichen greift Word-Splitting: Bash teilt am Leerzeichen in zwei Argumente auf – extrem gefährlich bei `rm`!',
            },
          },
          figures: [
            {
              caption: 'Der vierstufige Standard-Ablauf für jedes neue Shell-Skript unter Linux.',
              diagram: bashScriptFlowDiagram,
            },
            {
              caption: 'Quoting-Regeln in Bash im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Doppelte vs. einfache Anführungszeichen',
                columns: [
                  {
                    title: 'Doppelte ("$var")',
                    items: [
                      'Löst $var und $(cmd) auf',
                      'Schützt Leerzeichen als ein Argument',
                      'Standard für fast alle Variablen!',
                      'Beispiel: "Hallo $USER" → Hallo learner',
                    ],
                  },
                  {
                    title: 'Einfache (\'$var\')',
                    items: [
                      'Keine Variablen-Auflösung',
                      'Jedes Zeichen zählt buchstäblich',
                      'Ideal für RegEx, Passwörter, fixe Texte',
                      'Beispiel: \'$USER\' → $USER',
                    ],
                  },
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Skript-Werkstatt: Rechte & Start prüfen',
              cwd: '/home/learner/scripts',
              files: {
                'hello.sh': '#!/usr/bin/env bash\nNAME="Merkora"\necho "Hallo $NAME"\n',
              },
              starter: 'ls -l hello.sh',
              ask: 'Schau dir zuerst die Rechte mit `ls -l hello.sh` an, mache die Datei mit `chmod +x hello.sh` ausführbar und kontrolliere das neue `-rwx`-Bit mit `ls -l hello.sh`.',
            },
          ],
          bites: [
            {
              title: 'Shebang, `chmod +x` und warum `./` nötig ist',
              text: 'Ein Bash-Skript ist zunächst nur eine normale Textdatei mit Befehlen. Damit Linux weiß, welches Programm die Datei lesen soll, steht in Zeile 1 der **Shebang**: `#!/usr/bin/env bash` (portabler als ein festes `#!/bin/bash`, weil `env` Bash über `$PATH` sucht). Danach gibst du der Datei mit `chmod +x backup.sh` das **Ausführungsrecht (Execute-Bit)** und startest sie mit `./backup.sh`. Das vorangestellte `./` ist eine Sicherheitsmaßnahme: Linux sucht Befehle aus Sicherheitsgründen standardmäßig *nicht* im aktuellen Ordner, sondern nur in `$PATH`.',
              analogy: 'Der Shebang ist wie das Etikett „Mit Schlüssel B öffnen“ auf einer Tür, `chmod +x` entriegelt das Schloss, und `./` zeigt genau auf die Tür vor dir.',
              takeaway: 'Jedes eigene Skript folgt dem Dreiklang: `#!/usr/bin/env bash` → `chmod +x datei.sh` → `./datei.sh`.',
              pitfall: 'Wer ein Skript unter Windows mit CRLF-Zeilenenden (`\\r\\n`) speichert, bekommt unter Linux rätselhafte Fehler wie `env: bash\\r: No such file or directory` – immer LF (`\\n`) nutzen!',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Warum musst du ein eigenes Skript im aktuellen Ordner mit `./backup.sh` statt einfach `backup.sh` starten?',
                options: [
                  'Weil der aktuelle Ordner `.` aus Sicherheitsgründen nicht im Standard-`$PATH` liegt',
                  'Weil `./` automatisch das Execute-Bit für alle Benutzer setzt',
                  'Weil Bash nur Dateien ausführt, deren Name mit einem Punkt beginnt',
                ],
                correct: 0,
                why: 'Die Shell durchsucht nur Verzeichnisse in `$PATH`. Mit `./` gibst du explizit den Pfad im aktuellen Verzeichnis an.',
              },
            },
            {
              title: 'Variablen ohne Leerzeichen & Command Substitution',
              text: 'In Bash weist du Variablen **streng ohne Leerzeichen** rund um das Gleichheitszeichen zu: `APP="merkora"` und `PORT=8080`. Schreibst du stattdessen `APP = "merkora"`, hält Bash `APP` für einen Programmnamen mit dem Argument `=`! Zum Auslesen setzt du ein `$` davor — oder geschweifte Klammern `${APP}_backup`, wenn direkt danach Text folgt. Willst du die *Ausgabe eines Befehls* speichern, nutzt du **Command Substitution** mit `$(...)`, zum Beispiel `TODAY=$(date +%F)` (liefert z. B. `2026-04-15`).',
              analogy: 'Ohne Klammern liest Bash `$APP_backup` als eine einzige, leere Variable namens `APP_backup`; `${APP}_backup` zieht eine klare Grenze um den Variablennamen.',
              takeaway: 'Zuweisen ohne Leerzeichen (`VAR="wert"`), auslesen mit `"$VAR"` oder `"${VAR}_suffix"`, Befehlsausgaben mit `$(befehl)`.',
              pitfall: 'Alte Backticks `` `date` `` funktionieren zwar noch, lassen sich aber schlecht verschachteln und sehen wie Apostrophe aus — nutze heute immer `$(...)`.',
              check: {
                type: 'gap',
                prompt: 'Um den Namen einer Variable klar von direkt folgendem Text abzugrenzen, schreibst du `"${APP}_log.txt"`. Bei der Zuweisung `APP___"merkora"` dürfen keine Leerzeichen stehen.',
                answer: ['='],
                options: ['=', ' = ', ':='],
                why: 'In Bash darf bei einer Variablenzuweisung weder links noch rechts neben `=` ein Leerzeichen stehen.',
              },
            },
            {
              title: 'Die goldene Quoting-Regel: `"$var"` vs. `\'$var\'`',
              text: 'Fast jeder schmerzhafte Bash-Bug entsteht durch fehlendes oder falsches **Quoting**: **Doppelte Anführungszeichen (`"$var"`)** lösen Variablen (`$var`) und `$(...)` auf, halten den gesamten Wert aber trotz Leerzeichen sicher als *ein* Argument zusammen. **Einfache Anführungszeichen (`\'$var\'`)** schalten jede Auswertung komplett ab — jedes Zeichen wird 1:1 wörtlich übernommen (ideal für Passwörter mit `$`, RegEx-Muster oder statische Texte). **Ungeschützte Variablen (`$var`)** unterliegen dagegen **Word-Splitting** und Globbing (`*`) und sind eine häufige Fehlerquelle.',
              analogy: 'Doppelte Anführungszeichen sind ein durchsichtiger Koffer (Inhalt wird ausgewertet, bleibt aber sicher zusammen); einfache Anführungszeichen sind eine versiegelte Metallbox (nichts darin wird angefasst).',
              takeaway: 'Merksatz für 99 % aller Fälle: Variablen beim Auslesen immer doppelt quoten (`"$var"`), wörtliche Texte einfach quoten (`\'$var\'`).',
              contrast: {
                myth: 'Doppelte und einfache Anführungszeichen sind in Bash austauschbar, genau wie in Python oder JavaScript.',
                reality: 'In Bash sind sie grundverschieden: `"$USER"` wird zum Benutzernamen erweitert, `\'$USER\'` bleibt buchstäblich der 5-Zeichen-Text `$USER`.',
                why: 'Dieser Unterschied entscheidet ständig darüber, ob Skripte Werte einsetzen oder wörtliche Platzhalter weiterreichen.',
              },
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Der Befehl `echo \'$HOME\'` in einfachen Anführungszeichen gibt buchstäblich `$HOME` aus statt des Pfads `/home/learner`.',
                answer: true,
                why: 'Einfache Anführungszeichen verhindern jede Variablen-Expansion in Bash — `$HOME` wird nicht aufgelöst.',
              },
            },
          ],
          example: {
            problem: 'Schreibe ein sauberes Mini-Skript `backup-info.sh`, das einen Ordnernamen mit Leerzeichen und das Tagesdatum fehlerfrei ausgibt.',
            code: '#!/usr/bin/env bash\nTARGET_DIR="Meine Projekte"\nTODAY=$(date +%F)\necho "Sichere \'$TARGET_DIR\' am $TODAY"\necho "Ordner: ${TARGET_DIR}_$TODAY"',
            steps: [
              'Zeile 1 setzt den portablen Shebang `#!/usr/bin/env bash`.',
              'Zeile 2 weist `TARGET_DIR="Meine Projekte"` ohne Leerzeichen um `=` zu und schützt das Leerzeichen im Wert.',
              'Zeile 3 speichert die Ausgabe von `date +%F` per Command Substitution `$(...)` in `TODAY`.',
              'Zeile 4–5 nutzen doppelte Anführungszeichen (`"$TARGET_DIR"`, `${TARGET_DIR}_$TODAY`), damit beide Variablen aufgelöst werden und `${TARGET_DIR}` sauber vor `_` endet.',
            ],
            answer: 'Ausgabe z. B.: `Sichere \'Meine Projekte\' am 2026-04-15` und `Ordner: Meine Projekte_2026-04-15`.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum stehen in Zeile 5 geschweifte Klammern um `${TARGET_DIR}_$TODAY`?',
              options: [
                'Weil Bash sonst nach einer unbekannten Variable namens `TARGET_DIR_` suchen würde',
                'Weil geschweifte Klammern die Variable in Großbuchstaben umwandeln',
                'Weil `TODAY` sonst nicht erweitert wird',
              ],
              correct: 0,
              explain: 'Der Unterstrich `_` ist ein gültiges Zeichen in Variablennamen — erst `${TARGET_DIR}` begrenzt den Namen sauber.',
            },
            whatIf: {
              question: 'Was würde Zeile 4 ausgeben, wenn du außen einfache Anführungszeichen `\'...\'` statt doppelter `"..."` verwendet hättest?',
              answer: 'Dann würde Bash keine einzige Variable auflösen und wörtlich `Sichere $TARGET_DIR am $TODAY` ausgeben.',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 0,
              level: 1,
              prompt: 'Seziere dieses Bash-Skript: Markiere **Shebang**, **Variablen-Zuweisung**, **Command Substitution** und **wörtliches Quoting (Single Quotes)**.',
              sourceTitle: 'deploy-banner.sh',
              markup:
                '[[#!/usr/bin/env bash|shebang]]\n[[SERVICE="merkora-api"|assign]]\nSTAMP=[[$(date +%F)|cmdsub]]\necho "Starte $SERVICE am $STAMP"\necho [[Kosten: $0 pro Lauf|literal]]',
              tags: [
                { id: 'shebang', label: 'Shebang', color: '#0284c7' },
                { id: 'assign', label: 'Variablen-Zuweisung', color: '#059669' },
                { id: 'cmdsub', label: 'Command Substitution', color: '#d97706' },
                { id: 'literal', label: 'Wörtlicher Text (Single Quotes nötig)', color: '#7c3aed' },
              ],
              hints: [
                'Zeile 1 nennt den Interpreter; `=` ohne Leerzeichen weist zu.',
                '`$(...)` führt einen Befehl aus; beim Preis `$0` muss verhindert werden, dass Bash `$0` als Skriptnamen auflöst.',
              ],
              explain: 'Shebang, Zuweisung, `$(...)` und bewusstes Quoting sind die vier Grundbausteine jedes lesbaren Bash-Skripts.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Dieses kurze Backup-Skript bricht sofort mit einer Fehlermeldung ab. Finde die fehlerhafte Zeile und wähle den richtigen Fix!',
              steps: [
                '#!/usr/bin/env bash',
                'BACKUP_DIR = "/var/backups/app"',
                'TODAY=$(date +%F)',
                'echo "Ziel: $BACKUP_DIR/$TODAY"',
              ],
              errorIndex: 1,
              fixes: [
                'Leerzeichen rund um `=` entfernen: `BACKUP_DIR="/var/backups/app"`',
                'Das `$` vor `BACKUP_DIR` in Zeile 2 ergänzen',
                'Doppelte Anführungszeichen in Zeile 4 durch einfache ersetzen',
              ],
              correctFix: 0,
              hints: ['Wie reagiert Bash auf Leerzeichen links und rechts von `=`?'],
              explain: 'Mit Leerzeichen versucht Bash einen Befehl namens `BACKUP_DIR` auszuführen. Korrekt ist `BACKUP_DIR="/var/backups/app"`.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Was gibt `echo` aus, wenn `USER="anna"` gesetzt ist? Ordne jeden Ausdruck dem richtigen Ergebnis zu.',
              groups: ['Gibt „anna“ aufgelöst aus', 'Gibt wörtlich „$USER“ aus', 'Führt Befehl aus (Substitution)'],
              items: [
                { text: 'echo "$USER"', group: 0 },
                { text: 'echo \'$USER\'', group: 1 },
                { text: 'echo "Hallo ${USER}!"', group: 0 },
                { text: 'echo \'Hallo $USER\'', group: 1 },
                { text: 'echo "$(whoami)"', group: 2 },
              ],
              hints: ['Doppelte Anführungszeichen lösen `$` und `$(...)` auf; einfache schützen alles buchstäblich.'],
              explain: 'Nur doppelte Anführungszeichen expandieren `$USER` und `$(...)`; einfache Anführungszeichen geben den Rohtext aus.',
            },
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Bringe die Schritte vom Anlegen bis zum ersten Start deines Shell-Skripts in die richtige Reihenfolge.',
              items: [
                'Datei `backup.sh` mit Shebang `#!/usr/bin/env bash` anlegen',
                'Variablen sauber mit `"$var"` im Skript verwenden und speichern',
                'Ausführungsrecht mit `chmod +x backup.sh` vergeben',
                'Skript gezielt mit `./backup.sh` ausführen',
              ],
              hints: ['Zuerst schreiben, dann Rechte vergeben, am Ende starten.'],
              explain: 'Ohne Shebang und `chmod +x` lässt sich `./backup.sh` nicht direkt als Programm starten.',
            },
            {
              type: 'terminal',
              afterBite: 2,
              level: 3,
              prompt: 'Mission: In `/home/learner/scripts` liegt das fertige Skript `backup.sh`, aber das Execute-Bit fehlt noch. Mache `backup.sh` mit `chmod +x` ausführbar und bestätige die neuen Rechte mit `ls -l backup.sh`.',
              cwd: '/home/learner/scripts',
              files: {
                'backup.sh': '#!/usr/bin/env bash\nNAME="Merkora"\necho "Backup gestartet: $NAME"\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'chmod.*backup\\.sh', label: 'chmod auf backup.sh ausgeführt' },
                { kind: 'outputContains', text: '-rwx', label: 'Execute-Bit (-rwx…) per ls -l bestätigt' },
              ],
              solution: 'chmod +x backup.sh && ls -l backup.sh',
              hints: ['Führe `chmod +x backup.sh` aus und prüfe das Ergebnis danach mit `ls -l backup.sh`.'],
              explain: '`chmod +x backup.sh` setzt das Execute-Bit für den Besitzer, und `ls -l backup.sh` zeigt sofort `-rwx…`.',
            },
          ],
        }),
      },

      /* ---------- Lektion 14 ---------- */
      {
        id: 'slnx-l14',
        title: 'Exit-Codes ($?), Bedingungen (if [[ ... ]]), Dateitests & && / ||',
        goal: 'Exit-Codes systematisch auswerten, Entscheidungen mit `if [[ ... ]]` und Dateitests (`-f`, `-d`, `-z`) sicher formulieren und Befehle mit `&&` / `||` robust verketten.',
        set: makeSet('slnx-l14-set', now, {
          kind: 'software',
          topic: 'Exit-Codes, if [[ ... ]], Dateitests & && / ||',
          intro: 'Ein kluges Skript läuft nicht blind weiter, wenn eine Datei fehlt – es prüft Exit-Codes und trifft verlässliche Entscheidungen.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Sicherer Deploy-Gatekeeper',
            role: 'Release-Engineer',
            setting: 'Ein Deployment-Skript hat gestern eine kaputte Konfiguration überschrieben, weil es nicht geprüft hat, ob die Quell-Datei überhaupt existiert.',
            goal: 'Exit-Codes (`$?`), `if [[ ... ]]`-Bedingungen, Dateitests und `&&`/`||`-Ketten so kombinieren, dass Fehler sofort abgefangen werden.',
          },
          glossary: [
            { term: 'Exit-Code ($?)', def: 'Eine Ganzzahl (0–255), die jeder Linux-Befehl beim Beenden zurückgibt: `0` bedeutet Erfolg, jeder Wert ungleich `0` signalisiert einen Fehler.' },
            { term: '[[ ... ]] (Extended Test)', def: 'Modernes Bash-Schlüsselwort für Bedingungen – deutlich sicherer als `[ ... ]`, da kein unerwünschtes Word-Splitting passiert und `&&`/`||` innen funktionieren.' },
            { term: 'Dateitest (-f, -d, -e)', def: 'Operatoren zum Prüfen von Pfaden: `-f` = reguläre Datei, `-d` = Verzeichnis, `-e` = existiert überhaupt, `-r`/`-x` = lesbar/ausführbar.' },
            { term: 'Kurzschluss (&& / ||)', def: '`A && B` startet `B` nur bei Exit-Code 0 von `A`; `A || B` startet `B` nur bei Fehler (Exit-Code ≠ 0) von `A`.' },
          ],
          commands: [
            { cmd: 'echo $?', where: 'Direkt nach einem Befehl', desc: 'Zeigt den Exit-Code des unmittelbar vorherigen Befehls (`0` = OK)' },
            { cmd: 'if [[ -f "$FILE" ]]; then … fi', where: 'Bash-Skript', desc: 'Prüft, ob `$FILE` als reguläre Datei existiert' },
            { cmd: 'mkdir build && cp app.conf build/', where: 'Terminal / Skript', desc: 'Kopiert nur dann, wenn `mkdir` erfolgreich war' },
            { cmd: 'grep -q "OK" status.txt || exit 1', where: 'Bash-Skript', desc: 'Bricht mit Fehlercode 1 ab, falls „OK“ nicht gefunden wurde' },
          ],
          hook: {
            title: 'Erst tippen: Was bedeutet Exit-Code `0` in Linux?',
            text: 'In Python oder JavaScript gilt `0` als „falsch“ (`false`). Du führst unter Linux `ls /etc/hosts` aus und fragst danach `echo $?` ab. Welche Zahl erscheint bei Erfolg?',
            analogy: 'Wie „0 Fehler auf dem Prüfbericht“: Null bedeutet alles bestanden; jede Zahl ab 1 zählt eine Fehlerart auf.',
            check: {
              type: 'choice',
              q: 'Welchen Exit-Code liefert ein erfolgreich abgeschlossener Befehl in Linux/Bash?',
              options: ['0 (Erfolg — null Fehler)', '1 (True)', '200 (OK)'],
              correct: 0,
              why: 'In Unix/Linux heißt `0` immer Erfolg; es gibt nur eine Art von Erfolg, aber 255 mögliche Fehlercodes (`1`–`255`).',
            },
          },
          figures: [
            {
              caption: 'Entscheidungsbaum: So steuert der Exit-Code die Operatoren `&&` und `||`.',
              diagram: exitCodeDecisionDiagram,
            },
            {
              caption: 'Die wichtigsten Test-Operatoren in `[[ ... ]]` für Dateien, Strings und Zahlen.',
              diagram: {
                type: 'table',
                title: 'Test-Operatoren in Bash [[ ... ]]',
                headers: ['Kategorie', 'Operator', 'Bedeutung'],
                rows: [
                  ['Datei', '-f "$p" / -d "$p"', 'Reguläre Datei / Verzeichnis existiert'],
                  ['Datei', '-e "$p" / -x "$p"', 'Pfad existiert / Datei ist ausführbar'],
                  ['Text', '-z "$s" / -n "$s"', 'String ist leer / nicht leer'],
                  ['Text', '"$a" == "$b"', 'Strings sind gleich (mit Leerzeichen um ==!)'],
                  ['Zahl', '$a -eq $b / -gt / -lt', 'Numerisch gleich / größer / kleiner'],
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Exit-Code & &&-Kette testen',
              cwd: '/home/learner/deploy',
              files: { 'app.conf': 'PORT=8080\nENV=prod\n' },
              starter: 'ls app.conf && cat app.conf',
              ask: 'Probiere aus: `ls fehlt.txt && cat app.conf` bricht ab, sobald `ls` fehlschlägt. Mit `ls app.conf && cat app.conf` laufen beide Schritte durch!',
            },
          ],
          bites: [
            {
              title: 'Exit-Codes (`$?`): Die geheime Rückmeldung jedes Befehls',
              text: 'Jedes Programm unter Linux meldet beim Beenden heimlich eine Zahl zwischen `0` und `255` an die Shell zurück — den **Exit-Code**, abrufbar über `$?`. **Merke dir die wichtigste Umkehrung gegenüber normalen Programmiersprachen:** `0` bedeutet **Erfolg**, alles andere (`1` allgemeiner Fehler, `2` falsche Option, `127` Befehl nicht gefunden) bedeutet **Fehler**. Auch deine eigenen Skripte sollten bei Fehlern explizit `exit 1` (und am Ende `exit 0`) zurückgeben, damit andere Skripte oder CI-Pipelines den Fehlschlag bemerken.',
              analogy: 'Wie das Prüfsiegel beim TÜV: „0 Mängel“ heißt bestanden; jede andere Zahl ist ein konkreter Fehlercode.',
              takeaway: '`0` = Erfolg, `1–255` = Fehler. `$?` gilt immer nur für den *allerletzten* Befehl — lies es sofort aus!',
              pitfall: 'Wer erst `echo "Prüfe…"` schreibt und *danach* `$?` abfragt, bekommt immer `0` — nämlich den Exit-Code von `echo` selbst!',
              check: {
                type: 'tf',
                statement: 'Wenn du nach einem fehlgeschlagenen Befehl zuerst `echo "Fertig"` ausführst und dann `$?` abfragst, enthält `$?` immer noch den Fehlercode des ersten Befehls.',
                answer: false,
                why: 'Falsch! `$?` wird nach *jedem* einzelnen Befehl überschrieben — `echo` überschreibt es sofort mit `0`.',
              },
            },
            {
              title: 'Bedingungen mit `if [[ ... ]]` und Dateitests (`-f`, `-d`, `-z`)',
              text: 'In Bash prüft `if` eigentlich *immer* den Exit-Code des Befehls nach `if`. Für Vergleiche und Dateitests nutzt man in modernem Bash **`[[ ... ]]`** (mit **Leerzeichen** nach `[[` und vor `]]`!): `if [[ -f "$CONFIG" ]]; then … elif [[ -d "$CONFIG" ]]; then … else … fi`. Typische Dateitests sind `-f` (reguläre Datei), `-d` (Verzeichnis), `-e` (existiert) und `-s` (Datei nicht leer). Für Strings prüfst du `-z "$VAR"` (leer) oder `"$ENV" == "prod"`, für Zahlen dagegen `-eq`, `-ne`, `-gt`, `-lt` (weil `<` und `>` sonst alphabetisch vergleichen!).',
              analogy: 'Denk an die Endmarken: `if` schließt rückwärts geschrieben mit `fi` — so erkennt Bash eindeutig, wo der Block endet.',
              takeaway: 'Nutze `[[ ... ]]` mit Leerzeichen innen, `-f`/`-d` für Dateien/Ordner, `-z` für leere Strings und `-eq`/`-gt` für Zahlen.',
              pitfall: 'Schreibst du `if [[$a==$b]]` ohne Leerzeichen um `[[`, `==` und `]]`, gibt Bash einen Syntaxfehler aus — Leerzeichen sind hier Pflicht!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Mit welchem Operator prüfst du in `[[ ... ]]`, ob der Pfad `$TARGET` ein vorhandenes **Verzeichnis** ist?',
                options: ['-d "$TARGET"', '-f "$TARGET"', '-z "$TARGET"'],
                correct: 0,
                why: '`-d` steht für *directory* (Verzeichnis), `-f` für *file* (reguläre Datei) und `-z` prüft auf einen leeren String.',
              },
            },
            {
              title: 'Kurzschluss-Logik: `&&` (Und-dann) vs. `||` (Sonst-Fallback)',
              text: 'Statt für jede Kleinigkeit ein fünfzeiliges `if … fi` zu schreiben, verkettest du Befehle mit Kurzschluss-Operatoren: **`A && B`** führt `B` *nur* aus, wenn `A` mit Exit-Code `0` erfolgreich war (z. B. `mkdir -p dist && cp app.js dist/`). **`A || B`** führt `B` *nur* aus, wenn `A` fehlgeschlagen ist (z. B. `[[ -f config.env ]] || { echo "config.env fehlt!" >&2; exit 1; }`). Beachte auch `>&2`: Fehlermeldungen gehören auf `stderr`, nicht auf `stdout`!',
              analogy: '`&&` ist wie „Erst Tür aufschließen, *und nur dann* eintreten“; `||` ist „Nimm den Haupteingang, *oder sonst* den Notausgang“.',
              takeaway: '`A && B` = bei Erfolg weiter; `A || B` = bei Fehler Fallback (oft `exit 1`).',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'gap',
                prompt: 'In `mkdir -p dist ___ cp app.js dist/` sorgt der Operator dafür, dass `cp` nur startet, wenn `mkdir` erfolgreich war (Exit-Code 0).',
                answer: ['&&'],
                options: ['&&', '||', ';'],
                why: '`;` würde `cp` immer ausführen (auch nach Fehler); `&&` prüft auf Exit-Code 0.',
              },
            },
          ],
          example: {
            problem: 'Schreibe eine Vorprüfung für ein Deployment: Prüfe, ob `app.conf` als reguläre Datei existiert und die Variable `ENV` nicht leer ist; brich sonst mit Exit-Code 1 ab.',
            code: '#!/usr/bin/env bash\nCONFIG="app.conf"\nENV="${1:-}"\n\nif [[ ! -f "$CONFIG" ]]; then\n  echo "Fehler: $CONFIG fehlt!" >&2\n  exit 1\nfi\n\nif [[ -z "$ENV" ]]; then\n  echo "Verwendung: $0 <dev|prod>" >&2\n  exit 1\nfi\necho "Konfiguration bereit für: $ENV"',
            steps: [
              '`[[ ! -f "$CONFIG" ]]` negiert den Dateitest `-f`: Trifft zu, wenn `app.conf` nicht als reguläre Datei vorhanden ist.',
              'Die Fehlermeldung wird mit `>&2` auf `stderr` geschrieben, und `exit 1` meldet dem Aufrufer sauber einen Fehler.',
              '`[[ -z "$ENV" ]]` erkennt einen leeren String (wenn kein Argument übergeben wurde).',
              'Nur wenn beide Prüfungen bestanden sind, erreicht das Skript die letzte Zeile und endet mit Exit-Code `0`.',
            ],
            answer: 'Das Skript bricht früh und sauber (Guard Clauses) mit klaren Meldungen auf `stderr` und Exit-Code `1` ab.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum schreibt das Skript die Fehlermeldung mit `>&2` auf `stderr`?',
              options: [
                'Damit Fehler getrennt von normalen Nutzdaten bleiben und nicht versehentlich in Ergebnis-Dateien oder Pipes landen',
                'Damit der Exit-Code automatisch 2 wird',
                'Weil `echo` ohne `>&2` im `if`-Block nicht funktioniert',
              ],
              correct: 0,
              explain: 'Saubere Unix-Tools trennen Daten (`stdout`, Kanal 1) von Diagnosen/Fehlern (`stderr`, Kanal 2).',
            },
            whatIf: {
              question: 'Was passiert, wenn jemand ein *Verzeichnis* namens `app.conf` angelegt hat?',
              answer: '`-f` prüft streng auf eine reguläre Datei, nicht auf Ordner — `[[ ! -f "$CONFIG" ]]` schlägt also richtig Alarm und verhindert Folgefehler!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jeden Test-Ausdruck in `[[ ... ]]` seiner genauen Bedeutung zu.',
              groups: ['Datei- / Ordner-Test', 'String-Test', 'Zahlen-Vergleich'],
              items: [
                { text: '[[ -f "$LOG" ]]', group: 0 },
                { text: '[[ -d "/var/backups" ]]', group: 0 },
                { text: '[[ -z "$TOKEN" ]]', group: 1 },
                { text: '[[ "$MODE" == "prod" ]]', group: 1 },
                { text: '[[ $COUNT -gt 10 ]]', group: 2 },
                { text: '[[ $CODE -eq 0 ]]', group: 2 },
              ],
              hints: ['`-f`/`-d` = Dateisystem, `-z`/`==` = Text, `-eq`/`-gt` = Zahlen.'],
              explain: 'In Bash haben Datei-, Text- und Zahlenvergleiche eigene Operatoren — Verwechslungen wie `>` statt `-gt` vergleichen sonst alphabetisch!',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Dieses Skript soll prüfen, ob die Fehlermenge `ERRORS=12` größer als `5` ist — aber das Ergebnis ist falsch! Welche Zeile ist der Bug?',
              steps: [
                '#!/usr/bin/env bash',
                'ERRORS=12',
                'if [[ "$ERRORS" > "5" ]]; then',
                '  echo "Alarm: zu viele Fehler"',
                'fi',
              ],
              errorIndex: 2,
              fixes: [
                'Numerischen Operator `-gt` nutzen: `if [[ $ERRORS -gt 5 ]]; then`',
                '`ERRORS=12` in Anführungszeichen setzen',
                'Am Ende `done` statt `fi` schreiben',
              ],
              correctFix: 0,
              hints: ['Wie vergleicht `>` zwei Strings „12“ und „5“ im Lexikon? „1“ kommt vor „5“!'],
              explain: '`>` vergleicht lexikographisch („12“ < „5“, weil „1“ vor „5“ steht). Für Zahlen immer `-gt`, `-lt`, `-eq`, `-ge`, `-le` nutzen!',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Vervollständige den sicheren Deployment-Einzeiler mit Exit-Code und Kurzschluss-Operatoren.',
              text: 'Ein Befehl war erfolgreich, wenn `$?` gleich {{1}} ist. Mit `mkdir -p dist {{2}} cp app.js dist/` wird nur bei Erfolg kopiert, und mit `test -f app.js {{3}} exit 1` bricht das Skript ab, falls `app.js` fehlt.',
              gaps: [['0'], ['&&'], ['||']],
              distractors: ['1', ';', '|'],
              hints: ['Erfolg = 0, „und nur dann“ = `&&`, „oder sonst“ = `||`.'],
              explain: '`0` signalisiert Erfolg; `&&` reagiert auf Erfolg, `||` auf Misserfolg.',
            },
            {
              type: 'multi',
              afterBite: 0,
              level: 2,
              prompt: 'Welche Aussagen zu Exit-Codes und `if [[ ... ]]` in Bash sind richtig?',
              options: [
                'Der Befehl `exit 1` beendet ein Skript sofort und meldet dem Aufrufer einen Fehler',
                'In `if [[ -f "$FILE" ]]` müssen innerhalb der eckigen Klammern Leerzeichen stehen',
                'Nach `A ; B` wird Befehl `B` nur ausgeführt, wenn `A` erfolgreich war',
                'Mit `[[ -e "$PFAD" ]]` prüfst du, ob ein Pfad existiert (egal ob Datei oder Ordner)',
              ],
              correct: [0, 1, 3],
              hints: ['Was macht das Semikolon `;` im Gegensatz zu `&&`?'],
              explain: '`;` führt `B` immer aus — unabhängig vom Exit-Code von `A`. Nur `&&` prüft auf Erfolg.',
            },
            {
              type: 'terminal',
              afterBite: 2,
              level: 3,
              prompt: 'Mission: Du bist in `/home/learner/deploy`. Erstelle den Ordner `release`, kopiere `app.conf` per `&&` hinein und gib den Inhalt der Kopie mit `cat release/app.conf` aus.',
              cwd: '/home/learner/deploy',
              files: { 'app.conf': 'PORT=8080\nENV=prod\n' },
              checks: [
                { kind: 'dirExists', path: 'release', label: 'Ordner release erstellt' },
                { kind: 'fileContains', path: 'release/app.conf', text: 'PORT=8080', label: 'app.conf in release/ kopiert' },
                { kind: 'outputContains', text: 'ENV=prod', label: 'Kopierte Datei per cat geprüft' },
              ],
              solution: 'mkdir release && cp app.conf release/app.conf && cat release/app.conf',
              hints: ['Verkette die drei Befehle mit `&&`: `mkdir release && cp app.conf release/app.conf && cat release/app.conf`.'],
              explain: 'Jeder Schritt startet nur, wenn der vorherige mit Exit-Code `0` erfolgreich abgeschlossen wurde.',
            },
          ],
        }),
      },

      /* ---------- Lektion 15 ---------- */
      {
        id: 'slnx-l15',
        title: 'Schleifen (for, while read), Argumente ($1, $@, $#) & Funktionen',
        goal: 'Dateien und Textzeilen sicher in Schleifen verarbeiten, Skript-Argumente korrekt entgegennehmen und komplexe Logik in Funktionen mit `local`-Variablen strukturieren.',
        set: makeSet('slnx-l15-set', now, {
          kind: 'software',
          topic: 'Schleifen, Skript-Argumente & Funktionen in Bash',
          intro: 'Sobald du 50 Log-Dateien oder 200 Servernamen verarbeiten willst, werden Schleifen, Argumente und saubere Funktionen dein größter Zeitsparer.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Batch-Verarbeitung für 40 Kunden-Logs',
            role: 'Automation-Developer',
            setting: 'Dein Team erhält jede Nacht eine Liste von Log-Dateien als Argumente und muss aus jeder Datei Fehler zählen und zusammenfassen.',
            goal: 'Ein modulares Skript entwerfen, das beliebig viele Argumente (`"$@"`) sicher per Schleife und Hilfsfunktion abarbeitet.',
          },
          glossary: [
            { term: 'Positionsargumente ($1, $@, $#)', def: '`$1` ist das erste übergebene Argument, `$#` die Gesamtanzahl, und `"$@"` liefert alle Argumente einzeln sauber gequotet.' },
            { term: 'while IFS= read -r line', def: 'Das Standard-Idiom in Bash, um eine Datei zeilenweise zu lesen, ohne führende Leerzeichen zu löschen (`IFS=`) oder Backslashes zu verschlucken (`-r`).' },
            { term: 'local-Variable', def: 'Beschränkt eine Variable in einer Bash-Funktion auf genau diese Funktion, damit sie keine gleichnamige globale Variable im Hauptskript überschreibt.' },
            { term: 'Globbing (*.log)', def: 'Dateinamen-Muster, das die Shell direkt auflöst – sicherer als `for f in $(ls *.log)`.' },
          ],
          commands: [
            { cmd: 'for f in *.log; do … done', where: 'Bash-Skript', desc: 'Iteriert direkt über passende Dateien (auch mit Leerzeichen!)' },
            { cmd: 'while IFS= read -r line; do … done < file', where: 'Bash-Skript', desc: 'Liest eine Datei zeilenweise, verlustfrei und ohne Word-Splitting' },
            { cmd: 'echo "$#" / for arg in "$@"; do', where: 'Bash-Skript', desc: 'Zählt Argumente und durchläuft alle Argumente sauber getrennt' },
            { cmd: 'my_fn() { local x="$1"; … }', where: 'Bash-Skript', desc: 'Definiert eine Funktion mit lokaler Variable und eigenem `$1`' },
          ],
          hook: {
            title: 'Erst tippen: Warum ist `for f in $(ls *.log)` eine berüchtigte Falle?',
            text: 'In deinem Ordner liegt die Datei `server error.log` (mit Leerzeichen!). Du schreibst `for f in $(ls *.log); do wc -l "$f"; done`. Was passiert?',
            analogy: 'Wie eine Gästeliste, bei der Vor- und Nachname auseinandergerissen werden, sodass plötzlich zwei Unbekannte eingeladen sind.',
            check: {
              type: 'choice',
              q: 'Wie reagiert `for f in $(ls *.log)` auf den Dateinamen `server error.log`?',
              options: [
                'Es zerreißt den Namen in zwei Durchläufe (`server` und `error.log`), die beide nicht existieren',
                'Es ist schneller und sicherer als `for f in *.log`',
                'Es überspringt Dateien mit Leerzeichen automatisch',
              ],
              correct: 0,
              why: 'Die Ausgabe von `$(ls ...)` unterliegt Word-Splitting! `for f in *.log` dagegen arbeitet direkt auf Dateinamen und bleibt auch bei Leerzeichen heil.',
            },
          },
          figures: [
            {
              caption: 'Spezialvariablen für Skript- und Funktionsargumente im Überblick.',
              diagram: {
                type: 'table',
                title: 'Argument-Variablen in Bash',
                headers: ['Variable', 'Bedeutung', 'Beispiel bei ./run.sh "a b" c'],
                rows: [
                  ['$0', 'Name / Pfad des Skripts', './run.sh'],
                  ['$1, $2', '1. bzw. 2. Argument', 'a b  bzw.  c'],
                  ['$#', 'Anzahl der Argumente', '2'],
                  ['"$@"', 'Alle Argumente getrennt', '"a b" und "c" (2 Elemente!)'],
                  ['"$*"', 'Alle Argumente als 1 String', '"a b c" (nur 1 Element!)'],
                ],
              },
            },
            {
              caption: 'Wahl der passenden Schleife für deinen Anwendungsfall.',
              diagram: {
                type: 'compare',
                title: 'for-Schleife vs. while-read-Schleife',
                columns: [
                  {
                    title: 'for item in …',
                    items: [
                      'Dateilisten per Glob: for f in *.log',
                      'Argumente: for arg in "$@"',
                      'Feste Listen oder Bereiche: {1..5}',
                      'Nie mit $(ls) kombinieren!',
                    ],
                  },
                  {
                    title: 'while IFS= read -r line',
                    items: [
                      'Zeilenweise aus Dateien (< hosts.txt)',
                      'Erhält Leerzeichen (IFS=) & Backslashes (-r)',
                      'Skaliert auch auf riesige Dateien',
                      'Ideal für CSV, Hosts- & Log-Listen',
                    ],
                  },
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Dateien & Zeilen vorab inspizieren',
              cwd: '/home/learner/batch',
              files: {
                'hosts.txt': 'web-01.internal\nweb-02.internal\ndb-01.internal\n',
                'api.log': 'INFO ok\nERROR timeout\nERROR retry failed\n',
              },
              starter: 'wc -l hosts.txt api.log',
              ask: 'Schau dir mit `cat hosts.txt` und `grep -c ERROR api.log` an, welche Eingaben ein typisches Batch-Skript zeilenweise verarbeiten würde.',
            },
          ],
          bites: [
            {
              title: 'Argumente meistern: `$1`, `$#` und `"$@"` vs. `"$*"`',
              text: 'Ein gutes Skript hat keine fest einprogrammierten Dateinamen, sondern nimmt **Argumente** entgegen: `./check.sh prod "Mein Log.txt"`. Innen stehen sie als `$1` (`prod`), `$2` (`Mein Log.txt`) bereit; `$0` ist der Skriptname, und `$#` zählt die Argumente (hier `2`). Willst du *alle* Argumente an eine Schleife oder einen Befehl weiterreichen, schreibe fast immer **`"$@"`**: Es bewahrt jedes Argument inklusive Leerzeichen als eigene Einheit! **`"$*"`** dagegen klebt alle Argumente zu einem einzigen String zusammen.',
              analogy: '`"$@"` reicht eine Tüte mit einzelnen Äpfeln weiter; `"$*"` püriert alle Äpfel vorher zu einem einzigen Mus.',
              takeaway: 'Prüfe Mindestargumente mit `[[ $# -lt 1 ]]` und iteriere über alle Argumente mit `for arg in "$@"; do`.',
              pitfall: 'Schreibst du `$@` *ohne* doppelte Anführungszeichen, zerfallen Argumente mit Leerzeichen trotzdem wieder in Einzelteile!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du rufst `./check.sh "Web App" staging` auf. Wie viele Elemente durchläuft `for x in "$@"`?',
                options: [
                  '2 Elemente: `"Web App"` und `"staging"`',
                  '3 Elemente: `"Web"`, `"App"` und `"staging"`',
                  '1 Element: `"Web App staging"`',
                ],
                correct: 0,
                why: '`"$@"` erhält exakt die übergebenen Argumentgrenzen — `"Web App"` bleibt ein einzelnes Element.',
              },
            },
            {
              title: 'Schleifen ohne Stolperfallen: `for` und `while IFS= read -r`',
              text: 'Für Dateien in einem Ordner nutzt du direkt Shell-Globbing: `for f in logs/*.log; do … done` (niemals `$(ls ...)`!). Wenn du dagegen eine Textdatei **Zeile für Zeile** verarbeiten willst (z. B. eine Serverliste `hosts.txt`), lautet das unverwüstliche Bash-Idiom: `while IFS= read -r line; do … done < hosts.txt`. Hier verhindert `IFS=`, dass führende oder folgende Leerzeichen abgeschnitten werden, und `-r` (*raw*) verhindert, dass Backslashes (`\\`) als Escape-Zeichen interpretiert werden.',
              analogy: '`IFS=` und `-r` sind wie ein originalgetreuer Scanner: jede Zeile kommt exakt so an, wie sie in der Datei steht.',
              takeaway: 'Dateien per `for f in *.log`, Textzeilen per `while IFS= read -r line; do … done < datei`.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Im Standard-Idiom `while IFS= read ___ line; do` sorgt die Option dafür, dass Backslashes (`\\`) wörtlich gelesen und nicht verschluckt werden.',
                answer: ['-r'],
                options: ['-r', '-f', '-x'],
                why: '`read -r` (raw mode) verhindert die Sonderbehandlung von Backslashes.',
              },
            },
            {
              title: 'Funktionen in Bash & die Gefahr globaler Variablen',
              text: 'Wiederkehrende Aufgaben kapselst du in **Funktionen**: `count_errors() { local file="$1"; grep -c "ERROR" "$file"; }`. Wichtigste Besonderheit in Bash: **Alle Variablen sind standardmäßig global!** Änderst du in einer Funktion einfach `COUNT=0`, überschreibst du heimlich eine gleichnamige Variable im Hauptskript. Deshalb deklarierst du Hilfsvariablen in Funktionen konsequent mit **`local`**. Außerdem gibt `return` in Bash *nur einen Exit-Code (0–255)* zurück — Text-Ergebnisse gibt eine Funktion per `echo` aus und der Aufrufer fängt sie mit `RES=$(my_fn arg)` auf.',
              analogy: 'Ohne `local` schreiben alle Abteilungen auf dasselbe Whiteboard und wischen sich gegenseitig die Zahlen weg; `local` gibt jeder Funktion ihren eigenen Notizblock.',
              takeaway: 'In Bash-Funktionen immer `local` für eigene Variablen nutzen; `return` liefert Statuscodes (0–255), `echo` + `$(...)` liefert Textwerte.',
              contrast: {
                myth: 'Wie in Python oder JavaScript kann `return "Erfolg"` in Bash einen String an den Aufrufer zurückgeben.',
                reality: '`return` akzeptiert in Bash nur ganze Zahlen 0–255 (Statuscodes). Text gibt man auf `stdout` per `echo` aus und liest ihn per `$(...)`.',
                why: 'Wer `return "Hallo"` schreibt, löst sofort `numeric argument required` aus.',
              },
              check: {
                type: 'tf',
                statement: 'Eine Variable, die innerhalb einer Bash-Funktion ohne das Schlüsselwort `local` gesetzt wird, ist automatisch global im gesamten Skript sichtbar.',
                answer: true,
                why: 'In Bash gilt standardmäßig dynamisch-globaler Scope — nur `local` begrenzt eine Variable auf die Funktion.',
              },
            },
          ],
          example: {
            problem: 'Schreibe ein Skript, das für jede übergebene Log-Datei per Funktion `summarize_log` die Anzahl der `ERROR`-Zeilen ausgibt.',
            code: '#!/usr/bin/env bash\nsummarize_log() {\n  local file="$1"\n  if [[ ! -f "$file" ]]; then\n    echo "Übersprungen (fehlt): $file" >&2\n    return 1\n  fi\n  local count\n  count=$(grep -c "ERROR" "$file" || true)\n  echo "$file: $count Fehler"\n}\n\nfor log in "$@"; do\n  summarize_log "$log"\ndone',
            steps: [
              'Die Funktion `summarize_log` speichert ihr eigenes erstes Argument in `local file="$1"`.',
              'Existiert die Datei nicht, meldet sie den Fehler auf `stderr` und kehrt mit Statuscode `return 1` zurück.',
              '`count=$(grep -c "ERROR" "$file" || true)` zählt die Treffer; `|| true` verhindert später im Strict Mode einen Abbruch, wenn 0 Treffer gefunden werden (`grep` liefert bei 0 Treffern Exit-Code 1!).',
              'Die `for log in "$@"`-Schleife ruft die Funktion sicher für jedes übergebene Skript-Argument auf.',
            ],
            answer: 'Saubere modulare Ausgabe pro Datei, sicher gegen Leerzeichen und fehlende Dateien.',
            checkpoint: {
              afterStep: 0,
              question: 'Worauf zeigt `$1` innerhalb der Funktion `summarize_log`?',
              options: [
                'Auf das erste Argument, das an `summarize_log` übergeben wurde (also `"$log"`)',
                'Immer unveränderlich auf das erste Argument des gesamten Skripts',
                'Auf den Funktionsnamen selbst',
              ],
              correct: 0,
              explain: 'Jede Bash-Funktion bekommt ihre eigenen Positionsargumente `$1`, `$2`, `$@`, `$#`.',
            },
            whatIf: {
              question: 'Was passiert, wenn der Benutzer gar kein Argument übergibt (`./summary.sh`)?',
              answer: '`"$@"` ist leer, die Schleife läuft 0-mal durch. Mit einer Guard Clause `if [[ $# -eq 0 ]]; then echo "Usage: $0 <log...>" >&2; exit 1; fi` gibst du stattdessen direkt eine hilfreiche Anleitung aus.',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              level: 1,
              prompt: 'Setze eine sichere `while read`-Schleife zusammen, die Servernamen aus `hosts.txt` zeilenweise ausgibt.',
              items: [
                'while IFS= read -r host; do',
                '  [[ -z "$host" ]] && continue',
                '  echo "Prüfe Host: $host"',
                'done < hosts.txt',
              ],
              hints: ['Schleifenkopf zuerst, Leerzeilen überspringen, Ausgabe, Abschluss mit Eingabeumleitung `< hosts.txt`.'],
              explain: 'Mit `IFS=`, `-r`, Leerzeilen-Filter und `< hosts.txt` liest du jede Zeilenliste sauber und ohne Subshell-Fallen.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Diese Funktion soll einen Begrüßungs-String zurückgeben, bricht aber beim Aufruf mit `numeric argument required` ab. Finde die fehlerhafte Zeile!',
              steps: [
                'format_tag() {',
                '  local env="$1"',
                '  return "release-$env"',
                '}',
                'TAG=$(format_tag prod)',
              ],
              errorIndex: 2,
              fixes: [
                'Statt `return` Text per `echo "release-$env"` ausgeben, damit `$(...)` ihn auffängt',
                '`local` aus Zeile 2 entfernen',
                '`TAG=$format_tag` ohne Klammern schreiben',
              ],
              correctFix: 0,
              hints: ['Welche Werte erlaubt `return` in Bash ausschließlich?'],
              explain: '`return` nimmt in Bash nur Exit-Codes (0–255). Strings werden per `echo` auf `stdout` geschrieben und mit `$(...)` aufgefangen.',
            },
            {
              type: 'classify',
              afterBite: 0,
              level: 2,
              prompt: 'Ordne jede Bash-Spezialvariable ihrer exakten Rolle zu.',
              groups: ['Einzelwert / Metadaten', 'Alle Argumente', 'Funktions-Scope'],
              items: [
                { text: '$# (Anzahl übergebener Argumente)', group: 0 },
                { text: '$1 (Erstes Positionsargument)', group: 0 },
                { text: '"$@" (Alle Argumente sauber getrennt)', group: 1 },
                { text: '"$*" (Alle Argumente als ein String)', group: 1 },
                { text: 'local count=0 (auf Funktion begrenzt)', group: 2 },
              ],
              hints: ['Unterscheide Einzelinfos (`$1`, `$#`), Argumentlisten (`$@`, `$*`) und Variablen-Sichtbarkeit (`local`).'],
              explain: 'Mit dieser Unterscheidung liest und schreibst du Argument-Handling und Funktionen fehlerfrei.',
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 2,
              prompt: 'Vervollständige die sichere Batch-Schleife ohne Word-Splitting.',
              text: 'Um über alle `.log`-Dateien im Ordner zu iterieren, schreibst du `for f in {{1}}; do`. Um alle Skript-Argumente sauber an ein anderes Tool weiterzugeben, nutzt du `{{2}}`. In Funktionen schützt das Schlüsselwort {{3}} vor globalen Nebeneffekten.',
              gaps: [['*.log'], ['"$@"'], ['local']],
              distractors: ['$(ls *.log)', '"$*"', 'global'],
              hints: ['Direktes Globbing, doppelt gequotetes `@`, lokaler Scope.'],
              explain: '`*.log`, `"$@"` und `local` sind drei der wichtigsten Best Practices in modernem Bash.',
            },
            {
              type: 'scenario',
              afterBite: 2,
              level: 3,
              prompt: 'Code-Review-Mission: Rette ein fehleranfälliges Batch-Skript vor dem Produktiv-Einsatz!',
              start: 's1',
              meters: [
                { id: 'robust', label: 'Skript-Robustheit', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'clarity', label: 'Wartbarkeit', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Im Skript findest du `for f in $(ls /data/*.csv); do process "$f"; done`. Manche CSV-Dateien enthalten Leerzeichen im Namen (z. B. `Umsatz Q1.csv`). Wie korrigierst du die Schleife?',
                  choices: [
                    {
                      text: 'Ersetze `$(ls /data/*.csv)` direkt durch Globbing: `for f in /data/*.csv; do process "$f"; done`.',
                      next: 's2',
                      score: 2,
                      feedback: 'Perfekt! Direktes Globbing bewahrt Leerzeichen in Dateinamen zuverlässig.',
                      effects: { robust: 30, clarity: 20 },
                    },
                    {
                      text: 'Lasse `$(ls ...)` stehen und hänge nur `-la` an `ls` an.',
                      next: 's2',
                      score: 0,
                      feedback: 'Das macht es schlimmer: Jetzt landen auch Rechte, Größen und Datumsangaben als „Dateinamen“ in `$f`!',
                      effects: { robust: -20, clarity: -10 },
                    },
                  ],
                },
                {
                  id: 's2',
                  text: 'Die Hilfsfunktion `process()` setzt `TMP="/tmp/work"` ohne `local`. Leider nutzt das Hauptskript bereits eine Variable `TMP` für das Zielverzeichnis. Was schlägst du im Review vor?',
                  choices: [
                    {
                      text: 'In `process()` konsequent `local tmp_dir="/tmp/work"` verwenden, damit der globale Zustand unberührt bleibt.',
                      next: 's3',
                      score: 2,
                      feedback: 'Stark! `local` verhindert stille Seiten-Effekte und schwer auffindbare Bugs.',
                      effects: { robust: 20, clarity: 20 },
                    },
                    {
                      text: 'Kein Problem — Funktionsvariablen in Bash sind ohnehin automatisch privat.',
                      next: 's3',
                      score: 0,
                      feedback: 'Irrtum! In Bash sind Variablen standardmäßig global — die Funktion würde das Zielverzeichnis zerstören.',
                      effects: { robust: -15, clarity: -10 },
                    },
                  ],
                },
                {
                  id: 's3',
                  text: 'Zum Schluss soll das Skript alle übergebenen Argumente unverändert an ein zweites Skript `./archive.sh` weiterreichen. Welche Zeile gehört ans Ende?',
                  choices: [
                    {
                      text: '`./archive.sh "$@"` — hält jedes einzelne Argument inklusive Leerzeichen intakt.',
                      score: 2,
                      feedback: 'Volltreffer! `"$@"` ist der Goldstandard für saubere Argument-Weiterleitung.',
                      effects: { robust: 10, clarity: 10 },
                    },
                    {
                      text: '`./archive.sh $*` — ohne Anführungszeichen ist es kürzer.',
                      score: 0,
                      feedback: 'Ungeschütztes `$*` zerreißt jedes Argument mit Leerzeichen.',
                      effects: { robust: -15, clarity: -5 },
                    },
                  ],
                },
              ],
              hints: ['Denke an direktes Globbing, `local` in Funktionen und `"$@"` für Argumente.'],
              explain: 'Mit direktem Globbing, `local`-Variablen und `"$@"` übersteht dein Bash-Skript auch echte Produktionsdaten mit Leerzeichen.',
            },
          ],
        }),
      },

      /* ---------- Lektion 16 ---------- */
      {
        id: 'slnx-l16',
        title: 'Sichere Skripte (set -euo pipefail), Fehlerdiagnose & Automatisierung mit cron',
        goal: 'Skripte mit dem Strict Mode (`set -euo pipefail`) und `trap` absichern, Fehler mit `bash -x` / `shellcheck` aufspüren und wiederkehrende Jobs per `cron` sauber planen.',
        set: makeSet('slnx-l16-set', now, {
          kind: 'software',
          topic: 'Strict Mode, Debugging & Cron-Automatisierung',
          intro: 'Ein Skript, das nachts um 3 Uhr unbemerkt halbe Arbeit macht, ist gefährlicher als eines, das laut abbricht — deshalb sind Strict Mode und saubere Cronjobs Pflicht.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Unbeaufsichtigtes Nacht-Backup mit Cron',
            role: 'Site Reliability Engineer',
            setting: 'Ein nächtliches Backup-Skript lief wochenlang „grün“ durch, obwohl die Datenbank-Export-Pipe längst fehlschlug und leere Archive überschrieb.',
            goal: 'Das Skript mit `set -euo pipefail`, Aufräum-`trap`, Logging und einem exakten Cron-Zeitplan produktionsreif machen.',
          },
          glossary: [
            { term: 'set -euo pipefail', def: 'Der „Strict Mode“ für Bash: `-e` bricht bei Fehlern ab, `-u` meldet Tippfehler bei unbekannten Variablen, `-o pipefail` lässt fehlgeschlagene Pipe-Stufen nicht untergehen.' },
            { term: 'trap', def: 'Registriert eine Aufräum-Funktion in Bash (z. B. `trap cleanup EXIT`), die beim Beenden oder Abbruch des Skripts garantiert läuft.' },
            { term: 'bash -x', def: 'Trace-Modus (xtrace): Gibt jeden Befehl samt aufgelösten Variablenwerten vor der Ausführung auf `stderr` aus.' },
            { term: 'crontab', def: 'Zeitplan-Tabelle für den `cron`-Daemon mit 5 Zeitfeldern (`Min Std Tag Mon Wochentag`) plus Befehl — läuft mit minimalem `$PATH`!' },
          ],
          commands: [
            { cmd: 'set -euo pipefail', where: 'Zeile 2 im Skript', desc: 'Aktiviert sofortigen Abbruch bei Fehlern, undefinierten Variablen und Pipe-Fehlern' },
            { cmd: 'bash -x script.sh', where: 'Terminal', desc: 'Führt das Skript im Debug-Trace-Modus zeilenweise sichtbar aus' },
            { cmd: 'crontab -e / crontab -l', where: 'Terminal', desc: 'Bearbeitet oder listet die eigenen zeitgesteuerten Cronjobs' },
            { cmd: 'shellcheck script.sh', where: 'Terminal', desc: 'Statisches Prüfwerkzeug für Quoting- und Syntax-Fallen in Shell-Skripten' },
          ],
          hook: {
            title: 'Erst tippen: Welchen Fehler übersieht Bash standardmäßig?',
            text: 'In einem Skript ohne Strict Mode steht `DIR=""` (oder ein Tippfehler `$BAKCUP_DIR`) und dann `rm -rf "$BAKCUP_DIR/"*`. Was macht Bash standardmäßig bei einer unbekannten Variable?',
            analogy: 'Wie ein Navi, das bei einer nicht existierenden Adresse einfach „leeres Ziel“ annimmt und blind losfährt.',
            check: {
              type: 'choice',
              q: 'Was macht Bash standardmäßig (ohne `set -u`), wenn du dich bei einem Variablennamen vertippst (`$BAKCUP_DIR`)?',
              options: [
                'Es ersetzt die unbekannte Variable stillschweigend durch einen leeren String (`""`) und läuft weiter',
                'Es bricht sofort mit einem Fehler ab',
                'Es sucht automatisch nach dem ähnlichsten Variablennamen',
              ],
              correct: 0,
              why: 'Ohne `set -u` wird `$BAKCUP_DIR` einfach leer — aus `"$BAKCUP_DIR/"*` wird dann katastrophal `/*`! `set -u` stoppt das sofort.',
            },
          },
          figures: [
            {
              caption: 'Aufbau der 5 Cron-Zeitfelder — von Minute (links) bis Wochentag (rechts).',
              diagram: {
                type: 'table',
                title: 'Die 5 Felder einer Crontab-Zeile',
                headers: ['Feld', 'Bereich', 'Bedeutung / Beispiel'],
                rows: [
                  ['1. Minute', '0–59', '30 = zur halben Stunde, */15 = alle 15 Min.'],
                  ['2. Stunde', '0–23', '2 = 02:00 Uhr nachts'],
                  ['3. Tag im Monat', '1–31', '1 = immer am 1. des Monats'],
                  ['4. Monat', '1–12', '* = jeden Monat'],
                  ['5. Wochentag', '0–7 (0/7 = So)', '1-5 = Montag bis Freitag'],
                ],
              },
            },
            {
              caption: 'Warum jedes der drei Flags in `set -euo pipefail` unverzichtbar ist.',
              diagram: {
                type: 'compare',
                title: 'Bausteine von set -euo pipefail',
                columns: [
                  {
                    title: '-e (errexit)',
                    items: [
                      'Stoppt sofort bei Exit-Code ≠ 0',
                      'Kein Weiterlaufen nach kaputtem cd/cp',
                      'Ausnahmen explizit mit || true',
                    ],
                  },
                  {
                    title: '-u (nounset)',
                    items: [
                      'Verhindert Tippfehler in Variablen',
                      'Unbekannte Variable = harter Abbruch',
                      'Defaults sicher per ${VAR:-default}',
                    ],
                  },
                  {
                    title: '-o pipefail',
                    items: [
                      'Prüft JEDE Stufe einer Pipe',
                      'dump | gzip schlägt fehl, wenn dump crasht',
                      'Sonst zählt nur der letzte Befehl!',
                    ],
                  },
                ],
              },
            },
          ],
          labs: [
            {
              type: 'regex',
              pattern: '^\\d{4}-\\d{2}-\\d{2}.*ERROR.*$',
              flags: 'gm',
              sample: '2026-03-01 02:00 OK backup completed\n2026-03-02 02:00 ERROR disk full on /var\n2026-03-03 02:00 WARN slow disk 85%\n2026-03-04 02:00 ERROR timeout db-dump',
              ask: 'Teste im RegEx-Labor Muster für Cron-Logs: Finde mit `ERROR` oder `^\\d{4}-\\d{2}-\\d{2}.*(WARN|ERROR)` gezielt alle kritischen Zeilen heraus!',
            },
          ],
          bites: [
            {
              title: 'Der Strict Mode: `set -euo pipefail` erklärt',
              text: 'Standardmäßig ist Bash gefährlich geduldig: Scheitert ein Befehl, läuft das Skript einfach weiter; enthält ein Variablenname einen Tippfehler, wird er still leer; stürzt der erste Befehl einer Pipe ab (`pg_dump | gzip > backup.sql.gz`), meldet die Pipe trotzdem Exit-Code `0`, weil `gzip` erfolgreich eine leere Datei verpackt hat! Mit **`set -euo pipefail`** direkt unter dem Shebang schaltest du alle drei Gefahren auf einmal aus: **`-e`** stoppt bei Fehlern, **`-u`** stoppt bei undefinierten Variablen und **`-o pipefail`** meldet Fehler aus *jeder* Pipe-Stufe.',
              analogy: 'Wie Sicherung, Fehlerstromschutzschalter und Rauchmelder zusammen: Lieber schaltet der Strom sofort ab, als dass es still weiterbrennt.',
              takeaway: 'In fast jedes produktive Bash-Skript gehört in Zeile 2 `set -euo pipefail` — und optionale Defaults schreibst du mit `${VAR:-standard}`.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Option in `set -euo pipefail` sorgt dafür, dass `pg_dump | gzip > backup.sql.gz` als Fehler erkannt wird, wenn `pg_dump` abstürzt?',
                options: ['-o pipefail', '-u', '-e allein'],
                correct: 0,
                why: 'Ohne `-o pipefail` zählt nur der Exit-Code des letzten Befehls (`gzip`, Exit-Code 0). Erst `pipefail` propagiert den Fehler aus `pg_dump`.',
              },
            },
            {
              title: 'Fehlerdiagnose mit `bash -x`, `shellcheck` und `trap`',
              text: 'Wenn sich ein Skript seltsam verhält, starte es mit **`bash -x script.sh`**: Bash druckt jede Zeile mit einem `+` davor aus — *nach* der Variablenauflösung, sodass du sofort siehst, welcher Wert wirklich im Befehl stand. Vor dem Ausführen prüft **`shellcheck script.sh`** deinen Code statisch auf fehlende Anführungszeichen, kaputte Tests und typische Fallen. Und mit **`trap \'rm -rf "$TMP_DIR"\' EXIT`** stellst du sicher, dass temporäre Dateien selbst bei einem Absturz oder `Strg+C` garantiert wieder aufgeräumt werden.',
              analogy: '`bash -x` ist die Zeitlupen-Kamera, `shellcheck` der Korrekturleser vor der Abgabe und `trap ... EXIT` die automatische Putzkraft beim Verlassen des Raums.',
              takeaway: 'Diagnose-Trio: `shellcheck` vor dem Lauf, `bash -x` beim Debuggen, `trap ... EXIT` fürs sichere Aufräumen.',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Mit `bash -x script.sh` zeigt Bash jeden ausgeführten Befehl inklusive der bereits aufgelösten Variablenwerte an.',
                answer: true,
                why: 'Der xtrace-Modus (`-x`) macht genau sichtbar, welche Argumente nach Quoting und Expansion tatsächlich ausgeführt werden.',
              },
            },
            {
              title: 'Automatisierung mit `cron` — Zeitplan & typische Fallen',
              text: 'Für zeitgesteuerte Aufgaben nutzt Linux **`cron`** (bearbeitet per `crontab -e`, angezeigt per `crontab -l`). Jede Zeile hat exakt **5 Zeitfelder** gefolgt vom Befehl: **`Minute Stunde Tag Monat Wochentag Befehl`**. Beispiel: `30 2 * * 1-5 /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1` läuft Montag bis Freitag um 02:30 Uhr und leitet sowohl `stdout` als auch `stderr` (`2>&1`) in eine Log-Datei um. **Größte Cron-Falle:** Cron startet mit einem winzigen `$PATH` und *nicht* in deinem Projektordner — verwende daher in Cronjobs immer **absolute Pfade**!',
              analogy: 'Cron ist wie ein extrem pünktlicher Nachtwächter, der aber nur genau das findet, wofür du ihm die vollständige Adresse aufgeschrieben hast.',
              takeaway: '5 Felder (`Min Std Tag Mon Wochentag`), immer absolute Pfade verwenden und Ausgaben mit `>> /pfad/cron.log 2>&1` protokollieren!',
              pitfall: 'Wenn dein Skript manuell im Terminal läuft, aber per Cron scheitert, fehlen zu 90 % absolute Pfade, `chmod +x` oder Umgebungsvariablen aus `.bashrc`.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wann genau läuft der Cronjob `15 4 * * 0 /usr/local/bin/backup.sh`?',
                options: [
                  'Jeden Sonntag um 04:15 Uhr',
                  'Jeden Tag um 15:04 Uhr',
                  'Alle 15 Minuten ab 4 Uhr montags',
                ],
                correct: 0,
                why: 'Feld 1 = Minute (`15`), Feld 2 = Stunde (`4`), Feld 3/4 = `*` (jeder Tag/Monat), Feld 5 = Wochentag `0` (Sonntag).',
              },
            },
          ],
          example: {
            problem: 'Härtung eines nächtlichen Backup-Skripts mit Strict Mode, Aufräum-`trap` und passendem Crontab-Eintrag (täglich 03:00 Uhr).',
            code: '#!/usr/bin/env bash\nset -euo pipefail\n\nTMP_DIR=$(mktemp -d)\ntrap \'rm -rf "$TMP_DIR"\' EXIT\n\nBACKUP_OUT="${1:-/var/backups/app.tar.gz}"\ntar -czf "$TMP_DIR/app.tar.gz" /srv/app\nmv "$TMP_DIR/app.tar.gz" "$BACKUP_OUT"\n\n# Crontab (täglich 03:00 Uhr):\n# 0 3 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1',
            steps: [
              '`set -euo pipefail` verhindert stille Teil-Backups und Tippfehler in Variablen.',
              '`mktemp -d` plus `trap \'rm -rf "$TMP_DIR"\' EXIT` räumt das temporäre Arbeitsverzeichnis selbst im Fehlerfall garantiert weg.',
              '`"${1:-/var/backups/app.tar.gz}"` liefert einen sicheren Standardwert, falls kein Argument übergeben wird (kompatibel mit `set -u`!).',
              'Der Crontab-Eintrag `0 3 * * *` nutzt den absoluten Pfad `/usr/local/bin/backup.sh` und protokolliert `stdout` + `stderr` per `>> ... 2>&1`.',
            ],
            answer: 'Atomares, sicheres Backup mit automatischer Bereinigung und lückenlosem Log.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum nutzt das Skript `${1:-/var/backups/app.tar.gz}` statt einfach `$1`?',
              options: [
                'Weil `set -u` bei fehlendem `$1` sonst sofort mit „unbound variable“ abbricht',
                'Weil `:-` das Verzeichnis automatisch anlegt',
                'Weil Cron keine Argumente erlaubt',
              ],
              correct: 0,
              explain: 'Unter `set -u` löst ein nicht gesetztes `$1` einen Abbruch aus — `${1:-default}` liefert sauber den Fallback.',
            },
            whatIf: {
              question: 'Was passiert, wenn die Festplatte während `tar` voll läuft?',
              answer: '`tar` liefert Exit-Code ≠ 0 → `set -e` bricht ab, bevor `mv` das bisherige gute Backup überschreibt → `trap EXIT` löscht die kaputte Teildatei in `$TMP_DIR`!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 2,
              level: 1,
              prompt: 'Zerlege diese produktive Crontab-Zeile in **Zeitplan (5 Felder)**, **absoluten Skriptpfad**, **Log-Anhängen** und **stderr-Umleitung**.',
              sourceTitle: 'Crontab für nächtlichen Report',
              markup:
                '[[*/30 6-22 * * 1-5|schedule]] [[/usr/local/bin/healthcheck.sh|script]] [[>> /var/log/health.log|append]] [[2>&1|stderr]]',
              tags: [
                { id: 'schedule', label: 'Zeitplan (5 Felder)', color: '#0284c7' },
                { id: 'script', label: 'Absoluter Skriptpfad', color: '#059669' },
                { id: 'append', label: 'Log anhängen (>>)', color: '#d97706' },
                { id: 'stderr', label: 'stderr zu stdout (2>&1)', color: '#7c3aed' },
              ],
              hints: [
                'Die ersten 5 durch Leerzeichen getrennten Felder bilden den Zeitplan (`*/30 6-22 * * 1-5`).',
                '`>>` hängt an eine Logdatei an, `2>&1` leitet Kanal 2 (Fehler) mit in Kanal 1 um.',
              ],
              explain: 'Diese vier Teile machen einen Cronjob nachvollziehbar, pfadsicher und wartbar.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jeden Cron-Ausdruck dem richtigen Ausführungszeitpunkt zu.',
              groups: ['Alle 15 Minuten', 'Täglich um 02:30 Uhr', 'Jeden Montag um 08:00 Uhr'],
              items: [
                { text: '*/15 * * * *', group: 0 },
                { text: '0,15,30,45 * * * *', group: 0 },
                { text: '30 2 * * *', group: 1 },
                { text: '0 8 * * 1', group: 2 },
              ],
              hints: ['Reihenfolge: Minute, Stunde, Tag, Monat, Wochentag (1 = Montag).'],
              explain: 'Sowohl `*/15` als auch `0,15,30,45` feuern alle 15 Minuten; `30 2 * * *` läuft um 02:30 Uhr; `0 8 * * 1` jeden Montag um 08:00 Uhr.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Ein Kollege klagt: „Mein Backup-Skript läuft manuell, aber per Cron passiert nichts!“ Finde den entscheidenden Fehler in seiner Crontab-Zeile.',
              steps: [
                '# Täglich um 01:00 Uhr sichern',
                'SHELL=/bin/bash',
                '0 1 * * * ./backup.sh > backup.log',
                '# Ende Crontab',
              ],
              errorIndex: 2,
              fixes: [
                'Absolute Pfade nutzen und Fehler mitloggen: `0 1 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1`',
                'Die Zeit auf `1 0 * * *` ändern',
                'Die Kommentarzeile mit `#` löschen',
              ],
              correctFix: 0,
              hints: ['In welchem Verzeichnis startet Cron, und wohin gehen Fehlermeldungen bei `>` ohne `2>&1`?'],
              explain: 'Relative Pfade wie `./backup.sh` scheitern unter Cron, weil das Arbeitsverzeichnis nicht dein Projektordner ist — außerdem fehlte `2>&1` zum Sehen der Fehlermeldung!',
            },
            {
              type: 'multi',
              afterBite: 1,
              level: 2,
              prompt: 'Welche Maßnahmen machen ein unbeaufsichtigtes Bash-Skript spürbar sicherer?',
              options: [
                '`set -euo pipefail` direkt nach dem Shebang aktivieren',
                'Temporäre Dateien mit `trap \'rm -rf "$TMP"\' EXIT` zuverlässig aufräumen',
                'Statische Prüfung mit `shellcheck` vor dem Produktiv-Deploy durchführen',
                'Alle Fehlermeldungen pauschal mit `2>/dev/null` dauerhaft unterdrücken, damit das Log sauber aussieht',
              ],
              correct: [0, 1, 2],
              hints: ['Was passiert bei Fehlersuche, wenn du alle Fehler nach `/dev/null` wegwirfst?'],
              explain: 'Strict Mode, `trap` und `shellcheck` verhindern stille Ausfälle; Fehler blind nach `/dev/null` zu werfen macht jede Diagnose unmöglich.',
            },
            {
              type: 'terminal',
              afterBite: 1,
              level: 3,
              prompt: 'Mission: Dein nächtlicher Cronjob hat in `/home/learner/ops/cron.log` geschrieben. Filtere alle `ERROR`-Zeilen mit `grep` heraus und speichere sie per Umleitung (`>`) in `incidents.txt`.',
              cwd: '/home/learner/ops',
              files: {
                'cron.log': '2026-03-01 02:00 OK backup completed\n2026-03-02 02:00 ERROR disk full on /var\n2026-03-03 02:00 OK backup completed\n2026-03-04 02:00 ERROR timeout db-dump\n',
              },
              checks: [
                { kind: 'fileExists', path: 'incidents.txt', label: 'Datei incidents.txt erstellt' },
                { kind: 'fileContains', path: 'incidents.txt', text: 'disk full', label: 'Erste ERROR-Zeile gesichert' },
                { kind: 'fileContains', path: 'incidents.txt', text: 'timeout db-dump', label: 'Zweite ERROR-Zeile gesichert' },
              ],
              solution: 'grep ERROR cron.log > incidents.txt',
              hints: ['Nutze `grep ERROR cron.log > incidents.txt` (mit Leerzeichen um `>`).'],
              explain: 'Mit `grep ERROR cron.log > incidents.txt` isolierst du sofort alle fehlgeschlagenen Cron-Läufe für den Incident-Bericht.',
            },
          ],
        }),
      },
    ],
    test: makeSet('slnx-st4-test', now, {
      kind: 'software',
      topic: 'Stufentest 4: Bash-Scripting & Automatisierung',
      intro: 'Zeig, dass du Shebang, Quoting, Exit-Codes, Bedingungen, Schleifen, Strict Mode und Cron sicher beherrschst.',
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jeden Bash-Ausdruck seiner genauen Wirkung zu.',
          groups: ['Variablen & Quoting', 'Exit-Code & Bedingungen', 'Strict Mode & Cron'],
          items: [
            { text: 'echo "$FILE" (schützt Leerzeichen & löst Variable auf)', group: 0 },
            { text: 'echo \'$FILE\' (gibt wörtlich $FILE aus)', group: 0 },
            { text: '[[ -d "$DIR" ]] && echo "Ordner da"', group: 1 },
            { text: '$? == 0 (vorheriger Befehl war erfolgreich)', group: 1 },
            { text: 'set -euo pipefail', group: 2 },
            { text: '0 3 * * * /usr/local/bin/backup.sh', group: 2 },
          ],
          hints: ['Ordne nach Quoting, Bedingungen/Exit-Codes und Sicherheits-/Zeitplan-Werkzeugen.'],
          explain: 'Diese drei Säulen bilden das Fundament jedes professionellen Bash-Skripts.',
        },
        {
          type: 'spotError',
          prompt: 'Finde den kritischen Fehler in diesem Produktionsskript:',
          steps: [
            '#!/usr/bin/env bash',
            'set -euo pipefail',
            'for f in $(ls /var/logs/*.log); do',
            '  echo "Prüfe: $f"',
            'done',
          ],
          errorIndex: 2,
          fixes: [
            'Direktes Globbing verwenden: `for f in /var/logs/*.log; do`',
            '`set -euo pipefail` löschen',
            '`echo` durch `cat` ersetzen',
          ],
          correctFix: 0,
          hints: ['Was passiert mit `$(ls ...)` bei Dateinamen mit Leerzeichen?'],
          explain: '`for f in $(ls ...)` zerbricht Dateinamen mit Leerzeichen — direktes Globbing `for f in /var/logs/*.log` ist kürzer und sicher.',
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die fehlenden Bash-Bausteine.',
          text: 'Mit {{1}} prüfst du, ob ein Pfad eine reguläre Datei ist. Innerhalb einer Funktion schützt {{2}} vor dem Überschreiben globaler Variablen, und {{3}} reicht alle Argumente sauber getrennt weiter.',
          gaps: [['-f'], ['local'], ['"$@"']],
          distractors: ['-d', 'return', '"$*"'],
          hints: ['Datei = file (`-f`), lokaler Funktions-Scope, getrennt gequotete Argumentliste.'],
          explain: '`-f`, `local` und `"$@"` verhindern die häufigsten Scripting-Fallen.',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu `cron` und `set -euo pipefail` stimmen?',
          options: [
            'Der Zeitplan `0 2 * * 1-5` läuft Montag bis Freitag jeweils um 02:00 Uhr',
            'In Cronjobs sollte man absolute Pfade verwenden, weil `$PATH` und Arbeitsordner minimal sind',
            '`-o pipefail` sorgt dafür, dass ein Fehler im ersten Befehl einer Pipe nicht vom letzten Befehl verdeckt wird',
            'Ein Exit-Code von `1` bedeutet unter Linux „Erfolg“',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Welcher Exit-Code bedeutet in Linux Erfolg?'],
          explain: 'In Linux bedeutet `0` Erfolg und `1–255` Fehler. Die anderen drei Aussagen sind zentrale Praxisregeln.',
        },
        {
          type: 'terminal',
          prompt: 'Mache in `/home/learner/automation` das Skript `nightly.sh` mit `chmod 755` ausführbar und bestätige die Rechte (`-rwxr-xr-x`) mit `ls -l nightly.sh`.',
          cwd: '/home/learner/automation',
          files: {
            'nightly.sh': '#!/usr/bin/env bash\nset -euo pipefail\necho "Nightly OK"\n',
          },
          checks: [
            { kind: 'commandRan', pattern: 'chmod.*nightly\\.sh', label: 'chmod auf nightly.sh ausgeführt' },
            { kind: 'outputContains', text: '-rwxr-xr-x', label: 'Rechte -rwxr-xr-x per ls -l bestätigt' },
          ],
          solution: 'chmod 755 nightly.sh && ls -l nightly.sh',
          hints: ['Nutze `chmod 755 nightly.sh && ls -l nightly.sh`.'],
          explain: '`chmod 755` vergibt `rwxr-xr-x` — der klassische Modus für ausführbare Skripte.',
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 4: Produktionsreifes Log-Archivierungs-Skript mit Cron',
      brief: 'Dein Team betreibt einen Webservice, dessen `.log`-Dateien in `/var/log/webapp` schnell wachsen. Entwirf ein sicheres Bash-Skript `archive-logs.sh` samt passendem Cronjob, das alte Logs in ein Zielverzeichnis sichert, Fehler zählt und sauber aufräumt.',
      steps: [
        'Starte mit Shebang (`#!/usr/bin/env bash`), `set -euo pipefail` und einer `trap`-Aufräumregel für ein temporäres Verzeichnis.',
        'Prüfe die übergebenen Argumente (`$1` Quellordner, `$2` Zielordner) per `if [[ ... ]]` und Dateitests (`-d`), mit Fehlermeldung auf `stderr` (`>&2`) und `exit 1`.',
        'Schreibe eine Funktion `check_log()` mit `local`-Variablen, die in einer `for`-Schleife über `"$SRC"/*.log` alle `ERROR`-Zeilen zählt.',
        'Formuliere eine vollständige Crontab-Zeile für täglich 02:30 Uhr mit absoluten Pfaden und Log-Umleitung (`>> ... 2>&1`).',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Korrekter Shebang, `set -euo pipefail` und konsequentes Quoting (`"$var"`)', points: 3 },
        { criterion: 'Saubere Argument- und Verzeichnisprüfung (`-d`, `>&2`, `exit 1`)', points: 2 },
        { criterion: 'Funktion mit `local`-Variablen und sichere Schleife (kein `$(ls)`)', points: 3 },
        { criterion: 'Fehlerfreie Crontab-Zeile (`30 2 * * *`, absolute Pfade, `>> ... 2>&1`)', points: 2 },
      ],
      starter: '#!/usr/bin/env bash\n# 1. Strict Mode & trap ergänzen\n\n# 2. Argumente & Ordner prüfen ($1, $2)\n\n# 3. Funktion mit local + for-Schleife über *.log\n\n# 4. Crontab-Zeile als Kommentar unten anfügen:\n# ',
      solution:
        '#!/usr/bin/env bash\nset -euo pipefail\n\nSRC="${1:-}"\nDST="${2:-}"\nif [[ -z "$SRC" || -z "$DST" || ! -d "$SRC" ]]; then\n  echo "Verwendung: $0 <quellordner> <zielordner>" >&2\n  exit 1\nfi\n\nTMP_DIR=$(mktemp -d)\ntrap \'rm -rf "$TMP_DIR"\' EXIT\nmkdir -p "$DST"\n\ncheck_log() {\n  local file="$1"\n  local errs\n  errs=$(grep -c "ERROR" "$file" || true)\n  echo "$(basename "$file"): $errs Fehler"\n}\n\nfor log in "$SRC"/*.log; do\n  [[ -f "$log" ]] || continue\n  check_log "$log" >> "$TMP_DIR/summary.txt"\n  cp "$log" "$DST/"\ndone\n\nmv "$TMP_DIR/summary.txt" "$DST/summary-$(date +%F).txt"\n\n# Crontab (täglich 02:30 Uhr):\n# 30 2 * * * /usr/local/bin/archive-logs.sh /var/log/webapp /var/backups/logs >> /var/log/archive-cron.log 2>&1',
    },
  };

  /* ============================================================================
     STUFE 5: NETZWERK, SERVER, SYSTEMD & CONTAINER
     ============================================================================ */

  const s5: Stage = {
    id: 'slnx-st5',
    name: 'Stufe 5: Netzwerk, Server, Systemd & Container',
    goal: 'Netzwerkprobleme im Terminal systematisch diagnostizieren, sicher per SSH-Key & rsync auf Servern arbeiten, Dienste mit systemd/journalctl steuern sowie Docker-Images, Container, Volumes und Ports souverän einsetzen.',
    sheet: `# Linux & Bash Stufe 5 – Spickzettel

- **Netzwerk-Diagnose im Terminal:**
  - \`ping -c 4 host\`: Prüft grundlegende Erreichbarkeit & Latenz (ICMP).
  - \`dig example.com +short\` / \`nslookup\`: Prüft DNS-Namensauflösung (Domain → IP). Lokale Überschreibungen stehen in \`/etc/hosts\`.
  - \`ss -tulpen\` (modern, ersetzt \`netstat\`) / \`lsof -i :8080\`: Zeigt, welcher Prozess auf welchem TCP/UDP-Port lauscht (\`127.0.0.1\` = nur lokal, \`0.0.0.0\` = alle Interfaces!).
  - \`curl -i https://api.example.com/health\`: Prüft HTTP-Statuscode (\`200\`, \`404\`, \`502\`), Header und JSON-Body.
- **SSH, Config & Dateiübertragung:**
  - Schlüsselpaar erzeugen: \`ssh-keygen -t ed25519\` → **Public Key (\`.pub\`)** kommt auf den Server in \`~/.ssh/authorized_keys\`, **Private Key** bleibt streng geheim lokal (\`chmod 600 ~/.ssh/id_ed25519\`)!
  - \`~/.ssh/config\` spart lange Befehle (\`Host prod\`, \`HostName\`, \`User\`, \`IdentityFile\`) → danach reicht \`ssh prod\`.
  - \`scp datei prod:/tmp/\` kopiert einzelne Dateien; \`rsync -avz ./dist/ prod:/srv/app/\` überträgt inkrementell nur geänderte Teile.
- **systemd, journalctl & Log-Rotation:**
  - \`systemctl status|start|stop|restart|reload nginx\` steuert laufende Dienste; \`enable\` / \`disable\` steuert den **Autostart beim Booten** (\`enable --now\` macht beides).
  - Nach Änderungen an \`.service\`-Dateien immer \`systemctl daemon-reload\` ausführen!
  - \`journalctl -u nginx -f --since "10 min ago"\` folgt Live-Logs eines Dienstes; \`logrotate\` komprimiert und begrenzt alte Text-Logs automatisch.
- **Docker & Container:**
  - **Image** = unveränderliche Schablone (aus einem \`Dockerfile\` gebaut via \`docker build\`). **Container** = laufende Instanz eines Images (\`docker run\`).
  - Port-Mapping \`-p 8080:80\` verbindet **Host-Port 8080 → Container-Port 80** (\`Host:Container\`).
  - **Volumes** (\`-v pgdata:/var/lib/postgresql/data\`) speichern Daten dauerhaft außerhalb des vergänglichen Container-Dateisystems.`,
    lessons: [
      /* ---------- Lektion 17 ---------- */
      {
        id: 'slnx-l17',
        title: 'Netzwerk-Diagnose im Terminal: ping, curl, dig, Ports (ss/lsof) & /etc/hosts',
        goal: 'Verbindungs-, DNS-, Port- und HTTP-Probleme im Terminal Schicht für Schicht eingrenzen und die Rolle von `/etc/hosts` sowie `127.0.0.1` vs. `0.0.0.0` sicher erklären.',
        set: makeSet('slnx-l17-set', now, {
          kind: 'software',
          topic: 'Netzwerk-Diagnose: ping, curl, dig, ss & /etc/hosts',
          intro: '„Der Server ist down!“ — Statt wild neu zu starten, prüfst du mit vier Terminal-Tools in 30 Sekunden exakt, ob Netz, DNS, Port oder Anwendung klemmt.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Warum antwortet `api.internal` nicht?',
            role: 'Linux-Netzwerk-Diagnostiker',
            setting: 'Ein Entwickler meldet, dass die interne API im Browser nicht erreichbar ist — aber die App-Logs zeigen keinen einzigen Crash.',
            goal: 'Mit `ping`, `dig`, `/etc/hosts`, `ss` und `curl` die exakte Fehlerursache zwischen Netzwerk, DNS, Firewall und Webserver lokalisieren.',
          },
          glossary: [
            { term: '/etc/hosts', def: 'Lokale Textdatei für statische Zuordnungen von Hostnamen zu IP-Adressen (z. B. `127.0.0.1 localhost`), die typischerweise noch *vor* externem DNS geprüft wird.' },
            { term: 'DNS (dig / nslookup)', def: 'Domain Name System — das „Telefonbuch“ des Internets, das Namen wie `api.merkora.de` in IP-Adressen auflöst.' },
            { term: 'Listening Port (ss / lsof)', def: 'Ein TCP- oder UDP-Port (z. B. `443` für HTTPS, `8080` für Dev-API), auf dem ein Prozess aktiv auf eingehende Verbindungen wartet.' },
            { term: '127.0.0.1 vs. 0.0.0.0', def: '`127.0.0.1` (Loopback) akzeptiert nur Verbindungen vom selben Rechner; `0.0.0.0` lauscht auf allen Netzwerk-Schnittstellen.' },
          ],
          commands: [
            { cmd: 'ping -c 4 host', where: 'Terminal', desc: 'Sendet 4 ICMP-Pakete und misst Erreichbarkeit & Antwortzeit (ms)' },
            { cmd: 'dig +short example.com', where: 'Terminal', desc: 'Fragt DNS-Einträge (z. B. A-Record / IP-Adresse) direkt ab' },
            { cmd: 'ss -tulpen', where: 'Terminal', desc: 'Listet alle offenen TCP/UDP-Listening-Ports samt Prozessnamen auf' },
            { cmd: 'curl -i http://localhost:8080/health', where: 'Terminal', desc: 'Sendet HTTP-Request und zeigt Statuscode, Header und Antworttext' },
          ],
          hook: {
            title: 'Erst tippen: `ping` klappt, `curl` scheitert — was heißt das?',
            text: '`ping 10.0.2.15` antwortet blitzschnell mit 0 % Paketverlust, aber `curl http://10.0.2.15:8080/health` meldet `Connection refused`. Wo liegt das Problem?',
            analogy: 'Das Haus steht und die Straße ist frei (`ping`), aber an Wohnungstür 8080 öffnet niemand (`Connection refused`).',
            check: {
              type: 'choice',
              q: 'Was bedeutet `Connection refused` bei `curl`, obwohl `ping` zum selben Server erfolgreich war?',
              options: [
                'Der Server ist im Netz erreichbar, aber auf Port 8080 lauscht kein Dienst (oder er akzeptiert nur `127.0.0.1`)',
                'Das Netzwerkkabel des Servers ist gezogen',
                'DNS konnte die IP-Adresse `10.0.2.15` nicht auflösen',
              ],
              correct: 0,
              why: 'Ein erfolgreicher `ping` beweist die IP-Erreichbarkeit; `Connection refused` zeigt, dass auf dem Zielport kein Prozess aktiv lauscht.',
            },
          },
          figures: [
            {
              caption: 'Von unten nach oben diagnostizieren: Netz → DNS → Port → HTTP-Anwendung.',
              diagram: networkDiagFlowDiagram,
            },
            {
              caption: 'Die vier wichtigsten Diagnose-Tools im Terminal und was ein Fehlschlag jeweils verrät.',
              diagram: {
                type: 'table',
                title: 'Netzwerk-Werkzeugkasten im Terminal',
                headers: ['Tool', 'Prüft Schicht', 'Typischer Befund'],
                rows: [
                  ['ping', 'IP / Erreichbarkeit', 'Timeout = Route/Firewall; Antwort = Host lebt'],
                  ['dig / /etc/hosts', 'Namensauflösung (DNS)', 'NXDOMAIN = Name falsch oder DNS fehlt'],
                  ['ss -tulpen / lsof', 'Ports & Prozesse', '127.0.0.1:8080 = nur lokal erreichbar!'],
                  ['curl -i / -v', 'HTTP / TLS / API', '200 OK, 404 Not Found, 502 Bad Gateway'],
                ],
              },
            },
          ],
          labs: [
            {
              type: 'network',
              mode: 'sandbox',
              preset: 'home-web',
              ask: 'Teste im Netzwerk-Labor die Verbindung vom Laptop zum Webserver (HTTP/HTTPS/DNS): Schalte die Firewall oder den DNS-Link testweise um und beobachte, wo Pakete genau steckenbleiben!',
            },
          ],
          bites: [
            {
              title: 'Erreichbarkeit (`ping`) & Namensauflösung (`dig`, `/etc/hosts`)',
              text: 'Beginne bei jedem Netzwerkproblem strukturiert: **`ping -c 4 ziel`** prüft per ICMP, ob der Zielrechner grundsätzlich erreichbar ist und wie hoch die Latenz liegt (Hinweis: Manche Cloud-Firewalls blockieren ICMP bewusst — dann schlägt `ping` fehl, obwohl HTTPS läuft!). Klappt die IP-Adresse, aber nicht der Domainname, prüfst du mit **`dig example.com +short`** (oder `nslookup`) das **DNS**. Vergiss dabei nie **`/etc/hosts`**: Einträge dort (wie `10.0.5.12 api.internal`) überschreiben das normale DNS lokal — super für Entwicklung, aber auch eine klassische Ursache, wenn ein vergessener Eintrag auf eine alte IP zeigt!',
              analogy: '`/etc/hosts` ist dein persönlicher Klebezettel am Monitor: Du schaust immer zuerst dort nach, bevor du im öffentlichen Telefonbuch (DNS) suchst.',
              takeaway: 'Geht die IP, aber nicht der Name? Prüfe `dig` und `/etc/hosts`! Geht schon die IP nicht? Prüfe Routing oder Firewall.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Du kannst `10.0.5.12` anpingen, aber `ping api.internal` meldet „Name or service not known“. Wo suchst du zuerst?',
                options: [
                  'Bei der Namensauflösung (`dig` / `/etc/hosts`)',
                  'Bei den Dateirechten von `curl`',
                  'Beim Speicherplatz auf der Festplatte',
                ],
                correct: 0,
                why: 'Die IP-Verbindung steht — es fehlt lediglich die Übersetzung vom Hostnamen `api.internal` zur IP `10.0.5.12`.',
              },
            },
            {
              title: 'Offene Ports prüfen: `ss -tulpen`, `lsof` und die `127.0.0.1`-Falle',
              text: 'Wenn deine App angeblich läuft, aber von außen niemand draufkommt, fragst du Linux mit **`ss -tulpen`** (TCP, UDP, Listening, Prozesse, numerisch) oder **`lsof -i :8080`** nach offenen Ports. Achte dabei besonders auf die **Bind-Adresse**: Lauscht dein Dienst auf **`127.0.0.1:8080`** (Loopback), ist er *ausschließlich* vom selben Rechner aus erreichbar! Erst wenn er auf **`0.0.0.0:8080`** (alle IPv4-Interfaces) oder einer konkreten Server-IP lauscht — und die Firewall den Port durchlässt — können andere Rechner zugreifen.',
              analogy: '`127.0.0.1` ist eine Haussprechanlage, die nur innerhalb deiner Wohnung klingelt; `0.0.0.0` öffnet das Klingelschild an der Haustür.',
              takeaway: '`ss -tulpen` zeigt sofort, ob der Dienst überhaupt läuft, auf welchem Port — und ob er versehentlich nur an `127.0.0.1` gebunden ist.',
              pitfall: 'Viele Dev-Server binden aus Sicherheit standardmäßig an `127.0.0.1` (localhost) — in einem Docker-Container oder auf einem Remote-Server wirken sie dann „unerreichbar“!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Ein Webserver, der in `ss -tulpen` nur auf `127.0.0.1:8080` lauscht, ist für andere Rechner im selben Netzwerk direkt über Port 8080 erreichbar.',
                answer: false,
                why: 'Falsch! `127.0.0.1` ist die lokale Loopback-Schnittstelle — externe Clients bekommen keine Verbindung.',
              },
            },
            {
              title: 'HTTP & APIs direkt testen mit `curl`',
              text: 'Für Webserver und REST-APIs ist **`curl`** dein Schweizer Taschenmesser im Terminal: Mit **`curl -i URL`** siehst du Statuszeile (`HTTP/1.1 200 OK` vs. `404` vs. `502 Bad Gateway`), Header und Body; **`curl -I URL`** holt nur die Header (`HEAD`), **`curl -v URL`** zeigt den kompletten Verbindungs- und TLS-Handshake. Für JSON-APIs sendest du Daten mit `curl -X POST -H "Content-Type: application/json" -d \'{"ok":true}\' URL`, und in Skripten nutzt du **`curl -fsS URL`**, damit `curl` bei HTTP-4xx/5xx einen Exit-Code ≠ 0 liefert!',
              analogy: '`curl -v` ist wie ein Röntgenbild einer Browser-Anfrage: Du siehst jeden einzelnen Schritt vom DNS-Lookup bis zum HTTP-Statuscode.',
              takeaway: 'Merke dir die vier Flags: `-i` (Header + Body), `-I` (nur Header), `-v` (Debug/TLS), `-f` (Exit-Code ≠ 0 bei HTTP-Fehler).',
              contrast: {
                myth: 'Wenn ein Server `404 Not Found` oder `500 Internal Server Error` zurückgibt, beendet sich `curl` automatisch mit einem Fehler-Exit-Code.',
                reality: 'Standardmäßig liefert `curl` sogar bei HTTP `500` den Exit-Code `0`, weil technisch eine HTTP-Antwort ankam! Erst mit `-f` (`--fail`) wird daraus ein Fehler-Exit-Code.',
                why: 'In Healthcheck-Skripten ohne `-f` meldet ein kaputter `500`-Server sonst fälschlich „alles gesund“.',
              },
              check: {
                type: 'gap',
                prompt: 'In einem Monitoring-Skript ergänzt du `curl ___ URL`, damit HTTP-Fehler wie 500 oder 404 einen Exit-Code ungleich 0 liefern.',
                answer: ['-f', '--fail', '-fsS'],
                options: ['-f', '-c', '-x'],
                why: '`-f` (`--fail`) lässt `curl` bei HTTP-Statuscodes ≥ 400 mit einem Fehlercode abbrechen.',
              },
            },
          ],
          example: {
            problem: 'Ein interner Service `http://api.internal:8080/health` antwortet nicht. Führe eine 4-Schritte-Diagnose durch.',
            steps: [
              '**Schritt 1 (`cat /etc/hosts` & `dig`):** Prüfen, ob `api.internal` auf die richtige IP (`10.0.5.12`) aufgelöst wird.',
              '**Schritt 2 (`ping -c 3 api.internal`):** Prüfen, ob Pakete den Host erreichen und keine Route klemmt.',
              '**Schritt 3 (`ss -tulpen` auf dem Server):** Kontrollieren, ob der API-Prozess auf `0.0.0.0:8080` lauscht statt nur auf `127.0.0.1:8080`.',
              '**Schritt 4 (`curl -i http://api.internal:8080/health`):** HTTP-Statuscode (`200 OK`) und JSON-Body `{"status":"ok"}` verifizieren.',
            ],
            answer: 'Jeder Schritt schließt eine gesamte Fehlerschicht sauber aus — statt zu raten.',
            checkpoint: {
              afterStep: 2,
              question: 'Du siehst auf dem Server in `ss -tulpen` den Eintrag `LISTEN 127.0.0.1:8080`. Was ist der exakte Fix?',
              options: [
                'Die App so konfigurieren, dass sie auf `0.0.0.0:8080` (oder der internen Server-IP) lauscht (oder einen Reverse Proxy vorschalten)',
                'In `/etc/hosts` den Namen `localhost` löschen',
                'Den Port von 8080 auf 8081 ändern, aber weiter auf `127.0.0.1` bleiben',
              ],
              correct: 0,
              explain: 'Solange der Dienst an `127.0.0.1` gebunden bleibt, lehnt der Kernel jede externe Anfrage ab.',
            },
            whatIf: {
              question: 'Was, wenn `curl -i` auf Port 443 plötzlich `502 Bad Gateway` meldet?',
              answer: 'Dann ist der vordere Reverse Proxy (z. B. Nginx) erreichbar und gesund, aber der dahinterliegende Backend-Dienst (z. B. Node/Python auf Port 8080) ist abgestürzt oder nicht erreichbar!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Diagnose-Frage dem genau passenden Linux-Befehl zu.',
              groups: ['ping / dig / /etc/hosts', 'ss -tulpen / lsof', 'curl -i / -v / -f'],
              items: [
                { text: 'Auf welche IP-Adresse zeigt die Domain `portal.merkora.de`?', group: 0 },
                { text: 'Ist der Host im Netz grundsätzlich erreichbar und wie hoch ist die Latenz?', group: 0 },
                { text: 'Welcher Prozess belegt gerade Port 8080 und auf welcher IP lauscht er?', group: 1 },
                { text: 'Welchen HTTP-Statuscode und welche Response-Header liefert `/api/health`?', group: 2 },
                { text: 'Im Skript prüfen, ob ein HTTPS-Endpunkt HTTP 200 liefert (sonst Exit-Code ≠ 0)', group: 2 },
              ],
              hints: ['Netz/Namen vs. lokale Ports/Prozesse vs. HTTP-Schicht.'],
              explain: 'Jedes Werkzeug prüft eine eigene Schicht — zusammen lösen sie fast jedes Verbindungsproblem in Sekunden.',
            },
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Bringe die systematische Bottom-Up-Netzwerkdiagnose in eine sinnvolle Reihenfolge.',
              items: [
                'Grund-Erreichbarkeit der Ziel-IP testen (`ping`)',
                'Namensauflösung prüfen (`dig` und `/etc/hosts`)',
                'Offenen Port und Bind-Adresse auf dem Server prüfen (`ss -tulpen`)',
                'HTTP-Statuscode und API-Antwort verifizieren (`curl -i`)',
              ],
              hints: ['Erst Leitung/IP, dann Namen, dann Port/Prozess, dann Anwendung.'],
              explain: 'Von der Netzwerkschicht zur Anwendungsschicht zu prüfen verhindert langes Suchen am falschen Ende.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Dieses Monitoring-Skript soll Alarm schlagen, wenn `/health` HTTP `500` zurückgibt — meldet aber trotzdem immer „API gesund“! Finde den Fehler.',
              steps: [
                '#!/usr/bin/env bash',
                'URL="http://api.internal:8080/health"',
                'if curl -s "$URL" > /dev/null; then',
                '  echo "API gesund"',
                'else echo "ALARM: API gestört!" >&2; fi',
              ],
              errorIndex: 2,
              fixes: [
                'Flag `-f` (`--fail`) ergänzen: `if curl -fsS "$URL" > /dev/null; then`',
                '`> /dev/null` entfernen, sonst gibt `curl` immer 0 zurück',
                '`http://` durch `ping` ersetzen',
              ],
              correctFix: 0,
              hints: ['Welchen Exit-Code liefert `curl -s` (ohne `-f`) bei einer HTTP-500-Antwort?'],
              explain: 'Ohne `-f` liefert `curl` auch bei HTTP 404/500 den Exit-Code `0`. Erst `-fsS` lässt HTTP-Fehler sauber als Exit-Code ≠ 0 fehlschlagen.',
            },
            {
              type: 'multi',
              afterBite: 1,
              level: 2,
              prompt: 'Welche Aussagen zu `/etc/hosts`, Ports und Netzwerk-Tools sind korrekt?',
              options: [
                'Ein Eintrag in `/etc/hosts` kann einen Hostnamen lokal auf eine feste IP-Adresse abbilden',
                'Ein Dienst auf `0.0.0.0:8080` lauscht auf allen Netzwerk-Schnittstellen des Rechners',
                'Wenn `ping` blockiert ist, kann eine Website über HTTPS (Port 443) trotzdem erreichbar sein',
                '`ss -tulpen` löscht automatisch alle Prozesse, die Port 80 belegen',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Ist `ss` ein reines Diagnose-Tool?'],
              explain: '`ss` liest nur den Socket-Status und beendet niemals Prozesse. Die anderen drei Aussagen sind wichtige Praxis-Fakten.',
            },
            {
              type: 'terminal',
              afterBite: 2,
              level: 3,
              prompt: 'Mission: Führe eine komplette Mini-Diagnose im Terminal aus: (1) Pinge `api.internal`, (2) rufe `http://api.internal:8080/health` mit `curl` auf und (3) prüfe die lokale Host-Tabelle `hosts.local` mit `cat`.',
              cwd: '/home/learner',
              files: {
                'hosts.local': '127.0.0.1 localhost\n10.0.5.12 api.internal\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'ping', label: 'ping ausgeführt' },
                { kind: 'commandRan', pattern: 'curl', label: 'curl ausgeführt' },
                { kind: 'outputContains', text: '"status":"ok"', label: 'Health-Antwort per curl empfangen' },
                { kind: 'outputContains', text: '10.0.5.12', label: 'IP-Zuordnung in hosts.local geprüft' },
              ],
              solution: 'ping api.internal && curl http://api.internal:8080/health && cat hosts.local',
              hints: ['Tippe nacheinander (oder mit `&&`): `ping api.internal`, `curl http://api.internal:8080/health` und `cat hosts.local`.'],
              explain: 'Netz, HTTP-Endpunkt und lokale Host-Zuordnung in drei kurzen Terminal-Schritten verifiziert!',
            },
          ],
        }),
      },

      /* ---------- Lektion 18 ---------- */
      {
        id: 'slnx-l18',
        title: 'SSH-Schlüssel (Public/Private Key), ~/.ssh/config, scp/rsync & sichere Remote-Arbeit',
        goal: 'Asymmetrische SSH-Schlüssel korrekt einsetzen und härten, `~/.ssh/config` für bequeme Server-Aliase konfigurieren und Dateien effizient mit `scp` sowie `rsync` übertragen.',
        set: makeSet('slnx-l18-set', now, {
          kind: 'software',
          topic: 'SSH-Keys, ~/.ssh/config & Dateiübertragung mit scp/rsync',
          intro: 'Passwörter auf Servern sind ein Magnet für Brute-Force-Bots — mit Ed25519-Schlüsseln, `~/.ssh/config` und `rsync` arbeitest du gleichzeitig sicherer und dreimal schneller.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Passwortloser & gehärteter Serverzugang',
            role: 'DevOps-Engineer',
            setting: 'In `/var/log/auth.log` tauchen hunderte fehlgeschlagene Passwort-Logins auf. Du stellst den Zugang auf SSH-Keys um und richtest einen schnellen Sync-Workflow ein.',
            goal: 'Public/Private-Key-Prinzip sicher umsetzen, Dateirechte (`600`) härten, `~/.ssh/config` strukturieren und `rsync` richtig parametrieren.',
          },
          glossary: [
            { term: 'Public Key (.pub)', def: 'Der öffentliche Schlüssel — darf geteilt werden und gehört auf den Zielserver in `~/.ssh/authorized_keys`.' },
            { term: 'Private Key (id_ed25519)', def: 'Der geheime Schlüssel auf deinem lokalen Rechner — verlässt dein Gerät niemals und verlangt zwingend `chmod 600`!' },
            { term: '~/.ssh/config', def: 'Lokale SSH-Konfigurationsdatei für kurze Server-Aliase (z. B. `ssh prod` statt `ssh -i ~/.ssh/prod_key -p 2222 deploy@203.0.113.10`).' },
            { term: 'rsync (-avz)', def: 'Intelligentes Synchronisations-Tool über SSH: kopiert nur geänderte Dateien/Blöcke, bewahrt Rechte (`-a`) und komprimiert (`-z`).' },
          ],
          commands: [
            { cmd: 'ssh-keygen -t ed25519 -C "name@team"', where: 'Lokales Terminal', desc: 'Erzeugt ein modernes, schnelles Ed25519-Schlüsselpaar' },
            { cmd: 'chmod 600 ~/.ssh/id_ed25519', where: 'Lokales Terminal', desc: 'Schützt den Private Key streng (nur Besitzer darf lesen/schreiben)' },
            { cmd: 'ssh-copy-id user@server', where: 'Lokales Terminal', desc: 'Installiert den Public Key sauber in `~/.ssh/authorized_keys` auf dem Server' },
            { cmd: 'rsync -avz --dry-run ./dist/ prod:/srv/app/', where: 'Lokales Terminal', desc: 'Simuliert inkrementellen Datei-Sync über SSH vor der echten Ausführung' },
          ],
          hook: {
            title: 'Erst tippen: Welcher Schlüssel kommt auf den Server?',
            text: 'Du hast mit `ssh-keygen -t ed25519` zwei Dateien erzeugt: `id_ed25519` (ohne Endung) und `id_ed25519.pub`. Welche davon kopierst du auf den Remote-Server?',
            analogy: 'Der Public Key ist das Vorhängeschloss, das du an jede Server-Tür hängst; der Private Key ist der einzige passende Schlüssel in deiner Hosentasche.',
            check: {
              type: 'choice',
              q: 'Welche Datei gehört auf den Zielserver in `~/.ssh/authorized_keys`?',
              options: [
                'Nur der Public Key (`id_ed25519.pub`) — der Private Key (`id_ed25519`) bleibt streng lokal!',
                'Der Private Key (`id_ed25519`), damit der Server dich erkennen kann',
                'Beide Dateien zusammen in ein ZIP-Archiv',
              ],
              correct: 0,
              why: 'Nur der `.pub`-Schlüssel (das „Schloss“) liegt auf dem Server; der Private Key verlässt niemals deinen Rechner.',
            },
          },
          figures: [
            {
              caption: 'So funktioniert der sichere SSH-Handshake — der Private Key wird niemals übers Netz gesendet!',
              diagram: sshKeyAuthDiagram,
            },
            {
              caption: 'Wann `scp` genügt und wann `rsync` haushoch überlegen ist.',
              diagram: {
                type: 'compare',
                title: 'scp vs. rsync über SSH',
                columns: [
                  {
                    title: 'scp (Secure Copy)',
                    items: [
                      'Simpel für 1–2 einzelne Dateien',
                      'Überträgt Datei immer komplett neu',
                      'Syntax wie cp: scp a.txt prod:/tmp/',
                      'Kein eingebauter --dry-run',
                    ],
                  },
                  {
                    title: 'rsync -avz',
                    items: [
                      'Überträgt nur geänderte Teile (Delta)',
                      'Perfekt für große Ordner & Deploys',
                      'Bewahrt Rechte & Zeitstempel (-a)',
                      'Sicher testen mit --dry-run (-n)!',
                    ],
                  },
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'SSH-Verzeichnis & Schlüsselrechte prüfen',
              cwd: '/home/learner/.ssh',
              files: {
                'id_ed25519': '-----BEGIN OPENSSH PRIVATE KEY-----\nDEMO-KEY\n',
                'id_ed25519.pub': 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5 demo@merkora\n',
                'config': 'Host prod\n  HostName 203.0.113.10\n  User deploy\n  IdentityFile ~/.ssh/id_ed25519\n',
              },
              starter: 'ls -la',
              ask: 'Sieh dir mit `ls -la` die aktuellen Rechte von `id_ed25519` an und lies `config` mit `cat config`. Warum würde OpenSSH einen Private Key mit `rw-r--r--` ablehnen?',
            },
          ],
          bites: [
            {
              title: 'Public vs. Private Key & strenge Rechte (`chmod 600`)',
              text: 'Bei der **SSH-Key-Authentifizierung** erzeugst du lokal mit `ssh-keygen -t ed25519` ein Schlüsselpaar: Den **Public Key (`id_ed25519.pub`)** hinterlegst du auf dem Server in `~/.ssh/authorized_keys` (am bequemsten mit `ssh-copy-id`). Beim Login stellt der Server eine mathematische Aufgabe (Challenge), die nur dein lokaler **Private Key (`id_ed25519`)** signieren kann — der Private Key verlässt also *niemals* deinen Computer! OpenSSH erzwingt strenge Dateirechte: `~/.ssh` braucht `700`, der Private Key zwingend **`600`** (`-rw-------`), sonst verweigert `ssh` mit `UNPROTECTED PRIVATE KEY FILE` den Dienst.',
              analogy: 'Wenn jeder Mitbewohner deinen Hausschlüssel kopieren dürfte (`644`), sperrt OpenSSH vorsichtshalber selbst das Schloss.',
              takeaway: '`.pub` auf den Server (`authorized_keys`), Private Key lokal mit `chmod 600` (und Passphrase!) schützen.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Warum lehnt `ssh` einen Private Key mit Dateirechten `644` (`-rw-r--r--`) ab?',
                options: [
                  'Weil andere Benutzer auf dem Rechner den geheimen Schlüssel lesen könnten — erforderlich ist `600` (`-rw-------`)',
                  'Weil Private Keys das Execute-Bit (`755`) brauchen',
                  'Weil nur `.pub`-Dateien das Recht `600` haben dürfen',
                ],
                correct: 0,
                why: '`644` gibt Gruppe und Anderen Leserecht (`r`). Für den Private Key akzeptiert OpenSSH nur `600` (oder `400`).',
              },
            },
            {
              title: 'Bequem & fehlerfrei mit `~/.ssh/config`',
              text: 'Niemand will sich jeden Tag `ssh -i ~/.ssh/merkora_prod -p 2222 deploy@203.0.113.10` merken. In **`~/.ssh/config`** legst du sprechende Blöcke an: `Host prod`, `HostName 203.0.113.10`, `User deploy`, `Port 2222`, `IdentityFile ~/.ssh/merkora_prod`. Danach funktioniert **`ssh prod`** genauso wie **`scp`** und **`rsync`** mit dem kurzen Alias `prod`! Ein weiterer Sicherheits-Profi-Tipp: Auf dem Server in `/etc/ssh/sshd_config` schaltet man nach erfolgreichem Key-Test `PasswordAuthentication no` und `PermitRootLogin no` ein.',
              analogy: '`~/.ssh/config` ist die Kurzwahltaste am Telefon — ein Wort (`prod`) wählt IP, Port, Benutzer und passenden Schlüssel automatisch.',
              takeaway: 'Einmal sauber in `~/.ssh/config` hinterlegt, nutzen `ssh`, `scp`, `rsync` und sogar `git` alle denselben Kurz-Alias.',
              check: {
                type: 'tf',
                statement: 'Einträge in `~/.ssh/config` gelten nur für den Befehl `ssh`, aber nicht für `scp` oder `rsync`.',
                answer: false,
                why: 'Falsch! Sowohl `scp` als auch `rsync` (über SSH) lesen `~/.ssh/config` automatisch mit und verstehen deine `Host`-Aliase.',
              },
            },
            {
              title: 'Dateien übertragen: `scp` vs. `rsync -avz` & die Trailing-Slash-Falle',
              text: 'Für eine einzelne Datei reicht `scp config.yml prod:/srv/app/`. Sobald du ganze Projektordner oder Backups synchronisierst, ist **`rsync -avz`** um Welten besser: `-a` (archive: rekursiv + Rechte + Zeitstempel), `-v` (verbose), `-z` (komprimiert unterwegs) — und es überträgt nur geänderte Blöcke! **Berüchtigte `rsync`-Falle:** Der abschließende Schrägstrich `/` am Quellordner verändert das Ziel! `rsync -avz dist/ prod:/srv/app/` kopiert den *Inhalt* von `dist` direkt nach `/srv/app/`; `rsync -avz dist prod:/srv/app/` legt dagegen `/srv/app/dist/` an. Teste daher riskante Syncs (besonders mit `--delete`) immer zuerst mit **`--dry-run`**!',
              analogy: '`--dry-run` ist die Generalprobe ohne scharfe Munition: `rsync` druckt genau auf, was es kopieren oder löschen *würde*, ohne ein einziges Byte anzufassen.',
              takeaway: 'Für Ordner-Syncs `rsync -avz`, vor `--delete` immer `--dry-run`, und auf den abschließenden `/` bei der Quelle achten!',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Mit der Option `rsync -avz ___ --delete ./dist/ prod:/srv/app/` prüfst du gefahrlos, welche Dateien geändert oder gelöscht würden, ohne etwas anzufassen.',
                answer: ['--dry-run', '-n'],
                options: ['--dry-run', '--force', '--chmod'],
                why: '`--dry-run` (kurz `-n`) simuliert den kompletten Sync-Lauf ohne Schreib- oder Löschvorgänge.',
              },
            },
          ],
          example: {
            problem: 'Richte den Alias `prod` in `~/.ssh/config` ein und synchronisiere den lokalen Build-Ordner `./dist/` sicher auf `/srv/webapp/` auf dem Server.',
            code: '# ~/.ssh/config\nHost prod\n  HostName 203.0.113.10\n  User deploy\n  IdentityFile ~/.ssh/id_ed25519\n\n# 1. Probelauf (ändert nichts):\nrsync -avz --dry-run ./dist/ prod:/srv/webapp/\n# 2. Echter Sync:\nrsync -avz ./dist/ prod:/srv/webapp/',
            steps: [
              'In `~/.ssh/config` verbindet der Alias `prod` Hostname, User und Private Key.',
              'Zuerst läuft `rsync -avz --dry-run ./dist/ prod:/srv/webapp/` zur gefahrlosen Kontrolle aller Dateipfade.',
              'Durch den `/` am Ende von `./dist/` landen `index.html` & Co. direkt in `/srv/webapp/` (nicht in `/srv/webapp/dist/`).',
              'Nach positiver Prüfung wird `--dry-run` entfernt und nur geänderte Dateien werden komprimiert über SSH übertragen.',
            ],
            answer: 'Schneller, inkrementeller, key-gesicherter Deploy ohne Passworttippen.',
            checkpoint: {
              afterStep: 2,
              question: 'Was passiert, wenn du statt `./dist/` aus Versehen `./dist` (ohne `/` am Ende) als Quelle angibst?',
              options: [
                '`rsync` legt auf dem Server den Unterordner `/srv/webapp/dist/` an statt den Inhalt direkt nach `/srv/webapp/` zu legen',
                '`rsync` verweigert die Ausführung mit einem Syntaxfehler',
                'Es werden nur versteckte Dateien kopiert',
              ],
              correct: 0,
              explain: 'In `rsync` heißt `ordner/` „Inhalt von ordner“, während `ordner` „den Ordner selbst samt Inhalt“ bedeutet.',
            },
            whatIf: {
              question: 'Was solltest du niemals tun, bevor du deinen SSH-Key-Zugang getestet hast?',
              answer: 'Niemals `PasswordAuthentication no` aktivieren und die aktuelle SSH-Sitzung schließen, bevor du in einem *zweiten* Terminalfenster erfolgreich geprüft hast, dass der Key-Login wirklich klappt — sonst sperrst du dich aus!',
            },
          },
          bossIndex: 4,
          tasks: [
            makeLabelTask(
              'Beschrifte die fehlenden Schritte der SSH-Public-Key-Authentifizierung.',
              sshKeyAuthDiagram,
              [1, 2, 3, 4],
              ['Der Server prüft authorized_keys, sendet eine Challenge, der Client signiert mit seinem Private Key.'],
              'Der Private Key bleibt immer lokal — über das Netzwerk wandern nur Challenge und Signatur.',
            ),
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Datei oder Einstellung ihrem richtigen Ort zu: Lokal auf deinem Rechner oder auf dem Remote-Server?',
              groups: ['Bleibt streng lokal (dein Rechner)', 'Gehört auf den Remote-Server'],
              items: [
                { text: 'Private Key (`~/.ssh/id_ed25519` mit `chmod 600`)', group: 0 },
                { text: 'Komfort-Aliase in `~/.ssh/config`', group: 0 },
                { text: 'Dein Public Key in `~/.ssh/authorized_keys`', group: 1 },
                { text: 'SSH-Daemon-Härtung (`PasswordAuthentication no` in `/etc/ssh/sshd_config`)', group: 1 },
              ],
              hints: ['Wo wohnt dein geheimer Schlüssel und deine Kurzwahl-Config? Wo prüft der SSH-Server beim Einloggen?'],
              explain: 'Diese klare Trennung verhindert die gefährlichste Anfängerfalle (Private Key auf Server hochladen).',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Nach dem Anlegen von `~/.ssh/config` meldet `ssh prod` einen Fehler über unsichere Rechte und falschen Key. Finde die gravierendste Sicherheits- und Funktionsfalle!',
              steps: [
                'Host prod',
                '  HostName 203.0.113.10',
                '  User deploy',
                '  IdentityFile ~/.ssh/id_ed25519.pub',
              ],
              errorIndex: 3,
              fixes: [
                'Auf den privaten Schlüssel zeigen (ohne `.pub`): `IdentityFile ~/.ssh/id_ed25519`',
                'Den `User` auf `root` ändern',
                '`HostName` durch `localhost` ersetzen',
              ],
              correctFix: 0,
              hints: ['Mit welchem Teil des Schlüsselpaars signiert dein lokaler SSH-Client die Challenge?'],
              explain: '`IdentityFile` muss auf den lokalen **Private Key** (`id_ed25519`, ohne `.pub`) verweisen — nur der kann signieren.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Vervollständige den sicheren SSH- & Sync-Workflow.',
              text: 'Ein moderner Schlüssel wird mit `ssh-keygen -t {{1}}` erstellt. Den Private Key schützt du lokal mit `chmod {{2}}`. Vor einem destruktiven `rsync --delete` machst du immer erst einen Probelauf mit `{{3}}`.',
              gaps: [['ed25519'], ['600'], ['--dry-run', '-n']],
              distractors: ['777', 'md5', '--force'],
              hints: ['Moderner elliptischer Kurven-Algorithmus, Nur-Besitzer-Rechte, Probelauf-Flag.'],
              explain: '`ed25519`, `chmod 600` und `--dry-run` sind drei zeitlose Standards für sichere Serverarbeit.',
            },
            {
              type: 'terminal',
              afterBite: 0,
              level: 3,
              prompt: 'Mission: In `/home/learner/.ssh` liegt dein neuer Private Key `id_ed25519`, aber er hat noch zu offene Standardrechte (`rw-r--r--`). Härte ihn auf Modus `600` und verifiziere das Ergebnis (`-rw-------`) mit `ls -l id_ed25519`.',
              cwd: '/home/learner/.ssh',
              files: {
                'id_ed25519': '-----BEGIN OPENSSH PRIVATE KEY-----\nDEMO-KEY\n',
                'id_ed25519.pub': 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5 demo@merkora\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'chmod 600', label: 'chmod 600 ausgeführt' },
                { kind: 'outputContains', text: '-rw-------', label: 'Private Key auf -rw------- gehärtet' },
              ],
              solution: 'chmod 600 id_ed25519 && ls -l id_ed25519',
              hints: ['Führe `chmod 600 id_ed25519` aus und prüfe das Ergebnis mit `ls -l id_ed25519`.'],
              explain: 'Erst mit `-rw-------` (Modus `600`) akzeptiert OpenSSH deinen Private Key für Verbindungen.',
            },
          ],
        }),
      },

      /* ---------- Lektion 19 ---------- */
      {
        id: 'slnx-l19',
        title: 'Dienste & Logs: systemd (systemctl status/restart/enable), journalctl & Log-Rotation',
        goal: 'Hintergrunddienste mit `systemctl` sicher verwalten, `start` vs. `enable` und `restart` vs. `reload` unterscheiden, Dienst-Logs mit `journalctl` gezielt filtern und Platten-Vollaufen durch `logrotate` verhindern.',
        set: makeSet('slnx-l19-set', now, {
          kind: 'software',
          topic: 'systemd, systemctl, journalctl & Log-Rotation',
          intro: 'Auf modernen Linux-Servern hält `systemd` deine Webserver, Datenbanken und APIs am Leben — wer `systemctl` und `journalctl` beherrscht, findet Dienstfehler in Sekunden.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Die API startet nach dem Server-Neustart nicht wieder!',
            role: 'Linux-Systemadministrator',
            setting: 'Nach einem nächtlichen Kernel-Reboot bleiben alle Kunden auf einer Fehlerseite hängen: Der neue Service `merkora-api.service` lief gestern wunderbar, aber heute ist er tot.',
            goal: 'Den Unterschied zwischen `start` und `enable` aufklären, die Service-Logs per `journalctl` analysieren und Log-Rotation absichern.',
          },
          glossary: [
            { term: 'systemd & Unit-Datei', def: 'Das zentrale Init- und Dienst-System moderner Linux-Distributionen (PID 1). Dienste werden in `.service`-Unit-Dateien unter `/etc/systemd/system/` beschrieben.' },
            { term: 'start vs. enable', def: '`start` startet den Dienst *jetzt sofort*; `enable` aktiviert den *automatischen Start beim Booten*. `enable --now` erledigt beides zusammen.' },
            { term: 'journalctl', def: 'Abfragewerkzeug für das strukturierte binäre systemd-Journal — filtert bequem nach Dienst (`-u`), Zeit (`--since`), Priorität (`-p err`) und Live-Stream (`-f`).' },
            { term: 'logrotate', def: 'Automatischer Dienst, der wachsende Logdateien regelmäßig rotiert (umbenennt), komprimiert (`.gz`) und alte Stände löscht, damit `/` nie vollläuft.' },
          ],
          commands: [
            { cmd: 'systemctl status merkora-api', where: 'Terminal', desc: 'Zeigt Laufzustand (`active`/`failed`), PID, Speicher und die letzten Logzeilen' },
            { cmd: 'systemctl enable --now merkora-api', where: 'Terminal (sudo)', desc: 'Aktiviert Autostart beim Booten UND startet den Dienst sofort' },
            { cmd: 'systemctl daemon-reload', where: 'Terminal (sudo)', desc: 'Lädt geänderte `.service`-Unit-Dateien neu ein' },
            { cmd: 'journalctl -u merkora-api -p err --since "1 hour ago"', where: 'Terminal', desc: 'Filtert Fehler-Logs genau eines Dienstes aus der letzten Stunde' },
          ],
          hook: {
            title: 'Erst tippen: Dienst lief gestern, nach Neustart ist er tot — warum?',
            text: 'Gestern hast du deinen neuen Dienst mit `sudo systemctl start merkora-api` gestartet und erfolgreich getestet. Nach einem Server-Neustart heute Morgen läuft er nicht mehr. Was wurde vergessen?',
            analogy: '`start` schaltet die Kaffeemaschine einmalig ein; `enable` stellt die Zeitschaltuhr so ein, dass sie jeden Morgen von selbst angeht.',
            check: {
              type: 'choice',
              q: 'Welcher Befehl hätte dafür gesorgt, dass `merkora-api` nach dem Reboot automatisch startet?',
              options: [
                '`sudo systemctl enable merkora-api` (oder direkt `enable --now`)',
                '`sudo systemctl reload merkora-api`',
                '`sudo systemctl status merkora-api`',
              ],
              correct: 0,
              why: '`start` startet nur für die laufende Sitzung; erst `enable` legt den Symlink für den automatischen Start beim Booten an.',
            },
          },
          figures: [
            {
              caption: 'Der saubere Lebenszyklus einer eigenen systemd-Unit — kein Schritt darf fehlen.',
              diagram: systemdServiceCycleDiagram,
            },
            {
              caption: 'Die wichtigsten `systemctl`-Aktionen sauber auseinandergehalten.',
              diagram: {
                type: 'table',
                title: 'systemctl-Befehle im direkten Vergleich',
                headers: ['Befehl', 'Wirkung JETZT', 'Wirkung nach Reboot'],
                rows: [
                  ['start / stop', 'Startet / stoppt sofort', 'Unverändert'],
                  ['enable / disable', 'Unverändert (läuft nicht los!)', 'Autostart an / aus'],
                  ['enable --now', 'Startet sofort', 'Autostart aktiviert'],
                  ['restart', 'Stoppt & startet Prozess neu', 'Unverändert'],
                  ['reload', 'Lädt Config ohne Verbindungsabbruch', 'Unverändert'],
                ],
              },
            },
          ],
          labs: [
            {
              type: 'regex',
              pattern: 'ERROR.*(postgres|503)',
              flags: 'gm',
              sample: 'Mar 12 09:01:02 srv api[410]: INFO Service started on port 8080\nMar 12 09:04:15 srv api[410]: WARN Slow query 1420ms\nMar 12 09:05:01 srv api[410]: ERROR Connection refused to postgres:5432\nMar 12 09:05:02 srv api[410]: ERROR Healthcheck failed (503)',
              ask: 'Übe Log-Filter-Muster im RegEx-Labor: Teste `ERROR.*` oder `WARN|ERROR`, wie du sie auch bei `journalctl -u api -g "PATTERN"` einsetzt!',
            },
          ],
          bites: [
            {
              title: '`systemctl`: `start` vs. `enable` und `restart` vs. `reload`',
              text: 'Unter Linux verwaltet **`systemd`** Dienste (Daemons) über `systemctl`. Merke dir zwei goldene Unterscheidungen: Erstens trennt `systemd` strikt zwischen **jetzigem Laufzustand** (`start`, `stop`, `restart`) und **Autostart beim Booten** (`enable`, `disable`). Wer beides auf einmal will, tippt **`sudo systemctl enable --now dienst`**. Zweitens: **`reload`** weist einen Dienst (wie Nginx) an, eine geänderte Konfiguration *ohne* Verbindungsabbruch einzulesen, während **`restart`** den Prozess komplett beendet und neu startet. Und nach jeder Bearbeitung einer `.service`-Datei selbst musst du **`sudo systemctl daemon-reload`** ausführen, damit `systemd` die geänderte Unit einliest!',
              analogy: '`reload` tauscht beim laufenden Restaurant die Speisekarte aus; `restart` schließt kurz die Tür, schickt alle Gäste raus und macht neu auf.',
              takeaway: '`start` = jetzt, `enable` = nach Reboot, `reload` = Config sanft neu laden, `daemon-reload` = geänderte `.service`-Datei einlesen.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Du hast eine `.service`-Datei bearbeitet (z. B. `Restart=on-failure` ergänzt). Was musst du ausführen, bevor `systemctl restart` die neue Unit-Datei verwendet?',
                options: [
                  '`sudo systemctl daemon-reload`',
                  '`sudo systemctl status`',
                  '`sudo systemctl disable`',
                ],
                correct: 0,
                why: '`systemd` hält Unit-Dateien im Arbeitsspeicher — erst `daemon-reload` liest Änderungen an `.service`-Dateien neu ein.',
              },
            },
            {
              title: 'Logs gezielt auswerten mit `journalctl`',
              text: 'Statt dutzende Textdateien manuell zu durchsuchen, sammelt `systemd-journald` die `stdout`- und `stderr`-Ausgaben deiner Dienste zentral. Mit **`journalctl -u merkora-api`** siehst du ausschließlich Logs dieses Dienstes. Kombiniere gezielte Filter für blitzschnelle Diagnose: **`-f`** folgt neuen Zeilen live (wie `tail -f`), **`-n 50`** zeigt die letzten 50 Zeilen, **`-p err`** filtert ab Schweregrad Error, **`--since "15 min ago"`** grenzt den Zeitraum ein, und **`-b`** zeigt nur Logs seit dem letzten Systemstart.',
              analogy: '`journalctl` ohne Filter ist ein Feuerwehrschlauch; mit `-u dienst --since "10 min ago" -p err` wird daraus ein chirurgischer Laser.',
              takeaway: 'Die Profi-Kombination im Störfall: `journalctl -u <dienst> -n 100 --no-pager` oder live `journalctl -u <dienst> -f`.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'gap',
                prompt: 'Mit `journalctl ___ nginx -f` zeigst du die Live-Logs ausschließlich für den Dienst `nginx` an.',
                answer: ['-u'],
                options: ['-u', '-p', '-b'],
                why: '`-u` (`--unit`) filtert das Journal auf genau eine systemd-Unit.',
              },
            },
            {
              title: 'Schutz vor vollen Festplatten: `logrotate` & Journal-Limits',
              text: 'Einer der häufigsten Gründe für nächtliche Serverausfälle ist eine zu **100 % volle Festplatte (`No space left on device`)** — oft verursacht durch ungebremste Logdateien! Deshalb läuft auf Linux-Servern **`logrotate`** (konfiguriert in `/etc/logrotate.d/`): Es benennt volle Logs nach Zeit oder Größe um (`app.log` → `app.log.1.gz`), komprimiert sie und löscht z. B. alles älter als 14 Tage. Für das binäre systemd-Journal setzt du in `/etc/systemd/journald.conf` eine Obergrenze wie `SystemMaxUse=500M` (oder räumst akut mit `journalctl --vacuum-size=200M` auf).',
              analogy: 'Ohne `logrotate` sammelst du jede einzelne Tageszeitung für immer im Flur, bis sich die Haustür nicht mehr öffnen lässt.',
              takeaway: 'Jeder Dienst mit eigenen Logdateien braucht eine `logrotate`-Regel (und `journald` ein `SystemMaxUse`-Limit).',
              pitfall: 'Wenn ein Prozess eine große Logdatei offen hält und du sie nur mit `rm` löschst, bleibt der Speicherplatz belegt, bis der Prozess neu geladen oder `copytruncate` in `logrotate` genutzt wird!',
              check: {
                type: 'tf',
                statement: '`logrotate` verhindert, dass wachsende Text-Logdateien die Server-Festplatte komplett füllen, indem es Logs regelmäßig archiviert, komprimiert und alte Generationen entfernt.',
                answer: true,
                why: 'Genau dafür sorgt `logrotate` — vollautomatisch per täglichem Timer/Cronjob.',
              },
            },
          ],
          example: {
            problem: 'Ein eigener Node/Python-Dienst `merkora-api.service` soll automatisch beim Booten starten, bei Absturz nach 5 Sekunden neu anlaufen und sauber im Journal protokolliert werden.',
            code: '# /etc/systemd/system/merkora-api.service\n[Unit]\nDescription=Merkora API Service\nAfter=network.target\n\n[Service]\nUser=deploy\nWorkingDirectory=/srv/merkora-api\nExecStart=/usr/bin/node /srv/merkora-api/server.js\nRestart=on-failure\nRestartSec=5\n\n[Install]\nWantedBy=multi-user.target',
            steps: [
              'Im Block `[Unit]` sorgt `After=network.target` dafür, dass zuerst das Netzwerk bereitsteht.',
              'Im Block `[Service]` läuft der Dienst mit Least Privilege (`User=deploy` statt `root`) und startet dank `Restart=on-failure` nach Abstürzen automatisch neu.',
              'Im Block `[Install]` ermöglicht `WantedBy=multi-user.target` den Autostart per `systemctl enable`.',
              'Aktivierung im Terminal: `sudo systemctl daemon-reload && sudo systemctl enable --now merkora-api && systemctl status merkora-api`.',
            ],
            answer: 'Selbstheilender, nicht-privilegierter Linux-Dienst mit Autostart und sauberem `journalctl`-Logging.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum steht im `[Service]`-Block `User=deploy` statt den Dienst einfach als `root` laufen zu lassen?',
              options: [
                'Nach dem Prinzip minimaler Rechte (Least Privilege): Ein kompromittierter API-Prozess hat so keine Root-Kontrolle über das ganze System',
                'Weil `systemd` Dienste als `root` technisch verbietet',
                'Weil `journalctl` nur Benutzer mit Namen `deploy` protokolliert',
              ],
              correct: 0,
              explain: 'Anwendungsprozesse gehören immer auf einen dedizierten, unprivilegierten Benutzer.',
            },
            whatIf: {
              question: 'Was siehst du, wenn die API wegen einer fehlenden Datenbank sofort wieder abstürzt?',
              answer: '`systemctl status merkora-api` zeigt `activating (auto-restart)` oder `failed`, und `journalctl -u merkora-api -n 30` zeigt sofort die exakte Fehlermeldung (z. B. `Connection refused to postgres:5432`).',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Du hast eine neue Unit-Datei `/etc/systemd/system/merkora-api.service` gespeichert. Bringe die Aktivierungsschritte in die richtige Reihenfolge.',
              items: [
                'sudo systemctl daemon-reload',
                'sudo systemctl enable --now merkora-api',
                'systemctl status merkora-api',
                'journalctl -u merkora-api -n 20',
              ],
              hints: ['Erst systemd die neue Datei einlesen lassen, dann aktivieren & starten, dann Status & Logs prüfen.'],
              explain: '`daemon-reload` → `enable --now` → `status` → `journalctl` ist der perfekte Standard-Ablauf.',
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Ordne jeden Befehl seiner genauen Aufgabe bei `systemd` und Logging zu.',
              groups: ['Dienst-Steuerung (systemctl)', 'Log-Analyse (journalctl)', 'Speicherplatz-Schutz'],
              items: [
                { text: 'sudo systemctl reload nginx (Config ohne Downtime neu laden)', group: 0 },
                { text: 'sudo systemctl enable --now api (Autostart + Sofortstart)', group: 0 },
                { text: 'journalctl -u api -p err --since "30 min ago"', group: 1 },
                { text: 'journalctl -u api -f (Live-Log verfolgen)', group: 1 },
                { text: 'logrotate & SystemMaxUse=500M in journald.conf', group: 2 },
              ],
              hints: ['Steuern, filtern oder Plattenplatz schützen.'],
              explain: 'Mit diesen drei Bereichen hältst du produktive Linux-Dienste stabil und beobachtbar.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Ein Kollege richtet einen neuen Dienst ein und wundert sich, warum der Dienst zwar nach dem nächsten Reboot startet, aber *jetzt* sofort nicht erreichbar ist. Finde den Fehler!',
              steps: [
                'sudo cp merkora-api.service /etc/systemd/system/',
                'sudo systemctl daemon-reload',
                'sudo systemctl enable merkora-api',
                'curl -i http://localhost:8080/health',
              ],
              errorIndex: 2,
              fixes: [
                'Entweder `sudo systemctl enable --now merkora-api` nutzen oder zusätzlich `sudo systemctl start merkora-api` ausführen',
                '`daemon-reload` ganz weglassen',
                '`systemctl enable` durch `systemctl disable` ersetzen',
              ],
              correctFix: 0,
              hints: ['Startet `systemctl enable` ohne `--now` den Dienst sofort?'],
              explain: '`enable` allein aktiviert nur den Autostart für künftige Reboots — erst `--now` oder ein zusätzliches `start` startet den Dienst sofort.',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Welche Aussagen zu `journalctl` und `logrotate` treffen zu?',
              options: [
                '`journalctl -u dienst -f` zeigt neue Logeinträge des Dienstes in Echtzeit an',
                '`journalctl -b` begrenzt die Ausgabe auf den aktuellen Systemstart (Boot)',
                'Ohne Log-Rotation oder Journal-Limit können wachsende Logs die Festplatte komplett füllen',
                '`systemctl reload` startet den kompletten Linux-Server neu',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Lädt `reload` nur die Dienst-Konfiguration oder bootet es den Server neu?'],
              explain: '`systemctl reload` lädt nur die Konfiguration eines einzelnen Dienstes sanft neu — niemals den ganzen Server!',
            },
            {
              type: 'terminal',
              afterBite: 1,
              level: 3,
              prompt: 'Mission: Du hast einen Journal-Export in `/home/learner/varlog/api.journal`. Filtere mit `grep -n ERROR api.journal` alle Fehlerzeilen samt Zeilennummer nach `db-incident.log` und gib `db-incident.log` mit `cat` aus.',
              cwd: '/home/learner/varlog',
              files: {
                'api.journal': 'Mar 12 09:01:02 srv api[410]: INFO Service started on port 8080\nMar 12 09:04:15 srv api[410]: WARN Slow query 1420ms\nMar 12 09:05:01 srv api[410]: ERROR Connection refused to postgres:5432\nMar 12 09:05:02 srv api[410]: ERROR Healthcheck failed (503)\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'grep', label: 'Journal mit grep gefiltert' },
                { kind: 'fileContains', path: 'db-incident.log', text: 'postgres:5432', label: 'Datenbankfehler in db-incident.log gesichert' },
                { kind: 'outputContains', text: 'Healthcheck failed', label: 'Ergebnis per cat geprüft' },
              ],
              solution: 'grep -n ERROR api.journal > db-incident.log && cat db-incident.log',
              hints: ['Nutze `grep -n ERROR api.journal > db-incident.log && cat db-incident.log`.'],
              explain: 'In Sekunden ist klar: Ursache des 503-Healthcheck-Fehlers ist `Connection refused to postgres:5432`!',
            },
          ],
        }),
      },

      /* ---------- Lektion 20 ---------- */
      {
        id: 'slnx-l20',
        title: 'Docker & Container-Grundlagen: Images vs. Container, Dockerfile, Volumes & Ports',
        goal: 'Images sauber von Containern trennen, ein produktionstaugliches `Dockerfile` mit Layer-Caching verstehen, Ports (`-p`) richtig abbilden und Daten dauerhaft mit Volumes sichern.',
        set: makeSet('slnx-l20-set', now, {
          kind: 'software',
          topic: 'Docker: Images, Container, Dockerfile, Volumes & Ports',
          intro: '„Auf meinem Laptop läuft es!“ — Container beenden diesen Satz für immer, indem sie deine App samt passender Laufzeitumgebung isoliert und portabel verpacken.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Erster Produktions-Container ohne Datenverlust',
            role: 'Backend- & DevOps-Entwickler',
            setting: 'Eine Web-App soll per Docker auf einem Linux-Server laufen. Beim ersten Test waren nach einem Container-Neustart plötzlich alle Datenbank-Daten weg und der Port von außen nicht erreichbar.',
            goal: 'Dockerfile-Layer optimieren, Port-Mapping (`-p Host:Container`) korrekt setzen und Daten per Named Volume dauerhaft schützen.',
          },
          glossary: [
            { term: 'Docker Image', def: 'Eine unveränderliche, geschichtete Vorlage (Blueprint) mit Betriebssystem-Basis, Abhängigkeiten und Anwendungscode — gebaut aus einem `Dockerfile`.' },
            { term: 'Docker Container', def: 'Ein laufender, isolierter Prozess (Instanz), der auf Basis eines Images startet und standardmäßig ein vergängliches (ephemeres) Dateisystem besitzt.' },
            { term: 'Port-Mapping (-p Host:Container)', def: 'Veröffentlicht einen Port aus dem isolierten Container auf dem Host-Rechner, z. B. `-p 8080:3000` (Host 8080 → Container 3000).' },
            { term: 'Docker Volume (-v)', def: 'Von Docker verwalteter persistenter Speicher auf dem Host, der Daten (z. B. Datenbanken) über Container-Updates und `docker rm` hinweg erhält.' },
          ],
          commands: [
            { cmd: 'docker build -t merkora-api:1.0 .', where: 'Projektordner mit Dockerfile', desc: 'Baut ein getaggtes Image aus dem `Dockerfile`' },
            { cmd: 'docker run -d -p 8080:3000 --name api merkora-api:1.0', where: 'Terminal', desc: 'Startet einen Container im Hintergrund mit Port-Mapping Host:Container' },
            { cmd: 'docker ps -a / docker logs -f api', where: 'Terminal', desc: 'Listet laufende/gestoppte Container und zeigt Live-Logs an' },
            { cmd: 'docker exec -it api sh', where: 'Terminal', desc: 'Öffnet eine interaktive Shell in einem laufenden Container zur Diagnose' },
          ],
          hook: {
            title: 'Erst tippen: Warum waren nach `docker rm` alle Datenbank-Einträge weg?',
            text: 'Ein Team startet PostgreSQL mit `docker run -d postgres:16` (ohne `-v`). Nach einer Woche wird der Container für ein Update entfernt und neu gestartet — alle Tabellen sind leer! Warum?',
            analogy: 'Ein Container ist wie ein Hotelzimmer: Wenn du auscheckst (`docker rm`), wird alles im Zimmer komplett zurückgesetzt — nur was im Schließfach (Volume) liegt, bleibt erhalten.',
            check: {
              type: 'choice',
              q: 'Warum gingen die Daten beim Ersetzen des Containers verloren?',
              options: [
                'Weil das beschreibbare Container-Dateisystem vergänglich (ephemer) ist — ohne Volume (`-v`) verschwindet es mit dem Container',
                'Weil Docker grundsätzlich keine Datenbanken speichern kann',
                'Weil `-d` (Detached Mode) das Schreiben auf die Festplatte abschaltet',
              ],
              correct: 0,
              why: 'Container sind bewusst austauschbar und zustandslos. Dauerhafte Daten gehören immer in ein **Volume** (`-v name:/pfad/im/container`)!',
            },
          },
          figures: [
            {
              caption: 'Vom `Dockerfile` über das unveränderliche Image zum Container mit persistentem Volume.',
              diagram: dockerLayersDiagram,
            },
            {
              caption: 'Container sind keine schweren Virtuellen Maschinen — sie teilen sich den Linux-Kernel des Hosts.',
              diagram: {
                type: 'compare',
                title: 'Virtuelle Maschine (VM) vs. Docker Container',
                columns: [
                  {
                    title: 'Virtuelle Maschine (VM)',
                    items: [
                      'Eigener kompletter Gast-Kernel (OS)',
                      'Braucht Gigabyte an RAM & Platte',
                      'Startet in 20–60 Sekunden',
                      'Hardware-Virtualisierung (Hypervisor)',
                    ],
                  },
                  {
                    title: 'Docker Container',
                    items: [
                      'Teilt sich den Linux-Kernel des Hosts',
                      'Isolation via Namespaces & cgroups',
                      'Startet in Millisekunden bis Sekunden',
                      'Winzige Images & reproduzierbare Builds',
                    ],
                  },
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Dockerfile & .dockerignore inspizieren',
              cwd: '/home/learner/container-app',
              files: {
                'Dockerfile': 'FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nEXPOSE 3000\nCMD ["node", "server.js"]\n',
                '.dockerignore': 'node_modules\n.git\n.env\n',
              },
              starter: 'cat Dockerfile',
              ask: 'Schau dir `Dockerfile` und `.dockerignore` mit `cat` an: Warum stehen `COPY package*.json` und `RUN npm ci` *vor* `COPY . .`? (Tipp: Layer-Cache!)',
            },
          ],
          bites: [
            {
              title: 'Images vs. Container — und warum Container keine VMs sind',
              text: 'Ein **Docker Image** ist eine schreibgeschützte Bauvorlage (wie eine Klasse in der Programmierung oder ein Backrezept). Ein **Container** ist eine laufende, isolierte Instanz dieses Images (wie ein Objekt oder der gebackene Kuchen) — du kannst aus demselben Image gleichzeitig zehn identische Container starten! Im Gegensatz zu einer **Virtuellen Maschine** schleppt ein Container *kein* eigenes komplettes Betriebssystem samt eigenem Kernel mit: Er nutzt Linux-**Namespaces** (eigene Prozesse, eigenes Netz, eigenes Dateisystem) und **cgroups** (CPU-/RAM-Limits) direkt auf dem Host-Kernel — und startet daher in Sekundenbruchteilen.',
              analogy: 'Eine VM ist ein freistehendes Haus mit eigenem Fundament und eigenem Wasserwerk; Container sind Wohnungen im selben Haus, die sich das Fundament (Linux-Kernel) teilen, aber getrennte Schlüssel und Räume haben.',
              takeaway: 'Image = unveränderliche Vorlage (`docker build`), Container = laufender Prozess (`docker run`), leichtgewichtig über Linux-Namespaces & cgroups.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was ist der zentrale technische Unterschied zwischen einem Docker Container und einer klassischen Virtuellen Maschine?',
                options: [
                  'Container teilen sich den Linux-Kernel des Hosts (isoliert über Namespaces/cgroups), während jede VM einen eigenen Gast-Kernel bootet',
                  'Container können keine Netzwerk-Ports öffnen',
                  'VMs laufen nur unter Linux, Container nur unter Windows',
                ],
                correct: 0,
                why: 'Genau durch den geteilten Host-Kernel starten Container so blitzschnell und verbrauchen viel weniger RAM als VMs.',
              },
            },
            {
              title: 'Das `Dockerfile` & schlaues Layer-Caching',
              text: 'Jede Anweisung im **`Dockerfile`** erzeugt eine eigene zwischengespeicherte Schicht (**Layer**): **`FROM`** wählt das Basis-Image (z. B. `node:22-alpine`), **`WORKDIR`** setzt den Arbeitsordner, **`COPY`** kopiert Dateien hinein, **`RUN`** führt Befehle *während des Builds* aus (z. B. Pakete installieren), **`EXPOSE`** dokumentiert den App-Port und **`CMD`** legt den Startbefehl des Containers fest. **Goldene Cache-Regel:** Kopiere zuerst nur `package*.json` (bzw. `requirements.txt`) und führe `RUN npm ci` aus — und erst *danach* `COPY . .`! So muss Docker bei kleinen Code-Änderungen die Abhängigkeiten nicht jedes Mal neu herunterladen. Und mit **`.dockerignore`** hältst du `.env`, `.git` und `node_modules` aus dem Image fern!',
              analogy: 'Wie ein Hausbau: Fundament und Leitungen (Dependencies) legst du vor dem Streichen der Wände (App-Code) — dann musst du beim Umstreichen nicht die Rohre neu verlegen.',
              takeaway: 'Selten Geändertes (Basis-Image, Abhängigkeiten) oben im Dockerfile, oft Geändertes (Quellcode) unten + `.dockerignore` gegen `.env`-Leaks!',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Die Anweisung `EXPOSE 3000` im `Dockerfile` veröffentlicht Port 3000 automatisch nach außen auf dem Host-Rechner, auch ohne `-p` bei `docker run`.',
                answer: false,
                why: 'Falsch! `EXPOSE` ist reine Dokumentation (Metadaten) im Image — erst `-p 8080:3000` bei `docker run` öffnet den Port wirklich auf dem Host!',
              },
            },
            {
              title: 'Port-Mapping (`-p Host:Container`) & Persistenz mit Volumes (`-v`)',
              text: 'Standardmäßig lebt ein Container in seinem eigenen isolierten Netzwerk: Mit **`-p 8080:3000`** leitest du **Host-Port `8080`** (links) an **Container-Port `3000`** (rechts) weiter (`-p 127.0.0.1:8080:3000` bindet sogar nur lokal für einen Reverse Proxy!). Ebenso vergänglich ist das Dateisystem eines Containers: Alles, was du drinnen speicherst, geht beim Löschen verloren. Für Datenbanken, Uploads oder Logs hängst du ein **Named Volume** ein: **`-v pgdata:/var/lib/postgresql/data`**. So kannst du den Container jederzeit aktualisieren (`docker rm` + neues Image starten), während deine Daten sicher im Volume bleiben.',
              analogy: 'Merkhilfe für `-p LINKS:RECHTS` und `-v LINKS:RECHTS`: **Links steht immer der Host (außen), rechts immer der Container (innen)**!',
              takeaway: 'Host steht links, Container steht rechts: `-p HOST_PORT:CONTAINER_PORT` und `-v VOLUME_ODER_HOSTPFAD:CONTAINER_PFAD`.',
              contrast: {
                myth: 'Wenn ich Daten in einem Docker-Container speichere und später ein neues Image deploye, übernimmt Docker die alten Dateien automatisch.',
                reality: 'Ein neues Image startet einen brandneuen Container mit leerem beschreibbarem Layer — ohne Volume (`-v`) sind alle Daten im alten Container weg.',
                why: 'Zustandslose Container + explizite Volumes machen Updates sauber und wiederholbar.',
              },
              check: {
                type: 'choice',
                q: 'Du startest einen Nginx-Container (lauscht innen auf Port `80`) mit `docker run -d -p 8080:80 nginx`. Unter welchem Port erreichst du ihn im Browser auf dem Host?',
                options: ['Port 8080 (`http://localhost:8080`)', 'Port 80 (`http://localhost:80`)', 'Gar nicht, weil 8080 größer als 80 ist'],
                correct: 0,
                why: 'Bei `-p Host:Container` steht der Host-Port immer links (`8080`) und der Container-Port rechts (`80`).',
              },
            },
          ],
          example: {
            problem: 'Baue ein kompaktes Container-Image für eine Node-API (Port 3000) und starte es mit Port-Mapping auf Host-Port 8080 sowie persistentem Upload-Volume.',
            code: '# Dockerfile\nFROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nUSER node\nEXPOSE 3000\nCMD ["node", "server.js"]\n\n# Bauen & Starten:\ndocker build -t merkora-api:1.0 .\ndocker run -d --name api -p 8080:3000 -v uploads:/app/uploads merkora-api:1.0',
            steps: [
              '`FROM node:22-alpine` wählt ein schlankes, fest versioniertes Basis-Image (statt vagem `:latest`).',
              '`COPY package*.json ./` + `RUN npm ci` nutzt den Layer-Cache optimal aus.',
              '`USER node` verzichtet auf `root` im Container (Sicherheit!).',
              '`docker run -d -p 8080:3000 -v uploads:/app/uploads` mappt Host-Port 8080 → Container-Port 3000 und sichert `/app/uploads` im Named Volume `uploads`.',
            ],
            answer: 'Schneller Build, unprivilegierter Container, sauber erreichbar auf Port 8080 und datensicher dank Volume.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum ist `USER node` im `Dockerfile` eine wichtige Sicherheitsmaßnahme?',
              options: [
                'Weil Container-Prozesse standardmäßig als `root` starten und ein unprivilegierter User den Schaden bei Sicherheitslücken stark begrenzt',
                'Weil Node.js als `root` überhaupt nicht starten darf',
                'Weil sonst Port 3000 nicht funktioniert',
              ],
              correct: 0,
              explain: 'Least Privilege gilt auch im Container: Prozesse sollten niemals unnötig als `root` laufen.',
            },
            whatIf: {
              question: 'Wie schaust du im Störfall in die Ausgaben des laufenden Containers `api`?',
              answer: 'Mit `docker logs -f api` liest du `stdout`/`stderr` live mit; für Inspektion im Container nutzt du `docker exec -it api sh`.',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 1,
              level: 1,
              prompt: 'Seziere dieses `Dockerfile`: Markiere **Basis-Image**, **Cache-freundlichen Build-Schritt**, **Sicherheits-User** und **Startbefehl des Containers**.',
              sourceTitle: 'Dockerfile (merkora-api)',
              markup:
                '[[FROM node:22-alpine|base]]\nWORKDIR /app\n[[COPY package*.json ./\nRUN npm ci --omit=dev|build]]\nCOPY . .\n[[USER node|sec]]\nEXPOSE 3000\n[[CMD ["node", "server.js"]|runtime]]',
              tags: [
                { id: 'base', label: 'Basis-Image (FROM)', color: '#0284c7' },
                { id: 'build', label: 'Cache-freundlicher Build (COPY + RUN)', color: '#059669' },
                { id: 'sec', label: 'Unprivilegierter User', color: '#d97706' },
                { id: 'runtime', label: 'Container-Startbefehl (CMD)', color: '#7c3aed' },
              ],
              hints: [
                '`FROM` bestimmt das Basis-Image; `COPY package*.json` + `RUN` baut den Cache-Layer.',
                '`USER node` senkt Rechte; `CMD` startet die App beim `docker run`.',
              ],
              explain: 'Ein gutes Dockerfile trennt Basis, gecachte Abhängigkeiten, App-Code, Rechte-Reduktion und Startbefehl glasklar.',
            },
            makeLabelTask(
              'Beschrifte den Weg vom Dockerfile zum laufenden Container mit persistenten Daten.',
              dockerLayersDiagram,
              [0, 1, 2, 3],
              ['Bauanleitung → Read-Only Image → Laufender Container → Volume.'],
              'Dockerfile baut Images, Images starten Container, Volumes bewahren Daten.',
            ),
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Jedes Mal, wenn du eine einzige Kommentarzeile in `server.js` änderst, lädt `docker build` 2 Minuten lang alle npm-Pakete komplett neu! Welche Zeile zerstört hier das Layer-Caching?',
              steps: [
                'FROM node:22-alpine',
                'WORKDIR /app',
                'COPY . .',
                'RUN npm ci --omit=dev',
                'CMD ["node", "server.js"]',
              ],
              errorIndex: 2,
              fixes: [
                'Zuerst nur `COPY package*.json ./`, dann `RUN npm ci --omit=dev`, und erst danach `COPY . .` ausführen',
                '`FROM node:22-alpine` ans Ende der Datei verschieben',
                '`RUN npm ci` durch `CMD npm ci` ersetzen',
              ],
              correctFix: 0,
              hints: ['Welche Zeile ändert sich bei jedem Code-Edit und invalidiert alle nachfolgenden Layer?'],
              explain: 'Steht `COPY . .` vor `RUN npm ci`, macht jede kleine Code-Änderung den Cache für den gesamten `npm ci`-Layer ungültig!',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jeden Docker-Befehl bzw. jede Option dem richtigen Konzept zu.',
              groups: ['Image & Build', 'Container-Betrieb & Diagnose', 'Ports & Persistenz'],
              items: [
                { text: 'docker build -t app:1.0 .', group: 0 },
                { text: '.dockerignore (hält .env & .git aus dem Image)', group: 0 },
                { text: 'docker logs -f api', group: 1 },
                { text: 'docker exec -it api sh', group: 1 },
                { text: '-p 8080:3000 (Host 8080 → Container 3000)', group: 2 },
                { text: '-v pgdata:/var/lib/postgresql/data', group: 2 },
              ],
              hints: ['Bauen vs. laufenden Container prüfen vs. Außenwelt/Daten anbinden.'],
              explain: 'Diese sechs Kommandos decken 90 % deines täglichen Docker-Workflows ab.',
            },
            {
              type: 'scenario',
              afterBite: 2,
              level: 3,
              prompt: 'Container-Troubleshooting: Eine neue Web-App samt Datenbank soll sauber mit Docker live gehen!',
              start: 'd1',
              meters: [
                { id: 'datensicher', label: 'Datensicherheit', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'betrieb', label: 'Betriebsstabilität', init: 40, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'd1',
                  text: 'Dein Team startet PostgreSQL im Container. Wie stellst du sicher, dass Kundendaten nach einem Container-Update auf eine neuere Postgres-Version erhalten bleiben?',
                  choices: [
                    {
                      text: 'Ein Named Volume einbinden (`-v pgdata:/var/lib/postgresql/data`), damit die Datenbankdateien außerhalb des Containers persistieren.',
                      next: 'd2',
                      score: 2,
                      feedback: 'Perfekt! Das Volume überlebt `docker rm` und Container-Upgrades problemlos.',
                      effects: { datensicher: 40, betrieb: 20 },
                    },
                    {
                      text: 'Kein Volume nötig — man darf den Container einfach nie neu starten.',
                      next: 'd2',
                      score: 0,
                      feedback: 'Riskant! Spätestens beim nächsten Sicherheits-Update oder Crash sind alle Daten verloren.',
                      effects: { datensicher: -25, betrieb: -15 },
                    },
                  ],
                },
                {
                  id: 'd2',
                  text: 'Die Web-App im Container lauscht intern auf Port `3000`. Sie soll auf dem Server über Port `8080` erreichbar sein. Welches Flag gibst du bei `docker run` an?',
                  choices: [
                    {
                      text: '`-p 8080:3000` (Host-Port 8080 links, Container-Port 3000 rechts).',
                      next: 'd3',
                      score: 2,
                      feedback: 'Genau richtig! Host steht links, Container rechts.',
                      effects: { betrieb: 25 },
                    },
                    {
                      text: '`-p 3000:8080` — der App-Port steht immer zuerst.',
                      next: 'd3',
                      score: 0,
                      feedback: 'Andersherum! `-p 3000:8080` öffnet Host-Port 3000 und leitet ins Leere auf Container-Port 8080.',
                      effects: { betrieb: -15 },
                    },
                  ],
                },
                {
                  id: 'd3',
                  text: 'Kurz vor dem Build bemerkst du eine lokale `.env`-Datei mit Produktions-Passwörtern im Projektordner. Was tust du, bevor `docker build` läuft?',
                  choices: [
                    {
                      text: '`.env` in `.dockerignore` eintragen und Geheimnisse erst zur Laufzeit per `--env-file` / Secret-Store übergeben.',
                      score: 2,
                      feedback: 'Vorbildlich! So landen keine Passwörter fest eingebrannt in den Image-Layern.',
                      effects: { datensicher: 20, betrieb: 15 },
                    },
                    {
                      text: 'Mit `COPY . .` einfach mit ins Image packen, dann vergisst man sie nicht.',
                      score: 0,
                      feedback: 'Gefährlich! Jeder mit Zugriff auf das Image kann die Passwörter aus den Layern auslesen.',
                      effects: { datensicher: -30, betrieb: -10 },
                    },
                  ],
                },
              ],
              hints: ['Denke an Volumes, `Host:Container` bei `-p` und `.dockerignore` gegen Secrets im Image.'],
              explain: 'Persistente Volumes, sauberes Port-Mapping und secret-freie Images sind das A und O sicherer Container-Deployments.',
            },
          ],
        }),
      },
    ],
    test: makeSet('slnx-st5-test', now, {
      kind: 'software',
      topic: 'Stufentest 5: Netzwerk, SSH, systemd & Docker',
      intro: 'Beweise dein Praxiswissen rund um Netzwerk-Diagnose, SSH-Keys, `systemctl`/`journalctl` und Docker-Container.',
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jedes Kommando der richtigen Betriebs-Disziplin zu.',
          groups: ['Netzwerk-Diagnose', 'SSH & Sync', 'systemd & Docker'],
          items: [
            { text: 'ss -tulpen (offene Ports & Bind-Adressen prüfen)', group: 0 },
            { text: 'dig +short api.merkora.de (DNS prüfen)', group: 0 },
            { text: 'rsync -avz --dry-run ./dist/ prod:/srv/app/', group: 1 },
            { text: 'chmod 600 ~/.ssh/id_ed25519', group: 1 },
            { text: 'systemctl enable --now merkora-api', group: 2 },
            { text: 'docker run -d -p 8080:3000 -v data:/data app:1.0', group: 2 },
          ],
          hints: ['Ordne nach Netz-Tools, sicherer Fernarbeit und Dienst-/Container-Betrieb.'],
          explain: 'Diese Werkzeuge sind das tägliche Handwerkszeug moderner Linux- und DevOps-Teams.',
        },
        {
          type: 'spotError',
          prompt: 'Ein Webdienst im Docker-Container startet ohne Fehler, aber die Daten verschwinden bei jedem Update und die `.env` landete im Image. Welche Zeile im Startbefehl hat das Port-Mapping zudem falsch herum?',
          steps: [
            '# Container-App lauscht intern auf Port 3000, Host soll Port 8080 öffnen:',
            'docker build -t web:1.0 .',
            'docker run -d --name web -p 3000:8080 web:1.0',
            'docker logs -f web',
          ],
          errorIndex: 2,
          fixes: [
            'Port-Mapping auf Host:Container korrigieren (`-p 8080:3000`) und bei Bedarf `-v` für persistente Daten ergänzen',
            '`docker logs -f web` durch `docker build` ersetzen',
            '`-d` entfernen, damit der Port sich öffnet',
          ],
          correctFix: 0,
          hints: ['Welche Seite steht bei `-p LINKS:RECHTS` für den Host?'],
          explain: 'Host-Port steht immer links, Container-Port rechts: `-p 8080:3000`.',
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige die wichtigsten Befehle aus Stufe 5.',
          text: 'Nach einer Änderung an einer `.service`-Datei liest du sie mit `systemctl {{1}}` neu ein. Live-Logs genau eines Dienstes verfolgst du mit `journalctl {{2}} nginx -f`. Und damit `curl` bei HTTP 500 einen Fehler-Exit-Code liefert, nutzt du das Flag `{{3}}`.',
          gaps: [['daemon-reload'], ['-u'], ['-f', '--fail']],
          distractors: ['restart', '-p', '-v'],
          hints: ['Unit-Neuladen, Unit-Filter im Journal, Fail-Flag bei curl.'],
          explain: '`daemon-reload`, `-u` und `-f` gehören zu den meistgenutzten Optionen im Linux-Serverbetrieb.',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu SSH, systemd und Netzwerken sind richtig?',
          options: [
            'Nur der Public Key (`.pub`) wird in `~/.ssh/authorized_keys` auf den Server kopiert; der Private Key bleibt lokal',
            'Ein Prozess auf `127.0.0.1:8080` ist von außen nicht direkt erreichbar',
            '`systemctl enable` ohne `--now` aktiviert den Autostart nach Reboot, startet den Dienst aber nicht sofort',
            'Ohne Docker-Volume bleiben Datenbankdateien im Container bei einem Image-Update automatisch erhalten',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Ist das Container-Dateisystem persistent oder vergänglich?'],
          explain: 'Aussage 4 ist falsch — ohne Volume (`-v`) gehen Container-Daten beim Neuerstellen verloren.',
        },
        {
          type: 'terminal',
          prompt: 'Ops-Check in `/home/learner/ops`: (1) Härte `ssh_key` mit `chmod 600 ssh_key`, (2) filtere die `ERROR`-Zeile aus `service.log` nach `error.txt` und (3) prüfe den lokalen Endpunkt mit `curl http://localhost:8080/health`.',
          cwd: '/home/learner/ops',
          files: {
            'ssh_key': 'PRIVATE-KEY-DEMO\n',
            'service.log': 'INFO boot ok\nERROR port 8080 already in use\n',
          },
          checks: [
            { kind: 'commandRan', pattern: 'chmod 600 ssh_key', label: 'Schlüsselrechte auf 600 gesetzt' },
            { kind: 'fileContains', path: 'error.txt', text: '8080 already in use', label: 'Port-Konflikt in error.txt gesichert' },
            { kind: 'outputContains', text: '"status":"ok"', label: 'Health-Endpunkt per curl verifiziert' },
          ],
          solution: 'chmod 600 ssh_key && grep ERROR service.log > error.txt && curl http://localhost:8080/health',
          hints: ['Kombiniere `chmod 600 ssh_key`, `grep ERROR service.log > error.txt` und `curl http://localhost:8080/health`.'],
          explain: 'Schlüssel gehärtet, Port-Konflikt im Log dokumentiert und lokalen Healthcheck bestätigt!',
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 5: Deployment-Plan für eine containerisierte API auf einem Linux-Server',
      brief: 'Du übernimmst einen frischen Linux-Server (`203.0.113.25`), auf dem eine Node-API (intern Port `3000`, extern Port `8080`) mit persistenten Uploads laufen soll. Erstelle einen vollständigen, reproduzierbaren Betriebs- und Deployment-Leitfaden!',
      steps: [
        'Formuliere einen sauberen `~/.ssh/config`-Eintrag `Host merkora-prod` (Ed25519-Key, Benutzer `deploy`, Schlüsselrechte `600`) und einen sicheren `rsync`-Sync-Befehl mit `--dry-run`.',
        'Schreibe ein cache-optimiertes `Dockerfile` (inkl. unprivilegiertem `USER` und `.dockerignore`-Hinweisen) sowie den `docker run`-Befehl mit Port-Mapping (`8080:3000`) und Named Volume.',
        'Erstelle die passenden Diagnose-Befehle (`ss`, `curl -fsS`, `journalctl` / `docker logs`) für den Healthcheck nach dem Go-Live.',
        'Erkläre kurz, wie `logrotate` oder Journal-Limits verhindern, dass die Server-Festplatte im Dauerbetrieb vollläuft.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte SSH-Config (`Host`, `IdentityFile`, `chmod 600`) und `rsync`-Befehl inkl. `--dry-run`', points: 3 },
        { criterion: 'Cache-freundliches `Dockerfile` (Dependencies vor App-Code, non-root `USER`, `.dockerignore`) + `docker run` mit `-p 8080:3000` und `-v`', points: 3 },
        { criterion: 'Schlüssiger Post-Deploy-Diagnoseplan (`ss`, `curl -fsS`, `docker logs`/`journalctl`)', points: 2 },
        { criterion: 'Klare Strategie für Log-Rotation / Speicherplatz-Schutz', points: 2 },
      ],
      starter: '1. SSH-Config & rsync:\n...\n\n2. Dockerfile & docker run:\n...\n\n3. Diagnose-Checkliste nach Go-Live:\n...\n\n4. Log-Rotation & Speicherplatz:\n...',
      solution:
        '1. SSH & rsync:\n~/.ssh/config (Private Key lokal chmod 600, .pub auf Server in authorized_keys):\nHost merkora-prod\n  HostName 203.0.113.25\n  User deploy\n  IdentityFile ~/.ssh/id_ed25519\nSync: erst `rsync -avz --dry-run ./app/ merkora-prod:/srv/api/`, dann ohne `--dry-run`.\n\n2. Dockerfile & Container:\nFROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nUSER node\nEXPOSE 3000\nCMD ["node", "server.js"]\n(.dockerignore enthält `.env`, `.git`, `node_modules`).\nStart: `docker run -d --name merkora-api --restart unless-stopped -p 8080:3000 -v api_uploads:/app/uploads --env-file /srv/secrets/api.env merkora-api:1.0`.\n\n3. Diagnose nach Go-Live:\n`ss -tulpen | grep 8080` (prüft Bind-Adresse), `curl -fsS -i http://203.0.113.25:8080/health` (prüft HTTP 200), `docker logs -n 50 merkora-api` bzw. `journalctl -u docker -n 50`.\n\n4. Log-Rotation:\nFür Systemdienste `/etc/logrotate.d/` (tägliche Rotation + Kompression + max. 14 Tage), für systemd `SystemMaxUse=500M` in `journald.conf` und für Docker Log-Driver-Limits (`--log-opt max-size=20m --log-opt max-file=5`).',
    },
  };

  /* ============================================================================
     STUFE 6: GIT-PROFI-WORKFLOWS, SICHERHEIT & DEVOPS-PRAXIS
     ============================================================================ */

  const s6: Stage = {
    id: 'slnx-st6',
    name: 'Stufe 6: Git-Profi-Workflows, Sicherheit & DevOps-Praxis',
    goal: 'Git im Terminal inkl. Merge-Konflikten, Stash, Rebase, Cherry-Pick, Revert und Bisect souverän meistern, Linux-Server mit Firewall, Updates und Secrets-Schutz härten und reale Produktionsausfälle systematisch beheben.',
    sheet: `# Linux & Bash Stufe 6 – Spickzettel

- **Git im Terminal (Basis → Team):**
  - \`git status\` (Zustand & Branch), \`git diff\` (ungestagte Änderungen), \`git diff --staged\` (vorgemerkte Änderungen).
  - \`git log --oneline --graph --decorate --all\`: Kompakte visuelle Branch-Historie direkt im Terminal.
  - Branches: \`git switch -c feat/name\` (neu anlegen & wechseln), \`git merge feat/name\` (zusammenführen).
  - **Merge-Konflikt lösen:** Marker \`<<<<<<< HEAD\`, \`=======\`, \`>>>>>>> branch\` lesen → korrekten Zielcode behalten → **alle Marker löschen** → testen → \`git add <datei>\` → \`git commit\`.
- **Fortgeschrittenes Git (Die Rettungswerkzeuge):**
  - \`git stash push -m "wip"\` / \`git stash pop\`: Unfertige Änderungen kurz sauber zwischenparken.
  - **\`merge\` vs. \`rebase\`:** \`merge\` erhält die echte Verzweigung; \`rebase\` spielt lokale Commits linear auf die neue Spitze um. **Goldene Regel:** *Niemals* bereits gepushte, geteilte Branches (wie \`main\`) rebasen!
  - \`git cherry-pick <hash>\`: Überträgt genau einen einzelnen Commit (z. B. Hotfix) auf den aktuellen Branch.
  - **\`reset\` vs. \`revert\`:** \`git revert <hash>\` erzeugt einen neuen Gegen-Commit (**sicher für geteilte Branches!**); \`git reset --soft/--mixed/--hard\` verschiebt den lokalen Branch-Zeiger (\`--hard\` verwirft ungesicherte Änderungen unwiderruflich!).
  - \`git bisect start\` / \`bad\` / \`good <hash>\`: Findet per binärer Suche ($O(\\log n)$) blitzschnell den exakten Bug-Commit.
- **Linux-Sicherheit & Härtung:**
  - **Firewall (\`ufw\`):** Erst \`sudo ufw allow OpenSSH\` (Port 22!), dann \`allow 80/tcp\` & \`443/tcp\`, \`default deny incoming\`, erst **danach** \`sudo ufw enable\` — sonst sperrst du dich aus!
  - **Updates:** \`sudo apt update && sudo apt upgrade\` + \`unattended-upgrades\` für automatische Sicherheits-Patches.
  - **Secrets-Hygiene:** \`.env\` immer in \`.gitignore\` + \`.dockerignore\`, auf dem Server \`chmod 600 .env\`, niemals Passwörter committen!
- **Incident-Troubleshooting (5 Schritte):**
  - Symptom messen (\`curl -i\`) → Prozess/Dienst (\`ps\` / \`systemctl status\`) → Ports/Netz (\`ss -tulpen\` / \`ping\`) → Logs (\`journalctl -u\` / \`grep\`) → Fix anwenden & verifizieren.`,
    lessons: [
      /* ---------- Lektion 21 ---------- */
      {
        id: 'slnx-l21',
        title: 'Git im Terminal meistern: status, diff, log --oneline --graph, Branches & Merge-Konflikte',
        goal: 'Änderungen vor dem Commit präzise prüfen, die Commit-Historie grafisch im Terminal lesen, sauber auf Feature-Branches arbeiten und Merge-Konflikte angstfrei auflösen.',
        set: makeSet('slnx-l21-set', now, {
          kind: 'software',
          topic: 'Git im Terminal: diff, log --graph, Branches & Merge-Konflikte',
          intro: 'Auf Remote-Servern oder in CI-Umgebungen gibt es keine bunte Git-GUI — wer `status`, `diff`, `log --graph`, Branches und Konflikt-Marker im Terminal beherrscht, bleibt überall handlungsfähig.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Sauberer Feature-Branch ohne blinde Commits',
            role: 'Software-Engineer im Release-Team',
            setting: 'Zwei Entwickler haben dieselbe Port-Konfiguration auf unterschiedlichen Branches geändert. Beim Zusammenführen meldet Git einen Merge-Konflikt.',
            goal: 'Im Terminal den Status prüfen, sauber auf einem Feature-Branch committen und Konflikt-Marker fehlerfrei auflösen.',
          },
          glossary: [
            { term: 'git diff --staged', def: 'Zeigt zeilenweise alle Änderungen, die bereits per `git add` in der Staging Area liegen und im nächsten Commit landen.' },
            { term: 'git log --oneline --graph', def: 'Zeigt die Commit-Historie kompakt (1 Zeile pro Commit) inklusive ASCII-Verzweigungsbaum für Branches und Merges.' },
            { term: 'Branch (git switch -c)', def: 'Ein leichtgewichtiger, beweglicher Zeiger auf einen Commit — ermöglicht parallele Entwicklung von Features und Hotfixes ohne `main` zu stören.' },
            { term: 'Konflikt-Marker (<<<<<<<)', def: 'Markierungen, die Git bei widersprüchlichen Änderungen an derselben Zeile in die Datei schreibt (`<<<<<<< HEAD`, `=======`, `>>>>>>> branch`).' },
          ],
          commands: [
            { cmd: 'git status', where: 'Git-Repository', desc: 'Zeigt aktiven Branch, gestagte, geänderte und ungetrackte Dateien' },
            { cmd: 'git diff / git diff --staged', where: 'Git-Repository', desc: 'Vergleicht Working Tree vs. Staging Area bzw. Staging Area vs. letztem Commit' },
            { cmd: 'git log --oneline --graph --all', where: 'Git-Repository', desc: 'Kompakte Übersicht aller Commits und Branch-Verzweigungen' },
            { cmd: 'git switch -c feat/health', where: 'Git-Repository', desc: 'Legt den neuen Branch `feat/health` an und wechselt sofort darauf' },
          ],
          hook: {
            title: 'Erst tippen: Was ist ein Merge-Konflikt wirklich?',
            text: 'Beim `git merge feat/timeout` stoppt Git mit `CONFLICT (content): Merge conflict in server.ts`. Ist dein Repository jetzt kaputt?',
            analogy: 'Wie zwei Redakteure, die denselben Satz unterschiedlich korrigiert haben: Git legt dir beide Vorschläge direkt untereinander, damit *du* als Mensch entscheidest.',
            check: {
              type: 'choice',
              q: 'Was bedeutet ein Merge-Konflikt in Git?',
              options: [
                'Zwei Branches haben dieselbe Textstelle unterschiedlich geändert — Git pausiert den Merge, bis du die Stelle auflöst und committest',
                'Das Repository ist beschädigt und muss neu geklont werden',
                'Git hat bereits alle deine Änderungen unwiderruflich gelöscht',
              ],
              correct: 0,
              why: 'Ein Merge-Konflikt ist völlig normal und sicher — Git weigert sich lediglich zu raten und überlässt dir die Entscheidung (und mit `git merge --abort` kannst du sogar jederzeit zurück).',
            },
          },
          figures: [
            {
              caption: 'Der saubere Git-Feature-Workflow im Terminal — von der Abzweigung bis zum Merge.',
              diagram: gitBranchMergeDiagram,
            },
            {
              caption: 'Anatomie eines Git-Merge-Konflikts: genau drei Marker-Zeilen trennen beide Varianten.',
              diagram: {
                type: 'compare',
                title: 'Konflikt-Blöcke richtig lesen',
                columns: [
                  {
                    title: 'Oben: <<<<<<< HEAD',
                    items: [
                      'Änderung deines aktuell ausgecheckten Branches',
                      'Steht zwischen <<<<<<< HEAD und =======',
                      'Oft der Stand von main',
                    ],
                  },
                  {
                    title: 'Unten: >>>>>>> branch',
                    items: [
                      'Eingehende Änderung des gemergten Branches',
                      'Steht zwischen ======= und >>>>>>> feat/…',
                      'Ziel: kombinieren & ALLE 3 Marker löschen!',
                    ],
                  },
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Git-Terminal-Spielwiese',
              cwd: '/home/learner/repo',
              files: {
                '.git/HEAD': 'ref: refs/heads/main\n',
                'README.md': '# Merkora API\n',
                'server.ts': 'export const port = 3000;\n',
              },
              starter: 'git status',
              ask: 'Probiere hier den kompletten Ablauf aus: `git status`, `git switch -c feat/demo`, `git add server.ts`, `git commit -m "feat: port"` und `git log`!',
            },
          ],
          bites: [
            {
              title: 'Blindflug vermeiden: `git status`, `git diff` & `git log --oneline --graph`',
              text: 'Vor jedem Commit schaust du mit **`git status`** und **`git diff`** genau hin, was du überhaupt änderst: `git diff` zeigt noch *ungestagte* Änderungen im Working Tree; sobald du `git add` ausgeführt hast, wirkt `git diff` plötzlich leer — dann zeigt **`git diff --staged`** exakt das, was in den nächsten Commit kommt! Für den schnellen Überblick über die Historie ist **`git log --oneline --graph --decorate --all`** unschlagbar: Jeder Commit passt in eine Zeile, und ASCII-Linien zeigen sofort, wo Branches abzweigen und wieder zusammenfließen.',
              analogy: '`git diff` ist der Blick in den Einkaufswagen vor der Kasse; `git diff --staged` ist der Blick auf die Ware, die bereits auf dem Kassenband liegt.',
              takeaway: '`git diff` = noch nicht gestaged; `git diff --staged` = bereit für den Commit; `git log --oneline --graph` = klare Historie.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Du hast eine geänderte Datei mit `git add` gestaged. Warum zeigt ein anschließendes `git diff` ohne Optionen plötzlich keine Ausgabe mehr?',
                options: [
                  'Weil `git diff` nur ungestagte Änderungen vergleicht — für bereits gestagte Dateien nutzt du `git diff --staged`',
                  'Weil `git add` deine Änderungen rückgängig gemacht hat',
                  'Weil `git diff` nur bei Merge-Konflikten funktioniert',
                ],
                correct: 0,
                why: '`git diff` vergleicht Working Tree gegen Staging Area. Nach `git add` sind beide gleich — erst `--staged` vergleicht Staging Area gegen `HEAD`.',
              },
            },
            {
              title: 'Branches sauber erstellen & wechseln mit `git switch`',
              text: 'Auf `main` (dem stabilen Hauptzweig) arbeitest du im Team nie direkt an unfertigen Experimenten. Mit **`git switch -c feat/health`** (modernes Äquivalent zu `git checkout -b feat/health`) erzeugst du einen neuen Branch und wechselst sofort dorthin. Mit `git branch` listest du alle lokalen Branches (der Stern `*` markiert den aktiven), mit `git switch main` wechselst du zurück, und mit `git merge feat/health` führst du die getesteten Commits wieder in `main` zusammen.',
              analogy: 'Ein Branch ist wie ein separates Entwurfsblatt: Du kannst frei skizzieren und testen, während das Original (`main`) sauber bleibt.',
              takeaway: '`git switch -c <name>` startet einen neuen Branch; `git switch <name>` wechselt; `git merge <name>` integriert.',
              check: {
                type: 'gap',
                prompt: 'Mit `git switch ___ feat/login` erstellst du den neuen Branch `feat/login` und wechselst im selben Schritt direkt darauf.',
                answer: ['-c'],
                options: ['-c', '-d', '-m'],
                why: '`-c` (`--create`) legt bei `git switch` einen neuen Branch an (bei älterem `git checkout` heißt dasselbe Flag `-b`).',
              },
            },
            {
              title: 'Merge-Konflikte Schritt für Schritt sicher auflösen',
              text: 'Ändern zwei Branches dieselbe Zeile unterschiedlich, schreibt Git drei klare **Konflikt-Marker** in die Datei: zwischen **`<<<<<<< HEAD`** und **`=======`** steht der Stand deines aktuellen Branches; zwischen **`=======`** und **`>>>>>>> feat/…`** steht der hereinkommende Branch. Deine Aufgabe in 4 ruhigen Schritten: (1) beide Versionen lesen, (2) gewünschten Code behalten oder sinnvoll kombinieren und **alle drei Marker-Zeilen vollständig entfernen**, (3) Tests ausführen, (4) mit **`git add <datei>`** als gelöst markieren und mit **`git commit`** abschließen. Und wenn du mittendrin abbrechen willst: **`git merge --abort`** stellt den Zustand davor sauber wieder her!',
              analogy: 'Solange auch nur ein `<<<<<<<`-Marker im Code stehenbleibt, stolpert jeder Compiler oder Interpreter sofort — alle Marker müssen restlos raus.',
              takeaway: 'Konflikt lösen = Code entscheiden → **alle 3 Marker entfernen** → testen → `git add` → `git commit` (Notbremse: `git merge --abort`).',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Nachdem du einen Merge-Konflikt im Editor bereinigt und alle Konflikt-Marker entfernt hast, markierst du die Datei mit `git add <datei>` als gelöst und schließt den Merge mit `git commit` ab.',
                answer: true,
                why: 'Genau so erfährt Git, dass der Konflikt geprüft und gelöst wurde, und erstellt den abschließenden Merge-Commit.',
              },
            },
          ],
          example: {
            problem: 'Auf `main` steht `const TIMEOUT_MS = 5000;`, auf `feat/retry` wurde dieselbe Zeile auf `const TIMEOUT_MS = 10000;` geändert. Löse den Merge-Konflikt sauber.',
            code: '# Konflikt in server.ts:\n<<<<<<< HEAD\nconst TIMEOUT_MS = 5000;\n=======\nconst TIMEOUT_MS = 10000;\n>>>>>>> feat/retry\n\n# Nach sauberer Entscheidung (ohne Marker!):\nconst TIMEOUT_MS = 10000;\n\n# Abschließen im Terminal:\ngit add server.ts\ngit commit -m "merge: keep 10s timeout from feat/retry"',
            steps: [
              '`git status` zeigt `both modified: server.ts` als ungelöste Konflikt-Datei.',
              'Im Editor prüfst du beide Seiten zwischen `<<<<<<< HEAD`, `=======` und `>>>>>>> feat/retry` und wählst den gewünschten Wert (`10000`).',
              'Alle drei Marker-Zeilen werden rückstandslos gelöscht und die Datei wird getestet.',
              '`git add server.ts` markiert den Konflikt als gelöst, `git commit` schließt den Merge sauber ab.',
            ],
            answer: 'Konfliktfreie Datei ohne Marker, sauberer Merge-Commit in `git log --oneline --graph`.',
            checkpoint: {
              afterStep: 2,
              question: 'Was passiert, wenn du zwar `const TIMEOUT_MS = 10000;` wählst, aber versehentlich die Zeile `>>>>>>> feat/retry` in `server.ts` vergisst?',
              options: [
                'Die Datei enthält ungültige Syntax und der Code/Build bricht sofort mit einem Parse-Fehler ab',
                'Git entfernt vergessene Marker automatisch beim `git commit`',
                'TypeScript ignoriert Zeilen mit `>>>>>>>` als Kommentare',
              ],
              correct: 0,
              explain: 'Git fasst Dateiinhalte beim Commit nicht mehr an — liegengebliebene Marker zerstören sofort Build und Laufzeit.',
            },
            whatIf: {
              question: 'Was tust du, wenn du merkst, dass der Merge viel größer ist als gedacht und du erst mit deinem Team sprechen willst?',
              answer: 'Mit `git merge --abort` brichst du den laufenden Merge sauber ab und bist sofort wieder auf dem Stand vor `git merge`!',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 2,
              level: 1,
              prompt: 'Seziere diesen Git-Merge-Konflikt: Markiere **Start-Marker (HEAD)**, **Code des aktuellen Branches**, **Trennlinie** und **Code des eingehenden Branches**.',
              sourceTitle: 'config.ts (Merge-Konflikt)',
              markup:
                '[[<<<<<<< HEAD|headMarker]]\n[[export const PORT = 3000;|ours]]\n[[=======|sep]]\n[[export const PORT = 8080;|theirs]]\n>>>>>>> feat/port-8080',
              tags: [
                { id: 'headMarker', label: 'Start-Marker (HEAD)', color: '#e11d48' },
                { id: 'ours', label: 'Aktueller Branch (HEAD)', color: '#0284c7' },
                { id: 'sep', label: 'Trennlinie (=======)', color: '#d97706' },
                { id: 'theirs', label: 'Eingehender Branch', color: '#059669' },
              ],
              hints: [
                '`<<<<<<< HEAD` leitet deinen aktuellen Stand ein; `=======` trennt beide Seiten.',
                'Unter `=======` bis `>>>>>>>` steht der Stand aus `feat/port-8080`.',
              ],
              explain: 'Wer die drei Marker auf einen Blick erkennt, verliert sofort jede Angst vor Merge-Konflikten.',
            },
            {
              type: 'order',
              afterBite: 2,
              level: 1,
              prompt: 'Bringe das Auflösen eines Merge-Konflikts im Terminal in die richtige Reihenfolge.',
              items: [
                'Mit `git status` betroffene Konflikt-Dateien anzeigen',
                'Datei bearbeiten, Ziel-Code wählen und alle Marker (`<<<<<<<`, `=======`, `>>>>>>>`) löschen',
                'Code/Tests lokal ausführen und prüfen',
                'Gelöste Datei mit `git add <datei>` stagen und mit `git commit` abschließen',
              ],
              hints: ['Erst Überblick, dann editieren & Marker löschen, testen, stagen & committen.'],
              explain: 'Mit diesem 4-Schritte-Ritual löst du jeden Merge-Konflikt ruhig und fehlerfrei.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Ein Entwickler will vor dem Commit prüfen, was genau er gerade mit `git add server.ts` gestaged hat — wundert sich aber über eine komplett leere Ausgabe. Finde die falsche Zeile!',
              steps: [
                'git switch -c feat/health',
                '# server.ts wurde geändert',
                'git add server.ts',
                'git diff',
              ],
              errorIndex: 3,
              fixes: [
                '`git diff --staged` (oder `--cached`) nutzen, um bereits gestagte Änderungen anzuzeigen',
                '`git add` noch einmal ausführen',
                '`git init` ausführen',
              ],
              correctFix: 0,
              hints: ['Welches Flag braucht `git diff`, nachdem eine Datei bereits gestaged wurde?'],
              explain: 'Nach `git add` liegen die Änderungen in der Staging Area — erst `git diff --staged` macht sie sichtbar.',
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Ordne jeden Git-Befehl seinem genauen Einsatzzweck zu.',
              groups: ['Inspektion (nur lesen)', 'Branching & Merge', 'Konflikt-Notbremse'],
              items: [
                { text: 'git log --oneline --graph --all', group: 0 },
                { text: 'git diff --staged', group: 0 },
                { text: 'git switch -c feat/metrics', group: 1 },
                { text: 'git merge feat/metrics', group: 1 },
                { text: 'git merge --abort', group: 2 },
              ],
              hints: ['Lesen vs. Zweige erstellen/zusammenführen vs. abbrechen.'],
              explain: 'Lese-Befehle ändern nie das Repo; `switch`/`merge` formen Branches; `--abort` rettet dich jederzeit aus einem laufenden Merge.',
            },
            {
              type: 'terminal',
              afterBite: 1,
              level: 3,
              prompt: 'Mission: Im Repo `/home/learner/repo` liegt das neue File `server.ts`. Erstelle den Branch `feat/health` (`git switch -c feat/health`), stage `server.ts`, erstelle einen Commit (`git commit -m "feat: add health port"`) und prüfe das Ergebnis mit `git log`.',
              cwd: '/home/learner/repo',
              files: {
                '.git/HEAD': 'ref: refs/heads/main\n',
                'README.md': '# Merkora API\n',
                'server.ts': 'export const port = 3000;\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'git (switch|checkout) -[cb] feat/health', label: 'Branch feat/health angelegt' },
                { kind: 'commandRan', pattern: 'git add', label: 'server.ts gestaged' },
                { kind: 'commandRan', pattern: 'git commit', label: 'Commit erstellt' },
                { kind: 'outputContains', text: 'HEAD -> feat/health', label: 'Commit auf feat/health in git log sichtbar' },
              ],
              solution: 'git switch -c feat/health && git add server.ts && git commit -m "feat: add health port" && git log',
              hints: ['Führe aus: `git switch -c feat/health && git add server.ts && git commit -m "feat: add health port" && git log`.'],
              explain: 'Branch angelegt, gezielt gestaged, sauber committet und per `git log` auf `HEAD -> feat/health` verifiziert!',
            },
          ],
        }),
      },

      /* ---------- Lektion 22 ---------- */
      {
        id: 'slnx-l22',
        title: 'Fortgeschrittenes Git: stash, rebase vs. merge, cherry-pick, reset vs. revert & bisect',
        goal: 'Unfertige Arbeit mit `stash` parken, `rebase` vs. `merge` und `reset` vs. `revert` sicher nach Team-Regeln wählen, Einzel-Commits mit `cherry-pick` übertragen und Bugs mit `bisect` in $O(\\log n)$ finden.',
        set: makeSet('slnx-l22-set', now, {
          kind: 'software',
          topic: 'Profi-Git: stash, rebase, cherry-pick, reset/revert & bisect',
          intro: 'Wenn ein kritischer Produktions-Hotfix mitten in deiner Feature-Arbeit reinplatzt oder ein Bug seit Wochen im Code steckt, trennen genau diese fünf Git-Befehle Profis von Panik-Klickern.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Hotfix & Bug-Jagd ohne Historien-Unfall',
            role: 'Senior-Entwickler im On-Call-Einsatz',
            setting: 'Mitten in einer halbfertigen Änderung meldet der Support einen kritischen Bug auf `main` — und niemand weiß, welcher der letzten 64 Commits ihn eingeschleppt hat.',
            goal: 'Zwischenstand sicher stashen, Bug per `git bisect` aufspüren, Fix sauber per `revert` oder `cherry-pick` ausliefern und die goldene Rebase-Regel einhalten.',
          },
          glossary: [
            { term: 'git stash', def: 'Speichert uncommittete Änderungen auf einem temporären Stapel, damit der Working Tree blitzschnell sauber ist (`stash push -m` / `stash pop`).' },
            { term: 'git rebase', def: 'Spielt lokale Commits neu auf eine andere Basis-Spitze ab (lineare Historie) — ändert Commit-Hashes und darf niemals auf bereits geteilten Branches laufen!' },
            { term: 'git cherry-pick', def: 'Kopiert genau einen einzelnen Commit (per Hash) von einem anderen Branch auf den aktuellen Branch.' },
            { term: 'git revert vs. git reset', def: '`revert` erstellt einen neuen Gegen-Commit (historien-erhaltend, sicher auf `main`); `reset` verschiebt den Branch-Zeiger rückwärts (nur lokal!).' },
          ],
          commands: [
            { cmd: 'git stash push -m "wip: auth" / git stash pop', where: 'Git-Repository', desc: 'Parkt unfertige Änderungen sauber und holt sie später zurück' },
            { cmd: 'git revert <commit-hash>', where: 'Geteilter Branch (z. B. main)', desc: 'Macht einen Commit sicher durch einen neuen Gegen-Commit rückgängig' },
            { cmd: 'git cherry-pick <commit-hash>', where: 'Ziel-Branch', desc: 'Übernimmt gezielt einen einzelnen Commit auf den aktuellen Branch' },
            { cmd: 'git bisect start && git bisect bad && git bisect good <hash>', where: 'Bug-Suche', desc: 'Halbiert die Commit-Historie per binärer Suche bis zum exakten Bug-Commit' },
          ],
          hook: {
            title: 'Erst tippen: 64 Commits durchsuchen — wie viele Schritte braucht `git bisect`?',
            text: 'Vor 64 Commits lief der Test noch grün, heute ist er rot. Statt 64 Commits nacheinander zu testen, startest du `git bisect` (binäre Suche). Wie viele Prüfschritte brauchst du im schlimmsten Fall?',
            analogy: 'Wie „Zahlenraten zwischen 1 und 64“: Durch jedes Halbieren (64 → 32 → 16 → 8 → 4 → 2 → 1) schrumpft der Suchraum rasend schnell.',
            check: {
              type: 'choice',
              q: 'Wie viele Prüfschritte benötigt `git bisect` (binäre Suche) für 64 Commits maximal?',
              options: ['6 Schritte ($\\log_2(64) = 6$)', '32 Schritte', '64 Schritte'],
              correct: 0,
              why: 'Durch fortlaufendes Halbieren ($64 \\to 32 \\to 16 \\to 8 \\to 4 \\to 2 \\to 1$) findet `git bisect` den schuldigen Commit in nur 6 Schritten!',
            },
          },
          figures: [
            {
              caption: 'Die zwei wichtigsten Entscheidungen im Team-Git: `merge` vs. `rebase` und `revert` vs. `reset`.',
              diagram: {
                type: 'compare',
                title: 'Sicher auf geteilten Branches vs. nur lokal',
                columns: [
                  {
                    title: 'Team-sicher (Historie bleibt)',
                    items: [
                      'git merge (bewahrt echte Historie)',
                      'git revert <hash> (neuer Gegen-Commit)',
                      'git cherry-pick <hash> (Einzel-Fix holen)',
                      'Kein Force-Push nötig!',
                    ],
                  },
                  {
                    title: 'Nur für lokale, ungeteilte Branches!',
                    items: [
                      'git rebase main (neue Commit-Hashes!)',
                      'git reset --soft / --mixed / --hard',
                      'Schreibt Historie um → Gefahr bei Push!',
                      'Goldene Regel: nie auf main/shared!',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Die drei Modi von `git reset` — von sanft bis destruktiv.',
              diagram: {
                type: 'table',
                title: 'git reset: --soft vs. --mixed vs. --hard',
                headers: ['Modus', 'HEAD-Zeiger', 'Staging Area', 'Working Tree (Dateien)'],
                rows: [
                  ['--soft HEAD~1', '1 Commit zurück', 'Bleibt gestaged!', 'Bleibt erhalten'],
                  ['--mixed HEAD~1 (Standard)', '1 Commit zurück', 'Wird geleert', 'Bleibt erhalten'],
                  ['--hard HEAD~1', '1 Commit zurück', 'Wird geleert', 'ACHTUNG: Überschrieben!'],
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Commit-Historie & Branches inspizieren',
              cwd: '/home/learner/release-repo',
              files: {
                '.git/HEAD': 'ref: refs/heads/main\n',
                'api.ts': 'export const version = "2.1.0";\n',
              },
              starter: 'git log',
              ask: 'Schau dir mit `git log` die aktuelle Historie an, lege testweise einen Hotfix-Branch an (`git switch -c hotfix/urgent`) und wechsle mit `git switch main` wieder zurück.',
            },
          ],
          bites: [
            {
              title: 'Kurz parken mit `git stash` & Einzel-Commits holen mit `cherry-pick`',
              text: 'Wenn du mitten in einem Feature steckst, aber sofort auf `main` einen dringenden Fehler prüfen musst, rettet dich **`git stash push -m "wip: formular"`**: Alle geänderten getrackten Dateien werden sauber weggepackt (mit `-u` auch neue untracked Dateien), dein Working Tree ist sofort blitzblank. Nach dem Hotfix kehrst du zurück und holst deine Arbeit mit **`git stash pop`** zurück (oder **`git stash apply`**, falls der Eintrag im Stash-Stapel bleiben soll). Und wenn ein einzelner Bugfix-Commit auf einem anderen Branch schon existiert, du aber *nur genau diesen einen Commit* auf `main` brauchst, übernimmt **`git cherry-pick <hash>`** exakt diese eine Änderung.',
              analogy: '`git stash` ist die Ablageschale auf dem Schreibtisch für halbe Arbeit; `cherry-pick` pflückt eine einzige reife Kirsche vom Nachbarast.',
              takeaway: '`git stash push -m "…"` parkt Arbeit blitzschnell; `git cherry-pick <hash>` überträgt gezielt einen einzelnen Commit.',
              check: {
                type: 'choice',
                q: 'Was ist der Unterschied zwischen `git stash pop` und `git stash apply`?',
                options: [
                  '`pop` wendet den obersten Stash an und entfernt ihn danach vom Stapel; `apply` wendet ihn an und behält ihn als Kopie im Stash',
                  '`apply` löscht alle geänderten Dateien sofort',
                  '`pop` funktioniert nur auf dem Branch `main`',
                ],
                correct: 0,
                why: '`pop` = anwenden + vom Stapel löschen (falls konfliktfrei); `apply` = anwenden und im Stapel behalten.',
              },
            },
            {
              title: '`rebase` vs. `merge` & die Goldene Regel der Historie',
              text: 'Um deinen lokalen Feature-Branch auf den neuesten Stand von `main` zu bringen, hast du zwei Wege: **`git merge main`** erzeugt einen Merge-Commit und bewahrt die exakte zeitliche Verzweigung. **`git rebase main`** dagegen hebt deine lokalen Feature-Commits kurz ab und spielt sie *neu* oben auf die aktuelle Spitze von `main` auf — Ergebnis: eine schnurgerade, sehr lesbare Historie, aber **neue Commit-Hashes**! Daraus folgt die **Goldene Regel von `git rebase`**: *Rebase niemals Commits, die bereits auf einen gemeinsamen Branch (wie `main` oder einen geteilten Team-Branch) gepusht wurden!* Sonst zwingst du dein Team in kaputte Historien und gefährliche Force-Pushes.',
              analogy: 'Solange du allein im Entwurfsheft arbeitest, darfst du Seiten neu ordnen (`rebase`). Sobald Kopien an Kollegen verteilt sind, klebst du Ergänzungen hinten an (`merge`).',
              takeaway: '`rebase` hält lokale Feature-Branches vor dem Pull Request schön linear — auf geteilten Branches gilt striktes Rebase-Verbot!',
              contrast: {
                myth: '`git rebase` und `git merge` machen technisch dasselbe — `rebase` ist einfach die modernere Schreibweise.',
                reality: '`rebase` erzeugt völlig neue Commits mit neuen SHA-Hashes (schreibt Historie um), während `merge` bestehende Commits unverändert lässt.',
                why: 'Genau deshalb führt ein Rebase auf bereits geteilten Branches zu massiven Synchronisationskonflikten im Team.',
              },
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Es ist eine sichere Best Practice, den gemeinsamen `main`-Branch nach dem Push regelmäßig per `git rebase` und `git push --force` umzuschreiben.',
                answer: false,
                why: 'Falsch! Das verletzt die Goldene Rebase-Regel und zerschießt die lokalen Kopien aller Teammitglieder.',
              },
            },
            {
              title: 'Fehler rückgängig (`reset` vs. `revert`) & Bug-Suche mit `git bisect`',
              text: 'Wenn ein falscher Commit schon auf `main` gepusht wurde, nutze **immer `git revert <hash>`**: Es erzeugt einen *neuen* Commit, der die Änderung exakt umkehrt — sicher für alle Kollegen! **`git reset`** dagegen verschiebt den Branch-Zeiger rückwärts und gehört nur auf *lokale*, ungeteilte Commits: **`--soft`** lässt Dateien gestaged, **`--mixed`** (Standard) entstagt sie, und **`--hard`** überschreibt auch deine Arbeitsdateien (Vorsicht — nicht committete Arbeit ist weg!). Und wenn ein Bug sich unbemerkt eingeschlichen hat, startest du **`git bisect start`**, markierst heute als `git bisect bad` und einen alten funktionierenden Commit als `git bisect good <hash>`: Git springt per **binärer Suche** immer in die Mitte, bis der schuldige Commit entlarvt ist (`git bisect reset` beendet die Suche).',
              analogy: '`revert` ist die offizielle Stornobuchung im Kassenbuch; `reset --hard` reißt die Seite komplett heraus — und `git bisect` ist der Detektiv mit binärem Halbierungs-Trick.',
              takeaway: 'Gepushter Fehler? `git revert`! Lokaler Tippfehler? `git reset --soft/--mixed`. Unbekannter Bug-Commit? `git bisect`!',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Ein fehlerhafter Commit wurde bereits auf den gemeinsamen `main`-Branch gepusht. Wie machst du ihn teamsicher rückgängig?',
                options: [
                  'Mit `git revert <hash>` (erzeugt einen neuen, nachvollziehbaren Gegen-Commit)',
                  'Mit `git reset --hard HEAD~1` und `git push --force` auf `main`',
                  'Mit `git stash drop`',
                ],
                correct: 0,
                why: '`git revert` schreibt keine geteilte Historie um und funktioniert völlig konfliktfrei für das gesamte Team.',
              },
            },
          ],
          example: {
            problem: 'Zwischen zwei Releases (128 Commits Abstand) ist ein Performance-Bug aufgetreten. Wie findest du den exakten Commit mit `git bisect` und machst ihn auf `main` sicher rückgängig?',
            code: '# 1. Binäre Suche starten (max. 7 Schritte für 128 Commits!)\ngit bisect start\ngit bisect bad HEAD\ngit bisect good v2.0.0\n\n# 2. Bei jedem Schritt testen (oder automatisieren!):\ngit bisect run npm test\n# -> Ausgabe: "9c4a12b is the first bad commit"\n\n# 3. Suche sauber beenden & schuldigen Commit teamsicher umkehren:\ngit bisect reset\ngit revert 9c4a12b',
            steps: [
              '`git bisect start` markiert den aktuellen Stand (`HEAD`) als `bad` und den bekannten guten Tag `v2.0.0` als `good`.',
              'Mit `git bisect run npm test` (oder manuell `good`/`bad`) halbiert Git die 128 Commits automatisch in maximal $\\log_2(128) = 7$ Durchläufen.',
              '`git bisect reset` bringt dich sauber zurück auf deinen ursprünglichen Branch.',
              '`git revert 9c4a12b` kehrt den gefundenen Bug-Commit auf `main` per neuem Gegen-Commit sicher um.',
            ],
            answer: 'In 7 statt 128 Tests den exakten Verursacher gefunden und ohne Historien-Bruch auf `main` behoben.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum ist `git bisect reset` am Ende der Suche so wichtig?',
              options: [
                'Weil du während `bisect` im „detached HEAD“-Zustand mitten in alten Commits stehst — `reset` bringt dich zurück auf deinen normalen Branch',
                'Weil `git bisect reset` den gefundenen Commit automatisch löscht',
                'Weil sonst alle Dateien aus dem Repo gelöscht werden',
              ],
              correct: 0,
              explain: '`git bisect reset` beendet den Bisect-Modus und checkt wieder den Ausgangs-Branch aus.',
            },
            whatIf: {
              question: 'Was, wenn du stattdessen per `git reset --hard HEAD~1` aus Versehen einen lokalen Commit verloren hast?',
              answer: 'Solange der Commit einmal committet war, rettet dich fast immer `git reflog`! Dort siehst du die alten HEAD-Positionen der letzten Tage und kannst den Commit per Hash zurückholen.',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              level: 1,
              prompt: 'Ordne jede Praxissituation dem genau passenden Profi-Git-Befehl zu.',
              groups: ['git stash / cherry-pick', 'git revert / git reset', 'git bisect'],
              items: [
                { text: 'Halbfertige Änderungen schnell wegpacken, um auf `main` zu wechseln', group: 0 },
                { text: 'Einen einzelnen Sicherheits-Fix von `dev` gezielt auf `release-1.2` übernehmen', group: 0 },
                { text: 'Bereits gepushten Fehler-Commit auf `main` sauber durch Gegen-Commit umkehren', group: 1 },
                { text: 'Letzten lokalen (noch nicht gepushten) Commit auflösen, Änderungen aber behalten (`--soft`)', group: 1 },
                { text: 'In 200 Commits per binärer Suche den exakten Bug-Auslöser finden', group: 2 },
              ],
              hints: ['Parken/Pflücken vs. Rückgängig machen vs. Binäre Bug-Suche.'],
              explain: 'Jedes dieser fünf Werkzeuge löst eine ganz bestimmte Alltags-Krisensituation sauber und stressfrei.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Ein Kollege will einen versehentlich auf den gemeinsamen `main`-Branch gepushten Bug-Commit entfernen und tippt diese Befehlsfolge. Welche Zeile gefährdet das ganze Team?',
              steps: [
                'git switch main',
                'git pull origin main',
                'git reset --hard HEAD~1 && git push --force origin main',
                'echo "Bug entfernt"',
              ],
              errorIndex: 2,
              fixes: [
                'Stattdessen historien-erhaltend arbeiten: `git revert HEAD && git push origin main`',
                '`git switch main` weglassen',
                '`--hard` durch `--soft` ersetzen, aber weiterhin `--force` auf `main` pushen',
              ],
              correctFix: 0,
              hints: ['Warum ist Umschreiben + Force-Push auf einem geteilten `main`-Branch tabu?'],
              explain: '`git revert HEAD` kehrt die Änderung mit einem neuen Commit um — sauber, nachvollziehbar und ohne Force-Push auf `main`.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Vervollständige die wichtigsten Profi-Git-Befehle.',
              text: 'Um unfertige Änderungen kurz zu parken, nutzt du `git {{1}}`. Um einen einzelnen Commit per Hash auf den aktuellen Branch zu kopieren, nutzt du `git {{2}} <hash>`. Und um nach einer binären Fehlersuche wieder normal auf deinem Branch zu landen, führst du `git bisect {{3}}` aus.',
              gaps: [['stash'], ['cherry-pick'], ['reset']],
              distractors: ['rebase', 'blame', 'drop'],
              hints: ['Parkstapel, Kirsche pflücken, Bisect-Modus beenden.'],
              explain: '`stash`, `cherry-pick` und `bisect reset` sparen in kritischen Situationen Stunden.',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Welche Aussagen zu `git reset`, `git rebase` und `git bisect` sind richtig?',
              options: [
                '`git reset --soft HEAD~1` nimmt den letzten Commit zurück, lässt die Änderungen aber in der Staging Area erhalten',
                '`git reset --hard HEAD~1` verwirft auch uncommittete Änderungen im Working Tree',
                'Man sollte niemals bereits auf `main` gepushte Commits mit `git rebase` umschreiben',
                '`git bisect` prüft zwangsläufig jeden einzelnen Commit linear von hinten nach vorne',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Welchen Suchalgorithmus nutzt `git bisect`?'],
              explain: '`git bisect` nutzt binäre Suche ($O(\\log n)$), nicht lineare Suche! Die ersten drei Aussagen sind zentrale Git-Regeln.',
            },
            {
              type: 'scenario',
              afterBite: 2,
              level: 3,
              prompt: 'Freitagnachmittag-Notfall: Triff vier ruhige Profi-Entscheidungen im Team-Repository!',
              start: 'g1',
              meters: [
                { id: 'team', label: 'Team-Sicherheit', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'speed', label: 'Lösungstempo', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'g1',
                  text: 'Du änderst gerade 4 Dateien auf `feat/dashboard` (noch nichts committet), als ein kritischer Checkout-Bug auf `main` gemeldet wird. Was tust du zuerst?',
                  choices: [
                    {
                      text: '`git stash push -m "wip: dashboard"` und danach `git switch main`.',
                      next: 'g2',
                      score: 2,
                      feedback: 'Perfekt! Deine Arbeit ist sicher geparkt und der Working Tree ist sauber für den Notfall.',
                      effects: { team: 15, speed: 20 },
                    },
                    {
                      text: 'Alle 4 halbfertigen Dateien einfach löschen (`git reset --hard`), Hauptsache schnell.',
                      next: 'g2',
                      score: 0,
                      feedback: 'Schmerzhaft! Deine uncommittete Arbeit der letzten zwei Stunden wäre unwiderruflich verloren.',
                      effects: { team: -10, speed: -20 },
                    },
                  ],
                },
                {
                  id: 'g2',
                  text: 'Auf `main` lief der Checkout vor 32 Commits noch einwandfrei. Du hast ein automatisches Testskript `npm run test:checkout`. Wie findest du den schuldigen Commit am schnellsten?',
                  choices: [
                    {
                      text: '`git bisect start`, `bad HEAD`, `good v1.9.0` und `git bisect run npm run test:checkout` (nur ~5 Schritte!).',
                      next: 'g3',
                      score: 2,
                      feedback: 'Genial! Automatisiertes `git bisect run` liefert dir in Sekunden den exakten Verursacher-Hash.',
                      effects: { team: 15, speed: 25 },
                    },
                    {
                      text: 'Alle 32 Commits per Hand nacheinander auschecken und einzeln durchklicken.',
                      next: 'g3',
                      score: 1,
                      feedback: 'Funktioniert im Prinzip, kostet aber unnötig viel wertvolle Ausfallzeit im Incident.',
                      effects: { speed: -10 },
                    },
                  ],
                },
                {
                  id: 'g3',
                  text: '`git bisect` identifiziert Commit `f3a91c2`, der bereits auf `origin/main` gepusht ist. Nach `git bisect reset`: Wie entschärfst du `main` jetzt sauber?',
                  choices: [
                    {
                      text: '`git revert f3a91c2 && git push origin main` — sauberer Gegen-Commit ohne Historien-Umschreibung.',
                      score: 2,
                      feedback: 'Mustergültig! Der Checkout läuft wieder, die Historie bleibt intakt, kein Kollege verliert Arbeit.',
                      effects: { team: 20, speed: 5 },
                    },
                    {
                      text: '`git rebase -i` auf `main` ausführen, den Commit löschen und `git push --force origin main`.',
                      score: 0,
                      feedback: 'Alarm! Force-Push auf `main` bricht die lokalen Repositories des ganzen Teams.',
                      effects: { team: -35, speed: -10 },
                    },
                  ],
                },
              ],
              hints: ['Parken mit `stash`, schnell finden mit `bisect`, auf `main` immer `revert` statt Force-Push!'],
              explain: 'Stash + Bisect + Revert ist der klassische DevOps-Dreiklang für ruhige, fehlerfreie Produktions-Hotfixes.',
            },
          ],
        }),
      },

      /* ---------- Lektion 23 ---------- */
      {
        id: 'slnx-l23',
        title: 'Linux-Sicherheit & Härtung: Firewall (ufw), Updates, Dateirechte & Secrets (.env)',
        goal: 'Einen Linux-Server mit `ufw` sicher abschirmen (ohne sich auszusperren), Sicherheits-Updates automatisieren, Least-Privilege-Dateirechte setzen und `.env`-Secrets vor Git-Leaks schützen.',
        set: makeSet('slnx-l23-set', now, {
          kind: 'software',
          topic: 'Linux-Härtung: Firewall (ufw), Updates, Rechte & .env-Secrets',
          intro: 'Ein neuer Cloud-Server wird oft innerhalb von Minuten von automatisierten Bots gescannt — mit vier einfachen Härtungs-Grundregeln schließt du 95 % der typischen Angriffsfläche.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Erste 15 Minuten auf einem neuen Produktions-Server',
            role: 'Security-bewusster Linux-Admin',
            setting: 'Ein frischer Linux-Server geht heute ans Netz. Datenbank-Port 5432 steht noch offen, `.env` ist für alle Benutzer lesbar und die Firewall ist aus.',
            goal: 'Firewall (`ufw`) ohne SSH-Lockout aktivieren, Updates einrichten und `.env`-Dateien auf Dateisystem- und Git-Ebene wasserdicht absichern.',
          },
          glossary: [
            { term: 'ufw (Uncomplicated Firewall)', def: 'Benutzerfreundliches Frontend für die Linux-Firewall (iptables/nftables) — Prinzip „Default Deny Incoming“, nur explizit benötigte Ports öffnen.' },
            { term: 'Default Deny (Standard-Verbot)', def: 'Sicherheitsprinzip: Alles Eingehende wird standardmäßig blockiert (`ufw default deny incoming`), nur notwendige Ports (22, 80, 443) werden erlaubt.' },
            { term: 'unattended-upgrades', def: 'Automatischer Dienst unter Debian/Ubuntu, der kritische Sicherheits-Patches zeitnah und selbstständig installiert.' },
            { term: 'Secrets-Management (.env)', def: 'Strikte Trennung von Quellcode und Geheimnissen (Passwörter, API-Keys): `.env` gehört in `.gitignore` & `.dockerignore` und auf dem Server auf `chmod 600`.' },
          ],
          commands: [
            { cmd: 'sudo ufw allow OpenSSH && sudo ufw allow 80,443/tcp', where: 'Server-Terminal', desc: 'Erlaubt SSH sowie HTTP/HTTPS — zwingend VOR `ufw enable`!' },
            { cmd: 'sudo ufw default deny incoming && sudo ufw enable', where: 'Server-Terminal', desc: 'Blockiert alle anderen eingehenden Ports und aktiviert die Firewall' },
            { cmd: 'sudo ufw status verbose', where: 'Server-Terminal', desc: 'Zeigt aktive Firewall-Regeln und Standard-Policies an' },
            { cmd: 'chmod 600 .env', where: 'App-Verzeichnis', desc: 'Schränkt Lese- und Schreibrechte der Secrets-Datei streng auf den Besitzer ein' },
          ],
          hook: {
            title: 'Erst tippen: Der klassische Firewall-Lockout!',
            text: 'Du bist per SSH auf einem Remote-Server eingeloggt und tippst sofort `sudo ufw default deny incoming` und `sudo ufw enable` — *ohne* vorher Port 22 (`OpenSSH`) erlaubt zu haben. Was droht beim nächsten Verbindungsaufbau?',
            analogy: 'Du baust eine Panzertür ein, wirfst sie hinter dir zu und lässt den Schlüssel drinnen liegen.',
            check: {
              type: 'choice',
              q: 'Was passiert, wenn du `ufw default deny incoming` + `ufw enable` ausführst, bevor du SSH (Port 22) erlaubt hast?',
              options: [
                'Du sperrst dich selbst aus — neue SSH-Verbindungen werden von deiner eigenen Firewall geblockt!',
                '`ufw` erlaubt SSH automatisch für immer, auch ohne Regel',
                'Die Firewall schaltet sich nach 5 Sekunden von selbst wieder aus',
              ],
              correct: 0,
              why: 'Immer **zuerst** `sudo ufw allow OpenSSH` (bzw. deinen SSH-Port) setzen, **dann erst** `sudo ufw enable`!',
            },
          },
          figures: [
            {
              caption: 'Die 4 Verteidigungsschichten (Defense in Depth) eines gehärteten Linux-Servers.',
              diagram: {
                type: 'layers',
                title: 'Defense in Depth: 4 Schichten der Server-Härtung',
                layers: [
                  { label: '1. Netzwerk & Firewall (ufw)', note: 'Default Deny — nur 22, 80, 443 offen; DB-Ports nie ins Internet!' },
                  { label: '2. Zugang & SSH-Härtung', note: 'Ed25519-Keys, PasswordAuthentication no, PermitRootLogin no' },
                  { label: '3. System & Updates', note: 'apt upgrade + unattended-upgrades gegen bekannte CVEs' },
                  { label: '4. App, Rechte & Secrets', note: 'Non-Root-User, chmod 600 .env, .gitignore & Secret-Rotation' },
                ],
              },
            },
            {
              caption: 'Sichere Dateirechte im Vergleich — warum `chmod 777` niemals eine Lösung ist.',
              diagram: {
                type: 'table',
                title: 'Typische Linux-Dateirechte in der Praxis',
                headers: ['Modus', 'Symbolisch', 'Geeignet für'],
                rows: [
                  ['600', '-rw-------', 'Private SSH-Keys, .env-Secrets, DB-Passwörter'],
                  ['644', '-rw-r--r--', 'Normale Configs, HTML, Quellcode (nicht geheim)'],
                  ['755', '-rwxr-xr-x', 'Ausführbare Skripte, Programme, Verzeichnisse'],
                  ['777', '-rwxrwxrwx', 'NIEMALS in Produktion — jeder darf ändern & ausführen!'],
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Secrets-Check im Projektordner',
              cwd: '/home/learner/app',
              files: {
                '.env': 'DB_PASS=s3cr3t-prod-key\nPORT=443\n',
                '.gitignore': 'node_modules/\n',
                'server.js': 'console.log("ok");\n',
              },
              starter: 'ls -la',
              ask: 'Prüfe mit `ls -la` die versteckte `.env`-Datei und lies `.gitignore` mit `cat .gitignore` — siehst du die zwei Sicherheitslücken sofort?',
            },
          ],
          bites: [
            {
              title: 'Firewall mit `ufw`: Default Deny ohne eigenen Lockout',
              text: 'Ein Webserver braucht nach außen fast immer nur **HTTPS (`443`)**, **HTTP (`80` für Redirect/Zertifikate)** und **SSH (`22`)** — niemals sollten Datenbank-Ports wie PostgreSQL (`5432`) oder Redis (`6379`) direkt im Internet stehen! Mit **`ufw`** setzt du das Prinzip **Default Deny** um: (1) `sudo ufw default deny incoming`, (2) `sudo ufw default allow outgoing`, (3) **Zuerst SSH erlauben**: `sudo ufw allow OpenSSH`, (4) Web-Ports öffnen: `sudo ufw allow 80,443/tcp`, (5) Erst jetzt aktivieren: **`sudo ufw enable`** und mit `sudo ufw status verbose` prüfen.',
              analogy: 'Ein guter Türsteher lässt nur Gäste auf der Gästeliste (22, 80, 443) hinein — alle anderen Türen bleiben fest verschlossen.',
              takeaway: 'Firewall-Reihenfolge merken: erst `allow OpenSSH`, dann Web-Ports, erst ganz am Schluss `ufw enable`!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Deine Web-App läuft auf einem Linux-Server zusammen mit PostgreSQL (Port 5432) auf derselben Maschine. Welche Ports sollten in `ufw` nach außen (Internet) offen sein?',
                options: [
                  'Nur SSH (22) sowie HTTP/HTTPS (80, 443) — Port 5432 bleibt geschlossen (lokal via `127.0.0.1` / Docker-Netz)',
                  'Alle Ports von 1 bis 65535, damit es keine Verbindungsfehler gibt',
                  'Port 5432 und 6379 öffentlich für `0.0.0.0/0`',
                ],
                correct: 0,
                why: 'Datenbanken gehören nie direkt ans öffentliche Internet — lokale Dienste sprechen über `127.0.0.1` oder ein privates Netz.',
              },
            },
            {
              title: 'Regelmäßige Updates & Minimale Rechte (Least Privilege)',
              text: 'Die meisten Server-Einbrüche nutzen keine geheimen „Zero-Day“-Lücken, sondern seit Monaten bekannte, längst gepatchte Sicherheitsfehler. Halte dein System aktuell (`sudo apt update && sudo apt upgrade`) und aktiviere **`unattended-upgrades`** für automatische Sicherheits-Updates. Ebenso wichtig: **Keine Dienste unnötig als `root`** laufen lassen und **niemals `chmod 777`** als „Schnell-Fix“ für Berechtigungsfehler verwenden! `chmod 777` erlaubt jedem Benutzer auf dem System, fremde Dateien zu lesen, zu manipulieren oder Schadcode einzuschleusen — stattdessen prüfst du gezielt Besitzer (`chown`) und wählst `644`, `755` oder `600`.',
              analogy: '`chmod 777` gegen einen „Permission denied“-Fehler ist wie die Haustür komplett aus den Angeln zu heben, weil der Schlüssel gerade klemmt.',
              takeaway: 'Automatische Sicherheits-Updates aktivieren, `chmod 777` strikt verbieten, Dienste unter eigenen unprivilegierten Usern betreiben.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Wenn ein Webserver eine Konfigurationsdatei nicht lesen kann, ist `chmod 777` die empfohlene Standard-Lösung.',
                answer: false,
                why: 'Falsch! `chmod 777` gibt allen Nutzern Vollzugriff inklusive Schreib- und Ausführungsrechten — stattdessen setzt man gezielt Besitzer/Gruppe (`chown`) und minimale Rechte wie `640` oder `600`.',
              },
            },
            {
              title: 'Secrets-Management: `.env`, `.gitignore` & was tun nach einem Leak?',
              text: 'Passwörter, API-Tokens und Datenbank-URLs gehören **niemals fest in den Quellcode** und **niemals in ein Git-Repository**! Stattdessen werden sie über Umgebungsvariablen bzw. eine lokale **`.env`-Datei** geladen: (1) `.env` sofort in **`.gitignore`** und **`.dockerignore`** eintragen (ins Repo gehört höchstens eine harmlose `.env.example` mit leeren Platzhaltern), (2) auf dem Server die Rechte mit **`chmod 600 .env`** auf den Dienst-Benutzer beschränken. **Kritische Regel nach einem Versehen:** Wurde ein Secret *einmal* nach GitHub/GitLab gepusht, reicht späteres Löschen im nächsten Commit *nicht* — Bots scannen öffentliche Repos in Sekunden! Ein geleaktes Secret gilt sofort als verbrannt und muss **umgehend rotiert (neu erzeugt & widerrufen)** werden.',
              analogy: 'Ein einmal ins Internet gepushtes Passwort ist wie ein laut durch ein Megafon gerufener PIN-Code — leiser werden hilft nicht mehr, nur eine neue Karte (Rotation).',
              takeaway: '`.env` → `.gitignore` + `.dockerignore` + `chmod 600`; ein geleaktes Secret immer sofort **rotieren**!',
              contrast: {
                myth: 'Wenn ich ein versehentlich committetes Passwort im nächsten Commit wieder lösche, ist es sicher aus Git verschwunden.',
                reality: 'Der alte Commit bleibt in der Git-Historie sichtbar — und bei einem Push haben automatisierte Scanner den Schlüssel oft schon nach wenigen Sekunden abgegriffen.',
                why: 'Deshalb heißt die einzige sichere Erstmaßnahme: Secret sofort widerrufen & neu ausstellen (rotieren)!',
              },
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Du bemerkst, dass du vor 2 Minuten versehentlich einen echten Produktions-API-Key in ein öffentliches Git-Repo gepusht hast. Was ist die **allerwichtigste** Sofortmaßnahme?',
                options: [
                  'Den API-Key sofort beim Anbieter widerrufen und einen neuen erzeugen (Secret rotieren), danach aus dem Repo bereinigen',
                  'Nur einen zweiten Commit pushen, der die Zeile löscht — damit ist der Key sicher',
                  'Das Projekt einfach umbenennen',
                ],
                correct: 0,
                why: 'Die Git-Historie bewahrt den alten Commit und Bots lesen öffentliche Pushes in Sekunden — nur sofortige Rotation macht den gestohlenen Key wertlos.',
              },
            },
          ],
          example: {
            problem: 'Härtungs-Checkliste für einen neuen Webserver mit Ubuntu/Debian und einer App unter `/srv/app` (`.env`-Datei vorhanden).',
            code: '# 1. Firewall sicher aktivieren (SSH ZUERST!)\nsudo ufw default deny incoming\nsudo ufw default allow outgoing\nsudo ufw allow OpenSSH\nsudo ufw allow 80,443/tcp\nsudo ufw enable\nsudo ufw status verbose\n\n# 2. Sicherheits-Updates\nsudo apt update && sudo apt upgrade -y\n\n# 3. Secrets härten\nchmod 600 /srv/app/.env\necho ".env" >> /srv/app/.gitignore',
            steps: [
              'Standard-Policy `deny incoming` sperrt alle unbenötigten Ports (wie DB 5432).',
              '`allow OpenSSH` kommt zwingend *vor* `ufw enable`, um einen Selbst-Lockout zu verhindern.',
              'Systempakete werden aktualisiert (und `unattended-upgrades` aktiviert).',
              '`.env` erhält `chmod 600` (nur Besitzer lesbar) und steht in `.gitignore`, damit kein Secret im Repo landet.',
            ],
            answer: 'Minimal-Angriffsfläche, geschützte Secrets und aktiver Update-Schutz in wenigen klaren Befehlen.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum enthält die Firewall-Konfiguration explizit `allow 80,443/tcp`, aber nicht `allow 5432/tcp`?',
              options: [
                'Weil nur Web-Traffic (HTTP/HTTPS) öffentlich erreichbar sein soll; die Datenbank wird nur intern angesprochen',
                'Weil `ufw` maximal drei Ports pro Server unterstützt',
                'Weil PostgreSQL über Port 80 läuft',
              ],
              correct: 0,
              explain: 'Jeder unnötig geöffnete Port vergrößert die Angriffsfläche — interne Dienste bleiben hinter der Firewall.',
            },
            whatIf: {
              question: 'Was solltest du statt einer echten `.env` für dein Team im Git-Repo ablegen?',
              answer: 'Eine Vorlage `.env.example` mit den benötigten Variablennamen und leeren Platzhaltern (`DB_PASS=changeme`), aber *niemals* echten Zugangsdaten.',
            },
          },
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Bringe die Aktivierung der Linux-Firewall (`ufw`) auf einem Remote-Server in die einzig sichere Reihenfolge ohne Lockout-Gefahr!',
              items: [
                'sudo ufw default deny incoming',
                'sudo ufw allow OpenSSH',
                'sudo ufw allow 80,443/tcp',
                'sudo ufw enable',
                'sudo ufw status verbose',
              ],
              hints: ['SSH muss zwingend erlaubt sein, bevor `ufw enable` die Firewall scharfschaltet!'],
              explain: 'Erst Standard-Regel und SSH/Web-Freigaben definieren, erst danach `ufw enable` — so bleibt dein SSH-Zugang sicher offen.',
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Datei dem richtigen Linux-Berechtigungsmodus zu.',
              groups: ['600 (-rw-------)', '644 (-rw-r--r--)', '755 (-rwxr-xr-x)'],
              items: [
                { text: 'Produktions-Secrets in `/srv/app/.env`', group: 0 },
                { text: 'Privater SSH-Schlüssel `~/.ssh/id_ed25519`', group: 0 },
                { text: 'Öffentliche `index.html` oder `README.md`', group: 1 },
                { text: 'Ausführbares Backup-Skript `/usr/local/bin/backup.sh`', group: 2 },
              ],
              hints: ['Geheimnisse = 600, normale Dateien = 644, ausführbare Skripte = 755.'],
              explain: 'Jede Datei erhält exakt so viele Rechte wie nötig — nicht mehr und niemals `777`!',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Ein Kollege richtet einen neuen App-Server ein und glaubt, alles sei sicher. Finde die gravierendste Sicherheitslücke in diesem Ablauf!',
              steps: [
                'sudo ufw allow OpenSSH && sudo ufw allow 443/tcp && sudo ufw enable',
                'sudo apt update && sudo apt upgrade -y',
                'chmod 777 /srv/app/.env',
                'sudo systemctl enable --now merkora-api',
              ],
              errorIndex: 2,
              fixes: [
                'Rechte der `.env` auf den App-Besitzer beschränken: `chmod 600 /srv/app/.env` (und Besitzer mit `chown deploy:deploy` sauber setzen)',
                '`ufw enable` wieder ausschalten',
                'System-Updates deaktivieren',
              ],
              correctFix: 0,
              hints: ['Welche Zeile macht alle Passwörter für jeden Benutzer auf dem Server les- und änderbar?'],
              explain: '`chmod 777` auf einer `.env`-Datei ist ein schwerer Sicherheitsverstoß — Secrets verlangen streng `chmod 600`!',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Welche Maßnahmen gehören zu professionellem Secrets-Management und Server-Härtung?',
              options: [
                '`.env` sowohl in `.gitignore` als auch in `.dockerignore` eintragen',
                'Ein versehentlich ins öffentliche Git gepushtes Passwort sofort beim Anbieter rotieren/widerrufen',
                'Sicherheits-Updates regelmäßig einspielen (z. B. `unattended-upgrades`)',
                'Datenbank-Port 5432 standardmäßig weltweit in `ufw` freigeben',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Gehört eine interne Datenbank ungeschützt ins öffentliche Netz?'],
              explain: 'Secrets schützen, geleakte Keys sofort rotieren, Updates aktiv halten — und Datenbank-Ports strikt geschlossen lassen.',
            },
            {
              type: 'terminal',
              afterBite: 2,
              level: 3,
              prompt: 'Mission: Härte die App in `/home/learner/app`! (1) Setze die Rechte der versteckten `.env` mit `chmod 600 .env`, (2) hänge `.env` an `.gitignore` an (`echo .env >> .gitignore`) und (3) kontrolliere die Rechte per `ls -la`.',
              cwd: '/home/learner/app',
              files: {
                '.env': 'DB_PASS=s3cr3t-prod-key\nPORT=443\n',
                '.gitignore': 'node_modules/\n',
                'server.js': 'console.log("ok");\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'chmod 600', label: 'Rechte der .env auf 600 gesetzt' },
                { kind: 'fileContains', path: '.gitignore', text: '.env', label: '.env in .gitignore ergänzt' },
                { kind: 'outputContains', text: '-rw-------', label: 'Strenge Dateirechte (-rw-------) via ls -la bestätigt' },
              ],
              solution: 'chmod 600 .env && echo .env >> .gitignore && ls -la',
              hints: ['Führe aus: `chmod 600 .env && echo .env >> .gitignore && ls -la`.'],
              explain: 'Deine `.env` ist jetzt auf Dateisystem-Ebene (`-rw-------`) UND vor versehentlichen Git-Commits geschützt!',
            },
          ],
        }),
      },

      /* ---------- Lektion 24 ---------- */
      {
        id: 'slnx-l24',
        title: 'Produktiv-Troubleshooting-Finale: Server reagiert nicht — Diagnose, Log-Analyse & Fix',
        goal: 'Alle Werkzeuge des Kurses (Bash, Prozesse, Rechte, Netzwerk, Logs, systemd, Git & Sicherheit) kombinieren, um einen echten Produktionsausfall strukturiert zu diagnostizieren, zu beheben und nachhaltig abzusichern.',
        set: makeSet('slnx-l24-set', now, {
          kind: 'software',
          topic: 'Produktiv-Troubleshooting: Systematische Incident-Diagnose & Fix',
          intro: '14:12 Uhr, Alarm im Monitoring: „HTTP 502 Bad Gateway — Kunden können nicht mehr auschecken!“ Jetzt verbinden sich alle 23 Lektionen zu deiner souveränen Incident-Routine.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'P1-Incident: Checkout-Server meldet 502 Bad Gateway',
            role: 'Lead On-Call DevOps-Engineer',
            setting: 'Nach einem kurzen Release-Deploy antwortet der Webshop mit `502 Bad Gateway`. Das Management fragt nach dem Status, die Logs laufen voll.',
            goal: 'Ohne blinde Neustarts den Ausfall nach dem 5-Schritte-Schema eingrenzen, im Terminal Beweise sichern, den Dienst gezielt reparieren und ein Blameless Postmortem ableiten.',
          },
          glossary: [
            { term: 'HTTP 502 Bad Gateway', def: 'Der vordere Reverse Proxy (z. B. Nginx) funktioniert, erhält aber vom dahinterliegenden Backend-Dienst (Upstream) keine gültige Antwort (`Connection refused`).' },
            { term: 'Triage (Eingrenzung)', def: 'Systematisches Ausschließen von Fehlerursachen von außen nach innen (HTTP → Prozess/Dienst → Port/Platte → Logs), bevor man blind Änderungen macht.' },
            { term: 'df -h / free -h', def: 'Schnell-Check für die zwei stillsten Server-Killer: volle Festplatte (`df -h` → 100 % voll) und voller Arbeitsspeicher / OOM-Kill (`free -h`).' },
            { term: 'Blameless Postmortem', def: 'Sachlicher Rückblick nach einem Vorfall ohne Schuldzuweisungen: Was geschah, was war die Grundursache (Root Cause), und welche technische Schutzmaßnahme verhindert eine Wiederholung?' },
          ],
          commands: [
            { cmd: 'curl -i http://localhost:8080/health', where: 'Incident-Schritt 1', desc: 'Misst das exakte HTTP-Symptom (z. B. 200 vs. 502 vs. Timeout)' },
            { cmd: 'ps / systemctl status api', where: 'Incident-Schritt 2', desc: 'Prüft, ob der Backend-Prozess überhaupt läuft oder abgestürzt ist' },
            { cmd: 'ss -tulpen / df -h / free -h', where: 'Incident-Schritt 3', desc: 'Prüft offene Ports sowie volle Festplatte oder OOM-Speicherengpass' },
            { cmd: 'grep 502 logs/nginx.log | tail -n 20', where: 'Incident-Schritt 4', desc: 'Isoliert gezielt die jüngsten Fehlerzeilen zur Ursachenbestimmung' },
          ],
          hook: {
            title: 'Erst tippen: Was ist der erste Fehler unter Druck?',
            text: 'Alarm: `502 Bad Gateway` auf Produktion! Ein nervöser Kollege ruft: „Starte sofort den ganzen Linux-Server neu!“ Warum ist ein blinder Reboot fast immer der schlechteste erste Reflex?',
            analogy: 'Wenn ein Auto plötzlich liegenbleibt, schaust du zuerst auf Tankanzeige und Warnleuchten — du tauschst nicht blind den Motor aus.',
            check: {
              type: 'choice',
              q: 'Warum solltest du bei `502 Bad Gateway` zuerst Logs, Dienststatus und Festplatte prüfen statt sofort den Server neu zu booten?',
              options: [
                'Ein blinder Reboot löscht flüchtige Prozess-Spuren, behebt Ursachen wie volle Platte oder Config-Fehler nicht und verlängert die Ausfallzeit',
                'Weil Linux-Server nach einem Reboot alle Dateien in `/etc` verlieren',
                'Weil `502` immer ein Browser-Fehler auf dem Laptop des Kunden ist',
              ],
              correct: 0,
              why: 'Strukturierte Diagnose in 60 Sekunden findet die echte Ursache (z. B. abgestürzter Upstream, kaputte Config, volle Platte) und löst das Problem dauerhaft!',
            },
          },
          figures: [
            {
              caption: 'Die bewährte 5-Schritte-Incident-Routine für jeden Serverausfall.',
              diagram: incidentTriageDiagram,
            },
            {
              caption: 'Schnell-Zuordnung: Vom Symptom im Browser zur wahrscheinlichsten Root Cause.',
              diagram: {
                type: 'table',
                title: 'Symptom → Schnelle Ursacheneingrenzung',
                headers: ['Symptom', 'Erster Befehl', 'Typische Ursache'],
                rows: [
                  ['502 Bad Gateway', 'systemctl status api & ss -tulpen', 'Backend tot oder falscher Port'],
                  ['Connection timed out', 'ping & ufw status', 'Firewall blockiert oder Host down'],
                  ['No space left on device', 'df -h & du -sh /var/log/*', 'Unrotierte Logs füllen Platte zu 100 %'],
                  ['Prozess verschwindet plötzlich', 'dmesg / journalctl -p err', 'OOM-Killer (RAM voll) oder fehlende .env'],
                ],
              },
            },
          ],
          labs: [
            {
              type: 'terminal',
              title: 'Incident-Sandbox: Live-Spurensuche',
              cwd: '/home/learner/incident',
              files: {
                'logs/nginx.log': '2026-04-01 14:10:02 200 GET /health\n2026-04-01 14:12:41 502 POST /checkout upstream_refused 127.0.0.1:8080\n2026-04-01 14:12:45 502 GET /api/orders upstream_refused 127.0.0.1:8080\n',
                'scripts/restart-api.sh': '#!/usr/bin/env bash\necho "restarting api"\n',
              },
              starter: 'grep 502 logs/nginx.log',
              ask: 'Untersuche die Incident-Spuren mit `ps`, `grep 502 logs/nginx.log` und `ls -l scripts/restart-api.sh`!',
            },
          ],
          bites: [
            {
              title: 'Ruhe bewahren & das 5-Schritte-Diagnose-Schema anwenden',
              text: 'In einem echten Produktionsausfall entscheidet Struktur über Minuten oder Stunden Ausfallzeit. Folge konsequent dem **5-Schritte-Schema**: (1) **Symptom reproduzieren** (`curl -i`), um genau zu sehen, ob es `502` (Upstream weg), `500` (App-Bug), `403` (Rechte) oder ein Timeout (Netz/Firewall) ist. (2) **Prozess & Dienst prüfen** (`ps`, `systemctl status`). (3) **Ressourcen & Ports checken** (`ss -tulpen`, `df -h`, `free -h`). (4) **Logs gezielt filtern** (`journalctl -u`, `grep` + `tail`). (5) **Gezielten Fix anwenden und per `curl` verifizieren**.',
              analogy: 'Wie die Checkliste im Cockpit: Gerade wenn eine Warnlampe leuchtet, rettet die feste Reihenfolge vor Kurzschlussreaktionen.',
              takeaway: 'Nie raten, immer messen: Symptom (`curl`) → Prozess (`systemctl`/`ps`) → Ressourcen (`ss`/`df`/`free`) → Logs (`journalctl`/`grep`) → Fix & Verify.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Nginx liefert Kunden `502 Bad Gateway`, und im Nginx-Error-Log steht `upstream_refused 127.0.0.1:8080`. Was bedeutet das?',
                options: [
                  'Nginx läuft, aber der dahinterliegende Backend-Dienst auf Port 8080 antwortet nicht (abgestürzt oder falsche Port-Konfiguration)',
                  'Das TLS-Zertifikat von Nginx ist abgelaufen',
                  'Die DNS-Domain des Shops existiert nicht mehr',
                ],
                correct: 0,
                why: '`502 Bad Gateway` + `upstream_refused` zeigt glasklar: Der Reverse Proxy erreicht das Backend auf `127.0.0.1:8080` nicht.',
              },
            },
            {
              title: 'Die stillen Server-Killer: Platte voll (`df -h`), OOM-Killer & kaputtes Release',
              text: 'Oft stürzt eine App scheinbar „grundlos“ ab. Prüfe deshalb bei jedem Incident reflexartig drei Klassiker: Erstens **`df -h`** — ist `/` oder `/var` zu **100 % voll** (oft durch unrotierte Logs), scheitern Datenbank-Schreibvorgänge, Sessions und selbst temporäre Dateien sofort! Zweitens **`free -h` / `journalctl`** — taucht **`Killed` / `Out of memory (OOM)`** auf, hat der Linux-Kernel den Prozess wegen RAM-Mangel abgeschossen. Drittens **letzte Änderungen (`git log -n 5`)** — 70 % aller Ausfälle passieren direkt nach einem Deploy oder einer Konfigurationsänderung (dann hilft oft ein schneller `git revert` oder Config-Rollback!).',
              analogy: '„Was hat sich zuletzt geändert?“ ist die treffsicherste Frage der gesamten IT-Forensik.',
              takeaway: 'Immer mitprüfen: `df -h` (Platte voll?), `free -h` / OOM im Journal (RAM voll?) und `git log` (letztes Release kaputt?).',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Eine zu 100 % volle Festplatte (`df -h` zeigt `100%`) kann selbst dann zu App- und Datenbank-Ausfällen führen, wenn noch genügend Arbeitsspeicher (`RAM`) frei ist.',
                answer: true,
                why: 'Ohne freien Speicherplatz scheitern Logs, Lock-Dateien, Datenbank-Transaktionen und temporäre Dateien sofort.',
              },
            },
            {
              title: 'Nach dem Fix ist vor dem Postmortem: Dauerhafte Absicherung',
              text: 'Sobald `curl -fsS` wieder `200 OK` meldet und das Monitoring grün ist, bleibt noch der wertvollste Schritt für die Zukunft: das **Blameless Postmortem** (fehlerkultur-freundliche Nachbereitung). Statt nach einem „Schuldigen“ zu suchen, beantwortet ihr drei Fragen: (1) **Timeline & Root Cause** (warum fiel der Dienst aus — z. B. fehlendes `set -euo pipefail`, fehlendes `logrotate`, fehlendes `Restart=on-failure` oder ungetestetes Release)? (2) **Erkennung** (wie schnell hat das Monitoring Alarm geschlagen)? (3) **Konkrete Gegenmaßnahmen** (z. B. Healthcheck-Alert, Log-Rotation, automatischer Rollback), damit exakt dieser Fehler nie wieder passieren kann.',
              analogy: 'Ein Incident ohne Postmortem ist wie ein bezahltes Lehrgeld, bei dem man das Lehrbuch ungelesen wegwirft.',
              takeaway: 'Jeder behobene Ausfall mündet in eine technische Schutzmaßnahme (Monitoring, `logrotate`, `Restart=on-failure`, Tests) statt Schuldzuweisungen.',
              check: {
                type: 'reveal',
                q: 'Welche drei Fragen klärt ein gutes „Blameless Postmortem“ nach einem behobenen Serverausfall?',
                answer: '1. Was war die genaue Grundursache (Root Cause) & Timeline? 2. Wie wurde der Ausfall erkannt/behoben? 3. Welche konkreten technischen Schutzmaßnahmen verhindern eine Wiederholung?',
                why: 'Systeme werden durch bessere Schutzmechanismen stabiler — nicht durch Schuldzuweisungen an Einzelpersonen.',
              },
            },
          ],
          example: {
            problem: 'Praxis-Durchlauf: Um 14:12 Uhr meldet der Shop `502 Bad Gateway`. Rekonstruiere den kompletten Weg vom Alarm bis zum verifizierten Fix.',
            steps: [
              '**1. Symptom messen:** `curl -i https://shop.merkora.de/health` bestätigt `HTTP/1.1 502 Bad Gateway`.',
              '**2. Dienst & Logs prüfen:** `systemctl status shop-api` zeigt `failed`, und `journalctl -u shop-api -n 20` meldet `EACCES: permission denied, open \'/srv/shop/.env\'` bzw. `upstream_refused 127.0.0.1:8080` im Nginx-Log.',
              '**3. Ursache erkennen:** Nach dem letzten Deploy gehörte `.env` versehentlich `root:root` mit Modus `600`, sodass der Dienst-User `deploy` sie nicht lesen konnte.',
              '**4. Fix & Verify:** `sudo chown deploy:deploy /srv/shop/.env && chmod 600 /srv/shop/.env && sudo systemctl restart shop-api && curl -fsS http://localhost:8080/health` → `{"status":"ok"}`!',
            ],
            answer: 'In 3 Minuten ohne blinden Server-Reboot diagnostiziert, sauber mit korrektem `chown`/`chmod 600` behoben und per `curl` verifiziert.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum wäre `chmod 777 /srv/shop/.env` hier ein schlechter „Schnell-Fix“ gewesen?',
              options: [
                'Weil `.env` geheime Zugangsdaten enthält — stattdessen setzt man den richtigen Besitzer (`chown deploy:deploy`) und belässt Modus `600`',
                'Weil `chmod 777` unter Linux nicht auf Dateien mit Punkt am Anfang funktioniert',
                'Weil Nginx dadurch Port 443 schließt',
              ],
              correct: 0,
              explain: 'Nie Sicherheit für Schnelligkeit opfern: `chown` + `chmod 600` löst das Rechteproblem sofort *und* bleibt sicher!',
            },
            whatIf: {
              question: 'Wie verhindert ihr im Postmortem, dass derselbe Deploy-Fehler noch einmal passiert?',
              answer: 'Im Deploy-Skript (`set -euo pipefail`) werden Besitzer/Rechte automatisch geprüft, und ein anschließender `curl -fsS`-Healthcheck prüft den Dienst direkt nach dem Restart!',
            },
          },
          bossIndex: 4,
          tasks: [
            makeLabelTask(
              'Beschrifte alle fünf Phasen der systematischen Incident-Diagnose.',
              incidentTriageDiagram,
              [0, 1, 2, 3, 4],
              ['Erst Symptom messen, dann Prozess/Dienst, Ports/Netz, Logs filtern und schließlich Fix & Verifikation.'],
              'Diese 5 Phasen bilden deinen verlässlichen Kompass bei jedem realen Serverausfall.',
            ),
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne die Maßnahmen beim akuten `502 Bad Gateway`-Ausfall in die professionellste Reihenfolge.',
              items: [
                'Symptom mit `curl -i` verifizieren (502 statt DNS/Timeout)',
                'Dienststatus (`systemctl status`) und Ports (`ss -tulpen`) prüfen',
                'Fehlerursache in `journalctl -u` / Nginx-Log mit `grep` isolieren',
                'Gezielten Fix anwenden und Erreichbarkeit mit `curl -fsS` bestätigen',
                'Blameless Postmortem schreiben & technische Schutzmaßnahme einbauen',
              ],
              hints: ['Messen → Prüfen → Logs lesen → Fix & Verify → Nachhaltig absichern.'],
              explain: 'So bleibst du im Ernstfall ruhig, schnell und lernst aus jedem Vorfall.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Bei einer zu 100 % vollen Festplatte (`/var/log/api.log` ist 40 GB groß) will ein Admin den Platz freimachen, aber `df -h` zeigt danach immer noch `100%`! Finde den fatalen Denkfehler.',
              steps: [
                'df -h  # zeigt /var 100% voll',
                'rm /var/log/api.log  # während der api-Prozess noch in die Datei schreibt',
                'df -h  # immer noch 100% belegt!',
                'echo "Server ist defekt, ich formatiere die Platte"',
              ],
              errorIndex: 1,
              fixes: [
                'Die offene Datei sicher leeren (z. B. `truncate -s 0 /var/log/api.log`) oder danach den Dienst neu laden/starten, damit der Kernel den Dateideskriptor freigibt, und `logrotate` konfigurieren',
                '`rm -rf /var/log` ausführen, um den ganzen Ordner zu löschen',
                '`chmod 777` auf `/var/log` setzen',
              ],
              correctFix: 0,
              hints: ['Wann gibt der Linux-Kernel den Speicherplatz einer gelöschten Datei erst wirklich frei?'],
              explain: 'Solange ein laufender Prozess eine gelöschte Datei noch offen hält, bleibt ihr Speicherplatz belegt! `truncate -s 0` oder ein `reload`/`restart` des Dienstes gibt ihn sofort frei.',
            },
            {
              type: 'scenario',
              afterBite: 2,
              level: 3,
              prompt: 'FINALE-SIMULATION: 14:12 Uhr — Der Merkora-Shop liefert `502 Bad Gateway`! Führe den gesamten Incident souverän zur Lösung.',
              start: 'i1',
              meters: [
                { id: 'uptime', label: 'Service-Stabilität', init: 20, min: 0, max: 100, unit: '%' },
                { id: 'sec', label: 'Sicherheit & Qualität', init: 60, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'i1',
                  text: 'Kunden sehen `502 Bad Gateway`. Du bist per SSH auf dem Server. Was ist dein allererster Schritt?',
                  choices: [
                    {
                      text: 'Systematisch prüfen: `systemctl status shop-api`, `ss -tulpen` und `journalctl -u shop-api -n 30`.',
                      next: 'i2',
                      score: 2,
                      feedback: 'Stark! Du siehst sofort: `shop-api` ist `failed`, und im Log steht `Error: ENOSPC / EACCES` nach dem letzten Deploy.',
                      effects: { uptime: 20, sec: 15 },
                    },
                    {
                      text: 'Sofort `sudo reboot` ausführen, ohne in ein einziges Log zu schauen.',
                      next: 'i2',
                      score: 0,
                      feedback: 'Zeitverlust! Der Server braucht 2 Minuten zum Booten — und nach dem Neustart erscheint derselbe `502`-Fehler sofort wieder.',
                      effects: { uptime: -10, sec: -10 },
                    },
                  ],
                },
                {
                  id: 'i2',
                  text: '`journalctl -u shop-api` zeigt zwei Probleme: (a) `/var` ist durch ein unrotiertes Log zu 98 % voll, und (b) der letzte Commit `c7b210e` hat einen kaputten API-Port (`9999` statt `8080`) auf `main` gepusht. Wie behebst du den Code-Fehler auf `main`?',
                  choices: [
                    {
                      text: 'Sauberer Rollback mit `git revert c7b210e`, neu deployen und Dienst mit `systemctl restart shop-api` starten.',
                      next: 'i3',
                      score: 2,
                      feedback: 'Mustergültig! `git revert` macht den fehlerhaften Commit teamsicher rückgängig und stellt Port 8080 sofort wieder her.',
                      effects: { uptime: 35, sec: 15 },
                    },
                    {
                      text: 'Per Hand auf dem Server im kompilierten Code herumeditieren und `git push --force` auf `main` machen.',
                      next: 'i3',
                      score: 0,
                      feedback: 'Chaos-Risiko! Manuelle Hot-Edits gehen beim nächsten Deploy verloren und Force-Push zerschießt das Team-Repo.',
                      effects: { uptime: 5, sec: -25 },
                    },
                  ],
                },
                {
                  id: 'i3',
                  text: '`curl -fsS -i http://localhost:8080/health` antwortet wieder mit `200 OK`! Wie schließt du den Incident nachhaltig ab?',
                  choices: [
                    {
                      text: '`logrotate` + `SystemMaxUse` einrichten, einen Post-Deploy-Healthcheck (`curl -fsS`) ins Deploy-Skript (`set -euo pipefail`) einbauen und ein kurzes Blameless Postmortem teilen.',
                      score: 2,
                      feedback: 'Weltklasse! Ausfall gelöst, Beweise gesichert und Wiederholung technisch ausgeschlossen.',
                      effects: { uptime: 25, sec: 10 },
                    },
                    {
                      text: 'Terminal schließen und hoffen, dass die Festplatte nicht nochmal vollläuft.',
                      score: 0,
                      feedback: 'In zwei Wochen klingelt derselbe Alarm wieder um 3 Uhr nachts!',
                      effects: { uptime: -10, sec: -15 },
                    },
                  ],
                },
              ],
              hints: ['Diagnose vor Reboot, `git revert` statt Force-Push, nachhaltig absichern statt hoffen.'],
              explain: 'Du hast genau wie ein erfahrener SRE reagiert: messen, Ursache klären, sauber beheben, verifizieren und dauerhaft vorbeugen.',
            },
            {
              type: 'terminal',
              afterBite: 1,
              level: 3,
              prompt: 'BOSS-TERMINAL-FINALE in `/home/learner/incident`: (1) Prüfe laufende Prozesse mit `ps`, (2) filtere alle `502`-Zeilen aus `logs/nginx.log` nach `report.txt`, (3) mache `scripts/restart-api.sh` mit `chmod +x` ausführbar und (4) teste die API mit `curl http://localhost:8080/health`.',
              cwd: '/home/learner/incident',
              files: {
                'logs/nginx.log': '2026-04-01 14:10:02 200 GET /health\n2026-04-01 14:12:41 502 POST /checkout upstream_refused 127.0.0.1:8080\n2026-04-01 14:12:45 502 GET /api/orders upstream_refused 127.0.0.1:8080\n',
                'scripts/restart-api.sh': '#!/usr/bin/env bash\necho "restarting api"\n',
              },
              checks: [
                { kind: 'commandRan', pattern: 'ps', label: 'Prozesse mit ps geprüft' },
                { kind: 'fileContains', path: 'report.txt', text: 'upstream_refused', label: '502-Fehler in report.txt gesichert' },
                { kind: 'commandRan', pattern: 'chmod (\\+x|755) scripts/restart-api\\.sh', label: 'Restart-Skript ausführbar gemacht' },
                { kind: 'outputContains', text: '"status":"ok"', label: 'API-Erreichbarkeit per curl verifiziert' },
              ],
              solution: 'ps && grep 502 logs/nginx.log > report.txt && chmod +x scripts/restart-api.sh && curl http://localhost:8080/health',
              hints: ['Führe die vier Schritte nacheinander (oder mit `&&`) aus: `ps`, `grep 502 logs/nginx.log > report.txt`, `chmod +x scripts/restart-api.sh`, `curl http://localhost:8080/health`.'],
              explain: 'Herzlichen Glückwunsch! Du hast Diagnose, Log-Forensik, Dateirechte und Healthcheck-Verifikation komplett aus dem Terminal heraus gemeistert!',
            },
          ],
        }),
      },
    ],
    test: makeSet('slnx-st6-test', now, {
      kind: 'software',
      topic: 'Stufentest 6: Git-Profi, Linux-Sicherheit & Troubleshooting',
      intro: 'Abschlussprüfung Stufe 6: Zeig dein Können bei Profi-Git, Server-Härtung und Incident-Diagnose.',
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jeden Befehl der passenden Disziplin aus Stufe 6 zu.',
          groups: ['Git-Profi-Workflows', 'Linux-Härtung & Secrets', 'Incident-Troubleshooting'],
          items: [
            { text: 'git revert <hash> (teamsicherer Gegen-Commit)', group: 0 },
            { text: 'git bisect start / bad / good (binäre Bug-Suche)', group: 0 },
            { text: 'sudo ufw allow OpenSSH && sudo ufw enable', group: 1 },
            { text: 'chmod 600 .env & Eintrag in .gitignore', group: 1 },
            { text: 'df -h & free -h (Platte / RAM prüfen)', group: 2 },
            { text: 'curl -i & journalctl -u api -n 50', group: 2 },
          ],
          hints: ['Ordne nach Versionskontrolle, Absicherung und Störungsanalyse.'],
          explain: 'Git-Souveränität, konsequente Härtung und ruhige Incident-Diagnose machen dich fit für echte Produktiv-Systeme.',
        },
        {
          type: 'order',
          prompt: 'Ordne das sichere Aktivieren der `ufw`-Firewall auf einem entfernten Linux-Server.',
          items: [
            'sudo ufw default deny incoming',
            'sudo ufw allow OpenSSH',
            'sudo ufw allow 80,443/tcp',
            'sudo ufw enable',
          ],
          hints: ['SSH muss zwingend vor `ufw enable` freigegeben werden!'],
          explain: 'Wer SSH zuerst erlaubt, verhindert den gefürchteten Remote-Lockout.',
        },
        {
          type: 'spotError',
          prompt: 'Nach einem Merge-Konflikt in `config.ts` lässt sich das Projekt nicht mehr bauen. Finde den Fehler im Ablauf!',
          steps: [
            'git merge feat/cache',
            '# In config.ts wurden beide Code-Teile verglichen und der richtige Wert gewählt',
            '# Die Zeile ======= blieb versehentlich in config.ts stehen',
            'git add config.ts && git commit -m "merge: resolve config"',
          ],
          errorIndex: 2,
          fixes: [
            'Alle Konflikt-Marker (`<<<<<<<`, `=======`, `>>>>>>>`) vor `git add` vollständig löschen und lokal testen',
            '`git merge --abort` nach dem Commit ausführen',
            '`git stash` vor dem Konflikt ausführen',
          ],
          correctFix: 0,
          hints: ['Was richtet ein stehengebliebener `=======`-Marker im Quellcode an?'],
          explain: 'Jeder übrig gebliebene Konflikt-Marker verursacht sofort Syntaxfehler — immer alle drei Marker entfernen und vor dem Commit testen!',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Git, Sicherheit und Troubleshooting sind wahr?',
          options: [
            'Ein versehentlich ins öffentliche Git gepushter API-Key muss sofort rotiert (widerrufen & neu erzeugt) werden',
            '`git stash push` parkt uncommittete Änderungen sauber zwischen, bevor man auf einen Hotfix-Branch wechselt',
            '`502 Bad Gateway` bedeutet typischerweise, dass der Reverse Proxy den dahinterliegenden Backend-Dienst nicht erreicht',
            '`git rebase` auf bereits gepushten Team-Branches ist immer sicherer als `git merge`',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4 anhand der Goldenen Rebase-Regel.'],
          explain: 'Aussage 4 ist falsch — bereits geteilte Branches darf man niemals rebasen!',
        },
        {
          type: 'terminal',
          prompt: 'Abschluss-Check in `/home/learner/release`: (1) Härte `.env` mit `chmod 600 .env`, (2) erstelle den Hotfix-Branch `hotfix/db` (`git switch -c hotfix/db`) und (3) filtere die `ERROR`-Zeile aus `app.log` nach `incident.txt`.',
          cwd: '/home/learner/release',
          files: {
            '.git/HEAD': 'ref: refs/heads/main\n',
            '.env': 'API_TOKEN=topsecret\n',
            '.gitignore': 'dist/\n',
            'app.log': 'INFO start\nERROR 503 db timeout\n',
          },
          checks: [
            { kind: 'commandRan', pattern: 'chmod 600', label: '.env mit chmod 600 gehärtet' },
            { kind: 'commandRan', pattern: 'git (switch|checkout) -[cb] hotfix/db', label: 'Hotfix-Branch hotfix/db angelegt' },
            { kind: 'fileContains', path: 'incident.txt', text: '503 db timeout', label: 'Fehlerzeile in incident.txt gesichert' },
          ],
          solution: 'chmod 600 .env && git switch -c hotfix/db && grep ERROR app.log > incident.txt',
          hints: ['Kombiniere `chmod 600 .env && git switch -c hotfix/db && grep ERROR app.log > incident.txt`.'],
          explain: 'Sicherheit, Git-Branching und Log-Analyse sitzen perfekt — Stufe 6 bestanden!',
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 6: Incident-Runbook & Server-Härtungs-Plan',
      brief: 'Dein Startup bereitet den Launch seiner ersten Produktiv-Plattform vor. Erstelle ein kompaktes, sofort nutzbares **DevOps-Runbook**, das sowohl die Ersthärtung des Linux-Servers als auch die Notfall-Reaktion bei einem `502`-Ausfall inklusive Git-Rollback und Blameless Postmortem abdeckt.',
      steps: [
        'Definiere die 4-Schichten-Härtung für einen neuen Linux-Server (`ufw`-Reihenfolge ohne Lockout, SSH-Key-Härtung, `unattended-upgrades`, `.env`-Schutz mit `chmod 600` & `.gitignore`).',
        'Schreibe den konkreten 5-Schritte-Diagnoseplan für einen `502 Bad Gateway`-Ausfall (`curl -i`, `systemctl status`, `ss -tulpen`, `df -h`/`free -h`, `journalctl -u`).',
        'Beschreibe das sichere Git-Notfallverfahren für einen fehlerhaften Commit auf `main` (`git stash`, `git bisect`, `git revert` — und warum kein `reset --hard` + Force-Push!).',
        'Formuliere 3 konkrete Postmortem-Schutzmaßnahmen, die nach dem Vorfall umgesetzt werden (z. B. Log-Rotation, Strict-Mode-Deploy-Skript, Secret-Rotation-Prozess).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Vollständige, lockout-freie Härtung (`ufw`, SSH, Updates, `.env` `chmod 600` + `.gitignore`)', points: 3 },
        { criterion: 'Schlüssige 5-Schritte-Incident-Diagnose inkl. `df -h` / `journalctl` / `ss` / `curl`', points: 3 },
        { criterion: 'Korrekter Git-Notfall-Workflow (`stash`, `bisect`, `revert` statt Force-Push auf `main`)', points: 2 },
        { criterion: 'Konkrete, technisch wirksame Blameless-Postmortem-Maßnahmen', points: 2 },
      ],
      starter: '1. Server-Härtung (4 Schichten):\n...\n\n2. 5-Schritte-Runbook bei HTTP 502:\n...\n\n3. Git-Notfall-Rollback & Bug-Suche:\n...\n\n4. Blameless Postmortem (3 Schutzmaßnahmen):\n...',
      solution:
        '1. Server-Härtung:\n- Firewall (`ufw`): `default deny incoming`, ZUERST `allow OpenSSH`, dann `allow 80,443/tcp`, erst danach `ufw enable` (DB-Ports bleiben intern).\n- SSH: Ed25519-Key (`chmod 600` lokal), `PasswordAuthentication no` & `PermitRootLogin no` nach Test im 2. Terminal.\n- Updates: `apt update && apt upgrade` + `unattended-upgrades`.\n- Secrets: `.env` in `.gitignore` & `.dockerignore`, auf dem Server `chown deploy:deploy .env && chmod 600 .env`; geleakte Keys immer sofort rotieren.\n\n2. 5-Schritte-Runbook bei HTTP 502:\n(1) `curl -i` bestätigt 502 Bad Gateway; (2) `systemctl status api` & `ps` prüfen Laufzustand; (3) `ss -tulpen` (Port/Bind-Adresse), `df -h` (Platte voll?) & `free -h` (OOM?); (4) `journalctl -u api -n 50 -p err` & `grep 502 /var/log/nginx/error.log`; (5) gezielten Fix anwenden (z. B. `chown`, Log bereinigen, Rollback) und mit `curl -fsS` verifizieren.\n\n3. Git-Notfallverfahren:\nLaufende Arbeit lokal mit `git stash push -m "wip"` parken, auf `main` ggf. per `git bisect start/bad/good/run` den schuldigen Commit finden (`git bisect reset` danach), und mit `git revert <hash>` teamsicher rückgängig machen (niemals `reset --hard` + Force-Push auf `main`!).\n\n4. Blameless Postmortem:\n(a) `logrotate` + `journald SystemMaxUse=500M` gegen volle Platten, (b) Deploy-Skript mit `set -euo pipefail` + automatischem `curl -fsS`-Healthcheck, (c) `Restart=on-failure` in der systemd-Unit + klare Secret-Rotation-Checkliste.',
    },
  };

  return [s4, s5, s6];
}
