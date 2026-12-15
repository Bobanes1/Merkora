/**
 * Your aquarium: inhabitants and plants that come in for learning successes. Pure rules – tested.
 * Which ones are unlocked is kept in game.aquarium (id → time), so they stay even if numbers go down later.
 */
import { pathProgress, totalXp, xpStreak } from './path';
import { lessonDone, skillComplete } from './skills';
import { masteryPercent, streak } from './stats';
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
    streak: Math.max(xpStreak(d, now), streak(d.reviews, now)),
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
