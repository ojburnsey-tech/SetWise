import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { paper, paperReview } from "@/lib/db/app-schema";
import { printTitle } from "@/lib/papers/code";
import { footnote, keepPrinted } from "@/lib/papers/printed";
import { getSubject } from "@/lib/curriculum";
import { renderDocx } from "@/lib/export/docx";
import { renderPdf } from "@/lib/export/pdf";
import { getBranding, resolveTemplate } from "@/lib/queries";
import { getDepartment, getSession } from "@/lib/session";
import { pupilPaper } from "@/lib/studio/copies";
import { fileResponse } from "@/lib/studio/download";
import { markingFile } from "@/lib/studio/marking-file";
import { reviewDetail } from "@/lib/studio/reviews";

export const maxDuration = 60;

export async function GET(req: Request, ctx: { params: Promise<{ id:string }> }) {
  const session = await getSession();
  const headers = { "cache-control":"private, no-store" };
  if (!session) return new Response("Sign in first",{ status:401,headers });
  const dept = await getDepartment(session.user.id);
  const { id } = await ctx.params;
  const data = dept && await reviewDetail({ userId:session.user.id, organizationId:dept.org.id },id);
  if (!data?.canDownload) return new Response("Unavailable",{ status:404,headers });
  const query = new URL(req.url).searchParams;
  if (query.get("v") !== data.version || query.get("round") !== String(data.round)) {
    return new Response("Reopen this review to download the current version.",{ status:409,headers });
  }
  const answers = query.get("what") === "markscheme";
  if (query.get("what") === "marking") return markingFile(data.content, query, data.variant);
  if (answers && data.hidden) return new Response("Unavailable",{ status:404,headers });
  const format = query.get("format") === "docx" ? "docx" : "pdf";
  const [row] = await db.select({ id: paper.id, title: paper.title, variant: paper.variant, content: paper.content })
    .from(paperReview).innerJoin(paper, eq(paper.id, paperReview.paperId)).where(eq(paperReview.id, id));
  if (!row?.content) return new Response("Unavailable",{ status:404,headers });
  const title = printTitle(row.title, row.variant);
  const code = await keepPrinted({ ...row, content: row.content });
  const options = {
    footnote: footnote(row.variant, code),
    content: { ...(answers ? data.content : pupilPaper(data.content)), title }, what: answers ? "markscheme" as const : "paper" as const,
    style: await resolveTemplate(data.templateId, data.authorId),
    branding: (await getBranding(data.authorId, dept.org.id)) ?? undefined, levelLabel:data.level, subjectLabel:getSubject(data.subject)?.name ?? "",
  };
  const bytes = format === "pdf" ? await renderPdf(options) : await renderDocx(options);
  return fileResponse(bytes,format,title + (answers ? " answers" : " paper"));
}
