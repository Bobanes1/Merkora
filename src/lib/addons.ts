/**
 * Unified Add-on Hub & Local AI registry (100% pure helpers for model compatibility,
 * size formatting, and Merkora's modular download roadmap). Tested in scripts/test-srs.mts.
 */

export type AddonCategory = 'ai' | 'content' | 'reference' | 'media' | 'runtime';
export type AddonCompat = 'ideal' | 'ok' | 'tight' | 'unsupported';

export type AddonPackId =
  | 'pack-med-pro'
  | 'pack-law-dach'
  | 'pack-cyber-it'
  | 'pack-lang-travel'
  | 'pack-law-codes'
  | 'pack-dict-core'
  | 'pack-3d-atlas'
  | 'pack-studio-sounds'
  | 'pack-linux-sandbox'
  | 'pack-ocr-turbo'
  | 'app-clavea'
  | 'app-sketchcraft'
  | 'app-keyflow'
  | 'app-chesslab';

export type AddonPackMeta = {
  id: AddonPackId;
  category: Exclude<AddonCategory, 'ai'>;
  title: string;
  subtitle: string;
  highlights: string[];
  sizeMb: number;
  targetRoute: string;
  targetLabel: string;
  hasStarterDeck?: boolean;
};

export type LocalAiModelInfo = {
  id: string;
  label: string;
  tier: string;
  sizeMb: number;
  minRamGb: number;
  recommended: boolean;
  desc: string;
  installed: boolean;
  partialMb: number;
  custom: boolean;
  path?: string | null;
};

export type LocalAiHardware = {
  ramGb: number;
  cpuCores: number;
  gpuBackend: string;
  gpuName?: string | null;
  vramMb?: number | null;
};

export type LocalAiStatus = {
  supported: boolean;
  engineInstalled: boolean;
  running: boolean;
  activeModelId?: string | null;
  activeBackend?: string | null;
  hardware: LocalAiHardware;
  catalog: LocalAiModelInfo[];
  diskUsedMb: number;
  downloadingModelId?: string | null;
  downloadProgress?: LocalAiProgress | null;
};

export type LocalAiProgress = {
  modelId: string;
  stage: 'engine' | 'unpack' | 'model' | 'done' | string;
  progress: number;
  mbDone: number;
  mbTotal: number;
};

export type LocalAiReady = {
  baseUrl: string;
  token: string;
  modelId: string;
  backend: string;
  ctxSize?: number;
};

export type AddonCatalogEntry = {
  id: string;
  category: AddonCategory;
  title: string;
  subtitle: string;
  sizeHint: string;
  platforms: string;
  status: 'active' | 'planned';
};

export const ADDON_CATEGORY_LABEL: Record<'all' | AddonCategory, string> = {
  all: 'Alle Pakete',
  ai: 'Lokale KI & Audio',
  content: 'Inhalts-Packs',
  reference: 'Nachschlagewerke',
  media: '3D & Klang',
  runtime: 'Sandboxes & OCR',
};

