import { and, eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import type { PaperContent } from "@/lib/papers/types";
import { swapWords } from "@/lib/papers/swap";
import { SAMPLE_PAPER } from "@/lib/sample-paper";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("not found"); } }));
const { db, dbReady } = await import("@/lib/db");
const { user, organization, member } = await import("@/lib/db/auth-schema");
const schema = await import("@/lib/db/app-schema");
const { bankQuestion, connectLink, departmentSettings, networkProfile, networkReport, paper, sharedItem, sharedRecipient, teacherConnection } = schema;
const people = await import("@/lib/network/people");
const sharing = await import("@/lib/network/sharing");
const reports = await import("@/lib/network/reports");
const { requireNetwork, openReports } = await import("@/lib/network/access");
const { networkArchive } = await import("@/lib/network/archive");
const { removeExpired } = await import("@/lib/retention");
const { saveQuestions, buildFromBank, bankList } = await import("@/lib/studio/bank");
const { swapSaved } = await import("@/lib/studio/change");
const { digest } = await import("@/lib/studio/papers");
const { addedAddress, pairOf, plainText } = await import("@/lib/network/types");

const uuid = () => crypto.randomUUID();
const DAY = 86400000;
let ann: string;
let ben: string;
let cat: string;

const details = (over: Record<string, unknown> = {}) => ({ name: "Ann Quinn", school: "Riverside High", role: "Teacher", area: "Belfast", subjects: ["ccea-business:AS"], listed: true, emails: true, confirmed: true, ...over });

async function teacher(name: string | null, over: Record<string, unknown> = {}) {
  const id = uuid();
  await db.insert(user).values({ id, name: "Account name", email: id + "@example.invalid" });
  if (name) await people.saveMembership(id, details({ name, ...over }));
  return id;
}

async function connect(a: string, b: string) {
  await people.acceptLink(b, await people.makeLink(a));
}

async function newPaper(userId: string, organizationId: string | null = null) {
  const content = structuredClone(SAMPLE_PAPER);
  content.questions[0].modelAnswer = "Private solution";
  content.questions[0].parts[0].originalText = content.questions[0].parts[0].text + " earlier wording";
  const [row] = await db.insert(paper).values({
    userId, organizationId, status: "ready", kind: "class-test", title: "Motivation test", content,
    request: { board: "CCEA", subject: "ccea-business", unit: "AS 1", level: "AS", topics: ["Motivation"], marks: content.totalMarks, minutes: 30, kind: "class-test", includeModelAnswers: true, focus: "Private note", className: "13B Private" },
  }).returning();
  return row;
}

async function send(from: string, to: string[], over: Record<string, unknown> = {}, id?: string) {
  const paperId = id ?? (await newPaper(from)).id;
  const source = await sharing.shareSource(from, "paper", paperId);
  return sharing.sendCopy(from, { kind: "paper", id: paperId, version: source!.version, answers: false, recipients: to, token: uuid(), ...over });
}

async function department(...ids: string[]) {
  const id = uuid();
  await db.insert(organization).values({ id, name: "Business", slug: id, createdAt: new Date() });
  for (const userId of ids) await db.insert(member).values({ id: uuid(), organizationId: id, userId, role: "member", createdAt: new Date() });
  return id;
}

const report = (from: string, kind: "profile" | "item", id: string, block = false) => reports.sendReport(from, { kind, id, reason: "Spam or a scam", details: "Looks wrong", block });

beforeAll(async () => {
  await dbReady();
}, 30000);

beforeEach(async () => {
  process.env.TEACHER_NETWORK = "on";
  ann = await teacher("Ann Quinn");
  ben = await teacher("Ben Doyle");
  cat = await teacher("Cat Reid");
});

it("does nothing while the feature is switched off", async () => {
  delete process.env.TEACHER_NETWORK;
  expect(() => requireNetwork()).toThrow("not found");
  await expect(people.makeLink(ann)).rejects.toThrow(/switched on/);
  await expect(people.findTeachers(ann, { q: "Ben" })).rejects.toThrow(/switched on/);
  await expect(send(ann, [ben])).rejects.toThrow(/switched on/);
  await expect(report(ann, "profile", ben)).rejects.toThrow(/switched on/);
});

