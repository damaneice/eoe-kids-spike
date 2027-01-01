import { addDays } from "./dates";
import { isGiven, type Medicine, type MedicineRecord, type MedicineTime } from "./medicine";
import type { Child, Diary, LocalDate, ReminderChoice } from "./types";
import type { Visit } from "./visits";

/** A time on this phone's clock, as 24-hour HH:MM. */
export type ClockTime = string;

export interface ReminderSettings {
  /** Off to start, so a locked phone says nothing about the child. */
  names: boolean;
  checkIn: boolean;
  checkInTime: ClockTime;
  medicines: boolean;
  medicineTimes: Record<MedicineTime, ClockTime>;
  shots: boolean;
  visits: boolean;
}

const DEFAULTS: ReminderSettings = {
  names: false,
  checkIn: false,
  checkInTime: "19:00",
  medicines: true,
  medicineTimes: { morning: "08:00", midday: "12:00", evening: "18:00", bedtime: "20:00" },
  shots: true,
  visits: true,
};

/** Skipping the question in setup leaves the check-in reminder as it was. */
export function withSetupAnswer(
  settings: ReminderSettings,
  answer: ReminderChoice | null,
): ReminderSettings {
  if (answer === null) return settings;
  if (answer === "off") return { ...settings, checkIn: false };
  return { ...settings, checkIn: true, checkInTime: answer };
}

/** What applies until the family changes something on the Reminders screen. */
export function startingSettings(childList: Child[]): ReminderSettings {
  const answer = childList.map((c) => c.answers.reminder).find((r) => r !== null);
  return withSetupAnswer(DEFAULTS, answer ?? null);
}

/** What a reminder is for. The words for each are in `ui/reminder-words.ts`. */
export type ReminderTopic =
  | "check-in"
  | "medicine"
  | "shot-tomorrow"
  | "shot-today"
  | "reorder"
  | "visit-in-a-week"
  | "visit-tomorrow";

export interface Reminder {
  date: LocalDate;
  time: ClockTime;
  topic: ReminderTopic;
  /** The one child it's about, or null if it's about more than one. */
  childId: string | null;
}

/** What reminders need to know about each child. */
export interface Remindable {
  child: Child;
  diary: Diary;
  medicines: MedicineRecord[];
  visits: Visit[];
}

export interface ReminderMoment {
  today: LocalDate;
  time: ClockTime;
}

/** iPhones hold 64 at most, and drop the rest without saying so. */
const MOST_REMINDERS = 60;
/** Daily ones are set this far ahead, and again each time the app opens. */
const DAYS_AHEAD = 14;
const DAYS_TO_REORDER = 7;

/**
 * Every reminder to set, soonest first. Worked out again after each change, so nothing is sent for
 * a check-in or dose that's already done. One moment never sends more than one reminder per topic.
 */
export function remindersFor(
  children: Remindable[],
  settings: ReminderSettings,
  now: ReminderMoment,
): Reminder[] {
  const days = Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(now.today, i));
  const isAhead = ({ date, time }: Reminder) =>
    date > now.today || (date === now.today && time > now.time);

  const booked = children.flatMap((c) => [
    ...(settings.shots ? shotReminders(c, settings.medicineTimes.morning) : []),
    ...(settings.visits ? visitReminders(c, settings.medicineTimes.morning) : []),
  ]);
  const daily = days.flatMap((date) => [
    ...(settings.checkIn ? checkInReminder(children, date, settings.checkInTime) : []),
    ...(settings.medicines ? medicineReminders(children, date, settings.medicineTimes) : []),
  ]);

  // Dates booked far ahead come first: a daily one is set again long before it's needed.
  return [...booked.filter(isAhead).sort(bySoonest), ...daily.filter(isAhead).sort(bySoonest)]
    .slice(0, MOST_REMINDERS)
    .sort(bySoonest);
}

function bySoonest(a: Reminder, b: Reminder): number {
  return `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);
}

function onlyChild(about: Remindable[]): string | null {
  const [first, second] = about;
  return first && !second ? first.child.id : null;
}

function checkInReminder(children: Remindable[], date: LocalDate, time: ClockTime): Reminder[] {
  const waiting = children.filter(
    ({ diary }) =>
      !diary.checkIns.some((c) => c.date === date) && !diary.daysOff.some((d) => d.date === date),
  );
  if (waiting.length === 0) return [];
  return [{ date, time, topic: "check-in", childId: onlyChild(waiting) }];
}

const SLOTS: MedicineTime[] = ["morning", "midday", "evening", "bedtime"];

/** Which times of day any child has a medicine at. */
export function usedTimes(children: Pick<Remindable, "medicines">[]): MedicineTime[] {
  const records = children.flatMap((c) => c.medicines);
  return SLOTS.filter((slot) => records.some((r) => r.medicine.times.includes(slot)));
}

function medicineReminders(
  children: Remindable[],
  date: LocalDate,
  times: ReminderSettings["medicineTimes"],
): Reminder[] {
  return SLOTS.flatMap((slot) => {
    const waiting = children.filter((c) =>
      c.medicines.some((r) => r.medicine.times.includes(slot) && !isGiven(r, date, slot)),
    );
    if (waiting.length === 0) return [];
    return [{ date, time: times[slot], topic: "medicine" as const, childId: onlyChild(waiting) }];
  });
}

/** Only ever around the date the family has. A shot with no date gets no reminder. */
function shotReminders({ child, medicines }: Remindable, time: ClockTime): Reminder[] {
  return medicines.flatMap(({ medicine }) => {
    const { nextShot, reminders } = medicine;
    if (nextShot === null) return [];
    const about = (topic: ReminderTopic, date: LocalDate) => ({
      date,
      time,
      topic,
      childId: child.id,
    });
    const onTheDay = reminders.includes("day-of") || reminders.includes("fridge");
    return [
      ...(reminders.includes("day-before") ? [about("shot-tomorrow", addDays(nextShot, -1))] : []),
      ...(onTheDay ? [about("shot-today", nextShot)] : []),
      ...(reminders.includes("reorder") && isLow(medicine)
        ? [about("reorder", addDays(nextShot, -DAYS_TO_REORDER))]
        : []),
    ];
  });
}

function isLow({ shotsLeft }: Medicine): boolean {
  return shotsLeft === "0" || shotsLeft === "1";
}

function visitReminders({ child, visits }: Remindable, time: ClockTime): Reminder[] {
  return visits.flatMap(({ date }) => [
    { date: addDays(date, -7), time, topic: "visit-in-a-week" as const, childId: child.id },
    { date: addDays(date, -1), time, topic: "visit-tomorrow" as const, childId: child.id },
  ]);
}
