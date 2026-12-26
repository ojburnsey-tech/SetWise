import "server-only";
import { and, desc, eq, ne, notLike, sql } from "drizzle-orm";
import * as z from "zod/v4";
import type { DB } from "@/lib/db";
import { paper, paperReview, paperVersion } from "@/lib/db/app-schema";
import { paperTotal, type PaperContent, type Question } from "@/lib/papers/types";
import { requestForContent } from "./change";
import { draftFor, type QuestionDraft } from "./editing";
import { digest, recordId, StudioError, writeOnce } from "./papers";

const text = (max: number) => z.string().max(max).refine(s => !s.includes("\0"));
const required = (max: number) => text(max).refine(s => s.trim().length > 0);
const part = z.object({
  label: text(30),
  text: required(2000),
  marks: z.number().int().min(1).max(160),
  answerLines: z.number().int().min(0).max(60),
  guidance: z.array(text(4000)).max(60),
  levels: z.array(z.object({ level: required(40), marks: required(40), descriptor: required(4000) })).max(20),
});
const draft = z.object({ parts: z.array(part).min(1).max(40), modelAnswer: text(16000) });
const number = z.number().int().positive();
const edit = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("edit"), number, draft }),
  z.object({ kind: z.literal("restore"), previous: recordId }),
]);
const submission = z.object({
  id: recordId, version: z.string().regex(/^[a-f0-9]{64}$/), token: z.uuid(), edit,
});
export type PaperEdit = z.infer<typeof edit>;
type Saved = Pick<typeof paper.$inferSelect, "content" | "updatedAt">;

export function editorVersion(row: Saved) {
  return digest([row.updatedAt, row.content]);
}

function applyDraft(question: Question, data: QuestionDraft): Question {
  if (question.parts.length !== data.parts.length || question.parts.some((p,i) => p.label !== data.parts[i].label)) {
    throw new StudioError("The parts have changed. Reopen the paper before editing.");
  }
  const parts = question.parts.map((p,i) => {
    const { text, marks, answerLines } = data.parts[i];
    return {
      ...p, text, marks, answerLines,
      ...(text !== p.text ? { originalText: p.originalText ?? p.text } : {}),
    };
  });
  const markScheme = data.parts.map(p => {
    const old = question.markScheme.find(m => m.label === p.label);
    const point = { ...old, label: p.label, marks: p.marks, guidance: p.guidance.filter(s => s.trim()) };
    if (p.levels.length) point.levels = p.levels;
    else delete point.levels;
    delete point.calculation;
    return point;
  });
  const result = { ...question, parts, markScheme };
  if (data.modelAnswer.trim()) result.modelAnswer = data.modelAnswer;
  else delete result.modelAnswer;
  if (JSON.stringify(draftFor(result)) === JSON.stringify(draftFor(question))) throw new StudioError("Make a change before saving.");
  return result;
}

async function previousVersion(tx: DB, id: string, content: PaperContent) {
  const [latest] = await tx.select().from(paperVersion).where(eq(paperVersion.paperId, id))
    .orderBy(desc(paperVersion.createdAt)).limit(1);
  if (latest && digest(latest.content) === digest(content)) return latest;
  const [saved] = await tx.insert(paperVersion).values({ paperId: id, label: "Before editing", content }).returning();
  return saved;
}

export async function revisePaper(userId: string, input: z.infer<typeof submission>) {
  const data = submission.parse(input);
  const { id, edit } = data;
  return writeOnce(userId, data.token, data, async tx => {
    const [row] = await tx.select().from(paper)
      .where(and(eq(paper.id, id), eq(paper.userId, userId), eq(paper.status, "ready"))).for("update");
    if (!row?.content || editorVersion(row) !== data.version) {
      throw new StudioError("This paper has changed or is unavailable. Copy any edits you want to keep, then reopen it.");
    }
    let content = structuredClone(row.content);
    let label: string;
    if (edit.kind === "restore") {
      const [v] = await tx.select().from(paperVersion).where(and(eq(paperVersion.id, edit.previous), eq(paperVersion.paperId, id)));
      if (!v) throw new StudioError("Choose a version of this paper from History.");
      content = v.content;
      label = "Restored an earlier version";
    } else {
      const index = content.questions.findIndex(q => q.number === edit.number);
      if (index < 0) throw new StudioError("Choose a question on this paper.");
      content.questions[index] = applyDraft(content.questions[index], edit.draft);
      label = "Edited question " + edit.number;
    }
    content.questions.forEach((q,i) => { q.number = i+1; });
    content.totalMarks = paperTotal(content);
    if (content.totalMarks > Math.max(160, row.content.totalMarks)) throw new StudioError("Keep the paper within 160 marks.");
    const request = requestForContent(row.request, content);
    const previous = await previousVersion(tx, id, row.content);
    const updatedAt = new Date(Math.max(Date.now(), previous.createdAt.getTime()+1, row.updatedAt.getTime()+1));
    const [saved] = await tx.update(paper).set({ content, request, updatedAt }).where(eq(paper.id, id))
      .returning({ content: paper.content, updatedAt: paper.updatedAt });
    await tx.insert(paperVersion).values({ paperId: id, label, content, createdAt: updatedAt, byUser: true });
    await tx.update(paperReview).set({ revision: sql`'edited:' || ${paperReview.revision}`, updatedAt })
      .where(and(eq(paperReview.paperId, id), ne(paperReview.state, "withdrawn"), notLike(paperReview.revision, "edited:%")));
    return previous.id + ":" + editorVersion(saved);
  }).then(receipt => {
    const [previous, version] = receipt.split(":");
    return { previous, version };
  });
}
