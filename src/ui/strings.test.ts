/// <reference types="node" />
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  afterward,
  badges,
  checkIn,
  dayOff,
  emergency,
  finish,
  dayWords,
  diet,
  food,
  foodClues,
  kidAndTeenFoods,
  mealForm,
  labels,
  lessons,
  lessonWords,
  medicineForm,
  medicines,
  shotForm,
  patterns,
  phaseForm,
  planForm,
  reminders,
  report,
  setup,
  today,
  visitForm,
  visits,
} from "./strings";

const handoff = readFileSync("docs/handoff/3-exact-wording.md", "utf8");

/** Guards rule 14: this wording can't drift from the handoff without a test failing. */
describe("wording matches the handoff", () => {
  // These four aren't in the handoff's wording file. See the notes beside them in strings.ts.
  const { whosePlan, planUnavailable, callFailedTitle, callFailed, ...fromHandoff } = emergency;
  const { chooseChild, lastSevenDays, hello, changeEvening, ...todayWords } = today;
  const { whoIsCheckingIn, addWhatHappened, changeWhatHappened, when, ...checkInWords } = checkIn;
  const { tellYourDoctor, ...finishWords } = finish;
  const { changeIntro, ...medicineFormWords } = medicineForm;
  const { sides, ...foodWords } = food;
  const { remove, ...mealFormWords } = mealForm;
  const fromPrototype = new Set(Object.values(kidAndTeenFoods));
  const { foodGroupShort, ...labelWords } = labels;
  const { read, linkFailed, ...lessonScreenWords } = lessons;
  const { keepOpening, hour, minutes, earlier, later, ...askedReminders } = reminders;
  const { notAsked, allow, denied, openSettings, ...reminderScreenWords } = askedReminders;
  // One line had to change, because the red button isn't on every main screen any more.
  const [stuckIntro, stuckChanged = ""] = lessonWords["food-stuck"].paragraphs;
  const stuckAsWritten = stuckChanged.replace("in every check-in", "on every main screen");
  const lessonText = {
    ...lessonWords,
    "food-stuck": { ...lessonWords["food-stuck"], paragraphs: [stuckIntro, stuckAsWritten] },
  };
  const { removeTitle, removeWarning, ...phaseFormWords } = phaseForm;
  const {
    pickDate,
    removeTitle: removeVisitTitle,
    removeWarning: removeVisitWarning,
    ...visitFormWords
  } = visitForm;
  const visitWords = { ...visits, kind: { ...visits.kind, both: "" } };
  // careChanges and medicine details in the report aren't in the handoff either.
  const { cannotShare, shareFailed, visit, ...reportWords } = report;
  const { both, ...reportVisitWords } = visit;
  const { noCount, noDays, ...patternWords } = patterns;
  const all = [
    fromHandoff,
    afterward,
    planForm,
    setup,
    { ...labelWords, food: Object.values(labels.food).filter((f) => !fromPrototype.has(f)) },
    dayWords,
    foodWords,
    mealFormWords,
    foodClues,
    diet,
    phaseFormWords,
    visitWords,
    visitFormWords,
    todayWords,
    checkInWords,
    dayOff,
    finishWords,
    medicineFormWords,
    medicines,
    shotForm,
    lessonScreenWords,
    lessonText,
    badges,
    reminderScreenWords,
    patternWords,
    reportWords,
    reportVisitWords,
  ].flatMap(function texts(value: unknown): string[] {
    if (typeof value === "string") return [value.trim()];
    if (typeof value !== "object" || value === null) return [];
    return Object.values(value).flatMap(texts);
  });

  it.each([...new Set(all)])("%s", (text) => expect(handoff.includes(text)).toBe(true));

  it.each([
    patterns.question("Mia"),
    patterns.hidingCounts({
      before: { days: 16, hard: 13, tricks: 4 },
      after: { days: 18, hard: 4, tricks: 14 },
    }),
    patterns.weekSpoken("Nov 18", patterns.hardSpoken(4, 4)),
    patterns.weekSpoken("Nov 18", patterns.tricksSpoken(1, 4)),
    patterns.weekSpoken("Nov 18", patterns.noCheckIns),
    patterns.early(19),
    patterns.changeSince("milk came out"),
    report.range(34, report.dates("Nov 18", "Dec 29")),
  ])("%s", (text) => expect(handoff).toContain(text));
});
