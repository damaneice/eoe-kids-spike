import type { CareChange } from "@/domain/before-after";
import type { DietPhaseDetails } from "@/domain/diet";
import type { Patterns } from "@/domain/patterns";
import type { StuckEvent } from "@/domain/types";
import { monthDay } from "./day-names";
import { careChanges as words, labels, patterns } from "./strings";

/** Only the first letter, so names such as ER keep theirs. */
function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function upperFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** “Milk and dairy, egg”, with anything the family typed left as it is. */
export function foodsOf({ foods, other }: Pick<DietPhaseDetails, "foods" | "other">): string {
  const groups = foods.map((food) => labels.foodGroup[food]).join(", ");
  return [upperFirst(groups.toLowerCase()), other].filter(Boolean).join(", ");
}

function howItEnded({ ending, duration }: StuckEvent): string {
  const end = ending ? lowerFirst(labels.stuckEnding[ending]).replace(/^it /, "") : "";
  const time = duration && duration !== "not-sure" ? labels.stuckDuration[duration] : "";
  if (ending === "went-down" && time) return `${end} in ${lowerFirst(time)}`;
  return [end, lowerFirst(time)].filter(Boolean).join(", ");
}

/** “Dec 3: went down in under 5 minutes”, then the food and the care if they were written down. */
export function describeStuck(event: StuckEvent): string {
  const { foods, care } = event;
  const details = [
    howItEnded(event),
    ...foods.map((food) => lowerFirst(labels.texture[food])),
    care && care !== "none" ? lowerFirst(labels.stuckCare[care]) : "",
  ].filter(Boolean);
  const day = monthDay(event.date);
  return details.length > 0 ? `${day}: ${details.join(", ")}` : day;
}

/** “Meat 9, bread 4, rice 2” */
export function describeTextures(textures: Patterns["textures"]): string {
  return upperFirst(
    textures
      .map(({ texture, days }) => `${lowerFirst(labels.texture[texture])} ${days}`)
      .join(", "),
  );
}

/** “Milk and dairy came out” */
export function describeChange(change: CareChange): string {
  switch (change.kind) {
    case "stretching":
      return words.stretching;
    case "first-marked":
      return words.firstMarked(change.medicine.name);
    case "diet-started": {
      const foods = foodsOf(change.phase);
      return change.phase.kind === "out" ? words.cameOut(foods) : words.cameBackIn(foods);
    }
    case "diet-ended": {
      const foods = lowerFirst(foodsOf(change.phase));
      return change.phase.kind === "out" ? words.outEnded(foods) : words.backInEnded(foods);
    }
  }
}

/** “What changed since milk and dairy came out?” */
export function changeQuestion(since: CareChange): string {
  const what = describeChange(since);
  return patterns.changeSince(since.kind === "first-marked" ? what : lowerFirst(what));
}
