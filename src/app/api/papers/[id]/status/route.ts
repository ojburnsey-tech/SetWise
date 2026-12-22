import { and, eq, sql } from "drizzle-orm";
import { after, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { paper } from "@/lib/db/app-schema";
import { recover, isStalled } from "@/lib/papers/stalled";

export const maxDuration = 300;

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return NextResponse.json({ error: "signed-out" }, { status: 401 });
  const row = (await db.select().from(paper).where(and(eq(paper.id, id), eq(paper.userId, s.user.id))).limit(1))[0];
  if (!row) return NextResponse.json({ error: "not-found" }, { status: 404 });

  if (isStalled(row)) after(async () => { await recover(row); });

  const seen = row.progress?.seenAt ? new Date(row.progress.seenAt).getTime() : 0;
  if (row.progress && Date.now() - seen > 5000) {
    await db.update(paper).set({ progress:sql`jsonb_set(${paper.progress}, '{seenAt}', to_jsonb(${new Date().toISOString()}::text))` }).where(eq(paper.id, id));
  }
  return NextResponse.json(
    { status: row.status, progress: row.progress, error: row.error },
    { headers: { "cache-control": "no-store" } },
  );
}
