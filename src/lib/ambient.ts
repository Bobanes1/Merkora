/**
 * Calm sounds and music for learning – hybrid studio engine (100 % offline):
 * - Real curated stereo audio recordings (/audio/ambient/*.mp3) with seamless equal-power crossfade looping
 *   for natural environments, places & focus sounds where real acoustics shine
 * - Real multi-sampled Yamaha C5 Grand Piano (Salamander V3) for Sanftes Klavier & Lo-Fi Beats
 * - Pure mathematical Web Audio synthesis for infinite non-repeating noise (brown/pink/white) & evolving ambient pads
 * One engine for the whole app: keeps playing across pages; mix several sounds at once.
 */
import { useSyncExternalStore } from 'react';
import { createAudioContext } from './audioCtx';
import { playSampledGrandNote, preloadPianoSamples } from './musicAudio';

export type SoundId =
  | 'rain'
  | 'storm'
  | 'ocean'
  | 'stream'
  | 'fire'
  | 'wind'
  | 'birds'
  | 'night'
  | 'cafe'
  | 'library'
  | 'train'
  | 'keyboard'
  | 'brown'
  | 'pink'
  | 'white'
  | 'pad'
  | 'piano'
  | 'lofi'
  | 'classical';
export type SoundGroup = 'natur' | 'rauschen' | 'musik';
export const SOUNDS: { id: SoundId; label: string; group: SoundGroup; hint: string; real?: boolean }[] = [
  { id: 'rain', label: 'Regen am Fenster', group: 'natur', hint: 'echte Aufnahme – warmer Landregen auf Glas', real: true },
  { id: 'storm', label: 'Gewitter', group: 'natur', hint: 'echte Aufnahme – Regen & ferner Donner', real: true },
  { id: 'ocean', label: 'Meeresrauschen', group: 'natur', hint: 'echte Aufnahme – sanfte Meereswellen', real: true },
  { id: 'stream', label: 'Bach', group: 'natur', hint: 'echte Aufnahme – plätschernder Gebirgsbach', real: true },
  { id: 'fire', label: 'Kaminfeuer', group: 'natur', hint: 'echte Aufnahme – knisterndes Holzfeuer', real: true },
  { id: 'wind', label: 'Wind in Bäumen', group: 'natur', hint: 'echte Aufnahme – sanftes Blätterrascheln', real: true },
  { id: 'birds', label: 'Vogelgezwitscher', group: 'natur', hint: 'echte Aufnahme – Morgen im Wald', real: true },
  { id: 'night', label: 'Sommernacht', group: 'natur', hint: 'echte Aufnahme – Grillen & Abendstimmung', real: true },
  { id: 'library', label: 'Bibliothek', group: 'rauschen', hint: 'echte Aufnahme – ruhiger Lesesaal & Blättern', real: true },
  { id: 'cafe', label: 'Café', group: 'rauschen', hint: 'echte Aufnahme – gemütliches Kaffeehaus-Ambiente', real: true },
  { id: 'train', label: 'Zugfahrt', group: 'rauschen', hint: 'echte Aufnahme – gleichmäßiges Gleisrollen', real: true },
  { id: 'keyboard', label: 'Tastatur', group: 'rauschen', hint: 'echte Aufnahme – ruhiges Tippen im Fokus', real: true },
  { id: 'brown', label: 'Braunes Rauschen', group: 'rauschen', hint: 'tief und weich – gut gegen Ablenkung' },
  { id: 'pink', label: 'Rosa Rauschen', group: 'rauschen', hint: 'ausgewogen, wie ein Wasserfall' },
  { id: 'white', label: 'Weißes Rauschen', group: 'rauschen', hint: 'hell, überdeckt Geräusche' },
  { id: 'lofi', label: 'Lo-Fi Beats', group: 'musik', hint: 'Study-Radio – wechselnde Jazz-Tracks, Bass, Melodien & Vinyl', real: true },
  { id: 'piano', label: 'Sanftes Klavier', group: 'musik', hint: 'echter Yamaha-Flügel – ruhige Felt-Piano-Kompositionen', real: true },
  { id: 'classical', label: 'Klassische Musik', group: 'musik', hint: 'Konzertflügel & Kammerstreicher – wechselnde Klassik-Sätze', real: true },
  { id: 'pad', label: 'Ruhige Klänge', group: 'musik', hint: 'langsame, warme Akkorde' },
];
export const GROUP_LABEL: Record<SoundGroup, string> = { natur: 'Natur', rauschen: 'Orte & Rauschen', musik: 'Musik' };

/** Bundled offline stereo studio recordings (/audio/ambient/*.mp3). */
export const REAL_SOUND_URL: Partial<Record<SoundId, string>> = {
  rain: '/audio/ambient/rain.mp3',
  storm: '/audio/ambient/storm.mp3',
  ocean: '/audio/ambient/ocean.mp3',
  stream: '/audio/ambient/stream.mp3',
  fire: '/audio/ambient/fire.mp3',
  wind: '/audio/ambient/wind.mp3',
  birds: '/audio/ambient/birds.mp3',
  night: '/audio/ambient/night.mp3',
  cafe: '/audio/ambient/cafe.mp3',
  library: '/audio/ambient/library.mp3',
  train: '/audio/ambient/train.mp3',
  keyboard: '/audio/ambient/keyboard.mp3',
};

type Mix = Partial<Record<SoundId, number>>;
type State = { playing: Mix; master: number; timerEnd: number | null; paused: boolean };
let state: State = { playing: {}, master: 0.7, timerEnd: null, paused: false };
const listeners = new Set<() => void>();
const set = (s: Partial<State>) => {
  state = { ...state, ...s };
  listeners.forEach((l) => l());
};
export function useAmbient() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    () => state,
  );
}
export const ambientState = () => state;

// ---------- audio graph ----------
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let reverbIn: GainNode | null = null;
let reverbOut: GainNode | null = null;
const DUCK_FACTOR = 0.125; // -18 dB (~0.12× gain) while TTS/mic is active
let duckDepth = 0;
const REVERB_VOICES = new Set<SoundId>(['birds', 'pad', 'piano', 'classical', 'lofi']);
let suspendTimer: ReturnType<typeof setTimeout> | null = null;
function cancelSuspend() {
  if (suspendTimer !== null) {
    clearTimeout(suspendTimer);
    suspendTimer = null;
  }
}
function scheduleSuspendIfIdle() {
  if (Object.keys(voices).length > 0 || !ctx) return;
  cancelSuspend();
  suspendTimer = setTimeout(() => {
    suspendTimer = null;
    if (Object.keys(voices).length === 0 && ctx && ctx.state === 'running') {
      void ctx.suspend().catch(() => undefined);
    }
  }, 1500);
}
export function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    try {
      ctx = createAudioContext();
    } catch {
      return null;
    }
  }
  cancelSuspend();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}
/** Measures what comes out: loudness, peaks and where the sound sits in pitch (for checks and the level display). */
let meter: AnalyserNode | null = null;
export function outputLevels(): { rms: number; peak: number; centroid: number } | null {
  if (!meter || !ctx) return null;
  const wave = new Float32Array(meter.fftSize);
  meter.getFloatTimeDomainData(wave);
  let sum = 0;
  let peak = 0;
  for (const v of wave) {
    sum += v * v;
    peak = Math.max(peak, Math.abs(v));
  }
  const spec = new Float32Array(meter.frequencyBinCount);
  meter.getFloatFrequencyData(spec);
  let num = 0;
  let den = 0;
  spec.forEach((db, i) => {
    const p = Math.pow(10, db / 10);
    num += p * ((i * ctx!.sampleRate) / meter!.fftSize);
    den += p;
  });
  return { rms: Math.sqrt(sum / wave.length), peak, centroid: den ? num / den : 0 };
}

function masterOut(): GainNode | null {
  const c = audioContext();
  if (!c) return null;
  if (!master) {
    master = c.createGain();
    master.gain.value = perceptualGain(state.master) * (duckDepth > 0 ? DUCK_FACTOR : 1);
    meter = c.createAnalyser();
    meter.fftSize = 4096;
    master.connect(meter);
    meter.connect(c.destination);
    // a small reverb (two feedback delays through a soft filter) for the music
    reverbIn = c.createGain();
    reverbIn.gain.value = 0.42;
    reverbOut = c.createGain();
    reverbOut.gain.value = 1;
    reverbOut.connect(master);
    for (const [t, fb] of [
      [0.137, 0.55],
      [0.211, 0.5],
    ] as const) {
      const d = c.createDelay(1);
      d.delayTime.value = t;
      const g = c.createGain();
      g.gain.value = fb;
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2400;
      reverbIn.connect(d);
      d.connect(lp);
      lp.connect(g);
      g.connect(d);
      lp.connect(reverbOut);
    }
  }
  return master;
}

/** Noise buffers (white, pink, brown) – 4 s, looped. */
const buffers: Partial<Record<'white' | 'pink' | 'brown', AudioBuffer>> = {};
function noise(kind: 'white' | 'pink' | 'brown'): AudioBuffer {
  const c = audioContext()!;
  if (buffers[kind]) return buffers[kind]!;
  const len = c.sampleRate * 4;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'white') d[i] = w * 0.5;
    else if (kind === 'pink') {
      // Paul Kellet's pink noise filter
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    } else {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    }
  }
  buffers[kind] = buf;
  return buf;
}

type Voice = { gain: GainNode; wet: GainNode; stop: () => void };
const voices: Partial<Record<SoundId, Voice>> = {};

