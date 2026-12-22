"use server";

import { getSubject } from "@/lib/curriculum";
import { and, eq } from "drizzle-orm";
import * as z from "zod/v4";
import { db } from "@/lib/db";
import { paper } from "@/lib/db/app-schema";
import { renderPdf } from "@/lib/export/pdf";
import { googleToken, londonToUtc, postAssignment, scheduleMaterial, uploadPdf } from "@/lib/google";
import { getBranding, resolveTemplate } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";

const schema = z.object({
  courseId: z.string().min(1, "Choose a Google Classroom class"),
  kind: z.enum(["assignment", "material"]),
  title: z.string().trim().min(1).max(200),
  description: z.string().max(2000),
  dueDate: z.string().optional(),
  dueTime: z.string().optional(),
  draft: z.boolean(),
  markSchemeAfterDue: z.boolean(),
});

export type ClassroomState = { error?: string; link?: string } | undefined;

export async function postToClassroom(id: string, _: ClassroomState, form: FormData): Promise<ClassroomState> {
  const { user } = await requireTeacher();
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
  try {
    const token = await googleToken(user.id);
    const style = await resolveTemplate(row.templateId, user.id);
    const branding = (await getBranding(user.id, row.organizationId)) ?? undefined;
    const base = { content: { ...row.content, title: v.title }, style, branding, levelLabel: row.request.level, subjectLabel: getSubject(row.request.subject)?.name ?? "" };
    const paperPdf = await renderPdf({ ...base, what: "paper" });
    const fileId = await uploadPdf(token, `${v.title}.pdf`, new Uint8Array(paperPdf));
    const due = v.dueDate ? { date: v.dueDate, time: v.dueTime ?? "09:00" } : null;
    const res = await postAssignment(token, v.courseId, {
      title: v.title,
      description: v.description,
      fileId,
      kind: v.kind,
      due: v.kind === "assignment" ? due : null,
      draft: v.draft,
      maxPoints: row.content.totalMarks,
    });
    if (v.markSchemeAfterDue && due) {
      const msPdf = await renderPdf({ ...base, what: "markscheme" });
      const msId = await uploadPdf(token, `${v.title} mark scheme.pdf`, new Uint8Array(msPdf));
      await scheduleMaterial(token, v.courseId, { title: `${v.title}: mark scheme`, fileId: msId, at: londonToUtc(due.date, due.time) });
    }
    return { link: res.alternateLink };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("expired") || msg.includes("isn't connected") || msg.includes("(401)")) return { error: "Your Google connection has expired. Connect Google again, then post." };
    if (msg.includes("(403)")) return { error: "Google Classroom refused. Your school may need to allow Setwise in its Google admin settings." };
    return { error: "We couldn't post to Google Classroom. Try again in a moment." };
  }
}
