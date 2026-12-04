/**
 * Adaptive Learner Blueprints ("Jeder bekommt SEIN Merkora"):
 * combines the user's role + 1..3 selected subject domains into tailored dashboard quick-tools,
 * starter skill recommendations, daily practice missions, and AI tutor guidance.
 * Pure & dependency-free from store.ts.
 */
import type { FocusProfileId } from './focusProfiles';
import type { ToolId } from './toolsCatalog';

export type LearnerDomain =
  | 'school'
  | 'cs'
  | 'med_bio'
  | 'law_soc'
  | 'econ'
  | 'lang'
  | 'stem_nat'
  | 'music_art';

export type BlueprintToolId = ToolId | 'missions' | 'cases';

export type LearnerDomainMeta = {
  id: LearnerDomain;
  label: string;
  short: string;
  subtitle: string;
  colorVar: string;
  tools: BlueprintToolId[];
  skillIds: string[];
  tutorHint: string;
};

export const LEARNER_DOMAINS: LearnerDomainMeta[] = [
  {
    id: 'school',
    label: 'Schule & Gymi',
    short: 'Schule',
    subtitle: 'Noten, Stundenplan, Sprachen & NaWi',
    colorVar: 'var(--c4)',
    tools: ['grades', 'timetable', 'languages', 'physics', 'calc', 'missions'],
    skillIds: ['starter-physics', 'starter-chemistry', 'mini-learning'],
    tutorHint: 'Erkläre schülergerecht, kompakt und prüfungsorientiert mit klaren Merksätzen.',
  },
  {
    id: 'cs',
    label: 'Informatik & IT',
    short: 'IT & Code',
    subtitle: 'Code, Netzwerk-Baukasten, Logik & Algos',
    colorVar: 'var(--c3)',
    tools: ['code', 'network', 'logic', 'labs', 'diagrams', 'missions'],
    skillIds: ['starter-python', 'starter-logic', 'mini-sql', 'mini-network'],
    tutorHint: 'Arbeite mit klaren Code-Beispielen, Laufzeit-Hinweisen, Trace-Tabellen und Architektur-Skizzen.',
  },
  {
    id: 'med_bio',
    label: 'Medizin & Biologie',
    short: 'Medizin & Bio',
    subtitle: '3D-Anatomie, Diagnose-Fälle & Chemie',
    colorVar: 'var(--c2)',
    tools: ['models3d', 'cases', 'chemistry', 'periodic', 'notes', 'missions'],
    skillIds: ['starter-biology', 'starter-chemistry', 'mini-learning'],
    tutorHint: 'Führe strukturiert durch Physiologie, Differentialdiagnose, Red Flags und klinische Zusammenhänge.',
  },
  {
    id: 'law_soc',
    label: 'Jura, Politik & Geschichte',
    short: 'Jura & Politik',
    subtitle: 'Prüfschemata, Fälle, Zeitleisten & PDFs',
    colorVar: 'var(--c1)',
    tools: ['cases', 'timeline', 'pdftools', 'notes', 'diagrams', 'exams'],
    skillIds: ['mini-history', 'mini-learning'],
    tutorHint: 'Strukturiere nach Gutachtenstil (Obersatz, Definition, Subsumtion, Ergebnis) und nenne Normbezüge.',
  },
  {
    id: 'econ',
    label: 'Wirtschaft & Finanzen',
    short: 'Wirtschaft',
    subtitle: 'Börsen-Sim, Vertrags-Checks & Kennzahlen',
    colorVar: 'var(--c4)',
    tools: ['trading', 'cases', 'calc', 'diagrams', 'notes', 'exams'],
    skillIds: ['starter-finance', 'starter-stats'],
    tutorHint: 'Argumentiere praxisnah mit Chancen/Risiken, Kennzahlen, Fallbeispielen und Vertragsdetails.',
  },
  {
    id: 'lang',
    label: 'Sprachen & Dialog',
    short: 'Sprachen',
    subtitle: 'Konjugation, Artikel, Sprech-Dialoge',
    colorVar: 'var(--c5)',
    tools: ['languages', 'notes', 'pomodoro', 'sounds', 'timeline', 'cases'],
    skillIds: ['mini-learning', 'mini-history'],
    tutorHint: 'Korrigiere höflich mit idiomatischen Beispielsätzen, Artikeln und Hinweisen zu typischen Fehlern.',
  },
  {
    id: 'stem_nat',
    label: 'Mathe, Physik & Chemie',
    short: 'MINT & NaWi',
    subtitle: 'Plotter, LGS, Physik-, Chemie- & 3D-Lab',
    colorVar: 'var(--c3)',
    tools: ['calc', 'physics', 'chemistry', 'labs', 'periodic', 'missions'],
    skillIds: ['starter-physics', 'starter-chemistry', 'starter-stats'],
    tutorHint: 'Leite Formeln schrittweise her, prüfe Einheiten und rege zum eigenständigen Nachrechnen an.',
  },
  {
    id: 'music_art',
    label: 'Musik & Kreativ',
    short: 'Musik & Kreativ',
    subtitle: 'Klavier, Gehör-Missionen & Whiteboard',
    colorVar: 'var(--c6)',
    tools: ['piano', 'whiteboard', 'visuals', 'models3d', 'missions', 'sounds'],
    skillIds: ['mini-music', 'mini-history', 'mini-learning'],
    tutorHint: 'Nutze Hörbeispiele, anschauliche Bilder und kreative Übungen zum direkten Ausprobieren.',
  },
];