it("refuses contact details, odd names and a missing confirmation", async () => {
  const id = await teacher(null);
  for (const over of [{ name: "visit bad.com" }, { name: "Ann <b>" }, { school: "call 028 9000 0000" }, { school: "www.example.org" }, { confirmed: false }, { subjects: [] }, { subjects: ["made-up"] }, { role: "Inspector" }]) {
    await expect(people.saveMembership(id, details(over))).rejects.toThrow();
  }
  await people.saveMembership(id, details({ name: "Séan O’Neill-Smyth", school: "St. Mary's (Derry)" }));
  expect(plainText("Year 12 test, 40 marks")).toBe(true);
});

it("lists only teachers who switched their profile on, and only to each other", async () => {
  const hidden = await teacher("Ben Hidden", { listed: false });
  const found = async (id: string, q: string) => (await people.findTeachers(id, { q }))?.map(c => c.id);
  expect(await found(ann, "Ben")).toContain(ben);
  expect(await found(ann, "Ben")).not.toContain(hidden);
  expect(await found(hidden, "Ben")).toBeUndefined();
  expect(await people.findTeachers(ann, {})).toEqual([]);
  expect(await people.findTeachers(ann, { q: "%%" })).toEqual([]);
  expect(await people.viewTeacher(ann, hidden)).toBeNull();
  expect(await people.viewTeacher(hidden, ann)).toBeNull();
  const [card] = (await people.findTeachers(ann, { q: "Ben D", area: "Belfast", subject: "ccea-business:AS" }))!;
  expect(Object.keys(card).sort()).toEqual(["area", "id", "name", "role", "school", "subjects"]);
});

it("shows a connection only the name of a teacher whose profile is off", async () => {
  const hidden = await teacher("Dee Hidden", { listed: false });
  await connect(hidden, ann);
  const view = await people.viewTeacher(ann, hidden);
  expect(view).toEqual({ standing: "connected", card: { id: hidden, name: "Dee Hidden", school: null, role: null, area: null, subjects: [] } });
});

it("lets each link connect one person, once", async () => {
  const token = await people.makeLink(ann);
  expect((await db.select().from(connectLink).where(eq(connectLink.userId, ann)))[0].tokenHash).not.toBe(token);
  await expect(people.acceptLink(ann, token)).rejects.toThrow();
  const results = await Promise.allSettled([people.acceptLink(ben, token), people.acceptLink(cat, token)]);
  expect(results.filter(r => r.status === "fulfilled")).toHaveLength(1);
  expect(await people.connectedIds(ann)).toHaveLength(1);
  expect(await people.readLink(cat, token)).toBeNull();
  const old = await people.makeLink(ann);
  await db.update(connectLink).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(connectLink.userId, ann));
  await expect(people.acceptLink(await teacher("Late One"), old)).rejects.toThrow(/expired/);
});

it("needs the other teacher to accept, and stops repeat requests after a no", async () => {
  await people.askToConnect(ann, ben);
  await expect(people.answerConnection(ann, ben, true)).rejects.toThrow();
  await expect(send(ann, [ben])).rejects.toThrow(/no longer connected/);
  await people.answerConnection(ben, ann, false);
  await expect(people.askToConnect(ann, ben)).rejects.toThrow(/at the moment/);
  await db.update(teacherConnection).set({ decidedAt: new Date(Date.now() - 91 * DAY) }).where(eq(teacherConnection.pairKey, pairOf(ann, ben)));
  await people.askToConnect(ann, ben);
  await people.answerConnection(ben, ann, true);
  expect(await people.connectedIds(ben)).toEqual([ann]);
});

it("limits how many requests a teacher can send in a day", async () => {
  for (let i = 0; i < 10; i++) await people.askToConnect(ann, await teacher("Many People"));
  await expect(people.askToConnect(ann, ben)).rejects.toThrow(/10 teachers a day/);
});

