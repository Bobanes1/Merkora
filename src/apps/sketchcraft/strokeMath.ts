// Pure, Node-safe stroke geometry, stabilizer smoothing, form evaluation,
// perspective ray-checking, and SVG export for Sketchcraft Studio.

export type StrokePoint = {
  x: number;
  y: number;
  pressure: number;
  t: number;
  tiltX?: number;
  tiltY?: number;
};

export type BrushTool = 'pencil' | 'fineliner' | 'charcoal' | 'marker' | 'eraser';

export type StrokeRecord = {
  id: string;
  layerId: string;
  tool: BrushTool;
  color: string;
  size: number;
  opacity: number;
  points: StrokePoint[];
};

export type EvalResult = {
  score: number;
  passed: boolean;
  feedback: string;
  details: string;
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function pointToSegmentDist(
  p: { x: number; y: number },
  a: { x: number; y: number },
  b: { x: number; y: number },
): number {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-6) return dist(p, a);
  const t = clamp(((p.x - a.x) * vx + (p.y - a.y) * vy) / lenSq, 0, 1);
  return Math.hypot(p.x - (a.x + t * vx), p.y - (a.y + t * vy));
}

export function strokeLength(points: readonly { x: number; y: number }[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += dist(points[i - 1], points[i]);
  }
  return total;
}

export function smoothStroke(
  points: readonly StrokePoint[],
  stabilizer: number,
): StrokePoint[] {
  if (points.length <= 2 || stabilizer <= 0.02) return [...points];
  const alpha = 1 - clamp(stabilizer, 0, 0.9) * 0.85;
  const out: StrokePoint[] = [{ ...points[0] }];
  let sx = points[0].x;
  let sy = points[0].y;
  let sp = points[0].pressure;

  for (let i = 1; i < points.length - 1; i++) {
    const pt = points[i];
    sx = sx + (pt.x - sx) * alpha;
    sy = sy + (pt.y - sy) * alpha;
    sp = sp + (pt.pressure - sp) * alpha;
    out.push({ ...pt, x: sx, y: sy, pressure: sp });
  }
  out.push({ ...points[points.length - 1] });
  return out;
}

export function evaluateLineStroke(
  points: readonly { x: number; y: number }[],
  start: { x: number; y: number },
  end: { x: number; y: number },
  passThreshold = 70,
): EvalResult {
  const targetLen = dist(start, end);
  const len = strokeLength(points);
  if (points.length < 2 || len < Math.max(20, targetLen * 0.35)) {
    return {
      score: 0,
      passed: false,
      feedback: 'Strich zu kurz – ziehe die Linie zügig bis zum Zielpunkt.',
      details: '0 % · Linie zu kurz',
    };
  }

  const p0 = points[0];
  const pLast = points[points.length - 1];
  const directEndErr = (dist(p0, start) + dist(pLast, end)) / 2;
  const revEndErr = (dist(p0, end) + dist(pLast, start)) / 2;
  const endErr = Math.min(directEndErr, revEndErr);

  let sqSum = 0;
  for (const p of points) {
    const d = pointToSegmentDist(p, start, end);
    sqSum += d * d;
  }
  const rmsPerp = Math.sqrt(sqSum / points.length);
  const directSpan = Math.max(1, dist(p0, pLast));
  const wobbleRatio = Math.max(0, len / directSpan - 1.04);

  const endScore = clamp(100 - (endErr / Math.max(26, targetLen * 0.24)) * 100, 0, 100);
  const straightScore = clamp(100 - (rmsPerp / Math.max(12, targetLen * 0.14)) * 100, 0, 100);
  const smoothScore = clamp(100 - wobbleRatio * 180, 0, 100);

  const score = Math.round(0.32 * endScore + 0.48 * straightScore + 0.2 * smoothScore);
  const passed = score >= passThreshold;

  let feedback = 'Sauber aus der Schulter gezogen!';
  if (!passed) {
    if (straightScore < endScore && straightScore < smoothScore) {
      feedback = 'Linie weicht in der Mitte leicht ab – Blick beim Ziehen auf den Zielpunkt richten.';
    } else if (endScore < straightScore) {
      feedback = 'Start- und Endpunkt etwas genauer anvisieren.';
    } else {
      feedback = 'Zügiger und mit weniger Zittern durchziehen.';
    }
  }

  return {
    score,
    passed,
    feedback,
    details: `${score} % · Abweichung ${Math.round(rmsPerp)} px`,
  };
}

