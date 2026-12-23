import { and, eq } from "drizzle-orm";
import { beforeAll, expect, it, vi } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { SAMPLE_PAPER } from "@/lib/sample-paper";
import { MINIMAL } from "@/lib/templates";
import { renderDocx } from "@/lib/export/docx";
import { renderPdf } from "@/lib/export/pdf";
import type { PaperRequest } from "@/lib/papers/types";

vi.mock("server-only", () => ({}));

const { db, dbReady } = await import("@/lib/db");
const { user } = await import("@/lib/db/auth-schema");
const { paper, paperVersion, schoolClass, creditEvent, bankQuestion } = await import("@/lib/db/app-schema");
const { saveQuestions, bankList, changeTags, buildFromBank, forgetQuestion, parseTags, searchBank } = await import("@/lib/studio/bank");
const teacher = crypto.randomUUID();
const other = crypto.randomUUID();
const input: PaperRequest = { board: "CCEA", unit: "AS 1", level: "AS", subject: "ccea-business", topics: ["Motivation"], minutes: 45, marks: 40, kind: "class-test", includeModelAnswers: true };
const content = structuredClone(SAMPLE_PAPER);
content.questions = content.questions[0].parts.map((part, i) => ({
  number: i+1, topic: "Motivation", commandWord: "Explain", parts: [{ ...part, label: "(a)" }],
  markScheme: [{ ...SAMPLE_PAPER.questions[0].markScheme[i], label: "(a)" }], modelAnswer: "Key " + (i+1), caseStudyIndex: 0,
}));
const id = crypto.randomUUID();
const classId = crypto.randomUUID();

beforeAll(async () => {
  await dbReady();
  for (const uid of [teacher, other]) await db.insert(user).values({ id: uid, name: "Teacher", email: uid + "@example.invalid" });
  await db.insert(schoolClass).values({ id: classId, userId: teacher, name: "Upper", subject: input.subject, level: input.level, board: input.board });
  await db.insert(paper).values({ userId: teacher, classId, id, title: "Private source", kind: input.kind, request: { ...input, focus: "Private note" }, content, status: "ready", demo: true });
}, 30000);

it("normalises and bounds reusable labels and filters across both tags and question text", () => {
  expect(parseTags("Revisit, revision, REVISIT ")).toEqual(["Revisit", "revision"]);
  for (const tags of ["a@b.test", "a,b,c,d,e,f,g,h,i", "x".repeat(45)]) expect(() => parseTags(tags)).toThrow();
});

it("rejects another owner's snapshot, missing questions and unchecked marking without partial saves", async () => {
  await expect(saveQuestions(other, id, [1], "")).rejects.toThrow();
  await expect(saveQuestions(teacher, id, [1,99], "")).rejects.toThrow();
  const broken = structuredClone(content);
  broken.questions[0].markScheme = [];
  const [p] = await db.insert(paper).values({ userId: teacher, title: "Broken", kind: input.kind, request: input, content: broken, status: "ready" }).returning();
  await expect(saveQuestions(teacher, p.id, [1], "")).rejects.toThrow();
  expect(await bankList(teacher)).toEqual([]);
});

it("saves an independent snapshot on simultaneous resubmission and retags privately", async () => {
  await Promise.all([0,1].map(() => saveQuestions(teacher, id, [1,2], "Revision, Data")));
  const rows = await bankList(teacher);
  expect(rows).toHaveLength(2);
  expect(await bankList(other)).toEqual([]);
  expect(searchBank(rows,"REVISION turnover")).toHaveLength(1);
  expect(searchBank(rows,"Motivation")).toHaveLength(2);
  expect(searchBank(rows,"Key 2")).toHaveLength(0);
  const [first] = searchBank(rows, "turnover");
  await expect(changeTags(other, first.id, "Moved")).rejects.toThrow();
  await changeTags(teacher, first.id, "Spring, Data");
  expect(searchBank(await bankList(teacher),"Spring")).toHaveLength(1);
  const saved = await db.select().from(bankQuestion).where(eq(bankQuestion.userId, teacher));
  expect(JSON.stringify(saved)).not.toMatch(/Private note|Upper/);
  const edited = structuredClone(content);
  edited.questions[0].parts[0].text = "Changed later";
  await db.update(paper).set({ content: edited }).where(eq(paper.id, id));
  expect(searchBank(await bankList(teacher),"turnover")).toHaveLength(1);
});

