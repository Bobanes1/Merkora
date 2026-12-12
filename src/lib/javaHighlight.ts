/**
 * A small Java highlighter (keywords, types, strings, characters, comments, numbers, annotations) for the
 * code editor and code on cards. Produces escaped HTML with <span class="tk-…">. Pure – tested.
 */
const KEYWORDS = new Set(
  'abstract assert break case catch class const continue default do else enum extends final finally for goto if implements import instanceof interface native new package private protected public return static strictfp super switch synchronized this throw throws transient try var void volatile while yield record sealed permits true false null'.split(' '),
);
const TYPES = new Set('boolean byte char double float int long short String Object Integer Long Double Boolean Character List ArrayList Map HashMap Set HashSet Arrays Math System Scanner StringBuilder'.split(' '));

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:[^"\\\n]|\\.)*"?)|('(?:[^'\\\n]|\\.)*'?)|(@\w+)|(\b\d[\d_]*(?:\.\d+)?[lLfFdD]?\b|\b0x[\da-fA-F]+\b)|([A-Za-z_$][\w$]*)/g;

export function highlightJava(code: string): string {
  let out = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    out += esc(code.slice(last, m.index));
    const [t, comment, str, chr, ann, number, word] = m;
    const cls = comment ? 'com' : str || chr ? 'str' : ann ? 'ann' : number ? 'num' : word && KEYWORDS.has(word) ? 'kw' : word && TYPES.has(word) ? 'type' : '';
    out += cls ? `<span class="tk-${cls}">${esc(t)}</span>` : esc(t);
    last = m.index! + t.length;
  }
  return out + esc(code.slice(last));
}

/** Is a code block probably Java (or a close relative)? Used for code on cards without a language. */
export const looksLikeJava = (code: string) => /\b(public|static|void|class|int|String|System\.out)\b/.test(code);

export const CODE_LANG_LABEL: Record<string, string> = {
  java: 'Java',
  javascript: 'JavaScript',
  python: 'Python',
  sql: 'SQL',
  r: 'R',
};

export type HighlightLang = 'java' | 'javascript' | 'python' | 'sql' | 'r' | 'plain';

/** Normalizes a fenced language tag or alias into one of Merkora's supported highlighters. */
export function normalizeCodeLang(hint?: string): HighlightLang | '' {
  const h = (hint ?? '').trim().toLowerCase();
  if (!h) return '';
  if (['java', 'c', 'cpp', 'c++', 'cs', 'csharp', 'kotlin', 'kt', 'swift'].includes(h)) return 'java';
  if (['js', 'javascript', 'ts', 'typescript', 'jsx', 'tsx'].includes(h)) return 'javascript';
  if (['py', 'python'].includes(h)) return 'python';
  if (['sql', 'sqlite', 'postgres', 'postgresql', 'mysql'].includes(h)) return 'sql';
  if (['r', 'rlang'].includes(h)) return 'r';
  if (['text', 'txt', 'plain'].includes(h)) return 'plain';
  return '';
}

/** Detects the likely language of a code block from an optional fence tag or code syntax. Pure – tested. */
export function detectCodeLang(code: string, hint?: string): HighlightLang {
  const norm = normalizeCodeLang(hint);
  if (norm) return norm;
  if (
    /\b(System\.out|public\s+class|public\s+static|void\s+main|ArrayList|HashMap|String\s*\[\]|println\s*\(|(?:int|double|long|boolean|String)\s+[a-zA-Z_]\w*\s*[=;]|for\s*\(\s*(?:int|double|long|var|String)\b)/.test(
      code,
    )
  ) {
    return 'java';
  }
  if (/^\s*(SELECT|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+TABLE|ALTER\s+TABLE|WITH\s+\w+\s+AS)\b/im.test(code)) {
    return 'sql';
  }
  if (
    /^\s*(def\s+\w+\s*\(|class\s+\w+.*:|from\s+\w+\s+import\b|import\s+\w+|elif\s+.*:|for\s+\w+\s+in\s+.*:|while\s+.*:\s*$|print\s*\()/m.test(
      code,
    )
  ) {
    return 'python';
  }
  if (/\b(const\s+\w+\s*=|let\s+\w+\s*=|function\s+\w+\s*\(|console\.log\s*\(|=>\s*\{)/.test(code)) {
    return 'javascript';
  }
  if (/(<-|data\.frame\s*\(|library\s*\(|ggplot\s*\(|subset\s*\(|%>%|\|>)/.test(code)) {
    return 'r';
  }
  if (/\b(for|while|if|switch|return)\s*\(/.test(code) && /[{};]/.test(code)) {
    return 'java';
  }
  return 'plain';
}

/** Keywords of the other languages of code tasks (JavaScript, Python, SQL, R). */
const LANG_WORDS: Record<string, Set<string>> = {
  javascript: new Set('async await break case catch class const continue default delete do else export extends false finally for function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield'.split(' ')),
  python: new Set('and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield print len range list dict set str int float'.split(' ')),
  sql: new Set('select from where and or not in is null like between group by order having limit offset as join inner left right outer on distinct count sum avg min max insert into values update set delete create table primary key integer text real case when then else end asc desc union all exists'.split(' ')),
  r: new Set('if else repeat while function for in next break TRUE FALSE NULL Inf NaN NA library require data.frame list vector c factor return print summary head tail subset ifelse %>%'.split(' ')),
};
const TOKEN_PY = /(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(@\w+)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_][\w]*)/g;
const TOKEN_SQL = /(--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:[^'\n]|'')*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*)/g;
const TOKEN_JS = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|`(?:[^`\\]|\\.)*`?)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g;
const TOKEN_R = /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(\b\d[\d_]*(?:\.\d+)?L?\b)|([A-Za-z_.][\w.]*)/g;

/** Highlights code of a task language (Java as before, plain escapes without tokens). */
export function highlightCode(code: string, lang = 'java'): string {
  const norm = normalizeCodeLang(lang) || lang;
  if (norm === 'plain') return esc(code);
  if (norm === 'java' || !LANG_WORDS[norm]) return highlightJava(code);
  const words = LANG_WORDS[norm];
  const re = norm === 'python' ? TOKEN_PY : norm === 'sql' ? TOKEN_SQL : norm === 'r' ? TOKEN_R : TOKEN_JS;
  let out = '';
  let last = 0;
  for (const m of code.matchAll(re)) {
    out += esc(code.slice(last, m.index));
    const t = m[0];
    const groups = m.slice(1);
    const word = groups[groups.length - 1];
    const comment = groups[0], str = groups[1];
    const number = norm === 'python' ? groups[3] : groups[2];
    const kw = word && (norm === 'sql' ? words.has(word.toLowerCase()) : words.has(word));
    const cls = comment ? 'com' : str ? 'str' : number ? 'num' : kw ? 'kw' : norm === 'python' && groups[2] ? 'ann' : '';
    out += cls ? `<span class="tk-${cls}">${esc(t)}</span>` : esc(t);
    last = m.index! + t.length;
  }
  return out + esc(code.slice(last));
}
