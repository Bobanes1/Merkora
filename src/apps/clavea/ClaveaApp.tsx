/**
 * Clavea Studio – Standalone Fullscreen Piano & Music Theory App (100% independent of Merkora):
 * - Own route (/clavea) outside Merkora's AppLayout
 * - Web MIDI API (USB/BT MIDI + CC64 Sustain) + Acoustic Microphone YIN Pitch Detector + Multi-Touch & PC Keyboard
 * - 5-Stage Curriculum, 60-FPS Falling Notes + .mid Import, Improvisation Jam, Producer Circle of Fifths + .mid Export, Ear/Sight Training
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconClose, IconMusic, IconRefresh } from '../../components/Icons';
import { setFullscreen } from '../../lib/desktop';
import { computeMetronomeStep, StudioLookaheadClock, studioAudio, type MetronomeSubdiv } from './audioEngine';
import {
  recordPracticeMinute,
  updateClaveaSettings,
  useClaveaStore,
  type KeyCount,
  type KeyLabelMode,
  type MetronomeTimeSig,
  type StudioVoice,
  type VelocityCurve,
} from './claveaStore';
import { CurriculumView } from './CurriculumView';
import { EarSightView } from './EarSightView';
import { FallingNotesStage } from './FallingNotesStage';
import { ImprovJamView } from './ImprovJamView';
import { WebMidiController, type MidiDeviceInfo } from './midiEngine';
import { detectChord, midiToName } from './musicTheory';
import { MicPitchListener } from './pitchDetector';
import { ProducerLabView } from './ProducerLabView';
import { MixdeckView } from './MixdeckView';
import { SynthLabView } from './SynthLabView';
import { claveaDj, claveaSynth } from './synthAudio';
import { StudioKeyboard, type KeyboardTarget } from './StudioKeyboard';
import './clavea.css';

type StudioTab = 'learn' | 'songs' | 'improv' | 'producer' | 'ear' | 'synth' | 'dj';

const TABS: { id: StudioTab; label: string }[] = [
  { id: 'learn', label: 'Lernen' },
  { id: 'songs', label: 'Songs' },
  { id: 'improv', label: 'Jam' },
  { id: 'producer', label: 'Producer' },
  { id: 'ear', label: 'Gehör & Noten' },
  { id: 'synth', label: 'Synth & EQ' },
  { id: 'dj', label: 'DJ Deck' },
];

const VOICES: { id: StudioVoice; label: string }[] = [
  { id: 'grand', label: 'Concert Grand (C5)' },
  { id: 'felt', label: 'Lo-Fi Felt' },
  { id: 'rhodes', label: 'Rhodes E-Piano' },
  { id: 'synth', label: 'Analog Synth' },
  { id: 'pad', label: 'Studio Pad' },
];

export default function ClaveaApp() {
  const nav = useNavigate();
  const state = useClaveaStore();
  const { settings } = state;

  const [tab, setTab] = useState<StudioTab>('learn');
  const tabRef = useRef<StudioTab>(tab);
  tabRef.current = tab;
  const [activeMidis, setActiveMidis] = useState<Set<number>>(() => new Set());
  const [sustainDown, setSustainDown] = useState(false);
  const [targets, setTargets] = useState<KeyboardTarget[]>([]);
  const [guide, setGuide] = useState<{ keyRootPc: number; scalePcs: number[]; chordTonePcs: number[] }>({
    keyRootPc: 0,
    scalePcs: [],
    chordTonePcs: [],
  });

  // Hardware MIDI & Acoustic Microphone state
  const [midiSupported, setMidiSupported] = useState(true);
  const [midiDevices, setMidiDevices] = useState<MidiDeviceInfo[]>([]);
  const [midiErr, setMidiErr] = useState('');
  const [micOn, setMicOn] = useState(false);
  const [micErr, setMicErr] = useState('');
  const [setupOpen, setSetupOpen] = useState(false);
  const [metroOpen, setMetroOpen] = useState(false);
  const [metroOn, setMetroOn] = useState(false);
  const [metroBeat, setMetroBeat] = useState(0);
  const [recording, setRecording] = useState(false);
  const [recUrl, setRecUrl] = useState<string | null>(null);
  const [isFs, setIsFs] = useState(() => Boolean(typeof document !== 'undefined' && document.fullscreenElement));

  useEffect(() => {
    return () => {
      if (recUrl) URL.revokeObjectURL(recUrl);
    };
  }, [recUrl]);

  const toggleRecording = async () => {
    if (!recording) {
      if (studioAudio.startRecording()) setRecording(true);
      return;
    }
    setRecording(false);
    const blob = await studioAudio.stopRecording();
    if (blob) {
      const nextUrl = URL.createObjectURL(blob);
      setRecUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextUrl;
      });
    }
  };

  const midiRef = useRef<WebMidiController | null>(null);
  const micRef = useRef<MicPitchListener | null>(null);
  const metroClockRef = useRef<StudioLookaheadClock | null>(null);
  const tapTimesRef = useRef<number[]>([]);
  const lastPracticeTickRef = useRef<number>(0);

  useEffect(() => {
    document.title = 'Clavea Studio – Piano & Producer Workstation';
    studioAudio.preloadSamples();
  }, []);

  // Strict scroll lock & fullscreenchange listener
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    const onFsChange = () => setIsFs(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, []);

  // Sync studio audio settings
  useEffect(() => {
    studioAudio.setConfig(settings.instrument, settings.volume, !settings.localAudio, settings.reverbMix);
  }, [settings.instrument, settings.volume, settings.localAudio, settings.reverbMix]);

  // Sync MIDI config
  useEffect(() => {
    midiRef.current?.setConfig(settings.transpose, settings.velocityCurve, settings.selectedMidiId);
  }, [settings.transpose, settings.velocityCurve, settings.selectedMidiId]);

  // Global Metronome (Lookahead Web Audio Clock + Subdivisions)
  const metroSigRef = useRef<MetronomeTimeSig>(settings.metronomeTimeSig);
  metroSigRef.current = settings.metronomeTimeSig;
  const subdiv: MetronomeSubdiv = settings.metronomeSubdiv ?? 1;
  useEffect(() => {
    metroClockRef.current?.stop();
    if (!metroOn) {
      setMetroBeat(0);
      return;
    }
    const beatsPerBar = metroSigRef.current === '3/4' ? 3 : metroSigRef.current === '6/8' ? 6 : 4;
    const clock = new StudioLookaheadClock(
      (stepIdx, audioTime) => {
        const st = computeMetronomeStep(stepIdx, beatsPerBar, subdiv);
        studioAudio.playDrumAt(st.isSub ? 'sub' : st.isDownbeat ? 'accent' : 'click', audioTime);
        if (!st.isSub) setMetroBeat(st.beat);
      },
      { bpm: settings.metronomeBpm, stepsPerBeat: subdiv },
    );
    metroClockRef.current = clock;
    clock.start();
    return () => {
      clock.stop();
      if (metroClockRef.current === clock) metroClockRef.current = null;
    };
  }, [metroOn, settings.metronomeTimeSig, subdiv]);

  useEffect(() => {
    metroClockRef.current?.update({ bpm: settings.metronomeBpm });
  }, [settings.metronomeBpm]);

  const handleNoteOn = useCallback((midi: number, vel = 0.84) => {
    if (tabRef.current !== 'synth') studioAudio.noteOn(midi, vel);
    const nowMs = Date.now();
    if (nowMs - lastPracticeTickRef.current >= 60_000) {
      lastPracticeTickRef.current = nowMs;
      recordPracticeMinute();
    }
    setActiveMidis((prev) => {
      if (prev.has(midi)) return prev;
      const next = new Set(prev);
      next.add(midi);
      return next;
    });
  }, []);

  const handleNoteOff = useCallback((midi: number) => {
    if (tabRef.current !== 'synth') studioAudio.noteOff(midi);
    setActiveMidis((prev) => {
      if (!prev.has(midi)) return prev;
      const next = new Set(prev);
      next.delete(midi);
      return next;
    });
  }, []);

  const handleSustain = useCallback((down: boolean) => {
    setSustainDown(down);
    studioAudio.setSustain(down);
  }, []);

  const connectMidi = useCallback(async () => {
    setMidiErr('');
    if (!midiRef.current) midiRef.current = new WebMidiController();
    midiRef.current.setConfig(settings.transpose, settings.velocityCurve, settings.selectedMidiId);
    const res = await midiRef.current.connect({
      onNoteOn: handleNoteOn,
      onNoteOff: handleNoteOff,
      onSustain: handleSustain,
      onDevices: setMidiDevices,
    });
    setMidiSupported(res.supported);
    if (res.error) setMidiErr(res.error);
  }, [handleNoteOn, handleNoteOff, handleSustain, settings.transpose, settings.velocityCurve, settings.selectedMidiId]);

  useEffect(() => {
    void connectMidi();
    return () => {
      midiRef.current?.disconnect();
      micRef.current?.stop();
      studioAudio.allNotesOff();
      claveaSynth.allNotesOff();
      claveaDj.stopAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleMic = async () => {
    setMicErr('');
    if (micOn) {
      micRef.current?.stop();
      setMicOn(false);
      return;
    }
    try {
      if (!micRef.current) micRef.current = new MicPitchListener();
      await micRef.current.start(
        (m) => handleNoteOn(m, 0.78),
        (m) => handleNoteOff(m),
      );
      setMicOn(true);
    } catch (e) {
      setMicErr((e as Error).message || 'Mikrofon konnte nicht aktiviert werden.');
      setMicOn(false);
    }
  };

  const toggleFullscreen = async () => {
    const next = !isFs;
    setIsFs(next);
    await setFullscreen(next);
  };

  const exitClavea = async () => {
    studioAudio.allNotesOff();
    claveaSynth.allNotesOff();
    claveaDj.stopAll();
    micRef.current?.stop();
    await setFullscreen(false);
    nav('/tools');
  };

  const liveNotes = useMemo(() => Array.from(activeMidis).sort((a, b) => a - b), [activeMidis]);
  const liveChord = useMemo(
    () => detectChord(liveNotes, guide.keyRootPc, 'major', settings.notation),
    [liveNotes, guide.keyRootPc, settings.notation],
  );

  const handleTapTempo = () => {
    const now = performance.now();
    const recent = tapTimesRef.current.filter((t) => now - t < 2200);
    recent.push(now);
    tapTimesRef.current = recent.slice(-5);
    if (recent.length >= 2) {
      let sum = 0;
      for (let i = 1; i < recent.length; i++) sum += recent[i] - recent[i - 1];
      const avgMs = sum / (recent.length - 1);
      const nextBpm = Math.max(40, Math.min(220, Math.round(60000 / avgMs)));
      updateClaveaSettings({ metronomeBpm: nextBpm });
    }
  };

  return (
    <div className={`clavea-root${settings.keyboardCollapsed ? ' kb-collapsed' : ''}`}>
      <header className="cl-topbar">
        <div className="cl-brand">
          <span className="cl-logo-mark" aria-hidden="true">
            <IconMusic size={16} />
          </span>
          <div>
            <b>Clavea</b>
            <small>Studio</small>
          </div>
        </div>

        <nav className="cl-nav" role="tablist" aria-label="Clavea Bereiche">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`cl-nav-btn${tab === t.id ? ' on' : ''}`}
              onClick={() => {
                setTargets([]);
                setTab(t.id);
              }}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="cl-top-right">
          <div className="cl-live-readout" aria-live="polite">
            {liveChord ? (
              <>
                <span className="cl-chord-tag">{liveChord.symbol}</span>
                <small>{liveChord.roman}</small>
              </>
            ) : liveNotes.length > 0 ? (
              <span className="cl-note-tag">
                {liveNotes.slice(0, 4).map((m) => midiToName(m, settings.notation)).join(' · ')}
              </span>
            ) : (
              <small className="cl-muted">Bereit</small>
            )}
          </div>

          <select
            className="cl-select sm"
            aria-label="Instrumentenklang"
            value={settings.instrument}
            onChange={(e) => updateClaveaSettings({ instrument: e.target.value as StudioVoice })}
          >
            {VOICES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={`cl-chip cl-metro-btn${metroOn ? ' on' : ''}`}
            onClick={() => {
              setMetroOpen((o) => !o);
              setSetupOpen(false);
            }}
            title="Globales Metronom & Tap-Tempo"
          >
            {metroOn ? `● ${settings.metronomeBpm} BPM` : `Metronom (${settings.metronomeBpm})`}
          </button>

          {studioAudio.isRecordingSupported() && (
            <button
              type="button"
              className={`cl-chip cl-rec-btn${recording ? ' rec' : ''}`}
              onClick={() => void toggleRecording()}
              title="Eigenes Spiel lokal aufnehmen (100 % offline)"
            >
              {recording ? '■ Stopp' : '● Aufn.'}
            </button>
          )}

          <button
            type="button"
            className={`cl-chip${settings.keyboardCollapsed ? '' : ' on'}`}
            onClick={() => updateClaveaSettings({ keyboardCollapsed: !settings.keyboardCollapsed })}
            title="On-Screen-Klaviatur ein- oder ausblenden (ideal am echten Keyboard)"
          >
            {settings.keyboardCollapsed ? 'Klaviatur +' : 'Klaviatur −'}
          </button>

          <button
            type="button"
            className={`cl-chip${midiDevices.length > 0 || micOn ? ' on' : ''}`}
            onClick={() => {
              setSetupOpen((o) => !o);
              setMetroOpen(false);
            }}
          >
            {midiDevices.length > 0
              ? `MIDI: ${midiDevices[0].name.slice(0, 14)}`
              : micOn
                ? 'Mikrofon AN'
                : 'MIDI / Setup'}
          </button>

          <button
            type="button"
            className="cl-btn ghost sm"
            onClick={() => void toggleFullscreen()}
            title={isFs ? 'Vollbild verlassen' : 'Echter Vollbildmodus'}
          >
            {isFs ? 'Fenster' : 'Vollbild'}
          </button>

          <button type="button" className="cl-btn ghost sm" onClick={() => void exitClavea()} title="Clavea Studio schließen">
            <IconClose size={14} /> Beenden
          </button>
        </div>
      </header>

      {recUrl && (
        <div className="cl-rec-strip" role="region" aria-label="Aufnahme-Wiedergabe">
          <small>Mitschnitt</small>
          <audio controls src={recUrl} />
          <a
            className="cl-btn outline sm"
            href={recUrl}
            download={`clavea-jam-${new Date().toISOString().slice(0, 10)}.webm`}
          >
            Speichern
          </a>
          <button
            type="button"
            className="cl-btn ghost sm"
            aria-label="Aufnahme verwerfen"
            onClick={() => {
              URL.revokeObjectURL(recUrl);
              setRecUrl(null);
            }}
          >
            ×
          </button>
        </div>
      )}

      {metroOpen && (
        <div className="cl-setup-popover cl-metro-pop" role="dialog" aria-label="Metronom">
          <div className="cl-side-head">
            <b>Studio-Metronom ({settings.metronomeBpm} BPM · {settings.metronomeTimeSig})</b>
            <button type="button" className="cl-btn ghost sm" onClick={() => setMetroOpen(false)}>
              <IconClose size={13} />
            </button>
          </div>
          <div className="cl-row-gap">
            <button type="button" className={`cl-btn sm ${metroOn ? 'danger' : 'primary'}`} onClick={() => setMetroOn((v) => !v)}>
              {metroOn ? 'Stopp' : 'Start'}
            </button>
            <button type="button" className="cl-btn outline sm" onClick={handleTapTempo}>
              Tap Tempo
            </button>
            <div className="cl-seg">
              {(['4/4', '3/4', '6/8'] as const).map((sig) => (
                <button
                  key={sig}
                  type="button"
                  className={settings.metronomeTimeSig === sig ? 'on' : ''}
                  onClick={() => updateClaveaSettings({ metronomeTimeSig: sig })}
                >
                  {sig}
                </button>
              ))}
            </div>
            <div className="cl-seg" role="group" aria-label="Metronom-Unterteilung">
              {(
                [
                  [1, '4tel'],
                  [2, '8tel'],
                  [3, 'Triolen'],
                ] as const
              ).map(([sd, lbl]) => (
                <button
                  key={sd}
                  type="button"
                  className={subdiv === sd ? 'on' : ''}
                  onClick={() => updateClaveaSettings({ metronomeSubdiv: sd })}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <label className="cl-slider-lbl">
              <span>{settings.metronomeBpm} BPM</span>
              <input
                type="range"
                min={40}
                max={220}
                value={settings.metronomeBpm}
                onChange={(e) => updateClaveaSettings({ metronomeBpm: Number(e.target.value) })}
              />
            </label>
            <div className="cl-beat-dots" aria-hidden="true">
              {Array.from({ length: settings.metronomeTimeSig === '3/4' ? 3 : settings.metronomeTimeSig === '6/8' ? 6 : 4 }).map((_, i) => (
                <i key={i} className={metroOn && metroBeat === i ? 'on' : ''} />
              ))}
            </div>
          </div>
        </div>
      )}

      {setupOpen && (
        <div className="cl-setup-popover" role="dialog" aria-label="MIDI & Studio-Einstellungen">
          <div className="cl-side-head">
            <b>MIDI-Keyboard, Mikrofon &amp; Studio-Setup</b>
            <div className="cl-row-gap">
              <span className="cl-badge">
                Serie: {state.practiceLog.streakDays} T. · Übezeit: {state.practiceLog.totalMinutes} Min.
              </span>
              <button type="button" className="cl-btn ghost sm" onClick={() => setSetupOpen(false)}>
                <IconClose size={13} />
              </button>
            </div>
          </div>

          <div className="cl-setup-grid">
            <div className="cl-setup-block">
              <small className="cl-muted">Hardware MIDI (USB / Bluetooth)</small>
              {midiDevices.length > 0 ? (
                <div className="cl-midi-list">
                  {midiDevices.map((d) => (
                    <span key={d.id} className="cl-note-pill hit">
                      Verbunden: {d.name}
                    </span>
                  ))}
                  {midiDevices.length > 1 && (
                    <label className="cl-field-inline">
                      <span>Aktiver Port:</span>
                      <select
                        className="cl-select sm"
                        value={settings.selectedMidiId}
                        onChange={(e) => updateClaveaSettings({ selectedMidiId: e.target.value })}
                      >
                        <option value="">Alle Geräte</option>
                        {midiDevices.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
              ) : (
                <small className="cl-muted">
                  {midiSupported
                    ? 'Kein USB-/Bluetooth-MIDI erkannt. Stecke dein Keyboard an und klicke „Aktualisieren“.'
                    : midiErr}
                </small>
              )}
              <div className="cl-row-gap">
                <button type="button" className="cl-btn outline sm" onClick={() => void connectMidi()}>
                  <IconRefresh size={12} /> MIDI suchen
                </button>
                <button type="button" className={`cl-btn sm ${micOn ? 'danger' : 'outline'}`} onClick={() => void toggleMic()}>
                  {micOn ? 'Mikrofon stoppen' : 'Akustik-Mikrofon aktivieren'}
                </button>
              </div>
              {micErr && <div className="cl-err">{micErr}</div>}
            </div>

            <div className="cl-setup-block">
              <small className="cl-muted">Klaviatur &amp; Notation</small>
              <div className="cl-row-gap">
                <label className="cl-field-inline">
                  <span>Tasten:</span>
                  <select
                    className="cl-select sm"
                    value={settings.keyCount}
                    onChange={(e) => updateClaveaSettings({ keyCount: Number(e.target.value) as KeyCount })}
                  >
                    <option value={25}>25 (Kompakt)</option>
                    <option value={49}>49</option>
                    <option value={61}>61 (Standard)</option>
                    <option value={88}>88 (Konzertflügel)</option>
                  </select>
                </label>

                <label className="cl-field-inline">
                  <span>Noten:</span>
                  <select
                    className="cl-select sm"
                    value={settings.notation}
                    onChange={(e) => updateClaveaSettings({ notation: e.target.value as 'de' | 'int' })}
                  >
                    <option value="int">International (B / Bb)</option>
                    <option value="de">Deutsch (H / B)</option>
                  </select>
                </label>

                <label className="cl-field-inline">
                  <span>Labels:</span>
                  <select
                    className="cl-select sm"
                    value={settings.labelMode}
                    onChange={(e) => updateClaveaSettings({ labelMode: e.target.value as KeyLabelMode })}
                  >
                    <option value="all">Alle Noten</option>
                    <option value="c">Nur C-Tasten</option>
                    <option value="degrees">Stufen (1–7)</option>
                    <option value="none">Keine</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="cl-setup-block">
              <small className="cl-muted">Anschlag &amp; Audio</small>
              <div className="cl-row-gap">
                <label className="cl-field-inline">
                  <span>Dynamik:</span>
                  <select
                    className="cl-select sm"
                    value={settings.velocityCurve}
                    onChange={(e) => updateClaveaSettings({ velocityCurve: e.target.value as VelocityCurve })}
                  >
                    <option value="linear">Linear</option>
                    <option value="soft">Weich</option>
                    <option value="hard">Kräftig</option>
                    <option value="fixed">Fest (82 %)</option>
                  </select>
                </label>

                <label className="cl-slider-lbl">
                  <span>Volumen {Math.round(settings.volume * 100)} %</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(settings.volume * 100)}
                    onChange={(e) => updateClaveaSettings({ volume: Number(e.target.value) / 100 })}
                  />
                </label>

                <label className="cl-slider-lbl">
                  <span>Hall {Math.round(settings.reverbMix * 100)} %</span>
                  <input
                    type="range"
                    min={0}
                    max={80}
                    value={Math.round(settings.reverbMix * 100)}
                    onChange={(e) => updateClaveaSettings({ reverbMix: Number(e.target.value) / 100 })}
                  />
                </label>

                <label className="cl-field-inline">
                  <span>Transpose:</span>
                  <input
                    type="number"
                    min={-12}
                    max={12}
                    style={{ width: 58 }}
                    value={settings.transpose}
                    onChange={(e) => updateClaveaSettings({ transpose: Math.max(-12, Math.min(12, Number(e.target.value) || 0)) })}
                  />
                  {settings.transpose !== 0 && (
                    <button type="button" className="cl-btn ghost sm" onClick={() => updateClaveaSettings({ transpose: 0 })}>
                      0
                    </button>
                  )}
                </label>

                <label className="cl-check">
                  <input
                    type="checkbox"
                    checked={settings.localAudio}
                    onChange={(e) => updateClaveaSettings({ localAudio: e.target.checked })}
                  />
                  <span>App-Klang an (aus = Digitalpiano-Lautsprecher)</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="cl-main">
        {tab === 'learn' && (
          <CurriculumView
            notation={settings.notation}
            activeMidis={activeMidis}
            lessonStars={state.lessonStars}
            handsFree={settings.handsFree}
            onToggleHandsFree={(on) => updateClaveaSettings({ handsFree: on })}
            onTargetsChange={setTargets}
          />
        )}
        {tab === 'songs' && (
          <FallingNotesStage
            keyCount={settings.keyCount}
            notation={settings.notation}
            activeMidis={activeMidis}
            songBestPct={state.songBestPct}
            onTargetsChange={setTargets}
          />
        )}
        {tab === 'improv' && (
          <ImprovJamView
            notation={settings.notation}
            activeMidis={activeMidis}
            onGuideChange={setGuide}
          />
        )}
        {tab === 'producer' && (
          <ProducerLabView
            notation={settings.notation}
            activeMidis={activeMidis}
            savedProgressions={state.savedProgressions}
            onGuideChange={setGuide}
          />
        )}
        {tab === 'ear' && (
          <EarSightView
            notation={settings.notation}
            activeMidis={activeMidis}
            handsFree={settings.handsFree}
            noteStats={state.noteStats}
            onToggleHandsFree={(on) => updateClaveaSettings({ handsFree: on })}
          />
        )}
        {tab === 'synth' && (
          <SynthLabView
            activeMidis={activeMidis}
            synthStars={state.synthStars}
            handsFree={settings.handsFree}
          />
        )}
        {tab === 'dj' && (
          <MixdeckView
            notation={settings.notation}
            djStars={state.djStars}
            handsFree={settings.handsFree}
          />
        )}
      </main>

      {!settings.keyboardCollapsed && (
        <footer className="cl-footer">
          <StudioKeyboard
            keyCount={settings.keyCount}
            notation={settings.notation}
            labelMode={settings.labelMode}
            activeMidis={activeMidis}
            sustainDown={sustainDown}
            targets={targets}
            scalePcs={tab === 'improv' || tab === 'producer' ? guide.scalePcs : []}
            chordTonePcs={tab === 'improv' || tab === 'producer' ? guide.chordTonePcs : []}
            keyRootPc={guide.keyRootPc}
            onPress={handleNoteOn}
            onRelease={handleNoteOff}
            onSustainToggle={handleSustain}
          />
        </footer>
      )}
    </div>
  );
}
