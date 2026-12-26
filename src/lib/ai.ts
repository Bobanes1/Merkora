import { FORMULA_RULE, LANG_RULE, TERM_RULE, type Prompt as BasePrompt } from './aiRules';
import { localAiEnsureReady, localAiStatus, netFetch, toBase64 } from './desktop';
export { FORMULA_RULE, LANG_RULE, TERM_RULE };
export type Prompt = BasePrompt & { onPartial?: (acc: string) => void };
import { recordAiUsage } from './aiUsage';
import { aiCacheGet, aiCacheKey, aiCacheSet, aiCacheStats, clearAiCache } from './aiCache';
import { guardCloudPayload } from './piiGuard';
export { aiCacheStats, clearAiCache };
import { SLIDE_IMAGE_RULE } from './slideImages';
import { cardBackText, sideText } from './content';
import { sampleCards, spreadClip } from './sample';
import { chunkLimitFor, splitMaterial } from './chunks';
import { DIAGRAM_KINDS, DIAGRAM_RULE, parseDiagram, type Diagram } from './diagram';
import { ICON_NAMES } from './diagramIcons';
import { EMPHASIS_RULE } from './emphasis';
import { FIGURE_RULE } from './slides';
import { getState, setSettings, type Card, type ChatMsg, type Provider, type ReasoningEffort } from './store';
import { SECOND_MODEL } from '../config';
import { autoCardInstruction, CARD_MATERIAL_LIMIT, type CardDensity } from './cardCount';
import { repairJsonInfo } from './jsonRepair';
import { buildLearnerProfilePrompt } from './learnerProfile';
import { langRuleFor } from './i18n';

export type ModelTag = 'empfohlen' | 'schnell' | 'stark' | 'kostenlos' | 'code';
export type ModelSuggestion = { id: string; note: string; tag?: ModelTag };

/** True when a cloud model uses a free-tier endpoint that typically logs/trains on user inputs. */
export function isFreeCloudModel(provider: Provider, model: string): boolean {
  if (provider === 'local' || provider === 'custom') return false;
  const m = model.trim().toLowerCase();
  return m.endsWith(':free') || m === 'openrouter/free';
}

export const PROVIDERS: Record<
  Provider,
  {
    label: string;
    short: string;
    defaultModel: string;
    models: string[];
    suggestions?: ModelSuggestion[];
    keyUrl: string;
    keyHint: string;
    baseUrl: string;
    steps: string[];
  }
> = {
  openai: {
    label: 'OpenAI (ChatGPT)',
    short: 'OpenAI',
    defaultModel: 'gpt-6-luna',
    models: [
      'gpt-6-luna',
      'gpt-4.1-mini',
      'gpt-4.1-nano',
      'gpt-4o-mini',
      'gpt-6.1-terra',
      'gpt-6.1-sol',
      'gpt-6.2-sol',
      'gpt-6.3-astra',
      'gpt-5.4',
      'gpt-5.3-codex',
      'gpt-4.1',
      'gpt-4o',
    ],
    suggestions: [
      { id: 'gpt-6-luna', note: 'Schnell & sehr günstig', tag: 'empfohlen' },
      { id: 'gpt-4.1-mini', note: 'Günstig · 1M Kontext', tag: 'empfohlen' },
      { id: 'gpt-4.1-nano', note: 'Ultraschnell & extrem sparsam', tag: 'schnell' },
      { id: 'gpt-4o-mini', note: 'Bewährt & günstig', tag: 'schnell' },
      { id: 'gpt-6.1-terra', note: 'Ausgewogen (mittelpreisig)' },
      { id: 'gpt-5.3-codex', note: 'Code-Spezialist (teurer)', tag: 'code' },
    ],
    keyUrl: 'https://platform.openai.com/api-keys',
    keyHint: 'beginnt mit sk-',
    baseUrl: 'https://api.openai.com/v1',
    steps: [
      'Melde dich auf platform.openai.com an.',
      'Öffne „API keys“ und klicke auf „Create new secret key“.',
      'Kopiere den Key (beginnt mit „sk-“) und füge ihn hier ein.',
      'Unter „Billing“ brauchst du etwas Guthaben.',
    ],
  },
  anthropic: {
    label: 'Anthropic (Claude)',
    short: 'Claude',
    defaultModel: 'claude-haiku-5-5',
    models: [
      'claude-haiku-5-5',
      'claude-haiku-4-5',
      'claude-sonnet-5-5',
      'claude-sonnet-4-6',
      'claude-sonnet-4-5',
      'claude-opus-5-5',
      'claude-opus-4-6',
      'claude-fable-5-2',
    ],
    suggestions: [
      { id: 'claude-haiku-5-5', note: 'Ultraschnell, schlau & extrem günstig', tag: 'empfohlen' },
      { id: 'claude-haiku-4-5', note: 'Bewährt & günstig', tag: 'schnell' },
      { id: 'claude-sonnet-5-5', note: 'Hohe Qualität (deutlich teurer)' },
      { id: 'claude-opus-5-5', note: 'Flaggschiff (sehr teuer)' },
    ],
    keyUrl: 'https://console.anthropic.com/settings/keys',
    keyHint: 'beginnt mit sk-ant-',
    baseUrl: 'https://api.anthropic.com/v1',
    steps: [
      'Melde dich in der Anthropic Console an.',
      'Öffne „API Keys“ und klicke auf „Create Key“.',
      'Kopiere den Key (beginnt mit „sk-ant-“) und füge ihn hier ein.',
      'Unter „Billing“ brauchst du etwas Guthaben.',
    ],
  },
  gemini: {
    label: 'Google Gemini',
    short: 'Gemini',
    defaultModel: 'gemini-3.8-flash',
    models: [
      'gemini-3.8-flash',
      'gemini-3.5-flash-lite',
      'gemini-3.6-flash',
      'gemini-3.5-flash',
      'gemini-3.1-flash-lite',
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-3-flash-preview',
      'gemini-3.1-pro-preview',
      'gemini-2.5-pro',
      'gemini-2.0-flash',
    ],
    suggestions: [
      { id: 'gemini-3.8-flash', note: 'Sehr schnell, stark & günstig', tag: 'empfohlen' },
      { id: 'gemini-3.5-flash-lite', note: 'Ultraschnell & extrem sparsam', tag: 'empfohlen' },
      { id: 'gemini-3.6-flash', note: 'Schnell & günstig', tag: 'schnell' },
      { id: 'gemini-2.5-flash', note: 'Bewährt & stabil', tag: 'schnell' },
      { id: 'gemini-2.5-flash-lite', note: 'Bewährt & sehr günstig', tag: 'schnell' },
      { id: 'gemini-2.5-pro', note: 'Tiefe Analyse (teurer)' },
    ],
    keyUrl: 'https://aistudio.google.com/app/apikey',
    keyHint: 'beginnt mit AIza',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    steps: [
      'Öffne Google AI Studio und melde dich mit deinem Google-Konto an.',
      'Klicke auf „Get API key“ und dann „Create API key“.',
      'Kopiere den Key (beginnt mit „AIza“) und füge ihn hier ein.',
    ],
  },
  openrouter: {
    label: 'OpenRouter (viele Modelle)',
    short: 'OpenRouter',
    defaultModel: 'deepseek/deepseek-v4.1-flash',
    models: [
      'anthropic/claude-haiku-5.5',
      'mistralai/mistral-5-nano',
      'deepseek/deepseek-v4.1-flash',
      'google/gemini-3.8-flash',
      'google/gemini-3.5-flash-lite',
      'openai/gpt-6-luna',
      'google/gemini-3-flash',
      'google/gemini-2.5-flash',
      'google/gemini-2.5-flash-lite',
      'openai/gpt-4.1-mini',
      'openai/gpt-4o-mini',
      'deepseek/deepseek-v4-flash',
      'meta-llama/llama-4-scout',
      'meta-llama/llama-3.3-70b-instruct',
      'openrouter/free',
      'z-ai/glm-5.3:free',
      'google/gemma-4-31b-it:free',
      'google/gemma-4-26b-a4b-it:free',
      'nvidia/nemotron-3.5-super-vl:free',
      'meta/muse-ember-1.1:free',
      'anthropic/claude-sonnet-5.5',
      'anthropic/claude-opus-5.5',
      'openai/gpt-6.1-sol',
      'openai/gpt-6.3-astra',
      'google/gemini-2.5-pro',
      'qwen/qwen-3.7-max',
      'mistralai/mistral-large',
      'x-ai/grok-4',
    ],
    suggestions: [
      { id: 'anthropic/claude-haiku-5.5', note: 'Ultraschnell, stark & sehr günstig', tag: 'empfohlen' },
      { id: 'mistralai/mistral-5-nano', note: 'EU-Anbieter · extrem sparsam & flink', tag: 'empfohlen' },
      { id: 'deepseek/deepseek-v4.1-flash', note: 'Extrem günstig & schnell', tag: 'empfohlen' },
      { id: 'google/gemini-3.8-flash', note: 'Sehr schnell & gutes Preis-Leistungs-Verhältnis', tag: 'empfohlen' },
      { id: 'openai/gpt-6-luna', note: 'OpenAI · sehr günstig & schnell', tag: 'empfohlen' },
      { id: 'google/gemini-3.5-flash-lite', note: 'Minimaler Preis für viele Karten', tag: 'schnell' },
      { id: 'google/gemini-2.5-flash', note: 'Bewährt & günstig', tag: 'schnell' },
      { id: 'meta-llama/llama-4-scout', note: 'Schnell & günstig (Open-Weight)', tag: 'schnell' },
      { id: 'openrouter/free', note: 'Gratis – Anbieter können Eingaben fürs Training nutzen', tag: 'kostenlos' },
      { id: 'z-ai/glm-5.3:free', note: 'Gratis (1M Kontext) – Daten können fürs Training genutzt werden', tag: 'kostenlos' },
      { id: 'google/gemma-4-31b-it:free', note: 'Gratis (Gemma 4 31B) – Daten können fürs Training genutzt werden', tag: 'kostenlos' },
      { id: 'nvidia/nemotron-3.5-super-vl:free', note: 'Gratis (Vision) – Daten können fürs Training genutzt werden', tag: 'kostenlos' },
    ],
    keyUrl: 'https://openrouter.ai/keys',
    keyHint: 'beginnt mit sk-or-',
    baseUrl: 'https://openrouter.ai/api/v1',
    steps: [
      'Melde dich auf openrouter.ai an.',
      'Öffne „Keys“ und klicke auf „Create Key“.',
      'Kopiere den Key (beginnt mit „sk-or-“) und füge ihn hier ein.',
    ],
  },
  custom: {
    label: 'Eigener Server (OpenAI-kompatibel)',
    short: 'Eigener Server',
    defaultModel: 'qwen3.5:4b',
    models: ['qwen3.5:4b', 'qwen3.5:9b', 'gemma4:12b', 'gemma4:26b', 'llama3.3', 'llama3.1', 'mistral', 'deepseek-r1:8b'],
    suggestions: [
      { id: 'qwen3.5:4b', note: 'Ollama · Schnell & sparsam', tag: 'empfohlen' },
      { id: 'qwen3.5:9b', note: 'Ollama · Starkes Allround-Modell', tag: 'schnell' },
      { id: 'gemma4:12b', note: 'Ollama · Gemma 4 12B', tag: 'stark' },
      { id: 'gemma4:26b', note: 'Ollama · Gemma 4 26B MoE', tag: 'stark' },
      { id: 'llama3.3', note: 'Ollama · Llama 3.3' },
      { id: 'deepseek-r1:8b', note: 'Ollama · Reasoning', tag: 'code' },
    ],
    keyUrl: 'https://ollama.com/download',
    keyHint: 'bei lokalen Servern oft beliebig',
    baseUrl: 'http://localhost:11434/v1',
    steps: [
      'Starte einen lokalen KI-Server (z. B. Ollama oder LM Studio).',
      'Trage in den Einstellungen die Server-Adresse ein.',
      'Ein Zugangsschlüssel ist bei lokalen Servern meist nicht nötig.',
    ],
  },
  local: {
    label: 'Merkora Lokal (Offline & 0 €)',
    short: 'Lokal',
    defaultModel: 'qwen3.5-4b-q4',
    models: ['qwen3.5-2b-q4', 'qwen3.5-4b-q4', 'ministral-3-8b-q4', 'gemma-4-12b-q4', 'gemma-4-26b-a4b-q4', 'qwen3.8-27b-q4'],
    suggestions: [
      { id: 'qwen3.5-2b-q4', note: 'Sehr kompakt · für ältere PCs', tag: 'schnell' },
      { id: 'qwen3.5-4b-q4', note: 'Ausgewogener Standard', tag: 'empfohlen' },
      { id: 'ministral-3-8b-q4', note: 'Stark auf 8–16 GB RAM', tag: 'schnell' },
      { id: 'gemma-4-12b-q4', note: 'Hohe Qualität (ab 16 GB)', tag: 'stark' },
      { id: 'gemma-4-26b-a4b-q4', note: 'Schnelles MoE-Modell', tag: 'stark' },
      { id: 'qwen3.8-27b-q4', note: 'Maximale lokale Qualität', tag: 'stark' },
    ],
    keyUrl: '',
    keyHint: 'kein Zugangsschlüssel nötig (läuft lokal auf deinem Gerät)',
    baseUrl: 'http://127.0.0.1',
    steps: [
      'Lade direkt unten unter „Merkora Lokale KI“ mit 1 Klick ein Modell herunter (Desktop-App).',
      'Merkora startet die KI-Engine nur dann im Hintergrund, wenn du wirklich etwas generierst.',
      'Danach lernst du 100 % offline, privat und komplett kostenlos.',
    ],
  },
};

export class AiError extends Error {}

/**
 * What a request is for: "gen" = creating content (cards, summaries, quiz, graphics),
 * "chat" = talking with the learner (tutor chat, explanations, grading typed answers).
 * The chat can use its own provider/model (Einstellungen › KI für den Chat).
 */
export type Purpose = 'gen' | 'chat';

type Snap = ReturnType<typeof getState>;

/** Provider, model, address and key used for a purpose (before falling back to the free model). */
function rawConfig(purpose: Purpose, s: Snap = getState()) {
  const st = s.data.settings;
  if (purpose === 'chat' && SECOND_MODEL && st.chatSeparate) {
    const p = st.chatProvider;
    const info = PROVIDERS[p];
    // Same provider as for generating: the main key can be reused.
    const key = s.chatKey || (p === st.provider ? s.apiKey : '');
    return { provider: p, info, key, model: st.chatModel.trim() || info.defaultModel, baseUrl: (st.chatBaseUrl.trim() || info.baseUrl).replace(/\/+$/, '') };
  }
  const p = st.provider;
  const info = PROVIDERS[p];
  return { provider: p, info, key: s.apiKey, model: st.model.trim() || info.defaultModel, baseUrl: (st.baseUrl.trim() || info.baseUrl).replace(/\/+$/, '') };
}

export function aiConfig(purpose: Purpose = 'gen') {
  return rawConfig(purpose, getState());
}

/** Whether AI features can be used right now: an own API key (or a local server) is required. */
export const aiReady = (s: Snap = getState(), purpose: Purpose = 'gen') => {
  const c = rawConfig(purpose, s);
  return !!c.key || c.provider === 'custom' || c.provider === 'local';
};
export const hasKey = (purpose: Purpose = 'gen') => aiReady(getState(), purpose);
type Opts = {
  system?: string;
  maxTokens?: number;
  json?: boolean;
  temperature?: number;
  signal?: AbortSignal;
  purpose?: Purpose;
  onStatus?: (msg: string) => void;
  /** Optional progressive streaming callback receiving accumulated reply text (~250–300 ms throttled). */
  onPartial?: (acc: string) => void;
  timeoutMs?: number;
  skipProfile?: boolean;
  /** True for low-priority background preloads so they do not interrupt themselves via interactive listeners. */
  background?: boolean;
  /** Internal retry hint: disable/lower hidden reasoning when an attempt returned empty text. */
  effortOverride?: ReasoningEffort | 'none';
  /** Internal retry hint: bypass SSE streaming if a streamed attempt yielded empty content. */
  noStream?: boolean;
  /** Internal flag: skip PII guard when payload was already checked by caller (e.g. streamSystemChat fallback). */
  skipPiiGuard?: boolean;
};

const interactiveAiListeners = new Set<() => void>();

/** Registers a listener fired whenever an interactive (non-background) AI request starts (used to abort local background preloads). */
export function onInteractiveAiStart(fn: () => void): () => void {
  interactiveAiListeners.add(fn);
  return () => interactiveAiListeners.delete(fn);
}

function notifyInteractiveAiStart() {
  interactiveAiListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* ignore listener errors */
    }
  });
}

/** Calibrated default sampling temperature: 0.3 for structured JSON (sets/verify), 0.65 for freeform explanations/chat. Pure – tested. */
export function calibratedTemperature(opts: { json?: boolean; temperature?: number }): number {
  if (typeof opts.temperature === 'number' && Number.isFinite(opts.temperature)) {
    return Math.max(0, Math.min(2, opts.temperature));
  }
  return opts.json ? 0.3 : 0.65;
}

