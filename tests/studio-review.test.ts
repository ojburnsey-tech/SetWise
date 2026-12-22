import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import { SAMPLE_PAPER } from "@/lib/sample-paper";

vi.hoisted(async () => { (await import("./studio-db")).isolatedDatabase(); });
vi.mock("server-only", () => ({}));
const { db, dbReady } = await import("@/lib/db");
const { user, organization, member } = await import("@/lib/db/auth-schema");
const { creditEvent, paper } = await import("@/lib/db/app-schema");
const { createFolder, departmentFolders, submitForReview, reviewDetail, reviewAction, reviewVersion, setPaperShare, withdrawReview } = await import("@/lib/studio/reviews");
const token = () => crypto.randomUUID();
const org = token();
const second = token();
const actor = (organizationId = org) => ({ userId: token(), organizationId });
const author = actor();
const head = actor();
const reviewer = actor();
const peer = actor();
const stranger = actor(second);
let folderId: string;
let otherFolder: string;
let paperId: string;
let version: string;
let reviewId: string;
const submit = () => ({ paperId, folderId, version, token: token() });
const decision = () => ({ reviewId, round: 1, version, action: "approve" as const, token: token(), text: "" });

beforeAll(async () => {
  await dbReady();
  for (const id of [org, second]) await db.insert(organization).values({ id, name: "Department", slug: id, createdAt: new Date() });
  for (const a of [author,head,reviewer,peer,stranger]) {
    const role = [head,stranger].includes(a) ? "owner" : reviewer === a ? "admin" : "member";
    await db.insert(user).values({ id: a.userId, name: "Teacher", email: token()+"@example.invalid" });
    await db.insert(member).values({ id: token(), ...a, role, createdAt: new Date() });
  }
  folderId = await createFolder(head, { name: "Term one", token: token() });
  otherFolder = await createFolder(stranger, { name: "Term one", token: token() });
},30000);

beforeEach(async () => {
  const content = structuredClone(SAMPLE_PAPER);
  content.questions[0].modelAnswer = "Private solution";
  content.questions[0].parts[0].originalText = "Private earlier wording";
  const [item] = await db.insert(paper).values({
    userId: author.userId, organizationId: org, status: "ready", kind: "class-test", sharedWithDepartment: true,
    title: "Practice " + token(), content,
    request: { board:"CCEA",subject:"ccea-business",unit:"AS 1",level:"AS",topics:["Motivation"],marks:content.totalMarks,minutes:30,kind:"class-test",includeModelAnswers:true,focus:"Private prompt",className:"Private class" },
  }).returning();
  paperId = item.id;
  version = reviewVersion(item);
  reviewId = await submitForReview(author, submit());
});

it("limits folders to the team and denies submitting somebody else’s paper", async () => {
  await expect(createFolder(author, { name:"A",token:token() })).rejects.toThrow();
  await expect(createFolder(peer, { name:"New folder",token:token() })).rejects.toThrow();
  await expect(createFolder(head, { name:"  TERM   ONE ",token:token() })).rejects.toThrow();
  await expect(submitForReview(peer, submit())).rejects.toThrow();
  await expect(submitForReview(author, { ...submit(), folderId:otherFolder })).rejects.toThrow();
  expect(await reviewDetail(stranger,reviewId)).toBeNull();
  expect(await reviewDetail({ ...stranger, organizationId:org },reviewId)).toBeNull();
  expect((await departmentFolders(stranger)).folders.map(f => f.id)).toEqual([otherFolder]);
  expect((await departmentFolders(peer)).items.some(r => r.id === reviewId)).toBe(false);
});

it("keeps the original private while a review is active and never publishes draft details", async () => {
  const [item] = await db.select().from(paper).where(eq(paper.id,paperId));
  expect(item.sharedWithDepartment).toBe(false);
  expect(await setPaperShare(author,paperId,true,null)).toBe(false);
  expect(await reviewDetail(peer,reviewId)).toBeNull();
  const preview = await reviewDetail(reviewer,reviewId);
  expect(preview?.canDownload).toBe(false);
  expect(preview?.canDecide).toBe(true);
  expect(JSON.stringify(preview)).not.toMatch(/Private (earlier wording|prompt|class)/);
  await expect(reviewAction(peer,decision())).rejects.toThrow();
  await expect(reviewAction(author,decision())).rejects.toThrow();
  await reviewAction(head,decision());
  const detail = await reviewDetail(peer,reviewId);
  expect(detail?.canDownload).toBe(true);
  expect(detail?.content?.questions[0].modelAnswer).toBe("Private solution");
  expect(await setPaperShare(author,paperId,true,null)).toBe(false);
});

it("requires a separate reviewer even for the head’s own paper", async () => {
  const [changed] = await db.update(paper).set({ userId:head.userId }).where(eq(paper.id,paperId)).returning();
  version = reviewVersion(changed);
  reviewId = await submitForReview(head,submit());
  await expect(reviewAction(head,decision())).rejects.toThrow();
  await reviewAction(reviewer,decision());
  expect((await reviewDetail(peer,reviewId))?.canDownload).toBe(true);
});

