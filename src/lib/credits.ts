import "server-only";
import { and, desc, eq, gt, gte, inArray, or, sql } from "drizzle-orm";
import { cache } from "react";
import { member } from "@/lib/db/auth-schema";
import { db, type DB } from "@/lib/db";
import { creditEvent, departmentSettings, operation, paper, subscription } from "@/lib/db/app-schema";
import { PLANS, type PlanName } from "@/lib/credits-plans";

export { PLANS, type PlanName };

const FIVE_HOURS = 5 * 60 * 60 * 1000;

type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];
type Exec = DB | Tx;

export function londonDay(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(now);
  const part = (key: string) => Number(parts.find(p => p.type === key)?.value);
  return new Date(Date.UTC(part("year"), part("month") - 1, part("day")));
}

export function midnight(day: Date) {
  const offset = Number(new Intl.DateTimeFormat("en-GB", { timeZone:"Europe/London", hour:"2-digit", hourCycle:"h23" }).format(day));
  return new Date(day.getTime() - offset * 3600000);
}

function monday(now: Date, days: number) {
  const date = londonDay(now);
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay()+6)%7 + days);
  return midnight(date);
}

export function weekStart(now = new Date()) {
  return monday(now,0);
}

export function nextWeekStart(now = new Date()) {
  return monday(now,7);
}

export function currentTerm(now = new Date()) {
  const day = londonDay(now);
  const year = day.getUTCFullYear();
  const boundary = (month: number, date = 1) => midnight(new Date(Date.UTC(year,month,date)));
  if (now >= boundary(8)) return { start:boundary(8),end:boundary(12),name:"Autumn term" };
  if (now < boundary(3,16)) return { start:boundary(0),end:boundary(3,16),name:"Spring term" };
  return { start:boundary(3,16),end:boundary(8),name:"Summer term" };
}

async function together<A, B, C>(exec: Exec, [a, b, c]: [() => Promise<A>, () => Promise<B>, () => Promise<C>]): Promise<[A, B, C]> {
  if (exec === db) return Promise.all([a(), b(), c()]);
  return [await a(), await b(), await c()];
}

async function sumSince(where: ReturnType<typeof and>, exec: Exec = db) {
  const r = await exec
    .select({ total: sql<number>`coalesce(sum(${creditEvent.amount}), 0)::int` })
    .from(creditEvent)
    .where(where);
  return Number(r[0]?.total ?? 0);
}

export async function closing(userId: string, exec: Exec) {
  const [receipt] = await exec.select({ key: operation.key }).from(operation).where(and(
    eq(operation.key, "checkout:user:" + userId), eq(operation.state, "closing"), gt(operation.expiresAt, new Date()),
  ));
  return Boolean(receipt);
}

export async function teamSpend(organizationId: string, term: ReturnType<typeof currentTerm>, exec: Exec = db) {
  const [row] = await exec.select({
    total: sql<number>`(coalesce(sum(${creditEvent.amount}), 0) + (
      select coalesce(sum(saved.units), 0) from operation saved
      where saved.state = 'closed-pool' and saved.external_id = ${organizationId}
        and saved.expires_at = ${term.end.toISOString()}::timestamp
        and not exists (select 1 from operation marker where marker.key = 'member:' || saved.key)
    ))::int`,
  }).from(creditEvent).where(and(eq(creditEvent.organizationId, organizationId), gte(creditEvent.createdAt, term.start)));
  return Number(row.total);
}

export async function getPlan(userId: string, organizationId?: string | null, exec: Exec = db): Promise<{ plan: PlanName; status?: string; cancelAtPeriodEnd?: boolean; periodEnd?: Date | null; pausedUntil?: Date | null }> {
  const mine = and(eq(subscription.referenceType, "user"), eq(subscription.referenceId, userId));
  const rows = await exec
    .select()
    .from(subscription)
    .where(organizationId ? or(mine, and(eq(subscription.referenceType, "organization"), eq(subscription.referenceId, organizationId))) : mine);
  const org = rows.find((r) => r.referenceType === "organization");
  if (org && ["active", "trialing", "past_due"].includes(org.status)) {
    return { plan: "school", status: org.status, cancelAtPeriodEnd: org.cancelAtPeriodEnd, periodEnd: org.periodEnd };
  }
  const s = rows.find((r) => r.referenceType === "user");
  if (s && ["active", "trialing", "past_due"].includes(s.status) && !(s.pausedUntil && s.pausedUntil > new Date())) {
    return { plan: "pro", status: s.status, cancelAtPeriodEnd: s.cancelAtPeriodEnd, periodEnd: s.periodEnd };
  }
  return { plan: "free", status: s?.status, cancelAtPeriodEnd: s?.cancelAtPeriodEnd, periodEnd: s?.periodEnd, pausedUntil: s?.pausedUntil };
}

