import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  GROUP_LABEL,
  loadFavourites,
  mixLabel,
  pauseAll,
  playMix,
  PRESETS,
  resumeAll,
  saveFavourites,
  setMasterVolume,
  setSleepTimer,
  setSoundVolume,
  SOUNDS,
  stopAll,
  toggleSound,
  useAmbient,
  type Favourite,
  type SoundGroup,
  type SoundId,
} from '../../lib/ambient';
import { remaining } from '../../lib/pomodoroRule';
import { usePomodoro } from '../../lib/pomodoro';
import { useStore, type SoundPlayerStyle } from '../../lib/store';
import { IconChevronDown, IconClock, IconClose, IconPause, IconPlay, IconPlus, IconSpeaker, IconSpeakerOff, IconStarLine, IconStop } from '../Icons';

/** Thin line pictures for the sounds. */
const SOUND_ICON: Record<SoundId, string> = {
  rain: 'M7 16a4 4 0 0 1-.5-8A6 6 0 0 1 18 8.5 3.5 3.5 0 0 1 17.5 16M9 19l-1 2M13 19l-1 2M17 19l-1 2',
  storm: 'M7 15a4 4 0 0 1-.5-8A6 6 0 0 1 18 7.5 3.5 3.5 0 0 1 17.5 15M13 13l-3 5h4l-3 5',
  ocean: 'M2 10c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-2 5 0M2 15c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-2 5 0M2 20c2.5-2 5-2 7.5 0s5 2 7.5 0',
  stream: 'M4 6c3 0 3 3 6 3s3-3 6-3 3 3 4 3M4 12c3 0 3 3 6 3s3-3 6-3 3 3 4 3M8 19c1.5 0 2-1 4-1s2.5 1 4 1',
  fire: 'M12 21c4 0 6-2.5 6-6 0-4-3-6-4-9-1 2-2 3-3 3 0-2-1-3-2-5-1 3-3 6-3 11 0 3.5 2 6 6 6zM12 21c-1.7 0-3-1.2-3-3 0-2 1.5-3 3-5 1.5 2 3 3 3 5 0 1.8-1.3 3-3 3z',
  wind: 'M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7',
  birds: 'M3 9c2-2 4-2 6 0 2-2 4-2 6 0M10 16c1.5-1.5 3-1.5 4.5 0 1.5-1.5 3-1.5 4.5 0',
  night: 'M17 14.5A6.5 6.5 0 0 1 9.5 7a6.5 6.5 0 1 0 7.5 7.5zM17 5l.5 1.5L19 7l-1.5.5L17 9l-.5-1.5L15 7l1.5-.5z',
  library: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2zM9 7h7M9 11h5',
  cafe: 'M4 10h12v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-5zM16 11h2a2 2 0 0 1 0 4h-2M7 6c0-1 .8-1.5 1-2.5M11 6c0-1 .8-1.5 1-2.5',
  train: 'M5 15V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM5 11h14M9 15h.01M15 15h.01M8 18l-2 3M16 18l2 3',
  keyboard: 'M3 7h18a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 21 17H3a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 3 7zM6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M7 14h10',
  brown: 'M2 12c2-6 4 6 6 0s4 6 6 0 4 6 6 0 2-3 2-3',
  pink: 'M2 12c1.5-5 3 5 4.5 0s3 5 4.5 0 3 5 4.5 0 3 5 4.5 0',
  white: 'M2 12l2-4 2 8 2-8 2 8 2-8 2 8 2-8 2 8 2-8 2 4',
  lofi: 'M4 7h16v10H4zM8 12a2 2 0 1 0 0 .01M16 12a2 2 0 1 0 0 .01M10 12h4',
  pad: 'M4 18V8M9 18V5M14 18V9M19 18V6',
  piano: 'M3 5h18v14H3zM8 5v9M12 5v9M16 5v9M6.5 5v5M10.5 5v5M14.5 5v5',
  classical: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM9 9l12-2',
};
const SoundIcon = ({ id, size = 26 }: { id: SoundId; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={SOUND_ICON[id]} />
  </svg>
);

const IconPrev = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="5" y="5" width="2.2" height="14" rx="1" />
    <path d="M18.5 5.8a1 1 0 0 0-1.54-.84l-8.4 6.2a1 1 0 0 0 0 1.68l8.4 6.2a1 1 0 0 0 1.54-.84V5.8Z" />
  </svg>
);
const IconNext = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="16.8" y="5" width="2.2" height="14" rx="1" />
    <path d="M5.5 5.8a1 1 0 0 1 1.54-.84l8.4 6.2a1 1 0 0 1 0 1.68l-8.4 6.2A1 1 0 0 1 5.5 18.2V5.8Z" />
  </svg>
);
const IconSliders = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 6h16M4 12h16M4 18h16" />
    <circle cx="9" cy="6" r="2.2" fill="var(--white)" />
    <circle cx="15" cy="12" r="2.2" fill="var(--white)" />
    <circle cx="10" cy="18" r="2.2" fill="var(--white)" />
  </svg>
);

const SOUND_ACCENT: Record<SoundId, string> = {
  classical: 'var(--c3)',
  lofi: 'var(--c3)',
  rain: 'var(--c2)',
  storm: 'var(--c2)',
  ocean: 'var(--primary)',
  stream: 'var(--primary)',
  fire: 'var(--c4)',
  wind: 'var(--c5)',
  birds: 'var(--c5)',
  night: 'var(--c3)',
  library: 'var(--c2)',
  cafe: 'var(--c4)',
  train: 'var(--muted)',
  keyboard: 'var(--muted)',
  brown: 'var(--c6)',
  pink: 'var(--c6)',
  white: 'var(--muted)',
  pad: 'var(--c3)',
  piano: 'var(--c2)',
};

const WAVE_BARS = [28, 52, 74, 42, 88, 60, 96, 48, 82, 64, 90, 44, 70, 36];
const FM_SCALE_MIN = 88;
const FM_SCALE_MAX = 108;
const FM_MIN = 88.4;
const FM_MAX = 107.6;
const FM_MARKS = [88, 92, 96, 100, 104, 108];

function freqToPct(freq: number): number {
  const ratio = Math.max(0, Math.min(1, (freq - FM_SCALE_MIN) / (FM_SCALE_MAX - FM_SCALE_MIN)));
  return 5 + ratio * 90;
}

