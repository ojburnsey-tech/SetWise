import { and, eq, sql } from "drizzle-orm";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { user, organization } from "@/lib/db/auth-schema";
import { operation, subscription } from "@/lib/db/app-schema";
import { noteContract } from "@/lib/contracts";
import { alertAdmins } from "@/lib/ops/alerts";
import { stripe } from "@/lib/stripe";

async function sync(id: string) {
  let latest: Stripe.Subscription | null = null;
  const current = await stripe().subscriptions.retrieve(id);
  const {referenceType,referenceId} = current.metadata ?? {};
  if (!referenceId || !["user","organization"].includes(referenceType)) return;
  const key = "checkout:"+referenceType+":"+referenceId;
  await db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${key}))`);
    if (referenceType === "organization") await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"pool:" + referenceId}))`);
    const ref = referenceType === "user" ? user : organization;
    const [exists] = await tx.select({id:ref.id}).from(ref).where(eq(ref.id,referenceId));
    if (!exists) return;
    const [previous] = await tx.select().from(subscription).where(and(eq(subscription.referenceType,referenceType),eq(subscription.referenceId,referenceId)));
    const sub = await stripe().subscriptions.retrieve(id);
    if (sub.id !== id || sub.metadata.referenceId !== referenceId || sub.metadata.referenceType !== referenceType) return;
    latest = sub;
    const item = sub.items.data[0];
    const expected = referenceType === "organization" ? process.env.STRIPE_PRICE_SCHOOL_SEAT : process.env.STRIPE_PRICE_PRO;
    if (!expected || item?.price.id !== expected || sub.items.data.length !== 1) throw new Error("Unexpected subscription price");
    const stampKey = "subscription:"+referenceType+":"+referenceId;
    const [stamp] = await tx.select().from(operation).where(eq(operation.key,stampKey));
    if (previous?.stripeSubscriptionId && previous.stripeSubscriptionId !== sub.id) {
      if (["canceled","incomplete_expired"].includes(sub.status)) return;
      if (stamp && sub.created < stamp.units) return;
      const prior = await stripe().subscriptions.retrieve(previous.stripeSubscriptionId);
      if (prior.id !== previous.stripeSubscriptionId || prior.created > sub.created || !["canceled","incomplete_expired"].includes(prior.status)) return;
    }
    const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
    if (previous?.stripeCustomerId && previous.stripeCustomerId !== customer) throw new Error("Unexpected billing account");
    if (!Number.isSafeInteger(item.quantity) || !item.quantity || item.quantity < 1 || (referenceType === "user" && item.quantity !== 1)) throw new Error("Unexpected seat count");
    const stampData = {state:"subscription",externalId:sub.id,units:sub.created};
    await tx.insert(operation).values({key:stampKey,...stampData}).onConflictDoUpdate({target:operation.key,set:stampData});
    const periodEnd = item?.current_period_end ? new Date(item.current_period_end * 1000) : null;
    const values = {
      referenceType,
      referenceId,
      plan: referenceType === "organization" ? "school" : "pro",
      status: sub.status,
      stripeCustomerId: customer,
      stripeSubscriptionId: sub.id,
      seats: item?.quantity ?? null,
      periodEnd,
      cancelAtPeriodEnd: sub.cancel_at_period_end,
      pausedUntil: sub.pause_collection?.resumes_at ? new Date(sub.pause_collection.resumes_at * 1000) : null,
      updatedAt: new Date(),
    };
    await tx
      .insert(subscription)
      .values(values)
      .onConflictDoUpdate({ target: [subscription.referenceType, subscription.referenceId], set: values });
  });
  await noteContract(latest ?? current);
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook not configured", { status: 500 });
  const sig = req.headers.get("stripe-signature");
  if (!sig) return new Response("Missing signature", { status: 400 });
  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(await req.text(), sig, secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }
  try {
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
      case "customer.subscription.paused":
      case "customer.subscription.resumed":
        await sync((event.data.object as Stripe.Subscription).id);
        break;
      case "checkout.session.completed": {
        const cs = event.data.object as Stripe.Checkout.Session;
        if (cs.subscription) await sync(typeof cs.subscription === "string" ? cs.subscription : cs.subscription.id);
        break;
      }
    }
  } catch {
    console.warn("[billing] Subscription reconciliation needs a retry");
    await alertAdmins("billing", { title: "SetAndMark couldn't process a Stripe update", lines: ["Someone's plan may not match what they pay for. Stripe tries again for up to three days.", "In Stripe, open Webhooks and look at the failed deliveries. If they keep failing, check the price IDs in the SetAndMark settings."] });
    return new Response("Retry later", { status: 503 });
  }
  return Response.json({ received: true });
}
