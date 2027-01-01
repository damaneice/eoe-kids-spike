import type { ChildRepository } from "@/domain/repositories";
import { NO_ANSWERS } from "@/domain/setup";
import type { AgeGroup, Child, ChildDetails, SetupAnswers } from "@/domain/types";
import type { RowStamp, SqlDatabase } from "./sql-database";

interface ChildRow {
  id: string;
  name: string;
  age_group: AgeGroup;
  answers: string;
  words: string | null;
  doctor: string | null;
  phone: string | null;
}

function toChild(row: ChildRow): Child {
  // Questions added after this child was set up read as skipped.
  const answers = { ...NO_ANSWERS, ...(JSON.parse(row.answers) as Partial<SetupAnswers>) };
  const child = { id: row.id, name: row.name, ageGroup: row.age_group, answers };
  if (row.words === null) return { ...child, plan: null };
  return {
    ...child,
    plan: { words: row.words, doctor: row.doctor ?? "", phone: row.phone ?? "" },
  };
}

export class SqliteChildRepository implements ChildRepository {
  constructor(
    private readonly db: SqlDatabase,
    private readonly stamp: RowStamp,
  ) {}

  async list(): Promise<Child[]> {
    const rows = await this.db.getAllAsync<ChildRow>(
      `SELECT c.id, c.name, c.age_group, c.answers, p.words, p.doctor, p.phone
       FROM children c LEFT JOIN doctor_plans p ON p.child_id = c.id
       ORDER BY c.created_at, c.rowid`,
      [],
    );
    return rows.map(toChild);
  }

  async add(details: ChildDetails): Promise<string> {
    const id = this.stamp.newId();
    await this.db.runAsync(
      "INSERT INTO children (id, name, age_group, answers, created_at) VALUES (?, ?, ?, ?, ?)",
      [id, details.name, details.ageGroup, JSON.stringify(details.answers), this.stamp.now()],
    );
    return id;
  }

  async update(id: string, details: ChildDetails): Promise<void> {
    await this.db.runAsync(
      "UPDATE children SET name = ?, age_group = ?, answers = ? WHERE id = ?",
      [details.name, details.ageGroup, JSON.stringify(details.answers), id],
    );
  }

  async remove(id: string): Promise<void> {
    await this.db.runAsync("DELETE FROM children WHERE id = ?", [id]);
  }
}
