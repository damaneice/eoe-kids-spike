import { describe, expect, it } from "vitest";
import { blankCheckIn } from "./check-in";
import { addDays, canEdit, lastSevenDays } from "./dates";
import { earnsDaysOfNotesBadge, streakOf } from "./streak";
import type { CheckIn, DayOff, LocalDate } from "./types";

const START = "2026-10-20";

/**
 * One letter a day from START: x checked in, - nothing, s sick, c scope. The last one is today.
 * The span crosses the November clock change.
 */
function read(days: string) {
  const checkIns: CheckIn[] = [];
  const daysOff: DayOff[] = [];
  const dates: LocalDate[] = [...days].map((_, i) => addDays(START, i));
  dates.forEach((date, i) => {
    const mark = days[i];
    if (mark === "x") checkIns.push({ ...blankCheckIn(date, "day"), level: "hard" });
    if (mark === "s") daysOff.push({ date, kind: "sick" });
    if (mark === "c") daysOff.push({ date, kind: "scope" });
  });
  const streak = streakOf({ checkIns, daysOff }, dates.at(-1) ?? START);
  return { ...streak, marks: dates.map(streak.markOf) };
}

describe("streakOf", () => {
  it.each([
    ["-", 0, 0],
    ["x", 1, 0],
    ["xxxx-", 4, 0], // today isn't missed yet
    ["xxxxx", 5, 1],
    ["xxxxx-x", 6, 0], // the rest day covers the gap
    ["xxxxx--x", 1, 0], // one rest day can't cover two
    ["xx-x", 1, 0],
    ["xxsscx", 3, 0], // days off hold it, and don't count as check-ins
    ["xxxxxs-x", 6, 0],
    ["xxxxxsx", 6, 1], // and don't use a rest day
    ["x".repeat(20), 20, 3], // never more than three saved
    ["x".repeat(20) + "---x", 21, 0],
    ["x".repeat(20) + "----x", 1, 0],
  ])("%s", (days, length, restDays) => {
    expect(read(days)).toMatchObject({ length, restDays });
  });

  it("marks the day a rest day covered", () => {
    expect(read("xxxxx-x").marks[5]).toBe("rest");
    expect(read("xx-x").marks[2]).toBe("none");
  });

  it("gives the rest day back when a missed day is marked sick or filled in", () => {
    expect(read("xxxxx-x").restDays).toBe(0);
    expect(read("xxxxxsx").restDays).toBe(1);
    expect(read("xxxxxxx").restDays).toBe(1);
  });

  it("counts day and evening once, and ignores days after today", () => {
    const checkIns = [
      { ...blankCheckIn(START, "day"), level: "easy" as const },
      { ...blankCheckIn(START, "evening"), level: "hard" as const },
      { ...blankCheckIn(addDays(START, 1), "day"), level: "easy" as const },
    ];
    expect(streakOf({ checkIns, daysOff: [] }, START)).toMatchObject({ length: 1, total: 1 });
  });

  it("gives badges for totals only", () => {
    expect([1, 2, 5, 20, 21].filter(earnsDaysOfNotesBadge)).toEqual([1, 5, 20]);
  });
});

describe("dates", () => {
  it("steps over clock changes and year ends", () => {
    expect(addDays("2026-10-31", 1)).toBe("2026-11-01");
    expect(addDays("2026-11-01", 1)).toBe("2026-11-02");
    expect(addDays("2027-03-14", 1)).toBe("2027-03-15");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("shows seven days and allows fixes up to a week back", () => {
    expect(lastSevenDays("2026-12-30")).toHaveLength(7);
    expect(lastSevenDays("2026-12-30")[0]).toBe("2026-12-24");
    expect(canEdit("2026-12-23", "2026-12-30")).toBe(true);
    expect(canEdit("2026-12-22", "2026-12-30")).toBe(false);
    expect(canEdit("2026-12-31", "2026-12-30")).toBe(false);
  });
});
