import { useEffect, useMemo, useRef, useState } from 'react';
import { audioTranscribeInfo, transcribeAudio } from '../lib/ai';
import { fileSize } from '../lib/courseDocs';
import { kvDel, kvGet, kvSet } from '../lib/db';
import { audioExtFor, materialAsDeckFile, saveCourseAudioRecording } from '../lib/deckFiles';
import { addCourseMaterials, addCourseNote, useData, type CourseMaterial } from '../lib/store';
import { notify } from '../lib/undo';
import { download, uid } from '../lib/util';
import { useVoiceInput } from '../lib/voiceInput';
import { CreateWithAI } from './CreateWithAI';
import {
  IconCards,
  IconCheck,
  IconClose,
  IconDownload,
  IconMic,
  IconNote,
  IconPause,
  IconPlay,
  IconRefresh,
  IconShield,
  IconSparkle,
  IconStop,
  IconTrash,
  IconUpload,
} from './Icons';
import { ConfirmModal, Modal } from './Modal';
import { StartSkillModal } from './StartSkillModal';

const LECTURE_DRAFT_KEY = 'merkora.lectureRecorderDraft.v1';
const AUTOSAVE_INTERVAL_MS = 10_000;

type MarkerKind = 'important' | 'slide' | 'unclear';

type LectureMarker = {
  id: string;
  timeSec: number;
  kind: MarkerKind;
  label: string;
  slideNo?: number;
  scriptRef?: string;
};

/**
 * Single cohesive crash-recovery draft stored in IndexedDB every 10 seconds.
 * Always represents ONE unified lecture recording (never split into separate recordings).
 */
type LectureRecorderDraft = {
  chunks: Blob[];
  mimeType: string;
  startedAt: number;
  elapsedSec: number;
  courseId: string;
  title: string;
  markers: LectureMarker[];
  scriptName: string;
  transcript: string;
  savedAt: number;
};

