import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("compares the two complete prompt sets offline and reports every faulty paper", () => {
  const output = execFileSync(process.execPath, ["node_modules/tsx/dist/cli.mjs", "--require", "./scripts/allow-server-only.ts", "scripts/evaluate.ts"], {
    env: { ...process.env, ANTHROPIC_API_KEY: "dummy", SETWISE_EVAL_APPROVED: "", DATABASE_URL: "" },
  }).toString();
  expect(output).toContain("45/45");
  expect(output).toContain("No API calls");
  const read = (name: string) => JSON.parse(readFileSync(".evaluation/" + name + ".json", "utf8"));
  const summary = read("summary");
  expect(summary).toHaveLength(26);
  for (const row of summary) {
    expect(row.live).toBe(false);
    expect(row.error).toBe(false);
    const pair = read(row.name);
    expect(pair.sideBySide.map((side: {arm: string}) => side.arm)).toEqual(["baseline", "candidate"]);
    for (const side of pair.sideBySide) {
      expect(side.requests.length).toBeGreaterThan(0);
      expect(side.system.length).toBeGreaterThan(500);
      expect(side.questions).toEqual([]);
      expect(side.requests.join(" ")).not.toMatch(/undefined|\[object Object\]|NaN/);
    }
    expect(row.pence).toBe(0);
  }
  const faults = read("faults");
  expect(faults.every((trial: {caught: boolean}) => trial.caught)).toBe(true);
  expect(readFileSync(".evaluation/report.md", "utf8")).toBe(readFileSync("docs/launch/quality-checks.md", "utf8"));
  expect(readFileSync(".evaluation/prompts.md", "utf8")).toBe(readFileSync("docs/prompt-preview.md", "utf8"));
}, 30000);

it("produces a blind marking pack with verified working and no internal fields", async () => {
  const { control } = await import("../scripts/faults");
  const { reviewText } = await import("../scripts/review-pack");
  const { req, plan, questions } = control();
  const text = reviewText(req, plan, questions, true);
  expect(text).toContain("1500 − 900 = £600");
  expect(text).toContain(plan.caseStudies[0].title);
  expect(text).toContain("Monday cash movements");
  expect(text).toContain("Level");
  expect(text).not.toMatch(/candidate|baseline|formula|evidenceFor|evidenceAgainst|caseStudyIndex/i);
  expect(text.indexOf("Mark scheme")).toBeGreaterThan(text.indexOf(questions.at(-1)!.parts[0].text));
  expect(reviewText(req, plan, questions, false)).toContain(questions[0].modelAnswer!);
});