function loopNoise(c: AudioContext, kind: 'white' | 'pink' | 'brown', out: AudioNode) {
  const src = c.createBufferSource();
  src.buffer = noise(kind);
  src.loop = true;
  src.connect(out);
  src.start();
  return src;
}
function filter(c: AudioContext, type: BiquadFilterType, freq: number, q = 0.7) {
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  return f;
}
function lfo(c: AudioContext, rate: number, depth: number, target: AudioParam) {
  const o = c.createOscillator();
  o.frequency.value = rate;
  const g = c.createGain();
  g.gain.value = depth;
  o.connect(g);
  g.connect(target);
  o.start();
  return o;
}
/** Runs `tick` every 100 ms (for sounds made of single events: crackling, birds, notes …). */
function every(tick: () => void, ms = 100) {
  const t = window.setInterval(tick, ms);
  return () => window.clearInterval(t);
}
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** A short noise burst (crackle, drop). */
function burst(c: AudioContext, out: AudioNode, at: number, dur: number, freq: number, vol: number) {
  const src = c.createBufferSource();
  src.buffer = noise('white');
  const f = filter(c, 'bandpass', freq, 1.2);
  const g = c.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(f);
  f.connect(g);
  g.connect(out);
  src.start(at, Math.random() * 3);
  src.stop(at + dur + 0.05);
}
/** A soft tone with harmonics and decay (piano, bowl). */
function tone(c: AudioContext, out: AudioNode, at: number, freq: number, vol: number, decay: number, partials: [number, number][]) {
  for (const [mult, amp] of partials) {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq * mult;
    const g = c.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol * amp, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay * (mult > 2 ? 0.5 : 1));
    o.connect(g);
    g.connect(out);
    o.start(at);
    o.stop(at + decay + 0.1);
  }
}
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

/** Left/right placement (−1 … 1); without a StereoPanner in the browser simply in the middle. */
function panned(c: AudioContext, out: AudioNode, pan: number): AudioNode {
  if (typeof c.createStereoPanner !== 'function') return out;
  const p = c.createStereoPanner();
  p.pan.value = Math.max(-1, Math.min(1, pan));
  p.connect(out);
  return p;
}
/** A value that wanders slowly and randomly (smoothed) – makes a loop sound alive instead of mechanical. */
function wander(c: AudioContext, param: AudioParam, min: number, max: number, everySec: number, smooth: number) {
  param.setValueAtTime(rnd(min, max), c.currentTime);
  const t = window.setInterval(() => param.setTargetAtTime(rnd(min, max), c.currentTime, smooth), everySec * 1000);
  return () => window.clearInterval(t);
}
/** How many random events happen in `dt` seconds at `rate` per second (Poisson) – irregular like in nature. */
function poisson(rate: number, dt: number): number {
  let n = 0;
  let t = 0;
  for (;;) {
    t += -Math.log(1 - Math.random()) / rate;
    if (t > dt) return n;
    n++;
  }
}

/** Fire: a very short click from burning wood; a „pop“ is lower, a bit longer and throws a few sparks after it. */
function crackle(c: AudioContext, out: AudioNode, at: number, vol: number, pop: boolean) {
  const src = c.createBufferSource();
  src.buffer = noise('white');
  const hp = filter(c, 'highpass', pop ? rnd(500, 1100) : rnd(1800, 5000), 0.7);
  const g = c.createGain();
  const dur = pop ? rnd(0.012, 0.035) : rnd(0.0015, 0.007);
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(hp);
  hp.connect(g);
  g.connect(out);
  src.start(at, Math.random() * 3);
  src.stop(at + dur + 0.01);
  if (pop) for (let k = Math.floor(rnd(2, 6)); k > 0; k--) crackle(c, out, at + rnd(0.01, 0.15), vol * rnd(0.08, 0.3), false);
}

/** Brook: one tiny air bubble in water – a short tone whose pitch rises quickly (that is the „gurgle“). */
function bubble(c: AudioContext, out: AudioNode, at: number, f: number, vol: number) {
  const dur = 0.01 + 12 / f;
  const o = c.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(f, at);
  o.frequency.exponentialRampToValueAtTime(f * rnd(1.5, 2.4), at + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.0015);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g);
  g.connect(out);
  o.start(at);
  o.stop(at + dur + 0.01);
}

/** Birds: one tone with a pitch curve, soft envelope and a little vibrato. */
function birdNote(c: AudioContext, out: AudioNode, at: number, curve: number[], dur: number, vol: number, vib = 0) {
  const o = c.createOscillator();
  o.type = 'sine';
  o.frequency.setValueCurveAtTime(Float32Array.from(curve), at, dur);
  if (vib) {
    const m = c.createOscillator();
    m.frequency.value = rnd(25, 60);
    const mg = c.createGain();
    mg.gain.value = vib;
    m.connect(mg);
    mg.connect(o.frequency);
    m.start(at);
    m.stop(at + dur + 0.02);
  }
  const g = c.createGain();
  const a = Math.min(0.02, dur / 4);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol, at + a);
  g.gain.setValueAtTime(vol, at + dur - a);
  g.gain.linearRampToValueAtTime(0, at + dur);
  o.connect(g);
  g.connect(out);
  o.start(at);
  o.stop(at + dur + 0.02);
}
type Bird = { kind: 'trill' | 'whistle' | 'chirps' | 'call'; base: number; out: AudioNode; vol: number; next: number };
/** Sings one phrase of this bird; returns how long it lasts. */
function sing(c: AudioContext, b: Bird, at: number): number {
  const f = b.base * rnd(0.96, 1.04);
  if (b.kind === 'trill') {
    // fast warbling: many short notes, slowly falling
    const n = Math.floor(rnd(10, 22));
    for (let k = 0; k < n; k++) {
      const p = f * (1 - (k / n) * 0.18);
      birdNote(c, b.out, at + k * 0.045, [p * 1.08, p, p * 1.05], 0.03, b.vol * rnd(0.7, 1), p * 0.05);
    }
    return n * 0.045;
  }
  if (b.kind === 'whistle') {
    // a clear two- or three-tone whistle, gently slurred
    const tones = Math.random() < 0.5 ? [f, f * 1.26, f * 1.12] : [f * 1.2, f, f * 0.9, f * 1.05];
    const dur = rnd(0.35, 0.6);
    birdNote(c, b.out, at, tones, dur, b.vol, f * 0.008);
    if (Math.random() < 0.5) birdNote(c, b.out, at + dur + 0.12, tones, dur * 0.9, b.vol * 0.85, f * 0.008);
    return dur * 2.2;
  }
  if (b.kind === 'chirps') {
    // a series of quick chirps, each falling, the series getting lower
    const n = Math.floor(rnd(3, 7));
    let t = at;
    for (let k = 0; k < n; k++) {
      const p = f * (1 - k * 0.05);
      birdNote(c, b.out, t, [p * 1.45, p * 1.1, p * 0.92], rnd(0.05, 0.08), b.vol * rnd(0.75, 1));
      t += rnd(0.09, 0.15);
    }
    return t - at;
  }
  // call: two short rising notes („zi-zi“)
  for (let k = 0; k < 2; k++) birdNote(c, b.out, at + k * 0.16, [f * 0.9, f * 1.25], 0.09, b.vol);
  return 0.35;
}

// ---------- Real Studio Recording Seamless Crossfade Looper ----------
const REAL_BUF_CACHE_MAX = 3;
const realBufCache = new Map<string, Promise<AudioBuffer | null>>();

function loadRealBuffer(c: AudioContext, url: string): Promise<AudioBuffer | null> {
  if (typeof fetch === 'undefined') return Promise.resolve(null);
  const existing = realBufCache.get(url);
  if (existing) {
    // Refresh LRU order so recently used buffers stay cached
    realBufCache.delete(url);
    realBufCache.set(url, existing);
    return existing;
  }
  const p = fetch(url)
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .then((ab) => (ab ? c.decodeAudioData(ab) : null))
    .catch(() => null);
  realBufCache.set(url, p);
  while (realBufCache.size > REAL_BUF_CACHE_MAX) {
    const oldestKey = realBufCache.keys().next().value;
    if (oldestKey !== undefined) realBufCache.delete(oldestKey);
  }
  return p;
}

/**
 * Plays a real studio MP3 loop with overlapping equal-power crossfades (no click or seam ever).
 * Returns a stop function; falls back cleanly to `onFallback()` if the audio file cannot be decoded.
 */
function startRealLoop(c: AudioContext, url: string, out: AudioNode, gainScale = 1, onFallback?: () => () => void): () => void {
  let stopped = false;
  let timerId: number | undefined;
  let fallbackStop: (() => void) | null = null;
  const active = new Set<AudioBufferSourceNode>();

  const schedulePass = (buf: AudioBuffer, startAt: number, isFirst: boolean) => {
    if (stopped) return;
    const dur = buf.duration;
    // Crossfade up to 2.4s (never more than 35% of buffer length)
    const xfade = Math.min(2.4, Math.max(0.35, dur * 0.25));
    const step = Math.max(0.5, dur - xfade);

    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.setValueAtTime(isFirst ? gainScale : 0.0001, startAt);
    if (!isFirst) g.gain.linearRampToValueAtTime(gainScale, startAt + xfade);
    g.gain.setValueAtTime(gainScale, startAt + step);
    g.gain.linearRampToValueAtTime(0.0001, startAt + dur);

    src.connect(g).connect(out);
    src.start(startAt);
    src.stop(startAt + dur + 0.05);
    active.add(src);
    src.onended = () => active.delete(src);

    const nextAt = startAt + step;
    const waitMs = Math.max(100, (nextAt - c.currentTime - 0.35) * 1000);
    timerId = window.setTimeout(() => schedulePass(buf, Math.max(c.currentTime + 0.04, nextAt), false), waitMs);
  };

  void loadRealBuffer(c, url).then((buf) => {
    if (stopped) return;
    if (!buf || buf.duration < 0.8) {
      if (onFallback) fallbackStop = onFallback();
      return;
    }
    schedulePass(buf, c.currentTime + 0.02, true);
  });

  return () => {
    stopped = true;
    if (timerId !== undefined) window.clearTimeout(timerId);
    fallbackStop?.();
    active.forEach((s) => {
      try {
        s.stop();
      } catch {
        // already ended
      }
    });
    active.clear();
  };
}

