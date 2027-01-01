import type { ReminderSettings } from "@/domain/reminders";
import type { ReminderSettingsRepository } from "@/domain/repositories";
import type { SqlDatabase } from "./sql-database";

export class SqliteReminderSettingsRepository implements ReminderSettingsRepository {
  constructor(private readonly db: SqlDatabase) {}

  async get(): Promise<ReminderSettings | null> {
    const row = await this.db.getFirstAsync<{ settings: string }>(
      "SELECT settings FROM reminder_settings",
      [],
    );
    return row ? (JSON.parse(row.settings) as ReminderSettings) : null;
  }

  async save(settings: ReminderSettings): Promise<void> {
    await this.db.runAsync(
      "INSERT OR REPLACE INTO reminder_settings (id, settings) VALUES (1, ?)",
      [JSON.stringify(settings)],
    );
  }
}
