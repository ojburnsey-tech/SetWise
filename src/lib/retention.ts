import "server-only";
import { and, eq, inArray, lt, ne, notInArray } from "drizzle-orm";
import { addMonths } from "@/lib/contracts";
import { db } from "@/lib/db";
import { contract, operation, subscription } from "@/lib/db/app-schema";
import { invitation, organization, rateLimit, session, verification } from "@/lib/db/auth-schema";

const DAY = 86400000;
export const DEPARTMENT_DAYS = 30;

export async function removeExpired(now = new Date()) {
  const daysAgo = (n: number) => new Date(now.getTime() - n * DAY);
  await db.delete(session).where(lt(session.expiresAt, now));
  await db.delete(verification).where(lt(verification.expiresAt, now));
  await db.delete(rateLimit).where(lt(rateLimit.lastRequest, daysAgo(1).getTime()));
  await db.delete(invitation).where(lt(invitation.expiresAt, daysAgo(30)));
  await db.delete(operation).where(and(inArray(operation.state, ["closed-pool", "pool-member"]), lt(operation.expiresAt, daysAgo(1))));
  await db.delete(contract).where(and(ne(contract.refund, "due"), lt(contract.endsAt, addMonths(now, -72))));

  const ended = await db.select({ id: contract.referenceId }).from(contract).where(and(eq(contract.plan, "school"), lt(contract.endsAt, daysAgo(DEPARTMENT_DAYS))));
  let departments = 0;
  for (const { id } of ended) {
    await db.transaction(async (tx) => {
      const live = await tx.select({ id: subscription.id }).from(subscription).where(and(
        eq(subscription.referenceType, "organization"), eq(subscription.referenceId, id), notInArray(subscription.status, ["canceled", "incomplete_expired"]),
      ));
      if (live.length) return;
      const removed = await tx.delete(organization).where(eq(organization.id, id)).returning({ id: organization.id });
      await tx.delete(subscription).where(and(eq(subscription.referenceType, "organization"), eq(subscription.referenceId, id)));
      departments += removed.length;
    });
  }
  return { departments };
}
