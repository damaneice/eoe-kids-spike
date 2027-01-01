import { requireNativeModule } from "expo";

export type ReminderPermission = "granted" | "denied" | "not-asked";

export interface LocalReminder {
  /** A time on this phone's clock, as YYYY-MM-DDTHH:MM. It follows the phone to a new time zone. */
  at: string;
  text: string;
}

interface LocalRemindersModule {
  permission(): Promise<ReminderPermission>;
  /** Shows the phone's own question the first time. After that it only says what was chosen. */
  askPermission(): Promise<ReminderPermission>;
  /** Forgets every reminder that was set, clears any on screen, and sets these. */
  replaceAll(reminders: LocalReminder[]): Promise<void>;
}

/**
 * Reminders set and shown by the phone itself. There's nothing for push messages: the usual
 * packages bring Google's Firebase with them, and nothing here may use the network.
 */
export const localReminders = requireNativeModule<LocalRemindersModule>("LocalReminders");
