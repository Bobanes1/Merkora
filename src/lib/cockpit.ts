/**
 * Pure Quick-Launch Cockpit Engine ("Schnellstart"):
 * combines installed Extra-Apps (Clavea, Sketchcraft), Merkora Tools, Courses, and Skills
 * into a single user-ordered launcher list without polluting store.ts or DOM.
 */
import type { AddonPackId } from './addons';
import type { FocusProfileId } from './focusProfiles';
import { composeBlueprint, type LearnerDomain } from './learnerBlueprints';
import { normalizeToolId, TOOL_CATALOG, type ToolId } from './toolsCatalog';

export type CockpitItemKind = 'app' | 'tool' | 'course' | 'skill' | 'link';
export type CockpitItemId = string;

export type ExtraAppMeta = {
  id: 'clavea' | 'sketchcraft' | 'keyflow' | 'chesslab';
  addonId: AddonPackId;
  label: string;
  subtitle: string;
  route: string;
  color: string;
  keywords: string;
};

export const EXTRA_APPS: ExtraAppMeta[] = [
  {
    id: 'clavea',
    addonId: 'app-clavea',
    label: 'Clavea Studio',
    subtitle: 'Klavier, Synth & DJ',
    route: '/clavea',
    color: '#06b6d4',
    keywords: 'klavier piano noten midi synth eq dj mixdeck musik clavea',
  },
  {
    id: 'sketchcraft',
    addonId: 'app-sketchcraft',
    label: 'Sketchcraft Studio',
    subtitle: 'Zeichnen & Perspektive',
    route: '/sketchcraft',
    color: '#f59e0b',
    keywords: 'zeichnen skizze perspektive licht gesture atelier sketchcraft',
  },
  {
    id: 'keyflow',
    addonId: 'app-keyflow',
    label: 'Keyflow Studio',
    subtitle: '10-Finger & Code-Tastatur',
    route: '/keyflow',
    color: '#10b981',
    keywords: 'tippen tastatur 10-finger zehnfinger wpm code sprint keyflow',
  },
  {
    id: 'chesslab',
    addonId: 'app-chesslab',
    label: 'ChessLab',
    subtitle: 'Schach, Taktik & KI',
    route: '/chesslab',
    color: '#8b5cf6',
    keywords: 'schach chess taktik eroeffnung puzzle endspiel matt chesslab',
  },
];

const EXTRA_APP_IDS = new Set<string>(EXTRA_APPS.map((a) => a.id));

const DOMAIN_PRESETS: Record<LearnerDomain, string[]> = {
  school: ['tool:languages', 'tool:science', 'tool:calc', 'tool:pomodoro', 'tool:notes', 'tool:cases'],
  cs: ['tool:code', 'tool:network', 'tool:whiteboard', 'tool:calc', 'tool:cases', 'tool:pomodoro'],
  med_bio: ['tool:models3d', 'tool:cases', 'tool:science', 'tool:notes', 'tool:pomodoro', 'tool:whiteboard'],
  law_soc: ['tool:cases', 'tool:timeline', 'tool:notes', 'tool:whiteboard', 'tool:pomodoro', 'tool:sounds'],
  econ: ['tool:trading', 'tool:cases', 'tool:calc', 'tool:whiteboard', 'tool:notes', 'tool:pomodoro'],
  lang: ['tool:languages', 'tool:notes', 'tool:pomodoro', 'tool:sounds', 'tool:timeline', 'tool:cases'],
  stem_nat: ['tool:calc', 'tool:science', 'tool:cases', 'tool:models3d', 'tool:code', 'tool:network'],
  music_art: ['app:clavea', 'app:sketchcraft', 'tool:sounds', 'tool:whiteboard', 'tool:models3d', 'tool:cases'],
};

/** Parses a cockpit ID (`app:*`, `tool:*`, `course:*`, `skill:*`, `link:*`) safely. */
export function parseCockpitId(raw: string): { kind: CockpitItemKind; key: string } | null {
  const idx = raw.indexOf(':');
  if (idx <= 0 || idx === raw.length - 1) return null;
  const kind = raw.slice(0, idx) as CockpitItemKind;
  const key = raw.slice(idx + 1);
  if (kind !== 'app' && kind !== 'tool' && kind !== 'course' && kind !== 'skill' && kind !== 'link') return null;
  return { kind, key };
}

