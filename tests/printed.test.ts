import { describe, expect, it, vi } from "vitest";
import { generalDemoPlan, generalDemoQuestion } from "@/lib/ai/general/demo";
import { usesBands } from "@/lib/ai/general/marking";
import { answerSections, printsAnswer } from "@/lib/ai/general/printed";
import { planPrompt, questionPrompt } from "@/lib/ai/prompts";
import { questionIssues } from "@/lib/ai/quality";
import { definition, unitDefinition } from "@/lib/curriculum/catalogue";
import type { PaperRequest } from "@/lib/papers/types";

vi.mock("server-only", () => ({}));

function request(subject: string, unit: string, kind: PaperRequest["kind"] = "class-test"): PaperRequest {
  const u = unitDefinition(subject, unit)!;
  const size = kind === "mock" ? { marks: u.marks, minutes: u.minutes } : { marks: 40, minutes: 30 };
  return { board: "CCEA", subject, level: u.level, unit, topics: Object.keys(u.topics), kind, ...size, includeModelAnswers: true };
}

describe("finding a checked answer in print", () => {
  it.each([
    ["£21 600 [1]", 21600],
    ["£21,600 [1]", 21600],
    ["about 2.0 m s⁻¹ [1]", 1.9785],
    ["3.0 × 10⁸ m/s [1]", 300000000],
    ["4.5 × 10⁻³ mol [1]", 0.0045],
    ["½ of the sweets [1]", 0.5],
    ["3/8 [1]", 0.375],
    ["−12 °C [1]", -12],
    ["The binary total is 1010 0101 [1]", 165],
    ["In hexadecimal this is CA [1]", 202],
  ])("reads %s", (text, answer) => {
    expect(printsAnswer(text, answer)).toBe(true);
  });

  it.each([
    ["Final answer 7 N [3]", 3],
    ["The speed is 2 m/s [1]", 1.9785],
    ["The total is 1200 [1]", 1300],
    ["There were 101 sheep [1]", 5],
  ])("does not mistake %s", (text, answer) => {
    expect(printsAnswer(text, answer)).toBe(false);
  });

  it("splits a model answer by its part labels", () => {
    expect(answerSections("(a) 4 cm\n(b) 9 cm", ["(a)", "(b)"])).toEqual([" 4 cm\n", " 9 cm"]);
    expect(answerSections("4 cm", ["(a)"])).toBeNull();
  });
});

describe("a worked answer", () => {
  function worked(guidance: string, model: string) {
    const req = { ...request("ccea-gcse-physics", "Unit 1 Higher"), marks: 3 };
    const base = generalDemoPlan(req);
    const plan = { ...base, caseStudies: [], outline: [{ number: 1, caseStudyIndex: -1, parts: [{ label: "(a)", marks: 3, topic: req.topics[0], commandWord: "Calculate", focus: "resultant force" }] }] };
    const g = structuredClone(generalDemoQuestion(req, plan, 0));
    Object.assign(g, { stem: null, tables: [], listings: [], modelAnswer: model });
    g.parts = [{ label: "(a)", marks: 3, answerLines: 4, text: "Calculate the resultant force on a 6 kg trolley that accelerates at 2 m/s²." }];
    g.markScheme = [{ label: "(a)", marks: 3, levels: null, listings: [], guidance: ["Uses force = mass × acceleration [1]", "Substitutes both values [1]", guidance], checks: [{ kind: "value", left: "6*2", right: "12", variable: null }] }];
    return questionIssues(req, plan, 0, g);
  }

  it("passes when the scheme and the model answer agree", () => {
    expect(worked("12 N [1]", "(a) F = 6 × 2 = 12 N")).toEqual([]);
  });

  it("catches a wrong number in the scheme or in the model answer", () => {
    expect(worked("14 N [1]", "(a) F = 6 × 2 = 12 N").join()).toContain("print the checked answer 12");
    expect(worked("12 N [1]", "(a) F = 6 × 2 = 14 N").join()).toContain("reach the checked answer 12 in the model answer");
  });
});

describe("what the writer is told", () => {
  it("marks long written answers by levels whatever the command", () => {
    expect(usesBands(definition("ccea-biology")!, 15, "Give")).toBe(true);
    expect(usesBands(definition("ccea-gcse-french")!, 18, "Write")).toBe(true);
    expect(usesBands(definition("ccea-gcse-french")!, 2, "Write")).toBe(false);
    expect(usesBands(definition("ccea-gcse-biology")!, 3, "Give")).toBe(false);
  });

  it("treats the live format as background except in a full mock", () => {
    const line = "The marks, topics and parts set for this paper win";
    expect(planPrompt(request("ccea-gcse-history", "Unit 1 Germany and 1965–1998"))).toContain(line);
    expect(planPrompt(request("ccea-gcse-history", "Unit 1 Germany and 1965–1998", "mock"))).not.toContain(line);
  });

  it("sets topic names apart from their content and shows the writer the front page", () => {
    const req = request("ccea-gcse-english-literature", "Unit 1");
    expect(planPrompt(req)).toContain(`<topic name="${req.topics[0]}">`);
    const plan = generalDemoPlan(req);
    expect(questionPrompt(req, plan, 0)).toContain("The front page tells pupils: ");
  });

  it("sets AS 1 History as an essay, a source and two interpretations", () => {
    expect(unitDefinition("ccea-history", "AS 1 Option 5")!.blueprint).toEqual([[10], [20, 30]]);
  });
});
