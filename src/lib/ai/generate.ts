import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { creditEvent, paper, paperVersion, profile } from "@/lib/db/app-schema";
import { user } from "@/lib/db/auth-schema";
import { claim, failPaper, owns, paperCharge } from "@/lib/papers/jobs";
import { writerUsage } from "./budget";
import { sendEmail } from "@/lib/email/send";
import { paperReadyEmail } from "@/lib/email/templates";
import { appUrl } from "@/lib/site";
import type { CaseStudy, PaperContent, PaperRequest, ProgressState, Question, StageKey } from "@/lib/papers/types";
import { KIND_LABEL, caseStudyFor, partTotal } from "@/lib/papers/types";
import { getUnit, unitLabel } from "@/lib/curriculum";
import { definition } from "@/lib/curriculum/catalogue";
import { WriterError, isDemoMode, structured, type Usage } from "./claude";
import { demoPlan, demoQuestion, sleep } from "./demo";
import { generalDemoPlan, generalDemoQuestion } from "./general/demo";
import { bandsFor, usesBands } from "./general/marking";
import { generalPlanSchema, generalQuestionSchema } from "./general/schemas";
import { applyBands, getProfile, levelBands, usesLevels } from "./profiles";
import type { PaperContent, PaperRequest, ProgressState, StageKey } from "@/lib/papers/types";
import { KIND_LABEL, caseStudyFor, paperTotal } from "@/lib/papers/types";
import { WriterError, isDemoMode, structured, type Usage } from "./claude";
import { checkedDemo, demoPlan, sleep } from "./demo";
import { assemble, publicationIssues, toQuestion } from "./assembly";
import {
  planPrompt,
  questionPrompt,
  remakePrompt,
  systemPrompt,
  versionBPlanPrompt,
  versionBQuestionPrompt,
} from "./prompts";
import { QualityError, checked, planIssues, questionIssues, type Original } from "./quality";
import { planSchema, questionSchema, type GeneratedQuestion, type Plan } from "./schemas";

const MAX_TOKENS = 16_000;


