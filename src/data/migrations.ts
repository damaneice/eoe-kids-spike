import type { SqlDatabase } from "./sql-database";

/**
 * Each entry upgrades the schema by one version. Only ever add to the end: phones that already
 * have the app have run the earlier ones.
 *
 * Days are local YYYY-MM-DD strings. Times are ISO 8601 UTC. Lists are JSON arrays of ids from
 * `domain/types`, never the words on screen, so wording can change without touching saved data.
 */
const MIGRATIONS = [
  `
  CREATE TABLE children (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    age_group TEXT NOT NULL CHECK (age_group IN ('baby', 'toddler', 'kid', 'teen')),
    answers TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE doctor_plans (
    child_id TEXT PRIMARY KEY NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    words TEXT NOT NULL,
    doctor TEXT NOT NULL,
    phone TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE stuck_events (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    ending TEXT,
    duration TEXT,
    foods TEXT NOT NULL,
    care TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX stuck_events_by_child ON stuck_events (child_id, date);
  `,
  `
  CREATE TABLE check_ins (
    child_id TEXT NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    time TEXT NOT NULL CHECK (time IN ('day', 'evening')),
    answered_by TEXT NOT NULL CHECK (answered_by IN ('parent', 'teen')),
    level TEXT CHECK (level IN ('easy', 'slow', 'hard', 'refused')),
    signs TEXT NOT NULL,
    vomit_count INTEGER NOT NULL CHECK (vomit_count BETWEEN 0 AND 3),
    tricks TEXT NOT NULL,
    textures TEXT NOT NULL,
    food TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (child_id, date, time)
  );

  CREATE TABLE days_off (
    child_id TEXT NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('sick', 'scope')),
    PRIMARY KEY (child_id, date)
  );

  -- The check-in an event belongs to, or null if it stands alone. One event per check-in.
  ALTER TABLE stuck_events ADD COLUMN check_in_time TEXT;
  CREATE UNIQUE INDEX stuck_event_of_check_in ON stuck_events (child_id, date, check_in_time);
  `,
  `
  CREATE TABLE medicines (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('everyday', 'steroid', 'shot')),
    words TEXT NOT NULL,
    times TEXT NOT NULL,
    form TEXT,
    wait TEXT,
    after_wait TEXT,
    week INTEGER,
    week_as_of TEXT,
    schedule TEXT,
    next_shot TEXT,
    fridge_time TEXT,
    shots_left TEXT,
    reminders TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    removed_at TEXT
  );
  CREATE INDEX medicines_by_child ON medicines (child_id);

  CREATE TABLE doses (
    medicine_id TEXT NOT NULL REFERENCES medicines (id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    slot TEXT NOT NULL,
    PRIMARY KEY (medicine_id, date, slot)
  );

  CREATE TABLE shots_given (
    id TEXT PRIMARY KEY NOT NULL,
    medicine_id TEXT NOT NULL REFERENCES medicines (id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    spot TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX shots_given_by_medicine ON shots_given (medicine_id, date);

  -- At most one running timer for each medicine. ends_at is milliseconds since 1970.
  CREATE TABLE medicine_timers (
    medicine_id TEXT PRIMARY KEY NOT NULL REFERENCES medicines (id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('wait', 'fridge')),
    slot TEXT,
    ends_at INTEGER NOT NULL
  );
  `,
  `
  CREATE TABLE meals (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    meal TEXT,
    foods TEXT NOT NULL,
    other TEXT NOT NULL,
    food_groups TEXT NOT NULL,
    first_time INTEGER NOT NULL CHECK (first_time IN (0, 1)),
    created_at TEXT NOT NULL
  );
  CREATE INDEX meals_by_child ON meals (child_id, date);

  -- Food groups to ask the doctor about, and triggers the doctor confirmed.
  CREATE TABLE food_lists (
    child_id TEXT NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    list TEXT NOT NULL CHECK (list IN ('ask', 'confirmed')),
    food_group TEXT NOT NULL,
    PRIMARY KEY (child_id, list, food_group)
  );
  `,
  // The owner took out the timers.
  "DROP TABLE medicine_timers;",
  `
  CREATE TABLE diet_phases (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('out', 'back-in')),
    foods TEXT NOT NULL,
    other TEXT NOT NULL,
    starts TEXT,
    ends TEXT,
    notes TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX diet_phases_by_child ON diet_phases (child_id);

  CREATE TABLE visits (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('scope', 'stretching', 'both')),
    date TEXT NOT NULL,
    prep TEXT NOT NULL,
    questions TEXT NOT NULL,
    report TEXT NOT NULL,
    eosinophils TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX visits_by_child ON visits (child_id, date);

  -- week is the first day of the week the answer is about.
  CREATE TABLE weekly_answers (
    child_id TEXT NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    week TEXT NOT NULL,
    amount TEXT NOT NULL CHECK (amount IN ('no', 'little', 'lot')),
    changes TEXT NOT NULL,
    PRIMARY KEY (child_id, week)
  );

  CREATE TABLE report_questions (
    child_id TEXT PRIMARY KEY NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    words TEXT NOT NULL
  );
  `,
  `
  CREATE TABLE kept_badges (
    child_id TEXT NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    badge TEXT NOT NULL,
    level INTEGER NOT NULL,
    PRIMARY KEY (child_id, badge)
  );
  -- Plans added before there were badges.
  INSERT INTO kept_badges (child_id, badge, level) SELECT child_id, 'plan', 1 FROM doctor_plans;

  CREATE TABLE lessons_read (lesson TEXT PRIMARY KEY NOT NULL);

  -- One row, once the family changes something. JSON, since it's only ever read whole.
  CREATE TABLE reminder_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    settings TEXT NOT NULL
  );
  `,
];

/** Brings the database up to the latest schema. A failed upgrade leaves it unchanged. */
export async function migrate(db: SqlDatabase): Promise<void> {
  await db.execAsync("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  const row = await db.getFirstAsync<{ user_version: number }>("PRAGMA user_version", []);
  if (!row) throw new Error("Couldn't read the database version.");

  const current = row.user_version;
  if (current > MIGRATIONS.length) {
    throw new Error("The database was saved by a newer version of the app.");
  }
  if (current === MIGRATIONS.length) return;

  await db.withTransactionAsync(async () => {
    for (const sql of MIGRATIONS.slice(current)) await db.execAsync(sql);
    await db.execAsync(`PRAGMA user_version = ${MIGRATIONS.length}`);
  });
}
