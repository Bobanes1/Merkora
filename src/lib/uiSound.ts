/** Subtle warm marimba/kalimba UI sounds for small moments: flip, check off, right/wrong, level up, unlock. */
import { audioContext } from './ambient';
import { pushToast } from './jobs';
import { playerLevel, totalXp } from './path';
import { emitBurst } from './sparks';
import { getState, subscribe } from './store';

const levelNow = () => playerLevel(totalXp(getState().data)).level;

export type UiSound = 'tick' | 'step' | 'flip' | 'right' | 'combo' | 'wrong' | 'level' | 'unlock' | 'hint' | 'boss';

/** Returns true when Calm Mode is active (via settings or optional localStorage flag). */
export function isCalmMode(): boolean {
  if (getState().data.settings.experienceMode === 'calm') return true;
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('merkora.calmMode') : null;
    return raw === '1' || raw === 'true';
  } catch {
    return false;
  }
}

type MarimbaNote = {
  /** Start offset in seconds. */
  at: number;
  /** Fundamental frequency in Hz. */
  freq: number;
  /** Decay duration in seconds. */
  len: number;
  /** Brightness / tone color: 'wood' (warm marimba), 'kalimba' (shimmering tine), or 'muted' (soft low tap). */
  color: 'wood' | 'kalimba' | 'muted';
  /** Relative gain weight (default 1). */
  gain?: number;
};

const NOTES: Record<Exclude<UiSound, 'flip'>, MarimbaNote[]> = {
  tick: [{ at: 0, freq: 1046.5, len: 0.085, color: 'wood', gain: 0.72 }],
  step: [{ at: 0, freq: 784, len: 0.075, color: 'wood', gain: 0.7 }],
  right: [
    { at: 0, freq: 587.33, len: 0.17, color: 'wood' },
    { at: 0.075, freq: 880, len: 0.24, color: 'kalimba' },
  ],
  combo: [
    { at: 0, freq: 587.33, len: 0.14, color: 'wood' },
    { at: 0.065, freq: 783.99, len: 0.17, color: 'wood' },
    { at: 0.13, freq: 1174.66, len: 0.28, color: 'kalimba' },
  ],
  wrong: [
    { at: 0, freq: 246.94, len: 0.18, color: 'muted', gain: 0.85 },
    { at: 0.095, freq: 196, len: 0.24, color: 'muted', gain: 0.75 },
  ],
  hint: [
    { at: 0, freq: 523.25, len: 0.15, color: 'kalimba', gain: 0.85 },
    { at: 0.07, freq: 659.25, len: 0.22, color: 'kalimba', gain: 0.85 },
  ],
  boss: [
    { at: 0, freq: 523.25, len: 0.22, color: 'wood' },
    { at: 0.06, freq: 659.25, len: 0.22, color: 'wood' },
    { at: 0.12, freq: 783.99, len: 0.24, color: 'wood' },
    { at: 0.18, freq: 1046.5, len: 0.44, color: 'kalimba' },
    { at: 0.18, freq: 1318.5, len: 0.38, color: 'kalimba', gain: 0.65 },
    { at: 0.18, freq: 1567.98, len: 0.34, color: 'kalimba', gain: 0.5 },
  ],
  level: [
    { at: 0, freq: 523.25, len: 0.18, color: 'wood' },
    { at: 0.095, freq: 659.25, len: 0.18, color: 'wood' },
    { at: 0.19, freq: 783.99, len: 0.2, color: 'kalimba' },
    { at: 0.29, freq: 1046.5, len: 0.44, color: 'kalimba' },
  ],
  unlock: [
    { at: 0, freq: 1046.5, len: 0.15, color: 'kalimba', gain: 0.8 },
    { at: 0.065, freq: 1318.5, len: 0.16, color: 'kalimba', gain: 0.85 },
    { at: 0.13, freq: 1567.98, len: 0.2, color: 'kalimba', gain: 0.9 },
    { at: 0.2, freq: 2093, len: 0.38, color: 'kalimba', gain: 0.8 },
  ],
};

type WarmBus = {
  input: GainNode;
};

const warmBuses = new WeakMap<AudioContext, WarmBus>();
const noiseBuffers = new WeakMap<AudioContext, AudioBuffer>();

/** Shared subtle delay-feedback room tail per AudioContext so plucks decay organically. */
function getWarmBus(c: AudioContext): WarmBus {
  const existing = warmBuses.get(c);
  if (existing) return existing;

  const input = c.createGain();
  const dry = c.createGain();
  dry.gain.value = 0.92;

  const delay = c.createDelay(0.25);
  delay.delayTime.value = 0.068;

  const fbFilter = c.createBiquadFilter();
  fbFilter.type = 'lowpass';
  fbFilter.frequency.value = 1750;
  fbFilter.Q.value = 0.5;

  const feedback = c.createGain();
  feedback.gain.value = 0.22;

  const wet = c.createGain();
  wet.gain.value = 0.18;

  input.connect(dry);
  dry.connect(c.destination);

  input.connect(delay);
  delay.connect(fbFilter);
  fbFilter.connect(wet);
  wet.connect(c.destination);
  fbFilter.connect(feedback);
  feedback.connect(delay);

  const bus: WarmBus = { input };
  warmBuses.set(c, bus);
  return bus;
}

