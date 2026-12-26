/**
 * Offline JavaScript & Modern Web course (`starter-javascript`):
 * 6 stages · 24 lessons · 6 stage tests · 6 stage projects.
 * Combines Part A (Stages 1–3: Fundamentals, Functions/Arrays/Objects, Closures/Classes)
 * and Part B (Stages 4–6: Async/Event Loop, Browser/DOM/State, TypeScript/Testing/Security).
 * Pure & Node-safe.
 */

import type { Skill } from '../skills';
import { STARTER_VERSION } from './common';
import { buildJavascriptStagesA } from './javascriptA';
import { buildJavascriptStagesB } from './javascriptB';

const LEVELS_JS = [
  'Einsteiger',
  'Daten & Funktionen',
  'Closures & Klassen',
  'Async & Event Loop',
  'DOM & Web-Apps',
  'Architektur & TypeScript',
];

export function buildJavascriptSkill(now = Date.now()): Skill {
  return {
    id: 'starter-javascript',
    starterVersion: STARTER_VERSION,
    topic: 'JavaScript & Modernes Web',
    title: 'JavaScript & Modernes Web — Vom Fundament zur App-Architektur',
    domain: 'java',
    levels: LEVELS_JS,
    startLevel: 0,
    targetLevel: 5,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'SQL & Relationale Datenbanken', why: 'Daten für Web-Backends strukturiert speichern und abfragen' },
      { title: 'Linux, Terminal & Bash-Scripting', why: 'Build-Tools, Server und Deployments souverän im Terminal steuern' },
    ],
    plan: {
      approach:
        'In 6 Stufen mit 24 praxisnahen Lektionen und Live-JavaScript-Tests: Von Variablen, Typen, Funktionen, Arrays und Objekten über Scope, Closures, Klassen, Promises und Event Loop bis zu DOM, Events, State-Management, TypeScript-Brücke, Testing und Web-Sicherheit — 100 % offline ohne API-Key.',
      duration: 'ca. 12–16 Stunden',
    },
    stages: [...buildJavascriptStagesA(now), ...buildJavascriptStagesB(now)],
    createdAt: now,
    updatedAt: now,
  };
}
