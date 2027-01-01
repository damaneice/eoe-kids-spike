import { describe, expect, it } from "vitest";
import { badgesOf, cameBack, earnsLessonBadge, medicineLevel } from "./badges";
import { blankCheckIn } from "./check-in";
import { LESSONS, nextLesson } from "./lessons";

const none = { daysOfNotes: 0, lessonsRead: 0, daysGiven: 0, takesMedicine: true, kept: {} };
const ids = (earned: Parameters<typeof badgesOf>[0]) => badgesOf(earned).map((b) => b.id);
const find = (earned: Parameters<typeof badgesOf>[0], id: string) =>
  badgesOf(earned).find((b) => b.id === id);

describe("badges", () => {
  it("show the level earned and the next one", () => {
    expect(find({ ...none, daysOfNotes: 34 }, "notes")).toMatchObject({ level: 20, next: 50 });
    expect(find({ ...none, daysOfNotes: 365 }, "notes")).toMatchObject({ level: 365, next: null });
    expect(find(none, "lessons")).toMatchObject({ level: null, next: 1 });
  });

  it("hide Welcome back until it's earned, and Medicine if there isn't any", () => {
    expect(ids(none)).toEqual(["notes", "lessons", "plan", "report", "medicine"]);
    expect(ids({ ...none, takesMedicine: false })).not.toContain("medicine");
    expect(ids({ ...none, kept: { "welcome-back": 1 } })).toContain("welcome-back");
  });

  it("never lose one that was earned", () => {
    const kept = { medicine: 10, plan: 1 };
    expect(find({ ...none, daysGiven: 9, kept }, "medicine")).toMatchObject({ level: 10 });
    expect(find({ ...none, takesMedicine: false, kept }, "medicine")?.level).toBe(10);
    expect(find({ ...none, kept }, "plan")?.level).toBe(1);
  });

  it("come at the levels in the plan", () => {
    expect([0, 1, 9, 10, 24, 25].map(medicineLevel)).toEqual([0, 1, 1, 10, 10, 25]);
    expect([1, 2, 6, 11, 12].filter(earnsLessonBadge)).toEqual([1, 6, 12]);
  });
});

it("counts a check-in after more than two weeks as coming back", () => {
  const on = (...days: string[]) => ({
    checkIns: days.map((d) => blankCheckIn(d, "day")),
    daysOff: [],
  });
  expect(cameBack(on("2026-12-01"))).toBe(false);
  expect(cameBack(on("2026-12-01", "2026-12-15"))).toBe(false);
  expect(cameBack(on("2026-12-16", "2026-12-01"))).toBe(true);
});

it("opens the next unread lesson, then none", () => {
  expect(nextLesson([])).toBe("picky-or-more");
  expect(nextLesson(["picky-or-more", "feeling-better"])).toBe("hidden-tricks");
  expect(nextLesson([...LESSONS])).toBeUndefined();
});
