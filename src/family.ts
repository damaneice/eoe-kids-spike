import { AwardMedicineBadge } from "@/application/award-medicine-badge";
import { AwardWelcomeBack } from "@/application/award-welcome-back";
import { GiveShot } from "@/application/give-shot";
import { MarkDayOff } from "@/application/mark-day-off";
import { MarkDose } from "@/application/mark-dose";
import { MoveShot } from "@/application/move-shot";
import { RecordLateShot, type LateShot } from "@/application/record-late-shot";
import { RecordStuck } from "@/application/record-stuck";
import { SaveCheckIn } from "@/application/save-check-in";
import { SaveChild } from "@/application/save-child";
import { SaveDietPhase } from "@/application/save-diet-phase";
import { SaveMeal } from "@/application/save-meal";
import { SaveMedicine } from "@/application/save-medicine";
import { SavePlan } from "@/application/save-plan";
import { SaveVisit } from "@/application/save-visit";
import { SaveWeeklyAnswer } from "@/application/save-weekly-answer";
import type { RowStamp, SqlDatabase } from "@/data/sql-database";
import { SqliteBadgeRepository } from "@/data/sqlite-badge-repository";
import { SqliteCheckInRepository } from "@/data/sqlite-check-in-repository";
import { SqliteChildRepository } from "@/data/sqlite-child-repository";
import { SqliteDayOffRepository } from "@/data/sqlite-day-off-repository";
import { SqliteDietRepository } from "@/data/sqlite-diet-repository";
import { SqliteDoseRepository } from "@/data/sqlite-dose-repository";
import { SqliteFoodListRepository } from "@/data/sqlite-food-list-repository";
import { SqliteLessonRepository } from "@/data/sqlite-lesson-repository";
import { SqliteMealRepository } from "@/data/sqlite-meal-repository";
import { SqliteMedicineRepository } from "@/data/sqlite-medicine-repository";
import { SqlitePlanRepository } from "@/data/sqlite-plan-repository";
import { SqliteReminderSettingsRepository } from "@/data/sqlite-reminder-settings-repository";
import { SqliteReportQuestionsRepository } from "@/data/sqlite-report-questions-repository";
import { SqliteShotRepository } from "@/data/sqlite-shot-repository";
import { SqliteStuckEventRepository } from "@/data/sqlite-stuck-event-repository";
import { SqliteVisitRepository } from "@/data/sqlite-visit-repository";
import { SqliteWeeklyAnswerRepository } from "@/data/sqlite-weekly-answer-repository";
import type { KeptBadges } from "@/domain/badges";
import type { DietPhase, DietPhaseDetails } from "@/domain/diet";
import type { FoodMark, FoodRecord, MealDraft } from "@/domain/food";
import type { LessonId } from "@/domain/lessons";
import { startingSettings, withSetupAnswer, type ReminderSettings } from "@/domain/reminders";
import type { Dose, Medicine, MedicineDraft, MedicineRecord, ShotGiven } from "@/domain/medicine";
import type { SetupDraft } from "@/domain/setup";
import type {
  CheckIn,
  Child,
  DayOff,
  Diary,
  DoctorPlan,
  LocalDate,
  StuckEvent,
} from "@/domain/types";
import { withVisitDays, type Visit, type VisitDraft } from "@/domain/visits";
import type { WeeklyAnswer } from "@/domain/weekly";

export interface ChildRecord {
  child: Child;
  /** Includes the days their visits mark, which are never stored. */
  diary: Diary;
  medicines: MedicineRecord[];
  /** Medicines the family removed, with what was given. Only for the doctor report. */
  pastMedicines: MedicineRecord[];
  food: FoodRecord;
  /** Every food-stuck event, including the ones that belong to a check-in. */
  stuckEvents: StuckEvent[];
  diet: DietPhase[];
  visits: Visit[];
  weekly: WeeklyAnswer[];
  /** Their own questions for the doctor report. */
  reportQuestions: string;
  badges: KeptBadges;
  /** Days with any dose marked given. */
  daysGiven: number;
}

