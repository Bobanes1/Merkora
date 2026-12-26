/**
 * Zero-dependency client-side Multi-Page PDF 1.4 generator & annotated-page canvas renderer.
 * Pure `buildMultiPagePdf` is tested in scripts/test-srs.mts.
 */

export type PdfImagePage = {
  jpegBytes: Uint8Array;
  widthPx: number;
  heightPx: number;
};

const enc = new TextEncoder();

function concatBytes(parts: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

/**
 * Packages one or more JPEG-encoded pages into a valid, standards-compliant PDF 1.4 document.
 * Scales each page to A4-proportional PDF points (595.28 pt width) while preserving exact aspect ratio.
 */
export function buildMultiPagePdf(pages: PdfImagePage[]): Uint8Array {
  if (!pages.length) throw new Error('Mindestens eine Seite wird für den PDF-Export benötigt.');

  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0]; // 1-indexed object byte offsets
  let pos = 0;

  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    pos += b.length;
  };
  const pushStr = (s: string) => pushBytes(enc.encode(s));

  // Header (binary comment signals binary streams to PDF readers)
  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  // Object layout:
  // 1 = Catalog
  // 2 = Pages
  // For each page i (0..N-1):
  //   pageObjId    = 3 + i * 3
  //   imageObjId   = 4 + i * 3
  //   contentObjId = 5 + i * 3
  const pageIds = pages.map((_, i) => 3 + i * 3);

  const startObj = (id: number) => {
    offsets[id] = pos;
    pushStr(`${id} 0 obj\n`);
  };
  const endObj = () => pushStr('endobj\n');

  // 1: Catalog
  startObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>\n');
  endObj();

  // 2: Pages
  startObj(2);
  pushStr(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>\n`);
  endObj();

  pages.forEach((pg, i) => {
    const pageId = 3 + i * 3;
    const imgId = 4 + i * 3;
    const contId = 5 + i * 3;
    const wPx = Math.max(1, Math.round(pg.widthPx));
    const hPx = Math.max(1, Math.round(pg.heightPx));
    const wPt = 595.28;
    const hPt = Math.round(((wPt * hPx) / wPx) * 100) / 100;

    // Page object
    startObj(pageId);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt.toFixed(2)} ${hPt.toFixed(2)}] ` +
        `/Resources << /XObject << /Im${i} ${imgId} 0 R >> >> /Contents ${contId} 0 R >>\n`,
    );
    endObj();

    // Image XObject (JPEG /DCTDecode)
    startObj(imgId);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${wPx} /Height ${hPx} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpegBytes.length} >>\nstream\n`,
    );
    pushBytes(pg.jpegBytes);
    pushStr('\nendstream\n');
    endObj();

    // Content stream drawing the image full-bleed onto the page
    const drawCmd = `q\n${wPt.toFixed(2)} 0 0 ${hPt.toFixed(2)} 0 0 cm\n/Im${i} Do\nQ\n`;
    const drawBytes = enc.encode(drawCmd);
    startObj(contId);
    pushStr(`<< /Length ${drawBytes.length} >>\nstream\n`);
    pushBytes(drawBytes);
    pushStr('endstream\n');
    endObj();
  });

  const totalObjs = 2 + pages.length * 3;
  const xrefPos = pos;
  pushStr(`xref\n0 ${totalObjs + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let id = 1; id <= totalObjs; id++) {
    pushStr(`${String(offsets[id] ?? 0).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);

  return concatBytes(chunks);
}

/** A scanned page with JPEG bytes plus optional positioned OCR boxes / text for an invisible selectable PDF text layer. */
export type SearchableScanPage = PdfImagePage & {
  ocrText?: string;
  boxes?: { x: number; y: number; w: number; h: number; text: string }[];
};

const WIN_ANSI_EXTRA: Record<number, number> = {
  0x20ac: 0x80, // €
  0x201a: 0x82, // ‚
  0x0192: 0x83, // ƒ
  0x201e: 0x84, // „
  0x2026: 0x85, // …
  0x2020: 0x86, // †
  0x2021: 0x87, // ‡
  0x02c6: 0x88, // ˆ
  0x2030: 0x89, // ‰
  0x0160: 0x8a, // Š
  0x2039: 0x8b, // ‹
  0x0152: 0x8c, // Œ
  0x017d: 0x8e, // Ž
  0x2018: 0x91, // ‘
  0x2019: 0x92, // ’
  0x201c: 0x93, // “
  0x201d: 0x94, // ”
  0x2022: 0x95, // •
  0x2013: 0x96, // –
  0x2014: 0x97, // —
  0x02dc: 0x98, // ˜
  0x2122: 0x99, // ™
  0x0161: 0x9a, // š
  0x203a: 0x9b, // ›
  0x0153: 0x9c, // œ
  0x017e: 0x9e, // ž
  0x0178: 0x9f, // Ÿ
};

/** Encodes a Unicode string as a 7-bit-safe PDF literal using WinAnsiEncoding octal escapes (supports äöüÄÖÜß etc.). */
function escapePdfWinAnsi(str: string): string {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const cp = str.charCodeAt(i);
    if (cp === 0x5c) out += '\\\\';
    else if (cp === 0x28) out += '\\(';
    else if (cp === 0x29) out += '\\)';
    else if (cp >= 0x20 && cp <= 0x7e) out += str[i];
    else if (cp >= 0xa0 && cp <= 0xff) out += `\\${cp.toString(8).padStart(3, '0')}`;
    else if (WIN_ANSI_EXTRA[cp] !== undefined) out += `\\${WIN_ANSI_EXTRA[cp].toString(8).padStart(3, '0')}`;
    else if (cp === 0x09 || cp === 0x0a || cp === 0x0d) out += ' ';
  }
  return out;
}

/**
 * Packages one or more scanned JPEG pages into a standards-compliant, **searchable** PDF 1.4 document.
 * Embeds each page image AND an invisible (`3 Tr`) selectable/searchable OCR text layer positioned
 * via normalized `boxes` (0..100%) or fallback `ocrText` lines.
 */
export function buildSearchableScanPdf(pages: SearchableScanPage[]): Uint8Array {
  if (!pages.length) throw new Error('Mindestens eine Seite wird für den PDF-Export benötigt.');

  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let pos = 0;

  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    pos += b.length;
  };
  const pushStr = (s: string) => pushBytes(enc.encode(s));

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  // Object layout:
  // 1 = Catalog
  // 2 = Pages
  // 3 = Helvetica Type1 Font (/WinAnsiEncoding for invisible selectable OCR layer)
  // For each page i (0..N-1):
  //   pageObjId    = 4 + i * 3
  //   imageObjId   = 5 + i * 3
  //   contentObjId = 6 + i * 3
  const pageIds = pages.map((_, i) => 4 + i * 3);

  const startObj = (id: number) => {
    offsets[id] = pos;
    pushStr(`${id} 0 obj\n`);
  };
  const endObj = () => pushStr('endobj\n');

  startObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>\n');
  endObj();

  startObj(2);
  pushStr(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>\n`);
  endObj();

  startObj(3);
  pushStr('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\n');
  endObj();

  pages.forEach((pg, i) => {
    const pageId = 4 + i * 3;
    const imgId = 5 + i * 3;
    const contId = 6 + i * 3;
    const wPx = Math.max(1, Math.round(pg.widthPx));
    const hPx = Math.max(1, Math.round(pg.heightPx));
    const wPt = 595.28;
    const hPt = Math.round(((wPt * hPx) / wPx) * 100) / 100;

    startObj(pageId);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt.toFixed(2)} ${hPt.toFixed(2)}] ` +
        `/Resources << /XObject << /Im${i} ${imgId} 0 R >> /Font << /F1 3 0 R >> >> /Contents ${contId} 0 R >>\n`,
    );
    endObj();

    startObj(imgId);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${wPx} /Height ${hPx} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpegBytes.length} >>\nstream\n`,
    );
    pushBytes(pg.jpegBytes);
    pushStr('\nendstream\n');
    endObj();

    // Draw scanned page image full-bleed, then overlay invisible selectable OCR text (3 Tr)
    const cmds: string[] = [`q\n${wPt.toFixed(2)} 0 0 ${hPt.toFixed(2)} 0 0 cm\n/Im${i} Do\nQ\n`];
    const boxes = pg.boxes?.filter((b) => b.text.trim()) ?? [];
    if (boxes.length > 0) {
      cmds.push('BT\n3 Tr\n');
      for (const b of boxes) {
        const escaped = escapePdfWinAnsi(b.text.trim());
        if (!escaped) continue;
        const xPt = Math.max(0, Math.min(wPt - 4, (b.x / 100) * wPt));
        const boxWPt = Math.max(6, (b.w / 100) * wPt);
        const boxHPt = Math.max(6, (b.h / 100) * hPt);
        const yPt = Math.max(2, Math.min(hPt - 4, hPt - ((b.y + b.h) / 100) * hPt + boxHPt * 0.15));
        const fontSize = Math.max(5, Math.min(44, boxHPt * 0.85));
        const estWidth = Math.max(1, b.text.trim().length * fontSize * 0.52);
        const hScale = Math.max(40, Math.min(250, Math.round((boxWPt / estWidth) * 100)));
        cmds.push(`/F1 ${fontSize.toFixed(1)} Tf ${hScale} Tz 1 0 0 1 ${xPt.toFixed(2)} ${yPt.toFixed(2)} Tm (${escaped}) Tj\n`);
      }
      cmds.push('ET\n');
    } else if (pg.ocrText?.trim()) {
      const textLines = pg.ocrText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (textLines.length > 0) {
        const lineStep = Math.max(9, Math.min(18, (hPt - 40) / Math.max(1, textLines.length)));
        const fontSize = Math.max(7, Math.min(12, lineStep * 0.82));
        cmds.push(`BT\n3 Tr\n/F1 ${fontSize.toFixed(1)} Tf\n`);
        textLines.forEach((ln, idx) => {
          const escaped = escapePdfWinAnsi(ln);
          if (!escaped) return;
          const yPt = Math.max(12, hPt - 24 - idx * lineStep);
          cmds.push(`1 0 0 1 24.00 ${yPt.toFixed(2)} Tm (${escaped}) Tj\n`);
        });
        cmds.push('ET\n');
      }
    }

    const drawBytes = enc.encode(cmds.join(''));
    startObj(contId);
    pushStr(`<< /Length ${drawBytes.length} >>\nstream\n`);
    pushBytes(drawBytes);
    pushStr('endstream\n');
    endObj();
  });

  const totalObjs = 3 + pages.length * 3;
  const xrefPos = pos;
  pushStr(`xref\n0 ${totalObjs + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let id = 1; id <= totalObjs; id++) {
    pushStr(`${String(offsets[id] ?? 0).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);

  return concatBytes(chunks);
}

