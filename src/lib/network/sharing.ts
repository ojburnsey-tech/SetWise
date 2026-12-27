import "server-only";
import { and, count, desc, eq, gt, inArray, isNull } from "drizzle-orm";
import * as z from "zod/v4";
import { db, type DB } from "@/lib/db";
import { bankQuestion, departmentSettings, networkProfile, paper, paperVersion, sharedItem, sharedRecipient, teacherConnection } from "@/lib/db/app-schema";
import { member } from "@/lib/db/auth-schema";
import type { PaperContent, Question } from "@/lib/papers/types";
import { pupilPaper, pupilPart } from "@/lib/studio/copies";
import { digest, recordId, StudioError, writeOnce } from "@/lib/studio/papers";
import { activeMember, blocked, checkNetwork, hold, membership, outsideOff } from "./access";
import { addedAddress, LIMITS, pairOf, payloadContent, type SharedPayload } from "./types";

const DAY = 86400000;

const sending = z.object({
  kind: z.enum(["paper", "question"]),
  id: recordId,
  version: z.string().regex(/^[a-f0-9]{64}$/),
  answers: z.boolean(),
  recipients: z.array(recordId).min(1, "Choose at least one teacher").max(LIMITS.recipients, `Send to up to ${LIMITS.recipients} teachers at a time`),
  token: z.string().uuid(),
});

function cleanQuestion(q: Question): Question {
  return { ...q, parts: q.parts.map(pupilPart) };
}

function cleanContent(content: PaperContent, title: string, answers: boolean): PaperContent {
  const shared = pupilPaper({ ...content, title });
  if (!answers) return shared;
  return { ...shared, questions: content.questions.map(cleanQuestion) };
}

type Source = { title: string; version: string; organizationId: string | null; payload: SharedPayload; hasAnswers: boolean };

export async function shareSource(userId: string, kind: "paper" | "question", id: string, answers = true, tx: DB = db): Promise<Source | null> {
  recordId.parse(id);
  if (kind === "question") {
    const [row] = await tx.select().from(bankQuestion).where(and(eq(bankQuestion.id, id), eq(bankQuestion.userId, userId)));
    if (!row) return null;
    if (row.originShareId) throw new StudioError("Another teacher sent you this, so it can't be passed on.");
    if (addedAddress("", payloadContent({ kind, snapshot: row.snapshot }))) throw new StudioError("This question has a web address in it, so it can't be sent. Take the address out on the paper, then save the question again.");
    const { question, ...rest } = row.snapshot;
    const topic = question.topic || question.parts[0]?.topic || "Question";
    return {
      title: `${topic} question`, version: digest([row.snapshot]), organizationId: null, hasAnswers: true,
      payload: { kind, snapshot: { ...rest, question: cleanQuestion(question) } },
    };
  }
  const [row] = await tx.select().from(paper).where(and(eq(paper.id, id), eq(paper.userId, userId), eq(paper.status, "ready")));
  if (!row?.content) return null;
  if (row.originShareId) throw new StudioError("Another teacher sent you this, so it can't be passed on.");
  const [first] = await tx.select({ content: paperVersion.content }).from(paperVersion)
    .where(and(eq(paperVersion.paperId, id), eq(paperVersion.byUser, false))).orderBy(paperVersion.createdAt).limit(1);
  if (addedAddress(row.title, row.content, first?.content)) throw new StudioError("Take the web address out of the paper before you send it.");
  const { board, subject, level, unit, topics, kind: type, minutes, marks, includeModelAnswers } = row.request;
  const hasAnswers = row.content.questions.some(q => q.markScheme.length > 0);
  return {
    title: row.title, version: digest([row.title, row.content]), organizationId: row.organizationId, hasAnswers,
    payload: {
      kind, variant: row.variant, demo: row.demo, content: cleanContent(row.content, row.title, answers && hasAnswers),
      request: { board, subject, level, unit, topics, kind: type, minutes, marks, includeModelAnswers: answers && hasAnswers && includeModelAnswers },
    },
  };
}

async function departmentOf(userId: string, tx: DB) {
  const [row] = await tx.select({ id: member.organizationId }).from(member).where(eq(member.userId, userId));
  return row?.id ?? null;
}

