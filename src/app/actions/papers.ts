"use server";

import { setPaperShare } from "@/lib/studio/reviews";
import { requestForContent } from "@/lib/studio/change";
import { checkAction } from "@/lib/action-input";
import { and, eq, gte, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import * as z from "zod/v4";
import { db } from "@/lib/db";
import { creditEvent, paper, paperVersion, questionReport, schoolClass, template } from "@/lib/db/app-schema";
import { closing, failRemake, nextAllowance, spend } from "@/lib/credits";
import { preference } from "@/lib/ai/prompts";
import { WriterError } from "@/lib/ai/claude";
import { getSubject, getUnit } from "@/lib/curriculum";
import { SUBJECT_LEVEL } from "@/lib/curriculum/levels";
import { remakeQuestion, runGeneration } from "@/lib/ai/generate";
import { KIND_CREDITS, KIND_LABEL, type PaperKind, type PaperRequest } from "@/lib/papers/types";
import { PAUSED_MESSAGE, writerPaused } from "@/lib/ops/writer-switch";
import { requireTeacher } from "@/lib/session";
import { builtInTemplate } from "@/lib/templates";

const createSchema = z.object({
  classId: z.string().optional(),
  subjectLevel: z.string().regex(SUBJECT_LEVEL),
  unit: z.string().min(1, "Choose a unit"),
  topics: z.array(z.string()).min(1, "Pick at least one topic"),
  kind: z.enum(["quiz", "class-test", "booklet", "mock"]),
  marks: z.coerce.number().int().min(5).max(160),
  minutes: z.coerce.number().int().min(5).max(180),
  focus: z.string().max(400).optional(),
  includeModelAnswers: z.boolean(),
  templateId: z.string().optional(),
  title: z.string().max(120).optional(),
});

export type CreateState = { error?: string; limit?: { remaining: number; cost: number; resetsAt: string; plan: string } } | undefined;

export async function createPaper(_: CreateState, form: FormData): Promise<CreateState> {
  const { user, dept } = await requireTeacher();
  checkAction([], form);
  const requestId = z.uuid().safeParse(form.get("requestId"));
  if (!requestId.success) return { error: "Reopen the form to start a new paper." };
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
  const board = getSubject(subject)?.board;
  const unit = getUnit(subject, v.unit);
  if (!board || !getSubject(subject)?.available || !unit || unit.level !== level) return { error: "That unit isn't available" };
  if (v.kind === "mock" && !unit.mock) return { error: "There's no full mock for this unit. Choose a quiz, class test or booklet." };
  const topics = v.topics.filter((t) => unit.topics.includes(t));
  if (topics.length !== v.topics.length || new Set(topics).size !== topics.length) return { error:"Choose each topic once from this unit." };
  if (v.templateId && !(await validTemplate(v.templateId,user.id))) return {error:"Choose one of your templates."};
  if (!topics.length) return { error: "Pick at least one topic from this unit" };

  let className: string | null = null;
  let classId: string | null = null;
  if (v.classId && v.classId !== "none") {
    const c = (await db.select().from(schoolClass).where(and(eq(schoolClass.id, v.classId), eq(schoolClass.userId, user.id))).limit(1))[0];
    if (!c || c.subject !== subject || c.level !== level || c.archivedAt) return {error:"Choose a matching class."};
    if (c) {
      className = c.name;
      classId = c.id;
    }
  }

  if (await writerPaused()) return { error: PAUSED_MESSAGE };

  const kind = v.kind as PaperKind;
  const cost = KIND_CREDITS[kind];
  const request: PaperRequest = {
    board,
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
  request.focus = preference(request).join(", ") || undefined;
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
  }, { requestId: requestId.data, restore: id => ({ id }) }).catch(() => null);
  if (!res) return { error: "We couldn't confirm the save. Try again here. The same form will only use credits once." };
  if (!res.ok) {
    if (res.error) return {error:res.error};
    const usage = res.usage;
    const resetsAt = nextAllowance(usage, cost);
    return { limit: { remaining: usage.remaining, cost, resetsAt: resetsAt.toISOString(), plan: usage.plan } };
  }
  const row = res.result;
  if (res.replayed) {
    const [same] = await db.select({ id: paper.id }).from(paper).where(and(
      eq(paper.id, row.id), eq(paper.userId, user.id), eq(paper.request, request), eq(paper.title, title),
      v.templateId && v.templateId !== "minimal" ? eq(paper.templateId, v.templateId) : isNull(paper.templateId),
    ));
    if (!same) return { error: "This form has already made a paper. Check the library or open a new form." };
  }
  after(() => runGeneration(row.id));
  revalidatePath("/dashboard");
  redirect(`/papers/${row.id}`);
}

