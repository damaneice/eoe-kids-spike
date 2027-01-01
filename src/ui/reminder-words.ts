import type { Reminder, ReminderTopic } from "@/domain/reminders";
import type { Child } from "@/domain/types";
import { reminders, reminderWords } from "./strings";

const WORDS: Record<ReminderTopic, (name: string) => string> = {
  "check-in": reminderWords.checkIn,
  medicine: reminderWords.medicine,
  "shot-tomorrow": reminderWords.shotTomorrow,
  "shot-today": reminderWords.shotToday,
  reorder: reminderWords.reorder,
  "visit-in-a-week": reminderWords.visitInAWeek,
  "visit-tomorrow": reminderWords.visitTomorrow,
};

/** What a locked phone says. With names off it's the same for every reminder. */
export function lockedPhoneWords(
  reminder: Pick<Reminder, "topic" | "childId">,
  childList: Child[],
  names: boolean,
): string {
  if (!names) return reminders.generic;
  const name = childList.find((c) => c.id === reminder.childId)?.name ?? "";
  return WORDS[reminder.topic](name);
}
