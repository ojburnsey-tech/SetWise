"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import * as z from "zod/v4";
import { db } from "@/lib/db";
import { paper, paperVersion, questionReport, schoolClass } from "@/lib/db/app-schema";
import { charge, spend } from "@/lib/credits";
import { getUnit } from "@/lib/curriculum";
import { remakeQuestion, runGeneration } from "@/lib/ai/generate";
import { KIND_CREDITS, KIND_LABEL, type PaperKind, type PaperRequest } from "@/lib/papers/types";
import { requireTeacher } from "@/lib/session";

const createSchema = z.object({
  classId: z.string().optional(),
  subjectLevel: z.string().regex(/^[a-z-]+:(AS|A2)$/),
  unit: z.string().min(1, "Choose a unit"),
  topics: z.array(z.string()).min(1, "Pick at least one topic"),
  kind: z.enum(["quiz", "class-test", "booklet", "mock"]),
  marks: z.coerce.number().int().min(5).max(120),
  minutes: z.coerce.number().int().min(5).max(180),
  focus: z.string().max(400).optional(),
  includeModelAnswers: z.boolean(),
  templateId: z.string().optional(),
  title: z.string().max(120).optional(),
});

export type CreateState = { error?: string; limit?: { remaining: number; cost: number; resetsAt: string; plan: string } } | undefined;

export async function createPaper(_: CreateState, form: FormData): Promise<CreateState> {
  const { user, dept } = await requireTeacher();
  const p = createSchema.safeParse({
    classId: (form.get("classId") as string) || undefined,
    subjectLevel: form.get("subjectLevel"),
    unit: form.get("unit"),
    topics: form.getAll("topics").map(String),
    kind: form.get("kind"),
    marks: form.get("marks"),
    minutes: form.get("minutes"),
    focus: (form.get("focus") as string) || undefined,
    includeModelAnswers: form.get("includeModelAnswers") === "on",
    templateId: (form.get("templateId") as string) || undefined,
    title: (form.get("title") as string) || undefined,
  });
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Check your choices" };
  const v = p.data;
  const [subject, level] = v.subjectLevel.split(":");
  const unit = getUnit(subject, v.unit);
  if (!unit) return { error: "That unit isn't available" };
  const topics = v.topics.filter((t) => unit.topics.includes(t));
  if (!topics.length) return { error: "Pick at least one topic from this unit" };

  let className: string | null = null;
  let classId: string | null = null;
  if (v.classId && v.classId !== "none") {
    const c = (await db.select().from(schoolClass).where(and(eq(schoolClass.id, v.classId), eq(schoolClass.userId, user.id))).limit(1))[0];
    if (c) {
      className = c.name;
      classId = c.id;
    }
  }

  const kind = v.kind as PaperKind;
  const cost = KIND_CREDITS[kind];
  const request: PaperRequest = {
    board: "CCEA",
    subject,
    level,
    unit: unit.code,
    topics,
    kind,
    minutes: v.minutes,
    marks: v.marks,
    focus: v.focus,
    includeModelAnswers: v.includeModelAnswers,
    classId,
    className,
  };
  const title = v.title?.trim() || `${topics.slice(0, 2).join(" and ")} ${KIND_LABEL[kind].toLowerCase()}`;
  const res = await spend({ userId: user.id, organizationId: dept?.org.id, amount: cost, reason: `paper:${kind}` }, async (tx) => {
    const [created] = await tx
      .insert(paper)
      .values({
        userId: user.id,
        organizationId: dept?.org.id ?? null,
        classId,
        title,
        kind,
        request,
        templateId: v.templateId && v.templateId !== "minimal" ? v.templateId : null,
        progress: { stage: "reading", done: 0, total: 0, startedAt: new Date().toISOString(), seenAt: new Date().toISOString() },
      })
      .returning({ id: paper.id });
    return { paperId: created.id, result: created };
  });
  if (!res.ok) {
    const usage = res.usage;
    const resetsAt = usage.window.limit - usage.window.used < cost ? usage.window.resetsAt : usage.weekly.resetsAt;
    return { limit: { remaining: usage.remaining, cost, resetsAt: resetsAt.toISOString(), plan: usage.plan } };
  }
  const row = res.result;
  after(() => runGeneration(row.id));
  revalidatePath("/dashboard");
  redirect(`/papers/${row.id}`);
}

async function ownPaper(id: string) {
  const { user, dept } = await requireTeacher();
  const row = (await db.select().from(paper).where(and(eq(paper.id, id), eq(paper.userId, user.id))).limit(1))[0];
  if (!row) throw new Error("Not found");
  return { user, dept, row };
}

export async function remake(id: string, number: number, way: string) {
  const { user, dept } = await ownPaper(id);
  const paid = await spend({ userId: user.id, organizationId: dept?.org.id, amount: 1, reason: "remake" }, async () => ({ paperId: id, result: null }));
  if (!paid.ok) return { error: "You've used your credits for now. Remaking a question needs 1 credit." };
  try {
    await remakeQuestion(id, number, way);
  } catch {
    await charge({ userId: user.id, organizationId: dept?.org.id, paperId: id, amount: -1, reason: "refund:remake" });
    return { error: "That didn't work. Your credit has been returned. Try again in a moment." };
  }
  revalidatePath(`/papers/${id}`);
  return { ok: true };
}

