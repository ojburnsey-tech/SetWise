import "server-only";
import { and, desc, eq, gte, lt, ne, sql } from "drizzle-orm";
import * as z from "zod/v4";
import { currentTerm } from "@/lib/credits";
import { db, type DB } from "@/lib/db";
import { creditEvent, paper, paperReview, profile, reviewComment, reviewFolder } from "@/lib/db/app-schema";
import { member } from "@/lib/db/auth-schema";
import { paperTotal, type PaperContent } from "@/lib/papers/types";
import { pupilPaper } from "./copies";
import { digest, recordId, StudioError, writeOnce } from "./papers";

export type TeamActor = { userId: string; organizationId: string };
type Row = typeof paper.$inferSelect;
type Review = typeof paperReview.$inferSelect;
type Member = typeof member.$inferSelect;
type Ready = Row & { content: PaperContent };

const token = z.string().uuid();
const version = z.string().regex(/^[a-f0-9]{64}$/);
const folder = z.object({ token, name: z.string().trim().min(2).max(70).transform(value => value.replace(/\s+/g, " ")) });
const submission = z.object({ token, version, paperId: recordId, folderId: recordId });
const response = z.object({
  token, version, reviewId: recordId, round: z.number().int().positive(),
  action: z.enum(["approve", "changes", "comment"]), audience: z.enum(["review", "team"]),
  question: z.number().int().positive().optional(), text: z.string().trim().max(600),
});

function denied(): never {
  throw new StudioError("This review is unavailable. Reopen your department folders.");
}

function manager(person: Member) {
  return person.role === "owner" || person.role === "admin";
}

async function membership(tx: DB, actor: TeamActor) {
  const [person] = await tx.select().from(member).where(and(
    eq(member.userId, actor.userId), eq(member.organizationId, actor.organizationId),
  )).for("share");
  return person;
}

async function own(tx: DB, userId: string, paperId: string): Promise<Ready> {
  const [row] = await tx.select().from(paper).where(and(
    eq(paper.id,paperId), eq(paper.userId,userId), eq(paper.status,"ready"),
  )).for("update");
  if (!row?.content) denied();
  return { ...row, content: row.content };
}

export function reviewVersion(row: Pick<Row, "title" | "content" | "request" | "demo">) {
  const { subject, unit, level } = row.request;
  return digest([row.title, row.content, subject, unit, level, row.demo]);
}

export async function activeReview(paperId: string, tx: DB = db) {
  const [item] = await tx.select().from(paperReview).where(and(eq(paperReview.paperId,paperId), ne(paperReview.state,"withdrawn")));
  return item ?? null;
}

export async function createFolder(actor: TeamActor, input: z.infer<typeof folder>) {
  const data = folder.parse(input);
  return writeOnce(actor.userId,data.token,["folder",actor.organizationId,data],async tx => {
    const person = await membership(tx,actor);
    if (!person || !manager(person)) denied();
    const [item] = await tx.insert(reviewFolder).values({ organizationId:person.organizationId, name:data.name })
      .onConflictDoNothing().returning({ id:reviewFolder.id });
    if (!item) throw new StudioError("There’s already a folder with that name.");
    return item.id;
  });
}

export async function setPaperShare(actor: { userId: string; organizationId?: string }, paperId: string, shared: boolean, until: Date | null) {
  return db.transaction(async tx => {
    if (shared && (!actor.organizationId || !await membership(tx,{ ...actor, organizationId: actor.organizationId }))) denied();
    await own(tx,actor.userId,paperId);
    if (await activeReview(paperId,tx)) return false;
    await tx.update(paper).set({
      ...(shared ? { organizationId: actor.organizationId } : {}),
      sharedWithDepartment:shared, hideMarkSchemeUntil:until,
    }).where(eq(paper.id,paperId));
    return true;
  });
}

function complete(content: PaperContent) {
  return content.questions.length && content.totalMarks > 0 && paperTotal(content) === content.totalMarks &&
    content.questions.every(q => q.parts.length && q.markScheme.length === q.parts.length &&
      q.parts.every((p,i) => p.label === q.markScheme[i].label && p.marks === q.markScheme[i].marks && q.markScheme[i].guidance.some(line => line.trim())));
}

