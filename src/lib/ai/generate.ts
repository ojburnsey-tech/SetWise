import "server-only";
import { plainContent } from "@/lib/papers/wording";
import { and, asc, desc, eq, isNull, ne, sql } from "drizzle-orm";
import { watchFailures } from "@/lib/ops/failures";
import { db } from "@/lib/db";
import { creditEvent, paper, paperVersion, profile } from "@/lib/db/app-schema";
import { user } from "@/lib/db/auth-schema";
import { claim, failPaper, owns, paperCharge } from "@/lib/papers/jobs";
import { writerUsage } from "./budget";
import { sendEmail } from "@/lib/email/send";
import { paperReadyEmail } from "@/lib/email/templates";
import { notifyPhones } from "@/lib/phone/push";
import { layoutBrief } from "@/lib/designs/writer";
import { appUrl } from "@/lib/site";
import type { PaperContent, AnswerCheck, PaperRequest, ProgressState, Question, StageKey } from "@/lib/papers/types";
import { KIND_LABEL, caseStudyFor, paperTotal } from "@/lib/papers/types";
import { WriterError, isDemoMode, structured, type Usage } from "./claude";
import { sleep } from "./demo";
import { assemble, draftPaper, publicationIssues, toQuestion } from "./assembly";
import {
  askedBefore,
  planPrompt,
  questionPrompt,
  remakePrompt,
  systemPrompt,
  versionBPlanPrompt,
  versionBQuestionPrompt,
} from "./prompts";
import { correction, findFaults, secondCheck } from "./review";
import { QualityError, checked, planIssues, questionIssues, type Original } from "./quality";
import { definition } from "@/lib/curriculum/catalogue";
import { samplePlan, sampleQuestion } from "./checked-samples";
import { planSchemaFor, questionSchemaFor } from "./general/visuals";
import { keepFigures } from "@/lib/figures/types";
import { planSchema, questionSchema, type GeneratedQuestion, type Plan } from "./schemas";

const MAX_TOKENS = 16_000;
const WRITERS = 8;
const REWRITE_MS = 45_000;
const RECENT_PAPERS = 6;
const RECENT_QUESTIONS = 40;
const RECENT_LENGTH = 220;

type Written = { question: GeneratedQuestion; check?: AnswerCheck };

const labelled = (question: Question, check?: AnswerCheck): Question => ({ ...question, id: crypto.randomUUID(), ...(check ? { check } : {}) });

type Step = { stage: StageKey; done?: number; total?: number; message?: string; draft?: PaperContent };

function progressWriter(id: string, workerId: string, startedAt: string) {
  let last: Promise<void> = Promise.resolve();
  return ({ stage, done = 0, total = 0, message, draft }: Step) => {
    const next: ProgressState = { stage, done, total, startedAt, message, draft };
    last = last.then(async () => {
      const [held] = await db.update(paper)
        .set({ progress: sql`${JSON.stringify(next)}::jsonb || jsonb_build_object('seenAt', ${paper.progress}->'seenAt')`, updatedAt: new Date() })
        .where(owns(id, workerId)).returning({ id: paper.id });
      if (!held) throw new Error("Lease ended");
    });
    return last;
  };
}

function rewritable(e: unknown) {
  return e instanceof QualityError || (e instanceof WriterError && !["limit", "refusal", "sample"].includes(e.kind));
}

async function writeAll(
  count: number,
  deadline: number,
  write: (index: number, budget: { repairs: number }) => Promise<GeneratedQuestion>,
  rewriting: (numbers: number[]) => Promise<void>,
) {
  const out: GeneratedQuestion[] = new Array(count);
  const failed: number[] = [];
  let reason: unknown;
  await pool(Array.from({ length: count }, (_, i) => i), WRITERS, async (i) => {
    try {
      out[i] = await write(i, { repairs: 1 });
    } catch (e) {
      if (!rewritable(e)) throw e;
      reason = e;
      failed.push(i);
    }
  });
  if (!failed.length) return out;
  if (failed.length > Math.max(2, Math.ceil(count / 3)) || deadline - Date.now() < REWRITE_MS) throw reason;
  failed.sort((a, b) => a - b);
  await rewriting(failed.map((i) => i + 1));
  await pool(failed, WRITERS, async (i) => { out[i] = await write(i, { repairs: 0 }); });
  return out;
}

async function pool<T>(items: number[], limit: number, fn: (i: number) => Promise<T>) {
  const out: T[] = new Array(items.length);
  let next = 0;
  let error: unknown;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (!error && next < items.length) {
        const i = next++;
        try { out[i] = await fn(items[i]); } catch (e) { error = e; }
      }
    }),
  );
  if (error) throw error;
  return out;
}

