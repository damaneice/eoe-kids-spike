import { describe, expect, it } from "vitest";
import { beforeAndAfter, type CareRecord } from "./before-after";
import { blankCheckIn } from "./check-in";
import { addDays } from "./dates";
import type { DietPhase } from "./diet";
import { NEW_MEDICINE, type MedicineRecord } from "./medicine";
import type { CheckIn } from "./types";
import type { Visit, VisitKind } from "./visits";

const TODAY = "2026-12-30";
const SWITCH = "2026-11-20";

interface Side {
  days: number;
  hard: number;
  tricks: number;
}

function run(first: string, { days, hard, tricks }: Side): CheckIn[] {
  return Array.from({ length: days }, (_, i) => ({
    ...blankCheckIn(addDays(first, i), "day"),
    level: i < hard ? "hard" : "easy",
    tricks: i < tricks ? ["tiny-bites"] : [],
  }));
}

/** Check-ins that end the day before the switch, and more that start on it. */
function around(before: Side, after: Side): CheckIn[] {
  return [...run(addDays(SWITCH, -before.days), before), ...run(SWITCH, after)];
}

function phase(change: Partial<DietPhase> = {}): DietPhase {
  const base = { id: "p", kind: "out" as const, foods: ["milk" as const], other: "", notes: "" };
  return { ...base, starts: SWITCH, ends: null, ...change };
}

function medicine(id: string, dates: string[]): MedicineRecord {
  return {
    medicine: { ...NEW_MEDICINE, id, name: id, kind: "everyday" },
    doses: dates.map((date) => ({ medicineId: id, date, slot: "today" })),
    shots: [],
  };
}

function visit(kind: VisitKind, date: string): Visit {
  return { id: date, kind, date, prep: "", questions: "", report: "", eosinophils: "" };
}

const BEFORE = { days: 30, hard: 18, tricks: 10 };
const AFTER = { days: 34, hard: 9, tricks: 24 };

function compare(change: Partial<CareRecord>) {
  const nothing = { diet: [], medicines: [], pastMedicines: [], visits: [] };
  return beforeAndAfter({ checkIns: around(BEFORE, AFTER), ...nothing, ...change }, TODAY);
}

describe("beforeAndAfter", () => {
  it("shows both counts, with the first day out counted as after", () => {
    expect(compare({ diet: [phase()] })).toMatchObject({
      since: { kind: "diet-started", date: SWITCH },
      before: BEFORE,
      after: AFTER,
      verdict: "fewer-hard-more-tricks",
      alsoChanged: [],
    });
  });

  it("needs 28 check-in days on each side", () => {
    const side = (days: number) => ({ days, hard: 0, tricks: 0 });
    const found = (before: number, after: number) =>
      compare({ checkIns: around(side(before), side(after)), diet: [phase()] });
    expect(found(27, 28)).toBeNull();
    expect(found(28, 27)).toBeNull();
    expect(found(28, 28)).not.toBeNull();
  });

  it("says what the change in hard days could mean", () => {
    const verdict = (hard: number, tricks: number) =>
      compare({ checkIns: around(BEFORE, { days: 34, hard, tricks }), diet: [phase()] })?.verdict;
    expect(verdict(18, 30)).toBe("chance");
    expect(verdict(9, 5)).toBe("fewer-hard");
    expect(verdict(9, 24)).toBe("fewer-hard-more-tricks");
    expect(verdict(32, 24)).toBe("more-hard");
  });

  it("only compares foods that are out now, with a date", () => {
    expect(compare({})).toBeNull();
    expect(compare({ checkIns: [], diet: [phase()] })).toBeNull();
    expect(compare({ diet: [phase({ kind: "back-in" })] })).toBeNull();
    expect(compare({ diet: [phase({ starts: null })] })).toBeNull();
    expect(compare({ diet: [phase({ ends: "2026-12-29" })] })).toBeNull();
    expect(compare({ diet: [phase({ ends: TODAY })] })).not.toBeNull();
    expect(compare({ diet: [phase({ starts: "2027-01-05" })] })).toBeNull();
  });

  it("counts a medicine from the first day it was marked given", () => {
    const given = medicine("Omeprazole", ["2026-12-01", SWITCH]);
    expect(compare({ medicines: [given] })).toMatchObject({
      since: { kind: "first-marked", date: SWITCH, medicine: { name: "Omeprazole" } },
      before: BEFORE,
    });
    const shot = {
      ...medicine("Dupixent", []),
      shots: [{ medicineId: "d", date: SWITCH, spot: null }],
    };
    expect(compare({ medicines: [shot] })?.since.date).toBe(SWITCH);
  });

  it("can't compare a medicine never marked, marked from the start, or removed", () => {
    expect(compare({ medicines: [medicine("A", [])] })).toBeNull();
    expect(compare({ medicines: [medicine("A", ["2026-10-22"])] })).toBeNull();
    expect(compare({ pastMedicines: [medicine("A", [SWITCH])] })).toBeNull();
  });

  it("uses the newest treatment that has enough days, and lists the other", () => {
    const newer = phase({ id: "new", starts: "2026-11-22" });
    const tooNew = medicine("A", ["2026-12-20"]);
    const found = compare({ diet: [phase(), newer], medicines: [tooNew] });
    expect(found?.since).toMatchObject({ date: "2026-11-22" });
    expect(found?.alsoChanged.map((c) => c.date)).toEqual([SWITCH, "2026-12-20"]);
  });

  it("lists everything else that changed since the second day of notes, oldest first", () => {
    const found = compare({
      diet: [
        phase(),
        phase({ id: "egg", starts: "2026-01-01", ends: "2026-11-01" }),
        phase({ id: "wheat", kind: "back-in", starts: "2026-12-05", ends: "2027-02-01" }),
      ],
      medicines: [medicine("From the start", ["2026-10-21"]), medicine("Same day", [SWITCH])],
      pastMedicines: [medicine("Gone", ["2026-11-03"])],
      visits: [visit("scope", "2026-11-10"), visit("both", "2026-12-10")],
    });
    expect(found?.since.kind).toBe("diet-started");
    expect(found?.alsoChanged.map((c) => [c.kind, c.date])).toEqual([
      ["diet-ended", "2026-11-01"],
      ["first-marked", "2026-11-03"],
      ["first-marked", SWITCH],
      ["diet-started", "2026-12-05"],
      ["stretching", "2026-12-10"],
    ]);
  });
});
