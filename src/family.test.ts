/// <reference types="node" />
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { migrate } from "@/data/migrations";
import type { SqlDatabase } from "@/data/sql-database";
import { blankCheckIn } from "@/domain/check-in";
import { NEW_PHASE, type DietPhaseDetails } from "@/domain/diet";
import { newMeal, toggleFood, toggleGroup } from "@/domain/food";
import { NEW_MEDICINE, type MedicineDraft } from "@/domain/medicine";
import { NO_ANSWERS, type SetupDraft } from "@/domain/setup";
import { NEW_VISIT, type VisitDraft } from "@/domain/visits";
import { weekOf } from "@/domain/weekly";
import { createFamily, type Family } from "./family";

/** Runs the real SQL against Node's own SQLite, behind the same interface as expo-sqlite. */
function nodeDatabase(path: string): SqlDatabase & { close(): void } {
  const db = new DatabaseSync(path);
  return {
    execAsync: async (sql) => db.exec(sql),
    runAsync: async (sql, params) => db.prepare(sql).run(...params),
    getAllAsync: async <Row>(sql: string, params: (string | number | null)[]) =>
      db.prepare(sql).all(...params) as Row[],
    getFirstAsync: async <Row>(sql: string, params: (string | number | null)[]) =>
      (db.prepare(sql).get(...params) as Row | undefined) ?? null,
    withTransactionAsync: async (task) => {
      db.exec("BEGIN");
      try {
        await task();
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    close: () => db.close(),
  };
}

const mia: SetupDraft = {
  name: " Mia ",
  ageGroup: "kid",
  answers: { ...NO_ANSWERS, diagnosis: "yes", signs: ["threw-up"] },
};
const plan = {
  words: "  Call our office.\n\nAfter hours: go to the “ER”  ",
  doctor: "Dr. R",
  phone: "555-0142",
};
const event = {
  date: "2026-12-30",
  ending: "came-up",
  duration: null,
  foods: ["meat", "bread"],
  care: "called-doctor",
} as const;

let folder: string;
let db: ReturnType<typeof nodeDatabase>;
let family: Family;

async function open() {
  db = nodeDatabase(join(folder, "test.db"));
  await migrate(db);
  let id = 0;
  family = createFamily(db, {
    newId: () => `${Date.now()}-${++id}`,
    now: () => "2026-12-30T12:00:00.000Z",
  });
}

beforeEach(async () => {
  folder = mkdtempSync(join(tmpdir(), "bear-"));
  await open();
});

afterEach(() => {
  db.close();
  rmSync(folder, { recursive: true });
});

describe("family", () => {
  it("keeps everything after the app is closed and reopened", async () => {
    const id = await family.saveChild(mia);
    await family.savePlan(id, plan);
    await family.recordStuck({ childId: id, ...event, foods: [...event.foods] });

    db.close();
    await open();

    expect(await family.children()).toEqual([
      { id, name: "Mia", ageGroup: "kid", answers: mia.answers, plan },
    ]);
    expect(await family.stuckEvents(id)).toEqual([{ childId: id, ...event }]);
  });

  it("keeps the doctor's words exactly as typed", async () => {
    const id = await family.saveChild(mia);
    await family.savePlan(id, plan);
    expect((await family.children())[0]?.plan?.words).toBe(plan.words);
  });

  it("changes a child without losing their plan", async () => {
    const id = await family.saveChild(mia);
    await family.savePlan(id, plan);
    await family.saveChild({ ...mia, name: "Mimi" }, id);
    expect(await family.children()).toMatchObject([{ id, name: "Mimi", plan }]);
  });

  it("removes a plan that's saved empty", async () => {
    const id = await family.saveChild(mia);
    await family.savePlan(id, plan);
    expect(await family.savePlan(id, { words: " ", doctor: "Dr. R", phone: "" })).toBe("empty");
    expect((await family.children())[0]?.plan).toBeNull();
  });

  it("removes one child and all their records, and leaves the others", async () => {
    const first = await family.saveChild(mia);
    const second = await family.saveChild({ ...mia, name: "Theo", ageGroup: "toddler" });
    await family.savePlan(first, plan);
    await family.recordStuck({ childId: first, ...event, foods: [] });
    await family.removeChild(first);

    expect((await family.children()).map((c) => c.id)).toEqual([second]);
    expect(await family.stuckEvents(first)).toEqual([]);
    expect(await db.getAllAsync("SELECT * FROM doctor_plans", [])).toEqual([]);
  });

  describe("diary", () => {
    const TODAY = "2026-12-30";
    const checkIn = {
      ...blankCheckIn(TODAY, "day"),
      level: "hard" as const,
      signs: ["threw-up" as const, "stuck" as const],
      vomitCount: 2 as const,
      tricks: ["tiny-bites" as const],
      textures: ["meat" as const],
      food: 'Mom\'s "meatloaf"',
      stuck: {
        ending: "went-down" as const,
        duration: null,
        foods: ["meat" as const],
        care: null,
      },
    };

    it("keeps a check-in and its stuck event after reopening", async () => {
      const id = await family.saveChild(mia);
      await family.saveCheckIn(id, checkIn, TODAY);
      db.close();
      await open();
      expect((await family.diary(id)).checkIns).toEqual([checkIn]);
      expect(await family.stuckEvents(id)).toEqual([
        { childId: id, date: TODAY, ...checkIn.stuck },
      ]);
    });

    it("changes a check-in in place, and drops the event if it wasn't stuck after all", async () => {
      const id = await family.saveChild(mia);
      await family.saveCheckIn(id, checkIn, TODAY);
      await family.saveCheckIn(id, checkIn, TODAY);
      expect(await family.stuckEvents(id)).toHaveLength(1);
      await family.saveCheckIn(id, { ...checkIn, signs: ["gagged"] }, TODAY);
      expect(await family.stuckEvents(id)).toEqual([]);
      expect((await family.diary(id)).checkIns).toMatchObject([
        { signs: ["gagged"], vomitCount: 0, stuck: null },
      ]);
    });

    it("counts a stuck sign as an event even with no details", async () => {
      const id = await family.saveChild(mia);
      await family.saveCheckIn(id, { ...checkIn, stuck: null }, TODAY);
      expect(await family.stuckEvents(id)).toHaveLength(1);
    });

    it("adds the red button's event to today's check-in without losing answers", async () => {
      const id = await family.saveChild(mia);
      await family.saveCheckIn(id, { ...blankCheckIn(TODAY, "day"), level: "easy" }, TODAY);
      await family.recordStuck({ childId: id, date: TODAY, ...checkIn.stuck });
      await family.recordStuck({ childId: id, date: TODAY, ...checkIn.stuck, ending: "came-up" });
      expect((await family.diary(id)).checkIns).toMatchObject([
        { level: "easy", signs: ["stuck"], stuck: { ending: "went-down" } },
      ]);
      expect((await family.stuckEvents(id)).map((e) => e.ending)).toEqual(["went-down", "came-up"]);
    });

    it("lets a check-in replace a sick day, but not the other way round", async () => {
      const id = await family.saveChild(mia);
      await family.markDayOff(id, { date: TODAY, kind: "sick" }, TODAY);
      expect((await family.diary(id)).daysOff).toEqual([{ date: TODAY, kind: "sick" }]);
      await family.saveCheckIn(id, checkIn, TODAY);
      expect((await family.diary(id)).daysOff).toEqual([]);
      await expect(family.markDayOff(id, { date: TODAY, kind: "scope" }, TODAY)).rejects.toThrow(
        "already has a check-in",
      );
    });

    it("can undo a day off", async () => {
      const id = await family.saveChild(mia);
      await family.markDayOff(id, { date: TODAY, kind: "scope" }, TODAY);
      await family.undoDayOff(id, TODAY);
      expect((await family.diary(id)).daysOff).toEqual([]);
    });

    it("won't save an empty check-in, or one from too long ago", async () => {
      const id = await family.saveChild(mia);
      const save = (c: typeof checkIn) => family.saveCheckIn(id, c, TODAY);
      await expect(family.saveCheckIn(id, blankCheckIn(TODAY, "day"), TODAY)).rejects.toThrow();
      await expect(save({ ...checkIn, date: "2026-12-01" })).rejects.toThrow("can't be changed");
      expect((await family.diary(id)).checkIns).toEqual([]);
    });
  });

  describe("medicines", () => {
    const TODAY = "2026-12-30";
    const steroid: MedicineDraft = {
      ...NEW_MEDICINE,
      name: " Eohilia ",
      kind: "steroid",
      words: "Take as “directed”\n twice",
      times: ["morning", "bedtime"],
      wait: "30",
      afterWait: "rinse-and-spit",
      week: 2,
      weekAsOf: TODAY,
    };
    const shot: MedicineDraft = {
      ...NEW_MEDICINE,
      name: "Dupixent",
      kind: "shot",
      schedule: "every-2-weeks",
      nextShot: TODAY,
      fridgeTime: "45",
      shotsLeft: "2",
    };
    let child: string;
    const only = async () => (await family.medicines(child))[0];

    beforeEach(async () => {
      child = await family.saveChild(mia);
    });

    it("keeps the label's words exactly after reopening", async () => {
      const medicineId = await family.addMedicine(child, steroid);
      await family.markDose({ medicineId, date: TODAY, slot: "morning" });
      db.close();
      await open();
      expect(await only()).toEqual({
        medicine: { ...steroid, id: medicineId, name: "Eohilia", reminders: [] },
        doses: [{ medicineId, date: TODAY, slot: "morning" }],
        shots: [],
      });
    });

    it("undoes one dose and keeps the others", async () => {
      const medicineId = await family.addMedicine(child, steroid);
      const morning = { medicineId, date: TODAY, slot: "morning" as const };
      const bedtime = { ...morning, slot: "bedtime" as const };
      await family.markDose(morning);
      await family.markDose(bedtime);
      await family.undoDose(morning);
      expect((await only()).doses).toEqual([bedtime]);
    });

    it("moves the next date after a shot given on its day", async () => {
      const id = await family.addMedicine(child, shot);
      expect(await family.giveShot(id, "left-thigh", TODAY)).toBe("2027-01-13");
      expect(await only()).toMatchObject({
        medicine: { nextShot: "2027-01-13", shotsLeft: "1" },
        shots: [{ date: TODAY, spot: "left-thigh" }],
      });
      await expect(family.giveShot(id, null, TODAY)).rejects.toThrow("No shot is due");
    });

    it("counts from the due day when a shot given on time is marked later", async () => {
      const id = await family.addMedicine(child, { ...shot, nextShot: "2026-12-27" });
      expect(await family.giveShot(id, null, TODAY)).toBe("2027-01-10");
      expect((await only()).shots).toMatchObject([{ date: "2026-12-27" }]);
    });

    it.each(["every-week", "every-2-weeks", "other", null] as const)(
      "never fills in a date after a late or missed shot (%s)",
      async (schedule) => {
        const id = await family.addMedicine(child, { ...shot, schedule, nextShot: "2026-12-27" });
        await family.recordLateShot({ medicineId: id, givenOn: TODAY, nextShot: null }, TODAY);
        expect(await only()).toMatchObject({
          medicine: { nextShot: null, shotsLeft: "1" },
          shots: [{ date: TODAY, spot: null }],
        });
        await family.moveShot(id, "2027-01-08");
        expect((await only()).medicine).toMatchObject({ nextShot: "2027-01-08", shotsLeft: "1" });
        await family.moveShot(id, null);
        expect((await only()).medicine.nextShot).toBeNull();
      },
    );

    it("keeps exactly the date the family was given after a late shot", async () => {
      const id = await family.addMedicine(child, { ...shot, nextShot: "2026-12-27" });
      const late = { medicineId: id, givenOn: TODAY, nextShot: "2027-01-05" };
      await family.recordLateShot(late, TODAY);
      expect((await only()).medicine.nextShot).toBe("2027-01-05");
      await expect(
        family.recordLateShot({ ...late, givenOn: "2026-12-31" }, TODAY),
      ).rejects.toThrow("future");
      await expect(family.recordLateShot({ ...late, nextShot: TODAY }, TODAY)).rejects.toThrow(
        "after this one",
      );
    });

    it("hides a removed medicine but keeps what was given, until the child is removed", async () => {
      const id = await family.addMedicine(child, shot);
      await family.giveShot(id, null, TODAY);
      await family.removeMedicine(id);
      expect(await family.medicines(child)).toEqual([]);
      const kept = () => db.getAllAsync("SELECT * FROM shots_given", []);
      expect(await kept()).toHaveLength(1);
      await family.removeChild(child);
      expect(await kept()).toHaveLength(0);
    });

    it("won't save a medicine with no name or kind", async () => {
      await expect(family.addMedicine(child, { ...shot, name: " " })).rejects.toThrow("name");
      await expect(family.addMedicine(child, { ...shot, kind: null })).rejects.toThrow("kind");
    });
  });

  describe("badges, lessons and reminders", () => {
    const TODAY = "2026-12-30";
    const find = async (id: string) => (await family.load()).find((r) => r.child.id === id);

    it("keeps badges after what earned them is undone", async () => {
      const child = await family.saveChild(mia);
      const draft = { ...NEW_MEDICINE, name: "Omeprazole", kind: "everyday" as const };
      const medicineId = await family.addMedicine(child, draft);
      const dose = { medicineId, date: TODAY, slot: "today" as const };
      await family.markDose(dose);
      expect((await find(child))?.daysGiven).toBe(1);
      await family.undoDose(dose);
      await family.savePlan(child, plan);
      await family.savePlan(child, { words: "", doctor: "", phone: "" });
      await family.reportShared(child);
      db.close();
      await open();
      expect(await find(child)).toMatchObject({
        badges: { medicine: 1, plan: 1, report: 1 },
        daysGiven: 0,
      });
    });

    it("counts days given for a medicine they've removed", async () => {
      const child = await family.saveChild(mia);
      const draft = { ...NEW_MEDICINE, name: "Omeprazole", kind: "everyday" as const };
      const medicineId = await family.addMedicine(child, {
        ...draft,
        times: ["morning", "bedtime"],
      });
      await family.markDose({ medicineId, date: TODAY, slot: "morning" });
      await family.markDose({ medicineId, date: TODAY, slot: "bedtime" });
      await family.removeMedicine(medicineId);
      expect((await find(child))?.daysGiven).toBe(1);
    });

    it("shares lessons across the family, counting each once", async () => {
      await family.readLesson("school");
      await family.readLesson("school");
      expect((await family.loadShared()).lessonsRead).toEqual(["school"]);
    });

    it("takes the check-in time from setup until it's changed under Reminders", async () => {
      const draft: SetupDraft = { ...mia, answers: { ...mia.answers, reminder: "20:30" } };
      const child = await family.saveChild(draft);
      const { reminders } = await family.loadShared();
      expect(reminders).toMatchObject({ checkIn: true, checkInTime: "20:30", names: false });

      await family.saveReminders({ ...reminders, checkInTime: "18:15", names: true });
      await family.saveChild({ ...draft, name: "Mia B" }, child);
      expect((await family.loadShared()).reminders).toMatchObject({
        checkInTime: "18:15",
        names: true,
      });
      await family.saveChild({ ...draft, answers: { ...draft.answers, reminder: "off" } }, child);
      expect((await family.loadShared()).reminders.checkIn).toBe(false);
    });
  });

  describe("food", () => {
    const TODAY = "2026-12-30";
    const toast = toggleGroup(toggleFood(newMeal(TODAY), "toast"), "egg");
    let child: string;
    beforeEach(async () => {
      child = await family.saveChild(mia);
    });

    it("keeps meals and food lists after reopening", async () => {
      const draft = { ...toast, meal: "lunch" as const, other: " jam ", firstTime: true };
      await family.addMeal(child, draft, TODAY);
      await family.markFood(child, { list: "confirmed", group: "wheat" });
      await family.markFood(child, { list: "confirmed", group: "wheat" });
      await family.markFood(child, { list: "ask", group: "milk" });
      db.close();
      await open();
      expect(await family.food(child)).toEqual({
        meals: [
          {
            id: expect.any(String),
            date: TODAY,
            meal: "lunch",
            foods: ["toast"],
            other: "jam",
            groups: ["egg", "wheat"],
            firstTime: true,
          },
        ],
        lists: { ask: ["milk"], confirmed: ["wheat"] },
      });
      await family.unmarkFood(child, { list: "confirmed", group: "wheat" });
      expect((await family.food(child)).lists).toEqual({ ask: ["milk"], confirmed: [] });
    });

    it("changes, moves and removes a meal", async () => {
      await family.addMeal(child, toast, TODAY);
      const [{ id }] = (await family.food(child)).meals;
      await family.changeMeal(id, { ...toast, date: "2026-12-28", other: "soup" }, TODAY);
      expect((await family.food(child)).meals).toMatchObject([
        { id, date: "2026-12-28", other: "soup" },
      ]);
      await family.removeMeal(id);
      expect((await family.food(child)).meals).toEqual([]);
    });

    it("won't save a meal with no food, or on a day that can't be changed", async () => {
      const add = (draft: typeof toast) => family.addMeal(child, draft, TODAY);
      await expect(add({ ...newMeal(TODAY), other: "  " })).rejects.toThrow("food");
      await expect(add({ ...toast, date: "2026-12-31" })).rejects.toThrow("can't be changed");
      await expect(add({ ...toast, date: "2026-12-20" })).rejects.toThrow("can't be changed");
    });

    it("goes when the child is removed", async () => {
      await family.addMeal(child, toast, TODAY);
      await family.markFood(child, { list: "ask", group: "milk" });
      await family.removeChild(child);
      expect(await db.getAllAsync("SELECT id FROM meals", [])).toEqual([]);
      expect(await db.getAllAsync("SELECT list FROM food_lists", [])).toEqual([]);
    });
  });

  describe("diet and visits", () => {
    const TODAY = "2026-12-30";
    const ODD = '  “No milk”,\n\n\tit\'s "strict"; 100% \u00a0 \r\n ';
    const phase: DietPhaseDetails = {
      kind: "out",
      foods: ["milk", "egg"],
      other: " goat's  milk ",
      starts: "2026-11-09",
      ends: null,
      notes: ODD,
    };
    const visit: VisitDraft = {
      kind: "both",
      date: TODAY,
      prep: ODD,
      questions: ` ?${ODD}`,
      report: `${ODD}.`,
      eosinophils: " >015 /hpf ",
    };
    let child: string;
    const record = async () => (await family.load())[0];
    beforeEach(async () => {
      child = await family.saveChild(mia);
    });

    it("keeps every word exactly as typed after reopening", async () => {
      await family.addPhase(child, phase);
      await family.addVisit(child, visit);
      db.close();
      await open();
      const { diet, visits } = await record();
      expect(diet).toEqual([{ id: expect.any(String), ...phase }]);
      expect(visits).toEqual([{ id: expect.any(String), ...visit }]);
    });

    it("changes and removes a phase", async () => {
      await family.addPhase(child, phase);
      const [{ id }] = (await record()).diet;
      const changed = { ...phase, kind: "back-in" as const, starts: null, notes: " \n" };
      await family.changePhase(id, changed);
      expect((await record()).diet).toEqual([{ id, ...changed }]);
      await family.removePhase(id);
      expect((await record()).diet).toEqual([]);
    });

    it("won't save a phase with no food or backward dates", async () => {
      await expect(family.addPhase(child, NEW_PHASE)).rejects.toThrow("needs a food");
      const backward = { ...phase, ends: "2026-11-08" };
      await expect(family.addPhase(child, backward)).rejects.toThrow("before it starts");
      await family.addPhase(child, phase);
      const [{ id }] = (await record()).diet;
      await expect(family.changePhase(id, backward)).rejects.toThrow("before it starts");
      expect((await record()).diet).toEqual([{ id, ...phase }]);
    });

    it("won't save a visit with no date", async () => {
      await expect(family.addVisit(child, NEW_VISIT)).rejects.toThrow("needs a date");
      await family.addVisit(child, visit);
      const [{ id }] = (await record()).visits;
      await expect(family.changeVisit(id, { ...visit, date: null })).rejects.toThrow("date");
      expect((await record()).visits).toEqual([{ id, ...visit }]);
    });

    it("marks a visit's day by itself, without storing it", async () => {
      const marks = async () => (await record()).diary.daysOff;
      await family.addVisit(child, visit);
      const [{ id }] = (await record()).visits;
      expect(await marks()).toEqual([{ date: TODAY, kind: "scope" }]);
      expect((await family.diary(child)).daysOff).toEqual([]);

      await family.changeVisit(id, { ...visit, date: "2027-01-06" });
      expect(await marks()).toEqual([{ date: "2027-01-06", kind: "scope" }]);
      await family.removeVisit(id);
      expect(await marks()).toEqual([]);
    });

    it("lets the family check in on a visit's day", async () => {
      await family.addVisit(child, visit);
      const checkIn = { ...blankCheckIn(TODAY, "day"), level: "easy" as const };
      await family.saveCheckIn(child, checkIn, TODAY);
      expect((await record()).diary.daysOff).toEqual([]);
    });
  });

  it("won't save a child without an age", async () => {
    await expect(family.saveChild({ ...mia, ageGroup: null })).rejects.toThrow("age group");
    expect(await family.children()).toEqual([]);
  });

  it("refuses a database from a newer version of the app", async () => {
    await db.execAsync("PRAGMA user_version = 99");
    await expect(migrate(db)).rejects.toThrow("newer version");
  });

  describe("patterns and the doctor report", () => {
    const TODAY = "2026-12-30";
    const week = weekOf(TODAY);
    const only = async () => (await family.load())[0];
    let child: string;
    beforeEach(async () => {
      child = await family.saveChild(mia);
    });

    it("keeps one answer a week, and lets it be changed", async () => {
      await family.saveWeeklyAnswer(child, { week, amount: "lot", changes: ["ate-alone"] }, TODAY);
      db.close();
      await open();
      expect((await only()).weekly).toEqual([{ week, amount: "lot", changes: ["ate-alone"] }]);
      await family.saveWeeklyAnswer(child, { week, amount: "no", changes: ["ate-alone"] }, TODAY);
      expect((await only()).weekly).toEqual([{ week, amount: "no", changes: [] }]);
    });

    it("won't save an answer about another week", async () => {
      const save = (day: string) =>
        family.saveWeeklyAnswer(child, { week: day, amount: "no", changes: [] }, TODAY);
      await expect(save("2026-12-20")).rejects.toThrow("isn't this week");
      await expect(save(TODAY)).rejects.toThrow("isn't this week");
    });

    it("keeps their questions exactly as typed", async () => {
      const words = "  Why <this>?\n\n“And” that & more  ";
      await family.saveReportQuestions(child, words);
      db.close();
      await open();
      expect((await only()).reportQuestions).toBe(words);
    });

    it("keeps a removed medicine apart, with what was given", async () => {
      const draft: MedicineDraft = { ...NEW_MEDICINE, name: "Omeprazole", kind: "everyday" };
      const medicineId = await family.addMedicine(child, draft);
      const dose = { medicineId, date: TODAY, slot: "today" as const };
      await family.markDose(dose);
      expect((await only()).pastMedicines).toEqual([]);
      await family.removeMedicine(medicineId);
      expect(await only()).toMatchObject({
        medicines: [],
        pastMedicines: [{ medicine: { name: "Omeprazole" }, doses: [dose] }],
      });
    });
  });
});
