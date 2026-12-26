/**
 * Curated emblem identities & automatic topic matching for Skills.
 * Pure – tested in scripts/test-srs.mts.
 */

export type SkillEmblemId =
  | 'python'
  | 'java'
  | 'javascript'
  | 'database'
  | 'linux'
  | 'algorithms'
  | 'calculus'
  | 'excel'
  | 'astronomy'
  | 'logic'
  | 'stats'
  | 'finance'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'sql'
  | 'learning'
  | 'network'
  | 'history'
  | 'ww1'
  | 'ww2'
  | 'coldwar'
  | 'antiquity'
  | 'frenchrev'
  | 'music'
  | 'law'
  | 'medicine'
  | 'ai'
  | 'electronics'
  | 'math'
  | 'language'
  | 'spanish'
  | 'french'
  | 'english'
  | 'italian'
  | 'piano'
  | 'geo'
  | 'psychology'
  | 'clinical'
  | 'positive'
  | 'cognitive'
  | 'social'
  | 'micro'
  | 'accounting'
  | 'design'
  | 'business'
  | 'philosophy'
  | 'engineering'
  | 'compass';

export type SkillEmblemMeta = {
  id: SkillEmblemId;
  label: string;
  color: string;
  bgFrom: string;
  bgTo: string;
};

