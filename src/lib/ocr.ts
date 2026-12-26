/**
 * 100% Offline OCR (Tesseract 5 LSTM WebAssembly, German + English) for Merkora.
 * Reads textbook photos, whiteboard snapshots, screenshots, and scanned PDFs locally on the device
 * without any cloud API or internet connection.
 */

export type OcrLang = 'deu+eng' | 'deu' | 'eng';

export type OcrResult = {
  text: string;
  confidence: number;
};

/** Normalized 0..100% bounding box for an OCR-detected word or merged label. */
export type OcrBox = {
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  confidence: number;
};

export type OcrBoxesResult = {
  text: string;
  confidence: number;
  boxes: OcrBox[];
};

const IMAGE_EXT = /\.(png|jpe?g|webp|bmp|gif)$/i;

export function isImageFile(file: { name: string; type?: string }): boolean {
  return IMAGE_EXT.test(file.name) || (!!file.type && file.type.startsWith('image/') && file.type !== 'image/svg+xml');
}

/**
 * Cleans typical OCR artefacts: repairs soft line-break hyphenation (`Zell-\nmembran` -> `Zellmembran`),
 * strips form-feed characters, collapses stray spaces and excessive blank lines.
 * Pure – unit-tested in scripts/test-srs.mts.
 */
export function cleanOcrText(raw: string): string {
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/\f/g, '\n')
    // Rejoin German/English words split by a hyphen at end of line
    .replace(/([A-Za-zÄÖÜäöüß]{2,})-\n([a-zäöüß]{2,})/g, '$1$2')
    // Remove stray single-character noise lines (scanner specks like "|" or "~")
    .split('\n')
    .map((line) => line.replace(/[ \t]{2,}/g, ' ').trim())
    .filter((line, idx, arr) => {
      if (!line) return idx > 0 && arr[idx - 1] !== '';
      if (line.length === 1 && !/[0-9A-Za-zÄÖÜäöüß]/.test(line)) return false;
      return true;
    })
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ---------- Persistent Worker Queue ----------

type Pending = { resolve: (r: OcrResult) => void; reject: (e: Error) => void };
let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, Pending>();

function getWorker(): Worker {
  if (typeof Worker === 'undefined') {
    throw new Error('Offline-OCR wird in dieser Umgebung nicht unterstützt.');
  }
  if (!worker) {
    worker = new Worker('/ocr/ocr-worker.js');
    worker.onmessage = (ev: MessageEvent<{ id: number; ok: boolean; text?: string; confidence?: number; error?: string }>) => {
      const msg = ev.data;
      const p = pending.get(msg.id);
      if (!p) return;
      pending.delete(msg.id);
      if (msg.ok) p.resolve({ text: cleanOcrText(msg.text ?? ''), confidence: msg.confidence ?? 0 });
      else p.reject(new Error(msg.error || 'Offline-OCR fehlgeschlagen.'));
    };
    worker.onerror = (ev) => {
      const err = new Error(ev.message || 'Offline-OCR-Worker konnte nicht gestartet werden.');
      for (const [, p] of pending) p.reject(err);
      pending.clear();
      worker?.terminate();
      worker = null;
    };
  }
  return worker;
}

type PendingBox = {
  resolve: (r: { text: string; confidence: number; tsv: string }) => void;
  reject: (e: Error) => void;
};
let boxWorker: Worker | null = null;
let boxWorkerUrl: string | null = null;
const pendingBoxes = new Map<number, PendingBox>();

