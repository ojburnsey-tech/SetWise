import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import { partTotal, type PaperRequest } from "@/lib/papers/types";
import { SAMPLE_PAPER } from "@/lib/sample-paper";

const writer = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@anthropic-ai/sdk", () => ({ default: class { messages = { create: writer.create }; } }));

const { db, dbReady } = await import("@/lib/db");
const { user } = await import("@/lib/db/auth-schema");
const { paper, paperVersion, creditEvent, subscription } = await import("@/lib/db/app-schema");
const { saveQuestions, bankList } = await import("@/lib/studio/bank");
const { digest } = await import("@/lib/studio/papers");
const { swapSaved, changeQuestion, requestForContent } = await import("@/lib/studio/change");
const teacher = crypto.randomUUID();
const other = crypto.randomUUID();
const req: PaperRequest = { board: "CCEA", unit: "AS 1", level: "AS", subject: "ccea-business", topics: ["Motivation"], minutes: 45, marks: 12, kind: "class-test", includeModelAnswers: true };
const content = structuredClone(SAMPLE_PAPER);
content.totalMarks = 12;
content.questions = content.questions[0].parts.slice(0,2).map((part, i) => ({
  number: i+1, topic: "Motivation", caseStudyIndex: 0, commandWord: "Explain", parts: [{ ...part, label: "(a)", topic: "Motivation" }],
  markScheme: [{ ...SAMPLE_PAPER.questions[0].markScheme[i], label: "(a)" }], modelAnswer: "Answer " + i,
}));
const source = { userId: teacher, status: "ready", kind: req.kind, title: "Test", request: req, content, demo: true };
let saved: string;
let id: string;
let version: string;

beforeAll(async () => {
  await dbReady();
  for (const uid of [teacher, other]) await db.insert(user).values({ id: uid, name: "Teacher", email: uid + "@example.invalid" });
  await db.insert(subscription).values({ referenceId: teacher, referenceType: "user", plan: "pro", status: "active" });
  const from = structuredClone(source);
  const q = from.content.questions[0];
  q.parts[0].text = "Explain how delegation could affect motivation at the bakery.";
  q.parts[0].marks = 6;
  q.markScheme[0].marks = 6;
  q.modelAnswer = "New answer";
  const [origin] = await db.insert(paper).values(from).returning();
  await saveQuestions(teacher, origin.id, [1], "swap");
  saved = (await bankList(teacher))[0].id;
}, 30000);

beforeEach(async () => {
  writer.create.mockReset();
  process.env.ANTHROPIC_API_KEY = "dummy";
  const [row] = await db.insert(paper).values(source).returning();
  id = row.id;
  version = digest(row.content);
});

const fresh = async () => (await db.select().from(paper).where(eq(paper.id, id)))[0];
const entries = async () => db.select().from(creditEvent).where(eq(creditEvent.paperId,id));
const choice = () => ({ id, number: 1, version, token: crypto.randomUUID(), topic: "Quality management", marks: 8 });

it("swaps exactly one question and recalculates request and history totals", async () => {
  const data = { ...choice(), saved };
  await expect(swapSaved(other, data)).rejects.toThrow();
  await Promise.all([0,1].map(() => swapSaved(teacher, data)));
  const updated = await fresh();
  expect(updated.request.marks).toBe(14);
  expect(updated.content?.totalMarks).toBe(14);
  expect(updated.content?.questions[0].modelAnswer).toBe("New answer");
  expect(updated.content?.questions[1]).toEqual(content.questions[1]);
  expect(await db.select().from(paperVersion).where(eq(paperVersion.paperId, id))).toHaveLength(1);
  expect(await entries()).toEqual([]);
  await expect(swapSaved(teacher, { ...choice(), saved })).rejects.toThrow();
  expect(requestForContent(updated.request, content)).toMatchObject({ marks: 12, topics: ["Motivation"] });
});

