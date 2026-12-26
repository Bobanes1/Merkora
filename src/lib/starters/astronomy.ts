/**
 * Offline Astronomy & Astrophysics course (`starter-astronomy`):
 * 6 stages · 24 lessons · 6 stage tests · 6 stage projects.
 * Combines Part A (Stages 1–3: Solar System/Orbits, Light/Spectroscopy/Telescopes, Sun & Stellar Lifecycle)
 * and Part B (Stages 4–6: Black Holes/Relativity, Galaxies/Dark Matter/Cosmology, Exoplanets/Astrobiology/Spaceflight).
 * Pure & Node-safe.
 */

import type { Skill } from '../skills';
import { STARTER_VERSION } from './common';
import { buildAstronomyStagesA } from './astronomyA';
import { buildAstronomyStagesB } from './astronomyB';

const LEVELS_ASTRONOMY = [
  'Sonnensystem & Bahnen',
  'Licht & Teleskope',
  'Sterne & Kernfusion',
  'Schwarze Löcher & Relativität',
  'Galaxien & Kosmologie',
  'Exoplaneten & Raumfahrt',
];

export function buildAstronomySkill(now = Date.now()): Skill {
  return {
    id: 'starter-astronomy',
    starterVersion: STARTER_VERSION,
    topic: 'Astronomie & Astrophysik',
    title: 'Astronomie & Astrophysik — Vom Sonnensystem bis an den Rand des Kosmos',
    domain: 'math',
    levels: LEVELS_ASTRONOMY,
    startLevel: 0,
    targetLevel: 5,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Physik: Mechanik, Wellen & Optik', why: 'Gravitation, Optik und Wellenphysik experimentell vertiefen' },
      { title: 'Höhere Mathematik: Analysis & Lineare Algebra', why: 'Kepler-Bahnen, Differenzialgleichungen und Vektorrechnung sicher beherrschen' },
    ],
    plan: {
      approach:
        'In 6 fesselnden Stufen mit 24 Lektionen, Kosmos-Laboren und physikalischen Rechenaufgaben: Von Keplers Gesetzen, Planetenbahnen, Lichtspektren und Teleskopen über Sonne, Hertzsprung-Russell-Diagramm und Supernovae bis zu Relativität, Schwarzen Löchern, Dunkler Materie, Urknall-Kosmologie, Exoplaneten-Nachweis, Astrobiologie und Raketenphysik — 100 % offline.',
      duration: 'ca. 12–16 Stunden',
    },
    stages: [...buildAstronomyStagesA(now), ...buildAstronomyStagesB(now)],
    createdAt: now,
    updatedAt: now,
  };
}
