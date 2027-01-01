import type { LocalDate } from "./types";

export function localDate(at: Date): LocalDate {
  const month = String(at.getMonth() + 1).padStart(2, "0");
  const day = String(at.getDate()).padStart(2, "0");
  return `${at.getFullYear()}-${month}-${day}`;
}

/** Noon, so a clock change can't push it into the day before or after. */
export function atNoon(date: LocalDate): Date {
  return new Date(`${date}T12:00:00`);
}

export function addDays(date: LocalDate, days: number): LocalDate {
  const at = atNoon(date);
  at.setDate(at.getDate() + days);
  return localDate(at);
}

const WEEK = 7;

/** The last seven days, oldest first, ending today. */
export function lastSevenDays(today: LocalDate): LocalDate[] {
  return Array.from({ length: WEEK }, (_, i) => addDays(today, i - WEEK + 1));
}

/** Days up to a week back can be added or fixed. */
export function canEdit(date: LocalDate, today: LocalDate): boolean {
  return date <= today && date >= addDays(today, -WEEK);
}
