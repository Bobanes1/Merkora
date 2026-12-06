/**
 * Pure Standard MIDI File (.mid) Binary Parser (Format 0 & Format 1):
 * Decodes tempo map, ticks-per-quarter-note (PPQ), note-on/note-off pairs, and automatically
 * assigns left/right hand either by track separation or configurable split point.
 * Zero dependencies, 100% Node-safe – tested in scripts/test-srs.mts.
 */
import type { SongNote } from './songs';

export type ParsedMidiSong = {
  title: string;
  bpm: number;
  ppq: number;
  notes: SongNote[];
  durationBeats: number;
};

type RawNote = {
  trackIdx: number;
  midi: number;
  startTick: number;
  endTick: number;
  velocity: number;
};

function readU16(bytes: Uint8Array, off: number): number {
  return (bytes[off] << 8) | bytes[off + 1];
}

function readU32(bytes: Uint8Array, off: number): number {
  return ((bytes[off] << 24) | (bytes[off + 1] << 16) | (bytes[off + 2] << 8) | bytes[off + 3]) >>> 0;
}

function readAscii(bytes: Uint8Array, off: number, len: number): string {
  let out = '';
  for (let i = 0; i < len && off + i < bytes.length; i++) out += String.fromCharCode(bytes[off + i]);
  return out;
}

function readVlq(bytes: Uint8Array, state: { pos: number }, end: number): number {
  let val = 0;
  for (let i = 0; i < 4 && state.pos < end; i++) {
    const b = bytes[state.pos++];
    val = (val << 7) | (b & 0x7f);
    if ((b & 0x80) === 0) break;
  }
  return val;
}

export function parseMidiFile(bytes: Uint8Array, titleFallback = 'Importierte MIDI-Datei', splitMidi = 60): ParsedMidiSong {
  if (bytes.length < 14 || readAscii(bytes, 0, 4) !== 'MThd') {
    throw new Error('Ungültige .mid-Datei (MThd Header fehlt).');
  }
  const hdrLen = readU32(bytes, 4);
  const trackCount = readU16(bytes, 10);
  const division = readU16(bytes, 12);
  if ((division & 0x8000) !== 0 || division === 0) {
    throw new Error('SMPTE-MIDI-Timing wird nicht unterstützt.');
  }
  const ppq = division;

  let pos = 8 + hdrLen;
  let bpm = 110;
  let detectedTitle = '';
  const rawNotes: RawNote[] = [];
  const noteTracks = new Set<number>();

  for (let trk = 0; trk < trackCount && pos + 8 <= bytes.length; trk++) {
    const tag = readAscii(bytes, pos, 4);
    const len = readU32(bytes, pos + 4);
    pos += 8;
    const trkEnd = Math.min(bytes.length, pos + len);
    if (tag !== 'MTrk') {
      pos = trkEnd;
      continue;
    }

    const st = { pos };
    let tick = 0;
    let runningStatus = 0;
    const openNotes = new Map<string, { startTick: number; velocity: number }>();

    while (st.pos < trkEnd) {
      const delta = readVlq(bytes, st, trkEnd);
      tick += delta;
      if (st.pos >= trkEnd) break;

      let status = bytes[st.pos];
      if (status < 0x80) {
        status = runningStatus;
      } else {
        st.pos++;
        if (status < 0xf0) runningStatus = status;
      }

      if (status === 0xff) {
        // Meta event
        if (st.pos >= trkEnd) break;
        const metaType = bytes[st.pos++];
        const metaLen = readVlq(bytes, st, trkEnd);
        const dataEnd = Math.min(trkEnd, st.pos + metaLen);
        if (metaType === 0x51 && metaLen === 3 && st.pos + 2 < trkEnd) {
          const usPerQuarter = (bytes[st.pos] << 16) | (bytes[st.pos + 1] << 8) | bytes[st.pos + 2];
          if (usPerQuarter > 0) bpm = Math.max(40, Math.min(240, Math.round(60_000_000 / usPerQuarter)));
        } else if (metaType === 0x03 && !detectedTitle && metaLen > 0) {
          const decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes.slice(st.pos, dataEnd)).trim();
          if (decoded) detectedTitle = decoded;
        }
        st.pos = dataEnd;
        continue;
      }

      if (status === 0xf0 || status === 0xf7) {
        const syxLen = readVlq(bytes, st, trkEnd);
        st.pos = Math.min(trkEnd, st.pos + syxLen);
        continue;
      }

      const kind = status & 0xf0;
      const ch = status & 0x0f;
      if (kind === 0xc0 || kind === 0xd0) {
        st.pos = Math.min(trkEnd, st.pos + 1);
        continue;
      }

      if (st.pos + 1 >= trkEnd) break;
      const d1 = bytes[st.pos++];
      const d2 = bytes[st.pos++];

      if (kind === 0x90 && d2 > 0) {
        noteTracks.add(trk);
        const key = `${ch}:${d1}`;
        openNotes.set(key, { startTick: tick, velocity: d2 });
      } else if (kind === 0x80 || (kind === 0x90 && d2 === 0)) {
        const key = `${ch}:${d1}`;
        const prev = openNotes.get(key);
        if (prev) {
          openNotes.delete(key);
          rawNotes.push({
            trackIdx: trk,
            midi: d1,
            startTick: prev.startTick,
            endTick: Math.max(prev.startTick + Math.round(ppq / 4), tick),
            velocity: prev.velocity,
          });
        }
      }
    }

    pos = trkEnd;
  }

  if (!rawNotes.length) {
    throw new Error('In dieser MIDI-Datei wurden keine spielbaren Noten gefunden.');
  }

  // Hand assignment: if 2+ distinct note tracks exist, check track average pitch; otherwise split by splitMidi
  const trackList = Array.from(noteTracks);
  const leftTracks = new Set<number>();
  if (trackList.length === 2) {
    const avgOf = (t: number) => {
      const list = rawNotes.filter((n) => n.trackIdx === t);
      return list.reduce((s, x) => s + x.midi, 0) / Math.max(1, list.length);
    };
    const [t0, t1] = trackList;
    leftTracks.add(avgOf(t0) <= avgOf(t1) ? t0 : t1);
  }

  const notes: SongNote[] = rawNotes
    .filter((n) => n.midi >= 21 && n.midi <= 108)
    .map((n) => {
      const hand: 'right' | 'left' =
        trackList.length === 2 ? (leftTracks.has(n.trackIdx) ? 'left' : 'right') : n.midi < splitMidi ? 'left' : 'right';
      return {
        midi: n.midi,
        startBeat: Number((n.startTick / ppq).toFixed(3)),
        durBeats: Math.max(0.25, Number(((n.endTick - n.startTick) / ppq).toFixed(3))),
        hand,
      };
    })
    .sort((a, b) => a.startBeat - b.startBeat || a.midi - b.midi);

  const durationBeats = notes.reduce((m, n) => Math.max(m, n.startBeat + n.durBeats), 4);
  return {
    title: detectedTitle || titleFallback.replace(/\.mid(i)?$/i, ''),
    bpm,
    ppq,
    notes,
    durationBeats,
  };
}
