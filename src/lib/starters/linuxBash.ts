/**
 * Offline Linux, Terminal & Bash Scripting course (`starter-linux-bash`):
 * 6 stages · 24 lessons · 6 stage tests · 6 stage projects.
 * Combines Part A (Stages 1–3: Filesystem, Pipes/Unix Philosophy, Permissions/Processes)
 * and Part B (Stages 4–6: Bash Scripting, Networking/Systemd/Containers, Git/Security/DevOps).
 * Pure & Node-safe.
 */

import type { Skill } from '../skills';
import { STARTER_VERSION } from './common';
import { buildLinuxBashStagesA } from './linuxBashA';
import { buildLinuxBashStagesB } from './linuxBashB';

const LEVELS_LINUX = [
  'Terminal-Einsteiger',
  'Pipes & Textwerkzeuge',
  'Rechte & Prozesse',
  'Bash-Scripting',
  'Netzwerk & Container',
  'DevOps & Sicherheit',
];

export function buildLinuxBashSkill(now = Date.now()): Skill {
  return {
    id: 'starter-linux-bash',
    starterVersion: STARTER_VERSION,
    topic: 'Linux, Terminal & Bash-Scripting',
    title: 'Linux, Terminal & Bash-Scripting — Souverän auf der Kommandozeile',
    domain: 'software',
    levels: LEVELS_LINUX,
    startLevel: 0,
    targetLevel: 5,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'VS Code, Debugger & Git', why: 'Editor-Workflows und Versionskontrolle perfekt mit dem Terminal verbinden' },
      { title: 'Python Komplettkurs', why: 'Komplexere Automatisierungen sauber in Python statt langen Shell-Skripten schreiben' },
    ],
    plan: {
      approach:
        'In 6 praxisorientierten Stufen mit 24 Lektionen und Terminal-Übungen: Vom Dateisystem, Pfaden, grep/awk/sed, Pipes und Umleitungen über Rechte, Benutzer, Prozesse und Paketverwaltung bis zu robusten Bash-Skripten, SSH, Netzwerkdiagnose, systemd, Containern, Profi-Git-Workflows und DevOps-Sicherheit — komplett offline.',
      duration: 'ca. 12–16 Stunden',
    },
    stages: [...buildLinuxBashStagesA(now), ...buildLinuxBashStagesB(now)],
    createdAt: now,
    updatedAt: now,
  };
}