it("strips private details and answers from what is sent", async () => {
  await connect(ann, ben);
  const id = await send(ann, [ben]);
  const item = (await sharing.receivedItem(ben, id))!;
  const raw = JSON.stringify((await db.select().from(sharedItem).where(eq(sharedItem.id, id)))[0].payload);
  for (const secret of ["Private solution", "earlier wording", "Private note", "13B Private"]) expect(raw).not.toContain(secret);
  expect(item.answers).toBe(false);
  expect(item.content.questions.every(q => !q.markScheme.length && !q.modelAnswer)).toBe(true);
  const full = (await sharing.receivedItem(ben, await send(ann, [ben], { answers: true })))!;
  expect(full.content.questions.some(q => q.markScheme.length)).toBe(true);
  expect(JSON.stringify(full.payload)).not.toMatch(/earlier wording|Private note|13B Private/);
  expect(full.content.questions[0].modelAnswer).toBe("Private solution");
});

it("only lets the chosen teachers open, save or report an item", async () => {
  await connect(ann, ben);
  const id = await send(ann, [ben]);
  expect(await sharing.receivedItem(cat, id)).toBeNull();
  await expect(sharing.saveCopy(cat, id)).rejects.toThrow();
  await expect(report(cat, "item", id)).rejects.toThrow();
  await expect(sharing.takeBackItem(ben, id)).rejects.toThrow();
  const theirs = await newPaper(cat);
  expect(await sharing.shareSource(ann, "paper", theirs.id)).toBeNull();
});

it("gives each teacher a separate copy that can't be sent on, even through the question bank", async () => {
  await connect(ann, ben);
  await connect(ben, cat);
  const id = await send(ann, [ben], { answers: true });
  const [first, second] = await Promise.all([sharing.saveCopy(ben, id), sharing.saveCopy(ben, id)]);
  expect(first).toEqual(second);
  await expect(sharing.shareSource(ben, "paper", first.id)).rejects.toThrow(/passed on/);
  await saveQuestions(ben, first.id, [1], "");
  const [saved] = await bankList(ben);
  expect(saved.received).toBe(true);
  await expect(sharing.shareSource(ben, "question", saved.id)).rejects.toThrow(/passed on/);
  const built = await buildFromBank(ben, { ids: [saved.id], title: "Built", minutes: 20, token: uuid() });
  await expect(sharing.shareSource(ben, "paper", built)).rejects.toThrow(/passed on/);
  await db.update(paper).set({ title: "Changed" }).where(eq(paper.id, first.id));
  expect((await sharing.receivedItem(ben, id))!.title).toBe("Motivation test");
});

it("sends a saved question with its answers and keeps it in the other teacher's bank", async () => {
  await connect(ann, ben);
  await saveQuestions(ann, (await newPaper(ann)).id, [1], "private tag");
  const [question] = await bankList(ann);
  const source = (await sharing.shareSource(ann, "question", question.id))!;
  const id = await sharing.sendCopy(ann, { kind: "question", id: question.id, version: source.version, answers: false, recipients: [ben], token: uuid() });
  expect((await sharing.receivedItem(ben, id))!.answers).toBe(true);
  await sharing.saveCopy(ben, id);
  const [copy] = await db.select().from(bankQuestion).where(eq(bankQuestion.userId, ben));
  expect(copy).toMatchObject({ tags: [], originShareId: id });
});

it("stops a paper with an added web address, a stale preview and a repeated send", async () => {
  await connect(ann, ben);
  const row = await newPaper(ann);
  const source = (await sharing.shareSource(ann, "paper", row.id))!;
  const input = { kind: "paper" as const, id: row.id, version: source.version, answers: false, recipients: [ben], token: uuid() };
  const [a, b] = await Promise.all([sharing.sendCopy(ann, input), sharing.sendCopy(ann, input)]);
  expect(a).toBe(b);
  const content = structuredClone(row.content!);
  content.questions[0].parts[0].text += " See bad-site.com";
  expect(addedAddress("", content, row.content)).toBe(true);
  await db.update(paper).set({ content }).where(eq(paper.id, row.id));
  await expect(sharing.sendCopy(ann, { ...input, token: uuid() })).rejects.toThrow(/web address/);
  await db.update(paper).set({ content: row.content, title: "New title" }).where(eq(paper.id, row.id));
  await expect(sharing.sendCopy(ann, { ...input, token: uuid() })).rejects.toThrow(/changed/);
});

