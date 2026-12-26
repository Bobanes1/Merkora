/**
 * Opt-in client-side Privacy Gate / PII-Guard ("Datenschutz-Schleuse").
 *
 * CRITICAL: OFF by default (`false`). Only active when the user explicitly toggles it ON in Settings.
 * Pure, fast client-side detection & reversible placeholder anonymization for:
 * - E-Mail addresses (`[E-MAIL-1]`)
 * - IBANs (`[IBAN-1]`)
 * - Phone numbers (`[TELEFON-1]`)
 * - German/Swiss matriculation / student IDs (`[MATRIKEL-1]`)
 * - Explicit personal name labels (`Patient:`, `Name:`, `Schüler:`, … -> `[NAME-1]`)
 */
import { useSyncExternalStore } from 'react';
import type { ChatMsg } from './store';

export type PiiCategory = 'email' | 'iban' | 'phone' | 'matrikel' | 'name';

export type PiiMatch = {
  category: PiiCategory;
  value: string;
  start: number;
  end: number;
  label: string;
};

export type PiiAnonymizeResult = {
  text: string;
  matches: PiiMatch[];
  /** Maps placeholder (e.g. "[E-MAIL-1]") back to the original value. */
  map: Record<string, string>;
  counts: Record<PiiCategory, number>;
};

export type PiiGuardDecision = 'anonymize' | 'switch-local' | 'send-raw' | 'cancel';

export type PiiGuardPromptInfo = {
  purpose: 'gen' | 'chat';
  provider: string;
  model: string;
  matches: PiiMatch[];
  summary: string;
};

export type PiiGuardPromptHandler = (info: PiiGuardPromptInfo) => Promise<PiiGuardDecision>;

const PII_GUARD_KEY = 'merkora.piiGuard.enabled.v1';

const CATEGORY_META: Record<PiiCategory, { token: string; singular: string; plural: string }> = {
  email: { token: 'E-MAIL', singular: 'E-Mail', plural: 'E-Mails' },
  iban: { token: 'IBAN', singular: 'IBAN', plural: 'IBANs' },
  phone: { token: 'TELEFON', singular: 'Telefonnummer', plural: 'Telefonnummern' },
  matrikel: { token: 'MATRIKEL', singular: 'Matrikelnummer', plural: 'Matrikelnummern' },
  name: { token: 'NAME', singular: 'Name', plural: 'Namen' },
};

const listeners = new Set<() => void>();
let promptHandler: PiiGuardPromptHandler | null = null;

function emit() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* ignore */
    }
  });
}

/** Returns whether the opt-in PII-Guard is enabled (strictly `false` by default). */
export function isPiiGuardEnabled(storage?: Storage): boolean {
  const s = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!s) return false;
  try {
    return s.getItem(PII_GUARD_KEY) === '1';
  } catch {
    return false;
  }
}

/** Explicitly enables or disables the PII-Guard in localStorage. */
export function setPiiGuardEnabled(enabled: boolean, storage?: Storage): void {
  const s = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!s) return;
  try {
    if (enabled) s.setItem(PII_GUARD_KEY, '1');
    else s.removeItem(PII_GUARD_KEY);
  } catch {
    /* ignore */
  }
  emit();
}

export function subscribePiiGuard(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function usePiiGuardEnabled(): boolean {
  return useSyncExternalStore(subscribePiiGuard, () => isPiiGuardEnabled(), () => false);
}

/**
 * Registers an optional interactive prompt handler (e.g. in ChatPanel or a modal) so the user can
 * pick 1-click Anonymize, Switch to Merkora Lokal, Send unmodified, or Cancel before cloud transmission.
 */
export function setPiiGuardHandler(handler: PiiGuardPromptHandler | null): () => void {
  promptHandler = handler;
  return () => {
    if (promptHandler === handler) promptHandler = null;
  };
}

export function getPiiGuardHandler(): PiiGuardPromptHandler | null {
  return promptHandler;
}

/** True when the target provider sends data to an external cloud server (NOT Merkora Lokal / localhost). */
export function isCloudProvider(provider: string, baseUrl?: string): boolean {
  if (provider === 'local') return false;
  if (provider === 'custom') {
    const u = (baseUrl ?? '').trim().toLowerCase();
    if (!u || /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0|192\.168\.|10\.)/i.test(u)) {
      return false;
    }
  }
  return true;
}

