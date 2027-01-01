import type { CheckIn, LocalDate, StuckDetails, TimeOfDay } from "./types";

export const NO_STUCK_DETAILS: StuckDetails = {
  ending: null,
  duration: null,
  foods: [],
  care: null,
};

export function blankCheckIn(date: LocalDate, time: TimeOfDay): CheckIn {
  return {
    date,
    time,
    by: "parent",
    level: null,
    signs: [],
    vomitCount: 0,
    tricks: [],
    textures: [],
    food: "",
    stuck: null,
  };
}

export function findCheckIn(
  checkIns: CheckIn[],
  date: LocalDate,
  time: TimeOfDay,
): CheckIn | undefined {
  return checkIns.find((c) => c.date === date && c.time === time);
}

/** One picture or one sign is enough. */
export function canSave(checkIn: CheckIn): boolean {
  return checkIn.level !== null || checkIn.signs.length > 0;
}

/** Drops answers to questions that are no longer showing. */
export function tidy(checkIn: CheckIn): CheckIn {
  const { signs, textures } = checkIn;
  return {
    ...checkIn,
    vomitCount: signs.includes("threw-up") ? checkIn.vomitCount || 1 : 0,
    food: textures.length > 0 ? checkIn.food.trim() : "",
    stuck: signs.includes("stuck") ? checkIn.stuck : null,
  };
}

export function withSign(checkIn: CheckIn, sign: CheckIn["signs"][number]): CheckIn {
  if (checkIn.signs.includes(sign)) return checkIn;
  return tidy({ ...checkIn, signs: [...checkIn.signs, sign] });
}

export function withoutSign(checkIn: CheckIn, sign: CheckIn["signs"][number]): CheckIn {
  return tidy({ ...checkIn, signs: checkIn.signs.filter((s) => s !== sign) });
}

/** Copies the picture and tricks only. Signs such as throwing up are never copied. */
export function sameAs(before: CheckIn, date: LocalDate): CheckIn {
  return { ...blankCheckIn(date, "day"), level: before.level, tricks: before.tricks };
}

/** Needs clinician review: "Hard day" in docs/handoff/1-plan.md. */
export function isHard(checkIn: CheckIn): boolean {
  return (
    checkIn.level === "hard" ||
    checkIn.level === "refused" ||
    checkIn.signs.includes("threw-up") ||
    checkIn.signs.includes("stuck")
  );
}

/** Days with at least one check-in that fits. Day and evening together count once. */
export function countDays(checkIns: CheckIn[], fits: (checkIn: CheckIn) => boolean): number {
  return new Set(checkIns.filter(fits).map((c) => c.date)).size;
}

export function wasStuckOn(checkIns: CheckIn[], date: LocalDate): boolean {
  return checkIns.some((c) => c.date === date && c.signs.includes("stuck"));
}