function build(id: SoundId, c: AudioContext, out: GainNode, wet: GainNode): () => void {
  const realUrl = REAL_SOUND_URL[id];
  if (realUrl) {
    // Use real studio recording with seamless crossfade looping; fall back to synthesis only if unavailable
    return startRealLoop(c, realUrl, out, 0.92, () => buildSynth(id, c, out, wet));
  }
  return buildSynth(id, c, out, wet);
}

function buildSynth(id: SoundId, c: AudioContext, out: GainNode, wet: GainNode): () => void {
  const stops: (() => void)[] = [];
  const keep = (n: AudioScheduledSourceNode) => stops.push(() => n.stop());
  switch (id) {
    case 'white':
    case 'pink':
    case 'brown': {
      const lp = filter(c, 'lowpass', id === 'white' ? 9000 : 6000);
      lp.connect(out);
      keep(loopNoise(c, id, lp));
      break;
    }
    case 'rain':
    case 'storm': {
      const bp = filter(c, 'bandpass', 1400, 0.4);
      const hs = filter(c, 'highshelf', 4000);
      hs.gain.value = -6;
      bp.connect(hs);
      hs.connect(out);
      keep(loopNoise(c, 'pink', bp));
      // single drops on top
      stops.push(
        every(() => {
          const t = c.currentTime;
          for (let k = 0; k < 3; k++) if (Math.random() < 0.6) burst(c, out, t + Math.random() * 0.1, rnd(0.01, 0.03), rnd(2500, 6000), rnd(0.02, 0.06));
        }),
      );
      if (id === 'storm') {
        let next = c.currentTime + rnd(4, 10);
        stops.push(
          every(() => {
            if (c.currentTime < next) return;
            const src = c.createBufferSource();
            src.buffer = noise('brown');
            const lp = filter(c, 'lowpass', 140);
            const g = c.createGain();
            const at = c.currentTime + 0.05;
            g.gain.setValueAtTime(0, at);
            g.gain.linearRampToValueAtTime(0.9, at + rnd(0.3, 0.9));
            g.gain.exponentialRampToValueAtTime(0.0001, at + rnd(4, 7));
            src.connect(lp);
            lp.connect(g);
            g.connect(out);
            src.start(at, Math.random() * 2);
            src.stop(at + 8);
            next = c.currentTime + rnd(15, 35);
          }),
        );
      }
      break;
    }
    case 'ocean': {
      const lp = filter(c, 'lowpass', 700);
      const g = c.createGain();
      g.gain.value = 0.55;
      lp.connect(g);
      g.connect(out);
      keep(loopNoise(c, 'brown', lp));
      keep(loopNoise(c, 'pink', filter(c, 'lowpass', 900)));
      // waves: slow swelling of volume and brightness
      keep(lfo(c, 0.11, 0.4, g.gain));
      keep(lfo(c, 0.11, 400, lp.frequency));
      break;
    }
    case 'stream': {
      // the soft rushing of flowing water, never quite the same
      const bed = filter(c, 'bandpass', 900, 0.5);
      const bg = c.createGain();
      bg.gain.value = 0.25;
      bed.connect(bg);
      bg.connect(out);
      keep(loopNoise(c, 'pink', bed));
      stops.push(wander(c, bed.frequency, 600, 1300, 0.7, 0.5));
      stops.push(wander(c, bg.gain, 0.16, 0.3, 0.8, 0.5));
      // the gurgling: 30–60 tiny bubbles per second, spread left and right; bigger bubbles are lower and louder
      let flow = 45;
      stops.push(
        every(() => {
          const t = c.currentTime;
          if (Math.random() < 0.04) flow = rnd(30, 60);
          for (let k = poisson(flow, 0.1); k > 0; k--) {
            const f = Math.exp(rnd(Math.log(350), Math.log(1900)));
            const vol = Math.min(0.09, rnd(0.012, 0.04) * Math.sqrt(1200 / f));
            bubble(c, panned(c, out, rnd(-0.8, 0.8)), t + Math.random() * 0.1, f, vol);
          }
        }),
      );
      break;
    }
    case 'fire': {
      // the body of the flames: a deep, softly breathing roar
      const roarLp = filter(c, 'lowpass', 260);
      const roar = c.createGain();
      roar.gain.value = 0.25;
      roarLp.connect(roar);
      roar.connect(out);
      keep(loopNoise(c, 'brown', roarLp));
      stops.push(wander(c, roar.gain, 0.12, 0.35, 0.35, 0.25));
      stops.push(wander(c, roarLp.frequency, 180, 420, 0.5, 0.3));
      // the faint hiss of hot gas
      const hissBp = filter(c, 'bandpass', 3500, 0.6);
      const hiss = c.createGain();
      hiss.gain.value = 0.05;
      hissBp.connect(hiss);
      hiss.connect(out);
      keep(loopNoise(c, 'pink', hissBp));
      stops.push(wander(c, hiss.gain, 0.02, 0.08, 0.6, 0.4));
      // crackling: very short clicks at irregular times, sometimes in bunches – mostly quiet, now and then a loud pop
      let flare = 1;
      stops.push(
        every(() => {
          const t = c.currentTime;
          if (Math.random() < 0.05) flare = rnd(0.4, 3);
          for (let k = poisson(9 * flare, 0.1); k > 0; k--) {
            const loud = Math.pow(Math.random(), 3);
            crackle(c, panned(c, out, rnd(-0.6, 0.6)), t + Math.random() * 0.1, 0.06 + 0.85 * loud, loud > 0.55);
          }
        }),
      );
      break;
    }
    case 'wind': {
      const bp = filter(c, 'bandpass', 500, 0.8);
      const g = c.createGain();
      g.gain.value = 0.6;
      bp.connect(g);
      g.connect(out);
      keep(loopNoise(c, 'pink', bp));
      keep(lfo(c, 0.07, 250, bp.frequency));
      keep(lfo(c, 0.13, 0.35, g.gain));
      break;
    }
    case 'birds': {
      // a quiet forest: soft air and now and then rustling leaves
      const air = filter(c, 'lowpass', 700);
      const ag = c.createGain();
      ag.gain.value = 0.035;
      air.connect(ag);
      ag.connect(out);
      keep(loopNoise(c, 'pink', air));
      const leaves = filter(c, 'bandpass', 2600, 0.7);
      const lg = c.createGain();
      leaves.connect(lg);
      lg.connect(out);
      keep(loopNoise(c, 'pink', leaves));
      stops.push(wander(c, lg.gain, 0, 0.025, 1.2, 0.8));
      // four birds of different kinds, some near, some far away (quieter, muffled, more echo), each in its own place
      const kinds: Bird['kind'][] = ['trill', 'whistle', 'chirps', 'call'];
      const birds: Bird[] = kinds.map((kind, k) => {
        const near = k % 2 === 0;
        const lp = filter(c, 'lowpass', near ? 9000 : 3800);
        const place = panned(c, out, (k % 2 ? -1 : 1) * rnd(0.3, 0.85));
        lp.connect(place);
        if (!near) lp.connect(wet);
        return { kind, base: kind === 'whistle' ? rnd(2000, 2900) : rnd(2900, 4600), out: lp, vol: near ? 0.16 : 0.06, next: c.currentTime + rnd(0.3, 4) };
      });
      stops.push(
        every(() => {
          const now = c.currentTime;
          for (const b of birds) {
            if (now < b.next) continue;
            const len = sing(c, b, now + 0.05);
            b.next = now + len + rnd(1.5, 7);
            // sometimes another bird answers soon after
            const other = birds[Math.floor(Math.random() * birds.length)];
            if (other !== b && Math.random() < 0.3) other.next = Math.min(other.next, now + len + rnd(0.3, 1));
          }
        }),
      );
      break;
    }
    case 'pad': {
      // slow warm chords: Cmaj7 – Am7 – Fmaj7 – G6, each about 8 s, soft triangle voices through a filter
      const chords = [
        [48, 55, 59, 64],
        [45, 52, 55, 60],
        [41, 48, 52, 57],
        [43, 50, 52, 59],
      ];
      const lp = filter(c, 'lowpass', 900);
      lp.connect(out);
      lp.connect(wet);
      let i = 0;
      let next = c.currentTime + 0.1;
      stops.push(
        every(() => {
          if (c.currentTime < next) return;
          const at = next;
          for (const n of chords[i % chords.length]) {
            for (const det of [-4, 4]) {
              const o = c.createOscillator();
              o.type = 'triangle';
              o.frequency.value = midi(n);
              o.detune.value = det;
              const g = c.createGain();
              g.gain.setValueAtTime(0, at);
              g.gain.linearRampToValueAtTime(0.05, at + 2.5);
              g.gain.setValueAtTime(0.05, at + 6.5);
              g.gain.linearRampToValueAtTime(0, at + 9.5);
              o.connect(g);
              g.connect(lp);
              o.start(at);
              o.stop(at + 10);
            }
          }
          i++;
          next = at + 8;
        }),
      );
      break;
    }
    case 'piano': {
      // Harmonious Felt-Piano Composition Engine (Einaudi / Nils Frahm style):
      // 6 evolving progressions in rotating keys, flowing left-hand arpeggios & stepwise lyrical right-hand phrases
      preloadPianoSamples(c);
      const feltLp = filter(c, 'lowpass', 2150, 0.55);
      const g = c.createGain();
      g.gain.value = 0.88;
      feltLp.connect(g);
      g.connect(out);
      g.connect(wet);

      const playKey = (n: number, at: number, dur: number, vel: number) => {
        const hum = at + rnd(-0.012, 0.014);
        if (!playSampledGrandNote(c, feltLp, null, n, Math.max(c.currentTime, hum), dur, vel)) {
          tone(c, feltLp, Math.max(c.currentTime, hum), midi(n), vel * 0.95, dur, [
            [1, 1],
            [2, 0.24],
            [3, 0.06],
          ]);
        }
      };

      type PianoPiece = {
        bpm: number;
        chords: { bass: number; arp: number[]; mel: number[] }[];
        scale: number[];
      };
      const PIECES: PianoPiece[] = [
        {
          // A minor / C major – warm reflective
          bpm: 68,
          scale: [60, 62, 64, 67, 69, 71, 72, 74, 76, 79],
          chords: [
            { bass: 45, arp: [52, 57, 60, 64, 60, 57], mel: [69, 72, 76, 71] }, // Am9
            { bass: 41, arp: [48, 53, 57, 60, 57, 53], mel: [69, 72, 74, 76] }, // Fmaj7
            { bass: 48, arp: [55, 60, 62, 64, 62, 60], mel: [72, 74, 76, 79] }, // Cmaj9
            { bass: 43, arp: [50, 55, 59, 62, 59, 55], mel: [71, 74, 76, 69] }, // G6
          ],
        },
        {
          // D minor / F major – calm evening felt piano
          bpm: 64,
          scale: [62, 64, 65, 67, 69, 70, 72, 74, 76, 77],
          chords: [
            { bass: 50, arp: [57, 60, 62, 65, 62, 60], mel: [69, 72, 74, 77] }, // Dm7
            { bass: 46, arp: [53, 58, 60, 62, 60, 58], mel: [70, 72, 74, 77] }, // Bbmaj9
            { bass: 41, arp: [48, 53, 57, 60, 57, 53], mel: [69, 72, 76, 77] }, // Fmaj7
            { bass: 48, arp: [55, 58, 60, 64, 60, 58], mel: [67, 70, 72, 76] }, // C7sus
          ],
        },
        {
          // E minor / G major – bright open Nordic piano
          bpm: 70,
          scale: [62, 64, 66, 67, 69, 71, 74, 76, 78, 79],
          chords: [
            { bass: 40, arp: [47, 52, 55, 59, 55, 52], mel: [71, 74, 76, 79] }, // Em7
            { bass: 48, arp: [55, 59, 60, 64, 60, 59], mel: [71, 74, 76, 79] }, // Cmaj7
            { bass: 43, arp: [50, 55, 59, 62, 59, 55], mel: [71, 74, 78, 79] }, // Gmaj7
            { bass: 50, arp: [57, 60, 62, 66, 62, 60], mel: [69, 74, 76, 78] }, // D6/9
          ],
        },
        {
          // C minor / Eb major – twilight nocturne feel
          bpm: 62,
          scale: [60, 62, 63, 65, 67, 68, 70, 72, 74, 75],
          chords: [
            { bass: 48, arp: [55, 58, 60, 63, 60, 58], mel: [67, 70, 72, 75] }, // Cm7
            { bass: 44, arp: [51, 56, 58, 60, 58, 56], mel: [68, 70, 72, 75] }, // Abmaj9
            { bass: 39, arp: [46, 51, 55, 58, 55, 51], mel: [67, 70, 74, 75] }, // Ebmaj7
            { bass: 46, arp: [53, 56, 58, 62, 58, 56], mel: [65, 70, 72, 74] }, // Bbadd9
          ],
        },
        {
          // B minor / D major – sunlit morning piano
          bpm: 66,
          scale: [62, 64, 66, 67, 69, 71, 73, 74, 76, 78],
          chords: [
            { bass: 47, arp: [54, 57, 59, 62, 59, 57], mel: [71, 74, 76, 78] }, // Bm7
            { bass: 43, arp: [50, 54, 55, 59, 55, 54], mel: [71, 74, 76, 78] }, // Gmaj7
            { bass: 50, arp: [57, 61, 62, 66, 62, 61], mel: [69, 73, 74, 78] }, // Dmaj7
            { bass: 45, arp: [52, 57, 61, 64, 61, 57], mel: [69, 71, 73, 76] }, // Aadd9
          ],
        },
        {
          // G minor / Bb major – deep focus ballad
          bpm: 60,
          scale: [62, 63, 65, 67, 69, 70, 72, 74, 75, 77],
          chords: [
            { bass: 43, arp: [50, 53, 55, 58, 55, 53], mel: [67, 70, 74, 77] }, // Gm9
            { bass: 39, arp: [46, 51, 55, 58, 55, 51], mel: [67, 70, 72, 75] }, // Ebmaj7
            { bass: 46, arp: [53, 57, 58, 62, 58, 57], mel: [70, 72, 74, 77] }, // Bbmaj7
            { bass: 41, arp: [48, 53, 55, 57, 55, 53], mel: [69, 72, 74, 77] }, // Fadd9
          ],
        },
      ];

      let pieceIdx = Math.floor(Math.random() * PIECES.length);
      let barInPiece = 0;
      let pieceBars = 16;
      let stepInBar = 0; // 8 eighth-notes per bar
      let melPtr = 4; // index in piece.scale for smooth stepwise motion
      let next = c.currentTime + 0.15;

      stops.push(
        every(() => {
          while (next < c.currentTime + 0.28) {
            const piece = PIECES[pieceIdx];
            const eighth = 60 / piece.bpm / 2;
            const chord = piece.chords[barInPiece % piece.chords.length];
            const section = barInPiece < 4 ? 'intro' : barInPiece < 12 ? 'main' : 'calm';
            const dyn = 0.78 + 0.22 * Math.sin((barInPiece / pieceBars) * Math.PI);

            // Beat 1: warm root bass + optional octave
            if (stepInBar === 0) {
              playKey(chord.bass, next, eighth * 7.2, 0.11 * dyn);
              if (section === 'calm') {
                // Soft rolled chord during quiet bridge
                chord.arp.slice(0, 4).forEach((n, i) => playKey(n, next + 0.045 * (i + 1), eighth * 6.5, 0.065 * dyn));
              }
            }

            // Left-hand broken arpeggio (gentle & steady)
            if (section !== 'calm' && stepInBar >= 1 && stepInBar <= 6) {
              const arpNote = chord.arp[(stepInBar - 1) % chord.arp.length];
              if (section === 'main' || stepInBar % 2 === 1) {
                playKey(arpNote, next, eighth * 3.8, (stepInBar === 1 ? 0.075 : 0.062) * dyn);
              }
            }

            // Right-hand stepwise lyrical melody (breathes every 4th bar)
            const phraseRest = barInPiece % 4 === 3 && stepInBar >= 4;
            if (!phraseRest && section !== 'intro') {
              const strongBeat = stepInBar === 0 || stepInBar === 4;
              const passingBeat = (stepInBar === 2 || stepInBar === 6) && Math.random() < 0.58;
              const ornamentBeat = stepInBar === 3 && Math.random() < 0.26;
              if (strongBeat || passingBeat || ornamentBeat) {
                if (strongBeat) {
                  // Gravitate smoothly toward nearest chord melody tone
                  let bestIdx = melPtr;
                  let bestDist = 99;
                  piece.scale.forEach((sn, si) => {
                    if (chord.mel.includes(sn)) {
                      const d = Math.abs(si - melPtr);
                      if (d < bestDist) {
                        bestDist = d;
                        bestIdx = si;
                      }
                    }
                  });
                  melPtr = bestIdx;
                } else {
                  // Stepwise contour (-1 or +1) instead of random jumps
                  const dir = melPtr <= 1 ? 1 : melPtr >= piece.scale.length - 2 ? -1 : Math.random() < 0.5 ? 1 : -1;
                  melPtr = Math.max(0, Math.min(piece.scale.length - 1, melPtr + dir));
                }
                const melNote = piece.scale[melPtr];
                playKey(melNote, next, eighth * (strongBeat ? 4.4 : 2.6), (strongBeat ? 0.115 : 0.088) * dyn);
              }
            }

            next += eighth;
            stepInBar++;
            if (stepInBar >= 8) {
              stepInBar = 0;
              barInPiece++;
              if (barInPiece >= pieceBars) {
                // Smoothly breathe before switching to a fresh piece/key
                next += eighth * 3;
                barInPiece = 0;
                pieceBars = Math.random() < 0.5 ? 16 : 20;
                let nextPiece = Math.floor(Math.random() * PIECES.length);
                if (nextPiece === pieceIdx) nextPiece = (pieceIdx + 1) % PIECES.length;
                pieceIdx = nextPiece;
                melPtr = 4;
              }
            }
          }
        }, 70),
      );
      break;
    }
    case 'classical': {
      // 6-Movement Offline Classical Study Suite on real Yamaha C5 Grand Piano + soft chamber strings:
      // Baroque Prelude (Bach style), Gymnopédie (Satie), Nocturne (Chopin), Moonlight Adagio (Beethoven),
      // Baroque Canon (Pachelbel) & Chamber Intermezzo (Debussy/Brahms)
      preloadPianoSamples(c);
      const grandLp = filter(c, 'lowpass', 3200, 0.5);
      const g = c.createGain();
      g.gain.value = 0.92;
      grandLp.connect(g);
      g.connect(out);
      g.connect(wet);

      const strLp = filter(c, 'lowpass', 1050, 0.55);
      const strG = c.createGain();
      strG.gain.value = 0.34;
      strLp.connect(strG);
      strG.connect(out);
      strG.connect(wet);

      const playGrand = (n: number, at: number, dur: number, vel: number) => {
        const t = Math.max(c.currentTime, at + rnd(-0.008, 0.01));
        if (!playSampledGrandNote(c, grandLp, null, n, t, dur, vel)) {
          tone(c, grandLp, t, midi(n), vel * 0.9, dur, [
            [1, 1],
            [2, 0.28],
            [3, 0.09],
          ]);
        }
      };

      const playStrings = (notes: number[], at: number, dur: number, vel: number) => {
        for (const n of notes) {
          const baseF = midi(n);
          for (const det of [-0.9, 0.9]) {
            const o = c.createOscillator();
            o.type = 'triangle';
            o.frequency.value = baseF + det * 0.28;
            const eg = c.createGain();
            eg.gain.setValueAtTime(0.0001, at);
            eg.gain.linearRampToValueAtTime(vel, at + Math.min(0.85, dur * 0.35));
            eg.gain.setValueAtTime(vel * 0.88, at + dur * 0.72);
            eg.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.45);
            o.connect(eg).connect(strLp);
            o.start(at);
            o.stop(at + dur + 0.5);
          }
        }
      };

      type Movement = {
        kind: 'prelude' | 'gymno' | 'nocturne' | 'adagio' | 'canon' | 'intermezzo';
        bpm: number;
        stepsPerBar: number;
        chords: number[][]; // low-to-high chord voicings
        melody: (number | null)[][]; // per bar, sparse expressive upper line
        strings?: boolean;
      };

      const MOVEMENTS: Movement[] = [
        {
          // 1. Baroque Prelude in C (Bach BWV 846-inspired flowing arpeggios)
          kind: 'prelude',
          bpm: 68,
          stepsPerBar: 8,
          chords: [
            [48, 52, 55, 60, 64], // C
            [48, 50, 57, 62, 65], // Dm7/C
            [47, 50, 55, 62, 65], // G7/B
            [48, 52, 55, 60, 64], // C
            [48, 52, 57, 64, 69], // Am/C
            [48, 50, 54, 57, 62], // D7/C
            [47, 50, 55, 62, 67], // G/B
            [48, 52, 55, 59, 64], // Cmaj7
          ],
          melody: [[null], [null], [null], [null], [null], [null], [null], [null]],
        },
        {
          // 2. Gymnopédie in D (Satie-inspired calm 3/4 waltz)
          kind: 'gymno',
          bpm: 66,
          stepsPerBar: 3,
          chords: [
            [43, 54, 59, 62], // Gmaj7
            [38, 54, 57, 61], // Dmaj7
            [43, 54, 59, 62], // Gmaj7
            [38, 54, 57, 61], // Dmaj7
            [42, 54, 57, 61], // F#m7
            [47, 54, 59, 62], // Bm7
            [40, 52, 55, 59], // Em7
            [45, 52, 57, 61], // A7
          ],
          melody: [
            [null, 78, 81],
            [79, 78, 73],
            [71, 73, 74],
            [69, null, null],
            [null, 73, 78],
            [74, 73, 71],
            [76, 74, 71],
            [73, null, null],
          ],
          strings: true,
        },
        {
          // 3. Romantic Nocturne in Eb (Chopin-inspired 6/8 cantabile)
          kind: 'nocturne',
          bpm: 56,
          stepsPerBar: 6,
          chords: [
            [39, 46, 51, 55, 58], // Eb
            [44, 51, 56, 60, 63], // Ab
            [46, 53, 56, 58, 62], // Bb7
            [39, 46, 51, 55, 58], // Eb
            [48, 55, 58, 60, 63], // Cm7
            [41, 48, 53, 56, 60], // Fm7
            [46, 53, 58, 62, 65], // Bb
            [39, 46, 51, 55, 58], // Eb
          ],
          melody: [
            [70, null, null, 75, null, 74],
            [72, null, 70, 68, null, null],
            [70, null, 74, 77, null, 75],
            [75, null, null, 70, null, null],
            [72, null, 75, 79, null, 77],
            [75, null, 72, 68, null, null],
            [70, null, 72, 74, null, 70],
            [75, null, null, null, null, null],
          ],
        },
        {
          // 4. Moonlight Adagio in D minor (Beethoven-inspired slow triplets)
          kind: 'adagio',
          bpm: 54,
          stepsPerBar: 12,
          chords: [
            [38, 50, 57, 62, 65], // Dm
            [36, 48, 57, 62, 65], // Dm/C
            [34, 46, 53, 58, 62], // Bb
            [33, 45, 52, 57, 61], // A7
            [38, 50, 57, 62, 65], // Dm
            [43, 55, 58, 62, 67], // Gm
            [33, 45, 55, 57, 61], // A7
            [38, 50, 57, 62, 65], // Dm
          ],
          melody: [
            [null],
            [null],
            [74, null, null, null, null, null, null, null, null, 74, null, null],
            [73, null, null, null, null, null, 73, null, null, null, null, null],
            [74, null, null, null, null, null, 77, null, null, null, null, null],
            [76, null, null, null, null, null, 74, null, null, null, null, null],
            [73, null, null, null, null, null, 76, null, null, null, null, null],
            [74, null, null, null, null, null, null, null, null, null, null, null],
          ],
          strings: true,
        },
        {
          // 5. Baroque Canon in D (Pachelbel-inspired noble descending bass + strings)
          kind: 'canon',
          bpm: 64,
          stepsPerBar: 8,
          chords: [
            [50, 57, 62, 66], // D
            [45, 52, 57, 61], // A
            [47, 54, 59, 62], // Bm
            [42, 49, 54, 57], // F#m
            [43, 50, 55, 59], // G
            [38, 45, 50, 54], // D
            [43, 50, 55, 59], // G
            [45, 52, 57, 61], // A
          ],
          melody: [
            [78, null, null, null, 76, null, null, null],
            [74, null, null, null, 73, null, null, null],
            [71, null, null, null, 69, null, null, null],
            [71, null, null, null, 73, null, null, null],
            [74, null, 78, null, 79, null, 78, null],
            [76, null, 74, null, 73, null, 71, null],
            [71, null, 74, null, 76, null, 74, null],
            [73, null, null, null, 76, null, null, null],
          ],
          strings: true,
        },
        {
          // 6. Chamber Intermezzo in F (Brahms / Debussy inspired lush chords & strings)
          kind: 'intermezzo',
          bpm: 58,
          stepsPerBar: 4,
          chords: [
            [41, 48, 57, 60, 64], // Fmaj7
            [45, 52, 57, 60, 64], // Am7
            [46, 53, 58, 62, 65], // Bbmaj7
            [48, 55, 60, 62, 64], // Cadd9
            [50, 57, 60, 65, 69], // Dm7
            [43, 50, 55, 58, 62], // Gm7
            [48, 55, 58, 64, 67], // C9
            [41, 48, 57, 60, 65], // F
          ],
          melody: [
            [72, null, 76, null],
            [72, null, 69, null],
            [74, null, 77, 76],
            [72, null, null, null],
            [77, null, 76, 74],
            [70, null, 74, null],
            [72, null, 76, 74],
            [72, null, null, null],
          ],
          strings: true,
        },
      ];

      let movIdx = Math.floor(Math.random() * MOVEMENTS.length);
      let bar = 0;
      let step = 0;
      let next = c.currentTime + 0.15;

      stops.push(
        every(() => {
          while (next < c.currentTime + 0.28) {
            const mov = MOVEMENTS[movIdx];
            const chord = mov.chords[bar % mov.chords.length];
            const melBar = mov.melody[bar % mov.melody.length];
            const stepDur =
              mov.kind === 'gymno' || mov.kind === 'intermezzo'
                ? 60 / mov.bpm
                : mov.kind === 'adagio'
                  ? 60 / mov.bpm / 3
                  : 60 / mov.bpm / 2;
            const barDur = stepDur * mov.stepsPerBar;
            const dyn = 0.8 + 0.2 * Math.sin(((bar % 8) / 8) * Math.PI);

            // Warm chamber strings swell on bar 1 for movements that feature strings
            if (step === 0 && mov.strings && bar >= 4) {
              playStrings([chord[0], chord[1] + 12, chord[chord.length - 1]], next, barDur * 0.96, 0.042 * dyn);
            }

            if (mov.kind === 'prelude') {
              const pat = [0, 1, 2, 3, 4, 2, 3, 4];
              const idx = pat[step % 8];
              const n = chord[idx];
              playGrand(n, next, stepDur * (idx <= 1 ? 6.5 : 3.2), (idx === 0 ? 0.105 : 0.075) * dyn);
            } else if (mov.kind === 'gymno') {
              if (step === 0) playGrand(chord[0], next, barDur * 0.95, 0.115 * dyn);
              else if (step === 1) {
                chord.slice(1).forEach((n, i) => playGrand(n, next + i * 0.018, stepDur * 1.9, 0.068 * dyn));
              }
            } else if (mov.kind === 'nocturne') {
              const pat = [0, 1, 2, 3, 4, 2];
              const n = chord[pat[step % 6]];
              playGrand(n, next, stepDur * (step === 0 ? 5.2 : 2.6), (step === 0 ? 0.105 : 0.064) * dyn);
            } else if (mov.kind === 'adagio') {
              if (step === 0) {
                playGrand(chord[0], next, barDur * 0.95, 0.11 * dyn);
                playGrand(chord[1], next + 0.01, barDur * 0.9, 0.08 * dyn);
              }
              const tri = chord[2 + (step % 3)];
              playGrand(tri, next, stepDur * 2.4, 0.058 * dyn);
            } else if (mov.kind === 'canon') {
              if (step === 0) playGrand(chord[0], next, barDur * 0.95, 0.11 * dyn);
              if (step % 2 === 0) {
                const ar = chord[(step / 2) % chord.length];
                playGrand(ar, next, stepDur * 3.5, 0.072 * dyn);
              } else if (bar >= 8) {
                // Second cycle adds flowing 8th-note inner voice
                playGrand(chord[1 + (step % (chord.length - 1))], next, stepDur * 2.2, 0.055 * dyn);
              }
            } else {
              // Chamber intermezzo: lush rolled piano chord on beat 1 & soft inner echo on beat 3
              if (step === 0) {
                chord.forEach((n, i) => playGrand(n, next + i * 0.036, barDur * 0.92, (i === 0 ? 0.105 : 0.068) * dyn));
              } else if (step === 2) {
                playGrand(chord[2], next, stepDur * 1.8, 0.055 * dyn);
                playGrand(chord[chord.length - 1], next + 0.025, stepDur * 1.8, 0.06 * dyn);
              }
            }

            // Expressive upper melody (enters gently on bar >= 2 or immediately for Gymnopédie/Intermezzo)
            const melNote = melBar[step];
            if (typeof melNote === 'number' && (bar >= 2 || mov.kind === 'gymno' || mov.kind === 'intermezzo')) {
              const octaveShift = bar >= 8 && mov.kind === 'canon' ? 0 : 0;
              playGrand(melNote + octaveShift, next + 0.01, stepDur * 3.8, 0.118 * dyn);
            }

            next += stepDur;
            step++;
            if (step >= mov.stepsPerBar) {
              step = 0;
              bar++;
              if (bar >= 16) {
                // Calm cadence breath before transitioning to the next classical movement
                next += 1.4;
                bar = 0;
                let nextMov = Math.floor(Math.random() * MOVEMENTS.length);
                if (nextMov === movIdx) nextMov = (movIdx + 1) % MOVEMENTS.length;
                movIdx = nextMov;
              }
            }
          }
        }, 70),
      );
      break;
    }
    case 'lofi': {
      // Multi-Track Evolving Lo-Fi Study Radio Engine (listenable for hours):
      // 8 jazz chord progressions across keys, song structure (intro/groove/breakdown/melody),
      // warm sub-bass, tasteful melody phrases, 4 drum groove variations & real vinyl crackle
      preloadPianoSamples(c);
      const lp = filter(c, 'lowpass', 1800, 0.65);
      lp.connect(out);
      lp.connect(wet);
      // Slow warm tape-filter breathing LFO
      const tapeLfo = lfo(c, 0.06, 360, lp.frequency);
      stops.push(() => tapeLfo.stop());

      // Subtle real vinyl crackle loop underneath
      stops.push(startRealLoop(c, '/audio/ambient/vinyl.mp3', out, 0.16));

      type LofiTrack = {
        bpm: number;
        groove: number; // 0..3 drum variation
        chords: { bass: number; notes: number[] }[];
        scale: number[]; // melody pentatonic/jazz notes
      };

      const TRACKS: LofiTrack[] = [
        {
          // C major / A minor – cozy sunset
          bpm: 72,
          groove: 0,
          scale: [64, 67, 69, 71, 72, 74, 76, 79],
          chords: [
            { bass: 41, notes: [53, 57, 60, 64, 67] }, // Fmaj9
            { bass: 40, notes: [52, 55, 59, 62, 64] }, // Em7
            { bass: 38, notes: [50, 53, 57, 60, 64] }, // Dm9
            { bass: 36, notes: [48, 52, 55, 59, 62] }, // Cmaj9
          ],
        },
        {
          // Eb major / C minor – midnight rain jazz
          bpm: 70,
          groove: 1,
          scale: [63, 65, 67, 70, 72, 74, 75, 79],
          chords: [
            { bass: 41, notes: [53, 56, 60, 63, 67] }, // Fm9
            { bass: 46, notes: [56, 58, 62, 65, 67] }, // Bb13
            { bass: 39, notes: [51, 55, 58, 62, 65] }, // Ebmaj9
            { bass: 48, notes: [55, 58, 60, 63, 67] }, // Cm9
          ],
        },
        {
          // F major / D minor – coffee shop Rhodes vibe
          bpm: 75,
          groove: 2,
          scale: [65, 67, 69, 72, 74, 76, 77, 81],
          chords: [
            { bass: 43, notes: [55, 58, 62, 65, 69] }, // Gm9
            { bass: 48, notes: [58, 60, 64, 67, 69] }, // C13
            { bass: 41, notes: [53, 57, 60, 64, 67] }, // Fmaj9
            { bass: 38, notes: [50, 53, 57, 60, 64] }, // Dm9
          ],
        },
        {
          // G major / E minor – warm autumn tape
          bpm: 69,
          groove: 3,
          scale: [64, 67, 69, 71, 74, 76, 78, 79],
          chords: [
            { bass: 48, notes: [55, 59, 60, 64, 67] }, // Cmaj9
            { bass: 47, notes: [54, 57, 59, 62, 66] }, // Bm7
            { bass: 45, notes: [52, 55, 57, 60, 64] }, // Am9
            { bass: 43, notes: [50, 54, 55, 59, 62] }, // Gmaj9
          ],
        },
        {
          // Db major / Bb minor – dreamy Tokyo night
          bpm: 73,
          groove: 1,
          scale: [61, 63, 65, 68, 70, 72, 73, 77],
          chords: [
            { bass: 39, notes: [51, 54, 58, 61, 65] }, // Ebm9
            { bass: 44, notes: [54, 56, 60, 63, 65] }, // Ab13
            { bass: 37, notes: [49, 53, 56, 60, 63] }, // Dbmaj9
            { bass: 46, notes: [53, 56, 58, 61, 65] }, // Bbm9
          ],
        },
        {
          // Bb major / G minor – late library study
          bpm: 71,
          groove: 0,
          scale: [62, 65, 67, 69, 70, 72, 74, 77],
          chords: [
            { bass: 39, notes: [51, 55, 58, 62, 65] }, // Ebmaj9
            { bass: 38, notes: [50, 53, 57, 60, 64] }, // Dm7
            { bass: 36, notes: [48, 51, 55, 58, 62] }, // Cm9
            { bass: 46, notes: [53, 57, 58, 62, 65] }, // Bbmaj9
          ],
        },
        {
          // D major / B minor – sunny balcony groove
          bpm: 76,
          groove: 2,
          scale: [62, 64, 66, 69, 71, 73, 74, 78],
          chords: [
            { bass: 43, notes: [55, 59, 62, 66, 69] }, // Gmaj9
            { bass: 42, notes: [54, 57, 61, 64, 66] }, // F#m7
            { bass: 40, notes: [52, 55, 59, 62, 66] }, // Em9
            { bass: 38, notes: [50, 54, 57, 61, 64] }, // Dmaj9
          ],
        },
        {
          // Ab major / F minor – chill nocturnal Neo-Soul
          bpm: 68,
          groove: 3,
          scale: [63, 65, 68, 70, 72, 75, 77, 80],
          chords: [
            { bass: 37, notes: [49, 53, 56, 60, 63] }, // Dbmaj9
            { bass: 36, notes: [48, 51, 55, 58, 62] }, // Cm7
            { bass: 46, notes: [53, 56, 58, 61, 65] }, // Bbm9
            { bass: 44, notes: [51, 55, 56, 60, 63] }, // Abmaj9
          ],
        },
      ];

      const playSubBass = (note: number, at: number, dur: number, vol = 0.16) => {
        const o = c.createOscillator();
        const blp = filter(c, 'lowpass', 240, 0.7);
        const bg = c.createGain();
        o.type = 'triangle';
        o.frequency.value = midi(note);
        bg.gain.setValueAtTime(0.0001, at);
        bg.gain.linearRampToValueAtTime(vol, at + 0.025);
        bg.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(blp).connect(bg).connect(out);
        o.start(at);
        o.stop(at + dur + 0.04);
      };

      const playChord = (notes: number[], at: number, dur: number, vel: number, spread = 0.026) => {
        notes.forEach((n, idx) => {
          const t = at + idx * spread;
          if (!playSampledGrandNote(c, lp, null, n, t, dur, vel)) {
            tone(c, lp, t, midi(n), vel * 0.92, dur, [
              [1, 1],
              [2, 0.22],
              [3, 0.05],
            ]);
          }
        });
      };

      let trackIdx = Math.floor(Math.random() * TRACKS.length);
      let barInTrack = 0;
      let sub = 0; // 0..7 eighth-notes per bar
      let melPtr = 3;
      let next = c.currentTime + 0.12;

      stops.push(
        every(() => {
          while (next < c.currentTime + 0.25) {
            const tr = TRACKS[trackIdx];
            const beat = 60 / tr.bpm;
            const ch = tr.chords[barInTrack % tr.chords.length];
            const nextCh = tr.chords[(barInTrack + 1) % tr.chords.length];
            // Song structure across 24 bars: Intro (0-3) -> Groove (4-11) -> Breakdown (12-15) -> Full Flow (16-23)
            const isIntro = barInTrack < 4;
            const isBreakdown = barInTrack >= 12 && barInTrack < 16;
            const isFlow = barInTrack >= 16;
            const drumsOn = !isIntro && !isBreakdown;
            const swung = sub % 2 === 1 ? next + 0.026 : next;

            // 1. Piano/Rhodes Chords (varied rhythm & lush voicings)
            if (sub === 0) {
              playChord(ch.notes, next, beat * 3.4, isBreakdown ? 0.068 : 0.056, isBreakdown ? 0.052 : 0.026);
            } else if ((sub === 3 || sub === 6) && !isIntro && Math.random() < (isBreakdown ? 0.48 : 0.34)) {
              // Gentle syncopated chord stab
              playChord(ch.notes.slice(1), swung, beat * 1.2, 0.036, 0.014);
            }

            // 2. Warm Sub-Bass (root on 1, fifth/approach on 5 or 7)
            if (sub === 0) {
              playSubBass(ch.bass, next, beat * 2.1, isBreakdown ? 0.12 : 0.16);
            } else if (sub === 5 && drumsOn && Math.random() < 0.65) {
              playSubBass(ch.bass + 7, swung, beat * 0.9, 0.11);
            } else if (sub === 7 && drumsOn && Math.random() < 0.5) {
              const approach = nextCh.bass + (nextCh.bass > ch.bass ? -1 : 2);
              playSubBass(approach, swung, beat * 0.55, 0.095);
            }

            // 3. Tasteful Sparse Lo-Fi Melody (phrases with breathing room)
            const melodyBar = (isFlow || (barInTrack >= 6 && barInTrack < 12)) && barInTrack % 4 !== 3;
            if (melodyBar && (sub === 1 || sub === 3 || sub === 4 || sub === 6) && Math.random() < (isFlow ? 0.44 : 0.28)) {
              const stepDir = melPtr <= 1 ? 1 : melPtr >= tr.scale.length - 2 ? -1 : Math.random() < 0.52 ? 1 : -1;
              melPtr = Math.max(0, Math.min(tr.scale.length - 1, melPtr + stepDir));
              const mn = tr.scale[melPtr];
              if (!playSampledGrandNote(c, lp, null, mn, swung, beat * 1.9, 0.068)) {
                tone(c, lp, swung, midi(mn), 0.06, beat * 1.9, [[1, 1], [2, 0.18]]);
              }
            }

            // 4. Varied Boom-Bap / Lo-Fi Drums (4 distinct grooves + subtle fills)
            if (drumsOn) {
              const gType = tr.groove;
              const kickHit =
                sub === 0 ||
                (gType === 0 && sub === 5) ||
                (gType === 1 && (sub === 3 || sub === 5)) ||
                (gType === 2 && (sub === 4 || (sub === 7 && barInTrack % 2 === 1))) ||
                (gType === 3 && (sub === 3 || sub === 6));
              if (kickHit) {
                const ko = c.createOscillator();
                const kg = c.createGain();
                ko.type = 'sine';
                ko.frequency.setValueAtTime(112, sub % 2 === 1 ? swung : next);
                ko.frequency.exponentialRampToValueAtTime(42, (sub % 2 === 1 ? swung : next) + 0.12);
                const kVol = sub === 0 ? 0.22 : 0.15;
                kg.gain.setValueAtTime(kVol, sub % 2 === 1 ? swung : next);
                kg.gain.exponentialRampToValueAtTime(0.001, (sub % 2 === 1 ? swung : next) + 0.19);
                ko.connect(kg).connect(out);
                ko.start(sub % 2 === 1 ? swung : next);
                ko.stop((sub % 2 === 1 ? swung : next) + 0.21);
              }

              // Brushed snare on beats 2 & 4 + soft ghost snare occasionally
              const snareMain = sub === 2 || sub === 6;
              const snareGhost = (sub === 7 && barInTrack % 4 === 3) || (sub === 3 && gType === 2 && Math.random() < 0.35);
              if (snareMain || snareGhost) {
                const st = snareMain ? next : swung;
                const sSrc = c.createBufferSource();
                sSrc.buffer = noise('pink');
                const sBp = filter(c, 'bandpass', gType === 3 ? 1850 : 1450, 1.15);
                const sg = c.createGain();
                sg.gain.setValueAtTime(snareMain ? 0.1 : 0.042, st);
                sg.gain.exponentialRampToValueAtTime(0.001, st + (snareMain ? 0.11 : 0.065));
                sSrc.connect(sBp).connect(sg).connect(out);
                sSrc.start(st);
                sSrc.stop(st + 0.13);
              }

              // Swung closed hi-hat + occasional gentle open hat on beat 4-&
              const openHat = sub === 7 && barInTrack % 2 === 1 && Math.random() < 0.4;
              const hSrc = c.createBufferSource();
              hSrc.buffer = noise('white');
              const hHp = filter(c, 'highpass', openHat ? 5600 : 6500, 0.7);
              const hg = c.createGain();
              hg.gain.setValueAtTime(openHat ? 0.026 : sub % 2 === 0 ? 0.028 : 0.015, swung);
              hg.gain.exponentialRampToValueAtTime(0.001, swung + (openHat ? 0.18 : 0.042));
              hSrc.connect(hHp).connect(hg).connect(out);
              hSrc.start(swung);
              hSrc.stop(swung + (openHat ? 0.2 : 0.05));
            } else if (isIntro && sub % 2 === 0 && barInTrack >= 2) {
              // Subtle ticking hat entering halfway through intro
              const hSrc = c.createBufferSource();
              hSrc.buffer = noise('white');
              const hHp = filter(c, 'highpass', 6800, 0.7);
              const hg = c.createGain();
              hg.gain.setValueAtTime(0.014, next);
              hg.gain.exponentialRampToValueAtTime(0.001, next + 0.035);
              hSrc.connect(hHp).connect(hg).connect(out);
              hSrc.start(next);
              hSrc.stop(next + 0.045);
            }

            next += beat / 2;
            sub++;
            if (sub >= 8) {
              sub = 0;
              barInTrack++;
              if (barInTrack >= 24) {
                // Smoothly switch to a fresh jazz track / key / tempo / groove
                barInTrack = 0;
                let nextTrack = Math.floor(Math.random() * TRACKS.length);
                if (nextTrack === trackIdx) nextTrack = (trackIdx + 1) % TRACKS.length;
                trackIdx = nextTrack;
                melPtr = 3;
              }
            }
          }
        }, 60),
      );
      break;
    }
    case 'library':
    case 'train':
    case 'keyboard':
    case 'cafe': {
      // Cozy library & café room warmth + subtle porcelain clinks & soft page turns
      const roomLp = filter(c, 'lowpass', 680, 0.7);
      const roomHp = filter(c, 'highpass', 110, 0.6);
      const roomG = c.createGain();
      roomG.gain.value = 0.42;
      roomHp.connect(roomLp).connect(roomG).connect(out);
      const roomSrc = loopNoise(c, 'pink', roomHp);
      stops.push(() => roomSrc.stop());

      let next = c.currentTime + 1.2;
      stops.push(
        every(() => {
          if (c.currentTime < next) return;
          if (Math.random() < 0.45) {
            // Soft porcelain cup clink
            const f = rnd(1900, 2900);
            tone(c, out, next, f, 0.022, 0.22, [
              [1, 1],
              [2.32, 0.35],
            ]);
          } else {
            // Quiet page turn rustle
            const pSrc = c.createBufferSource();
            pSrc.buffer = noise('pink');
            const pBp = filter(c, 'bandpass', rnd(1500, 2400), 1.4);
            const pg = c.createGain();
            pg.gain.setValueAtTime(0.001, next);
            pg.gain.linearRampToValueAtTime(0.055, next + 0.06);
            pg.gain.exponentialRampToValueAtTime(0.001, next + 0.24);
            pSrc.connect(pBp).connect(pg).connect(out);
            pSrc.start(next);
            pSrc.stop(next + 0.26);
          }
          next += rnd(1.8, 4.6);
        }),
      );
      break;
    }
    case 'night': {
      // Warm evening breeze + gentle rhythmic summer crickets
      const breezeLp = filter(c, 'lowpass', 360, 0.6);
      const breezeG = c.createGain();
      breezeG.gain.value = 0.28;
      breezeLp.connect(breezeG).connect(out);
      const breezeSrc = loopNoise(c, 'brown', breezeLp);
      stops.push(() => breezeSrc.stop());

      let next = c.currentTime + 0.5;
      stops.push(
        every(() => {
          if (c.currentTime < next) return;
          const baseF = rnd(3900, 4400);
          const pulses = Math.random() < 0.5 ? 3 : 4;
          for (let p = 0; p < pulses; p++) {
            const pt = next + p * 0.068;
            const o = c.createOscillator();
            const g = c.createGain();
            o.type = 'sine';
            o.frequency.value = baseF + (p % 2) * 35;
            g.gain.setValueAtTime(0.0001, pt);
            g.gain.linearRampToValueAtTime(0.026, pt + 0.012);
            g.gain.exponentialRampToValueAtTime(0.0001, pt + 0.052);
            o.connect(g).connect(out);
            o.start(pt);
            o.stop(pt + 0.058);
          }
          next += rnd(0.85, 2.3);
        }),
      );
      break;
    }
  }
  return () => stops.forEach((s) => s());
}

