/**
 * Dedicated Web Audio Synthlab (Subtractive Synth + Analyser + EQ Trainer) &
 * Dual-Deck Procedural/MP3 DJ Mix Engine with 3-Band EQ Kills & Crossfader.
 */
import type { DjTrackSpec, SynthPatch } from './synthMixData';

type SynthVoiceHandle = {
  release: (now: number) => void;
};

class ClaveaSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private comp: DynamicsCompressorNode | null = null;
  public analyser: AnalyserNode | null = null;
  private held = new Map<number, SynthVoiceHandle>();

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.78;

      this.comp = this.ctx.createDynamicsCompressor();
      this.comp.threshold.value = -10;
      this.comp.ratio.value = 3.2;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.78;

      this.analyser.connect(this.comp).connect(this.masterGain).connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  noteOn(midi: number, patch: SynthPatch, velocity = 0.8) {
    const a = this.ensureCtx();
    if (!a || !this.analyser) return;
    const now = a.currentTime;
    const prev = this.held.get(midi);
    if (prev) {
      prev.release(now);
      this.held.delete(midi);
    }
    this.held.set(midi, this.spawnVoice(a, this.analyser, midi, now, patch, velocity));
  }

  noteOff(midi: number) {
    const h = this.held.get(midi);
    if (!h) return;
    this.held.delete(midi);
    if (this.ctx) h.release(this.ctx.currentTime);
  }

  allNotesOff() {
    const now = this.ctx?.currentTime ?? 0;
    for (const [, h] of this.held) h.release(now);
    this.held.clear();
  }

  playPreviewRiff(patch: SynthPatch) {
    const a = this.ensureCtx();
    if (!a || !this.analyser) return;
    const isBass = patch.cutoffHz < 700 || patch.wave1 === 'sine';
    const notes = isBass ? [45, 48, 52, 45] : [60, 63, 67, 70];
    const step = patch.attack > 0.3 ? 0.55 : 0.24;
    const dur = patch.attack > 0.3 ? 0.8 : 0.2;
    const now = a.currentTime + 0.02;
    notes.forEach((m, i) => {
      const h = this.spawnVoice(a, this.analyser!, m, now + i * step, patch, 0.78);
      h.release(now + i * step + dur);
    });
  }

  playEqTestBurst(targetHz: number, gainDb: number, eqEnabled: boolean) {
    const a = this.ensureCtx();
    if (!a || !this.analyser) return;
    const dur = 1.45;
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const ch = buf.getChannelData(0);
    // Warm pink-ish broadband noise + subtle harmonic saw texture so every band from 125 Hz..8 kHz is clearly audible
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const t = i / a.sampleRate;
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      const pink = (b0 + b1 + b2 + white * 0.04) * 0.55;
      const tone = 0.14 * Math.sin(2 * Math.PI * 110 * t) + 0.08 * Math.sin(2 * Math.PI * 220 * t) + 0.05 * Math.sin(2 * Math.PI * 330 * t);
      const env = t < 0.03 ? t / 0.03 : t > dur - 0.12 ? Math.max(0, (dur - t) / 0.12) : 1;
      ch[i] = (pink + tone) * env * 0.65;
    }

    const src = a.createBufferSource();
    src.buffer = buf;
    const eq = a.createBiquadFilter();
    eq.type = 'peaking';
    eq.frequency.value = targetHz;
    eq.Q.value = 1.9;
    eq.gain.value = eqEnabled ? gainDb : 0;

    src.connect(eq).connect(this.analyser);
    src.start();
  }

  private spawnVoice(
    a: AudioContext,
    dest: AudioNode,
    midi: number,
    at: number,
    patch: SynthPatch,
    velocity: number,
  ): SynthVoiceHandle {
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const filter = a.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(40, Math.min(18000, patch.cutoffHz)), at);
    filter.Q.setValueAtTime(Math.max(0.5, Math.min(20, patch.resonance)), at);

    const osc1 = a.createOscillator();
    osc1.type = patch.wave1;
    osc1.frequency.setValueAtTime(freq, at);

    const g1 = a.createGain();
    g1.gain.value = 0.72;
    osc1.connect(g1).connect(filter);

    const osc2 = a.createOscillator();
    osc2.type = patch.wave2;
    osc2.frequency.setValueAtTime(freq, at);
    osc2.detune.setValueAtTime(patch.detune, at);

    const g2 = a.createGain();
    g2.gain.value = Math.max(0, Math.min(1, patch.mix2)) * 0.72;
    osc2.connect(g2).connect(filter);

    let lfoOsc: OscillatorNode | null = null;
    if (patch.lfoDepth > 5) {
      lfoOsc = a.createOscillator();
      lfoOsc.type = 'sine';
      lfoOsc.frequency.setValueAtTime(Math.max(0.1, patch.lfoRate), at);
      const lfoGain = a.createGain();
      lfoGain.gain.setValueAtTime(patch.lfoDepth, at);
      lfoOsc.connect(lfoGain).connect(filter.frequency);
      lfoOsc.start(at);
    }

    const env = a.createGain();
    const peak = Math.max(0.08, Math.min(0.65, velocity * 0.42));
    const susLevel = Math.max(0.001, peak * Math.max(0.02, Math.min(1, patch.sustain)));
    const atkEnd = at + Math.max(0.006, patch.attack);
    const decEnd = atkEnd + Math.max(0.04, patch.decay);
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(peak, atkEnd);
    env.gain.exponentialRampToValueAtTime(susLevel, decEnd);

    filter.connect(env).connect(dest);
    osc1.start(at);
    osc2.start(at);

    let released = false;
    return {
      release: (relAt: number) => {
        if (released) return;
        released = true;
        const end = Math.max(relAt, at + 0.02);
        const relDur = Math.max(0.04, patch.release);
        try {
          env.gain.cancelScheduledValues(end);
          env.gain.setValueAtTime(Math.max(0.0005, env.gain.value), end);
          env.gain.exponentialRampToValueAtTime(0.0001, end + relDur);
          osc1.stop(end + relDur + 0.03);
          osc2.stop(end + relDur + 0.03);
          lfoOsc?.stop(end + relDur + 0.03);
        } catch {
          /* ignore */
        }
      },
    };
  }
}