it("finds a web address wherever a teacher puts it, but allows ones the paper was written with", async () => {
  const row = await newPaper(ann);
  const base = row.content!;
  const places: ((c: PaperContent) => void)[] = [
    (c) => { c.questions[0].stem = "Read www.bad-site.com first."; },
    (c) => { c.instructions.push("Go to bad-site.com"); },
    (c) => { c.caseStudies[0].body.push("See https://bad-site.com/x"); },
    (c) => { c.questions[0].markScheme[0].guidance.push("bad-site.co"); },
    (c) => { c.questions[0].tables = [{ caption: "bad-site.com", columns: ["A"], rows: [["1"]] }]; },
    (c) => { c.questions[0].listings = [{ title: "Code", language: "java", code: "get(\"https://bad-site.com\")" }]; },
  ];
  for (const place of places) {
    const content = structuredClone(base);
    place(content);
    expect(addedAddress("", content, base)).toBe(true);
    expect(addedAddress("", content, content)).toBe(false);
  }
  const code = structuredClone(base);
  code.questions[0].listings = [{ title: "Code", language: "java", code: "import java.io.File;\norder.info();" }];
  code.questions[0].stem = "The java.io package. Visit www.example.com.";
  expect(addedAddress("", code)).toBe(false);
});

it("catches a web address put in by swapping a name", async () => {
  const content = structuredClone(SAMPLE_PAPER);
  const word = content.questions[0].parts[0].text.match(/[A-Za-z]{4,}/)![0];
  const swapped = swapWords(content, word, "bad-site.com");
  expect(swapped.questions[0].parts[0].originalText).toBe(content.questions[0].parts[0].originalText ?? content.questions[0].parts[0].text);
  expect(addedAddress("", { questions: [{ ...swapped.questions[0], stem: undefined, markScheme: [], modelAnswer: undefined }] })).toBe(true);
});

it("keeps a received question marked after it is swapped into the teacher's own paper, and takes it down", async () => {
  await connect(ann, ben);
  const theirs = await newPaper(ann);
  await saveQuestions(ann, theirs.id, [1], "");
  const [banked] = await db.select().from(bankQuestion).where(eq(bankQuestion.userId, ann));
  const source = (await sharing.shareSource(ann, "question", banked.id))!;
  const shared = await sharing.sendCopy(ann, { kind: "question", id: banked.id, version: source.version, answers: true, recipients: [ben], token: uuid() });
  const { id: saved } = await sharing.saveCopy(ben, shared);
  const own = await newPaper(ben);
  const content = structuredClone(own.content!);
  content.questions = content.questions.map((q) => ({ ...q, parts: q.parts.map((p) => ({ ...p, text: p.text + " Give one reason." })) }));
  await db.update(paper).set({ content }).where(eq(paper.id, own.id));
  await swapSaved(ben, { id: own.id, version: digest(content), number: 1, token: uuid(), saved });
  const [after] = await db.select().from(paper).where(eq(paper.id, own.id));
  expect(after.originShareId).toBe(shared);
  expect(after.content!.questions[0].sharedFrom).toBe(shared);
  await expect(sharing.shareSource(ben, "paper", own.id)).rejects.toThrow(/passed on/);
  await db.update(paper).set({ originShareId: "a-different-item" }).where(eq(paper.id, own.id));
  await db.delete(bankQuestion).where(eq(bankQuestion.userId, ben));
  await saveQuestions(ben, own.id, [1], "");
  const [again] = await db.select().from(bankQuestion).where(eq(bankQuestion.userId, ben));
  expect(again.originShareId).toBe(shared);
  expect(again.snapshot.question.sharedFrom).toBeUndefined();
  const reportId = await report(ben, "item", shared);
  await reports.decideReport(cat, { id: reportId, action: "uphold", removeItem: true, pause: false, note: "Breaks the rules." });
  expect(await db.select().from(paper).where(eq(paper.id, own.id))).toHaveLength(0);
  expect(await db.select().from(bankQuestion).where(eq(bankQuestion.userId, ben))).toHaveLength(0);
});

it("takes back unsaved items when a connection ends, but leaves saved copies", async () => {
  await connect(ann, ben);
  await connect(ann, cat);
  const id = await send(ann, [ben, cat]);
  const { id: saved } = await sharing.saveCopy(cat, id);
  await people.endConnection(ann, ben);
  await people.endConnection(ann, cat);
  expect(await sharing.receivedItem(ben, id)).toBeNull();
  expect(await db.select().from(paper).where(eq(paper.id, saved))).toHaveLength(1);
});

