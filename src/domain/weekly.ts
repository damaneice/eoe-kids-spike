import { addDays, atNoon } from "./dates";
import type { LocalDate } from "./types";

export type WeeklyAmount = "no" | "little" | "lot";
export type WeeklyChange =
  "different-food" | "skipped-party" | "didnt-eat-out" | "ate-alone" | "hard-at-school";

/** Whether EoE changed what, where or with whom the child ate that week. */
export interface WeeklyAnswer {
  /** The first day of the week it's about. */
  week: LocalDate;
  amount: WeeklyAmount;
  changes: WeeklyChange[];
}

/** The Sunday that starts the week a day is in, so an answer stays put as the days go by. */
export function weekOf(date: LocalDate): LocalDate {
  return addDays(date, -atNoon(date).getDay());
}
