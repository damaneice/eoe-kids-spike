import type { Dose } from "@/domain/medicine";
import type { DoseRepository } from "@/domain/repositories";
import type { SqlDatabase } from "./sql-database";

export class SqliteDoseRepository implements DoseRepository {
  constructor(private readonly db: SqlDatabase) {}

  list(medicineId: string): Promise<Dose[]> {
    return this.db.getAllAsync<Dose>(
      "SELECT medicine_id AS medicineId, date, slot FROM doses WHERE medicine_id = ? ORDER BY date",
      [medicineId],
    );
  }

  async daysGiven(childId: string): Promise<number> {
    const row = await this.db.getFirstAsync<{ days: number }>(
      `SELECT COUNT(DISTINCT doses.date) AS days FROM doses
       JOIN medicines ON medicines.id = doses.medicine_id WHERE medicines.child_id = ?`,
      [childId],
    );
    return row?.days ?? 0;
  }

  async add(dose: Dose): Promise<void> {
    await this.db.runAsync(
      "INSERT OR IGNORE INTO doses (medicine_id, date, slot) VALUES (?, ?, ?)",
      [dose.medicineId, dose.date, dose.slot],
    );
  }

  async remove(dose: Dose): Promise<void> {
    await this.db.runAsync("DELETE FROM doses WHERE medicine_id = ? AND date = ? AND slot = ?", [
      dose.medicineId,
      dose.date,
      dose.slot,
    ]);
  }
}
