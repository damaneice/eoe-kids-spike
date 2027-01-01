import { expect, it } from "vitest";
import type { ReminderTopic } from "@/domain/reminders";
import { NO_ANSWERS } from "@/domain/setup";
import type { Child } from "@/domain/types";
import { lockedPhoneWords } from "./reminder-words";

const theo: Child = { id: "t", name: "Theo", ageGroup: "toddler", answers: NO_ANSWERS, plan: null };
const TOPICS: ReminderTopic[] = [
  "check-in",
  "medicine",
  "shot-tomorrow",
  "shot-today",
  "reorder",
  "visit-in-a-week",
  "visit-tomorrow",
];

it.each(TOPICS)("says nothing about the child with names off (%s)", (topic) => {
  expect(lockedPhoneWords({ topic, childId: "t" }, [theo], false)).toBe("You have a reminder");
});

it.each(TOPICS)("never mentions a streak (%s)", (topic) => {
  expect(lockedPhoneWords({ topic, childId: "t" }, [theo], true)).not.toMatch(/streak/i);
});

it("uses the name only when it's about one child who has one", () => {
  const words = (childId: string | null, childList: Child[]) =>
    lockedPhoneWords({ topic: "check-in", childId }, childList, true);
  expect(words("t", [theo])).toBe("Time for Theo’s check-in");
  expect(words(null, [theo])).toBe("Time for today’s check-in");
  expect(words("t", [{ ...theo, name: "" }])).toBe("Time for today’s check-in");
});
