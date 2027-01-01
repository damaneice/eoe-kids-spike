import { isPhaseNow, type DietPhase } from "./diet";
import type { LocalDate } from "./types";
import type { Visit } from "./visits";

export type StepStatus = "done" | "now" | "next" | "later";

interface StepTime {
  status: StepStatus;
  /** Where it goes in the order. Null goes last. */
  at: LocalDate | null;
}

export type TimelineStep = StepTime &
  ({ kind: "phase"; phase: DietPhase } | { kind: "visit"; visit: Visit });

function phaseTime(phase: DietPhase, today: LocalDate): StepTime {
  if (phase.ends && phase.ends < today) return { status: "done", at: phase.starts ?? phase.ends };
  if (isPhaseNow(phase, today)) return { status: "now", at: phase.starts };
  return { status: phase.starts ? "next" : "later", at: phase.starts };
}

function visitTime({ date }: Visit, today: LocalDate): StepTime {
  if (date === today) return { status: "now", at: date };
  return { status: date < today ? "done" : "next", at: date };
}

function byDate(a: TimelineStep, b: TimelineStep): number {
  if (a.at === b.at) return 0;
  if (a.at === null) return 1;
  if (b.at === null) return -1;
  return a.at < b.at ? -1 : 1;
}

/**
 * Diet phases and visits in date order, then phases with no start date in the order they were
 * added. Visits from before the plan's first date are left out, since they aren't part of it.
 */
export function dietTimeline(
  { diet, visits }: { diet: DietPhase[]; visits: Visit[] },
  today: LocalDate,
): TimelineStep[] {
  const starts = diet.flatMap((p) => p.starts ?? []).sort();
  const from = starts[0] !== undefined && starts[0] < today ? starts[0] : today;
  return [
    ...diet.map((phase): TimelineStep => ({ kind: "phase", phase, ...phaseTime(phase, today) })),
    ...visits
      .filter((v) => v.date >= from)
      .map((visit): TimelineStep => ({ kind: "visit", visit, ...visitTime(visit, today) })),
  ].sort(byDate);
}
