import { countDays, wasStuckOn } from "./check-in";
import { lastSevenDays } from "./dates";
import { realChoices } from "./setup";
import type { CheckIn, LocalDate, Trick } from "./types";

/** `days` of the last `of` check-in days. */
interface Counted {
  days: number;
  of: number;
}

export type FinishMessage =
  | { kind: "stuck" }
  | { kind: "easy-with-tricks"; tricks: number }
  | { kind: "easy" }
  | { kind: "why-notes-help" }
  | ({ kind: "threw-up" } & Counted)
  | ({ kind: "trick"; trick: Trick } & Counted)
  | ({ kind: "hard-meals" } & Counted);

const FEWEST_DAYS_FOR_COUNTS = 3;

/** Picks the one thing to say after a check-in, in the order 2-screen-rules.md gives. */
export function finishMessage(
  saved: CheckIn,
  checkIns: CheckIn[],
  today: LocalDate,
): FinishMessage {
  if (wasStuckOn(checkIns, saved.date)) return { kind: "stuck" };

  const week = lastSevenDays(today);
  const recent = checkIns.filter((c) => week.includes(c.date));
  const of = countDays(recent, () => true);
  const enough = of >= FEWEST_DAYS_FOR_COUNTS;
  const count = (fits: (c: CheckIn) => boolean): Counted => ({ days: countDays(recent, fits), of });

  if (saved.signs.includes("threw-up")) {
    const threwUp = count((c) => c.signs.includes("threw-up"));
    // A day exactly a week back can be fixed, but isn't one of the last seven.
    if (!enough || threwUp.days === 0) return { kind: "why-notes-help" };
    return { kind: "threw-up", ...threwUp };
  }

  const tricks = realChoices(saved.tricks);
  if (saved.level === "easy" && tricks.length > 0) {
    return { kind: "easy-with-tricks", tricks: tricks.length };
  }
  if (saved.level === "easy" && saved.signs.length === 0) return { kind: "easy" };
  if (!enough) return { kind: "why-notes-help" };

  const [top] = tricks
    .map((trick) => ({ trick, ...count((c) => c.tricks.includes(trick)) }))
    .sort((a, b) => b.days - a.days);
  if (top && top.days >= 2) return { kind: "trick", ...top };

  const hardMeals = count((c) => c.level === "hard" || c.level === "refused");
  if (hardMeals.days >= 2) return { kind: "hard-meals", ...hardMeals };
  return { kind: "why-notes-help" };
}
