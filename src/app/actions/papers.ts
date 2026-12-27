"use server";

import { setPaperShare } from "@/lib/studio/reviews";
import { actionError } from "@/lib/studio/actions";
import { draftFor } from "@/lib/studio/editing";
import { editorVersion, revisePaper } from "@/lib/studio/revise";
import { checkAction } from "@/lib/action-input";
import { and, eq, gte, isNull, ne, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import * as z from "zod/v4";
import { db } from "@/lib/db";
import { creditEvent, paper, questionReport, schoolClass, template } from "@/lib/db/app-schema";
import { closing, failRemake, hasPro, nextAllowance, spend } from "@/lib/credits";
import { creditsFor, needsPro } from "@/lib/credits-plans";
import { preference } from "@/lib/ai/prompts";
import { WriterError } from "@/lib/ai/claude";
import { getSubject, getUnit } from "@/lib/curriculum";
import { SUBJECT_LEVEL } from "@/lib/curriculum/levels";
import { remakeQuestion, runGeneration, writerContent } from "@/lib/ai/generate";
import { plainContent } from "@/lib/papers/wording";
import { nextVariant } from "@/lib/papers/code";
import { KIND_LABEL, mostMarks, QUIZ_MARKS, type PaperKind, type PaperRequest } from "@/lib/papers/types";
import { PAUSED_MESSAGE, writerPaused } from "@/lib/ops/writer-switch";
import { putInBin } from "@/lib/papers/bin";
import { requireTeacher } from "@/lib/session";
import { builtInTemplate } from "@/lib/templates";
import { outlineChoices } from "@/lib/ai/outline";
import { outlineMarks, outlineProblem } from "@/lib/papers/outline";

const outlineSchema = z.array(z.array(z.object({
  topic: z.string().max(250),
  command: z.string().max(60),
  marks: z.number().int().min(1).max(160),
  level: z.enum(["easier", "harder"]).optional(),
})).max(14)).max(16);

function readOutline(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value) return undefined;
  if (value.length > 60_000) return null;
  try { return JSON.parse(value) as unknown; } catch { return null; }
}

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
  outline: outlineSchema.optional(),
  sources: z.coerce.number().int().min(0).max(8).optional(),
});

export type CreateState = { error?: string; limit?: { remaining: number; cost: number; most: number; resetsAt: string; plan: string }; pro?: boolean } | undefined;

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
    outline: readOutline(form.get("outline")),
    sources: (form.get("sources") as string) || undefined,
  });
  if (!p.success && p.error.issues[0]?.path[0] === "outline") return { error: "Check your questions, then try again." };
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Check your choices" };
  const v = p.data;
  if (v.marks > mostMarks(v.kind)) return { error: `A quiz can have up to ${QUIZ_MARKS} marks. Choose a class test for more.` };
  const [subject, level] = v.subjectLevel.split(":");
  const board = getSubject(subject)?.board;
  const unit = getUnit(subject, v.unit);
  if (!board || !getSubject(subject)?.available || !unit || unit.level !== level) return { error: "That unit isn't available" };
  if (v.kind === "mock" && !unit.mock) return { error: "There's no full mock for this unit. Choose a quiz, class test or booklet." };
  if (v.kind === "mock" && (v.marks !== unit.examMarks || v.minutes !== unit.examMinutes)) return { error: `A full mock for ${unit.code} has ${unit.examMarks} marks and lasts ${unit.examMinutes} minutes, like the real exam. Choose a class test for any other length.` };
  const topics = v.topics.filter((t) => unit.topics.includes(t));
  if (topics.length !== v.topics.length || new Set(topics).size !== topics.length) return { error:"Choose each topic once from this unit." };
  if (v.templateId && !(await validTemplate(v.templateId,user.id))) return {error:"Choose one of your templates."};
  if (!topics.length) return { error: "Pick at least one topic from this unit" };
  const outline = v.kind === "mock" ? undefined : v.outline;
  if (outline) {
    if (outlineMarks(outline) !== v.marks) return { error: `Your questions add up to ${outlineMarks(outline)} marks, not ${v.marks}. Check them and try again.` };
    const choices = outlineChoices({ board, subject, level, unit: unit.code, topics, kind: v.kind, marks: v.marks, minutes: v.minutes, includeModelAnswers: v.includeModelAnswers });
    const problem = outlineProblem(outline, choices, topics, v.sources);
    if (problem) return { error: problem };
  }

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
  if (needsPro(v.kind) && !(await hasPro(user.id, dept?.org.id))) return { pro: true };

  const kind = v.kind as PaperKind;
  const cost = creditsFor(v.marks);
  const request: PaperRequest = {
    board,
    subject,
    level,
    unit: unit.code,
    topics: outline ? topics.filter((topic) => outline.flat().some((part) => part.topic === topic)) : topics,
    kind,
    minutes: v.minutes,
    marks: v.marks,
    focus: v.focus,
    includeModelAnswers: v.includeModelAnswers,
    classId,
    className,
    ...(outline ? { outline, ...(v.sources === undefined ? {} : { sources: v.sources }) } : {}),
  };
  request.focus = preference(request).join(", ") || undefined;
  const title = v.title?.trim() || `${request.topics.slice(0, 2).join(" and ")} ${KIND_LABEL[kind].toLowerCase()}`;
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
    return { limit: { remaining: usage.remaining, cost, most: usage.most, resetsAt: nextAllowance(usage).toISOString(), plan: usage.plan } };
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
  const row = (await db.select().from(paper).where(and(eq(paper.id, id), eq(paper.userId, user.id), ne(paper.status, "deleted"))).limit(1))[0];
  if (!row) throw new Error("Not found");
  return { user, dept, row };
}

