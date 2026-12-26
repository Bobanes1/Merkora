/**
 * Offline SQL & Relational Databases course (`starter-sql-mastery`):
 * 6 stages · 24 lessons · 6 stage tests · 6 stage projects.
 * Combines Part A (Stages 1–3: SELECT/WHERE, Aggregation, JOINs)
 * and Part B (Stages 4–6: Subqueries/CTEs/Window Functions, Schema/Normalization, Indexes/ACID/Performance).
 * Pure & Node-safe.
 */

import type { Skill } from '../skills';
import { STARTER_VERSION } from './common';
import { buildSqlMasteryStagesA } from './sqlMasteryA';
import { buildSqlMasteryStagesB } from './sqlMasteryB';

const LEVELS_SQL = [
  'Einsteiger',
  'Aggregationen',
  'JOINs & Mengen',
  'CTEs & Window Functions',
  'Schema & Normalisierung',
  'Indizes & Performance',
];

export function buildSqlMasterySkill(now = Date.now()): Skill {
  return {
    id: 'starter-sql-mastery',
    starterVersion: STARTER_VERSION,
    topic: 'SQL & Relationale Datenbanken',
    title: 'SQL & Relationale Datenbanken — Vom ersten SELECT bis Query-Tuning',
    domain: 'java',
    levels: LEVELS_SQL,
    startLevel: 0,
    targetLevel: 5,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Python Komplettkurs', why: 'Datenbank-Exporte mit Python automatisieren und auswerten' },
      { title: 'Excel & Tabellenkalkulation meistern', why: 'SQL-Auswertungen nahtlos in PivotTables und Dashboards überführen' },
    ],
    plan: {
      approach:
        'In 6 Stufen mit 24 Lektionen direkt auf einer echten SQLite-Datenbank im Browser: Erst SELECT, WHERE, ORDER BY, Aggregationen und alle JOIN-Typen; dann Unterabfragen, CTEs, Window Functions, sauberes Schema-Design mit Normalisierung (1NF–3NF) bis zu B-Tree-Indizes, EXPLAIN, ACID-Transaktionen und Schutz vor SQL-Injection — komplett offline.',
      duration: 'ca. 12–16 Stunden',
    },
    stages: [...buildSqlMasteryStagesA(now), ...buildSqlMasteryStagesB(now)],
    createdAt: now,
    updatedAt: now,
  };
}