const PLACEHOLDER_RE = /^\[(?:E-MAIL|IBAN|TELEFON|MATRIKEL|NAME)-\d+\]$/;

function countDigits(s: string): number {
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 48 && c <= 57) n++;
  }
  return n;
}

/** Fast, pure client-side PII detector for E-Mails, IBANs, phone numbers, matriculation IDs & labelled names. */
export function detectPii(text: string): PiiMatch[] {
  if (!text || text.length < 4) return [];
  const raw: PiiMatch[] = [];

  // 1. E-Mail addresses
  const emailRe = /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,24}\b/g;
  for (const m of text.matchAll(emailRe)) {
    const val = m[0];
    const start = m.index ?? -1;
    if (start < 0) continue;
    raw.push({ category: 'email', value: val, start, end: start + val.length, label: CATEGORY_META.email.singular });
  }

  // 2. IBANs (DE, AT, CH and European SEPA IBANs, with or without spaces/hyphens)
  const ibanRe = /\b[A-Z]{2}\d{2}(?:[ -]?[A-Z0-9]{4}){2,7}(?:[ -]?[A-Z0-9]{1,4})?\b/g;
  for (const m of text.matchAll(ibanRe)) {
    const val = m[0];
    const start = m.index ?? -1;
    if (start < 0) continue;
    const compact = val.replace(/[ -]/g, '');
    if (compact.length < 15 || compact.length > 34) continue;
    if (countDigits(compact) < 8) continue;
    raw.push({ category: 'iban', value: val, start, end: start + val.length, label: CATEGORY_META.iban.singular });
  }

  // 3. German & Swiss matriculation / student IDs (Matrikel-Nr., Matr.-Nr., Legi-Nr., Studenten-ID)
  const matrikelRe =
    /\b(?:Matrikel(?:-?\s?Nr\.?|nummer)|Matr\.?-?\s?Nr\.?|Student(?:en)?-?ID|Legi-?Nr\.?|Immatrikulations(?:-?Nr\.?|nummer))\s*[:#]?\s*([A-Z0-9][A-Z0-9-]{4,15})\b/gi;
  for (const m of text.matchAll(matrikelRe)) {
    const idVal = m[1];
    const fullStart = m.index ?? -1;
    if (fullStart < 0 || !idVal || countDigits(idVal) < 4) continue;
    const rel = m[0].lastIndexOf(idVal);
    if (rel < 0) continue;
    const start = fullStart + rel;
    raw.push({
      category: 'matrikel',
      value: idVal,
      start,
      end: start + idVal.length,
      label: CATEGORY_META.matrikel.singular,
    });
  }

  // 4. Phone numbers (international +49/+41/+43/..., labelled Tel./Mobil/Handy, or formatted DACH mobile)
  const intlPhoneRe = /(?<![A-Za-z0-9])(?:\+|00)(?:49|41|43|[1-9]\d{0,2})[\s./-]?(?:\(0\)|0)?[\s./-]?\d{2,5}(?:[\s./-]?\d{2,5}){1,4}\b/g;
  for (const m of text.matchAll(intlPhoneRe)) {
    const val = m[0].trim();
    const start = m.index ?? -1;
    if (start < 0) continue;
    const digits = countDigits(val);
    if (digits < 8 || digits > 15) continue;
    raw.push({ category: 'phone', value: val, start, end: start + val.length, label: CATEGORY_META.phone.singular });
  }

  const labelPhoneRe = /\b(?:Tel(?:efon)?\.?|Mobil|Handy|Phone|Fon|Fax)\s*[:.]?\s*(0\d{2,4}[\s./-]?\d{3,4}(?:[\s./-]?\d{2,5}){0,3})\b/gi;
  for (const m of text.matchAll(labelPhoneRe)) {
    const numVal = m[1]?.trim();
    const fullStart = m.index ?? -1;
    if (fullStart < 0 || !numVal) continue;
    const digits = countDigits(numVal);
    if (digits < 7 || digits > 15) continue;
    const rel = m[0].lastIndexOf(numVal);
    if (rel < 0) continue;
    const start = fullStart + rel;
    raw.push({ category: 'phone', value: numVal, start, end: start + numVal.length, label: CATEGORY_META.phone.singular });
  }

  const mobilePhoneRe = /(?<![A-Za-z0-9])(?:01[567]\d|07[6-9])[\s./-]\d{3,4}[\s./-]?\d{2,5}\b/g;
  for (const m of text.matchAll(mobilePhoneRe)) {
    const val = m[0].trim();
    const start = m.index ?? -1;
    if (start < 0) continue;
    const digits = countDigits(val);
    if (digits < 8 || digits > 13) continue;
    raw.push({ category: 'phone', value: val, start, end: start + val.length, label: CATEGORY_META.phone.singular });
  }

  // 5. Explicit personal name labels (Patient:, Name:, Schüler:, Student:, Klient:, Proband:, ...)
  const nameRe =
    /\b(?:Patient(?:in)?|Name|Vor-?\s?und\s+Nachname|Nachname|Vorname|Schüler(?:in)?|Student(?:in)?|Klient(?:in)?|Proband(?:in)?|Bewerber(?:in)?|Mitarbeiter(?:in)?|Kunde|Kundin)\s*:\s*([^\n,;()[\]{}|]{2,60})/gi;
  for (const m of text.matchAll(nameRe)) {
    const rawName = (m[1] ?? '').trim().replace(/[.!?]+$/, '').trim();
    const fullStart = m.index ?? -1;
    if (fullStart < 0 || !rawName || PLACEHOLDER_RE.test(rawName)) continue;
    // Must look like a personal name (1–4 words, starts with a letter, no digits)
    if (/\d/.test(rawName)) continue;
    const words = rawName.split(/\s+/).filter(Boolean);
    if (words.length < 1 || words.length > 4) continue;
    if (!/^\p{Lu}/u.test(words[0])) continue;
    const rel = m[0].indexOf(m[1], m[0].indexOf(':'));
    if (rel < 0) continue;
    const leadWs = m[1].length - m[1].trimStart().length;
    const start = fullStart + rel + leadWs;
    raw.push({
      category: 'name',
      value: rawName,
      start,
      end: start + rawName.length,
      label: CATEGORY_META.name.singular,
    });
  }

  // Resolve overlaps: prefer earlier start, then longer match (and higher-specificity categories)
  const prio: Record<PiiCategory, number> = { email: 5, iban: 4, matrikel: 3, phone: 2, name: 1 };
  raw.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start) || prio[b.category] - prio[a.category]);

  const accepted: PiiMatch[] = [];
  let cursor = -1;
  for (const item of raw) {
    if (item.start < cursor) continue;
    accepted.push(item);
    cursor = item.end;
  }
  return accepted;
}