function formatTimer(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatClock(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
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
 * Crash-Safe Single-Recording Lecture Recorder 2.0:
 * 1. Live single-file audio recording with timer, pause/resume, accidental-close guard & 10s IndexedDB crash auto-save
 * 2. Live-Markers („⭐ Wichtig!“, „📄 Folie #N“, „❓ Unklar“) linked directly to course scripts (`[[Skript.pdf#p12]]`)
 * 3. Audio file upload (.mp3, .wav, .m4a, .webm, .ogg, …)
 * 4. Direct one-click save into any course's Materialbox as ONE complete recording (or local download)
 * 5. Optional live dictation / Whisper transcription & AI card generation.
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
  const [confirmAbort, setConfirmAbort] = useState(false);
  const [recoverableDraft, setRecoverableDraft] = useState<LectureRecorderDraft | null>(null);
  const [lastAutoSaveAt, setLastAutoSaveAt] = useState<number | null>(null);

  // Live-Marker → Script Links
  const [scriptName, setScriptName] = useState('');
  const [slideNo, setSlideNo] = useState(1);
  const [markerNote, setMarkerNote] = useState('');
  const [markers, setMarkers] = useState<LectureMarker[]>([]);

  const transcribeInfo = audioTranscribeInfo();

  const mrRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const audioElRef = useRef<HTMLAudioElement>(null);
  const abortingRef = useRef(false);

  // Mutable refs for 10s IndexedDB checkpoints without restarting intervals
  const startedAtRef = useRef<number>(Date.now());
  const mimeTypeRef = useRef<string>('audio/webm');
  const elapsedRef = useRef<number>(0);
  const titleRef = useRef<string>(title);
  const targetCourseIdRef = useRef<string>(targetCourseId);
  const markersRef = useRef<LectureMarker[]>(markers);
  const scriptNameRef = useRef<string>(scriptName);
  const transcriptRef = useRef<string>(transcript);

  useEffect(() => {
    elapsedRef.current = elapsedSec;
  }, [elapsedSec]);
  useEffect(() => {
    titleRef.current = title;
  }, [title]);
  useEffect(() => {
    targetCourseIdRef.current = targetCourseId;
  }, [targetCourseId]);
  useEffect(() => {
    markersRef.current = markers;
  }, [markers]);
  useEffect(() => {
    scriptNameRef.current = scriptName;
  }, [scriptName]);
  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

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

  // Available PDF/script files in the selected course for Live-Marker linking (`[[Skript.pdf#p12]]`)
  const scriptOptions = useMemo(() => {
    const cid = targetCourseId || courseId;
    if (!cid) return [] as string[];
    const seen = new Set<string>();
    const pdfs: string[] = [];
    const others: string[] = [];
    const pushName = (name: string) => {
      const clean = name.trim();
      if (!clean || seen.has(clean)) return;
      const low = clean.toLowerCase();
      if (low.endsWith('.pdf')) {
        seen.add(clean);
        pdfs.push(clean);
      } else if (/\.(pptx|odp|docx|odt|md|txt)$/i.test(low)) {
        seen.add(clean);
        others.push(clean);
      }
    };
    const crs = data.courses.find((c) => c.id === cid);
    for (const m of crs?.materials ?? []) pushName(m.name);
    for (const d of data.decks) {
      if (d.courseId !== cid) continue;
      for (const f of d.files ?? []) pushName(f.name);
    }
    return [...pdfs, ...others];
  }, [data.courses, data.decks, targetCourseId, courseId]);

  // Default script selection to the first PDF/script in the active course if available
  useEffect(() => {
    if (!scriptOptions.length) return;
    setScriptName((cur) => (cur && scriptOptions.includes(cur) ? cur : scriptOptions[0]));
  }, [scriptOptions]);

  // Check IndexedDB on modal open for an interrupted/crashed single recording draft
  useEffect(() => {
    let alive = true;
    void kvGet<LectureRecorderDraft>(LECTURE_DRAFT_KEY)
      .then((draft) => {
        if (!alive || !draft || !Array.isArray(draft.chunks) || draft.chunks.length === 0) return;
        const totalBytes = draft.chunks.reduce((sum, c) => sum + (c?.size ?? 0), 0);
        if (totalBytes > 0) setRecoverableDraft(draft);
      })
      .catch(() => {
        /* IndexedDB unavailable */
      });
    return () => {
      alive = false;
    };
  }, []);

  const persistDraftNow = async () => {
    if (!chunksRef.current.length) return;
    const draft: LectureRecorderDraft = {
      chunks: [...chunksRef.current],
      mimeType: mimeTypeRef.current || 'audio/webm',
      startedAt: startedAtRef.current,
      elapsedSec: elapsedRef.current,
      courseId: targetCourseIdRef.current,
      title: titleRef.current.trim() || defaultLectureTitle(),
      markers: markersRef.current,
      scriptName: scriptNameRef.current,
      transcript: transcriptRef.current,
      savedAt: Date.now(),
    };
    try {
      await kvSet(LECTURE_DRAFT_KEY, draft);
      setLastAutoSaveAt(draft.savedAt);
    } catch {
      /* ignore quota/storage errors so recording never interrupts */
    }
  };

  const clearDraft = () => {
    setRecoverableDraft(null);
    setLastAutoSaveAt(null);
    void kvDel(LECTURE_DRAFT_KEY).catch(() => {
      /* ignore */
    });
  };

  // 10-second crash-safe IndexedDB auto-save while recording ONE single lecture
  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      void persistDraftNow();
    }, AUTOSAVE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [recording]);

  // Warn before accidentally closing browser tab/window while recording
  useEffect(() => {
    if (!recording) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      void persistDraftNow();
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [recording]);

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

  const restoreDraft = () => {
    if (!recoverableDraft) return;
    const mime = recoverableDraft.mimeType || 'audio/webm';
    // Reconstruct ONE unified recording blob from all saved checkpoints
    const unifiedBlob = new Blob(recoverableDraft.chunks, { type: mime });
    if (unifiedBlob.size === 0) {
      clearDraft();
      return;
    }
    const ext = audioExtFor(mime);
    const restoredTitle = recoverableDraft.title || defaultLectureTitle();
    setTitle(restoredTitle);
    if (recoverableDraft.courseId && data.courses.some((c) => c.id === recoverableDraft.courseId)) {
      setTargetCourseId(recoverableDraft.courseId);
    }
    setElapsedSec(recoverableDraft.elapsedSec || 0);
    setMarkers(recoverableDraft.markers ?? []);
    if (recoverableDraft.scriptName) setScriptName(recoverableDraft.scriptName);
    if (recoverableDraft.transcript) setTranscript(recoverableDraft.transcript);
    setAudioBlob({ blob: unifiedBlob, name: `${restoredTitle}.${ext}` });
    setSavedMat(null);
    setNoteSaved(false);
    setRecoverableDraft(null);
    notify(`Abgebrochene Aufnahme (${formatTimer(recoverableDraft.elapsedSec)}) als eine Datei wiederhergestellt`);
  };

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
      abortingRef.current = false;
      startedAtRef.current = Date.now();
      mimeTypeRef.current = mr.mimeType || preferredMime || 'audio/webm';
      clearDraft();
      setSavedMat(null);
      setNoteSaved(false);
      setAudioBlob(null);
      setMarkers([]);

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (abortingRef.current) {
          chunksRef.current = [];
          clearDraft();
          return;
        }
        const mime = mr.mimeType || mimeTypeRef.current || 'audio/webm';
        // Always assemble ONE single cohesive recording blob
        const b = new Blob(chunksRef.current, { type: mime });
        if (b.size > 0) {
          const ext = audioExtFor(mime);
          setAudioBlob({ blob: b, name: `${titleRef.current.trim() || 'vorlesung-aufnahme'}.${ext}` });
          // Final safety checkpoint until user saves or discards
          void persistDraftNow();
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
      void persistDraftNow();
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

  const abortAndClose = () => {
    abortingRef.current = true;
    stopRec();
    clearDraft();
    setConfirmAbort(false);
    onClose();
  };

  const requestClose = () => {
    if (recording) {
      setConfirmAbort(true);
      return;
    }
    onClose();
  };

  const addLiveMarker = (kind: MarkerKind) => {
    const currentSec = recording
      ? elapsedSec
      : audioElRef.current && Number.isFinite(audioElRef.current.currentTime) && audioElRef.current.currentTime > 0
        ? Math.floor(audioElRef.current.currentTime)
        : elapsedSec;
    const cleanSlide = Math.max(1, Math.round(slideNo || 1));
    const scriptRef = scriptName.trim() ? `[[${scriptName.trim()}#p${cleanSlide}]]` : undefined;
    const extra = markerNote.trim();
    const baseLabel =
      kind === 'important' ? '⭐ Wichtig!' : kind === 'slide' ? `📄 Folie ${cleanSlide}` : '❓ Unklar';
    const label = extra ? `${baseLabel} – ${extra}` : baseLabel;

    const item: LectureMarker = {
      id: uid(),
      timeSec: currentSec,
      kind,
      label,
      ...(kind === 'slide' || scriptRef ? { slideNo: cleanSlide } : {}),
      ...(scriptRef ? { scriptRef } : {}),
    };

    setMarkers((prev) => {
      const next = [...prev, item];
      markersRef.current = next;
      return next;
    });

    const mdLine = `- **[${formatTimer(currentSec)}] ${baseLabel}**${scriptRef ? ` — ${scriptRef}` : ''}${extra ? ` — ${extra}` : ''}`;
    setTranscript((prev) => {
      const next = prev.trim() ? `${prev.trimEnd()}\n${mdLine}` : mdLine;
      transcriptRef.current = next;
      return next;
    });
    setNoteSaved(false);
    setMarkerNote('');
    if (kind === 'slide') {
      setSlideNo(cleanSlide + 1);
    }
    if (recording) {
      void persistDraftNow();
    }
  };

  const removeMarker = (id: string) => {
    setMarkers((prev) => {
      const next = prev.filter((m) => m.id !== id);
      markersRef.current = next;
      return next;
    });
  };

  const seekToMarker = (timeSec: number) => {
    if (!audioElRef.current) return;
    audioElRef.current.currentTime = timeSec;
    void audioElRef.current.play().catch(() => {
      /* autoplay blocked */
    });
  };

  const ensureAudioSaved = async (): Promise<CourseMaterial | null> => {
    if (!audioBlob || !targetCourseId) return savedMat;
    if (savedMat) {
      const nextText = transcript.trim();
      if (nextText !== savedMat.text) {
        const updated: CourseMaterial = { ...savedMat, text: nextText };
        addCourseMaterials(targetCourseId, [updated]);
        setSavedMat(updated);
        clearDraft();
        return updated;
      }
      clearDraft();
      return savedMat;
    }
    const saved = await saveCourseAudioRecording(targetCourseId, audioBlob.blob, {
      title: title.trim() || defaultLectureTitle(),
      originalName: audioBlob.name,
      transcript: transcript.trim(),
    });
    setSavedMat(saved);
    clearDraft();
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
      notify(`Transkript & Marker als Kurs-Notiz „${noteTitle}“ gespeichert`);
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

  const draftBytes = recoverableDraft ? recoverableDraft.chunks.reduce((s, c) => s + (c?.size ?? 0), 0) : 0;

  return (
    <>
      <Modal
        wide
        title="Vorlesung aufnehmen & speichern"
        onClose={requestClose}
        footer={
          <>
            <button type="button" className="btn ghost" onClick={requestClose}>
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
          Nimm deine gesamte Vorlesung als eine durchgehende Audio-Aufnahme auf – automatisch alle 10 Sekunden absturzsicher zwischengespeichert – und setze Live-Marker direkt mit Skript-Verknüpfung.
        </p>

        {recoverableDraft && !recording && (
          <div
            role="status"
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--r-md)',
              border: '1px solid var(--accent)',
              background: 'var(--surface-2)',
              marginBottom: 12,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div style={{ minWidth: 200 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>
                <IconShield size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                Abgebrochene Aufnahme gefunden: „{recoverableDraft.title}“
              </div>
              <small className="muted">
                {formatTimer(recoverableDraft.elapsedSec)} · {fileSize(draftBytes)}
                {recoverableDraft.markers.length > 0 ? ` · ${recoverableDraft.markers.length} Marker` : ''} · gesichert um {formatClock(recoverableDraft.savedAt)}
              </small>
            </div>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <button type="button" className="btn primary sm" onClick={restoreDraft}>
                <IconRefresh size={13} /> Abgebrochene Aufnahme wiederherstellen
              </button>
              <button type="button" className="btn ghost sm" onClick={clearDraft}>
                <IconTrash size={13} /> Verwerfen
              </button>
            </div>
          </div>
        )}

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
          <div style={{ minWidth: 190 }}>
            <label className="field-label" htmlFor="lecture-script">
              Skript für Folien-Links (optional)
            </label>
            {scriptOptions.length > 0 ? (
              <select
                id="lecture-script"
                className="input"
                value={scriptName}
                onChange={(e) => setScriptName(e.target.value)}
              >
                <option value="">Kein Skript verknüpft</option>
                {scriptOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="lecture-script"
                className="input"
                value={scriptName}
                onChange={(e) => setScriptName(e.target.value)}
                placeholder="z. B. Skript.pdf"
              />
            )}
          </div>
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
              <span className="pill small" title="Sichert die laufende Aufnahme automatisch alle 10 Sekunden lokal im Browser (IndexedDB)">
                <IconShield size={12} style={{ marginRight: 4, verticalAlign: '-2px' }} />
                {lastAutoSaveAt ? `Gesichert ${formatClock(lastAutoSaveAt)}` : 'Auto-Save alle 10 s aktiv'}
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
                clearDraft();
                setAudioBlob({ blob: f, name: f.name });
                setTitle((cur) => (cur.startsWith('Vorlesung ') ? f.name.replace(/\.[^.]+$/, '') : cur));
                setSavedMat(null);
                setErr('');
              }
            }}
          />
        </div>

        {/* Live-Marker → Script Links Bar */}
        {(recording || audioBlob) && (
          <div
            role="region"
            aria-label="Live-Marker und Skript-Verknüpfung"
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
            <div className="row-gap between" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
              <small className="muted">
                <b>Live-Marker</b>{' '}
                {scriptName.trim() ? (
                  <>
                    verknüpft mit <code>[[{scriptName.trim()}#p{Math.max(1, Math.round(slideNo || 1))}]]</code>
                  </>
                ) : (
                  'mit Zeitstempel in Notizen einfügen'
                )}
              </small>
              <div className="row-gap" style={{ alignItems: 'center', gap: 4 }}>
                <small className="muted">Folie #</small>
                <button
                  type="button"
                  className="btn ghost sm"
                  aria-label="Vorherige Folie"
                  onClick={() => setSlideNo((n) => Math.max(1, n - 1))}
                  style={{ padding: '2px 7px' }}
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  max={9999}
                  aria-label="Foliennummer"
                  className="input sm"
                  value={slideNo}
                  onChange={(e) => setSlideNo(Math.max(1, Number(e.target.value) || 1))}
                  style={{ width: 64, textAlign: 'center', padding: '3px 6px' }}
                />
                <button
                  type="button"
                  className="btn ghost sm"
                  aria-label="Nächste Folie"
                  onClick={() => setSlideNo((n) => n + 1)}
                  style={{ padding: '2px 7px' }}
                >
                  +
                </button>
              </div>
            </div>

            <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" className="btn outline sm" onClick={() => addLiveMarker('important')}>
                ⭐ Wichtig!
              </button>
              <button type="button" className="btn outline sm" onClick={() => addLiveMarker('slide')}>
                📄 Folie #{Math.max(1, Math.round(slideNo || 1))}
              </button>
              <button type="button" className="btn outline sm" onClick={() => addLiveMarker('unclear')}>
                ❓ Unklar
              </button>
              <input
                className="input sm grow"
                style={{ minWidth: 160 }}
                value={markerNote}
                onChange={(e) => setMarkerNote(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && markerNote.trim()) {
                    e.preventDefault();
                    addLiveMarker('important');
                  }
                }}
                placeholder="Kurzer Hinweis zum Marker (optional, Enter = ⭐)"
              />
            </div>

            {markers.length > 0 && (
              <div className="row-gap" style={{ flexWrap: 'wrap', gap: 6 }}>
                {markers.map((m) => (
                  <span
                    key={m.id}
                    className="pill small"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: audioUrl && !recording ? 'pointer' : 'default' }}
                    onClick={() => !recording && audioUrl && seekToMarker(m.timeSec)}
                    title={audioUrl && !recording ? `Zu ${formatTimer(m.timeSec)} springen` : undefined}
                  >
                    <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{formatTimer(m.timeSec)}</strong>
                    <span>{m.label}</span>
                    {m.scriptRef && <code style={{ fontSize: 11 }}>{m.scriptRef}</code>}
                    <button
                      type="button"
                      aria-label="Marker entfernen"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeMarker(m.id);
                      }}
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: 'inherit',
                        cursor: 'pointer',
                        padding: 0,
                        lineHeight: 1,
                        opacity: 0.7,
                      }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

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
                <b>Einzelne Aufnahme bereit:</b> {fileSize(audioBlob.blob.size)}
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
            <audio ref={audioElRef} controls src={audioUrl} style={{ width: '100%' }} />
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
          Notizen, Live-Marker &amp; optionales Transkript (freiwillig)
        </label>
        <textarea
          id="lecture-transcript"
          className="input"
          rows={5}
          placeholder="Optional: Schreibe während der Vorlesung Stichpunkte, nutze die Live-Marker oben (fügen [[Skript.pdf#pN]] automatisch ein) oder lass später transkribieren."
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

      {confirmAbort && (
        <ConfirmModal
          title="Aufnahme läuft noch"
          text={`Aufnahme läuft noch (${formatTimer(elapsedSec)}) — wirklich abbrechen? Wenn du stattdessen „Aufnahme beenden“ drückst, bleibt deine bisherige Aufnahme erhalten.`}
          confirm="Aufnahme abbrechen"
          onConfirm={abortAndClose}
          onClose={() => setConfirmAbort(false)}
        />
      )}
    </>
  );
}
