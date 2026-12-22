import { describe, expect, it } from "vitest";
import { applyBands, getProfile, getUnitProfile, levelBands, usesLevels } from "../src/lib/ai/profiles";
import { planPrompt, questionPrompt, remakePrompt, systemPrompt, versionBPlanPrompt, versionBQuestionPrompt } from "../src/lib/ai/prompts";
import type { Plan } from "../src/lib/ai/schemas";
import { SUBJECTS } from "../src/lib/curriculum";
import { caseStudyFor, type PaperContent, type PaperRequest, type Question } from "../src/lib/papers/types";

const business = getProfile("ccea-business");
const live = SUBJECTS.filter((s) => s.id === "ccea-business");

const req = (over: Partial<PaperRequest> = {}): PaperRequest => ({
  board: "CCEA",
  subject: "ccea-business",
  level: "AS",
  unit: "AS 1",
  topics: ["Motivation"],
  kind: "class-test",
  minutes: 30,
  marks: 40,
  includeModelAnswers: true,
  ...over,
});

const question = (number: number, text: string, marks: number, caseStudyIndex?: number): Question => ({
  number,
  topic: "Motivation",
  commandWord: text.split(" ")[0],
  parts: [{ label: "(a)", text, marks, answerLines: marks * 2 }],
  markScheme: [],
  caseStudyIndex,
});

const content: PaperContent = {
  title: "Test",
  unitLabel: "",
  instructions: [],
  minutes: 90,
  totalMarks: 22,
  caseStudies: [
    { title: "Glenarm Joinery", body: ["Glenarm Joinery makes stairs."] },
    { title: "Bannside Coaches", body: ["Bannside Coaches runs school buses."] },
  ],
  questions: [question(1, "Explain one method of motivation used at Glenarm Joinery.", 4), question(2, "Evaluate piece rate at Bannside Coaches.", 18)],
};

const plan: Plan = {
  title: content.title,
  instructions: [],
  caseStudies: content.caseStudies.map((c) => ({ ...c, data: null })),
  outline: content.questions.map((q, i) => ({
    number: q.number,
    topic: q.topic,
    commandWord: q.commandWord,
    caseStudyIndex: i,
    parts: q.parts.map((p) => ({ label: p.label, marks: p.marks, focus: p.text })),
  })),
};

describe("exam profiles", () => {
  it("cover every unit and topic teachers can choose", () => {
    for (const s of live) {
      for (const u of s.units) {
        expect(Object.keys(getUnitProfile({ subject: s.id, unit: u.code }).content).sort()).toEqual([...u.topics].sort());
      }
    }
  });

  it("have blueprints that match the real exam total and known mark sizes", () => {
    for (const s of live) {
      for (const u of s.units) {
        const p = getUnitProfile({ subject: s.id, unit: u.code });
        const marks = p.blueprint.flatMap((q) => q.parts);
        expect(marks.reduce((a, m) => a + m, 0)).toBe(u.examMarks);
        for (const m of marks) expect(p.tariffs.some((t) => t.marks === m)).toBe(true);
      }
    }
  });

  it("split every mark size fully between the assessment objectives", () => {
    for (const u of Object.values(business.units)) {
      for (const t of u.tariffs) if (t.ao) expect(t.ao.ao1 + t.ao.ao2 + t.ao.ao3 + t.ao.ao4).toBe(t.marks);
    }
  });
});

