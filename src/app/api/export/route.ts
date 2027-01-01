import { networkArchive } from "@/lib/network/archive";
import { studioArchive } from "@/lib/studio/archive";
import { getSubject } from "@/lib/curriculum";
import { and, desc, eq, inArray } from "drizzle-orm";
import { zipSync, strToU8 } from "fflate";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { member, account, session } from "@/lib/db/auth-schema";
import { paper, profile, schoolClass, template, paperVersion, creditEvent, creditRequest, questionReport, subscription, operation, agreement, contract, legalNotice, classroomPost, printedCopy, phonePush } from "@/lib/db/app-schema";
import { renderDocx } from "@/lib/export/docx";
import { renderPdf } from "@/lib/export/pdf";
import { printTitle } from "@/lib/papers/code";
import { footnote } from "@/lib/papers/printed";
import { getBranding, resolveTemplate } from "@/lib/queries";

export const maxDuration = 300;
const RENDER_MS = 150_000;

function safe(s: string) {
  return s.replace(/[^A-Za-z0-9 ._-]+/g, "").trim().slice(0, 60) || "paper";
}

function csv(rows: (string | number | null)[][]) {
  return rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/^(?=\s*[=+@-])/,"'").replace(/"/g, '""')}"`).join(",")).join("\n");
}

export async function GET() {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return new Response("Sign in first", { status: 401 });
  const uid = s.user.id;
  const [papers, classes, templates, prof] = await Promise.all([
    db.select().from(paper).where(eq(paper.userId, uid)).orderBy(desc(paper.createdAt)),
    db.select().from(schoolClass).where(eq(schoolClass.userId, uid)),
    db.select().from(template).where(eq(template.userId, uid)),
    db.select().from(profile).where(eq(profile.userId, uid)),
  ]);
  const [memberships,providers,versions,credits,requests,reports,billing,receipts,signIns,agreements,orders,notices,classroom,printed,phones] = await Promise.all([
    db.select().from(member).where(eq(member.userId,uid)),
    db.select({provider:account.providerId,scope:account.scope,created:account.createdAt}).from(account).where(eq(account.userId,uid)),
    db.select().from(paperVersion).where(inArray(paperVersion.paperId,papers.map(p=>p.id))),
    db.select().from(creditEvent).where(eq(creditEvent.userId,uid)),
    db.select().from(creditRequest).where(eq(creditRequest.userId,uid)),
    db.select().from(questionReport).where(eq(questionReport.userId,uid)),
    db.select().from(subscription).where(and(eq(subscription.referenceType,"user"),eq(subscription.referenceId,uid))),
    db.select().from(operation).where(eq(operation.userId,uid)),
    db.select({ ipAddress: session.ipAddress, browser: session.userAgent, created: session.createdAt, expires: session.expiresAt }).from(session).where(eq(session.userId, uid)),
    db.select().from(agreement).where(eq(agreement.userId, uid)),
    db.select().from(contract).where(eq(contract.buyerId, uid)),
    db.select({ subject: legalNotice.subject, text: legalNotice.text, sent: legalNotice.sentAt }).from(legalNotice).innerJoin(contract, eq(legalNotice.contractId, contract.id)).where(eq(contract.buyerId, uid)),
    db.select().from(classroomPost).where(eq(classroomPost.userId, uid)),
    db.select().from(printedCopy).where(inArray(printedCopy.paperId, papers.map((p) => p.id))),
    db.select({ address: phonePush.endpoint, added: phonePush.createdAt }).from(phonePush).where(eq(phonePush.userId, uid)),
  ]);
  const files: Record<string, Uint8Array> = {};
  files["teacher-tools.json"] = strToU8(JSON.stringify(await studioArchive(uid), null, 2));
  files["teachers.json"] = strToU8(JSON.stringify(await networkArchive(uid), null, 2));
  const branding = (await getBranding(uid, null)) ?? undefined;
  const used = new Set<string>();
  const stopAt = Date.now() + RENDER_MS;
  const later: string[] = [];
  for (const p of papers) {
    if (!p.content) continue;
    if (Date.now() > stopAt) {
      later.push(p.title);
      continue;
    }
    let base = safe(`${p.title}${p.variant !== "A" ? ` Version ${p.variant}` : ""}`);
    while (used.has(base)) base = `${base} copy`;
    used.add(base);
    const style = await resolveTemplate(p.templateId, uid);
    const opts = { footnote: footnote(p.variant, null), content: { ...p.content, title: printTitle(p.title, p.variant) }, style, branding, levelLabel: p.request.level, subjectLabel: getSubject(p.request.subject)?.name ?? "", what: "both" as const };
    files[`papers/${base}.pdf`] = new Uint8Array(await renderPdf(opts));
    files[`papers/${base}.docx`] = new Uint8Array(await renderDocx(opts));
  }
  if (later.length) files["papers/Read me.txt"] = strToU8(`You have a lot of papers, so this download has PDF and Word files for your newest ${used.size}. Everything in the other ${later.length} is in account.json, and you can download each of them from All papers:\n\n${later.join("\n")}\n`);
  files["classes.csv"] = strToU8(csv([["Name", "Board", "Level", "Year group", "Pupils", "Topics covered", "Archived"], ...classes.map((c) => [c.name, c.board, c.level, c.yearGroup, c.pupils, c.topicsCovered.join("; "), c.archivedAt ? "yes" : ""])]));
  files["templates.csv"] = strToU8(csv([["Name", "Heading font", "Text font", "Accent"], ...templates.map((t) => [t.name, t.headingFont, t.bodyFont, t.accent])]));
  files["account.json"] = strToU8(JSON.stringify({ memberships,providers,versions,credits,requests,reports,billing,receipts,signIns,agreements,orders,notices,classroom,printed,phones,branding,classes,templates,email: s.user.email, name: s.user.name, profile: prof[0] ?? null, papers: papers.map((p) => ({ id: p.id, title: p.title, createdAt: p.createdAt, deletedAt: p.deletedAt, request: p.request, content: p.content })) }, null, 2));
  const zip = zipSync(files, { level: 6 });
  return new Response(new Uint8Array(zip), {
    headers: { "content-type": "application/zip", "content-disposition": `attachment; filename="Setwise data ${new Date().toISOString().slice(0, 10)}.zip"`, "cache-control": "private, no-store" },
  });
}
