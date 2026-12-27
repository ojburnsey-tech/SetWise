import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import { SAMPLE_PAPER } from "@/lib/sample-paper";

vi.mock("server-only", () => ({}));
const session = vi.hoisted(() => ({ current: vi.fn(), department: vi.fn() }));
vi.mock("@/lib/session", () => ({ getSession: session.current, getDepartment: session.department }));
const { GET } = await import("@/app/api/reviews/[id]/file/route");
const { db, dbReady } = await import("@/lib/db");
const { user, organization, member } = await import("@/lib/db/auth-schema");
const { creditEvent, departmentSettings, paper, paperReview, reviewComment, template } = await import("@/lib/db/app-schema");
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
const decision = () => ({ reviewId, round: 1, version, audience:"review" as const, action: "approve" as const, token: token(), text: "" });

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
  await reviewAction(peer,{ ...decision(),round:2,action:"comment",audience:"team",text:"Good mix of tasks." });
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
    await expect(reviewAction(a,{ ...decision(),action:"comment",audience:"team",text:"Solution" })).rejects.toThrow();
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

it("does not turn a private note into a team post if another admin approved while typing", async () => {
  const note = { ...decision(), action:"comment" as const, text:"Reviewers only.", audience:"review" as const };
  await reviewAction(head,decision());
  await expect(reviewAction(reviewer,note)).rejects.toThrow();
  expect(JSON.stringify(await reviewDetail(peer,reviewId))).not.toContain("Reviewers only.");
});

it("enforces approval, revision, answer holds and withdrawal at the file endpoint", async () => {
  const fetchFile = (what: string, v = version) => GET(new Request("http://localhost/api/reviews/" + reviewId + "/file?format=docx&what=" + what + "&round=1&v=" + v), {
    params:Promise.resolve({ id:reviewId }),
  });
  session.current.mockResolvedValue(null);
  expect((await fetchFile("paper")).status).toBe(401);
  session.current.mockResolvedValue({ user:{ id:peer.userId } });
  session.department.mockResolvedValue({ org:{ id:org } });
  expect((await fetchFile("paper")).status).toBe(404);
  expect((await fetchFile("marking")).status).toBe(404);
  await reviewAction(head,decision());
  expect((await fetchFile("paper","stale")).status).toBe(409);
  const answers = await fetchFile("markscheme");
  expect(answers.status).toBe(200);
  expect(answers.headers.get("cache-control")).toContain("no-store");
  const { strFromU8, unzipSync } = await import("fflate");
  const xml = async (response: Response) => strFromU8(unzipSync(new Uint8Array(await response.arrayBuffer()))["word/document.xml"]);
  expect(await xml(answers)).toContain("Private solution");
  await db.update(paper).set({ hideMarkSchemeUntil:new Date(Date.now()+86400000) }).where(eq(paper.id,paperId));
  expect((await fetchFile("markscheme")).status).toBe(404);
  const blank = await xml(await fetchFile("marking"));
  expect(blank).toContain("Feedback sheet");
  expect(blank).not.toMatch(/Private|turnover|Ballyrowan/);
  expect(await xml(await fetchFile("both"))).not.toMatch(/Private solution|Private earlier wording/);
  await db.update(paper).set({ title:"Private" }).where(eq(paper.id,paperId));
  expect((await fetchFile("paper")).status).toBe(404);
  expect((await fetchFile("marking")).status).toBe(404);
  await withdrawReview(author,paperId,reviewId);
  expect((await fetchFile("paper")).status).toBe(404);
  expect((await fetchFile("marking")).status).toBe(404);
},30000);

it("exports the teacher’s own bank, decisions and comments without a colleague’s notes", async () => {
  const { studioArchive } = await import("@/lib/studio/archive");
  await reviewAction(head,{ ...decision(),action:"comment",text:"Reviewer’s note." });
  await reviewAction(author,{ ...decision(),action:"comment",text:"Author’s note." });
  await reviewAction(head,decision());
  const record = await studioArchive(author.userId);
  expect(record.submissions.some(r => r.id === reviewId)).toBe(true);
  expect(JSON.stringify(record)).toContain("Author’s note.");
  expect(JSON.stringify(record)).not.toContain("Reviewer’s note.");
  const decisions = await studioArchive(head.userId);
  expect(decisions.decisions.some(r => r.id === reviewId)).toBe(true);
  expect(JSON.stringify(decisions)).not.toContain("Author’s note.");
  const empty = await studioArchive(stranger.userId);
  expect(empty).toEqual({ bank:[], submissions:[], comments:[], decisions:[] });
});

it("counts the current term's anonymous receipt from a teacher who left", async () => {
  const { operation } = await import("@/lib/db/app-schema");
  const { currentMonth } = await import("@/lib/credits");
  const before = (await departmentFolders(head)).usage!.credits;
  await db.insert(operation).values({ key:token(),state:"closed-pool",units:4,externalId:org,expiresAt:currentMonth().end });
  expect((await departmentFolders(head)).usage!.credits).toBe(before+4);
});

