import { describe, expect, it } from "vitest";
import { assemble, publicationIssues } from "@/lib/ai/assembly";
import { samplePlan, sampleQuestion } from "@/lib/ai/checked-samples";
import { sampleFor, SAMPLES, type Sample } from "@/lib/ai/samples";
import { generalDemoPlan } from "@/lib/ai/general/demo";
import { unitDefinition } from "@/lib/curriculum/catalogue";
import type { PaperRequest } from "@/lib/papers/types";

const PLACEHOLDER = /sample question \d/;

function request(sample: Sample, changes: Partial<PaperRequest> = {}): PaperRequest {
  const unit = unitDefinition(sample.subject, sample.unit)!;
  const topics = [...new Set(sample.plan.outline.flatMap((q) => q.parts.map((p) => p.topic!)))];
  return { board: "CCEA", subject: sample.subject, level: unit.level, unit: sample.unit, topics, kind: sample.kind, marks: sample.marks, minutes: sample.minutes, includeModelAnswers: true, ...changes };
}

function write(req: PaperRequest) {
  const plan = samplePlan(req);
  const avoid: string[] = [];
  const drafts = plan.outline.map((_, i) => {
    const draft = sampleQuestion(req, plan, i, avoid);
    avoid.push(...draft.parts.map((p) => p.text));
    return draft;
  });
  const paper = assemble(req, plan, drafts);
  return { plan, drafts, paper, issues: publicationIssues(req, plan, drafts, paper), text: paper.questions.flatMap((q) => q.parts.map((p) => p.text)) };
}

describe.each(SAMPLES.map((s) => [`${s.subject} ${s.unit}`, s] as const))("%s", (_, sample) => {
  it("prints the tested paper whole, and it passes every check", () => {
    const { paper, issues, text } = write(request(sample));
    expect(issues).toEqual([]);
    expect(paper.title).toBe(sample.plan.title);
    expect(text).toEqual(sample.questions.flatMap((q) => q.parts.map((p) => p.text)));
  });

  it.each([10, 20, 24, 30, 37, 60, 100])("gives a sound paper of %i marks", (marks) => {
    for (const kind of ["quiz", "class-test", "booklet"] as const) {
      for (const includeModelAnswers of [true, false]) {
        const { issues, paper } = write(request(sample, { marks, kind, includeModelAnswers, minutes: marks }));
        expect(issues).toEqual([]);
        expect(paper.totalMarks).toBe(marks);
        expect(paper.questions.every((q) => Boolean(q.modelAnswer) === includeModelAnswers)).toBe(true);
        if (marks !== sample.marks) expect(paper.instructions.join(" ")).not.toMatch(/\d+ (?:marks|minutes)|Question \d/);
      }
    }
  });

  it("uses only the chosen topics", () => {
    for (const topic of request(sample).topics) {
      const { issues, paper } = write(request(sample, { topics: [topic], marks: 20 }));
      expect(issues).toEqual([]);
      expect(paper.questions.flatMap((q) => q.parts.map((p) => p.topic)).every((t) => t === topic)).toBe(true);
    }
  });

  it("gives a second version and a remade question", () => {
    const req = request(sample);
    const { plan, paper, text } = write(req);
    for (const newBusiness of [true, false]) {
      const original = { content: paper, options: { newBusiness, newFigures: true, newProducts: true } };
      const second = samplePlan(req, original);
      const drafts = second.outline.map((_, i) => sampleQuestion(req, second, i, text));
      expect(publicationIssues(req, second, drafts, assemble(req, second, drafts), original)).toEqual([]);
    }
    for (const [i] of plan.outline.entries()) expect(sampleQuestion(req, plan, i, text, "easier").parts[0].text).toMatch(PLACEHOLDER);
  });
});

it("fills most short quizzes with tested questions", () => {
  const real = SAMPLES.map((sample) => {
    const { paper } = write(request(sample, { kind: "quiz", marks: 10, minutes: 10 }));
    return paper.questions.flatMap((q) => q.parts).filter((p) => !PLACEHOLDER.test(p.text)).reduce((sum, p) => sum + p.marks, 0);
  });
  expect(real.filter((marks) => marks === 10).length).toBeGreaterThanOrEqual(14);
});

it("cuts a question short with its own marking and answer", () => {
  const sample = sampleFor("ccea-software-systems-development", "A2 1")!;
  const { paper } = write(request(sample, { kind: "quiz", marks: 7, minutes: 10, topics: ["Traditional methodologies"] }));
  const [question] = paper.questions;
  expect(question.parts.map((p) => p.label)).toEqual(["(a)", "(b)", "(c)"]);
  expect(question.markScheme.map((m) => m.label)).toEqual(["(a)", "(b)", "(c)"]);
  expect(question.modelAnswer).toContain("(c)");
  expect(question.modelAnswer).not.toContain("(d)");
});

it("renames a source that is printed without the ones before it", () => {
  const sample = sampleFor("ccea-gcse-business-studies", "Unit 1")!;
  const { paper, text } = write(request(sample, { topics: ["Product"], marks: sample.plan.outline[2].parts.reduce((sum, p) => sum + p.marks, 0) }));
  expect(paper.caseStudies.map((c) => c.title)).toEqual(["Source A: Mourne Weatherwear"]);
  expect(paper.questions[0].caseStudyIndex).toBe(0);
  expect(text.join(" ")).not.toMatch(PLACEHOLDER);
  expect(JSON.stringify(paper)).not.toMatch(/Source [BC]/);
});

it("keeps the placeholder paper where no tested question fits", () => {
  const sample = sampleFor("ccea-gcse-english-literature", "Unit 1")!;
  const req = request(sample, { marks: 10 });
  expect(samplePlan(req)).toEqual(generalDemoPlan(req));
});
