/**
 * Offline Java Mastery course (`starter-java`):
 * 6 stages · 24 lessons · 6 stage tests · 6 stage projects.
 * Combines Part A (Stages 1–3: Fundamentals, Methods/Arrays, OOP)
 * and Part B (Stages 4–6: Collections/Generics, Streams/Modern Java, Testing/Concurrency/JVM).
 * Pure & Node-safe.
 */

import type { Skill } from '../skills';
import { STARTER_VERSION } from './common';
import { buildJavaStagesA } from './javaA';
import { buildJavaStagesB } from './javaB';

const LEVELS_JAVA = [
  'Einsteiger',
  'Syntax & Kontrollfluss',
  'OOP-Grundlagen',
  'Collections & Generics',
  'Modernes Java',
  'JVM & Architektur',
];

export function buildJavaSkill(now = Date.now()): Skill {
  return {
    id: 'starter-java',
    starterVersion: STARTER_VERSION,
    topic: 'Java Komplettkurs',
    title: 'Java Komplettkurs — Von den Grundlagen bis zur Architektur',
    domain: 'java',
    levels: LEVELS_JAVA,
    startLevel: 0,
    targetLevel: 5,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Algorithmen & Datenstrukturen', why: 'Laufzeit, Graphen, Bäume und Dynamische Programmierung vertiefen' },
      { title: 'SQL & Relationale Datenbanken', why: 'Java-Backends sauber mit relationalen Datenbanken verbinden' },
    ],
    plan: {
      approach:
        'In 6 tiefen Stufen mit 24 Lektionen, echten Java-Code-Tests, Traces, Stufentests und Praxis-Projekten: Von Typen, Operatoren, Methoden, Strings und Arrays über Objektorientierung, Collections, Generics und Exceptions bis zu Lambdas, Streams, Records, JUnit-Testing, Concurrency und JVM-Architektur — komplett offline ohne API-Key.',
      duration: 'ca. 14–18 Stunden',
    },
    stages: [...buildJavaStagesA(now), ...buildJavaStagesB(now)],
    createdAt: now,
    updatedAt: now,
  };
}
