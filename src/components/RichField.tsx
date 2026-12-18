import { useEffect, useRef, useState } from 'react';
import { sanitize } from '../lib/content';
import { mediaPutMany } from '../lib/db';
import { nextClozeIndex } from '../lib/deckTools';
import { uid } from '../lib/util';
import { CardContent, hydrateMedia } from './CardContent';
import { DrawPad } from './DrawPad';
import { FormulaEditorModal } from './FormulaEditorModal';
import { IconMic, IconStop } from './Icons';

const MAX_SIDE = 1600;

/** Shrinks big photos so they don't fill up the browser storage. */
async function shrink(file: File): Promise<Blob> {
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type) || file.size < 400_000) return file;
  try {
    const bmp = await createImageBitmap(file);
    try {
      const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
      return out && out.size < file.size ? out : file;
    } finally {
      bmp.close();
    }
  } catch {
    return file;
  }
}

export async function storeImage(file: File): Promise<{ id: string; url: string }> {
  const blob = await shrink(file);
  const id = uid();
  await mediaPutMany([{ id, rec: { blob, name: file.name || 'bild', type: blob.type || file.type } }]);
  return { id, url: URL.createObjectURL(blob) };
}

/** Reads the editor's HTML back, without the temporary blob: addresses. */
export function serialize(el: HTMLElement): string {
  const copy = el.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[data-media]').forEach((m) => m.removeAttribute('src'));
  return sanitize(copy.innerHTML)
    .replace(/(<br\s*\/?>\s*)+$/i, '')
    .trim();
}