export function evaluateEllipseStroke(
  points: readonly { x: number; y: number }[],
  center: { x: number; y: number },
  rx: number,
  ry: number,
  angleRad = 0,
  passThreshold = 68,
): EvalResult {
  const len = strokeLength(points);
  const minCircumference = Math.PI * (rx + ry) * 0.55;
  if (points.length < 6 || len < minCircumference) {
    return {
      score: 0,
      passed: false,
      feedback: 'Ellipse bitte komplett in einer flüssigen Bewegung schließen.',
      details: '0 % · Unvollständig',
    };
  }

  const cosA = Math.cos(-angleRad);
  const sinA = Math.sin(-angleRad);
  const bins = new Set<number>();
  let sqRadErr = 0;

  for (const p of points) {
    const dx = p.x - center.x;
    const dy = p.y - center.y;
    const ux = (dx * cosA - dy * sinA) / Math.max(8, rx);
    const uy = (dx * sinA + dy * cosA) / Math.max(8, ry);
    const r = Math.hypot(ux, uy);
    sqRadErr += (r - 1) * (r - 1);
    const theta = Math.atan2(uy, ux) + Math.PI; // 0..2PI
    bins.add(Math.min(15, Math.floor((theta / (2 * Math.PI)) * 16)));
  }

  const rmsErr = Math.sqrt(sqRadErr / points.length);
  const coverage = bins.size / 16;
  const coverageFactor = clamp(coverage / 0.75, 0, 1);
  const shapeScore = clamp(100 - rmsErr * 145, 0, 100);
  const score = Math.round(shapeScore * coverageFactor);
  const passed = score >= passThreshold;

  let feedback = 'Runde, gleichmäßige Ellipsen-Kontur!';
  if (!passed) {
    if (coverage < 0.75) feedback = 'Umfang komplett schließen (gerne 2× locker kreisen).';
    else feedback = 'Achte auf symmetrische Rundungen an beiden Scheitelpunkten.';
  }

  return {
    score,
    passed,
    feedback,
    details: `${score} % · Abdeckung ${Math.round(coverage * 100)} %`,
  };
}

export function evaluatePerspectiveStroke(
  points: readonly { x: number; y: number }[],
  vanishingPoints: ReadonlyArray<{ x: number; y: number }>,
  passThreshold = 70,
): EvalResult & { nearestVpIndex: number; angleErrorDeg: number } {
  const p0 = points[0];
  const pLast = points[points.length - 1];
  if (points.length < 2 || !vanishingPoints.length || dist(p0, pLast) < 22) {
    return {
      score: 0,
      passed: false,
      feedback: 'Zeichne eine klare, mindestens mittellange Kante in Richtung Fluchtpunkt.',
      details: '0 %',
      nearestVpIndex: 0,
      angleErrorDeg: 90,
    };
  }

  const dx = pLast.x - p0.x;
  const dy = pLast.y - p0.y;
  const dLen = Math.hypot(dx, dy);
  const ux = dx / dLen;
  const uy = dy / dLen;
  const mx = (p0.x + pLast.x) / 2;
  const my = (p0.y + pLast.y) / 2;

  let bestIdx = 0;
  let bestAngle = 90;
  vanishingPoints.forEach((vp, idx) => {
    const vx = vp.x - mx;
    const vy = vp.y - my;
    const vLen = Math.hypot(vx, vy);
    if (vLen < 1) return;
    const dot = clamp(Math.abs(ux * (vx / vLen) + uy * (vy / vLen)), 0, 1);
    const deg = (Math.acos(dot) * 180) / Math.PI;
    if (deg < bestAngle) {
      bestAngle = deg;
      bestIdx = idx;
    }
  });

  // Also check straightness slightly so a wiggly S-curve can't pass by endpoint alone
  let sqPerp = 0;
  for (const p of points) {
    const pd = pointToSegmentDist(p, p0, pLast);
    sqPerp += pd * pd;
  }
  const straightPenalty = clamp(Math.sqrt(sqPerp / points.length) * 1.4, 0, 25);
  const angleScore = clamp(100 - (bestAngle / 17) * 100, 0, 100);
  const score = Math.round(clamp(angleScore - straightPenalty, 0, 100));
  const passed = score >= passThreshold;

  const feedback = passed
    ? `Fluchtpunkt exakt getroffen (${bestAngle.toFixed(1)}° Abweichung)!`
    : `Kante zielt ${bestAngle.toFixed(1)}° am Fluchtpunkt vorbei – mit dem Auge zum VP peilen.`;

  return {
    score,
    passed,
    feedback,
    details: `${score} % · Winkelabweichung ${bestAngle.toFixed(1)}°`,
    nearestVpIndex: bestIdx,
    angleErrorDeg: Number(bestAngle.toFixed(1)),
  };
}

