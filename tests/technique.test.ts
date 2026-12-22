import { describe, expect, it, vi } from "vitest";
import { generalDemoPlan } from "@/lib/ai/general/demo";
import { bandsFor, usesBands } from "@/lib/ai/general/marking";
import { TECHNIQUES, coversMarks, coversUnit, tipsFor } from "@/lib/ai/general/techniques";
import { planPrompt, questionPrompt, systemPrompt } from "@/lib/ai/prompts";
import { CCEA_BUSINESS } from "@/lib/ai/profiles/ccea-business";
import type { Plan } from "@/lib/ai/schemas";
import { CATALOGUE, definition, unitDefinition } from "@/lib/curriculum/catalogue";
import type { PaperKind, PaperRequest } from "@/lib/papers/types";

vi.mock("server-only", () => ({}));

function request(subject: string, unit: string, kind: PaperKind = "class-test"): PaperRequest {
  const u = unitDefinition(subject, unit)!;
  const size = kind === "mock" ? { marks: u.marks, minutes: u.minutes } : { marks: 40, minutes: 30 };
  return { board: "CCEA", subject, level: u.level, unit, topics: Object.keys(u.topics), kind, ...size, includeModelAnswers: true, classId: null, className: null };
}

/** The brief for one part, as the writer sees it. */
function brief(subject: string, unit: string, topic: string, commandWord: string, marks: number, focus = "a planned focus") {
  const req = request(subject, unit);
  const plan: Plan = { ...generalDemoPlan(req), outline: [{ number: 1, caseStudyIndex: -1, parts: [{ label: "(a)", marks, topic, commandWord, focus }] }] };
  return questionPrompt(req, plan, 0);
}

function tops(subject: string, marks: number) {
  return bandsFor(definition(subject)!, marks).map((b) => Number(b.marks.split("–").at(-1))).reverse();
}

describe("marking advice", () => {
  it("covers every subject in the catalogue and no others", () => {
    expect(Object.keys(TECHNIQUES).sort()).toEqual(CATALOGUE.map((s) => s.id).sort());
  });

  it.each(CATALOGUE.map((s) => [s.id, s] as const))("%s has advice that fits its units, marks and commands", (id, s) => {
    const { tips, balance = {} } = TECHNIQUES[id];
    expect(tips.length).toBeGreaterThan(0);
    for (const key of Object.keys(balance)) expect([key, s.units.some((u) => coversUnit(key, u.code) || u.level === key)]).toEqual([key, true]);
    for (const tip of tips) {
      const units = s.units.filter((u) => !tip.units || coversUnit(tip.units, u.code));
      for (const code of tip.units?.split(", ") ?? []) expect([code, s.units.some((u) => coversUnit(code, u.code))]).toEqual([code, true]);
      const sizes = [...units.flatMap((u) => u.blueprint.flat()), ...Object.keys(s.bands).map(Number)].filter((m) => !tip.marks || coversMarks(tip.marks, m));
      const words = tip.commands?.split(", ").filter((c) => s.commands.includes(c)) ?? s.commands;
      const usable = sizes.some((m) => words.some((w) => !tip.scheme || usesBands(s, m, w) === (tip.scheme === "levels")));
      expect([tip.note, usable]).toEqual([tip.note, true]);
    }
  });

  it("never talks about levels in a part marked by points", () => {
    for (const s of CATALOGUE) {
      for (const u of s.units) {
        for (const marks of new Set(u.blueprint.flat())) {
          for (const commandWord of s.commands) {
            if (usesBands(s, marks, commandWord)) continue;
            for (const topic of Object.keys(u.topics)) {
              const notes = tipsFor(s.id, u, { marks, commandWord, topic, focus: "", levels: false }).join(" ");
              expect([s.id, u.code, marks, commandWord, /\b(?:top|middle|lowest|upper) (?:level|band)|\blevel \d/i.test(notes) && notes]).toEqual([s.id, u.code, marks, commandWord, false]);
            }
          }
        }
      }
    }
  });

  it("reads unit and mark ranges exactly", () => {
    expect(coversUnit("AS 1", "AS 1 Paper 1")).toBe(true);
    expect(coversUnit("AS 1", "AS 10")).toBe(false);
    expect(coversMarks("2, 6-8", 7)).toBe(true);
    expect(coversMarks("2, 6-8", 5)).toBe(false);
  });
});