export const SKILL_EMBLEMS: Record<SkillEmblemId, SkillEmblemMeta> = {
  python: { id: 'python', label: 'Code & Python', color: '#4f46e5', bgFrom: '#4338ca', bgTo: '#6366f1' },
  java: { id: 'java', label: 'Java & JVM', color: '#c2410c', bgFrom: '#9a3412', bgTo: '#ea580c' },
  javascript: { id: 'javascript', label: 'JavaScript & Web', color: '#ca8a04', bgFrom: '#a16207', bgTo: '#eab308' },
  database: { id: 'database', label: 'SQL & Datenbanken', color: '#0369a1', bgFrom: '#075985', bgTo: '#06b6d4' },
  linux: { id: 'linux', label: 'Linux & Terminal', color: '#0f766e', bgFrom: '#1e293b', bgTo: '#0f766e' },
  algorithms: { id: 'algorithms', label: 'Algorithmen & Graphen', color: '#6d28d9', bgFrom: '#4c1d95', bgTo: '#7c3aed' },
  calculus: { id: 'calculus', label: 'Analysis & Höhere Mathe', color: '#1d4ed8', bgFrom: '#1e3a8a', bgTo: '#4f46e5' },
  excel: { id: 'excel', label: 'Excel & Tabellen', color: '#15803d', bgFrom: '#166534', bgTo: '#22c55e' },
  astronomy: { id: 'astronomy', label: 'Astronomie & Kosmos', color: '#3730a3', bgFrom: '#1e1b4b', bgTo: '#6366f1' },
  logic: { id: 'logic', label: 'Logik & Chip', color: '#0891b2', bgFrom: '#0e7490', bgTo: '#06b6d4' },
  stats: { id: 'stats', label: 'Statistik', color: '#7c3aed', bgFrom: '#6d28d9', bgTo: '#a855f7' },
  finance: { id: 'finance', label: 'Finanzen & Börse', color: '#059669', bgFrom: '#047857', bgTo: '#10b981' },
  physics: { id: 'physics', label: 'Physik & Atom', color: '#2563eb', bgFrom: '#1d4ed8', bgTo: '#3b82f6' },
  chemistry: { id: 'chemistry', label: 'Chemie', color: '#0d9488', bgFrom: '#0f766e', bgTo: '#14b8a6' },
  biology: { id: 'biology', label: 'Biologie & DNA', color: '#16a34a', bgFrom: '#15803d', bgTo: '#22c55e' },
  sql: { id: 'sql', label: 'Datenbanken & SQL', color: '#0284c7', bgFrom: '#1d4ed8', bgTo: '#0ea5e9' },
  learning: { id: 'learning', label: 'Lernpsychologie', color: '#d97706', bgFrom: '#b45309', bgTo: '#f59e0b' },
  network: { id: 'network', label: 'Netzwerk & Web', color: '#0369a1', bgFrom: '#0284c7', bgTo: '#38bdf8' },
  history: { id: 'history', label: 'Geschichte', color: '#c2410c', bgFrom: '#9a3412', bgTo: '#ea580c' },
  ww1: { id: 'ww1', label: 'Erster Weltkrieg', color: '#92400e', bgFrom: '#78350f', bgTo: '#d97706' },
  ww2: { id: 'ww2', label: 'Zweiter Weltkrieg', color: '#991b1b', bgFrom: '#7f1d1d', bgTo: '#dc2626' },
  coldwar: { id: 'coldwar', label: 'Kalter Krieg', color: '#1e3a8a', bgFrom: '#1e3a8a', bgTo: '#3b82f6' },
  antiquity: { id: 'antiquity', label: 'Antike', color: '#b45309', bgFrom: '#92400e', bgTo: '#f59e0b' },
  frenchrev: { id: 'frenchrev', label: 'Aufklärung & Revolution', color: '#9f1239', bgFrom: '#881337', bgTo: '#e11d48' },
  music: { id: 'music', label: 'Musik & Audio', color: '#db2777', bgFrom: '#be185d', bgTo: '#ec4899' },
  law: { id: 'law', label: 'Jura & Recht', color: '#6d28d9', bgFrom: '#5b21b6', bgTo: '#8b5cf6' },
  medicine: { id: 'medicine', label: 'Medizin', color: '#dc2626', bgFrom: '#b91c1c', bgTo: '#f43f5e' },
  ai: { id: 'ai', label: 'KI & Neural', color: '#7e22ce', bgFrom: '#6b21a8', bgTo: '#6366f1' },
  electronics: { id: 'electronics', label: 'Elektrotechnik', color: '#ea580c', bgFrom: '#c2410c', bgTo: '#f97316' },
  math: { id: 'math', label: 'Mathematik', color: '#4338ca', bgFrom: '#3730a3', bgTo: '#3b82f6' },
  language: { id: 'language', label: 'Sprachen', color: '#0369a1', bgFrom: '#075985', bgTo: '#0ea5e9' },
  spanish: { id: 'spanish', label: 'Spanisch', color: '#d97706', bgFrom: '#b45309', bgTo: '#f59e0b' },
  french: { id: 'french', label: 'Französisch', color: '#2563eb', bgFrom: '#1d4ed8', bgTo: '#3b82f6' },
  english: { id: 'english', label: 'Englisch', color: '#0f766e', bgFrom: '#0f766e', bgTo: '#14b8a6' },
  italian: { id: 'italian', label: 'Italienisch', color: '#15803d', bgFrom: '#166534', bgTo: '#22c55e' },
  piano: { id: 'piano', label: 'Klavier & Gehör', color: '#be185d', bgFrom: '#9d174d', bgTo: '#f43f5e' },
  geo: { id: 'geo', label: 'Welt & Geografie', color: '#0e7490', bgFrom: '#155e75', bgTo: '#0ea5e9' },
  psychology: { id: 'psychology', label: 'Psychologie', color: '#9333ea', bgFrom: '#7e22ce', bgTo: '#c084fc' },
  clinical: { id: 'clinical', label: 'Klinische Psychologie', color: '#0f766e', bgFrom: '#115e59', bgTo: '#2dd4bf' },
  positive: { id: 'positive', label: 'Positive Psychologie', color: '#d97706', bgFrom: '#b45309', bgTo: '#fbbf24' },
  cognitive: { id: 'cognitive', label: 'Kognitive Psychologie', color: '#7e22ce', bgFrom: '#6b21a8', bgTo: '#a855f7' },
  social: { id: 'social', label: 'Sozialpsychologie', color: '#be185d', bgFrom: '#9d174d', bgTo: '#f472b6' },
  micro: { id: 'micro', label: 'Volkswirtschaft (VWL)', color: '#047857', bgFrom: '#065f46', bgTo: '#14b8a6' },
  accounting: { id: 'accounting', label: 'Buchhaltung & Bilanz', color: '#1d4ed8', bgFrom: '#1e3a8a', bgTo: '#38bdf8' },
  design: { id: 'design', label: 'Design & Kunst', color: '#e11d48', bgFrom: '#be123c', bgTo: '#fb7185' },
  business: { id: 'business', label: 'Wirtschaft & BWL', color: '#0f766e', bgFrom: '#115e59', bgTo: '#2dd4bf' },
  philosophy: { id: 'philosophy', label: 'Geist & Ethik', color: '#475569', bgFrom: '#334155', bgTo: '#64748b' },
  engineering: { id: 'engineering', label: 'Technik & Bau', color: '#b45309', bgFrom: '#92400e', bgTo: '#f97316' },
  compass: { id: 'compass', label: 'Entdecken', color: '#7445d6', bgFrom: '#5b21b6', bgTo: '#8b5cf6' },
};

export const SKILL_EMBLEM_LIST: SkillEmblemMeta[] = Object.values(SKILL_EMBLEMS);