/** Loudness of each sound at volume 1 (so the mix stays balanced). */
const LEVEL: Record<SoundId, number> = {
  rain: 0.82,
  storm: 0.85,
  ocean: 0.8,
  stream: 0.85,
  fire: 0.85,
  wind: 0.78,
  birds: 0.8,
  night: 0.8,
  library: 0.9,
  cafe: 0.82,
  train: 0.82,
  keyboard: 0.75,
  brown: 0.6,
  pink: 0.45,
  white: 0.25,
  lofi: 0.9,
  pad: 1,
  piano: 1,
  classical: 0.92,
};

/** Perceptual loudness curve so volume sliders feel natural to human ears (0 → 0, 1 → 1). */
const perceptualGain = (v: number): number => {
  const clamped = Math.max(0, Math.min(1, v));
  return clamped <= 0 ? 0 : Math.pow(clamped, 1.65);
};

const voiceGainFor = (id: SoundId, vol: number): number => perceptualGain(vol) * LEVEL[id];

function smoothParam(param: AudioParam, target: number, now: number, tc = 0.035) {
  if (typeof param.cancelAndHoldAtTime === 'function') {
    param.cancelAndHoldAtTime(now);
  } else {
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
  }
  param.setTargetAtTime(target, now, tc);
}

function rampParam(param: AudioParam, target: number, now: number, durSec: number) {
  if (typeof param.cancelAndHoldAtTime === 'function') {
    param.cancelAndHoldAtTime(now);
  } else {
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
  }
  param.linearRampToValueAtTime(target, now + durSec);
}