function createPlaceholderTracker() {
  const counts: Record<PiiCategory, number> = { email: 0, iban: 0, phone: 0, matrikel: 0, name: 0 };
  const valueToPlaceholder = new Map<string, string>();
  const map: Record<string, string> = {};

  const placeholderFor = (cat: PiiCategory, value: string): string => {
    const key = `${cat}:${value.trim().toLowerCase()}`;
    const existing = valueToPlaceholder.get(key);
    if (existing) return existing;
    counts[cat] += 1;
    const ph = `[${CATEGORY_META[cat].token}-${counts[cat]}]`;
    valueToPlaceholder.set(key, ph);
    map[ph] = value;
    return ph;
  };

  return { counts, map, placeholderFor };
}

function replaceMatches(text: string, matches: PiiMatch[], placeholderFor: (cat: PiiCategory, value: string) => string): string {
  if (!matches.length) return text;
  let out = '';
  let last = 0;
  for (const m of matches) {
    out += text.slice(last, m.start);
    out += placeholderFor(m.category, m.value);
    last = m.end;
  }
  out += text.slice(last);
  return out;
}

/** Replaces detected PII with clean reversible placeholders (`[E-MAIL-1]`, `[IBAN-1]`, `[MATRIKEL-1]`, `[NAME-1]`, `[TELEFON-1]`). */
export function anonymizePii(text: string): PiiAnonymizeResult {
  const matches = detectPii(text);
  const tracker = createPlaceholderTracker();
  const anonymized = replaceMatches(text, matches, tracker.placeholderFor);
  return {
    text: anonymized,
    matches,
    map: tracker.map,
    counts: tracker.counts,
  };
}