export const ADDON_ROADMAP: AddonCatalogEntry[] = [
  {
    id: 'local-ai-gguf',
    category: 'ai',
    title: 'Merkora Lokale KI (llama.cpp + GGUF)',
    subtitle: 'Kostenlose KI-Karten, Skill-Lektionen, Quiz & Pip-Chat komplett offline auf deinem Gerät.',
    sizeHint: '2,0 – 9,0 GB',
    platforms: 'Desktop (Win/Mac/Linux)',
    status: 'active',
  },
  {
    id: 'piper-neural-tts',
    category: 'ai',
    title: 'Offline Neural-Stimmen (Piper ONNX)',
    subtitle: 'Natürliche Vorlese-Stimmen in DE, EN, FR, ES, IT inkl. 2-Stimmen-Lernpodcast.',
    sizeHint: '63 – 114 MB / Stimme',
    platforms: 'Desktop (Win/Mac/Linux)',
    status: 'active',
  },
  {
    id: 'whisper-lectures',
    category: 'ai',
    title: 'Whisper Vorlesungs-Transkription & Offline-Sprechen',
    subtitle: 'Vorlesungs-Audio lokal transkribieren + offline ins Sprachen-Studio sprechen.',
    sizeHint: '140 – 460 MB',
    platforms: 'Phase 2 · Desktop',
    status: 'planned',
  },
  {
    id: 'curated-content-packs',
    category: 'content',
    title: 'Kuratierte Fach-Packs (Fälle, Missionen & Dialoge)',
    subtitle: '50+ Medizin-/Jura-Fälle, Informatik-Labore & A1–C1 Sprachpakete als 1-Klick-Bundle.',
    sizeHint: '1 – 15 MB / Pack',
    platforms: 'Web · Desktop · Android',
    status: 'planned',
  },
  {
    id: 'offline-laws-dicts',
    category: 'reference',
    title: 'Offline-Gesetze (DE/CH/AT) & Wörterbücher',
    subtitle: 'BGB, StGB, ZGB, OR, ABGB & Wiktionary als direktes Open-Book-Sidepanel in Aufgaben.',
    sizeHint: '15 – 120 MB',
    platforms: 'Web · Desktop · Android',
    status: 'planned',
  },
  {
    id: 'hd-3d-piano-packs',
    category: 'media',
    title: '3D-Atlanten (.glb) & Konzertflügel-Samples',
    subtitle: 'Detaillierte Anatomie-/Technik-Modelle für Three.js und echte Flügelklänge.',
    sizeHint: '20 – 150 MB',
    platforms: 'Web · Desktop · Android',
    status: 'planned',
  },
  {
    id: 'ocr-linux-sandbox',
    category: 'runtime',
    title: 'Offline-OCR Scanner & Linux-Terminal-Sandbox',
    subtitle: 'Buchseiten/Tafeln offline scannen + echtes Linux/Bash-Labor im Browser.',
    sizeHint: '35 – 180 MB',
    platforms: 'Web · Desktop',
    status: 'planned',
  },
];

/** Evaluates how well a curated local GGUF model fits the host RAM & GPU backend. */
export function assessModelCompat(
  minRamGb: number,
  ramGb: number,
  gpuBackend: string,
): { level: AddonCompat; label: string } {
  if (ramGb < Math.max(4, minRamGb - 1)) {
    return { level: 'unsupported', label: `Zu wenig RAM (mind. ${minRamGb} GB)` };
  }
  const hasGpu = gpuBackend === 'vulkan' || gpuBackend === 'metal' || gpuBackend === 'cuda';
  if (hasGpu && ramGb >= minRamGb + 4) {
    return { level: 'ideal', label: `Ideal · ${gpuBackend.toUpperCase()} + ${ramGb} GB RAM` };
  }
  if (ramGb >= minRamGb) {
    return {
      level: 'ok',
      label: hasGpu ? `Läuft gut (${gpuBackend.toUpperCase()})` : 'Läuft stabil auf CPU',
    };
  }
  return { level: 'tight', label: `Knapp (${ramGb} GB RAM)` };
}

/** Formats megabytes cleanly as `840 MB` or `4,7 GB`. */
export function formatSizeMb(mb: number): string {
  if (!Number.isFinite(mb) || mb <= 0) return '0 MB';
  if (mb < 1024) return `${Math.round(mb)} MB`;
  const gb = (mb / 1024).toFixed(1).replace('.', ',');
  return `${gb} GB`;
}

// ---------- Modular Offline Add-on Packs Catalog & Store (Node-safe) ----------

