import type { KeptBadge, KeptBadges } from "./badges";
import type { DietPhase, DietPhaseDetails } from "./diet";
import type { FoodMark, FoodRecord, Meal, MealDetails } from "./food";
import type { LessonId } from "./lessons";
import type { Dose, Medicine, MedicineDetails, ShotGiven, ShotsLeft } from "./medicine";
import type { ReminderSettings } from "./reminders";
import type {
  CheckIn,
  Child,
  ChildDetails,
  DayOff,
  DoctorPlan,
  LocalDate,
  StuckEvent,
} from "./types";
import type { Visit, VisitDetails } from "./visits";
import type { WeeklyAnswer } from "./weekly";

/** Where records are kept. The data layer implements these; nothing else knows it's SQLite. */

export interface ChildRepository {
  /** In the order they were added. */
  list(): Promise<Child[]>;
  add(details: ChildDetails): Promise<string>;
  update(id: string, details: ChildDetails): Promise<void>;
  /** Removes the child and everything recorded about them. */
  remove(id: string): Promise<void>;
}

export interface PlanRepository {
  save(childId: string, plan: DoctorPlan): Promise<void>;
  remove(childId: string): Promise<void>;
}

export interface StuckEventRepository {
  /** Every event, including the ones that belong to a check-in. */
  list(childId: string): Promise<StuckEvent[]>;
  /** Adds an event that doesn't belong to a check-in. */
  add(event: StuckEvent): Promise<void>;
}

export interface CheckInRepository {
  list(childId: string): Promise<CheckIn[]>;
  /** Replaces that day's entry for the same time, its stuck event, and any day off mark. */
  save(childId: string, checkIn: CheckIn): Promise<void>;
}

export interface DayOffRepository {
  list(childId: string): Promise<DayOff[]>;
  save(childId: string, dayOff: DayOff): Promise<void>;
  remove(childId: string, date: LocalDate): Promise<void>;
}

export interface MedicineRepository {
  /** Current medicines, in the order they were added. */
  list(childId: string): Promise<Medicine[]>;
  /** Medicines the family removed, in the order they were added. */
  listRemoved(childId: string): Promise<Medicine[]>;
  get(id: string): Promise<Medicine | null>;
  /** Whose medicine it is, or null if it’s gone. */
  childOf(id: string): Promise<string | null>;
  add(childId: string, details: MedicineDetails): Promise<string>;
  change(id: string, details: MedicineDetails): Promise<void>;
  /** Stops showing it. What was given is kept for the doctor report. */
  remove(id: string): Promise<void>;
}

export interface DoseRepository {
  list(medicineId: string): Promise<Dose[]>;
  /** Days with any dose marked given, counting medicines they’ve since removed. */
  daysGiven(childId: string): Promise<number>;
  add(dose: Dose): Promise<void>;
  remove(dose: Dose): Promise<void>;
}

/** What a medicine's shot details become once a shot is recorded. */
export interface AfterShot {
  nextShot: LocalDate | null;
  shotsLeft: ShotsLeft | null;
}

export interface ShotRepository {
  /** Oldest first. */
  list(medicineId: string): Promise<ShotGiven[]>;
  /** Records the shot and updates the medicine together. */
  record(shot: ShotGiven, after: AfterShot): Promise<void>;
}

export interface MealRepository {
  /** In the order they were added. */
  list(childId: string): Promise<Meal[]>;
  add(childId: string, details: MealDetails): Promise<void>;
  change(id: string, details: MealDetails): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface FoodListRepository {
  get(childId: string): Promise<FoodRecord["lists"]>;
  add(childId: string, mark: FoodMark): Promise<void>;
  remove(childId: string, mark: FoodMark): Promise<void>;
}

export interface DietRepository {
  /** In the order they were added. */
  list(childId: string): Promise<DietPhase[]>;
  add(childId: string, details: DietPhaseDetails): Promise<void>;
  change(id: string, details: DietPhaseDetails): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface VisitRepository {
  /** Oldest first. */
  list(childId: string): Promise<Visit[]>;
  add(childId: string, details: VisitDetails): Promise<void>;
  change(id: string, details: VisitDetails): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface WeeklyAnswerRepository {
  /** Oldest first. */
  list(childId: string): Promise<WeeklyAnswer[]>;
  /** Replaces that week's answer. */
  save(childId: string, answer: WeeklyAnswer): Promise<void>;
}

/** The family's own questions for the doctor report. Empty until they type some. */
export interface ReportQuestionsRepository {
  get(childId: string): Promise<string>;
  save(childId: string, words: string): Promise<void>;
}

export interface BadgeRepository {
  get(childId: string): Promise<KeptBadges>;
  /** Never lowers a level that's already kept. */
  keep(childId: string, badge: KeptBadge, level: number): Promise<void>;
}

/** Shared by the whole family. */
export interface LessonRepository {
  read(): Promise<LessonId[]>;
  markRead(lesson: LessonId): Promise<void>;
}

export interface ReminderSettingsRepository {
  /** Null until the family changes something. */
  get(): Promise<ReminderSettings | null>;
  save(settings: ReminderSettings): Promise<void>;
}