export type Usage = {
  plan: PlanName;
  window: { used: number; limit: number; resetsAt: Date };
  weekly: { used: number; limit: number; resetsAt: Date };
  department?: { used: number; limit: number; mine: number; myLimit: number; termEnds: Date; termName: string };
  remaining: number;
};

export async function getUsage(userId: string, organizationId?: string | null, exec: Exec = db, needed = 1): Promise<Usage> {
  const now = new Date();
  const windowStart = new Date(now.getTime() - FIVE_HOURS);
  const [{ plan }, charges, weeklyUsed] = await together(exec, [
    () => getPlan(userId, organizationId, exec),
    async () => exec
      .select({ at: creditEvent.createdAt, net: sql<number>`sum(${creditEvent.amount})::int` })
      .from(creditEvent)
      .where(and(eq(creditEvent.userId, userId), gt(creditEvent.createdAt, windowStart),
        gt(creditEvent.amount, 0),
        sql`not exists (select 1 from credit_event reversed where reversed.id = 'refund:' || ${creditEvent.id})`))
      .groupBy(creditEvent.createdAt)
      .having(sql`sum(${creditEvent.amount}) > 0`)
      .orderBy(creditEvent.createdAt),
    () => sumSince(and(eq(creditEvent.userId, userId), gte(creditEvent.createdAt, weekStart(now))), exec),
  ]);
  const p = PLANS[plan];
  const windowUsed = charges.reduce((n, row) => n + row.net, 0);
  let released = 0;
  const frees = charges.find(row => {
    released += row.net;
    return windowUsed - released + needed <= p.window;
  });
  const windowReset = new Date((frees?.at ?? now).getTime() + FIVE_HOURS);

  if (plan === "school" && organizationId) {
    const term = currentTerm(now);
    const [[settings], deptUsed, mine] = await together(exec, [
      async () => exec.select().from(departmentSettings).where(eq(departmentSettings.organizationId, organizationId)).limit(1),
      () => teamSpend(organizationId, term, exec),
      () => sumSince(
        and(eq(creditEvent.organizationId, organizationId), eq(creditEvent.userId, userId), gte(creditEvent.createdAt, term.start)),
        exec,
      ),
    ]);
    const pool = settings?.creditsPerTerm ?? 1200;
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

export const pageUsage = cache((userId: string, organizationId?: string | null) => getUsage(userId, organizationId));

export type Spend = { userId: string; organizationId?: string | null; amount: number; reason: string };

export function nextAllowance(usage: Usage, cost: number) {
  const { window, weekly, department } = usage;
  const rolling = window.limit - window.used < cost ? window.resetsAt.getTime() : 0;
  const resets = department
    ? Math.min(department.limit - department.used, department.myLimit - department.mine) < cost ? department.termEnds.getTime() : 0
    : weekly.limit - weekly.used < cost ? weekly.resetsAt.getTime() : 0;
  return new Date(Math.max(rolling, resets));
}

export async function spend<T>(
  opts: Spend,
  create: (tx: Tx) => Promise<{ paperId?: string | null; result: T }>,
  replay?: { requestId: string; restore: (paperId: string) => T },
): Promise<{ ok: true; result: T; chargeId: string; replayed?: boolean } | { ok: false; usage: Usage; error?: string }> {
  if (!Number.isSafeInteger(opts.amount) || opts.amount < 1) throw new Error("Invalid debit");
  if (replay && !/^[a-f0-9-]{36}$/i.test(replay.requestId)) throw new Error("Invalid submission");
  const id = replay && `submission:${opts.userId}:${replay.requestId}`;
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"credits:" + opts.userId}))`);
    if (await closing(opts.userId, tx)) return { ok: false, usage: await getUsage(opts.userId, opts.organizationId, tx), error: "This account is closing." };
    if (replay && id) {
      const [prior] = await tx.select().from(creditEvent).where(and(eq(creditEvent.id, id), eq(creditEvent.userId, opts.userId)));
      if (prior) {
        if (!prior.paperId || prior.reason !== opts.reason || prior.amount !== opts.amount) {
          return { ok: false, usage: await getUsage(opts.userId, opts.organizationId, tx), error: "This form was already submitted. Open a new form." };
        }
        return { ok: true, chargeId: prior.id, result: replay.restore(prior.paperId), replayed: true };
      }
    }
    if (opts.organizationId) await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"pool:" + opts.organizationId}))`);
    const usage = await getUsage(opts.userId, opts.organizationId, tx, opts.amount);
    if (opts.organizationId && usage.plan === "school") {
      const members = await tx.select({uid:member.userId}).from(member).where(eq(member.organizationId,opts.organizationId));
      const [sub] = await tx.select().from(subscription).where(and(eq(subscription.referenceType,"organization"),eq(subscription.referenceId,opts.organizationId)));
      if (!members.some(m=>m.uid===opts.userId) || !sub?.seats || members.length > sub.seats) {
        return {ok:false as const,usage,error:"Your department needs to check its paid seats before using the shared pool."};
      }
    }
    if (usage.remaining < opts.amount) return { ok: false as const, usage };
    if (opts.reason.startsWith("paper:") || opts.reason === "version-b") {
      const active = await tx.select({ id:paper.id }).from(paper).where(and(eq(paper.userId,opts.userId),inArray(paper.status,["queued","generating"]))).limit(2);
      if (active.length >= 2) return { ok:false as const, usage, error:"Two papers are in progress. Wait for one to finish." };
    }
    const { paperId, result } = await create(tx);
    const [event] = await tx.insert(creditEvent).values({
      id,
      createdAt: new Date(),
      pending: opts.reason === "remake",
      userId: opts.userId,
      organizationId: usage.plan === "school" ? opts.organizationId : null,
      paperId: paperId ?? null,
      amount: opts.amount,
      reason: opts.reason,
    }).returning({id:creditEvent.id});
    return { ok: true as const, result, chargeId:event.id };
  });
}

