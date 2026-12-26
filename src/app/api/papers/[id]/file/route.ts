import { getSubject } from "@/lib/curriculum";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { renderDocx } from "@/lib/export/docx";
import { renderPdf } from "@/lib/export/pdf";
import { countPaperDownload } from "@/lib/measurement/download";
import { getBranding, getPaperFor, resolveTemplate } from "@/lib/queries";
import { adaptPaper, copyName, copySettings } from "@/lib/studio/copies";
import { digest } from "@/lib/studio/papers";
import { getDepartment } from "@/lib/session";

export const maxDuration = 60;

function safeName(s: string) {
  return s.replace(/[^A-Za-z0-9 ._-]+/g, "").trim().slice(0, 80) || "Setwise paper";
}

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
  if (!p.content.questions.some((q) => q.markScheme.length)) what = "paper";
  const settings = copySettings(url.searchParams);
  const pupil = url.searchParams.has("pupil") || settings.plain || settings.scaffold;
  if (pupil) {
    what = "paper";
    if (url.searchParams.get("v") !== digest([p.title, p.content])) {
      return new Response("The paper has changed. Reopen the preview before downloading.", { status: 409, headers: { "cache-control": "private, no-store" } });
    }
  }
  const enlarged = settings.large;
  const content = pupil ? adaptPaper(p.content, settings).content : p.content;
  const preview = !pupil && format === "pdf" && url.searchParams.get("preview") === "1";
  const design = preview && owner ? url.searchParams.get("design") : null;
  const style = await resolveTemplate(design || p.templateId, p.userId);
  const branding = (await getBranding(p.userId, p.organizationId)) ?? undefined;
  const opts = { content: { ...content, title: p.title }, style, branding, levelLabel: p.request.level, subjectLabel: getSubject(p.request.subject)?.name ?? "", enlarged, what };
  const base = `${safeName(p.title)}${p.variant !== "A" ? ` Version ${p.variant}` : ""}${what === "markscheme" ? " mark scheme" : what === "both" ? " with mark scheme" : ""}${pupil ? " " + copyName(settings) : enlarged ? " enlarged" : ""}`;
  const buf = format === "docx" ? await renderDocx(opts) : await renderPdf(opts);
  const response = new Response(new Uint8Array(buf), {
    headers: {
      "content-type": format === "docx" ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "application/pdf",
      "content-disposition": `${preview ? "inline" : "attachment"}; filename="${base}.${format}"`,
      "cache-control": "private, no-store",
    },
  });
  return preview ? response : countPaperDownload(req, response);
}