function startVoice(id: SoundId, vol: number) {
  const c = audioContext();
  const out = masterOut();
  if (!c || !out || !reverbIn || !reverbOut || voices[id]) return;
  cancelSuspend();
  if (c.state === 'suspended') void c.resume();
  if (REVERB_VOICES.has(id)) rampParam(reverbOut.gain, 1, c.currentTime, 0.06);
  const target = voiceGainFor(id, vol);
  const g = c.createGain();
  g.gain.setValueAtTime(0, c.currentTime);
  g.gain.linearRampToValueAtTime(target, c.currentTime + 0.45);
  g.connect(out);

  const wet = c.createGain();
  wet.gain.setValueAtTime(0, c.currentTime);
  wet.gain.linearRampToValueAtTime(target, c.currentTime + 0.45);
  wet.connect(reverbIn);

  const stopGraph = build(id, c, g, wet);
  voices[id] = {
    gain: g,
    wet,
    stop: () => {
      const t = c.currentTime;
      rampParam(g.gain, 0, t, 0.12);
      rampParam(wet.gain, 0, t, 0.12);
      window.setTimeout(() => (stopGraph(), g.disconnect(), wet.disconnect()), 150);
    },
  };
}
function stopVoice(id: SoundId) {
  voices[id]?.stop();
  delete voices[id];
  const hasReverbVoice = (Object.keys(voices) as SoundId[]).some((k) => REVERB_VOICES.has(k));
  if (!hasReverbVoice && reverbOut && ctx) {
    rampParam(reverbOut.gain, 0, ctx.currentTime, 0.12);
  }
  scheduleSuspendIfIdle();
}

