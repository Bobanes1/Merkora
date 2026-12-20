import { useSyncExternalStore } from 'react';
import { PROVIDERS } from './ai';
import { getState, setApiKey, setSettings, subscribe as subscribeStore, type Provider, type ReasoningEffort } from './store';

export type AiPreset = {
  id: string;
  name: string;
  provider: Provider;
  model: string;
  baseUrl?: string;
  reasoningEffort?: ReasoningEffort;
  claudeBatch?: boolean;
  /** Stored ONLY on this device (respecting privacy.keepKey). Never synced or exported. */
  apiKey?: string;
  updatedAt: number;
};

export type AiPresetDraft = {
  name?: string;
  provider: Provider;
  model: string;
  baseUrl?: string;
  reasoningEffort?: ReasoningEffort;
  claudeBatch?: boolean;
  apiKey?: string;
};

export type AiConfigSnapshot = {
  provider: Provider;
  model: string;
  baseUrl?: string;
  reasoningEffort?: ReasoningEffort;
  claudeBatch?: boolean;
  apiKey?: string;
};

type PresetMeta = Omit<AiPreset, 'apiKey'>;

const META_KEY = 'merkora.aiPresets.v1';
const KEYS_KEY = 'merkora.aiPresetKeys.v1';
const LAST_ACTIVE_KEY = 'merkora.aiPresetActive.v1';

const VALID_PROVIDERS = new Set<Provider>(['openai', 'anthropic', 'gemini', 'openrouter', 'custom', 'local']);
const VALID_EFFORTS = new Set<ReasoningEffort>(['auto', 'low', 'medium', 'high']);

const listeners = new Set<() => void>();