export const ADDON_PACKS: AddonPackMeta[] = [
  {
    id: 'pack-med-pro',
    category: 'content',
    title: 'Medizin & Erste Hilfe Profi-Pack',
    subtitle: '3 klinische Notfall-Simulationen + 1-Klick-Starterdeck für Anamnese & Akutmedizin.',
    highlights: ['Anaphylaxie-Notfall', 'Hypoglykämie', 'Schlaganfall FAST-Check', '12 Lernkarten'],
    sizeMb: 4.2,
    targetRoute: '/tools?tab=cases&c=pack-med-anaphylaxis',
    targetLabel: 'Im Fall-Studio öffnen',
    hasStarterDeck: true,
  },
  {
    id: 'pack-law-dach',
    category: 'content',
    title: 'Jura Fallbuch (DE / CH / AT)',
    subtitle: '3 Gutachten-Fälle zu Anfechtung, Deliktsrecht & Rücktritt plus Basis-Lernkarten.',
    highlights: ['§ 119 BGB Irrtum', '§ 823 I BGB Delikt', '§ 323 BGB / Art. 107 OR', '10 Lernkarten'],
    sizeMb: 3.8,
    targetRoute: '/tools?tab=cases&c=pack-law-error',
    targetLabel: 'Im Fall-Studio öffnen',
    hasStarterDeck: true,
  },
  {
    id: 'pack-cyber-it',
    category: 'content',
    title: 'Cybersecurity & Informatik Labor-Pack',
    subtitle: '3 praxisnahe Labor-Missionen zu Netzwerksicherheit, DMZ-Härtung & Digital-Logik.',
    highlights: ['DMZ HTTP/80 sperren', 'Gateway-Ausfall beheben', 'Sicherheits-AND-Alarmsystem'],
    sizeMb: 3.4,
    targetRoute: '/tools?tab=missions&m=pack-it-dmz-harden',
    targetLabel: 'In Missionen öffnen',
  },
  {
    id: 'pack-lang-travel',
    category: 'content',
    title: 'Sprachen-Pack „Reise & Alltag“',
    subtitle: '4 komplette Rollenspiel-Dialoge auf A2–B1 für Englisch, Französisch, Spanisch & Italienisch.',
    highlights: ['EN Hotel Check-in', 'FR À la pharmacie', 'ES Estación de tren', 'IT Al ristorante'],
    sizeMb: 2.9,
    targetRoute: '/tools?tab=languages',
    targetLabel: 'Im Sprachen-Studio öffnen',
  },
  {
    id: 'pack-law-codes',
    category: 'reference',
    title: 'Offline-Gesetze (BGB · StGB · ZGB · OR · ABGB)',
    subtitle: '26 zentrale Prüfungsnormen für DE, CH & AT mit Gesetzestext & Prüfungs-Tipp als Open-Book-Drawer.',
    highlights: ['DE: BGB, StGB, GG, HGB', 'CH: ZGB & OR', 'AT: ABGB', 'Sofortsuche nach §§'],
    sizeMb: 1.8,
    targetRoute: '#open-ref-law',
    targetLabel: 'Gesetze nachschlagen',
  },
  {
    id: 'pack-dict-core',
    category: 'reference',
    title: 'Offline-Studienwörterbuch (DE ↔ EN/FR/ES/IT)',
    subtitle: 'Über 100 Lern- & Fachvokabeln in 5 Sprachen mit Lautschrift, Beispielsätzen & Vorlese-Button.',
    highlights: ['100+ Einträge · 5 Sprachen', 'IPA-Lautschrift', 'Open-Book im Sprachen-Studio'],
    sizeMb: 2.4,
    targetRoute: '#open-ref-dict',
    targetLabel: 'Wörterbuch öffnen',
  },
  {
    id: 'pack-3d-atlas',
    category: 'media',
    title: '3D-Atlas Pro (Niere, Auge & Planetengetriebe)',
    subtitle: 'Erweitert das 3D-Studio um 3 hochdetaillierte Organ- & Technikmodelle mit Layern & Querschnitt.',
    highlights: ['Niere & Nephron', 'Menschliches Auge', 'Animiertes Planetengetriebe'],
    sizeMb: 6.5,
    targetRoute: '/tools?tab=models3d',
    targetLabel: 'Im 3D-Studio ansehen',
  },
  {
    id: 'pack-studio-sounds',
    category: 'media',
    title: 'Studio-Instrumente (Akustik-Gitarre & Streicher)',
    subtitle: 'Schaltet 2 weitere spielbare Klangfarben im Klavier- & Akkord-Studio frei (100 % Web Audio).',
    highlights: ['Akustik-Gitarre (Pluck)', 'Streicher-Ensemble', 'Für Skalen & Akkorde'],
    sizeMb: 1.5,
    targetRoute: '/tools?tab=piano',
    targetLabel: 'Im Klavier-Studio testen',
  },
  {
    id: 'pack-linux-sandbox',
    category: 'runtime',
    title: 'Linux-Terminal-Sandbox & 5 Bash-Challenges',
    subtitle: 'Interaktive Bash-Konsole mit virtuellem Dateisystem, Pipes, grep, chmod, git & Forensik-Aufgaben.',
    highlights: ['Virtuelles Linux FS', 'Pipes | & Umleitung >', '5 Praxis-Challenges (+25 XP)'],
    sizeMb: 3.1,
    targetRoute: '/tools?tab=linux',
    targetLabel: 'Linux-Terminal starten',
  },
  {
    id: 'pack-ocr-turbo',
    category: 'runtime',
    title: 'Offline-OCR Scanner-Suite',
    subtitle: 'Erweitert den Foto- & Tafelscanner um Sprachwahl (DE+EN / DE / EN) und Konfidenz-Analyse.',
    highlights: ['Offline Tesseract WASM', 'Sprachauswahl DE/EN', 'Konfidenz-Anzeige'],
    sizeMb: 4.8,
    targetRoute: '#open-ocr-scanner',
    targetLabel: 'Scanner öffnen',
  },
  {
    id: 'app-clavea',
    category: 'media',
    title: 'Clavea Studio · Eigenständige Klavier- & Producer-App',
    subtitle: 'Vollständiges MIDI-Keyboard- & Akustik-Klavier-Studio mit Lernpfad, Falling Notes (.mid Import), Improvisation & DAW-Quintenzirkel im echten Vollbild.',
    highlights: ['USB/BT Web MIDI + Mikrofon', 'Falling Notes + Wait-Mode', 'Producer Quintenzirkel + .mid Export', 'Vollbild ohne Merkora'],
    sizeMb: 18.5,
    targetRoute: '/clavea',
    targetLabel: 'Öffnen',
  },
  {
    id: 'app-sketchcraft',
    category: 'media',
    title: 'Sketchcraft Studio · Eigenständige Zeichen- & Kunst-App',
    subtitle: 'Vollständiges Zeichen-, Perspektiv- & Stift-Atelier (Apple Pencil/Wacom/Maus) mit 20-Lektionen-Lernpfad, Fluchtpunkt-Check, 3D-Licht & 3-Ebenen-Atelier.',
    highlights: ['20 Lektionen + Auto-Weiter', '1/2/3-Punkt-Fluchtpunkt-Check', '3D-Licht & Schattenstudie', '3 Ebenen + PNG/SVG-Export'],
    sizeMb: 2.4,
    targetRoute: '/sketchcraft',
    targetLabel: 'Öffnen',
  },
  {
    id: 'app-keyflow',
    category: 'media',
    title: 'Keyflow Studio · 10-Finger-Tippen & Code-Tastatur',
    subtitle: '5-Stufen-Schreibkurs (QWERTZ/QWERTY), Live-Tastatur mit Fingerzonen, Speed-Tests, Code-Sprints & Fehler-Heatmap.',
    highlights: ['20 Lektionen + Auto-Weiter', 'QWERTZ / QWERTY', 'Python/JS/SQL Code-Sprint', 'Tasten-Heatmap + Drill'],
    sizeMb: 0.9,
    targetRoute: '/keyflow',
    targetLabel: 'Öffnen',
  },
  {
    id: 'app-chesslab',
    category: 'media',
    title: 'ChessLab · Schach-Taktik, Eröffnungen & KI-Trainer',
    subtitle: 'Eigenständige Schach-Akademie mit 5-Stufen-Taktikpfad, 16 bewerteten Puzzles, 6 Eröffnungen & 3-Stufen-Offline-KI.',
    highlights: ['20 Taktik-/Matt-Lektionen', '16 Elo-Puzzles', '6 klassische Eröffnungen', 'Offline-Gegner (3 Stufen)'],
    sizeMb: 1.4,
    targetRoute: '/chesslab',
    targetLabel: 'Öffnen',
  },
];

