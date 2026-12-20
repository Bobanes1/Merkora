import { useEffect, useMemo, useRef, useState } from 'react';
import { PROVIDERS, isFreeCloudModel, knownOpenRouterPrices, listModels, type ModelTag, type Purpose } from '../lib/ai';
import { formatModelRate, priceFor, type Price } from '../lib/costs';
import type { Provider } from '../lib/store';
import { IconChevron, IconRefresh, IconSearch } from './Icons';

const TAG_LABEL: Record<ModelTag, string> = {
  empfohlen: 'Empfohlen',
  schnell: 'Günstig & schnell',
  stark: 'Stark',
  kostenlos: 'Gratis · Daten-Nutzung',
  code: 'Code',
};

const OR_FILTERS = [
  { id: 'all', label: 'Alle' },
  { id: 'recommended', label: 'Empfohlen (günstig)' },
  { id: 'free', label: 'Gratis (Daten-Nutzung)' },
  { id: 'deepseek', label: 'DeepSeek' },
  { id: 'mistral', label: 'Mistral' },
  { id: 'google', label: 'Gemini' },
  { id: 'anthropic', label: 'Claude' },
  { id: 'openai', label: 'OpenAI' },
] as const;

type OrFilter = (typeof OR_FILTERS)[number]['id'];

const SESSION_CACHE_PREFIX = 'merkora.models.cache.v1.';

