import type { VisitRepository } from "@/domain/repositories";
import type { Visit, VisitDetails } from "@/domain/visits";
import type { RowStamp, SqlDatabase, SqlValue } from "./sql-database";

/** In the order `add` and `change` list the columns. */
function toValues(details: VisitDetails): SqlValue[] {
  const { kind, date, prep, questions, report, eosinophils } = details;
  return [kind, date, prep, questions, report, eosinophils];
}

export class SqliteVisitRepository implements VisitRepository {
  constructor(
    private readonly db: SqlDatabase,
    private readonly stamp: RowStamp,
  ) {}

  list(childId: string): Promise<Visit[]> {
    return this.db.getAllAsync<Visit>(
      `SELECT id, kind, date, prep, questions, report, eosinophils FROM visits WHERE child_id = ?
       ORDER BY date, created_at, rowid`,
      [childId],
    );
  }

  async add(childId: string, details: VisitDetails): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO visits (kind, date, prep, questions, report, eosinophils, id, child_id,
         created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [...toValues(details), this.stamp.newId(), childId, this.stamp.now()],
    );
  }

  async change(id: string, details: VisitDetails): Promise<void> {
    await this.db.runAsync(
      `UPDATE visits SET kind = ?, date = ?, prep = ?, questions = ?, report = ?, eosinophils = ?
       WHERE id = ?`,
      [...toValues(details), id],
    );
  }

  async remove(id: string): Promise<void> {
    await this.db.runAsync("DELETE FROM visits WHERE id = ?", [id]);
  }
}
