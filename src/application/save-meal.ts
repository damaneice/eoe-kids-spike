import { canEdit } from "@/domain/dates";
import { groupsOf, hasFood, type MealDetails, type MealDraft } from "@/domain/food";
import type { MealRepository } from "@/domain/repositories";
import type { LocalDate } from "@/domain/types";

function checked(draft: MealDraft, today: LocalDate): MealDetails {
  if (!hasFood(draft)) throw new Error("A meal needs a food.");
  if (!canEdit(draft.date, today)) throw new Error(`${draft.date} can't be changed.`);
  return {
    date: draft.date,
    meal: draft.meal,
    foods: draft.foods,
    other: draft.other.trim(),
    groups: groupsOf(draft),
    firstTime: draft.firstTime,
  };
}

/** Writes a meal in the food journal, or changes one. */
export class SaveMeal {
  constructor(private readonly meals: MealRepository) {}

  async add(childId: string, draft: MealDraft, today: LocalDate): Promise<void> {
    await this.meals.add(childId, checked(draft, today));
  }

  async change(id: string, draft: MealDraft, today: LocalDate): Promise<void> {
    await this.meals.change(id, checked(draft, today));
  }
}
