import { describe, expect, it } from "vitest";
import {
  NEW_MEDICINE,
  startMedicine,
  tidyMedicine,
  toggleTime,
  weekOn,
  type Medicine,
} from "./medicine";
import { nextAfterOnTime, oneFewer, shotStatus } from "./shots";

const TODAY = "2026-12-30";
const shot: Medicine = { ...NEW_MEDICINE, id: "a", name: "Dupixent", kind: "shot" };

describe("adding a medicine", () => {
  it("fills in only Eohilia's wait and rinse, from its label, starting at week 1", () => {
    expect(startMedicine({ name: "Eohilia", kind: "steroid" }, TODAY)).toEqual({
      ...NEW_MEDICINE,
      name: "Eohilia",
      kind: "steroid",
      wait: "30",
      afterWait: "rinse-and-spit",
      week: 1,
      weekAsOf: TODAY,
    });
    expect(startMedicine({ name: "Dupixent", kind: "shot" }, TODAY)).toEqual({
      ...NEW_MEDICINE,
      name: "Dupixent",
      kind: "shot",
    });
  });

  it("drops answers that belong to another kind", () => {
    const mixed = {
      ...shot,
      kind: "everyday" as const,
      wait: "30" as const,
      nextShot: TODAY,
      week: 3,
      weekAsOf: TODAY,
    };
    expect(tidyMedicine(mixed)).toMatchObject({
      wait: null,
      nextShot: null,
      week: null,
      weekAsOf: null,
      reminders: [],
    });
  });
});

describe("times and weeks", () => {
  it("keeps times in the order of the day", () => {
    expect(toggleTime(["bedtime"], "morning")).toEqual(["morning", "bedtime"]);
    expect(toggleTime(["morning", "bedtime"], "morning")).toEqual(["bedtime"]);
  });

  it("moves the week on every seven days", () => {
    const medicine = { week: 9, weekAsOf: "2026-12-01" };
    expect(weekOn(medicine, "2026-12-07")).toBe(9);
    expect(weekOn(medicine, "2026-12-08")).toBe(10);
    expect(weekOn({ week: null, weekAsOf: null }, TODAY)).toBeNull();
  });
});

describe("shots", () => {
  it.each([
    [null, "no-date"],
    ["2026-12-29", "not-marked"],
    ["2026-12-30", "today"],
    ["2026-12-31", "tomorrow"],
    ["2027-01-01", "later"],
  ])("%s is %s", (nextShot, status) => {
    expect(shotStatus({ ...shot, nextShot }, TODAY)).toBe(status);
  });

  it("moves on by the family's schedule, and leaves anything else blank", () => {
    expect(nextAfterOnTime(TODAY, "every-week")).toBe("2027-01-06");
    expect(nextAfterOnTime(TODAY, "every-2-weeks")).toBe("2027-01-13");
    expect(nextAfterOnTime(TODAY, "other")).toBeNull();
    expect(nextAfterOnTime(TODAY, null)).toBeNull();
  });

  it("never counts below none", () => {
    expect([oneFewer("2"), oneFewer("0"), oneFewer(null)]).toEqual(["1", "0", null]);
  });
});
