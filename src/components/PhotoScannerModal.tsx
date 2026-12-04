import { useEffect, useMemo, useRef, useState } from 'react';
import { hasKey } from '../lib/ai';
import { clampCropRect, processScannedImage, type CropRect, type ScanFilter } from '../lib/imageScan';
import { ocrImageBlob, type OcrLang } from '../lib/ocr';
import { useInstalledPacks } from '../lib/packHooks';
import { addCourse, addCourseNote, addDeck, addWorkspace, useData } from '../lib/store';
import { notify } from '../lib/undo';
import { CreateWithAI } from './CreateWithAI';
import { IconImage, IconNote, IconSparkle, IconUpload } from './Icons';
import { Modal } from './Modal';
import { OcclusionEditor } from './OcclusionEditor';
import { storeImage } from './RichField';

const FILTERS: { id: ScanFilter; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'enhance', label: 'Klar & Kontrast' },
  { id: 'bw', label: 'Dokument S/W' },
];

/**
 * Photo & Whiteboard Scanner:
 * upload, camera capture (`capture="environment"`), or Ctrl+V paste -> crop, rotate 90°, contrast/B&W filter ->
 * Image Occlusion cards OR Offline-OCR into a Course Note / AI Flashcards.
 */
export function PhotoScannerModal({
  onClose,
  courseId: presetCourseId,
}: {
  onClose: () => void;
  courseId?: string;
}) {
  const data = useData();
  const fileRef = useRef<HTMLInputElement>(null);
  const [srcBlob, setSrcBlob] = useState<Blob | null>(null);
  const [srcName, setSrcName] = useState('tafelbild.jpg');
  const [rotateDeg, setRotateDeg] = useState<0 | 90 | 180 | 270>(0);
  const [filter, setFilter] = useState<ScanFilter>('enhance');
  const [left, setLeft] = useState(0);
  const [top, setTop] = useState(0);
  const [right, setRight] = useState(100);
  const [bottom, setBottom] = useState(100);
  const [previewUrl, setPreviewUrl] = useState('');
  const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [ocrText, setOcrText] = useState('');
  const [ocrLang, setOcrLang] = useState<OcrLang>('deu+eng');
  const [ocrConf, setOcrConf] = useState<number | null>(null);
  const installedPacks = useInstalledPacks();
  const hasOcrSuite = installedPacks.includes('pack-ocr-turbo');
  const [title, setTitle] = useState('Tafel-Scan');
  const [courseId, setCourseId] = useState(presetCourseId ?? data.courses[0]?.id ?? '');
  const [occlusionOpen, setOcclusionOpen] = useState<{ deckId: string; img: { id: string; url: string } } | null>(null);
  const [aiOpen, setAiOpen] = useState(false);

  const crop: CropRect = useMemo(
    () =>
      clampCropRect({
        x: left / 100,
        y: top / 100,
        w: Math.max(10, right - left) / 100,
        h: Math.max(10, bottom - top) / 100,
      }),
    [left, top, right, bottom],
  );

  // Clipboard Ctrl+V support
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const f = Array.from(e.clipboardData?.files ?? []).find((x) => x.type.startsWith('image/'));
      if (f) {
        e.preventDefault();
        setSrcBlob(f);
        setSrcName(f.name || 'zwischenablage.png');
        setOcrText('');
        setErr('');
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  // Re-render live processed preview whenever crop/rotate/filter changes
  useEffect(() => {
    if (!srcBlob) {
      setProcessedBlob(null);
      setPreviewUrl('');
      return;
    }
    let alive = true;
    let url = '';
    void processScannedImage(srcBlob, { crop, rotateDeg, filter })
      .then((b) => {
        if (!alive) return;
        setProcessedBlob(b);
        url = URL.createObjectURL(b);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      })
      .catch((e) => alive && setErr((e as Error).message));
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [srcBlob, crop, rotateDeg, filter]);

  const ensureCourse = () => {
    if (courseId && data.courses.some((c) => c.id === courseId)) return courseId;
    const ws = data.workspaces[0] ?? addWorkspace('Studium');
    return addCourse(ws.id, 'Allgemein').id;
  };

  const runOcr = async () => {
    const target = processedBlob ?? srcBlob;
    if (!target) return;
    setBusy('Texterkennung läuft …');
    setErr('');
    setOcrConf(null);
    try {
      const res = await ocrImageBlob(target, { lang: hasOcrSuite ? ocrLang : 'deu+eng', onProgress: (s) => setBusy(s) });
      if (!res.text.trim()) throw new Error('Kein Text im Scan erkannt. Versuche „Dokument S/W“ oder einen engeren Zuschnitt.');
      setOcrText(res.text.trim());
      setOcrConf(Math.round(res.confidence));
    } catch (e) {
      setErr((e as Error).message || 'OCR fehlgeschlagen.');
    } finally {
      setBusy('');
    }
  };

  const openOcclusion = async () => {
    const target = processedBlob ?? srcBlob;
    if (!target) return;
    setBusy('Bild wird vorbereitet …');
    setErr('');
    try {
      const cid = ensureCourse();
      const existingDeck = data.decks.find((d) => d.courseId === cid && !d.archived);
      const deck = existingDeck ?? addDeck(cid, title.trim() || 'Tafel-Scans');
      const file = new File([target], srcName.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
      const stored = await storeImage(file);
      setOcclusionOpen({ deckId: deck.id, img: stored });
    } catch (e) {
      setErr((e as Error).message || 'Bild konnte nicht gespeichert werden.');
    } finally {
      setBusy('');
    }
  };

  const saveAsNote = () => {
    if (!ocrText.trim()) return;
    const cid = ensureCourse();
    addCourseNote(cid, {
      title: title.trim() || 'Tafel-Scan',
      mode: 'markdown',
      body: ocrText.trim(),
    });
    notify(`Als Fach-Notiz „${title.trim() || 'Tafel-Scan'}“ gespeichert`);
    onClose();
  };

  const occlusionDeck = occlusionOpen ? data.decks.find((d) => d.id === occlusionOpen.deckId) : undefined;
  if (occlusionOpen && occlusionDeck) {
    return (
      <Modal wide title="Bereiche auf dem Scan abdecken" onClose={onClose}>
        <OcclusionEditor
          deck={occlusionDeck}
          initialImage={occlusionOpen.img}
          onClose={() => {
            setOcclusionOpen(null);
            onClose();
          }}
        />
      </Modal>
    );
  }

  return (
    <Modal title="Foto- & Tafel-Scanner" wide onClose={onClose}>
      <div
        className="scan-drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = Array.from(e.dataTransfer.files).find((x) => x.type.startsWith('image/'));
          if (f) {
            setSrcBlob(f);
            setSrcName(f.name);
            setOcrText('');
            setErr('');
          }
        }}
      >
        <div>
          <b>Buchseite oder Tafelbild laden (oder mit Strg+V einfügen)</b>
          <small className="muted" style={{ display: 'block' }}>
            Zuschneiden, drehen &amp; Kontrast optimieren → direkt als Bild-Abdeck-Karte oder per Offline-OCR in Text umwandeln.
          </small>
        </div>
        <button type="button" className="btn outline sm" onClick={() => fileRef.current?.click()}>
          <IconUpload size={14} /> Foto wählen / aufnehmen
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) {
              setSrcBlob(f);
              setSrcName(f.name);
              setOcrText('');
              setErr('');
            }
          }}
        />
      </div>

      {err && (
        <div className="form-error" role="alert" style={{ marginTop: 8 }}>
          {err}
        </div>
      )}

      {srcBlob && (
        <div className="scan-work">
          <div className="scan-preview-pane">
            {previewUrl ? <img src={previewUrl} alt="Scan-Vorschau" className="scan-img" /> : <div className="muted small">Bereite Vorschau vor …</div>}
          </div>
          <div className="scan-controls">
            <label className="field-label">Titel &amp; Ziel-Fach</label>
            <input className="input sm" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="z. B. Tafelbild Vorlesung 4" />
            {data.courses.length > 0 && (
              <select className="input sm" aria-label="Ziel-Fach" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                {data.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}

            <label className="field-label" style={{ marginTop: 6 }}>Filter &amp; Drehen</label>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              {FILTERS.map((f) => (
                <button key={f.id} type="button" className={`chip sm${filter === f.id ? ' on' : ''}`} onClick={() => setFilter(f.id)}>
                  {f.label}
                </button>
              ))}
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => setRotateDeg((d) => (((d + 90) % 360) as 0 | 90 | 180 | 270))}
              >
                ↻ 90° ({rotateDeg}°)
              </button>
            </div>

            <label className="field-label" style={{ marginTop: 6 }}>Zuschnitt ({left}%–{right}% × {top}%–{bottom}%)</label>
            <div className="scan-crop-sliders">
              <label className="small muted">Links <input type="range" min={0} max={80} value={left} onChange={(e) => setLeft(Math.min(Number(e.target.value), right - 10))} /></label>
              <label className="small muted">Rechts <input type="range" min={20} max={100} value={right} onChange={(e) => setRight(Math.max(Number(e.target.value), left + 10))} /></label>
              <label className="small muted">Oben <input type="range" min={0} max={80} value={top} onChange={(e) => setTop(Math.min(Number(e.target.value), bottom - 10))} /></label>
              <label className="small muted">Unten <input type="range" min={20} max={100} value={bottom} onChange={(e) => setBottom(Math.max(Number(e.target.value), top + 10))} /></label>
            </div>

            {hasOcrSuite && (
              <>
                <label className="field-label" style={{ marginTop: 6 }}>OCR-Sprache (Scanner-Suite)</label>
                <div className="chips">
                  {(
                    [
                      ['deu+eng', 'DE + EN'],
                      ['deu', 'Nur Deutsch'],
                      ['eng', 'Nur Englisch'],
                    ] as [OcrLang, string][]
                  ).map(([l, label]) => (
                    <button key={l} type="button" className={`chip sm${ocrLang === l ? ' on' : ''}`} onClick={() => setOcrLang(l)}>
                      {label}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className="row-gap" style={{ marginTop: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn primary sm" disabled={!!busy} onClick={() => void openOcclusion()}>
                <IconImage size={14} /> Bild-Abdeck-Karten
              </button>
              <button type="button" className="btn outline sm" disabled={!!busy} onClick={() => void runOcr()}>
                {busy || 'Text erkennen (Offline-OCR)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {ocrText && (
        <div style={{ marginTop: 12 }}>
          <div className="row-gap between">
            <label className="field-label">Erkannter Text</label>
            {hasOcrSuite && ocrConf !== null && ocrConf > 0 && (
              <span className="pill small">Qualität: {ocrConf} %</span>
            )}
          </div>
          <textarea className="input" rows={5} value={ocrText} onChange={(e) => setOcrText(e.target.value)} />
          <div className="row-gap" style={{ marginTop: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn primary sm" onClick={saveAsNote}>
              <IconNote size={14} /> Als Fach-Notiz speichern
            </button>
            {hasKey('gen') && (
              <button type="button" className="btn outline sm" onClick={() => setAiOpen(true)}>
                <IconSparkle size={14} /> Mit KI → Karteikarten
              </button>
            )}
          </div>
        </div>
      )}

      {aiOpen && (
        <CreateWithAI
          courseId={courseId || undefined}
          initialTitle={title}
          initialNotes={ocrText}
          onClose={() => {
            setAiOpen(false);
            onClose();
          }}
        />
      )}
    </Modal>
  );
}
