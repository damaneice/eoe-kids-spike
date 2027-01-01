import type { KeptBadge, KeptBadges } from "@/domain/badges";
import type { BadgeRepository } from "@/domain/repositories";
import type { SqlDatabase } from "./sql-database";

export class SqliteBadgeRepository implements BadgeRepository {
  constructor(private readonly db: SqlDatabase) {}

  async get(childId: string): Promise<KeptBadges> {
    const rows = await this.db.getAllAsync<{ badge: KeptBadge; level: number }>(
      "SELECT badge, level FROM kept_badges WHERE child_id = ?",
      [childId],
    );
    return Object.fromEntries(rows.map((row) => [row.badge, row.level]));
  }

  async keep(childId: string, badge: KeptBadge, level: number): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO kept_badges (child_id, badge, level) VALUES (?, ?, ?)
       ON CONFLICT (child_id, badge) DO UPDATE SET level = MAX(level, excluded.level)`,
      [childId, badge, level],
    );
  }
}
