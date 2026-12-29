import "server-only";
import { and, eq, gt, inArray, isNotNull, isNull, lt, lte, or } from "drizzle-orm";
import type Stripe from "stripe";
import { londonDay, midnight } from "@/lib/credits";
import { isOwnPlan, OWN_PLANS, PLANS } from "@/lib/credits-plans";
import { db } from "@/lib/db";
import { contract, legalNotice, subscription } from "@/lib/db/app-schema";
import { user } from "@/lib/db/auth-schema";
import { addMonths } from "@/lib/dates";
import { sendEmail } from "@/lib/email/send";
import { endedEmail, orderEmail, reminderEmail } from "@/lib/email/templates";
import { cancellingText } from "@/lib/legal/cancelling";
import { contactLine, legalIdentity, whoWeAre } from "@/lib/legal/identity";
import { plainText } from "@/lib/legal/markdown";
import { COOLING_OFF_DAYS, keyInformation, planDescription, pounds, REMINDER_DAYS } from "@/lib/legal/offer";
import { dataAgreementText, schoolTermsText } from "@/lib/legal/school";
import { termsText } from "@/lib/legal/terms";
import { ownPlanFor } from "@/lib/plan-prices";
import { appUrl } from "@/lib/site";
import { stripe } from "@/lib/stripe";

export { addMonths };

export type Contract = typeof contract.$inferSelect;

const DAY = 86400000;
const CLAIM_MS = 120000;

export function longDate(date: Date) {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
}

export function coolingOffEnds(startedAt: Date) {
  const day = londonDay(startedAt);
  day.setUTCDate(day.getUTCDate() + COOLING_OFF_DAYS + 1);
  return midnight(day);
}

export function canWithdraw(row: Pick<Contract, "plan" | "startedAt" | "withdrawnAt">, now = new Date()) {
  return isOwnPlan(row.plan) && !row.withdrawnAt && now < coolingOffEnds(row.startedAt);
}

export function reminderDue(row: Pick<Contract, "startedAt" | "remindedFor" | "pausedUntil">, payment: Date, pausedUntil: Date | null, now = new Date()) {
  if (payment <= now || payment.getTime() - now.getTime() > REMINDER_DAYS * DAY) return false;
  if (pausedUntil && payment < pausedUntil) return false;
  if (row.remindedFor && row.remindedFor >= payment) return false;
  const pause = pausedUntil ?? row.pausedUntil;
  if (pause && payment >= pause && (!row.remindedFor || row.remindedFor < pause)) return true;
  const periodEnd = addMonths(row.remindedFor ?? row.startedAt, 6);
  return londonDay(addMonths(payment, 1)) > londonDay(periodEnd);
}

function footer() {
  const id = legalIdentity();
  return `${whoWeAre(id)} ${contactLine(id)}`;
}

async function queue(key: string, contractId: string, recipient: string, email: { subject: string; html: string; text: string }) {
  const [created] = await db.insert(legalNotice).values({ key, contractId, recipient, ...email }).onConflictDoNothing().returning({ key: legalNotice.key });
  if (created) await deliver(key);
}

async function deliver(key: string) {
  const [row] = await db
    .update(legalNotice)
    .set({ claimedAt: new Date() })
    .where(and(eq(legalNotice.key, key), isNull(legalNotice.sentAt), or(isNull(legalNotice.claimedAt), lt(legalNotice.claimedAt, new Date(Date.now() - CLAIM_MS)))))
    .returning();
  if (!row) return false;
  try {
    await sendEmail({ to: row.recipient, subject: row.subject, html: row.html, text: row.text });
    await db.update(legalNotice).set({ sentAt: new Date() }).where(eq(legalNotice.key, key));
    return true;
  } catch {
    console.warn("[legal] A plan notice was not sent and will be retried");
    return false;
  }
}

export async function deliverPending() {
  const rows = await db.select({ key: legalNotice.key }).from(legalNotice).where(isNull(legalNotice.sentAt)).orderBy(legalNotice.createdAt).limit(50);
  let sent = 0;
  for (const { key } of rows) if (await deliver(key)) sent++;
  return { sent, waiting: rows.length - sent };
}

function ownPlan(row: Pick<Contract, "plan">) {
  return isOwnPlan(row.plan) ? row.plan : "pro";
}

function planName(row: Pick<Contract, "plan">) {
  return `Setwise ${row.plan === "school" ? "School" : PLANS[ownPlan(row)].label}`;
}

