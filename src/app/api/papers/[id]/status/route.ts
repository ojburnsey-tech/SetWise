import { and, eq, ne, sql } from "drizzle-orm";
import { after, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { paper } from "@/lib/db/app-schema";
import { recover, isStalled, rescueNow } from "@/lib/papers/stalled";
import type { PaperContent, ProgressState } from "@/lib/papers/types";

export const maxDuration = 300;

export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return NextResponse.json({ error: "signed-out" }, { status: 401 });
  const shown = Number(new URL(request.url).searchParams.get("shown") ?? -1);
  const have = Number.isInteger(shown) && Math.abs(shown) < 1000 ? shown : -1;
  const mine = and(eq(paper.id, id), eq(paper.userId, s.user.id), ne(paper.status, "deleted"));
  const [row] = await db.select({
    status: paper.status, error: paper.error, updatedAt: paper.updatedAt, workerId: paper.workerId,
    progress: sql<ProgressState | null>`${paper.progress} - 'draft'`,
    draft: sql<PaperContent | null>`case when jsonb_array_length(coalesce(${paper.progress} #> '{draft,questions}', '[]'::jsonb)) <> ${have}::int then ${paper.progress} -> 'draft' end`,
  }).from(paper).where(mine).limit(1);
  if (!row) return NextResponse.json({ error: "not-found" }, { status: 404 });

  if (isStalled(row)) after(async () => {
    const [full] = await db.select().from(paper).where(mine).limit(1);
    if (full) await recover(full);
  });

  after(() => rescueNow().catch(() => console.warn("[writer] The check for stopped papers didn't finish")));

  const seen = row.progress?.seenAt ? new Date(row.progress.seenAt).getTime() : 0;
  if (row.progress && Date.now() - seen > 5000) {
    await db.update(paper).set({ progress:sql`jsonb_set(${paper.progress}, '{seenAt}', to_jsonb(${new Date().toISOString()}::text))` }).where(eq(paper.id, id));
  }
  return NextResponse.json(
    { status: row.status, progress: row.progress, draft: row.draft, error: row.error },
    { headers: { "cache-control": "no-store" } },
  );
}
