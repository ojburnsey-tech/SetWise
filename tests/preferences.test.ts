import { expect, it } from "vitest";
import { COMMON_PREFERENCES, readPreference, refusesCalculation, wantsCalculation } from "@/lib/studio/preferences";

const known = [...COMMON_PREFERENCES, "café", "bakery", "farm", "factory", "hotel", "ratios", "Cash flow", "Break-even analysis"];
const read = (note: string) => readPreference(note, known);

it.each<[string, string[]]>([
  ["No calculations", ["no calculation"]],
  ["no calculations, set in a bakery", ["no calculation", "bakery"]],
  ["Please don't include any calculations", ["no calculation"]],
  ["Don’t use a café", ["no café"]],
  ["avoid calculations and ratios", ["no calculation", "no ratios"]],
  ["no calculations and make it harder", ["no calculation", "harder"]],
  ["include one calculation, and make it harder", ["calculation", "harder"]],
  ["Not harder", ["no harder"]],
  ["fewer calculations", ["less calculation"]],
  ["not only calculations", ["calculation"]],
  ["no more than two calculations", ["calculation"]],
  ["calculation-free please", ["no calculation"]],
  ["calculations not needed", ["no calculation"]],
  ["leave calculations out", ["no calculation"]],
  ["without cash flow but with break-even analysis", ["no Cash flow", "Break-even analysis"]],
  ["farmhouse", []],
  ["farms and factories and a cafe", ["farm", "factory", "café"]],
  ["use a hotel instead of a bakery", ["hotel", "no bakery"]],
  ["Ryan has dyslexia and lives at 4 Main Street", []],
  ["", []],
])("reads %j", (note, expected) => expect(read(note)).toEqual(expected));

it("reads its own answer the same way again", () => {
  for (const note of ["no calculations, bakery, harder", "fewer ratios. Don't make it harder", "a farm without cash flow"]) {
    const once = read(note);
    expect(read(once.join(", "))).toEqual(once);
  }
});

it("only counts a calculation that was asked for", () => {
  expect(["calculation", "one calculation", "no calculations", "less calculation", undefined].map(wantsCalculation)).toEqual([true, true, false, false, false]);
  expect(["no calculations", "avoid calculations", "calculation", null].map(refusesCalculation)).toEqual([true, true, false, false]);
});

it("stays quick on long, awkward notes", () => {
  const start = performance.now();
  read("no ".repeat(130));
  read("don't include any the a ".repeat(16));
  read("x".repeat(400));
  expect(performance.now() - start).toBeLessThan(300);
});
