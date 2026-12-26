/**
 * Your aquarium: inhabitants and plants that come in for learning successes. Pure rules – tested.
 * Which ones are unlocked is kept in game.aquarium (id → time), so they stay even if numbers go down later.
 */
import { holisticStreak } from './holisticStats';
import { cardRetrievability } from './interference';
import { courseStyleOf } from './look';
import { pathProgress, totalXp } from './path';
import { lessonDone, skillComplete } from './skills';
import { masteryPercent } from './stats';
import type { Data, PipAccessory } from './store';
import { totalStudyMinutes } from './studyTime';

export type AquaStats = {
  cards: number;
  streak: number;
  minutes: number;
  decksMastered: number;
  pathStars: number;
  skillLessons: number;
  mockPassed: number;
  todosDone: number;
  xp: number;
  skillsCompleted: number;
};

export function aquaStats(d: Data, now = Date.now()): AquaStats {
  return {
    cards: new Set(d.reviews.map((r) => r.cardId)).size,
    streak: holisticStreak(d, now),
    minutes: Math.round(totalStudyMinutes(d)),
    decksMastered: d.decks.filter((x) => x.cards.length >= 10 && masteryPercent(x.cards) >= 80).length,
    pathStars: d.decks.reduce((a, x) => a + (x.cards.length ? pathProgress(x).stars : 0), 0),
    skillLessons: (d.skills ?? []).reduce((a, s) => a + s.stages.flatMap((st) => st.lessons).filter((l) => !l.known && lessonDone(l)).length, 0),
    mockPassed: d.decks.reduce((a, x) => a + (x.mockHistory ?? []).filter((m) => m.passed).length, 0),
    todosDone: (d.todos ?? []).filter((t) => t.doneAt).length,
    xp: totalXp(d),
    skillsCompleted: (d.skills ?? []).filter((s) => skillComplete(s)).length,
  };
}

type Kind = 'swim' | 'ground' | 'float';
export type AquaItem = { id: string; name: string; kind: Kind; how: string; stat: keyof AquaStats; need: number; x: number; y: number };

/** In order of how soon they usually come; x/y = place in the tank (percent). */
export const AQUA_ITEMS: AquaItem[] = [
  { id: 'minnow', name: 'Leuchtfisch', kind: 'swim', how: 'Lerne deine erste Karte', stat: 'cards', need: 1, x: 18, y: 40 },
  { id: 'shell', name: 'Muschel', kind: 'ground', how: 'Lerne deine erste Karte', stat: 'cards', need: 1, x: 12, y: 86 },
  { id: 'weed', name: 'Seegras', kind: 'ground', how: 'Lerne 25 Karten', stat: 'cards', need: 25, x: 4, y: 70 },
  { id: 'starfish', name: 'Seestern', kind: 'ground', how: 'Lerne 3 Tage in Folge', stat: 'streak', need: 3, x: 30, y: 88 },
  { id: 'clownfish', name: 'Clownfisch', kind: 'swim', how: 'Lerne 100 Karten', stat: 'cards', need: 100, x: 20, y: 30 },
  { id: 'crab', name: 'Krabbe', kind: 'ground', how: 'Hake 10 To-dos ab', stat: 'todosDone', need: 10, x: 62, y: 88 },
  { id: 'coral', name: 'Koralle', kind: 'ground', how: 'Meistere ein Deck (ab 10 Karten, 80 %)', stat: 'decksMastered', need: 1, x: 84, y: 76 },
  { id: 'jelly', name: 'Qualle', kind: 'float', how: 'Sammle 15 Sterne im Lernpfad', stat: 'pathStars', need: 15, x: 70, y: 22 },
  { id: 'bluefish', name: 'Doktorfisch', kind: 'swim', how: 'Lerne 250 Karten', stat: 'cards', need: 250, x: 55, y: 45 },
  { id: 'seahorse', name: 'Seepferdchen', kind: 'float', how: 'Lerne 7 Tage in Folge', stat: 'streak', need: 7, x: 90, y: 40 },
  { id: 'octopus', name: 'Krake', kind: 'ground', how: 'Schaffe 3 Skill-Lektionen', stat: 'skillLessons', need: 3, x: 46, y: 82 },
  { id: 'puffer', name: 'Kugelfisch', kind: 'swim', how: 'Lerne 5 Stunden insgesamt', stat: 'minutes', need: 300, x: 35, y: 55 },
  { id: 'chest', name: 'Schatztruhe', kind: 'ground', how: 'Bestehe eine Probeprüfung', stat: 'mockPassed', need: 1, x: 74, y: 89 },
  { id: 'turtle', name: 'Schildkröte', kind: 'swim', how: 'Lerne 500 Karten', stat: 'cards', need: 500, x: 15, y: 50 },
  { id: 'anemone', name: 'Anemone', kind: 'ground', how: 'Meistere 3 Decks', stat: 'decksMastered', need: 3, x: 94, y: 86 },
  { id: 'snail', name: 'Meeresschnecke', kind: 'ground', how: 'Hake 50 To-dos ab', stat: 'todosDone', need: 50, x: 22, y: 92 },
  { id: 'ray', name: 'Rochen', kind: 'swim', how: 'Lerne 20 Stunden insgesamt', stat: 'minutes', need: 1200, x: 60, y: 62 },
  { id: 'whale', name: 'Wal', kind: 'swim', how: 'Lerne 1000 Karten', stat: 'cards', need: 1000, x: 40, y: 18 },
  { id: 'goldfish', name: 'Goldfisch', kind: 'swim', how: 'Schaffe einen ganzen Skill bis zum Ziel', stat: 'skillsCompleted', need: 1, x: 28, y: 36 },
  { id: 'dolphin', name: 'Pips Freund Flo', kind: 'swim', how: 'Lerne 30 Tage in Folge', stat: 'streak', need: 30, x: 80, y: 12 },
];