export const claveaSynth = new ClaveaSynthEngine();

// ===================== DUAL-DECK DJ MIX ENGINE =====================

export type DeckId = 'A' | 'B';

export type DeckEqState = {
  low: number; // -24..+6 dB
  mid: number;
  high: number;
  killLow: boolean;
  killMid: boolean;
  killHigh: boolean;
};

type DeckRuntime = {
  trackTitle: string;
  baseBpm: number;
  pitchPct: number;
  playing: boolean;
  buffer: AudioBuffer | null;
  peaks: number[];
  source: AudioBufferSourceNode | null;
  offsetSec: number;
  startedAtAudio: number;
  lowFilter: BiquadFilterNode | null;
  midFilter: BiquadFilterNode | null;
  highFilter: BiquadFilterNode | null;
  xfadeGain: GainNode | null;
  eq: DeckEqState;
};

const DEFAULT_EQ: DeckEqState = {
  low: 0,
  mid: 0,
  high: 0,
  killLow: false,
  killMid: false,
  killHigh: false,
};

function makeEmptyDeck(): DeckRuntime {
  return {
    trackTitle: '',
    baseBpm: 122,
    pitchPct: 0,
    playing: false,
    buffer: null,
    peaks: [],
    source: null,
    offsetSec: 0,
    startedAtAudio: 0,
    lowFilter: null,
    midFilter: null,
    highFilter: null,
    xfadeGain: null,
    eq: { ...DEFAULT_EQ },
  };
}

function extractPeaks(buf: AudioBuffer, bins = 120): number[] {
  const ch = buf.getChannelData(0);
  const step = Math.max(1, Math.floor(ch.length / bins));
  const out: number[] = [];
  for (let i = 0; i < bins; i++) {
    let peak = 0;
    const start = i * step;
    const end = Math.min(ch.length, start + step);
    for (let j = start; j < end; j += Math.max(1, Math.floor(step / 24))) {
      const v = Math.abs(ch[j]);
      if (v > peak) peak = v;
    }
    out.push(Math.min(1, peak));
  }
  return out;
}

