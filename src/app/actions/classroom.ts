"use server";

import { checkAction } from "@/lib/action-input";
import { getSubject } from "@/lib/curriculum";
import { createHash } from "node:crypto";
import { and, eq } from "drizzle-orm";
import * as z from "zod/v4";
import { hasPro } from "@/lib/credits";
import { db } from "@/lib/db";
import { paper, operation } from "@/lib/db/app-schema";
import { renderPdf } from "@/lib/export/pdf";
import { googleToken, londonToUtc, postAssignment, scheduleMaterial, uploadPdf } from "@/lib/google";
import { getBranding, resolveTemplate } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";

const schema = z.object({
  courseId: z.string().regex(/^\d{1,30}$/, "Choose a Google Classroom class"),
  kind: z.enum(["assignment", "material"]),
  title: z.string().trim().min(1).max(200),
  description: z.string().max(2000),
  dueDate: z.iso.date().optional(),
  dueTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  draft: z.boolean(),
  markSchemeAfterDue: z.boolean(),
});

export type ClassroomState = { error?: string; link?: string } | undefined;

export async function postToClassroom(id: string, _: ClassroomState, form: FormData): Promise<ClassroomState> {
  const { user, dept } = await requireTeacher();
  checkAction([id], form);
  if (!(await hasPro(user.id, dept?.org.id))) return { error: "Posting to Google Classroom is part of Pro and School. You can still download the paper and add it yourself." };
  const row = (await db.select().from(paper).where(and(eq(paper.id, id), eq(paper.userId, user.id))).limit(1))[0];
  if (!row?.content) return { error: "This paper isn't ready yet." };
  const p = schema.safeParse({
    courseId: form.get("courseId"),
    kind: form.get("kind"),
    title: form.get("title"),
    description: form.get("description") ?? "",
    dueDate: (form.get("dueDate") as string) || undefined,
    dueTime: (form.get("dueTime") as string) || "09:00",
    draft: form.get("draft") === "on",
    markSchemeAfterDue: form.get("markSchemeAfterDue") === "on",
  });
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Check the form" };
  const v = p.data;
  const due = v.dueDate && v.kind === "assignment" ? { date:v.dueDate,time:v.dueTime ?? "09:00" } : null;
  const scheduled = due ? londonToUtc(due.date, due.time) : null;
  if (scheduled && !Number.isFinite(scheduled.getTime())) return { error: "The clocks change at this time. Choose a different UK time." };
  if (scheduled && scheduled.getTime() <= Date.now()) return { error: "Choose a future due date." };
  const key = "classroom:"+createHash("sha256").update(JSON.stringify([id,v.courseId,v.kind,v.title,due])).digest("hex");
  let reserved = false;
  let published = false;
  try {
    const token = await googleToken(user.id);
    const style = await resolveTemplate(row.templateId, user.id);
    const branding = (await getBranding(user.id, row.organizationId)) ?? undefined;
    const base = { content: { ...row.content, title: v.title }, style, branding, levelLabel: row.request.level, subjectLabel: getSubject(row.request.subject)?.name ?? "" };
    const paperPdf = await renderPdf({ ...base, what: "paper" });
    const [receipt] = await db.insert(operation).values({key,userId:user.id,state:"uploading"}).onConflictDoNothing().returning();
    if (!receipt) {
      const [prior] = await db.select().from(operation).where(eq(operation.key,key));
      if (prior?.state === "complete" && prior.externalId) return {link:prior.externalId};
      return {error:"This post may already exist. Check Classroom and Drive before trying again."};
    }
    reserved = true;
    const fileId = await uploadPdf(token, `${v.title}.pdf`, new Uint8Array(paperPdf));
    const res = await postAssignment(token, v.courseId, {
      title: v.title,
      description: v.description,
      fileId,
      kind: v.kind,
      due: v.kind === "assignment" ? due : null,
      draft: v.draft,
      maxPoints: row.content.totalMarks,
    });
    published = true;
    await db.update(operation).set({state:"posted",externalId:res.alternateLink}).where(eq(operation.key,key));
    if (v.markSchemeAfterDue && row.content.questions.some(q => q.markScheme.length) && scheduled && !v.draft) {
      const msPdf = await renderPdf({ ...base, what: "markscheme" });
      const msId = await uploadPdf(token, `${v.title} mark scheme.pdf`, new Uint8Array(msPdf));
      await scheduleMaterial(token, v.courseId, { title: `${v.title}: mark scheme`, fileId: msId, at: scheduled });
    }
    await db.update(operation).set({state:"complete"}).where(eq(operation.key,key));
    return { link: res.alternateLink };
  } catch (e) {
    if (published) return {error:"The paper is in Classroom. Check the mark scheme there before sharing it separately. Do not repost the paper."};
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("expired") || msg.includes("isn't connected") || msg.includes("(401)")) return { error: "Your Google connection has expired. Connect Google again, then post." };
    if (msg.includes("(403)")) return { error: "Google Classroom refused. Your school may need to allow Setwise in its Google admin settings." };
    if (reserved) return {error:"We couldn't confirm delivery. Check Classroom and Drive before posting again."};
    return {error:"We couldn't prepare the post. Try again in a moment."};
  }
}
