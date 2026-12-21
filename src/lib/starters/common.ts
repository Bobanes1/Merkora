import { diagramLabels, type Diagram } from '../diagram';
import { taskList, type Domain, type PracticeSet, type Task } from '../practice';
import type { Skill } from '../skills';
import type { LabelTask } from '../tasks';

export const STARTER_VERSION = 11;

export const LEVELS_STD = ['Einsteiger', 'Grundlagen sicher', 'Anwender', 'Vertieft'];
export const LEVELS_CEFR = ['A1 Einstieg', 'A2 Alltag', 'B1 Sicher sprechen', 'B2 Fließend', 'C1 Nuancen'];

export type StarterSkillMeta = {
  id: string;
  title: string;
  domain: Domain;
  mini?: boolean;
  minutes: string;
  badge: string;
  desc: string;
  highlights: string[];
  build: (now?: number) => Skill;
};

export type SetSpec = Omit<PracticeSet, 'id' | 'createdAt' | 'progress' | 'checked' | 'labs'> & {
  tasks: Task[];
  labs?: PracticeSet['labs'];
};

export function makeSet(id: string, now: number, spec: SetSpec): PracticeSet {
  const labs = spec.labs ?? [];
  const count = taskList({
    id,
    createdAt: now,
    ...spec,
    labs,
    progress: [],
  }).length;
  return {
    id,
    createdAt: now,
    ...spec,
    labs,
    checked: { at: now, fixed: 0, dropped: 0 },
    progress: Array.from({ length: count }, () => ({ tries: 0, hints: 0 })),
  };
}

/** Builds a LabelTask safely using live `diagramLabels(diagram)` indices so labels never drift. */
export function makeLabelTask(
  prompt: string,
  diagram: Diagram,
  indices: number[],
  hints: string[],
  explain?: string,
): LabelTask {
  const all = diagramLabels(diagram);
  const valid = [...new Set(indices.filter((i) => Number.isInteger(i) && i >= 0 && i < all.length))];
  const hide = valid.length >= 2 ? valid.slice(0, 6) : all.map((_, i) => i).slice(0, 4);
  return {
    type: 'label',
    prompt,
    diagram,
    hide,
    labels: hide.map((i) => all[i]),
    hints,
    ...(explain ? { explain } : {}),
  };
}
