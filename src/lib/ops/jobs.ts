import "server-only";
import { asc, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { operation } from "@/lib/db/app-schema";
import { user } from "@/lib/db/auth-schema";

export type Job = "stalled" | "daily";
export type JobState = { job: Job; label: string; lastRun: Date | null; late: boolean };

const LATE_MS = 26 * 3600000;
const LABELS: Record<Job, string> = { stalled: "Rescue of stopped papers", daily: "Daily refunds, plan emails and clean-up" };
const JOBS = Object.keys(LABELS) as Job[];

export async function recordRun(job: Job, now = new Date()) {
  await db.insert(operation).values({ key: "job:" + job, state: "job", createdAt: now })
    .onConflictDoUpdate({ target: operation.key, set: { createdAt: now } });
}

export async function jobStates(now = new Date()): Promise<JobState[]> {
  const [rows, [first]] = await Promise.all([
    db.select({ key: operation.key, at: operation.createdAt }).from(operation).where(inArray(operation.key, JOBS.map((job) => "job:" + job))),
    db.select({ at: user.createdAt }).from(user).orderBy(asc(user.createdAt)).limit(1),
  ]);
  return JOBS.map((job) => {
    const lastRun = rows.find((r) => r.key === "job:" + job)?.at ?? null;
    const since = lastRun ?? first?.at;
    return { job, label: LABELS[job], lastRun, late: Boolean(since && now.getTime() - since.getTime() > LATE_MS) };
  });
}
