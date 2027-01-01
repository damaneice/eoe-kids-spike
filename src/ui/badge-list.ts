import { badgesOf, type Badge } from "@/domain/badges";
import type { ChildRecord, SharedRecord } from "@/family";
import { badges as words } from "./strings";

/** The badges to show for a child, earned or not. */
export function badgesFor(record: ChildRecord, shared: SharedRecord): Badge[] {
  const { diary, medicines, daysGiven, badges } = record;
  return badgesOf({
    daysOfNotes: new Set(diary.checkIns.map((c) => c.date)).size,
    lessonsRead: shared.lessonsRead.length,
    daysGiven,
    takesMedicine: medicines.some((m) => m.medicine.kind !== "shot"),
    kept: badges,
  });
}

/** What's been done so far, and the next step. Never what's missing or lost. */
export function badgeLine({ id, level, count, next }: Badge): string {
  if (id === "welcome-back") return words.earned[id];
  if (id === "plan" || id === "report") return level ? words.earned[id] : words.start[id];
  if (count === 0) return words.start[id];
  const so = words.counts[id](count);
  return next ? `${so}. ${words.next(next)}` : `${so}.`;
}