export async function submitForReview(actor: TeamActor, input: z.infer<typeof submission>) {
  const data = submission.parse(input);
  return writeOnce(actor.userId,data.token,["submit",actor.organizationId,data],async tx => {
    const person = await membership(tx,actor);
    if (!person) denied();
    const [target] = await tx.select().from(reviewFolder).where(and(
      eq(reviewFolder.organizationId,actor.organizationId),eq(reviewFolder.id,data.folderId),
    )).for("share");
    if (!target) denied();
    const row = await own(tx,actor.userId,data.paperId);
    if (reviewVersion(row) !== data.version) throw new StudioError("The paper has changed. Reopen it before submitting.");
    if (!complete(row.content)) throw new StudioError("Check the marks and marking guidance before submitting.");
    const prior = await activeReview(row.id,tx);
    await tx.update(paper).set({ sharedWithDepartment:false }).where(eq(paper.id,row.id));
    if (prior && prior.authorMemberId === person.id) {
      if (target.id !== prior.folderId) throw new StudioError("Withdraw the current submission before moving folders.");
      if (prior.revision === data.version) throw new StudioError("Edit the paper before submitting it again.");
      await tx.update(paperReview).set({
        state:"submitted", revision:data.version, round:prior.round+1, decidedBy:null, updatedAt:new Date(),
      }).where(eq(paperReview.id,prior.id));
      return prior.id;
    }
    if (prior) await tx.update(paperReview).set({ state:"withdrawn", updatedAt:new Date() }).where(eq(paperReview.id,prior.id));
    const [item] = await tx.insert(paperReview).values({
      folderId:target.id, paperId:row.id, authorMemberId:person.id, revision:data.version,
    }).returning({ id:paperReview.id });
    return item.id;
  });
}

export async function withdrawReview(actor: Pick<TeamActor,"userId">, paperId: string, reviewId: string) {
  await db.transaction(async tx => {
    await own(tx,actor.userId,paperId);
    const [item] = await tx.update(paperReview).set({ state:"withdrawn", updatedAt:new Date() })
      .where(and(eq(paperReview.id,reviewId),eq(paperReview.paperId,paperId),ne(paperReview.state,"withdrawn"))).returning();
    if (!item) denied();
  });
}

function access(person: Member, review: Review, row: Row) {
  const owner = row.userId === person.userId;
  const edited = review.revision !== reviewVersion(row);
  if (!owner && (edited || (review.state !== "approved" && !manager(person)))) return null;
  const hidden = !owner && Boolean(row.hideMarkSchemeUntil && row.hideMarkSchemeUntil > new Date());
  const state = edited ? "edited" as const : review.state;
  return {
    state, owner, hidden,
    canDownload: state === "approved",
    canDecide: manager(person) && !owner && !hidden && state === "submitted",
    privateNotes: owner || manager(person),
  };
}

function teamItems(tx: DB, organizationId: string) {
  return tx.select({ item:paperReview, row:paper, folderName:reviewFolder.name, author:profile.displayName })
    .from(paperReview)
    .innerJoin(reviewFolder,and(eq(paperReview.folderId,reviewFolder.id),eq(reviewFolder.organizationId,organizationId)))
    .innerJoin(paper,and(eq(paper.id,paperReview.paperId),eq(paper.status,"ready")))
    .innerJoin(member,and(eq(member.id,paperReview.authorMemberId),eq(member.userId,paper.userId),eq(member.organizationId,organizationId)))
    .leftJoin(profile,eq(profile.userId,paper.userId));
}

export async function departmentFolders(actor: TeamActor) {
  return db.transaction(async tx => {
    const person = await membership(tx,actor);
    if (!person) denied();
    const folders = await tx.select({ id:reviewFolder.id,name:reviewFolder.name }).from(reviewFolder)
      .where(eq(reviewFolder.organizationId,actor.organizationId)).orderBy(reviewFolder.name);
    const rows = await teamItems(tx,actor.organizationId).where(ne(paperReview.state,"withdrawn")).orderBy(desc(paperReview.updatedAt));
    const items = rows.flatMap(({ row, item, author }) => {
      const rights = access(person,item,row);
      if (!rights || !row.content) return [];
      return [{
        id:item.id, folderId:item.folderId, title:row.title, author:author || "Teacher", state:rights.state,
        owner:rights.owner, marks:row.content.totalMarks, updatedAt:item.updatedAt, round:item.round, demo:row.demo,
      }];
    });
    if (!manager(person)) return { folders, items, usage:null };
    const term = currentTerm();
    const [used] = await tx.select({ total:sql<number>`coalesce(sum(${creditEvent.amount}),0)::int` }).from(creditEvent)
      .where(and(eq(creditEvent.organizationId,actor.organizationId),gte(creditEvent.createdAt,term.start),lt(creditEvent.createdAt,term.end)));
    return { folders, items, usage:{
      credits:Number(used.total), term:term.name,
      approved:items.filter(i => i.state === "approved").length,
      waiting:items.filter(i => i.state === "submitted").length,
      changes:items.filter(i => i.state === "changes").length,
    } };
  });
}

