import { describe, expect, it } from "vitest";
import { EMPTY_DRAFT, NO_ANSWERS, toggleChoice, withAgeGroup, withCondition } from "./setup";
import type { OrNone, Trick } from "./types";

describe("setup answers", () => {
  it("clears the rest for None of these, and clears None of these for the rest", () => {
    const some: OrNone<Trick>[] = ["tiny-bites", "coaxing"];
    expect(toggleChoice(some, "none")).toEqual(["none"]);
    expect(toggleChoice<Trick>(["none"], "coaxing")).toEqual(["coaxing"]);
    expect(toggleChoice(some, "coaxing")).toEqual(["tiny-bites"]);
  });

  it("clears signs and tricks only when the age changes", () => {
    const kid = withAgeGroup(EMPTY_DRAFT, "kid");
    const answered = { ...kid, answers: { ...kid.answers, signs: ["heartburn" as const] } };
    expect(withAgeGroup(answered, "kid")).toBe(answered);
    expect(withAgeGroup(answered, "baby").answers.signs).toEqual([]);
  });

  it("forgets the severe reaction answer when food allergies is unpicked", () => {
    const allergic = {
      ...withCondition(NO_ANSWERS, "food-allergies"),
      severeAllergy: "yes" as const,
    };
    expect(withCondition(allergic, "asthma").severeAllergy).toBe("yes");
    expect(withCondition(allergic, "food-allergies").severeAllergy).toBeNull();
    expect(withCondition(allergic, "none").severeAllergy).toBeNull();
  });
});
