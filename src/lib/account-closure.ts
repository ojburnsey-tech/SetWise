import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { APIError } from "better-auth";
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
    const [owned] = await tx.select().from(member).where(and(eq(member.userId, userId), eq(member.role, "owner")));
    if (owned) block("Transfer ownership of your department before deleting your account.");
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
    const values = { state: "closing", externalId: null, expiresAt: new Date(Date.now() + 600000) };
    await tx.insert(operation).values({ key, ...values }).onConflictDoUpdate({ target: operation.key, set: values });
  });
}
