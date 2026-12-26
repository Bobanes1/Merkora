/**
 * Offline Excel & Spreadsheets Mastery course (`starter-excel-mastery`):
 * 6 stages · 24 lessons · 6 stage tests · 6 stage projects.
 * Combines Part A (Stages 1–3: Basics/References, Logic/Conditions, Text/Date/Data Cleaning)
 * and Part B (Stages 4–6: Lookups/Dynamic Arrays, PivotTables/Power Query, Financial Modeling/Dashboards).
 * Pure & Node-safe.
 */

import type { Skill } from '../skills';
import { STARTER_VERSION } from './common';
import { buildExcelMasteryStagesA } from './excelMasteryA';
import { buildExcelMasteryStagesB } from './excelMasteryB';

const LEVELS_EXCEL = [
  'Zellbezüge & Basisformeln',
  'Logik & Auswertungen',
  'Datenbereinigung & Struktur',
  'XVERWEIS & Dynamische Arrays',
  'PivotTables & Power Query',
  'Finanzmodelle & Dashboards',
];

export function buildExcelMasterySkill(now = Date.now()): Skill {
  return {
    id: 'starter-excel-mastery',
    starterVersion: STARTER_VERSION,
    topic: 'Excel & Tabellenkalkulation meistern',
    title: 'Excel & Tabellenkalkulation meistern — Von Basisformeln bis Dashboards',
    domain: 'software',
    levels: LEVELS_EXCEL,
    startLevel: 0,
    targetLevel: 5,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'SQL & Relationale Datenbanken', why: 'Große Datenmengen vor der Excel-Analyse direkt in SQL verdichten' },
      { title: 'Buchhaltung, Bilanz & BWL-Grundlagen', why: 'GuV, Cashflow und Kennzahlen direkt in eigenen Excel-Modellen abbilden' },
    ],
    plan: {
      approach:
        'In 6 praxisnahen Stufen mit 24 Lektionen, Live-Tabellen-Aufgaben und realistischen Business-Fällen: Von absoluten/relativen Zellbezügen, WENN/SUMMEWENNS und Text-/Datumsfunktionen über SVERWEIS, XVERWEIS, INDEX/VERGLEICH und dynamische Arrays bis zu PivotTables, Power Query, Kapitalwert-/Sensitivitätsmodellen und entscheidungsreifen Dashboards — 100 % offline.',
      duration: 'ca. 12–16 Stunden',
    },
    stages: [...buildExcelMasteryStagesA(now), ...buildExcelMasteryStagesB(now)],
    createdAt: now,
    updatedAt: now,
  };
}
