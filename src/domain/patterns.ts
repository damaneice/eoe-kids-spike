import { countDays, isHard } from "./check-in";
import { addDays } from "./dates";
import { chanceOfGap, DAYS_FOR_CLUES } from "./food-clues";
import { realChoices } from "./setup";
import type { CheckIn, LocalDate, Texture } from "./types";

/** "Pattern rules" in docs/handoff/1-plan.md. All of these need clinician review. */
export const DAYS_FOR_CHANGE = DAYS_FOR_CLUES;
const LIKELY_CHANCE = 0.05;

const WEEKS = 6;
const DAYS_IN_WEEK = 7;

/** Both ends count. */
export interface Period {
  from: LocalDate;
  to: LocalDate;
}

/** Days with a check-in, and how many of them were hard or had eating tricks. */
export interface DayCounts {
  days: number;
  hard: number;
  tricks: number;
}

export interface Week extends DayCounts {
  starts: LocalDate;
}

export interface BeforeAndAfter {
  before: DayCounts;
  after: DayCounts;
}

export interface Patterns extends DayCounts {
  period: Period;
  /** Oldest first. */
  weeks: Week[];
  threwUp: number;
  /** Most days first. */
  textures: { texture: Texture; days: number }[];
  /** Fewer hard days but more tricks, if that's happening. */
  hiding: BeforeAndAfter | null;
}

/** Six whole weeks, ending today. The charts and the doctor report both cover these days. */
export function lastSixWeeks(today: LocalDate): Period {
  return { from: addDays(today, 1 - WEEKS * DAYS_IN_WEEK), to: today };
}

export function isIn(period: Period, date: LocalDate): boolean {
  return date >= period.from && date <= period.to;
}

function hasTricks(checkIn: CheckIn): boolean {
  return realChoices(checkIn.tricks).length > 0;
}

export function countIn(checkIns: CheckIn[], period: Period): DayCounts {
  const inside = checkIns.filter((c) => isIn(period, c.date));
  return {
    days: countDays(inside, () => true),
    hard: countDays(inside, isHard),
    tricks: countDays(inside, hasTricks),
  };
}

function add(weeks: DayCounts[]): DayCounts {
  const sum = (of: (week: DayCounts) => number) => weeks.reduce((all, w) => all + of(w), 0);
  return { days: sum((w) => w.days), hard: sum((w) => w.hard), tricks: sum((w) => w.tricks) };
}

export type Counted = "hard" | "tricks";

/** Which way the share of days went. No days on either side means it can't be said. */
export function direction({ before, after }: BeforeAndAfter, what: Counted): "up" | "down" | null {
  const change = after[what] / after.days - before[what] / before.days;
  if (change > 0) return "up";
  return change < 0 ? "down" : null;
}

/** False if the change could just be chance. */
export function isLikely({ before, after }: BeforeAndAfter, what: Counted): boolean {
  const counts = (side: DayCounts) => ({ hard: side[what], days: side.days });
  return chanceOfGap(counts(before), counts(after)) < LIKELY_CHANCE;
}

/** Compares the first three weeks with the last three. */
function tricksHidingTrouble(weeks: Week[]): BeforeAndAfter | null {
  if (add(weeks).days < DAYS_FOR_CHANGE) return null;
  const halves = { before: add(weeks.slice(0, WEEKS / 2)), after: add(weeks.slice(WEEKS / 2)) };
  const swapped = direction(halves, "hard") === "down" && direction(halves, "tricks") === "up";
  return swapped && isLikely(halves, "hard") && isLikely(halves, "tricks") ? halves : null;
}

function texturesIn(checkIns: CheckIn[]): Patterns["textures"] {
  return [...new Set(checkIns.flatMap((c) => c.textures))]
    .map((texture) => ({
      texture,
      days: countDays(checkIns, (c) => c.textures.includes(texture)),
    }))
    .sort((a, b) => b.days - a.days);
}

/** Everything the last six weeks of check-ins show. */
export function patternsOf(checkIns: CheckIn[], today: LocalDate): Patterns {
  const period = lastSixWeeks(today);
  const inside = checkIns.filter((c) => isIn(period, c.date));
  const weeks = Array.from({ length: WEEKS }, (_, i): Week => {
    const starts = addDays(period.from, i * DAYS_IN_WEEK);
    const week = { from: starts, to: addDays(starts, DAYS_IN_WEEK - 1) };
    return { starts, ...countIn(inside, week) };
  });
  return {
    period,
    weeks,
    ...add(weeks),
    threwUp: countDays(inside, (c) => c.signs.includes("threw-up")),
    textures: texturesIn(inside),
    hiding: tricksHidingTrouble(weeks),
  };
}
