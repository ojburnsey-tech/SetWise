import { describe, expect, it } from "vitest";
import { assemble, publicationIssues } from "@/lib/ai/assembly";
import { samplePlan, sampleQuestion } from "@/lib/ai/checked-samples";
import { generalDemoPlan, generalDemoQuestion } from "@/lib/ai/general/demo";
import { CATALOGUE } from "@/lib/curriculum/catalogue";
import type { PaperRequest } from "@/lib/papers/types";

function request(subject: typeof CATALOGUE[number], unit: typeof subject.units[number]): PaperRequest {
  return {
    board: "CCEA", subject: subject.id, level: unit.level, unit: unit.code, topics: Object.keys(unit.topics),
    kind: unit.mock ? "mock" : "class-test", marks: unit.mock ? unit.marks : 24, minutes: unit.mock ? unit.minutes : 30, includeModelAnswers: true,
  };
}

describe("the checked paper and the subject catalogue", () => {
  it("assembles and rechecks every unit including papers with no sources", () => {
    let withoutSource = 0;
    for (const subject of CATALOGUE) {
      for (const unit of subject.units) {
        const req = request(subject, unit);
        const plan = generalDemoPlan(req);
        const drafts = plan.outline.map((_, i) => generalDemoQuestion(req, plan, i));
        const paper = assemble(req, plan, drafts);
        expect(publicationIssues(req, plan, drafts, paper), req.subject + " " + req.unit).toEqual([]);
        expect(paper.totalMarks).toBe(req.marks);
        if (!paper.caseStudies.length) {
          expect(paper.questions.every(q => q.caseStudyIndex === -1)).toBe(true);
          withoutSource++;
        }
      }
    }
    expect(withoutSource).toBeGreaterThan(0);
  });

  it("keeps tables and question code separate from the checked solution code", () => {
    const subject = CATALOGUE.find(s => s.id === "ccea-software-systems-development")!;
    const req = request(subject, subject.units[0]);
    const plan = generalDemoPlan(req);
    const drafts = plan.outline.map((_, i) => generalDemoQuestion(req, plan, i));
    const listings = ["Java", "C#"].map(language => ({ language, title: "Start", code: "int total = 1;" }));
    drafts[0].tables = [{ caption: "Input", columns: ["x", "y"], rows: [["2", "3"]] }];
    drafts[0].listings = listings;
    drafts[0].markScheme[0].listings = listings.map(l => ({ ...l, title: "Answer", code: "total += 2;" }));
    const paper = assemble(req, plan, drafts);
    expect(publicationIssues(req, plan, drafts, paper)).toEqual([]);
    expect(paper.questions[0].tables).toEqual(drafts[0].tables);
    expect(paper.questions[0].listings).toEqual(listings);
    expect(paper.questions[0].markScheme[0].listings).toEqual(drafts[0].markScheme[0].listings);
    paper.questions[0].listings = [];
    expect(publicationIssues(req, plan, drafts, paper).length).toBeGreaterThan(0);
  });
});

it("keeps Version A marks while varying demo tasks in every catalogue subject", () => {
  for (const subject of CATALOGUE) {
    const req = { ...request(subject, subject.units[0]), kind: "quiz" as const, marks: 10, minutes: 10 };
    const a = samplePlan(req);
    const content = assemble(req, a, a.outline.map((_,i) => sampleQuestion(req, a, i, [])));
    const original = { content, options: { newBusiness: true, newFigures: true, newProducts: true } };
    const b = samplePlan(req, original);
    const avoid = content.questions.flatMap(q => q.parts.map(p => p.text));
    const drafts = b.outline.map((_,i) => sampleQuestion(req, b, i, avoid));
    const paper = assemble(req, b, drafts);
    expect(publicationIssues(req, b, drafts, paper, original), subject.id).toEqual([]);
    const replacement = sampleQuestion(req, a, 0, avoid, "easier");
    expect(replacement.parts[0].text).not.toBe(avoid[0]);
  }
});
