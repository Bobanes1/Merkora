import { useEffect, useMemo, useRef, useState } from 'react';
import { hasKey } from '../lib/ai';
import { mediaPutMany } from '../lib/db';
import { clampCropRect, processScannedImage, type CropRect, type ScanFilter } from '../lib/imageScan';
import { ocrImageBlob, ocrImageBoxes, ocrImageWithBoxes, type OcrLang } from '../lib/ocr';
import { useInstalledPacks } from '../lib/packHooks';
import { buildSearchableScanPdf, type SearchableScanPage } from '../lib/pdfExport';
import { pagesToIndexedText } from '../lib/pdfText';
import { addCourse, addCourseMaterials, addCourseNote, addDeck, addWorkspace, useData } from '../lib/store';
import { notify } from '../lib/undo';
import { download, uid } from '../lib/util';
import { CreateWithAI } from './CreateWithAI';
import { IconDoc, IconDownload, IconImage, IconNote, IconSparkle, IconTrash, IconUpload } from './Icons';
import { Modal } from './Modal';
import { OcclusionEditor, type OcclusionRect } from './OcclusionEditor';
import { storeImage } from './RichField';

const FILTERS: { id: ScanFilter; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'enhance', label: 'Klar & Kontrast' },
  { id: 'bw', label: 'Dokument S/W' },
];

type ScanPage = {
  id: string;
  srcBlob: Blob;
  name: string;
  rotateDeg: 0 | 90 | 180 | 270;
  deskewDeg: number;
  filter: ScanFilter;
  left: number;
  top: number;
  right: number;
  bottom: number;
  thumbUrl: string;
};

/** Applies fine deskew rotation (-8..+8 deg) on a JPEG blob if needed, returning a white-backed JPEG blob. */
async function applyFineDeskew(blob: Blob, deg: number): Promise<Blob> {
  if (Math.abs(deg) < 0.1) return blob;
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Bild konnte nicht begradigt werden.'));
      el.src = url;
    });
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.drawImage(img, -w / 2, -h / 2);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Begradigung fehlgeschlagen.'))), 'image/jpeg', 0.92),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Estimates small page tilt in [-6°, +6°] (0.5° steps) by maximizing horizontal ink-row projection variance
 * on a lightweight downscaled canvas — straightens crooked desk/textbook photos locally in <35 ms.
 */
async function estimateSkewAngle(blob: Blob): Promise<number> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Bild konnte nicht analysiert werden.'));
      el.src = url;
    });
    const maxDim = Math.max(img.naturalWidth || 1, img.naturalHeight || 1);
    const scale = Math.min(1, 240 / maxDim);
    const w = Math.max(24, Math.round((img.naturalWidth || 240) * scale));
    const h = Math.max(24, Math.round((img.naturalHeight || 240) * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);
    // Collect dark ink pixels (ignore margins)
    const ptsX: number[] = [];
    const ptsY: number[] = [];
    const cx = w / 2;
    const cy = h / 2;
    for (let y = Math.floor(h * 0.08); y < Math.floor(h * 0.92); y += 2) {
      for (let x = Math.floor(w * 0.08); x < Math.floor(w * 0.92); x += 2) {
        const idx = (y * w + x) * 4;
        const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        if (lum < 150) {
          ptsX.push(x - cx);
          ptsY.push(y - cy);
        }
      }
    }
    if (ptsX.length < 40) return 0;

    let bestDeg = 0;
    let bestScore = -1;
    const bins = new Int32Array(h + 4);
    for (let deg = -6; deg <= 6; deg += 0.5) {
      bins.fill(0);
      const rad = (deg * Math.PI) / 180;
      const sin = Math.sin(rad);
      const cos = Math.cos(rad);
      for (let i = 0; i < ptsX.length; i++) {
        const ry = Math.round(ptsX[i] * sin + ptsY[i] * cos + cy);
        if (ry >= 0 && ry < h) bins[ry]++;
      }
      let score = 0;
      for (let r = 0; r < h; r++) score += bins[r] * bins[r];
      if (score > bestScore) {
        bestScore = score;
        bestDeg = deg;
      }
    }
    return bestDeg;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function blobImageDimensions(blob: Blob): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Bildgröße konnte nicht gelesen werden.'));
      el.src = url;
    });
    return { width: img.naturalWidth || img.width || 1200, height: img.naturalHeight || img.height || 1600 };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function renderPageBlob(page: ScanPage): Promise<Blob> {
  const crop: CropRect = clampCropRect({
    x: page.left / 100,
    y: page.top / 100,
    w: Math.max(10, page.right - page.left) / 100,
    h: Math.max(10, page.bottom - page.top) / 100,
  });
  const base = await processScannedImage(page.srcBlob, {
    crop,
    rotateDeg: page.rotateDeg,
    filter: page.filter,
  });
  return applyFineDeskew(base, page.deskewDeg);
}

