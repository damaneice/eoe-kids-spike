import type { Meal, MealDetails } from "@/domain/food";
import type { MealRepository } from "@/domain/repositories";
import type { RowStamp, SqlDatabase, SqlValue } from "./sql-database";

interface MealRow {
  id: string;
  date: string;
  meal: Meal["meal"];
  foods: string;
  other: string;
  food_groups: string;
  first_time: number;
}

function toMeal(row: MealRow): Meal {
  return {
    id: row.id,
    date: row.date,
    meal: row.meal,
    foods: JSON.parse(row.foods) as Meal["foods"],
    other: row.other,
    groups: JSON.parse(row.food_groups) as Meal["groups"],
    firstTime: row.first_time === 1,
  };
}

/** In the order `add` and `change` list the columns. */
function toValues(details: MealDetails): SqlValue[] {
  return [
    details.date,
    details.meal,
    JSON.stringify(details.foods),
    details.other,
    JSON.stringify(details.groups),
    details.firstTime ? 1 : 0,
  ];
}

export class SqliteMealRepository implements MealRepository {
  constructor(
    private readonly db: SqlDatabase,
    private readonly stamp: RowStamp,
  ) {}

  async list(childId: string): Promise<Meal[]> {
    const rows = await this.db.getAllAsync<MealRow>(
      "SELECT * FROM meals WHERE child_id = ? ORDER BY created_at, rowid",
      [childId],
    );
    return rows.map(toMeal);
  }

  async add(childId: string, details: MealDetails): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO meals (date, meal, foods, other, food_groups, first_time, id, child_id,
         created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [...toValues(details), this.stamp.newId(), childId, this.stamp.now()],
    );
  }

  async change(id: string, details: MealDetails): Promise<void> {
    await this.db.runAsync(
      `UPDATE meals SET date = ?, meal = ?, foods = ?, other = ?, food_groups = ?, first_time = ?
       WHERE id = ?`,
      [...toValues(details), id],
    );
  }

  async remove(id: string): Promise<void> {
    await this.db.runAsync("DELETE FROM meals WHERE id = ?", [id]);
  }
}