/** Appends learner profile preferences & active UI default language to system prompts once centrally. */
function enrichSystemPrompt(system: string | undefined, skipProfile = false): string | undefined {
  if (skipProfile) return system;
  const st = getState().data.settings;
  const uiLang = st.uiLang ?? 'de';
  let base = system;
  if (base && uiLang !== 'de' && base.includes('(falls unklar: Deutsch)')) {
    const langWord = uiLang === 'en' ? 'Englisch' : 'Französisch';
    base = base.replace(/\(falls unklar:\s*Deutsch\)/g, `(falls unklar: ${langWord})`);
  }
  const profile = buildLearnerProfilePrompt(st);
  if (!profile) return base;
  return base ? `${base}\n\n[LERNPROFIL]\n${profile}` : profile;
}

function friendlyNetworkError(err: unknown): string {
  const raw = String((err as Error)?.message ?? err ?? '');
  if (/11434|localhost|127\.0\.0\.1|ECONNREFUSED|CONNECTION_REFUSED/i.test(raw)) {
    return 'Der lokale KI-Server antwortet gerade nicht. Prüfe, ob er gestartet ist, oder wechsle in den Einstellungen zu „Merkora Lokal“.';
  }
  return 'Keine Verbindung zum KI-Anbieter. Bitte prüfe deine Internetverbindung und die Einstellungen.';
}

function failBody(status: number, statusText: string, raw: string): never {
  let msg = `${status} ${statusText}`;
  try {
    const j = JSON.parse(raw);
    msg = j?.error?.message || j?.error?.type || j?.message || msg;
  } catch {
    if (raw.trim() && raw.trim().length < 240) msg = `${msg} (${raw.trim()})`;
  }
  if (status === 401 || status === 403 || /invalid[_ ]?api[_ ]?key|unauthorized|authentication|incorrect api key/i.test(msg)) {
    throw new AiError('Die KI-Verbindung wurde abgelehnt. Bitte prüfe deinen Zugangsschlüssel in den Einstellungen.');
  }
  if (status === 429 || /rate[_ ]?limit|too many requests|insufficient[_ ]?quota|quota exceeded|billing/i.test(msg)) {
    throw new AiError('Gerade sind zu viele Anfragen aktiv oder dein Guthaben beim KI-Anbieter ist aufgebraucht. Versuch es in einem Moment noch einmal.');
  }
  // Keep model image-rejection hints intact so `imagesRejected()` can retry with text-only automatically
  if (/image|vision|multimodal|modalit/i.test(msg)) {
    throw new AiError(msg);
  }
  if (status === 404) {
    throw new AiError('Das gewählte KI-Modell wurde beim Anbieter nicht gefunden. Bitte wähle in den Einstellungen ein anderes Modell.');
  }
  if (status === 408) {
    throw new AiError('Die Antwort der KI hat zu lange gedauert. Bitte versuche es noch einmal.');
  }
  if (status >= 500 || /overloaded|service unavailable|bad gateway|internal server error/i.test(msg)) {
    throw new AiError('Der KI-Anbieter ist gerade kurz überlastet. Bitte versuche es in einigen Sekunden noch einmal.');
  }
  if (/^\d{3}\b|bad request|unprocessable/i.test(msg)) {
    throw new AiError('Die KI konnte diese Anfrage leider nicht verarbeiten. Bitte versuche es noch einmal oder kürze das Material etwas.');
  }
  throw new AiError(msg);
}

async function fail(res: Response): Promise<never> {
  failBody(res.status, res.statusText, await res.text().catch(() => ''));
}

/**
 * Sends a conversation and returns the reply text. Empty or garbled replies (some models return only their
 * hidden "thinking" or word salad when overloaded) are retried once before a clear error is shown.
 */
export async function complete(messages: ChatMsg[], opts: Opts = {}): Promise<string> {
  return (await completeInfo(messages, opts)).text;
}

async function applyPiiGuard(
  purpose: Purpose,
  cfg: ReturnType<typeof aiConfig>,
  system: string | undefined,
  messages: ChatMsg[],
  skipPrompt = false,
): Promise<{ cfg: ReturnType<typeof aiConfig>; system: string | undefined; messages: ChatMsg[]; switchedLocal: boolean }> {
  const res = await guardCloudPayload({
    purpose,
    provider: cfg.provider,
    model: cfg.model,
    baseUrl: cfg.baseUrl,
    system,
    messages,
    skipPrompt,
  });
  if (res.action === 'cancel') {
    throw new DOMException('Anfrage durch Datenschutz-Schleuse abgebrochen.', 'AbortError');
  }
  if (res.action === 'switch-local') {
    const st = getState().data.settings;
    if (purpose === 'chat' && SECOND_MODEL && st.chatSeparate) {
      setSettings({ chatProvider: 'local', chatModel: '', chatBaseUrl: '' });
    } else {
      setSettings({ provider: 'local', model: '', baseUrl: '' });
    }
    return { cfg: aiConfig(purpose), system: res.system, messages: res.messages, switchedLocal: true };
  }
  return { cfg, system: res.system, messages: res.messages, switchedLocal: false };
}

/** Like complete, and tells whether the answer stopped at the length limit (`cut`). */
export async function completeInfo(messages: ChatMsg[], opts: Opts = {}): Promise<{ text: string; cut: boolean }> {
  let room = opts.maxTokens;
  const purpose = opts.purpose ?? 'gen';
  const st = getState().data.settings;
  let system = enrichSystemPrompt(opts.system, opts.skipProfile);
  let activeMessages = messages;
  let cfg = aiConfig(purpose);
  if (!opts.skipPiiGuard) {
    const guarded = await applyPiiGuard(purpose, cfg, system, activeMessages, Boolean(opts.background));
    cfg = guarded.cfg;
    system = guarded.system;
    activeMessages = guarded.messages;
  }
  let effortOverride = opts.effortOverride;
  let noStream = opts.noStream;
  for (let attempt = 0; attempt < 2; attempt++) {
    const r = await completeOnce(activeMessages, {
      ...opts,
      system,
      ...(room ? { maxTokens: room } : {}),
      ...(effortOverride ? { effortOverride } : {}),
      ...(noStream ? { noStream } : {}),
    });
    if (opts.signal?.aborted) throw new DOMException('Abgebrochen', 'AbortError');
    const text = cleanReply(r.text);
    if (text && !looksBroken(text, activeMessages, system)) {
      const inChars = (system?.length ?? 0) + activeMessages.reduce((a, m) => a + m.content.length, 0);
      recordAiUsage({
        purpose,
        provider: cfg.provider,
        model: cfg.model,
        inTokens: Math.ceil(inChars / 3.8),
        outTokens: Math.ceil(text.length / 3.8),
        priceIn: st.priceIn,
        priceOut: st.priceOut,
      });
      return { text, cut: r.cut };
    }
    if (opts.signal?.aborted) throw new DOMException('Abgebrochen', 'AbortError');
    if (attempt === 0) {
      opts.onStatus?.('Antwort war unvollständig – neuer Versuch (2/2) …');
      // Empty reply on attempt 1: disable/lower hidden reasoning and fall back to non-streamed JSON so compact/thinking models answer directly.
      if (!text) {
        effortOverride = 'none';
        noStream = true;
        if (r.cut && room) room = Math.min(64000, Math.round(room * 1.5));
      }
      await new Promise((r) => setTimeout(r, 600));
    }
  }
  throw new AiError('Die KI hat keine brauchbare Antwort geliefert. Bitte versuch es nochmal – oder wähle in den Einstellungen ein anderes Modell.');
}

/** Share of letters in Latin script (German, English, French …). */
const latinShare = (t: string) => {
  const letters = t.match(/\p{L}/gu)?.length ?? 0;
  return letters ? (t.match(/\p{Script=Latin}/gu)?.length ?? 0) / letters : 1;
};
/**
 * Detects word salad (seen with overloaded free models: random words in many alphabets).
 * Only when the material itself is in Latin script, so e.g. Japanese cards are not affected.
 */
function looksBroken(reply: string, messages: ChatMsg[], system?: string) {
  return looksLikeSalad(reply, [system ?? '', ...messages.map((m) => m.content)].join(' '));
}

/** Writing systems of other alphabets (Chinese/Japanese count as one: they are mixed in normal text). */
const SCRIPTS: RegExp[] = [
  /\p{Script=Greek}/gu,
  /\p{Script=Cyrillic}/gu,
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu,
  /\p{Script=Hangul}/gu,
  /\p{Script=Arabic}/gu,
  /\p{Script=Hebrew}/gu,
  /\p{Script=Devanagari}/gu,
  /\p{Script=Thai}/gu,
  /\p{Script=Armenian}/gu,
  /\p{Script=Georgian}/gu,
];

/**
 * Word salad: for Latin-script material, an answer with little Latin script spread over several other alphabets.
 * A lesson on Hiragana, Greek letters or Russian words uses one other alphabet and is fine. Pure – tested.
 */
export function looksLikeSalad(reply: string, input: string): boolean {
  if (latinShare(input) <= 0.97 || latinShare(reply) >= 0.95) return false;
  const others = SCRIPTS.filter((re) => (reply.match(re)?.length ?? 0) >= 3).length;
  return others >= 3 || latinShare(reply) < 0.3;
}

/** Removes visible "thinking" blocks (`<think>…</think>` and Mistral `[THINK]…[/THINK]`, incl. unclosed cut-off blocks). Pure – tested. */
export const cleanReply = (s: string) =>
  s
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/\[THINK\][\s\S]*?\[\/THINK\]/gi, '')
    .replace(/<think>[\s\S]*$/i, '')
    .replace(/\[THINK\][\s\S]*$/i, '')
    .trim();

type ApiKind = 'anthropic' | 'gemini' | 'openai';
const b64Of = (url: string) => url.slice(url.indexOf(',') + 1);
const mimeOf = (url: string) => /^data:([^;,]+)/.exec(url)?.[1] ?? 'image/jpeg';
/**
 * Messages in the form each provider expects; pictures of a message go along as image parts.
 * Pure – tested in scripts/test-srs.mts.
 */
export function providerMessages(kind: ApiKind, messages: ChatMsg[]): unknown[] {
  return messages.map((m) => {
    const imgs = m.role === 'user' ? (m.images ?? []) : [];
    if (kind === 'gemini')
      return {
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [...imgs.map((u) => ({ inline_data: { mime_type: mimeOf(u), data: b64Of(u) } })), { text: m.content }],
      };
    if (!imgs.length) return { role: m.role, content: m.content };
    if (kind === 'anthropic')
      return {
        role: m.role,
        content: [...imgs.map((u) => ({ type: 'image', source: { type: 'base64', media_type: mimeOf(u), data: b64Of(u) } })), { type: 'text', text: m.content }],
      };
    return { role: m.role, content: [{ type: 'text', text: m.content }, ...imgs.map((u) => ({ type: 'image_url', image_url: { url: u } }))] };
  });
}

/** OpenRouter tells per model whether it reads images (loaded with the model list). */
const VISION_KEY = 'merkora.visionModels';
let visionModels: Record<string, boolean> | null = null;
function knownVision(): Record<string, boolean> {
  if (visionModels) return visionModels;
  try {
    visionModels = JSON.parse(localStorage.getItem(VISION_KEY) || '{}') as Record<string, boolean>;
  } catch {
    visionModels = {};
  }
  return visionModels;
}
export function rememberVision(list: { id: string; architecture?: { input_modalities?: string[] } }[]) {
  const map: Record<string, boolean> = {};
  for (const m of list) if (m.architecture?.input_modalities) map[m.id] = m.architecture.input_modalities.includes('image');
  visionModels = map;
  try {
    localStorage.setItem(VISION_KEY, JSON.stringify(map));
  } catch {
    /* no storage */
  }
}
/** OpenRouter also reports live per-token pricing on `/models` (USD per 1 token). */
const OR_PRICES_KEY = 'merkora.orPrices.v1';
let orPrices: Record<string, { in: number; out: number }> | null = null;
export function knownOpenRouterPrices(): Record<string, { in: number; out: number }> {
  if (orPrices) return orPrices;
  try {
    orPrices = JSON.parse(localStorage.getItem(OR_PRICES_KEY) || '{}') as Record<string, { in: number; out: number }>;
  } catch {
    orPrices = {};
  }
  return orPrices;
}
function perMillionUsd(raw: unknown): number | null {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : NaN;
  if (!Number.isFinite(n) || n < 0) return null; // OpenRouter uses "-1" for dynamic/unknown router pricing
  return Math.round(n * 1_000_000 * 10000) / 10000;
}
export function rememberOpenRouterPrices(
  list: { id: string; pricing?: { prompt?: string | number; completion?: string | number } }[],
): Record<string, { in: number; out: number }> {
  const map: Record<string, { in: number; out: number }> = {};
  for (const m of list) {
    if (!m.pricing) continue;
    const pin = perMillionUsd(m.pricing.prompt);
    const pout = perMillionUsd(m.pricing.completion);
    if (pin !== null && pout !== null) map[m.id] = { in: pin, out: pout };
  }
  if (Object.keys(map).length > 0) {
    orPrices = map;
    try {
      localStorage.setItem(OR_PRICES_KEY, JSON.stringify(map));
    } catch {
      /* no storage */
    }
  }
  return map;
}
/** Loads OpenRouter's model list once in the background (for supportsImages & live API prices). */
export async function loadVisionInfo(): Promise<void> {
  const cfg = aiConfig('gen');
  if (cfg.provider !== 'openrouter' || (Object.keys(knownVision()).length && Object.keys(knownOpenRouterPrices()).length)) return;
  try {
    const res = await netFetch(`${cfg.baseUrl}/models`);
    if (res.ok) {
      const list = ((await res.json()).data || []) as {
        id: string;
        architecture?: { input_modalities?: string[] };
        pricing?: { prompt?: string | number; completion?: string | number };
      }[];
      rememberVision(list);
      rememberOpenRouterPrices(list);
    }
  } catch {
    /* offline: the name rule below decides */
  }
}

/** Can the model for creating cards read pictures? Pure apart from the settings – tested. */
export function supportsImages(c: { provider: string; model: string } = aiConfig('gen'), customVision = !!getState().data.settings.customVision): boolean {
  const m = c.model.toLowerCase();
  if (c.provider === 'anthropic' || c.provider === 'gemini') return true;
  if (c.provider === 'openai') return /gpt-4o|gpt-4\.1|gpt-5|gpt-6|^o\d|chatgpt-4o/.test(m) && !/audio|realtime|search/.test(m);
  if (c.provider === 'custom') return customVision;
  if (c.provider === 'local') return false;
  const known = knownVision()[c.model];
  if (known !== undefined) return known;
  return /(^|[-/:._])vl([-/:._]|$)|vision|gpt-4o|gpt-4\.1|gpt-5|gpt-6|claude|gemini|gemma-[34]|llama-4|pixtral|mistral-small-3\.[12]|grok-[24]|qwen.*vl|internvl|llava|nemotron.*vl/.test(m);
}

/** The provider refused the pictures (model without image input) – then it is tried with text only. */
export const imagesRejected = (e: unknown) =>
  e instanceof AiError && !/API-Key|Zugangsschlüssel|KI-Verbindung|Anfragen|Guthaben/.test(e.message) && /image|vision|multimodal|modalit|bild/i.test(e.message);

export const isSubqModel = (model: string) => /\bsubq\b|savant/i.test(model);
/** Ultra-small nano/micro models (e.g. mistral-5-nano, gpt-4.1-nano) that often exhaust output tokens if unbounded reasoning is enabled. */
export const isNanoModel = (model: string) => /(?:^|[-/:._])(nano|micro)(?:[-/:._]|$)/i.test(model);
/** Compact/fast models that benefit from bounded reasoning & compact structured-diagram prompts. */
export const isCompactModel = (model: string) => /(?:^|[-/:._])(nano|lite|micro|mini|small)(?:[-/:._]|$)/i.test(model);

/** Models that think before answering: their thinking counts against the answer limit. Pure – tested. */
export function thinkingModel(provider: string, model: string): boolean {
  const m = model.toLowerCase();
  if (provider === 'gemini') return /gemini-(2\.5|[3-9])/.test(m);
  if (provider === 'openai') return /^(gpt-5|o\d)/.test(m);
  if (provider === 'openrouter') return /gemini-(2\.5|[3-9])|gpt-5|\/o\d|deepseek-r1|-r1\b|qwq|thinking|reasoner|glm-(4\.[5-9]|[5-9])|kimi-k2|subq|savant|magistral|mistral-5/.test(m);
  if (provider === 'custom') return /subq|savant|deepseek-r1|-r1\b|qwq|thinking|reasoner|gpt-5|^o\d|\/o\d|gemini-(2\.5|[3-9])|magistral|mistral-5/.test(m);
  return false;
}
/** Small tasks (explaining, grading, one graphic): little thinking is enough – cheaper, faster, no empty answers. */
export const SMALL_TASK = 2000;
/** Extra answer room for a thinking model, so the thinking does not eat the answer. */
export const THINKING_ROOM = 2000;

