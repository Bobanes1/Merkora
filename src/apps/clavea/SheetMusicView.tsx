import React from 'react';
import {
  accidentalForMidi,
  computeEighthBeams,
  computeMeasureRests,
  diatonicStepForKey,
  hasDot,
  hasFlag,
  hasStem,
  isHollowNotehead,
  keySignatureSlots,
  KEY_SIGNATURE_INFO,
  type SheetEvent,
  type SheetKeySig,
  type SheetRest,
} from './sheetMusic';
import type { NotationStyle } from './musicTheory';

type Props = {
  events: SheetEvent[];
  currentIndex: number;
  clef?: 'treble' | 'bass' | 'both';
  keySig?: SheetKeySig;
  beatsPerMeasure?: 3 | 4;
  barsPerSystem?: number;
  notation?: NotationStyle;
  feedback?: 'ok' | 'bad' | null;
  showMnemonics?: boolean;
  hideProgressTint?: boolean;
  title?: string;
  onMeasureClick?: (measureIndex: number) => void;
  playheadBeat?: number | null;
};

// Even diatonic steps fall ON lines in both clefs:
// Treble lines: E4(30), G4(32), B4(34), D5(36), F5(38)
// Bass lines:   G2(18), B2(20), D3(22), F3(24), A3(26)
const TREBLE_BOTTOM_STEP = 30;
const TREBLE_TOP_STEP = 38;
const TREBLE_MIDDLE_STEP = 34;

const BASS_BOTTOM_STEP = 18;
const BASS_TOP_STEP = 26;
const BASS_MIDDLE_STEP = 22;

const STEP_GAP = 6; // 12px between adjacent staff lines

function accidentalGlyph(acc: '#' | 'b' | 'n'): string {
  if (acc === '#') return '♯';
  if (acc === 'b') return '♭';
  return '♮';
}

function stepToY(step: number, bottomStep: number, bottomLineY: number): number {
  return bottomLineY - (step - bottomStep) * STEP_GAP;
}

function renderLedgerLines(
  cx: number,
  steps: number[],
  bottomStep: number,
  topStep: number,
  bottomLineY: number,
  stroke: string
) {
  const lines = new Set<number>();
  for (const s of steps) {
    if (s < bottomStep - 1) {
      for (let ls = bottomStep - 2; ls >= s - (Math.abs(s) % 2); ls -= 2) {
        if (ls % 2 === 0 && ls >= s - 1) lines.add(ls);
      }
      if (s % 2 === 0) lines.add(s);
    }
    if (s > topStep + 1) {
      for (let ls = topStep + 2; ls <= s; ls += 2) {
        lines.add(ls);
      }
    }
  }
  return Array.from(lines).map((ls) => {
    const y = stepToY(ls, bottomStep, bottomLineY);
    return (
      <line
        key={`ledger-${cx}-${ls}`}
        x1={cx - 11}
        x2={cx + 11}
        y1={y}
        y2={y}
        stroke={stroke}
        strokeWidth="1.4"
      />
    );
  });
}

