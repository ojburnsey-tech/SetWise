import "server-only";
import { and, eq, inArray, lt } from "drizzle-orm";
import { db } from "@/lib/db";
import { creditEvent, operation, paper } from "@/lib/db/app-schema";
import { failRemake } from "@/lib/credits";
import { failPaper, LEASE_MS, STALE_MS } from "./jobs";

export { STALE_MS };
export const RESCUE_MS = 2 * 60 * 1000;
const AT_ONCE = 6;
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
  const waiting = stale.filter(row => !expired.includes(row));
  for (const row of waiting.slice(AT_ONCE)) if (await failStalled(row)) failed++;
  await Promise.all(waiting.slice(0, AT_ONCE).map(row => recover(row).catch(() => console.warn("[writer] A stopped paper couldn't be restarted"))));
  return failed;
}

let looked = 0;

export async function rescueNow(now = Date.now()) {
  if (now - looked < RESCUE_MS) return 0;
  looked = now;
  const [turn] = await db.insert(operation).values({ key: "job:rescue", state: "job", createdAt: new Date(now) })
    .onConflictDoUpdate({ target: operation.key, set: { createdAt: new Date(now) }, setWhere: lt(operation.createdAt, new Date(now - RESCUE_MS)) })
    .returning({ key: operation.key });
  if (!turn) return 0;
  const held = await db.select().from(creditEvent).where(and(eq(creditEvent.pending,true),lt(creditEvent.createdAt,new Date(now-LEASE_MS)))).limit(20);
  for (const event of held) await failRemake(event.id);
  const rows = await db.select().from(paper)
    .where(and(inArray(paper.status,["generating","queued"]),lt(paper.updatedAt,new Date(now-STALE_MS))))
    .orderBy(paper.updatedAt).limit(20);
  const stopped = rows.filter(row => isStalled(row, now)).slice(0, 2);
  await Promise.all(stopped.map(recover));
  return stopped.length;
}
