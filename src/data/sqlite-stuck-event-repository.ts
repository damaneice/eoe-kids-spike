import type { StuckEventRepository } from "@/domain/repositories";
import type { StuckCare, StuckDuration, StuckEnding, StuckEvent, Texture } from "@/domain/types";
import type { RowStamp, SqlDatabase } from "./sql-database";

interface StuckEventRow {
  child_id: string;
  date: string;
  ending: StuckEnding | null;
  duration: StuckDuration | null;
  foods: string;
  care: StuckCare | null;
}

export class SqliteStuckEventRepository implements StuckEventRepository {
  constructor(
    private readonly db: SqlDatabase,
    private readonly stamp: RowStamp,
  ) {}

  async list(childId: string): Promise<StuckEvent[]> {
    const rows = await this.db.getAllAsync<StuckEventRow>(
      `SELECT child_id, date, ending, duration, foods, care FROM stuck_events
       WHERE child_id = ? ORDER BY date, created_at, rowid`,
      [childId],
    );
    return rows.map((row) => ({
      childId: row.child_id,
      date: row.date,
      ending: row.ending,
      duration: row.duration,
      foods: JSON.parse(row.foods) as Texture[],
      care: row.care,
    }));
  }

  async add(event: StuckEvent): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO stuck_events (id, child_id, date, ending, duration, foods, care, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        this.stamp.newId(),
        event.childId,
        event.date,
        event.ending,
        event.duration,
        JSON.stringify(event.foods),
        event.care,
        this.stamp.now(),
      ],
    );
  }
}
