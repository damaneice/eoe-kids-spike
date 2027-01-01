import type { LessonId } from "@/domain/lessons";
import type { LessonRepository } from "@/domain/repositories";
import type { SqlDatabase } from "./sql-database";

export class SqliteLessonRepository implements LessonRepository {
  constructor(private readonly db: SqlDatabase) {}

  async read(): Promise<LessonId[]> {
    const rows = await this.db.getAllAsync<{ lesson: LessonId }>(
      "SELECT lesson FROM lessons_read ORDER BY rowid",
      [],
    );
    return rows.map((row) => row.lesson);
  }

  async markRead(lesson: LessonId): Promise<void> {
    await this.db.runAsync("INSERT OR IGNORE INTO lessons_read (lesson) VALUES (?)", [lesson]);
  }
}
