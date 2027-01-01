import { atNoon } from "./dates";
import type { LocalDate } from "./types";

export type MedicineKind = "everyday" | "steroid" | "shot";
export type MedicineTime = "morning" | "midday" | "evening" | "bedtime";
/** "today" stands in when the family didn't pick any times. */
export type DoseSlot = MedicineTime | "today";
export type SteroidForm = "packet" | "paste" | "inhaler" | "other";
/** Minutes, as an id. */
export type Wait = "none" | "15" | "30" | "45" | "60" | "not-sure";
export type AfterWait = "rinse-and-spit" | "drink-water" | "brush-teeth" | "not-sure";
export type ShotSchedule = "every-week" | "every-2-weeks" | "other";
/** Minutes, as an id. */
export type FridgeTime = "30" | "45" | "not-sure";
export type ShotsLeft = "0" | "1" | "2" | "3" | "4";
export type ShotReminder = "day-before" | "day-of" | "fridge" | "reorder";
export type ShotSpot =
  "right-arm" | "left-arm" | "right-belly" | "left-belly" | "right-thigh" | "left-thigh";

/** Copied from the label by the family. There's no dose field, on purpose. */
export interface MedicineDetails {
  name: string;
  kind: MedicineKind;
  /** The label's words, kept and shown exactly as typed. */
  words: string;
  times: MedicineTime[];
  form: SteroidForm | null;
  wait: Wait | null;
  afterWait: AfterWait | null;
  /** Eohilia only: the week it was on the day `weekAsOf`. */
  week: number | null;
  weekAsOf: LocalDate | null;
  schedule: ShotSchedule | null;
  /** Null means nobody has given the family a date yet. Never guess one. */
  nextShot: LocalDate | null;
  fridgeTime: FridgeTime | null;
  shotsLeft: ShotsLeft | null;
  reminders: ShotReminder[];
}

export interface Medicine extends MedicineDetails {
  id: string;
}

export interface Dose {
  medicineId: string;
  date: LocalDate;
  slot: DoseSlot;
}

export interface ShotGiven {
  medicineId: string;
  date: LocalDate;
  spot: ShotSpot | null;
}

/** One medicine with everything recorded about it. Shots are oldest first. */
export interface MedicineRecord {
  medicine: Medicine;
  doses: Dose[];
  shots: ShotGiven[];
}

/** A medicine being filled in. The kind has to be picked before it can be saved. */
export interface MedicineDraft extends Omit<MedicineDetails, "kind"> {
  kind: MedicineKind | null;
}

export const NEW_MEDICINE: MedicineDraft = {
  name: "",
  kind: null,
  words: "",
  times: [],
  form: null,
  wait: null,
  afterWait: null,
  week: null,
  weekAsOf: null,
  schedule: null,
  nextShot: null,
  fridgeTime: null,
  shotsLeft: null,
  reminders: ["day-before", "day-of", "fridge", "reorder"],
};

export interface KnownMedicine {
  name: string;
  kind: MedicineKind;
}

/** Needs clinician review: question 25 in docs/handoff/4-clinician-questions.md. */
export const KNOWN_MEDICINES: KnownMedicine[] = [
  { name: "Omeprazole", kind: "everyday" },
  { name: "Lansoprazole", kind: "everyday" },
  { name: "Esomeprazole", kind: "everyday" },
  { name: "Eohilia", kind: "steroid" },
  { name: "Budesonide mix", kind: "steroid" },
  { name: "Fluticasone inhaler, swallowed", kind: "steroid" },
  { name: "Dupixent", kind: "shot" },
];

export function isEohilia(medicine: Pick<MedicineDraft, "name" | "kind">): boolean {
  return medicine.kind === "steroid" && /eohilia/i.test(medicine.name);
}

export function isDupixent(medicine: Pick<MedicineDraft, "name" | "kind">): boolean {
  return medicine.kind === "shot" && /dupixent/i.test(medicine.name);
}

/** Starts a medicine from the list. Only Eohilia brings details, from its label, to be checked. */
export function startMedicine(
  known: Pick<MedicineDraft, "name" | "kind">,
  today: LocalDate,
): MedicineDraft {
  const draft = { ...NEW_MEDICINE, name: known.name, kind: known.kind };
  if (!isEohilia(draft)) return draft;
  return { ...draft, wait: "30", afterWait: "rinse-and-spit", week: 1, weekAsOf: today };
}

/** Drops answers to questions that don't go with this kind of medicine. */
export function tidyMedicine(details: MedicineDetails): MedicineDetails {
  const { kind } = details;
  const steroid = kind === "steroid";
  const shot = kind === "shot";
  const eohilia = isEohilia(details);
  return {
    ...details,
    name: details.name.trim(),
    times: shot ? [] : details.times,
    form: steroid ? details.form : null,
    wait: steroid ? details.wait : null,
    afterWait: steroid ? details.afterWait : null,
    week: eohilia ? details.week : null,
    weekAsOf: eohilia && details.week !== null ? details.weekAsOf : null,
    schedule: shot ? details.schedule : null,
    nextShot: shot ? details.nextShot : null,
    fridgeTime: shot ? details.fridgeTime : null,
    shotsLeft: shot ? details.shotsLeft : null,
    reminders: shot ? details.reminders : [],
  };
}

const DAY_MS = 86_400_000;

export function daysBetween(from: LocalDate, to: LocalDate): number {
  return Math.round((atNoon(to).getTime() - atNoon(from).getTime()) / DAY_MS);
}

/** The week moves on by itself, counting from the week the family typed. */
export function weekOn(
  medicine: Pick<MedicineDetails, "week" | "weekAsOf">,
  today: LocalDate,
): number | null {
  const { week, weekAsOf } = medicine;
  if (week === null || weekAsOf === null) return null;
  return week + Math.max(0, Math.floor(daysBetween(weekAsOf, today) / 7));
}

export function slotsOf(medicine: Medicine): DoseSlot[] {
  return medicine.times.length > 0 ? medicine.times : ["today"];
}

const TIME_ORDER: MedicineTime[] = ["morning", "midday", "evening", "bedtime"];

export function toggleTime(times: MedicineTime[], time: MedicineTime): MedicineTime[] {
  return TIME_ORDER.filter((t) => times.includes(t) !== (t === time));
}

export function isGiven(record: MedicineRecord, date: LocalDate, slot: DoseSlot): boolean {
  return record.doses.some((d) => d.date === date && d.slot === slot);
}

/** The first everyday medicine or steroid of the day, for the card on Today and in a check-in. */
export function firstMedicine(records: MedicineRecord[]): MedicineRecord | undefined {
  return records.find((r) => r.medicine.kind !== "shot");
}
