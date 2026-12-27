import "server-only";
import { and, count, countDistinct, desc, eq, gt, inArray, isNotNull, isNull, or, sql } from "drizzle-orm";
import * as z from "zod/v4";
import { db, type DB } from "@/lib/db";
import { bankQuestion, networkProfile, networkReport, paper, sharedItem, sharedRecipient } from "@/lib/db/app-schema";
import { user } from "@/lib/db/auth-schema";
import { recordId, StudioError } from "@/lib/studio/papers";
import { checkNetwork, hold, membership } from "./access";
import { blockTeacher, viewTeacher } from "./people";
import { hideItem, receivedItem } from "./sharing";
import { LIMITS, REASONS, type Evidence } from "./types";

const HOUR = 3600000;
const reportFields = z.object({
  kind: z.enum(["profile", "item"]), id: recordId, reason: z.enum(REASONS, "Choose what's wrong"),
  details: z.string().trim().max(1000, "Use up to 1,000 characters"), block: z.boolean(),
});

async function pauseIfNeeded(tx: DB, subjectId: string) {
  const [row] = await tx.select({ n: countDistinct(networkReport.reporterId) }).from(networkReport).where(and(
    eq(networkReport.subjectId, subjectId), eq(networkReport.state, "open"), gt(networkReport.createdAt, new Date(Date.now() - LIMITS.pauseDays * 24 * HOUR)),
  ));
  if (row.n >= LIMITS.pauseReporters) {
    await tx.update(networkProfile).set({ pausedAt: new Date(), pausedBy: "reports" }).where(and(eq(networkProfile.userId, subjectId), isNull(networkProfile.pausedAt)));
  }
  return row.n;
}

export async function sendReport(userId: string, input: z.input<typeof reportFields>) {
  checkNetwork();
  const parsed = reportFields.safeParse(input);
  if (!parsed.success) throw new StudioError(parsed.error.issues[0]?.message ?? "Check the report.");
  const { kind, id, reason, details, block } = parsed.data;
  if (reason === "Something else" && !details) throw new StudioError("Tell us what's wrong.");
  return db.transaction(async tx => {
    await hold(tx, "reports:" + userId);
    const [recent] = await tx.select({ n: count() }).from(networkReport).where(and(eq(networkReport.reporterId, userId), gt(networkReport.createdAt, new Date(Date.now() - HOUR))));
    if (recent.n >= LIMITS.reportsPerHour) throw new StudioError("You've sent several reports. Wait an hour, or email us if it's urgent.");
    const item = kind === "item" ? await receivedItem(userId, id, tx) : null;
    const subjectId = kind === "item" ? item?.senderId : (await viewTeacher(userId, id, tx))?.card.id;
    if (!subjectId) throw new StudioError("That's no longer available. Email us if you still want to report it.");
    const profile = await membership(subjectId, tx);
    const evidence: Evidence = {
      profile: profile ? { name: profile.name, school: profile.school, role: profile.role, area: profile.area, subjects: profile.subjects } : null,
      ...(item ? { title: item.title, payload: item.payload } : {}),
    };
    const [saved] = await tx.insert(networkReport).values({ reporterId: userId, subjectId, itemId: item?.id, reason, details: details || null, evidence }).returning({ id: networkReport.id });
    await hold(tx, "subject:" + subjectId);
    await pauseIfNeeded(tx, subjectId);
    if (item) await hideItem(userId, item.id, tx);
    if (block) await blockTeacher(userId, subjectId, tx);
    return saved.id;
  });
}

const decision = z.object({
  id: recordId, action: z.enum(["dismiss", "uphold"]), removeItem: z.boolean(), pause: z.boolean(),
  note: z.string().trim().min(10, "Write a short reason. The teacher will see it.").max(1000),
});

async function removeItem(tx: DB, itemId: string) {
  await tx.update(sharedItem).set({ removedAt: new Date() }).where(eq(sharedItem.id, itemId));
  await tx.delete(paper).where(or(eq(paper.originShareId, itemId), sql`${paper.content} @> ${JSON.stringify({ questions: [{ sharedFrom: itemId }] })}::jsonb`));
  await tx.delete(bankQuestion).where(eq(bankQuestion.originShareId, itemId));
  await tx.update(sharedRecipient).set({ savedAt: null, savedId: null }).where(eq(sharedRecipient.itemId, itemId));
}

async function liftPause(tx: DB, subjectId: string, by: "reports" | "admin") {
  await tx.update(networkProfile).set({ pausedAt: null, pausedBy: null }).where(and(eq(networkProfile.userId, subjectId), eq(networkProfile.pausedBy, by)));
}

async function people(tx: DB, row: typeof networkReport.$inferSelect) {
  const ids = [row.reporterId, row.subjectId].filter((id): id is string => Boolean(id));
  const rows = ids.length ? await tx.select({ id: user.id, email: user.email }).from(user).where(inArray(user.id, ids)) : [];
  return { reporter: rows.find(r => r.id === row.reporterId)?.email ?? null, subject: rows.find(r => r.id === row.subjectId)?.email ?? null };
}