/** Reverses placeholders from `anonymizePii()` back to their original values locally. */
export function restorePii(text: string, map: Record<string, string>): string {
  let out = text;
  for (const [placeholder, original] of Object.entries(map)) {
    if (placeholder && out.includes(placeholder)) {
      out = out.split(placeholder).join(original);
    }
  }
  return out;
}

/** Formats a concise German summary of detected PII items (e.g. "1 E-Mail, 1 IBAN, 2 Namen"). */
export function summarizePiiMatches(matches: PiiMatch[]): string {
  const byCat: Record<PiiCategory, Set<string>> = {
    email: new Set(),
    iban: new Set(),
    phone: new Set(),
    matrikel: new Set(),
    name: new Set(),
  };
  for (const m of matches) byCat[m.category].add(m.value.trim().toLowerCase());
  const parts: string[] = [];
  for (const cat of ['email', 'iban', 'matrikel', 'phone', 'name'] as PiiCategory[]) {
    const n = byCat[cat].size;
    if (n > 0) parts.push(`${n} ${n === 1 ? CATEGORY_META[cat].singular : CATEGORY_META[cat].plural}`);
  }
  return parts.join(', ');
}

export type GuardPayloadResult =
  | { action: 'pass'; system?: string; messages: ChatMsg[] }
  | { action: 'anonymized'; system?: string; messages: ChatMsg[]; map: Record<string, string>; matches: PiiMatch[] }
  | { action: 'switch-local'; system?: string; messages: ChatMsg[]; matches: PiiMatch[] }
  | { action: 'cancel'; matches: PiiMatch[] };

/**
 * Checks outgoing cloud AI payloads when PII-Guard is explicitly enabled.
 * - Immediately passes when PII-Guard is OFF (default) or target provider is local.
 * - If an interactive handler is registered, asks the user (Anonymize / Switch to Merkora Lokal / Send / Cancel).
 * - Otherwise auto-anonymizes with reversible placeholders before sending to the cloud.
 */
export async function guardCloudPayload(params: {
  purpose: 'gen' | 'chat';
  provider: string;
  model: string;
  baseUrl?: string;
  system?: string;
  messages: ChatMsg[];
  skipPrompt?: boolean;
}): Promise<GuardPayloadResult> {
  if (!isPiiGuardEnabled() || !isCloudProvider(params.provider, params.baseUrl)) {
    return { action: 'pass', system: params.system, messages: params.messages };
  }

  const sysMatches = params.system ? detectPii(params.system) : [];
  const msgMatches = params.messages.map((m) => (m.role === 'user' ? detectPii(m.content) : []));
  const allMatches = [...sysMatches, ...msgMatches.flat()];
  if (allMatches.length === 0) {
    return { action: 'pass', system: params.system, messages: params.messages };
  }

  let decision: PiiGuardDecision = 'anonymize';
  if (!params.skipPrompt && promptHandler) {
    decision = await promptHandler({
      purpose: params.purpose,
      provider: params.provider,
      model: params.model,
      matches: allMatches,
      summary: summarizePiiMatches(allMatches),
    });
  }

  if (decision === 'cancel') return { action: 'cancel', matches: allMatches };
  if (decision === 'send-raw') return { action: 'pass', system: params.system, messages: params.messages };
  if (decision === 'switch-local') return { action: 'switch-local', system: params.system, messages: params.messages, matches: allMatches };

  const tracker = createPlaceholderTracker();
  const nextSystem = params.system ? replaceMatches(params.system, sysMatches, tracker.placeholderFor) : params.system;
  const nextMessages = params.messages.map((m, i) =>
    msgMatches[i].length > 0 ? { ...m, content: replaceMatches(m.content, msgMatches[i], tracker.placeholderFor) } : m,
  );
  return {
    action: 'anonymized',
    system: nextSystem,
    messages: nextMessages,
    map: tracker.map,
    matches: allMatches,
  };
}
