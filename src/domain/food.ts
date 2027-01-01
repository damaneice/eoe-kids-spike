import type { AgeGroup, LocalDate } from "./types";

/** Needs clinician review: question 28 in docs/handoff/4-clinician-questions.md. */
export type FoodGroup = "milk" | "egg" | "wheat" | "soy" | "nuts" | "fish";
export const FOOD_GROUPS: FoodGroup[] = ["milk", "egg", "wheat", "soy", "nuts", "fish"];

export type MealKind = "bottle" | "solids" | "breakfast" | "lunch" | "dinner" | "snack";

/**
 * The groups each food most likely has. Only a guess: the family checks the label and fixes it.
 * Needs clinician review: question 29 in docs/handoff/4-clinician-questions.md.
 */
export const FOODS = {
  "breast-milk": [],
  "regular-formula": ["milk"],
  "soy-formula": ["soy"],
  "special-formula": [],
  "baby-oatmeal": [],
  "sweet-potato": [],
  "peanut-puffs": ["nuts"],
  banana: [],
  yogurt: ["milk"],
  "scrambled-egg": ["egg"],
  milk: ["milk"],
  cheese: ["milk"],
  toast: ["wheat"],
  "mac-and-cheese": ["milk", "wheat"],
  "peanut-butter": ["nuts"],
  chicken: [],
  rice: [],
  "fish-sticks": ["fish", "wheat"],
  "cereal-with-milk": ["milk", "wheat"],
  pizza: ["milk", "wheat"],
  pasta: ["wheat"],
  "peanut-butter-sandwich": ["nuts", "wheat"],
  tofu: ["soy"],
  apple: [],
  shrimp: ["fish"],
  burger: ["wheat"],
  burrito: ["wheat", "milk"],
  smoothie: ["milk"],
  "protein-bar": [],
  eggs: ["egg"],
  sushi: ["fish", "soy"],
} satisfies Record<string, FoodGroup[]>;

export type Food = keyof typeof FOODS;

interface MealOptions {
  meals: MealKind[];
  foods: Food[];
}

const DAY_MEALS: MealKind[] = ["breakfast", "lunch", "dinner", "snack"];

/** What a family can tap at each age, in the order it's shown. */
export const MEAL_OPTIONS: Record<AgeGroup, MealOptions> = {
  baby: {
    meals: ["bottle", "solids", "snack"],
    foods: [
      "breast-milk",
      "regular-formula",
      "soy-formula",
      "special-formula",
      "baby-oatmeal",
      "banana",
      "sweet-potato",
      "yogurt",
      "scrambled-egg",
      "peanut-puffs",
    ],
  },
  toddler: {
    meals: DAY_MEALS,
    foods: [
      "milk",
      "yogurt",
      "cheese",
      "toast",
      "mac-and-cheese",
      "scrambled-egg",
      "peanut-butter",
      "chicken",
      "rice",
      "banana",
      "fish-sticks",
    ],
  },
  kid: {
    meals: DAY_MEALS,
    foods: [
      "cereal-with-milk",
      "pizza",
      "pasta",
      "cheese",
      "peanut-butter-sandwich",
      "scrambled-egg",
      "tofu",
      "chicken",
      "rice",
      "apple",
      "shrimp",
    ],
  },
  teen: {
    meals: DAY_MEALS,
    foods: [
      "cereal-with-milk",
      "pizza",
      "burger",
      "burrito",
      "pasta",
      "smoothie",
      "protein-bar",
      "eggs",
      "sushi",
      "chicken",
      "rice",
      "apple",
    ],
  },
};

/** One entry in the food journal. It never holds amounts, calories or scores. */
export interface MealDetails {
  date: LocalDate;
  /** Null if they didn't say. */
  meal: MealKind | null;
  foods: Food[];
  /** Anything not on the list, as typed. */
  other: string;
  groups: FoodGroup[];
  firstTime: boolean;
}

export interface Meal extends MealDetails {
  id: string;
}

/** `ask`: to bring up with the doctor. `confirmed`: triggers the doctor told the family about. */
export type FoodList = "ask" | "confirmed";

export interface FoodMark {
  list: FoodList;
  group: FoodGroup;
}

/** Everything written down about what one child eats. */
export interface FoodRecord {
  /** In the order they were added. */
  meals: Meal[];
  lists: Record<FoodList, FoodGroup[]>;
}

/** A meal while it's being filled in. Keeps the family's fixes apart from our guesses. */
export interface MealDraft extends Omit<MealDetails, "groups"> {
  added: FoodGroup[];
  removed: FoodGroup[];
}

function guessed(foods: Food[]): FoodGroup[] {
  return foods.flatMap((food): FoodGroup[] => FOODS[food]);
}

export function newMeal(date: LocalDate): MealDraft {
  return { date, meal: null, foods: [], other: "", firstTime: false, added: [], removed: [] };
}

export function draftOf({ groups, ...meal }: MealDetails): MealDraft {
  const guess = guessed(meal.foods);
  return {
    ...meal,
    added: groups.filter((g) => !guess.includes(g)),
    removed: FOOD_GROUPS.filter((g) => guess.includes(g) && !groups.includes(g)),
  };
}

/** What we guess from the foods, with the family's fixes on top. */
export function groupsOf(draft: MealDraft): FoodGroup[] {
  const has = [...guessed(draft.foods), ...draft.added];
  return FOOD_GROUPS.filter((g) => has.includes(g) && !draft.removed.includes(g));
}

export function toggleFood(draft: MealDraft, food: Food): MealDraft {
  if (draft.foods.includes(food)) {
    return { ...draft, foods: draft.foods.filter((f) => f !== food) };
  }
  const brings = guessed([food]);
  return {
    ...draft,
    foods: [...draft.foods, food],
    removed: draft.removed.filter((g) => !brings.includes(g)),
  };
}

export function toggleGroup(draft: MealDraft, group: FoodGroup): MealDraft {
  const added = draft.added.filter((g) => g !== group);
  const removed = draft.removed.filter((g) => g !== group);
  if (groupsOf(draft).includes(group)) return { ...draft, added, removed: [...removed, group] };
  return { ...draft, added: [...added, group], removed };
}

export function hasFood(draft: Pick<MealDraft, "foods" | "other">): boolean {
  return draft.foods.length > 0 || draft.other.trim() !== "";
}