function getSoftNoiseBuffer(c: AudioContext): AudioBuffer {
  const cached = noiseBuffers.get(c);
  if (cached) return cached;
  const len = Math.max(1, Math.floor(c.sampleRate * 0.07));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.08 * white) / 1.08;
    const env = Math.sin((Math.PI * i) / len);
    data[i] = last * env * 2.4;
  }
  noiseBuffers.set(c, buf);
  return buf;
}

/** Synthesizes a warm low-pass filtered marimba/kalimba pluck with soft exponential envelope. */
function schedulePluck(c: AudioContext, dest: AudioNode, t: number, freq: number, len: number, color: MarimbaNote['color'], peak: number) {
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  const startCut = color === 'muted' ? Math.min(freq * 2.6, 1200) : Math.min(freq * 4.4, 3800);
  const endCut = color === 'muted' ? Math.min(freq * 1.35, 650) : Math.min(freq * 1.75, 1500);
  lp.frequency.setValueAtTime(Math.max(180, startCut), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(160, endCut), t + len);
  lp.Q.value = color === 'kalimba' ? 1.1 : 0.65;

  const env = c.createGain();
  const attack = color === 'muted' ? 0.008 : 0.005;
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(Math.max(0.0002, peak), t + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, t + len);

  lp.connect(env);
  env.connect(dest);

  // Fundamental warm body
  const osc1 = c.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, t);
  osc1.connect(lp);
  osc1.start(t);
  osc1.stop(t + len + 0.04);

  // Marimba/kalimba overtone: woody 4th-harmonic knock or gentle 2nd-harmonic shimmer
  const harmonicRatio = color === 'kalimba' ? 2 : color === 'wood' ? 3.98 : 2;
  const harmonicGainVal = color === 'kalimba' ? 0.16 : color === 'wood' ? 0.11 : 0.08;
  const harmonicDecay = color === 'kalimba' ? len * 0.55 : Math.min(0.032, len * 0.35);

  const osc2 = c.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * harmonicRatio, t);
  const hGain = c.createGain();
  hGain.gain.setValueAtTime(0.0001, t);
  hGain.gain.linearRampToValueAtTime(harmonicGainVal, t + 0.002);
  hGain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.015, harmonicDecay));
  osc2.connect(hGain);
  hGain.connect(lp);
  osc2.start(t);
  osc2.stop(t + Math.max(0.04, harmonicDecay + 0.02));
}

/** Subtle tactile card-flip sound: soft filtered brush + tiny warm wooden tap. */
function scheduleFlip(c: AudioContext, dest: AudioNode, t0: number, vol: number) {
  try {
    const src = c.createBufferSource();
    src.buffer = getSoftNoiseBuffer(c);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, t0);
    bp.frequency.exponentialRampToValueAtTime(1750, t0 + 0.055);
    bp.Q.value = 0.85;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.linearRampToValueAtTime(Math.max(0.0002, vol * 0.42), t0 + 0.012);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.062);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(dest);
    src.start(t0);
    src.stop(t0 + 0.07);
  } catch {
    /* ignore noise fallback */
  }
  schedulePluck(c, dest, t0 + 0.012, 440, 0.065, 'wood', vol * 0.45);
}

function scheduleSound(c: AudioContext, name: UiSound, vol: number, streak?: number) {
  const bus = getWarmBus(c);
  const t0 = c.currentTime + 0.012;
  if (name === 'flip') {
    scheduleFlip(c, bus.input, t0, vol);
    return;
  }
  const pitchMul =
    name === 'combo' ? Math.pow(1.06, Math.min(Math.max(0, (streak ?? 2) - 2), 5)) : 1;
  for (const n of NOTES[name]) {
    schedulePluck(c, bus.input, t0 + n.at, n.freq * pitchMul, n.len, n.color, vol * (n.gain ?? 1));
  }
}

export function playUi(name: UiSound, opts?: { streak?: number }) {
  const s = getState().data.settings;
  if (s.uiSounds === false) return;
  const c = audioContext();
  if (!c) return;
  const calmFactor = isCalmMode() ? 0.4 : 1;
  const vol = 0.14 * (s.soundVolume ?? 0.5) * calmFactor;
  if (vol <= 0.0002) return;

  if (c.state === 'suspended') {
    void c
      .resume()
      .then(() => {
        if (c.state === 'running') scheduleSound(c, name, vol, opts?.streak);
      })
      .catch(() => undefined);
    return;
  }
  if (c.state === 'running') {
    scheduleSound(c, name, vol, opts?.streak);
  }
}

/** Plays the fanfare when the level goes up (started once by the app). */
let watching = false;
export function watchLevelUps() {
  if (watching) return;
  watching = true;
  let lastXpByDay = getState().data.game.xpByDay;
  let last = levelNow();
  subscribe(() => {
    const nextXpByDay = getState().data.game.xpByDay;
    if (nextXpByDay === lastXpByDay) return;
    lastXpByDay = nextXpByDay;
    const now = levelNow();
    if (now > last) {
      playUi('level');
      pushToast({ text: `Stufe ${now} erreicht!`, ok: true, to: '/stats', toLabel: 'Ansehen' });
      if (typeof window !== 'undefined') {
        emitBurst({ x: Math.round(window.innerWidth * 0.5), y: Math.min(120, Math.round(window.innerHeight * 0.18)) }, 'combo');
      }
    }
    last = now;
  });
}