async function writePlan(req: PaperRequest, usage: Usage, budget: { repairs: number }, original?: Original, templateId?: string | null, before: string[] = []) {
  if (isDemoMode()) {
    await sleep(1400);
    return samplePlan(req, original);
  }
  const system = systemPrompt(req.subject);
  const prompt = planPrompt(original ? { ...req, outline: undefined, sources: undefined } : req) + askedBefore(before) + (original ? "\n" + versionBPlanPrompt(original.options, original.content, Boolean(definition(req.subject))) : "") + layoutBrief(templateId, "plan");
  const schema = definition(req.subject) ? planSchemaFor(req.subject) : planSchema;
  return checked<Plan>(suffix => structured(schema, system, prompt + suffix, MAX_TOKENS, usage), p => planIssues(req,p,original), budget);
}

async function writeQuestion(req: PaperRequest, plan: Plan, i: number, usage: Usage, extra: string, budget: { repairs: number }, avoid: string[], templateId?: string | null): Promise<Written> {
  if (isDemoMode()) {
    await sleep(700 + (i % 3) * 300);
    const result = sampleQuestion(req, plan, i, avoid);
    avoid.push(...result.parts.map(p => p.text));
    return { question: result };
  }
  const prompt = questionPrompt(req, plan, i) + "\n" + extra + layoutBrief(templateId, "question");
  const schema = definition(req.subject) ? questionSchemaFor(req.subject) : questionSchema;
  const write = (suffix: string) => structured(schema, systemPrompt(req.subject), prompt + suffix, MAX_TOKENS, usage);
  const first: GeneratedQuestion = await checked<GeneratedQuestion>(
    write,
    value => {
      const issues = questionIssues(req, plan, i, value, avoid);
      if (!issues.length) avoid.push(...value.parts.map(p => p.text));
      return issues;
    },
    budget,
  );
  const { faults, checked: reviewed } = await findFaults(req, plan, i, first, usage);
  if (!faults.length) return { question: first, ...(reviewed ? { check: { state: "passed" } } : secondCheck() ? { check: { state: "unchecked" } } : {}) };
  try {
    const second: GeneratedQuestion = await write(correction(first, faults));
    const own = new Set(first.parts.map(p => p.text));
    if (questionIssues(req, plan, i, second, avoid.filter(text => !own.has(text))).length) throw new QualityError();
    avoid.push(...second.parts.map(p => p.text));
    return { question: second, check: { state: "passed" } };
  } catch {
    console.warn("[writer] A corrected question could not be used, so the first version was kept with a warning");
    return { question: first, check: { state: "doubt", notes: faults.map(fault => fault.slice(0, 600)).slice(0, 8) } };
  }
}

export async function writerContent(id: string, content: PaperContent): Promise<PaperContent> {
  const legacy = content.questions.some(q => q.parts.some(p => !p.commandWord || !p.topic));
  if (!legacy) return content;
  const [first] = await db.select({ content: paperVersion.content }).from(paperVersion)
    .where(and(eq(paperVersion.paperId, id), eq(paperVersion.byUser, false)))
    .orderBy(asc(paperVersion.createdAt)).limit(1);
  return {
    ...content,
    questions: content.questions.map(q => ({
      ...q,
      parts: q.parts.map(p => {
        if (p.commandWord && p.topic) return p;
        const generated = first?.content.questions.find(item => item.number === q.number)?.parts.find(part => part.label === p.label);
        const text = generated?.text ?? [q.commandWord, q.topic].join(" ");
        return { ...p, text, originalText: text };
      }),
    })),
  };
}

export async function recentlyAsked(row: Pick<typeof paper.$inferSelect, "id" | "userId" | "request">) {
  const { subject, unit, topics } = row.request;
  const rows = await db.select({ content: paper.content }).from(paper).where(and(
    eq(paper.userId, row.userId), eq(paper.status, "ready"), ne(paper.id, row.id), isNull(paper.originShareId), eq(paper.demo, false),
    sql`${paper.request} ->> 'subject' = ${subject}`, sql`${paper.request} ->> 'unit' = ${unit}`,
  )).orderBy(desc(paper.createdAt)).limit(RECENT_PAPERS).catch(() => []);
  const texts = rows.flatMap(({ content }) => (content ? plainContent(content).questions : []).flatMap((q) => (q.sharedFrom ? [] : q.parts.flatMap((p) => {
    const text = (p.originalText ?? p.text).trim();
    return p.commandWord && p.topic && topics.includes(p.topic) && text !== `${p.commandWord} ${p.topic}` ? [text.slice(0, RECENT_LENGTH)] : [];
  }))));
  return [...new Set(texts)].slice(0, RECENT_QUESTIONS);
}

