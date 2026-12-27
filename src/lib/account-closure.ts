import "server-only";
import { and, eq, gt, gte, inArray, isNotNull, sql } from "drizzle-orm";
import { APIError } from "better-auth";
import { currentMonth } from "@/lib/credits";
import { db } from "@/lib/db";
import { member } from "@/lib/db/auth-schema";
import { creditEvent, operation, paper, subscription } from "@/lib/db/app-schema";
import { stripe, stripeConfigured } from "@/lib/stripe";

function block(message: string): never {
  throw new APIError("BAD_REQUEST", { message });
}

export async function prepareClosure(userId: string) {
  const key = "checkout:user:" + userId;
  await db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${key}))`);
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"credits:" + userId}))`);
    const [sub] = await tx.select().from(subscription).where(and(eq(subscription.referenceType, "user"), eq(subscription.referenceId, userId)));
    if (sub && !["canceled", "incomplete_expired"].includes(sub.status)) block("End your subscription before deleting your account.");
    const [joining] = await tx.select().from(operation).where(and(eq(operation.key, "joining:" + userId), gt(operation.expiresAt, new Date())));
    if (joining) block("Wait for your department change to finish before deleting your account.");
    const roles = await tx.select().from(member).where(eq(member.userId, userId)).for("update");
    if (roles.some(role => role.role === "owner")) block("Transfer ownership of your department before deleting your account.");
    const [writing] = await tx.select({ id: paper.id }).from(paper)
      .where(and(eq(paper.userId, userId), inArray(paper.status, ["queued", "generating"]))).limit(1);
    const [pending] = await tx.select({ id: creditEvent.id }).from(creditEvent)
      .where(and(eq(creditEvent.userId, userId), eq(creditEvent.pending, true))).limit(1);
    if (writing || pending) block("Wait for writing to finish before deleting your account.");
    const [receipt] = await tx.select().from(operation).where(eq(operation.key, key));
    if (receipt?.state === "creating") block("We need to confirm your checkout first. Contact support.");
    if (receipt?.state === "checkout" && receipt.externalId) {
      const session = stripeConfigured() ? await stripe().checkout.sessions.retrieve(receipt.externalId).catch(() => null) : null;
      const linked = typeof session?.subscription === "string" ? session.subscription : session?.subscription?.id;
      if (session?.status !== "expired" && !(session?.status === "complete" && linked && linked === sub?.stripeSubscriptionId)) {
        block("Wait for your checkout to expire or contact support to check its status.");
      }
    }
    const month = currentMonth();
    const totals = await tx.select({
      org: creditEvent.organizationId, spent: sql<number>`sum(${creditEvent.amount})::int`,
    }).from(creditEvent).where(and(
      eq(creditEvent.userId, userId), isNotNull(creditEvent.organizationId), gte(creditEvent.createdAt, month.start),
    )).groupBy(creditEvent.organizationId);
    for (const { org, spent } of totals) {
      if (!org) continue;
      const [marker] = await tx.select().from(operation).where(and(
        eq(operation.userId, userId), eq(operation.state, "pool-member"), eq(operation.externalId, org), eq(operation.expiresAt, month.end),
      ));
      const receiptKey = marker ? marker.key.slice("member:".length) : "usage:" + crypto.randomUUID();
      const saved = { externalId: org, expiresAt: month.end };
      if (!marker) await tx.insert(operation).values({ key: "member:" + receiptKey, state: "pool-member", userId, ...saved });
      await tx.insert(operation).values({ key: receiptKey, state: "closed-pool", ...saved, units: spent })
        .onConflictDoUpdate({ target: operation.key, set: { units: spent } });
    }
    const values = { state: "closing", externalId: null, expiresAt: new Date(Date.now() + 600000) };
    await tx.insert(operation).values({ key, ...values }).onConflictDoUpdate({ target: operation.key, set: values });
  });
}