class ClaveaDjEngine {
  private ctx: AudioContext | null = null;
  private comp: DynamicsCompressorNode | null = null;
  private decks: Record<DeckId, DeckRuntime> = {
    A: makeEmptyDeck(),
    B: makeEmptyDeck(),
  };
  private crossfader = 0; // -1 (A) .. +1 (B)

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.comp = this.ctx.createDynamicsCompressor();
      this.comp.threshold.value = -9;
      this.comp.ratio.value = 4;
      this.comp.connect(this.ctx.destination);
      (['A', 'B'] as const).forEach((id) => this.initDeckNodes(id));
      this.applyCrossfader();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private initDeckNodes(id: DeckId) {
    if (!this.ctx || !this.comp) return;
    const d = this.decks[id];
    if (d.lowFilter) return;
    d.lowFilter = this.ctx.createBiquadFilter();
    d.lowFilter.type = 'lowshelf';
    d.lowFilter.frequency.value = 240;

    d.midFilter = this.ctx.createBiquadFilter();
    d.midFilter.type = 'peaking';
    d.midFilter.frequency.value = 1100;
    d.midFilter.Q.value = 0.8;

    d.highFilter = this.ctx.createBiquadFilter();
    d.highFilter.type = 'highshelf';
    d.highFilter.frequency.value = 4200;

    d.xfadeGain = this.ctx.createGain();
    d.lowFilter.connect(d.midFilter).connect(d.highFilter).connect(d.xfadeGain).connect(this.comp);
    this.applyEqNodes(id);
  }

  loadBuiltinTrack(id: DeckId, spec: DjTrackSpec) {
    const a = this.ensureCtx();
    if (!a) return;
    const wasPlaying = this.decks[id].playing;
    this.stopDeckSource(id);
    const buf = this.synthesizeBeatBuffer(a, spec);
    this.decks[id].trackTitle = spec.title;
    this.decks[id].baseBpm = spec.bpm;
    this.decks[id].buffer = buf;
    this.decks[id].peaks = extractPeaks(buf);
    this.decks[id].offsetSec = 0;
    if (wasPlaying) this.startDeckSource(id);
  }

  async loadAudioFile(id: DeckId, file: File): Promise<void> {
    const a = this.ensureCtx();
    if (!a) return;
    const bytes = await file.arrayBuffer();
    const decoded = await a.decodeAudioData(bytes);
    this.stopDeckSource(id);
    this.decks[id].trackTitle = file.name.replace(/\.[^.]+$/, '');
    this.decks[id].buffer = decoded;
    this.decks[id].peaks = extractPeaks(decoded);
    this.decks[id].offsetSec = 0;
    this.decks[id].playing = false;
  }

  togglePlay(id: DeckId): boolean {
    const a = this.ensureCtx();
    if (!a) return false;
    const d = this.decks[id];
    if (!d.buffer) return false;
    if (d.playing) {
      d.offsetSec = this.computeCurrentOffset(id);
      this.stopDeckSource(id);
      d.playing = false;
    } else {
      this.startDeckSource(id);
    }
    return d.playing;
  }

  cueToStart(id: DeckId) {
    const d = this.decks[id];
    this.stopDeckSource(id);
    d.offsetSec = 0;
    d.playing = false;
  }

  stopAll() {
    (['A', 'B'] as const).forEach((id) => {
      this.stopDeckSource(id);
      this.decks[id].playing = false;
    });
  }

  setPitchPct(id: DeckId, pct: number) {
    const d = this.decks[id];
    const clamped = Math.max(-8, Math.min(8, pct));
    if (d.playing && this.ctx) {
      d.offsetSec = this.computeCurrentOffset(id);
      d.startedAtAudio = this.ctx.currentTime;
    }
    d.pitchPct = clamped;
    if (d.source) d.source.playbackRate.value = Math.max(0.5, 1 + clamped / 100);
  }

