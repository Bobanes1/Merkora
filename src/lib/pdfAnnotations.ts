/**
 * Vector PDF annotations & annotated PDF export (`pdf-lib`, 100% local & Node-safe).
 * Normalized page coordinates (0..1) keep annotations resolution-independent and tiny for LAN/folder sync.
 */

export type PdfInkStroke = {
  id: string;
  /** 1-based PDF page number */
  page: number;
  color: string;
  /** Normalized stroke width relative to page width (e.g. 0.004 for pen, 0.022 for highlighter) */
  width: number;
  kind: 'pen' | 'highlighter';
  /** Pairs of normalized coordinates [x, y] in 0..1 */
  points: [number, number][];
};

export type PdfRectHighlight = {
  id: string;
  page: number;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  text?: string;
};

export type PdfMarginNote = {
  id: string;
  page: number;
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
};

export type PdfAnnotationDoc = {
  id: string;
  fileName?: string;
  strokes: PdfInkStroke[];
  highlights: PdfRectHighlight[];
  notes: PdfMarginNote[];
  updatedAt: number;
};

export const PDF_HIGHLIGHT_COLORS = ['#fde047', '#86efac', '#93c5fd', '#fda4af'] as const;
export const PDF_PEN_COLORS = ['#ef4444', '#2563eb', '#16a34a', '#111827'] as const;

export function emptyPdfAnnotations(id: string, fileName?: string): PdfAnnotationDoc {
  return {
    id,
    ...(fileName ? { fileName } : {}),
    strokes: [],
    highlights: [],
    notes: [],
    updatedAt: Date.now(),
  };
}

/** Downsamples dense pointer move samples while always preserving endpoints. */
export function simplifyStrokePoints(pts: [number, number][], minDist = 0.004): [number, number][] {
  if (pts.length <= 2) return pts.map(([x, y]) => [Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, y))]);
  const out: [number, number][] = [[Math.max(0, Math.min(1, pts[0][0])), Math.max(0, Math.min(1, pts[0][1]))]];
  const minSq = minDist * minDist;
  for (let i = 1; i < pts.length - 1; i++) {
    const x = Math.max(0, Math.min(1, pts[i][0]));
    const y = Math.max(0, Math.min(1, pts[i][1]));
    const last = out[out.length - 1];
    const dx = x - last[0];
    const dy = y - last[1];
    if (dx * dx + dy * dy >= minSq) out.push([x, y]);
  }
  const end = pts[pts.length - 1];
  out.push([Math.max(0, Math.min(1, end[0])), Math.max(0, Math.min(1, end[1]))]);
  return out;
}

/** Removes strokes and highlights on `page` intersecting `(nx, ny)` within normalized `radius`. */
export function eraseNearPoint(
  doc: PdfAnnotationDoc,
  page: number,
  nx: number,
  ny: number,
  radius = 0.03,
): PdfAnnotationDoc {
  const rSq = radius * radius;
  const nearPt = (px: number, py: number) => (px - nx) * (px - nx) + (py - ny) * (py - ny) <= rSq;

  const strokes = doc.strokes.filter((s) => {
    if (s.page !== page) return true;
    return !s.points.some(([px, py]) => nearPt(px, py));
  });

  const highlights = doc.highlights.filter((h) => {
    if (h.page !== page) return true;
    const cx = Math.max(h.x, Math.min(nx, h.x + h.w));
    const cy = Math.max(h.y, Math.min(ny, h.y + h.h));
    return !nearPt(cx, cy);
  });

  return {
    ...doc,
    strokes,
    highlights,
    updatedAt: Date.now(),
  };
}

function hexToRgb01(hex: string): [number, number, number] {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  if (!m) return [0.95, 0.78, 0.2];
  return [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255];
}

function sanitizeWinAnsi(s: string): string {
  return s
    .replace(/[–—]/g, '-')
    .replace(/[„“”]/g, '"')
    .replace(/[‚‘’]/g, "'")
    .replace(/…/g, '...')
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '?');
}

/** Renders all vector strokes, rectangle highlights, and margin notes into a downloadable PDF via `pdf-lib`. */
export async function buildAnnotatedPdfBytes(pdfBytes: Uint8Array, doc: PdfAnnotationDoc): Promise<Uint8Array> {
  const { PDFDocument, rgb, StandardFonts } = await import('pdf-lib');
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();

  for (let i = 0; i < pages.length; i++) {
    const pageNum = i + 1;
    const p = pages[i];
    const { width: pw, height: ph } = p.getSize();

    for (const h of doc.highlights) {
      if (h.page !== pageNum) continue;
      const [r, g, b] = hexToRgb01(h.color);
      const rw = Math.max(2, h.w * pw);
      const rh = Math.max(2, h.h * ph);
      const rx = h.x * pw;
      const ry = ph - (h.y * ph + rh);
      p.drawRectangle({
        x: rx,
        y: ry,
        width: rw,
        height: rh,
        color: rgb(r, g, b),
        opacity: 0.35,
      });
    }

    for (const s of doc.strokes) {
      if (s.page !== pageNum || s.points.length < 2) continue;
      const [r, g, b] = hexToRgb01(s.color);
      const thickness = Math.max(0.8, s.width * pw);
      const opacity = s.kind === 'highlighter' ? 0.38 : 0.92;
      for (let k = 1; k < s.points.length; k++) {
        const [x1, y1] = s.points[k - 1];
        const [x2, y2] = s.points[k];
        p.drawLine({
          start: { x: x1 * pw, y: (1 - y1) * ph },
          end: { x: x2 * pw, y: (1 - y2) * ph },
          thickness,
          color: rgb(r, g, b),
          opacity,
        });
      }
    }

    for (const n of doc.notes) {
      if (n.page !== pageNum || !n.text.trim()) continue;
      const [r, g, b] = hexToRgb01(n.color);
      const text = sanitizeWinAnsi(n.text.trim()).slice(0, 120);
      const bx = Math.min(Math.max(8, n.x * pw), Math.max(8, pw - 170));
      const by = Math.max(28, Math.min(ph - 26, (1 - n.y) * ph));
      const boxW = Math.min(165, Math.max(60, text.length * 4.8 + 14));
      p.drawRectangle({
        x: bx,
        y: by - 18,
        width: boxW,
        height: 20,
        color: rgb(1, 0.98, 0.85),
        borderColor: rgb(r, g, b),
        borderWidth: 1,
        opacity: 0.94,
      });
      p.drawText(text.split('\n')[0].slice(0, 34), {
        x: bx + 6,
        y: by - 12,
        size: 8.5,
        font,
        color: rgb(0.1, 0.1, 0.14),
      });
    }
  }

  return pdfDoc.save();
}
