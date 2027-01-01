import { addDays } from "./dates";
import type { DayOffKind, Diary, LocalDate } from "./types";

const CHECK_INS_PER_REST_DAY = 5;
const MOST_REST_DAYS = 3;

export type DayMark = "done" | "rest" | DayOffKind | "none";

export interface Streak {
  /** Check-in days in a row. Rest, sick and scope days hold it without adding to it. */
  length: number;
  restDays: number;
  /** Check-in days in total, ever. */
  total: number;
  markOf: (date: LocalDate) => DayMark;
}

/**
 * Works the whole streak out from the diary each time. Nothing is stored, so filling in a missed
 * day, or marking it sick, gives back the rest day it used.
 */
export function streakOf(diary: Diary, today: LocalDate): Streak {
  const done = new Set(diary.checkIns.map((c) => c.date).filter((d) => d <= today));
  const off = new Map(diary.daysOff.map((d) => [d.date, d.kind]));
  const rested = new Set<LocalDate>();
  const first = [...done].sort()[0];

  let length = 0;
  let restDays = 0;
  let total = 0;
  for (let day = first; day !== undefined && day <= today; day = addDays(day, 1)) {
    if (done.has(day)) {
      length += 1;
      total += 1;
      if (total % CHECK_INS_PER_REST_DAY === 0) restDays = Math.min(MOST_REST_DAYS, restDays + 1);
      continue;
    }
    // Today isn't missed until it's over.
    if (off.has(day) || day === today) continue;
    if (restDays > 0) {
      restDays -= 1;
      rested.add(day);
      continue;
    }
    length = 0;
  }

  const markOf = (date: LocalDate): DayMark => {
    if (done.has(date)) return "done";
    const kind = off.get(date);
    if (kind) return kind;
    return rested.has(date) ? "rest" : "none";
  };
  return { length, restDays, total, markOf };
}

export const DAYS_OF_NOTES_BADGES = [1, 5, 10, 20, 50, 100, 200, 365];

/** The badge for total days of notes. Never for days in a row, or for how eating went. */
export function earnsDaysOfNotesBadge(total: number): boolean {
  return DAYS_OF_NOTES_BADGES.includes(total);
}
