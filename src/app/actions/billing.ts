"use server";

import { and, eq, gt, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type Stripe from "stripe";
import { checkAction } from "@/lib/action-input";
import { db, type DB } from "@/lib/db";
import { invitation, member, user as teacher } from "@/lib/db/auth-schema";
import { operation, subscription } from "@/lib/db/app-schema";
import { appUrl } from "@/lib/site";
import { stripe, stripeConfigured } from "@/lib/stripe";
import { isDepartmentAdmin, requireTeacher } from "@/lib/session";

type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];
type Payer = "user" | "organization";
const unavailable = "/plans?unavailable=1";
const existing = "/plans?existing=1";
const ended = ["canceled", "incomplete_expired"];

function payer(type: Payer, id: string) {
  return and(eq(subscription.referenceType, type), eq(subscription.referenceId, id));
}

async function lock(tx: Tx, key: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${key}))`);
}

export async function startCheckout(form: FormData) {
  const { user, dept } = await requireTeacher();
  checkAction([], form);
  if (!stripeConfigured()) redirect("/plans?setup=1");
  const plan = form.get("plan");
  if (plan !== "pro" && plan !== "school") redirect("/plans");
  const school = plan === "school";
  if (school && (!dept || !await isDepartmentAdmin(user.id, dept.org.id))) redirect("/department");
  const type = school ? "organization" : "user";
  const id = school ? dept!.org.id : user.id;
  const quantity = school ? Number(form.get("seats") ?? 5) : 1;
  const price = school ? process.env.STRIPE_PRICE_SCHOOL_SEAT : process.env.STRIPE_PRICE_PRO;
  if (!price || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 200) redirect("/plans?setup=1");
  const key = "checkout:" + type + ":" + id;
  const prepare = async (tx: Tx) => {
    await lock(tx, key);
    const [sub] = await tx.select().from(subscription).where(payer(type, id));
    if (sub && !ended.includes(sub.status)) return existing;
    if (school) {
      const team = await tx.select().from(member).where(eq(member.organizationId, id));
      if (!team.some(m => m.userId === user.id && ["admin", "owner"].includes(m.role))) return "/department";
      const pending = await tx.select({ id: invitation.id }).from(invitation).where(and(
        eq(invitation.organizationId, id), eq(invitation.status, "pending"), gt(invitation.expiresAt, new Date()),
      ));
      if (quantity < team.length + pending.length) return "/plans?seats=1";
    } else {
      const [account] = await tx.select({ id: teacher.id }).from(teacher).where(eq(teacher.id, id));
      if (!account) return "/sign-in";
    }
    const [receipt] = await tx.select().from(operation).where(eq(operation.key, key));
    if (receipt?.state === "closing" && receipt.expiresAt && receipt.expiresAt > new Date()) return unavailable;
    if (receipt?.state === "creating") {
      if (!receipt.externalId || !receipt.expiresAt || receipt.expiresAt <= new Date() || receipt.units !== quantity) return existing;
      return { attempt: receipt.externalId };
    }
    if (receipt?.externalId) {
      const prior = await stripe().checkout.sessions.retrieve(receipt.externalId);
      if (prior.status === "open") return prior.url && receipt.units === quantity ? prior.url : existing;
      const linked = typeof prior.subscription === "string" ? prior.subscription : prior.subscription?.id;
      if (prior.status !== "expired" && (!linked || linked !== sub?.stripeSubscriptionId)) return existing;
    }
    const attempt = crypto.randomUUID();
    const intent = { state: "creating", externalId: attempt, units: quantity, expiresAt: new Date(Date.now() + 23 * 3600000) };
    await tx.insert(operation).values({ key, ...intent }).onConflictDoUpdate({ target: operation.key, set: intent });
    return { attempt };
  };
  const intent = await db.transaction(prepare).catch(() => unavailable);
  if (typeof intent === "string") redirect(intent);
  const target = await db.transaction(async tx => {
    await lock(tx, key);
    const [sub] = await tx.select().from(subscription).where(payer(type, id));
    if (sub && !ended.includes(sub.status)) return existing;
    const [saved] = await tx.select().from(operation).where(eq(operation.key, key));
    if (!saved || saved.state !== "creating" || saved.externalId !== intent.attempt) return existing;
    const session = await stripe().checkout.sessions.create({
      mode: "subscription", line_items: [{ price, quantity }],
      customer: sub?.stripeCustomerId ?? undefined,
      customer_email: sub?.stripeCustomerId ? undefined : user.email,
      client_reference_id: type + ":" + id, subscription_data: { metadata: { referenceType: type, referenceId: id } },
      allow_promotion_codes: true,
      ...(school ? { billing_address_collection: "required" as const, tax_id_collection: { enabled: true } } : {}),
      success_url: appUrl() + "/plans?done=" + plan, cancel_url: appUrl() + "/plans",
    }, { idempotencyKey: "setwise:" + intent.attempt });
    if (!session.id || !session.url) return unavailable;
    await tx.update(operation).set({ state: "checkout", externalId: session.id, expiresAt: null }).where(eq(operation.key, key));
    return session.url;
  }).catch(() => unavailable);
  redirect(target);
}

export async function openPortal(type: Payer) {
  const { user, dept } = await requireTeacher();
  if (!stripeConfigured() || (type !== "user" && type !== "organization")) redirect("/plans");
  if (type === "organization" && (!dept || !await isDepartmentAdmin(user.id, dept.org.id))) redirect("/plans");
  const [sub] = await db.select().from(subscription).where(payer(type, type === "user" ? user.id : dept!.org.id));
  if (!sub?.stripeCustomerId) redirect("/plans");
  const portal = await stripe().billingPortal.sessions.create({
    customer: sub.stripeCustomerId, return_url: `${appUrl()}/plans`,
  }).catch(() => null);
  redirect(portal?.url ?? unavailable);
}

const FEEDBACK = new Set(["too_expensive", "unused", "switched_service", "low_quality", "missing_features", "other"]);

async function changePro(userId: string, change: Stripe.SubscriptionUpdateParams, target: string) {
  if (!stripeConfigured()) redirect("/plans?setup=1");
  const destination = await db.transaction(async tx => {
    await lock(tx, "checkout:user:" + userId);
    const [sub] = await tx.select().from(subscription).where(payer("user", userId));
    if (!sub?.stripeSubscriptionId || ended.includes(sub.status)) return "/plans";
    const updated = await stripe().subscriptions.update(sub.stripeSubscriptionId, change);
    if (updated.id !== sub.stripeSubscriptionId) return unavailable;
    await tx.update(subscription).set({
      cancelAtPeriodEnd: updated.cancel_at_period_end,
      pausedUntil: updated.pause_collection?.resumes_at ? new Date(updated.pause_collection.resumes_at * 1000) : null,
      status: updated.status,
      updatedAt: new Date(),
    }).where(eq(subscription.id, sub.id));
    return target;
  }).catch(() => unavailable);
  revalidatePath("/plans");
  redirect(destination);
}

export async function cancelPro(form: FormData) {
  const { user } = await requireTeacher();
  checkAction([], form);
  const reason = String(form.get("reason"));
  return changePro(user.id, {
    cancel_at_period_end: true,
    cancellation_details: { feedback: FEEDBACK.has(reason) ? reason as Stripe.SubscriptionUpdateParams.CancellationDetails.Feedback : undefined },
  }, "/plans/cancel?done=1");
}

export async function undoCancel() {
  const { user } = await requireTeacher();
  return changePro(user.id, { cancel_at_period_end: false }, "/plans");
}

export async function pauseForSummer() {
  const { user } = await requireTeacher();
  const now = new Date();
  const year = now.getUTCMonth() >= 8 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
  const resumes = new Date(Date.UTC(year, 8, 1));
  return changePro(user.id, {
    pause_collection: { behavior: "void", resumes_at: Math.floor(resumes.getTime() / 1000) },
  }, "/plans?paused=1");
}