async function scopedReview(tx: DB, actor: TeamActor, reviewId: string, write = false) {
  const person = await membership(tx,actor);
  if (!person) return null;
  const query = teamItems(tx,actor.organizationId).where(and(eq(paperReview.id,reviewId),ne(paperReview.state,"withdrawn")));
  const [found] = await (write ? query.for("update",{ of:[paper,paperReview] }) : query);
  if (!found?.row.content) return null;
  const rights = access(person,found.item,found.row);
  return rights ? { ...found, content:found.row.content, rights } : null;
}

function visibleContent(content: PaperContent, title: string, hidden: boolean) {
  const safe = pupilPaper({ ...content, title });
  if (!hidden) safe.questions.forEach((q,i) => {
    q.markScheme = content.questions[i].markScheme;
    q.modelAnswer = content.questions[i].modelAnswer;
  });
  return safe;
}

export async function reviewDetail(actor: TeamActor, reviewId: string) {
  return db.transaction(async tx => {
    const found = await scopedReview(tx,actor,reviewId);
    if (!found) return null;
    const { item, row, content, folderName, author, rights } = found;
    const comments = rights.hidden ? [] : await tx.select({
      id:reviewComment.id, text:reviewComment.text, question:reviewComment.question, createdAt:reviewComment.createdAt,
      name:profile.displayName, round:reviewComment.round, team:reviewComment.team,
    }).from(reviewComment).leftJoin(profile,eq(profile.userId,reviewComment.userId))
      .where(and(eq(reviewComment.reviewId,item.id),rights.privateNotes ? undefined :
        and(eq(reviewComment.team,true),eq(reviewComment.round,item.round)))).orderBy(reviewComment.createdAt,reviewComment.id);
    return {
      ...rights, id:item.id, folderId:item.folderId, folderName, author:author || "Teacher", round:item.round, version:item.revision,
      paperId:rights.owner ? row.id : undefined, title:row.title, demo:row.demo, subject:row.request.subject, level:row.request.level,
      content:visibleContent(content,row.title,rights.hidden), comments,
    };
  });
}

export async function reviewAction(actor: TeamActor, input: z.infer<typeof response>) {
  const data = response.parse(input);
  return writeOnce(actor.userId,data.token,["review",actor.organizationId,data],async tx => {
    const found = await scopedReview(tx,actor,data.reviewId,true);
    if (!found || found.rights.hidden || found.rights.state === "edited" || found.item.revision !== data.version ||
      found.item.round !== data.round || (data.action !== "comment" && !found.rights.canDecide)) denied();
    if ((data.audience === "team") !== (found.item.state === "approved")) {
      throw new StudioError("The comment audience changed. Copy your note before refreshing and check who can see it.");
    }
    if (data.action !== "approve" && !data.text) throw new StudioError("Write a short comment about the paper first.");
    if (data.question && !found.content.questions.some(q => q.number === data.question)) denied();
    if (data.text) {
      if (/\S+@\S+|\b\d[\d -]{8,}\d\b|\b(?:pupil|student)\s+(?:name|number|id|score|mark)\b/i.test(data.text)) {
        throw new StudioError("Keep the comment about the paper. Leave out pupil details and results.");
      }
      await tx.insert(reviewComment).values({
        reviewId:found.item.id, round:data.round, userId:actor.userId, team:found.item.state === "approved", question:data.question, text:data.text,
      });
    }
    if (data.action !== "comment") {
      await tx.update(paperReview).set({
        state:data.action === "approve" ? "approved" : "changes", decidedBy:actor.userId, updatedAt:new Date(),
      }).where(eq(paperReview.id,found.item.id));
    }
    return found.item.id;
  });
}
