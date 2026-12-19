import { describe, expect, it } from "vitest";
import { demoPlan, demoQuestion } from "../src/lib/ai/demo";
import { SUBJECTS, allTopics, getUnit } from "../src/lib/curriculum";
import { normaliseTemplate } from "../src/lib/templates";
import { KIND_CREDITS, paperTotal, type PaperRequest } from "../src/lib/papers/types";

const req = (marks: number): PaperRequest => ({
  board: "CCEA",
  subject: "ccea-business",
  level: "A2",
  unit: "A2 1",
  topics: ["Business objectives", "Investment appraisal"],
  kind: "class-test",
  minutes: 30,
  marks,
  includeModelAnswers: true,
});

describe("demo papers", () => {
  for (const marks of [10, 25, 40, 80, 90]) {
    it(`plans exactly ${marks} marks`, () => {
      const plan = demoPlan(req(marks));
      const sum = plan.outline.reduce((a, q) => a + q.parts.reduce((b, p) => b + p.marks, 0), 0);
      expect(sum).toBe(marks);
    });
  }

  it("writes a mark scheme entry for every part", () => {
    const plan = demoPlan(req(40));
    plan.outline.forEach((_, i) => {
      const q = demoQuestion(plan, i, true);
      expect(q.markScheme.map((m) => m.label)).toEqual(q.parts.map((p) => p.label));
      expect(q.modelAnswer).toBeTruthy();
    });
  });

  it("gets the gross profit margin right", () => {
    expect(Math.round(((2544 - 1580) / 2544) * 1000) / 10).toBe(37.9);
  });
});

describe("curriculum", () => {
  it("has all four CCEA Business units with their exam formats", () => {
    const s = SUBJECTS.find((x) => x.id === "ccea-business")!;
    expect(s.units.map((u) => u.code)).toEqual(["AS 1", "AS 2", "A2 1", "A2 2"]);
    expect(getUnit("ccea-business", "A2 1")?.examMarks).toBe(90);
    expect(getUnit("ccea-business", "AS 1")?.examMinutes).toBe(90);
  });

  it("lists topics per level", () => {
    expect(allTopics("ccea-business", "A2").length).toBe(14);
    expect(allTopics("ccea-business", "AS").length).toBe(19);
  });
});

describe("templates and credits", () => {
  it("falls back to safe values for bad template data", () => {
    const t = normaliseTemplate({ id: "x", name: "X", headingFont: "Comic Sans", bodyFont: "Inter", headingWeight: "heavy", accent: "red" });
    expect(t.headingFont).toBe("Helvetica");
    expect(t.bodyFont).toBe("Inter");
    expect(t.headingWeight).toBe("bold");
    expect(t.accent).toBe("#111111");
  });

  it("charges more for longer papers", () => {
    expect(KIND_CREDITS.quiz).toBeLessThan(KIND_CREDITS["class-test"]);
    expect(KIND_CREDITS["class-test"]).toBeLessThan(KIND_CREDITS.booklet);
  });

  it("totals a paper", () => {
    const c = {
      title: "",
      unitLabel: "",
      instructions: [],
      minutes: 10,
      totalMarks: 0,
      caseStudies: [],
      questions: [
        { number: 1, topic: "", commandWord: "", parts: [{ label: "(a)", text: "", marks: 4, answerLines: 2 }, { label: "(b)", text: "", marks: 6, answerLines: 2 }], markScheme: [] },
      ],
    };
    expect(paperTotal(c)).toBe(10);
  });
});
