import { FOOD_GROUPS, type FoodMark, type FoodRecord } from "@/domain/food";
import type { FoodListRepository } from "@/domain/repositories";
import type { SqlDatabase } from "./sql-database";

export class SqliteFoodListRepository implements FoodListRepository {
  constructor(private readonly db: SqlDatabase) {}

  async get(childId: string): Promise<FoodRecord["lists"]> {
    const marks = await this.db.getAllAsync<FoodMark>(
      `SELECT list, food_group AS "group" FROM food_lists WHERE child_id = ?`,
      [childId],
    );
    const on = (list: FoodMark["list"]) =>
      FOOD_GROUPS.filter((group) => marks.some((m) => m.list === list && m.group === group));
    return { ask: on("ask"), confirmed: on("confirmed") };
  }

  async add(childId: string, mark: FoodMark): Promise<void> {
    await this.db.runAsync(
      "INSERT OR IGNORE INTO food_lists (child_id, list, food_group) VALUES (?, ?, ?)",
      [childId, mark.list, mark.group],
    );
  }

  async remove(childId: string, mark: FoodMark): Promise<void> {
    await this.db.runAsync(
      "DELETE FROM food_lists WHERE child_id = ? AND list = ? AND food_group = ?",
      [childId, mark.list, mark.group],
    );
  }
}
