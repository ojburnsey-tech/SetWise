import "server-only";
import { and, eq } from "drizzle-orm";
import * as z from "zod/v4";
import { db, type DB } from "@/lib/db";
import { creditEvent, operation, paper, paperVersion } from "@/lib/db/app-schema";
import { remakeQuestion } from "@/lib/ai/generate";
import { writerUsage } from "@/lib/ai/budget";
import { isDemoMode, structured } from "@/lib/ai/claude";
import { questionPrompt, systemPrompt } from "@/lib/ai/prompts";
import { getProfile, getUnitProfile, levelBands, usesLevels } from "@/lib/ai/profiles";
import { checked, questionIssues } from "@/lib/ai/quality";
import { questionSchema, type GeneratedQuestion, type Plan } from "@/lib/ai/schemas";
import { failRemake, spend } from "@/lib/credits";
import { paperTotal, partTotal, type PaperContent, type PaperRequest } from "@/lib/papers/types";
import { checkUnit, compile, digest, questionTopics, recordId, selectedSnapshots, snapshotOf, StudioError, writeOnce } from "./papers";
import type { Snapshot } from "./types";

const target = z.object({
  id: recordId, version: z.string().regex(/^[a-f0-9]{64}$/), number: z.number().int().positive(), token: z.string().uuid(),
});
const bank = target.extend({ saved: recordId });
const rewrite = target.extend({ topic: z.string().min(1).max(250), marks: z.number().int().positive().max(120) });
type Change = z.infer<typeof rewrite>;
type Existing = typeof paper.$inferSelect & { content: PaperContent };

export function requestForContent(req: PaperRequest, content: PaperContent) {
  return {
    ...req, marks: paperTotal(content), minutes: content.minutes,
    topics: [...new Set(content.questions.flatMap(questionTopics))],
    includeModelAnswers: content.questions.every(q => Boolean(q.modelAnswer)),
  };
}

export function possibleChanges(req: PaperRequest) {
  const { topics } = checkUnit(req);
  const tariffs = getUnitProfile(req).tariffs.filter(t => ["Explain", "Analyse"].includes(t.command));
  return { topics, tariffs: tariffs.map(({ command, marks }) => ({ command, marks })) };
}

async function current(tx: DB, userId: string, data: z.infer<typeof target>, lock = true): Promise<Existing> {
  const query = tx.select().from(paper).where(and(eq(paper.id, data.id),eq(paper.userId, userId),eq(paper.status, "ready")));
  const [row] = await (lock ? query.for("update") : query);
  if (!row?.content || digest(row.content) !== data.version || !row.content.questions.some(q => q.number === data.number)) {
    throw new StudioError("The paper is unavailable or has changed. Reopen the paper first.");
  }
  return { ...row, content: row.content };
}

async function replace(tx: DB, row: Existing, number: number, replacement: Snapshot, label: string) {
  if (replacement.subject !== row.request.subject || replacement.unit !== row.request.unit) throw new StudioError("Choose a question from this unit.");
  const currentQuestion = row.content.questions.find(q => q.number === number);
  if (currentQuestion && digest(currentQuestion.parts.map(p => p.text)) === digest(replacement.question.parts.map(p => p.text))) {
    throw new StudioError("That question is already here. Choose a different one.");
  }
  const items = row.content.questions.map(q => q.number === number ? replacement : snapshotOf(row, q.number));
  const next = compile(items, row.title, row.content.minutes);
  const content = { ...row.content, caseStudies: next.content.caseStudies, questions: next.content.questions, totalMarks: next.content.totalMarks };
  const request = requestForContent(row.request, content);
  if (request.marks !== content.totalMarks || digest(row.content) === digest(content)) throw new StudioError("Choose a different question.");
  await tx.update(paper).set({ request, content, demo: row.demo || replacement.demo, updatedAt: new Date() }).where(eq(paper.id, row.id));
  await tx.insert(paperVersion).values({ paperId: row.id, content, label, byUser: true });
  return row.id;
}

export async function swapSaved(userId: string, input: z.infer<typeof bank>) {
  const data = bank.parse(input);
  return writeOnce(userId, data.token, data, async tx => {
    const row = await current(tx, userId, data);
    const [item] = await selectedSnapshots(tx, userId, [data.saved]);
    return replace(tx, row, data.number, item, "Swapped question " + data.number);
  });
}

