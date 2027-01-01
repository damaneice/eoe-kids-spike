import { realChoices } from "@/domain/setup";
import type { AgeGroup, CheckIn } from "@/domain/types";
import { labels } from "./strings";

function signWords(checkIn: CheckIn, sign: CheckIn["signs"][number]): string {
  if (sign !== "threw-up" || checkIn.vomitCount < 2) return labels.sign[sign].toLowerCase();
  return `threw up ${checkIn.vomitCount === 3 ? "3 or more" : checkIn.vomitCount} times`;
}

/** “Fussy, threw up 2 times, lots of drinks” */
export function describeCheckIn(checkIn: CheckIn, ageGroup: AgeGroup): string {
  const words = [
    checkIn.level ? labels.level[ageGroup][checkIn.level] : "",
    ...checkIn.signs.map((sign) => signWords(checkIn, sign)),
    ...realChoices(checkIn.tricks).map((trick) => labels.trick[trick].toLowerCase()),
  ];
  const text = words.filter(Boolean).join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
