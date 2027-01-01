export type SqlValue = string | number | null;

/** The part of a SQLite connection the data layer uses. `expo-sqlite` satisfies it as is. */
export interface SqlDatabase {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params: SqlValue[]): Promise<unknown>;
  getAllAsync<Row>(sql: string, params: SqlValue[]): Promise<Row[]>;
  getFirstAsync<Row>(sql: string, params: SqlValue[]): Promise<Row | null>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

/** Supplies ids and the time for new rows. */
export interface RowStamp {
  newId(): string;
  now(): string;
}
