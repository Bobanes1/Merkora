/**
 * Pure Quicklinks (External Websites & Local Laptop Apps) helpers:
 * URL / App-path normalization & validation, subtitle/favicon derivation,
 * starter templates, and sync merging.
 * Pure & Node-safe – tested in scripts/test-srs.mts.
 */

export type QuickLinkKind = 'web' | 'app';

export type QuickLink = {
  id: string;
  /** 'web' (default) opens in default browser; 'app' launches a local desktop app path / URI. */
  kind?: QuickLinkKind;
  title: string;
  url: string;
  /** Palette accent index 1..6 (matches --c1..--c6). */
  color?: number;
  /** Optional linked Course.id so the link also surfaces in CourseOverview. */
  courseId?: string;
  createdAt: number;
  updatedAt: number;
};

export type QuickLinkTemplate = {
  id: string;
  title: string;
  url: string;
  placeholder: string;
  color: number;
  needsUrl?: boolean;
};

export const QUICK_LINK_TEMPLATES: QuickLinkTemplate[] = [
  { id: 'moodle', title: 'Moodle', url: '', placeholder: 'https://moodle.uni-beispiel.de', color: 4, needsUrl: true },
  { id: 'ilias', title: 'ILIAS', url: '', placeholder: 'https://ilias.uni-beispiel.de', color: 5, needsUrl: true },
  { id: 'portal', title: 'Uni-Portal', url: '', placeholder: 'https://portal.uni-beispiel.de', color: 2, needsUrl: true },
  { id: 'notion', title: 'Notion', url: 'https://www.notion.so', placeholder: 'https://www.notion.so', color: 1 },
  { id: 'deepl', title: 'DeepL', url: 'https://www.deepl.com/translator', placeholder: 'https://www.deepl.com/translator', color: 6 },
  { id: 'wikipedia', title: 'Wikipedia', url: 'https://de.wikipedia.org', placeholder: 'https://de.wikipedia.org', color: 3 },
  { id: 'gdrive', title: 'Google Drive', url: 'https://drive.google.com', placeholder: 'https://drive.google.com', color: 2 },
];

export const APP_QUICK_TEMPLATES: QuickLinkTemplate[] = [
  { id: 'calculator', title: 'Rechner', url: 'calculator:', placeholder: 'calculator:', color: 3 },
  { id: 'obsidian', title: 'Obsidian', url: 'obsidian:', placeholder: 'obsidian:', color: 5 },
  { id: 'onenote', title: 'OneNote', url: 'onenote:', placeholder: 'onenote:', color: 4 },
  { id: 'spotify', title: 'Spotify', url: 'spotify:', placeholder: 'spotify:', color: 2 },
  { id: 'vscode', title: 'VS Code', url: 'vscode:', placeholder: 'vscode:', color: 1 },
];

const UNSAFE_SCHEME_RE = /^(javascript|data|vbscript|file|blob):/i;
const WEB_SCHEME_RE = /^https?:/i;
const HAS_SCHEME_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//;
const IPV4_RE = /^\d+\.\d+\.\d+\.\d+$/;
const WIN_DRIVE_PATH_RE = /^[a-zA-Z]:[\\/]/;
const UNC_OR_NET_PATH_RE = /^(?:\\\\|\/\/)/;
const POSIX_PATH_RE = /^\//;
const APP_URI_SCHEME_RE = /^([a-zA-Z][a-zA-Z0-9+.-]{1,30}:)/;
const SAFE_APP_URI_SCHEMES = new Set([
  'calculator:',
  'obsidian:',
  'onenote:',
  'spotify:',
  'vscode:',
  'ms-settings:',
  'mailto:',
]);

/**
 * Validates and normalizes a user-entered website URL.
 * Auto-prepends `https://` for bare hostnames, restricts to `http:` / `https:`,
 * and rejects unsafe schemes or bare non-host words.
 */
export function normalizeQuickLinkUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  if (UNSAFE_SCHEME_RE.test(trimmed)) return null;

  const candidate = HAS_SCHEME_RE.test(trimmed) ? trimmed : `https://${trimmed}`;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return null;
  }
  try {
    const u = new URL(candidate);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase();
    if (!host) return null;
    const validHost = host === 'localhost' || host.includes('.') || IPV4_RE.test(host);
    if (!validHost) return null;
    return u.href;
  } catch {
    return null;
  }
}

/**
 * Validates and normalizes a local desktop application path or custom app URI scheme.
 * Accepts local Windows paths (`C:\...`), local macOS/Linux paths (`/...`),
 * and explicitly allowlisted desktop app URI schemes (`calculator:`, `obsidian:`, `onenote:`, `spotify:`, `vscode:`, `ms-settings:`, `mailto:`).
 * Rejects UNC/network share paths (`\\...` or `//...`) and arbitrary URI schemes.
 */
