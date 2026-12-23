/**
 * Pure-TypeScript citation engine for Merkora (TOOL-01).
 * Supports APA 7, Harvard, IEEE, MLA 9 and Deutsche Zitierweise (Fußnote),
 * BibTeX export, optional Crossref DOI metadata lookup with offline fallback,
 * and local persistence (`merkora.citations.v1`).
 */

export type CitationKind = 'book' | 'article' | 'web' | 'chapter' | 'pdf';
export type CitationStyle = 'apa7' | 'harvard' | 'ieee' | 'mla' | 'de-footnote';

export type CitationQuote = {
  id: string;
  text: string;
  page: string;
  note?: string;
};

export type CitationEntry = {
  id: string;
  courseId?: string;
  kind: CitationKind;
  authors: string[];
  year: string;
  title: string;
  /** Journal, anthology/edited book, or website name. */
  container?: string;
  publisher?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  isbn?: string;
  url?: string;
  /** Access date (YYYY-MM-DD) for web/online sources. */
  accessed?: string;
  quotes?: CitationQuote[];
  createdAt: number;
};

export type DoiFetchResult =
  | { ok: true; data: Omit<CitationEntry, 'id' | 'createdAt'> }
  | { ok: false; offline: boolean; error: string };

export const CITATIONS_STORAGE_KEY = 'merkora.citations.v1';

export const CITATION_STYLES: { id: CitationStyle; label: string; short: string; hint: string }[] = [
  { id: 'apa7', label: 'APA 7', short: 'APA 7', hint: 'Psychologie, Sozial- & Bildungswissenschaften' },
  { id: 'harvard', label: 'Harvard', short: 'Harvard', hint: 'Wirtschaft, BWL & interdisziplinäre Arbeiten' },
  { id: 'ieee', label: 'IEEE', short: 'IEEE', hint: 'Informatik, Technik & Ingenieurwesen (nummeriert)' },
  { id: 'mla', label: 'MLA 9', short: 'MLA', hint: 'Sprach-, Literatur- & Kulturwissenschaften' },
  { id: 'de-footnote', label: 'Deutsche Zitierweise', short: 'Dt. Fußnote', hint: 'Geisteswissenschaften, Jura & Geschichte (Fußnoten)' },
];

export const CITATION_KINDS: { id: CitationKind; label: string }[] = [
  { id: 'book', label: 'Buch / Monografie' },
  { id: 'article', label: 'Zeitschriftenartikel' },
  { id: 'chapter', label: 'Sammelbandbeitrag' },
  { id: 'web', label: 'Webseite / Online' },
  { id: 'pdf', label: 'Skript / PDF' },
];

type ParsedAuthor = {
  raw: string;
  last: string;
  first: string;
  initials: string;
  isInstitution: boolean;
};

const PARTICLES = new Set(['von', 'van', 'de', 'del', 'della', 'der', 'den', 'zu', 'zur', 'zum', 'da', 'di', 'la', 'le', 'du']);

/** Parses "Nachname, Vorname" or "Vorname Nachname" into structured name components. */
export function parseAuthorName(rawInput: string): ParsedAuthor {
  const raw = rawInput.trim().replace(/\s+/g, ' ');
  if (!raw) return { raw: '', last: '', first: '', initials: '', isInstitution: false };

  let last = '';
  let first = '';
  let isInstitution = false;

  if (raw.includes(',')) {
    const [l, ...rest] = raw.split(',');
    last = l.trim();
    first = rest.join(',').trim();
  } else {
    const parts = raw.split(' ').filter(Boolean);
    if (parts.length === 1) {
      last = parts[0];
      isInstitution = true;
    } else {
      // Detect noble/surname particles like "von Neumann" or "de la Cruz"
      let splitAt = parts.length - 1;
      while (splitAt > 1 && PARTICLES.has(parts[splitAt - 1].toLowerCase())) {
        splitAt--;
      }
      first = parts.slice(0, splitAt).join(' ');
      last = parts.slice(splitAt).join(' ');
    }
  }

  const initials = first
    ? first
        .split(/[\s]+/)
        .filter(Boolean)
        .map((token) =>
          token
            .split('-')
            .filter(Boolean)
            .map((sub) => (sub.endsWith('.') ? sub : `${sub[0].toUpperCase()}.`))
            .join('-'),
        )
        .join(' ')
    : '';

  return { raw, last, first, initials, isInstitution };
}