it("checks ownership, version and paper status for a blank pack even with the link", async () => {
  const { GET: download } = await import("@/app/api/papers/[id]/marking/route");
  const { digest } = await import("@/lib/studio/papers");
  const [item] = await db.select().from(paper).where(eq(paper.id, paperId));
  const key = digest([item.title, item.content, item.variant]);
  const request = (v = key, part = "marks") => download(new Request("http://localhost/api/papers/" + paperId + "/marking?format=docx&what=both&v=" + v + "&part=" + part), {
    params: Promise.resolve({ id: paperId }),
  });
  session.current.mockResolvedValue(null);
  expect((await request()).status).toBe(401);
  session.current.mockResolvedValue({ user: { id: peer.userId } });
  session.department.mockResolvedValue({ org: { id: org } });
  await expect(request()).rejects.toThrow(/404/);
  session.current.mockResolvedValue({ user: { id: author.userId } });
  expect((await request("wrong")).status).toBe(409);
  expect((await request(key,"answers")).status).toBe(400);
  const data = await request();
  expect(data.status).toBe(200);
  expect(data.headers.get("cache-control")).toContain("no-store");
  const { strFromU8, unzipSync } = await import("fflate");
  const xml = strFromU8(unzipSync(new Uint8Array(await data.arrayBuffer()))["word/document.xml"]);
  expect(xml).toContain("Mark sheet");
  expect(xml).not.toMatch(/Private|Feedback sheet|turnover|Ballyrowan/);
  await db.update(paper).set({ title: "Updated paper" }).where(eq(paper.id, paperId));
  expect((await request()).status).toBe(409);
  await db.update(paper).set({ status: "failed" }).where(eq(paper.id, paperId));
  expect((await request()).status).toBe(404);
}, 30000);

it("prints an approved paper in the author's design with the department's name", async () => {
  await db.insert(departmentSettings).values({ organizationId: org, schoolName: "Lagan Example College" }).onConflictDoUpdate({ target: departmentSettings.organizationId, set: { schoolName: "Lagan Example College" } });
  const [design] = await db.insert(template).values({ userId: author.userId, name: "House style", headingFont: "Lora", bodyFont: "Lora", accent: "#7a1f3d" }).returning();
  await db.update(paper).set({ templateId: design.id }).where(eq(paper.id, paperId));
  await reviewAction(head, decision());
  session.current.mockResolvedValue({ user: { id: peer.userId } });
  session.department.mockResolvedValue({ org: { id: org } });
  const response = await GET(new Request("http://localhost/api/reviews/" + reviewId + "/file?format=docx&what=paper&round=1&v=" + version), { params: Promise.resolve({ id: reviewId }) });
  expect(response.status).toBe(200);
  const { strFromU8, unzipSync } = await import("fflate");
  const parts = unzipSync(new Uint8Array(await response.arrayBuffer()));
  const text = Object.entries(parts).filter(([name]) => name.endsWith(".xml")).map(([, bytes]) => strFromU8(bytes)).join("");
  expect(text).toContain("Lagan Example College");
  expect(text).toMatch(/7a1f3d/i);
  expect(text).not.toMatch(/Private solution|Private earlier wording/);
}, 30000);

it("removes folders, decisions and comments with the department and keeps the teacher's paper", async () => {
  const closing = token();
  await db.insert(organization).values({ id: closing, name: "Closing", slug: closing, createdAt: new Date() });
  const [writer, lead] = [actor(closing), actor(closing)];
  for (const [person, role] of [[writer, "member"], [lead, "owner"]] as const) {
    await db.insert(user).values({ id: person.userId, name: "Teacher", email: token() + "@example.invalid" });
    await db.insert(member).values({ id: token(), ...person, role, createdAt: new Date() });
  }
  const folder = await createFolder(lead, { name: "Closing folder", token: token() });
  const [source] = await db.select().from(paper).where(eq(paper.id, paperId));
  const [own] = await db.insert(paper).values({ userId: writer.userId, status: "ready", kind: "class-test", title: "Mine", content: source.content, request: source.request }).returning();
  const key = reviewVersion(own);
  const review = await submitForReview(writer, { paperId: own.id, folderId: folder, version: key, token: token() });
  await reviewAction(lead, { reviewId: review, round: 1, version: key, audience: "review", action: "changes", token: token(), text: "Check question one" });
  await db.delete(organization).where(eq(organization.id, closing));
  expect(await db.select().from(paperReview).where(eq(paperReview.id, review))).toEqual([]);
  expect(await db.select().from(reviewComment).where(eq(reviewComment.reviewId, review))).toEqual([]);
  expect(await db.select().from(paper).where(eq(paper.id, own.id))).toHaveLength(1);
});

it("requires fresh approval after changing marking guidance, even after immediate undo", async () => {
  const { draftFor } = await import("@/lib/studio/editing");
  const { editorVersion, revisePaper } = await import("@/lib/studio/revise");
  await reviewAction(head, decision());
  expect((await reviewDetail(peer, reviewId))?.canDownload).toBe(true);
  const [row] = await db.select().from(paper).where(eq(paper.id, paperId));
  const draft = draftFor(row.content!.questions[0]);
  draft.parts[0].guidance[0] = "Use an appropriate formula [1].";
  const result = await revisePaper(author.userId, {
    id: paperId, token: token(), version: editorVersion(row), edit: { kind: "edit", number: 1, draft },
  });
  expect(await reviewDetail(peer, reviewId)).toBeNull();
  await revisePaper(author.userId, {
    id: paperId, token: token(), version: result.version, edit: { kind: "restore", previous: result.previous },
  });
  expect((await reviewDetail(author, reviewId))?.state).toBe("edited");
  expect(await reviewDetail(peer, reviewId)).toBeNull();
  expect(await submitForReview(author, submit())).toBe(reviewId);
  expect((await reviewDetail(head, reviewId))?.state).toBe("submitted");
});