/** Normalized 0..1 sheet annotation types shared with HomeworkStudio. */
export type ExportAnnotation =
  | { id: string; kind: 'pen'; color: string; width: number; points: [number, number][] }
  | { id: string; kind: 'highlight'; color: string; width: number; points: [number, number][] }
  | { id: string; kind: 'rect'; color: string; width: number; x1: number; y1: number; x2: number; y2: number }
  | { id: string; kind: 'arrow'; color: string; width: number; x1: number; y1: number; x2: number; y2: number }
  | { id: string; kind: 'check'; color: string; x: number; y: number; size: number }
  | { id: string; kind: 'cross'; color: string; x: number; y: number; size: number }
  | { id: string; kind: 'text'; color: string; x: number; y: number; text: string; fontSize: number };

/** Renders an image/page blob + normalized annotations onto an offscreen canvas and encodes it as JPEG bytes. */
export async function renderAnnotatedImageToJpeg(
  pageBlob: Blob,
  annotations: ExportAnnotation[],
  quality = 0.9,
): Promise<PdfImagePage> {
  const url = URL.createObjectURL(pageBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Seite konnte nicht geladen werden.'));
      el.src = url;
    });
    const w = img.naturalWidth || 1200;
    const h = img.naturalHeight || 1600;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    // Reference scale factor relative to a 1000px-wide worksheet
    const sc = w / 1000;

    for (const it of annotations) {
      ctx.save();
      if (it.kind === 'pen' || it.kind === 'highlight') {
        if (it.points.length < 2) {
          ctx.restore();
          continue;
        }
        ctx.strokeStyle = it.color;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = it.kind === 'highlight' ? 0.34 : 1;
        ctx.lineWidth = (it.kind === 'highlight' ? it.width * 5.2 : it.width) * sc;
        ctx.beginPath();
        ctx.moveTo(it.points[0][0] * w, it.points[0][1] * h);
        for (let i = 1; i < it.points.length; i++) {
          ctx.lineTo(it.points[i][0] * w, it.points[i][1] * h);
        }
        ctx.stroke();
      } else if (it.kind === 'rect') {
        const x = Math.min(it.x1, it.x2) * w;
        const y = Math.min(it.y1, it.y2) * h;
        const rw = Math.abs(it.x2 - it.x1) * w;
        const rh = Math.abs(it.y2 - it.y1) * h;
        ctx.strokeStyle = it.color;
        ctx.lineWidth = it.width * sc;
        ctx.strokeRect(x, y, rw, rh);
      } else if (it.kind === 'arrow') {
        const x1 = it.x1 * w, y1 = it.y1 * h, x2 = it.x2 * w, y2 = it.y2 * h;
        ctx.strokeStyle = it.color;
        ctx.fillStyle = it.color;
        ctx.lineWidth = it.width * sc;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        const ang = Math.atan2(y2 - y1, x2 - x1);
        const head = Math.max(10, it.width * 3.8) * sc;
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - head * Math.cos(ang - 0.45), y2 - head * Math.sin(ang - 0.45));
        ctx.lineTo(x2 - head * Math.cos(ang + 0.45), y2 - head * Math.sin(ang + 0.45));
        ctx.closePath();
        ctx.fill();
      } else if (it.kind === 'check' || it.kind === 'cross') {
        const cx = it.x * w, cy = it.y * h, r = (it.size || 18) * sc;
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 3.2 * sc;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        if (it.kind === 'check') {
          ctx.moveTo(cx - r * 0.55, cy + r * 0.05);
          ctx.lineTo(cx - r * 0.12, cy + r * 0.5);
          ctx.lineTo(cx + r * 0.62, cy - r * 0.45);
        } else {
          ctx.moveTo(cx - r * 0.48, cy - r * 0.48);
          ctx.lineTo(cx + r * 0.48, cy + r * 0.48);
          ctx.moveTo(cx + r * 0.48, cy - r * 0.48);
          ctx.lineTo(cx - r * 0.48, cy + r * 0.48);
        }
        ctx.stroke();
      } else if (it.kind === 'text') {
        const tx = it.x * w;
        const ty = it.y * h;
        const fs = Math.max(11, it.fontSize || 16) * sc;
        ctx.font = `600 ${fs}px Manrope, Arial, sans-serif`;
        ctx.fillStyle = it.color;
        ctx.textBaseline = 'top';
        const lines = it.text.split('\n');
        const lineH = fs * 1.32;
        lines.forEach((ln, idx) => {
          ctx.fillText(ln, tx, ty + idx * lineH);
        });
      }
      ctx.restore();
    }

    const jpegBlob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('JPEG-Export fehlgeschlagen'))), 'image/jpeg', quality),
    );
    const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
    return { jpegBytes, widthPx: w, heightPx: h };
  } finally {
    URL.revokeObjectURL(url);
  }
}
