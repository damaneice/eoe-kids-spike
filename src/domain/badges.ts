import { daysBetween } from "./medicine";
import { DAYS_OF_NOTES_BADGES } from "./streak";
import type { Diary, LocalDate } from "./types";

/**
 * Badges are only for keeping notes and getting ready. Never add one for easy days, eating, diets
 * or doing anything a number of days in a row.
 */
export type BadgeId = "notes" | "lessons" | "plan" | "report" | "medicine" | "welcome-back";

/** Kept once earned, because what earned them can be undone. The other two only ever go up. */
export type KeptBadge = Exclude<BadgeId, "notes" | "lessons">;

/** The highest level earned. It's 1 for a badge with only one level. */
export type KeptBadges = Partial<Record<KeptBadge, number>>;

const LESSON_BADGES = [1, 6, 12];
const MEDICINE_BADGES = [1, 10, 25, 50, 100, 200, 365];

/** Check-ins more than this many days apart are a break. The owner hasn't confirmed the number. */
const BREAK_DAYS = 14;

function highest(levels: number[], count: number): number {
  return Math.max(0, ...levels.filter((level) => level <= count));
}

export function medicineLevel(daysGiven: number): number {
  return highest(MEDICINE_BADGES, daysGiven);
}

export function earnsLessonBadge(read: number): boolean {
  return LESSON_BADGES.includes(read);
}

/** Whether there's a check-in after a break anywhere in the diary. */
export function cameBack(diary: Diary): boolean {
  const days: LocalDate[] = [...new Set(diary.checkIns.map((c) => c.date))].sort();
  return days.some((day, i) => {
    const before = days[i - 1];
    return before !== undefined && daysBetween(before, day) > BREAK_DAYS;
  });
}

export interface Badge {
  id: BadgeId;
  /** Null until it's earned. */
  level: number | null;
  /** How many there are so far, for badges with levels. */
  count: number;
  /** The next level, or null if there isn't one. */
  next: number | null;
}

interface Earned {
  daysOfNotes: number;
  lessonsRead: number;
  daysGiven: number;
  /** Whether they have a medicine to mark given. The badge only shows if they do. */
  takesMedicine: boolean;
  kept: KeptBadges;
}

/** Every badge to show for a child. “Welcome back” stays out until it's earned. */
export function badgesOf({ daysOfNotes, lessonsRead, daysGiven, takesMedicine, kept }: Earned) {
  const levels = (id: BadgeId, steps: number[], count: number): Badge => ({
    id,
    level: highest(steps, count) || null,
    count,
    next: steps.find((step) => step > count) ?? null,
  });
  const single = (id: KeptBadge): Badge => ({
    id,
    level: kept[id] ?? null,
    count: 0,
    next: null,
  });

  const medicine = levels("medicine", MEDICINE_BADGES, daysGiven);
  const badges: Badge[] = [
    levels("notes", DAYS_OF_NOTES_BADGES, daysOfNotes),
    levels("lessons", LESSON_BADGES, lessonsRead),
    single("plan"),
    single("report"),
  ];
  if (takesMedicine || kept.medicine) {
    badges.push({ ...medicine, level: kept.medicine ?? medicine.level });
  }
  if (kept["welcome-back"]) badges.push(single("welcome-back"));
  return badges;
}
