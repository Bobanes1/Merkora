import type { EnergyMode } from './workPlan';

export type ReviewSample = { at: number; rating: number };

export type TimeSlotStat = {
  id: string;
  label: string;
  startHour: number;
  endHour: number;
  total: number;
  known: number;
  accuracy: number | null;
};

export type WeekdayStat = {
  day: number; // 0 = Mo .. 6 = So
  label: string;
  total: number;
  accuracy: number | null;
};

export type ChronotypeReport = {
  totalReviews: number;
  slots: TimeSlotStat[];
  weekdays: WeekdayStat[];
  bestSlot: TimeSlotStat | null;
  worstSlot: TimeSlotStat | null;
  profile: 'Morgen-Typ' | 'Tages-Typ' | 'Abend-Typ' | 'Ausgeglichen' | 'Noch zu wenig Daten';
  summary: string;
  recommendedEnergyForHour: (hour: number) => EnergyMode;
};

const SLOT_DEFS = [
  { id: 'night', label: '00–06', startHour: 0, endHour: 6 },
  { id: 'early', label: '06–10', startHour: 6, endHour: 10 },
  { id: 'mid', label: '10–14', startHour: 10, endHour: 14 },
  { id: 'afternoon', label: '14–18', startHour: 14, endHour: 18 },
  { id: 'evening', label: '18–21', startHour: 18, endHour: 21 },
  { id: 'late', label: '21–24', startHour: 21, endHour: 24 },
] as const;

const WD_LABELS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

/**
 * Analyzes the user's review timestamps & ratings to discover their personal best study windows (0 API tokens, 100% local).
 */
export function analyzeChronotype(reviews: ReviewSample[]): ChronotypeReport {
  const slotCounts = SLOT_DEFS.map((d) => ({ ...d, total: 0, known: 0 }));
  const wdCounts = WD_LABELS.map((label, day) => ({ day, label, total: 0, known: 0 }));

  for (const r of reviews) {
    if (!Number.isFinite(r.at)) continue;
    const dt = new Date(r.at);
    const h = dt.getHours();
    const ok = r.rating >= 3 ? 1 : 0;

    const slot = slotCounts.find((s) => h >= s.startHour && h < s.endHour) ?? slotCounts[slotCounts.length - 1];
    slot.total++;
    slot.known += ok;

    const wdIdx = (dt.getDay() + 6) % 7; // Mon = 0 .. Sun = 6
    wdCounts[wdIdx].total++;
    wdCounts[wdIdx].known += ok;
  }

  const slots: TimeSlotStat[] = slotCounts.map((s) => ({
    id: s.id,
    label: s.label,
    startHour: s.startHour,
    endHour: s.endHour,
    total: s.total,
    known: s.known,
    accuracy: s.total > 0 ? Math.round((s.known / s.total) * 100) : null,
  }));

  const weekdays: WeekdayStat[] = wdCounts.map((w) => ({
    day: w.day,
    label: w.label,
    total: w.total,
    accuracy: w.total > 0 ? Math.round((w.known / w.total) * 100) : null,
  }));

  const reliable = slots.filter((s) => s.total >= 5 && s.accuracy !== null);
  const byAccDesc = [...reliable].sort((a, b) => (b.accuracy! - a.accuracy!) || (b.total - a.total));
  const bestSlot = byAccDesc[0] ?? null;
  const worstSlot = byAccDesc.length >= 2 ? byAccDesc[byAccDesc.length - 1] : null;

  let profile: ChronotypeReport['profile'] = 'Noch zu wenig Daten';
  let summary = 'Lerne ein paar Tage zu verschiedenen Uhrzeiten – ab ca. 10 Antworten zeigt Merkora deine persönliche Bestzeit.';

  if (bestSlot && reviews.length >= 10) {
    if (bestSlot.id === 'early') profile = 'Morgen-Typ';
    else if (bestSlot.id === 'mid' || bestSlot.id === 'afternoon') profile = 'Tages-Typ';
    else if (bestSlot.id === 'evening' || bestSlot.id === 'late' || bestSlot.id === 'night') profile = 'Abend-Typ';
    else profile = 'Ausgeglichen';

    if (worstSlot && (bestSlot.accuracy! - worstSlot.accuracy!) < 6) {
      profile = 'Ausgeglichen';
      summary = `Sehr konstant: Zwischen ${bestSlot.label} Uhr erreichst du ${bestSlot.accuracy} % richtige Antworten – dein Niveau bleibt über den Tag stabil.`;
    } else if (worstSlot) {
      summary = `Zwischen ${bestSlot.label} Uhr merkst du dir ${bestSlot.accuracy} % richtig (${bestSlot.total} Antworten) – zwischen ${worstSlot.label} Uhr sinkt es auf ${worstSlot.accuracy} %.`;
    } else {
      summary = `Deine stärkste Phase liegt zwischen ${bestSlot.label} Uhr (${bestSlot.accuracy} % richtig bei ${bestSlot.total} Antworten).`;
    }
  }

  const recommendedEnergyForHour = (hour: number): EnergyMode => {
    const cur = slots.find((s) => hour >= s.startHour && hour < s.endHour);
    if (!bestSlot || !cur) return 'balanced';
    if (cur.id === bestSlot.id) return 'fresh';
    if (worstSlot && cur.id === worstSlot.id && (bestSlot.accuracy! - worstSlot.accuracy!) >= 8) return 'tired';
    return 'balanced';
  };

  return {
    totalReviews: reviews.length,
    slots,
    weekdays,
    bestSlot,
    worstSlot,
    profile,
    summary,
    recommendedEnergyForHour,
  };
}
