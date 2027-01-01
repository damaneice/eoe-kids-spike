import { daysGiven, untilLastDose, wasGivenIn } from "@/domain/days-given";
import type { DietPhase } from "@/domain/diet";
import type { MedicineRecord } from "@/domain/medicine";
import { isIn, patternsOf, type Period } from "@/domain/patterns";
import type { LocalDate } from "@/domain/types";
import type { Visit } from "@/domain/visits";
import { weekOf, type WeeklyAnswer } from "@/domain/weekly";
import type { ChildRecord } from "@/family";
import { monthDay, monthDayYear } from "./day-names";
import { describeStuck, describeTextures, foodsOf } from "./describe-care";
import { labels, patterns, report as words } from "./strings";

export interface ReportLine {
  label: string;
  /** May have several lines. Anything the family typed is in here exactly as they typed it. */
  text: string;
}

/** The doctor report, ready to show on the screen or put on a page. */
export interface ReportContent {
  heading: string;
  range: string;
  lines: ReportLine[];
  disclaimer: string;
}

function dosesLine(name: string, record: MedicineRecord, period: Period): string {
  const days = daysGiven(record, period);
  if (!days) return name;
  const line = words.given(name, words.countOfDays(days.given, days.of));
  if (days.slots.length < 2) return line;
  const slots = days.slots.map((s) => `${labels.slot[s.slot].toLowerCase()} ${s.given}`);
  return `${line} (${slots.join(", ")})`;
}

/** The dates a shot was marked given, or the days other medicines were. Never what was missed. */
function medicineLine(name: string, record: MedicineRecord, period: Period): string {
  if (record.medicine.kind !== "shot") return dosesLine(name, record, period);
  const dates = record.shots.map((s) => s.date).filter((date) => isIn(period, date));
  return dates.length > 0 ? words.given(name, dates.sort().map(monthDay).join(", ")) : name;
}

function medicineText({ medicines, pastMedicines }: ChildRecord, period: Period): string {
  const now = medicines.map((record) => medicineLine(record.medicine.name, record, period));
  const removed = pastMedicines
    .filter((record) => wasGivenIn(record, period))
    .map((record) =>
      medicineLine(words.removed(record.medicine.name), record, untilLastDose(record, period)),
    );
  return [...now, ...removed].join("\n") || words.noneAdded;
}

function phaseText(status: string, phase: DietPhase): string {
  const { kind, starts, ends, notes } = phase;
  const from = starts ? monthDayYear(starts) : "";
  const dates = ends ? words.dates(from, monthDayYear(ends)) : words.noEnd(from);
  const line = `${status}: ${words.phase[kind]}: ${foodsOf(phase)} (${dates})`;
  return notes.trim() ? `${line}\n${words.phaseNotes}: ${notes}` : line;
}

/** What's in the plan today, then anything that ended during these days. */
function dietText(diet: DietPhase[], period: Period): string {
  if (diet.length === 0) return words.noDiet;
  const today = period.to;
  const started = diet.filter((p) => p.starts !== null && p.starts <= today);
  const now = started.filter((p) => p.ends === null || p.ends >= today);
  const done = started.filter((p) => p.ends && p.ends < today && isIn(period, p.ends));
  return [
    ...(now.length > 0 ? now.map((p) => phaseText(words.phaseNow, p)) : [words.noDietNow]),
    ...done.map((p) => phaseText(words.phaseDone, p)),
  ].join("\n");
}

function hasResults({ report, eosinophils }: Visit): boolean {
  return report.trim() !== "" || eosinophils.trim() !== "";
}

function pastVisitText({ date, kind, report, eosinophils }: Visit): string {
  return [
    `${monthDayYear(date)}: ${words.visit[kind]}`,
    eosinophils.trim() && `${words.eosinophils}: ${eosinophils}`,
    report.trim() && `${words.reportSays}: ${report}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Every visit, newest first, then the ones to come. */
function visitText(visits: Visit[], today: LocalDate): string {
  const isPast = (visit: Visit) => visit.date < today || hasResults(visit);
  const byDate = [...visits].sort((a, b) => a.date.localeCompare(b.date));
  const past = byDate.filter(isPast).reverse().map(pastVisitText);
  const ahead = byDate
    .filter((visit) => !isPast(visit))
    .map(({ date, kind }) => `${words.next}: ${monthDayYear(date)}: ${words.visit[kind]}`);
  return [...past, ...ahead].join("\n") || words.noneAdded;
}

function weeklyText(answers: WeeklyAnswer[], period: Period): string {
  return answers
    .filter(({ week }) => week >= weekOf(period.from) && week <= period.to)
    .sort((a, b) => b.week.localeCompare(a.week))
    .map(({ week, amount, changes }) => {
      const what = changes.map((change) => patterns.changes[change].toLowerCase()).join(", ");
      const answer = [patterns.amounts[amount], what].filter(Boolean).join(": ");
      return patterns.weekSpoken(monthDay(week), answer);
    })
    .join("\n");
}

/**
 * One page about the last six weeks, the same days the charts show. Scopes are the exception: every
 * one is listed, because they're far apart. A line with nothing to say is left out, except food
 * stuck, medicines, diet and scopes.
 */
export function reportContent(record: ChildRecord, today: LocalDate): ReportContent {
  const { child, diary } = record;
  const found = patternsOf(diary.checkIns, today);
  const { period, days } = found;
  const stuck = record.stuckEvents.filter((event) => isIn(period, event.date)).map(describeStuck);
  const hiding = found.hiding ? `\n${words.hiding} ${patterns.onlyAScope}` : "";
  const ifCheckedIn = (text: string) => (days > 0 ? text : "");
  const dates = words.dates(monthDay(period.from), monthDay(period.to));

  const lines: ReportLine[] = [
    { label: words.hard, text: ifCheckedIn(words.countOf(found.hard, days)) },
    { label: words.threwUp, text: ifCheckedIn(words.countOfDays(found.threwUp, days)) },
    { label: words.stuck, text: stuck.join("\n") || words.noneNoted },
    { label: words.tricks, text: ifCheckedIn(words.countOf(found.tricks, days) + hiding) },
    { label: words.hardToGetDown, text: describeTextures(found.textures) },
    { label: words.medicines, text: medicineText(record, period) },
    { label: words.diet, text: dietText(record.diet, period) },
    { label: words.scopes, text: visitText(record.visits, today) },
    {
      label: words.askFoods,
      text: record.food.lists.ask.map((food) => labels.foodGroup[food]).join(", "),
    },
    { label: words.weekly, text: weeklyText(record.weekly, period) },
  ];
  return {
    heading: words.heading(child.name, labels.ageGroup[child.ageGroup]),
    range: diary.checkIns.length > 0 ? words.range(days, dates) : words.noCheckIns,
    lines: lines.filter((line) => line.text !== ""),
    disclaimer: words.disclaimer,
  };
}
