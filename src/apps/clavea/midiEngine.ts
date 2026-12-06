/**
 * Clavea Studio – Hardware Web MIDI Engine (USB & Bluetooth MIDI Keyboards):
 * Uses self-contained TypeScript interfaces so builds stay independent of ambient lib.dom versions.
 * Supports hot-plug device detection, velocity curves, transpose, and CC 64 Sustain Pedal.
 */
import type { VelocityCurve } from './claveaStore';

export type MidiDeviceInfo = {
  id: string;
  name: string;
  manufacturer: string;
  state: string;
};

export type MidiCallbacks = {
  onNoteOn: (midi: number, velocity: number) => void;
  onNoteOff: (midi: number) => void;
  onSustain: (down: boolean) => void;
  onDevices: (devices: MidiDeviceInfo[]) => void;
};

type RawMidiInput = {
  id: string;
  name?: string | null;
  manufacturer?: string | null;
  state?: string;
  onmidimessage: ((ev: { data: Uint8Array }) => void) | null;
};

type RawMidiAccess = {
  inputs: { values(): IterableIterator<RawMidiInput> };
  onstatechange: (() => void) | null;
};

export function shapeVelocity(rawVel: number, curve: VelocityCurve): number {
  const norm = Math.max(0.05, Math.min(1, rawVel / 127));
  if (curve === 'fixed') return 0.82;
  if (curve === 'soft') return Math.pow(norm, 0.65);
  if (curve === 'hard') return Math.pow(norm, 1.65);
  return norm;
}

export class WebMidiController {
  private access: RawMidiAccess | null = null;
  private cb: MidiCallbacks | null = null;
  private transpose = 0;
  private curve: VelocityCurve = 'linear';
  private selectedDeviceId = '';

  setConfig(transpose: number, curve: VelocityCurve, selectedDeviceId = '') {
    this.transpose = transpose;
    this.curve = curve;
    this.selectedDeviceId = selectedDeviceId;
  }

  async connect(cb: MidiCallbacks): Promise<{ supported: boolean; devices: MidiDeviceInfo[]; error?: string }> {
    this.cb = cb;
    const nav = typeof navigator !== 'undefined' ? (navigator as unknown as { requestMIDIAccess?: (o?: { sysex: boolean }) => Promise<RawMidiAccess> }) : null;
    if (!nav || typeof nav.requestMIDIAccess !== 'function') {
      return {
        supported: false,
        devices: [],
        error: 'Web MIDI wird von diesem Browser nicht unterstützt (nutze Chrome/Edge/Desktop oder die Mikrofon-Erkennung).',
      };
    }

    try {
      this.access = await nav.requestMIDIAccess({ sysex: false });
      this.access.onstatechange = () => {
        const list = this.bindInputs();
        this.cb?.onDevices(list);
      };
      const devices = this.bindInputs();
      this.cb?.onDevices(devices);
      return { supported: true, devices };
    } catch (e) {
      return {
        supported: false,
        devices: [],
        error: (e as Error).message || 'MIDI-Zugriff verweigert.',
      };
    }
  }

  private bindInputs(): MidiDeviceInfo[] {
    if (!this.access) return [];
    const list: MidiDeviceInfo[] = [];
    for (const input of this.access.inputs.values()) {
      list.push({
        id: input.id,
        name: input.name || 'MIDI Keyboard',
        manufacturer: input.manufacturer || '',
        state: input.state || 'connected',
      });
      const devId = input.id;
      input.onmidimessage = (ev) => this.handleMessage(ev.data, devId);
    }
    return list;
  }

  private handleMessage(data: Uint8Array, deviceId: string) {
    if (this.selectedDeviceId && deviceId !== this.selectedDeviceId) return;
    if (!data || data.length < 2) return;
    const status = data[0] & 0xf0;
    const d1 = data[1];
    const d2 = data.length > 2 ? data[2] : 0;

    if (status === 0x90 && d2 > 0) {
      const m = Math.max(21, Math.min(108, d1 + this.transpose));
      this.cb?.onNoteOn(m, shapeVelocity(d2, this.curve));
    } else if (status === 0x80 || (status === 0x90 && d2 === 0)) {
      const m = Math.max(21, Math.min(108, d1 + this.transpose));
      this.cb?.onNoteOff(m);
    } else if (status === 0xb0 && d1 === 64) {
      this.cb?.onSustain(d2 >= 64);
    }
  }

  disconnect() {
    if (this.access) {
      for (const input of this.access.inputs.values()) input.onmidimessage = null;
      this.access.onstatechange = null;
    }
    this.access = null;
    this.cb = null;
  }
}
