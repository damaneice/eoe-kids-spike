import { countDays, isHard } from "./check-in";
import { addDays } from "./dates";
import { FOOD_GROUPS, type FoodGroup, type Meal } from "./food";
import type { CheckIn } from "./types";

/** "Pattern rules" in docs/handoff/1-plan.md. All of these need clinician review. */
export const DAYS_FOR_CLUES = 28;
const DAYS_EACH_WAY = 7;
/** Shared across the six groups, because they're all checked at once. */
const CLUE_CHANCE = 0.05 / FOOD_GROUPS.length;

/** So many hard days, out of so many days. */
export interface HardDays {
  hard: number;
  days: number;
}

export type ClueStrength = "ask" | "no-difference" | "not-enough";

export interface FoodClue {
  group: FoodGroup;
  strength: ClueStrength;
  withIt: HardDays;
  withoutIt: HardDays;
}

export interface FoodClues {
  /** Every day with a check-in. Clues wait until there are enough. */
  checkInDays: number;
  /** Check-in days that also have food written down. Only these can be compared. */
  comparedDays: number;
  /** Empty until there are enough check-in days. */
  clues: FoodClue[];
}

/** Running totals of log(n!), so big counts don't overflow. */
function logFactorials(most: number): number[] {
  const logs = [0];
  for (let n = 1; n <= most; n += 1) logs.push(logs[n - 1] + Math.log(n));
  return logs;
}

/** How often a gap at least this big would happen by chance: Fisher's exact test, two-sided. */
export function chanceOfGap(a: HardDays, b: HardDays): number {
  const all = a.days + b.days;
  const hard = a.hard + b.hard;
  const logs = logFactorials(all);
  const ways = (n: number, k: number) => logs[n] - logs[k] - logs[n - k];
  const chanceOf = (hardInA: number) =>
    Math.exp(ways(a.days, hardInA) + ways(b.days, hard - hardInA) - ways(all, hard));

  // A hair over, so rounding can't leave out a split that's exactly as likely.
  const seen = chanceOf(a.hard) * (1 + 1e-7);
  let total = 0;
  for (let x = Math.max(0, hard - b.days); x <= Math.min(a.days, hard); x += 1) {
    const chance = chanceOf(x);
    if (chance <= seen) total += chance;
  }
  return Math.min(1, total);
}

function strengthOf(withIt: HardDays, withoutIt: HardDays): ClueStrength {
  if (withIt.days < DAYS_EACH_WAY || withoutIt.days < DAYS_EACH_WAY) return "not-enough";
  const higher = withIt.hard / withIt.days > withoutIt.hard / withoutIt.days;
  return higher && chanceOfGap(withIt, withoutIt) < CLUE_CHANCE ? "ask" : "no-difference";
}

/**
 * Compares days each food group was eaten with days it wasn't. A day counts as hard if that day or
 * the next one was. A day with no food written down is left out, since nobody knows what was eaten.
 */
export function foodClues(checkIns: CheckIn[], meals: Meal[]): FoodClues {
  const eaten = new Map<string, Set<FoodGroup>>();
  for (const { date, groups } of meals) {
    eaten.set(date, new Set([...(eaten.get(date) ?? []), ...groups]));
  }
  const checkInDays = countDays(checkIns, () => true);
  const compared = [...new Set(checkIns.map((c) => c.date))].filter((day) => eaten.has(day));
  if (checkInDays < DAYS_FOR_CLUES) {
    return { checkInDays, comparedDays: compared.length, clues: [] };
  }

  const hardDates = new Set(checkIns.filter(isHard).map((c) => c.date));
  const isHardAfter = (day: string) => hardDates.has(day) || hardDates.has(addDays(day, 1));
  const count = (days: string[]): HardDays => ({
    hard: days.filter(isHardAfter).length,
    days: days.length,
  });

  const clues = FOOD_GROUPS.map((group) => {
    const withIt = count(compared.filter((day) => eaten.get(day)?.has(group)));
    const withoutIt = count(compared.filter((day) => !eaten.get(day)?.has(group)));
    return { group, withIt, withoutIt, strength: strengthOf(withIt, withoutIt) };
  });
  return { checkInDays, comparedDays: compared.length, clues };
}