async function validTemplate(id: string, uid: string) {
  if (builtInTemplate(id)) return true;
  if (typeof id !== "string" || id.length > 100) return false;
  const [row] = await db.select({id:template.id}).from(template).where(and(eq(template.userId,uid),eq(template.id,id)));
  return Boolean(row);
}

async function ownPaper(id: string) {
  const { user, dept } = await requireTeacher();
  const row = (await db.select().from(paper).where(and(eq(paper.id, id), eq(paper.userId, user.id))).limit(1))[0];
  if (!row) throw new Error("Not found");
  return { user, dept, row };
}

export async function remake(id: string, number: number, way: string, requestId: string = crypto.randomUUID()) {
  checkAction([id]);
  const {user,dept,row} = await ownPaper(id);
  if (!z.uuid().safeParse(requestId).success || !row.content?.questions.some(q=>q.number===number) || !z.enum(["same","easier","harder","different"]).safeParse(way).success) return {error:"Choose a valid question and change."};
  const paid = await spend({ userId: user.id, organizationId: dept?.org.id, amount: 1, reason: "remake" }, async () => ({ paperId: id, result: null }), { requestId, restore: () => null });
  if (!paid.ok) return { error: paid.error ?? "You've used your credits for now. Remaking a question needs 1 credit." };
  if (paid.replayed) return { error: "This request was already received. Check the paper history before trying again." };
  try {
    await remakeQuestion(id, number, way, paid.chargeId, row.content);
  } catch (e) {
    await failRemake(paid.chargeId);
    return {error:(e instanceof WriterError ? e.message : "We couldn't remake this question. Refresh to see any edits.")+" Your credit has been returned."};
  }
  revalidatePath(`/papers/${id}`);
  return { ok: true };
}

export async function report(id: string, number: number, reasons: string[], note: string, remakeAfter: boolean) {
  checkAction([id]);
  const { user,row } = await ownPaper(id);
  if (!row.content?.questions.some(q=>q.number===number) || typeof remakeAfter !== "boolean" ||
      !z.array(z.enum(["Wrong fact","Marks don't add up","Not on the specification","Wording unclear","Too close to a real paper","Something else"])).min(1).max(6).safeParse(reasons).success ||
      !z.string().max(1000).safeParse(note).success) return {error:"Check the question and report details."};
  const result: {error?:string;chargeId?:string} = await db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"reports:"+user.id}))`);
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"credits:" + user.id}))`);
    if (await closing(user.id, tx)) return { error: "This account is closing." };
    const recent = await tx.select({id:questionReport.id}).from(questionReport).where(and(
      eq(questionReport.userId,user.id),gte(questionReport.createdAt,new Date(Date.now()-3600000)))).limit(10);
    if (recent.length >= 10) return {error:"Please wait before sending more reports."};
    await tx.insert(questionReport).values({paperId:id,userId:user.id,questionNumber:number,reasons,note:note || null});
    if (!remakeAfter) return {};
    const used = await tx.select({id:creditEvent.id}).from(creditEvent).where(and(
      eq(creditEvent.userId,user.id),eq(creditEvent.reason,"reported-remake"),gte(creditEvent.createdAt,new Date(Date.now()-3600000)))).limit(3);
    if (used.length >= 3) return {error:"Report saved. You can request three free replacements an hour."};
    const [event] = await tx.insert(creditEvent).values({ id:"reported:"+id+":"+number, paperId:id,userId:user.id,
      amount:0,reason:"reported-remake",pending:true }).onConflictDoNothing().returning({id:creditEvent.id});
    return event ? {chargeId:event.id} : {error:"Report saved. This question has already had its free replacement."};
  });
  if (result.error) return {error:result.error};
  if (result.chargeId) {
    try {
      await remakeQuestion(id,number,"same",result.chargeId,row.content);
    } catch {
      await failRemake(result.chargeId);
      return {error:"Report saved. The free attempt failed. Your paper is unchanged."};
    }
  }
  revalidatePath(`/papers/${id}`);
  return { ok: true };
}

