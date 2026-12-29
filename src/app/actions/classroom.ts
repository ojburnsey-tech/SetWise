"use server";

import { checkAction } from "@/lib/action-input";
import { getSubject } from "@/lib/curriculum";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import * as z from "zod/v4";
import { hasPro } from "@/lib/credits";
import { db } from "@/lib/db";
import { paper } from "@/lib/db/app-schema";
import { renderPdf } from "@/lib/export/pdf";
import { ClassroomError, sendToClassroom, type Sent } from "@/lib/classroom";
import { GoogleError, googleToken, londonToUtc } from "@/lib/google";
import { footnote, keepPrinted } from "@/lib/papers/printed";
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
  separate: z.boolean(),
  markSchemeAfterDue: z.boolean(),
});

export type ClassroomState = { error?: string } & Partial<Sent> | undefined;

export async function postToClassroom(id: string, _: ClassroomState, form: FormData): Promise<ClassroomState> {
  const { user, dept } = await requireTeacher();
  checkAction([id], form);
  if (!(await hasPro(user.id, dept?.org.id))) return { error: "Posting to Google Classroom is part of every paid plan. You can still download the paper and add it yourself." };
  const row = (await db.select().from(paper).where(and(eq(paper.id, id), eq(paper.userId, user.id), eq(paper.status, "ready"))).limit(1))[0];
  if (!row?.content) return { error: "This paper isn't ready yet." };
  const p = schema.safeParse({
    courseId: form.get("courseId"),
    kind: form.get("kind"),
    title: form.get("title"),
    description: form.get("description") ?? "",
    dueDate: (form.get("dueDate") as string) || undefined,
    dueTime: (form.get("dueTime") as string) || "09:00",
    draft: form.get("draft") === "on",
    separate: form.get("separate") === "on",
    markSchemeAfterDue: form.get("markSchemeAfterDue") === "on",
  });
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Check the form" };
  const v = p.data;
  const due = v.dueDate && v.kind === "assignment" ? { date:v.dueDate,time:v.dueTime ?? "09:00" } : null;
  const scheduled = due ? londonToUtc(due.date, due.time) : null;
  if (scheduled && !Number.isFinite(scheduled.getTime())) return { error: "The clocks change at this time. Choose a different UK time." };
  if (scheduled && scheduled.getTime() <= Date.now()) return { error: "Choose a future due date." };
  const code = await keepPrinted({ ...row, content: row.content });
  const base = {
    content: { ...row.content, title: v.title },
    style: await resolveTemplate(row.templateId, user.id),
    branding: (await getBranding(user.id, row.organizationId)) ?? undefined,
    levelLabel: row.request.level,
    subjectLabel: getSubject(row.request.subject)?.name ?? "",
    footnote: footnote(row.variant, code),
  };
  try {
    const token = await googleToken(user.id);
    const sent = await sendToClassroom(token, {
      userId: user.id, paperId: id, courseId: v.courseId, kind: v.kind, title: v.title, description: v.description,
      due, dueAt: scheduled, draft: v.draft, separate: v.separate, maxPoints: row.content.totalMarks, revision: code,
      paper: new Uint8Array(await renderPdf({ ...base, what: "paper" })),
      scheme: v.markSchemeAfterDue && row.content.questions.some(q => q.markScheme.length)
        ? async () => new Uint8Array(await renderPdf({ ...base, what: "markscheme" })) : null,
    });
    revalidatePath(`/papers/${id}/share`);
    return sent;
  } catch (e) {
    if (e instanceof ClassroomError) return { error: e.message };
    const status = e instanceof GoogleError ? e.status : 0;
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("expired") || msg.includes("isn't connected") || status === 401) return { error: "Your Google connection has expired. Connect Google again, then post." };
    if (status === 403) return { error: "Google Classroom refused. Your school may need to allow Setwise in its Google admin settings." };
    if (status >= 400 && status < 500) return { error: "Google Classroom wouldn't accept this. Check the class, title and due date, then try again." };
    return { error: "We couldn't reach Google Classroom. Nothing was posted, so you can try again." };
  }
}
