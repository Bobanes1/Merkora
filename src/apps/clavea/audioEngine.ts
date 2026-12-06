/**
 * Clavea Studio – Polyphonic Web Audio Studio Engine & Groove Drum Synth:
 * - True Note-On / Note-Off with velocity sensitivity and realistic CC 64 Sustain Pedal damper hold
 * - Prefers persistent Cache Storage ('clavea-audio-v1') for offline Yamaha C5 samples
 * - 5 Studio voices: Grand Piano, Lo-Fi Felt, Rhodes E-Piano, Analog Poly Synth, Studio Pad
 * - Integrated low-latency drum/metronome engine for Jam & Producer sessions
 */
import { nearestPianoSample, PIANO_SAMPLES } from '../../lib/musicAudio';
import type { StudioVoice } from './claveaStore';
import { midiToFreq } from './musicTheory';

export const CLAVEA_AUDIO_CACHE = 'clavea-audio-v1';

export type MetronomeSubdiv = 1 | 2 | 3;

/** Maps a lookahead clock tick to beat index, downbeat flag, and subdivision flag. */
export function computeMetronomeStep(
  stepIndex: number,
  beatsPerBar: number,
  subdiv: MetronomeSubdiv,
): { beat: number; isDownbeat: boolean; isSub: boolean } {
  const safeSub = subdiv >= 3 ? 3 : subdiv === 2 ? 2 : 1;
  const safeBeats = Math.max(1, beatsPerBar);
  const beatStep = ((stepIndex % safeSub) + safeSub) % safeSub;
  const isSub = beatStep !== 0;
  const beat = Math.floor(stepIndex / safeSub) % safeBeats;
  return { beat, isDownbeat: !isSub && beat === 0, isSub };
}

type ActiveVoice = {
  release: (now: number) => void;
  midi: number;
};