async function closedTo(tx: DB, organizationIds: (string | null)[], recipientId: string) {
  const theirs = await departmentOf(recipientId, tx);
  for (const id of new Set(organizationIds)) if (id && id !== theirs && await outsideOff(id, tx)) return true;
  return false;
}

export async function sharingOff(userId: string, sourceOrg: string | null) {
  return await outsideOff(await departmentOf(userId, db)) || await outsideOff(sourceOrg);
}

export async function sendCopy(userId: string, input: z.input<typeof sending>) {
  checkNetwork();
  const parsed = sending.safeParse(input);
  if (!parsed.success) throw new StudioError(parsed.error.issues[0]?.message ?? "Check your choices.");
  const data = { ...parsed.data, recipients: [...new Set(parsed.data.recipients)].sort() };
  return writeOnce(userId, data.token, data, async tx => {
    await hold(tx, userId);
    await activeMember(userId, tx);
    const source = await shareSource(userId, data.kind, data.id, data.answers, tx);
    if (!source || source.version !== data.version) throw new StudioError("This has changed since you opened it. Refresh and check the preview.");
    const pairs = data.recipients.map(id => pairOf(userId, id));
    const connections = await tx.select({ id: teacherConnection.id }).from(teacherConnection)
      .where(and(inArray(teacherConnection.pairKey, pairs), eq(teacherConnection.state, "accepted"))).orderBy(teacherConnection.id).for("share");
    if (connections.length !== pairs.length) throw new StudioError("One of those teachers is no longer connected to you. Refresh and choose again.");
    const own = await departmentOf(userId, tx);
    for (const id of data.recipients) {
      if (await closedTo(tx, [own, source.organizationId], id)) throw new StudioError("Your department has switched off sharing with other schools. Ask your head of department.");
    }
    const [today] = await tx.select({ n: count() }).from(sharedItem).where(and(eq(sharedItem.senderId, userId), gt(sharedItem.createdAt, new Date(Date.now() - DAY))));
    if (today.n >= LIMITS.sendsPerDay) throw new StudioError(`You can send ${LIMITS.sendsPerDay} things a day. Try again tomorrow.`);
    const [item] = await tx.insert(sharedItem).values({
      senderId: userId, organizationId: source.organizationId ?? own, title: source.title, payload: source.payload,
      answers: data.kind === "question" || (data.answers && source.hasAnswers),
    }).returning({ id: sharedItem.id });
    await tx.insert(sharedRecipient).values(data.recipients.map(id => ({ itemId: item.id, userId: id })));
    return item.id;
  });
}

type Item = typeof sharedItem.$inferSelect;
type Receipt = typeof sharedRecipient.$inferSelect;

async function someClosed(tx: DB) {
  const [row] = await tx.select({ id: departmentSettings.organizationId }).from(departmentSettings).where(eq(departmentSettings.outsideSharing, false)).limit(1);
  return Boolean(row);
}

async function readable(tx: DB, item: Item, receipt: Receipt, senderPaused: boolean, check: boolean) {
  if (item.removedAt || receipt.hiddenAt) return false;
  if (receipt.savedAt) return true;
  return !senderPaused && !(check && await closedTo(tx, [item.organizationId, await departmentOf(item.senderId, tx)], receipt.userId));
}

const received = (tx: DB) => tx.select({ item: sharedItem, receipt: sharedRecipient, from: networkProfile.name, pausedAt: networkProfile.pausedAt }).from(sharedRecipient)
  .innerJoin(sharedItem, eq(sharedItem.id, sharedRecipient.itemId)).leftJoin(networkProfile, eq(networkProfile.userId, sharedItem.senderId));

export async function receivedItems(userId: string) {
  checkNetwork();
  const rows = await received(db).where(and(eq(sharedRecipient.userId, userId), isNull(sharedRecipient.hiddenAt), isNull(sharedItem.removedAt))).orderBy(desc(sharedItem.createdAt)).limit(100);
  const check = await someClosed(db);
  const visible = await Promise.all(rows.map(row => readable(db, row.item, row.receipt, Boolean(row.pausedAt), check)));
  return rows.filter((_, i) => visible[i]).map(({ item, receipt, from }) => ({
    id: item.id, title: item.title, kind: item.payload.kind, from: from ?? "A teacher", answers: item.answers, sentAt: item.createdAt, saved: Boolean(receipt.savedAt),
  }));
}