function stationFreqNum(idx: number, total: number): number {
  const ratio = total <= 1 ? 0.5 : Math.max(0, Math.min(1, idx / (total - 1)));
  return Number((FM_MIN + ratio * (FM_MAX - FM_MIN)).toFixed(1));
}

function stationFreqLabel(idx: number, total: number): string {
  return stationFreqNum(idx, total).toFixed(1);
}

function stationNeedlePct(idx: number, total: number): number {
  return freqToPct(stationFreqNum(idx, total));
}

/** Interactive retro FM tuning scale (88–108 MHz) with clickable & draggable glowing needle. */
function RadioDial({
  presets,
  tunedIdx,
  isCustomMix,
  isPlaying,
  compact = false,
  mini = false,
  onTune,
}: {
  presets: Favourite[];
  tunedIdx: number;
  isCustomMix: boolean;
  isPlaying: boolean;
  compact?: boolean;
  mini?: boolean;
  onTune: (idx: number) => void;
}) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const count = Math.max(1, presets.length);
  const effIdx = dragIdx !== null ? dragIdx : tunedIdx;
  const needlePct = isCustomMix && dragIdx === null ? 50 : stationNeedlePct(effIdx, count);
  const freqNow = stationFreqNum(effIdx, count);
  const stationName = presets[effIdx]?.name ?? 'Sender';

  const indexFromClientX = (el: HTMLElement, clientX: number) => {
    const rect = el.getBoundingClientRect();
    const pad = rect.width * 0.068;
    const usable = Math.max(1, rect.width - pad * 2);
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left - pad) / usable));
    return Math.round(ratio * Math.max(0, count - 1));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !presets.length) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragIdx(indexFromClientX(e.currentTarget, e.clientX));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragIdx === null) return;
    setDragIdx(indexFromClientX(e.currentTarget, e.clientX));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragIdx === null) return;
    const target = indexFromClientX(e.currentTarget, e.clientX);
    setDragIdx(null);
    onTune(target);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!presets.length) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onTune((tunedIdx - 1 + presets.length) % presets.length);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onTune((tunedIdx + 1) % presets.length);
    }
  };

  return (
    <div
      className={`snd-radio-scale${compact ? ' compact' : ''}${mini ? ' mini' : ''}${isPlaying ? ' playing' : ''}${dragIdx !== null ? ' dragging' : ''}`}
      role="slider"
      tabIndex={0}
      aria-label="FM-Senderskala"
      aria-valuemin={FM_MIN}
      aria-valuemax={FM_MAX}
      aria-valuenow={freqNow}
      aria-valuetext={isCustomMix && dragIdx === null ? 'Eigener Mix (FM MIX)' : `${stationName} · ${freqNow.toFixed(1)} MHz`}
      title="Klicken oder ziehen, um den Sender einzustellen"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => setDragIdx(null)}
      onKeyDown={handleKeyDown}
    >
      {!mini && (
        <div className="snd-radio-nums" aria-hidden="true">
          {FM_MARKS.map((m) => (
            <span key={m} style={{ left: `${freqToPct(m)}%` }}>
              {m}
            </span>
          ))}
        </div>
      )}
      <div className="snd-radio-track">
        <div className="snd-radio-ticks" aria-hidden="true" />
        <div className="snd-radio-rail" aria-hidden="true" />
        {presets.map((p, i) => {
          const pct = stationNeedlePct(i, count);
          const isOn = !isCustomMix && i === effIdx;
          return (
            <span
              key={p.name + i}
              className={`snd-radio-dot${isOn ? ' on' : ''}`}
              style={{ left: `${pct}%` }}
              title={`${p.name} · ${stationFreqLabel(i, count)} MHz`}
              aria-hidden="true"
            />
          );
        })}
        <span
          className={`snd-radio-needle${isCustomMix && dragIdx === null ? ' custom' : ''}${isPlaying ? ' playing' : ''}`}
          style={{ left: `${needlePct}%` }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

function primarySoundId(mix: Partial<Record<SoundId, number>>): SoundId {
  const entries = Object.entries(mix) as [SoundId, number][];
  if (!entries.length) return 'classical';
  entries.sort((x, y) => y[1] - x[1]);
  return entries[0][0];
}

function shortMixSubtitle(mix: Partial<Record<SoundId, number>>): string {
  const labels = SOUNDS.filter((s) => mix[s.id] !== undefined).map((s) => s.label);
  if (labels.length <= 2) return labels.join(' · ');
  return `${labels.slice(0, 2).join(' · ')} +${labels.length - 2}`;
}

const TIMERS = [15, 30, 60, 90];

function isPresetActive(playing: Record<string, number>, mix: Record<string, number>): boolean {
  const pKeys = Object.keys(mix);
  const aKeys = Object.keys(playing);
  return pKeys.length > 0 && pKeys.length === aKeys.length && pKeys.every((k) => playing[k] !== undefined);
}

/** Merkora Tools › Klänge: calm sounds and music to learn with – mix several, timer, favourites. */
export function SoundsTool({
  compact = false,
  home = false,
  popupActions,
}: {
  compact?: boolean;
  home?: boolean;
  popupActions?: ReactNode;
}) {
  const a = useAmbient();
  const pomo = usePomodoro();
  const playerStyle: SoundPlayerStyle = useStore((s) =>
    s.data.settings.soundPlayerStyle === 'retro' ? 'retro' : 'compact',
  );
  const isRetro = playerStyle === 'retro';
  const [favs, setFavs] = useState<Favourite[]>(loadFavourites);
  const [name, setName] = useState('');
  const [popScenesOpen, setPopScenesOpen] = useState(false);
  const togglePopScenes = () => setPopScenesOpen((prev) => !prev);
  const [drawerOpen, setDrawerOpen] = useState<boolean | null>(null);
  const [drawerTab, setDrawerTab] = useState<'presets' | 'sounds'>('presets');
  const [soundGroup, setSoundGroup] = useState<SoundGroup>('natur');
  const [timerOpen, setTimerOpen] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [lastVol, setLastVol] = useState(0.7);
  const [scenesOpen, setScenesOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('merkora.homeSounds.scenes') !== '0';
    } catch {
      return true;
    }
  });
  const toggleScenes = () => {
    setScenesOpen((prev) => {
      const next = !prev;
      if (!next) setDrawerOpen(false);
      try {
        localStorage.setItem('merkora.homeSounds.scenes', next ? '1' : '0');
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const activeIds = Object.keys(a.playing) as SoundId[];
  const active = activeIds.length > 0;
  const isPlayingNow = active && !a.paused;
  const timerLeft = a.timerEnd ? Math.max(0, Math.round((a.timerEnd - Date.now()) / 60000)) : null;
  const pomoMin = pomo.running && pomo.phase === 'work' ? Math.ceil(remaining(pomo, Date.now()) / 60000) : 0;

  // Authentic neon-tube ignition / power-down phase (visually active only in playful mode via CSS)
  const prevPlayingRef = useRef(isPlayingNow);
  const [neonPhase, setNeonPhase] = useState<'idle' | 'igniting' | 'on' | 'extinguishing'>(() =>
    isPlayingNow ? 'on' : 'idle',
  );
  useEffect(() => {
    const was = prevPlayingRef.current;
    prevPlayingRef.current = isPlayingNow;
    if (isPlayingNow === was) return;
    if (isPlayingNow) {
      setNeonPhase('igniting');
      const id = window.setTimeout(() => setNeonPhase('on'), 880);
      return () => window.clearTimeout(id);
    }
    setNeonPhase('extinguishing');
    const id = window.setTimeout(() => setNeonPhase('idle'), 580);
    return () => window.clearTimeout(id);
  }, [isPlayingNow]);

  const toggleMute = () => {
    if (a.master > 0) {
      setLastVol(a.master);
      setMasterVolume(0);
    } else {
      setMasterVolume(lastVol > 0.05 ? lastVol : 0.7);
    }
  };

  const saveFav = () => {
    const n = name.trim() || mixLabel(a.playing);
    const list = [{ name: n, mix: { ...a.playing } }, ...favs.filter((f) => f.name !== n)];
    setFavs(list);
    saveFavourites(list);
    setName('');
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1600);
  };
  const removeFav = (n: string) => {
    const list = favs.filter((f) => f.name !== n);
    setFavs(list);
    saveFavourites(list);
  };

  if (home) {
    const presets = [...favs, ...PRESETS];
    const showDrawer = drawerOpen === true;
    const activeSounds = SOUNDS.filter((s) => a.playing[s.id] !== undefined);
    const activePresetIdx = presets.findIndex((p) => isPresetActive(a.playing, p.mix));
    const safeSelectedIdx = presets.length
      ? ((selectedPresetIdx % presets.length) + presets.length) % presets.length
      : 0;
    const tunedIdx = activePresetIdx >= 0 ? activePresetIdx : safeSelectedIdx;
    const isCustomMix = active && activePresetIdx < 0;
    const currentPreset = presets[tunedIdx] ?? PRESETS[0];
    const coverSoundId: SoundId = active ? primarySoundId(a.playing) : primarySoundId(currentPreset.mix);
    const deckAccent = SOUND_ACCENT[coverSoundId] ?? 'var(--primary)';
    const deckTitle = active
      ? activePresetIdx >= 0
        ? presets[activePresetIdx].name
        : mixLabel(a.playing)
      : currentPreset.name;
    const deckSub = active
      ? activePresetIdx >= 0
        ? shortMixSubtitle(a.playing)
        : `${activeSounds.length} ${activeSounds.length === 1 ? 'Kanal' : 'Kanäle'} gemischt`
      : shortMixSubtitle(currentPreset.mix);
    const freqLabel = stationFreqLabel(tunedIdx, presets.length);

    const quickStart = () => {
      if (active) {
        if (a.paused) resumeAll();
        else pauseAll();
      } else {
        playMix(currentPreset.mix);
      }
    };

    const stepPreset = (dir: -1 | 1) => {
      if (!presets.length) return;
      const baseIdx = activePresetIdx >= 0 ? activePresetIdx : safeSelectedIdx;
      const nextIdx = (baseIdx + dir + presets.length) % presets.length;
      setSelectedPresetIdx(nextIdx);
      if (active) playMix(presets[nextIdx].mix);
    };

    const tunePreset = (idx: number) => {
      if (!presets.length) return;
      const clamped = Math.max(0, Math.min(presets.length - 1, idx));
      setSelectedPresetIdx(clamped);
      if (activePresetIdx === clamped) {
        if (a.paused) resumeAll();
        return;
      }
      playMix(presets[clamped].mix);
    };

    const volPct = Math.round(a.master * 100);

    return (
      <div className="snd-home" style={{ ['--deck-accent' as string]: deckAccent }}>
        {isRetro ? (
          <div className={`snd-deck snd-radio${isPlayingNow ? ' playing' : ''}`} data-neon={neonPhase}>
            {/* Left: Perforated Retro Hi-Fi Acoustic Speaker Grille */}
            <div className="snd-radio-speaker" aria-hidden="true">
              <div className="snd-radio-brand">
                <span className={`snd-radio-led${isPlayingNow ? ' on' : active && a.paused ? ' paused' : ''}`} />
                <span className="snd-radio-model">FM · STEREO</span>
              </div>
              <div className="snd-radio-grille" />
            </div>

            {/* Right: Recessed Illuminated FM Dial + Tactile Hardware Control Deck */}
            <div className="snd-radio-main">
              <div className={`snd-radio-glass${isPlayingNow ? ' playing' : ''}`}>
                <div className="snd-radio-readout">
                  <div className="snd-radio-station">
                    <span className={`snd-radio-ico${isPlayingNow ? ' playing' : ''}`} aria-hidden="true">
                      <SoundIcon id={coverSoundId} size={15} />
                    </span>
                    <div className="snd-radio-meta">
                      <div className="snd-deck-title-row">
                        <b title={deckTitle}>{deckTitle}</b>
                        {isPlayingNow && <span className="snd-radio-onair">ON AIR</span>}
                        {active && a.paused && <span className="snd-deck-state">Pausiert</span>}
                        {timerLeft !== null && <span className="snd-home-timer-badge">{timerLeft} Min.</span>}
                      </div>
                      <small title={deckSub}>{deckSub}</small>
                    </div>
                  </div>

                  <div className="snd-radio-freq-box">
                    <div className={`snd-deck-wave snd-radio-vu${isPlayingNow ? ' playing' : ''}`} aria-hidden="true">
                      {WAVE_BARS.slice(0, 8).map((h, i) => (
                        <span key={i} style={{ ['--h' as string]: `${h}%`, ['--d' as string]: `${(i % 5) * 0.14}s` }} />
                      ))}
                    </div>
                    <div className="snd-radio-freq" title={isCustomMix ? 'Eigener Klang-Mix' : `Senderfrequenz ${freqLabel} MHz`}>
                      <strong>{isCustomMix ? 'MIX' : freqLabel}</strong>
                      <span>{isCustomMix ? 'FM' : 'MHz'}</span>
                    </div>
                  </div>
                </div>

                <RadioDial
                  presets={presets}
                  tunedIdx={tunedIdx}
                  isCustomMix={isCustomMix}
                  isPlaying={isPlayingNow}
                  onTune={tunePreset}
                />
              </div>

              <div className="snd-radio-controls">
                <div className="snd-deck-transport" role="group" aria-label="Wiedergabe-Steuerung">
                  <button
                    type="button"
                    className="snd-deck-step snd-radio-key"
                    onClick={() => stepPreset(-1)}
                    aria-label="Vorheriger Sender"
                    title="Vorheriger Sender"
                  >
                    <IconPrev size={13} />
                  </button>
                  <button
                    type="button"
                    className={`snd-deck-play snd-radio-power${isPlayingNow ? ' playing' : ''}`}
                    onClick={quickStart}
                    aria-label={isPlayingNow ? 'Pause' : 'Abspielen'}
                    title={active ? (a.paused ? 'Weiter' : 'Pause') : `Startet „${currentPreset.name}“`}
                  >
                    {isPlayingNow ? <IconPause size={15} /> : <IconPlay size={15} />}
                  </button>
                  <button
                    type="button"
                    className="snd-deck-step snd-radio-key"
                    onClick={() => stepPreset(1)}
                    aria-label="Nächster Sender"
                    title="Nächster Sender"
                  >
                    <IconNext size={13} />
                  </button>
                </div>

                <div className="snd-deck-vol snd-radio-vol">
                  <button
                    type="button"
                    className={`snd-deck-mute${a.master === 0 ? ' muted' : ''}`}
                    aria-label={a.master > 0 ? 'Stumm schalten' : 'Ton einschalten'}
                    title={a.master > 0 ? 'Stumm schalten' : 'Ton einschalten'}
                    onClick={toggleMute}
                  >
                    {a.master === 0 ? <IconSpeakerOff size={15} /> : <IconSpeaker size={15} />}
                  </button>
                  <div className="snd-radio-fader-wrap">
                    <input
                      type="range"
                      className="snd-fader"
                      min={0}
                      max={1}
                      step={0.01}
                      value={a.master}
                      style={{ ['--val' as string]: `${volPct}%` }}
                      aria-label="Gesamtlautstärke"
                      onChange={(e) => setMasterVolume(Number(e.target.value))}
                    />
                    <span className="snd-radio-fader-ticks" aria-hidden="true" />
                  </div>
                  <small>{volPct}%</small>
                </div>

                <div className="snd-deck-tools">
                  {active && (
                    <button
                      type="button"
                      className="snd-deck-tool-btn stop"
                      onClick={stopAll}
                      aria-label="Wiedergabe stoppen"
                      title="Wiedergabe stoppen"
                    >
                      <IconStop size={11} />
                    </button>
                  )}
                  <button
                    type="button"
                    className={`snd-deck-tool-btn${timerOpen || timerLeft !== null ? ' on' : ''}`}
                    onClick={() => setTimerOpen((v) => !v)}
                    aria-label="Sleep-Timer"
                    aria-expanded={timerOpen}
                    title={timerLeft !== null ? `Sleep-Timer: ${timerLeft} Min.` : 'Sleep-Timer stellen'}
                  >
                    <IconClock size={13} />
                    {timerLeft !== null && <span>{timerLeft}m</span>}
                  </button>
                  <button
                    type="button"
                    className={`snd-deck-tool-btn${showDrawer ? ' on' : ''}`}
                    aria-expanded={showDrawer}
                    onClick={() => setDrawerOpen(!showDrawer)}
                    title="Einzelklänge & Kanal-Mixer öffnen"
                  >
                    <IconSliders size={13} />
                    <span>Mixer</span>
                    {activeSounds.length > 0 && <span className="snd-home-cnt">{activeSounds.length}</span>}
                  </button>
                  <button
                    type="button"
                    className="snd-deck-tool-btn icon-only"
                    aria-expanded={scenesOpen}
                    aria-label={scenesOpen ? 'Sender-Auswahl einklappen' : 'Sender-Auswahl einblenden'}
                    title={scenesOpen ? 'Nur Radio anzeigen (Sender einklappen)' : 'Sender-Auswahl einblenden'}
                    onClick={toggleScenes}
                  >
                    <IconChevronDown
                      size={14}
                      style={{ transform: scenesOpen ? 'rotate(180deg)' : undefined, transition: 'transform 0.16s ease' }}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className={`snd-deck snd-hifi${isPlayingNow ? ' playing' : ''}`} data-neon={neonPhase}>
            {/* Left: Micro-perforated speaker-mesh artwork + now-playing info */}
            <div className="snd-deck-track">
              <div className={`snd-hifi-art${isPlayingNow ? ' playing' : ''}`} aria-hidden="true">
                <SoundIcon id={coverSoundId} size={20} />
              </div>
              <div className="snd-deck-info">
                <div className="snd-deck-title-row">
                  <b title={deckTitle}>{deckTitle}</b>
                  {isPlayingNow && (
                    <span className="snd-hifi-onair">
                      <span className="snd-radio-led on" aria-hidden="true" />
                      ON AIR
                    </span>
                  )}
                  {active && a.paused && <span className="snd-deck-state">Pausiert</span>}
                  {timerLeft !== null && <span className="snd-home-timer-badge">{timerLeft} Min.</span>}
                </div>
                <small title={deckSub}>{deckSub}</small>
              </div>
            </div>

            {/* Center: Recessed tactile Hi-Fi transport cradle + compact VU bars */}
            <div className="snd-deck-center">
              <div className="snd-hifi-cradle">
                <div className="snd-deck-transport" role="group" aria-label="Wiedergabe-Steuerung">
                  <button
                    type="button"
                    className="snd-deck-step snd-radio-key"
                    onClick={() => stepPreset(-1)}
                    aria-label="Vorherige Klangszene"
                    title="Vorherige Klangszene"
                  >
                    <IconPrev size={13} />
                  </button>
                  <button
                    type="button"
                    className={`snd-deck-play snd-radio-power${isPlayingNow ? ' playing' : ''}`}
                    onClick={quickStart}
                    aria-label={isPlayingNow ? 'Pause' : 'Abspielen'}
                    title={active ? (a.paused ? 'Weiter' : 'Pause') : `Startet „${currentPreset.name}“`}
                  >
                    {isPlayingNow ? <IconPause size={15} /> : <IconPlay size={15} />}
                  </button>
                  <button
                    type="button"
                    className="snd-deck-step snd-radio-key"
                    onClick={() => stepPreset(1)}
                    aria-label="Nächste Klangszene"
                    title="Nächste Klangszene"
                  >
                    <IconNext size={13} />
                  </button>
                </div>
                <div className={`snd-deck-wave snd-hifi-vu${isPlayingNow ? ' playing' : ''}`} aria-hidden="true">
                  {WAVE_BARS.slice(0, 10).map((h, i) => (
                    <span key={i} style={{ ['--h' as string]: `${h}%`, ['--d' as string]: `${(i % 5) * 0.14}s` }} />
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Graduated Hi-Fi volume fader + Stop + Sleep-Timer + Mixer + Collapse */}
            <div className="snd-deck-right">
              <div className="snd-deck-vol snd-radio-vol">
                <button
                  type="button"
                  className={`snd-deck-mute${a.master === 0 ? ' muted' : ''}`}
                  aria-label={a.master > 0 ? 'Stumm schalten' : 'Ton einschalten'}
                  title={a.master > 0 ? 'Stumm schalten' : 'Ton einschalten'}
                  onClick={toggleMute}
                >
                  {a.master === 0 ? <IconSpeakerOff size={15} /> : <IconSpeaker size={15} />}
                </button>
                <div className="snd-radio-fader-wrap">
                  <input
                    type="range"
                    className="snd-fader"
                    min={0}
                    max={1}
                    step={0.01}
                    value={a.master}
                    style={{ ['--val' as string]: `${volPct}%` }}
                    aria-label="Gesamtlautstärke"
                    onChange={(e) => setMasterVolume(Number(e.target.value))}
                  />
                  <span className="snd-radio-fader-ticks" aria-hidden="true" />
                </div>
                <small>{volPct}%</small>
              </div>

              <div className="snd-deck-tools">
                {active && (
                  <button
                    type="button"
                    className="snd-deck-tool-btn stop"
                    onClick={stopAll}
                    aria-label="Wiedergabe stoppen"
                    title="Wiedergabe stoppen"
                  >
                    <IconStop size={11} />
                  </button>
                )}
                <button
                  type="button"
                  className={`snd-deck-tool-btn${timerOpen || timerLeft !== null ? ' on' : ''}`}
                  onClick={() => setTimerOpen((v) => !v)}
                  aria-label="Sleep-Timer"
                  aria-expanded={timerOpen}
                  title={timerLeft !== null ? `Sleep-Timer: ${timerLeft} Min.` : 'Sleep-Timer stellen'}
                >
                  <IconClock size={13} />
                  {timerLeft !== null && <span>{timerLeft}m</span>}
                </button>
                <button
                  type="button"
                  className={`snd-deck-tool-btn${showDrawer ? ' on' : ''}`}
                  aria-expanded={showDrawer}
                  onClick={() => setDrawerOpen(!showDrawer)}
                  title="Einzelklänge & Kanal-Mixer öffnen"
                >
                  <IconSliders size={13} />
                  <span>Mixer</span>
                  {activeSounds.length > 0 && <span className="snd-home-cnt">{activeSounds.length}</span>}
                </button>
                <button
                  type="button"
                  className="snd-deck-tool-btn icon-only"
                  aria-expanded={scenesOpen}
                  aria-label={scenesOpen ? 'Klang-Auswahl einklappen' : 'Klang-Auswahl einblenden'}
                  title={scenesOpen ? 'Nur Player anzeigen (Auswahl einklappen)' : 'Klang-Auswahl einblenden'}
                  onClick={toggleScenes}
                >
                  <IconChevronDown
                    size={14}
                    style={{ transform: scenesOpen ? 'rotate(180deg)' : undefined, transition: 'transform 0.16s ease' }}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {timerOpen && (
          <div className="snd-pop-timer">
            <small className="muted">Stoppt automatisch nach:</small>
            <div className="snd-pop-timer-chips">
              {[15, 30, 60, 90].map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`chip sm${timerLeft !== null && Math.abs(timerLeft - m) < 1 ? ' on' : ''}`}
                  onClick={() => (setSleepTimer(m), setTimerOpen(false))}
                >
                  {m} Min.
                </button>
              ))}
              {pomoMin > 0 && (
                <button type="button" className="chip sm" onClick={() => (setSleepTimer(pomoMin), setTimerOpen(false))}>
                  Pomodoro ({pomoMin}m)
                </button>
              )}
              {a.timerEnd && (
                <button type="button" className="chip sm" onClick={() => (setSleepTimer(null), setTimerOpen(false))}>
                  Aus
                </button>
              )}
            </div>
          </div>
        )}

        <div className={`snd-collapse${scenesOpen ? ' open' : ''}`} aria-hidden={!scenesOpen}>
          <div className="snd-collapse-inner">
            <div className="snd-scenes-grid" role="list" aria-label="Radio-Sender">
              {presets.map((f, k) => {
                const on = isPresetActive(a.playing, f.mix);
                const playingTile = on && !a.paused;
                const pSound = primarySoundId(f.mix);
                const accent = SOUND_ACCENT[pSound] ?? 'var(--primary)';
                const freq = stationFreqLabel(k, presets.length);
                return (
                  <button
                    key={f.name + k}
                    type="button"
                    role="listitem"
                    tabIndex={scenesOpen ? undefined : -1}
                    className={`snd-scene-tile${on ? ' on' : ''}${playingTile ? ' playing' : ''}`}
                    style={{ ['--tile-accent' as string]: accent }}
                    aria-pressed={on}
                    onClick={() => {
                      setSelectedPresetIdx(k);
                      if (on) {
                        if (a.paused) resumeAll();
                        else pauseAll();
                      } else {
                        playMix(f.mix);
                      }
                    }}
                  >
                    <span className="snd-scene-ico" aria-hidden="true">
                      <SoundIcon id={pSound} size={15} />
                    </span>
                    <span className="snd-scene-txt">
                      <b>{f.name}</b>
                      <small>{shortMixSubtitle(f.mix)}</small>
                    </span>
                    {playingTile ? (
                      <span className="snd-scene-eq" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                    ) : isRetro ? (
                      <span className="snd-scene-freq" aria-hidden="true">
                        {freq}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className={`snd-collapse${showDrawer ? ' open' : ''}`} aria-hidden={!showDrawer}>
          <div className="snd-collapse-inner">
            {showDrawer && (
              <div className="snd-home-drawer">
            {activeSounds.length > 0 && (
              <div className="snd-pop-tracks">
                <div className="snd-pop-sec-head">
                  <small>Aktiver Mix · Kanäle</small>
                  <button
                    type="button"
                    className="snd-pop-textbtn"
                    onClick={saveFav}
                    title="Aktuellen Mix als Favorit speichern"
                  >
                    <IconStarLine size={11} /> {savedToast ? 'Gespeichert ✓' : 'Merken'}
                  </button>
                </div>
                {activeSounds.map((s) => {
                  const chVol = Math.round((a.playing[s.id] ?? 0.7) * 100);
                  return (
                    <div key={s.id} className="snd-pop-track">
                      <span className="snd-pop-track-ico">
                        <SoundIcon id={s.id} size={13} />
                      </span>
                      <span className="snd-pop-track-name" title={s.label}>
                        {s.label}
                      </span>
                      <input
                        type="range"
                        className="snd-fader snd-pop-track-slider"
                        min={0}
                        max={1}
                        step={0.01}
                        value={a.playing[s.id] ?? 0.7}
                        style={{ ['--val' as string]: `${chVol}%` }}
                        aria-label={`Lautstärke ${s.label}`}
                        onChange={(e) => setSoundVolume(s.id, Number(e.target.value))}
                      />
                      <small className="snd-ch-pct">{chVol}%</small>
                      <button
                        type="button"
                        className="snd-pop-track-rm"
                        aria-label={`${s.label} entfernen`}
                        title="Aus Mix entfernen"
                        onClick={() => toggleSound(s.id)}
                      >
                        <IconClose size={11} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="snd-pop-cats">
              {(['natur', 'rauschen', 'musik'] as SoundGroup[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`chip sm${soundGroup === g ? ' on' : ''}`}
                  onClick={() => setSoundGroup(g)}
                >
                  {g === 'rauschen' ? 'Orte & Rauschen' : GROUP_LABEL[g]}
                </button>
              ))}
            </div>
            <div className="snd-home-sound-pills">
              {SOUNDS.filter((s) => s.group === soundGroup).map((s) => {
                const on = a.playing[s.id] !== undefined;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`snd-home-sound-pill${on ? ' on' : ''}`}
                    aria-pressed={on}
                    title={s.hint}
                    onClick={() => toggleSound(s.id)}
                  >
                    <SoundIcon id={s.id} size={14} />
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (compact) {
    const presets = [...favs, ...PRESETS];
    const activePresetIdx = presets.findIndex((p) => isPresetActive(a.playing, p.mix));
    const safeSelectedIdx = presets.length
      ? ((selectedPresetIdx % presets.length) + presets.length) % presets.length
      : 0;
    const tunedIdx = activePresetIdx >= 0 ? activePresetIdx : safeSelectedIdx;
    const isCustomMix = active && activePresetIdx < 0;
    const currentPreset = presets[tunedIdx] ?? PRESETS[0];
    const coverSoundId: SoundId = active ? primarySoundId(a.playing) : primarySoundId(currentPreset.mix);
    const deckAccent = SOUND_ACCENT[coverSoundId] ?? 'var(--primary)';
    const deckTitle = active
      ? activePresetIdx >= 0
        ? presets[activePresetIdx].name
        : mixLabel(a.playing)
      : currentPreset.name;
    const activeCount = activeIds.length;
    const deckSub = active
      ? activePresetIdx >= 0
        ? shortMixSubtitle(a.playing)
        : `${activeCount} ${activeCount === 1 ? 'Kanal' : 'Kanäle'} gemischt`
      : shortMixSubtitle(currentPreset.mix);
    const freqLabel = stationFreqLabel(tunedIdx, presets.length);
    const volPct = Math.round(a.master * 100);
    const statusPrefix = isPlayingNow ? 'ON AIR · ' : a.paused && active ? 'Pausiert · ' : '';
    const timerSuffix = timerLeft !== null ? ` · ${timerLeft}m` : '';

    const quickStart = () => {
      if (active) {
        if (a.paused) resumeAll();
        else pauseAll();
      } else {
        playMix(currentPreset.mix);
      }
    };

    const stepPreset = (dir: -1 | 1) => {
      if (!presets.length) return;
      const baseIdx = activePresetIdx >= 0 ? activePresetIdx : safeSelectedIdx;
      const nextIdx = (baseIdx + dir + presets.length) % presets.length;
      setSelectedPresetIdx(nextIdx);
      if (active) playMix(presets[nextIdx].mix);
    };

    const tunePreset = (idx: number) => {
      if (!presets.length) return;
      const clamped = Math.max(0, Math.min(presets.length - 1, idx));
      setSelectedPresetIdx(clamped);
      if (activePresetIdx === clamped) {
        if (a.paused) resumeAll();
        return;
      }
      playMix(presets[clamped].mix);
    };

    return (
      <div className="snd-pop" style={{ ['--deck-accent' as string]: deckAccent }}>
        {/* Always-compact top deck (either ganz kompakt or with Szenen & Einzelklänge below) */}
        <div
          className={`snd-mini-deck ${isRetro ? 'snd-radio-mini' : 'snd-hifi-mini'}${isPlayingNow ? ' playing' : ''}`}
          data-neon={neonPhase}
        >
          <div className="snd-mini-top">
            {isRetro ? (
              <span className="snd-radio-mini-badge" aria-hidden="true">
                <span className={`snd-radio-led${isPlayingNow ? ' on' : active && a.paused ? ' paused' : ''}`} />
                <span>{isCustomMix ? 'MIX' : freqLabel}</span>
              </span>
            ) : (
              <div className={`snd-hifi-art xs${isPlayingNow ? ' playing' : ''}`} aria-hidden="true">
                <SoundIcon id={coverSoundId} size={15} />
              </div>
            )}
            <div className="snd-mini-info">
              <div className="snd-deck-title-row">
                {!isRetro && (
                  <span className={`snd-radio-led${isPlayingNow ? ' on' : active && a.paused ? ' paused' : ''}`} aria-hidden="true" />
                )}
                <b title={deckTitle}>{deckTitle}</b>
              </div>
              <small title={deckSub}>
                {statusPrefix}
                {deckSub}
                {timerSuffix}
              </small>
            </div>
            {popupActions && <div className="snd-mini-win-actions">{popupActions}</div>}
          </div>

          {isRetro && (
            <RadioDial
              presets={presets}
              tunedIdx={tunedIdx}
              isCustomMix={isCustomMix}
              isPlaying={isPlayingNow}
              mini
              onTune={tunePreset}
            />
          )}

          <div className="snd-mini-vol">
            <div className="snd-mini-transport" role="group" aria-label="Wiedergabe">
              <button
                type="button"
                className="snd-deck-step sm snd-radio-key"
                onClick={() => stepPreset(-1)}
                aria-label={isRetro ? 'Vorheriger Sender' : 'Vorherige Klangszene'}
                title={isRetro ? 'Vorheriger Sender' : 'Vorherige Klangszene'}
              >
                <IconPrev size={11} />
              </button>
              <button
                type="button"
                className={`snd-deck-play sm snd-radio-power${isPlayingNow ? ' playing' : ''}`}
                onClick={quickStart}
                aria-label={isPlayingNow ? 'Pause' : 'Abspielen'}
                title={isPlayingNow ? 'Pause' : 'Abspielen'}
              >
                {isPlayingNow ? <IconPause size={12} /> : <IconPlay size={12} />}
              </button>
              <button
                type="button"
                className="snd-deck-step sm snd-radio-key"
                onClick={() => stepPreset(1)}
                aria-label={isRetro ? 'Nächster Sender' : 'Nächste Klangszene'}
                title={isRetro ? 'Nächster Sender' : 'Nächste Klangszene'}
              >
                <IconNext size={11} />
              </button>
            </div>
            <button
              type="button"
              className={`snd-deck-mute${a.master === 0 ? ' muted' : ''}`}
              aria-label={a.master > 0 ? 'Stumm schalten' : 'Ton einschalten'}
              onClick={toggleMute}
            >
              {a.master === 0 ? <IconSpeakerOff size={13} /> : <IconSpeaker size={13} />}
            </button>
            <div className="snd-radio-fader-wrap">
              <input
                type="range"
                className="snd-fader"
                min={0}
                max={1}
                step={0.01}
                value={a.master}
                style={{ ['--val' as string]: `${volPct}%` }}
                aria-label="Gesamtlautstärke"
                aria-valuetext={`${volPct}%`}
                title={`Lautstärke: ${volPct}%`}
                onChange={(e) => setMasterVolume(Number(e.target.value))}
              />
              <span className="snd-radio-fader-ticks" aria-hidden="true" />
            </div>
            {active && (
              <button type="button" className="snd-pop-iconbtn" onClick={stopAll} aria-label="Alle stoppen" title="Alle stoppen">
                <IconStop size={11} />
              </button>
            )}
            <button
              type="button"
              className={`snd-pop-iconbtn${timerOpen || timerLeft !== null ? ' on' : ''}`}
              onClick={() => setTimerOpen((v) => !v)}
              aria-label="Sleep-Timer"
              title={timerLeft !== null ? `Timer: ${timerLeft} Min.` : 'Sleep-Timer stellen'}
            >
              <IconClock size={12} />
            </button>
            <button
              type="button"
              className="snd-pop-iconbtn"
              onClick={togglePopScenes}
              aria-expanded={popScenesOpen}
              aria-label={popScenesOpen ? 'Nur Player anzeigen' : 'Szenen & Einzelklänge einblenden'}
              title={popScenesOpen ? 'Ganz kompakt anzeigen' : 'Szenen & Einzelklänge einblenden'}
            >
              <IconChevronDown
                size={14}
                style={{ transform: popScenesOpen ? 'rotate(180deg)' : undefined, transition: 'transform 0.16s ease' }}
              />
            </button>
          </div>
        </div>

        {/* Inline Sleep-Timer Bar */}
        {timerOpen && (
          <div className="snd-pop-timer">
            <small className="muted">Stoppt nach:</small>
            <div className="snd-pop-timer-chips">
              {[15, 30, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`chip sm${timerLeft !== null && Math.abs(timerLeft - m) < 1 ? ' on' : ''}`}
                  onClick={() => (setSleepTimer(m), setTimerOpen(false))}
                >
                  {m}m
                </button>
              ))}
              {pomoMin > 0 && (
                <button type="button" className="chip sm" onClick={() => (setSleepTimer(pomoMin), setTimerOpen(false))}>
                  Pomo ({pomoMin}m)
                </button>
              )}
              {a.timerEnd && (
                <button type="button" className="chip sm" onClick={() => (setSleepTimer(null), setTimerOpen(false))}>
                  Aus
                </button>
              )}
            </div>
          </div>
        )}

        {/* Collapsible Szenen & Einzelklänge Picker */}
        <div className={`snd-collapse${popScenesOpen ? ' open' : ''}`} aria-hidden={!popScenesOpen}>
          <div className="snd-collapse-inner">
            <div className="snd-pop-drawer-body">
              <div className="snd-pop-seg" role="tablist">
                <button
                  type="button"
                  role="tab"
                  tabIndex={popScenesOpen ? undefined : -1}
                  aria-selected={drawerTab === 'presets'}
                  className={drawerTab === 'presets' ? 'on' : ''}
                  onClick={() => setDrawerTab('presets')}
                >
                  Szenen
                </button>
                <button
                  type="button"
                  role="tab"
                  tabIndex={popScenesOpen ? undefined : -1}
                  aria-selected={drawerTab === 'sounds'}
                  className={drawerTab === 'sounds' ? 'on' : ''}
                  onClick={() => setDrawerTab('sounds')}
                >
                  Einzelklänge ({SOUNDS.length})
                </button>
              </div>

              {drawerTab === 'presets' ? (
                <div className="snd-pop-presets">
                  {presets.map((f, k) => {
                    const on = isPresetActive(a.playing, f.mix);
                    const playingTile = on && !a.paused;
                    const pSound = primarySoundId(f.mix);
                    const accent = SOUND_ACCENT[pSound] ?? 'var(--primary)';
                    return (
                      <button
                        key={f.name + k}
                        type="button"
                        tabIndex={popScenesOpen ? undefined : -1}
                        className={`snd-scene-tile compact${on ? ' on' : ''}${playingTile ? ' playing' : ''}`}
                        style={{ ['--tile-accent' as string]: accent }}
                        aria-pressed={on}
                        onClick={() => {
                          setSelectedPresetIdx(k);
                          if (on) {
                            if (a.paused) resumeAll();
                            else pauseAll();
                          } else {
                            playMix(f.mix);
                          }
                        }}
                      >
                        <span className="snd-scene-ico sm" aria-hidden="true">
                          <SoundIcon id={pSound} size={13} />
                        </span>
                        <span className="snd-scene-txt">
                          <b>{f.name}</b>
                        </span>
                        {playingTile ? (
                          <span className="snd-scene-eq" aria-hidden="true">
                            <i />
                            <i />
                            <i />
                          </span>
                        ) : isRetro ? (
                          <span className="snd-scene-freq" aria-hidden="true">
                            {stationFreqLabel(k, presets.length)}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <>
                  <div className="snd-pop-cats">
                    {(['natur', 'rauschen', 'musik'] as SoundGroup[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        tabIndex={popScenesOpen ? undefined : -1}
                        className={`chip sm${soundGroup === g ? ' on' : ''}`}
                        onClick={() => setSoundGroup(g)}
                      >
                        {g === 'rauschen' ? 'Orte & Rauschen' : GROUP_LABEL[g]}
                      </button>
                    ))}
                  </div>
                  <div className="snd-pop-tiles">
                    {SOUNDS.filter((s) => s.group === soundGroup).map((s) => {
                      const on = a.playing[s.id] !== undefined;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          tabIndex={popScenesOpen ? undefined : -1}
                          className={`snd-pop-tile${on ? ' on' : ''}`}
                          aria-pressed={on}
                          title={s.hint}
                          onClick={() => toggleSound(s.id)}
                        >
                          <SoundIcon id={s.id} size={17} />
                          <span>{s.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="sounds">
      <section className={`panel sounds-now ${active ? 'on' : ''}`}>
        <div className="sounds-now-main">
          <span className="sounds-eq" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="grow">
            <b>{active ? mixLabel(a.playing) : 'Wähle einen Klang oder eine Mischung'}</b>
            <small className="muted">
              {active ? (a.paused ? 'pausiert' : 'läuft') : 'Echte Studio-Aufnahmen, Yamaha-Flügel & Fokus-Rauschen – 100 % offline, nahtlos geloopt.'}
              {timerLeft !== null && ` · stoppt in ${timerLeft} Min.`}
            </small>
          </span>
          {active && (
            <>
              <button type="button" className="btn primary sm" onClick={a.paused ? resumeAll : pauseAll}>
                {a.paused ? <IconPlay size={14} /> : <IconPause size={14} />} {a.paused ? 'Weiter' : 'Pause'}
              </button>
              <button type="button" className="btn ghost sm" onClick={stopAll}>
                <IconStop size={14} /> Stopp
              </button>
            </>
          )}
        </div>
        <label className="sounds-master">
          <span className="muted small">Gesamtlautstärke</span>
          <input type="range" min={0} max={1} step={0.01} value={a.master} onChange={(e) => setMasterVolume(Number(e.target.value))} />
        </label>
        <div className="chips">
          <small className="muted">Ausschalten nach:</small>
          {TIMERS.map((m) => (
            <button key={m} type="button" className={`chip ${timerLeft !== null && Math.abs(timerLeft - m) < 1 ? 'on' : ''}`} onClick={() => setSleepTimer(m)}>
              {m} Min.
            </button>
          ))}
          {pomoMin > 0 && (
            <button type="button" className="chip" onClick={() => setSleepTimer(pomoMin)} title="Stoppt, wenn die laufende Pomodoro-Runde endet">
              Ende der Pomodoro-Runde ({pomoMin} Min.)
            </button>
          )}
          {a.timerEnd && (
            <button type="button" className="chip" onClick={() => setSleepTimer(null)}>
              Kein Timer
            </button>
          )}
        </div>
      </section>

      <section className="panel">
        <h2>Mischungen</h2>
        <div className="sounds-presets">
          {[...favs, ...PRESETS].map((f, k) => (
            <span key={f.name + k} className="sound-preset">
              <button type="button" className="chip" onClick={() => playMix(f.mix)}>
                <IconPlay size={12} /> {f.name}
              </button>
              {k < favs.length && (
                <button type="button" className="icon-btn sm" aria-label={`${f.name} löschen`} onClick={() => removeFav(f.name)}>
                  <IconClose size={12} />
                </button>
              )}
            </span>
          ))}
        </div>
        {active && (
          <div className="input-row sounds-save">
            <input className="input sm" placeholder={`Name für „${mixLabel(a.playing)}“`} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveFav()} />
            <button type="button" className="btn outline sm" onClick={saveFav}>
              <IconPlus size={14} /> Als Favorit speichern
            </button>
          </div>
        )}
      </section>

      {(['natur', 'rauschen', 'musik'] as SoundGroup[]).map((g) => (
        <section key={g} className="panel">
          <h2>{GROUP_LABEL[g]}</h2>
          <div className="sound-grid">
            {SOUNDS.filter((s) => s.group === g).map((s) => {
              const on = a.playing[s.id] !== undefined;
              return (
                <div key={s.id} className={`sound-card ${on ? 'on' : ''} g-${g}`}>
                  <button type="button" className="sound-toggle" aria-pressed={on} onClick={() => toggleSound(s.id)}>
                    <span className="sound-icon">
                      <SoundIcon id={s.id} />
                    </span>
                    <span className="grow">
                      <b>{s.label}</b>
                      <small>{s.hint}</small>
                    </span>
                    <span className="sound-state">{on ? (a.paused ? <IconPlay size={14} /> : <IconPause size={14} />) : <IconPlay size={14} />}</span>
                  </button>
                  {on && (
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={a.playing[s.id]}
                      aria-label={`Lautstärke ${s.label}`}
                      onChange={(e) => setSoundVolume(s.id, Number(e.target.value))}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