export async function report(id: string, number: number, reasons: string[], note: string, remakeAfter: boolean) {
  const { user } = await ownPaper(id);
  await db.insert(questionReport).values({ paperId: id, userId: user.id, questionNumber: number, reasons: reasons.slice(0, 6), note: note.slice(0, 1000) || null });
  if (remakeAfter) {
    try {
      await remakeQuestion(id, number, "same");
    } catch {
      return { error: "We saved your report but couldn't remake the question. Try remaking it again." };
    }
  }
  revalidatePath(`/papers/${id}`);
  return { ok: true };
}

export async function restoreVersion(id: string, versionId: string) {
  await ownPaper(id);
  const v = (await db.select().from(paperVersion).where(and(eq(paperVersion.id, versionId), eq(paperVersion.paperId, id))).limit(1))[0];
  if (!v) return;
  await db.transaction(async (tx) => {
    await tx.update(paper).set({ content: v.content, updatedAt: new Date() }).where(eq(paper.id, id));
    await tx.insert(paperVersion).values({ paperId: id, label: `Went back to "${v.label}"`, content: v.content, byUser: true });
  });
  revalidatePath(`/papers/${id}`);
  redirect(`/papers/${id}`);
}

export async function editPart(id: string, number: number, label: string, text: string) {
  const { row } = await ownPaper(id);
  if (!row.content) return;
  const clean = text.trim().slice(0, 2000);
  if (!clean) return;
  const content = structuredClone(row.content);
  const q = content.questions.find((x) => x.number === number);
  const part = q?.parts.find((x) => x.label === label);
  if (!part || part.text === clean) return;
  part.text = clean;
  await db.transaction(async (tx) => {
    await tx.update(paper).set({ content, updatedAt: new Date() }).where(eq(paper.id, id));
    await tx.insert(paperVersion).values({ paperId: id, label: `Edited question ${number} wording`, content, byUser: true });
  });
  revalidatePath(`/papers/${id}`);
}

export async function renamePaper(id: string, title: string) {
  await ownPaper(id);
  const t = title.trim().slice(0, 120);
  if (!t) return;
  await db.update(paper).set({ title: t }).where(eq(paper.id, id));
  revalidatePath(`/papers/${id}`);
}

export async function makeVersionB(id: string, form: FormData) {
  const { user, dept, row } = await ownPaper(id);
  const res = await spend({ userId: user.id, organizationId: dept?.org.id, amount: 1, reason: "version-b" }, async (tx) => {
    const siblings = await tx.select({ v: paper.variant }).from(paper).where(eq(paper.parentId, row.parentId ?? row.id));
    const letters = new Set(["A", ...siblings.map((s) => s.v)]);
    const variant = "BCDEFGH".split("").find((l) => !letters.has(l)) ?? "B";
    const [created] = await tx
      .insert(paper)
      .values({
        userId: user.id,
        organizationId: row.organizationId,
        classId: row.classId,
        parentId: row.parentId ?? row.id,
        variant,
        title: row.title,
        kind: row.kind,
        request: row.request,
        templateId: row.templateId,
        progress: { stage: "reading", done: 0, total: 0, startedAt: new Date().toISOString(), seenAt: new Date().toISOString() },
      })
      .returning({ id: paper.id });
    return { paperId: created.id, result: created };
  });
  if (!res.ok) redirect(`/papers/${id}/version-b?limit=1`);
  const child = res.result;
  const opts = { newBusiness: form.get("newBusiness") === "on", newFigures: form.get("newFigures") === "on", newProducts: form.get("newProducts") === "on" };
  after(() => runGeneration(child.id, { versionB: opts }));
  redirect(`/papers/${child.id}`);
}

export async function setSharing(id: string, form: FormData) {
  await ownPaper(id);
  const shared = form.get("shared") === "on";
  const hide = form.get("hideMarkScheme") === "on";
  await db
    .update(paper)
    .set({ sharedWithDepartment: shared, hideMarkSchemeUntil: hide ? new Date(Date.now() + 1000 * 60 * 60 * 24 * 14) : null })
    .where(eq(paper.id, id));
  revalidatePath(`/papers/${id}`);
  redirect(`/papers/${id}/share?saved=department`);
}

export async function deletePaper(id: string) {
  await ownPaper(id);
  await db.delete(paper).where(eq(paper.id, id));
  revalidatePath("/library");
  redirect("/library");
}

export async function setTemplate(id: string, templateId: string) {
  await ownPaper(id);
  await db.update(paper).set({ templateId: templateId === "minimal" ? null : templateId }).where(eq(paper.id, id));
  revalidatePath(`/papers/${id}`);
}
