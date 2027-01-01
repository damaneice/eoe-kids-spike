import { describe, expect, it } from "vitest";
import { dialable, hasPlan } from "./plan";

describe("dialable", () => {
  it.each([
    ["555-0142", "5550142"],
    ["(416) 555-0142", "4165550142"],
    ["+1 416.555.0142", "+14165550142"],
    ["416-555-0142 ext. 12", "4165550142,12"],
    ["416-555-0142 x12", "4165550142,12"],
    ["416-555-0142, 12", "4165550142,12"],
    ["911", "911"],
  ])("dials %s as %s", (typed, dialed) => expect(dialable(typed)).toBe(dialed));

  it.each(["", "1-800-DOCTOR", "416-555-0142 or 416-555-0143", "ask the front desk", "12"])(
    "doesn't guess at %j",
    (typed) => expect(dialable(typed)).toBeNull(),
  );
});

describe("hasPlan", () => {
  it("needs words or a phone number", () => {
    expect(hasPlan({ words: " ", doctor: "Dr. Rivera", phone: "" })).toBe(false);
    expect(hasPlan({ words: "Call us", doctor: "", phone: "" })).toBe(true);
    expect(hasPlan({ words: "", doctor: "", phone: "555-0142" })).toBe(true);
  });
});
