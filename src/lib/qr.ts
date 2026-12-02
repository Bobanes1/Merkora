/**
 * Self-contained QR Code generator (ISO/IEC 18004, Versions 1–6, ECC Level L, Byte mode).
 * Zero external dependencies and Node-safe. Supports payloads up to 134 UTF-8 bytes.
 */

type VersionSpec = {
  version: number;
  size: number;
  dataCodewords: number;
  blocks: number;
  eccPerBlock: number;
  align: number[];
};

const SPECS: VersionSpec[] = [
  { version: 1, size: 21, dataCodewords: 19, blocks: 1, eccPerBlock: 7, align: [] },
  { version: 2, size: 25, dataCodewords: 34, blocks: 1, eccPerBlock: 10, align: [6, 18] },
  { version: 3, size: 29, dataCodewords: 55, blocks: 1, eccPerBlock: 15, align: [6, 22] },
  { version: 4, size: 33, dataCodewords: 80, blocks: 1, eccPerBlock: 20, align: [6, 26] },
  { version: 5, size: 37, dataCodewords: 108, blocks: 1, eccPerBlock: 26, align: [6, 30] },
  { version: 6, size: 41, dataCodewords: 136, blocks: 2, eccPerBlock: 18, align: [6, 34] },
];

// GF(256) with primitive polynomial 0x11d (x^8 + x^4 + x^3 + x^2 + 1)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEcc(data: Uint8Array, eccLen: number): Uint8Array {
  const gen = rsGeneratorPoly(eccLen);
  const res = new Uint8Array(data.length + eccLen);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

function encodeDataBytes(bytes: Uint8Array, spec: VersionSpec): Uint8Array {
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };
  // Byte mode: 0100, char count (8 bits for versions 1..9)
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = spec.dataCodewords * 8;
  const term = Math.min(4, maxBits - bits.length);
  for (let i = 0; i < term; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const out = new Uint8Array(spec.dataCodewords);
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i + b];
    out[i / 8] = byte;
  }
  const padBytes = [0xec, 0x11];
  for (let i = bits.length / 8, p = 0; i < spec.dataCodewords; i++, p++) {
    out[i] = padBytes[p & 1];
  }
  return out;
}

function buildCodewords(bytes: Uint8Array, spec: VersionSpec): Uint8Array {
  const data = encodeDataBytes(bytes, spec);
  const blockSize = Math.floor(spec.dataCodewords / spec.blocks);
  const dataBlocks: Uint8Array[] = [];
  const eccBlocks: Uint8Array[] = [];
  for (let b = 0; b < spec.blocks; b++) {
    const slice = data.slice(b * blockSize, (b + 1) * blockSize);
    dataBlocks.push(slice);
    eccBlocks.push(rsComputeEcc(slice, spec.eccPerBlock));
  }
  const total = spec.dataCodewords + spec.blocks * spec.eccPerBlock;
  const result = new Uint8Array(total);
  let idx = 0;
  for (let i = 0; i < blockSize; i++) {
    for (let b = 0; b < spec.blocks; b++) result[idx++] = dataBlocks[b][i];
  }
  for (let i = 0; i < spec.eccPerBlock; i++) {
    for (let b = 0; b < spec.blocks; b++) result[idx++] = eccBlocks[b][i];
  }
  return result;
}

function formatBits(mask: number): number {
  // ECC Level L = 01
  const data = (0b01 << 3) | (mask & 7);
  let rem = data << 10;
  const poly = 0x537;
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) rem ^= poly << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function buildBaseGrid(spec: VersionSpec) {
  const n = spec.size;
  const grid: boolean[][] = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const func: boolean[][] = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));

  const setFunc = (r: number, c: number, dark: boolean) => {
    if (r < 0 || c < 0 || r >= n || c >= n) return;
    grid[r][c] = dark;
    func[r][c] = true;
  };

  const drawFinder = (top: number, left: number) => {
    for (let dy = -1; dy <= 7; dy++) {
      for (let dx = -1; dx <= 7; dx++) {
        const inBox = dy >= 0 && dy <= 6 && dx >= 0 && dx <= 6;
        const border = dy === 0 || dy === 6 || dx === 0 || dx === 6;
        const inner = dy >= 2 && dy <= 4 && dx >= 2 && dx <= 4;
        setFunc(top + dy, left + dx, inBox && (border || inner));
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, n - 7);
  drawFinder(n - 7, 0);

  // Timing patterns
  for (let i = 8; i < n - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Alignment patterns
  for (const r of spec.align) {
    for (const c of spec.align) {
      if ((r <= 8 && c <= 8) || (r <= 8 && c >= n - 9) || (r >= n - 9 && c <= 8)) continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const dark = Math.abs(dy) === 2 || Math.abs(dx) === 2 || (dy === 0 && dx === 0);
          setFunc(r + dy, c + dx, dark);
        }
      }
    }
  }

  // Reserve format info cells & dark module
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      setFunc(8, i, false);
      setFunc(i, 8, false);
    }
  }
  for (let i = 0; i < 8; i++) {
    setFunc(8, n - 1 - i, false);
    if (i < 7) setFunc(n - 1 - i, 8, false);
  }
  setFunc(n - 8, 8, true); // always-dark module

  return { grid, func };
}