export async function refund(opts: { userId:string; paperId?:string; chargeId?:string; amount:number; reason:string }, exec: Exec = db) {
  const [event] = await exec.select().from(creditEvent).where(and(
    eq(creditEvent.userId,opts.userId),
    eq(creditEvent.amount,opts.amount),
    opts.chargeId ? eq(creditEvent.id,opts.chargeId) : undefined,
    opts.paperId ? eq(creditEvent.paperId,opts.paperId) : undefined,
  )).orderBy(desc(creditEvent.createdAt)).limit(1);
  if (!event || event.amount <= 0) return;
  await exec.insert(creditEvent).values({
    id:"refund:" + event.id, userId:event.userId, organizationId:event.organizationId, paperId:event.paperId,
    createdAt:sql`(select created_at from credit_event where id = ${event.id})`, amount:-event.amount, reason:opts.reason,
  }).onConflictDoNothing({ target:creditEvent.id });
}

export async function recordCost(chargeId: string, pence: number) {
  const units = Math.round(pence * 1_000_000);
  const sum = sql`(coalesce(${creditEvent.costMicropence}, 0) + ${units}::int)`;
  await db.update(creditEvent).set({
    costMicropence: sum,
    costPence: sql`round(${sum} / 1000000.0)::int`,
  }).where(eq(creditEvent.id,chargeId));
}

export async function failRemake(chargeId:string) {
  await db.transaction(async tx => {
    const [event] = await tx.update(creditEvent).set({pending:false})
      .where(and(eq(creditEvent.id,chargeId),eq(creditEvent.pending,true))).returning();
    if (event) await refund({userId:event.userId,chargeId,amount:event.amount,reason:"refund:remake"},tx);
  });
}
