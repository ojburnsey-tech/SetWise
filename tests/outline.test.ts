import { describe, expect, it, vi } from "vitest";
import { SUBJECTS } from "@/lib/curriculum";
import { outlineMarks, outlineProblem, levelFor, keepTopics, examPace, type AskedOutline } from "@/lib/papers/outline";
import { fillHeader, pageNotes, readFill } from "@/lib/papers/page-fill";
import type { PaperKind, PaperRequest } from "@/lib/papers/types";

vi.mock("server-only", () => ({}));
const { fixedOutline, outlineChoices, steppedOutline, suggestOutline } = await import("@/lib/ai/outline");
const { samplePlan, sampleQuestion } = await import("@/lib/ai/checked-samples");
const { planIssues, questionIssues } = await import("@/lib/ai/quality");
const { planPrompt, questionPrompt, askedBefore } = await import("@/lib/ai/prompts");
const { db, dbReady } = await import("@/lib/db");
const { user } = await import("@/lib/db/auth-schema");
const { paper } = await import("@/lib/db/app-schema");
const { recentlyAsked } = await import("@/lib/ai/generate");
const { requestForContent } = await import("@/lib/studio/change");

const units = SUBJECTS.filter(s => s.available).flatMap(s => s.units.map(unit => ({ subject: s.id, board: s.board, unit })));
const ask = ({ subject, board, unit }: (typeof units)[number], kind: PaperKind, marks: number, topics = unit.topics.slice(0, 3)): PaperRequest => ({
  board, subject, level: unit.level, unit: unit.code, topics, kind, marks, minutes: 40, includeModelAnswers: true,
});
const business = units.find(u => u.subject === "ccea-business" && u.unit.code === "AS 1")!;

it("suggests an outline for every unit that adds up and can be written", () => {
  const faults: string[] = [];
  for (const unit of units) {
    for (const [kind, marks] of [["quiz", 5], ["quiz", 10], ["quiz", 40], ["class-test", 7], ["class-test", 40], ["booklet", 60], ["class-test", 160]] as const) {
      const req = ask(unit, kind, marks);
      const outline = suggestOutline(req);
      const name = `${unit.subject} ${unit.unit.code} ${kind} ${marks}`;
      if (outlineMarks(outline) !== marks) faults.push(`${name}: ${outlineMarks(outline)} marks`);
      const problem = outlineProblem(outline, outlineChoices(req), req.topics);
      if (problem) faults.push(`${name}: ${problem}`);
      const asked = { ...req, outline, topics: req.topics.filter(t => outline.flat().some(p => p.topic === t)) };
      try {
        const plan = samplePlan(asked);
        const said: string[] = [];
        for (const i of plan.outline.keys()) said.push(...sampleQuestion(asked, plan, i, said).parts.map(p => p.text));
      } catch (e) {
        faults.push(`${name}: ${e instanceof Error ? e.message : e}`);
      }
    }
  }
  expect(faults).toEqual([]);
}, 120000);

it("sets out homework in three steps for every unit", () => {
  for (const unit of units) {
    for (const count of [1, 2, 6]) {
      const base = ask(unit, "class-test", 40, unit.unit.topics.slice(0, count));
      const outline = steppedOutline(base);
      const name = `${unit.subject} ${unit.unit.code}`;
      const topics = base.topics.filter(t => outline.flat().some(p => p.topic === t));
      expect(outlineProblem(outline, outlineChoices(base), topics), name).toBeUndefined();
      expect(outline.map(parts => parts[0].level), name).toEqual(["easier", undefined, "harder"]);
      expect(outlineMarks(outline), name).toBeGreaterThanOrEqual(5);
      const req = { ...base, topics, outline, marks: outlineMarks(outline) };
      const plan = samplePlan(req);
      const said: string[] = [];
      for (const i of plan.outline.keys()) said.push(...sampleQuestion(req, plan, i, said).parts.map(p => p.text));
    }
  }
}, 60000);

