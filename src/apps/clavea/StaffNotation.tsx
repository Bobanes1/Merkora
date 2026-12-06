/**
 * Clavea Studio – SVG Grand Staff Notation (Treble + Bass Clef):
 * Renders ledger lines, sharps/flats, active notes, and target notes in crisp vector SVG.
 */
import { diatonicStepForKey, accidentalForMidi, type SheetKeySig } from './sheetMusic';

type Props = {
  targetMidis?: number[];
  activeMidis?: number[];
  clef?: 'both' | 'treble' | 'bass';
  showStems?: boolean;
  showMnemonics?: boolean;
  keySig?: SheetKeySig;
};

export function StaffNotation({
  targetMidis = [],
  activeMidis = [],
  clef = 'both',
  showStems = true,
  showMnemonics = false,
  keySig = 0,
}: Props) {
  const trebleLines = [30, 32, 34, 36, 38]; // E4, G4, B4, D5, F5 (C4 = 28)
  const bassLines = [18, 20, 22, 24, 26]; // G2, B2, D3, F3, A3
  const diatonicStep = (midi: number) => diatonicStepForKey(midi, keySig);

  // Map diatonic step -> Y SVG coordinate (higher pitch = smaller Y)
  const stepToY = (step: number): number => {
    if (clef === 'bass') {
      return 74 - (step - 22) * 5;
    }
    if (clef === 'treble') {
      return 66 - (step - 34) * 5;
    }
    // Grand staff: Treble F5(38) -> y=20, C4(28) -> y=70, Bass F3(24) -> y=104, G2(18) -> y=134
    if (step >= 28) {
      return 60 - (step - 30) * 4.5;
    }
    return 102 + (26 - step) * 4.5;
  };

  const renderLedgerLines = (midi: number, cx: number) => {
    const st = diatonicStep(midi);
    const lines: number[] = [];
    if (midi >= 60) {
      // Above treble staff F5 (38)
      for (let s = 40; s <= st; s += 2) lines.push(stepToY(s));
      // Middle C4 (28)
      if (st <= 28) {
        for (let s = 28; s >= st; s -= 2) lines.push(stepToY(s));
      }
    } else {
      // Below bass staff G2 (18)
      if (st <= 16) {
        for (let s = 16; s >= st; s -= 2) lines.push(stepToY(s));
      }
      if (st >= 28) {
        for (let s = 28; s <= st; s += 2) lines.push(stepToY(s));
      }
    }
    return lines.map((y, idx) => (
      <line key={`${midi}-l-${idx}`} x1={cx - 12} y1={y} x2={cx + 12} y2={y} stroke="currentColor" strokeOpacity={0.55} strokeWidth={1.4} />
    ));
  };

  const renderNoteCluster = (midis: number[], baseX: number, color: string, outlineOnly = false) => {
    const sorted = [...midis].sort((a, b) => a - b);
    const steps = sorted.map((m) => diatonicStep(m));
    const trebleIdxs = sorted.map((m, i) => ({ m, s: steps[i], i })).filter((x) => (clef === 'treble' ? true : clef === 'bass' ? false : x.m >= 60));
    const bassIdxs = sorted.map((m, i) => ({ m, s: steps[i], i })).filter((x) => (clef === 'bass' ? true : clef === 'treble' ? false : x.m < 60));

    const drawStemGroup = (group: Array<{ m: number; s: number; i: number }>, midStep: number, keyTag: string) => {
      if (!showStems || group.length === 0) return null;
      const minS = Math.min(...group.map((g) => g.s));
      const maxS = Math.max(...group.map((g) => g.s));
      const avgS = group.reduce((a, b) => a + b.s, 0) / group.length;
      const up = avgS < midStep;
      const stemX = up ? baseX + 5.6 : baseX - 5.6;
      const yMin = stepToY(minS);
      const yMax = stepToY(maxS);
      return (
        <line
          key={`${keyTag}-stem`}
          x1={stemX}
          x2={stemX}
          y1={up ? yMin - 1 : yMax + 1}
          y2={up ? yMax - 24 : yMin + 24}
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      );
    };

    return (
      <>
        {drawStemGroup(trebleIdxs, 34, `${baseX}-tr`)}
        {drawStemGroup(bassIdxs, 22, `${baseX}-ba`)}
        {sorted.map((m, idx) => {
          const st = steps[idx];
          const y = stepToY(st);
          // Offset adjacent seconds horizontally so clusters stay readable
          const prevSt = idx > 0 ? steps[idx - 1] : -99;
          const cx = Math.abs(st - prevSt) <= 1 ? baseX + 12 : baseX;
          const accRaw = accidentalForMidi(m, keySig);
          const acc = accRaw === '#' ? '♯' : accRaw === 'b' ? '♭' : accRaw === 'n' ? '♮' : '';
          return (
            <g key={`${m}-${idx}`}>
              {renderLedgerLines(m, cx)}
              {acc && (
                <text x={cx - 16} y={y + 4.5} fill={color} fontSize={14} fontWeight={700}>
                  {acc}
                </text>
              )}
              <ellipse
                cx={cx}
                cy={y}
                rx={6.5}
                ry={4.6}
                transform={`rotate(-18 ${cx} ${y})`}
                fill={outlineOnly ? 'none' : color}
                stroke={color}
                strokeWidth={outlineOnly ? 2 : 1.5}
              />
            </g>
          );
        })}
      </>
    );
  };

  const height = clef === 'both' ? 156 : 110;
  const showTreble = clef !== 'bass';
  const showBass = clef !== 'treble';

  return (
    <svg className="cl-staff-svg" viewBox={`0 0 320 ${height}`} role="img" aria-label="Notensystem">
      {showTreble && (
        <g stroke="currentColor" strokeOpacity={0.38} strokeWidth={1.2}>
          {trebleLines.map((s) => {
            const y = stepToY(s);
            return <line key={`tr-${s}`} x1={18} y1={y} x2={304} y2={y} />;
          })}
          <text x={24} y={stepToY(31)} fill="currentColor" stroke="none" fontSize={32} opacity={0.78}>
            𝄞
          </text>
          {showMnemonics && (
            <g stroke="none" opacity={0.55}>
              {[
                { s: 31, t: 'F' },
                { s: 33, t: 'A' },
                { s: 35, t: 'C' },
                { s: 37, t: 'E' },
              ].map((mn) => (
                <text key={`tr-m-${mn.t}`} x={288} y={stepToY(mn.s) + 3} fill="#93c5fd" fontSize={8.5} fontWeight={700} textAnchor="end">
                  {mn.t}
                </text>
              ))}
            </g>
          )}
        </g>
      )}
      {showBass && (
        <g stroke="currentColor" strokeOpacity={0.38} strokeWidth={1.2}>
          {bassLines.map((s) => {
            const y = stepToY(s);
            return <line key={`bs-${s}`} x1={18} y1={y} x2={304} y2={y} />;
          })}
          <text x={24} y={stepToY(21)} fill="currentColor" stroke="none" fontSize={27} opacity={0.78}>
            𝄢
          </text>
          {showMnemonics && (
            <g stroke="none" opacity={0.55}>
              {[
                { s: 19, t: 'A' },
                { s: 21, t: 'C' },
                { s: 23, t: 'E' },
                { s: 25, t: 'G' },
              ].map((mn) => (
                <text key={`bs-m-${mn.t}`} x={288} y={stepToY(mn.s) + 3} fill="#93c5fd" fontSize={8.5} fontWeight={700} textAnchor="end">
                  {mn.t}
                </text>
              ))}
            </g>
          )}
        </g>
      )}
      {showTreble && showBass && (
        <line x1={18} y1={stepToY(38)} x2={18} y2={stepToY(18)} stroke="currentColor" strokeOpacity={0.55} strokeWidth={2.5} />
      )}
      {renderNoteCluster(targetMidis, 145, '#22d3ee', false)}
      {renderNoteCluster(activeMidis, 220, '#a855f7', false)}
    </svg>
  );
}
