import "server-only";
import { and, count, eq, isNull, or, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import type { DB } from "@/lib/db";
import { db } from "@/lib/db";
import { departmentSettings, networkProfile, networkReport, sharedItem, sharedRecipient, teacherBlock, teacherConnection } from "@/lib/db/app-schema";
import { StudioError } from "@/lib/studio/papers";
import { networkOn } from "./flag";
import { pairOf } from "./types";

export { networkOn };

export function requireNetwork() {
  if (!networkOn()) notFound();
}

export function checkNetwork() {
  if (!networkOn()) throw new StudioError("Connecting with other teachers isn't switched on yet.");
}

export async function hold(tx: DB, key: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"network:" + key}))`);
}

export async function holdPair(tx: DB, a: string, b: string) {
  await hold(tx, pairOf(a, b));
}

export async function membership(userId: string, tx: DB = db) {
  const [row] = await tx.select().from(networkProfile).where(eq(networkProfile.userId, userId));
  return row ?? null;
}

export async function activeMember(userId: string, tx: DB = db) {
  const row = await membership(userId, tx);
  if (!row) throw new StudioError("Add your name first, so teachers know who you are.");
  if (row.pausedAt) throw new StudioError("Your sharing is paused while we look into a report. Open Teachers to see what happens next.");
  return row;
}

export async function blocked(a: string, b: string, tx: DB = db) {
  const [row] = await tx.select({ id: teacherBlock.blockerId }).from(teacherBlock).where(or(
    and(eq(teacherBlock.blockerId, a), eq(teacherBlock.blockedId, b)),
    and(eq(teacherBlock.blockerId, b), eq(teacherBlock.blockedId, a)),
  )).limit(1);
  return Boolean(row);
}

export async function connectionOf(a: string, b: string, tx: DB = db) {
  const [row] = await tx.select().from(teacherConnection).where(eq(teacherConnection.pairKey, pairOf(a, b)));
  return row ?? null;
}

export async function outsideOff(organizationId: string | null | undefined, tx: DB = db) {
  if (!organizationId) return false;
  const [row] = await tx.select({ on: departmentSettings.outsideSharing }).from(departmentSettings).where(eq(departmentSettings.organizationId, organizationId));
  return row?.on === false;
}

export async function dropUnsaved(tx: DB, from: string, to: string) {
  await tx.delete(sharedRecipient).where(and(
    eq(sharedRecipient.userId, to), isNull(sharedRecipient.savedAt),
    sql`${sharedRecipient.itemId} in (select ${sharedItem.id} from ${sharedItem} where ${sharedItem.senderId} = ${from})`,
  ));
}

export async function openReports() {
  const [row] = await db.select({ n: count() }).from(networkReport).where(or(
    eq(networkReport.state, "open"),
    and(eq(networkReport.state, "upheld"), sql`${networkReport.appealedAt} is not null`, isNull(networkReport.appealDecidedAt)),
  ));
  return row.n;
}