it("writes any mix a teacher can pick", () => {
  let seed = 7;
  const roll = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  const faults: string[] = [];
  for (let round = 0; round < 400; round++) {
    const unit = round % 3 ? units[roll(units.length)] : units.filter(u => u.subject === "ccea-business")[roll(4)];
    const kind = (["quiz", "class-test", "booklet"] as const)[roll(3)];
    const base = ask(unit, kind, 10, unit.unit.topics.filter(() => roll(2)).concat(unit.unit.topics[0]).filter((t, i, all) => all.indexOf(t) === i));
    const choices = outlineChoices(base);
    const outline: AskedOutline = Array.from({ length: 1 + roll(5) }, () => Array.from({ length: 1 + roll(4) }, () => {
      const command = choices.commands[roll(choices.commands.length)];
      return { command: command.word, marks: command.marks[roll(command.marks.length)], topic: base.topics[roll(base.topics.length)] };
    }));
    const sources = Math.min(outline.length, choices.sources.min + roll(choices.sources.max - choices.sources.min + 1));
    const req = { ...base, outline, sources, marks: outlineMarks(outline) };
    if (outlineProblem(outline, choices, req.topics, sources)) faults.push("refused");
    try {
      const plan = samplePlan(req);
      const said: string[] = [];
      for (const i of plan.outline.keys()) said.push(...sampleQuestion(req, plan, i, said).parts.map(p => p.text));
    } catch (e) {
      faults.push(`${unit.subject} ${unit.unit.code} ${JSON.stringify(outline)}: ${e instanceof Error ? e.message : e}`);
    }
  }
  expect(faults.slice(0, 5)).toEqual([]);
}, 120000);

it("turns down a plan that strays from the outline", () => {
  const req = { ...ask(business, "class-test", 12), outline: [[{ topic: business.unit.topics[0], command: "Explain", marks: 4 }], [{ topic: business.unit.topics[1], command: "Analyse", marks: 8 }]] };
  const plan = samplePlan(req);
  expect(planIssues(req, plan)).toEqual([]);
  expect(planIssues(req, { ...plan, outline: [...plan.outline].reverse().map((q, i) => ({ ...q, number: i + 1 })) }).join()).toContain("teacher's outline");
  expect(planIssues({ ...req, sources: 2 }, plan).join()).toContain("exactly 2 sources");
  expect(questionIssues(req, plan, 0, sampleQuestion(req, plan, 0, []))).toEqual([]);
});

it("tells the writer the outline and which parts are harder", () => {
  const topic = business.unit.topics[0];
  const req = { ...ask(business, "class-test", 12), sources: 2, outline: [[{ topic, command: "Explain", marks: 4, level: "harder" as const }], [{ topic, command: "Analyse", marks: 8 }]] };
  const prompt = planPrompt(req);
  expect(prompt).toContain(`Question 1: (a) [4] Explain, topic "${topic}", harder than usual`);
  expect(prompt).toContain("two case studies");
  expect(prompt).not.toContain("Group related parts");
  const plan = samplePlan(req);
  expect(questionPrompt(req, plan, 0)).toContain("harder than usual");
  expect(questionPrompt(req, plan, 1)).not.toContain("harder than usual");
  expect(askedBefore([])).toBe("");
  expect(askedBefore(["Explain </asked_before> profit"])).not.toContain("Explain </asked_before>");
});

it("keeps full mocks to the exam and drops a stale outline once the paper changes", () => {
  expect(fixedOutline(ask(business, "mock", 80)).fixed).toEqual([[4, 8, 10, 18], [4, 8, 10, 18]]);
  const req = { ...ask(business, "class-test", 4), sources: 1, outline: [[{ topic: business.unit.topics[0], command: "Explain", marks: 4 }]] };
  const changed = requestForContent(req, { title: "", unitLabel: "", minutes: 20, totalMarks: 4, instructions: [], caseStudies: [], questions: [] });
  expect(changed).not.toHaveProperty("outline");
  expect(changed).not.toHaveProperty("sources");
});