  nudgeDeck(id: DeckId, deltaPct: number) {
    const d = this.decks[id];
    if (!d.source) return;
    d.source.playbackRate.value = Math.max(0.5, 1 + (d.pitchPct + deltaPct) / 100);
    window.setTimeout(() => {
      if (d.source) d.source.playbackRate.value = Math.max(0.5, 1 + d.pitchPct / 100);
    }, 180);
  }

  setEq(id: DeckId, patch: Partial<DeckEqState>) {
    this.decks[id].eq = { ...this.decks[id].eq, ...patch };
    this.applyEqNodes(id);
  }

  setCrossfader(val: number) {
    this.crossfader = Math.max(-1, Math.min(1, val));
    this.applyCrossfader();
  }

  getDeckSnapshot(id: DeckId) {
    const d = this.decks[id];
    const rate = 1 + d.pitchPct / 100;
    const dur = d.buffer?.duration ?? 1;
    const off = d.playing ? this.computeCurrentOffset(id) : d.offsetSec;
    return {
      playing: d.playing,
      effectiveBpm: d.baseBpm * rate,
      pitchPct: d.pitchPct,
      progress: (off % dur) / dur,
      peaks: d.peaks,
      eq: d.eq,
      title: d.trackTitle,
    };
  }

  private applyCrossfader() {
    const gA = this.decks.A.xfadeGain;
    const gB = this.decks.B.xfadeGain;
    if (!gA || !gB) return;
    const angle = ((this.crossfader + 1) * Math.PI) / 4; // 0..PI/2
    gA.gain.value = Math.cos(angle);
    gB.gain.value = Math.sin(angle);
  }

  private applyEqNodes(id: DeckId) {
    const d = this.decks[id];
    if (!d.lowFilter || !d.midFilter || !d.highFilter) return;
    d.lowFilter.gain.value = d.eq.killLow ? -42 : d.eq.low;
    d.midFilter.gain.value = d.eq.killMid ? -42 : d.eq.mid;
    d.highFilter.gain.value = d.eq.killHigh ? -42 : d.eq.high;
  }

  private computeCurrentOffset(id: DeckId): number {
    const d = this.decks[id];
    if (!this.ctx || !d.buffer || !d.playing) return d.offsetSec;
    const elapsed = Math.max(0, this.ctx.currentTime - d.startedAtAudio);
    const rate = 1 + d.pitchPct / 100;
    return (d.offsetSec + elapsed * rate) % d.buffer.duration;
  }

  private startDeckSource(id: DeckId) {
    if (!this.ctx) return;
    this.initDeckNodes(id);
    const d = this.decks[id];
    if (!d.buffer || !d.lowFilter) return;
    this.stopDeckSource(id);
    const src = this.ctx.createBufferSource();
    src.buffer = d.buffer;
    src.loop = true;
    src.playbackRate.value = Math.max(0.5, 1 + d.pitchPct / 100);
    src.connect(d.lowFilter);
    src.start(0, d.offsetSec % d.buffer.duration);
    d.source = src;
    d.startedAtAudio = this.ctx.currentTime;
    d.playing = true;
  }

  private stopDeckSource(id: DeckId) {
    const d = this.decks[id];
    if (d.source) {
      try {
        d.source.stop();
        d.source.disconnect();
      } catch {
        /* ignore */
      }
      d.source = null;
    }
  }