/** Toggles an item inside the ordered launcher list without duplicates. */
export function toggleCockpitItem(list: string[], id: string): string[] {
  const deduped = Array.from(new Set(list));
  if (deduped.includes(id)) return deduped.filter((x) => x !== id);
  return [...deduped, id];
}

/** Moves a pinned item one slot left (-1) or right (+1). */
export function moveCockpitItem(list: string[], id: string, dir: -1 | 1): string[] {
  const idx = list.indexOf(id);
  if (idx < 0) return list;
  const target = idx + dir;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[idx], next[target]] = [next[target], next[idx]];
  return next;
}

/** Filters stale courses/skills/links or unknown tools/apps while keeping user order intact. */
export function pruneCockpitItems(
  list: string[],
  validCourseIds: Set<string>,
  validSkillIds: Set<string>,
  validToolIds: Set<string> = new Set(TOOL_CATALOG.map((t) => t.id)),
  validLinkIds: Set<string> = new Set(),
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of list) {
    const parsed = parseCockpitId(raw);
    if (!parsed) continue;
    let normalizedRaw = raw;
    let ok = false;
    if (parsed.kind === 'app') {
      ok = EXTRA_APP_IDS.has(parsed.key);
    } else if (parsed.kind === 'tool') {
      const norm = validToolIds.has(parsed.key) ? parsed.key : normalizeToolId(parsed.key);
      if (norm && validToolIds.has(norm)) {
        normalizedRaw = `tool:${norm}`;
        ok = true;
      }
    } else if (parsed.kind === 'course') {
      ok = validCourseIds.has(parsed.key);
    } else if (parsed.kind === 'skill') {
      ok = validSkillIds.has(parsed.key);
    } else if (parsed.kind === 'link') {
      ok = validLinkIds.has(parsed.key);
    }
    if (ok && !seen.has(normalizedRaw)) {
      seen.add(normalizedRaw);
      out.push(normalizedRaw);
    }
  }
  return out;
}

/** Returns curated 1-click launcher preset items for any learner domain. */
export function resolveCockpitPreset(domain: LearnerDomain): string[] {
  return [...(DOMAIN_PRESETS[domain] ?? DOMAIN_PRESETS.stem_nat)];
}

/** Builds up to 6 smart starter tiles when the user hasn't customized `cockpitItems` yet. */
export function buildDefaultCockpitItems(input: {
  installedPackIds: AddonPackId[];
  courses: { id: string; archived?: boolean; dueCount: number; deckCount: number }[];
  skills: { id: string; status?: string; updatedAt: number }[];
  pinnedTools?: string[];
  hiddenTools?: string[];
  profile?: 'uni' | 'school' | 'work' | 'self';
  learnerDomains?: LearnerDomain[];
  focusProfile?: FocusProfileId;
}): string[] {
  const result: string[] = [];
  const hidden = new Set((input.hiddenTools ?? []).map((x) => normalizeToolId(x) ?? x));
  const push = (id: string) => {
    if (result.length < 6 && !result.includes(id)) result.push(id);
  };

  for (const app of EXTRA_APPS) {
    if (input.installedPackIds.includes(app.addonId)) push(`app:${app.id}`);
  }

  const topCourses = [...input.courses]
    .filter((c) => !c.archived)
    .sort((a, b) => b.dueCount - a.dueCount || b.deckCount - a.deckCount)
    .slice(0, 2);
  for (const c of topCourses) push(`course:${c.id}`);

  const topSkill = [...input.skills]
    .filter((s) => s.status === 'active')
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  if (topSkill) push(`skill:${topSkill.id}`);

  const validToolIds = new Set<string>(TOOL_CATALOG.map((t) => t.id));
  for (const rawTid of input.pinnedTools ?? []) {
    const tid = normalizeToolId(rawTid);
    if (tid && validToolIds.has(tid) && !hidden.has(tid)) push(`tool:${tid}`);
  }

  const bp = composeBlueprint(input.profile, input.learnerDomains, input.focusProfile);
  for (const tid of bp.featuredTools) {
    if (!hidden.has(tid as ToolId)) push(`tool:${tid}`);
  }

  return result;
}