function readCachedModels(cacheKey: string): string[] {
  try {
    const raw = sessionStorage.getItem(SESSION_CACHE_PREFIX + cacheKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { at?: number; models?: unknown };
    if (!parsed || typeof parsed.at !== 'number' || Date.now() - parsed.at > 15 * 60_000) return [];
    return Array.isArray(parsed.models) ? parsed.models.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeCachedModels(cacheKey: string, models: string[]) {
  try {
    sessionStorage.setItem(SESSION_CACHE_PREFIX + cacheKey, JSON.stringify({ at: Date.now(), models }));
  } catch {
    /* ignore */
  }
}

export function ModelPicker({
  id,
  provider,
  baseUrl,
  value,
  onChange,
  hasKey,
  purpose = 'gen',
  liveModels,
  onLiveModels,
  onBeforeLoad,
  onStatus,
}: {
  id: string;
  provider: Provider;
  baseUrl?: string;
  value: string;
  onChange: (model: string) => void;
  hasKey: boolean;
  purpose?: Purpose;
  liveModels: string[];
  onLiveModels: (models: string[]) => void;
  onBeforeLoad?: () => void;
  onStatus?: (status: { ok: boolean; text: string } | null) => void;
}) {
  const info = PROVIDERS[provider];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [orFilter, setOrFilter] = useState<OrFilter>('all');
  const [loading, setLoading] = useState(false);
  const [livePrices, setLivePrices] = useState<Record<string, { in: number; out: number }>>(() => knownOpenRouterPrices());
  const wrapRef = useRef<HTMLDivElement>(null);

  const cacheKey = `${provider}:${(baseUrl || info.baseUrl || '').trim()}`;

  // Close dropdown on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Reset filter when switching provider + silently auto-load live catalog when appropriate
  useEffect(() => {
    setQuery('');
    setOrFilter('all');
    const cached = readCachedModels(cacheKey);
    const needOrPrices = provider === 'openrouter' && Object.keys(knownOpenRouterPrices()).length === 0;
    if (cached.length > 0) {
      onLiveModels(cached);
      if (!needOrPrices) return;
    }
    const canAutoLoad = provider === 'openrouter' || provider === 'local' || provider === 'custom' || hasKey;
    if (!canAutoLoad) return;
    let alive = true;
    setLoading(true);
    void listModels(purpose)
      .then((list) => {
        if (!alive || !list.length) return;
        writeCachedModels(cacheKey, list);
        onLiveModels(list);
        if (provider === 'openrouter') setLivePrices({ ...knownOpenRouterPrices() });
      })
      .catch(() => {
        /* silent background fallback to curated list */
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, hasKey]);

  const refreshLive = async () => {
    onBeforeLoad?.();
    setLoading(true);
    onStatus?.(null);
    try {
      const m = await listModels(purpose);
      writeCachedModels(cacheKey, m);
      onLiveModels(m);
      if (provider === 'openrouter') setLivePrices({ ...knownOpenRouterPrices() });
      onStatus?.({ ok: true, text: `${m.length} aktuelle Modelle von ${info.short} geladen.` });
      setOpen(true);
    } catch (e) {
      onStatus?.({ ok: false, text: (e as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const suggestionMap = useMemo(() => {
    const map = new Map<string, { note: string; tag?: ModelTag }>();
    for (const s of info.suggestions ?? []) map.set(s.id, { note: s.note, tag: s.tag });
    return map;
  }, [info.suggestions]);

  // Combined deduplicated catalog: curated suggestions first, then remaining info.models, then all live API models
  const catalog = useMemo(() => {
    const seen = new Set<string>();
    const out: { id: string; note?: string; tag?: ModelTag; curated: boolean }[] = [];
    const push = (mid: string, curated: boolean) => {
      const clean = mid.trim();
      if (!clean || seen.has(clean)) return;
      seen.add(clean);
      const meta = suggestionMap.get(clean);
      const isFree = isFreeCloudModel(provider, clean);
      out.push({
        id: clean,
        note: meta?.note ?? (isFree ? 'Gratis – Anbieter kann deine Lernmaterialien für KI-Training nutzen' : undefined),
        tag: meta?.tag ?? (isFree ? 'kostenlos' : undefined),
        curated,
      });
    };
    for (const s of info.suggestions ?? []) push(s.id, true);
    for (const m of info.models) push(m, true);
    for (const m of liveModels) push(m, false);
    return out;
  }, [info.suggestions, info.models, liveModels, suggestionMap]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((item) => {
      if (provider === 'openrouter' && orFilter !== 'all') {
        const lid = item.id.toLowerCase();
        if (orFilter === 'recommended' && item.tag !== 'empfohlen' && item.tag !== 'schnell') return false;
        if (orFilter === 'free' && !isFreeCloudModel(provider, item.id)) return false;
        if (orFilter === 'openai' && !lid.startsWith('openai/')) return false;
        if (orFilter === 'anthropic' && !lid.startsWith('anthropic/')) return false;
        if (orFilter === 'google' && !lid.startsWith('google/')) return false;
        if (orFilter === 'deepseek' && !lid.startsWith('deepseek/')) return false;
        if (orFilter === 'mistral' && !lid.startsWith('mistral')) return false;
      }
      if (!q) return true;
      return item.id.toLowerCase().includes(q) || (item.note?.toLowerCase().includes(q) ?? false);
    });
  }, [catalog, provider, orFilter, query]);

  const activeId = value.trim() || info.defaultModel;
  const activeIsFree = isFreeCloudModel(provider, activeId);
  const priceLookup = (mid: string): Price | null => {
    if (provider === 'local' || provider === 'custom') return null;
    return priceFor(mid, { live: provider === 'openrouter' ? livePrices : undefined });
  };
  const priceBadge = (mid: string): { text: string; tone: 'local' | 'free' | 'cheap' | 'mid' | 'pricy'; tip: string } | null => {
    if (provider === 'local') {
      return { text: '0 € · Lokal', tone: 'local', tip: 'Keine API-Kosten – läuft 100 % offline auf deinem Gerät.' };
    }
    if (provider === 'custom') {
      return { text: '0 € · Server', tone: 'local', tip: 'Eigener lokaler Server (z. B. Ollama) – keine Cloud-API-Kosten.' };
    }
    const p = priceLookup(mid);
    if (!p) return null;
    if (p.in <= 0 && p.out <= 0) {
      return { text: '0 $', tone: 'free', tip: '0 $ pro 1 Mio. Tokens (Gratis-Tarif – Daten können fürs Training genutzt werden).' };
    }
    const text = formatModelRate(p);
    const tone = p.out >= 10 || p.in >= 3 ? 'pricy' : p.out <= 1.6 && p.in <= 0.5 ? 'cheap' : 'mid';
    const src = p.source === 'live' ? 'Live-Preis von OpenRouter' : 'Richtwert';
    const tip = `API-Kosten pro 1 Mio. Tokens: ${text} (Eingabe / Ausgabe · ≈ 280 Seiten Text · ${src})`;
    return { text, tone, tip };
  };
  const activeBadge = priceBadge(activeId);

  const pickModel = (mid: string) => {
    onChange(mid);
    setQuery('');
    setOpen(false);
  };

  return (
    <div className="model-picker" ref={wrapRef}>
      <div className="mp-input-wrap">
        <input
          id={id}
          className="input mp-input"
          placeholder={info.defaultModel}
          value={value}
          onFocus={() => {
            setQuery('');
            setOpen(true);
          }}
          onChange={(e) => {
            onChange(e.target.value);
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          autoComplete="off"
          spellCheck={false}
        />
        <button
          type="button"
          className={`mp-caret-btn${open ? ' open' : ''}`}
          aria-expanded={open}
          aria-label="Modell-Liste öffnen"
          title={`${catalog.length} Modelle anzeigen`}
          onClick={() => {
            setQuery('');
            setOpen((v) => !v);
          }}
        >
          <IconChevron size={14} />
        </button>
      </div>

      {activeBadge && !activeIsFree && (
        <div className="mp-active-cost" title={activeBadge.tip}>
          {provider === 'local' ? (
            <span>0 € · Läuft komplett lokal auf deinem Gerät</span>
          ) : provider === 'custom' ? (
            <span>Eigener Server · keine Cloud-API-Kosten</span>
          ) : (
            <span>
              API-Kosten: <b>{activeBadge.text}</b> / 1M Tokens <span className="muted">(Ein-/Ausgabe)</span>
            </span>
          )}
        </div>
      )}

      {activeIsFree && (
        <div className="mp-free-warn" role="note">
          <b>0 $ · Datenschutz-Hinweis (Gratis-Modell):</b> Kostenlose Cloud-Modelle (<code>:free</code>) können deine hochgeladenen Skripte und Eingaben fürs KI-Training verwenden. Für vertrauliche Unterlagen nutze lieber günstige Bezahl-Modelle (z. B. Haiku 5.5, Mistral 5 Nano, Flash, DeepSeek 4.1 Flash) oder <b>Merkora Lokal</b> (100 % offline).
        </div>
      )}

      {/* Searchable full catalog panel – ONLY shown when clicked/focused */}
      {open && (
        <div className="mp-dropdown" role="listbox" aria-label={`Modelle für ${info.short}`}>
          <div className="mp-search-row">
            <IconSearch size={14} />
            <input
              type="search"
              className="mp-search-input"
              placeholder={`Suchen in ${catalog.length} ${info.short}-Modellen …`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {liveModels.length > 0 && <span className="mp-live-pill">{liveModels.length} live</span>}
            <button
              type="button"
              className="icon-btn sm"
              onClick={() => void refreshLive()}
              disabled={loading}
              title={`Aktuelle Modelle von ${info.short} neu laden`}
              aria-label="Aktuelle Modelle neu laden"
            >
              <IconRefresh size={13} />
            </button>
          </div>

          {provider === 'openrouter' && (
            <div className="mp-filters">
              {OR_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`chip sm${orFilter === f.id ? ' on' : ''}`}
                  onClick={() => setOrFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}

          {provider !== 'local' && provider !== 'custom' && (
            <div className="mp-rate-legend">
              <span>API-Preise in US-$ pro 1 Mio. Tokens</span>
              <span>Eingabe / Ausgabe</span>
            </div>
          )}

          <div className="mp-list">
            {filtered.slice(0, 80).map((item) => {
              const on = activeId === item.id;
              const badge = priceBadge(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={on}
                  className={`mp-item${on ? ' on' : ''}`}
                  onClick={() => pickModel(item.id)}
                >
                  <span className="mp-item-main">
                    <code>{item.id}</code>
                    {item.note && <small className="muted">{item.note}</small>}
                  </span>
                  <span className="mp-item-right">
                    {badge && (
                      <span className={`mp-price p-${badge.tone}`} title={badge.tip}>
                        {badge.text}
                      </span>
                    )}
                    {item.tag && <span className={`mp-tag t-${item.tag}`}>{TAG_LABEL[item.tag]}</span>}
                  </span>
                </button>
              );
            })}
            {filtered.length > 80 && (
              <p className="muted small mp-more">
                + {filtered.length - 80} weitere Modelle – tippe oben einen Begriff zum Eingrenzen.
              </p>
            )}
            {filtered.length === 0 && (
              <div className="mp-empty">
                <p className="muted small">Kein Vorschlag passt zu „{query}“.</p>
                {query.trim() && (
                  <button type="button" className="btn outline sm" onClick={() => pickModel(query.trim())}>
                    „{query.trim()}“ direkt übernehmen
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="mp-privacy-foot">
            {provider === 'local' ? (
              <span>🔒 100 % privat: Alle Lernmaterialien bleiben lokal auf deinem Gerät.</span>
            ) : provider === 'openrouter' ? (
              <span>⚠️ Gratis-Modelle (<code>:free</code>) nutzen Daten oft fürs KI-Training. Günstige Bezahl-Modelle (Haiku 5.5, Mistral 5 Nano, DeepSeek 4.1 Flash, Gemini Flash) schützen deine Unterlagen besser.</span>
            ) : provider === 'gemini' ? (
              <span>🔒 Bezahlte API-Tarife nutzen Eingaben nicht fürs Training (im kostenlosen AI-Studio-Kontingent kann Google Daten auswerten).</span>
            ) : (
              <span>🔒 Bezahlte API-Anfragen werden vom Anbieter in der Regel nicht für KI-Training verwendet.</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