/** The 10 lightweight content, reference, 3D, studio-sound, Linux & OCR packs enabled by default. */
export const DEFAULT_ENABLED_PACK_IDS: AddonPackId[] = ADDON_PACKS.map((p) => p.id).filter((id) => !id.startsWith('app-'));

const PACKS_KEY = 'merkora.packs.v2';
const LEGACY_PACKS_KEY = 'merkora.packs.v1';
const VALID_PACK_IDS = new Set<string>(ADDON_PACKS.map((p) => p.id));
const packListeners = new Set<() => void>();
let memPacks: AddonPackId[] = [...DEFAULT_ENABLED_PACK_IDS];

function emitPackChange() {
  for (const fn of packListeners) {
    try {
      fn();
    } catch {
      /* ignore */
    }
  }
}

export function loadInstalledPackIds(): AddonPackId[] {
  try {
    if (typeof localStorage === 'undefined') return [...memPacks];
    const storedV2 = localStorage.getItem(PACKS_KEY);
    if (storedV2 !== null) {
      const raw = JSON.parse(storedV2);
      if (!Array.isArray(raw)) return [];
      const valid = raw.filter((id): id is AddonPackId => typeof id === 'string' && VALID_PACK_IDS.has(id));
      memPacks = valid;
      return valid;
    }
    // First run or migration from v1: merge defaults with any previously installed v1 packs (e.g. extra apps).
    let legacy: AddonPackId[] = [];
    const storedV1 = localStorage.getItem(LEGACY_PACKS_KEY);
    if (storedV1) {
      const parsed = JSON.parse(storedV1);
      if (Array.isArray(parsed)) {
        legacy = parsed.filter((id): id is AddonPackId => typeof id === 'string' && VALID_PACK_IDS.has(id));
      }
    }
    const merged = Array.from(new Set<AddonPackId>([...DEFAULT_ENABLED_PACK_IDS, ...legacy]));
    memPacks = merged;
    localStorage.setItem(PACKS_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return [...memPacks];
  }
}

function saveInstalledPackIds(ids: AddonPackId[]): void {
  const uniq = Array.from(new Set(ids));
  memPacks = uniq;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PACKS_KEY, JSON.stringify(uniq));
    }
  } catch {
    /* ignore */
  }
  emitPackChange();
}

