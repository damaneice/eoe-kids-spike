import type { PlanRepository } from "@/domain/repositories";
import type { DoctorPlan } from "@/domain/types";
import type { RowStamp, SqlDatabase } from "./sql-database";

export class SqlitePlanRepository implements PlanRepository {
  constructor(
    private readonly db: SqlDatabase,
    private readonly stamp: RowStamp,
  ) {}

  async save(childId: string, plan: DoctorPlan): Promise<void> {
    await this.db.runAsync(
      `INSERT OR REPLACE INTO doctor_plans (child_id, words, doctor, phone, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
      [childId, plan.words, plan.doctor, plan.phone, this.stamp.now()],
    );
  }

  async remove(childId: string): Promise<void> {
    await this.db.runAsync("DELETE FROM doctor_plans WHERE child_id = ?", [childId]);
  }
}
