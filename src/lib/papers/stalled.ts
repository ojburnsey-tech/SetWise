import "server-only";
import { and, eq, inArray, lt } from "drizzle-orm";
import { db } from "@/lib/db";
import { paper } from "@/lib/db/app-schema";
import { refund } from "@/lib/credits";
import { KIND_CREDITS } from "@/lib/papers/types";

export const STALE_MS = 4 * 60 * 1000;
export const STALLED_MESSAGE = "This paper stopped part-way. Your credits have been returned.";

type Row = typeof paper.$inferSelect;

export function isStalled(row: Pick<Row, "status" | "updatedAt">, now = Date.now()) {
  return (row.status === "generating" || row.status === "queued") && now - row.updatedAt.getTime() > STALE_MS;
}

export async function failStalled(row: Row) {
  const res = await db
    .update(paper)
    .set({ status: "failed", error: STALLED_MESSAGE, updatedAt: new Date() })
    .where(and(eq(paper.id, row.id), eq(paper.status, row.status)))
    .returning({ id: paper.id });
  if (!res.length) return false;
  await refund({
    userId: row.userId,
    organizationId: row.organizationId,
    paperId: row.id,
    amount: row.parentId ? 1 : KIND_CREDITS[row.request.kind],
    reason: "refund:stalled",
  });
  return true;
}

export async function sweepStalled() {
  const cutoff = new Date(Date.now() - STALE_MS);
  const rows = await db
    .select()
    .from(paper)
    .where(and(inArray(paper.status, ["generating", "queued"]), lt(paper.updatedAt, cutoff)))
    .limit(500);
  let failed = 0;
  for (const row of rows) if (await failStalled(row)) failed++;
  return failed;
}
