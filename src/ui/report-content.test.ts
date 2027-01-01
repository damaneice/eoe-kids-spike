import { describe, expect, it, vi } from "vitest";
import { blankCheckIn } from "@/domain/check-in";
import { addDays } from "@/domain/dates";
import type { DietPhase } from "@/domain/diet";
import { NEW_MEDICINE, type MedicineKind, type MedicineRecord } from "@/domain/medicine";
import { NO_ANSWERS } from "@/domain/setup";
import type { CheckIn } from "@/domain/types";
import type { Visit } from "@/domain/visits";
import type { ChildRecord } from "@/family";
import { reportContent } from "./report-content";
import { reportHtml } from "./report-html";

/** The colors come from a file that asks which phone this is. */
vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));

const TODAY = "2026-12-30";

function record(change: Partial<ChildRecord> = {}): ChildRecord {
  return {
    child: { id: "c", name: "Mia", ageGroup: "kid", answers: NO_ANSWERS, plan: null },
    diary: { checkIns: [], daysOff: [] },
    medicines: [],
    pastMedicines: [],
    food: { meals: [], lists: { ask: [], confirmed: [] } },
    stuckEvents: [],
    diet: [],
    visits: [],
    weekly: [],
    reportQuestions: "",
    badges: {},
    daysGiven: 0,
    ...change,
  };
}

function checkIn(daysAgo: number, change: Partial<CheckIn> = {}): CheckIn {
  return { ...blankCheckIn(addDays(TODAY, -daysAgo), "day"), level: "easy", ...change };
}

function medicine(name: string, kind: MedicineKind, dates: string[]): MedicineRecord {
  const given = dates.map((date) => ({ medicineId: name, date }));
  return {
    medicine: { ...NEW_MEDICINE, id: name, name, kind },
    doses: kind === "shot" ? [] : given.map((d) => ({ ...d, slot: "today" })),
    shots: kind === "shot" ? given.map((s) => ({ ...s, spot: null })) : [],
  };
}

function phase(change: Partial<DietPhase>): DietPhase {
  const base = { id: "p", kind: "out" as const, foods: ["milk" as const], other: "", notes: "" };
  return { ...base, starts: "2026-11-09", ends: null, ...change };
}

function visit(date: string, change: Partial<Visit> = {}): Visit {
  const blank = { prep: "", questions: "", report: "", eosinophils: "" };
  return { id: date, kind: "scope", date, ...blank, ...change };
}

function line(change: Partial<ChildRecord>, label: string): string | undefined {
  return reportContent(record(change), TODAY).lines.find((l) => l.label === label)?.text;
}