  /** Synthesizes a punchy 2-bar procedural beat loop (Kick, Snare, Hats, Bass & Chords) with zero loop clicks. */
  private synthesizeBeatBuffer(a: AudioContext, spec: DjTrackSpec): AudioBuffer {
    const sr = a.sampleRate;
    const beats = 8; // 2 bars of 4/4
    const beatSec = 60 / spec.bpm;
    const totalSec = beats * beatSec;
    const totalSamples = Math.floor(sr * totalSec);
    const buf = a.createBuffer(2, totalSamples, sr);
    const L = buf.getChannelData(0);
    const R = buf.getChannelData(1);

    const kickBeats = spec.style === 'boombap' ? [0, 1.5, 2.75, 4, 5.5] : [0, 1, 2, 3, 4, 5, 6, 7];
    const snareBeats = spec.style === 'tech' ? [1, 3, 5, 7] : [1, 3, 5, 7];
    const rootHz = 440 * Math.pow(2, (spec.rootMidi - 69) / 12);
    const chordThird = spec.minor ? 3 : 4;

    // Seeded pseudo-random noise for clean crisp hi-hats/snare
    let rng = 123456;
    const rand = () => {
      rng = (rng * 1664525 + 1013904223) >>> 0;
      return (rng / 4294967296) * 2 - 1;
    };

    for (let i = 0; i < totalSamples; i++) {
      const t = i / sr;
      const beat = t / beatSec;
      const beatFrac = beat - Math.floor(beat);
      let sampleL = 0;
      let sampleR = 0;

      // Kick punch
      for (const kb of kickBeats) {
        const dt = t - kb * beatSec;
        if (dt >= 0 && dt < 0.22) {
          const pitch = 46 + 115 * Math.exp(-dt * 36);
          const kickEnv = Math.exp(-dt * 14);
          const kVal = Math.sin(2 * Math.PI * pitch * dt) * kickEnv * 0.62;
          sampleL += kVal;
          sampleR += kVal;
        }
      }

      // Snare / Clap on 2 & 4
      for (const sb of snareBeats) {
        const dt = t - sb * beatSec;
        if (dt >= 0 && dt < 0.16) {
          const nEnv = Math.exp(-dt * 22);
          const sVal = rand() * nEnv * (spec.style === 'boombap' ? 0.34 : 0.24);
          sampleL += sVal;
          sampleR += sVal;
        }
      }

      // 8th-note off-beat hi-hats
      const eighthIdx = Math.floor(beat * 2);
      const dtHat = t - (eighthIdx * 0.5) * beatSec;
      if (dtHat >= 0 && dtHat < 0.055) {
        const hatAmp = eighthIdx % 2 === 1 ? 0.16 : 0.06;
        const hVal = rand() * Math.exp(-dtHat * 58) * hatAmp;
        sampleL += hVal * 0.9;
        sampleR += hVal * 1.1;
      }

      // Groovy bassline (root + octave/fifth step)
      const bassStep = Math.floor(beat * 2) % 4;
      const bassFreq = bassStep === 2 ? rootHz * 1.5 : bassStep === 3 ? rootHz * 1.189 : rootHz;
      const sidechain = Math.min(1, beatFrac * 3.2);
      const bassWave = Math.sin(2 * Math.PI * bassFreq * t) * 0.28 + Math.sin(4 * Math.PI * bassFreq * t) * 0.08;
      sampleL += bassWave * sidechain;
      sampleR += bassWave * sidechain;

      // Wide chord stabs
      const stabFrac = (beat * 2) % 3;
      if (stabFrac < 0.8 && (spec.style === 'house' || spec.style === 'melodic' || spec.style === 'disco')) {
        const chordEnv = Math.exp(-stabFrac * 4.5) * 0.13;
        const f1 = rootHz * 2;
        const f2 = f1 * Math.pow(2, chordThird / 12);
        const f3 = f1 * Math.pow(2, 7 / 12);
        const cL = (Math.sin(2 * Math.PI * f1 * t) + Math.sin(2 * Math.PI * f2 * t)) * chordEnv;
        const cR = (Math.sin(2 * Math.PI * f2 * t) + Math.sin(2 * Math.PI * f3 * t)) * chordEnv;
        sampleL += cL;
        sampleR += cR;
      }

      // Soft 8ms edge fade for seamless looping
      const edge = Math.min(1, i / (sr * 0.008), (totalSamples - 1 - i) / (sr * 0.008));
      L[i] = Math.max(-0.92, Math.min(0.92, sampleL * edge));
      R[i] = Math.max(-0.92, Math.min(0.92, sampleR * edge));
    }

    return buf;
  }
}

export const claveaDj = new ClaveaDjEngine();
