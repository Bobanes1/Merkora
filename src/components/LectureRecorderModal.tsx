import { useEffect, useMemo, useRef, useState } from 'react';
import { audioTranscribeInfo, transcribeAudio } from '../lib/ai';
import { fileSize } from '../lib/courseDocs';
import { audioExtFor, materialAsDeckFile, saveCourseAudioRecording } from '../lib/deckFiles';
import { addCourseMaterials, addCourseNote, useData, type CourseMaterial } from '../lib/store';
import { notify } from '../lib/undo';
import { download } from '../lib/util';
import { useVoiceInput } from '../lib/voiceInput';
import { CreateWithAI } from './CreateWithAI';
import { IconCards, IconCheck, IconClose, IconDownload, IconMic, IconNote, IconPause, IconPlay, IconSparkle, IconStop, IconUpload } from './Icons';
import { Modal } from './Modal';
import { StartSkillModal } from './StartSkillModal';

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function defaultLectureTitle(): string {
  const now = new Date();
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `Vorlesung ${d}.${m}.${y} (${hh}-${mm})`;
}

/**
 * Lecture audio capture & optional transcription modal:
 * 1. Live audio recording with timer, pause/resume & instant playback preview (NO transcription required!)
 * 2. Audio file upload (.mp3, .wav, .m4a, .webm, .ogg, …)
 * 3. Direct one-click save into any course's Materialbox (or local file download)
 * 4. Optional live dictation / Whisper transcription & AI card generation if desired.
 */
