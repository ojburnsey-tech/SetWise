import { beforeAll, expect, it, vi } from "vitest";
import type { PaperRequest } from "@/lib/papers/types";
import { choicesFrom, paperChoices, type Options } from "@/lib/studio/paper-choices";

vi.mock("server-only", () => ({}));
const { db, dbReady } = await import("@/lib/db");
const { user } = await import("@/lib/db/auth-schema");
const { paper, schoolClass } = await import("@/lib/db/app-schema");
const { recentChoices } = await import("@/lib/studio/recent-choices");
const teacher = crypto.randomUUID();
const other = crypto.randomUUID();
const school = { board: "CCEA", subject: "ccea-business", level: "A2" };
const course = "ccea-business:A2";
const unit = { code: "A2 1", level: "A2" as const, name: "Decisions", topics: ["Growth", "Profit", "Objectives"], mock: true, examMarks: 80, examMinutes: 90 };
const request: PaperRequest = {
  ...school, unit: unit.code, topics: ["Profit"], kind: "quiz", marks: 12, minutes: 15, focus: "harder", includeModelAnswers: false,
};
const classes = ["A", "B"].map(name => ({ id: crypto.randomUUID(), name, subjectLevel: course, topics: ["Growth"] }));
const options: Options = {
  subjects: [{ id: school.subject, board: "CCEA", name: "Business Studies", units: [unit, { ...unit, code: "A2 2", topics: ["Export"], mock: false }], settings: [] }],
  classes, templates: [{ id: "minimal", name: "Minimal" }, { id: "tally", name: "Tally" }],
  defaultSubjectLevel: course, defaultTemplate: "minimal", welcome: false, recent: {},
};

beforeAll(async () => {
  await dbReady();
  for (const id of [teacher, other]) await db.insert(user).values({ id, name: "Teacher", email: id + "@example.invalid" });
  for (const { id, name } of classes) await db.insert(schoolClass).values({ id, userId: teacher, name, ...school });
}, 30000);

it("uses only the most recent completed original for each of my classes and each unassigned subject", async () => {
  const [a,b] = classes.map(c => c.id);
  const first = { userId: teacher, status: "ready", kind: "quiz", title: "Practice", templateId: "tally", request };
  await db.insert(paper).values([
    { ...first, classId: a, request: { ...request, minutes: 9 }, createdAt: new Date(0) },
    { ...first, classId: a },
    { ...first, classId: b, request: { ...request, minutes: 25 } },
    { ...first, classId: a, status: "failed", request: { ...request, minutes: 38 } },
    { ...first, classId: b, variant: "B", request: { ...request, minutes: 39 } },
    { ...first, userId: other, title: "Private" },
    { ...first, request: { ...request, minutes: 18 } },
    { ...first, request: { ...request, subject: "maths", minutes: 20 } },
  ]);
  const recent = await recentChoices(teacher);
  expect(Object.keys(recent)).toHaveLength(4);
  expect(paperChoices({ ...options, recent, initialClass: a })).toMatchObject({
    classId: a, minutes: 15, marks: 12, kind: "quiz", topics: ["Profit"], template: "tally", title: "Practice", focus: "harder", includeModelAnswers: false,
  });
  expect(paperChoices({ ...options, recent }, { classId: b, subjectLevel: course }).minutes).toBe(25);
  expect(paperChoices({ ...options, recent }).minutes).toBe(18);
  expect(recent["maths:A2"].minutes).toBe(20);
  expect(JSON.stringify(recent)).not.toContain("Private");
  expect((await recentChoices(other))[course].title).toBe("Private");
});

it("respects a coverage gap and ignores a missing template, removed topics and an unavailable full mock", () => {
  const initialClass = classes[0].id;
  const recent = { [initialClass]: choicesFrom({ request: { ...request, kind: "mock", topics: ["Old"] }, templateId: "gone", classId: initialClass, title: "Previous" }) };
  const p = { ...options, initialClass, recent };
  expect(paperChoices(p)).toMatchObject({ topics: ["Growth","Profit"], template: "minimal" });
  expect(paperChoices({ ...p, suggestedTopics: ["Export"], suggestedUnit: "A2 2" })).toMatchObject({
    unit: "A2 2", topics: ["Export"], kind: "class-test", title: "", focus: "", marks: 40,
  });
  expect(paperChoices({ ...options, welcome: true })).toMatchObject({ marks: 10, minutes: 10, kind: "quiz" });
  expect(paperChoices({ ...p, initialClass: "gone" })).toMatchObject({ classId: "none", title: "", focus: "" });
});

it("leaves an automatic title free to follow new topics", () => {
  expect(choicesFrom({ request, title: "Profit quick quiz", classId: null, templateId: null }).title).toBe("");
});

it("pairs the selected design with subject and task suggestions and keeps a personal design", async () => {
  const { templateChoices, templateDetails } = await import("@/lib/studio/template-choices");
  const { BUILT_IN } = await import("@/lib/templates");
  const list = [...BUILT_IN, { id: "custom", name: "School" }];
  const maths = templateChoices(list, "Mathematics", "mock", "custom");
  expect(maths.map(t => t.id)).toEqual(["custom", "datum", "chambers", "dial"]);
  expect(templateChoices(list, "Spanish", "quiz", "minimal").map(t => t.id)).toEqual(["minimal", "phrasebook", "raffle", "crossword"]);
  expect(templateChoices(list, "Computing", "booklet", "fanfold").map(t => t.id)).toEqual(["fanfold","route","mosaic","sprig"]);
  for (const t of BUILT_IN) expect(templateDetails(t.id)?.suits).toBeTruthy();
});

it("prepares a fresh form from a readable paper without creating a paper or spending a credit", async () => {
  const { SAMPLE_PAPER } = await import("@/lib/sample-paper");
  const { repeatChoices } = await import("@/lib/studio/recent-choices");
  const { creditEvent } = await import("@/lib/db/app-schema");
  const [original] = await db.insert(paper).values({
    userId: teacher, classId: classes[0].id, request: { ...request, className: "Private class" },
    kind: request.kind, status: "ready", templateId: "tally", title: "Friday", content: SAMPLE_PAPER,
  }).returning({ id: paper.id });
  const before = await db.select({ id: paper.id }).from(paper);
  const repeat = await repeatChoices(original.id, teacher);
  const next = paperChoices({ ...options, repeat, initialClass: classes[1].id });
  expect(next).toMatchObject({ classId: classes[0].id, focus: "harder", title: "Friday", template: "tally", minutes: 15, marks: 12 });
  expect(repeat).not.toHaveProperty("content");
  expect(repeat).not.toHaveProperty("className");
  expect(paperChoices({ ...options, repeat, classes: [] })).toMatchObject({ classId: "none", subjectLevel: course });
  expect(paperChoices({ ...options, repeat }, { classId: classes[1].id, subjectLevel: course }).focus).toBe("");
  await expect(repeatChoices(original.id, other)).rejects.toThrow();
  expect(await db.select({ id: paper.id }).from(paper)).toEqual(before);
  expect(await db.select().from(creditEvent)).toEqual([]);
});

it("brings an old oversized quiz back at the most a quiz can have", () => {
  const repeat = choicesFrom({ classId: null, title: "Big quiz", templateId: null, request: { ...request, marks: 90 } });
  expect(paperChoices({ ...options, repeat })).toMatchObject({ kind: "quiz", marks: 40 });
  expect(paperChoices({ ...options, repeat: { ...repeat, kind: "class-test" } })).toMatchObject({ marks: 90 });
});
