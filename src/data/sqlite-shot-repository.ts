import type { ShotGiven } from "@/domain/medicine";
import type { AfterShot, ShotRepository } from "@/domain/repositories";
import type { RowStamp, SqlDatabase } from "./sql-database";

export class SqliteShotRepository implements ShotRepository {
  constructor(
    private readonly db: SqlDatabase,
    private readonly stamp: RowStamp,
  ) {}

  list(medicineId: string): Promise<ShotGiven[]> {
    return this.db.getAllAsync<ShotGiven>(
      `SELECT medicine_id AS medicineId, date, spot FROM shots_given
       WHERE medicine_id = ? ORDER BY date, created_at, rowid`,
      [medicineId],
    );
  }

  async record(shot: ShotGiven, after: AfterShot): Promise<void> {
    const now = this.stamp.now();
    await this.db.withTransactionAsync(async () => {
      await this.db.runAsync(
        "INSERT INTO shots_given (id, medicine_id, date, spot, created_at) VALUES (?, ?, ?, ?, ?)",
        [this.stamp.newId(), shot.medicineId, shot.date, shot.spot, now],
      );
      await this.db.runAsync(
        "UPDATE medicines SET next_shot = ?, shots_left = ?, updated_at = ? WHERE id = ?",
        [after.nextShot, after.shotsLeft, now, shot.medicineId],
      );
    });
  }
}
