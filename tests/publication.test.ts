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

describe("recalculates from the printed table rather than a supplied answer", () => {
  it.each([
    ["difference", ["200", "265"], 0, -65],
    ["sum", ["1,234.25", "0.75"], 2, 1235],
    ["product", ["1.005", "1"], 2, 1.01],
    ["ratio", ["-1", "8"], 2, -0.13],
    ["percentage", ["18", "60"], 1, 30],
    ["change", ["1,500", "900"], 1, -40],
    ["margin", ["2544", "1580"], 1, 37.9],
    ["breakEven", ["1800", "12", "6"], 0, 300],
    ["netPresentValue", ["2000", "1100", "0.9", "1200", "0.8"], 0, -50],
    ["netPresentValue", ["2000", "1100", "1.2"], 0, NaN],
    ["ratio", ["6", "0"], 2, NaN],
    ["breakEven", ["100", "8", "2"], 0, NaN],
  ] as const)("%s from %s", (formula, values, decimals, expected) => {
    const source = { title: "Case", body: ["Details"], tables: [{ caption: "Inputs", columns: ["Item", "Value"], rows: values.map((v, i) => ["Entry " + i, v]) }] };
    const cells = values.map((_, row) => ({ row, table: 0, column: 1 }));
    expect(recompute(source, { formula, decimals, cells, answer: 9999, unit: "units" })).toBe(expected);
  });
});

it("specifies only verifiable calculation output and grounds evaluation in both facts", async () => {
  const { systemPrompt, questionPrompt, planPrompt } = await import("@/lib/ai/prompts");
  const { req, plan } = control();
  expect(systemPrompt(req.subject)).toMatch(/credit.*valid alternative/i);
  expect(questionPrompt(req, plan, 0)).toContain("Setwise inserts the working");
  expect(questionPrompt(req, plan, 2)).toContain("both exact phrases");
  expect(planPrompt(req)).toContain("at least three words");
});