export async function runGeneration(paperId: string) {
  const deadline = Date.now() + 270000;
  const workerId = crypto.randomUUID();
  const row = await claim(paperId,workerId);
  if (!row) return;
  const req = row.request;
  const opts = { versionB:row.versionOptions };
  try {
    const charge = await paperCharge(row);
    if (!charge) throw new Error("Missing charge");
    const [refunded] = await db.select({id:creditEvent.id}).from(creditEvent).where(eq(creditEvent.id,"refund:"+charge.id));
    if (refunded) throw new Error("Charge already returned");
    const usage = writerUsage(charge.id);
    usage.deadline = deadline;
    const progress = progressWriter(paperId, workerId, row.progress?.startedAt ?? new Date().toISOString());
    await progress({ stage: "reading" });
    if (isDemoMode()) await sleep(200);
    await progress({ stage: "planning" });
    const parent = opts.versionB && row.parentId && !row.sourceContent ? (await db.select({ c: paper.content }).from(paper).where(and(eq(paper.id, row.parentId),eq(paper.userId,row.userId))).limit(1))[0]?.c : null;
    const versionA = row.sourceContent ?? (parent && row.parentId ? await writerContent(row.parentId, plainContent(parent)) : null);
    if (row.parentId && (!versionA || !opts.versionB)) throw new Error("Missing original");
    const avoid = versionA?.questions.flatMap(q => q.parts.map(p => p.originalText ?? p.text)) ?? [];
    const questionExtra = (i: number) => (opts.versionB && versionA ? versionBQuestionPrompt(opts.versionB, versionA, i, Boolean(definition(req.subject))) : "");
    const original = opts.versionB && versionA ? { content: versionA, options: opts.versionB } : undefined;
    const plan = await writePlan(req, usage, { repairs: 1 }, original, row.templateId, original || isDemoMode() ? [] : await recentlyAsked(row));
    const n = plan.outline.length;
    const written: Question[] = [];
    const checks = new Map<number, AnswerCheck>();
    const show = (message?: string) => progress({
      stage: "writing", done: written.length, total: n, message,
      draft: draftPaper(req, plan, [...written].sort((a, b) => a.number - b.number)),
    });
    await show();
    const generated = await writeAll(
      n,
      deadline,
      async (i, budget) => {
        const { question: g, check } = await writeQuestion(req, plan, i, usage, questionExtra(i), budget, avoid, row.templateId);
        if (check) checks.set(i, check);
        written.push(toQuestion(req.subject, plan, i, g));
        await show();
        return g;
      },
      (numbers) => show(numbers.length === 1 ? `Question ${numbers[0]} didn't pass its checks, so we're writing it again.` : `Questions ${numbers.join(" and ")} didn't pass their checks, so we're writing them again.`),
    );
    const draft = draftPaper(req, plan, [...written].sort((a, b) => a.number - b.number));
    await progress({ stage: "marking", done: n, total: n, draft });
    const assembled = assemble(req, plan, generated);
    const content = { ...assembled, questions: assembled.questions.map((q, i) => labelled(q, checks.get(i))) };
    await progress({ stage: "checking", draft });
    if (publicationIssues(req, plan, generated, assembled, original).length) throw new QualityError();
    await progress({ stage: "layout", draft });
    if (Date.now() >= deadline) throw new WriterError("timeout");
    await db.transaction(async (tx) => {
      const [returned] = await tx.select({id:creditEvent.id}).from(creditEvent).where(eq(creditEvent.id,"refund:"+charge.id));
      if (returned) throw new Error("Charge already returned");
      if (Date.now() >= deadline) throw new WriterError("timeout");
      const [published] = await tx
        .update(paper)
        .set({ content, title: row.title || plan.title, status: "ready", workerId:null, sourceContent: null, progress: sql`${paper.progress} - 'draft'`, updatedAt: new Date(), demo: isDemoMode() })
        .where(owns(paperId,workerId)).returning({id:paper.id});
      if (!published) throw new Error("Lease ended");
      await tx.insert(paperVersion).values({ paperId, label: "Made by Setwise", content, byUser: false });
    });
  } catch (e) {
    const message = e instanceof WriterError ? e.message : e instanceof QualityError ? "The paper did not pass its checks." : "We couldn't finish this paper.";
    await failPaper(row,message+" Your credits have been returned.");
    await watchFailures();
    return;
  }
  await maybeEmail(paperId).catch(() => console.warn("[email] Could not send a ready notification"));
}