describe("level bands", () => {
  it("match CCEA mark schemes", () => {
    const marks = (n: number) => levelBands(business, n).map((b) => b.marks);
    expect(marks(6)).toEqual(["5–6", "3–4", "1–2"]);
    expect(marks(15)).toEqual(["11–15", "6–10", "1–5"]);
    expect(marks(8)).toEqual(["7–8", "4–6", "1–3"]);
    expect(marks(10)).toEqual(["8–10", "4–7", "1–3"]);
    expect(marks(18)).toEqual(["14–18", "10–13", "6–9", "1–5"]);
    expect(marks(20)).toEqual(["16–20", "11–15", "6–10", "1–5"]);
    expect(marks(25)).toEqual(["20–25", "14–19", "8–13", "1–7"]);
  });

  it("cover every mark once for any size", () => {
    for (let n = 6; n <= 40; n++) {
      const covered = levelBands(business, n).flatMap((b) => {
        const [from, to = from] = b.marks.split("–").map(Number);
        return Array.from({ length: to - from + 1 }, (_, i) => from + i);
      });
      expect(covered.sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i + 1));
    }
  });

  it("corrects bands without mixing up descriptors", () => {
    const fixed = applyBands(levelBands(business, 8), [
      { level: "Level 1", marks: "1-2", descriptor: "basic" },
      { level: "Level 2", marks: "3-5", descriptor: "good" },
      { level: "Level 3", marks: "6-8", descriptor: "excellent" },
    ]);
    expect(fixed?.map((l) => [l.level, l.marks, l.descriptor])).toEqual([
      ["Level 3", "7–8", "excellent"],
      ["Level 2", "4–6", "good"],
      ["Level 1", "1–3", "basic"],
    ]);
  });

  it("are not used for calculations or short answers", () => {
    expect(usesLevels(6, "Calculate the net present value.")).toBe(false);
    expect(usesLevels(4, "Explain one benefit.")).toBe(false);
    expect(usesLevels(6, "Explain two benefits.")).toBe(true);
  });
});

describe("prompts", () => {
  it("keep the system prompt the same for every paper in a subject", () => {
    expect(systemPrompt("ccea-business")).toBe(systemPrompt("ccea-business"));
    expect(() => systemPrompt("ccea-unknown")).toThrow();
  });

  it("give a full mock the live exam structure", () => {
    const p = planPrompt(req({ kind: "mock", marks: 80, minutes: 90 }));
    expect(p).toContain("Question 1, case study 0: (a) [4], (b) [8], (c) [10], (d) [18]");
    expect(p).toContain("Question 2, case study 1: (a) [4], (b) [8], (c) [10], (d) [18]");
  });

  it("only list content for the chosen topics", () => {
    const p = planPrompt(req());
    expect(p).toContain("Herzberg");
    expect(p).not.toContain("ISO 9000");
  });

  it("never leave a missing value in the text", () => {
    for (const s of live) {
      for (const u of s.units) {
        for (const kind of ["quiz", "class-test", "booklet", "mock"] as const) {
          const p = planPrompt(req({ subject: s.id, unit: u.code, level: u.level, topics: u.topics, kind, marks: kind === "mock" ? u.examMarks : 30 }));
          expect(p).not.toMatch(/undefined|null,|NaN|\[object/);
        }
      }
    }
  });

  it("give each question its own case study, bands and the other questions", () => {
    const p = questionPrompt(req(), plan, 1);
    expect(p).toContain("Bannside Coaches runs school buses.");
    expect(p).not.toContain("Glenarm Joinery makes stairs.");
    expect(p).toContain("Level 4 [14–18]");
    expect(p).toContain("Question 1: Explain one method");
  });

  it("show Version A when writing Version B", () => {
    const opts = { newBusiness: true, newFigures: true, newProducts: false };
    expect(versionBPlanPrompt(opts, content)).toContain("(a) [18] Evaluate piece rate at Bannside Coaches.");
    expect(versionBQuestionPrompt(opts, content, 1)).toContain("Evaluate piece rate");
    expect(versionBQuestionPrompt(opts, content, 9)).not.toContain("undefined");
  });

  it("falls back to a same-topic remake for an unknown choice", () => {
    expect(remakePrompt("other", "x")).toBe(remakePrompt("same", "x"));
  });
});

describe("case study for a remake", () => {
  it("uses the saved index, then the business name, then the first", () => {
    expect(caseStudyFor(content, question(1, "Explain pay.", 4, 1))).toBe(1);
    expect(caseStudyFor(content, content.questions[1])).toBe(1);
    expect(caseStudyFor(content, question(1, "Explain pay.", 4))).toBe(0);
  });
});
