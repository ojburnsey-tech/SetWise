import { expect, it, vi } from "vitest";
import { assemble } from "@/lib/ai/assembly";
import { samplePlan, sampleQuestion } from "@/lib/ai/checked-samples";
import { CATALOGUE } from "@/lib/curriculum/catalogue";
import type { PaperRequest } from "@/lib/papers/types";
import { markingPack } from "@/lib/studio/marking";
import { adaptPaper } from "@/lib/studio/copies";

vi.hoisted(async () => { (await import("./studio-db")).isolatedDatabase(); });
vi.mock("server-only", () => ({}));
const { compile, snapshotOf } = await import("@/lib/studio/papers");
const { possibleChanges } = await import("@/lib/studio/change");

function example(subject = CATALOGUE[0], unit = subject.units[0]) {
  const request: PaperRequest = {
    board: subject.board, subject: subject.id, level: unit.level, unit: unit.code, topics: Object.keys(unit.topics),
    kind: "class-test", marks: 24, minutes: 30, includeModelAnswers: true,
  };
  const plan = samplePlan(request);
  const content = assemble(request, plan, plan.outline.map((_, i) => sampleQuestion(request, plan, i, [])));
  return { request, content, demo: true };
}

it("gives replacements and an intact saved copy for each unit", () => {
  for (const subject of CATALOGUE) {
    for (const unit of subject.units) {
      const row = example(subject, unit);
      const changes = possibleChanges(row.request);
      expect(changes.topics).toEqual(row.request.topics);
      expect(changes.tariffs.length).toBeGreaterThan(0);
      expect(changes.tariffs.every(t => subject.commands.includes(t.command))).toBe(true);
      const items = row.content.questions.map(q => snapshotOf(row, q.number));
      const paper = compile(items, "Revisit", 30);
      expect(paper.content.questions).toEqual(row.content.questions);
      expect(paper.content.totalMarks).toBe(24);
      const pack = markingPack(paper.content);
      expect(pack.columns.reduce((sum,c) => sum + c.marks,0)).toBe(24);
    }
  }
});

it("does not attach a different question’s source to a standalone task", () => {
  const row = example();
  row.content.caseStudies = [{ title: "Background", body: ["Read the paragraph."] }];
  row.content.questions[0].caseStudyIndex = -1;
  row.content.questions[1].caseStudyIndex = 0;
  const paper = compile([snapshotOf(row,1), snapshotOf(row,2)], "Mixed sources", 30);
  expect(paper.content.questions.map(q => q.caseStudyIndex)).toEqual([-1,0]);
});

it("preserves code and data in adapted copies, excluding the answer code", () => {
  const { content } = example();
  const q = content.questions[0];
  q.listings = [{ language: "Java", title: "Given code", code: "int v = 2;" }];
  q.tables = [{ caption: "Data", columns: ["x","y"], rows: [["2","3"]] }];
  q.markScheme[0].listings = [{ language: "Java", title: "Key", code: "int answer = 5;" }];
  const adapted = adaptPaper(content, { plain: true, scaffold: true, large: true }).content;
  expect(adapted.questions[0].listings).toEqual(q.listings);
  expect(adapted.questions[0].tables).toEqual(q.tables);
  expect(JSON.stringify(adapted)).not.toContain("int answer");
});

it("brings earlier sources with a later question that can refer back to them", () => {
  const row = example();
  row.content.caseStudies = [{ title: "Source A", body: ["First account."] }, { title: "Source B", body: ["Second account."] }];
  row.content.questions[1].caseStudyIndex = 1;
  const paper = compile([snapshotOf(row,2)], "Contrast both accounts", 10);
  expect(paper.content.caseStudies).toEqual(row.content.caseStudies);
  expect(paper.content.questions[0].caseStudyIndex).toBe(1);
});
