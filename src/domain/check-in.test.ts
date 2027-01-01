import { describe, expect, it } from "vitest";
import { blankCheckIn, canSave, countDays, isHard, sameAs, tidy, withSign } from "./check-in";
import { addDays } from "./dates";
import { finishMessage } from "./finish-message";
import type { CheckIn } from "./types";

const TODAY = "2026-12-30";

function entry(daysAgo: number, change: Partial<CheckIn> = {}): CheckIn {
  return { ...blankCheckIn(addDays(TODAY, -daysAgo), "day"), level: "slow", ...change };
}

describe("check-in", () => {
  it("needs a picture or a sign", () => {
    const blank = blankCheckIn(TODAY, "day");
    expect(canSave(blank)).toBe(false);
    expect(canSave({ ...blank, level: "easy" })).toBe(true);
    expect(canSave({ ...blank, signs: ["gagged"] })).toBe(true);
    expect(canSave({ ...blank, tricks: ["tiny-bites"] })).toBe(false);
  });

  it("copies yesterday's picture and tricks, never the signs or foods", () => {
    const before = entry(1, {
      signs: ["threw-up"],
      vomitCount: 2,
      tricks: ["tiny-bites"],
      textures: ["meat"],
      food: "steak",
      by: "teen",
    });
    expect(sameAs(before, TODAY)).toEqual({
      ...blankCheckIn(TODAY, "day"),
      level: "slow",
      tricks: ["tiny-bites"],
    });
  });

  it("starts the count at one and drops answers whose question is gone", () => {
    expect(withSign(entry(0), "threw-up").vomitCount).toBe(1);
    expect(tidy(entry(0, { vomitCount: 3, food: "steak" }))).toMatchObject({
      vomitCount: 0,
      food: "",
    });
  });

  it("follows the hard day rule", () => {
    expect(isHard(entry(0, { level: "hard" }))).toBe(true);
    expect(isHard(entry(0, { level: "refused" }))).toBe(true);
    expect(isHard(entry(0, { level: "easy", signs: ["threw-up"] }))).toBe(true);
    expect(isHard(entry(0, { level: "easy", signs: ["stuck"] }))).toBe(true);
    expect(isHard(entry(0, { level: "slow", signs: ["heartburn"] }))).toBe(false);
    const both = [entry(0, { level: "easy" }), entry(0, { time: "evening", level: "hard" })];
    expect(countDays(both, isHard)).toBe(1);
  });
});

describe("finishMessage", () => {
  const before = [
    entry(1, { level: "hard", tricks: ["tiny-bites"] }),
    entry(2, { signs: ["threw-up"] }),
    entry(8, { level: "hard", signs: ["threw-up"] }),
  ];
  const after = (change: Partial<CheckIn>, earlier = before) => {
    const saved = entry(0, change);
    return finishMessage(saved, [...earlier, saved], TODAY);
  };

  it("puts food stuck before everything else, even if only the other entry had it", () => {
    expect(after({ level: "easy", signs: ["stuck", "threw-up"] })).toEqual({ kind: "stuck" });
    const evening = entry(0, { time: "evening", level: "easy" });
    expect(finishMessage(evening, [entry(0, { signs: ["stuck"] }), evening], TODAY)).toEqual({
      kind: "stuck",
    });
  });

  it("counts only the last seven days", () => {
    expect(after({ level: "easy", signs: ["threw-up"], tricks: ["tiny-bites"] })).toEqual({
      kind: "threw-up",
      days: 2,
      of: 3,
    });
  });

  it("says both matter for an easy day with tricks", () => {
    expect(after({ level: "easy", tricks: ["tiny-bites", "coaxing"] })).toEqual({
      kind: "easy-with-tricks",
      tricks: 2,
    });
    expect(after({ level: "easy", tricks: ["none"] })).toEqual({ kind: "easy" });
  });

  it("then a trick used twice, then hard meals", () => {
    expect(after({ level: "hard", tricks: ["coaxing", "tiny-bites"] })).toEqual({
      kind: "trick",
      trick: "tiny-bites",
      days: 2,
      of: 3,
    });
    expect(after({ level: "refused" })).toEqual({ kind: "hard-meals", days: 2, of: 3 });
    expect(after({})).toEqual({ kind: "why-notes-help" });
  });

  it("never says 0 of n for a day just outside the seven", () => {
    const old = entry(7, { signs: ["threw-up"] });
    const calm = [entry(1), entry(2), entry(3), old];
    expect(finishMessage(old, calm, TODAY)).toEqual({ kind: "why-notes-help" });
  });

  it("gives no counts before three check-in days", () => {
    expect(after({ level: "hard", signs: ["threw-up"] }, [])).toEqual({ kind: "why-notes-help" });
    expect(after({ level: "easy", signs: ["gagged"] }, [])).toEqual({ kind: "why-notes-help" });
  });
});
