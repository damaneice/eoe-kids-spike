import { daysBetween } from "./medicine";
import type { DayOff, Diary, LocalDate } from "./types";

export type VisitKind = "scope" | "stretching" | "both";

/** A scope or stretching visit, coming or past. All text is kept and shown exactly as typed. */
export interface VisitDetails {
  kind: VisitKind;
  date: LocalDate;
  /** The clinic's own instructions. */
  prep: string;
  questions: string;
  report: string;
  /** Text, never a number: the app doesn't interpret it. */
  eosinophils: string;
}

export interface Visit extends VisitDetails {
  id: string;
}

/** A visit while it's being filled in. The date starts blank and only the family picks it. */
export interface VisitDraft extends Omit<VisitDetails, "date"> {
  date: LocalDate | null;
}

export const NEW_VISIT: VisitDraft = {
  kind: "scope",
  date: null,
  prep: "",
  questions: "",
  report: "",
  eosinophils: "",
};

/** Visits today or later, soonest first. Today's is still coming until the day is over. */
export function comingVisits(visits: Visit[], today: LocalDate): Visit[] {
  return visits.filter((v) => v.date >= today).sort((a, b) => a.date.localeCompare(b.date));
}

/** Visits before today, newest first. */
export function pastVisits(visits: Visit[], today: LocalDate): Visit[] {
  return visits.filter((v) => v.date < today).sort((a, b) => b.date.localeCompare(a.date));
}

const SOON_DAYS = 14;

/** Visits in the next 14 days, today included, for Today. */
export function visitsSoon(visits: Visit[], today: LocalDate): Visit[] {
  return comingVisits(visits, today).filter((v) => daysBetween(today, v.date) <= SOON_DAYS);
}

/**
 * The diary with each visit's day marked as a scope day. Worked out every time and never stored,
 * so moving or removing a visit moves its mark. A check-in or a day the family marked wins.
 */
export function withVisitDays(diary: Diary, visits: Visit[]): Diary {
  const taken = new Set([...diary.checkIns, ...diary.daysOff].map((d) => d.date));
  const days = new Set(visits.map((v) => v.date).filter((date) => !taken.has(date)));
  const marks = [...days].map((date): DayOff => ({ date, kind: "scope" }));
  return { ...diary, daysOff: [...diary.daysOff, ...marks] };
}

/** A visit keeps its own day marked, so undoing a scope day there would change nothing. */
export function canUndoDayOff(dayOff: DayOff, visits: Visit[]): boolean {
  return dayOff.kind !== "scope" || !visits.some((v) => v.date === dayOff.date);
}
