import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { paper, paperVersion, profile } from "@/lib/db/app-schema";
import { user } from "@/lib/db/auth-schema";
import { recordCost, refund } from "@/lib/credits";
import { sendEmail } from "@/lib/email/send";
import { paperReadyEmail } from "@/lib/email/templates";
import { appUrl } from "@/lib/site";
import type { CaseStudy, PaperContent, PaperRequest, ProgressState, Question, StageKey } from "@/lib/papers/types";
import { KIND_CREDITS, KIND_LABEL, caseStudyFor, partTotal } from "@/lib/papers/types";
import { getUnit } from "@/lib/curriculum";
import { isDemoMode, structured, type Usage } from "./claude";
import { demoPlan, demoQuestion, sleep } from "./demo";
import { applyBands, getProfile, usesLevels } from "./profiles";
import {
  planPrompt,
  planTotalPrompt,
  questionPrompt,
  remakePrompt,
  systemPrompt,
  versionBPlanPrompt,
  versionBQuestionPrompt,
  type VersionBOptions,
} from "./prompts";
import { planSchema, questionSchema, type GeneratedQuestion, type Plan } from "./schemas";

const MAX_TOKENS = 16_000;
const REPLAN_WITHIN_MS = 90_000;

async function setProgress(id: string, stage: StageKey, done = 0, total = 0, message?: string) {
  const current = (await db.select({ p: paper.progress }).from(paper).where(eq(paper.id, id)).limit(1))[0]?.p;
  const next: ProgressState = {
    stage,
    done,
    total,
    startedAt: current?.startedAt ?? new Date().toISOString(),
    message,
    seenAt: current?.seenAt,
  };
  await db.update(paper).set({ progress: next, status: "generating", updatedAt: new Date() }).where(eq(paper.id, id));
}