export function isPackInstalled(id: AddonPackId): boolean {
  return loadInstalledPackIds().includes(id);
}

export function installPack(id: AddonPackId): AddonPackId[] {
  const cur = loadInstalledPackIds();
  if (cur.includes(id)) return cur;
  const next = [...cur, id];
  saveInstalledPackIds(next);
  return next;
}

export function uninstallPack(id: AddonPackId): AddonPackId[] {
  const next = loadInstalledPackIds().filter((x) => x !== id);
  saveInstalledPackIds(next);
  return next;
}

export function subscribePacks(fn: () => void): () => void {
  packListeners.add(fn);
  return () => {
    packListeners.delete(fn);
  };
}

export function totalInstalledPacksMb(ids: AddonPackId[] = loadInstalledPackIds()): number {
  const set = new Set(ids);
  return Number(
    ADDON_PACKS.filter((p) => set.has(p.id))
      .reduce((sum, p) => sum + p.sizeMb, 0)
      .toFixed(1),
  );
}

const CLAVEA_CACHE_NAME = 'clavea-audio-v1';
const CLAVEA_SAMPLE_NOTES = [
  'A1', 'C2', 'Ds2', 'Fs2', 'A2', 'C3', 'Ds3', 'Fs3', 'A3', 'C4', 'Ds4',
  'Fs4', 'A4', 'C5', 'Ds5', 'Fs5', 'A5', 'C6', 'Ds6', 'Fs6', 'C7',
];