/**
 * Answer limit and thinking settings per provider (the request fields). Thinking models get extra room;
 * for small tasks, nano/compact models, or lower user effort settings they think less (or skip hidden thinking). Pure – tested.
 */
export function tokenSettings(
  provider: string,
  model: string,
  maxTokens: number,
  effort: ReasoningEffort | 'none' = 'auto',
): Record<string, unknown> {
  const thinks = thinkingModel(provider, model);
  const small = maxTokens <= SMALL_TASK;
  const subq = isSubqModel(model);
  if (provider === 'gemini') {
    const budget =
      effort === 'none' || effort === 'low'
        ? 512
        : effort === 'medium'
          ? 2048
          : effort === 'high'
            ? 8192
            : small && /flash/i.test(model)
              ? 512
              : undefined;
    return {
      maxOutputTokens: thinks ? maxTokens + THINKING_ROOM : maxTokens,
      ...(thinks && budget !== undefined ? { thinkingConfig: { thinkingBudget: budget } } : {}),
    };
  }
  if (provider === 'openai') {
    const eff = effort === 'none' ? 'low' : effort === 'auto' ? (small ? 'low' : undefined) : effort;
    return {
      max_completion_tokens: thinks ? maxTokens + THINKING_ROOM : maxTokens,
      ...(thinks && eff ? { reasoning_effort: eff } : {}),
    };
  }
  if (provider === 'openrouter') {
    if (effort === 'none') {
      return subq
        ? { max_tokens: maxTokens + THINKING_ROOM, reasoning: { effort: 'low', exclude: true } }
        : { max_tokens: maxTokens, reasoning: { effort: 'none' } };
    }
    if (model.endsWith(':free')) {
      return subq
        ? // SubQ rejects reasoning='none' (requires low/high/max), so keep it at 'low'
          { max_tokens: maxTokens + THINKING_ROOM, reasoning: { effort: 'low', exclude: true } }
        : // free OpenRouter models answer reliably only without thinking (tested: otherwise often empty replies)
          { max_tokens: maxTokens, reasoning: { effort: 'none' } };
    }
    if (effort === 'low') return { max_tokens: maxTokens + 3000, reasoning: { effort: 'low', exclude: true } };
    if (effort === 'medium') return { max_tokens: maxTokens + 3000, reasoning: { effort: subq ? 'high' : 'medium', exclude: true } };
    if (effort === 'high') return { max_tokens: maxTokens + 4000, reasoning: { effort: 'high', exclude: true } };
    if (subq) return { max_tokens: maxTokens + 3000, reasoning: { effort: 'low', exclude: true } };
    // Nano/micro models (e.g. mistralai/mistral-5-nano) easily burn the entire output budget on hidden thinking if reasoning is left active.
    if (isNanoModel(model)) return { max_tokens: maxTokens, reasoning: { effort: 'none' } };
    if (small || isCompactModel(model)) return { max_tokens: maxTokens + 3000, reasoning: { effort: 'low', exclude: true } };
    // Never send unbounded `{ exclude: true }` without an effort cap – medium keeps large reasoning models fast & complete.
    return { max_tokens: maxTokens + 3000, reasoning: { effort: 'medium', exclude: true } };
  }
  if (provider === 'custom') {
    if (subq) {
      // SubQ Savant defaults to 'high' if omitted and rejects 'none'; keep 'auto'/'low' fast on 'low'.
      return {
        max_tokens: maxTokens + 3000,
        reasoning_effort: effort === 'medium' || effort === 'high' ? 'high' : 'low',
      };
    }
    if (thinks) {
      const eff = effort === 'none' ? 'low' : effort === 'auto' ? (small || isCompactModel(model) ? 'low' : undefined) : effort;
      return {
        max_tokens: maxTokens + THINKING_ROOM,
        ...(eff ? { reasoning_effort: eff } : {}),
      };
    }
    return { max_tokens: maxTokens };
  }
  return { max_tokens: maxTokens };
}

/** Long fixed instructions (material in the chat, rules for every card part) are worth caching. */
export const CACHE_FROM_CHARS = 4000;
/**
 * The system text, marked for prompt caching where the provider needs it: Claude (directly, or on OpenRouter
 * for anthropic/… and google/… models) then bills a repeated system text at about a tenth. OpenAI and Gemini
 * cache by themselves when the start stays the same. Short texts stay plain (caching them would cost extra).
 * Pure – tested.
 */
export function systemFor(kind: 'anthropic' | 'openrouter' | 'openai', model: string, system?: string): unknown {
  if (!system) return undefined;
  const long = system.length >= CACHE_FROM_CHARS;
  const marked = [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }];
  if (kind === 'anthropic') return long ? marked : system;
  if (kind === 'openrouter' && long && /^(anthropic|google)\//.test(model)) return marked;
  return system;
}

const asRecord = (v: unknown): Record<string, unknown> | null =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
const asArray = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const asStr = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);
const extractApiErr = (err: unknown, fallback: string): string => {
  if (typeof err === 'string' && err) return err;
  const r = asRecord(err);
  return asStr(r?.message) || asStr(r?.type) || asStr(r?.status) || fallback;
};

/** Did the provider stop the answer at the length limit? Pure – tested. */
export function wasCut(kind: ApiKind, j: unknown): boolean {
  const o = asRecord(j) ?? {};
  if (kind === 'anthropic') return o.stop_reason === 'max_tokens';
  if (kind === 'gemini') {
    const first = asRecord(asArray(o.candidates)[0]);
    return first?.finishReason === 'MAX_TOKENS';
  }
  const first = asRecord(asArray(o.choices)[0]);
  return first?.finish_reason === 'length';
}

type SseLineResult = { delta?: string; cut?: boolean };

function parseOpenAiSseLine(line: string): SseLineResult | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith(':') || !trimmed.startsWith('data:')) return null;
  const payload = trimmed.slice(5).trim();
  if (!payload || payload === '[DONE]') return null;
  let j: Record<string, unknown> | null;
  try {
    j = asRecord(JSON.parse(payload));
  } catch {
    return null;
  }
  if (!j) return null;
  if (j.error) {
    throw new AiError(extractApiErr(j.error, 'KI-Fehler im Stream'));
  }
  const ch = asRecord(asArray(j.choices)[0]);
  const rawDelta = asRecord(ch?.delta)?.content ?? asRecord(ch?.message)?.content;
  const delta =
    typeof rawDelta === 'string'
      ? rawDelta
      : Array.isArray(rawDelta)
        ? rawDelta.map((c) => asStr(asRecord(c)?.text) ?? '').join('')
        : undefined;
  return { ...(delta ? { delta } : {}), ...(ch?.finish_reason === 'length' ? { cut: true } : {}) };
}

/** Parses an OpenAI-compatible Server-Sent Events stream into assembled text + length-cut flag. */
export function parseOpenAiSse(raw: string): { text: string; cut: boolean } {
  const parts: string[] = [];
  let cut = false;
  for (const line of raw.split(/\r?\n/)) {
    const r = parseOpenAiSseLine(line);
    if (!r) continue;
    if (r.delta) parts.push(r.delta);
    if (r.cut) cut = true;
  }
  return { text: parts.join(''), cut };
}

function parseGeminiSseLine(line: string): SseLineResult | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith(':') || !trimmed.startsWith('data:')) return null;
  const payload = trimmed.slice(5).trim();
  if (!payload || payload === '[DONE]') return null;
  let j: Record<string, unknown> | null;
  try {
    j = asRecord(JSON.parse(payload));
  } catch {
    return null;
  }
  if (!j) return null;
  if (j.error) {
    throw new AiError(extractApiErr(j.error, 'KI-Fehler im Gemini-Stream'));
  }
  const cand = asRecord(asArray(j.candidates)[0]);
  const p = asRecord(cand?.content)?.parts;
  let delta = '';
  if (Array.isArray(p)) {
    for (const item of p) {
      const txt = asStr(asRecord(item)?.text);
      if (txt !== undefined) delta += txt;
    }
  }
  return { ...(delta ? { delta } : {}), ...(cand?.finishReason === 'MAX_TOKENS' ? { cut: true } : {}) };
}

/** Parses a Gemini Server-Sent Events stream (`:streamGenerateContent?alt=sse`) into assembled text + cut flag. */
export function parseGeminiSse(raw: string): { text: string; cut: boolean } {
  const parts: string[] = [];
  let cut = false;
  for (const line of raw.split(/\r?\n/)) {
    const r = parseGeminiSseLine(line);
    if (!r) continue;
    if (r.delta) parts.push(r.delta);
    if (r.cut) cut = true;
  }
  return { text: parts.join(''), cut };
}

function parseAnthropicSseLine(line: string): SseLineResult | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith(':') || !trimmed.startsWith('data:')) return null;
  const payload = trimmed.slice(5).trim();
  if (!payload || payload === '[DONE]') return null;
  let j: Record<string, unknown> | null;
  try {
    j = asRecord(JSON.parse(payload));
  } catch {
    return null;
  }
  if (!j) return null;
  if (j.type === 'error' || j.error) {
    throw new AiError(extractApiErr(j.error ?? j, 'KI-Fehler im Anthropic-Stream'));
  }
  const deltaObj = asRecord(j.delta);
  if (j.type === 'content_block_delta' && deltaObj?.type === 'text_delta' && typeof deltaObj.text === 'string') {
    return { delta: deltaObj.text };
  }
  if (j.type === 'message_delta' && deltaObj?.stop_reason === 'max_tokens') {
    return { cut: true };
  }
  return null;
}

/** Parses an Anthropic Messages API SSE stream into assembled text + cut flag. */
export function parseAnthropicSse(raw: string): { text: string; cut: boolean } {
  const parts: string[] = [];
  let cut = false;
  for (const line of raw.split(/\r?\n/)) {
    const r = parseAnthropicSseLine(line);
    if (!r) continue;
    if (r.delta) parts.push(r.delta);
    if (r.cut) cut = true;
  }
  return { text: parts.join(''), cut };
}

const STREAM_THROTTLE_MS = 260;

/**
 * Reads an SSE response progressively via `res.body.getReader()` when `onPartial` is requested and
 * the response body is streamable. Falls back seamlessly to buffered JSON/SSE parsing otherwise.
 */
async function readStreamingSse(
  res: Response,
  parseLine: (line: string) => SseLineResult | null,
  parseNonSseJson: (raw: string) => { text: string; cut: boolean },
  onPartial?: (acc: string) => void,
): Promise<{ text: string; cut: boolean } | null> {
  if (!onPartial || !res.body || typeof res.body.getReader !== 'function') return null;
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('application/json')) return null;

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let isSse: boolean | null = ct.includes('text/event-stream') ? true : null;
  let buf = '';
  let rawNonSse = '';
  const parts: string[] = [];
  let acc = '';
  let cut = false;
  let lastEmitAt = 0;
  let lastEmitLen = 0;

  const emitPartial = (force = false) => {
    const cleaned = cleanReply(acc);
    if (!cleaned || cleaned.length === lastEmitLen) return;
    const now = Date.now();
    if (!force && now - lastEmitAt < STREAM_THROTTLE_MS) return;
    lastEmitAt = now;
    lastEmitLen = cleaned.length;
    try {
      onPartial(cleaned);
    } catch {
      /* listener errors must never break the stream */
    }
  };

  const handleLine = (line: string) => {
    const r = parseLine(line);
    if (!r) return;
    if (r.delta) {
      parts.push(r.delta);
      acc += r.delta;
      emitPartial(false);
    }
    if (r.cut) cut = true;
  };

  try {
    for (;;) {
      const { value, done } = await reader.read();
      const chunk = done ? decoder.decode() : decoder.decode(value, { stream: true });
      if (chunk) {
        if (isSse === false) {
          rawNonSse += chunk;
        } else {
          buf += chunk;
          if (isSse === null) {
            const lead = buf.trimStart();
            if (lead) {
              if (/^(?::|event:|id:|retry:|data:)/i.test(lead)) {
                isSse = true;
              } else if (lead.startsWith('{') || lead.startsWith('[')) {
                isSse = false;
                rawNonSse = buf;
                buf = '';
              }
            }
          }
          if (isSse === true) {
            const lines = buf.split(/\r?\n/);
            buf = lines.pop() ?? '';
            for (const line of lines) handleLine(line);
          }
        }
      }
      if (done) break;
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      /* already released */
    }
  }

  if (isSse === false || (isSse === null && buf.trimStart().startsWith('{'))) {
    return parseNonSseJson(rawNonSse || buf);
  }
  if (buf) handleLine(buf);
  emitPartial(true);
  return { text: parts.join(''), cut };
}

function parseGeminiJson(raw: string): { text: string; cut: boolean } {
  const j = asRecord(JSON.parse(raw)) ?? {};
  if (j.error) throw new AiError(extractApiErr(j.error, 'KI-Fehler'));
  const cand = asRecord(asArray(j.candidates)[0]);
  const p = asArray(asRecord(cand?.content)?.parts);
  return { text: p.map((item) => asStr(asRecord(item)?.text) ?? '').join(''), cut: wasCut('gemini', j) };
}

async function readGeminiResponse(res: Response, onPartial?: (acc: string) => void): Promise<{ text: string; cut: boolean }> {
  const streamed = await readStreamingSse(res, parseGeminiSseLine, parseGeminiJson, onPartial);
  if (streamed) return streamed;
  const raw = await res.text();
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('text/event-stream') || /^(?::|event:|id:|retry:|data:)/i.test(raw.trimStart())) {
    return parseGeminiSse(raw);
  }
  return parseGeminiJson(raw);
}

function parseAnthropicJson(raw: string): { text: string; cut: boolean } {
  const j = asRecord(JSON.parse(raw)) ?? {};
  if (j.error) throw new AiError(extractApiErr(j.error, 'KI-Fehler'));
  return { text: asArray(j.content).map((b) => asStr(asRecord(b)?.text) ?? '').join(''), cut: wasCut('anthropic', j) };
}

async function readAnthropicResponse(res: Response, onPartial?: (acc: string) => void): Promise<{ text: string; cut: boolean }> {
  const streamed = await readStreamingSse(res, parseAnthropicSseLine, parseAnthropicJson, onPartial);
  if (streamed) return streamed;
  const raw = await res.text();
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('text/event-stream') || /^(?::|event:|id:|retry:|data:)/i.test(raw.trimStart())) {
    return parseAnthropicSse(raw);
  }
  return parseAnthropicJson(raw);
}

function parseOpenAiJson(raw: string): { text: string; cut: boolean } {
  const j = asRecord(JSON.parse(raw)) ?? {};
  if (j.error) throw new AiError(extractApiErr(j.error, 'KI-Fehler'));
  const first = asRecord(asArray(j.choices)[0]);
  const content = asRecord(first?.message)?.content;
  const text = Array.isArray(content) ? content.map((c) => asStr(asRecord(c)?.text) ?? '').join('') : String(content ?? '');
  return { text, cut: wasCut('openai', j) };
}

async function readOpenAiResponse(res: Response, onPartial?: (acc: string) => void): Promise<{ text: string; cut: boolean }> {
  const streamed = await readStreamingSse(res, parseOpenAiSseLine, parseOpenAiJson, onPartial);
  if (streamed) return streamed;
  const raw = await res.text();
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('text/event-stream') || /^(?::|event:|id:|retry:|data:)/i.test(raw.trimStart())) {
    return parseOpenAiSse(raw);
  }
  return parseOpenAiJson(raw);
}

/** Parses server context-limit errors (llama.cpp, LM Studio, Ollama, OpenAI, vLLM). Pure – tested. */
export function parseContextLimitError(raw: string): { requestTokens: number; contextSize: number } | null {
  const m1 = /request\s*\(\s*(\d+)\s*tokens?\s*\)\s*exceeds\s+the\s+available\s+context\s+size\s*\(\s*(\d+)\s*tokens?\s*\)/i.exec(raw);
  if (m1) return { requestTokens: Number(m1[1]), contextSize: Number(m1[2]) };
  const m2 = /maximum\s+context\s+length\s+is\s+(\d+)\s*tokens?[\s\S]{0,120}?(?:resulted\s+in|requested)\s+(\d+)\s*tokens?/i.exec(raw);
  if (m2) return { requestTokens: Number(m2[2]), contextSize: Number(m2[1]) };
  return null;
}