export async function decideReport(adminId: string, input: z.input<typeof decision>) {
  const parsed = decision.safeParse(input);
  if (!parsed.success) throw new StudioError(parsed.error.issues[0]?.message ?? "Check the decision.");
  const { id, action, note } = parsed.data;
  return db.transaction(async tx => {
    const [row] = await tx.select().from(networkReport).where(eq(networkReport.id, id)).for("update");
    if (row?.state !== "open") throw new StudioError("This report has already been decided.");
    const upheld = action === "uphold";
    const removed = upheld && parsed.data.removeItem && Boolean(row.itemId);
    const paused = upheld && parsed.data.pause && Boolean(row.subjectId);
    if (upheld && !removed && !paused) throw new StudioError("Choose what to do: remove the item, pause the teacher, or both.");
    if (row.subjectId) await hold(tx, "subject:" + row.subjectId);
    await tx.update(networkReport).set({
      state: upheld ? "upheld" : "dismissed", note, removedItem: removed, pausedTeacher: paused, decidedBy: adminId, decidedAt: new Date(),
    }).where(eq(networkReport.id, id));
    if (removed) await removeItem(tx, row.itemId!);
    if (row.subjectId) {
      if (paused) await tx.update(networkProfile).set({ pausedAt: new Date(), pausedBy: "admin" }).where(eq(networkProfile.userId, row.subjectId));
      else if (await pauseIfNeeded(tx, row.subjectId) < LIMITS.pauseReporters) await liftPause(tx, row.subjectId, "reports");
    }
    return { ...await people(tx, row), upheld, removed, paused, note };
  });
}

export async function sendAppeal(userId: string, id: string, text: string) {
  const appeal = z.string().trim().min(10, "Tell us why you think the decision is wrong.").max(1000).safeParse(text);
  if (!appeal.success) throw new StudioError(appeal.error.issues[0]?.message ?? "Check your appeal.");
  const [row] = await db.update(networkReport).set({ appeal: appeal.data, appealedAt: new Date() }).where(and(
    eq(networkReport.id, recordId.parse(id)), eq(networkReport.subjectId, userId), eq(networkReport.state, "upheld"), isNull(networkReport.appealedAt),
  )).returning({ id: networkReport.id });
  if (!row) throw new StudioError("You've already appealed, or this decision can't be appealed.");
}

export async function decideAppeal(id: string, accept: boolean, text: string) {
  const note = z.string().trim().min(10, "Write a short reason. The teacher will see it.").max(1000).safeParse(text);
  if (!note.success) throw new StudioError(note.error.issues[0]?.message ?? "Check the decision.");
  return db.transaction(async tx => {
    const [row] = await tx.select().from(networkReport).where(eq(networkReport.id, recordId.parse(id))).for("update");
    if (row?.state !== "upheld" || !row.appealedAt || row.appealDecidedAt) throw new StudioError("This appeal has already been decided.");
    await tx.update(networkReport).set({ state: accept ? "overturned" : "upheld", appealNote: note.data, appealDecidedAt: new Date() }).where(eq(networkReport.id, row.id));
    if (accept) {
      const others = await tx.select().from(networkReport).where(and(eq(networkReport.state, "upheld"), or(
        row.subjectId ? eq(networkReport.subjectId, row.subjectId) : undefined, row.itemId ? eq(networkReport.itemId, row.itemId) : undefined,
      )));
      if (row.removedItem && row.itemId && !others.some(r => r.itemId === row.itemId && r.removedItem)) {
        await tx.update(sharedItem).set({ removedAt: null }).where(eq(sharedItem.id, row.itemId));
      }
      if (row.pausedTeacher && row.subjectId && !others.some(r => r.subjectId === row.subjectId && r.pausedTeacher)) await liftPause(tx, row.subjectId, "admin");
    }
    return { ...await people(tx, row), accept, note: note.data };
  });
}

export async function decisionsAbout(userId: string) {
  return db.select({
    id: networkReport.id, reason: networkReport.reason, state: networkReport.state, note: networkReport.note, removed: networkReport.removedItem, paused: networkReport.pausedTeacher,
    title: sql<string | null>`${networkReport.evidence}->>'title'`, decidedAt: networkReport.decidedAt, appealedAt: networkReport.appealedAt, appealNote: networkReport.appealNote,
  }).from(networkReport).where(and(eq(networkReport.subjectId, userId), inArray(networkReport.state, ["upheld", "overturned"]))).orderBy(desc(networkReport.decidedAt)).limit(20);
}

export async function reportQueue() {
  const waiting = or(eq(networkReport.state, "open"), and(eq(networkReport.state, "upheld"), isNotNull(networkReport.appealedAt), isNull(networkReport.appealDecidedAt)));
  return db.select({ report: networkReport, pausedAt: networkProfile.pausedAt }).from(networkReport)
    .leftJoin(networkProfile, eq(networkProfile.userId, networkReport.subjectId)).where(waiting).orderBy(networkReport.createdAt).limit(50);
}