/** Short fun facts / study tips shown when clicking an unlocked aquarium inhabitant. */
export const AQUA_FACTS: Record<string, string> = {
  minnow: 'Jede große Lernreise beginnt mit einer ersten Karte – dein kleiner Leuchtfisch schwimmt ab jetzt mit dir!',
  shell: 'Muscheln wachsen Schicht für Schicht – genau wie dein Langzeitgedächtnis bei jeder Wiederholung!',
  weed: 'Seegras bindet CO₂ und gibt Struktur – wie gute Stichpunkte vor dem Lernen.',
  starfish: 'Seesterne haben fünf Arme – denk beim Abrufen an 5 Kernbegriffe.',
  clownfish: 'Clownfische fühlen sich in ihrer Anemone sicher – vertraute Lernroutinen geben Sicherheit.',
  crab: 'Krabben packen Aufgaben beidhändig an – genau wie deine abgehakten To-dos!',
  coral: 'Korallenriffe entstehen durch Ausdauer – wie ein gemeistertes Kartendeck.',
  jelly: 'Quallen treiben im Rhythmus der Wellen – 25 Min. Fokus, 5 Min. Pause.',
  bluefish: 'Doktorfische bleiben in Bewegung – aktive Abfrage schlägt passives Lesen jedes Mal.',
  seahorse: 'Seepferdchen heißen im Gehirn „Hippocampus“ – deine Schaltzentrale für neue Erinnerungen!',
  octopus: 'Kraken sind Meister im Problemlösen – genau wie Praxis-Skills.',
  puffer: 'Wenn es mal zu viel Stoff wird: kurz durchatmen und Wissen in kleine Häppchen teilen.',
  chest: 'Eine bestandene Probeprüfung ist der beste Test vor dem Ernstfall!',
  turtle: 'Meeresschildkröten reisen tausende Kilometer – Schritt für Schritt ans Semesterziel.',
  anemone: 'Zusammen stark: Verknüpfe Karten, Skripte und Aufgaben in deinen Fächern.',
  snail: 'Steter Tropfen höhlt den Stein – kleine tägliche Häppchen schlagen jeden Lernmarathon.',
  ray: 'Mantarochen gleiten mühelos – irgendwann sitzen auch schwere Konzepte ganz selbstverständlich.',
  whale: 'Blauwale merken sich Lieder über Ozeane hinweg – 1.000 Karten sind ein echtes Wissensfundament!',
  goldfish: 'Fokus schlägt Mythos: Dein Gedächtnis wächst mit jeder Skill-Stufe weiter.',
  dolphin: 'Delfine lernen spielerisch im Team – Flo & dein Begleiter feuern dich an!',
};

