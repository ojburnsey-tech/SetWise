import { describe, expect, it } from "vitest";
import { control, diagnose, seedFaults } from "../scripts/faults";
import { recompute } from "@/lib/ai/quality";

it("accepts the unaltered full control", () => {
  expect(diagnose(control())).toEqual([]);
});

describe("rejects damaged papers for the intended reason", () => {
  const trials = seedFaults();
  it("covers at least thirty distinct defects", () => {
    expect(new Set(trials.map(t => t.name)).size).toBeGreaterThanOrEqual(30);
  });
  it.each(trials)("$name", trial => {
    expect(trial.caught, trial.issues.join(", ")).toBe(true);
  });
});

it("rejects repeated inputs, scaled currency and a non-numeric column", () => {
  const { plan, questions } = control();
  const cs = plan.caseStudies[0];
  const calc = questions[0].markScheme[0].calculation!;
  expect(recompute(cs, { ...calc, cells: [calc.cells[0], calc.cells[0]] })).toBeNaN();
  cs.tables![0].columns[1] = "Receipts (£000)";
  expect(recompute(cs, calc)).toBeNaN();
  cs.tables![0].columns[1] = "Receipts (£)";
  cs.tables![0].rows[0][1] = "1,2,3";
  expect(recompute(cs, calc)).toBeNaN();
});
