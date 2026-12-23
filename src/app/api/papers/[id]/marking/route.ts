import { getPaperFor } from "@/lib/queries";
import { getDepartment, getSession } from "@/lib/session";
import { markingFile } from "@/lib/studio/marking-file";
import { digest } from "@/lib/studio/papers";

export const maxDuration = 60;

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  const headers = { "cache-control": "private, no-store" };
  if (!session) return new Response("Sign in first", { status: 401, headers });
  const { id } = await ctx.params;
  const dept = await getDepartment(session.user.id);
  const { paper } = await getPaperFor(id, session.user.id, dept?.org.id);
  if (!paper.content || paper.status !== "ready") return new Response("Unavailable", { status: 404, headers });
  const query = new URL(req.url).searchParams;
  if (query.get("v") !== digest([paper.title, paper.content, paper.variant])) {
    return new Response("The paper changed. Reopen the marking pack before downloading.", { status: 409, headers });
  }
  return markingFile({ ...paper.content, title: paper.title }, query, paper.variant);
}