export function evaluateSymmetryStroke(
  points: readonly { x: number; y: number }[],
  axisX: number,
  referencePoints: readonly { x: number; y: number }[],
  passThreshold = 68,
): EvalResult {
  if (points.length < 3 || referencePoints.length < 2 || strokeLength(points) < 25) {
    return {
      score: 0,
      passed: false,
      feedback: 'Zeichne die gespiegelte Kontur auf der anderen Seite der Mittelachse.',
      details: '0 %',
    };
  }

  const mirrored = referencePoints.map((p) => ({ x: 2 * axisX - p.x, y: p.y }));
  let minY = Infinity;
  let maxY = -Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  for (const p of mirrored) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const scale = Math.max(45, Math.hypot(maxX - minX, maxY - minY));

  const avgNearest = (a: readonly { x: number; y: number }[], b: readonly { x: number; y: number }[]) => {
    let sum = 0;
    for (const p of a) {
      let best = Infinity;
      for (let i = 1; i < b.length; i++) {
        const d = pointToSegmentDist(p, b[i - 1], b[i]);
        if (d < best) best = d;
      }
      sum += best;
    }
    return sum / Math.max(1, a.length);
  };

  const errA = avgNearest(points, mirrored);
  const errB = avgNearest(mirrored, points);
  const avgErr = (errA + errB) / 2;
  const score = Math.round(clamp(100 - (avgErr / (scale * 0.24)) * 100, 0, 100));
  const passed = score >= passThreshold;

  return {
    score,
    passed,
    feedback: passed
      ? 'Symmetrie und Abstand zur Mittelachse stimmen!'
      : 'Vergleiche den Abstand zur senkrechten Mittelachse – rechts und links spiegeln sich.',
    details: `${score} % · Spiegel-Abweichung ${Math.round(avgErr)} px`,
  };
}

export function evaluatePressureStroke(
  points: readonly StrokePoint[],
  start: { x: number; y: number },
  end: { x: number; y: number },
  passThreshold = 68,
): EvalResult {
  const lineRes = evaluateLineStroke(points, start, end, 55);
  if (points.length < 4 || lineRes.score < 40) {
    return {
      score: Math.min(45, lineRes.score),
      passed: false,
      feedback: 'Ziehe eine klare Linie von links nach rechts und variiere dabei den Druck/Tempo.',
      details: `${lineRes.score} %`,
    };
  }
  let minP = 1;
  let maxP = 0;
  for (const p of points) {
    if (p.pressure < minP) minP = p.pressure;
    if (p.pressure > maxP) maxP = p.pressure;
  }
  const spread = maxP - minP;
  const dynScore = clamp((spread / 0.26) * 100, 0, 100);
  const score = Math.round(0.55 * lineRes.score + 0.45 * dynScore);
  const passed = score >= passThreshold;

  return {
    score,
    passed,
    feedback: passed
      ? 'Schöner an- und abschwellender Strich-Charakter!'
      : 'Leicht ansetzen, in der Mitte kräftiger drücken (oder abbremsen) und locker auslaufen lassen.',
    details: `${score} % · Dynamik ${Math.round(spread * 100)} %`,
  };
}

export function strokesToSvg(
  strokes: readonly StrokeRecord[],
  width: number,
  height: number,
  bg = '#0f1420',
): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const paths = strokes
    .filter((s) => s.tool !== 'eraser' && s.points.length >= 2)
    .map((s) => {
      const d = s.points
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');
      const alpha = s.tool === 'marker' ? s.opacity * 0.42 : s.opacity;
      return `  <path d="${d}" fill="none" stroke="${esc(s.color)}" stroke-width="${s.size}" stroke-opacity="${alpha.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" />`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="100%" height="100%" fill="${esc(bg)}" />
${paths}
</svg>`;
}

/** Transforms pointer X coordinates cleanly when canvas horizontal mirror view (`flippedH`) is active. */
export function mirrorLogicalX(x: number, logicalWidth: number, flippedH: boolean): number {
  return flippedH ? logicalWidth - x : x;
}

/** Returns the visible stroke slice for a timelapse progress value in [0..1]. */
export function sliceTimelapseStrokes<T>(strokes: readonly T[], progress01: number): T[] {
  const clamped = Math.max(0, Math.min(1, progress01));
  const count = Math.round(strokes.length * clamped);
  return strokes.slice(0, count);
}