function renderRestSymbol(rest: SheetRest, cx: number, midY: number, lineGap: number, color = 'rgba(203,213,225,0.72)') {
  if (rest.kind === 'whole') {
    const hangLineY = midY - lineGap;
    return <rect key={rest.id} x={cx - 6} y={hangLineY} width={12} height={4.5} rx={0.8} fill={color} />;
  }
  if (rest.kind === 'half') {
    return <rect key={rest.id} x={cx - 6} y={midY - 4.5} width={12} height={4.5} rx={0.8} fill={color} />;
  }
  if (rest.kind === 'quarter') {
    return (
      <path
        key={rest.id}
        d={`M ${cx - 2} ${midY - 12} L ${cx + 3.5} ${midY - 5} L ${cx - 3.5} ${midY + 2} L ${cx + 3} ${midY + 9.5} C ${cx} ${midY + 12.5} ${cx - 3.5} ${midY + 11.5} ${cx - 3} ${midY + 8.5}`}
        fill="none"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  return (
    <g key={rest.id}>
      <circle cx={cx - 2.5} cy={midY - 4} r={2.3} fill={color} />
      <path
        d={`M ${cx - 2} ${midY - 3.5} Q ${cx + 2} ${midY - 1} ${cx + 4.5} ${midY - 5} L ${cx - 1.5} ${midY + 11}`}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </g>
  );
}

function getClusterStemMetrics(
  midis: number[],
  cx: number,
  bottomStep: number,
  middleStep: number,
  bottomLineY: number,
  keySig: SheetKeySig,
) {
  const steps = midis.map((m) => diatonicStepForKey(m, keySig));
  const avgStep = steps.reduce((a, b) => a + b, 0) / steps.length;
  const stemUp = avgStep < middleStep;
  const minStep = Math.min(...steps);
  const maxStep = Math.max(...steps);
  const yBottomNote = stepToY(minStep, bottomStep, bottomLineY);
  const yTopNote = stepToY(maxStep, bottomStep, bottomLineY);
  const stemX = stemUp ? cx + 5.6 : cx - 5.6;
  const stemEndY = stemUp ? yTopNote - 30 : yBottomNote + 30;
  return { stemUp, stemX, stemEndY, avgStep };
}

function renderHandCluster(opts: {
  keyPrefix: string;
  midis: number[];
  cx: number;
  bottomStep: number;
  topStep: number;
  middleStep: number;
  bottomLineY: number;
  keySig: SheetKeySig;
  duration: SheetEvent['duration'];
  color: string;
  hollowFill: string;
  ledgerStroke: string;
  fingers?: number[];
  suppressFlag?: boolean;
  overrideStemUp?: boolean;
  overrideStemEndY?: number;
}) {
  const {
    keyPrefix,
    midis,
    cx,
    bottomStep,
    topStep,
    middleStep,
    bottomLineY,
    keySig,
    duration,
    color,
    hollowFill,
    ledgerStroke,
    fingers,
    suppressFlag = false,
    overrideStemUp,
    overrideStemEndY,
  } = opts;
  if (!midis.length) return null;

  const sorted = [...midis].sort((a, b) => a - b);
  const steps = sorted.map((m) => diatonicStepForKey(m, keySig));
  const avgStep = steps.reduce((a, b) => a + b, 0) / steps.length;
  const stemUp = overrideStemUp ?? avgStep < middleStep;
  const minStep = Math.min(...steps);
  const maxStep = Math.max(...steps);

  const hollow = isHollowNotehead(duration);
  const drawStem = hasStem(duration);
  const drawDot = hasDot(duration);
  const drawFlag = hasFlag(duration) && !suppressFlag;

  const yBottomNote = stepToY(minStep, bottomStep, bottomLineY);
  const yTopNote = stepToY(maxStep, bottomStep, bottomLineY);
  const stemX = stemUp ? cx + 5.6 : cx - 5.6;
  const stemStartY = stemUp ? yBottomNote - 1 : yTopNote + 1;
  const stemEndY = overrideStemEndY ?? (stemUp ? yTopNote - 30 : yBottomNote + 30);

  return (
    <g key={keyPrefix}>
      {renderLedgerLines(cx, steps, bottomStep, topStep, bottomLineY, ledgerStroke)}

      {drawStem && (
        <line
          x1={stemX}
          x2={stemX}
          y1={stemStartY}
          y2={stemEndY}
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}

      {drawStem && drawFlag && (
        <path
          d={
            stemUp
              ? `M ${stemX} ${stemEndY} C ${stemX + 8} ${stemEndY + 5}, ${stemX + 10} ${stemEndY + 14}, ${stemX + 4} ${stemEndY + 21}`
              : `M ${stemX} ${stemEndY} C ${stemX + 8} ${stemEndY - 5}, ${stemX + 10} ${stemEndY - 14}, ${stemX + 4} ${stemEndY - 21}`
          }
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}

      {sorted.map((m, idx) => {
        const s = steps[idx];
        const y = stepToY(s, bottomStep, bottomLineY);
        const acc = accidentalForMidi(m, keySig);
        // Slightly offset second intervals so adjacent steps never collide
        const hasLowerNeighbor = idx > 0 && s - steps[idx - 1] <= 1;
        const dx = hasLowerNeighbor ? (stemUp ? 10 : -10) : 0;
        const nx = cx + dx;
        const dotY = s % 2 === 0 ? y - STEP_GAP * 0.55 : y;

        return (
          <g key={`${keyPrefix}-n-${m}-${idx}`}>
            {acc && (
              <text
                x={nx - 14}
                y={y + 5}
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill={color}
              >
                {accidentalGlyph(acc)}
              </text>
            )}
            <ellipse
              cx={nx}
              cy={y}
              rx={6.4}
              ry={4.5}
              transform={`rotate(-18 ${nx} ${y})`}
              fill={hollow ? hollowFill : color}
              stroke={color}
              strokeWidth={hollow ? '2.1' : '1.2'}
            />
            {drawDot && (
              <circle cx={nx + 10.5} cy={dotY} r={2.2} fill={color} />
            )}
            {fingers && fingers[idx] && (
              <text
                x={nx}
                y={stemUp ? y + 17 : y - 12}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#94a3b8"
              >
                {fingers[idx]}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

export const SheetMusicView: React.FC<Props> = ({
  events,
  currentIndex,
  clef = 'both',
  keySig = 0,
  beatsPerMeasure = 4,
  barsPerSystem = 4,
  notation = 'de',
  feedback = null,
  showMnemonics = false,
  hideProgressTint = false,
  title,
  onMeasureClick,
  playheadBeat = null,
}) => {
  const safeIdx = Math.max(0, Math.min(events.length - 1, currentIndex));
  const currentEvent = events[safeIdx];
  const playheadMeasure =
    typeof playheadBeat === 'number' && Number.isFinite(playheadBeat)
      ? Math.max(0, Math.floor((playheadBeat + 0.01) / beatsPerMeasure))
      : null;
  const activeMeasure = playheadMeasure ?? (currentEvent ? currentEvent.measureIndex : 0);
  const totalMeasures = Math.max(1, (events[events.length - 1]?.measureIndex ?? 0) + 1);
  const pageIndex = Math.floor(activeMeasure / barsPerSystem);
  const startMeasure = pageIndex * barsPerSystem;
  const endMeasure = Math.min(totalMeasures - 1, startMeasure + barsPerSystem - 1);
  const visibleMeasures = Math.max(1, endMeasure - startMeasure + 1);
  const visibleEvents = events
    .map((ev, idx) => ({ ev, idx }))
    .filter(({ ev }) => ev.measureIndex >= startMeasure && ev.measureIndex <= endMeasure);

  const beamGroups = computeEighthBeams(events, clef);
  const beamedByStaff = {
    treble: new Map<number, { partnerIdx: number; isFirst: boolean; stemUp: boolean; y1: number; y2: number }>(),
    bass: new Map<number, { partnerIdx: number; isFirst: boolean; stemUp: boolean; y1: number; y2: number }>(),
  };

  const showTreble = clef !== 'bass';
  const showBass = clef !== 'treble';
  const svgW = 740;
  const svgH = clef === 'both' ? 218 : 128;

  const trebleBottomY = 74;
  const bassBottomY = clef === 'both' ? 172 : 76;

  const keySlots = keySignatureSlots(keySig, 'treble');
  const keySigWidth = keySlots.length * 9.5;
  const headerXEnd = (clef === 'both' ? 22 : 14) + 50 + keySigWidth + 24;
  const rightMargin = 18;
  const contentWidth = svgW - headerXEnd - rightMargin;
  const barWidth = contentWidth / visibleMeasures;

  const eventCx = (ev: SheetEvent) => {
    const mOff = ev.measureIndex - startMeasure;
    const barLeft = headerXEnd + mOff * barWidth;
    const padLeft = 22;
    const padRight = 14;
    const usableBar = Math.max(40, barWidth - padLeft - padRight);
    return barLeft + padLeft + (ev.beatInMeasure / beatsPerMeasure) * usableBar;
  };

  for (const bg of beamGroups) {
    const [i0, i1] = bg.indices;
    const e0 = events[i0];
    const e1 = events[i1];
    if (!e0 || !e1) continue;
    if (e0.measureIndex < startMeasure || e0.measureIndex > endMeasure) continue;
    const n0 = clef === 'treble' ? e0.midis : clef === 'bass' ? e0.midis : bg.staff === 'treble' ? e0.rightMidis : e0.leftMidis;
    const n1 = clef === 'treble' ? e1.midis : clef === 'bass' ? e1.midis : bg.staff === 'treble' ? e1.rightMidis : e1.leftMidis;
    if (!n0.length || !n1.length) continue;
    const bStep = bg.staff === 'treble' ? TREBLE_BOTTOM_STEP : BASS_BOTTOM_STEP;
    const mStep = bg.staff === 'treble' ? TREBLE_MIDDLE_STEP : BASS_MIDDLE_STEP;
    const bY = bg.staff === 'treble' ? trebleBottomY : bassBottomY;
    const m0 = getClusterStemMetrics(n0, eventCx(e0), bStep, mStep, bY, keySig);
    const m1 = getClusterStemMetrics(n1, eventCx(e1), bStep, mStep, bY, keySig);
    const sharedUp = (m0.avgStep + m1.avgStep) / 2 < mStep;
    const tip0 = sharedUp
      ? Math.min(m0.stemEndY, m1.stemEndY + 6)
      : Math.max(m0.stemEndY, m1.stemEndY - 6);
    const tip1 = sharedUp
      ? Math.min(m1.stemEndY, m0.stemEndY + 6)
      : Math.max(m1.stemEndY, m0.stemEndY - 6);
    const clampedSlope = Math.max(-7, Math.min(7, tip1 - tip0));
    const finalTip1 = tip0 + clampedSlope;
    const entry = bg.staff === 'treble' ? beamedByStaff.treble : beamedByStaff.bass;
    entry.set(i0, { partnerIdx: i1, isFirst: true, stemUp: sharedUp, y1: tip0, y2: finalTip1 });
    entry.set(i1, { partnerIdx: i0, isFirst: false, stemUp: sharedUp, y1: tip0, y2: finalTip1 });
  }

  const allRests = computeMeasureRests(events, beatsPerMeasure, totalMeasures);
  const visibleRests = allRests.filter((r) => r.measureIndex >= startMeasure && r.measureIndex <= endMeasure);

  const keyInfo = KEY_SIGNATURE_INFO[keySig];
  const keyLabel = notation === 'de' ? keyInfo.labelDe : keyInfo.labelInt;
  const pageCount = Math.ceil(totalMeasures / barsPerSystem);

  return (
    <div className="cl-sheet-card">
      <div className="cl-sheet-meta">
        <div className="cl-sheet-meta-left">
          {title && <span className="cl-sheet-title">{title}</span>}
          <span className="cl-badge">{keyLabel}</span>
          <span className="cl-badge">{beatsPerMeasure}/4 Takt</span>
        </div>
        <div className="cl-sheet-meta-right">
          <span className="cl-muted">
            Takt {startMeasure + 1}–{endMeasure + 1} / {totalMeasures}
            {pageCount > 1 ? ` · System ${pageIndex + 1}/${pageCount}` : ''}
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="cl-sheet-svg"
        role="img"
        aria-label="Notenblatt"
      >
        {/* Grand staff brace & initial barline */}
        {clef === 'both' ? (
          <>
            <path
              d={`M 16 ${trebleBottomY - 48} C 7 ${trebleBottomY - 20}, 16 ${trebleBottomY + 20}, 8 ${
                (trebleBottomY - 48 + bassBottomY) / 2
              } C 16 ${bassBottomY - 72}, 7 ${bassBottomY - 22}, 16 ${bassBottomY}`}
              fill="none"
              stroke="rgba(226,232,240,0.6)"
              strokeWidth="2.2"
            />
            <line
              x1={22}
              x2={22}
              y1={trebleBottomY - 48}
              y2={bassBottomY}
              stroke="rgba(226,232,240,0.45)"
              strokeWidth="1.6"
            />
          </>
        ) : (
          <line
            x1={16}
            x2={16}
            y1={(showTreble ? trebleBottomY : bassBottomY) - 48}
            y2={showTreble ? trebleBottomY : bassBottomY}
            stroke="rgba(226,232,240,0.45)"
            strokeWidth="1.6"
          />
        )}

        {/* Treble staff lines + clef + key sig + time sig */}
        {showTreble && (
          <g>
            {[0, 1, 2, 3, 4].map((lineIdx) => {
              const y = trebleBottomY - lineIdx * STEP_GAP * 2;
              return (
                <line
                  key={`tr-l-${lineIdx}`}
                  x1={clef === 'both' ? 22 : 16}
                  x2={svgW - rightMargin}
                  y1={y}
                  y2={y}
                  stroke="rgba(148,163,184,0.36)"
                  strokeWidth="1.2"
                />
              );
            })}
            <text
              x={clef === 'both' ? 30 : 24}
              y={trebleBottomY - 2}
              fontSize="46"
              fill="#e2e8f0"
            >
              𝄞
            </text>
            {keySignatureSlots(keySig, 'treble').map((slot, idx) => (
              <text
                key={`tr-ks-${idx}`}
                x={(clef === 'both' ? 64 : 58) + idx * 9.5}
                y={stepToY(slot.step, TREBLE_BOTTOM_STEP, trebleBottomY) + 5}
                fontSize="15.5"
                fontWeight="700"
                fill="#cbd5e1"
              >
                {slot.type === '#' ? '♯' : '♭'}
              </text>
            ))}
            <text
              x={headerXEnd - 15}
              y={trebleBottomY - 25}
              fontSize="17"
              fontWeight="800"
              textAnchor="middle"
              fill="#e2e8f0"
            >
              {beatsPerMeasure}
            </text>
            <text
              x={headerXEnd - 15}
              y={trebleBottomY - 4}
              fontSize="17"
              fontWeight="800"
              textAnchor="middle"
              fill="#e2e8f0"
            >
              4
            </text>
            {showMnemonics && (
              <g opacity="0.52">
                {[
                  { step: 31, label: 'F' },
                  { step: 33, label: 'A' },
                  { step: 35, label: 'C' },
                  { step: 37, label: 'E' },
                ].map((m) => (
                  <text
                    key={`tr-mn-${m.label}`}
                    x={svgW - rightMargin - 8}
                    y={stepToY(m.step, TREBLE_BOTTOM_STEP, trebleBottomY) + 3.5}
                    fontSize="9"
                    fontWeight="700"
                    textAnchor="end"
                    fill="#93c5fd"
                  >
                    {m.label}
                  </text>
                ))}
              </g>
            )}
          </g>
        )}

        {/* Bass staff lines + clef + key sig + time sig */}
        {showBass && (
          <g>
            {[0, 1, 2, 3, 4].map((lineIdx) => {
              const y = bassBottomY - lineIdx * STEP_GAP * 2;
              return (
                <line
                  key={`ba-l-${lineIdx}`}
                  x1={clef === 'both' ? 22 : 16}
                  x2={svgW - rightMargin}
                  y1={y}
                  y2={y}
                  stroke="rgba(148,163,184,0.36)"
                  strokeWidth="1.2"
                />
              );
            })}
            <text
              x={clef === 'both' ? 30 : 24}
              y={bassBottomY - 12}
              fontSize="36"
              fill="#e2e8f0"
            >
              𝄢
            </text>
            {keySignatureSlots(keySig, 'bass').map((slot, idx) => (
              <text
                key={`ba-ks-${idx}`}
                x={(clef === 'both' ? 64 : 58) + idx * 9.5}
                y={stepToY(slot.step, BASS_BOTTOM_STEP, bassBottomY) + 5}
                fontSize="15.5"
                fontWeight="700"
                fill="#cbd5e1"
              >
                {slot.type === '#' ? '♯' : '♭'}
              </text>
            ))}
            <text
              x={headerXEnd - 15}
              y={bassBottomY - 25}
              fontSize="17"
              fontWeight="800"
              textAnchor="middle"
              fill="#e2e8f0"
            >
              {beatsPerMeasure}
            </text>
            <text
              x={headerXEnd - 15}
              y={bassBottomY - 4}
              fontSize="17"
              fontWeight="800"
              textAnchor="middle"
              fill="#e2e8f0"
            >
              4
            </text>
            {showMnemonics && (
              <g opacity="0.52">
                {[
                  { step: 19, label: 'A' },
                  { step: 21, label: 'C' },
                  { step: 23, label: 'E' },
                  { step: 25, label: 'G' },
                ].map((m) => (
                  <text
                    key={`ba-mn-${m.label}`}
                    x={svgW - rightMargin - 8}
                    y={stepToY(m.step, BASS_BOTTOM_STEP, bassBottomY) + 3.5}
                    fontSize="9"
                    fontWeight="700"
                    textAnchor="end"
                    fill="#93c5fd"
                  >
                    {m.label}
                  </text>
                ))}
              </g>
            )}
          </g>
        )}

        {/* Measure numbers, barlines & clickable bar seek */}
        {Array.from({ length: visibleMeasures }).map((_, mOff) => {
          const mAbs = startMeasure + mOff;
          const measureNumber = mAbs + 1;
          const barLeft = headerXEnd + mOff * barWidth;
          const barRight = barLeft + barWidth;
          const isFinalMeasure = mAbs === totalMeasures - 1;
          const topY = (showTreble ? trebleBottomY : bassBottomY) - 48;
          const bottomY = showBass ? bassBottomY : trebleBottomY;

          return (
            <g key={`bar-${measureNumber}`}>
              {onMeasureClick && (
                <rect
                  x={barLeft}
                  y={topY - 14}
                  width={barWidth}
                  height={bottomY - topY + 24}
                  fill="transparent"
                  className="cl-bar-hit"
                  onClick={() => onMeasureClick(mAbs)}
                >
                  <title>Zu Takt {measureNumber} springen</title>
                </rect>
              )}
              <text
                x={barLeft + 6}
                y={topY - 8}
                fontSize="10.5"
                fontWeight="700"
                fill="rgba(148,163,184,0.72)"
              >
                {measureNumber}
              </text>
              {mOff > 0 && (
                <line
                  x1={barLeft}
                  x2={barLeft}
                  y1={topY}
                  y2={bottomY}
                  stroke="rgba(148,163,184,0.42)"
                  strokeWidth="1.3"
                />
              )}
              {mOff === visibleMeasures - 1 && (
                <>
                  <line
                    x1={barRight}
                    x2={barRight}
                    y1={topY}
                    y2={bottomY}
                    stroke="rgba(226,232,240,0.6)"
                    strokeWidth={isFinalMeasure ? '2.4' : '1.4'}
                  />
                  {isFinalMeasure && (
                    <line
                      x1={barRight - 4.5}
                      x2={barRight - 4.5}
                      y1={topY}
                      y2={bottomY}
                      stroke="rgba(226,232,240,0.5)"
                      strokeWidth="1.2"
                    />
                  )}
                </>
              )}
            </g>
          );
        })}

        {/* Rest symbols for empty beats */}
        {visibleRests.map((rest) => {
          const mOff = rest.measureIndex - startMeasure;
          const barLeft = headerXEnd + mOff * barWidth;
          const usableBar = Math.max(40, barWidth - 36);
          const rx = barLeft + 22 + (rest.beatInMeasure / beatsPerMeasure) * usableBar;
          const trebleMidY = trebleBottomY - 24;
          const bassMidY = bassBottomY - 24;
          return (
            <g key={rest.id} style={{ pointerEvents: 'none' }}>
              {showTreble && renderRestSymbol(rest, rx, trebleMidY, STEP_GAP * 2)}
              {showBass && !showTreble && renderRestSymbol(rest, rx, bassMidY, STEP_GAP * 2)}
            </g>
          );
        })}

        {/* Musical events */}
        {visibleEvents.map(({ ev, idx }) => {
          const mOff = ev.measureIndex - startMeasure;
          const barLeft = headerXEnd + mOff * barWidth;
          const padLeft = 22;
          const padRight = 14;
          const usableBar = Math.max(40, barWidth - padLeft - padRight);
          const cx = barLeft + padLeft + (ev.beatInMeasure / beatsPerMeasure) * usableBar;

          const isCurrent = idx === currentIndex;
          const isPast = idx < currentIndex;

          const cursorFill = isCurrent
            ? feedback === 'ok'
              ? 'rgba(52,211,153,0.22)'
              : feedback === 'bad'
              ? 'rgba(248,113,113,0.22)'
              : 'rgba(245,158,11,0.18)'
            : 'transparent';
          const cursorStroke = isCurrent
            ? feedback === 'ok'
              ? 'rgba(52,211,153,0.75)'
              : feedback === 'bad'
              ? 'rgba(248,113,113,0.75)'
              : 'rgba(245,158,11,0.7)'
            : 'transparent';

          const noteColor = isCurrent
            ? feedback === 'ok'
              ? '#6ee7b7'
              : feedback === 'bad'
              ? '#fca5a5'
              : '#fbbf24'
            : isPast && !hideProgressTint
            ? 'rgba(110,231,183,0.58)'
            : '#f8fafc';

          const ledgerStroke = isCurrent
            ? noteColor
            : 'rgba(203,213,225,0.5)';

          // Route notes to the displayed staff cleanly when single-clef
          const trebleNotes =
            clef === 'treble'
              ? ev.midis
              : clef === 'bass'
              ? []
              : ev.rightMidis;
          const bassNotes =
            clef === 'bass'
              ? ev.midis
              : clef === 'treble'
              ? []
              : ev.leftMidis;

          const boxTop = (showTreble ? trebleBottomY : bassBottomY) - 56;
          const boxBottom = (showBass ? bassBottomY : trebleBottomY) + 12;

          const trBeam = beamedByStaff.treble.get(idx);
          const baBeam = beamedByStaff.bass.get(idx);

          return (
            <g key={ev.id} style={{ pointerEvents: 'none' }}>
              {isCurrent && (
                <rect
                  x={cx - 17}
                  y={boxTop}
                  width={34}
                  height={boxBottom - boxTop}
                  rx={8}
                  fill={cursorFill}
                  stroke={cursorStroke}
                  strokeWidth="1.5"
                />
              )}

              {showTreble &&
                trebleNotes.length > 0 &&
                renderHandCluster({
                  keyPrefix: `${ev.id}-tr`,
                  midis: trebleNotes,
                  cx,
                  bottomStep: TREBLE_BOTTOM_STEP,
                  topStep: TREBLE_TOP_STEP,
                  middleStep: TREBLE_MIDDLE_STEP,
                  bottomLineY: trebleBottomY,
                  keySig,
                  duration: ev.duration,
                  color: noteColor,
                  hollowFill: '#0b101d',
                  ledgerStroke,
                  fingers: clef === 'treble' ? ev.fingers : undefined,
                  suppressFlag: Boolean(trBeam),
                  overrideStemUp: trBeam?.stemUp,
                  overrideStemEndY: trBeam ? (trBeam.isFirst ? trBeam.y1 : trBeam.y2) : undefined,
                })}

              {showBass &&
                bassNotes.length > 0 &&
                renderHandCluster({
                  keyPrefix: `${ev.id}-ba`,
                  midis: bassNotes,
                  cx,
                  bottomStep: BASS_BOTTOM_STEP,
                  topStep: BASS_TOP_STEP,
                  middleStep: BASS_MIDDLE_STEP,
                  bottomLineY: bassBottomY,
                  keySig,
                  duration: ev.duration,
                  color: noteColor,
                  hollowFill: '#0b101d',
                  ledgerStroke,
                  fingers: clef === 'bass' ? ev.fingers : undefined,
                  suppressFlag: Boolean(baBeam),
                  overrideStemUp: baBeam?.stemUp,
                  overrideStemEndY: baBeam ? (baBeam.isFirst ? baBeam.y1 : baBeam.y2) : undefined,
                })}
            </g>
          );
        })}

        {/* Beamed eighth-note connecting bars */}
        {beamGroups.map((bg, bi) => {
          const [i0, i1] = bg.indices;
          const e0 = events[i0];
          const e1 = events[i1];
          if (!e0 || !e1 || e0.measureIndex < startMeasure || e0.measureIndex > endMeasure) return null;
          const map = bg.staff === 'treble' ? beamedByStaff.treble : beamedByStaff.bass;
          const info = map.get(i0);
          if (!info) return null;
          const xOff = info.stemUp ? 5.6 : -5.6;
          const bx0 = eventCx(e0) + xOff;
          const bx1 = eventCx(e1) + xOff;
          const color = i0 === currentIndex || i1 === currentIndex ? '#fbbf24' : '#f8fafc';
          return (
            <line
              key={`beam-${bg.staff}-${bi}`}
              x1={bx0}
              x2={bx1}
              y1={info.y1}
              y2={info.y2}
              stroke={color}
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          );
        })}

        {/* Smooth beat playhead for continuous rhythm & flow modes */}
        {typeof playheadBeat === 'number' &&
          Number.isFinite(playheadBeat) &&
          playheadBeat >= startMeasure * beatsPerMeasure - 0.05 &&
          playheadBeat <= (endMeasure + 1) * beatsPerMeasure + 0.05 && (() => {
            const pMeasure = Math.max(startMeasure, Math.min(endMeasure, Math.floor((playheadBeat + 0.01) / beatsPerMeasure)));
            const beatInBar = Math.max(0, playheadBeat - pMeasure * beatsPerMeasure);
            const barLeft = headerXEnd + (pMeasure - startMeasure) * barWidth;
            const usableBar = Math.max(40, barWidth - 36);
            const px = barLeft + 22 + (beatInBar / beatsPerMeasure) * usableBar;
            const topY = (showTreble ? trebleBottomY : bassBottomY) - 54;
            const bottomY = (showBass ? bassBottomY : trebleBottomY) + 10;
            return (
              <line
                x1={px}
                x2={px}
                y1={topY}
                y2={bottomY}
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeOpacity="0.88"
              />
            );
          })()}
      </svg>
    </div>
  );
};