/** Fits system prompt, messages, and output token budget into a known context window. Pure – tested. */
export function fitMessagesToContext(
  system: string | undefined,
  messages: ChatMsg[],
  maxTokens: number,
  contextSize: number,
  knownRequestTokens?: number,
): { system?: string; messages: ChatMsg[]; maxTokens: number; trimmed: boolean } {
  const ctx = Math.max(2048, Math.floor(contextSize));
  const reserveOut =
    ctx <= 4096
      ? Math.max(1024, Math.floor(ctx * 0.3))
      : ctx >= 12288
        ? Math.min(6144, Math.max(2048, Math.floor(ctx * 0.4)))
        : Math.min(4096, Math.max(1536, Math.floor(ctx * 0.3)));
  const targetPromptTokens = Math.max(1024, ctx - reserveOut - 128);
  const totalChars = (system?.length ?? 0) + messages.reduce((n, m) => n + m.content.length, 0);
  const charsPerToken = knownRequestTokens && knownRequestTokens > 0 ? Math.max(1.8, Math.min(4.5, totalChars / knownRequestTokens)) : 3.0;
  const estTokens = knownRequestTokens && knownRequestTokens > 0 ? knownRequestTokens : Math.ceil(totalChars / charsPerToken);

  if (estTokens <= targetPromptTokens) {
    const clampedMax = Math.min(maxTokens, Math.max(1024, ctx - estTokens - 128));
    return { system, messages, maxTokens: clampedMax, trimmed: false };
  }

  let charsToCut = Math.ceil((estTokens - targetPromptTokens) * charsPerToken * 1.15);
  const nextMessages = messages.map((m) => ({ ...m }));
  const order = nextMessages.map((m, i) => ({ i, len: m.content.length })).sort((a, b) => b.len - a.len);
  for (const { i } of order) {
    if (charsToCut <= 0) break;
    const content = nextMessages[i].content;
    if (content.length <= 600) continue;
    const canDrop = content.length - 600;
    const drop = Math.min(canDrop, charsToCut);
    const trimmed = spreadClip(content, content.length - drop);
    nextMessages[i].content = trimmed;
    charsToCut -= content.length - trimmed.length;
  }

  let nextSystem = system;
  if (charsToCut > 0 && nextSystem && nextSystem.length > 1800) {
    const keepSys = Math.max(1800, nextSystem.length - charsToCut);
    nextSystem = spreadClip(nextSystem, keepSys);
  }

  return { system: nextSystem, messages: nextMessages, maxTokens: Math.min(maxTokens, reserveOut), trimmed: true };
}

async function postOpenAi(
  url: string,
  headers: Record<string, string>,
  bodyObj: Record<string, unknown>,
  signal: AbortSignal,
  timeoutMs: number,
  onContextOverflow?: (info: { requestTokens: number; contextSize: number }) => Record<string, unknown> | null,
  preferNoStream = false,
  onPartial?: (acc: string) => void,
): Promise<{ text: string; cut: boolean }> {
  const execute = async (payload: Record<string, unknown>): Promise<{ ok: true; res: Response } | { ok: false; status: number; statusText: string; errText: string }> => {
    const send = (stream: boolean) =>
      netFetch(url, {
        method: 'POST',
        signal,
        timeoutMs,
        headers,
        body: JSON.stringify({ ...payload, stream }),
      });
    let res = await send(!preferNoStream);
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      if (!preferNoStream && (res.status === 400 || res.status === 422) && /stream/i.test(errText)) {
        res = await send(false);
        if (!res.ok) return { ok: false, status: res.status, statusText: res.statusText, errText: await res.text().catch(() => '') };
        return { ok: true, res };
      }
      return { ok: false, status: res.status, statusText: res.statusText, errText };
    }
    return { ok: true, res };
  };

  let activeBody: Record<string, unknown> = { ...bodyObj };
  let out = await execute(activeBody);
  if (
    !out.ok &&
    (out.status === 400 || out.status === 422) &&
    'response_format' in activeBody &&
    /response_format|json_object|json_schema|extra_forbidden|unrecognized|unknown.*param|unsupported/i.test(out.errText)
  ) {
    const withoutFormat = { ...activeBody };
    delete withoutFormat.response_format;
    activeBody = withoutFormat;
    out = await execute(activeBody);
  }
  if (
    !out.ok &&
    (out.status === 400 || out.status === 422) &&
    ('reasoning_effort' in activeBody || 'reasoning' in activeBody) &&
    /reasoning|effort|extra_forbidden|unrecognized|unknown.*param|unsupported/i.test(out.errText)
  ) {
    // If a reasoning-only model rejected `effort: "none"`, step up to bounded `"low"` first before dropping `reasoning` altogether.
    const rObj = asRecord(activeBody.reasoning);
    if (rObj?.effort === 'none') {
      const lowBody: Record<string, unknown> = {
        ...activeBody,
        ...(typeof activeBody.max_tokens === 'number' ? { max_tokens: activeBody.max_tokens + THINKING_ROOM } : {}),
        reasoning: { effort: 'low', exclude: true },
      };
      out = await execute(lowBody);
      if (out.ok) activeBody = lowBody;
    }
    if (!out.ok && (out.status === 400 || out.status === 422)) {
      const clean = { ...activeBody };
      delete clean.reasoning_effort;
      delete clean.reasoning;
      activeBody = clean;
      out = await execute(activeBody);
    }
  }
  if (
    !out.ok &&
    (out.status === 400 || out.status === 422) &&
    'temperature' in activeBody &&
    /temperature|unsupported.*value|does not support/i.test(out.errText)
  ) {
    const withoutTemp = { ...activeBody };
    delete withoutTemp.temperature;
    activeBody = withoutTemp;
    out = await execute(activeBody);
  }
  if (!out.ok && (out.status === 400 || out.status === 413 || out.status === 422)) {
    const ctxErr = parseContextLimitError(out.errText);
    if (ctxErr) {
      const shrunk = onContextOverflow?.(ctxErr);
      if (shrunk) {
        out = await execute(shrunk);
        if (!out.ok) {
          const retryCtx = parseContextLimitError(out.errText);
          if (retryCtx) {
            throw new AiError(
              `Das Kontextfenster des Modells (${retryCtx.contextSize} Tokens) ist zu klein für diese Anfrage (${retryCtx.requestTokens} Tokens). Erhöhe das Kontextfenster beim Server (z. B. 16384+) oder nutze weniger Material.`,
            );
          }
          failBody(out.status, out.statusText, out.errText);
        }
      } else {
        throw new AiError(
          `Das Kontextfenster des Modells (${ctxErr.contextSize} Tokens) ist zu klein für diese Anfrage (${ctxErr.requestTokens} Tokens). Erhöhe das Kontextfenster beim Server (z. B. 16384+) oder nutze weniger Material.`,
        );
      }
    }
  }
  if (!out.ok) failBody(out.status, out.statusText, out.errText);
  return readOpenAiResponse(out.res, onPartial);
}

function withTimeoutSignal(external?: AbortSignal, timeoutMs = 180_000) {
  const ac = new AbortController();
  let timedOut = false;
  const onExt = () => ac.abort();
  if (external?.aborted) ac.abort();
  else external?.addEventListener('abort', onExt, { once: true });
  const timer = setTimeout(() => {
    timedOut = true;
    ac.abort();
  }, timeoutMs);
  return {
    signal: ac.signal,
    isTimedOut: () => timedOut,
    cleanup: () => {
      clearTimeout(timer);
      external?.removeEventListener('abort', onExt);
    },
  };
}

