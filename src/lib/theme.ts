/** Light/dark mode, 6 curated color worlds, and experience mood applied cleanly to <html>. */
import { useEffect, useSyncExternalStore } from 'react';
import { normalizeExperienceMode, type CanonicalExperienceMode, type LocalizedCopy } from './learnerProfile';
import { useStore, type Palette } from './store';

export type CanonicalPalette = 'ozean' | 'indigo' | 'wald' | 'sonne' | 'beere' | 'graphit';

export type PaletteMeta = {
  id: CanonicalPalette;
  label: LocalizedCopy;
  desc: LocalizedCopy;
  swatches: {
    light: [string, string, string]; // [primary, softBg, ink]
    dark: [string, string, string];
  };
};

export const PALETTES: PaletteMeta[] = [
  {
    id: 'ozean',
    label: { de: 'Ozean', en: 'Ocean', fr: 'Océan' },
    desc: { de: 'Klares Merkora-Türkis (Standard)', en: 'Signature Merkora teal (Default)', fr: 'Turquoise Merkora (Défaut)' },
    swatches: { light: ['#09817e', '#dff3f2', '#002a29'], dark: ['#0f9390', '#0b1313', '#9ae1dd'] },
  },
  {
    id: 'indigo',
    label: { de: 'Indigo', en: 'Indigo', fr: 'Indigo' },
    desc: { de: 'Tiefes Nachtblau & Violett – ideal zum Coden', en: 'Deep indigo & violet – crisp for coding', fr: 'Bleu nuit & violet – idéal pour coder' },
    swatches: { light: ['#4f46e5', '#eef2ff', '#312e81'], dark: ['#6366f1', '#0c0f1a', '#c7d2fe'] },
  },
  {
    id: 'wald',
    label: { de: 'Wald', en: 'Forest', fr: 'Forêt' },
    desc: { de: 'Ruhiges Smaragdgrün – sanft für lange Sessions', en: 'Calm emerald – easy on the eyes', fr: 'Émeraude apaisant – doux pour les yeux' },
    swatches: { light: ['#15803d', '#e7f7ec', '#14532d'], dark: ['#1e9e54', '#0b1410', '#9bf0bd'] },
  },
  {
    id: 'sonne',
    label: { de: 'Sonne', en: 'Amber', fr: 'Ambre' },
    desc: { de: 'Warmes Bernstein – gemütliche Leseatmosphäre', en: 'Warm amber – cozy study paper feel', fr: 'Ambre chaleureux – ambiance lecture' },
    swatches: { light: ['#b45309', '#fef3c7', '#78350f'], dark: ['#c97316', '#14100b', '#fcd69a'] },
  },
  {
    id: 'beere',
    label: { de: 'Beere', en: 'Berry', fr: 'Baie' },
    desc: { de: 'Lebendiges Rosé & Pflaume – frisch & klar', en: 'Vibrant rose & plum – fresh and bold', fr: 'Rose & prune – frais et affirmé' },
    swatches: { light: ['#be185d', '#fce7f3', '#831843'], dark: ['#c9336d', '#150d12', '#fbcfe8'] },
  },
  {
    id: 'graphit',
    label: { de: 'Graphit', en: 'Graphite', fr: 'Graphite' },
    desc: { de: 'Minimalistisches Schiefergrau – maximal ruhig', en: 'Minimalist slate – ultra calm focus', fr: 'Ardoise minimaliste – calme absolu' },
    swatches: { light: ['#334155', '#eef2f6', '#0f172a'], dark: ['#8294ab', '#0d1015', '#e2e8f0'] },
  },
];

const CANONICAL_SET = new Set<string>(PALETTES.map((p) => p.id));

/** Maps legacy stored palettes ('bunt', 'klassisch') onto the 6 calibrated color worlds. */
export function normalizePalette(raw?: Palette | string): CanonicalPalette {
  if (raw && CANONICAL_SET.has(raw)) return raw as CanonicalPalette;
  if (raw === 'klassisch') return 'graphit';
  return 'ozean';
}

const media = typeof window !== 'undefined' ? window.matchMedia?.('(prefers-color-scheme: dark)') : undefined;
const subscribeSystem = (l: () => void) => {
  media?.addEventListener?.('change', l);
  return () => {
    media?.removeEventListener?.('change', l);
  };
};

/** The theme in use right now ("light" or "dark"). */
export function useResolvedTheme(): 'light' | 'dark' {
  const setting = useStore((s) => s.data.settings.theme ?? 'system');
  const systemDark = useSyncExternalStore(subscribeSystem, () => !!media?.matches);
  return setting === 'system' ? (systemDark ? 'dark' : 'light') : setting;
}

/** Applies theme, palette, experience mood, and glass look on <html> so CSS tokens switch live. */
export function useApplyTheme() {
  const theme = useResolvedTheme();
  const glass = useStore((s) => s.data.settings.glass !== false);
  const palette = useStore((s) => normalizePalette(s.data.settings.palette));
  const experience: CanonicalExperienceMode = useStore((s) => normalizeExperienceMode(s.data.settings.experienceMode));
  const fontScale = useStore((s) => s.data.settings.fontScale ?? 'normal');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    document.documentElement.dataset.palette = palette;
  }, [palette]);
  useEffect(() => {
    document.documentElement.dataset.experience = experience;
  }, [experience]);
  useEffect(() => {
    document.documentElement.dataset.fontScale = fontScale;
  }, [fontScale]);
  useEffect(() => {
    document.documentElement.classList.toggle('glass', glass);
  }, [glass]);
}

export const isDarkNow = () => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark';

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

/**
 * Wraps a theme/palette switch in a smooth circular View Transition originating from the clicked
 * control (playful mode only). Falls back cleanly to an instant swap in calm/no-anim/unsupported engines.
 */
export function transitionThemeChange(mutate: () => void, origin?: { clientX: number; clientY: number } | null): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    mutate();
    return;
  }
  const root = document.documentElement;
  const reduced =
    root.classList.contains('no-anim') ||
    root.dataset.experience !== 'playful' ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const vtDoc = document as ViewTransitionDoc;
  if (reduced || typeof vtDoc.startViewTransition !== 'function') {
    mutate();
    return;
  }
  const x = origin ? origin.clientX : window.innerWidth / 2;
  const y = origin ? origin.clientY : window.innerHeight / 2;
  const endR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  try {
    const vt = vtDoc.startViewTransition(() => {
      mutate();
    });
    void vt.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${Math.ceil(endR)}px at ${x}px ${y}px)`],
          },
          {
            duration: 340,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {
        /* ignore aborted transition */
      });
  } catch {
    mutate();
  }
}