function buildBoxWorkerSource(baseUrl: string): string {
  const safeBase = JSON.stringify(baseUrl);
  return `
const BASE = ${safeBase};
let corePromise = null;
let loadedLangs = new Set();
let activeLang = null;
let api = null;

async function getCore() {
  if (!corePromise) {
    importScripts(BASE + 'tesseract-core-lstm.js');
    corePromise = self.TesseractCore({
      locateFile: (file) => BASE + file,
    });
  }
  return corePromise;
}

async function ensureLang(m, langCode) {
  const parts = langCode.split('+').filter(Boolean);
  try { m.FS.mkdir('/tessdata'); } catch {}
  for (const code of parts) {
    if (loadedLangs.has(code)) continue;
    const res = await fetch(BASE + code + '.traineddata');
    if (!res.ok) throw new Error('OCR-Sprachpaket "' + code + '" fehlt (' + res.status + ').');
    const bytes = new Uint8Array(await res.arrayBuffer());
    m.FS.writeFile('/tessdata/' + code + '.traineddata', bytes);
    loadedLangs.add(code);
  }
  if (!api || activeLang !== langCode) {
    if (api) {
      try { api.End(); m.destroy(api); } catch {}
      api = null;
    }
    api = new m.TessBaseAPI();
    const rc = api.Init('/tessdata', langCode, 1);
    if (rc !== 0) throw new Error('OCR-Initialisierung fehlgeschlagen (Code ' + rc + ').');
    activeLang = langCode;
  }
}

function rgbaToNormalizedPgm(rgba, width, height) {
  const n = width * height;
  const gray = new Uint8Array(n);
  const hist = new Uint32Array(256);
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    const a = rgba[p + 3];
    let lum = (rgba[p] * 77 + rgba[p + 1] * 150 + rgba[p + 2] * 29) >> 8;
    if (a < 255) lum = ((lum * a) + 255 * (255 - a)) / 255;
    const g = lum < 0 ? 0 : lum > 255 ? 255 : lum | 0;
    gray[i] = g;
    hist[g]++;
  }
  const lowCut = Math.floor(n * 0.02);
  const highCut = Math.floor(n * 0.98);
  let acc = 0, lo = 0, hi = 255;
  for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= lowCut) { lo = v; break; } }
  acc = 0;
  for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= highCut) { hi = v; break; } }
  let darkPixels = 0;
  for (let v = 0; v < 110; v++) darkPixels += hist[v];
  const invert = darkPixels > n * 0.62;
  const span = Math.max(24, hi - lo);
  const scale = 255 / span;
  for (let i = 0; i < n; i++) {
    let val = (gray[i] - lo) * scale;
    if (val < 0) val = 0;
    else if (val > 255) val = 255;
    if (invert) val = 255 - val;
    gray[i] = val | 0;
  }
  const headerStr = 'P5\\n' + width + ' ' + height + '\\n255\\n';
  const header = new Uint8Array(headerStr.length);
  for (let i = 0; i < headerStr.length; i++) header[i] = headerStr.charCodeAt(i);
  const pgm = new Uint8Array(header.length + n);
  pgm.set(header, 0);
  pgm.set(gray, header.length);
  return pgm;
}

self.onmessage = async (ev) => {
  const { id, type, rgba, width, height, lang = 'deu+eng', psm = 11 } = ev.data || {};
  if (type !== 'recognizeBoxes') return;
  try {
    const m = await getCore();
    await ensureLang(m, lang);
    if (typeof api.SetPageSegMode === 'function') api.SetPageSegMode(psm);
    const pgm = rgbaToNormalizedPgm(new Uint8Array(rgba), width, height);
    m.FS.writeFile('/input', pgm);
    api.SetImageFile();
    if (typeof api.SetSourceResolution === 'function') api.SetSourceResolution(300);
    const tsv = typeof api.GetTSVText === 'function' ? (api.GetTSVText(0) || '') : '';
    const text = api.GetUTF8Text() || '';
    const confidence = typeof api.MeanTextConf === 'function' ? api.MeanTextConf() : 0;
    api.Clear();
    try { m.FS.unlink('/input'); } catch {}
    self.postMessage({ id, ok: true, text, confidence, tsv });
  } catch (err) {
    self.postMessage({ id, ok: false, error: err instanceof Error ? err.message : String(err) });
  }
};
`;
}

