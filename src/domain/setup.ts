import type { AgeGroup, Condition, OrNone, SetupAnswers } from "./types";

export const NO_ANSWERS: SetupAnswers = {
  diagnosis: null,
  signs: [],
  worries: [],
  tricks: [],
  stuckPastYear: null,
  care: [],
  conditions: [],
  severeAllergy: null,
  lastScope: null,
  nextScope: null,
  goal: null,
  reminder: null,
};

/** Answers in progress. Kept in memory only, so stopping part way saves nothing. */
export interface SetupDraft {
  name: string;
  ageGroup: AgeGroup | null;
  answers: SetupAnswers;
}

export const EMPTY_DRAFT: SetupDraft = { name: "", ageGroup: null, answers: NO_ANSWERS };

/** Adds or removes one choice. "None of these" clears the rest, and picking anything clears it. */
export function toggleChoice<T extends string>(
  picked: OrNone<T>[],
  choice: OrNone<T>,
): OrNone<T>[] {
  if (picked.includes(choice)) return picked.filter((x) => x !== choice);
  if (choice === "none") return ["none"];
  return [...picked.filter((x) => x !== "none"), choice];
}

/** Signs and tricks differ by age, so a new age clears them. */
export function withAgeGroup(draft: SetupDraft, ageGroup: AgeGroup): SetupDraft {
  if (draft.ageGroup === ageGroup) return draft;
  return { ...draft, ageGroup, answers: { ...draft.answers, signs: [], tricks: [] } };
}

/** The severe reaction question only applies while "Food allergies" is picked. */
export function withCondition(answers: SetupAnswers, choice: OrNone<Condition>): SetupAnswers {
  const conditions = toggleChoice(answers.conditions, choice);
  const severeAllergy = conditions.includes("food-allergies") ? answers.severeAllergy : null;
  return { ...answers, conditions, severeAllergy };
}

/** The choices without "None of these". */
export function realChoices<T extends string>(picked: OrNone<T>[]): T[] {
  return picked.filter((x): x is T => x !== "none");
}