export type AccessoryMeta = { id: PipAccessory; label: string; how: string; stat: keyof AquaStats; need: number };
export const PIP_ACCESSORIES: AccessoryMeta[] = [
  { id: 'none', label: 'Standard', how: 'Immer verfügbar', stat: 'cards', need: 0 },
  { id: 'headphones', label: 'Kopfhörer', how: 'Lerne 25 Karten', stat: 'cards', need: 25 },
  { id: 'goggles', label: 'Taucherbrille', how: 'Lerne 3 Tage in Folge', stat: 'streak', need: 3 },
  { id: 'coffee', label: 'Kaffeetasse', how: 'Lerne 5 Stunden insgesamt', stat: 'minutes', need: 300 },
  { id: 'gradcap', label: 'Doktorhut', how: 'Bestehe eine Probeprüfung', stat: 'mockPassed', need: 1 },
  { id: 'crown', label: 'Krone', how: 'Schließe einen ganzen Skill ab', stat: 'skillsCompleted', need: 1 },
];

export function unlockedAccessories(s: AquaStats): PipAccessory[] {
  return PIP_ACCESSORIES.filter((a) => s[a.stat] >= a.need).map((a) => a.id);
}

/** Which items the numbers unlock (pure). */
export function unlockedBy(s: AquaStats): string[] {
  return AQUA_ITEMS.filter((i) => s[i.stat] >= i.need).map((i) => i.id);
}
/** Progress towards an item (0–1). */
export const progressOf = (i: AquaItem, s: AquaStats) => Math.min(1, s[i.stat] / i.need);

/** Maximum number of sea creatures shown simultaneously in the Start-page hero banner. */
export const MAX_BANNER_CREATURES = 5;

/** Real sea creatures available for the Meerestiere collection & Start-page banner (excludes static tank props). */
export const BANNER_CREATURE_IDS: ReadonlySet<string> = new Set([
  'minnow',
  'starfish',
  'clownfish',
  'crab',
  'jelly',
  'bluefish',
  'seahorse',
  'octopus',
  'puffer',
  'turtle',
  'snail',
  'ray',
  'whale',
  'goldfish',
  'dolphin',
]);

export const isBannerCreature = (item: Pick<AquaItem, 'id'>): boolean => BANNER_CREATURE_IDS.has(item.id);

export const BANNER_CREATURES: AquaItem[] = AQUA_ITEMS.filter(isBannerCreature);

/** Seafloor reef items rendered as growing coral-floor elements in the hero ocean scene. */
export const REEF_PROP_IDS = ['shell', 'weed', 'coral', 'chest', 'anemone'] as const;
export const REEF_PROPS: AquaItem[] = REEF_PROP_IDS.map((id) => AQUA_ITEMS.find((i) => i.id === id)).filter(
  (x): x is AquaItem => Boolean(x),
);

/** Bioluminescent reef hues matching Merkora's 1..6 course accent palette. */
const REEF_COLORS: Record<number, string> = {
  1: '#2dd4bf',
  2: '#38bdf8',
  3: '#a78bfa',
  4: '#fb7185',
  5: '#fbbf24',
  6: '#34d399',
};

export type MemoryTideZone = {
  courseId: string;
  name: string;
  color: string;
  /** Mean live FSRS recall probability R(t) in [0, 1] across reviewed cards in this course. */
  avgRetention: number;
  /** Number of reviewed cards currently due or below healthy recall threshold (R < 0.75). */
  atRiskCount: number;
  /** Soft fog intensity in [0, 1]; > 0.25 renders a drifting mist veil over the coral zone. */
  mistLevel: number;
  /** Coral growth stage 1..3 reflecting mastery depth of the course. */
  coralStage: 1 | 2 | 3;
  /** Most urgent deck id in this course for quick review / navigation. */
  topDeckId: string | null;
  dueCount: number;
  totalCards: number;
};