/** What the whole family shares, no matter whose page is open. */
export interface SharedRecord {
  lessonsRead: LessonId[];
  reminders: ReminderSettings;
}

/** The one place that connects the use cases to SQLite. */
export function createFamily(db: SqlDatabase, stamp: RowStamp) {
  const children = new SqliteChildRepository(db, stamp);
  const plans = new SqlitePlanRepository(db, stamp);
  const stuckEvents = new SqliteStuckEventRepository(db, stamp);

  const checkIns = new SqliteCheckInRepository(db, stamp);
  const daysOff = new SqliteDayOffRepository(db);

  const saveChild = new SaveChild(children);
  const savePlan = new SavePlan(plans);

  const saveCheckIn = new SaveCheckIn(checkIns);
  const markDayOff = new MarkDayOff(daysOff, checkIns);
  const recordStuck = new RecordStuck(stuckEvents, checkIns);

  const medicines = new SqliteMedicineRepository(db, stamp);
  const doses = new SqliteDoseRepository(db);
  const shots = new SqliteShotRepository(db, stamp);
  const saveMedicine = new SaveMedicine(medicines);
  const markDose = new MarkDose(medicines, doses);
  const giveShot = new GiveShot(medicines, shots);
  const recordLateShot = new RecordLateShot(medicines, shots);
  const moveShot = new MoveShot(medicines);

  const meals = new SqliteMealRepository(db, stamp);
  const foodLists = new SqliteFoodListRepository(db);
  const saveMeal = new SaveMeal(meals);

  const diet = new SqliteDietRepository(db, stamp);
  const visits = new SqliteVisitRepository(db, stamp);
  const saveDietPhase = new SaveDietPhase(diet);
  const saveVisit = new SaveVisit(visits);
  const weeklyAnswers = new SqliteWeeklyAnswerRepository(db);
  const reportQuestions = new SqliteReportQuestionsRepository(db);
  const saveWeeklyAnswer = new SaveWeeklyAnswer(weeklyAnswers);

  const badges = new SqliteBadgeRepository(db);
  const lessons = new SqliteLessonRepository(db);
  const reminderSettings = new SqliteReminderSettingsRepository(db);
  const awardMedicineBadge = new AwardMedicineBadge(badges, medicines, doses);
  const awardWelcomeBack = new AwardWelcomeBack(badges, checkIns);

  const reminders = async (): Promise<ReminderSettings> =>
    (await reminderSettings.get()) ?? startingSettings(await children.list());

  const withGiven = async (list: Medicine[]): Promise<MedicineRecord[]> => {
    const records: MedicineRecord[] = [];
    for (const medicine of list) {
      records.push({
        medicine,
        doses: await doses.list(medicine.id),
        shots: await shots.list(medicine.id),
      });
    }
    return records;
  };

  const medicineRecords = async (childId: string) => withGiven(await medicines.list(childId));

  const diary = async (childId: string): Promise<Diary> => ({
    checkIns: await checkIns.list(childId),
    daysOff: await daysOff.list(childId),
  });

  const food = async (childId: string): Promise<FoodRecord> => ({
    meals: await meals.list(childId),
    lists: await foodLists.get(childId),
  });

  return {
    /** Every child with everything written down about them, in the order they were added. */
    load: async (): Promise<ChildRecord[]> => {
      const records: ChildRecord[] = [];
      for (const child of await children.list()) {
        const childVisits = await visits.list(child.id);
        records.push({
          child,
          diary: withVisitDays(await diary(child.id), childVisits),
          medicines: await medicineRecords(child.id),
          pastMedicines: await withGiven(await medicines.listRemoved(child.id)),
          food: await food(child.id),
          stuckEvents: await stuckEvents.list(child.id),
          diet: await diet.list(child.id),
          visits: childVisits,
          weekly: await weeklyAnswers.list(child.id),
          reportQuestions: await reportQuestions.get(child.id),
          badges: await badges.get(child.id),
          daysGiven: await doses.daysGiven(child.id),
        });
      }
      return records;
    },
    loadShared: async (): Promise<SharedRecord> => ({
      lessonsRead: await lessons.read(),
      reminders: await reminders(),
    }),
    children: () => children.list(),
    saveChild: async (draft: SetupDraft, id?: string) => {
      const settings = await reminders();
      const before = (await children.list()).find((c) => c.id === id)?.answers.reminder ?? null;
      const childId = await saveChild.execute(draft, id);
      // Only a new answer counts, so changing a name doesn't undo what they set under Reminders.
      const answer = draft.answers.reminder;
      if (answer !== before) await reminderSettings.save(withSetupAnswer(settings, answer));
      return childId;
    },
    removeChild: (id: string) => children.remove(id),
    savePlan: async (childId: string, plan: DoctorPlan) => {
      const result = await savePlan.execute(childId, plan);
      if (result === "saved") await badges.keep(childId, "plan", 1);
      return result;
    },
    reportShared: (childId: string) => badges.keep(childId, "report", 1),
    readLesson: (lesson: LessonId) => lessons.markRead(lesson),
    saveReminders: (settings: ReminderSettings) => reminderSettings.save(settings),
    stuckEvents: (childId: string) => stuckEvents.list(childId),
    recordStuck: (event: StuckEvent) => recordStuck.execute(event),
    /** Only what the family wrote down, without the days their visits mark. */
    diary,
    saveCheckIn: async (childId: string, checkIn: CheckIn, today: LocalDate) => {
      await saveCheckIn.execute(childId, checkIn, today);
      await awardWelcomeBack.execute(childId);
    },
    markDayOff: (childId: string, dayOff: DayOff, today: LocalDate) =>
      markDayOff.execute(childId, dayOff, today),
    undoDayOff: (childId: string, date: LocalDate) => daysOff.remove(childId, date),

    medicines: medicineRecords,
    addMedicine: (childId: string, draft: MedicineDraft) => saveMedicine.add(childId, draft),
    changeMedicine: (id: string, draft: MedicineDraft) => saveMedicine.change(id, draft),
    removeMedicine: (id: string) => medicines.remove(id),
    markDose: async (dose: Dose) => {
      await markDose.execute(dose);
      await awardMedicineBadge.execute(dose.medicineId);
    },
    undoDose: (dose: Dose) => doses.remove(dose),
    giveShot: (medicineId: string, spot: ShotGiven["spot"], today: LocalDate) =>
      giveShot.execute(medicineId, spot, today),
    recordLateShot: (late: LateShot, today: LocalDate) => recordLateShot.execute(late, today),
    moveShot: (medicineId: string, nextShot: LocalDate | null) =>
      moveShot.execute(medicineId, nextShot),

    food,
    addMeal: (childId: string, draft: MealDraft, today: LocalDate) =>
      saveMeal.add(childId, draft, today),
    changeMeal: (id: string, draft: MealDraft, today: LocalDate) =>
      saveMeal.change(id, draft, today),
    removeMeal: (id: string) => meals.remove(id),
    markFood: (childId: string, mark: FoodMark) => foodLists.add(childId, mark),
    unmarkFood: (childId: string, mark: FoodMark) => foodLists.remove(childId, mark),

    addPhase: (childId: string, phase: DietPhaseDetails) => saveDietPhase.add(childId, phase),
    changePhase: (id: string, phase: DietPhaseDetails) => saveDietPhase.change(id, phase),
    removePhase: (id: string) => diet.remove(id),
    addVisit: (childId: string, draft: VisitDraft) => saveVisit.add(childId, draft),
    changeVisit: (id: string, draft: VisitDraft) => saveVisit.change(id, draft),
    removeVisit: (id: string) => visits.remove(id),
    saveWeeklyAnswer: (childId: string, answer: WeeklyAnswer, today: LocalDate) =>
      saveWeeklyAnswer.execute(childId, answer, today),
    saveReportQuestions: (childId: string, words: string) => reportQuestions.save(childId, words),
  };
}

export type Family = ReturnType<typeof createFamily>;