export function LectureRecorderModal({
  courseId,
  onClose,
  onSaved,
}: {
  courseId?: string;
  onClose: () => void;
  onSaved?: (materialId: string, targetCourseId: string) => void;
}) {
  const data = useData();
  const [title, setTitle] = useState(defaultLectureTitle);
  const [targetCourseId, setTargetCourseId] = useState<string>(() => courseId || data.courses[0]?.id || '');
  const [transcript, setTranscript] = useState('');
  const [liveDictation, setLiveDictation] = useState(false);
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioBlob, setAudioBlob] = useState<{ blob: Blob; name: string } | null>(null);
  const [audioUrl, setAudioUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [savedMat, setSavedMat] = useState<CourseMaterial | null>(null);
  const [noteSaved, setNoteSaved] = useState(false);
  const [openAiCards, setOpenAiCards] = useState(false);
  const [openSkill, setOpenSkill] = useState(false);
  const transcribeInfo = audioTranscribeInfo();

  const mrRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const voice = useVoiceInput({
    lang: 'de',
    continuous: true,
    onFinal: (txt) => setTranscript((prev) => (prev ? `${prev} ${txt}` : txt)),
  });

  // Sync target course if courses load or prop changes
  useEffect(() => {
    if (courseId) setTargetCourseId(courseId);
    else if (!targetCourseId && data.courses[0]?.id) setTargetCourseId(data.courses[0].id);
  }, [courseId, data.courses, targetCourseId]);

  // Manage object URL for audio preview
  useEffect(() => {
    if (!audioBlob) {
      setAudioUrl('');
      return;
    }
    const url = URL.createObjectURL(audioBlob.blob);
    setAudioUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [audioBlob]);

  // Recording elapsed timer
  useEffect(() => {
    if (!recording || paused) return;
    const t = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [recording, paused]);

  // Clean up media stream on unmount
  useEffect(() => {
    return () => {
      try {
        if (mrRef.current && mrRef.current.state !== 'inactive') mrRef.current.stop();
      } catch {
        /* ignore */
      }
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    };
  }, []);

  const courseOptions = useMemo(() => {
    const wsById = new Map(data.workspaces.map((w) => [w.id, w.name]));
    return data.courses.map((c) => ({
      id: c.id,
      label: data.workspaces.length > 1 ? `${c.name} (${wsById.get(c.workspaceId) ?? ''})` : c.name,
    }));
  }, [data.courses, data.workspaces]);

  const startRec = async () => {
    setErr('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErr('Dein Browser/Gerät unterstützt keine direkte Mikrofon-Aufnahme. Du kannst stattdessen eine Audiodatei hochladen.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const preferredMime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((m) =>
        MediaRecorder.isTypeSupported?.(m),
      );
      const mr = preferredMime ? new MediaRecorder(stream, { mimeType: preferredMime }) : new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        const mime = mr.mimeType || preferredMime || 'audio/webm';
        const b = new Blob(chunksRef.current, { type: mime });
        if (b.size > 0) {
          const ext = audioExtFor(mime);
          setAudioBlob({ blob: b, name: `${title.trim() || 'vorlesung-aufnahme'}.${ext}` });
        }
      };
      mrRef.current = mr;
      mr.start(1000);
      setElapsedSec(0);
      setPaused(false);
      setRecording(true);
      if (liveDictation && voice.supported && !voice.listening) voice.start();
    } catch (e) {
      setErr(`Mikrofon konnte nicht gestartet werden: ${(e as Error).message}`);
    }
  };

  const togglePause = () => {
    const mr = mrRef.current;
    if (!mr) return;
    if (paused) {
      if (mr.state === 'paused') mr.resume();
      setPaused(false);
      if (liveDictation && voice.supported && !voice.listening) voice.start();
    } else {
      if (mr.state === 'recording') mr.pause();
      setPaused(true);
      if (voice.listening) voice.stop();
    }
  };

  const stopRec = () => {
    if (mrRef.current && mrRef.current.state !== 'inactive') {
      mrRef.current.stop();
    }
    mrRef.current = null;
    if (voice.listening) voice.stop();
    setRecording(false);
    setPaused(false);
  };

  const ensureAudioSaved = async (): Promise<CourseMaterial | null> => {
    if (!audioBlob || !targetCourseId) return savedMat;
    if (savedMat) {
      const nextText = transcript.trim();
      if (nextText !== savedMat.text) {
        const updated: CourseMaterial = { ...savedMat, text: nextText };
        addCourseMaterials(targetCourseId, [updated]);
        setSavedMat(updated);
        return updated;
      }
      return savedMat;
    }
    const saved = await saveCourseAudioRecording(targetCourseId, audioBlob.blob, {
      title: title.trim() || defaultLectureTitle(),
      originalName: audioBlob.name,
      transcript: transcript.trim(),
    });
    setSavedMat(saved);
    onSaved?.(saved.id, targetCourseId);
    return saved;
  };

  const saveAudioToCourse = async () => {
    if (!audioBlob || !targetCourseId) return;
    setSaving(true);
    setErr('');
    try {
      const saved = await ensureAudioSaved();
      if (saved) {
        const crsName = data.courses.find((c) => c.id === targetCourseId)?.name;
        notify(crsName ? `Audio „${saved.name}“ in „${crsName}“ gespeichert` : `Audio „${saved.name}“ gespeichert`);
      }
      onClose();
    } catch (e) {
      setErr(`Audio konnte nicht gespeichert werden: ${(e as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const launchDeckFromLecture = async () => {
    if (!transcript.trim()) return;
    setSaving(true);
    setErr('');
    try {
      await ensureAudioSaved();
      setOpenAiCards(true);
    } catch (e) {
      setErr(`Audio konnte nicht gespeichert werden: ${(e as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const launchSkillFromLecture = async () => {
    if (!transcript.trim()) return;
    setSaving(true);
    setErr('');
    try {
      await ensureAudioSaved();
      setOpenSkill(true);
    } catch (e) {
      setErr(`Audio konnte nicht gespeichert werden: ${(e as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const saveToCourseNote = async () => {
    const cid = targetCourseId || courseId;
    if (!cid || !transcript.trim()) return;
    setSaving(true);
    setErr('');
    try {
      const saved = await ensureAudioSaved();
      const noteTitle = title.trim() || defaultLectureTitle();
      const header = saved ? `🎙️ Audio: [[${saved.name}]]\n\n` : '';
      addCourseNote(cid, {
        title: noteTitle,
        mode: 'markdown',
        body: `${header}${transcript.trim()}`,
      });
      setNoteSaved(true);
      notify(`Transkript als Kurs-Notiz „${noteTitle}“ gespeichert`);
    } catch (e) {
      setErr(`Kurs-Notiz konnte nicht gespeichert werden: ${(e as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const downloadAudio = () => {
    if (!audioBlob) return;
    const ext = audioExtFor(audioBlob.blob.type, audioBlob.name);
    const base = (title.trim() || 'vorlesung-aufnahme').replace(/[\\/:*?"<>|]+/g, '-');
    const fileName = base.toLowerCase().endsWith(`.${ext}`) ? base : `${base}.${ext}`;
    download(fileName, audioBlob.blob, audioBlob.blob.type || 'audio/webm');
  };

  const runTranscribe = async () => {
    if (!audioBlob) return;
    setBusy(true);
    setErr('');
    try {
      const txt = await transcribeAudio(audioBlob.blob, audioBlob.name);
      if (txt) {
        setTranscript((prev) => (prev ? `${prev}\n\n${txt}` : txt));
        setNoteSaved(false);
      } else setErr('Es wurde kein Text in der Audiodatei erkannt.');
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (openAiCards) {
    const linked = savedMat ? materialAsDeckFile(savedMat) : null;
    return (
      <CreateWithAI
        courseId={targetCourseId || courseId}
        initialTitle={title.trim() || 'Vorlesungs-Mitschrift'}
        initialMaterials={
          linked
            ? [{ name: savedMat!.name, text: transcript.trim(), file: linked }]
            : undefined
        }
        initialNotes={linked ? undefined : transcript}
        onClose={onClose}
      />
    );
  }

  if (openSkill) {
    const linked = savedMat ? materialAsDeckFile(savedMat) : null;
    return (
      <StartSkillModal
        initialTopic={title.trim() || 'Vorlesungs-Mitschrift'}
        material={transcript.trim()}
        files={linked ? [linked] : []}
        courseId={targetCourseId || courseId}
        onClose={onClose}
      />
    );
  }

  return (
    <Modal
      wide
      title="Vorlesung aufnehmen & speichern"
      onClose={() => {
        if (recording) stopRec();
        onClose();
      }}
      footer={
        <>
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              if (recording) stopRec();
              onClose();
            }}
          >
            <IconClose size={14} /> Schließen
          </button>
          <button
            type="button"
            className="btn primary"
            disabled={!audioBlob || recording || saving || !targetCourseId}
            onClick={() => void saveAudioToCourse()}
          >
            {saving ? 'Speichert …' : savedMat ? 'Fertig & aktualisieren' : 'Audio im Kurs speichern'}
          </button>
        </>
      }
    >
      <p className="muted small" style={{ marginTop: 0 }}>
        Nimm deine Vorlesung einfach als Audio auf oder lade eine Audiodatei hoch und speichere sie direkt im Kurs – ganz ohne Transkription.
      </p>

      <div className="row-gap" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
        <div className="grow" style={{ minWidth: 200 }}>
          <label className="field-label" htmlFor="lecture-title">
            Titel der Aufnahme
          </label>
          <input
            id="lecture-title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="z. B. Vorlesung 4 – Datenbanken"
          />
        </div>
        {!courseId && courseOptions.length > 0 && (
          <div style={{ minWidth: 190 }}>
            <label className="field-label" htmlFor="lecture-course">
              In welchem Kurs speichern?
            </label>
            <select
              id="lecture-course"
              className="input"
              value={targetCourseId}
              onChange={(e) => setTargetCourseId(e.target.value)}
            >
              {courseOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        {!recording ? (
          <button type="button" className="btn primary sm" onClick={() => void startRec()}>
            <IconMic size={14} /> {audioBlob ? 'Neu aufnehmen' : 'Aufnahme starten'}
          </button>
        ) : (
          <>
            <button type="button" className="btn outline sm" onClick={togglePause}>
              {paused ? <IconPlay size={14} /> : <IconPause size={14} />} {paused ? 'Fortsetzen' : 'Pause'}
            </button>
            <button type="button" className="btn primary sm" onClick={stopRec}>
              <IconStop size={14} /> Aufnahme beenden
            </button>
            <span className="badge" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {paused ? '⏸ Pausiert' : '● Aufnahme'} · {formatTimer(elapsedSec)}
            </span>
          </>
        )}

        {!recording && (
          <button type="button" className="btn outline sm" onClick={() => fileRef.current?.click()}>
            <IconUpload size={14} /> Audiodatei wählen (.mp3 / .m4a / .wav)
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="audio/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) {
              setAudioBlob({ blob: f, name: f.name });
              setTitle((cur) => (cur.startsWith('Vorlesung ') ? f.name.replace(/\.[^.]+$/, '') : cur));
              setErr('');
            }
          }}
        />
      </div>

      {voice.supported && !recording && (
        <label className="check-row small" style={{ marginBottom: 10 }}>
          <input type="checkbox" checked={liveDictation} onChange={(e) => setLiveDictation(e.target.checked)} />
          Optional: Kostenloses Browser-Live-Diktat während der Aufnahme mitlaufen lassen
        </label>
      )}

      {audioBlob && audioUrl && !recording && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 'var(--r-md)',
            border: '1px solid var(--line)',
            background: 'var(--surface-2)',
            marginBottom: 12,
            display: 'grid',
            gap: 8,
          }}
        >
          <div className="row-gap between" style={{ flexWrap: 'wrap' }}>
            <small className="muted">
              <b>Aufnahme bereit:</b> {fileSize(audioBlob.blob.size)}
              {elapsedSec > 0 ? ` · ${formatTimer(elapsedSec)}` : ''}
            </small>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <button type="button" className="btn ghost sm" onClick={downloadAudio}>
                <IconDownload size={13} /> Herunterladen
              </button>
              <button
                type="button"
                className="btn outline sm"
                disabled={busy}
                title={transcribeInfo.model ? `Modell: ${transcribeInfo.model} · Automatische Spracherkennung` : transcribeInfo.label}
                onClick={() => void runTranscribe()}
              >
                <IconSparkle size={13} /> {busy ? 'Transkribiert …' : transcribeInfo.label}
              </button>
            </div>
          </div>
          <audio controls src={audioUrl} style={{ width: '100%' }} />
        </div>
      )}

      {voice.listening && voice.interim && (
        <p className="muted small" style={{ fontStyle: 'italic', marginBottom: 6 }}>
          Erkannt: {voice.interim}
        </p>
      )}

      {err && (
        <div className="form-error" role="alert" style={{ marginBottom: 8 }}>
          {err}
        </div>
      )}

      <label className="field-label" htmlFor="lecture-transcript">
        Notizen / optionales Transkript (freiwillig)
      </label>
      <textarea
        id="lecture-transcript"
        className="input"
        rows={5}
        placeholder="Optional: Schreibe während der Vorlesung Stichpunkte oder lass später transkribieren – zum reinen Audio-Speichern einfach leer lassen."
        value={transcript}
        onChange={(e) => {
          setTranscript(e.target.value);
          setNoteSaved(false);
        }}
      />

      {transcript.trim() && !recording && (
        <div className="lecture-pack-bar" role="region" aria-label="1-Klick-Lernpaket aus Abschrift">
          <small className="muted">
            <b>Direkt weiterlernen:</b>
            {audioBlob && targetCourseId ? ' (Audio wird automatisch im Kurs mitgespeichert)' : ''}
          </small>
          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="btn primary sm" disabled={saving} onClick={() => void launchDeckFromLecture()}>
              <IconCards size={13} /> Kartendeck erstellen
            </button>
            <button type="button" className="btn outline sm" disabled={saving} onClick={() => void launchSkillFromLecture()}>
              <IconSparkle size={13} /> Skill starten
            </button>
            {(targetCourseId || courseId) && (
              <button
                type="button"
                className="btn outline sm"
                disabled={saving || noteSaved}
                onClick={() => void saveToCourseNote()}
              >
                {noteSaved ? <IconCheck size={13} /> : <IconNote size={13} />} {noteSaved ? 'In Kurs-Notiz gespeichert' : 'In Kurs-Notiz'}
              </button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
