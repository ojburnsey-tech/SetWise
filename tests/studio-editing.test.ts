import { asc, eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import { SAMPLE_PAPER } from "@/lib/sample-paper";
import { draftFor, markProblem } from "@/lib/studio/editing";
import { markingPack } from "@/lib/studio/marking";
import type { PaperEdit } from "@/lib/studio/revise";

vi.mock("server-only", () => ({}));
const { db, dbReady } = await import("@/lib/db");
const { user } = await import("@/lib/db/auth-schema");
const { creditEvent, paper, paperVersion } = await import("@/lib/db/app-schema");
const { editorVersion, revisePaper } = await import("@/lib/studio/revise");

const teacher = crypto.randomUUID();
const other = crypto.randomUUID();
const content = structuredClone(SAMPLE_PAPER);
content.questions[0].markScheme[0].calculation = { formula: "percentage", cells: [], decimals: 1, unit: "%", answer: 22.9 };
const source = {
  userId: teacher, status: "ready", title: "A practice paper", kind: "class-test", content,
  request: { subject: "ccea-business", board: "CCEA", level: "AS", unit: "AS 1", topics: ["Motivation"], marks: content.totalMarks,
    minutes: content.minutes, kind: "class-test" as const, includeModelAnswers: true },
};
let id: string;
let version: string;
const submit = (edit: PaperEdit, expected = version) => ({ id, version: expected, token: crypto.randomUUID(), edit });
const fresh = async () => (await db.select().from(paper).where(eq(paper.id, id)))[0];
const history = () => db.select().from(paperVersion).where(eq(paperVersion.paperId, id)).orderBy(asc(paperVersion.createdAt));
const change = () => {
  const draft = draftFor(content.questions[0]);
  draft.parts[0].guidance = ["Show the calculation [2]", "Allow correct rounding [2]"];
  draft.parts[1].levels[0].descriptor = "Support the judgement with two pieces of evidence.";
  draft.modelAnswer = "An example for Gráinne.";
  return submit({ kind: "edit", number: 1, draft });
};
beforeAll(async () => {
  await dbReady();
  for (const id of [teacher, other]) await db.insert(user).values({ id, name: "Teacher", email: id + "@example.invalid" });
}, 30000);
beforeEach(async () => {
  const [row] = await db.insert(paper).values(source).returning();
  id = row.id;
  version = editorVersion(row);
});

it("saves points, descriptors and model answers once, drops the calculation check and keeps the original for undo", async () => {
  const input = change();
  const [result, replay] = await Promise.all([revisePaper(teacher, input), revisePaper(teacher, input)]);
  expect(result).toEqual(replay);
  const updated = await fresh();
  expect(editorVersion(updated)).toBe(result.version);
  expect(draftFor(updated.content!.questions[0])).toEqual(input.edit.kind === "edit" && input.edit.draft);
  expect(updated.content!.questions[0].markScheme[0]).not.toHaveProperty("calculation");
  const versions = await history();
  expect(versions).toHaveLength(2);
  expect(versions[0]).toMatchObject({ id: result.previous, content });
  expect(versions[1].content).toEqual(updated.content);
  await revisePaper(teacher, submit({ kind: "restore", previous: result.previous }, result.version));
  expect((await fresh()).content).toEqual(content);
  expect(await history()).toHaveLength(3);
  expect(await db.select().from(creditEvent).where(eq(creditEvent.paperId, id))).toHaveLength(0);
  await expect(revisePaper(teacher, change())).rejects.toThrow(/changed/);
});

it("locks the owner's ready version and refuses concurrent stale drafts and unrelated history", async () => {
  await expect(revisePaper(other, change())).rejects.toThrow();
  const [second] = await db.insert(paper).values(source).returning();
  const [foreign] = await db.insert(paperVersion).values({ paperId: second.id, label: "Another paper", content }).returning();
  await expect(revisePaper(teacher, submit({ kind: "restore", previous: foreign.id }))).rejects.toThrow();
  const results = await Promise.allSettled([revisePaper(teacher, change()), revisePaper(teacher, change())]);
  expect(results.filter(r => r.status === "fulfilled")).toHaveLength(1);
  expect(await history()).toHaveLength(2);
  await db.update(paper).set({ status: "generating" }).where(eq(paper.id, id));
  await expect(revisePaper(teacher, { ...change(), version: editorVersion(await fresh()) })).rejects.toThrow();
});

it("matches part, scheme, request and grid marks even while point allocations need attention", async () => {
  const draft = draftFor(content.questions[0]);
  expect(draft.parts.map(markProblem).every(problem => !problem)).toBe(true);
  draft.parts[0].marks = 5;
  draft.parts[0].answerLines = 0;
  draft.parts[1].levels[0].marks = "7–9";
  expect(markProblem(draft.parts[0])).toMatch(/add up to 4.*worth 5/);
  expect(markProblem(draft.parts[1])).toMatch(/up to 9.*worth 8/);
  await revisePaper(teacher, submit({ kind: "edit", number: 1, draft }));
  const row = await fresh();
  const saved = row.content!;
  expect(saved.totalMarks).toBe(content.totalMarks + 1);
  expect(row.request.marks).toBe(saved.totalMarks);
  expect(saved.questions[0].parts[0].answerLines).toBe(0);
  expect(saved.questions[0].markScheme[0].marks).toBe(5);
  expect(markingPack(saved)).toMatchObject({ total: saved.totalMarks });
  expect(markingPack(saved).columns[0].marks).toBe(5);
});

it("rejects invalid labels, marks, answer space and empty wording before changing anything", async () => {
  for (const patch of [{ marks: 0 }, { marks: 1.5 }, { marks: 160 }, { label: "(d)" }, { answerLines: -1 }, { answerLines: 61 }, { text: " " }]) {
    const draft = draftFor(content.questions[0]);
    Object.assign(draft.parts[0], patch);
    await expect(revisePaper(teacher, submit({ kind: "edit", number: 1, draft }))).rejects.toThrow();
  }
  expect(await history()).toHaveLength(0);
});
