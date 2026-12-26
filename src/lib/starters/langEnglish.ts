/**
 * Offline English A0 -> B2/C1 course (`starter-english`):
 * 10 CEFR stages · 60 lessons · 10 stage tests · 10 stage projects.
 * Combines Part A (Stages 1–5: A0–B1) and Part B (Stages 6–10: B1+–B2/C1).
 * Pure & Node-safe.
 */

import type { Skill } from '../skills';
import { makeLangSkill } from './langCommon';
import { ENGLISH_STAGES_A } from './langEnglishA';
import { ENGLISH_STAGES_B } from './langEnglishB';

export function buildEnglishSkill(now: number): Skill {
  return makeLangSkill(
    {
      id: 'starter-english',
      lang: 'en',
      topic: 'Englisch A0–B2/C1: Von Null bis verhandlungssicher',
      title: 'Englisch A0–B2/C1 — Von Null bis verhandlungssicher',
      icon: 'language',
      targetLevel: 4,
      level: 'Ohne Vorkenntnisse (A0) bis verhandlungssicher (B2/C1)',
      approach:
        '10 strukturierte CEFR-Stufen mit 60 Lektionen ab Null (A0) bis B2/C1: Aussprache & Grundmuster, Alltag & Reisen, DACH-Stolperfallen, Phrasal Verbs, Hörverstehen, Nachsprechen, Business-Meetings, Verhandeln und C1-Nuancen. Mit regelmäßiger Wiederholung sowie Stufentests zum direkten Überspringen bereits bekannter Stufen.',
      duration: '10 Stufen · 60 Lektionen (A0–C1, ca. 25–40 Std. + Übung)',
      stages: [...ENGLISH_STAGES_A, ...ENGLISH_STAGES_B],
    },
    now,
  );
}
