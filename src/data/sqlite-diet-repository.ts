import type { DietPhase, DietPhaseDetails } from "@/domain/diet";
import type { DietRepository } from "@/domain/repositories";
import type { RowStamp, SqlDatabase, SqlValue } from "./sql-database";

type DietPhaseRow = Omit<DietPhase, "foods"> & { foods: string };

/** In the order `add` and `change` list the columns. */
function toValues(details: DietPhaseDetails): SqlValue[] {
  const { kind, foods, other, starts, ends, notes } = details;
  return [kind, JSON.stringify(foods), other, starts, ends, notes];
}

export class SqliteDietRepository implements DietRepository {
  constructor(
    private readonly db: SqlDatabase,
    private readonly stamp: RowStamp,
  ) {}

  async list(childId: string): Promise<DietPhase[]> {
    const rows = await this.db.getAllAsync<DietPhaseRow>(
      `SELECT id, kind, foods, other, starts, ends, notes FROM diet_phases WHERE child_id = ?
       ORDER BY created_at, rowid`,
      [childId],
    );
    return rows.map((row) => ({ ...row, foods: JSON.parse(row.foods) as DietPhase["foods"] }));
  }

  async add(childId: string, details: DietPhaseDetails): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO diet_phases (kind, foods, other, starts, ends, notes, id, child_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [...toValues(details), this.stamp.newId(), childId, this.stamp.now()],
    );
  }

  async change(id: string, details: DietPhaseDetails): Promise<void> {
    await this.db.runAsync(
      `UPDATE diet_phases SET kind = ?, foods = ?, other = ?, starts = ?, ends = ?, notes = ?
       WHERE id = ?`,
      [...toValues(details), id],
    );
  }

  async remove(id: string): Promise<void> {
    await this.db.runAsync("DELETE FROM diet_phases WHERE id = ?", [id]);
  }
}