describe("Software Systems Development", () => {
  const id = "ccea-software-systems-development";
  const topic = (unit: string, name: RegExp) => Object.keys(unitDefinition(id, unit)!.topics).find((t) => name.test(t))!;
  const first = (unit: string) => Object.keys(unitDefinition(id, unit)!.topics)[0];

  it("marks code by feature and SQL by clause", () => {
    expect(systemPrompt(id)).toContain("Mark code by visible features");
    expect(systemPrompt(id)).toContain("SQL follows SQL Server");
    expect(brief(id, "A2 1", first("A2 1"), "Write", 4, "an SQL query that joins two tables")).toContain("GROUP BY");
    expect(brief(id, "A2 1", first("A2 1"), "Calculate", 4, "the float in a PERT chart")).toContain("critical path");
  });

  it("explains how a discussion reaches the top level", () => {
    const text = brief(id, "A2 1", topic("A2 1", /./), "Discuss", 6);
    expect(text).toContain("Marked by levels");
    expect(text).toContain("how many of the named things");
  });

  it("shares the marks across the objectives as the live paper does", () => {
    expect(planPrompt(request(id, "AS 1", "mock"))).toContain("AO1 36%, AO2 36%, AO3 28%");
    expect(planPrompt(request(id, "AS 1", "quiz"))).not.toContain("AO1 36%");
  });
});

describe("Business Studies", () => {
  it("tells the A level writer how each large tariff is won", () => {
    for (const unit of Object.values(CCEA_BUSINESS.units)) {
      for (const t of unit.tariffs.filter((x) => x.marks >= 6)) {
        expect(t.credit).toBeTruthy();
        // Digits in the brief would tempt the writer to print figures the case study doesn't contain.
        expect(t.credit).not.toMatch(/\d/);
      }
    }
    const req: PaperRequest = { ...request("ccea-gcse-business-studies", "Unit 1"), subject: "ccea-business", level: "A2", unit: "A2 1", topics: ["Company accounts"] };
    const plan: Plan = { title: "t", instructions: ["i"], caseStudies: [{ title: "Keldoran", body: ["b"], tables: [] }], outline: [{ number: 1, caseStudyIndex: 0, parts: [{ label: "(a)", marks: 25, topic: "Company accounts", commandWord: "Evaluate", focus: "performance" }] }] };
    expect(questionPrompt(req, plan, 0)).toContain("How marks are won: Performance means profitability");
  });

  it("asks GCSE pupils for a judgement only when they evaluate", () => {
    const id = "ccea-gcse-business-studies";
    const topic = Object.keys(unitDefinition(id, "Unit 1")!.topics)[0];
    expect(brief(id, "Unit 1", topic, "Analyse", 6)).toContain("Do not make a conclusion a requirement");
    expect(brief(id, "Unit 1", topic, "Evaluate", 8)).toContain("a judgement with a reason");
    expect(brief(id, "Unit 1", topic, "Evaluate", 5)).toContain("Point marked");
  });
});

describe("mark bands checked against published schemes", () => {
  it.each([
    ["ccea-health-and-social-care", 15, [4, 8, 12, 15]],
    ["ccea-health-and-social-care", 18, [5, 10, 14, 18]],
    ["ccea-gcse-history", 4, [1, 3, 4]],
    ["ccea-gcse-history", 6, [1, 4, 6]],
    ["ccea-gcse-geography", 4, [1, 3, 4]],
    ["ccea-gcse-government-and-politics", 5, [1, 3, 5]],
    ["ccea-gcse-religious-studies", 5, [1, 3, 5]],
    ["ccea-gcse-business-studies", 7, [2, 5, 7]],
    ["ccea-gcse-french", 30, [6, 12, 18, 24, 30]],
    ["ccea-french", 75, [15, 30, 45, 60, 75]],
  ])("%s [%i]", (id, marks, expected) => {
    expect(usesBands(definition(id)!, marks, "Explain")).toBe(true);
    expect(tops(id, marks)).toEqual(expected);
  });

  it("keeps other short parts and design questions point marked", () => {
    expect(usesBands(definition("ccea-gcse-business-studies")!, 4, "Explain")).toBe(false);
    expect(usesBands(definition("ccea-gcse-technology-and-design")!, 20, "Design")).toBe(false);
  });

  it("uses the mark codes of each maths qualification", () => {
    expect(systemPrompt("ccea-gcse-mathematics")).toContain("MA for both");
    expect(systemPrompt("ccea-gcse-statistics")).toContain("MA for both");
    for (const id of ["ccea-mathematics", "ccea-further-mathematics", "ccea-gcse-further-mathematics"]) expect(systemPrompt(id)).toContain("MW for both");
  });
});
