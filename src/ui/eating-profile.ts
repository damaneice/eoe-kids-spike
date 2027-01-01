import { realChoices } from "@/domain/setup";
import type { SetupAnswers } from "@/domain/types";
import { labels, profile } from "./strings";

export interface EatingProfile {
  ask: string[];
  noticed: string;
  easier: string;
  care: string;
  goal: string;
  severeAllergy: boolean;
}

/** “Threw up, tummy pain” */
function sentence(words: string[]): string {
  const text = words.join(", ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function closed(text: string): string {
  return text && `${text}.`;
}

/** Repeats the family's own answers. It never adds a diagnosis or suggests a treatment. */
export function eatingProfile(a: SetupAnswers): EatingProfile {
  const signs = realChoices(a.signs).map((x) => labels.sign[x]);
  const worries = realChoices(a.worries).map((x) => labels.worry[x]);
  const tricks = realChoices(a.tricks).map((x) => labels.trick[x]);
  const care = realChoices(a.care);
  const wasStuck = a.stuckPastYear !== null && ["once", "few", "many"].includes(a.stuckPastYear);

  const ask = [
    wasStuck &&
      a.stuckPastYear &&
      profile.askStuck(labels.stuckPastYear[a.stuckPastYear].toLowerCase()),
    profile.askPlan,
    worries.length > 0 && profile.askWorries(sentence(worries)),
    tricks.length > 0 && profile.askTricks(tricks.join(", ").toLowerCase()),
    a.diagnosis !== null && a.diagnosis !== "yes" && profile.askCause,
    care.includes("steroid") && profile.askSteroid,
    care.includes("diet") && profile.askDiet,
    a.nextScope !== null && a.nextScope !== "booked" && profile.askScope,
    a.severeAllergy === "not-sure" && profile.askAllergy,
  ].filter((line): line is string => typeof line === "string");

  return {
    ask,
    noticed: closed(sentence([...signs, ...worries])),
    easier: closed(sentence(tricks)),
    care: closed(care.map((x) => labels.care[x]).join(", ")),
    goal: a.goal ? labels.goal[a.goal] : "",
    severeAllergy: a.severeAllergy === "yes",
  };
}
