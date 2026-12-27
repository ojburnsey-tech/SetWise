import "server-only";
import { and, desc, eq, inArray, lt } from "drizzle-orm";
import { db } from "@/lib/db";
import { paper } from "@/lib/db/app-schema";

export const BIN_DAYS = 30;
const DAY = 86_400_000;

type Row = Pick<typeof paper.$inferSelect, "id" | "userId" | "status">;

export async function putInBin(row: Row) {
  const mine = and(eq(paper.id, row.id), eq(paper.userId, row.userId));
  if (row.status === "failed") {
    const gone = await db.delete(paper).where(and(mine, eq(paper.status, "failed"))).returning({ id: paper.id });
    return gone.length > 0;
  }
  const moved = await db.update(paper).set({ status: "deleted", deletedAt: new Date() }).where(and(mine, eq(paper.status, "ready"))).returning({ id: paper.id });
  return moved.length > 0;
}

export async function takeFromBin(userId: string, id: string) {
  const back = await db.update(paper).set({ status: "ready", deletedAt: null })
    .where(and(eq(paper.id, id), eq(paper.userId, userId), eq(paper.status, "deleted"))).returning({ id: paper.id });
  return back.length > 0;
}

export async function deleteForGood(userId: string, ids: string[]) {
  if (!ids.length) return 0;
  const gone = await db.delete(paper).where(and(inArray(paper.id, ids), eq(paper.userId, userId), eq(paper.status, "deleted"))).returning({ id: paper.id });
  return gone.length;
}

export async function inBin(userId: string) {
  return db.select({ id: paper.id, title: paper.title, variant: paper.variant, request: paper.request, deletedAt: paper.deletedAt })
    .from(paper).where(and(eq(paper.userId, userId), eq(paper.status, "deleted"))).orderBy(desc(paper.deletedAt));
}

export function daysLeft(deletedAt: Date, now = new Date()) {
  return Math.max(0, Math.ceil((deletedAt.getTime() + BIN_DAYS * DAY - now.getTime()) / DAY));
}

export async function emptyBin(now = new Date()) {
  const gone = await db.delete(paper).where(and(eq(paper.status, "deleted"), lt(paper.deletedAt, new Date(now.getTime() - BIN_DAYS * DAY)))).returning({ id: paper.id });
  return gone.length;
}
