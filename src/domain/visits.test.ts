import { describe, expect, it } from "vitest";
import { blankCheckIn } from "./check-in";
import { addDays } from "./dates";
import { streakOf } from "./streak";
import type { Diary } from "./types";
import {
  canUndoDayOff,
  comingVisits,
  NEW_VISIT,
  pastVisits,
  visitsSoon,
  withVisitDays,
  type Visit,
} from "./visits";

const TODAY = "2026-12-30";
const on = (...dates: string[]): Visit[] => dates.map((date) => ({ ...NEW_VISIT, id: date, date }));
const dates = (visits: Visit[]) => visits.map((v) => v.date);

describe("visits", () => {
  const visits = on("2027-01-14", "2026-04-08", TODAY, "2026-12-29", "2027-01-13");

  it("counts today as coming, soonest first", () => {
    expect(dates(comingVisits(visits, TODAY))).toEqual([TODAY, "2027-01-13", "2027-01-14"]);
  });

  it("shows past ones newest first", () => {
    expect(dates(pastVisits(visits, TODAY))).toEqual(["2026-12-29", "2026-04-08"]);
  });

  it("shows only the next 14 days on Today", () => {
    expect(dates(visitsSoon(visits, TODAY))).toEqual([TODAY, "2027-01-13"]);
  });
});

describe("withVisitDays", () => {
  const checkedIn = (...days: string[]): Diary => ({
    checkIns: days.map((date) => ({ ...blankCheckIn(date, "day"), level: "easy" })),
    daysOff: [],
  });
  const five = Array.from({ length: 5 }, (_, i) => addDays("2026-12-24", i));

  it("holds the streak without using a rest day or counting as a check-in", () => {
    const diary = checkedIn(...five, TODAY);
    expect(streakOf(diary, TODAY)).toMatchObject({ length: 6, restDays: 0 });
    const streak = streakOf(withVisitDays(diary, on("2026-12-29")), TODAY);
    expect(streak).toMatchObject({ length: 6, restDays: 1, total: 6 });
    expect(streak.markOf("2026-12-29")).toBe("scope");
  });

  it("lets a check-in that day win", () => {
    const streak = streakOf(withVisitDays(checkedIn(...five), on("2026-12-28")), "2026-12-28");
    expect(streak.markOf("2026-12-28")).toBe("done");
    expect(streak.total).toBe(5);
  });

  it("keeps a day the family marked, and adds each day once", () => {
    const diary: Diary = { checkIns: [], daysOff: [{ date: TODAY, kind: "sick" }] };
    const { daysOff } = withVisitDays(diary, on(TODAY, "2027-01-06", "2027-01-06"));
    expect(daysOff).toEqual([
      { date: TODAY, kind: "sick" },
      { date: "2027-01-06", kind: "scope" },
    ]);
    expect(diary.daysOff).toHaveLength(1);
  });
});

describe("canUndoDayOff", () => {
  it("is only for marks that would go away", () => {
    expect(canUndoDayOff({ date: TODAY, kind: "scope" }, on(TODAY))).toBe(false);
    expect(canUndoDayOff({ date: TODAY, kind: "sick" }, on(TODAY))).toBe(true);
    expect(canUndoDayOff({ date: TODAY, kind: "scope" }, on("2027-01-06"))).toBe(true);
  });
});
