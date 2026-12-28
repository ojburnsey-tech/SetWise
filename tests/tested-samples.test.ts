import { describe, expect, it } from "vitest";
import { assemble, publicationIssues } from "@/lib/ai/assembly";
import { samplePlan, sampleQuestion } from "@/lib/ai/checked-samples";
import { sampleFor, SAMPLES, type Sample } from "@/lib/ai/samples";
import { generalDemoPlan } from "@/lib/ai/general/demo";
import { getUnit } from "@/lib/curriculum";
import type { PaperRequest } from "@/lib/papers/types";

const PLACEHOLDER = /sample question \d/;

function request(sample: Sample, changes: Partial<PaperRequest> = {}): PaperRequest {
  const unit = getUnit(sample.subject, sample.unit)!;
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
        if (!SAMPLES.some((s) => s.subject === sample.subject && s.unit === sample.unit && s.marks === marks)) expect(paper.instructions.join(" ")).not.toMatch(/\d+ (?:marks|minutes)|Question \d/);
      }
    }
  });

  it("uses only the chosen topics", () => {
    for (const topic of request(sample).topics) {
      const { issues, paper } = write(request(sample, { topics: [topic], marks: 20, kind: "class-test" }));
      expect(issues).toEqual([]);
      expect(paper.questions.flatMap((q) => q.parts.map((p) => p.topic)).every((t) => t === topic)).toBe(true);
    }
  });

  it("gives a second version, tested when one is stored and the usual changes are chosen", () => {
    const req = request(sample);
    const { paper, text } = write(req);
    const business = sample.subject === "ccea-business";
    if (business && !sample.remade) {
      expect(() => samplePlan(req, { content: paper, options: { newBusiness: true, newFigures: true, newProducts: true } })).toThrow("no second version");
      return;
    }
    for (const n of [0, 1, 2, 3, 4, 5, 6, 7]) {
      const options = { newBusiness: Boolean(n & 1), newFigures: Boolean(n & 2), newProducts: Boolean(n & 4) };
      const original = { content: paper, options };
      const second = samplePlan(req, original);
      const drafts = second.outline.map((_, i) => sampleQuestion(req, second, i, text));
      const printed = assemble(req, second, drafts);
      expect(publicationIssues(req, second, drafts, printed, original)).toEqual([]);
      const wording = printed.questions.flatMap((q) => q.parts.map((p) => p.text));
      expect(wording.filter((line) => text.includes(line))).toEqual([]);
      const usual = options.newBusiness && options.newFigures;
      if (sample.versionB && usual && (business || !options.newProducts)) {
        expect(wording).toEqual(sample.versionB.questions.flatMap((q) => q.parts.map((p) => p.text)));
        expect(printed.title).toBe(sample.versionB.plan.title + " · Version B");
      }
      if (business) {
        expect(wording.join(" ")).not.toContain("accept a large order");
        const row = { ...second, outline: second.outline.map((q, i) => ({ ...q, parts: q.parts.map((p, j) => ({ ...p, focus: drafts[i].parts[j].text })) })) };
        for (const [i] of row.outline.entries()) {
          const again = sampleQuestion(req, row, i, wording, "harder");
          expect(again.parts.map((p) => p.text).join(" ")).toContain(row.caseStudies[0].title);
        }
      }
    }
  });

  it("remakes every question, with tested wording where it can", () => {
    const req = request(sample);
    const { plan, paper, text } = write(req);
    const row = { ...plan, outline: plan.outline.map((q, i) => ({ ...q, parts: q.parts.map((p, j) => ({ ...p, focus: paper.questions[i].parts[j].text })) })) };
    if (sample.subject === "ccea-business" && !sample.remade) {
      for (const way of ["same", "different", "easier", "harder"]) expect(() => sampleQuestion(req, row, 0, text, way)).toThrow("no second version");
      return;
    }
    for (const [i, q] of row.outline.entries()) {
      for (const way of ["same", "different"]) {
        const made = sampleQuestion(req, row, i, text, way);
        const stored = sample.remade?.[i] ?? (q.caseStudyIndex < 0 ? sample.versionB?.questions[i] : undefined);
        if (stored && !/Source [A-H]/.test(JSON.stringify(stored))) expect(made.parts.map((p) => p.text)).toEqual(stored.parts.map((p) => p.text));
        else expect(made.parts[0].text).toMatch(PLACEHOLDER);
      }
      if (!sample.remade) expect(sampleQuestion(req, row, i, text, "easier").parts[0].text).toMatch(PLACEHOLDER);
    }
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

it("gives a tested second version of a paper cut to other topics, and falls back once a question is edited", () => {
  const sample = sampleFor("ccea-gcse-physics", "Unit 1 Higher")!;
  const req = request(sample, { topics: ["Force"], marks: 9 });
  const { paper, text } = write(req);
  expect(text.join(" ")).not.toMatch(PLACEHOLDER);
  const options = { newBusiness: true, newFigures: true, newProducts: false };
  const wording = (content: typeof paper) => {
    const second = samplePlan(req, { content, options });
    return second.outline.flatMap((_, i) => sampleQuestion(req, second, i, text).parts.map((p) => p.text)).join(" ");
  };
  expect(wording(paper)).not.toMatch(PLACEHOLDER);
  const [first, ...others] = paper.questions;
  const edited = { ...paper, questions: [{ ...first, parts: first.parts.map((p) => ({ ...p, text: p.text + " Show your method." })) }, ...others] };
  expect(wording(edited)).toMatch(PLACEHOLDER);
});

it("keeps the placeholder paper where no tested question fits", () => {
  const sample = sampleFor("ccea-gcse-english-literature", "Unit 1")!;
  const req = request(sample, { marks: 10 });
  expect(samplePlan(req)).toEqual(generalDemoPlan(req));
});