async function completeOnce(messages: ChatMsg[], opts: Opts = {}): Promise<{ text: string; cut: boolean }> {
  if (!opts.background) notifyInteractiveAiStart();
  const purpose = opts.purpose ?? 'gen';
  const cfg = aiConfig(purpose);
  if (!cfg.key && cfg.provider !== 'custom' && cfg.provider !== 'local')
    throw new AiError('Es ist noch keine KI-Verbindung eingerichtet. Du kannst sie in den Einstellungen aktivieren – oder einfach offline weiterlernen.');
  const maxTokens = opts.maxTokens ?? 4000;
  const temp = calibratedTemperature(opts);
  const effort: ReasoningEffort | 'none' = opts.effortOverride ?? getState().data.settings.reasoningEffort ?? 'auto';
  // Resolve/load local GGUF engine before starting the generation timeout timer
  const localReady = cfg.provider === 'local' ? await localAiEnsureReady(cfg.model) : null;
  if (opts.signal?.aborted) throw new DOMException('Abgebrochen', 'AbortError');
  const timeoutMs =
    opts.timeoutMs ??
    (cfg.provider === 'local' || cfg.provider === 'custom' ? 600_000 : maxTokens >= 6000 ? 360_000 : 240_000);
  const tSig = withTimeoutSignal(opts.signal, timeoutMs);
  try {
    if (localReady) {
      const ctxSize = localReady.ctxSize ?? 16384;
      const fitted = fitMessagesToContext(opts.system, messages, maxTokens, ctxSize);
      if (fitted.trimmed) opts.onStatus?.('Material an lokales Kontextfenster angepasst …');
      const buildLocalBody = (sys: string | undefined, msgs: ChatMsg[], limit: number): Record<string, unknown> => ({
        model: localReady.modelId,
        messages: [
          ...(sys ? [{ role: 'system', content: systemFor('openai', localReady.modelId, sys) }] : []),
          ...providerMessages('openai', msgs),
        ],
        max_tokens: limit,
        temperature: temp,
        ...(opts.json ? { response_format: { type: 'json_object' } } : {}),
      });
      return await postOpenAi(
        `${localReady.baseUrl}/chat/completions`,
        {
          'content-type': 'application/json',
          authorization: `Bearer ${localReady.token}`,
        },
        buildLocalBody(fitted.system, fitted.messages, fitted.maxTokens),
        tSig.signal,
        timeoutMs,
        (info) => {
          const shrunk = fitMessagesToContext(fitted.system, fitted.messages, fitted.maxTokens, info.contextSize, info.requestTokens);
          if (!shrunk.trimmed && shrunk.maxTokens >= fitted.maxTokens) return null;
          opts.onStatus?.(`Kontextfenster (${info.contextSize} Tokens) erreicht – kürze Anfrage automatisch …`);
          return buildLocalBody(shrunk.system, shrunk.messages, shrunk.maxTokens);
        },
        Boolean(opts.noStream),
        opts.onPartial,
      );
    }
    if (cfg.provider === 'anthropic') {
      const antHeaders = {
        'content-type': 'application/json',
        'x-api-key': cfg.key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      };
      const antBaseBody = {
        model: cfg.model,
        max_tokens: maxTokens,
        temperature: temp,
        system: systemFor('anthropic', cfg.model, opts.system),
        messages: providerMessages('anthropic', messages),
      };
      let res = await netFetch(`${cfg.baseUrl}/messages`, {
        method: 'POST',
        signal: tSig.signal,
        timeoutMs,
        headers: antHeaders,
        body: JSON.stringify({ ...antBaseBody, stream: true }),
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        if ((res.status === 400 || res.status === 422) && /stream/i.test(errText)) {
          res = await netFetch(`${cfg.baseUrl}/messages`, {
            method: 'POST',
            signal: tSig.signal,
            timeoutMs,
            headers: antHeaders,
            body: JSON.stringify(antBaseBody),
          });
          if (!res.ok) await fail(res);
          return readAnthropicResponse(res, opts.onPartial);
        }
        failBody(res.status, res.statusText, errText);
      }
      return readAnthropicResponse(res, opts.onPartial);
    }
    if (cfg.provider === 'gemini') {
      const gemHeaders = { 'content-type': 'application/json', 'x-goog-api-key': cfg.key };
      const gemBody = JSON.stringify({
        systemInstruction: opts.system ? { parts: [{ text: opts.system }] } : undefined,
        contents: providerMessages('gemini', messages),
        generationConfig: {
          ...(tokenSettings('gemini', cfg.model, maxTokens, effort) as object),
          temperature: temp,
          ...(opts.json ? { responseMimeType: 'application/json' } : {}),
        },
      });
      let res = await netFetch(`${cfg.baseUrl}/models/${encodeURIComponent(cfg.model)}:streamGenerateContent?alt=sse`, {
        method: 'POST',
        signal: tSig.signal,
        timeoutMs,
        headers: gemHeaders,
        body: gemBody,
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        if ((res.status === 400 || res.status === 404) && /stream/i.test(errText)) {
          res = await netFetch(`${cfg.baseUrl}/models/${encodeURIComponent(cfg.model)}:generateContent`, {
            method: 'POST',
            signal: tSig.signal,
            timeoutMs,
            headers: gemHeaders,
            body: gemBody,
          });
          if (!res.ok) await fail(res);
          return readGeminiResponse(res, opts.onPartial);
        }
        failBody(res.status, res.statusText, errText);
      }
      return readGeminiResponse(res, opts.onPartial);
    }
    // OpenAI and OpenAI-compatible servers (streamed to prevent proxy idle drops on long generations)
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (cfg.key) headers.authorization = `Bearer ${cfg.key}`;
    if (cfg.provider === 'openrouter') headers['X-Title'] = 'Merkora';
    const buildOpenAiBody = (sys: string | undefined, msgs: ChatMsg[], limit: number, cap = false): Record<string, unknown> => {
      const ts = tokenSettings(cfg.provider, cfg.model, limit, effort);
      if (cap) {
        if (typeof ts.max_tokens === 'number') ts.max_tokens = Math.min(ts.max_tokens, limit);
        if (typeof ts.max_completion_tokens === 'number') ts.max_completion_tokens = Math.min(ts.max_completion_tokens, limit);
      }
      const skipTemp = cfg.provider === 'openai' && thinkingModel('openai', cfg.model);
      const wantJsonFormat =
        Boolean(opts.json) && (cfg.provider === 'openai' || cfg.provider === 'openrouter' || cfg.provider === 'custom');
      return {
        model: cfg.model,
        messages: [
          ...(sys ? [{ role: 'system', content: systemFor(cfg.provider === 'openrouter' ? 'openrouter' : 'openai', cfg.model, sys) }] : []),
          ...providerMessages('openai', msgs),
        ],
        ...ts,
        ...(skipTemp ? {} : { temperature: temp }),
        ...(wantJsonFormat ? { response_format: { type: 'json_object' } } : {}),
      };
    };
    return await postOpenAi(
      `${cfg.baseUrl}/chat/completions`,
      headers,
      buildOpenAiBody(opts.system, messages, maxTokens),
      tSig.signal,
      timeoutMs,
      (info) => {
        const shrunk = fitMessagesToContext(opts.system, messages, maxTokens, info.contextSize, info.requestTokens);
        if (!shrunk.trimmed && shrunk.maxTokens >= maxTokens) return null;
        opts.onStatus?.(`Kontextfenster (${info.contextSize} Tokens) erreicht – kürze Anfrage automatisch …`);
        return buildOpenAiBody(shrunk.system, shrunk.messages, shrunk.maxTokens, true);
      },
      Boolean(opts.noStream),
      opts.onPartial,
    );
  } catch (e) {
    if (tSig.isTimedOut()) {
      throw new AiError('Zeitüberschreitung: Der KI-Anbieter hat zu lange nicht geantwortet. Bitte versuche es noch einmal oder wähle ein schnelleres Modell.');
    }
    if (e instanceof AiError) throw e;
    if ((e as Error).name === 'AbortError' || opts.signal?.aborted) throw e;
    throw new AiError(friendlyNetworkError(e));
  } finally {
    tSig.cleanup();
  }
}

/** The AI answered, but not in a readable form (Merkora tries once more by itself). */
export class AiFormatError extends AiError {}

export function parseJson<T>(text: string, key?: string): T {
  return parseJsonInfo<T>(text, key).value;
}

/**
 * Reads the JSON of an AI answer. `cut`: it was cut off and repaired (only the complete part is kept).
 * With `key`, the JSON holding that key is searched, also behind text the AI wrote first.
 */
export function parseJsonInfo<T>(text: string, key?: string): { value: T; cut: boolean } {
  const cleaned = text.replace(/```(?:json)?/gi, '').trim();
  try {
    const v = JSON.parse(cleaned) as T;
    if (!key || (v && typeof v === 'object' && key in (v as object))) return { value: v, cut: false };
  } catch {
    /* repaired below */
  }
  // small mistakes and answers cut off at the length limit are repaired (everything complete is kept)
  const r = repairJsonInfo(cleaned, key);
  if (r && r.value && typeof r.value === 'object') return { value: r.value as T, cut: r.cut };
  throw new AiFormatError('Die Antwort der KI war nicht im erwarteten Format. Bitte versuche es noch einmal.');
}

export type CompleteJsonExtra = {
  signal?: AbortSignal;
  onStatus?: (msg: string) => void;
  onPartial?: (acc: string) => void;
  background?: boolean;
  temperature?: number;
  effortOverride?: ReasoningEffort | 'none';
};

export async function completeJsonInfo<T>(
  system: string,
  user: string,
  maxTokens = 6000,
  purpose: Purpose = 'gen',
  extra?: CompleteJsonExtra,
): Promise<{ value: T; cut: boolean }> {
  const ask = (tokens: number, suffix = '') =>
    completeInfo([{ role: 'user', content: user }], {
      purpose,
      system: system + '\nAntworte ausschließlich mit gültigem JSON, ohne Erklärtext und ohne Markdown-Codeblock.' + suffix,
      json: true,
      maxTokens: tokens,
      signal: extra?.signal,
      onStatus: extra?.onStatus,
      onPartial: extra?.onPartial,
      background: extra?.background,
      temperature: extra?.temperature,
      effortOverride: extra?.effortOverride,
    });
  try {
    const reply = await ask(maxTokens);
    const parsed = parseJsonInfo<T>(reply.text);
    return { value: parsed.value, cut: reply.cut || parsed.cut };
  } catch (e) {
    if (!(e instanceof AiFormatError) || extra?.signal?.aborted) throw e;
    extra?.onStatus?.('Antwort wird neu angefordert (Format-Korrektur) …');
    // one more try with more room and a clear reminder
    const reply = await ask(
      Math.round(maxTokens * 1.5),
      '\nWICHTIG: Deine letzte Antwort war kein vollständiges, gültiges JSON. Antworte jetzt nur mit dem JSON-Objekt; halte die Antworttexte kürzer, damit es vollständig ist (Grafiken behalten).',
    );
    const parsed = parseJsonInfo<T>(reply.text);
    return { value: parsed.value, cut: reply.cut || parsed.cut };
  }
}

export async function completeJson<T>(
  system: string,
  user: string,
  maxTokens = 6000,
  purpose: Purpose = 'gen',
  extra?: CompleteJsonExtra,
): Promise<T> {
  return (await completeJsonInfo<T>(system, user, maxTokens, purpose, extra)).value;
}

export const currentLangRule = () => langRuleFor(getState().data.settings.uiLang ?? 'de');

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n) + '\n[…gekürzt]' : s);

/**
 * The deck as material for the AI, from the whole deck: long text is taken evenly from start to end
 * (spreadClip), and when not all cards fit, the hard and marked ones plus an even sample go along.
 */
export function materialFrom(
  source: string,
  cards: { front: string; back: string; html?: boolean; marked?: boolean; srs?: { lapses?: number } }[],
  limit = 24000,
) {
  const parts: string[] = [];
  if (source.trim()) parts.push('LERNMATERIAL:\n' + spreadClip(source.trim(), limit));
  if (cards.length) {
    const budget = source.trim() ? limit / 2 : limit;
    const line = (c: (typeof cards)[number]) => `F: ${sideText(c, c.front)}\n   A: ${c.html ? cardBackText(c as Card) : c.back}`;
    const lines = cards.map(line);
    const avg = lines.reduce((n, l) => n + l.length + 6, 0) / lines.length;
    const fits = Math.max(1, Math.floor(budget / avg));
    const chosen = sampleCards(cards, fits);
    const text = chosen.map((c) => lines[cards.indexOf(c)]).map((l, i) => `${i + 1}. ${l}`).join('\n');
    const note = chosen.length < cards.length ? ` (Auswahl: ${chosen.length} von ${cards.length}, über das ganze Deck verteilt)` : '';
    parts.push(`KARTEIKARTEN${note}:\n` + clip(text, budget));
  }
  return parts.join('\n\n') || '(Noch kein Material vorhanden.)';
}

/** Like runPrompt, and tells whether the answer stopped at the length limit. */
export async function runPromptInfo(p: Prompt, signal?: AbortSignal) {
  return completeInfo([{ role: 'user', content: p.user }], { system: p.system, maxTokens: p.maxTokens, json: p.json, signal, onPartial: p.onPartial });
}

/** Material up to this size is summarized in one go; longer material first section by section. */
export const SUMMARY_ONE_GO = 36000;

/**
 * Summary of the whole deck: long material is first summarized per section (up to 3 at once), then one
 * summary is written from those. An answer cut off at the length limit is continued once.
 */
export async function makeSummary(source: string, cards: Parameters<typeof materialFrom>[1], signal?: AbortSignal): Promise<string> {
  const finish = async (p: Prompt) => {
    const r = await runPromptInfo(p, signal);
    if (!r.cut) return r.text;
    const more = await completeInfo(
      [
        { role: 'user', content: p.user },
        { role: 'assistant', content: r.text },
        { role: 'user', content: 'Deine Antwort wurde abgeschnitten. Fahre genau an der Stelle fort, ohne etwas zu wiederholen.' },
      ],
      { system: p.system, maxTokens: p.maxTokens, signal },
    );
    return r.text + more.text;
  };
  if (source.trim().length + cards.length * 120 <= SUMMARY_ONE_GO) return finish(summaryPrompt(materialFrom(source, cards, 24000)));
  const chunks = splitMaterial([{ name: 'Material', text: source }], 30000).map((c) => c.text);
  const notes: string[] = new Array(chunks.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(3, chunks.length) }, async () => {
      while (next < chunks.length) {
        const i = next++;
        notes[i] = await complete([{ role: 'user', content: `Fasse Teil ${i + 1} von ${chunks.length} des Lernmaterials knapp, aber vollständig als Stichpunkte zusammen (alle prüfungsrelevanten Begriffe, Modelle, Zusammenhänge).\n\n${chunks[i]}` }], {
          system: `Du bist ein hilfreicher Lerncoach. ${LANG_RULE}`,
          maxTokens: 3000,
          signal,
        });
      }
    }),
  );
  const material = 'NOTIZEN ZU DEN TEILEN DES LERNMATERIALS:\n' + notes.map((n, i) => `### Teil ${i + 1}\n${n}`).join('\n\n') + '\n\n' + materialFrom('', cards, 12000);
  return finish(summaryPrompt(material));
}

/** Quiz questions; when the answer was cut off, the missing ones are asked for once more. Returns the JSON text. */
export async function makeQuiz(material: string, count: number, signal?: AbortSignal): Promise<string> {
  const p = quizPrompt(material, count);
  const r = await runPromptInfo(p, signal);
  const first = parseJsonInfo<{ questions?: unknown[] }>(r.text, 'questions');
  const qs = Array.isArray(first.value.questions) ? first.value.questions : [];
  if ((r.cut || first.cut) && qs.length < count) {
    const asked = qs.map((q) => String((q as { question?: unknown })?.question ?? '')).filter(Boolean);
    const p2 = quizPrompt(material, count - qs.length);
    const r2 = await runPromptInfo({ ...p2, user: p2.user + `\n\nDiese Fragen gibt es schon – stelle andere:\n- ${asked.join('\n- ')}` }, signal);
    try {
      const more = parseJsonInfo<{ questions?: unknown[] }>(r2.text, 'questions').value.questions;
      if (Array.isArray(more)) qs.push(...more);
    } catch {
      /* keep the questions there are */
    }
  }
  return JSON.stringify({ questions: qs });
}

// ---------- prompts for the bigger tasks (run as background jobs) ----------
const JSON_RULE = '\nAntworte ausschließlich mit gültigem JSON, ohne Erklärtext und ohne Markdown-Codeblock.';

/** For long material processed in steps: which part this is, and the questions of the cards made so far. */
export type PartInfo = {
  i: number;
  n: number;
  avoid?: string[];
  /** A continuation: the previous answer was cut off. */
  more?: boolean;
  /** Second try: a lot of material gave very few cards. */
  few?: boolean;
  /** The topic list of this part (made by the first answer) – continuations number their cards by it. */
  topics?: string[];
  /** Topics that got no card yet – this request makes cards for exactly those. */
  gaps?: string[];
};

export function cardsPrompt(
  text: string,
  count: number,
  focus = '',
  graphics = false,
  part?: PartInfo,
  figures = false,
  slides: string[] = [],
  density: CardDensity = 'compact',
  materialLimit = CARD_MATERIAL_LIMIT,
): Prompt {
  const slideNote = slides.length ? `\n\nAngehängte Folienbilder (in dieser Reihenfolge): ${slides.map((l, i) => `Bild ${i + 1} = ${l}`).join('; ')}.` : '';
  const known = part?.avoid?.length ? `:\n- ${part.avoid.join('\n- ')}` : '.';
  const moreNote = part?.more
    ? `\n\nDie vorige Antwort zu diesem Material war zu lang und wurde abgeschnitten. Erstelle jetzt die übrigen Karten – nicht die schon vorhandenen${known}`
    : part?.few
      ? `\n\nDas Material enthält mehr prüfungsrelevante Inhalte, als bisher Karten haben. Erstelle Karten zu allen prüfungsrelevanten Konzepten – nicht zu den schon vorhandenen${known}`
      : '';
  const auto = count <= 0;
  // continuations keep the numbering of the part's topic list; the first answer makes the list
  const listed = auto && !!part?.topics?.length;
  const topicNote = part?.gaps?.length
    ? `\n\nZu diesen Themen des Materials gibt es noch keine Karte. Erstelle für JEDES genau eine Karte, mit der man es versteht (ohne "topics"/"topic"):\n- ${part.gaps.join('\n- ')}`
    : listed
      ? `\n\nThemenliste dieses Materials (nicht neu auflisten, kein "topics"): ${part!.topics!.map((t, k) => `${k + 1}. ${t}`).join('; ')}. Gib bei jeder Karte die Nummer ihres Themas an ("topic").`
      : '';
  const withTopics = auto && !listed && !part?.gaps?.length;
  const partNote = part && part.n > 1
    ? `\n\nDies ist Teil ${part.i} von ${part.n} des Lernmaterials. Erstelle Karten nur zu diesem Teil${count > 0 ? '' : ' und entscheide die Anzahl nur nach seinem Inhalt'}.${
        part.avoid?.length && !part.more && !part.few
          ? ` Zu diesen Fragen gibt es schon Karten – nicht wiederholen, auch nicht anders formuliert:\n- ${part.avoid.join('\n- ')}`
          : ''
      }`
    : '';
  return {
    system: `Du bist ein erfahrener Lerncoach und erstellst hochwertige Karteikarten. ${LANG_RULE}
Regeln: Eine Idee pro Karte. Vorderseite = präzise Frage oder Begriff. Rückseite = kurze, vollständige Antwort (max. 2–3 Sätze).
${TERM_RULE}
${FORMULA_RULE}
Wähle prüfungsorientiert aus: Karten zu dem, was in einer Prüfung zu diesem Stoff gefragt werden kann – nicht zu Organisatorischem, Agenda oder Literaturlisten.${boldOn() ? '\n' + EMPHASIS_RULE : ''}
${graphics ? DIAGRAM_RULE + '\n' : ''}${figures ? FIGURE_RULE + '\n' : ''}${slides.length ? SLIDE_IMAGE_RULE + '\n' : ''}Format: {${withTopics ? '"topics":["Thema 1","Thema 2"],' : ''}"cards":[{"front":"...","back":"..."${auto && !part?.gaps?.length ? ',"topic":1' : ''}${graphics ? ',"diagram":{"type":"scene","title":"…","actors":[{"id":"a","label":"…","icon":"…"},{"id":"b","label":"…","icon":"…"}],"arrows":[{"from":"a","to":"b","label":"…"}]}' : ''}${figures ? ',"figure":7 (optional)' : ''}}]}${graphics ? ' – Nutze "diagram" im Erklärvideo-Stil (bevorzugt scene, forces, callout, layers, plot, table oder compare!) bei allen Karten, bei denen ein Bild oder eine Tabelle das Verstehen erleichtert (etwa jeder dritten Karte), sonst weglassen.' : ''}${JSON_RULE}`,
    user: `${
      count > 0
        ? `Erstelle genau ${count} Karteikarten zu diesem Material.`
        : part?.gaps?.length
          ? 'Ergänze die fehlenden Karten.'
          : listed
            ? 'Erstelle die Karten zu den Themen dieses Materials – Qualität vor Menge, Dopplungen weglassen.'
            : autoCardInstruction(text.length, density)
    }${focus ? ` Schwerpunkt: ${focus}.` : ''}${partNote}${moreNote}${topicNote}\n\n${clip(text, materialLimit)}${slideNote}`,
    // automatic: generous room so the limit never decides the number (only written tokens are billed)
    maxTokens: count > 0 ? Math.min(32000, 400 + count * (graphics ? 500 : 220)) : 16000,
    json: true,
  };
}
/**
 * After long material (several parts made side by side): which cards are duplicates, too small-grained or
 * unimportant? The AI sees all questions with a short answer and names the numbers to remove.
 */
export function curatePrompt(cards: { front: string; back: string }[], topics: string[] = [], density: CardDensity = 'compact'): Prompt {
  const short = (t: string, n: number) => t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  return {
    system: `Du bist ein erfahrener Lerncoach und sortierst einen Kartensatz aus, der aus mehreren Teilen eines langen Lernmaterials entstanden ist. Ziel: weniger, aber hochwertige Karten.
Nenne die Nummern der Karten, die WEG sollen:
- Dopplungen (gleiche Frage oder gleicher Inhalt, auch anders formuliert) – behalte jeweils die beste Karte;
- zu kleinteilige Karten (Detailfakten, einzelne Beispiele, Zahlen ohne Lernwert), die eine andere Karte schon abdeckt;
- Unwichtiges oder Organisatorisches.
${density === 'compact' ? 'Ziel ist ein KOMPAKTER Kartensatz: behalte pro Hauptthema die beste Karte, streiche Detail- und Nebenkarten, die nur Einzelheiten abfragen. ' : ''}Behalte alles, was für das Verständnis wichtig ist. Im Zweifel behalten. Höchstens 40 % der Karten.${topics.length ? `\nZu jedem dieser Themen des Materials muss mindestens eine Karte bleiben: ${topics.slice(0, 120).join('; ')}.` : ''}
Format: {"drop":[3,17,22]}${JSON_RULE}`,
    user: cards.map((c, i) => `${i + 1}. ${short(c.front, 160)} → ${short(c.back, 120)}`).join('\n'),
    maxTokens: 1500,
    json: true,
  };
}

/**
 * `allowEmpty`: one part of long material may hold nothing exam-relevant (e.g. only a literature list) –
 * then no cards is a valid answer, not an error.
 */
export function parseCards(text: string, allowEmpty = false) {
  return parseCardsInfo(text, allowEmpty).cards;
}

export type AiCard = ReturnType<typeof parseCards>[number];

/** The cards of an answer, and whether it was cut off (then a continuation makes the rest). */
export function parseCardsInfo(text: string, allowEmpty = false) {
  const { value: res, cut } = parseJsonInfo<{ topics?: unknown; cards: { front: string; back: string; svg?: string; diagram?: unknown; figure?: unknown; icons?: unknown; topic?: unknown }[] }>(text, 'cards');
  // the topic list (like the outline of a summary) – for checking that every topic got a card
  const topics = (Array.isArray(res.topics) ? res.topics : []).map((t) => String(t ?? '').trim().slice(0, 120)).filter(Boolean).slice(0, 60);
  const cards = (Array.isArray(res.cards) ? res.cards : []).filter((c) => c && c.front && c.back);
  // cut off before the first complete card: nothing usable, but a continuation may still bring cards
  if (!cards.length && !allowEmpty && !cut)
    throw new AiError('Die KI hat in diesem Material nichts Prüfungsrelevantes gefunden (z. B. nur Literaturliste oder Organisatorisches) und keine Karten erstellt.');
  return { cut, topics, cards: cards.map((c) => ({
    front: String(c.front).trim(),
    back: String(c.back).trim(),
    ...(Number.isInteger(Number(c.topic)) && Number(c.topic) > 0 ? { topic: Number(c.topic) } : {}),
    // symbols written next to the diagram instead of inside it still count
    // a diagram sent as JSON text still counts
    ...(typeof c.diagram === 'string' && c.diagram.trim().startsWith('{') ? { diagram: c.diagram } : {}),
    ...(c.diagram && typeof c.diagram === 'object'
      ? { diagram: c.icons && typeof c.icons === 'object' && !(c.diagram as { icons?: unknown }).icons ? { ...(c.diagram as object), icons: c.icons } : c.diagram }
      : {}),
    // a slide of the PDF that shows the answer (see lib/slides.ts)
    ...(Number.isInteger(Number(c.figure)) && Number(c.figure) > 0 ? { figure: Number(c.figure) } : {}),
    // older answers may still carry raw SVG
    ...(c.svg ? { svg: String(c.svg) } : {}),
  })) };
}

export function summaryPrompt(material: string): Prompt {
  return {
    system: `Du bist ein klarer, anschaulicher Lerncoach im Stil moderner Erklärvideos. ${LANG_RULE}`,
    user: `Erstelle eine sehr übersichtliche, lebendige Lern-Zusammenfassung in Markdown:
- Kurze, logische Abschnitte mit ##-Überschriften (immer nur eine Kernidee pro Abschnitt)
- Knappe Aufzählungen (Schritte oder Kernpunkte) und **Fettdruck** für Schlüsselbegriffe
- Wo es hilft, setze einzelne hervorgehobene Zeilen mit „> **Beispiel:** …“, „> **Achtung:** …“ oder „> **Merke:** …“
- Am Ende ein Abschnitt „## Das Wichtigste in Kürze“ mit 3–5 knackigen Merksätzen.

${material}`,
    maxTokens: 8000,
    json: false,
  };
}
export function parseSummary(text: string) {
  const s = text.trim();
  if (!s) throw new AiError('Die KI hat keine Zusammenfassung geliefert.');
  return s;
}

export function quizPrompt(material: string, count: number): Prompt {
  return {
    system: `Du erstellst prüfungsähnliche Multiple-Choice-Fragen. ${LANG_RULE}
Jede Frage hat genau 4 Antwortmöglichkeiten, genau eine ist richtig. "answer" ist der Index (0–3) der richtigen Antwort.
Format: {"questions":[{"question":"...","options":["...","...","...","..."],"answer":0,"explanation":"..."}]}${JSON_RULE}`,
    user: `Erstelle ${count} Fragen zu diesem Material. Mische die Position der richtigen Antwort.\n\n${material}`,
    maxTokens: Math.min(12000, 500 + count * 350),
    json: true,
  };
}
export function parseQuiz(text: string) {
  const res = parseJson<{ questions: { question: string; options: string[]; answer: number; explanation: string }[] }>(text);
  const qs = (res.questions || []).filter((q) => q && q.question && Array.isArray(q.options) && q.options.length >= 2);
  if (!qs.length) throw new AiError('Die KI hat keine Fragen geliefert.');
  return qs.map((q) => ({
    question: q.question,
    options: q.options.map(String),
    answer: Math.max(0, Math.min(q.options.length - 1, Number(q.answer) || 0)),
    explanation: q.explanation || '',
  }));
}

/** Runs a prompt right here in the tab. */
/**
 * Runs a prepared prompt. With slide pictures: if the model refuses pictures, once more with text only
 * (`onImagesDropped` tells the caller, so the person learns why).
 */
export async function runPrompt(p: Prompt, signal?: AbortSignal, onImagesDropped?: () => void) {
  const opts = { system: p.system, maxTokens: p.maxTokens, json: p.json, signal, onPartial: p.onPartial };
  if (!p.images?.length) return complete([{ role: 'user', content: p.user }], opts);
  try {
    return await complete([{ role: 'user', content: p.user, images: p.images }], opts);
  } catch (e) {
    if (!imagesRejected(e)) throw e;
    onImagesDropped?.();
    return complete([{ role: 'user', content: p.user }], opts);
  }
}

/**
 * Runs a card prompt and reads the cards. With slide pictures: if the model refuses pictures or answers
 * unreadably with them, once more with text only (`onImagesDropped` tells why).
 */
export async function runCards(
  p: Prompt,
  allowEmpty: boolean,
  onImagesDropped?: (why: 'rejected' | 'format') => void,
  signal?: AbortSignal,
): Promise<{ cards: AiCard[]; cut: boolean; topics: string[] }> {
  const opts = { system: p.system, maxTokens: p.maxTokens, json: p.json, signal };
  const textOnly = async () => {
    const r = await completeInfo([{ role: 'user', content: p.user }], { ...opts, maxTokens: p.images?.length ? p.maxTokens - IMAGE_TOKENS : p.maxTokens });
    const c = parseCardsInfo(r.text, allowEmpty);
    return { cards: c.cards, cut: r.cut || c.cut, topics: c.topics };
  };
  if (!p.images?.length) return textOnly();
  let r: { text: string; cut: boolean };
  try {
    r = await completeInfo([{ role: 'user', content: p.user, images: p.images }], opts);
  } catch (e) {
    if (!imagesRejected(e)) throw e;
    onImagesDropped?.('rejected');
    return textOnly();
  }
  try {
    const c = parseCardsInfo(r.text, allowEmpty);
    return { cards: c.cards, cut: r.cut || c.cut, topics: c.topics };
  } catch (e) {
    if (!(e instanceof AiFormatError)) throw e;
    onImagesDropped?.('format');
    return textOnly();
  }
}

/** Extra answer room when slide pictures go along (some models count picture tokens against the limit). */
export const IMAGE_TOKENS = 2000;

export async function generateCards(
  text: string,
  count: number,
  focus = '',
  graphics = false,
  part?: PartInfo,
  figures = false,
  slides?: { label: string; url: string }[],
  onImagesDropped?: () => void,
) {
  return (await generateCardsInfo(text, count, focus, graphics, part, figures, slides, onImagesDropped)).cards;
}

export async function generateCardsInfo(
  text: string,
  count: number,
  focus = '',
  graphics = false,
  part?: PartInfo,
  figures = false,
  slides?: { label: string; url: string }[],
  onImagesDropped?: (why: 'rejected' | 'format') => void,
  signal?: AbortSignal,
  density: CardDensity = 'compact',
) {
  // with several parts (or a continuation, or missing topics), a part without exam-relevant content may give no cards
  const { tailMax } = chunkLimitFor(aiConfig('gen').provider);
  const p = cardsPrompt(text, count, focus, graphics, part, figures, slides?.map((s) => s.label), density, tailMax);
  return runCards(withSlideImages(p, slides), (!!part && part.n > 1) || !!part?.more || !!part?.gaps?.length, onImagesDropped, signal);
}

/** The prompt with slide pictures attached (and room for them). */
export const withSlideImages = (p: Prompt, slides?: { url: string }[]): Prompt =>
  slides?.length ? { ...p, images: slides.map((s) => s.url), maxTokens: p.maxTokens + IMAGE_TOKENS } : p;

// ---------- work that keeps running on the provider's servers ----------
export type RemoteMode = 'openai-bg' | 'anthropic-batch';

/** Which providers can keep working after this window is closed. */
export function remoteModeFor(): RemoteMode | null {
  const { data } = getState();
  if (data.settings.provider === 'openai') return 'openai-bg';
  if (data.settings.provider === 'anthropic' && data.settings.claudeBatch) return 'anthropic-batch';
  return null;
}

const anthropicHeaders = (key: string) => ({
  'content-type': 'application/json',
  'x-api-key': key,
  'anthropic-version': '2023-06-01',
  'anthropic-dangerous-direct-browser-access': 'true',
});

/** Not supported (fall back to running in the tab) vs. a real error (stop). */
export class RemoteUnsupported extends Error {}

const remoteMeta = new Map<string, { inChars: number; model: string; provider: Provider }>();

/** Hands the prompt to the provider as a background job and returns its id. */
export async function startRemote(mode: RemoteMode, p: Prompt, customId: string): Promise<string> {
  const initialCfg = aiConfig('gen');
  const enrichedSystem = enrichSystemPrompt(p.system);
  const guarded = await applyPiiGuard('gen', initialCfg, enrichedSystem, [
    { role: 'user', content: p.user, ...(p.images?.length ? { images: p.images } : {}) },
  ]);
  if (guarded.switchedLocal) throw new RemoteUnsupported('local');
  const cfg = guarded.cfg;
  const system = guarded.system;
  const userMsg = guarded.messages[0] ?? { role: 'user' as const, content: p.user, ...(p.images?.length ? { images: p.images } : {}) };
  const imgs = userMsg.images ?? [];
  let res: Response;
  try {
    if (mode === 'openai-bg') {
      const input = imgs.length
        ? [
            {
              role: 'user',
              content: [
                { type: 'input_text', text: userMsg.content },
                ...imgs.map((u) => ({ type: 'input_image', image_url: u })),
              ],
            },
          ]
        : userMsg.content;
      res = await netFetch(`${cfg.baseUrl}/responses`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${cfg.key}` },
        body: JSON.stringify({
          model: cfg.model,
          ...(system ? { instructions: system } : {}),
          input,
          max_output_tokens: p.maxTokens,
          background: true,
          store: false,
          ...(p.json ? { text: { format: { type: 'json_object' } } } : {}),
        }),
      });
    } else {
      res = await netFetch(`${cfg.baseUrl}/messages/batches`, {
        method: 'POST',
        headers: anthropicHeaders(cfg.key),
        body: JSON.stringify({
          requests: [
            {
              custom_id: customId,
              params: {
                model: cfg.model,
                max_tokens: p.maxTokens,
                ...(system ? { system: systemFor('anthropic', cfg.model, system) } : {}),
                messages: providerMessages('anthropic', [userMsg]),
              },
            },
          ],
        }),
      });
    }
  } catch (e) {
    throw new RemoteUnsupported((e as Error).message);
  }
  if (res.status === 401 || res.status === 403 || res.status === 429) await fail(res);
  if (!res.ok) throw new RemoteUnsupported(`${res.status}`);
  const j = await res.json();
  if (!j.id) throw new RemoteUnsupported('keine Auftrags-ID');
  const remoteId = String(j.id);
  remoteMeta.set(remoteId, {
    inChars: (system?.length ?? 0) + userMsg.content.length + imgs.length * 2800,
    model: cfg.model,
    provider: cfg.provider,
  });
  return remoteId;
}

/** Asks the provider whether the background job is finished. Returns the text when done, null while it's still working. */
export async function pollRemote(mode: RemoteMode, id: string, customId: string): Promise<string | null> {
  const cfg = aiConfig('gen');
  const st = getState().data.settings;
  const meta = remoteMeta.get(id);
  if (mode === 'openai-bg') {
    const res = await netFetch(`${cfg.baseUrl}/responses/${encodeURIComponent(id)}`, { headers: { authorization: `Bearer ${cfg.key}` } });
    if (!res.ok) await fail(res);
    const j = await res.json();
    if (j.status === 'queued' || j.status === 'in_progress') return null;
    const text: string =
      j.output_text ??
      (j.output || [])
        .flatMap((o: { type: string; content?: { type: string; text?: string }[] }) => (o.type === 'message' ? o.content || [] : []))
        .filter((c: { type: string }) => c.type === 'output_text')
        .map((c: { text?: string }) => c.text || '')
        .join('');
    remoteMeta.delete(id);
    if (j.status === 'completed' || (j.status === 'incomplete' && text)) {
      const inTokens = typeof j.usage?.input_tokens === 'number' ? j.usage.input_tokens : Math.ceil((meta?.inChars ?? 0) / 3.8);
      const outTokens = typeof j.usage?.output_tokens === 'number' ? j.usage.output_tokens : Math.ceil(text.length / 3.8);
      recordAiUsage({
        purpose: 'gen',
        provider: meta?.provider ?? cfg.provider,
        model: typeof j.model === 'string' && j.model ? j.model : (meta?.model ?? cfg.model),
        inTokens,
        outTokens,
        priceIn: st.priceIn,
        priceOut: st.priceOut,
      });
      return text;
    }
    throw new AiError(j.error?.message || `Der Auftrag wurde beim Anbieter abgebrochen (${j.status}).`);
  }
  const res = await netFetch(`${cfg.baseUrl}/messages/batches/${encodeURIComponent(id)}`, { headers: anthropicHeaders(cfg.key) });
  if (!res.ok) await fail(res);
  const j = await res.json();
  if (j.processing_status !== 'ended') return null;
  remoteMeta.delete(id);
  if (!j.results_url) throw new AiError('Der Auftrag ist abgelaufen oder wurde abgebrochen.');
  const r = await netFetch(j.results_url, { headers: anthropicHeaders(cfg.key) });
  if (!r.ok) await fail(r);
  const lines = (await r.text()).split('\n').filter(Boolean);
  for (const line of lines) {
    const item = JSON.parse(line);
    if (item.custom_id !== customId && lines.length > 1) continue;
    if (item.result?.type === 'succeeded') {
      const text = (item.result.message?.content || []).map((b: { text?: string }) => b.text || '').join('');
      const usage = item.result.message?.usage;
      const inTokens = typeof usage?.input_tokens === 'number' ? usage.input_tokens : Math.ceil((meta?.inChars ?? 0) / 3.8);
      const outTokens = typeof usage?.output_tokens === 'number' ? usage.output_tokens : Math.ceil(text.length / 3.8);
      recordAiUsage({
        purpose: 'gen',
        provider: meta?.provider ?? cfg.provider,
        model: typeof item.result.message?.model === 'string' && item.result.message.model ? item.result.message.model : (meta?.model ?? cfg.model),
        inTokens,
        outTokens,
        priceIn: st.priceIn,
        priceOut: st.priceOut,
      });
      return text;
    }
    throw new AiError(item.result?.error?.error?.message || `Der Auftrag ist fehlgeschlagen (${item.result?.type ?? 'unbekannt'}).`);
  }
  throw new AiError('Kein Ergebnis gefunden.');
}

export async function gradeAnswer(front: string, back: string, answer: string) {
  return completeJson<{ score: number; verdict: string; feedback: string }>(
    `Du bewertest die Antwort eines Lernenden auf eine Karteikarte freundlich und fair. ${LANG_RULE}
"score" ist 1 (falsch), 2 (teilweise), 3 (richtig) oder 4 (perfekt). "verdict" ist ein kurzes Urteil (2–4 Wörter). "feedback" erklärt in 1–3 Sätzen, was fehlt oder gut war.
Format: {"score":3,"verdict":"...","feedback":"..."}`,
    `Frage: ${front}\nMusterlösung: ${back}\nAntwort des Lernenden: ${answer || '(keine Antwort)'}`,
    800,
    'chat',
  );
}

export async function explainCard(front: string, back: string, opts?: { bypassCache?: boolean }): Promise<string> {
  const uiLang = getState().data.settings.uiLang ?? 'de';
  const cacheKey = aiCacheKey({ kind: 'explainCard', content: `${front.trim()}\n---\n${back.trim()}`, mode: 'default', uiLang });
  if (!opts?.bypassCache) {
    const cached = await aiCacheGet<string>(cacheKey);
    if (cached) return cached;
  }
  const reply = await complete(
    [
      {
        role: 'user',
        content: `Erkläre mir diese Karteikarte anschaulich im Stil eines kurzen Erklärvideos (max. 160 Wörter, klares Markdown mit diesen 3 kurzen Abschnitten):
## Kurz gesagt
(1–2 einfache Sätze zur Kernidee)
## So funktioniert’s
(2–3 kurze nummerierte Schritte)
## Beispiel & Merksatz
> **Beispiel:** (1 konkretes Alltagsbeispiel)
> **Achtung:** (1 typische Verwechslung oder Falle, falls sinnvoll)
> **Merke:** (1 knackiger Merksatz / Eselsbrücke)

Frage: ${front}
Antwort: ${back}`,
      },
    ],
    { system: `Du bist ein geduldiger, bildhafter Lerntutor. ${LANG_RULE}`, maxTokens: 1200, purpose: 'chat' },
  );
  if (reply.trim()) void aiCacheSet(cacheKey, 'explainCard', reply);
  return reply;
}

/** The part of the conversation sent along: the last 12 messages, starting with a question (some providers refuse otherwise). Pure – tested. */
export function chatWindow(history: ChatMsg[], max = 12): ChatMsg[] {
  const w = history.slice(-max);
  const first = w.findIndex((m) => m.role === 'user');
  return first < 0 ? w : w.slice(first);
}

export async function tutorReply(deckName: string, material: string, history: ChatMsg[], signal?: AbortSignal) {
  return complete(chatWindow(history), {
    system: `Du bist „Pip“, ein freundlicher KI-Lerntutor. Der Lernende arbeitet am Deck „${deckName}“. Nutze das folgende Material als Grundlage, sag ehrlich, wenn etwas nicht darin steht. Antworte kurz und hilfreich, Markdown erlaubt. ${LANG_RULE}\n\n${material}`,
    maxTokens: 2000,
    purpose: 'chat',
    signal,
  });
}

const CHAT_DELTA_THROTTLE_MS = 45;

/**
 * Streams a chat reply word-by-word via SSE (`fetch`), including Anthropic Messages SSE and
 * Merkora Local (llama.cpp OpenAI-compatible SSE), with clean timeout/AbortSignal forwarding,
 * throttled ~45ms/rAF UI updates, and safe fallback to `complete` ONLY when streaming transport
 * itself is unsupported (never on 4xx/rate-limit/abort/timeout errors).
 */
export async function streamSystemChat(
  system: string,
  history: ChatMsg[],
  onDelta: (partial: string) => void,
  signal?: AbortSignal,
  maxTokens = 2000,
): Promise<string> {
  notifyInteractiveAiStart();
  const initialCfg = aiConfig('chat');
  const rawEnriched = enrichSystemPrompt(system) ?? system;
  const rawMsgs = chatWindow(history);
  const guarded = await applyPiiGuard('chat', initialCfg, rawEnriched, rawMsgs);
  const cfg = guarded.cfg;
  const enrichedSystem = guarded.system ?? rawEnriched;
  const msgs = guarded.messages;

  if (!cfg.key && cfg.provider !== 'custom' && cfg.provider !== 'local') {
    throw new AiError('Es ist noch keine KI-Verbindung eingerichtet. Du kannst sie in den Einstellungen aktivieren – oder einfach offline weiterlernen.');
  }

  const effort: ReasoningEffort = getState().data.settings.reasoningEffort ?? 'auto';
  const canTryStream = typeof fetch !== 'undefined' && typeof ReadableStream !== 'undefined';

  if (canTryStream) {
    const localReady = cfg.provider === 'local' ? await localAiEnsureReady(cfg.model) : null;
    if (signal?.aborted) throw new DOMException('Abgebrochen', 'AbortError');
    const timeoutMs = cfg.provider === 'local' || cfg.provider === 'custom' ? 600_000 : 180_000;
    const tSig = withTimeoutSignal(signal, timeoutMs);
    let pendingTimer: ReturnType<typeof setTimeout> | null = null;
    let pendingRaf: number | null = null;
    let acc = '';
    let lastEmitAt = 0;
    let lastEmitted = '';

    const cancelScheduledDelta = () => {
      if (pendingTimer !== null) {
        clearTimeout(pendingTimer);
        pendingTimer = null;
      }
      if (pendingRaf !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(pendingRaf);
        pendingRaf = null;
      }
    };

    const flushDelta = (force = false) => {
      if (force) cancelScheduledDelta();
      const cleaned = cleanReply(acc);
      if (!cleaned || cleaned === lastEmitted) return;
      lastEmitAt = Date.now();
      lastEmitted = cleaned;
      try {
        onDelta(cleaned);
      } catch {
        /* listener errors must never break the stream */
      }
    };

    const scheduleDelta = () => {
      if (pendingTimer !== null || pendingRaf !== null) return;
      const elapsed = Date.now() - lastEmitAt;
      const runRafOrFlush = () => {
        if (typeof requestAnimationFrame === 'function') {
          pendingRaf = requestAnimationFrame(() => {
            pendingRaf = null;
            flushDelta();
          });
        } else {
          flushDelta();
        }
      };
      if (elapsed >= CHAT_DELTA_THROTTLE_MS) {
        runRafOrFlush();
      } else {
        pendingTimer = setTimeout(() => {
          pendingTimer = null;
          runRafOrFlush();
        }, CHAT_DELTA_THROTTLE_MS - elapsed);
      }
    };

    try {
      let res: Response;
      let streamKind: 'gemini' | 'anthropic' | 'openai' = 'openai';
      let usedModel = cfg.model;

      if (localReady) {
        const fitted = fitMessagesToContext(enrichedSystem, msgs, maxTokens, localReady.ctxSize ?? 16384);
        usedModel = localReady.modelId;
        res = await fetch(`${localReady.baseUrl}/chat/completions`, {
          method: 'POST',
          signal: tSig.signal,
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${localReady.token}`,
          },
          body: JSON.stringify({
            model: localReady.modelId,
            stream: true,
            max_tokens: fitted.maxTokens,
            temperature: 0.65,
            messages: [
              ...(fitted.system ? [{ role: 'system', content: systemFor('openai', localReady.modelId, fitted.system) }] : []),
              ...providerMessages('openai', fitted.messages),
            ],
          }),
        });
      } else if (cfg.provider === 'anthropic') {
        streamKind = 'anthropic';
        res = await fetch(`${cfg.baseUrl}/messages`, {
          method: 'POST',
          signal: tSig.signal,
          headers: {
            'content-type': 'application/json',
            'x-api-key': cfg.key,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify({
            model: cfg.model,
            max_tokens: maxTokens,
            stream: true,
            system: systemFor('anthropic', cfg.model, enrichedSystem),
            messages: providerMessages('anthropic', msgs),
          }),
        });
      } else if (cfg.provider === 'gemini') {
        streamKind = 'gemini';
        res = await fetch(`${cfg.baseUrl}/models/${encodeURIComponent(cfg.model)}:streamGenerateContent?alt=sse`, {
          method: 'POST',
          signal: tSig.signal,
          headers: { 'content-type': 'application/json', 'x-goog-api-key': cfg.key },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: enrichedSystem }] },
            contents: providerMessages('gemini', msgs),
            generationConfig: tokenSettings('gemini', cfg.model, maxTokens, effort),
          }),
        });
      } else {
        const headers: Record<string, string> = { 'content-type': 'application/json' };
        if (cfg.key) headers.authorization = `Bearer ${cfg.key}`;
        if (cfg.provider === 'openrouter') headers['X-Title'] = 'Merkora';
        res = await fetch(`${cfg.baseUrl}/chat/completions`, {
          method: 'POST',
          signal: tSig.signal,
          headers,
          body: JSON.stringify({
            model: cfg.model,
            stream: true,
            messages: [
              { role: 'system', content: systemFor(cfg.provider === 'openrouter' ? 'openrouter' : 'openai', cfg.model, enrichedSystem) },
              ...providerMessages('openai', msgs),
            ],
            ...tokenSettings(cfg.provider, cfg.model, maxTokens, effort),
          }),
        });
      }

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        // Only fall back to buffered complete() if the endpoint explicitly rejects `stream`
        if (!((res.status === 400 || res.status === 404 || res.status === 422) && /stream/i.test(errText))) {
          failBody(res.status, res.statusText, errText);
        }
      } else if (res.body) {
        const parseLine =
          streamKind === 'anthropic'
            ? parseAnthropicSseLine
            : streamKind === 'gemini'
              ? parseGeminiSseLine
              : parseOpenAiSseLine;
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = '';
        const handleLine = (line: string) => {
          const parsed = parseLine(line);
          if (parsed?.delta) {
            acc += parsed.delta;
            scheduleDelta();
          }
        };
        try {
          for (;;) {
            const { done, value } = await reader.read();
            const chunk = done ? dec.decode() : dec.decode(value, { stream: true });
            if (chunk) {
              buf += chunk;
              const lines = buf.split(/\r?\n/);
              buf = lines.pop() ?? '';
              for (const line of lines) handleLine(line);
            }
            if (done) break;
          }
          if (buf.trim()) {
            for (const line of buf.split(/\r?\n/)) handleLine(line);
          }
        } finally {
          try {
            reader.releaseLock();
          } catch {
            /* already released */
          }
        }
        flushDelta(true);
        const cleaned = cleanReply(acc);
        if (cleaned) {
          const st = getState().data.settings;
          const inChars = enrichedSystem.length + msgs.reduce((a, m) => a + m.content.length, 0);
          recordAiUsage({
            purpose: 'chat',
            provider: cfg.provider,
            model: usedModel,
            inTokens: Math.ceil(inChars / 3.8),
            outTokens: Math.ceil(cleaned.length / 3.8),
            priceIn: st.priceIn,
            priceOut: st.priceOut,
          });
          return cleaned;
        }
      }
    } catch (e) {
      if (tSig.isTimedOut()) {
        throw new AiError('Zeitüberschreitung: Der KI-Anbieter hat zu lange nicht geantwortet. Bitte versuche es noch einmal oder wähle ein schnelleres Modell.');
      }
      if (e instanceof AiError) throw e;
      if ((e as Error).name === 'AbortError' || signal?.aborted) {
        flushDelta(true);
        throw e;
      }
      /* Direct browser fetch transport/CORS failure: fall back cleanly to buffered netFetch below */
    } finally {
      cancelScheduledDelta();
      tSig.cleanup();
    }
  }
  const full = await complete(msgs, { system: enrichedSystem, maxTokens, purpose: 'chat', signal, skipProfile: true, skipPiiGuard: true });
  onDelta(full);
  return full;
}

