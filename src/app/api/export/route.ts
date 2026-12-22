import { getSubject } from "@/lib/curriculum";
import { eq } from "drizzle-orm";
import { zipSync, strToU8 } from "fflate";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { paper, profile, schoolClass, template } from "@/lib/db/app-schema";
import { renderDocx } from "@/lib/export/docx";
import { renderPdf } from "@/lib/export/pdf";
import { getBranding, resolveTemplate } from "@/lib/queries";

export const maxDuration = 300;

function safe(s: string) {
  return s.replace(/[^A-Za-z0-9 ._-]+/g, "").trim().slice(0, 60) || "paper";
}

function csv(rows: (string | number | null)[][]) {
  return rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
}

export async function GET() {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return new Response("Sign in first", { status: 401 });
  const uid = s.user.id;
  const [papers, classes, templates, prof] = await Promise.all([
    db.select().from(paper).where(eq(paper.userId, uid)),
    db.select().from(schoolClass).where(eq(schoolClass.userId, uid)),
    db.select().from(template).where(eq(template.userId, uid)),
    db.select().from(profile).where(eq(profile.userId, uid)),
  ]);
  const files: Record<string, Uint8Array> = {};
  const branding = (await getBranding(uid, null)) ?? undefined;
  const used = new Set<string>();
  for (const p of papers) {
    if (!p.content) continue;
    let base = safe(`${p.title}${p.variant !== "A" ? ` Version ${p.variant}` : ""}`);
    while (used.has(base)) base = `${base} copy`;
    used.add(base);
    const style = await resolveTemplate(p.templateId, uid);
    const opts = { content: { ...p.content, title: p.title }, style, branding, levelLabel: p.request.level, subjectLabel: getSubject(p.request.subject)?.name ?? "", what: "both" as const };
    files[`papers/${base}.pdf`] = new Uint8Array(await renderPdf(opts));
    files[`papers/${base}.docx`] = new Uint8Array(await renderDocx(opts));
  }
  files["classes.csv"] = strToU8(csv([["Name", "Board", "Level", "Year group", "Pupils", "Topics covered", "Archived"], ...classes.map((c) => [c.name, c.board, c.level, c.yearGroup, c.pupils, c.topicsCovered.join("; "), c.archivedAt ? "yes" : ""])]));
  files["templates.csv"] = strToU8(csv([["Name", "Heading font", "Text font", "Accent"], ...templates.map((t) => [t.name, t.headingFont, t.bodyFont, t.accent])]));
  files["account.json"] = strToU8(JSON.stringify({ email: s.user.email, name: s.user.name, profile: prof[0] ?? null, papers: papers.map((p) => ({ id: p.id, title: p.title, createdAt: p.createdAt, request: p.request, content: p.content })) }, null, 2));
  const zip = zipSync(files, { level: 6 });
  return new Response(new Uint8Array(zip), {
    headers: { "content-type": "application/zip", "content-disposition": `attachment; filename="Setwise data ${new Date().toISOString().slice(0, 10)}.zip"`, "cache-control": "private, no-store" },
  });
}
