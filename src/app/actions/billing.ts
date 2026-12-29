"use server";

import { and, eq, gt, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type Stripe from "stripe";
import { checkAction } from "@/lib/action-input";
import { ATTEMPT_MS, findCheckout, settled, subscriptionOf } from "@/lib/checkout-recovery";
import { recordAgreement } from "@/lib/agreements";
import { currentContract, settleRefund, withdraw } from "@/lib/contracts";
import { db, type DB } from "@/lib/db";
import { invitation, member, user as teacher } from "@/lib/db/auth-schema";
import { operation, subscription } from "@/lib/db/app-schema";
import { LEGAL_VERSION } from "@/lib/legal/identity";
import { isOwnPlan, type OwnPlan } from "@/lib/credits-plans";
import { OWN_PENCE, pounds, PRICE_NOTICE_DAYS } from "@/lib/legal/offer";
import { salesOpen } from "@/lib/ops/sales";
import { pausedNow, pauseOf, summerPause } from "@/lib/pause";
import { priceFor } from "@/lib/plan-prices";
import { appUrl } from "@/lib/site";
import { stripe, stripeConfigured } from "@/lib/stripe";
import { isDepartmentAdmin, requireTeacher } from "@/lib/session";

const payMessage = (plan: OwnPlan) => `You pay ${pounds(OWN_PENCE[plan])} today and ${pounds(OWN_PENCE[plan])} every month until you cancel. Cancel online at any time in Plans. Cancel within 14 days for a full refund. We give ${PRICE_NOTICE_DAYS} days' notice of any price rise and send reminders about every six months.`;

type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];
type Payer = "user" | "organization";
const TUTOR_UNITS = 1000;
const unavailable = "/plans?unavailable=1";
const existing = "/plans?existing=1";
const checking = "/plans?checking=1";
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
  if (!salesOpen()) redirect("/plans?setup=1");
  const plan = form.get("plan");
  if (!isOwnPlan(plan) && plan !== "school") redirect("/plans");
  const school = plan === "school";
  if (school && (!dept || !await isDepartmentAdmin(user.id, dept.org.id))) redirect("/department");
  const type = school ? "organization" : "user";
  const id = school ? dept!.org.id : user.id;
  const quantity = school ? Number(form.get("seats") ?? 5) : 1;
  const price = priceFor(plan);
  const units = plan === "tutor" ? TUTOR_UNITS : quantity;
  if (!price || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 200) redirect("/plans?setup=1");
  if (form.get("agree") !== "on") redirect(`/plans/order?plan=${plan}${school ? `&seats=${quantity}` : ""}&agree=1`);
  const key = "checkout:" + type + ":" + id;
  const begin = async (tx: Tx) => {
    const attempt = crypto.randomUUID();
    const intent = { state: "creating", externalId: attempt, units, expiresAt: new Date(Date.now() + ATTEMPT_MS) };
    await tx.insert(operation).values({ key, ...intent }).onConflictDoUpdate({ target: operation.key, set: intent });
    return { attempt };
  };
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
      if (!receipt.externalId || !receipt.expiresAt) return existing;
      if (receipt.expiresAt > new Date() && receipt.units === units) return { attempt: receipt.externalId };
      if (!settled(receipt)) return checking;
    }
    if (receipt?.externalId) {
      const prior = receipt.state === "creating" ? (await findCheckout(receipt)).session : await stripe().checkout.sessions.retrieve(receipt.externalId);
      if (!prior) return begin(tx);
      if (receipt.state === "creating") await tx.update(operation).set({ state: "checkout", externalId: prior.id, expiresAt: null }).where(eq(operation.key, key));
      if (prior.status === "open") {
        if (receipt.units === units) return prior.url ?? existing;
        if (school) return existing;
        await stripe().checkout.sessions.expire(prior.id);
        return begin(tx);
      }
      const linked = subscriptionOf(prior);
      if (prior.status !== "expired" && (!linked || linked !== sub?.stripeSubscriptionId)) return existing;
    }
    return begin(tx);
  };
  const intent = await db.transaction(prepare).catch(() => unavailable);
  if (typeof intent === "string") redirect(intent);
  await recordAgreement(user.id, school ? ["school-terms", "school-data-agreement"] : ["terms"]);
  const target = await db.transaction(async tx => {
    await lock(tx, key);
    const [sub] = await tx.select().from(subscription).where(payer(type, id));
    if (sub && !ended.includes(sub.status)) return existing;
    const [saved] = await tx.select().from(operation).where(eq(operation.key, key));
    if (!saved || saved.state !== "creating" || saved.externalId !== intent.attempt || !saved.expiresAt) return existing;
    const agreedAt = new Date(saved.expiresAt.getTime() - ATTEMPT_MS).toISOString();
    const session = await stripe().checkout.sessions.create({
      mode: "subscription", line_items: [{ price, quantity }],
      customer: sub?.stripeCustomerId ?? undefined,
      customer_email: sub?.stripeCustomerId ? undefined : user.email,
      client_reference_id: type + ":" + id, subscription_data: { metadata: { referenceType: type, referenceId: id, terms: LEGAL_VERSION, agreedAt, buyer: user.id } },
      ...(plan === "school" ? {} : { custom_text: { submit: { message: payMessage(plan) } } }),
      ...(school ? { allow_promotion_codes: true, billing_address_collection: "required" as const, tax_id_collection: { enabled: true } } : {}),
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
    const renews = updated.items?.data[0]?.current_period_end;
    await tx.update(subscription).set({
      cancelAtPeriodEnd: updated.cancel_at_period_end,
      ...pauseOf(updated),
      ...(renews ? { periodEnd: new Date(renews * 1000) } : {}),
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

export async function withdrawPro(form: FormData) {
  const { user } = await requireTeacher();
  checkAction([], form);
  const row = await currentContract(user.id);
  if (!row || !(await withdraw(row.id))) redirect("/plans/cancel");
  const settled = await settleRefund(row.id).catch(() => null);
  if (settled) await db.update(subscription).set({ status: settled.status, cancelAtPeriodEnd: false, updatedAt: new Date() }).where(eq(subscription.stripeSubscriptionId, row.id));
  revalidatePath("/plans");
  redirect("/plans/cancel?done=refund");
}

export async function undoCancel() {
  const { user } = await requireTeacher();
  return changePro(user.id, { cancel_at_period_end: false }, "/plans");
}

export async function pauseForSummer() {
  const { user } = await requireTeacher();
  const [sub] = await db.select().from(subscription).where(payer("user", user.id));
  const offer = sub && summerPause(sub);
  if (!offer) redirect("/plans/cancel?late=1");
  return changePro(user.id, {
    pause_collection: { behavior: "void", resumes_at: Math.floor(offer.until.getTime() / 1000) },
    metadata: { pausedFrom: String(Math.floor(offer.from.getTime() / 1000)) },
  }, "/plans?paused=1");
}

export async function resumePro(form: FormData) {
  const { user } = await requireTeacher();
  checkAction([], form);
  const [sub] = await db.select().from(subscription).where(payer("user", user.id));
  if (!sub?.pausedUntil || sub.pausedUntil <= new Date()) redirect("/plans");
  const charged = pausedNow(sub);
  if (charged !== (form.get("charge") === "yes")) redirect("/plans?check=1");
  const change: Stripe.SubscriptionUpdateParams = { pause_collection: "", metadata: { pausedFrom: "" } };
  if (charged) Object.assign(change, { billing_cycle_anchor: { type: "now" }, proration_behavior: "none", payment_behavior: "error_if_incomplete" } satisfies Stripe.SubscriptionUpdateParams);
  return changePro(user.id, change, "/plans?resumed=1");
}