export function normalizeQuickLinkAppTarget(raw: string): string | null {
  const clean = raw.trim().replace(/^["']+|["']+$/g, '').trim();
  // eslint-disable-next-line no-control-regex
  if (!clean || /[\x00-\x1f]/.test(clean)) return null;
  if (UNSAFE_SCHEME_RE.test(clean) || WEB_SCHEME_RE.test(clean)) return null;
  if (UNC_OR_NET_PATH_RE.test(clean)) return null;

  if (WIN_DRIVE_PATH_RE.test(clean) || POSIX_PATH_RE.test(clean)) {
    return clean;
  }
  const schemeMatch = APP_URI_SCHEME_RE.exec(clean);
  if (schemeMatch && SAFE_APP_URI_SCHEMES.has(schemeMatch[1].toLowerCase())) {
    return clean;
  }
  return null;
}

/** Normalizes either a Website URL or a Laptop-App target depending on `kind`. */
export function normalizeQuickLinkTarget(raw: string, kind: QuickLinkKind = 'web'): string | null {
  return kind === 'app' ? normalizeQuickLinkAppTarget(raw) : normalizeQuickLinkUrl(raw);
}

/** Extracts a clean display hostname without leading `www.`. */
export function quickLinkHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./i, '') || url;
  } catch {
    return url;
  }
}

/** Derives a friendly fallback title from a website URL or local app path/URI. */
export function quickLinkDefaultTitle(target: string, kind: QuickLinkKind = 'web'): string {
  if (kind !== 'app') return quickLinkHost(target);
  if (WIN_DRIVE_PATH_RE.test(target) || POSIX_PATH_RE.test(target)) {
    const base = target.split(/[\\/]/).filter(Boolean).pop() ?? target;
    return base.replace(/\.(exe|lnk|app|desktop|bat|cmd)$/i, '') || base;
  }
  const colonIdx = target.indexOf(':');
  if (colonIdx > 0) {
    const scheme = target.slice(0, colonIdx);
    return scheme.charAt(0).toUpperCase() + scheme.slice(1);
  }
  return target;
}

/** Short display subtitle for cards, tiles & Strg+K search results. */
export function quickLinkSubtitle(link: Pick<QuickLink, 'kind' | 'url'>): string {
  return link.kind === 'app' ? 'Laptop-App' : quickLinkHost(link.url);
}

/**
 * Returns a favicon URL for public internet domains, or `null` for laptop apps,
 * localhost, intranet, or IP hosts so callers can show the colored monogram badge directly.
 */
export function quickLinkFaviconUrl(url: string, kind: QuickLinkKind = 'web'): string | null {
  if (kind === 'app') return null;
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || IPV4_RE.test(host)) {
      return null;
    }
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
  } catch {
    return null;
  }
}

/** Generates a crisp 1–2 character monogram from title or target. */
export function quickLinkInitials(title: string, url: string, kind: QuickLinkKind = 'web'): string {
  const base = title.trim() || quickLinkDefaultTitle(url, kind);
  if (!base) return kind === 'app' ? 'A' : 'W';
  const parts = base.split(/[\s\-._/\\:]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toLocaleUpperCase('de');
  }
  const clean = parts[0] ?? base;
  return clean.slice(0, Math.min(2, clean.length)).toLocaleUpperCase('de') || (kind === 'app' ? 'A' : 'W');
}

/** Sanitizes an untrusted array of Quicklinks (storage load / JSON import). */
export function normalizeQuickLinks(raw: unknown): QuickLink[] {
  if (!Array.isArray(raw)) return [];
  const out: QuickLink[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const id = typeof r.id === 'string' && r.id.trim() ? r.id.trim() : '';
    const kind: QuickLinkKind = r.kind === 'app' ? 'app' : 'web';
    const url = typeof r.url === 'string' ? normalizeQuickLinkTarget(r.url, kind) : null;
    if (!id || !url || seen.has(id)) continue;
    seen.add(id);
    const title = typeof r.title === 'string' && r.title.trim() ? r.title.trim() : quickLinkDefaultTitle(url, kind);
    const rawColor = typeof r.color === 'number' && Number.isFinite(r.color) ? Math.round(r.color) : 1;
    const color = Math.max(1, Math.min(6, rawColor));
    const courseId = typeof r.courseId === 'string' && r.courseId.trim() ? r.courseId.trim() : undefined;
    const createdAt = typeof r.createdAt === 'number' && Number.isFinite(r.createdAt) ? r.createdAt : Date.now();
    const updatedAt = typeof r.updatedAt === 'number' && Number.isFinite(r.updatedAt) ? r.updatedAt : createdAt;
    out.push({
      id,
      ...(kind === 'app' ? { kind: 'app' } : {}),
      title,
      url,
      color,
      ...(courseId ? { courseId } : {}),
      createdAt,
      updatedAt,
    });
  }
  return out;
}

/** Merges local & remote Quicklinks using last-write-wins (`updatedAt`) and tombstone IDs. */
export function mergeQuickLinks(
  local: QuickLink[],
  remote: QuickLink[],
  isDel: (id: string) => boolean,
): QuickLink[] {
  const byId = new Map<string, QuickLink>();
  for (const q of [...local, ...remote]) {
    if (!q?.id || isDel(q.id)) continue;
    const prev = byId.get(q.id);
    if (!prev) {
      byId.set(q.id, q);
    } else {
      const qTime = q.updatedAt ?? q.createdAt ?? 0;
      const pTime = prev.updatedAt ?? prev.createdAt ?? 0;
      if (qTime > pTime) byId.set(q.id, q);
    }
  }
  return [...byId.values()].sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
}
