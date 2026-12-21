import "server-only";
import { and, eq, gte, sql } from "drizzle-orm";
import { db, type DB } from "@/lib/db";
import { creditEvent, departmentSettings, subscription } from "@/lib/db/app-schema";
import { PLANS, type PlanName } from "@/lib/credits-plans";

export { PLANS, type PlanName };

const FIVE_HOURS = 5 * 60 * 60 * 1000;

type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];
type Exec = DB | Tx;

export function weekStart(now = new Date()) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day);
  return d;
}

export function nextWeekStart(now = new Date()) {
  const d = weekStart(now);
  d.setUTCDate(d.getUTCDate() + 7);
  return d;
}

export function currentTerm(now = new Date()) {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  if (m >= 8) return { start: new Date(Date.UTC(y, 8, 1)), end: new Date(Date.UTC(y, 11, 31)), name: "Autumn term" };
  if (m <= 3 && !(m === 3 && now.getUTCDate() > 15))
    return { start: new Date(Date.UTC(y, 0, 1)), end: new Date(Date.UTC(y, 3, 15)), name: "Spring term" };
  return { start: new Date(Date.UTC(y, 3, 16)), end: new Date(Date.UTC(y, 7, 31)), name: "Summer term" };
}

async function sumSince(where: ReturnType<typeof and>, exec: Exec = db) {
  const r = await exec
    .select({ total: sql<number>`coalesce(sum(${creditEvent.amount}), 0)::int` })
    .from(creditEvent)
    .where(where);
  return Number(r[0]?.total ?? 0);
}

export async function getPlan(userId: string, organizationId?: string | null, exec: Exec = db): Promise<{ plan: PlanName; status?: string; cancelAtPeriodEnd?: boolean; periodEnd?: Date | null }> {
  if (organizationId) {
    const org = await exec
      .select()
      .from(subscription)
      .where(and(eq(subscription.referenceType, "organization"), eq(subscription.referenceId, organizationId)))
      .limit(1);
    if (org[0] && ["active", "trialing", "past_due"].includes(org[0].status)) {
      return { plan: "school", status: org[0].status, cancelAtPeriodEnd: org[0].cancelAtPeriodEnd, periodEnd: org[0].periodEnd };
    }
  }
  const mine = await exec
    .select()
    .from(subscription)
    .where(and(eq(subscription.referenceType, "user"), eq(subscription.referenceId, userId)))
    .limit(1);
  const s = mine[0];
  if (s && ["active", "trialing", "past_due"].includes(s.status) && !(s.pausedUntil && s.pausedUntil > new Date())) {
    return { plan: "pro", status: s.status, cancelAtPeriodEnd: s.cancelAtPeriodEnd, periodEnd: s.periodEnd };
  }
  return { plan: "free", status: s?.status, cancelAtPeriodEnd: s?.cancelAtPeriodEnd, periodEnd: s?.periodEnd };
}

export type Usage = {
  plan: PlanName;
  window: { used: number; limit: number; resetsAt: Date };
  weekly: { used: number; limit: number; resetsAt: Date };
  department?: { used: number; limit: number; mine: number; myLimit: number; termEnds: Date; termName: string };
  remaining: number;
};

export async function getUsage(userId: string, organizationId?: string | null, exec: Exec = db): Promise<Usage> {
  const now = new Date();
  const { plan } = await getPlan(userId, organizationId, exec);
  const p = PLANS[plan];
  const windowStart = new Date(now.getTime() - FIVE_HOURS);
  const windowUsed = await sumSince(and(eq(creditEvent.userId, userId), gte(creditEvent.createdAt, windowStart)), exec);
  const oldest = await exec
    .select({ t: sql<Date>`min(${creditEvent.createdAt})` })
    .from(creditEvent)
    .where(and(eq(creditEvent.userId, userId), gte(creditEvent.createdAt, windowStart), sql`${creditEvent.amount} > 0`));
  const oldestT = oldest[0]?.t ? new Date(oldest[0].t) : now;
  const windowReset = new Date(oldestT.getTime() + FIVE_HOURS);
  const ws = weekStart(now);
  const weeklyUsed = await sumSince(and(eq(creditEvent.userId, userId), gte(creditEvent.createdAt, ws)), exec);

  if (plan === "school" && organizationId) {
    const term = currentTerm(now);
    const settings = (await exec.select().from(departmentSettings).where(eq(departmentSettings.organizationId, organizationId)).limit(1))[0];
    const pool = settings?.creditsPerTerm ?? 1200;
    const deptUsed = await sumSince(and(eq(creditEvent.organizationId, organizationId), gte(creditEvent.createdAt, term.start)), exec);
    const mine = await sumSince(
      and(eq(creditEvent.organizationId, organizationId), eq(creditEvent.userId, userId), gte(creditEvent.createdAt, term.start)),
      exec,
    );
    const myLimit = settings?.memberLimits?.[userId] ?? pool;
    const remaining = Math.max(0, Math.min(pool - deptUsed, myLimit - mine, p.window - windowUsed));
    return {
      plan,
      window: { used: windowUsed, limit: p.window, resetsAt: windowReset },
      weekly: { used: weeklyUsed, limit: 0, resetsAt: nextWeekStart(now) },
      department: { used: deptUsed, limit: pool, mine, myLimit, termEnds: term.end, termName: term.name },
      remaining,
    };
  }

  const remaining = Math.max(0, Math.min(p.weekly - weeklyUsed, p.window - windowUsed));
  return {
    plan,
    window: { used: windowUsed, limit: p.window, resetsAt: windowReset },
    weekly: { used: weeklyUsed, limit: p.weekly, resetsAt: nextWeekStart(now) },
    remaining,
  };
}

export type Spend = { userId: string; organizationId?: string | null; amount: number; reason: string };

export async function spend<T>(
  opts: Spend,
  create: (tx: Tx) => Promise<{ paperId?: string | null; result: T }>,
): Promise<{ ok: true; result: T } | { ok: false; usage: Usage }> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`credits:${opts.organizationId ?? opts.userId}`}))`);
    const usage = await getUsage(opts.userId, opts.organizationId, tx);
    if (usage.remaining < opts.amount) return { ok: false as const, usage };
    const { paperId, result } = await create(tx);
    await tx.insert(creditEvent).values({
      userId: opts.userId,
      organizationId: opts.organizationId ?? null,
      paperId: paperId ?? null,
      amount: opts.amount,
      reason: opts.reason,
    });
    return { ok: true as const, result };
  });
}

export async function charge(opts: { userId: string; organizationId?: string | null; paperId?: string; amount: number; reason: string }) {
  await db.insert(creditEvent).values({
    userId: opts.userId,
    organizationId: opts.organizationId ?? null,
    paperId: opts.paperId ?? null,
    amount: opts.amount,
    reason: opts.reason,
  });
}

export async function refund(opts: { userId: string; organizationId?: string | null; paperId?: string; amount: number; reason: string }) {
  await charge({ ...opts, amount: -Math.abs(opts.amount) });
}

export async function recordCost(paperId: string, pence: number) {
  await db
    .update(creditEvent)
    .set({ costPence: sql`coalesce(${creditEvent.costPence}, 0) + ${Math.round(pence)}` })
    .where(and(eq(creditEvent.paperId, paperId), sql`${creditEvent.amount} > 0`));
}
