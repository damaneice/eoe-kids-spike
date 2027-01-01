import { addDays } from "./dates";
import { daysBetween, type Medicine, type ShotSchedule, type ShotsLeft } from "./medicine";
import type { LocalDate } from "./types";

export type ShotStatus = "no-date" | "later" | "tomorrow" | "today" | "not-marked";

export function shotStatus(medicine: Medicine, today: LocalDate): ShotStatus {
  if (medicine.nextShot === null) return "no-date";
  const days = daysBetween(today, medicine.nextShot);
  if (days < 0) return "not-marked";
  if (days === 0) return "today";
  return days === 1 ? "tomorrow" : "later";
}

const DAYS_BETWEEN_SHOTS: Record<ShotSchedule, number | null> = {
  "every-week": 7,
  "every-2-weeks": 14,
  other: null,
};

/**
 * The next date after a shot given on its own day, by the schedule the family entered. This is the
 * only place the app works out a shot date. After a late, moved or missed shot it must never be
 * called: the family types the date they were given.
 */
export function nextAfterOnTime(
  shotDay: LocalDate,
  schedule: ShotSchedule | null,
): LocalDate | null {
  const days = schedule && DAYS_BETWEEN_SHOTS[schedule];
  return days ? addDays(shotDay, days) : null;
}

export function oneFewer(left: ShotsLeft | null): ShotsLeft | null {
  if (left === null) return null;
  return String(Math.max(0, Number(left) - 1)) as ShotsLeft;
}
