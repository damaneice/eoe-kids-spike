import { FOOD_GROUPS, type FoodGroup } from "./food";
import type { LocalDate } from "./types";

export type DietPhaseKind = "out" | "back-in";

/** One part of the care team's diet plan. The app never fills in foods or dates. */
export interface DietPhaseDetails {
  kind: DietPhaseKind;
  foods: FoodGroup[];
  /** A food that isn't one of the groups, as typed. */
  other: string;
  starts: LocalDate | null;
  ends: LocalDate | null;
  /** The care team's words, exactly as typed. */
  notes: string;
}

export interface DietPhase extends DietPhaseDetails {
  id: string;
}

/** Foods and dates start blank. Only the family fills them in, from the care team's plan. */
export const NEW_PHASE: DietPhaseDetails = {
  kind: "out",
  foods: [],
  other: "",
  starts: null,
  ends: null,
  notes: "",
};

export type PhaseProblem = "no-food" | "ends-before-start";

/** Why a phase can't be saved yet. Null when it can. */
export function phaseProblem(phase: DietPhaseDetails): PhaseProblem | null {
  if (phase.foods.length === 0 && phase.other.trim() === "") return "no-food";
  if (phase.starts && phase.ends && phase.ends < phase.starts) return "ends-before-start";
  return null;
}

/** With no start date there's no telling, so it isn't. */
export function isPhaseNow({ starts, ends }: DietPhaseDetails, today: LocalDate): boolean {
  return starts !== null && starts <= today && (ends === null || ends >= today);
}

export interface FoodsOut {
  groups: FoodGroup[];
  /** Foods that aren't one of the groups, in the family's words. */
  others: string[];
}

/** What the plan has out today. A food that's being brought back in today doesn't count. */
export function foodsOutNow(phases: DietPhase[], today: LocalDate): FoodsOut {
  const now = phases.filter((p) => isPhaseNow(p, today));
  const out = now.filter((p) => p.kind === "out");
  const back = now.filter((p) => p.kind === "back-in");
  const others = (from: DietPhase[]) => from.map((p) => p.other.trim()).filter(Boolean);
  return {
    groups: FOOD_GROUPS.filter(
      (g) => out.some((p) => p.foods.includes(g)) && !back.some((p) => p.foods.includes(g)),
    ),
    others: [...new Set(others(out))].filter((food) => !others(back).includes(food)),
  };
}
