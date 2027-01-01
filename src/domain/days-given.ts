import { daysBetween, type DoseSlot, type MedicineRecord } from "./medicine";
import { isIn, type Period } from "./patterns";

export interface DaysGiven {
  /** Days with at least one dose marked given. */
  given: number;
  /** Days since it was first marked, or since the period began if that's later. */
  of: number;
  /** Days marked for each time of day. */
  slots: { slot: DoseSlot; given: number }[];
}

const SLOT_ORDER: DoseSlot[] = ["morning", "midday", "evening", "bedtime", "today"];

/** Null if it was never marked given by the end of the period. */
export function daysGiven({ medicine, doses }: MedicineRecord, period: Period): DaysGiven | null {
  const [first] = doses.map((d) => d.date).sort();
  if (!first || first > period.to) return null;

  const inside = doses.filter((d) => isIn(period, d.date));
  const from = first > period.from ? first : period.from;
  const daysOf = (slot: DoseSlot) => inside.filter((d) => d.slot === slot).length;
  return {
    given: new Set(inside.map((d) => d.date)).size,
    of: daysBetween(from, period.to) + 1,
    slots: SLOT_ORDER.map((slot) => ({ slot, given: daysOf(slot) })).filter(
      ({ slot, given }) => given > 0 || medicine.times.some((time) => time === slot),
    ),
  };
}

/** For a medicine that's been removed: the period stops at the last day it was marked given. */
export function untilLastDose({ doses }: MedicineRecord, period: Period): Period {
  const last = doses
    .map((d) => d.date)
    .filter((date) => isIn(period, date))
    .sort()
    .at(-1);
  return { from: period.from, to: last ?? period.to };
}

export function wasGivenIn({ doses, shots }: MedicineRecord, period: Period): boolean {
  return [...doses, ...shots].some(({ date }) => isIn(period, date));
}