/**
 * Pure helper computing per-course "Memory Tide" coral reef zones from live FSRS recall R(t).
 * Each active course with cards becomes a bioluminescent coral cluster whose clarity reflects retention.
 */
export function buildMemoryTideReef(
  data: Pick<Data, 'courses' | 'decks'>,
  now = Date.now(),
): MemoryTideZone[] {
  const activeDecks = (data.decks ?? []).filter((d) => !d.archived);
  const decksByCourse = new Map<string, typeof activeDecks>();
  for (const dk of activeDecks) {
    const list = decksByCourse.get(dk.courseId) ?? [];
    list.push(dk);
    decksByCourse.set(dk.courseId, list);
  }

  const zones: MemoryTideZone[] = [];
  for (const course of data.courses ?? []) {
    if (course.archived) continue;
    const cDecks = decksByCourse.get(course.id) ?? [];
    if (cDecks.length === 0) continue;

    let totalCards = 0;
    let dueCount = 0;
    let reviewedCount = 0;
    let retentionSum = 0;
    let atRiskCount = 0;
    let masteredCount = 0;

    let topDeckId: string | null = null;
    let topDeckScore = -1;

    for (const dk of cDecks) {
      let deckAtRisk = 0;
      let deckDue = 0;
      let deckActive = 0;
      for (const card of dk.cards) {
        if (card.suspended) continue;
        totalCards++;
        deckActive++;
        const isReviewed = card.srs.reps > 0 || card.srs.last !== undefined;
        const isDue = card.srs.due <= now;
        if (isDue) {
          dueCount++;
          deckDue++;
        }
        if (isReviewed) {
          reviewedCount++;
          const r = cardRetrievability(card, now);
          retentionSum += r;
          if (r < 0.75 || isDue) {
            atRiskCount++;
            deckAtRisk++;
          }
          if (card.srs.reps >= 2 && (card.srs.interval >= 7 || r >= 0.85)) {
            masteredCount++;
          }
        }
      }
      if (deckActive > 0) {
        const score = deckAtRisk * 1000 + deckDue * 20 + deckActive;
        if (score > topDeckScore) {
          topDeckScore = score;
          topDeckId = dk.id;
        }
      }
    }

    if (totalCards === 0) continue;

    const avgRetention =
      reviewedCount > 0 ? Math.round((retentionSum / reviewedCount) * 1000) / 1000 : 0.5;

    let mistLevel = 0;
    if (reviewedCount > 0 && !(atRiskCount === 0 && avgRetention >= 0.82)) {
      const atRiskRatio = atRiskCount / reviewedCount;
      const dropRisk = Math.max(0, (0.85 - avgRetention) / 0.55);
      mistLevel = Math.round(Math.max(0, Math.min(1, Math.max(atRiskRatio * 0.85, dropRisk))) * 100) / 100;
    }

    const learnedShare = reviewedCount / totalCards;
    const coralStage: 1 | 2 | 3 =
      (reviewedCount >= 10 && avgRetention >= 0.78 && learnedShare >= 0.6) || masteredCount >= 8
        ? 3
        : reviewedCount >= 3 && (avgRetention >= 0.6 || learnedShare >= 0.25)
          ? 2
          : 1;

    const style = courseStyleOf(course);
    zones.push({
      courseId: course.id,
      name: course.name,
      color: REEF_COLORS[style.color] ?? '#2dd4bf',
      avgRetention,
      atRiskCount,
      mistLevel,
      coralStage,
      topDeckId,
      dueCount,
      totalCards,
    });
  }

  return zones;
}

/**
 * Picks the most urgent cards (lowest live FSRS recall R(t) / due first) inside a course
 * to clear its Memory Tide mist in a short, focused review burst.
 */
