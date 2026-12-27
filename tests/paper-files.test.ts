import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import type { PaperContent } from "@/lib/papers/types";

const f = vi.hoisted(() => {
  process.env.PGLITE_DIR = "memory://";
  delete process.env.DATABASE_URL;
  process.env.ANTHROPIC_API_KEY = "dummy";
  return { id: "" };
});
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/server", async (original) => ({ ...await original<typeof import("next/server")>(), after: () => {} }));
vi.mock("next/navigation", () => ({ redirect: (url: string) => { throw new Error(url); }, notFound: () => { throw new Error("Not found"); } }));
vi.mock("@/lib/auth", () => ({ auth: { api: {} } }));
vi.mock("@/lib/session", () => ({ requireTeacher: async () => ({ user: { id: f.id } }) }));
vi.mock("@/lib/ai/demo", async (original) => ({ ...await original<typeof import("@/lib/ai/demo")>(), sleep: async () => {} }));

const { db, dbReady } = await import("@/lib/db");
const { user } = await import("@/lib/db/auth-schema");
const { creditEvent, paper, paperVersion, printedCopy } = await import("@/lib/db/app-schema");
const { binPaper, deleteNow, duplicatePaper, restorePaper, retitlePaper } = await import("@/app/actions/paper-file");
const { makeVersionB } = await import("@/app/actions/papers");
const { runGeneration } = await import("@/lib/ai/generate");
const { emptyBin, daysLeft } = await import("@/lib/papers/bin");
const { nextVariant, readCode, spokenCode, CODE_LETTERS } = await import("@/lib/papers/code");
const { codeOf, findPrinted, keepPrinted } = await import("@/lib/papers/printed");
const { classesWithPapers, getPaperFor, homePapers, libraryPapers } = await import("@/lib/queries");
const { SAMPLE_PAPER } = await import("@/lib/sample-paper");

const request = { board: "CCEA", subject: "ccea-business", level: "AS", unit: "AS 1", topics: ["Motivation"], kind: "class-test" as const, minutes: 20, marks: 20, includeModelAnswers: true };

async function add(values: Partial<typeof paper.$inferInsert> = {}) {
  const [row] = await db.insert(paper).values({ userId: f.id, title: "Practice", kind: "class-test", status: "ready", content: SAMPLE_PAPER, request, ...values }).returning();
  return row;
}
const current = async (id: string) => (await db.select().from(paper).where(eq(paper.id, id)))[0];
const ready = (row: typeof paper.$inferSelect) => ({ ...row, content: row.content! });

async function teacher() {
  const id = crypto.randomUUID();
  await db.insert(user).values({ id, name: "Teacher", email: `${id}@example.invalid` });
  return id;
}

beforeAll(dbReady, 20000);
beforeEach(async () => { f.id = await teacher(); });

it("keeps a deleted paper out of sight, brings it back whole, and removes it after 30 days", async () => {
  const row = await add();
  expect(await binPaper(row.id)).toEqual({ ok: true });
  expect((await libraryPapers(f.id, null, {})).papers).toEqual([]);
  expect(await homePapers(f.id, [], 12)).toEqual([]);
  await expect(getPaperFor(row.id, f.id)).rejects.toThrow("Not found");
  expect(await binPaper(row.id)).toHaveProperty("error");
  expect(await restorePaper(row.id)).toMatchObject({ ok: true });
  expect(await current(row.id)).toEqual(row);
  await binPaper(row.id);
  const [at] = [(await current(row.id)).deletedAt!];
  expect(daysLeft(at, at)).toBe(30);
  await emptyBin(new Date(at.getTime() + 29.9 * 86_400_000));
  expect(await current(row.id)).toBeTruthy();
  await emptyBin(new Date(at.getTime() + 30.1 * 86_400_000));
  expect(await current(row.id)).toBeUndefined();
});

it("never lets another teacher delete, restore, copy or rename a paper", async () => {
  const row = await add();
  const mine = f.id;
  f.id = await teacher();
  for (const act of [() => binPaper(row.id), () => restorePaper(row.id), () => deleteNow(row.id), () => duplicatePaper(row.id, crypto.randomUUID()), () => retitlePaper(row.id, "Mine")]) {
    expect(await act()).toHaveProperty("error");
  }
  expect(await current(row.id)).toEqual(row);
  f.id = mine;
  await binPaper(row.id);
  f.id = await teacher();
  expect(await restorePaper(row.id)).toHaveProperty("error");
  expect(await deleteNow(row.id)).toHaveProperty("error");
});

it("won't delete a paper for good unless it was deleted first, or while it is being written", async () => {
  const row = await add();
  expect(await deleteNow(row.id)).toHaveProperty("error");
  const writing = await add({ status: "generating", content: null });
  expect(await binPaper(writing.id)).toHaveProperty("error");
  const failed = await add({ status: "failed", content: null });
  expect(await binPaper(failed.id)).toEqual({ ok: true });
  expect(await current(failed.id)).toBeUndefined();
});

it("duplicates for free, once per press, with its own history and name", async () => {
  const row = await add({ variant: "B", title: "Finance" });
  const token = crypto.randomUUID();
  const [one, two] = [await duplicatePaper(row.id, token), await duplicatePaper(row.id, token)];
  expect(one).toEqual(two);
  const copy = await current((one as { id: string }).id);
  expect(copy).toMatchObject({ title: "Finance, Version B copy", variant: "A", parentId: null, familyId: null, sharedWithDepartment: false });
  expect(copy.content).toEqual({ ...SAMPLE_PAPER, title: copy.title });
  expect(await db.select().from(paperVersion).where(eq(paperVersion.paperId, copy.id))).toHaveLength(1);
  const again = await current((await duplicatePaper(copy.id, crypto.randomUUID()) as { id: string }).id);
  expect(again.title).toBe("Finance, Version B copy 2");
});