/** Text field for one card side that also accepts pictures (button, paste or drag & drop) – like the Anki editor. */
export function RichField({
  id,
  label,
  initialHtml,
  onChange,
  autoFocus,
  minHeight = 84,
  allowCloze,
}: {
  id: string;
  label: string;
  initialHtml: string;
  onChange: (html: string, isEmpty: boolean) => void;
  autoFocus?: boolean;
  minHeight?: number;
  allowCloze?: boolean;
  /** Text to suggest as the topic of an AI graphic (e.g. the card's question). */
  /** Unused since the AI graphic button was removed; kept so callers need no change. */
  contextText?: () => string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const blobUrlsRef = useRef<Set<string>>(new Set());
  const mountedRef = useRef(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState<'draw' | 'formula' | null>(null);
  const [preview, setPreview] = useState(false);
  const [previewHtml, setPreviewHtml] = useState(initialHtml);
  const [recording, setRecording] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const recRef = useRef<{ recorder: MediaRecorder; stream: MediaStream; timer: number } | null>(null);
  const canRecord =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  useEffect(() => {
    mountedRef.current = true;
    const el = ref.current!;
    el.innerHTML = sanitize(initialHtml);
    void hydrateMedia(el);
    if (autoFocus) el.focus();
    return () => {
      mountedRef.current = false;
      if (recRef.current) {
        window.clearInterval(recRef.current.timer);
        try {
          if (recRef.current.recorder.state !== 'inactive') recRef.current.recorder.stop();
        } catch {
          // ignore
        }
        recRef.current.stream.getTracks().forEach((t) => t.stop());
        recRef.current = null;
      }
      for (const u of blobUrlsRef.current) URL.revokeObjectURL(u);
      blobUrlsRef.current.clear();
    };
    // initialHtml is only the starting value
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emit = () => {
    const el = ref.current!;
    const html = serialize(el);
    setPreviewHtml(html);
    const empty = !el.textContent?.trim() && !el.querySelector('img,audio');
    onChange(html, empty);
  };

  const insertImages = async (files: File[]) => {
    const imgs = files.filter((f) => f.type.startsWith('image/'));
    if (!imgs.length) return;
    setBusy(true);
    setError('');
    try {
      const el = ref.current!;
      el.focus();
      for (const f of imgs) {
        const { id: mid, url } = await storeImage(f);
        if (!mountedRef.current || !ref.current) {
          URL.revokeObjectURL(url);
          continue;
        }
        blobUrlsRef.current.add(url);
        const img = document.createElement('img');
        img.setAttribute('data-media', mid);
        img.alt = '';
        img.src = url;
        const sel = window.getSelection();
        if (sel && sel.rangeCount && el.contains(sel.anchorNode)) {
          const r = sel.getRangeAt(0);
          r.deleteContents();
          r.insertNode(img);
          r.setStartAfter(img);
          r.collapse(true);
          sel.removeAllRanges();
          sel.addRange(r);
        } else el.appendChild(img);
      }
      if (mountedRef.current && ref.current) {
        // Revoke any previously tracked blob URLs that were replaced or removed from the editor DOM
        const liveSrcs = new Set(Array.from(el.querySelectorAll('img')).map((im) => im.src));
        for (const u of Array.from(blobUrlsRef.current)) {
          if (!liveSrcs.has(u)) {
            URL.revokeObjectURL(u);
            blobUrlsRef.current.delete(u);
          }
        }
        emit();
      }
    } catch (e) {
      setError(`Bild konnte nicht gespeichert werden (${(e as Error).message}).`);
    } finally {
      setBusy(false);
    }
  };

  const insertAudioBlob = async (blob: Blob) => {
    setBusy(true);
    setError('');
    try {
      const mid = uid();
      const mime = blob.type || 'audio/webm';
      await mediaPutMany([{ id: mid, rec: { blob, name: `aufnahme-${mid.slice(0, 6)}.webm`, type: mime } }]);
      if (!mountedRef.current || !ref.current) return;
      const url = URL.createObjectURL(blob);
      blobUrlsRef.current.add(url);
      const el = ref.current;
      el.focus();
      const audio = document.createElement('audio');
      audio.setAttribute('controls', '');
      audio.setAttribute('data-media', mid);
      audio.src = url;
      const sel = window.getSelection();
      if (sel && sel.rangeCount && el.contains(sel.anchorNode)) {
        const r = sel.getRangeAt(0);
        r.deleteContents();
        r.insertNode(audio);
        r.setStartAfter(audio);
        r.collapse(true);
        sel.removeAllRanges();
        sel.addRange(r);
      } else {
        el.appendChild(audio);
      }
      emit();
    } catch (e) {
      setError(`Audio konnte nicht gespeichert werden (${(e as Error).message}).`);
    } finally {
      setBusy(false);
    }
  };

  const stopRecording = () => {
    const cur = recRef.current;
    if (!cur) return;
    window.clearInterval(cur.timer);
    if (cur.recorder.state !== 'inactive') {
      try {
        cur.recorder.stop();
      } catch {
        // ignore
      }
    }
    cur.stream.getTracks().forEach((t) => t.stop());
    recRef.current = null;
    setRecording(false);
    setRecSec(0);
  };

  const toggleRecording = async () => {
    if (recording) {
      stopRecording();
      return;
    }
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size > 0 && mountedRef.current) {
          void insertAudioBlob(blob);
        }
      };
      recorder.start();
      setRecording(true);
      setRecSec(0);
      const started = Date.now();
      const timer = window.setInterval(() => {
        const secs = Math.floor((Date.now() - started) / 1000);
        setRecSec(secs);
        if (secs >= 60) stopRecording();
      }, 400);
      recRef.current = { recorder, stream, timer };
    } catch {
      setError('Mikrofon-Zugriff wurde nicht erlaubt oder kein Mikrofon gefunden.');
      setRecording(false);
    }
  };

  const cmd = (c: string) => {
    ref.current?.focus();
    document.execCommand(c);
    emit();
  };

  const wrapCloze = () => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    const idx = nextClozeIndex(el.textContent ?? '');
    const sel = window.getSelection();
    const selected = sel && sel.rangeCount && el.contains(sel.anchorNode) ? sel.toString() : '';
    const wrapped = `{{c${idx}::${selected.trim() || 'Lücke'}}}`;
    document.execCommand('insertText', false, wrapped);
    emit();
  };

  return (
    <div className="rich-field">
      <div className="rich-head">
        <label className="field-label" htmlFor={id} onClick={() => ref.current?.focus()}>
          {label}
        </label>
        <div className="rich-tools">
          <button type="button" className="tool-btn" title="Fett" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd('bold')}>
            <b>F</b>
          </button>
          <button type="button" className="tool-btn" title="Kursiv" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd('italic')}>
            <i>K</i>
          </button>
          <button type="button" className="tool-btn" title="Liste" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd('insertUnorderedList')}>
            •≡
          </button>
          {allowCloze && (
            <button
              type="button"
              className="tool-btn img"
              title="Auswahl als Lückentext markieren (Strg+Shift+C)"
              onMouseDown={(e) => e.preventDefault()}
              onClick={wrapCloze}
            >
              [...] Lücke
            </button>
          )}
          <button type="button" className="tool-btn img" onMouseDown={(e) => e.preventDefault()} onClick={() => fileRef.current?.click()} disabled={busy}>
            {busy ? 'Lädt …' : '+ Bild'}
          </button>
          <button type="button" className="tool-btn img" onMouseDown={(e) => e.preventDefault()} onClick={() => setDialog('draw')} disabled={busy}>
            ✎ Zeichnen
          </button>
          <button type="button" className="tool-btn img" title="Visueller Mathe- & Chemie-Formeleditor" onMouseDown={(e) => e.preventDefault()} onClick={() => setDialog('formula')} disabled={busy}>
            ∑ Formel
          </button>
          {canRecord && (
            <button
              type="button"
              className={`tool-btn img${recording ? ' on' : ''}`}
              aria-pressed={recording}
              title={recording ? 'Aufnahme beenden und einfügen' : 'Kurze Sprachaufnahme einsprechen'}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => void toggleRecording()}
              disabled={busy}
            >
              {recording ? (
                <>
                  <IconStop size={12} /> {recSec}s
                </>
              ) : (
                <>
                  <IconMic size={12} /> Audio
                </>
              )}
            </button>
          )}
          <button
            type="button"
            className={`tool-btn img${preview ? ' on' : ''}`}
            aria-pressed={preview}
            title="Live-Vorschau wie beim Lernen anzeigen"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (!preview && ref.current) setPreviewHtml(serialize(ref.current));
              setPreview((p) => !p);
            }}
          >
            {preview ? 'Bearbeiten' : 'Vorschau'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              void insertImages(Array.from(e.target.files ?? []));
              e.target.value = '';
            }}
          />
        </div>
      </div>
      <div
        id={id}
        ref={ref}
        className="input rich-input"
        style={{ minHeight, display: preview ? 'none' : undefined }}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        onInput={emit}
        onKeyDown={(e) => {
          if (allowCloze && (e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'c' || e.key === 'C')) {
            e.preventDefault();
            wrapCloze();
          }
        }}
        onPaste={(e) => {
          const files = Array.from(e.clipboardData.files);
          if (files.some((f) => f.type.startsWith('image/'))) {
            e.preventDefault();
            void insertImages(files);
            return;
          }
          // Paste plain text to avoid foreign styles.
          const t = e.clipboardData.getData('text/plain');
          if (t) {
            e.preventDefault();
            document.execCommand('insertText', false, t);
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          const files = Array.from(e.dataTransfer.files);
          if (files.length) {
            e.preventDefault();
            void insertImages(files);
          }
        }}
      />
      {preview && (
        <div className="rich-preview" style={{ minHeight }}>
          {previewHtml.trim() ? <CardContent text={previewHtml} html /> : <span className="muted small">Noch kein Inhalt für die Vorschau.</span>}
        </div>
      )}
      <small className="muted rich-hint">Bilder einfügen: „+ Bild“, Strg+V oder hineinziehen – oder mit „Zeichnen“ &amp; „∑ Formel“ ergänzen.</small>
      {error && <div className="form-error">{error}</div>}
      {dialog === 'draw' && (
        <DrawPad
          onClose={() => setDialog(null)}
          onSave={(b) => {
            setDialog(null);
            void insertImages([new File([b], 'zeichnung.png', { type: 'image/png' })]);
          }}
        />
      )}
      {dialog === 'formula' && (
        <FormulaEditorModal
          onClose={() => setDialog(null)}
          onInsert={(latex) => {
            const el = ref.current;
            if (!el) return;
            el.focus();
            if (!document.execCommand?.('insertText', false, latex)) {
              el.appendChild(document.createTextNode(latex));
            }
            emit();
          }}
        />
      )}
    </div>
  );
}
