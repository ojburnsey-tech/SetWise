import "server-only";
import { and, eq, inArray, lt } from "drizzle-orm";
import { db } from "@/lib/db";
import { creditEvent, paper } from "@/lib/db/app-schema";
import { failRemake } from "@/lib/credits";
import { failPaper, LEASE_MS, STALE_MS } from "./jobs";

export { STALE_MS };
export const STALLED_MESSAGE = "This paper stopped part-way. Your credits have been returned.";

type Row = typeof paper.$inferSelect;

export function isStalled(row: Pick<Row,"status"|"updatedAt"> & Partial<Pick<Row,"workerId">>, now = Date.now()) {
  return (row.status === "generating" || row.status === "queued") && now-row.updatedAt.getTime() > (row.workerId ? LEASE_MS : STALE_MS);
}

export async function failStalled(row:Row) {
  return failPaper(row,STALLED_MESSAGE,true);
}

export async function recover(row: Row) {
  if (!isStalled(row)) return false;
  if (row.status === "queued" || row.attempts === 1) {
    const { runGeneration } = await import("@/lib/ai/generate");
    await runGeneration(row.id);
    return false;
  }
  return failStalled(row);
}

export async function sweepStalled() {
  const pending = await db.select().from(creditEvent).where(and(eq(creditEvent.pending,true),lt(creditEvent.createdAt,new Date(Date.now()-LEASE_MS)))).limit(100);
  for (const event of pending) await failRemake(event.id);
  const rows = await db.select().from(paper)
    .where(and(inArray(paper.status,["generating","queued"]),lt(paper.updatedAt,new Date(Date.now()-STALE_MS))))
    .orderBy(paper.updatedAt).limit(100);
  const stale = rows.filter(row => isStalled(row));
  const expired = stale.filter(row => row.status === "generating" && row.attempts !== 1);
  let failed = 0;
  for (const row of expired) if (await failStalled(row)) failed++;
  const queued = stale.filter(row => !expired.includes(row));
  const deadline = Date.now() + 15000;
  while (queued.length && Date.now() < deadline) {
    await Promise.all(queued.splice(0,2).map(recover));
  }
  return failed;
}
