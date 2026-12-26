/**
 * Offline French A0 -> B2 course (`starter-french`):
 * 10 CEFR stages · 60 lessons · 10 stage tests · 10 stage projects.
 * Combines Part A (Stages 1–5: A0–B1) and Part B (Stages 6–10: B1–B2).
 * Pure & Node-safe.
 */

import type { Skill } from '../skills';
import { makeLangSkill } from './langCommon';
import { FRENCH_STAGES_A } from './langFrenchA';
import { FRENCH_STAGES_B } from './langFrenchB';

export function buildFrenchSkill(now: number): Skill {
  return makeLangSkill(
    {
      id: 'starter-french',
      lang: 'fr',
      topic: 'Französisch A0–B2: Von Null bis fließend',
      title: 'Französisch A0–B2 — Von Null bis fließend',
      icon: 'language',
      targetLevel: 3,
      level: 'Ohne Vorkenntnisse (A0) bis fließend (B2)',
      approach:
        '10 strukturierte CEFR-Stufen mit 60 Lektionen ab Null (A0): Laute & Liaison, Bistro & Alltag, Hörverstehen, Wort-Paare mit Spaced Repetition, Satzbau, Nachsprechen, Passé composé vs. Imparfait, Subjonctif und gesprochenes Französisch. Mit regelmäßiger Wiederholung sowie Stufentests zum Überspringen bekannter Stufen.',
      duration: '10 Stufen · 60 Lektionen (A0–B2, ca. 25–40 Std. + Übung)',
      stages: [...FRENCH_STAGES_A, ...FRENCH_STAGES_B],
    },
    now,
  );
}
