import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { paper } from "@/lib/db/app-schema";
import { failStalled, isStalled, STALLED_MESSAGE } from "@/lib/papers/stalled";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return NextResponse.json({ error: "signed-out" }, { status: 401 });
  const row = (await db.select().from(paper).where(and(eq(paper.id, id), eq(paper.userId, s.user.id))).limit(1))[0];
  if (!row) return NextResponse.json({ error: "not-found" }, { status: 404 });

  if (isStalled(row)) {
    await failStalled(row);
    return NextResponse.json({ status: "failed", error: STALLED_MESSAGE });
  }

  const seen = row.progress?.seenAt ? new Date(row.progress.seenAt).getTime() : 0;
  if (row.progress && Date.now() - seen > 5000) {
    await db.update(paper).set({ progress: { ...row.progress, seenAt: new Date().toISOString() } }).where(eq(paper.id, id));
  }
  return NextResponse.json(
    { status: row.status, progress: row.progress, error: row.error },
    { headers: { "cache-control": "no-store" } },
  );
}