export type ComposedBlueprint = {
  domains: LearnerDomain[];
  headline: string;
  featuredTools: BlueprintToolId[];
  recommendedSkillIds: string[];
  tutorStyleHint: string;
  primaryColorVar: string;
};

/** Derives sensible default domains when an existing user hasn't picked custom learnerDomains yet. */
export function defaultDomainsForProfile(
  profile?: 'uni' | 'school' | 'work' | 'self',
  focus?: FocusProfileId,
): LearnerDomain[] {
  if (focus === 'school') return ['school', 'stem_nat'];
  if (focus === 'uni_stem') return ['cs', 'stem_nat'];
  if (focus === 'languages') return ['lang', 'law_soc'];
  if (profile === 'school') return ['school', 'lang'];
  if (profile === 'work') return ['econ', 'cs'];
  if (profile === 'self') return ['cs', 'lang'];
  return ['stem_nat', 'cs'];
}

/** Composes an integrated cockpit blueprint from role + selected subject domains (max 3). */
export function composeBlueprint(
  profile?: 'uni' | 'school' | 'work' | 'self',
  rawDomains?: LearnerDomain[],
  focus?: FocusProfileId,
): ComposedBlueprint {
  const validIds = new Set(LEARNER_DOMAINS.map((d) => d.id));
  const picked = (rawDomains ?? []).filter((d): d is LearnerDomain => validIds.has(d));
  const unique = Array.from(new Set(picked)).slice(0, 3);
  const domains = unique.length > 0 ? unique : defaultDomainsForProfile(profile, focus);

  const metas = domains.map((id) => LEARNER_DOMAINS.find((d) => d.id === id)!).filter(Boolean);
  const featuredTools: BlueprintToolId[] = [];
  for (let round = 0; round < 6 && featuredTools.length < 6; round++) {
    for (const meta of metas) {
      const candidate = meta.tools[round];
      if (candidate && !featuredTools.includes(candidate)) {
        featuredTools.push(candidate);
        if (featuredTools.length >= 6) break;
      }
    }
  }

  const recommendedSkillIds: string[] = [];
  for (const meta of metas) {
    for (const sid of meta.skillIds) {
      if (!recommendedSkillIds.includes(sid)) recommendedSkillIds.push(sid);
    }
  }

  return {
    domains,
    headline: metas.map((m) => m.short).join(' · '),
    featuredTools,
    recommendedSkillIds: recommendedSkillIds.slice(0, 4),
    tutorStyleHint: metas.map((m) => m.tutorHint).join(' '),
    primaryColorVar: metas[0]?.colorVar ?? 'var(--primary)',
  };
}
