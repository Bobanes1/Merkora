/**
 * Offline Medicine, Anatomy & Health course (`starter-medicine`):
 * 6 stages · 24 lessons · 6 stage tests · 6 stage projects.
 * Combines Part A (Stages 1–3: Cell/Musculoskeletal, Heart/Circulation/Lungs, Digestion/Metabolism/Kidneys)
 * and Part B (Stages 4–6: Nervous System/Endocrinology, Immunology/Pharmacology, Prevention/Diagnostics/Emergency).
 * Pure & Node-safe.
 */

import type { Skill } from '../skills';
import { STARTER_VERSION } from './common';
import { buildMedicineStagesA } from './medicineA';
import { buildMedicineStagesB } from './medicineB';

const LEVELS_MEDICINE = [
  'Zelle & Bewegungsapparat',
  'Herz, Kreislauf & Atmung',
  'Stoffwechsel & Nieren',
  'Nervensystem & Hormone',
  'Immunologie & Pharmakologie',
  'Diagnostik & Notfallmedizin',
];

export function buildMedicineSkill(now = Date.now()): Skill {
  return {
    id: 'starter-medicine',
    starterVersion: STARTER_VERSION,
    topic: 'Medizin, Anatomie & Gesundheit',
    title: 'Medizin, Anatomie & Gesundheit — Den menschlichen Körper fundiert verstehen',
    domain: 'general',
    levels: LEVELS_MEDICINE,
    startLevel: 0,
    targetLevel: 5,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Humanbiologie & Genetik in 3D', why: 'Zellbiologie, DNA und Genetik in interaktiven 3D-Modellen vertiefen' },
      { title: 'Klinische Psychologie & Mentale Gesundheit', why: 'Körperliche und psychische Gesundheit ganzheitlich nach ICD-11 verbinden' },
    ],
    plan: {
      approach:
        'In 6 fundierten Stufen mit 24 Lektionen, Anatomie-Grafiken und klinischen Fallbeispielen: Von Zelle, Gewebe und Bewegungsapparat über Herz-Kreislauf, Atmung, Verdauung, Stoffwechsel und Nieren bis zu Nervensystem, Hormonachsen, Immunsystem, Infektiologie, Pharmakologie, Labor-Diagnostik, Prävention und strukturierter Erster Hilfe — komplett offline.',
      duration: 'ca. 12–16 Stunden',
    },
    stages: [...buildMedicineStagesA(now), ...buildMedicineStagesB(now)],
    createdAt: now,
    updatedAt: now,
  };
}
