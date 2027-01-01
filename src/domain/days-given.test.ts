import { describe, expect, it } from "vitest";
import { daysGiven, untilLastDose, wasGivenIn } from "./days-given";
import { NEW_MEDICINE, type Dose, type MedicineRecord } from "./medicine";

const PERIOD = { from: "2026-11-19", to: "2026-12-30" };

function record(...given: [date: string, slot: Dose["slot"]][]): MedicineRecord {
  return {
    medicine: {
      ...NEW_MEDICINE,
      id: "m",
      name: "Eohilia",
      kind: "steroid",
      times: ["morning", "bedtime"],
    },
    doses: given.map(([date, slot]) => ({ medicineId: "m", date, slot })),
    shots: [],
  };
}

describe("daysGiven", () => {
  it("counts from the first day it was ever marked", () => {
    const marked = record(
      ["2026-12-21", "morning"],
      ["2026-12-21", "bedtime"],
      ["2026-12-23", "morning"],
    );
    expect(daysGiven(marked, PERIOD)).toEqual({
      given: 2,
      of: 10,
      slots: [
        { slot: "morning", given: 2 },
        { slot: "bedtime", given: 1 },
      ],
    });
  });

  it("counts the whole period if it was marked before then", () => {
    const marked = record(["2026-08-01", "morning"], ["2026-12-01", "morning"]);
    expect(daysGiven(marked, PERIOD)).toMatchObject({ given: 1, of: 42 });
  });

  it("has nothing to say about a medicine that was never marked", () => {
    expect(daysGiven(record(), PERIOD)).toBeNull();
  });

  it("stops counting a removed medicine after its last dose", () => {
    const marked = record(["2026-12-01", "morning"], ["2026-12-04", "morning"]);
    expect(daysGiven(marked, untilLastDose(marked, PERIOD))).toMatchObject({ given: 2, of: 4 });
  });

  it("knows if anything was given in the period", () => {
    expect(wasGivenIn(record(["2026-11-18", "morning"]), PERIOD)).toBe(false);
    expect(wasGivenIn(record(["2026-11-19", "morning"]), PERIOD)).toBe(true);
    const shot = { medicineId: "m", date: PERIOD.to, spot: null };
    expect(wasGivenIn({ ...record(), shots: [shot] }, PERIOD)).toBe(true);
  });
});
