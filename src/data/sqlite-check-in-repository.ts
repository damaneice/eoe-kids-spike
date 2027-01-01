import { NO_STUCK_DETAILS } from "@/domain/check-in";
import type { CheckInRepository } from "@/domain/repositories";
import type {
  AnsweredBy,
  CheckIn,
  Level,
  StuckCare,
  StuckDuration,
  StuckEnding,
  TimeOfDay,
  VomitCount,
} from "@/domain/types";
import type { RowStamp, SqlDatabase } from "./sql-database";

interface CheckInRow {
  date: string;
  time: TimeOfDay;
  answered_by: AnsweredBy;
  level: Level | null;
  signs: string;
  vomit_count: VomitCount;
  tricks: string;
  textures: string;
  food: string;
  ending: StuckEnding | null;
  duration: StuckDuration | null;
  stuck_foods: string | null;
  care: StuckCare | null;
}

function toCheckIn(row: CheckInRow): CheckIn {
  const foods = JSON.parse(row.stuck_foods ?? "[]") as CheckIn["textures"];
  const described = row.ending || row.duration || row.care || foods.length > 0;
  return {
    date: row.date,
    time: row.time,
    by: row.answered_by,
    level: row.level,
    signs: JSON.parse(row.signs) as CheckIn["signs"],
    vomitCount: row.vomit_count,
    tricks: JSON.parse(row.tricks) as CheckIn["tricks"],
    textures: JSON.parse(row.textures) as CheckIn["textures"],
    food: row.food,
    stuck: described ? { ending: row.ending, duration: row.duration, foods, care: row.care } : null,
  };
}

export class SqliteCheckInRepository implements CheckInRepository {
  constructor(
    private readonly db: SqlDatabase,
    private readonly stamp: RowStamp,
  ) {}

  async list(childId: string): Promise<CheckIn[]> {
    const rows = await this.db.getAllAsync<CheckInRow>(
      `SELECT c.*, e.ending, e.duration, e.foods AS stuck_foods, e.care
       FROM check_ins c LEFT JOIN stuck_events e
         ON e.child_id = c.child_id AND e.date = c.date AND e.check_in_time = c.time
       WHERE c.child_id = ? ORDER BY c.date, c.time`,
      [childId],
    );
    return rows.map(toCheckIn);
  }

  async save(childId: string, checkIn: CheckIn): Promise<void> {
    await this.db.withTransactionAsync(async () => {
      await this.db.runAsync(
        `INSERT OR REPLACE INTO check_ins (child_id, date, time, answered_by, level, signs,
           vomit_count, tricks, textures, food, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          childId,
          checkIn.date,
          checkIn.time,
          checkIn.by,
          checkIn.level,
          JSON.stringify(checkIn.signs),
          checkIn.vomitCount,
          JSON.stringify(checkIn.tricks),
          JSON.stringify(checkIn.textures),
          checkIn.food,
          this.stamp.now(),
        ],
      );
      await this.db.runAsync("DELETE FROM days_off WHERE child_id = ? AND date = ?", [
        childId,
        checkIn.date,
      ]);
      await this.replaceStuckEvent(childId, checkIn);
    });
  }

  private async replaceStuckEvent(childId: string, checkIn: CheckIn): Promise<void> {
    await this.db.runAsync(
      "DELETE FROM stuck_events WHERE child_id = ? AND date = ? AND check_in_time = ?",
      [childId, checkIn.date, checkIn.time],
    );
    if (!checkIn.signs.includes("stuck")) return;

    const details = checkIn.stuck ?? NO_STUCK_DETAILS;
    await this.db.runAsync(
      `INSERT INTO stuck_events
         (id, child_id, date, ending, duration, foods, care, created_at, check_in_time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        this.stamp.newId(),
        childId,
        checkIn.date,
        details.ending,
        details.duration,
        JSON.stringify(details.foods),
        details.care,
        this.stamp.now(),
        checkIn.time,
      ],
    );
  }
}