export async function receivedItem(userId: string, id: string, tx: DB = db) {
  checkNetwork();
  recordId.parse(id);
  const [row] = await received(tx).where(and(eq(sharedRecipient.userId, userId), eq(sharedRecipient.itemId, id)));
  if (!row || !await readable(tx, row.item, row.receipt, Boolean(row.pausedAt), true)) return null;
  const { item, receipt, from } = row;
  return { id: item.id, title: item.title, senderId: item.senderId, from: from ?? "A teacher", answers: item.answers, sentAt: item.createdAt, payload: item.payload, content: { ...payloadContent(item.payload), title: item.title }, savedAt: receipt.savedAt, savedId: receipt.savedId };
}

export async function saveCopy(userId: string, id: string) {
  checkNetwork();
  return db.transaction(async tx => {
    const [receipt] = await tx.select().from(sharedRecipient).where(and(eq(sharedRecipient.userId, userId), eq(sharedRecipient.itemId, recordId.parse(id)))).for("update");
    const found = receipt ? await receivedItem(userId, id, tx) : null;
    if (!found) throw new StudioError("This is no longer available.");
    const { payload } = found;
    if (receipt.savedId) {
      const table = payload.kind === "paper" ? paper : bankQuestion;
      const [kept] = await tx.select({ id: table.id }).from(table).where(and(eq(table.id, receipt.savedId), eq(table.userId, userId)));
      if (kept) return { kind: payload.kind, id: kept.id };
    }
    let savedId: string;
    if (payload.kind === "paper") {
      const { content, request, variant, demo } = payload;
      const [created] = await tx.insert(paper).values({
        userId, title: found.title, kind: request.kind, request, content, variant, demo, status: "ready", originShareId: id,
      }).returning({ id: paper.id });
      await tx.insert(paperVersion).values({ paperId: created.id, content, label: "Saved from another teacher", byUser: true });
      savedId = created.id;
    } else {
      const { snapshot } = payload;
      const fingerprint = digest(snapshot);
      await tx.insert(bankQuestion).values({ userId, snapshot, fingerprint, tags: [], originShareId: id }).onConflictDoNothing();
      const [kept] = await tx.select({ id: bankQuestion.id }).from(bankQuestion).where(and(eq(bankQuestion.userId, userId), eq(bankQuestion.fingerprint, fingerprint)));
      savedId = kept.id;
    }
    await tx.update(sharedRecipient).set({ savedAt: new Date(), savedId }).where(and(eq(sharedRecipient.userId, userId), eq(sharedRecipient.itemId, id)));
    return { kind: payload.kind, id: savedId };
  });
}

export async function hideItem(userId: string, id: string, tx: DB = db) {
  await tx.update(sharedRecipient).set({ hiddenAt: new Date() }).where(and(eq(sharedRecipient.userId, userId), eq(sharedRecipient.itemId, recordId.parse(id))));
}

export async function sentItems(userId: string) {
  checkNetwork();
  const items = await db.select({ id: sharedItem.id, title: sharedItem.title, answers: sharedItem.answers, sentAt: sharedItem.createdAt, removedAt: sharedItem.removedAt })
    .from(sharedItem).where(eq(sharedItem.senderId, userId)).orderBy(desc(sharedItem.createdAt)).limit(50);
  if (!items.length) return [];
  const names = await db.select({ itemId: sharedRecipient.itemId, name: networkProfile.name }).from(sharedRecipient)
    .innerJoin(networkProfile, eq(networkProfile.userId, sharedRecipient.userId)).where(inArray(sharedRecipient.itemId, items.map(item => item.id))).orderBy(networkProfile.name);
  return items.map(({ removedAt, ...item }) => ({ ...item, removed: Boolean(removedAt), to: names.filter(row => row.itemId === item.id).map(row => row.name) }));
}

export async function takeBackItem(userId: string, id: string) {
  recordId.parse(id);
  await db.transaction(async tx => {
    const [item] = await tx.select().from(sharedItem).where(and(eq(sharedItem.id, id), eq(sharedItem.senderId, userId))).for("update");
    if (!item) throw new StudioError("That's no longer available.");
    await tx.delete(sharedRecipient).where(and(eq(sharedRecipient.itemId, id), isNull(sharedRecipient.savedAt)));
  });
}

export async function canReceive(userId: string, id: string) {
  const row = await membership(id);
  return Boolean(row?.emails) && !await blocked(userId, id);
}