async function pool<T>(items: number[], limit: number, fn: (i: number) => Promise<T>) {
  const out: T[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

function toQuestion(subject: string, plan: Plan, index: number, g: GeneratedQuestion): Question {
  const o = plan.outline[index];
  const parts = o.parts.map((planned, i) => {
    const got = g.parts.find((p) => p.label === planned.label) ?? g.parts[i];
    return {
      label: planned.label,
      text: got?.text ?? planned.focus,
      marks: planned.marks,
      answerLines: Math.max(2, Math.round(got?.answerLines ?? planned.marks * 2)),
    };
  });
  const markScheme = o.parts.map((planned, i) => {
    const got = g.markScheme.find((m) => m.label === planned.label) ?? g.markScheme[i];
    return {
      label: planned.label,
      marks: planned.marks,
      guidance: got?.guidance ?? [],
      levels: usesLevels(planned.marks, planned.focus) ? applyBands(getProfile(subject), planned.marks, got?.levels) : (got?.levels ?? undefined),
    };
  });
  return {
    number: o.number,
    topic: o.topic,
    commandWord: o.commandWord,
    stem: g.stem ?? undefined,
    parts,
    markScheme,
    modelAnswer: g.modelAnswer ?? undefined,
    caseStudyIndex: plan.caseStudies[o.caseStudyIndex] ? o.caseStudyIndex : 0,
  };
}

function planTotal(plan: Plan) {
  return plan.outline.reduce((a, q) => a + q.parts.reduce((b, p) => b + p.marks, 0), 0);
}

function fixPlanTotals(plan: Plan, target: number) {
  const sum = planTotal(plan);
  if (sum === target || plan.outline.length === 0) return false;
  const last = plan.outline[plan.outline.length - 1].parts.at(-1)!;
  last.marks = Math.max(1, last.marks + (target - sum));
  return true;
}

function caseStudies(plan: Plan): CaseStudy[] {
  return plan.caseStudies.map((c) => ({ title: c.title, body: c.body, data: c.data ?? undefined }));
}

async function writePlan(req: PaperRequest, usage: Usage, extra = "", seed = 0) {
  if (isDemoMode()) {
    await sleep(1400);
    return demoPlan(req, seed);
  }
  const system = systemPrompt(req.subject);
  const prompt = planPrompt(req) + (extra ? `\n\n${extra}` : "");
  const started = Date.now();
  const plan = await structured(planSchema, system, prompt, MAX_TOKENS, usage);
  if (planTotal(plan) === req.marks || Date.now() - started > REPLAN_WITHIN_MS) return plan;
  return structured(planSchema, system, `${prompt}\n\n${planTotalPrompt(plan, req.marks)}`, MAX_TOKENS, usage);
}

async function writeQuestion(req: PaperRequest, plan: Plan, i: number, usage: Usage, extra = "") {
  if (isDemoMode()) {
    await sleep(700 + (i % 3) * 300);
    return demoQuestion(plan, i, req.includeModelAnswers);
  }
  return structured(questionSchema, systemPrompt(req.subject), questionPrompt(req, plan, i) + (extra ? `\n\n${extra}` : ""), MAX_TOKENS, usage);
}

export async function runGeneration(paperId: string, opts: { versionB?: VersionBOptions } = {}) {
  const row = (await db.select().from(paper).where(eq(paper.id, paperId)).limit(1))[0];
  if (!row) return;
  const req = row.request;
  const usage: Usage = { pence: 0 };
  try {
    await setProgress(paperId, "reading");
    await sleep(500);
    await setProgress(paperId, "planning");
    const versionA = opts.versionB && row.parentId ? (await db.select({ c: paper.content }).from(paper).where(eq(paper.id, row.parentId)).limit(1))[0]?.c : null;
    const planExtra = opts.versionB && versionA ? versionBPlanPrompt(opts.versionB, versionA) : "";
    const questionExtra = (i: number) => (opts.versionB && versionA ? versionBQuestionPrompt(opts.versionB, versionA, i) : "");
    const plan = await writePlan(req, usage, planExtra, opts.versionB ? 7 : 0);
    const fixed = fixPlanTotals(plan, req.marks);
    const n = plan.outline.length;
    await setProgress(paperId, "writing", 0, n);
    let done = 0;
    const generated = await pool(
      plan.outline.map((_, i) => i),
      3,
      async (i) => {
        let g: GeneratedQuestion;
        try {
          g = await writeQuestion(req, plan, i, usage, questionExtra(i));
        } catch {
          g = await writeQuestion(req, plan, i, usage, questionExtra(i));
        }
        done++;
        await setProgress(paperId, "writing", done, n);
        return g;
      },
    );
    await setProgress(paperId, "marking", n, n);
    const questions = generated.map((g, i) => toQuestion(req.subject, plan, i, g));
    await sleep(400);
    await setProgress(paperId, "checking", 0, 0, fixed ? "Adjusted one part so the marks add up" : undefined);
    const total = questions.reduce((a, q) => a + partTotal(q), 0);
    const unit = getUnit(req.subject, req.unit);
    const content: PaperContent = {
      title: plan.title,
      unitLabel: `Assessment Unit ${req.unit}${unit ? `: ${unit.name}` : ""}`,
      instructions: plan.instructions,
      minutes: req.minutes,
      totalMarks: total,
      caseStudies: caseStudies(plan),
      questions,
    };
    await sleep(300);
    await setProgress(paperId, "layout");
    await sleep(300);
    await db.transaction(async (tx) => {
      await tx
        .update(paper)
        .set({ content, title: row.title || plan.title, status: "ready", updatedAt: new Date(), demo: isDemoMode() })
        .where(eq(paper.id, paperId));
      await tx.insert(paperVersion).values({ paperId, label: "Made by Setwise", content, byUser: false });
    });
    if (usage.pence > 0) await recordCost(paperId, usage.pence);
    await maybeEmail(paperId);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[generate]", paperId, msg);
    await db
      .update(paper)
      .set({ status: "failed", error: "Something went wrong while writing this paper. Your credits have been returned.", updatedAt: new Date() })
      .where(eq(paper.id, paperId));
    await refund({
      userId: row.userId,
      organizationId: row.organizationId,
      paperId,
      amount: opts.versionB ? 1 : KIND_CREDITS[req.kind],
      reason: "refund:failed",
    });
  }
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
  await sendEmail({ to: u.email, ...m, devLink: url }).catch((e) => console.error("[email]", e));
}

export async function remakeQuestion(paperId: string, number: number, way: string) {
  const row = (await db.select().from(paper).where(eq(paper.id, paperId)).limit(1))[0];
  if (!row?.content) throw new Error("Paper not ready");
  const content = row.content;
  const idx = content.questions.findIndex((q) => q.number === number);
  if (idx < 0) throw new Error("No such question");
  const q = content.questions[idx];
  const plan: Plan = {
    title: content.title,
    instructions: content.instructions,
    caseStudies: content.caseStudies.map((c) => ({ title: c.title, body: c.body, data: c.data ?? null })),
    outline: content.questions.map((x) => ({
      number: x.number,
      topic: x.topic,
      commandWord: x.commandWord,
      caseStudyIndex: caseStudyFor(content, x),
      parts: x.parts.map((p) => ({ label: p.label, marks: p.marks, focus: p.text })),
    })),
  };
  const current = q.parts.map((p) => `${p.label} ${p.text} [${p.marks}]`).join("\n");
  const usage: Usage = { pence: 0 };
  let g: GeneratedQuestion;
  if (isDemoMode()) {
    await sleep(900);
    const twists: Record<string, string> = {
      same: " Use the case study to support your answer.",
      easier: " Refer to one example from the case study.",
      harder: " Weigh up at least two alternatives before reaching a judgement.",
      different: " Focus on the effect on employees.",
    };
    g = demoQuestion(plan, idx, Boolean(q.modelAnswer), twists[way] ?? twists.same);
  } else {
    g = await structured(questionSchema, systemPrompt(row.request.subject), questionPrompt(row.request, plan, idx) + "\n\n" + remakePrompt(way, current), MAX_TOKENS, usage);
  }
  const next = toQuestion(row.request.subject, plan, idx, g);
  const questions = [...content.questions];
  questions[idx] = next;
  const updated: PaperContent = { ...content, questions };
  await db.transaction(async (tx) => {
    await tx.update(paper).set({ content: updated, updatedAt: new Date() }).where(eq(paper.id, paperId));
    await tx.insert(paperVersion).values({ paperId, label: `Remade question ${number}`, content: updated, byUser: true });
  });
  if (usage.pence > 0) await recordCost(paperId, usage.pence);
  return updated;
}
