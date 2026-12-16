/**
 * Curated emblem identities & automatic topic matching for Skills.
 * Pure – tested in scripts/test-srs.mts.
 */

export type SkillEmblemId =
  | 'python'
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
  | 'music'
  | 'law'
  | 'medicine'
  | 'ai'
  | 'math'
  | 'language'
  | 'spanish'
  | 'french'
  | 'english'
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
  music: { id: 'music', label: 'Musik & Audio', color: '#db2777', bgFrom: '#be185d', bgTo: '#ec4899' },
  law: { id: 'law', label: 'Jura & Recht', color: '#6d28d9', bgFrom: '#5b21b6', bgTo: '#8b5cf6' },
  medicine: { id: 'medicine', label: 'Medizin', color: '#dc2626', bgFrom: '#b91c1c', bgTo: '#f43f5e' },
  ai: { id: 'ai', label: 'KI & Neural', color: '#7e22ce', bgFrom: '#6b21a8', bgTo: '#6366f1' },
  math: { id: 'math', label: 'Mathematik', color: '#4338ca', bgFrom: '#3730a3', bgTo: '#3b82f6' },
  language: { id: 'language', label: 'Sprachen', color: '#0369a1', bgFrom: '#075985', bgTo: '#0ea5e9' },
  spanish: { id: 'spanish', label: 'Spanisch', color: '#d97706', bgFrom: '#b45309', bgTo: '#f59e0b' },
  french: { id: 'french', label: 'Französisch', color: '#2563eb', bgFrom: '#1d4ed8', bgTo: '#3b82f6' },
  english: { id: 'english', label: 'Englisch', color: '#0f766e', bgFrom: '#0f766e', bgTo: '#14b8a6' },
  design: { id: 'design', label: 'Design & Kunst', color: '#e11d48', bgFrom: '#be123c', bgTo: '#fb7185' },
  business: { id: 'business', label: 'Wirtschaft & BWL', color: '#0f766e', bgFrom: '#115e59', bgTo: '#2dd4bf' },
  philosophy: { id: 'philosophy', label: 'Geist & Ethik', color: '#475569', bgFrom: '#334155', bgTo: '#64748b' },
  engineering: { id: 'engineering', label: 'Technik & Bau', color: '#b45309', bgFrom: '#92400e', bgTo: '#f97316' },
  compass: { id: 'compass', label: 'Entdecken', color: '#7445d6', bgFrom: '#5b21b6', bgTo: '#8b5cf6' },
};

export const SKILL_EMBLEM_LIST: SkillEmblemMeta[] = Object.values(SKILL_EMBLEMS);

export const STARTER_EMBLEM_MAP: Record<string, SkillEmblemId> = {
  'starter-python': 'python',
  'starter-logic': 'logic',
  'starter-stats': 'stats',
  'starter-finance': 'finance',
  'starter-physics': 'physics',
  'starter-chemistry': 'chemistry',
  'starter-biology': 'biology',
  'starter-spanish': 'spanish',
  'starter-french': 'french',
  'starter-english': 'english',
  'mini-sql': 'sql',
  'mini-learning': 'learning',
  'mini-network': 'network',
  'mini-history': 'history',
  'mini-music': 'music',
  'starter-vscode-git': 'engineering',
  'starter-rstudio': 'ai',
};

const KEYWORD_RULES: [RegExp, SkillEmblemId][] = [
  [/\b(sql|sqlite|postgres|mysql|datenbank|relat\w*)\b/i, 'sql'],
  [/\b(logikgatter|digitaltechnik|halbaddierer|volladdierer|schaltkreis|binär|cpu|prozessor)\b/i, 'logic'],
  [/\b(statist|wahrscheinlich|bayes|normalverteil|binomial|stochast|varianz|gauss)\b/i, 'stats'],
  [/\b(ki|künstliche\s+intelligenz|machine\s+learning|deep\s+learning|neural|neuronal|llm|transformer|prompt)/i, 'ai'],
  [/\b(python|java|javascript|typescript|react|rust|golang|c\+\+|algorith|datenstruktur|programmier|software|git|code|html|css)/i, 'python'],
  [/\b(netzwerk|internet|tcp|http|dns|tls|linux|bash|cyber|sicherheit|server)/i, 'network'],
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

export type StarterCategory = 'tech' | 'mint' | 'languages' | 'knowledge';

export const STARTER_GROUP_LABELS: Record<'all' | StarterCategory, string> = {
  all: 'Alle',
  tech: 'Tech & Code',
  mint: 'MINT',
  languages: 'Sprachen',
  knowledge: 'Wissen & Praxis',
};

const STARTER_CATEGORY_MAP: Record<string, StarterCategory> = {
  'starter-python': 'tech',
  'starter-logic': 'tech',
  'mini-sql': 'tech',
  'mini-network': 'tech',
  'starter-stats': 'mint',
  'starter-physics': 'mint',
  'starter-chemistry': 'mint',
  'starter-biology': 'mint',
  'starter-spanish': 'languages',
  'starter-french': 'languages',
  'starter-english': 'languages',
  'starter-finance': 'knowledge',
  'mini-learning': 'knowledge',
  'mini-history': 'knowledge',
  'mini-music': 'knowledge',
  'starter-vscode-git': 'tech',
  'starter-rstudio': 'mint',
};

/** Groups offline starter & mini-starter IDs cleanly for discovery filtering. Pure – tested. */
export function starterCategoryOf(starterId: string): StarterCategory {
  return STARTER_CATEGORY_MAP[starterId] ?? 'knowledge';
}
