import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import journal from "../../../drizzle/meta/_journal.json";
import { jobStates } from "./jobs";

export async function pendingMigrations() {
  const result = await db.execute(sql`select max(created_at) as latest from drizzle.__drizzle_migrations`);
  const rows = (result as { rows: { latest: string | number | null }[] }).rows;
  const latest = Number(rows[0]?.latest ?? 0);
  return journal.entries.filter((entry) => entry.when > latest).length;
}

export async function health(now = new Date()) {
  try {
    await db.execute(sql`select 1`);
  } catch {
    return { ok: false, database: "problem", migrations: "unknown", jobs: "unknown" };
  }
  const [migrations, jobs] = await Promise.all([
    pendingMigrations().then((n) => (n ? "problem" : "ok"), () => "problem"),
    jobStates(now).then((states) => (states.some((s) => s.late) ? "problem" : "ok"), () => "problem"),
  ]);
  return { ok: migrations === "ok" && jobs === "ok", database: "ok", migrations, jobs };
}
