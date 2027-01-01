import { addDays, atNoon } from "@/domain/dates";
import type { LocalDate } from "@/domain/types";
import { dayWords } from "./strings";

function format(options: Intl.DateTimeFormatOptions) {
  const formatter = new Intl.DateTimeFormat("en-US", options);
  return (date: LocalDate) => formatter.format(atNoon(date));
}

/** Wednesday, December 30 */
export const longDay = format({ weekday: "long", month: "long", day: "numeric" });
/** Wed, Dec 30 */
export const shortDay = format({ weekday: "short", month: "short", day: "numeric" });
/** Wed, Dec 30, 2026 */
export const shortDayYear = format({
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});
/** Dec 30 */
export const monthDay = format({ month: "short", day: "numeric" });
/** Dec 30, 2026 */
export const monthDayYear = format({ month: "short", day: "numeric", year: "numeric" });
/** December 2026 */
export const monthYear = format({ month: "long", year: "numeric" });
/** Wed */
export const weekday = format({ weekday: "short" });
/** 30 */
export const dayNumber = format({ day: "numeric" });

/** Today, Yesterday, or Mon, Dec 28 */
export function relativeDay(date: LocalDate, today: LocalDate): string {
  if (date === today) return dayWords.today;
  return date === addDays(today, -1) ? dayWords.yesterday : shortDay(date);
}