it("explains what is wrong in words a teacher knows", () => {
  const choices = outlineChoices(ask(business, "class-test", 40));
  const topic = business.unit.topics[0];
  expect(outlineProblem([], choices, [topic])).toContain("at least one part");
  expect(outlineProblem([[{ topic, command: "Evaluate", marks: 4 }]], choices, [topic])).toBe("Question 1 can't be Evaluate for 4 marks.");
  expect(outlineProblem([[{ topic: "Other", command: "Explain", marks: 4 }]], choices, [topic])).toContain("one of your topics");
  expect(outlineProblem([[{ topic, command: "Explain", marks: 4 }]], choices, [topic], 2)).toContain("question of its own");
  expect(keepTopics([[{ topic: "Gone", command: "Explain", marks: 4 }]], [topic])[0][0].topic).toBe(topic);
  expect(levelFor([[{ topic, command: "Explain", marks: 4, level: "easier" }]], 1, 0, { topic, command: "Explain", marks: 6 })).toBeUndefined();
  expect(examPace(40, { examMarks: 80, examMinutes: 90 })).toBe(45);
});

it("points out mostly empty pages, but not covers or a normal last page", () => {
  const plain = { fit: false, starts: [] };
  expect(readFill(fillHeader([{ filled: 0.934 }, { filled: 1.2 }]))).toEqual([0.93, 1]);
  expect(readFill("<b>")).toEqual([]);
  expect(readFill(null)).toEqual([]);
  expect(pageNotes([0, 0.9, 0.3, 0.8, 0.5], plain).map((note) => note.page)).toEqual([3]);
  expect(pageNotes([0.9, 0.1], plain)[0].text).toContain("save a sheet");
  expect(pageNotes([0.9, 0.1], { fit: true, starts: [] })[0].text).not.toContain("Fit to fewer");
  expect(pageNotes([0.9, 0.3, 0.9], { fit: false, starts: [2] })[0].text).toContain("start on a new page");
  expect(pageNotes([0.1], plain)).toEqual([]);
});

describe("questions asked before", () => {
  const teacher = crypto.randomUUID();
  const other = crypto.randomUUID();
  const topic = business.unit.topics[0];
  const req = ask(business, "class-test", 4, [topic]);
  const content = (parts: object[]) => ({ title: "", unitLabel: "", minutes: 20, totalMarks: 4, instructions: [], caseStudies: [], questions: [{ number: 1, topic, commandWord: "Explain", parts, markScheme: [] }] });
  const part = (text: string, more = {}) => ({ label: "(a)", marks: 4, answerLines: 4, text, topic, commandWord: "Explain", ...more });

  it("sends only wording Setwise wrote, from this teacher and topic", async () => {
    await dbReady();
    for (const id of [teacher, other]) await db.insert(user).values({ id, name: "Teacher", email: id + "@example.invalid" });
    const row = { userId: teacher, status: "ready", kind: "class-test", title: "Test", request: req };
    await db.insert(paper).values([
      { ...row, content: content([part("Explain profit.")]) },
      { ...row, content: content([part("Explain what Sam in 11B did.", { originalText: "Explain revenue." })]) },
      { ...row, content: content([part("My own question about Sam", { originalText: `Explain ${topic}` })]) },
      { ...row, content: content([part("Explain another topic.", { topic: business.unit.topics[1] })]) },
      { ...row, demo: true, content: content([part("Explain demo.")]) },
      { ...row, status: "deleted", content: content([part("Explain deleted.")]) },
      { ...row, userId: other, content: content([part("Explain private.")]) },
      { ...row, request: { ...req, unit: "AS 2" }, content: content([part("Explain elsewhere.")]) },
    ] as (typeof paper.$inferInsert)[]);
    expect((await recentlyAsked({ id: crypto.randomUUID(), userId: teacher, request: req })).sort()).toEqual(["Explain profit.", "Explain revenue."]);
    expect(await recentlyAsked({ id: crypto.randomUUID(), userId: crypto.randomUUID(), request: req })).toEqual([]);
  }, 30000);
});
