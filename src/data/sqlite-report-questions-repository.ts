import type { ReportQuestionsRepository } from "@/domain/repositories";
import type { SqlDatabase } from "./sql-database";

export class SqliteReportQuestionsRepository implements ReportQuestionsRepository {
  constructor(private readonly db: SqlDatabase) {}

  async get(childId: string): Promise<string> {
    const row = await this.db.getFirstAsync<{ words: string }>(
      "SELECT words FROM report_questions WHERE child_id = ?",
      [childId],
    );
    return row?.words ?? "";
  }

  async save(childId: string, words: string): Promise<void> {
    await this.db.runAsync(
      "INSERT OR REPLACE INTO report_questions (child_id, words) VALUES (?, ?)",
      [childId, words],
    );
  }
}
