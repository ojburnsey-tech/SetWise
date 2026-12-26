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
  expect(questionPrompt(req, plan, 0)).toContain("SetAndMark inserts the working");
  expect(questionPrompt(req, plan, 2)).toContain("both exact phrases");
  expect(planPrompt(req)).toContain("at least three words");
});

it.each([
  ["switch shops", 1, [1, 2], "£30", 30],
  ["swap money in and out", 0, [2, 1], "−£600", -600],
] as const)("rejects a consistent but wrong choice of input cells · %s", (_, row, columns, shown, answer) => {
  const sample = control();
  const q = sample.questions[0];
  const point = q.markScheme[0];
  point.calculation!.cells = columns.map(column => ({ table: 0, row, column }));
  point.calculation!.answer = answer;
  point.guidance[1] = shown + " [1]";
  q.modelAnswer = q.modelAnswer!.replace("£600", shown);
  expect(diagnose(sample)).toContainEqual(expect.stringContaining("arithmetic"));
});

it("rejects unverified totals or calculations smuggled into an extract or descriptor", () => {
  const sample = control();
  sample.plan.caseStudies[0].tables![0].rows.push(["Total", "9999", "9999"]);
  expect(diagnose(sample)).not.toEqual([]);
  const equation = control();
  equation.plan.caseStudies[0].body.push("The cash reserve was £1500 − £900 = £500.");
  expect(diagnose(equation)).not.toEqual([]);
  const level = control();
  level.questions[1].markScheme[0].levels![0].descriptor += " Receipts were £6007.";
  expect(diagnose(level)).not.toEqual([]);
});
