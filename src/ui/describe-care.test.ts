import { expect, it } from "vitest";
import type { DietPhase } from "@/domain/diet";
import { NEW_MEDICINE } from "@/domain/medicine";
import { changeQuestion, describeChange } from "./describe-care";

const date = "2026-12-01";
const phase: DietPhase = {
  id: "p",
  kind: "out",
  foods: ["milk", "egg"],
  other: "Goat’s Milk",
  starts: date,
  ends: null,
  notes: "",
};

it("asks about a food in the diet plan", () => {
  expect(changeQuestion({ kind: "diet-started", date, phase })).toBe(
    "What changed since milk and dairy, egg, Goat’s Milk came out?",
  );
});

it("never says a medicine started, only when it was first marked", () => {
  const medicine = { ...NEW_MEDICINE, id: "m", name: "Dupixent", kind: "shot" as const };
  expect(changeQuestion({ kind: "first-marked", date, medicine })).toBe(
    "What changed since Dupixent was first marked given?",
  );
});

it("says what else changed", () => {
  const backIn = { ...phase, kind: "back-in" as const, foods: ["wheat" as const], other: "" };
  expect(describeChange({ kind: "diet-started", date, phase: backIn })).toBe("Wheat came back in");
  expect(describeChange({ kind: "diet-ended", date, phase: { ...backIn, kind: "out" } })).toBe(
    "Foods out (wheat) ended",
  );
});