it("builds, orders, deduplicates case material, replays safely and exports without charging for the local edit", async () => {
  const ids = (await bankList(teacher)).sort((a,b) => b.number - a.number).map(item => item.id);
  const submission = { title: "New test", ids, classId, minutes: 15, token: crypto.randomUUID() };
  const [a,b] = await Promise.all([0,1].map(() => buildFromBank(teacher, submission)));
  expect(a).toBe(b);
  const [created] = await db.select().from(paper).where(and(eq(paper.id, a), eq(paper.userId, teacher)));
  expect(created).toMatchObject({ status: "ready", title: "New test", classId, demo: true, sharedWithDepartment: false });
  expect(created.request).toMatchObject({ className: "Upper", topics: ["Motivation"], minutes: 15, marks: 12 });
  const c = created.content!;
  expect(c.caseStudies).toEqual(content.caseStudies);
  expect(c.questions.map(q => [q.number, q.modelAnswer, q.caseStudyIndex])).toEqual([[1, "Key 2", 0], [2, "Key 1", 0]]);
  expect(c.totalMarks).toBe(12);
  expect(await db.select().from(paperVersion).where(eq(paperVersion.paperId, a))).toHaveLength(1);
  expect(await db.select().from(creditEvent).where(eq(creditEvent.userId, teacher))).toHaveLength(0);
  for (const what of ["paper", "both"] as const) {
    const opts = { content: c, style: MINIMAL, subjectLabel: "Subject", levelLabel: "AS", what };
    const xml = strFromU8(unzipSync(await renderDocx(opts))["word/document.xml"]);
    expect(xml).toContain("Selected staff figures");
    expect(xml.includes("Key 1")).toBe(what === "both");
    expect((await renderPdf(opts)).slice(0,4).toString()).toBe("%PDF");
  }
  await expect(buildFromBank(teacher, { ...submission, title: "Changed" })).rejects.toThrow();
}, 30000);

it("rejects forged, duplicate, incompatible, empty and stale selections", async () => {
  const ids = (await bankList(teacher)).map(q => q.id);
  const opts = { title: "Test", ids, classId, minutes: 20, token: crypto.randomUUID() };
  await expect(buildFromBank(other, opts)).rejects.toThrow();
  for (const extra of [{ ids: [] }, { ids: [ids[0], ids[0]] }, { ids: [crypto.randomUUID()] }, { classId: crypto.randomUUID() }, { minutes: 900 }]) {
    await expect(buildFromBank(teacher, { ...opts, ...extra })).rejects.toThrow();
  }
  const [p] = await db.insert(paper).values({ userId: teacher, title: "Different", kind: input.kind, request: { ...input, unit: "AS 2", topics: ["Cash flow"] }, content: { ...content, questions: [{ ...content.questions[0], topic: "Cash flow" }] }, status: "ready" }).returning();
  await saveQuestions(teacher, p.id, [1], "second unit");
  const [mismatch] = searchBank(await bankList(teacher), "second unit");
  await expect(buildFromBank(teacher, { ...opts, ids: [ids[0], mismatch.id] })).rejects.toThrow();
});

it("deletes only the owner's saved question and leaves papers built from it alone", async () => {
  const [p] = await db.insert(paper).values({ userId: teacher, title: "Source to forget", kind: input.kind, request: input, content, status: "ready" }).returning();
  await saveQuestions(teacher, p.id, [1], "Forget me");
  const [saved] = searchBank(await bankList(teacher), "Forget me");
  const built = await buildFromBank(teacher, { ids: [saved.id], title: "Keeps its copy", minutes: 10, token: crypto.randomUUID() });
  await expect(forgetQuestion(other, saved.id)).rejects.toThrow();
  expect((await bankList(teacher)).some(row => row.id === saved.id)).toBe(true);
  await forgetQuestion(teacher, saved.id);
  expect((await bankList(teacher)).some(row => row.id === saved.id)).toBe(false);
  await expect(forgetQuestion(teacher, saved.id)).rejects.toThrow();
  const [kept] = await db.select().from(paper).where(eq(paper.id, built));
  expect(kept.content?.questions[0].parts[0].text).toBe(content.questions[0].parts[0].text);
  expect(kept.content?.questions[0].markScheme[0].guidance).toEqual(content.questions[0].markScheme[0].guidance);
});
