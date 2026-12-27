import { expect, it } from "vitest";
import { control } from "../scripts/faults";
import { assemble, publicationIssues } from "@/lib/ai/assembly";
import { demoPlan, demoQuestion } from "@/lib/ai/demo";
import { planIssues } from "@/lib/ai/quality";
import { getUnit, SUBJECTS } from "@/lib/curriculum";
import type { PaperContent, PaperRequest } from "@/lib/papers/types";

it("uses the verified working in the printed scheme and model answer without leaking it into the question", () => {
  const { req, plan, questions } = control();
  const paper = assemble(req, plan, questions);
  expect(publicationIssues(req, plan, questions, paper)).toEqual([]);
  const item = paper.questions[0];
  expect(item.markScheme[0].guidance.join(" ")).toContain("1500 − 900 = £600");
  expect(item.modelAnswer).toContain("1500 − 900 = £600");
  expect(JSON.stringify(item.parts)).not.toContain("£600");
});

const changes: [string, (p: PaperContent) => void][] = [
  ["wrong final mark total", p => { p.totalMarks++; }],
  ["wrong final timing", p => { p.minutes++; }],
  ["lost last question", p => { p.questions.pop(); }],
  ["duplicated question", p => { p.questions[1] = p.questions[0]; }],
  ["different cell", p => { p.caseStudies[0].tables![0].rows[0][1] = "1501"; }],
  ["scheme changed", p => { p.questions[0].markScheme[0].guidance.pop(); }],
  ["damaged bands", p => { p.questions[2].markScheme[0].levels![0].marks = "9–18"; }],
  ["case mismatch", p => { p.questions[1].caseStudyIndex = 1; }],
  ["changed model", p => { p.questions[0].modelAnswer = "£0"; }],
];
it.each(changes)("rejects damage during assembly · %s", (_, change) => {
  const { req, plan, questions } = control();
  const paper = structuredClone(assemble(req, plan, questions));
  change(paper);
  expect(publicationIssues(req, plan, questions, paper).length).toBeGreaterThan(0);
});

const first = SUBJECTS.find(s => s.available)!;
const full = first.units.map(unit => ({
  board: first.board, subject: first.id, unit: unit.code, level: unit.level, kind: "mock" as const,
  topics: unit.topics, marks: unit.examMarks, minutes: unit.examMinutes, includeModelAnswers: true,
}));
const shorter: PaperRequest[] = [
  { ...full[0], kind: "class-test", topics: ["Motivation"], marks: 20, minutes: 25 },
  { ...full[1], kind: "booklet", topics: ["Cash flow", "Break-even analysis"], marks: 30, minutes: 40, focus: "calculation" },
  { ...full[2], kind: "quiz", topics: full[2].topics.slice(0, 2), minutes: 10, marks: 10, includeModelAnswers: false },
  { ...full[2], kind: "class-test", topics: ["Sources of finance", "Business objectives"], marks: 37, minutes: 50 },
];

it.each([...full, ...shorter])("checks demo, variants and every scheme · $unit $marks marks", req => {
  const plan = demoPlan(req);
  const questions = plan.outline.map((_, i) => demoQuestion(plan, i, req.includeModelAnswers));
  const content = assemble(req, plan, questions);
  expect(publicationIssues(req, plan, questions, content)).toEqual([]);
  if (req.kind === "booklet") expect(questions.flatMap(q => q.markScheme).filter(m => m.calculation).length).toBeGreaterThanOrEqual(2);
  if (req.kind === "quiz") expect(questions.flatMap(q => q.parts).length).toBeGreaterThanOrEqual(5);
  if (req.marks === 20) expect(content.questions.length).toBeGreaterThanOrEqual(2);
  for (const newBusiness of [false, true]) {
    for (const newFigures of [false, true]) {
      const original = { content, options: { newBusiness, newFigures, newProducts: true } };
      const alt = demoPlan(req, 7, original);
      const b = alt.outline.map((_, i) => demoQuestion(alt, i, req.includeModelAnswers));
      expect(publicationIssues(req, alt, b, assemble(req, alt, b), original)).toEqual([]);
    }
  }
});

it("uses each topic on its own in a ten-minute quiz without reusing a question", () => {
  const errors = [];
  for (const unit of full) {
    for (const topic of unit.topics) {
      const req: PaperRequest = { ...unit, kind: "quiz", topics: [topic], minutes: 10, marks: 10 };
      const plan = demoPlan(req);
      const qs = plan.outline.map((_, i) => demoQuestion(plan, i, true));
      const content = assemble(req, plan, qs);
      const issues = publicationIssues(req, plan, qs, content);
      const original = { content, options: { newBusiness: true, newProducts: true, newFigures: true } };
      const alt = demoPlan(req, 7, original);
      const variants = alt.outline.map((_, i) => demoQuestion(alt, i, true));
      issues.push(...publicationIssues(req, alt, variants, assemble(req, alt, variants), original));
      if (issues.length) errors.push([topic, ...issues]);
    }
  }
  expect(errors).toEqual([]);
});

it("plans in-range totals without impossible tariffs or repeated questions", () => {
  const errors = [];
  for (const unit of full) {
    for (const kind of ["class-test", "booklet", "quiz", "mock"] as const) {
      for (const marks of [5, 6, 7, 9, 10, 12, 15, 20, 25, 30, 37, 40, 50, 55, 60, 80, 90, 100, 120]) {
        const req = { ...unit, kind, topics: [unit.topics[0]], marks, minutes: marks };
        if (kind === "mock" && marks !== getUnit(unit.subject, unit.unit)!.examMarks) {
          expect(planIssues(req, demoPlan(req))).toContain("A full mock needs the marks of the live exam");
          continue;
        }
        const plan = demoPlan(req);
        const qs = plan.outline.map((_, i) => demoQuestion(plan, i, true));
        const issues = publicationIssues(req, plan, qs, assemble(req, plan, qs));
        if (issues.length) errors.push([unit.unit, kind, marks, issues[0]]);
      }
    }
  }
  expect(errors).toEqual([]);
});

it("can issue Version B after replacing the first question of the starter quiz", () => {
  const req = shorter[2];
  const plan = demoPlan(req);
  const qs = plan.outline.map((_, i) => demoQuestion(plan, i, req.includeModelAnswers, i ? "" : "same", req));
  const content = assemble(req, plan, qs);
  expect(publicationIssues(req, plan, qs, content)).toEqual([]);
  const original = { content, options: { newBusiness: true, newProducts: true, newFigures: true } };
  const b = demoPlan(req, 7, original);
  const items = b.outline.map((_, i) => demoQuestion(b, i, req.includeModelAnswers));
  expect(publicationIssues(req, b, items, assemble(req, b, items), original)).toEqual([]);
});
