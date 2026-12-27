import "server-only";
import { createHash } from "node:crypto";
import { and, eq, inArray, isNull } from "drizzle-orm";
import * as z from "zod/v4";
import { db, type DB } from "@/lib/db";
import { bankQuestion, operation, paper, paperVersion, schoolClass } from "@/lib/db/app-schema";
import { definition } from "@/lib/curriculum/catalogue";
import { getSubject, getUnit } from "@/lib/curriculum";
import { caseStudyFor, paperTotal, type PaperContent, type PaperRequest, type Question } from "@/lib/papers/types";
import type { Snapshot } from "./types";

export class StudioError extends Error {
  constructor(message: string, readonly why: "refused" | "changed" | "same" = "refused") {
    super(message);
  }
}

export function digest(data: unknown) {
  return createHash("sha256").update(JSON.stringify(data)).digest("hex");
}

export const recordId = z.string().regex(/^[\w-]{1,128}$/);
export const selection = z.array(recordId).min(1).max(20).refine(ids => new Set(ids).size === ids.length);
export const paperFields = z.object({
  title: z.string().trim().min(1).max(120),
  minutes: z.number().int().min(5).max(180),
  classId: recordId.optional(),
  token: z.string().uuid(),
});

export function checkUnit(request: Pick<PaperRequest, "subject" | "unit" | "board" | "level">) {
  const subject = getSubject(request.subject);
  const unit = getUnit(request.subject, request.unit);
  if (!subject?.available || subject.board !== request.board || !unit || unit.level !== request.level) {
    throw new StudioError("Choose an available unit.");
  }
  return unit;
}

export function questionTopics(q: Question) {
  return [...new Set(q.parts.map(p => p.topic || q.topic))];
}

export function checkQuestion(item: Snapshot) {
  const unit = checkUnit(item);
  const q = item.question;
  if (!q.parts.length || q.parts.length !== q.markScheme.length || new Set(q.parts.map(p => p.label)).size !== q.parts.length ||
    q.parts.some((part, i) => {
      const mark = q.markScheme[i];
      return !part.text.trim() || !Number.isSafeInteger(part.marks) || part.marks < 1 || part.marks !== mark?.marks ||
        part.label !== mark?.label || !mark.guidance.some(step => step.trim());
    })) throw new StudioError("This question needs a matching mark scheme. Open the original paper and check it.");
  if (questionTopics(q).some(topic => !unit.topics.includes(topic))) throw new StudioError("Choose a question with a topic from this unit.");
}

export function snapshotOf(row: Pick<typeof paper.$inferSelect, "request" | "content" | "demo">, number: number): Snapshot {
  const { request, content } = row;
  const question = content?.questions.find(q => q.number === number);
  if (!content || !question) throw new StudioError("That question is unavailable. Refresh the paper.");
  const index = caseStudyFor(content, question);
  const source = content.caseStudies[index];
  if (!source && index !== -1) throw new StudioError("Check the source attached to this question.");
  const { subject, level, board, unit } = request;
  const earlier = definition(subject) && index > 0 ? content.caseStudies.slice(0,index) : undefined;
  const item = { subject, level, board, unit, unitLabel: content.unitLabel, source, earlier, question, demo: row.demo };
  checkQuestion(item);
  return item;
}

export function attachSource(caseStudies: PaperContent["caseStudies"], item: Snapshot) {
  let caseStudyIndex = -1;
  for (const source of item.source ? [...(item.earlier ?? []), item.source] : []) {
    const index = caseStudies.findIndex(cs => cs.title.toLowerCase() === source.title.toLowerCase());
    if (index >= 0 && digest(caseStudies[index]) !== digest(source)) throw new StudioError("Two different sources have the same name. Choose just one of them.");
    caseStudyIndex = index >= 0 ? index : caseStudies.push(source) - 1;
  }
  return caseStudyIndex;
}