async function maybeEmail(paperId: string) {
  const row = (await db.select().from(paper).where(eq(paper.id, paperId)).limit(1))[0];
  if (!row) return;
  const seen = row.progress?.seenAt ? new Date(row.progress.seenAt).getTime() : 0;
  if (Date.now() - seen < 20_000) return;
  await notifyPhones(row.userId, { title: "Your paper is ready", body: row.title, url: `/papers/${paperId}` }).catch(() => console.warn("[push] The paper-ready notification failed"));
  const p = (await db.select().from(profile).where(eq(profile.userId, row.userId)).limit(1))[0];
  if (p && !p.emailWhenReady) return;
  const u = (await db.select().from(user).where(eq(user.id, row.userId)).limit(1))[0];
  if (!u) return;
  const url = `${appUrl()}/papers/${paperId}`;
  const m = paperReadyEmail({
    url,
    title: row.title,
    meta: `${row.request.className ? `${row.request.className} · ` : ""}${row.content?.totalMarks ?? row.request.marks} marks · ${row.request.minutes} minutes · ${KIND_LABEL[row.request.kind]}`,
    settingsUrl: `${appUrl()}/settings`,
  });
  await sendEmail({ to: u.email, ...m, devLink: url });
}

export async function remakeQuestion(paperId: string, number: number, way: string, chargeId: string, expected: PaperContent) {
  const row = (await db.select().from(paper).where(eq(paper.id, paperId)).limit(1))[0];
  if (!row?.content || row.status !== "ready") throw new Error("Paper not ready");
  const content = row.content;
  const idx = content.questions.findIndex((q) => q.number === number);
  if (idx < 0) throw new Error("No such question");
  const q = content.questions[idx];
  const unchanged = (other: PaperContent) =>
    JSON.stringify(other.questions[idx]) === JSON.stringify(q) &&
    JSON.stringify(other.caseStudies) === JSON.stringify(content.caseStudies);
  if (!unchanged(expected)) throw new Error("Question changed");
  const bare = plainContent(content);
  const source = await writerContent(paperId, bare);
  const plan: Plan = {
    title: bare.title,
    instructions: bare.instructions,
    caseStudies: bare.caseStudies.map((c) => ({ title: c.title, body: c.body, data: c.data ?? null, tables: c.tables, ...keepFigures(c) })),
    outline: source.questions.map((x) => ({
      number: x.number,
      topic: x.topic,
      commandWord: x.commandWord,
      caseStudyIndex: caseStudyFor(content, x),
      parts: x.parts.map((p, j) => ({
        label: p.label, marks: p.marks, focus: p.originalText ?? p.text, topic: p.topic ?? x.topic, commandWord: p.commandWord,
        evidenceFor: x.markScheme[j]?.evidenceFor, evidenceAgainst: x.markScheme[j]?.evidenceAgainst,
      })),
    })),
  };
  const current = source.questions[idx].parts.map((p) => `${p.label} ${p.originalText ?? p.text} [${p.marks}]`).join("\n");
  const usage = writerUsage(chargeId);
  let g: GeneratedQuestion;
  let check: AnswerCheck | undefined;
  if (isDemoMode()) {
    await sleep(900);
    const avoid = bare.questions.flatMap(x => x.parts.map(p => p.text));
    g = sampleQuestion(row.request, plan, idx, avoid, way);
  } else {
    ({ question: g, check } = await writeQuestion(row.request, plan, idx, usage, remakePrompt(way, current, Boolean(definition(row.request.subject))), { repairs: 1 }, bare.questions.flatMap(x => x.parts.map(p => p.text)), row.templateId));
  }
  const otherTasks = (c: PaperContent) => plainContent(c).questions.flatMap(x => x.parts.map(p => p.text));
  if (questionIssues(row.request, plan, idx, g, otherTasks(content)).length) throw new QualityError();
  const next = { ...labelled(toQuestion(row.request.subject, plan, idx, g), check), ...(q.newPage ? { newPage: true } : {}) };
  return db.transaction(async tx => {
    const [latest] = await tx.select().from(paper).where(and(eq(paper.id,paperId),eq(paper.status,"ready"))).for("update");
    const snapshot = latest?.content;
    if (!snapshot || !unchanged(snapshot)) throw new Error("Question changed");
    if (questionIssues(row.request, plan, idx, g, otherTasks(snapshot)).length) throw new QualityError();
    if (usage.deadline && Date.now() >= usage.deadline) throw new WriterError("timeout");
    const [held] = await tx.update(creditEvent).set({pending:false}).where(and(
      eq(creditEvent.id,chargeId),eq(creditEvent.paperId,paperId),eq(creditEvent.pending,true))).returning({id:creditEvent.id});
    if (!held) throw new Error("Remake expired");
    const updated = { ...snapshot, questions:snapshot.questions.map((item,i) => i === idx ? next : item) };
    if (paperTotal(updated) !== snapshot.totalMarks) throw new QualityError();
    await tx.update(paper).set({content:updated,updatedAt:new Date()}).where(eq(paper.id,paperId));
    await tx.insert(paperVersion).values({paperId,label:"Remade question "+number,content:updated,byUser:true});
    return updated;
  });
}
