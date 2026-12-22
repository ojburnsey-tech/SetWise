import { describe, expect, it, vi } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { assemble, publicationIssues } from "@/lib/ai/assembly";
import { generalDemoPlan, generalDemoQuestion } from "@/lib/ai/general/demo";
import { bandsFor, usesBands } from "@/lib/ai/general/marking";
import { evaluate, holds } from "@/lib/ai/general/maths";
import { generalPlanIssues, generalQuestionIssues } from "@/lib/ai/general/quality";
import { planPrompt, questionPrompt, systemPrompt } from "@/lib/ai/prompts";
import type { GeneratedQuestion } from "@/lib/ai/schemas";
import { SUBJECTS, allTopics, levelsOf, unitLabel, unitSlug } from "@/lib/curriculum";
import { CATALOGUE, definition, unitDefinition } from "@/lib/curriculum/catalogue";
import { SUBJECT_LEVEL, moveUp } from "@/lib/curriculum/levels";
import { renderDocx } from "@/lib/export/docx";
import { renderPdf } from "@/lib/export/pdf";
import type { PaperContent, PaperKind, PaperRequest } from "@/lib/papers/types";
import { subjectLevelOptions } from "@/lib/subject-options";
import { subjectBySlug, subjectPath, subjectSlug } from "@/lib/subject-pages";
import { MINIMAL } from "@/lib/templates";

vi.mock("server-only", () => ({}));

function request(subject: string, unit: string, kind: PaperKind, extra: Partial<PaperRequest> = {}): PaperRequest {
  const u = unitDefinition(subject, unit)!;
  const size = kind === "mock" ? { marks: u.marks, minutes: u.minutes } : kind === "quiz" ? { marks: 10, minutes: 10 } : { marks: 40, minutes: 30 };
  return {
    board: "CCEA",
    subject,
    level: u.level,
    unit,
    topics: Object.keys(u.topics),
    kind,
    ...size,
    includeModelAnswers: true,
    classId: null,
    className: null,
    ...extra,
  };
}

const units = CATALOGUE.flatMap((s) => s.units.map((u) => [s.id, u.code, u.mock] as const));

describe("subject catalogue", () => {
  it("covers GCSE, AS and A2 with unique ids, units and addresses", () => {
    expect(SUBJECTS.filter((s) => levelsOf(s).includes("GCSE"))).toHaveLength(40);
    expect(SUBJECTS.filter((s) => levelsOf(s).includes("A2"))).toHaveLength(28);
    expect(new Set(SUBJECTS.map((s) => s.id)).size).toBe(SUBJECTS.length);
    expect(new Set(SUBJECTS.map(subjectPath)).size).toBe(SUBJECTS.length);
    for (const s of SUBJECTS) {
      expect(new Set(s.units.map((u) => unitSlug(u.code))).size).toBe(s.units.length);
      if (s.id !== "ccea-business") expect(subjectBySlug(subjectSlug(s))).toBe(s);
    }
  });

  it("has marks that add up and content for every topic", () => {
    for (const s of CATALOGUE) {
      expect(s.commands.length).toBeGreaterThan(3);
      for (const u of s.units) {
        const total = u.blueprint.flat().reduce((a, m) => a + m, 0);
        expect([s.id, u.code, total]).toEqual([s.id, u.code, u.mock ? u.marks : 0]);
        expect(Object.keys(u.topics).length).toBeGreaterThan(1);
        for (const content of Object.values(u.topics)) expect(content.length).toBeGreaterThan(24);
      }
    }
  });

  it("offers a valid choice for every subject and level", () => {
    const options = subjectLevelOptions();
    expect(new Set(options.map((o) => o.value)).size).toBe(options.length);
    for (const o of options) {
      expect(o.value).toMatch(SUBJECT_LEVEL);
      const [id, level] = o.value.split(":");
      const topics = allTopics(id, level).map((t) => t.topic);
      expect(new Set(topics).size).toBe(topics.length);
    }
  });

  it("labels units and moves classes up a year", () => {
    expect(unitLabel({ code: "AS 1", name: "Introduction" })).toBe("Assessment Unit AS 1: Introduction");
    expect(moveUp("AS", "Year 13")?.level).toBe("A2");
    expect(moveUp("GCSE", "Year 11")).toMatchObject({ level: "GCSE", yearGroup: "Year 12" });
    expect(moveUp("GCSE", "Year 12")).toBeNull();
    expect(moveUp("A2", "Year 14")).toBeNull();
  });
});