async function setProgress(id: string, workerId: string, stage: StageKey, done = 0, total = 0, message?: string) {
  const current = (await db.select({ p: paper.progress }).from(paper).where(eq(paper.id, id)).limit(1))[0]?.p;
  const next: ProgressState = {
    stage,
    done,
    total,
    startedAt: current?.startedAt ?? new Date().toISOString(),
    message,
    seenAt: current?.seenAt,
  };
  const [held] = await db.update(paper).set({progress:next,updatedAt:new Date()}).where(owns(id,workerId)).returning({id:paper.id});
  if (!held) throw new Error("Lease ended");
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

function levelsFor(subject: string, marks: number, command: string, levels: GeneratedQuestion["markScheme"][number]["levels"] | undefined) {
  const general = definition(subject);
  if (general) return usesBands(general, marks, command) ? applyBands(bandsFor(general, marks), levels) : undefined;
  return usesLevels(marks, command) ? applyBands(levelBands(getProfile(subject), marks), levels) : (levels ?? undefined);
}

function toQuestion(subject: string, plan: Plan, index: number, g: GeneratedQuestion): Question {
  const o = plan.outline[index];
  const general = definition(subject);
  const parts = o.parts.map((planned, i) => {
    const got = g.parts.find((p) => p.label === planned.label) ?? g.parts[i];
    return {
      label: planned.label,
      topic: partDetails(o, planned).topic,
      commandWord: partDetails(o, planned).commandWord,
      text: got?.text ?? planned.focus,
      marks: planned.marks,
      answerLines: Math.max(general ? 0 : 2, Math.round(got?.answerLines ?? planned.marks * 2)),
    };
  });
  const markScheme = o.parts.map((planned, i) => {
    const got = g.markScheme.find((m) => m.label === planned.label) ?? g.markScheme[i];
    return {
      label: planned.label,
      marks: planned.marks,
      guidance: got?.guidance ?? [],
      listings: got?.listings?.length ? got.listings : undefined,
      levels: levelsFor(subject, planned.marks, partDetails(o, planned).commandWord, got?.levels),
    };
  });
  return {
    number: o.number,
    topic: parts[0].topic,
    commandWord: parts.reduce((a,b) => a.marks >= b.marks ? a : b).commandWord,
    stem: g.stem ?? undefined,
    tables: g.tables?.length ? g.tables : undefined,
    listings: g.listings?.length ? g.listings : undefined,
    parts,
    markScheme,
    modelAnswer: g.modelAnswer ?? undefined,
    caseStudyIndex: plan.caseStudies[o.caseStudyIndex] ? o.caseStudyIndex : general ? -1 : 0,
  };
}

function caseStudies(plan: Plan): CaseStudy[] {
  return plan.caseStudies.map((c) => ({ title: c.title, body: c.body, data: c.data ?? undefined, tables: c.tables }));
}

async function writePlan(req: PaperRequest, usage: Usage, budget: { repairs: number }, original?: Original) {
  if (isDemoMode()) {
    await sleep(1400);
    return definition(req.subject) ? generalDemoPlan(req) : demoPlan(req, original ? 7 : 0);
async function writePlan(req: PaperRequest, usage: Usage, budget: { repairs: number }, original?: Original) {
  if (isDemoMode()) {
    await sleep(1400);
    const plan = demoPlan(req, original ? 7 : 0, original);
    if (planIssues(req, plan, original).length) throw new QualityError();
    return plan;
  }
  const system = systemPrompt(req.subject);
  const prompt = planPrompt(req) + (original ? "\n" + versionBPlanPrompt(original.options, original.content, Boolean(definition(req.subject))) : "");
  const schema = definition(req.subject) ? generalPlanSchema : planSchema;
  return checked<Plan>(suffix => structured(schema, system, prompt + suffix, MAX_TOKENS, usage), p => planIssues(req,p,original), budget);
}

async function writeQuestion(req: PaperRequest, plan: Plan, i: number, usage: Usage, extra: string, budget: { repairs: number }, avoid: string[]) {
  if (isDemoMode()) {
    await sleep(700 + (i % 3) * 300);
    return definition(req.subject) ? generalDemoQuestion(req, plan, i) : demoQuestion(plan, i, req.includeModelAnswers);
    const result = checkedDemo(req, plan, i, avoid);
    avoid.push(...result.parts.map(p => p.text));
    return result;
  }
  const prompt = questionPrompt(req, plan, i) + "\n" + extra;
  const schema = definition(req.subject) ? generalQuestionSchema : questionSchema;
  return checked<GeneratedQuestion>(
    suffix => structured(schema, systemPrompt(req.subject), prompt + suffix, MAX_TOKENS, usage),
    value => {
      const issues = questionIssues(req, plan, i, value, avoid);
      if (!issues.length) avoid.push(...value.parts.map(p => p.text));
      return issues;
    },
    budget,
  );
}

async function writerContent(id: string, content: PaperContent): Promise<PaperContent> {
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
    await setProgress(paperId, workerId, "reading");
    if (isDemoMode()) await sleep(200);
    await setProgress(paperId, workerId, "planning");
    const parent = opts.versionB && row.parentId ? (await db.select({ c: paper.content }).from(paper).where(and(eq(paper.id, row.parentId),eq(paper.userId,row.userId))).limit(1))[0]?.c : null;
    const versionA = parent && row.parentId ? await writerContent(row.parentId, parent) : null;
    if (row.parentId && (!versionA || !opts.versionB)) throw new Error("Missing original");
    const budget = { repairs: 1 };
    const avoid = versionA?.questions.flatMap(q => q.parts.map(p => p.text)) ?? [];
    const questionExtra = (i: number) => (opts.versionB && versionA ? versionBQuestionPrompt(opts.versionB, versionA, i, Boolean(definition(req.subject))) : "");
    const plan = await writePlan(req, usage, budget, opts.versionB && versionA ? { content: versionA, options: opts.versionB } : undefined);
    const avoid = versionA?.questions.flatMap(q => q.parts.map(p => p.originalText ?? p.text)) ?? [];
    const questionExtra = (i: number) => (opts.versionB && versionA ? versionBQuestionPrompt(opts.versionB, versionA, i) : "");
    const original = opts.versionB && versionA ? { content: versionA, options: opts.versionB } : undefined;
    const plan = await writePlan(req, usage, budget, original);
    const n = plan.outline.length;
    if (definition(req.subject)) budget.repairs += Math.ceil(n / 3);
    await setProgress(paperId, workerId, "writing", 0, n);
    let done = 0;
    const generated = await pool(
      plan.outline.map((_, i) => i),
      n > 6 ? 6 : 3,
      async (i) => {
        const g = await writeQuestion(req, plan, i, usage, questionExtra(i), budget, avoid);
        done++;
        await setProgress(paperId, workerId, "writing", done, n);
        return g;
      },
    );
    await setProgress(paperId, workerId, "marking", n, n);
    const content = assemble(req, plan, generated);
    await setProgress(paperId, workerId, "checking", 0, 0);
    const total = questions.reduce((a, q) => a + partTotal(q), 0);
    const unit = getUnit(req.subject, req.unit);
    const content: PaperContent = {
      title: plan.title,
      unitLabel: unit ? unitLabel(unit) : req.unit,
      instructions: plan.instructions,
      minutes: req.minutes,
      totalMarks: total,
      caseStudies: caseStudies(plan),
      questions,
    };
    await sleep(300);
    if (publicationIssues(req, plan, generated, content, original).length) throw new QualityError();
    await setProgress(paperId, workerId, "layout");
    if (Date.now() >= deadline) throw new WriterError("timeout");
    await db.transaction(async (tx) => {
      const [returned] = await tx.select({id:creditEvent.id}).from(creditEvent).where(eq(creditEvent.id,"refund:"+charge.id));
      if (returned) throw new Error("Charge already returned");
      if (Date.now() >= deadline) throw new WriterError("timeout");
      const [published] = await tx
        .update(paper)
        .set({ content, title: row.title || plan.title, status: "ready", workerId:null, updatedAt: new Date(), demo: isDemoMode() })
        .where(owns(paperId,workerId)).returning({id:paper.id});
      if (!published) throw new Error("Lease ended");
      await tx.insert(paperVersion).values({ paperId, label: "Made by Setwise", content, byUser: false });
    });
  } catch (e) {
    const message = e instanceof WriterError ? e.message : e instanceof QualityError ? "The paper did not pass its checks." : "We couldn't finish this paper.";
    await failPaper(row,message+" Your credits have been returned.");
    return;
  }
  await maybeEmail(paperId).catch(() => console.warn("[email] Could not send a ready notification"));
}

async function maybeEmail(paperId: string) {
  const row = (await db.select().from(paper).where(eq(paper.id, paperId)).limit(1))[0];
  if (!row) return;
  const seen = row.progress?.seenAt ? new Date(row.progress.seenAt).getTime() : 0;
  if (Date.now() - seen < 20_000) return;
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

export async function remakeQuestion(paperId: string, number: number, way: string, chargeId:string) {
  const row = (await db.select().from(paper).where(eq(paper.id, paperId)).limit(1))[0];
  if (!row?.content) throw new Error("Paper not ready");
  const content = row.content;
  const idx = content.questions.findIndex((q) => q.number === number);
  if (idx < 0) throw new Error("No such question");
  const q = content.questions[idx];
  const source = await writerContent(paperId, content);
  const plan: Plan = {
    title: content.title,
    instructions: content.instructions,
    caseStudies: content.caseStudies.map((c) => ({ title: c.title, body: c.body, data: c.data ?? null, tables: c.tables })),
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
  if (isDemoMode()) {
    await sleep(900);
    const twists: Record<string, string> = {
      same: " Use the case study to support your answer.",
      easier: " Refer to one example from the case study.",
      harder: " Weigh up at least two alternatives before reaching a judgement.",
      different: " Focus on the effect on employees.",
    };
    g = definition(row.request.subject) ? generalDemoQuestion({ ...row.request, includeModelAnswers: Boolean(q.modelAnswer) }, plan, idx) : demoQuestion(plan, idx, Boolean(q.modelAnswer), twists[way] ?? twists.same);
    g = checkedDemo(row.request, plan, idx, content.questions.flatMap(x => x.parts.map(p => p.text)), way);
  } else {
    g = await writeQuestion(row.request, plan, idx, usage, remakePrompt(way,current), { repairs: 1 }, content.questions.flatMap(x => x.parts.map(p => p.text)));
  }
  const otherTasks = (c: PaperContent) => c.questions.flatMap(x => x.parts.map(p => p.text));
  if (questionIssues(row.request, plan, idx, g, otherTasks(content)).length) throw new QualityError();
  const next = toQuestion(row.request.subject, plan, idx, g);
  return db.transaction(async tx => {
    const [latest] = await tx.select().from(paper).where(and(eq(paper.id,paperId),eq(paper.status,"ready"))).for("update");
    const snapshot = latest?.content;
    if (!snapshot || JSON.stringify(snapshot.questions[idx]) !== JSON.stringify(q) ||
        JSON.stringify(snapshot.caseStudies) !== JSON.stringify(content.caseStudies)) throw new Error("Question changed");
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