export const STARTER_EMBLEM_MAP: Record<string, SkillEmblemId> = {
  'starter-python': 'python',
  'starter-java': 'java',
  'starter-javascript': 'javascript',
  'starter-sql-mastery': 'database',
  'starter-linux-bash': 'linux',
  'starter-algorithms': 'algorithms',
  'starter-math-calculus': 'calculus',
  'starter-excel-mastery': 'excel',
  'starter-medicine': 'medicine',
  'starter-astronomy': 'astronomy',
  'starter-logic': 'logic',
  'starter-stats': 'stats',
  'starter-finance': 'finance',
  'starter-physics': 'physics',
  'starter-chemistry': 'chemistry',
  'starter-biology': 'biology',
  'starter-vscode-git': 'engineering',
  'starter-rstudio': 'math',
  'starter-spanish': 'spanish',
  'starter-french': 'french',
  'starter-english': 'english',
  'starter-italian': 'italian',
  'starter-music-mastery': 'piano',
  'starter-ww1': 'ww1',
  'starter-ww2': 'ww2',
  'starter-cold-war': 'coldwar',
  'starter-antiquity': 'antiquity',
  'starter-french-rev': 'frenchrev',
  'starter-psych-clinical': 'clinical',
  'starter-psych-positive': 'positive',
  'starter-psych-cognitive': 'cognitive',
  'starter-psych-social': 'social',
  'starter-geo-europe': 'geo',
  'starter-econ-micro': 'micro',
  'starter-accounting': 'accounting',
  'starter-law-dach': 'law',
  'starter-ai-llms': 'ai',
  'starter-electronics': 'electronics',
  'mini-sql': 'sql',
  'mini-learning': 'learning',
  'mini-network': 'network',
  'mini-history': 'history',
  'mini-music': 'music',
};

const KEYWORD_RULES: [RegExp, SkillEmblemId][] = [
  [/\b(sql|sqlite|postgres|mysql|datenbank|relat\w*)\b/i, 'sql'],
  [/\b(logikgatter|digitaltechnik|halbaddierer|volladdierer|schaltkreis|binär|cpu|prozessor)\b/i, 'logic'],
  [/\b(statist|wahrscheinlich|bayes|normalverteil|binomial|stochast|varianz|gauss)\b/i, 'stats'],
  [/\b(ki|künstliche\s+intelligenz|machine\s+learning|deep\s+learning|neural|neuronal|llm|transformer|prompt)/i, 'ai'],
  [/\b(javascript|typescript|ecmascript|react|vue|svelte|node\.?js)\b/i, 'javascript'],
  [/\b(java|spring\s*boot|jvm|maven|gradle)\b/i, 'java'],
  [/\b(algorith|datenstruktur|big-?o|graphen?theorie|rekursion|dynamische\s+programmierung)/i, 'algorithms'],
  [/\b(linux|bash|shell|terminal|ubuntu|debian|devops|docker|systemd)\b/i, 'linux'],
  [/\b(excel|tabellenkalkulation|pivot|sverweis|xverweis|vlookup|xlookup|power\s+query|spreadsheet)\b/i, 'excel'],
  [/\b(astronom|astrophysik|kosmolog|galaxie|exoplanet|schwarze[rs]?\s+l[öo]ch|sonnensystem|raumfahrt|teleskop)/i, 'astronomy'],
  [/\b(python|rust|golang|c\+\+|programmier|software|git|code|html|css)/i, 'python'],
  [/\b(netzwerk|internet|tcp|http|dns|tls|cyber|sicherheit|server)/i, 'network'],
  [/\b(börse|finanz|aktie|etf|zins|invest|trading|rendite|kapital|depot|portfolio)/i, 'finance'],
  [/\b(physik|mechanik|optik|welle|quant|elektro|thermo|kinematik|pendel|relativit)/i, 'physics'],
  [/\b(chemie|molekül|atom|säure|base|organisch|reaktion|ph-wert|titration|periodensystem)/i, 'chemistry'],
  [/\b(biolog|genetik|dna|zelle|anatomie|evolution|ökolog|enzym|hirn|gehirn|neurobiolog)/i, 'biology'],
  [/\b(medizin|herz|kranken|pharma|diagnos|pflege|klinik|notfall|patholog|chirurg)/i, 'medicine'],
  [/\b(jura|recht|bgb|stgb|zgb|abgb|\bor\b|gesetz|vertrag|verfassung|gutachten|strafrecht|zivilrecht|schuldrecht)/i, 'law'],
  [/\b(mathe|algebra|analysis|integral|differential|vektor|matrix|matrizen|geometrie|trigonomet|gleichung|logik)/i, 'math'],
  [/\b(geschicht|antike|mittelalter|revolution|epoche|histor|römer|griech|weltkrieg|weimar)/i, 'history'],
  [/\b(musik|akkord|noten|klavier|harmonie|intervall|rhythmus|gehör|melod|tonleiter|gitarre)/i, 'music'],
  [/\b(englisch|französisch|spanisch|italienisch|latein|deutsch|japanisch|chinesisch|sprach|vokabel|grammatik|rhetorik|writing|academ)/i, 'language'],
  [/\b(design|kunst|zeichnen|perspektiv|grafik|ui|ux|typograf|farb|fotograf|architektur|malerei)/i, 'design'],
  [/\b(bwl|vwl|wirtschaft|marketing|management|projekt|strategie|unternehmen|buchhalt|bilanz|controlling)/i, 'business'],
  [/\b(lernpsych|merktechnik|gedächtnis|spaced\s+repetition|flashcard|fokus|produktiv|lerntechnik)/i, 'learning'],
  [/\b(philosoph|psycholog|ethik|soziolog|pädagog|politik|demokratie|rhetorik)/i, 'philosophy'],
  [/\b(technik|maschine|bau|statik|konstruktion|elektronik|robotik|cad)/i, 'engineering'],
];