class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private comp: DynamicsCompressorNode | null = null;
  private reverb: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private loading = new Set<string>();
  private rawBytes = new Map<string, Promise<ArrayBuffer | null>>();

  private heldVoices = new Map<number, ActiveVoice>();
  private sustainedNotes = new Map<number, ActiveVoice>();
  private sustainDown = false;
  private voice: StudioVoice = 'grand';
  private volume = 0.85;
  private reverbMix = 0.22;
  private muted = false;
  private recDest: MediaStreamAudioDestinationNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recChunks: Blob[] = [];

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.comp = this.ctx.createDynamicsCompressor();
      this.comp.threshold.value = -12;
      this.comp.knee.value = 16;
      this.comp.ratio.value = 3.5;
      this.comp.attack.value = 0.003;
      this.comp.release.value = 0.16;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.comp.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = this.buildHallImpulse(this.ctx);
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = this.reverbMix;
      this.reverbSend.connect(this.reverb);
      this.reverb.connect(this.comp);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private buildHallImpulse(a: AudioContext): AudioBuffer {
    const len = Math.floor(a.sampleRate * 1.9);
    const buf = a.createBuffer(2, len, a.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.7);
        lp = lp * 0.72 + (Math.random() * 2 - 1) * env * 0.28;
        d[i] = lp * (i < 700 ? i / 700 : 1);
      }
    }
    return buf;
  }

  private async fetchSampleBytes(note: string): Promise<ArrayBuffer | null> {
    let p = this.rawBytes.get(note);
    if (!p) {
      const url = `/audio/piano/${note}.mp3`;
      p = (async () => {
        try {
          if (typeof caches !== 'undefined') {
            const cache = await caches.open(CLAVEA_AUDIO_CACHE);
            const hit = await cache.match(url);
            if (hit) return await hit.arrayBuffer();
          }
          const res = await fetch(url);
          return res.ok ? await res.arrayBuffer() : null;
        } catch {
          return null;
        }
      })();
      this.rawBytes.set(note, p);
    }
    return p;
  }

  private async ensureSample(a: AudioContext, note: string) {
    if (this.buffers.has(note) || this.loading.has(note)) return;
    this.loading.add(note);
    try {
      const bytes = await this.fetchSampleBytes(note);
      if (!bytes) return;
      const decoded = await a.decodeAudioData(bytes.slice(0));
      this.buffers.set(note, decoded);
    } catch {
      /* ignore */
    } finally {
      this.loading.delete(note);
    }
  }

  preloadSamples() {
    const a = this.ensureCtx();
    if (!a) return;
    const ordered = [...PIANO_SAMPLES].sort((x, y) => Math.abs(x.midi - 64) - Math.abs(y.midi - 64));
    for (const s of ordered) void this.ensureSample(a, s.note);
  }

  setConfig(voice: StudioVoice, volume: number, muted: boolean, reverbMix?: number) {
    this.voice = voice;
    this.volume = Math.max(0, Math.min(1, volume));
    this.muted = muted;
    if (this.masterGain) this.masterGain.gain.value = muted ? 0 : this.volume;
    if (typeof reverbMix === 'number') this.setReverbMix(reverbMix);
  }

  setReverbMix(mix: number) {
    this.reverbMix = Math.max(0, Math.min(0.85, mix));
    if (this.reverbSend) this.reverbSend.gain.value = this.reverbMix;
  }

  getCurrentTime(): number {
    return this.ensureCtx()?.currentTime ?? 0;
  }

  setSustain(down: boolean) {
    if (this.sustainDown === down) return;
    this.sustainDown = down;
    if (!down && this.ctx) {
      const now = this.ctx.currentTime;
      for (const [, v] of this.sustainedNotes) v.release(now);
      this.sustainedNotes.clear();
    }
  }

  allNotesOff() {
    const now = this.ctx?.currentTime ?? 0;
    for (const [, v] of this.heldVoices) v.release(now);
    for (const [, v] of this.sustainedNotes) v.release(now);
    this.heldVoices.clear();
    this.sustainedNotes.clear();
  }

  noteOn(midi: number, velocity = 0.8) {
    if (this.muted) return;
    const a = this.ensureCtx();
    if (!a || !this.comp) return;
    const now = a.currentTime;

    // Retrigger cleanly if already held/sustained
    const prevHeld = this.heldVoices.get(midi);
    if (prevHeld) {
      prevHeld.release(now);
      this.heldVoices.delete(midi);
    }
    const prevSus = this.sustainedNotes.get(midi);
    if (prevSus) {
      prevSus.release(now);
      this.sustainedNotes.delete(midi);
    }

    const v = Math.max(0.08, Math.min(1, velocity));
    const voiceObj = this.spawnVoice(a, this.comp, midi, now, v, this.voice);
    this.heldVoices.set(midi, voiceObj);
  }

  noteOff(midi: number) {
    const v = this.heldVoices.get(midi);
    if (!v) return;
    this.heldVoices.delete(midi);
    if (this.sustainDown) {
      this.sustainedNotes.set(midi, v);
    } else if (this.ctx) {
      v.release(this.ctx.currentTime);
    }
  }

  playTimedNote(midi: number, delaySec = 0, durSec = 0.7, velocity = 0.72, overrideVoice?: StudioVoice) {
    if (this.muted) return;
    const a = this.ensureCtx();
    if (!a) return;
    this.playTimedNoteAt(midi, a.currentTime + delaySec, durSec, velocity, overrideVoice);
  }

  playTimedNoteAt(midi: number, audioTime: number, durSec = 0.7, velocity = 0.72, overrideVoice?: StudioVoice) {
    if (this.muted) return;
    const a = this.ensureCtx();
    if (!a || !this.comp) return;
    const at = Math.max(a.currentTime, audioTime);
    const v = this.spawnVoice(a, this.comp, midi, at, velocity, overrideVoice ?? this.voice);
    v.release(at + Math.max(0.08, durSec));
  }

  private spawnVoice(
    a: AudioContext,
    dest: AudioNode,
    midi: number,
    at: number,
    velocity: number,
    voice: StudioVoice,
  ): ActiveVoice {
    // Acoustic / Felt piano path via real Yamaha C5 samples
    if (voice === 'grand' || voice === 'felt') {
      const pick = nearestPianoSample(midi);
      const buf = this.buffers.get(pick.note);
      if (buf) {
        const src = a.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = pick.rate;

        const lp = a.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(
          voice === 'felt' ? 900 + velocity * 1400 : 2800 + velocity * 7500,
          at,
        );

        const gain = a.createGain();
        const peak = Math.min(1.3, velocity * (voice === 'felt' ? 0.58 : 0.72));
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.linearRampToValueAtTime(peak, at + (voice === 'felt' ? 0.016 : 0.004));

        const pan = typeof a.createStereoPanner === 'function' ? a.createStereoPanner() : null;
        src.connect(lp).connect(gain);
        if (pan) {
          pan.pan.value = Math.max(-0.6, Math.min(0.6, (midi - 64) / 34));
          gain.connect(pan);
          pan.connect(dest);
          if (this.reverbSend) pan.connect(this.reverbSend);
        } else {
          gain.connect(dest);
          if (this.reverbSend) gain.connect(this.reverbSend);
        }
        src.start(at);

        let released = false;
        return {
          midi,
          release: (relAt: number) => {
            if (released) return;
            released = true;
            const end = Math.max(relAt, at + 0.03);
            try {
              gain.gain.cancelScheduledValues(end);
              gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), end);
              gain.gain.exponentialRampToValueAtTime(0.0001, end + 0.28);
              src.stop(end + 0.32);
            } catch {
              /* ignore */
            }
          },
        };
      }
      void this.ensureSample(a, pick.note);
    }

    // Physical-modeling / Studio Synth / Rhodes / Pad synthesis
    const f0 = midiToFreq(midi);
    const lp = a.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(
      voice === 'pad' ? 1600 : voice === 'synth' ? 1200 + velocity * 3400 : 1800 + velocity * 3600,
      at,
    );
    lp.Q.value = voice === 'synth' ? 2.2 : 0.8;

    const gain = a.createGain();
    const peak = velocity * (voice === 'pad' ? 0.22 : 0.28);
    const atk = voice === 'pad' ? 0.14 : 0.008;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(peak, at + atk);
    if (voice === 'grand' || voice === 'felt' || voice === 'rhodes') {
      gain.gain.exponentialRampToValueAtTime(peak * 0.45, at + 0.45);
    }

    lp.connect(gain);
    gain.connect(dest);
    if (this.reverbSend) gain.connect(this.reverbSend);

    const defs: [OscillatorType, number, number][] =
      voice === 'rhodes'
        ? [
            ['sine', 1, 0],
            ['sine', 2, 2],
            ['triangle', 1, -2],
          ]
        : voice === 'synth'
          ? [
              ['sawtooth', 1, -7],
              ['sawtooth', 1, 7],
              ['square', 0.5, 0],
            ]
          : voice === 'pad'
            ? [
                ['sawtooth', 1, -10],
                ['sawtooth', 1, 10],
                ['triangle', 2, 0],
              ]
            : [
                ['triangle', 1, 0],
                ['sine', 2, 1.5],
              ];

    const oscs = defs.map(([type, mult, det]) => {
      const o = a.createOscillator();
      o.type = type;
      o.frequency.value = f0 * mult;
      o.detune.value = det;
      o.connect(lp);
      o.start(at);
      return o;
    });

    let released = false;
    return {
      midi,
      release: (relAt: number) => {
        if (released) return;
        released = true;
        const end = Math.max(relAt, at + 0.04);
        const relDur = voice === 'pad' ? 0.55 : 0.22;
        try {
          gain.gain.cancelScheduledValues(end);
          gain.gain.setValueAtTime(Math.max(0.0005, gain.gain.value), end);
          gain.gain.exponentialRampToValueAtTime(0.0001, end + relDur);
          for (const o of oscs) o.stop(end + relDur + 0.04);
        } catch {
          /* ignore */
        }
      },
    };
  }

  /** Offline audio jam recording via Web Audio MediaStreamAudioDestinationNode + MediaRecorder. */
  isRecordingSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof MediaRecorder !== 'undefined' &&
      typeof AudioContext !== 'undefined'
    );
  }

  startRecording(): boolean {
    const a = this.ensureCtx();
    if (!a || !this.masterGain || !this.isRecordingSupported()) return false;
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') return true;
    try {
      if (!this.recDest && typeof a.createMediaStreamDestination === 'function') {
        this.recDest = a.createMediaStreamDestination();
        this.masterGain.connect(this.recDest);
      }
      if (!this.recDest) return false;
      this.recChunks = [];
      const mr = new MediaRecorder(this.recDest.stream);
      mr.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) this.recChunks.push(ev.data);
      };
      mr.start(250);
      this.mediaRecorder = mr;
      return true;
    } catch {
      return false;
    }
  }

  stopRecording(): Promise<Blob | null> {
    const mr = this.mediaRecorder;
    if (!mr) return Promise.resolve(null);
    return new Promise((resolve) => {
      if (mr.state === 'inactive') {
        this.mediaRecorder = null;
        resolve(this.recChunks.length ? new Blob(this.recChunks, { type: mr.mimeType || 'audio/webm' }) : null);
        return;
      }
      mr.onstop = () => {
        const chunks = this.recChunks.slice();
        this.recChunks = [];
        this.mediaRecorder = null;
        resolve(chunks.length ? new Blob(chunks, { type: mr.mimeType || 'audio/webm' }) : null);
      };
      try {
        mr.stop();
      } catch {
        this.mediaRecorder = null;
        resolve(null);
      }
    });
  }

  /** Lightweight drum/metronome synthesizer for backing grooves and practice clicks. */
  playDrum(kind: 'kick' | 'snare' | 'hat' | 'click' | 'accent' | 'sub', delaySec = 0) {
    if (this.muted) return;
    const a = this.ensureCtx();
    if (!a) return;
    this.playDrumAt(kind, a.currentTime + delaySec);
  }

  playDrumAt(kind: 'kick' | 'snare' | 'hat' | 'click' | 'accent' | 'sub', audioTime: number) {
    if (this.muted) return;
    const a = this.ensureCtx();
    if (!a || !this.comp) return;
    const t = Math.max(a.currentTime, audioTime);

    if (kind === 'kick') {
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(135, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      g.gain.setValueAtTime(0.45, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g).connect(this.comp);
      o.start(t);
      o.stop(t + 0.22);
      return;
    }

    if (kind === 'click' || kind === 'accent' || kind === 'sub') {
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = 'triangle';
      const freq = kind === 'accent' ? 1280 : kind === 'sub' ? 1520 : 860;
      const amp = kind === 'accent' ? 0.22 : kind === 'sub' ? 0.065 : 0.13;
      const durClick = kind === 'sub' ? 0.032 : 0.05;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(amp, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + durClick);
      o.connect(g).connect(this.comp);
      o.start(t);
      o.stop(t + durClick + 0.01);
      return;
    }

    // Snare / Hi-Hat via filtered short noise
    const dur = kind === 'snare' ? 0.14 : 0.045;
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, kind === 'snare' ? 1.8 : 2.6);
    const src = a.createBufferSource();
    src.buffer = buf;
    const filt = a.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.value = kind === 'snare' ? 950 : 5800;
    const g = a.createGain();
    g.gain.value = kind === 'snare' ? 0.22 : 0.11;
    src.connect(filt).connect(g).connect(this.comp);
    src.start(t);
    src.stop(t + dur + 0.02);
  }
}