export async function restoreVersion(id: string, versionId: string) {
  checkAction([id,versionId]);
  const { user } = await ownPaper(id);
  await db.transaction(async (tx) => {
    const [row] = await tx.select().from(paper).where(and(eq(paper.id, id), eq(paper.userId, user.id), eq(paper.status, "ready"))).for("update");
    if (!row?.content) return;
    const [v] = await tx.select().from(paperVersion).where(and(eq(paperVersion.id, versionId), eq(paperVersion.paperId, id))).limit(1);
    if (!v) return;
    const request = requestForContent(row.request, v.content);
    if (request.marks !== v.content.totalMarks) throw new Error("Check the marks in this version.");
    await tx.update(paper).set({ content: v.content, request, updatedAt: new Date() }).where(eq(paper.id, id));
    await tx.insert(paperVersion).values({ paperId: id, label: `Went back to "${v.label}"`, content: v.content, byUser: true });
  });
  revalidatePath(`/papers/${id}`);
  redirect(`/papers/${id}`);
}

export async function editPart(id: string, number: number, label: string, text: string, expected?: string) {
  return editWording(id, number, [{ label, text, expected }]);
}

export async function editWording(id: string, number: number, changes: { label: string; text: string; expected?: string }[]) {
  checkAction([id]);
  const { user } = await requireTeacher();
  const parsed = z.array(z.object({
    label: z.string().min(1).max(30),
    text: z.string().trim().min(1).max(2000).refine(s => !s.includes("\0")),
    expected: z.string().max(8000).optional(),
  })).min(1).max(40).safeParse(changes);
  if (!Number.isSafeInteger(number) || !parsed.success || new Set(parsed.data.map(c => c.label)).size !== parsed.data.length) {
    return { error: "Use 1 to 2,000 characters for each part." };
  }
  const result = await db.transaction(async tx => {
    const [fresh] = await tx.select().from(paper).where(and(eq(paper.id, id), eq(paper.userId, user.id), eq(paper.status, "ready"))).for("update");
    if (!fresh?.content) return { error: "This paper is unavailable." };
    const content = structuredClone(fresh.content);
    const question = content.questions.find(x => x.number === number);
    let changed = false;
    for (const { label, text, expected } of parsed.data) {
      const part = question?.parts.find(x => x.label === label);
      if (!part || (part.text !== text && expected !== undefined && part.text !== expected)) {
        return { error: "The wording changed in another tab. Copy your edits, then refresh before trying again." };
      }
      if (part.text === text) continue;
      part.originalText ??= part.text;
      part.text = text;
      changed = true;
    }
    if (changed) {
      await tx.update(paper).set({ content, updatedAt: new Date() }).where(eq(paper.id, id));
      await tx.insert(paperVersion).values({ paperId: id, label: `Edited question ${number} wording`, content, byUser: true });
    }
    return { ok: true };
  }).catch(() => ({ error: "We couldn't confirm the save. Your draft is still here. Try saving again." }));
  if ("error" in result) return result;
  revalidatePath(`/papers/${id}`);
  return result;
}

