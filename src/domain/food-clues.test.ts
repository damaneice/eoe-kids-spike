import { describe, expect, it } from "vitest";
import { blankCheckIn } from "./check-in";
import { addDays } from "./dates";
import type { FoodGroup, Meal } from "./food";
import { chanceOfGap, foodClues } from "./food-clues";
import type { CheckIn, Level } from "./types";

const START = "2026-09-01";

function checkIn(day: number, level: Level): CheckIn {
  return { ...blankCheckIn(addDays(START, day), "day"), level };
}

function meal(day: number, groups: FoodGroup[]): Meal {
  return {
    id: String(day),
    date: addDays(START, day),
    meal: null,
    foods: ["rice"],
    other: "",
    groups,
    firstTime: false,
  };
}

interface Split {
  /** Hard days with milk, days with milk, hard days without, days without. */
  counts: [number, number, number, number];
}

/** Every other day, so a hard day never counts against the day before it. */
function diary({ counts: [hardWith, daysWith, hardWithout, daysWithout] }: Split) {
  const days = [
    ...Array.from({ length: daysWith }, (_, i) => ({ milk: true, hard: i < hardWith })),
    ...Array.from({ length: daysWithout }, (_, i) => ({ milk: false, hard: i < hardWithout })),
  ];
  return {
    checkIns: days.map((d, i) => checkIn(i * 2, d.hard ? "hard" : "easy")),
    meals: days.map((d, i) => meal(i * 2, d.milk ? ["milk"] : [])),
  };
}

function milk(split: Split) {
  const { checkIns, meals } = diary(split);
  return foodClues(checkIns, meals).clues.find((c) => c.group === "milk");
}

describe("chanceOfGap", () => {
  it("matches known answers for Fisher's exact test", () => {
    // Fisher's own tea-tasting table, and a table with published p-value 0.002759.
    expect(chanceOfGap({ hard: 3, days: 4 }, { hard: 1, days: 4 })).toBeCloseTo(0.485714, 5);
    expect(chanceOfGap({ hard: 1, days: 10 }, { hard: 11, days: 14 })).toBeCloseTo(0.002759, 5);
  });

  it("is 1 when there's no gap, and the same either way round", () => {
    expect(chanceOfGap({ hard: 5, days: 10 }, { hard: 5, days: 10 })).toBeCloseTo(1, 8);
    expect(chanceOfGap({ hard: 0, days: 9 }, { hard: 0, days: 0 })).toBe(1);
    const a = { hard: 16, days: 22 };
    const b = { hard: 1, days: 12 };
    expect(chanceOfGap(a, b)).toBeCloseTo(chanceOfGap(b, a), 10);
  });

  it("copes with years of notes", () => {
    const chance = chanceOfGap({ hard: 900, days: 2000 }, { hard: 850, days: 1900 });
    expect(chance).toBeGreaterThan(0.5);
    expect(chance).toBeLessThanOrEqual(1);
  });
});

describe("foodClues", () => {
  it("shows a food that stands out, with its counts", () => {
    expect(milk({ counts: [16, 22, 1, 12] })).toEqual({
      group: "milk",
      strength: "ask",
      withIt: { hard: 16, days: 22 },
      withoutIt: { hard: 1, days: 12 },
    });
  });

  it("says nothing before 28 check-in days", () => {
    const { checkIns, meals } = diary({ counts: [14, 14, 0, 13] });
    expect(foodClues(checkIns, meals)).toEqual({ checkInDays: 27, comparedDays: 27, clues: [] });
    expect(milk({ counts: [14, 14, 0, 14] })?.strength).toBe("ask");
  });

  it("needs 7 days with the food and 7 without", () => {
    expect(milk({ counts: [6, 6, 0, 30] })?.strength).toBe("not-enough");
    expect(milk({ counts: [7, 7, 0, 30] })?.strength).toBe("ask");
    expect(milk({ counts: [30, 30, 0, 6] })?.strength).toBe("not-enough");
    expect(milk({ counts: [30, 30, 0, 7] })?.strength).toBe("ask");
  });

  it("doesn't point at a food that goes with fewer hard days", () => {
    expect(milk({ counts: [1, 12, 16, 22] })?.strength).toBe("no-difference");
  });

  it("allows for checking six groups at once", () => {
    // Chance is about 0.02: enough for one food on its own, but not for one of six.
    expect(chanceOfGap({ hard: 9, days: 14 }, { hard: 2, days: 14 })).toBeLessThan(0.05);
    expect(milk({ counts: [9, 14, 2, 14] })?.strength).toBe("no-difference");
  });

  it("counts a day as hard if the next day was, and a day and evening once", () => {
    const { checkIns, meals } = diary({ counts: [0, 14, 0, 14] });
    const later = [
      checkIn(1, "refused"),
      { ...checkIn(4, "easy"), time: "evening" as const, signs: ["threw-up" as const] },
      { ...checkIn(4, "easy"), signs: ["stuck" as const] },
    ];
    const found = foodClues(
      [...checkIns.filter((c) => c.date !== addDays(START, 4)), ...later],
      meals,
    );
    expect(found.checkInDays).toBe(29);
    expect(found.clues[0].withIt).toEqual({ hard: 2, days: 14 });
  });

  it("leaves out days with no food written down, and food on days with no check-in", () => {
    const { checkIns, meals } = diary({ counts: [16, 22, 1, 12] });
    const noFood = Array.from({ length: 20 }, (_, i) => checkIn(200 + i * 2, "hard"));
    const noCheckIn = Array.from({ length: 20 }, (_, i) => meal(300 + i, ["milk"]));
    const found = foodClues([...checkIns, ...noFood], [...meals, ...noCheckIn]);
    expect(found).toMatchObject({ checkInDays: 54, comparedDays: 34 });
    expect(found.clues[0]).toMatchObject({ withIt: { days: 22 }, withoutIt: { days: 12 } });
  });

  it("joins up a day's meals", () => {
    const { checkIns, meals } = diary({ counts: [0, 14, 0, 14] });
    const found = foodClues(checkIns, [...meals, meal(0, ["egg"]), meal(0, ["milk"])]);
    expect(found.clues.map((c) => c.withIt.days)).toEqual([14, 1, 0, 0, 0, 0]);
  });
});
