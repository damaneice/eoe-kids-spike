/** A calendar day on this phone, as YYYY-MM-DD. Never a time, so travel can't move it. */
export type LocalDate = string;

export type AgeGroup = "baby" | "toddler" | "kid" | "teen";

export type Sign =
  | "threw-up"
  | "spit-up"
  | "food-came-up"
  | "gagged"
  | "cried-or-arched"
  | "seemed-in-pain"
  | "tummy-sore"
  | "pushed-food-away"
  | "slept-badly"
  | "tummy-pain"
  | "hurt-to-swallow"
  | "heartburn"
  | "chest-pain";

export type Trick =
  | "short-feeds"
  | "many-breaks"
  | "coaxing"
  | "only-milk"
  | "lots-of-drinks"
  | "tiny-bites"
  | "only-soft-foods"
  | "held-in-mouth"
  | "very-slow-meal"
  | "lots-of-chewing"
  | "avoided-a-food"
  | "skipped-a-pill";

export type Texture =
  | "breast-milk"
  | "formula"
  | "puree"
  | "soft-lumps"
  | "meat"
  | "bread"
  | "rice"
  | "raw-vegetables"
  | "soft-foods"
  | "milk"
  | "pills";

export type Worry = "weight" | "scared-to-eat" | "fewer-foods";
export type Care = "acid-reducer" | "steroid" | "shots" | "diet" | "stretching";
export type Condition = "asthma" | "eczema" | "hay-fever" | "food-allergies";
export type StuckPastYear = "no" | "once" | "few" | "many" | "not-sure";
export type YesNoNotSure = "yes" | "no" | "not-sure";
export type Diagnosis = "yes" | "finding-out" | "not-sure";
export type LastScope = "never" | "past-year" | "over-a-year" | "not-sure";
export type NextScope = "booked" | "not-booked" | "not-sure";
export type Goal = "calmer-meals" | "eating-out" | "trigger-foods" | "ready-for-doctor";
export type ReminderChoice = "13:00" | "19:00" | "20:30" | "off";

/** "None of these" is an answer, which is different from skipping the question. */
export type OrNone<T extends string> = T | "none";

/** Null, or an empty list, means the question was skipped. */
export interface SetupAnswers {
  diagnosis: Diagnosis | null;
  signs: OrNone<Sign>[];
  worries: OrNone<Worry>[];
  tricks: OrNone<Trick>[];
  stuckPastYear: StuckPastYear | null;
  care: OrNone<Care>[];
  conditions: OrNone<Condition>[];
  severeAllergy: YesNoNotSure | null;
  lastScope: LastScope | null;
  nextScope: NextScope | null;
  goal: Goal | null;
  reminder: ReminderChoice | null;
}

/** What the family types from their doctor. Kept and shown exactly as typed. */
export interface DoctorPlan {
  words: string;
  doctor: string;
  phone: string;
}

export interface ChildDetails {
  /** Empty if the family didn't give one. */
  name: string;
  ageGroup: AgeGroup;
  answers: SetupAnswers;
}

export interface Child extends ChildDetails {
  id: string;
  plan: DoctorPlan | null;
}

export type StuckEnding = "went-down" | "came-up" | "doctor-removed";
export type StuckDuration =
  "under-5-min" | "5-to-30-min" | "30-min-to-2-h" | "over-2-h" | "not-sure";
export type StuckCare = "none" | "called-doctor" | "went-to-er" | "called-911";

/** Every detail is optional. The event itself is what matters. */
export interface StuckDetails {
  ending: StuckEnding | null;
  duration: StuckDuration | null;
  foods: Texture[];
  care: StuckCare | null;
}

export interface StuckEvent extends StuckDetails {
  childId: string;
  date: LocalDate;
}

/** How eating went, picked with one of four pictures. The words for each differ by age. */
export type Level = "easy" | "slow" | "hard" | "refused";
export type TimeOfDay = "day" | "evening";
export type AnsweredBy = "parent" | "teen";
/** 3 means three or more. 0 means they didn't throw up. */
export type VomitCount = 0 | 1 | 2 | 3;

export interface CheckIn {
  date: LocalDate;
  time: TimeOfDay;
  by: AnsweredBy;
  /** Null if only signs were picked. */
  level: Level | null;
  signs: (Sign | "stuck")[];
  vomitCount: VomitCount;
  tricks: OrNone<Trick>[];
  textures: Texture[];
  food: string;
  /** What happened, if food seemed stuck and they wrote it down. */
  stuck: StuckDetails | null;
}

export type DayOffKind = "sick" | "scope";

export interface DayOff {
  date: LocalDate;
  kind: DayOffKind;
}

/** Everything written down about one child's days. */
export interface Diary {
  checkIns: CheckIn[];
  daysOff: DayOff[];
}