function getBoxWorker(): Worker {
  if (typeof Worker === 'undefined') {
    throw new Error('Offline-OCR wird in dieser Umgebung nicht unterstützt.');
  }
  if (!boxWorker) {
    const baseUrl = new URL('/ocr/', typeof location !== 'undefined' ? location.href : 'http://localhost/').href;
    const blob = new Blob([buildBoxWorkerSource(baseUrl)], { type: 'application/javascript' });
    boxWorkerUrl = URL.createObjectURL(blob);
    boxWorker = new Worker(boxWorkerUrl);
    boxWorker.onmessage = (
      ev: MessageEvent<{ id: number; ok: boolean; text?: string; confidence?: number; tsv?: string; error?: string }>,
    ) => {
      const msg = ev.data;
      const p = pendingBoxes.get(msg.id);
      if (!p) return;
      pendingBoxes.delete(msg.id);
      if (msg.ok) p.resolve({ text: cleanOcrText(msg.text ?? ''), confidence: msg.confidence ?? 0, tsv: msg.tsv ?? '' });
      else p.reject(new Error(msg.error || 'Offline-OCR (Boxen) fehlgeschlagen.'));
    };
    boxWorker.onerror = (ev) => {
      const err = new Error(ev.message || 'Offline-OCR-Box-Worker konnte nicht gestartet werden.');
      for (const [, p] of pendingBoxes) p.reject(err);
      pendingBoxes.clear();
      boxWorker?.terminate();
      boxWorker = null;
      if (boxWorkerUrl) {
        URL.revokeObjectURL(boxWorkerUrl);
        boxWorkerUrl = null;
      }
    };
  }
  return boxWorker;
}

/** Releases the background OCR workers to free WASM memory when no longer needed. */
export function terminateOcrWorker() {
  if (worker) {
    worker.terminate();
    worker = null;
  }
  if (boxWorker) {
    boxWorker.terminate();
    boxWorker = null;
  }
  if (boxWorkerUrl) {
    URL.revokeObjectURL(boxWorkerUrl);
    boxWorkerUrl = null;
  }
  for (const [, p] of pending) p.reject(new Error('OCR abgebrochen.'));
  pending.clear();
  for (const [, p] of pendingBoxes) p.reject(new Error('OCR abgebrochen.'));
  pendingBoxes.clear();
}

/**
 * Pure parser for Tesseract TSV output: filters OCR noise/specks, merges adjacent words on the
 * same label line into cohesive label bounding boxes, and returns normalized 0..100% coordinates.
 */
