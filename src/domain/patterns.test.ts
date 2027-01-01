import { describe, expect, it } from "vitest";
import { blankCheckIn } from "./check-in";
import { addDays } from "./dates";
import { lastSixWeeks, patternsOf } from "./patterns";
import type { CheckIn } from "./types";

const TODAY = "2026-12-30";
const { from: START } = lastSixWeeks(TODAY);

interface Half {
  days: number;
  hard: number;
  tricks: number;
}

function checkIn(day: number, change: Partial<CheckIn> = {}): CheckIn {
  return { ...blankCheckIn(addDays(START, day), "day"), level: "easy", ...change };
}

/** A run of days from `first`, with the hard ones and the ones with tricks at its start. */
function run(first: number, { days, hard, tricks }: Half): CheckIn[] {
  return Array.from({ length: days }, (_, i) =>
    checkIn(first + i, {
      level: i < hard ? "hard" : "easy",
      tricks: i < tricks ? ["tiny-bites"] : ["none"],
    }),
  );
}

function hiding(before: Half, after: Half) {
  return patternsOf([...run(0, before), ...run(21, after)], TODAY).hiding;
}

describe("weeks", () => {
  it("covers six whole weeks ending today", () => {
    expect(lastSixWeeks(TODAY)).toEqual({ from: "2026-11-19", to: TODAY });
    expect(patternsOf([], TODAY).weeks.map((w) => w.starts)).toEqual([
      "2026-11-19",
      "2026-11-26",
      "2026-12-03",
      "2026-12-10",
      "2026-12-17",
      "2026-12-24",
    ]);
  });

  it("puts each day in its own week, and leaves out days before and after", () => {
    const days = [-1, 0, 6, 7, 41, 42].map((day) => checkIn(day, { level: "hard" }));
    const { weeks, days: total, hard } = patternsOf(days, TODAY);
    expect(weeks.map((w) => w.days)).toEqual([2, 1, 0, 0, 0, 1]);
    expect([total, hard]).toEqual([4, 4]);
  });

  it("isn't moved by the clocks changing", () => {
    const { weeks } = patternsOf([], "2026-11-10");
    expect(weeks.map((w) => w.starts)).toContain("2026-11-04");
    expect(weeks[0].starts).toBe("2026-09-30");
  });

  it("counts a day once, and as hard if either entry is", () => {
    const { days, hard, tricks } = patternsOf(
      [checkIn(0, { tricks: ["none"] }), checkIn(0, { time: "evening", signs: ["stuck"] })],
      TODAY,
    );
    expect({ days, hard, tricks }).toEqual({ days: 1, hard: 1, tricks: 0 });
  });
});

describe("tricks", () => {
  it("doesn't count “None of these”, or a skipped question", () => {
    const answers: CheckIn["tricks"][] = [["none"], [], ["tiny-bites"], ["coaxing", "tiny-bites"]];
    expect(
      patternsOf(
        answers.map((tricks, i) => checkIn(i, { tricks })),
        TODAY,
      ).tricks,
    ).toBe(2);
  });
});

describe("also noted", () => {
  it("counts days thrown up and textures, most days first", () => {
    const found = patternsOf(
      [
        checkIn(0, { signs: ["threw-up"], vomitCount: 3, textures: ["bread"] }),
        checkIn(0, { time: "evening", signs: ["threw-up"], textures: ["bread", "meat"] }),
        checkIn(1, { textures: ["meat"] }),
        checkIn(-3, { signs: ["threw-up"], textures: ["rice"] }),
      ],
      TODAY,
    );
    expect(found.threwUp).toBe(1);
    expect(found.textures).toEqual([
      { texture: "meat", days: 2 },
      { texture: "bread", days: 1 },
    ]);
  });
});

describe("tricks hiding trouble", () => {
  it("is caught, with its counts", () => {
    const before = { days: 16, hard: 13, tricks: 4 };
    const after = { days: 18, hard: 4, tricks: 14 };
    expect(hiding(before, after)).toEqual({ before, after });
  });

  it("isn't pointed out before 28 check-in days", () => {
    const before = { days: 14, hard: 14, tricks: 0 };
    expect(hiding(before, { days: 13, hard: 0, tricks: 13 })).toBeNull();
    expect(hiding(before, { days: 14, hard: 0, tricks: 14 })).not.toBeNull();
  });

  it("doesn't count days from before the six weeks", () => {
    const old = run(-30, { days: 20, hard: 20, tricks: 0 });
    const recent = [
      ...run(0, { days: 14, hard: 14, tricks: 0 }),
      ...run(21, { days: 13, hard: 0, tricks: 13 }),
    ];
    expect(patternsOf([...old, ...recent], TODAY).hiding).toBeNull();
  });

  it("needs both changes, and neither can be chance", () => {
    const before = { days: 16, hard: 13, tricks: 4 };
    expect(hiding(before, { days: 18, hard: 4, tricks: 4 })).toBeNull();
    expect(hiding(before, { days: 18, hard: 13, tricks: 14 })).toBeNull();
    expect(hiding(before, { days: 18, hard: 4, tricks: 6 })).toBeNull();
    expect(hiding({ ...before, hard: 4 }, { days: 18, hard: 16, tricks: 14 })).toBeNull();
    expect(hiding({ ...before, tricks: 14 }, { days: 18, hard: 4, tricks: 4 })).toBeNull();
  });

  it("needs check-ins in both halves", () => {
    const none = { days: 0, hard: 0, tricks: 0 };
    const all = [...run(0, { days: 21, hard: 21, tricks: 0 }), ...run(21, none)];
    expect(patternsOf(all, TODAY).hiding).toBeNull();
  });
});
