"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { subscription } from "@/lib/db/app-schema";
import { appUrl } from "@/lib/site";
import { stripe, stripeConfigured } from "@/lib/stripe";
import { isDepartmentAdmin, requireTeacher } from "@/lib/session";

async function existing(referenceType: "user" | "organization", referenceId: string) {
  return (await db.select().from(subscription).where(and(eq(subscription.referenceType, referenceType), eq(subscription.referenceId, referenceId))).limit(1))[0];
}

export async function startCheckout(form: FormData) {
  const { user, dept } = await requireTeacher();
  if (!stripeConfigured()) redirect("/plans?setup=1");
  const plan = form.get("plan") === "school" ? "school" : "pro";
  const s = stripe();
  if (plan === "school") {
    if (!dept || !(await isDepartmentAdmin(user.id, dept.org.id))) redirect("/department");
    if (!process.env.STRIPE_PRICE_SCHOOL_SEAT) redirect("/plans?setup=1");
    const seats = Math.max(1, Math.min(200, Number(form.get("seats") ?? 5)));
    const sub = await existing("organization", dept.org.id);
    const session = await s.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: process.env.STRIPE_PRICE_SCHOOL_SEAT, quantity: seats }],
      customer: sub?.stripeCustomerId ?? undefined,
      customer_email: sub?.stripeCustomerId ? undefined : user.email,
      client_reference_id: `organization:${dept.org.id}`,
      subscription_data: { metadata: { referenceType: "organization", referenceId: dept.org.id } },
      allow_promotion_codes: true,
      billing_address_collection: "required",
      tax_id_collection: { enabled: true },
      success_url: `${appUrl()}/plans?done=school`,
      cancel_url: `${appUrl()}/plans`,
    });
    redirect(session.url!);
  }
  const sub = await existing("user", user.id);
  const session = await s.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: process.env.STRIPE_PRICE_PRO!, quantity: 1 }],
    customer: sub?.stripeCustomerId ?? undefined,
    customer_email: sub?.stripeCustomerId ? undefined : user.email,
    client_reference_id: `user:${user.id}`,
    subscription_data: { metadata: { referenceType: "user", referenceId: user.id } },
    allow_promotion_codes: true,
    success_url: `${appUrl()}/plans?done=pro`,
    cancel_url: `${appUrl()}/plans`,
  });
  redirect(session.url!);
}

export async function openPortal() {
  const { user, dept } = await requireTeacher();
  const sub = (await existing("user", user.id)) ?? (dept ? await existing("organization", dept.org.id) : undefined);
  if (!sub?.stripeCustomerId || !stripeConfigured()) redirect("/plans");
  const portal = await stripe().billingPortal.sessions.create({ customer: sub.stripeCustomerId, return_url: `${appUrl()}/plans` });
  redirect(portal.url);
}

const FEEDBACK = new Set(["too_expensive", "unused", "switched_service", "low_quality", "missing_features", "other"]);

export async function cancelPro(form: FormData) {
  const { user } = await requireTeacher();
  const sub = await existing("user", user.id);
  if (!sub?.stripeSubscriptionId) redirect("/plans");
  await stripe().subscriptions.update(sub.stripeSubscriptionId, {
    cancel_at_period_end: true,
    cancellation_details: { feedback: FEEDBACK.has(String(form.get("reason"))) ? (String(form.get("reason")) as Stripe.SubscriptionUpdateParams.CancellationDetails.Feedback) : undefined },
  });
  await db.update(subscription).set({ cancelAtPeriodEnd: true, updatedAt: new Date() }).where(eq(subscription.id, sub.id));
  revalidatePath("/plans");
  redirect("/plans/cancel?done=1");
}

export async function undoCancel() {
  const { user } = await requireTeacher();
  const sub = await existing("user", user.id);
  if (!sub?.stripeSubscriptionId) redirect("/plans");
  await stripe().subscriptions.update(sub.stripeSubscriptionId, { cancel_at_period_end: false });
  await db.update(subscription).set({ cancelAtPeriodEnd: false, updatedAt: new Date() }).where(eq(subscription.id, sub.id));
  revalidatePath("/plans");
  redirect("/plans");
}

export async function pauseForSummer() {
  const { user } = await requireTeacher();
  const sub = await existing("user", user.id);
  if (!sub?.stripeSubscriptionId) redirect("/plans");
  const now = new Date();
  const year = now.getUTCMonth() >= 8 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
  const resumes = new Date(Date.UTC(year, 8, 1));
  await stripe().subscriptions.update(sub.stripeSubscriptionId, {
    pause_collection: { behavior: "void", resumes_at: Math.floor(resumes.getTime() / 1000) },
  });
  await db.update(subscription).set({ pausedUntil: resumes, updatedAt: new Date() }).where(eq(subscription.id, sub.id));
  revalidatePath("/plans");
  redirect("/plans?paused=1");
}