function cleanAuthors(authors: string[]): ParsedAuthor[] {
  return authors.map(parseAuthorName).filter((a) => a.last.length > 0);
}

/** Parses a comma/semicolon/newline-separated author string into an array of clean author names. */
export function parseAuthorListInput(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const sep = trimmed.includes(';') || trimmed.includes('\n') ? /[;\n]+/ : /\s+(?:&|und|and)\s+/i;
  const parts = trimmed
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length ? parts : [trimmed];
}

function yearOrUndated(year: string, lang: 'de' | 'en' = 'de'): string {
  const y = (year ?? '').trim();
  if (y) return y;
  return lang === 'en' ? 'n.d.' : 'o. J.';
}

function formatDateGerman(iso?: string): string {
  const s = (iso ?? '').trim();
  if (!s) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) return `${m[3]}.${m[2]}.${m[1]}`;
  return s;
}

function normalizeDoiUrl(doi?: string): string {
  const clean = cleanDoi(doi ?? '');
  return clean ? `https://doi.org/${clean}` : '';
}

/** Strips URL prefixes or `doi:` from a DOI string. */
export function cleanDoi(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')
    .replace(/^doi:\s*/i, '')
    .trim();
}

function ensurePeriod(s: string): string {
  const t = s.trim();
  if (!t) return '';
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

function formatAuthorsApa(authors: ParsedAuthor[]): string {
  if (!authors.length) return '';
  const fmtOne = (a: ParsedAuthor) => (a.initials ? `${a.last}, ${a.initials}` : a.last);
  if (authors.length === 1) return fmtOne(authors[0]);
  if (authors.length === 2) return `${fmtOne(authors[0])}, & ${fmtOne(authors[1])}`;
  if (authors.length <= 20) {
    return `${authors.slice(0, -1).map(fmtOne).join(', ')}, & ${fmtOne(authors[authors.length - 1])}`;
  }
  return `${authors.slice(0, 19).map(fmtOne).join(', ')}, … ${fmtOne(authors[authors.length - 1])}`;
}

function formatAuthorsHarvard(authors: ParsedAuthor[]): string {
  if (!authors.length) return '';
  const fmtOne = (a: ParsedAuthor) => (a.initials ? `${a.last}, ${a.initials}` : a.last);
  if (authors.length === 1) return fmtOne(authors[0]);
  if (authors.length === 2) return `${fmtOne(authors[0])} und ${fmtOne(authors[1])}`;
  return `${authors.slice(0, -1).map(fmtOne).join(', ')} und ${fmtOne(authors[authors.length - 1])}`;
}

function formatAuthorsIeee(authors: ParsedAuthor[]): string {
  if (!authors.length) return '';
  const fmtOne = (a: ParsedAuthor) => (a.initials ? `${a.initials} ${a.last}` : a.last);
  if (authors.length === 1) return fmtOne(authors[0]);
  if (authors.length === 2) return `${fmtOne(authors[0])} und ${fmtOne(authors[1])}`;
  if (authors.length >= 7) return `${fmtOne(authors[0])} et al.`;
  return `${authors.slice(0, -1).map(fmtOne).join(', ')} und ${fmtOne(authors[authors.length - 1])}`;
}

function formatAuthorsMla(authors: ParsedAuthor[]): string {
  if (!authors.length) return '';
  const firstFull = (a: ParsedAuthor) => (a.first ? `${a.last}, ${a.first}` : a.last);
  const secondFull = (a: ParsedAuthor) => (a.first ? `${a.first} ${a.last}` : a.last);
  if (authors.length === 1) return firstFull(authors[0]);
  if (authors.length === 2) return `${firstFull(authors[0])}, und ${secondFull(authors[1])}`;
  return `${firstFull(authors[0])}, et al.`;
}

function formatAuthorsDeFootnote(authors: ParsedAuthor[]): string {
  if (!authors.length) return '';
  const fmtOne = (a: ParsedAuthor) => (a.first ? `${a.last}, ${a.first}` : a.last);
  if (authors.length === 1) return fmtOne(authors[0]);
  if (authors.length <= 3) return authors.map(fmtOne).join(' / ');
  return `${fmtOne(authors[0])} u. a.`;
}

/**
 * Formats a full bibliographic reference in the requested citation style.
 * `index` (1-based) is used for numbered IEEE references.
 */
export function formatCitation(entry: CitationEntry, style: CitationStyle, index = 1): string {
  const authors = cleanAuthors(entry.authors);
  const title = entry.title.trim() || 'Ohne Titel';
  const container = entry.container?.trim() ?? '';
  const publisher = entry.publisher?.trim() ?? '';
  const volume = entry.volume?.trim() ?? '';
  const issue = entry.issue?.trim() ?? '';
  const pages = entry.pages?.trim() ?? '';
  const doiUrl = normalizeDoiUrl(entry.doi);
  const doiClean = cleanDoi(entry.doi ?? '');
  const url = entry.url?.trim() ?? '';
  const accessed = formatDateGerman(entry.accessed);
  const year = yearOrUndated(entry.year, style === 'mla' || style === 'ieee' ? 'en' : 'de');

  if (style === 'apa7') {
    const authStr = formatAuthorsApa(authors);
    const head = authStr ? `${authStr} (${year}). ` : `${ensurePeriod(title)} (${year}). `;
    const titlePart = authStr ? ensurePeriod(title) : '';
    const parts: string[] = [];

    if (entry.kind === 'article') {
      if (titlePart) parts.push(titlePart);
      if (container) {
        let j = container;
        if (volume) j += `, ${volume}${issue ? `(${issue})` : ''}`;
        if (pages) j += `, ${pages}`;
        parts.push(ensurePeriod(j));
      } else if (pages) {
        parts.push(`S. ${pages}.`);
      }
    } else if (entry.kind === 'chapter') {
      if (titlePart) parts.push(titlePart);
      if (container) {
        parts.push(ensurePeriod(`In ${container}${pages ? ` (S. ${pages})` : ''}`));
      }
      if (publisher) parts.push(ensurePeriod(publisher));
    } else if (entry.kind === 'web') {
      if (titlePart) parts.push(titlePart);
      if (container) parts.push(ensurePeriod(container));
      if (publisher && publisher !== container) parts.push(ensurePeriod(publisher));
      if (accessed && url) parts.push(`Abgerufen am ${accessed} von ${url}`);
      else if (url) parts.push(url);
    } else if (entry.kind === 'pdf') {
      if (authStr) parts.push(`${title} [PDF-Skript].`);
      if (container) parts.push(ensurePeriod(container));
      if (publisher) parts.push(ensurePeriod(publisher));
    } else {
      // book
      if (titlePart) parts.push(titlePart);
      if (publisher) parts.push(ensurePeriod(publisher));
    }

    if (doiUrl) parts.push(doiUrl);
    else if (url && entry.kind !== 'web') parts.push(url);

    return `${head}${parts.filter(Boolean).join(' ')}`.trim();
  }

  if (style === 'harvard') {
    const authStr = formatAuthorsHarvard(authors);
    const head = authStr ? `${authStr} (${year}) ` : `(${year}) `;
    const parts: string[] = [];

    if (entry.kind === 'article') {
      parts.push(`‚${title}‘,`);
      if (container) {
        let j = container;
        if (volume) j += `, ${volume}${issue ? `(${issue})` : ''}`;
        if (pages) j += `, S. ${pages}`;
        parts.push(ensurePeriod(j));
      }
    } else if (entry.kind === 'chapter') {
      parts.push(`‚${title}‘,`);
      if (container) parts.push(`in ${container}${pages ? `, S. ${pages}` : ''}.`);
      if (publisher) parts.push(ensurePeriod(publisher));
    } else if (entry.kind === 'pdf') {
      parts.push(`${title} [Skript/PDF].`);
      if (container) parts.push(ensurePeriod(container));
      if (publisher) parts.push(ensurePeriod(publisher));
    } else {
      parts.push(ensurePeriod(title));
      if (container) parts.push(ensurePeriod(container));
      if (publisher) parts.push(ensurePeriod(publisher));
    }

    if (doiUrl) parts.push(`DOI: ${doiClean}.`);
    else if (url) parts.push(`Verfügbar unter: ${url}${accessed ? ` (Zugriff am: ${accessed})` : ''}.`);

    return `${head}${parts.filter(Boolean).join(' ')}`.trim();
  }

  if (style === 'ieee') {
    const prefix = `[${Math.max(1, index)}] `;
    const authStr = formatAuthorsIeee(authors);
    const pieces: string[] = [];
    if (authStr) pieces.push(authStr);

    if (entry.kind === 'article' || entry.kind === 'chapter') {
      pieces.push(`„${title}“`);
      if (container) pieces.push(entry.kind === 'chapter' ? `in ${container}` : container);
      if (volume) pieces.push(`Bd. ${volume}`);
      if (issue) pieces.push(`Nr. ${issue}`);
      if (pages) pieces.push(`S. ${pages}`);
      if (publisher && entry.kind === 'chapter') pieces.push(publisher);
      pieces.push(year);
    } else if (entry.kind === 'web') {
      pieces.push(`„${title}“`);
      if (container) pieces.push(container);
      pieces.push(year);
      if (url) pieces.push(`[Online]. Verfügbar: ${url}`);
      if (accessed) pieces.push(`(Zugriff am: ${accessed})`);
    } else {
      pieces.push(title);
      if (container) pieces.push(container);
      if (publisher) pieces.push(publisher);
      pieces.push(year);
    }

    let out = `${prefix}${pieces.filter(Boolean).join(', ')}.`;
    if (doiClean) out += ` doi: ${doiClean}.`;
    else if (url && entry.kind !== 'web') out += ` Verfügbar: ${url}.`;
    return out.trim();
  }

  if (style === 'mla') {
    const authStr = formatAuthorsMla(authors);
    const parts: string[] = [];
    if (authStr) parts.push(ensurePeriod(authStr));

    if (entry.kind === 'article' || entry.kind === 'chapter' || entry.kind === 'web') {
      parts.push(`„${title}.“`);
      const detail: string[] = [];
      if (container) detail.push(container);
      if (publisher && entry.kind !== 'article') detail.push(publisher);
      if (volume) detail.push(`vol. ${volume}`);
      if (issue) detail.push(`no. ${issue}`);
      if (entry.year.trim()) detail.push(entry.year.trim());
      if (pages) detail.push(`pp. ${pages}`);
      if (detail.length) parts.push(`${detail.join(', ')}.`);
    } else {
      parts.push(ensurePeriod(title));
      const detail: string[] = [];
      if (container) detail.push(container);
      if (publisher) detail.push(publisher);
      if (entry.year.trim()) detail.push(entry.year.trim());
      if (detail.length) parts.push(`${detail.join(', ')}.`);
    }

    if (doiUrl) parts.push(ensurePeriod(doiUrl));
    else if (url) parts.push(`${ensurePeriod(url)}${accessed ? ` Accessed ${accessed}.` : ''}`);

    return parts.filter(Boolean).join(' ').trim();
  }

  // 'de-footnote' (Deutsche Zitierweise / Vollbeleg)
  const authStr = formatAuthorsDeFootnote(authors);
  const head = authStr ? `${authStr}: ` : '';
  const chunks: string[] = [];

  if (entry.kind === 'article') {
    chunks.push(title);
    if (container) {
      let j = `in: ${container}`;
      if (volume) j += `, Jg. ${volume}`;
      if (issue) j += `, Nr. ${issue}`;
      j += ` (${year})`;
      chunks.push(j);
    } else {
      chunks.push(`(${year})`);
    }
    if (pages) chunks.push(`S. ${pages}`);
  } else if (entry.kind === 'chapter') {
    chunks.push(title);
    if (container) chunks.push(`in: ${container}`);
    if (publisher) chunks.push(publisher);
    chunks.push(year);
    if (pages) chunks.push(`S. ${pages}`);
  } else if (entry.kind === 'web') {
    chunks.push(title);
    if (container) chunks.push(container);
    chunks.push(year);
    if (url) chunks.push(`URL: ${url}`);
    if (accessed) chunks.push(`Abruf am ${accessed}`);
  } else if (entry.kind === 'pdf') {
    chunks.push(`${title} (Skript/PDF)`);
    if (container) chunks.push(container);
    if (publisher) chunks.push(publisher);
    chunks.push(year);
  } else {
    chunks.push(title);
    if (publisher) chunks.push(publisher);
    chunks.push(year);
  }

  if (doiClean && entry.kind !== 'web') chunks.push(`DOI: ${doiClean}`);
  return `${head}${chunks.filter(Boolean).join(', ')}.`.trim();
}

/**
 * Formats an in-text citation or short footnote reference for a single source.
 */
export function formatInTextCitation(
  entry: CitationEntry,
  style: CitationStyle,
  page?: string,
  index = 1,
): string {
  const authors = cleanAuthors(entry.authors);
  const p = (page ?? '').trim().replace(/^s\.?\s*/i, '').replace(/^p\.?\s*/i, '');
  const year = yearOrUndated(entry.year, style === 'mla' || style === 'ieee' ? 'en' : 'de');
  const shortTitle = entry.title.trim().split(/\s+/).slice(0, 4).join(' ') || 'Ohne Titel';

  if (style === 'ieee') {
    return p ? `[${Math.max(1, index)}, S. ${p}]` : `[${Math.max(1, index)}]`;
  }

  const nameFor = (conj: string, etAl: string): string => {
    if (!authors.length) return `„${shortTitle}“`;
    if (authors.length === 1) return authors[0].last;
    if (authors.length === 2) return `${authors[0].last} ${conj} ${authors[1].last}`;
    return `${authors[0].last} ${etAl}`;
  };

  if (style === 'apa7') {
    const who = nameFor('&', 'et al.');
    return p ? `(${who}, ${year}, S. ${p})` : `(${who}, ${year})`;
  }

  if (style === 'harvard') {
    const who = nameFor('&', 'et al.');
    return p ? `(${who} ${year}: ${p})` : `(${who} ${year})`;
  }

  if (style === 'mla') {
    const who = nameFor('und', 'et al.');
    return p ? `(${who} ${p})` : `(${who})`;
  }

  // 'de-footnote'
  const who =
    !authors.length
      ? shortTitle
      : authors.length === 1
        ? authors[0].last
        : authors.length <= 3
          ? authors.map((a) => a.last).join(' / ')
          : `${authors[0].last} u. a.`;
  return p ? `Vgl. ${who} (${year}), S. ${p}.` : `Vgl. ${who} (${year}).`;
}

/** Sort key: first author's last name (or title), then year, then title. */
export function citationSortKey(entry: CitationEntry): string {
  const first = cleanAuthors(entry.authors)[0];
  const primary = (first?.last || entry.title || '').toLowerCase();
  return `${primary}|${entry.year || '9999'}|${entry.title.toLowerCase()}`;
}

/** Returns entries ordered appropriately for the chosen style (insertion order for IEEE, alphabetical otherwise). */
export function sortCitationsForStyle(entries: readonly CitationEntry[], style: CitationStyle): CitationEntry[] {
  if (style === 'ieee') return [...entries];
  return [...entries].sort((a, b) => citationSortKey(a).localeCompare(citationSortKey(b), 'de'));
}

/** Formats a complete bibliography block for all entries in the chosen style. */
export function formatBibliography(entries: readonly CitationEntry[], style: CitationStyle): string {
  const ordered = sortCitationsForStyle(entries, style);
  return ordered.map((entry, idx) => formatCitation(entry, style, idx + 1)).join('\n\n');
}

function escapeBibValue(v: string): string {
  return v
    .replace(/\\/g, '\\textbackslash ')
    .replace(/([&%_$#])/g, '\\$1')
    .replace(/[{}]/g, '')
    .trim();
}

function bibAuthorFormat(authors: ParsedAuthor[]): string {
  return authors
    .map((a) => (a.first ? `${a.last}, ${a.first}` : `{${a.last}}`))
    .join(' and ');
}

function bibKeyBase(entry: CitationEntry): string {
  const first = cleanAuthors(entry.authors)[0];
  const last = (first?.last || 'ref')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase() || 'ref';
  const year = (entry.year || '').replace(/[^0-9]/g, '').slice(0, 4) || 'nd';
  const word = (entry.title || 'work')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z0-9]/g, '').toLowerCase())
    .find((w) => w.length >= 3) || 'work';
  return `${last}${year}${word}`;
}

/** Exports entries as clean BibTeX (`.bib`) records. */
export function toBibTex(entries: readonly CitationEntry[]): string {
  const usedKeys = new Map<string, number>();

  return entries
    .map((entry) => {
      const base = bibKeyBase(entry);
      const count = usedKeys.get(base) ?? 0;
      usedKeys.set(base, count + 1);
      const key = count === 0 ? base : `${base}${String.fromCharCode(96 + count)}`;

      const bibType =
        entry.kind === 'book'
          ? 'book'
          : entry.kind === 'article'
            ? 'article'
            : entry.kind === 'chapter'
              ? 'incollection'
              : 'misc';

      const fields: [string, string][] = [];
      const parsedAuthors = cleanAuthors(entry.authors);
      if (parsedAuthors.length) fields.push(['author', bibAuthorFormat(parsedAuthors)]);
      if (entry.title.trim()) fields.push(['title', `{${escapeBibValue(entry.title)}}`]);
      if (entry.year.trim()) fields.push(['year', escapeBibValue(entry.year)]);

      if (entry.container?.trim()) {
        const fieldName = entry.kind === 'article' ? 'journal' : entry.kind === 'chapter' ? 'booktitle' : 'howpublished';
        fields.push([fieldName, escapeBibValue(entry.container)]);
      }
      if (entry.publisher?.trim()) fields.push(['publisher', escapeBibValue(entry.publisher)]);
      if (entry.volume?.trim()) fields.push(['volume', escapeBibValue(entry.volume)]);
      if (entry.issue?.trim()) fields.push(['number', escapeBibValue(entry.issue)]);
      if (entry.pages?.trim()) fields.push(['pages', escapeBibValue(entry.pages.replace(/[–—]/g, '--'))]);
      if (entry.doi?.trim()) fields.push(['doi', cleanDoi(entry.doi)]);
      if (entry.isbn?.trim()) fields.push(['isbn', escapeBibValue(entry.isbn)]);
      if (entry.url?.trim()) fields.push(['url', entry.url.trim()]);
      if (entry.accessed?.trim()) fields.push(['urldate', entry.accessed.trim()]);

      const body = fields.map(([k, v]) => `  ${k} = {${v}}`).join(',\n');
      return `@${bibType}{${key},\n${body}\n}`;
    })
    .join('\n\n');
}

function mapCrossrefType(rawType?: string): CitationKind {
  const t = (rawType ?? '').toLowerCase();
  if (t.includes('journal') || t.includes('article') || t === 'posted-content') return 'article';
  if (t.includes('chapter') || t.includes('section') || t.includes('proceedings-article')) return 'chapter';
  if (t.includes('book') || t === 'monograph' || t === 'reference-book') return 'book';
  return 'web';
}

/**
 * Fetches publication metadata for a DOI from the public Crossref API.
 * Includes a strict timeout and clean offline fallback so UI flows never hang.
 */
export async function fetchDoiMetadata(
  doi: string,
  opts: { timeoutMs?: number } = {},
): Promise<DoiFetchResult> {
  const cleaned = cleanDoi(doi);
  if (!cleaned || !/^10\.\d{4,9}\/\S+$/.test(cleaned)) {
    return {
      ok: false,
      offline: false,
      error: 'Bitte gib eine gültige DOI ein (z. B. 10.1038/s41586-020-2649-2).',
    };
  }

  if (typeof fetch === 'undefined') {
    return {
      ok: false,
      offline: true,
      error: 'Kein Netzwerk-Client verfügbar – bitte gib die Literaturdaten manuell ein.',
    };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ok: false,
      offline: true,
      error: 'Du bist gerade offline. Die DOI kann nicht abgerufen werden – du kannst die Quelle einfach manuell eintragen.',
    };
  }

  const timeoutMs = opts.timeoutMs ?? 7000;
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;

  try {
    const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(cleaned)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      ...(ctrl ? { signal: ctrl.signal } : {}),
    });

    if (res.status === 404) {
      return {
        ok: false,
        offline: false,
        error: `Für die DOI „${cleaned}“ wurde bei Crossref kein Eintrag gefunden.`,
      };
    }
    if (!res.ok) {
      return {
        ok: false,
        offline: false,
        error: `Crossref-Abruf fehlgeschlagen (${res.status}). Bitte versuche es später erneut oder trage die Daten manuell ein.`,
      };
    }

    const json = (await res.json()) as {
      message?: {
        type?: string;
        title?: string[];
        author?: { family?: string; given?: string; name?: string }[];
        issued?: { 'date-parts'?: number[][] };
        'published-print'?: { 'date-parts'?: number[][] };
        'published-online'?: { 'date-parts'?: number[][] };
        created?: { 'date-parts'?: number[][] };
        'container-title'?: string[];
        publisher?: string;
        volume?: string;
        issue?: string;
        page?: string;
        DOI?: string;
        ISBN?: string[];
        URL?: string;
      };
    };

    const m = json?.message;
    if (!m) {
      return { ok: false, offline: false, error: 'Unerwartete Antwort von Crossref.' };
    }

    const authors = (m.author ?? [])
      .map((a) => {
        if (a.family && a.given) return `${a.family.trim()}, ${a.given.trim()}`;
        if (a.family) return a.family.trim();
        return (a.name ?? '').trim();
      })
      .filter(Boolean);

    const dateParts =
      m.issued?.['date-parts']?.[0] ??
      m['published-print']?.['date-parts']?.[0] ??
      m['published-online']?.['date-parts']?.[0] ??
      m.created?.['date-parts']?.[0];
    const year = dateParts?.[0] ? String(dateParts[0]) : '';
    const title = (m.title?.[0] ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const container = (m['container-title']?.[0] ?? '').replace(/<[^>]+>/g, '').trim();

    return {
      ok: true,
      data: {
        kind: mapCrossrefType(m.type),
        authors,
        year,
        title: title || cleaned,
        ...(container ? { container } : {}),
        ...(m.publisher ? { publisher: m.publisher.trim() } : {}),
        ...(m.volume ? { volume: String(m.volume).trim() } : {}),
        ...(m.issue ? { issue: String(m.issue).trim() } : {}),
        ...(m.page ? { pages: String(m.page).trim() } : {}),
        doi: m.DOI?.trim() || cleaned,
        ...(m.ISBN?.[0] ? { isbn: m.ISBN[0].trim() } : {}),
        ...(m.URL ? { url: m.URL.trim() } : {}),
      },
    };
  } catch (err) {
    const isAbort = (err as { name?: string })?.name === 'AbortError';
    return {
      ok: false,
      offline: true,
      error: isAbort
        ? 'Zeitüberschreitung beim DOI-Abruf. Prüfe deine Verbindung oder trage die Quelle manuell ein.'
        : 'DOI-Abruf derzeit nicht erreichbar (Offline-Fallback aktiv) – trage die Quelle einfach manuell ein.',
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Builds a sensible prefilled citation draft from a course PDF/document filename and optional extracted text. */
export function citationDraftFromDoc(
  doc: { name: string; text?: string },
  courseName?: string,
  courseId?: string,
): Omit<CitationEntry, 'id' | 'createdAt'> {
  const stem = doc.name.replace(/\.[^.]{1,8}$/, '').replace(/[_]+/g, ' ').trim();
  const yearMatch = /\b(19\d{2}|20\d{2})\b/.exec(`${stem} ${(doc.text ?? '').slice(0, 600)}`);
  const year = yearMatch ? yearMatch[1] : String(new Date().getFullYear());
  const cleanTitle = stem.replace(/\b(19\d{2}|20\d{2})\b/g, '').replace(/\s{2,}/g, ' ').trim() || stem || doc.name;
  const doiMatch = /\b(10\.\d{4,9}\/[^\s,;)\]]+)/i.exec((doc.text ?? '').slice(0, 1800));

  return {
    ...(courseId ? { courseId } : {}),
    kind: /\.pdf$/i.test(doc.name) ? 'pdf' : 'book',
    authors: [],
    year,
    title: cleanTitle,
    ...(courseName ? { container: courseName } : {}),
    ...(doiMatch ? { doi: doiMatch[1].replace(/[.)]+$/, '') } : {}),
  };
}

/** Creates a new CitationEntry with unique ID and timestamp. */
export function createCitationEntry(
  partial: Omit<CitationEntry, 'id' | 'createdAt'> & { id?: string; createdAt?: number },
): CitationEntry {
  return {
    ...partial,
    id: partial.id ?? `cit_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    authors: partial.authors.map((a) => a.trim()).filter(Boolean),
    year: (partial.year ?? '').trim(),
    title: partial.title.trim(),
    quotes: partial.quotes ?? [],
    createdAt: partial.createdAt ?? Date.now(),
  };
}

/** Loads persisted citations safely from `localStorage`. */
export function loadCitations(): CitationEntry[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CITATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is CitationEntry =>
        Boolean(x) &&
        typeof x === 'object' &&
        typeof (x as CitationEntry).id === 'string' &&
        typeof (x as CitationEntry).title === 'string' &&
        Array.isArray((x as CitationEntry).authors),
    );
  } catch {
    return [];
  }
}

/** Saves citations safely to `localStorage`. */
export function saveCitations(entries: readonly CitationEntry[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(CITATIONS_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    /* quota or private mode fallback */
  }
}