function confirmation(row: Contract) {
  const base = appUrl();
  const school = row.plan === "school";
  const total = pounds(row.pricePence * row.seats);
  const rows: [string, string][] = school
    ? [
        ["Plan", `Setwise School, ${row.seats} teacher ${row.seats === 1 ? "place" : "places"}`],
        ["Started", longDate(row.startedAt)],
        ["Price", `${pounds(row.pricePence)} for each place, ${total} a month in all, until the school ends the plan`],
        ["How to end it", "A department admin can end it at any time from Plans, under Manage billing"],
        ["Terms agreed", `Version ${row.termsVersion}`],
      ]
    : [["Started", longDate(row.startedAt)], ["Last day for a full refund", longDate(new Date(coolingOffEnds(row.startedAt).getTime() - 1))], ...keyInformation(ownPlan(row)), ["What you get", planDescription(ownPlan(row))], ["Terms agreed", `Version ${row.termsVersion}`]];
  const documents = school
    ? [["School terms", schoolTermsText()], ["School data agreement", dataAgreementText()], ["Terms of use", termsText()]]
    : [["Cancelling and refunds", cancellingText()], ["Terms of use", termsText()]];
  return orderEmail({
    plan: planName(row),
    rows,
    url: `${base}/plans`,
    terms: documents.map(([title, source]) => `${title.toUpperCase()}\n\n${plainText(source, base)}`).join("\n\n\n"),
    footer: footer(),
  });
}

function ending(row: Contract, ends: Date) {
  const ended = ends <= new Date();
  const school = row.plan === "school";
  const plan = planName(row);
  const rows: [string, string][] = [[ended ? "Ended" : "Ends", longDate(ends)]];
  if (row.withdrawnAt) rows.push(["Your refund", "We're returning everything you paid to the card you used. It will be sent within 14 days of your cancellation, and usually much sooner."]);
  else if (!school && canWithdraw(row)) rows.push(["Want your money back?", `You can still have a full refund if you ask by ${longDate(new Date(coolingOffEnds(row.startedAt).getTime() - 1))}. Go to ${appUrl()}/plans/cancel or reply by email.`]);
  rows.push(["Payments", "You won't be charged for this plan again after it ends."]);
  rows.push(["Your papers", "Papers, classes and templates stay in each teacher's account on the free plan."]);
  if (school) rows.push(["Department data", "We delete the department 30 days after the plan ends. Copy anything you need before then, or ask us to return it."]);
  return endedEmail({ plan, date: longDate(ends), ended, rows, footer: footer() });
}

const seconds = (value?: number | null) => (value ? new Date(value * 1000) : null);

export async function noteContract(sub: Stripe.Subscription) {
  const { terms, agreedAt, buyer, referenceType, referenceId } = sub.metadata ?? {};
  if (!terms || !agreedAt || !buyer || !referenceId || ["incomplete", "incomplete_expired"].includes(sub.status)) return;
  const item = sub.items.data[0];
  const [known] = await db.select({ id: contract.id }).from(contract).where(eq(contract.id, sub.id));
  if (!known) {
    const [person] = await db.select({ email: user.email }).from(user).where(eq(user.id, buyer));
    if (!person) return;
    await db.insert(contract).values({
      id: sub.id,
      referenceType,
      referenceId,
      buyerId: buyer,
      email: person.email,
      plan: referenceType === "organization" ? "school" : ownPlanFor(item.price.id) ?? "pro",
      termsVersion: terms,
      agreedAt: new Date(agreedAt),
      startedAt: new Date(sub.created * 1000),
      pricePence: item.price.unit_amount ?? 0,
      seats: item.quantity ?? 1,
    }).onConflictDoNothing();
  }
  const cancelled = seconds(sub.canceled_at);
  const ends = cancelled ? (sub.cancel_at_period_end && sub.status !== "canceled" ? seconds(item.current_period_end) : seconds(sub.ended_at)) ?? cancelled : null;
  const pause = seconds(sub.pause_collection?.resumes_at);
  const [row] = await db.update(contract).set({ endsAt: ends, seats: item.quantity ?? 1, ...(pause ? { pausedUntil: pause } : {}) }).where(eq(contract.id, sub.id)).returning();
  if (!row) return;
  await queue(`start:${row.id}`, row.id, row.email, confirmation(row));
  if (cancelled && ends) await queue(row.withdrawnAt ? `end:${row.id}:refund` : `end:${row.id}:${sub.canceled_at}`, row.id, row.email, ending(row, ends));
}

export async function currentContract(userId: string) {
  const [row] = await db
    .select({ contract })
    .from(contract)
    .innerJoin(subscription, eq(subscription.stripeSubscriptionId, contract.id))
    .where(and(eq(subscription.referenceType, "user"), eq(subscription.referenceId, userId)));
  return row?.contract ?? null;
}

