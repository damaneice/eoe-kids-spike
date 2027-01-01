import { describe, expect, it } from "vitest";
import { blankCheckIn } from "./check-in";
import { NEW_MEDICINE, type Medicine } from "./medicine";
import { remindersFor, startingSettings, withSetupAnswer, type Remindable } from "./reminders";
import { NO_ANSWERS } from "./setup";
import type { Child, ReminderChoice } from "./types";

const TODAY = "2026-12-30";
const now = { today: TODAY, time: "07:00" };

function child(id: string, reminder: ReminderChoice | null = null): Child {
  return { id, name: id, ageGroup: "kid", answers: { ...NO_ANSWERS, reminder }, plan: null };
}
function about(id: string, rest: Partial<Remindable> = {}): Remindable {
  return {
    child: child(id),
    diary: { checkIns: [], daysOff: [] },
    medicines: [],
    visits: [],
    ...rest,
  };
}
function medicine(rest: Partial<Medicine>) {
  const base: Medicine = { ...NEW_MEDICINE, id: "m", name: "M", kind: "everyday", reminders: [] };
  return { medicine: { ...base, ...rest }, doses: [], shots: [] };
}
const all = { ...startingSettings([]), checkIn: true };
const quiet = { ...all, checkIn: false };

describe("starting settings", () => {
  it("keeps names off, and the check-in off until someone picks a time", () => {
    expect(startingSettings([child("a")])).toMatchObject({ names: false, checkIn: false });
    expect(startingSettings([child("a", "off")]).checkIn).toBe(false);
    expect(startingSettings([child("a"), child("b", "20:30")])).toMatchObject({
      checkIn: true,
      checkInTime: "20:30",
    });
  });

  it("changes nothing when the question is skipped", () => {
    expect(withSetupAnswer(all, null)).toBe(all);
  });
});

describe("check-in reminders", () => {
  it("sends one a day for the whole family", () => {
    const reminders = remindersFor([about("a"), about("b")], all, now);
    expect(reminders).toHaveLength(14);
    expect(new Set(reminders.map((r) => r.date)).size).toBe(14);
    expect(reminders[0]).toEqual({ date: TODAY, time: "19:00", topic: "check-in", childId: null });
  });

  it("skips a day that's checked in or marked off", () => {
    const done = about("a", {
      diary: {
        checkIns: [blankCheckIn(TODAY, "day")],
        daysOff: [{ date: "2026-12-31", kind: "sick" }],
      },
    });
    expect(remindersFor([done], all, now)[0]?.date).toBe("2027-01-01");
    expect(remindersFor([done, about("b")], all, now)[0]).toMatchObject({
      date: TODAY,
      childId: "b",
    });
  });

  it("never sets one for a time that has passed", () => {
    expect(remindersFor([about("a")], all, { ...now, time: "19:00" })[0]?.date).toBe("2026-12-31");
  });
});

describe("medicine reminders", () => {
  it("come at each time picked, and stop for a dose that's given", () => {
    const record = {
      ...medicine({ times: ["morning", "bedtime"] }),
      doses: [{ medicineId: "m", date: TODAY, slot: "morning" as const }],
    };
    const [first, second] = remindersFor([about("a", { medicines: [record] })], quiet, now);
    expect(first).toMatchObject({ date: TODAY, time: "20:00", topic: "medicine" });
    expect(second).toMatchObject({ date: "2026-12-31", time: "08:00" });
  });

  it("send one for two medicines at the same time", () => {
    const medicines = [medicine({ times: ["morning"] }), medicine({ id: "n", times: ["morning"] })];
    const reminders = remindersFor([about("a", { medicines })], quiet, now);
    expect(reminders.filter((r) => r.date === TODAY)).toHaveLength(1);
  });

  it("aren't guessed for a medicine with no times", () => {
    expect(remindersFor([about("a", { medicines: [medicine({})] })], quiet, now)).toEqual([]);
  });
});

describe("shot reminders", () => {
  const shot = (rest: Partial<Medicine>) =>
    remindersFor(
      [
        about("a", {
          medicines: [medicine({ kind: "shot", nextShot: "2027-01-13", shotsLeft: "3", ...rest })],
        }),
      ],
      quiet,
      now,
    ).map((r) => `${r.date} ${r.topic}`);

  it("are only the ones picked", () => {
    expect(shot({ reminders: ["day-before", "day-of", "fridge"] })).toEqual([
      "2027-01-12 shot-tomorrow",
      "2027-01-13 shot-today",
    ]);
    expect(shot({ reminders: ["fridge"] })).toEqual(["2027-01-13 shot-today"]);
    expect(shot({ reminders: [] })).toEqual([]);
  });

  it("never exist without a date from the family", () => {
    expect(shot({ nextShot: null, reminders: ["day-before", "day-of", "reorder"] })).toEqual([]);
  });

  it("say to reorder a week ahead, only when one or none are left", () => {
    expect(shot({ reminders: ["reorder"] })).toEqual([]);
    expect(shot({ reminders: ["reorder"], shotsLeft: "1" })).toEqual(["2027-01-06 reorder"]);
    expect(shot({ reminders: ["reorder"], shotsLeft: null })).toEqual([]);
  });
});

it("reminds a week and a day before a visit", () => {
  const visit = { kind: "scope", prep: "", questions: "", report: "", eosinophils: "" } as const;
  const visits = [{ ...visit, id: "v", date: "2027-01-08" }];
  expect(remindersFor([about("a", { visits })], quiet, now).map((r) => r.date)).toEqual([
    "2027-01-01",
    "2027-01-07",
  ]);
});

it("stays under the phone's limit and keeps dates booked far ahead", () => {
  const times = ["morning", "midday", "evening", "bedtime"] as const;
  const medicines = [
    medicine({ times: [...times] }),
    medicine({ id: "s", kind: "shot", nextShot: "2027-03-01", reminders: ["day-of"] }),
  ];
  const reminders = remindersFor([about("a", { medicines })], all, now);
  expect(reminders).toHaveLength(60);
  expect(reminders.at(-1)).toMatchObject({ date: "2027-03-01", topic: "shot-today" });
  // At least the week the screen promises, even with every reminder on.
  expect(reminders.some((r) => r.date === "2027-01-08" && r.topic === "check-in")).toBe(true);
});

it("sends nothing when everything is off", () => {
  const off = { ...quiet, medicines: false, shots: false, visits: false };
  const medicines = [
    medicine({ times: ["morning"] }),
    medicine({ id: "s", kind: "shot", nextShot: "2027-01-13", reminders: ["day-of"] }),
  ];
  expect(remindersFor([about("a", { medicines })], off, now)).toEqual([]);
});
