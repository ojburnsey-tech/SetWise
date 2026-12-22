"use server";

import { checkAction } from "@/lib/action-input";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { member } from "@/lib/db/auth-schema";
import { operation, subscription } from "@/lib/db/app-schema";
import { appUrl } from "@/lib/site";
import { stripe, stripeConfigured } from "@/lib/stripe";
import { isDepartmentAdmin, requireTeacher } from "@/lib/session";

async function existing(referenceType: "user" | "organization", referenceId: string) {
  return (await db.select().from(subscription).where(and(eq(subscription.referenceType, referenceType), eq(subscription.referenceId, referenceId))).limit(1))[0];
}

export async function startCheckout(form: FormData) {
  const { user, dept } = await requireTeacher();
  checkAction([], form);
  if (!stripeConfigured()) redirect("/plans?setup=1");
  const plan = form.get("plan");
  if (plan !== "pro" && plan !== "school") redirect("/plans");
  const school = plan === "school";
  if (school && (!dept || !(await isDepartmentAdmin(user.id,dept.org.id)))) redirect("/department");
  const type = school ? "organization" : "user";
  const id = school ? dept!.org.id : user.id;
  const quantity = school ? Number(form.get("seats") ?? 5) : 1;
  const price = school ? process.env.STRIPE_PRICE_SCHOOL_SEAT : process.env.STRIPE_PRICE_PRO;
  if (!price || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 200) redirect("/plans?setup=1");
  const key = "checkout:"+type+":"+id;
  const target = await db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${key}))`);
    const [sub] = await tx.select().from(subscription).where(and(eq(subscription.referenceType,type),eq(subscription.referenceId,id)));
    if (sub && !["canceled","incomplete_expired"].includes(sub.status)) return "/plans?existing=1";
    if (school) {
      const team = await tx.select({id:member.id}).from(member).where(eq(member.organizationId,id));
      if (quantity < team.length) return "/plans?seats=1";
    }
    const [receipt] = await tx.select().from(operation).where(eq(operation.key,key));
    const s = stripe();
    if (receipt?.externalId) {
      const prior = await s.checkout.sessions.retrieve(receipt.externalId);
      if (prior.status === "open") return prior.url && receipt.units === quantity ? prior.url : "/plans?existing=1";
      if (prior.status === "complete" && (!sub || prior.subscription !== sub.stripeSubscriptionId)) return "/plans?existing=1";
    }
    const session = await s.checkout.sessions.create({
      mode:"subscription", line_items:[{price,quantity}],
      customer:sub?.stripeCustomerId ?? undefined,
      customer_email:sub?.stripeCustomerId ? undefined : user.email,
      client_reference_id:type+":"+id, subscription_data:{metadata:{referenceType:type,referenceId:id}},
      allow_promotion_codes:true,
      ...(school ? {billing_address_collection:"required" as const, tax_id_collection:{enabled:true}} : {}),
      success_url:appUrl()+"/plans?done="+plan, cancel_url:appUrl()+"/plans",
    },{idempotencyKey:key+":"+(receipt?.externalId ?? sub?.stripeSubscriptionId ?? "first")});
    if (!session.id || !session.url) return "/plans?unavailable=1";
    const values = {state:"checkout",externalId:session.id,units:quantity};
    await tx.insert(operation).values({key,...values}).onConflictDoUpdate({target:operation.key,set:values});
    return session.url;
  }).catch(() => "/plans?unavailable=1");
  redirect(target);
}

export async function openPortal() {
  const { user, dept } = await requireTeacher();
  const sub = (await existing("user", user.id)) ?? (dept && await isDepartmentAdmin(user.id,dept.org.id) ? await existing("organization", dept.org.id) : undefined);
  if (!sub?.stripeCustomerId || !stripeConfigured()) redirect("/plans");
  const portal = await stripe().billingPortal.sessions.create({ customer: sub.stripeCustomerId, return_url: `${appUrl()}/plans` });
  redirect(portal.url);
}

const FEEDBACK = new Set(["too_expensive", "unused", "switched_service", "low_quality", "missing_features", "other"]);

export async function cancelPro(form: FormData) {
  const { user } = await requireTeacher();
  checkAction([], form);
  const sub = await existing("user", user.id);
  if (!sub?.stripeSubscriptionId) redirect("/plans");
  await stripe().subscriptions.update(sub.stripeSubscriptionId, {
    cancel_at_period_end: true,
    cancellation_details: { feedback: FEEDBACK.has(String(form.get("reason"))) ? (String(form.get("reason")) as Stripe.SubscriptionUpdateParams.CancellationDetails.Feedback) : undefined },
  });
  await db.update(subscription).set({ cancelAtPeriodEnd: true, updatedAt: new Date() }).where(and(eq(subscription.id, sub.id),eq(subscription.stripeSubscriptionId,sub.stripeSubscriptionId)));
  revalidatePath("/plans");
  redirect("/plans/cancel?done=1");
}

export async function undoCancel() {
  const { user } = await requireTeacher();
  const sub = await existing("user", user.id);
  if (!sub?.stripeSubscriptionId) redirect("/plans");
  await stripe().subscriptions.update(sub.stripeSubscriptionId, { cancel_at_period_end: false });
  await db.update(subscription).set({ cancelAtPeriodEnd: false, updatedAt: new Date() }).where(and(eq(subscription.id, sub.id),eq(subscription.stripeSubscriptionId,sub.stripeSubscriptionId)));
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
  await db.update(subscription).set({ pausedUntil: resumes, updatedAt: new Date() }).where(and(eq(subscription.id, sub.id),eq(subscription.stripeSubscriptionId,sub.stripeSubscriptionId)));
  revalidatePath("/plans");
  redirect("/plans?paused=1");
}