export type TutorFocus = {
  label: string;
  context: string;
  noSpoiler?: boolean;
};

/**
 * Streams Tutor Pip's reply for a flashcard deck, automatically falling back to `tutorReply`.
 */
export async function streamTutorReply(
  deckName: string,
  material: string,
  history: ChatMsg[],
  onDelta: (partial: string) => void,
  signal?: AbortSignal,
  focus?: TutorFocus,
): Promise<string> {
  const focusBlock = focus?.context?.trim()
    ? `\n\n[AKTUELLER FOKUS IM DECK: ${focus.label}]\n${focus.context.trim()}${
        focus.noSpoiler
          ? '\nWICHTIG: Der Lernende hat die Lösung/Antwort noch NICHT aufgedeckt. Gib hilfreiche Denkanstöße, Erklärungen oder Hinweise, ohne die fertige Lösung sofort zu verraten – außer der Lernende fragt ausdrücklich danach.'
          : ''
      }`
    : '';
  const system = `Du bist „Pip“, ein freundlicher KI-Lerntutor. Der Lernende arbeitet am Deck „${deckName}“. Nutze das folgende Material als Grundlage, sag ehrlich, wenn etwas nicht darin steht. Antworte kurz und hilfreich, Markdown erlaubt. ${LANG_RULE}${focusBlock}\n\n${material}`;
  return streamSystemChat(system, history, onDelta, signal, 2000);
}