it("protects permissions, stale forms and unsupported tariffs before spending", async () => {
  await expect(changeQuestion(other, null, choice())).rejects.toThrow();
  for (const bad of [{ topic: "Outside unit" }, { marks: 101 }, { version: "obsolete" }, { number: 9 }]) {
    await expect(changeQuestion(teacher, null, { ...choice(), ...bad })).rejects.toThrow();
  }
  expect(await entries()).toEqual([]);
});

it("makes one checked replacement under simultaneous retries and preserves the other question", async () => {
  const data = choice();
  const attempts = await Promise.allSettled([0,1].map(() => changeQuestion(teacher, null, data)));
  expect(attempts.some(r => r.status === "fulfilled")).toBe(true);
  const updated = await fresh();
  expect(updated.request).toMatchObject({ marks: 16, topics: [data.topic, "Motivation"] });
  expect(updated.content?.totalMarks).toBe(16);
  expect(updated.content?.questions[1]).toEqual(content.questions[1]);
  expect(updated.content?.questions[0].parts[0]).toMatchObject({ marks: 8, commandWord: "Analyse", topic: data.topic });
  expect(updated.content?.questions[0].markScheme[0].levels).toHaveLength(3);
  expect((await entries()).map(e => [e.amount,e.pending])).toEqual([[1,false]]);
});

it("returns the debit on two malformed writer results without changing the paper", async () => {
  process.env.ANTHROPIC_API_KEY = "stub";
  await db.update(paper).set({ templateId: "chambers" }).where(eq(paper.id, id));
  const { layoutBrief } = await import("@/lib/designs/writer");
  writer.create.mockResolvedValue({ stop_reason: "end_turn", usage: { input_tokens: 5, output_tokens: 5 }, content: [{ type: "text", text: JSON.stringify({ stem: null, parts: [], markScheme: [], modelAnswer: null }) }] });
  await expect(changeQuestion(teacher, null, choice())).rejects.toThrow();
  expect(writer.create).toHaveBeenCalledTimes(2);
  const brief = layoutBrief("chambers", "question");
  expect(brief).toContain("<layout>");
  for (const [body] of writer.create.mock.calls) expect(body.messages[0].content).toContain(brief);
  expect((await entries()).map(e => e.amount).sort()).toEqual([-1,1]);
  expect((await fresh()).content).toEqual(content);
});

it.each(["easier", "harder"] as const)("uses the existing %s remake with unchanged tariff and one charge", async way => {
  const { changeDifficulty } = await import("@/lib/studio/change");
  const data = { ...choice(), way };
  await changeDifficulty(teacher, null, data);
  const updated = await fresh();
  expect(updated.content?.totalMarks).toBe(12);
  expect(updated.content?.questions[0].parts[0].text).not.toBe(content.questions[0].parts[0].text);
  expect(updated.content?.questions[1]).toEqual(content.questions[1]);
  expect((await entries()).map(e => [e.amount, e.pending])).toEqual([[1,false]]);
  await expect(changeDifficulty(teacher, null, data)).rejects.toThrow();
});

it("refunds a difficulty change if the selected question changes between paying and starting", async () => {
  const { changeDifficulty } = await import("@/lib/studio/change");
  const generator = await import("@/lib/ai/generate");
  const run = generator.remakeQuestion;
  const edited = structuredClone(content);
  edited.questions[0].parts[0].text = "Explain why retention matters when a bakery expands.";
  const between = vi.spyOn(generator, "remakeQuestion").mockImplementationOnce(async (...args) => {
    await db.update(paper).set({ content: edited }).where(eq(paper.id, id));
    return run(...args);
  });
  try {
    await expect(changeDifficulty(teacher, null, { ...choice(), way: "harder" })).rejects.toThrow("credit has been returned");
    expect(between).toHaveBeenCalledTimes(1);
    expect((await entries()).map(e => e.amount).sort()).toEqual([-1, 1]);
    expect((await fresh()).content).toEqual(edited);
  } finally {
    between.mockRestore();
  }
});