describe("reportContent", () => {
  it("only says None for food stuck, medicines, diet and scopes when there's nothing", () => {
    expect(reportContent(record(), TODAY)).toEqual({
      heading: "Mia, kid, 4 to 12",
      range: "No check-ins yet",
      lines: [
        { label: "Food stuck", text: "None noted" },
        { label: "Medicines", text: "None added" },
        { label: "Diet", text: "No diet plan" },
        { label: "Scopes", text: "None added" },
      ],
      disclaimer: expect.stringContaining("Not a diagnosis."),
    });
  });

  it("counts the last six weeks", () => {
    const checkIns = [
      checkIn(0, { signs: ["threw-up"], textures: ["meat"] }),
      checkIn(1, { tricks: ["tiny-bites"], textures: ["meat", "bread"] }),
      checkIn(41, { tricks: ["none"] }),
      checkIn(42, { level: "hard" }),
    ];
    const { range, lines } = reportContent(record({ diary: { checkIns, daysOff: [] } }), TODAY);
    expect(range).toBe("3 check-in days, Nov 19 to Dec 30");
    expect(lines.slice(0, 5)).toEqual([
      { label: "Hard days", text: "1 of 3" },
      { label: "Threw up", text: "1 of 3 days" },
      { label: "Food stuck", text: "None noted" },
      { label: "Days with eating tricks", text: "1 of 3" },
      { label: "Hard to get down (days)", text: "Meat 2, bread 1" },
    ]);
  });

  it("doesn't say there were never any check-ins when they're just older", () => {
    const old = { diary: { checkIns: [checkIn(60)], daysOff: [] } };
    expect(reportContent(record(old), TODAY).range).toBe("0 check-in days, Nov 19 to Dec 30");
    expect(line(old, "Hard days")).toBeUndefined();
  });

  it("says when tricks may be hiding trouble, and that only a scope can show", () => {
    const checkIns = Array.from({ length: 42 }, (_, i) =>
      checkIn(i, i < 21 ? { tricks: ["tiny-bites"] } : { level: "hard" }),
    );
    expect(line({ diary: { checkIns, daysOff: [] } }, "Days with eating tricks")).toBe(
      "21 of 42\nTricks went up while hard days went down. Only a scope can show if the inflammation is better.",
    );
  });

  it("lists food getting stuck with what was written down", () => {
    const none = { childId: "c", ending: null, duration: null, foods: [], care: null };
    const stuckEvents: ChildRecord["stuckEvents"] = [
      { ...none, date: "2026-11-18" },
      { ...none, date: "2026-11-21", ending: "came-up", duration: "5-to-30-min" },
      { ...none, date: "2026-12-03", ending: "went-down", duration: "under-5-min", care: "none" },
      { ...none, date: "2026-12-04", duration: "not-sure" },
      {
        ...none,
        date: "2026-12-05",
        ending: "doctor-removed",
        foods: ["meat"],
        care: "went-to-er",
      },
    ];
    expect(line({ stuckEvents }, "Food stuck")).toBe(
      [
        "Nov 21: came back up, 5 to 30 minutes",
        "Dec 3: went down in under 5 minutes",
        "Dec 4",
        "Dec 5: a doctor removed it, meat, went to the ER",
      ].join("\n"),
    );
  });

  it("lists shot dates and days given, with no word about late or missed", () => {
    const medicines = [
      medicine("Dupixent", "shot", ["2026-11-01", "2026-12-02", "2026-12-16"]),
      medicine("Omeprazole", "everyday", ["2026-12-21", "2026-12-23"]),
      medicine("Never marked", "everyday", []),
    ];
    const pastMedicines = [
      medicine("Lansoprazole", "everyday", ["2026-12-01", "2026-12-02"]),
      medicine("Long gone", "everyday", ["2026-05-01"]),
    ];
    expect(line({ medicines, pastMedicines }, "Medicines")).toBe(
      [
        "Dupixent: marked given Dec 2, Dec 16",
        "Omeprazole: marked given 2 of 10 days",
        "Never marked",
        "Lansoprazole (removed from the app): marked given 2 of 2 days",
      ].join("\n"),
    );
  });

  it("shows each time of day when there's more than one", () => {
    const twice = medicine("Eohilia", "steroid", []);
    twice.medicine.times = ["morning", "bedtime"];
    twice.doses = [{ medicineId: "Eohilia", date: TODAY, slot: "morning" }];
    expect(line({ medicines: [twice] }, "Medicines")).toBe(
      "Eohilia: marked given 1 of 1 day (morning 1, bedtime 0)",
    );
  });

  it("shows what's in the diet plan now, and what ended in these weeks", () => {
    const diet = [
      phase({ notes: "  Her “words” " }),
      phase({ foods: ["egg"], other: "Sesame", starts: "2026-10-01", ends: "2026-12-01" }),
      phase({ foods: ["soy"], starts: "2026-01-01", ends: "2026-02-01" }),
      phase({ kind: "back-in", starts: null }),
    ];
    expect(line({ diet }, "Diet")).toBe(
      [
        "Now: Foods out: Milk and dairy (Nov 9, 2026, no end date yet)",
        "Notes from the care team:   Her “words” ",
        "Done: Foods out: Egg, Sesame (Oct 1, 2026 to Dec 1, 2026)",
      ].join("\n"),
    );
    expect(line({ diet: [phase({ starts: null })] }, "Diet")).toBe(
      "Plan added, nothing active today",
    );
  });

  it("shows scope results exactly as typed, newest first", () => {
    const visits = [
      visit("2026-04-08", { kind: "stretching" }),
      visit("2026-10-21", { report: " Line one\n\n  line two ", eosinophils: ">15 / hpf" }),
      visit("2027-01-06"),
    ];
    expect(line({ visits }, "Scopes")).toBe(
      [
        "Oct 21, 2026: Scope with biopsies",
        "Eosinophil count: >15 / hpf",
        "Report says:  Line one\n\n  line two ",
        "Apr 8, 2026: Stretching (dilation)",
        "Next: Jan 6, 2027: Scope with biopsies",
      ].join("\n"),
    );
  });

  it("lists foods to ask about, and each week's answer", () => {
    const food = { meals: [], lists: { ask: ["milk" as const, "egg" as const], confirmed: [] } };
    expect(line({ food }, "Foods to ask about (clues, not proof)")).toBe("Milk and dairy, Egg");
    const weekly: ChildRecord["weekly"] = [
      { week: "2026-11-08", amount: "lot", changes: [] },
      { week: "2026-12-20", amount: "no", changes: [] },
      { week: "2026-12-27", amount: "lot", changes: ["different-food", "ate-alone"] },
    ];
    expect(line({ weekly }, "Did EoE change eating this week?")).toBe(
      "Week of Dec 27: A lot: different food, ate alone\nWeek of Dec 20: No",
    );
  });
});

describe("reportHtml", () => {
  const typed = "<script>alert('x')</script> & \"quotes\"\n\nnew line";
  const html = (change: Partial<ChildRecord>, questions = "") =>
    reportHtml({ content: reportContent(record(change), TODAY), questions, margin: "36px" });

  it("makes everything the family typed safe, and keeps its lines", () => {
    const safe =
      "&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt; &amp; &quot;quotes&quot;\n\nnew line";
    const page = html(
      {
        child: { ...record().child, name: typed },
        medicines: [medicine(typed, "everyday", [])],
        diet: [phase({ other: typed, notes: typed })],
        visits: [visit("2026-10-21", { report: typed, eosinophils: typed })],
      },
      typed,
    );
    expect(page).not.toContain("<script");
    expect(page.split(safe)).toHaveLength(8);
    expect(page).toContain("white-space: pre-wrap");
  });

  it("loads nothing", () => {
    const page = html({}, "https://example.com");
    expect(page).toContain("default-src 'none'");
    expect(page).not.toMatch(/<(img|link|script|iframe|a)\b|url\(|@import|src=|href=/);
  });

  it("shows the questions only if there are some", () => {
    expect(html({}, "  \n")).not.toContain("Questions to ask");
    expect(html({}, "What next?")).toContain("Questions to ask</th><td>What next?</td>");
    expect(html({})).toContain("Not a diagnosis.");
  });
});
