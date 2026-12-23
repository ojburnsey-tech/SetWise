import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, asc, count, eq, gt, inArray, isNull, ne, notInArray, or, sql } from "drizzle-orm";
import * as z from "zod/v4";
import { db, type DB } from "@/lib/db";
import { connectLink, networkProfile, shareList, shareListMember, teacherBlock, teacherConnection } from "@/lib/db/app-schema";
import { recordId, StudioError } from "@/lib/studio/papers";
import { subjectLevelOptions } from "@/lib/subject-options";
import { activeMember, blocked, checkNetwork, connectionOf, dropUnsaved, hold, holdPair, membership } from "./access";
import { AREAS, LIMITS, pairOf, plainText, ROLES, type Card } from "./types";

const DAY = 86400000;
const SUBJECTS = new Set(subjectLevelOptions().map(o => o.value));
const tidy = (value: string) => value.trim().replace(/\s+/g, " ");
const optional = (value: unknown) => (typeof value === "string" && value.trim() ? value : undefined);

const details = z.object({
  name: z.string().transform(tidy).pipe(z.string().min(2, "Enter your name").max(60, "Use a shorter name").regex(/^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u, "Use only letters in your name").refine(plainText, "Leave web addresses out of your name")),
  school: z.string().transform(tidy).pipe(z.string().max(80, "Use a shorter school name").regex(/^[\p{L}\p{M}\d .,'’&()-]+$/u, "Use only letters and numbers in the school name").refine(plainText, "Leave contact details out of the school name")).optional(),
  role: z.enum(ROLES).optional(),
  area: z.enum(AREAS).optional(),
  subjects: z.array(z.string().refine(value => SUBJECTS.has(value))).max(12, "Choose up to 12 subjects"),
  listed: z.boolean(),
  emails: z.boolean(),
  confirmed: z.boolean(),
});

export async function saveMembership(userId: string, input: Record<string, unknown>) {
  checkNetwork();
  const parsed = details.safeParse({ ...input, school: optional(input.school), role: optional(input.role), area: optional(input.area) });
  if (!parsed.success) throw new StudioError(parsed.error.issues[0]?.message ?? "Check your details.");
  const { confirmed, ...values } = parsed.data;
  if (values.listed && !values.subjects.length) throw new StudioError("Choose at least one subject to switch your profile on.");
  await db.transaction(async tx => {
    await hold(tx, userId);
    const existing = await membership(userId, tx);
    if (!existing && !confirmed) throw new StudioError("Confirm that you're 18 or over and work or train in education.");
    if (existing?.pausedAt && (values.listed || values.name !== existing.name || (values.school ?? null) !== existing.school)) {
      throw new StudioError("You can't change your name or school, or show your profile, while your sharing is paused.");
    }
    const row = { ...values, school: values.school ?? null, role: values.role ?? null, area: values.area ?? null };
    if (existing) await tx.update(networkProfile).set(row).where(eq(networkProfile.userId, userId));
    else await tx.insert(networkProfile).values({ userId, ...row, confirmedAt: new Date() });
  });
}

const cardFields = {
  id: networkProfile.userId, name: networkProfile.name, school: networkProfile.school,
  role: networkProfile.role, area: networkProfile.area, subjects: networkProfile.subjects,
};
type Full = Card & { listed: boolean };

function shown({ listed, ...card }: Full): Card {
  return listed ? card : { id: card.id, name: card.name, school: null, role: null, area: null, subjects: [] };
}

async function cards(ids: string[], tx: DB = db) {
  if (!ids.length) return new Map<string, Card>();
  const rows = await tx.select({ ...cardFields, listed: networkProfile.listed }).from(networkProfile).where(inArray(networkProfile.userId, ids));
  return new Map(rows.map(row => [row.id, shown(row)]));
}

const search = z.object({
  q: z.string().trim().max(60).catch(""),
  subject: z.string().refine(value => SUBJECTS.has(value)).optional().catch(undefined),
  area: z.enum(AREAS).optional().catch(undefined),
});

export async function findTeachers(userId: string, input: Record<string, unknown>): Promise<Card[] | null> {
  checkNetwork();
  const me = await membership(userId);
  if (!me?.listed || me.pausedAt) return null;
  const { q, subject, area } = search.parse(input);
  if (q.length < 2 && !subject && !area) return [];
  return db.select(cardFields).from(networkProfile).where(and(
    eq(networkProfile.listed, true), isNull(networkProfile.pausedAt), ne(networkProfile.userId, userId),
    q.length >= 2 ? sql`${networkProfile.name} ilike ${"%" + q.replace(/[\\%_]/g, "\\$&") + "%"}` : undefined,
    area ? eq(networkProfile.area, area) : undefined,
    subject ? sql`${networkProfile.subjects} ? ${subject}` : undefined,
    notInArray(networkProfile.userId, db.select({ id: teacherBlock.blockedId }).from(teacherBlock).where(eq(teacherBlock.blockerId, userId))),
    notInArray(networkProfile.userId, db.select({ id: teacherBlock.blockerId }).from(teacherBlock).where(eq(teacherBlock.blockedId, userId))),
  )).orderBy(asc(sql`lower(${networkProfile.name})`), networkProfile.userId).limit(50);
}

export type Standing = "none" | "connected" | "asked" | "asking";

export async function viewTeacher(viewerId: string, id: string, tx: DB = db): Promise<{ card: Card; standing: Standing } | null> {
  checkNetwork();
  recordId.parse(id);
  if (viewerId === id || await blocked(viewerId, id, tx)) return null;
  const [row] = await tx.select({ ...cardFields, listed: networkProfile.listed, pausedAt: networkProfile.pausedAt }).from(networkProfile).where(eq(networkProfile.userId, id));
  if (!row) return null;
  const { pausedAt, ...full } = row;
  const link = await connectionOf(viewerId, id, tx);
  const standing: Standing = link?.state === "accepted" ? "connected" : link?.state === "pending" ? (link.requesterId === viewerId ? "asked" : "asking") : "none";
  if (standing === "none") {
    const viewer = await membership(viewerId, tx);
    if (!full.listed || pausedAt || !viewer?.listed || viewer.pausedAt) return null;
  }
  return { card: shown(full), standing };
}

export async function askToConnect(userId: string, id: string) {
  checkNetwork();
  recordId.parse(id);
  return db.transaction(async tx => {
    await hold(tx, userId);
    await holdPair(tx, userId, id);
    const me = await activeMember(userId, tx);
    if (!me.listed) throw new StudioError("Switch your own profile on before you send a request.");
    const target = await viewTeacher(userId, id, tx);
    if (!target) throw new StudioError("That teacher isn't available.");
    if (target.standing === "connected") throw new StudioError("You're already connected.");
    if (target.standing === "asked") throw new StudioError("You've already asked. They haven't answered yet.");
    if (target.standing === "asking") throw new StudioError("They've already asked you. Accept their request in Teachers.");
    const now = new Date();
    const earlier = await connectionOf(userId, id, tx);
    if (earlier?.decidedAt) {
      const days = earlier.decidedBy === userId ? (earlier.state === "cancelled" ? LIMITS.cancelDays : 0) : earlier.state === "cancelled" ? 0 : LIMITS.cooldownDays;
      if (earlier.decidedAt > new Date(now.getTime() - days * DAY)) throw new StudioError("You can't ask this teacher at the moment.");
    }
    const [today] = await tx.select({ n: count() }).from(teacherConnection)
      .where(and(eq(teacherConnection.requesterId, userId), gt(teacherConnection.requestedAt, new Date(now.getTime() - DAY))));
    const [waiting] = await tx.select({ n: count() }).from(teacherConnection)
      .where(and(eq(teacherConnection.requesterId, userId), eq(teacherConnection.state, "pending")));
    if (today.n >= LIMITS.requestsPerDay) throw new StudioError(`You can ask up to ${LIMITS.requestsPerDay} teachers a day. Try again tomorrow.`);
    if (waiting.n >= LIMITS.waiting) throw new StudioError(`You have ${LIMITS.waiting} requests waiting. Withdraw one first.`);
    const values = { requesterId: userId, recipientId: id, state: "pending" as const, requestedAt: now, decidedAt: null, decidedBy: null };
    await tx.insert(teacherConnection).values({ pairKey: pairOf(userId, id), ...values })
      .onConflictDoUpdate({ target: teacherConnection.pairKey, set: values });
    return { name: me.name };
  });
}

export async function answerConnection(userId: string, id: string, accept: boolean) {
  checkNetwork();
  recordId.parse(id);
  await db.transaction(async tx => {
    await holdPair(tx, userId, id);
    const row = await connectionOf(userId, id, tx);
    if (row?.state !== "pending" || row.recipientId !== userId || (accept && await blocked(userId, id, tx))) throw new StudioError("That request is no longer waiting.");
    if (accept) await activeMember(userId, tx);
    await tx.update(teacherConnection).set({ state: accept ? "accepted" : "declined", decidedAt: new Date(), decidedBy: userId }).where(eq(teacherConnection.id, row.id));
  });
}

async function leaveLists(tx: DB, ownerId: string, memberId: string) {
  await tx.delete(shareListMember).where(and(
    eq(shareListMember.userId, memberId),
    inArray(shareListMember.listId, tx.select({ id: shareList.id }).from(shareList).where(eq(shareList.ownerId, ownerId))),
  ));
}

async function part(tx: DB, a: string, b: string) {
  await dropUnsaved(tx, a, b);
  await dropUnsaved(tx, b, a);
  await leaveLists(tx, a, b);
  await leaveLists(tx, b, a);
}

export async function endConnection(userId: string, id: string) {
  recordId.parse(id);
  await db.transaction(async tx => {
    await holdPair(tx, userId, id);
    const row = await connectionOf(userId, id, tx);
    if (row?.state !== "accepted" && !(row?.state === "pending" && row.requesterId === userId)) return;
    await tx.update(teacherConnection).set({ state: row.state === "pending" ? "cancelled" : "ended", decidedAt: new Date(), decidedBy: userId }).where(eq(teacherConnection.id, row.id));
    await part(tx, userId, id);
  });
}

export async function blockTeacher(userId: string, id: string, within?: DB) {
  recordId.parse(id);
  if (userId === id) return;
  const work = async (tx: DB) => {
    await holdPair(tx, userId, id);
    if (!await membership(id, tx)) return;
    const row = await connectionOf(userId, id, tx);
    if (row && ["accepted", "pending"].includes(row.state)) {
      await tx.update(teacherConnection).set({ state: "ended", decidedAt: new Date(), decidedBy: userId }).where(eq(teacherConnection.id, row.id));
    }
    await part(tx, userId, id);
    await tx.insert(teacherBlock).values({ blockerId: userId, blockedId: id }).onConflictDoNothing();
  };
  await (within ? work(within) : db.transaction(work));
}

export async function unblockTeacher(userId: string, id: string) {
  recordId.parse(id);
  await db.delete(teacherBlock).where(and(eq(teacherBlock.blockerId, userId), eq(teacherBlock.blockedId, id)));
}

const hashOf = (token: string) => createHash("sha256").update(token).digest("hex");
const TOKEN = /^[\w-]{43}$/;

export async function makeLink(userId: string) {
  checkNetwork();
  const token = randomBytes(32).toString("base64url");
  await db.transaction(async tx => {
    await hold(tx, userId);
    await activeMember(userId, tx);
    const [open] = await tx.select({ n: count() }).from(connectLink).where(and(
      eq(connectLink.userId, userId), isNull(connectLink.usedAt), gt(connectLink.expiresAt, new Date()),
    ));
    if (open.n >= LIMITS.links) throw new StudioError(`You have ${LIMITS.links} unused links. Cancel them before you make another.`);
    await tx.insert(connectLink).values({ userId, tokenHash: hashOf(token), expiresAt: new Date(Date.now() + LIMITS.linkDays * DAY) });
  });
  return token;
}

export async function cancelLinks(userId: string) {
  await db.delete(connectLink).where(and(eq(connectLink.userId, userId), isNull(connectLink.usedAt)));
}

async function liveLink(token: string, tx: DB) {
  if (!TOKEN.test(token)) return null;
  const [row] = await tx.select({ id: connectLink.id, ownerId: connectLink.userId, name: networkProfile.name }).from(connectLink)
    .innerJoin(networkProfile, eq(networkProfile.userId, connectLink.userId))
    .where(and(eq(connectLink.tokenHash, hashOf(token)), isNull(connectLink.usedAt), gt(connectLink.expiresAt, new Date()), isNull(networkProfile.pausedAt)));
  return row ?? null;
}

export async function readLink(userId: string, token: string) {
  checkNetwork();
  const row = await liveLink(token, db);
  if (!row || await blocked(userId, row.ownerId)) return null;
  const connection = await connectionOf(userId, row.ownerId);
  return { name: row.name, own: row.ownerId === userId, connected: connection?.state === "accepted" };
}

export async function acceptLink(userId: string, token: string) {
  checkNetwork();
  return db.transaction(async tx => {
    const found = await liveLink(token, tx);
    if (!found || found.ownerId === userId) throw new StudioError("This link has been used or has expired. Ask for a new one.");
    await holdPair(tx, userId, found.ownerId);
    await activeMember(userId, tx);
    if (await blocked(userId, found.ownerId, tx)) throw new StudioError("This link has been used or has expired. Ask for a new one.");
    const [used] = await tx.update(connectLink).set({ usedAt: new Date() }).where(and(eq(connectLink.id, found.id), isNull(connectLink.usedAt))).returning();
    if (!used) throw new StudioError("This link has been used or has expired. Ask for a new one.");
    const values = { requesterId: found.ownerId, recipientId: userId, state: "accepted" as const, decidedAt: new Date(), decidedBy: userId };
    await tx.insert(teacherConnection).values({ pairKey: pairOf(userId, found.ownerId), ...values, requestedAt: new Date(0) })
      .onConflictDoUpdate({ target: teacherConnection.pairKey, set: values });
    return found.name;
  });
}

export async function connectedIds(userId: string, tx: DB = db) {
  const rows = await tx.select().from(teacherConnection).where(and(
    eq(teacherConnection.state, "accepted"), or(eq(teacherConnection.requesterId, userId), eq(teacherConnection.recipientId, userId)),
  ));
  return rows.map(row => row.requesterId === userId ? row.recipientId : row.requesterId);
}

const byName = (a: Card, b: Card) => a.name.localeCompare(b.name, "en-GB");

export async function myPeople(userId: string) {
  checkNetwork();
  const [connected, pending, blocks, links] = await Promise.all([
    connectedIds(userId),
    db.select().from(teacherConnection).where(and(eq(teacherConnection.state, "pending"), or(eq(teacherConnection.requesterId, userId), eq(teacherConnection.recipientId, userId)))),
    db.select().from(teacherBlock).where(eq(teacherBlock.blockerId, userId)),
    db.select({ n: count() }).from(connectLink).where(and(eq(connectLink.userId, userId), isNull(connectLink.usedAt), gt(connectLink.expiresAt, new Date()))),
  ]);
  const asking = pending.filter(row => row.recipientId === userId).map(row => row.requesterId);
  const asked = pending.filter(row => row.requesterId === userId).map(row => row.recipientId);
  const known = await cards([...connected, ...asking, ...asked, ...blocks.map(row => row.blockedId)]);
  const pick = (ids: string[]) => ids.flatMap(id => known.get(id) ?? []).sort(byName);
  return { connected: pick(connected), asking: pick(asking), asked: pick(asked), blocked: pick(blocks.map(row => row.blockedId)).map(({ id, name }) => ({ id, name })), links: links[0].n };
}

export async function myLists(userId: string) {
  const rows = await db.select({ id: shareList.id, name: shareList.name, memberId: shareListMember.userId }).from(shareList)
    .leftJoin(shareListMember, eq(shareListMember.listId, shareList.id)).where(eq(shareList.ownerId, userId)).orderBy(shareList.name);
  const lists = new Map<string, { id: string; name: string; members: string[] }>();
  for (const row of rows) {
    const list = lists.get(row.id) ?? { id: row.id, name: row.name, members: [] };
    if (row.memberId) list.members.push(row.memberId);
    lists.set(row.id, list);
  }
  return [...lists.values()];
}

const listFields = z.object({ name: z.string().transform(tidy).pipe(z.string().min(2, "Name the list").max(60, "Use a shorter name")), members: z.array(recordId).max(LIMITS.recipients, `A list can have up to ${LIMITS.recipients} teachers`) });

export async function saveList(userId: string, input: { id?: string; name: string; members: string[] }) {
  checkNetwork();
  const parsed = listFields.safeParse(input);
  if (!parsed.success) throw new StudioError(parsed.error.issues[0]?.message ?? "Check the list.");
  const { name } = parsed.data;
  const members = [...new Set(parsed.data.members)];
  await db.transaction(async tx => {
    await hold(tx, userId);
    const people = new Set(await connectedIds(userId, tx));
    if (members.some(id => !people.has(id))) throw new StudioError("Choose teachers you're connected to.");
    const existing = await tx.select().from(shareList).where(eq(shareList.ownerId, userId));
    if (existing.some(list => list.id !== input.id && list.name.toLowerCase() === name.toLowerCase())) throw new StudioError("You already have a list with that name.");
    let id = input.id;
    if (id) {
      if (!existing.some(list => list.id === id)) throw new StudioError("That list is unavailable.");
      await tx.update(shareList).set({ name }).where(eq(shareList.id, id));
      await tx.delete(shareListMember).where(eq(shareListMember.listId, id));
    } else {
      if (existing.length >= LIMITS.lists) throw new StudioError(`You can have up to ${LIMITS.lists} lists.`);
      [{ id }] = await tx.insert(shareList).values({ ownerId: userId, name }).returning({ id: shareList.id });
    }
    if (members.length) await tx.insert(shareListMember).values(members.map(memberId => ({ listId: id!, userId: memberId })));
  });
}

export async function deleteList(userId: string, id: string) {
  recordId.parse(id);
  await db.delete(shareList).where(and(eq(shareList.id, id), eq(shareList.ownerId, userId)));
}
