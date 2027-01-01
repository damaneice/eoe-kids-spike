import { describe, expect, it } from "vitest";
import { NO_ANSWERS } from "@/domain/setup";
import { eatingProfile } from "./eating-profile";

describe("eatingProfile", () => {
  it("matches the handoff's example (screen 43)", () => {
    expect(
      eatingProfile({
        ...NO_ANSWERS,
        diagnosis: "yes",
        signs: ["threw-up", "tummy-pain"],
        worries: ["fewer-foods"],
        tricks: ["lots-of-drinks", "very-slow-meal"],
        stuckPastYear: "once",
        care: ["acid-reducer"],
        conditions: ["asthma"],
        lastScope: "over-a-year",
        nextScope: "not-booked",
        goal: "ready-for-doctor",
      }),
    ).toEqual({
      ask: [
        "Food got stuck in the past year (once).",
        "What to do if food gets stuck. Ask for a plan you can add here.",
        "Eating fewer and fewer foods. Ask if a dietitian could help too.",
        "The tricks that make eating easier: lots of drinks, very slow meal.",
        "Whether another scope is needed, and when.",
      ],
      noticed: "Threw up, tummy pain, eating fewer and fewer foods.",
      easier: "Lots of drinks, very slow meal.",
      care: "Acid reducer (PPI).",
      goal: "Being ready for the doctor",
      severeAllergy: false,
    });
  });

  it("says nothing extra when everything was skipped or answered None", () => {
    const skipped = eatingProfile(NO_ANSWERS);
    expect(skipped.ask).toHaveLength(1);
    expect(skipped).toMatchObject({ noticed: "", easier: "", care: "", goal: "" });
    expect(
      eatingProfile({ ...NO_ANSWERS, signs: ["none"], worries: ["none"], tricks: ["none"] }),
    ).toEqual(skipped);
  });
});