const AUDIO_TRANSCRIBE_PROMPT =
  'Transkribiere diese Audioaufnahme vollständig, wortgetreu und in der tatsächlich gesprochenen Originalsprache (automatische Spracherkennung – NICHT übersetzen). Gliedere längere Abschnitte sinnvoll in lesbare Absätze. Antworte ausschließlich mit dem reinen Transkript, ohne Einleitung oder Kommentar.';

function normalizeAudioMime(blob: Blob, fileName: string): { mime: string; format: string } {
  const rawMime = (blob.type || '').split(';')[0].trim().toLowerCase();
  const ext = (fileName.toLowerCase().match(/\.([a-z0-9]+)$/) ?? [])[1] ?? '';
  if (rawMime === 'audio/mpeg' || ext === 'mp3') return { mime: 'audio/mp3', format: 'mp3' };
  if (rawMime === 'audio/wav' || rawMime === 'audio/x-wav' || ext === 'wav') return { mime: 'audio/wav', format: 'wav' };
  if (rawMime === 'audio/ogg' || rawMime === 'audio/opus' || ext === 'ogg' || ext === 'oga' || ext === 'opus') return { mime: 'audio/ogg', format: 'ogg' };
  if (rawMime === 'audio/flac' || ext === 'flac') return { mime: 'audio/flac', format: 'flac' };
  if (rawMime === 'audio/mp4' || rawMime === 'audio/m4a' || rawMime === 'audio/x-m4a' || ext === 'm4a' || ext === 'mp4') return { mime: 'audio/mp4', format: 'm4a' };
  if (rawMime === 'audio/aac' || ext === 'aac') return { mime: 'audio/aac', format: 'aac' };
  if (rawMime === 'audio/webm' || ext === 'webm') return { mime: 'audio/webm', format: 'webm' };
  return { mime: rawMime && rawMime.startsWith('audio/') ? rawMime : 'audio/webm', format: ext || 'webm' };
}

/** Default audio-capable OpenRouter model when the active text model does not accept audio inputs. */
const OPENROUTER_AUDIO_FALLBACK = 'google/gemini-2.5-flash';

function openRouterAudioModel(configuredModel: string, override?: string): string {
  if (override?.trim()) return override.trim();
  const m = configuredModel.trim();
  if (/gemini|gpt-4o.*audio|voxtral|audio/i.test(m)) return m;
  return OPENROUTER_AUDIO_FALLBACK;
}

/** Tells UI components whether & how audio transcription works with the currently configured AI provider. */
export function audioTranscribeInfo(cfg = aiConfig('gen')): { supported: boolean; label: string; model?: string } {
  if (cfg.provider === 'openai') return { supported: !!cfg.key, label: 'Per OpenAI Whisper transkribieren', model: 'whisper-1' };
  if (cfg.provider === 'custom') return { supported: true, label: 'Per Sprachserver (Whisper) transkribieren', model: 'whisper-1' };
  if (cfg.provider === 'gemini') return { supported: !!cfg.key, label: `Per Gemini transkribieren`, model: cfg.model };
  if (cfg.provider === 'openrouter') {
    const model = openRouterAudioModel(cfg.model);
    return { supported: !!cfg.key, label: 'Per OpenRouter transkribieren', model };
  }
  return { supported: false, label: 'KI-Transkript (OpenAI, Gemini oder OpenRouter)' };
}

/**
 * Transcribes a lecture audio file using the active AI provider with automatic language detection:
 * - OpenAI / Custom: Whisper `/audio/transcriptions` (auto language detection)
 * - Gemini: native inline audio part via `:generateContent`
 * - OpenRouter: `input_audio` part via `/chat/completions` (uses current audio-capable model or Gemini Flash)
 */
export async function transcribeAudio(file: Blob, fileName: string, opts?: { model?: string }): Promise<string> {
  const cfg = aiConfig('gen');
  const st = getState().data.settings;
  if (!cfg.key && cfg.provider !== 'custom') {
    throw new AiError('Für die automatische Audio-Abschrift wird ein KI-Schlüssel (OpenAI, Gemini, OpenRouter) oder ein eigener Sprachserver benötigt.');
  }

  if (cfg.provider === 'anthropic' || cfg.provider === 'local') {
    throw new AiError(
      'Audio-Transkription wird über OpenAI (Whisper), Google Gemini, OpenRouter oder einen lokalen Whisper-Server („Eigener Server“) unterstützt. Wechsle kurz dein KI-Preset oder nutze das kostenlose Browser-Live-Diktat.',
    );
  }

  if (cfg.provider === 'gemini') {
    if (file.size > 20 * 1024 * 1024) {
      throw new AiError('Diese Audiodatei ist größer als 20 MB (Gemini Inline-Limit). Kürze die Aufnahme oder wähle ein kleineres Audioformat.');
    }
    const { mime } = normalizeAudioMime(file, fileName);
    const b64 = toBase64(new Uint8Array(await file.arrayBuffer()));
    const model = opts?.model?.trim() || cfg.model;
    const res = await netFetch(`${cfg.baseUrl}/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      timeoutMs: 360_000,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': cfg.key },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ inline_data: { mime_type: mime, data: b64 } }, { text: AUDIO_TRANSCRIBE_PROMPT }],
          },
        ],
        generationConfig: { maxOutputTokens: 8192 },
      }),
    });
    if (!res.ok) await fail(res);
    const parsed = await readGeminiResponse(res);
    const text = cleanReply(parsed.text);
    if (text) {
      recordAiUsage({
        purpose: 'gen',
        provider: cfg.provider,
        model,
        inTokens: Math.max(400, Math.round(file.size / 600)),
        outTokens: Math.ceil(text.length / 3.8),
        priceIn: st.priceIn,
        priceOut: st.priceOut,
      });
    }
    return text;
  }

  if (cfg.provider === 'openrouter') {
    if (file.size > 20 * 1024 * 1024) {
      throw new AiError('Diese Audiodatei ist größer als 20 MB. Kürze die Aufnahme oder wähle ein komprimiertes Format (.mp3 / .m4a / .webm).');
    }
    const { format } = normalizeAudioMime(file, fileName);
    const b64 = toBase64(new Uint8Array(await file.arrayBuffer()));
    const model = openRouterAudioModel(cfg.model, opts?.model);
    const res = await netFetch(`${cfg.baseUrl}/chat/completions`, {
      method: 'POST',
      timeoutMs: 360_000,
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${cfg.key}`,
        'X-Title': 'Merkora',
      },
      body: JSON.stringify({
        model,
        max_tokens: 8192,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: AUDIO_TRANSCRIBE_PROMPT },
              { type: 'input_audio', input_audio: { data: b64, format } },
            ],
          },
        ],
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      if (res.status === 400 || res.status === 404 || /audio|modalit|unsupported/i.test(errText)) {
        throw new AiError(
          `OpenRouter konnte diese Audio-Datei mit „${model}“ nicht transkribieren. Nutze z. B. ein Gemini-Modell (google/gemini-2.5-flash) oder OpenAI Whisper.`,
        );
      }
      failBody(res.status, res.statusText, errText);
    }
    const parsed = await readOpenAiResponse(res);
    const text = cleanReply(parsed.text);
    if (text) {
      recordAiUsage({
        purpose: 'gen',
        provider: cfg.provider,
        model,
        inTokens: Math.max(400, Math.round(file.size / 600)),
        outTokens: Math.ceil(text.length / 3.8),
        priceIn: st.priceIn,
        priceOut: st.priceOut,
      });
    }
    return text;
  }

  // OpenAI & OpenAI-compatible custom Whisper servers (automatic language detection – no forced `language`)
  const form = new FormData();
  form.append('file', file, fileName || 'vorlesung.webm');
  form.append('model', opts?.model?.trim() || 'whisper-1');
  const headers: Record<string, string> = {};
  if (cfg.key) headers.authorization = `Bearer ${cfg.key}`;
  const res = await fetch(`${cfg.baseUrl}/audio/transcriptions`, { method: 'POST', headers, body: form });
  if (!res.ok) await fail(res);
  const j = (await res.json()) as { text?: string };
  return (j.text ?? '').trim();
}

