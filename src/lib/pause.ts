import type Stripe from "stripe";
import { addMonths } from "@/lib/dates";

export type Pausable = { status?: string; cancelAtPeriodEnd?: boolean; periodEnd?: Date | null; pausedFrom?: Date | null; pausedUntil?: Date | null };

const FIRST_MONTH = 4;
const SEPTEMBER = 8;

export function pauseOf(sub: Pick<Stripe.Subscription, "pause_collection" | "metadata">) {
  const until = sub.pause_collection?.resumes_at;
  const from = Number(sub.metadata?.pausedFrom);
  return {
    pausedUntil: until ? new Date(until * 1000) : null,
    pausedFrom: until && Number.isSafeInteger(from) && from > 0 ? new Date(from * 1000) : null,
  };
}

export function pausedNow(sub: Pausable, now = new Date()) {
  return Boolean(sub.pausedUntil && sub.pausedUntil > now && !(sub.pausedFrom && sub.pausedFrom > now));
}

export function firstPayment(periodEnd: Date, after: Date) {
  let months = 0;
  while (addMonths(periodEnd, months) < after && months < 24) months++;
  return addMonths(periodEnd, months);
}

export function summerPause(sub: Pausable, now = new Date()) {
  if (now.getUTCMonth() < FIRST_MONTH || now.getUTCMonth() >= SEPTEMBER) return null;
  const until = new Date(Date.UTC(now.getUTCFullYear(), SEPTEMBER, 1));
  if (!sub.status || !["active", "trialing"].includes(sub.status) || sub.cancelAtPeriodEnd || !sub.periodEnd) return null;
  if (sub.pausedUntil && sub.pausedUntil > now) return null;
  if (sub.periodEnd <= now || sub.periodEnd >= until) return null;
  return { from: sub.periodEnd, until, next: firstPayment(sub.periodEnd, until) };
}
