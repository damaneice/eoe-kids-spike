import type { WeeklyAnswerRepository } from "@/domain/repositories";
import type { WeeklyAnswer } from "@/domain/weekly";
import type { SqlDatabase } from "./sql-database";

type WeeklyAnswerRow = Omit<WeeklyAnswer, "changes"> & { changes: string };

export class SqliteWeeklyAnswerRepository implements WeeklyAnswerRepository {
  constructor(private readonly db: SqlDatabase) {}

  async list(childId: string): Promise<WeeklyAnswer[]> {
    const rows = await this.db.getAllAsync<WeeklyAnswerRow>(
      "SELECT week, amount, changes FROM weekly_answers WHERE child_id = ? ORDER BY week",
      [childId],
    );
    return rows.map((row) => ({
      ...row,
      changes: JSON.parse(row.changes) as WeeklyAnswer["changes"],
    }));
  }

  async save(childId: string, { week, amount, changes }: WeeklyAnswer): Promise<void> {
    await this.db.runAsync(
      "INSERT OR REPLACE INTO weekly_answers (child_id, week, amount, changes) VALUES (?, ?, ?, ?)",
      [childId, week, amount, JSON.stringify(changes)],
    );
  }
}
