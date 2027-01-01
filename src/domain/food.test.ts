import { describe, expect, it } from "vitest";
import {
  draftOf,
  FOODS,
  groupsOf,
  MEAL_OPTIONS,
  newMeal,
  toggleFood,
  toggleGroup,
  type Food,
} from "./food";

const DAY = "2026-12-31";
const mac = toggleFood(newMeal(DAY), "mac-and-cheese");

describe("a meal's food groups", () => {
  it("are guessed from the foods, and go when the food does", () => {
    expect(groupsOf(mac)).toEqual(["milk", "wheat"]);
    expect(groupsOf(toggleFood(mac, "mac-and-cheese"))).toEqual([]);
    expect(groupsOf(toggleFood(toggleFood(mac, "cheese"), "mac-and-cheese"))).toEqual(["milk"]);
  });

  it("keep the family's fixes", () => {
    const noMilk = toggleGroup(mac, "milk");
    expect(groupsOf(noMilk)).toEqual(["wheat"]);
    expect(groupsOf(toggleGroup(noMilk, "milk"))).toEqual(["milk", "wheat"]);
    const withSoy = toggleGroup(noMilk, "soy");
    expect(groupsOf(toggleFood(withSoy, "banana"))).toEqual(["wheat", "soy"]);
    expect(groupsOf(toggleGroup(withSoy, "soy"))).toEqual(["wheat"]);
  });

  it("guess again when another food with that group is tapped", () => {
    expect(groupsOf(toggleFood(toggleGroup(mac, "milk"), "yogurt"))).toEqual(["milk", "wheat"]);
  });

  it("are the same after saving and opening it to change it", () => {
    const fixed = toggleGroup(toggleGroup(mac, "milk"), "nuts");
    const { added, removed, ...details } = fixed;
    expect(draftOf({ ...details, groups: groupsOf(fixed) })).toEqual({
      ...details,
      added,
      removed,
    });
  });
});

it("offers every food at some age, and never twice at the same one", () => {
  const offered = Object.values(MEAL_OPTIONS).map((o) => o.foods);
  expect(new Set(offered.flat())).toEqual(new Set(Object.keys(FOODS) as Food[]));
  for (const foods of offered) expect(new Set(foods).size).toBe(foods.length);
});