export async function remake(id: string, number: number, way: string, requestId: string = crypto.randomUUID(), expected?: string) {
  checkAction([id]);
  const {user,dept,row} = await ownPaper(id);
  if (expected !== undefined && expected !== editorVersion(row)) return { error: "The paper has changed. Reopen it before replacing a question." };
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

export async function report(id: string, number: number, reasons: string[], note: string, remakeAfter: boolean, expected?: string) {
  checkAction([id]);
  const { user,row } = await ownPaper(id);
  if (expected !== undefined && expected !== editorVersion(row)) return { error: "The paper has changed. Reopen it before replacing a question." };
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

export async function restoreVersion(id: string, versionId: string, version?: string) {
  checkAction([id,versionId]);
  const { user } = await ownPaper(id);
  if (!version) throw new Error("Reopen History before restoring this version.");
  try {
    await revisePaper(user.id, { id, version, token: crypto.randomUUID(), edit: { kind: "restore", previous: versionId } });
  } catch {
    redirect(`/papers/${id}/history?stale=1`);
  }
  revalidatePath(`/papers/${id}`, "layout");
  redirect(`/papers/${id}`);
}

export async function editPart(id: string, number: number, label: string, text: string, expected?: string) {
  checkAction([id]);
  const { user, row } = await ownPaper(id);
  const question = row.content?.questions.find(q => q.number === number);
  if (!question || typeof text !== "string") return { error: "Choose a question and enter its wording." };
  const draft = draftFor(question);
  const part = draft.parts.find(p => p.label === label);
  if (!part || (expected !== undefined && expected !== part.text)) return { error: "The wording changed in another tab. Reopen the paper." };
  part.text = text.trim();
  try {
    await revisePaper(user.id, { id, version: editorVersion(row), token: crypto.randomUUID(), edit: { kind: "edit", number, draft } });
  } catch (error) {
    return actionError(error);
  }
  revalidatePath(`/papers/${id}`);
  return { ok: true };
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
  const source = row.status === "ready" ? row.content : row.status === "failed" ? row.sourceContent : null;
  if (!source) redirect("/library");
  const from = row.status === "ready" ? row.id : row.parentId ?? row.id;
  const family = row.familyId ?? row.parentId ?? row.id;
  const sourceContent = row.status === "ready" ? await writerContent(row.id, plainContent(source)) : source;
  const requestId = z.uuid().safeParse(form.get("requestId"));
  if (!requestId.success) redirect("/papers/" + id + "/version-b?limit=retry");
  const options = { newBusiness: form.get("newBusiness") === "on", newFigures: form.get("newFigures") === "on", newProducts: form.get("newProducts") === "on" };
  const res = await spend({ userId: user.id, organizationId: dept?.org.id, amount: creditsFor(source.totalMarks), reason: "version-b" }, async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"family:" + family}))`);
    const siblings = await tx.select({ v: paper.variant }).from(paper).where(and(or(eq(paper.familyId, family), eq(paper.parentId, family)), ne(paper.status, "failed")));
    const variant = nextVariant(siblings.map((s) => s.v));
    const [created] = await tx
      .insert(paper)
      .values({
        userId: user.id,
        organizationId: dept?.org.id ?? null,
        versionOptions:options,
        classId: row.classId,
        parentId: from,
        familyId: family,
        sourceContent,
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
      eq(paper.id, child.id), eq(paper.userId, user.id), eq(paper.parentId, from), eq(paper.versionOptions, options),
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
  if (!await putInBin(row)) return;
  revalidatePath("/library");
  redirect(row.status === "failed" ? "/library" : `/library?deleted=${id}`);
}

export async function setTemplate(id: string, templateId: string): Promise<{ error?: string }> {
  checkAction([id,templateId]);
  const {user} = await ownPaper(id);
  if (!await validTemplate(templateId,user.id)) return { error: "That design isn’t available any more. Choose another." };
  await db.update(paper).set({ templateId: templateId === "minimal" ? null : templateId }).where(eq(paper.id, id));
  revalidatePath(`/papers/${id}`);
  return {};
}