export async function renamePaper(id: string, title: string) {
  checkAction([id]);
  await ownPaper(id);
  if (typeof title !== "string") return;
  const t = title.trim().slice(0, 120);
  if (!t) return;
  await db.update(paper).set({ title: t }).where(eq(paper.id, id));
  revalidatePath(`/papers/${id}`);
}

export async function makeVersionB(id: string, form: FormData) {
  checkAction([id], form);
  const { user, dept, row } = await ownPaper(id);
  if (!row.content || row.status !== "ready") redirect("/library");
  const requestId = z.uuid().safeParse(form.get("requestId"));
  if (!requestId.success) redirect("/papers/" + id + "/version-b?limit=retry");
  const options = { newBusiness: form.get("newBusiness") === "on", newFigures: form.get("newFigures") === "on", newProducts: form.get("newProducts") === "on" };
  const res = await spend({ userId: user.id, organizationId: dept?.org.id, amount: 1, reason: "version-b" }, async (tx) => {
    const siblings = await tx.select({ v: paper.variant }).from(paper).where(eq(paper.parentId, row.parentId ?? row.id));
    const letters = new Set(["A", ...siblings.map((s) => s.v)]);
    const variant = "BCDEFGH".split("").find((l) => !letters.has(l)) ?? "B";
    const [created] = await tx
      .insert(paper)
      .values({
        userId: user.id,
        organizationId: dept?.org.id ?? null,
        versionOptions:options,
        classId: row.classId,
        parentId: row.parentId ?? row.id,
        variant,
        title: row.title,
        kind: row.kind,
        request: row.request,
        templateId: row.templateId,
        originShareId: row.originShareId,
        progress: { stage: "reading", done: 0, total: 0, startedAt: new Date().toISOString(), seenAt: new Date().toISOString() },
      })
      .returning({ id: paper.id });
    return { paperId: created.id, result: created };
  }, { requestId: requestId.data, restore: id => ({ id }) });
  if (!res.ok) redirect("/papers/"+id+"/version-b?limit="+(res.error?.includes("seats") ? "seats" : res.error ? "busy" : "1"));
  const child = res.result;
  if (res.replayed) {
    const [same] = await db.select({ id: paper.id }).from(paper).where(and(
      eq(paper.id, child.id), eq(paper.userId, user.id), eq(paper.parentId, row.parentId ?? row.id), eq(paper.versionOptions, options),
    ));
    if (!same) redirect("/papers/" + id + "/version-b?limit=retry");
  }
  after(() => runGeneration(child.id));
  redirect(`/papers/${child.id}`);
}

export async function setSharing(id: string, form: FormData) {
  checkAction([id], form);
  const {user,dept} = await ownPaper(id);
  const shared = Boolean(dept) && form.get("shared") === "on";
  const hide = form.get("hideMarkScheme") === "on";
  const saved = await setPaperShare({ userId:user.id, organizationId:dept?.org.id },id,shared,hide ? new Date(Date.now()+14*86400000) : null);
  if (!saved) redirect("/papers/" + id + "/review");
  revalidatePath(`/papers/${id}`);
  redirect(`/papers/${id}/share?saved=department`);
}

export async function deletePaper(id: string) {
  checkAction([id]);
  const {row} = await ownPaper(id);
  if (row.status === "generating" || row.status === "queued") return;
  await db.delete(paper).where(eq(paper.id, id));
  revalidatePath("/library");
  redirect("/library");
}

export async function setTemplate(id: string, templateId: string) {
  checkAction([id,templateId]);
  const {user} = await ownPaper(id);
  if (!await validTemplate(templateId,user.id)) return;
  await db.update(paper).set({ templateId: templateId === "minimal" ? null : templateId }).where(eq(paper.id, id));
  revalidatePath(`/papers/${id}`);
}
