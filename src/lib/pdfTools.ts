/**
 * Lossless local PDF manipulation helpers powered by lazy-loaded `pdf-lib`.
 * Pure `parsePageRange` is Node-tested; `buildPdfFromSpecs` works in both Browser and Node.
 */

export type PdfRotation = 0 | 90 | 180 | 270;

export type PdfPageSpec = {
  docId: string;
  /** 0-based page index in the source PDF */
  pageIndex: number;
  /** Extra clockwise rotation in degrees (0, 90, 180, 270) */
  rotation: PdfRotation;
};

/**
 * Parses a human 1-based page range expression (e.g. `"1-3, 5, 8-10"`)
 * into unique, in-range 0-based indices preserving input order.
 */
export function parsePageRange(input: string, maxPage: number): number[] {
  if (maxPage <= 0) return [];
  const out: number[] = [];
  const seen = new Set<number>();
  const add = (p1: number) => {
    const idx = p1 - 1;
    if (idx >= 0 && idx < maxPage && !seen.has(idx)) {
      seen.add(idx);
      out.push(idx);
    }
  };
  for (const part of input.split(/[,\s;]+/)) {
    const t = part.trim();
    if (!t) continue;
    const range = /^(\d+)\s*[-–]\s*(\d+)$/.exec(t);
    if (range) {
      const a = Number(range[1]);
      const b = Number(range[2]);
      const step = a <= b ? 1 : -1;
      for (let p = a; step > 0 ? p <= b : p >= b; p += step) {
        add(p);
        if (out.length >= maxPage) break;
      }
      continue;
    }
    if (/^\d+$/.test(t)) {
      add(Number(t));
    }
  }
  return out;
}

/**
 * Builds a new lossless PDF binary by merging, reordering, extracting and rotating pages
 * from `sources` according to `specs`.
 */
export async function buildPdfFromSpecs(
  sources: Map<string, Uint8Array>,
  specs: PdfPageSpec[],
): Promise<Uint8Array> {
  if (!specs.length) throw new Error('Keine Seiten ausgewählt.');
  const { PDFDocument, degrees } = await import('pdf-lib');
  const outDoc = await PDFDocument.create();
  const loaded = new Map<string, Awaited<ReturnType<typeof PDFDocument.load>>>();

  for (const spec of specs) {
    let src = loaded.get(spec.docId);
    if (!src) {
      const raw = sources.get(spec.docId);
      if (!raw) throw new Error('Quelldatei nicht gefunden.');
      src = await PDFDocument.load(raw, { ignoreEncryption: true });
      loaded.set(spec.docId, src);
    }
    if (spec.pageIndex < 0 || spec.pageIndex >= src.getPageCount()) continue;
    const [copied] = await outDoc.copyPages(src, [spec.pageIndex]);
    const extra = ((spec.rotation % 360) + 360) % 360;
    if (extra !== 0) {
      const baseAngle = copied.getRotation().angle;
      copied.setRotation(degrees((baseAngle + extra) % 360));
    }
    outDoc.addPage(copied);
  }

  if (outDoc.getPageCount() === 0) throw new Error('Keine gültigen Seiten zum Exportieren.');
  return outDoc.save();
}
