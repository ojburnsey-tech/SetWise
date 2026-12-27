import { expect, it } from "vitest";
import { assemble } from "@/lib/ai/assembly";
import { samplePlan, sampleQuestion } from "@/lib/ai/checked-samples";
import { SAMPLES } from "@/lib/ai/samples";
import { getUnit } from "@/lib/curriculum";
import { lastCheck } from "@/lib/papers/last-check";
import type { PaperContent, PaperRequest } from "@/lib/papers/types";
import { SAMPLE_PAPER } from "@/lib/sample-paper";

const paper = (change: (content: PaperContent) => void) => {
  const content = structuredClone(SAMPLE_PAPER);
  change(content);
  return lastCheck(content);
};
const ids = (change: (content: PaperContent) => void) => paper(change).map((finding) => finding.id);

it("has nothing to say about any of the finished sample papers", () => {
  const noisy = SAMPLES.flatMap((sample) => {
    const topics = [...new Set(sample.plan.outline.flatMap((q) => q.parts.map((p) => p.topic!)))];
    const req: PaperRequest = { board: "CCEA", subject: sample.subject, level: getUnit(sample.subject, sample.unit)!.level, unit: sample.unit, topics, kind: sample.kind, marks: sample.marks, minutes: sample.minutes, includeModelAnswers: true };
    const plan = samplePlan(req);
    return lastCheck(assemble(req, plan, plan.outline.map((_, i) => sampleQuestion(req, plan, i, []))));
  });
  expect(noisy.map((f) => f.id + f.where + f.text)).toEqual([]);
  expect(lastCheck(SAMPLE_PAPER)).toEqual([]);
});

it("finds missing marks, schemes, sources and pictures", () => {
  expect(ids((c) => { c.questions[0].markScheme = []; })).toContain("question-1:scheme(a)");
  expect(ids((c) => { c.questions[0].parts[0].marks = 5; c.questions[0].markScheme[0].guidance = ["One point [2]"]; })).toContain("question-1:marks(a)");
  expect(ids((c) => { c.questions[0].parts[1].text = " "; })).toContain("question-1:blank(b)");
  expect(ids((c) => { c.caseStudies.push({ title: "Spare", body: ["Words"] }); })).toContain("source-1:unused");
  expect(ids((c) => { delete c.caseStudies[0].data; delete c.caseStudies[0].tables; c.questions[0].stem = "Use the graph to answer."; })).toContain("question-1:missing");
  expect(ids((c) => { c.questions[0].parts[0].text = "Use Source Z to state one objective."; })).toContain("question-1:lost");
  expect(ids((c) => { c.caseStudies[0].title = "Source Z: Rillavern"; c.questions[0].parts[0].text = "Use Source Z to state one objective."; })).not.toContain("question-1:lost");
  expect(ids((c) => { delete c.caseStudies[0].data; delete c.caseStudies[0].tables; c.questions[0].stem = "Draw the graph on the grid."; })).not.toContain("question-1:missing");
});

it("finds repeats, cramped answers and instructions that no longer match", () => {
  expect(ids((c) => { c.questions[0].parts[2].text = c.questions[0].parts[1].text; })).toContain("question-1:twice(c)");
  expect(ids((c) => { c.questions[0].parts[2].answerLines = 2; })).toContain("question-1:room(c)");
  expect(ids((c) => { c.questions[0].parts[2].answerLines = 0; })).not.toContain("question-1:room(c)");
  expect(ids((c) => { c.instructions = ["The total for this paper is 60 marks."]; c.totalMarks = 40; })).toContain("front:total");
  expect(ids((c) => { c.instructions = ["Answer all three questions."]; })).toContain("front:count");
});

it("puts what must be fixed first, and keeps doubts until the teacher settles them", () => {
  const found = paper((c) => { c.questions[0].check = { state: "doubt" }; c.questions[0].markScheme = []; });
  expect(found[0].must).toBe(true);
  expect(found.at(-1)).toMatchObject({ id: "question-1:doubt", answer: true, number: 1 });
  expect(ids((c) => { c.questions[0].check = { state: "teacher" }; })).toEqual([]);
  expect(ids((c) => { c.questions[0].check = { state: "unchecked" }; })).toEqual(["question-1:unchecked"]);
});
