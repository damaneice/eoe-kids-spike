import type { Medicine, MedicineDetails } from "@/domain/medicine";
import type { MedicineRepository } from "@/domain/repositories";
import type { RowStamp, SqlDatabase, SqlValue } from "./sql-database";

interface MedicineRow {
  id: string;
  name: string;
  kind: Medicine["kind"];
  words: string;
  times: string;
  form: Medicine["form"];
  wait: Medicine["wait"];
  after_wait: Medicine["afterWait"];
  week: number | null;
  week_as_of: string | null;
  schedule: Medicine["schedule"];
  next_shot: string | null;
  fridge_time: Medicine["fridgeTime"];
  shots_left: Medicine["shotsLeft"];
  reminders: string;
}

function toMedicine(row: MedicineRow): Medicine {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    words: row.words,
    times: JSON.parse(row.times) as Medicine["times"],
    form: row.form,
    wait: row.wait,
    afterWait: row.after_wait,
    week: row.week,
    weekAsOf: row.week_as_of,
    schedule: row.schedule,
    nextShot: row.next_shot,
    fridgeTime: row.fridge_time,
    shotsLeft: row.shots_left,
    reminders: JSON.parse(row.reminders) as Medicine["reminders"],
  };
}

/** In the order `add` and `change` list the columns. */
function toValues(details: MedicineDetails): SqlValue[] {
  return [
    details.name,
    details.kind,
    details.words,
    JSON.stringify(details.times),
    details.form,
    details.wait,
    details.afterWait,
    details.week,
    details.weekAsOf,
    details.schedule,
    details.nextShot,
    details.fridgeTime,
    details.shotsLeft,
    JSON.stringify(details.reminders),
  ];
}

export class SqliteMedicineRepository implements MedicineRepository {
  constructor(
    private readonly db: SqlDatabase,
    private readonly stamp: RowStamp,
  ) {}

  async list(childId: string): Promise<Medicine[]> {
    const rows = await this.db.getAllAsync<MedicineRow>(
      `SELECT * FROM medicines WHERE child_id = ? AND removed_at IS NULL
       ORDER BY created_at, rowid`,
      [childId],
    );
    return rows.map(toMedicine);
  }

  async listRemoved(childId: string): Promise<Medicine[]> {
    const rows = await this.db.getAllAsync<MedicineRow>(
      `SELECT * FROM medicines WHERE child_id = ? AND removed_at IS NOT NULL
       ORDER BY created_at, rowid`,
      [childId],
    );
    return rows.map(toMedicine);
  }

  async get(id: string): Promise<Medicine | null> {
    const row = await this.db.getFirstAsync<MedicineRow>(
      "SELECT * FROM medicines WHERE id = ? AND removed_at IS NULL",
      [id],
    );
    return row ? toMedicine(row) : null;
  }

  async childOf(id: string): Promise<string | null> {
    const row = await this.db.getFirstAsync<{ child_id: string }>(
      "SELECT child_id FROM medicines WHERE id = ?",
      [id],
    );
    return row?.child_id ?? null;
  }

  async add(childId: string, details: MedicineDetails): Promise<string> {
    const id = this.stamp.newId();
    const now = this.stamp.now();
    await this.db.runAsync(
      `INSERT INTO medicines (name, kind, words, times, form, wait, after_wait, week, week_as_of,
         schedule, next_shot, fridge_time, shots_left, reminders, id, child_id, created_at,
         updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [...toValues(details), id, childId, now, now],
    );
    return id;
  }

  async change(id: string, details: MedicineDetails): Promise<void> {
    await this.db.runAsync(
      `UPDATE medicines SET name = ?, kind = ?, words = ?, times = ?, form = ?, wait = ?,
         after_wait = ?, week = ?, week_as_of = ?, schedule = ?, next_shot = ?, fridge_time = ?,
         shots_left = ?, reminders = ?, updated_at = ?
       WHERE id = ?`,
      [...toValues(details), this.stamp.now(), id],
    );
  }

  async remove(id: string): Promise<void> {
    await this.db.withTransactionAsync(async () => {
      await this.db.runAsync("UPDATE medicines SET removed_at = ? WHERE id = ?", [
        this.stamp.now(),
        id,
      ]);
    });
  }
}
