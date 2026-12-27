import { getSubject } from "@/lib/curriculum";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { renderDocx } from "@/lib/export/docx";
import { fileDisposition, fileName } from "@/lib/export/file-name";
import { layOut } from "@/lib/export/pdf";
import { countPaperDownload } from "@/lib/measurement/download";
import { getBranding, getPaperFor, resolveTemplate } from "@/lib/queries";
import { adaptPaper, copyName, copySettings } from "@/lib/studio/copies";
import { db } from "@/lib/db";
import { paper } from "@/lib/db/app-schema";
import { eq } from "drizzle-orm";
import { printTitle } from "@/lib/papers/code";
import { codeOf, findPrinted, footnote, keepPrinted } from "@/lib/papers/printed";
import { fillHeader } from "@/lib/papers/page-fill";
import { digest } from "@/lib/studio/papers";
import { getDepartment } from "@/lib/session";

export const maxDuration = 60;

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return new Response("Sign in first", { status: 401 });
  const dept = await getDepartment(s.user.id);
  const { paper: p, owner } = await getPaperFor(id, s.user.id, dept?.org.id);
  if (!p.content) return new Response("Not ready", { status: 409 });
  const url = new URL(req.url);
  const format = url.searchParams.get("format") === "docx" ? "docx" : "pdf";
  const whatParam = url.searchParams.get("what");
  let what: "paper" | "markscheme" | "both" = whatParam === "markscheme" ? "markscheme" : whatParam === "both" ? "both" : "paper";
  if (!owner && p.hideMarkSchemeUntil && p.hideMarkSchemeUntil > new Date()) what = "paper";
  const asked = url.searchParams.get("code");
  const kept = asked ? await findPrinted(asked) : null;
  if (asked && kept?.paperId !== id) return new Response("We couldn't find that printed copy.", { status: 404, headers: { "cache-control": "private, no-store" } });
  if (!(kept?.content ?? p.content).questions.some((q) => q.markScheme.length)) what = "paper";
  const settings = copySettings(url.searchParams);
  const pupil = !kept && (url.searchParams.has("pupil") || settings.plain || settings.scaffold);
  if (pupil) {
    what = "paper";
    if (url.searchParams.get("v") !== digest([p.title, p.content])) {
      return new Response("The paper has changed. Reopen the preview before downloading.", { status: 409, headers: { "cache-control": "private, no-store" } });
    }
  }
  const enlarged = settings.large;
  const whole = owner ? p.content : (await db.select({ content: paper.content }).from(paper).where(eq(paper.id, id)))[0]?.content ?? p.content;
  const content = kept ? kept.content : pupil ? adaptPaper(p.content, settings).content : p.content;
  const preview = !kept && !pupil && format === "pdf" && url.searchParams.get("preview") === "1";
  const design = preview && owner ? url.searchParams.get("design") : null;
  const style = await resolveTemplate(design || p.templateId, p.userId);
  const branding = (await getBranding(p.userId, p.organizationId)) ?? undefined;
  const title = kept ? kept.content.title : printTitle(p.title, p.variant);
  const printed = { ...p, content: whole };
  const code = kept?.code ?? (preview ? await codeOf(printed) : await keepPrinted(printed));
  const opts = { footnote: footnote(p.variant, code), content: { ...content, title }, style, branding, levelLabel: p.request.level, subjectLabel: getSubject(p.request.subject)?.name ?? "", enlarged, what };
  const base = `${fileName(title)}${what === "markscheme" ? " mark scheme" : what === "both" ? " with mark scheme" : ""}${pupil ? " " + copyName(settings) : enlarged ? " enlarged" : ""}`;
  const laid = format === "docx" ? null : await layOut(opts);
  const buf = laid ? laid.file : await renderDocx(opts);
  const response = new Response(new Uint8Array(buf), {
    headers: {
      "content-type": format === "docx" ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "application/pdf",
      "content-disposition": fileDisposition(preview ? "inline" : "attachment", `${base}.${format}`),
      "cache-control": "private, no-store",
      ...(preview && laid && what === "paper" ? { "x-page-fill": fillHeader(laid.sheets) } : {}),
    },
  });
  return preview ? response : countPaperDownload(req, response);
}
