/**
 * Pure, cycle-free prompt rule constants and shared code-language types used across
 * `ai.ts`, `skills.ts`, `practice.ts`, `visuals.ts`, and `taskCheck.ts`.
 */

export type Prompt = {
  system: string;
  user: string;
  maxTokens: number;
  json: boolean;
  /** Slide pictures (data addresses) sent along. */
  images?: string[];
};

export const LANG_RULE =
  'Antworte in der Sprache des Lernmaterials (falls unklar: Deutsch). Sei fachlich korrekt, klar und prägnant.';

/** Real formulas as LaTeX – the card shows them typeset (KaTeX). In JSON the backslash is doubled. */
export const FORMULA_RULE =
  String.raw`Schreibe echte Formeln (Mathe, Statistik, Physik, Chemie, Ökonomie) in LaTeX zwischen \\( und \\), z. B. "\\( s^2 = \\frac{1}{n-1}\\sum (x_i-\\bar{x})^2 \\)" – im JSON mit doppeltem Backslash. Einfache Zahlen, Einheiten und Prozentwerte schreibst du normal, ohne LaTeX.` +
  ' Programmcode schreibst du als Codeblock mit drei Backticks (z. B. ```java … ```, Zeilenumbrüche im JSON als \\n), kurze Bezeichner im Text als `name`.';

/** Single terms: a short, still understandable definition – the 2–3 sentences are for explanations. */
export const TERM_RULE =
  'Geht es um einen einzelnen Begriff, antworte mit einer klaren Definition in eigenen, verständlichen Worten (meist ein Satz). Ist der Begriff ohne Vorwissen schwer greifbar, ergänze einen kurzen Halbsatz zur Bedeutung oder ein kleines Beispiel („z. B. …“). Lass Füllwörter, Einleitungen und die Wiederholung der Frage weg – die Antwort soll knapp, aber für jemanden ohne das Lernmaterial verständlich sein. Die 2–3 Sätze sind für Erklärungen und Zusammenhänge gedacht.';

/** Languages of code tasks: Java (local JDK or online), JavaScript, Python (in the browser) and SQL (sample database). */
export type CodeLang = 'java' | 'javascript' | 'python' | 'sql';

export const CODE_LANG_LABEL: Record<CodeLang, string> = {
  java: 'Java',
  javascript: 'JavaScript',
  python: 'Python',
  sql: 'SQL',
};

export const toLang = (v: unknown): CodeLang => {
  const k = String(v ?? '').toLowerCase();
  return /^(js|javascript|node)/.test(k) ? 'javascript' : /^(py|python)/.test(k) ? 'python' : /^sql/.test(k) ? 'sql' : 'java';
};
