import { addDays } from "./dates";
import type { DietPhase } from "./diet";
import type { Medicine, MedicineRecord } from "./medicine";
import {
  countIn,
  DAYS_FOR_CHANGE,
  direction,
  isIn,
  isLikely,
  type BeforeAndAfter,
} from "./patterns";
import type { CheckIn, LocalDate } from "./types";
import type { Visit } from "./visits";

/**
 * Something written down that could change how eating goes. A medicine's day is the first one it was
 * marked given in the app. Nobody is asked when it really started, so the app never says it did.
 */
export type CareChange =
  | { kind: "diet-started" | "diet-ended"; date: LocalDate; phase: DietPhase }
  | { kind: "first-marked"; date: LocalDate; medicine: Medicine }
  | { kind: "stretching"; date: LocalDate };

export type Verdict = "chance" | "fewer-hard" | "fewer-hard-more-tricks" | "more-hard";

export interface Comparison extends BeforeAndAfter {
  since: CareChange;
  verdict: Verdict;
  /** Anything else that changed between the first check-in and today, oldest first. */
  alsoChanged: CareChange[];
}

/** What's needed to compare the days before and after a treatment. */
export interface CareRecord {
  checkIns: CheckIn[];
  diet: DietPhase[];
  /** Medicines the family uses now. */
  medicines: MedicineRecord[];
  /** Medicines the family took out of the app. */
  pastMedicines: MedicineRecord[];
  visits: Visit[];
}

export function firstMarked({ doses, shots }: MedicineRecord): LocalDate | null {
  return [...doses, ...shots].map((given) => given.date).sort()[0] ?? null;
}

function marked(records: MedicineRecord[]): CareChange[] {
  return records.flatMap((record): CareChange[] => {
    const date = firstMarked(record);
    return date ? [{ kind: "first-marked", date, medicine: record.medicine }] : [];
  });
}

function started(phases: DietPhase[]): CareChange[] {
  return phases.flatMap((phase): CareChange[] =>
    phase.starts ? [{ kind: "diet-started", date: phase.starts, phase }] : [],
  );
}

/** The last day still counts as part of the phase. */
function ended(phases: DietPhase[], today: LocalDate): CareChange[] {
  return phases.flatMap((phase): CareChange[] =>
    phase.ends && phase.ends < today ? [{ kind: "diet-ended", date: phase.ends, phase }] : [],
  );
}

function verdictOn(sides: BeforeAndAfter): Verdict {
  if (!isLikely(sides, "hard")) return "chance";
  if (direction(sides, "hard") === "up") return "more-hard";
  return direction(sides, "tricks") === "up" ? "fewer-hard-more-tricks" : "fewer-hard";
}

/**
 * Compares check-in days before and after the newest treatment that has enough on both sides. Only
 * a treatment that's still going counts, because the days after it ended aren't days on it.
 */
export function beforeAndAfter(record: CareRecord, today: LocalDate): Comparison | null {
  const { checkIns, diet, medicines, pastMedicines, visits } = record;
  const [firstDay] = checkIns.map((c) => c.date).sort();
  if (!firstDay) return null;

  const foodsOut = diet.filter((p) => p.kind === "out" && (p.ends === null || p.ends >= today));
  const treatments = [...started(foodsOut), ...marked(medicines)]
    .filter((change) => isIn({ from: firstDay, to: today }, change.date))
    .sort((a, b) => b.date.localeCompare(a.date));

  const sidesOf = ({ date }: CareChange): BeforeAndAfter => ({
    before: countIn(checkIns, { from: firstDay, to: addDays(date, -1) }),
    after: countIn(checkIns, { from: date, to: today }),
  });
  const since = treatments.find((change) => {
    const { before, after } = sidesOf(change);
    return before.days >= DAYS_FOR_CHANGE && after.days >= DAYS_FOR_CHANGE;
  });
  if (!since) return null;

  const stretched = visits.filter((v) => v.kind !== "scope");
  const alsoChanged = [
    ...started(diet.filter((p) => since.kind !== "diet-started" || p !== since.phase)),
    ...ended(diet, today),
    ...marked([...medicines, ...pastMedicines]).filter(
      (m) =>
        since.kind !== "first-marked" ||
        m.kind !== "first-marked" ||
        m.medicine.id !== since.medicine.id,
    ),
    ...stretched.map((visit): CareChange => ({ kind: "stretching", date: visit.date })),
  ]
    .filter((change) => isIn({ from: addDays(firstDay, 1), to: today }, change.date))
    .sort((a, b) => a.date.localeCompare(b.date));

  const sides = sidesOf(since);
  return { ...sides, since, verdict: verdictOn(sides), alsoChanged };
}
