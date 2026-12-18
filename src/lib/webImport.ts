/**
 * Local YouTube transcript & web-article text extractor (100% client/Tauri-local, Node-safe).
 */

export function parseYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    const host = u.hostname.replace(/^www\./i, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\/+/, '').split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (
      host === 'youtube.com' ||
      host.endsWith('.youtube.com') ||
      host === 'youtube-nocookie.com' ||
      host.endsWith('.youtube-nocookie.com')
    ) {
      const v = u.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const m = /^\/(?:embed|shorts|live|v)\/([a-zA-Z0-9_-]{11})/.exec(u.pathname);
      if (m) return m[1];
    }
  } catch {
    /* ignore invalid URL */
  }
  return null;
}

function decodeHtmlEntities(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function isSafeYouTubeCaptionUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    return host === 'youtube.com' || host.endsWith('.youtube.com');
  } catch {
    return false;
  }
}

/** Extracts `captionTracks` metadata embedded in a YouTube watch page HTML string. */
export function extractCaptionTracksFromHtml(html: string): { lang: string; baseUrl: string; name: string }[] {
  const idx = html.indexOf('"captionTracks":');
  if (idx < 0) return [];
  const bracketStart = html.indexOf('[', idx);
  if (bracketStart < 0) return [];

  // Balance brackets carefully to isolate the JSON array
  let depth = 0;
  let inStr = false;
  let esc = false;
  let end = -1;
  for (let i = bracketStart; i < html.length && i < bracketStart + 80_000; i++) {
    const ch = html[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '[') depth++;
    else if (ch === ']') {
      depth--;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }
  if (end < 0) return [];

  try {
    const arr = JSON.parse(html.slice(bracketStart, end)) as Array<{
      languageCode?: string;
      baseUrl?: string;
      name?: { simpleText?: string; runs?: { text?: string }[] };
    }>;
    return arr
      .filter((x) => isSafeYouTubeCaptionUrl(x.baseUrl))
      .map((x) => ({
        lang: x.languageCode || 'und',
        baseUrl: x.baseUrl!,
        name: x.name?.simpleText || x.name?.runs?.map((r) => r.text).join('') || x.languageCode || '',
      }));
  } catch {
    return [];
  }
}

/** Parses YouTube timedtext XML (`<text>` or `<p>/<s>`) into clean readable paragraphs. */
export function parseYouTubeTranscriptXml(xml: string): string {
  const chunks: string[] = [];
  const textTagRe = /<text\b[^>]*>([\s\S]*?)<\/text>/gi;
  let m: RegExpExecArray | null;
  while ((m = textTagRe.exec(xml)) !== null) {
    const clean = decodeHtmlEntities(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (clean) chunks.push(clean);
  }
  if (!chunks.length) {
    const pTagRe = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
    while ((m = pTagRe.exec(xml)) !== null) {
      const clean = decodeHtmlEntities(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
      if (clean) chunks.push(clean);
    }
  }
  if (!chunks.length) return '';

  const paras: string[] = [];
  let buf: string[] = [];
  for (const c of chunks) {
    buf.push(c);
    if (buf.length >= 6 && /[.!?]$/.test(c)) {
      paras.push(buf.join(' '));
      buf = [];
    }
  }
  if (buf.length) paras.push(buf.join(' '));
  return paras.join('\n\n');
}

/** Extracts title and main readable text from an HTML article page (Node-safe). */
export function extractArticleTextFromHtml(html: string, url?: string): { title: string; text: string } {
  const titleMatch = /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i.exec(html) ??
    /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const rawTitle = titleMatch ? decodeHtmlEntities(titleMatch[1]).replace(/\s+/g, ' ').trim() : '';
  const fallbackTitle = url ? new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname : 'Web-Artikel';

  const articleMatch = /<article\b[^>]*>([\s\S]*?)<\/article>/i.exec(html);
  const mainMatch = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html);
  const bodyMatch = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(html);
  let scope = articleMatch?.[1] ?? mainMatch?.[1] ?? bodyMatch?.[1] ?? html;

  scope = scope
    .replace(/<(script|style|noscript|svg|nav|footer|aside|form|iframe)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(h[1-6])[^>]*>([\s\S]*?)<\/\1>/gi, '\n\n## $2\n\n')
    .replace(/<(p|div|section|blockquote|tr)[^>]*>/gi, '\n\n')
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');

  const lines = decodeHtmlEntities(scope)
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .filter((l, idx, arr) => l.length > 0 || (idx > 0 && arr[idx - 1].length > 0));

  const collapsed = lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return {
    title: rawTitle || fallbackTitle,
    text: collapsed,
  };
}

/** Fetches a YouTube video transcript or web article cleanly via Tauri `netFetch` (no CORS headaches on desktop). */
export async function fetchUrlMaterial(
  rawUrl: string,
  fetcher?: (url: string, init?: RequestInit) => Promise<Response>,
): Promise<{ title: string; text: string; sourceUrl: string; kind: 'youtube' | 'article' }> {
  const url = /^https?:\/\//i.test(rawUrl.trim()) ? rawUrl.trim() : `https://${rawUrl.trim()}`;
  const doFetch = fetcher ?? (await import('./desktop')).netFetch;
  const ytId = parseYouTubeId(url);

  if (ytId) {
    const watchUrl = `https://www.youtube.com/watch?v=${ytId}`;
    const res = await doFetch(watchUrl);
    if (!res.ok) throw new Error(`YouTube-Seite konnte nicht geladen werden (HTTP ${res.status}).`);
    const html = await res.text();
    const { title } = extractArticleTextFromHtml(html, watchUrl);
    const cleanTitle = title.replace(/\s*-\s*YouTube$/i, '').trim() || `YouTube (${ytId})`;

    const tracks = extractCaptionTracksFromHtml(html);
    const preferred =
      tracks.find((t) => /^de/i.test(t.lang)) ??
      tracks.find((t) => /^en/i.test(t.lang)) ??
      tracks[0];
    if (preferred && isSafeYouTubeCaptionUrl(preferred.baseUrl)) {
      const capRes = await doFetch(preferred.baseUrl);
      if (capRes.ok) {
        const transcript = parseYouTubeTranscriptXml(await capRes.text());
        if (transcript.trim().length > 20) {
          return { title: cleanTitle, text: transcript, sourceUrl: watchUrl, kind: 'youtube' };
        }
      }
    }

    const descMatch = /"shortDescription":"((?:\\.|[^"\\])*)"/.exec(html);
    const desc = descMatch ? descMatch[1].replace(/\\n/g, '\n').replace(/\\"/g, '"').trim() : '';
    if (desc.length > 20) {
      return {
        title: cleanTitle,
        text: `(Keine Untertitel gefunden – Videobeschreibung übernommen)\n\n${desc}`,
        sourceUrl: watchUrl,
        kind: 'youtube',
      };
    }
    throw new Error('Für dieses YouTube-Video konnten keine Untertitel gefunden werden.');
  }

  const res = await doFetch(url);
  if (!res.ok) throw new Error(`Seite konnte nicht geladen werden (HTTP ${res.status}).`);
  const html = await res.text();
  const { title, text } = extractArticleTextFromHtml(html, url);
  if (!text || text.length < 30) {
    throw new Error('Auf dieser Webseite wurde zu wenig lesbarer Artikeltext gefunden.');
  }
  return { title, text, sourceUrl: url, kind: 'article' };
}