it("returns one debit and keeps an edit if it arrives while a replacement is being written", async () => {
  process.env.ANTHROPIC_API_KEY = "stub";
  const changed = structuredClone(content);
  changed.questions[0].parts[0].text = "A later change";
  writer.create.mockImplementation(async () => {
    await db.update(paper).set({ content: changed }).where(eq(paper.id, id));
    const value = { stem: null, parts: [{ label: "(a)", marks: 4, answerLines: 8, text: "Explain the benefit of quality management at Ballyrowan Bakehouse Ltd." }],
      markScheme: [{ label: "(a)", marks: 4, calculation: null, guidance: ["Improvement in consistency [2]", "Fewer rejected trays [2]"], levels: null }], modelAnswer: "(a) Consistent output encourages shops to keep buying." };
    return { stop_reason: "end_turn", usage: { input_tokens: 5, output_tokens: 5 }, content: [{ type: "text", text: JSON.stringify(value) }] };
  });
  await expect(changeQuestion(teacher, null, { ...choice(), marks: 4 })).rejects.toThrow();
  expect(writer.create).toHaveBeenCalledTimes(1);
  expect((await entries()).map(e => e.amount).sort()).toEqual([-1,1]);
  expect((await fresh()).content).toEqual(changed);
});

it("ties a stakeholder example to two differing interests in the supplied case", async () => {
  const update = structuredClone(source);
  update.request = { ...req, unit: "A2 1", level: "A2", topics: ["Business objectives"] };
  update.content.caseStudies[0].body = ["The owner wants to win a contract.", "Staff say that nobody consulted them about the changes."];
  for (const q of update.content.questions) {
    q.topic = "Business objectives";
    q.parts[0].topic = q.topic;
  }
  const [created] = await db.insert(paper).values(update).returning();
  await changeQuestion(teacher, null, { ...choice(), id: created.id, version: digest(created.content), marks: 9, topic: "Stakeholder objectives" });
  const [row] = await db.select().from(paper).where(eq(paper.id, created.id));
  const answer = row.content!.questions[0].modelAnswer!;
  expect(answer).toMatch(/staff/i);
  expect(answer).toMatch(/owner/i);
  expect(answer).toMatch(/consult/i);
  expect(answer).not.toMatch(/improving stakeholder objectives/i);
});

it("can replace a standalone question using the unit’s own choices", async () => {
  const { CATALOGUE } = await import("@/lib/curriculum/catalogue");
  const { samplePlan, sampleQuestion } = await import("@/lib/ai/checked-samples");
  const { assemble } = await import("@/lib/ai/assembly");
  const { possibleChanges } = await import("@/lib/studio/change");
  const subject = CATALOGUE.find(s => s.units[0].sources[0] === 0)!;
  const unit = subject.units[0];
  const request = { ...req, subject: subject.id, level: unit.level, unit: unit.code, topics: Object.keys(unit.topics), marks: 24 };
  const plan = samplePlan(request);
  const content = assemble(request, plan, plan.outline.map((_,i) => sampleQuestion(request, plan, i, [])));
  const [created] = await db.insert(paper).values({ ...source, request, content }).returning();
  const { tariffs, topics } = possibleChanges(request);
  const { marks, command } = tariffs[0];
  await changeQuestion(teacher, null, { ...choice(), id: created.id, version: digest(created.content), marks, topic: topics[1] });
  const [row] = await db.select().from(paper).where(eq(paper.id, created.id));
  expect(row.content?.questions[0]).toMatchObject({ commandWord: command, topic: topics[1], caseStudyIndex: -1 });
  expect(row.request.marks).toBe(24 - partTotal(content.questions[0]) + marks);
  expect(row.content?.questions[1]).toEqual(content.questions[1]);
});