export function pickZoneClarifyCards(
  data: Pick<Data, 'decks'>,
  courseId: string,
  maxCards = 12,
  now = Date.now(),
): { deckId: string; cardId: string }[] {
  const limit = Math.max(1, Math.floor(maxCards));
  const candidates: { deckId: string; cardId: string; priority: number; r: number }[] = [];
  for (const dk of data.decks ?? []) {
    if (dk.archived || dk.courseId !== courseId) continue;
    for (const c of dk.cards) {
      if (c.suspended) continue;
      const isReviewed = c.srs.reps > 0 || c.srs.last !== undefined;
      const r = cardRetrievability(c, now);
      const isDue = c.srs.due <= now;
      if (isReviewed && (r < 0.75 || isDue)) {
        candidates.push({ deckId: dk.id, cardId: c.id, priority: 0, r });
      } else if (isDue) {
        candidates.push({ deckId: dk.id, cardId: c.id, priority: 1, r });
      }
    }
  }
  candidates.sort((a, b) => a.priority - b.priority || a.r - b.r);
  return candidates.slice(0, limit).map(({ deckId, cardId }) => ({ deckId, cardId }));
}

const BANNER_CREATURE_BY_ID = new Map(BANNER_CREATURES.map((item) => [item.id, item]));

/**
 * Resolves the active banner creatures for the Start-page hero banner.
 * - Only returns unlocked items from `BANNER_CREATURES`.
 * - When `selected === undefined`, auto-picks up to `Math.min(3, maxActive)` unlocked creatures,
 *   preferring swimming/floating creatures first, sorted by newest unlock timestamp descending.
 * - When `Array.isArray(selected)`, preserves order, deduplicates, filters to unlocked banner creatures,
 *   and caps at `maxActive` (an explicit `[]` yields `[]`).
 */
export function resolveBannerCreatures(
  unlocked: Record<string, number> | undefined,
  selected: string[] | undefined,
  maxActive = MAX_BANNER_CREATURES,
): AquaItem[] {
  const limit = Math.max(0, Math.floor(maxActive));
  if (limit === 0 || !unlocked) return [];

  if (Array.isArray(selected)) {
    const out: AquaItem[] = [];
    const seen = new Set<string>();
    for (const id of selected) {
      if (out.length >= limit) break;
      if (seen.has(id) || !unlocked[id]) continue;
      const item = BANNER_CREATURE_BY_ID.get(id);
      if (!item) continue;
      seen.add(id);
      out.push(item);
    }
    return out;
  }

  const isSwimmer = (item: AquaItem) => item.kind === 'swim' || item.kind === 'float';
  return BANNER_CREATURES.filter((item) => Boolean(unlocked[item.id]))
    .sort((a, b) => {
      const swimDiff = Number(isSwimmer(b)) - Number(isSwimmer(a));
      if (swimDiff !== 0) return swimDiff;
      return (unlocked[b.id] ?? 0) - (unlocked[a.id] ?? 0);
    })
    .slice(0, Math.min(3, limit));
}

/**
 * Pure toggle helper for the Start-page banner creature selection list.
 * Computes the baseline active list via `resolveBannerCreatures`, then removes `id` if present
 * or appends it if unlocked, valid, and below `maxActive`.
 */
export function toggleBannerCreatureList(
  current: string[] | undefined,
  unlocked: Record<string, number> | undefined,
  id: string,
  maxActive = MAX_BANNER_CREATURES,
): { list: string[]; active: boolean; limited: boolean } {
  const limit = Math.max(0, Math.floor(maxActive));
  const base = resolveBannerCreatures(unlocked, current, limit).map((i) => i.id);
  if (!unlocked?.[id] || !BANNER_CREATURE_IDS.has(id)) {
    return { list: base, active: false, limited: false };
  }
  if (base.includes(id)) {
    return { list: base.filter((x) => x !== id), active: false, limited: false };
  }
  if (base.length >= limit) {
    return { list: base, active: false, limited: true };
  }
  return { list: [...base, id], active: true, limited: false };
}
