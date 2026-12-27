import { asc, eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import { SAMPLE_PAPER } from "@/lib/sample-paper";
import { draftFor, markProblem, sourceDraftFor } from "@/lib/studio/editing";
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

const handWritten = () => ({
  kind: "add" as const, topic: "Motivation", source: -1,
  draft: { modelAnswer: "A pay rise.", parts: [{ label: "(a)", text: "State one financial incentive.", marks: 1, answerLines: 2, guidance: ["Pay rise [1]"], levels: [] }] },
});

it("renumbers typed questions through moves and removal, with one undo for every step", async () => {
  const originals = [];
  const steps: PaperEdit[] = [handWritten(), { kind: "move", number: 2, by: -1 }, { kind: "move", number: 1, by: 1 }, { kind: "remove", number: 1 }];
  for (const step of steps) {
    const previous = (await fresh()).content;
    const result = await revisePaper(teacher, submit(step));
    version = result.version;
    originals.push({ previous, id: result.previous });
    const updated = (await fresh()).content!;
    expect(updated.questions.map(q => q.number)).toEqual(step.kind === "remove" ? [1] : [1,2]);
    const own = updated.questions[step.kind === "remove" || (step.kind === "move" && step.by < 0) ? 0 : 1];
    expect(own.parts[0].text).toBe(handWritten().draft.parts[0].text);
    expect(own.parts[0].originalText).not.toContain("financial incentive");
    expect(own.markScheme[0].guidance).toEqual(["Pay rise [1]"]);
    expect(own.modelAnswer).toBe("A pay rise.");
    expect(markingPack(updated).total).toBe(step.kind === "remove" ? 1 : content.totalMarks + 1);
  }
  expect((await fresh()).content!.caseStudies).toHaveLength(0);
  for (const saved of originals.reverse()) {
    const result = await revisePaper(teacher, submit({ kind: "restore", previous: saved.id }));
    version = result.version;
    expect((await fresh()).content).toEqual(saved.previous);
  }
  expect(await history()).toHaveLength(9);
  expect(await db.select().from(creditEvent).where(eq(creditEvent.paperId, id))).toHaveLength(0);
});

it("keeps the final question and validates movement, topic, source and typed part labels", async () => {
  const invalid: PaperEdit[] = [
    { kind: "move", number: 1, by: -1 }, { kind: "move", number: 1, by: 1 },
    { kind: "remove", number: 1 }, { kind: "remove", number: 99 },
    { ...handWritten(), source: 15 }, { ...handWritten(), topic: "Outside this unit" },
  ];
  const bad = handWritten();
  bad.draft.parts[0].label = "Q2";
  invalid.push(bad);
  for (const edit of invalid) await expect(revisePaper(teacher, submit(edit))).rejects.toThrow();
  expect((await fresh()).content).toEqual(content);
  expect(await history()).toHaveLength(0);
});

it("reads saved questions from the owner's bank, checks the unit and keeps sources and answers", async () => {
  const { bankList, saveQuestions } = await import("@/lib/studio/bank");
  const saved = structuredClone(source);
  saved.content.questions[0].parts[0].text = "Explain a reason for setting an objective.";
  saved.content.caseStudies[0].title = "Another business";
  saved.content.questions[0].modelAnswer = "A different example.";
  const [row] = await db.insert(paper).values(saved).returning();
  await saveQuestions(teacher, row.id, [1], "June");
  const [item] = await bankList(teacher, saved.request);
  expect(await bankList(teacher, { ...saved.request, unit: "AS 2" })).toEqual([]);
  const [foreign] = await db.insert(paper).values({ ...saved, userId: other }).returning();
  await saveQuestions(other, foreign.id, [1], "");
  await expect(revisePaper(teacher, submit({ kind: "bank", saved: (await bankList(other))[0].id }))).rejects.toThrow(/own bank/);
  const result = await revisePaper(teacher, submit({ kind: "bank", saved: item.id }));
  const updated = (await fresh()).content!;
  expect(updated.questions[1]).toMatchObject({ number: 2, modelAnswer: "A different example.", caseStudyIndex: 1, markScheme: saved.content.questions[0].markScheme });
  expect(updated.caseStudies[1].title).toBe("Another business");
  expect(markingPack(updated).total).toBe(content.totalMarks * 2);
  await expect(revisePaper(teacher, submit({ kind: "bank", saved: item.id }, result.version))).rejects.toThrow(/already/);
  await revisePaper(teacher, submit({ kind: "restore", previous: result.previous }, result.version));
  expect((await fresh()).content).toEqual(content);
});

it("keeps an inferred second source after its title is removed from the wording", async () => {
  const before = structuredClone(content);
  before.caseStudies.push({ title: "The second bakery", body: ["New location"] });
  const q = before.questions[0];
  delete q.caseStudyIndex;
  q.stem = "";
  for (const part of q.parts) part.text = "Explain an effect on The second bakery.";
  const [row] = await db.update(paper).set({ content: before }).where(eq(paper.id, id)).returning();
  const draft = draftFor(q);
  for (const part of draft.parts) part.text = "Explain an effect on the firm.";
  await revisePaper(teacher, submit({ kind: "edit", number: 1, draft }, editorVersion(row)));
  expect((await fresh()).content?.questions[0].caseStudyIndex).toBe(1);
});

it("saves the title, instructions, a source and its graph, and undoes them", async () => {
  await revisePaper(teacher, submit({ kind: "front", title: "Spring test", instructions: ["Answer everything."] }));
  let row = await fresh();
  expect(row.title).toBe("Spring test");
  expect(row.content).toMatchObject({ title: "Spring test", instructions: ["Answer everything."] });
  await expect(revisePaper(teacher, submit({ kind: "front", title: " ", instructions: [] }, editorVersion(row)))).rejects.toThrow();

  const { title, body } = sourceDraftFor(content.caseStudies[0]);
  const graph = { title: "Sales", x: { label: "Year", min: 0, max: 4, step: 1 }, y: { label: "Sales", min: 0, max: 10, step: 2 }, series: [{ name: "", join: "line" as const, points: [{ x: 0, y: 2 }, { x: 4, y: 8 }] }] };
  const draft = draftFor(content.questions[0]);
  draft.modelAnswer = "Sales rose to 8.";
  const edit = { kind: "source" as const, index: 0, source: { title, body: ["A new opening.", ...body], figures: { graphs: [graph] } }, questions: [{ number: 1, draft }] };
  const result = await revisePaper(teacher, submit(edit, editorVersion(row)));
  row = await fresh();
  expect(row.content!.caseStudies[0]).toMatchObject({ body: ["A new opening.", ...body], figures: { graphs: [graph] } });
  expect(row.content!.questions[0].modelAnswer).toBe("Sales rose to 8.");

  const broken = structuredClone(edit);
  broken.source.figures.graphs[0].y.max = 0;
  await expect(revisePaper(teacher, submit(broken, result.version))).rejects.toThrow();
  await expect(revisePaper(teacher, submit({ ...edit, index: 9 }, result.version))).rejects.toThrow();
  const back = await revisePaper(teacher, submit({ kind: "restore", previous: result.previous }, result.version));
  expect((await fresh()).content!.caseStudies).toEqual(content.caseStudies);
  expect(back.version).toBeTruthy();
});