function sample(plan: Plan, req: PaperRequest, data: Change, word: string): GeneratedQuestion {
  const source = plan.caseStudies[0];
  const subject = data.topic.toLowerCase();
  const { marks } = data;
  const long = usesLevels(marks, word);
  const count = marks === 10 ? "three" : long ? "two" : "one";
  const fact = source.body.find(line => line.length > 10 && !/\d/.test(line)) || source.body[0];
  const text = word + " " + count + (long ? " ways" : " way") + " in which " + subject + " could affect a decision at " + source.title + ". Use evidence from the case.";
  const descriptors = ["Identifies a relevant point about " + subject + ".", "Connects the point to evidence about " + source.title + ".", "Develops separate effects using evidence and explains their consequences for the decision."];
  const levels = long ? levelBands(getProfile(req.subject), marks).map(b => ({ ...b, descriptor: descriptors[Number(b.level.at(-1)) - 1] })) : null;
  const consulted = source.body.some(line => /consult|speak to the team/i.test(line));
  const priorities = [
    "The owner may want to grow sales quickly. Acting before a rival wins the order could secure repeat business, so the owner may favour an early start.",
    consulted ? "Staff may want a say in how work changes. Skipping consultation risks resistance and delays, so the firm may choose a trial with staff feedback before committing." :
      "Staff may want predictable hours. If extra orders mean changing shifts, experienced workers may leave. The owner could recruit before accepting more work.",
    "Buyers may value reliability over speed. A smaller order that arrives on time could protect future sales better than a large order that arrives late.",
  ];
  const quality = [
    "Regular quality checks could catch faults before dispatch. Fewer returns would release time and materials for new orders.",
    "Checks take time. Training staff to inspect output during production could reduce the need to stop a whole batch for rework.",
    "A more reliable service could attract new buyers, allowing the firm to spread fixed costs over more orders.",
  ];
  const options = [
    "A cautious response to " + subject + " would be a small trial. A trial limits the money at risk while the owner checks whether extra orders would cover the cost.",
    "The firm could ask staff to identify practical problems first. This would take time but might prevent expensive disruption to deliveries.",
    "The owner could wait for a firm order before committing resources. This protects cash but risks losing a buyer to a quicker supplier.",
  ];
  const points = (/quality/i.test(subject) ? quality : /stakeholder|objectives|culture|communication|motivation/i.test(subject) ? priorities : options)
    .slice(0, marks === 10 ? 3 : long ? 2 : 1);
  const guidance = long ? ["Use an accurate detail, such as “" + fact + "”", ...points, "Accept other supported effects."] :
    ["Explain an effect of " + subject + " on the decision [2]", "Apply the effect to this detail from the case. “" + fact + "” [2]"];
  return {
    stem: null, parts: [{ label: "(a)", text, marks, answerLines: marks * 2 }],
    markScheme: [{ label: "(a)", marks, guidance, levels, calculation: null }],
    modelAnswer: req.includeModelAnswers ? "(a) " + fact + " " + points.join(" ") : null,
  };
}

async function chargeFor(userId: string, organizationId: string | null, data: z.infer<typeof target>) {
  const key = "change:" + digest([userId, data.token]);
  const charge = await spend({ userId, organizationId, amount: 1, reason: "remake" }, async tx => {
    await current(tx, userId, data);
    const inserted = await tx.insert(operation).values({ key, userId, state: "change", externalId: data.id }).onConflictDoNothing().returning();
    if (!inserted.length) throw new StudioError("Already requested. Check the paper history.");
    return { paperId: data.id, result: null };
  });
  if (!charge.ok) throw new StudioError(charge.error ?? "A new question needs one credit.");
  return charge;
}

const difficulty = target.extend({ way: z.enum(["easier", "harder"]) });

export async function changeDifficulty(userId: string, organizationId: string | null, input: z.infer<typeof difficulty>) {
  const data = difficulty.parse(input);
  const row = await current(db, userId, data, false);
  checkUnit(row.request);
  const charge = await chargeFor(userId, organizationId, data);
  try {
    await remakeQuestion(data.id, data.number, data.way, charge.chargeId);
    return data.id;
  } catch {
    await failRemake(charge.chargeId);
    throw new StudioError("The question could not be replaced. Your credit has been returned. Reopen the paper first.");
  }
}

export async function changeQuestion(userId: string, organizationId: string | null, input: Change) {
  const data = rewrite.parse(input);
  const row = await current(db, userId, data, false);
  const { topics, tariffs } = possibleChanges(row.request);
  const original = snapshotOf(row, data.number);
  const word = tariffs.find(t => t.marks === data.marks)?.command;
  const marks = paperTotal(row.content) - partTotal(original.question) + data.marks;
  if (!word || !topics.includes(data.topic) || marks > 120 || !original.source) throw new StudioError("Check this unit, source and the new mark total.");
  const req = { ...row.request, marks, topics: [data.topic], includeModelAnswers: Boolean(original.question.modelAnswer) };
  const plan: Plan = {
    title: "Replacement", instructions: [], caseStudies: [original.source],
    outline: [{ number: data.number, caseStudyIndex: 0, parts: [{
      label: "(a)", topic: data.topic, marks: data.marks, commandWord: word,
      focus: "Test " + data.topic + " with a fresh application to a specific detail in this source.",
    }] }],
  };
  const avoid = row.content.questions.flatMap(q => q.parts.map(p => p.text));
  const charge = await chargeFor(userId, organizationId, data);
  try {
    const usage = writerUsage(charge.chargeId);
    const demo = isDemoMode();
    const prompt = questionPrompt(req, plan, 0);
    const result = await checked(
      suffix => demo ? Promise.resolve(sample(plan, req, data, word)) : structured(questionSchema, systemPrompt(req.subject), prompt + suffix, 16000, usage),
      g => questionIssues(req, plan, 0, g, avoid), { repairs: 1 },
    );
    const item: Snapshot = {
      ...original, demo, question: {
        number: data.number, topic: data.topic, commandWord: word, stem: result.stem ?? undefined,
        parts: result.parts.map(p => ({ ...p, commandWord: word, topic: data.topic })),
        markScheme: result.markScheme.map(m => ({ label: m.label, marks: m.marks, guidance: m.guidance, levels: m.levels ?? undefined })),
        modelAnswer: result.modelAnswer ?? undefined,
      },
    };
    return await db.transaction(async tx => {
      const latest = await current(tx, userId, data);
      const [held] = await tx.update(creditEvent).set({ pending: false }).where(and(
        eq(creditEvent.id, charge.chargeId), eq(creditEvent.userId, userId), eq(creditEvent.paperId, data.id), eq(creditEvent.pending, true),
      )).returning({ id: creditEvent.id });
      if (!held || (usage.deadline && Date.now() >= usage.deadline)) throw new StudioError("Replacement expired");
      return replace(tx, latest, data.number, item, "Changed question " + data.number + " to " + data.marks + " marks");
    });
  } catch {
    await failRemake(charge.chargeId);
    throw new StudioError("We couldn’t safely change this paper. Your credit has been returned. Refresh before trying again.");
  }
}