export class StudioLookaheadClock {
  private onStep: (stepIndex: number, audioTime: number) => void;
  private bpm: number;
  private stepsPerBeat: number;
  private swing: number;
  private timer: number | null = null;
  private stepIdx = 0;
  private nextBeatStartTime = 0;

  constructor(
    onStep: (stepIndex: number, audioTime: number) => void,
    opts: { bpm: number; stepsPerBeat?: number; swing?: number },
  ) {
    this.onStep = onStep;
    this.bpm = Math.max(30, Math.min(240, opts.bpm));
    this.stepsPerBeat = Math.max(1, opts.stepsPerBeat ?? 1);
    this.swing = Math.max(0, Math.min(0.65, opts.swing ?? 0));
  }

  update(opts: { bpm?: number; swing?: number }) {
    if (typeof opts.bpm === 'number') this.bpm = Math.max(30, Math.min(240, opts.bpm));
    if (typeof opts.swing === 'number') this.swing = Math.max(0, Math.min(0.65, opts.swing));
  }

  isRunning(): boolean {
    return this.timer !== null;
  }

  start() {
    if (this.timer !== null) return;
    this.stepIdx = 0;
    const now = studioAudio.getCurrentTime();
    this.nextBeatStartTime = now + 0.03;
    const tick = () => {
      const cur = studioAudio.getCurrentTime();
      const horizon = cur + 0.11;
      while (this.nextBeatStartTime < horizon) {
        const baseStepSec = 60 / this.bpm / this.stepsPerBeat;
        const isOdd = this.stepsPerBeat >= 2 && this.stepIdx % 2 === 1;
        const swingOffset = isOdd ? this.swing * 0.34 * baseStepSec : 0;
        this.onStep(this.stepIdx, this.nextBeatStartTime + swingOffset);
        this.nextBeatStartTime += baseStepSec;
        this.stepIdx++;
      }
    };
    tick();
    this.timer = window.setInterval(tick, 24);
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const studioAudio = new StudioAudioEngine();