export async function listModels(purpose: Purpose = 'gen'): Promise<string[]> {
  const cfg = aiConfig(purpose);
  try {
    if (cfg.provider === 'anthropic') {
      const res = await netFetch(`${cfg.baseUrl}/models?limit=100`, {
        headers: { 'x-api-key': cfg.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      });
      if (!res.ok) await fail(res);
      return ((await res.json()).data || []).map((m: { id: string }) => m.id);
    }
    if (cfg.provider === 'gemini') {
      const res = await netFetch(`${cfg.baseUrl}/models?pageSize=200`, { headers: { 'x-goog-api-key': cfg.key } });
      if (!res.ok) await fail(res);
      return ((await res.json()).models || [])
        .filter((m: { supportedGenerationMethods?: string[] }) => m.supportedGenerationMethods?.includes('generateContent'))
        .map((m: { name: string }) => m.name.replace(/^models\//, ''));
    }
    if (cfg.provider === 'local') {
      const st = await localAiStatus();
      if (st) {
        const installed = st.catalog.filter((m) => m.installed).map((m) => m.id);
        return installed.length ? installed : st.catalog.map((m) => m.id);
      }
      return PROVIDERS.local.models;
    }
    if (cfg.provider === 'custom') {
      const ol = await detectOllama(cfg.baseUrl);
      if (ol.ok && ol.models.length > 0) return ol.models;
    }
    const res = await netFetch(`${cfg.baseUrl}/models`, { headers: cfg.key ? { authorization: `Bearer ${cfg.key}` } : {} });
    if (!res.ok) await fail(res);
    const list = ((await res.json()).data || []) as {
      id: string;
      architecture?: { input_modalities?: string[] };
      pricing?: { prompt?: string | number; completion?: string | number };
    }[];
    if (cfg.provider === 'openrouter') {
      rememberVision(list);
      rememberOpenRouterPrices(list);
    }
    const ids: string[] = list.map((m) => m.id);
    if (cfg.provider === 'openai') {
      return ids
        .filter((id) => /^(gpt|o\d|chatgpt)/.test(id) && !/audio|realtime|tts|transcribe|image|search|moderation|embedding/.test(id))
        .sort((a, b) => b.localeCompare(a));
    }
    return ids.sort();
  } catch (e) {
    if (e instanceof AiError) throw e;
    throw new AiError(friendlyNetworkError(e));
  }
}

export async function testConnection(purpose: Purpose = 'gen'): Promise<string> {
  const reply = await complete([{ role: 'user', content: 'Antworte nur mit dem Wort: OK' }], { maxTokens: 300, purpose, skipProfile: true });
  return reply.trim() || 'OK';
}

/** Detects a local Ollama server (`http://localhost:11434`) and lists installed models. */
export async function detectOllama(baseHost = 'http://localhost:11434'): Promise<{ ok: boolean; models: string[]; url: string }> {
  const host = baseHost.replace(/\/+$/, '').replace(/\/v1$/i, '');
  const apiUrl = `${host}/v1`;
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : undefined;
  const tid = ac ? setTimeout(() => ac.abort(), 3500) : undefined;
  try {
    const res = await netFetch(`${host}/api/tags`, { signal: ac?.signal });
    if (!res.ok) return { ok: false, models: [], url: apiUrl };
    const data = (await res.json()) as { models?: { name?: string; model?: string }[] };
    const models = (data.models ?? []).map((m) => m.name || m.model || '').filter(Boolean);
    return { ok: true, models, url: apiUrl };
  } catch {
    return { ok: false, models: [], url: apiUrl };
  } finally {
    if (tid) clearTimeout(tid);
  }
}

/**
 * A graphic for one card (improve per card): the AI only describes it (see DIAGRAM_RULE), Merkora draws it.
 * Small request – the card text in, one short description out.
 */
export async function diagramForCard(front: string, back: string, kind?: string, opts?: { bypassCache?: boolean }): Promise<Diagram> {
  const uiLang = getState().data.settings.uiLang ?? 'de';
  const cacheKey = aiCacheKey({
    kind: 'diagramForCard',
    content: `${front.trim()}\n---\n${back.trim()}`,
    mode: kind?.trim() || 'auto',
    uiLang,
  });
  if (!opts?.bypassCache) {
    const cached = await aiCacheGet<Diagram>(cacheKey);
    const parsedCached = cached ? parseDiagram(cached) : null;
    if (parsedCached) return parsedCached;
  }
  const raw = await completeJson<Record<string, unknown>>(
    `Du veranschaulichst Lernkarten mit einer bildhaften Grafik im Studyflix-Erklärvideo-Stil (bevorzugt scene, forces, callout, layers, plot oder Bild-compare mit "icon" statt trockener Textkästen). ${LANG_RULE}
${DIAGRAM_RULE}
Antworte nur mit dem einen Grafik-Objekt (z. B. {"type":"scene",...} oder {"type":"callout",...}), ohne "diagram"-Hülle.`,
    `Beschreibe eine bildhafte Grafik, die diese Karte am besten veranschaulicht${kind ? ` – als Art „${kind}“ ("type":"${DIAGRAM_KINDS.find((k) => k.label === kind)?.id ?? ''}")` : ''}.\n\nFrage: ${front}\nAntwort: ${back}`,
    1200,
  );
  const d = parseDiagram((raw as { diagram?: unknown }).diagram ?? raw);
  if (!d) throw new AiError('Die KI hat keine brauchbare Grafik beschrieben. Versuch es noch einmal oder wähle eine andere Art.');
  void aiCacheSet(cacheKey, 'diagramForCard', d);
  return d;
}

export type CardImprovement = { rewrite: { front: string; back: string }; mnemonic: string; split: { front: string; back: string }[] };

/** A card that is forgotten again and again: clearer wording, a memory hook, or smaller cards. */
export async function improveCard(front: string, back: string, lapses: number): Promise<CardImprovement> {
  const r = await completeJson<Partial<CardImprovement>>(
    `Du hilfst bei einer Lernkarte, die jemand immer wieder vergisst (${lapses}× vergessen). ${LANG_RULE}
Schlage drei Wege vor:
- "rewrite": dieselbe Karte klarer – eindeutige, konkrete Frage, kurze Antwort mit dem Kern zuerst.
- "mnemonic": eine kurze, einprägsame Eselsbrücke oder ein Bild zum Merken (1–2 Sätze).
- "split": 2–3 kleinere Karten, die zusammen dasselbe abfragen (je eine Sache pro Karte).
${TERM_RULE}
${FORMULA_RULE}${boldOn() ? '\n' + EMPHASIS_RULE : ''}
Format: {"rewrite":{"front":"...","back":"..."},"mnemonic":"...","split":[{"front":"...","back":"..."}]}`,
    `Frage: ${front}\nAntwort: ${back}`,
    1500,
    'chat',
  );
  const pair = (x: unknown) => {
    const o = (x ?? {}) as { front?: unknown; back?: unknown };
    return { front: String(o.front ?? '').trim(), back: String(o.back ?? '').trim() };
  };
  const rewrite = pair(r.rewrite);
  const split = (Array.isArray(r.split) ? r.split : []).map(pair).filter((p) => p.front && p.back).slice(0, 4);
  const mnemonic = String(r.mnemonic ?? '').trim();
  if (!rewrite.front && !mnemonic && !split.length) throw new AiError('Die KI hat keinen brauchbaren Vorschlag geliefert. Versuch es noch einmal.');
  return { rewrite, mnemonic, split };
}

/** A mind map of the whole material: centre, 3–8 branches with up to 5 points each (drawn by Merkora). */
export async function mindmapFor(deckName: string, material: string): Promise<Diagram> {
  const raw = await completeJson<Record<string, unknown>>(
    `Du erstellst aus Lernmaterial eine übersichtliche Mindmap zum Lernen. ${LANG_RULE}
Die Mitte ist das Thema. 3–8 Äste sind die Hauptthemen in sinnvoller Reihenfolge, jeder mit 2–5 kurzen Unterpunkten (Stichworte, höchstens 6 Wörter, keine Sätze).
Optional "icons":{"Beschriftung":"symbol"} für einige Äste; erlaubte Symbole: ${ICON_NAMES.join(', ')}.
Format: {"center":"…","branches":[{"label":"…","children":["…","…"]}],"icons":{}}`,
    `Deck: ${deckName}\n\nLernmaterial:\n${material}`,
    2000,
  );
  const d = parseDiagram({ ...raw, type: 'mindmap' });
  if (!d) throw new AiError('Die KI hat keine brauchbare Mindmap geliefert. Versuch es noch einmal.');
  return d;
}

/** Bold key words on AI cards (setting, on by default). */
export const boldOn = () => true;

/** A new version of one card about the same topic (optionally with a wish like "kürzer"), from the matching material. */
export async function regenerateCard(
  front: string,
  back: string,
  material: string,
  wish: string,
  graphic = false,
): Promise<{ front: string; back: string; diagram?: Diagram }> {
  const r = await completeJson<{ front?: unknown; back?: unknown; diagram?: unknown }>(
    `Du schreibst eine Lernkarte neu – zum selben Thema, aber besser: eine präzise Frage und eine kurze, vollständige Antwort (max. 2–3 Sätze). ${LANG_RULE}
${TERM_RULE}
${FORMULA_RULE}${boldOn() ? '\n' + EMPHASIS_RULE : ''}${graphic ? '\n' + DIAGRAM_RULE : ''}
Format: {"front":"...","back":"..."${graphic ? ',"diagram":{…} (optional)' : ''}}`,
    `Bisherige Karte:\nFrage: ${front}\nAntwort: ${back}${wish.trim() ? `\n\nWunsch (hat Vorrang): ${wish.trim()}` : ''}${material ? `\n\nPassendes Lernmaterial:\n${material}` : ''}`,
    graphic ? 1400 : 900,
    'chat',
  );
  const f = String(r.front ?? '').trim(), b = String(r.back ?? '').trim();
  if (!f || !b) throw new AiError('Die KI hat keine brauchbare Karte geliefert. Versuch es noch einmal.');
  const diagram = graphic && r.diagram ? (parseDiagram(r.diagram) ?? undefined) : undefined;
  return { front: f, back: b, diagram };
}

/** A short explanation of a term of the mind map, in the context of the deck and its branch. */
export async function explainTerm(
  term: string,
  branch: string,
  deckName: string,
  material: string,
  opts?: { bypassCache?: boolean },
): Promise<string> {
  const uiLang = getState().data.settings.uiLang ?? 'de';
  const cacheKey = aiCacheKey({
    kind: 'explainTerm',
    content: `${term.trim()}\n${branch.trim()}\n${deckName.trim()}\n${material.trim()}`,
    mode: 'default',
    uiLang,
  });
  if (!opts?.bypassCache) {
    const cached = await aiCacheGet<string>(cacheKey);
    if (cached) return cached;
  }
  const reply = await complete(
    [
      {
        role: 'user',
        content: `Erkläre kurz das Unterthema „${term}“${branch && branch !== term ? ` (gehört zu „${branch}“)` : ''} aus dem Deck „${deckName}“: 3–5 Sätze, verständlich, mit einem kleinen Beispiel, und wie es mit dem übergeordneten Thema zusammenhängt. Stütze dich auf den Kontext aus dem Deck unten und erkläre den Begriff so, wie er in diesem Deck gemeint ist. Gibt der Kontext wenig her, erkläre ihn fachlich passend zum Thema des Decks. Schreibe nie, dass du keinen Zugriff auf das Deck hast. Markdown erlaubt, keine Überschrift.${material ? `\n\nKontext aus dem Deck:\n${material}` : ''}`,
      },
    ],
    { system: `Du bist Pip, ein geduldiger Lerntutor. ${LANG_RULE}`, maxTokens: 700, purpose: 'chat' },
  );
  if (reply.trim()) void aiCacheSet(cacheKey, 'explainTerm', reply);
  return reply;
}

/** Anti-Leech: creates one crisp comparison flashcard + mnemonic distinguishing two frequently confused cards. */
export async function compareCards(
  cardA: { front: string; back: string },
  cardB: { front: string; back: string },
): Promise<{ front: string; back: string; hint: string }> {
  const r = await completeJson<{ front?: unknown; back?: unknown; hint?: unknown }>(
    `Du erstellst eine glasklare Vergleichs-Lernkarte, um zwei häufig verwechselte Konzepte dauerhaft auseinanderzuhalten. ${LANG_RULE}
- "front": kurze, konkrete Unterscheidungsfrage (z. B. "Worin unterscheiden sich X und Y?").
- "back": ultraklare Gegenüberstellung in 2–4 knappen Stichpunkten (mit **Fettung** der Schlüsselwörter).
- "hint": eine einprägsame 1-Satz-Eselsbrücke zum Auseinanderhalten.
Format: {"front":"...","back":"...","hint":"..."}`,
    `Karte 1:\nF: ${cardA.front}\nA: ${cardA.back}\n\nKarte 2:\nF: ${cardB.front}\nA: ${cardB.back}`,
    700,
    'chat',
  );
  const front = String(r.front ?? '').trim();
  const back = String(r.back ?? '').trim();
  const hint = String(r.hint ?? '').trim();
  if (!front || !back) throw new AiError('Die KI konnte keine Vergleichskarte erstellen. Versuch es noch einmal.');
  return { front, back, hint };
}

/** Anti-Leech: 2-sentence everyday analogy from Pip when a learner hits "Nicht verstanden". */
export async function quickAnalogy(front: string, back: string, opts?: { bypassCache?: boolean }): Promise<string> {
  const uiLang = getState().data.settings.uiLang ?? 'de';
  const cacheKey = aiCacheKey({
    kind: 'quickAnalogy',
    content: `${front.trim()}\n---\n${back.trim()}`,
    mode: 'default',
    uiLang,
  });
  if (!opts?.bypassCache) {
    const cached = await aiCacheGet<string>(cacheKey);
    if (cached) return cached;
  }
  const reply = await complete(
    [
      {
        role: 'user',
        content: `Erkläre diese Lernkarte mit einer bildhaften, einprägsamen Alltagsanalogie in genau 2–3 kurzen Sätzen (kein Vorspann, kein Fachchinesisch):\n\nFrage: ${front}\nAntwort: ${back}`,
      },
    ],
    { system: `Du bist Pip, ein bildhafter Lerntutor. ${LANG_RULE}`, maxTokens: 260, purpose: 'chat' },
  );
  if (reply.trim()) void aiCacheSet(cacheKey, 'quickAnalogy', reply);
  return reply;
}

/** Explains or illustrates a user-highlighted text passage in 2–4 clear sentences (SelectionPipBar). */
export async function askPipSelection(
  snippet: string,
  mode: 'explain' | 'example',
  context?: string,
  opts?: { bypassCache?: boolean },
): Promise<string> {
  const clean = snippet.trim().slice(0, 500);
  const cleanCtx = context?.trim().slice(0, 300) ?? '';
  const uiLang = getState().data.settings.uiLang ?? 'de';
  const cacheKey = aiCacheKey({
    kind: 'askPipSelection',
    content: cleanCtx ? `${clean}\n---\n${cleanCtx}` : clean,
    mode,
    uiLang,
  });
  if (!opts?.bypassCache) {
    const cached = await aiCacheGet<string>(cacheKey);
    if (cached) return cached;
  }
  const ctxLine = cleanCtx ? `\nKontext (Ausschnitt): ${cleanCtx}` : '';
  const prompt =
    mode === 'example'
      ? `Gib mir ein anschauliches, konkretes Alltagsbeispiel oder eine bildhafte Analogie für diese markierte Stelle in 2–3 kurzen Sätzen (kein Vorspann):\n\n„${clean}“${ctxLine}`
      : `Erkläre mir diese markierte Stelle einfach, präzise und ohne Fachchinesisch in 2–4 kurzen Sätzen (optional 1 fetter Merksatz am Ende, kein Vorspann):\n\n„${clean}“${ctxLine}`;
  const reply = await complete([{ role: 'user', content: prompt }], {
    system: `Du bist Pip, ein klarer, motivierender Lerntutor. ${LANG_RULE}`,
    maxTokens: 280,
    purpose: 'chat',
  });
  if (reply.trim()) void aiCacheSet(cacheKey, 'askPipSelection', reply);
  return reply;
}

/**
 * Token-efficient batch generator for Transfer-Check variants of mature cards (5–8 cards in ONE call, cached permanently).
 */
export async function transferQuestionsBatch(
  cards: { id: string; front: string; back: string }[],
): Promise<Record<string, { q: string; a: string; kind: 'apply' | 'spot_error' }>> {
  if (!cards.length) return {};
  const batch = cards.slice(0, 8);
  const list = batch.map((c, i) => `[${i + 1}] id=${c.id}\nF: ${c.front.slice(0, 180)}\nA: ${c.back.slice(0, 240)}`).join('\n\n');
  const r = await completeJson<{ items?: unknown }>(
    `Du erstellst zu bestehenden Lernkarten jeweils EINE kurze Transfer-Prüffrage, damit echtes Verständnis statt Mustererkennung getestet wird. ${LANG_RULE}
Wechsle ab zwischen:
- "apply": kurzes Alltags-/Fallbeispiel (1–2 Sätze), bei dem man das Konzept anwenden muss.
- "spot_error": eine plausibel klingende Aussage mit EINEM fachlichen Fehler, den der Lernende finden soll.
Antworte ausschließlich als JSON:
{"items":[{"id":"...","kind":"apply","q":"...","a":"Knappe, klare Lösung (1–2 Sätze)"}]}`,
    list,
    batch.length * 150 + 250,
    'chat',
  );
  const out: Record<string, { q: string; a: string; kind: 'apply' | 'spot_error' }> = {};
  const validIds = new Set(batch.map((c) => c.id));
  for (const item of Array.isArray(r.items) ? r.items : []) {
    const o = (item ?? {}) as { id?: unknown; kind?: unknown; q?: unknown; a?: unknown };
    const id = String(o.id ?? '').trim();
    const q = String(o.q ?? '').trim();
    const a = String(o.a ?? '').trim();
    const kind = o.kind === 'spot_error' ? 'spot_error' : 'apply';
    if (validIds.has(id) && q && a) out[id] = { q, a, kind };
  }
  return out;
}
