import { describe, expect, it } from "vitest";
import { foodsOutNow, NEW_PHASE, phaseProblem, type DietPhase } from "./diet";
import { dietTimeline } from "./diet-timeline";
import { NEW_VISIT, type Visit } from "./visits";

const TODAY = "2026-12-30";
const phase = (id: string, about: Partial<DietPhase>): DietPhase => ({
  ...NEW_PHASE,
  id,
  ...about,
});
const visit = (id: string, date: string): Visit => ({ ...NEW_VISIT, id, date });

describe("phaseProblem", () => {
  it("starts with no food and no dates picked", () => {
    expect(NEW_PHASE).toMatchObject({ foods: [], other: "", starts: null, ends: null });
    expect(phaseProblem(NEW_PHASE)).toBe("no-food");
    expect(phaseProblem({ ...NEW_PHASE, other: " \n" })).toBe("no-food");
  });

  it("needs only a food, picked or typed", () => {
    expect(phaseProblem({ ...NEW_PHASE, foods: ["milk"] })).toBeNull();
    expect(phaseProblem({ ...NEW_PHASE, other: "corn" })).toBeNull();
  });

  it("won't end before it starts, but can end the same day", () => {
    const milk = { ...NEW_PHASE, foods: ["milk" as const], starts: TODAY };
    expect(phaseProblem({ ...milk, ends: "2026-12-29" })).toBe("ends-before-start");
    expect(phaseProblem({ ...milk, ends: TODAY })).toBeNull();
    expect(phaseProblem({ ...milk, starts: null, ends: "2026-12-29" })).toBeNull();
  });
});

describe("foodsOutNow", () => {
  it("counts the first and last days, and a phase with no end", () => {
    const phases = [
      phase("a", { foods: ["wheat"], starts: "2026-12-01", ends: TODAY }),
      phase("b", { foods: ["milk"], other: " corn ", starts: TODAY }),
    ];
    expect(foodsOutNow(phases, TODAY)).toEqual({ groups: ["milk", "wheat"], others: ["corn"] });
  });

  it("leaves out phases that are over, coming, undated or bringing food back", () => {
    const phases = [
      phase("a", { foods: ["wheat"], starts: "2026-12-01", ends: "2026-12-29" }),
      phase("b", { foods: ["egg"], starts: "2026-12-31" }),
      phase("c", { foods: ["soy"] }),
      phase("d", { kind: "back-in", foods: ["fish"], starts: TODAY }),
    ];
    expect(foodsOutNow(phases, TODAY)).toEqual({ groups: [], others: [] });
  });

  it("stops saying a food is out while the plan is bringing it back", () => {
    const phases = [
      phase("a", { foods: ["milk", "egg"], other: "corn", starts: "2026-12-01" }),
      phase("b", { kind: "back-in", foods: ["milk"], other: "corn", starts: TODAY }),
    ];
    expect(foodsOutNow(phases, TODAY)).toEqual({ groups: ["egg"], others: [] });
  });
});

describe("dietTimeline", () => {
  const read = (diet: DietPhase[], visits: Visit[]) =>
    dietTimeline({ diet, visits }, TODAY).map(
      (s) => `${s.kind === "phase" ? s.phase.id : s.visit.id} ${s.status}`,
    );

  it("puts phases and visits in date order, with undated ones last", () => {
    const diet = [
      phase("back", { kind: "back-in" }),
      phase("out", { starts: "2026-11-09", ends: "2027-01-05" }),
      phase("first", { starts: "2026-10-01", ends: "2026-11-08" }),
      phase("then", { starts: "2027-02-01" }),
      phase("undated", {}),
    ];
    const visits = [visit("scope", "2027-01-06"), visit("old", "2026-10-21")];
    expect(read(diet, visits)).toEqual([
      "first done",
      "old done",
      "out now",
      "scope next",
      "then next",
      "back later",
      "undated later",
    ]);
  });

  it("calls a visit today now", () => {
    expect(read([], [visit("scope", TODAY)])).toEqual(["scope now"]);
  });

  it("leaves out visits from before the plan", () => {
    const visits = [visit("old", "2026-10-21"), visit("scope", "2027-01-06")];
    expect(read([phase("out", { starts: "2026-11-09" })], visits)).toEqual([
      "out now",
      "scope next",
    ]);
    expect(read([], visits)).toEqual(["scope next"]);
    expect(read([phase("coming", { starts: "2027-03-01" })], visits)).toEqual([
      "scope next",
      "coming next",
    ]);
  });

  it("is done after its end date, even with no start", () => {
    expect(read([phase("a", { ends: "2026-12-29" }), phase("b", { ends: TODAY })], [])).toEqual([
      "a done",
      "b later",
    ]);
  });
});
