/**
 * Offline Algorithms & Data Structures course (`starter-algorithms`):
 * 6 stages · 24 lessons · 6 stage tests · 6 stage projects.
 * Combines Part A (Stages 1–3: Big-O/Basic Structures, Search/Sort/Hashing, Recursion/Trees)
 * and Part B (Stages 4–6: Graphs/Shortest Paths, DP/Greedy/Backtracking, Strings/NP/System Design).
 * Pure & Node-safe.
 */

import type { Skill } from '../skills';
import { STARTER_VERSION } from './common';
import { buildAlgorithmsStagesA } from './algorithmsA';
import { buildAlgorithmsStagesB } from './algorithmsB';

const LEVELS_ALGO = [
  'Big-O & Basisstrukturen',
  'Suchen, Sortieren & Hashing',
  'Rekursion & Bäume',
  'Graphen & kürzeste Wege',
  'DP, Greedy & Backtracking',
  'Komplexität & Systemdesign',
];

export function buildAlgorithmsSkill(now = Date.now()): Skill {
  return {
    id: 'starter-algorithms',
    starterVersion: STARTER_VERSION,
    topic: 'Algorithmen & Datenstrukturen',
    title: 'Algorithmen & Datenstrukturen — Vom Big-O-Denken zum Systemdesign',
    domain: 'java',
    levels: LEVELS_ALGO,
    startLevel: 0,
    targetLevel: 5,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Python Komplettkurs', why: 'Algorithmen idiomatisch in Python implementieren und testen' },
      { title: 'Java Komplettkurs', why: 'Datenstrukturen und Collections typensicher in Java meistern' },
    ],
    plan: {
      approach:
        'In 6 tiefen Stufen mit 24 Lektionen, Visualisierungen, Laufzeit-Analysen und echten Code-Aufgaben: Von Big-O, Arrays, Stacks, Queues und Linked Lists über binäre Suche, Sortierverfahren, Hash-Tabellen, Rekursion, Zwei-Zeiger und Bäume bis zu BFS/DFS, Dijkstra, Dynamischer Programmierung, Greedy, Backtracking, String-Algorithmen, P vs. NP und skalierbarem Systemdesign — 100 % offline.',
      duration: 'ca. 14–18 Stunden',
    },
    stages: [...buildAlgorithmsStagesA(now), ...buildAlgorithmsStagesB(now)],
    createdAt: now,
    updatedAt: now,
  };
}