export function parseTsvAndMergeBoxes(
  tsv: string,
  imgWidth: number,
  imgHeight: number,
  opts?: { minConfidence?: number; padPctX?: number; padPctY?: number; maxBoxes?: number },
): OcrBox[] {
  if (!tsv || imgWidth <= 0 || imgHeight <= 0) return [];
  const minConf = opts?.minConfidence ?? 25;
  const padPctX = opts?.padPctX ?? 0.4;
  const padPctY = opts?.padPctY ?? 0.3;
  const maxBoxes = opts?.maxBoxes ?? 60;

  type RawWord = {
    block: number;
    par: number;
    line: number;
    x: number;
    y: number;
    w: number;
    h: number;
    conf: number;
    text: string;
  };

  const words: RawWord[] = [];
  const lines = tsv.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i];
    if (!row) continue;
    const cols = row.split('\t');
    if (cols.length < 12) continue;
    const level = Number(cols[0]);
    if (level !== 5) continue; // word level
    const text = cols.slice(11).join('\t').trim();
    if (!text) continue;
    const conf = Number(cols[10]);
    if (!Number.isFinite(conf) || conf < minConf) continue;
    // Strip isolated punctuation/noise specks
    const alphaNum = text.replace(/[^0-9A-Za-zÄÖÜäöüß]/g, '');
    if (!alphaNum) continue;
    if (alphaNum.length === 1 && conf < 55) continue;

    const x = Number(cols[6]);
    const y = Number(cols[7]);
    const w = Number(cols[8]);
    const h = Number(cols[9]);
    if (!Number.isFinite(x) || !Number.isFinite(y) || w < 4 || h < 6) continue;
    // Reject giant full-image false boxes (e.g. borders or diagram frames)
    if (w > imgWidth * 0.78 && h > imgHeight * 0.32) continue;
    if (h > imgHeight * 0.25) continue;

    words.push({
      block: Number(cols[2]) || 0,
      par: Number(cols[3]) || 0,
      line: Number(cols[4]) || 0,
      x,
      y,
      w,
      h,
      conf,
      text,
    });
  }

  if (!words.length) return [];

  // Sort top-to-bottom, left-to-right so adjacent words on the same horizontal band merge reliably
  words.sort((a, b) => {
    const sameLineKey = a.block === b.block && a.par === b.par && a.line === b.line;
    if (sameLineKey) return a.x - b.x;
    const yDiff = a.y - b.y;
    if (Math.abs(yDiff) > Math.min(a.h, b.h) * 0.45) return yDiff;
    return a.x - b.x;
  });

  type Merged = {
    block: number;
    par: number;
    line: number;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    words: string[];
    confSum: number;
    count: number;
  };

  const groups: Merged[] = [];
  for (const wd of words) {
    const wx1 = wd.x;
    const wy1 = wd.y;
    const wx2 = wd.x + wd.w;
    const wy2 = wd.y + wd.h;

    let target: Merged | null = null;
    for (const g of groups) {
      const gh = g.y2 - g.y1;
      const overlapY = Math.min(g.y2, wy2) - Math.max(g.y1, wy1);
      const minH = Math.min(gh, wd.h);
      const sameTesseractLine = g.block === wd.block && g.par === wd.par && g.line === wd.line;
      const verticallyAligned = overlapY >= minH * 0.45 && Math.abs(gh - wd.h) <= Math.max(gh, wd.h) * 0.65;
      if (!sameTesseractLine && !verticallyAligned) continue;

      const avgH = (gh + wd.h) * 0.5;
      const gap = wx1 - g.x2;
      const maxGap = Math.max(avgH * 1.45, 16);
      if (gap >= -avgH * 0.45 && gap <= maxGap) {
        target = g;
        break;
      }
    }

    if (target) {
      target.x1 = Math.min(target.x1, wx1);
      target.y1 = Math.min(target.y1, wy1);
      target.x2 = Math.max(target.x2, wx2);
      target.y2 = Math.max(target.y2, wy2);
      target.words.push(wd.text);
      target.confSum += wd.conf;
      target.count += 1;
    } else {
      groups.push({
        block: wd.block,
        par: wd.par,
        line: wd.line,
        x1: wx1,
        y1: wy1,
        x2: wx2,
        y2: wy2,
        words: [wd.text],
        confSum: wd.conf,
        count: 1,
      });
    }
  }

  const r2 = (n: number) => Math.round(n * 100) / 100;
  const boxes: OcrBox[] = [];
  for (const g of groups) {
    const label = g.words.join(' ').trim();
    const alphaNum = label.replace(/[^0-9A-Za-zÄÖÜäöüß]/g, '');
    if (!alphaNum) continue;
    const avgConf = Math.round(g.confSum / g.count);
    // Filter weak 1-char stray boxes
    if (alphaNum.length === 1 && avgConf < 60) continue;

    const xPct = Math.max(0, (g.x1 / imgWidth) * 100 - padPctX);
    const yPct = Math.max(0, (g.y1 / imgHeight) * 100 - padPctY);
    const x2Pct = Math.min(100, (g.x2 / imgWidth) * 100 + padPctX);
    const y2Pct = Math.min(100, (g.y2 / imgHeight) * 100 + padPctY);
    const wPct = Math.max(1.2, x2Pct - xPct);
    const hPct = Math.max(1.2, y2Pct - yPct);

    // Deduplicate strongly overlapping boxes
    const dup = boxes.some((b) => {
      const ix = Math.max(0, Math.min(b.x + b.w, xPct + wPct) - Math.max(b.x, xPct));
      const iy = Math.max(0, Math.min(b.y + b.h, yPct + hPct) - Math.max(b.y, yPct));
      const inter = ix * iy;
      const minArea = Math.min(b.w * b.h, wPct * hPct);
      return minArea > 0 && inter / minArea > 0.65;
    });
    if (dup) continue;

    boxes.push({
      x: r2(xPct),
      y: r2(yPct),
      w: r2(wPct),
      h: r2(hPct),
      text: label,
      confidence: avgConf,
    });
  }

  // Sort reading order (top-to-bottom, left-to-right) and cap to maxBoxes
  boxes.sort((a, b) => (Math.abs(a.y - b.y) > 2 ? a.y - b.y : a.x - b.x));
  return boxes.slice(0, maxBoxes);
}

