/**
 * Pure Standard MIDI File (.mid) Format-0 Writer for DAW export (FL Studio, Ableton Live, Logic Pro, Cubase).
 * Roundtrip-tested with midiParser.ts in scripts/test-srs.mts.
 */

export type MidiExportNote = {
  midi: number;
  startBeat: number;
  durBeats: number;
  velocity?: number; // 1..127
};

function writeVlq(value: number): number[] {
  let v = Math.max(0, Math.round(value));
  const out = [v & 0x7f];
  v >>>= 7;
  while (v > 0) {
    out.unshift((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  return out;
}

function u16Bytes(v: number): number[] {
  return [(v >> 8) & 0xff, v & 0xff];
}

function u32Bytes(v: number): number[] {
  return [(v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff];
}

export function writeMidiFile(notes: MidiExportNote[], bpm = 110, trackName = 'Clavea Studio Export'): Uint8Array {
  const ppq = 480;
  const safeBpm = Math.max(40, Math.min(240, Math.round(bpm)));
  const usPerQuarter = Math.round(60_000_000 / safeBpm);

  type Ev = { tick: number; order: number; bytes: number[] };
  const events: Ev[] = [];

  for (const n of notes) {
    const midi = Math.max(0, Math.min(127, Math.round(n.midi)));
    const vel = Math.max(1, Math.min(127, Math.round(n.velocity ?? 92)));
    const onTick = Math.max(0, Math.round(n.startBeat * ppq));
    const offTick = Math.max(onTick + 60, Math.round((n.startBeat + Math.max(0.125, n.durBeats)) * ppq));
    events.push({ tick: onTick, order: 1, bytes: [0x90, midi, vel] });
    events.push({ tick: offTick, order: 0, bytes: [0x80, midi, 0] });
  }
  events.sort((a, b) => a.tick - b.tick || a.order - b.order);

  const track: number[] = [];
  // Track name meta event
  const nameBytes = Array.from(new TextEncoder().encode(trackName.slice(0, 80)));
  track.push(0x00, 0xff, 0x03, ...writeVlq(nameBytes.length), ...nameBytes);
  // Tempo meta event
  track.push(0x00, 0xff, 0x51, 0x03, (usPerQuarter >> 16) & 0xff, (usPerQuarter >> 8) & 0xff, usPerQuarter & 0xff);

  let prevTick = 0;
  for (const ev of events) {
    const delta = Math.max(0, ev.tick - prevTick);
    prevTick = ev.tick;
    track.push(...writeVlq(delta), ...ev.bytes);
  }
  // End of track
  track.push(0x00, 0xff, 0x2f, 0x00);

  const header = [
    0x4d, 0x54, 0x68, 0x64, // MThd
    0x00, 0x00, 0x00, 0x06, // header length 6
    0x00, 0x00, // format 0
    0x00, 0x01, // 1 track
    ...u16Bytes(ppq),
  ];

  const mtrk = [0x4d, 0x54, 0x72, 0x6b, ...u32Bytes(track.length), ...track];
  return new Uint8Array([...header, ...mtrk]);
}