describe("papers in every subject", () => {
  it.each(units)("%s %s plans, writes and marks each kind of paper", (subject, code, mock) => {
    const kinds: PaperKind[] = mock ? ["quiz", "class-test", "mock"] : ["quiz", "class-test"];
    for (const kind of kinds) {
      const req = request(subject, code, kind);
      const plan = generalDemoPlan(req);
      expect(generalPlanIssues(req, plan)).toEqual([]);
      expect(planPrompt(req)).toContain(`Exactly ${req.marks} marks`);
      const questions = plan.outline.map((_, i) => generalDemoQuestion(req, plan, i));
      const content = assemble(req, plan, questions);
      expect(publicationIssues(req, plan, questions, content)).toEqual([]);
      for (const newBusiness of [true, false]) {
        const original = { content, options: { newBusiness, newFigures: true, newProducts: true } };
        const next = generalDemoPlan(req, original);
        const avoid = content.questions.flatMap((q) => q.parts.map((p) => p.text));
        const variants = next.outline.map((_, i) => generalDemoQuestion(req, next, i, avoid));
        expect(publicationIssues(req, next, variants, assemble(req, next, variants), original)).toEqual([]);
      }
      plan.outline.forEach((_, i) => {
        expect(questionPrompt(req, plan, i)).not.toMatch(/undefined|NaN|\[object/);
        expect(generalQuestionIssues(req, plan, i, generalDemoQuestion(req, plan, i))).toEqual([]);
      });
    }
    expect(systemPrompt(subject)).not.toMatch(/undefined|NaN|\[object/);
  });

  it("covers every mark once in every level band", () => {
    for (const s of CATALOGUE) {
      for (const marks of new Set([...Object.keys(s.bands).map(Number), ...s.units.flatMap((u) => u.blueprint.flat())])) {
        const covered = bandsFor(s, marks).flatMap((b) => {
          const [from, to = from] = b.marks.split("–").map(Number);
          return Array.from({ length: to - from + 1 }, (_, i) => from + i);
        });
        if (usesBands(s, marks, "Discuss")) expect(covered.sort((a, b) => a - b)).toEqual(Array.from({ length: marks }, (_, i) => i + 1));
      }
    }
  });
});

describe("answer checks", () => {
  it("work out expressions safely", () => {
    expect(evaluate("0.5*2*3^2")).toBe(9);
    expect(evaluate("-2^2")).toBe(-4);
    expect(evaluate("sind(30)+ncr(5,2)")).toBeCloseTo(10.5);
    expect(evaluate("process.exit()")).toBeNaN();
    expect(evaluate("2+")).toBeNaN();
  });

  it("accept right answers and refuse wrong ones", () => {
    expect(holds({ kind: "value", left: "22/7", right: "3.14", variable: null })).toBe(true);
    expect(holds({ kind: "value", left: "22/7", right: "3.15", variable: null })).toBe(false);
    expect(holds({ kind: "equal", left: "(x+2)*(x-3)", right: "x^2-x-6", variable: "x" })).toBe(true);
    expect(holds({ kind: "equal", left: "(x+2)*(x-3)", right: "x^2+x-6", variable: "x" })).toBe(false);
    expect(holds({ kind: "derivative", left: "x^3", right: "3*x^2", variable: "x" })).toBe(true);
    expect(holds({ kind: "derivative", left: "x^3", right: "2*x^2", variable: "x" })).toBe(false);
  });
});

describe("question checks", () => {
  const id = "ccea-software-systems-development";
  const unit = definition(id)!.units.find((u) => u.mock)!;
  const req = request(id, unit.code, "class-test");
  const plan = generalDemoPlan(req);
  const issues = (change: (g: GeneratedQuestion) => void) => {
    const g = generalDemoQuestion(req, plan, 0);
    change(g);
    return generalQuestionIssues(req, plan, 0, g).join("; ");
  };
  const code = "int total = 0;\nfor (int i = 0; i < 3; i++)\n{\n    total += i;\n}";

  it("need Software Systems Development code in both languages", () => {
    const both = ["C#", "Java"].map((language) => ({ title: "Totals", language, code }));
    expect(issues((g) => (g.listings = both))).toBe("");
    const questions = plan.outline.map((_, i) => generalDemoQuestion(req, plan, i));
    questions[0].listings = both;
    questions[0].markScheme[0].listings = both;
    const printed = assemble(req, plan, questions).questions[0];
    expect([printed.listings, printed.markScheme[0].listings]).toEqual([both, both]);
    expect(issues((g) => (g.listings = both.slice(0, 1)))).toMatch(/both C# and Java/);
    expect(issues((g) => (g.markScheme[0].listings = [{ ...both[0], code: "if (a) {" }, both[1]]))).toMatch(/correct the sample code/);
  });

  it("refuse missing pictures, LaTeX and marks that don't add up", () => {
    expect(issues((g) => (g.parts[0].text += " Use the diagram below."))).toMatch(/not printed/);
    expect(issues((g) => (g.stem = "Given $x^2$"))).toMatch(/LaTeX/);
    expect(issues((g) => g.markScheme[0].guidance.push("Extra [1]"))).toMatch(/steps add/);
    expect(issues((g) => (g.markScheme[0].checks = [{ kind: "value", left: "2+2", right: "5", variable: null }]))).toMatch(/correct the working/);
  });
});

it("prints code, tables and symbols in PDF and Word", async () => {
  const content: PaperContent = {
    title: "Loops and proof",
    unitLabel: "Assessment Unit AS 1: Sample",
    minutes: 20,
    totalMarks: 4,
    instructions: ["Answer all questions."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Loops",
        commandWord: "Trace",
        stem: "Study the code.\nThen answer ∫₀¹ x² dx ≤ √3 and θ → π.",
        tables: [{ caption: "Values", columns: ["i", "total"], rows: [["1", "½"]] }],
        listings: [{ title: "Loop", language: "Java", code: "while (i < 3)\n{\n\ti++;\n}" }],
        parts: [{ label: "(a)", marks: 4, text: "Trace the loop.\nA  1\nB  2", answerLines: 2 }],
        markScheme: [{ label: "(a)", marks: 4, guidance: ["Four rows [4]"], listings: [{ title: "Answer", language: "C#", code: "i = 3;" }] }],
      },
    ],
  };
  const options = { content, style: MINIMAL, subjectLabel: "Software Systems Development", levelLabel: "AS", what: "both" as const };
  const xml = strFromU8(unzipSync(await renderDocx(options))["word/document.xml"]);
  for (const term of ["Loop (Java)", "Answer (C#)", "∫₀¹", "Values", "Courier New", "\u00a0\u00a0\u00a0\u00a0i++;"]) expect(xml).toContain(term);
  const pdf = await renderPdf(options);
  expect(pdf.toString("latin1")).toMatch(/DejaVuSansMono/);
}, 30000);
