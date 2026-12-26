/**
 * Offline Higher Mathematics: Calculus & Linear Algebra course (`starter-math-calculus`):
 * 6 stages · 24 lessons · 6 stage tests · 6 stage projects.
 * Combines Part A (Stages 1–3: Functions/Limits, Differentiation, Integration)
 * and Part B (Stages 4–6: Vectors/Geometry, Matrices/Linear Systems, Multivariable Calculus/ODEs).
 * Pure & Node-safe.
 */

import type { Skill } from '../skills';
import { STARTER_VERSION } from './common';
import { buildMathCalculusStagesA } from './mathCalculusA';
import { buildMathCalculusStagesB } from './mathCalculusB';

const LEVELS_MATH = [
  'Funktionen & Grenzwerte',
  'Differenzialrechnung',
  'Integralrechnung',
  'Vektoren & Geometrie',
  'Matrizen & Lineare Algebra',
  'Mehrdimensional & DGLs',
];

export function buildMathCalculusSkill(now = Date.now()): Skill {
  return {
    id: 'starter-math-calculus',
    starterVersion: STARTER_VERSION,
    topic: 'Höhere Mathematik: Analysis & Lineare Algebra',
    title: 'Höhere Mathematik — Analysis & Lineare Algebra meistern',
    domain: 'math',
    levels: LEVELS_MATH,
    startLevel: 0,
    targetLevel: 5,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Statistik & Wahrscheinlichkeit', why: 'Integrale und Verteilungen direkt in der Stochastik anwenden' },
      { title: 'Künstliche Intelligenz & Machine Learning verstehen', why: 'Gradienten, Matrizen und Ableitungen als Motor moderner KI erleben' },
    ],
    plan: {
      approach:
        'In 6 strukturierten Stufen mit 24 Lektionen, interaktiven Funktions-Plots und Rechenlaboren: Von Funktionen, Folgen und Grenzwerten über Ableitungsregeln, Kurvendiskussion, Optimierung und Integralrechnung bis zu Vektoren, Geraden/Ebenen, Matrizen, Gauß-Verfahren, Determinanten, Eigenwerten, partiellen Ableitungen und Differenzialgleichungen — komplett offline.',
      duration: 'ca. 14–18 Stunden',
    },
    stages: [...buildMathCalculusStagesA(now), ...buildMathCalculusStagesB(now)],
    createdAt: now,
    updatedAt: now,
  };
}