const DOMAIN_FALLBACK: Record<string, SkillEmblemId> = {
  java: 'python',
  math: 'math',
  law: 'law',
  music: 'music',
  language: 'language',
  software: 'python',
  general: 'compass',
};

/** Resolves a bespoke emblem (icon override -> starter ID -> topic keywords -> domain fallback). Pure – tested. */
export function resolveSkillEmblem(input: {
  id?: string;
  icon?: string;
  title?: string;
  topic?: string;
  domain?: string;
}): SkillEmblemMeta {
  if (input.icon && input.icon in SKILL_EMBLEMS) {
    return SKILL_EMBLEMS[input.icon as SkillEmblemId];
  }
  if (input.id && input.id in STARTER_EMBLEM_MAP) {
    return SKILL_EMBLEMS[STARTER_EMBLEM_MAP[input.id]];
  }
  const haystack = `${input.title ?? ''} ${input.topic ?? ''}`.trim();
  if (haystack) {
    for (const [re, emblemId] of KEYWORD_RULES) {
      if (re.test(haystack)) return SKILL_EMBLEMS[emblemId];
    }
  }
  const byDomain = input.domain ? DOMAIN_FALLBACK[input.domain] : undefined;
  return SKILL_EMBLEMS[byDomain ?? 'compass'];
}

export type StarterCategory = 'all' | 'languages' | 'history' | 'psychology' | 'econLaw' | 'mint' | 'tech' | 'knowledge';

export const STARTER_GROUP_LABELS: Record<StarterCategory, string> = {
  all: 'Alle',
  languages: 'Sprachen',
  history: 'Geschichte',
  psychology: 'Psychologie',
  econLaw: 'Wirtschaft & Recht',
  mint: 'MINT',
  tech: 'Tech & KI',
  knowledge: 'Musik & Geo',
};

export const STARTER_CATEGORY_MAP: Record<string, Exclude<StarterCategory, 'all'>> = {
  // Sprachen
  'starter-spanish': 'languages',
  'starter-french': 'languages',
  'starter-english': 'languages',
  'starter-italian': 'languages',
  // Geschichte
  'starter-ww1': 'history',
  'starter-ww2': 'history',
  'starter-cold-war': 'history',
  'starter-antiquity': 'history',
  'starter-french-rev': 'history',
  'mini-history': 'history',
  // Psychologie
  'starter-psych-clinical': 'psychology',
  'starter-psych-positive': 'psychology',
  'starter-psych-cognitive': 'psychology',
  'starter-psych-social': 'psychology',
  'mini-learning': 'psychology',
  // Wirtschaft & Recht
  'starter-econ-micro': 'econLaw',
  'starter-accounting': 'econLaw',
  'starter-law-dach': 'econLaw',
  'starter-finance': 'econLaw',
  // MINT
  'starter-stats': 'mint',
  'starter-physics': 'mint',
  'starter-chemistry': 'mint',
  'starter-biology': 'mint',
  'starter-electronics': 'mint',
  'starter-math-calculus': 'mint',
  'starter-medicine': 'mint',
  'starter-astronomy': 'mint',
  // Tech & KI
  'starter-ai-llms': 'tech',
  'starter-python': 'tech',
  'starter-java': 'tech',
  'starter-javascript': 'tech',
  'starter-sql-mastery': 'tech',
  'starter-linux-bash': 'tech',
  'starter-algorithms': 'tech',
  'starter-excel-mastery': 'tech',
  'starter-logic': 'tech',
  'starter-vscode-git': 'tech',
  'starter-rstudio': 'tech',
  'mini-sql': 'tech',
  'mini-network': 'tech',
  // Musik & Geo
  'starter-music-mastery': 'knowledge',
  'starter-geo-europe': 'knowledge',
  'mini-music': 'knowledge',
};

/** Groups offline starter & mini-starter IDs cleanly for discovery filtering. Pure – tested. */
export function starterCategoryOf(starterId: string): Exclude<StarterCategory, 'all'> {
  return STARTER_CATEGORY_MAP[starterId] ?? 'knowledge';
}
