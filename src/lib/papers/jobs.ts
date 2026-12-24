import "server-only";
import { and, eq, inArray, lt, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { creditEvent, paper } from "@/lib/db/app-schema";
import { refund } from "@/lib/credits";

type Row = typeof paper.$inferSelect;

export const STALE_MS = 4 * 60 * 1000;
export const LEASE_MS = 6 * 60 * 1000;

export function owns(id: string, workerId: string) {
  return and(eq(paper.id,id),eq(paper.status,"generating"),eq(paper.workerId,workerId));
}

export async function claim(id:string, workerId:string) {
  const [row] = await db.update(paper)
    .set({workerId,status:"generating",attempts:sql`${paper.attempts} + 1`,updatedAt:new Date()})
    .where(and(eq(paper.id,id),or(eq(paper.status,"queued"),
      and(eq(paper.status,"generating"),eq(paper.attempts,1),lt(paper.updatedAt,new Date(Date.now()-LEASE_MS)))))).returning();
  return row;
}

export async function paperCharge(row:Row) {
  const [charge] = await db.select().from(creditEvent).where(and(
    eq(creditEvent.userId,row.userId),eq(creditEvent.paperId,row.id),
    inArray(creditEvent.reason,["paper:"+row.request.kind,"version-b"]),
  )).limit(1);
  return charge;
}

export async function failPaper(row:Row, message:string, stalled=false) {
  return db.transaction(async tx => {
    const [changed] = await tx.update(paper).set({status:"failed",workerId:null,error:message,progress:sql`${paper.progress} - 'draft'`,updatedAt:new Date()})
      .where(and(eq(paper.id,row.id),inArray(paper.status,["queued","generating"]),eq(paper.status,row.status),
        row.workerId ? eq(paper.workerId,row.workerId) : sql`${paper.workerId} is null`,
        stalled ? lt(paper.updatedAt,new Date(Date.now()-(row.workerId ? LEASE_MS : STALE_MS))) : undefined)).returning({id:paper.id});
    if (!changed) return false;
    const [charge] = await tx.select().from(creditEvent).where(and(eq(creditEvent.paperId,row.id),eq(creditEvent.userId,row.userId),
      inArray(creditEvent.reason,["paper:"+row.request.kind,"version-b"]))).limit(1);
    if (charge) await refund({userId:row.userId,chargeId:charge.id,amount:charge.amount,reason:stalled ? "refund:stalled" : "refund:failed"},tx);
    return true;
  });
}
