/**
 * Real-time YIN Monophonic Pitch Detector for Acoustic Pianos & Keyboards via Microphone:
 * Allows learners on laptops/tablets without a USB-MIDI cable to play a real piano or keyboard
 * and get live note detection in Clavea Studio.
 * Pure DSP math (`detectPitchHz`, `hzToMidi`) tested in scripts/test-srs.mts.
 */

export function hzToMidi(hz: number): number {
  return Math.round(69 + 12 * Math.log2(hz / 440));
}

/**
 * Simplified YIN fundamental frequency estimator (`60 Hz` .. `2100 Hz` ≈ B1..C7).
 * Returns null if signal is below noise gate or lacks clear periodicity.
 */
export function detectPitchHz(
  samples: Float32Array,
  sampleRate: number,
  threshold = 0.16,
): { hz: number; clarity: number } | null {
  const n = samples.length;
  if (n < 512 || sampleRate <= 0) return null;

  let rms = 0;
  for (let i = 0; i < n; i++) rms += samples[i] * samples[i];
  rms = Math.sqrt(rms / n);
  if (rms < 0.014) return null;

  const half = Math.floor(n / 2);
  const maxTau = Math.min(half - 2, Math.floor(sampleRate / 60)); // ~60 Hz min
  const minTau = Math.max(8, Math.floor(sampleRate / 2100)); // ~2100 Hz max
  if (maxTau <= minTau + 4) return null;

  const diff = new Float32Array(maxTau + 1);
  for (let tau = minTau; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < half; i++) {
      const d = samples[i] - samples[i + tau];
      sum += d * d;
    }
    diff[tau] = sum;
  }

  // Cumulative mean normalized difference function (CMNDF)
  const cmndf = new Float32Array(maxTau + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  let tauEstimate = -1;
  for (let tau = minTau; tau < maxTau; tau++) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 < maxTau && cmndf[tau + 1] < cmndf[tau]) tau++;
      tauEstimate = tau;
      break;
    }
  }
  if (tauEstimate < 0) return null;

  // Parabolic interpolation around local minimum
  const x0 = tauEstimate > 1 ? cmndf[tauEstimate - 1] : cmndf[tauEstimate];
  const x1 = cmndf[tauEstimate];
  const x2 = tauEstimate + 1 <= maxTau ? cmndf[tauEstimate + 1] : cmndf[tauEstimate];
  const denom = 2 * (2 * x1 - x2 - x0);
  const betterTau = denom !== 0 ? tauEstimate + (x2 - x0) / denom : tauEstimate;
  if (betterTau <= 0) return null;

  return {
    hz: sampleRate / betterTau,
    clarity: Math.max(0, Math.min(1, 1 - cmndf[tauEstimate])),
  };
}

/** Browser live microphone pitch listener with frame-stability debounce. */
export class MicPitchListener {
  private stream: MediaStream | null = null;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private raf = 0;
  private buf = new Float32Array(2048);
  private candidateMidi: number | null = null;
  private candidateCount = 0;
  private activeMidi: number | null = null;

  async start(onNoteOn: (midi: number) => void, onNoteOff: (midi: number) => void): Promise<void> {
    this.stop();
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      throw new Error('Mikrofon wird von diesem Browser nicht unterstützt.');
    }
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    const src = this.ctx.createMediaStreamSource(this.stream);
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    src.connect(this.analyser);
    this.buf = new Float32Array(this.analyser.fftSize);

    let silenceFrames = 0;
    const loop = () => {
      if (!this.analyser || !this.ctx) return;
      this.analyser.getFloatTimeDomainData(this.buf);
      const hit = detectPitchHz(this.buf, this.ctx.sampleRate);
      if (hit && hit.clarity > 0.72) {
        silenceFrames = 0;
        const m = hzToMidi(hit.hz);
        if (m >= 21 && m <= 108) {
          if (m === this.candidateMidi) {
            this.candidateCount++;
            if (this.candidateCount >= 2 && this.activeMidi !== m) {
              if (this.activeMidi !== null) onNoteOff(this.activeMidi);
              this.activeMidi = m;
              onNoteOn(m);
            }
          } else {
            this.candidateMidi = m;
            this.candidateCount = 1;
          }
        }
      } else {
        silenceFrames++;
        if (silenceFrames > 7 && this.activeMidi !== null) {
          onNoteOff(this.activeMidi);
          this.activeMidi = null;
          this.candidateMidi = null;
          this.candidateCount = 0;
        }
      }
      this.raf = window.requestAnimationFrame(loop);
    };
    this.raf = window.requestAnimationFrame(loop);
  }

  stop() {
    if (this.raf) window.cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    if (this.ctx) void this.ctx.close().catch(() => undefined);
    this.ctx = null;
    this.analyser = null;
    this.candidateMidi = null;
    this.candidateCount = 0;
    this.activeMidi = null;
  }
}
