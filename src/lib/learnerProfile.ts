/**
 * Personal learner profile helpers, greeting formatting & system-wide AI personalization prompt.
 * Pure & Node-safe – tested in scripts/test-srs.mts.
 */
import type { UiLang } from './i18n';
import type { TimeOfDay } from './look';
import type { AiStyle, ExperienceMode, UserProfile } from './store';

export type LocalizedCopy = { de: string; en: string; fr: string };

export const AI_STYLES: { id: AiStyle; label: LocalizedCopy; desc: LocalizedCopy }[] = [
  {
    id: 'balanced',
    label: { de: 'Ausgewogen', en: 'Balanced', fr: 'Équilibré' },
    desc: { de: 'Klar erklärt mit guten Beispielen – passend für jedes Thema.', en: 'Clear explanations with balanced examples.', fr: 'Explications claires avec des exemples équilibrés.' },
  },
  {
    id: 'compact',
    label: { de: 'Kurz & direkt', en: 'Short & direct', fr: 'Court & direct' },
    desc: { de: 'Auf den Punkt, kompakte Stichpunkte und wenig Fülltext.', en: 'To the point with crisp bullets and zero fluff.', fr: 'Droit au but, points concis sans remplissage.' },
  },
  {
    id: 'visual',
    label: { de: 'Anschaulich & Analogien', en: 'Visual & analogies', fr: 'Visuel & analogies' },
    desc: { de: 'Alltagsnahe Bilder, Intuition zuerst, danach die Fachbegriffe.', en: 'Everyday analogies and intuition before formal terms.', fr: 'Images concrètes et intuition avant la théorie.' },
  },
  {
    id: 'academic',
    label: { de: 'Akademisch & präzise', en: 'Academic & precise', fr: 'Académique & précis' },
    desc: { de: 'Saubere Fachterminologie, formale Herleitung und Prüfungsstrenge.', en: 'Rigorous terminology, formal depth and exam precision.', fr: 'Terminologie rigoureuse et précision d’examen.' },
  },
];

export type CanonicalExperienceMode = 'playful' | 'calm';

export function normalizeExperienceMode(raw?: ExperienceMode | string): CanonicalExperienceMode {
  return raw === 'calm' ? 'calm' : 'playful';
}

export function experienceSettingsPatch(mode: CanonicalExperienceMode): {
  experienceMode: CanonicalExperienceMode;
  animations: boolean;
  pipTips: boolean;
} {
  return mode === 'calm'
    ? { experienceMode: 'calm', animations: false, pipTips: false }
    : { experienceMode: 'playful', animations: true, pipTips: true };
}

export const EXPERIENCE_MODES: { id: CanonicalExperienceMode; label: LocalizedCopy; desc: LocalizedCopy }[] = [
  {
    id: 'playful',
    label: { de: 'Verspielt', en: 'Playful', fr: 'Ludique' },
    desc: {
      de: 'Mit Pip & Flo, animiertem Ozean auf Startseite & Skill-Pfad, Tipps und Effekten.',
      en: 'With Pip & Flo, animated ocean scenes on Home & Skill paths, tips and motion.',
      fr: 'Avec Pip & Flo, océan animé sur l’accueil et les parcours, astuces et effets.',
    },
  },
  {
    id: 'calm',
    label: { de: 'Schlicht', en: 'Minimal', fr: 'Sobre' },
    desc: {
      de: 'Ruhige, klare Oberfläche ohne Ozean-Banner, Unterwasser-Szenen, Pip oder Effekte.',
      en: 'Clean, quiet interface without ocean banners, underwater scenes, Pip or effects.',
      fr: 'Interface épurée sans bannière océan, scènes sous-marines, Pip ni animations.',
    },
  },
];

const GREETINGS: Record<UiLang, Record<TimeOfDay, string>> = {
  de: { morning: 'Guten Morgen', day: 'Guten Tag', evening: 'Guten Abend', night: 'Noch wach?' },
  en: { morning: 'Good morning', day: 'Good afternoon', evening: 'Good evening', night: 'Still up?' },
  fr: { morning: 'Bonjour', day: 'Bonjour', evening: 'Bonsoir', night: 'Encore debout ?' },
};

/** Personalized time-of-day greeting for Dashboard. */
export function personalGreeting(tod: TimeOfDay, lang: UiLang = 'de', displayName?: string): string {
  const base = GREETINGS[lang]?.[tod] ?? GREETINGS.de[tod];
  const name = (displayName ?? '').trim().slice(0, 32);
  if (!name) return tod === 'night' ? base : `${base}!`;
  if (tod === 'night') {
    const clean = base.replace(/[?!]+$/, '').trim();
    return `${clean}, ${name}?`;
  }
  return `${base}, ${name}!`;
}

const ROLE_HINT: Record<UserProfile, string> = {
  uni: 'Studium',
  school: 'Schule / Gymnasium',
  work: 'Beruf & Weiterbildung',
  self: 'Selbstlernen',
};

const STYLE_HINT: Record<AiStyle, string> = {
  balanced: '',
  compact: 'Erklärstil: kurz, kompakt, auf den Punkt ohne langes Vorgeplänkel.',
  visual: 'Erklärstil: besonders anschaulich mit klaren Alltagsanalogien und Intuition vor Formeln.',
  academic: 'Erklärstil: akademisch präzise, mit sauberer Fachsprache und exakten Definitionen.',
};

/**
 * Compact system-prompt addendum reflecting the learner's profile, explanation style, interests and custom note.
 * Returns `''` when all options are at defaults so standard prompts stay untouched.
 */
export function buildLearnerProfilePrompt(settings: {
  displayName?: string;
  profile?: UserProfile;
  aiStyle?: AiStyle;
  aiInterests?: string;
  aiCustomPrompt?: string;
  uiLang?: UiLang;
}): string {
  const parts: string[] = [];
  const name = (settings.displayName ?? '').trim().replace(/\s+/g, ' ').slice(0, 32);
  const style = settings.aiStyle && settings.aiStyle !== 'balanced' ? settings.aiStyle : undefined;
  const interests = (settings.aiInterests ?? '').trim().replace(/\s+/g, ' ').slice(0, 120);
  const custom = (settings.aiCustomPrompt ?? '').trim().replace(/\s+/g, ' ').slice(0, 220);

  if (!name && !style && !interests && !custom) return '';

  if (name) parts.push(`Lernende Person: ${name}${settings.profile ? ` (${ROLE_HINT[settings.profile]})` : ''}.`);
  else if (settings.profile) parts.push(`Kontext: ${ROLE_HINT[settings.profile]}.`);

  if (style && STYLE_HINT[style]) parts.push(STYLE_HINT[style]);
  if (interests) parts.push(`Nutze bei passenden Erklärungen gern Beispiele/Analogien aus: ${interests}.`);
  if (custom) parts.push(`Persönliche Lern-Präferenz: ${custom}`);

  const joined = parts.join(' ');
  return joined.length > 500 ? joined.slice(0, 497) + '…' : joined;
}