// ---------- public controls ----------
export function toggleSound(id: SoundId) {
  const playing = { ...state.playing };
  if (playing[id] !== undefined) {
    delete playing[id];
    stopVoice(id);
  } else {
    playing[id] = 0.7;
    if (!state.paused) startVoice(id, 0.7);
  }
  set({ playing });
}
export function setSoundVolume(id: SoundId, v: number) {
  const vol = Math.max(0, Math.min(1, v));
  set({ playing: { ...state.playing, [id]: vol } });
  const voice = voices[id];
  if (voice && ctx) {
    const target = voiceGainFor(id, vol);
    const now = ctx.currentTime;
    smoothParam(voice.gain.gain, target, now, 0.035);
    smoothParam(voice.wet.gain, target, now, 0.035);
  }
}
export function setMasterVolume(v: number) {
  const vol = Math.max(0, Math.min(1, v));
  set({ master: vol });
  if (master && ctx) {
    const target = perceptualGain(vol) * (duckDepth > 0 ? DUCK_FACTOR : 1);
    smoothParam(master.gain, target, ctx.currentTime, 0.035);
  }
}

/**
 * Smoothly ducks ambient audio to -18 dB (~0.12×) while TTS playback or microphone capture is active.
 * Ref-counted so overlapping speech/mic callers never unduck prematurely.
 */