export function compile(items: Snapshot[], title: string, minutes: number) {
  if (!items.length) throw new StudioError("Choose at least one question.");
  const { subject, level, board, unit, unitLabel } = items[0];
  const caseStudies: PaperContent["caseStudies"] = [];
  const used = new Set<string>();
  const questions = items.map((item, i) => {
    if (item.subject !== subject || item.unit !== unit || item.level !== level || item.board !== board) {
      throw new StudioError("Choose questions from the same unit.");
    }
    checkQuestion(item);
    const { question } = item;
    for (const p of question.parts) {
      const key = p.text.toLowerCase().replace(/[^\p{L}\d]/gu, "");
      if (used.has(key)) throw new StudioError("Two questions ask the same thing. Choose a different one.");
      used.add(key);
    }
    const caseStudyIndex = attachSource(caseStudies, item);
    const placed = { ...question, number: i + 1, caseStudyIndex };
    delete placed.newPage;
    return placed;
  });
  const topics = [...new Set(questions.flatMap(questionTopics))];
  const content: PaperContent = {
    title, minutes, unitLabel, totalMarks: 0, caseStudies, questions,
    instructions: ["Answer every question.", "The marks for each part are shown in brackets.", "Show your working for calculations."],
  };
  content.totalMarks = paperTotal(content);
  if (content.totalMarks > 120) throw new StudioError("Choose questions worth up to 120 marks in total.");
  const request: PaperRequest = {
    subject, level, board, unit, topics, kind: "class-test", minutes, marks: content.totalMarks,
    includeModelAnswers: questions.every(q => Boolean(q.modelAnswer)),
  };
  return { request, content, demo: items.some(item => item.demo) };
}

export function fromBank({ snapshot, originShareId }: Pick<typeof bankQuestion.$inferSelect, "snapshot" | "originShareId">): Snapshot {
  return originShareId ? { ...snapshot, question: { ...snapshot.question, sharedFrom: originShareId } } : snapshot;
}

export async function selectedSnapshots(tx: DB, userId: string, ids: string[]) {
  selection.parse(ids);
  const rows = await tx.select().from(bankQuestion).where(and(eq(bankQuestion.userId, userId), inArray(bankQuestion.id, ids))).for("share");
  const index = new Map(rows.map(row => [row.id, fromBank(row)]));
  return ids.map(id => {
    const snapshot = index.get(id);
    if (!snapshot) throw new StudioError("Choose questions from your own bank.");
    return snapshot;
  });
}

export async function writeOnce(userId: string, token: string, data: unknown, write: (tx: DB) => Promise<string>) {
  const key = "studio:" + digest([userId, token]);
  const state = digest(data);
  return db.transaction(async tx => {
    const inserted = await tx.insert(operation).values({ key, state, userId }).onConflictDoNothing().returning();
    if (!inserted.length) {
      const [prior] = await tx.select().from(operation).where(and(eq(operation.key, key), eq(operation.userId, userId)));
      if (prior?.state !== state || !prior.externalId) throw new StudioError("This form has already been used. Refresh and try again.");
      return prior.externalId;
    }
    const id = await write(tx);
    await tx.update(operation).set({ externalId: id }).where(eq(operation.key, key));
    return id;
  });
}

export async function storePaper(tx: DB, userId: string, draft: ReturnType<typeof compile>, classId: string | undefined, label: string, originShareId?: string | null) {
  const { request, content, demo } = draft;
  if (classId) {
    const [c] = await tx.select().from(schoolClass).where(and(eq(schoolClass.id, classId), eq(schoolClass.userId, userId), isNull(schoolClass.archivedAt))).for("share");
    if (!c || c.level !== request.level || c.subject !== request.subject || c.board !== request.board) throw new StudioError("Choose one of your classes for this subject and level.");
    request.classId = classId;
    request.className = c.name;
  }
  const [created] = await tx.insert(paper).values({
    userId, request, content, demo, classId: classId ?? null, title: content.title, kind: request.kind, status: "ready", originShareId,
  }).returning({ id: paper.id });
  await tx.insert(paperVersion).values({ paperId: created.id, content, label, byUser: true });
  return created.id;
}