function safeStorage(kind: 'local' | 'session'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function safeGet(store: Storage | null, key: string): string | null {
  if (!store) return null;
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(store: Storage | null, key: string, value: string | null) {
  if (!store) return;
  try {
    if (value == null) store.removeItem(key);
    else store.setItem(key, value);
  } catch {
    /* ignore storage quota or private mode errors */
  }
}

function keepKeysOnDevice(): boolean {
  try {
    return Boolean(getState().privacy.keepKey);
  } catch {
    return true;
  }
}

function newId(): string {
  return `aip_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function normBaseUrl(u?: string): string {
  return (u ?? '').trim().replace(/\/+$/, '');
}

function normEffort(e?: ReasoningEffort): ReasoningEffort {
  return e && VALID_EFFORTS.has(e) ? e : 'auto';
}

function effectiveModel(provider: Provider, model?: string): string {
  const m = (model ?? '').trim();
  if (m) return m;
  return PROVIDERS[provider]?.defaultModel ?? '';
}

function readMetaRaw(): PresetMeta[] {
  const raw = safeGet(safeStorage('local'), META_KEY) ?? safeGet(safeStorage('session'), META_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: PresetMeta[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : '';
      const name = typeof item.name === 'string' && item.name.trim() ? item.name.trim() : '';
      const provider = VALID_PROVIDERS.has(item.provider) ? (item.provider as Provider) : null;
      if (!id || !name || !provider) continue;
      out.push({
        id,
        name,
        provider,
        model: typeof item.model === 'string' ? item.model.trim() : '',
        baseUrl: typeof item.baseUrl === 'string' && item.baseUrl.trim() ? item.baseUrl.trim() : undefined,
        reasoningEffort: normEffort(item.reasoningEffort),
        claudeBatch: provider === 'anthropic' ? Boolean(item.claudeBatch) : undefined,
        updatedAt: typeof item.updatedAt === 'number' && Number.isFinite(item.updatedAt) ? item.updatedAt : Date.now(),
      });
    }
    return out;
  } catch {
    return [];
  }
}

function readKeysMap(): Record<string, string> {
  const raw = safeGet(safeStorage('local'), KEYS_KEY) ?? safeGet(safeStorage('session'), KEYS_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof k === 'string' && typeof v === 'string' && v.trim()) out[k] = v.trim();
    }
    return out;
  } catch {
    return {};
  }
}

function hydratePresets(): AiPreset[] {
  const meta = readMetaRaw();
  const keys = readKeysMap();
  return meta.map((m) => ({
    ...m,
    apiKey: m.provider === 'local' ? undefined : keys[m.id] || undefined,
  }));
}

let cache: AiPreset[] = hydratePresets();
let lastActiveId: string | null = safeGet(safeStorage('local'), LAST_ACTIVE_KEY) || null;
let lastKeepKey: boolean | null = null;

function persistAll(next: AiPreset[], keepKey = keepKeysOnDevice()) {
  const meta: PresetMeta[] = next.map(({ apiKey: _unused, ...rest }) => rest);
  const keys: Record<string, string> = {};
  for (const p of next) {
    if (p.provider !== 'local' && p.apiKey?.trim()) keys[p.id] = p.apiKey.trim();
  }
  const hasKeys = Object.keys(keys).length > 0;
  const local = safeStorage('local');
  const session = safeStorage('session');

  safeSet(local, META_KEY, meta.length ? JSON.stringify(meta) : null);
  safeSet(session, META_KEY, null);

  if (keepKey) {
    safeSet(local, KEYS_KEY, hasKeys ? JSON.stringify(keys) : null);
    safeSet(session, KEYS_KEY, null);
  } else {
    safeSet(session, KEYS_KEY, hasKeys ? JSON.stringify(keys) : null);
    safeSet(local, KEYS_KEY, null);
  }
}

function emit() {
  listeners.forEach((fn) => fn());
}

/** Keeps preset key persistence aligned when the user toggles "KI-Verbindung auf diesem Gerät merken". */
export function syncPresetKeyStorage(keepKey = keepKeysOnDevice()) {
  if (lastKeepKey === keepKey) return;
  lastKeepKey = keepKey;
  persistAll(cache, keepKey);
}

if (typeof window !== 'undefined') {
  lastKeepKey = keepKeysOnDevice();
  subscribeStore(() => {
    const keep = keepKeysOnDevice();
    if (keep !== lastKeepKey) {
      lastKeepKey = keep;
      persistAll(cache, keep);
    }
  });
}

export function subscribeAiPresets(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getAiPresets(): readonly AiPreset[] {
  return cache;
}

export function useAiPresets(): readonly AiPreset[] {
  return useSyncExternalStore(subscribeAiPresets, getAiPresets, getAiPresets);
}

export function getLastActivePresetId(): string | null {
  return lastActiveId;
}

export function setLastActivePresetId(id: string | null) {
  lastActiveId = id;
  safeSet(safeStorage('local'), LAST_ACTIVE_KEY, id);
  emit();
}

/** Suggests a clean, unique default name for a preset based on provider and model. */
export function suggestPresetName(draft: { provider: Provider; model?: string }, existingNames: string[] = []): string {
  const short = PROVIDERS[draft.provider]?.short ?? draft.provider;
  const rawModel = (draft.model ?? '').trim() || PROVIDERS[draft.provider]?.defaultModel || '';
  const compactModel = rawModel.includes('/') ? rawModel.split('/').pop() ?? rawModel : rawModel;
  const base = compactModel ? `${short} · ${compactModel}` : short;
  const taken = new Set(existingNames.map((n) => n.trim().toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  for (let i = 2; i < 100; i++) {
    const candidate = `${base} (${i})`;
    if (!taken.has(candidate.toLowerCase())) return candidate;
  }
  return `${base} (${Date.now().toString(36).slice(-3)})`;
}

/** Saves a new AI preset locally and marks it as active. */
export function saveAiPreset(draft: AiPresetDraft): AiPreset {
  const name = draft.name?.trim() || suggestPresetName(draft, cache.map((p) => p.name));
  const preset: AiPreset = {
    id: newId(),
    name,
    provider: draft.provider,
    model: (draft.model ?? '').trim(),
    baseUrl: normBaseUrl(draft.baseUrl) || undefined,
    reasoningEffort: normEffort(draft.reasoningEffort),
    claudeBatch: draft.provider === 'anthropic' ? Boolean(draft.claudeBatch) : undefined,
    apiKey: draft.provider === 'local' ? undefined : (draft.apiKey ?? '').trim() || undefined,
    updatedAt: Date.now(),
  };
  cache = [...cache, preset];
  lastActiveId = preset.id;
  persistAll(cache);
  safeSet(safeStorage('local'), LAST_ACTIVE_KEY, lastActiveId);
  emit();
  return preset;
}

/** Updates an existing preset (e.g. rename or overwrite with edited settings/key). */
export function updateAiPreset(id: string, patch: Partial<AiPresetDraft>): AiPreset | null {
  const idx = cache.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  const cur = cache[idx];
  const nextProvider = patch.provider ?? cur.provider;
  const next: AiPreset = {
    ...cur,
    name: patch.name !== undefined ? patch.name.trim() || cur.name : cur.name,
    provider: nextProvider,
    model: patch.model !== undefined ? patch.model.trim() : cur.model,
    baseUrl: patch.baseUrl !== undefined ? normBaseUrl(patch.baseUrl) || undefined : cur.baseUrl,
    reasoningEffort: patch.reasoningEffort !== undefined ? normEffort(patch.reasoningEffort) : cur.reasoningEffort,
    claudeBatch:
      nextProvider === 'anthropic'
        ? patch.claudeBatch !== undefined
          ? Boolean(patch.claudeBatch)
          : Boolean(cur.claudeBatch)
        : undefined,
    apiKey:
      nextProvider === 'local'
        ? undefined
        : patch.apiKey !== undefined
          ? patch.apiKey.trim() || undefined
          : cur.apiKey,
    updatedAt: Date.now(),
  };
  cache = cache.map((p, i) => (i === idx ? next : p));
  persistAll(cache);
  emit();
  return next;
}

/** Deletes a saved preset and its stored local API key. */
export function deleteAiPreset(id: string): boolean {
  const next = cache.filter((p) => p.id !== id);
  if (next.length === cache.length) return false;
  cache = next;
  if (lastActiveId === id) {
    lastActiveId = null;
    safeSet(safeStorage('local'), LAST_ACTIVE_KEY, null);
  }
  persistAll(cache);
  emit();
  return true;
}

/** Checks whether a preset matches the given active AI settings & key. */
export function presetMatchesConfig(preset: AiPreset, current: AiConfigSnapshot): boolean {
  if (preset.provider !== current.provider) return false;
  if (effectiveModel(preset.provider, preset.model) !== effectiveModel(current.provider, current.model)) return false;
  if (preset.provider === 'custom' || preset.provider === 'openrouter') {
    if (normBaseUrl(preset.baseUrl) !== normBaseUrl(current.baseUrl)) return false;
  }
  if (preset.provider !== 'local') {
    if (normEffort(preset.reasoningEffort) !== normEffort(current.reasoningEffort)) return false;
    if ((preset.apiKey ?? '').trim() !== (current.apiKey ?? '').trim()) return false;
  }
  if (preset.provider === 'anthropic' && Boolean(preset.claudeBatch) !== Boolean(current.claudeBatch)) return false;
  return true;
}

/** Finds the saved preset matching the current config (preferring the last-selected preset on ties). */
export function findMatchingPreset(
  presets: readonly AiPreset[],
  current: AiConfigSnapshot,
  preferredId: string | null = lastActiveId,
): AiPreset | null {
  if (preferredId) {
    const pref = presets.find((p) => p.id === preferredId);
    if (pref && presetMatchesConfig(pref, current)) return pref;
  }
  return presets.find((p) => presetMatchesConfig(p, current)) ?? null;
}

/** Applies a saved preset immediately to Merkora's active AI settings and API key. */
export function applyAiPreset(preset: AiPreset) {
  setSettings({
    provider: preset.provider,
    model: preset.model,
    baseUrl: preset.baseUrl ?? '',
    reasoningEffort: normEffort(preset.reasoningEffort),
    ...(preset.provider === 'anthropic' ? { claudeBatch: Boolean(preset.claudeBatch) } : {}),
  });
  setApiKey(preset.provider === 'local' ? '' : (preset.apiKey ?? ''));
  setLastActivePresetId(preset.id);
}

/** Short masked preview of an API key (never reveals the secret). */
export function maskApiKey(key?: string): string {
  const k = (key ?? '').trim();
  if (!k) return '';
  if (k.length <= 8) return '••••';
  return `${k.slice(0, 4)}…${k.slice(-4)}`;
}

/** Compact one-line summary for preset cards and quick-switcher rows. */
export function presetSubtitle(preset: AiPreset): string {
  const short = PROVIDERS[preset.provider]?.short ?? preset.provider;
  const model = effectiveModel(preset.provider, preset.model);
  const compactModel = model.includes('/') ? model.split('/').pop() ?? model : model;
  return compactModel ? `${short} · ${compactModel}` : short;
}

/** Test-only helper to reset in-memory preset state cleanly. */
export function _resetAiPresetsForTest() {
  cache = [];
  lastActiveId = null;
  lastKeepKey = null;
  persistAll([], true);
  safeSet(safeStorage('local'), LAST_ACTIVE_KEY, null);
  emit();
}