export async function withdraw(contractId: string, now = new Date()) {
  const [row] = await db.select().from(contract).where(eq(contract.id, contractId));
  if (!row || !canWithdraw(row, now)) return false;
  const [saved] = await db.update(contract).set({ withdrawnAt: now, refund: "due" }).where(and(eq(contract.id, contractId), isNull(contract.withdrawnAt))).returning();
  if (saved) await queue(`end:${saved.id}:refund`, saved.id, saved.email, ending(saved, now));
  return Boolean(saved);
}

export async function settleRefund(contractId: string) {
  const [row] = await db.select().from(contract).where(and(eq(contract.id, contractId), eq(contract.refund, "due")));
  if (!row) return null;
  const remote = await stripe().subscriptions.retrieve(row.id);
  const sub = remote.status === "canceled" ? remote : await stripe().subscriptions.cancel(row.id, { invoice_now: false, prorate: false });
  const invoices = await stripe().invoices.list({ subscription: row.id, limit: 20 });
  let refunded = 0;
  for (const invoice of invoices.data) {
    if (invoice.status === "open") await stripe().invoices.voidInvoice(invoice.id);
    if (invoice.status !== "paid") continue;
    const payments = await stripe().invoicePayments.list({ invoice: invoice.id, status: "paid", limit: 20 });
    let returned = 0;
    for (const payment of payments.data) {
      const intent = payment.payment.payment_intent;
      if (!intent) continue;
      await stripe()
        .refunds.create({ payment_intent: typeof intent === "string" ? intent : intent.id, reason: "requested_by_customer" }, { idempotencyKey: `setwise:refund:${payment.id}` })
        .catch((error: { code?: string }) => {
          if (error.code !== "charge_already_refunded") throw error;
        });
      returned += payment.amount_paid ?? 0;
    }
    if (returned < invoice.amount_paid) throw new Error("A payment could not be refunded");
    refunded += returned;
  }
  await db.update(contract).set({ refund: "paid", refundedPence: refunded }).where(eq(contract.id, row.id));
  return sub;
}

export async function settleRefunds() {
  const rows = await db.select({ id: contract.id }).from(contract).where(eq(contract.refund, "due")).limit(50);
  let waiting = 0;
  for (const { id } of rows) {
    await settleRefund(id).catch(() => {
      waiting++;
      console.error("[legal] A 14-day refund is still owed. Check the admin page");
    });
  }
  return { settled: rows.length - waiting, waiting };
}

export async function sendReminders(now = new Date()) {
  const rows = await db
    .select({ contract, periodEnd: subscription.periodEnd, pausedUntil: subscription.pausedUntil })
    .from(contract)
    .innerJoin(subscription, eq(subscription.stripeSubscriptionId, contract.id))
    .where(and(
      inArray(contract.plan, OWN_PLANS),
      eq(subscription.cancelAtPeriodEnd, false),
      inArray(subscription.status, ["active", "trialing", "past_due"]),
      isNotNull(subscription.periodEnd),
      gt(subscription.periodEnd, now),
      lte(subscription.periodEnd, new Date(now.getTime() + REMINDER_DAYS * DAY)),
    ));
  let sent = 0;
  for (const { contract: row, periodEnd, pausedUntil } of rows) {
    if (!periodEnd || !reminderDue(row, periodEnd, pausedUntil, now)) continue;
    try {
      const sub = await stripe().subscriptions.retrieve(row.id);
      if (sub.cancel_at_period_end || sub.status === "canceled") continue;
      const price = sub.items.data[0].price.unit_amount ?? row.pricePence;
      const change = price - row.pricePence;
      const details: [string, string][] = [
        ["Next payment", `${pounds(price)} on ${longDate(periodEnd)}. You'll owe this unless you cancel before that date.`],
        ["Previous payment", `${pounds(row.pricePence)}${change > 0 ? `. The new payment is ${pounds(change)} higher.` : ""}`],
        ["After that", `${pounds(price)} every month until you cancel${change > 0 ? `, which is ${pounds(change)} a month more than before` : ". Your earlier monthly payments were the same amount"}.`],
        ["The least you'll pay if you don't cancel in time", pounds(price)],
        ["The payment after this one", longDate(addMonths(periodEnd, 1))],
        ["How to cancel", `Go to ${appUrl()}/plans/cancel and confirm before ${longDate(periodEnd)}. You don't need to give notice. You can also contact us using the details below.`],
      ];
      await queue(`reminder:${row.id}:${periodEnd.toISOString().slice(0, 10)}`, row.id, row.email,
        reminderEmail({ plan: PLANS[ownPlan(row)].label, date: longDate(periodEnd), amount: pounds(price), rows: details, url: `${appUrl()}/plans/cancel`, footer: footer() }));
      await db.update(contract).set({ remindedFor: periodEnd, pricePence: price }).where(eq(contract.id, row.id));
      sent++;
    } catch {
      console.warn("[legal] A payment reminder needs a retry");
    }
  }
  return sent;
}
