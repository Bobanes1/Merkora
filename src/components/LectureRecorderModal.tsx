import { useRef, useState } from 'react';
import { transcribeAudio } from '../lib/ai';
import { useVoiceInput } from '../lib/voiceInput';
import { CreateWithAI } from './CreateWithAI';
import { IconClose, IconMic, IconSparkle, IconStop, IconUpload } from './Icons';
import { Modal } from './Modal';

/**
 * Lecture audio capture & transcription modal:
 * 1. Live recording with MediaRecorder + free browser SpeechRecognition dictation
 * 2. Audio file upload (.mp3, .wav, .m4a, .webm, .ogg) with optional Whisper transcription
 * Hands the transcript directly into CreateWithAI to make cards & summaries.
 */
export function LectureRecorderModal({
  courseId,
  onClose,
}: {
  courseId?: string;
  onClose: () => void;
}) {
  const [transcript, setTranscript] = useState('');
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<{ blob: Blob; name: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [openAiCards, setOpenAiCards] = useState(false);

  const mrRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const voice = useVoiceInput({
    lang: 'de',
    continuous: true,
    onFinal: (txt) => setTranscript((prev) => (prev ? `${prev} ${txt}` : txt)),
  });

  const startRec = async () => {
    setErr('');
    try {
      if (navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mr = new MediaRecorder(stream);
        chunksRef.current = [];
        mr.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        mr.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          const b = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
          if (b.size > 0) setAudioBlob({ blob: b, name: 'vorlesung-aufnahme.webm' });
        };
        mrRef.current = mr;
        mr.start();
      }
      if (voice.supported && !voice.listening) voice.start();
      setRecording(true);
    } catch (e) {
      setErr(`Mikrofon konnte nicht gestartet werden: ${(e as Error).message}`);
    }
  };

  const stopRec = () => {
    mrRef.current?.stop();
    mrRef.current = null;
    if (voice.listening) voice.stop();
    setRecording(false);
  };

  const runWhisper = async () => {
    if (!audioBlob) return;
    setBusy(true);
    setErr('');
    try {
      const txt = await transcribeAudio(audioBlob.blob, audioBlob.name);
      if (txt) setTranscript((prev) => (prev ? `${prev}\n\n${txt}` : txt));
      else setErr('Es wurde kein Text in der Audiodatei erkannt.');
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (openAiCards) {
    return <CreateWithAI courseId={courseId} initialNotes={transcript} initialTitle="Vorlesungs-Mitschrift" onClose={onClose} />;
  }

  return (
    <Modal
      wide
      title="Vorlesung aufnehmen / Audio-Mitschnitt"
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
          <button type="button" className="btn primary" disabled={!transcript.trim()} onClick={() => setOpenAiCards(true)}>
            <IconSparkle size={14} /> Daraus Karten &amp; Zusammenfassung erstellen
          </button>
        </>
      }
    >
      <p className="muted small">
        Nimm eine Vorlesung live auf (Browser-Diktat wandelt kostenlos live in Text um) oder lade eine Audiodatei für Whisper hoch.
      </p>

      <div className="row-gap" style={{ flexWrap: 'wrap', marginBottom: 10 }}>
        {!recording ? (
          <button type="button" className="btn primary sm" onClick={() => void startRec()}>
            <IconMic size={14} /> Live-Mitschnitt starten
          </button>
        ) : (
          <button type="button" className="btn outline sm" onClick={stopRec}>
            <IconStop size={14} /> Aufnahme beenden {voice.listening ? '(Live-Transkription läuft)' : ''}
          </button>
        )}
        <button type="button" className="btn outline sm" onClick={() => fileRef.current?.click()}>
          <IconUpload size={14} /> Audiodatei laden (.mp3 / .m4a / .wav)
        </button>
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
              setErr('');
            }
          }}
        />
        {audioBlob && (
          <button type="button" className="btn soft sm" disabled={busy} onClick={() => void runWhisper()}>
            <IconSparkle size={14} /> {busy ? 'Transkribiert …' : `„${audioBlob.name}“ per Whisper transkribieren`}
          </button>
        )}
      </div>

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
        Transkript / Mitschrift (frei bearbeitbar)
      </label>
      <textarea
        id="lecture-transcript"
        className="input"
        rows={9}
        placeholder="Hier erscheint dein Live-Transkript oder der Whisper-Text – du kannst jederzeit Notizen ergänzen oder korrigieren …"
        value={transcript}
        onChange={(e) => setTranscript(e.target.value)}
      />
    </Modal>
  );
}