export function duckAmbient(active: boolean): void {
  const wasDucked = duckDepth > 0;
  if (active) {
    duckDepth += 1;
  } else {
    duckDepth = Math.max(0, duckDepth - 1);
  }
  const nowDucked = duckDepth > 0;
  if (wasDucked === nowDucked) return;
  if (!master || !ctx) return;

  const now = ctx.currentTime;
  const param = master.gain;
  const baseGain = perceptualGain(state.master);
  const target = nowDucked ? baseGain * DUCK_FACTOR : baseGain;
  const durSec = nowDucked ? 0.18 : 0.35;

  if (typeof param.cancelAndHoldAtTime === 'function') {
    param.cancelAndHoldAtTime(now);
  } else {
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
  }

  const safeStart = Math.max(0.0001, param.value);
  const safeTarget = Math.max(0.0001, target);
  if (param.value <= 0) {
    param.setValueAtTime(safeStart, now);
  }
  try {
    param.exponentialRampToValueAtTime(safeTarget, now + durSec);
  } catch {
    param.linearRampToValueAtTime(safeTarget, now + durSec);
  }
  if (target <= 0) {
    param.setValueAtTime(0, now + durSec + 0.005);
  }
}
const LAST_MIX_KEY = 'merkora.lastSoundMix.v1';