/**
 * Multi-Page Photo & Whiteboard CamScanner:
 * - Separate Camera (`capture="environment"`) & Gallery/Files (multi-select, no mobile lock) + Drag & Drop + Ctrl+V
 * - Multi-page queue (reorder, rotate 90°, auto-deskew + contrast preset, debounced crop/filter preview, delete)
 * - 1-Click Searchable PDF export (image + invisible selectable OCR text layer) directly to Course Materialbox or download
 * - 1-Click Auto-Occlusion (auto-detects labels on anatomy/maps/diagrams via Offline-OCR -> OcclusionEditor)
 */
export function PhotoScannerModal({
  onClose,
  courseId: presetCourseId,
}: {
  onClose: () => void;
  courseId?: string;
}) {
  const data = useData();
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [pages, setPages] = useState<ScanPage[]>([]);
  const [activeId, setActiveId] = useState<string>('');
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
  const [occlusionOpen, setOcclusionOpen] = useState<{
    deckId: string;
    img: { id: string; url: string };
    initialRects?: OcclusionRect[];
  } | null>(null);
  const [aiOpen, setAiOpen] = useState(false);

  const pagesRef = useRef<ScanPage[]>(pages);
  pagesRef.current = pages;

  // Clean up all thumbnail object URLs on unmount
  useEffect(() => {
    return () => {
      for (const p of pagesRef.current) {
        if (p.thumbUrl) URL.revokeObjectURL(p.thumbUrl);
      }
    };
  }, []);

  const activePage = useMemo(() => pages.find((p) => p.id === activeId) ?? pages[0] ?? null, [pages, activeId]);
  const effectiveLang: OcrLang = hasOcrSuite ? ocrLang : 'deu+eng';

  const addImageFiles = (files: File[]) => {
    const imgs = files.filter((f) => f.type.startsWith('image/') || /\.(png|jpe?g|webp|bmp)$/i.test(f.name));
    if (!imgs.length) return;
    const added: ScanPage[] = imgs.map((f) => ({
      id: uid(),
      srcBlob: f,
      name: f.name || 'scan.jpg',
      rotateDeg: 0,
      deskewDeg: 0,
      filter: 'enhance',
      left: 0,
      top: 0,
      right: 100,
      bottom: 100,
      thumbUrl: URL.createObjectURL(f),
    }));
    setPages((prev) => [...prev, ...added]);
    setActiveId(added[added.length - 1].id);
    setErr('');
  };

  const updateActivePage = (patch: Partial<Omit<ScanPage, 'id' | 'srcBlob' | 'thumbUrl'>>) => {
    if (!activePage) return;
    setPages((prev) => prev.map((p) => (p.id === activePage.id ? { ...p, ...patch } : p)));
  };

  const movePage = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= pages.length) return;
    setPages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const deletePage = (id: string) => {
    setPages((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      const target = prev[idx];
      if (target?.thumbUrl) URL.revokeObjectURL(target.thumbUrl);
      const next = prev.filter((p) => p.id !== id);
      if (activeId === id) {
        const fallback = next[Math.min(idx, next.length - 1)];
        setActiveId(fallback?.id ?? '');
      }
      return next;
    });
  };

  // Clipboard Ctrl+V support (appends pasted image to multi-page queue)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const imgs = Array.from(e.clipboardData?.files ?? []).filter((x) => x.type.startsWith('image/'));
      if (imgs.length) {
        e.preventDefault();
        addImageFiles(imgs);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  // Debounced preview rendering (180ms) so crop/tilt sliders feel silky smooth
  const activeKey = activePage
    ? `${activePage.id}|${activePage.rotateDeg}|${activePage.deskewDeg}|${activePage.filter}|${activePage.left}|${activePage.top}|${activePage.right}|${activePage.bottom}`
    : '';

  useEffect(() => {
    if (!activePage) {
      setProcessedBlob(null);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return '';
      });
      return;
    }
    let alive = true;
    const pageSnapshot = activePage;
    const timer = window.setTimeout(() => {
      void renderPageBlob(pageSnapshot)
        .then((b) => {
          if (!alive) return;
          setProcessedBlob(b);
          const nextUrl = URL.createObjectURL(b);
          setPreviewUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return nextUrl;
          });
        })
        .catch((e) => alive && setErr((e as Error).message));
    }, 180);

    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey]);

  const ensureCourse = () => {
    if (courseId && data.courses.some((c) => c.id === courseId)) return courseId;
    const ws = data.workspaces[0] ?? addWorkspace('Studium');
    return addCourse(ws.id, 'Allgemein').id;
  };

  const runAutoDeskewPreset = async () => {
    if (!activePage || busy) return;
    setBusy('Begradigt & optimiert Kontrast …');
    setErr('');
    try {
      const deg = await estimateSkewAngle(activePage.srcBlob);
      updateActivePage({ deskewDeg: deg, filter: 'enhance' });
      notify(Math.abs(deg) >= 0.5 ? `Auto-Begradigung: ${deg > 0 ? '+' : ''}${deg.toFixed(1)}° + Kontrast` : 'Kontrast-Preset angewendet (bereits gerade)');
    } catch (e) {
      setErr((e as Error).message || 'Auto-Begradigung fehlgeschlagen.');
    } finally {
      setBusy('');
    }
  };

  const runOcr = async (allPages = false) => {
    if (!pages.length) return;
    const targets = allPages ? pages : activePage ? [activePage] : [];
    if (!targets.length) return;
    setBusy('Texterkennung läuft …');
    setErr('');
    setOcrConf(null);
    try {
      const texts: string[] = [];
      let confSum = 0;
      for (let i = 0; i < targets.length; i++) {
        const pg = targets[i];
        const prefix = targets.length > 1 ? `Seite ${i + 1}/${targets.length}: ` : '';
        setBusy(`${prefix}Bereitet Bild vor …`);
        const blob = !allPages && processedBlob ? processedBlob : await renderPageBlob(pg);
        const res = await ocrImageBlob(blob, {
          lang: effectiveLang,
          onProgress: (s) => setBusy(`${prefix}${s}`),
        });
        if (res.text.trim()) texts.push(res.text.trim());
        confSum += res.confidence;
      }
      const joined = texts.join('\n\n---\n\n').trim();
      if (!joined) throw new Error('Kein Text im Scan erkannt. Versuche „Dokument S/W“ oder einen engeren Zuschnitt.');
      setOcrText(joined);
      setOcrConf(Math.round(confSum / targets.length));
    } catch (e) {
      setErr((e as Error).message || 'OCR fehlgeschlagen.');
    } finally {
      setBusy('');
    }
  };

  const openOcclusion = async (autoDetect = false) => {
    if (!activePage) return;
    setBusy(autoDetect ? 'Erkennt Beschriftungen (Auto-Occlusion) …' : 'Bild wird vorbereitet …');
    setErr('');
    try {
      const target = processedBlob ?? (await renderPageBlob(activePage));
      let initialRects: OcclusionRect[] | undefined;
      if (autoDetect) {
        const boxes = await ocrImageBoxes(target, {
          lang: effectiveLang,
          psm: 11,
          onProgress: (s) => setBusy(s),
        });
        initialRects = boxes.map((b) => ({
          x: Math.max(0, Math.min(0.98, b.x / 100)),
          y: Math.max(0, Math.min(0.98, b.y / 100)),
          w: Math.max(0.015, Math.min(1, b.w / 100)),
          h: Math.max(0.015, Math.min(1, b.h / 100)),
        }));
        if (initialRects.length === 0) {
          notify('Keine eindeutigen Beschriftungen erkannt – du kannst Kästen im Editor manuell ziehen.');
        } else {
          notify(`✨ ${initialRects.length} Beschriftungen automatisch verdeckt`);
        }
      }
      const cid = ensureCourse();
      const existingDeck = data.decks.find((d) => d.courseId === cid && !d.archived);
      const deck = existingDeck ?? addDeck(cid, title.trim() || 'Tafel-Scans');
      const file = new File([target], activePage.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
      const stored = await storeImage(file);
      setOcclusionOpen({ deckId: deck.id, img: stored, initialRects });
    } catch (e) {
      setErr((e as Error).message || 'Bild konnte nicht gespeichert werden.');
    } finally {
      setBusy('');
    }
  };

  const exportSearchablePdf = async (mode: 'course' | 'download') => {
    if (!pages.length || busy) return;
    setBusy('Erstelle durchsuchbares PDF …');
    setErr('');
    try {
      const pdfPages: SearchableScanPage[] = [];
      const pageTexts: string[] = [];
      for (let i = 0; i < pages.length; i++) {
        const pg = pages[i];
        setBusy(`Durchsuchbares PDF: Seite ${i + 1} / ${pages.length} (Bild & OCR) …`);
        const blob = pg.id === activePage?.id && processedBlob ? processedBlob : await renderPageBlob(pg);
        const [dims, jpegBuf, ocr] = await Promise.all([
          blobImageDimensions(blob),
          blob.arrayBuffer(),
          ocrImageWithBoxes(blob, {
            lang: effectiveLang,
            psm: 3,
            onProgress: (s) => setBusy(`Seite ${i + 1}/${pages.length}: ${s}`),
          }).catch(() => ({ text: '', confidence: 0, boxes: [] })),
        ]);
        pdfPages.push({
          jpegBytes: new Uint8Array(jpegBuf),
          widthPx: dims.width,
          heightPx: dims.height,
          ocrText: ocr.text,
          boxes: ocr.boxes,
        });
        pageTexts.push(ocr.text.trim());
      }

      setBusy('Packt durchsuchbares PDF …');
      const pdfBytes = buildSearchableScanPdf(pdfPages);
      const safeBase = (title.trim() || 'Scan-Dokument').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'Scan-Dokument';
      const fileName = safeBase.toLowerCase().endsWith('.pdf') ? safeBase : `${safeBase}.pdf`;
      const pdfBlob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });

      if (mode === 'download') {
        download(fileName, pdfBlob, 'application/pdf');
        notify(`Durchsuchbares PDF „${fileName}“ (${pages.length} ${pages.length === 1 ? 'Seite' : 'Seiten'}) heruntergeladen`);
        return;
      }

      const cid = ensureCourse();
      const id = 'mat-' + uid();
      await mediaPutMany([{ id, rec: { blob: pdfBlob, name: fileName, type: 'application/pdf' } }]);
      const indexedText = pagesToIndexedText(pageTexts);
      addCourseMaterials(cid, [
        {
          id,
          name: fileName,
          size: pdfBlob.size,
          addedAt: Date.now(),
          type: 'application/pdf',
          text: indexedText,
          isFile: true,
        },
      ]);
      const crsName = data.courses.find((c) => c.id === cid)?.name;
      notify(
        crsName
          ? `Durchsuchbares PDF „${fileName}“ (${pages.length} S.) in „${crsName}“ gespeichert`
          : `Durchsuchbares PDF „${fileName}“ gespeichert`,
      );
      onClose();
    } catch (e) {
      setErr((e as Error).message || 'PDF-Export fehlgeschlagen.');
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
          initialRects={occlusionOpen.initialRects}
          onClose={() => {
            setOcclusionOpen(null);
            onClose();
          }}
        />
      </Modal>
    );
  }

  const activeIdx = activePage ? pages.findIndex((p) => p.id === activePage.id) : -1;

  return (
    <Modal title="Foto- & Tafel-Scanner (Multi-Page CamScanner)" wide onClose={onClose}>
      <div
        className="scan-drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          addImageFiles(Array.from(e.dataTransfer.files));
        }}
      >
        <div>
          <b>Buchseiten, Skizzen oder Tafelbilder scannen (auch mehrere Seiten &amp; Strg+V)</b>
          <small className="muted" style={{ display: 'block' }}>
            Mehrere Seiten sammeln, begradigen &amp; zuschneiden → 1-Klick durchsuchbares PDF in den Kurs oder Auto-Verdeckung für Diagramme.
          </small>
        </div>
        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          <button type="button" className="btn primary sm" onClick={() => cameraRef.current?.click()}>
            📷 Kamera
          </button>
          <button type="button" className="btn outline sm" onClick={() => galleryRef.current?.click()}>
            <IconUpload size={14} /> 🖼️ Galerie / Dateien
          </button>
        </div>
        {/* Dedicated camera capture input (optional on mobile) */}
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(e) => {
            const list = Array.from(e.target.files ?? []);
            e.target.value = '';
            addImageFiles(list);
          }}
        />
        {/* Unlocked gallery/files input supporting multi-select without forcing camera on mobile */}
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            const list = Array.from(e.target.files ?? []);
            e.target.value = '';
            addImageFiles(list);
          }}
        />
      </div>

      {err && (
        <div className="form-error" role="alert" style={{ marginTop: 8 }}>
          {err}
        </div>
      )}

      {/* Multi-Page Scan Queue */}
      {pages.length > 0 && (
        <div
          style={{
            marginTop: 10,
            padding: '8px 10px',
            borderRadius: 'var(--r-md)',
            border: '1px solid var(--line)',
            background: 'var(--surface-2)',
            display: 'grid',
            gap: 8,
          }}
        >
          <div className="row-gap between" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
            <small className="muted">
              <b>Scan-Stapel:</b> {pages.length} {pages.length === 1 ? 'Seite' : 'Seiten'}
              {activeIdx >= 0 ? ` · Aktiv: Seite ${activeIdx + 1}` : ''}
            </small>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <button type="button" className="btn primary sm" disabled={!!busy} onClick={() => void exportSearchablePdf('course')}>
                <IconDoc size={14} /> Durchsuchbares PDF in Kurs ({pages.length} S.)
              </button>
              <button type="button" className="btn outline sm" disabled={!!busy} onClick={() => void exportSearchablePdf('download')}>
                <IconDownload size={14} /> PDF herunterladen
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
            {pages.map((pg, idx) => {
              const isAct = activePage?.id === pg.id;
              return (
                <div
                  key={pg.id}
                  onClick={() => setActiveId(pg.id)}
                  style={{
                    flex: '0 0 auto',
                    width: 88,
                    padding: 4,
                    borderRadius: 'var(--r-sm)',
                    border: isAct ? '2px solid var(--accent)' : '1px solid var(--line)',
                    background: 'var(--surface)',
                    cursor: 'pointer',
                    display: 'grid',
                    gap: 4,
                  }}
                >
                  <div style={{ position: 'relative', height: 64, overflow: 'hidden', borderRadius: 4, background: '#fff' }}>
                    <img
                      src={pg.thumbUrl}
                      alt={`Seite ${idx + 1}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transform: `rotate(${pg.rotateDeg}deg)`,
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: 2,
                        left: 2,
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '1px 5px',
                        borderRadius: 4,
                        background: 'rgba(0,0,0,0.68)',
                        color: '#fff',
                      }}
                    >
                      {idx + 1}
                    </span>
                  </div>
                  <div className="row-gap" style={{ justifyContent: 'space-between', gap: 2 }}>
                    <button
                      type="button"
                      className="btn ghost sm"
                      disabled={idx === 0}
                      aria-label={`Seite ${idx + 1} nach links`}
                      onClick={(e) => {
                        e.stopPropagation();
                        movePage(idx, -1);
                      }}
                      style={{ padding: '1px 4px', fontSize: 11 }}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      disabled={idx === pages.length - 1}
                      aria-label={`Seite ${idx + 1} nach rechts`}
                      onClick={(e) => {
                        e.stopPropagation();
                        movePage(idx, 1);
                      }}
                      style={{ padding: '1px 4px', fontSize: 11 }}
                    >
                      →
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      aria-label={`Seite ${idx + 1} löschen`}
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePage(pg.id);
                      }}
                      style={{ padding: '1px 4px', fontSize: 11 }}
                    >
                      <IconTrash size={11} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activePage && (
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

            <label className="field-label" style={{ marginTop: 6 }}>
              Filter, Drehen &amp; Begradigen (Seite {activeIdx + 1})
            </label>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`chip sm${activePage.filter === f.id ? ' on' : ''}`}
                  onClick={() => updateActivePage({ filter: f.id })}
                >
                  {f.label}
                </button>
              ))}
              <button
                type="button"
                className="btn ghost sm"
                onClick={() =>
                  updateActivePage({
                    rotateDeg: (((activePage.rotateDeg + 90) % 360) as 0 | 90 | 180 | 270),
                  })
                }
              >
                ↻ 90° ({activePage.rotateDeg}°)
              </button>
              <button
                type="button"
                className="btn outline sm"
                disabled={!!busy}
                onClick={() => void runAutoDeskewPreset()}
                title="Schätzt schiefe Kameraneigung automatisch und wendet Klar-&-Kontrast-Preset an"
              >
                📐 Auto-Begradigen &amp; Kontrast
              </button>
            </div>

            <label className="small muted" style={{ display: 'block', marginTop: 4 }}>
              Fein-Neigung ({activePage.deskewDeg > 0 ? '+' : ''}
              {activePage.deskewDeg.toFixed(1)}°)
              <input
                type="range"
                min={-8}
                max={8}
                step={0.5}
                value={activePage.deskewDeg}
                onChange={(e) => updateActivePage({ deskewDeg: Number(e.target.value) })}
                style={{ width: '100%' }}
              />
            </label>

            <label className="field-label" style={{ marginTop: 6 }}>
              Zuschnitt ({activePage.left}%–{activePage.right}% × {activePage.top}%–{activePage.bottom}%)
            </label>
            <div className="scan-crop-sliders">
              <label className="small muted">
                Links{' '}
                <input
                  type="range"
                  min={0}
                  max={80}
                  value={activePage.left}
                  onChange={(e) => updateActivePage({ left: Math.min(Number(e.target.value), activePage.right - 10) })}
                />
              </label>
              <label className="small muted">
                Rechts{' '}
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={activePage.right}
                  onChange={(e) => updateActivePage({ right: Math.max(Number(e.target.value), activePage.left + 10) })}
                />
              </label>
              <label className="small muted">
                Oben{' '}
                <input
                  type="range"
                  min={0}
                  max={80}
                  value={activePage.top}
                  onChange={(e) => updateActivePage({ top: Math.min(Number(e.target.value), activePage.bottom - 10) })}
                />
              </label>
              <label className="small muted">
                Unten{' '}
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={activePage.bottom}
                  onChange={(e) => updateActivePage({ bottom: Math.max(Number(e.target.value), activePage.top + 10) })}
                />
              </label>
            </div>

            {hasOcrSuite && (
              <>
                <label className="field-label" style={{ marginTop: 6 }}>
                  OCR-Sprache (Scanner-Suite)
                </label>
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
              <button
                type="button"
                className="btn primary sm"
                disabled={!!busy}
                onClick={() => void openOcclusion(true)}
                title="Erkennt Beschriftungen auf Anatomie-, Karten- & Diagramm-Scans automatisch und öffnet fertige Bildverdeckungs-Karten"
              >
                <IconSparkle size={14} /> ✨ Beschriftungen automatisch verdecken (Auto-Occlusion)
              </button>
              <button type="button" className="btn outline sm" disabled={!!busy} onClick={() => void openOcclusion(false)}>
                <IconImage size={14} /> Manuell abdecken
              </button>
              <button type="button" className="btn outline sm" disabled={!!busy} onClick={() => void runOcr(false)}>
                {busy || 'Text erkennen (Offline-OCR)'}
              </button>
              {pages.length > 1 && (
                <button type="button" className="btn ghost sm" disabled={!!busy} onClick={() => void runOcr(true)}>
                  Alle {pages.length} Seiten OCR
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {ocrText && (
        <div style={{ marginTop: 12 }}>
          <div className="row-gap between">
            <label className="field-label">Erkannter Text</label>
            {hasOcrSuite && ocrConf !== null && ocrConf > 0 && <span className="pill small">Qualität: {ocrConf} %</span>}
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
