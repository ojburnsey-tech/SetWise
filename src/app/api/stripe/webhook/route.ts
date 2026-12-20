import type Stripe from "stripe";
import { db } from "@/lib/db";
import { subscription } from "@/lib/db/app-schema";
import { stripe } from "@/lib/stripe";

async function upsert(sub: Stripe.Subscription) {
  const referenceType = sub.metadata?.referenceType;
  const referenceId = sub.metadata?.referenceId;
  if (!referenceType || !referenceId) return;
  const item = sub.items.data[0];
  const periodEnd = item?.current_period_end ? new Date(item.current_period_end * 1000) : null;
  const values = {
    referenceType,
    referenceId,
    plan: referenceType === "organization" ? "school" : "pro",
    status: sub.status,
    stripeCustomerId: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
    stripeSubscriptionId: sub.id,
    seats: item?.quantity ?? null,
    periodEnd,
    cancelAtPeriodEnd: sub.cancel_at_period_end,
    pausedUntil: sub.pause_collection?.resumes_at ? new Date(sub.pause_collection.resumes_at * 1000) : null,
    updatedAt: new Date(),
  };
  await db
    .insert(subscription)
    .values(values)
    .onConflictDoUpdate({ target: [subscription.referenceType, subscription.referenceId], set: values });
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
  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
    case "customer.subscription.paused":
    case "customer.subscription.resumed":
      await upsert(event.data.object as Stripe.Subscription);
      break;
    case "checkout.session.completed": {
      const cs = event.data.object as Stripe.Checkout.Session;
      if (cs.subscription) {
        const sub = await stripe().subscriptions.retrieve(typeof cs.subscription === "string" ? cs.subscription : cs.subscription.id);
        await upsert(sub);
      }
      break;
    }
  }
  return Response.json({ received: true });
}