it("keeps reviewer comments private, checks question numbers and requires a reason for changes", async () => {
  await expect(reviewAction(head,{ ...decision(),action:"changes" })).rejects.toThrow();
  await expect(reviewAction(head,{ ...decision(),action:"comment",question:999,text:"Check task" })).rejects.toThrow();
  await expect(reviewAction(head,{ ...decision(),action:"comment",text:"a".repeat(601) })).rejects.toThrow();
  const note = { ...decision(),action:"comment" as const,text:"Check the verb.",question:1 };
  await Promise.all([reviewAction(head,note),reviewAction(head,note)]);
  expect((await reviewDetail(author,reviewId))?.comments).toHaveLength(1);
  await reviewAction(head,{ ...decision(),action:"changes",text:"Clarify the wording." });
  expect((await reviewDetail(author,reviewId))?.state).toBe("changes");
  await expect(reviewAction(head,decision())).rejects.toThrow();
  await expect(submitForReview(author,submit())).rejects.toThrow();
  const [edited] = await db.update(paper).set({ title: "Corrected wording" }).where(eq(paper.id,paperId)).returning();
  version = reviewVersion(edited);
  expect(await submitForReview(author,submit())).toBe(reviewId);
  await expect(reviewAction(head,decision())).rejects.toThrow();
  await reviewAction(head,{ ...decision(),round:2 });
  expect((await reviewDetail(peer,reviewId))?.comments).toEqual([]);
  expect((await reviewDetail(author,reviewId))?.comments).toHaveLength(2);
  await reviewAction(peer,{ ...decision(),round:2,action:"comment",text:"Good mix of tasks." });
  expect((await reviewDetail(head,reviewId))?.comments).toHaveLength(3);
});

it("invalidates visibility and downloads immediately on an author edit or withdrawal", async () => {
  await reviewAction(head,decision());
  const [edited] = await db.update(paper).set({ title: "Private revision" }).where(eq(paper.id,paperId)).returning();
  expect(await reviewDetail(peer,reviewId)).toBeNull();
  expect(await reviewDetail(head,reviewId)).toBeNull();
  expect(JSON.stringify(await departmentFolders(head))).not.toContain("Private revision");
  expect((await reviewDetail(author,reviewId))?.state).toBe("edited");
  await expect(submitForReview(author,submit())).rejects.toThrow();
  version = reviewVersion(edited);
  await submitForReview(author,submit());
  expect((await reviewDetail(head,reviewId))?.state).toBe("submitted");
  await expect(withdrawReview(peer,paperId,reviewId)).rejects.toThrow();
  await withdrawReview(author,paperId,reviewId);
  expect(await reviewDetail(head,reviewId)).toBeNull();
  expect(await setPaperShare(author,paperId,true,null)).toBe(true);
});

it("honours a live answer hold including comments, model answers and reviewer actions", async () => {
  await reviewAction(head,{ ...decision(),action:"comment",text:"Check this solution." });
  await reviewAction(head,decision());
  await db.update(paper).set({ hideMarkSchemeUntil:new Date(Date.now()+86400000) }).where(eq(paper.id,paperId));
  for (const a of [head,peer]) {
    const detail = await reviewDetail(a,reviewId);
    expect(detail?.hidden).toBe(true);
    expect(detail?.content?.questions[0].markScheme).toEqual([]);
    expect(JSON.stringify(detail)).not.toMatch(/solution|Private/);
    expect(detail?.comments).toHaveLength(0);
    await expect(reviewAction(a,{ ...decision(),action:"comment",text:"Solution" })).rejects.toThrow();
  }
});

it("serialises opposing decisions and does not trust an old admin session", async () => {
  await db.update(member).set({ role:"member" }).where(eq(member.userId,reviewer.userId));
  await expect(reviewAction(reviewer,decision())).rejects.toThrow();
  await db.update(member).set({ role:"admin" }).where(eq(member.userId,reviewer.userId));
  const results = await Promise.allSettled([
    reviewAction(head,decision()),
    reviewAction(reviewer,{ ...decision(),action:"changes",text:"Please revise." }),
  ]);
  expect(results.filter(r => r.status === "fulfilled")).toHaveLength(1);
});

it("limits term totals to managers and the department’s own credits", async () => {
  await db.insert(creditEvent).values([[org,3],[org,-1],[second,9]].map(([organizationId,amount]) => ({
    userId:author.userId, organizationId:String(organizationId), amount:Number(amount), reason:"review fixture",
  })));
  expect((await departmentFolders(head)).usage?.credits).toBe(2);
  expect((await departmentFolders(peer)).usage).toBeNull();
});

it("removes access when a member or the author leaves the department", async () => {
  await reviewAction(head,decision());
  await db.update(member).set({ organizationId:second }).where(eq(member.userId,peer.userId));
  expect(await reviewDetail(peer,reviewId)).toBeNull();
  await db.update(member).set({ organizationId:org }).where(eq(member.userId,peer.userId));
  await db.update(member).set({ organizationId:second }).where(eq(member.userId,author.userId));
  expect(await reviewDetail(peer,reviewId)).toBeNull();
  expect((await departmentFolders(head)).items.some(r => r.id === reviewId)).toBe(false);
  await db.update(member).set({ organizationId:org }).where(eq(member.userId,author.userId));
});
