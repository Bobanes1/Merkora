/**
 * Photo & Whiteboard Scanner image processing helpers (crop, rotation, document contrast/B&W filters).
 * Pure crop & RGBA functions are Node-safe and tested in scripts/test-srs.mts.
 */

export type CropRect = { x: number; y: number; w: number; h: number };
export type ScanFilter = 'original' | 'enhance' | 'bw';

/** Clamps normalized crop box coordinates into [0, 1] with a minimum size of 0.1. */
export function clampCropRect(r: CropRect): CropRect {
  const x = Math.max(0, Math.min(0.9, r.x));
  const y = Math.max(0, Math.min(0.9, r.y));
  const w = Math.max(0.1, Math.min(1 - x, r.w));
  const h = Math.max(0.1, Math.min(1 - y, r.h));
  return { x, y, w, h };
}

/** Applies document enhancement or high-contrast B&W filter directly on RGBA pixel data in-place. */
export function applyScanFilterToRgba(data: Uint8ClampedArray, filter: ScanFilter): void {
  if (filter === 'original') return;
  const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

  if (filter === 'enhance') {
    // Boost contrast and lift bright paper/whiteboard background cleanly
    const factor = 1.38;
    const lift = 12;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = clamp((data[i] - 128) * factor + 128 + lift);
      data[i + 1] = clamp((data[i + 1] - 128) * factor + 128 + lift);
      data[i + 2] = clamp((data[i + 2] - 128) * factor + 128 + lift);
    }
    return;
  }

  // 'bw': crisp high-contrast document scan (soft-thresholded luminance keeping ink dark and paper white)
  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const v = lum > 175 ? 255 : lum < 92 ? 18 : clamp((lum - 92) * 3.1);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
  }
}

/** Browser-only: rotates, crops, and filters an image Blob into a compressed JPEG/PNG Blob for OCR or Image Occlusion. */
export async function processScannedImage(
  blob: Blob,
  opts: { crop: CropRect; rotateDeg: 0 | 90 | 180 | 270; filter: ScanFilter },
): Promise<Blob> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Bild konnte nicht geladen werden.'));
      el.src = url;
    });

    // Step 1: apply rotation onto a temporary canvas
    const rot = opts.rotateDeg;
    const rw = rot === 90 || rot === 270 ? img.naturalHeight : img.naturalWidth;
    const rh = rot === 90 || rot === 270 ? img.naturalWidth : img.naturalHeight;
    const rotCanvas = document.createElement('canvas');
    rotCanvas.width = rw;
    rotCanvas.height = rh;
    const rCtx = rotCanvas.getContext('2d')!;
    rCtx.translate(rw / 2, rh / 2);
    rCtx.rotate((rot * Math.PI) / 180);
    rCtx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

    // Step 2: extract clamped crop & scale down overly huge camera photos (max 2200px)
    const crop = clampCropRect(opts.crop);
    const sx = Math.round(crop.x * rw);
    const sy = Math.round(crop.y * rh);
    const sw = Math.max(1, Math.round(crop.w * rw));
    const sh = Math.max(1, Math.round(crop.h * rh));
    const scale = Math.min(1, 2200 / Math.max(sw, sh));
    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));

    const outCanvas = document.createElement('canvas');
    outCanvas.width = dw;
    outCanvas.height = dh;
    const oCtx = outCanvas.getContext('2d')!;
    oCtx.drawImage(rotCanvas, sx, sy, sw, sh, 0, 0, dw, dh);

    if (opts.filter !== 'original') {
      const imgData = oCtx.getImageData(0, 0, dw, dh);
      applyScanFilterToRgba(imgData.data, opts.filter);
      oCtx.putImageData(imgData, 0, 0);
    }

    return await new Promise<Blob>((resolve, reject) => {
      outCanvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Scan-Bild konnte nicht exportiert werden.'))), 'image/jpeg', 0.92);
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
