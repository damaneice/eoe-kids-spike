import { expect, it } from "vitest";
import { weekOf } from "./weekly";

it("starts a week on Sunday, all week long", () => {
  expect(weekOf("2026-12-27")).toBe("2026-12-27");
  expect(weekOf("2026-12-30")).toBe("2026-12-27");
  expect(weekOf("2027-01-02")).toBe("2026-12-27");
  expect(weekOf("2027-01-03")).toBe("2027-01-03");
});