it("gives the same pages the same code, new pages a new one, and still finds the old pair", async () => {
  const row = ready(await add());
  const first = await keepPrinted(row);
  expect(await Promise.all([keepPrinted(row), keepPrinted(ready(await current(row.id)))])).toEqual([first, first]);
  const checked = { ...row, content: { ...row.content, questions: row.content.questions.map((q, i) => ({ ...q, id: `x${i}`, check: { state: "passed" as const } })) } };
  expect(await codeOf(checked)).toBe(first);
  const changed: PaperContent = structuredClone(row.content);
  changed.questions[0].markScheme[0].guidance[0] = "A different answer";
  const second = await keepPrinted({ ...row, content: changed });
  expect(second).not.toBe(first);
  expect((await findPrinted(first))?.content.questions[0].markScheme).toEqual(row.content.questions[0].markScheme);
  expect((await findPrinted(second))?.content.questions[0].markScheme[0].guidance[0]).toBe("A different answer");
  expect(await keepPrinted({ ...row, title: "Renamed" })).not.toBe(first);
  await db.delete(paper).where(eq(paper.id, row.id));
  expect(await db.select().from(printedCopy).where(eq(printedCopy.paperId, row.id))).toEqual([]);
});

it("makes one code when two people print at once", async () => {
  const row = ready(await add());
  const codes = await Promise.all(Array.from({ length: 6 }, () => keepPrinted(row)));
  expect(new Set(codes).size).toBe(1);
});

it("reads codes however they are typed", () => {
  expect(["k7m-4qx", " K7M 4QX ", "code K7M4QX"].map(readCode)).toEqual(Array(3).fill("K7M4QX"));
  expect(["K7M4Q", "K7M4QXA", "K7M4Q0", "motive", "", "finance"].map(readCode)).toEqual(Array(6).fill(null));
  expect(spokenCode("K7M4QX")).toBe("K7M-4QX");
  expect(CODE_LETTERS).not.toMatch(/[01OILSZ]/);
});

it("keeps going after Version Z", () => {
  const used: string[] = [];
  for (let i = 0; i < 60; i++) used.push(nextVariant(used));
  expect(new Set(used).size).toBe(60);
  expect(used.slice(0, 2)).toEqual(["B", "C"]);
  expect(used.slice(24, 27)).toEqual(["Z", "AA", "AB"]);
});

const press = async (id: string) => {
  const form = new FormData();
  form.set("requestId", crypto.randomUUID());
  form.set("newFigures", "on");
  const to = await makeVersionB(id, form).then(() => "", (error: Error) => error.message);
  return to.split("/").at(-1)!;
};

it("bases a version on the paper it was asked from, even after that paper changes or goes", async () => {
  const a = await add({ status: "queued", content: null });
  await db.insert(creditEvent).values({ paperId: a.id, userId: f.id, reason: "paper:class-test", amount: 1 });
  await runGeneration(a.id);
  const written = (await current(a.id)).content!;
  const b = await add({ variant: "B", parentId: a.id, familyId: a.id, title: "Practice", content: { ...written, minutes: 33 } });
  await db.delete(paper).where(eq(paper.id, a.id));
  const c = await current(await press(b.id));
  expect(c).toMatchObject({ variant: "C", parentId: b.id, familyId: a.id });
  expect(c.sourceContent?.minutes).toBe(33);
  await db.delete(paper).where(eq(paper.id, b.id));
  await runGeneration(c.id);
  expect(await current(c.id)).toMatchObject({ status: "ready", sourceContent: null });
}, 30000);

it("can retry a version that didn't finish when its original has gone", async () => {
  const failed = await add({ status: "failed", content: null, variant: "B", parentId: "gone", familyId: "gone", sourceContent: SAMPLE_PAPER });
  const next = await current(await press(failed.id));
  expect(next).toMatchObject({ variant: "B", familyId: "gone", status: "queued" });
  expect(next.sourceContent).toEqual(SAMPLE_PAPER);
});

it("pages through a big library without missing or repeating a paper, and searches inside questions", async () => {
  const at = new Date("2026-12-01T10:00:00Z");
  await db.insert(paper).values(Array.from({ length: 230 }, (_, i) => ({
    userId: f.id, title: `Paper ${i}`, kind: "class-test", status: "ready", request, content: SAMPLE_PAPER,
    createdAt: i % 3 ? at : new Date(at.getTime() - i * 1000),
  })));
  const content = structuredClone(SAMPLE_PAPER);
  content.questions[0].parts[0].text = "Explain 100% zebra_crossing costs";
  const odd = await add({ title: "Oldest", content, createdAt: new Date("2020-01-01") });
  const seen: string[] = [];
  let after: string | null = null;
  do {
    const page: Awaited<ReturnType<typeof libraryPapers>> = await libraryPapers(f.id, null, { after });
    seen.push(...page.papers.map((p) => p.id));
    after = page.next;
  } while (after);
  expect(seen).toHaveLength(231);
  expect(new Set(seen).size).toBe(231);
  const hit = (await libraryPapers(f.id, null, { q: "ZEBRA_crossing 100%" })).papers;
  expect(hit.map((p) => p.id)).toEqual([odd.id]);
  expect(hit[0].found).toEqual({ number: 1, text: expect.stringContaining("zebra_crossing") });
  expect((await libraryPapers(f.id, null, { q: "zebraXcrossing" })).papers).toEqual([]);
  expect((await libraryPapers(f.id, null, { after: "'; drop table paper~x" })).papers).toHaveLength(48);
  expect(await classesWithPapers(f.id)).toEqual(new Set());
}, 30000);
