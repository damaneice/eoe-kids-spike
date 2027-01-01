import type { DayOffRepository } from "@/domain/repositories";
import type { DayOff, LocalDate } from "@/domain/types";
import type { SqlDatabase } from "./sql-database";

export class SqliteDayOffRepository implements DayOffRepository {
  constructor(private readonly db: SqlDatabase) {}

  list(childId: string): Promise<DayOff[]> {
    return this.db.getAllAsync<DayOff>(
      "SELECT date, kind FROM days_off WHERE child_id = ? ORDER BY date",
      [childId],
    );
  }

  async save(childId: string, dayOff: DayOff): Promise<void> {
    await this.db.runAsync(
      "INSERT OR REPLACE INTO days_off (child_id, date, kind) VALUES (?, ?, ?)",
      [childId, dayOff.date, dayOff.kind],
    );
  }

  async remove(childId: string, date: LocalDate): Promise<void> {
    await this.db.runAsync("DELETE FROM days_off WHERE child_id = ? AND date = ?", [childId, date]);
  }
}