export function lastSoundMix(): Mix | null {
  try {
    const raw = JSON.parse(localStorage.getItem(LAST_MIX_KEY) ?? 'null') as Record<string, unknown> | null;
    if (!raw || typeof raw !== 'object') return null;
    const valid = new Set<string>(SOUNDS.map((s) => s.id));
    const clean: Mix = {};
    for (const [k, v] of Object.entries(raw)) {
      if (valid.has(k) && typeof v === 'number' && v > 0) clean[k as SoundId] = v;
    }
    return Object.keys(clean).length ? clean : null;
  } catch {
    return null;
  }
}

export function playMix(mix: Mix) {
  stopAll();
  const valid = new Set<string>(SOUNDS.map((s) => s.id));
  const clean: Mix = {};
  for (const [rawId, v] of Object.entries(mix)) {
    const id = (rawId === 'bowls' ? 'classical' : rawId) as SoundId;
    if (!valid.has(id) || typeof v !== 'number') continue;
    clean[id] = v;
    startVoice(id, v);
  }
  if (Object.keys(clean).length) {
    try {
      localStorage.setItem(LAST_MIX_KEY, JSON.stringify(clean));
    } catch {
      /* ignore private mode */
    }
  }
  set({ playing: clean, paused: false });
}
export function pauseAll() {
  (Object.keys(voices) as SoundId[]).forEach(stopVoice);
  set({ paused: true });
}
export function resumeAll() {
  for (const [id, v] of Object.entries(state.playing) as [SoundId, number][]) startVoice(id, v);
  set({ paused: false });
}
export function stopAll() {
  (Object.keys(voices) as SoundId[]).forEach(stopVoice);
  clearTimer();
  set({ playing: {}, paused: false });
}

let timer: number | undefined;
function clearTimer() {
  window.clearTimeout(timer);
  timer = undefined;
  if (state.timerEnd) set({ timerEnd: null });
}
/** Stops everything after `minutes` (null = no timer). */
export function setSleepTimer(minutes: number | null) {
  window.clearTimeout(timer);
  if (!minutes) return set({ timerEnd: null });
  const end = Date.now() + minutes * 60000;
  timer = window.setTimeout(() => stopAll(), minutes * 60000);
  set({ timerEnd: end });
}

// ---------- favourites (only on this device) ----------
export type Favourite = { name: string; mix: Mix };
const FAV_KEY = 'merkora.sound.favourites';
export function loadFavourites(): Favourite[] {
  try {
    const v = JSON.parse(localStorage.getItem(FAV_KEY) ?? '[]');
    if (!Array.isArray(v)) return [];
    const valid = new Set<string>(SOUNDS.map((s) => s.id));
    return v
      .filter((f): f is Favourite => Boolean(f && typeof f.name === 'string' && f.mix && typeof f.mix === 'object'))
      .map((f) => {
        const mix: Mix = {};
        for (const [k, val] of Object.entries(f.mix)) {
          const id = (k === 'bowls' ? 'classical' : k) as SoundId;
          if (valid.has(id) && typeof val === 'number') mix[id] = val;
        }
        return { name: f.name, mix };
      })
      .filter((f) => Object.keys(f.mix).length > 0);
  } catch {
    return [];
  }
}
export function saveFavourites(list: Favourite[]) {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {
    /* private mode */
  }
}
/** Ready-made mixes. */
export const PRESETS: Favourite[] = [
  { name: 'Klassik & Bibliothek', mix: { classical: 0.74, library: 0.3 } },
  { name: 'Lo-Fi Session', mix: { lofi: 0.78, rain: 0.32 } },
  { name: 'Regen am Fenster', mix: { rain: 0.78, piano: 0.48 } },
  { name: 'Unibibliothek', mix: { library: 0.78, rain: 0.25 } },
  { name: 'Nachtzug & Regen', mix: { train: 0.72, rain: 0.45 } },
  { name: 'Café & Fokus', mix: { cafe: 0.7, keyboard: 0.3 } },
  { name: 'Hütte im Wald', mix: { fire: 0.72, wind: 0.35, birds: 0.25 } },
  { name: 'Tiefer Fokus', mix: { brown: 0.65, pad: 0.35 } },
];

/** Short text of what is playing („Regen + Klavier“). */
export function mixLabel(mix: Mix): string {
  const names = SOUNDS.filter((s) => mix[s.id] !== undefined).map((s) => s.label);
  return names.length > 2 ? `${names.slice(0, 2).join(' + ')} + ${names.length - 2}` : names.join(' + ');
}

/** For checks in the browser console: window.merkoraSound.levels() while something plays. */
if (typeof window !== 'undefined') (window as unknown as { merkoraSound?: unknown }).merkoraSound = { levels: outputLevels, toggle: toggleSound, stop: stopAll };