it("hides a blocked teacher both ways and refuses every route back in", async () => {
  await connect(ann, ben);
  const id = await send(ann, [ben]);
  const link = await people.makeLink(ann);
  await people.blockTeacher(ben, ann);
  expect(await sharing.receivedItem(ben, id)).toBeNull();
  expect((await people.findTeachers(ann, { q: "Ben" }))!.map(c => c.id)).not.toContain(ben);
  expect((await people.findTeachers(ben, { q: "Ann" }))!.map(c => c.id)).not.toContain(ann);
  await expect(people.askToConnect(ann, ben)).rejects.toThrow(/isn't available/);
  await expect(people.acceptLink(ben, link)).rejects.toThrow();
  await expect(send(ann, [ben])).rejects.toThrow();
  expect((await people.myPeople(ann)).blocked).toEqual([]);
  await people.unblockTeacher(ben, ann);
  await expect(people.askToConnect(ann, ben)).rejects.toThrow(/at the moment/);
});

it("keeps lists private to their owner and to connected teachers", async () => {
  await connect(ann, ben);
  await expect(people.saveList(ann, { name: "Friends", members: [cat] })).rejects.toThrow(/connected/);
  await people.saveList(ann, { name: "Friends", members: [ben] });
  await expect(people.saveList(ann, { name: "friends", members: [] })).rejects.toThrow(/already/);
  const [list] = await people.myLists(ann);
  await expect(people.saveList(cat, { id: list.id, name: "Mine", members: [] })).rejects.toThrow();
  await people.deleteList(cat, list.id);
  expect(await people.myLists(ann)).toHaveLength(1);
  await people.endConnection(ben, ann);
  expect((await people.myLists(ann))[0].members).toEqual([]);
});

it("lets a department stop sharing with other schools straight away", async () => {
  await connect(ann, ben);
  await connect(ann, cat);
  const org = await department(ann, cat);
  const sent = await send(ann, [ben, cat]);
  await db.insert(departmentSettings).values({ organizationId: org, outsideSharing: false }).onConflictDoUpdate({ target: departmentSettings.organizationId, set: { outsideSharing: false } });
  expect(await sharing.receivedItem(ben, sent)).toBeNull();
  expect(await sharing.receivedItems(ben)).toEqual([]);
  await expect(sharing.saveCopy(ben, sent)).rejects.toThrow();
  expect(await sharing.receivedItem(cat, sent)).not.toBeNull();
  await expect(send(ann, [ben])).rejects.toThrow(/switched off/);
  await send(ann, [cat]);
  await db.delete(member).where(eq(member.userId, ann));
  await expect(send(ann, [ben], {}, (await newPaper(ann, org)).id)).rejects.toThrow(/switched off/);
});

it("pauses a teacher after three people report them, not after one person reports three times", async () => {
  const reporters = [cat, await teacher("Eve Lunn"), await teacher("Fay Moore")];
  for (let i = 0; i < 3; i++) await report(cat, "profile", ben);
  expect((await people.findTeachers(ann, { q: "Ben D" }))!.map(c => c.id)).toContain(ben);
  for (const id of reporters.slice(1)) await report(id, "profile", ben);
  const [row] = await db.select().from(networkProfile).where(eq(networkProfile.userId, ben));
  expect(row).toMatchObject({ pausedBy: "reports" });
  expect((await people.findTeachers(ann, { q: "Ben D" }))!.map(c => c.id)).not.toContain(ben);
  await expect(people.makeLink(ben)).rejects.toThrow(/paused/);
  await expect(people.saveMembership(ben, details({ name: "Someone Else", listed: false }))).rejects.toThrow(/paused/);
  const open = await db.select().from(networkReport).where(eq(networkReport.subjectId, ben));
  for (const { id } of open) await reports.decideReport(ann, { id, action: "dismiss", removeItem: false, pause: false, note: "Nothing wrong here." });
  expect((await db.select().from(networkProfile).where(eq(networkProfile.userId, ben)))[0].pausedAt).toBeNull();
});

it("removes a reported item and its saved copies, then restores it after an appeal", async () => {
  await connect(ann, ben);
  await connect(ann, cat);
  const id = await send(ann, [ben, cat]);
  const { id: copy } = await sharing.saveCopy(cat, id);
  const before = await openReports();
  const reportId = await report(ben, "item", id, true);
  expect(await openReports()).toBe(before + 1);
  expect(await sharing.receivedItem(ben, id)).toBeNull();
  await expect(reports.decideReport(cat, { id: reportId, action: "uphold", removeItem: false, pause: false, note: "Breaks the rules." })).rejects.toThrow(/Choose what to do/);
  const result = await reports.decideReport(cat, { id: reportId, action: "uphold", removeItem: true, pause: true, note: "Breaks the rules." });
  expect(result).toMatchObject({ removed: true, paused: true, subject: ann + "@example.invalid", reporter: ben + "@example.invalid" });
  await expect(reports.decideReport(cat, { id: reportId, action: "dismiss", removeItem: false, pause: false, note: "Changed my mind." })).rejects.toThrow(/already/);
  expect(await db.select().from(paper).where(eq(paper.id, copy))).toHaveLength(0);
  expect(await sharing.receivedItem(cat, id)).toBeNull();
  const shown = JSON.stringify(await reports.decisionsAbout(ann));
  expect(shown).not.toContain(ben);
  expect(shown).not.toContain("Looks wrong");
  await expect(reports.sendAppeal(cat, reportId, "This is not mine to appeal.")).rejects.toThrow();
  await reports.sendAppeal(ann, reportId, "It was an ordinary class test.");
  await expect(reports.sendAppeal(ann, reportId, "It was an ordinary class test.")).rejects.toThrow(/already appealed/);
  await reports.decideAppeal(reportId, true, "We made a mistake here.");
  expect(await sharing.receivedItem(cat, id)).not.toBeNull();
  expect((await db.select().from(networkProfile).where(eq(networkProfile.userId, ann)))[0].pausedAt).toBeNull();
});

it("keeps a report's evidence when the reported teacher closes their account", async () => {
  const id = await report(ann, "profile", ben);
  await db.delete(user).where(eq(user.id, ben));
  const [row] = await db.select().from(networkReport).where(eq(networkReport.id, id));
  expect(row.subjectId).toBeNull();
  expect(row.evidence.profile?.name).toBe("Ben Doyle");
});

it("puts the teacher's own records in their download without showing who reported or declined them", async () => {
  await connect(ann, ben);
  await send(ann, [ben]);
  await people.askToConnect(ann, cat);
  await people.answerConnection(cat, ann, false);
  await report(ben, "profile", ann);
  const archive = await networkArchive(ann);
  expect(archive.sent).toHaveLength(1);
  expect(archive.connections.map(c => c.state).sort()).toEqual(["accepted", "closed"]);
  expect(JSON.stringify(archive)).not.toMatch(/Looks wrong|declined|tokenHash/);
  expect((await networkArchive(ben)).reports).toHaveLength(1);
});

it("deletes old links, requests, items and decided reports, and nothing newer", async () => {
  await connect(ann, ben);
  const id = await send(ann, [ben]);
  await people.askToConnect(ann, cat);
  const reportId = await report(ben, "profile", ann);
  await reports.decideReport(cat, { id: reportId, action: "dismiss", removeItem: false, pause: false, note: "Nothing wrong here." });
  await removeExpired();
  expect(await db.select().from(sharedItem).where(eq(sharedItem.id, id))).toHaveLength(1);
  await removeExpired(new Date(Date.now() + 100 * DAY));
  expect(await db.select().from(connectLink).where(eq(connectLink.userId, ann))).toHaveLength(0);
  expect((await db.select().from(teacherConnection).where(eq(teacherConnection.requesterId, ann))).map(r => r.state)).toEqual(["accepted"]);
  await removeExpired(new Date(Date.now() + 400 * DAY));
  expect(await db.select().from(sharedRecipient).where(and(eq(sharedRecipient.itemId, id)))).toHaveLength(0);
  expect(await db.select().from(networkReport).where(eq(networkReport.id, reportId))).toHaveLength(1);
  await removeExpired(new Date(Date.now() + 740 * DAY));
  expect(await db.select().from(networkReport).where(eq(networkReport.id, reportId))).toHaveLength(0);
});