function placeData(grid: boolean[][], func: boolean[][], codewords: Uint8Array) {
  const n = grid.length;
  const totalBits = codewords.length * 8;
  let bitIdx = 0;
  let upward = true;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < n; step++) {
      const r = upward ? n - 1 - step : step;
      for (const c of [right, right - 1]) {
        if (func[r][c]) continue;
        let bit = false;
        if (bitIdx < totalBits) {
          bit = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
          bitIdx++;
        }
        grid[r][c] = bit;
      }
    }
    upward = !upward;
  }
}

function applyMaskAndFormat(base: boolean[][], func: boolean[][], mask: number): boolean[][] {
  const n = base.length;
  const m = base.map((row, r) => row.map((v, c) => (func[r][c] ? v : maskCondition(mask, r, c) ? !v : v)));
  const fmt = formatBits(mask);
  for (let i = 0; i < 15; i++) {
    const bit = ((fmt >>> i) & 1) === 1;
    // Vertical copy (bottom-left + top-left)
    if (i < 6) m[i][8] = bit;
    else if (i < 8) m[i + 1][8] = bit;
    else m[n - 15 + i][8] = bit;
    // Horizontal copy
    if (i < 8) m[8][n - 1 - i] = bit;
    else if (i < 9) m[8][7] = bit;
    else m[8][14 - i] = bit;
  }
  return m;
}

function penaltyScore(m: boolean[][]): number {
  const n = m.length;
  let score = 0;
  for (let r = 0; r < n; r++) {
    let run = 1;
    for (let c = 1; c < n; c++) {
      if (m[r][c] === m[r][c - 1]) run++;
      else {
        if (run >= 5) score += run - 2;
        run = 1;
      }
    }
    if (run >= 5) score += run - 2;
  }
  for (let c = 0; c < n; c++) {
    let run = 1;
    for (let r = 1; r < n; r++) {
      if (m[r][c] === m[r - 1][c]) run++;
      else {
        if (run >= 5) score += run - 2;
        run = 1;
      }
    }
    if (run >= 5) score += run - 2;
  }
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = m[r][c];
      if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
    }
  }
  return score;
}

/** Generates a square boolean matrix (true = dark module) for the given text payload. */
export function generateQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  // Byte mode: 4 mode bits + 8 count bits = 12 bits overhead (~2 codewords)
  const neededBytes = bytes.length + 2;
  const spec = SPECS.find((s) => s.dataCodewords >= neededBytes);
  if (!spec) {
    throw new Error(`QR-Code Text zu lang (${bytes.length} Bytes, max. ${SPECS[SPECS.length - 1].dataCodewords - 2}).`);
  }
  const codewords = buildCodewords(bytes, spec);
  const { grid, func } = buildBaseGrid(spec);
  placeData(grid, func, codewords);

  let best = applyMaskAndFormat(grid, func, 0);
  let bestScore = penaltyScore(best);
  for (let mask = 1; mask < 8; mask++) {
    const candidate = applyMaskAndFormat(grid, func, mask);
    const sc = penaltyScore(candidate);
    if (sc < bestScore) {
      best = candidate;
      bestScore = sc;
    }
  }
  return best;
}

/** Renders a crisp SVG QR code with a 4-module quiet zone. */
export function qrToSvg(text: string, size = 200): string {
  const m = generateQrMatrix(text);
  const n = m.length;
  const total = n + 8; // 4-module quiet zone
  const parts: string[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (m[r][c]) parts.push(`M${c + 4},${r + 4}h1v1h-1z`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#ffffff"/><path d="${parts.join('')}" fill="#0f172a"/></svg>`;
}