/** Pre-loads Clavea Studio's lazy bundle and caches all 21 Yamaha C5 piano samples into Cache Storage for offline playback. */
export async function downloadClaveaAssets(onProgress?: (pct: number) => void): Promise<void> {
  onProgress?.(0.05);
  if (typeof window !== 'undefined') {
    await import('../apps/clavea/ClaveaApp');
  }
  onProgress?.(0.18);
  const total = CLAVEA_SAMPLE_NOTES.length;
  const cache = typeof caches !== 'undefined' ? await caches.open(CLAVEA_CACHE_NAME).catch(() => null) : null;
  for (let i = 0; i < total; i++) {
    const url = `/audio/piano/${CLAVEA_SAMPLE_NOTES[i]}.mp3`;
    if (typeof fetch !== 'undefined') {
      try {
        const res = await fetch(url);
        if (res.ok && cache) {
          await cache.put(url, res);
        }
      } catch {
        /* offline fallback will decode dynamically */
      }
    }
    onProgress?.(0.18 + ((i + 1) / total) * 0.82);
  }
  installPack('app-clavea');
  onProgress?.(1);
}

/** Removes Clavea Studio's offline audio cache and deactivates the standalone app pack. */
export async function clearClaveaAssets(): Promise<void> {
  if (typeof caches !== 'undefined') {
    await caches.delete(CLAVEA_CACHE_NAME).catch(() => false);
  }
  uninstallPack('app-clavea');
}

/** Pre-loads Sketchcraft Studio's lazy bundle and registers the standalone drawing app as installed. */
export async function downloadSketchcraftAssets(onProgress?: (pct: number) => void): Promise<void> {
  onProgress?.(0.15);
  if (typeof window !== 'undefined') {
    await import('../apps/sketchcraft/SketchcraftApp');
  }
  onProgress?.(0.85);
  installPack('app-sketchcraft');
  onProgress?.(1);
}

/** Deactivates Sketchcraft Studio in the Merkora Add-on registry. */
export async function clearSketchcraftAssets(): Promise<void> {
  uninstallPack('app-sketchcraft');
}

/** Pre-loads Keyflow Studio's lazy bundle and registers it as installed. */
export async function downloadKeyflowAssets(onProgress?: (pct: number) => void): Promise<void> {
  onProgress?.(0.2);
  if (typeof window !== 'undefined') {
    await import('../apps/keyflow/KeyflowApp');
  }
  onProgress?.(0.9);
  installPack('app-keyflow');
  onProgress?.(1);
}

/** Deactivates Keyflow Studio in the Merkora Add-on registry. */
export async function clearKeyflowAssets(): Promise<void> {
  uninstallPack('app-keyflow');
}

/** Pre-loads ChessLab's lazy bundle and registers it as installed. */
export async function downloadChesslabAssets(onProgress?: (pct: number) => void): Promise<void> {
  onProgress?.(0.2);
  if (typeof window !== 'undefined') {
    await import('../apps/chesslab/ChesslabApp');
  }
  onProgress?.(0.9);
  installPack('app-chesslab');
  onProgress?.(1);
}

/** Deactivates ChessLab in the Merkora Add-on registry. */
export async function clearChesslabAssets(): Promise<void> {
  uninstallPack('app-chesslab');
}