async function runCanvasBoxes(
  canvas: HTMLCanvasElement,
  lang: OcrLang,
  psm: number,
): Promise<{ text: string; confidence: number; tsv: string }> {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas-Kontext für OCR nicht verfügbar.');
  const { width, height } = canvas;
  const imgData = ctx.getImageData(0, 0, width, height);
  const copy = new Uint8Array(imgData.data.buffer.slice(0));
  const id = ++seq;
  const w = getBoxWorker();
  return new Promise((resolve, reject) => {
    pendingBoxes.set(id, { resolve, reject });
    w.postMessage({ id, type: 'recognizeBoxes', rgba: copy.buffer, width, height, lang, psm }, [copy.buffer]);
  });
}

async function renderSourceToOcrCanvas(imageBlobOrUrl: Blob | string): Promise<HTMLCanvasElement> {
  let objectUrl = '';
  const src = typeof imageBlobOrUrl === 'string' ? imageBlobOrUrl : (objectUrl = URL.createObjectURL(imageBlobOrUrl));
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      if (typeof imageBlobOrUrl === 'string' && /^https?:/i.test(imageBlobOrUrl)) {
        el.crossOrigin = 'anonymous';
      }
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Bild konnte für OCR nicht geladen werden.'));
      el.src = src;
    });
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    if (!natW || !natH) throw new Error('Leeres Bild.');

    const maxDim = Math.max(natW, natH);
    let scale = 1;
    if (maxDim < 1000) scale = Math.min(2.2, 1200 / maxDim);
    else if (maxDim > 2400) scale = 2400 / maxDim;

    const w = Math.max(1, Math.round(natW * scale));
    const h = Math.max(1, Math.round(natH * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    return canvas;
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Runs Offline-OCR and returns full text, mean confidence, and normalized 0..100% label bounding boxes.
 * Used for Searchable PDF generation and 1-Click Auto-Occlusion.
 */
export async function ocrImageWithBoxes(
  imageBlobOrUrl: Blob | string,
  opts?: { lang?: OcrLang; psm?: number; onProgress?: (status: string) => void },
): Promise<OcrBoxesResult> {
  const lang = opts?.lang ?? 'deu+eng';
  const primaryPsm = opts?.psm ?? 11;
  opts?.onProgress?.('Offline-OCR bereitet Bild vor …');
  const canvas = await renderSourceToOcrCanvas(imageBlobOrUrl);
  try {
    opts?.onProgress?.('Offline-OCR erkennt Beschriftungen …');
    let res = await runCanvasBoxes(canvas, lang, primaryPsm);
    let boxes = parseTsvAndMergeBoxes(res.tsv, canvas.width, canvas.height);
    // Fallback to PSM_AUTO (3) if sparse-text mode found no boxes on structured diagrams/pages
    if (!boxes.length && primaryPsm !== 3) {
      res = await runCanvasBoxes(canvas, lang, 3);
      boxes = parseTsvAndMergeBoxes(res.tsv, canvas.width, canvas.height);
    }
    return { text: res.text, confidence: res.confidence, boxes };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

/**
 * Detects text/label bounding boxes in an image (Blob or URL) via Offline-OCR.
 * Returns normalized 0..100% coordinates `{ x, y, w, h, text, confidence }[]` ready for 1-Click Auto-Occlusion.
 */
export async function ocrImageBoxes(
  imageBlobOrUrl: Blob | string,
  langOrOpts?: OcrLang | { lang?: OcrLang; psm?: number; onProgress?: (status: string) => void },
): Promise<OcrBox[]> {
  const opts = typeof langOrOpts === 'string' ? { lang: langOrOpts } : (langOrOpts ?? {});
  const res = await ocrImageWithBoxes(imageBlobOrUrl, { psm: 11, ...opts });
  return res.boxes;
}

/** Runs Offline-OCR on a rendered HTMLCanvasElement. */
export async function ocrCanvas(canvas: HTMLCanvasElement, lang: OcrLang = 'deu+eng'): Promise<OcrResult> {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas-Kontext für OCR nicht verfügbar.');
  const { width, height } = canvas;
  const imgData = ctx.getImageData(0, 0, width, height);
  const copy = new Uint8Array(imgData.data.buffer.slice(0));
  const id = ++seq;
  const w = getWorker();
  return new Promise<OcrResult>((resolve, reject) => {
    pending.set(id, { resolve, reject });
    w.postMessage({ id, type: 'recognize', rgba: copy.buffer, width, height, lang }, [copy.buffer]);
  });
}

/** Decodes an image Blob/File onto a crisp OCR-scaled canvas and recognizes text offline. */
export async function ocrImageBlob(
  blob: Blob,
  opts?: { lang?: OcrLang; onProgress?: (status: string) => void },
): Promise<OcrResult> {
  opts?.onProgress?.('Offline-OCR bereitet Bild vor …');
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Bild konnte für OCR nicht geladen werden.'));
      el.src = url;
    });
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    if (!natW || !natH) throw new Error('Leeres Bild.');

    // Optimal OCR scale: upscale small screenshots (< 1000px) and cap huge camera photos at 2400px
    const maxDim = Math.max(natW, natH);
    let scale = 1;
    if (maxDim < 1000) scale = Math.min(2.2, 1200 / maxDim);
    else if (maxDim > 2400) scale = 2400 / maxDim;

    const w = Math.max(1, Math.round(natW * scale));
    const h = Math.max(1, Math.round(natH * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);

    opts?.onProgress?.('Offline-OCR erkennt Text …');
    return await ocrCanvas(canvas, opts?.lang ?? 'deu+eng');
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Renders specific pages of a loaded pdf.js document to canvas and extracts text via Offline-OCR.
 * Used automatically when a PDF is scanned (contains images without an embedded text layer).
 */
export async function ocrPdfPages(
  doc: {
    getPage: (n: number) => Promise<{
      getViewport: (o: { scale: number }) => { width: number; height: number };
      render: (o: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => { promise: Promise<void> };
      cleanup?: () => void;
    }>;
  },
  pageNumbers: number[],
  opts?: { lang?: OcrLang; onProgress?: (status: string) => void },
): Promise<Map<number, string>> {
  const results = new Map<number, string>();
  const total = pageNumbers.length;
  for (let i = 0; i < total; i++) {
    const pageNum = pageNumbers[i];
    opts?.onProgress?.(`Offline-OCR: Seite ${i + 1} / ${total} …`);
    const page = await doc.getPage(pageNum);
    const canvas = document.createElement('canvas');
    try {
      const baseVp = page.getViewport({ scale: 1 });
      // Target ~1800px wide for crisp LSTM recognition without excessive memory usage
      const scale = Math.max(1.5, Math.min(2.6, 1800 / Math.max(baseVp.width, baseVp.height, 1)));
      const vp = page.getViewport({ scale });
      canvas.width = Math.round(vp.width);
      canvas.height = Math.round(vp.height);
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      const res = await ocrCanvas(canvas, opts?.lang ?? 'deu+eng');
      if (res.text) results.set(pageNum, res.text);
    } finally {
      page.cleanup?.();
      canvas.width = 0;
      canvas.height = 0;
    }
  }
  return results;
}
